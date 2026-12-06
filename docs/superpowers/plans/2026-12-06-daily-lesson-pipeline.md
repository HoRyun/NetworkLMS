# 매일 레슨 자동 생성 파이프라인 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 매일 07:50·17:50 KST에 Claude 클라우드 예약 작업이 그 주 커리큘럼 주제의 레슨 하나를 만들어 브랜치에 push하고, GitHub Actions가 검사 → PR → 자동 merge → Pages 배포까지 한다. Codex 판정은 Claude 주장 검토(`review.json`)로 바꾼다.

**Architecture:** 날짜·회차 계산, 범위 검사, 주장 검토 결과 확인, 레슨 목록 만들기는 작은 Python 도구(`tools/*.py`)로 두고 pytest로 고정한다. Actions는 두 단계다. `daily-lesson.yml`(브랜치 push, 읽기 권한)이 검사만 돌리고, `daily-merge.yml`(`workflow_run`, main의 정의로 실행)이 main의 도구로 범위·검토를 다시 확인한 뒤 PR 열기·merge·배포를 한다. 클라우드 에이전트의 절차는 `.claude/skills/daily-lesson/SKILL.md`에 둔다.

**Tech Stack:** Python 3.12(표준 라이브러리 + pytest, pytest-playwright, PyYAML), GitHub Actions(`actions/upload-pages-artifact`, `actions/deploy-pages`, `gh` CLI), 정적 HTML/JS, Claude 클라우드 예약 작업(`schedule` 스킬).

**Spec:** `docs/superpowers/specs/2026-12-06-daily-lesson-pipeline-design.md` (2026-12-06 승인). 실행자는 스펙과 이 계획을 같이 읽는다.

## Global Constraints

- 작업 브랜치: `feat/daily-lesson-pipeline`. main에 직접 push·merge하지 않는다. 구현 PR은 사람이 merge한다.
- 비용 0: API 키, 유료 서비스, 클라우드에 저장하는 GitHub 토큰을 쓰지 않는다. merge·PR·이슈·배포는 `GITHUB_TOKEN`으로만 한다.
- 시간대: Asia/Seoul. 구현은 `timezone(timedelta(hours=9))` 고정 오프셋을 쓴다(Windows에 tzdata가 없고 한국은 서머타임이 없다). 회차: 실행 시작 시각이 12:00 KST 전이면 `am`, 아니면 `pm`.
- 회차 id `wNN-dNN-am|pm`, slug `wNN-dNN-am|pm-<topic>`, 브랜치 `feat/lesson-<slug>`, `request` 값 `schedule:wNN-dNN-am|pm`, 커밋 메시지 `lesson: add <slug> (daily)`.
- 일일 브랜치가 바꿀 수 있는 파일: `lessons/<slug>/**`(브랜치 slug와 같은 폴더 하나)와, 새로 더하는 `data/daily-topics/wNN.json`(main에 없거나 main과 바이트가 같을 때만).
- 생성 안 하는 주차: W01, W17, W18, W19, W20, FINAL. 파이프라인 시작일은 2026-12-07(W02 d01).
- 허용 출처 도메인: cisco.com, rfc-editor.org, ietf.org, ieee.org(하위 도메인 포함, https만). 주장 출처는 RFC·IETF·IEEE만(cisco.com은 403). 확인 못 한 Cisco 명령·기본값에는 "Cisco 명령 참조로 확인 안 함"을 단다.
- 민감 값: IPv4는 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24만. IPv6는 2001:db8::/32만. MAC은 `0000.5e00.53xx`만. 호스트명은 SW1, R1, Host-A 같은 일반 이름만. denylist 내용은 어디에도 적지 않는다. 스캐너 결과는 파일과 줄 번호만 보고한다.
- `UNSURE`는 실패다. 판정 기준이나 검토 프롬프트를 바꿔서 통과시키지 않는다.
- 일일 레슨은 독립 페이지다. `data/*.js`, study-ui 질문 ID, 저장 키, Notion 형식을 바꾸지 않는다.
- 레슨·목록 페이지: 375×812에서 가로 스크롤 없음, 콘솔 오류 없음, `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- 열린 PR #17, #19, #20, #22와 Cloudflare Workers Builds 설정은 건드리지 않는다. PR 24는 이 파이프라인이 만든 PR이라 고칠 수 있다.
- 바꾼 루트 자산은 `?v=` 버전을 올린다.
- 커밋 끝 줄: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. PR 본문 끝 줄: `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.

## Review Focus

1. **CRLF로 체크아웃된 `lesson.json`**: Windows에서 만든 해시와 Linux CI의 해시가 같아야 한다 → Task 4 `test_hash_ignores_crlf`.
2. **GitHub cron이 늦게 돈 감시 작업**: 19:50 실행이 늦어도 방금 회차(`pm`)를 본다 → Task 1 `test_slot_override`, Task 7 감시 워크플로의 `--slot`.
3. **브랜치가 워크플로나 도구를 고친 경우**: 검사를 약하게 바꾼 브랜치가 merge되면 안 된다 → Task 3 `test_rejects_workflow_change`·`test_rejects_tools_change`, Task 7 `test_merge_runs_from_main_tools`.
4. **같은 주의 두 번째 PR**: 주제 파일이 main과 같으면 통과, 다르면 실패 → Task 3 `test_topics_identical_to_main_ok`·`test_topics_differs_from_main_fails`.
5. **Notion 경로 레슨이 섞인 목록**: `schedule:`이 아닌 레슨(`unknown-unicast-flooding`)도 목록에 나오고 정렬이 깨지지 않는다 → Task 5 `test_non_daily_lesson_listed`.

---

## 파일 구조

| 파일 | 책임 | 태스크 |
|---|---|---|
| `data/curriculum.json` (새) | 33주 날짜·주제·track·generate | 1 |
| `tools/daily_slot.py` (새) | 시각 → 회차, 회차 존재 확인 | 1 |
| `tests/test_daily_slot.py` (새) | | 1 |
| `tools/check_lesson.py` (고침) | `request`에 `schedule:` 형식 허용 | 2 |
| `tools/daily_scope.py` (새) | 일일 브랜치의 바뀐 파일 범위 검사 | 3 |
| `tests/test_daily_scope.py` (새) | | 3 |
| `tools/claim_review.py` (새) | `review.json` 확인, 레슨 해시, PR 본문 | 4 |
| `.claude/skills/daily-lesson/claim-review-prompt.md` (새) | 주장 검토 하위 에이전트 고정 프롬프트 | 4 |
| `tests/test_claim_review.py` (새) | | 4 |
| `tools/build_lesson_index.py` (새) | `lessons/index.json` 만들기 | 5 |
| `lessons/index.html` (새) | 레슨 목록 화면 | 5 |
| `tests/test_build_lesson_index.py`, `tests/e2e/test_lesson_index.py` (새) | | 5 |
| `index.html` (고침) | "오늘의 레슨" 링크 | 5 |
| Codex 관련 파일 (지움), `new-lesson`·`record-lesson` 스킬 (고침) | Codex 제거 | 6 |
| `.github/workflows/*.yml`, `tests/test_workflows.py` (새) | 검사·merge·배포·감시 | 7 |
| `.claude/skills/daily-lesson/SKILL.md` (새) | 클라우드 에이전트 절차 | 8 |
| `AGENTS.md` (고침) | 규칙 갱신 | 9 |

