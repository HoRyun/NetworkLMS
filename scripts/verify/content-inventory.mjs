// Deterministic extraction; candidates require reviewer classification, not guessed meanings.
const norm=s=>s.normalize('NFKC').trim().toLowerCase();
const strings=(v,p,out)=>{if(typeof v==='string')out.push({path:p,text:v});else if(Array.isArray(v))v.forEach((x,i)=>strings(x,p+'/'+i,out));else if(v&&typeof v==='object')for(const [k,x] of Object.entries(v))strings(x,p+'/'+k,out);};
export function lessonSurfaces(w,item,lesson){
 const out=[],[id,slot]=item.id.split('/'),session=w.academyCommute.sessions[id]?.[slot],concept=w.academyIntoWeek01[item.id];
 if(concept)for(const [k,v] of Object.entries(concept))if(k!=='sources')strings(v,'concept/'+k,out);
 if(session)strings(session,'commute',out);else strings(w.academyWeek.lessons.find(x=>x[0]===id),'base',out);
 strings(lesson?.questions??[],'graded',out);strings(item.questions,'recall',out);
 return out;
}
export function abbreviationInventory(surfaces,glossary){
 const terms=new Set(glossary.flatMap(x=>[x.front,...x.front.split(/\s+\/\s+/)]).map(norm)),found=new Map();
 // ASCII token boundaries allow Korean suffixes; don't match IP inside IPv4, or TCP inside TCP/IP.
 const regex=/(?<![A-Za-z0-9_./-])(?:IPv[46]|[A-Z][A-Z0-9]{1,}(?:[/-][A-Z][A-Z0-9]{1,})*)(?![A-Za-z0-9_/-])/g;
 for(const s of surfaces)for(const m of s.text.matchAll(regex)){
  const k=m[0],key=norm(k);if(found.has(key)){found.get(key).occurrences++;continue;}
  const after=s.text.slice(m.index+k.length);
  const expanded=/^\s*\([A-Za-z][A-Za-z0-9 /().-]+,\s*[^)]*[가-힣][^)]*\)/u.test(after);
  found.set(key,{term:k,firstSurface:s.path,occurrences:1,inGlossary:terms.has(key),inlineExpansion:expanded});
 }
 return [...found.values()].sort((a,b)=>a.term.localeCompare(b.term));
}
export function redactSourceUrls(text){return text.replace(/https?:\/\/[^\s"'<>]+/g,'[source URL]');}
export function sensitiveInventory(surfaces,screen){
 return surfaces.flatMap(s=>screen({prose:redactSourceUrls(s.text)}).map(x=>({path:s.path,code:x.code})));
}
