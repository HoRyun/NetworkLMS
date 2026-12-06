import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {generate,spec,checkPcap,decode} from './pcap.mjs';
import {fixtureCaptures} from './pcap-fixture.mjs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
for(const kind of ['pass','fail']){
 const dir=new URL('./fixtures/C13/'+kind+'/',import.meta.url);
 for(const name of readdirSync(dir).sort()){
  test('C13 '+kind+' '+name,()=>{
   const f=JSON.parse(readFileSync(new URL(name,dir),'utf8'));
   const [a,b]=fixtureCaptures(f);
   const out=checkPcap(a,b,spec);
   if(kind==='pass')assert.deepEqual(out,[]);else assert(out.includes(f.expected),JSON.stringify(out));
   if(f.defect){
    const p=spawnSync('python3',[fileURLToPath(new URL('./independent/verify.py',import.meta.url))],{input:JSON.stringify({id:'C13',input:{first:a.toString('hex'),second:b.toString('hex'),expected:spec}}),encoding:'utf8',timeout:10000});
    assert.equal(p.status,0,p.stderr);assert(JSON.parse(p.stdout).includes(f.expected),p.stdout);
   }
  });
 }
}
test('C13 generator byte matches frozen existing lab',()=>assert(generate().equals(readFileSync(new URL('../../labs/week-01-ping.pcap',import.meta.url)))));

test('C13 valid padded echo accepted; checksum covers IP payload, not Ethernet padding',()=>{
 const b=generate(),header=b.subarray(0,24),parts=[header];let pos=24;
 while(pos<b.length){
  const rec=Buffer.from(b.subarray(pos,pos+16)),n=rec.readUInt32LE(8),f=Buffer.from(b.subarray(pos+16,pos+16+n));
  const ip=f.subarray(14,34),icmp=Buffer.from(f.subarray(34,42)),sum=x=>{let s=0;for(let i=0;i<x.length;i+=2)s+=(x[i]<<8)|(x[i+1]??0);while(s>>>16)s=(s&65535)+(s>>>16);return (~s)&65535;};
  ip.writeUInt16BE(28,2);ip.writeUInt16BE(0,10);ip.writeUInt16BE(sum(ip),10);
  icmp.writeUInt16BE(0,2);icmp.writeUInt16BE(sum(icmp),2);
  const padded=Buffer.concat([f.subarray(0,34),icmp,Buffer.alloc(18)]);
  rec.writeUInt32LE(padded.length,8);rec.writeUInt32LE(padded.length,12);parts.push(rec,padded);pos+=16+n;
 }
 const x=Buffer.concat(parts);assert.deepEqual(decode(x),spec);assert.deepEqual(checkPcap(x,x,spec),[]);
 const p=spawnSync('python3',[fileURLToPath(new URL('./independent/verify.py',import.meta.url))],{input:JSON.stringify({id:'C13',input:{first:x.toString('hex'),second:x.toString('hex'),expected:spec}}),encoding:'utf8',timeout:10000});
 assert.equal(p.status,0,p.stderr);assert.deepEqual(JSON.parse(p.stdout),[]);
});
