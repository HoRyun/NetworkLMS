'use strict';
// into concept.md: definitions explain mechanisms; reference locations are separate.
globalThis.academyIntoWeek01 = {
  "w01-d01/am": {
    "title": "계층과 주소",
    "summary": "계층 모델은 네트워크 통신에 필요한 기능을 역할별로 나눈다.",
    "why": "웹 접속이 실패했을 때 링크가 끊긴 것인지, 목적지까지 경로가 없는 것인지, 서버가 연결을 받지 않는 것인지 구분할 수 있어야 한다. 계층을 나누면 확인할 증거가 달라진다.",
    "structure": "PC(Personal Computer, 개인 컴퓨터) → L2(Layer 2, 데이터 링크 계층) 스위치 → L3(Layer 3, 네트워크 계층) 라우터 → 서버. 송신: 응용 데이터 → TCP(Transmission Control Protocol, 전송 제어 프로토콜) 세그먼트 → IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) 패킷 → Ethernet 프레임 → 물리 신호. 수신은 역순.",
    "example": "(가상 예시) PC 192.0.2.10/24 → 스위치 S1 → 라우터 R1(왼쪽 192.0.2.1, 오른쪽 198.51.100.1) → 서버 198.51.100.20/24. 양쪽 호스트의 기본 게이트웨이는 각 링크의 R1 주소다. ① 서버 주소를 이미 아는 TCP 기반 HTTPS(Hypertext Transfer Protocol Secure, 암호화된 웹 통신) 클라이언트가 서버의 443번 포트로 연결하려 한다. ② 더 구체적인 경로가 없으므로 PC는 기본 게이트웨이 192.0.2.1을 다음 홉으로 선택한다. TCP를 운반할 IPv4 패킷의 목적지는 198.51.100.20이다. ③ ARP(Address Resolution Protocol, 주소 결정 프로토콜) 캐시에 게이트웨이의 유효한 MAC(Media Access Control, 매체 접근 제어) 주소가 있으면 TCP/IPv4 패킷을 담은 프레임을 바로 전송할 수 있다. 캐시가 비어 있으면 먼저 Ethernet 목적지 ff:ff:ff:ff:ff:ff인 ARP 요청(대상 IPv4 192.0.2.1)을 보내고 R1의 응답으로 MAC을 알아낸다. 어느 경우든 첫 TCP/IPv4 프레임의 목적지 MAC은 R1 왼쪽 MAC이다. ARP 요청 자체에는 TCP 헤더가 없다. ④ R1은 오른쪽 링크에서 서버의 MAC을 확보한 뒤 새 프레임으로 전달한다. ⑤ TCP 연결 후 TLS(Transport Layer Security, 전송 계층 보안) 협상이 성공하면 암호화된 웹 요청과 응답을 교환한다. 주소 변환 없는 예시다.",
    "boundary": "IP(Internet Protocol, 인터넷 프로토콜) 주소는 통신 상대의 네트워크 계층 주소이고 MAC 주소는 현재 Ethernet 링크의 전달 대상을 나타낸다. TCP 포트는 전송 계층 통신 종단의 식별 정보다. 포트 번호 443은 스위치의 물리 포트 번호가 아니다.",
    "use": "Cisco Catalyst 9300, IOS XE(시스코 네트워크 운영체제 제품군; IOS는 Internetwork Operating System) 17.12.x의 검증 예: L2 역할의 S1에서 show mac address-table로 PC와 R1 왼쪽 MAC이 예상 포트에 학습되었는지 확인한다(양쪽에서 프레임이 수신된 후). 별도로 IP 라우팅이 활성화된 R1 역할 장비에서 show ip route로 서버망 198.51.100.0/24의 직접 연결 경로를 확인하고, show ip arp로 주소 해석 후 PC·서버의 IPv4/MAC 대응을 확인한다. L2 전용 S1에 R1의 경로표나 ARP 캐시가 있다고 가정하지 않는다. 경로가 있어도 TCP 연결과 HTTPS 응답은 별도로 검증한다. 장비의 실제 명령 출력은 아직 수집하지 않았다.",
    "second": "(조건 비교) ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜) Echo 요청에는 TCP 포트가 없다. Ethernet과 IPv4는 여전히 필요하다. 따라서 모든 IP 패킷을 TCP 세그먼트라고 부를 수 없다.",
    "misconception": "오해: OSI(Open Systems Interconnection, 개방형 시스템 간 상호 연결) 7계층과 TCP/IP(Transmission Control Protocol / Internet Protocol, 전송 제어 프로토콜 / 인터넷 프로토콜) 4계층의 번호가 일대일 대응한다. 실제: 모델마다 기능을 묶는 방식이 다르므로 어떤 헤더를 읽고 어떤 기능을 수행하는지 먼저 판단한다.",
    "definition": "OSI(Open Systems Interconnection, 개방형 시스템 간 상호 연결)는 아래부터 물리·데이터 링크·네트워크·전송·세션·표현·응용의 일곱 계층으로 설명한다. TCP/IP(Transmission Control Protocol / Internet Protocol, 전송 제어 프로토콜 / 인터넷 프로토콜) 네 계층 모델은 링크·인터넷·전송·응용을 구분한다. PDU(Protocol Data Unit, 프로토콜 데이터 단위)는 해당 계층에서 처리하는 데이터 단위다. Ethernet의 프레임은 IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) 패킷을 담고, TCP는 포트와 순서 정보를 사용한다. MAC(Media Access Control, 매체 접근 제어)은 Ethernet의 링크 주소를 구분한다. HTTPS(Hypertext Transfer Protocol Secure, 암호화된 웹 통신)는 응용 서비스이며 여기서는 TCP 연결과 암호화 세션이 성립한 경우를 설명한다.",
    "limit": "HTTP/3(Hypertext Transfer Protocol version 3, 하이퍼텍스트 전송 프로토콜 버전 3)는 QUIC(표준 프로토콜 이름: UDP 기반 다중화 보안 전송)을 사용한다. UDP는 User Datagram Protocol(사용자 데이터그램 프로토콜)이다. 모든 HTTPS가 TCP인 것은 아니다. 계층 모델은 장비가 반드시 한 계층에서만 동작한다는 뜻도 아니다. IOS XE 예제를 NX-OS(시스코 넥서스 데이터센터 운영체제) 명령의 근거로 사용하지 않는다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc1122",
      "https://www.rfc-editor.org/rfc/rfc9293",
      "https://datatracker.ietf.org/doc/html/rfc1122",
      "https://datatracker.ietf.org/doc/html/rfc9293",
      "https://datatracker.ietf.org/doc/html/rfc9114",
      "https://www.cisco.com/en/US/docs/internetworking/troubleshooting/guide/tr1907.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/command_reference/b_1712_9300_cr/system_management_commands.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html",
      "https://datatracker.ietf.org/doc/html/rfc9000",
      "https://datatracker.ietf.org/doc/html/rfc826"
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
    "question": "TCP 기반 HTTPS의 첫 TCP/IPv4 데이터 프레임에서 TCP 목적지 포트 443과 Ethernet 목적지 MAC은 각각 어떤 역할인가요?",
    "answer": "443은 TCP 서비스 종단을 구분하고 MAC은 현재 링크의 다음 수신자를 지정한다.",
    "englishKo": "원격 호스트는 목적지 IP 주소로 식별한다. 로컬 링크에서는 다음 홉 MAC 주소를 사용한다.",
    "examEnglish": {
      "question": "For a TCP-based HTTPS connection to a remote server, identify the destination MAC address in the first Ethernet frame carrying a TCP/IPv4 packet. The default gateway is the selected next hop and its ARP entry is valid.",
      "translation": "원격 서버로의 TCP 기반 HTTPS 연결에서 TCP/IPv4 패킷을 담은 첫 Ethernet 프레임의 목적지 MAC을 식별하세요. 기본 게이트웨이가 선택된 다음 홉이며 ARP 항목은 유효합니다.",
      "intent": "Identify는 특정 필드를 답하라는 뜻이다. 첫 ARP 프레임이 아니라 TCP/IPv4 패킷을 운반하는 첫 프레임이며 다음 홉과 캐시 조건을 명시했다.",
      "answer": "The default gateway's MAC address. 최종 서버의 IPv4 주소와 구별한다."
    },
    "referenceNote": "RFC 1122(Requirements for Internet Hosts), 1.1.3절·3.3.1.1절; RFC 9293(TCP), 3.1절·3.5절; RFC 9114(HTTP/3), 1절·3.1절. Cisco Troubleshooting TCP/IP의 Internet Protocols는 모델 비교에만 사용했다. Catalyst 9300 IOS XE 17.12.x의 System Management Commands(show mac address-table)와 Configuring IP Unicast Routing(Monitoring and Maintaining IP Addressing)은 명령 확인 근거다. RFC 9000 1절(QUIC의 역할과 TLS 통합); RFC 9114 3.2절(연결 설정). RFC 826의 Packet Generation 및 Packet Reception은 다음 홉 주소 해석과 캐시 조회·요청·응답의 근거다. Catalyst 9300 IOS XE 17.12.x Configuring IP Unicast Routing의 Monitoring and Maintaining IP Addressing은 R1 역할 장비의 show ip route 및 show ip arp 근거다."
  },
  "w01-d01/pm": {
    "title": "첫 홉과 ARP",
    "summary": "ARP(Address Resolution Protocol, 주소 결정 프로토콜)는 Ethernet에서 유니캐스트 전달을 위해 선택된 다음 홉의 IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) 주소에 대응하는 Ethernet MAC(Media Access Control, 매체 접근 제어) 주소를 알아내는 프로토콜이다.",
    "why": "목적지 IP(Internet Protocol, 인터넷 프로토콜)만 알아서는 현재 Ethernet 프레임의 수신자를 결정할 수 없다. 원격 서버의 MAC을 찾으려고 하면 일반적인 라우팅 환경에서 첫 홉으로 보내야 할 프레임을 만들지 못한다.",
    "structure": "목적지 IPv4 → 호스트 경로 선택 → 다음 홉 IPv4 → ARP 캐시 조회 → 필요 시 요청/응답 → 다음 홉 MAC으로 프레임 생성.",
    "example": "(가상 예시) PC(Personal Computer, 개인 컴퓨터) 192.0.2.10/24, 기본 게이트웨이 192.0.2.1, 서버 198.51.100.20/24. ① 목적지가 직접 연결 망 밖에 있고 더 구체적인 경로는 없다고 가정한다. 따라서 기본 경로를 고른다. ② 게이트웨이의 MAC이 캐시에 없다고 가정한다. ③ Ethernet 목적지 ff:ff:ff:ff:ff:ff로 ARP Request(요청)를 보내며 ARP 대상 IP는 192.0.2.1이다. ④ R1이 자신의 MAC을 담은 ARP Reply(응답)를 보낸다. ⑤ PC는 R1 왼쪽 MAC을 프레임 목적지에 넣고 IPv4 목적지는 198.51.100.20으로 유지한다.",
    "boundary": "DNS(Domain Name System, 도메인 이름 시스템)는 이름에 대한 주소 등 레코드를 조회한다. ARP(Address Resolution Protocol, 주소 결정 프로토콜)는 선택된 로컬 다음 홉의 IPv4와 MAC(Media Access Control, 매체 접근 제어)을 대응시킨다. ARP 요청의 Ethernet 목적지와 ARP 본문 Target Hardware Address(대상 하드웨어 주소)는 서로 다른 필드다.",
    "use": "Catalyst 9300 IOS XE 17.12.x에서 show ip arp로 IPv4/MAC/인터페이스 대응을, show ip route로 선택 가능한 IP 경로를 확인한다. 정상 예시는 R1 오른쪽 인터페이스에서 서버 주소를 서버 MAC과 대응시킨다. ARP 응답이 없다면 링크, 동일 VLAN(Virtual Local Area Network, 가상 근거리 통신망), 마스크, 대상 인터페이스 상태를 조사한다. 단일 ARP 캐시 누락은 장애의 확정 증거가 아니다.",
    "second": "(조건 비교) PC의 목적지가 같은 링크의 192.0.2.70/24이고 직접 연결 경로를 선택한다면 ARP 대상은 192.0.2.70 자체다. 캐시가 유효하면 새 ARP 요청 없이 전송할 수 있다.",
    "misconception": "오해: ARP가 스위치의 출력 포트를 알려 준다. 실제: 호스트의 ARP 캐시는 IP-MAC 대응이고 스위치의 MAC 테이블은 VLAN·MAC과 포트의 대응이다.",
    "definition": "일반적인 IPv4 유니캐스트 송신은 경로 선택이 먼저이고 주소 해석이 그 다음이다. 일반 요청에서 ARP 본문은 송신자 하드웨어/프로토콜 주소, 대상 프로토콜 주소, 동작 코드 등을 포함한다. 응답을 처리한 호스트는 사용 가능한 주소 대응을 캐시에 보관한다. 스위치는 ARP의 IP가 아니라 수신 Ethernet 프레임의 출발지 MAC을 보고 링크 계층 주소를 학습한다. 주소 해석 실패 시 IP 경로가 맞아도 해당 Ethernet 링크로 정상 전달하지 못할 수 있다.",
    "limit": "IPv4 브로드캐스트·멀티캐스트에는 개별 다음 홉 MAC을 찾는 이 ARP 절차가 필요하지 않다. IPv6(Internet Protocol version 6, 인터넷 프로토콜 버전 6)는 ARP 대신 Neighbor Discovery(이웃 발견)를 사용한다. Proxy ARP(대리 주소 해석), 정적 이웃 항목 및 정책은 단순 예시와 다를 수 있다. 기관 운영망에서는 캐시 삭제·임의 요청 생성 실습을 하지 않는다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc826",
      "https://www.rfc-editor.org/rfc/rfc1122",
      "https://datatracker.ietf.org/doc/html/rfc826",
      "https://datatracker.ietf.org/doc/html/rfc1122",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
      "https://datatracker.ietf.org/doc/html/rfc4861"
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
    "referenceNote": "RFC 826(An Ethernet Address Resolution Protocol), Packet format, Packet Generation, Packet Reception; RFC 1122, 3.3.1.1절. Cisco Catalyst 9300 IOS XE 17.12.x Configuring IP Unicast Routing의 Address Resolution·Proxy ARP·Monitoring and Maintaining IP Addressing에서 show ip arp/show ip route를 확인했다. RFC 4861 7.2절(Address Resolution)."
  },
  "w01-d02/am": {
    "title": "캡슐화와 프로토콜 번호",
    "summary": "캡슐화는 상위 프로토콜의 데이터에 하위 프로토콜의 전달 정보를 추가하는 과정이다.",
    "why": "패킷을 분석할 때 바깥 헤더가 다음 프로토콜을 지정한다. 이를 무시하고 포트나 고정 위치만 찾으면 ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜)를 TCP(Transmission Control Protocol, 전송 제어 프로토콜)로 해석하거나 태그가 있는 프레임의 헤더 위치를 잘못 읽게 된다.",
    "structure": "Ethernet [목적지 MAC(Media Access Control, 매체 접근 제어) | 출발지 MAC | EtherType | IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) [헤더 | ICMP/TCP/UDP | 데이터] | FCS]. FCS(Frame Check Sequence, 프레임 오류 검사용 값)는 실제 캡처에 없을 수도 있다.",
    "example": "(가상 예시) PC(Personal Computer, 개인 컴퓨터)가 원격 서버로 IPv4 Echo 요청을 보낸다. ① Ethernet II의 EtherType(프레임 내부 프로토콜 유형)이 0x0800이면 IPv4다. ② IPv4의 Protocol 값 1이면 ICMP다. ③ ICMP Type 8, Code 0이면 Echo Request다. ④ 식별자와 순번 및 데이터를 기록한다. ⑤ 서버의 응답에서는 Type 0과 주소 방향을 대조한다. 0x는 뒤 숫자가 16진수라는 표시다.",
    "boundary": "ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜) Echo는 TCP나 UDP(User Datagram Protocol, 사용자 데이터그램 프로토콜) 포트로 전달 종단을 식별하지 않는다. IPv4 Protocol 값 6은 TCP, 17은 UDP를 나타낸다. 단, 단편 오프셋이 0이고 필요한 헤더 바이트가 수집되어 있어야 해당 전송 헤더를 직접 판독할 수 있다. Ethernet EtherType과 IPv4 Protocol은 서로 다른 계층의 필드다.",
    "use": "Wireshark에서 Ethernet → Internet Protocol Version 4 → ICMP 순서로 펼치고 Protocol 값을 확인한다. 정상은 각 헤더의 유형과 실제 해석 내용이 일치하는 상태다. 예상과 다른 값이면 캡처 위치·태그·헤더 길이·다른 프로토콜 여부부터 확인한다. Cisco Catalyst 9300 IOS XE 17.12.x show interfaces는 인터페이스 상태와 관측 지점 후보를 확인하는 보조 수단이며 패킷 자체의 필드 판독을 대신하지 않는다.",
    "second": "(조건 비교) IPv4 Protocol 17인 UDP(User Datagram Protocol, 사용자 데이터그램 프로토콜)는 포트·길이·체크섬 헤더를 갖는다. Protocol 6인 TCP(Transmission Control Protocol, 전송 제어 프로토콜)는 포트와 순서 번호 등 별도 필드를 갖는다.",
    "misconception": "오해: 모든 패킷의 TCP 목적지 포트는 프레임의 같은 바이트 위치에 있다. 실제: 먼저 프로토콜 유형을 확인하고 IPv4 IHL(Internet Header Length, 인터넷 헤더 길이)과 TCP 헤더 길이, Ethernet 태그 여부를 해석한다.",
    "definition": "PDU(Protocol Data Unit, 프로토콜 데이터 단위)의 이름은 계층과 프로토콜에 따라 다르다. TCP 세그먼트 또는 UDP 데이터그램을 IPv4 패킷으로 운반할 수 있고 Ethernet 프레임은 해당 링크에서 IPv4 패킷을 운반한다. ICMP는 IP(Internet Protocol, 인터넷 프로토콜) 제어 메시지로 IP 안에 직접 실린다. 인터넷 번호 관리 기관 IANA(Internet Assigned Numbers Authority)의 등록값에서 IPv4 EtherType은 0x0800, ICMP/TCP/UDP 프로토콜 번호는 각각 1/6/17이다. 수신 측은 유형과 길이 정보를 기준으로 역캡슐화한다.",
    "limit": "IEEE(Institute of Electrical and Electronics Engineers, 전기전자공학자협회) 802.1Q 태그나 IPv4 옵션·단편화가 있으면 단순 고정 오프셋을 사용하지 않는다. 단편 오프셋이 0보다 큰 후속 IPv4 단편을 원래 전송 계층 헤더의 시작으로 해석하지 않는다. 재조립 결과와 단일 프레임에서 직접 읽은 값을 구별한다. 캡처가 FCS를 제공하지 않았다고 오류로 판정하지 않는다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc791",
      "https://www.rfc-editor.org/rfc/rfc9293",
      "https://www.rfc-editor.org/rfc/rfc768",
      "https://www.rfc-editor.org/rfc/rfc792",
      "https://datatracker.ietf.org/doc/html/rfc791",
      "https://datatracker.ietf.org/doc/html/rfc9293",
      "https://datatracker.ietf.org/doc/html/rfc768",
      "https://datatracker.ietf.org/doc/html/rfc792",
      "https://www.iana.org/assignments/protocol-numbers",
      "https://www.iana.org/assignments/ieee-802-numbers",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html",
      "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html"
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
    "referenceNote": "IANA IEEE 802 Numbers의 0800 항목 및 Protocol Numbers의 1/6/17 항목; RFC 791 3.1절; RFC 768 Format; RFC 792 Echo or Echo Reply Message; RFC 9293 3.1절. Catalyst 9300 IOS XE 17.12.x Configuring IP Unicast Routing의 show interfaces 예를 참고했다."
  },
  "w01-d02/pm": {
    "title": "라우터의 헤더 재작성",
    "summary": "라우터는 IP(Internet Protocol, 인터넷 프로토콜) 목적지에 따라 출력 링크를 선택하고, 그 링크에 맞는 새 프레임을 만든다.",
    "why": "라우터의 두 포트는 서로 다른 링크에 속할 수 있다. 첫 링크의 MAC(Media Access Control, 매체 접근 제어)을 끝까지 유지하면 다음 링크의 서버를 올바르게 지정하지 못한다. 어느 값이 유지되고 바뀌는지 알아야 경로 장애를 분석한다.",
    "structure": "PC(Personal Computer, 개인 컴퓨터) → S1(L2 스위치, Layer 2: 데이터 링크 계층) → R1 왼쪽 인터페이스 → R1 오른쪽 인터페이스 → 서버. IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) 목적지는 유지, Ethernet 주소 쌍은 라우팅 경계에서 변경.",
    "example": "(가상 예시) PC 192.0.2.10, R1 좌 192.0.2.1, 우 198.51.100.1, 서버 198.51.100.20. 두 /24 망, NAT(Network Address Translation, 네트워크 주소 변환) 없음, 양쪽 이웃 주소 결정 완료, TTL(Time To Live, 패킷 생존 한도) 64. ① PC→S1→R1의 Ethernet 출발지/목적지 주소는 PC MAC→R1 왼쪽 MAC이다. 예시로 PC=02:00:00:00:01:10, R1 왼쪽=02:00:00:00:01:01을 사용한다. ② R1이 198.51.100.20의 경로를 선택한다. ③ 일반적인 즉시 전달에서 TTL을 63으로 낮추고 IPv4 헤더 체크섬을 갱신한다. ④ 새 프레임의 MAC은 R1 오른쪽 02:00:00:00:02:01→서버 02:00:00:00:02:20이다. 두 링크 모두 IP 출발지는 192.0.2.10, 목적지는 198.51.100.20이다. ⑤ 서버가 자신의 IP 목적지에 해당하는 패킷을 처리한다.",
    "boundary": "일반 Layer 2 스위칭은 IP의 TTL(Time To Live, 패킷 생존 한도)을 감소시키지 않는다. 스위치가 Layer 3 라우팅 기능을 수행할 때는 라우터 역할의 처리와 구분한다.",
    "use": "Cisco Catalyst 9300 IOS XE 17.12.x를 격리 실습의 L3(Layer 3, 네트워크 계층) 역할로 선택할 경우 ip routing을 활성화하고, 두 전용 물리 포트 각각에 interface → no switchport → ip address 192.0.2.1 255.255.255.0(반대쪽 198.51.100.1 255.255.255.0) → no shutdown을 구성한다. 이는 플랫폼별 예이며 운영망 변경 명령이 아니다. show ip route에서 두 직접 연결 /24 경로, show ip interface에서 인터페이스 상태, show ip arp에서 다음 홉 대응을 확인한다. 경로·이웃·링크와 라우터 앞뒤 캡처를 대조한다.",
    "second": "(조건 비교) TTL이 1인 전달 대상 패킷은 다음 링크로 정상 전달되지 않는다. 조건에 따라 ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜) Time Exceeded(시간 초과)가 생성될 수 있다. 라우터 자신의 IP를 목적지로 하는 로컬 수신 패킷은 단순 통과 패킷과 구분한다.",
    "misconception": "오해: 라우터는 모든 프레임에서 IP 목적지도 자신의 주소로 바꾼다. 실제: 주소 변환 없는 일반 IPv4 전달은 최종 IP 목적지를 유지하고 링크 주소와 TTL을 갱신한다.",
    "definition": "IP(Internet Protocol, 인터넷 프로토콜) 경로 선택에서 목적지 주소와 일치하는 경로 중 가장 긴 프리픽스(주소 앞쪽 네트워크 부분)를 사용한다. 일반 전달 시 IPv4 TTL을 최소 1 낮추고 헤더 체크섬을 수정한다. 출력 Ethernet 링크의 다음 홉 MAC(Media Access Control, 매체 접근 제어)을 확보한 뒤 새 링크 프레임을 만든다. 수신 목적지가 라우터 자신의 주소이면 로컬 처리 판단이 먼저다. Cisco 구현의 제어·포워딩 테이블은 표준의 일반 경로 결정 원리와 구분해야 한다.",
    "limit": "NAT·터널·정책 기반 경로 선택·비-Ethernet 링크·IPv4 단편화는 이 단순 예제 밖이다. TTL이 항상 정확히 1만 감소한다고 일반화하지 않는다. Cisco IOS XE 구성은 다른 장비나 NX-OS(시스코 넥서스 운영체제)에 그대로 적용하지 않는다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc1812",
      "https://www.rfc-editor.org/rfc/rfc791",
      "https://datatracker.ietf.org/doc/html/rfc1812",
      "https://datatracker.ietf.org/doc/html/rfc791",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html"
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
    "referenceNote": "RFC 1812 5.2.3절(Local Delivery Decision), 5.2.4.3절(Next Hop Address), 5.3.1절(TTL); RFC 791 3.1절. Catalyst 9300 IOS XE 17.12.x Configuring IP Unicast Routing의 Assigning IP Addresses to Network Interfaces 및 Enabling IP Unicast Routing·Monitoring and Maintaining IP Addressing."
  },
  "w01-d03/am": {
    "title": "전달 주소와 수신 범위",
    "summary": "유니캐스트·브로드캐스트·멀티캐스트는 목적지 주소가 지정하는 수신 대상의 범위를 구분한다.",
    "why": "실제로 여러 포트에서 프레임이 보인다는 이유로 브로드캐스트라고 단정하면 미학습 유니캐스트나 멀티캐스트 전달을 잘못 진단한다.",
    "structure": "하나의 송신자 A → 개별 목적지 B / 링크 브로드캐스트 영역 / 멀티캐스트 그룹. 주소 유형과 실제 출력 포트 집합은 별도로 판단한다.",
    "example": "(독립 가상 예시) S1의 VLAN(Virtual Local Area Network, 가상 근거리 통신망) 10에 A·B·C, VLAN 20에 D가 있다. 모든 관련 포트가 정상 전달 상태라고 가정한다. ① 학습된 B의 개별 MAC(Media Access Control, 매체 접근 제어)을 목적지로 보내면 B 포트로 전달한다. ② ff:ff:ff:ff:ff:ff 프레임은 VLAN 10의 적격 포트에 복제한다. ③ IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) 그룹 주소로 보낸 패킷은 해당 그룹의 전달 상태에 따라 포트를 선택한다. ④ B의 개별 주소가 미학습이면 B와 C 쪽에 복제될 수 있으나 D의 다른 VLAN에는 일반 L2(Layer 2, 데이터 링크 계층) 전달로 넘어가지 않는다.",
    "boundary": "미학습 유니캐스트(Unknown unicast)는 여전히 개별 목적지 주소를 가진 프레임이다. 플러딩(Flooding)은 출력 포트로 복제하는 동작이다. 브로드캐스트(Broadcast)는 목적지 주소의 유형이다. 두 개념은 같지 않다.",
    "use": "Catalyst 9300 IOS XE 17.12.x에서 show mac address-table vlan 10으로 개별 주소의 학습 상태, show ip igmp snooping groups vlan 10으로 IPv4 그룹 포트 정보를, show ip igmp snooping mrouter vlan 10으로 멀티캐스트 라우터 포트를 확인한다. 정상 여부는 목적지 주소와 VLAN, 실제 포트 상태, 가입 정보에 맞춰 판단한다. 다른 VLAN에서 프레임이 보이면 실제 태그·관측 지점부터 확인한다.",
    "second": "(조건 비교) 그룹 수신자 B만 가입한 상황이라도 IGMP(Internet Group Management Protocol, 인터넷 그룹 관리 프로토콜) 스누핑이 꺼져 있거나 그룹 상태를 모르면 더 많은 포트에 전달될 수 있다. 알려진 일반 그룹에서도 멀티캐스트 라우터 연결 포트 등을 고려한다. 예를 들어 224.0.0.0/24의 링크 로컬 제어 범위는 일반 가입 기반 전달과 구분한다. RFC 4541은 이 범위의 비-IGMP 패킷을 모든 해당 전달 포트로 보내도록 권고한다.",
    "misconception": "오해: 유니캐스트는 언제나 출력 포트 하나, 멀티캐스트는 무조건 가입자 포트만 사용한다. 실제: 개별 MAC 학습, 그룹 관리, 전달 정책과 포트 상태가 실제 복제 범위를 결정한다.",
    "definition": "유니캐스트(Unicast)는 한 개별 주소를, 브로드캐스트는 해당 링크의 브로드캐스트 주소를, 멀티캐스트(Multicast)는 그룹 주소를 대상으로 한다. MAC(Media Access Control, 매체 접근 제어) 주소와 IP(Internet Protocol, 인터넷 프로토콜) 목적지 유형을 구분한다. VLAN(Virtual Local Area Network, 가상 근거리 통신망)은 논리적 브로드캐스트 영역을 구분한다. IGMP(Internet Group Management Protocol, 인터넷 그룹 관리 프로토콜) 스누핑은 IPv4 그룹 관리 메시지를 관찰해 스위치가 전달 포트 범위를 줄이도록 돕는다. 프레임을 받은 포트와 호스트의 상위 계층이 실제로 수신한 결과는 동일하지 않을 수 있다.",
    "limit": "VLAN 경계, 차단 포트, 멀티캐스트 라우터 및 그룹 상태에 따라 실제 전달은 다르다. Week 01 단순 모델은 실제 IGMP 가입·타이머·그룹별 하드웨어 동작을 검증하지 않는다. 위 네 호스트 예시는 기본 PC(Personal Computer, 개인 컴퓨터)→S1→R1→서버 구성과 별도의 개념 사례다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc1112",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/cdp-lldp-mac-udld/cdp-lldp-mac-udld-configuration-guide/c-configure-mac.html",
      "https://datatracker.ietf.org/doc/html/rfc1112",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/command_reference/b_1712_9300_cr/system_management_commands.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/ip_mcast_rtng/b_1712_ip_mcast_rtng_9300_cg/configuring_igmp.html",
      "https://datatracker.ietf.org/doc/html/rfc4541"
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
    "referenceNote": "RFC 1112(Host extensions for IP multicasting) 3절 및 6.4절; Catalyst 9300 IOS XE 17.12.x Administering the Device의 MAC Addresses and VLANs, System Management Commands의 show mac address-table, Configuring IGMP의 IGMP Snooping 및 Monitoring IGMP Snooping Information. RFC 4541(정보 제공 문서) 2.1.2절의 데이터 전달 권고; 장비별 구현 및 설정은 별도 확인."
  },
  "w01-d03/pm": {
    "title": "MAC 학습과 플러딩",
    "summary": "스위치는 수신한 프레임의 출발지 MAC(Media Access Control, 매체 접근 제어)과 수신 포트를 학습하고 목적지 MAC으로 출력 포트를 결정한다.",
    "why": "스위치가 목적지 주소를 모르면 정상 네트워크에서도 여러 포트에 프레임을 복제할 수 있다. 이를 학습 장애나 브로드캐스트 폭주로 오인하지 않으려면 테이블 상태를 함께 봐야 한다.",
    "structure": "프레임 수신 → 출발지 MAC 학습 → VLAN(Virtual Local Area Network, 가상 근거리 통신망)별 목적지 조회 → 알려진 포트 전달 또는 미학습 복제 → 응답 프레임 출발지 학습.",
    "example": "(독립 가상 예시) S1 VLAN 10의 P1에 A, P2에 B, P3에 C가 있고 모두 전달 가능하다. A는 B의 개별 MAC을 이미 알고 있으나 S1의 동적 B 항목은 없다고 가정한다. ① A→B 프레임 수신으로 A/P1 학습. ② B 조회 실패로 P2·P3 복제. ③ B가 응답하고 C의 일반 수신 인터페이스는 자신에게 향하지 않은 개별 주소의 프레임을 정상 통신 데이터로 수신하지 않는다. 단, 허용된 무차별 수신 모드(Promiscuous mode)의 캡처에는 보일 수 있다. ④ B/P2 학습. ⑤ 이후 A→B는 P2로 전달한다.",
    "boundary": "ARP(Address Resolution Protocol, 주소 결정 프로토콜) 캐시는 IP-MAC 관계를 저장한다. 스위치 MAC(Media Access Control, 매체 접근 제어) 테이블은 VLAN(Virtual Local Area Network, 가상 근거리 통신망)·MAC·포트의 관계를 저장한다. 목적지 MAC을 조회한다는 말은 목적지 주소를 학습한다는 뜻이 아니다.",
    "use": "Catalyst 9300 IOS XE 17.12.x show mac address-table vlan 10을 트래픽 전후에 읽는다. Vlan, Mac Address, Type, Ports 열을 대응시킨다. 동적 항목이 예상 수신 포트에 나타나는지 비교한다. 같은 VLAN 내에서 예상하지 못한 포트에 주소가 보이면 실제 연결·루프·MAC 이동 가능성을 추가 조사하되 한 번의 표만으로 원인을 단정하지 않는다.",
    "second": "(조건 비교) B의 동적 주소가 만료되면 다음 프레임은 다시 미학습 상태일 수 있다. 목적지 주소가 수신 포트로 이미 등록되어 있으면 일반적으로 같은 포트로 재전송하지 않는다.",
    "misconception": "오해: 스위치는 모든 포트의 MAC을 미리 알며 ARP를 직접 사용해 목적지 스위치 포트를 구한다. 실제: 일반 L2(Layer 2, 데이터 링크 계층) 학습의 근거는 수신 프레임의 출발지와 수신 포트다.",
    "definition": "스위치 주소 테이블의 동적 항목은 실제 수신 트래픽으로 학습·갱신될 수 있고 사용하지 않은 항목은 만료될 수 있다. 목적지 조회는 VLAN별로 수행한다. 미학습 프레임은 일반적인 전달 상태의 동일 VLAN 적격 포트에 복제되며 수신 포트는 제외한다. 학습된 주소가 다른 VLAN에서 자동으로 알려진 주소가 되는 것은 아니다. Cisco Catalyst 9300 IOS XE 17.12.x 문서는 동적 주소 자동 학습과 기본 만료 시간을 300초로 설명한다. 이 수치는 해당 플랫폼 문서 기준이며 보편적인 Ethernet 고정값이 아니다.",
    "limit": "정적 항목, 보안 설정, VLAN 및 포트의 실제 전달 상태, MAC 학습 비활성화 등은 결과를 변경할 수 있다. 기본 만료 시간은 실장비 설정으로 재확인해야 한다. 단순 모델은 실제 장비의 타이머 진행이나 하드웨어 학습 시점을 재현한다고 주장하지 않는다.",
    "sources": [
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/cdp-lldp-mac-udld/cdp-lldp-mac-udld-configuration-guide/c-configure-mac.html",
      "https://www.rfc-editor.org/rfc/rfc826",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/command_reference/b_1712_9300_cr/system_management_commands.html",
      "https://datatracker.ietf.org/doc/html/rfc826"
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
    "referenceNote": "Catalyst 9300 IOS XE 17.12.x Administering the Device의 MAC Address Table Creation, MAC Addresses and VLANs, Table 2 Default Settings for the MAC Address; System Management Commands의 show mac address-table. RFC 826은 ARP 주소 대응과 구별하는 근거다."
  },
  "w01-d04/am": {
    "title": "장비별 판단 범위",
    "summary": "스위칭, 라우팅, 방화벽은 각각 다른 정보와 목적에 따라 트래픽 전달을 판단하는 기능이다.",
    "why": "경로가 존재하는 것과 보안 정책이 허용하는 것은 다르다. 서비스 장애에서 장비의 이름만으로 원인을 결정하지 않고 기능별 증거를 확인해야 한다.",
    "structure": "기본 경로 PC(Personal Computer, 개인 컴퓨터) → L2(Layer 2, 데이터 링크 계층) 스위치 → L3(Layer 3, 네트워크 계층) 라우터 → 서버. 보안 기능 비교 사례는 별도로 경로 중간에 정책 검사 기능을 추가한다.",
    "example": "(가상 예시) PC 192.0.2.10에서 서버 198.51.100.20의 TCP(Transmission Control Protocol, 전송 제어 프로토콜) 443 서비스를 요청한다. ① S1은 목적지 MAC으로 R1 방향을 고른다. ② R1은 최종 IP(Internet Protocol, 인터넷 프로토콜) 목적지로 오른쪽 경로를 고른다. ③ 별도 상태 기반 방화벽 기능이 경로에 있다면 해당 정책과 연결 상태로 허용 여부를 판단한다. ④ 서버가 TCP 연결을 수락하는지 확인한다. ⑤ 이 예의 TCP 기반 HTTPS에서는 TLS 협상과 응용 응답까지 따로 확인한다. 방화벽 추가는 Week 01 기본 네 장비 토폴로지와 구분한 사례다.",
    "boundary": "스위치는 무조건 L2만, 라우터는 무조건 L3만 처리한다는 설명은 장비 기능을 지나치게 단순화한다. L3 스위치는 라우팅을 수행할 수 있고 라우터에 방화벽 정책을 적용할 수도 있다. 경로의 존재는 서비스 성공의 충분조건이 아니다.",
    "use": "스위치/라우팅 확인 예는 Catalyst 9300 IOS XE 17.12.x show mac address-table, show ip route, show ip arp이다. 별도 방화벽 예는 지원되는 Cisco IOS XE 17.x 라우터의 Zone-Based Policy Firewall(영역 기반 정책 방화벽)이며 show policy-map type inspect zone-pair session으로 상태 기반 검사 세션을 확인한다. 정상이라면 예상 경로와 허용 정책, 왕복 트래픽, 서버 연결 증거가 일치해야 한다. 방화벽 명령은 Catalyst 9300 명령으로 간주하지 않는다.",
    "second": "(조건 비교) MAC 학습과 서버 경로는 정상이어도 정책이 TCP 443을 차단하거나 서버가 수신하지 않으면 연결이 실패할 수 있다. 반대로 ping 허용과 TCP 서비스 허용은 별개다.",
    "misconception": "오해: 라우팅이 정상이라면 네트워크 장애가 아니고 서버 문제다. 실제: 다음 홉 주소 해석, 반환 경로, 정책, 관측 손실 등 여러 가능성이 남는다.",
    "definition": "L2(Layer 2, 데이터 링크 계층) 스위칭은 링크 주소와 논리 링크 범위를 사용한다. L3(Layer 3, 네트워크 계층) 라우팅은 목적지 IP(Internet Protocol, 인터넷 프로토콜)에 맞는 경로를 선택한다. 상태 기반 방화벽은 정책과 추적한 흐름 정보를 함께 사용한다. TCP(Transmission Control Protocol, 전송 제어 프로토콜)의 연결 설정과 응용 응답은 별도 단계다. MAC(Media Access Control, 매체 접근 제어) 주소 학습표와 IP 경로표, 방화벽 검사 세션은 관찰 대상이 다르다.",
    "limit": "실제 제품별 정책 처리 순서·주소 변환·상태 동기화·기본값은 별도로 확인한다. Week 01 Tier A 모델은 방화벽 정책 엔진, 실제 Cisco 검사 세션 또는 하드웨어 구현을 재현하지 않는다. 이 회차는 역할 비교이며 운영 장비에 정책을 설정하지 않는다.",
    "sources": [
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/c9000/lyr2-fwd/cdp-lldp-mac-udld/cdp-lldp-mac-udld-configuration-guide/c-configure-mac.html",
      "https://www.rfc-editor.org/rfc/rfc1812",
      "https://www.rfc-editor.org/rfc/rfc9293",
      "https://datatracker.ietf.org/doc/html/rfc1812",
      "https://datatracker.ietf.org/doc/html/rfc9293",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/command_reference/b_1712_9300_cr/system_management_commands.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html",
      "https://www.cisco.com/c/en/us/td/docs/routers/ios/config/17-x/sec-vpn/b-security-vpn/m_sec-zone-pol-fw-xe.html"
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
    "referenceNote": "RFC 1812 5.2.4절, RFC 9293 3.5절. Catalyst 9300 IOS XE 17.12.x Administering the Device·System Management Commands·Configuring IP Unicast Routing. Cisco IOS XE 17.x Security and VPN Configuration Guide, Zone-Based Policy Firewalls의 정책 동작 및 show policy-map type inspect zone-pair session 절."
  },
  "w01-d04/pm": {
    "title": "관측과 가설 분리",
    "summary": "장애 분석은 실제로 관찰한 증거와 아직 검증하지 않은 원인 가설을 구분하는 과정이다.",
    "why": "ping 성공이나 실패만으로 서비스 상태를 결론 내리면 정상 경로를 잘못 변경할 수 있다. 같은 조건으로 한 구간씩 검증해야 한다.",
    "structure": "IP(Internet Protocol, 인터넷 프로토콜) 도달성 확인 → TCP(Transmission Control Protocol, 전송 제어 프로토콜) 연결 관찰 → 경계 전후 비교 → 서버 수신·반환 경로 조사 → 증거와 가설 기록.",
    "example": "(가상 예시) PC(Personal Computer, 개인 컴퓨터)에서 서버 198.51.100.20으로 ping은 성공하지만 TCP 443 연결이 실패한다. ① 동일 PC·목적지·시간 조건을 기록한다. ② SYN(Synchronize, 순서 동기화) 비트가 설정된 최초 TCP 세그먼트가 PC에서 실제로 송신되었는지 확인한다. ③ R1/서버 쪽에서 해당 SYN이 도착하는지 비교한다. ④ 서버의 SYN-ACK(Synchronize-Acknowledgment, 순서 동기화 및 확인 응답) 또는 RST(Reset, 연결 재설정) 관측과 반환 경로를 확인한다. ⑤ 정상 사례와 한 가지 조건만 바꾸어 원인 가설을 검증한다.",
    "boundary": "ping은 ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜) Echo를 확인하는 시험이다. SYN(Synchronize, 순서 동기화), ACK(Acknowledgment, 확인 응답), RST(Reset, 연결 재설정)는 TCP(Transmission Control Protocol, 전송 제어 프로토콜)의 제어 비트다. TCP 연결 성공도 응용 응답 성공과 다르다.",
    "use": "Catalyst 9300 IOS XE 17.12.x에서 ping으로 해당 장비 출발의 도달성, show ip route로 경로를 읽는다. 장비에서 실행한 ping의 출발지는 PC와 다를 수 있으므로 PC 시험을 대신한다고 간주하지 않는다. 패킷의 출발지·목적지·포트·시간을 맞추고 양쪽 관측을 비교한다. SYN만 보이면 아직 실패 위치를 확정하지 못한 것이다.",
    "second": "(조건 비교) TCP 연결은 성립하지만 웹 요청이 실패한다면 TLS(Transport Layer Security, 전송 계층 보안) 협상과 응용 응답을 별도 확인한다. 이름으로만 접속이 실패하면 DNS(Domain Name System, 도메인 이름 시스템) 조회 조건도 조사한다.",
    "misconception": "오해: SYN-ACK가 보이지 않으면 반드시 방화벽이 차단했다. 실제: 서버 무응답, 반환 경로, 수집 필터, 관측 지점, 패킷 손실 가능성을 검증해야 한다.",
    "definition": "일반적인 TCP 연결 설정은 SYN → SYN-ACK → ACK의 세 단계다. Echo 성공은 시험한 두 종단 사이의 해당 ICMP 교환이 성공했다는 관측이다. TCP는 포트와 순서 정보를 갖는 별도의 프로토콜이므로 ICMP 도달성으로 서비스 연결을 보장할 수 없다. 보고서에는 관측 사실, 예상 상태, 가능한 원인, 다음 확인 위치를 분리해 기록한다. 예를 들어 서버에서 SYN을 수신했다는 관측은 순방향 전달을 뒷받침하지만 서버가 SYN-ACK를 내보냈다는 증거까지 되지는 않는다.",
    "limit": "TCP RST 역시 어느 장비가 보냈고 어떤 상태였는지 확인해야 한다. TLS 오류와 응용 오류는 이 회차의 TCP 연결 증거 범위를 벗어난다. 단일 지점 캡처로 정책의 정확한 내부 처리나 무응답 원인을 추정해 확정하지 않는다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc792",
      "https://www.rfc-editor.org/rfc/rfc9293",
      "https://datatracker.ietf.org/doc/html/rfc792",
      "https://datatracker.ietf.org/doc/html/rfc9293",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/troubleshooting_the_software_configuration.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html"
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
    "referenceNote": "RFC 792 Echo or Echo Reply Message; RFC 9293 3.5절(Establishing a Connection), 3.5.2절(Reset Generation). Catalyst 9300 IOS XE 17.12.x Troubleshooting the Software Configuration의 Ping 및 Configuring IP Unicast Routing의 show ip route."
  },
  "w01-d05/am": {
    "title": "ICMP Echo 캡처 판독",
    "summary": "ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜) Echo 캡처를 판독하면 요청과 응답의 주소, 유형 및 대응 관계를 확인할 수 있다.",
    "why": "패킷이 보인다는 사실만으로 왕복 통신 성공을 판정하면 안 된다. 요청과 응답을 짝지어야 해당 시험이 성공했는지 판단할 수 있다.",
    "structure": "Ethernet → IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4)(Protocol 1) → ICMP(Type, Code, Checksum, Identifier, Sequence Number) → 데이터.",
    "example": "(기존 합성 캡처와 별도의 설명 예시) 같은 링크의 A 192.0.2.10→B 192.0.2.20에 type 8, code 0, id 0x1001, seq 1 요청이 있다고 가정한다. ① IPv4 Protocol 1 확인. ② ICMP 유형과 코드 확인. ③ 역방향 B→A type 0, code 0 확인. ④ id 0x1001, seq 1을 짝지어 비교한다. ⑤ 요청의 데이터가 응답에 되돌아오는지 확인한다. 이 수치는 설명용 예상값이며 실제 파일에서 읽은 값이라는 주장이 아니다.",
    "boundary": "ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜)의 Identifier(식별자)와 Sequence Number(순번)는 TCP/UDP 포트가 아니다. 같은 값만으로 모든 동시 요청을 식별할 수는 없으므로 주소·시간도 확인한다. 송신 지점에서 요청과 응답이 일치하면 그 시험의 왕복 관측을 뒷받침하지만 다른 서비스 성공을 증명하지는 않는다.",
    "use": "Wireshark에서 표시 필터 icmp를 적용하고 type, code, id, seq를 펼친다. 정상 예는 요청과 응답의 방향, 유형과 식별 정보가 대응한다. Catalyst 9300 IOS XE 17.12.x의 ping은 별도 장비 출발 시험으로 사용 가능하다. 화면에서 응답이 보이지 않으면 표시 필터와 실제 수집 여부를 먼저 확인한다.",
    "second": "(조건 비교) 순번 1 요청에 대해 순번 2 응답만 보이면 그 응답을 순번 1 성공 증거로 쓰지 않는다. 양쪽 주소가 같은 두 흐름이라도 시각과 식별자를 대조한다.",
    "misconception": "오해: ping 응답의 type 8은 성공이다. 실제: IPv4 Echo 요청은 Type 8, 응답은 Type 0이고 양쪽 Code는 0이다. 요청이 보인 것만으로 응답 도착을 증명하지 못한다.",
    "definition": "IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4)의 Protocol 1은 ICMP를 의미한다. Echo 응답 생성은 요청의 주소 방향을 뒤집고 유형과 체크섬을 조정하며 수신한 데이터를 되돌려 준다. 송신자는 식별자와 순번을 대응 확인에 사용할 수 있다. 관측한 패킷을 주소, 유형, 코드, 식별자, 순번의 조합으로 기록하면 추후 결과 비교에 활용할 수 있다.",
    "limit": "NAT(Network Address Translation, 네트워크 주소 변환), 캡처 위치, 여러 동시 시험, 패킷 손실이 있으면 추가 정보가 필요하다. 실제 장비 캡처가 아닌 합성 PCAP(Packet Capture, 패킷 캡처 파일)은 학습 자료로 표시한다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc792",
      "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
      "https://datatracker.ietf.org/doc/html/rfc792",
      "https://www.iana.org/assignments/protocol-numbers",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/troubleshooting_the_software_configuration.html"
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
    "referenceNote": "RFC 792 Echo or Echo Reply Message(14–15쪽); IANA Protocol Numbers의 ICMP=1; Wireshark User’s Guide 6.4절 Building Display Filter Expressions; Catalyst 9300 IOS XE 17.12.x Troubleshooting the Software Configuration의 Ping."
  },
  "w01-d05/pm": {
    "title": "캡처 필터와 관측 위치",
    "summary": "캡처 필터와 관측 위치는 분석자가 실제로 볼 수 있는 패킷의 범위를 결정한다.",
    "why": "응답이 안 보인다는 관측은 응답이 없다는 결론과 다르다. 저장 단계에서 빠졌는지, 표시에서 숨겨졌는지, 실제 다른 지점에서 손실됐는지를 구분해야 한다.",
    "structure": "인터페이스 수집 → 수집 필터 → 저장 패킷 → 표시 필터 → 화면. 다른 관측 지점의 저장 패킷과 비교.",
    "example": "(가상 예시) A 캡처에서 icmp.type == 8로 요청만 표시 중이다. ① 표시 필터를 지워 저장된 응답이 있는지 확인한다. ② 수집 필터·인터페이스·수집 시간을 확인한다. ③ 서버 B의 요청 수신 및 응답 송신 기록을 주소 방향·식별자·순번·시간으로 대응시킨다. ④ B가 응답을 실제 송신했지만 A에 없다면 반환 경로의 관측 지점을 추가 비교한다. ⑤ 조사 대상과 관측 사실을 남긴다.",
    "boundary": "Capture filter(수집 필터)는 수집할 패킷을 제한한다. Display filter(표시 필터)는 이미 수집된 패킷 중 화면에 나타낼 대상을 선택한다. 표시 필터를 해제한다고 수집되지 않은 패킷을 되살릴 수 없다.",
    "use": "Wireshark의 수집 필터 예는 icmp, 표시 필터 예는 icmp.type == 8이다. 문법과 적용 시점이 다르다. 정상 검증에서는 양쪽 시각·방향·인터페이스·식별자·순번을 기록한다. Cisco Catalyst 9300 IOS XE 17.12.x show interfaces의 상태 정보는 관측 지점의 링크 확인에 참고할 수 있으나 캡처의 완전성을 보장하지 않는다.",
    "second": "(조건 비교) B에서도 요청이 수집되지 않았다면 B의 수집 조건을 먼저 확인하고 순방향 경로 조사로 이동한다. B가 수집 중이 아니었다면 요청 미도착의 증거가 될 수 없다.",
    "misconception": "오해: 스위치에 연결한 일반 PC(Personal Computer, 개인 컴퓨터)에서 전체 VLAN(Virtual Local Area Network, 가상 근거리 통신망)의 학습된 유니캐스트가 모두 보인다. 실제: 스위치는 일반적으로 목적지 포트로 전달하며 다른 트래픽을 보려면 허가된 관측 구조가 필요하다.",
    "definition": "패킷 분석은 저장된 관측을 해석하는 일이다. 표시 필터로 패킷 필드나 프로토콜을 비교할 수 있고 수집 필터는 수집 전에 관심 범위를 제한한다. A의 송신, B의 수신, B의 송신, A의 수신은 각각 독립된 관측 사건이다. 정상/장애 판단은 이 사건을 대응시키고 사라진 구간 후보를 좁히는 과정이다. 반환 경로와 순방향 경로가 반드시 동일할 필요는 없다.",
    "limit": "암호화, 수집 손실, 포트 미러링 설정, 장비별 관측 기능 및 시간 차이로 볼 수 있는 정보가 달라진다. PCAP(Packet Capture, 패킷 캡처 파일)에는 실제 업무 데이터나 인증정보를 기록·공유하지 않는다.",
    "sources": [
      "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
      "https://www.rfc-editor.org/rfc/rfc792",
      "https://www.wireshark.org/docs/wsug_html_chunked/ChCapCaptureFilterSection.html",
      "https://datatracker.ietf.org/doc/html/rfc792",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html"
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
    "referenceNote": "Wireshark User’s Guide 4.10절 Filtering while capturing, 6.4절 Building Display Filter Expressions; RFC 792 Echo 형식. Catalyst 9300 IOS XE 17.12.x Administering the Device의 MAC Address Table Creation 및 Configuring IP Unicast Routing의 show interfaces 예."
  },
  "w01-d06/": {
    "title": "격리 가상망 검증 실습",
    "summary": "격리 가상망에서 예상 패킷과 실제 관측 패킷을 비교해 통신 원리를 검증한다.",
    "why": "설명을 외우는 것과 직접 증거로 판단하는 것은 다르다. 실습 결과에는 어떤 환경에서 무엇을 관측했는지와 실패 조건까지 남겨야 재현할 수 있다.",
    "structure": "PC(Personal Computer, 개인 컴퓨터) 192.0.2.10/24 → S1(L2(Layer 2, 데이터 링크 계층) 스위치) → R1(L3(Layer 3, 네트워크 계층) 라우터: 192.0.2.1/24, 198.51.100.1/24) → 서버 198.51.100.20/24. 이 구조는 설명용 설계이며 아직 모델/장비 실행 결과가 아니다.",
    "example": "(격리 가상망 실습 계획) ① 두 호스트 주소·마스크·게이트웨이(PC 192.0.2.1, 서버 198.51.100.1)와 장비 인터페이스를 격리 환경에서만 구성하고 기록한다. ② 링크 상태와 R1의 두 직접 연결 경로를 확인한다. ③ PC 쪽과 서버 쪽에서 수집을 시작하고 PC→서버 ping을 실행한다. ④ 예상값: 요청 목적지 IP(Internet Protocol, 인터넷 프로토콜) 유지, R1 통과 후 Ethernet 주소 쌍 변경, 일반 전달 시 TTL(Time To Live, 패킷 생존 한도) 감소; 응답 Type 0과 식별자·순번 대응. ⑤ 실제 값과 예상 값을 비교하고 일치하지 않은 이유를 기록한다. 수집·장비 실행은 수행 전이다.",
    "boundary": "기존 Week 01 합성 캡처의 같은 링크 사례를 읽는 것은 두 서브넷의 R1 경계 검증을 실행한 것과 다르다. 합성 파일 분석, 시뮬레이터 예상, 실제 가상 장비 수집을 각각 별도 증거로 기록한다.",
    "use": "격리 실습에 Catalyst 9300 IOS XE 17.12.x를 L3 역할로 사용한다면 d02/pm의 routed port 설정 예를 따른다. show ip interface, show ip route, show ip arp로 정상 상태를 먼저 기록하고 Wireshark에서 icmp 필터로 요청/응답을 확인한다. 보고 항목은 구성·관측 지점·예상 필드·실제 필드·가설·검증 결과다. 장비에서 실행한 출력은 아직 없다.",
    "second": "(조건 비교) 기본 구성을 기록한 뒤 격리 환경에서만 R1과 서버 사이 링크가 끊긴 상황을 가정한다. 정상 때와 달리 왕복 시험이 실패할 수 있다. 장애 후보는 링크 상태·경로·주소 해석·관측을 대조해 좁히고 복구 후 동일 시험을 반복한다. 구체적 모델 결과는 아직 미생성이다.",
    "misconception": "오해: 합성 캡처에 예상 필드가 있으므로 실제 Cisco 장비까지 검증했다. 실제: 합성 데이터는 해당 자료의 필드 의미를 검증할 수 있을 뿐 장비 동작의 독립 증거가 아니다.",
    "definition": "ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜) Echo Request는 Type 8, Echo Reply는 Type 0이며 대응 정보로 식별자와 순번을 사용한다. L2(Layer 2, 데이터 링크 계층)에서 Ethernet MAC(Media Access Control, 매체 접근 제어)을, L3(Layer 3, 네트워크 계층)에서 IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) 주소와 TTL(Time To Live, 패킷 생존 한도)을 확인한다. 예상 결과는 명시한 주소·라우팅·정책 조건에서 도출하고 실제 패킷의 결과와 독립적으로 비교한다.",
    "limit": "실제 기관망·운영 장비에서는 임의 설정, 링크 중단, 캡처를 수행하지 않는다. 시뮬레이터, PCAP(Packet Capture, 패킷 캡처 파일) 및 독립 실습 검증은 다음 제작 단계의 산출물이며 이번 개념 작성 단계에서 실행했다고 주장하지 않는다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc792",
      "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
      "https://datatracker.ietf.org/doc/html/rfc792",
      "https://datatracker.ietf.org/doc/html/rfc1812",
      "https://www.wireshark.org/docs/wsug_html_chunked/ChCapCaptureFilterSection.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html"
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
    "referenceNote": "RFC 792 Echo or Echo Reply Message; RFC 1812 5.2.3절·5.2.4.3절·5.3.1절; Wireshark User’s Guide 4.10절·6.4절. Catalyst 9300 IOS XE 17.12.x Configuring IP Unicast Routing의 Assigning IP Addresses to Network Interfaces 및 Monitoring and Maintaining IP Addressing."
  },
  "w01-review/": {
    "title": "계층·첫 홉·증거 종합",
    "summary": "Week 01의 핵심은 한 통신에서 경로 선택, 링크 전달, 상위 프로토콜 판독을 증거로 분리해 설명하는 것이다.",
    "why": "장애가 발생했을 때 어떤 값이 다음 홉에서 바뀌고 어떤 값이 최종 종단까지 유지되는지를 알아야 정확한 관측 지점을 선택할 수 있다.",
    "structure": "PC(Personal Computer, 개인 컴퓨터)의 목적지 경로 결정 → S1의 MAC(Media Access Control, 매체 접근 제어) 전달 → R1의 IP(Internet Protocol, 인터넷 프로토콜) 경로 및 헤더 재작성 → 서버의 수신 → 응답 경로·필드 대조.",
    "example": "(종합 가상 예시) PC 192.0.2.10/24에서 서버 198.51.100.20/24로 Echo 요청을 보낸다. R1은 192.0.2.1/24와 198.51.100.1/24, 두 호스트의 기본 게이트웨이는 각 링크의 R1 주소이며 두 방향 주소 해석이 가능하고 NAT(Network Address Translation, 네트워크 주소 변환) 없음이라고 가정한다. ① PC가 기본 경로를 선택해 192.0.2.1의 MAC을 확보한다. ② S1은 R1 쪽으로 전달한다. ③ R1은 서버망 경로를 선택해 새 Ethernet 프레임으로 전달한다. ④ 서버는 Type 8 요청을 처리해 Type 0 응답을 돌려보낸다. ⑤ 양쪽 관측에서 IP 주소 방향, MAC 변화, TTL(Time To Live, 패킷 생존 한도), 식별자와 순번을 비교한다.",
    "boundary": "IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) 경로표, ARP(Address Resolution Protocol, 주소 결정 프로토콜) 캐시, MAC 주소표는 서로 다른 판단을 지원한다. IP 목적지가 같다는 사실만으로 모든 링크의 MAC 주소가 같다고 결론 내리지 않는다.",
    "use": "Catalyst 9300 IOS XE 17.12.x 기준 show mac address-table → show ip route → show ip arp의 출력이 각각 어느 가설을 확인하는지 말로 설명한다. Wireshark에서 요청/응답 필드를 대응시키고 정상·실패 예를 표로 나눈다. 예시 출력이나 시뮬레이터 결과는 실제로 검증되기 전까지 예상값으로 기록한다.",
    "second": "(조건 비교) 192.0.2.70/24처럼 같은 직접 연결 링크의 목적지라면 PC는 게이트웨이가 아니라 목적지 호스트의 MAC을 해석한다. 반대로 원격 망에서 반환 경로가 없으면 요청이 도착해도 정상 왕복을 보장하지 않는다.",
    "misconception": "오해: ping이 성공했다면 모든 계층·서비스·보안 정책이 정상이다. 실제: 해당 조건의 ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜) 왕복만 성공한 것이다. TCP(Transmission Control Protocol, 전송 제어 프로토콜) 연결, 응용 서비스, 정책 검증은 별도다.",
    "definition": "OSI(Open Systems Interconnection, 개방형 시스템 간 상호 연결) 모델은 기능 분리에 도움이 된다. 호스트는 IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) 경로를 선택하고 ARP(Address Resolution Protocol, 주소 결정 프로토콜)로 다음 홉 MAC(Media Access Control, 매체 접근 제어)을 해석한다. 스위치와 라우터의 전달 판단은 계층이 다르다. 주소 변환 없는 일반 IPv4 라우팅은 최종 목적지 IP를 유지하지만 Ethernet 링크 주소와 TTL(Time To Live, 패킷 생존 한도)을 갱신한다. ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜) Echo는 식별자·순번·주소와 유형으로 비교한다.",
    "limit": "본 주차는 단순 Ethernet/IPv4 흐름의 원리를 다룬다. NAT(Network Address Translation, 네트워크 주소 변환), IPv6(Internet Protocol version 6, 인터넷 프로토콜 버전 6), 고가용성, 방화벽 상태와 실제 타이머 동작을 검증한 것은 아니다. Week 02에서는 기존 로드맵대로 Ethernet, MAC, ARP를 더 자세히 다룬다.",
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc826",
      "https://www.rfc-editor.org/rfc/rfc791",
      "https://www.rfc-editor.org/rfc/rfc792",
      "https://www.rfc-editor.org/rfc/rfc1122",
      "https://datatracker.ietf.org/doc/html/rfc1122",
      "https://datatracker.ietf.org/doc/html/rfc826",
      "https://datatracker.ietf.org/doc/html/rfc791",
      "https://datatracker.ietf.org/doc/html/rfc792",
      "https://datatracker.ietf.org/doc/html/rfc1812",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/command_reference/b_1712_9300_cr/system_management_commands.html",
      "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html"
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
    "referenceNote": "RFC 1122 1.1.3절·3.3.1.1절, RFC 826 Packet Generation, RFC 791 3.1절, RFC 1812 5.2.4.3절·5.3.1절, RFC 792 Echo. Catalyst 9300 IOS XE 17.12.x System Management Commands 및 Configuring IP Unicast Routing."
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
