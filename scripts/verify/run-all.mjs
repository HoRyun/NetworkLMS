import {readFileSync,writeFileSync,mkdirSync,readdirSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {ids,score,result,optionMetrics,optionProblems,preserveIds} from './policy.mjs';

const root=resolve(new URL('../..',import.meta.url).pathname);
process.chdir(root);
const read=p=>readFileSync(p,'utf8');
const json=p=>JSON.parse(read(p));
const pass=e=>result('PASS',e), fail=e=>result('FAIL',e), pending=e=>result('NOT RUN',e);
const runs={};
function run(name,args){
  const x=spawnSync(process.execPath,args,{encoding:'utf8',timeout:180000,maxBuffer:4*1024*1024});
  const status=x.status===0?'PASS':x.error?.code==='ETIMEDOUT'?'NOT RUN':'FAIL';
  runs[name]={status,exitCode:x.status,evidence:x.error?.code||'Child process exit status; see CI log'};
  if(x.stdout)process.stdout.write(x.stdout);
  if(x.stderr)process.stderr.write(x.stderr);
  return status==='PASS';
}
mkdirSync('reports',{recursive:true});
const self=run('harness-unit',['--test','scripts/verify/policy.test.mjs']);
if(!self){
  const r={harnessApproved:false,reason:'Harness unit tests failed; no content checks executed',runs,units:[]};
  writeFileSync('reports/score.json',JSON.stringify(r,null,2)+'\n');
  writeFileSync('reports/score.md','# Verification blocked\nHarness unit tests failed; no content graded.\n');
  process.exit(1);
}
for(const [name,args] of Object.entries({
  syntax:['--check','js/gemini-panel.js'],
  chat:['scripts/check-chat-question.mjs'],
  notion:['scripts/check-notion-save.mjs'],
  quality:['scripts/check-learning-quality.mjs'],
  study:['scripts/check-study-ui.mjs'],
  mobile:['scripts/check-mobile-ui.mjs'],
}))run(name,args);

const w={}; const ctx={window:w,globalThis:w};
const expected={
 'data/week-01.js':['academyWeek',['terms','lessons']],
 'data/week-01-commute.js':['academyCommute',['terms','sessions']],
 'data/into-week-01.js':['academyIntoWeek01',null],
 'data/week-01-english.js':['academyEnglish',['vocabulary','english']],
 'data/certification.js':['academyCertification',['exam','weeks','finalReview','terms','sessions']],
 'data/evidence.js':['academyEvidence',['checkedOn','sources','lessonSources','cases','exam']],
 'data/architecture.js':['academyArchitectureData',['modules','terms','scenarios','refs']],
};
const problems=[];
for(const p of readdirSync('data').filter(p=>p.endsWith('.js')))if(!Object.hasOwn(expected,'data/'+p))problems.push('Unregistered data file '+p);
for(const [p,[name,keys]] of Object.entries(expected)){
  try{runInNewContext(read(p),ctx,{filename:p,timeout:2000});
    if(!w[name]||typeof w[name]!=='object')problems.push(p+': missing object');
    else if(keys&&(Object.keys(w[name]).some(k=>!keys.includes(k))||keys.some(k=>!Object.hasOwn(w[name],k))))problems.push(p+': unknown or missing top-level key');
  }catch(e){problems.push(p+': '+e.message);}
}
for(const p of ['js/network-quiz.js','js/quality.js','js/study-content.js'])runInNewContext(read(p),ctx,{filename:p,timeout:2000});
const C=w.academyStudyContent, Q=w.academyNetworkQuiz, W=w.academyWeek, D=w.academyCommute;
const base=json('reports/baseline/study-contract.json'), recall=json('reports/baseline/recall-with-quality.json'), other=json('reports/baseline/other-contract.json');
const drift=[];
for(const t of ['network','certification']){
  const items=C.overviewItems(t);
  const prior=base.tracks[t];
  if(!preserveIds(prior.lessons.map(x=>x.id),items.map(x=>x.id)))drift.push(t+' lesson IDs');
  for(const p of prior.lessons){
    const current=items.find(x=>x.id===p.id);
    if(!current||current.href!==p.href||!preserveIds(p.questions.map(q=>q.id),current.questions.map(q=>q.id)))drift.push(p.id+' ID/URL');
    else for(const q of p.questions)if(!!current.questions.find(x=>x.id===q.id)?.required!==q.required)drift.push(q.id+' required status');
  }
  for(const p of recall[t]){
    const current=items.find(x=>x.id===p.id);
    if(!current||!preserveIds(p.questions,current.questions.map(q=>q.id)))drift.push(p.id+' supplemental IDs');
  }
  for(const k of ['words','passages'])if(!preserveIds(prior[k],C[k](t).map(x=>x.id)))drift.push(t+' '+k);
}
const arch=w.academyArchitectureData;
if(!preserveIds(other.architecture.map(x=>x.id),arch.modules.map(m=>m[0])))drift.push('architecture modules');
for(const p of other.architecture){
  const m=arch.modules.find(m=>m[0]===p.id);
  if(!m||!preserveIds(p.questions,m[6].map((_,i)=>m[0]+'-'+i)))drift.push(p.id+' architecture questions');
}
if(!preserveIds(other.architectureWords,arch.terms.map(([front])=>'word:'+front.toLowerCase())))drift.push('architecture words');
const storageFiles=readdirSync('js').filter(p=>p.endsWith('.js')).map(p=>read('js/'+p)).join('\n')+read('visualizations/week-01-interactive.html');
for(const key of other.storage)if(!storageFiles.includes(key))drift.push('missing storage key '+key);
if(!storageFiles.includes(other.storageComposite))drift.push('storage composite changed');
const worker=read('worker/index.mjs'), notion=read('worker/notion.mjs');
for(const k of other.notionRequest)if(!worker.match(new RegExp('\\b'+k+'\\b')))drift.push('missing worker request field '+k);
for(const k of other.notionProperties)if(!notion.includes(k))drift.push('missing Notion property '+k);

const units=[];
for(const item of C.overviewItems('network')){
  const [id,slot]=item.id.split('/');
  const checks=Object.fromEntries([...ids,'SKILLS'].map(k=>[k,pending('No complete independent verification implemented for this check')]));
  const lesson=Q.lesson(id,slot,W.lessons,D);
  const qs=item.questions.filter(q=>Array.isArray(q.quiz?.choices)).map(q=>({id:q.id,...q.quiz}));
  const raw=lesson?.questions||[];
  const integrity=raw.length>0&&raw.every(q=>Array.isArray(q)&&q.length===6&&typeof q[0]==='string'&&typeof q[1]==='string'&&typeof q[2]==='string'&&Array.isArray(q[3])&&q[3].every(s=>typeof s==='string'&&s.trim())&&Number.isInteger(q[4])&&q[4]>=0&&q[4]<q[3].length&&typeof q[5]==='string'&&q[5].trim());
  checks.C01=problems.length||!integrity?fail(JSON.stringify([...problems,...(!integrity?['Invalid question row']:[])])):pending('Top-level data keys and required question rows valid; deep schema for every data file not implemented');
  checks.C02=drift.length?fail(drift.join('; ')):pending('Frozen overview, recall, word, passage, architecture IDs and static storage/payload names retained; exhaustive dynamic ID and behavioral storage/payload contract not yet implemented');
  checks.C03=pending('Static frozen hash comparison executed; direct browser navigation of every frozen URL not implemented');
  checks.C04=integrity?pending('Key ranges and nonempty explanations valid; independent source-backed answer and distractor review not executed'):fail('Invalid answer or explanation');
  const optionErrors=optionProblems(qs);
  if(qs.some(q=>!Array.isArray(q.misconceptions)||q.misconceptions.length!==q.choices.length-1))optionErrors.push('Missing per-distractor misconception metadata');
  checks.C05=optionErrors.length?fail(optionErrors.join('; ')):pending('Lexical screen passed; independent semantic distractor review not executed');
  const m=optionMetrics(qs);
  checks.C06=Object.values(m.positionShare).some(v=>v>0.35)||m.longestShare>0.4||optionErrors.some(e=>e.includes('catch-all'))?fail(JSON.stringify(m)):pass(JSON.stringify(m));
  const bloom=['Remember','Understand','Apply','Analyze','Evaluate'];
  const higher=qs.filter(q=>['Apply','Analyze','Evaluate'].includes(q.bloom)).length/qs.length;
  const scenarios=qs.filter(q=>['scenario','log','packet','cli-output'].includes(q.kind)).length/qs.length;
  checks.C07=qs.every(q=>bloom.includes(q.bloom))&&higher>=0.4&&scenarios>=0.4?pending('Metadata thresholds met; independent level/interpretation review not executed'):fail('Missing or insufficient cognitive metadata: '+higher+' Apply+; '+scenarios+' interpretation');
  const undefinedTerms=(D.sessions[id]?.[slot]?.vocabulary||[]).filter(t=>!Object.hasOwn(W.terms,t)&&!Object.hasOwn(D.terms,t));
  checks.C08=undefinedTerms.length?fail('Undefined vocabulary: '+undefinedTerms.join(', ')):pending('Commute vocabulary resolved in combined glossary; first-use expansion and cross-module deduplication not verified');
  checks.C10=fail('No independently verified per-session Cisco platform/release command evidence in phase 1');
  checks.C11=existsSync('claims.json')?pending('Ledger exists; complete claim extraction and independent verification not implemented'):fail('claims.json missing');
  checks.C13=fail('Deterministic PCAP generator and expectation comparison not implemented');
  checks.C14=pending('Standalone visualization browser, theme, keyboard, print, PNG and text alternative tests not executed');
  checks.C15=pending('Existing mobile regression '+runs.mobile.status+'; full UI/asset version contract not independently verified');
  let mutation=integrity;
  if(integrity){
    const correct=raw.map(q=>q[4]), wrong=raw.map(q=>(q[4]+1)%q[3].length);
    mutation=Q.grade(raw,correct)?.score===100&&Q.grade(raw,wrong)?.score===0;
    for(let i=0;i<correct.length;i++){
      const flipped=correct.slice();flipped[i]=wrong[i];
      mutation=mutation&&Q.grade(raw,flipped)?.score<100;
    }
  }
  const empty=Q.grade(raw,[]);
  checks.C16=!mutation?fail('Real grader mutation test failed'):pending('All-correct/all-wrong and every single wrong selection tested; empty submission is rejected ('+String(empty)+'), not numeric 0; duplicate/self-check/legacy exact grading covered only by existing tests '+runs.notion.status+'/'+runs.study.status+'; full mutation contract pending');
  checks.SKILLS=fail('Existing content pending reauthoring; no per-authoring provenance or independent review');
  units.push({id:item.id,checks,...score(checks)});
}
const weekChecks=Object.fromEntries([...ids,'SKILLS'].map(k=>{
  const children=units.map(u=>u.checks[k]);
  return [k,result(children.some(x=>x.status==='FAIL')?'FAIL':children.every(x=>x.status==='PASS')?'PASS':'NOT RUN','See session checks; all sessions must pass')];
}));
const report={phase:1,harnessApproved:false,base:base.base,runs,units,week:{id:'Week 01',checks:weekChecks,...score(weekChecks)},laterWeeks:Array.from({length:31},(_,i)=>({week:i+2,state:'not started'}))};
writeFileSync('reports/score.json',JSON.stringify(report,null,2)+'\n');
const md=['# Strict grading report','','Phase 1 development only. Harness not approved. Existing content is pending reauthoring.','','| Unit | Score | Hard gates not passed |','|---|---:|---|',...units.map(u=>'| '+u.id+' | '+u.score+' | '+u.hardFailures.join(', ')+' |'),'| Week 01 | '+report.week.score+' | '+report.week.hardFailures.join(', ')+' |','','## Actual subprocess results',...Object.entries(runs).map(([k,v])=>'- '+k+': '+v.status+' (exit '+v.exitCode+')'),'','## Session check evidence',...units.flatMap(u=>['','### '+u.id,...Object.entries(u.checks).map(([k,v])=>'- '+k+' '+v.status+': '+v.evidence),'Category scores: '+JSON.stringify(u.categories)]),'','Weeks 02–32: not started.',''];
writeFileSync('reports/score.md',md.join('\n'));
console.log('Strict grading report written. Phase 1 is not approved.');
process.exitCode=1;
