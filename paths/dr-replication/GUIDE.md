# DR 복제망 구성도 학습 가이드

> 가상 구성 기준입니다. 주소는 문서용 예시 대역(192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24)만 쓰고, 실제 기관·장비·설정 정보는 담지 않습니다.
> 장비 가정: 스위치(DC 스위치 쌍, L3 스위치 쌍)는 Cisco Nexus(NX-OS), 방화벽은 Cisco ASA입니다. 두 스위치 쌍은 각각 vPC 쌍입니다.
> 학습 페이지: `paths/dr-replication/index.html` · AI 튜터 규칙: `ai/TUTOR.md`

## 1. 목표 (끝에서 거꾸로)

- **비전:** 신입 TA(Technical Architect, 기술 설계 담당)로서 DR(Disaster Recovery, 재해 복구) 복제망 구성도를 CCNA(Cisco Certified Network Associate, 시스코 네트워크 기본 자격)~CCNP(Cisco Certified Network Professional, 시스코 네트워크 전문가 자격) 수준으로 설명하고, 단일 장애 상황의 결과를 근거와 함께 판단한다.
- **졸업 과제:** 단일 장애 시험 계획서의 한 항목(절차, 기대 결과, 확인 명령, 원복, 합격 기준)을 혼자 쓰고, 각 기대 결과가 왜 그렇게 되는지 선배에게 설명한다. (문제 P8)
- **지금 출발점:** 학부 한 학기 네트워크(3년 전) + 최근 한 달 재학습.

## 2. 구성도를 역할 덩어리로 읽기

장비 이름보다 "이 선과 이 쌍이 무엇을 대신하는가"를 먼저 봅니다.

| 구성도 구간 | 하는 일 | 덩어리 |
|---|---|---|
| NAS ↔ DC 스위치 | 같은 네트워크 안 전달 (MAC, VLAN) | 1 |
| NAS ⇉ DC 스위치 쌍 (선 두 개) | 링크·스위치 장애에도 끊기지 않게 | 3 |
| DC 스위치 쌍 사이 peer link·keepalive | 두 스위치를 하나처럼 보이게 | 3 |
| DC 스위치 쌍 ⇉ L3 스위치 쌍 (양쪽 vPC Po11, 4가닥) | 여러 VLAN을 나르는 트렁크를 묶음 하나로 | 1, 3 |
| L3 스위치 쌍 사이 peer link·keepalive | L3 두 대를 묶음 상대 하나로 보이게 | 3 |
| L3 스위치 쌍 (SVI, VRRPv3) | 다른 네트워크로 넘기는 게이트웨이를 두 대로, vPC라 두 대 모두 전달 | 2, 4 |
| L3 스위치 → 방화벽 (routed port, OSPF) | 목적지까지 경로를 스스로 계산 | 2, 5 |
| 방화벽 쌍 (failover·state link) | 연결 상태를 지키며 검사 장비를 두 대로 | 6 |
| DR 회선 → DR센터 NAS | 데이터를 다른 곳에도 있게 | 7 |

## 3. 덩어리와 순서

```mermaid
flowchart LR
  C1[1 한 네트워크 안 L2] --> C2[2 다른 네트워크로 L3]
  C1 --> C3[3 링크 이중화 LACP·vPC]
  C2 --> C4[4 게이트웨이 이중화 VRRP]
  C2 --> C5[5 경로 OSPF]
  C5 --> C6[6 방화벽 HA]
  C2 --> C7[7 스토리지 복제]
  C3 & C4 & C6 & C7 --> P[8 통합 단일 장애 판단]
```

