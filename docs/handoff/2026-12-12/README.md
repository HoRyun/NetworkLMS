# Week 01 재구성 작업 인계 (2026-12-12, 12-13 갱신)

이 문서는 `feat/lesson-week01-rebuild` 브랜치 작업을 이어받는 사람이나 에이전트가 읽는 인계 문서다. 브랜치 전체 리뷰, fix wave, 재리뷰, 브라우저 확인, Draft PR까지 끝난 상태를 기준으로 쓴다.

## 1. 목표와 범위

- 네트워크 과정 Week 01을 `lessons/<slug>/` 아래 Academy 5탭 페이지 12개로 다시 만든다. 기준 페이지는 `lessons/unknown-unicast-flooding/`(UUF)이다.
- 내용은 주제에서부터 새로 쓴다(옵션 2). 설명 방식은 CCNA wiki를 따르고, wiki는 읽기만 한다.
- CCNA v2.0을 따른다. 범위는 (a)다. W01 페이지에만 v2.0 표시를 넣고, W02 이후 순서는 바꾸지 않는다.
  - v2.0 도메인 비중: 1.0 Infrastructure 25%, 2.0 Switching 25%, 3.0 IP Routing 20%, 4.0 Services/Security 20%, 5.0 AI/Ops 10%.
- 결과물은 Draft PR 하나다. merge는 사람이 한다.
- 바꾸지 않는 것:
  - Academy Week 01 화면과 `data/curriculum.json`
  - 기존 문제 ID, 채점, 저장 키, Notion payload
  - `lessons/unknown-unicast-flooding/`
  - wiki와 upstream 스킬 원본
- 예전 Academy Week 01 내용은 into 검증을 거치지 않았다. 그 내용을 into로 검증했다고 쓰지 않는다.

## 2. 브랜치와 PR 상태

- 브랜치는 `feat/lesson-week01-rebuild`이고, origin에 push했다.
- merge-base는 `481d002`다. M8–M12 정리 커밋까지 넣으면 merge-base 이후 커밋은 25개이고, 바뀐 파일은 54개다. 마지막 두 커밋은 `b16ebcb`(M8, M9, M10 일부)와 그다음의 M10–M12 커밋이다.
- PR은 https://github.com/HoRyun/NetworkLMS/pull/42 이다. Draft이고 base는 `main`이다. 본문은 `build/pr-week01-rebuild.md`에 있고, 이 파일은 git에 넣지 않는다.
- 12-13에 본 CI 상태(M8–M12 커밋 전):
  - 7개 통과, 1개 대기, 0개 실패.
  - 충돌은 없다. Draft라서 BLOCKED로 나온다.
- Auto-fix는 켜져 있다. CI 실패, 충돌, 리뷰 댓글이 오면 이 브랜치에서 고친다. 충돌은 base를 merge해서 풀고, rebase와 force-push는 하지 않는다.
- 작업 트리에 커밋하지 않은 파일은 없다.

## 3. 페이지 12개

폴더마다 `index.html`, `lesson.json`, `visualization.html`, `review.json`이 있다.

| Task | slug | 날짜 | 커밋 |
|---|---|---|---|
| 1 | w01-d01-am-osi-tcpip-request | 11-30 | 25e319b, dcdf0bf |
| 2 | w01-d01-pm-first-hop | 11-30 | 0227980 |
| 3 | w01-d02-am-encapsulation | 12-01 | 3e7d474 |
| 4 | w01-d02-pm-header-rewrite | 12-01 | 09778da |
| 5 | w01-d03-am-delivery-scope | 12-02 | ad298aa |
| 6 | w01-d03-pm-delivery-type | 12-02 | 59f9bf4 |
| 7 | w01-d04-am-forwarding-decision | 12-03 | d6c202b |
| 8 | w01-d04-pm-observation-points | 12-03 | 1b94480 |
| 9 | w01-d05-am-wireshark-pair | 12-04 | 5745a91 |
| 10 | w01-d05-pm-capture-narrowing | 12-04 | 68ebbc9 |
| 11 | w01-d06-am-ping-compare | 12-05 | e0603fb |
| 12 | w01-d07-am-review | 12-06 | f15ecb4, ee863c2 |

페이지 커밋 뒤에 3개가 더 있다.

| 커밋 | 내용 |
|---|---|
| `574ba0e` | 최종 리뷰 fix wave |
| `b790965` | claim review 갱신 |
| `c39950c` | 브라우저 확인 기록 |

