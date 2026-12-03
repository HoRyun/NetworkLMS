// Offline deterministic teaching model, NOT a Cisco emulator.
// Ethernet access/trunk, source MAC learning, unknown unicast/broadcast/multicast flooding,
// IPv4 static/connected LPM, MAC rewrite, TTL, link/device failures, loop/blackhole detection.
// ARP can be checked by a separate algorithmic exchange; no timer simulation, STP, LACP, FHRP, OSPF, ECMP, NAT or VRF.
const clone=x=>JSON.parse(JSON.stringify(x));
const cmp=(a,b)=>a<b?-1:a>b?1:0;
const mac=x=>typeof x==='string'&&/^(?:[0-9a-f]{2}:){5}[0-9a-f]{2}$/i.test(x);
function numberIP(s){const a=String(s).split('.');if(a.length!==4||a.some(x=>!/^\d{1,3}$/.test(x)||+x>255))throw Error('Invalid IPv4');return a.reduce((n,x)=>(n*256+Number(x))>>>0,0);}
export function prefixMatch(address,prefix){const [p,n,...rest]=String(prefix).split('/');if(rest.length||!/^\d+$/.test(n||'')||+n>32)throw Error('Invalid prefix');const m=+n===0?0:(0xffffffff<<(32-Number(n)))>>>0;return ((numberIP(address)&m)>>>0)===((numberIP(p)&m)>>>0);}
const doc=x=>['192.0.2.0/24','198.51.100.0/24','203.0.113.0/24'].some(p=>prefixMatch(x,p));
// Endpoint addresses are distinct from route prefixes or packet destinations.
// /31 endpoints are permitted for point-to-point use (RFC 3021); /32 is a single address.
export function validEndpointAddress(ip,prefix){
 if(!Number.isInteger(prefix)||prefix<24||prefix>32||typeof ip!=='string'||!ip.split('.').every(o=>/^(?:0|[1-9]\d{0,2})$/.test(o)))return false;
 try{if(!doc(ip))return false;const n=numberIP(ip);if(prefix>=31)return true;const size=2**(32-prefix),host=n%size;return host!==0&&host!==size-1;}catch{return false;}
}
const vlan=x=>Number.isInteger(x)&&x>=1&&x<=4094;
export const supportedVersion=x=>/^v(?:0[1-9]|1[0-6]|2[1-9]|3[0-2])$/.test(x||'');
const multicast=m=>(parseInt(m.slice(0,2),16)&1)!==0;
// Wire receipt is represented by events; IP delivery requires a matching destination.
// Tier A multicast uses configured L2 membership, not IGMP or full IP group state.
const ipBroadcast=(dst,p)=>{
 if(dst==='255.255.255.255')return true;
 if(p.prefix>30||!prefixMatch(dst,p.ip+'/'+p.prefix))return false;
 const hosts=2**(32-p.prefix)-1;
 return (numberIP(dst)&hosts)===hosts;
};
const ipv4MulticastMac=dst=>{
 const n=numberIP(dst);if(n<0xe0000000||n>0xefffffff)return null;
 return '01:00:5e:'+[(n>>>16)&127,(n>>>8)&255,n&255].map(v=>v.toString(16).padStart(2,'0')).join(':');
};
export function simulate(topology,scenario){
 if(!Array.isArray(topology.devices)||!topology.devices.length||!Array.isArray(topology.links))throw Error('Missing inventory');
 const devices=new Map(),ports=new Map(),addresses=new Map(),links=new Map(),attached=new Map();
 for(const d of topology.devices){
  if(!d.id||devices.has(d.id)||!['host','switch','router'].includes(d.kind)||!Array.isArray(d.interfaces)||!d.interfaces.length)throw Error('Invalid device');
  devices.set(d.id,d);
  for(const p of d.interfaces){
   const k=d.id+'/'+p.id;
   if(!p.id||ports.has(k)||!['access','trunk','routed'].includes(p.mode)||p.mode==='access'&&!vlan(p.vlan)||p.mode==='trunk'&&(!Array.isArray(p.allowed)||!p.allowed.length||!p.allowed.every(vlan))||d.kind==='switch'&&p.mode==='routed'||d.kind==='host'&&p.mode==='trunk'||p.nativeVlan!=null&&(p.mode!=='trunk'||!vlan(p.nativeVlan)||!p.allowed.includes(p.nativeVlan)))throw Error('Invalid interface '+k);
   if(p.speedMbps!=null&&(!Number.isFinite(p.speedMbps)||p.speedMbps<=0)||p.duplex!=null&&!['half','full','auto'].includes(p.duplex))throw Error('Invalid physical attributes '+k);
   if(d.kind!=='switch'&&p.mode!=='trunk'){
    if(!mac(p.mac)||multicast(p.mac)||!validEndpointAddress(p.ip,p.prefix)||addresses.has(p.ip))throw Error('Invalid or duplicate endpoint address '+k);
    addresses.set(p.ip,k);
   }
   ports.set(k,{...p,device:d.id,key:k});
   if(d.kind==='router'&&p.mode==='trunk'){
    if(!Array.isArray(p.subinterfaces)||!p.subinterfaces.length)throw Error('Missing router subinterfaces');
    const tags=new Set();for(const q of p.subinterfaces){const qk=d.id+'/'+q.id;if(!q.id||ports.has(qk)||!p.allowed.includes(q.vlan)||tags.has(q.vlan)||!mac(q.mac)||multicast(q.mac)||!validEndpointAddress(q.ip,q.prefix)||addresses.has(q.ip))throw Error('Invalid subinterface '+qk);tags.add(q.vlan);addresses.set(q.ip,qk);ports.set(qk,{...q,mode:'routed',device:d.id,key:qk,parent:k});}
   }
  }
 }
 for(const l of topology.links){
  if(!l.id||links.has(l.id)||l.a===l.b||!ports.has(l.a)||!ports.has(l.b)||ports.get(l.a).parent||ports.get(l.b).parent||attached.has(l.a)||attached.has(l.b)||ports.get(l.a).device===ports.get(l.b).device)throw Error('Invalid link');
  links.set(l.id,l);attached.set(l.a,l);attached.set(l.b,l);
 }
 const downLinks=new Set(scenario.downLinks||[]),downDevices=new Set(scenario.downDevices||[]);
 for(const id of downLinks)if(!links.has(id))throw Error('Unknown failed link '+id);
 for(const id of downDevices)if(!devices.has(id))throw Error('Unknown failed device '+id);
 const source=ports.get(scenario.source);
 if(!source||(devices.get(source.device).kind!=='host'&&!(scenario.arpOnly===true&&devices.get(source.device).kind==='router'))||!source.ip)throw Error('Source must be a host interface');
 const dstIP=scenario.dstIP;numberIP(dstIP);
 const ttl=scenario.ttl??64;
 if(!Number.isInteger(ttl)||ttl<1||ttl>255)throw Error('Invalid TTL');
 const proto=scenario.arpOnly===true?'ARP':scenario.protocol??'ICMP';
 if(!['ICMP','TCP','UDP','ARP'].includes(proto))throw Error('Unsupported transport');
 for(const k of ['srcPort','dstPort'])if(['ICMP','ARP'].includes(proto)?scenario[k]!=null:!Number.isInteger(scenario[k])||scenario[k]<0||scenario[k]>65535)throw Error('Invalid transport fields');
 if(scenario.dstMAC!=null&&!mac(scenario.dstMAC))throw Error('Invalid destination MAC');
 const table=new Map(),ages=new Map(),deliveries=[],drops=[],events=[];
 const elapsed=scenario.macElapsedSeconds??0,aging=scenario.macAgeSeconds??300;
 if(!Number.isFinite(elapsed)||elapsed<0||!Number.isFinite(aging)||aging<=0)throw Error('Invalid MAC snapshot age');
 const key=(d,v,m)=>d+'|'+v+'|'+m.toLowerCase();
 for(const e of scenario.macTable||[]){
  const p=ports.get(e.port);
  if(!p||p.device!==e.device||devices.get(e.device)?.kind!=='switch'||!vlan(e.vlan)||!mac(e.mac)||multicast(e.mac))throw Error('Invalid learned entry');
  const age=e.ageSeconds??0;if(!Number.isFinite(age)||age<0)throw Error('Invalid MAC entry age');
  if(age+elapsed<aging){table.set(key(e.device,e.vlan,e.mac),e.port);ages.set(key(e.device,e.vlan,e.mac),age+elapsed);}
 }
 const drop=(reason,path)=>drops.push({reason,hops:[...path]});
 const egress=(p,v)=>p.mode==='trunk'?(p.allowed.includes(v)?(p.nativeVlan===v?null:v):undefined):p.mode==='access'?(p.vlan===v?null:undefined):null;
 const ingress=(p,tag)=>p.mode==='trunk'?(tag===null?(p.nativeVlan??undefined):p.allowed.includes(tag)?tag:undefined):p.mode==='access'?(tag===null?p.vlan:undefined):tag===null?0:undefined;
 let operations=0;
 function send(port,frame,tag,path,fields,seenSwitches,seenRouters){
  if(++operations>10000)throw Error('Model event budget exceeded');
  const logical=ports.get(port),p=logical.parent?ports.get(logical.parent):logical,l=attached.get(p.key);
  if(logical.parent)tag=egress(p,logical.vlan);
  if(downDevices.has(p.device)){drop('DEVICE_DOWN',path);return;}
  if(!l){drop('LINK_MISSING',path);return;}
  if(downLinks.has(l.id)||l.up===false){drop('LINK_DOWN',path);return;}
  const physical=ports.get(l.a===p.key?l.b:l.a),d=devices.get(physical.device),hops=[...path,d.id];
  if(p.speedMbps!=null&&physical.speedMbps!=null&&p.speedMbps!==physical.speedMbps){drop('MODEL_SPEED_MISMATCH',hops);return;}
  if(p.duplex&&physical.duplex&&p.duplex!=='auto'&&physical.duplex!=='auto'&&p.duplex!==physical.duplex){drop('MODEL_DUPLEX_MISMATCH',hops);return;}
  const target=physical;
  const row={link:l.id,from:port,to:target.key,srcMAC:frame.srcMAC,dstMAC:frame.dstMAC,srcIP:frame.srcIP,dstIP:frame.dstIP,vlanTag:tag,ttl:frame.protocol==='ARP'?null:frame.ttl,protocol:frame.protocol,srcPort:frame.srcPort,dstPort:frame.dstPort};
  const nextFields=[...fields,row];events.push(row);
  if(downDevices.has(d.id)){drop('DEVICE_DOWN',hops);return;}
  const v=ingress(target,tag);
  if(v===undefined){drop('VLAN_REJECT',hops);return;}
  if(scenario.arpOnly===true&&d.kind!=='switch'){
   const endpoint=target.mode==='trunk'?[...ports.values()].find(q=>q.parent===target.key&&q.vlan===v):target;
   if(endpoint&&endpoint.ip===frame.dstIP&&(frame.dstMAC==='ff:ff:ff:ff:ff:ff'||frame.dstMAC===endpoint.mac.toLowerCase()))deliveries.push({hops,fields:nextFields});else drop('ARP_NOT_TARGET',hops);return;
  }
  if(d.kind==='host'){
   const isOwn=frame.dstMAC===target.mac.toLowerCase()&&frame.dstIP===target.ip;
   const isBroadcast=frame.dstMAC==='ff:ff:ff:ff:ff:ff'&&ipBroadcast(frame.dstIP,target);
   const groupMAC=ipv4MulticastMac(frame.dstIP);
   const isMulticast=groupMAC===frame.dstMAC&&(target.multicastMACs||[]).map(x=>x.toLowerCase()).includes(frame.dstMAC);
   if(isOwn||isBroadcast||isMulticast)deliveries.push({hops,fields:nextFields});
   else drop('HOST_NOT_DESTINATION',hops);
   return;
  }
  if(d.kind==='switch'){
   if(seenSwitches.includes(d.id)){drop('L2_LOOP',hops);return;}
   const sw=[...seenSwitches,d.id];
   table.set(key(d.id,v,frame.srcMAC),target.key);ages.set(key(d.id,v,frame.srcMAC),0);
   const known=multicast(frame.dstMAC)?null:table.get(key(d.id,v,frame.dstMAC));
   if(known===target.key){drop('SAME_PORT_FILTER',hops);return;}
   const candidates=known?[known]:d.interfaces.map(x=>d.id+'/'+x.id).filter(x=>x!==target.key).sort(cmp);
   let sent=0;
   for(const k of candidates){const out=ports.get(k),t=egress(out,v);if(t===undefined)continue;sent++;send(k,frame,t,hops,nextFields,sw,seenRouters);}
   if(!sent)drop('NO_ELIGIBLE_PORT',hops);
   return;
  }
  const routerPort=target.mode==='trunk'?[...ports.values()].find(q=>q.parent===target.key&&q.vlan===v):target;
  if(!routerPort){drop('ROUTER_SUBINTERFACE_MISSING',hops);return;}
  if(frame.dstMAC!==routerPort.mac.toLowerCase()){drop('ROUTER_NOT_DESTINATION_MAC',hops);return;}
  // RFC 1812 §5.2.3: a router's own IP, not only the ingress address, is local.
  // Do this after L2 acceptance and before transit TTL decrement/route lookup.
  const localKey=addresses.get(frame.dstIP);
  if(localKey&&ports.get(localKey).device===d.id){deliveries.push({hops,fields:nextFields});return;}
  if(seenRouters.includes(d.id)){drop('L3_LOOP',hops);return;}
  if(frame.ttl<=1){drop('TTL_EXPIRED',hops);return;}
  const connected=[...ports.values()].filter(q=>q.device===d.id&&q.ip).map(x=>({prefix:x.ip+'/'+x.prefix,interface:x.id,nextHop:null,ad:0,metric:0,source:'connected'}));
  const routes=[...connected,...(d.routes||[]).map(x=>({...x,ad:x.ad??1,metric:x.metric??0,source:x.source??'static'}))];
  for(const r of routes)if(!Number.isInteger(r.ad)||r.ad<0||r.ad>255||!Number.isFinite(r.metric)||r.metric<0)throw Error('Invalid route rank');
  const rank=(a,b)=>Number(b.prefix.split('/')[1])-Number(a.prefix.split('/')[1])||a.ad-b.ad||a.metric-b.metric;
  const matching=routes.filter(x=>x.ad<255&&prefixMatch(frame.dstIP,x.prefix)).sort(rank);
  if(!matching.length){drop('NO_ROUTE',hops);return;}
  const samePreference=matching.filter(r=>r.prefix.split('/')[1]===matching[0].prefix.split('/')[1]&&r.ad===matching[0].ad);
  if(new Set(samePreference.map(r=>r.source)).size>1){drop('AMBIGUOUS_ROUTE_SOURCE',hops);return;}
  if(matching.length>1&&rank(matching[0],matching[1])===0){drop('AMBIGUOUS_ROUTE',hops);return;}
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
 return {status:loop?'LOOP':deliveries.length?'DELIVERED':'BLACKHOLE',deliveries,drops,events,macTable:[...table].sort(([a],[b])=>cmp(a,b)).map(([k,port])=>{const [device,v,mac]=k.split('|');return {device,vlan:Number(v),mac,port,...(scenario.macAgeSeconds!=null||scenario.macElapsedSeconds!=null||scenario.macTable?.some(e=>e.ageSeconds!=null)?{ageSeconds:ages.get(k)}:{})};})};
}
export const limitations='Teaching model, not a Cisco emulator; static neighbor inventory with optional algorithmic ARP check, explicit MAC age snapshot, simplified physical mismatch and route ranking; no protocol convergence timing or hardware behavior.';
