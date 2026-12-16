import {simulate,supportedVersion} from '../sim/model.mjs';
import {validateSnapshot} from '../sim/schema.mjs';
import {deriveConfigLines,same,checkpoints,checkpointCheck} from '../sim/artifacts.mjs';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const list=x=>Array.isArray(x)?x:[];
const validVersion=supportedVersion;
export const codes={C18:1,C19:1,C20:1,C21:1,C22:1,C23:1};
export function C18(x){
 const errors=[];
 if(!x.topology||!x.scenario||!x.output||!x.questionKey||!x.visualization||!Array.isArray(x.configLines)||!x.configLines.length||!Array.isArray(x.topology.configLines)||!x.topology.configLines.length)return ['TOPOLOGY_ARTIFACT_MISSING'];
 let computed;try{if(validateSnapshot(x.topology,x.previous??null).length)return ['TOPOLOGY_INVALID'];computed=simulate(x.topology,x.scenario);}catch{return ['TOPOLOGY_INVALID'];}
 if(!eq(computed,x.output))errors.push('TOPOLOGY_OUTPUT_MISMATCH');
 if(!eq(computed.deliveries,x.questionKey))errors.push('TOPOLOGY_KEY_MISMATCH');
 if(!eq(computed.deliveries,x.visualization))errors.push('TOPOLOGY_VISUAL_MISMATCH');
 if(!same(x.configLines,x.topology.configLines)||!same(x.configLines,deriveConfigLines(x.topology)))errors.push('TOPOLOGY_CONFIG_MISMATCH');
 if(computed.status!==(x.scenario.expectedStatus??'DELIVERED'))errors.push('TOPOLOGY_UNINTENTIONAL_FAILURE');
 return errors;
}
export function C19(x){
 if(!validVersion(x.version)||!list(x.questions).length||!list(x.configLines).length)return ['TRACE_MISSING_INVENTORY'];
 const rows=[...x.questions,...x.configLines],ids=new Set();
 return rows.some(r=>typeof r.id!=='string'||!r.id||ids.has(r.id)||!ids.add(r.id)||r.version!==x.version||!Number.isInteger(r.layer)||r.layer<1||r.layer>6)?['TRACE_INVALID']: [];
}
export function C20(x){
 if(!x.topology||!x.scenario||!Array.isArray(x.mutations)||!x.mutations.length)return ['SIM_MUTATION_MISSING'];
 let base;try{base=simulate(x.topology,x.scenario);}catch{return ['SIM_INVALID'];}
 if(base.status!=='DELIVERED'||!eq(base,simulate(x.topology,x.scenario)))return ['SIM_BASELINE_INVALID'];
 const errors=[];
 for(const m of x.mutations){
  try{
   const t=JSON.parse(JSON.stringify(x.topology)),s=JSON.parse(JSON.stringify(x.scenario));
   if(m.kind==='link')s.downLinks=[...(s.downLinks||[]),m.id];
   else if(m.kind==='vlan'){const p=t.devices.find(d=>d.id===m.device)?.interfaces.find(i=>i.id===m.interface);if(!p||p.mode!=='trunk')throw Error('missing trunk');p.allowed=m.allowed;}
   else throw Error('unsupported mutation');
   const a=simulate(t,s);
   if(eq(base.deliveries.map(d=>d.hops),a.deliveries.map(d=>d.hops))||a.status!==m.expectedStatus||!eq(a.deliveries.map(d=>d.hops),m.expectedHops))errors.push('SIM_MUTATION_SURVIVED');
  }catch{errors.push('SIM_MUTATION_INVALID');}
 }
 // Section 10 Tier A: a topology without trunks must still test its real links, not invent a VLAN feature.
 const deliveredPorts=new Set(base.deliveries.flatMap(d=>d.fields.flatMap(f=>[f.from,f.to])));
 const trunkOnPath=x.topology.devices.some(d=>d.interfaces.some(p=>p.mode==='trunk'&&deliveredPorts.has(d.id+'/'+p.id)));
 const required=trunkOnPath?['link','vlan']:['link'];
 if(!required.every(k=>x.mutations.some(m=>m.kind===k)))errors.push('SIM_MUTATION_KIND_MISSING');
 return [...new Set(errors)];
}
export function C21(x){
 if(!Array.isArray(x.features)||!x.features.length||!Array.isArray(x.items))return ['FAILURE_INVENTORY_MISSING'];
 const errors=[];
 for(const f of x.features){
  const own=x.items.filter(i=>i.feature===f.id&&i.week===f.week&&i.type==='failure'&&i.failureId&&i.id);
  if(new Set(own.map(i=>i.failureId)).size<2||new Set(own.map(i=>i.id)).size<2)errors.push('FAILURE_COVERAGE_LOW');
  if(!x.items.some(i=>i.feature===f.id&&i.type==='regression'&&i.week>f.week&&checkpoints.includes(i.week)&&i.checkpoint===true&&own.some(o=>o.failureId===i.failureId)))errors.push('FAILURE_REGRESSION_MISSING');
 }
 if(x.checkpointWeek!=null){if(!x.topology||!Array.isArray(x.checkpointItems))errors.push('CHECKPOINT_SCOPE');else errors.push(...checkpointCheck(x.topology,x.checkpointWeek,x.checkpointItems).errors);}
 return [...new Set(errors)];
}
export function C22(x){
 if(!x.topology||!x.scenario||!x.key||!x.visualization)return ['VISUAL_DATA_MISSING'];
 let computed;try{computed=simulate(x.topology,x.scenario).deliveries;}catch{return ['VISUAL_MODEL_INVALID'];}
 const e=[];
 if(!eq(computed,x.key)||!eq(computed,x.visualization))e.push('VISUAL_HOP_MISMATCH');
 if(!x.skill?.commit||!/^[a-f0-9]{40}$/.test(x.skill.commit)||!['SKILL.md','references/skeleton.md'].every(p=>list(x.skill.files).includes(p)))e.push('VISUAL_SKILL_MISSING');
 return e;
}
export function C23(x){
 if(!Array.isArray(x.inventory)||!x.inventory.length||!Array.isArray(x.claims)||!Array.isArray(x.gradedClaimIds))return ['TOPOLOGY_CLAIM_INVENTORY_MISSING'];
 const e=[];
 for(const i of x.inventory){
  const matches=x.claims.filter(c=>c.id===i.claimId);
  const c=matches[0];
  if(matches.length!==1||c.text!==i.text||!['command','default','timing'].includes(i.kind)||c.kind!==i.kind||c.platform!==i.platform||c.release!==i.release){e.push('TOPOLOGY_CLAIM_MISSING');continue;}
  if(c.status==='UNVERIFIED'){if(x.gradedClaimIds.includes(c.id))e.push('TOPOLOGY_UNVERIFIED_GRADED');continue;}
  if(c.status!=='VERIFIED'||!/^https:\/\/(?:www\.)?cisco\.com\//.test(c.url||'')||!c.section||!c.release||!['IOS','IOS XE','NX-OS'].includes(c.platform))e.push('TOPOLOGY_CLAIM_SOURCE_INVALID');
 }
 if(x.gradedClaimIds.some(id=>!x.inventory.some(i=>i.claimId===id)))e.push('TOPOLOGY_CLAIM_MISSING');
 return [...new Set(e)];
}