태스크 순서: 1–5는 서로 독립. 6은 4 뒤. 7은 1, 3, 4, 5, 6 뒤. 8은 1, 4 뒤. 9는 7, 8 뒤. 10은 마지막(구현 PR merge 전후).

---

### Task 1: 커리큘럼 데이터와 회차 계산

**Files:**
- Create: `data/curriculum.json`, `tools/daily_slot.py`, `tests/test_daily_slot.py`

**Interfaces:**
- Produces:
  - `KST: datetime.timezone` (= `timezone(timedelta(hours=9))`)
  - `load_curriculum(path: Path = Path("data/curriculum.json")) -> dict`
  - `@dataclass(frozen=True) Slot: week: str ("W02"), day: str ("d01"), slot: str ("am"|"pm"), slot_id: str ("w02-d01-am"), date: str ("2026-12-07"), topic: str, track: str`
  - `resolve_slot(now: datetime, curriculum: dict, slot: str | None = None) -> Slot | None` — `now`에 tzinfo가 없으면 `ValueError`. 날짜 범위 밖이거나 `generate: false`면 `None`. `slot`을 주면 시각 대신 그 값을 쓴다.
  - `slot_exists(slot_id: str, lessons_dir: Path, remote_branches: list[str]) -> bool` — `lessons_dir`에 `<slot_id>-*` 폴더가 있거나, `remote_branches`(`refs/heads/...` 또는 짧은 이름)에 `feat/lesson-<slot_id>-*`가 있으면 True.
  - CLI: `python tools/daily_slot.py [--at ISO8601] [--slot am|pm] [--exists]` → 회차를 JSON(`dataclasses.asdict`) 한 줄로, 생성 안 하면 `null`. `--exists`면 `{"slot": {...}, "exists": bool}`; 원격 브랜치는 `git ls-remote --heads origin`으로 읽고 레슨 폴더는 `lessons/`를 본다. `--at`이 없으면 지금 시각.

- [ ] **Step 1: `data/curriculum.json` 만들기**

  형식 `{"timezone": "Asia/Seoul", "weeks": [{"week", "start", "end", "track", "topic", "generate"}]}`, 33줄. 날짜는 아래 표, 주제 문자열은 위키 사본(`C:\Users\Riosoft\Documents\Obsidian Vault\내 맥락\wiki`, 읽기만)의 Master Curriculum과 대조해서 그대로 옮긴다. 개인·기관 정보는 옮기지 않는다. track: W17–W20은 `"certification"`, FINAL은 `"final"`, 나머지는 `"network"`. 스펙 6.2 예시의 W17 주제 문자열은 예시일 뿐이고 위키가 원본이다.

  | week | start | end | week | start | end |
  |---|---|---|---|---|---|
  | W01 | 2026-11-30 | 2026-12-06 | W18 | 2027-03-29 | 2027-04-04 |
  | W02 | 2026-12-07 | 2026-12-13 | W19 | 2027-04-05 | 2027-04-11 |
  | W03 | 2026-12-14 | 2026-12-20 | W20 | 2027-04-12 | 2027-04-18 |
  | W04 | 2026-12-21 | 2026-12-27 | W21 | 2027-04-19 | 2027-04-25 |
  | W05 | 2026-12-28 | 2026-12-31 | W22 | 2027-04-26 | 2027-05-02 |
  | W06 | 2027-01-01 | 2027-01-10 | W23 | 2027-05-03 | 2027-05-09 |
  | W07 | 2027-01-11 | 2027-01-17 | W24 | 2027-05-10 | 2027-05-16 |
  | W08 | 2027-01-18 | 2027-01-24 | W25 | 2027-05-17 | 2027-05-23 |
  | W09 | 2027-01-25 | 2027-01-31 | W26 | 2027-05-24 | 2027-05-30 |
  | W10 | 2027-02-01 | 2027-02-07 | W27 | 2027-05-31 | 2027-06-06 |
  | W11 | 2027-02-08 | 2027-02-14 | W28 | 2027-06-07 | 2027-06-13 |
  | W12 | 2027-02-15 | 2027-02-21 | W29 | 2027-06-14 | 2027-06-20 |
  | W13 | 2027-02-22 | 2027-02-28 | W30 | 2027-06-21 | 2027-06-27 |
  | W14 | 2027-03-01 | 2027-03-07 | W31 | 2027-06-28 | 2027-07-04 |
  | W15 | 2027-03-08 | 2027-03-14 | W32 | 2027-07-05 | 2027-07-11 |
  | W16 | 2027-03-15 | 2027-03-21 | FINAL | 2027-07-12 | 2027-07-15 |
  | W17 | 2027-03-22 | 2027-03-28 | | | |

- [ ] **Step 2: 실패하는 테스트 쓰기** (`tests/test_daily_slot.py`, 실제 `data/curriculum.json`을 읽는다)

```python
def test_utc_2250_is_next_kst_day_am():
    s = resolve_slot(datetime(2026, 12, 6, 22, 50, tzinfo=timezone.utc), CUR)
    assert (s.slot_id, s.date, s.week) == ("w02-d01-am", "2026-12-07", "W02")

def test_utc_0850_is_pm():
    s = resolve_slot(datetime(2026, 12, 7, 8, 50, tzinfo=timezone.utc), CUR)
    assert s.slot_id == "w02-d01-pm"

def test_kst_noon_is_pm():
    assert resolve_slot(datetime(2026, 12, 7, 12, 0, tzinfo=KST), CUR).slot == "pm"

def test_kst_1159_is_am():
    assert resolve_slot(datetime(2026, 12, 7, 11, 59, tzinfo=KST), CUR).slot == "am"

def test_generate_false_week_returns_none():
    assert resolve_slot(datetime(2026, 12, 1, 7, 50, tzinfo=KST), CUR) is None   # W01
    assert resolve_slot(datetime(2027, 3, 23, 7, 50, tzinfo=KST), CUR) is None   # W17

def test_short_and_long_weeks():
    assert resolve_slot(datetime(2026, 12, 31, 7, 50, tzinfo=KST), CUR).slot_id == "w05-d04-am"
    assert resolve_slot(datetime(2027, 1, 10, 17, 50, tzinfo=KST), CUR).slot_id == "w06-d10-pm"

def test_outside_range_returns_none():
    assert resolve_slot(datetime(2027, 7, 20, 7, 50, tzinfo=KST), CUR) is None

def test_curriculum_has_33_contiguous_weeks():
    weeks = CUR["weeks"]
    assert len(weeks) == 33
    for prev, cur in zip(weeks, weeks[1:]):
        assert date.fromisoformat(cur["start"]) == date.fromisoformat(prev["end"]) + timedelta(days=1)

def test_generate_false_set():
    assert {w["week"] for w in CUR["weeks"] if not w["generate"]} == {"W01", "W17", "W18", "W19", "W20", "FINAL"}

def test_naive_datetime_raises():
    with pytest.raises(ValueError):
        resolve_slot(datetime(2026, 12, 7, 7, 50), CUR)

def test_slot_override():
    # 감시 작업이 늦게 돌아 KST 자정 전 23:40이 돼도 pm 회차를 본다
    s = resolve_slot(datetime(2026, 12, 7, 23, 40, tzinfo=KST), CUR, slot="pm")
    assert s.slot_id == "w02-d01-pm"

def test_slot_exists_by_folder_and_branch(tmp_path):
    (tmp_path / "w02-d01-am-ethernet-frame").mkdir()
    assert slot_exists("w02-d01-am", tmp_path, [])
    assert slot_exists("w02-d01-pm", tmp_path, ["refs/heads/feat/lesson-w02-d01-pm-capture"])
    assert not slot_exists("w02-d02-am", tmp_path, ["refs/heads/feat/lesson-w02-d01-pm-capture"])
```

