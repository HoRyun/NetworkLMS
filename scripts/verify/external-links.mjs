// Separate advisory command. Never included in the hard gate or deterministic score.
import {readFileSync,writeFileSync} from 'node:fs';
const input=JSON.parse(readFileSync('reports/score.json','utf8')).externalAdvisory||[];
const out=[];
for(const x of input){try{const r=await fetch(x.url,{method:'HEAD',redirect:'follow',signal:AbortSignal.timeout(10000)});out.push({url:x.url,status:r.ok?'REACHED':'HTTP_'+r.status});}catch{out.push({url:x.url,status:'UNREACHABLE (sandbox)'});}}
writeFileSync('reports/phase1-external-links.json',JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out));
