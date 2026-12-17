# Problem rubrics — DR replication path (AI tutor only)

Do not show, quote or list these elements to the learner. Use them to decide which question to ask next and when to say "통과". Topology and rules: `TUTOR.md`. Accept a different conclusion when the learner states a valid assumption and reasons correctly from it.

Each problem lists: required elements (all needed for "통과"), common wrong turns, hint ladder, practice checks (ask the learner to name these after "통과").

## P1 — One NAS member link down (NAS-A ↔ DSW-A1)

Required:
1. Po10 stays up on the remaining member toward DSW-A2; NAS-A still sees one logical link.
2. Flows hashed to the failed member move to the remaining member; brief loss is possible for those flows only.
3. Aggregate capacity halves; the maximum rate of a single flow does not change (one flow stays on one member).
4. Traffic toward NAS-A that arrives at DSW-A1 crosses the peer link to DSW-A2, because DSW-A1's local member of vPC 10 is down.
5. Replication continues; if it needed more than one link's capacity, the un-replicated backlog grows.

Wrong turns: "replication stops"; "VRRP switches"; "throughput of the replication stream halves" (only if it already used both links via several flows).
Hints: H1 which logical interface does NAS-A send on? · H2 chunk 3 · H3 follow only return traffic arriving at DSW-A1.
Checks: NX-OS `show port-channel summary`, `show vpc`, `show interface ethX/Y`; NAS link status; replication lag on the NAS.

## P2 — DSW-A1 fully down

Required:
1. Po10 loses its DSW-A1 member and stays up via DSW-A2.
2. DSW-A2 sees both peer link and keepalive lost because the peer is actually down; it keeps (or takes) the operational primary role and keeps its vPC ports up.
3. DSW-A1's links to L3-A1 and L3-A2 go down; L3 switches are still reachable through DSW-A2's links.
4. VRRP roles do not change: L3-A1 and L3-A2 still hear each other (over their own peer link and through DSW-A2), and L3-A1 remains Active. Po11 keeps the two DSW-A2 links, so both L3 switches are still reached and both keep forwarding (vPC dual-active).
5. Short loss while LACP removes the member and MAC tables relearn; replication resumes over the remaining path.

Wrong turns: "VRRP fails over"; "dual-active split brain" (only when both switches are alive).
Hints: H1 what does DSW-A2 know about its peer? · H2 chunks 3 and 4 · H3 trace NAS-A → VIP after the failure.
Checks: `show vpc`, `show vpc role`, `show port-channel summary`, `show vrrpv3 brief` (NX-OS).

## P3 — Only peer-keepalive down

Required:
1. No immediate effect on data forwarding: the keepalive link carries no data or synchronization traffic.
2. vPC stays operational while the peer link is up.
3. Risk: if the peer link also fails, the switches cannot confirm the peer is alive; with both down, both may act as primary (dual-active), risking loops or duplicate forwarding.
4. Also: a peer link that goes down will not come back up while keepalive is down.
5. Action: treat as degraded redundancy, restore keepalive promptly, alarm on it.

Wrong turns: "traffic stops"; "secondary suspends vPC ports now" (that happens when the peer link fails and keepalive is up).
Hints: H1 what travels on the keepalive link? · H2 chunk 3 · H3 add one more failure: the peer link.
Checks: `show vpc peer-keepalive`, `show vpc` (NX-OS); syslog.

## P4 — VRRP Active (L3-A1) power loss

