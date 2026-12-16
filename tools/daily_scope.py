"""Reject a daily lesson branch that changes anything outside its allowed scope.

Allowed: lessons/<slug>/** (slug taken from the branch name), and a new
data/daily-topics/wNN.json (NN = the slug's week) that is absent from the base
or byte-identical to it.

Usage:
    python tools/daily_scope.py --branch <name> --base origin/main [--repo <dir>]

Prints "ok" and exits 0, or one error per line and exits 1. It only runs git
and compares bytes; it never imports or runs code from the branch.
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from dataclasses import dataclass

BRANCH_RE = re.compile(r"^feat/lesson-(w(\d{2})-d\d{2}-(am|pm)-[a-z0-9]+(-[a-z0-9]+)*)$")


@dataclass(frozen=True)
class Change:
    path: str
    status: str
    head: bytes | None
    main: bytes | None
    old_path: str | None = None  # set for renames (status "R"); checked as well as path


def check_scope(branch: str, changes: list[Change]) -> list[str]:
    m = BRANCH_RE.match(branch)
    if not m:
        return [f"branch name does not match feat/lesson-wNN-dNN-am|pm-<topic>: {branch}"]
    slug, week = m.group(1), m.group(2)
    lesson_prefix = f"lessons/{slug}/"
    topics_path = f"data/daily-topics/w{week}.json"

    errors: list[str] = []
    if not changes:
        errors.append("no changed files")
    for c in changes:
        for path in [c.path] + ([c.old_path] if c.old_path else []):
            if path.startswith(lesson_prefix):
                continue
            if path == topics_path and c.status == "A" and (c.main is None or c.main == c.head):
                continue
            errors.append(f"out of scope ({c.status}): {path}")
    return errors


def _git(repo: str, *args: str) -> bytes:
    return subprocess.run(["git", *args], cwd=repo, check=True, capture_output=True).stdout


def _show(repo: str, rev: str, path: str) -> bytes | None:
    r = subprocess.run(["git", "show", f"{rev}:{path}"], cwd=repo, capture_output=True)
    return r.stdout if r.returncode == 0 else None


def read_changes(repo: str, base: str) -> list[Change]:
    raw = _git(repo, "diff", "--name-status", "-z", "-M", f"{base}...HEAD").decode("utf-8")
    parts = [p for p in raw.split("\0") if p != ""]
    changes: list[Change] = []
    i = 0
    while i < len(parts):
        status = parts[i][0]
        if status in ("R", "C"):
            old, new = parts[i + 1], parts[i + 2]
            i += 3
            changes.append(Change(new, status, _show(repo, "HEAD", new), _show(repo, base, new), old))
        else:
            path = parts[i + 1]
            i += 2
            changes.append(Change(path, status, _show(repo, "HEAD", path), _show(repo, base, path)))
    return changes


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--branch", required=True)
    ap.add_argument("--base", required=True)
    ap.add_argument("--repo", default=".")
    args = ap.parse_args(argv)
    errors = check_scope(args.branch, read_changes(args.repo, args.base))
    if errors:
        print("\n".join(errors))
        return 1
    print("ok")
    return 0


if __name__ == "__main__":
    sys.exit(main())
