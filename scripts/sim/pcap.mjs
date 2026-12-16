// Synthetic classic PCAP derived from exact simulator wire rows. No live captures.
const sum=b=>{let n=0;for(let i=0;i<b.length;i+=2)n+=(b[i]<<8)|(b[i+1]??0);while(n>>>16)n=(n&65535)+(n>>>16);return (~n)&65535;};
const mac=x=>Buffer.from(x.replaceAll(':',''),'hex');
const ip=x=>Buffer.from(x.split('.').map(Number));
const flags={'SYN':2,'SYN-ACK':18,'ACK':16};
function frame(row,step,index){
 if(row.vlanTag!==null&&(!Number.isInteger(row.vlanTag)||row.vlanTag<1||row.vlanTag>4094))throw Error('Invalid model VLAN ID');
 const eth=Buffer.concat([mac(row.dstMAC),mac(row.srcMAC),row.vlanTag===null?Buffer.from([8,0]):Buffer.from([0x81,0,row.vlanTag>>8,row.vlanTag&255,8,0])]);
 if(row.protocol==='ARP'){
  const e=Buffer.from(eth);e.writeUInt16BE(0x0806,e.length-2);
  const a=Buffer.alloc(28);a.writeUInt16BE(1,0);a.writeUInt16BE(0x0800,2);a[4]=6;a[5]=4;const request=row.dstMAC==='ff:ff:ff:ff:ff:ff';a.writeUInt16BE(request?1:2,6);mac(row.srcMAC).copy(a,8);ip(row.srcIP).copy(a,14);if(!request)mac(row.dstMAC).copy(a,18);ip(row.dstIP).copy(a,24);return Buffer.concat([e,a,Buffer.alloc(Math.max(0,60-e.length-a.length))]);
 }
 let transport,num;
 if(row.protocol==='TCP'){
  num=6;transport=Buffer.alloc(20);transport.writeUInt16BE(row.srcPort,0);transport.writeUInt16BE(row.dstPort,2);transport.writeUInt32BE(step.seq,4);transport.writeUInt32BE(step.ack,8);transport[12]=0x50;transport[13]=flags[step.flag];transport.writeUInt16BE(4096,14);
 }else if(row.protocol==='UDP'){
  num=17;transport=Buffer.alloc(8);transport.writeUInt16BE(row.srcPort,0);transport.writeUInt16BE(row.dstPort,2);transport.writeUInt16BE(8,4);
 }else if(row.protocol==='ICMP'){
  num=1;transport=Buffer.alloc(8);transport[0]=step.icmpType??8;transport.writeUInt16BE(step.identifier??1,4);transport.writeUInt16BE(step.sequence??1,6);transport.writeUInt16BE(sum(transport),2);
 }else throw Error('Unsupported capture protocol');
 const header=Buffer.alloc(20);header[0]=0x45;header.writeUInt16BE(20+transport.length,2);header.writeUInt16BE(index&65535,4);header[8]=row.ttl;header[9]=num;ip(row.srcIP).copy(header,12);ip(row.dstIP).copy(header,16);header.writeUInt16BE(sum(header),10);
 if(num!==1){const pseudo=Buffer.concat([header.subarray(12,20),Buffer.from([0,num,transport.length>>8,transport.length&255]),transport]);const c=sum(pseudo);transport.writeUInt16BE(num===17&&c===0?65535:c,num===6?16:6);}
 const b=Buffer.concat([eth,header,transport]);return Buffer.concat([b,Buffer.alloc(Math.max(0,60-b.length))]);
}
export function capture(sequence,linkId){
 if(!Array.isArray(sequence.steps)||typeof linkId!=='string'||!linkId)throw Error('Missing capture input');
 const head=Buffer.from('d4c3b2a1020004000000000000000000ffff000001000000','hex'),parts=[head];let index=0;
 for(const step of sequence.steps)for(const row of step.result.events.filter(r=>r.link===linkId)){
  const b=frame(row,step,index),rec=Buffer.alloc(16);rec.writeUInt32LE(1700000000+Math.floor(index/1000),0);rec.writeUInt32LE((index%1000)*1000,4);rec.writeUInt32LE(b.length,8);rec.writeUInt32LE(b.length,12);parts.push(rec,b);index++;
 }return Buffer.concat(parts);
}
export function readCapture(b){
 if(b.length<24||b.readUInt32LE(0)!==0xa1b2c3d4||b.readUInt16LE(4)!==2||b.readUInt16LE(6)!==4||b.readUInt32LE(16)===0||b.readUInt32LE(20)!==1)throw Error('Invalid capture');
 const snaplen=b.readUInt32LE(16);
 const out=[];let pos=24;
 const macText=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join(':');
 while(pos<b.length){
  if(pos+16>b.length)throw Error('Invalid record');const n=b.readUInt32LE(pos+8);if(n!==b.readUInt32LE(pos+12)||n<60||n>snaplen||b.readUInt32LE(pos+4)>=1000000||pos+16+n>b.length)throw Error('Invalid record size');
  const f=b.subarray(pos+16,pos+16+n);pos+=16+n;const tagged=f.readUInt16BE(12)===0x8100,off=tagged?18:14,type=f.readUInt16BE(off-2),row={srcMAC:macText(f.subarray(6,12)),dstMAC:macText(f.subarray(0,6)),vlanTag:tagged?f.readUInt16BE(14)&4095:null};
  if(row.vlanTag===4095)throw Error('Reserved VLAN ID');
  if(type===0x0806){const a=f.subarray(off,off+28);if(a.readUInt16BE(0)!==1||a.readUInt16BE(2)!==0x0800||a[4]!==6||a[5]!==4)throw Error('Invalid ARP');out.push({...row,protocol:'ARP',srcIP:[...a.subarray(14,18)].join('.'),dstIP:[...a.subarray(24,28)].join('.'),opcode:a.readUInt16BE(6)});continue;}
  const h=f.subarray(off,off+20);if(type!==0x0800||h[0]!==0x45||sum(h)!==0||h.readUInt16BE(2)<28||off+h.readUInt16BE(2)>f.length)throw Error('Invalid IPv4');
  // Tier A has no IPv4 reassembly. MF or any nonzero fragment offset is unsupported; DF alone is valid.
  if((h.readUInt16BE(6)&0x3fff)!==0)throw Error('Unsupported IPv4 fragmentation');
  const tr=f.subarray(off+20,off+h.readUInt16BE(2)),proto=h[9];
  if(proto===17&&(tr.length<8||tr.readUInt16BE(4)!==tr.length))throw Error('Invalid UDP length');
  if(proto===6&&(tr.length<20||(tr[12]>>>4)*4<20||(tr[12]>>>4)*4>tr.length))throw Error('Invalid TCP header length');
  if(proto===1){if(sum(tr)!==0)throw Error('Invalid ICMP checksum');if(![0,8].includes(tr[0])||tr[1]!==0)throw Error('Invalid ICMP echo type/code');}else if(proto===6||proto===17){if(sum(Buffer.concat([h.subarray(12,20),Buffer.from([0,proto,tr.length>>8,tr.length&255]),tr]))!==0)throw Error('Invalid transport checksum');}else throw Error('Invalid protocol');
  out.push({...row,protocol:({1:'ICMP',6:'TCP',17:'UDP'})[proto],srcIP:[...h.subarray(12,16)].join('.'),dstIP:[...h.subarray(16,20)].join('.'),ttl:h[8],...(proto===1?{icmpType:tr[0]}:{srcPort:tr.readUInt16BE(0),dstPort:tr.readUInt16BE(2)}),...(proto===6?{flags:tr[13],seq:tr.readUInt32BE(4),ack:tr.readUInt32BE(8)}:{})});
 }return out;
}