d05-pm, d06, d07은 클라우드 초안(`drafts/week01/`)에서 시작했다. 로컬에서 출처 확인, claims 작성, 근거 리뷰를 거쳐 `lessons/`로 옮겼다.

### 페이지 공통 구조

- hero에 `data-ccna-v2`가 붙은 `v2-badge`가 있다. 개념 탭의 마지막 줄은 `<p data-ccna-v2>`다.
- `var SLUG`에 slug를 넣는다. 학습 범위는 `lesson:<slug>`, 숙달 키는 `networklms:lesson:<slug>:mastery`다.
- 공통 자산은 `../../css/study-ui.css`와 `../../js/study-ui.js?v=5`다.
- 외부 CDN은 `visualization.html`에서만 쓴다. Google Fonts와 jsDelivr의 `html-to-image@1.11.11`이다.

### 출처

- 모든 주장의 출처는 rfc-editor.org에 있는 RFC(Request for Comments, 인터넷 표준 문서)다. 쓴 RFC는 15개다: 791, 792, 826, 894, 919, 1112, 1122, 1812, 2613, 2863, 2979, 3635, 6820, 7348, 9293.
- cisco.com은 403과 404를 돌려줘서 출처로 쓰지 못했다.
- 페이지의 Cisco 출력 예시에는 "합성 데이터 / 실습용 예상값" 배너를 붙였다.
- 페이지 끝 참고 문서 블록의 제목은 "공식 출처"다.
- 레슨별 주장과 출처 표는 PR 본문에 있다.

### 스킬 기준 커밋

| 스킬 | 커밋 | 읽은 파일 |
|---|---|---|
| into | `1ca1b0dc8405d5e0b458c72ad91582b143cd67fc` | SKILL.md, formats/concept.md, outputs/quiz.md, outputs/shorts.md |
| visualize | `301077038e988088f720e8f6452c8c8e8cbea6f1` | SKILL.md, references/skeleton.md |

## 4. 검사 결과 (HEAD c39950c)

| 검사 | 결과 |
|---|---|
| `python tools/claim_review.py check lessons/<slug>` (12개) | 모두 통과, 모든 claim이 PASS |
| `python tools/scan_sensitive.py lessons --require-denylist` | 0 |
| `python -m pytest tests -q` | 265 passed, 1 skipped |
| `node scripts/check-study-ui.mjs` | 0 |
| check-chat-question, check-notion-save, check-learning-quality, `build_lesson_index`, `node --check js/gemini-panel.js` | ee863c2에서 0. 그 뒤에는 `lessons/`와 `tests/test_week01_lessons.py`만 바뀌었다 |
| check-mobile-ui, phase3c | 로컬에 playwright가 없어서 돌리지 않았다. CI의 mobile-smoke가 확인한다 |

### 브라우저 확인 (2026-12-13)

- 환경: 앱에 들어 있는 Chromium, 375×812 화면, 로컬 정적 서버.
- 결과: 12페이지 모두 통과했다.
- 기록: 각 `review.json`의 `browser_checks`에 같은 형식으로 적었다. 해시는 `lesson.json`만 계산하므로 바뀌지 않았다.

`index.html`에서 확인한 것:
- viewport meta가 있다.
- 탭 5개마다 패널이 하나씩 있다.
- 가로 스크롤이 없다.
- 쇼츠는 ←/→ 키와 이전/다음 버튼으로 넘어가고, 마지막 카드는 6/6이다.
- 퀴즈 답은 처음에 숨겨져 있고, 버튼을 누르면 보인다.
- 인쇄 규칙과 시각화 링크가 있다.
- d07에서는 `#orderModel`이 처음에 숨겨져 있고, 버튼을 누르면 보인다.

`visualization.html`에서 확인한 것:
- 가로 스크롤이 없다.
- 테마가 바뀌고 다시 돌아온다.
- 인쇄 규칙이 있다.
- `toPng`가 PNG 데이터를 만든다. 파일은 내려받지 않았다.

콘솔:
- 오류는 하나뿐이다. html-to-image가 Google Fonts 스타일시트를 읽을 때 cssRules SecurityError를 낸다.

확인하지 않은 것:
- 인쇄 대화상자
- 터치 스와이프
- 실제 휴대폰

## 5. 최종 리뷰와 fix wave

브랜치 전체 리뷰는 opus가 했다. 판정은 **With fixes**였다. Critical 0개, Important 3개, Minor 12개.

fix wave(`574ba0e`)에서 고친 것:

