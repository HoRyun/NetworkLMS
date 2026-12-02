# Progressive topology — architecture and curriculum mapping (Phase 1 design)

Status: NOT APPROVED. Canonical curriculum read from Master Curriculum in Notion (32 rows plus final review). No curriculum date, exam or existing lesson ID changed. This design is not learner content. All versions below are **not started**. The simulator fixture is unrelated to any real institution.

## Schedule preservation

Every network topic uses layers 1 traffic anatomy, 2 flow shape, 3 configuration, 4 verification, 5 failure/redundancy, 6 design rationale. No new concept on a designated pure checkpoint; the original roadmap has new material in Weeks 04, 08, 12, 16, 24, 28, so a pure checkpoint cannot replace them. Proposed cumulative reviews within their review sessions instead; Week 20 stays exam-only; Week 32 is the natural full checkpoint. Weeks 17–20 are the existing information-processing certification focus; keep the last network topology unchanged (no new network concept; no mandatory network work during exam preparation). No renumbering.

| Week / version | Existing topic | Planned case progression, not authored |
|---|---|---|
| 01 / v01 | 네트워크 계층 및 데이터 전달 구조 | Basic host–switch–router flow, headers; layers 1–2 existing content only after approval |
| 02 / v02 | Ethernet, MAC, ARP | MAC learning, neighbor resolution and cache observation |
| 03 / v03 | IPv4 및 Subnetting | Subnet and gateway choices |
| 04 / v04 | TCP, UDP 및 통신 분석 | Transport fields and capture evidence; cumulative review |
| 05 / v05 | 데이터센터 물리 네트워크 | Interfaces and physical failure |
| 06 / v06 | 스위치의 내부 동작 | Switching tables and unknown unicast |
| 07 / v07 | VLAN 및 Trunk | Access/trunk isolation |
| 08 / v08 | STP 및 네트워크 루프 | Redundant L2 links and spanning tree; review |
| 09 / v09 | Link Aggregation 및 L2 종합 | LACP and port channel |
| 10 / v10 | Routing Table 및 경로 선택 | Longest prefix match, default routes |
| 11 / v11 | Static Routing 및 Inter-VLAN Routing | Routed boundaries and return paths |
| 12 / v12 | OSPF 및 Dynamic Routing | Neighbors and path recomputation; review |
| 13 / v13 | VRF, BGP 기초 및 비대칭 라우팅 | Separation and asymmetry; expand model only as needed |
| 14 / v14 | 방화벽의 기본 동작 | Policy boundary |
| 15 / v15 | NAT 및 Session | Address/port translation and state |
| 16 / v16 | 네트워크 보안 및 방화벽 장애 분석 | Failure evidence ladder; review |
| 17 / v17 | 정보처리기사 실기 원서접수 및 취약 영역 진단 | Unchanged network topology; exam priority |
| 18 / v18 | 정보처리기사 실기 기출문제 집중 풀이 | Unchanged network topology |
| 19 / v19 | 정보처리기사 실전 모의고사 | Unchanged network topology |
| 20 / v20 | 정보처리기사 실기 최종 준비 | Unchanged network topology; exam priority |
| 21 / v21 | 네트워크 고가용성 | Failure domains, SPOF inventory |
| 22 / v22 | 스위치 및 게이트웨이 이중화 | VRRP, virtual MAC/IP, labeled switch redundancy |
| 23 / v23 | Firewall HA | State and failover limits |
| 24 / v24 | 네트워크 장애 분석 및 패킷 캡처 | Reinject failures and compare captures; review |
| 25 / v25 | 데이터센터 구성도 및 전통적 네트워크 아키텍처 | Campus/data center roles |
| 26 / v26 | Spine-Leaf Architecture | Spine/leaf path and bandwidth |
| 27 / v27 | 데이터센터 네트워크 분리 및 보안 설계 | Segmented networks and policy |
| 28 / v28 | 차세대 데이터센터 네트워크 | Overlay/underlay, VXLAN/EVPN/ECMP; review |
| 29 / v29 | 네트워크 운영 및 모니터링 | Management evidence and telemetry |
| 30 / v30 | 네트워크 자동화 | Config comparison and generated validation |
| 31 / v31 | 가상 데이터센터 네트워크 종합 구축 | Integrated case |
| 32 / v32 | 종합 장애 분석 및 기술 면접 | Full cold-read checkpoint; regression failures |
| Final review | 역량 평가와 개인 포트폴리오 정리 | Existing schedule unchanged |

## Source contract (proposed, not populated)

data/topology/vNN.json is a complete snapshot plus delta (added/changed/removed, Korean why), version, devices with platform/release, interfaces, links, VLANs, addressing, configuration objects, redundancy groups and decision IDs. Use RFC 5737 documentation IPv4 ranges, locally administered synthetic MACs; no operational data. decisions.json stores context, decision, alternatives, trade-offs. Generate configuration and claims inventory, ordered hop/field outputs, question keys, visual data and PCAP from a single version. Do not copy topology facts into prose by hand. Canonical configuration generation and PCAP derivation are not yet implemented.

A scenario contains source interface, destination IPv4, protocol/ports, TTL, optional destination MAC, named down links/devices, expected intentional failure status. Static neighbor inventory is a deliberate teaching approximation, not dynamic ARP. Model emits all delivery paths, per-link header fields, drops, events and learned MAC table. Access ports untagged; trunks tagged allowed VLANs only (native VLAN not modeled). Routing uses connected/static IPv4 longest prefix; ties unsupported, no ECMP; TTL decrement and MAC rewrite on router. No Cisco device output, protocol timing, hardware, stateful protocols or actual configuration execution. Loop/blackhole disallowed unless explicit intentional outcome. Simulator extension only when the corresponding curriculum week requires it.

New question types must preserve original IDs and graded/Notion payload and reuse recall UI; essays self-check only. Seeded variants, per-cell scoring, first wrong hop feedback, auto-derived SPOF inventory, real artifact adapters, skill-based visualizations and Cisco official claim review remain post-approval work.

## Cloudflare boundary

Only branch feat/notion-learning-log-save may intentionally perform Cloudflare Worker build/deploy or Cloudflare API operations. All other branches: GitHub CI and offline/mocked regression only. Existing check-notion-save.mjs is an offline mock regression and remains unchanged. External Cloudflare GitHub App may independently enqueue Workers Builds; this document does not disable that integration. Do not bypass or falsify checks. Cloudflare integration branch controls require repository owner configuration separately.
