# 매일 레슨 자동 생성 파이프라인 설계

> 상태: 초안, 승인 전 (2026-12-06). 표시 규칙: **(사용자 결정)**은 사용자가 대화에서 정한 것, **(제안)**은 Claude가 정한 값이다. 제안은 사용자가 바꿀 수 있다.
> 앞선 설계: `docs/superpowers/specs/2026-12-06-learning-pipeline-design.md` (Notion 요청 1건 → 레슨). 이 문서는 그 흐름에 "매일 예약 생성" 경로를 더하고, Codex 판정을 뺀다.

## 1. 왜 만드나

- 매일 정해진 두 시간(07:50, 17:50 KST)에, 그 주 커리큘럼 주제에 맞는 레슨이 하나씩 GitHub Pages에 올라와 있게 한다. 오전·오후에 휴대폰으로 학습한다. **(사용자 결정)**
- Notion 요청이 필요 없다. 생성 → 검사 → Pages 배포가 사람 손 없이 한 파이프라인으로 끝난다. **(사용자 결정)**
- 특정 개념을 따로 공부하고 싶을 때의 수시 레슨은 사용자가 Codex Cloud로 따로 처리한다. 이 설계의 범위가 아니다. **(사용자 결정)**
- 개인 학습 사이트라서 잘못돼도 서비스 장애가 아니다. 그래서 Codex 판정은 빼고, GitHub Actions와 Claude 안에서 할 수 있는 검사로 바꾼다. **(사용자 결정)**
- 추가 비용은 쓰지 않는다. OpenAI·Anthropic API 키를 쓰는 방식은 제외한다. **(사용자 결정)**

## 2. 목표 / 하지 않을 것 / 실패로 보는 것

**목표**
- 매일 07:50 KST와 17:50 KST에 실행한다. **(사용자 결정)** 실행마다 레슨 하나, 하루 두 개(오전 `am`, 오후 `pm`)를 만든다. 오전은 그날 하위 주제의 개념, 오후는 같은 하위 주제의 응용·장애 분석이다. **(제안: 두 실행이 각각 다른 레슨을 만든다는 해석과 오전·오후 나누기)**
- 모든 필수 검사가 통과하면 사람 승인 없이 main에 merge되고 Pages에 배포된다. **(사용자 결정: 자동 merge)**
- 실패하면 사용자가 알 수 있는 흔적(열린 PR 또는 GitHub 이슈)이 남는다.

**하지 않을 것**
- Notion 요청 경로의 자동화, Notion 상태 갱신.
- Codex 판정(로컬 CLI든 클라우드든).
- 일일 레슨을 코스 공용 대시보드 데이터(`data/*.js`: 개념 회상, 복습 필요 질문)에 넣기. 일일 레슨은 독립 페이지와 레슨 목록으로만 둔다. 퀴즈 진행은 그 페이지의 브라우저 LocalStorage에만 남는다. 대시보드 연결이 필요하면 나중에 사람이 검토하는 별도 PR로 한다. **(사용자 결정)**
- 일일 레슨의 `record-lesson` 기록. `record-lesson`은 Notion 행이 있는 레슨용으로 그대로 둔다. **(제안)**
- 정보처리기사 주차(W17–W20)와 최종 정리 기간(07-12~07-15)의 레슨 생성. 허용 출처 도메인(cisco.com, rfc-editor.org, ietf.org, ieee.org)으로는 근거를 댈 수 없고, 최종 정리는 개인 포트폴리오 작업이라서다. **(제안)**
- Week 01 다시 만들기. Week 01은 이미 있다. 파이프라인은 2026-12-07(W02 1일차)부터 시작한다. **(제안)**
- 기존 `data/week-01.js`, study-ui 질문 ID, 저장 키, Notion 저장 형식 바꾸기.
- 놓친 실행 채우기(backfill). 예약 실행이 한 번 빠지면 그 회차 레슨은 없다. **(제안)**

