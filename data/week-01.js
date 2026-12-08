globalThis.academyWeek = {
  "terms": {
    "OSI": [
      "Open Systems Interconnection · 개방형 시스템 간 상호 연결",
      "Map Ethernet to the data link layer."
    ],
    "TCP/IP": [
      "Transmission Control Protocol / Internet Protocol · 전송 제어 프로토콜 / 인터넷 프로토콜",
      "TCP/IP groups the protocols by function."
    ],
    "PDU": [
      "Protocol Data Unit · 프로토콜 데이터 단위",
      "The Ethernet frame is a data link layer PDU."
    ],
    "MAC": [
      "Media Access Control · 매체 접근 제어",
      "Inspect the destination MAC address in the frame."
    ],
    "IP": [
      "Internet Protocol · 인터넷 프로토콜",
      "The IP destination identifies the remote host."
    ],
    "ARP": [
      "Address Resolution Protocol · 주소 결정 프로토콜",
      "The host uses ARP to resolve the gateway's link-layer address."
    ],
    "ICMP": [
      "Internet Control Message Protocol · 인터넷 제어 메시지 프로토콜",
      "Match the ICMP Echo Reply to the request."
    ],
    "TTL": [
      "Time To Live · 패킷 생존 한도",
      "A router decrements the IPv4 TTL when forwarding a packet."
    ],
    "Payload": [
      "Payload · 해당 헤더가 운반하는 데이터",
      "The IPv4 payload carries the ICMP message."
    ],
    "Unicast": [
      "Unicast · 하나의 목적지에 전달",
      "An echo request to one host is unicast."
    ],
    "Broadcast": [
      "Broadcast · 같은 브로드캐스트 도메인에 전달",
      "An Ethernet broadcast reaches the local broadcast domain."
    ],
    "Multicast": [
      "Multicast · 지정된 그룹에 전달",
      "Only receivers in the group need the multicast traffic."
    ]
  },
  "lessons": [
    [
      "w01-d01",
      "월 11/30",
      "출근 40분 · 퇴근 40분",
      "계층별로 주소와 전달 범위 읽기",
      "OSI와 TCP/IP에서 프레임, 패킷, 세그먼트를 연결해 설명합니다.",
      [
        "OSI 7계층은 물리·데이터 링크·네트워크·전송·세션·표현·응용입니다. TCP/IP 4계층 모델은 링크·인터넷·전송·응용으로 묶습니다.",
        "Ethernet은 데이터 링크 계층에서 프레임을 다룬다는 관점으로 읽습니다. IP는 인터넷 계층에서 목적지 주소로 패킷을 전달합니다. TCP는 전송 계층에서 세그먼트를 사용합니다.",
        "원격 서버로의 기본 경로를 선택한 경우, 주소 해석 완료 후 첫 IPv4 데이터 프레임의 목적지는 게이트웨이 MAC입니다. ARP 캐시 미스라면 일반 ARP 브로드캐스트가 먼저 나갑니다. 주소 변환 없는 경우 IPv4 목적지는 원격 서버입니다."
      ],
      "출근길에 계층 표를 손으로 복원합니다. 퇴근길에는 목적지가 다른 네트워크인 경우 첫 홉의 MAC과 IPv4 목적지를 각각 한 문장으로 설명합니다.",
      [
        "OSI",
        "TCP/IP",
        "MAC",
        "IP"
      ],
      [
        [
          "W01-D01-Q01",
          "layer-pdu",
          "Ethernet 프레임은 OSI의 어느 계층에서 다루나요?",
          [
            "물리 계층",
            "데이터 링크 계층",
            "전송 계층"
          ],
          1,
          "Ethernet 프레임과 MAC 주소는 데이터 링크 계층에서 다룹니다."
        ],
        [
          "W01-D01-Q02",
          "next-hop-mac",
          "다른 네트워크의 서버로 보낼 때 첫 Ethernet 프레임의 목적지 MAC은?",
          [
            "원격 서버의 MAC",
            "내 호스트의 MAC",
            "기본 게이트웨이의 MAC"
          ],
          2,
          "첫 로컬 홉의 프레임은 기본 게이트웨이로 전달됩니다. IPv4 목적지는 원격 서버입니다."
        ]
      ]
    ],
    [
      "w01-d02",
      "화 12/01",
      "출근 40분 · 퇴근 40분",
      "캡슐화와 PDU",
      "TCP 통신과 ping의 헤더 구성을 비교합니다.",
      [
        "캡슐화는 하위 계층이 상위 데이터를 운반할 때 자체 헤더를 붙이는 과정입니다. Ethernet 프레임에는 일반적으로 오류 검출용 트레일러도 있으며 캡처에 표시되지 않을 수 있습니다.",
        "TCP 데이터는 TCP 세그먼트 → IP 패킷 → Ethernet 프레임 순으로 감싸집니다. IPv4 ping 예시는 ICMP 메시지 → IPv4 패킷 → Ethernet 프레임입니다.",
        "수신 측은 바깥 헤더부터 해석하고 상위 프로토콜로 데이터를 넘깁니다."
      ],
      "화면에서 Ethernet → IPv4 → ICMP를 누르고 각 헤더의 필드를 하나씩 지목합니다.",
      [
        "PDU",
        "Payload",
        "ICMP"
      ],
      [
        [
          "W01-D02-Q01",
          "encapsulation",
          "Ethernet을 사용하는 IPv4 ping의 바깥쪽부터 안쪽 헤더 순서는?",
          [
            "IPv4 → Ethernet → TCP",
            "Ethernet → IPv4 → ICMP",
            "Ethernet → ICMP → IPv4"
          ],
          1,
          "Ethernet 프레임 안에 IPv4 패킷이 있고 IPv4가 ICMP 메시지를 운반합니다."
        ],
        [
          "W01-D02-Q02",
          "next-hop-mac",
          "새 복습 상황입니다. PC가 원격 서버로 보낼 때 Ethernet의 목적지 주소와 IPv4 목적지를 올바르게 짝지으세요.",
          [
            "게이트웨이 MAC / 서버 IP",
            "서버 MAC / 게이트웨이 IP",
            "게이트웨이 MAC / 게이트웨이 IP"
          ],
          0,
          "프레임의 수신자는 첫 홉인 게이트웨이이고, 패킷의 IPv4 목적지는 서버입니다."
        ]
      ]
    ],
    [
      "w01-d03",
      "수 12/02",
      "출근 40분 · 퇴근 40분",
      "유니캐스트·브로드캐스트·멀티캐스트",
      "누가 프레임이나 패킷을 받는지 범위로 구분합니다.",
      [
        "Unicast는 개별 목적지로 보냅니다. 이번 실습의 IPv4 ping은 가상 호스트 두 대 사이의 유니캐스트입니다.",
        "Ethernet 브로드캐스트 목적지 MAC은 ff:ff:ff:ff:ff:ff이며 스위치는 같은 브로드캐스트 도메인에서 전달합니다.",
        "Multicast는 지정된 그룹에 전달합니다. ARP 요청은 일반적으로 Ethernet 브로드캐스트 사례로 관찰할 수 있습니다."
      ],
      "개인 가상망에서 개별 호스트 ping과 주소를 찾는 과정의 수신 대상을 각각 예측합니다.",
      [
        "Unicast",
        "Broadcast",
        "Multicast",
        "ARP"
      ],
      [
        [
          "W01-D03-Q01",
          "delivery-scope",
          "ff:ff:ff:ff:ff:ff 목적지의 Ethernet 프레임은 어떤 유형인가요?",
          [
            "유니캐스트",
            "브로드캐스트",
            "멀티캐스트"
          ],
          1,
          "모든 비트가 1인 목적지 MAC은 Ethernet 브로드캐스트입니다."
        ],
        [
          "W01-D03-Q02",
          "delivery-scope",
          "구독한 수신 그룹에 보내는 방식은?",
          [
            "브로드캐스트",
            "루프백",
            "멀티캐스트"
          ],
          2,
          "멀티캐스트는 특정 그룹을 주소로 사용합니다."
        ]
      ]
    ],
    [
      "w01-d04",
      "목 12/03",
      "출근 40분 · 퇴근 40분",
      "스위치·라우터·방화벽의 역할",
      "장비별 기본 판단 정보와 장애 확인 지점을 구분합니다.",
      [
        "스위치는 일반적인 L2 전달에서 출발지 MAC으로 포트를 학습하고 목적지 MAC으로 출력 포트를 결정합니다.",
        "라우터는 목적지 IP와 라우팅 테이블을 바탕으로 다음 홉을 고르고, 통과 IPv4 패킷을 전달할 때 TTL을 최소 1 낮춥니다.",
        "상태 기반 방화벽은 정책과 연결 추적 정보를 이용합니다. 장비 한 대가 여러 역할을 수행할 수도 있습니다."
      ],
      "PC → 스위치 → 라우터/방화벽 → 서버를 말로 따라가며 장비에서 확인할 정보 하나씩을 고릅니다.",
      [
        "MAC",
        "IP",
        "TTL"
      ],
      [
        [
          "W01-D04-Q01",
          "device-role",
          "IPv4 라우터는 무엇을 중심으로 전달 경로를 찾나요?",
          [
            "출발지 TCP 포트",
            "목적지 IP와 라우팅 테이블",
            "Ethernet의 FCS"
          ],
          1,
          "라우터는 목적지 IP를 라우팅 테이블과 비교합니다."
        ],
        [
          "W01-D04-Q02",
          "device-role",
          "스위치가 포트와 MAC의 대응을 처음 학습할 때 읽는 필드는?",
          [
            "출발지 MAC",
            "목적지 IPv4",
            "ICMP type"
          ],
          0,
          "수신 포트와 출발지 MAC을 연결해 학습합니다."
        ]
      ]
    ],
    [
      "w01-d05",
      "금 12/04",
      "출근 40분 · 퇴근 40분",
      "Wireshark 헤더 읽기",
      "Ethernet, IPv4, ICMP 필드를 찾고 요청과 응답을 구별합니다.",
      [
        "표시 필터 icmp는 이미 캡처된 패킷 중 ICMP가 있는 패킷을 화면에 보여줍니다.",
        "IPv4의 Protocol 값 1은 ICMP를 뜻합니다. ICMP Echo Request는 type 8, Echo Reply는 type 0입니다.",
        "요청과 응답은 방향, identifier(식별자), sequence number(순번)를 함께 확인하면 대응시킬 수 있습니다."
      ],
      "캡처를 Wireshark에서 열고 icmp 표시 필터를 적용한 뒤 두 패킷의 타입·식별자·순번을 표로 작성합니다.",
      [
        "ICMP",
        "TTL",
        "Payload"
      ],
      [
        [
          "W01-D05-Q01",
          "icmp-fields",
          "ICMP Echo Reply의 type은?",
          [
            "1",
            "0",
            "8"
          ],
          1,
          "IPv4 ping의 ICMP Echo Reply는 type 0입니다."
        ],
        [
          "W01-D05-Q02",
          "icmp-fields",
          "요청과 응답을 연결할 때 함께 비교할 두 필드는?",
          [
            "ICMP 식별자와 순번",
            "TCP 포트와 윈도 크기",
            "Ethernet 프레임 길이와 TTL"
          ],
          0,
          "ICMP Echo의 식별자와 순번을 비교합니다."
        ]
      ]
    ],
    [
      "w01-d06",
      "토 12/05",
      "주말 실습 · 150분",
      "가상 환경에서 ping 비교",
      "직접 캡처하거나 합성 자료에서 동일한 필드를 확인하고 증거를 남깁니다.",
      [
        "합성 캡처에는 192.0.2.10과 192.0.2.20 사이의 Ethernet/IPv4 ICMP 요청·응답 한 쌍이 있습니다.",
        "개인 전용 격리 가상망의 두 호스트에 같은 대역 주소를 설정합니다. 수신 호스트의 ICMP 응답 정책을 확인하고, 자신의 테스트 인터페이스에서 Wireshark를 시작한 뒤 한 번 ping 합니다.",
        "예상과 다르면 캡처 인터페이스, 저장된 패킷, 표시 필터, 대상 호스트의 응답 정책을 순서대로 점검합니다."
      ],
      "20분 목표·정상 상태 정의 → 40분 가상망 또는 합성 캡처 확인 → 50분 필드 비교와 관찰 지점별 가설 → 40분 증거 표와 짧은 장애 분석. 환경 준비 시간도 실습 시간으로 기록합니다.",
      [
        "PDU",
        "IP",
        "ICMP",
        "MAC"
      ],
      [
        [
          "W01-D06-Q01",
          "capture-evidence",
          "한 위치에서 요청만 보여요. 무엇을 먼저 기록하나요?",
          [
            "응답 부재의 관찰 지점과 방향",
            "방화벽 차단으로 단정",
            "TCP 재전송 횟수"
          ],
          0,
          "요청만 보인 지점과 필터를 먼저 확인하고 다른 지점의 증거를 수집합니다."
        ],
        [
          "W01-D06-Q02",
          "icmp-fields",
          "합성 캡처의 응답과 요청의 IPv4 주소는 어떤 관계인가요?",
          [
            "요청과 응답의 출발지·목적지가 뒤바뀝니다.",
            "양방향 출발지가 같습니다.",
            "응답에 IPv4 헤더가 없습니다."
          ],
          0,
          "가상 호스트 B가 응답을 되돌려 보내므로 출발지와 목적지가 바뀝니다."
        ]
      ]
    ],
    [
      "w01-review",
      "일 12/06",
      "주간 복습 · 90분",
      "Week 01 복습과 다음 주 준비",
      "프레임·패킷 역할을 회상하고 ARP 학습으로 연결합니다.",
      [
        "프레임의 목적지 MAC은 현재 링크의 수신자를 표현하고, IPv4 목적지는 통신하려는 호스트를 표현합니다.",
        "ICMP 요청·응답은 헤더 타입과 식별자·순번으로 확인합니다.",
        "Week 02에서는 첫 홉의 MAC을 어떻게 찾는지 ARP와 스위치 MAC 학습으로 설명합니다."
      ],
      "20분 빈 종이에 계층과 헤더 그리기 → 30분 가상 장애 사례 설명 → 25분 퀴즈 및 오답 재검증 → 15분 다음 주 질문 기록.",
      [
        "ARP",
        "MAC",
        "ICMP",
        "PDU"
      ],
      [
        [
          "W01-R-Q01",
          "next-hop-mac",
          "원격 목적지로 나가기 전 ARP가 찾는 IP는?",
          [
            "기본 게이트웨이의 IP",
            "외부 서버의 IP",
            "출발지 PC 자신의 IP"
          ],
          0,
          "로컬 NIC(Network Interface Card, 네트워크 인터페이스 카드)는 첫 홉의 링크 계층 주소가 필요합니다."
        ],
        [
          "W01-R-Q02",
          "encapsulation",
          "Wireshark에서 Ethernet 프레임의 IPv4 영역 내부에 있는 프로토콜은 이 실습에서 무엇인가요?",
          [
            "STP",
            "TCP",
            "ICMP"
          ],
          2,
          "이번 합성 캡처에서는 IPv4가 ICMP를 운반합니다."
        ]
      ]
    ]
  ]
};