| 항목 | 고친 내용 |
|---|---|
| I1 | `test_timeline`이 각 값으로 `""` 또는 시간대가 있는 ISO 8601을 받는다(`_iso_with_tz`) |
| I2 | d03-pm에 6번째 복습 쇼츠 카드를 넣고, FCS를 처음 나오는 곳에서 풀어 썼다 |
| I3 | "미검증" 표시를 지웠다. 배너는 "합성 데이터 / 실습용 예상값", 참고 블록 제목은 "공식 출처"로 맞췄다 |
| M1 | d03-pm의 UUF 링크를 `../unknown-unicast-flooding/` 고정 href로 바꾸고, 테스트에서 금지하는 범위를 좁혔다 |
| M2 | d02-am EtherType 문제의 오답 이유를 고쳤다 |
| M3 | d02-pm의 576바이트 문장을 고쳤다. 이 제한은 ICMP 오류 데이터그램 전체에 걸린다 |
| M4 | d01-am q3가 RFC 1122의 3.3.1절을 인용한다 |
| M5 | `browser_checks` 형식을 하나로 맞췄다(`c39950c`) |
| M6 | d05-am의 ping 문구를 "대개/보통"으로 약하게 바꿨다 |
| M7 | d02-am의 TCP 포트 쌍 문구를 고쳤다 |

fix wave 뒤에는 sonnet이 고친 범위만 다시 리뷰했다. 모든 항목이 ADDRESSED였고, 새로 깨진 것은 없었다. 바뀐 레슨은 claim review를 새로 돌려 `review.json`을 갱신했다(`b790965`).

### M8–M12 처리 (12-13)

처음에는 미뤘던 항목이다. 12-13에 같은 PR에서 처리했다. 문제 ID, 채점, 저장 키, Notion payload, `visualization.html`은 바꾸지 않았다.

- **M8 (`b16ebcb`)** 테스트 빈틈을 막았다. `tests/test_week01_lessons.py`:
  - `test_every_page_is_planned`가 `lessons/w01-*` 폴더 집합이 계획의 12개와 같은지 본다.
  - CDN 검사가 script src와 link href 말고도 `url(...)`, `@import`, 그 밖에 리소스를 불러오는 속성을 본다. `<a href>`와 `xmlns`는 제외한다. 잡아야 할 예를 잡는지 `test_cdn_rule_catches_loads`로 확인한다.
  - `test_quiz_text_matches_lesson`가 페이지 퀴즈 문구와 `lesson.json`의 `q`가 같은지 본다.
- **M9 (`b16ebcb`)** `lesson.json` 6개의 퀴즈 `q`를 페이지 문구에 맞췄다. 답은 그대로다. 해시가 바뀌어서 해당 `review.json` 6개를 claim review로 다시 만들었다. 모든 claim이 PASS다.
- **M10** 템플릿에서 남은 것을 지웠다.
  - d01-am, d01-pm, d02-am의 "내 말로: " 접두어 중복을 지웠다(`b16ebcb`).
  - `.link.flood` CSS는 쓰지 않는 3개 페이지(d01-am, d02-am, d02-pm)에서만 지웠다. 나머지 9개는 이 클래스를 쓴다.
  - 선택지가 하나뿐인 fault select를 d01-am, d01-pm에서 없앴다. 대신 "장애 시나리오 · 아래 하나를 정상과 비교한다." 안내를 두고, 장애 시나리오를 고정으로 그린다.
- **M11** UUF의 PR #36 이후 수정 중 이번 주제에 맞는 것만 넣었다.
  - stepper의 다음 버튼을 주 버튼으로 강조한다(`.stepper .primary`, `#stepNext.primary`).
  - 넣지 않은 것: h2 `tabindex="-1"`(제목에 focus를 주는 JS가 없으면 효과가 없다), `.flow` 단계 내비, `.path-hint`, `.linkbtn`/`data-goto` CTA, 플래시카드, `.pager`, mastery 위치 이동, seen 체크. 범위가 크고 Week 01 결함과 관계가 없다. 필요하면 UUF와 함께 별도 PR로 맞춘다.
- **M12** 12개 페이지에 복사되어 있던 stepper JS를 `js/lesson-stepper.js` 하나로 모았다.
  - 페이지는 `window.lessonStepper.mount({steps, links, nodes, render})`를 부른다. d01-pm은 `render` 없이 부른다.
  - 스크립트는 `study-ui.js?v=5` 다음에 `lesson-stepper.js?v=1`로 넣었다.
  - `visualization.html`의 skeleton JS는 손대지 않았다(독립 시각화는 바꾸지 않는다는 규칙).

