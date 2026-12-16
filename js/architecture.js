'use strict';

(() => {
  const data = window.academyArchitectureData;
  if (!data) return;
  const {modules,terms,scenarios,refs} = data;
  const course='architecture:concepts', questionScope=course+':questions', termScope='architecture:words';
  const study=window.academyStudy;
  const questionItems=(selected=modules)=>selected.flatMap(m=>m[6].map(([front,back],i)=>({id:m[0]+'-'+i,front,back,category:m[1],quiz:{prompt:front,answer:back,self:true}})));
  const termItems=terms.map(([front,full,back])=>({id:'word:'+front.toLowerCase(),front,full,back,category:'실무 용어'}));
  const status=(scope,id)=>study.state(scope,id);
  // Import legacy progress once; never overwrite newer shared-template ratings.
  try{
    if(localStorage.getItem('academy-architecture-migrated-v2')!=='1'){
      const old=JSON.parse(localStorage.getItem('academy-architecture-v1')||'{}');
      for(const id of old.done||[])if(modules.some(m=>m[0]===id)&&!status(course,'architecture/'+id))study.mark(course,'architecture/'+id,'known');
      for(const [id,value] of Object.entries(old.ratings||{}))if(questionItems().some(q=>q.id===id)&&!status(questionScope,id)&&['yes','help','no'].includes(value))study.mark(questionScope,id,value==='yes'?'known':'review');
      for(const word of old.words||[]){const item=termItems.find(t=>t.front===word);if(item&&!status(termScope,item.id))study.mark(termScope,item.id,'known');}
      localStorage.setItem('academy-architecture-migrated-v2','1');
    }
  }catch{}
  const known=id=>status(course,'architecture/'+id)==='known';
  const termGroups=[
    ['DC','L3','FW','LAG','VLAN','HA','VIP','Patch panel','Convergence'],
    ['LACP','LAG','Po','MLAG','vPC','VLAN','MTU','MAC','CRC','Hash'],
    ['VRRP','VRID','VIP','ARP','MAC','Preemption','Failover'],
    ['ECMP','RIB','FIB','L3','LAG','Po','Hash','Convergence'],
    ['OSPF','IGP','LSA','LSDB','SPF','ABR','ASBR','DR','BDR','MTU','ECMP','Patch panel'],
    ['mVRRP','VRRP','VRID','VIP','VLAN','Preemption','Failover'],
    ['FW','HA','NAT','TCP','Heartbeat','Failover','Failback'],
    ['NAS','SMB','NFS','ARP','MAC','TTL','FIB','TCP','ICMP','NAT'],
    ['SLA','RTO','RPO','Convergence','Failover','Failback','HA','CRC']
  ];
  // Each model is an independent, synthetic example; no operational topology.
  const models=[
    [['물리','A ═ B','Identify physical links.','케이블과 장비를 식별한다.'],['L2','VLAN / LAG','Identify logical links.','논리 링크와 브로드캐스트 범위를 식별한다.'],['L3','Subnet / next hop','Identify the next hop.','서브넷과 다음 홉을 식별한다.'],['서비스','Policy / session','Check the service state.','서비스 상태는 별도로 확인한다.']],
    [['협상','Actor ↔ Partner','Exchange LACP messages.','양단의 집성 가능 여부와 상태를 교환한다.'],['집성','2 × 10Gbps → Po','Group eligible links.','적격 물리 링크를 논리 인터페이스에 묶는다.'],['전달','Flow → hash → member','Select a member for a flow.','흐름의 해시 결과에 따라 멤버를 선택한다.'],['용량','2 → 1 member','Compare remaining capacity.','최소 멤버 조건을 충족하면 집성을 유지할 수 있지만 용량은 줄어든다.']],
    [['주소','192.0.2.1 = VIP','Use the virtual gateway.','호스트는 가상 게이트웨이 주소를 사용한다.'],['정상 역할','A: Active / B: Backup','Elect the active router.','그룹마다 활성 라우터를 선출한다.'],['역할 변화','A → B','Keep the virtual IP address.','적격 대기가 역할을 승계해도 호스트의 VIP 설정은 유지된다.'],['확인','VIP ≠ service state','Verify service separately.','게이트웨이 역할과 종단 서비스는 별도로 평가한다.']],
    [['경로 후보','Cost X=20 / Y=20','Compare route costs.','동등 비용 후보를 비교한다.'],['경로 설치','RIB → FIB','Install eligible next hops.','동등 비용 조건과 장비 정책이 맞는 다음 홉을 설치한다.'],['전달','Flow → X or Y','Select a next hop.','흐름 기반 해시로 다음 홉을 고를 수 있다.'],['링크 선택','Po → member','Select a link member.','선택한 출력이 집성이면 별도의 링크 해시가 동작한다.']],
    [['이웃 탐색','Hello → Neighbor','Discover OSPF neighbors.','Hello로 이웃을 발견한다.'],['상태 교환','LSA → LSDB','Exchange link-state information.','인접성 조건을 충족한 이웃과 링크 상태 정보를 교환한다.'],['계산','LSDB → SPF','Calculate shortest paths.','링크 비용을 바탕으로 최단 경로를 계산한다.'],['설치','SPF → route → FIB','Install usable routes.','경로 선택 및 전달 정보 설치를 구분한다.']],
    [['그룹 X','A Active / B Backup','Assign roles to group X.','독립 그룹 X에서 A가 활성 역할을 수행한다.'],['그룹 Y','A Backup / B Active','Assign roles to group Y.','독립 그룹 Y에서 B가 활성 역할을 수행할 수 있다.'],['제품별 연동','Management group → service groups','Check the vendor feature.','대표 그룹 연동 기능은 제품별 의미와 조건이 다르다.']],
    [['연결','Packet → policy / state','Check policy and state.','상태 기반 방화벽은 정책과 연결 상태를 고려한다.'],['동기화','Active ↔ Standby','Synchronize supported state.','지원되는 설정·세션 상태의 동기화 범위를 확인한다.'],['전환','Role changes','Change the active role.','장비 역할 전환과 네트워크 수렴은 별개다.'],['서비스','New / existing sessions','Verify new and existing sessions.','신규 연결과 기존 연결의 결과를 구분한다.']],
    [['송신','192.0.2.10 → 198.51.100.20','Select the next hop.','원격 목적지로 보내기 위해 다음 홉 MAC을 확인한다.'],['L2 전달','Destination MAC / VLAN','Forward the frame.','순수 L2 전달에서는 IP TTL을 변경하지 않는다.'],['라우팅','FIB → new L2 frame','Forward the IP packet.','NAT가 없으면 종단 IP를 유지하며 TTL을 감소시킨다.'],['목적 서비스','198.51.100.20','Check the application response.','역방향 경로와 실제 서비스 응답을 별도로 평가한다.']],
    [['관측','Fact ≠ hypothesis','Record the observed fact.','관측 사실과 추정 원인을 분리한다.'],['분류','Link / route / service','Identify the affected layer.','격리된 가상 사례의 영향을 계층별로 분류한다.'],['판단','Evidence → conclusion','Compare evidence.','서로 독립적인 근거를 비교해 결론을 제한한다.'],['복구 기준','Service / capacity','Verify service and redundancy.','서비스 정상과 이중화 여유를 구분한다.']]
  ];
  const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
  function link(txt,href){const n=el('a',txt);n.href=href;return n;}
  function button(txt,fn,cls){const n=el('button',txt,cls);n.type='button';n.addEventListener('click',fn);return n;}
  function card(title,...items){const n=el('section',undefined,'dashboard-card');n.append(el('h2',title),...items);return n;}
  function detail(title,body){const n=el('details');n.append(el('summary',title),el('p',body));return n;}
  function list(items){const n=el('ul');n.append(...items.map(t=>el('li',t)));return n;}
  function route(view,unit,mode){return '#view='+view+'&track=architecture'+(unit?'&unit='+unit:'')+(mode?'&mode='+mode:'');}
  const notice=()=>el('p','공개 학습용 독립 가상 예제입니다. 실제 운영망 구성, 장비 위치, 주소, 정책 또는 장애 절차를 재현하지 않습니다. 업무 자료를 이 사이트에 입력하지 마세요.','meta');
  function progress(){
    return card('학습 현황',el('p','개념 '+modules.filter(m=>known(m[0])).length+' / 9 · 이해한 문제 '+study.summarize(questionScope,questionItems()).known+' / 27 · 암기 '+study.summarize(termScope,termItems).known+' / '+terms.length),el('p','기존 학습 템플릿과 같은 브라우저 로컬 기록을 사용합니다.','meta'));
  }
  function outline(){
    const panel=card('학습 과정 · 9회 / 9시간 10분',notice());
    const rows=el('div',undefined,'review-links');
    modules.forEach(m=>rows.append(link(m[0]+' · '+m[1]+' · '+m[2]+'분'+(known(m[0])?' ✓':''),route('topics',m[0]))));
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
    root.append(legend,card('가상 적용 연습',link('단계별 패킷 흐름',route('topics','08','flow')),el('span',' · '),link('장애 판단 시나리오 5개',route('review',null,'scenarios'))),card('DR 복제망 학습 경로',el('p','개념 덩어리 7개를 진단부터 순서대로 배우고, 답 없는 장애 판단 문제 10개로 넘어갑니다.'),link('학습 경로 열기','paths/dr-replication/')));
    return root;
  }
  function pager(m){
    const row=el('div',undefined,'category-menu'),idx=modules.indexOf(m);
    if(idx>0)row.append(link('← 이전 회차',route('topics',modules[idx-1][0])));
    row.append(link('회차 목록',route('topics')));
    if(idx<modules.length-1)row.append(link('다음 회차 →',route('topics',modules[idx+1][0])));
    return row;
  }
  function lesson(m,mode,reviewOnly){
    const root=el('div',undefined,'architecture-lesson');const i=modules.indexOf(m);
    const content=card(m[0]+' · '+m[1],el('p',m[2]+'분 · '+m[3],'meta'));
    const select=el('select');select.setAttribute('aria-label','구성도 학습 토픽');
    for(const row of modules){const o=el('option',row[0]+' · '+row[1]);o.value=row[0];select.append(o);}select.value=m[0];
    select.addEventListener('change',()=>{location.hash=route('topics',select.value);});
    const holder=el('section',undefined,'mastery-panel');content.prepend(select);content.append(holder);
    const relevant=termItems.filter(t=>termGroups[i].includes(t.front));
    const rows=models[i],pages=m[4].concat([['가상 적용 목표',m[5].join('\n')]]);
    const widget=window.academyMastery.mount(holder,{id:'architecture',slot:m[0],title:m[1],quizItems:questionItems([m]),custom:{track:'architecture',rows,pages,labs:m[5],terms:relevant,termScope,concept:{title:m[1],question:m[6][0][0],summary:m[4][0][1],structure:rows.map(x=>x[0]).join(' → '),answer:m[6][0][1],limit:'실제 제품과 구성에 따라 조건이 달라집니다.',use:m[3]}}});
    if(mode==='quiz')widget.openQuiz(reviewOnly,false);else if(mode==='flow')widget.openTab(1);else if(mode==='cards')widget.openTab(7);else if(mode==='shorts')widget.openTab(4);else if(mode==='glossary')widget.openTab(6);else if(mode==='lab')widget.openTab(5);
    root.append(content,pager(m));return root;
  }
  function words(){
    const root=el('div');study.mount(root,{scope:termScope,items:termItems,title:'구성도 학습',accent:'실무 영어 단어장',description:'약어와 풀네임, 한국어 뜻을 익히세요.',kind:'words'});return root;
  }
  function quiz(m,wrongOnly=false){
    const root=el('div');study.mount(root,{scope:questionScope,items:questionItems(m?[m]:modules),title:'구성도 학습',accent:'회상 퀴즈 & 카드',description:'한 문제씩 풀고 근거를 확인합니다.',kind:'concept',initialTab:'quiz',initialFilter:wrongOnly?'review':'all',onAttempt:(item,ok,unsure)=>{study.mark(questionScope,item.id,ok&&!unsure?'known':'review');if(!ok||unsure)study.mark(course,'architecture/'+item.id.split('-')[0],'review');}});return root;
  }
  function review(){
    const root=el('div');root.append(progress(),card('회상 및 재풀이',link('전체 27문항',route('review',null,'quiz')),el('span',' · '),link('오답·해설 도움 문항만',route('review',null,'wrong')),el('span',' · '),link('가상 장애 판단 5개',route('review',null,'scenarios'))));
    const panel=card('역량 점검',el('p','각 회차에서 설명할 수 있는지 직접 확인합니다. 완료 여부는 자기평가입니다.'));
    for(const m of modules)panel.append(detail(m[0]+' · '+m[1]+(known(m[0])?' · 완료':''),m[3]+' '+m[5].join(' ')));
    const exportButton=button('학습 기록 JSON 내보내기',()=>{
      const blob=new Blob([JSON.stringify({course:'architecture',done:modules.filter(m=>known(m[0])).map(m=>m[0]),ratings:Object.fromEntries(questionItems().map(q=>[q.id,status(questionScope,q.id)])),words:termItems.filter(t=>status(termScope,t.id)==='known').map(t=>t.front)},null,2)],{type:'application/json'});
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
      if(view==='topics')return m?lesson(m,mode,params.get('review')==='1'):outline();
      if(view==='english')return words();
      if(view==='review')return mode==='quiz'?quiz():mode==='wrong'?quiz(null,true):mode==='scenarios'?scenarioList():review();
      if(view==='evidence')return evidence();
      return overview();
    }
  };
})();
