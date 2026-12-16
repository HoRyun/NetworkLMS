# Week 01 네트워크 학습 재구성 설계

- 날짜: 2026-12-10
- 브랜치: `feat/lesson-week01-rebuild` (origin/main 481d002에서 시작)
- 상태: 승인됨 (2026-12-10)

## 1. 의도

Week 01 네트워크 학습(Academy 안 w01-d01 ~ w01-review)을 Unknown Unicast Flooding 페이지(`lessons/unknown-unicast-flooding/`, 이하 UUF)처럼 5탭 레슨 페이지로 다시 만든다.

사용자가 밝힌 이유: 기존 Week 01은 CCNA 위키가 없을 때 만들었다. 그래서 내용은 주제만 가져오고, 설명은 위키의 설명 방식으로 새로 쓴다. 사용자 말 그대로 옮기면 "기존에 생성할때는 ccna wiki가 없었을 때 만들었던거여서"이다.

CCNA 위키는 `C:\Users\Riosoft\Documents\Obsidian Vault\내 맥락\wiki`이다. 읽기만 하고 고치지 않는다.

사용자가 더한 조건: CCNA v2.0 출제 기준을 따른다. 사용자 말 그대로 옮기면 "해당 ccna가 2.0 버전일때의 학습 커리큘럼을 때라가줘"이다. 범위는 사용자가 고른 (a)안이다. 이 PR은 Week 01 12페이지만 v2.0 기준으로 다시 잡는다. 32주 커리큘럼 전체의 재배치는 별도 작업이다(6.1절).

## 2. 목표, 비목표, 반목표

**목표**
- 세션마다 페이지 하나씩, 모두 12개의 UUF형 5탭 페이지를 만든다. 탭은 개념, 시각화, 퀴즈, 쇼츠, 실습이다.
- 위키의 설명 방식(4절)으로 쓴다. 장애에서 시작해 원인을 찾고, 그다음 대비 기술로 가는 순서를 지킨다.
- 페이지마다 검증된 주장(claim)과 주장 검토 결과(`review.json`)를 둔다.
- 레슨 목록(`lessons/`)에서 Week 01 날짜순으로 보이게 한다.

**비목표**
- Academy 안의 Week 01 화면은 고치지 않는다. 데이터(`data/week-01*.js`, `data/into-week-01.js`), 문항 ID, 채점, 저장 키, Notion 페이로드도 그대로 둔다.
- 정보처리기사 과정과 아키텍처 과정은 다루지 않는다.
- Week 02 이후 레슨은 만들지 않는다. 그것은 일일 파이프라인이 맡는다.
- 위키는 고치지 않는다. 위키에 학습 기록을 남기지도 않는다.

**반목표** (돌아가더라도 실패로 보는 것)
- 기존 Week 01 문장을 고쳐 쓴 수준에서 끝난 페이지. 주제만 같고 설명은 위키 방식으로 새로 써야 한다.
- 출처 번호만 늘어놓고 동작 설명이 없는 페이지. 예: "RFC 826 참고".
- 위키의 개인·기관 정보가 레포에 들어간 페이지. DR, 기관명, 실제 장비명·주소, 학습자 오답 기록 같은 것이다.
- 아직 배우지 않은 주제(VLAN 설정, OSPF 등)를 길게 설명하는 페이지.
- 기존 Week 01 내용이나 새 페이지를 "into 검증 완료"라고 적은 문서.
- v2.0에서 빠진 항목(예: 패킷 전달 결정, 스위칭 개념)을 "시험 출제 항목"이라고 적은 페이지. 이런 내용은 "기초"로 표시한다.

## 3. 제약

- `AGENTS.md`의 into·visualize 스킬 규칙을 따른다.
  - 개념 설명은 `.agents/skills/into/SKILL.md`와 `formats/concept.md`를 따른다.
  - 퀴즈와 쇼츠는 `outputs/quiz.md`, `outputs/shorts.md`를 따른다.
  - 시각화는 `.agents/skills/visualize/`의 `SKILL.md`와 `references/skeleton.md`를 따른다.
  - `UPSTREAM.json`의 커밋과 실제로 읽은 파일 목록을 작성 결과에 남긴다.
- Cisco 우선 규칙(AGENTS.md)을 따른다.
  - 표준 동작(IEEE/IETF)을 먼저 설명하고, 그다음 Cisco IOS / IOS XE 구현을 따로 표시한다.
  - cisco.com에서 확인하지 못한 명령과 기본값에는 "Cisco 명령 참조로 확인 안 함"을 단다.
