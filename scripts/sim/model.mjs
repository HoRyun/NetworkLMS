// Offline deterministic teaching model, NOT a Cisco emulator.
// Ethernet access/trunk, source MAC learning, unknown unicast/broadcast/multicast flooding,
// IPv4 static/connected LPM, MAC rewrite, TTL, link/device failures, loop/blackhole detection.
// Static neighbor inventory substitutes for ARP; no timers, STP, LACP, FHRP, OSPF, ECMP, NAT or VRF.
const clone=x=>JSON.parse(JSON.stringify(x));
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const mac=x=>typeof x==='string'&&/^(?:[0-9a-f]{2}:){5}[0-9a-f]{2}$/i.test(x);
function numberIP(s){const a=String(s).split('.');if(a.length!==4||a.some(x=>!/^\d{1,3}$/.test(x)||+x>255))throw Error('Invalid IPv4');return a.reduce((n,x)=>(n*256+Number(x))>>>0,0);}
export function prefixMatch(address,prefix){const [p,n,...rest]=String(prefix).split('/');if(rest.length||!/^\d+$/.test(n||'')||+n>32)throw Error('Invalid prefix');const m=+n===0?0:(0xffffffff<<(32-Number(n)))>>>0;return ((numberIP(address)&m)>>>0)===((numberIP(p)&m)>>>0);}
const doc=x=>['192.0.2.0/24','198.51.100.0/24','203.0.113.0/24'].some(p=>prefixMatch(x,p));
const vlan=x=>Number.isInteger(x)&&x>=1&&x<=4094;
const multicast=m=>(parseInt(m.slice(0,2),16)&1)!==0;
export function simulate(topology,scenario){
 if(!Array.isArray(topology.devices)||!topology.devices.length||!Array.isArray(topology.links))throw Error('Missing inventory');
 const devices=new Map(),ports=new Map(),addresses=new Map(),links=new Map(),attached=new Map();
 for(const d of topology.devices){
  if(!d.id||devices.has(d.id)||!['host','switch','router'].includes(d.kind)||!Array.isArray(d.interfaces)||!d.interfaces.length)throw Error('Invalid device');
  devices.set(d.id,d);
  for(const p of d.interfaces){
   const k=d.id+'/'+p.id;
   if(!p.id||ports.has(k)||!['access','trunk','routed'].includes(p.mode)||p.mode==='access'&&!vlan(p.vlan)||p.mode==='trunk'&&(!Array.isArray(p.allowed)||!p.allowed.length||!p.allowed.every(vlan))||d.kind==='switch'&&p.mode==='routed'||d.kind!=='switch'&&p.mode==='trunk')throw Error('Invalid interface '+k);
   if(d.kind!=='switch'){
    if(!mac(p.mac)||multicast(p.mac)||!doc(p.ip)||!Number.isInteger(p.prefix)||p.prefix<24||p.prefix>32||addresses.has(p.ip))throw Error('Invalid or duplicate endpoint address '+k);
    addresses.set(p.ip,k);
   }
   ports.set(k,{...p,device:d.id,key:k});
  }
 }
 for(const l of topology.links){
  if(!l.id||links.has(l.id)||l.a===l.b||!ports.has(l.a)||!ports.has(l.b)||attached.has(l.a)||attached.has(l.b)||ports.get(l.a).device===ports.get(l.b).device)throw Error('Invalid link');
  links.set(l.id,l);attached.set(l.a,l);attached.set(l.b,l);
 }
 const downLinks=new Set(scenario.downLinks||[]),downDevices=new Set(scenario.downDevices||[]);
 for(const id of downLinks)if(!links.has(id))throw Error('Unknown failed link '+id);
 for(const id of downDevices)if(!devices.has(id))throw Error('Unknown failed device '+id);
 const source=ports.get(scenario.source);
 if(!source||devices.get(source.device).kind!=='host')throw Error('Source must be a host interface');
 const dstIP=scenario.dstIP;numberIP(dstIP);
 const ttl=scenario.ttl??64;
 if(!Number.isInteger(ttl)||ttl<1||ttl>255)throw Error('Invalid TTL');
 const proto=scenario.protocol??'ICMP';
 if(!['ICMP','TCP','UDP'].includes(proto))throw Error('Unsupported transport');
 for(const k of ['srcPort','dstPort'])if(proto==='ICMP'?scenario[k]!=null:!Number.isInteger(scenario[k])||scenario[k]<0||scenario[k]>65535)throw Error('Invalid transport fields');
 if(scenario.dstMAC!=null&&!mac(scenario.dstMAC))throw Error('Invalid destination MAC');
 const table=new Map(),deliveries=[],drops=[],events=[];
 const key=(d,v,m)=>d+'|'+v+'|'+m.toLowerCase();
 for(const e of scenario.macTable||[]){
  const p=ports.get(e.port);
  if(!p||p.device!==e.device||devices.get(e.device)?.kind!=='switch'||!vlan(e.vlan)||!mac(e.mac)||multicast(e.mac))throw Error('Invalid learned entry');
  table.set(key(e.device,e.vlan,e.mac),e.port);
 }
 const drop=(reason,path)=>drops.push({reason,hops:[...path]});
 const egress=(p,v)=>p.mode==='trunk'?(p.allowed.includes(v)?v:undefined):p.mode==='access'?(p.vlan===v?null:undefined):null;
 const ingress=(p,tag)=>p.mode==='trunk'?(tag!==null&&p.allowed.includes(tag)?tag:undefined):p.mode==='access'?(tag===null?p.vlan:undefined):tag===null?0:undefined;
 let operations=0;
 function send(port,frame,tag,path,fields,seenSwitches,seenRouters){
  if(++operations>10000)throw Error('Model event budget exceeded');
  const p=ports.get(port),l=attached.get(port);
  if(downDevices.has(p.device)){drop('DEVICE_DOWN',path);return;}
  if(!l){drop('LINK_MISSING',path);return;}
  if(downLinks.has(l.id)||l.up===false){drop('LINK_DOWN',path);return;}
  const target=ports.get(l.a===port?l.b:l.a),d=devices.get(target.device),hops=[...path,d.id];
  const row={link:l.id,from:port,to:target.key,srcMAC:frame.srcMAC,dstMAC:frame.dstMAC,srcIP:frame.srcIP,dstIP:frame.dstIP,vlanTag:tag,ttl:frame.ttl,protocol:frame.protocol,srcPort:frame.srcPort,dstPort:frame.dstPort};
  const nextFields=[...fields,row];events.push(row);
  if(downDevices.has(d.id)){drop('DEVICE_DOWN',hops);return;}
  const v=ingress(target,tag);
  if(v===undefined){drop('VLAN_REJECT',hops);return;}
  if(d.kind==='host'){
   if(frame.dstMAC===target.mac.toLowerCase()&&frame.dstIP===target.ip||frame.dstMAC==='ff:ff:ff:ff:ff:ff'||(target.multicastMACs||[]).map(x=>x.toLowerCase()).includes(frame.dstMAC))deliveries.push({hops,fields:nextFields});
   else drop('HOST_NOT_DESTINATION',hops);
   return;
  }
  if(d.kind==='switch'){
   if(seenSwitches.includes(d.id)){drop('L2_LOOP',hops);return;}
   const sw=[...seenSwitches,d.id];
   table.set(key(d.id,v,frame.srcMAC),target.key);
   const known=multicast(frame.dstMAC)?null:table.get(key(d.id,v,frame.dstMAC));
   if(known===target.key){drop('SAME_PORT_FILTER',hops);return;}
   const candidates=known?[known]:d.interfaces.map(x=>d.id+'/'+x.id).filter(x=>x!==target.key).sort(cmp);
   let sent=0;
   for(const k of candidates){const out=ports.get(k),t=egress(out,v);if(t===undefined)continue;sent++;send(k,frame,t,hops,nextFields,sw,seenRouters);}
   if(!sent)drop('NO_ELIGIBLE_PORT',hops);
   return;
  }
  if(frame.dstMAC!==target.mac.toLowerCase()){drop('ROUTER_NOT_DESTINATION_MAC',hops);return;}
  if(frame.dstIP===target.ip){deliveries.push({hops,fields:nextFields});return;}
  if(seenRouters.includes(d.id)){drop('L3_LOOP',hops);return;}
  if(frame.ttl<=1){drop('TTL_EXPIRED',hops);return;}
  const routes=[...d.interfaces.map(x=>({prefix:x.ip+'/'+x.prefix,interface:x.id,nextHop:null})),...(d.routes||[])];
  const matching=routes.filter(x=>prefixMatch(frame.dstIP,x.prefix)).sort((a,b)=>Number(b.prefix.split('/')[1])-Number(a.prefix.split('/')[1]));
  if(!matching.length){drop('NO_ROUTE',hops);return;}
  if(matching.length>1&&matching[0].prefix.split('/')[1]===matching[1].prefix.split('/')[1]){drop('AMBIGUOUS_ROUTE',hops);return;}
  const route=matching[0],out=ports.get(d.id+'/'+route.interface);
  if(!out||out.device!==d.id){drop('INVALID_ROUTE_INTERFACE',hops);return;}
  const nextIP=route.nextHop||frame.dstIP;
  if(!prefixMatch(nextIP,out.ip+'/'+out.prefix)||!addresses.has(nextIP)){drop('NEIGHBOR_UNRESOLVED',hops);return;}
  const neighbor=ports.get(addresses.get(nextIP));
  send(out.key,{...frame,srcMAC:out.mac.toLowerCase(),dstMAC:neighbor.mac.toLowerCase(),ttl:frame.ttl-1},null,hops,nextFields,[],[...seenRouters,d.id]);
 }
 const nextIP=prefixMatch(dstIP,source.ip+'/'+source.prefix)?dstIP:source.gateway;
 let dstMAC=scenario.dstMAC?.toLowerCase();
 if(!dstMAC&&nextIP&&prefixMatch(nextIP,source.ip+'/'+source.prefix)&&addresses.has(nextIP))dstMAC=ports.get(addresses.get(nextIP)).mac.toLowerCase();
 if(!dstMAC)drop('NEIGHBOR_UNRESOLVED',[source.device]);
 else send(source.key,{srcMAC:source.mac.toLowerCase(),dstMAC,srcIP:source.ip,dstIP,ttl,protocol:proto,srcPort:scenario.srcPort??null,dstPort:scenario.dstPort??null},null,[source.device],[],[],[]);
 const loop=drops.some(x=>x.reason==='L2_LOOP'||x.reason==='L3_LOOP');
 return {status:loop?'LOOP':deliveries.length?'DELIVERED':'BLACKHOLE',deliveries,drops,events,macTable:[...table].sort(([a],[b])=>cmp(a,b)).map(([k,port])=>{const [device,v,mac]=k.split('|');return {device,vlan:Number(v),mac,port};})};
}
export const limitations='Teaching model, not a Cisco emulator; static neighbor inventory, no protocol convergence timing or hardware behavior.';
