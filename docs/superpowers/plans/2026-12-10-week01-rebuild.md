# Week 01 Rebuild (CCNA v2.0) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the 12 Week 01 network lessons as Academy 5-tab pages under `lessons/w01-*/`, each with a CCNA v2.0 label, PASSed claims and its own visualization, in one Draft PR from `feat/lesson-week01-rebuild`.

**Architecture:** Every page is a copy of `lessons/unknown-unicast-flooding/` (UUF) with new content: `index.html` (5 tabs, shared `../../css/study-ui.css` and `../../js/study-ui.js`), `lesson.json`, `visualization.html` (visualize skeleton) and `review.json` (fresh-subagent claim review). `data/daily-topics/w01.json` gives each page its day and date for `tools/build_lesson_index.py`. One new test file pins page identity, badge, date, review freshness and CDN hosts for all `w01-*` pages.

**Tech Stack:** static HTML/CSS/JS, Python 3 tools (`tools/*.py`), pytest + Playwright e2e (`tests/e2e`), Node checks (`scripts/*.mjs`).

**Spec:** `docs/superpowers/specs/2026-12-10-week01-rebuild-design.md` (approved 2026-12-10). §6 is the page table, §6.1 the v2.0 rules, §7 the per-session question, fault and sources, §8 the tab rules, §9 the claim review, §10 the PR body, §15 the fallbacks.

## Global Constraints

- Answer and write lesson prose in Korean. Explain the mechanism in plain Korean before naming a specification; expand each new abbreviation at first use (e.g. RFC = Request for Comments). No source URLs in prose: links go only in the collapsed official references block at the end.
- Read `.agents/skills/into/SKILL.md`, `formats/concept.md`, `outputs/quiz.md`, `outputs/shorts.md` and `.agents/skills/visualize/SKILL.md`, `references/skeleton.md` (plus the visualize references you use) before writing each page. If any cannot be loaded, stop and report. Record the files read.
- Read the source page before writing a claim. `evidence` is a sentence copied verbatim from the source, at least 20 characters. Sources: https only on cisco.com, rfc-editor.org, ietf.org, ieee.org. Wireshark sites are not sources.
- Addresses and names: IPv4 only from 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24; IPv6 only 2001:db8::/32; MAC only 0000.5e00.53xx; hosts only generic names (PC-A, SW1, R1, Server). Standard topology: PC-A 192.0.2.10/24 → SW1 → R1 (192.0.2.1 / 198.51.100.1) → Server 198.51.100.20/24. Environments are named only "환경 A" and "환경 B".
- Never write a section number with four or more parts (scan_sensitive reads it as IPv4). Write "RFC 1122 3.2.2절 Echo 항목", not the dotted form.
- Cisco IOS / IOS XE is the implementation vendor. Separate the protocol mechanism (IETF/IEEE) from the Cisco implementation. A command or default not confirmed on cisco.com gets the note "Cisco 명령 참조로 확인 안 함". Do not mix NX-OS or Junos syntax.
- Claim review: a fresh subagent gets only `.claude/skills/daily-lesson/claim-review-prompt.md` and the fetched files. Every claim must be `PASS`; `UNSURE` is a failure. Do not change the prompt or the criteria. Any edit to `lesson.json` or `index.html` after review means a new review.
- `timeline.requested` = authoring time, ISO 8601 with `+09:00`; `pr_opened`, `verified`, `merged`, `studied` = `""`.
- Do not change the Academy Week 01 view, `data/curriculum.json`, existing question IDs, scoring, storage keys or Notion payloads. Do not edit `lessons/unknown-unicast-flooding/`. Do not edit the Obsidian wiki or upstream skill originals.
- Visualization CDN: only Google Fonts and jsDelivr `html-to-image`. Public synthetic data only.
- Do not describe the old Academy Week 01 mastery content as into-verified.
- Commits: one per page, message `lesson: add <slug>`, ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No push until the final task, and only after the user says yes. Never push to main, never merge.

## Review Focus

1. A page keeps UUF's `SLUG` or `scope` → its mastery and quiz progress overwrite UUF's in LocalStorage. Pinned by `test_page_identity`.
2. `lesson.json` or `index.html` edited after the claim review → `review.json` hash is stale and the PR ships unreviewed claims. Pinned by `test_review_is_current`.
3. v2.0 badge missing, or present in the hero but not the concept tab, or with another page's label. Pinned by `test_v2_badge`.
4. `request` slot or date not matching `w01.json` → the lesson list shows the page on the wrong day. Pinned by `test_request_matches_topics`.
5. A page or visualization loads a script or stylesheet from a host other than the allowed CDN. Pinned by `test_cdn_hosts`.

