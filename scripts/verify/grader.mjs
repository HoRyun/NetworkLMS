// C16: all-right, each flipped key, all-wrong, empty-zero contract, duplicate question IDs.
// Bounded coverage: intermediate wrong counts with prefix, suffix and spread samples.
export function multiWrongCases(rows){
 const right=rows.map(q=>q[4]),wrong=rows.map(q=>(q[4]+1)%q[3].length),n=rows.length;
 const order=Array.from({length:n},(_,i)=>i),spread=order.filter(i=>i%2===0).concat(order.filter(i=>i%2===1));
 const cases=[],seen=new Set();
 for(let k=2;k<=n-2;k++)for(const indices of [order.slice(0,k),order.slice(-k),spread.slice(0,k)]){
  const key=indices.slice().sort((a,b)=>a-b).join(',');if(seen.has(key))continue;seen.add(key);
  const selections=right.slice();for(const i of indices)selections[i]=wrong[i];
  cases.push({selections,wrongCount:k});
 }
 return cases;
}
export function checkGrader(grade,rows){
 const out=[],right=rows.map(q=>q[4]),wrong=rows.map(q=>(q[4]+1)%q[3].length);
 if(grade(rows,right)?.score!==100)out.push('GRADER_ALL_RIGHT');
 if(grade(rows,wrong)?.score!==0)out.push('GRADER_ALL_WRONG');
 if(grade(rows,[])?.score!==0)out.push('GRADER_EMPTY_NOT_ZERO');
 for(let i=0;i<right.length;i++){
  const expected=Math.round((right.length-1)*100/right.length);
  for(let alternate=0;alternate<rows[i][3].length;alternate++){
   if(alternate===right[i])continue;
   const selection=right.slice();selection[i]=alternate;
   if(grade(rows,selection)?.score!==expected||grade([rows[i]],[alternate])?.score!==0)out.push('GRADER_FLIP:'+rows[i][0]);
   const mutated=rows.map(q=>q.slice());mutated[i][4]=alternate;
   if(grade(mutated,right)?.score!==expected||grade([mutated[i]],[right[i]])?.score!==0)out.push('GRADER_FLIPPED_KEY:'+rows[i][0]);
  }
 }
 for(const c of multiWrongCases(rows)){
  const expected=Math.round((rows.length-c.wrongCount)*100/rows.length);
  if(grade(rows,c.selections)?.score!==expected)out.push('GRADER_MULTI_WRONG:'+c.wrongCount);
 }
 if(new Set(rows.map(q=>q[0])).size!==rows.length)out.push('GRADER_DUPLICATE_ID');
 return [...new Set(out)];
}
