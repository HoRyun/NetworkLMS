// Synthetic test-only mutation; never edits learner capture bytes or the generator.
import {generate} from './pcap.mjs';
const checksum=b=>{let n=0;for(let i=0;i<b.length;i+=2)n+=(b[i]<<8)|(b[i+1]??0);while(n>>>16)n=(n&65535)+(n>>>16);return (~n)&65535;};
export function fixtureCaptures(f){
 const mutate=(original)=>{
  let b=Buffer.from(original);
  switch(f.defect){
   case undefined:break;
   case 'echo-request-code':case 'echo-reply-code':case 'echo-code-bad-checksum':{
    const rec=f.defect==='echo-reply-code'?24+16+b.readUInt32LE(32):24;
    const ip=rec+16+14,off=ip+(b[ip]&15)*4,end=ip+b.readUInt16BE(ip+2);
    b[off+1]=1;b.writeUInt16BE(0,off+2);b.writeUInt16BE(checksum(b.subarray(off,end)),off+2);
    if(f.defect==='echo-code-bad-checksum')b[off+2]^=1;
    break;
   }
   case 'major-version':b.writeUInt16LE(99,4);break;
   case 'minor-version':b.writeUInt16LE(99,6);break;
   case 'snaplen-small':b.writeUInt32LE(1,16);break;
   case 'snaplen-zero':b.writeUInt32LE(0,16);break;
   case 'timestamp-fraction':b.writeUInt32LE(1000000,28);break;
   default:throw Error('unknown test capture mutation');
  }
  return f.truncate?b.subarray(0,30):b;
 };
 return [mutate(generate(f.spec)),mutate(generate(f.spec,f.epoch2))];
}
