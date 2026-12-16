import {simulate,supportedVersion} from './model.mjs';
export const checkpoints=[5,9,13,16,24,28,32];
const cp=x=>JSON.parse(JSON.stringify(x));
const sort=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
// Normalized setting records, not CLI or verified Cisco commands. A future authoring adapter must render and cite each CLI line.
export function deriveConfigLines(t){
 if(!supportedVersion(t.version))throw Error('Version out of scope');
 const out=[];
 for(const d of [...t.devices].sort(sort)){
  const add=(id,setting)=>out.push({id:d.id+'/'+id,device:d.id,version:t.version,layer:3,setting});
  for(const p of [...d.interfaces].sort(sort)){
   for(const k of Object.keys(p).filter(k=>!['id','subinterfaces'].includes(k)).sort())add('interface/'+p.id+'/'+k,{interface:p.id,field:k,value:p[k]});
   for(const q of [...(p.subinterfaces??[])].sort(sort))for(const k of Object.keys(q).filter(k=>k!=='id').sort())add('subinterface/'+q.id+'/'+k,{interface:q.id,parent:p.id,field:k,value:q[k]});
  }
  for(const [i,route] of (d.routes??[]).entries())add('route/'+i,{route:cp(route)});
 }
 return out;
}
export function gradePath(expected,actual){
 if(!Array.isArray(expected)||!Array.isArray(actual))throw Error('Path arrays required');
 const wrong=Array.from({length:Math.max(expected.length,actual.length)},(_,i)=>i).find(i=>expected[i]!==actual[i]);
 return {correct:wrong===undefined,firstWrongHop:wrong===undefined?null:wrong+1,expected:wrong===undefined?null:expected[wrong]??null,actual:wrong===undefined?null:actual[wrong]??null};
}
// Scope is the declared set of protected flows. This is blast-radius inventory, not global availability certification.
export function blastRadius(t,scenarios){
 if(!Array.isArray(scenarios)||!scenarios.length||new Set(scenarios.map(s=>s.id)).size!==scenarios.length||scenarios.some(s=>!s.id))throw Error('Unique protected flows required');
 const base=scenarios.map(s=>({id:s.id,scenario:s.scenario,result:simulate(t,s.scenario)}));
 if(base.some(s=>s.result.status!=='DELIVERED'))throw Error('Protected flow baseline not delivered');
 const faults=[...t.links.map(l=>({kind:'link',id:l.id})),...t.devices.map(d=>({kind:'device',id:d.id}))].sort((a,b)=>(a.kind+'/'+a.id).localeCompare(b.kind+'/'+b.id));
 return faults.map(f=>{
  const affected=[],changed=[];
  for(const b of base){
   const s=cp(b.scenario),key=f.kind==='link'?'downLinks':'downDevices';s[key]=[...(s[key]??[]),f.id];
   const x=simulate(t,s);
   if(x.status!=='DELIVERED')affected.push(b.id);
   if(!same(x.deliveries,b.result.deliveries))changed.push(b.id);
  }
  return {...f,affected,changed,spof:affected.length>0};
 });
}
// Authored seed verification: model answers only, not learner mastery; self-check essays separate.
export function checkpointCheck(t,week,items){
 if(!checkpoints.includes(week)||t.version!=='v'+String(week).padStart(2,'0')||!Array.isArray(items)||!items.length)return {errors:['CHECKPOINT_SCOPE'],accuracy:0};
 const e=[],ids=new Set(),seeds=new Set(),normal=new Set(),failures=new Set();
 let correct=0,total=0;
 for(const q of items){
  if(!q.id||ids.has(q.id)||!Number.isInteger(q.seed)||q.seed<0||seeds.has(q.seed)||!q.scenario||!Array.isArray(q.answer)||!Array.isArray(q.fields)){e.push('CHECKPOINT_ITEM_INVALID');continue;}
  ids.add(q.id);seeds.add(q.seed);total++;
  let x;try{x=simulate(t,q.scenario);}catch{e.push('CHECKPOINT_MODEL_INVALID');continue;}
  const faults=[...(q.scenario.downLinks??[]).map(id=>'link/'+id),...(q.scenario.downDevices??[]).map(id=>'device/'+id)];
  if(q.kind==='normal'&&faults.length===0&&x.status==='DELIVERED')normal.add(q.scenario.source+'>'+q.scenario.dstIP+'/'+(q.scenario.protocol??'ICMP')+'/'+(q.scenario.dstPort??''));
  else if(q.kind==='failure'&&faults.length>0){
   if(new Set(faults).size!==faults.length)e.push('CHECKPOINT_FAILURE_DUPLICATE');
   try{
    const baseline=simulate(t,{...q.scenario,downLinks:[],downDevices:[]});
    if(baseline.status!=='DELIVERED'||(x.status===baseline.status&&same(x.deliveries,baseline.deliveries)))e.push('CHECKPOINT_FAILURE_NO_EFFECT');
    else failures.add([...new Set(faults)].sort().join(','));
   }catch{e.push('CHECKPOINT_MODEL_INVALID');}
   if(x.status!=='DELIVERED'&&q.scenario.expectedStatus!==x.status)e.push('CHECKPOINT_FAILURE_UNINTENTIONAL');
  }
  else e.push('CHECKPOINT_KIND_INVALID');
  // Explicit path selection is necessary if model produces multiple eligible deliveries; no silent choice.
  const delivery=x.deliveries.find(d=>same(d.hops,q.answer));
  if(x.status==='DELIVERED'&&delivery&&gradePath(delivery.hops,q.answer).correct&&same(delivery.fields,q.fields)||x.status!=='DELIVERED'&&q.answer.length===0&&q.fields.length===0)correct++;
  else e.push('CHECKPOINT_ANSWER_MISMATCH');
 }
 if(normal.size<3||failures.size<3)e.push('CHECKPOINT_COVERAGE');
 const accuracy=total?100*correct/total:0;
 if(accuracy<90)e.push('CHECKPOINT_PATH_ACCURACY');
 return {errors:[...new Set(e)],accuracy,correct,total};
}
