'use strict';
// Public synthetic examples. English is STE-inspired, not certified STE.
(() => {
  const scenarios = {
  "w01-d01/am": [
    [
      "응용 · HTTPS",
      "웹 요청",
      "Prepare the web request.",
      "웹 요청을 준비한다."
    ],
    [
      "전송 · TCP",
      "목적지 포트 443",
      "Put destination port 443 in the TCP header.",
      "TCP 헤더에 목적지 포트 443을 기록한다."
    ],
    [
      "인터넷 · IPv4",
      "198.51.100.20",
      "Put the server IP address in the IPv4 header.",
      "서버 IP를 IPv4 헤더에 기록한다."
    ],
    [
      "링크 · Ethernet",
      "다음 홉 MAC",
      "Use the MAC address of the next hop in the frame.",
      "프레임에는 다음 홉 MAC을 사용한다."
    ]
  ],
  "w01-d01/pm": [
    [
      "호스트 A",
      "192.0.2.10/24",
      "Compare the destination IP address with the local subnet.",
      "목적지가 로컬 서브넷에 속하는지 판단한다."
    ],
    [
      "로컬 목적지",
      "192.0.2.20",
      "If the destination is on the local link, use its MAC address.",
      "로컬 링크 목적지이면 그 호스트의 MAC을 사용한다."
    ],
    [
      "원격 목적지",
      "198.51.100.20",
      "If the destination is remote, select the next hop from the routing table.",
      "원격이면 경로 테이블에서 다음 홉을 선택한다."
    ],
    [
      "ARP / 첫 프레임",
      "192.0.2.1 → 게이트웨이 MAC",
      "If the next-hop MAC address is unknown, send an ARP request on the local link.",
      "다음 홉 MAC을 모르면 로컬 링크에 ARP 요청을 보낸다. 목적지 IP는 서버 주소로 유지된다."
    ]
  ],
  "w01-d02/am": [
    [
      "Ethernet",
      "EtherType 0x0800",
      "Read the EtherType to identify the IPv4 packet.",
      "EtherType으로 내부 IPv4 패킷을 식별한다."
    ],
    [
      "IPv4",
      "Protocol 6 / 17 / 1",
      "Read the Protocol field to identify the next header.",
      "Protocol 필드로 다음 헤더를 식별한다."
    ],
    [
      "TCP / UDP",
      "포트 번호",
      "Read the port numbers in the TCP or UDP header.",
      "TCP 또는 UDP 헤더에서 포트 번호를 읽는다."
    ],
    [
      "ICMP",
      "Type 8 또는 0",
      "Read the ICMP Type field. ICMP Echo has no TCP or UDP ports.",
      "ICMP 타입을 읽는다. Echo 메시지에는 TCP/UDP 포트가 없다."
    ]
  ],
  "w01-d02/pm": [
    [
      "라우터 입구",
      "목적지 MAC: 라우터 / TTL 64",
      "Read the IPv4 destination address in the incoming packet.",
      "들어온 패킷의 목적지 IPv4를 읽는다."
    ],
    [
      "경로 결정",
      "목적지 IP: 198.51.100.20",
      "Select the outgoing interface from the routing table.",
      "라우팅 테이블로 출력 인터페이스를 선택한다."
    ],
    [
      "IPv4 전달",
      "TTL 64 → 63",
      "Decrease the TTL before you forward the packet.",
      "이 예제의 라우터는 전달 시 TTL을 1 감소시킨다."
    ],
    [
      "라우터 출구",
      "목적지 MAC: 서버 / TTL 63",
      "Make a new Ethernet frame for the outgoing link.",
      "출구 링크용 프레임을 새로 만든다. NAT가 없으면 목적지 IP는 유지된다."
    ]
  ],
  "w01-d03/am": [
    [
      "유니캐스트",
      "개별 MAC",
      "Send the frame to one destination address.",
      "개별 목적지 MAC을 사용한다."
    ],
    [
      "브로드캐스트",
      "ff:ff:ff:ff:ff:ff",
      "Send the broadcast frame within the local broadcast domain.",
      "로컬 브로드캐스트 도메인에 전송한다."
    ],
    [
      "멀티캐스트",
      "그룹 주소",
      "Send the packet to a multicast group address.",
      "그룹 주소로 패킷을 전송한다. 실제 복제는 장비 설정에 따른다."
    ],
    [
      "ARP 요청 / 응답",
      "브로드캐스트 / 보통 유니캐스트",
      "Send the request on the local link. The target usually sends a unicast reply.",
      "일반적 ARP 요청은 브로드캐스트, 대상의 응답은 보통 유니캐스트이다."
    ]
  ],
  "w01-d03/pm": [
    [
      "A → 스위치",
      "출발지 MAC A",
      "Learn the source MAC address on the input port.",
      "스위치는 수신 포트와 출발지 MAC을 연결한다."
    ],
    [
      "목적지 조회",
      "B MAC 미학습",
      "If the destination MAC is unknown, flood the frame on eligible ports in the VLAN.",
      "미학습 유니캐스트는 같은 VLAN의 적절한 전달 포트로 복제될 수 있다."
    ],
    [
      "B → 스위치",
      "출발지 MAC B",
      "Learn the MAC address of B from its reply.",
      "B의 응답을 통해 B의 MAC을 학습한다."
    ],
    [
      "A → B 재전송",
      "B 포트",
      "If the table has a valid entry for B, use the corresponding forwarding port.",
      "B의 유효한 MAC 항목이 있으면 해당 포트로 전달한다."
    ]
  ],
  "w01-d04/am": [
    [
      "PC",
      "가상 웹 요청",
      "Send a packet to the server.",
      "서버로 향하는 패킷을 전송한다."
    ],
    [
      "스위치",
      "MAC / VLAN",
      "Use the destination MAC address and VLAN to select the forwarding port.",
      "목적지 MAC과 VLAN으로 전달 포트를 선택한다."
    ],
    [
      "라우터",
      "목적지 IP / 경로",
      "Select the most specific matching route.",
      "목적지 IP에 가장 구체적으로 일치하는 경로를 선택한다."
    ],
    [
      "상태 기반 방화벽",
      "정책 / 연결 상태",
      "Check the packet against the policy and connection state.",
      "정책과 연결 상태를 확인한다. 허용 여부와 경로 선택은 별개다."
    ]
  ],
  "w01-d04/pm": [
    [
      "관측 1",
      "ICMP Echo 성공",
      "Record the successful ICMP test.",
      "ICMP 왕복 도달성을 기록한다."
    ],
    [
      "관측 2",
      "TCP 443 실패",
      "Test the TCP connection separately.",
      "TCP 443 연결을 별도로 시험한다."
    ],
    [
      "경계 관측",
      "입구 / 출구 / 로그",
      "Compare the packet at two observation points.",
      "동일 트래픽의 두 관측 지점을 비교한다."
    ],
    [
      "결론",
      "가설 / 다음 확인",
      "Use the evidence to select the next test.",
      "증거로 다음 점검을 선택한다. 단일 관측으로 원인을 확정하지 않는다."
    ]
  ],
  "w01-d05/am": [
    [
      "캡처 목록",
      "2개 합성 패킷",
      "Open the synthetic capture file.",
      "합성 캡처 파일을 연다."
    ],
    [
      "Echo Request",
      "Type 8 · 0x1001 · seq 1",
      "Read the request type, identifier and sequence number.",
      "요청 타입, 식별자, 순번을 읽는다."
    ],
    [
      "Echo Reply",
      "Type 0 · 0x1001 · seq 1",
      "Compare the reply with the request.",
      "주소 방향과 식별자·순번을 비교한다."
    ],
    [
      "표시 필터",
      "icmp.type == 0",
      "Apply the display filter to show the reply.",
      "표시 필터는 응답만 보여주며 원본은 바꾸지 않는다."
    ]
  ],
  "w01-d05/pm": [
    [
      "PC A",
      "요청만 관측",
      "Record the observation point and time.",
      "관측 위치와 시간을 기록한다."
    ],
    [
      "필터 확인",
      "표시 필터 제거",
      "Remove the display filter and inspect the capture.",
      "표시 필터를 지우고 원본을 확인한다."
    ],
    [
      "PC B",
      "요청 및 응답 송신 여부",
      "Check for the request and reply at the destination.",
      "목적지에서 요청과 응답을 확인한다."
    ],
    [
      "다음 점검",
      "순방향 / 반환 경로",
      "Select the next observation point from the results.",
      "관측에 따라 순방향 또는 반환 경로와 필터를 확인한다."
    ]
  ],
  "w01-d06/": [
    [
      "격리 가상망",
      "192.0.2.10 / .20",
      "Set the addresses on the isolated lab network.",
      "격리된 개인 가상망의 주소를 설정한다."
    ],
    [
      "캡처 시작",
      "테스트 인터페이스",
      "Start the capture on the test interface.",
      "테스트 인터페이스에서 캡처를 시작한다."
    ],
    [
      "ping",
      "ICMP 요청 및 응답",
      "Send a test ping to the other host.",
      "다른 가상 호스트에 테스트 ping을 보낸다."
    ],
    [
      "검증",
      "타입 / 식별자 / 순번",
      "Compare the expected fields with the captured fields.",
      "기대 필드와 캡처 필드를 비교하고 차이를 기록한다."
    ]
  ],
  "w01-review/": [
    [
      "계층 회상",
      "Ethernet → IPv4 → ICMP",
      "Identify the headers from the outside to the inside.",
      "바깥부터 안쪽으로 헤더를 식별한다."
    ],
    [
      "첫 홉",
      "목적지 MAC / 목적지 IP",
      "Identify the next hop and the final IP destination.",
      "다음 홉과 최종 IP 목적지를 구분한다."
    ],
    [
      "관측",
      "요청 type 8 / 응답 type 0",
      "Match the request and reply by their fields.",
      "필드를 기준으로 요청과 응답을 대응시킨다."
    ],
    [
      "다음 학습",
      "ARP / MAC 학습",
      "If the next-hop MAC is unknown, identify the address to resolve.",
      "다음 홉 MAC을 모를 때 어느 IP를 조회하는지 설명한다."
    ]
  ],
  "cert/c": [
    [
      "초기화",
      "i=1, s=0",
      "Initialize the variables.",
      "초깃값을 기록한다."
    ],
    [
      "홀수 i=1",
      "s=1",
      "Add 1 to s.",
      "조건 참, 홀수 누적."
    ],
    [
      "짝수 i=2",
      "s=1",
      "Skip the even value.",
      "continue 뒤 증감식으로 이동."
    ],
    [
      "i=3,4",
      "s=4",
      "Add 3. Skip 4.",
      "i=5 조건 거짓, 출력 4."
    ]
  ],
  "cert/java": [
    [
      "호출자",
      "a=[2,5], n=3",
      "Pass the arguments.",
      "참조 값과 정수 값을 복사한다."
    ],
    [
      "메서드",
      "values → a",
      "Change the shared array element.",
      "values[0]은 5가 된다."
    ],
    [
      "내부 n",
      "n=9",
      "Assign the local parameter.",
      "호출자의 n은 3이다."
    ],
    [
      "반환",
      "r=5, n=3, a[0]=5",
      "Return the first element.",
      "출력 5,3,5."
    ]
  ],
  "cert/python": [
    [
      "원본",
      "a=[2,4,6]",
      "Create the list.",
      "리스트 하나를 생성한다."
    ],
    [
      "별칭/복사",
      "b=a, c=a[:]",
      "Copy the outer list for c.",
      "b와 a는 같은 객체, c는 별도 객체."
    ],
    [
      "반복",
      "i=0,1",
      "Change the elements through b.",
      "a는 [3,6,6]."
    ],
    [
      "출력",
      "a=[3,6,6], c=[2,4,6]",
      "Inspect both lists.",
      "c는 기존 원소를 유지한다."
    ]
  ],
  "cert/sql": [
    [
      "입력",
      "80, NULL, 60, 40",
      "Read the four rows.",
      "원본 4행."
    ],
    [
      "WHERE",
      "score >= 60",
      "Keep the true rows.",
      "80, 60만 통과."
    ],
    [
      "SELECT",
      "id=1,3",
      "Select the id values.",
      "지정된 열을 출력."
    ],
    [
      "ORDER BY",
      "80 → 60",
      "Sort by score in descending order.",
      "결과 id 1, 3."
    ]
  ],
  "cert/reading": [
    [
      "함수 호출",
      "n=3",
      "Call f with 3.",
      "매개변수 값 3."
    ],
    [
      "print",
      "4",
      "Print n plus one.",
      "화면 출력 4."
    ],
    [
      "return",
      "6",
      "Return n times two.",
      "반환 6."
    ],
    [
      "호출자",
      "x=6",
      "Store the return value.",
      "x=6, 화면은 4."
    ]
  ],
  "cert/review": [
    [
      "기본 사례",
      "range(1,6,2)",
      "List the values below 6.",
      "1,3,5."
    ],
    [
      "조건 변경",
      "stop=5",
      "Change the stop value.",
      "다른 조건 하나만 변경."
    ],
    [
      "예측",
      "1,3",
      "Exclude 5.",
      "종료값 5 제외."
    ],
    [
      "검증",
      "[1,3]",
      "Explain the rule.",
      "종료 경계는 제외된다."
    ]
  ]
};
  const make = (tag, value) => { const el = document.createElement(tag); if (value !== undefined) el.textContent = value; return el; };
  const button = (label, fn) => { const el = make('button', label); el.type = 'button'; el.onclick = fn; return el; };
  const sourceLabels = {
  "rfc9114": "RFC 9114 · HTTP/3",
  "rfc9000": "RFC 9000 · QUIC 보안 전송",
  "rfc4541": "RFC 4541 · IGMP 스누핑 전달 권고",
  "rfc4861": "RFC 4861 · IPv6 이웃 발견",
  "tr1907.html": "Cisco · TCP/IP 계층 및 장애 분석",
  "system_management_commands.html": "Cisco Catalyst 9300 IOS XE 17.12.x · 시스템 관리 명령",
  "configuring_ip_unicast_routing.html": "Cisco Catalyst 9300 IOS XE 17.12.x · IPv4 유니캐스트 라우팅",
  "administering_the_device.html": "Cisco Catalyst 9300 IOS XE 17.12.x · MAC 및 ARP 테이블",
  "protocol-numbers": "IANA · IP 프로토콜 번호",
  "ieee-802-numbers": "IANA · IEEE 802 EtherType 번호",
  "configuring_igmp.html": "Cisco Catalyst 9300 IOS XE 17.12.x · IGMP 그룹 관리",
  "m_sec-zone-pol-fw-xe.html": "Cisco IOS XE 17.x · 영역 기반 방화벽",
  "troubleshooting_the_software_configuration.html": "Cisco Catalyst 9300 IOS XE 17.12.x · 연결 장애 및 ping",
  "ChCapCaptureFilterSection.html": "Wireshark 사용자 안내서 · 수집 필터",
  "rfc1122": "RFC 1122 · 인터넷 호스트의 통신 계층 요구사항",
  "rfc9293": "RFC 9293 · TCP 전송 제어 프로토콜",
  "rfc826": "RFC 826 · ARP 주소 결정 프로토콜",
  "rfc791": "RFC 791 · IPv4 인터넷 프로토콜",
  "rfc768": "RFC 768 · UDP 사용자 데이터그램 프로토콜",
  "rfc792": "RFC 792 · ICMP 인터넷 제어 메시지 프로토콜",
  "rfc1812": "RFC 1812 · IPv4 라우터 요구사항",
  "rfc1112": "RFC 1112 · IP 멀티캐스트 호스트 확장",
  "c-configure-mac.html": "Cisco 공식 문서 · MAC 주소 학습과 전달",
  "ChWorkBuildDisplayFilterSection.html": "Wireshark 사용자 안내서 · 표시 필터 작성",
  "n1570.pdf": "C11 표준 초안 N1570 · 반복문과 연산",
  "jls-15.html": "Java 언어 명세 21 · 표현식과 메서드 호출",
  "jls-10.html": "Java 언어 명세 21 · 배열",
  "introduction.html": "Python 공식 튜토리얼 · 자료형과 리스트",
  "controlflow.html": "Python 공식 튜토리얼 · 제어 흐름과 함수",
  "queries-table-expressions.html": "PostgreSQL 공식 문서 · 테이블 표현식과 WHERE",
  "functions-aggregate.html": "PostgreSQL 공식 문서 · 집계 함수"
};
  function references(concept) {
    const box=make('details');box.className='mastery-references';
    box.append(make('summary','공식 출처 · '+concept.sources.length+'개'));
    box.append(make('p','RFC(Request for Comments)는 인터넷 기술의 명세·운영 지침 등을 공개하는 문서 시리즈입니다. RFC 뒤 숫자는 문서 번호이고, §(Section sign, 절 기호)는 문서 내부의 절을 뜻합니다. 예: RFC 1122의 1.1.3절은 인터넷 프로토콜 체계를 다룹니다. JLS는 Java Language Specification(자바 언어 명세)입니다. 출처 번호를 외울 필요는 없습니다.'));
    if(concept.referenceNote)box.append(make('p','참고 위치 · '+concept.referenceNote));
    const list=make('ul');for(const url of concept.sources){const a=make('a',sourceLabels[url.split('/').at(-1)]||'공식 기술 문서');a.href=url;a.target='_blank';a.rel='noopener noreferrer';const li=make('li');li.append(a);list.append(li);}box.append(list);return box;
  }
  let stopPrevious = () => {};
  function mount(root, {id, slot, title, drills = [], quizItems, onQuizComplete, onRecord, onReset, custom = null}) {
    stopPrevious();
    if (!root) return;
    const key = id === 'cert' ? 'cert/' + slot : id + '/' + slot;
    const rows = custom?.rows || scenarios[key];
    const concept = custom?.concept || globalThis.academyIntoWeek01?.[key];
    const comparison = ['w01-d01/pm','w01-d02/am','w01-d03/am'].includes(id + '/' + slot);
    root.replaceChildren();
    root.hidden = !rows;
    if (!rows) return;
    
    const track=custom?.track||(id==='cert'?'certification':'network');
    const course=window.academyStudyContent?.courseScope(track);
    const conceptState=make('p');conceptState.setAttribute('role','status');
    const showState=()=>{const s=window.academyStudy?.state(course,key);conceptState.textContent='개념 이해 상태 · '+(s==='known'?'이해했어요':s==='review'?'복습 필요':'미학습');};
    if(window.academyStudy&&course){const stateBox=make('div');stateBox.className='study-ui';stateBox.append(conceptState);const actions=make('div');actions.className='su-actions';const mark=(s)=>{window.academyStudy.mark(course,key,s);showState();};const known=button('✓ 개념 이해했어요',()=>mark('known'));known.className='su-action su-mint';const review=button('↺ 개념 복습 필요',()=>mark('review'));review.className='su-action su-amber';actions.append(review,known);stateBox.append(actions);root.append(stateBox);showState();}
    const tabs = make('div'); tabs.className = 'mastery-tabs';
    const panel = make('div'); root.append(tabs, panel);
    const stop = () => {};
    stopPrevious = stop;
    const modes = custom ? [['개념',0],['시각화',1],['카드학습',7],['퀴즈',3],['쇼츠',4],['용어집',6],['실습',5]] : [['개념',0],['시각화',1],['퀴즈',3],['쇼츠',4],['실습',5]];
    const tabButtons = modes.map(([label,mode]) => button(label, () => render(mode)));
    tabs.append(...tabButtons);
    function flow(selected, onSelect) {
      const diagram = make('ol'); diagram.className = comparison ? 'mastery-flow mastery-comparison' : 'mastery-flow'; diagram.setAttribute('aria-label',comparison ? '개념 비교 항목' : '개념 단계 흐름');
      rows.forEach(([label,value], i) => {
        const li = make('li');
        const name = label + ' · ' + value;
        if(onSelect) { const b = button(name, () => onSelect(i)); b.setAttribute('aria-pressed', String(i === selected)); li.append(b); }
        else li.append(make('strong',name));
        diagram.append(li);
      }); return diagram;
    }
    let pendingQuiz=false,pendingReview=false; let quizHolder=null; const network=!custom&&id!=='cert'; const attach=(target,name)=>{if(!network)return;const n=document.getElementById(name);if(n){target.append(n);n.hidden=false;}};
    function render(mode) {
      stop(); if(network)window.academyParkLessonUI?.(); panel.replaceChildren();
      tabButtons.forEach((b,i) => b.setAttribute('aria-pressed',String(modes[i][1] === mode)));
      if(mode === 0) {
        if(custom){
          const pages=custom.pages;const nav=make('div');nav.className='mastery-subtabs';const body=make('div');
          const controls=make('div');controls.className='mastery-card-controls';let current=0;
          const prev=button('← 이전',()=>draw(current-1)),next=button('다음 →',()=>draw(current+1)),count=make('p');count.className='mastery-card-count';
          const buttons=pages.map(([label],i)=>button(label,()=>draw(i)));
          function draw(i){current=Math.max(0,Math.min(pages.length-1,i));body.replaceChildren();buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(current===j)));const [label,text]=pages[current];const note=make('div');note.className='mastery-note';note.append(make('h4',label),make('p',text));body.append(note);count.textContent=(current+1)+' / '+pages.length;prev.disabled=current===0;next.disabled=current===pages.length-1;}
          controls.append(prev,count,next);nav.append(...buttons);panel.append(nav,body,controls);draw(0);
        }else if(concept){
          const section=(parent,label,value)=>{const item=make('div');item.className='mastery-note';item.append(make('h4',label),make('p',value));parent.append(item);};
          const pages=[
            ['핵심 원리',[['한 줄 요약',concept.summary],['왜 있나',concept.why],['전체 구조',concept.structure]]],
            ['예시',[['예시',concept.example],['예가 아닌 것',concept.boundary],['쓰임과 검증',concept.use]]],
            ['심화 설명',[['두 번째 예',concept.second],['흔한 오해',concept.misconception],['정확한 정의와 내부 동작',concept.definition],['쓰지 않을 때 / 한계',concept.limit]]],
            ['기술 영어',[['English',concept.english],['한국어',concept.englishKo]]],
            ...(network?[['보충 요약',[]]]:[]),['공식 출처',[]]
          ];
          const nav=make('div');nav.className='mastery-subtabs';const body=make('div');
          const buttons=pages.map(([label],i)=>button(label,()=>draw(i)));
          function draw(i){if(network)window.academyParkLessonUI?.();body.replaceChildren();buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));for(const [label,value] of pages[i][1])if(value)section(body,label,value);if(pages[i][0]==='공식 출처'){body.append(references(concept));if(network)attach(body,'network-extra-practice');}if(pages[i][0]==='보충 요약'){const legacy=document.getElementById('concepts');const known=new Set(pages.flatMap(p=>p[1].map(x=>String(x[1]||'').replace(/\s+/g,'').trim())));const unique=Array.from(legacy?.querySelectorAll('.concept,li')||[]).filter(n=>{const v=n.querySelector('p')?.textContent||n.textContent;const k=v.replace(/\s+/g,'').trim();if(!k||known.has(k))return false;known.add(k);return true;});if(!unique.length)body.append(make('p','별도의 보충 설명이 없습니다.'));else{let page=0;const area=make('div'),controls=make('div');controls.className='mastery-subtabs';const prev=button('이전',()=>renderNote(page-1)),next=button('다음',()=>renderNote(page+1));function renderNote(n){page=Math.max(0,Math.min(unique.length-1,n));area.replaceChildren(make('p',(page+1)+' / '+unique.length),unique[page].cloneNode(true));prev.disabled=page===0;next.disabled=page===unique.length-1;}controls.append(prev,next);body.append(area,controls);renderNote(0);}}}
          nav.append(...buttons);panel.append(nav,body);draw(0);
        } else {for(const [name,value,en,ko] of rows){const item=make('div');item.className='mastery-note';const p=make('p',en);p.lang='en';item.append(make('h4',name),make('p',value),p,make('p',ko));panel.append(item);}}
      } else if(mode === 1 || mode === 2) {
        const nav=make('div');nav.className='mastery-subtabs';const body=make('div');
        const views=custom?['데이터 흐름']:['데이터 흐름','인터랙티브 HTML',...(network?['ping 프레임']:[])];
        const buttons=views.map((label,i)=>button(label,()=>drawView(i)));
        function drawView(i){
          if(network)window.academyParkLessonUI?.();body.replaceChildren();buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
          if(i===0){
            let current=0;const area=make('div'),detail=make('div');detail.setAttribute('aria-live','polite');
            const prev=button('이전 단계',()=>draw(current-1)),next=button('다음 단계',()=>draw(current+1));
            const controls=make('div');controls.className='mastery-subtabs';controls.append(prev,next);body.append(area,detail,controls);
            function draw(n){current=Math.max(0,Math.min(rows.length-1,n));const [name,value,en,ko]=rows[current];area.replaceChildren(make('p',(current+1)+' / '+rows.length));detail.replaceChildren(make('h4',name),make('p',value),make('p',ko),make('p',en));prev.disabled=current===0;next.disabled=current===rows.length-1;}draw(0);
          }else if(i===1){const link=make('a','Visualize · 인터랙티브 HTML 열기');link.href='visualizations/week-01-interactive.html?session='+encodeURIComponent(key)+'&v=3c1';body.append(link);}
          else attach(body,'packet-example');
        }
        nav.append(...buttons);panel.append(nav,body);drawView(mode===2?1:0);
      } else if(mode === 3 || mode === 7) {
        if(window.academyStudy&&window.academyStudyContent){
          const items=quizItems||window.academyStudyContent.questions(track,id==='cert'?slot:id,id==='cert'?'':slot);
          if(!custom&&quizHolder&&!pendingQuiz){panel.append(quizHolder);return;} const holder=make('div');quizHolder=holder;panel.append(holder);
          window.academyStudy.mount(holder,{scope:window.academyStudyContent.questionScope(track),items,title:'개념',accent:'회상 퀴즈 & 카드',description:'문제를 먼저 떠올리고 카드를 뒤집어 근거를 확인하세요. 회상 퀴즈는 한 문제씩 답하고 즉시 해설을 확인합니다.',kind:'concept',initialTab:mode===7?'study':'quiz',compact:!!custom,initialFilter:pendingReview?'review':'all',requiredIds:items.filter(x=>x.required).map(x=>x.id),onComplete:onQuizComplete,onRecord,onReset,onAttempt:(item,ok,unsure)=>{if(custom&&ok&&!unsure)window.academyStudy.mark(window.academyStudyContent.questionScope(track),item.id,'known');if(!ok||unsure){window.academyStudy.mark(course,key,'review');showState();}}});
          pendingQuiz=false;pendingReview=false;
        }else panel.append(make('p','학습 카드 모듈을 불러오지 못했습니다. 새로고침해 주세요.'));
      } else if(mode===6&&custom){
        const holder=make('div');panel.append(holder);window.academyStudy.mount(holder,{scope:custom.termScope,items:custom.terms,title:'회차 용어집',accent:'약어·풀네임',description:'영어와 뜻을 연결하세요.',kind:'words',compact:true});
      } else if(mode===5){
        if(custom){const area=make('div'),controls=make('div');controls.className='mastery-card-controls';let current=0;const count=make('p');count.className='mastery-card-count';const prev=button('← 이전',()=>draw(current-1)),next=button('다음 →',()=>draw(current+1));function draw(i){current=Math.max(0,Math.min(custom.labs.length-1,i));area.replaceChildren(make('h4','가상 실습 '+(current+1)),make('p',custom.labs[current]));count.textContent=(current+1)+' / '+custom.labs.length;prev.disabled=current===0;next.disabled=current===custom.labs.length-1;}controls.append(prev,count,next);panel.append(area,controls);draw(0);}
        else if(network){
          const nav=make('div');nav.className='mastery-subtabs';const body=make('div');
          const phase3e=Boolean(globalThis.academyWeek01Labs?.labs[key]&&globalThis.academyLabUI);
          const pages=[...(phase3e?['가상 실습']:[]),'실습 자료',...(slot?['예제']:[]),...(drills.length?['직접 설명']:[])];
          const buttons=pages.map((label,i)=>button(label,()=>drawLab(i)));
          function drawLab(i){
            window.academyParkLessonUI?.();body.replaceChildren();buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
            if(pages[i]==='가상 실습'){globalThis.academyLabUI.mount(body,key,concept);}
            else if(pages[i]==='실습 자료'){attach(body,'activity-section');const activity=document.getElementById('activity');if(activity)activity.hidden=false;}
            else if(pages[i]==='예제')attach(body,'example-section');
            else{
              let current=0;const area=make('div'),controls=make('div');controls.className='mastery-subtabs';
              const prev=button('이전 연습',()=>draw(current-1)),next=button('다음 연습',()=>draw(current+1));
              function draw(i){current=Math.max(0,Math.min(drills.length-1,i));const [prompt,model]=drills[current];area.replaceChildren(make('p',(current+1)+' / '+drills.length),make('h4',prompt));const answer=make('p',model);answer.hidden=true;const reveal=button('답안 기준 확인',()=>{answer.hidden=!answer.hidden;});area.append(reveal,answer);prev.disabled=current===0;next.disabled=current===drills.length-1;}
              controls.append(prev,next);body.append(area,controls);draw(0);
            }
          }
          nav.append(...buttons);panel.append(nav,body);drawLab(0);
        }else{panel.append(make('p',concept?.use||'퀴즈 탭에서 직접 풀어 보세요.'));}
      } else {
        const revisedCards=network?globalThis.academyWeek01Assessment?.units[key]?.shorts:null;
        const cards=revisedCards||[
          ['01 · 질문',concept?.title||title,concept?.question||rows[0][3],'답을 예상한 뒤 다음 장을 보세요.'],
          ['02 · 핵심',concept?.title||title,concept?.summary||rows[0][3],'무엇을 하는 기능인가?'],
          ['03 · 전체 구조','흐름 한눈에 보기',concept?.structure||rows.map(r=>r[0]).join(' → '),comparison?'조건별 비교':'단계별 흐름'],
          ...rows.map(([name,value,en,ko],i)=>['예시 · '+(i+1)+'/'+rows.length,name,ko,value]),
          ['정리 · 답과 조건','핵심 판단',concept?.answer||rows.at(-1)[3],concept?.limit||''],
          ['복습 · 내 말로','한 번 더 설명하기',concept?.use||rows.at(-1)[3],'기술 설명 또는 퀴즈에서 확인하세요.']
        ];
        const advanceOnRightSwipe = track !== 'architecture';
        const swipeHint = advanceOnRightSwipe
          ? '오른쪽으로 밀면 다음 장, 왼쪽으로 밀면 이전 장입니다.'
          : '왼쪽으로 밀면 다음 장, 오른쪽으로 밀면 이전 장입니다.';
        let page=0;let touch=null;
        const frame=make('div');frame.className='mastery-short-frame';
        const screen=make('div');screen.className='mastery-short';screen.tabIndex=0;screen.setAttribute('role','region');screen.setAttribute('aria-label','스와이프 학습 카드');screen.setAttribute('aria-live','polite');
        const count=make('p');count.className='mastery-card-count';count.setAttribute('role','status');
        const controls=make('div');controls.className='mastery-card-controls';
        const prev=button('← 이전',()=>go(page-1)),next=button('다음 →',()=>go(page+1));
        const dots=make('div');dots.className='mastery-card-dots';const dotButtons=cards.map((_,i)=>{const b=button(String(i+1),()=>go(i));b.setAttribute('aria-label',(i+1)+'번째 카드');return b;});dots.append(...dotButtons);
        function draw(){const [phase,heading,body,foot]=cards[page];const label=make('small',phase);const content=make('div');content.className='mastery-card-body';content.append(make('h4',heading),make('p',body));if(!revisedCards&&(page===2||page>=3&&page<3+rows.length)){const track=make('div');track.className='mastery-card-flow';rows.forEach(([name],i)=>{const item=make('span',name);if(page===i+3)item.className='active';track.append(item);});content.append(track);}screen.replaceChildren(label,content,make('strong',foot));count.textContent=(page+1)+' / '+cards.length+'장';prev.disabled=page===0;next.disabled=page===cards.length-1;dotButtons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===page));if(i===page)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});}
        function go(i){const n=Math.max(0,Math.min(cards.length-1,i));if(n!==page){page=n;draw();}}
        screen.addEventListener('pointerdown',e=>{if(e.isPrimary===false||e.pointerType==='mouse'&&e.button!==0)return;touch={x:e.clientX,y:e.clientY,id:e.pointerId};if(screen.setPointerCapture)screen.setPointerCapture(e.pointerId);});
        screen.addEventListener('pointerup',e=>{if(!touch||touch.id!==e.pointerId)return;const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;if(Math.abs(dx)>=45&&Math.abs(dx)>Math.abs(dy)*1.25)go(page+((dx>0)===advanceOnRightSwipe?1:-1));});
        screen.addEventListener('pointercancel',()=>{touch=null;});
        screen.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(page+(e.key==='ArrowRight'?1:-1));}});
        controls.append(prev,count,next);frame.append(screen,controls,dots);panel.append(make('p','카드형 쇼츠 · '+swipeHint+' 자동 재생 없이 원하는 속도로 읽으세요.'),frame);draw();

      }
    }
    render(0);
    return {openTab(mode){render(mode);},openQuiz(review=false,scroll=true){pendingQuiz=true;pendingReview=review;render(3);if(scroll)root.scrollIntoView({block:'start'});}};
  }
  globalThis.academyMastery = { mount, scenarios };
})();