375px sideways scroll and console errors are already covered by `tests/e2e/test_mobile.py`, which checks every folder in `LESSONS_DIR`.

---

## Page Procedure (part of every page task)

Each page task gives: slug, slot, date, title, badge label, sources to try, lab fault. Steps P1–P9 below are that task's steps.

- [ ] **P1: Read.** Read the into and visualize files in Global Constraints, the spec rows for this session (§6, §7), and UUF `index.html` / `visualization.html`. Fetch the candidate source pages and pick 2–4 claims with verbatim evidence (short pages: 1–3, see Task 6). If a source fails, follow spec §15: another allowed domain → drop the claim (keep at least 1) → stop the page and report.
- [ ] **P2: `lesson.json`.** Fields per AGENTS.md. `request` = `schedule:<slot>`. Quiz items (`q`, `answer`) mirror the page quiz.
- [ ] **P3: `index.html`.** Copy UUF `index.html`, then:
  - `var SLUG = '<slug>';` and `scope: 'lesson:<slug>'`; no `unknown-unicast-flooding` left anywhere.
  - Hero: `p.kicker` = `Week 01 · <day> <출근|퇴근>`, followed by `<span class="v2-badge" data-ccna-v2="<label>">CCNA v2.0 · <label></span>`; `h1#lesson-title` = title; definition paragraph; abbreviation note.
  - Concept tab (spec §4): definition first, the standard topology, field–value tables, What/Why/How/Condition/Failure, "헷갈리기 쉬운 것" table, Cisco IOS/IOS XE box, then a line `<p data-ccna-v2="<label>">이 내용이 받치는 v2.0 항목: …</p>` (for an exam item: "v2.0 출제 항목: …"), then the collapsed official references block.
  - Viz tab: keep UUF's `href="visualization.html"` link.
  - Quiz tab: 5–6 items (short pages: 3–4) in UUF's markup, a reason for each wrong option, at least one condition-transfer or scenario item.
  - Shorts tab: swipe cards hook → 요약 → 구조 → 예시 → 답·조건 → 복습, UUF's card markup, no timer.
  - Lab tab: sub-tabs 목표, 정상, 장애, 설정, 확인, 정리 built around this task's lab fault, Cisco IOS/IOS XE commands.
  - Style `.v2-badge` in the page's own `<style>` with existing CSS variables.
- [ ] **P4: `visualization.html`.** From the visualize skeleton with inline content and controls; the topology and the session's mechanism; theme toggle, print and PNG as in UUF.
- [ ] **P5: Local checks.** All exit 0:
  ```
  python tools/scan_sensitive.py lessons/<slug> --require-denylist
  python tools/check_lesson.py lessons/<slug> --fetch-to build/sources
  python -m pytest tests/test_week01_lessons.py -q -k "<slug> or topics or planned"
  ```
  `test_review_is_current[<slug>]` fails here until P6; every other test passes. Report scanner findings by file and line only.
- [ ] **P6: Claim review.** Dispatch a fresh general-purpose subagent with only the prompt file and `build/sources/<slug>/claims.json` + `<cid>.txt` paths. Write `lessons/<slug>/review.json`: `slug`, `lesson_hash` (= `python tools/claim_review.py hash lessons/<slug>`), `reviewed_at` (+09:00), `claims` (`id`, `verdict`, `evidence`, `reason` from the subagent), `browser_checks` (what P7 ran). Any non-PASS: fix evidence or source, rerun P5, review again.
- [ ] **P7: Full checks.** All exit 0:
  ```
  python tools/claim_review.py check lessons/<slug>
  python -m pytest tests -q
  node scripts/check-study-ui.mjs
  python tools/scan_sensitive.py . --require-denylist
  ```
- [ ] **P8: Index.** `python tools/build_lesson_index.py --out build/index.json` lists `<slug>` with this task's date.
- [ ] **P9: Commit.** `git add lessons/<slug>` (plus files the task names) and commit `lesson: add <slug>`. Report the into/visualize files read and the claim sources.

---

### Task 1: Topics file, Week 01 tests and the d01 am page

**Files:**
- Create: `data/daily-topics/w01.json`
- Create: `tests/test_week01_lessons.py`
- Create: `lessons/w01-d01-am-osi-tcpip-request/{index.html,lesson.json,visualization.html,review.json}`
- Modify: `docs/superpowers/specs/2026-12-10-week01-rebuild-design.md:5` (status → `승인됨 (2026-12-10)`)

