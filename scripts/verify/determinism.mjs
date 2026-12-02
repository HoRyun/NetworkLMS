import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
const runs=[];
for(let i=0;i<2;i++){
 const auxiliary={};
 for(const [name,script,path] of [['mutation','scripts/verify/mutate/run.mjs','reports/phase1-mutation.json'],['differential','scripts/verify/independent/compare.mjs','reports/phase1-differential.json']]){
  rmSync(path,{force:true});
  const a=spawnSync(process.execPath,[script],{encoding:'utf8',timeout:240000,maxBuffer:8*1024*1024});
  process.stdout.write(a.stdout||'');process.stderr.write(a.stderr||'');
  try{auxiliary[name]={exit:a.status,sha256:createHash('sha256').update(readFileSync(path)).digest('hex')};}catch{auxiliary[name]={exit:a.status,sha256:null};}
 }
 rmSync('reports/score.json',{force:true});
 const r=spawnSync(process.execPath,['scripts/verify/run-all.mjs'],{encoding:'utf8',timeout:240000,maxBuffer:8*1024*1024});
 process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');
 try{
  const bytes=readFileSync('reports/score.json'),report=JSON.parse(bytes);
  runs.push({exit:r.status,sha256:createHash('sha256').update(bytes).digest('hex'),units:report.units?.length??0,weekPass:report.week?.pass??null,approved:report.harnessApproved,auxiliary});
 }catch{runs.push({exit:r.status,sha256:null,units:0,weekPass:null,auxiliary});}
}
const identical=!!runs[0].sha256&&runs[0].sha256===runs[1].sha256&&['mutation','differential'].every(k=>runs[0].auxiliary[k].exit===0&&runs[1].auxiliary[k].exit===0&&!!runs[0].auxiliary[k].sha256&&runs[0].auxiliary[k].sha256===runs[1].auxiliary[k].sha256);
const red=runs.every(r=>r.exit===1&&r.units===12&&r.weekPass===false&&r.approved===false);
const out={identical,red,runs};
writeFileSync('reports/phase1-determinism.json',JSON.stringify(out,null,2)+'\n');
console.log('DETERMINISM '+JSON.stringify(out));
if(!identical||!red)process.exitCode=2;
