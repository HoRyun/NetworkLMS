import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {simulate} from './model.mjs';
import {deriveConfigLines,gradePath,blastRadius,checkpointCheck} from './artifacts.mjs';
const {topology:t,scenario:s}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url),'utf8'));
const cp=x=>JSON.parse(JSON.stringify(x));
test('settings are derived from topology, stable and change on VLAN mutation',()=>{
 const a={...cp(t),version:'v01'},b=deriveConfigLines(a);assert.deepEqual(b,deriveConfigLines(a));assert(b.length>0);
 a.devices[1].interfaces[0].vlan=20;assert.notDeepEqual(b,deriveConfigLines(a));
});
test('path exact match reports first wrong hop and extra hop',()=>{
 assert.equal(gradePath(['A','B'],['A','B']).correct,true);assert.equal(gradePath(['A','B'],['A','C']).firstWrongHop,2);assert.equal(gradePath(['A'],['A','B']).firstWrongHop,2);
});
test('blast radius is recomputed by failure, scoped to declared protected flows',()=>{
 const x=blastRadius(t,[{id:'web',scenario:s},{id:'local',scenario:{source:'C/e',dstIP:'192.0.2.10'}}]);
 assert.deepEqual(x.find(f=>f.kind==='link'&&f.id==='b').affected,['web']);
 assert.deepEqual(x.find(f=>f.kind==='link'&&f.id==='t').affected,['web','local']);
 assert.equal(x.find(f=>f.kind==='link'&&f.id==='d').spof,false);
});
test('checkpoint seeds, 3 normal flows, 3 failures, exact model answers',()=>{
 const top={...t,version:'v05'},flows=[s,{source:'A/e',dstIP:'192.0.2.30'},{...s,protocol:'UDP',dstPort:53},...['t','r','b'].map(id=>({...s,downLinks:[id],expectedStatus:'BLACKHOLE'}))];
 const items=flows.map((scenario,i)=>{const x=simulate(top,scenario),d=x.deliveries[0];return {id:'q'+i,seed:i,kind:i<3?'normal':'failure',scenario,answer:d?.hops??[],fields:d?.fields??[]};});
 assert.deepEqual(checkpointCheck(top,5,items),{errors:[],accuracy:100,correct:6,total:6});
 const y=cp(items);y[0].answer=['A','wrong'];const bad=checkpointCheck(top,5,y);assert(bad.errors.includes('CHECKPOINT_PATH_ACCURACY'));assert(bad.errors.includes('CHECKPOINT_ANSWER_MISMATCH'));assert.equal(bad.accuracy,500/6);
 const z=cp(items);z[5].seed=0;assert(checkpointCheck(top,5,z).errors.includes('CHECKPOINT_ITEM_INVALID'));
});

test('checkpoint failures must affect a delivered baseline and cannot use duplicate fault IDs',()=>{
 const top={...t,version:'v05'},q={id:'fake',seed:0,kind:'failure',scenario:{...s,downLinks:['d','d']}};
 const x=simulate(top,q.scenario);q.answer=x.deliveries[0].hops;q.fields=x.deliveries[0].fields;
 const r=checkpointCheck(top,5,[q]);assert(r.errors.includes('CHECKPOINT_FAILURE_NO_EFFECT'));assert(r.errors.includes('CHECKPOINT_FAILURE_DUPLICATE'));
});
