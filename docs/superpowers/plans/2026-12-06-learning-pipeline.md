# NetworkLMS 학습 파이프라인 구현 계획

> 원본: 개인 위키의 같은 이름 페이지(2026-12-06). 위키 링크는 일반 텍스트로 바꿨다.

NetworkLMS 학습 파이프라인 설계안을 실제로 만드는 작업 순서다. 상태는 **계획**이며, 아래 체크박스는 실행하면서 채운다.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Notion 요청 1건을 Claude Code가 레슨으로 만들고, `feat/**` 브랜치에서 민감 정보·구조·모바일 화면·Codex 사실 대조를 자동 검사한 뒤, 사람이 merge하면 Pages 실제 주소까지 확인하는 파이프라인.

**Architecture:** 검사 로직은 전부 `tools/`의 작은 Python 스크립트(표준 라이브러리만)로 두고 pytest로 시험한다. 같은 스크립트를 Claude Code 훅, git pre-commit, GitHub Actions가 함께 부른다. Codex 판정은 **이 PC의 Codex CLI**(`codex exec`, ChatGPT 로그인)가 받아 둔 출처 본문만 읽고 내린다. 결과는 레슨 해시와 함께 `verdicts/<slug>.json`으로 커밋하고, CI는 Codex를 부르지 않고 그 파일이 PASS인지와 해시가 지금 레슨과 같은지만 본다. 판정 해석은 Python이 한다. API 키가 필요 없다.

**Tech Stack:** Python 3.12, pytest, pytest-playwright(Chromium), GitHub Actions, Codex CLI(로컬, ChatGPT 로그인), GitHub CLI(`gh`), Claude Code 스킬·훅, Notion MCP.

**Spec:** NetworkLMS 학습 파이프라인 설계안 (레포 복사본: `docs/superpowers/specs/2026-12-06-learning-pipeline-design.md`)

## Global Constraints

- 레포 위치: `%USERPROFILE%\dev\NetworkLMS`. 볼트 안에 clone하지 않는다.
- 작업 브랜치: 인프라는 `feat/pipeline-setup`, 레슨은 `feat/lesson-<slug>`. main에 직접 push·merge하지 않는다. merge는 사람이 한다.
- 열린 PR #17·#19·#20, Cloudflare Workers Builds는 건드리지 않는다.
- IPv4 허용: 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24. 사설 대역(10/8, 172.16/12, 192.168/16) 포함 나머지는 차단.
- IPv6 허용: 2001:db8::/32. MAC 허용: 00-00-5E-00-53-xx(`0000.5e00.53xx` 표기 포함).
- 호스트명은 SW1, R1, Host-A 같은 일반 이름만. 공개 장비 모델명(예: Catalyst 9300)은 허용.
- 차단 목록: 로컬 `%USERPROFILE%\.config\networklms\denylist.txt`, CI 비밀값 `SENSITIVE_DENYLIST`. 목록 자체는 커밋 금지.
- 검사 예외 주석(줄 단위 무시)은 만들지 않는다.
- 출처 허용 도메인: cisco.com, rfc-editor.org, ietf.org, ieee.org(하위 도메인 포함).
- Codex 판정은 `PASS|FAIL|UNSURE`. 모든 주장이 PASS여야 통과, UNSURE는 실패. Codex는 이 PC에서만 실행하고, CI는 커밋된 판정 파일만 확인한다.
- 모바일 검사 화면: 375×812.
- 첫 레슨의 핵심 사실 3개: 같은 VLAN의 포트로만 보낸다 / 들어온 포트는 뺀다 / 목적지 MAC은 바뀌지 않는다.
- 차단 목록 내용, `codex login`, `gh auth login`, GitHub 비밀값은 사람이 직접 입력한다. Claude는 입력하지 않는다.
- 외부 요청의 User-Agent는 일반 이름 `NetworkLMS-lesson-check`만 쓴다.

## Review Focus

설계안이 말하지 않았지만 실제로 부딪힐 가능성이 큰 입력이다. 각 항목의 테스트는 담당 Task에 넣었다.

1. **네트워크 레슨에 늘 나오는 특수 주소**(서브넷 마스크 255.255.255.0, 와일드카드 0.0.0.255, 0.0.0.0, 브로드캐스트 255.255.255.255·FFFF.FFFF.FFFF, 224.0.0.5 같은 예약 멀티캐스트, SNMP OID 1.3.6.1.2.1)는 통과해야 하고, 실제 사설 IP는 막혀야 한다. → Task 2
2. **공개 CI 로그에 걸린 값을 그대로 찍지 않는다.** 레포가 공개라면 로그도 공개다. 발견 결과에는 종류·위치만 남긴다. → Task 2
3. **CI에 차단 목록 비밀값이 없으면 통과가 아니라 실패**해야 한다. → Task 2(`--require-denylist`), Task 6
4. **출처 페이지가 403·시간 초과이거나, HTML 엔티티·줄바꿈·곡선 따옴표 때문에 근거 문장이 안 맞으면** 어느 주장인지 밝히며 실패해야 하고, 표기 차이만 있는 경우는 맞다고 봐야 한다. → Task 4
5. **Codex 출력이 JSON이 아니거나, 주장이 빠졌거나 남거나, 앞뒤에 설명이 붙으면** PASS로 넘어가지 않아야 한다. **판정 뒤에 레슨을 고쳤거나(해시 불일치) 판정 파일이 없으면** CI가 실패해야 하고, 줄바꿈(CRLF/LF)만 다른 경우는 같은 레슨으로 봐야 한다. → Task 6

---

## 파일 구조

