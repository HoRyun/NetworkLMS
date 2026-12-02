// One named defect fixture per subprocess; good fixture copied to temp, then mutated.
// Multi-field patches can express one logical defect (e.g. scenario share or option count).
import {cpSync,mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {spawnSync} from 'node:child_process';
const fixtures=resolve('scripts/verify/fixtures'),runner=resolve('scripts/verify/mutate/fixture-check.mjs');
const parse=p=>JSON.parse(readFileSync(p,'utf8'));
function diff(a,b,p='$'){
 if(JSON.stringify(a)===JSON.stringify(b))return [];
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b))
  return [...new Set([...Object.keys(a),...Object.keys(b)])].sort().filter(k=>k!=='expected').flatMap(k=>diff(a[k],b[k],p+'.'+k));
 return [p];
}
function invoke(id,path){
 const x=spawnSync(process.execPath,[runner,id,path],{encoding:'utf8',timeout:60000});
 try{return {...JSON.parse(x.stdout.trim().split('\n').at(-1)),exit:x.status};}catch{return {status:'ERROR',codes:[],exit:x.status};}
}
const results=[];
const required=Array.from({length:23},(_,i)=>'C'+String(i+1).padStart(2,'0'));
const actualIds=readdirSync(fixtures).filter(s=>/^C\d\d$/.test(s)).sort();
if(JSON.stringify(actualIds)!==JSON.stringify(required))throw Error('MUTATION_FIXTURE_COVERAGE: missing or unexpected C01–C23 directory');
for(const id of required){
 const positives=readdirSync(join(fixtures,id,'pass')).filter(n=>n.endsWith('.json')).sort();
 const negatives=readdirSync(join(fixtures,id,'fail')).filter(n=>n.endsWith('.json')).sort();
 if(!positives.length||!negatives.length)throw Error('MUTATION_FIXTURE_COVERAGE: '+id);
 const positive=join(fixtures,id,'pass',positives[0]),good=parse(positive);
 const defects=negatives.map(name=>({name,bad:parse(join(fixtures,id,'fail',name))}));
 if(id==='C16')for(const i of good.rows.keys())defects.push({name:'flip-each-'+i,bad:{...good,mode:'flipEach:'+i,expected:'GRADER_ALL_RIGHT'}});
 for(const {name,bad} of defects){
  const dir=mkdtempSync(join(tmpdir(),'networklms-mutant-')),target=join(dir,'lesson.json');
  try{
   cpSync(positive,target);const baseline=invoke(id,target);
   // Explicit named defect overlay; never mutate the original fixture or learner files.
   const changes=diff(good,bad);writeFileSync(target,JSON.stringify(bad)+'\n');
   const actual=invoke(id,target);
   const killed=baseline.status==='PASS'&&baseline.exit===0&&changes.length>0&&actual.status==='FAIL'&&actual.exit===1&&actual.codes.includes(bad.expected);
   results.push({id,name,expected:bad.expected,changes,baseline:baseline.status,actual:actual.status,codes:actual.codes,killed});
  }finally{rmSync(dir,{recursive:true,force:true});}
 }
}
// Duplicate submissions: exercise unchanged real regression against a temporary production-worker mutant.
// No real network/API: check-notion-save.mjs mocks all external calls.
const dir=mkdtempSync(join(tmpdir(),'networklms-duplicate-'));
try{
 for(const p of ['data','js','worker','scripts/check-notion-save.mjs'])cpSync(p,join(dir,p),{recursive:true});
 const command=()=>spawnSync(process.execPath,['scripts/check-notion-save.mjs'],{cwd:dir,encoding:'utf8',timeout:60000});
 const baseline=command(),path=join(dir,'worker/notion.mjs'),src=readFileSync(path,'utf8'),needle='const page = existing.results[0];';
 let actual=null,killed=false;
 if(src.includes(needle)){writeFileSync(path,src.replace(needle,'const page = undefined;'));actual=command();killed=baseline.status===0&&actual.status!==0&&/AssertionError/.test(actual.stderr);}
 results.push({id:'C16',name:'duplicate-submission-production-worker',expected:'GRADER_DUPLICATE_SUBMISSION',changes:['worker/notion.mjs: bypass existing row'],baseline:baseline.status===0?'PASS':'FAIL',actual:actual?.status===0?'PASS':actual?'FAIL':'NOT RUN',codes:killed?['GRADER_DUPLICATE_SUBMISSION']:[],killed});
}finally{rmSync(dir,{recursive:true,force:true});}
const report={total:results.length,killed:results.filter(x=>x.killed).length,survived:results.filter(x=>!x.killed),results};
mkdirSync('reports',{recursive:true});writeFileSync('reports/phase1-mutation.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({total:report.total,killed:report.killed,survived:report.survived}));
process.exitCode=report.survived.length?1:0;
