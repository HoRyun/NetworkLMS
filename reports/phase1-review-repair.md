# W0 independent review targeted repair — NOT APPROVED

Review base e36b61eb49a9f6af15c228f3bd069f651a7a91f4. Scope limited to W0-F01–F04; no learning content, UI, scoring threshold, main/PR or deployment changes.

- F01 router device-wide local delivery before transit TTL decrement, standard-derived expected path/TTL checks. F02 reject /24–/30 network/broadcast assigned endpoints, retain /31 and /32 address exceptions. Isolated V8 execution: 4/8 before → 8/8 after.
- F03 catch-all aliases and legitimate sentence controls: 3/6 → 6/6 isolated V8 checks. F04 multi-wrong mutant: survived before, detected after; good grade accepted both times. Actual incomplete-selection regression added.
- Full exact-commit CI, Python differential, schema and browser tests required; not claimed passed in this report. Scope of current repair fixed to four findings. Further unrelated issues require severity/current-window relevance triage.

Technical references: RFC 1812 §5.2.3; RFC 1122 §3.2.1.3; RFC 3021. No claim of exhaustive proof or independent approval. Window 1 remains BLOCKED pending existing approval process.