- [ ] **Step 3: 실패 확인** — `python -m pytest tests/test_daily_slot.py -q` → `ModuleNotFoundError: tools.daily_slot`.
- [ ] **Step 4: `tools/daily_slot.py` 구현** (위 Interfaces 그대로). 일차 = `(오늘 KST 날짜 − start).days + 1`, 두 자리로 `dNN`.
- [ ] **Step 5: 통과 확인** — `python -m pytest tests/test_daily_slot.py -q` → all passed. `python tools/daily_slot.py --at 2026-12-07T07:50:00+09:00` → `"slot_id": "w02-d01-am"`가 든 JSON.
- [ ] **Step 6: 커밋** — `git add data/curriculum.json tools/daily_slot.py tests/test_daily_slot.py` → `feat: curriculum data and daily slot resolver`.

---

### Task 2: `request`에 예약 형식 허용

**Files:**
- Modify: `tools/check_lesson.py:46` 근처(`REQUEST_PREFIXES` 옆), `tools/check_lesson.py:101-103`(`validate_lesson`의 request 검사)
- Test: `tests/test_check_lesson.py`

**Interfaces:**
- Produces: `SCHEDULE_REQUEST_RE = re.compile(r"^schedule:w\d{2}-d\d{2}-(am|pm)$")`. `validate_lesson`은 `request`가 `REQUEST_PREFIXES`로 시작하거나 이 정규식에 맞으면 통과. 오류 문구: `"request must start with https://www.notion.so/ or https://notion.so/, or be schedule:wNN-dNN-am|pm"`.

- [ ] **Step 1: 실패하는 테스트** — 기존 테스트 파일의 유효 레슨 픽스처를 복사해 `request`만 바꾼다.

```python
def test_schedule_request_accepted():
    assert validate_lesson(lesson_with(request="schedule:w02-d01-am")) == []

@pytest.mark.parametrize("bad", ["schedule:w2-d1-am", "schedule:w02-d01-noon", "schedule:w02-d01-am-x"])
def test_bad_schedule_request_rejected(bad):
    assert any("request" in e for e in validate_lesson(lesson_with(request=bad)))
```

- [ ] **Step 2: 실패 확인** — `python -m pytest tests/test_check_lesson.py -q -k schedule` → `test_schedule_request_accepted` FAIL.
- [ ] **Step 3: 구현** (Interfaces 그대로).
- [ ] **Step 4: 통과 확인** — `python -m pytest tests/test_check_lesson.py -q` → all passed(기존 테스트 포함).
- [ ] **Step 5: 커밋** — `feat: accept schedule: request in lesson.json`.

---

### Task 3: 일일 브랜치 범위 검사 `daily_scope`

**Files:**
- Create: `tools/daily_scope.py`, `tests/test_daily_scope.py`

**Interfaces:**
- Produces:
  - `BRANCH_RE = re.compile(r"^feat/lesson-(w(\d{2})-d\d{2}-(am|pm)-[a-z0-9]+(-[a-z0-9]+)*)$")`
  - `@dataclass(frozen=True) Change: path: str, status: str ("A"|"M"|"D"|"R"…, git 첫 글자), head: bytes | None, main: bytes | None` — `head`는 브랜치의 내용, `main`은 base의 내용(없으면 None).
  - `check_scope(branch: str, changes: list[Change]) -> list[str]` — 오류 목록, 빈 목록이면 통과. 규칙:
    - 브랜치가 `BRANCH_RE`에 안 맞으면 오류 하나.
    - `lessons/<slug>/...`(slug = 브랜치에서 뽑은 값)는 상태와 상관없이 허용.
    - `data/daily-topics/wNN.json`(NN = slug의 주차)은 status `A`이고 (`main is None` 또는 `main == head`)일 때만 허용.
    - 그 밖의 경로(삭제·이름 바꾸기 포함)는 경로마다 오류. 이름 바꾸기는 옛 경로와 새 경로를 둘 다 검사한다.
    - 바뀐 파일이 하나도 없으면 오류.
  - CLI: `python tools/daily_scope.py --branch <name> --base origin/main [--repo <dir>]` — `git diff --name-status -M <base>...HEAD`로 목록을 읽고, 내용은 `git show HEAD:<path>`·`git show <base>:<path>`로 읽는다. 오류가 있으면 줄마다 출력하고 exit 1, 없으면 `ok` + exit 0. `--repo`는 git을 돌릴 폴더(기본 `.`). 브랜치의 코드를 import하거나 실행하지 않는다.

- [ ] **Step 1: 실패하는 테스트**

```python
B = "feat/lesson-w02-d01-am-ethernet-frame"
T = b'{"week": "W02"}'

def test_lesson_folder_only_ok():
    assert check_scope(B, [Change("lessons/w02-d01-am-ethernet-frame/index.html", "A", b"x", None)]) == []

def test_new_topics_file_ok():
    assert check_scope(B, [Change("data/daily-topics/w02.json", "A", T, None)]) == []

def test_topics_identical_to_main_ok():
    assert check_scope(B, [Change("data/daily-topics/w02.json", "A", T, T)]) == []

def test_topics_differs_from_main_fails():
    assert check_scope(B, [Change("data/daily-topics/w02.json", "A", T, b"{}")])

def test_modifying_existing_topics_fails():
    assert check_scope(B, [Change("data/daily-topics/w02.json", "M", T, b"{}")])

def test_other_week_topics_fails():
    assert check_scope(B, [Change("data/daily-topics/w03.json", "A", T, None)])

def test_rejects_workflow_change():
    assert check_scope(B, [Change(".github/workflows/verify.yml", "M", b"x", b"y")])

def test_rejects_tools_change():
    assert check_scope(B, [Change("tools/claim_review.py", "M", b"x", b"y")])

def test_rejects_other_lesson_folder():
    assert check_scope(B, [Change("lessons/w02-d01-pm-capture/index.html", "A", b"x", None)])

def test_rejects_delete_outside_scope():
    assert check_scope(B, [Change("js/study-ui.js", "D", None, b"x")])

def test_rejects_bad_branch_name():
    assert check_scope("feat/lesson-unknown-unicast-flooding", [Change("lessons/unknown-unicast-flooding/a", "A", b"x", None)])

def test_rejects_empty_change_list():
    assert check_scope(B, [])

def test_cli_on_temp_repo(tmp_path):
    # git init → main 커밋 → B 브랜치에서 lessons/<slug>/index.html 커밋 → CLI exit 0
    # 같은 브랜치에서 tools/x.py 추가 커밋 → CLI exit 1, 출력에 "tools/x.py"
```

