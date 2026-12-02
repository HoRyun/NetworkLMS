import test from 'node:test';
import assert from 'node:assert/strict';
import {ids,hard,score,result,optionMetrics,optionProblems,similar,preserveIds} from './policy.mjs';

const pass=()=>Object.fromEntries([...ids,'SKILLS'].map(id=>[id,result('PASS','synthetic test evidence')]));
test('all hard gates and all category thresholds are required',()=>{
  assert.equal(score(pass()).score,100);
  assert.equal(score(pass()).pass,true);
  for(const id of hard){
    for(const status of ['FAIL','NOT RUN']){
      const checks=pass();checks[id]=result(status,'fixture');
      assert.equal(score(checks).score,0,id);
      assert.equal(score(checks).pass,false,id);
    }
    const checks=pass();delete checks[id];assert.equal(score(checks).score,0,id);
  }
});
test('no rounding or credit for an unexecuted category',()=>{
  const checks=pass();checks.C05=result('NOT RUN','fixture');
  const graded=score(checks);
  assert.equal(graded.categories.questions.percent,200/3);
  assert.equal(graded.pass,false);
  assert.throws(()=>result('PASS',''));
  assert.throws(()=>result('SKIP','fixture'));
  checks.C05={status:'PASS',evidence:''};
  assert.equal(score(checks).categories.questions.passed,2);
});
test('bias measures count ties as longest and retain exact proportions',()=>{
  const q=Array.from({length:7},(_,i)=>({id:String(i),choices:['aa','bb','cc','dd'],correctIndex:i%3}));
  const m=optionMetrics(q);
  assert.equal(m.positionShare[0],3/7);
  assert.equal(m.longestShare,1);
  assert.throws(()=>optionMetrics([{id:'bad',choices:['a'],correctIndex:2}]));
  assert.throws(()=>optionMetrics([]));
});
test('duplicate and catch-all options and missing IDs are detected',()=>{
  assert.equal(similar('Alpha.','alpha'),true);
  assert.equal(similar('destination address 1','destination address 2'),true);
  assert.equal(similar('TCP','UDP'),false);
  assert(optionProblems([{id:'q',choices:['a','A','all of the above'],correctIndex:0}]).length>=3);
  assert(preserveIds(['a','b'],['a','b','c']));
  assert(!preserveIds(['a','b'],['a','c']));
  assert(!preserveIds(['a'],['a','a']));
});

test('every check fails aggregate on missing, unknown, error, skipped or not run',()=>{
  for(const id of [...ids,'SKILLS'])for(const status of ['NOT RUN','SKIPPED','ERROR','UNKNOWN','FAIL','MISSING']){
    const checks=pass();
    if(status==='MISSING')delete checks[id];else checks[id]=result(status,'fixture');
    assert.equal(score(checks).pass,false,id+' '+status);
    assert(score(checks).incomplete.includes(id));
    if(hard.includes(id))assert.equal(score(checks).score,0);
  }
  assert(hard.includes('C17'));
});

test('topology weights and hard gates',()=>{const x=score(pass());assert.equal(x.categories.topology.weight,15);assert.equal(x.categories.questions.weight,15);assert.equal(x.categories.visualization.weight,10);assert.equal(x.categories.structure.weight,5);assert(hard.includes('C18'));assert(hard.includes('C20'));});
