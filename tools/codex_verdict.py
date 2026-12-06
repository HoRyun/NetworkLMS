"""Judge lesson claims with the local Codex CLI and check the stored verdicts in CI.

run   (this PC only): fetch each claim's source, ask `codex exec` whether the saved page
      text supports the claim, and write verdicts/<slug>.json.
check (CI):           every changed lesson must have a verdict file whose result is PASS,
                      whose verdicts cover exactly the lesson's claims, and whose
                      lesson_hash matches the lesson folder as committed. Codex is not called.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path
from typing import Callable, Sequence

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from tools.check_lesson import (  # noqa: E402
    _all_lessons,
    _changed_lessons,
    _lessons_dir,
    fetch_and_check,
    http_get,
    load_lesson,
)
from tools.config import REPO_ROOT  # noqa: E402

PROMPTS_DIR = REPO_ROOT / "tools" / "prompts"
PROMPT_FILE = PROMPTS_DIR / "verify-claims.md"
SCHEMA_FILE = PROMPTS_DIR / "verdict-schema.json"
VERDICTS_DIR = REPO_ROOT / "verdicts"
BUILD_DIR = REPO_ROOT / "build"

Runner = Callable[[str, Path, Path], None]


# --- parsing and judging -------------------------------------------------------

def _as_verdict_list(value: object) -> list | None:
    if isinstance(value, list):
        return value
    if isinstance(value, dict) and isinstance(value.get("verdicts"), list):
        return value["verdicts"]
    return None


def parse_verdicts(text: str) -> list[dict]:
    """Return the verdict list from Codex output.

    Accepts the --output-schema shape {"verdicts": [...]} or a bare array, alone or with
    prose around it. When several JSON values appear, the last one wins.
    """
    try:
        found = _as_verdict_list(json.loads(text))
        if found is not None:
            return found
    except ValueError:
        pass

    decoder = json.JSONDecoder()
    last: list | None = None
    i = 0
    while i < len(text):
        if text[i] in "[{":
            try:
                value, end = decoder.raw_decode(text, i)
            except ValueError:
                i += 1
                continue
            found = _as_verdict_list(value)
            if found is not None:
                last = found
            i = end
        else:
            i += 1
    if last is None:
        raise ValueError("no verdict JSON found in Codex output")
    return last


def judge(verdicts: list[dict], claim_ids: list[str]) -> list[str]:
    """Errors for missing, extra or duplicate ids and for any verdict that is not exactly PASS."""
    errs: list[str] = []
    seen: set[str] = set()
    for i, v in enumerate(verdicts):
        if not isinstance(v, dict) or not isinstance(v.get("id"), str):
            errs.append(f"verdict #{i + 1}: not an object with an id")
            continue
        cid = v["id"]
        if cid in seen:
            errs.append(f"{cid}: duplicate verdict")
            continue
        seen.add(cid)
        if cid not in claim_ids:
            errs.append(f"{cid}: verdict for a claim the lesson does not have")
            continue
        if v.get("verdict") != "PASS":
            errs.append(f"{cid}: {v.get('verdict')!r} - {v.get('reason', '')}")
    for cid in claim_ids:
        if cid not in seen:
            errs.append(f"{cid}: no verdict")
    return errs


def lesson_hash(lesson_dir: Path) -> str:
    """SHA-256 over every file in the lesson folder, by relative path, with CRLF read as LF."""
    root = Path(lesson_dir)
    h = hashlib.sha256()
    for f in sorted((p for p in root.rglob("*") if p.is_file()), key=lambda p: p.relative_to(root).as_posix()):
        h.update(f.relative_to(root).as_posix().encode("utf-8") + b"\0")
        h.update(f.read_bytes().replace(b"\r\n", b"\n"))
        h.update(b"\0")
    return h.hexdigest()


# --- running Codex ------------------------------------------------------------

def _codex_bin() -> str:
    exe = shutil.which("codex")
    if not exe:
        raise RuntimeError("codex CLI not found on PATH; install it and run `codex login` first")
    return exe


def codex_exec(prompt: str, out_file: Path, repo: Path) -> None:
    """Run `codex exec` read-only with the verdict schema; the final message lands in out_file."""
    out_file = Path(out_file)
    out_file.parent.mkdir(parents=True, exist_ok=True)
    cmd = [_codex_bin(), "exec", "-s", "read-only", "-C", str(repo),
           "--output-schema", str(SCHEMA_FILE.resolve()), "-o", str(out_file.resolve()),
           "--ephemeral", "-"]
    r = subprocess.run(cmd, input=prompt.encode("utf-8"), capture_output=True)
    if r.returncode != 0:
        tail = r.stderr.decode("utf-8", errors="replace").strip().splitlines()[-5:]
        raise RuntimeError(f"codex exec failed with exit {r.returncode}: " + " | ".join(tail))
    if not out_file.is_file():
        raise RuntimeError("codex exec finished without writing its last message")


def _codex_version() -> str:
    try:
        r = subprocess.run([_codex_bin(), "--version"], capture_output=True, timeout=30)
        return r.stdout.decode("utf-8", errors="replace").strip() or "unknown"
    except (RuntimeError, OSError, subprocess.SubprocessError):
        return "unknown"


def _display_path(p: Path, repo: Path) -> str:
    try:
        return p.resolve().relative_to(repo.resolve()).as_posix()
    except ValueError:
        return p.resolve().as_posix()


def run_verdict(lesson_dir: Path, runner: Runner = codex_exec, *, repo: Path = REPO_ROOT,
                verdicts_dir: Path | None = None, build_dir: Path | None = None,
                fetch: Callable[[str], str] = http_get,
                version: Callable[[], str] = _codex_version) -> dict:
    """Fetch sources, ask Codex, judge, and write verdicts/<slug>.json. Returns the record."""
    lesson_dir = Path(lesson_dir)
    verdicts_dir = Path(verdicts_dir or VERDICTS_DIR)
    build_dir = Path(build_dir or BUILD_DIR)
    data, errs = load_lesson(lesson_dir)
    if errs or data is None:
        raise RuntimeError("lesson is invalid: " + "; ".join(errs))
    slug = data["slug"]
    claim_ids = [c["id"] for c in data["claims"]]

    errs = fetch_and_check(lesson_dir, build_dir / "sources", fetch=fetch)
    if errs:
        raise RuntimeError("sources do not back the evidence, Codex not called: " + "; ".join(errs))

    sources = _display_path(build_dir / "sources" / slug, repo)
    prompt = PROMPT_FILE.read_text(encoding="utf-8").replace("{sources}", sources).replace("{slug}", slug)
    out_file = build_dir / "codex" / f"{slug}.txt"
    out_file.parent.mkdir(parents=True, exist_ok=True)
    if out_file.exists():
        out_file.unlink()
    runner(prompt, out_file, Path(repo))

    verdicts = parse_verdicts(out_file.read_text(encoding="utf-8"))
    problems = judge(verdicts, claim_ids)
    record = {
        "slug": slug,
        "lesson_hash": lesson_hash(lesson_dir),
        "judged_at": datetime.now().astimezone().isoformat(timespec="seconds"),
        "codex_version": version(),
        "verdicts": verdicts,
        "result": "FAIL" if problems else "PASS",
    }
    verdicts_dir.mkdir(parents=True, exist_ok=True)
    (verdicts_dir / f"{slug}.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n",
                                               encoding="utf-8")
    return record


# --- checking stored verdicts -------------------------------------------------

def check(lesson_dirs: list[Path], verdicts_dir: Path | None = None) -> list[str]:
    """Errors for each lesson whose stored verdict is missing, failing, incomplete or stale."""
    verdicts_dir = Path(verdicts_dir or VERDICTS_DIR)
    errs: list[str] = []
    for d in lesson_dirs:
        d = Path(d)
        data, lerrs = load_lesson(d)
        if lerrs or data is None:
            errs.extend(f"{d.name}: {e}" for e in lerrs)
            continue
        slug = data["slug"]
        path = verdicts_dir / f"{slug}.json"
        if not path.is_file():
            errs.append(f"{slug}: no verdict file; run `python tools/codex_verdict.py run lessons/{slug}` on the Codex PC")
            continue
        try:
            record = json.loads(path.read_text(encoding="utf-8"))
        except ValueError:
            errs.append(f"{slug}: verdict file is not valid JSON")
            continue
        if not isinstance(record, dict):
            errs.append(f"{slug}: verdict file is not a JSON object")
            continue
        if record.get("result") != "PASS":
            errs.append(f"{slug}: result is {record.get('result')!r}, not PASS")
        verdicts = record.get("verdicts")
        if not isinstance(verdicts, list):
            errs.append(f"{slug}: verdicts list missing")
        else:
            errs.extend(f"{slug}: {e}" for e in judge(verdicts, [c["id"] for c in data["claims"]]))
        if record.get("lesson_hash") != lesson_hash(d):
            errs.append(f"{slug}: lesson_hash does not match the lesson folder; judge it again after the last edit")
    return errs


# --- CLI ----------------------------------------------------------------------

def _write_summary(rows: list[tuple[str, str, str]]) -> None:
    target = os.environ.get("GITHUB_STEP_SUMMARY")
    if not target:
        return
    lines = ["## Codex verdict check", "", "| lesson | result | detail |", "|---|---|---|"]
    for slug, result, detail in rows:
        lines.append(f"| {slug} | {result} | {detail.replace('|', '/')} |")
    with open(target, "a", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


def main(argv: Sequence[str] | None = None) -> int:
    for s in (sys.stdout, sys.stderr):
        if hasattr(s, "reconfigure"):
            s.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    p_run = sub.add_parser("run", help="judge one lesson with the local Codex CLI")
    p_run.add_argument("lesson_dir")
    p_check = sub.add_parser("check", help="check stored verdicts (CI)")
    p_check.add_argument("lessons", nargs="*", help="lesson folders (default: every lesson)")
    p_check.add_argument("--changed-from", metavar="REF", help="only lessons changed since REF")
    args = ap.parse_args(argv)

    if args.cmd == "run":
        try:
            record = run_verdict(Path(args.lesson_dir))
        except (RuntimeError, ValueError) as e:
            print(f"codex_verdict: {e}", file=sys.stderr)
            return 1
        for v in record["verdicts"]:
            print(f"{v.get('id')}: {v.get('verdict')} - {v.get('reason', '')}")
        print(f"{record['slug']}: {record['result']}")
        return 0 if record["result"] == "PASS" else 1

    root = _lessons_dir()
    if args.lessons:
        dirs = [Path(p) for p in args.lessons]
    elif args.changed_from:
        try:
            dirs = _changed_lessons(root, args.changed_from)
        except (ValueError, subprocess.CalledProcessError) as e:
            print(f"codex_verdict: cannot list changed lessons ({e.__class__.__name__})", file=sys.stderr)
            return 1
    else:
        dirs = _all_lessons(root)
    if not dirs:
        print("codex_verdict: no lesson changes")
        _write_summary([("-", "skip", "no lesson changes")])
        return 0

    rows: list[tuple[str, str, str]] = []
    failed = 0
    for d in dirs:
        errs = check([d])
        if errs:
            failed += 1
            rows.append((d.name, "FAIL", "; ".join(errs)))
            for e in errs:
                print(e)
        else:
            rows.append((d.name, "PASS", "verdict matches the lesson"))
            print(f"{d.name}: ok")
    _write_summary(rows)
    if failed:
        print(f"codex_verdict: {failed} lesson(s) failed", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