- [ ] **Step 2: 실패 확인** — `python -m pytest tests/test_daily_scope.py -q` → ModuleNotFoundError.
- [ ] **Step 3: 구현** (Interfaces 그대로).
- [ ] **Step 4: 통과 확인** — `python -m pytest tests/test_daily_scope.py -q` → all passed.
- [ ] **Step 5: 커밋** — `feat: daily lesson branch scope check`.

---

### Task 4: 주장 검토 결과 확인 `claim_review`와 검토 프롬프트

**Files:**
- Create: `tools/claim_review.py`, `tests/test_claim_review.py`, `.claude/skills/daily-lesson/claim-review-prompt.md`

**Interfaces:**
- `review.json` 형식(스펙 6.4):
  ```json
  {"slug": "w02-d01-am-ethernet-frame", "lesson_hash": "<sha256 hex>",
   "reviewed_at": "2026-12-07T07:58:00+09:00",
   "browser_checks": "ran" ,
   "claims": [{"id": "c1", "verdict": "PASS", "evidence": "<출처 문장 그대로>", "reason": "<한 줄>"}]}
  ```
  `browser_checks`는 `"ran"` 또는 `"클라우드에서 브라우저 검사 못 함"`.
- Produces:
  - `lesson_hash(lesson_dir: Path) -> str` — `lesson.json` 바이트에서 `\r\n`을 `\n`으로 바꾼 뒤 sha256 hex. `review.json`과 다른 파일은 해시에 넣지 않는다(검토 대상은 `lesson.json`의 주장이다).
  - `check(lesson_dir: Path) -> list[str]` — 오류 목록. 검사: `review.json` 있음, JSON 파싱됨, `slug`가 폴더 이름과 같음, `lesson_hash`가 지금 해시와 같음, `reviewed_at`이 시간대 있는 ISO 8601, 주장 id 집합이 `lesson.json`과 같음, 모든 `verdict == "PASS"`, 모든 `evidence`가 비어 있지 않음.
  - `render_pr_body(lesson_dir: Path) -> str` — 마크다운: 회차 id(`request`에서), 주장·출처 표(`id | 주장 | 출처`), 검토 표(`id | 판정 | 근거 문장`), `browser_checks` 줄, 마지막 줄 `🤖 Generated with [Claude Code](https://claude.com/claude-code)`. `review.json`이 없으면 검토 표 대신 "review.json 없음".
  - CLI: `python tools/claim_review.py hash|check|pr-body <lesson_dir>`. `check`는 오류마다 한 줄 + exit 1, 없으면 `ok`.

- [ ] **Step 1: 실패하는 테스트** (`tmp_path`에 lesson.json + review.json을 쓰는 픽스처 `make_lesson(tmp_path, verdicts=("PASS","PASS","PASS"), crlf=False)`)

```python
def test_all_pass_ok(tmp_path): assert check(make_lesson(tmp_path)) == []
def test_missing_review(tmp_path): ...            # review.json 지움 → 오류에 "review.json"
def test_bad_json(tmp_path): ...                  # "{" → 오류
def test_hash_mismatch_after_claim_edit(tmp_path): ...  # 검토 뒤 lesson.json의 claims[0].text 바꿈 → 오류에 "lesson_hash"
def test_hash_ignores_crlf(tmp_path):
    a = make_lesson(tmp_path / "a"); b = make_lesson(tmp_path / "b", crlf=True)
    assert lesson_hash(a) == lesson_hash(b)
def test_unsure_fails(tmp_path): assert check(make_lesson(tmp_path, verdicts=("PASS","UNSURE","PASS")))
def test_fail_fails(tmp_path): assert check(make_lesson(tmp_path, verdicts=("FAIL","PASS","PASS")))
def test_claim_id_mismatch(tmp_path): ...         # review.json에 c3 빠짐 → 오류
def test_empty_evidence(tmp_path): ...            # evidence "" → 오류
def test_naive_reviewed_at(tmp_path): ...         # "2026-12-07T07:58:00" → 오류
def test_pr_body_ends_with_attribution(tmp_path):
    body = render_pr_body(make_lesson(tmp_path))
    assert "| c1 |" in body and body.rstrip().endswith("🤖 Generated with [Claude Code](https://claude.com/claude-code)")
```

- [ ] **Step 2: 실패 확인** — `python -m pytest tests/test_claim_review.py -q` → ModuleNotFoundError.
- [ ] **Step 3: `tools/claim_review.py` 구현** (Interfaces 그대로).
- [ ] **Step 4: 통과 확인** — `python -m pytest tests/test_claim_review.py -q` → all passed.
- [ ] **Step 5: 검토 프롬프트 쓰기** — `.claude/skills/daily-lesson/claim-review-prompt.md`. 내용은 `tools/prompts/verify-claims.md`(Task 6에서 지움)의 판정 기준을 그대로 가져오고, 입력과 출력만 바꾼다:
  - 입력: `build/sources/<slug>/claims.json`과 `build/sources/<slug>/<cid>.txt`의 경로뿐. 레슨을 만든 대화 맥락은 주지 않는다.
  - 출력: 주장마다 `{"id", "verdict": "PASS"|"FAIL"|"UNSURE", "evidence": 출처 본문에서 그대로 옮긴 문장, "reason": 한 줄}`의 JSON 배열만.
  - 출처 본문이 주장을 직접 받쳐 주지 않으면 `FAIL`, 판단할 수 없으면 `UNSURE`. 배경 지식으로 채우지 않는다.
  - 이 파일은 `daily-lesson`과 `new-lesson`이 같이 쓴다. 통과시키려고 고치지 않는다는 한 줄을 맨 위에 둔다.
- [ ] **Step 6: 커밋** — `feat: claim review check and shared review prompt`.

---

### Task 5: 레슨 목록과 "오늘의 레슨" 진입점

**Files:**
- Create: `tools/build_lesson_index.py`, `lessons/index.html`, `tests/test_build_lesson_index.py`, `tests/e2e/test_lesson_index.py`
- Modify: `.gitignore`(`lessons/index.json` 추가), `index.html:50-52`(topbar의 `#week-link` 옆), `index.html`의 `academy.css?v=9`(CSS를 고칠 때만 `v=10`)

