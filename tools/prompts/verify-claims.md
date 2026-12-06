You are checking the factual claims of one NetworkLMS lesson against saved source text.

Files (read only, do not change, create or delete anything):
- `{sources}/claims.json`: the claims. Each has `id`, `text` (the claim), `source` (URL) and `evidence` (a sentence quoted from that source).
- `{sources}/<id>.txt`: the plain text of that claim's source page, already downloaded.

For each claim in claims.json:
1. Read only `{sources}/<id>.txt` for that claim. Do not use outside knowledge, other files or the internet.
2. Decide whether that text directly supports the claim's `text`:
   - `PASS`: the text states what the claim says (the evidence sentence alone is enough if it says it).
   - `FAIL`: the text contradicts the claim, or the claim says more than the text does.
   - `UNSURE`: you cannot tell from the text.
3. Give a one-sentence `reason` that points to what the text says.

Output exactly one JSON object and nothing else:
{"verdicts": [{"id": "c1", "verdict": "PASS", "reason": "..."}]}
One entry per claim, same ids as claims.json, verdict spelled exactly PASS, FAIL or UNSURE.
