'use strict';

globalThis.academyWeek01Assessment = {
  "revision": "week01-phase3b-20261205-r1",
  "units": {
    "w01-d01/am": {
      "graded": [
        [
          "W01-D01-Q01",
          "layer-pdu",
          "S1이 Ethernet 목적지 MAC(Media Access Control, 매체 접근 제어)으로 출력 포트를 고른다. OSI(Open Systems Interconnection, 개방형 시스템 간 상호 연결) 모델에서 이 판단의 계층은?",
          [
            "물리 신호 전달",
            "데이터 링크",
            "네트워크 경로 선택",
            "전송 연결 제어"
          ],
          1,
          "프레임의 링크 주소를 이용한다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1"
        ],
        [
          "W01-D01-AM-Q2",
          "layer-model",
          "R1이 IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) 목적지와 경로표를 비교한다. TCP/IP 4계층의 기능은?",
          [
            "응용 서비스 계층",
            "링크 계층의 프레임 전달",
            "전송 계층의 연결 제어",
            "인터넷 계층"
          ],
          3,
          "IPv4의 네트워크 간 전달 기능이다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1"
        ],
        [
          "W01-D01-AM-Q3",
          "layer-model",
          "S1의 케이블이 분리되어 전기 신호 연결이 끊겼다. OSI에서 최초 확인할 범위는?",
          [
            "물리 계층",
            "표현 계층의 데이터 형식",
            "네트워크 계층 경로",
            "전송 계층의 포트 번호"
          ],
          0,
          "매체와 신호부터 확인한다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1"
        ],
        [
          "W01-D01-AM-Q4",
          "layer-pdu",
          "TCP(Transmission Control Protocol, 전송 제어 프로토콜) 기반 웹 연결의 서버 포트가 443인지 확인한다. 첫 연결 세그먼트에서 읽을 필드는?",
          [
            "IPv4 목적지 주소",
            "Ethernet 목적지 MAC",
            "TCP 목적지 포트",
            "TCP 출발지 포트"
          ],
          2,
          "TCP 헤더가 수신 포트를 운반한다. · 근거: RFC 9293 · 3.1; 3.5"
        ],
        [
          "W01-D01-AM-Q5",
          "layer-evidence",
          "같은 PC에서 서버 TCP 443 연결 설정이 완료됐다. TLS(Transport Layer Security, 전송 계층 보안) 협상은 아직 확인하지 않았다. 입증된 범위는?",
          [
            "HTTPS 로그인 성공",
            "TLS 인증서 검증 성공",
            "링크 오류가 전혀 없음",
            "TCP 연결 성립"
          ],
          3,
          "전송 연결만 확인했다. · 근거: RFC 9293 · 3.1; 3.5"
        ],
        [
          "W01-D01-AM-Q6",
          "layer-model",
          "OSI 세션·표현·응용 기능을 TCP/IP 네 계층 모델로 크게 묶을 때 대응 범위는?",
          [
            "인터넷 계층의 경로 결정",
            "응용 계층",
            "링크 계층의 매체 접근",
            "전송 계층의 세그먼트 전달"
          ],
          1,
          "계층 모델의 근사 대응이다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1"
        ],
        [
          "W01-D01-AM-Q7",
          "layer-pdu",
          "Ethernet → IPv4 → TCP가 수집됐다. 원격 서버의 네트워크 주소를 찾을 위치는?",
          [
            "Ethernet 출발지 주소",
            "TCP 목적지 포트 번호",
            "IPv4 목적지 필드",
            "프레임 오류 검사 값"
          ],
          2,
          "목적지 주소는 IP 헤더에 있다. · 근거: RFC 791 · 2.3; 3.1"
        ]
      ],
      "apply": "APPLY-W01-w01-d01/am",
      "shorts": [
        [
          "01 · 질문",
          "계층과 주소",
          "첫 프레임은 언제 브로드캐스트인가?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "계층과 주소",
          "계층별로 다른 전달 정보를 사용한다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "PC → S1 → R1 → 서버; Ethernet은 링크, IPv4는 목적지, TCP는 포트.",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "캐시 미스: PC가 .1의 MAC을 묻는 ARP 요청을 브로드캐스트 → R1 응답 → TCP/IPv4 프레임 송신.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "캐시 유효: 주소 해석 재사용. 첫 TCP/IPv4 프레임은 R1 MAC, 최종 IP는 서버다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "두 캐시 조건에서 첫 프레임의 차이를 설명하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "캐시 미스와 유효일 때 최초 프레임 및 첫 TCP/IPv4 프레임의 목적지를 비교하세요.",
        "미스: ARP 브로드캐스트; 유효: 해석 재사용; 두 경우 첫 TCP/IPv4 목적지 MAC은 R1, 최종 IPv4는 서버.",
        "① ARP와 TCP 프레임 구분 ② 링크/최종 주소 구분 ③ 캐시 조건 명시"
      ]
    },
    "w01-d01/pm": {
      "graded": [
        [
          "W01-D01-Q02",
          "next-hop-mac",
          "PC 192.0.2.10/24에서 198.51.100.20으로 보낸다. 기본 경로 .1과 유효한 ARP(Address Resolution Protocol, 주소 결정 프로토콜) 항목이 있다. 첫 IPv4 데이터 프레임의 Ethernet 목적지는?",
          [
            "원격 서버의 MAC 주소",
            "게이트웨이 MAC",
            "PC 자신의 송신 MAC",
            "브로드캐스트 MAC 주소"
          ],
          1,
          "선택된 다음 홉의 링크 주소를 사용한다. · 근거: RFC 826 · Packet Generation; Packet Reception"
        ],
        [
          "W01-D01-PM-Q2",
          "next-hop-mac",
          "A와 B는 192.0.2.0/24의 동일 Ethernet 링크에 있다. 직접 연결 경로와 B의 유효한 이웃 항목이 있다. A의 IPv4 데이터 프레임 목적지는?",
          [
            "A 자신의 MAC 주소",
            "기본 게이트웨이 MAC",
            "Ethernet 브로드캐스트",
            "B의 MAC"
          ],
          3,
          "직접 연결 호스트가 다음 홉이다. · 근거: RFC 826 · Packet Generation; Packet Reception"
        ],
        [
          "W01-D01-PM-Q3",
          "next-hop-mac",
          "PC .10/24가 198.51.100.20으로 전송하고 다음 홉 192.0.2.1의 캐시가 비었다. ARP 요청 본문의 대상 IPv4는?",
          [
            "192.0.2.1",
            "198.51.100.20",
            "192.0.2.10",
            "255.255.255.255"
          ],
          0,
          "ARP 대상은 선택된 로컬 다음 홉이다. · 근거: RFC 826 · Packet Generation; Packet Reception"
        ],
        [
          "W01-D01-PM-Q4",
          "layer-evidence",
          "PC 측 송신 캡처에 R1 왼쪽 MAC을 목적지로 한 서버행 IPv4 프레임이 있다. 입증된 사실은?",
          [
            "서버의 TCP 연결 수락",
            "R1 출구의 성공적 전달",
            "PC 측 송신 관측",
            "서버의 HTTPS 응답 도착"
          ],
          2,
          "해당 지점의 송신 기록만 확인했다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1"
        ],
        [
          "W01-D01-PM-Q5",
          "next-hop-mac",
          "주소 변환 없이 R1이 두 Ethernet 링크 사이에서 서버행 IPv4를 전달한다. 입구와 출구에서 유지되는 필드는?",
          [
            "Ethernet 목적지 MAC",
            "Ethernet 출발지 MAC",
            "IPv4 생존 한도 TTL",
            "목적지 IPv4"
          ],
          3,
          "일반 라우팅은 최종 목적지를 유지한다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1"
        ],
        [
          "W01-D01-PM-Q6",
          "layer-evidence",
          "같은 서브넷의 B와 정상 통신하지만 원격 서버로의 IP 도달성 시험만 실패한다. 주소·경로 측면의 우선 점검은?",
          [
            "응용 로그인 비밀번호",
            "기본 경로와 다음 홉",
            "TCP 재전송 간격 설정",
            "정상 링크 속도의 강제 변경"
          ],
          1,
          "서브넷 경계의 차이를 확인한다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1"
        ],
        [
          "W01-D01-PM-Q7",
          "layer-pdu",
          "원격 서버행 IP 패킷의 경로를 결정했다. 게이트웨이 MAC을 얻는 ARP 요청과 실제 데이터 전송에서 최종 IP가 기록되는 곳은?",
          [
            "ARP 대상 하드웨어 주소",
            "Ethernet 목적지 MAC 필드",
            "데이터의 IPv4 헤더",
            "ARP 송신자 프로토콜 주소"
          ],
          2,
          "ARP 요청의 대상 IPv4는 다음 홉이며 데이터의 목적지 IPv4는 서버다. · 근거: RFC 826 · Packet Generation; Packet Reception"
        ]
      ],
      "apply": "APPLY-W01-w01-d01/pm",
      "shorts": [
        [
          "01 · 질문",
          "첫 홉과 ARP",
          "원격 서버의 MAC을 PC가 직접 조회할까?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "첫 홉과 ARP",
          "경로 선택 뒤 로컬 다음 홉의 주소를 해석한다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "PC 192.0.2.10/24 → 게이트웨이 192.0.2.1 → 원격 서버 198.51.100.20.",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "직접 연결 목적지 .70이면 .70의 MAC 해석; 원격 서버이면 .1의 MAC 해석. 캐시 미스 때 일반 요청이 필요하다.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "첫 IPv4 데이터 프레임은 선택한 다음 홉 MAC을 사용한다. 최종 IPv4 목적지는 유지한다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "ARP 캐시와 스위치 MAC 표의 차이를 설명하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "같은 링크와 원격 링크의 ARP 대상을 각각 설명하세요.",
        "직접 연결이면 목적지 호스트, 원격 기본 경로이면 게이트웨이; 유효한 캐시는 재사용.",
        "① 경로 선택 선행 ② 다음 홉 결정 ③ 캐시 조건"
      ]
    },
    "w01-d02/am": {
      "graded": [
        [
          "W01-D02-Q01",
          "encapsulation",
          "완전한 Ethernet IPv4 ping 요청을 수집했다. 바깥에서 안쪽으로 헤더를 읽는 순서는?",
          [
            "Ethernet → TCP → ICMP 메시지",
            "Ethernet → IPv4 → ICMP",
            "IPv4 → Ethernet → ICMP 메시지",
            "Ethernet → IPv4 → UDP 데이터그램"
          ],
          1,
          "ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜)는 IPv4에 직접 실린다. · 근거: RFC 792 · Echo or Echo Reply Message"
        ],
        [
          "W01-D02-AM-Q2",
          "encapsulation",
          "Ethernet 프레임에 정상 IPv4 TCP 세그먼트가 들어 있다. 바깥부터 해석할 순서는?",
          [
            "TCP → IPv4 → Ethernet 프레임",
            "IPv4 → TCP → Ethernet 프레임",
            "Ethernet → TCP → IPv4 패킷",
            "Ethernet → IPv4 → TCP"
          ],
          3,
          "링크 헤더 다음 IP, 그 다음 TCP다. · 근거: RFC 9293 · 3.1; 3.5"
        ],
        [
          "W01-D02-AM-Q3",
          "encapsulation",
          "IPv4 Protocol=17, Fragment Offset=0이며 전송 헤더가 충분히 수집됐다. 다음 헤더는?",
          [
            "UDP 헤더",
            "TCP 연결 헤더",
            "ICMP 제어 메시지",
            "Ethernet 링크 헤더"
          ],
          0,
          "번호 17은 UDP(User Datagram Protocol, 사용자 데이터그램 프로토콜)다. · 근거: IANA Protocol Numbers · Assigned Internet Protocol Numbers 1/6/17"
        ],
        [
          "W01-D02-AM-Q4",
          "layer-pdu",
          "TCP의 전송 계층 프로토콜 데이터 단위(PDU, Protocol Data Unit)는?",
          [
            "Ethernet 프레임",
            "IPv4 데이터그램",
            "TCP 세그먼트",
            "UDP 데이터그램"
          ],
          2,
          "TCP의 데이터 단위를 세그먼트라 한다. · 근거: RFC 9293 · 3.1; 3.5"
        ],
        [
          "W01-D02-AM-Q5",
          "icmp-fields",
          "IPv4 Protocol=1, ICMP Echo Request의 전체 메시지가 수집됐다. 직접 확인할 필드는?",
          [
            "TCP 목적지 포트 번호",
            "UDP 헤더의 길이 값",
            "IPv4 헤더의 단편 오프셋",
            "Type과 Identifier"
          ],
          3,
          "Echo는 유형과 식별자 필드를 가진다. · 근거: RFC 792 · Echo or Echo Reply Message"
        ],
        [
          "W01-D02-AM-Q6",
          "encapsulation",
          "태그 없는 Ethernet II의 EtherType은 0x0800이다. 바로 내부의 프로토콜은?",
          [
            "ARP 주소 해석 메시지",
            "IPv4 패킷",
            "TCP 전송 세그먼트",
            "IPv6 인터넷 패킷"
          ],
          1,
          "0x0800은 IPv4로 등록됐다. · 근거: IANA IEEE 802 Numbers · Ether Types 0800"
        ],
        [
          "W01-D02-AM-Q7",
          "capture-evidence",
          "IPv4 IHL(Internet Header Length, 인터넷 헤더 길이)=6이다. IPv4 시작점부터 데이터가 시작하는 위치는?",
          [
            "20바이트 뒤(기본 길이)",
            "6바이트 뒤(필드 숫자 그대로)",
            "24바이트 뒤",
            "40바이트 뒤(고정 길이 가정)"
          ],
          2,
          "IHL은 4바이트 단위라 6×4다. · 근거: RFC 791 · 2.3; 3.1"
        ]
      ],
      "apply": "APPLY-W01-w01-d02/am",
      "shorts": [
        [
          "01 · 질문",
          "캡슐화와 프로토콜 번호",
          "Protocol 6이면 언제나 TCP 포트를 읽을 수 있을까?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "캡슐화와 프로토콜 번호",
          "캡슐화는 프로토콜별 전달 정보를 추가한다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "Ethernet → IPv4 → TCP/UDP/ICMP.",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "EtherType 0x0800 → IPv4; Protocol 6/17/1 → TCP/UDP/ICMP. IHL과 단편 오프셋을 확인한다.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "후속 단편은 원래 TCP 헤더의 시작이 아니다. 재조립과 직접 판독을 구분한다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "Protocol과 EtherType이 다른 계층의 번호인 이유를 말하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "Protocol 6인 후속 IPv4 단편에서 TCP 포트를 읽을 수 없는 이유를 설명하세요.",
        "단편 오프셋이 0보다 크면 TCP 헤더 시작이 아니다. 재조립 또는 최초 단편의 충분한 헤더가 필요하다.",
        "① EtherType/Protocol 역할 ② 오프셋 ③ 직접 판독과 재조립 구분"
      ]
    },
    "w01-d02/pm": {
      "graded": [
        [
          "W01-D02-Q02",
          "next-hop-mac",
          "원격 서버행 IPv4 패킷을 PC에서 보낸다. 기본 경로와 게이트웨이 ARP 해석이 완료됐다. 첫 데이터 프레임 목적지 MAC/IPv4 목적지는?",
          [
            "서버 MAC / 게이트웨이 IP",
            "게이트웨이 MAC / 서버 IP",
            "게이트웨이 MAC / 게이트웨이 IP",
            "PC의 송신 MAC / 최종 서버 IP"
          ],
          1,
          "링크 수신자와 최종 네트워크 목적지는 별개다. · 근거: RFC 826 · Packet Generation; Packet Reception"
        ],
        [
          "W01-D02-PM-Q2",
          "ttl",
          "라우터 입구 TTL(Time To Live, 패킷 생존 한도)=9인 통과 IPv4를 즉시 전달하며 정확히 1 감소시킨다. 출구 TTL은?",
          [
            "9 (감소하지 않음)",
            "7 (두 홉 통과)",
            "0 (즉시 소진)",
            "8"
          ],
          3,
          "9에서 1을 뺀다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1"
        ],
        [
          "W01-D02-PM-Q3",
          "next-hop-mac",
          "R1 출구 링크에 서버가 직접 연결돼 있고 주소 해석이 완료됐다. 서버행 데이터 프레임의 Ethernet 목적지는?",
          [
            "서버 MAC",
            "PC의 원래 출발지 MAC",
            "R1의 왼쪽 수신 MAC",
            "R1 오른쪽 출발지 MAC"
          ],
          0,
          "출구 링크의 직접 연결 다음 홉이다. · 근거: RFC 826 · Packet Generation; Packet Reception"
        ],
        [
          "W01-D02-PM-Q4",
          "encapsulation",
          "순수 Layer 2 스위치 하나만 경로에 추가했다. 같은 IPv4 패킷의 TTL은 일반 스위칭 통과로 어떻게 되는가?",
          [
            "최소 1만큼 감소",
            "기본값 64로 초기화",
            "그대로 유지",
            "복제 포트 수만큼 감소"
          ],
          2,
          "L2 전달은 IPv4 라우팅이 아니다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1"
        ],
        [
          "W01-D02-PM-Q5",
          "capture-evidence",
          "두 링크에서 Echo 요청을 수집했다. 같은 요청인지 판별할 때 비교할 정보는?",
          [
            "두 캡처 파일의 이름과 크기",
            "두 프레임의 목적지 MAC만",
            "입구와 출구 TTL의 동일성",
            "IP 방향·id·seq·시각"
          ],
          3,
          "링크 주소 변경과 별개로 요청을 대응시킨다. · 근거: RFC 792 · Echo or Echo Reply Message"
        ],
        [
          "W01-D02-PM-Q6",
          "icmp-fields",
          "라우터 출구의 IPv4 Protocol=1이다. 이 숫자의 의미는?",
          [
            "Echo Reply 유형 번호가 1",
            "ICMP를 운반한다",
            "TCP 목적지 포트 번호 1",
            "한 번 라우팅됐다는 홉 수"
          ],
          1,
          "IPv4 내부 프로토콜 번호다. · 근거: IANA Protocol Numbers · Assigned Internet Protocol Numbers 1/6/17"
        ],
        [
          "W01-D02-PM-Q7",
          "next-hop-mac",
          "NAT(Network Address Translation, 네트워크 주소 변환) 없는 정상 IPv4 전달에서 최종 서버 IP는?",
          [
            "출구 인터페이스 IP로 대체",
            "다음 홉 MAC 주소로 대체",
            "입구·출구에서 동일",
            "패킷에서 목적지 주소 삭제"
          ],
          2,
          "새 링크 헤더와 달리 목적지 IP는 유지된다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1"
        ]
      ],
      "apply": "APPLY-W01-w01-d02/pm",
      "shorts": [
        [
          "01 · 질문",
          "라우터의 헤더 재작성",
          "라우터 뒤에서 서버 IP와 MAC은 어떻게 변할까?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "라우터의 헤더 재작성",
          "라우터는 출력 링크에 맞는 프레임을 만든다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "PC → R1 왼쪽 → R1 오른쪽 → 서버.",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "입구 목적지 R1 MAC → 서버망 경로 선택 → TTL 64→63(즉시 전달 가정) → 출구 목적지 서버 MAC.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "주소 변환 없는 예에서 최종 IPv4 목적지는 유지. TTL 1 통과 패킷은 전달되지 않는다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "L2 스위치만 추가하면 TTL이 왜 그대로인지 설명하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "주소 변환 없이 R1 통과 전후 IP·MAC·TTL을 설명하세요.",
        "목적지 IP 유지, 입출구 MAC 쌍 변경, TTL 최소 1 감소.",
        "① 링크별 MAC ② 최종 IP ③ TTL 및 라우팅 조건"
      ]
    },
    "w01-d03/am": {
      "graded": [
        [
          "W01-D03-Q01",
          "delivery-scope",
          "VLAN(Virtual Local Area Network, 가상 근거리 통신망) 10의 Ethernet 목적지 주소가 ff:ff:ff:ff:ff:ff다. 관측 포트가 하나여도 주소 유형은?",
          [
            "미학습 개별 유니캐스트",
            "브로드캐스트",
            "IPv4 멀티캐스트 그룹",
            "학습된 개별 유니캐스트"
          ],
          1,
          "목적지 주소의 전체 비트가 1이다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ],
        [
          "W01-D03-AM-Q2",
          "delivery-scope",
          "A가 개별 MAC을 목적지로 보냈다. B 항목이 미학습이라 여러 적격 포트에 복제됐다. 주소 유형은?",
          [
            "Ethernet 브로드캐스트",
            "IP 멀티캐스트 그룹 전달",
            "라우터 간 경로 전달",
            "유니캐스트"
          ],
          3,
          "복제 여부와 관계없이 개별 주소다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ],
        [
          "W01-D03-AM-Q3",
          "delivery-scope",
          "A·B·C는 VLAN 10, D는 VLAN 20이다. A의 Ethernet 브로드캐스트를 정상 L2 스위치가 복제한다. 범위는?",
          [
            "VLAN 10 적격 포트",
            "VLAN 20의 D 포트까지",
            "기본 게이트웨이 포트 하나만",
            "라우터 너머의 원격 링크까지"
          ],
          0,
          "수신 포트 제외 같은 VLAN에 전달한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ],
        [
          "W01-D03-AM-Q4",
          "delivery-scope",
          "직접 연결된 B의 IPv4 주소는 알지만 MAC 캐시가 없다. 일반 Ethernet ARP 요청의 전달 범위는?",
          [
            "가입된 멀티캐스트 그룹의 포트만",
            "원격망을 포함한 모든 라우팅 링크",
            "현재 링크의 브로드캐스트 영역",
            "B의 이미 학습된 MAC에 대응하는 포트만"
          ],
          2,
          "해석 대상은 로컬 링크에 있다. · 근거: RFC 826 · Packet Generation; Packet Reception"
        ],
        [
          "W01-D03-AM-Q5",
          "delivery-scope",
          "A가 일반 ARP 요청을 브로드캐스트했고 B가 자신의 주소로 응답한다. B의 정상 ARP Reply 목적지는?",
          [
            "B 자신의 인터페이스 MAC",
            "가입된 IP 멀티캐스트 그룹",
            "다른 VLAN의 브로드캐스트 주소",
            "A의 개별 MAC"
          ],
          3,
          "요청자의 송신 MAC으로 응답한다. · 근거: RFC 826 · Packet Generation; Packet Reception"
        ],
        [
          "W01-D03-AM-Q6",
          "delivery-scope",
          "IPv4 호스트가 멀티캐스트 그룹 수신 상태를 알리는 프로토콜은?",
          [
            "TCP 연결 제어 프로토콜",
            "IGMP",
            "ARP 주소 결정 프로토콜",
            "ICMP Echo 요청 메시지"
          ],
          1,
          "Internet Group Management Protocol, 인터넷 그룹 관리 프로토콜이다. · 근거: RFC 1112 · 3; 6.4"
        ],
        [
          "W01-D03-AM-Q7",
          "delivery-scope",
          "A의 VLAN 10과 D의 VLAN 20은 분리되어 있다. 별도 미러링이나 브리지 확장이 없다. VLAN 10의 브로드캐스트가 D에 전달되는가?",
          [
            "목적지 MAC이 같으면 전달한다",
            "동일 스위치면 자동 전달한다",
            "일반 L2 전달로는 아니다",
            "기본 경로가 있으면 복제한다"
          ],
          2,
          "VLAN은 논리적 전달 영역을 분리한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ]
      ],
      "apply": "APPLY-W01-w01-d03/am",
      "shorts": [
        [
          "01 · 질문",
          "전달 주소와 수신 범위",
          "두 포트에서 보이면 브로드캐스트일까?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "전달 주소와 수신 범위",
          "주소 유형과 복제 범위는 별개의 판단이다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "A → S1 VLAN 10 → B/C; VLAN 20은 분리.",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "B 개별 MAC 미학습 → B/C 복제; 전체 1 목적지 → VLAN 브로드캐스트; 그룹 목적지 → 그룹 전달 상태에 따라 선택.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "개별 MAC은 복제되어도 유니캐스트다. 그룹도 스누핑 및 라우터 포트에 따라 다르다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "목적지 MAC과 출력 포트 수를 따로 설명하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "개별 주소 프레임이 여러 포트에 복제될 수 있는 이유를 설명하세요.",
        "목적지 MAC 미학습이면 같은 VLAN 적격 포트로 복제할 수 있지만 주소는 개별 유니캐스트다.",
        "① 주소 유형 ② 미학습 복제 ③ VLAN 범위"
      ]
    },
    "w01-d03/pm": {
      "graded": [
        [
          "W01-D03-Q02",
          "delivery-scope",
          "IPv4 호스트들이 특정 그룹 주소 239.10.8.2로 송신된 데이터를 받으려 한다. 주소 유형은?",
          [
            "IPv4 제한 브로드캐스트",
            "멀티캐스트",
            "개별 IPv4 유니캐스트",
            "호스트 내부 루프백"
          ],
          1,
          "224.0.0.0–239.255.255.255는 IPv4 그룹 범위다. · 근거: RFC 1112 · 3; 6.4"
        ],
        [
          "W01-D03-PM-Q2",
          "delivery-scope",
          "B의 개별 MAC이 테이블에 없고 VLAN 10의 B·C 포트에서 A→B가 관측된다. 직접적인 설명은?",
          [
            "Ethernet 브로드캐스트 주소로 송신",
            "멀티캐스트 그룹 가입 정보가 반영",
            "라우터의 IPv4 TTL 소진 처리",
            "미학습 유니캐스트 복제"
          ],
          3,
          "목적지 조회 실패로 적격 포트에 복제한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ],
        [
          "W01-D03-PM-Q3",
          "delivery-scope",
          "프레임이 여러 포트에서 보인다. 브로드캐스트인지 개별 유니캐스트인지 분류하는 필드는?",
          [
            "Ethernet 목적지 MAC",
            "Ethernet 출발지 MAC 주소",
            "IPv4 TTL의 감소 횟수",
            "TCP 서비스 목적지 포트"
          ],
          0,
          "주소 유형 자체를 읽는다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ],
        [
          "W01-D03-PM-Q4",
          "device-role",
          "스위치가 VLAN 10 포트 2에서 B의 응답을 수신했다. 동적 학습이 켜져 있다. 갱신할 정보는?",
          [
            "A 목적지 MAC·VLAN 10·포트 2",
            "B IPv4 주소·TCP 목적지 포트",
            "B MAC·VLAN 10·포트 2",
            "라우터 기본 경로와 IPv4 다음 홉"
          ],
          2,
          "수신 프레임의 출발지와 수신 포트를 학습한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ],
        [
          "W01-D03-PM-Q5",
          "capture-evidence",
          "첫 A→B 프레임은 C에도 보였으나 다음 프레임은 B에만 보인다. 정상 학습 가설을 확인할 자료는?",
          [
            "TCP 포트 번호의 변화 기록만",
            "두 프레임의 총 길이 비교만",
            "게이트웨이의 DNS 응답 로그만",
            "전후 MAC 표와 수집 시각"
          ],
          3,
          "B 응답 수신과 학습 시점을 비교한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ],
        [
          "W01-D03-PM-Q6",
          "delivery-scope",
          "VLAN 10에 전달 상태인 P1·P2·P3, VLAN 20에 P4가 있다. P1으로 B 미학습 개별 프레임이 들어왔다. 적격 출력은?",
          [
            "P1과 P2와 P3",
            "P2와 P3",
            "P2와 P3와 P4",
            "P4 포트 하나만"
          ],
          1,
          "같은 VLAN에서 수신 포트를 제외한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ],
        [
          "W01-D03-PM-Q7",
          "delivery-scope",
          "목적지 MAC이 전체 1이고 수집 위치는 B 포트 하나다. 주소 유형은?",
          [
            "개별 목적지 유니캐스트",
            "가입 그룹 멀티캐스트",
            "브로드캐스트",
            "주소 유형을 결정할 수 없음"
          ],
          2,
          "한 관측 지점의 수신 수가 분류 기준은 아니다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ]
      ],
      "apply": "APPLY-W01-w01-d03/pm",
      "shorts": [
        [
          "01 · 질문",
          "MAC 학습과 플러딩",
          "스위치는 목적지 MAC을 학습할까?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "MAC 학습과 플러딩",
          "수신 출발지 MAC을 학습하고 목적지 MAC을 조회한다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "A/P1 → S1 → B/P2, C/P3 (VLAN 10).",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "A 송신으로 A/P1 학습 → B 미학습으로 P2/P3 복제 → B 응답으로 B/P2 학습.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "이후 A→B는 유효한 B/P2 항목을 사용한다. 항목 만료·다른 VLAN에서는 다시 판단한다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "MAC 표의 VLAN·MAC·포트 관계를 설명하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "A→B 처음 전송, B 응답, 다음 전송의 MAC 표 변화와 출력 포트를 설명하세요.",
        "A/P1 학습, B 미학습으로 P2/P3 복제, B/P2 학습 후 P2로 전달.",
        "① 출발지 학습 ② 목적지 조회 ③ 유효 항목 조건"
      ]
    },
    "w01-d04/am": {
      "graded": [
        [
          "W01-D04-Q01",
          "device-role",
          "R1에 198.51.100.0/24 경로와 기본 경로가 있다. 목적지 198.51.100.20의 일반 IPv4 전달에서 우선 사용하는 정보는?",
          [
            "TCP 출발지 포트와 연결 상태",
            "목적지 IP의 최장 일치 경로",
            "Ethernet 프레임의 오류 검사 값",
            "먼저 설치된 기본 경로의 인터페이스"
          ],
          1,
          "더 구체적인 /24가 우선한다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1"
        ],
        [
          "W01-D04-AM-Q2",
          "device-role",
          "S1의 VLAN 10에 B의 동적 MAC 항목이 포트 2로 존재한다. A→B 프레임의 출력 판단 자료는?",
          [
            "라우터 IPv4 경로 테이블",
            "방화벽 TCP 연결 상태표",
            "호스트 DNS 이름 캐시",
            "VLAN 10 MAC 주소표"
          ],
          3,
          "목적지 MAC 대응 포트를 확인한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ],
        [
          "W01-D04-AM-Q3",
          "device-role",
          "라우터에 목적지 .20의 구체 경로가 없고 유효한 0.0.0.0/0 경로만 있다. 선택되는 경로는?",
          [
            "기본 경로",
            "MAC 동적 학습 항목",
            "TCP 수신 서비스 포트",
            "임의의 출구 인터페이스"
          ],
          0,
          "더 구체적인 일치 경로가 없다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1"
        ],
        [
          "W01-D04-AM-Q4",
          "device-role",
          "경로가 정상이고 상태 기반 방화벽을 거친 TCP 연결이 실패한다. 정책 판단을 분석할 정보 조합은?",
          [
            "라우터 경로표의 목적지 대역만",
            "스위치의 출발지 MAC 학습만",
            "정책과 연결 상태",
            "서버 이름 해석 결과만"
          ],
          2,
          "상태 기반 검사는 둘을 함께 고려한다. · 근거: Cisco IOS XE 17.x · Zone-Based Policy Firewalls · Zone-Based Policy Firewall; inspect"
        ],
        [
          "W01-D04-AM-Q5",
          "device-role",
          "L3 스위치가 VLAN 10에서 VLAN 20으로 서로 다른 IPv4 서브넷의 패킷을 전달한다. 수행 기능은?",
          [
            "Ethernet 브로드캐스트 복제",
            "물리 계층 신호 중계",
            "TLS 응용 서비스 협상",
            "IP 라우팅"
          ],
          3,
          "네트워크 사이에서 목적지 경로로 전달한다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1"
        ],
        [
          "W01-D04-AM-Q6",
          "capture-evidence",
          "Catalyst 9300 IOS XE 17.12.x의 L2 역할 S1에서 B가 어느 포트에 학습됐는지 확인한다. 읽을 자료는?",
          [
            "IPv4 목적지 라우팅 테이블",
            "MAC 주소 테이블",
            "IPv4와 MAC 대응 ARP 캐시",
            "TCP 상태 기반 검사 세션"
          ],
          1,
          "VLAN·MAC·포트 대응이 필요하다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ],
        [
          "W01-D04-AM-Q7",
          "device-role",
          "방화벽 정책 로그와 서버 TCP 연결 실패를 대응하려 한다. 가장 유용한 비교 정보는?",
          [
            "방화벽 정책 이름과 작성자만",
            "스위치 인터페이스 이름과 속도만",
            "주소·포트·프로토콜·시각",
            "서버 IP 주소와 장비의 이름만"
          ],
          2,
          "같은 연결의 기록인지 대응시킨다. · 근거: Cisco IOS XE 17.x · Zone-Based Policy Firewalls · Zone-Based Policy Firewall; inspect"
        ]
      ],
      "apply": "APPLY-W01-w01-d04/am",
      "shorts": [
        [
          "01 · 질문",
          "장비별 판단 범위",
          "경로가 있으면 방화벽도 허용할까?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "장비별 판단 범위",
          "스위칭·라우팅·보안 정책은 별도 판단이다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "S1 링크 전달 → R1 경로 선택 → 별도 방화벽 정책 → 서버.",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "S1 MAC 표 → R1 경로 → 방화벽 정책·연결 상태 → 서버 TCP 수신을 각각 확인.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "경로 존재는 허용 증거가 아니다. 장비는 여러 기능을 수행할 수 있다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "show mac address-table, show ip route, show ip arp의 확인 범위를 말하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "경로가 정상이나 TCP 연결이 실패할 때 S1·R1·방화벽에서 확인할 자료를 구분하세요.",
        "S1 MAC 표, R1 경로/ARP, 방화벽 정책 및 연결 상태; 서버 수신/응답도 확인.",
        "① 장비별 판단 ② 정책 별도 확인 ③ 서비스 증거"
      ]
    },
    "w01-d04/pm": {
      "graded": [
        [
          "W01-D04-Q02",
          "device-role",
          "S1이 포트 3에서 A의 프레임을 수신했다. 동적 MAC 학습에 직접 사용하는 주소 필드는?",
          [
            "Ethernet 목적지 MAC 주소",
            "Ethernet 출발지 MAC",
            "IPv4 목적지 네트워크 주소",
            "TCP 출발지 서비스 포트"
          ],
          1,
          "수신 포트와 송신자 MAC을 대응한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs"
        ],
        [
          "W01-D04-PM-Q2",
          "layer-evidence",
          "동일 PC에서 서버 IP로 ping은 성공하지만 TCP 기반 HTTPS는 실패한다. 전송 계층의 다음 시험은?",
          [
            "DNS 이름 변경부터 수행",
            "웹 로그인 결과만 우선 확인",
            "라우터 설정을 즉시 초기화",
            "TCP 443 연결 설정 확인"
          ],
          3,
          "ICMP 성공은 TCP 연결을 보장하지 않는다. · 근거: RFC 9293 · 3.1; 3.5"
        ],
        [
          "W01-D04-PM-Q3",
          "capture-evidence",
          "R1 입구에서 서버행 패킷을 수집했으나 예상 출구에 보이지 않는다. 먼저 비교할 자료는?",
          [
            "선택 경로·출구·수집 조건",
            "서버 인증서의 발급일과 만료일만",
            "PC의 로그인 계정 및 인증 상태만",
            "장비 교체 이력만으로 고장 확정"
          ],
          0,
          "예상 위치와 실제 전달 선택을 확인한다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1"
        ],
        [
          "W01-D04-PM-Q4",
          "layer-evidence",
          "같은 클라이언트에서 숫자 IP로 서비스에 접속되지만 호스트 이름 해석이 실패한다. 우선 검증할 범위는?",
          [
            "IPv4 생존 한도 TTL 변경",
            "Ethernet 오류 검사 값 변경",
            "이름 해석 결과",
            "TCP 서비스 포트 강제 변경"
          ],
          2,
          "DNS(Domain Name System, 도메인 이름 시스템) 조회를 별도로 확인한다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1"
        ],
        [
          "W01-D04-PM-Q5",
          "capture-evidence",
          "방화벽 로그에서 해당 흐름을 못 찾았다. 허용·차단을 단정하기 전 확인할 것은?",
          [
            "정책 이름만 보고 허용 확정",
            "서버 주소 존재로 차단 확정",
            "로그 없는 장비를 즉시 교체",
            "기록 설정과 실제 관측"
          ],
          3,
          "로그 부재는 패킷 부재와 다르다. · 근거: Cisco IOS XE 17.x · Zone-Based Policy Firewalls · Zone-Based Policy Firewall; inspect"
        ],
        [
          "W01-D04-PM-Q6",
          "device-role",
          "라우팅 활성화된 R1이 198.51.100.20을 어느 방향으로 보낼지 확인할 자료는?",
          [
            "스위치 MAC 주소 학습표만",
            "목적지 경로와 출구",
            "웹 서버 응답 상태 코드만",
            "PC의 DNS 이름 해석 캐시만"
          ],
          1,
          "경로표에서 일치 경로와 인터페이스를 본다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Configuring IP Unicast Routing · Monitoring and Maintaining IP Addressing"
        ],
        [
          "W01-D04-PM-Q7",
          "capture-evidence",
          "TCP 443 연결 실패를 다른 엔지니어에게 전달한다. 재검증 가능한 장애 메모는?",
          [
            "방화벽 문제로 확정돼 정책 변경 예정",
            "네트워크 전체가 불안정한 상태라고 추정",
            "14:10 PC SYN 송신, 서버 미관측",
            "서버와 스위치를 동시에 교체할 예정"
          ],
          2,
          "시각·위치·프로토콜·관측 결과를 구분한다. · 근거: RFC 9293 · 3.1; 3.5"
        ]
      ],
      "apply": "APPLY-W01-w01-d04/pm",
      "shorts": [
        [
          "01 · 질문",
          "관측과 가설 분리",
          "ping 성공이면 HTTPS도 정상일까?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "관측과 가설 분리",
          "관측과 원인 가설을 분리한다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "PC 송신 → 경로 → 서버 수신 → 반환 경로.",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "Echo 성공 기록 → TCP SYN 송신 확인 → 서버 수신·응답 확인 → 반환 관측 대조.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "SYN만 보이면 원인 확정 불가. TLS와 응용 응답은 TCP 연결 뒤 별도 검증한다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "관측 한 문장과 다음 가설 한 문장을 분리해 말하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "ping은 성공하고 SYN만 보일 때 관측 사실과 다음 가설을 구분하세요.",
        "ICMP 왕복 관측 및 TCP SYN 송신은 사실. 서버 수신·응답, 반환 경로, 필터·정책을 비교해야 원인을 좁힌다.",
        "① 관측 사실 ② 원인 미확정 ③ 비교할 위치"
      ]
    },
    "w01-d05/am": {
      "graded": [
        [
          "W01-D05-Q01",
          "icmp-fields",
          "IPv4 ICMP 메시지의 Type=0, Code=0이다. 메시지 유형은?",
          [
            "Echo Request 메시지",
            "Echo Reply",
            "Time Exceeded 메시지",
            "Destination Unreachable 메시지"
          ],
          1,
          "IPv4 Echo 응답 유형과 코드다. · 근거: RFC 792 · Echo or Echo Reply Message"
        ],
        [
          "W01-D05-AM-Q2",
          "icmp-fields",
          "IPv4 Echo 요청을 판독한다. 해당 ICMP Type/Code 조합은?",
          [
            "0 / 0 (Echo 응답)",
            "3 / 0 (목적지 도달 불가)",
            "11 / 0 (시간 초과)",
            "8 / 0"
          ],
          3,
          "Echo Request는 Type 8, Code 0이다. · 근거: RFC 792 · Echo or Echo Reply Message"
        ],
        [
          "W01-D05-AM-Q3",
          "capture-filter",
          "저장된 IPv4 ping 캡처에서 Echo Reply만 화면에 표시할 표현은?",
          [
            "icmp.type == 0",
            "icmp.type == 8 (Echo 요청)",
            "tcp.port == 443 (웹 연결)",
            "icmp.type == 11 (시간 초과)"
          ],
          0,
          "표시 필터는 저장된 응답을 선택한다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions"
        ],
        [
          "W01-D05-AM-Q4",
          "capture-evidence",
          "선택한 IPv4 패킷의 출발지 주소를 Packet Details에서 확인한다. 펼칠 위치는?",
          [
            "Ethernet 링크 헤더",
            "ICMP Echo 식별자 영역",
            "IPv4 헤더",
            "캡처 인터페이스 설정 메뉴"
          ],
          2,
          "IP 주소 필드가 있다. · 근거: RFC 791 · 2.3; 3.1"
        ],
        [
          "W01-D05-AM-Q5",
          "icmp-fields",
          "주소 변환 없는 A 192.0.2.10→B 192.0.2.20의 IPv4 Echo 요청에 B가 정상 응답한다. 응답의 출발지 주소는?",
          [
            "192.0.2.10 (A 주소)",
            "192.0.2.1 (게이트웨이)",
            "255.255.255.255 (브로드캐스트)",
            "192.0.2.20"
          ],
          3,
          "응답의 송신자는 B다. · 근거: RFC 792 · Echo or Echo Reply Message"
        ],
        [
          "W01-D05-AM-Q6",
          "capture-filter",
          "저장된 파일에서 표시 필터 icmp.type == 8을 제거한다. 원본 데이터의 변화는?",
          [
            "미수집 패킷이 새로 추가된다",
            "저장 패킷은 유지",
            "숨겼던 패킷이 영구히 삭제된다",
            "저장된 모든 시각이 초기화된다"
          ],
          1,
          "화면 표시 범위만 바뀐다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions"
        ],
        [
          "W01-D05-AM-Q7",
          "capture-evidence",
          "같은 관측 지점에서 대응 요청은 10.000초, 응답은 10.025초다. 계산할 수 있는 값은?",
          [
            "서버의 순수 처리 시간 25ms",
            "순방향 편도 전송 지연 25ms",
            "관측 왕복 간격 25ms",
            "각 스위치의 처리 지연 25ms"
          ],
          2,
          "두 시각 차이는 그 지점의 왕복 간격이다. · 근거: RFC 792 · Echo or Echo Reply Message"
        ]
      ],
      "apply": "APPLY-W01-w01-d05/am",
      "shorts": [
        [
          "01 · 질문",
          "ICMP Echo 캡처 판독",
          "순번이 같으면 같은 Echo 응답일까?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "ICMP Echo 캡처 판독",
          "응답은 방향·유형·식별자·순번으로 대응시킨다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "IPv4 Protocol 1 → ICMP Type/Code → Identifier/Sequence.",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "A→B 요청 Type 8 id50/seq9, id60/seq9 → B→A 응답 Type 0 id60/seq9 → 두 번째 요청과 대응.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "순번만으로 부족하다. Code 0, 방향과 식별자 및 시각도 확인한다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "요청 수와 응답 수만으로 손실을 확정할 수 없는 이유를 설명하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "순번은 같고 식별자가 다른 두 Echo 요청의 응답을 어떻게 대응시킬지 설명하세요.",
        "방향 반전, Type 8/0 및 Code 0, Identifier·Sequence와 시각을 함께 대조.",
        "① 주소/유형 ② 식별자/순번 ③ 시각"
      ]
    },
    "w01-d05/pm": {
      "graded": [
        [
          "W01-D05-Q02",
          "icmp-fields",
          "같은 주소 쌍의 여러 Echo 요청/응답을 구분한다. 주소 방향과 시각 외에 확인할 ICMP 필드는?",
          [
            "TCP 출발지 포트와 목적지 포트 번호",
            "Identifier와 Sequence Number",
            "Ethernet 프레임 길이와 오류 검사 값",
            "IPv4 패킷 TTL과 인터넷 헤더 길이"
          ],
          1,
          "식별자와 순번을 대응시킨다. · 근거: RFC 792 · Echo or Echo Reply Message"
        ],
        [
          "W01-D05-PM-Q2",
          "capture-filter",
          "icmp.type == 8 표시 필터를 적용한 파일에서 Reply가 보이지 않는다. 저장된 응답 존재 여부를 확인할 첫 조치는?",
          [
            "수집 인터페이스를 교체한 뒤 새 캡처",
            "게이트웨이 경로 설정을 즉시 수정",
            "방화벽 정책에 의한 차단으로 확정",
            "표시 필터 해제"
          ],
          3,
          "응답이 단순히 숨겨졌을 수 있다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions"
        ],
        [
          "W01-D05-PM-Q3",
          "capture-evidence",
          "B가 해당 요청에 대한 응답을 송신한 캡처가 있다. A에서 같은 응답이 미관측이다. 다음 검증 범위는?",
          [
            "반환 경로와 A 수집 조건",
            "A에서 B까지 순방향 경로만 재확인",
            "B의 응답 생성 여부만 반복 시험",
            "A의 DNS 이름 변경부터 수행"
          ],
          0,
          "응답 송신 이후의 구간을 좁힌다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions"
        ],
        [
          "W01-D05-PM-Q4",
          "capture-evidence",
          "A에서 요청 송신을 봤지만 B에서는 동일 요청이 보이지 않는다. B 수집 조건도 확인 전이다. 우선 범위는?",
          [
            "반환 경로의 응답 전송 지연만",
            "B의 TCP 서비스 포트 설정만",
            "순방향 경로·B 수집 조건",
            "A의 이름 해석 서버 변경부터"
          ],
          2,
          "요청 도착 이전과 관측 누락을 구분한다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions"
        ],
        [
          "W01-D05-PM-Q5",
          "capture-filter",
          "수집 필터가 응답을 제외해 저장 파일에는 요청만 있다. 표시 필터 제거로 응답을 되살릴 수 있는가?",
          [
            "icmp로 표시하면 항상 복구된다",
            "표시 필터 해제로 새 패킷이 생긴다",
            "응답 필터를 TCP로 바꾸면 복구된다",
            "불가능하다"
          ],
          3,
          "수집되지 않은 패킷은 파일에 없다. · 근거: Wireshark User Guide · 4.10 Filtering while capturing"
        ],
        [
          "W01-D05-PM-Q6",
          "capture-filter",
          "Wireshark 표시 필터 ip.addr == 192.0.2.10의 IPv4 주소 비교 범위는?",
          [
            "Ethernet 출발지 MAC 주소만",
            "출발지 또는 목적지",
            "TCP 목적지 포트 번호만",
            "IPv4 출발지 주소만 항상 비교"
          ],
          1,
          "ip.addr는 양쪽 IPv4 주소를 대상으로 한다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions"
        ],
        [
          "W01-D05-PM-Q7",
          "capture-evidence",
          "요청만 보이는 장애의 관측 사실을 기록한다. 다른 사람이 재검증할 수 있는 메모는?",
          [
            "서버에서 응답을 생성하지 않았다고 확정",
            "네트워크 품질이 전체적으로 나쁘다고 추정",
            "A 위치·Type 8·id/seq·응답 미관측",
            "방화벽을 재시작하면 해결될 것이라고 기록"
          ],
          2,
          "구체적 관측 조건과 결과를 남긴다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions"
        ]
      ],
      "apply": "APPLY-W01-w01-d05/pm",
      "shorts": [
        [
          "01 · 질문",
          "캡처 필터와 관측 위치",
          "응답이 화면에 안 보이면 정말 없는 걸까?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "캡처 필터와 관측 위치",
          "수집 조건과 표시 조건은 관측 범위를 제한한다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "인터페이스 → 수집 필터 → 저장 파일 → 표시 필터.",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "icmp.type == 8 화면 확인 → 필터 제거 → 저장 응답 확인 → 필요 시 양쪽 수집 위치 비교.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "표시에서 숨긴 패킷은 볼 수 있지만 수집되지 않은 패킷은 파일에 없다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "응답 미관측에서 반환 경로와 수집 조건을 따로 확인하는 이유를 말하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "요청만 표시되는 화면에서 실제 응답 부재를 확인할 절차를 설명하세요.",
        "표시 필터 해제, 원본 응답 여부 확인, 수집 조건 확인, 양쪽 관측 비교.",
        "① 표시와 수집 구분 ② 응답 매칭 ③ 관측 범위"
      ]
    },
    "w01-d06/": {
      "graded": [
        [
          "W01-D06-Q01",
          "capture-evidence",
          "격리 실습에서 A 캡처에 Echo 요청만 보인다. 다음 증거 수집 전에 기록할 항목은?",
          [
            "관측 위치·필터·방향",
            "방화벽이 차단한 정책 이름 확정",
            "TCP 재전송 횟수의 측정만",
            "운영망 인터페이스의 즉시 변경"
          ],
          0,
          "관측 범위를 먼저 명시한다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions"
        ],
        [
          "W01-D06-Q02",
          "icmp-fields",
          "같은 링크의 합성 캡처에서 .10→.20 Echo 요청의 정상 응답을 분석한다. IPv4 주소 방향은?",
          [
            ".10 → .20으로 그대로 유지",
            ".1 → .20으로 게이트웨이 변경",
            ".20 → .10",
            "IPv4 주소가 응답에서 사라짐"
          ],
          2,
          "응답의 출발지와 목적지가 반대로 바뀐다. · 근거: RFC 792 · Echo or Echo Reply Message"
        ]
      ],
      "apply": "APPLY-W01-w01-d06/",
      "shorts": [
        [
          "01 · 질문",
          "격리 가상망 검증 실습",
          "합성 캡처가 Cisco 실장비 동작을 입증할까?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "격리 가상망 검증 실습",
          "격리 실습은 예상값과 실제 관측값을 비교한다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "PC .10/24 → S1 → R1 → 서버 198.51.100.20/24.",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "양쪽 게이트웨이·경로 확인 → 수집 시작 → ping → 주소 방향·MAC 변화·TTL·식별자 대응 확인.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "합성 파일은 학습 자료다. 실장비 캡처·명령 출력과 구분하고 운영망을 변경하지 않는다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "정상과 실패에서 관측 지점과 증거를 기록하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "합성 캡처와 실제 가상 장비 실습의 증거를 구분하세요.",
        "합성은 제공된 필드의 해석, 가상 장비는 별도 구성과 실제 관측을 기록한다. 불일치는 원인 가설로 검증한다.",
        "① 출처 표시 ② 예상/관측 분리 ③ 격리 환경"
      ]
    },
    "w01-review/": {
      "graded": [
        [
          "W01-R-Q01",
          "next-hop-mac",
          "PC .10/24에서 기본 경로 .1을 사용해 원격 서버 198.51.100.20으로 보낸다. ARP 캐시 미스 때 대상 IPv4는?",
          [
            "192.0.2.1",
            "198.51.100.20 (최종 서버)",
            "192.0.2.10 (송신 PC)",
            "255.255.255.255 (제한 브로드캐스트)"
          ],
          0,
          "선택된 다음 홉 주소를 해석한다. · 근거: RFC 826 · Packet Generation; Packet Reception"
        ],
        [
          "W01-R-Q02",
          "encapsulation",
          "합성 ping 파일에서 Ethernet II → IPv4(Protocol=1) → Type 8/Code 0이 보인다. IPv4 내부 메시지는?",
          [
            "ICMP Echo Reply 응답 메시지",
            "TCP 연결 시작 제어 세그먼트",
            "ICMP Echo Request",
            "UDP 서비스 전송 데이터그램"
          ],
          2,
          "프로토콜 1과 유형 8은 IPv4 Echo 요청이다. · 근거: RFC 792 · Echo or Echo Reply Message"
        ]
      ],
      "apply": "APPLY-W01-w01-review/",
      "shorts": [
        [
          "01 · 질문",
          "계층·첫 홉·증거 종합",
          "다음 홉 주소와 최종 목적지 주소를 바꿔 쓸 수 있을까?",
          "답을 예상하세요."
        ],
        [
          "02 · 핵심",
          "계층·첫 홉·증거 종합",
          "경로·링크·프로토콜·관측을 분리한다.",
          "한 문장으로 기억하세요."
        ],
        [
          "03 · 구조",
          "가상 흐름",
          "PC 경로 선택 → S1 MAC 판단 → R1 새 프레임 → 서버 Echo 응답.",
          "판단 주체를 구분하세요."
        ],
        [
          "04 · 예시",
          "조건을 따라가기",
          "원격 목적지이면 .1 해석 → R1 MAC으로 송신 → 서버 IP 유지 및 TTL 감소 → 응답 대응 확인.",
          "설명용 가상 사례입니다."
        ],
        [
          "05 · 답과 조건",
          "정상과 예외",
          "직접 연결 목적지에서는 호스트 MAC을 해석한다. ping 성공은 그 시험의 왕복이지 전체 서비스 검증이 아니다.",
          "조건을 함께 기억하세요."
        ],
        [
          "06 · 복습",
          "내 말로 설명",
          "다음 주 Ethernet·MAC·ARP에서 각 표의 역할을 설명하자.",
          "다음 복습에서 확인하세요."
        ]
      ],
      "explain": [
        "원격 Echo 요청의 경로 선택부터 반환 응답까지 링크와 IP 관점으로 설명하세요.",
        "다음 홉 ARP, S1 MAC 전달, R1 경로 및 새 프레임·TTL 감소, 서버 Echo 응답과 반환 증거 확인.",
        "① 경로/ARP ② 링크/TTL ③ 응답 대응"
      ]
    }
  },
  "meta": {
    "W01-D01-Q01": {
      "id": "W01-D01-Q01",
      "skill": "layer-pdu",
      "prompt": "S1이 Ethernet 목적지 MAC(Media Access Control, 매체 접근 제어)으로 출력 포트를 고른다. OSI(Open Systems Interconnection, 개방형 시스템 간 상호 연결) 모델에서 이 판단의 계층은?",
      "choices": [
        "물리 신호 전달",
        "데이터 링크",
        "네트워크 경로 선택",
        "전송 연결 제어"
      ],
      "correctIndex": 1,
      "answer": "데이터 링크",
      "explanation": "프레임의 링크 주소를 이용한다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1",
      "explanationKey": 1,
      "distractorReasons": [
        "물리 계층은 매체와 신호를 담당한다.",
        "프레임의 링크 주소를 이용한다.",
        "IP 라우팅은 네트워크 계층이다.",
        "TCP 연결은 전송 계층이다."
      ],
      "feedback": [
        "물리 계층은 매체와 신호를 담당한다.",
        "프레임의 링크 주소를 이용한다.",
        "IP 라우팅은 네트워크 계층이다.",
        "TCP 연결은 전송 계층이다."
      ],
      "misconceptions": [
        "물리 계층은 매체와 신호를 담당한다.",
        "IP 라우팅은 네트워크 계층이다.",
        "TCP 연결은 전송 계층이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "layer-pdu",
      "source": {
        "title": "RFC 1122",
        "section": "1.1.3; 3.3.1.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1122",
        "lessonId": "w01-d01/am",
        "conceptPath": "data/into-week-01.js#w01-d01/am"
      }
    },
    "W01-D01-AM-Q2": {
      "id": "W01-D01-AM-Q2",
      "skill": "layer-model",
      "prompt": "R1이 IPv4(Internet Protocol version 4, 인터넷 프로토콜 버전 4) 목적지와 경로표를 비교한다. TCP/IP 4계층의 기능은?",
      "choices": [
        "응용 서비스 계층",
        "링크 계층의 프레임 전달",
        "전송 계층의 연결 제어",
        "인터넷 계층"
      ],
      "correctIndex": 3,
      "answer": "인터넷 계층",
      "explanation": "IPv4의 네트워크 간 전달 기능이다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1",
      "explanationKey": 3,
      "distractorReasons": [
        "웹 요청 의미는 응용 계층이다.",
        "현재 링크에 한정한 기능이다.",
        "TCP가 담당하는 기능이다.",
        "IPv4의 네트워크 간 전달 기능이다."
      ],
      "feedback": [
        "웹 요청 의미는 응용 계층이다.",
        "현재 링크에 한정한 기능이다.",
        "TCP가 담당하는 기능이다.",
        "IPv4의 네트워크 간 전달 기능이다."
      ],
      "misconceptions": [
        "웹 요청 의미는 응용 계층이다.",
        "현재 링크에 한정한 기능이다.",
        "TCP가 담당하는 기능이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "layer-model",
      "source": {
        "title": "RFC 1122",
        "section": "1.1.3; 3.3.1.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1122",
        "lessonId": "w01-d01/am",
        "conceptPath": "data/into-week-01.js#w01-d01/am"
      }
    },
    "W01-D01-AM-Q3": {
      "id": "W01-D01-AM-Q3",
      "skill": "layer-model",
      "prompt": "S1의 케이블이 분리되어 전기 신호 연결이 끊겼다. OSI에서 최초 확인할 범위는?",
      "choices": [
        "물리 계층",
        "표현 계층의 데이터 형식",
        "네트워크 계층 경로",
        "전송 계층의 포트 번호"
      ],
      "correctIndex": 0,
      "answer": "물리 계층",
      "explanation": "매체와 신호부터 확인한다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1",
      "explanationKey": 0,
      "distractorReasons": [
        "매체와 신호부터 확인한다.",
        "데이터 표현은 물리 연결 이후의 기능이다.",
        "링크 정상 여부와 별도이다.",
        "연결된 경로 위의 전송 기능이다."
      ],
      "feedback": [
        "매체와 신호부터 확인한다.",
        "데이터 표현은 물리 연결 이후의 기능이다.",
        "링크 정상 여부와 별도이다.",
        "연결된 경로 위의 전송 기능이다."
      ],
      "misconceptions": [
        "데이터 표현은 물리 연결 이후의 기능이다.",
        "링크 정상 여부와 별도이다.",
        "연결된 경로 위의 전송 기능이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "layer-model",
      "source": {
        "title": "RFC 1122",
        "section": "1.1.3; 3.3.1.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1122",
        "lessonId": "w01-d01/am",
        "conceptPath": "data/into-week-01.js#w01-d01/am"
      }
    },
    "W01-D01-AM-Q4": {
      "id": "W01-D01-AM-Q4",
      "skill": "layer-pdu",
      "prompt": "TCP(Transmission Control Protocol, 전송 제어 프로토콜) 기반 웹 연결의 서버 포트가 443인지 확인한다. 첫 연결 세그먼트에서 읽을 필드는?",
      "choices": [
        "IPv4 목적지 주소",
        "Ethernet 목적지 MAC",
        "TCP 목적지 포트",
        "TCP 출발지 포트"
      ],
      "correctIndex": 2,
      "answer": "TCP 목적지 포트",
      "explanation": "TCP 헤더가 수신 포트를 운반한다. · 근거: RFC 9293 · 3.1; 3.5",
      "explanationKey": 2,
      "distractorReasons": [
        "주소는 포트 번호가 아니다.",
        "현재 링크 수신자를 지정한다.",
        "TCP 헤더가 수신 포트를 운반한다.",
        "클라이언트 쪽 포트다."
      ],
      "feedback": [
        "주소는 포트 번호가 아니다.",
        "현재 링크 수신자를 지정한다.",
        "TCP 헤더가 수신 포트를 운반한다.",
        "클라이언트 쪽 포트다."
      ],
      "misconceptions": [
        "주소는 포트 번호가 아니다.",
        "현재 링크 수신자를 지정한다.",
        "클라이언트 쪽 포트다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "layer-pdu",
      "source": {
        "title": "RFC 9293",
        "section": "3.1; 3.5",
        "url": "https://datatracker.ietf.org/doc/html/rfc9293",
        "lessonId": "w01-d01/am",
        "conceptPath": "data/into-week-01.js#w01-d01/am"
      }
    },
    "W01-D01-AM-Q5": {
      "id": "W01-D01-AM-Q5",
      "skill": "layer-evidence",
      "prompt": "같은 PC에서 서버 TCP 443 연결 설정이 완료됐다. TLS(Transport Layer Security, 전송 계층 보안) 협상은 아직 확인하지 않았다. 입증된 범위는?",
      "choices": [
        "HTTPS 로그인 성공",
        "TLS 인증서 검증 성공",
        "링크 오류가 전혀 없음",
        "TCP 연결 성립"
      ],
      "correctIndex": 3,
      "answer": "TCP 연결 성립",
      "explanation": "전송 연결만 확인했다. · 근거: RFC 9293 · 3.1; 3.5",
      "explanationKey": 3,
      "distractorReasons": [
        "응용 인증은 따로 검증한다.",
        "협상과 인증서 확인 증거가 없다.",
        "한 연결 성공은 링크 오류율을 보장하지 않는다.",
        "전송 연결만 확인했다."
      ],
      "feedback": [
        "응용 인증은 따로 검증한다.",
        "협상과 인증서 확인 증거가 없다.",
        "한 연결 성공은 링크 오류율을 보장하지 않는다.",
        "전송 연결만 확인했다."
      ],
      "misconceptions": [
        "응용 인증은 따로 검증한다.",
        "협상과 인증서 확인 증거가 없다.",
        "한 연결 성공은 링크 오류율을 보장하지 않는다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "layer-evidence",
      "source": {
        "title": "RFC 9293",
        "section": "3.1; 3.5",
        "url": "https://datatracker.ietf.org/doc/html/rfc9293",
        "lessonId": "w01-d01/am",
        "conceptPath": "data/into-week-01.js#w01-d01/am"
      }
    },
    "W01-D01-AM-Q6": {
      "id": "W01-D01-AM-Q6",
      "skill": "layer-model",
      "prompt": "OSI 세션·표현·응용 기능을 TCP/IP 네 계층 모델로 크게 묶을 때 대응 범위는?",
      "choices": [
        "인터넷 계층의 경로 결정",
        "응용 계층",
        "링크 계층의 매체 접근",
        "전송 계층의 세그먼트 전달"
      ],
      "correctIndex": 1,
      "answer": "응용 계층",
      "explanation": "계층 모델의 근사 대응이다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1",
      "explanationKey": 1,
      "distractorReasons": [
        "IPv4 역할이다.",
        "계층 모델의 근사 대응이다.",
        "현재 링크의 전달 기능이다.",
        "TCP 및 UDP 기능이다."
      ],
      "feedback": [
        "IPv4 역할이다.",
        "계층 모델의 근사 대응이다.",
        "현재 링크의 전달 기능이다.",
        "TCP 및 UDP 기능이다."
      ],
      "misconceptions": [
        "IPv4 역할이다.",
        "현재 링크의 전달 기능이다.",
        "TCP 및 UDP 기능이다."
      ],
      "bloom": "Understand",
      "kind": "concept",
      "competency": "layer-model",
      "source": {
        "title": "RFC 1122",
        "section": "1.1.3; 3.3.1.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1122",
        "lessonId": "w01-d01/am",
        "conceptPath": "data/into-week-01.js#w01-d01/am"
      }
    },
    "W01-D01-AM-Q7": {
      "id": "W01-D01-AM-Q7",
      "skill": "layer-pdu",
      "prompt": "Ethernet → IPv4 → TCP가 수집됐다. 원격 서버의 네트워크 주소를 찾을 위치는?",
      "choices": [
        "Ethernet 출발지 주소",
        "TCP 목적지 포트 번호",
        "IPv4 목적지 필드",
        "프레임 오류 검사 값"
      ],
      "correctIndex": 2,
      "answer": "IPv4 목적지 필드",
      "explanation": "목적지 주소는 IP 헤더에 있다. · 근거: RFC 791 · 2.3; 3.1",
      "explanationKey": 2,
      "distractorReasons": [
        "현재 링크 송신 인터페이스 주소다.",
        "서비스 종단의 포트다.",
        "목적지 주소는 IP 헤더에 있다.",
        "주소 필드가 아니다."
      ],
      "feedback": [
        "현재 링크 송신 인터페이스 주소다.",
        "서비스 종단의 포트다.",
        "목적지 주소는 IP 헤더에 있다.",
        "주소 필드가 아니다."
      ],
      "misconceptions": [
        "현재 링크 송신 인터페이스 주소다.",
        "서비스 종단의 포트다.",
        "주소 필드가 아니다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "layer-pdu",
      "source": {
        "title": "RFC 791",
        "section": "2.3; 3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc791",
        "lessonId": "w01-d01/am",
        "conceptPath": "data/into-week-01.js#w01-d01/am"
      }
    },
    "APPLY-W01-w01-d01/am": {
      "id": "APPLY-W01-w01-d01/am",
      "skill": "condition-transfer",
      "prompt": "PC 192.0.2.10/24에서 원격 198.51.100.20으로 TCP 연결을 시작한다. 기본 경로 .1만 있고 ARP(Address Resolution Protocol, 주소 결정 프로토콜) 캐시는 비었다. 최초 주소 해석 프레임의 목적지는?",
      "choices": [
        "ff:ff:ff:ff:ff:ff",
        "R1 왼쪽 개별 MAC 주소",
        "원격 서버의 개별 MAC 주소",
        "PC 자신의 개별 MAC 주소"
      ],
      "correctIndex": 0,
      "answer": "ff:ff:ff:ff:ff:ff",
      "explanation": "일반 ARP 요청은 현재 링크에 브로드캐스트하며 대상 IPv4는 .1이다. · 근거: RFC 826 · Packet Generation; Packet Reception",
      "explanationKey": 0,
      "distractorReasons": [
        "일반 ARP 요청은 현재 링크에 브로드캐스트하며 대상 IPv4는 .1이다.",
        "해석 뒤 첫 TCP/IPv4 프레임의 목적지다.",
        "직접 연결 목적지라면 해당 주소를 해석한다.",
        "출발지와 목적지를 혼동했다."
      ],
      "feedback": [
        "일반 ARP 요청은 현재 링크에 브로드캐스트하며 대상 IPv4는 .1이다.",
        "해석 뒤 첫 TCP/IPv4 프레임의 목적지다.",
        "직접 연결 목적지라면 해당 주소를 해석한다.",
        "출발지와 목적지를 혼동했다."
      ],
      "misconceptions": [
        "해석 뒤 첫 TCP/IPv4 프레임의 목적지다.",
        "직접 연결 목적지라면 해당 주소를 해석한다.",
        "출발지와 목적지를 혼동했다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "RFC 826",
        "section": "Packet Generation; Packet Reception",
        "url": "https://datatracker.ietf.org/doc/html/rfc826",
        "lessonId": "w01-d01/am",
        "conceptPath": "data/into-week-01.js#w01-d01/am"
      }
    },
    "W01-D01-Q02": {
      "id": "W01-D01-Q02",
      "skill": "next-hop-mac",
      "prompt": "PC 192.0.2.10/24에서 198.51.100.20으로 보낸다. 기본 경로 .1과 유효한 ARP(Address Resolution Protocol, 주소 결정 프로토콜) 항목이 있다. 첫 IPv4 데이터 프레임의 Ethernet 목적지는?",
      "choices": [
        "원격 서버의 MAC 주소",
        "게이트웨이 MAC",
        "PC 자신의 송신 MAC",
        "브로드캐스트 MAC 주소"
      ],
      "correctIndex": 1,
      "answer": "게이트웨이 MAC",
      "explanation": "선택된 다음 홉의 링크 주소를 사용한다. · 근거: RFC 826 · Packet Generation; Packet Reception",
      "explanationKey": 1,
      "distractorReasons": [
        "직접 연결된 목적지라면 해당 주소를 쓴다.",
        "선택된 다음 홉의 링크 주소를 사용한다.",
        "이는 출발지 필드다.",
        "일반 캐시 미스 때 ARP 요청에 사용한다."
      ],
      "feedback": [
        "직접 연결된 목적지라면 해당 주소를 쓴다.",
        "선택된 다음 홉의 링크 주소를 사용한다.",
        "이는 출발지 필드다.",
        "일반 캐시 미스 때 ARP 요청에 사용한다."
      ],
      "misconceptions": [
        "직접 연결된 목적지라면 해당 주소를 쓴다.",
        "이는 출발지 필드다.",
        "일반 캐시 미스 때 ARP 요청에 사용한다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "next-hop-mac",
      "source": {
        "title": "RFC 826",
        "section": "Packet Generation; Packet Reception",
        "url": "https://datatracker.ietf.org/doc/html/rfc826",
        "lessonId": "w01-d01/pm",
        "conceptPath": "data/into-week-01.js#w01-d01/pm"
      }
    },
    "W01-D01-PM-Q2": {
      "id": "W01-D01-PM-Q2",
      "skill": "next-hop-mac",
      "prompt": "A와 B는 192.0.2.0/24의 동일 Ethernet 링크에 있다. 직접 연결 경로와 B의 유효한 이웃 항목이 있다. A의 IPv4 데이터 프레임 목적지는?",
      "choices": [
        "A 자신의 MAC 주소",
        "기본 게이트웨이 MAC",
        "Ethernet 브로드캐스트",
        "B의 MAC"
      ],
      "correctIndex": 3,
      "answer": "B의 MAC",
      "explanation": "직접 연결 호스트가 다음 홉이다. · 근거: RFC 826 · Packet Generation; Packet Reception",
      "explanationKey": 3,
      "distractorReasons": [
        "송신 프레임의 출발지다.",
        "원격 목적지에 기본 경로를 선택할 때 사용한다.",
        "주소 해석 요청과 데이터 전달을 혼동했다.",
        "직접 연결 호스트가 다음 홉이다."
      ],
      "feedback": [
        "송신 프레임의 출발지다.",
        "원격 목적지에 기본 경로를 선택할 때 사용한다.",
        "주소 해석 요청과 데이터 전달을 혼동했다.",
        "직접 연결 호스트가 다음 홉이다."
      ],
      "misconceptions": [
        "송신 프레임의 출발지다.",
        "원격 목적지에 기본 경로를 선택할 때 사용한다.",
        "주소 해석 요청과 데이터 전달을 혼동했다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "next-hop-mac",
      "source": {
        "title": "RFC 826",
        "section": "Packet Generation; Packet Reception",
        "url": "https://datatracker.ietf.org/doc/html/rfc826",
        "lessonId": "w01-d01/pm",
        "conceptPath": "data/into-week-01.js#w01-d01/pm"
      }
    },
    "W01-D01-PM-Q3": {
      "id": "W01-D01-PM-Q3",
      "skill": "next-hop-mac",
      "prompt": "PC .10/24가 198.51.100.20으로 전송하고 다음 홉 192.0.2.1의 캐시가 비었다. ARP 요청 본문의 대상 IPv4는?",
      "choices": [
        "192.0.2.1",
        "198.51.100.20",
        "192.0.2.10",
        "255.255.255.255"
      ],
      "correctIndex": 0,
      "answer": "192.0.2.1",
      "explanation": "ARP 대상은 선택된 로컬 다음 홉이다. · 근거: RFC 826 · Packet Generation; Packet Reception",
      "explanationKey": 0,
      "distractorReasons": [
        "ARP 대상은 선택된 로컬 다음 홉이다.",
        "최종 IPv4 목적지다.",
        "ARP 송신자 IPv4다.",
        "IPv4 제한 브로드캐스트 주소다."
      ],
      "feedback": [
        "ARP 대상은 선택된 로컬 다음 홉이다.",
        "최종 IPv4 목적지다.",
        "ARP 송신자 IPv4다.",
        "IPv4 제한 브로드캐스트 주소다."
      ],
      "misconceptions": [
        "최종 IPv4 목적지다.",
        "ARP 송신자 IPv4다.",
        "IPv4 제한 브로드캐스트 주소다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "next-hop-mac",
      "source": {
        "title": "RFC 826",
        "section": "Packet Generation; Packet Reception",
        "url": "https://datatracker.ietf.org/doc/html/rfc826",
        "lessonId": "w01-d01/pm",
        "conceptPath": "data/into-week-01.js#w01-d01/pm"
      }
    },
    "W01-D01-PM-Q4": {
      "id": "W01-D01-PM-Q4",
      "skill": "layer-evidence",
      "prompt": "PC 측 송신 캡처에 R1 왼쪽 MAC을 목적지로 한 서버행 IPv4 프레임이 있다. 입증된 사실은?",
      "choices": [
        "서버의 TCP 연결 수락",
        "R1 출구의 성공적 전달",
        "PC 측 송신 관측",
        "서버의 HTTPS 응답 도착"
      ],
      "correctIndex": 2,
      "answer": "PC 측 송신 관측",
      "explanation": "해당 지점의 송신 기록만 확인했다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1",
      "explanationKey": 2,
      "distractorReasons": [
        "서버 측 연결 응답이 필요하다.",
        "출구 관측이 필요하다.",
        "해당 지점의 송신 기록만 확인했다.",
        "응용 응답을 따로 확인한다."
      ],
      "feedback": [
        "서버 측 연결 응답이 필요하다.",
        "출구 관측이 필요하다.",
        "해당 지점의 송신 기록만 확인했다.",
        "응용 응답을 따로 확인한다."
      ],
      "misconceptions": [
        "서버 측 연결 응답이 필요하다.",
        "출구 관측이 필요하다.",
        "응용 응답을 따로 확인한다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "layer-evidence",
      "source": {
        "title": "RFC 1122",
        "section": "1.1.3; 3.3.1.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1122",
        "lessonId": "w01-d01/pm",
        "conceptPath": "data/into-week-01.js#w01-d01/pm"
      }
    },
    "W01-D01-PM-Q5": {
      "id": "W01-D01-PM-Q5",
      "skill": "next-hop-mac",
      "prompt": "주소 변환 없이 R1이 두 Ethernet 링크 사이에서 서버행 IPv4를 전달한다. 입구와 출구에서 유지되는 필드는?",
      "choices": [
        "Ethernet 목적지 MAC",
        "Ethernet 출발지 MAC",
        "IPv4 생존 한도 TTL",
        "목적지 IPv4"
      ],
      "correctIndex": 3,
      "answer": "목적지 IPv4",
      "explanation": "일반 라우팅은 최종 목적지를 유지한다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1",
      "explanationKey": 3,
      "distractorReasons": [
        "새 링크 다음 홉 주소가 된다.",
        "출력 인터페이스 주소로 새로 작성한다.",
        "전달 시 감소한다.",
        "일반 라우팅은 최종 목적지를 유지한다."
      ],
      "feedback": [
        "새 링크 다음 홉 주소가 된다.",
        "출력 인터페이스 주소로 새로 작성한다.",
        "전달 시 감소한다.",
        "일반 라우팅은 최종 목적지를 유지한다."
      ],
      "misconceptions": [
        "새 링크 다음 홉 주소가 된다.",
        "출력 인터페이스 주소로 새로 작성한다.",
        "전달 시 감소한다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "next-hop-mac",
      "source": {
        "title": "RFC 1812",
        "section": "5.2.4.3; 5.3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1812",
        "lessonId": "w01-d01/pm",
        "conceptPath": "data/into-week-01.js#w01-d01/pm"
      }
    },
    "W01-D01-PM-Q6": {
      "id": "W01-D01-PM-Q6",
      "skill": "layer-evidence",
      "prompt": "같은 서브넷의 B와 정상 통신하지만 원격 서버로의 IP 도달성 시험만 실패한다. 주소·경로 측면의 우선 점검은?",
      "choices": [
        "응용 로그인 비밀번호",
        "기본 경로와 다음 홉",
        "TCP 재전송 간격 설정",
        "정상 링크 속도의 강제 변경"
      ],
      "correctIndex": 1,
      "answer": "기본 경로와 다음 홉",
      "explanation": "서브넷 경계의 차이를 확인한다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1",
      "explanationKey": 1,
      "distractorReasons": [
        "IP 도달 실패와 구분한다.",
        "서브넷 경계의 차이를 확인한다.",
        "경로를 먼저 확인한다.",
        "근거 없는 변경은 하지 않는다."
      ],
      "feedback": [
        "IP 도달 실패와 구분한다.",
        "서브넷 경계의 차이를 확인한다.",
        "경로를 먼저 확인한다.",
        "근거 없는 변경은 하지 않는다."
      ],
      "misconceptions": [
        "IP 도달 실패와 구분한다.",
        "경로를 먼저 확인한다.",
        "근거 없는 변경은 하지 않는다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "layer-evidence",
      "source": {
        "title": "RFC 1122",
        "section": "1.1.3; 3.3.1.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1122",
        "lessonId": "w01-d01/pm",
        "conceptPath": "data/into-week-01.js#w01-d01/pm"
      }
    },
    "W01-D01-PM-Q7": {
      "id": "W01-D01-PM-Q7",
      "skill": "layer-pdu",
      "prompt": "원격 서버행 IP 패킷의 경로를 결정했다. 게이트웨이 MAC을 얻는 ARP 요청과 실제 데이터 전송에서 최종 IP가 기록되는 곳은?",
      "choices": [
        "ARP 대상 하드웨어 주소",
        "Ethernet 목적지 MAC 필드",
        "데이터의 IPv4 헤더",
        "ARP 송신자 프로토콜 주소"
      ],
      "correctIndex": 2,
      "answer": "데이터의 IPv4 헤더",
      "explanation": "ARP 요청의 대상 IPv4는 다음 홉이며 데이터의 목적지 IPv4는 서버다. · 근거: RFC 826 · Packet Generation; Packet Reception",
      "explanationKey": 2,
      "distractorReasons": [
        "이 필드는 다음 홉의 링크 주소와 관련된다.",
        "현재 링크의 수신자 주소다.",
        "ARP 요청의 대상 IPv4는 다음 홉이며 데이터의 목적지 IPv4는 서버다.",
        "주소 해석 요청을 보낸 호스트다."
      ],
      "feedback": [
        "이 필드는 다음 홉의 링크 주소와 관련된다.",
        "현재 링크의 수신자 주소다.",
        "ARP 요청의 대상 IPv4는 다음 홉이며 데이터의 목적지 IPv4는 서버다.",
        "주소 해석 요청을 보낸 호스트다."
      ],
      "misconceptions": [
        "이 필드는 다음 홉의 링크 주소와 관련된다.",
        "현재 링크의 수신자 주소다.",
        "주소 해석 요청을 보낸 호스트다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "layer-pdu",
      "source": {
        "title": "RFC 826",
        "section": "Packet Generation; Packet Reception",
        "url": "https://datatracker.ietf.org/doc/html/rfc826",
        "lessonId": "w01-d01/pm",
        "conceptPath": "data/into-week-01.js#w01-d01/pm"
      }
    },
    "APPLY-W01-w01-d01/pm": {
      "id": "APPLY-W01-w01-d01/pm",
      "skill": "condition-transfer",
      "prompt": "PC .10/24의 게이트웨이 .1, 원격 서버 198.51.100.20. 캐시의 .1 항목이 만료되어 새 해석이 필요하다. 정상 조치는?",
      "choices": [
        ".1의 MAC 해석",
        "서버 IP를 로컬 ARP로 조회",
        "최종 IP를 .1로 변경",
        "만료된 MAC을 무조건 재사용"
      ],
      "correctIndex": 0,
      "answer": ".1의 MAC 해석",
      "explanation": "경로가 같아도 주소 해석이 다시 필요하다. · 근거: RFC 826 · Packet Generation; Packet Reception",
      "explanationKey": 0,
      "distractorReasons": [
        "경로가 같아도 주소 해석이 다시 필요하다.",
        "원격 서버는 직접 연결 다음 홉이 아니다.",
        "ARP 대상과 데이터 목적지를 혼동했다.",
        "유효한 이웃 항목이어야 재사용할 수 있다."
      ],
      "feedback": [
        "경로가 같아도 주소 해석이 다시 필요하다.",
        "원격 서버는 직접 연결 다음 홉이 아니다.",
        "ARP 대상과 데이터 목적지를 혼동했다.",
        "유효한 이웃 항목이어야 재사용할 수 있다."
      ],
      "misconceptions": [
        "원격 서버는 직접 연결 다음 홉이 아니다.",
        "ARP 대상과 데이터 목적지를 혼동했다.",
        "유효한 이웃 항목이어야 재사용할 수 있다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "RFC 826",
        "section": "Packet Generation; Packet Reception",
        "url": "https://datatracker.ietf.org/doc/html/rfc826",
        "lessonId": "w01-d01/pm",
        "conceptPath": "data/into-week-01.js#w01-d01/pm"
      }
    },
    "W01-D02-Q01": {
      "id": "W01-D02-Q01",
      "skill": "encapsulation",
      "prompt": "완전한 Ethernet IPv4 ping 요청을 수집했다. 바깥에서 안쪽으로 헤더를 읽는 순서는?",
      "choices": [
        "Ethernet → TCP → ICMP 메시지",
        "Ethernet → IPv4 → ICMP",
        "IPv4 → Ethernet → ICMP 메시지",
        "Ethernet → IPv4 → UDP 데이터그램"
      ],
      "correctIndex": 1,
      "answer": "Ethernet → IPv4 → ICMP",
      "explanation": "ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜)는 IPv4에 직접 실린다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 1,
      "distractorReasons": [
        "TCP는 이 Echo의 운반 프로토콜이 아니다.",
        "ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜)는 IPv4에 직접 실린다.",
        "링크 프레임이 가장 바깥이다.",
        "UDP는 별도 전송 프로토콜이다."
      ],
      "feedback": [
        "TCP는 이 Echo의 운반 프로토콜이 아니다.",
        "ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜)는 IPv4에 직접 실린다.",
        "링크 프레임이 가장 바깥이다.",
        "UDP는 별도 전송 프로토콜이다."
      ],
      "misconceptions": [
        "TCP는 이 Echo의 운반 프로토콜이 아니다.",
        "링크 프레임이 가장 바깥이다.",
        "UDP는 별도 전송 프로토콜이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "encapsulation",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-d02/am",
        "conceptPath": "data/into-week-01.js#w01-d02/am"
      }
    },
    "W01-D02-AM-Q2": {
      "id": "W01-D02-AM-Q2",
      "skill": "encapsulation",
      "prompt": "Ethernet 프레임에 정상 IPv4 TCP 세그먼트가 들어 있다. 바깥부터 해석할 순서는?",
      "choices": [
        "TCP → IPv4 → Ethernet 프레임",
        "IPv4 → TCP → Ethernet 프레임",
        "Ethernet → TCP → IPv4 패킷",
        "Ethernet → IPv4 → TCP"
      ],
      "correctIndex": 3,
      "answer": "Ethernet → IPv4 → TCP",
      "explanation": "링크 헤더 다음 IP, 그 다음 TCP다. · 근거: RFC 9293 · 3.1; 3.5",
      "explanationKey": 3,
      "distractorReasons": [
        "송신 캡슐화 순서와 혼동했다.",
        "프레임은 가장 바깥이다.",
        "IPv4가 TCP를 운반한다.",
        "링크 헤더 다음 IP, 그 다음 TCP다."
      ],
      "feedback": [
        "송신 캡슐화 순서와 혼동했다.",
        "프레임은 가장 바깥이다.",
        "IPv4가 TCP를 운반한다.",
        "링크 헤더 다음 IP, 그 다음 TCP다."
      ],
      "misconceptions": [
        "송신 캡슐화 순서와 혼동했다.",
        "프레임은 가장 바깥이다.",
        "IPv4가 TCP를 운반한다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "encapsulation",
      "source": {
        "title": "RFC 9293",
        "section": "3.1; 3.5",
        "url": "https://datatracker.ietf.org/doc/html/rfc9293",
        "lessonId": "w01-d02/am",
        "conceptPath": "data/into-week-01.js#w01-d02/am"
      }
    },
    "W01-D02-AM-Q3": {
      "id": "W01-D02-AM-Q3",
      "skill": "encapsulation",
      "prompt": "IPv4 Protocol=17, Fragment Offset=0이며 전송 헤더가 충분히 수집됐다. 다음 헤더는?",
      "choices": [
        "UDP 헤더",
        "TCP 연결 헤더",
        "ICMP 제어 메시지",
        "Ethernet 링크 헤더"
      ],
      "correctIndex": 0,
      "answer": "UDP 헤더",
      "explanation": "번호 17은 UDP(User Datagram Protocol, 사용자 데이터그램 프로토콜)다. · 근거: IANA Protocol Numbers · Assigned Internet Protocol Numbers 1/6/17",
      "explanationKey": 0,
      "distractorReasons": [
        "번호 17은 UDP(User Datagram Protocol, 사용자 데이터그램 프로토콜)다.",
        "TCP의 프로토콜 번호는 6이다.",
        "ICMP 번호는 1이다.",
        "이미 바깥쪽에서 해석했다."
      ],
      "feedback": [
        "번호 17은 UDP(User Datagram Protocol, 사용자 데이터그램 프로토콜)다.",
        "TCP의 프로토콜 번호는 6이다.",
        "ICMP 번호는 1이다.",
        "이미 바깥쪽에서 해석했다."
      ],
      "misconceptions": [
        "TCP의 프로토콜 번호는 6이다.",
        "ICMP 번호는 1이다.",
        "이미 바깥쪽에서 해석했다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "encapsulation",
      "source": {
        "title": "IANA Protocol Numbers",
        "section": "Assigned Internet Protocol Numbers 1/6/17",
        "url": "https://www.iana.org/assignments/protocol-numbers/protocol-numbers.xhtml",
        "lessonId": "w01-d02/am",
        "conceptPath": "data/into-week-01.js#w01-d02/am"
      }
    },
    "W01-D02-AM-Q4": {
      "id": "W01-D02-AM-Q4",
      "skill": "layer-pdu",
      "prompt": "TCP의 전송 계층 프로토콜 데이터 단위(PDU, Protocol Data Unit)는?",
      "choices": [
        "Ethernet 프레임",
        "IPv4 데이터그램",
        "TCP 세그먼트",
        "UDP 데이터그램"
      ],
      "correctIndex": 2,
      "answer": "TCP 세그먼트",
      "explanation": "TCP의 데이터 단위를 세그먼트라 한다. · 근거: RFC 9293 · 3.1; 3.5",
      "explanationKey": 2,
      "distractorReasons": [
        "데이터 링크 계층 단위다.",
        "인터넷 계층 단위다.",
        "TCP의 데이터 단위를 세그먼트라 한다.",
        "UDP의 전송 단위다."
      ],
      "feedback": [
        "데이터 링크 계층 단위다.",
        "인터넷 계층 단위다.",
        "TCP의 데이터 단위를 세그먼트라 한다.",
        "UDP의 전송 단위다."
      ],
      "misconceptions": [
        "데이터 링크 계층 단위다.",
        "인터넷 계층 단위다.",
        "UDP의 전송 단위다."
      ],
      "bloom": "Understand",
      "kind": "concept",
      "competency": "layer-pdu",
      "source": {
        "title": "RFC 9293",
        "section": "3.1; 3.5",
        "url": "https://datatracker.ietf.org/doc/html/rfc9293",
        "lessonId": "w01-d02/am",
        "conceptPath": "data/into-week-01.js#w01-d02/am"
      }
    },
    "W01-D02-AM-Q5": {
      "id": "W01-D02-AM-Q5",
      "skill": "icmp-fields",
      "prompt": "IPv4 Protocol=1, ICMP Echo Request의 전체 메시지가 수집됐다. 직접 확인할 필드는?",
      "choices": [
        "TCP 목적지 포트 번호",
        "UDP 헤더의 길이 값",
        "IPv4 헤더의 단편 오프셋",
        "Type과 Identifier"
      ],
      "correctIndex": 3,
      "answer": "Type과 Identifier",
      "explanation": "Echo는 유형과 식별자 필드를 가진다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 3,
      "distractorReasons": [
        "Echo에는 TCP 헤더가 없다.",
        "Echo는 UDP를 사용하지 않는다.",
        "IPv4 자체에는 존재하지만 Echo 메시지의 필드는 아니다.",
        "Echo는 유형과 식별자 필드를 가진다."
      ],
      "feedback": [
        "Echo에는 TCP 헤더가 없다.",
        "Echo는 UDP를 사용하지 않는다.",
        "IPv4 자체에는 존재하지만 Echo 메시지의 필드는 아니다.",
        "Echo는 유형과 식별자 필드를 가진다."
      ],
      "misconceptions": [
        "Echo에는 TCP 헤더가 없다.",
        "Echo는 UDP를 사용하지 않는다.",
        "IPv4 자체에는 존재하지만 Echo 메시지의 필드는 아니다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "icmp-fields",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-d02/am",
        "conceptPath": "data/into-week-01.js#w01-d02/am"
      }
    },
    "W01-D02-AM-Q6": {
      "id": "W01-D02-AM-Q6",
      "skill": "encapsulation",
      "prompt": "태그 없는 Ethernet II의 EtherType은 0x0800이다. 바로 내부의 프로토콜은?",
      "choices": [
        "ARP 주소 해석 메시지",
        "IPv4 패킷",
        "TCP 전송 세그먼트",
        "IPv6 인터넷 패킷"
      ],
      "correctIndex": 1,
      "answer": "IPv4 패킷",
      "explanation": "0x0800은 IPv4로 등록됐다. · 근거: IANA IEEE 802 Numbers · Ether Types 0800",
      "explanationKey": 1,
      "distractorReasons": [
        "일반 ARP의 EtherType은 0x0806이다.",
        "0x0800은 IPv4로 등록됐다.",
        "IPv4 내부에서 프로토콜 번호로 구분한다.",
        "IPv6의 EtherType은 0x86DD이다."
      ],
      "feedback": [
        "일반 ARP의 EtherType은 0x0806이다.",
        "0x0800은 IPv4로 등록됐다.",
        "IPv4 내부에서 프로토콜 번호로 구분한다.",
        "IPv6의 EtherType은 0x86DD이다."
      ],
      "misconceptions": [
        "일반 ARP의 EtherType은 0x0806이다.",
        "IPv4 내부에서 프로토콜 번호로 구분한다.",
        "IPv6의 EtherType은 0x86DD이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "encapsulation",
      "source": {
        "title": "IANA IEEE 802 Numbers",
        "section": "Ether Types 0800",
        "url": "https://www.iana.org/assignments/ieee-802-numbers/ieee-802-numbers.xhtml",
        "lessonId": "w01-d02/am",
        "conceptPath": "data/into-week-01.js#w01-d02/am"
      }
    },
    "W01-D02-AM-Q7": {
      "id": "W01-D02-AM-Q7",
      "skill": "capture-evidence",
      "prompt": "IPv4 IHL(Internet Header Length, 인터넷 헤더 길이)=6이다. IPv4 시작점부터 데이터가 시작하는 위치는?",
      "choices": [
        "20바이트 뒤(기본 길이)",
        "6바이트 뒤(필드 숫자 그대로)",
        "24바이트 뒤",
        "40바이트 뒤(고정 길이 가정)"
      ],
      "correctIndex": 2,
      "answer": "24바이트 뒤",
      "explanation": "IHL은 4바이트 단위라 6×4다. · 근거: RFC 791 · 2.3; 3.1",
      "explanationKey": 2,
      "distractorReasons": [
        "IHL=5일 때다.",
        "IHL을 바이트 값으로 오해했다.",
        "IHL은 4바이트 단위라 6×4다.",
        "IPv4 헤더는 가변 길이다."
      ],
      "feedback": [
        "IHL=5일 때다.",
        "IHL을 바이트 값으로 오해했다.",
        "IHL은 4바이트 단위라 6×4다.",
        "IPv4 헤더는 가변 길이다."
      ],
      "misconceptions": [
        "IHL=5일 때다.",
        "IHL을 바이트 값으로 오해했다.",
        "IPv4 헤더는 가변 길이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "RFC 791",
        "section": "2.3; 3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc791",
        "lessonId": "w01-d02/am",
        "conceptPath": "data/into-week-01.js#w01-d02/am"
      }
    },
    "APPLY-W01-w01-d02/am": {
      "id": "APPLY-W01-w01-d02/am",
      "skill": "condition-transfer",
      "prompt": "IPv4 Protocol=6이지만 Fragment Offset=185인 후속 단편만 수집했다. 원래 TCP 목적지 포트를 직접 판독할 수 있는가?",
      "choices": [
        "직접 판독 불가",
        "Protocol=6이므로 바로 읽는다",
        "단편 오프셋을 포트로 읽는다",
        "EtherType에서 TCP 포트를 읽는다"
      ],
      "correctIndex": 0,
      "answer": "직접 판독 불가",
      "explanation": "후속 단편은 원래 TCP 헤더의 시작이 아니다. · 근거: RFC 791 · 2.3; 3.1",
      "explanationKey": 0,
      "distractorReasons": [
        "후속 단편은 원래 TCP 헤더의 시작이 아니다.",
        "번호만으로 헤더 시작을 보장하지 않는다.",
        "오프셋은 원래 데이터의 위치다.",
        "EtherType은 내부 프로토콜 유형이다."
      ],
      "feedback": [
        "후속 단편은 원래 TCP 헤더의 시작이 아니다.",
        "번호만으로 헤더 시작을 보장하지 않는다.",
        "오프셋은 원래 데이터의 위치다.",
        "EtherType은 내부 프로토콜 유형이다."
      ],
      "misconceptions": [
        "번호만으로 헤더 시작을 보장하지 않는다.",
        "오프셋은 원래 데이터의 위치다.",
        "EtherType은 내부 프로토콜 유형이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "RFC 791",
        "section": "2.3; 3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc791",
        "lessonId": "w01-d02/am",
        "conceptPath": "data/into-week-01.js#w01-d02/am"
      }
    },
    "W01-D02-Q02": {
      "id": "W01-D02-Q02",
      "skill": "next-hop-mac",
      "prompt": "원격 서버행 IPv4 패킷을 PC에서 보낸다. 기본 경로와 게이트웨이 ARP 해석이 완료됐다. 첫 데이터 프레임 목적지 MAC/IPv4 목적지는?",
      "choices": [
        "서버 MAC / 게이트웨이 IP",
        "게이트웨이 MAC / 서버 IP",
        "게이트웨이 MAC / 게이트웨이 IP",
        "PC의 송신 MAC / 최종 서버 IP"
      ],
      "correctIndex": 1,
      "answer": "게이트웨이 MAC / 서버 IP",
      "explanation": "링크 수신자와 최종 네트워크 목적지는 별개다. · 근거: RFC 826 · Packet Generation; Packet Reception",
      "explanationKey": 1,
      "distractorReasons": [
        "직접 연결과 라우터 자체 통신을 섞었다.",
        "링크 수신자와 최종 네트워크 목적지는 별개다.",
        "게이트웨이 자체가 IP 목적지일 때 해당한다.",
        "출발지와 목적지를 혼동했다."
      ],
      "feedback": [
        "직접 연결과 라우터 자체 통신을 섞었다.",
        "링크 수신자와 최종 네트워크 목적지는 별개다.",
        "게이트웨이 자체가 IP 목적지일 때 해당한다.",
        "출발지와 목적지를 혼동했다."
      ],
      "misconceptions": [
        "직접 연결과 라우터 자체 통신을 섞었다.",
        "게이트웨이 자체가 IP 목적지일 때 해당한다.",
        "출발지와 목적지를 혼동했다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "next-hop-mac",
      "source": {
        "title": "RFC 826",
        "section": "Packet Generation; Packet Reception",
        "url": "https://datatracker.ietf.org/doc/html/rfc826",
        "lessonId": "w01-d02/pm",
        "conceptPath": "data/into-week-01.js#w01-d02/pm"
      }
    },
    "W01-D02-PM-Q2": {
      "id": "W01-D02-PM-Q2",
      "skill": "ttl",
      "prompt": "라우터 입구 TTL(Time To Live, 패킷 생존 한도)=9인 통과 IPv4를 즉시 전달하며 정확히 1 감소시킨다. 출구 TTL은?",
      "choices": [
        "9 (감소하지 않음)",
        "7 (두 홉 통과)",
        "0 (즉시 소진)",
        "8"
      ],
      "correctIndex": 3,
      "answer": "8",
      "explanation": "9에서 1을 뺀다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1",
      "explanationKey": 3,
      "distractorReasons": [
        "순수 L2 스위칭과 혼동했다.",
        "문제는 라우터 한 번의 전달이다.",
        "감소 후 TTL이 양수다.",
        "9에서 1을 뺀다."
      ],
      "feedback": [
        "순수 L2 스위칭과 혼동했다.",
        "문제는 라우터 한 번의 전달이다.",
        "감소 후 TTL이 양수다.",
        "9에서 1을 뺀다."
      ],
      "misconceptions": [
        "순수 L2 스위칭과 혼동했다.",
        "문제는 라우터 한 번의 전달이다.",
        "감소 후 TTL이 양수다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "ttl",
      "source": {
        "title": "RFC 1812",
        "section": "5.2.4.3; 5.3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1812",
        "lessonId": "w01-d02/pm",
        "conceptPath": "data/into-week-01.js#w01-d02/pm"
      }
    },
    "W01-D02-PM-Q3": {
      "id": "W01-D02-PM-Q3",
      "skill": "next-hop-mac",
      "prompt": "R1 출구 링크에 서버가 직접 연결돼 있고 주소 해석이 완료됐다. 서버행 데이터 프레임의 Ethernet 목적지는?",
      "choices": [
        "서버 MAC",
        "PC의 원래 출발지 MAC",
        "R1의 왼쪽 수신 MAC",
        "R1 오른쪽 출발지 MAC"
      ],
      "correctIndex": 0,
      "answer": "서버 MAC",
      "explanation": "출구 링크의 직접 연결 다음 홉이다. · 근거: RFC 826 · Packet Generation; Packet Reception",
      "explanationKey": 0,
      "distractorReasons": [
        "출구 링크의 직접 연결 다음 홉이다.",
        "첫 링크의 송신자 주소다.",
        "입구 링크의 목적지였다.",
        "출구 프레임의 송신자다."
      ],
      "feedback": [
        "출구 링크의 직접 연결 다음 홉이다.",
        "첫 링크의 송신자 주소다.",
        "입구 링크의 목적지였다.",
        "출구 프레임의 송신자다."
      ],
      "misconceptions": [
        "첫 링크의 송신자 주소다.",
        "입구 링크의 목적지였다.",
        "출구 프레임의 송신자다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "next-hop-mac",
      "source": {
        "title": "RFC 826",
        "section": "Packet Generation; Packet Reception",
        "url": "https://datatracker.ietf.org/doc/html/rfc826",
        "lessonId": "w01-d02/pm",
        "conceptPath": "data/into-week-01.js#w01-d02/pm"
      }
    },
    "W01-D02-PM-Q4": {
      "id": "W01-D02-PM-Q4",
      "skill": "encapsulation",
      "prompt": "순수 Layer 2 스위치 하나만 경로에 추가했다. 같은 IPv4 패킷의 TTL은 일반 스위칭 통과로 어떻게 되는가?",
      "choices": [
        "최소 1만큼 감소",
        "기본값 64로 초기화",
        "그대로 유지",
        "복제 포트 수만큼 감소"
      ],
      "correctIndex": 2,
      "answer": "그대로 유지",
      "explanation": "L2 전달은 IPv4 라우팅이 아니다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1",
      "explanationKey": 2,
      "distractorReasons": [
        "라우터의 IP 전달 동작이다.",
        "새 패킷 생성과 혼동했다.",
        "L2 전달은 IPv4 라우팅이 아니다.",
        "출력 포트 수는 TTL 기준이 아니다."
      ],
      "feedback": [
        "라우터의 IP 전달 동작이다.",
        "새 패킷 생성과 혼동했다.",
        "L2 전달은 IPv4 라우팅이 아니다.",
        "출력 포트 수는 TTL 기준이 아니다."
      ],
      "misconceptions": [
        "라우터의 IP 전달 동작이다.",
        "새 패킷 생성과 혼동했다.",
        "출력 포트 수는 TTL 기준이 아니다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "encapsulation",
      "source": {
        "title": "RFC 1812",
        "section": "5.2.4.3; 5.3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1812",
        "lessonId": "w01-d02/pm",
        "conceptPath": "data/into-week-01.js#w01-d02/pm"
      }
    },
    "W01-D02-PM-Q5": {
      "id": "W01-D02-PM-Q5",
      "skill": "capture-evidence",
      "prompt": "두 링크에서 Echo 요청을 수집했다. 같은 요청인지 판별할 때 비교할 정보는?",
      "choices": [
        "두 캡처 파일의 이름과 크기",
        "두 프레임의 목적지 MAC만",
        "입구와 출구 TTL의 동일성",
        "IP 방향·id·seq·시각"
      ],
      "correctIndex": 3,
      "answer": "IP 방향·id·seq·시각",
      "explanation": "링크 주소 변경과 별개로 요청을 대응시킨다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 3,
      "distractorReasons": [
        "패킷 동일성을 입증하지 않는다.",
        "라우팅 경계에서 변경된다.",
        "라우터 통과 후에는 감소할 수 있다.",
        "링크 주소 변경과 별개로 요청을 대응시킨다."
      ],
      "feedback": [
        "패킷 동일성을 입증하지 않는다.",
        "라우팅 경계에서 변경된다.",
        "라우터 통과 후에는 감소할 수 있다.",
        "링크 주소 변경과 별개로 요청을 대응시킨다."
      ],
      "misconceptions": [
        "패킷 동일성을 입증하지 않는다.",
        "라우팅 경계에서 변경된다.",
        "라우터 통과 후에는 감소할 수 있다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-d02/pm",
        "conceptPath": "data/into-week-01.js#w01-d02/pm"
      }
    },
    "W01-D02-PM-Q6": {
      "id": "W01-D02-PM-Q6",
      "skill": "icmp-fields",
      "prompt": "라우터 출구의 IPv4 Protocol=1이다. 이 숫자의 의미는?",
      "choices": [
        "Echo Reply 유형 번호가 1",
        "ICMP를 운반한다",
        "TCP 목적지 포트 번호 1",
        "한 번 라우팅됐다는 홉 수"
      ],
      "correctIndex": 1,
      "answer": "ICMP를 운반한다",
      "explanation": "IPv4 내부 프로토콜 번호다. · 근거: IANA Protocol Numbers · Assigned Internet Protocol Numbers 1/6/17",
      "explanationKey": 1,
      "distractorReasons": [
        "ICMP Type은 별도 필드다.",
        "IPv4 내부 프로토콜 번호다.",
        "TCP 내부의 필드가 아니다.",
        "TTL과 프로토콜 번호를 혼동했다."
      ],
      "feedback": [
        "ICMP Type은 별도 필드다.",
        "IPv4 내부 프로토콜 번호다.",
        "TCP 내부의 필드가 아니다.",
        "TTL과 프로토콜 번호를 혼동했다."
      ],
      "misconceptions": [
        "ICMP Type은 별도 필드다.",
        "TCP 내부의 필드가 아니다.",
        "TTL과 프로토콜 번호를 혼동했다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "icmp-fields",
      "source": {
        "title": "IANA Protocol Numbers",
        "section": "Assigned Internet Protocol Numbers 1/6/17",
        "url": "https://www.iana.org/assignments/protocol-numbers/protocol-numbers.xhtml",
        "lessonId": "w01-d02/pm",
        "conceptPath": "data/into-week-01.js#w01-d02/pm"
      }
    },
    "W01-D02-PM-Q7": {
      "id": "W01-D02-PM-Q7",
      "skill": "next-hop-mac",
      "prompt": "NAT(Network Address Translation, 네트워크 주소 변환) 없는 정상 IPv4 전달에서 최종 서버 IP는?",
      "choices": [
        "출구 인터페이스 IP로 대체",
        "다음 홉 MAC 주소로 대체",
        "입구·출구에서 동일",
        "패킷에서 목적지 주소 삭제"
      ],
      "correctIndex": 2,
      "answer": "입구·출구에서 동일",
      "explanation": "새 링크 헤더와 달리 목적지 IP는 유지된다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1",
      "explanationKey": 2,
      "distractorReasons": [
        "라우터의 로컬 주소는 전달 목적지가 아니다.",
        "계층이 다른 필드다.",
        "새 링크 헤더와 달리 목적지 IP는 유지된다.",
        "IP 목적지는 전달에 필요하다."
      ],
      "feedback": [
        "라우터의 로컬 주소는 전달 목적지가 아니다.",
        "계층이 다른 필드다.",
        "새 링크 헤더와 달리 목적지 IP는 유지된다.",
        "IP 목적지는 전달에 필요하다."
      ],
      "misconceptions": [
        "라우터의 로컬 주소는 전달 목적지가 아니다.",
        "계층이 다른 필드다.",
        "IP 목적지는 전달에 필요하다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "next-hop-mac",
      "source": {
        "title": "RFC 1812",
        "section": "5.2.4.3; 5.3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1812",
        "lessonId": "w01-d02/pm",
        "conceptPath": "data/into-week-01.js#w01-d02/pm"
      }
    },
    "APPLY-W01-w01-d02/pm": {
      "id": "APPLY-W01-w01-d02/pm",
      "skill": "condition-transfer",
      "prompt": "입구 TTL=1인 유니캐스트 IPv4 패킷의 목적지는 R1 자신이 아닌 원격 서버다. 정상 전달 결과는?",
      "choices": [
        "통과하지 못한다",
        "TTL 1을 유지해 출구 전송",
        "출구에서 TTL 64로 재설정",
        "MAC만 바꾸어 서버까지 전송"
      ],
      "correctIndex": 0,
      "answer": "통과하지 못한다",
      "explanation": "최소 1 감소시키면 TTL이 소진된다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1",
      "explanationKey": 0,
      "distractorReasons": [
        "최소 1 감소시키면 TTL이 소진된다.",
        "라우팅 시 감소가 필수다.",
        "통과 패킷에 초기 TTL을 새로 주지 않는다.",
        "TTL 소진을 무시했다."
      ],
      "feedback": [
        "최소 1 감소시키면 TTL이 소진된다.",
        "라우팅 시 감소가 필수다.",
        "통과 패킷에 초기 TTL을 새로 주지 않는다.",
        "TTL 소진을 무시했다."
      ],
      "misconceptions": [
        "라우팅 시 감소가 필수다.",
        "통과 패킷에 초기 TTL을 새로 주지 않는다.",
        "TTL 소진을 무시했다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "RFC 1812",
        "section": "5.2.4.3; 5.3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1812",
        "lessonId": "w01-d02/pm",
        "conceptPath": "data/into-week-01.js#w01-d02/pm"
      }
    },
    "W01-D03-Q01": {
      "id": "W01-D03-Q01",
      "skill": "delivery-scope",
      "prompt": "VLAN(Virtual Local Area Network, 가상 근거리 통신망) 10의 Ethernet 목적지 주소가 ff:ff:ff:ff:ff:ff다. 관측 포트가 하나여도 주소 유형은?",
      "choices": [
        "미학습 개별 유니캐스트",
        "브로드캐스트",
        "IPv4 멀티캐스트 그룹",
        "학습된 개별 유니캐스트"
      ],
      "correctIndex": 1,
      "answer": "브로드캐스트",
      "explanation": "목적지 주소의 전체 비트가 1이다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 1,
      "distractorReasons": [
        "개별 주소 조회 실패가 조건이다.",
        "목적지 주소의 전체 비트가 1이다.",
        "그룹 IP 목적지와 Ethernet 주소를 구별한다.",
        "개별 목적지 MAC이 필요하다."
      ],
      "feedback": [
        "개별 주소 조회 실패가 조건이다.",
        "목적지 주소의 전체 비트가 1이다.",
        "그룹 IP 목적지와 Ethernet 주소를 구별한다.",
        "개별 목적지 MAC이 필요하다."
      ],
      "misconceptions": [
        "개별 주소 조회 실패가 조건이다.",
        "그룹 IP 목적지와 Ethernet 주소를 구별한다.",
        "개별 목적지 MAC이 필요하다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "delivery-scope",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d03/am",
        "conceptPath": "data/into-week-01.js#w01-d03/am"
      }
    },
    "W01-D03-AM-Q2": {
      "id": "W01-D03-AM-Q2",
      "skill": "delivery-scope",
      "prompt": "A가 개별 MAC을 목적지로 보냈다. B 항목이 미학습이라 여러 적격 포트에 복제됐다. 주소 유형은?",
      "choices": [
        "Ethernet 브로드캐스트",
        "IP 멀티캐스트 그룹 전달",
        "라우터 간 경로 전달",
        "유니캐스트"
      ],
      "correctIndex": 3,
      "answer": "유니캐스트",
      "explanation": "복제 여부와 관계없이 개별 주소다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 3,
      "distractorReasons": [
        "목적지 전체 1 주소여야 한다.",
        "그룹 목적지 주소가 필요하다.",
        "L2 복제와 라우팅은 다르다.",
        "복제 여부와 관계없이 개별 주소다."
      ],
      "feedback": [
        "목적지 전체 1 주소여야 한다.",
        "그룹 목적지 주소가 필요하다.",
        "L2 복제와 라우팅은 다르다.",
        "복제 여부와 관계없이 개별 주소다."
      ],
      "misconceptions": [
        "목적지 전체 1 주소여야 한다.",
        "그룹 목적지 주소가 필요하다.",
        "L2 복제와 라우팅은 다르다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "delivery-scope",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d03/am",
        "conceptPath": "data/into-week-01.js#w01-d03/am"
      }
    },
    "W01-D03-AM-Q3": {
      "id": "W01-D03-AM-Q3",
      "skill": "delivery-scope",
      "prompt": "A·B·C는 VLAN 10, D는 VLAN 20이다. A의 Ethernet 브로드캐스트를 정상 L2 스위치가 복제한다. 범위는?",
      "choices": [
        "VLAN 10 적격 포트",
        "VLAN 20의 D 포트까지",
        "기본 게이트웨이 포트 하나만",
        "라우터 너머의 원격 링크까지"
      ],
      "correctIndex": 0,
      "answer": "VLAN 10 적격 포트",
      "explanation": "수신 포트 제외 같은 VLAN에 전달한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 0,
      "distractorReasons": [
        "수신 포트 제외 같은 VLAN에 전달한다.",
        "VLAN 경계를 일반 L2로 넘지 않는다.",
        "개별 목적지 조회가 아니다.",
        "라우터는 Ethernet 브로드캐스트를 단순 중계하지 않는다."
      ],
      "feedback": [
        "수신 포트 제외 같은 VLAN에 전달한다.",
        "VLAN 경계를 일반 L2로 넘지 않는다.",
        "개별 목적지 조회가 아니다.",
        "라우터는 Ethernet 브로드캐스트를 단순 중계하지 않는다."
      ],
      "misconceptions": [
        "VLAN 경계를 일반 L2로 넘지 않는다.",
        "개별 목적지 조회가 아니다.",
        "라우터는 Ethernet 브로드캐스트를 단순 중계하지 않는다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "delivery-scope",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d03/am",
        "conceptPath": "data/into-week-01.js#w01-d03/am"
      }
    },
    "W01-D03-AM-Q4": {
      "id": "W01-D03-AM-Q4",
      "skill": "delivery-scope",
      "prompt": "직접 연결된 B의 IPv4 주소는 알지만 MAC 캐시가 없다. 일반 Ethernet ARP 요청의 전달 범위는?",
      "choices": [
        "가입된 멀티캐스트 그룹의 포트만",
        "원격망을 포함한 모든 라우팅 링크",
        "현재 링크의 브로드캐스트 영역",
        "B의 이미 학습된 MAC에 대응하는 포트만"
      ],
      "correctIndex": 2,
      "answer": "현재 링크의 브로드캐스트 영역",
      "explanation": "해석 대상은 로컬 링크에 있다. · 근거: RFC 826 · Packet Generation; Packet Reception",
      "explanationKey": 2,
      "distractorReasons": [
        "일반 ARP 요청은 그룹 주소가 아니다.",
        "ARP는 라우팅되는 IP 패킷이 아니다.",
        "해석 대상은 로컬 링크에 있다.",
        "주소를 아직 모르므로 일반 요청은 브로드캐스트한다."
      ],
      "feedback": [
        "일반 ARP 요청은 그룹 주소가 아니다.",
        "ARP는 라우팅되는 IP 패킷이 아니다.",
        "해석 대상은 로컬 링크에 있다.",
        "주소를 아직 모르므로 일반 요청은 브로드캐스트한다."
      ],
      "misconceptions": [
        "일반 ARP 요청은 그룹 주소가 아니다.",
        "ARP는 라우팅되는 IP 패킷이 아니다.",
        "주소를 아직 모르므로 일반 요청은 브로드캐스트한다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "delivery-scope",
      "source": {
        "title": "RFC 826",
        "section": "Packet Generation; Packet Reception",
        "url": "https://datatracker.ietf.org/doc/html/rfc826",
        "lessonId": "w01-d03/am",
        "conceptPath": "data/into-week-01.js#w01-d03/am"
      }
    },
    "W01-D03-AM-Q5": {
      "id": "W01-D03-AM-Q5",
      "skill": "delivery-scope",
      "prompt": "A가 일반 ARP 요청을 브로드캐스트했고 B가 자신의 주소로 응답한다. B의 정상 ARP Reply 목적지는?",
      "choices": [
        "B 자신의 인터페이스 MAC",
        "가입된 IP 멀티캐스트 그룹",
        "다른 VLAN의 브로드캐스트 주소",
        "A의 개별 MAC"
      ],
      "correctIndex": 3,
      "answer": "A의 개별 MAC",
      "explanation": "요청자의 송신 MAC으로 응답한다. · 근거: RFC 826 · Packet Generation; Packet Reception",
      "explanationKey": 3,
      "distractorReasons": [
        "응답 프레임 출발지다.",
        "일반 ARP 응답과 무관하다.",
        "로컬 요청자에게 보내야 한다.",
        "요청자의 송신 MAC으로 응답한다."
      ],
      "feedback": [
        "응답 프레임 출발지다.",
        "일반 ARP 응답과 무관하다.",
        "로컬 요청자에게 보내야 한다.",
        "요청자의 송신 MAC으로 응답한다."
      ],
      "misconceptions": [
        "응답 프레임 출발지다.",
        "일반 ARP 응답과 무관하다.",
        "로컬 요청자에게 보내야 한다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "delivery-scope",
      "source": {
        "title": "RFC 826",
        "section": "Packet Generation; Packet Reception",
        "url": "https://datatracker.ietf.org/doc/html/rfc826",
        "lessonId": "w01-d03/am",
        "conceptPath": "data/into-week-01.js#w01-d03/am"
      }
    },
    "W01-D03-AM-Q6": {
      "id": "W01-D03-AM-Q6",
      "skill": "delivery-scope",
      "prompt": "IPv4 호스트가 멀티캐스트 그룹 수신 상태를 알리는 프로토콜은?",
      "choices": [
        "TCP 연결 제어 프로토콜",
        "IGMP",
        "ARP 주소 결정 프로토콜",
        "ICMP Echo 요청 메시지"
      ],
      "correctIndex": 1,
      "answer": "IGMP",
      "explanation": "Internet Group Management Protocol, 인터넷 그룹 관리 프로토콜이다. · 근거: RFC 1112 · 3; 6.4",
      "explanationKey": 1,
      "distractorReasons": [
        "전송 연결을 관리한다.",
        "Internet Group Management Protocol, 인터넷 그룹 관리 프로토콜이다.",
        "IPv4와 링크 주소를 대응한다.",
        "도달성 시험에 쓰이며 가입 보고가 아니다."
      ],
      "feedback": [
        "전송 연결을 관리한다.",
        "Internet Group Management Protocol, 인터넷 그룹 관리 프로토콜이다.",
        "IPv4와 링크 주소를 대응한다.",
        "도달성 시험에 쓰이며 가입 보고가 아니다."
      ],
      "misconceptions": [
        "전송 연결을 관리한다.",
        "IPv4와 링크 주소를 대응한다.",
        "도달성 시험에 쓰이며 가입 보고가 아니다."
      ],
      "bloom": "Understand",
      "kind": "concept",
      "competency": "delivery-scope",
      "source": {
        "title": "RFC 1112",
        "section": "3; 6.4",
        "url": "https://datatracker.ietf.org/doc/html/rfc1112",
        "lessonId": "w01-d03/am",
        "conceptPath": "data/into-week-01.js#w01-d03/am"
      }
    },
    "W01-D03-AM-Q7": {
      "id": "W01-D03-AM-Q7",
      "skill": "delivery-scope",
      "prompt": "A의 VLAN 10과 D의 VLAN 20은 분리되어 있다. 별도 미러링이나 브리지 확장이 없다. VLAN 10의 브로드캐스트가 D에 전달되는가?",
      "choices": [
        "목적지 MAC이 같으면 전달한다",
        "동일 스위치면 자동 전달한다",
        "일반 L2 전달로는 아니다",
        "기본 경로가 있으면 복제한다"
      ],
      "correctIndex": 2,
      "answer": "일반 L2 전달로는 아니다",
      "explanation": "VLAN은 논리적 전달 영역을 분리한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 2,
      "distractorReasons": [
        "브로드캐스트 주소는 VLAN 경계를 없애지 않는다.",
        "물리 장비 공유와 논리 영역은 별개다.",
        "VLAN은 논리적 전달 영역을 분리한다.",
        "IP 경로는 Ethernet 브로드캐스트 중계가 아니다."
      ],
      "feedback": [
        "브로드캐스트 주소는 VLAN 경계를 없애지 않는다.",
        "물리 장비 공유와 논리 영역은 별개다.",
        "VLAN은 논리적 전달 영역을 분리한다.",
        "IP 경로는 Ethernet 브로드캐스트 중계가 아니다."
      ],
      "misconceptions": [
        "브로드캐스트 주소는 VLAN 경계를 없애지 않는다.",
        "물리 장비 공유와 논리 영역은 별개다.",
        "IP 경로는 Ethernet 브로드캐스트 중계가 아니다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "delivery-scope",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d03/am",
        "conceptPath": "data/into-week-01.js#w01-d03/am"
      }
    },
    "APPLY-W01-w01-d03/am": {
      "id": "APPLY-W01-w01-d03/am",
      "skill": "condition-transfer",
      "prompt": "VLAN 10의 IPv4 일반 멀티캐스트 그룹에 B만 가입했다. 스누핑이 비활성인 경우 B 포트만 보낸다고 단정할 수 있는가?",
      "choices": [
        "단정할 수 없다",
        "B 포트로만 항상 전달한다",
        "반드시 VLAN 20까지 전달한다",
        "개별 유니캐스트로 주소가 변경된다"
      ],
      "correctIndex": 0,
      "answer": "단정할 수 없다",
      "explanation": "그룹 주소와 실제 전달 상태를 구분한다. · 근거: RFC 4541 · 2.1.2",
      "explanationKey": 0,
      "distractorReasons": [
        "그룹 주소와 실제 전달 상태를 구분한다.",
        "스누핑 및 라우터 포트 상태가 필요하다.",
        "VLAN 경계는 유지된다.",
        "복제 과정은 주소 유형을 바꾸지 않는다."
      ],
      "feedback": [
        "그룹 주소와 실제 전달 상태를 구분한다.",
        "스누핑 및 라우터 포트 상태가 필요하다.",
        "VLAN 경계는 유지된다.",
        "복제 과정은 주소 유형을 바꾸지 않는다."
      ],
      "misconceptions": [
        "스누핑 및 라우터 포트 상태가 필요하다.",
        "VLAN 경계는 유지된다.",
        "복제 과정은 주소 유형을 바꾸지 않는다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "RFC 4541",
        "section": "2.1.2",
        "url": "https://datatracker.ietf.org/doc/html/rfc4541",
        "lessonId": "w01-d03/am",
        "conceptPath": "data/into-week-01.js#w01-d03/am"
      }
    },
    "W01-D03-Q02": {
      "id": "W01-D03-Q02",
      "skill": "delivery-scope",
      "prompt": "IPv4 호스트들이 특정 그룹 주소 239.10.8.2로 송신된 데이터를 받으려 한다. 주소 유형은?",
      "choices": [
        "IPv4 제한 브로드캐스트",
        "멀티캐스트",
        "개별 IPv4 유니캐스트",
        "호스트 내부 루프백"
      ],
      "correctIndex": 1,
      "answer": "멀티캐스트",
      "explanation": "224.0.0.0–239.255.255.255는 IPv4 그룹 범위다. · 근거: RFC 1112 · 3; 6.4",
      "explanationKey": 1,
      "distractorReasons": [
        "255.255.255.255와 구별한다.",
        "224.0.0.0–239.255.255.255는 IPv4 그룹 범위다.",
        "그룹 주소를 개별 주소로 보지 않는다.",
        "127.0.0.0/8과 다른 범위다."
      ],
      "feedback": [
        "255.255.255.255와 구별한다.",
        "224.0.0.0–239.255.255.255는 IPv4 그룹 범위다.",
        "그룹 주소를 개별 주소로 보지 않는다.",
        "127.0.0.0/8과 다른 범위다."
      ],
      "misconceptions": [
        "255.255.255.255와 구별한다.",
        "그룹 주소를 개별 주소로 보지 않는다.",
        "127.0.0.0/8과 다른 범위다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "delivery-scope",
      "source": {
        "title": "RFC 1112",
        "section": "3; 6.4",
        "url": "https://datatracker.ietf.org/doc/html/rfc1112",
        "lessonId": "w01-d03/pm",
        "conceptPath": "data/into-week-01.js#w01-d03/pm"
      }
    },
    "W01-D03-PM-Q2": {
      "id": "W01-D03-PM-Q2",
      "skill": "delivery-scope",
      "prompt": "B의 개별 MAC이 테이블에 없고 VLAN 10의 B·C 포트에서 A→B가 관측된다. 직접적인 설명은?",
      "choices": [
        "Ethernet 브로드캐스트 주소로 송신",
        "멀티캐스트 그룹 가입 정보가 반영",
        "라우터의 IPv4 TTL 소진 처리",
        "미학습 유니캐스트 복제"
      ],
      "correctIndex": 3,
      "answer": "미학습 유니캐스트 복제",
      "explanation": "목적지 조회 실패로 적격 포트에 복제한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 3,
      "distractorReasons": [
        "목적지는 개별 MAC이다.",
        "그룹 목적지 조건이 없다.",
        "L2 포트 복제와 무관하다.",
        "목적지 조회 실패로 적격 포트에 복제한다."
      ],
      "feedback": [
        "목적지는 개별 MAC이다.",
        "그룹 목적지 조건이 없다.",
        "L2 포트 복제와 무관하다.",
        "목적지 조회 실패로 적격 포트에 복제한다."
      ],
      "misconceptions": [
        "목적지는 개별 MAC이다.",
        "그룹 목적지 조건이 없다.",
        "L2 포트 복제와 무관하다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "delivery-scope",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d03/pm",
        "conceptPath": "data/into-week-01.js#w01-d03/pm"
      }
    },
    "W01-D03-PM-Q3": {
      "id": "W01-D03-PM-Q3",
      "skill": "delivery-scope",
      "prompt": "프레임이 여러 포트에서 보인다. 브로드캐스트인지 개별 유니캐스트인지 분류하는 필드는?",
      "choices": [
        "Ethernet 목적지 MAC",
        "Ethernet 출발지 MAC 주소",
        "IPv4 TTL의 감소 횟수",
        "TCP 서비스 목적지 포트"
      ],
      "correctIndex": 0,
      "answer": "Ethernet 목적지 MAC",
      "explanation": "주소 유형 자체를 읽는다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 0,
      "distractorReasons": [
        "주소 유형 자체를 읽는다.",
        "송신자 학습에 쓰인다.",
        "라우터 홉과 관련된다.",
        "전송 종단의 식별자다."
      ],
      "feedback": [
        "주소 유형 자체를 읽는다.",
        "송신자 학습에 쓰인다.",
        "라우터 홉과 관련된다.",
        "전송 종단의 식별자다."
      ],
      "misconceptions": [
        "송신자 학습에 쓰인다.",
        "라우터 홉과 관련된다.",
        "전송 종단의 식별자다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "delivery-scope",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d03/pm",
        "conceptPath": "data/into-week-01.js#w01-d03/pm"
      }
    },
    "W01-D03-PM-Q4": {
      "id": "W01-D03-PM-Q4",
      "skill": "device-role",
      "prompt": "스위치가 VLAN 10 포트 2에서 B의 응답을 수신했다. 동적 학습이 켜져 있다. 갱신할 정보는?",
      "choices": [
        "A 목적지 MAC·VLAN 10·포트 2",
        "B IPv4 주소·TCP 목적지 포트",
        "B MAC·VLAN 10·포트 2",
        "라우터 기본 경로와 IPv4 다음 홉"
      ],
      "correctIndex": 2,
      "answer": "B MAC·VLAN 10·포트 2",
      "explanation": "수신 프레임의 출발지와 수신 포트를 학습한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 2,
      "distractorReasons": [
        "목적지 MAC을 수신 포트에 학습하지 않는다.",
        "L2 테이블의 키가 아니다.",
        "수신 프레임의 출발지와 수신 포트를 학습한다.",
        "IP 경로표의 정보다."
      ],
      "feedback": [
        "목적지 MAC을 수신 포트에 학습하지 않는다.",
        "L2 테이블의 키가 아니다.",
        "수신 프레임의 출발지와 수신 포트를 학습한다.",
        "IP 경로표의 정보다."
      ],
      "misconceptions": [
        "목적지 MAC을 수신 포트에 학습하지 않는다.",
        "L2 테이블의 키가 아니다.",
        "IP 경로표의 정보다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "device-role",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d03/pm",
        "conceptPath": "data/into-week-01.js#w01-d03/pm"
      }
    },
    "W01-D03-PM-Q5": {
      "id": "W01-D03-PM-Q5",
      "skill": "capture-evidence",
      "prompt": "첫 A→B 프레임은 C에도 보였으나 다음 프레임은 B에만 보인다. 정상 학습 가설을 확인할 자료는?",
      "choices": [
        "TCP 포트 번호의 변화 기록만",
        "두 프레임의 총 길이 비교만",
        "게이트웨이의 DNS 응답 로그만",
        "전후 MAC 표와 수집 시각"
      ],
      "correctIndex": 3,
      "answer": "전후 MAC 표와 수집 시각",
      "explanation": "B 응답 수신과 학습 시점을 비교한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 3,
      "distractorReasons": [
        "MAC 학습을 직접 확인하지 못한다.",
        "길이가 같은 것은 전달 포트의 증거가 아니다.",
        "L2 학습과 별개다.",
        "B 응답 수신과 학습 시점을 비교한다."
      ],
      "feedback": [
        "MAC 학습을 직접 확인하지 못한다.",
        "길이가 같은 것은 전달 포트의 증거가 아니다.",
        "L2 학습과 별개다.",
        "B 응답 수신과 학습 시점을 비교한다."
      ],
      "misconceptions": [
        "MAC 학습을 직접 확인하지 못한다.",
        "길이가 같은 것은 전달 포트의 증거가 아니다.",
        "L2 학습과 별개다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d03/pm",
        "conceptPath": "data/into-week-01.js#w01-d03/pm"
      }
    },
    "W01-D03-PM-Q6": {
      "id": "W01-D03-PM-Q6",
      "skill": "delivery-scope",
      "prompt": "VLAN 10에 전달 상태인 P1·P2·P3, VLAN 20에 P4가 있다. P1으로 B 미학습 개별 프레임이 들어왔다. 적격 출력은?",
      "choices": [
        "P1과 P2와 P3",
        "P2와 P3",
        "P2와 P3와 P4",
        "P4 포트 하나만"
      ],
      "correctIndex": 1,
      "answer": "P2와 P3",
      "explanation": "같은 VLAN에서 수신 포트를 제외한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 1,
      "distractorReasons": [
        "수신 포트로 되돌리지 않는다.",
        "같은 VLAN에서 수신 포트를 제외한다.",
        "다른 VLAN을 포함했다.",
        "미학습이 다른 VLAN 전달을 뜻하지 않는다."
      ],
      "feedback": [
        "수신 포트로 되돌리지 않는다.",
        "같은 VLAN에서 수신 포트를 제외한다.",
        "다른 VLAN을 포함했다.",
        "미학습이 다른 VLAN 전달을 뜻하지 않는다."
      ],
      "misconceptions": [
        "수신 포트로 되돌리지 않는다.",
        "다른 VLAN을 포함했다.",
        "미학습이 다른 VLAN 전달을 뜻하지 않는다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "delivery-scope",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d03/pm",
        "conceptPath": "data/into-week-01.js#w01-d03/pm"
      }
    },
    "W01-D03-PM-Q7": {
      "id": "W01-D03-PM-Q7",
      "skill": "delivery-scope",
      "prompt": "목적지 MAC이 전체 1이고 수집 위치는 B 포트 하나다. 주소 유형은?",
      "choices": [
        "개별 목적지 유니캐스트",
        "가입 그룹 멀티캐스트",
        "브로드캐스트",
        "주소 유형을 결정할 수 없음"
      ],
      "correctIndex": 2,
      "answer": "브로드캐스트",
      "explanation": "한 관측 지점의 수신 수가 분류 기준은 아니다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 2,
      "distractorReasons": [
        "전체 1 주소와 다르다.",
        "일반 그룹 주소와 구별한다.",
        "한 관측 지점의 수신 수가 분류 기준은 아니다.",
        "목적지 MAC이 이미 주어졌다."
      ],
      "feedback": [
        "전체 1 주소와 다르다.",
        "일반 그룹 주소와 구별한다.",
        "한 관측 지점의 수신 수가 분류 기준은 아니다.",
        "목적지 MAC이 이미 주어졌다."
      ],
      "misconceptions": [
        "전체 1 주소와 다르다.",
        "일반 그룹 주소와 구별한다.",
        "목적지 MAC이 이미 주어졌다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "delivery-scope",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d03/pm",
        "conceptPath": "data/into-week-01.js#w01-d03/pm"
      }
    },
    "APPLY-W01-w01-d03/pm": {
      "id": "APPLY-W01-w01-d03/pm",
      "skill": "condition-transfer",
      "prompt": "VLAN 10의 B 학습 항목은 포트 2에 있고 VLAN 20에는 B 항목이 없다. VLAN 20에서 B 개별 MAC을 목적지로 받았다. 일반 동작은?",
      "choices": [
        "VLAN 20 미학습 처리",
        "VLAN 10 포트 2로 직접 전달",
        "MAC을 브로드캐스트 주소로 변경",
        "B의 IPv4 라우팅 경로부터 조회"
      ],
      "correctIndex": 0,
      "answer": "VLAN 20 미학습 처리",
      "explanation": "다른 VLAN의 학습 항목을 재사용하지 않는다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 0,
      "distractorReasons": [
        "다른 VLAN의 학습 항목을 재사용하지 않는다.",
        "VLAN 경계를 무시했다.",
        "주소 유형은 유지된다.",
        "일반 L2 판단은 MAC과 VLAN으로 한다."
      ],
      "feedback": [
        "다른 VLAN의 학습 항목을 재사용하지 않는다.",
        "VLAN 경계를 무시했다.",
        "주소 유형은 유지된다.",
        "일반 L2 판단은 MAC과 VLAN으로 한다."
      ],
      "misconceptions": [
        "VLAN 경계를 무시했다.",
        "주소 유형은 유지된다.",
        "일반 L2 판단은 MAC과 VLAN으로 한다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d03/pm",
        "conceptPath": "data/into-week-01.js#w01-d03/pm"
      }
    },
    "W01-D04-Q01": {
      "id": "W01-D04-Q01",
      "skill": "device-role",
      "prompt": "R1에 198.51.100.0/24 경로와 기본 경로가 있다. 목적지 198.51.100.20의 일반 IPv4 전달에서 우선 사용하는 정보는?",
      "choices": [
        "TCP 출발지 포트와 연결 상태",
        "목적지 IP의 최장 일치 경로",
        "Ethernet 프레임의 오류 검사 값",
        "먼저 설치된 기본 경로의 인터페이스"
      ],
      "correctIndex": 1,
      "answer": "목적지 IP의 최장 일치 경로",
      "explanation": "더 구체적인 /24가 우선한다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1",
      "explanationKey": 1,
      "distractorReasons": [
        "일반 목적지 기반 라우팅 기준이 아니다.",
        "더 구체적인 /24가 우선한다.",
        "링크 오류 검사 정보다.",
        "설치 순서보다 프리픽스 일치가 우선한다."
      ],
      "feedback": [
        "일반 목적지 기반 라우팅 기준이 아니다.",
        "더 구체적인 /24가 우선한다.",
        "링크 오류 검사 정보다.",
        "설치 순서보다 프리픽스 일치가 우선한다."
      ],
      "misconceptions": [
        "일반 목적지 기반 라우팅 기준이 아니다.",
        "링크 오류 검사 정보다.",
        "설치 순서보다 프리픽스 일치가 우선한다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "device-role",
      "source": {
        "title": "RFC 1812",
        "section": "5.2.4.3; 5.3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1812",
        "lessonId": "w01-d04/am",
        "conceptPath": "data/into-week-01.js#w01-d04/am"
      }
    },
    "W01-D04-AM-Q2": {
      "id": "W01-D04-AM-Q2",
      "skill": "device-role",
      "prompt": "S1의 VLAN 10에 B의 동적 MAC 항목이 포트 2로 존재한다. A→B 프레임의 출력 판단 자료는?",
      "choices": [
        "라우터 IPv4 경로 테이블",
        "방화벽 TCP 연결 상태표",
        "호스트 DNS 이름 캐시",
        "VLAN 10 MAC 주소표"
      ],
      "correctIndex": 3,
      "answer": "VLAN 10 MAC 주소표",
      "explanation": "목적지 MAC 대응 포트를 확인한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 3,
      "distractorReasons": [
        "L3 다음 홉 선택에 사용한다.",
        "보안 정책을 판단하는 자료다.",
        "이름 해석 자료다.",
        "목적지 MAC 대응 포트를 확인한다."
      ],
      "feedback": [
        "L3 다음 홉 선택에 사용한다.",
        "보안 정책을 판단하는 자료다.",
        "이름 해석 자료다.",
        "목적지 MAC 대응 포트를 확인한다."
      ],
      "misconceptions": [
        "L3 다음 홉 선택에 사용한다.",
        "보안 정책을 판단하는 자료다.",
        "이름 해석 자료다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "device-role",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d04/am",
        "conceptPath": "data/into-week-01.js#w01-d04/am"
      }
    },
    "W01-D04-AM-Q3": {
      "id": "W01-D04-AM-Q3",
      "skill": "device-role",
      "prompt": "라우터에 목적지 .20의 구체 경로가 없고 유효한 0.0.0.0/0 경로만 있다. 선택되는 경로는?",
      "choices": [
        "기본 경로",
        "MAC 동적 학습 항목",
        "TCP 수신 서비스 포트",
        "임의의 출구 인터페이스"
      ],
      "correctIndex": 0,
      "answer": "기본 경로",
      "explanation": "더 구체적인 일치 경로가 없다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1",
      "explanationKey": 0,
      "distractorReasons": [
        "더 구체적인 일치 경로가 없다.",
        "링크 주소와 포트의 표다.",
        "경로 프리픽스가 아니다.",
        "경로 선택 근거가 없다."
      ],
      "feedback": [
        "더 구체적인 일치 경로가 없다.",
        "링크 주소와 포트의 표다.",
        "경로 프리픽스가 아니다.",
        "경로 선택 근거가 없다."
      ],
      "misconceptions": [
        "링크 주소와 포트의 표다.",
        "경로 프리픽스가 아니다.",
        "경로 선택 근거가 없다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "device-role",
      "source": {
        "title": "RFC 1812",
        "section": "5.2.4.3; 5.3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1812",
        "lessonId": "w01-d04/am",
        "conceptPath": "data/into-week-01.js#w01-d04/am"
      }
    },
    "W01-D04-AM-Q4": {
      "id": "W01-D04-AM-Q4",
      "skill": "device-role",
      "prompt": "경로가 정상이고 상태 기반 방화벽을 거친 TCP 연결이 실패한다. 정책 판단을 분석할 정보 조합은?",
      "choices": [
        "라우터 경로표의 목적지 대역만",
        "스위치의 출발지 MAC 학습만",
        "정책과 연결 상태",
        "서버 이름 해석 결과만"
      ],
      "correctIndex": 2,
      "answer": "정책과 연결 상태",
      "explanation": "상태 기반 검사는 둘을 함께 고려한다. · 근거: Cisco IOS XE 17.x · Zone-Based Policy Firewalls · Zone-Based Policy Firewall; inspect",
      "explanationKey": 2,
      "distractorReasons": [
        "허용 정책을 증명하지 않는다.",
        "연결 상태를 알 수 없다.",
        "상태 기반 검사는 둘을 함께 고려한다.",
        "실제 정책·세션 확인이 필요하다."
      ],
      "feedback": [
        "허용 정책을 증명하지 않는다.",
        "연결 상태를 알 수 없다.",
        "상태 기반 검사는 둘을 함께 고려한다.",
        "실제 정책·세션 확인이 필요하다."
      ],
      "misconceptions": [
        "허용 정책을 증명하지 않는다.",
        "연결 상태를 알 수 없다.",
        "실제 정책·세션 확인이 필요하다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "device-role",
      "source": {
        "title": "Cisco IOS XE 17.x · Zone-Based Policy Firewalls",
        "section": "Zone-Based Policy Firewall; inspect",
        "url": "https://www.cisco.com/c/en/us/td/docs/routers/ios/config/17-x/sec-vpn/b-security-vpn/m_sec-zone-pol-fw-xe.html",
        "lessonId": "w01-d04/am",
        "conceptPath": "data/into-week-01.js#w01-d04/am"
      }
    },
    "W01-D04-AM-Q5": {
      "id": "W01-D04-AM-Q5",
      "skill": "device-role",
      "prompt": "L3 스위치가 VLAN 10에서 VLAN 20으로 서로 다른 IPv4 서브넷의 패킷을 전달한다. 수행 기능은?",
      "choices": [
        "Ethernet 브로드캐스트 복제",
        "물리 계층 신호 중계",
        "TLS 응용 서비스 협상",
        "IP 라우팅"
      ],
      "correctIndex": 3,
      "answer": "IP 라우팅",
      "explanation": "네트워크 사이에서 목적지 경로로 전달한다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1",
      "explanationKey": 3,
      "distractorReasons": [
        "일반 L2 복제는 VLAN 내부다.",
        "주소 기반 경로 판단을 설명하지 못한다.",
        "암호화 세션의 기능이다.",
        "네트워크 사이에서 목적지 경로로 전달한다."
      ],
      "feedback": [
        "일반 L2 복제는 VLAN 내부다.",
        "주소 기반 경로 판단을 설명하지 못한다.",
        "암호화 세션의 기능이다.",
        "네트워크 사이에서 목적지 경로로 전달한다."
      ],
      "misconceptions": [
        "일반 L2 복제는 VLAN 내부다.",
        "주소 기반 경로 판단을 설명하지 못한다.",
        "암호화 세션의 기능이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "device-role",
      "source": {
        "title": "RFC 1812",
        "section": "5.2.4.3; 5.3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1812",
        "lessonId": "w01-d04/am",
        "conceptPath": "data/into-week-01.js#w01-d04/am"
      }
    },
    "W01-D04-AM-Q6": {
      "id": "W01-D04-AM-Q6",
      "skill": "capture-evidence",
      "prompt": "Catalyst 9300 IOS XE 17.12.x의 L2 역할 S1에서 B가 어느 포트에 학습됐는지 확인한다. 읽을 자료는?",
      "choices": [
        "IPv4 목적지 라우팅 테이블",
        "MAC 주소 테이블",
        "IPv4와 MAC 대응 ARP 캐시",
        "TCP 상태 기반 검사 세션"
      ],
      "correctIndex": 1,
      "answer": "MAC 주소 테이블",
      "explanation": "VLAN·MAC·포트 대응이 필요하다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 1,
      "distractorReasons": [
        "네트워크 경로를 확인한다.",
        "VLAN·MAC·포트 대응이 필요하다.",
        "주소 대응이지 스위치 포트 표가 아니다.",
        "방화벽 연결 상태 정보다."
      ],
      "feedback": [
        "네트워크 경로를 확인한다.",
        "VLAN·MAC·포트 대응이 필요하다.",
        "주소 대응이지 스위치 포트 표가 아니다.",
        "방화벽 연결 상태 정보다."
      ],
      "misconceptions": [
        "네트워크 경로를 확인한다.",
        "주소 대응이지 스위치 포트 표가 아니다.",
        "방화벽 연결 상태 정보다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d04/am",
        "conceptPath": "data/into-week-01.js#w01-d04/am"
      }
    },
    "W01-D04-AM-Q7": {
      "id": "W01-D04-AM-Q7",
      "skill": "device-role",
      "prompt": "방화벽 정책 로그와 서버 TCP 연결 실패를 대응하려 한다. 가장 유용한 비교 정보는?",
      "choices": [
        "방화벽 정책 이름과 작성자만",
        "스위치 인터페이스 이름과 속도만",
        "주소·포트·프로토콜·시각",
        "서버 IP 주소와 장비의 이름만"
      ],
      "correctIndex": 2,
      "answer": "주소·포트·프로토콜·시각",
      "explanation": "같은 연결의 기록인지 대응시킨다. · 근거: Cisco IOS XE 17.x · Zone-Based Policy Firewalls · Zone-Based Policy Firewall; inspect",
      "explanationKey": 2,
      "distractorReasons": [
        "같은 흐름인지 특정하기 어렵다.",
        "패킷과 정책 결정의 연결 근거가 부족하다.",
        "같은 연결의 기록인지 대응시킨다.",
        "동시에 여러 연결이 있을 수 있다."
      ],
      "feedback": [
        "같은 흐름인지 특정하기 어렵다.",
        "패킷과 정책 결정의 연결 근거가 부족하다.",
        "같은 연결의 기록인지 대응시킨다.",
        "동시에 여러 연결이 있을 수 있다."
      ],
      "misconceptions": [
        "같은 흐름인지 특정하기 어렵다.",
        "패킷과 정책 결정의 연결 근거가 부족하다.",
        "동시에 여러 연결이 있을 수 있다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "device-role",
      "source": {
        "title": "Cisco IOS XE 17.x · Zone-Based Policy Firewalls",
        "section": "Zone-Based Policy Firewall; inspect",
        "url": "https://www.cisco.com/c/en/us/td/docs/routers/ios/config/17-x/sec-vpn/b-security-vpn/m_sec-zone-pol-fw-xe.html",
        "lessonId": "w01-d04/am",
        "conceptPath": "data/into-week-01.js#w01-d04/am"
      }
    },
    "APPLY-W01-w01-d04/am": {
      "id": "APPLY-W01-w01-d04/am",
      "skill": "condition-transfer",
      "prompt": "S1은 L2 전용, R1은 라우팅 활성화된 Catalyst 9300 IOS XE 17.12.x 역할이다. R1 서버망 경로를 확인할 명령은?",
      "choices": [
        "R1: show ip route",
        "S1: show mac address-table",
        "R1: show ip arp 단독",
        "S1: show interfaces 단독"
      ],
      "correctIndex": 0,
      "answer": "R1: show ip route",
      "explanation": "R1의 IP 경로표를 확인한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Configuring IP Unicast Routing · Monitoring and Maintaining IP Addressing",
      "explanationKey": 0,
      "distractorReasons": [
        "R1의 IP 경로표를 확인한다.",
        "링크 포트 학습을 확인한다.",
        "주소 대응만으로 경로 선택을 증명하지 못한다.",
        "링크 상태는 서버망 경로표와 다르다."
      ],
      "feedback": [
        "R1의 IP 경로표를 확인한다.",
        "링크 포트 학습을 확인한다.",
        "주소 대응만으로 경로 선택을 증명하지 못한다.",
        "링크 상태는 서버망 경로표와 다르다."
      ],
      "misconceptions": [
        "링크 포트 학습을 확인한다.",
        "주소 대응만으로 경로 선택을 증명하지 못한다.",
        "링크 상태는 서버망 경로표와 다르다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Configuring IP Unicast Routing",
        "section": "Monitoring and Maintaining IP Addressing",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html",
        "lessonId": "w01-d04/am",
        "conceptPath": "data/into-week-01.js#w01-d04/am"
      }
    },
    "W01-D04-Q02": {
      "id": "W01-D04-Q02",
      "skill": "device-role",
      "prompt": "S1이 포트 3에서 A의 프레임을 수신했다. 동적 MAC 학습에 직접 사용하는 주소 필드는?",
      "choices": [
        "Ethernet 목적지 MAC 주소",
        "Ethernet 출발지 MAC",
        "IPv4 목적지 네트워크 주소",
        "TCP 출발지 서비스 포트"
      ],
      "correctIndex": 1,
      "answer": "Ethernet 출발지 MAC",
      "explanation": "수신 포트와 송신자 MAC을 대응한다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device · MAC Address Table Creation; MAC Addresses and VLANs",
      "explanationKey": 1,
      "distractorReasons": [
        "출력 포트를 조회하는 데 사용한다.",
        "수신 포트와 송신자 MAC을 대응한다.",
        "IP 라우팅 판단 정보다.",
        "MAC 학습과 무관하다."
      ],
      "feedback": [
        "출력 포트를 조회하는 데 사용한다.",
        "수신 포트와 송신자 MAC을 대응한다.",
        "IP 라우팅 판단 정보다.",
        "MAC 학습과 무관하다."
      ],
      "misconceptions": [
        "출력 포트를 조회하는 데 사용한다.",
        "IP 라우팅 판단 정보다.",
        "MAC 학습과 무관하다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "device-role",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Administering the Device",
        "section": "MAC Address Table Creation; MAC Addresses and VLANs",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html",
        "lessonId": "w01-d04/pm",
        "conceptPath": "data/into-week-01.js#w01-d04/pm"
      }
    },
    "W01-D04-PM-Q2": {
      "id": "W01-D04-PM-Q2",
      "skill": "layer-evidence",
      "prompt": "동일 PC에서 서버 IP로 ping은 성공하지만 TCP 기반 HTTPS는 실패한다. 전송 계층의 다음 시험은?",
      "choices": [
        "DNS 이름 변경부터 수행",
        "웹 로그인 결과만 우선 확인",
        "라우터 설정을 즉시 초기화",
        "TCP 443 연결 설정 확인"
      ],
      "correctIndex": 3,
      "answer": "TCP 443 연결 설정 확인",
      "explanation": "ICMP 성공은 TCP 연결을 보장하지 않는다. · 근거: RFC 9293 · 3.1; 3.5",
      "explanationKey": 3,
      "distractorReasons": [
        "숫자 IP로 TCP를 직접 확인할 수 있다.",
        "응용 단계보다 앞선 연결 확인이 필요하다.",
        "원인 증거 없이 변경하지 않는다.",
        "ICMP 성공은 TCP 연결을 보장하지 않는다."
      ],
      "feedback": [
        "숫자 IP로 TCP를 직접 확인할 수 있다.",
        "응용 단계보다 앞선 연결 확인이 필요하다.",
        "원인 증거 없이 변경하지 않는다.",
        "ICMP 성공은 TCP 연결을 보장하지 않는다."
      ],
      "misconceptions": [
        "숫자 IP로 TCP를 직접 확인할 수 있다.",
        "응용 단계보다 앞선 연결 확인이 필요하다.",
        "원인 증거 없이 변경하지 않는다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "layer-evidence",
      "source": {
        "title": "RFC 9293",
        "section": "3.1; 3.5",
        "url": "https://datatracker.ietf.org/doc/html/rfc9293",
        "lessonId": "w01-d04/pm",
        "conceptPath": "data/into-week-01.js#w01-d04/pm"
      }
    },
    "W01-D04-PM-Q3": {
      "id": "W01-D04-PM-Q3",
      "skill": "capture-evidence",
      "prompt": "R1 입구에서 서버행 패킷을 수집했으나 예상 출구에 보이지 않는다. 먼저 비교할 자료는?",
      "choices": [
        "선택 경로·출구·수집 조건",
        "서버 인증서의 발급일과 만료일만",
        "PC의 로그인 계정 및 인증 상태만",
        "장비 교체 이력만으로 고장 확정"
      ],
      "correctIndex": 0,
      "answer": "선택 경로·출구·수집 조건",
      "explanation": "예상 위치와 실제 전달 선택을 확인한다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1",
      "explanationKey": 0,
      "distractorReasons": [
        "예상 위치와 실제 전달 선택을 확인한다.",
        "패킷 전달 관측을 설명하지 못한다.",
        "네트워크 경계의 증거가 아니다.",
        "관측 누락 가능성이 남는다."
      ],
      "feedback": [
        "예상 위치와 실제 전달 선택을 확인한다.",
        "패킷 전달 관측을 설명하지 못한다.",
        "네트워크 경계의 증거가 아니다.",
        "관측 누락 가능성이 남는다."
      ],
      "misconceptions": [
        "패킷 전달 관측을 설명하지 못한다.",
        "네트워크 경계의 증거가 아니다.",
        "관측 누락 가능성이 남는다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "RFC 1812",
        "section": "5.2.4.3; 5.3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1812",
        "lessonId": "w01-d04/pm",
        "conceptPath": "data/into-week-01.js#w01-d04/pm"
      }
    },
    "W01-D04-PM-Q4": {
      "id": "W01-D04-PM-Q4",
      "skill": "layer-evidence",
      "prompt": "같은 클라이언트에서 숫자 IP로 서비스에 접속되지만 호스트 이름 해석이 실패한다. 우선 검증할 범위는?",
      "choices": [
        "IPv4 생존 한도 TTL 변경",
        "Ethernet 오류 검사 값 변경",
        "이름 해석 결과",
        "TCP 서비스 포트 강제 변경"
      ],
      "correctIndex": 2,
      "answer": "이름 해석 결과",
      "explanation": "DNS(Domain Name System, 도메인 이름 시스템) 조회를 별도로 확인한다. · 근거: RFC 1122 · 1.1.3; 3.3.1.1",
      "explanationKey": 2,
      "distractorReasons": [
        "이름 해석 증거와 직접 관련 없다.",
        "이름 조회 결과를 확인하지 않는다.",
        "DNS(Domain Name System, 도메인 이름 시스템) 조회를 별도로 확인한다.",
        "IP 접속이 성공한 조건이다."
      ],
      "feedback": [
        "이름 해석 증거와 직접 관련 없다.",
        "이름 조회 결과를 확인하지 않는다.",
        "DNS(Domain Name System, 도메인 이름 시스템) 조회를 별도로 확인한다.",
        "IP 접속이 성공한 조건이다."
      ],
      "misconceptions": [
        "이름 해석 증거와 직접 관련 없다.",
        "이름 조회 결과를 확인하지 않는다.",
        "IP 접속이 성공한 조건이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "layer-evidence",
      "source": {
        "title": "RFC 1122",
        "section": "1.1.3; 3.3.1.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1122",
        "lessonId": "w01-d04/pm",
        "conceptPath": "data/into-week-01.js#w01-d04/pm"
      }
    },
    "W01-D04-PM-Q5": {
      "id": "W01-D04-PM-Q5",
      "skill": "capture-evidence",
      "prompt": "방화벽 로그에서 해당 흐름을 못 찾았다. 허용·차단을 단정하기 전 확인할 것은?",
      "choices": [
        "정책 이름만 보고 허용 확정",
        "서버 주소 존재로 차단 확정",
        "로그 없는 장비를 즉시 교체",
        "기록 설정과 실제 관측"
      ],
      "correctIndex": 3,
      "answer": "기록 설정과 실제 관측",
      "explanation": "로그 부재는 패킷 부재와 다르다. · 근거: Cisco IOS XE 17.x · Zone-Based Policy Firewalls · Zone-Based Policy Firewall; inspect",
      "explanationKey": 3,
      "distractorReasons": [
        "기록 적용 여부가 확인되지 않았다.",
        "주소 자체는 정책 결과가 아니다.",
        "기록 미활성 등 다른 원인이 남는다.",
        "로그 부재는 패킷 부재와 다르다."
      ],
      "feedback": [
        "기록 적용 여부가 확인되지 않았다.",
        "주소 자체는 정책 결과가 아니다.",
        "기록 미활성 등 다른 원인이 남는다.",
        "로그 부재는 패킷 부재와 다르다."
      ],
      "misconceptions": [
        "기록 적용 여부가 확인되지 않았다.",
        "주소 자체는 정책 결과가 아니다.",
        "기록 미활성 등 다른 원인이 남는다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "Cisco IOS XE 17.x · Zone-Based Policy Firewalls",
        "section": "Zone-Based Policy Firewall; inspect",
        "url": "https://www.cisco.com/c/en/us/td/docs/routers/ios/config/17-x/sec-vpn/b-security-vpn/m_sec-zone-pol-fw-xe.html",
        "lessonId": "w01-d04/pm",
        "conceptPath": "data/into-week-01.js#w01-d04/pm"
      }
    },
    "W01-D04-PM-Q6": {
      "id": "W01-D04-PM-Q6",
      "skill": "device-role",
      "prompt": "라우팅 활성화된 R1이 198.51.100.20을 어느 방향으로 보낼지 확인할 자료는?",
      "choices": [
        "스위치 MAC 주소 학습표만",
        "목적지 경로와 출구",
        "웹 서버 응답 상태 코드만",
        "PC의 DNS 이름 해석 캐시만"
      ],
      "correctIndex": 1,
      "answer": "목적지 경로와 출구",
      "explanation": "경로표에서 일치 경로와 인터페이스를 본다. · 근거: Cisco Catalyst 9300 IOS XE 17.12.x · Configuring IP Unicast Routing · Monitoring and Maintaining IP Addressing",
      "explanationKey": 1,
      "distractorReasons": [
        "다음 링크 선택을 단독 입증하지 않는다.",
        "경로표에서 일치 경로와 인터페이스를 본다.",
        "응용 결과가 경로표는 아니다.",
        "경로 선택 증거가 아니다."
      ],
      "feedback": [
        "다음 링크 선택을 단독 입증하지 않는다.",
        "경로표에서 일치 경로와 인터페이스를 본다.",
        "응용 결과가 경로표는 아니다.",
        "경로 선택 증거가 아니다."
      ],
      "misconceptions": [
        "다음 링크 선택을 단독 입증하지 않는다.",
        "응용 결과가 경로표는 아니다.",
        "경로 선택 증거가 아니다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "device-role",
      "source": {
        "title": "Cisco Catalyst 9300 IOS XE 17.12.x · Configuring IP Unicast Routing",
        "section": "Monitoring and Maintaining IP Addressing",
        "url": "https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html",
        "lessonId": "w01-d04/pm",
        "conceptPath": "data/into-week-01.js#w01-d04/pm"
      }
    },
    "W01-D04-PM-Q7": {
      "id": "W01-D04-PM-Q7",
      "skill": "capture-evidence",
      "prompt": "TCP 443 연결 실패를 다른 엔지니어에게 전달한다. 재검증 가능한 장애 메모는?",
      "choices": [
        "방화벽 문제로 확정돼 정책 변경 예정",
        "네트워크 전체가 불안정한 상태라고 추정",
        "14:10 PC SYN 송신, 서버 미관측",
        "서버와 스위치를 동시에 교체할 예정"
      ],
      "correctIndex": 2,
      "answer": "14:10 PC SYN 송신, 서버 미관측",
      "explanation": "시각·위치·프로토콜·관측 결과를 구분한다. · 근거: RFC 9293 · 3.1; 3.5",
      "explanationKey": 2,
      "distractorReasons": [
        "원인을 검증하지 않았다.",
        "관측 지점이 없다.",
        "시각·위치·프로토콜·관측 결과를 구분한다.",
        "분석을 위한 증거가 아니다."
      ],
      "feedback": [
        "원인을 검증하지 않았다.",
        "관측 지점이 없다.",
        "시각·위치·프로토콜·관측 결과를 구분한다.",
        "분석을 위한 증거가 아니다."
      ],
      "misconceptions": [
        "원인을 검증하지 않았다.",
        "관측 지점이 없다.",
        "분석을 위한 증거가 아니다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "RFC 9293",
        "section": "3.1; 3.5",
        "url": "https://datatracker.ietf.org/doc/html/rfc9293",
        "lessonId": "w01-d04/pm",
        "conceptPath": "data/into-week-01.js#w01-d04/pm"
      }
    },
    "APPLY-W01-w01-d04/pm": {
      "id": "APPLY-W01-w01-d04/pm",
      "skill": "condition-transfer",
      "prompt": "PC 캡처에 SYN(Synchronize, 순서 동기화)만 보인다. 서버 캡처 및 반환 경로는 확인 전이다. 방화벽 차단 여부는?",
      "choices": [
        "아직 확정 불가",
        "SYN만 보이면 정책 차단 확정",
        "TCP 연결이 이미 성립했다고 확정",
        "HTTPS 인증까지 성공했다고 확정"
      ],
      "correctIndex": 0,
      "answer": "아직 확정 불가",
      "explanation": "서버 수신·응답 및 수집 조건을 대조한다. · 근거: RFC 9293 · 3.1; 3.5",
      "explanationKey": 0,
      "distractorReasons": [
        "서버 수신·응답 및 수집 조건을 대조한다.",
        "서버 무응답과 관측 누락도 가능하다.",
        "SYN 하나는 연결 수립 증거가 아니다.",
        "전송 계층 이후 증거가 없다."
      ],
      "feedback": [
        "서버 수신·응답 및 수집 조건을 대조한다.",
        "서버 무응답과 관측 누락도 가능하다.",
        "SYN 하나는 연결 수립 증거가 아니다.",
        "전송 계층 이후 증거가 없다."
      ],
      "misconceptions": [
        "서버 무응답과 관측 누락도 가능하다.",
        "SYN 하나는 연결 수립 증거가 아니다.",
        "전송 계층 이후 증거가 없다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "RFC 9293",
        "section": "3.1; 3.5",
        "url": "https://datatracker.ietf.org/doc/html/rfc9293",
        "lessonId": "w01-d04/pm",
        "conceptPath": "data/into-week-01.js#w01-d04/pm"
      }
    },
    "W01-D05-Q01": {
      "id": "W01-D05-Q01",
      "skill": "icmp-fields",
      "prompt": "IPv4 ICMP 메시지의 Type=0, Code=0이다. 메시지 유형은?",
      "choices": [
        "Echo Request 메시지",
        "Echo Reply",
        "Time Exceeded 메시지",
        "Destination Unreachable 메시지"
      ],
      "correctIndex": 1,
      "answer": "Echo Reply",
      "explanation": "IPv4 Echo 응답 유형과 코드다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 1,
      "distractorReasons": [
        "요청은 Type 8, Code 0이다.",
        "IPv4 Echo 응답 유형과 코드다.",
        "유형 11과 구분한다.",
        "유형 3과 구분한다."
      ],
      "feedback": [
        "요청은 Type 8, Code 0이다.",
        "IPv4 Echo 응답 유형과 코드다.",
        "유형 11과 구분한다.",
        "유형 3과 구분한다."
      ],
      "misconceptions": [
        "요청은 Type 8, Code 0이다.",
        "유형 11과 구분한다.",
        "유형 3과 구분한다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "icmp-fields",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-d05/am",
        "conceptPath": "data/into-week-01.js#w01-d05/am"
      }
    },
    "W01-D05-AM-Q2": {
      "id": "W01-D05-AM-Q2",
      "skill": "icmp-fields",
      "prompt": "IPv4 Echo 요청을 판독한다. 해당 ICMP Type/Code 조합은?",
      "choices": [
        "0 / 0 (Echo 응답)",
        "3 / 0 (목적지 도달 불가)",
        "11 / 0 (시간 초과)",
        "8 / 0"
      ],
      "correctIndex": 3,
      "answer": "8 / 0",
      "explanation": "Echo Request는 Type 8, Code 0이다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 3,
      "distractorReasons": [
        "Echo Reply에 해당한다.",
        "Destination Unreachable의 한 유형이다.",
        "Time Exceeded의 한 유형이다.",
        "Echo Request는 Type 8, Code 0이다."
      ],
      "feedback": [
        "Echo Reply에 해당한다.",
        "Destination Unreachable의 한 유형이다.",
        "Time Exceeded의 한 유형이다.",
        "Echo Request는 Type 8, Code 0이다."
      ],
      "misconceptions": [
        "Echo Reply에 해당한다.",
        "Destination Unreachable의 한 유형이다.",
        "Time Exceeded의 한 유형이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "icmp-fields",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-d05/am",
        "conceptPath": "data/into-week-01.js#w01-d05/am"
      }
    },
    "W01-D05-AM-Q3": {
      "id": "W01-D05-AM-Q3",
      "skill": "capture-filter",
      "prompt": "저장된 IPv4 ping 캡처에서 Echo Reply만 화면에 표시할 표현은?",
      "choices": [
        "icmp.type == 0",
        "icmp.type == 8 (Echo 요청)",
        "tcp.port == 443 (웹 연결)",
        "icmp.type == 11 (시간 초과)"
      ],
      "correctIndex": 0,
      "answer": "icmp.type == 0",
      "explanation": "표시 필터는 저장된 응답을 선택한다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions",
      "explanationKey": 0,
      "distractorReasons": [
        "표시 필터는 저장된 응답을 선택한다.",
        "요청을 표시한다.",
        "TCP 서비스 조건이다.",
        "Time Exceeded를 표시한다."
      ],
      "feedback": [
        "표시 필터는 저장된 응답을 선택한다.",
        "요청을 표시한다.",
        "TCP 서비스 조건이다.",
        "Time Exceeded를 표시한다."
      ],
      "misconceptions": [
        "요청을 표시한다.",
        "TCP 서비스 조건이다.",
        "Time Exceeded를 표시한다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-filter",
      "source": {
        "title": "Wireshark User Guide",
        "section": "6.4 Building Display Filter Expressions",
        "url": "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
        "lessonId": "w01-d05/am",
        "conceptPath": "data/into-week-01.js#w01-d05/am"
      }
    },
    "W01-D05-AM-Q4": {
      "id": "W01-D05-AM-Q4",
      "skill": "capture-evidence",
      "prompt": "선택한 IPv4 패킷의 출발지 주소를 Packet Details에서 확인한다. 펼칠 위치는?",
      "choices": [
        "Ethernet 링크 헤더",
        "ICMP Echo 식별자 영역",
        "IPv4 헤더",
        "캡처 인터페이스 설정 메뉴"
      ],
      "correctIndex": 2,
      "answer": "IPv4 헤더",
      "explanation": "IP 주소 필드가 있다. · 근거: RFC 791 · 2.3; 3.1",
      "explanationKey": 2,
      "distractorReasons": [
        "MAC 주소를 확인한다.",
        "요청/응답 대응 정보다.",
        "IP 주소 필드가 있다.",
        "저장된 헤더 판독과 다르다."
      ],
      "feedback": [
        "MAC 주소를 확인한다.",
        "요청/응답 대응 정보다.",
        "IP 주소 필드가 있다.",
        "저장된 헤더 판독과 다르다."
      ],
      "misconceptions": [
        "MAC 주소를 확인한다.",
        "요청/응답 대응 정보다.",
        "저장된 헤더 판독과 다르다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "RFC 791",
        "section": "2.3; 3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc791",
        "lessonId": "w01-d05/am",
        "conceptPath": "data/into-week-01.js#w01-d05/am"
      }
    },
    "W01-D05-AM-Q5": {
      "id": "W01-D05-AM-Q5",
      "skill": "icmp-fields",
      "prompt": "주소 변환 없는 A 192.0.2.10→B 192.0.2.20의 IPv4 Echo 요청에 B가 정상 응답한다. 응답의 출발지 주소는?",
      "choices": [
        "192.0.2.10 (A 주소)",
        "192.0.2.1 (게이트웨이)",
        "255.255.255.255 (브로드캐스트)",
        "192.0.2.20"
      ],
      "correctIndex": 3,
      "answer": "192.0.2.20",
      "explanation": "응답의 송신자는 B다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 3,
      "distractorReasons": [
        "응답의 목적지다.",
        "B의 주소가 아니다.",
        "유니캐스트 응답이다.",
        "응답의 송신자는 B다."
      ],
      "feedback": [
        "응답의 목적지다.",
        "B의 주소가 아니다.",
        "유니캐스트 응답이다.",
        "응답의 송신자는 B다."
      ],
      "misconceptions": [
        "응답의 목적지다.",
        "B의 주소가 아니다.",
        "유니캐스트 응답이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "icmp-fields",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-d05/am",
        "conceptPath": "data/into-week-01.js#w01-d05/am"
      }
    },
    "W01-D05-AM-Q6": {
      "id": "W01-D05-AM-Q6",
      "skill": "capture-filter",
      "prompt": "저장된 파일에서 표시 필터 icmp.type == 8을 제거한다. 원본 데이터의 변화는?",
      "choices": [
        "미수집 패킷이 새로 추가된다",
        "저장 패킷은 유지",
        "숨겼던 패킷이 영구히 삭제된다",
        "저장된 모든 시각이 초기화된다"
      ],
      "correctIndex": 1,
      "answer": "저장 패킷은 유지",
      "explanation": "화면 표시 범위만 바뀐다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions",
      "explanationKey": 1,
      "distractorReasons": [
        "표시 필터는 수집 기능이 아니다.",
        "화면 표시 범위만 바뀐다.",
        "표시 조건은 원본을 삭제하지 않는다.",
        "기록 시각은 그대로다."
      ],
      "feedback": [
        "표시 필터는 수집 기능이 아니다.",
        "화면 표시 범위만 바뀐다.",
        "표시 조건은 원본을 삭제하지 않는다.",
        "기록 시각은 그대로다."
      ],
      "misconceptions": [
        "표시 필터는 수집 기능이 아니다.",
        "표시 조건은 원본을 삭제하지 않는다.",
        "기록 시각은 그대로다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-filter",
      "source": {
        "title": "Wireshark User Guide",
        "section": "6.4 Building Display Filter Expressions",
        "url": "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
        "lessonId": "w01-d05/am",
        "conceptPath": "data/into-week-01.js#w01-d05/am"
      }
    },
    "W01-D05-AM-Q7": {
      "id": "W01-D05-AM-Q7",
      "skill": "capture-evidence",
      "prompt": "같은 관측 지점에서 대응 요청은 10.000초, 응답은 10.025초다. 계산할 수 있는 값은?",
      "choices": [
        "서버의 순수 처리 시간 25ms",
        "순방향 편도 전송 지연 25ms",
        "관측 왕복 간격 25ms",
        "각 스위치의 처리 지연 25ms"
      ],
      "correctIndex": 2,
      "answer": "관측 왕복 간격 25ms",
      "explanation": "두 시각 차이는 그 지점의 왕복 간격이다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 2,
      "distractorReasons": [
        "경로 지연이 포함될 수 있다.",
        "편도 지연을 분리할 수 없다.",
        "두 시각 차이는 그 지점의 왕복 간격이다.",
        "장비별 지연은 별도 증거가 필요하다."
      ],
      "feedback": [
        "경로 지연이 포함될 수 있다.",
        "편도 지연을 분리할 수 없다.",
        "두 시각 차이는 그 지점의 왕복 간격이다.",
        "장비별 지연은 별도 증거가 필요하다."
      ],
      "misconceptions": [
        "경로 지연이 포함될 수 있다.",
        "편도 지연을 분리할 수 없다.",
        "장비별 지연은 별도 증거가 필요하다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-d05/am",
        "conceptPath": "data/into-week-01.js#w01-d05/am"
      }
    },
    "APPLY-W01-w01-d05/am": {
      "id": "APPLY-W01-w01-d05/am",
      "skill": "condition-transfer",
      "prompt": "A→B 요청은 id 50/seq 9와 id 60/seq 9다. B→A 응답은 Type 0 Code 0, id 60/seq 9이다. 대응 요청은?",
      "choices": [
        "id 60 / seq 9",
        "A→B id 50 / seq 9",
        "A→B id 60 / seq 8",
        "B→A 방향의 새 Type 8 요청"
      ],
      "correctIndex": 0,
      "answer": "id 60 / seq 9",
      "explanation": "방향·유형·식별자·순번이 일치한다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 0,
      "distractorReasons": [
        "방향·유형·식별자·순번이 일치한다.",
        "순번만 같고 식별자가 다르다.",
        "식별자가 같아도 순번이 다르다.",
        "응답을 다른 방향의 요청과 혼동했다."
      ],
      "feedback": [
        "방향·유형·식별자·순번이 일치한다.",
        "순번만 같고 식별자가 다르다.",
        "식별자가 같아도 순번이 다르다.",
        "응답을 다른 방향의 요청과 혼동했다."
      ],
      "misconceptions": [
        "순번만 같고 식별자가 다르다.",
        "식별자가 같아도 순번이 다르다.",
        "응답을 다른 방향의 요청과 혼동했다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-d05/am",
        "conceptPath": "data/into-week-01.js#w01-d05/am"
      }
    },
    "W01-D05-Q02": {
      "id": "W01-D05-Q02",
      "skill": "icmp-fields",
      "prompt": "같은 주소 쌍의 여러 Echo 요청/응답을 구분한다. 주소 방향과 시각 외에 확인할 ICMP 필드는?",
      "choices": [
        "TCP 출발지 포트와 목적지 포트 번호",
        "Identifier와 Sequence Number",
        "Ethernet 프레임 길이와 오류 검사 값",
        "IPv4 패킷 TTL과 인터넷 헤더 길이"
      ],
      "correctIndex": 1,
      "answer": "Identifier와 Sequence Number",
      "explanation": "식별자와 순번을 대응시킨다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 1,
      "distractorReasons": [
        "Echo에는 TCP 포트가 없다.",
        "식별자와 순번을 대응시킨다.",
        "Echo 대응을 직접 식별하지 못한다.",
        "다른 패킷도 같은 값일 수 있다."
      ],
      "feedback": [
        "Echo에는 TCP 포트가 없다.",
        "식별자와 순번을 대응시킨다.",
        "Echo 대응을 직접 식별하지 못한다.",
        "다른 패킷도 같은 값일 수 있다."
      ],
      "misconceptions": [
        "Echo에는 TCP 포트가 없다.",
        "Echo 대응을 직접 식별하지 못한다.",
        "다른 패킷도 같은 값일 수 있다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "icmp-fields",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-d05/pm",
        "conceptPath": "data/into-week-01.js#w01-d05/pm"
      }
    },
    "W01-D05-PM-Q2": {
      "id": "W01-D05-PM-Q2",
      "skill": "capture-filter",
      "prompt": "icmp.type == 8 표시 필터를 적용한 파일에서 Reply가 보이지 않는다. 저장된 응답 존재 여부를 확인할 첫 조치는?",
      "choices": [
        "수집 인터페이스를 교체한 뒤 새 캡처",
        "게이트웨이 경로 설정을 즉시 수정",
        "방화벽 정책에 의한 차단으로 확정",
        "표시 필터 해제"
      ],
      "correctIndex": 3,
      "answer": "표시 필터 해제",
      "explanation": "응답이 단순히 숨겨졌을 수 있다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions",
      "explanationKey": 3,
      "distractorReasons": [
        "기존 파일 응답 여부를 증명하지 않는다.",
        "원인 확인 전에 구성을 바꾸지 않는다.",
        "표시 조건을 배제하지 않았다.",
        "응답이 단순히 숨겨졌을 수 있다."
      ],
      "feedback": [
        "기존 파일 응답 여부를 증명하지 않는다.",
        "원인 확인 전에 구성을 바꾸지 않는다.",
        "표시 조건을 배제하지 않았다.",
        "응답이 단순히 숨겨졌을 수 있다."
      ],
      "misconceptions": [
        "기존 파일 응답 여부를 증명하지 않는다.",
        "원인 확인 전에 구성을 바꾸지 않는다.",
        "표시 조건을 배제하지 않았다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-filter",
      "source": {
        "title": "Wireshark User Guide",
        "section": "6.4 Building Display Filter Expressions",
        "url": "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
        "lessonId": "w01-d05/pm",
        "conceptPath": "data/into-week-01.js#w01-d05/pm"
      }
    },
    "W01-D05-PM-Q3": {
      "id": "W01-D05-PM-Q3",
      "skill": "capture-evidence",
      "prompt": "B가 해당 요청에 대한 응답을 송신한 캡처가 있다. A에서 같은 응답이 미관측이다. 다음 검증 범위는?",
      "choices": [
        "반환 경로와 A 수집 조건",
        "A에서 B까지 순방향 경로만 재확인",
        "B의 응답 생성 여부만 반복 시험",
        "A의 DNS 이름 변경부터 수행"
      ],
      "correctIndex": 0,
      "answer": "반환 경로와 A 수집 조건",
      "explanation": "응답 송신 이후의 구간을 좁힌다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions",
      "explanationKey": 0,
      "distractorReasons": [
        "응답 송신 이후의 구간을 좁힌다.",
        "응답 송신 이후 차이를 놓친다.",
        "이미 송신 기록이 있다.",
        "관측 누락의 직접 증거가 아니다."
      ],
      "feedback": [
        "응답 송신 이후의 구간을 좁힌다.",
        "응답 송신 이후 차이를 놓친다.",
        "이미 송신 기록이 있다.",
        "관측 누락의 직접 증거가 아니다."
      ],
      "misconceptions": [
        "응답 송신 이후 차이를 놓친다.",
        "이미 송신 기록이 있다.",
        "관측 누락의 직접 증거가 아니다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "Wireshark User Guide",
        "section": "6.4 Building Display Filter Expressions",
        "url": "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
        "lessonId": "w01-d05/pm",
        "conceptPath": "data/into-week-01.js#w01-d05/pm"
      }
    },
    "W01-D05-PM-Q4": {
      "id": "W01-D05-PM-Q4",
      "skill": "capture-evidence",
      "prompt": "A에서 요청 송신을 봤지만 B에서는 동일 요청이 보이지 않는다. B 수집 조건도 확인 전이다. 우선 범위는?",
      "choices": [
        "반환 경로의 응답 전송 지연만",
        "B의 TCP 서비스 포트 설정만",
        "순방향 경로·B 수집 조건",
        "A의 이름 해석 서버 변경부터"
      ],
      "correctIndex": 2,
      "answer": "순방향 경로·B 수집 조건",
      "explanation": "요청 도착 이전과 관측 누락을 구분한다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions",
      "explanationKey": 2,
      "distractorReasons": [
        "요청 수신이 아직 확인되지 않았다.",
        "Echo 요청 관측의 직접 확인이 아니다.",
        "요청 도착 이전과 관측 누락을 구분한다.",
        "숫자 IP로 시험한 상황이다."
      ],
      "feedback": [
        "요청 수신이 아직 확인되지 않았다.",
        "Echo 요청 관측의 직접 확인이 아니다.",
        "요청 도착 이전과 관측 누락을 구분한다.",
        "숫자 IP로 시험한 상황이다."
      ],
      "misconceptions": [
        "요청 수신이 아직 확인되지 않았다.",
        "Echo 요청 관측의 직접 확인이 아니다.",
        "숫자 IP로 시험한 상황이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "Wireshark User Guide",
        "section": "6.4 Building Display Filter Expressions",
        "url": "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
        "lessonId": "w01-d05/pm",
        "conceptPath": "data/into-week-01.js#w01-d05/pm"
      }
    },
    "W01-D05-PM-Q5": {
      "id": "W01-D05-PM-Q5",
      "skill": "capture-filter",
      "prompt": "수집 필터가 응답을 제외해 저장 파일에는 요청만 있다. 표시 필터 제거로 응답을 되살릴 수 있는가?",
      "choices": [
        "icmp로 표시하면 항상 복구된다",
        "표시 필터 해제로 새 패킷이 생긴다",
        "응답 필터를 TCP로 바꾸면 복구된다",
        "불가능하다"
      ],
      "correctIndex": 3,
      "answer": "불가능하다",
      "explanation": "수집되지 않은 패킷은 파일에 없다. · 근거: Wireshark User Guide · 4.10 Filtering while capturing",
      "explanationKey": 3,
      "distractorReasons": [
        "저장 데이터가 없으면 표시할 수 없다.",
        "표시는 수집과 별도다.",
        "프로토콜 조건을 바꿔도 원본은 같다.",
        "수집되지 않은 패킷은 파일에 없다."
      ],
      "feedback": [
        "저장 데이터가 없으면 표시할 수 없다.",
        "표시는 수집과 별도다.",
        "프로토콜 조건을 바꿔도 원본은 같다.",
        "수집되지 않은 패킷은 파일에 없다."
      ],
      "misconceptions": [
        "저장 데이터가 없으면 표시할 수 없다.",
        "표시는 수집과 별도다.",
        "프로토콜 조건을 바꿔도 원본은 같다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-filter",
      "source": {
        "title": "Wireshark User Guide",
        "section": "4.10 Filtering while capturing",
        "url": "https://www.wireshark.org/docs/wsug_html_chunked/ChCapCaptureFilterSection.html",
        "lessonId": "w01-d05/pm",
        "conceptPath": "data/into-week-01.js#w01-d05/pm"
      }
    },
    "W01-D05-PM-Q6": {
      "id": "W01-D05-PM-Q6",
      "skill": "capture-filter",
      "prompt": "Wireshark 표시 필터 ip.addr == 192.0.2.10의 IPv4 주소 비교 범위는?",
      "choices": [
        "Ethernet 출발지 MAC 주소만",
        "출발지 또는 목적지",
        "TCP 목적지 포트 번호만",
        "IPv4 출발지 주소만 항상 비교"
      ],
      "correctIndex": 1,
      "answer": "출발지 또는 목적지",
      "explanation": "ip.addr는 양쪽 IPv4 주소를 대상으로 한다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions",
      "explanationKey": 1,
      "distractorReasons": [
        "MAC 주소 필터가 아니다.",
        "ip.addr는 양쪽 IPv4 주소를 대상으로 한다.",
        "포트는 별도 필드다.",
        "출발지에 한정하려면 ip.src를 사용한다."
      ],
      "feedback": [
        "MAC 주소 필터가 아니다.",
        "ip.addr는 양쪽 IPv4 주소를 대상으로 한다.",
        "포트는 별도 필드다.",
        "출발지에 한정하려면 ip.src를 사용한다."
      ],
      "misconceptions": [
        "MAC 주소 필터가 아니다.",
        "포트는 별도 필드다.",
        "출발지에 한정하려면 ip.src를 사용한다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-filter",
      "source": {
        "title": "Wireshark User Guide",
        "section": "6.4 Building Display Filter Expressions",
        "url": "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
        "lessonId": "w01-d05/pm",
        "conceptPath": "data/into-week-01.js#w01-d05/pm"
      }
    },
    "W01-D05-PM-Q7": {
      "id": "W01-D05-PM-Q7",
      "skill": "capture-evidence",
      "prompt": "요청만 보이는 장애의 관측 사실을 기록한다. 다른 사람이 재검증할 수 있는 메모는?",
      "choices": [
        "서버에서 응답을 생성하지 않았다고 확정",
        "네트워크 품질이 전체적으로 나쁘다고 추정",
        "A 위치·Type 8·id/seq·응답 미관측",
        "방화벽을 재시작하면 해결될 것이라고 기록"
      ],
      "correctIndex": 2,
      "answer": "A 위치·Type 8·id/seq·응답 미관측",
      "explanation": "구체적 관측 조건과 결과를 남긴다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions",
      "explanationKey": 2,
      "distractorReasons": [
        "서버 측 송신 증거가 없다.",
        "시험 범위와 관측 값이 없다.",
        "구체적 관측 조건과 결과를 남긴다.",
        "가설과 관측을 혼동했다."
      ],
      "feedback": [
        "서버 측 송신 증거가 없다.",
        "시험 범위와 관측 값이 없다.",
        "구체적 관측 조건과 결과를 남긴다.",
        "가설과 관측을 혼동했다."
      ],
      "misconceptions": [
        "서버 측 송신 증거가 없다.",
        "시험 범위와 관측 값이 없다.",
        "가설과 관측을 혼동했다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "Wireshark User Guide",
        "section": "6.4 Building Display Filter Expressions",
        "url": "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
        "lessonId": "w01-d05/pm",
        "conceptPath": "data/into-week-01.js#w01-d05/pm"
      }
    },
    "APPLY-W01-w01-d05/pm": {
      "id": "APPLY-W01-w01-d05/pm",
      "skill": "condition-transfer",
      "prompt": "A의 수집 파일에 ICMP 요청 5개, 응답 3개가 있다. 수집 필터와 매칭을 확인하지 않았다. 실제 네트워크 손실 건수는?",
      "choices": [
        "아직 알 수 없다",
        "관측한 요청 수와 같은 5건",
        "관측한 응답 수와 같은 3건",
        "요청 수와 응답 수의 차이인 2건"
      ],
      "correctIndex": 0,
      "answer": "아직 알 수 없다",
      "explanation": "수집 누락과 요청 대응을 검토해야 한다. · 근거: Wireshark User Guide · 4.10 Filtering while capturing",
      "explanationKey": 0,
      "distractorReasons": [
        "수집 누락과 요청 대응을 검토해야 한다.",
        "모든 요청이 실패했다는 증거가 없다.",
        "응답 수는 손실 수가 아니다.",
        "정확한 매칭과 완전한 수집이 전제다."
      ],
      "feedback": [
        "수집 누락과 요청 대응을 검토해야 한다.",
        "모든 요청이 실패했다는 증거가 없다.",
        "응답 수는 손실 수가 아니다.",
        "정확한 매칭과 완전한 수집이 전제다."
      ],
      "misconceptions": [
        "모든 요청이 실패했다는 증거가 없다.",
        "응답 수는 손실 수가 아니다.",
        "정확한 매칭과 완전한 수집이 전제다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "Wireshark User Guide",
        "section": "4.10 Filtering while capturing",
        "url": "https://www.wireshark.org/docs/wsug_html_chunked/ChCapCaptureFilterSection.html",
        "lessonId": "w01-d05/pm",
        "conceptPath": "data/into-week-01.js#w01-d05/pm"
      }
    },
    "W01-D06-Q01": {
      "id": "W01-D06-Q01",
      "skill": "capture-evidence",
      "prompt": "격리 실습에서 A 캡처에 Echo 요청만 보인다. 다음 증거 수집 전에 기록할 항목은?",
      "choices": [
        "관측 위치·필터·방향",
        "방화벽이 차단한 정책 이름 확정",
        "TCP 재전송 횟수의 측정만",
        "운영망 인터페이스의 즉시 변경"
      ],
      "correctIndex": 0,
      "answer": "관측 위치·필터·방향",
      "explanation": "관측 범위를 먼저 명시한다. · 근거: Wireshark User Guide · 6.4 Building Display Filter Expressions",
      "explanationKey": 0,
      "distractorReasons": [
        "관측 범위를 먼저 명시한다.",
        "정책 차단 증거가 없다.",
        "ICMP Echo는 TCP 재전송과 다르다.",
        "격리 실습 범위를 벗어난다."
      ],
      "feedback": [
        "관측 범위를 먼저 명시한다.",
        "정책 차단 증거가 없다.",
        "ICMP Echo는 TCP 재전송과 다르다.",
        "격리 실습 범위를 벗어난다."
      ],
      "misconceptions": [
        "정책 차단 증거가 없다.",
        "ICMP Echo는 TCP 재전송과 다르다.",
        "격리 실습 범위를 벗어난다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "capture-evidence",
      "source": {
        "title": "Wireshark User Guide",
        "section": "6.4 Building Display Filter Expressions",
        "url": "https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html",
        "lessonId": "w01-d06/",
        "conceptPath": "data/into-week-01.js#w01-d06/"
      }
    },
    "W01-D06-Q02": {
      "id": "W01-D06-Q02",
      "skill": "icmp-fields",
      "prompt": "같은 링크의 합성 캡처에서 .10→.20 Echo 요청의 정상 응답을 분석한다. IPv4 주소 방향은?",
      "choices": [
        ".10 → .20으로 그대로 유지",
        ".1 → .20으로 게이트웨이 변경",
        ".20 → .10",
        "IPv4 주소가 응답에서 사라짐"
      ],
      "correctIndex": 2,
      "answer": ".20 → .10",
      "explanation": "응답의 출발지와 목적지가 반대로 바뀐다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 2,
      "distractorReasons": [
        "요청 방향과 혼동했다.",
        "같은 링크의 두 호스트 사례다.",
        "응답의 출발지와 목적지가 반대로 바뀐다.",
        "ICMP는 IPv4 안에서 운반된다."
      ],
      "feedback": [
        "요청 방향과 혼동했다.",
        "같은 링크의 두 호스트 사례다.",
        "응답의 출발지와 목적지가 반대로 바뀐다.",
        "ICMP는 IPv4 안에서 운반된다."
      ],
      "misconceptions": [
        "요청 방향과 혼동했다.",
        "같은 링크의 두 호스트 사례다.",
        "ICMP는 IPv4 안에서 운반된다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "icmp-fields",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-d06/",
        "conceptPath": "data/into-week-01.js#w01-d06/"
      }
    },
    "APPLY-W01-w01-d06/": {
      "id": "APPLY-W01-w01-d06/",
      "skill": "condition-transfer",
      "prompt": "두 링크의 가상 실습에서 서버 측 Echo 요청 수신·응답 송신을 확인했다. PC 캡처에는 같은 응답이 없다. 다음 검증은?",
      "choices": [
        "서버의 최초 요청 수신만 반복 검증",
        "반환 구간·PC 수집 조건",
        "합성 파일의 예상 결과를 실측으로 기록",
        "PC의 TCP 443 서비스 포트 변경"
      ],
      "correctIndex": 1,
      "answer": "반환 구간·PC 수집 조건",
      "explanation": "이미 확인한 요청 수신 이후를 조사한다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 1,
      "distractorReasons": [
        "응답 송신까지 확인한 증거를 이용하지 않는다.",
        "이미 확인한 요청 수신 이후를 조사한다.",
        "합성과 실제 관측을 구별한다.",
        "ICMP 반환 경로 검증과 다르다."
      ],
      "feedback": [
        "응답 송신까지 확인한 증거를 이용하지 않는다.",
        "이미 확인한 요청 수신 이후를 조사한다.",
        "합성과 실제 관측을 구별한다.",
        "ICMP 반환 경로 검증과 다르다."
      ],
      "misconceptions": [
        "응답 송신까지 확인한 증거를 이용하지 않는다.",
        "합성과 실제 관측을 구별한다.",
        "ICMP 반환 경로 검증과 다르다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-d06/",
        "conceptPath": "data/into-week-01.js#w01-d06/"
      }
    },
    "W01-R-Q01": {
      "id": "W01-R-Q01",
      "skill": "next-hop-mac",
      "prompt": "PC .10/24에서 기본 경로 .1을 사용해 원격 서버 198.51.100.20으로 보낸다. ARP 캐시 미스 때 대상 IPv4는?",
      "choices": [
        "192.0.2.1",
        "198.51.100.20 (최종 서버)",
        "192.0.2.10 (송신 PC)",
        "255.255.255.255 (제한 브로드캐스트)"
      ],
      "correctIndex": 0,
      "answer": "192.0.2.1",
      "explanation": "선택된 다음 홉 주소를 해석한다. · 근거: RFC 826 · Packet Generation; Packet Reception",
      "explanationKey": 0,
      "distractorReasons": [
        "선택된 다음 홉 주소를 해석한다.",
        "직접 연결 링크에 있지 않다.",
        "송신자 IP다.",
        "ARP 대상 IPv4와 Ethernet 브로드캐스트를 혼동했다."
      ],
      "feedback": [
        "선택된 다음 홉 주소를 해석한다.",
        "직접 연결 링크에 있지 않다.",
        "송신자 IP다.",
        "ARP 대상 IPv4와 Ethernet 브로드캐스트를 혼동했다."
      ],
      "misconceptions": [
        "직접 연결 링크에 있지 않다.",
        "송신자 IP다.",
        "ARP 대상 IPv4와 Ethernet 브로드캐스트를 혼동했다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "next-hop-mac",
      "source": {
        "title": "RFC 826",
        "section": "Packet Generation; Packet Reception",
        "url": "https://datatracker.ietf.org/doc/html/rfc826",
        "lessonId": "w01-review/",
        "conceptPath": "data/into-week-01.js#w01-review/"
      }
    },
    "W01-R-Q02": {
      "id": "W01-R-Q02",
      "skill": "encapsulation",
      "prompt": "합성 ping 파일에서 Ethernet II → IPv4(Protocol=1) → Type 8/Code 0이 보인다. IPv4 내부 메시지는?",
      "choices": [
        "ICMP Echo Reply 응답 메시지",
        "TCP 연결 시작 제어 세그먼트",
        "ICMP Echo Request",
        "UDP 서비스 전송 데이터그램"
      ],
      "correctIndex": 2,
      "answer": "ICMP Echo Request",
      "explanation": "프로토콜 1과 유형 8은 IPv4 Echo 요청이다. · 근거: RFC 792 · Echo or Echo Reply Message",
      "explanationKey": 2,
      "distractorReasons": [
        "응답은 유형 0이다.",
        "TCP의 IP 프로토콜 번호는 6이다.",
        "프로토콜 1과 유형 8은 IPv4 Echo 요청이다.",
        "UDP 프로토콜 번호는 17이다."
      ],
      "feedback": [
        "응답은 유형 0이다.",
        "TCP의 IP 프로토콜 번호는 6이다.",
        "프로토콜 1과 유형 8은 IPv4 Echo 요청이다.",
        "UDP 프로토콜 번호는 17이다."
      ],
      "misconceptions": [
        "응답은 유형 0이다.",
        "TCP의 IP 프로토콜 번호는 6이다.",
        "UDP 프로토콜 번호는 17이다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "encapsulation",
      "source": {
        "title": "RFC 792",
        "section": "Echo or Echo Reply Message",
        "url": "https://datatracker.ietf.org/doc/html/rfc792",
        "lessonId": "w01-review/",
        "conceptPath": "data/into-week-01.js#w01-review/"
      }
    },
    "APPLY-W01-w01-review/": {
      "id": "APPLY-W01-w01-review/",
      "skill": "condition-transfer",
      "prompt": "PC .10에서 서버 198.51.100.20으로 가는 패킷이 주소 변환 없는 R1을 한 번 정상 통과했다. TTL이 1 감소할 때 맞는 관측은?",
      "choices": [
        "목적지 IP가 R1로 변경되고 TTL은 유지",
        "목적지 IP 유지·TTL 감소·MAC 변경",
        "목적지 MAC이 양쪽에서 같고 TTL은 초기화",
        "Ethernet 주소가 삭제되고 IP 목적지도 삭제"
      ],
      "correctIndex": 1,
      "answer": "목적지 IP 유지·TTL 감소·MAC 변경",
      "explanation": "네트워크 목적지와 링크 헤더 역할이 다르다. · 근거: RFC 1812 · 5.2.4.3; 5.3.1",
      "explanationKey": 1,
      "distractorReasons": [
        "일반 라우팅과 주소 변환을 혼동했다.",
        "네트워크 목적지와 링크 헤더 역할이 다르다.",
        "출력 링크의 새 프레임과 TTL 처리를 무시했다.",
        "전달에는 두 헤더가 필요하다."
      ],
      "feedback": [
        "일반 라우팅과 주소 변환을 혼동했다.",
        "네트워크 목적지와 링크 헤더 역할이 다르다.",
        "출력 링크의 새 프레임과 TTL 처리를 무시했다.",
        "전달에는 두 헤더가 필요하다."
      ],
      "misconceptions": [
        "일반 라우팅과 주소 변환을 혼동했다.",
        "출력 링크의 새 프레임과 TTL 처리를 무시했다.",
        "전달에는 두 헤더가 필요하다."
      ],
      "bloom": "Apply",
      "kind": "scenario",
      "competency": "condition-transfer",
      "source": {
        "title": "RFC 1812",
        "section": "5.2.4.3; 5.3.1",
        "url": "https://datatracker.ietf.org/doc/html/rfc1812",
        "lessonId": "w01-review/",
        "conceptPath": "data/into-week-01.js#w01-review/"
      }
    }
  },
  "provenance": {
    "conceptCommit": "0efc0f82da25e8c472fde73585b4de053387629a",
    "intoUpstream": "1ca1b0dc8405d5e0b458c72ad91582b143cd67fc",
    "sourceReview": "author source pages and concept draft read; independent semantic review pending"
  }
};
