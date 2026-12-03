import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import * as S from '../check-structure.mjs';
import {C02} from '../check-contract.mjs';
import {generate,spec,checkPcap} from '../pcap.mjs';
import {checkGrader,multiWrongCases} from '../grader.mjs';
import {fixtureComparisons} from './topology-reference.mjs';
const read=p=>readFileSync(p,'utf8'), json=p=>JSON.parse(read(p)), results=[];
const norm=x=>[...new Set(x.map(y=>typeof y==='string'?y:y.code))].sort();
function compare(id,name,input,primary){
 const py=spawnSync('python3',['scripts/verify/independent/verify.py'],{input:JSON.stringify({id,input}),encoding:'utf8',timeout:10000});
 let second=null;
 if(py.status===0)try{second=JSON.parse(py.stdout);}catch{}
 const first=norm(primary);
 results.push({id,name,primary:first,independent:second,agree:second!==null&&JSON.stringify(first)===JSON.stringify(second)});
}
function pcap(name,a,b){compare('C13',name,{first:a.toString('hex'),second:b.toString('hex'),expected:spec},checkPcap(a,b,spec));}
function grader(name,rows,grade){
 const right=rows.map(q=>q[4]),wrong=rows.map(q=>(q[4]+1)%q[3].length);
 const observed=(q,s)=>grade(q,s)?.score??null;
 const d={ids:rows.map(q=>q[0]),right:observed(rows,right),wrong:observed(rows,wrong),empty:observed(rows,[]),selections:[],keys:[],singleSelections:[],singleKeys:[]};
 for(let i=0;i<rows.length;i++){
  const selections=[],keys=[],singleSelections=[],singleKeys=[];
  for(let alternative=0;alternative<rows[i][3].length;alternative++){
   if(alternative===right[i])continue;
   const s=right.slice();s[i]=alternative;selections.push(observed(rows,s));singleSelections.push(observed([rows[i]],[alternative]));
   const q=rows.map(x=>x.slice());q[i][4]=alternative;keys.push(observed(q,right));singleKeys.push(observed([q[i]],[right[i]]));
  }
  d.selections.push(selections);d.keys.push(keys);d.singleSelections.push(singleSelections);d.singleKeys.push(singleKeys);
 }
 d.multi=multiWrongCases(rows).map(c=>({selections:c.selections,score:observed(rows,c.selections)}));d.correctIndices=right;
 compare('C16',name,d,checkGrader(grade,rows));
}
for(const id of ['C02','C04','C06','C13','C16'])for(const type of ['pass','fail']){
 const dir='scripts/verify/fixtures/'+id+'/'+type;
 for(const file of readdirSync(dir).sort()){
  const f=json(dir+'/'+file), name=type+'/'+file;
  if(id==='C02')compare(id,name,f.input,C02(f.input));
  else if(id==='C04'||id==='C06')compare(id,name,f.input,S[id](f.input));
  else if(id==='C13'){let a=generate(f.spec);if(f.truncate)a=a.subarray(0,30);pcap(name,a,f.truncate?a:generate(f.spec,f.epoch2));}
  else {
   // Test-only grade service; observations are checked by separate arithmetic in Python.
   const rows=f.rows;if(f.mode==='duplicate')rows[1][0]=rows[0][0];
   grader(name,rows,(questions,sel)=>{
    if(!sel.length)return f.mode==='empty'?null:{score:0};
    const n=questions.reduce((a,q,i)=>a+Number(q[4]===sel[i]||(f.mode==='alternateWrong'&&sel[i]===(q[4]+2)%q[3].length)),0);
    let score=Math.round(100*n/questions.length);
    if(f.mode==='multiWrong'&&questions.length===4&&score===50)score=100;
   if(f.mode==='allWrong'&&score===0)score=1;
    if(f.mode==='allRight'&&score===100)score=99;
    if(f.mode==='flip'&&score===50&&sel[0]===1&&questions[0][4]===0)score=100;
    if(f.mode==='flipKey'&&questions[0][4]===1&&sel[0]===0)score=100;
    return {score};
   });
  }
 }
}
const w={},ctx={window:w,globalThis:w};
for(const p of ['data/week-01.js','data/week-01-commute.js','data/into-week-01.js','data/week-01-english.js','data/certification.js','data/evidence.js','data/architecture.js','js/network-quiz.js','js/quality.js','js/study-content.js'])runInNewContext(read(p),ctx,{filename:p,timeout:2000});
const C=w.academyStudyContent,Q=w.academyNetworkQuiz,W=w.academyWeek,D=w.academyCommute;
const base=json('reports/baseline/study-contract.json'),recall=json('reports/baseline/recall-with-quality.json'),other=json('reports/baseline/other-contract.json');
const old=[],now=[];
for(const t of ['network','certification']){
 const items=C.overviewItems(t),prior=base.tracks[t];
 for(const l of prior.lessons){old.push(t+'/lesson/'+l.id);for(const q of l.questions)old.push(t+'/'+l.id+'/required/'+q.id+'/'+!!q.required);}
 for(const l of items){now.push(t+'/lesson/'+l.id);for(const q of l.questions)now.push(t+'/'+l.id+'/required/'+q.id+'/'+!!q.required);}
 for(const l of recall[t])for(const q of l.questions)old.push(t+'/'+l.id+'/recall/'+q);
 for(const l of items)for(const q of l.questions)now.push(t+'/'+l.id+'/recall/'+q.id);
 for(const k of ['words','passages']){old.push(...prior[k].map(x=>t+'/'+k+'/'+x));now.push(...C[k](t).map(x=>t+'/'+k+'/'+x.id));}
}
for(const m of other.architecture){old.push('architecture/'+m.id);old.push(...m.questions.map(x=>'architecture/'+m.id+'/'+x));}
for(const m of w.academyArchitectureData.modules){now.push('architecture/'+m[0]);now.push(...m[6].map((_,i)=>'architecture/'+m[0]+'/'+m[0]+'-'+i));}
old.push(...other.architectureWords.map(x=>'architecture/'+x));
now.push(...w.academyArchitectureData.terms.map(([x])=>'architecture/word:'+x.toLowerCase()));
const storageSource=readdirSync('js').filter(x=>x.endsWith('.js')).map(x=>read('js/'+x)).join('\n')+read('visualizations/week-01-interactive.html');
const storage=[...other.storage,other.storageComposite],payload=[...other.notionRequest.map(x=>'request:'+x),...other.notionProperties.map(x=>'property:'+x)];
const worker=read('worker/index.mjs'),notion=read('worker/notion.mjs');
const inventory={baseline:{ids:old,storage,payload},current:{ids:now,storage:storage.filter(x=>storageSource.includes(x)),payload:payload.filter(x=>x.startsWith('request:')?new RegExp('\\b'+x.slice(8)+'\\b').test(worker):notion.includes(x.slice(9)))}};
compare('C02','Week01/frozen-contract',inventory,C02(inventory));
for(const item of C.overviewItems('network')){
 const qs=item.questions.filter(q=>Array.isArray(q.quiz?.choices)).map(q=>({id:q.id,...q.quiz}));
 for(const id of ['C04','C06'])compare(id,'Week01/'+item.id,qs,S[id](qs));
 const [id,slot]=item.id.split('/');grader('Week01/'+item.id,Q.lesson(id,slot,W.lessons,D).questions,Q.grade.bind(Q));
}
pcap('Week01/generated',generate(),generate());
pcap('Week01/lab',readFileSync('labs/week-01-ping.pcap'),generate());
results.push(...fixtureComparisons());
const report={total:results.length,agreements:results.filter(x=>x.agree).length,disagreements:results.filter(x=>!x.agree),results,limit:'Independent implementation of structural specification; normalized input extraction and observed grade service shared. Not a fresh verifier session.'};
writeFileSync('reports/phase1-differential.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({total:report.total,agreements:report.agreements,disagreements:report.disagreements}));
if(report.disagreements.length)process.exitCode=1;