**Interfaces:**
- Produces: `EXPECTED` in `tests/test_week01_lessons.py` (slug → (slot, date, label)), the `data-ccna-v2` attribute and `.v2-badge` class every later page uses, and `w01.json` slot ids `w01-dNN-am|pm`.

- [ ] **Step 1: Write `tests/test_week01_lessons.py`**

```python
EXPECTED = {  # slug: (slot, date, badge label)
    "w01-d01-am-osi-tcpip-request": ("w01-d01-am", "2026-11-30", "기초"),
    "w01-d01-pm-first-hop": ("w01-d01-pm", "2026-11-30", "기초 (1.3·3.1 바탕)"),
    "w01-d02-am-encapsulation": ("w01-d02-am", "2026-12-01", "기초"),
    "w01-d02-pm-header-rewrite": ("w01-d02-pm", "2026-12-01", "기초 (3.1 바탕)"),
    "w01-d03-am-delivery-scope": ("w01-d03-am", "2026-12-02", "기초"),
    "w01-d03-pm-delivery-type": ("w01-d03-pm", "2026-12-02", "기초 (4.7 바탕)"),
    "w01-d04-am-forwarding-decision": ("w01-d04-am", "2026-12-03", "기초 (3.1·4.6 바탕)"),
    "w01-d04-pm-observation-points": ("w01-d04-pm", "2026-12-03", "2.4 · 1.1"),
    "w01-d05-am-wireshark-pair": ("w01-d05-am", "2026-12-04", "2.4"),
    "w01-d05-pm-capture-narrowing": ("w01-d05-pm", "2026-12-04", "2.4"),
    "w01-d06-am-ping-compare": ("w01-d06-am", "2026-12-05", "2.4"),
    "w01-d07-am-review": ("w01-d07-am", "2026-12-06", "2.4 종합 + 기초"),
}
PAGES = sorted(p.name for p in LESSONS_DIR.glob("w01-*") if p.is_dir())
ALLOWED_CDN = {"fonts.googleapis.com", "fonts.gstatic.com", "cdn.jsdelivr.net"}
```

Tests (parametrized over `PAGES` where they take `slug`):
- `test_topics_file`: `w01.json` `week == "W01"`; `[d["day"] for d in days] == ["d01", …, "d07"]`; dates 2026-11-30 … 2026-12-06; the set of all slot ids equals `{v[0] for v in EXPECTED.values()}`.
- `test_every_page_is_planned`: `set(PAGES) <= set(EXPECTED)`.
- `test_page_identity`: `index.html` contains `var SLUG = '<slug>';`, `scope: 'lesson:<slug>'` and `href="visualization.html"`; does not contain `unknown-unicast-flooding`; `visualization.html` exists.
- `test_v2_badge`: `html.count(f'data-ccna-v2="{label}"') >= 2`, and one of them is inside `<section class="lesson-card">` and one inside `id="panel-concept"`.
- `test_request_matches_topics`: `lesson["request"] == f"schedule:{slot}"`; the `w01.json` day holding `slot` has `date == expected date`.
- `test_timeline`: `datetime.fromisoformat(t["requested"]).utcoffset() == timedelta(hours=9)`; the other four are `""`.
- `test_review_is_current`: `subprocess.run([sys.executable, "tools/claim_review.py", "check", f"lessons/{slug}"], cwd=REPO_ROOT).returncode == 0`.
- `test_cdn_hosts`: for `index.html` and `visualization.html`, hosts from `re.findall(r'<(?:script|link)\b[^>]*?(?:src|href)="https://([^/"]+)', html)` are a subset of `ALLOWED_CDN`.

- [ ] **Step 2: Run** `python -m pytest tests/test_week01_lessons.py -q` → FAIL in `test_topics_file` (file missing); page tests collect 0 items.
- [ ] **Step 3: Write `data/daily-topics/w01.json`.** `{"week": "W01", "topic": "네트워크가 요청을 전달하는 방식", "days": [...]}`; d01–d05 have `am` and `pm` slots, d06 and d07 only `am`; each slot's `focus` is that page's title from the spec §6 table, copied verbatim (spec: "`slots`의 `focus`에는 위 표의 제목을 넣는다"); each day's `title` is its am page title.
- [ ] **Step 4: Run** `python -m pytest tests/test_week01_lessons.py tests/test_build_lesson_index.py -q` → PASS. If `build_lesson_index` rejects a day with one slot, report it instead of adding a fake slot.
- [ ] **Step 5: Page Procedure P1–P9** with:
  - slug `w01-d01-am-osi-tcpip-request`, slot `w01-d01-am`, date 2026-11-30, label `기초`
  - title "OSI와 TCP/IP로 요청 한 건 따라가기"
  - sources: RFC 1122 1.1.3절 (Internet Protocol Suite layers); Cisco IOS XE material only if a claim needs it
  - lab fault: Server's service port closed; ping succeeds, the application request fails (L4)
  - "이 내용이 받치는 v2.0 항목": 2.4 진단 순서 (계층별로 좁히기)
  - P9 also adds `data/daily-topics/w01.json`, `tests/test_week01_lessons.py` and the spec status line.
