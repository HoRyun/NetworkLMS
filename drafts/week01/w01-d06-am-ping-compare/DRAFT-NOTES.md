# Draft notes: w01-d06-am-ping-compare (Task 11)

Written in a cloud session on 2026-12-11 that could not reach www.rfc-editor.org or www.cisco.com.
Nothing in this folder has been checked against a source. Treat every "(RFC ...)" sentence as unverified.

## What the PC session still has to do

1. P1: fetch RFC 792 and RFC 1122, pick 2 to 4 claims, copy evidence verbatim (20+ characters). Candidates below.
2. Fill `claims` in lesson.json (empty now), then fix any sentence the evidence does not support.
3. `git mv drafts/week01/w01-d06-am-ping-compare lessons/`, delete this file and the DRAFT comments, set `timeline.requested`.
4. P5 to P9 as usual.

## Candidate claims (unverified)

- c1 RFC 792, Echo or Echo Reply Message: to form an echo reply the source and destination addresses are simply reversed (already PASSed for Task 9; re-review here).
- c2 RFC 1122, Echo item under section 3.2.2: every host must implement an ICMP Echo server function that receives Echo Requests and sends corresponding Echo Replies.
- c3 RFC 1122, same item: the IP source address in an ICMP Echo Reply must be the same as the specific-destination address of the corresponding Echo Request.

Pages that rely on them: concept core note, deep and summary subtabs, quiz items 1 to 3, shorts card 3, viz step 3, visualization.html answer note and quiz 1.
If c3 fails, drop the deep note "응답의 출발지 주소" and summary item 3.

## Choices made here

- The concept assumes R1's default ping source to Server is 198.51.100.1 (the outgoing interface). This is labelled as an assumption; Cisco's rule is unconfirmed.
- 환경 B's fault is a synthetic Echo filter on the Server side; its type is never named. A second comparison (returnroute) removes the Server's route back to 192.0.2.0/24.
- The "web page" check is a synthetic second service used only to show that ping failure is not loss of reachability.
- The Cisco dialog prompts in the config tab ("Target IP address", "Extended commands", "Source address or interface") are model guesses and labelled so; check against the Cisco ping reference or remove.
- Quiz item 5 is the transfer item (reverse-direction ping).
- Browser checks: none run here.
