---
name: daily-lesson
description: 예약 작업(07:50·17:50 KST)이 "오늘 레슨"을 만들 때 쓴다. 이번 회차 레슨 하나(lessons/<slug>/)를 만들고 클라우드 검사와 Claude 주장 검토를 한 뒤 feat/lesson-<slug> 브랜치를 push한다. PR·라벨·이슈는 GitHub Actions가 만든다. Notion 요청으로 만드는 레슨에는 new-lesson을 쓴다.
---

# daily-lesson — 예약 실행에서 브랜치 push까지

인자 없음. 실행 하나가 회차 하나, 레슨 하나, 브랜치 하나를 만든다.
규칙은 `AGENTS.md`를 따른다(into·visualize, Cisco 기준, 민감 정보, 레슨 HTML 계약, `lesson.json` 스키마, 출처 허용 도메인).
이 스킬은 `gh`를 쓰지 않는다. PR, 라벨, 이슈를 만들지 않고 Notion도 건드리지 않는다. 그것은 Actions와 감시 작업이 한다.

## 멈추는 조건

아래 중 하나라도 생기면 그 자리에서 멈춘다. 우회하지 않는다.

- `daily_slot.py`가 `"slot": null`을 낸다(생성 안 하는 주차). 아무것도 남기지 않고 끝낸다.
- `"exists": true`다(이 회차의 레슨이나 브랜치가 이미 있다). 끝낸다.
- `scan_sensitive`가 무언가를 찾았다. push 없이 끝낸다. 실행 기록에는 파일과 줄 번호만 적고 찾은 값은 적지 않는다.
- 허용 도메인(cisco.com, rfc-editor.org, ietf.org, ieee.org)에서 주장을 받쳐 줄 공식 문장을 찾지 못했다. push 없이 끝낸다.
- 클라우드 검사가 고쳐지지 않는다. push 없이 끝낸다. 실행 2시간 뒤 감시 작업이 이슈를 연다.
- 체크아웃한 main에 `lessons/unknown-unicast-flooding/index.html`(페이지 틀)이 없다. 브랜치를 만들거나 push하지 않고 끝낸다. 실행 기록에 "페이지 틀 없음"을 적는다.
- 자격 증명(로그인, 비밀값)이 필요하다. 입력하지 않고 끝낸다.

## 순서

1. **회차.** `git fetch origin` 다음 `python tools/daily_slot.py --exists`를 돌린다.
   - 회차는 실행 시작 시각으로 한 번 정하고 중간에 바꾸지 않는다.
   - 시작 시각을 `+09:00`이 붙은 ISO 8601로 적어 둔다. `timeline.requested`에 쓴다.
2. **주제 파일과 slug.** `data/daily-topics/wNN.json`을 아래 순서로 찾는다.
   1. main에 있다.
   2. `git ls-remote --heads origin 'feat/lesson-wNN-*'`로 찾은 그 주 브랜치에 있다. 그 파일을 바이트 그대로 가져온다: `git show origin/<branch>:data/daily-topics/wNN.json`.
   3. 어디에도 없다. 스펙 6.2 형식과 순서 규칙(기초 → 응용 → 장애 분석, 마지막 날 복습, 오전은 개념, 오후는 응용·장애)으로 만든다. `plan/window1-competency-map` 브랜치는 참고로만 읽는다.
   - 지난 항목은 다시 쓰지 않는다. 이번 회차 항목의 주제로 레슨을 만든다.
   - 이번 회차의 주제를 정하고 slug를 확정한다. slug는 `<slot_id>-<주제 영문 슬러그>`이다. 예: `w02-d01-am-ethernet-frame`. 폴더 이름과 같다.