**실패로 보는 것 (기능은 돌아가도 실패)**
- 민감 값(실제 IP·MAC·호스트명·denylist 이름)이 main에 들어간다. 공개 레포라서 PR 브랜치에 push되는 것도 실패로 본다(그래서 push 전에 denylist까지 검사한다, 6.1).
- `lesson.json`의 주장(claim)이 출처 본문으로 받쳐지지 않는데 자동 merge된다.
- 자동 merge되는 PR이 허용 파일 밖(워크플로, 도구, AGENTS.md, 공용 JS·데이터)을 바꾼다. 사람이 안 보는 PR이므로 범위를 기계로 막아야 한다.
- 실패했는데 아무 흔적이 없다.
- 돈이 든다.

## 3. 제약

- **비용 0.** Claude 구독에 포함된 클라우드 예약 작업, 공개 레포의 무료 GitHub Actions, 무료 GitHub Pages만 쓴다. (레포는 public이다.)
- **구독 사용량.** 하루 두 번 실행은 구독의 클라우드 사용량과 예약 실행 한도를 하루 두 번 쓴다. 돈은 더 들지 않지만, 같은 날 다른 Claude 작업에 쓸 사용량이 줄어든다. 플랜의 예약 실행 한도는 예약 작업을 만들 때 확인한다.
- **저장하는 자격 증명 없음.** 클라우드 에이전트는 git push만 한다. PR 열기, 라벨, merge, 배포, 이슈는 GitHub Actions가 레포의 `GITHUB_TOKEN`으로 한다. 따로 만든 GitHub 토큰을 클라우드에 두지 않는다. **(사용자 결정)**
- **AGENTS.md 규칙은 그대로 적용된다.** into 스킬 형식, visualize 스킬(독립 시각화 페이지), Cisco 우선 규칙(IOS/IOS XE 기본, 플랫폼 표시), 학습 표현 규칙(약어 풀기, 출처는 접힌 참고 블록), 모바일 디자인 A, 쇼츠 카드 형식과 스와이프 방향, 레슨 HTML 계약, `lesson.json` 스키마, 민감 값 규칙.
- **허용 출처 도메인**: cisco.com, rfc-editor.org, ietf.org, ieee.org(하위 도메인 포함, https만).
- **cisco.com은 `check_lesson`의 가져오기에 HTTP 403을 준다**(2026-12-06 확인, 로컬 PC 기준). 그래서 주장의 출처는 RFC·IETF·IEEE 문서로 잡고, Cisco 문서는 본문 배경과 참고 블록에만 쓴다. 클라우드나 Actions에서 cisco.com이 열리면 그때 다시 정한다.
- **denylist**: CI에는 `SENSITIVE_DENYLIST` 비밀값, 클라우드 환경에는 같은 이름의 환경 변수로 둔다. **(사용자 결정)** 에이전트는 이 값을 검사 도구에만 넘기고, 파일·커밋·PR·이슈·로그 어디에도 옮겨 적지 않는다. denylist 자체는 절대 커밋하지 않는다.
- **사람이 하는 것**: GitHub 설정 변경, 비밀값·환경 변수 입력, 로그인. Claude는 자격 증명을 입력하지 않는다.

## 4. 검토한 방식

| 방식 | 내용 | 판단 |
|---|---|---|
| A. Actions + API 키 | `openai/codex-action`이나 Claude Code Action을 예약 워크플로로 돌린다 | 버림. API 키 사용량만큼 돈이 든다. **(사용자 결정)** |
| B. 이 PC에서 예약 | Codex 앱 Automations, Windows 작업 스케줄러 + Claude CLI | 버림. 실행 시각마다 PC가 켜져 있고 앱이 떠 있어야 한다. |
| C. Codex Cloud | 클라우드에서 Codex 실행 | 버림. 예약 기능이 없고 `@codex` 호출이나 사람이 시작해야 한다. |
| **D. Claude 클라우드 예약 작업 → Actions가 검사·merge·배포** | 구독에 포함된 클라우드 에이전트가 cron으로 레슨을 만들어 브랜치에 push만 한다. 그 push를 받은 Actions 워크플로 하나가 PR을 열고, 검사하고, merge하고, Pages에 배포한다. | **고름. (사용자 결정)** 비용 0, PC 불필요, 저장 토큰 없음. 대신 Codex 같은 독립 판정이 없고, 같은 모델이 만든 레슨을 같은 모델이 검토한다. 개인 학습용이라 이 약점을 받아들인다. |