| 파일 | 책임 |
|---|---|
| `tools/config.py` | `LESSONS_DIR` 등 경로 상수 한 곳 |
| `tools/scan_sensitive.py` | 민감 정보 검사(파일·staged·훅 입력) |
| `tools/check_lesson.py` | `lesson.json` 구조, 출처 도메인, 출처 본문 받기와 근거 문장 대조 |
| `tools/codex_verdict.py` | Codex 실행, 출력 해석, 판정 파일 저장, CI 확인 |
| `tools/prompts/verify-claims.md`, `tools/prompts/verdict-schema.json` | Codex 프롬프트와 출력 스키마 |
| `verdicts/<slug>.json` | 레슨별 Codex 판정(커밋함) |
| `tools/export_record.py` | 학습 기록 md 생성, 단계별 시간 |
| `tests/test_*.py` | 위 스크립트 단위 테스트 |
| `tests/e2e/test_mobile.py` | Playwright 375×812 검사 |
| `tests/fixtures/lesson-ok/` | 검사를 통과하는 최소 레슨 |
| `.githooks/pre-commit` | staged 파일 검사 |
| `.claude/settings.json` | PreToolUse 훅 |
| `.claude/settings.local.json` | 볼트 wiki 읽기 연결(커밋 안 함) |
| `.claude/skills/new-lesson/SKILL.md`, `.claude/skills/record-lesson/SKILL.md` | 레슨 생성, 학습 기록 |
| `.github/workflows/verify.yml`, `deploy-smoke.yml` | CI |
| `AGENTS.md`, `CLAUDE.md` | 공용 규칙, `@AGENTS.md` |
| `requirements-dev.txt` | pytest, pytest-playwright |

### Task 1: clone, 현황 확인, 뼈대

**Files:**
- Create: `requirements-dev.txt`, `tools/config.py`, `docs/superpowers/specs/2026-12-06-learning-pipeline-design.md`, `docs/superpowers/plans/2026-12-06-learning-pipeline.md`
- Modify: `.gitignore`

**Interfaces:**
- Produces: `tools.config.LESSONS_DIR: Path`(레포 루트 기준 레슨 폴더), `tools.config.REPO_ROOT: Path`, `tools.config.ALLOWED_DOMAINS: tuple[str, ...]`

