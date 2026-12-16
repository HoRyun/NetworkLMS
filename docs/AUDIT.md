# Phase 0 audit (partial; not approved)

Base: 21415fc27ccc0cc585acddaf6e920bc90d34f87b (main). GitHub connector retrieved the tree and source; local checkout failed with DNS resolution error. No learner records were accessed. No content edits.

## Runtime contracts

- `academyWeek`: terms dictionary and lessons positional arrays; index 0 is lesson ID, index 8 is original question rows [id, skill, prompt, options[], answerIndex, explanation].
- `academyCommute`: terms dictionary and sessions[lessonId][am|pm], each title/objective/vocabulary/notes/example/drills/quiz. Quiz rows [skill, prompt, pipe-delimited options, answerIndex, explanation].
- `academyIntoWeek01`: keyed by lesson/slot and cert/unit; concept fields, terms, sources, English and recall material.
- `academyEnglish`: vocabulary, english. `academyCertification`: exam, weeks, finalReview, terms, sessions. `academyEvidence`: checkedOn, sources, lessonSources, cases, exam. `academyArchitectureData`: modules, terms, scenarios, refs. Deep schema and all nested fields still require review.
- `js/network-quiz.js` builds weekday required question IDs: original Q01 (am) or Q02 (pm), then uppercase lesson + uppercase slot + Q2–Q7. Index-based IDs must never shift. Weekend uses original IDs. `js/study-content.js` adds APPLY-W01, EXPLAIN-W01 and quality review IDs; certification exact answers stay unchanged.
- Runtime snapshots under reports/baseline: study-contract.json (without optional quality module), recall-with-quality.json (with module: 134 network and 63 certification recall items), other-contract.json (architecture, storage and Notion field inventory). Network overview 12 sessions; certification 6. Word IDs are normalized term strings; passage IDs include original question text. Frozen URLs recorded verbatim; direct browser resolution not executed. Legacy generated practice IDs and all storage scopes still need exhaustive inventory.
- LocalStorage: networklms-study-v1 (scope::id), academy-practice-v1-<track>-<id>, academy-review-links, academy-chatgpt-project-url, academy-architecture-v1, academy-architecture-migrated-v2, viz-theme. Cookie/session authentication separate. Notion request fields: id, slot, date, selections, actualMinutes, understandingLevel, note; worker regrades, uses date|session|id and updates existing row; duplicate existing rows rejected. Property list in other-contract.json. No payload changes.
- Existing CI: node --check js/gemini-panel.js; check-chat-question.mjs; check-notion-save.mjs; check-learning-quality.mjs; check-study-ui.mjs; check-mobile-ui.mjs (Playwright Chromium at 375px). Existing tests unchanged; no local execution.

## Gap findings

| Gap | Evidence / status |
|---|---|
| G1 | Confirmed concept tag, not ID. Runtime ID mechanism above. |
| G2 | All 60 commute rows have 3 choices. Counts of correct answer tied for longest: 40/60 (66.67%); tie included conservatively. Nine of ten sessions exceed 35% position share; d04-am 2/2/2. Some distractors obviously unrelated, e.g. d04-pm IPv4 removal. |
| G3 | All commute vocabulary references resolve in combined academyWeek.terms + academyCommute.terms. All named missing terms exist in week-01.js. ARP duplicates; not a missing glossary term. First-use formatting is a separate failure candidate. |
| G4 | No Cisco implementation evidence in sampled commute rows; full Cisco/platform/release audit of all modules pending. |
| G5 | Commute objects do not contain a reference block; shared renderer/evidence can add references. Cannot conclude that every rendered lesson lacks collapsed references without browser and renderer review. |
| G6 | README seven is correct: one base + six commute rows per session. No README change required. |
| G7 | Read the 60 commute prompts/options/keys. d01-pm row 4: comparison scope and '둘 다 유지될 수 있는' ambiguous; specify same field at both interfaces and no translation. d05-pm row 4: conditional keyed answer valid if packets were actually excluded from this saved capture; other option not defensible under that explicit condition, clarify original file and no recapture. d02-am row 1: TCP data nesting needs IPv4/Ethernet premise; d04-am row 2: 'no more specific match' needs installed default route; d03-pm row 1: replication is possible not unique mechanism; d05-am row 4: assume normal Echo Reply/no address translation. These are review candidates, not proven dual correct answers. Independent full semantic review (including explanations and source conditions) not complete. |
| G8 | Confirmed d02-pm row 3 TTL tagged encapsulation; candidate ttl. Other tag alignment requires independent audit. |
| G9 | Commute notes/quiz lack Bloom and competency metadata and Cisco CLI evidence. Existing separate mastery, standalone visualization and lab are present; not accurate to describe whole application as text-only. Week 01 mastery pending reauthoring. |

## Conflicts and decisions

AGENTS.md requires plausible distractors and stable IDs, not three options; upstream into quiz suggests three, task's stricter four is proposed without changing upstream. Learner-paced shorts override upstream timer per AGENTS.md. Four choices require preserving ID and historical scoring meaning; if choices change, retain history and version evidence. Certification is excluded from Cisco/content rules, but existing regression contracts stay frozen. Empty submission currently returns null (not accepted as a learner submission); harness must distinguish rejected empty input from zero achievement, not change production grading or Notion payload to force zero.

## Outstanding

Complete deep schemas, generated practice ID/storage scope inventory, all skill file and reference review, official Cisco source verification, direct URL resolution, lab generator/expected results, independent semantic review. Phase 0 is partial. No content authoring or deployment approved. Phase 1 must fail closed until outstanding evidence exists.
