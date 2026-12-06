# NetworkLMS 학습 파이프라인 설계안

> 원본: 개인 위키의 같은 이름 페이지(2026-12-06). 위키 링크는 일반 텍스트로 바꿨다.

Notion 요청 한 건을 Claude Code가 레슨(HTML)으로 만들고, GitHub Actions가 `feat/**` 브랜치에서 검사하고(Codex 사실 대조는 이 PC의 Codex CLI가 미리 돌려 판정 파일로 남긴다), 내가 승인해 GitHub Pages로 배포하는 흐름의 설계다. 학습 워크플로 검토 - Notion·Claude Code·Codex의 5단계 수정안을 실제 구조로 옮긴 것이다.

> [!info] 상태: 설계 승인(2026-12-06). 구현 순서는 NetworkLMS 학습 파이프라인 구현 계획
> 아직 아무것도 만들지 않았다. 레포 clone, 워크플로, 스킬, 필터 모두 계획이다. 이 PC에는 NetworkLMS 레포 clone이 없었다(2026-12-06 확인). 같은 날 `%USERPROFILE%\dev\NetworkLMS`에 clone했다(main, 2026-12-02 PR #18 커밋).

> 2026-12-06 변경: Codex 판정 제외. docs/superpowers/specs/2026-12-06-daily-lesson-pipeline-design.md 6.5 참고.

## 왜 바꾸나 (내 선택)

- 빌더를 Claude Code로 바꾼다. 쓰임새가 넓고, visualize 쪽 결과가 내가 원하는 방향과 맞다고 느꼈다.
- 지금은 GPT Work가 Notion에 쓰고, 결과는 GitHub Pages에 배포되어 있다. Claude Code도 같은 레포에 붙인다.
- 검증은 특정 기능 브랜치에서 Actions 파이프라인으로 돌리고, 그 안에서 Codex가 검증한다.
- (2026-12-06 변경) Codex는 Actions 안이 아니라 이 PC의 Codex CLI(ChatGPT 로그인)로 돌린다. Actions에 넣으면 `OPENAI_API_KEY`가 따로 필요해서다. 예전에 Aside를 쓰려던 이유와도 연관이 있다고 말했다. CI는 커밋된 판정 파일만 확인한다.
- Claude Code가 기본으로 AGENTS.md를 읽게 한다.
- 장비·IP·기관명은 전부 걸러낸다.

## 목표 / 하지 않을 것

- **목표:** 요청 1건이 사람 손을 최소로 거쳐 "검증된 레슨 + 학습 기록"이 된다. 단계별 걸린 시간을 남겨 가장 느린 곳 하나만 다음에 자동화한다.
- **하지 않을 것:** 완벽한 플랫폼 만들기. 학습이 목적이다(근거: NetworkLMS 원칙). 기존 PR #17·#19·#20 정리, Cloudflare Workers Builds 수리는 이번 범위가 아니다.
- **실패로 보는 것:** 식별 정보나 실제 IP가 한 번이라도 커밋되는 것. AI가 "통과했다"고 말만 하고 로그가 없는 것.

## 검토한 방식 (Approaches)

| 결정 | 고른 것 | 버린 것과 이유 |
|---|---|---|
| 레포 위치 | 볼트 밖 별도 폴더 | 볼트 안 clone: `raw/`의 식별 정보가 같은 트리에 있어 커밋 위험, 볼트 CLAUDE.md가 레포 세션에 섞임, `.git`이 Obsidian 검색에 섞임. 서브모듈: 볼트가 git이 아니라 해당 없음 |
| AGENTS.md 읽기 | CLAUDE.md에 `@AGENTS.md` 한 줄 | 기본 읽기: CLAUDE.md가 없을 때만 동작하고 첫 세션 등 예외가 있다. 심볼릭 링크: Windows에서 관리자·개발자 모드 필요 |
| Codex 연결 | 이 PC의 Codex CLI(`codex exec`) + 커밋한 판정 파일, CI는 파일만 확인(2026-12-06 변경) | `openai/codex-action`: 처음 고른 것. API 키(`OPENAI_API_KEY`)가 필요해 바꿨다. `@codex review`: 요금제 포함이지만 자유 형식 댓글이라 자동 PASS/FAIL 판정이 안 된다 |

근거: [Claude Code 변경 기록](https://claude.com/changelog/claude-code-reads-agents-md), [Codex GitHub Action](https://developers.openai.com/codex/github-action), [Codex GitHub 코드 리뷰](https://developers.openai.com/codex/integrations/github)

## 정한 값 (2026-12-06, 전부 기본값 수용)

1. GPT Work는 요청 초안만 쓴다. 레슨 생성은 Claude Code.
2. visualize는 레포의 외부 고정(pinned) 스킬을 그대로 쓴다.
3. ~~Codex는 `codex-action` + `OPENAI_API_KEY`. 비용이 부담되면 `@codex review`로 바꾼다.~~ → 2026-12-06에 이 PC의 Codex CLI로 바꿨다(아래 verify.yml 4번).
4. clone 경로는 `%USERPROFILE%\dev\NetworkLMS`.
5. 사설 IP(10/8, 172.16/12, 192.168/16)는 차단한다.
6. 공개 장비 모델명(예: Catalyst 9300)은 허용하고, 실제 호스트명은 차단한다.
7. 열린 PR #17·#19·#20과 Workers Builds는 그대로 두고, 새 작업은 main에서 새 브랜치로 시작한다.
8. Notion 요청 DB는 기존 Notion Academy 안에 만든다.
9. 학습 결과는 레포의 `exports/`에 만들고, 내가 볼트 `raw/inbox/`로 옮긴다. CLAUDE.md는 고치지 않는다.
10. 이 설계안을 위키에 저장한다.

## 디렉토리

```
%USERPROFILE%\
├─ Documents\Obsidian Vault\내 맥락\   ← 볼트 (그대로)
│   ├─ wiki\                          ← 레포 세션은 여기만 읽기
│   └─ raw\inbox\                     ← 내가 exports\ 결과를 옮겨 넣음
├─ .config\networklms\denylist.txt     ← 차단 목록 (레포 밖, 내가 채움)
└─ dev\NetworkLMS\                    ← 레포 clone
    ├─ AGENTS.md            ← 공용 규칙의 단일 원본 (Codex도 읽음)
    ├─ CLAUDE.md            ← "@AGENTS.md" + Claude 전용 몇 줄
    ├─ .claude\settings.json        ← 민감 정보 훅, 공용 권한
    ├─ .claude\settings.local.json  ← 볼트 wiki 읽기 연결 (커밋 안 함)
    ├─ .claude\skills\new-lesson\   ← 1~2단계 묶음 스킬
    ├─ .github\workflows\verify.yml ← feat/** 검증
    ├─ .github\workflows\deploy.yml ← main 배포 후 실제 URL 확인
    ├─ lessons\<주제>\index.html, lesson.json
    ├─ exports\             ← 볼트로 옮길 학습 기록
    ├─ verdicts\<slug>.json  ← 로컬 Codex 판정(레슨 해시 포함, 커밋함)
    └─ tools\scan_sensitive.py, check_lesson.py, codex_verdict.py
```

- 레포 세션은 볼트 `wiki/`만 읽고 쓰지 않는다. 위키에는 식별 정보를 쓰지 않는 규칙이 있으므로, 식별 정보가 레포 세션에 들어갈 길이 없다.
- `lessons/` 위치는 제안이다. 기존 레포 구조와 Pages 배포 방식(브랜치 배포인지 Actions 배포인지)을 먼저 읽고 맞춘다.
  - 2026-12-06 확인: Pages는 워크플로 없이 main 브랜치 루트에서 배포한다. 기존 레슨 폴더는 없고 수업 데이터는 `data/*.js`, 시각화는 `visualizations/`에 있다. 그래서 `lessons/`는 겹치지 않는 새 폴더로 둔다.

## 흐름

| 단계 | 누가 | 무엇을 | 남는 기록 |
|---|---|---|---|
| 1 | 나(폰) | Notion "학습 요청" DB에 한 줄: 주제 / 이미 아는 것 / 확인할 것 + 민감 정보 금지 문구 | Notion 생성 시각 |
| 2 | Claude Code(PC) | `/new-lesson <Notion 링크>` → 요청문 민감 정보 검사 → 공식 출처 검색 → into → visualize → `lesson.json` → 로컬 검사·Codex 판정(`codex_verdict.py run`) → `feat/lesson-<주제>` push → Draft PR | 판정 파일, PR 생성 시각 |
| 3 | Actions | 아래 verify.yml(Codex 판정 파일 확인 포함) | 각 검사 로그·스크린샷 |
| 4 | 나 | 검사 통과 확인 후 merge → deploy.yml → 폰 학습 → 퀴즈 → 2026-12-02 텍스트 답변과 비교 | merge·배포 시각, 퀴즈 결과 |
| 5 | Claude Code | `exports/`에 학습 기록 생성(단계별 시각 포함) → 내가 볼트로 옮김 → ingest | 가장 오래 걸린 단계 하나 |

## verify.yml (feat/** 브랜치)

push와 main 대상 PR에서 돈다. CI는 Codex를 부르지 않으므로 비밀값은 `SENSITIVE_DENYLIST` 하나만 쓴다.

1. **민감 정보 검사** `scan_sensitive.py`. 걸리면 즉시 실패.
2. **레슨 구조 검사** `check_lesson.py`
   - `lesson.json`이 스키마에 맞는다.
   - 핵심 주장마다 출처 URL과 근거 문장이 있다.
   - 출처 도메인이 허용 목록(cisco.com, rfc-editor.org, ietf.org, ieee.org 등)에 있다.
   - 출처 URL이 살아 있다. 받은 본문은 다음 단계에 넘긴다.
3. **Playwright 375×812**: 빌드 결과를 로컬 정적 서버로 띄워 가로 넘침 0, 콘솔 오류 0, 주요 인터랙션 동작을 본다. 스크린샷은 Actions 결과물로 남긴다. Pages는 브랜치별 미리보기가 없어 실제 URL은 deploy.yml에서 본다.
4. **Codex 판정 확인** (`codex-verdict`): 사실 대조는 push 전에 이 PC에서 `tools/codex_verdict.py run <레슨>`으로 한다. 2단계와 같은 방식으로 받아 둔 출처 본문과 주장 3개만 대조하고, Codex는 읽기 전용 샌드박스(`-s read-only`)에서 파일만 읽는다. 결과는 주장별 `{id, verdict: PASS|FAIL|UNSURE, reason}` JSON. 셋 다 PASS여야 통과, UNSURE도 실패로 본다. 판정은 레슨 파일 해시와 함께 `verdicts/<slug>.json`으로 커밋하고, CI는 바뀐 레슨마다 파일이 있는지, PASS인지, 해시가 지금 레슨과 같은지만 확인한다. 레슨을 고치면 판정을 다시 돌려야 한다.
   - 처음 설계(~2026-12-06)는 Actions 안에서 `codex-action`이 대조하고 PR에서만 도는 방식이었다.

main에는 이 네 검사를 필수 검사로 걸고, merge는 내가 직접 한다(만드는 세션과 검증하는 세션 분리, P0는 진행을 막는다는 원칙).

### lesson.json 핵심 필드

```json
{
  "slug": "unknown-unicast-flooding",
  "request": "Notion 요청 링크",
  "claims": [
    {"id": "c1", "text": "같은 VLAN의 포트로만 보낸다",
     "source": "https://...", "evidence": "출처의 근거 문장"}
  ],
  "quiz": [{"q": "...", "answer": "..."}],
  "timeline": {"requested": "", "pr_opened": "", "verified": "", "merged": "", "studied": ""}
}
```

이번 첫 레슨의 핵심 사실 3개: 같은 VLAN에만 보낸다 / 들어온 포트는 뺀다 / 목적지 MAC은 바뀌지 않는다.

## deploy.yml (main)

Pages 배포가 끝나면 실제 URL을 Playwright 375×812로 한 번 더 연다. 실패하면 알림만 하고, 되돌리기는 내가 결정한다.

## 민감 정보 필터

| 대상 | 허용 | 나머지 |
|---|---|---|
| IPv4 | 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 (RFC 5737) | 차단. 사설 대역도 차단 |
| IPv6 | 2001:db8::/32 (RFC 3849) | 차단 |
| MAC | 00-00-5E-00-53-xx (RFC 7042), Cisco 표기 `0000.5e00.53xx` 포함 | 차단 |
| 호스트명 | SW1, R1, Host-A 같은 일반 이름 | 차단 목록의 실제 호스트명 차단 |
| 장비 모델명 | 공개 모델명 허용 | — |
| 기관명 | — | 차단 목록으로 차단 |

- 차단 목록은 레포 밖에 둔다. 로컬은 `%USERPROFILE%\.config\networklms\denylist.txt`, CI는 GitHub 비밀값 `SENSITIVE_DENYLIST`. 목록 자체는 커밋하지 않는다.
- 검사 위치 네 곳: Notion 요청을 읽을 때(스킬 안) / Claude Code가 파일을 쓰기 전(PreToolUse 훅) / git pre-commit / CI 필수 검사.
- 줄 단위 예외 표시(무시 주석)는 두지 않는다. 오탐이면 문서용 값으로 바꿔 쓴다. 예: IOS 버전처럼 점 네 개짜리 숫자.

## 빌더가 정한 것 (내 확인 대상)

빌더 관점으로 이 문서를 다시 읽고, 대화로 정하지 않은 부분은 이렇게 정했다.

- 차단 목록 파일은 빈 틀과 사용법만 만들고, 내용은 내가 채운다. Claude가 원본에서 식별 정보를 모아 옮기지 않는다.
- Codex에는 네트워크를 주지 않고, `check_lesson.py --fetch-to`로 받아 둔 출처 본문만 넘긴다. 같은 입력이면 같은 판정이 나오게 하려는 것이다.
- 판정 파일은 손으로 만들어 넣을 수도 있다. 개인 레포라 이 위험은 받아들이고, 해시로 "레슨을 고친 뒤 판정을 다시 안 돌린 경우"만 막는다.
- UNSURE는 실패로 본다.
- 퀴즈는 레슨 HTML 안에 넣고, 결과는 Notion 요청 행에 내가 적는다.
- 시각 기록은 Notion 생성 시각, PR 생성 시각, 검사 완료 시각, merge 시각, 학습 시각(직접 입력)을 쓴다.

## 시작 전에 내가 할 일

- GitHub 로그인 `gh auth login`(clone·push·PR 권한). `gh`는 처음엔 없었고 2026-12-06에 설치했다(2.106.1). Git은 있다(2.45.1). 2026-12-06에 내가 직접 로그인했고, `gh` CLI로 레포·PR 조회가 되는 것을 확인했다.
- Codex 로그인 `codex login`(ChatGPT 계정). Codex CLI는 2026-12-06에 설치했다(0.174.0). 같은 날 `codex login status`로 ChatGPT 로그인 상태를 확인했다.
- ~~OpenAI API 키를 레포의 GitHub 비밀값 `OPENAI_API_KEY`로 등록~~ → 로컬 Codex로 바꿔 필요 없어졌다(2026-12-06).
- 차단 목록 채우기와 `SENSITIVE_DENYLIST` 비밀값 등록.
- main 필수 검사(branch protection) 켜기 승인.

## 내 선택 / 확인한 결과 / 남은 확인

| 구분 | 내용 |
|---|---|
| 내 선택 | 빌더를 Claude Code로, feat 브랜치 Actions 검증 + Codex, AGENTS.md 기본 읽기, 장비·IP·기관명 전부 필터링, 질문 10개 모두 기본값(2026-12-06). 같은 날 Codex 검증을 Actions(API 키)에서 이 PC의 Codex CLI(ChatGPT 로그인)로 바꾸고, 로그인은 내가 직접 하기로 했다 |
| 확인한 결과 | Claude Code는 CLAUDE.md가 없을 때 AGENTS.md를 읽는다(공식 변경 기록). `codex-action`은 API 키로 인증한다(OpenAI 문서). 이 PC에 레포 clone 없었음(같은 날 clone함). 2026-12-06 설치 확인: Codex CLI 0.174.0, gh 2.106.1, Playwright 1.65.2. `codex exec --help`로 `-s read-only`, `-C`, `--output-schema`, `-o`, `--ephemeral`, stdin(`-`) 옵션이 있음을 확인. 레포 확인(2026-12-06): `AGENTS.md`만 있고 `CLAUDE.md` 없음, Pages는 main 루트 브랜치 배포, 레슨 폴더 없음(`data/*.js`), 스킬은 `.agents/skills/`(into·visualize, 고정 커밋), 공개 레포. 구현은 같은 날 Task 1부터 시작한다 |
| 남은 확인 | ~~기존 레포의 AGENTS.md·CLAUDE.md 유무와 내용, Pages 배포 방식, 기존 레슨 폴더 구조, `gh auth login`~~(2026-12-06 모두 확인, 위 "확인한 결과"). `--output-schema`로 실제 출력이 스키마를 지키는지(첫 판정 때). 공개 레포라 `lessons/`와 판정 파일도 공개된다는 점 |

> [!question] 확인 필요
> `@codex review`를 쓸 수 있는 ChatGPT 요금제는 OpenAI 문서끼리 말이 다르다(Plus 이상이라는 문서와 Free·Go 포함이라는 문서). 대안으로 바꿀 때 요금제 페이지에서 다시 확인한다.

관련: NetworkLMS 학습 파이프라인 구현 계획 · NetworkLMS · 학습 워크플로 검토 - Notion·Claude Code·Codex · Claude Code · 사설 IP · VLAN · 에이전트 하네스