D 안의 merge 방법도 둘을 비교했다.

| merge 방법 | 판단 |
|---|---|
| 에이전트가 `gh pr merge --auto` | 버림. 클라우드 에이전트가 토큰 없이 `gh`로 라벨·자동 merge를 할 수 있는지 확실하지 않고, 토큰을 두면 클라우드에 자격 증명이 생긴다. |
| **Actions 워크플로가 검사 통과 뒤 merge하고, 같은 실행에서 Pages 배포** | **고름. (사용자 결정)** `GITHUB_TOKEN`으로 한 push는 다른 워크플로와 legacy Pages 빌드를 시작하지 않으므로, 배포까지 같은 워크플로 안에서 끝낸다. Pages 소스를 "GitHub Actions"로 한 번 바꾼다. |

## 5. 전체 흐름

```
07:50 · 17:50 KST  Claude 클라우드 예약 작업 시작 (레포 체크아웃)
  │  .claude/skills/daily-lesson/SKILL.md 를 따른다
  ├─ 1. 지금 시각(Asia/Seoul) → 날짜와 회차(12시 전 am, 뒤 pm)
  │     → data/curriculum.json 에서 주차 찾기. 생성 안 하는 주차면 조용히 끝
  ├─ 2. 이 회차 레슨이 main에 있거나 이 회차 브랜치가 origin에 있으면 끝 (중복 방지)
  ├─ 3. data/daily-topics/wNN.json 을 main → 그 주 열린 일일 브랜치 순으로 찾고,
  │     어디에도 없으면 그 주 일별·회차별 주제를 만들어 둔다
  ├─ 4. 출처 찾기 → 레슨 만들기 (into → Academy 5탭 → visualize)
  ├─ 5. 클라우드 안 검사: scan(denylist 포함) · check_lesson · pytest · node 회귀
  │     scan이 무언가 찾으면 push하지 않고 끝
  ├─ 6. Claude 주장 검토(새 하위 에이전트) → lessons/<slug>/review.json
  └─ 7. git push origin feat/lesson-wNN-dNN-am|pm-<topic>
  ▼
GitHub Actions  .github/workflows/daily-lesson.yml  (그 브랜치 push로 시작)
  ├─ PR 열기(없으면), 라벨 daily-lesson
  ├─ 검사: scan(denylist) · lesson-check · e2e-mobile · regression · mobile-smoke · daily-scope · claim-review
  ├─ 전부 성공 → PR squash merge, 브랜치 삭제
  │   claim-review 만 실패 → PR draft + needs-review, merge 안 함
  │   다른 검사 실패 → PR 열린 채, 이슈 daily-lesson-failed
  └─ merge 뒤 레슨 목록을 만들어 main을 GitHub Pages에 배포 → /lessons/<slug>/ 확인(smoke)
09:50 · 19:50 KST  Actions 감시 작업: 생성 주차인데 방금 회차의 브랜치·레슨이 없으면 이슈
```

## 6. 부품별 설계

### 6.1 예약 작업과 클라우드 환경

- Claude 클라우드 예약 작업(`schedule` 스킬로 만든다) 하나. cron `50 8,22 * * *`(UTC) = 매일 17:50 KST, 07:50 KST. **(사용자 결정: 시각)** UTC 22:50 실행은 한국 날짜로 다음 날 아침이므로, 날짜와 회차는 반드시 Asia/Seoul 기준으로 계산한다. 예약 작업이 cron 식 하나에 두 시각을 받지 못하면 같은 프롬프트로 예약 작업 두 개(`50 22 * * *`, `50 8 * * *`)를 만든다.
- 예약 작업의 프롬프트는 짧게 둔다: "`.claude/skills/daily-lesson/SKILL.md`를 따라 오늘 레슨을 만든다." 실제 절차는 레포의 스킬 파일에 둔다. 그래야 절차가 버전 관리되고 PR로 검토된다. **(제안)**
- 클라우드 환경 설정(사용자가 한다):
  - 네트워크 허용 목록: `rfc-editor.org`, `www.rfc-editor.org`, `ietf.org`, `datatracker.ietf.org`, `ieee.org`, `standards.ieee.org`, `cisco.com`, `www.cisco.com`, 그리고 기본 개발 도메인(GitHub, PyPI, npm, Playwright 브라우저 다운로드).
  - 환경 변수 `SENSITIVE_DENYLIST`: CI 비밀값과 같은 내용. 그래서 클라우드의 `scan_sensitive.py --require-denylist`가 push 전에 전체 검사를 한다. **(사용자 결정)**
