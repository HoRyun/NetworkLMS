import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {simulate,supportedVersion} from './model.mjs';
import {arpResolve,flowSequence} from './tier-a.mjs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const {topology:t,scenario:s}=read('./fixture.json'),ros=read('./router-stick.fixture.json');
const cp=x=>JSON.parse(JSON.stringify(x));
test('ARP algorithm request/reply and VLAN/link mutation',()=>{
 const a=arpResolve(t,s);assert.equal(a.status,'RESOLVED');assert.equal(a.targetIP,'192.0.2.1');assert.equal(a.mac,'02:00:00:00:01:01');
 assert.equal(a.request.deliveries[0].fields[0].dstMAC,'ff:ff:ff:ff:ff:ff');assert.equal(a.reply.deliveries[0].hops.at(-1),'A');
 assert.equal(arpResolve(t,{...s,downLinks:['t']}).status,'UNRESOLVED');
 assert.equal(arpResolve(t,{...s,dstIP:'192.0.2.30'}).targetIP,'192.0.2.30');
});
test('TCP three-way handshake and reverse trace; failure mutant; UDP annotation',()=>{
 const x=flowSequence(t,s);assert.equal(x.status,'ESTABLISHED');assert.deepEqual(x.steps.map(x=>x.flag),['SYN','SYN-ACK','ACK']);assert.equal(x.steps[1].result.deliveries[0].hops[0],'B');
 assert.equal(flowSequence(t,{...s,downLinks:['t']}).status,'FAILED');assert.equal(flowSequence(t,{...s,protocol:'UDP',dstPort:53}).steps.length,1);
});
test('native VLAN tagging and mismatch',()=>{
 const x=cp(t);x.devices[1].interfaces[1].nativeVlan=10;x.devices[2].interfaces[0].nativeVlan=10;
 assert.equal(simulate(x,s).deliveries[0].fields[1].vlanTag,null);x.devices[2].interfaces[0].nativeVlan=20;assert.equal(simulate(x,s).status,'BLACKHOLE');
});
test('physical speed and duplex mismatch as simple model drops',()=>{
 const x=cp(t);x.devices[1].interfaces[1].speedMbps=1000;x.devices[2].interfaces[0].speedMbps=1000;assert.equal(simulate(x,s).status,'DELIVERED');
 x.devices[2].interfaces[0].speedMbps=100;assert(simulate(x,s).drops.some(d=>d.reason==='MODEL_SPEED_MISMATCH'));
 x.devices[2].interfaces[0].speedMbps=1000;x.devices[1].interfaces[1].duplex='half';x.devices[2].interfaces[0].duplex='full';assert(simulate(x,s).drops.some(d=>d.reason==='MODEL_DUPLEX_MISMATCH'));
});
test('MAC snapshot aging reintroduces flood, no timer engine',()=>{
 const learned=simulate(t,{source:'C/e',dstIP:'192.0.2.10'}).macTable,flow={source:'A/e',dstIP:'192.0.2.30',macTable:learned,macAgeSeconds:10};
 assert(!simulate(t,{...flow,macElapsedSeconds:9}).events.some(e=>e.to==='R/in'));assert(simulate(t,{...flow,macElapsedSeconds:10}).events.some(e=>e.to==='R/in'));
});
test('route selection LPM then AD then metric in comparable route group; ties unsupported',()=>{
 const x=cp(t),r=x.devices.find(d=>d.id==='R'),wrong={prefix:'198.51.100.20/32',interface:'in',nextHop:'192.0.2.30',ad:110,metric:10},right={prefix:'198.51.100.20/32',interface:'out',ad:1,metric:0};
 r.routes=[wrong,right];assert.equal(simulate(x,s).status,'DELIVERED');right.ad=120;assert.equal(simulate(x,s).status,'BLACKHOLE');right.ad=110;assert.equal(simulate(x,s).status,'DELIVERED');right.metric=10;assert(simulate(x,s).drops.some(d=>d.reason==='AMBIGUOUS_ROUTE'));
});
test('router-on-a-stick tags and MAC/TTL rewrite; VLAN mutation',()=>{
 const x=simulate(ros,s),d=x.deliveries[0];assert.equal(x.status,'DELIVERED');assert.deepEqual(d.hops,['A','S','R','S','B']);assert.deepEqual(d.fields.map(f=>f.vlanTag),[null,10,20,null]);assert.deepEqual(d.fields.map(f=>f.ttl),[64,64,63,63]);assert.equal(arpResolve(ros,s).status,'RESOLVED');
 const y=cp(ros);y.devices[2].interfaces[2].allowed=[10];assert.equal(simulate(y,s).status,'BLACKHOLE');
});
test('exactly 28 eligible topology version names',()=>{assert.equal(Array.from({length:32},(_,i)=>'v'+String(i+1).padStart(2,'0')).filter(supportedVersion).length,28);for(const v of ['v17','v18','v19','v20','v00','v33'])assert(!supportedVersion(v));});

test('equal AD with incomparable route sources does not compare metrics',()=>{const x=cp(t);x.devices.find(d=>d.id==='R').routes=[{prefix:'198.51.100.20/32',interface:'out',ad:5,metric:1,source:'static'},{prefix:'198.51.100.20/32',interface:'in',nextHop:'192.0.2.30',ad:5,metric:10,source:'other-model-source'}];assert(simulate(x,s).drops.some(d=>d.reason==='AMBIGUOUS_ROUTE_SOURCE'));});
