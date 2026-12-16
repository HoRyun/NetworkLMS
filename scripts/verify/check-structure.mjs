import {similar,optionMetrics} from './policy.mjs';
const text=v=>typeof v==='string'&&v.trim().length>0;
const issue=(code,id)=>({code,id});
const valid=q=>Array.isArray(q.choices)&&q.choices.length>0&&q.choices.every(text)&&Number.isInteger(q.correctIndex)&&q.correctIndex>=0&&q.correctIndex<q.choices.length;
export const codes={
 C04:['ANSWER_INDEX','EXPLANATION_KEY_CONTRADICTION','DISTRACTOR_REASON_MISSING','EXPLANATION_MISSING','EXPLANATION_KEY_MISSING'],
 C05:['OPTION_COUNT','OPTION_DUPLICATE','MISCONCEPTION_MISSING'],
 C06:['POSITION_SHARE','LONGEST_SHARE','CATCH_ALL','INVALID_ITEMS'],
 C07:['BLOOM_MISSING','APPLY_SHARE','SCENARIO_SHARE','COMPETENCY_MISSING'],
 C08:['FIRST_USE_EXPANSION','TERM_UNDEFINED','GLOSSARY_DUPLICATE'],
 C11:['CLAIM_SOURCE_MISSING','SOURCE_SECTION_MISSING']
};
// C04: explicit explanation-key disagreement only; cannot prove natural-language truth.
export function C04(items){
 const out=[];
 for(const q of items){
  if(!valid(q)){out.push(issue('ANSWER_INDEX',q.id));continue;}
  if(!text(q.explanation))out.push(issue('EXPLANATION_MISSING',q.id));
  if(!Number.isInteger(q.explanationKey))out.push(issue('EXPLANATION_KEY_MISSING',q.id));
  else if(q.explanationKey!==q.correctIndex)out.push(issue('EXPLANATION_KEY_CONTRADICTION',q.id));
  if(text(q.answer)&&q.answer!==q.choices[q.correctIndex])out.push(issue('EXPLANATION_KEY_CONTRADICTION',q.id));
  if(!Array.isArray(q.distractorReasons)||q.distractorReasons.length!==q.choices.length||q.choices.some((_,i)=>i!==q.correctIndex&&!text(q.distractorReasons[i])))out.push(issue('DISTRACTOR_REASON_MISSING',q.id));
 }
 return out;
}
// C05: count, lexical near duplicates, and per-distractor misconception tags.
export function C05(items){
 const out=[];
 for(const q of items){
  if(!Array.isArray(q.choices)||q.choices.length<4)out.push(issue('OPTION_COUNT',q.id));
  if(!Array.isArray(q.choices))continue;
  for(let i=0;i<q.choices.length;i++)for(let j=0;j<i;j++)if(text(q.choices[i])&&text(q.choices[j])&&similar(q.choices[i],q.choices[j]))out.push(issue('OPTION_DUPLICATE',q.id+':'+j+'/'+i));
  if(!Array.isArray(q.misconceptions)||q.misconceptions.length!==q.choices.length-1||!q.misconceptions.every(text))out.push(issue('MISCONCEPTION_MISSING',q.id));
 }
 return out;
}
// C06: exact strict >35%, >40%, ties count as longest, catch-all choices.
export function C06(items){
 if(!items.length||!items.every(valid))return [issue('INVALID_ITEMS','set')];
 const m=optionMetrics(items),out=[];
 if(Object.values(m.positionShare).some(v=>v>0.35))out.push(issue('POSITION_SHARE','set'));
 if(m.longestShare>0.4)out.push(issue('LONGEST_SHARE','set'));
 for(const q of items)if(q.choices.some(s=>/all of the above|none of the above|모두 정답|모두 해당|위의 모두|해당 없음/iu.test(s)))out.push(issue('CATCH_ALL',q.id));
 return out;
}
// C07: metadata only, no claim about actual cognitive complexity.
export function C07(items){
 const out=[],higher=['Apply','Analyze','Evaluate','Create'],bloom=['Remember','Understand',...higher];
 for(const q of items){
  if(!bloom.includes(q.bloom))out.push(issue('BLOOM_MISSING',q.id));
  if(!text(q.competency))out.push(issue('COMPETENCY_MISSING',q.id));
 }
 if(!items.length||items.filter(q=>higher.includes(q.bloom)).length/items.length<0.4)out.push(issue('APPLY_SHARE','set'));
 if(!items.length||items.filter(q=>['scenario','log','packet','cli-output'].includes(q.kind)).length/items.length<0.4)out.push(issue('SCENARIO_SHARE','set'));
 return out;
}
// C08: declared term inventory, first occurrence format, duplicate entries in supplied inventory.
// This does not discover undeclared abbreviations.
export function C08({prose,used,glossary}){
 const out=[],names=new Set();
 for(const entry of glossary){
  const n=entry.term.normalize('NFKC').toLowerCase();
  if(names.has(n))out.push(issue('GLOSSARY_DUPLICATE',entry.term));
  names.add(n);
 }
 for(const t of used){
  if(!names.has(t.normalize('NFKC').toLowerCase()))out.push(issue('TERM_UNDEFINED',t));
  if(!/^[A-Z][A-Z0-9/.-]+$/.test(t))continue;
  const pos=prose.indexOf(t);
  if(pos>=0&&!/^\s*\([A-Za-z][A-Za-z0-9 /().-]+,\s*[^)]*[가-힣][^)]*\)/u.test(prose.slice(pos+t.length)))out.push(issue('FIRST_USE_EXPANSION',t));
 }
 return out;
}
// C11: STRUCTURE ONLY. Source truth, complete claim extraction and section accuracy need separate review.
export function C11({claims,ledger}){
 const out=[];
 for(const id of claims){
  const sources=ledger[id];
  if(!Array.isArray(sources)||!sources.length||sources.some(s=>!text(s.title)))out.push(issue('CLAIM_SOURCE_MISSING',id));
  if(Array.isArray(sources)&&sources.some(s=>!text(s.section)))out.push(issue('SOURCE_SECTION_MISSING',id));
 }
 return out;
}