- 레포 접근은 Claude GitHub 앱으로 받는다. 에이전트에게 필요한 권한은 브랜치 push뿐이다.

### 6.2 커리큘럼 데이터

- **`data/curriculum.json`** (새 파일). 32주 표를 레포로 옮긴다. 원본은 위키에 복사된 Notion Master Curriculum이다(위키는 읽기만). 날짜와 주제만 옮기고, 개인·기관 정보는 옮기지 않는다.
  ```json
  {"timezone": "Asia/Seoul",
   "weeks": [
     {"week": "W02", "start": "2026-12-07", "end": "2026-12-13", "track": "network",
      "topic": "Ethernet, MAC, ARP", "generate": true},
     {"week": "W17", "start": "2027-03-22", "end": "2027-03-28", "track": "certification",
      "topic": "정보처리기사 실기 원서·취약 진단", "generate": false}
   ]}
  ```
  W01부터 최종 정리까지 33줄 모두 넣는다. W01, W17–W20, 최종 정리는 `generate: false`. **(제안)**
- **일차·회차 계산**: 오늘(Asia/Seoul) − `start` + 1 = 일차, `dNN`으로 쓴다. 실행 시각이 12:00 KST 전이면 `am`, 뒤면 `pm`. 주 길이가 7일이 아닌 주(W05는 4일, W06은 10일)도 달력 하루에 레슨 두 개다. **(제안)**
- **`data/daily-topics/wNN.json`** (새 파일, 주마다 하나). 그 주의 첫 실행에서 파일이 없으면 에이전트가 만든다. 주제를 그 주 날짜 수만큼 하위 주제로 나누고, 날마다 오전·오후 항목을 둔다.
  ```json
  {"week": "W02", "topic": "Ethernet, MAC, ARP",
   "days": [{"day": "d01", "date": "2026-12-07", "title": "Ethernet 프레임 구조",
             "slots": [{"id": "w02-d01-am", "focus": "프레임 필드와 역할"},
                       {"id": "w02-d01-pm", "focus": "캡처로 필드 읽기, 잘못된 프레임 찾기"}]}]}
  ```
  - 날 순서는 기초 → 응용 → 장애 분석. 마지막 날은 그 주 복습·종합. 하루 안에서는 오전이 개념, 오후가 같은 하위 주제의 응용·장애 분석이다. **(제안)**
  - 한번 만든 파일의 지난 항목은 다시 쓰지 않는다. 사용자가 이 파일을 직접 고쳐서 남은 회차 주제를 바꿀 수 있다.
  - 이 파일은 그 주 첫 레슨 브랜치에 같이 들어간다. 앞 회차 PR이 아직 merge되지 않았으면 다음 회차는 그 브랜치의 파일을 그대로 가져와 쓴다. 두 PR이 같은 내용의 새 파일을 더하므로 merge 충돌이 나지 않는다. 내용이 다르면 `daily-scope`가 실패로 본다. **(제안)**
  - 참고: `plan/window1-competency-map` 브랜치(main 아님)에 W02–W04 예약 ID(`w02-d01/am` 형식, 하루 오전·오후)가 있다. 회차 ID는 이와 맞춰 `wNN-dNN-am|pm`으로 쓴다(슬래시는 slug 규칙에 맞지 않아 하이픈으로 바꾼다). 그 브랜치에 주제 목록이 있으면 일별 주제 순서의 참고로만 읽는다. **(제안)**

