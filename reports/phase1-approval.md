# Phase 1 approval package — NOT APPROVED

**Human approval: PENDING. Content generation: BLOCKED. PR #17: draft/open; do not merge or deploy.**

Tested harness commit: `d11c77e3b6629a4b6171a6ee2e00e12667b5e181`; frozen main: `21415fc27ccc0cc585acddaf6e920bc90d34f87b`. This approval package is a documentation-only checkpoint after that tested commit. Full implementation is not approved: several C01–C17 production adapters and semantic checks remain incomplete. No Week 01–32 content, UI, visualization, simulator, worker or existing regression was modified.

## A–C: final ledger and execution evidence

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

| Check | Observed passing test-name prefix / suite | Pass fixtures | Fail fixtures |
|---|---|---:|---:|
| C01 | `C01 pass valid.json` / `C01 fail <defect>.json` (contract.test) | 1 | 3 |
| C02 | `C02 pass valid.json` / `C02 fail <defect>.json` (contract.test; independent/compare) | 1 | 5 |
| C03 | `C03 pass valid.json` / `C03 fail <defect>.json` (contract.test) | 1 | 1 |
| C04 | `C04 pass valid.json` / `C04 fail <defect>.json` (structure.test; independent/compare) | 1 | 5 |
| C05 | `C05 pass valid.json` / `C05 fail <defect>.json` (structure.test) | 1 | 3 |
| C06 | `C06 pass valid.json` / `C06 fail <defect>.json` (structure.test; independent/compare) | 1 | 4 |
| C07 | `C07 pass valid.json` / `C07 fail <defect>.json` (structure.test) | 1 | 4 |
| C08 | `C08 pass valid.json` / `C08 fail <defect>.json` (structure.test) | 1 | 3 |
| C09 | `C09 pass valid.json` / `C09 fail <defect>.json` (contract.test) | 1 | 4 |
| C10 | `C10 pass valid.json` / `C10 fail <defect>.json` (contract.test) | 1 | 5 |
| C11 | `C11 pass valid.json` / `C11 fail <defect>.json` (structure.test) | 1 | 2 |
| C12 | `C12 pass valid.json` / `C12 fail <defect>.json` (contract.test) | 1 | 4 |
| C13 | `C13 pass valid.json` / `C13 fail <defect>.json` (pcap.test; independent/compare); actual positive name: echo.json; generator byte matches frozen existing lab | 1 | 7 |
| C14 | `C14 pass valid.json` / `C14 fail <defect>.json` (browser fixture runner; mutation); browser JSON fixture results, not Node unit-test names | 1 | 3 |
| C15 | `C15 pass valid.json` / `C15 fail <defect>.json` (contract.test) | 1 | 4 |
| C16 | `C16 pass valid.json` / `C16 fail <defect>.json` (grader.test; independent/compare; mutation) | 1 | 6 |
| C17 | `C17 pass valid.json` / `C17 fail <defect>.json` (contract.test) | 1 | 1 |

Fixture evidence: 81 files (17 positive, 64 negative), plus 3 additional mutants. CI log job 143285662110 shows 97/97 Node tests passing on each of two runs, including `every check fails aggregate on missing, unknown, error, skipped or not run`. C14 browser accepted 1 positive, rejected 3 negative fixtures with expected reason codes, and tested all 18 existing visualization sessions for 375px overflow, text alternative and keyboard activation. This is narrower than complete visual verification.

## D: red baseline

Unchanged Week 01 fails; 12 sessions, 74 required questions. All 60 commute question rows have 3 options; 42/60 correct choices are longest or tied. C04/C05/C06/C07/C08/C10/C11/C16 produce structural failure reasons. Hard-gate score zero. G1 repeated concept tags are not duplicate runtime IDs; G3 terms exist across combined dictionaries; G5 missing collapsed reference block not established (source renderer exists, runtime interaction not tested); G6 7-question count matches actual runtime for all ten weekday sessions. G7 ambiguity and G8 actual semantic tag/topic mismatch not detected automatically. See reports/phase1-red-baseline.md. Do not interpret a red baseline as complete harness coverage.

## E: mutation

Pinned CI: 67/67 killed (100% of implemented mutants), 0 survivors. Includes C14 real-browser defects, C16 each fixture key, empty/all-wrong, duplicate ID and a production persistence bypass mutant caught by the unchanged mocked regression. The driver uses a temporary known-good fixture and a named defect overlay per run, not a complete production lesson adapter. Undeclared/semantic defects are outside that count. See reports/phase1-mutation.md and CI artifact.

