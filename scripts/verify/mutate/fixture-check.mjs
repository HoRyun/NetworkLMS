// Same structural/PCAP/grader/browser primitives as run-all, with test-only inputs.
import {readFileSync} from 'node:fs';
import * as structural from '../check-structure.mjs';
import * as contracts from '../check-contract.mjs';
import {generate,spec,checkPcap} from '../pcap.mjs';
import {checkGrader} from '../grader.mjs';
import {inspect} from '../browser-inspect.mjs';
const [id,path]=process.argv.slice(2),f=JSON.parse(readFileSync(path,'utf8'));
import * as topology from '../check-topology.mjs';
let codes;
try{
 if(id in topology.codes)codes=topology[id](f.input);
 else if(id in structural.codes)codes=structural[id](f.input).map(x=>x.code);
 else if(id in contracts.codes)codes=contracts[id](contracts.hydrate(id,f.input)).map(x=>x.code);
 else if(id==='C13'){
  let a=generate(f.spec);if(f.truncate)a=a.subarray(0,30);
  const b=f.truncate?a:generate(f.spec,f.epoch2);codes=checkPcap(a,b,spec);
 }else if(id==='C14'){
  let browser;try{const {chromium}=await import('playwright');browser=await chromium.launch({headless:true});}catch{console.log(JSON.stringify({status:'NOT RUN',codes:[],reason:'Headless browser unavailable'}));process.exit(2);}
  try{const page=await browser.newPage({viewport:{width:375,height:812},isMobile:true,hasTouch:true});await page.route(/^https?:\/\//,r=>r.abort());await page.setContent(f.html);codes=await inspect(page);}finally{await browser.close();}
 }else if(id==='C16'){
  const rows=f.rows;
  if(f.mode==='duplicate')rows[1][0]=rows[0][0];
  const grade=(questions,sel)=>{
   if(!sel.length)return f.mode==='empty'?null:{score:0};
   const flip=typeof f.mode==='string'&&f.mode.startsWith('flipEach:')?Number(f.mode.split(':')[1]):-1;
   const count=questions.filter((q,i)=>(i===flip?(q[4]+1)%q[3].length:q[4])===sel[i]||(f.mode==='alternateWrong'&&sel[i]===(q[4]+2)%q[3].length)).length;
   let score=Math.round(count*100/questions.length);
   if(f.mode==='multiWrong'&&questions.length===4&&score===50)score=100;
   if(f.mode==='allWrong'&&score===0)score=1;if(f.mode==='allRight'&&score===100)score=99;
   if(f.mode==='flip'&&score===50&&sel[0]===1&&questions[0][4]===0)score=100;
   if(f.mode==='flipKey'&&questions[0][4]===1&&sel[0]===0)score=100;return {score};
  };codes=checkGrader(grade,rows);
 }else throw Error('Unknown check');
 console.log(JSON.stringify({status:codes.length?'FAIL':'PASS',codes}));process.exitCode=codes.length?1:0;
}catch{console.log(JSON.stringify({status:'ERROR',codes:[],reason:'Fixture execution exception'}));process.exitCode=2;}
