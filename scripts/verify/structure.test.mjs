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