**Interfaces:**
- Produces:
  - `build_index(lessons_dir: Path, topics_dir: Path, now: datetime) -> dict` → `{"generated_at": ISO+09:00, "lessons": [{"slug", "title", "href": "<slug>/", "slot_id": str|"", "week": str|"", "date": "YYYY-MM-DD"|"", "slot": "am"|"pm"|""}]}`.
    - `request`가 `schedule:<slot_id>`면 `slot_id`, `week`(`W` + 두 자리), `slot`을 거기서 뽑고, `date`는 `topics_dir/wNN.json`의 해당 `days[].date`에서 찾는다(파일이 없으면 `timeline.requested`의 KST 날짜).
    - 그 밖의 레슨은 `slot_id`·`week`·`slot`을 `""`로, `date`는 `timeline.requested`의 KST 날짜(없으면 `""`).
    - `lesson.json`이 없거나 깨진 폴더는 건너뛴다.
    - 정렬: `date` 내림차순, 같은 날은 `pm`이 `am`보다 앞, 날짜가 `""`인 레슨은 맨 뒤(slug 오름차순).
  - CLI: `python tools/build_lesson_index.py [--lessons lessons] [--topics data/daily-topics] [--out lessons/index.json]`.
  - `lessons/index.html`: `index.json`을 `fetch`해 그린다. 오늘(KST, `Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Seoul'})`) 레슨은 위의 "오늘" 영역에 큰 카드로(오전·오후), 나머지는 날짜 역순 목록. 레슨이 없으면 "아직 레슨이 없습니다". `index.json`을 못 읽으면 같은 빈 상태를 보여 주고 `console.error`는 쓰지 않는다. CSS는 파일 안에 둔다. Academy 색: 글자 `#152838`, 배경 `#f2f6f8`, 링크 `#125375`, 상단 `#102d41`(글자 `#e8f6fc`), 테두리 `#50b5aa`, 브랜드 `#94ded4`, 보조 글자 `#316575`. 루트로 돌아가는 링크(`../`) 하나.
  - 루트 `index.html`: `<a id="daily-link" href="lessons/">오늘의 레슨</a>`를 `#week-link` 옆에 둔다. 기존 클래스를 재사용해 CSS를 바꾸지 않는 쪽을 먼저 택한다.

- [ ] **Step 1: 실패하는 단위 테스트** (`tmp_path`에 레슨 폴더와 주제 파일을 만드는 픽스처)

```python
def test_sorted_newest_first_pm_before_am(tmp_path):
    # w02-d01-am, w02-d01-pm, w02-d02-am → 순서 [w02-d02-am, w02-d01-pm, w02-d01-am]
def test_date_from_topics_file(tmp_path):
    # topics w02.json d02.date == "2026-12-08" → 항목 date "2026-12-08"
def test_non_daily_lesson_listed(tmp_path):
    # request "https://www.notion.so/x", timeline.requested "2026-12-06T21:00:00+09:00"
    # → slot_id "", date "2026-12-06", 목록에 있음, 정렬 깨지지 않음
def test_missing_or_broken_lesson_json_skipped(tmp_path): ...
def test_href_is_slug_folder(tmp_path): assert idx["lessons"][0]["href"] == "w02-d01-am-ethernet-frame/"
```

- [ ] **Step 2: 실패 확인** — `python -m pytest tests/test_build_lesson_index.py -q` → ModuleNotFoundError.
- [ ] **Step 3: `tools/build_lesson_index.py` 구현**, `.gitignore`에 `lessons/index.json` 추가.
- [ ] **Step 4: 통과 확인** — `python -m pytest tests/test_build_lesson_index.py -q` → all passed.
- [ ] **Step 5: e2e 테스트 쓰기** (`tests/e2e/test_lesson_index.py`)
  - 로컬 모드: `tmp_path`에 `lessons/index.html`을 복사하고 `build_index`로 만든 `index.json`(레슨 2개)을 쓴 뒤 `http.server`로 띄운다. 375×812에서 `document.documentElement.scrollWidth <= 375`, 콘솔 오류 0개, 링크 2개.
  - 빈 목록 모드: `index.json`이 `{"lessons": []}`이면 "아직 레슨이 없습니다"가 보인다.
  - `LESSON_BASE_URL`이 있으면 `<base>/lessons/`를 열어 같은 가로 스크롤·콘솔 오류 검사만 한다. 기존 `tests/e2e/conftest.py`의 `LESSON_BASE_URL` 처리와 Playwright 픽스처를 재사용한다.
- [ ] **Step 6: `lessons/index.html` 만들고 루트 링크 넣기.**
- [ ] **Step 7: 확인** — `python -m pytest tests/test_build_lesson_index.py tests/e2e/test_lesson_index.py -q` → passed. `python -m pytest tests -q` → 기존 테스트 포함 passed(`lessons/index.html`은 `_lesson_slugs()`가 하위 폴더만 보므로 레슨 e2e에 잡히지 않는다). `node scripts/check-study-ui.mjs` → passed.
- [ ] **Step 8: 커밋** — `feat: lesson list page and daily link`.

---

### Task 6: Codex 판정 제거

**Files:**
- Delete: `tools/codex_verdict.py`, `tests/test_codex_verdict.py`, `tools/prompts/`(두 파일)
- Modify: `.github/workflows/verify.yml`(`codex-verdict` 잡 삭제), `.claude/skills/new-lesson/SKILL.md`(3, 17, 38-40, 46, 48, 50, 57행), `.claude/skills/record-lesson/SKILL.md`(18, 30-31행), `docs/superpowers/specs/2026-12-06-learning-pipeline-design.md`(메모 한 줄)
- PR 24: `verdicts/unknown-unicast-flooding.json` 삭제, 본문 수정

**Interfaces:**
- Consumes: Task 4의 `tools/claim_review.py check|hash`와 `.claude/skills/daily-lesson/claim-review-prompt.md`.

- [ ] **Step 1: 지우기** — 위 파일과 `verify.yml`의 `codex-verdict` 잡. `grep -rn "codex_verdict\|codex-verdict\|verdicts/" --include=*.py --include=*.yml --include=*.md . | grep -v docs/superpowers` → 남은 것이 Step 2·3에서 고칠 스킬 줄뿐이어야 한다.
- [ ] **Step 2: `new-lesson` 스킬 고치기**
  - description(3행): "Codex 판정" → "Claude 주장 검토".
  - 멈춤 조건(17행): "`claim_review.py check`가 근거 문장과 출처를 고쳐도 통과하지 않는다. 판정 기준이나 `claim-review-prompt.md`를 바꿔서 통과시키지 않는다. UNSURE도 실패다."
  - 5단계(38-40행): `python tools/check_lesson.py lessons/<slug> --fetch-to build/sources` 뒤, 새 하위 에이전트에 `.claude/skills/daily-lesson/claim-review-prompt.md`와 `build/sources/<slug>/`만 주고 결과를 `lessons/<slug>/review.json`(Task 4 형식, `lesson_hash`는 `python tools/claim_review.py hash lessons/<slug>`)에 쓴다. `python tools/claim_review.py check lessons/<slug>`가 `ok`일 때까지 근거와 출처를 고친다. `lesson.json`을 고치면 검토를 다시 한다.
  - 6단계(46, 48행): 커밋 대상은 `lessons/<slug>/`(review.json 포함)만. `pr_opened`를 적은 뒤에는 검토를 다시 하고 `review.json`을 다시 커밋한다.
  - 7단계 본문(50행 근처): "Codex 판정 결과" → "Claude 주장 검토 결과(`review.json`)".
  - 끝 보고(57행): CI 검사 목록을 `scan`, `lesson-check`, `e2e-mobile`, `regression`, `mobile-smoke`로.
- [ ] **Step 3: `record-lesson` 스킬 고치기**
  - 18행: "`verified`는 `statusCheckRollup`에서 `scan`, `lesson-check`, `e2e-mobile`, `regression`, `mobile-smoke`가 모두 성공한 뒤 가장 늦은 `completedAt`이다."
  - 6단계(30행) 삭제, 뒤 단계 번호를 당긴다. 대신 "timeline을 바꿨으므로 `review.json`의 해시가 맞지 않게 된다"는 점을 처리한다: `lesson.json`을 고친 뒤 주장 검토를 다시 해서 `review.json`을 새로 쓴다(Task 4 프롬프트).
  - 7단계(31행) 커밋 목록에서 `verdicts/<slug>.json` → `lessons/<slug>/review.json`.
