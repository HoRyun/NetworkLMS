'use strict';
window.academyArchitectureData = {
  "modules": [
    [
      "01",
      "구성도 읽기와 이중화 계층",
      40,
      "물리·논리·서비스 관점의 구성도를 구분한다.",
      [
        [
          "구성도 4종",
          "물리 구성도는 장비·케이블, L2(Layer 2, 데이터 링크 계층) 구성도는 VLAN·LAG, L3(Layer 3, 네트워크 계층) 구성도는 서브넷·다음 홉·VIP, 보안 구성도는 존·정책·세션을 나타낸다. 같은 선이라도 의미가 다르다."
        ],
        [
          "이중화의 네 축",
          "링크는 멤버 포트 장애, 장비는 섀시 장애, 경로는 다음 홉 장애, 서비스는 상태와 서비스 연속성을 다룬다. 하나가 다른 기능을 대체하지 않는다."
        ],
        [
          "장애 도메인",
          "Failure domain은 하나의 원인으로 함께 영향받는 범위다. 케이블이 두 개여도 섀시·라인카드·전원·물리 경로를 공유할 수 있다. N−1 상태의 잔여 용량도 고려한다."
        ],
        [
          "설계 문서 읽기",
          "선이 물리 연결인지, 논리 집성인지, 라우팅 인접성인지 구분한다. 이중화와 동시 전달 여부는 별개이며 장비 명칭만으로 설정 소유자를 단정하지 않는다."
        ]
      ],
      [
        "가상 설계에서 물리·L2·L3·서비스 그림을 따로 그려 설명한다.",
        "두 링크가 공유할 수 있는 장애 도메인 두 가지를 제시한다."
      ],
      [
        [
          "두 케이블과 두 장비가 있으면 무중단인가?",
          "아니다. 경로 수렴, 세션 상태, 장애 도메인 독립성, 잔여 용량 등의 조건도 필요하다."
        ],
        [
          "L2와 L3 구성도에 무엇을 기록하는가?",
          "L2는 VLAN·LAG·브리지 도메인, L3는 서브넷·다음 홉·라우팅 인접성·VIP를 기록한다."
        ],
        [
          "수동 패치패널은 IP 홉인가?",
          "아니다. 일반 수동 패치패널은 물리 회선만 연결한다."
        ]
      ]
    ],
    [
      "02",
      "LACP · Port-channel · 물리 링크",
      65,
      "집성의 협상·해시·다중 섀시 조건을 설명한다.",
      [
        [
          "집성의 원리",
          "LACP(Link Aggregation Control Protocol, 링크 집성 제어 프로토콜)는 양단의 집성 가능성을 확인하고 멤버를 관리한다. LAG(Link Aggregation Group)는 집성 그룹, Po(Port-channel)는 일부 장비의 논리 인터페이스 명칭이다. 표준 계열은 IEEE 802.1AX이며 802.3ad는 역사적 명칭이다."
        ],
        [
          "Active와 Passive",
          "Active는 협상을 시작하고 Passive는 상대 요청에 응답한다. 양쪽 Passive이면 일반적으로 협상을 시작하지 않는다. Actor는 로컬, Partner는 상대 시스템이다. Synchronization·Collecting·Distributing은 멤버 전달 상태의 단서다."
        ],
        [
          "해시와 용량",
          "일반 집성은 MAC·IP·전송계층 포트 등의 해시로 멤버를 선택한다. 2×10Gbps는 이상적 다중 흐름 총합 20Gbps급이지만 단일 흐름은 보통 한 멤버에 매핑된다. 일부 멤버 소실 시 재배치와 혼잡 가능성이 있다."
        ],
        [
          "다중 섀시",
          "독립 장비 두 대에 연결한 링크를 무조건 한 LAG로 묶을 수 없다. Stack, MLAG(Multi-Chassis Link Aggregation Group), Cisco vPC(virtual Port Channel) 같은 공통 논리 집성 시스템이나 별도의 LAG와 L3 경로 설계가 필요하다."
        ],
        [
          "정상 조건",
          "물리 Up, LACP 협상, 전달 가능, Po Up은 별개다. min-links=2이면 두 멤버 중 하나 소실 시 Po 전체가 Down될 수 있다. VLAN·MTU·속도·집성 정책의 일관성도 확인한다."
        ]
      ],
      [
        "Cisco 계열 가상 장비: show etherchannel summary / show port-channel summary, show lacp neighbor. 제품별 명령 차이를 확인한다.",
        "물리 상태와 집성 상태, 오류 카운터를 구분하고 2×10Gbps의 N−1 용량을 설명한다."
      ],
      [
        [
          "2×10Gbps Po에서 한 TCP 흐름은 반드시 20Gbps인가?",
          "아니다. 일반적인 해시는 한 흐름을 한 멤버에 배정한다."
        ],
        [
          "독립 스위치 두 대에 하나의 LACP 그룹을 연결하는 조건은?",
          "Stack·MLAG·vPC 등 공통 논리 집성 시스템을 지원해야 한다. 아니면 독립 집성 설계를 검토한다."
        ],
        [
          "min-links=2에서 멤버 하나가 Down되면?",
          "최소 활성 멤버 조건 미달로 Po 전체가 Down될 수 있다."
        ]
      ]
    ],
    [
      "03",
      "VRRP · 가상 게이트웨이",
      55,
      "VIP·실제 IP·역할 선출·추적을 구별한다.",
      [
        [
          "가상 라우터",
          "VRRP(Virtual Router Redundancy Protocol, 가상 라우터 이중화 프로토콜)는 공통 VIP(Virtual IP Address)와 가상 MAC으로 기본 게이트웨이 역할을 제공한다. 물리 라우터 IP에 직접 의존하는 문제를 완화한다. 표준 VRRPv3는 RFC 9568이다."
        ],
        [
          "역할과 그룹",
          "VRID(Virtual Router Identifier)는 그룹 식별자다. 그룹마다 Active(구 문서 Master)가 역할을 수행하고 Backup이 대기한다. 우선순위·광고·Preemption(선점)이 역할 결정에 관여한다."
        ],
        [
          "가상 예제",
          "문서용 192.0.2.0/24에서 호스트 .10, 라우터 A .2, B .3, VIP .1을 가정한다. 원격 목적지의 다음 홉은 .1이고 ARP(Address Resolution Protocol)로 가상 MAC을 알아낸다. 전환 후에도 설정된 VIP는 동일하다."
        ],
        [
          "추적과 수렴",
          "Active가 살아 있어도 상위 경로는 비정상일 수 있다. 지원 장비의 인터페이스/경로 추적은 역할 결정에 영향을 줄 수 있다. 광고 타이머만으로 전체 서비스 복구 시간을 결정할 수 없다."
        ]
      ],
      [
        "가상 장비에서 show vrrp 또는 show vrrp brief, show ip arp의 역할·VIP·우선순위를 읽는다.",
        "VIP와 물리 IP를 그려 보고 종단 서비스 정상의 별도 근거를 설명한다."
      ],
      [
        [
          "기본 게이트웨이는 A의 실제 IP인가 VIP인가?",
          "예제에서는 VIP .1이다."
        ],
        [
          "Active가 살아 있는데 서비스가 실패하는 이유는?",
          "상위 경로·정책·서비스 문제를 VRRP가 모두 감지하지는 못한다."
        ],
        [
          "VRRP가 최적 경로를 계산하는가?",
          "아니다. 가상 라우터 역할 선출이며 경로 계산은 별도 라우팅 기능이다."
        ]
      ]
    ],
    [
      "04",
      "ECMP · 경로 분산",
      50,
      "LACP와 ECMP의 계층 및 해시 대상을 비교한다.",
      [
        [
          "동일 비용 경로",
          "ECMP(Equal-Cost Multi-Path, 동일 비용 다중 경로)는 동등한 최적 경로를 복수 설치해 전달할 수 있는 기능이다. 정적 경로나 OSPF 등이 후보를 제공하며 경로 유형·최대 경로 수·장비 지원이 영향을 준다."
        ],
        [
          "두 단계 선택",
          "ECMP는 L3 다음 홉을 선택하고 해당 출력이 Po라면 집성 해시가 물리 멤버를 선택할 수 있다. 한 LAG에 여러 링크가 있다는 사실만으로 여러 L3 다음 홉이 있는 것은 아니다."
        ],
        [
          "RIB와 FIB",
          "RIB(Routing Information Base, 라우팅 정보 베이스)는 제어 평면의 경로 정보, FIB(Forwarding Information Base, 전달 정보 베이스)는 실제 전달 정보다. 경로의 설치 및 전달 여부를 구분한다."
        ],
        [
          "분산과 비대칭",
          "일반 흐름 해시는 50:50 분산을 보장하지 않는다. 왕복 경로는 독립적으로 선택될 수 있으며 상태 기반 처리와의 호환은 별도 조건이다."
        ]
      ],
      [
        "가상 라우터에서 show ip route, Cisco 계열 show ip cef로 복수 경로와 전달 정보의 의미를 비교한다.",
        "서로 다른 흐름이 동일 멤버에 매핑될 수 있는 이유를 설명한다."
      ],
      [
        [
          "Po와 ECMP 두 경로는 어떻게 다른가?",
          "Po는 여러 물리 멤버를 논리 링크로 묶고 ECMP는 L3에서 동등 비용 경로를 선택한다."
        ],
        [
          "두 경로는 항상 정확히 절반씩 사용하는가?",
          "아니다. 흐름 수·크기·해시 구현에 따라 편차가 생긴다."
        ],
        [
          "RIB의 복수 경로만 보면 충분한가?",
          "아니다. FIB 설치 및 실제 전달도 별도로 확인한다."
        ]
      ]
    ],
    [
      "05",
      "OSPF Area · 인접성 · 물리 접속",
      75,
      "동적 경로 계산과 물리 접속을 독립적으로 이해한다.",
      [
        [
          "링크 상태 라우팅",
          "OSPF(Open Shortest Path First, 개방형 최단 경로 우선)는 IGP(Interior Gateway Protocol)다. Hello로 이웃을 발견하고 LSA(Link-State Advertisement)를 교환해 LSDB(Link-State Database)를 구성하며 SPF(Shortest Path First) 계산으로 경로를 구한다."
        ],
        [
          "Area와 경계",
          "Area는 링크 상태 정보 관리 범위를 나눈 논리 영역이다. Area 0은 백본, ABR(Area Border Router)은 영역 경계 라우터, ASBR(Autonomous System Boundary Router)은 외부 경로를 들여오는 라우터다."
        ],
        [
          "인접성 상태",
          "대표 흐름은 Down → Init → 2-Way → ExStart → Exchange → Loading → Full이다. Broadcast 유형의 DROther끼리 2-Way는 정상일 수 있다. DR/BDR은 지정/백업 지정 라우터이며 Point-to-Point에서는 일반적으로 선출하지 않는다."
        ],
        [
          "비용 계산",
          "가상의 경로 A-B-D 비용 10+20, A-C-D 비용 15+15는 각각 30이다. 경로 유형·장비 조건이 맞으면 ECMP가 가능하다. 참조 대역폭과 수동 비용 설정을 구분한다."
        ],
        [
          "물리 접속",
          "수동 패치패널은 광/구리 회선을 연결할 뿐 OSPF 피어가 아니다. 포트 Up만으로 Area·타이머·인증·MTU·네트워크 유형 등의 인접성 조건이 충족되지는 않는다."
        ]
      ],
      [
        "가상 Cisco 장비에서 show ip ospf neighbor, show ip ospf interface, show ip ospf database, show ip route ospf의 출력 목적을 비교한다.",
        "위 가상 비용 예제의 동등 비용 조건을 계산한다."
      ],
      [
        [
          "Area 0의 역할은?",
          "다중 영역 OSPF의 백본 영역이다."
        ],
        [
          "2-Way는 항상 장애인가?",
          "아니다. Broadcast에서 DROther 사이의 2-Way는 정상일 수 있다."
        ],
        [
          "물리 Up이면 Full인가?",
          "아니다. 영역·타이머·인증·MTU 등 인접성 조건을 확인해야 한다."
        ]
      ]
    ],
    [
      "06",
      "Multi-VRRP · mVRRP 구분",
      55,
      "독립 다중 그룹과 제품별 연동 기능을 구분한다.",
      [
        [
          "용어 구분",
          "Multi-VRRP는 여러 독립 VRRP 그룹 운용을 뜻할 수 있다. 일부 제품에서 mVRRP는 Management VRRP 등 대표 그룹에 서비스 그룹을 연동하는 기능이다. 벤더 문서와 제품별 설정 의미를 확인한다."
        ],
        [
          "독립 그룹",
          "가상 VLAN X의 그룹 10은 A Active/B Backup, VLAN Y의 그룹 20은 B Active/A Backup으로 운용할 수 있다. 같은 그룹에 두 Active를 두는 것과 다르다."
        ],
        [
          "대표 그룹 연동",
          "제품별 구현에서는 대표 그룹의 역할이 변하면 연동된 서비스 그룹이 함께 상태를 바꾼다. 역할 일관성과 상태 관리 부담을 고려하는 구조이며 지원 범위와 종속 관계는 다르다."
        ],
        [
          "역할과 서비스",
          "게이트웨이 그룹의 VIP 소유권, 경로 선택, 방화벽 세션 동기화는 별개의 개념이다. 약어만 보고 기능의 위치나 실제 동작을 추정하지 않는다."
        ]
      ],
      [
        "공식 제품 문서에서 Multi와 Management 표기, VRID·VIP·역할·그룹 연동 여부의 의미를 비교한다.",
        "두 독립 그룹의 역할 표를 그려 설명한다."
      ],
      [
        [
          "그룹 10은 A Active, 그룹 20은 B Active이면 위반인가?",
          "아니다. 독립 그룹별 역할 분산은 가능하다."
        ],
        [
          "mVRRP는 항상 Multiple VRRP인가?",
          "아니다. 제품별 Management VRRP 계열 기능일 수 있다."
        ],
        [
          "VRRP 그룹 전환이 세션 동기화인가?",
          "아니다. 가상 주소 역할 전환과 세션 동기화는 별개다."
        ]
      ]
    ],
    [
      "07",
      "Firewall HA · 세션과 보안 경계",
      70,
      "역할 전환과 서비스 연속성의 차이를 설명한다.",
      [
        [
          "상태 기반 검사",
          "Stateful Firewall은 연결 상태를 기록하고 정책에 따라 전달 여부를 판단한다. TCP(Transmission Control Protocol) 세션에는 주소·포트·프로토콜·상태 등이 관여하며 NAT 사용 시 변환 상태도 고려한다."
        ],
        [
          "HA 모드",
          "HA(High Availability, 고가용성)는 Active/Passive(활성/대기), Active/Active(활성/활성) 등으로 구성될 수 있다. 각 모드의 처리 방식과 역할은 제품과 설계에 따라 다르다."
        ],
        [
          "독립적 기능",
          "Heartbeat(생존 확인), 설정 동기화, 세션 동기화, 링크/경로 모니터링은 서로 다른 기능이다. 역할 전환 성공이 모든 기존 연결 유지를 보장하지 않는다."
        ],
        [
          "비대칭",
          "왕복 경로가 달라도 동일 상태 처리 영역을 거치거나 제품이 비대칭을 지원하면 정상일 수 있다. 상태 검사를 임의로 끄지 않고 지원 설계와 정책을 확인한다."
        ],
        [
          "서비스 검증",
          "신규 연결과 기존 연결, 동기화 상태, 정책, 종단 서비스는 각각 다른 정상 근거다. Failback(원래 역할 복귀)은 승인된 정책을 따른다."
        ]
      ],
      [
        "벤더 공식 문서에서 HA 역할, 세션 동기화 범위 및 지원 모드를 읽는다.",
        "가상 환경에서 신규 연결 성공과 기존 연결 유지의 차이를 설명한다."
      ],
      [
        [
          "HA가 정상인데 기존 TCP 연결이 끊길 수 있는가?",
          "가능하다. 동기화 범위, 전환 중 손실, 경로 수렴, 앱 재시도 등의 영향이 있다."
        ],
        [
          "Active/Active는 반드시 50:50인가?",
          "아니다. 역할·세션 소유권·경로·설계에 따라 달라진다."
        ],
        [
          "비대칭 경로는 항상 오류인가?",
          "아니다. 상태 처리 및 제품 지원 조건에 따라 달라진다."
        ]
      ]
    ],
    [
      "08",
      "통합 패킷 흐름 · 파일 서비스",
      65,
      "왕복 전달과 계층별 주소 변화를 이해한다.",
      [
        [
          "NAS 서비스",
          "NAS(Network Attached Storage, 네트워크 연결 스토리지)는 파일 서비스를 제공한다. SMB(Server Message Block)와 NFS(Network File System)가 대표적이다. 네트워크 이중화와 스토리지 데이터/컨트롤러 이중화는 별개다."
        ],
        [
          "가상 원격 요청",
          "독립적인 문서용 주소 예시 192.0.2.10 → 198.51.100.20에서 송신자는 원격 목적지를 판단하고 기본 게이트웨이 MAC을 ARP로 확인한다. 라우터는 FIB로 다음 홉을 조회한다."
        ],
        [
          "라우팅과 주소",
          "NAT가 없는 IPv4 라우팅에서는 목적 IP가 유지되며 새 링크의 L2 주소가 정해지고 TTL(Time To Live)이 감소한다. 순수 L2 스위칭은 일반적으로 IP TTL을 감소시키지 않는다."
        ],
        [
          "응답과 검증",
          "역방향은 독립적으로 결정된다. 구성도의 화살표만으로 서비스 개시 방향이나 필수 경로를 알 수 없다. ping 성공은 ICMP 성공이지 파일 서비스의 정상 증거가 아니다."
        ]
      ],
      [
        "문서용 주소 예제에서 출발·목적 IP, 다음 홉, 목적 MAC, TTL의 변화를 말한다.",
        "ICMP 검사와 TCP 애플리케이션 검사의 의미를 구분한다."
      ],
      [
        [
          "라우팅 홉에서 IP와 MAC은 어떻게 변하는가?",
          "NAT가 없으면 종단 IP는 유지되고 다음 링크에 맞춰 L2 MAC이 바뀌며 TTL은 감소한다."
        ],
        [
          "NAS가 VRRP나 OSPF를 직접 수행한다고 단정할 수 있는가?",
          "아니다. 기능의 위치와 장비 지원을 확인해야 한다."
        ],
        [
          "ping 성공이면 SMB/NFS도 정상인가?",
          "아니다. 정책·서비스 포트·인증·서버 상태는 별도 검증이 필요하다."
        ]
      ]
    ],
    [
      "09",
      "장애 분석 · 미들급 판단",
      75,
      "사실·가설·영향·복구 증거를 구조화한다.",
      [
        [
          "사실과 가설",
          "관측 사실, 가능한 원인, 필요한 추가 근거를 분리한다. 단일 로그나 한 시점 상태만으로 원인을 확정하지 않는다."
        ],
        [
          "수렴",
          "Convergence(수렴)는 계층별 상태가 변화 후 일관된 상태로 이동하는 과정이다. 여러 계층의 수렴은 병렬 또는 순차일 수 있으므로 타이머 하나로 전체 복구 시간을 계산할 수 없다."
        ],
        [
          "분류 틀",
          "격리된 학습 환경에서 물리·집성/VLAN·게이트웨이·라우팅·보안 정책 및 세션·종단 서비스를 별도 상태로 분류한다. 이는 특정 운영망의 장애 대응 절차가 아니다."
        ],
        [
          "측정 기준",
          "가상 실습에서는 손실, 회복 시간, 잔여 대역폭, 신규/기존 연결, 역할 안정성을 평가한다. SLA(Service Level Agreement), RTO(Recovery Time Objective), RPO(Recovery Point Objective)는 서비스/데이터 기준이며 단순 링크 수렴과 다르다."
        ],
        [
          "변경 통제",
          "운영 장비에서 임의 장애 유발·설정 변경을 수행하지 않는다. 실제 구성·주소·로그는 공개 학습 사이트에 입력하지 않는다."
        ]
      ],
      [
        "가상의 증상을 사실 → 영향 → 근거 → 가설 → 확인 → 정상 판단으로 정리한다.",
        "서비스 정상과 이중화 여유 정상의 차이를 설명한다."
      ],
      [
        [
          "포트 하나 Down인데 서비스 정상이라면 모두 정상인가?",
          "아니다. 이중화 여유와 잔여 용량이 감소했을 수 있다."
        ],
        [
          "OSPF Full이면 서비스도 정상인가?",
          "아니다. 인접성만의 근거이며 전달과 서비스 상태는 별개다."
        ],
        [
          "복구 확인에 ping 하나면 충분한가?",
          "아니다. 종단 서비스·세션·역할·오류·잔여 용량도 고려한다."
        ]
      ]
    ]
  ],
  "terms": [
    [
      "NAS",
      "Network Attached Storage",
      "네트워크 연결 스토리지"
    ],
    [
      "DC",
      "Data Center",
      "데이터센터; 장비 약어는 제품·문맥에 따라 다름"
    ],
    [
      "L3",
      "Layer 3",
      "네트워크 계층"
    ],
    [
      "FW",
      "Firewall",
      "방화벽"
    ],
    [
      "LACP",
      "Link Aggregation Control Protocol",
      "링크 집성 제어 프로토콜"
    ],
    [
      "LAG",
      "Link Aggregation Group",
      "링크 집성 그룹"
    ],
    [
      "Po",
      "Port-channel",
      "집성 논리 인터페이스"
    ],
    [
      "MLAG",
      "Multi-Chassis Link Aggregation Group",
      "다중 섀시 링크 집성"
    ],
    [
      "vPC",
      "virtual Port Channel",
      "Cisco 가상 포트 채널"
    ],
    [
      "VLAN",
      "Virtual Local Area Network",
      "가상 근거리 통신망"
    ],
    [
      "MTU",
      "Maximum Transmission Unit",
      "최대 전송 단위"
    ],
    [
      "MAC",
      "Media Access Control",
      "매체 접근 제어"
    ],
    [
      "CRC",
      "Cyclic Redundancy Check",
      "순환 중복 검사"
    ],
    [
      "VRRP",
      "Virtual Router Redundancy Protocol",
      "가상 라우터 이중화"
    ],
    [
      "VRID",
      "Virtual Router Identifier",
      "가상 라우터 식별자"
    ],
    [
      "VIP",
      "Virtual IP Address",
      "가상 IP 주소"
    ],
    [
      "mVRRP",
      "Multi / Management VRRP (제품 의존)",
      "다중 그룹 또는 대표 그룹 연동"
    ],
    [
      "ECMP",
      "Equal-Cost Multi-Path",
      "동일 비용 다중 경로"
    ],
    [
      "RIB",
      "Routing Information Base",
      "라우팅 정보 베이스"
    ],
    [
      "FIB",
      "Forwarding Information Base",
      "전달 정보 베이스"
    ],
    [
      "OSPF",
      "Open Shortest Path First",
      "개방형 최단 경로 우선"
    ],
    [
      "IGP",
      "Interior Gateway Protocol",
      "내부 게이트웨이 프로토콜"
    ],
    [
      "LSA",
      "Link-State Advertisement",
      "링크 상태 광고"
    ],
    [
      "LSDB",
      "Link-State Database",
      "링크 상태 데이터베이스"
    ],
    [
      "SPF",
      "Shortest Path First",
      "최단 경로 우선"
    ],
    [
      "ABR",
      "Area Border Router",
      "영역 경계 라우터"
    ],
    [
      "ASBR",
      "Autonomous System Boundary Router",
      "자율 시스템 경계 라우터"
    ],
    [
      "DR",
      "Designated Router",
      "지정 라우터"
    ],
    [
      "BDR",
      "Backup Designated Router",
      "백업 지정 라우터"
    ],
    [
      "HA",
      "High Availability",
      "고가용성"
    ],
    [
      "ARP",
      "Address Resolution Protocol",
      "주소 결정 프로토콜"
    ],
    [
      "NAT",
      "Network Address Translation",
      "네트워크 주소 변환"
    ],
    [
      "TCP",
      "Transmission Control Protocol",
      "전송 제어 프로토콜"
    ],
    [
      "TTL",
      "Time To Live",
      "생존 시간"
    ],
    [
      "SMB",
      "Server Message Block",
      "파일 공유 프로토콜"
    ],
    [
      "NFS",
      "Network File System",
      "네트워크 파일 시스템"
    ],
    [
      "ICMP",
      "Internet Control Message Protocol",
      "인터넷 제어 메시지 프로토콜"
    ],
    [
      "SLA",
      "Service Level Agreement",
      "서비스 수준 협약"
    ],
    [
      "RTO",
      "Recovery Time Objective",
      "복구 시간 목표"
    ],
    [
      "RPO",
      "Recovery Point Objective",
      "복구 시점 목표"
    ],
    [
      "Failover",
      "Failover",
      "대체 경로/장비로 전환"
    ],
    [
      "Failback",
      "Failback",
      "원래 역할로 복귀"
    ],
    [
      "Preemption",
      "Preemption",
      "우선순위 등에 따른 역할 선점"
    ],
    [
      "Heartbeat",
      "Heartbeat",
      "생존 확인 신호"
    ],
    [
      "Convergence",
      "Convergence",
      "변화 이후 일관된 상태로 수렴"
    ],
    [
      "Hash",
      "Hash",
      "헤더 값 등을 이용한 전달 대상 매핑"
    ],
    [
      "Patch panel",
      "Patch panel",
      "수동 물리 회선 접속 패널"
    ]
  ],
  "scenarios": [
    [
      "링크 한 개 상실",
      "가상 LAG의 10Gbps 멤버 두 개 중 하나가 비정상이며 최소 멤버 수는 1이다.",
      "Po는 유지될 수 있지만 잔여 용량은 10Gbps급이다. 일부 흐름 재배치 및 일시 손실 가능성이 있다."
    ],
    [
      "가상 게이트웨이 역할 변화",
      "가상 라우터 그룹에서 적격 Backup이 역할을 승계한다.",
      "VIP는 유지될 수 있다. 실제 서비스 정상은 별개의 근거가 필요하다."
    ],
    [
      "동등 비용 경로 변화",
      "두 독립적인 동등 비용 다음 홉 중 하나가 제외되었다.",
      "FIB 수렴 후 남은 다음 홉을 사용할 수 있다. 분산과 잔여 용량은 달라진다."
    ],
    [
      "가상 HA 역할 변화",
      "활성/대기 방화벽 예시에서 대기 장비가 역할을 승계한다.",
      "새 연결과 기존 연결의 유지 여부는 동기화 범위에 따라 다르다."
    ],
    [
      "복수 상태 변화",
      "독립적인 가상 예제에서 라우팅과 게이트웨이 상태 변화가 같이 관측된다.",
      "시각과 증거를 비교해야 하며 두 사건의 인과관계를 단정하지 않는다."
    ]
  ],
  "refs": [
    [
      "IEEE 802.1AX — Link Aggregation",
      "https://standards.ieee.org/ieee/802.1AX/6768/"
    ],
    [
      "RFC 9568 — VRRPv3",
      "https://www.rfc-editor.org/rfc/rfc9568.html"
    ],
    [
      "RFC 2328 — OSPFv2",
      "https://www.rfc-editor.org/rfc/rfc2328.html"
    ],
    [
      "Juniper — VRRP",
      "https://www.juniper.net/documentation/us/en/software/junos/high-availability/topics/topic-map/vrrp-configuring.html"
    ],
    [
      "Palo Alto — HA Modes",
      "https://docs.paloaltonetworks.com/ngfw/administration/high-availability/ha-modes"
    ],
    [
      "Cisco — Port Channels",
      "https://www.cisco.com/c/en/us/td/docs/switches/datacenter/nexus9000/sw/92x/l2/configuration/guide/b-cisco-nexus-9000-nx-os-interfaces-configuration-guide-92x/b-cisco-nexus-9000-nx-os-interfaces-configuration-guide-92x_chapter_0111.html"
    ]
  ]
};
