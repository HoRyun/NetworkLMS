# 매일 레슨 자동 생성 파이프라인 설계

> 상태: 초안, 승인 전 (2026-12-06). 표시 규칙: **(사용자 결정)**은 사용자가 대화에서 정한 것, **(제안)**은 Claude가 정한 값이다. 제안은 사용자가 바꿀 수 있다.
> 앞선 설계: `docs/superpowers/specs/2026-12-06-learning-pipeline-design.md` (Notion 요청 1건 → 레슨). 이 문서는 그 흐름에 "매일 예약 생성" 경로를 더하고, Codex 판정을 뺀다.

## 1. 왜 만드나

- 매일 정해진 시간에, 그 주 커리큘럼 주제에 맞는 레슨 하나가 GitHub Pages에 올라와 있게 한다. 아침에 휴대폰으로 바로 학습한다. **(사용자 결정)**
- Notion 요청이 필요 없다. 생성 → 검사 → Pages 배포가 사람 손 없이 한 파이프라인으로 끝난다. **(사용자 결정)**
- 특정 개념을 따로 공부하고 싶을 때의 수시 레슨은 사용자가 Codex Cloud로 따로 처리한다. 이 설계의 범위가 아니다. **(사용자 결정)**
- 개인 학습 사이트라서 잘못돼도 서비스 장애가 아니다. 그래서 Codex 판정은 빼고, GitHub Actions와 Claude 안에서 할 수 있는 검사로 바꾼다. **(사용자 결정)**
- 추가 비용은 쓰지 않는다. OpenAI·Anthropic API 키를 쓰는 방식은 제외한다. **(사용자 결정)**

## 2. 목표 / 하지 않을 것 / 실패로 보는 것

**목표**
- 매일 05:30 KST에 그날의 레슨 하나를 만든다. **(제안: 시간)**
- 모든 필수 검사가 통과하면 사람 승인 없이 main에 자동 merge되고 Pages에 배포된다. **(사용자 결정: 자동 merge)**
- 실패하면 사용자가 알 수 있는 흔적(열린 PR 또는 GitHub 이슈)이 남는다.

**하지 않을 것**
- Notion 요청 경로의 자동화, Notion 상태 갱신.
- Codex 판정(로컬 CLI든 클라우드든).
- 정보처리기사 주차(W17–W20)와 최종 정리 기간(07-12~07-15)의 레슨 생성. 허용 출처 도메인(cisco.com, rfc-editor.org, ietf.org, ieee.org)으로는 근거를 댈 수 없고, 최종 정리는 개인 포트폴리오 작업이라서다. **(제안)**
- Week 01 다시 만들기. Week 01은 이미 있다. 파이프라인은 2026-12-07(W02 1일차)부터 시작한다. **(제안)**
- 기존 `data/week-01.js`, study-ui 질문 ID, 저장 키, Notion 저장 형식 바꾸기.
- 놓친 날 채우기(backfill). 예약 실행이 하루 빠지면 그날 레슨은 없다. **(제안)**

**실패로 보는 것 (기능은 돌아가도 실패)**
- 민감 값(실제 IP·MAC·호스트명·denylist 이름)이 한 번이라도 main에 들어간다.
- 출처 본문에 없는 주장이 담긴 레슨이 자동 merge된다.
- 자동 merge되는 PR이 레슨 폴더 밖(워크플로, 도구, AGENTS.md, 공용 JS)을 바꾼다. 사람이 안 보는 PR이므로 범위를 기계로 막아야 한다.
- 실패했는데 아무 흔적이 없다.
- 돈이 든다.

## 3. 제약

- **비용 0.** Claude 구독에 포함된 클라우드 예약 작업, 공개 레포의 무료 GitHub Actions, 무료 GitHub Pages만 쓴다. (레포는 public이다.)
- **AGENTS.md 규칙은 그대로 적용된다.** into 스킬 형식, visualize 스킬(독립 시각화 페이지), Cisco 우선 규칙(IOS/IOS XE 기본, 플랫폼 표시), 학습 표현 규칙(약어 풀기, 출처는 접힌 참고 블록), 모바일 디자인 A, 쇼츠 카드 형식과 스와이프 방향, 레슨 HTML 계약, `lesson.json` 스키마, 민감 값 규칙.
- **허용 출처 도메인**: cisco.com, rfc-editor.org, ietf.org, ieee.org(하위 도메인 포함, https만).
- **cisco.com은 `check_lesson`의 가져오기에 HTTP 403을 준다**(2026-12-06 확인, 로컬 PC 기준). 그래서 주장(claim)의 출처는 RFC·IETF·IEEE 문서로 잡고, Cisco 문서는 본문 배경과 참고 블록에만 쓴다. 클라우드나 Actions에서 cisco.com이 열리면 그때 다시 정한다.
- **클라우드에는 로컬 denylist 파일이 없다.** denylist 검사는 CI의 `SENSITIVE_DENYLIST` 비밀값으로만 한다. 클라우드 에이전트는 denylist 내용을 모른 채 레슨을 만들므로, CI `scan`이 최종 관문이다. denylist 자체는 절대 커밋하지 않는다.
- **사람이 하는 것**: GitHub 설정 변경, 비밀값, 로그인. Claude는 자격 증명을 입력하지 않는다.

