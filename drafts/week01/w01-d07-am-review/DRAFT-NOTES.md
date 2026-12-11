# Draft notes: w01-d07-am-review (Task 12)

Written in a cloud session on 2026-12-11 that could not reach www.rfc-editor.org or www.cisco.com.
Nothing in this folder has been checked against a source. Treat every "(RFC ...)" sentence as unverified.
This page adds no new concept; every standard statement reuses a claim that PASSed on an earlier Week 01 page.

## What the PC session still has to do

1. P1: copy the evidence of the reused claims below from their earlier lesson.json files (re-fetch to confirm), into this page's `claims`.
2. Fix any sentence the evidence does not support.
3. `git mv drafts/week01/w01-d07-am-review lessons/`, delete this file and the DRAFT comments, set `timeline.requested`.
4. P5 to P9 as usual. Check that all 11 links in the concept tab's lesson map resolve once Tasks 10 and 11 are in lessons/.

## Claims to reuse (from earlier pages)

- w01-d01-pm-first-hop c1 (RFC 1122): send directly if on the connected network, otherwise to a gateway on it.
- w01-d02-pm-header-rewrite c1 (RFC 1812): router decrements TTL by at least one.
- w01-d02-pm-header-rewrite c2 (RFC 1812): TTL 0 or less, discard and send Time Exceeded.
- w01-d02-pm-header-rewrite c5 (RFC 1812): routers must send Time Exceeded because traceroute depends on it.
- w01-d05-am-wireshark-pair c3 (RFC 792): echo reply reverses source and destination, Type 0.

## Choices made here

- Diagnostic order ping, extended ping, traceroute, capture, show is labelled as this course's procedure, not a standard.
- Lab: three unnamed synthetic faults (mix1 R1 Gi0/0/1 down, mix2 Server return route missing, mix3 Echo filtered); names appear only in the model answer.
- Quiz items 1 and 2 are the "기초" recall items (first hop MAC, header rewrite). Item 5 is the transfer item.
- `monitor capture` lines in the config tab are copied in form from the Task 10 draft and are unconfirmed.
- Browser checks: none run here.
