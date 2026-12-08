# Phase 3b targeted repair

Reviewed candidate d95f653b56783b10418f6000b264e6536461f47e. Implementation tested aa441fca37e7e8fe0fb67ac67a0be9ad78dffc28. User supplied P1=1, P2=1. Status: REPAIRED — targeted independent recheck pending.

- P3B-F01: W01-D02-AM-Q5. 단편화되지 않은 IPv4 패킷(Protocol=1)에 포함된 ICMP(Internet Control Message Protocol, 인터넷 제어 메시지 프로토콜) Echo Request 전체가 수집됐다. 다음 중 ICMP Echo 메시지 자체의 헤더에 포함되는 필드는? Answer: Type과 Identifier. RFC 792 Echo or Echo Reply Message (pp.14–15) defines the ICMP fields; RFC 791 §3.1 locates Fragment Offset in the surrounding IPv4 header. Both pages reopened. Only this question's semantic wording and feedback changed.
- P3B-F02: all twelve original answer arrays now distinct; 71 key positions changed. Choices, correct index, explanation key, feedback, distractor reasons and misconception metadata permuted together. 344 choice/feedback associations verified. 48 unchanged C04–C07 structural screens clear; maximum per-unit position share 33.33%, longest-key share 37.50%. 74 required IDs preserved; 222 individual wrong-option grade changes and 12 stale r2 lesson resolver rejections pass. Legacy grade, certification, all shorts and rubrics unchanged. Existing study UI regression body in adapted mock DOM: 18 sessions, 197 items, 854 assertions.
- Revision week01-phase3b-20261205-r2 → week01-phase3b-20261205-r3; assessment asset v2 → v3. Added explicit stale-r2 endpoint regression without weakening existing assertions. Previous CI 47377337298 passed regression and mobile-smoke for pre-repair code only. New CI must be checked separately.

No Phase 3c, merge, deployment or task resume. See JSON for exact patterns, source positions, skill pins and limits.
