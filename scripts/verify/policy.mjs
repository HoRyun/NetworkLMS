// Strict scoring policy. Unknown or unexecuted checks never earn credit.
export const ids = Array.from({length:23},(_,i)=>'C'+String(i+1).padStart(2,'0'));
export const hard = ['C01','C02','C03','C04','C08','C10','C11','C12','C13','C15','C16','C17','C18','C20','SKILLS'];
export const categories = {
  technical: [30,['C04','C10','C11','C12']],
  questions: [15,['C05','C06','C07']],
  visualization: [10,['C14']],
  lab: [15,['C13']],
  structure: [5,['C08','C09']],
  mobile: [10,['C03','C15']],
  topology: [15,['C18','C19','C20','C21','C22','C23']],
};
export function result(status,evidence) {
  if(!['PASS','FAIL','NOT RUN','SKIPPED','ERROR','UNKNOWN'].includes(status)||typeof evidence!=='string'||!evidence.trim()) throw new Error('Invalid check result');
  return {status,evidence};
}
export function score(checks) {
  const passed=id=>checks[id]?.status==='PASS'&&typeof checks[id].evidence==='string'&&!!checks[id].evidence.trim();
  const failed=hard.filter(id=>!passed(id));
  const breakdown=Object.fromEntries(Object.entries(categories).map(([name,[weight,list]])=>{
    const count=list.filter(passed).length;
    return [name,{weight,passed:count,total:list.length,percent:100*count/list.length,points:weight*count/list.length}];
  }));
  const raw=Object.values(breakdown).reduce((sum,v)=>sum+v.points,0);
  const total=failed.length?0:raw;
  const incomplete=[...ids,'SKILLS'].filter(id=>!passed(id));
  return {score:total,raw,hardFailures:failed,incomplete,categories:breakdown,pass:incomplete.length===0&&failed.length===0&&total>=90&&Object.values(breakdown).every(v=>v.percent>=80)};
}
export function optionMetrics(items) {
  if(!items.length) throw new Error('No graded items');
  const positions={}, longest=[];
  for(const q of items) {
    if(!Array.isArray(q.choices)||!Number.isInteger(q.correctIndex)||q.correctIndex<0||q.correctIndex>=q.choices.length) throw new Error('Invalid answer');
    positions[q.correctIndex]=(positions[q.correctIndex]||0)+1;
    const lengths=q.choices.map(s=>Array.from(s.normalize('NFKC').replace(/\s+/gu,'')).length);
    if(lengths[q.correctIndex]===Math.max(...lengths)) longest.push(q.id);
  }
  return {positionShare:Object.fromEntries(Object.entries(positions).map(([k,v])=>[k,v/items.length])),longestShare:longest.length/items.length,longest};
}
export function normalizeOption(s){return s.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,'');}
export function similar(a,b){
  a=normalizeOption(a);b=normalizeOption(b);
  if(a===b)return true;
  if(!a||!b)return false;
  // Conservative lexical screen, not a substitute for independent semantic review.
  const row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    let prev=row[0];row[0]=i;
    for(let j=1;j<=b.length;j++){const old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=old;}
  }
  return Math.max(a.length,b.length)>=12 && 1-row[b.length]/Math.max(a.length,b.length)>=0.9;
}
export function preserveIds(oldIds,newIds){
  return new Set(newIds).size===newIds.length&&new Set(oldIds).size===oldIds.length&&oldIds.every(id=>newIds.includes(id));
}
export function isCatchAll(s){
 const n=s.normalize('NFKC').trim();
 return /all of the above|none of the above|모두 정답|모두 해당|위의 모두|해당 없음/iu.test(n)
  ||/^(?:all|none)\s+of\s+these(?:\s+(?:answers|options|choices))?[.!?。]?$/iu.test(n)
  ||/^(?:all|none)(?:\s+of)?\s+(?:(?:the|these|those)\s+)?(?:(?:above|following|listed|given|previous|preceding)\s+)?(?:answers|options|choices|statements|alternatives)[.!?。]?$/iu.test(n)
  ||/^(?:위|앞)(?:의)?\s*(?:보기|선택지|항목|답안)\s*(?:모두|전부)(?:\s*(?:정답|오답|해당|아님))?[.!?。]?$/u.test(n);
}
export function optionProblems(items){
  const problems=[];
  for(const q of items){
    if(q.choices.length<4)problems.push(q.id+': fewer than four options');
    for(let i=0;i<q.choices.length;i++){
      if(isCatchAll(q.choices[i]))problems.push(q.id+': catch-all option');
      for(let j=0;j<i;j++)if(similar(q.choices[i],q.choices[j]))problems.push(q.id+': similar options '+j+'/'+i);
    }
  }
  return problems;
}
