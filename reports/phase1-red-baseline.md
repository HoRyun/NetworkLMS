# Phase 1 red baseline — Step D

Phase 1: NOT APPROVED. Read-only calibration at b0b511f4a65860a8e9f371eb0740ffe1143e63dc; main 21415fc27ccc0cc585acddaf6e920bc90d34f87b. Connector V8 executed actual data, application modules and committed structural checks; the complete Node runner also executed in strict CI run 46828720557 (job 143280170558), which wrote score reports and exited nonzero. Existing Learning checks 46828720547 succeeded. PR changed-file inspection: 0 learner-facing or legacy regression changes.

- 12 network sessions; 74 required questions; all 60 commute rows have three options. Recalculated 42/60 correct choices tied for longest or longest using policy's NFKC/whitespace metric (earlier audit 40/60 was a preliminary count). 11 distinct concept tags for 60 commute rows; actual required IDs unique within every session.
- Grader: 12/12 all-right=100, 12/12 all-wrong=0, 74/74 individual wrong selections yielded exact reduced score. 12/12 empty submissions return null, not zero (C16 GRADER_EMPTY_NOT_ZERO). Production behavior untouched.

| Gap | Actual evidence | Check / reason | Disposition |
|---|---|---|---|
| G1 | Concept tags repeat; generated question IDs are distinct. | C02 ID_DUPLICATE / ID_MISSING only on actual ID drift | Not a confirmed ID defect. |
| G2 | 60/60 commute rows have 3 choices, 42/60 longest/tied keys. | C05 OPTION_COUNT, MISCONCEPTION_MISSING; C06 LONGEST_SHARE/POSITION_SHARE | Detected. Weak semantic distractors need review. |
| G3 | All named terms resolve in combined Week + commute dictionaries; ARP appears in both. | C08 FIRST_USE_EXPANSION, GLOSSARY_DUPLICATE | Missing vocabulary premise disproved; duplicates and first use detected. |
| G4 | Some text contains show-command patterns (d02-pm, d03-pm); no explicit platform/release/command inventory for any session. | C10 PLATFORM_UNLABELED, COMMAND_MISSING; C11 CLAIM_SOURCE_MISSING | Structural failure; no claim of total absence of CLI text or technical truth. |
| G5 | 12/12 concept entries have source arrays; shared renderer builds details. | C09 REFERENCES_MISSING only if missing | Not established as a rendered defect; collapsed-reference behavior NOT RUN. |
| G6 | README says 7; runtime combines 1 base + 6 commute, all 10 weekday sessions actually have 7. | None expected | Premise disproved. |
| G7 | Audit candidates d01-pm row 4, d05-pm row 4 and others; ambiguity depends on conditions. | C04 EXPLANATION_KEY_MISSING/DISTRACTOR_REASON_MISSING; C05 lexical OPTION_DUPLICATE | Semantic ambiguity itself not detected; gap. |
| G8 | d02-pm row 3 tagged encapsulation; asks IPv4 TTL after adding L2 switch. | C07 COMPETENCY_MISSING | Actual semantic tag mismatch not detected; gap. |
| G9 | Bloom/competency metadata absent in required quizzes. | C07 BLOOM_MISSING, COMPETENCY_MISSING, APPLY_SHARE, SCENARIO_SHARE | Detected. |

## Actual structural findings (sessions with reason, connector V8)
- C04 EXPLANATION_KEY_MISSING, DISTRACTOR_REASON_MISSING: 12 each.
- C05 OPTION_COUNT, MISCONCEPTION_MISSING: 12 each; OPTION_DUPLICATE: 1.
- C06 POSITION_SHARE: 12; LONGEST_SHARE: 10.
- C07 BLOOM_MISSING, COMPETENCY_MISSING, APPLY_SHARE, SCENARIO_SHARE: 12 each.
- C08 GLOSSARY_DUPLICATE, FIRST_USE_EXPANSION: 12 each.
- C10 PLATFORM_UNLABELED, COMMAND_MISSING: 12 each.

## CI evidence
Job 143280170558: 97 Node tests passed, 0 failed/skipped. C14 browser: 1 good fixture accepted, 3 defect fixtures rejected with expected codes; 18 existing visualization sessions passed limited 375px, text alternative and keyboard activation checks. No theme, print, PNG, or semantic certification. Strict runner wrote score reports then exited 1. This is a red result, not Phase 1 approval.

Calibration FAIL, expected. G7/G8 semantic checks and actual collapsed references are gaps, not claimed as detected. No content may be authored.