import test from 'node:test';
import assert from 'node:assert/strict';
import {abbreviationInventory,sensitiveInventory} from './content-inventory.mjs';
import {C12} from './check-contract.mjs';
test('find undeclared acronym; exact first occurrence and Korean suffix boundary',()=>{
 const x=abbreviationInventory([{path:'p',text:'IPv4 패킷에서 IP (Internet Protocol, 인터넷 프로토콜)와 TCP/IP, DNS가 보인다.'},{path:'q',text:'DNS (Domain Name System, 도메인 이름 시스템)'}],[{front:'IP / IPv4'},{front:'TCP/IP'}]);
 assert.equal(x.find(x=>x.term==='IP').inlineExpansion,true);
 assert.equal(x.find(x=>x.term==='IP').occurrences,1);
 assert.equal(x.find(x=>x.term==='DNS').inGlossary,false);
 assert.equal(x.find(x=>x.term==='DNS').inlineExpansion,false);
 assert.equal(x.find(x=>x.term==='DNS').occurrences,2);
 assert.equal(x.find(x=>x.term==='TCP/IP').inGlossary,true);
});
test('sensitive scan includes nested extracted fields and reports path without raw private material',()=>{
 const result=sensitiveInventory([{path:'quiz/answer',text:'10.0.0.1'},{path:'references',text:'https://10.0.0.1/private'},{path:'quiz/choice',text:'192.0.2.10'}],C12);
 assert.deepEqual(result,[{path:'quiz/answer',code:'IP_NON_DOCUMENTATION'},{path:'references',code:'IP_NON_DOCUMENTATION'}]);
});