- [ ] **Step 4: 앞선 설계 문서에 메모** — 맨 위 상태 줄 아래에 `> 2026-12-06 변경: Codex 판정 제외. docs/superpowers/specs/2026-12-06-daily-lesson-pipeline-design.md 6.5 참고.` 한 줄만. 본문은 고치지 않는다.
- [ ] **Step 5: PR 24 정리**
  - `gh pr view 24 --json state,headRefName` 확인.
  - MERGED면: 이 브랜치에서 `git rm verdicts/unknown-unicast-flooding.json`(main을 이 브랜치에 merge·rebase한 뒤). 그리고 `lessons/unknown-unicast-flooding/review.json`을 Task 4 형식으로 만든다(새 하위 에이전트 검토, `claim_review.py check` ok).
  - OPEN이면: 별도 worktree에서 `feat/lesson-unknown-unicast-flooding`을 체크아웃해 같은 두 가지(verdicts 삭제, review.json 추가)를 커밋·push하고, `build/pr-lesson-unknown-unicast-flooding.md`의 5행(verdicts 언급), 46행(codex check 줄), 52-54행("## Codex 판정" 절 → "## Claude 주장 검토" 절, 판정 표)을 고친 뒤 `gh pr edit 24 --body-file build/pr-lesson-unknown-unicast-flooding.md`. PR 24는 merge하지 않는다.
  - PR 24도 `new-lesson` SKILL.md 4단계를 고치므로, PR 24가 merge된 뒤 이 브랜치를 main에 rebase해 충돌을 정리한다.
- [ ] **Step 6: 확인** — `python -m pytest tests -q` → passed. `python tools/scan_sensitive.py .` → exit 0.
- [ ] **Step 7: 커밋** — `chore: remove Codex verdict, use Claude claim review`.

---

### Task 7: 워크플로(검사·merge·배포·감시)

**Files:**
- Modify: `.github/workflows/verify.yml`, `.github/workflows/learning-checks.yml`, `.github/workflows/deploy-smoke.yml`, `requirements-dev.txt`(`pyyaml>=6`)
- Create: `.github/workflows/daily-lesson.yml`, `.github/workflows/daily-merge.yml`, `.github/workflows/pages-deploy.yml`, `.github/workflows/pages.yml`, `.github/workflows/daily-watchdog.yml`, `tests/test_workflows.py`

**설계 결정 (스펙 6.7을 바꾼 부분):** 스펙은 `daily-lesson.yml` 하나가 검사·merge·배포를 한다고 적었다. 그런데 push로 시작한 워크플로는 **push된 브랜치의** 워크플로 파일로 돈다. 브랜치가 워크플로를 고치면 검사를 건너뛰고 merge할 수 있다. 그래서 둘로 나눈다. `daily-lesson.yml`은 읽기 권한으로 검사만 한다. merge·배포는 `daily-merge.yml`이 `workflow_run`으로 하고, 이 트리거는 항상 main의 워크플로 정의로 돈다. merge 쪽은 main의 도구로 범위·검토·scan을 다시 돌리고, 브랜치의 코드는 실행하지 않는다.

**Interfaces:**
- Consumes: `tools/daily_scope.py --branch --base --repo`, `tools/claim_review.py check|pr-body`, `tools/build_lesson_index.py --out`, `tools/daily_slot.py --at --slot --exists`, `tools/scan_sensitive.py --require-denylist`.
- Produces (워크플로와 잡 이름. 사용자가 ruleset 필수 검사로 고른다):
  - `verify.yml`: `on.push.branches: ["feat/**", "!feat/lesson-w*-d*-*"]`, `pull_request`, `workflow_call`. 잡 `scan`, `lesson-check`, `e2e-mobile`.
  - `learning-checks.yml`: 기존 트리거 + `workflow_call`. 잡 `regression`, `mobile-smoke`. 일일 브랜치 push에서 따로 돌지 않게 같은 제외 패턴.
  - `daily-lesson.yml` (name `Daily lesson`): `on.push.branches: ["feat/lesson-w*-d*-*"]`, `permissions: contents: read`, `concurrency: daily-lesson-${{ github.ref }}`. 잡:
    - `verify: uses: ./.github/workflows/verify.yml, secrets: inherit`
    - `learning: uses: ./.github/workflows/learning-checks.yml`
    - `daily-scope`: checkout `fetch-depth: 0` → `python tools/daily_scope.py --branch ${{ github.ref_name }} --base origin/main`
    - `claim-review`: `python tools/claim_review.py check lessons/<slug>` (slug = 브랜치에서 `feat/lesson-` 뺀 값)
  - `daily-merge.yml` (name `Daily merge`): `on.workflow_run: {workflows: ["Daily lesson"], types: [completed], branches: ["feat/lesson-w*-d*-*"]}`. `permissions: contents: write, pull-requests: write, issues: write`. `concurrency: daily-merge-${{ github.event.workflow_run.head_branch }}`. 잡 `merge`:
    1. main 체크아웃(도구용, 기본 경로) + `head_sha`를 `path: head`, `fetch-depth: 0`, `persist-credentials: false`로 체크아웃. `head`에서는 git 명령과 파일 읽기만 한다.
    2. main의 도구로 다시 확인: `python tools/daily_scope.py --repo head --branch <head_branch> --base origin/main`, `python tools/claim_review.py check head/lessons/<slug>`, `SENSITIVE_DENYLIST` 비밀값으로 `python tools/scan_sensitive.py head/lessons/<slug> --require-denylist` (+ 주제 파일이 있으면 그 파일).
    3. 라벨 준비: `gh label create daily-lesson --force`, `needs-review`, `daily-lesson-failed`도 같이.
    4. PR이 없으면 연다: `gh pr create --head <head_branch> --base main --title "lesson: <title> (daily)" --label daily-lesson --body-file <claim_review.py pr-body 결과>`. 이미 있으면 `gh pr edit --body-file`로 본문만 갱신.
    5. `workflow_run.conclusion == success` 이고 2단계도 성공이면: `gh pr view --json mergeable`이 `UNKNOWN`이면 10초 간격 최대 6번 다시 보고, `MERGEABLE`일 때 `gh pr merge <n> --squash --delete-branch --match-head-commit <head_sha>`. `CONFLICTING`이면 이슈(아래).
    6. 실패면 `gh run view <workflow_run.id> --json jobs`로 실패한 잡을 읽는다. 실패한 것이 `claim-review`(또는 2단계의 claim_review)뿐이면 `gh pr ready <n> --undo` + `gh pr edit <n> --add-label needs-review`. 그 밖이면 이슈 `daily lesson failed: <slot_id>`(라벨 `daily-lesson-failed`, 본문에 실패 잡 이름과 실행 링크만). 같은 제목의 열린 이슈가 있으면 새로 만들지 않는다.
    - 잡 출력 `merged: true|false`, `slug`.
    - 잡 `deploy`: `needs: merge`, `if: needs.merge.outputs.merged == 'true'`, `uses: ./.github/workflows/pages-deploy.yml`, 입력 `smoke_path: lessons/<slug>/`, `permissions: pages: write, id-token: write, contents: read, issues: write`, `secrets: inherit`.
  - `pages-deploy.yml` (재사용): `on.workflow_call.inputs.smoke_path` (string, 기본 `""`). `concurrency: {group: pages, cancel-in-progress: false}`. 잡 `build`: main 체크아웃 → `python tools/build_lesson_index.py --out lessons/index.json` → `actions/upload-pages-artifact`(path `.`). 잡 `deploy`: `environment: github-pages` → `actions/deploy-pages` → 출력 `page_url`. 잡 `smoke`: `page_url` + `smoke_path`가 HTTP 200인지 `curl -fsS`로 3번까지 재시도. 그다음 `uses: ./.github/workflows/deploy-smoke.yml`, 입력 `base_url: <page_url>`. smoke가 실패하면 이슈 `daily lesson deploy failed: <smoke_path>`(라벨 `daily-lesson-failed`, 중복 제목이면 안 만듦).
  - `pages.yml`: `on.push.branches: [main]`, `workflow_dispatch` → `uses: ./.github/workflows/pages-deploy.yml`. (`GITHUB_TOKEN` merge는 push 이벤트를 만들지 않으므로 daily merge와 두 번 배포되지 않는다.)
  - `deploy-smoke.yml`: `deployment_status` 트리거를 지우고 `workflow_call`(input `base_url`)과 `workflow_dispatch`(input `base_url`)로. 기존 `LESSON_BASE_URL` pytest e2e를 그대로 돌린다(Task 5의 목록 페이지 검사 포함).
  - `daily-watchdog.yml`: `on.schedule: [{cron: "50 0 * * *"}, {cron: "50 10 * * *"}]` + `workflow_dispatch`(input `slot`). `permissions: contents: read, issues: write`. `github.event.schedule == '50 0 * * *'`이면 `--slot am`, `'50 10 * * *'`이면 `--slot pm`. `python tools/daily_slot.py --slot <x> --exists`가 `null`이면 끝. `exists == false`면 이슈 `daily lesson missing: <slot_id>`(라벨 `daily-lesson-failed`, 중복 제목이면 안 만듦).