1. **한 네트워크 안에서 프레임 보내기** — MAC(Media Access Control, 매체 접근 제어) 학습과 플러딩, VLAN(Virtual LAN, 가상 랜), 802.1Q 트렁크와 native VLAN
2. **다른 네트워크로 넘어가기** — 서브넷 판단, 기본 게이트웨이, ARP(Address Resolution Protocol, 주소 결정 프로토콜), 목적 IP 유지·MAC 교체·TTL(Time To Live, 생존 시간) 감소, SVI(Switch Virtual Interface, 스위치 가상 인터페이스)와 routed port
3. **선을 두 개로: 링크 이중화** — L2 루프와 STP(Spanning Tree Protocol), LACP(Link Aggregation Control Protocol, 링크 집성 제어 프로토콜)와 Port-channel, 흐름 단위 분배, vPC(virtual Port Channel, 가상 포트 채널), DC 스위치 쌍과 L3 스위치 쌍 사이 양쪽 vPC, NX-OS 기본 STP인 Rapid PVST+(Rapid Per-VLAN Spanning Tree Plus, VLAN별 빠른 스패닝 트리)
4. **게이트웨이를 두 대로** — VRRP(Virtual Router Redundancy Protocol, 가상 라우터 이중화 프로토콜), VIP(가상 IP), 가상 MAC, 우선순위·preempt, mVRRP, NX-OS의 VRRPv3와 vPC 양쪽 전달(Backup도 가상 MAC 패킷을 전달)
5. **경로를 스스로 찾기** — 가장 긴 일치, OSPF(Open Shortest Path First, 최단 경로 우선) 이웃·LSDB·SPF·비용, ECMP(Equal-Cost Multi-Path, 동일 비용 다중 경로)
6. **방화벽 두 대** — 상태 기반 세션, Active/Standby, failover link·state link, stateful failover
7. **복제 흐름이 망을 건너는 방식** — 복제는 NAS-A와 NAS-B 사이의 TCP(Transmission Control Protocol, 전송 제어 프로토콜) 연결이고 앞 구간을 모두 지남, 방화벽 정책과 세션, 회선 대역과 RTT(Round-Trip Time, 왕복 지연)·TCP 창 크기가 정하는 처리량. 이 경로는 데이터 복제망을 다루며, 서비스 전환과 RPO·RTO 같은 복구 목표는 범위 밖입니다.
8. **통합 단일 장애 판단** — 답 없는 문제 10개를 대화로 풉니다.

### 왜 이 순서인가

- **1·2가 바닥입니다.** VRRP가 붕 뜨는 이유 대부분은 VRRP가 아니라 "게이트웨이 IP와 그 MAC을 ARP로 찾는다"가 아직 한 덩어리가 아니기 때문입니다. VRRP는 그 IP와 MAC을 두 대가 나눠 맡는 기술입니다.
- **3은 1만 있으면 됩니다.** 링크 이중화는 L2 이야기라 L3 없이도 이해됩니다.
- **6은 5 뒤입니다.** 방화벽 전환 뒤 무엇이 다시 맞춰지는지(경로, 세션)를 보려면 경로 계산을 먼저 알아야 합니다.
- **7은 마지막 개념입니다.** 복제 트래픽은 앞 구간을 전부 지나므로, 복제 장애를 판단하려면 1~6이 모두 필요합니다.

## 4. 기존 구성도 학습 회차와 연결

| 덩어리 | 기존 회차 |
|---|---|
| 1 | 01 구성도 읽기와 이중화 계층 |
| 2 | 08 통합 패킷 흐름 |
| 3 | 02 LACP·Port-channel |
| 4 | 03 VRRP, 06 Multi-VRRP |
| 5 | 04 ECMP, 05 OSPF |
| 6 | 07 Firewall HA |
| 7 | 08 파일 서비스, 09 장애 분석 |

## 5. 수준과 진행 방식

| 수준 | 뜻 | 올라가는 조건 (페이지 기준) |
|---|---|---|
| 0 처음 | 기초 설명부터 | — |
| 1 기본 앎 | 용어와 기본 동작을 안다 | 진단 문항을 "확실해요"로 맞히거나 2문항 모두 맞힘 |
| 2 설명 가능 | 내 말로 설명한다 | 내 말 설명 40자 이상 + 3개 요소 자기 점검, 또는 AI 점검 "통과" |
| 3 판단 가능 | 조건이 바뀐 상황을 판단한다 | 설명 가능 상태에서 판단 문제를 "확실해요"로 맞힘 |

한 덩어리를 공부하는 흐름:

