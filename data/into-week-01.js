'use strict';
// into concept.md: definitions explain mechanisms; reference locations are separate.
globalThis.academyIntoWeek01 = {
  "w01-d01/am": {
    "title": "계층과 주소",
    "summary": "계층은 통신에 필요한 기능을 나누고 각 계층은 자신의 헤더를 사용한다.",
    "why": "주소와 포트를 혼동하면 장애가 발생한 계층을 잘못 판단한다.",
    "structure": "응용 데이터 → TCP 세그먼트 → IPv4 패킷 → Ethernet 프레임",
    "example": "(예시) TCP 기반 HTTPS: 요청 준비 → 목적지 포트 443 → 서버 IP 198.51.100.20 → 다음 홉 MAC.",
    "boundary": "포트는 링크 주소가 아니다. TCP 포트는 전송 계층의 서비스 종단을 구분한다.",
    "use": "웹 장애 시 링크, IP 경로, TCP 연결, 응용 응답을 별도로 확인한다.",
    "second": "UDP 기반 서비스라면 전송 헤더와 포트가 달라지지만 IP 경로와 링크 전달은 여전히 필요하다.",
    "misconception": "OSI 7계층과 TCP/IP 4계층은 일대일 대응이 아니다.",
    "definition": "응용 계층은 서비스 데이터를 만든다. 전송 계층의 TCP(Transmission Control Protocol, 전송 제어 프로토콜)는 출발지·목적지 포트 등으로 통신 종단을 구분한다. IP(Internet Protocol, 인터넷 프로토콜)는 목적지 IP를 기준으로 네트워크 간 전달을 지원한다. Ethernet은 현재 링크의 다음 수신자에게 프레임을 전달한다. 원격 서버에 보낼 때 서버 IP와 게이트웨이 MAC(Media Access Control, 매체 접근 제어) 주소는 서로 다른 대상이다.",
    "limit": "HTTP/3는 QUIC/UDP를 사용할 수 있으므로 모든 HTTPS가 TCP라는 결론은 틀리다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc1122",
      "https://www.rfc-editor.org/rfc/rfc9293"
    ],
    "english": "Use the destination IP address to identify the remote host. Use the next-hop MAC address on the local link.",
    "terms": [
      [
        "Layer",
        "계층",
        "Identify the layer that uses the port."
      ],
      [
        "Segment",
        "세그먼트",
        "Inspect the TCP segment."
      ],
      [
        "Next hop",
        "다음 홉",
        "Select the next hop."
      ]
    ],
    "question": "TCP 기반 HTTPS의 첫 Ethernet 프레임에서 목적지 포트 443과 목적지 MAC은 어떤 역할인가?",
    "answer": "443은 TCP 서비스 종단을 구분하고 MAC은 현재 링크의 다음 수신자를 지정한다.",
    "englishKo": "원격 호스트는 목적지 IP 주소로 식별한다. 로컬 링크에서는 다음 홉 MAC 주소를 사용한다.",
    "examEnglish": {
      "question": "For a TCP-based HTTPS request to a remote server, identify the address used in the first Ethernet frame.",
      "translation": "원격 서버로 가는 TCP 기반 HTTPS 요청의 첫 Ethernet 프레임에 쓰이는 목적지 주소를 식별하세요.",
      "intent": "Identify → 특정 값이나 필드를 답한다. first Ethernet frame은 현재 링크만을 묻는 조건이다.",
      "answer": "The next-hop MAC address. 최종 서버의 IPv4 주소와 구분한다."
    },
    "referenceNote": "RFC 1122 1.1.3절은 링크·IP·전송 계층을 설명한다. RFC 9293 3.1절에 TCP 헤더 필드가 정의된다. Ethernet 프레임은 IP 패킷을 운반한다."
  },
  "w01-d01/pm": {
    "title": "첫 홉과 ARP",
    "summary": "ARP(Address Resolution Protocol, 주소 결정 프로토콜)는 현재 IPv4 링크에서 다음 홉의 링크 주소를 알아낸다.",
    "why": "다음 홉 MAC을 모르면 Ethernet 프레임의 목적지 주소를 채울 수 없다.",
    "structure": "호스트 → 라우팅 조회 → ARP 요청/응답 → 다음 홉 프레임",
    "example": "(예시) 192.0.2.10/24에서 198.51.100.20으로 전송: 기본 경로 선택 → 192.0.2.1의 MAC 조회 → 게이트웨이 MAC으로 프레임 전송.",
    "boundary": "DNS는 이름을 IP 등으로 변환한다. ARP는 로컬 링크의 IPv4 주소와 링크 주소를 연결한다.",
    "use": "ip route 및 ip neigh(또는 arp -a)로 경로와 이웃 상태를 비교한다.",
    "second": "목적지가 192.0.2.20이고 직접 연결 경로가 선택되면 해당 호스트의 MAC을 조회한다.",
    "misconception": "원격 서버의 MAC을 ARP로 직접 알아내는 것이 아니다. 실제 경로가 정한 다음 홉을 해석한다.",
    "definition": "호스트는 경로 테이블에서 출력 인터페이스와 다음 홉을 선택한다. 다음 홉의 IPv4 주소에 대응하는 MAC 주소가 캐시에 없으면 ARP 요청을 로컬 링크에 브로드캐스트한다. 해당 주소를 가진 장치는 일반적으로 요청자에게 직접 응답한다. 호스트는 대응 정보를 저장하고 프레임을 전송한다. 최종 목적지 IP와 다음 홉 MAC은 별개의 필드다.",
    "limit": "캐시가 유효하면 새 ARP 요청이 필요하지 않다. IPv6는 Neighbor Discovery를 사용한다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc826",
      "https://www.rfc-editor.org/rfc/rfc1122"
    ],
    "english": "If the destination is remote, resolve the MAC address of the selected next hop.",
    "terms": [
      [
        "Resolve",
        "주소를 결정하다",
        "Resolve the next-hop address."
      ],
      [
        "Neighbor cache",
        "이웃 캐시",
        "Inspect the neighbor cache."
      ],
      [
        "Default gateway",
        "기본 게이트웨이",
        "Select the default gateway."
      ]
    ],
    "question": "같은 /24의 192.0.2.70과 원격 198.51.100.20 중 원격 목적지일 때 기본 경로의 다음 홉이 192.0.2.1이면 ARP 대상은?",
    "answer": "192.0.2.1. 최종 IPv4 목적지는 원격 서버 주소로 유지된다.",
    "englishKo": "목적지가 원격이면 선택한 다음 홉의 MAC 주소를 결정한다.",
    "examEnglish": {
      "question": "A host has a default route through 192.0.2.1. It sends a packet to 198.51.100.20. Which IPv4 address does it resolve with ARP?",
      "translation": "기본 경로의 다음 홉이 192.0.2.1인 호스트가 198.51.100.20에 패킷을 보낼 때 ARP로 해석하는 IPv4 주소는?",
      "intent": "Which IPv4 address → 주소 하나. default route와 remote destination이 조건이다.",
      "answer": "192.0.2.1"
    },
    "referenceNote": "RFC 826의 Packet format과 Packet Generation에서 요청·응답 주소 필드 및 변환을 설명한다. 일반 요청은 브로드캐스트이며 응답은 보통 개별 주소로 전송된다."
  },
  "w01-d02/am": {
    "title": "캡슐화와 프로토콜 번호",
    "summary": "캡슐화는 상위 데이터를 하위 프로토콜의 전송 단위에 담는 과정이다.",
    "why": "헤더 경계를 찾지 못하면 서로 다른 프로토콜 필드를 잘못 읽는다.",
    "structure": "EtherType 0x0800 → IPv4 Protocol → TCP 6 / UDP 17 / ICMP 1",
    "example": "(예시) Ethernet의 EtherType 0x0800 확인 → IPv4 Protocol 1 확인 → ICMP type 8 확인 → Echo 데이터 확인.",
    "boundary": "ICMP Echo는 TCP 세그먼트가 아니다. TCP/UDP 포트 필드가 없다.",
    "use": "Wireshark의 상세 트리에서 바깥쪽부터 헤더를 펼친다.",
    "second": "Protocol 17이면 UDP 헤더를 읽는다. IP 주소가 같아도 상위 프로토콜은 다르다.",
    "misconception": "IPv4 Protocol 번호와 TCP 목적지 포트는 다른 필드다.",
    "definition": "캡슐화(Encapsulation)는 상위 데이터에 각 프로토콜의 제어 정보를 붙이는 과정이다. Ethernet의 EtherType 0x0800은 IPv4를 뜻한다. IPv4의 Protocol 필드는 TCP이면 6, UDP(User Datagram Protocol, 사용자 데이터그램 프로토콜)이면 17, ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜)이면 1이다. 수신자는 이 값을 따라 다음 헤더를 해석한다. ICMP Echo는 TCP/UDP 포트를 사용하지 않는다.",
    "limit": "802.1Q 태그나 IP 옵션이 있으면 고정 바이트 위치를 가정하지 말고 실제 헤더 길이와 타입을 해석한다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc791",
      "https://www.rfc-editor.org/rfc/rfc9293",
      "https://www.rfc-editor.org/rfc/rfc768",
      "https://www.rfc-editor.org/rfc/rfc792"
    ],
    "english": "Read the Protocol field before you inspect the next header.",
    "terms": [
      [
        "Encapsulation",
        "캡슐화",
        "Encapsulation adds protocol information."
      ],
      [
        "Payload",
        "운반 데이터",
        "Inspect the IP payload."
      ],
      [
        "EtherType",
        "이더넷 상위 프로토콜 식별값",
        "Read the EtherType."
      ]
    ],
    "question": "IPv4 Protocol이 1인 Echo 패킷에서 TCP 목적지 포트를 찾을 수 있는가?",
    "answer": "아니다. ICMP Echo 헤더에 TCP 포트가 없다.",
    "englishKo": "다음 헤더를 검사하기 전에 Protocol 필드를 읽는다.",
    "examEnglish": {
      "question": "An IPv4 packet has Protocol 17. Determine the next header.",
      "translation": "IPv4 패킷의 Protocol 값이 17일 때 다음 헤더를 판단하세요.",
      "intent": "Determine → 필드 값으로 프로토콜을 식별한다.",
      "answer": "UDP header. 포트 17이 아니다."
    },
    "referenceNote": "RFC 791 3.1절 Protocol, RFC 768 Format, RFC 792 Echo 메시지 형식, RFC 9293 3.1절을 비교한다."
  },
  "w01-d02/pm": {
    "title": "라우터의 헤더 재작성",
    "summary": "라우터는 목적지 IP 경로를 선택하고 출력 링크에 맞는 링크 헤더로 패킷을 전달한다.",
    "why": "링크 주소와 최종 목적지 주소의 변경 범위를 구분해야 관측 지점을 해석할 수 있다.",
    "structure": "PC → 입구 MAC/TTL 64 → 라우팅 조회 → 출구 MAC/TTL 63 → 서버",
    "example": "(예시) NAT 없는 Ethernet 두 링크: 입구 목적지 MAC은 라우터 → 서버 IP로 경로 조회 → TTL 감소 → 서버 MAC으로 새 프레임.",
    "boundary": "스위치의 일반 L2 전달은 IPv4 TTL을 감소시키지 않는다.",
    "use": "라우터 전후 캡처와 show ip route를 비교한다.",
    "second": "TTL이 1인 패킷은 일반적인 전달 과정에서 폐기되고 조건에 따라 ICMP Time Exceeded가 발생한다.",
    "misconception": "MAC이 달라졌다는 이유만으로 NAT(Network Address Translation, 네트워크 주소 변환)가 수행됐다고 판단하지 않는다.",
    "definition": "라우터는 수신 링크 헤더를 벗기고 IPv4 목적지와 경로 테이블을 비교한다. 일반적인 전달에서 가장 긴 일치 프리픽스를 선택하고 TTL(Time To Live, 패킷 생존 한도)을 최소 1 감소시킨 뒤 IPv4 헤더 체크섬을 갱신한다. 출력 링크가 Ethernet이면 해당 링크의 출발지·다음 홉 MAC으로 새 프레임을 만든다. NAT가 없다면 이 예제의 목적지 IP는 유지된다.",
    "limit": "NAT, 터널, 정책 라우팅 및 비-Ethernet 링크는 이 단순 예제의 범위를 벗어난다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc1812",
      "https://www.rfc-editor.org/rfc/rfc791"
    ],
    "english": "Decrease the TTL before you forward the IPv4 packet.",
    "terms": [
      [
        "Forward",
        "전달하다",
        "Forward the packet."
      ],
      [
        "Outgoing interface",
        "출력 인터페이스",
        "Select the outgoing interface."
      ],
      [
        "TTL",
        "Time To Live · 생존 한도",
        "Check the TTL."
      ]
    ],
    "question": "입구 TTL 64, NAT 없는 라우터 1대를 지난 IPv4의 목적지 IP와 TTL은?",
    "answer": "목적지 IP는 유지되고 일반적인 이 예제의 TTL은 63이다.",
    "englishKo": "IPv4 패킷을 전달하기 전에 TTL을 감소시킨다.",
    "examEnglish": {
      "question": "Compare the IPv4 destination and TTL before and after one Ethernet router forwards a packet without NAT. The incoming TTL is 64.",
      "translation": "NAT 없이 Ethernet 라우터 한 대를 지나기 전후의 IPv4 목적지와 TTL을 비교하세요. 입구 TTL은 64입니다.",
      "intent": "Compare → 두 시점의 값과 변화 여부를 모두 답한다. without NAT는 주소 유지 조건이다.",
      "answer": "Destination unchanged; TTL 63 in the ordinary single-hop example."
    },
    "referenceNote": "RFC 1812 5.2.4절 경로 선택, 5.3.1절 TTL, RFC 791 3.1절 헤더를 확인한다."
  },
  "w01-d03/am": {
    "title": "전달 주소와 수신 범위",
    "summary": "유니캐스트·브로드캐스트·멀티캐스트는 목적지 주소와 의도된 수신 범위로 구분한다.",
    "why": "실제로 프레임을 본 포트 수만으로 주소 유형을 판정하면 안 된다.",
    "structure": "A → 개별 B / 같은 VLAN 전체 / 가입 그룹",
    "example": "(예시) A·B·C는 VLAN 10, D는 VLAN 20: 학습된 B 개별 주소 → B; 브로드캐스트 → B·C; 그룹 주소 → 그룹 수신자.",
    "boundary": "미학습 유니캐스트의 복제는 브로드캐스트 주소 사용과 다르다.",
    "use": "캡처의 목적지 MAC과 VLAN, 그룹 상태를 함께 확인한다.",
    "second": "멀티캐스트 스누핑이 없다면 장비가 그룹 프레임을 더 넓게 복제할 수 있다.",
    "misconception": "멀티캐스트의 논리적 그룹 수신과 물리적 스위치 포트 복제는 동일하지 않다.",
    "definition": "유니캐스트는 개별 목적지 주소를, 브로드캐스트는 같은 브로드캐스트 영역의 모든 대상에게 보내는 주소를 사용한다. 멀티캐스트는 그룹 주소를 사용한다. 스위치가 목적지 개별 MAC을 아직 학습하지 못하면 프레임을 여러 적격 포트에 복제할 수 있으나 주소 유형 자체는 유니캐스트다. VLAN(Virtual Local Area Network, 가상 근거리 통신망)과 그룹 관리 설정에 따라 실제 전달 범위가 달라진다.",
    "limit": "VLAN 경계·포트 상태·멀티캐스트 설정에 따라 실제 복제 범위는 달라진다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc1112",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/cdp-lldp-mac-udld/cdp-lldp-mac-udld-configuration-guide/c-configure-mac.html"
    ],
    "english": "Identify the destination address before you classify the traffic.",
    "terms": [
      [
        "Unicast",
        "개별 목적지 전달",
        "Identify the unicast address."
      ],
      [
        "Flooding",
        "적격 포트로 복제 전달",
        "Flood the unknown unicast."
      ],
      [
        "Group membership",
        "그룹 가입 상태",
        "Check group membership."
      ]
    ],
    "question": "B의 개별 MAC 프레임이 B와 C 포트에서 보이면 주소 유형은?",
    "answer": "유니캐스트이다. 목적지 MAC이 개별 주소이며 미학습 복제일 수 있다.",
    "englishKo": "트래픽 유형을 분류하기 전에 목적지 주소를 식별한다.",
    "examEnglish": {
      "question": "A frame with an individual destination MAC appears on two forwarding ports. Is its address type broadcast or unicast?",
      "translation": "개별 목적지 MAC의 프레임이 두 전달 포트에서 보일 때 주소 유형이 브로드캐스트인지 유니캐스트인지 판단하세요.",
      "intent": "individual destination은 주소 유형의 기준이다. 관측 포트 수로 분류하지 않는다.",
      "answer": "Unicast. Unknown-unicast flooding can replicate it."
    },
    "referenceNote": "RFC 1112 3절 IP multicast 모델; Cisco Configure MAC의 주소 테이블 전달 설명을 참조한다."
  },
  "w01-d03/pm": {
    "title": "MAC 학습과 플러딩",
    "summary": "스위치는 수신 프레임의 출발지 MAC을 포트 및 VLAN과 연결하고 목적지 MAC으로 전달 포트를 조회한다.",
    "why": "학습 여부에 따라 동일 목적지 프레임의 실제 복제 범위가 바뀐다.",
    "structure": "A 수신 → A 학습 → B 조회 실패/복제 → B 응답 학습 → B 포트 전달",
    "example": "(예시) B를 모르는 스위치가 A의 B행 프레임을 VLAN 내 적격 포트에 복제한다. B 응답을 수신하면 B를 학습한다.",
    "boundary": "ARP 캐시와 MAC 주소 테이블은 다르다. ARP는 IP↔MAC, 스위치는 VLAN/MAC↔포트이다.",
    "use": "show mac address-table로 학습 전후 항목을 비교한다.",
    "second": "B 항목이 만료되면 후속 프레임도 다시 미학습 복제될 수 있다.",
    "misconception": "여러 포트에 보인 프레임이 항상 브로드캐스트인 것은 아니다.",
    "definition": "스위치는 수신 프레임의 출발지 MAC과 수신 포트를 VLAN별 주소 테이블에 학습한다. 목적지 MAC이 해당 VLAN의 테이블에 있으면 대응 포트로 전달하고, 없으면 일반적으로 수신 포트를 제외한 적격 포트로 복제한다. 동적 항목은 일정 시간 후 만료될 수 있다. ARP 캐시는 IP와 MAC의 관계를 저장하므로 스위치의 MAC-포트 테이블과 다르다.",
    "limit": "포트 보안, 차단 포트, VLAN 구성은 복제 가능한 포트를 제한한다.",
    "sources": [
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/cdp-lldp-mac-udld/cdp-lldp-mac-udld-configuration-guide/c-configure-mac.html",
      "https://www.rfc-editor.org/rfc/rfc826"
    ],
    "english": "Learn the source MAC address. Look up the destination MAC address.",
    "terms": [
      [
        "Learn",
        "학습하다",
        "Learn the source MAC."
      ],
      [
        "Lookup",
        "조회",
        "Look up the destination."
      ],
      [
        "Aging",
        "동적 항목 만료",
        "Check the aging time."
      ]
    ],
    "question": "B의 MAC이 이미 학습됐을 때 A가 B로 보내는 프레임의 전달 방식은?",
    "answer": "일반적으로 해당 VLAN의 B에 대응하는 전달 포트를 사용한다.",
    "englishKo": "출발지 MAC을 학습한다. 목적지 MAC을 조회한다.",
    "examEnglish": {
      "question": "Which two fields or observations are useful to distinguish unknown-unicast flooding from broadcast? Choose two: destination MAC type, MAC-table entry, TCP port.",
      "translation": "미학습 유니캐스트 복제와 브로드캐스트를 구분할 두 정보를 고르세요: 목적지 MAC 유형, MAC 테이블 항목, TCP 포트.",
      "intent": "Choose two → 정확히 두 개. distinguish는 서로 다른 원인을 구분하라는 뜻이다.",
      "answer": "Destination MAC type and MAC-table entry."
    },
    "referenceNote": "Cisco Configure MAC의 source learning, unknown destination 및 aging 절을 참조한다."
  },
  "w01-d04/am": {
    "title": "장비별 판단 범위",
    "summary": "스위치·라우터·상태 기반 방화벽은 각각 링크 전달, IP 경로, 보안 정책과 연결 상태를 판단한다.",
    "why": "역할을 나누면 장애 확인 명령과 관측 위치를 선택할 수 있다.",
    "structure": "PC → L2 스위치 → L3 라우터 → 정책 검사 → 서버",
    "example": "(예시) 스위치 MAC 조회 → 라우터 목적지 IP 경로 조회 → 방화벽 정책/상태 확인 → 서버 TCP 443 연결.",
    "boundary": "라우팅 경로가 존재한다는 사실은 방화벽 허용이나 서비스 수신을 증명하지 않는다.",
    "use": "MAC 테이블, 라우팅 테이블, 정책 로그 및 서버 수신을 각각 확인한다.",
    "second": "같은 장비가 L2, L3, 방화벽 기능을 모두 수행할 수도 있다.",
    "misconception": "장비 이름만 보고 모든 처리 단계가 동일하다고 가정하지 않는다.",
    "definition": "스위치는 링크 계층에서 MAC과 VLAN을 기준으로 프레임을 전달한다. 라우터는 네트워크 계층에서 목적지 IP와 경로를 비교한다. 상태 기반 방화벽(Stateful firewall)은 정책과 추적한 연결 상태를 기준으로 통과 여부를 판단한다. 경로가 존재하더라도 방화벽 정책 또는 서버 수신 상태 때문에 연결이 실패할 수 있다. 실제 처리 순서는 장비 설정에 따라 달라진다.",
    "limit": "정책 기반 라우팅, NAT 등 복합 기능은 별도로 확인한다.",
    "sources": [
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/cdp-lldp-mac-udld/cdp-lldp-mac-udld-configuration-guide/c-configure-mac.html",
      "https://www.rfc-editor.org/rfc/rfc1812",
      "https://www.rfc-editor.org/rfc/rfc9293"
    ],
    "english": "Check the forwarding information and the security policy separately.",
    "terms": [
      [
        "Stateful firewall",
        "상태 기반 방화벽",
        "Check the connection state."
      ],
      [
        "Policy",
        "정책",
        "Read the policy log."
      ],
      [
        "Routing table",
        "라우팅 테이블",
        "Inspect the routing table."
      ]
    ],
    "question": "스위치에 클라이언트 MAC이 학습됐고 경로도 있다면 HTTPS 성공을 확정할 수 있는가?",
    "answer": "아니다. 정책, TCP 연결 및 응용 응답을 별도로 확인해야 한다.",
    "englishKo": "전달 정보와 보안 정책을 따로 확인한다.",
    "examEnglish": {
      "question": "A router has a matching route. Does this alone verify that a stateful firewall permits the connection? Explain why.",
      "translation": "라우터에 일치 경로가 있는 사실만으로 상태 기반 방화벽이 연결을 허용함을 검증할 수 있나요? 이유를 설명하세요.",
      "intent": "alone → 그 사실만으로 증명 가능한지 묻는다. Explain why → 이유를 포함한다.",
      "answer": "No. Forwarding and policy/connection state are distinct checks."
    },
    "referenceNote": "Cisco Configure MAC과 RFC 1812 5.2.4절, RFC 9293 연결 설정 절을 근거로 전달 기능을 구분한다. 방화벽 동작은 제품·정책별 차이가 있다."
  },
  "w01-d04/pm": {
    "title": "관측과 가설 분리",
    "summary": "장애 분석은 관측된 사실을 바탕으로 다음 검증 지점을 선택하는 과정이다.",
    "why": "ping 성공이나 실패 하나로 서비스 장애 원인을 확정하면 오진할 수 있다.",
    "structure": "ICMP 관측 → TCP 연결 시험 → 경계 양쪽 캡처 → 가설 비교",
    "example": "(예시) 서버 IP ping 성공, TCP 443 실패 → TCP SYN 관측 → 방화벽 전후 확인 → 서버 수신 및 반환 경로 조사.",
    "boundary": "ICMP Echo 응답은 HTTPS 응답이 아니다.",
    "use": "같은 출발지와 목적지, 시간, 프로토콜을 기록하고 한 조건씩 바꾼다.",
    "second": "IP 직접 연결은 성공하지만 이름 접속만 실패하면 이름 해석을 별도로 검사한다.",
    "misconception": "요청만 관측됐다고 곧바로 방화벽 차단이라 결론 내리지 않는다.",
    "definition": "ICMP Echo 응답은 특정 출발지와 목적지 사이에서 해당 ICMP 교환이 성공했다는 증거다. TCP 연결은 보통 SYN, SYN-ACK, ACK를 교환해 수립한다. TCP 443 연결 시험은 이 전송 계층의 연결 성립 여부를 별도로 확인한다. 응답이 없으면 정책, 서버 수신 상태, 반환 경로, 관측 조건을 비교해야 하며 단일 캡처만으로 원인을 확정하지 않는다.",
    "limit": "TLS 오류, 응용 오류, 관측 손실은 TCP 연결과 별개일 수 있다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc792",
      "https://www.rfc-editor.org/rfc/rfc9293"
    ],
    "english": "Test the TCP connection separately. Compare the observations.",
    "terms": [
      [
        "Observation",
        "관측",
        "Record the observation."
      ],
      [
        "Hypothesis",
        "가설",
        "Test the hypothesis."
      ],
      [
        "Return path",
        "반환 경로",
        "Inspect the return path."
      ]
    ],
    "question": "ping 성공 후 TCP 443이 실패한다면 전송 계층에서 무엇을 확인하는가?",
    "answer": "TCP 연결 수립 여부와 관련 SYN/SYN-ACK 및 정책 관측을 확인한다.",
    "englishKo": "TCP 연결을 따로 시험한다. 관측 결과를 비교한다.",
    "examEnglish": {
      "question": "Ping succeeds but a TCP-based HTTPS service fails. Which transport-layer test should you perform first?",
      "translation": "ping은 성공하지만 TCP 기반 HTTPS가 실패합니다. 첫 전송 계층 시험은 무엇인가요?",
      "intent": "first → 우선순위 하나. transport-layer는 시험 범위 조건이다.",
      "answer": "Test TCP port 443 connection establishment."
    },
    "referenceNote": "RFC 792 Echo와 RFC 9293 3.5절 연결 설정을 비교해 테스트 범위를 분리한다."
  },
  "w01-d05/am": {
    "title": "ICMP Echo 캡처 판독",
    "summary": "ICMP Echo 요청과 응답은 주소 방향, 타입, 식별자, 순번으로 대응시킨다.",
    "why": "동일 캡처에 여러 요청이 섞이면 타입만으로 같은 요청의 응답인지 알 수 없다.",
    "structure": "Ethernet → IPv4 Protocol 1 → ICMP type 8/0 → identifier/sequence",
    "example": "(예시) 192.0.2.10→.20 type 8 id 0x1001 seq 1과 역방향 type 0 같은 id/seq를 비교한다.",
    "boundary": "TCP 포트나 UDP 포트는 ICMP Echo의 대응 기준이 아니다.",
    "use": "Wireshark에서 icmp 필터를 적용하고 상세 필드를 비교한다.",
    "second": "순번이 2인 응답은 순번 1의 요청과 별도로 대응시킨다.",
    "misconception": "표시 필터를 적용했다고 저장된 패킷이 삭제되는 것은 아니다.",
    "definition": "IPv4의 Protocol 값 1은 ICMP를 식별한다. Echo Request의 타입은 8, Echo Reply는 0이다. 응답은 요청의 식별자(Identifier)와 순번(Sequence number)을 대응시키며 단순한 주소 변환 없는 예제에서는 출발지와 목적지가 반대로 된다. Wireshark 표시 필터는 이미 수집한 패킷에서 화면에 나타낼 항목만 고른다.",
    "limit": "NAT·동시 흐름·캡처 위치에 따라 주소 또는 식별자 해석에 추가 정보가 필요하다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc792",
      "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html"
    ],
    "english": "Match the identifier and sequence number. Check the address direction.",
    "terms": [
      [
        "Identifier",
        "식별자",
        "Compare the identifier."
      ],
      [
        "Sequence number",
        "순번",
        "Read the sequence number."
      ],
      [
        "Display filter",
        "표시 필터",
        "Apply a display filter."
      ]
    ],
    "question": "같은 가상 요청의 IPv4 Echo Reply 타입은 무엇인가?",
    "answer": "0. 주소 방향과 식별자·순번도 함께 비교한다.",
    "englishKo": "식별자와 순번을 대응시킨다. 주소 방향을 확인한다.",
    "examEnglish": {
      "question": "An Echo Request has identifier 12 and sequence number 3. What two values should match in its Echo Reply in the same untranslated flow?",
      "translation": "Echo 요청의 식별자가 12, 순번이 3일 때 주소 변환 없는 동일 흐름의 응답에서 일치할 두 값은?",
      "intent": "two values → 식별자·순번 두 필드. same untranslated flow는 예제 조건이다.",
      "answer": "Identifier 12 and sequence number 3."
    },
    "referenceNote": "RFC 792 Echo or Echo Reply Message 및 Wireshark User’s Guide 6.4절를 근거로 읽는다."
  },
  "w01-d05/pm": {
    "title": "캡처 필터와 관측 위치",
    "summary": "응답이 안 보일 때는 화면 표시 조건과 실제 수집 위치를 분리하여 점검한다.",
    "why": "화면에 없는 데이터가 실제 네트워크에 없다고 단정할 수 없다.",
    "structure": "A 캡처 → 표시 필터 제거 → B 캡처 → 반환 경로 관측",
    "example": "(예시) icmp.type == 8로 요청만 표시 → 필터 제거 → 응답 여부 확인 → B의 송신 기록과 대조.",
    "boundary": "표시 필터는 수집 필터가 아니다. 전자는 저장된 패킷의 표시를 제한한다.",
    "use": "필터 문자열, 인터페이스, 시간대, 패킷 방향과 식별자를 기록한다.",
    "second": "B에서도 요청이 없으면 순방향 구간을 우선 조사한다.",
    "misconception": "B에서 응답 송신이 보인다는 사실만으로 A 수신을 확정할 수 없다.",
    "definition": "표시 필터(Display filter)는 저장된 패킷을 삭제하지 않고 화면에 나타낼 패킷을 고른다. 수집 필터(Capture filter)는 수집 단계에서 기록할 패킷을 제한한다. 응답이 보이지 않을 때 표시 필터부터 확인하고 같은 인터페이스·시간·주소·식별자·순번을 기준으로 양 끝의 캡처를 비교한다. 요청 도착과 응답 송신을 분리해 순방향 또는 반환 경로 가설을 세운다.",
    "limit": "관측 지점, 수집 손실, 스위치 미러 설정 및 암호화에 따라 볼 수 있는 정보가 다르다.",
    "sources": [
      "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
      "https://www.rfc-editor.org/rfc/rfc792"
    ],
    "english": "Remove the display filter. Check the same flow at the destination.",
    "terms": [
      [
        "Capture",
        "패킷 수집",
        "Inspect the capture."
      ],
      [
        "Interface",
        "인터페이스",
        "Select the test interface."
      ],
      [
        "Evidence",
        "증거",
        "Record the evidence."
      ]
    ],
    "question": "B가 응답을 송신했는데 A에 보이지 않으면 다음에 어디를 확인하는가?",
    "answer": "A 캡처 조건을 확인하고 반환 경로의 중간 관측 지점을 비교한다.",
    "englishKo": "표시 필터를 제거한다. 목적지에서 같은 흐름을 확인한다.",
    "examEnglish": {
      "question": "A display filter shows only Echo Requests. How can you verify that a reply is present in the saved capture?",
      "translation": "표시 필터가 Echo 요청만 보여줍니다. 저장된 캡처에 응답이 있는지 어떻게 검증하나요?",
      "intent": "Verify → 조치와 확인 기준을 제시한다. saved capture는 이미 수집된 파일을 뜻한다.",
      "answer": "Clear the display filter or select icmp.type == 0 and match the reply fields."
    },
    "referenceNote": "Wireshark User’s Guide 6.4절의 표시 필터 및 RFC 792 Echo 형식을 참조한다."
  },
  "w01-d06/": {
    "title": "격리 가상망 검증 실습",
    "summary": "가상 ping 실습은 기대 헤더 값과 실제 캡처를 비교해 통신 증거를 남기는 활동이다.",
    "why": "예상 결과와 관측 결과가 분리되어야 실습 성공과 장애를 판정할 수 있다.",
    "structure": "A/B 가상 NIC → 수집 시작 → Echo 요청/응답 → 필드 비교표",
    "example": "(예시) 192.0.2.10과 .20을 격리망에 설정 → 인터페이스 확인 → ping → 타입/식별자/순번 기록.",
    "boundary": "실제 기관 운영망에서 테스트하거나 정책을 임의 변경하는 실습이 아니다.",
    "use": "합성 PCAP 또는 개인 격리망에서만 수행하고 증거를 남긴다.",
    "second": "응답 정책이 차단되어 있으면 요청만 나타날 수 있다. 관측 위치와 필터를 먼저 확인한다.",
    "misconception": "합성 캡처를 직접 장비에서 수집했다고 기록하지 않는다.",
    "definition": "개인 격리 실습망 또는 합성 캡처에서 IPv4 ICMP Echo 교환을 관찰한다. 송신 요청의 타입 8과 응답의 타입 0, 식별자, 순번, 주소 방향을 비교한다. 예상값과 실제 관측값을 구분하여 기록하며 표시 필터와 수집 인터페이스를 함께 명시한다. 합성 자료 분석 결과는 실제 장비 수집 결과와 구분한다.",
    "limit": "실제 가상망 실행은 사용자가 수행해야 한다. 이 페이지의 예시는 합성 자료이다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc792",
      "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html"
    ],
    "english": "Start the capture on the isolated test interface.",
    "terms": [
      [
        "Isolated lab",
        "격리 실습망",
        "Use an isolated lab."
      ],
      [
        "Expected result",
        "기대 결과",
        "Record the expected result."
      ],
      [
        "Observed result",
        "관측 결과",
        "Compare the observed result."
      ]
    ],
    "question": "합성 캡처만 사용한 경우 기록에서 무엇을 구분해야 하는가?",
    "answer": "합성 자료를 분석한 결과와 직접 장비에서 수집한 실습 결과를 구분한다.",
    "englishKo": "격리된 시험 인터페이스에서 캡처를 시작한다.",
    "examEnglish": {
      "question": "Which statement is NOT an observed result when you only use a synthetic capture: the recorded type field, the recorded identifier, a claim of a live production test?",
      "translation": "합성 캡처만 사용했을 때 관측 결과가 아닌 것은: 기록된 타입, 기록된 식별자, 운영망에서 실제 시험했다는 주장?",
      "intent": "NOT → 사실인 관측값이 아니라 부정 조건에 맞는 항목을 고른다.",
      "answer": "A claim of a live production test."
    },
    "referenceNote": "RFC 792 Echo 및 Wireshark 6.4절로 필드 의미와 표시 조건을 확인한다."
  },
  "w01-review/": {
    "title": "계층·첫 홉·증거 종합",
    "summary": "네트워크의 한 통신을 헤더와 다음 홉, 양방향 관측으로 설명한다.",
    "why": "단일 필드만 외우면 다른 네트워크 조건에 적용하기 어렵다.",
    "structure": "경로 선택 → 링크 주소 결정 → 헤더 전달 → 응답 대응",
    "example": "(예시) 원격 IPv4 서버로 Echo 전송: 기본 경로 조회 → 게이트웨이 MAC 결정 → IP 목적지 유지 → 반환 Echo 대응.",
    "boundary": "ARP로 최종 원격 IP의 MAC을 직접 찾는 것은 기본 경로 예제의 동작이 아니다.",
    "use": "빈 종이에 주소와 계층을 그린 뒤 기존 오답을 조건을 바꿔 재풀이한다.",
    "second": "같은 링크 목적지라면 ARP 대상이 게이트웨이가 아니라 목적지 호스트가 된다.",
    "misconception": "복습 직후의 정답률은 장기 기억을 보장하지 않는다.",
    "definition": "호스트는 먼저 목적지 IP에 대한 경로를 고른다. Ethernet 링크에서는 선택된 다음 홉 IP를 ARP로 해석하고 해당 MAC을 프레임에 사용한다. IPv4 헤더의 Protocol 값으로 상위 프로토콜을 확인하며 ICMP Echo 응답은 타입·식별자·순번·주소 방향을 비교한다. 경로 선택, 링크 주소 결정, 응답 판독은 서로 다른 판단 단계다.",
    "limit": "NAT와 IPv6 환경은 별도 학습 주제다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc826",
      "https://www.rfc-editor.org/rfc/rfc791",
      "https://www.rfc-editor.org/rfc/rfc792",
      "https://www.rfc-editor.org/rfc/rfc1122"
    ],
    "english": "Explain the next hop and the final destination in your own words.",
    "terms": [
      [
        "Recall",
        "회상",
        "Recall the header fields."
      ],
      [
        "Verify",
        "검증하다",
        "Verify the next hop."
      ],
      [
        "Condition",
        "조건",
        "Read the condition first."
      ]
    ],
    "question": "원격 서버와 같은 링크 서버를 비교할 때 기본 경로 예제에서 바뀌는 ARP 대상은?",
    "answer": "원격은 다음 홉 게이트웨이, 같은 링크는 직접 연결된 목적지 호스트이다.",
    "englishKo": "다음 홉과 최종 목적지를 자신의 말로 설명한다.",
    "examEnglish": {
      "question": "Explain how the ARP target changes when a destination moves from the local subnet to a remote subnet reached through a default gateway.",
      "translation": "목적지가 같은 서브넷에서 기본 게이트웨이를 경유하는 원격 서브넷으로 바뀔 때 ARP 대상이 어떻게 바뀌는지 설명하세요.",
      "intent": "Explain how → 전후 비교와 규칙을 함께 답한다.",
      "answer": "The ARP target changes from the destination host to the selected gateway."
    },
    "referenceNote": "RFC 826, RFC 791 3.1절, RFC 792 Echo, RFC 1122를 연결한다."
  },
  "cert/c": {
    "title": "C 반복문의 상태 추적",
    "summary": "for 반복문은 조건이 참인 동안 본문과 증감식을 실행한다.",
    "why": "출력과 변수의 값을 정확히 예측하려면 반복별 상태를 분리해야 한다.",
    "structure": "초기화 → 조건 검사 → 본문 → 증감 → 조건 검사",
    "example": "(예시) s=0, i=1..4: 홀수만 누적하면 1→1→4→4, 최종 출력 4.",
    "boundary": "continue는 반복문 전체를 끝내는 break와 다르다. for에서는 증감식으로 이어진다.",
    "use": "변수 i, 조건, 본문 뒤 s, 출력 열을 종이에 적는다.",
    "second": "i<3이면 i=1,2만 검사 후 본문을 실행하여 최종 s=1이다.",
    "misconception": "i<=4와 i<4는 같은 조건이 아니다. 마지막 검사에서 본문이 실행되지 않을 수 있다.",
    "definition": "C의 for 반복문은 초기화, 조건 검사, 본문, 증감식 순서로 진행한다. 조건이 거짓이면 본문을 실행하지 않는다. continue는 이 for문의 증감식으로 제어를 이동시키고 break는 반복문을 종료한다. 정수 나눗셈은 0 방향으로 절삭되며 나머지는 몫과 피연산자의 관계로 결정된다. 예제의 양의 정수에서는 i % 2가 1인 경우에만 s에 i를 더한다.",
    "limit": "오버플로, 평가 순서가 정의되지 않은 표현은 단순 산술 추적으로 확정하지 않는다.",
    "sources": [
      "https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf"
    ],
    "english": "Check the condition before you execute the loop body.",
    "terms": [
      [
        "Iteration",
        "반복 1회",
        "Trace each iteration."
      ],
      [
        "Remainder",
        "나머지",
        "Compute the remainder."
      ],
      [
        "Increment",
        "증가",
        "Apply the increment."
      ]
    ],
    "question": "s=0; for(int i=1;i<=4;++i){if(i%2==0)continue;s+=i;} 최종 s는?",
    "answer": "4. i=1과 3만 더한다.",
    "englishKo": "반복문 본문을 실행하기 전에 조건을 확인한다.",
    "examEnglish": {
      "question": "Trace the value of s after each iteration for the odd-only loop with i=1 to 4.",
      "translation": "i=1부터 4까지 홀수만 누적하는 반복문에서 각 반복 후 s를 추적하세요.",
      "intent": "Trace / after each iteration → 최종값만이 아니라 반복별 값이 답이다.",
      "answer": "1, 1, 4, 4"
    },
    "referenceNote": "C11 위원회 초안 N1570 6.8.5.3절, 6.8.6.2절, 6.5.5절의 for/continue/정수 연산 규칙을 적용한다."
  },
  "cert/java": {
    "title": "Java 배열과 인자 전달",
    "summary": "Java는 인수의 값을 복사하며 배열을 전달할 때는 배열 참조의 값을 복사한다.",
    "why": "매개변수 재대입과 공유 객체의 원소 변경을 혼동하면 출력 예측이 틀린다.",
    "structure": "호출자 a/n → 매개변수 values/n → 배열 원소 변경 → 반환",
    "example": "(예시) a={2,5}, n=3: values[0]+=n → 5; 내부 n=9; return 5; 호출자는 n=3, a[0]=5.",
    "boundary": "매개변수 values를 새 배열로 바꾸는 것은 기존 배열 원소를 수정하는 동작과 다르다.",
    "use": "호출 전후 변수와 배열 객체를 서로 다른 칸에 기록한다.",
    "second": "values=new int[]{7,8}를 먼저 수행하면 반환값 10, 호출자 n=3, a[0]=2이다.",
    "misconception": "Java가 배열 자체를 참조로 전달한다고 표현하면 매개변수 재대입 효과를 잘못 예상한다.",
    "definition": "Java에서 메서드 호출 시 인수 표현식의 값이 매개변수에 전달된다. 기본형 int는 정수 값이 복사되고 배열 타입은 배열 객체를 가리키는 참조 값이 복사된다. 두 참조가 같은 배열을 가리키면 원소 변경을 호출자도 관찰하지만 매개변수 자체에 새 배열을 대입해도 호출자의 참조 변수는 변경되지 않는다.",
    "limit": "null 참조나 범위 밖 인덱스는 예외가 발생할 수 있다.",
    "sources": [
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html",
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-10.html"
    ],
    "english": "Copy the reference value. Change the element in the shared array.",
    "terms": [
      [
        "Argument",
        "인수",
        "Pass the argument."
      ],
      [
        "Parameter",
        "매개변수",
        "Assign the parameter."
      ],
      [
        "Reference",
        "참조",
        "Copy the reference value."
      ]
    ],
    "question": "a={4}; f(a)에서 z=new int[]{8}만 실행하면 호출자 a[0]은?",
    "answer": "4. z의 참조만 바뀌고 호출자의 a는 유지된다.",
    "englishKo": "참조 값을 복사한다. 공유 배열의 원소를 변경한다.",
    "examEnglish": {
      "question": "Predict the caller's a[0] after a method reassigns its array parameter to a new array without changing the old array.",
      "translation": "메서드가 기존 배열을 변경하지 않고 배열 매개변수를 새 배열로 재대입했을 때 호출자의 a[0]을 예측하세요.",
      "intent": "Predict → 호출자 변수의 결과. without changing은 공유 객체가 수정되지 않는 조건이다.",
      "answer": "The original element value remains."
    },
    "referenceNote": "JLS SE21 15.12.4.5절 인수 값 전달 및 10절 배열 규칙을 확인한다."
  },
  "cert/python": {
    "title": "Python 범위와 리스트 별칭",
    "summary": "Python의 range와 슬라이스는 종료 경계를 제외하며 단순 대입은 같은 객체를 가리킬 수 있다.",
    "why": "반복 범위와 객체 공유를 구분해야 결과 리스트를 정확히 예측한다.",
    "structure": "a 생성 → b=a / c=a[:] → i=0,1 변경 → a와 c 출력",
    "example": "(예시) a=[2,4,6], b=a, c=a[:]; b[0]+=1, b[1]+=2; a=[3,6,6], c=[2,4,6].",
    "boundary": "b=a는 새 리스트를 만드는 슬라이스 복사와 다르다.",
    "use": "객체별 원소와 변수 이름의 연결을 표로 추적한다.",
    "second": "b=a[:]로 바꾸면 원본 a는 [2,4,6]으로 유지된다.",
    "misconception": "얕은 복사가 중첩 객체까지 모두 복제하는 것은 아니다.",
    "definition": "range(start, stop, step)은 stop을 포함하지 않는 정수 범위를 만든다. 리스트에 b = a를 대입하면 두 이름이 같은 리스트 객체를 가리킨다. a[:]는 바깥 리스트를 얕게 복사한다. 정수 원소를 교체하는 예제에서는 복사한 리스트가 바뀌지 않지만 내부에 가변 객체가 있으면 그 객체는 공유될 수 있다.",
    "limit": "가변 중첩 객체는 얕은 복사 뒤에도 내부 요소를 공유할 수 있다.",
    "sources": [
      "https://docs.python.org/3/tutorial/introduction.html",
      "https://docs.python.org/3/tutorial/controlflow.html"
    ],
    "english": "Exclude the stop value. Check which names refer to the same list.",
    "terms": [
      [
        "Alias",
        "별칭",
        "Identify the alias."
      ],
      [
        "Slice",
        "슬라이스",
        "Make a slice."
      ],
      [
        "Shallow copy",
        "얕은 복사",
        "Check the shallow copy."
      ]
    ],
    "question": "a=[1,2]; b=a[:]; b[0]=5 이후 a는?",
    "answer": "[1,2]. 이 정수 리스트의 바깥 리스트는 별도로 복사됐다.",
    "englishKo": "종료값을 제외한다. 어떤 이름들이 같은 리스트를 가리키는지 확인한다.",
    "examEnglish": {
      "question": "Write the exact list produced by range(1, 6, 2).",
      "translation": "range(1,6,2)로 생성되는 리스트를 정확히 작성하세요.",
      "intent": "exact list → 숫자, 순서, 리스트 표기를 확인한다.",
      "answer": "[1, 3, 5]"
    },
    "referenceNote": "Python tutorial 3.1.3절 Lists 및 4.3절 range()를 참조한다."
  },
  "cert/sql": {
    "title": "SQL 조건과 집계",
    "summary": "SQL(Structured Query Language, 구조화 질의 언어)의 WHERE는 참인 행을 남기고 COUNT는 지정한 행 또는 비NULL 값을 센다.",
    "why": "NULL을 일반 값처럼 비교하거나 COUNT의 기준을 혼동하면 결과 행 수가 틀린다.",
    "structure": "FROM 행 → WHERE 참만 통과 → SELECT/집계 → ORDER BY",
    "example": "(예시) 점수 80,NULL,60,40: score>=60에서 80,60만 남아 COUNT(*)=2; 필터 없는 COUNT(score)=3.",
    "boundary": "COUNT(*)와 COUNT(score)는 NULL이 있는 결과에서 다를 수 있다.",
    "use": "조건의 TRUE/FALSE/UNKNOWN과 남은 행을 표로 작성한다.",
    "second": "score IS NULL OR score<60이면 NULL,40 두 행이 남는다.",
    "misconception": "NULL=NULL을 일반적인 참 비교로 처리하면 안 된다.",
    "definition": "WHERE는 조건식이 TRUE(참)인 행만 통과시킨다. NULL과 일반 비교의 결과는 UNKNOWN(알 수 없음)이 될 수 있으며 이 결과는 WHERE를 통과하지 않는다. COUNT(*)는 입력 행 수를 세고 COUNT(열)은 해당 열이 NULL이 아닌 행을 센다. ORDER BY를 지정해야 결과 순서를 정할 수 있다.",
    "limit": "ORDER BY가 없으면 행 순서를 보장하지 않으며 DBMS별 세부 문법을 확인한다.",
    "sources": [
      "https://www.postgresql.org/docs/current/queries-table-expressions.html",
      "https://www.postgresql.org/docs/current/functions-aggregate.html"
    ],
    "english": "Keep the rows for which the condition is true. Count the non-null values.",
    "terms": [
      [
        "Predicate",
        "조건식",
        "Evaluate the predicate."
      ],
      [
        "Aggregate",
        "집계",
        "Compute the aggregate."
      ],
      [
        "NULL",
        "값 부재/미상 표식",
        "Use IS NULL."
      ]
    ],
    "question": "필터 없이 점수 80,NULL,60,40에 COUNT(*)와 COUNT(score)는?",
    "answer": "4와 3. COUNT(score)는 NULL 값을 제외한다.",
    "englishKo": "조건이 참인 행을 남긴다. NULL이 아닌 값을 센다.",
    "examEnglish": {
      "question": "For scores 80, NULL, 60, 40, compare COUNT(*) and COUNT(score) with no filter.",
      "translation": "점수 80,NULL,60,40에서 필터 없이 COUNT(*)와 COUNT(score)를 비교하세요.",
      "intent": "compare → 집계값 둘과 NULL 처리 차이를 답한다.",
      "answer": "4 and 3, respectively."
    },
    "referenceNote": "PostgreSQL 문서 7.2.2절 WHERE 및 aggregate functions COUNT를 근거로 한다."
  },
  "cert/reading": {
    "title": "출력·반환·최종 상태",
    "summary": "코드 지문에서 출력값, 반환값, 변수 최종 상태는 서로 다른 답안 대상이다.",
    "why": "프로그램을 올바르게 추적해도 요구한 값이 아니면 오답이 된다.",
    "structure": "함수 호출 → print → return → 호출자 변수",
    "example": "(예시) f(n): print(n+1); return n*2. x=f(3) → 화면 4, 반환 및 x=6.",
    "boundary": "return은 화면 출력이 아니다. print는 화면에 값을 쓴다.",
    "use": "지문 동사와 답안 형식을 먼저 표시하고 출력 열과 상태 열을 분리한다.",
    "second": "print(f(3))이면 함수 내부 4 다음 호출자의 print로 6도 출력한다.",
    "misconception": "변수 최종값이 화면에 반드시 출력되는 것은 아니다.",
    "definition": "함수가 호출되면 매개변수에 인수 값이 전달되고 본문이 실행된다. Python의 print는 값을 출력하고 return은 함수 호출을 종료하며 반환값을 호출자에게 전달한다. x = f(3)은 반환값을 x에 저장한다. 출력, 반환값, 최종 변수값은 별개의 관측 대상이므로 문제의 요구를 먼저 확인한다.",
    "limit": "언어에 따라 출력 함수와 문자열 형식이 다르므로 문제의 실제 코드를 따른다.",
    "sources": [
      "https://docs.python.org/3/tutorial/introduction.html",
      "https://docs.python.org/3/tutorial/controlflow.html"
    ],
    "english": "Separate the output from the return value.",
    "terms": [
      [
        "Output",
        "화면 출력",
        "Write the exact output."
      ],
      [
        "Return value",
        "반환값",
        "Find the return value."
      ],
      [
        "Trace",
        "실행 추적",
        "Trace the final state."
      ]
    ],
    "question": "x=f(3)에서 f가 4를 출력하고 6을 반환하면 화면 출력과 x는?",
    "answer": "화면에는 4, x에는 6이 저장된다.",
    "englishKo": "출력값과 반환값을 분리한다.",
    "examEnglish": {
      "question": "Write the exact output, not the return value, when f(3) prints n+1 and returns n*2.",
      "translation": "f(3)이 n+1을 출력하고 n*2를 반환할 때 반환값이 아니라 정확한 출력값을 적으세요.",
      "intent": "not the return value → 제외 조건. 답은 화면 출력만이다.",
      "answer": "4"
    },
    "referenceNote": "Python tutorial 4.8절 함수 정의 및 3.1절의 출력 예를 참고한다."
  },
  "cert/review": {
    "title": "조건 변경과 오답 재풀이",
    "summary": "주말 진단은 같은 규칙을 다른 조건에 적용하여 오답 원인을 확인하는 과정이다.",
    "why": "외운 답을 다시 맞혀도 새로운 코드나 조건을 처리하지 못할 수 있다.",
    "structure": "요구 확인 → 상태 표 → 답안 형식 → 규칙 재확인",
    "example": "(예시) range(1,6,2)는 1,3,5 → stop을 5로 바꾸면 1,3 → 끝 제외 규칙으로 설명한다.",
    "boundary": "정답 숫자만 암기하는 것은 규칙을 다른 상황에 적용하는 복습이 아니다.",
    "use": "C·Java·Python·SQL 기존 6문항을 풀고 지문·추적·개념·시간 중 오답 원인을 기록한다.",
    "second": "SQL에서 COUNT(*)와 COUNT(score)의 차이를 NULL이 없는 표와 있는 표에서 비교한다.",
    "misconception": "한 번의 연습 점수로 시험 합격 가능성을 확정하지 않는다.",
    "definition": "반복문은 조건과 상태 변화, 배열은 참조 값과 객체 변경, Python range는 종료 경계, SQL 집계는 NULL 처리 기준을 구분해 추적한다. 같은 규칙에서 조건을 하나 바꾸면 답이 달라지는지 확인할 수 있다. 출력이나 최종 상태의 형식을 문제에서 요구하는 그대로 기록한다.",
    "limit": "실제 시험 문제를 복제하지 않으며 주간 연습은 진단 자료이다.",
    "sources": [
      "https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf",
      "https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html",
      "https://docs.python.org/3/tutorial/controlflow.html",
      "https://www.postgresql.org/docs/current/functions-aggregate.html"
    ],
    "english": "Change one condition. Explain why the result changes.",
    "terms": [
      [
        "Review",
        "복습",
        "Review the incorrect answer."
      ],
      [
        "Constraint",
        "제약 조건",
        "Check the constraint."
      ],
      [
        "Exact",
        "정확한",
        "Write the exact result."
      ]
    ],
    "question": "range(1,5,2)의 값과 range(1,6,2)와의 차이는?",
    "answer": "[1,3]. 5는 stop 자체라 제외되고 6은 포함되지 않지만 5는 6 미만이므로 포함된다.",
    "englishKo": "조건 하나를 바꾼다. 결과가 바뀌는 이유를 설명한다.",
    "examEnglish": {
      "question": "Change the stop value in range(1,6,2) to 5. Explain which value disappears.",
      "translation": "range(1,6,2)의 종료값을 5로 바꾸고 사라지는 값과 이유를 설명하세요.",
      "intent": "Change / Explain → 변경된 값과 규칙을 모두 제시한다.",
      "answer": "5 disappears because the stop value is excluded."
    },
    "referenceNote": "C N1570 6.8.5절, JLS 15절, Python 4.3절, PostgreSQL aggregate 문서를 대조한다."
  }
};
