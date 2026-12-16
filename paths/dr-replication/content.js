'use strict';
/*
 * DR replication network learning path — content.
 * Synthetic topology only. Addresses: 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24.
 * MAC examples: 0000.5e00.53xx. No institution, device name or real configuration.
 * Each chunk follows the into concept format (summary → why → structure → example →
 * not-an-example → use; detail: misconceptions, definition with source).
 */
window.drPathData = {
  version: 1,
  storageKey: 'networklms-dr-path-v1',
  levels: [
    ['처음', '기초 설명부터 읽는다'],
    ['기본 앎', '용어와 기본 동작을 안다. 예시를 예측하며 따라간다'],
    ['설명 가능', '내 말로 동작을 설명할 수 있다. 상황 판단으로 넘어간다'],
    ['판단 가능', '조건이 바뀐 상황에서 결과를 판단할 수 있다']
  ],
  // Diagram parts that a chunk highlights. Keys match ids in index.html SVG.
  chunks: [
    {
      id: 'c1', no: 1, title: '한 네트워크 안에서 프레임 보내기', tag: 'L2 · MAC · VLAN',
      prereq: [], modules: ['01'], parts: ['nas', 'dsw', 'l-nas-dsw', 'l-dsw-l3'],
      terms: [
        ['L2', 'Layer 2', '2계층, 데이터 링크 계층. 같은 네트워크 안의 전달'],
        ['MAC', 'Media Access Control address', '매체 접근 제어 주소. 장비 포트의 하드웨어 주소'],
        ['VLAN', 'Virtual Local Area Network', '가상 근거리 통신망. 스위치 하나를 여러 L2 네트워크로 나눈다'],
        ['802.1Q', 'IEEE 802.1Q', '프레임에 VLAN 번호 태그를 붙이는 표준']
      ],
      summary: '스위치는 프레임의 목적지 MAC(Media Access Control, 매체 접근 제어) 주소를 MAC 주소 테이블에서 찾아 그 포트로만 보낸다. 테이블에 없으면 같은 VLAN(Virtual LAN, 가상 랜)의 다른 모든 포트로 내보낸다(플러딩).',
      why: '이것을 모르면 구성도에서 NAS와 DC 스위치 사이 선이 무엇을 나르는지 설명할 수 없다. 같은 스위치에 꽂혀 있어도 VLAN이 다르면 직접 통신하지 못한다는 점도 놓친다.',
      structure: [
        'NAS-A ─(프레임: 출발 MAC · 목적 MAC · VLAN)→ DC 스위치',
        'DC 스위치: 출발 MAC을 들어온 포트와 함께 기록한다',
        'DC 스위치: 목적 MAC을 테이블에서 찾는다 → 한 포트로 / 없으면 같은 VLAN에 플러딩'
      ],
      example: {
        title: '같은 VLAN의 백업 서버로 처음 보내기 (예시)',
        steps: [
          ['NAS-A가 보낸다', 'NAS-A(MAC 0000.5e00.5310, VLAN 10)가 같은 VLAN의 백업 서버(MAC 0000.5e00.5320)로 프레임을 보낸다.'],
          ['스위치가 출발지를 배운다', 'DSW-A1이 프레임을 받는다. 출발 MAC 0000.5e00.5310을 들어온 포트와 함께 MAC 테이블에 기록한다.'],
          ['목적지를 모른다', '목적 MAC 0000.5e00.5320이 테이블에 없다. DSW-A1은 VLAN 10의 다른 모든 포트로 프레임을 내보낸다. VLAN 20 포트로는 보내지 않는다.'],
          ['응답으로 배운다', '백업 서버가 응답한다. DSW-A1은 응답 프레임의 출발 MAC 0000.5e00.5320과 그 포트를 기록한다.'],
          ['이제 한 포트로만', '이후 두 장비 사이 프레임은 테이블에 있는 포트 하나로만 나간다.']
        ]
      },
      notExample: '라우터와 L3 스위치의 라우팅은 MAC 테이블이 아니라 목적 IP 주소와 라우팅 테이블로 다음 장비를 고른다. 이것은 덩어리 2에서 다룬다.',
      use: [
        '구성도의 NAS ↔ DC 스위치 구간, DC 스위치 ↔ L3 스위치 구간이 L2 구간이다.',
        '두 스위치 사이 링크가 여러 VLAN을 함께 나르면 트렁크다. 트렁크는 802.1Q 태그로 VLAN 번호를 표시한다. native VLAN 프레임은 태그 없이 보낸다.',
        '확인 명령 (Cisco NX-OS): show mac address-table, show vlan brief, show interface trunk'
      ],
      misconceptions: [
        ['스위치는 IP 주소를 보고 프레임을 보낸다.', 'L2 스위칭은 목적 MAC과 VLAN만 본다. IP 주소는 L3 장비가 쓴다.'],
        ['트렁크로 연결하면 VLAN끼리 통신된다.', '트렁크는 여러 VLAN을 구분해서 나를 뿐이다. VLAN 사이를 연결하려면 L3 장비가 필요하다.'],
        ['목적지 FFFF.FFFF.FFFF 프레임이 퍼지는 것도 unknown unicast flooding이다.', '그것은 브로드캐스트다. unknown unicast는 목적 MAC이 유니캐스트 주소인데 테이블에 없을 때다.']
      ],
      definition: [
        ['스위치는 브로드캐스트, 멀티캐스트, 목적지를 모르는 유니캐스트 프레임을 플러딩하고, 플러딩된 프레임의 출발지 주소를 포워딩 테이블에 추가한다.', 'RFC 6820 §2'],
        ['이더넷 트렁크는 링크 하나로 여러 VLAN의 트래픽을 나른다. native VLAN의 프레임은 태그 없이 보낸다.', 'Cisco Catalyst 9300 VLAN 구성 가이드 (IOS XE 17.16) · Configuring VLAN Trunks']
      ],
      diag: [
        { q: '스위치는 MAC 주소 테이블을 무엇으로 채우는가?',
          c: ['들어온 프레임의 출발지 MAC과 들어온 포트', '들어온 프레임의 목적지 MAC과 나갈 포트', '관리자가 넣은 IP 주소와 포트'],
          a: 0,
          why: '스위치는 프레임을 받을 때 출발지 MAC을 그 프레임이 들어온 포트와 함께 기록한다.',
          when: ['', '목적지 MAC은 찾는 대상이다. 기록하는 대상이 아니다.', '정적 MAC 항목은 관리자가 넣을 수 있지만 IP가 아니라 MAC을 넣는다.'] },
        { q: 'NAS-A(VLAN 10)와 서버(VLAN 20)가 같은 DC 스위치에 꽂혀 있다. NAS-A가 서버로 보내면?',
          c: ['같은 스위치이므로 스위치가 바로 전달한다', '스위치는 VLAN 20으로 직접 넘기지 않는다. L3 장비를 거쳐야 한다', '트렁크 포트에 꽂혀 있으면 바로 전달된다'],
          a: 1,
          why: 'VLAN은 서로 다른 L2 네트워크다. 스위치는 같은 VLAN 안에서만 프레임을 전달한다.',
          when: ['두 장비가 같은 VLAN일 때는 맞다.', '', '트렁크는 여러 VLAN을 나르지만 VLAN 사이를 연결하지 않는다.'] }
      ],
      apply: { q: '백업 서버로 가는 프레임이 VLAN 10의 모든 포트로 계속 나간다. 먼저 무엇을 확인하는가?',
        c: ['라우팅 테이블에 백업 서버 대역이 있는지', 'VRRP Active 장비가 어느 것인지', '백업 서버의 MAC이 MAC 테이블에 있는지'],
        a: 2,
        why: '계속 플러딩된다는 것은 목적지 MAC을 테이블에서 찾지 못한다는 뜻이다. show mac address-table address로 먼저 확인한다.',
        when: ['라우팅 테이블은 다른 서브넷으로 갈 때 쓴다. 같은 VLAN 전달과 관계없다.', 'VRRP는 게이트웨이 주소를 맡는 장비를 정한다. 같은 VLAN 안 전달과 관계없다.', ''] },
      explain: { prompt: 'NAS-A가 같은 VLAN의 서버로 프레임을 처음 보낼 때 DC 스위치가 하는 일을 2~3문장으로 쓰세요.',
        rubric: ['출발지 MAC을 들어온 포트와 함께 배운다', '목적지 MAC을 테이블에서 찾고, 없으면 같은 VLAN에만 플러딩한다', 'VLAN이 다르면 스위치가 직접 넘기지 않는다(L3 장비가 필요하다)'] },
      next: ['STP(Spanning Tree Protocol, 스패닝 트리 프로토콜)의 루트 선출과 포트 역할', 'MAC aging 시간과 ARP 캐시 시간의 관계(비대칭 경로 플러딩)', 'VTP 없이 VLAN을 관리하는 방법과 native VLAN 보안'],
      refs: [
        ['RFC 6820 — Address Resolution Problems in Large Data Center Networks, §2', 'https://www.rfc-editor.org/rfc/rfc6820.html'],
        ['Cisco Catalyst 9300 VLAN Configuration Guide (IOS XE 17.16) — Configuring VLAN Trunks', 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-16/configuration_guide/vlan/b_1716_vlan_9300_cg/configuring_vlan_trunks.html']
      ]
    },
    {
      id: 'c2', no: 2, title: '다른 네트워크로 넘어가기', tag: 'IP · 게이트웨이 · ARP',
      prereq: ['c1'], modules: ['08'], parts: ['nas', 'dsw', 'l3', 'l-dsw-l3', 'l-l3-fw'],
      terms: [
        ['L3', 'Layer 3', '3계층, 네트워크 계층. 서로 다른 네트워크 사이 전달'],
        ['ARP', 'Address Resolution Protocol', '주소 결정 프로토콜. IP 주소로 MAC 주소를 알아낸다'],
        ['SVI', 'Switch Virtual Interface', '스위치 가상 인터페이스. VLAN 하나의 L3 인터페이스'],
        ['TTL', 'Time To Live', '생존 시간. 라우터를 지날 때마다 1씩 줄어든다'],
        ['NAT', 'Network Address Translation', '네트워크 주소 변환']
      ],
      summary: '목적지가 다른 서브넷이면 호스트는 패킷을 기본 게이트웨이로 보낸다. 게이트웨이의 MAC은 ARP(Address Resolution Protocol, 주소 결정 프로토콜)로 알아낸다. 라우터는 목적 IP는 그대로 두고, 다음 링크에 맞는 MAC을 새로 붙이고, TTL(Time To Live, 생존 시간)을 1 줄인다.',
      why: 'VRRP가 어렵게 느껴지는 원인의 대부분이 이 덩어리다. VRRP는 "게이트웨이 IP와 그 MAC"을 장비 두 대가 나눠 맡는 기술이다. 게이트웨이와 ARP가 한 덩어리가 되기 전에는 VRRP가 붕 뜬다.',
      structure: [
        'NAS-A: 목적지가 같은 서브넷인가? (서브넷 마스크로 비교)',
        '아니면 → 게이트웨이 IP의 MAC을 ARP로 찾는다',
        '프레임: 목적 MAC = 게이트웨이, 목적 IP = NAS-B',
        'L3 스위치: 라우팅 테이블로 다음 홉 → 새 MAC, TTL −1, 목적 IP 유지'
      ],
      example: {
        title: 'NAS-A(192.0.2.10/24)가 DR센터 NAS-B(198.51.100.10)로 첫 패킷 보내기 (예시)',
        steps: [
          ['원격인지 판단', 'NAS-A가 자기 주소 192.0.2.10/24와 목적지 198.51.100.10을 비교한다. 앞 24비트가 다르다. 다른 서브넷이다.'],
          ['게이트웨이 MAC 찾기', 'NAS-A는 기본 게이트웨이 192.0.2.1로 보내기로 한다. ARP 캐시에 192.0.2.1의 MAC이 없다. "192.0.2.1의 MAC은?" ARP 요청을 브로드캐스트한다.'],
          ['ARP 응답', '게이트웨이(L3 스위치의 SVI Vlan10)가 ARP 응답으로 MAC을 알려 준다. NAS-A는 이것을 ARP 캐시에 넣는다.'],
          ['프레임 만들기', '목적 MAC은 게이트웨이 MAC, 목적 IP는 198.51.100.10이다. NAT가 없으면 목적 IP는 끝까지 같다.'],
          ['라우팅', 'L3 스위치가 라우팅 테이블에서 198.51.100.0/24의 다음 홉을 찾는다. 다음 링크용 새 프레임(새 출발·목적 MAC)에 패킷을 담는다. TTL은 1 줄어든다.']
        ]
      },
      notExample: '목적지가 같은 서브넷이면 게이트웨이를 거치지 않는다. NAS-A가 192.0.2.20으로 보낼 때는 192.0.2.20의 MAC을 ARP로 직접 찾는다.',
      use: [
        '구성도의 L3 스위치에서 VLAN마다 SVI(Switch Virtual Interface, 스위치 가상 인터페이스)가 그 VLAN 호스트의 게이트웨이다.',
        'L3 스위치 ↔ 방화벽 구간은 routed port(물리 포트를 라우터 인터페이스처럼 쓰는 포트, NX-OS의 no switchport)로 둔다 (예시).',
        '확인 명령 (Cisco NX-OS): show ip arp, show ip interface brief, show ip route'
      ],
      misconceptions: [
        ['라우터를 지나면 목적 IP가 다음 라우터 주소로 바뀐다.', '바뀌는 것은 L2 MAC 주소다. 다음 홉 IP는 프레임의 목적 MAC을 정하는 데만 쓴다.'],
        ['게이트웨이 IP만 알면 ARP는 필요 없다.', '프레임을 만들려면 게이트웨이의 MAC이 필요하다. 그래서 ARP가 먼저 일어난다.'],
        ['L2 스위치도 TTL을 줄인다.', '순수 L2 스위칭은 IP 헤더를 고치지 않는다. TTL은 라우팅할 때 줄어든다.']
      ],
      definition: [
        ['ARP는 네트워크 프로토콜 주소(예: IPv4)를 이더넷 48비트 주소로 바꾸는 방법을 정한다.', 'RFC 826 (제목과 개요)'],
        ['라우터는 TTL 필드가 0에 이른 데이터그램을 버린다.', 'RFC 1812 §2.3']
      ],
      diag: [
        { q: 'NAS-A(192.0.2.10/24)가 198.51.100.10으로 보내는 프레임의 목적 MAC은?',
          c: ['NAS-B의 MAC', '모든 장비를 뜻하는 FFFF.FFFF.FFFF', '기본 게이트웨이(192.0.2.1)의 MAC'],
          a: 2,
          why: '목적지가 다른 서브넷이므로 프레임은 게이트웨이까지만 간다. 목적 MAC은 게이트웨이 MAC이다.',
          when: ['목적지가 같은 서브넷일 때는 맞다.', 'ARP 요청 프레임을 보낼 때는 맞다.', ''] },
        { q: 'L3 스위치가 패킷을 다음 홉으로 넘길 때 바뀌지 않는 것은? (NAT 없음)',
          c: ['목적 IP 주소', '목적 MAC 주소', 'TTL 값'],
          a: 0,
          why: 'NAT가 없으면 종단의 출발·목적 IP는 그대로다. MAC은 링크마다 새로 정하고 TTL은 1 줄어든다.',
          when: ['', 'MAC은 다음 링크의 장비에 맞춰 바뀐다.', 'TTL은 라우팅할 때마다 줄어든다.'] }
      ],
      apply: { q: 'NAS-A의 기본 게이트웨이가 192.0.2.254로 잘못 들어갔다. 그 주소를 쓰는 장비는 없다. 무엇이 되는가?',
        c: ['같은 VLAN의 192.0.2.20과는 통신되고, DR(198.51.100.10)로는 안 된다', '둘 다 안 된다', '둘 다 된다'],
        a: 0,
        why: '같은 서브넷 목적지는 게이트웨이를 쓰지 않는다. 원격 목적지만 게이트웨이 MAC이 필요한데 ARP 응답이 오지 않는다.',
        when: ['', '자기 IP나 마스크가 틀렸다면 같은 서브넷 통신도 실패할 수 있다.', '같은 서브넷에 192.0.2.254를 쓰는 다른 라우터가 있다면 원격 통신도 될 수 있다.'] },
      explain: { prompt: 'NAS-A가 DR센터 NAS-B로 첫 패킷을 보낼 때, 게이트웨이까지 보내는 과정을 2~3문장으로 쓰세요.',
        rubric: ['서브넷을 비교해 원격 목적지라고 판단한다', '게이트웨이 IP의 MAC을 ARP로 알아낸다', '프레임의 목적 MAC은 게이트웨이, 목적 IP는 NAS-B이며 목적 IP는 끝까지 유지된다'] },
      next: ['서브넷 계산(/24, /30, /31)과 경로 요약', 'Proxy ARP와 gratuitous ARP', 'IPv6 Neighbor Discovery가 ARP를 대신하는 방식'],
      refs: [
        ['RFC 826 — An Ethernet Address Resolution Protocol', 'https://www.rfc-editor.org/info/rfc826/'],
        ['RFC 1812 — Requirements for IP Version 4 Routers, §2.3', 'https://www.rfc-editor.org/rfc/rfc1812.html']
      ]
    },
    {
      id: 'c3', no: 3, title: '선을 두 개로: 링크 이중화', tag: 'LACP · Port-channel · vPC',
      prereq: ['c1'], modules: ['02'], parts: ['nas', 'dsw', 'l-nas-dsw', 'l-dsw-peer', 'l-dsw-l3', 'l-l3-peer'],
      terms: [
        ['LACP', 'Link Aggregation Control Protocol', '링크 집성 제어 프로토콜'],
        ['Po', 'Port-channel', '묶인 링크를 나타내는 논리 인터페이스'],
        ['vPC', 'virtual Port Channel', 'Cisco Nexus의 가상 포트 채널. 스위치 두 대를 Port-channel 상대 하나처럼 보이게 한다'],
        ['STP', 'Spanning Tree Protocol', '스패닝 트리 프로토콜. L2 루프를 막으려고 일부 포트를 막는다'],
        ['NX-OS', 'Nexus Operating System', 'Cisco Nexus 스위치 운영체제'],
        ['Rapid PVST+', 'Rapid Per-VLAN Spanning Tree Plus', 'VLAN마다 따로 도는 빠른 스패닝 트리(802.1w 기반). NX-OS의 기본 STP']
      ],
      summary: 'LACP(Link Aggregation Control Protocol, 링크 집성 제어 프로토콜)는 여러 물리 링크를 논리 링크 하나(Port-channel)로 묶어 함께 쓴다. vPC(virtual Port Channel, 가상 포트 채널)는 서로 다른 스위치 두 대로 간 링크를 상대 장비에게 Port-channel 하나로 보이게 한다. 이 구성은 스위치가 모두 Cisco Nexus라서 DC 스위치 쌍과 L3 스위치 쌍이 각각 vPC 쌍이고, 두 쌍 사이 네 가닥도 Port-channel 하나로 묶인다(양쪽 vPC).',
      why: 'NAS-A에서 DC 스위치 두 대로 선 두 개를 연결한 것이 이 구조다. 이것을 모르면 "링크 하나 장애"와 "스위치 하나 장애"의 결과를 구분하지 못한다.',
      structure: [
        'NAS-A ═(LACP, Po10)═ [ DSW-A1 | DSW-A2 ] ← vPC 도메인',
        'DSW-A1 ─ peer link ─ DSW-A2 : vPC 상태 동기화',
        'DSW-A1 ─ peer-keepalive ─ DSW-A2 : 생존 확인 메시지만, 데이터 없음',
        '[ DSW-A1 | DSW-A2 ] ═(Po11, 4가닥)═ [ L3-A1 | L3-A2 ] ← 양쪽이 모두 vPC 도메인',
        'L3-A1 ─ peer link · peer-keepalive ─ L3-A2 : 두 번째 vPC 도메인'
      ],
      example: {
        title: 'NAS-A의 두 링크를 vPC로 묶어 쓰기 (예시)',
        steps: [
          ['묶음 설정', 'NAS-A의 두 포트를 LACP active로 둔다. DSW-A1, DSW-A2 쪽 포트는 둘 다 vPC 10에 속한 Port-channel 10이다.'],
          ['협상', '양쪽이 LACP 메시지를 주고받는다. 두 링크가 Po 하나로 묶인다. NAS-A는 상대를 장비 하나로 본다.'],
          ['나눠 쓰기', '스위치와 NAS는 주소 값으로 링크를 고른다. 같은 흐름은 같은 링크로 간다. 그래서 흐름 하나는 링크 하나의 속도를 넘지 못한다.'],
          ['링크 하나 장애', 'NAS-A ↔ DSW-A1 링크가 끊긴다. Po는 남은 링크로 살아 있다. 그 링크를 쓰던 흐름은 남은 링크로 옮겨진다. 전체 용량은 절반이 된다.'],
          ['확인', 'NX-OS: show vpc, show port-channel summary, show spanning-tree summary.']
        ]
      },
      notExample: 'VRRP도 장비 두 대를 쓰지만 링크가 아니라 게이트웨이 주소를 이중화한다(덩어리 4). LACP·vPC는 L2 링크 묶음이고 VRRP는 L3 게이트웨이 역할이다.',
      use: [
        '구성도의 NAS ⇉ DC 스위치 쌍, DC 스위치 쌍 ⇉ L3 스위치 쌍 구간이 이 덩어리다.',
        '스위치 사이에 선 두 개를 그냥 연결하면 L2 루프가 생긴다. 이더넷 프레임에는 TTL이 없어서 브로드캐스트가 끝없이 돈다. STP는 포트 하나를 막아 루프를 끊지만 그 링크는 쉰다. LACP·vPC로 묶으면 STP는 묶음 전체를 링크 하나로 보므로 막을 가닥이 없다. 이 구성에서 STP는 잘못 꽂은 선 같은 실수에 대비하는 안전장치로 남는다.',
        'L3 스위치 쌍도 vPC 쌍이다. DSW-A1↔L3-A1, DSW-A1↔L3-A2, DSW-A2↔L3-A1, DSW-A2↔L3-A2 네 가닥이 양쪽에서 Po11 하나다. 각 쌍의 peer-keepalive는 관리 포트(mgmt0)로 주고받는다 (예시).',
        'NX-OS의 기본 STP는 Rapid PVST+다. 막아 둔 대체 포트가 있으면 쓰던 루트 포트가 끊길 때 타이머를 기다리지 않고 바로 전달로 바꾼다. 802.1D의 대기 타이머는 대비책으로만 쓰인다.',
        'vPC peer link가 끊기고 peer-keepalive는 살아 있으면 secondary 장비가 자기 vPC 포트를 모두 내린다. 루프와 플러딩을 막기 위해서다 (NX-OS).'
      ],
      misconceptions: [
        ['10G 두 개를 묶으면 파일 하나 복제도 20G로 간다.', '흐름 하나는 보통 멤버 링크 하나로 간다. 합계 20G는 여러 흐름이 나뉠 때의 이야기다.'],
        ['독립 스위치 두 대로 간 링크는 아무거나 LACP로 묶을 수 있다.', 'vPC·스택 같은 다중 섀시 기능이 있어야 한다. 없으면 별개의 묶음으로 설계한다.'],
        ['peer-keepalive로도 데이터가 흐른다.', 'peer-keepalive는 상태 메시지만 나른다. 데이터와 동기화 트래픽은 그 링크로 가지 않는다.'],
        ['STP가 막은 가닥이 열리려면 언제나 30초 넘게 걸린다.', '802.1D 타이머 이야기다. NX-OS 기본인 Rapid PVST+는 대체 포트를 바로 전달로 바꾸고, 지점 간 링크에서는 제안·동의로 타이머 없이 맞춘다.']
      ],
      definition: [
        ['active 모드는 협상을 시작한다. passive 모드는 받은 LACP 패킷에 응답만 한다. passive 포트끼리는 EtherChannel을 만들 수 없다.', 'Cisco Catalyst 9300 Layer 2 구성 가이드 (IOS XE 17.15) · Configuring EtherChannels'],
        ['EtherChannel은 링크를 잃으면 남은 링크로 부하를 다시 나눠 자동으로 복구한다.', 'Cisco Catalyst 9300 Layer 2 구성 가이드 (IOS XE 17.15) · Configuring EtherChannels'],
        ['vPC는 서로 다른 Nexus 장비 두 대에 물리적으로 연결된 링크를 세 번째 장비에게 Port-channel 하나로 보이게 한다. peer-keepalive 링크로는 데이터나 동기화 트래픽이 가지 않는다.', 'Cisco Nexus 9000 NX-OS Interfaces 구성 가이드 7.x · Configuring vPCs'],
        ['Rapid PVST+는 Cisco Nexus 장비의 기본 STP 프로토콜이다.', 'Cisco Nexus 3000·9000 NX-OS API 참조 7.x · Configuring STP'],
        ['루트 포트를 잃은 브리지는 가장 좋은 대체 포트를 바로 전달 상태로 둘 수 있다. 제안·동의 방식은 타이머에 기대지 않는다.', 'Cisco · Understanding Rapid Spanning Tree Protocol (802.1w), 문서 24062']
      ],
      diag: [
        { q: 'LACP 양쪽 포트를 모두 passive로 설정하면?',
          c: ['active끼리처럼 묶인다', '묶이지 않는다', '한쪽 링크만 묶인다'],
          a: 1,
          why: 'passive는 상대가 시작한 협상에 응답만 한다. 양쪽 다 기다리면 협상이 시작되지 않는다.',
          when: ['한쪽 이상이 active이면 묶인다.', '', '멤버별 설정이 서로 다를 때 일부만 묶일 수 있다. 양쪽 passive와는 다른 경우다.'] },
        { q: 'NAS-A가 DSW-A1, DSW-A2로 간 두 링크를 Port-channel 하나로 쓰려면 스위치 쪽에 무엇이 필요한가?',
          c: ['vPC 같은 다중 섀시 묶음 기능', 'STP 끄기', 'VRRP 그룹'],
          a: 0,
          why: '독립 스위치 두 대가 LACP 상대 하나처럼 보여야 한다. Cisco Nexus에서는 vPC가 이 일을 한다.',
          when: ['', 'STP를 끄면 루프 위험만 커진다. 묶음을 만들지 않는다.', 'VRRP는 게이트웨이 주소 이중화다. 링크를 묶지 않는다.'] }
      ],
      apply: { q: 'vPC peer link가 끊겼고 peer-keepalive는 정상이다. NX-OS에서 무엇이 일어나는가?',
        c: ['두 스위치 모두 vPC 포트를 유지한다', 'primary 스위치가 자기 vPC 포트를 내린다', 'secondary 스위치가 자기 vPC 포트를 모두 내린다'],
        a: 2,
        why: 'keepalive로 상대가 살아 있음을 안다. 두 장비가 따로 전달하면 루프와 플러딩이 생길 수 있어 secondary가 vPC 포트를 내린다.',
        when: ['peer link가 정상일 때의 상태다.', 'primary는 포트를 유지한다. 내리는 쪽은 secondary다.', ''] },
      explain: { prompt: 'NAS-A의 LACP 링크 하나(DSW-A1 쪽)가 끊겼을 때 무엇이 유지되고 무엇이 줄어드는지 2~3문장으로 쓰세요.',
        rubric: ['Port-channel(논리 링크)은 남은 멤버로 유지된다', '그 링크를 쓰던 흐름이 남은 링크로 옮겨진다(잠깐 손실이 있을 수 있다)', '전체 용량이 줄고, 흐름 하나의 최대 속도는 그대로 링크 하나 수준이다'] },
      next: ['LACP 타이머(fast/slow)와 장애 감지 시간', 'vPC 역할 우선순위, peer-gateway, 고아 포트(orphan port)', 'Port-channel 부하 분산 방식(src-dst-ip, src-dst-port) 고르기'],
      refs: [
        ['Cisco Catalyst 9300 Layer 2 Configuration Guide (IOS XE 17.15) — Configuring EtherChannels', 'https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-15/configuration_guide/lyr2/b_1715_lyr2_9300_cg/configuring_etherchannels.html'],
        ['Cisco Nexus 9000 NX-OS Interfaces Configuration Guide 7.x — Configuring vPCs', 'https://www.cisco.com/c/en/us/td/docs/switches/datacenter/nexus9000/sw/7-x/interfaces/configuration/guide/b_Cisco_Nexus_9000_Series_NX-OS_Interfaces_Configuration_Guide_7x/configuring_vpcs.html'],
        ['Cisco — Configuring STP (Nexus 3000·9000 NX-OS API Reference 7.x)', 'https://developer.cisco.com/docs/nx-os-n3k-n9k-api-ref-7-x/configuring-stp'],
        ['Cisco — Understanding Rapid Spanning Tree Protocol (802.1w), Document 24062', 'https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol/24062-146.html']
      ]
    },
    {
      id: 'c4', no: 4, title: '게이트웨이를 두 대로', tag: 'VRRP · VIP · mVRRP',
      prereq: ['c2'], modules: ['03', '06'], parts: ['l3', 'l-dsw-l3'],
      terms: [
        ['VRRP', 'Virtual Router Redundancy Protocol', '가상 라우터 이중화 프로토콜'],
        ['VIP', 'Virtual IP Address', '가상 IP 주소. 장비 두 대가 함께 맡는 게이트웨이 주소'],
        ['VRID', 'Virtual Router Identifier', '가상 라우터 번호'],
        ['mVRRP', 'Multi VRRP / Management VRRP', '여러 VRRP 그룹 운영, 또는 제품에 따라 대표 그룹에 여러 그룹을 묶는 기능'],
        ['Preempt', 'Preemption', '우선순위가 높은 장비가 돌아오면 Active를 되찾는 동작'],
        ['FHRP', 'First Hop Redundancy Protocol', '첫 홉 이중화 프로토콜. VRRP와 HSRP를 묶어 부르는 말']
      ],
      summary: 'VRRP(Virtual Router Redundancy Protocol, 가상 라우터 이중화 프로토콜)는 L3 장비 두 대가 가상 IP(VIP) 하나와 가상 MAC 하나를 함께 맡게 한다. 평소에는 Active 한 대가 응답하고, Active가 사라지면 Backup이 같은 VIP와 가상 MAC을 이어받는다. 이 구성의 L3 쌍은 Nexus vPC 쌍이라 Backup도 가상 MAC으로 온 패킷을 자기 라우팅 표로 전달한다(양쪽 전달).',
      why: '호스트에는 기본 게이트웨이를 하나만 적는다. 그 장비가 꺼지면 호스트는 원격 통신을 못 한다. VRRP는 호스트 설정을 바꾸지 않고 게이트웨이를 이중화한다.',
      structure: [
        'NAS-A (게이트웨이 = VIP 192.0.2.1) ─ARP→ 가상 MAC 00-00-5E-00-01-{VRID}',
        'L3-A1 (실제 192.0.2.2, 우선순위 110) = Active: ARP에 응답, 광고 전송',
        'L3-A2 (실제 192.0.2.3, 우선순위 100) = Backup: 광고를 듣는다. vPC 쌍이라 가상 MAC으로 온 패킷은 전달한다'
      ],
      example: {
        title: 'Active L3 스위치가 꺼질 때 (예시, VRID 10)',
        steps: [
          ['역할 정하기', 'VIP 192.0.2.1. L3-A1 우선순위 110, L3-A2는 기본값 100이다. 높은 L3-A1이 Active다.'],
          ['ARP', 'NAS-A가 192.0.2.1의 MAC을 ARP로 묻는다. Active만 가상 MAC으로 응답한다. Backup은 응답하지 않는다.'],
          ['광고', 'Active는 정해진 간격(기본 1초)으로 광고를 보낸다. Backup은 광고를 듣는다.'],
          ['전환', 'L3-A1이 꺼진다. Backup은 Active_Down_Interval(3 × 광고 간격 + Skew_Time) 동안 광고를 받지 못하면 Active가 된다. 이때 가상 MAC을 담은 gratuitous ARP를 보내 스위치가 가상 MAC의 위치를 다시 배우게 한다.'],
          ['호스트는 그대로', '새 Active도 같은 VIP와 같은 가상 MAC을 쓴다. NAS-A는 게이트웨이 설정도 ARP 항목도 바꿀 필요가 없다.'],
          ['vPC에서 달라지는 점', 'DC 스위치 쪽 Po11에서 L3-A1 가닥이 빠지면 모든 흐름이 L3-A2로 간다. L3-A2는 원래 가상 MAC 패킷을 전달하고 있었으므로, 데이터는 가닥이 빠지는 동안만 멈춘다. 약 3.6초 뒤의 역할 전환은 광고를 보내는 쪽을 바꾼다. vPC에서 VIP ARP 응답을 어느 쪽이 하는지는 확인 필요.']
        ]
      },
      notExample: 'VRRP는 경로를 계산하지 않는다. 어디로 보낼지는 라우팅(덩어리 5)이 정한다. Active가 살아 있어도 그 장비의 상위 링크가 끊기면 VRRP만으로는 모를 수 있다. 그래서 제품마다 인터페이스·경로 추적(track) 기능을 둔다.',
      use: [
        '구성도의 L3 스위치 쌍에서 VLAN마다 SVI에 VRRP 그룹을 둔다.',
        'mVRRP는 문서마다 뜻이 다르다. VLAN마다 독립 VRRP 그룹을 두고 Active를 나누는 구성(예: VLAN 10은 L3-A1, VLAN 20은 L3-A2)을 뜻하기도 하고, 제품에 따라 대표(Management) 그룹 하나의 상태에 여러 그룹을 묶는 기능을 뜻하기도 한다. 해당 제품 문서로 확인한다.',
        'NX-OS에서는 feature vrrpv3로 VRRPv3를 켠다. VRRP(버전 2)와 VRRPv3는 한 장비에서 함께 켤 수 없다.',
        '확인 명령 (Cisco NX-OS): show vrrpv3 brief, show vrrpv3 detail. 출력은 Active를 Primary라고 적는다.'
      ],
      misconceptions: [
        ['NAS의 게이트웨이에는 L3-A1의 실제 주소를 적는다.', 'VIP를 적는다. 실제 주소를 적으면 L3-A1이 꺼질 때 게이트웨이를 잃는다.'],
        ['VRRP가 전환되면 방화벽 세션도 넘어간다.', 'VRRP는 게이트웨이 주소 역할만 넘긴다. 세션 상태는 방화벽 HA의 일이다(덩어리 6).'],
        ['Master, Active, Primary는 다른 상태다.', '같은 역할이다. RFC 9568은 Active, NX-OS VRRPv3 출력은 Primary, 예전 장비 출력은 Master라고 적는다.'],
        ['Backup은 Active가 꺼질 때까지 아무것도 전달하지 않는다.', '일반 구성에서는 맞다. Nexus vPC 쌍에서는 Backup도 가상 MAC으로 온 패킷을 전달한다.']
      ],
      definition: [
        ['IPv4 가상 라우터 MAC 주소는 00-00-5E-00-01-{VRID} 형식이다.', 'RFC 9568 §7.3'],
        ['가상 라우터를 백업하는 라우터의 기본 우선순위는 100이다. 255는 그 IP 주소를 실제로 가진 라우터용이다. Preempt_Mode의 기본값은 True다. Advertisement_Interval 기본값은 100센티초(1초)다.', 'RFC 9568 §5.2.4, §6.1'],
        ['Active_Down_Interval = (3 × Active_Adver_Interval) + Skew_Time. Backup은 VIP에 대한 ARP 요청에 응답하면 안 되고, Active가 되면 가상 MAC을 담은 gratuitous ARP를 보낸다.', 'RFC 9568 §6.1, §6.4.2'],
        ['vPC 도메인의 Nexus 스위치는 기본으로 양쪽 FHRP 전달을 한다. HSRP Standby나 VRRP Backup인 쪽도 가상 MAC으로 온 패킷을 자기 라우팅 표로 전달한다.', 'Cisco · Understand Virtual Port Channel (vPC), 문서 217274'],
        ['NX-OS VRRPv3 기본값은 광고 간격 1000밀리초, 우선순위 100, 선점 켜짐, 선점 지연 0이다.', 'Cisco Nexus 3000·9000 NX-API REST 가이드 · Configuring VRRPv3']
      ],
      diag: [
        { q: 'NAS-A의 기본 게이트웨이로 적는 주소는? (VIP 192.0.2.1, L3-A1 .2, L3-A2 .3)',
          c: ['L3-A1의 실제 주소 192.0.2.2', 'VIP 192.0.2.1', '두 주소를 모두 적는다'],
          a: 1,
          why: '호스트는 VIP를 게이트웨이로 쓴다. 어느 장비가 Active여도 같은 주소로 보낸다.',
          when: ['VRRP가 없는 단일 게이트웨이 구성에서는 실제 주소를 적는다. 그러면 그 장비 장애 때 게이트웨이를 잃는다.', '', '일반 호스트의 기본 게이트웨이는 하나다.'] },
        { q: 'VRRP Backup은 무엇을 근거로 Active가 사라졌다고 판단하는가?',
          c: ['NAS-A의 ARP 요청이 늘어난 것', 'OSPF 이웃이 끊긴 것', '정해진 시간 동안 Active의 광고를 받지 못한 것'],
          a: 2,
          why: 'Backup은 Active_Down_Interval 동안 광고가 없으면 Active가 된다.',
          when: ['ARP 요청은 호스트의 동작이다. VRRP 역할 판단에 쓰지 않는다.', 'OSPF는 경로 계산 프로토콜이다. 추적 기능으로 우선순위에 반영할 수는 있지만 기본 판단 근거는 광고다.', ''] }
      ],
      apply: { q: 'L3-A1(우선순위 110)이 장애 뒤 복구되었다. Preempt 설정은 기본값이다. 어떻게 되는가?',
        c: ['L3-A1이 다시 Active가 된다', 'L3-A2가 계속 Active다', '두 대 모두 Active가 된다'],
        a: 0,
        why: 'Preempt_Mode 기본값은 True다. 우선순위가 높은 L3-A1이 Active를 되찾는다.',
        when: ['', 'Preempt를 끈 경우에 맞다.', '두 장비가 서로의 광고를 못 받는 경우(예: 두 장비 사이 L2 경로 단절)에 생길 수 있는 비정상 상태다.'] },
      explain: { prompt: 'L3-A1(Active)이 꺼졌을 때 NAS-A가 게이트웨이 설정을 바꾸지 않아도 되는 이유를 2~3문장으로 쓰세요.',
        rubric: ['NAS-A는 실제 주소가 아니라 VIP를 게이트웨이로 쓴다', 'Backup이 정해진 시간 동안 광고를 받지 못하면 Active가 된다', '새 Active가 같은 VIP와 같은 가상 MAC을 쓰므로 NAS-A의 ARP 항목도 그대로 맞다'] },
      next: ['VRRP object tracking으로 우선순위 낮추기', 'HSRP와 VRRP 비교(타이머, 가상 MAC, 용어)', 'vPC peer-gateway가 막는 손실(상대 장비의 실제 MAC으로 온 패킷)'],
      refs: [
        ['RFC 9568 — Virtual Router Redundancy Protocol (VRRP) Version 3', 'https://www.rfc-editor.org/rfc/rfc9568.html'],
        ['Cisco — Understand Virtual Port Channel (vPC), Document 217274', 'https://www.cisco.com/c/en/us/support/docs/ios-nx-os-software/nx-os-software/217274-understand-virtual-port-channel-vpc-en.html'],
        ['Cisco — Configuring VRRPv3 (Nexus 3000·9000 NX-API REST Guide)', 'https://developer.cisco.com/docs/cisco-nexus-3000-and-9000-series-nx-api-rest-sdk-user-guide-and-api-reference/latest/configuring-vrrpv3']
      ]
    },
    {
      id: 'c5', no: 5, title: '경로를 스스로 찾기', tag: '라우팅 테이블 · OSPF · ECMP',
      prereq: ['c2'], modules: ['04', '05'], parts: ['l3', 'fw', 'l-l3-fw', 'l-fw-wan'],
      terms: [
        ['OSPF', 'Open Shortest Path First', '최단 경로 우선 라우팅 프로토콜'],
        ['LSA', 'Link-State Advertisement', '링크 상태 광고'],
        ['LSDB', 'Link-State Database', '링크 상태 데이터베이스'],
        ['SPF', 'Shortest Path First', '최단 경로 계산'],
        ['ECMP', 'Equal-Cost Multi-Path', '비용이 같은 여러 경로를 함께 쓰기']
      ],
      summary: '라우터는 라우팅 테이블에서 목적 IP와 가장 길게 일치하는 경로를 골라 그 다음 홉으로 보낸다. OSPF(Open Shortest Path First, 최단 경로 우선)는 이웃과 링크 정보를 나눠 각 라우터가 최단 경로를 스스로 계산하게 한다.',
      why: 'L3 스위치가 DR센터 대역(198.51.100.0/24)으로 가는 길을 알아야 복제가 된다. 장애 때 경로가 바뀌는 것은 OSPF가 다시 계산하기 때문이다.',
      structure: [
        '이웃 찾기: Hello → 조건(Area, 타이머, 인증, MTU 등)이 맞으면 이웃',
        '지도 맞추기: LSA 교환 → 같은 LSDB → Full',
        '계산: SPF → 비용 합이 가장 작은 경로 → 라우팅 테이블'
      ],
      example: {
        title: 'L3-A1이 DR 대역으로 가는 경로를 정하기 (예시)',
        steps: [
          ['이웃 되기', 'L3-A1이 상위 방향 routed port 두 개(경로 X, 경로 Y)로 Hello를 보낸다. 조건이 맞는 상대와 이웃이 된다.'],
          ['정보 맞추기', '이웃과 LSA를 주고받아 같은 LSDB를 갖는다. 상태가 Full이 된다.'],
          ['비용 계산', '각 인터페이스에는 비용이 있다. SPF로 198.51.100.0/24까지 비용 합을 계산한다. 경로 X도 20, 경로 Y도 20이다.'],
          ['둘 다 쓰기', '비용이 같으므로 두 경로를 모두 라우팅 테이블에 넣는다(ECMP). 흐름마다 둘 중 하나로 간다.'],
          ['한쪽 장애', '경로 X 링크가 끊긴다. 그쪽 이웃이 사라지고 SPF를 다시 계산한다. 이제 경로 Y만 남는다.']
        ]
      },
      notExample: 'VRRP는 게이트웨이 역할을 고를 뿐 경로를 계산하지 않는다. LACP로 묶은 Port-channel은 L3에서 링크 하나, 다음 홉 하나다. ECMP와 다르다.',
      use: [
        '구성도의 L3 스위치 ↔ 방화벽 ↔ DR 회선 구간에서 경로가 정해진다. 방화벽 HA 방식에 따라 실제 이웃 구성은 달라진다(덩어리 6).',
        '확인 명령 (Cisco NX-OS): show ip ospf neighbors, show ip ospf interface, show ip route 198.51.100.0/24'
      ],
      misconceptions: [
        ['포트가 Up이면 OSPF도 Full이다.', 'Area, 타이머, 인증, MTU, 네트워크 유형 같은 조건이 맞아야 Full이 된다.'],
        ['2-Way 상태는 항상 장애다.', '브로드캐스트 네트워크에서 DR(Designated Router)이 아닌 라우터끼리는 2-Way가 정상일 수 있다. 모든 이웃 쌍이 adjacency가 되지는 않는다.'],
        ['ECMP 두 경로는 정확히 반씩 쓴다.', '흐름 단위로 나누므로 흐름 수와 크기에 따라 치우칠 수 있다.']
      ],
      definition: [
        ['각 라우터 인터페이스의 출력 쪽에 비용이 붙는다. 비용이 낮을수록 그 인터페이스가 데이터 트래픽을 나를 가능성이 크다.', 'RFC 2328 §2.1.2'],
        ['OSPF는 비용이 같은 여러 경로(equal-cost multipath)를 지원한다. 모든 이웃 쌍이 adjacency가 되지는 않는다.', 'RFC 2328 Abstract, §1.2']
      ],
      diag: [
        { q: '목적지 198.51.100.10에 대해 198.51.100.0/24 경로와 0.0.0.0/0 경로가 모두 있다. 라우터는 어느 것을 쓰는가?',
          c: ['먼저 배운 경로', '0.0.0.0/0 기본 경로', '198.51.100.0/24 경로'],
          a: 2,
          why: '라우터는 목적 IP와 가장 길게 일치하는 경로를 고른다. /24가 /0보다 길다.',
          when: ['배운 순서는 경로 선택 기준이 아니다.', '/24 경로가 없을 때 맞다.', ''] },
        { q: 'OSPF에서 각 라우터가 최단 경로를 정하는 기준은?',
          c: ['경로 위 인터페이스 비용의 합', '거쳐 가는 라우터 수(홉 수)', '이웃이 광고를 보낸 순서'],
          a: 0,
          why: 'SPF는 링크 비용의 합이 가장 작은 경로를 고른다.',
          when: ['', 'RIP 같은 거리 벡터 프로토콜의 기준이다.', '광고 순서는 계산 기준이 아니다.'] }
      ],
      apply: { q: 'OSPF 이웃이 ExStart/Exchange 상태에서 멈춘다. 물리 링크는 Up이다. 먼저 무엇을 확인하는가?',
        c: ['VRRP 우선순위', '양쪽 인터페이스 MTU가 같은지', 'LACP 모드가 active인지'],
        a: 1,
        why: 'Database Description 교환 단계에서 멈추는 흔한 원인은 MTU 불일치다. show ip ospf interface와 인터페이스 MTU를 비교한다.',
        when: ['VRRP는 OSPF 인접에 관여하지 않는다.', '', 'LACP 문제라면 물리·논리 링크 자체가 내려가거나 Po가 안 묶인다.'] },
      explain: { prompt: 'DR 대역으로 가는 경로 X의 링크가 끊겼을 때 L3-A1의 라우팅이 바뀌는 과정을 2~3문장으로 쓰세요.',
        rubric: ['그 링크의 OSPF 이웃이 사라진다(또는 링크 다운을 감지한다)', '링크 상태가 바뀌어 SPF를 다시 계산한다', '남은 경로 Y가 라우팅 테이블에 남아 그쪽으로 보낸다'] },
      next: ['OSPF LSA 유형(1, 2, 3, 5)과 Area 설계', 'BFD(Bidirectional Forwarding Detection)로 장애 감지 줄이기', '경로 요약과 기본 경로 주입'],
      refs: [
        ['RFC 2328 — OSPF Version 2', 'https://www.rfc-editor.org/rfc/rfc2328.html']
      ]
    },
    {
      id: 'c6', no: 6, title: '방화벽 두 대', tag: 'Stateful · Failover · 세션 동기화',
      prereq: ['c5'], modules: ['07'], parts: ['fw', 'l-fw-pair'],
      terms: [
        ['HA', 'High Availability', '고가용성'],
        ['Stateful', 'Stateful inspection', '연결 상태를 기억하고 검사하는 방식'],
        ['Failover', 'Failover', '대기 장비로 역할을 넘기는 일'],
        ['ASA', 'Adaptive Security Appliance', 'Cisco 방화벽 제품군']
      ],
      summary: '상태 기반 방화벽은 연결마다 상태(세션)를 기억하고, 돌아오는 패킷이 그 세션에 맞으면 통과시킨다. 두 대를 Active/Standby로 묶으면 Active 장애 때 Standby가 Active의 IP와 MAC을 이어받는다. 기존 연결을 유지하려면 세션 상태를 미리 넘겨 둬야 한다(stateful failover).',
      why: '복제 트래픽은 방화벽을 지난다. 방화벽 전환 뒤 기존 복제 연결이 살아남는지는 세션 상태 동기화에 달렸다.',
      structure: [
        'FW-A1 (Active) ─ failover link: hello·상태 확인·설정 복제 ─ FW-A2 (Standby)',
        'FW-A1 ─ state link: 연결별 상태 정보 ─ FW-A2',
        '평소 트래픽은 Active 한 대만 처리한다'
      ],
      example: {
        title: '복제 연결이 지나는 방화벽이 바뀔 때 (예시, Cisco ASA Active/Standby)',
        steps: [
          ['세션 기록', 'NAS-A → NAS-B 복제 TCP 연결이 FW-A1을 지난다. FW-A1이 세션 표에 연결을 기록한다.'],
          ['생존 확인', 'FW-A1과 FW-A2가 failover link로 hello를 계속 주고받는다.'],
          ['상태 넘기기', 'stateful failover가 켜져 있으면 FW-A1이 연결별 상태를 state link로 FW-A2에 계속 보낸다.'],
          ['전환', 'FW-A1이 꺼진다. FW-A2가 Active가 되고 FW-A1이 쓰던 IP와 MAC을 이어받는다. 주변 장비는 같은 주소로 계속 보낸다.'],
          ['결과', 'FW-A2의 세션 표에 연결이 있으므로 지원되는 연결은 다시 맺지 않고 이어질 수 있다. stateful failover가 없으면 모든 연결이 끊기고 다시 맺어야 한다.']
        ]
      },
      notExample: 'VRRP 전환은 게이트웨이 주소 역할만 넘긴다. 연결 상태는 넘기지 않는다. 방화벽 HA는 주소 역할과 세션 상태를 함께 다룬다.',
      use: [
        '구성도의 방화벽 쌍이 이 덩어리다. 쌍 사이 선은 데이터 선이 아니라 failover link와 state link다.',
        '모든 상태가 복제되지는 않는다. Cisco ASA 문서는 사용자 인증(uauth) 표와 DHCP 임대 정보 등은 복제하지 않는다고 적는다.',
        '확인 명령 (Cisco ASA): show failover, show conn count'
      ],
      misconceptions: [
        ['HA가 정상이면 기존 연결은 반드시 유지된다.', 'state link 설정과 복제 범위에 따라 다르다. 전환 중 손실과 경로 수렴도 영향을 준다.'],
        ['Active/Active는 항상 50:50으로 나눈다.', '역할·세션 소유·경로 설계에 따라 달라진다.'],
        ['비대칭 경로는 항상 오류다.', '같은 상태 처리 영역을 지나거나 제품이 비대칭을 지원하면 정상일 수 있다. 지원 설계를 확인한다.']
      ],
      definition: [
        ['failover link는 failover 쌍의 두 장비가 계속 통신하는 수단이다. stateful failover link는 연결 상태 정보를 장비 사이에 전달한다.', 'Cisco Secure Firewall ASA 9.19 General Operations CLI 구성 가이드 · Failover for High Availability'],
        ['stateful failover가 없으면 failover 때 모든 활성 연결이 끊긴다. Active/Standby에서는 한 장비가 Active로 트래픽을 처리하고, failover 때 Standby가 실패한 장비의 IP와 MAC 주소를 이어받는다.', 'Cisco Secure Firewall ASA 9.19 General Operations CLI 구성 가이드 · Failover for High Availability']
      ],
      diag: [
        { q: '상태 기반 방화벽이 돌아오는 응답 패킷을 통과시키는 근거는?',
          c: ['세션 표에 그 연결이 있다', '패킷에 응답이라는 표시가 있다', '출발지 MAC이 알려진 장비다'],
          a: 0,
          why: '방화벽은 나간 연결을 세션 표에 기록하고, 돌아오는 패킷이 그 세션에 맞는지 본다.',
          when: ['', 'TCP 플래그는 판단에 쓰이지만 그것만으로 통과시키지 않는다. 세션과 맞아야 한다.', 'MAC은 L2 정보다. 방화벽 정책 판단의 근거가 아니다.'] },
        { q: 'Active/Standby 방화벽 쌍에서 평소 트래픽을 처리하는 장비는?',
          c: ['두 대가 반씩', 'Standby', 'Active 한 대'],
          a: 2,
          why: 'Active/Standby에서는 Active 한 대가 트래픽을 처리하고 Standby는 대기한다.',
          when: ['Active/Active 구성이고 설계가 그렇게 나눌 때 가깝다.', 'Standby는 전환 전에는 트래픽을 처리하지 않는다.', ''] }
      ],
      apply: { q: 'stateful failover 없이 FW-A1에서 FW-A2로 전환되었다. 진행 중이던 복제 TCP 연결은?',
        c: ['끊긴다. 복제 기능이 연결을 다시 맺어야 한다', '그대로 이어진다', 'VRRP가 세션을 넘겨주므로 이어진다'],
        a: 0,
        why: 'Standby에 세션 상태가 없으므로 전환 때 모든 활성 연결이 끊긴다.',
        when: ['', 'stateful failover가 켜져 있고 그 연결이 복제 대상일 때 맞다.', 'VRRP는 세션 상태를 다루지 않는다.'] },
      explain: { prompt: 'FW-A1이 꺼졌을 때 기존 복제 연결이 끊기지 않으려면 무엇이 필요한지 2~3문장으로 쓰세요.',
        rubric: ['방화벽은 연결마다 세션 상태를 기억한다', 'Standby가 그 세션 상태를 미리 받아 둬야 한다(stateful failover, state link)', '전환 때 Standby가 Active의 IP와 MAC을 이어받아 주변 장비가 설정을 바꾸지 않는다'] },
      next: ['Active/Active와 컨텍스트(context) 구성', 'failover 조건: 인터페이스 감시(monitor)와 hold time', '방화벽에서 OSPF와 HA를 함께 쓸 때의 주의점'],
      refs: [
        ['Cisco Secure Firewall ASA 9.19 General Operations CLI Configuration Guide — Failover for High Availability', 'https://www.cisco.com/c/en/us/td/docs/security/asa/asa919/configuration/general/asa-919-general-config/ha-failover.html']
      ]
    },
    {
      id: 'c7', no: 7, title: '복제 흐름이 망을 건너는 방식', tag: 'NAS · 복제 TCP 연결 · 대역과 왕복 지연',
      prereq: ['c2'], modules: ['08', '09'], parts: ['nas', 'nasb', 'repl', 'wan'],
      terms: [
        ['NAS', 'Network Attached Storage', '네트워크 연결 스토리지'],
        ['TCP', 'Transmission Control Protocol', '전송 제어 프로토콜'],
        ['RTT', 'Round-Trip Time', '왕복 지연']
      ],
      summary: '복제는 NAS-A(Network Attached Storage, 네트워크 연결 스토리지)가 바뀐 데이터를 NAS-B로 계속 보내는 일이다. 네트워크 입장에서 복제는 NAS-A와 NAS-B 사이에 오래 유지되는 TCP(Transmission Control Protocol, 전송 제어 프로토콜) 연결이다. 구성도의 점선은 논리 흐름이고, 실제 패킷은 덩어리 1~6의 장비를 모두 지난다.',
      why: '복제망이 할 일은 이 TCP 흐름이 끊기지 않고 제 속도로 흐르게 하는 것이다. 끊기지 않게 하는 것은 덩어리 3~6의 이중화다. 속도를 정하는 것은 회선 대역, 왕복 지연, TCP 창 크기다.',
      structure: [
        'NAS-A ─복제 TCP 연결→ DC 스위치 → L3(VIP) → 방화벽 → 복제 회선 → … → NAS-B',
        '방화벽: 복제 포트를 허용하는 정책 + 연결마다 만드는 세션 상태',
        '한 연결의 최대 속도 ≈ min(회선 대역, TCP 창 크기 ÷ 왕복 지연)'
      ],
      example: {
        title: '복제 연결이 열리고 흐르기까지 (예시)',
        steps: [
          ['연결', 'NAS-A가 NAS-B(198.51.100.10)의 복제 포트로 TCP 연결을 연다. 3-way handshake 패킷도 덩어리 1~6의 경로를 그대로 지난다.'],
          ['방화벽', 'FW-A1은 정책이 이 포트를 허용하는지 보고, 허용하면 세션을 만든다. 이후 같은 연결의 패킷은 이 세션으로 통과한다.'],
          ['전송', 'NAS-A는 창 크기만큼 보내고 NAS-B의 ACK를 기다린다. ACK가 돌아오는 데 왕복 지연만큼 걸린다.'],
          ['속도 한계', '창이 64KB이고 왕복 지연이 10ms면 한 연결은 1초에 최대 약 6.4MB, 약 52Mbps밖에 못 보낸다. 회선이 1G여도 마찬가지다.'],
          ['확인', '복제가 정상인지는 NAS의 복제 상태(진행률, 마지막 전송 시각)와 방화벽 세션 표의 TCP 연결로 본다.']
        ]
      },
      notExample: '이 복제망은 재해 때 서비스망을 넘겨받는 전환 설계가 아니다. 서비스 전환과 복구 목표는 이 경로의 범위 밖이다. 여기서는 "복제 TCP 흐름이 끊기지 않고 제 속도로 흐르는가"만 본다.',
      use: [
        '구성도에서 NAS-A ⇢ NAS-B 점선은 논리 흐름이다. 물리적으로는 모든 장비를 지난다. 그래서 복제는 앞 덩어리 전부를 한 번에 쓰는 시험 대상이다.',
        '복제 정상 여부는 ping이 아니라 NAS의 복제 상태와 TCP 연결로 본다. ping 성공은 ICMP 성공일 뿐이다.',
        '회선은 남는데 복제가 느리면 RTT(Round-Trip Time, 왕복 지연)와 TCP 창 크기부터 의심한다.'
      ],
      misconceptions: [
        ['ping이 되면 복제도 정상이다.', 'ping은 ICMP다. 복제는 TCP 연결, 복제 포트, 방화벽 정책, NAS 상태가 모두 맞아야 한다.'],
        ['회선을 두 배로 늘리면 복제도 두 배 빨라진다.', '한 TCP 연결은 창 크기 ÷ 왕복 지연보다 빨리 보낼 수 없다. 이 한계에 걸려 있으면 회선을 늘려도 그대로다.'],
        ['방화벽이 ping을 허용하면 복제도 지나간다.', '방화벽 정책은 프로토콜과 포트마다 따로 정한다. ICMP 허용과 복제 포트 허용은 별개다.']
      ],
      definition: [
        ['TCP 성능 문제는 대역폭 × 지연 곱이 클 때 생긴다. TCP 헤더는 받는 창 크기를 16비트 필드로 알리므로, 쓸 수 있는 가장 큰 창은 2^16 = 64KiB다(창 확장 옵션이 없을 때).', 'RFC 7323 §1.1'],
        ['Window(16비트): 확인 응답 필드가 가리키는 바이트부터, 이 세그먼트를 보낸 쪽이 받아들일 수 있는 데이터 바이트 수. 창 확장을 쓰면 값이 자리 이동된다.', 'RFC 9293 §3.1']
      ],
      diag: [
        { q: '네트워크 입장에서 NAS 복제는 무엇인가?',
          c: ['NAS-A와 NAS-B가 주고받는 ICMP 요청과 응답', 'NAS-A와 NAS-B 사이의 TCP 연결', '스위치끼리 주고받는 제어 프레임'],
          a: 1,
          why: '복제 데이터는 TCP 연결로 오간다. 그래서 TCP 연결, 포트, 방화벽 세션이 모두 맞아야 흐른다.',
          when: ['ping이 이것이다. 복제 데이터는 ICMP로 오가지 않는다.', '', 'LACP, VRRP 광고 같은 것이다. 복제 데이터가 아니다.'] },
        { q: '창 크기 64KB, 왕복 지연 10ms인 TCP 연결 하나가 낼 수 있는 최대 속도에 가장 가까운 것은?',
          c: ['약 52Mbps', '약 6.4Gbps', '회선 대역과 같다'],
          a: 0,
          why: '64KB를 보내고 10ms마다 ACK를 받으므로 1초에 약 6.4MB, 약 52Mbps다.',
          when: ['', '바이트와 비트, 밀리초 단위를 다시 계산해 보자.', '창 ÷ 왕복 지연이 회선 대역보다 작으면 그쪽이 한계다.'] }
      ],
      apply: { q: '복제 회선을 1G에서 10G로 늘렸는데 복제 속도가 거의 그대로다. 경로와 장비는 모두 정상이다. 먼저 볼 것은?',
        c: ['VRRP 우선순위', 'TCP 창 크기와 왕복 지연', '스위치 MAC 주소 표 크기'],
        a: 1,
        why: '한 연결의 속도가 창 ÷ 왕복 지연에 걸려 있으면 회선을 늘려도 빨라지지 않는다.',
        when: ['VRRP는 어느 게이트웨이가 일할지만 정한다. 속도와 관계없다.', '', 'MAC 표가 차면 플러딩이 늘 수는 있지만, 경로가 정상이면 처리량을 묶는 원인이 아니다.'] },
      explain: { prompt: '복제가 정상인지 ping만으로 판단하면 안 되는 이유와, 회선을 늘려도 복제가 빨라지지 않을 수 있는 이유를 2~3문장으로 쓰세요.',
        rubric: ['ping은 ICMP라서 복제 TCP 연결, 포트, 방화벽 정책, NAS 상태를 보여 주지 않는다', '한 TCP 연결의 속도는 창 크기 ÷ 왕복 지연을 넘지 못한다', '그래서 회선이 남아도 창이 작거나 지연이 크면 느리다'] },
      next: ['TCP 창 확장(window scale)과 NAS의 다중 연결 설정', 'QoS로 복제 트래픽과 다른 트래픽 나누기', 'MTU와 단편화가 복제 처리량에 주는 영향'],
      refs: [
        ['RFC 7323 — TCP Extensions for High Performance', 'https://www.rfc-editor.org/rfc/rfc7323'],
        ['RFC 9293 — Transmission Control Protocol (TCP)', 'https://www.rfc-editor.org/rfc/rfc9293']
      ]
    }
  ],
  // Phase 2: open problems. No answers on the page. Rubrics live in ai/RUBRICS.md for the tutor only.
  problems: [
    { id: 'P1', title: 'NAS 링크 하나', chunks: ['c1', 'c3', 'c7'],
      situation: 'NAS-A ↔ DSW-A1 링크 하나가 끊긴다. 나머지는 모두 정상이다.',
      task: '복제 트래픽이 어디로 흐르는지 그리고, 줄어드는 것과 유지되는 것을 적고, 확인할 명령 2개를 고른다.' },
    { id: 'P2', title: 'DC 스위치 한 대 전체', chunks: ['c1', 'c3', 'c4'],
      situation: 'DSW-A1이 전원 장애로 완전히 꺼진다.',
      task: 'NAS 쪽 Port-channel, L3 스위치 쪽 연결, 게이트웨이 도달성에 각각 무슨 일이 생기는지 순서대로 설명한다.' },
    { id: 'P3', title: 'peer-keepalive만 끊김', chunks: ['c3'],
      situation: 'vPC peer link는 정상이고 peer-keepalive 링크만 끊긴다.',
      task: '지금 데이터 전달에 영향이 있는지 판단하고, 이 상태에서 다음 장애가 겹치면 어떤 위험이 생기는지 설명한다.' },
    { id: 'P4', title: 'VRRP Active 전원 장애', chunks: ['c2', 'c4'],
      situation: 'L3-A1(VRRP Active)이 꺼진다. 복제는 진행 중이다.',
      task: 'NAS-A의 패킷이 다시 흐르기까지 일어나는 일을 시간 순서로 적고, 손실이 생기는 구간과 그 길이를 정하는 값을 찾는다.' },
    { id: 'P5', title: 'Active는 살았는데 위가 끊김', chunks: ['c4', 'c5'],
      situation: 'L3-A1은 살아 있고 VRRP Active다. 그런데 L3-A1의 상위(방화벽 방향) 링크가 모두 끊긴다.',
      task: '복제 트래픽이 어떻게 되는지 설명하고, 이 상황을 설계로 막는 방법 2가지를 제안한다.' },
    { id: 'P6', title: '방화벽 전환 중 멈춤', chunks: ['c5', 'c6'],
      situation: 'stateful failover가 켜진 상태에서 FW-A1이 꺼진다. 복제가 몇 초 멈췄다가 이어졌다.',
      task: '멈춘 동안 어느 장비에서 무엇이 일어났는지 가설을 세우고, 각 가설을 확인할 근거(명령·로그)를 짝지어 적는다.' },
    { id: 'P7', title: '회선은 넓혔는데 복제가 그대로', chunks: ['c7'],
      situation: '복제 회선을 1G에서 10G로 늘렸다. 경로와 장비는 모두 정상인데 복제 처리량은 거의 그대로다. 회선 왕복 지연은 크다.',
      task: '처리량을 묶는 원인 가설 2개를 세우고, 각각 확인할 근거와 개선 방법을 짝지어 적는다.' },
    { id: 'P8', title: '단일 장애 시험 항목 하나 쓰기', chunks: ['c3', 'c4', 'c5', 'c6', 'c7'],
      situation: '단일 장애 시험에서 "DSW-A2 ↔ L3-A2 링크 차단" 항목을 맡았다.',
      task: '시험 절차, 기대 결과(경로·손실·복제 상태), 확인 명령, 원복 절차, 합격 기준을 표로 쓴다.' },
    { id: 'P9', title: '응답이 다른 방화벽으로', chunks: ['c5', 'c6'],
      situation: '(가정) 방화벽이 Active/Active로 바뀌었다. 복제 요청은 FW-A1을, 응답은 FW-A2를 지난다.',
      task: '어떤 문제가 생길 수 있는지 설명하고, 정상으로 만드는 조건을 2가지 든다.' },
    { id: 'P10', title: 'VLAN마다 Active를 나눈 구성', chunks: ['c4'],
      situation: 'VLAN 10은 L3-A1이, VLAN 20은 L3-A2가 VRRP Active다. L3-A2가 꺼진다.',
      task: '어느 VLAN이 영향을 받는지, 어떤 일이 일어나는지 설명하고, 이 구성을 쓰는 이유를 적는다.' }
  ]
};

// Diagram parts: label, chunks that explain it, and a "what if this breaks?" question (no answer).
window.drPathData.parts = {
  'nas': ['NAS-A · 본센터 NAS', ['c1', 'c3', 'c7'], 'NAS-A가 보내는 복제 프레임의 출발 MAC과 목적 MAC은 각각 무엇인가?'],
  'l-nas-dsw': ['NAS-A ⇉ DC 스위치 · LACP Po10', ['c3'], '이 두 선 중 하나가 끊기면 무엇이 유지되고 무엇이 줄어드는가?'],
  'dsw': ['DSW-A1 · DSW-A2 · DC 스위치 쌍 (vPC)', ['c1', 'c3'], 'DSW-A1이 통째로 꺼지면 NAS-A는 그것을 어떻게 알아채는가?'],
  'l-dsw-peer': ['peer link · peer-keepalive', ['c3'], 'peer link와 peer-keepalive 중 하나만 끊기면 각각 어떻게 다른가?'],
  'l-dsw-l3': ['DC 스위치 쌍 ⇉ L3 스위치 쌍 · 양쪽 vPC Po11 (트렁크 4가닥)', ['c1', 'c3'], '이 구간에는 VLAN 10 프레임에 태그가 붙어 있는가?'],
  'l-l3-peer': ['L3 쌍 peer link · peer-keepalive', ['c3', 'c4'], 'L3 쌍의 peer link만 끊기면 NAS-A가 보낸 패킷은 어느 L3로만 가게 되는가?'],
  'l3': ['L3-A1 · L3-A2 · SVI, VRRP, vPC 쌍', ['c2', 'c3', 'c4', 'c5'], 'L3-A1이 꺼지면 NAS-A의 ARP 캐시는 바뀌어야 하는가?'],
  'l-l3-fw': ['L3 스위치 → 방화벽 · routed port · OSPF', ['c2', 'c5'], 'L3-A1의 이 링크만 끊기고 L3-A1은 살아 있다면 무슨 일이 생기는가?'],
  'fw': ['FW-A1 · FW-A2 · Active/Standby', ['c6'], 'FW-A1이 꺼지는 순간 진행 중인 복제 연결은 어떻게 되는가?'],
  'l-fw-pair': ['failover link · state link', ['c6'], 'state link만 끊기면 평소 트래픽과 다음 전환은 각각 어떻게 되는가?'],
  'l-fw-wan': ['방화벽 → DR 회선', ['c5', 'c7'], '이 회선 속도가 절반이 되면 복제 처리량은 언제 줄고 언제 그대로인가?'],
  'wan': ['DR 회선', ['c5', 'c7'], '이 회선의 왕복 지연이 커지면 복제 TCP 연결의 속도는 왜 떨어질 수 있는가?'],
  'nasb': ['NAS-B · DR센터 NAS', ['c2', 'c7'], 'NAS-B에서 복제가 정상인지 무엇으로 확인하는가? ping으로 충분한가?'],
  'repl': ['NAS-A ⇢ NAS-B · 복제 흐름 (논리 흐름)', ['c7'], '이 점선 흐름은 실제로 어떤 장비들을 지나는가?']
};
