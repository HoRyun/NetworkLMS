import {supportedVersion,prefixMatch,simulate,validEndpointAddress} from './model.mjs';
import {readFileSync} from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
const jsonSchema=JSON.parse(readFileSync(new URL('./topology.schema.json',import.meta.url),'utf8'));
const shape=new Ajv2020({allErrors:true,strict:true,allowUnionTypes:true}).compile(jsonSchema);
const unique=a=>new Set(a).size===a.length;
const doc=ip=>{try{return ['192.0.2.0/24','198.51.100.0/24','203.0.113.0/24'].some(p=>prefixMatch(ip,p));}catch{return false;}};
const validMac=m=>typeof m==='string'&&/^[0-9a-f][26ae](?::[0-9a-f]{2}){5}$/i.test(m);
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const eq=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const inventory=t=>Object.fromEntries(['devices','links','vlans','configLines','redundancyGroups','services'].flatMap(k=>(t?.[k]??[]).map(v=>[k+'/'+v.id,v])));
export function snapshotDelta(previous,current){
 const a=inventory(previous),b=inventory(current);
 return {added:Object.keys(b).filter(k=>!(k in a)).sort(),changed:Object.keys(b).filter(k=>k in a&&!eq(a[k],b[k])).sort(),removed:Object.keys(a).filter(k=>!(k in b)).sort()};
}
export function validateSnapshot(t,previous=null){
 const errors=[];if(!t||!supportedVersion(t.version))return ['SCHEMA_VERSION'];
 if(!shape(t))return ['SCHEMA_JSON_SHAPE'];
 const allowed=['version','previous','delta','devices','links','vlans','configLines','redundancyGroups','decisionIds','services'];
 if(Object.keys(t).some(k=>!allowed.includes(k))||allowed.some(k=>!Object.hasOwn(t,k)))errors.push('SCHEMA_FIELDS');
 const w=Number(t.version.slice(1)),prev=w===1?null:w===21?'v16':'v'+String(w-1).padStart(2,'0');
 if(t.previous!==prev||(previous?.version??null)!==prev)errors.push('SCHEMA_PREDECESSOR');
 for(const k of ['devices','links','vlans','configLines','redundancyGroups','decisionIds','services'])if(!Array.isArray(t[k]))return [...errors,'SCHEMA_INVENTORY'];
 if(!t.devices.length||!t.decisionIds.length||!unique(t.decisionIds)||t.decisionIds.some(x=>typeof x!=='string'||!x))errors.push('SCHEMA_INVENTORY');
 for(const k of ['devices','links','vlans','configLines','redundancyGroups','services'])if(!unique(t[k].map(x=>x?.id))||t[k].some(x=>!x||x.id==null||x.id===''))errors.push('SCHEMA_DUPLICATE_ID');
 const devices=new Set(t.devices.map(d=>d.id)),vlans=new Set(t.vlans.map(v=>v.id));
 if(t.vlans.some(v=>!Number.isInteger(v.id)||v.id<1||v.id>4094||typeof v.name!=='string'||!v.name))errors.push('SCHEMA_VLAN');
 for(const d of t.devices){
  if(!d.release||!['host','switch','router'].includes(d.kind)||!(d.kind==='host'?d.platform==='synthetic-host':['IOS','IOS XE',...(w===28?['NX-OS']:[])].includes(d.platform)))errors.push('SCHEMA_PLATFORM');
  if(!Array.isArray(d.interfaces)||!d.interfaces.length){errors.push('SCHEMA_INTERFACE');continue;}
  const ports=new Set(d.interfaces.flatMap(p=>[p.id,...(p.subinterfaces??[]).map(q=>q.id)]));
  for(const r of d.routes??[]){const [ip,bits,...rest]=r.prefix.split('/');if(rest.length||!/^\d+$/.test(bits??'')||!(r.prefix==='0.0.0.0/0'||doc(ip)&&Number(bits)>=24&&Number(bits)<=32)||r.nextHop!=null&&!doc(r.nextHop)||!ports.has(r.interface))errors.push('SCHEMA_ROUTE');}
  for(const p of d.interfaces){
   for(const v of [p.vlan,p.nativeVlan,...(p.allowed??[])].filter(x=>x!=null))if(!vlans.has(v))errors.push('SCHEMA_VLAN');
   for(const q of [p,...(p.subinterfaces??[])]){if(q.ip!=null&&(!validEndpointAddress(q.ip,q.prefix)||!validMac(q.mac)))errors.push('SCHEMA_SYNTHETIC_ADDRESS');if(q.gateway!=null&&!doc(q.gateway))errors.push('SCHEMA_SYNTHETIC_ADDRESS');if(q.vlan!=null&&!vlans.has(q.vlan))errors.push('SCHEMA_VLAN');}
  }
 }
 if(t.configLines.some(c=>!devices.has(c.device)||c.version!==t.version||!Number.isInteger(c.layer)||c.layer<1||c.layer>6||!c.setting||typeof c.setting!=='object'||Array.isArray(c.setting)))errors.push('SCHEMA_CONFIG');
 if(t.services.some(s=>!devices.has(s.device)||!['TCP','UDP'].includes(s.protocol)||!Number.isInteger(s.port)||s.port<1||s.port>65535))errors.push('SCHEMA_SERVICE');
 if(t.redundancyGroups.some(g=>!Array.isArray(g.members)||g.members.length<2||!unique(g.members)||!g.type))errors.push('SCHEMA_REDUNDANCY');
 if(!t.delta||typeof t.delta.why!=='string'||!/[가-힣]/.test(t.delta.why)||!eq(snapshotDelta(previous,t),{added:t.delta.added,changed:t.delta.changed,removed:t.delta.removed}))errors.push('SCHEMA_DELTA');
 // Model validates links, interfaces and address uniqueness even when no packet is delivered.
 const src=t.devices.find(d=>d.kind==='host')?.interfaces?.[0];const host=t.devices.find(d=>d.kind==='host');
 if(!src?.ip)errors.push('SCHEMA_MODEL_HOST');else try{simulate(t,{source:host.id+'/'+src.id,dstIP:src.ip});}catch{errors.push('SCHEMA_MODEL_INVALID');}
 return [...new Set(errors)];
}
