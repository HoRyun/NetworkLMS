// Read-only adapter contract for future authored artifacts. No authoring or approval side effects.
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import * as G from './check-topology.mjs';
import {supportedVersion,simulate} from '../sim/model.mjs';
import {same,blastRadius,checkpoints,checkpointCheck} from '../sim/artifacts.mjs';
import {validateSnapshot} from '../sim/schema.mjs';
import {compareReference} from './independent/topology-reference.mjs';
const ids=Object.keys(G.codes), unique=a=>new Set(a).size===a.length;
const result=(status,evidence)=>({status,evidence});
const missing=reason=>Object.fromEntries(ids.map(k=>[k,result('NOT RUN',reason)]));
const invalid=reason=>Object.fromEntries(ids.map(k=>[k,result('FAIL',reason)]));
const arr=x=>Array.isArray(x)?x:[];
export function checkBundle(topology,previous,bundle,inventory){
 if(!topology||!bundle)return missing('Topology snapshot or authored bundle absent');
 if(!supportedVersion(topology.version)||bundle.version!==topology.version||!Array.isArray(inventory)||!inventory.length)return invalid('Invalid topology version or actual question inventory absent');
 const allIds=inventory.map(q=>q.id),rows=arr(bundle.questions),scenarioRows=arr(bundle.scenarios),scenarios=new Map(scenarioRows.map(s=>[s.id,s]));
 const trace=rows.map(q=>({id:q.id,version:q.version,layer:q.layer}));
 const errors=Object.fromEntries(ids.map(id=>[id,[]]));
 const add=(id,codes)=>errors[id].push(...codes);
 const schema=validateSnapshot(topology,previous);if(schema.length)add('C18',schema);
 if(!unique(allIds)||!unique(rows.map(q=>q.id))||!same([...allIds].sort(),rows.map(q=>q.id).sort()))add('C19',['TRACE_QUESTION_INVENTORY_MISMATCH']);
 for(const q of rows){
  const actual=inventory.find(x=>x.id===q.id);
  if(!actual||actual.lessonId!==q.lessonId||q.version!==topology.version||!Number.isInteger(q.seed)||q.seed<0||!scenarios.has(q.scenarioId))add('C19',['TRACE_QUESTION_BINDING_INVALID']);
 }
 add('C19',G.C19({version:topology.version,questions:trace,configLines:topology.configLines}));
 if(!scenarioRows.length||!unique(scenarioRows.map(s=>s.id))||scenarioRows.some(s=>!s.id||!s.scenario))add('C18',['TOPOLOGY_SCENARIO_INVENTORY_INVALID']);
 for(const s of scenarioRows){
  add('C18',G.C18({topology,previous,scenario:s.scenario,output:s.output,questionKey:s.questionKey,visualization:s.visualization,configLines:bundle.configLines}));
  add('C22',G.C22({topology,scenario:s.scenario,key:s.questionKey,visualization:s.visualization,skill:bundle.visualizeSkill}));
 }
 // Model answers must be linked to actual runtime question keys, not only a duplicate bundle key.
 for(const q of rows){
  const runtime=inventory.find(x=>x.id===q.id),s=scenarios.get(q.scenarioId);
  if(!runtime||!s)continue;
  if(q.kind==='path'||q.kind==='fields'||q.kind==='failure'){
   const candidates=arr(s.questionKey);
   const expected=q.kind==='fields'?candidates.map(x=>x.fields):candidates.map(x=>x.hops);
   if(q.kind==='failure'&&!candidates.length)expected.push([]);
   if(!expected.some(x=>same(x,q.answer))||!same(runtime.answer,q.answer))add('C18',['TOPOLOGY_RUNTIME_KEY_MISMATCH']);
  }else if(q.kind==='essay'){
   if(runtime.selfCheck!==true||!arr(q.requiredConcepts).length||!arr(q.forbiddenMisconceptions).length||typeof q.modelAnswer!=='string'||!q.modelAnswer.trim())add('C19',['TRACE_SELF_CHECK_INVALID']);
  }else add('C18',['TOPOLOGY_QUESTION_VALIDATOR_NOT_IMPLEMENTED']);
 }
 const mutationSets=arr(bundle.mutationSets);
 if(!mutationSets.length)add('C20',['SIM_MUTATION_MISSING']);
 if(!unique(mutationSets.map(s=>s.scenarioId)))add('C20',['SIM_MUTATION_DUPLICATE_SCENARIO']);
 for(const s of mutationSets){const row=scenarios.get(s.scenarioId);if(!row)add('C20',['SIM_MUTATION_SCENARIO_MISSING']);else add('C20',G.C20({topology,scenario:row.scenario,mutations:s.mutations}));}
 for(const row of scenarioRows){
  if(!row.scenario)continue;
  try{if(!(row.scenario.downLinks??[]).length&&!(row.scenario.downDevices??[]).length&&simulate(topology,row.scenario).status==='DELIVERED'&&!mutationSets.some(s=>s.scenarioId===row.id))add('C20',['SIM_MUTATION_SCENARIO_COVERAGE']);}
  catch{add('C20',['SIM_BASELINE_INVALID']);}
 }
 const week=Number(topology.version.slice(1));
 const features=arr(bundle.redundancyFeatures);
 if(topology.redundancyGroups.length&&!features.length)add('C21',['FAILURE_INVENTORY_MISSING']);
 if(features.length)add('C21',G.C21({features,items:bundle.failureItems}));
 if(checkpoints.includes(week))add('C21',checkpointCheck(topology,week,bundle.checkpointItems).errors);
 // Future author must link declared protected flows to all failure outcomes.
 try{
  const protectedFlows=arr(bundle.protectedScenarioIds).map(id=>({id,scenario:scenarios.get(id)?.scenario}));
  if(!protectedFlows.length||protectedFlows.some(x=>!x.scenario)||!same(blastRadius(topology,protectedFlows),bundle.spof))add('C21',['FAILURE_SPOF_MISMATCH']);
 }catch{add('C21',['FAILURE_SPOF_INVALID']);}
 add('C23',G.C23({inventory:bundle.claimInventory,claims:bundle.claims,gradedClaimIds:bundle.gradedClaimIds}));
 // A structurally separate reference must not consume copied expected data.
 const referencePending=[];
 if(!schema.length&&scenarioRows.length&&scenarioRows.every(s=>s.scenario)){
  const cases=scenarioRows.map(s=>({id:s.id,topology,scenario:s.scenario}));
  for(const r of compareReference(cases)){
   if(r.status==='FAIL'||r.status==='ERROR')add('C18',[r.reason+':'+r.id]);
   else if(r.status==='NOT RUN')referencePending.push(r.id+':'+r.reason);
  }
 }
 // No production renderer or official documentation truth may be inferred from machine records.
 const out={};
 for(const id of ids)out[id]=errors[id].length?result('FAIL',[...new Set(errors[id])].join('; ')):result('NOT RUN','Normalized authored artifacts passed; independent production renderer/technical review still required'+(id==='C18'&&referencePending.length?'; reference unsupported: '+referencePending.join(', '):''));
 return out;
}
export function loadBundle(root,version,inventory){
 if(!supportedVersion(version))return invalid('Version excluded by Section 10');
 const dir=resolve(root,'data/topology'),path=resolve(dir,version+'.json'),artifact=resolve(dir,version+'.artifacts.json');
 if(!existsSync(path)&&!existsSync(artifact))return missing('No authored topology for '+version);
 if(!existsSync(path)||!existsSync(artifact))return invalid('Incomplete authored topology artifact pair for '+version);
 try{
  const topology=JSON.parse(readFileSync(path,'utf8')),bundle=JSON.parse(readFileSync(artifact,'utf8'));
  if(topology.version!==version)return invalid('Topology file version mismatch');
  if(topology.previous!==null&&!supportedVersion(topology.previous))return invalid('Invalid predecessor version');
  const previous=topology.previous?JSON.parse(readFileSync(resolve(dir,topology.previous+'.json'),'utf8')):null;
  const claims=JSON.parse(readFileSync(resolve(root,'claims.json'),'utf8')),decisions=JSON.parse(readFileSync(resolve(dir,'decisions.json'),'utf8')),spof=JSON.parse(readFileSync(resolve(dir,'spof.json'),'utf8'));
  if(!Array.isArray(claims.claims)||!Array.isArray(decisions.decisions)||!same(claims.claims,bundle.claims)||!same(spof.versions?.[version],bundle.spof)||topology.decisionIds.some(id=>!decisions.decisions.some(d=>d.id===id&&d.context&&d.decision&&Array.isArray(d.alternatives)&&d.alternatives.length&&d.tradeOffs)))return invalid('Canonical claims, decisions or SPOF inventory mismatch');
  return checkBundle(topology,previous,bundle,inventory);
 }catch{return invalid('Topology bundle loading or validation failed');}
}
