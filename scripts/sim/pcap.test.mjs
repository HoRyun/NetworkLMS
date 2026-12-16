import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {simulate} from './model.mjs';
import {flowSequence,arpResolve} from './tier-a.mjs';
import {capture,readCapture} from './pcap.mjs';
const {topology:t,scenario:s}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url),'utf8'));
test('PCAP from flow rows, checksums, tags, flags and deterministic bytes',()=>{
 const seq=flowSequence(t,s),a=capture(seq,'t'),b=capture(seq,'b');assert(a.equals(capture(seq,'t')));
 const x=readCapture(a),y=readCapture(b);assert.equal(x.length,3);assert.deepEqual(x.map(r=>r.flags),[2,18,16]);assert.deepEqual(x.map(r=>r.vlanTag),[10,10,10]);assert.deepEqual(y.map(r=>r.vlanTag),[null,null,null]);assert.equal(x[0].ttl,64);assert.equal(y[0].ttl,63);assert.equal(y[0].dstPort,443);
 const broken=Buffer.from(a);broken[24+16+18+8]^=1;assert.throws(()=>readCapture(broken));
 const fail=flowSequence(t,{...s,downLinks:['t']});assert.equal(readCapture(capture(fail,'t')).length,0);
});
test('UDP and ICMP generated capture',()=>{
 const udp=flowSequence(t,{...s,protocol:'UDP',dstPort:53});assert.equal(readCapture(capture(udp,'b'))[0].dstPort,53);
 const icmp={steps:[{result:simulate(t,{source:s.source,dstIP:s.dstIP})}]};assert.equal(readCapture(capture(icmp,'b'))[0].icmpType,8);
});
test('ARP captures request and reply without IP TTL',()=>{
 const a=arpResolve(t,s),seq={steps:[{result:a.request},{result:a.reply}]};const x=readCapture(capture(seq,'t'));
 assert.deepEqual(x.map(r=>r.opcode),[1,2]);assert(x.every(r=>r.protocol==='ARP'&&!('ttl' in r)));
});
