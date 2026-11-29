window.academyEnglish = {
  "vocabulary": {
    "core": [
      [
        "OSI",
        "Open Systems Interconnection",
        "개방형 시스템 간 상호 연결. 통신 기능을 7계층으로 나누는 참조 모델."
      ],
      [
        "TCP/IP",
        "Transmission Control Protocol / Internet Protocol",
        "전송 제어 프로토콜과 인터넷 프로토콜을 중심으로 한 프로토콜 체계."
      ],
      [
        "TCP",
        "Transmission Control Protocol",
        "전송 제어 프로토콜. 연결과 순서 있는 바이트 전송을 다룸."
      ],
      [
        "UDP",
        "User Datagram Protocol",
        "사용자 데이터그램 프로토콜. 데이터그램 단위로 전송."
      ],
      [
        "IP / IPv4",
        "Internet Protocol / Internet Protocol version 4",
        "인터넷 프로토콜 / 버전 4. 출발지와 목적지 주소를 포함."
      ],
      [
        "ICMP",
        "Internet Control Message Protocol",
        "인터넷 제어 메시지 프로토콜. IPv4 ping은 Echo Request와 Reply를 사용."
      ],
      [
        "MAC",
        "Media Access Control",
        "매체 접근 제어. MAC address는 현재 링크에서 프레임을 전달할 때 쓰는 주소."
      ],
      [
        "ARP",
        "Address Resolution Protocol",
        "주소 결정 프로토콜. 현재 링크에서 다음 홉 IPv4 주소에 대응하는 링크 계층 주소를 확인."
      ],
      [
        "PDU",
        "Protocol Data Unit",
        "프로토콜 데이터 단위. 예를 들어 TCP segment와 Ethernet frame."
      ],
      [
        "TTL",
        "Time To Live",
        "패킷 생존 한도. IPv4 라우터가 패킷을 전달할 때 감소."
      ],
      [
        "FCS",
        "Frame Check Sequence",
        "프레임 오류 검사용 값. 캡처에서 항상 보이는 것은 아님."
      ],
      [
        "VLAN",
        "Virtual Local Area Network",
        "가상 근거리 통신망. 레이어 2 전달과 브로드캐스트 범위를 나눔."
      ],
      [
        "NAT",
        "Network Address Translation",
        "네트워크 주소 변환. 라우터 전후의 주소를 비교할 때 주소 변환 여부를 먼저 확인."
      ],
      [
        "NIC",
        "Network Interface Card",
        "네트워크 인터페이스 카드. 캡처할 연결을 찾는 단서."
      ],
      [
        "PCAP",
        "Packet Capture",
        "패킷 캡처 파일 형식. 합성 예제를 Wireshark에서 열 수 있음."
      ],
      [
        "DNS",
        "Domain Name System",
        "도메인 이름 시스템. 이름을 IP 주소 등과 연결."
      ],
      [
        "HTTP",
        "Hypertext Transfer Protocol",
        "하이퍼텍스트 전송 프로토콜. 웹 요청·응답의 의미를 정의."
      ],
      [
        "HTTPS",
        "Hypertext Transfer Protocol Secure",
        "암호화된 웹 통신. Week 01 예시에서는 TCP 목적지 포트 443 사용."
      ],
      [
        "TLS",
        "Transport Layer Security",
        "전송 계층 보안. HTTPS에서 전송 내용을 보호하는 프로토콜."
      ],
      [
        "IGMP",
        "Internet Group Management Protocol",
        "인터넷 그룹 관리 프로토콜. IPv4 멀티캐스트 그룹 가입에 사용."
      ],
      [
        "STP",
        "Spanning Tree Protocol",
        "스패닝 트리 프로토콜. 레이어 2 루프를 방지하며, Week 01에서는 선택지에 등장."
      ],
      [
        "PC",
        "Personal Computer",
        "개인용 컴퓨터. 가상 토폴로지의 송수신 호스트."
      ],
      [
        "L2 / L3",
        "Layer 2 / Layer 3",
        "데이터 링크 계층 / 네트워크 계층."
      ],
      [
        "Ethernet",
        "Ethernet",
        "이더넷. 합성 예제에서 IPv4 패킷을 담는 링크 방식."
      ],
      [
        "Wireshark",
        "Wireshark",
        "패킷을 수집하고 분석하는 도구."
      ],
      [
        "ping",
        "ping",
        "Echo 요청·응답으로 도달성을 확인하는 도구 또는 동작. 약어 풀이 없이 도구 이름으로 기억."
      ]
    ],
    "phrases": [
      [
        "physical layer",
        "물리 계층. 신호·케이블·매체를 다루는 계층."
      ],
      [
        "data link layer",
        "데이터 링크 계층. 현재 링크의 프레임과 MAC 주소."
      ],
      [
        "network layer / internet layer",
        "네트워크 계층 / 인터넷 계층. IP와 경로를 보는 계층."
      ],
      [
        "transport layer / application layer",
        "전송 계층 / 응용 계층. 각각 TCP 포트 등 연결 단서와 프로토콜의 서비스 의미를 확인."
      ],
      [
        "frame / packet / segment / datagram",
        "프레임 / 패킷 / 세그먼트 / 데이터그램. Week 01에서는 각각 Ethernet / IP / TCP / UDP의 데이터 단위로 연결."
      ],
      [
        "header / payload / trailer",
        "제어 정보를 앞에 담은 헤더 / 운반되는 데이터 / 끝에 추가되는 제어 정보."
      ],
      [
        "encapsulation / decapsulation",
        "캡슐화 / 역캡슐화. 하위 계층 헤더를 붙이거나 수신 측에서 벗겨 상위로 넘김."
      ],
      [
        "source / destination",
        "출발지 / 목적지. 어느 계층의 주소를 묻는지 반드시 함께 봄."
      ],
      [
        "MAC address / IP address",
        "현재 링크의 인터페이스 주소 / 인터넷 계층의 주소."
      ],
      [
        "source port / destination port",
        "출발지 포트 / 목적지 포트. TCP·UDP 헤더의 필드."
      ],
      [
        "switch port / transport port",
        "스위치의 포트(인터페이스) / 전송 프로토콜의 숫자 포트."
      ],
      [
        "interface / interface card",
        "인터페이스 / 인터페이스 카드. 관측한 물리 또는 논리 연결."
      ],
      [
        "same subnet / remote subnet",
        "같은 서브넷 / 원격 서브넷. 직접 전달과 게이트웨이 전달의 기준."
      ],
      [
        "host / hostname",
        "통신에 참여하는 장치 / 장치를 식별하는 이름."
      ],
      [
        "local / remote",
        "로컬 또는 현재 링크의 / 원격의."
      ],
      [
        "default gateway / next hop (next-hop)",
        "기본 게이트웨이 / 다음 홉. 같은 표현은 아니며 기본 게이트웨이가 첫 다음 홉일 수 있음."
      ],
      [
        "ingress / egress",
        "입구·수신 방향 / 출구·송신 방향."
      ],
      [
        "switch / router / firewall",
        "스위치 / 라우터 / 방화벽. 예제에서는 각각 프레임 전달 / 경로 선택 / 정책 판단."
      ],
      [
        "MAC address table / routing table",
        "MAC과 포트 대응표 / 목적지 대역과 경로 정보."
      ],
      [
        "learn / forwarding",
        "학습하다 / 다음 전달 지점으로 넘기는 동작."
      ],
      [
        "unicast / broadcast / multicast",
        "개별 대상 / 해당 브로드캐스트 도메인 전체 / 지정 그룹 대상으로 전달."
      ],
      [
        "unknown unicast / flooding",
        "목적지 MAC을 스위치가 아직 학습하지 않은 유니캐스트 / 여러 전달 포트로 복제."
      ],
      [
        "broadcast domain / multicast group",
        "브로드캐스트가 전달되는 범위 / 멀티캐스트 수신 그룹."
      ],
      [
        "group membership",
        "그룹 가입 상태."
      ],
      [
        "packet capture / synthetic capture",
        "패킷 수집·파일 / 학습용으로 생성한 합성 캡처."
      ],
      [
        "capture filter / display filter",
        "수집할 패킷을 결정하는 필터 / 저장된 패킷 중 화면에 보일 패킷을 거르는 필터."
      ],
      [
        "Packet List / Packet Details / Packet Bytes",
        "패킷 목록 / 프로토콜별 상세 / 원시 바이트 영역."
      ],
      [
        "EtherType / Protocol",
        "Ethernet이 운반할 프로토콜 유형 / IPv4에 실린 상위 프로토콜 번호."
      ],
      [
        "Echo Request / Echo Reply",
        "에코 요청 / 에코 응답. IPv4 ICMP에서는 각각 type 8 / type 0."
      ],
      [
        "identifier / sequence number",
        "식별자 / 순번. 주소와 함께 요청·응답 쌍을 확인."
      ],
      [
        "type / code",
        "메시지 유형 / 유형 안에서 세부 의미를 구분하는 값."
      ],
      [
        "reachability / round-trip time",
        "도달 가능 여부 / 동일 관측 지점에서 요청과 대응 응답 사이의 시간."
      ],
      [
        "observation point / return path",
        "캡처·로그 등을 확인한 관측 지점 / 응답이 돌아오는 반환 경로."
      ],
      [
        "protocol-specific / link-layer",
        "프로토콜마다 고유한 / 링크 계층의."
      ],
      [
        "icmp.type / ip.addr / tcp.port",
        "ICMP 메시지 유형 / IPv4 출발지·목적지 중 어느 쪽이든 해당 주소 / TCP 출발지·목적지 중 어느 쪽이든 해당 포트를 보는 표시 필터 필드."
      ],
      [
        "0x0800 / 0x1001 / ff:ff:ff:ff:ff:ff",
        "IPv4를 뜻하는 EtherType / 예제 ICMP 식별자 / Ethernet 브로드캐스트 목적지. 영어 단어와 함께 등장하는 표기."
      ],
      [
        "A / B / C / D",
        "예제 장비를 구분하는 라벨."
      ],
      [
        "troubleshoot / failure",
        "관찰과 비교로 장애 원인을 좁히다 / 실패·장애."
      ],
      [
        "policy / session / log",
        "트래픽 처리 기준 / 연결·학습 회차 / 관찰 기록."
      ],
      [
        "quiz score / weak points / understanding level",
        "퀴즈 점수 / 취약점 / 이해도."
      ],
      [
        "session / planned minutes / actual minutes",
        "해당 학습 회차 / 계획 시간(분) / 실제 시간(분)."
      ],
      [
        "Network & Security Engineering Academy",
        "네트워크·보안 엔지니어링 학습 공간."
      ],
      [
        "Week / Date / Asia/Seoul / ChatGPT",
        "주차 / 날짜 / 한국 시간대 식별자 / 학습 기록을 붙여 넣는 서비스."
      ],
      [
        "Technical English / Lab & Troubleshooting / Daily Learning Log",
        "기술 영어 / 실습·장애 분석 / 일일 학습 기록."
      ]
    ],
    "general": [
      [
        "a, an, the",
        "하나의 / 문맥에 이미 정해진 대상."
      ],
      [
        "across, after, before, from, to",
        "가로질러 / 이후 / 이전 / ~에서 / ~로."
      ],
      [
        "at, in, on, by, when",
        "~에서·시점에 / ~안에 / ~위·인터페이스에 / ~에 의해 / ~할 때."
      ],
      [
        "and, or, no, not, only",
        "그리고 / 또는 / 없음 / 부정 / ~만."
      ],
      [
        "another, both, one, same",
        "또 다른 / 둘 다 / 하나 / 같은."
      ],
      [
        "can, do, does, is, be",
        "할 수 있다 / 하다·의문문 보조 / 3인칭 단수 보조 / ~이다 / ~이다의 기본형."
      ],
      [
        "assume, compare, comparing, inspect, map, match, select, test",
        "가정하다 / 비교하다 / 비교하는 / 자세히 살피다 / 대응시키다 / 짝을 맞추다 / 고르다 / 시험하다."
      ],
      [
        "adds, carries, contains, include, identifies, decrements, prevents, prevent",
        "추가한다 / 운반한다 / 포함한다 / 포함하다 / 식별한다 / 감소시킨다 / 막는다 / 막다."
      ],
      [
        "learns, makes, uses, needs, need, reaches, report, resolve, resolves, resolving",
        "학습한다 / 내린다·만든다 / 사용한다 / 필요로 한다 / 필요하다 / 도달한다 / 보고하다 / 주소를 알아내다 / 알아낸다 / 알아내는 중."
      ],
      [
        "belong, connected, isolated, missing, necessarily, separately, synthetic",
        "속하다 / 연결된 / 격리된 / 누락된 / 반드시 / 별도로 / 합성으로 만든."
      ],
      [
        "address, addresses, addr, message, data, information, detail, details",
        "주소 / 주소들 / address의 필드 축약 / 메시지 / 데이터 / 정보 / 상세 / 세부 항목."
      ],
      [
        "access, area, card, check, control, decision, function",
        "접근 / 구역 / 카드 / 검사 / 제어 / 판단 / 기능."
      ],
      [
        "hypertext, internet, virtual, version, local, remote, secure, open",
        "하이퍼텍스트 / 인터넷 / 가상 / 버전 / 로컬 / 원격 / 보안을 적용한 / 개방형."
      ],
      [
        "protocol, protocols, transfer, translation, transmission, interconnection",
        "규약 / 프로토콜들 / 전송 / 변환 / 전달 / 상호 연결."
      ],
      [
        "link, layer, time, live, number, numbers, point, observation",
        "링크 / 계층 / 시간 / 살아 있다 / 번호 / 번호들 / 지점 / 관측."
      ],
      [
        "media, management, membership, domain, group, groups, name",
        "매체 / 관리 / 구성원 자격 / 도메인 / 그룹 / 그룹들 / 이름."
      ],
      [
        "resolution, receiver, receivers, forwarding, host, traffic",
        "해결·주소 확인 / 수신자 / 수신자들 / 전달 / 호스트 / 트래픽."
      ],
      [
        "system, systems, unit, user, echo, request, reply, lab, capture",
        "시스템 / 시스템들 / 단위 / 사용자 / 에코 / 요청 / 응답 / 실습 / 캡처."
      ],
      [
        "network, security, engineering, academy, learning, technical, daily",
        "네트워크 / 보안 / 엔지니어링 / 학습 공간 / 학습 / 기술 / 일일."
      ],
      [
        "planned, actual, minutes, score, weak, points, understanding, level, session, date, week",
        "계획한 / 실제 / 분 / 점수 / 취약한 / 지점 / 이해 / 수준 / 회차 / 날짜 / 주차."
      ],
      [
        "packet, payload, frame, segment, datagram, port, ports, header, sequence, source, destination",
        "패킷 / 운반되는 데이터 / 프레임 / 세그먼트 / 데이터그램 / 포트 / 포트들 / 헤더 / 순서 / 출발지 / 목적지."
      ]
    ]
  },
  "english": {
    "verbs": [
      [
        "Identify",
        "특정 필드·장비·주소·프로토콜을 지목",
        "요청한 항목 1개와 근거 필드를 제시"
      ],
      [
        "Describe",
        "역할·구조·특징을 묘사",
        "무엇이며 어느 계층에서 어떤 일을 하는지 작성"
      ],
      [
        "Explain",
        "이유나 메커니즘을 설명",
        "조건 → 동작 → 결과를 연결"
      ],
      [
        "Compare",
        "두 대상의 공통점과 차이 비교",
        "같은 비교 기준(주소·방향·역할 등)을 양쪽에 적용"
      ],
      [
        "Interpret",
        "제시된 출력·표·캡처의 의미 해석",
        "관측값 → 의미 → 결론을 연결"
      ],
      [
        "Determine",
        "조건을 적용해 결과를 판단",
        "주어진 주소·테이블·상태에 규칙을 적용"
      ],
      [
        "Predict",
        "변경이나 다음 프레임의 결과를 예상",
        "현재 상태와 변화 조건으로 이후 동작을 설명"
      ],
      [
        "Select",
        "조건에 맞는 선택지 고르기",
        "요구한 개수, 범위, 부정 표현부터 확인"
      ],
      [
        "Configure",
        "주어진 조건을 만족하도록 설정",
        "대상 장비·인터페이스와 적용할 설정을 제시"
      ],
      [
        "Verify / Validate",
        "증거로 기대 결과나 정확성 확인",
        "확인할 출력·필드와 정상 기대값 제시"
      ],
      [
        "Diagnose",
        "가능한 장애 원인을 증거로 특정",
        "증상만 반복하지 않고 원인 후보와 근거를 연결"
      ],
      [
        "Troubleshoot",
        "단계적으로 장애 범위를 좁히기",
        "관측 사실 → 가설 → 다음 확인 순서를 제시"
      ]
    ],
    "clues": [
      [
        "Given / based on the output",
        "주어진 정보·출력에 근거하라. 보기 외의 조건을 지어내지 않기."
      ],
      [
        "Which field / protocol / device",
        "필드 / 프로토콜 / 장비 중 무엇을 고르라는지 구분."
      ],
      [
        "Which statement best explains",
        "가장 근거가 잘 맞는 설명을 선택."
      ],
      [
        "Which should be checked first",
        "가장 먼저 할 확인을 선택. 최종 원인 확정을 묻는 표현과 구분."
      ],
      [
        "Choose two / Select all that apply",
        "두 개 선택 / 조건에 맞는 항목을 모두 선택. 문항에 적힌 개수를 따름."
      ],
      [
        "NOT / EXCEPT",
        "부정 조건. 충족하지 않는 것 또는 예외 항목을 찾음."
      ],
      [
        "Only / both / at least",
        "~만 / 둘 다 / 최소한. 범위와 수량이 달라짐."
      ],
      [
        "Before and after / ingress and egress",
        "변경 전·후 / 입구·출구. 두 지점을 같은 기준으로 비교."
      ],
      [
        "Most likely / can be concluded",
        "가장 가능성이 높은 것 / 증거로 단정 가능한 것. 가설과 사실을 구분."
      ],
      [
        "Assume no NAT / on the local link",
        "주소 변환이 없다고 가정 / 현재 링크에서. 가정과 관측 범위를 표시."
      ],
      [
        "Source / destination · request / reply",
        "출발지 / 목적지 · 요청 / 응답. 방향을 바꿔 읽지 않기."
      ],
      [
        "End-to-end / next hop",
        "처음부터 최종 목적지까지 / 바로 다음 전달 지점. 질문이 어느 범위를 묻는지 표시."
      ]
    ],
    "cases": [
      {
        "title": "월 · 필드를 지목하기",
        "question": "Identify the field in an Ethernet frame that a Layer 2 switch uses to choose a forwarding port.",
        "translation": "Ethernet 프레임에서 레이어 2 스위치가 전달 포트를 고를 때 사용하는 필드를 지목하세요.",
        "intent": "Identify → 필드 1개를 고릅니다. uses to choose가 전달 판단이고 learning을 묻지 않습니다.",
        "answer": "목적지 MAC 주소. 출발지 MAC은 학습에 쓰일 수 있습니다."
      },
      {
        "title": "월 · 성공의 범위 해석",
        "question": "A TCP connection to port 443 succeeds. Which statement can be concluded from this observation alone?",
        "translation": "TCP 443 연결이 성립했습니다. 관측 하나만으로 무엇을 결론 내릴 수 있나요?",
        "intent": "can be concluded와 alone → 확인된 범위만 답합니다. 웹 로그인 결과는 주어지지 않았습니다.",
        "answer": "그 포트의 TCP 연결이 성립했습니다. 웹 요청 응답이나 인증 성공까지는 추가 관측이 필요합니다."
      },
      {
        "title": "화 · 앞뒤 비교",
        "question": "Compare the destination IPv4 and destination MAC before and after a router forwards the packet. The server is on the egress link. Assume no NAT.",
        "translation": "서버가 라우터 출구 링크에 있고 주소 변환은 없다고 가정합니다. 전달 전후의 목적지 IPv4와 MAC을 비교하세요.",
        "intent": "Compare → 입구·출구 두 칸에 같은 필드 두 개를 적습니다. 직접 연결과 주소 변환 없음을 조건으로 표시합니다.",
        "answer": "목적지 IPv4는 서버 주소로 유지됩니다. 프레임의 목적지 MAC은 입구에서 라우터 인터페이스, 출구에서 서버 인터페이스의 주소입니다."
      },
      {
        "title": "화 · 캡슐화 판단",
        "question": "An Ethernet frame has EtherType 0x0800 and its IPv4 Protocol field is 1. Determine which protocol is carried inside IPv4.",
        "translation": "EtherType이 0x0800이고 IPv4의 Protocol 값이 1일 때 IPv4가 운반하는 프로토콜을 판단하세요.",
        "intent": "Determine → 주어진 헤더 값의 의미를 적용합니다. inside IPv4가 질문 범위입니다.",
        "answer": "ICMP. EtherType 값은 IPv4를 식별하며, IPv4 Protocol 1이 ICMP를 식별합니다."
      },
      {
        "title": "수 · 전달 결과 예상",
        "question": "Predict which ports can receive the first frame. Its destination is a unicast MAC absent from the switch table, and the three hosts share a VLAN.",
        "translation": "세 호스트가 동일 VLAN에 있고 목적지 개별 MAC이 테이블에 없습니다. 첫 프레임이 어느 포트로 전달될 수 있는지 예상하세요.",
        "intent": "Predict와 first에 표시합니다. unicast는 주소 유형이고, absent from the table이 복제를 결정하는 조건입니다.",
        "answer": "일반적인 스위칭에서는 같은 VLAN의 적절한 전달 포트에 복제되며 수신 포트는 제외됩니다."
      },
      {
        "title": "수 · 두 항목 고르기",
        "question": "Which two facts can distinguish an Ethernet broadcast from unknown-unicast flooding? Choose two. A. The destination MAC field. B. The switch MAC-table entry for that destination. C. The application username. D. The frame length alone.",
        "translation": "브로드캐스트와 미학습 유니캐스트의 차이를 조사할 때 직접적인 근거 두 가지를 고르세요.",
        "intent": "Choose two → 두 개. distinguish → 여러 포트에서 보였다는 현상에 그치지 않고 주소 유형과 전달 이유를 구분합니다.",
        "answer": "A와 B. 목적지 주소로 브로드캐스트인지 판별하고, 개별 주소가 테이블에 없었는지 확인합니다."
      },
      {
        "title": "목 · 가장 먼저 확인할 항목 고르기",
        "question": "An IPv4 ping receives a reply, but HTTPS fails from the same client. Which check should be performed first to test the transport layer?",
        "translation": "같은 클라이언트에서 ping 응답은 오지만 HTTPS가 실패합니다. 전송 계층을 검사하려면 무엇을 먼저 확인해야 하나요?",
        "intent": "first → 첫 검증 단계. to test the transport layer가 범위를 제한합니다.",
        "answer": "서버의 TCP 443에 연결이 성립하는지 확인합니다. 그 결과에 따라 정책이나 서버 수신 상태를 조사합니다."
      },
      {
        "title": "목 · 약어보다 관측 범위 읽기",
        "question": "Explain why a switch learning the client's source MAC does not prove that the server received the packet.",
        "translation": "스위치가 클라이언트 출발지 MAC을 학습한 사실이 서버의 패킷 수신을 증명하지 못하는 이유를 설명하세요.",
        "intent": "Explain why → 학습의 의미와 결론이 불가능한 이유를 연결합니다. source MAC과 server received를 구분합니다.",
        "answer": "학습은 해당 스위치 포트에서 프레임을 수신했다는 링크의 증거입니다. 서버 지점이나 중간 장비 전달을 추가로 확인해야 합니다."
      },
      {
        "title": "금 · 출력 해석",
        "question": "Interpret a capture in which the reply reverses the request's IPv4 addresses, uses ICMP type 0, and carries the same identifier and sequence number.",
        "translation": "응답의 IPv4 주소 방향이 요청과 반대이고 ICMP 타입이 0이며 식별자와 순번이 같은 캡처를 해석하세요.",
        "intent": "Interpret → 값 나열을 넘어 응답과 요청의 관계를 설명합니다. same은 식별자와 순번 둘 다에 걸립니다.",
        "answer": "관측한 패킷은 해당 Echo Request에 대응하는 Echo Reply로 볼 수 있습니다. 주소 방향·타입·식별자·순번이 그 근거입니다."
      },
      {
        "title": "금 · 검증 절차 고르기",
        "question": "A saved capture shows requests only while the display filter is icmp.type == 8. How would you verify whether replies were recorded?",
        "translation": "저장된 캡처의 표시 필터가 icmp.type == 8일 때 요청만 보입니다. 응답이 저장됐는지 어떻게 검증하겠습니까?",
        "intent": "Verify → 조치와 합격 기준을 함께 답합니다. saved capture와 display filter 조건에 표시합니다.",
        "answer": "표시 필터를 지우거나 icmp.type == 0으로 바꿉니다. 같은 주소 쌍·식별자·순번의 응답이 있으면 기록된 것입니다."
      },
      {
        "title": "주말 · 예외 조건 찾기",
        "question": "Which of the following is NOT evidence of an ICMP Echo Reply? A. Type 0. B. Reversed IPv4 addresses in a matched pair. C. Destination TCP port 443.",
        "translation": "다음 중 ICMP Echo Reply의 근거가 아닌 것을 고르세요.",
        "intent": "NOT에 표시합니다. 올바른 근거를 고르는 문제로 읽지 않습니다.",
        "answer": "C. Echo Reply는 ICMP 메시지로, TCP 목적지 포트 443은 이 메시지의 필드가 아닙니다."
      },
      {
        "title": "주말 · 장애 위치 좁히기",
        "question": "The server capture shows the request and the outgoing reply, but the client capture shows no reply. Troubleshoot the next segment of the path.",
        "translation": "서버에서 요청과 응답 송신이 보이지만 클라이언트에서는 응답이 안 보입니다. 다음으로 조사할 구간과 방법을 설명하세요.",
        "intent": "Troubleshoot → 위치 가설과 다음 관측 증거를 제시합니다. 서버 응답 송신은 이미 확인된 사실입니다.",
        "answer": "클라이언트의 수집 조건을 확인하고 서버에서 클라이언트로 되돌아가는 경로의 중간 관측 지점에서 같은 응답을 비교합니다."
      }
    ]
  }
};
