# Phase 0–1 progress

- Base main: `21415fc27ccc0cc585acddaf6e920bc90d34f87b`.
- Scope: stop after Phase 1; no content authoring or publication. Week 01 mastery remains pending reauthoring, not into-verified. Weeks 02–32 not started.
- Done: fetched AGENTS.md, repository tree, README.md, docs/OPERATIONS.md, all seven data JS files, application JS (11 modules), existing workflow and regression scripts via GitHub connector. Source reads were inspected selectively; full audit is not yet complete.
- into upstream: `1ca1b0dc8405d5e0b458c72ad91582b143cd67fc`; read `.agents/skills/into/{UPSTREAM.json,SKILL.md,formats/concept.md,outputs/quiz.md,outputs/shorts.md}`. visualize upstream: `301077038e988088f720e8f6452c8c8e8cbea6f1`; fetched UPSTREAM.json, SKILL.md and references/skeleton.md; large output truncated, full visualize review not certified. No HTML authoring.
- Conflict: into quiz suggests three options; task requires four or audited stricter format; AGENTS.md does not mandate three. Retain upstream originals and enforce four for new graded network content. AGENTS.md requires learner-paced shorts, overriding upstream timing.
- Blocker: local git cannot resolve github.com; connector reads/writes available, local full repository and browser execution unavailable. Use branch-only CI for regression evidence; do not count unexecuted checks as pass.
- Next: frozen contract snapshot, audit gaps, fail-closed harness and tests. No approval until gates and harness tests actually execute.

## Checkpoint 2 — baseline and harness development

- Done: docs/AUDIT.md; reports/baseline/{study-contract,recall-with-quality,other-contract}.json; scripts/verify/{policy,policy.test,run-all}.mjs; .github/workflows/strict-grading.yml; operations note.
- Inspected 60 commute prompts/options/keys and computed counts in connector JavaScript. Combined glossary resolves all commute vocabulary. Runtime ID snapshots generated with original modules, including quality supplemental items (134 network, 63 certification). No independent answer verification or content changes.
- Harness currently implements fail-closed scoring, preliminary schema/contract screens, option/bias/Bloom screens, real-grader mutations, subprocess invocations and report generation. It deliberately exits nonzero; semantic and browser/lab verification remain incomplete. Full Phase 1 approval is blocked. No tests weakened.
- Actual Node and browser runs: not yet observed at this checkpoint; draft PR CI is the next step. Do not report PASS until execution evidence is retrieved.
- Next: inspect CI results; fix harness defects separately; implement remaining C01–C17 checks with independent evidence, then approve before any Week 01 reauthoring. Phase 2–4 explicitly out of scope.

## Checkpoint 3 — executed evidence; stop at Phase 1 gate

- Tested commit: `cad97f3f9942409ad9817efd071ede034275b1b3`; draft PR #17. Existing Learning checks run 46826215800 completed SUCCESS. Strict grading run 46826215965 completed FAILURE (intentional exit 1 after report generation, not a failed unit test). Job 143271823078 logs were read directly.
- Node harness unit tests 4/4 passed. Existing syntax, ChatGPT handoff, mocked Notion/Gemini, learning-quality, study UI (18 sessions, 197 questions), and Chromium mobile regression at 375x812 passed. Strict runner wrote score.json and score.md; both uploaded successfully as artifact 15577254332. Artifact: https://github.com/HoRyun/NetworkLMS/actions/runs/46826215965/artifacts/15577254332 .
- Separate connector V8 smoke: 41 policy assertions passed; actual legacy grader evaluated all 12 network sessions (74 required questions), all-right=100, all-wrong=0, all 74 single-answer mutations reduced score. Empty submissions return null in production, not 0; C16 incomplete, preserve existing API contract pending resolution.
- Week 01 score under hard-gate policy: 0 for all sessions, not approved; existing mastery pending reauthoring. Weeks 02–32 not started. No content change, no merge, no deployment.
- Blocking checks: C01 deep schema; C02 exhaustive dynamic IDs/behavioral storage and payload; C03 direct frozen hashes; C04 independent semantic/distractor review; C08 full abbreviation/glossary checks; C10 official Cisco evidence; C11 independent claims ledger; C12 sensitive/synthetic content review; C13 deterministic lab; C15 complete UI contract; C16 empty/duplicate/self-check contract; SKILLS per-authoring provenance. C05–C07 partial screens, C09/C14/C17 not complete. Notion test is mocked; standalone visualization theme, print and PNG checks, official-source link checks, and independent fact checking NOT RUN. No content may pass this development runner yet.
- Scope stop: Phase 1 not approved. User requested no Phase 2 onward. Next required work is completing the missing checks and validating them with independent fixtures, not authoring Week 01. This checkpoint changes documentation only after the tested commit; the referenced CI runs apply to that commit.

