# Agent instructions

## NetworkLMS learning content: required into skill

Before authoring or revising learning explanations, read `.agents/skills/into/SKILL.md` and follow its actual format selection and workflow. For concept lessons read `formats/concept.md`; for quizzes and shorts also read `outputs/quiz.md` and `outputs/shorts.md` under that same skill directory. Read and verify the technical source material before writing. Do not substitute a remembered outline for the original files. Apply ASD-STE100-inspired wording after the selected format, preserve technical exceptions and existing question IDs, and reuse the existing HTML renderer. Record the upstream commit from `UPSTREAM.json` and files actually read in the authoring result. If required skill or source files cannot be loaded, stop new content generation and report the blocker. Existing Week 01 mastery content authored before the upstream files were loaded is pending reauthoring and must not be described as into-verified. Do not publish private learner data or institution details.

## Interactive HTML: required visualize skill

Only the interactive visualization output uses `.agents/skills/visualize/` (careerhackeralex/visualize, pinned in UPSTREAM.json). Read SKILL.md, references/skeleton.md and relevant references directly before producing HTML; use the actual skeleton with inline content and controls. Pass the completed into explanation into visualize; do not change explanation, quiz, shorts, scoring or private record handling merely to change the visualization. Use public synthetic data only. Verify at 375px, keyboard controls, light/dark themes, print and PNG behavior; do not claim unavailable browser tests. Use the existing lesson entry point to link the standalone HTML. Document any skeleton fixes and CDN dependencies; no private data or credentials may be sent to external libraries. If the skill cannot be loaded, do not generate a substitute interactive visualization.

## Network engineering platform baseline (Cisco-first)

For every existing and future Network Engineer (CCNA) lesson, quiz, English passage, lab, visualization, topology study and troubleshooting example, use Cisco as the default implementation vendor. Use Cisco IOS / IOS XE for CCNA and Catalyst examples; use Cisco NX-OS only when explicitly labeled and appropriate to data-center topics. Do not silently mix IOS, IOS XE, NX-OS or Junos commands or defaults. Explain vendor-neutral protocol mechanisms (IEEE/IETF standards) as such, then show the Cisco-specific implementation, syntax, defaults and verification commands using official Cisco documentation for the stated platform/release. Label any platform-dependent behavior; do not present a Cisco-specific default as a universal standard. For interoperable protocols (VRRP, OSPF, LACP, etc.), distinguish protocol behavior from implementation details; omit other vendors' syntax unless the learner explicitly requests a comparison. Do not replace VRRP with HSRP merely because the baseline is Cisco. Preserve existing lesson/quiz IDs, learning history and the 32-week curriculum; this policy does not apply to the information-processing certification course. Use synthetic topology and addresses only; never publish institution-specific configuration or infrastructure details.

## Learning presentation rules

Explain the technical mechanism in plain Korean before referring to a specification. Expand new abbreviations and explain unfamiliar symbols at first use (e.g. RFC = Request for Comments, § = section sign / 절, RFC number = document identifier). Do not replace an explanation with a reference number. Keep source URLs out of prose and put human-readable linked document titles and section locations in a collapsed official references block at the end. Preserve original sources. For shorts, keep the into hook → summary → structure → example → answer/conditions → review sequence, but present learner-paced swipe cards, not timed autoplay. In every course (network, certification and architecture), a swipe from right to left advances to the next card and a swipe from left to right returns to the previous card. Provide previous/next buttons and ←/→ keyboard navigation with no automatic timer. Lesson pages under `lessons/` use the card format in `docs/handoff/2026-12-06/README.md` (dark card with label and count, keyword chips, title, text and progress segments). Apply this to both tracks and new weeks. This user-requested card format overrides the original 55-second playback format only; do not edit upstream skill originals.

## Unified study dashboard and recall cards

For each course, use the shared study-ui and study-content modules for English words, English passages, and concept recall. The English menu contains separate word and passage dashboards; the concepts overview shows manually understood concepts and review-needed questions. 기존 Academy의 파란색 라이트 테마를 따른다. 단어장 HTML의 시각 스타일은 사용하지 않는다. Reuse relevant reference glossary terms only after deduplication; do not copy unrelated terms or saved counters. Keep stable existing question IDs and the original graded/Notion payload; use supplementary condition-transfer and scenario questions inside the same recall UI, without separate generate-extra or unseen-test buttons. Provide self-check for open explanations and retain exact-answer grading for certification practice. Distinguish self-reported mastery from scores; local progress is stored per course/category in LocalStorage and is not automatically synced to Notion. New content should add grounded, non-duplicative scenario questions with unambiguous answers and reasons for distractors. Update the existing common data and renderers rather than duplicate interfaces. Run scripts/check-study-ui.mjs and the existing regression suite before deployment.

