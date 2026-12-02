# Window 0 regression repair — NOT APPROVED

Base `de942246ac231394eff157f6c804ed29af3cae6a`. Separate repair branch; no learner-facing files or baseline regressions changed. No merge or deployment.

- Exact blob-matched Node.js 22.16.0 novel cases: 9/12 → 12/12, identical twice, valid Ethernet padding accepted. Three module hashes verified. Details in phase1-repair.json.
- Exact-source isolated V8 model/checkpoint cases: 10/15 → 15/15, identical twice (ESM linkage adapted; not whole-repository execution). Details in phase1-repair-model.json.
- Added coverage for each normal scenario, meaningful checkpoint faults, missing fixture directories, stale browser evidence, actual Tab reachability, hidden links and image decoding. CI now asserts exact SHA, clean working tree, pinned environment, and fresh deterministic reports. C05/C07 semantics stay NOT RUN. Numeric scoring is not authenticated evidence.
- Full checkout remains unavailable in local sandbox due to GitHub DNS. Full existing suite, Python comparison and actual browser checks must be confirmed in exact-commit CI; no claim of passing them here. Independent review is still required; Window 1 BLOCKED.

Technical basis: RFC 1122 §3.2.1.3 (https://www.rfc-editor.org/rfc/rfc1122.html), RFC 768 Length (https://datatracker.ietf.org/doc/html/rfc768), Cisco Catalyst 6500 IOS 15.2SY VLAN ranges (https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst6500/ios/15-4SY/config_guide/sup2T/15_2_sy_swcg_2T/vlans.html). Tier A is not a real-device emulator.

## First exact-commit CI and corrective regression
Run 46994424297 / job 143869830281, checkout db7499c0b5114491a9e97fb7231b204150b5ab88: manifest 169, scope/env pinned success, mutations 88/88, differential 72/72, unit tests 168/168 twice, real visualization 18/18, all three report hashes identical. Final approval gate intentionally failed. Expanded hidden-link scan incorrectly rejected 6 valid route types (144 repeated observations): evidence and five default-AM legacy links. The real academy.js and dashboard.js routes were inspected; the verifier now recognizes these aliases without permitting arbitrary fallback routes. New route tests (15/15 locally) and browser probes are required in the next exact-commit run. Source trees checked for pinned into and visualize: 17/17 + 8/8 blob identities matched, including licenses at upstream root. Required sources directly readable; this is not proof of previous authoring use.

## Separate topology reference
Added a Python standard-library, breadth-first forwarding oracle, independent of the primary JavaScript model, integrated into the differential comparison and C18 authored-bundle adapter. This is scoped to loop-free Tier A path and wire fields; MAC state, loops, later tiers and real Cisco behavior remain unverified. A copied wrong TTL is an explicit regression. Full exact-commit CI must establish that this new oracle agrees with the actual primary and preserves all old tests.
