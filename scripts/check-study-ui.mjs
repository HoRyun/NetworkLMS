import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
class E {
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.events={};this.dataset={};this.style={};this.value='';this.textContent='';this.hidden=false;this.disabled=false;this.className='';this.classList={add:(...v)=>{this.className=[...new Set([...this.className.split(' ').filter(Boolean),...v])].join(' ');},remove:(...v)=>{this.className=this.className.split(' ').filter(x=>!v.includes(x)).join(' ');}};}
  append(...a){this.children.push(...a);} replaceChildren(...a){this.children=a;}
  setAttribute(k,v){this.attrs[k]=String(v);} removeAttribute(k){delete this.attrs[k];}
  addEventListener(k,v){this.events[k]=v;} click(){if(!this.disabled){this.events.click?.({target:this});this.onclick?.();}}
  focus(){} scrollIntoView(){}
}
const records=new Map(),window={localStorage:{getItem:k=>records.get(k),setItem:(k,v)=>records.set(k,v)}};
const document={createElement:t=>new E(t),createTextNode:t=>{const e=new E('#text');e.textContent=t;return e;},getElementById:()=>new E('div')};
const context={window,document,globalThis:window};
const paths=['data/week-01.js','data/week-01-commute.js','data/week-01-assessment.js','data/evidence.js','data/into-week-01.js','data/week-01-english.js','data/certification.js','js/network-quiz.js','js/quality.js','js/study-content.js','js/study-ui.js','js/concept-mastery.js'];
const load=p=>runInNewContext(readFileSync(new URL('../'+p,import.meta.url),'utf8'),context);
for(const p of paths)load(p);
const flat=x=>[x,...(x.children||[]).flatMap(flat)],find=(r,t)=>flat(r).find(x=>x.textContent===t),cls=(r,c)=>flat(r).find(x=>x.className?.split(' ').includes(c));
const C=window.academyStudyContent,S=window.academyStudy;
let sessions=0,questions=0;
for(const track of ['network','certification']){
 const items=C.overviewItems(track);assert.equal(items.length,track==='network'?12:6);
 for(const item of items){
  const q=item.questions,req=q.filter(x=>x.required);assert.equal(new Set(q.map(x=>x.id)).size,q.length);assert(req.length);for(const x of q){assert(x.front&&x.back&&x.detail);if(x.quiz.choices)assert.equal(x.quiz.choices[x.quiz.correctIndex],x.quiz.answer);}
  sessions++;questions+=q.length;const root=new E('section');let grade=null;
  S.mount(root,{scope:C.questionScope(track),items:q,title:'test',accent:'test',description:'test',kind:'concept',requiredIds:req.map(x=>x.id),onComplete:x=>grade=x});
  const flip=cls(root,'su-flip');assert.equal(flip.attrs['aria-pressed'],'false');flip.click();assert.equal(flip.attrs['aria-pressed'],'true');find(root,'↺ 다시 보기').click();assert.equal(S.state(C.questionScope(track),q[0].id),'review');
  find(root,'✧ 회상 퀴즈').click();
  for(const x of q){const opts=flat(root).filter(y=>y.className?.split(' ').includes('su-choice'));if(opts.length){opts.find(y=>y.dataset.correct==='yes').click();}else{cls(root,'su-input').value=x.quiz.answer;find(root,x.quiz.self?'모범 답 확인':'정답 확인').click();if(x.quiz.self)find(root,'스스로 맞힘').click();}assert(find(root,'✓ 정답입니다'),x.id);const next=find(root,'다음 문제 →')||find(root,'결과 보기');assert(next&&!next.disabled);next.click();}
  assert.equal(grade.length,req.length);
  if(track==='network'){const [id,slot]=item.id.split('/');const original=window.academyNetworkQuiz.lesson(id,slot,window.academyWeek.lessons,window.academyCommute).questions;assert.equal(window.academyNetworkQuiz.grade(original,grade).score,100);}
  else assert(grade.every((x,i)=>S.normalize(x)===S.normalize(req[i].back)));
 }
 for(const [kind,list] of [['words',C.words(track)],['passages',C.passages(track)]]){
  assert(list.length);assert.equal(new Set(list.map(x=>x.id)).size,list.length);
  const r=new E('section');S.mount(r,{scope:track+':'+kind,items:list,title:'English',accent:kind,description:'test',kind});cls(r,'su-flip').click();find(r,kind==='words'?'✓ 외웠어요':'✓ 해석했어요').click();assert.equal(S.state(track+':'+kind,list[0].id),'known');find(r,'✧ 미니 퀴즈').click();flat(r).find(x=>x.className?.split(' ').includes('su-choice')&&x.dataset.correct==='no').click();assert(find(r,'↺ 다시 복습해 보세요'));assert.equal(S.state(track+':'+kind,list[0].id),'review');
 }
 const overview=new E('div');S.mark(C.courseScope(track),items[0].id,'known');S.overview(overview,{scope:C.courseScope(track),items,questionItems:items.flatMap(x=>x.questions),title:'test',accent:'test',description:'test'});assert(find(overview,'복습 필요 문제 바로 풀기'));assert(flat(overview).some(e=>e.href?.includes('&mode=quiz&review=1')));
}
assert.equal(sessions,18);assert(questions>105);
const first=C.words('network')[0];load('js/study-ui.js');assert.equal(window.academyStudy.state('network:words',first.id),'review');
// Mobile shared glossary must flip in both directions without changing the stored ID.
const wordsRoot=new E('section'),wordItems=C.words('network');
S.mount(wordsRoot,{scope:'network:words',items:wordItems,title:'Glossary',accent:'',description:'',kind:'words',compact:true});
assert.equal(cls(wordsRoot,'su-term').textContent,wordItems[0].front);
find(wordsRoot,'한국어 → 영어').click();
assert.equal(cls(wordsRoot,'su-term').textContent,wordItems[0].back);
cls(wordsRoot,'su-flip').click();assert.equal(cls(wordsRoot,'su-flip').attrs['aria-pressed'],'true');
assert.equal(cls(wordsRoot,'su-answer').textContent,wordItems[0].front);
find(wordsRoot,'영어 → 한국어').click();assert.equal(cls(wordsRoot,'su-term').textContent,wordItems[0].front);
const cleanOverview=new E('div');
S.overview(cleanOverview,{scope:'mobile-test',items:C.overviewItems('network'),title:'test',accent:'',description:''});
assert(!find(cleanOverview,'복습 필요 문제 0개'));
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');assert(html.includes('js/study-ui.js')&&html.includes('js/study-content.js'));
for(const id of ['topic-select','glossary-sheet','ai-sheet','record-sheet','lesson-parking','topic-prev','topic-next'])assert(html.includes('id="'+id+'"'),id);
assert(!html.includes('2026.11.30–12.06'));
assert(!html.includes('기존 핵심 개념 · 보충 요약'));
console.log('Study UI: '+sessions+' sessions, '+questions+' questions; flip, immediate feedback, legacy score, progress, review links and persistence passed');