Use mobile design A: topic navigation and one visible content tab (concept, visualization, quiz, shorts, lab). Use bottom sheets for glossary and AI question. Preserve stable IDs, scoring, storage keys and Notion payloads. Keep standalone visualization unchanged. Avoid expanding inline details for study content; verify at 375px and bump changed asset versions.

## Lesson pipeline (Notion request → lesson → checks → Pages)

These rules apply to lessons made through the pipeline in `docs/superpowers/plans/2026-12-06-learning-pipeline.md`. They add to the rules above; they do not replace them.

### Sensitive values

- IPv4 허용: 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24. 사설 대역(10/8, 172.16/12, 192.168/16) 포함 나머지는 차단.
- IPv6 허용: 2001:db8::/32. MAC 허용: 00-00-5E-00-53-xx(`0000.5e00.53xx` 표기 포함).
- 호스트명은 SW1, R1, Host-A 같은 일반 이름만. 공개 장비 모델명(예: Catalyst 9300)은 허용.
- Names on the denylist (`%USERPROFILE%\.config\networklms\denylist.txt` locally, the `SENSITIVE_DENYLIST` secret in CI and the `SENSITIVE_DENYLIST` environment variable in the Claude cloud environment) must not appear in the repo. Never commit the denylist itself.
- `tools/scan_sensitive.py` enforces these rules in the Claude Code hook, the git pre-commit hook and CI. There is no per-line ignore comment. Fix the value instead. The only exception is `_IPV4_TEST_ALLOW` in that file: four verifier test files that must use a non-documentation address to prove it is rejected, each limited to its exact addresses (owner approved 2026-12-17).

### Lesson folder

Each lesson is `lessons/<slug>/index.html` + `lessons/<slug>/lesson.json` (`LESSONS_DIR` in `tools/config.py`).

`lesson.json`:

| Field | Rule |
|---|---|
| `slug` | `^[a-z0-9]+(-[a-z0-9]+)*$`, same as the folder name |
| `title` | non-empty string |
| `request` | starts with `https://www.notion.so/` or `https://notion.so/`, or is `schedule:wNN-dNN-am|pm` for a daily lesson |
| `claims` | 1 to 5 items. Each `{id: "c1"…, text, source, evidence}`. No duplicate ids. `source` is on an allowed domain. `evidence` is at least 20 characters and appears in the source page |
| `quiz` | 3 or more items. Each `{q, answer}`, both non-empty |
| `timeline` | keys `requested, pr_opened, verified, merged, studied` all present. Each value is an empty string or ISO 8601 with a time zone |

Lesson HTML contract: 퀴즈 컨테이너 `[data-quiz]` 안에 `[data-quiz-item]` 3개 이상, 각 항목에 `button` 1개와 처음엔 숨겨진 `[data-quiz-answer]`. 버튼을 누르면 답이 보인다. The page needs `<meta name="viewport" content="width=device-width, initial-scale=1">`, must not scroll sideways at 375×812 and must log no console errors.

Allowed source domains: cisco.com, rfc-editor.org, ietf.org, ieee.org (subdomains included, https only).

### Branches and roles

- Infrastructure work goes on `feat/pipeline-*` or `feat/daily-lesson-pipeline`, each Notion lesson on `feat/lesson-<slug>`, each daily lesson on `feat/lesson-wNN-dNN-am|pm-<topic>`.
- main에 직접 push 금지. 일일 레슨 브랜치(`feat/lesson-wNN-dNN-am|pm-*`)는 `daily-lesson.yml`의 검사가 모두 통과하면 `daily-merge.yml`이 merge한다. 그 밖의 PR은 사람이 merge한다.
- Do not touch open PRs that this pipeline did not create, or the Cloudflare Workers Builds settings.
- Claude claim review: a new subagent gets only the claims and the fetched source text (`.claude/skills/daily-lesson/claim-review-prompt.md`) and returns `PASS`, `FAIL` or `UNSURE` for each claim. The result is `lessons/<slug>/review.json` with the `lesson.json` hash. Every claim must be `PASS`; `UNSURE` counts as a failure. Do not change the prompt or the criteria to pass. For daily lesson branches the CI `claim-review` check (`daily-lesson.yml`) checks that `review.json` exists, matches the current hash and is all `PASS`; it cannot judge the claims again. For manual Notion lessons, `new-lesson` runs `python tools/claim_review.py check lessons/<slug>` locally and a person merges.