## F: differential, reproducibility and protection

- Differential: 71/71 comparisons agree, 0 unexplained disagreements, for C02/C04/C06/C13/C16 across their fixtures and Week 01 normalized inputs. Python code uses its own arithmetic/validation/PCAP parser. Shared input extraction and observed grade service remain a correlated risk; this is not a fresh independent verifier.
- Determinism: run-all actually executed twice in pinned CI; both exited 1, each generated 12 units and week.pass=false. Both SHA-256: `c0666a2a6de47c31809d66ea462f75aa0ceaa2b563c08dd2fd10287e4032ed97`. Byte-identical score.json; no timestamp embedded. No claim about cross-platform or changed-input reproducibility.
- Manifest: 111 Git-blob SHA-1 file hashes verified. Mixed-PR guard observed 112 harness files, 0 content files. CODEOWNERS added. The guard has not been independently adversarially tested; owner must configure protected required checks/reviews. Manifest can be updated by someone who can modify the harness, so it is not tamper-proof.
- Environment: Node 22.16.0, Python 3.13.5, Playwright 1.56.1, Chromium 141.0.7390.37 actually observed. tshark unavailable. Exact direct dependency and actions pinned; hosted image and complete transitive dependency lock not immutable.
- Fresh-session verifier: NOT RUN by design. Entry/protocol: docs/VERIFIER.md. No reports/phase1-verifier.md findings claimed. Human must authorize after independent review.

## G: approval evidence and remaining blockers

[Strict CI 46830373593](https://github.com/HoRyun/NetworkLMS/actions/runs/46830373593), job 143285662110. Manifest, scope, pinned install, env, mutation, differential and determinism steps all succeeded. Final strict enforcement failed as intended; artifact upload succeeded, artifact ID 15578669782. [Existing Learning checks 46830373660](https://github.com/HoRyun/NetworkLMS/actions/runs/46830373660) succeeded unchanged.

Machine evidence in [CI artifact](https://github.com/HoRyun/NetworkLMS/actions/runs/46830373593/artifacts/15578669782): score.json, score.md, phase1-browser.json, phase1-mutation.json, phase1-differential.json, phase1-determinism.json, phase1-env-ci.json.

NOT RUN / incomplete: C01 exhaustive schema; C02 behavioral/dynamic storage and payload; C03 direct frozen URL browser navigation; C04 semantic answer review; C05 semantic distractors; C07 cognitive/topic semantics; C08 full abbreviation extraction; C09 collapsed reference interaction; C10/C11 exhaustive command/claim adapters and independent Cisco source truth (STRUCTURE ONLY); C12 comprehensive sensitive-material screening; C14 theme/print/PNG/semantic checks; C15 asset version comparison and full runtime UI; C16 dedicated persistence gate and live Notion, plus existing empty-null behavior fails zero requirement; C17 rendered dynamic link coverage and external network advisory. External links listed as NOT RUN (separate advisory), not falsely passed or claimed unreachable without a request. Local git DNS resolution failed; CI supplied actual execution. SKILLS provenance for existing content remains FAIL.

### Approval checklist
- [x] Initial ledger before new harness code.
- [x] Fail-closed policy with all statuses, C17 hard gate.
- [x] Named fixtures for all 17 checks; recorded actual runs.
- [x] Red baseline and actual defect/false-premise map.
- [x] Implemented mutation set killed; coverage gaps documented.
- [x] Differential structural results, deterministic score and pinned CI evidence.
- [x] Manifest/scope guard and CODEOWNERS added.
- [ ] Complete production adapters and semantic gaps.
- [ ] Verify external advisory links separately, if network permits.
- [ ] Independent fresh verifier findings.
- [ ] Confirm protected required review/check configuration.
- [ ] **Human approval: PENDING.**

Stop after G. No Phase 2, no content generation, no merge. The grading system must not be described as fully complete or trustworthy for unattended authoring.


## Superseding scope: Section 10 Window 0

See reports/phase1-window0.md and the appended phase1-ledger.md. Previous Phase 1 evidence is historical. The candidate now includes C18–C23 and Tier A; fresh independent review and explicit human approval remain PENDING. Content generation is BLOCKED.


Latest continuation evidence: reports/phase1-window0.md, section 'Continuation — verified browser and data contract repairs'. All earlier browser failure records are historical; final approval still pending.
