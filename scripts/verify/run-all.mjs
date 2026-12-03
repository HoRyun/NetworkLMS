import {readFileSync,writeFileSync,mkdirSync,readdirSync,existsSync,rmSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {generate,spec,checkPcap} from './pcap.mjs';
import {checkGrader} from './grader.mjs';
import * as contracts from './check-contract.mjs';
import {collect} from './links.mjs';
import {routeInventory,resolveRoute} from './routes.mjs';
import * as structural from './check-structure.mjs';
import {loadBundle} from './topology-bundle.mjs';
import {repositoryAssets} from './assets.mjs';
import {validateData} from './data-schema-runtime.mjs';
import {auditSkills} from './skill-integrity.mjs';
import {lessonSurfaces,abbreviationInventory,sensitiveInventory} from './content-inventory.mjs';
import {ids,score,result,optionMetrics,optionProblems,preserveIds} from './policy.mjs';

const root=resolve(new URL('../..',import.meta.url).pathname);
process.chdir(root);
const read=p=>readFileSync(p,'utf8');
const json=p=>JSON.parse(read(p));
const pass=e=>result('PASS',e), fail=e=>result('FAIL',e), pending=e=>result('NOT RUN',e);
const runs={};
const skillIntegrity=auditSkills(root);
function run(name,args){
  const x=spawnSync(process.execPath,args,{encoding:'utf8',timeout:180000,maxBuffer:4*1024*1024});
  const status=x.status===0?'PASS':x.error?'NOT RUN':x.status===2&&name==='visualization'?'NOT RUN':'FAIL';
  runs[name]={status,exitCode:x.status,evidence:x.error?.code||'Child process exit status; see CI log'};
  if(x.stdout)process.stdout.write(x.stdout);
  if(x.stderr)process.stderr.write(x.stderr);
  return status==='PASS';
}
mkdirSync('reports',{recursive:true});
for(const p of ['reports/phase1-browser.json','reports/phase1-runtime-browser.json','reports/score.json','reports/score.md'])rmSync(p,{force:true});
const gitHead=spawnSync('git',['rev-parse','HEAD'],{encoding:'utf8'});
const execution={candidate:gitHead.status===0?gitHead.stdout.trim():null,runId:process.env.GITHUB_RUN_ID??null,runAttempt:process.env.GITHUB_RUN_ATTEMPT??null};
const self=run('harness-unit',['--test','scripts/verify/policy.test.mjs','scripts/verify/structure.test.mjs','scripts/verify/contract.test.mjs','scripts/verify/pcap.test.mjs','scripts/verify/grader.test.mjs','scripts/verify/topology.test.mjs','scripts/sim/model.test.mjs','scripts/sim/tier-a.test.mjs','scripts/sim/pcap.test.mjs','scripts/sim/schema.test.mjs','scripts/sim/artifacts.test.mjs','scripts/verify/topology-bundle.test.mjs','scripts/verify/assets.test.mjs','scripts/verify/data-schema.test.mjs','scripts/verify/runtime-contract.test.mjs','scripts/verify/skill-integrity.test.mjs','scripts/verify/content-inventory.test.mjs']);
if(!self){
  const r={execution,harnessApproved:false,reason:'Harness unit tests failed; no content checks executed',runs,units:[]};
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
problems.push(...validateData(w));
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

const routeData=routeInventory(base,other);
const resolveHash=h=>{const r=resolveRoute(h,routeData);if(!r)return false;if(r.kind==='view')return true;const [id,slot]=r.id.split('/');return !!Q.lesson(id,slot??'',W.lessons,D);};
const frozenHashes=base.tracks.network.lessons.map(x=>x.href);
const urlFindings=contracts.C03({hashes:frozenHashes,resolveHash});
const linkReport=collect(root,resolveHash);
for(const x of Object.values(w.academyEvidence.sources))if(Array.isArray(x)&&typeof x[2]==='string'&&/^https?:/.test(x[2]))linkReport.external.push(x[2]);
for(const x of Object.values(w.academyIntoWeek01))if(Array.isArray(x.sources))linkReport.external.push(...x.sources.filter(s=>/^https?:/.test(s)));
run('visualization',['scripts/verify/browser.mjs']);
const browserReport=existsSync('reports/phase1-browser.json')?json('reports/phase1-browser.json'):null;
run('runtime-browser',['scripts/verify/runtime-browser.mjs']);
const runtime=existsSync('reports/phase1-runtime-browser.json')?json('reports/phase1-runtime-browser.json'):null;
const runtimeOK=runs['runtime-browser'].status==='PASS'&&runtime?.status==='EXECUTED';
const refsSource=read('js/concept-mastery.js');
let assets=null;try{assets=repositoryAssets(root,base.base);}catch{}
const runtimeInventory=C.overviewItems('network').flatMap(item=>item.questions.map(q=>({id:q.id,lessonId:item.id,answer:q.quiz?.answer,selfCheck:q.quiz?.self===true})));
const topologyChecks=loadBundle(root,'v01',runtimeInventory);
const units=[],contentInventory=[];
const actualGlossary=C.words('network');
for(const item of C.overviewItems('network')){
  const [id,slot]=item.id.split('/');
  const checks=Object.fromEntries([...ids,'SKILLS'].map(k=>[k,pending('No complete independent verification implemented for this check')]));
  const lesson=Q.lesson(id,slot,W.lessons,D);
  const qs=item.questions.filter(q=>Array.isArray(q.quiz?.choices)).map(q=>({id:q.id,...q.quiz}));
  const raw=lesson?.questions||[];
  const surfaces=lessonSurfaces(w,item,lesson),abbreviations=abbreviationInventory(surfaces,actualGlossary),sensitive=sensitiveInventory(surfaces,contracts.C12);
  contentInventory.push({id:item.id,fields:surfaces.length,abbreviations,sensitive});
  const integrity=raw.length>0&&raw.every(q=>Array.isArray(q)&&q.length===6&&typeof q[0]==='string'&&typeof q[1]==='string'&&typeof q[2]==='string'&&Array.isArray(q[3])&&q[3].every(s=>typeof s==='string'&&s.trim())&&Number.isInteger(q[4])&&q[4]>=0&&q[4]<q[3].length&&typeof q[5]==='string'&&q[5].trim());
  checks.C01=problems.length||!integrity?fail(JSON.stringify([...problems,...(!integrity?['Invalid question row']:[])])):pass('All seven registered data modules passed deep schema and semantic cross-reference checks; required question rows valid');
  checks.C02=drift.length?fail(drift.join('; ')):runtimeOK&&runtime?.payloads?.length===12?runtime.payloads.every(x=>x.pass)&&runs.study.status==='PASS'&&runs.notion.status==='PASS'&&runs.mobile.status==='PASS'?pending('Frozen IDs and URL/static names retained; all 12 frontend payloads, shared storage reload, legacy study/mobile and mocked worker regressions passed; other storage writers and exhaustive dynamic IDs still require independent review'):fail('Runtime storage/payload regression or frontend contract failed'):pending('Frontend payload coverage unavailable');
  checks.C03=urlFindings.length?fail(JSON.stringify(urlFindings)):runtimeOK&&runtime?.urls?.length>=12?runtime.urls.filter(x=>x.id===item.id).length===1&&runtime.urls.find(x=>x.id===item.id).pass?pass('Frozen URL resolved in real browser and selected expected topic'):fail('Frozen URL browser navigation or interaction failed'):pending('Direct browser URL test unavailable');
  for(const k of ['C04','C05','C06','C07']){
    const findings=structural[k](qs);
    checks[k]=findings.length?fail(JSON.stringify(findings)):['C04','C05','C06','C07'].includes(k)?pending('Structural screen passed; independent semantic answer, distractor, catch-all meaning and cognitive-level review not run'):pass('Structural threshold screen passed');
  }
  if(!integrity)checks.C04=fail('ANSWER_INDEX or invalid legacy row');
  const undefinedTerms=(D.sessions[id]?.[slot]?.vocabulary||[]).filter(t=>!Object.hasOwn(W.terms,t)&&!Object.hasOwn(D.terms,t));
  const session=D.sessions[id]?.[slot];
  const used=session?.vocabulary||lesson?.questions?.length&&W.lessons.find(x=>x[0]===id)?.[7]||[];
  const prose=session?[session.title,session.objective,...session.notes.flat(),...session.example,...session.drills.flat()].join('\n'):W.lessons.find(x=>x[0]===id)?.slice(3,7).flat().join('\n')||'';
  const glossary=[...Object.keys(W.terms),...Object.keys(D.terms)].map(term=>({term}));
  const glossaryFindings=structural.C08({prose,used,glossary});
  checks.C08=glossaryFindings.length?fail(JSON.stringify(glossaryFindings)):pending('Declared vocabulary checked; extracted '+abbreviations.length+' abbreviation candidates across '+surfaces.length+' fields; review candidate meanings and first-use order, including undeclared terms');
  const concept=w.academyIntoWeek01[item.id]||{};
  const c01=session?contracts.C01({records:[session],schema:{title:'string',objective:'string',vocabulary:'array',notes:'array',example:'array',drills:'array',quiz:'array'}}):[];
  if(c01.length)checks.C01=fail(JSON.stringify(c01));
  const c09=contracts.C09({prose:[prose,concept.definition,concept.summary,concept.use].filter(Boolean).join('\n'),referencesCollapsed:!!concept.sources?.length&&refsSource.includes("make('details')")});
  checks.C09=c09.length?fail(JSON.stringify(c09)):runtimeOK&&runtime?.references?.length>=12?runtime.references.find(x=>x.id===item.id)?.pass?pass('Static reference screen and collapsed/open/close keyboard interaction observed'):fail('Collapsed reference browser behavior failed'):pending('Reference browser behavior unavailable');
  const c10=contracts.C10({platform:concept.platform,release:concept.release,commands:concept.commands||[],protocols:concept.protocols||[],requiredProtocols:[]});
  checks.C10=c10.length?fail(JSON.stringify(c10)+'; STRUCTURE ONLY, technical truth separate'):pending('Structure screen only; complete command inventory and Cisco truth review pending');
  checks.C11=existsSync('claims.json')?pending('STRUCTURE ONLY; complete claim extraction and independent technical truth verification not implemented'):fail('CLAIM_SOURCE_MISSING: claims.json missing; STRUCTURE ONLY');
  const c12=contracts.C12({prose:[prose,concept.definition,concept.example,...raw.flat(2)].filter(x=>typeof x==='string').join('\n')});
  checks.C12=c12.length||sensitive.length?fail(JSON.stringify([...c12,...sensitive])):pending('Heuristic sensitive screen across '+surfaces.length+' lesson fields passed; independent review of non-patterned sensitive material, shared visuals and other surfaces pending');
  const a=generate(),b=generate(),lab=readFileSync('labs/week-01-ping.pcap');
  const pcapFindings=[...checkPcap(a,b,spec),...checkPcap(lab,lab,spec)];
  if(!a.equals(lab))pcapFindings.push('PCAP_GENERATOR_MISMATCH');
  checks.C13=pcapFindings.length?fail(JSON.stringify(pcapFindings)):pass('Fixed generator twice byte-identical; existing capture byte-identical and expected count, type, identifier, sequence, TTL matched');
  checks.C14=runs.visualization.status==='NOT RUN'?pending('No headless browser or process unavailable'):runs.visualization.status!=='PASS'||!browserReport||browserReport.status!=='PASS'?fail('C14 browser fixture or real visualization failure: '+JSON.stringify(browserReport)):runtime?.status==='EXECUTED'&&runs['runtime-browser'].status==='PASS'&&runtime.visualizations.length?runtime.visualizations.every(x=>x.themePass&&x.printPass&&x.pngFallbackPass&&x.pngExport==='PASS')?pending('375px, keyboard, two settled themes, PDF bytes/print colors, offline PNG fallback and actual pinned PNG export passed; independent semantic review NOT RUN'):runtime.visualizations.some(x=>!x.themePass||!x.printPass||!x.pngFallbackPass||x.pngExport==='FAIL')?fail('Theme, print or PNG browser test failed'):pending('Pinned PNG dependency unavailable; actual export NOT RUN'):pending('375px, keyboard and text alternative passed; additional browser checks unavailable');
  const start=refsSource.indexOf("frame.className='mastery-short-frame'");
  const end=refsSource.indexOf("screen.addEventListener('keydown'",start);
  const shortSource=start>=0&&end>=0?refsSource.slice(start,end+400):'';
  const c15=contracts.C15({shortSource,assets:assets??[]});
  checks.C15=c15.length?fail(JSON.stringify(c15)):assets&&runs.mobile.status==='PASS'?pass('Static shorts and real asset baseline comparison passed; legacy mobile swipe, buttons, keyboard and boundaries passed'):pending('Asset comparison or mobile regression unavailable');
  checks.C17=linkReport.failures.length?fail(JSON.stringify(linkReport.failures)):runtime?.links?.length&&runtime.links.some(x=>!x.valid)?fail('Rendered links failed: '+JSON.stringify(runtime.links.filter(x=>!x.valid))):pending('Static HTML and selected rendered reference/visualization links checked; full dynamic coverage pending. External links advisory only');
  const graderFindings=integrity?checkGrader(Q.grade.bind(Q),raw):['INVALID_ROWS'];
  checks.C16=graderFindings.length?fail(JSON.stringify(graderFindings)):runs.notion.status==='PASS'?pending('Grade selection/key checks passed; existing mocked production worker concurrent duplicate submission regression passed; independent review of persistence scope remains'):fail('Mocked production worker persistence regression failed');
  for(const id of ['C18','C19','C20','C21','C22','C23'])checks[id]=topologyChecks[id];
  checks.SKILLS=fail(Object.values(skillIntegrity).some(x=>x.errors.length)?'Pinned skill integrity check failed':'Pinned skill files verified; existing content pending reauthoring; no per-authoring provenance or independent review');
  units.push({id:item.id,checks,...score(checks)});
}
const weekChecks=Object.fromEntries([...ids,'SKILLS'].map(k=>{
  const children=units.map(u=>u.checks[k]);
  return [k,result(!children.length||children.some(x=>x.status==='FAIL')?'FAIL':children.every(x=>x.status==='PASS')?'PASS':'NOT RUN','See session checks; all sessions must pass')];
}));
const browserEvidence=runtime?{status:runtime.status,hiddenLinkProbe:runtime.hiddenLinkProbe??null,pngProbe:runtime.pngProbe??null,routeProbe:runtime.routeProbe??null,urls:runtime.urls.map(x=>({id:x.id,pass:x.pass})),references:runtime.references.map(x=>({id:x.id,pass:x.pass})),payloads:runtime.payloads??[],links:runtime.links.map(x=>({label:x.label,path:x.path,valid:x.valid})),visualizations:runtime.visualizations.map(x=>({session:x.session,themePass:x.themePass,printPass:x.printPass,pngFallbackPass:x.pngFallbackPass,pngExport:x.pngExport}))}:null;
const report={execution,skillIntegrity,contentInventory,browserEvidence,externalAdvisory:[...new Set(linkReport.external)].sort().map(url=>({url,status:'NOT RUN (separate advisory)'})),phase:1,harnessApproved:false,base:base.base,runs,units,week:{id:'Week 01',checks:weekChecks,...score(weekChecks)},laterWeeks:Array.from({length:31},(_,i)=>({week:i+2,state:i+2>=17&&i+2<=20?'out of scope':'not started'}))};
writeFileSync('reports/score.json',JSON.stringify(report,null,2)+'\n');
const md=['# Strict grading report','','Phase 1 development only. Harness not approved. Existing content is pending reauthoring.','','| Unit | Score | Hard gates not passed |','|---|---:|---|',...units.map(u=>'| '+u.id+' | '+u.score+' | '+u.hardFailures.join(', ')+' |'),'| Week 01 | '+report.week.score+' | '+report.week.hardFailures.join(', ')+' |','','## Actual subprocess results',...Object.entries(runs).map(([k,v])=>'- '+k+': '+v.status+' (exit '+v.exitCode+')'),'','## Session check evidence',...units.flatMap(u=>['','### '+u.id,...Object.entries(u.checks).map(([k,v])=>'- '+k+' '+v.status+': '+v.evidence),'Category scores: '+JSON.stringify(u.categories)]),'','Weeks 02–16 and 21–32: not started. Weeks 17–20: out of scope.',''];
writeFileSync('reports/score.md',md.join('\n'));
console.log('Strict grading report written. Phase 1 is not approved.');
process.exitCode=1;