Required:
1. Data path first: the DSW pair removes L3-A1's members from Po11, so every flow goes to L3-A2, which was already routing packets sent to the virtual MAC (vPC dual-active). Outbound loss lasts about as long as link-down detection and member removal, not the VRRP timer.
2. Control role: L3-A1 stops advertising; L3-A2 becomes Active after Active_Down_Interval = 3 × advertisement interval + Skew_Time (about 3.6 s with defaults and priority 100). Same VIP and virtual MAC; NAS-A changes nothing. L3-A2 also takes the operational vPC primary role because the peer link and keepalive are both gone.
3. Return path toward 192.0.2.0/24 depends on routing reconvergence: OSPF neighbors of L3-A1 are lost (link-down detection is fast; otherwise dead interval) and routes shift to L3-A2.
4. Loss window = longer of the VRRP takeover (outbound) and routing reconvergence (inbound); the replication TCP connection survives if the outage is within its retransmission tolerance and the firewall session is unchanged.
5. When L3-A1 returns, vPC delay restore keeps its Po11 members down for a while (30 s shown in Cisco sample output) so routing settles first; with preemption on (default) it takes Active back, and preempt delay (`preempt delay minimum` in VRRPv3) can hold that back further.

Wrong turns: "NAS-A must re-ARP to a new MAC"; ignoring the return path; "connection always drops"; "outbound waits the full 3.6 s" (not in a vPC pair).
Hints: H1 how does L3-A2 notice? · H2 chunks 4 and 5 · H3 follow only the reply packet from NAS-B.
Checks: `show vrrpv3 brief`, `show vpc`, `show port-channel summary`, `show ip ospf neighbors`, `show ip route 192.0.2.0/24` (NX-OS); NAS replication log.

## P5 — L3-A1 alive and Active, all its uplinks down

Required:
1. VRRP on Vlan10 still sees L3-A1 as Active (advertisements continue). In the vPC pair the DSW side still hashes part of the flows to L3-A1's Po11 members, whatever the VRRP role.
2. L3-A1 has no direct path toward the DR network; flows that land on L3-A1 detour through L3-A2 only if L3-A1 has a routed path to L3-A2 (OSPF over a VLAN on the peer link, which needs `layer3 peer-router` on many platforms, or a dedicated routed link); otherwise those flows are black-holed while flows hashed to L3-A2 keep working.
3. Fix 1: an L3 path between L3-A1 and L3-A2 with routing, so a peer without uplinks still forwards. In a vPC pair this is the fix that matters, because both peers forward.
4. Fix 2: VRRP tracking that lowers L3-A1's priority moves only the Active role; on its own it does not stop flows hashed to L3-A1. Accept tracking plus a reason it is insufficient alone, or tracking paired with removing L3-A1 from the data path.

Wrong turns: "VRRP fails over automatically"; "OSPF changes the VRRP role"; "tracking alone fixes it" (not in a vPC pair).
Hints: H1 what does VRRP watch? · H2 chunks 4 and 5 · H3 look only at L3-A1's routing table after the failure.
Checks: `show vrrpv3 detail`, `show track`, `show ip route 198.51.100.0/24`, `show ip ospf neighbors`, `show vpc` (NX-OS).

## P6 — Stateful failover on, FW-A1 fails, replication pauses a few seconds then resumes

Required (each hypothesis paired with evidence):
1. Failover detection time (hello and hold time) before FW-A2 takes over → `show failover history`, timestamps in syslog.
2. Neighbors relearn the moved IP/MAC (new Active takes over the same addresses; switches update MAC tables) → switch MAC table and logs.
3. Routing adjacencies through the firewall re-form if the firewall runs OSPF (unless graceful restart is in use) → `show ip ospf neighbors` on L3 switches (NX-OS), route timestamps.
4. TCP retransmission backoff on the replication connection stretches the pause beyond the network recovery time → NAS replication log or packet capture.
5. The connection continued because the session was replicated over the state link → `show conn` on the new Active, session count.

Wrong turns: blaming VRRP; "stateful failover means zero loss".
Hints: H1 list everything that must happen before the first packet passes again · H2 chunks 5 and 6 · H3 only the 2 seconds after FW-A1 stops.
Checks: ASA `show failover`, `show failover history`, `show conn count`; L3 `show ip ospf neighbors` (NX-OS).

## P7 — Circuit upgraded from 1G to 10G, replication throughput unchanged