- [ ] **Step 1: 실패하는 구조 테스트** (`tests/test_workflows.py`, PyYAML로 읽는다. YAML의 `on` 키는 PyYAML이 `True`로 읽으므로 `wf.get("on", wf.get(True))`로 꺼낸다)

```python
def test_verify_has_no_codex_job(): assert "codex-verdict" not in load("verify.yml")["jobs"]
def test_verify_and_learning_are_reusable():
    for f in ("verify.yml", "learning-checks.yml"): assert "workflow_call" in on(load(f))
def test_daily_branches_excluded_from_verify_push():
    assert "!feat/lesson-w*-d*-*" in on(load("verify.yml"))["push"]["branches"]
def test_daily_lesson_is_read_only(): assert load("daily-lesson.yml")["permissions"] == {"contents": "read"}
def test_merge_runs_from_main_tools():
    wf = load("daily-merge.yml")
    assert on(wf)["workflow_run"]["workflows"] == ["Daily lesson"]
    text = raw("daily-merge.yml")
    assert "persist-credentials: false" in text and "--match-head-commit" in text
    assert "daily_scope.py --repo head" in text and "claim_review.py check head/" in text
def test_pages_deploy_serialized():
    assert load("pages-deploy.yml")["concurrency"] == {"group": "pages", "cancel-in-progress": False}
def test_deploy_smoke_is_callable():
    assert set(on(load("deploy-smoke.yml"))) == {"workflow_call", "workflow_dispatch"}
def test_watchdog_crons_map_to_slots():
    text = raw("daily-watchdog.yml")
    assert "50 0 * * *" in text and "50 10 * * *" in text and "--slot" in text
```

- [ ] **Step 2: 실패 확인** — `python -m pytest tests/test_workflows.py -q` → 실패(새 파일 없음).
- [ ] **Step 3: 워크플로 고치고 만들기** (Interfaces 그대로). `requirements-dev.txt`에 `pyyaml>=6`.
- [ ] **Step 4: 확인**
  - `python -m pytest tests -q` → passed.
  - `actionlint`가 있으면 `actionlint .github/workflows/*.yml` → 오류 없음. 없으면 그 사실을 PR 본문에 적는다(없는 검사를 했다고 쓰지 않는다).
  - 실제 Actions 실행은 구현 PR merge 뒤 Task 10에서 확인한다.
- [ ] **Step 5: 커밋** — `ci: daily lesson checks, workflow_run merge, Pages deploy, watchdog`.

---

### Task 8: `daily-lesson` 스킬

**Files:**
- Create: `.claude/skills/daily-lesson/SKILL.md`

**Interfaces:**
- Consumes: `tools/daily_slot.py --exists`, `tools/check_lesson.py --fetch-to`, `tools/claim_review.py hash|check`, `.claude/skills/daily-lesson/claim-review-prompt.md`, `tools/scan_sensitive.py --require-denylist`.

- [ ] **Step 1: 스킬 쓰기** — frontmatter `name: daily-lesson`, description: 예약 작업이 "오늘 레슨"을 만들 때 쓴다, Notion 요청 레슨에는 new-lesson을 쓴다. 본문은 `new-lesson`과 같은 구조(멈추는 조건 → 순서 → 끝나면 남길 것)로, 스펙 5·6.3·6.4·6.9를 따른다:
  - **멈추는 조건**: 생성 안 하는 주차(`null`) → 아무것도 남기지 않고 끝. 회차가 이미 있음(`exists: true`) → 끝. scan이 무언가 찾음 → push 없이 끝, 실행 기록에는 파일과 줄 번호만. 허용 도메인에서 출처를 못 찾음, 클라우드 검사를 고치지 못함 → push 없이 끝(감시 작업이 이슈를 연다). 자격 증명이 필요함 → 끝. PR·라벨·이슈를 만들지 않는다.
  - **1. 회차**: `git fetch origin` → `python tools/daily_slot.py --exists`. 회차는 실행 시작 시각으로 한 번 정하고 바꾸지 않는다. 시작 시각을 `+09:00` ISO로 적어 둔다(`timeline.requested`).
  - **2. 브랜치**: `git switch -c feat/lesson-<slug> origin/main`. slug는 `<slot_id>-<주제 영문 슬러그>`.
  - **3. 주제 파일**: `data/daily-topics/wNN.json`을 main → `git ls-remote --heads origin 'feat/lesson-wNN-*'`로 찾은 그 주 브랜치 순으로 찾는다. 브랜치에서 찾으면 그 파일을 바이트 그대로 가져온다(`git show origin/<branch>:data/daily-topics/wNN.json`). 어디에도 없으면 스펙 6.2 형식과 순서 규칙(기초 → 응용 → 장애 분석, 마지막 날 복습, 오전 개념 / 오후 응용·장애)으로 만든다. `plan/window1-competency-map` 브랜치는 참고로만 읽는다. 지난 항목은 다시 쓰지 않는다.
  - **4. 출처와 레슨**: AGENTS.md의 into·visualize 규칙 그대로. Academy 기준 구현 `lessons/unknown-unicast-flooding/index.html`을 복사해 5탭으로. `visualization.html`은 visualize 스킬로. 주장 출처는 RFC·IETF·IEEE. 확인 못 한 Cisco 명령에 "Cisco 명령 참조로 확인 안 함". 퀴즈 3개 이상(study-ui + `[data-quiz]` 대체 목록). `request: schedule:<slot_id>`. 예시 값은 Global Constraints의 문서용 값만.
  - **5. 클라우드 검사**: `python tools/scan_sensitive.py . --require-denylist`, `python tools/check_lesson.py lessons/<slug> --fetch-to build/sources`, `python -m pytest tests -q`, `node scripts/check-study-ui.mjs`와 `learning-checks.yml`의 나머지 node 검사. Playwright나 Chromium을 설치하지 못하면 e2e를 건너뛰고 `browser_checks`에 "클라우드에서 브라우저 검사 못 함"을 적는다.
  - **6. 주장 검토**: 새 하위 에이전트에 `claim-review-prompt.md`와 `build/sources/<slug>/` 경로만 준다. 결과로 `review.json`을 쓴다(`lesson_hash`는 `claim_review.py hash`). 전부 PASS가 아니면 주장·근거를 고치고 최대 2번 다시 검토한다. 그래도 아니면 그 상태로 push한다(Actions가 draft + `needs-review`로 둔다). 프롬프트를 고치지 않는다.
  - **7. 커밋과 push**: `lessons/<slug>/`와 (새로 만들었거나 가져왔으면) 주제 파일을 커밋 하나로, `lesson: add <slug> (daily)` + Co-Authored-By 줄. `python tools/claim_review.py check lessons/<slug>` 결과와 상관없이 scan이 0이면 `git push -u origin feat/lesson-<slug>`.
  - **끝나면 남길 것**: 실행 기록에 회차 id, slug, 검사 결과 요약, 검토 결과. denylist 값과 민감 값은 쓰지 않는다.