- [x] **Step 1: (사람) `gh auth login`, `codex login` 후 clone.** (2026-12-06 완료: 두 로그인은 내가 직접 했고, Claude가 clone했다. main은 origin/main과 같은 2026-12-02 PR #18 커밋) 로그인은 사람이 한다. 이후 Claude가 `gh repo clone <NetworkLMS 레포> "%USERPROFILE%\dev\NetworkLMS"`.
- [x] **Step 2: 현황 확인.** 아래를 읽고 결과를 PR 설명 초안(`build/pr-body.md`, 커밋 안 함)에 적는다. ① 기존 `AGENTS.md`·`CLAUDE.md` 유무와 내용 ② Pages 배포 방식(Settings는 못 보므로 `.github/workflows/`에 pages 배포 워크플로가 있는지, 없으면 브랜치 배포로 본다) ③ 기존 레슨 HTML 위치 ④ `.claude/skills/`에 into·visualize 스킬이 있는지와 고정 버전 ⑤ 레포 공개 여부.
  - 2026-12-06 조사 결과(clone과 `gh` CLI로 확인): ① `AGENTS.md`만 있고 `CLAUDE.md` 없음 ② `.github/workflows/`에 Pages 배포 워크플로 없음, Pages는 main 루트 브랜치 배포(상태 built) ③ 레슨 HTML 폴더 없음. 수업 데이터는 `data/*.js`, 시각화는 `visualizations/` ④ into·visualize 스킬은 `.claude/skills/`가 아니라 `.agents/skills/`에 고정 커밋으로 있음 ⑤ 공개 레포. 그래서 Step 4의 `LESSONS_DIR`는 `REPO_ROOT / "lessons"`로 둔다.
- [x] **Step 3: `git switch -c feat/pipeline-setup origin/main`**
- [x] **Step 4: `tools/config.py` 작성.** `LESSONS_DIR`는 Step 2의 기존 레슨 위치에 맞추고, 없으면 `REPO_ROOT / "lessons"`. `ALLOWED_DOMAINS = ("cisco.com", "rfc-editor.org", "ietf.org", "ieee.org")`.
- [x] **Step 5: `requirements-dev.txt`** = `pytest>=8`, `pytest-playwright>=0.5`. `.gitignore`에 `build/`, `artifacts/`, `.claude/settings.local.json`, `__pycache__/` 추가. 기존 AGENTS.md가 있으면 덮어쓰지 않는다(Task 3에서 합친다).
- [x] **Step 6: 설계안과 이 계획을 `docs/superpowers/`에 복사.** 위키 프런트매터는 지운다.
- [x] **Step 7: 확인.** `python -m pip install -r requirements-dev.txt && python -m playwright install chromium && python -c "from tools.config import LESSONS_DIR; print(LESSONS_DIR)"` → 경로 출력.
- [x] **Step 8: 커밋** `chore: scaffold learning pipeline`

### Task 2: 민감 정보 검사기

**Files:**
- Create: `tools/scan_sensitive.py`, `tests/test_scan_sensitive.py`

**Interfaces:**
- Produces:
  - `@dataclass(frozen=True) class Finding: path: str; line: int; kind: Literal["ipv4","ipv6","mac","denylist"]; detail: str` — `detail`은 범주만(예: `"private range"`, `"denylist entry #3"`). 걸린 값 자체는 절대 넣지 않는다.
  - `scan_text(text: str, denylist: Sequence[str], path: str = "<text>") -> list[Finding]`
  - `load_denylist(file: Path | None = DEFAULT_DENYLIST, env_var: str = "SENSITIVE_DENYLIST") -> list[str]` — 파일과 환경변수(줄바꿈 구분)를 합친다. `#` 주석과 빈 줄은 버린다. `DEFAULT_DENYLIST = Path.home() / ".config/networklms/denylist.txt"`
  - CLI `python tools/scan_sensitive.py [PATH ...] [--staged] [--hook] [--require-denylist]`
    - 경로 모드(폴더는 재귀, `.git`·`node_modules`·`build`·`artifacts` 제외, UTF-8로 못 읽는 파일은 건너뜀): 발견 0 → exit 0, 발견 → exit 1
    - `--staged`: `git diff --cached --name-only --diff-filter=ACMR`의 각 파일을 `git show :<path>`로 읽어 검사
    - `--hook`: stdin의 Claude Code PreToolUse JSON에서 `tool_input.file_path`, `content`, `new_string`, `edits[].new_string`를 검사. 발견 → stderr에 사유, exit 2(차단). 차단 목록이 비어 있으면 stderr 경고만, 차단하지 않음
    - `--require-denylist`: 차단 목록이 비면 exit 3

판정 규칙(설계안 + 빌더 결정):
- IPv4 후보: `(?<![\d.])(\d{1,3}(?:\.\d{1,3}){3})(?![\d.]*\d)` 후 `ipaddress`로 확인. 점으로 이어진 더 긴 숫자열(OID, 버전)은 후보가 아니다.
- IPv4 통과: RFC 5737 3개 대역, 유효한 넷마스크(연속된 1)와 그 반전(와일드카드), `0.0.0.0`, `255.255.255.255`, `224.0.0.0/24`. **빌더 결정**: 마스크·브로드캐스트·예약 멀티캐스트는 특정 장비를 가리키지 않으므로 통과시킨다.
- IPv6 통과: `2001:db8::/32`, `::`, `::1`, `ff00::/8`, 인터페이스 ID가 0xffff 이하인 `fe80::/64`(예: `fe80::1`).
- MAC(`aa:bb:..`, `aa-bb-..`, `aabb.ccdd.eeff`) 통과: `00-00-5E-00-53-xx`, `01-00-5E-90-10-xx`(RFC 7042 문서용), `FF-FF-FF-FF-FF-FF`, 그룹 주소 접두 `01-00-5E`, `33-33`, `01-80-C2`. 대소문자 무시.
- 차단 목록: 대소문자 무시 부분 문자열 일치.

- [x] **Step 1: 실패하는 테스트 작성.** 테스트 파일 안에도 차단 대상 값을 그대로 쓰지 않는다. `ip = ".".join` 같은 조립으로 만든다(그래야 레포 전체 검사에서 테스트 파일이 걸리지 않는다).

```python
def dotted(*p): return ".".join(str(x) for x in p)

def test_private_ipv4_blocked():
    f = scan_text(f"gw {dotted(10, 20, 30, 40)}", [])
    assert [x.kind for x in f] == ["ipv4"]

def test_doc_and_special_ipv4_pass():
    text = "192.0.2.1 198.51.100.7 203.0.113.9 255.255.255.0 0.0.0.255 0.0.0.0 255.255.255.255 224.0.0.5"
    assert scan_text(text, []) == []

def test_oid_and_version_not_ipv4():
    assert scan_text("OID 1.3.6.1.2.1.1 / IOS XE 17.9.4", []) == []

def test_public_ipv4_blocked():
    assert len(scan_text(dotted(8, 8, 8, 8), [])) == 1

def test_ipv6_rules():
    assert scan_text("2001:db8::1 fe80::1 ff02::5 ::1", []) == []
    assert [x.kind for x in scan_text(":".join(["2400", "cb00", "", "1"]), [])] == ["ipv6"]

def test_mac_rules():
    assert scan_text("0000.5e00.5301 00-00-5E-00-53-0A ffff.ffff.ffff 01-00-5e-00-00-05", []) == []
    real = ".".join(["a4b1", "c2d3", "e4f5"])
    assert [x.kind for x in scan_text(real, [])] == ["mac"]

def test_denylist_case_insensitive_and_masked():
    secret = "Ex" + "ampleOrg"
    f = scan_text(f"site {secret.upper()}-core", [secret])
    assert [x.kind for x in f] == ["denylist"]
    assert secret.lower() not in str(f).lower()

def test_findings_never_contain_value():
    v = dotted(192, 168, 7, 9)
    assert v not in str(scan_text(v, []))

def test_generic_hostnames_and_models_pass():
    assert scan_text("SW1 R1 Host-A Catalyst 9300", []) == []

def test_line_numbers():
    assert scan_text("ok\n" + dotted(10, 0, 0, 1), [])[0].line == 2

def test_load_denylist_merges_file_and_env(tmp_path, monkeypatch):
    p = tmp_path / "d.txt"; p.write_text("# c\n\nalpha\n", encoding="utf-8")
    monkeypatch.setenv("SENSITIVE_DENYLIST", "beta\ngamma")
    assert sorted(load_denylist(p)) == ["alpha", "beta", "gamma"]

def test_cli_require_denylist_fails_when_empty(tmp_path, monkeypatch):
    monkeypatch.delenv("SENSITIVE_DENYLIST", raising=False)
    r = run_cli([str(tmp_path), "--require-denylist"], env_home=tmp_path)
    assert r.returncode == 3

def test_hook_blocks_write_with_private_ip(tmp_path):
    payload = {"tool_name": "Write", "tool_input": {"file_path": "x.html", "content": dotted(172, 16, 0, 1)}}
    r = run_cli(["--hook"], stdin=json.dumps(payload), env_home=tmp_path)
    assert r.returncode == 2 and dotted(172, 16, 0, 1) not in r.stderr

def test_hook_allows_clean_edit(tmp_path):
    payload = {"tool_name": "Edit", "tool_input": {"file_path": "x.html", "new_string": "192.0.2.10"}}
    assert run_cli(["--hook"], stdin=json.dumps(payload), env_home=tmp_path).returncode == 0
```

`run_cli(args, stdin=None, env_home=...)`는 테스트 파일 안의 도우미다. `HOME`·`USERPROFILE`을 `env_home`으로 바꿔 실제 차단 목록 파일을 읽지 않게 하고 `subprocess.run([sys.executable, "tools/scan_sensitive.py", *args], ...)`을 부른다.

- [x] **Step 2: 실행해 실패 확인.** `python -m pytest tests/test_scan_sensitive.py -q` → ImportError/FAIL
- [x] **Step 3: 위 인터페이스와 판정 규칙대로 구현.** 표준 라이브러리(`re`, `ipaddress`, `json`, `subprocess`, `argparse`)만 쓴다.
- [x] **Step 4: 통과 확인.** 같은 명령 → 모두 PASS
- [x] **Step 5: 레포 전체 검사.** `python tools/scan_sensitive.py .` → exit 0. 걸리면 그 파일이 기존 파일이라도 값을 고치지 말고 목록을 PR 설명 초안에 적은 뒤 사람에게 보고한다(기존 레슨 수정은 이번 범위 밖).
- [x] **Step 6: 커밋** `feat: add sensitive value scanner`

### Task 3: 지시 파일과 훅 연결

**Files:**
- Create/Modify: `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json`, `.githooks/pre-commit`
- Create (커밋 안 함): `.claude/settings.local.json`, `%USERPROFILE%\.config\networklms\denylist.txt`

**Interfaces:**
- Consumes: `tools/scan_sensitive.py --hook`, `--staged` (Task 2)

- [x] **Step 1: `AGENTS.md`.** 기존 내용이 있으면 유지하고 아래를 덧붙인다: 민감 정보 규칙(Global Constraints의 주소·호스트명 줄 그대로), 레슨 폴더 `LESSONS_DIR/<slug>/index.html + lesson.json`, `lesson.json` 필드(Task 4 스키마), 레슨 HTML 계약(Task 5), 출처 허용 도메인, 브랜치 규칙, "main에 직접 push·merge 금지", 검증 역할(Codex는 주장만 판정, 코드 수정 안 함).
- [x] **Step 2: `CLAUDE.md`.** 첫 줄 `@AGENTS.md`, 이어서 Claude 전용 3줄: 레슨 생성은 `/new-lesson`, 학습 기록은 `/record-lesson` / 볼트 wiki는 읽기만 / Notion 요청에서 민감 값을 발견하면 쓰지 말고 사람에게 알린다.
- [x] **Step 3: `.claude/settings.json`** PreToolUse, matcher `Write|Edit|MultiEdit`, command `python "$CLAUDE_PROJECT_DIR/tools/scan_sensitive.py" --hook`, timeout 30.
- [x] **Step 4: 파이프 테스트.** `echo '{"tool_name":"Write","tool_input":{"file_path":"a.html","content":"192.0.2.1"}}' | python tools/scan_sensitive.py --hook; echo $?` → `0`. 같은 명령에 사설 IP를 넣으면 → `2`.
- [x] **Step 5: `.githooks/pre-commit`** = `#!/bin/sh` + `exec python tools/scan_sensitive.py --staged`. `git config core.hooksPath .githooks`. 확인: 사설 IP 한 줄을 담은 임시 파일을 stage하고 `git commit` → 거부됨, 이후 임시 파일 unstage·삭제.
- [x] **Step 6: `.claude/settings.local.json`.** `permissions.additionalDirectories`에 볼트 wiki 절대 경로(`%USERPROFILE%` 펼친 값), `permissions.deny`에 같은 경로의 `Edit(...)`. `git check-ignore .claude/settings.local.json` → 경로 출력.
- [x] **Step 7: 차단 목록 빈 틀.** `%USERPROFILE%\.config\networklms\denylist.txt`에 사용법 주석 3줄만 쓴다(한 줄에 하나, 대소문자 무시, 이 파일은 레포 밖). **내용은 사람이 채운다.**
- [ ] **Step 8: Claude Code에서 훅 확인.** 새 세션에서 레포를 열고 Write로 사설 IP가 든 파일 작성을 시도 → 차단 메시지. `/memory` 또는 첫 응답으로 AGENTS.md 내용이 로드됐는지 확인.
- [x] **Step 9: 커밋** `feat: wire AGENTS.md, Claude hook and pre-commit scan`

### Task 4: 레슨 구조·출처 검사

**Files:**
- Create: `tools/check_lesson.py`, `tests/test_check_lesson.py`, `tests/fixtures/lesson-ok/lesson.json`, `tests/fixtures/lesson-ok/index.html`

**Interfaces:**
- Consumes: `tools.config.LESSONS_DIR`, `ALLOWED_DOMAINS`
- Produces:
  - `validate_lesson(data: dict) -> list[str]` — 오류 문장 목록, 빈 목록이면 통과
  - `domain_allowed(url: str) -> bool` — https만, 호스트가 허용 도메인과 같거나 `.<도메인>`으로 끝남
  - `html_to_text(html: str) -> str`, `normalize(s: str) -> str` (NFKC, 엔티티 해제, 곡선 따옴표→직선, 공백 압축, casefold)
  - `fetch_and_check(lesson_dir: Path, out_dir: Path, fetch: Callable[[str], str] = http_get) -> list[str]` — 주장마다 `out_dir/<slug>/<claim_id>.txt`에 출처 본문 텍스트 저장, `out_dir/<slug>/claims.json`에 주장 목록 저장, 근거 문장이 본문에 없으면 오류. 같은 URL은 한 번만 받는다
  - `http_get(url: str) -> str` — User-Agent `NetworkLMS-lesson-check`, timeout 20초, 2회 재시도, 실패 시 `FetchError(status)`
  - CLI `python tools/check_lesson.py [LESSON_DIR ...] [--fetch-to DIR] [--changed-from REF]` — 인자 없으면 `LESSONS_DIR` 아래 `lesson.json`이 있는 폴더 전부. 하나도 없으면 "no lessons" 출력 후 exit 0. 오류 있으면 exit 1

`lesson.json` 스키마:

| 필드 | 규칙 |
|---|---|
| `slug` | `^[a-z0-9]+(-[a-z0-9]+)*$`, 폴더 이름과 같음 |
| `title` | 비어 있지 않은 문자열 |
| `request` | `https://www.notion.so/` 또는 `https://notion.so/`로 시작 |
| `claims` | 1~5개. 각 `{id: "c1"…, text, source, evidence}`, id 중복 금지, `source`는 `domain_allowed`, `evidence`는 20자 이상 |
| `quiz` | 3개 이상. 각 `{q, answer}` 비어 있지 않음 |
| `timeline` | 키 `requested, pr_opened, verified, merged, studied` 모두 존재. 값은 빈 문자열 또는 ISO 8601(시간대 포함) |

- [x] **Step 1: 실패하는 테스트 작성.** 핵심 단언:

```python
def test_fixture_valid(): assert validate_lesson(load(FIXTURE)) == []
def test_missing_evidence(): assert any("c1" in e and "evidence" in e for e in validate_lesson(with_claim(evidence="")))
def test_quiz_needs_three(): assert validate_lesson(with_quiz(2))
def test_slug_must_match_folder(): ...
def test_domain_allowed():
    assert domain_allowed("https://www.cisco.com/c/en/us/x.html")
    assert domain_allowed("https://datatracker.ietf.org/doc/rfc7042/")
    assert not domain_allowed("https://cisco.com.example.net/x")
    assert not domain_allowed("http://www.cisco.com/x")
def test_evidence_matches_despite_entities_and_quotes(tmp_path):
    page = "<p>The switch floods&nbsp;the frame\n to all ports in the same VLAN&#8217;s broadcast domain</p>"
    errs = fetch_and_check(FIXTURE_DIR, tmp_path, fetch=lambda u: page)  # 근거 문장은 직선 따옴표·한 줄
    assert errs == []
def test_evidence_missing_names_claim(tmp_path):
    errs = fetch_and_check(FIXTURE_DIR, tmp_path, fetch=lambda u: "<p>unrelated</p>")
    assert errs and "c1" in errs[0]
def test_fetch_error_fails_with_claim_id(tmp_path):
    def boom(u): raise FetchError(403)
    errs = fetch_and_check(FIXTURE_DIR, tmp_path, fetch=boom)
    assert any("403" in e and "c1" in e for e in errs)
def test_same_url_fetched_once(tmp_path): ...  # 호출 횟수 1
def test_writes_source_text_and_claims(tmp_path):
    fetch_and_check(FIXTURE_DIR, tmp_path, fetch=lambda u: FIXTURE_PAGE)
    assert (tmp_path / "lesson-ok" / "c1.txt").exists() and (tmp_path / "lesson-ok" / "claims.json").exists()
def test_cli_no_lessons_exit_zero(tmp_path): ...
```

픽스처 레슨: slug `lesson-ok`, 주장 3개(첫 레슨 핵심 사실 3개), 출처는 허용 도메인 URL, 퀴즈 3개, `index.html`은 Task 5 계약을 따르는 최소 페이지. 픽스처 폴더 이름과 slug를 맞춘다.

- [x] **Step 2: 실패 확인** `python -m pytest tests/test_check_lesson.py -q`
- [x] **Step 3: 구현.** HTML 추출은 `html.parser.HTMLParser`로 `script`·`style` 안을 버리고 텍스트만 모은다. `--changed-from REF`는 `git diff --name-only REF...HEAD -- <LESSONS_DIR>`에서 slug를 뽑는다.
- [x] **Step 4: 통과 확인**
- [x] **Step 5: 커밋** `feat: add lesson structure and source checker`

### Task 5: 모바일 화면 검사

**Files:**
- Create: `tests/e2e/conftest.py`, `tests/e2e/test_mobile.py`

**Interfaces:**
- Consumes: `tools.config.LESSONS_DIR`, `tests/fixtures/lesson-ok/`
- Produces: 레슨 HTML 계약(AGENTS.md에 같은 문장으로 기록) — 퀴즈 컨테이너 `[data-quiz]` 안에 `[data-quiz-item]` 3개 이상, 각 항목에 `button` 1개와 처음엔 숨겨진 `[data-quiz-answer]`. 버튼을 누르면 답이 보인다.
- 환경변수 `LESSON_BASE_URL`: 있으면 그 주소의 레슨만 검사(배포 확인용), 없으면 레포 루트를 로컬 `http.server`(빈 포트, 스레드)로 띄우고 `LESSONS_DIR`의 레슨 + `tests/fixtures/lesson-ok/`를 검사.

- [x] **Step 1: 테스트 작성.** `browser_context_args`를 `viewport={"width": 375, "height": 812}, is_mobile=True, has_touch=True`로 덮어쓴다. 레슨 경로마다 parametrize:
  - `test_overflow_detector_catches_wide_page(page)`: `page.set_content('<div style="width:800px">x</div>')` 후 `overflow_px(page) > 0`
  - `test_no_horizontal_overflow(page, lesson_url)`: `overflow_px(page) == 0` (`document.documentElement.scrollWidth - clientWidth`)
  - `test_no_console_errors(page, lesson_url)`: `console` 이벤트 중 `type == "error"`와 `pageerror`가 0개
  - `test_quiz_reveals_answers(page, lesson_url)`: `[data-quiz-item]` 3개 이상, 각 버튼 클릭 후 해당 `[data-quiz-answer]`가 보임
  - 각 레슨 첫 화면을 `artifacts/screenshots/<slug>.png`로 저장
- [x] **Step 2: 실행.** `python -m pytest tests/e2e -q` → 픽스처가 계약을 따르면 PASS. 감지기 테스트가 먼저 실패하는지 보려면 `overflow_px`를 0을 돌려주는 상태로 시작한다.
- [x] **Step 3: 커밋** `test: add 375x812 mobile checks for lessons`

### Task 6: 로컬 Codex 판정과 verify.yml

**Files:**
- Create: `tools/codex_verdict.py`, `tests/test_codex_verdict.py`, `tools/prompts/verify-claims.md`, `tools/prompts/verdict-schema.json`, `.github/workflows/verify.yml`, `verdicts/.gitkeep`

**Interfaces:**
- Consumes: `check_lesson.py --fetch-to build/sources`(출력 `build/sources/<slug>/claims.json`, `<id>.txt`), `lesson.json`의 주장 id(Task 4)
- Produces:
  - `parse_verdicts(text: str) -> list[dict]` — 텍스트에서 `{"verdicts": [...]}` 객체나 맨 배열을 찾는다(전체를 먼저 `json.loads`, 실패하면 `json.JSONDecoder.raw_decode`를 `[`·`{` 위치마다 시도하고 마지막 후보를 쓴다). 없으면 `ValueError`
  - `judge(verdicts: list[dict], claim_ids: list[str]) -> list[str]` — 빠진 id, 남는 id, 중복 id, `verdict != "PASS"`(사유 포함)를 오류로
  - `lesson_hash(lesson_dir: Path) -> str` — 레슨 폴더 파일을 상대 경로순으로 정렬해 `경로 + "\0" + 내용`을 SHA-256. 내용은 CRLF를 LF로 바꾼 뒤 해시한다
  - `codex_exec(prompt: str, out_file: Path, repo: Path) -> None` — `codex exec -s read-only -C <repo> --output-schema tools/prompts/verdict-schema.json -o <out_file> --ephemeral -`, 프롬프트는 stdin. 실패하면 예외
  - `run_verdict(lesson_dir: Path, runner=codex_exec) -> dict` — 출처를 `build/sources`로 받고, runner 실행, `build/codex/<slug>.txt`를 `parse_verdicts`·`judge`로 판정, `verdicts/<slug>.json` 저장 후 그 내용을 돌려준다. 필드: `slug`, `lesson_hash`, `judged_at`(시간대 포함 ISO 8601), `codex_version`(`codex --version`), `verdicts`, `result`(`PASS`/`FAIL`)
  - `check(lesson_dirs: list[Path]) -> list[str]` — 레슨마다 판정 파일 존재, `result == "PASS"`, `lesson.json` 주장 id로 `judge` 재실행 오류 없음, 해시 일치. 오류 목록을 돌려준다
  - CLI `python tools/codex_verdict.py run LESSON_DIR`(이 PC 전용, 실패면 exit 1) / `python tools/codex_verdict.py check [--changed-from REF]`(CI용, 바뀐 레슨이 없으면 "no lesson changes" 출력 후 exit 0, `$GITHUB_STEP_SUMMARY`가 있으면 표로 기록, 오류 있으면 exit 1)
  - 워크플로 job 이름(필수 검사로 쓴다): `scan`, `lesson-check`, `e2e-mobile`, `codex-verdict`

- [x] **Step 1: 실패하는 테스트.**

```python
OK = '[{"id":"c1","verdict":"PASS","reason":"r"},{"id":"c2","verdict":"PASS","reason":"r"}]'
def test_all_pass(): assert judge(parse_verdicts(OK), ["c1", "c2"]) == []
def test_prose_around_json(): assert judge(parse_verdicts("Here:\n" + OK + "\nDone."), ["c1", "c2"]) == []
def test_unsure_fails(): assert judge([{"id": "c1", "verdict": "UNSURE", "reason": "x"}], ["c1"])
def test_missing_claim_fails(): assert any("c2" in e for e in judge(parse_verdicts(OK)[:1], ["c1", "c2"]))
def test_extra_claim_fails(): assert judge(parse_verdicts(OK), ["c1"])
def test_duplicate_fails(): ...
def test_lowercase_pass_is_not_pass(): assert judge([{"id": "c1", "verdict": "pass", "reason": ""}], ["c1"])
def test_no_json_raises(): pytest.raises(ValueError, parse_verdicts, "I think all claims are correct.")
def test_hash_ignores_crlf(tmp_path): # 같은 레슨을 LF/CRLF로 저장한 두 폴더의 lesson_hash가 같다
def test_check_fails_on_hash_mismatch(tmp_path): # 판정 뒤 index.html 한 글자 수정 → 오류에 "hash" 포함
def test_check_fails_when_verdict_missing(tmp_path): # verdicts/<slug>.json 없음 → 오류
def test_check_fails_when_result_fail(tmp_path): # result "FAIL" → 오류
def test_check_passes(tmp_path): # 해시 일치 + PASS → []
def test_run_writes_verdict_with_fake_codex(tmp_path): # 가짜 runner가 OK를 out_file에 쓰면 verdicts/<slug>.json의 result == "PASS", lesson_hash 일치
```

- [x] **Step 2: 실패 확인 → Step 3: 구현 → Step 4: 통과 확인** (`python -m pytest tests/test_codex_verdict.py -q`). 테스트는 진짜 `codex`를 부르지 않는다(runner 주입).
- [x] **Step 5: Codex CLI 플래그 확인.** `codex exec --help`로 `-s read-only`, `-C`, `--output-schema`, `-o`, `--ephemeral`, stdin `-`가 있는지 본다(2026-12-06 codex-cli 0.174.0에서 확인). 버전이 바뀌어 이름이 다르면 `codex_exec`만 고친다.
- [x] **Step 6: 프롬프트와 스키마.** `tools/prompts/verify-claims.md` 내용: `build/sources/<slug>/claims.json`의 각 주장을 같은 폴더 `<id>.txt` 본문하고만 대조할 것 / 외부 지식·인터넷 사용 금지 / 본문이 주장을 직접 뒷받침하면 PASS, 반대면 FAIL, 판단 불가면 UNSURE / 출력은 `{"verdicts": [{"id","verdict","reason"}]}` JSON 객체 하나만 / 파일을 고치지 말 것. `tools/prompts/verdict-schema.json`: 루트는 객체 `{verdicts: [...]}`(Codex CLI 0.174.0은 배열 루트 스키마를 거부한다, 2026-12-06 확인), 배열 항목은 `{id: string, verdict: enum[PASS,FAIL,UNSURE], reason: string}`, 세 필드 모두 필수, 두 단계 모두 `additionalProperties: false`.
- [x] **Step 7: `verify.yml`.** `on: push: branches: ["feat/**"]`, `pull_request: branches: [main]`. Python 3.12, `pip install -r requirements-dev.txt`. `permissions: contents: read`.
  - `scan`: `python tools/scan_sensitive.py . --require-denylist`, env `SENSITIVE_DENYLIST: ${{ secrets.SENSITIVE_DENYLIST }}`
  - `lesson-check`: `fetch-depth: 0`, `python tools/check_lesson.py --fetch-to build/sources --changed-from origin/main`
  - `e2e-mobile`: `python -m playwright install --with-deps chromium`, `python -m pytest tests -q`, `artifacts/screenshots`를 artifact로 업로드(`if: always()`)
  - `codex-verdict`: `fetch-depth: 0`, `python tools/codex_verdict.py check --changed-from origin/main`. 비밀값 없음, Codex 호출 없음
- [x] **Step 8: 문법 확인.** `python -c "import yaml,sys; yaml.safe_load(open('.github/workflows/verify.yml'))"`(PyYAML은 Anaconda에 있음). 실제 동작은 Task 9에서 push 후 확인.
- [x] **Step 9: 커밋** `ci: add feat branch verification with local Codex verdict check`

### Task 7: 배포 후 실제 주소 확인

**Files:**
- Create: `.github/workflows/deploy-smoke.yml`

**Interfaces:**
- Consumes: `tests/e2e`의 `LESSON_BASE_URL` 모드(Task 5)

- [x] **Step 1: 워크플로 작성.** `on: deployment_status`, job 조건 `github.event.deployment_status.state == 'success' && github.event.deployment.environment == 'github-pages'`. `LESSON_BASE_URL: ${{ github.event.deployment_status.environment_url }}`로 `python -m pytest tests/e2e -q` 실행, 스크린샷 artifact 업로드. 실패하면 job 실패로 알림만 하고 되돌리기는 하지 않는다. Pages 배포 방식(브랜치/Actions)과 상관없이 Pages가 `github-pages` 배포 이벤트를 남기므로 이 방식을 쓴다.
- [x] **Step 2: `LESSON_BASE_URL` 모드 로컬 확인.** 현재 Pages 주소로 `LESSON_BASE_URL=<Pages 주소> python -m pytest tests/e2e -q -k "not fixture"` → 기존 레슨이 있다면 결과를 PR 설명 초안에 기록(기존 레슨 실패는 고치지 않고 보고).
- [x] **Step 3: 커밋** `ci: smoke-test the live Pages URL after deploy`
- [ ] **Step 4: 실제 이벤트 확인은 Task 11에서.** 첫 merge 뒤 이 워크플로가 돌지 않으면 `> [!question]`으로 위키에 남기고 `workflow_run` 방식으로 바꾼다.

### Task 8: 학습 기록과 스킬

**Files:**
- Create: `tools/export_record.py`, `tests/test_export_record.py`, `.claude/skills/new-lesson/SKILL.md`, `.claude/skills/record-lesson/SKILL.md`, `exports/.gitkeep`

**Interfaces:**
- Consumes: `lesson.json`의 `timeline`(Task 4), 모든 `tools/*` CLI
- Produces:
  - `STAGES = [("requested", "pr_opened", "생성"), ("pr_opened", "verified", "검증"), ("verified", "merged", "승인 대기"), ("merged", "studied", "학습까지")]`
  - `stage_durations(timeline: dict[str, str]) -> list[tuple[str, timedelta | None]]` — 값이 비면 None
  - `slowest(durations) -> str | None`
  - `render_record(lesson: dict, quiz_result: str, comparison: str) -> str` — 제목, 주장 3개와 출처, 단계별 시간 표, 가장 느린 단계, 퀴즈 결과, 2026-12-02 답변과의 한 줄 비교
  - CLI `python tools/export_record.py LESSON_DIR --quiz "3/3" --comparison "..."` → `exports/YYYY-MM-DD-<slug>.md`(날짜는 `studied`), 쓴 뒤 `scan_sensitive`로 그 파일 검사

- [x] **Step 1: 실패하는 테스트.** `stage_durations`에 `2026-12-07T09:00:00+09:00`→`2026-12-07T09:40:00+09:00` 생성 40분, 빈 값은 None / `slowest`가 가장 긴 단계 이름 / 빈 timeline이면 `slowest`가 None / `render_record` 출력에 `"가장 느린 단계"`와 각 주장 출처 URL 포함.
- [x] **Step 2~4: 실패 확인 → 구현 → 통과 확인** (`python -m pytest tests/test_export_record.py -q`)
- [x] **Step 5: `/new-lesson` 스킬.** 인자: Notion 요청 링크. 순서:
  1. Notion MCP로 요청 행 읽기 → 주제·이미 아는 것·확인할 것 + 생성 시각
  2. 요청 텍스트를 `scan_sensitive.py`에 넣어 검사(임시 파일은 `build/`), 걸리면 멈추고 사람에게 알림
  3. 허용 도메인에서 공식 출처 찾기, 주장별 근거 문장 확보
  4. into → visualize 스킬로 `index.html`(Task 5 계약), `lesson.json`(Task 4 스키마, `timeline.requested` = Notion 생성 시각)
  5. 로컬 검사 세 가지(`scan_sensitive .`, `check_lesson <dir> --fetch-to build/sources`, `pytest tests`) 모두 통과할 때까지 고침. 그다음 `python tools/codex_verdict.py run <dir>`이 PASS를 낼 때까지 근거 문장·출처를 고친다(판정 기준은 낮추지 않는다). 레슨을 고치면 `run`을 다시 돌린다(해시가 바뀌므로)
  6. `git switch -c feat/lesson-<slug> origin/main`, 레슨과 `verdicts/<slug>.json`을 함께 커밋, push, `timeline.pr_opened` 기록
  7. Draft PR: `gh pr create --draft --base main`
  8. Notion 행 상태를 `검증중`, PR 링크 기록
- [x] **Step 6: `/record-lesson` 스킬.** 인자: slug. Notion 행에서 퀴즈 결과·학습 시각, `gh pr view <번호> --json statusCheckRollup,mergedAt`으로 PR의 검사 완료·merge 시각을 읽어 `timeline`을 채우고 `export_record.py` 실행. 볼트로 옮기는 것은 사람이 한다고 안내.
- [x] **Step 7: 커밋** `feat: add new-lesson and record-lesson skills with export record`

### Task 9: push, CI 확인, GitHub 설정

- [x] **Step 1: 전체 로컬 검사.** `python tools/scan_sensitive.py . && python -m pytest tests -q` → 모두 통과
- [ ] **Step 2: (사람) 비밀값 등록.** 레포 Settings → Secrets: `SENSITIVE_DENYLIST`(로컬 `denylist.txt`와 같은 내용) 하나만. Codex는 이 PC에서 ChatGPT 로그인으로 돌기 때문에 `OPENAI_API_KEY`는 필요 없다. Claude는 값을 입력하지 않는다.
- [x] **Step 3: push.** `git push -u origin feat/pipeline-setup` → Actions에서 `scan`, `lesson-check`, `e2e-mobile` 통과 확인. 비밀값이 아직 없으면 `scan`이 exit 3으로 실패해야 정상이다(Review Focus 3 실증).
- [x] **Step 4: Draft PR 생성.** `gh pr create --draft --base main --body-file build/pr-body.md`, 본문 끝에 Claude Code 생성 표시. `codex-verdict`는 레슨 변경이 없어 "no lesson changes"로 성공하는지 확인.
- [ ] **Step 5: (사람) main 보호 규칙.** 필수 검사 `scan`, `lesson-check`, `e2e-mobile`, `codex-verdict`. 기존 PR #17·#19·#20이 이 규칙 때문에 막히는 것은 감수(건드리지 않기로 함). Workers Builds는 필수로 넣지 않는다.
- [ ] **Step 6: (사람) PR 검토 후 merge.**

### Task 10: Notion 요청 DB

- [x] **Step 1: Notion Academy 페이지 찾기**(Notion MCP 검색). 찾은 위치를 사람에게 보여 주고 확인받은 뒤 만든다.
- [x] **Step 2: DB "학습 요청" 생성.** 속성: `주제`(제목), `이미 아는 것`(텍스트), `확인할 것`(텍스트), `상태`(선택: 요청·생성중·검증중·학습완료), `PR`(URL), `퀴즈 결과`(텍스트), `학습 시각`(날짜), `생성 시각`(created time). DB 설명 첫 줄: "실제 장비명·IP·기관명은 쓰지 않는다. 예시는 SW1, 192.0.2.1처럼."
- [ ] **Step 3: 휴대폰에서 첫 요청 1건 입력**(사람): 주제 "Unknown Unicast Flooding".

### Task 11: 첫 레슨 한 바퀴

- [ ] **Step 1: `/new-lesson <요청 링크>`** → `feat/lesson-<slug>` Draft PR
- [ ] **Step 2: 판정과 CI 확인.** 로컬 `codex_verdict.py run`에서 c1~c3 모두 PASS, CI 네 검사(`codex-verdict` 포함) 통과. 실패하면 근거 문장이나 출처를 고쳐 `run`부터 다시 한다(판정 기준을 낮추지 않는다).
- [ ] **Step 3: (사람) merge** → `deploy-smoke` 실행과 통과 확인(Task 7 Step 4)
- [ ] **Step 4: (사람) 휴대폰 학습, 퀴즈 3/3을 힌트 없이, Notion에 결과와 학습 시각 기록**
- [ ] **Step 5: `/record-lesson <slug>`** → `exports/` 기록 생성, 2026-12-02 텍스트 답변과 한 줄 비교
- [ ] **Step 6: (사람) 기록을 볼트 `raw/inbox/`로 옮기기** → 위키 ingest: NetworkLMS, NetworkLMS 학습 파이프라인 설계안에 "확인한 결과" 채우고, 가장 느린 단계를 다음 자동화 후보로 적는다.

---

## 실행 기록

| 구분 | 내용 |
|---|---|
| 내 선택 | 설계안 승인, 구현 계획 작성 요청(2026-12-06). 같은 날 Codex 검증을 CI의 API 키 방식에서 이 PC의 Codex CLI(ChatGPT 로그인)로 바꾸기로 함. 로그인은 직접 하겠다고 함 |
| 확인한 결과 | 도구 설치 확인(2026-12-06): codex-cli 0.174.0, gh 2.106.1, Playwright 1.65.2. `codex exec` 플래그(`-s`, `-C`, `--output-schema`, `-o`, `--ephemeral`)를 `--help`로 확인. 같은 날 두 로그인 완료, clone, Task 1 Step 2 조사 완료(위 Task 1). 열린 PR #17·#19 ~ #22는 모두 Draft·미병합이고 이 계획은 건드리지 않는다. Task 1~8 구현·커밋 완료(2026-12-06, 로컬 테스트 96개 통과, 레포 전체 검사 exit 0). 계획과 달라진 점: (1) 검사기는 절 번호(`§x.x.x.x`), 루프백, 멀티캐스트, 로컬 관리 MAC을 통과시킨다(기존 파일 오탐 20건 정리). (2) Codex `--output-schema`는 배열 루트를 받지 않아 객체 루트(`{claims: [...]}`)로 바꿨다. (3) 뷰포트 메타 누락은 375px에서 실제 레이아웃 폭으로 판정한다. Task 7 실제 Pages 주소 확인: 2 passed, 3 skipped(레슨이 아직 없음). Task 9: push와 Draft PR #23 생성. CI 첫 실행에서 `scan`은 비밀값이 없어 exit 3으로 실패(예상대로), `lesson-check`·`e2e-mobile` 통과, `codex-verdict`는 "no lesson changes"로 통과 |
| 남은 확인 | ~~`gh auth login`, Task 1 현황 확인 결과~~(2026-12-06 확인). ~~Task 1 Step 3 이후 실행~~(Task 8까지 완료). Pages 배포 이벤트 동작(브랜치 배포에서도 `github-pages` 배포 이벤트가 오는지, Task 11에서). 사람 단계: 차단 목록 채우기, `SENSITIVE_DENYLIST` 등록, 새 세션 훅 확인(Task 3 Step 8), main 보호 규칙, PR #23 merge, Notion 첫 요청 입력(Task 10 Step 3). ~~Notion DB~~(2026-12-06 Academy 페이지 아래에 만듦) |

관련: NetworkLMS 학습 파이프라인 설계안 · NetworkLMS · Claude Code