### 6.3 레슨 만들기 (`daily-lesson` 스킬)

`.claude/skills/daily-lesson/SKILL.md`(새 파일). `new-lesson` 스킬의 3·4단계와 검사를 Notion 없이 쓴다.

- **slug**: `wNN-dNN-am|pm-<주제 영문 슬러그>`. 예: `w02-d01-am-ethernet-frame`, `w02-d01-pm-ethernet-frame-capture`. 폴더 이름과 같다. 브랜치는 `feat/lesson-<slug>`.
- **중복 방지**: 이 회차의 `lessons/wNN-dNN-am|pm-*`가 main에 있거나, origin에 `feat/lesson-wNN-dNN-am|pm-*` 브랜치가 있으면(`git ls-remote`) 아무것도 하지 않고 끝낸다. 오전 레슨이 실패해도 오후 회차는 자기 레슨을 만든다.
- **출처**: 허용 도메인 공식 문서에서 주장 1–5개(보통 3개). 근거 문장은 페이지 문장을 그대로 옮긴다.
- **화면**: `docs/handoff/2026-12-06/README.md`의 Academy 방식, 기준 구현 `lessons/unknown-unicast-flooding/index.html`을 복사해 쓴다(탭 5개: 개념·시각화·퀴즈·쇼츠·실습). 시각화는 `.agents/skills/visualize`로 `lessons/<slug>/visualization.html`에 만든다. 퀴즈는 3개 이상, study-ui 사용, `[data-quiz]` 대체 목록 유지.
  - 기준 구현은 PR 24(`feat/lesson-unknown-unicast-flooding`)에 있다. 파이프라인 시작 전에 PR 24가 main에 merge돼 있어야 한다(사용자가 merge한다).
- **Cisco 명령과 기본값**: cisco.com을 받아 확인하지 못한 IOS/IOS XE 명령·기본값은 본문에 "Cisco 명령 참조로 확인 안 함" 표시를 단다. 기준 구현과 같은 방식이다. **(제안)**
- **`lesson.json`**: `request`는 `schedule:wNN-dNN-am` 또는 `schedule:wNN-dNN-pm`. `timeline.requested`는 예약 실행 시작 시각(`+09:00` ISO 8601). 나머지 timeline은 빈 문자열.
- **레슨 목록**: 브랜치에서 고치지 않는다. 배포할 때 만든다(6.6). 두 회차 PR이 같은 파일을 고쳐 충돌하는 일을 없애기 위해서다. **(제안)**
- **커밋**: 레슨 폴더와 (그 주 첫 레슨이면) 주제 파일을 커밋 하나로. 메시지는 `lesson: add <slug> (daily)`. 그다음 `git push -u origin feat/lesson-<slug>`.
- 클라우드 실행에서 PR·라벨·이슈는 만들지 않는다. Actions가 한다.

### 6.4 검사 (Codex 판정 대신)

검사 범위는 `lesson.json`의 주장 1–5개다. 레슨 본문의 다른 문장 전체를 출처와 대조하지는 않는다(앞선 설계와 같은 범위). **(제안)**

| 검사 | 어디서 | 막는 것 |
|---|---|---|
| `scan` (`scan_sensitive.py --require-denylist`) | 클라우드(push 전) + Actions | 실제 IP·MAC·IPv6, denylist 이름 |
| `lesson-check` (`check_lesson.py`) | 클라우드 + Actions | `lesson.json` 스키마, 출처 도메인, 근거 문장이 실제 출처 본문에 있는지 |
| `e2e-mobile` (`pytest`) | 클라우드 + Actions | 375×812 가로 스크롤, 콘솔 오류, 퀴즈 계약 |
| `regression`, `mobile-smoke` | 클라우드 + Actions | 공용 study-ui·회귀 |
| **`daily-scope` (새)** | Actions | 일일 레슨 브랜치가 허용 파일 밖을 바꾸는 것 |
| **Claude 주장 검토 (새)** + **`claim-review` (새)** | 검토는 클라우드, 결과 확인은 Actions | 근거 문장이 주장을 실제로 받쳐 주지 않는 것 |