- [ ] **Step 2: 확인** — `python tools/scan_sensitive.py .claude/skills/daily-lesson` → exit 0. 로컬에서 스킬을 한 번 따라 해 본다: `python tools/daily_slot.py --at 2026-12-08T07:50:00+09:00 --exists`가 기대한 JSON을 내는지만 확인하고, 레슨 생성은 Task 10의 첫 실행에서 확인한다.
- [ ] **Step 3: 커밋** — `feat: daily-lesson skill for the scheduled cloud run`.

---

### Task 9: AGENTS.md 규칙 갱신

**Files:**
- Modify: `AGENTS.md:55-61`(Lesson pipeline 절의 민감 값·`request`·브랜치·역할 부분)

- [ ] **Step 1: 고치기** (스펙 6.8)
  - denylist 줄: "the `SENSITIVE_DENYLIST` secret in CI" 뒤에 "and the `SENSITIVE_DENYLIST` environment variable in the Claude cloud environment".
  - `lesson.json` 표의 `request` 줄: "starts with `https://www.notion.so/` or `https://notion.so/`, or is `schedule:wNN-dNN-am|pm` for a daily lesson".
  - 브랜치: "Infrastructure work goes on `feat/pipeline-*` or `feat/daily-lesson-pipeline`, each Notion lesson on `feat/lesson-<slug>`, each daily lesson on `feat/lesson-wNN-dNN-am|pm-<topic>`."
  - merge: "main에 직접 push 금지. 일일 레슨 브랜치(`feat/lesson-wNN-dNN-am|pm-*`)는 `daily-lesson.yml`의 검사가 모두 통과하면 `daily-merge.yml`이 merge한다. 그 밖의 PR은 사람이 merge한다."
  - Codex 문단 → "Claude claim review: a new subagent gets only the claims and the fetched source text (`.claude/skills/daily-lesson/claim-review-prompt.md`) and returns `PASS`, `FAIL` or `UNSURE` for each claim. The result is `lessons/<slug>/review.json` with the `lesson.json` hash. Every claim must be `PASS`; `UNSURE` counts as a failure. Do not change the prompt or the criteria to pass. CI (`claim-review`) checks that `review.json` exists, matches the current hash and is all `PASS`; it cannot judge the claims again."
- [ ] **Step 2: 확인** — `grep -n "Codex" AGENTS.md` → Lesson pipeline 절에 없음. `python tools/scan_sensitive.py AGENTS.md` → exit 0.
- [ ] **Step 3: 커밋** — `docs: AGENTS rules for daily lessons and claim review`.

---

### Task 10: 마무리 확인, 구현 PR, 사람 설정, 예약 작업

- [ ] **Step 1: 전체 확인** — `python tools/scan_sensitive.py .`, `python -m pytest tests -q`, `node scripts/check-study-ui.mjs` → 모두 통과. 결과를 그대로 기록한다.
- [ ] **Step 2: 구현 PR** — PR 24가 merge됐으면 `git rebase origin/main` 후 충돌 정리. `git push -u origin feat/daily-lesson-pipeline` → `gh pr create --draft --base main --title "Daily lesson pipeline (schedule → checks → auto-merge → Pages)"`. 본문: 스펙 링크, 태스크별 변경, 로컬 검사 결과, 스펙과 다르게 정한 것(`daily-merge.yml` 분리, 고정 +09:00 오프셋, `deploy-smoke.yml`의 `workflow_call` 전환), 사람이 할 일(아래). 사람이 merge한다.
- [ ] **Step 3: 사람이 할 일 안내** (Claude는 설정·비밀값·로그인을 하지 않는다)
  1. PR 24 확인 후 merge, 그다음 구현 PR 검토 후 merge.
  2. Settings → Pages → Source "GitHub Actions". `github-pages` 환경의 배포 브랜치 규칙이 있으면 main 허용.
  3. Settings → Actions → General → Workflow permissions "Read and write" + "Allow GitHub Actions to create and approve pull requests".
  4. (권장) main ruleset: 필수 상태 검사 `scan`, `lesson-check`, `e2e-mobile`, `regression`, `mobile-smoke`, `daily-scope`, `claim-review`. 관리자 우회 허용.
  5. Claude 클라우드 환경: 네트워크 허용 목록(스펙 6.1의 도메인), 환경 변수 `SENSITIVE_DENYLIST`, Claude GitHub 앱의 push 권한.
- [ ] **Step 4: 예약 작업 만들기** (구현 PR merge와 사람 설정 뒤) — `schedule` 스킬로 cron `50 8,22 * * *`, 프롬프트 "`.claude/skills/daily-lesson/SKILL.md`를 따라 오늘 레슨을 만든다." 한 cron에 두 시각을 받지 못하면 `50 22 * * *`, `50 8 * * *` 두 개. 바로 한 번 실행한다.
- [ ] **Step 5: 첫 실행 확인** — 브랜치 push → `Daily lesson` 성공 → `Daily merge`가 PR을 열고 merge → Pages 배포 → `/lessons/<slug>/`와 `/lessons/` 200. 하나라도 안 되면 실패 잡과 로그 위치를 사용자에게 알린다. `workflow_dispatch`로 감시 작업을 한 번 돌려 이슈가 생기지 않는지도 본다.
