# NetworkLMS — Phase 3a Week 01 independent review

Date: 2026-12-05 KST
Verdict: TARGETED REVISION REQUIRED — concept-stage review; full integration NOT RUN.

## Candidate and scope

- Repository: HoRyun/NetworkLMS
- Branch: content/window1-week01-phase3a
- Exact candidate: f0d00200738d94b59c7c61ee8063bad5df1a773d
- Scoped Phase 2 parent: c33600ddbedff7164a4b4e06eb8069cc8c73ef4e
- Main baseline: 8d4d04aa898ab01a0e138304ac91372f4e96f2f6
- Window 0 owner exception: ea18f34252dac2d4e194ad18e598585e9c30149f. The exception is explicitly documented; independent full execution remains INCONCLUSIVE and content gates are not waived.
- No repository writes, approval, merge, deployment, or subsequent phase authoring performed.

## Independent evidence

Read candidate AGENTS.md, PROGRESS.md, phase2 map report, phase3a report, 47-claim draft JSON, competency map, all 12 network concept records, renderer and index changes. Read the actual into SKILL.md, formats/concept.md, outputs/quiz.md, outputs/shorts.md, UPSTREAM.json. The four skill blobs match upstream jha0313/skills_repo commit 1ca1b0dc8405d5e0b458c72ad91582b143cd67fc under into/ (verified via upstream tree, not merely the author ledger). This proves checked-in provenance, not historical author execution.

Candidate data/into-week-01.js Git blob: dc45485b067c8c019f9c089c08eb6e50bc427dee.

GitHub compare against Phase 2 parent: 3 commits ahead, 0 behind, six changed files: PROGRESS.md, data/into-week-01.js, index.html, js/concept-mastery.js, reports/phase3a-week01-authoring.json, reports/phase3a-week01.md. No quiz bank, worker, simulator, harness, or other course file changes in the diff.

Executed candidate and baseline concept data in an isolated JavaScript function with a fresh globalThis object. Observed all of the following: identical 18 keys (12 network + 6 certification); identical per-record field order; 12/12 required concept field sets nonempty and rewritten; protected fields unchanged; certification records unchanged; previous sources retained; 47/47 unique claim IDs, all linked to their own concept's source list; all 12 sessions have claims; all claims remain NOT RUN and gradingEligible=false. Renderer normalized outside sourceLabels identical; index normalized outside two cache versions identical. This is structural execution, not browser or semantic grading.

## Findings

### P3A-F01 — P1, ambiguous first Ethernet frame (targeted revision)

Location: data/into-week-01.js, w01-d01/am, example, line 9. The statement that the PC's first frame has R1's left MAC as its destination omits the condition that next-hop address resolution is complete, or that the frame specifically carries the TCP/IPv4 packet. Same source at line 61 (w01-d01/pm) explicitly depicts an empty ARP cache and broadcasts first.

Counterexample (standards-derived, not live packet capture): PC 192.0.2.10/24, default next hop 192.0.2.1, remote server 198.51.100.20, ordinary ARP cache miss. First frame for resolution: Ethernet destination ff:ff:ff:ff:ff:ff, ARP target IPv4 192.0.2.1. After reply, the TCP/IPv4 frame uses R1's MAC and remote server IP. With a valid cache, the TCP/IPv4 frame can be sent directly. RFC 826 Packet Generation and Reception support both cases. The original statement is correct when scoped to the first IP/TCP frame, but may teach the wrong answer for the actual first frame of the exchange.

Acceptance: clarify the example's scope and retain both warm/cold-cache cases without changing the network model. Existing protected question and examEnglish at lines 45–53 have similar wording; record it for Phase 3b, preserve IDs and grading contract, and do not edit those fields during the concept-only repair. No need to rebuild harness or rewrite all 12 sessions.

### P3A-F02 — P2, device role for verification commands

Location: w01-d01/am use, line 11. Distinguish S1 (show mac address-table) from R1 (show ip route / show ip arp when appropriate). Catalyst 9300 supports routing when enabled, but an L2-only switch does not necessarily have the remote subnet route or router ARP table. Clarify which device and expected evidence; do not invent CLI output. Cisco platform-specific command syntax itself is supported.

### P3A-F03 — P2, draft source precision