## 4. 검토한 방식

| 방식 | 내용 | 판단 |
|---|---|---|
| A. Actions + API 키 | `openai/codex-action`이나 Claude Code Action을 예약 워크플로로 돌린다 | 버림. API 키 사용량만큼 돈이 든다. **(사용자 결정)** |
| B. 이 PC에서 예약 | Codex 앱 Automations, Windows 작업 스케줄러 + Claude CLI | 버림. 05:30에 PC가 켜져 있고 앱이 떠 있어야 한다. |
| C. Codex Cloud | 클라우드에서 Codex 실행 | 버림. 예약 기능이 없고 `@codex` 호출이나 사람이 시작해야 한다. |
| **D. Claude 클라우드 예약 작업 + Actions 검사 + GitHub 자동 merge** | 구독에 포함된 클라우드 에이전트가 cron으로 레슨을 만들고 PR을 연다. Actions가 검사하고, 통과하면 GitHub가 merge한다. Pages는 main에서 빌드한다. | **고름. (사용자 결정)** 비용 0, PC 불필요. 대신 Codex 같은 독립 판정이 없고, 같은 모델이 만든 레슨을 같은 모델이 검토한다. 개인 학습용이라 이 약점을 받아들인다. |

## 5. 전체 흐름

```
05:30 KST  Claude 클라우드 예약 작업 시작 (레포 체크아웃)
  │  .claude/skills/daily-lesson/SKILL.md 를 따른다
  ├─ 1. 오늘 날짜(Asia/Seoul) → data/curriculum.json 에서 주차 찾기
  │     생성 안 하는 주차면 조용히 끝
  ├─ 2. data/daily-topics/wNN.json 이 없으면 그 주 일별 주제를 만들어 둔다
  ├─ 3. 이미 오늘 레슨(또는 열린 PR)이 있으면 끝 (중복 방지)
  ├─ 4. 출처 찾기 → 레슨 만들기 (into → Academy 5탭 → visualize)
  ├─ 5. 클라우드 안 검사: scan(denylist 없이) · check_lesson · pytest · node 회귀
  ├─ 6. Claude 주장 검토(새 하위 에이전트) → 모두 PASS?
  ├─ 7. feat/lesson-<slug> push → PR(라벨 daily-lesson)
  │     PASS면 ready + `gh pr merge --auto --squash`
  │     아니면 draft로 두고 needs-review 라벨, 자동 merge 안 함
  ▼
GitHub Actions 필수 검사: scan(denylist) · lesson-check · e2e-mobile · regression · mobile-smoke · daily-scope
  ▼ 전부 성공
GitHub 자동 merge (squash, 브랜치 삭제) → main push → Pages 빌드 → /lessons/<slug>/
  ▼
deploy-smoke.yml (기존, deployment_status) 가 배포 확인
```

## 6. 부품별 설계

### 6.1 예약 작업

