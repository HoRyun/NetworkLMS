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