Required:
1. A single TCP connection cannot send faster than its window ÷ RTT; with a long RTT this cap can sit far below the circuit rate, so a bigger circuit changes nothing.
2. Hypothesis A: window too small (no window scaling, small NAS/host buffers). Evidence: window size seen in a capture or the NAS/OS settings; compute window ÷ RTT and compare with measured throughput.
3. Hypothesis B: loss or retransmissions on the path (drops, MTU problems, a firewall or QoS policer) keep the window small. Evidence: retransmission counters, interface drops, firewall/QoS statistics.
4. A fix paired with each hypothesis (enable window scaling or larger buffers, several parallel replication connections if the product supports it; remove the drop source).

Wrong turns: "the circuit is still the bottleneck"; blaming VRRP/OSPF when the path is healthy; checking only ping.
Hints: H1 what does a sender wait for after sending one window? · H2 chunk 7 example step 4 · H3 compute window ÷ RTT for 64 KB and your measured RTT.
Checks: measured RTT; replication throughput on the NAS; TCP window in a capture; interface and firewall drop counters.

## P8 — Write one single-failure test item: block DSW-A2 ↔ L3-A2

Required:
1. Precondition baseline: replication healthy, lag recorded, VRRP roles, OSPF neighbors, port-channel/vPC state.
2. Procedure with exact action and timestamps (interface shutdown or cable pull), observation window.
3. Expected result stated per layer: the link is one of four Po11 members, so the bundle stays up on three; no vPC role change; no VRRP role change; no OSPF change; loss none or brief and bounded; replication continues.
4. Confirmation commands per device (NX-OS show interface, show port-channel summary, show vpc, show vrrpv3 brief, show ip ospf neighbors; replication lag).
5. Rollback procedure and a measurable pass criterion (for example, loss under a stated number of seconds, no role change, lag back to baseline within a stated time).

Wrong turns: no baseline; no rollback; pass criteria that cannot be measured; expecting a VRRP switch.
Hints: H1 what would you record before pulling the cable? · H2 chunks 3–7 · H3 write only the "expected result" column first.
Checks: the learner names the commands; numbers are theirs to justify.

## P9 — (Assumed) Active/Active firewalls, request via FW-A1, reply via FW-A2

Required:
1. A stateful firewall that did not see the session's start drops the reply (no matching session; TCP state check).
2. Symptom: connection setup fails or stalls although routing looks fine.
3. Condition 1: make paths symmetric per flow (routing design so each flow uses the same unit both ways).
4. Condition 2: use a feature that shares or redirects state for asymmetric paths (for ASA Active/Active, asymmetric routing groups; for clusters, flow ownership redirection) — verify against the product guide.

Wrong turns: "asymmetric is always fine"; "only ACLs matter".
Hints: H1 what does FW-A2 have in its session table for this connection? · H2 chunks 5 and 6 · H3 trace only the SYN and the SYN-ACK.
Checks: ASA `show conn`, `show asp drop` counters, routing tables on both sides.

## P10 — Per-VLAN VRRP split (Vlan10 Active on L3-A1, Vlan20 Active on L3-A2), L3-A2 fails

Required:
1. Vlan20 is affected: L3-A1 becomes Active for Vlan20 after its down interval and sends gratuitous ARP; hosts keep the same gateway.
2. Vlan10 forwarding is unaffected (already on L3-A1) but has lost its backup; no redundancy until L3-A2 returns.
3. Reason for the design: in a non-vPC pair it shares load so neither switch idles. In this vPC pair both switches already forward, so the split mainly spreads the Active role (advertisements, ARP for the VIP); the learner should notice this difference.
4. Note on naming: if "mVRRP" means groups bound to one management group, all bound groups switch together; confirm which meaning the product uses.

Wrong turns: "both VLANs drop"; "nothing happens".
Hints: H1 which VLAN's Active disappeared? · H2 chunk 4 · H3 look at Vlan10 only, then Vlan20 only.
Checks: `show vrrpv3 brief` per VLAN (NX-OS).