- Claude 클라우드 예약 작업(`schedule` 스킬로 만든다) 하나. cron `30 20 * * *`(UTC) = 매일 05:30 KST. **(제안)**
- 예약 작업의 프롬프트는 짧게 둔다: "`.claude/skills/daily-lesson/SKILL.md`를 따라 오늘 레슨을 만든다." 실제 절차는 레포의 스킬 파일에 둔다. 그래야 절차가 버전 관리되고 PR로 검토된다. **(제안)**
- 클라우드 환경의 네트워크 허용 목록에 출처 도메인을 넣어야 한다: `rfc-editor.org`, `www.rfc-editor.org`, `ietf.org`, `datatracker.ietf.org`, `ieee.org`, `standards.ieee.org`, `cisco.com`, `www.cisco.com`. 그리고 기본 개발 도메인(GitHub, PyPI, npm, Playwright 브라우저 다운로드). 사용자가 환경 설정에서 한다.
- 레포 쓰기 권한은 Claude GitHub 앱으로 받는다. 앱이 이 레포에 설치돼 있어야 한다.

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
- **일차 계산**: 오늘(Asia/Seoul) − `start` + 1 = 일차. `dNN`으로 쓴다. 주 길이가 7일이 아닌 주(W05는 4일, W06은 10일)도 달력 하루에 레슨 하나다. **(제안)**
- **`data/daily-topics/wNN.json`** (새 파일, 주마다 하나). 그 주의 첫 실행에서 파일이 없으면 에이전트가 만든다. 주제를 그 주 날짜 수만큼 하위 주제로 나눈다.
  ```json
  {"week": "W02", "topic": "Ethernet, MAC, ARP",
   "days": [{"id": "w02-d01", "date": "2026-12-07", "title": "Ethernet 프레임 구조", "focus": "..."}]}
  ```
  - 순서는 기초 → 응용 → 장애 분석. 마지막 날은 그 주 복습·종합 레슨으로 둔다. **(제안)**
  - 한번 만든 파일의 지난 날짜 항목은 다시 쓰지 않는다. 사용자가 이 파일을 직접 고쳐서 남은 날 주제를 바꿀 수 있다.
  - 이 파일은 그날 레슨 PR에 같이 들어간다.
  - 참고: `plan/window1-competency-map` 브랜치(main 아님)에 W02–W04 예약 ID 36개(`w02-d01/am` 형식, 하루 오전·오후)가 있다. 이 파이프라인은 하루 레슨 하나라서 `wNN-dNN`만 쓴다. 그 브랜치에 주제 목록이 있으면 일별 주제 순서의 참고로만 읽는다. **(제안)**

### 6.3 레슨 만들기 (`daily-lesson` 스킬)

`.claude/skills/daily-lesson/SKILL.md`(새 파일). `new-lesson` 스킬의 3·4·6·7단계를 Notion 없이 쓴다.

- **slug**: `wNN-dNN-<주제 영문 슬러그>`. 예: `w02-d01-ethernet-frame`. 폴더 이름과 같다.
- **중복 방지**: `lessons/wNN-dNN-*`가 main에 있거나, 라벨 `daily-lesson`이 붙은 열린 PR의 브랜치가 `feat/lesson-wNN-dNN-`로 시작하면 아무것도 하지 않고 끝낸다.
- **출처**: 허용 도메인 공식 문서에서 주장 1–5개(보통 3개). 근거 문장은 페이지 문장을 그대로 옮긴다.
- **화면**: `docs/handoff/2026-12-06/README.md`의 Academy 방식, 기준 구현 `lessons/unknown-unicast-flooding/index.html`을 복사해 쓴다(탭 5개: 개념·시각화·퀴즈·쇼츠·실습). 시각화는 `.agents/skills/visualize`로 `lessons/<slug>/visualization.html`에 만든다. 퀴즈는 3개 이상, study-ui 사용, `[data-quiz]` 대체 목록 유지.
  - 기준 구현은 PR 24(`feat/lesson-unknown-unicast-flooding`)에 있다. PR 24가 main에 merge되기 전에는 main에 없으므로, 파이프라인 시작 전에 PR 24가 merge돼 있어야 한다(사용자가 merge한다).
- **`lesson.json`**: `request`는 `schedule:wNN-dNN`. `timeline.requested`는 예약 실행 시작 시각(`+09:00` ISO 8601). 나머지 timeline은 빈 문자열.
- **커밋 메시지**: `lesson: add <slug> (daily)`.

### 6.4 검사 (Codex 판정 대신)

| 검사 | 어디서 | 막는 것 | 자동 merge 필수 |
|---|---|---|---|
| `scan` (`scan_sensitive.py --require-denylist`) | Actions | 실제 IP·MAC·IPv6, denylist 이름 | 예 |
| `lesson-check` (`check_lesson.py`) | Actions | `lesson.json` 스키마, 출처 도메인, 근거 문장이 실제 출처 본문에 있는지 | 예 |
| `e2e-mobile` (`pytest`) | Actions | 375×812 가로 스크롤, 콘솔 오류, 퀴즈 계약 | 예 |
| `regression`, `mobile-smoke` (`learning-checks.yml`) | Actions | 공용 study-ui·회귀 | 예 |
| **`daily-scope` (새 잡)** | Actions | `daily-lesson` 라벨 PR이 허용 파일 밖을 바꾸는 것 | 예 |
| **Claude 주장 검토 (새 단계)** | 클라우드 실행 안 | 근거 문장이 주장을 실제로 받쳐 주지 않는 것 | 간접(아래) |
| 같은 검사들의 로컬 실행 | 클라우드 실행 안 | PR 열기 전에 미리 고치기 | 아니오(CI가 최종) |

