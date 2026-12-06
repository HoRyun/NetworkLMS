import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import * as checks from './check-structure.mjs';
for(const [id,codes] of Object.entries(checks.codes)){
 const covered=new Set();
 for(const kind of ['pass','fail']){
  const dir=new URL('./fixtures/'+id+'/'+kind+'/',import.meta.url);
  const names=readdirSync(dir).filter(n=>n.endsWith('.json')).sort();
  assert(names.length,id+' '+kind+' fixtures missing');
  for(const name of names){
   const f=JSON.parse(readFileSync(new URL(name,dir),'utf8'));
   if(kind==='fail')covered.add(f.expected);
   test(id+' '+kind+' '+name,()=>{
    const out=checks[id](f.input);
    if(kind==='pass')assert.deepEqual(out,[]);
    else assert(out.some(x=>x.code===f.expected),JSON.stringify(out));
   });
  }
 }
 test(id+' every declared code has a negative fixture',()=>assert.deepEqual([...covered].sort(),[...codes].sort()));
}

test('W0-F03 catch-all aliases versus legitimate sentences; exact thresholds retained',()=>{
 const rows=Array.from({length:20},(_,i)=>{
  const k=i<7?0:i<12?1:i<16?2:3,choices=['short','shorter','long','longer alternative'];
  choices[k]=i<8?'the longest option in this question':'a';
  if(i>=8)choices[(k+1)%4]='the longest option in this question';
  return {id:'q'+i,correctIndex:k,choices};
 });
 assert.deepEqual(checks.C06(rows),[]);
 for(const label of ['All of these','None of these','ALL OF THESE OPTIONS.','None of these choices!','All of the above']){
  const x=structuredClone(rows);x[19].choices[0]=label;assert(checks.C06(x).some(e=>e.code==='CATCH_ALL'),label);
 }
 const x=structuredClone(rows);x[19].choices[0]='All of these interfaces are trunk ports';assert.deepEqual(checks.C06(x),[]);
});

import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('W0-R01 fixed phrase class and legitimate sentence controls, JS and Python',()=>{
 const base=JSON.parse(readFileSync(new URL('./fixtures/C06/pass/valid.json',import.meta.url),'utf8')).input;
 for(const [option,expected] of [
 ['All of the listed options',true],['None of the listed answers',true],['All listed choices',true],['위 보기 모두',true],
 ['All of these packets use IPv4.',false],['None of these interfaces is a trunk.',false],['위 보기 모두가 동일한 VLAN에 속한다',false]]){
  const q=structuredClone(base);q[0].choices[1]=option;
  assert.equal(checks.C06(q).some(x=>x.code==='CATCH_ALL'),expected,option);
  const p=spawnSync('python3',[fileURLToPath(new URL('./independent/verify.py',import.meta.url))],{input:JSON.stringify({id:'C06',input:q}),encoding:'utf8',timeout:10000});
  assert.equal(p.status,0,p.stderr);assert.equal(JSON.parse(p.stdout).includes('CATCH_ALL'),expected,option);
 }
});