## Step A — new Phase 1 task
- Done: initial reports/phase1-ledger.md committed (05e2dbc7aa337ec5b1af0084cfa1392f4a111167). No code written before ledger.
- Failing: incomplete gates, local git DNS resolution.
- Actually run: git ls-remote (failed); connector source reads. No new harness/regression tests run yet.
- Next: B aggregation; no content changes, no merge.

## Step B — aggregation (partial)
- Done: C17 added as hard gate; all 17 checks and SKILLS must pass to approve; missing, NOT RUN, SKIPPED, ERROR, UNKNOWN and FAIL block aggregate. Existing thresholds retained. New policy test added, existing tests unchanged.
- Actually run: connector V8 evaluated committed policy functions, 108 status/check combinations passed. This is not Node CI.
- NOT RUN: full two-run score hash; external advisory links and browser isolation not yet implemented.
- Next: C fixtures and check logic.

## Step C — partial structural checks
- Added C04/C05/C06/C07/C08/C11 functions, 27 fixture files, reason-code coverage tests, integrated C04–C08 in runner. C11 adapter incomplete; C04 semantic and C08 exhaustive first-use still not verified. No content edits.
- Actually run: 27 fixture assertions in connector V8 (not Node). Node fixture suite and other checks NOT RUN at this checkpoint.
- Next: remaining checks, actual CI, calibration. Phase 1 NOT APPROVED.

- Added deterministic Ethernet/IPv4/ICMP PCAP generator, decoder, expectation checks and C13 fixtures; C16 real grading checks now explicitly fail on empty null and test each flipped key. Added C16 synthetic grader fault fixtures; duplicate submission (not merely duplicate question ID) remains missing. Node execution NOT RUN yet; local Chromium installed but repository checkout unavailable.

- Added remaining offline structural primitives C01/C02/C03/C09/C10/C12/C15/C17 and fixtures. Connector V8 tested 8 good and 27 negative fixture assertions. Production adapters and browser C14 still incomplete; not approved. Node tests not yet observed.

- C14 browser inspector and 1 pass/3 fail HTML fixtures added; offline link scan and external advisory command added. Remaining checks integrated into read-only runner with explicit partial/NOT RUN statuses. C02 behavior, C10/C11 inventory, C15 asset version, full C17 dynamic links remain incomplete; no claim of browser or Node execution yet.

## Step D — red baseline
- Done: reports/phase1-red-baseline.md. 12 sessions, 74 required questions; 60/60 commute rows 3 options; 42/60 correct longest/tied; G1/G3/G5/G6 premise refined. G7/G8 semantic gaps remain.
- Actually run: connector V8 on unchanged real data and checks; strict CI b0b511f4a65860a8e9f371eb0740ffe1143e63dc job 143280170558: 97/97 Node tests, limited browser 4 fixtures + 18 sessions, strict exit 1; Learning checks succeeded. No new learner content.
- NOT RUN: semantic independent verification, theme/print/PNG, full mutation/differential/determinism.
- Next: E mutation testing, then F/G. Phase 1 NOT APPROVED.

## Step E — mutation implementation
- Added temp-copy defect driver, same-check fixture dispatcher, browser inspector split, and duplicate-submission production-worker mutant (temporary copy, unchanged regression script). CI invokes mutation and uploads JSON.
- Actually run: none of the new mutation subprocesses yet. Latest prior CI evidence in Step D. Mutation killed/survived pending; do not infer 100% from unit tests.
- Next: F differential, protection, pinned toolchain, then G evidence.

- E executed: strict CI 46829459686 / job 143282618144: 67/67 mutants killed, zero survivors, 97/97 Node tests pass; run-all red as intended. Learning checks 46829459705 success. Mutation scope: fixture check functions, not complete content adapter.

- F implementation: Python structural differential comparison for C02/C04/C06/C13/C16 with fixture and Week 01 inputs; docs/VERIFIER.md defines separate session (not run); manifest, mixed-PR scope guard, CODEOWNERS and pinned strict CI toolchain; deterministic two-run verifier added. Actual differential/pinned CI and manifest verification pending. CODEOWNERS is not branch protection; repository owner must enable required review/checks separately.