- 레슨 계약(AGENTS.md "Lesson folder")을 따른다.
  - 주장은 1~5개다. 출처는 cisco.com, rfc-editor.org, ietf.org, ieee.org(https)만 쓴다.
  - 근거 문장(evidence)은 20자 이상이고, 출처 페이지의 문장을 그대로 옮긴다.
  - 퀴즈는 3개 이상이다. `[data-quiz]` 계약을 지킨다.
  - `timeline` 키 다섯 개를 모두 둔다.
- 예시 값은 문서용만 쓴다.
  - IPv4: 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24
  - IPv6: 2001:db8::/32
  - MAC: 0000.5e00.53xx
  - 장비 이름: SW1, R1, PC-A, Server 같은 일반 이름
- 화면 기준은 375×812이다. 가로 스크롤이 없어야 하고, 콘솔 오류가 없어야 한다.
- main에 직접 push하지 않는다. PR merge는 사람이 한다.

## 4. 위키 설명 방식과 into 개념 형식의 대응

위키의 `concepts/ARP.md`와 `concepts/기술 분석 프레임.md`가 기준이다. UUF 개념 탭의 절 구성은 유지하고, 각 절에 위키 방식을 아래처럼 넣는다.

| UUF 개념 탭 절 | 위키 방식 |
|---|---|
| 질문에 대한 답 | 한 문장 정의를 쓴다. 어떤 문제를, 어떤 조건에서 푸는지를 담는다. 예: "IPv4 주소는 알지만 MAC을 모를 때, ARP로 그 IP에 대응하는 MAC을 알아낸다." 표준 이름(RFC 번호)은 쉬운 설명 뒤에 둔다. |
| 예시 | 문서용 주소 토폴로지를 쓴다. 기본형은 PC-A 192.0.2.10/24 → SW1 → R1(192.0.2.1 / 198.51.100.1) → Server 198.51.100.20/24이다. 프레임과 패킷은 필드–값 표로 보인다. 예: 목적지 MAC = 게이트웨이 MAC, 목적지 IP = 서버 IP. |
| 심화 설명 | 동작 순서를 번호 목록으로 쓴다. 그다음 기술 분석 프레임 다섯 항목(What / Why / How / Condition / Failure)을 목적 → 계층 → 동작 조건 → 데이터 흐름 → 장애 영향 순서로 쓴다. "헷갈리기 쉬운 것" 비교표를 둔다. 예: ARP 테이블과 MAC 테이블을 누가 가지고 무엇을 적는지로 비교한다. |
| 기술 영어 | UUF와 같은 형식이다. 이번 세션 용어만 넣는다. |
| 보충 요약 | 표준, Cisco 구현, 가정을 나눠 적는다. Cisco 명령(`show ip arp`, `show mac address-table` 등)은 "Cisco IOS/IOS XE" 표시가 붙은 상자에 둔다. |
| 공식 출처 | UUF와 같다. 접힌 블록 안에 문서 제목과 절 위치를 둔다. 본문에는 URL을 쓰지 않는다. |

문장 규칙:
- 짧고 직접적인 한국어로 쓴다.
- 약어는 처음 나올 때 풀어 쓴다. 예: ARP(Address Resolution Protocol, 주소 결정 프로토콜).
- 우선순위는 위키 프레임 순서를 따른다: 보안·안전 > 기술적 정확성 > 실무 적용성 > 완결성 > 범위 > 간결함.

학습자에 맞춘 점:
- 정상 → 장애 → 원인 → 대비 기술 순서로 쓴다.
- 문제는 정상 구성 → 장애 하나 → 추론 → 단계별 힌트 → 해설 순서로 낸다.
- 한 페이지에는 주제 하나만 둔다.
- ARP는 "IP에 대응하는 MAC을 알아낸다"로 표현한다.
- 다음 홉 MAC(원격 목적지일 때 목적지 MAC은 게이트웨이 MAC)은 d01 pm과 d02 pm에서 특히 강조한다.
- 학습자의 오답 기록 자체는 페이지에 쓰지 않는다. 강조할지만 정하는 데 쓴다.

## 5. 접근

