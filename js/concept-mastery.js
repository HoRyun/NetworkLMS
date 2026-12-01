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
  ]
};
  const make = (tag, value) => { const el = document.createElement(tag); if (value !== undefined) el.textContent = value; return el; };
  const button = (label, fn) => { const el = make('button', label); el.type = 'button'; el.onclick = fn; return el; };
  let stopPrevious = () => {};
  function mount(root, {id, slot, title, drills = []}) {
    stopPrevious();
    if (!root) return;
    const rows = scenarios[id + '/' + slot];
    const comparison = ['w01-d01/pm','w01-d02/am','w01-d03/am'].includes(id + '/' + slot);
    root.replaceChildren();
    root.hidden = !rows;
    if (!rows) return;
    root.append(make('h3','개념 체화 · ' + title), make('p','STE-inspired 기술 영어 · 가상 예제 · 기존 문제와 함께 학습'));
    const tabs = make('div'); tabs.className = 'mastery-tabs';
    const panel = make('div'); root.append(tabs, panel);
    let timer = null;
    const stop = () => { if(timer !== null) clearInterval(timer); timer = null; };
    stopPrevious = stop;
    const modes = ['기술 설명','시각화','인터랙티브','퀴즈','쇼츠'];
    const tabButtons = modes.map((label, i) => button(label, () => render(i)));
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
    function render(mode) {
      stop(); panel.replaceChildren();
      tabButtons.forEach((b,i) => b.setAttribute('aria-pressed',String(i === mode)));
      if(mode === 0) {
        for(const [name,value,en,ko] of rows) {
          const item = make('div'); item.className='mastery-note'; const english=make('p',en); english.lang='en';
          item.append(make('h4',name),make('p',value),english,make('p',ko)); panel.append(item);
        }
        panel.append(make('p','약어 풀네임과 공식 출처는 아래 기술 영어 및 출처와 검증 영역에서 확인하세요.'));
      } else if(mode === 1) {
        panel.append(make('p',comparison ? '각 항목을 비교하세요. 시간 순서가 아닙니다.' : '흐름을 위에서 아래로 읽으세요.'),flow());
        const table=make('table'), head=make('thead'), tr=make('tr'), body=make('tbody');
        for(const label of ['단계/항목','값','의미']) {const cell=make('th',label);cell.scope='col';tr.append(cell);}
        head.append(tr); table.append(head,body);
        for(const [name,value,,ko] of rows){const row=make('tr');row.append(make('td',name),make('td',value),make('td',ko));body.append(row);}
        panel.append(table);
      } else if(mode === 2) {
        const visualLink = make('a','Visualize · 인터랙티브 HTML 열기');
        visualLink.href = 'visualizations/week-01-interactive.html?session=' + encodeURIComponent(id + '/' + slot);
        panel.append(visualLink);
        let current=0; const area=make('div'), detail=make('div'); detail.setAttribute('aria-live','polite');
        const controls=make('div'); const prev=button('이전',()=>draw(current-1)), next=button('다음',()=>draw(current+1));
        controls.append(prev,next); panel.append(area,detail,controls);
        function draw(i){current=Math.max(0,Math.min(rows.length-1,i));area.replaceChildren(flow(current,draw));const [name,value,en,ko]=rows[current];const p=make('p',en);p.lang='en';detail.replaceChildren(make('h4',name),make('p',value),make('p',ko),p);prev.disabled=current===0;next.disabled=current===rows.length-1;}
        draw(0);
      } else if(mode === 3) {
        panel.append(make('p','답을 먼저 말한 뒤 해설을 펼치세요. 이 보조 도구는 별도 점수를 기록하지 않습니다.'));
        for(const [q,a] of drills){const d=make('details');d.append(make('summary',q),make('p',a));panel.append(d);}
        const link=button('기존 회상 퀴즈 및 채점으로 이동',()=>{document.getElementById('quiz-title')?.scrollIntoView({block:'start'});});
        panel.append(link);
      } else {
        let i=0;
        const screen=make('div');screen.className='mastery-short';screen.setAttribute('aria-live','polite');
        const controls=make('div');const play=button('재생',()=>{if(timer!==null)return;if(i===rows.length){i=0;draw();}timer=setInterval(()=>{i++;if(i===rows.length){stop();screen.append(make('p','끝 · 다시 보기로 복습하세요.'));}else draw();},8000);});
        const pause=button('일시정지',stop), restart=button('처음부터',()=>{stop();i=0;draw();play.click();});
        function draw(){const [name,value,en,ko]=rows[i];const p=make('p',en);p.lang='en';screen.replaceChildren(make('small',(i+1)+' / '+rows.length+' · '+(i*8)+'초'),make('h4',name),make('strong',value),make('p',ko),p);}
        controls.append(play,pause,restart); panel.append(make('p','32초 세로형 HTML 쇼츠 · 무음 자막 · 영상 파일이 아닙니다.'),screen,controls);draw();
      }
    }
    render(0);
  }
  globalThis.academyMastery = { mount, scenarios };
})();
