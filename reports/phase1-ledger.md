# Phase 1 ledger — Step A, initial

Phase 1: NOT APPROVED. Inspected branch AGENTS.md, PROGRESS.md, docs/AUDIT.md, scripts/verify/{run-all,policy,policy.test}.mjs and strict-grading.yml. Previous checkpoint records four policy tests passing at cad97f3f9942409ad9817efd071ede034275b1b3; these are historical, not newly executed. No check is complete. Local git DNS failed in this session; no fresh Node/browser run. Existing runner exits 1 unconditionally; policy can nevertheless approve a result with C17 missing or an otherwise unscored status. Fail-closed column describes policy, not the unconditional process exit.

| check | state | what exists (file, function) | what is missing | fail-closed? | positive fixture? | negative fixtures? | determinism verified? | needs network/browser? |
|---|---|---|---|---|---|---|---|---|
| C01 | partial | run-all: expected keys, integrity | deep schema; all three defect fixtures | yes | No dedicated | No dedicated | No | No |
| C02 | partial | run-all: drift; policy: preserveIds; baseline JSON | current main snapshot, behavior of storage/payload, fixtures | yes | No dedicated | No dedicated | No | No |
| C03 | stub | run-all: pending; frozen href comparison in C02 | actual hash resolution | yes | No dedicated | No dedicated | No | Browser for runtime |
| C04 | partial | run-all: integrity | contradiction, distractor reasons, independent review | yes | No dedicated | No dedicated | No | No |
| C05 | partial | policy: optionProblems/similar | reason codes, misconception fixtures, semantic review | category | No dedicated | No dedicated | No | No |
| C06 | partial | policy: optionMetrics; bias measures count ties as longest and retain exact proportions (historical pass) | threshold fixtures, catch-all code, differential | category | No dedicated | No dedicated | No | No |
| C07 | partial | run-all: bloom/higher/scenarios | competency and per-class fixtures | category | No dedicated | No dedicated | No | No |
| C08 | partial | run-all: undefinedTerms | first-use, duplicates, cross-file inventory | yes | No dedicated | No dedicated | No | No |
| C09 | stub | run-all: default pending | all language checks | category | No dedicated | No dedicated | No | No |
| C10 | stub | run-all: unconditional fail | structural platform/release, mixing, VRRP | yes | No dedicated | No dedicated | No | Offline structure; external truth separate |
| C11 | partial | run-all: claims.json existence | per-claim sources and sections | yes | No dedicated | No dedicated | No | Offline structure; external truth separate |
| C12 | stub | run-all: default pending | synthetic data detection | yes | No dedicated | No dedicated | No | No |
| C13 | stub | run-all: unconditional fail | PCAP determinism and expectations | yes | No dedicated | No dedicated | No | No |
| C14 | stub | run-all: pending; prior separate mobile regression | real browser fixture and visualization tests | category | No dedicated | No dedicated | No | Browser for runtime |
| C15 | partial | run-all: pending; existing mobile regression historical pass | shorts controls and asset bump | yes | No dedicated | No dedicated | No | Browser for runtime |
| C16 | partial | run-all: Q.grade mutation; historical 74 single-answer tests | empty null vs 0; duplicate behavior; independent grader | yes | No dedicated | No dedicated | No | No |
| C17 | stub | run-all: default pending | internal link gate (currently not in hard list); external advisory | NO | No dedicated | No dedicated | No | External advisory only |