| 접근 | 내용 | 득실 |
|---|---|---|
| 1. 기존 내용 옮기기 | Academy Week 01 문장을 UUF 틀에 옮겨 담는다. | 빠르다. 하지만 위키 이전의 설명 방식이 그대로 남는다. 이번 재구성의 이유와 맞지 않는다. |
| **2. 주제만 보고 새로 쓰기 (선택)** | 세션 제목과 범위만 가져온다. 설명, 예시, 문제는 위키 방식으로 새로 쓴다. | 가장 오래 걸린다. 대신 이유와 맞는다. 사용자가 고른 방식이다. |
| 3. 개념 탭만 새로 쓰기 | 개념 탭만 새로 쓰고, 퀴즈·쇼츠·실습은 기존 것을 옮긴다. | 중간 속도다. 하지만 탭마다 설명 방식이 달라진다. |

사용자는 2번을 골랐다. 조건은 위키의 설명 방식을 쓰는 것이다.

## 6. 페이지 목록

페이지 단위는 세션 하나다(사용자 선택 "A"). 평일 10개, 토요일 1개, 일요일 1개로 모두 12개다.

날짜는 `data/curriculum.json`의 W01(2026-11-30 ~ 2026-12-06)에서 나온다.

| slug | request | 날짜 | 제목(세션 주제) | CCNA v2.0 표시 |
|---|---|---|---|---|
| `w01-d01-am-osi-tcpip-request` | `schedule:w01-d01-am` | 2026-11-30 | OSI와 TCP/IP로 요청 한 건 따라가기 | 기초 |
| `w01-d01-pm-first-hop` | `schedule:w01-d01-pm` | 2026-11-30 | 같은 서브넷과 원격 서브넷의 첫 홉 비교 | 기초 (1.3 서브넷, 3.1 라우팅 테이블의 바탕) |
| `w01-d02-am-encapsulation` | `schedule:w01-d02-am` | 2026-12-01 | 헤더 세 겹으로 보는 캡슐화 | 기초 |
| `w01-d02-pm-header-rewrite` | `schedule:w01-d02-pm` | 2026-12-01 | 라우터 전후에서 바뀌는 헤더 판독 | 기초 (3.1의 바탕, TTL은 2.4 traceroute와 연결) |
| `w01-d03-am-delivery-scope` | `schedule:w01-d03-am` | 2026-12-02 | 유니캐스트·브로드캐스트·멀티캐스트의 수신 범위 | 기초 |
| `w01-d03-pm-delivery-type` | `schedule:w01-d03-pm` | 2026-12-02 | 패킷이 여러 포트에서 보일 때 전달 유형 판별 | 기초 (4.7 Storm Control의 바탕) |
| `w01-d04-am-forwarding-decision` | `schedule:w01-d04-am` | 2026-12-03 | 스위치·라우터·방화벽의 전달 판단 | 기초 (3.1, 4.6 ACL의 바탕) |
| `w01-d04-pm-observation-points` | `schedule:w01-d04-pm` | 2026-12-03 | 장애 대응을 위한 관측 지점과 증거 | 2.4 진단, 1.1 인터페이스 문제 |
| `w01-d05-am-wireshark-pair` | `schedule:w01-d05-am` | 2026-12-04 | Wireshark에서 요청과 응답 한 쌍 찾기 | 2.4 (패킷 캡처) |
| `w01-d05-pm-capture-narrowing` | `schedule:w01-d05-pm` | 2026-12-04 | 응답이 보이지 않을 때 캡처로 장애 좁히기 | 2.4 (패킷 캡처, traceroute) |
| `w01-d06-am-ping-compare` | `schedule:w01-d06-am` | 2026-12-05 | 가상 환경에서 ping 비교 | 2.4 (ping, 확장 ping) |
| `w01-d07-am-review` | `schedule:w01-d07-am` | 2026-12-06 | Week 01 복습과 다음 주 준비 | 2.4 종합 + 기초 |

slug 규칙:
- slug는 `<slot_id>-<영문 주제>`이다. 일일 파이프라인 규칙과 같다.
- `tools/daily_slot.py`의 `slot_exists`는 `lessons/<slot_id>-*`로 회차를 찾는다. 이 규칙을 맞춰 두면 나중에 W01을 다시 돌려도 중복을 막는다(W01은 `generate: false`).
- 주말 두 회차는 슬롯이 하나라서 `am`을 쓴다.