M8–M12 뒤 검사:

| 검사 | 결과 |
|---|---|
| `python -m pytest tests -q` | 286 passed, 1 skipped |
| `python tools/scan_sensitive.py . --require-denylist` | 0 |
| `node scripts/check-study-ui.mjs` | 통과 (18 sessions, 197 questions) |
| `python tools/claim_review.py check lessons/<slug>` (12개) | 모두 ok |

브라우저 확인(앱의 Chromium, 로컬 정적 서버, 375×812 iframe):
- 12페이지 모두 `lessonStepper`가 로드되고, 다음 버튼에 `primary`가 붙는다.
- 첫 단계에서 이전 버튼이 꺼지고, 마지막 단계에서 다음 버튼이 꺼진다.
- 다음 버튼과 `#topo`의 ←/→ 키로 단계가 움직이고, 캡션과 MAC 상태가 바뀐다.
- 단계 수: d01-am 8, d01-pm 10, d02-am 8, d02-pm 8, d03-am 7, 나머지 5.
- 가로 스크롤이 없고, 콘솔 오류가 없다.
- d01-am, d01-pm의 lab 장애 뷰가 고정 시나리오로 그려진다.
- 확인하지 않은 것: 화면 크기 에뮬레이션(iframe으로 대신했다), 터치 스와이프, 인쇄, 다크 테마.

## 6. 남은 일

1. PR #42에서 대기 중인 CI 검사 결과를 확인한다. Cloudflare Workers Builds가 실패해도 무시한다. 다른 브랜치 전용 검사다.
2. 사람이 휴대폰에서 페이지를 열고 터치 스와이프와 인쇄를 확인한다.
3. Draft를 풀고 사람이 merge한다. 에이전트는 merge하지 않는다.
4. 이 인계 문서를 PR에 넣을지 정한다.
5. M8–M12는 이 PR에서 처리했다(5절). 10절 항목과 M11에서 넣지 않은 UUF 기능은 나중에 정리 PR로 처리한다.

SDD 작업 폴더(`.superpowers/sdd/2026-12-10-week01-rebuild/`)는 PR을 연 뒤에 지웠다. 원장과 리뷰 원문은 남아 있지 않다. 그 내용은 이 문서, PR 본문, git 기록으로 대신한다.

## 7. 작업 중에 내린 결정 (Ruling)

| 결정 | 틀렸을 때 비용 |
|---|---|
| Task 1이 끝나고 멈춰서 사용자에게 확인을 받았다 | 한 번 오가는 만큼 늦어진다 |
| claim 리뷰어는 새 에이전트로 띄우고, 프롬프트와 출처만 준다 | 없음 |
| claim이 든 파일을 고치면 `index.html`만 고쳤어도 claim review를 다시 돌린다 | 리뷰를 한 번 더 한다 |
| 절 번호는 말로 풀어 쓴다. 스캐너가 네 부분짜리 숫자를 IPv4로 읽는다 | 표기가 조금 길어진다 |
| skeleton JS 중복은 나중에 정리한다 → 12-13에 `index.html`의 stepper만 `js/lesson-stepper.js`로 모았다. `visualization.html`은 그대로 둔다 | 시각화 파일 12개에는 중복이 남는다 |
| 짧은 페이지와 리뷰어, 수정 담당은 sonnet을 쓰고, 최종 리뷰와 Task 8은 opus를 쓴다 | 페이지 하나가 약해질 수 있다 |
| sonnet이 쓴 커밋에는 Sonnet Co-Authored-By 줄을 그대로 둔다 | 겉모양만 다르다 |
| Task 9의 브라우저 검사는 Task 13으로 미룬다 | 해시를 한 번 더 갱신한다 |
| Task 10–12는 클라우드 초안에서 DRAFT-NOTES대로 마무리한다 | 없음 |
| check-mobile-ui와 phase3c는 로컬에서 돌리지 않고 CI에 맡긴다 | 실패가 PR CI에서야 보인다 |
| `review.json`은 스크립트로 한꺼번에 갱신한다 | CI claim-review가 차이를 잡는다 |
| d01-pm 리뷰의 이유 문장을 스캐너에 걸리지 않게 바꿨다 | 이유가 조금 덜 정확하다 |
| html-to-image의 cssRules 콘솔 오류는 받아들인다. 계약은 `index.html` 기준이다 | 폰트를 인라인하거나 오류를 거르는 후속 작업이 필요하다 |
| M8–M12는 미룬다 → 사용자 요청으로 12-13에 같은 PR에서 처리했다 | PR이 조금 커진다 |
| M9는 페이지가 아니라 `lesson.json`을 고친다. 학습자가 보는 문구를 기준으로 삼는다 | claim review를 6개 다시 돌린다 |
| M10의 `.link.flood`는 쓰지 않는 페이지에서만 지운다 | 없음 |
| M10의 하나뿐인 fault select는 고정 렌더로 바꾼다 | 장애 시나리오를 늘리면 선택 UI를 다시 넣어야 한다 |
| M11은 다음 버튼 강조만 넣고 나머지 UUF 기능은 넣지 않는다 | Week 01과 UUF 화면이 조금 다르다 |
| M12는 공유 JS 파일 하나에 `mount` 함수 하나로 모은다 | 공유 파일을 바꾸면 12페이지가 함께 바뀐다 |
| `browser_checks`는 레슨마다 같은 형식의 문자열 하나로 쓴다 | 예전 세부 기록은 git 기록에만 남는다 |
| 상시 승인 범위 안에서 push와 Draft PR까지만 하고, merge와 main push는 하지 않는다 | 사용자가 닫을 수 있는 Draft PR 하나가 남는다 |

