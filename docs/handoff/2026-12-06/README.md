# 레슨 페이지 제작 방식 (GPT handoff, 2026-12-06)

새 레슨 페이지를 만들 때 이 문서를 따른다. visualize 한 장짜리 페이지가 아니라, 기존 Academy 화면(GPT 작업 방식)으로 만든다.

기준 구현: `lessons/unknown-unicast-flooding/index.html`. 새 레슨은 이 파일을 복사해서 내용만 바꾼다.

## 이 폴더에 있는 것

| 파일 | 내용 |
|---|---|
| `01-claude-code-copy.txt` | Claude Code에 넘긴 원래 작업 지시 |
| `02-codex-copy.txt` | Codex에 넘긴 원래 작업 지시 |
| `references/mobile-ui-design-options.html` | 모바일 디자인 시안. A안을 쓴다 |
| `references/week01-videos.md` | Week 01 영상 자료 목록 |

## 이 폴더에 넣지 않은 것과 이유

전체 handoff는 저장소 밖, 소유자 PC의 `NetworkLMS-handoff-2026-12-06` 폴더에 있다. 아래 파일은 저장소에 복사하지 않는다.

- `phase3e-week01/reports/phase3e-week01.md`: 사람 이름이 들어 있다.
- `phase3e-week01/data/week-01-labs.js`: 허용되지 않은 MAC 주소를 쓴다. 허용 MAC은 `0000.5e00.53xx`뿐이다.
- `references/week01-claim-sources.tsv`: 절 번호(예: 4자리 점 표기)를 `tools/scan_sensitive.py`가 IPv4 주소로 읽는다. 무시 주석이 없으므로 원본 폴더에만 둔다.
- `main-pipeline/`, `phase3e-week01/`, `window0-verifier/` 스냅샷 전체: 각각 main(4a82aaf), PR 22 head(6d13119), verifier(ea18f34)와 같다. git에서 볼 수 있다.

handoff의 두 스키마(main 파이프라인의 `lesson.json`·`verdicts/`와 Phase 3의 claim 형식)를 섞지 않는다. PR 17, 20, 22는 고치지 않는다.

## 화면 구성 (모바일 디자인 A)

- 위쪽: 주제 이동과 탭 5개. 한 번에 탭 하나만 보인다.
  - 개념 / 시각화 / 퀴즈 / 쇼츠 / 실습
- 용어집은 가운데 뜨는 모달(dialog)로 열고, 맨 위에 용어 검색 칸을 둔다. AI 질문은 아래에서 올라오는 시트(bottom sheet)로 연다. 본문 안에서 펼치는 `details`를 늘리지 않는다.
- 색: Academy 파란색 라이트 테마.
  - 파랑 `#425da7`, 글자 `#232e42`, 선 `#dee4ee`
  - 정답 `#e2f5e9` / `#187647`, 오답 `#ffe9ec` / `#b42336`
  - 포커스 테두리 3px `#2478bd`, 누를 수 있는 요소는 높이 44px 이상
- 375×812에서 옆으로 스크롤되지 않아야 하고, 콘솔 오류가 없어야 한다.

## 탭별 규칙

### 개념

into 스킬의 concept 형식을 따른다. 기술 원리를 쉬운 한국어로 먼저 설명하고, 약어는 처음 나올 때 풀어 쓴다. 출처 URL은 본문에 쓰지 않고, 끝의 접힌 "공식 참고 문서" 블록에 문서 제목과 절 위치로 둔다.

### 시각화

visualize 스킬로 만든 독립 페이지를 `visualization.html`로 같은 레슨 폴더에 두고 이 탭에서 연결한다. 독립 페이지는 바꾸지 않는다.

### 퀴즈

- 공통 study-ui(`js/study-ui.js`, `css/study-ui.css`)를 `window.academyStudy.mount`로 붙인다. 설정 예:
  ```js
  window.academyStudy.mount(el, {
    scope: 'lesson:<slug>', items: quizItems, kind: 'concept',
    title: '퀴즈', accent: '카드 학습과 회상', description: '',
    compact: true, showLibrary: false, countSelfAssessment: false
  });
  ```
- 레슨 HTML 계약을 위해 `[data-quiz]` 대체 목록(`#lessonQuizFallback`)을 함께 둔다. study-ui가 붙으면 대체 목록을 숨긴다.
- `quizItems`의 문제와 답은 `lesson.json`의 `quiz`와 같게 둔다. 문제 ID와 저장 키는 바꾸지 않는다.
- 페이지는 퀴즈 탭으로 연다. e2e 테스트가 첫 화면에서 퀴즈를 확인하기 때문이다.
- `study-ui.js`를 고치면 그 파일을 쓰는 모든 페이지에서 `?v=` 값을 올린다.

### 쇼츠

도입 → 요약 → 구조 → 예시 → 답과 조건 → 복습 순서의 카드 6장. 자동 재생 없음. 기준 화면은 소유자가 준 OSI 7계층 페이지의 "짧게 복습하기"이고, 구현은 기준 레슨의 쇼츠 탭이다.

- 넘기는 방향(모든 과정 공통): 카드를 오른쪽에서 왼쪽으로 밀면 다음 카드, 왼쪽에서 오른쪽으로 밀면 이전 카드.
  - 가로 이동이 44px보다 크고 세로 이동보다 클 때만 넘긴다. 첫 장에서 이전, 마지막 장에서 다음은 움직이지 않는다.
  - 카드에 `touch-action: pan-y`를 두어 세로 스크롤은 그대로 된다.
- 카드 모양: 짙은 남색 카드(`#11284d`) 하나에 위에서부터
  - 단계 이름과 `n / 6` 번호
  - 핵심어 칩 2~5개(첫 칩은 밝게)
  - 제목 한 줄과 설명 한 단락
  - 맨 아래 진행 막대(카드 수만큼, 지금 카드만 밝게)
- 카드 아래에 "← 이전 카드"와 "다음 카드 →"(주 버튼) 두 개. 카드에 포커스가 있으면 ← → 키로도 넘긴다.
- 데이터 형식: `{ label, chips: [...], title, body }`.

### 실습

PR 22(`content/window1-week01-phase3e`, 6d13119)의 `js/week-01-lab.js`, `css/academy.css` 방식을 따른다. 이 PR에 가장 최신 실습 내용이 있다. PR 22는 읽기만 한다.

- 실습 안의 하위 탭: 목표 / 정상 동작 / 장애 / 설정 / 확인 / 정리
- Cisco IOS / IOS XE 명령을 기본으로 쓰고, 플랫폼마다 다른 기본값은 그렇게 표시한다.
- 장비와 주소는 문서용 값만: SW1, R1, Host-A, 192.0.2.0/24, 2001:db8::/32, `0000.5e00.53xx`.

## 만든 뒤 확인

```
python tools/scan_sensitive.py .
python tools/check_lesson.py lessons/<slug> --fetch-to build/sources
python -m pytest tests -q
node scripts/check-study-ui.mjs
python tools/codex_verdict.py run lessons/<slug>
```

레슨 폴더의 파일을 하나라도 바꾸면 `lesson_hash`가 바뀌므로 Codex 판정을 다시 돌린다.