**날짜 표시 (내 판단)**: `data/daily-topics/w01.json`을 6.2 형식(일일 파이프라인 스펙)으로 더한다.
- 이유: 이 파일이 없으면 `tools/build_lesson_index.py`가 날짜를 `timeline.requested`(오늘 작성 시각)에서 가져온다. 그러면 12개가 모두 같은 날 "오늘의 레슨"에 몰린다.
- 이 파일이 있으면 원래 Week 01 날짜에 맞게 "지난 레슨"으로 보인다.
- `slots`의 `focus`에는 위 표의 제목을 넣는다.

### 6.1 CCNA v2.0 정렬

사용자는 CCNA v2.0 기준을 따르라고 했다. 버전 사실은 이렇다.
- 위키의 CCNA 강의 목록(Jeremy's IT Lab)은 v1.1 기준이다. 사용자가 말한 "1.2"는 ENCOR 쪽 버전이다.
- v2.0은 2027-02-03부터 적용된다. 사용자의 시험 예정(2027년 5~7월)은 v2.0 기간이다.
- 항목 번호와 비중은 위키 `outputs/CCNA v1.1 v2.0 출제기준 비교.md`(Cisco 공식 PDF 비교)에서 가져온다.

v2.0 영역과 비중:

| 영역 | 비중 |
|---|---|
| 1.0 Network Infrastructure and Connectivity | 25% |
| 2.0 Switching and Network Access | 25% |
| 3.0 IP Routing | 20% |
| 4.0 Network Services and Security | 20% |
| 5.0 AI, and Network Operations and Management | 10% |

Week 01에 쓰는 규칙:
- **표시**: 페이지마다 상단 배지와 개념 탭 본문에 v2.0 항목 번호를 보인다(예: "v2.0 2.4"). 시험 항목이 아니면 "기초"로 보인다. 이 표시는 `index.html`에만 둔다. `lesson.json` 스키마는 바꾸지 않는다.
- **기초 주제**: OSI·TCP/IP, 이더넷·MAC, ARP, IPv4 헤더, 홉 단위 전달은 v2.0에 따로 항목이 없다. 그래도 뒤 항목을 이해하는 바탕이라서 남긴다. 개념 탭 끝에 "이 내용이 받치는 v2.0 항목"(예: 3.1 라우팅 테이블, 4.6 ACL, 4.7 DAI·Storm Control)을 한 줄로 적는다.
- **v2.0에서 빠진 항목**: 스위칭 개념(MAC 학습·플러딩, d03 pm)과 패킷 전달 결정(d04 am)은 v1.1에만 있던 항목이다. 이 두 페이지는 짧게 쓰고 "v2.0 출제 항목 아님, 기초"라고 표시한다. IPv6 애니캐스트·멀티캐스트도 v2.0에서 빠졌으므로 d03 am에서는 IPv4 브로드캐스트·멀티캐스트 중심으로 쓴다.
- **강조할 항목**: v2.0 2.4는 진단 도구(show 명령, 로그, ping, 확장 ping, traceroute, 패킷 캡처)를 명시한다. 1.1은 인터페이스·케이블 문제를 다룬다. d04 pm~d06은 이 두 항목에 맞춰 실습을 쓴다(7절).
- **범위 밖**: `data/curriculum.json`의 W02 이후 순서를 v2.0 영역 순서로 바꾸는 일은 이 PR에 넣지 않는다. AGENTS.md가 32주 커리큘럼을 보존하라고 하고, W02는 일일 파이프라인이 돌고 있다. 필요하면 별도 작업으로 한다.

## 7. 세션별 범위와 장애 시나리오

각 세션의 핵심 질문, 실습 장애, 출처 후보다. 출처 후보는 빌더가 실제 페이지를 읽고 근거 문장을 확인해야 한다. 확인하지 못하면 다른 허용 출처를 찾는다.

| 세션 | 핵심 질문 | 실습 장애 하나 | 출처 후보 |
|---|---|---|---|
| d01 am | 요청 한 건이 어느 계층에서 무엇을 붙이며 내려가는가 | 서버 포트가 닫혀 있다(L4). 아래 계층은 정상이다. | RFC 1122 1.1.3절 (인터넷 계층 구조) |
| d01 pm | 목적지가 같은 서브넷인지 원격인지에 따라 첫 홉이 어떻게 달라지는가 | PC-A의 기본 게이트웨이가 틀렸다. 같은 서브넷은 되고 원격만 안 된다. | RFC 1122 3.3.1절 (라우팅 결정) |
| d02 am | 프레임, 패킷, 세그먼트 헤더는 각각 무엇을 담는가 | 헤더 한 겹의 필드를 잘못 읽었다(판독 문제). | RFC 791, RFC 894, RFC 9293 |
| d02 pm | 라우터를 지나면 어떤 필드가 바뀌고 어떤 필드가 그대로인가 | TTL이 1인 패킷이 R1에서 버려진다. | RFC 1812 5.3.1절 (TTL), RFC 791 |
| d03 am | 유니캐스트, 브로드캐스트, 멀티캐스트는 누가 받는가 | 브로드캐스트가 라우터 너머로 가지 않는다. | RFC 919, RFC 1112, RFC 826 |
| d03 pm | 여러 포트에서 같은 패킷이 보이면 어떤 전달 유형인가 | 목적지를 모르는 유니캐스트가 플러딩된다(UUF와 연결하되 짧게). | RFC 7348 / RFC 6820 (UUF와 같은 출처) |
| d04 am | 스위치, 라우터, 방화벽은 각각 무엇을 보고 전달을 정하는가 | 방화벽 규칙이 응답을 막는다. | RFC 1812, RFC 2979 |
| d04 pm | 장애를 볼 때 어디서 무엇을 증거로 잡는가 (v2.0 2.4·1.1) | 관측 지점을 잘못 골라 응답이 안 보인다. 증거 목록에 `show interfaces`의 오류 카운터(1.1 인터페이스 문제)와 `show logging`을 넣는다. | Cisco SPAN 구성 가이드 (Catalyst, IOS XE), Cisco 인터페이스 문제 해결 문서 |
| d05 am | 캡처에서 요청과 응답 한 쌍을 어떻게 찾는가 | 응답이 다른 요청의 응답이다(식별자 불일치). | RFC 792 (Echo의 Identifier·Sequence Number) |
| d05 pm | 응답이 없을 때 캡처와 traceroute로 어디까지 좁히는가 (v2.0 2.4) | 요청은 나갔는데 R1 뒤에서 응답이 없다. traceroute가 R1 다음 홉에서 멈춘다. | RFC 792, RFC 1122 3.2.2절, Cisco ping·traceroute 문서 |
| d06 | 가상 환경 두 곳에서 ping 결과가 다를 때 무엇을 비교하는가 (v2.0 2.4) | 한쪽 환경에서 ICMP가 막혀 있다. 확장 ping으로 출발 주소를 바꿔 본다. | RFC 792, RFC 1122 3.2.2절의 Echo Request/Reply 항목, Cisco ping·traceroute 문서 |
| review | Week 01 전체에서 요청 한 건의 흐름과 2.4 진단 순서 | 위 장애 중 셋을 섞은 종합 문제. 진단 순서(ping → 확장 ping → traceroute → 캡처 → show)를 고르게 한다. | 앞 세션에서 PASS 받은 출처를 다시 쓴다 |

범위 규칙:
- Wireshark는 허용 출처가 아니다. Wireshark 화면 설명은 출처 없는 조작 안내로만 쓰고, 주장의 근거로 쓰지 않는다. 프로토콜 동작은 RFC로 받친다.
- d06의 "가상 환경"은 일반 이름(예: "환경 A", "환경 B")으로만 쓴다. 특정 제품의 실제 설정은 쓰지 않는다.
- JITL(Jeremy's IT Lab) 위키 카드는 맥락으로만 쓴다. 영상을 보지 않았으므로 주장의 근거로 쓰지 않는다.
- 절 번호는 네 단계 이상(예: 가.나.다.라)으로 쓰지 않는다. 민감 정보 검사가 IPv4 주소로 읽는다. 세 단계까지 쓰고 항목 이름을 붙인다.

## 8. 페이지 구성

- **틀**: UUF `index.html`을 복사해 시작한다. `../../css/study-ui.css`와 `../../js/study-ui.js`를 그대로 쓴다. 공통 모듈을 복제하지 않는다.
- **개념 탭**: 4절의 대응표를 따른다.
- **시각화 탭**: 페이지마다 `visualization.html`을 visualize 스킬의 skeleton으로 만든다.
  - 데이터는 공개용 합성 값만 쓴다.
  - 375px, 키보드, 라이트·다크, 인쇄, PNG를 확인한다.
  - CDN 의존과 skeleton 수정 사항은 작성 결과에 적는다.
- **퀴즈 탭**: UUF와 같다(카드 학습 + 회상 퀴즈 + `[data-quiz]` 대체 목록).
  - 문제는 정상 구성 → 장애 → 추론 → 힌트 → 해설 순서다.
  - 오답 선택지마다 틀린 이유를 둔다.
- **쇼츠 탭**: UUF와 같다. 순서는 hook → 요약 → 구조 → 예시 → 답·조건 → 복습이다. 오른쪽에서 왼쪽으로 넘기면 다음 카드다. 자동 재생은 없다.
- **실습 탭**: PR 22 형식의 하위 탭을 쓴다(목표, 정상, 장애, 설정, 확인, 정리). 장애부터 보여 주는 방식이다. Cisco 명령은 IOS/IOS XE로 표시한다.
- **용어 모달, AI 질문 시트**: UUF와 같다.
- **복습 페이지**(`w01-d07-am-review`): 같은 5탭이다. 개념 탭은 요청 한 건이 d01~d05 주제를 지나가는 한 장의 흐름으로 쓴다. 새 개념은 넣지 않는다.

## 9. 주장과 검토

- 페이지마다 주장 1~5개(보통 3개)를 둔다.
- 주장 검토는 새 하위 에이전트로 한다. 하위 에이전트에는 `.claude/skills/daily-lesson/claim-review-prompt.md`와 가져온 출처 본문(`build/sources/<slug>/`)만 준다.
- 결과는 `lessons/<slug>/review.json`에 쓴다. `lesson_hash`는 `python tools/claim_review.py hash lessons/<slug>`로 낸다.
- 모든 주장이 PASS여야 한다. UNSURE도 실패다. 프롬프트나 기준을 바꿔 통과시키지 않는다.
- `lesson.json`을 고치면 해시가 바뀌므로 검토를 다시 한다.
- 이 브랜치는 수동 레슨 경로라서 CI가 `claim-review`를 돌리지 않는다. 로컬에서 `python tools/claim_review.py check lessons/<slug>`를 12개 모두 통과시킨다.
- `timeline.requested`는 작성 시각(+09:00)이다. 나머지 네 값은 빈 문자열로 둔다.

## 10. 브랜치와 PR

- 브랜치는 `feat/lesson-week01-rebuild` 하나다. 일일 패턴(`feat/lesson-w*-d*-*`)과 겹치지 않는다. 그래서 `daily-merge.yml`이 자동 merge하지 않고, `verify.yml`이 검사한다.
- PR은 하나다. 처음엔 Draft로 연다. 사람이 merge한다.
- PR 본문에 넣는 것:
  - 페이지 12개 목록
  - 주장과 출처
  - 로컬 검사 결과
  - 브라우저 검사 범위
  - into·visualize 작성 결과(UPSTREAM 커밋, 읽은 파일)
- PR 본문에 넣지 않는 것: 사람 이름, 계정, 실제 장비·주소·기관명.

## 11. 개인정보

- 위키의 DR·기관·호스트·사람 정보는 옮기지 않는다.
- `me/` 문서(학습자 프로필, 학습 진도, 오답 노트)는 설명 방식을 정하는 데만 쓴다. 내용은 페이지·PR·커밋에 쓰지 않는다.
- 커밋 전마다 `python tools/scan_sensitive.py . --require-denylist`를 돌린다. 찾은 값은 화면에 옮기지 않는다. 파일과 줄 번호만 알린다.

## 12. 검사

페이지마다, 그리고 PR 전에 전체로 돌린다.

```
python tools/scan_sensitive.py . --require-denylist
python tools/check_lesson.py lessons/<slug> --fetch-to build/sources
python tools/claim_review.py check lessons/<slug>
python -m pytest tests -q
node scripts/check-study-ui.mjs
python tools/build_lesson_index.py --out build/index.json
```

`build/index.json`에서 12개가 Week 01 날짜로 나오는지 본다. 브라우저에서는 375×812, 키보드, 라이트·다크를 확인한다. 하지 못한 브라우저 검사는 했다고 쓰지 않는다.

## 13. 작업 순서 (내 판단)

1. `w01-d01-am-osi-tcpip-request`를 먼저 끝까지 만든다. 위키 기획 문서의 첫 실험 주제(OSI 7계층)와 같다.
2. 이 페이지로 틀과 문체를 고정한다. 그다음 나머지 11개를 날짜순으로 만든다.
3. `data/daily-topics/w01.json`은 첫 페이지와 같이 커밋한다.
4. 페이지 하나마다 커밋한다. 메시지는 `lesson: add <slug>`이다.

## 14. 빌더에게 맡기는 것

- 각 세션의 실제 주장 문장과 근거 문장. 7절의 출처 후보 안에서 고르거나, 허용 도메인에서 더 맞는 것을 찾는다.
- 시각화 형태(흐름 애니메이션, 헤더 표 토글 등). 단, visualize skeleton을 쓴다.
- 퀴즈 문항 수(3개 이상), 쇼츠 카드 수, 실습 하위 탭 안의 세부 단계.
- 용어 사전 항목. 세션에서 쓴 용어만 넣고 중복은 뺀다.

## 15. 빌더 확인에서 나온 질문과 답

빌더 확인(새 하위 에이전트가 이 문서만 읽고 질문)에서 나온 질문과 그 처리다.

**이미 답이 있는 것**
- `data/daily-topics/w01.json`을 이 브랜치에서 더해도 되는가: 된다. `tools/daily_scope.py`와 `daily-lesson.yml`·`daily-merge.yml`은 `feat/lesson-w*-d*-*` 브랜치에서만 돈다. 이 브랜치에는 `verify.yml`이 돈다.
- 레슨 목록에 어떻게 보이는가: `tools/build_lesson_index.py`가 `lessons/` 폴더와 `daily-topics` 날짜로 목록을 만든다. Academy 화면은 고치지 않으므로 Academy에서 새 페이지로 가는 링크는 넣지 않는다.
- 민감 이름 목록(denylist)이 있는가: 로컬 `%USERPROFILE%\.config\networklms\denylist.txt`가 있다. 그래서 `--require-denylist`로 검사할 수 있다.

**내 판단으로 정한 것**
- **복습 페이지의 주장 (내 판단)**: `w01-d07-am-review`도 자기 `lesson.json`에 주장을 두고, 자기 `review.json`으로 새로 검토받는다. 출처는 앞 세션에서 PASS 받은 것을 다시 쓸 수 있지만, 검토는 건너뛰지 않는다.
- **출처를 못 찾을 때 (내 판단)**:
  1. 허용 도메인(cisco.com, rfc-editor.org, ietf.org, ieee.org)에서 다른 출처를 찾는다.
  2. 그래도 없으면 그 주장을 빼고 주장 수를 줄인다(최소 1개).
  3. 주장을 하나도 받치지 못하면 그 페이지를 멈추고 알린다. 검토 기준은 낮추지 않는다.
  - 약한 후보: d04 am의 RFC 2979, d03 pm의 RFC 7348·6820, d04 pm의 Cisco SPAN 가이드(가져오기가 막힐 수 있다). 빌더는 이 셋을 먼저 확인하고, 안 되면 위 순서로 바꾼다.
- **시각화의 CDN (내 판단)**: UUF와 같은 의존만 쓴다(Google Fonts, jsDelivr의 html-to-image). PR 본문에 목록을 적는다. 외부 라이브러리에는 공개용 합성 값만 들어간다.
- **첫 페이지 확인 (내 판단)**: 13절 순서대로 d01 am을 먼저 끝까지 만들고, 그 페이지로 틀과 문체를 고정한 뒤 나머지를 만든다. 사용자가 중간 확인을 원하면 d01 am 커밋 뒤에 멈춘다.
- **v2.0 표시 (내 판단)**: 6절 표의 "CCNA v2.0 표시" 열은 내가 위키 비교 문서를 보고 정했다. v2.0에서 빠진 주제(d03 pm, d04 am)는 지우지 않고 짧은 기초 페이지로 둔다.

## 16. 위키에서 읽은 파일 (작성 근거)

모두 `내 맥락/wiki` 아래 파일이며, 읽기만 했다.
- `index.md`
- `학습 페이지 만들기.md`
- `concepts/ARP.md`
- `concepts/기술 분석 프레임.md`
- `entities/Jeremy's IT Lab.md`
- `outputs/Jeremy's IT Lab 주제별 강의 지도.md`
- `sources/Jeremy's IT Lab/JITL CCNA-004.md`
- `sources/요약 - 34_OSI_2~4계층_학습페이지.md`
- `me/나에 대해.md`
- `me/학습 진도.md`
- `outputs/CCNA v1.1 v2.0 출제기준 비교.md`
