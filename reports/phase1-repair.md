# Window 0 regression repair — NOT APPROVED

Base `de942246ac231394eff157f6c804ed29af3cae6a`. Separate repair branch; no learner-facing files or baseline regressions changed. No merge or deployment.

- Exact blob-matched Node.js 22.16.0 novel cases: 9/12 → 12/12, identical twice, valid Ethernet padding accepted. Three module hashes verified. Details in phase1-repair.json.
- Exact-source isolated V8 model/checkpoint cases: 10/15 → 15/15, identical twice (ESM linkage adapted; not whole-repository execution). Details in phase1-repair-model.json.
- Added coverage for each normal scenario, meaningful checkpoint faults, missing fixture directories, stale browser evidence, actual Tab reachability, hidden links and image decoding. CI now asserts exact SHA, clean working tree, pinned environment, and fresh deterministic reports. C05/C07 semantics stay NOT RUN. Numeric scoring is not authenticated evidence.
- Full checkout remains unavailable in local sandbox due to GitHub DNS. Full existing suite, Python comparison and actual browser checks must be confirmed in exact-commit CI; no claim of passing them here. Independent review is still required; Window 1 BLOCKED.

Technical basis: RFC 1122 §3.2.1.3 (https://www.rfc-editor.org/rfc/rfc1122.html), RFC 768 Length (https://datatracker.ietf.org/doc/html/rfc768), Cisco Catalyst 6500 IOS 15.2SY VLAN ranges (https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst6500/ios/15-4SY/config_guide/sup2T/15_2_sy_swcg_2T/vlans.html). Tier A is not a real-device emulator.
