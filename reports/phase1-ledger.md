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


## Final ledger — evidence at d11c77e3b6629a4b6171a6ee2e00e12667b5e181

All aggregate checks fail closed on non-PASS. 17 pass + 64 negative fixtures; 97 Node tests pass twice in pinned CI, and C14 four browser fixtures actually executed. Complete means the explicitly scoped check, not an approval of Week 01. Partial is intentional where adapter or semantic coverage remains. Determinism is demonstrated for the aggregate report in one CI environment, not every check in isolation.

| check | state | what exists (file/function) | what is missing/limit | fail-closed? | positive fixture | negative fixtures | determinism verified? | needs network/browser? |
|---|---|---|---|---|---:|---:|---|---|
| C01 | partial | check-contract.C01; run-all schema; contract.test | deep all-file schema and production adapter coverage | Yes | 1 | 3 | Aggregate yes; not isolated | No |
| C02 | partial | check-contract.C02; frozen main contract; Python; contract.test; independent/compare | exhaustive dynamic IDs, behavioral storage/payload; baseline date tied to recorded main | Yes | 1 | 5 | Aggregate yes; not isolated | No |
| C03 | partial | check-contract.C03; production lesson resolver; contract.test | actual navigation to every frozen hash | Yes | 1 | 1 | Aggregate yes; not isolated | Browser |
| C04 | partial | check-structure.C04; Python; structure.test; independent/compare | natural-language explanation/key contradictions and ambiguity; G7 | Yes | 1 | 5 | Aggregate yes; not isolated | No |
| C05 | partial | check-structure.C05; policy.similar; structure.test | semantic plausibility and equivalent paraphrases beyond lexical heuristic | Yes | 1 | 3 | Aggregate yes; not isolated | No |
| C06 | complete | check-structure.C06; policy.optionMetrics; Python; structure.test; independent/compare | structural scope only; not a measure of semantic difficulty | Yes | 1 | 4 | Aggregate yes; not isolated | No |
| C07 | partial | check-structure.C07; structure.test | semantic Bloom classification and topic mismatch G8 | Yes | 1 | 4 | Aggregate yes; not isolated | No |
| C08 | partial | check-structure.C08; structure.test | all prose/terms and undeclared abbreviation inventory | Yes | 1 | 3 | Aggregate yes; not isolated | No |
| C09 | partial | check-contract.C09; source renderer screen; contract.test | actual collapsed reference interaction; prose explanation adequacy | Yes | 1 | 4 | Aggregate yes; not isolated | Browser for UI |
| C10 | partial | check-contract.C10; contract.test | exhaustive platform/release/command/protocol extraction; truth not automatable | Yes | 1 | 5 | Aggregate yes; not isolated | No for structure |
| C11 | partial | check-structure.C11; structure.test | claims.json adapter and complete inventory mapping; source truth separate | Yes | 1 | 2 | Aggregate yes; not isolated | No for structure |
| C12 | partial | check-contract.C12; contract.test | heuristics only; all-field extraction; non-patterned sensitive material | Yes | 1 | 4 | Aggregate yes; not isolated | No |
| C13 | complete | pcap.generate/decode/checkPcap; Python capture parser; pcap.test; independent/compare | supported classic Ethernet IPv4 ICMP fixture only; tshark unavailable | Yes | 1 | 7 | Aggregate yes; not isolated | No |
| C14 | partial | browser.inspect; browser.mjs; browser fixture runner; mutation | 375px/text/keyboard passed; theme/print/PNG/semantic verification not run | Yes | 1 | 3 | Aggregate yes; not isolated | Browser |
| C15 | partial | check-contract.C15; static shorts; existing mobile suite; contract.test | actual asset diff/version adapter; exhaustive runtime contract | Yes | 1 | 4 | Aggregate yes; not isolated | Browser for UI |
| C16 | partial | grader.checkGrader; Python; worker mutant; grader.test; independent/compare; mutation | production empty null vs zero; dedicated duplicate-submission gate not wired into run-all; live Notion not tested | Yes | 1 | 6 | Aggregate yes; not isolated | No (mocked worker) |
| C17 | partial | check-contract.C17; links.collect; contract.test | dynamic/rendered internal link coverage; separate external advisory not executed | Yes | 1 | 1 | Aggregate yes; not isolated | External advisory only |


## Section 10 / Window 0 addendum

See reports/phase1-window0.md for latest actual CI and blockers. C03 direct URL and C09 collapsed refs observed 12/12; C15 actual asset adapter added, latest execution separately reported. C14 extended browser checks still limited; C17 observed 84 selected rendered links, not exhaustive. C01–C17 semantic/adapter limits above still apply unless explicitly superseded.

| Gate | State | Implementation | Limit |
|---|---|---|---|
| C18 | partial, hard gate | check-topology.C18, schema, deriveConfigLines, bundle and runtime-key checks | actual CLI/renderer/PCAP adapters and source truth |
| C19 | partial | version/layer/id/lesson/seed binding | actual per-line CLI and SPOF elimination trace |
| C20 | partial, hard gate | deterministic simulator + link/VLAN mutations, Tier A unit tests | complete feature/adversarial coverage and later-week extension |
| C21 | partial | failure inventory, actual checkpoint weeks, checkpoint and scoped SPOF checks | authored redundancy and regression items |
| C22 | partial | model delivery match and skill metadata structure | actual visualize skill use and renderer integration |
| C23 | partial | canonical claims and UNVERIFIED exclusion | exhaustive extraction, Cisco truth, future authored claims |

All six gates remain fail-closed; no production PASS inferred from synthetic positive fixtures. Human approval pending.
