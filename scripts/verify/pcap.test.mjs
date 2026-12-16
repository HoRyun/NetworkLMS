import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {generate,spec,checkPcap} from './pcap.mjs';
for(const kind of ['pass','fail']){
 const dir=new URL('./fixtures/C13/'+kind+'/',import.meta.url);
 for(const name of readdirSync(dir).sort()){
  test('C13 '+kind+' '+name,()=>{
   const f=JSON.parse(readFileSync(new URL(name,dir),'utf8'));
   let a=generate(f.spec);if(f.truncate)a=a.subarray(0,30);
   const b=f.truncate?a:generate(f.spec,f.epoch2);
   const out=checkPcap(a,b,spec);
   if(kind==='pass')assert.deepEqual(out,[]);else assert(out.includes(f.expected),JSON.stringify(out));
  });
 }
}
test('C13 generator byte matches frozen existing lab',()=>assert(generate().equals(readFileSync(new URL('../../labs/week-01-ping.pcap',import.meta.url)))));
