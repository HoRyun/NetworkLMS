import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateSnapshot,snapshotDelta} from './schema.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const {topology:t}=read('./fixture.json'),mapping=read('./curriculum.json'),schema=read('./topology.schema.json');
const cp=x=>JSON.parse(JSON.stringify(x));
function fixture(v='v01',previous=null){const a={...cp(t),version:v,previous:previous?.version??null,devices:t.devices.map(d=>({...cp(d),platform:d.kind==='host'?'synthetic-host':'IOS XE',release:'fixture-only'})),vlans:[{id:10,name:'test1'},{id:20,name:'test2'}],configLines:[],redundancyGroups:[],decisionIds:['fixture-decision'],services:[]};a.delta={...snapshotDelta(previous,a),why:'검증 전용 가상 데이터'};return a;}
test('version map, seven checkpoints, no certification topology',()=>{
 assert.equal(mapping.versions.length,28);assert.deepEqual(mapping.checkpointWeeks,[5,9,13,16,24,28,32]);assert.equal(mapping.versions.find(x=>x.version==='v21').previous,'v16');assert.deepEqual(schema.properties.version.enum,mapping.versions.map(x=>x.version));
});
test('synthetic snapshot and exact delta; exclude exam, reject duplicate or bad platform',()=>{
 const a=fixture();assert.deepEqual(validateSnapshot(a),[]);const b=fixture('v02',a);assert.deepEqual(validateSnapshot(b,a),[]);
 const x=cp(b);x.links[0].up=false;assert(validateSnapshot(x,a).includes('SCHEMA_DELTA'));x.delta={...snapshotDelta(a,x),why:'링크 변경'};assert.deepEqual(validateSnapshot(x,a),[]);
 const y=cp(a);y.version='v17';assert.deepEqual(validateSnapshot(y),['SCHEMA_VERSION']);
 const z=cp(a);z.devices[1].platform='NX-OS';assert(validateSnapshot(z).includes('SCHEMA_PLATFORM'));
 const q=cp(a);q.devices[0].interfaces[0].ip='10.0.0.1';assert(validateSnapshot(q).includes('SCHEMA_SYNTHETIC_ADDRESS'));
});

test('real JSON Schema rejects nested unknown fields and wrong types',()=>{
 const a=fixture();a.devices[0].interfaces[0].typo=true;assert(validateSnapshot(a).includes('SCHEMA_JSON_SHAPE'));
 const b=fixture();b.links[0].up='yes';assert(validateSnapshot(b).includes('SCHEMA_JSON_SHAPE'));
 const c=fixture();c.devices.find(d=>d.kind==='router').routes=[{prefix:'10.0.0.0/8',interface:'in',nextHop:'10.0.0.1'}];assert(validateSnapshot(c).includes('SCHEMA_ROUTE'));
});

test('W0-F02 schema rejects subnet endpoint addresses, not valid /31 or /32 values',()=>{
 for(const ip of ['192.0.2.0','192.0.2.255']){
  const a=fixture();a.devices[0].interfaces[0].ip=ip;a.delta={...snapshotDelta(null,a),why:'검증'};
  assert(validateSnapshot(a).includes('SCHEMA_SYNTHETIC_ADDRESS'));
 }
 for(const prefix of [31,32]){
  const a=fixture();Object.assign(a.devices[0].interfaces[0],{ip:'192.0.2.0',prefix});a.delta={...snapshotDelta(null,a),why:'검증'};
  assert.deepEqual(validateSnapshot(a),[]);
 }
});