- [ ] **Step 6: Stop point.** Report the commit to the controller; the controller tells the user that the d01 am page is ready to look at, then continues without waiting.

### Task 2: d01 pm — first hop

- [ ] **Page Procedure P1–P9**: slug `w01-d01-pm-first-hop`, slot `w01-d01-pm`, date 2026-11-30, label `기초 (1.3·3.1 바탕)`, title "같은 서브넷과 원격 서브넷의 첫 홉 비교". Sources: RFC 1122 3.3.1절 (routing outbound datagrams), RFC 826 (ARP). Lab fault: PC-A default gateway set to 192.0.2.254; same-subnet ping works, Server ping fails. Cisco box: `show ip interface brief`, `show ip arp` on R1.

### Task 3: d02 am — encapsulation

- [ ] **Page Procedure P1–P9**: slug `w01-d02-am-encapsulation`, slot `w01-d02-am`, date 2026-12-01, label `기초`, title "헤더 세 겹으로 보는 캡슐화". Sources: RFC 894 (Ethernet framing, EtherType 0x0800), RFC 791 (IPv4 header), RFC 9293 (TCP header). Lab fault: a learner reads the TCP destination port as the source port in a header dump; the fix is reading field order.

### Task 4: d02 pm — header rewrite at the router

- [ ] **Page Procedure P1–P9**: slug `w01-d02-pm-header-rewrite`, slot `w01-d02-pm`, date 2026-12-01, label `기초 (3.1 바탕)`, title "라우터 전후에서 바뀌는 헤더 판독". Sources: RFC 1812 5.3.1절 (TTL), RFC 791 (TTL, header checksum). Lab fault: a packet sent with TTL 1 is dropped at R1 and R1 returns ICMP Time Exceeded. The concept tab links TTL to traceroute (2.4).

### Task 5: d03 am — delivery scope

- [ ] **Page Procedure P1–P9**: slug `w01-d03-am-delivery-scope`, slot `w01-d03-am`, date 2026-12-02, label `기초`, title "유니캐스트·브로드캐스트·멀티캐스트의 수신 범위". IPv4 broadcast and multicast are the center (spec §6.1); IPv6 anycast is out. Sources: RFC 919 (broadcast), RFC 1112 (host multicast), RFC 826 (ARP request is broadcast). Lab fault: a broadcast-based discovery from PC-A does not reach Server behind R1.

### Task 6: d03 pm — delivery type on several ports (short page)