## F — executed evidence
- Done: pinned CI d11c77e3b6629a4b6171a6ee2e00e12667b5e181, run 46830373593 / job 143285662110: manifest 111 hashes verified; scope guard 112 harness, 0 content; environment observed; 67/67 mutants killed; 71/71 differential agreements; zero survivors/disagreements. Run-all twice: 97/97 tests each, red result and identical score SHA-256 c0666a2a6de47c31809d66ea462f75aa0ceaa2b563c08dd2fd10287e4032ed97. Existing Learning checks 46830373660 success; strict enforcement failed as intended; artifact 15578669782 uploaded.
- NOT RUN: fresh verifier (required separate session), Cisco truth, full adapter/semantic coverage, external network advisory, tshark unavailable, adversarial scope test, branch protection configuration.
- Next: G document approval package; do not self-approve.

## G — stop
- Done: final ledger and reports/phase1-approval.md; pinned actual environment recorded. Documentation-only after tested commit.
- Failing/blocked: production adapter and semantic gaps listed in approval package; existing empty submissions return null, not zero; current Week 01 red, human approval PENDING.
- Actually run: evidence from pinned CI above; no additional execution claimed for documentation commit. No content changes, no Phase 2, no merge/deployment. Phase 1: NOT APPROVED. Stop.

## Addendum 9 — progressive topology (Phase 1 only)
- Read all 32 Master Curriculum rows plus final review in Notion. Existing topics and exam weeks 17–20 preserved; checkpoint review proposed within existing weeks, no replacement of scheduled material. Design in scripts/verify/TOPOLOGY-DESIGN.md.
- Simulator skeleton uses synthetic fixture only; no learner-facing data/topology or content edits. Connector V8 smoke 10 assertions passed; Node/CI execution pending.
- Cloudflare restriction: intentionally perform Cloudflare operations only on feat/notion-learning-log-save; other branches only offline/mocked checks. External GitHub App check may independently run; no Cloudflare API/deploy performed here.
- Phase 1 NOT APPROVED; C18–C23 integration and test evidence still pending; no v01–v32 authoring, merge or deployment.

- C18–C23 added to score policy, C18/C20 hard gates; weights updated 15 topology / 15 questions / 10 visualization / 5 structure. Added 24 synthetic fixtures, test and mutation dispatch. Connector V8 executed 24/24 fixture assertions; Node CI pending. All six production checks explicitly NOT RUN; no false approval from fixtures. Existing frozen C01–C17 unchanged. No Cloudflare actions or learner content.

## Window 0 — Section 10 supersedes Section 9
- Prior commit 2bbcb03: actual CI 46844268940 / job 143332412884: 128/128 twice, 85/85 mutants, 71/71 differential, deterministic SHA-256 9d04cc4f9957f99a41fd4c967e0f1e725b3556a06ee971b5271466886944fb3c, legacy regression/mobile pass; strict approval intentionally red.
- Tier A extension: algorithmic ARP exchange, TCP handshake/UDP annotation, MAC snapshot aging, native VLAN, physical attributes and mismatch, route priority, router-on-a-stick; connector V8 smoke passed. New Node tests not yet observed. v17–20 rejected by CLI and trace gate; report labels out of scope. Remaining: schema, generated PCAP, mapping/approval updates, real CI. No content or Cloudflare operations.

- Window 0: machine-readable 28-version curriculum map, schema + executable predecessor/delta validation, capture writer/reader derived from model events, ARP capture annotation; Node CI pending. Checkpoint conflict handled as cumulative assessment within the specified week, preserving the original topic. Future Tier B/C/D not implemented. No data/topology snapshots created.

- Actual CI 8913759: strict run 46901231032/job 143531078505: 136/136 twice, 85/85 mutants, 71/71 differential, identical SHA-256 6b0beeca94c9e60f192c6c68e91e60f225f127ba8c26540e502a1d5632c7c2dc; regression and mobile run 46901230286 passed; final approval red. Added canonical normalized config derivation, C18 schema and copied-config mutation, C21 actual checkpoint dates and checkpoint validator, scoped blast-radius inventory and first-wrong-hop grading. Node CI pending. No learner data edits; no approval.

