---
name: record-lesson
description: 학습을 마친 레슨의 slug를 받아 Notion의 퀴즈 결과·학습 시각과 PR의 검사 완료·merge 시각으로 lesson.json의 timeline을 채우고, tools/export_record.py로 exports/YYYY-MM-DD-<slug>.md 학습 기록을 만든다. "/record-lesson <slug>", "학습 기록 남겨줘"일 때 쓴다. 새 레슨을 만들 때는 new-lesson을 쓴다.
---

# record-lesson — 학습 기록 남기기

인자: 레슨 slug 하나. `lessons/<slug>/`가 main에 merge되어 있어야 한다.

## 순서

1. **Notion 읽기.** Notion MCP로 `PR` 링크가 이 레슨인 "학습 요청" 행을 찾는다. 읽을 값은 `퀴즈 결과`와 `학습 시각`이다.
   - 둘 중 하나라도 비어 있으면 멈추고, 사람에게 먼저 Notion에 적어 달라고 한다.
2. **PR 읽기.**
   ```
   gh pr view <번호> --json number,statusCheckRollup,mergedAt
   ```
   - `verified`는 `statusCheckRollup`에서 `scan`, `lesson-check`, `e2e-mobile`, `regression`, `mobile-smoke`가 모두 성공한 뒤 가장 늦은 `completedAt`이다.
   - `merged`는 `mergedAt`이다.
   - 검사 중 성공하지 않은 것이 있거나 `mergedAt`이 비어 있으면 멈추고 알린다.
3. **timeline 채우기.** main 기준 최신 코드에서 `git switch -c chore/record-<slug> origin/main`.
   - `lessons/<slug>/lesson.json`의 `timeline`에 `verified`, `merged`, `studied`(Notion 학습 시각)를 시간대 포함 ISO 8601로 적는다.
   - `requested`, `pr_opened`는 이미 있는 값을 그대로 둔다.
   - timeline을 바꾸면 `lesson.json` 해시가 바뀌어 `review.json`이 맞지 않게 된다. 주장 검토를 다시 한다. `python tools/check_lesson.py lessons/<slug> --fetch-to build/sources`로 출처를 다시 받고, 새 하위 에이전트에 `.claude/skills/daily-lesson/claim-review-prompt.md`와 `build/sources/<slug>/`만 주어 `review.json`을 새로 쓴다. `python tools/claim_review.py check lessons/<slug>`가 `ok`여야 한다.
4. **비교 한 줄 쓰기.** 2026-12-02에 텍스트로 받은 답변과 이번 레슨을 비교한 한 문장을 쓴다(출처가 분명해졌는지, 퀴즈로 확인했는지 등). 사람이 비교 문장을 주면 그 문장을 쓴다.
5. **기록 만들기.**
   ```
   python tools/export_record.py lessons/<slug> --quiz "<퀴즈 결과>" --comparison "<비교 한 줄>"
   ```
   - 0이 아니면 출력을 읽고 원인을 고친다. 민감한 값 때문에 기록이 지워졌다면 그 값을 옮겨 적지 말고 입력을 고친다.
6. **커밋과 Draft PR.** `lessons/<slug>/lesson.json`, `lessons/<slug>/review.json`, `exports/<날짜>-<slug>.md`를 함께 커밋한다. 메시지는 `chore: record study of <slug>`.
   - push 뒤 `gh pr create --draft --base main`. 본문 끝은 `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
7. **Notion 갱신.** 행 `상태`를 `학습완료`로 바꾼다.

## 끝나면 알릴 것

- 기록 파일 경로와 "가장 느린 단계"
- 사람이 할 일: 기록 파일을 볼트 `raw/inbox/`로 옮기기(Claude는 볼트에 쓰지 않는다), 이 Draft PR merge
