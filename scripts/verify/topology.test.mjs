import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import * as checks from './check-topology.mjs';
for(const id of Object.keys(checks.codes))for(const mode of ['pass','fail']){
 const dir=new URL('./fixtures/'+id+'/'+mode+'/',import.meta.url);
 for(const name of readdirSync(dir).sort())test(id+' '+mode+' '+name,()=>{
  const f=JSON.parse(readFileSync(new URL(name,dir),'utf8')),actual=checks[id](f.input);
  if(mode==='pass')assert.deepEqual(actual,[]);else assert(actual.includes(f.expected),JSON.stringify(actual));
 });
}