- Runtime verification extension: direct frozen network URL browser navigation, collapsed reference keyboard interaction, selected rendered link checks, two themes, PDF print output and offline PNG fallback. Actual PNG library export blocked by offline policy, not counted as pass. CI pending. Fresh-verifier protocol updated C01–C23. No production content changed.

- Actual CI 86ff628: strict run 46902029423/job 143533951389: 146/146 tests twice, 86/86 mutants, 71/71 differential, identical score hash 6b0beeca94c9e60f192c6c68e91e60f225f127ba8c26540e502a1d5632c7c2dc; Learning checks 46902029572 passed. Added file-based topology artifact adapter with runtime question bindings, schema/config/keys/visual/SPOF/claims checks, missing/incomplete/excluded-version tests, fail-closed normalized results; corrected route-source comparison. CI pending. No authored topology files, no Cloudflare operations, approval pending.

- Browser CI eb30bd6 / 46902492715: 12/12 frozen URLs, 12/12 reference controls, 84 rendered links no broken; visualization routine ERROR before first session; 146/146 tests twice, 86/86 mutants, 71/71 differential, identical red reports. Corrected browser instrumentation to isolate stage and use theme/PNG functions; separate passing URL/reference evidence retained, actual PNG export remains NOT RUN. Added frozen Git asset version comparison and canonical shared claims/decision/SPOF loading; new CI pending. No learner content changes.

## Window 0 stop / handoff
- Report: reports/phase1-window0.md; ledger C18–C23 appended, prior approval explicitly superseded. Latest code candidate 2ce6908dde2424cef7ea278582e2e8260680aebf. Prior fe579b4 verified 150/150 twice, 86/86 mutants, 71/71 differential, deterministic red score; 12 direct URL and reference checks passed, 84 rendered links no broken; visualization routine ERROR. Latest CI 46903239639 state at checkpoint: completed; see report. No false approval.
- 28 versions not started, certification weeks 17–20 excluded. No content changes in GitHub compare. Window 0 remains NOT APPROVED; incomplete semantic/production checks and independent fresh verifier listed in report. Stop before Window 1. No merge/deploy/Cloudflare operations.

## Window 0 continuation — browser investigation
- Re-read current main AGENTS.md (8d4d04a); it now specifies rightward advance for network/certification and leftward for architecture. Existing branch is based on older 21415fc; main changed AGENTS, index, concept mastery, and legacy mobile test. Do not overwrite these. Reconciliation required before eventual merge, outside current harness-only edits.
- Latest previous CI e872d41: 151/151 twice, 86/86 mutation, 71/71 differential, theme 2/18 then 0/18, print 0/18, fallback 18/18. Found test read CSS during 300ms transition, so wait for actual expected computed colors (no styling override); real theme button, print PDF, actual pinned html-to-image export via locally fulfilled exact CDN URL; external requests still blocked. No learner-facing edits. New CI pending. Fresh independent review and explicit approval still required.

- C20 now derives mutation applicability from delivered path (link required; VLAN required if trunk traversed); v01 no-trunk test added without weakening trunk fixture. Actual nested JSON Schema validator (Ajv 8.17.1) and route inventory checks added; pinned dependencies recorded. Normalized per-session browser evidence included in score hash, so inconsistent results fail reproducibility. No content edits, new CI pending.

## Continuation: actual browser success and deep data contracts
- d2d0a8c strict CI 46982352477/job 143826637977: 153/153 tests twice, 86/86 mutants, 71/71 differential, 18/18 theme/print/PNG/fallback twice, 12/12 URLs and reference controls, 84 rendered links no broken, identical score hash 13b4abb5deeec351dc04253ceaaaba473d02cb25bd44a643346afb611c21e621. Learning checks 46982352510 passed. Final approval still red as required.
- Added explicit nested shape contracts for seven existing data modules and cross-reference/key checks, actual C01 adapter and novel defect tests. Connector smoke shape/semantic verified against existing data; Node CI pending. No changes to existing learner data or exam weeks. Future new data modules must have explicit contracts; no arbitrary unknown fields.

- C02 runtime extension: real storage save/reload in isolated VM; actual popup bridge verifies exact payload, trusted origin/source, duplicate-ready handling. Browser verifies original frontend form payload for all 12 frozen sessions before external call (mock save only). Existing worker regression already exercises concurrent writes and duplicate rows; C16 empty-null legacy conflict deliberately not altered. New CI pending; no live Notion or Cloudflare operations.

