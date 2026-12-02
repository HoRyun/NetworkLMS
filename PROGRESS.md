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