- **`daily-scope`**: 라벨 `daily-lesson`이 붙은 PR에서만 실제 검사를 한다. 바뀐 파일이 아래 목록 안에만 있어야 통과한다. 다른 PR에서는 바로 성공으로 끝난다(필수 검사가 다른 PR을 막지 않게). **(제안)**
  - `lessons/<slug 하나>/**`
  - `data/daily-topics/wNN.json`
  - `lessons/index.json` (6.6)
- **Claude 주장 검토**: Codex가 하던 일을 같은 실행 안에서 새 하위 에이전트가 한다.
  - 하위 에이전트에게는 `lesson.json`의 주장과 `build/sources/`에 받아 둔 출처 본문만 준다. 레슨을 만든 대화 맥락은 주지 않는다.
  - 주장마다 `PASS` / `FAIL` / `UNSURE`와, 판단 근거가 된 출처 문장을 돌려준다. `UNSURE`는 실패다(기존 규칙 유지).
  - 실패하면 주장과 근거를 고쳐 최대 2번 다시 검토한다. 그래도 전부 PASS가 아니면 PR을 draft로 열고 `needs-review` 라벨을 달고 자동 merge를 켜지 않는다. **(제안)**
  - 결과 표는 PR 본문에 남긴다. 판정 파일은 커밋하지 않는다. CI는 API 키 없이 이 판정을 다시 확인할 수 없으므로, 판정 파일을 커밋해도 검사할 수단이 없어서다.
  - 판정 기준이나 검토 프롬프트를 바꿔서 통과시키지 않는다(기존 규칙 유지).

### 6.5 Codex 판정 제거 **(사용자 결정: 판정 제외 / 제안: 지우는 범위)**

- `.github/workflows/verify.yml`의 `codex-verdict` 잡을 지운다.
- `tools/codex_verdict.py`, `tests/test_codex_verdict.py`를 지운다. main에는 `verdicts/` 폴더가 없다.
- PR 24에 들어 있는 `verdicts/unknown-unicast-flooding.json`은 PR 24에서 지운다(이 파이프라인이 만든 PR이라 고칠 수 있다). PR 24 본문의 Codex 판정 절도 정리한다.
- `new-lesson` 스킬: 5단계의 Codex 실행, 멈춤 조건의 Codex 줄, 끝 보고의 `codex-verdict`를 지우고 6.4의 Claude 주장 검토로 바꾼다. Notion 요청 경로는 계속 Draft PR + 사람 merge다.
- `record-lesson` 스킬: `verified`는 남은 필수 검사가 모두 성공한 가장 늦은 시각으로 바꾸고, 판정 파일 재생성 단계를 지운다.
- 앞선 설계 문서에는 "2026-12-06 변경: Codex 판정 제외" 메모만 단다. 내용은 고쳐 쓰지 않는다.

### 6.6 학습 진입점

- 지금 루트 `index.html`은 `lessons/`를 어디에도 연결하지 않는다. 매일 레슨이 생겨도 찾을 길이 없다.
- `lessons/index.json`(레슨 목록: id, slug, title, date, week)과 `lessons/index.html`(날짜 역순 목록, 오늘 레슨을 맨 위에 크게) 을 만든다. 각 일일 PR은 `lessons/index.json`에 한 줄을 더한다. **(제안)**
- 루트 `index.html`에 "오늘의 레슨" 링크를 한 번 넣는다(구현 PR에서, 자산 버전 올림). **(제안)**
- `lessons/index.html`도 레슨 HTML과 같은 기준(375px, 가로 스크롤 없음, 콘솔 오류 없음)을 지킨다.

### 6.7 자동 merge와 배포

- 방식: GitHub 기본 자동 merge. 에이전트가 PR을 연 뒤 `gh pr merge --auto --squash --delete-branch`를 실행한다. 필수 검사가 모두 성공하는 순간 GitHub가 merge한다. 클라우드 실행은 검사를 기다리지 않고 끝나도 된다. **(제안)**
- 이 방식에 필요한 레포 설정(사용자가 한다):
  1. Settings → General → "Allow auto-merge" 켜기. 지금은 꺼져 있다.
  2. main에 규칙(ruleset 또는 branch protection)을 만들고 필수 상태 검사로 `scan`, `lesson-check`, `e2e-mobile`, `regression`, `mobile-smoke`, `daily-scope`를 넣는다. 필수 검사가 없으면 자동 merge가 켜지지 않거나 바로 merge된다. 지금 main은 보호되지 않았다.
  - 영향: 사용자의 다른 PR도 이 검사를 통과해야 merge된다. 규칙에서 관리자 우회를 허용할 수 있다.
