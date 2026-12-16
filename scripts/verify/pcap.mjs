// C13 defect classes: nondeterministic bytes, count, ICMP type, identifier, sequence, TTL.
// Classic little-endian PCAP, Ethernet/IPv4/ICMP echo only. Reject unsupported/truncated captures.
const checksum=b=>{let s=0;for(let i=0;i<b.length;i+=2)s+=(b[i]<<8)|(b[i+1]||0);while(s>>>16)s=(s&65535)+(s>>>16);return (~s)&65535;};
export const spec={count:2,packets:[{type:8,identifier:4097,sequence:1,ttl:64},{type:0,identifier:4097,sequence:1,ttl:64}]};
export function generate(s=spec,epoch=1795968000){
 const header=Buffer.from('d4c3b2a1020004000000000000000000ffff000001000000','hex'), frames=[];
 for(const [i,p] of s.packets.entries()){
  const reply=p.type===0, eth=Buffer.from(reply?'02000000000a0200000000140800':'02000000001402000000000a0800','hex');
  const payload=Buffer.from('W01 synthetic ping capture demo!');
  const ip=Buffer.alloc(20);ip[0]=0x45;ip.writeUInt16BE(28+payload.length,2);ip.writeUInt16BE(0x100+p.type,4);ip[8]=p.ttl;ip[9]=1;
  Buffer.from(reply?'c0000214c000020a':'c000020ac0000214','hex').copy(ip,12);ip.writeUInt16BE(checksum(ip),10);
  const icmp=Buffer.concat([Buffer.alloc(8),payload]);icmp[0]=p.type;icmp.writeUInt16BE(p.identifier,4);icmp.writeUInt16BE(p.sequence,6);icmp.writeUInt16BE(checksum(icmp),2);
  const frame=Buffer.concat([eth,ip,icmp]);const rec=Buffer.alloc(16);rec.writeUInt32LE(epoch,0);rec.writeUInt32LE(i*4200,4);rec.writeUInt32LE(frame.length,8);rec.writeUInt32LE(frame.length,12);frames.push(rec,frame);
 }return Buffer.concat([header,...frames]);
}
export function decode(b){
 if(b.length<24||b.readUInt32LE(0)!==0xa1b2c3d4||b.readUInt16LE(4)!==2||b.readUInt16LE(6)!==4||b.readUInt32LE(16)===0||b.readUInt32LE(20)!==1)throw Error('unsupported PCAP');
 const snaplen=b.readUInt32LE(16);
 const packets=[];let i=24;
 while(i<b.length){
  if(i+16>b.length)throw Error('truncated record');const n=b.readUInt32LE(i+8),start=i+16;
  if(n<42||n>snaplen||b.readUInt32LE(i+4)>=1000000||start+n>b.length||b.readUInt32LE(i+12)!==n)throw Error('truncated frame');
  const f=b.subarray(start,start+n),ihl=(f[14]&15)*4,offset=14+ihl,total=f.readUInt16BE(16),end=14+total;
  if(f.readUInt16BE(12)!==0x0800||f[14]>>>4!==4||ihl<20||offset+8>n||f[23]!==1||total<ihl+8||end>n||n>Math.max(60,end)||(f.readUInt16BE(20)&0x3fff)!==0||checksum(f.subarray(14,offset))!==0||checksum(f.subarray(offset,end))!==0)throw Error('invalid frame');
  if(![0,8].includes(f[offset])||f[offset+1]!==0)throw Error('invalid ICMP echo type/code');
  packets.push({type:f[offset],identifier:f.readUInt16BE(offset+4),sequence:f.readUInt16BE(offset+6),ttl:f[22]});i=start+n;
 }return {count:packets.length,packets};
}
export function checkPcap(first,second,expected){
 const out=[];if(!first.equals(second))out.push('PCAP_NONDETERMINISTIC');
 let seen;try{seen=decode(first);}catch{return [...out,'PCAP_INVALID'];}
 if(seen.count!==expected.count||seen.packets.length!==expected.packets.length)out.push('PCAP_COUNT');
 for(let i=0;i<Math.min(seen.packets.length,expected.packets.length);i++)for(const [field,code] of Object.entries({type:'PCAP_TYPE',identifier:'PCAP_IDENTIFIER',sequence:'PCAP_SEQUENCE',ttl:'PCAP_TTL'}))if(seen.packets[i][field]!==expected.packets[i][field])out.push(code);
 return [...new Set(out)];
}
