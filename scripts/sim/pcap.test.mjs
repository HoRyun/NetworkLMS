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

test('valid checksum cannot legitimize an invalid UDP length or reserved VLAN ID',()=>{
 const a=capture(flowSequence(t,{...s,protocol:'UDP',dstPort:53}),'t');
 const ip=24+16+18,udp=ip+20;
 const checksum=b=>{let n=0;for(let i=0;i<b.length;i+=2){n+=b[i]*256+(b[i+1]??0);n=(n&65535)+(n>>>16);}return 65535-n;};
 for(const len of [7,9]){const b=Buffer.from(a);b.writeUInt16BE(len,udp+4);b.writeUInt16BE(0,udp+6);b.writeUInt16BE(checksum(Buffer.concat([b.subarray(ip+12,ip+20),Buffer.from([0,17,0,8]),b.subarray(udp,udp+8)]))||65535,udp+6);assert.throws(()=>readCapture(b),/Invalid UDP length/);}
 const b=Buffer.from(a);b.writeUInt16BE(4095,24+16+14);assert.throws(()=>readCapture(b),/Reserved VLAN ID/);
 const priority=Buffer.from(a);priority.writeUInt16BE(0,24+16+14);assert.equal(readCapture(priority)[0].vlanTag,0);
 const rows=flowSequence(t,{...s,protocol:'UDP',dstPort:53});rows.steps[0].result.events.find(e=>e.link==='t').vlanTag=4095;assert.throws(()=>capture(rows,'t'),/Invalid model VLAN ID/);
});

test('W0-R02 synthetic topology PCAP rejects bad echo code with valid checksum and invalid file header',()=>{
 const seq={steps:[{result:simulate(t,{source:s.source,dstIP:s.dstIP})}]};
 const a=capture(seq,'b');assert.equal(readCapture(a)[0].icmpType,8);
 const b=Buffer.from(a),off=24+16+14+20;b[off+1]=1;b.writeUInt16BE(0,off+2);
 let sum=0;for(let i=off;i<off+8;i+=2)sum+=b.readUInt16BE(i);while(sum>>>16)sum=(sum&65535)+(sum>>>16);b.writeUInt16BE((~sum)&65535,off+2);
 assert.throws(()=>readCapture(b),/Invalid ICMP echo type\/code/);
 for(const [offset,value,size] of [[4,99,2],[6,99,2],[16,1,4],[16,0,4],[28,1000000,4]]){
  const x=Buffer.from(a);if(size===2)x.writeUInt16LE(value,offset);else x.writeUInt32LE(value,offset);
  assert.throws(()=>readCapture(x));
 }
});

test('W0-R03 unfragmented IPv4 and DF accepted; MF or any nonzero fragment offset rejected before transport decoding',()=>{
 for(const protocol of ['ICMP','TCP','UDP'])for(const vlanTag of [null,10]){
  const row={link:'a',srcMAC:'02:00:00:00:00:01',dstMAC:'02:00:00:00:00:02',srcIP:'192.0.2.1',dstIP:'192.0.2.2',vlanTag,protocol,ttl:64,srcPort:49152,dstPort:443};
  const seq={steps:[{flag:'SYN',seq:1,ack:0,result:{events:[row]}}]};
  const original=capture(seq,'a'),normal=readCapture(original);
  assert.equal(normal.length,1);assert.equal(normal[0].protocol,protocol);assert.equal(normal[0].vlanTag,vlanTag);
  const ip=24+16+(vlanTag===null?14:18);
  const fields=[[0,true],[0x4000,true],[0x2000,false],[1,false],[0x1fff,false],[0x2001,false],[0x6000,false],[0x4001,false]];
  for(const [field,accept] of fields){
   const b=Buffer.from(original);b.writeUInt16BE(field,ip+6);b.writeUInt16BE(0,ip+10);
   // Independently recompute IPv4 checksum so the flag/offset alone determines rejection.
   let sum=0;for(let i=ip;i<ip+20;i+=2)sum+=b.readUInt16BE(i);while(sum>>>16)sum=(sum&65535)+(sum>>>16);b.writeUInt16BE((~sum)&65535,ip+10);
   if(accept)assert.deepEqual(readCapture(b),normal);
   else assert.throws(()=>readCapture(b),/Unsupported IPv4 fragmentation/);
  }
 }
});
