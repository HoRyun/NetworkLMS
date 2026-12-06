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

test('C20 initial topology without trunk: real link mutation required, no fictional VLAN mutant',()=>{
 const topology={devices:[{id:'A',kind:'host',interfaces:[{id:'e',mode:'routed',ip:'192.0.2.10',prefix:24,mac:'02:00:00:00:00:0a',gateway:'192.0.2.1'}]},{id:'S',kind:'switch',interfaces:[{id:'a',mode:'access',vlan:1},{id:'r',mode:'access',vlan:1}]},{id:'R',kind:'router',interfaces:[{id:'a',mode:'routed',ip:'192.0.2.1',prefix:24,mac:'02:00:00:00:01:01'},{id:'b',mode:'routed',ip:'198.51.100.1',prefix:24,mac:'02:00:00:00:01:02'}]},{id:'B',kind:'host',interfaces:[{id:'e',mode:'routed',ip:'198.51.100.20',prefix:24,mac:'02:00:00:00:00:0b',gateway:'198.51.100.1'}]}],links:[{id:'a',a:'A/e',b:'S/a'},{id:'r',a:'S/r',b:'R/a'},{id:'b',a:'R/b',b:'B/e'}]};
 const x={topology,scenario:{source:'A/e',dstIP:'198.51.100.20'},mutations:[{kind:'link',id:'r',expectedStatus:'BLACKHOLE',expectedHops:[]}]};
 assert.deepEqual(checks.C20(x),[]);x.mutations[0].expectedStatus='DELIVERED';assert(checks.C20(x).includes('SIM_MUTATION_SURVIVED'));
});