3. **브랜치.** 페이지 틀 `lessons/unknown-unicast-flooding/index.html`이 main에 있는지 먼저 확인한다(없으면 멈춘다). 있으면 `git switch -c feat/lesson-<slug> origin/main`. slug는 2단계에서 확정한 값이다.
4. **출처와 레슨.** `AGENTS.md`의 into·visualize 규칙 그대로 따른다.
   - Academy 기준 구현 `lessons/unknown-unicast-flooding/index.html`을 복사해 5탭(개념·시각화·퀴즈·쇼츠·실습)으로 만든다.
   - `visualization.html`은 visualize 스킬로 만든다.
   - 주장은 1~5개(보통 3개). 출처는 RFC·IETF·IEEE·cisco.com. 근거 문장은 페이지 문장을 그대로 옮긴다.
   - cisco.com에서 확인하지 못한 IOS/IOS XE 명령과 기본값에는 본문에 "Cisco 명령 참조로 확인 안 함"을 단다.
   - 퀴즈는 3개 이상이다. study-ui를 쓰고 `[data-quiz]` 대체 목록을 둔다.
   - `lesson.json`의 `request`는 `schedule:<slot_id>`이다. `timeline.requested`만 채우고 나머지는 빈 문자열이다.
   - 예시 값은 SW1, 192.0.2.1, 2001:db8::1, 0000.5e00.5301처럼 문서용 값만 쓴다.
5. **클라우드 검사.** 모두 통과할 때까지 레슨을 고친다.
   ```
   python tools/scan_sensitive.py . --require-denylist
   python tools/check_lesson.py lessons/<slug> --fetch-to build/sources
   python -m pytest tests -q
   node scripts/check-study-ui.mjs
   ```
   `.github/workflows/learning-checks.yml`의 나머지 node 검사도 돈다(`node --check js/gemini-panel.js`, `check-chat-question`, `check-notion-save`, `check-learning-quality`, `check-mobile-ui`).
   - Playwright나 Chromium을 설치하지 못하면 e2e를 건너뛴다. `review.json`의 `browser_checks`에 "클라우드에서 브라우저 검사 못 함"을 적는다.
6. **주장 검토.** 새 하위 에이전트에 `.claude/skills/daily-lesson/claim-review-prompt.md`와 `build/sources/<slug>/` 경로만 준다. 이 대화의 다른 내용은 주지 않는다.
   - 결과로 `lessons/<slug>/review.json`을 쓴다. `lesson_hash`는 `python tools/claim_review.py hash lessons/<slug>`가 낸 값이다.
   - 하위 에이전트는 JSON 배열만 낸다. 그것을 아래 틀의 `claims`에 넣는다. 틀이 틀리면 `check`가 실패한다.
     ```
     {"slug": "<slug>", "lesson_hash": "<hash 출력>", "reviewed_at": "2026-12-08T08:10:00+09:00", "claims": [{"id": "c1", "verdict": "PASS", "evidence": "<출처 문장>", "reason": "<이유>"}], "browser_checks": "e2e 통과"}
     ```
     `slug`는 폴더 이름과 같다. `reviewed_at`은 시간대가 붙은 ISO 8601이다. `claims`의 id는 `lesson.json`의 주장 id와 정확히 같다. `browser_checks`는 PR 본문에 그대로 찍히는 문자열이다. 브라우저 검사를 건너뛰었으면 5단계의 문구를 쓴다.
   - 전부 PASS가 아니면 주장과 근거를 고치고 다시 검토한다. 최대 2번이다. `lesson.json`을 고치면 해시가 바뀌므로 `review.json`을 새로 쓴다.
   - 그래도 PASS가 아니면 그 상태로 push한다. Actions가 PR을 draft + `needs-review`로 둔다.
   - 프롬프트와 판정 기준을 바꾸지 않는다. UNSURE도 실패다.
7. **커밋과 push.** `lessons/<slug>/`와, 새로 만들었거나 가져온 주제 파일을 커밋 하나로 묶는다. 메시지는 `lesson: add <slug> (daily)`이고 `Co-Authored-By` 줄을 단다.
   - 6단계에서 주장과 `review.json`을 고쳤을 수 있으므로 커밋 직전에 `python tools/scan_sensitive.py . --require-denylist`를 다시 돌린다. 종료 코드 0이 push 조건이다. 0이 아니면 push 없이 끝낸다.
   - `python tools/claim_review.py check lessons/<slug>`를 돌린다. 결과가 `ok`가 아니어도 위 scan이 0이면 `git push -u origin feat/lesson-<slug>`를 한다.
   - main에 직접 push하거나 merge하지 않는다.

## 끝나면 남길 것

실행 기록에 아래만 적는다.

- 회차 id와 slug
- 클라우드 검사 결과 요약(건너뛴 검사가 있으면 이유)
- 주장 검토 결과(`claim_review.py check` 출력)
- denylist 값과 민감 값은 쓰지 않는다. 파일과 줄 번호만 쓴다.
