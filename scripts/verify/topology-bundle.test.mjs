import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {checkBundle,loadBundle} from './topology-bundle.mjs';
import {blastRadius} from '../sim/artifacts.mjs';
const x=JSON.parse(readFileSync(new URL('./fixtures/C18/pass/valid.json',import.meta.url),'utf8')).input;
const t=x.topology,scenario=x.scenario,claim={id:'claim',text:'fixture command',kind:'command',platform:'IOS XE',release:'fixture-only',status:'VERIFIED',url:'https://www.cisco.com/fixture',section:'fixture'};
function good(){return {version:'v01',questions:[{id:'q',lessonId:'lesson',version:'v01',layer:2,seed:1,scenarioId:'s',kind:'path',answer:x.questionKey[0].hops}],scenarios:[{id:'s',scenario,output:x.output,questionKey:x.questionKey,visualization:x.visualization}],configLines:x.configLines,visualizeSkill:{commit:'a'.repeat(40),files:['SKILL.md','references/skeleton.md']},mutationSets:[{scenarioId:'s',mutations:[{kind:'link',id:'t',expectedStatus:'BLACKHOLE',expectedHops:[]},{kind:'vlan',device:'S2',interface:'t',allowed:[20],expectedStatus:'BLACKHOLE',expectedHops:[]}]}],redundancyFeatures:[],failureItems:[],protectedScenarioIds:['s'],spof:blastRadius(t,[{id:'s',scenario}]),claimInventory:[{claimId:claim.id,text:claim.text,kind:claim.kind,platform:claim.platform,release:claim.release}],claims:[claim],gradedClaimIds:['claim']};}
const inv=[{id:'q',lessonId:'lesson',answer:x.questionKey[0].hops}];
test('positive normalized bundle cannot self-approve; actual runtime key mutation fails C18',()=>{
 const b=good();const out=checkBundle(t,null,b,inv);assert(Object.values(out).every(r=>r.status==='NOT RUN'),JSON.stringify(out));
 assert.equal(checkBundle(t,null,b,[{...inv[0],answer:['wrong']}]).C18.status,'FAIL');
 b.questions[0].lessonId='wrong';assert.equal(checkBundle(t,null,b,inv).C19.status,'FAIL');
});
test('missing topology not run, incomplete pair fails and exam version rejected',()=>{
 const root=mkdtempSync(join(tmpdir(),'topology-adapter-'));try{
 assert.equal(loadBundle(root,'v01',inv).C18.status,'NOT RUN');assert.equal(loadBundle(root,'v17',inv).C18.status,'FAIL');
 mkdirSync(join(root,'data/topology'),{recursive:true});writeFileSync(join(root,'data/topology/v01.json'),JSON.stringify(t));assert.equal(loadBundle(root,'v01',inv).C18.status,'FAIL');
 const b=good();writeFileSync(join(root,'data/topology/v01.artifacts.json'),JSON.stringify(b));assert.equal(loadBundle(root,'v01',inv).C18.status,'FAIL');
 writeFileSync(join(root,'claims.json'),JSON.stringify({claims:b.claims}));writeFileSync(join(root,'data/topology/decisions.json'),JSON.stringify({decisions:[{id:'fixture',context:'fixture',decision:'fixture',alternatives:['fixture'],tradeOffs:'fixture'}]}));writeFileSync(join(root,'data/topology/spof.json'),JSON.stringify({versions:{v01:b.spof}}));assert.equal(loadBundle(root,'v01',inv).C18.status,'NOT RUN');
 }finally{rmSync(root,{recursive:true,force:true});}
});
test('SPOF and claims are fail closed',()=>{
 const b=good();b.spof=[];b.claims[0]={...claim,status:'UNVERIFIED'};const out=checkBundle(t,null,b,inv);assert.equal(out.C21.status,'FAIL');assert.equal(out.C23.status,'FAIL');
});

test('every normal delivered scenario requires its own mutation set',()=>{
 const b=good();b.scenarios.push({...b.scenarios[0],id:'untested'});
 const out=checkBundle(t,null,b,inv);assert.equal(out.C20.status,'FAIL');assert(out.C20.evidence.includes('SIM_MUTATION_SCENARIO_COVERAGE'));
});

import {compareReference} from './independent/topology-reference.mjs';
test('separate reference detects a copied wrong path or TTL even if the primary says delivered',()=>{
 const a=JSON.parse(JSON.stringify(x.output));a.deliveries[0].fields.at(-1).ttl++;
 const good=compareReference([{id:'good',topology:t,scenario}]);assert.equal(good[0].status,'PASS',JSON.stringify(good));
 const bad=compareReference([{id:'wrong',topology:t,scenario,actual:a}]);assert.equal(bad[0].status,'FAIL');assert.equal(bad[0].reason,'TOPOLOGY_REFERENCE_MISMATCH');
 const pending=compareReference([{id:'aging',topology:t,scenario:{...scenario,macElapsedSeconds:1}}]);assert.equal(pending[0].status,'NOT RUN');
});