- Actions 쪽 검사는 모두 `daily-lesson.yml` 안에서 돈다. 기존 `verify.yml`·`learning-checks.yml`의 잡은 재사용 워크플로(`workflow_call`)로 바꿔 두 곳에서 같이 쓴다. 같은 검사를 두 벌 쓰지 않는다. **(제안)**
- **`daily-scope`**: 바뀐 파일이 아래 목록 안에만 있어야 통과한다.
  - `lessons/<slug 하나>/**` (slug는 브랜치 이름과 같아야 한다)
  - `data/daily-topics/wNN.json` (새로 더하는 경우만. main에 이미 있으면 바꾸지 못한다)
- **Claude 주장 검토**: Codex가 하던 일을 같은 실행 안에서 새 하위 에이전트가 한다.
  - 하위 에이전트에게는 `lesson.json`의 주장과 `build/sources/`에 받아 둔 출처 본문만 준다. 레슨을 만든 대화 맥락은 주지 않는다.
  - 주장마다 `PASS` / `FAIL` / `UNSURE`와, 판단 근거가 된 출처 문장을 돌려준다. `UNSURE`는 실패다(기존 규칙 유지).
  - 실패하면 주장과 근거를 고쳐 최대 2번 다시 검토한다. 그래도 전부 PASS가 아니어도 push는 한다(사람이 보게). **(제안)**
  - 결과는 `lessons/<slug>/review.json`에 쓴다: 주장 id별 판정, 근거 문장, 검토 시각, `lesson.json`의 해시.
  - 판정 기준이나 검토 프롬프트를 바꿔서 통과시키지 않는다(기존 규칙 유지).
- **`claim-review` (Actions)**: `review.json`이 있고, 그 해시가 지금 `lesson.json`과 같고, 모든 주장이 `PASS`인지 본다. CI가 판정을 다시 하지는 못한다(API 키 없음). 이 검사는 "검토를 건너뛰거나 검토 뒤에 주장을 바꾼 것"만 막는다.

### 6.5 Codex 판정 제거 **(사용자 결정: 판정 제외 / 제안: 지우는 범위)**

- `.github/workflows/verify.yml`의 `codex-verdict` 잡을 지운다.
- `tools/codex_verdict.py`, `tests/test_codex_verdict.py`를 지운다. main에는 `verdicts/` 폴더가 없다.
- PR 24에 들어 있는 `verdicts/unknown-unicast-flooding.json`은 PR 24에서 지운다(이 파이프라인이 만든 PR이라 고칠 수 있다). PR 24 본문의 Codex 판정 절도 정리한다.
- `new-lesson` 스킬: 5단계의 Codex 실행, 멈춤 조건의 Codex 줄, 끝 보고의 `codex-verdict`를 지우고 6.4의 Claude 주장 검토(`review.json`)로 바꾼다. Notion 요청 경로는 계속 Draft PR + 사람 merge다.
- `record-lesson` 스킬: `verified`는 남은 필수 검사가 모두 성공한 가장 늦은 시각으로 바꾸고, 판정 파일 재생성 단계를 지운다.
- 앞선 설계 문서에는 "2026-12-06 변경: Codex 판정 제외" 메모만 단다. 내용은 고쳐 쓰지 않는다.

### 6.6 학습 진입점

- 지금 루트 `index.html`은 `lessons/`를 어디에도 연결하지 않는다. 매일 레슨이 생겨도 찾을 길이 없다.
- `lessons/index.html`(날짜·회차 역순 목록, 오늘 오전·오후 레슨을 맨 위에 크게)을 만든다. 이 페이지는 `lessons/index.json`을 읽는다. **(제안)**
- `lessons/index.json`은 커밋하지 않는다. 배포 잡이 `lessons/*/lesson.json`(title, request)과 `data/daily-topics/*.json`(date, week)에서 만들어 Pages 결과물에 넣는다(예: `tools/build_lesson_index.py`). `daily-lesson.yml`과 `pages.yml`이 같은 스크립트를 쓴다. 로컬에서 볼 때는 이 스크립트를 한 번 돌린다. **(제안)**
- 루트 `index.html`에 "오늘의 레슨" 링크를 한 번 넣는다(구현 PR에서, 자산 버전 올림). **(제안)**
- `lessons/index.html`도 레슨 HTML과 같은 기준(375px, 가로 스크롤 없음, 콘솔 오류 없음)을 지킨다.