- Pages: 지금처럼 main `/`에서 legacy 빌드. 자동 merge는 Claude GitHub 앱(또는 켠 계정) 이름으로 main에 push되므로, `GITHUB_TOKEN` push와 달리 Pages 빌드와 워크플로가 실행된다. Pages를 Actions 배포로 바꿀 필요는 없다. **(제안; 첫 실행에서 실제로 빌드되는지 확인한다)**
- 배포 확인은 기존 `deploy-smoke.yml`을 그대로 쓴다.

### 6.8 AGENTS.md 규칙 바꾸기

- "main에 직접 push·merge 금지. A person merges." →
  "main에 직접 push 금지. `daily-lesson` 라벨 PR은 필수 검사가 모두 통과하면 GitHub 자동 merge로 들어간다. 그 밖의 PR은 사람이 merge한다." **(사용자 결정: 자동 merge)**
- Codex 문단 → Claude 주장 검토(6.4) 설명으로 바꾼다.
- `lesson.json`의 `request` 규칙 → "`https://www.notion.so/`·`https://notion.so/`로 시작하거나 `schedule:wNN-dNN` 형식". `tools/check_lesson.py`의 `REQUEST_PREFIXES` 검사와 테스트도 같이 바꾼다.
- 브랜치 규칙에 `feat/lesson-wNN-dNN-<slug>`가 일일 레슨이라는 설명을 더한다. 인프라 작업 브랜치: 이 작업은 `feat/daily-lesson-pipeline`에서 한다(`feat/pipeline-setup`은 이미 squash merge돼 main과 갈라졌다). 규칙 문구를 "`feat/pipeline-*`"로 바꾼다. **(제안)**

### 6.9 실패 처리 **(제안)**

| 상황 | 결과 |
|---|---|
| 생성 안 하는 주차 | 아무것도 남기지 않고 끝 |
| 이미 오늘 레슨이 있음 | 끝 |
| 출처를 못 찾음, 클라우드 검사가 고쳐지지 않음 | PR 없음. GitHub 이슈 `daily lesson failed: wNN-dNN` (라벨 `daily-lesson-failed`)에 이유를 적는다 |
| 민감 값 발견 | 위와 같이 이슈. 값은 적지 않고 파일과 줄 번호만 적는다. 그 파일은 push하지 않는다 |
| Claude 주장 검토 실패 | draft PR + `needs-review`. 자동 merge 없음 |
| CI 검사 실패 | PR이 열린 채 남는다(자동 merge 대기). 사용자가 고치거나 닫는다 |
| 다음 날 | 앞날 실패와 상관없이 다음 일차 주제로 간다. 다시 시도하지 않는다 |

GitHub 이슈와 PR은 GitHub 앱·메일 알림으로 사용자에게 보인다. 예약 작업의 실행 기록은 Claude 앱에서도 볼 수 있다.

## 7. 사용자가 할 일 (구현 전후)

1. PR 24를 확인하고 merge(기준 구현이 main에 있어야 한다).
2. "Allow auto-merge" 켜기, main 규칙과 필수 검사 6개 설정.
3. Claude 클라우드 환경의 네트워크 허용 목록에 출처 도메인 추가, Claude GitHub 앱이 이 레포에 설치돼 있는지 확인.
4. `SENSITIVE_DENYLIST` 비밀값이 계속 있는지 확인(이미 있음).
5. 예약 작업 생성은 구현 PR이 merge된 뒤 Claude가 `schedule` 스킬로 만든다(사용자 계정에 생긴다).

## 8. 빌더에게 남긴 것

- `daily-lesson` 스킬 본문의 정확한 문장, 일별 주제를 나누는 기준의 세부.
- `daily-scope` 잡 구현(라벨 읽기, 바뀐 파일 목록 비교).
- `lessons/index.html` 화면 세부(기존 Academy 파란 라이트 테마를 따른다).
- 클라우드 실행에서 Playwright·Chromium 설치가 안 되면 로컬 e2e는 건너뛰고 CI에 맡긴다. 이때 PR 본문에 "클라우드에서 브라우저 검사 못 함"이라고 적는다(없는 검사를 했다고 쓰지 않는다).
- 첫 주(W02) 동안은 결과를 보고 일별 주제 나누기와 검토 기준을 다듬는다.
