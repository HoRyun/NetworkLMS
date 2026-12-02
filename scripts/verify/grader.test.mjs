import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,readdirSync} from 'node:fs';import {checkGrader} from './grader.mjs';
for(const kind of ['pass','fail']){
 const dir=new URL('./fixtures/C16/'+kind+'/',import.meta.url);
 for(const name of readdirSync(dir).sort())test('C16 '+kind+' '+name,()=>{
  const f=JSON.parse(readFileSync(new URL(name,dir),'utf8')),rows=f.rows;
  if(f.mode==='duplicate')rows[1][0]=rows[0][0];
  const grade=(questions,sel)=>{
   if(!sel.length)return f.mode==='empty'?null:{score:0};
   const count=questions.filter((q,i)=>q[4]===sel[i]||(f.mode==='alternateWrong'&&sel[i]===(q[4]+2)%q[3].length)).length;
   let score=Math.round(count*100/questions.length);
   if(f.mode==='allWrong'&&score===0)score=1;
   if(f.mode==='allRight'&&score===100)score=99;
   if(f.mode==='flip'&&score===50&&sel[0]===1&&questions[0][4]===0)score=100;
   if(f.mode==='flipKey'&&questions[0][4]===1&&sel[0]===0)score=100;
   return {score};
  };
  const out=checkGrader(grade,rows);if(kind==='pass')assert.deepEqual(out,[]);else assert(out.includes(f.expected),JSON.stringify(out));
 });
}

test('C16 score rounding cannot hide a non-adjacent wrong answer in a large bank',()=>{
 const rows=Array.from({length:250},(_,i)=>['q'+i,'skill','prompt',['a','b','c','d'],0,'explanation']);
 const good=(questions,sel)=>({score:Math.round(100*questions.filter((q,i)=>q[4]===sel[i]).length/questions.length)});
 const bad=(questions,sel)=>({score:Math.round(100*questions.filter((q,i)=>q[4]===sel[i]||sel[i]===(q[4]+2)%4).length/questions.length)});
 assert.deepEqual(checkGrader(good,rows),[]);
 assert(checkGrader(bad,rows).includes('GRADER_FLIP:q0'));
});
