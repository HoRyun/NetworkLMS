"""Check a Claude claim review (review.json) against its lesson, and render the PR body.

Usage:
    python tools/claim_review.py hash|check|pr-body <lesson_dir>

hash:    print the lesson hash (sha256 of lesson.json, CRLF read as LF).
check:   print one error per line and exit 1, or print "ok".
pr-body: print the pull request body in Markdown.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from datetime import datetime
from pathlib import Path
from typing import Sequence

ATTRIBUTION = "🤖 Generated with [Claude Code](https://claude.com/claude-code)"


def lesson_hash(lesson_dir: Path) -> str:
    """SHA-256 of lesson.json with CRLF read as LF. Other files are not part of the hash."""
    data = (Path(lesson_dir) / "lesson.json").read_bytes().replace(b"\r\n", b"\n")
    return hashlib.sha256(data).hexdigest()


def _iso_with_tz(v: object) -> bool:
    if not isinstance(v, str):
        return False
    try:
        return datetime.fromisoformat(v).tzinfo is not None
    except ValueError:
        return False


def _load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def check(lesson_dir: Path) -> list[str]:
    lesson_dir = Path(lesson_dir)
    path = lesson_dir / "review.json"
    if not path.is_file():
        return ["review.json: file missing"]
    try:
        review = _load_json(path)
    except ValueError:
        return ["review.json: not valid JSON"]
    if not isinstance(review, dict):
        return ["review.json: not a JSON object"]
    try:
        lesson = _load_json(lesson_dir / "lesson.json")
        lesson_ids = [c["id"] for c in lesson["claims"]]
        current_hash = lesson_hash(lesson_dir)
    except (OSError, ValueError, KeyError, TypeError):
        return ["lesson.json: missing or invalid, cannot check the review"]

    errs: list[str] = []
    if review.get("slug") != lesson_dir.name:
        errs.append(f"slug: {review.get('slug')!r} is not the folder name {lesson_dir.name!r}")
    if review.get("lesson_hash") != current_hash:
        errs.append("lesson_hash: does not match lesson.json; review the lesson again after the last edit")
    if not _iso_with_tz(review.get("reviewed_at")):
        errs.append("reviewed_at: must be ISO 8601 with a time zone")

    claims = review.get("claims")
    if not isinstance(claims, list):
        errs.append("claims: list missing")
        return errs
    seen: list[str] = []
    for i, c in enumerate(claims):
        if not isinstance(c, dict) or not isinstance(c.get("id"), str):
            errs.append(f"claims[{i}]: not an object with an id")
            continue
        cid = c["id"]
        seen.append(cid)
        if c.get("verdict") != "PASS":
            errs.append(f"{cid}: verdict {c.get('verdict')!r} is not PASS - {c.get('reason', '')}")
        ev = c.get("evidence")
        if not isinstance(ev, str) or not ev.strip():
            errs.append(f"{cid}: evidence is empty")
    if len(seen) != len(set(seen)) or set(seen) != set(lesson_ids):
        errs.append(f"claims: ids {sorted(seen)} do not match lesson.json ids {sorted(lesson_ids)}")
    return errs


def _cell(v: object) -> str:
    return str(v).replace("|", "/").replace("\r", " ").replace("\n", " ")


def render_pr_body(lesson_dir: Path) -> str:
    lesson_dir = Path(lesson_dir)
    lesson = _load_json(lesson_dir / "lesson.json")
    request = str(lesson.get("request", ""))
    session = request[len("schedule:"):] if request.startswith("schedule:") else request

    lines = [f"회차: {session}", "", "## 주장과 출처", "", "| id | 주장 | 출처 |", "|---|---|---|"]
    for c in lesson.get("claims", []):
        lines.append(f"| {_cell(c.get('id'))} | {_cell(c.get('text'))} | {_cell(c.get('source'))} |")
    lines += ["", "## Claude 검토", ""]

    review = None
    path = lesson_dir / "review.json"
    if path.is_file():
        try:
            review = _load_json(path)
        except ValueError:
            review = None
    if not isinstance(review, dict):
        lines.append("review.json 없음")
    else:
        lines += ["| id | 판정 | 근거 문장 |", "|---|---|---|"]
        for c in review.get("claims", []) if isinstance(review.get("claims"), list) else []:
            if isinstance(c, dict):
                lines.append(f"| {_cell(c.get('id'))} | {_cell(c.get('verdict'))} | {_cell(c.get('evidence'))} |")
        lines += ["", f"브라우저 검사: {_cell(review.get('browser_checks'))}"]
    lines += ["", ATTRIBUTION]
    return "\n".join(lines) + "\n"


def main(argv: Sequence[str] | None = None) -> int:
    for s in (sys.stdout, sys.stderr):
        if hasattr(s, "reconfigure"):
            s.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("cmd", choices=["hash", "check", "pr-body"])
    ap.add_argument("lesson_dir")
    args = ap.parse_args(argv)
    d = Path(args.lesson_dir)
    try:
        if args.cmd == "hash":
            print(lesson_hash(d))
        elif args.cmd == "pr-body":
            sys.stdout.write(render_pr_body(d))
        else:
            errs = check(d)
            if errs:
                print("\n".join(errs))
                return 1
            print("ok")
    except (OSError, ValueError) as e:
        print(f"claim_review: {e.__class__.__name__}: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
