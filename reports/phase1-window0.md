# Window 0 — Section 10 execution and approval checkpoint

**Phase 1: NOT APPROVED. Content generation remains BLOCKED.** This is a stop report, not a self-approval. PR #17 stays draft/open. Section 10 supersedes prior mapping; AGENTS.md was re-read and remains authoritative. No files under learner-facing data, js, css, visualizations, labs, index, worker or claims.json changed relative to main (GitHub compare verified 0 content files at 2ce6908). No direct Cloudflare operation or deployment.

## Implemented

- Canonical map: scripts/sim/curriculum.json, exactly 28 versions; v01–v16 and v21–v32, v21 predecessor v16. Weeks 17–20 excluded, unchanged. Checkpoints 05, 09, 13, 16, 24, 28, 32. Window 1–7 and separate fresh adversarial review remain gated.
- Tier A model: scripts/sim/model.mjs, tier-a.mjs, pcap.mjs, artifacts.mjs; L2, MAC snapshot aging, flooding/filtering, ARP request/reply path calculation, native VLAN, physical mismatch abstraction, IPv4 LPM/AD/comparable metrics, router-on-a-stick, MAC/TTL rewrite, TCP handshake/UDP annotation, deterministic synthetic capture, link/device faults, path grading, scoped blast radius.
- Schema: scripts/sim/topology.schema.json and schema.mjs, version/predecessor/delta, device/platform, address/VLAN/links, normalized settings, decisions and services. Later-tier device and protocol types deliberately not implemented.
- C18–C23 policy, hard gates C18/C20, 100-point weights as requested, positive/negative fixtures and mutation dispatcher; canonical config setting generation, question binding, artifact loader, checkpoint exact match and coverage, source and shared-document comparison. Normalized positive checks never automatically approve production content.
- Runtime browser extension and asset baseline checks; fresh verifier protocol updated.

## Executed evidence

| Code commit | Actual evidence |
|---|---|
| 2bbcb03 | 128/128 Node twice; 85/85 mutants; 71/71 differential; identical red scores; regression and mobile passed |
| 8913759 | 136/136 Node twice; 85/85 mutants; 71/71 differential; identical red scores; regression and mobile passed |
| dd97951 | 141/141 Node twice; 85/85 mutants; 71/71 differential; identical red scores |
| 86ff628 | 146/146 Node twice; 86/86 mutants; 71/71 differential; identical red scores; regression and mobile passed |
| eb30bd6 | 146/146 Node twice; 86/86 mutants; 71/71 differential; 12/12 direct frozen URLs, 12/12 reference interactions, 84 selected rendered links with 0 broken; visualization browser stage ERROR; identical red scores |
| fe579b4 | 150/150 Node twice; 86/86 mutants; 71/71 differential; same 12/12 URL/ref and 84 link results; visualization stage ERROR; deterministic score SHA-256 519d908e7cebadc2e47dce92bd274b4832f7105a446fffc85cedcd4f3ad361d9 |
| 2ce6908 | Latest code candidate; see actual status below |

Latest code commit 2ce6908: strict CI 46903239639, job 143538295808; completed at report time. Do not infer a pass.

```
Manifest verified: 159 git-blob SHA-1 hashes
{"total":86,"killed":86,"survived":[]}
{"total":71,"agreements":71,"disagreements":[]}
# tests 151
# pass 151
# fail 0
{"status":"EXECUTED","urls":12,"references":12,"links":84,"broken":[],"visualizations":18,"themePass":0,"printPass":0,"pngFallbackPass":18,"pngExport":"NOT RUN"}
# tests 151
# pass 151
# fail 0
{"status":"EXECUTED","urls":12,"references":12,"links":84,"broken":[],"visualizations":18,"themePass":0,"printPass":0,"pngFallbackPass":18,"pngExport":"NOT RUN"}
DETERMINISM {"identical":true,"red":true,"runs":[{"exit":1,"sha256":"f81b0a22dcee7a42b065fef65836e8b818cc8b7fd060d693bf92ee9bc1a3041e","units":12,"weekPass":false,"approved":false},{"exit":1,"sha256":"f81b0a22dcee7a42b065fef65836e8b818cc8b7fd060d693bf92ee9bc1a3041e","units":12,"weekPass":false,"approved":false}]}
```

CI URLs: https://github.com/HoRyun/NetworkLMS/actions/runs/46902889299 and https://github.com/HoRyun/NetworkLMS/actions/runs/46903239639. Strict final enforcement must remain red while human approval and content checks are missing. Unit/mutation success is not equivalent to full harness approval.

## Unresolved / limits

- C01 all-file deep schema, C02 exhaustive dynamic storage and payload behavior, C04/C05/C07 semantic truth and ambiguity, C08 exhaustive first-use, C10/C11 full Cisco claim extraction and independent technical truth, C12 full sensitive-content review, C14 actual PNG export and semantic verification, C16 empty-null existing API conflict and dedicated persistence gate, C17 full dynamic links and external advisory remain incomplete. Existing frozen IDs and APIs are not changed to hide failures.
- C18–C23 validate normalized test artifacts and read-only bundle contracts; no authored topology versions, actual renderer keys/CLI/PCAP integration, actual skill provenance, full question-type validators or verified Cisco claims. New Tier A captures are synthetic model outputs, not real equipment captures. Separate external truth and fresh verifier not run; tshark not available in prior pinned CI.
- MAC age is explicit snapshot arithmetic, not a timer engine; ARP is an algorithmic path check, default forwarding still uses static neighbor inventory. Physical speed/duplex mismatch drops are model simplification. No B/C/D protocols beyond current window. C20 currently expects both link and VLAN mutants on its normalized fixture, future early-week scope adapter must accommodate simpler topology. Seed uniqueness/exact answers checked; actual parameterized variant generation and self-check rubric integration still future work.
- Checkpoint interpretation: no new material in checkpoint exercise, but original specified week's topic retained; no date/number changes. This resolves conflicting instructions without dropping existing curriculum topics.
- Independent fresh-session verifier, repository owner protection configuration, and explicit human approval are mandatory. Do not start Window 1 or merge/deploy.
- External Cloudflare App may auto-run independently; direct Cloudflare work prohibited except feat/notion-learning-log-save. No direct API/deploy invoked.

## Stop state

All 28 topology versions: not started. Weeks 17–20: out of scope. Final wrap-up competency map and portfolio: not started; Window 7 only. No learner content, no approval, no merge. Resume from exact code candidate `2ce6908dde2424cef7ea278582e2e8260680aebf` and this report; read latest CI results and resolve remaining defects within Window 0 before any human approval.