W01-3A-013 describes TCP/UDP headers but links RFC 9293 §3.1, a TCP source. W01-3A-014 separately points to RFC 768 for UDP. Split or narrow claim 013 and keep 014 when preparing the canonical claim inventory in Phase 3d. A linked source in a lesson is not by itself a semantic evidence proof. No grading approval for the 47 draft claims.

## Technical checks

All 12 concept records reviewed at source level. Major mechanisms are generally consistent with the primary sources opened during this review: TCP/IP layering, ARP and IPv6 neighbor discovery, EtherType and Protocol fields, normal routing and TTL, MAC learning and VLAN-scoped flooding, IGMP snooping incl. link-local recommendation, Cisco commands and platform separation, TCP handshake and ICMP echo, capture/display filtering and observation limits. Examples are explicitly synthetic; no actual Cisco CLI or PCAP observations claimed. No P0 finding observed; one scoped P1 wording defect and two P2 improvements above. This is not proof that no further defect exists.

Primary sources consulted (HTML):
- RFC 826 Packet Generation/Reception: https://datatracker.ietf.org/doc/html/rfc826
- RFC 1122: https://datatracker.ietf.org/doc/html/rfc1122
- RFC 791: https://datatracker.ietf.org/doc/html/rfc791
- RFC 1812: https://datatracker.ietf.org/doc/html/rfc1812
- RFC 792: https://datatracker.ietf.org/doc/html/rfc792
- RFC 9293: https://datatracker.ietf.org/doc/html/rfc9293
- RFC 768: https://datatracker.ietf.org/doc/html/rfc768
- RFC 1112: https://datatracker.ietf.org/doc/html/rfc1112
- RFC 4541 §2.1.2: https://datatracker.ietf.org/doc/html/rfc4541
- RFC 4861: https://datatracker.ietf.org/doc/html/rfc4861
- RFC 9000: https://datatracker.ietf.org/doc/html/rfc9000
- RFC 9114: https://datatracker.ietf.org/doc/html/rfc9114
- IANA registries: https://www.iana.org/assignments/protocol-numbers/protocol-numbers.xhtml and https://www.iana.org/assignments/ieee-802-numbers/ieee-802-numbers.xhtml
- Cisco C9300 17.12.x Administering the Device, Table 2 (300s): https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/sys_mgmt/b_1712_sys_mgmt_9300_cg/administering_the_device.html
- Cisco C9300 17.12.x routed ports, ip routing and monitoring: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/configuration_guide/rtng/b_1712_rtng_9300_cg/configuring_ip_unicast_routing.html
- Cisco C9300 17.12.x IGMP commands: https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-12/command_reference/b_1712_9300_cr/ip_multicast_routing.html
- Cisco IOS XE 17.x zone-based firewall: https://www.cisco.com/c/en/us/td/docs/routers/ios/config/17-x/sec-vpn/b-security-vpn/m_sec-zone-pol-fw-xe.html
- Cisco C9300 17.12.x System Management Commands and Troubleshooting the Software Configuration, same version.
- Wireshark User Guide §§4.10 and 6.4: https://www.wireshark.org/docs/wsug_html_chunked/ChCapCaptureFilterSection.html and https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html

## Limits and exit decision

Local command `git ls-remote https://github.com/HoRyun/NetworkLMS.git refs/heads/content/window1-week01-phase3a` failed: Could not resolve host: github.com. No clean local checkout, actual regression suite, 375px browser test or full C01–C23 executed in this session. GitHub Actions branch query returned no runs for this content candidate. Content branch has only learning-checks.yml, not the frozen strict grading workflow/harness; integration remains a later requirement. Prior Window 0 CI must not be reused as proof of content candidate success. Original source renderer is retained; runtime shorts may reuse changed concept text, so the unchanged quiz/shorts files do not prove identical displayed shorts.

The concept-stage review is bounded: repair P3A-F01, optionally clarify F02 together, confirm unchanged protected fields/source links, recheck the two ARP cache conditions, and record F03 for Phase 3d. Do not reopen Window 0, require future-phase artifacts prematurely, or claim Week 01 PASS. Phase 3b–3f remain pending and existing content/release gates apply. Final independent approval not issued.