1. **진단** — 맞는지와 함께 확실한지를 봅니다. "확실했는데 틀림"이 가장 고치기 좋은 지점입니다.
2. **설명** — 한 줄 요약 → 왜 있나 → 전체 구조 → 새 용어 → 구성도에서.
3. **예시** — 단계를 펼치기 전에 다음 일을 먼저 예측합니다.
4. **점검** — 2문항 + 내 말로 설명 → 3개 요소 자기 점검(또는 AI 점검).
5. **판단** — 조건이 바뀐 문제 하나.
6. **인출 복습** — 설명 가능 뒤 1·3·7·14일 간격으로 한 문항씩 다시 꺼냅니다.
7. **아직 설명 못 하는 개념** 목록에 막힌 용어를 적어 두면 AI 튜터가 거기부터 다룹니다.

7개 덩어리가 모두 설명 가능(2) 이상이면 문제 단계가 열립니다. 문제에는 정답이 없습니다. 초안을 쓰고, AI나 Claude Duet 대화에서 질문을 주고받으며 빠진 요소를 스스로 채웁니다.

## 6. 첫 주 계획 (예시)

| 날 | 할 일 |
|---|---|
| 1일 | 진단 7문항, 덩어리 1 설명·예시 |
| 2일 | 덩어리 1 점검·내 말 설명, 덩어리 2 설명 |
| 3일 | 덩어리 2 예시·점검 (ARP와 게이트웨이를 한 덩어리로) |
| 4일 | 덩어리 1 인출 복습, 덩어리 3 |
| 5일 | 덩어리 4 (VRRP) — 2와 묶어서 설명해 보기 |
| 주말 | 구성도 지도 탭에서 선마다 "이것이 끊기면?"에 한 줄씩 답해 보기 |

## 7. 이 경로 다음: CCNA에서 CCNP로

- **CCNA 쪽으로 넓히기:** STP 루트 선출과 포트 역할, 서브넷 계산, 정적 경로, ACL(Access Control List, 접근 제어 목록)과 NAT(Network Address Translation, 네트워크 주소 변환), FHRP(First Hop Redundancy Protocol, 첫 홉 이중화 프로토콜) 비교(HSRP·VRRP).
- **CCNP 쪽으로 깊게:** OSPF LSA 유형과 Area 설계, BFD(Bidirectional Forwarding Detection, 양방향 전달 감지), vPC 세부 동작(peer-gateway, orphan port), 방화벽 Active/Active와 비대칭 경로, QoS(Quality of Service, 서비스 품질), BGP(Border Gateway Protocol) 기초.
- 시험 범위는 Cisco 공식 시험 주제 목록(exam topics)으로 확인합니다. 이 경로는 시험 대비가 아니라 실무 구성도 이해를 먼저 둡니다.

## 8. 출처

- RFC 6820 §2 (플러딩과 주소 학습), RFC 826 (ARP), RFC 1812 §2.3 (TTL)
- RFC 9568 (VRRPv3): 가상 MAC 형식, 기본 우선순위 100, Preempt 기본값, Active_Down_Interval, ARP 응답 규칙
- RFC 2328 (OSPFv2): 인터페이스 비용, 동일 비용 다중 경로, adjacency
- Cisco Catalyst 9300 IOS XE 17.15 Layer 2 구성 가이드 (EtherChannel), 17.16 VLAN 구성 가이드 (트렁크)
- Cisco Nexus 9000 NX-OS 7.x Interfaces 구성 가이드 (vPC)
- Cisco 문서 217274 Understand Virtual Port Channel (vPC): vPC 양쪽 FHRP 전달, peer-gateway, layer3 peer-router
- Cisco Nexus 3000·9000 NX-OS 참조: Configuring STP (Rapid PVST+ 기본), Configuring VRRPv3 (기본값)
- Cisco 문서 24062 Understanding Rapid Spanning Tree Protocol (802.1w): 대체 포트, 제안·동의
- Cisco Secure Firewall ASA 9.19 General Operations 구성 가이드 (Failover)
- RFC 7323 §1.1 (대역폭 × 지연 곱, 16비트 창 한계), RFC 9293 §3.1 (TCP Window 필드)
