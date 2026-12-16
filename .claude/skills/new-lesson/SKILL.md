---
name: new-lesson
description: Notion "학습 요청" 행 링크 하나를 받아 레슨 하나(lessons/<slug>/index.html + lesson.json)를 만들고, 로컬 검사와 Claude 주장 검토를 통과시킨 뒤 feat/lesson-<slug> Draft PR을 연다. "/new-lesson <Notion 링크>", "이 요청으로 레슨 만들어줘"일 때 쓴다. 이미 만든 레슨의 학습 기록에는 record-lesson을 쓴다.
---

# new-lesson — Notion 요청에서 Draft PR까지

인자: Notion 요청 행 링크 하나. 레슨 하나, 브랜치 하나, Draft PR 하나를 만든다.
규칙은 `AGENTS.md`를 따른다(민감 정보, 레슨 HTML 계약, `lesson.json` 스키마, 출처 허용 도메인, 브랜치 규칙).

## 멈추는 조건

아래 중 하나라도 생기면 그 자리에서 멈추고 사람에게 알린다. 우회하지 않는다.

- 요청 텍스트나 만든 파일에서 `scan_sensitive`가 무언가를 찾았다. 찾은 값은 화면에 옮겨 적지 않는다. 파일과 줄 번호만 알린다.
- 허용 도메인(cisco.com, rfc-editor.org, ietf.org, ieee.org)에서 주장을 받쳐 줄 공식 문장을 찾지 못했다.
- `claim_review.py check`가 근거 문장과 출처를 고쳐도 통과하지 않는다. 판정 기준이나 `claim-review-prompt.md`를 바꿔서 통과시키지 않는다. UNSURE도 실패다.
- `gh auth login`이나 GitHub 비밀값이 필요하다. 사람이 직접 입력한다. Claude는 입력하지 않는다.

## 순서

1. **요청 읽기.** Notion MCP로 행을 읽는다. 읽을 값은 `주제`, `이미 아는 것`, `확인할 것`, `생성 시각`이다.
   - slug는 주제를 영어 소문자와 하이픈으로 만든다. 예: `unknown-unicast-flooding`.
   - Notion 상태를 `생성중`으로 바꾼다.
2. **요청 검사.** 세 값을 `build/request-<slug>.txt`에 쓰고 `python tools/scan_sensitive.py build/request-<slug>.txt`를 돌린다. 0이 아니면 멈춘다(위 조건).
3. **출처 찾기.** 허용 도메인의 공식 문서에서 주장 3개를 정한다. 주장마다 출처 URL(https)과, 그 페이지 본문에 그대로 있는 근거 문장 하나를 확보한다. 근거 문장은 페이지 문장을 그대로 옮긴다. 요약하거나 바꿔 쓰지 않는다.
4. **레슨 만들기.** `.agents/skills/into`로 내용의 뼈대를 잡는다. 화면은 `docs/handoff/2026-12-06/README.md`의 Academy 방식(탭 5개: 개념·시각화·퀴즈·쇼츠·실습)으로 만들고, `lessons/unknown-unicast-flooding/index.html`을 기준 구현으로 복사해 쓴다. `.agents/skills/visualize`로 만든 독립 페이지는 `lessons/<slug>/visualization.html`에 두고 시각화 탭에서 연결한다.
   - 쇼츠는 README의 카드 형식을 그대로 쓴다. 오른쪽에서 왼쪽으로 밀면 다음 카드, 왼쪽에서 오른쪽으로 밀면 이전 카드다.
   - `lessons/<slug>/index.html`: 375×812 휴대폰 화면 기준. 퀴즈 계약은 `[data-quiz]` 안에 `[data-quiz-item]` 3개 이상, 항목마다 `button` 1개와 처음엔 숨겨진 `[data-quiz-answer]`. 버튼을 누르면 답이 보인다.
   - `lessons/<slug>/lesson.json`: `slug`, `title`, `request`, `claims`(`id`·`text`·`source`·`evidence`), `quiz`(`q`·`answer`), `timeline`.
   - `timeline.requested`는 Notion 생성 시각(시간대 포함 ISO 8601)이다. 나머지 timeline 값은 빈 문자열로 둔다.
   - 예시 장비와 주소는 SW1, 192.0.2.1, 2001:db8::1, 0000.5e00.5301처럼 문서용 값만 쓴다.
5. **검사 통과.** 아래 세 가지가 모두 통과할 때까지 레슨을 고친다.
   ```
   python tools/scan_sensitive.py .
   python tools/check_lesson.py lessons/<slug> --fetch-to build/sources
   python -m pytest tests -q
   ```
   `check_lesson.py`가 `build/sources/<slug>/`에 `claims.json`과 주장별 출처 본문(`<cid>.txt`)을 저장한다. 그다음 주장을 검토한다.
   - 새 하위 에이전트에 `.claude/skills/daily-lesson/claim-review-prompt.md`와 `build/sources/<slug>/`만 준다. 이 대화의 다른 내용은 주지 않는다.
   - 하위 에이전트가 낸 JSON 배열(`id`, `verdict`, `evidence`, `reason`)을 `lessons/<slug>/review.json`에 쓴다. `lesson_hash`는 `python tools/claim_review.py hash lessons/<slug>`가 출력한 값이다.
   - `python tools/claim_review.py check lessons/<slug>`가 `ok`를 낼 때까지 근거 문장과 출처를 고친다.
   - `lesson.json`을 고치면 해시가 바뀌므로 검토를 다시 하고 `review.json`을 새로 쓴다.
   - `ok`가 나면 `timeline.verified`는 비워 둔다. CI 검사 완료 시각은 record-lesson이 PR에서 읽는다.
6. **브랜치와 커밋.**
   ```
   git fetch origin
   git switch -c feat/lesson-<slug> origin/main
   ```
   - 커밋 대상은 `lessons/<slug>/`(`review.json` 포함)뿐이다. 메시지는 `lesson: add <slug>`.
   - `git push -u origin feat/lesson-<slug>`.
   - push 시각을 `timeline.pr_opened`에 적는다. 이 값을 적으면 `lesson.json` 해시가 바뀌므로 5단계의 검토를 다시 하고 `review.json`을 다시 커밋·push한다.
7. **Draft PR.** `gh pr create --draft --base main --title "lesson: <title>" --body-file build/pr-lesson-<slug>.md`.
   - 본문: 요청 주제, 주장 3개와 출처 URL, 로컬 검사 결과, Claude 주장 검토 결과(`review.json`).
   - 사람 이름, 계정명, 실제 장비명·IP·기관명은 쓰지 않는다.
   - 본문 끝은 `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
8. **Notion 갱신.** 행의 `상태`를 `검증중`으로, `PR`에 PR 링크를 넣는다.

## 끝나면 알릴 것

- PR 링크와 CI 검사(`scan`, `lesson-check`, `e2e-mobile`, `regression`, `mobile-smoke`) 상태
- 사람이 할 일: PR 확인 후 merge, 배포 뒤 휴대폰으로 학습, Notion에 퀴즈 결과와 학습 시각 기록, 그다음 `/record-lesson <slug>`
- main에 직접 push하거나 merge하지 않는다.
