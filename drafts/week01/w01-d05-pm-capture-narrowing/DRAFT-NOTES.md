# Draft notes: w01-d05-pm-capture-narrowing (Task 10)

Written in a cloud session on 2026-12-11 that could not reach www.rfc-editor.org or www.cisco.com.
Nothing in this folder has been checked against a source. Treat every "(RFC ...)" sentence as unverified.

## What the PC session still has to do (plan Page Procedure)

1. P1: fetch RFC 792 and RFC 1122 with `tools/check_lesson.py --fetch-to build/sources`, pick 2 to 4 claims, copy evidence verbatim (20+ characters). Candidates below.
2. Fill `claims` in lesson.json (it is empty now), then fix any page sentence the evidence does not support.
3. Move the folder: `git mv drafts/week01/w01-d05-pm-capture-narrowing lessons/`, delete this file and the `<!-- DRAFT ... -->` and `<!-- DRAFT-TODO ... -->` comments, set `timeline.requested`.
4. P5 to P9 as usual (scan with denylist, check_lesson, pytest, claim review, review.json, index, commit).

## Candidate claims (unverified, check the exact wording)

- c1 RFC 792, Time Exceeded Message: a gateway that finds TTL zero must discard the datagram and may notify the source host with a time exceeded message.
- c2 RFC 792, Destination Unreachable Message: if the destination network is unreachable per the routing tables, the gateway may send a destination unreachable message to the source host.
- c3 RFC 1122, section 3.2.2: an ICMP error message must not be sent as the result of receiving an ICMP error message.
- c4 RFC 1122, Echo item under section 3.2.2: every host must implement an ICMP Echo server function that answers Echo Requests with Echo Replies.

Pages that rely on each claim: concept deep and summary subtabs, quiz items 2 to 4, shorts card 3, viz step 2, visualization.html "왜 있나" and quiz 2.
If c4 fails, rewrite quiz 2's answer text and the deep note "Echo는 호스트의 기본 기능".

## Choices made here

- Capture B is EPC on R1 Gi0/0/1 (no second switch). All EPC commands are labelled unconfirmed.
- Fault select has three options (fixes Minor (k) pattern from Task 4): r1drop (main), srvsilent, returnlost.
- Lab never names the cause of the drop; fixing it is out of scope for Week 01.
- R6: section numbers written as "3.2.2절", never four-part dotted numbers.
- Browser checks: none run here (no Chromium in the cloud session).
