// C16: all-right, each flipped key, all-wrong, empty-zero contract, duplicate question IDs.
export function checkGrader(grade,rows){
 const out=[],right=rows.map(q=>q[4]),wrong=rows.map(q=>(q[4]+1)%q[3].length);
 if(grade(rows,right)?.score!==100)out.push('GRADER_ALL_RIGHT');
 if(grade(rows,wrong)?.score!==0)out.push('GRADER_ALL_WRONG');
 if(grade(rows,[])?.score!==0)out.push('GRADER_EMPTY_NOT_ZERO');
 for(let i=0;i<right.length;i++){
  const selection=right.slice();selection[i]=wrong[i];
  const expected=Math.round((right.length-1)*100/right.length);
  if(grade(rows,selection)?.score!==expected)out.push('GRADER_FLIP:'+rows[i][0]);
  const mutated=rows.map(q=>q.slice());mutated[i][4]=wrong[i];
  if(grade(mutated,right)?.score!==expected)out.push('GRADER_FLIPPED_KEY:'+rows[i][0]);
 }
 if(new Set(rows.map(q=>q[0])).size!==rows.length)out.push('GRADER_DUPLICATE_ID');
 return out;
}
