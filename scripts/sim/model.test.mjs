import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {simulate,prefixMatch} from './model.mjs';
const {topology:t,scenario:s}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url),'utf8'));
const clone=x=>JSON.parse(JSON.stringify(x));
test('L2 trunk/access and routed path fields',()=>{
 const x=simulate(t,s),d=x.deliveries[0];
 assert.equal(x.status,'DELIVERED');assert.deepEqual(d.hops,['A','S1','S2','R','B']);
 assert.deepEqual(d.fields.map(f=>f.vlanTag),[null,10,null,null]);
 assert.deepEqual(d.fields.map(f=>f.ttl),[64,64,64,63]);
 assert.equal(d.fields[0].dstMAC,'02:00:00:00:01:01');assert.equal(d.fields.at(-1).srcMAC,'02:00:00:00:01:02');assert.equal(d.fields.at(-1).dstMAC,'02:00:00:00:00:0b');
 assert(d.fields.every(f=>f.srcIP===s.source.replace('A/e','192.0.2.10')&&f.dstIP===s.dstIP&&f.srcPort===49152&&f.dstPort===443));
 assert.deepEqual(simulate(t,s),x);
});
test('link and device failure and VLAN mutation change outcome',()=>{
 assert.equal(simulate(t,{...s,downLinks:['t']}).status,'BLACKHOLE');assert.equal(simulate(t,{...s,downDevices:['R']}).status,'BLACKHOLE');
 const x=clone(t);x.devices.find(d=>d.id==='S2').interfaces[0].allowed=[20];assert.equal(simulate(x,s).status,'BLACKHOLE');
 assert.throws(()=>simulate(t,{...s,downLinks:['missing']}));
});
test('broadcast and multicast remain VLAN-scoped',()=>{
 const b=simulate(t,{source:'A/e',dstIP:'255.255.255.255',dstMAC:'ff:ff:ff:ff:ff:ff'});
 assert(b.deliveries.some(x=>x.hops.at(-1)==='C'));assert(!b.deliveries.some(x=>['B','D'].includes(x.hops.at(-1))));
 const x=clone(t);x.devices.find(d=>d.id==='C').interfaces[0].multicastMACs=['01:00:5e:00:00:01'];
 const m=simulate(x,{source:'A/e',dstIP:'224.0.0.1',dstMAC:'01:00:5e:00:00:01'});assert.deepEqual(m.deliveries.map(x=>x.hops.at(-1)),['C']);
});
test('unknown unicast flood then MAC learning',()=>{
 const a=simulate(t,{source:'A/e',dstIP:'192.0.2.30'});assert(a.events.some(x=>x.to==='R/in'));
 const learned=simulate(t,{source:'C/e',dstIP:'192.0.2.10'});
 const b=simulate(t,{source:'A/e',dstIP:'192.0.2.30',macTable:learned.macTable});assert.equal(b.deliveries[0].hops.at(-1),'C');assert(!b.events.some(x=>x.to==='R/in'));
});
test('LPM, no route and TTL expiry',()=>{
 assert(prefixMatch('198.51.100.20','198.51.100.20/32'));assert(prefixMatch('198.51.100.20','0.0.0.0/0'));assert(!prefixMatch('198.51.100.20','192.0.2.0/24'));
 const x=clone(t);x.devices.find(d=>d.id==='R').routes=[{prefix:'198.51.100.20/32',interface:'in',nextHop:'192.0.2.30'}];assert.equal(simulate(x,s).status,'BLACKHOLE');
 assert(simulate(t,{...s,dstIP:'203.0.113.50'}).drops.some(x=>x.reason==='NO_ROUTE'));
 assert(simulate(t,{...s,ttl:1}).drops.some(x=>x.reason==='TTL_EXPIRED'));
});
test('L2 cycle detected without STP',()=>{
 const x=clone(t);for(const d of x.devices.filter(d=>['S1','S2'].includes(d.id)))d.interfaces.push({id:'t2',mode:'trunk',allowed:[10]});x.links.push({id:'loop',a:'S1/t2',b:'S2/t2'});
 assert.equal(simulate(x,{source:'A/e',dstIP:'255.255.255.255',dstMAC:'ff:ff:ff:ff:ff:ff'}).status,'LOOP');
});

test('L2 broadcast receipt is not delivery of an unrelated IPv4 unicast (RFC 1122 §3.2.1.3)',()=>{
 const frame={source:'A/e',dstIP:'192.0.2.99',dstMAC:'ff:ff:ff:ff:ff:ff'};
 const x=simulate(t,frame);assert(x.events.some(e=>e.to==='C/e'));assert.equal(x.status,'BLACKHOLE');assert.equal(x.deliveries.length,0);
 const y=simulate(t,{...frame,dstIP:'192.0.2.255'});assert(y.deliveries.some(d=>d.hops.at(-1)==='C'));
 const z=clone(t);z.devices.find(d=>d.id==='C').interfaces[0].multicastMACs=['01:00:5e:00:00:01'];
 assert.equal(simulate(z,{...frame,dstMAC:'01:00:5e:00:00:01'}).status,'BLACKHOLE');
 assert.equal(simulate(z,{...frame,dstIP:'224.0.0.2',dstMAC:'01:00:5e:00:00:01'}).status,'BLACKHOLE');
});

test('W0-F01 router local destination on either interface is not forwarded even at TTL 1',()=>{
 for(const ttl of [1,64])for(const dstIP of ['192.0.2.1','198.51.100.1']){
  const x=simulate(t,{...s,dstIP,ttl});assert.equal(x.status,'DELIVERED');
  assert.deepEqual(x.deliveries.map(d=>d.hops),[['A','S1','S2','R']]);
  assert(x.deliveries[0].fields.every(f=>f.ttl===ttl));assert(!x.events.some(e=>e.link==='b'));
 }
 const transit=simulate(t,{...s,ttl:1});assert.equal(transit.status,'BLACKHOLE');assert(transit.drops.some(d=>d.reason==='TTL_EXPIRED'));
 const wrongMAC=simulate(t,{...s,dstIP:'198.51.100.1',dstMAC:'02:00:00:00:01:02'});
 assert.equal(wrongMAC.status,'BLACKHOLE');
});
test('W0-F02 reject network/broadcast endpoint addresses; preserve /31 and /32 address exceptions',()=>{
 for(const [id,iface,ip] of [['A','e','192.0.2.0'],['A','e','192.0.2.255'],['R','in','192.0.2.255'],['R','out','198.51.100.0']]){
  const x=clone(t);x.devices.find(d=>d.id===id).interfaces.find(p=>p.id===iface).ip=ip;
  assert.throws(()=>simulate(x,s),/Invalid or duplicate endpoint address/);
 }
 for(const prefix of [31,32])for(const ip of ['192.0.2.0','192.0.2.1']){
  const x=clone(t);const a=x.devices[0].interfaces[0];a.ip=ip;a.prefix=prefix;
  x.devices.find(d=>d.id==='R').interfaces[0].ip='192.0.2.2';a.gateway='192.0.2.2';
  assert.doesNotThrow(()=>simulate(x,s));
 }
});