## 8. 지켜야 할 규칙

**글쓰기**
- 한국어로 쓴다.
- 원리를 쉬운 말로 먼저 설명하고, 명세 이름은 그다음에 쓴다.
- 약어는 처음 나올 때 풀어 쓴다.
- 출처 URL은 본문에 쓰지 않는다. 끝의 접힌 참고 문서 블록에만 둔다.

**claim과 출처**
- claim의 `evidence`는 출처 문장을 그대로 옮긴다. 20자 이상이어야 한다.
- 출처는 https 주소여야 하고, 도메인은 cisco.com, rfc-editor.org, ietf.org, ieee.org 중 하나다.
- `lesson.json`이나 `index.html`을 고치면 claim review를 다시 돌린다.
- UNSURE도 실패다. 리뷰 프롬프트와 판정 기준은 바꾸지 않는다.

**합성 값**

| 종류 | 쓸 수 있는 값 |
|---|---|
| IPv4 | 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 |
| IPv6 | 2001:db8::/32 |
| MAC | 0000.5e00.53xx |
| 호스트 | PC-A, SW1, R1, Server |
| 환경 | "환경 A/B" |

- 점으로 나뉜 네 부분 이상의 절 번호는 쓰지 않는다. 스캐너가 IPv4로 읽는다. 무시 주석은 없다.

**Cisco 기준**
- Cisco IOS / IOS XE를 기준으로 쓴다.
- 출력 예시에는 "합성 데이터 / 실습용 예상값"을 표시한다.
- NX-OS와 Junos 문법은 쓰지 않는다.

**timeline**
- `timeline.requested`는 `+09:00`이 붙은 ISO 8601이다.
- 나머지 값은 `""` 또는 시간대가 있는 ISO 8601이다.

**git과 PR**
- 커밋 메시지는 `lesson: …`로 시작한다.
- main에 push하지 않고, merge하지 않는다.
- PR #17, #19, #20, #22는 건드리지 않는다.
- Cloudflare Workers Builds 실패는 무시한다.

**비밀 정보**
- gh 인증과 비밀값은 사람이 넣는다.
- 사람 이름, 계정, 실제 장비, 기관 정보는 어디에도 쓰지 않는다.

## 9. 참고 경로

| 경로 | 내용 | git |
|---|---|---|
| `docs/superpowers/specs/2026-12-10-week01-rebuild-design.md` | 설계 문서 | 있음 |
| `docs/superpowers/plans/2026-12-10-week01-rebuild.md` | 구현 계획 | 있음 |
| `docs/handoff/2026-12-06/README.md` | 레슨 페이지 형식 | 있음 |
| `tests/test_week01_lessons.py` | W01 페이지 테스트 | 있음 |
| `data/daily-topics/w01.json` | W01 주제 목록 | 있음 |
| `build/pr-week01-rebuild.md` | PR #42 본문 | 없음(ignore) |

## 10. 나중에 할 일

- OSI 쇼츠에 시각 자료를 넣는다.
- `check-mobile-ui.mjs`의 Windows 경로 문제를 고친다.
- 쇼츠 카드 순서(hook → 요약 → 구조 → 예시 → 답/조건 → 복습)를 자동으로 검사한다.
- `visualization.html`의 PNG 내보내기에서 나는 cssRules 콘솔 오류를 정리한다.
