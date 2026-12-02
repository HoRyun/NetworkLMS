'use strict';

(() => {
  const data = window.academyArchitectureData;
  if (!data) return;
  const {modules,terms,scenarios,refs} = data;
  const key = 'academy-architecture-v1';
  const initial = () => ({done:[], ratings:{}, words:[]});
  let state = initial(), storageOK = true;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && Array.isArray(saved.done) && Array.isArray(saved.words) && saved.ratings && typeof saved.ratings === 'object') {
      state = {done:saved.done.filter(x=>modules.some(m=>m[0]===x)),ratings:saved.ratings,words:saved.words.filter(x=>terms.some(t=>t[0]===x))};
    }
  } catch {storageOK=false;}
  function save(){try{localStorage.setItem(key, JSON.stringify(state));}catch{storageOK=false;}}
  const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
  function link(txt,href){const n=el('a',txt);n.href=href;return n;}
  function button(txt,fn,cls){const n=el('button',txt,cls);n.type='button';n.addEventListener('click',fn);return n;}
  function card(title,...items){const n=el('section',undefined,'dashboard-card');n.append(el('h2',title),...items);return n;}
  function detail(title,body){const n=el('details');n.append(el('summary',title),el('p',body));return n;}
  function list(items){const n=el('ul');n.append(...items.map(t=>el('li',t)));return n;}
  function route(view,unit,mode){return '#view='+view+'&track=architecture'+(unit?'&unit='+unit:'')+(mode?'&mode='+mode:'');}
  const notice=()=>el('p','공개 학습용 독립 가상 예제입니다. 실제 운영망 구성, 장비 위치, 주소, 정책 또는 장애 절차를 재현하지 않습니다. 업무 자료를 이 사이트에 입력하지 마세요.','meta');
  const ratingLabel={yes:'스스로 맞힘',help:'해설 도움',no:'아직 어려움'};
  function progress(){
    const rated=modules.flatMap(m=>m[6].map((_,i)=>state.ratings[m[0]+'-'+i]));
    return card('학습 현황',el('p','개념 '+new Set(state.done).size+' / 9 · 스스로 맞힘 '+rated.filter(x=>x==='yes').length+' / 27 · 암기 '+new Set(state.words).size+' / '+terms.length),
      el('p',storageOK?'진도는 이 브라우저에만 저장됩니다.':'브라우저 저장소 접근 불가: 이번 접속 중에만 유지됩니다.','meta'));
  }
  function outline(){
    const panel=card('학습 과정 · 9회 / 9시간 10분',notice());
    const rows=el('div',undefined,'review-links');
    modules.forEach(m=>rows.append(link(m[0]+' · '+m[1]+' · '+m[2]+'분'+(state.done.includes(m[0])?' ✓':''),route('topics',m[0]))));
    panel.append(rows);
    return panel;
  }
  function overview(){
    const root=el('div');root.append(progress(),outline());
    const legend=card('구성도를 읽는 네 관점',el('p','아래 네 예제는 서로 독립적인 논리 모형입니다. 하나의 실제 장비 배치나 네트워크 경로를 나타내지 않습니다.'));
    for(const [title,model,desc] of [
      ['링크 집성','장비 A ══ 장비 B','두 멤버를 하나의 LAG로 표현하는 가상 예시.'],
      ['가상 게이트웨이','호스트 → VIP (라우터 A / B)','하나의 논리 주소와 역할 전환.'],
      ['경로 분산','라우터 → 경로 X 또는 경로 Y','같은 비용의 다음 홉 중 선택.'],
      ['서비스 가용성','활성 노드 ↔ 대기 노드','상태 동기화와 역할 전환의 개념.']
    ])legend.append(el('h3',title),el('p',model,'architecture-model'),el('p',desc));
    root.append(legend,card('가상 적용 연습',link('단계별 패킷 흐름',route('topics','08','flow')),el('span',' · '),link('장애 판단 시나리오 5개',route('review',null,'scenarios'))));
    return root;
  }
  function pager(m){
    const row=el('div',undefined,'category-menu'),idx=modules.indexOf(m);
    if(idx>0)row.append(link('← 이전 회차',route('topics',modules[idx-1][0])));
    row.append(link('회차 목록',route('topics')));
    if(idx<modules.length-1)row.append(link('다음 회차 →',route('topics',modules[idx+1][0])));
    return row;
  }
  function lesson(m){
    const root=el('div');root.append(pager(m));
    const content=card(m[0]+' · '+m[1],el('p',m[2]+'분 · '+m[3],'meta'),notice());
    m[4].forEach(([title,body])=>content.append(el('h3',title),el('p',body)));
    content.append(el('h3','격리된 가상 환경에서 확인'),list(m[5]));
    const toggle=button(state.done.includes(m[0])?'완료 취소':'개념 학습 완료',()=>{
      state.done=state.done.includes(m[0])?state.done.filter(x=>x!==m[0]):[...state.done,m[0]];
      save();toggle.textContent=state.done.includes(m[0])?'완료 취소':'개념 학습 완료';
    },'primary');content.append(toggle);
    const actions=el('div',undefined,'review-links');
    actions.append(link('회상 퀴즈 3문항 →',route('topics',m[0],'quiz')));
    if(m[0]==='08')actions.append(link('단계별 패킷 흐름 →',route('topics',m[0],'flow')));
    if(m[0]==='09')actions.append(link('가상 장애 판단 5개 →',route('review',null,'scenarios')));
    root.append(content,card('적용과 회상',actions),pager(m));return root;
  }
  function swipe(n,move){
    let start=null;
    n.addEventListener('touchstart',e=>{if(e.touches.length===1)start=[e.touches[0].clientX,e.touches[0].clientY];else start=null;},{passive:true});
    n.addEventListener('touchcancel',()=>{start=null;},{passive:true});
    n.addEventListener('touchend',e=>{if(!start||!e.changedTouches.length)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];start=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4)move(dx<0?1:-1);},{passive:true});
  }
  function quiz(m,wrongOnly=false){
    const items=(m?[m]:modules).flatMap(x=>x[6].map(([q,a],i)=>({id:x[0]+'-'+i,title:x[1],q,a}))).filter(q=>!wrongOnly||['help','no'].includes(state.ratings[q.id]));
    const root=el('div');
    if(m)root.append(link('← 개념으로 돌아가기',route('topics',m[0])));
    if(!items.length){root.append(card('복습할 문항이 없습니다',el('p','먼저 회상 퀴즈에서 자기평가를 기록하세요.')));return root;}
    const panel=card(wrongOnly?'오답·복습 카드':'회상 퀴즈');root.append(panel);
    let idx=0,reveal=false;
    function move(d){const next=idx+d;if(next<0||next>=items.length)return;idx=next;reveal=false;draw();}
    function draw(){
      const x=items[idx], body=el('div',undefined,'architecture-flashcard');
      body.append(el('p',(idx+1)+' / '+items.length+' · '+x.title,'meta'),el('h3',x.q));
      if(reveal){
        body.append(el('p',x.a),el('p','내 평가: '+(ratingLabel[state.ratings[x.id]]||'미평가'),'meta'));
        const ratings=el('div',undefined,'choices');
        for(const [k,v] of Object.entries(ratingLabel))ratings.append(button(v,()=>{state.ratings[x.id]=k;save();draw();},state.ratings[x.id]===k?'primary':''));
        body.append(ratings);
      }else body.append(button('정답 확인',()=>{reveal=true;draw();},'primary'));
      const controls=el('div',undefined,'choices'),prev=button('← 이전',()=>move(-1)),next=button('다음 →',()=>move(1));
      prev.disabled=idx===0;next.disabled=idx===items.length-1;controls.append(prev,next);
      panel.replaceChildren(el('h2',wrongOnly?'오답·복습':'회상 퀴즈'),body,controls,el('p','왼쪽으로 밀면 다음, 오른쪽으로 밀면 이전 · 자기평가','meta'));
      swipe(body,move);
    }
    draw();return root;
  }
  function words(){
    const root=el('div'),panel=card('실무 영어 단어장 · '+terms.length+'개');root.append(panel);
    const input=el('input',undefined,'vocab-search');input.type='search';input.placeholder='약어, 풀네임 또는 뜻 검색';input.setAttribute('aria-label','단어 검색');
    const display=el('div');panel.append(input,display);let filtered=terms,idx=0,reveal=false;
    function move(d){if(idx+d<0||idx+d>=filtered.length)return;idx+=d;reveal=false;draw();}
    function draw(){
      display.replaceChildren();
      if(!filtered.length){display.append(el('p','검색 결과 없음'));return;}
      const t=filtered[idx],body=el('div',undefined,'architecture-flashcard');
      body.append(el('p',(idx+1)+' / '+filtered.length+' · 암기 '+new Set(state.words).size+' / '+terms.length,'meta'),el('h3',t[0]));
      if(reveal){
        body.append(el('p',t[1]),el('p',t[2]),button(state.words.includes(t[0])?'암기 취소':'암기 완료',()=>{
          state.words=state.words.includes(t[0])?state.words.filter(x=>x!==t[0]):[...state.words,t[0]];save();draw();
        },'primary'));
      }else body.append(button('풀네임과 뜻 확인',()=>{reveal=true;draw();},'primary'));
      const controls=el('div',undefined,'choices'),prev=button('← 이전',()=>move(-1)),next=button('다음 →',()=>move(1));
      prev.disabled=idx===0;next.disabled=idx===filtered.length-1;controls.append(prev,next);
      display.append(body,controls);swipe(body,move);
    }
    input.addEventListener('input',()=>{filtered=terms.filter(t=>t.join(' ').toLowerCase().includes(input.value.trim().toLowerCase()));idx=0;reveal=false;draw();});
    draw();return root;
  }
  function flow(){
    const root=el('div');root.append(link('← 개념으로 돌아가기',route('topics','08')));
    const panel=card('문서용 주소로 패킷 흐름 읽기');root.append(panel);
    const steps=[
      ['송신 호스트','192.0.2.10 → 198.51.100.20','원격 목적지를 판단하고 다음 홉 MAC을 ARP로 확인한다.'],
      ['L2 링크','종단 IP 유지','링크 전달에 맞는 L2 프레임을 사용한다. 순수 L2 전달에서는 TTL이 유지된다.'],
      ['가상 라우터','FIB 목적지 조회','IPv4 TTL을 감소시키고 다음 링크에 맞는 L2 프레임을 만든다.'],
      ['목적 서비스','198.51.100.20 도착','서비스가 응답하며 역방향 경로는 별도로 결정된다.']
    ];let i=0;
    function draw(){
      const [title,address,body]=steps[i],model=el('div',undefined,'architecture-flashcard');model.append(el('p','STEP '+(i+1)+' / '+steps.length,'meta'),el('h3',title),el('p',address,'architecture-model'),el('p',body));
      const controls=el('div',undefined,'choices'),prev=button('← 이전',()=>{i--;draw();}),next=button('다음 →',()=>{i++;draw();},'primary');prev.disabled=i===0;next.disabled=i===steps.length-1;controls.append(prev,next);
      panel.replaceChildren(el('h2','패킷 흐름 · 독립 가상 예제'),notice(),model,controls);
      swipe(model,d=>{if(i+d>=0&&i+d<steps.length){i+=d;draw();}});
    }draw();return root;
  }
  function review(){
    const root=el('div');root.append(progress(),card('회상 및 재풀이',link('전체 27문항',route('review',null,'quiz')),el('span',' · '),link('오답·해설 도움 문항만',route('review',null,'wrong')),el('span',' · '),link('가상 장애 판단 5개',route('review',null,'scenarios'))));
    const panel=card('역량 점검',el('p','각 회차에서 설명할 수 있는지 직접 확인합니다. 완료 여부는 자기평가입니다.'));
    for(const m of modules)panel.append(detail(m[0]+' · '+m[1]+(state.done.includes(m[0])?' · 완료':''),m[3]+' '+m[5].join(' ')));
    const exportButton=button('학습 기록 JSON 내보내기',()=>{
      const blob=new Blob([JSON.stringify({course:'architecture',...state},null,2)],{type:'application/json'});
      const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='architecture-study.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    });panel.append(exportButton);root.append(panel);return root;
  }
  function scenarioList(){
    const panel=card('가상 장애 판단 · 5개',notice(),el('p','각 독립 가상 사례에서 상태 변화와 서비스 정상 판단의 차이를 먼저 설명한 뒤 해설을 여세요.'));
    scenarios.forEach(([name,question,answer],i)=>{panel.append(el('h3',(i+1)+'. '+name),el('p',question),detail('판단 근거 확인',answer));});return panel;
  }
  function evidence(){
    const panel=card('표준과 벤더 공식 참고 자료',el('p','공개 표준과 제품 설명입니다. 제품별 동작은 해당 모델·버전의 공식 문서를 확인하세요.'));
    const l=el('ul');for(const [label,url] of refs){const item=el('li'),a=link(label,url);a.target='_blank';a.rel='noopener noreferrer';item.append(a);l.append(item);}panel.append(l);return panel;
  }
  window.academyArchitecture={
    render(view,params){
      const m=modules.find(x=>x[0]===params.get('unit')),mode=params.get('mode');
      if(view==='topics')return m?(mode==='quiz'?quiz(m):mode==='flow'&&m[0]==='08'?flow():lesson(m)):outline();
      if(view==='english')return words();
      if(view==='review')return mode==='quiz'?quiz():mode==='wrong'?quiz(null,true):mode==='scenarios'?scenarioList():review();
      if(view==='evidence')return evidence();
      return overview();
    }
  };
})();