### 6.7 merge와 배포 (`daily-lesson.yml`) **(사용자 결정: Actions가 한다)**

- 시작 조건: `feat/lesson-w*-d*-*` 브랜치 push. 사람이 만든 다른 브랜치(`feat/lesson-unknown-unicast-flooding` 같은)는 이름 형식이 달라 해당되지 않는다.
- 순서:
  1. 그 브랜치의 PR이 없으면 연다(제목 `lesson: <title> (daily)`, 라벨 `daily-lesson`). PR 본문에는 주장·출처 표와 `review.json` 판정 표를 넣는다.
  2. 6.4의 Actions 검사를 모두 돌린다.
  3. 전부 성공하면 `gh pr merge --squash --delete-branch`로 바로 merge한다(GitHub 자동 merge 설정은 쓰지 않는다).
  4. 같은 워크플로의 다음 잡이 main을 체크아웃해 레슨 목록을 만들고(6.6) `actions/upload-pages-artifact` → `actions/deploy-pages`로 배포한다.
  5. 배포 뒤 `/lessons/<slug>/`가 200을 주는지 확인한다(smoke).
- 왜 한 워크플로인가: `GITHUB_TOKEN`으로 만든 PR·push는 다른 워크플로(`pull_request`, `push`, `deployment_status`)를 시작하지 않는다. 그래서 PR 생성으로 `learning-checks.yml`이 돌기를, merge push로 Pages 빌드가 돌기를 기대할 수 없다. 검사·merge·배포·smoke를 한 실행 안에 둔다.
- 같은 날 두 회차가 겹쳐도 되도록 배포 잡은 `concurrency: pages`로 한 번에 하나씩 돈다. merge 잡은 merge 직전에 PR이 main 기준으로 merge 가능한지 다시 확인한다. **(제안)**
- 사람이 merge하는 다른 PR의 배포: Pages 소스가 "GitHub Actions"로 바뀌면 legacy 빌드가 멈추므로, main push에 배포하는 `pages.yml`을 같이 만든다. 기존 `deploy-smoke.yml`은 이 배포에 맞게 고친다(빌더 몫).
- 레포 설정(사용자가 한다):
  1. Settings → Pages → Source를 "GitHub Actions"로.
  2. Settings → Actions → General → Workflow permissions: "Read and write" + "Allow GitHub Actions to create and approve pull requests" 켜기(`GITHUB_TOKEN`이 PR을 열 수 있게).
  3. (권장) main 규칙(ruleset): 위 Actions 검사를 필수 상태 검사로. 관리자 우회 허용. merge하는 주체가 사용자 관리자 계정이 아니라 `github-actions`라서, 우회 허용이 무인 merge의 검사 생략으로 이어지지 않는다. 사용자의 다른 PR도 이 검사를 거치게 된다. **(제안)**

### 6.8 AGENTS.md 규칙 바꾸기

- "main에 직접 push·merge 금지. A person merges." →
  "main에 직접 push 금지. 일일 레슨 브랜치(`feat/lesson-wNN-dNN-am|pm-*`)는 `daily-lesson.yml`이 필수 검사를 모두 통과시킨 뒤 merge한다. 그 밖의 PR은 사람이 merge한다." **(사용자 결정: 자동 merge)**
