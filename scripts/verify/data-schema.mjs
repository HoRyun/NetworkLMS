// Explicit contracts for existing seven learner data modules; no content generation.
const str={type:'string',minLength:1},integer={type:'integer'},list=(items,min=1)=>({type:'array',items,minItems:min}),tuple=(...items)=>({type:'array',minItems:items.length,maxItems:items.length,prefixItems:items,items:false});
const obj=(properties,optional=[])=>({type:'object',properties,required:Object.keys(properties).filter(k=>!optional.includes(k)),additionalProperties:false});
const map=values=>({type:'object',minProperties:1,additionalProperties:values});
const pair=tuple(str,str),triple=tuple(str,str,str);
const question=tuple(str,str,str,list(str,2),{type:'integer',minimum:0},str);
const commuteQuiz=tuple(str,str,str,{type:'integer',minimum:0},str);
const commuteSession=obj({title:str,objective:str,vocabulary:list(str),notes:list(pair),example:tuple(str,str,str,str),drills:list(pair),quiz:list(commuteQuiz)});
const englishCase=obj({title:str,question:str,translation:str,intent:str,answer:str});
const concept=obj({...Object.fromEntries(['title','summary','why','structure','example','boundary','use','second','misconception','definition','limit','english','question','answer','englishKo','referenceNote'].map(k=>[k,str])),sources:list(str),terms:list(triple),examEnglish:obj({question:str,translation:str,intent:str,answer:str})});
export const schemas={
 academyWeek:obj({terms:map(pair),lessons:list(tuple(str,str,str,str,str,list(str),str,list(str),list(question)))}),
 academyCommute:obj({terms:map(pair),sessions:map(obj({am:commuteSession,pm:commuteSession}))}),
 academyIntoWeek01:map(concept),
 academyEnglish:obj({vocabulary:obj({core:list(triple),phrases:list(pair),general:list(pair)}),english:obj({verbs:list(triple),clues:list(pair),cases:list(englishCase)})}),
 academyCertification:obj({exam:obj({plan:str,standard:str,registration:str,date:str}),weeks:list(triple),finalReview:str,terms:list(triple),sessions:list(obj({id:str,date:str,minutes:{type:'integer',minimum:1},title:str,notes:list(pair),example:triple,drill:str,questions:list(triple)},['example']))}),
 academyEvidence:obj({checkedOn:str,sources:map(triple),lessonSources:obj({network:map(list(str)),certification:map(list(str))}),cases:obj({network:list(tuple(str,str,list(str),list(str))),certification:list(tuple(str,str,list(str),list(str)))}),exam:obj({network:list(str),certification:list(str)})}),
 academyArchitectureData:obj({modules:list(tuple(str,str,{type:'integer',minimum:1},str,list(pair),list(str),list(pair))),terms:list(triple),scenarios:list(triple),refs:list(pair)})
};
export function semanticSchema(w){
 const out=[],check=(ok,path)=>{if(!ok)out.push(path);},unique=(a,path)=>check(new Set(a).size===a.length,path);
 const W=w.academyWeek,D=w.academyCommute,E=w.academyEvidence,C=w.academyCertification,A=w.academyArchitectureData;
 unique(W.lessons.map(r=>r[0]),'academyWeek/duplicate lesson');
 unique(W.lessons.flatMap(r=>r[8].map(q=>q[0])),'academyWeek/duplicate question');
 for(const r of W.lessons)for(const q of r[8])check(q[4]<q[3].length,'academyWeek/'+q[0]+'/key');
 for(const [id,slots] of Object.entries(D.sessions)){
  check(W.lessons.some(r=>r[0]===id),'academyCommute/'+id+'/missing lesson');
  for(const [slot,s] of Object.entries(slots))for(const [i,q] of s.quiz.entries()){const options=q[2].split('|');check(options.length>=2&&options.every(v=>v.trim())&&q[3]<options.length,'academyCommute/'+id+'/'+slot+'/'+i+'/options');}
 }
 unique(C.sessions.map(r=>r.id),'academyCertification/duplicate session');
 unique(A.modules.map(r=>r[0]),'academyArchitectureData/duplicate module');
 for(const [track,rows] of Object.entries(E.lessonSources))for(const [id,refs] of Object.entries(rows)){
  check(track==='network'?W.lessons.some(r=>r[0]===id):C.sessions.some(r=>r.id===id),'academyEvidence/'+track+'/'+id+'/lesson');
  for(const ref of refs)check(Object.hasOwn(E.sources,ref),'academyEvidence/'+track+'/'+id+'/source/'+ref);
 }
 for(const [track,refs] of Object.entries(E.exam))for(const ref of refs)check(Object.hasOwn(E.sources,ref),'academyEvidence/exam/'+track+'/'+ref);
 return out;
}