- Verified GitHub tree hashes against pinned UPSTREAM.json: into 17/17, visualize 8/8. Added executable Git blob hash audit, record hash verification and tampered-file/record tests; SKILLS remains FAIL for unreauthored lessons even if source files match. No claim of authoring skill execution. CI pending. Window 0 still not approved.

- e2479b1 strict CI 46983678642/job 143831424682: 158/158 tests twice, 86/86 mutants, 71/71 differential, 12/12 real frontend payloads, 12/12 URL/reference controls, 84 rendered links no broken, all 18 theme/print/actual PNG/fallback checks twice, exact report SHA-256 b0a1e4c7d48af17f16ad016e81290cd8ec561dc93e6ae29da32cd5e9983749cb; Learning checks 46983678582 success. Approval red. Added deterministic abbreviation candidate inventory (including undeclared candidates), exact first-use token boundaries, broad per-lesson sensitive-field scan; human semantic review still needed. No learner content changes. CI pending.

- Tightened expanded sensitive-field scan: do not hide IP addresses embedded in URLs. Only dedicated reference-list fields are outside the per-lesson prose extractor; their link checks remain separate. Added explicit private-IP URL counterexample. No threshold change.

## Continuation handoff
- eef19c8 actual CI 46983963034: 160/160 twice, 86/86 mutation, 71/71 differential, 165 hashes, 12/12 payload/URL/ref, 84 links no broken, 18/18 theme/print/actual PNG/fallback twice, identical score hash a3dedd7ae072fbc8482b5774cbd6940ddb8e1137343a2f302a94cc353f68e029. Existing learning checks succeeded. Latest code af1fcff577d317f6aa60f6c044d81930be414811; CI 46984356448 status in_progress. Latest existing regression/mobile passed. Report and outstanding issues in reports/phase1-window0.md. Fresh separate-session verification and human approval NOT RUN/PENDING. No self-approval, no content, no merge/deploy.

## Window 0 closure decision checkpoint — 2026-12-05 KST
- Frozen code candidate `2a75e0c9a4bc082bfbe614b6a73d64046aba38b4`; exact CI run 47357828155/job 145126996597 directly inspected: 195/195 twice, 103/103 mutants, 130/130 differential, 188 hashes, 480 links zero broken, 18/18 visualizations incl. theme/print/PNG twice; deterministic identical red scores. Named W0-F01–F04/R01–R03 regressions passed. Artifact metadata 15853820455 verified, archive not unpacked.
- Independent clean checkout unavailable: git DNS resolution failed. Uploaded JSONL records inspected via Files, not rerun. Independent result INCONCLUSIVE — INSUFFICIENT EVIDENCE; explicit owner exception or independent execution and owner approval required. No new current-scope P0/P1 regression identified in reviewed evidence; not proof of absence.
- Scope frozen, no new harness feature work, no learner content, no main merge or deploy. Existing runner hardcodes harnessApproved:false and Week 01 remains red; owner exception does not waive content gates. Window 1 weeks 01–05 confirmed; Phase 2/3a prerequisite verification pending approval. C16/C21 and actual authored integration remain to be resolved at appropriate gates. See reports/phase1-window0-closure.md for evidence, limitations and backlog. Documentation-only checkpoint after tested candidate.

## Owner decision — 2026-12-05 (Asia/Seoul)
- The user explicitly accepted the previously proposed limited exception ("승인할게 다음 진행해줘"). Window 0 is **CLOSED — APPROVED BY OWNER EXCEPTION** for frozen code candidate 2a75e0c9a4bc082bfbe614b6a73d64046aba38b4, CI 47357828155. This is not independent PASS; independent full execution remains INCONCLUSIVE — INSUFFICIENT EVIDENCE. No content, scoring, semantic review, source/provenance or release gate waived.
- Window 1 preparation / Phase 2 metadata work authorized. Original Phase 2 requires official CCNA objective coverage mapped to existing lesson IDs, expert outcome metadata, unchanged 32-week sequence and excluded Weeks 17–20. No Phase 3a until prerequisite satisfied. No main merge or deployment authorized by this record. The previous pending status above is historical.
- The strict runner remains unmodified and red for the unchanged Week 01; this record is human approval only, not an automatic CI result. Do not hardcode a green approval or modify thresholds. Future authoring/review must consume auditable evidence at its proper gate.
