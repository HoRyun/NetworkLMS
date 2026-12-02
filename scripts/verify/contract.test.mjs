import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import * as checks from './check-contract.mjs';
for(const [id,codes] of Object.entries(checks.codes)){
 const covered=new Set();for(const kind of ['pass','fail']){
  const dir=new URL('./fixtures/'+id+'/'+kind+'/',import.meta.url);
  const names=readdirSync(dir).filter(n=>n.endsWith('.json')).sort();assert(names.length,id+' missing fixtures');
  for(const name of names){const f=JSON.parse(readFileSync(new URL(name,dir),'utf8'));if(kind==='fail')covered.add(f.expected);
   test(id+' '+kind+' '+name,()=>{const r=checks[id](checks.hydrate(id,f.input));if(kind==='pass')assert.deepEqual(r,[]);else assert(r.some(x=>x.code===f.expected),JSON.stringify(r));});}
 }test(id+' declared codes covered',()=>assert.deepEqual([...covered].sort(),[...codes].sort()));
}

import {resolveRoute} from './routes.mjs';
test('legacy routes are valid, unknown routes cannot hide behind UI fallback',()=>{
 const i={lessons:['w01-d01/am','w01-d01/pm','w01-d06/'],certification:['c'],architecture:['01']};
 assert.deepEqual(resolveRoute('#lesson=w01-d01',i),{kind:'lesson',id:'w01-d01/am'});
 assert.deepEqual(resolveRoute('#lesson=w01-d01&session=pm',i),{kind:'lesson',id:'w01-d01/pm'});
 assert.deepEqual(resolveRoute('#lesson=w01-d06',i),{kind:'lesson',id:'w01-d06/'});
 assert.equal(resolveRoute('#view=evidence&track=network',i).view,'evidence');
 assert.equal(resolveRoute('#view=vocabulary&track=network',i).view,'english');
 assert.equal(resolveRoute('#view=topics&track=certification&unit=c',i).unit,'c');
 assert.equal(resolveRoute('#view=topics&track=architecture&unit=01',i).unit,'01');
 for(const hash of ['#lesson=missing','#lesson=w01-d01&session=oops','#lesson=w01-d06&session=pm','#lesson=w01-d01&lesson=w01-d06','#view=bogus','#view=evidence&track=bogus','#view=topics&track=certification&unit=missing','#view=english&part=wrong'])assert.equal(resolveRoute(hash,i),null,hash);
});
