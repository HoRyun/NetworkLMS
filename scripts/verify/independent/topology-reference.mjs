// Independent Python topology oracle: compare status, path and every delivered wire field.
// It does not see the authored key, visual output, or primary result.
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {simulate} from '../../sim/model.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const str=x=>JSON.stringify(canonical(x));
const norm=x=>({status:x.status,deliveries:(x.deliveries??[]).map(canonical).sort((a,b)=>str(a)<str(b)?-1:str(a)>str(b)?1:0)});
export function compareReference(cases){
 const input=cases.map(({topology,scenario})=>({topology,scenario}));
 const p=spawnSync('python3',[fileURLToPath(new URL('./topology-reference.py',import.meta.url))],{input:JSON.stringify(input),encoding:'utf8',timeout:30000,maxBuffer:16*1024*1024});
 let answers;try{if(p.status!==0)throw Error('Python failed');answers=JSON.parse(p.stdout);if(!Array.isArray(answers)||answers.length!==cases.length)throw Error('Reference result count');}catch{return cases.map(c=>({id:c.id,status:'ERROR',reason:'TOPOLOGY_REFERENCE_EXECUTION'}));}
 return cases.map((c,i)=>{
  const r=answers[i];let actual;
  try{actual=norm(c.actual??simulate(c.topology,c.scenario));}catch{return {id:c.id,status:'ERROR',reason:'TOPOLOGY_PRIMARY_EXECUTION'};}
  if(r?.status==='NOT RUN')return {id:c.id,status:'NOT RUN',reason:r.reason};
  if(!r||!['DELIVERED','BLACKHOLE'].includes(r.status))return {id:c.id,status:'ERROR',reason:r?.reason??'TOPOLOGY_REFERENCE_INVALID'};
  const expected=norm(r),agree=str(actual)===str(expected);
  return {id:c.id,status:agree?'PASS':'FAIL',reason:agree?'MATCH':'TOPOLOGY_REFERENCE_MISMATCH',actual,expected};
 });
}
export function fixtureComparisons(){
 const {topology:t,scenario:s}=JSON.parse(readFileSync(new URL('../../sim/fixture.json',import.meta.url),'utf8'));
 const ros=JSON.parse(readFileSync(new URL('../../sim/router-stick.fixture.json',import.meta.url),'utf8'));
 const cases=[],add=(id,topology,scenario)=>cases.push({id,topology,scenario});
 const change=(fn)=>{const x=clone(t);fn(x);return x;};
 const port=(x,d,p)=>x.devices.find(v=>v.id===d).interfaces.find(v=>v.id===p);
 add('routed',t,s);add('ttl-expiry',t,{...s,ttl:1});
 for(const id of ['a','t','r','b','c','d'])add('link-'+id,t,{...s,downLinks:[id]});
 for(const id of ['S1','S2','R','B'])add('device-'+id,t,{...s,downDevices:[id]});
 add('vlan-pruned',change(x=>port(x,'S2','t').allowed=[20]),s);
 add('native-match',change(x=>{port(x,'S1','t').nativeVlan=10;port(x,'S2','t').nativeVlan=10;}),s);
 add('native-mismatch',change(x=>{port(x,'S1','t').nativeVlan=10;port(x,'S2','t').nativeVlan=20;}),s);
 add('speed-mismatch',change(x=>{port(x,'S1','t').speedMbps=100;port(x,'S2','t').speedMbps=1000;}),s);
 const bad={prefix:'198.51.100.20/32',interface:'in',nextHop:'192.0.2.30',ad:200,metric:100,source:'static'};
 const good={prefix:'198.51.100.20/32',interface:'out',nextHop:'198.51.100.20',ad:1,metric:999,source:'static'};
 for(const [id,routes] of [['lpm',[bad]],['ad',[bad,good]],['same-source-metric',[{...bad,ad:1},{...good,metric:0}]],['cross-source-tie',[{...bad,ad:110,source:'ospf'},{...good,ad:110,source:'rip'}]]])add(id,change(x=>x.devices.find(d=>d.id==='R').routes=routes),s);
 const bcast={source:'A/e',dstMAC:'ff:ff:ff:ff:ff:ff'};
 for(const ip of ['255.255.255.255','192.0.2.255','192.0.2.99'])add('broadcast-'+ip,t,{...bcast,dstIP:ip});
 const mc=change(x=>port(x,'C','e').multicastMACs=['01:00:5e:00:00:01']);
 for(const ip of ['224.0.0.1','224.0.0.2','192.0.2.99'])add('multicast-'+ip,mc,{source:'A/e',dstIP:ip,dstMAC:'01:00:5e:00:00:01'});
 add('arp-request',t,{source:'A/e',dstIP:'192.0.2.1',arpOnly:true,dstMAC:'ff:ff:ff:ff:ff:ff'});
 add('arp-reply',t,{source:'R/in',dstIP:'192.0.2.10',arpOnly:true,dstMAC:'02:00:00:00:00:0a'});
 add('reverse',t,{...s,source:'B/e',dstIP:'192.0.2.10',srcPort:s.dstPort,dstPort:s.srcPort});
 add('reverse-missing-gateway',change(x=>delete port(x,'B','e').gateway),{...s,source:'B/e',dstIP:'192.0.2.10',srcPort:s.dstPort,dstPort:s.srcPort});
 add('router-stick',ros,s);
 for(const ttl of [1,64]){
  for(const ip of ['192.0.2.1','198.51.100.1']){
   add('local-router-'+ip+'-ttl'+ttl,t,{...s,dstIP:ip,ttl});
   add('local-router-stick-'+ip+'-ttl'+ttl,ros,{...s,dstIP:ip,ttl});
  }
 }
 // Explicit standard-derived expectations, so agreement on the same wrong result is not enough.
 const compared=compareReference(cases);
 const local=compared.filter(x=>x.id.startsWith('local-router-'));
 for(const r of local){
  const path=r.id.startsWith('local-router-stick-')?['A','S','R']:['A','S1','S2','R'];
  const ttl=Number(r.id.split('ttl').at(-1));
  const correct=v=>v?.status==='DELIVERED'&&v.deliveries.length===1&&str(v.deliveries[0].hops)===str(path)&&v.deliveries[0].fields.every(f=>f.ttl===ttl);
  if(!correct(r.actual)||!correct(r.expected)){r.status='FAIL';r.reason='RFC1812_LOCAL_EXPECTATION';}
 }
 const invalidCases=[];
 for(const [device,portId,ip] of [['A','e','192.0.2.255'],['A','e','192.0.2.0'],['R','in','192.0.2.255'],['R','out','198.51.100.0']]){
  invalidCases.push({id:'invalid-endpoint-'+device+'/'+portId+'/'+ip,topology:change(x=>port(x,device,portId).ip=ip),scenario:s});
 }
 const p=spawnSync('python3',[fileURLToPath(new URL('./topology-reference.py',import.meta.url))],{input:JSON.stringify(invalidCases),encoding:'utf8',timeout:30000});
 let invalidAnswers=[];try{if(p.status===0)invalidAnswers=JSON.parse(p.stdout);}catch{}
 for(const [i,c] of invalidCases.entries()){
  let actual='ACCEPTED';try{simulate(c.topology,c.scenario);}catch(e){actual=/Invalid or duplicate endpoint address|Invalid subinterface/.test(String(e))?'REJECTED':'ERROR';}
  const expected=invalidAnswers[i]?.status==='ERROR'&&/invalid endpoint host address/.test(invalidAnswers[i]?.reason??'')?'REJECTED':'ERROR';
  const ok=actual==='REJECTED'&&expected==='REJECTED';
  compared.push({id:c.id,status:ok?'PASS':'FAIL',reason:ok?'INVALID_ADDRESS_REJECTED':'RFC1122_INVALID_SOURCE',actual,expected});
 }
 return compared.map(x=>({id:'C20',name:'topology/'+x.id,primary:x.actual??null,independent:x.expected??null,agree:x.status==='PASS',status:x.status,reason:x.reason}));
}