- Codex 문단 → Claude 주장 검토(6.4) 설명으로 바꾼다.
- `lesson.json`의 `request` 규칙 → "`https://www.notion.so/`·`https://notion.so/`로 시작하거나 `schedule:wNN-dNN-am|pm` 형식". `tools/check_lesson.py`의 `REQUEST_PREFIXES` 검사와 테스트도 같이 바꾼다.
- 브랜치 규칙에 일일 레슨 브랜치 형식을 더한다. 인프라 작업은 이번에 `feat/daily-lesson-pipeline`에서 한다(`feat/pipeline-setup`은 이미 squash merge돼 main과 갈라졌다). 규칙 문구를 "`feat/pipeline-*` 또는 `feat/daily-lesson-pipeline`"처럼 넓힌다. **(제안)**
- denylist 줄에 "클라우드 환경 변수 `SENSITIVE_DENYLIST`"를 더한다.

### 6.9 실패 처리 **(제안)**

| 상황 | 결과 |
|---|---|
| 생성 안 하는 주차 | 아무것도 남기지 않고 끝 |
| 이미 이 회차 레슨·브랜치가 있음 | 끝 |
| 출처를 못 찾음, 클라우드 검사가 고쳐지지 않음 | push 없음. 실행 2시간 뒤(09:50, 19:50 KST) 감시 작업이 이슈 `daily lesson missing: wNN-dNN-am|pm`(라벨 `daily-lesson-failed`)를 연다. 이유는 Claude 앱의 예약 작업 실행 기록에서 본다. GitHub 예약 워크플로는 몇십 분 늦게 돌 수 있어서 간격을 2시간으로 둔다 |
| 클라우드 scan이 민감 값 발견 | push 없음(위와 같이 감시 작업이 이슈). 실행 기록에도 값은 적지 않고 파일과 줄 번호만 적는다 |
| Claude 주장 검토 실패 | push는 한다. `claim-review` 실패 → PR draft + `needs-review`, merge 없음 |
| Actions의 다른 검사 실패 | PR이 열린 채 남고, 이슈 `daily lesson failed: wNN-dNN-am|pm`. 사용자가 고치거나 닫는다. 고쳐서 push하면 워크플로가 다시 돈다 |
| 배포 smoke 실패 | 이슈. main은 이미 merge된 상태다 |
| 다음 회차 | 앞 회차 실패와 상관없이 다음 회차 주제로 간다. 다시 시도하지 않는다 |

GitHub 이슈와 PR은 GitHub 앱·메일 알림으로 사용자에게 보인다.

## 7. 사용자가 할 일 (구현 전후)

1. PR 24를 확인하고 merge(기준 구현이 main에 있어야 한다).
2. 구현 PR을 검토하고 merge.
3. GitHub 설정: Pages 소스 "GitHub Actions", Actions 쓰기 권한과 PR 생성 허용, (권장) main ruleset.
4. Claude 클라우드 환경: 네트워크 허용 목록에 출처 도메인 추가, 환경 변수 `SENSITIVE_DENYLIST` 추가, Claude GitHub 앱이 이 레포에 push할 수 있는지 확인.
5. 예약 작업 생성은 구현 PR이 merge된 뒤 Claude가 `schedule` 스킬로 만든다(사용자 계정에 생긴다). 첫 실행은 바로 한 번 돌려 확인한다.

## 8. 빌더에게 남긴 것

- `daily-lesson` 스킬 본문의 정확한 문장, 일별 주제를 나누는 기준의 세부.
- `daily-lesson.yml`의 잡 구성, 기존 검사 잡을 `workflow_call`로 나누는 방법, `daily-scope`·`claim-review` 구현.
- `pages.yml`과 `deploy-smoke.yml`을 Actions 배포 방식에 맞추는 방법.
- `lessons/index.html` 화면 세부(기존 Academy 파란 라이트 테마를 따른다).
- 클라우드 실행에서 Playwright·Chromium 설치가 안 되면 로컬 e2e는 건너뛰고 CI에 맡긴다. 이때 `review.json`과 PR 본문에 "클라우드에서 브라우저 검사 못 함"이라고 적는다(없는 검사를 했다고 쓰지 않는다).
- 첫 주(W02) 동안은 결과를 보고 일별·회차별 주제 나누기와 검토 기준을 다듬는다.
- 한 실행이 길어져 12:00 KST를 넘겨도 회차는 실행 시작 시각으로 정한다.