Short page (plan's call; the spec says only "짧은 기초 페이지"): all five tabs stay, 1–3 claims, 3–4 quiz items, shorts 4–5 cards, one lab fault. Hero badge and concept tab both carry "v2.0 출제 항목 아님, 기초". Task 7 uses the same definition.

- [ ] **Page Procedure P1–P9**: slug `w01-d03-pm-delivery-type`, slot `w01-d03-pm`, date 2026-12-02, label `기초 (4.7 바탕)`, title "패킷이 여러 포트에서 보일 때 전달 유형 판별". Short page per spec §6.1, with the line "v2.0 출제 항목 아님, 기초". Sources: RFC 7348 3.3절 or RFC 6820 7.3절 (unknown unicast flooding); try these first, they are weak candidates (spec §15). Lab fault: unknown unicast flooding after a MAC table entry ages out; link to the UUF lesson for detail. Storm Control (4.7) is named, not configured.

### Task 7: d04 am — forwarding decision (short page)

- [ ] **Page Procedure P1–P9**: slug `w01-d04-am-forwarding-decision`, slot `w01-d04-am`, date 2026-12-03, label `기초 (3.1·4.6 바탕)`, title "스위치·라우터·방화벽의 전달 판단". Short page, "v2.0 출제 항목 아님, 기초". Sources: RFC 1812 (router forwarding), RFC 2979 (firewall behavior; weak candidate, check first). Lab fault: a generic firewall FW1, placed between R1 and Server and labeled as an added device in the lab topology, permits the request but blocks the reply.

### Task 8: d04 pm — observation points

- [ ] **Page Procedure P1–P9**: slug `w01-d04-pm-observation-points`, slot `w01-d04-pm`, date 2026-12-03, label `2.4 · 1.1`, title "장애 대응을 위한 관측 지점과 증거". Sources: Cisco Catalyst IOS XE SPAN configuration guide (weak candidate, check first), Cisco interface troubleshooting document. Lab fault: the capture point is on the wrong side of SW1, so the reply is never seen; evidence includes `show interfaces` input errors / CRC counters and `show logging` link up/down messages. Label every counter meaning with its platform.

### Task 9: d05 am — request/response pair in a capture

- [ ] **Page Procedure P1–P9**: slug `w01-d05-am-wireshark-pair`, slot `w01-d05-am`, date 2026-12-04, label `2.4`, title "Wireshark에서 요청과 응답 한 쌍 찾기". Sources: RFC 792 (Echo Identifier and Sequence Number). Wireshark is the tool, not a source. Lab fault: the learner pairs an Echo Reply with the wrong request; Identifier/Sequence mismatch shows it.

### Task 10: d05 pm — narrowing with captures

- [ ] **Page Procedure P1–P9**: slug `w01-d05-pm-capture-narrowing`, slot `w01-d05-pm`, date 2026-12-04, label `2.4`, title "응답이 보이지 않을 때 캡처로 장애 좁히기". Sources: RFC 792, RFC 1122 3.2.2절, Cisco IOS XE ping/traceroute reference. Lab fault: no reply past R1; `traceroute` from PC-A stops after R1; captures on both sides of R1 locate the drop.

### Task 11: d06 am — ping in two environments

- [ ] **Page Procedure P1–P9**: slug `w01-d06-am-ping-compare`, slot `w01-d06-am`, date 2026-12-05, label `2.4`, title "가상 환경에서 ping 비교". Sources: RFC 792, RFC 1122 3.2.2절 Echo 항목, Cisco IOS XE ping (extended ping) reference. Lab fault: ICMP is blocked in 환경 B only; extended ping on R1 with source 198.51.100.1 versus 192.0.2.1 shows which path is filtered.

### Task 12: d07 — review page

- [ ] **Page Procedure P1–P9**: slug `w01-d07-am-review`, slot `w01-d07-am`, date 2026-12-06, label `2.4 종합 + 기초`, title "Week 01 복습과 다음 주 준비". No new concepts; reuse sources that PASSed in Tasks 1–11, reviewed again here. Lab: three faults from earlier pages mixed; the learner picks the order ping → 확장 ping → traceroute → 캡처 → show and says why. Concept tab links to the 11 earlier pages.

### Task 13: Final checks, push and Draft PR

**Files:**
- Create: `build/pr-week01-rebuild.md` (not committed)

- [ ] **Step 1: Full checks.** All exit 0:
  ```
  python tools/scan_sensitive.py . --require-denylist
  python -m pytest tests -q
  node scripts/check-study-ui.mjs
  node --check js/gemini-panel.js
  python tools/build_lesson_index.py --out build/index.json
  ```
  plus the `check-chat-question`, `check-notion-save`, `check-learning-quality`, `check-mobile-ui` scripts run as in `.github/workflows/learning-checks.yml`, and `python tools/claim_review.py check lessons/<slug>` for all 12. `build/index.json` lists the 12 slugs on their dates.
- [ ] **Step 2: Browser checks.** Serve the repo root locally and, in the built-in browser pane, open each `lessons/w01-*/index.html` and `visualization.html` at 375×812: tabs and ←/→ shorts navigation by keyboard, light and dark theme, print preview, PNG export. Record what ran and what could not run; do not claim checks that did not run.
- [ ] **Step 3: PR body** per spec §10: the 12 pages with labels; claims and source titles per page; local check results; browser-check scope; into commit `1ca1b0dc8405d5e0b458c72ad91582b143cd67fc` and visualize commit `301077038e988088f720e8f6452c8c8e8cbea6f1` with the files read; a note that the old Academy Week 01 content is unchanged and not into-verified; that a person merges (the branch name is outside `daily-merge.yml`). No names, accounts or real devices. Last line `🤖 Generated with [Claude Code](https://claude.com/claude-code)`. Run `python tools/scan_sensitive.py build/pr-week01-rebuild.md --require-denylist`.
- [ ] **Step 4: Ask the user** before pushing. On yes: `git push -u origin feat/lesson-week01-rebuild`, then `gh pr create --draft --base main --head feat/lesson-week01-rebuild --title "lesson: Week 01 rebuild (CCNA v2.0)" --body-file build/pr-week01-rebuild.md`. Bind the PR with the ccd_pr tools and report its CI.
