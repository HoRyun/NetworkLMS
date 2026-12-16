"""Resolve the current curriculum slot (week / day / am|pm) in KST.

Usage:
    python tools/daily_slot.py [--at ISO8601] [--slot am|pm] [--exists]

Prints one JSON line: the slot, or null when no lesson is generated for that
time. With --exists it prints {"slot": {...}, "exists": bool}, where exists
means a lessons/<slot_id>-* folder or a remote feat/lesson-<slot_id>-* branch.
"""
from __future__ import annotations

import argparse
import dataclasses
import json
import subprocess
import sys
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

KST = timezone(timedelta(hours=9))
ROOT = Path(__file__).resolve().parent.parent


@dataclass(frozen=True)
class Slot:
    week: str
    day: str
    slot: str
    slot_id: str
    date: str
    topic: str
    track: str


def load_curriculum(path: Path = Path("data/curriculum.json")) -> dict:
    return json.loads(Path(path).read_text(encoding="utf-8"))


def resolve_slot(now: datetime, curriculum: dict, slot: str | None = None) -> Slot | None:
    if now.tzinfo is None:
        raise ValueError("now must be timezone-aware")
    if slot not in (None, "am", "pm"):
        raise ValueError("slot must be 'am' or 'pm'")
    local = now.astimezone(KST)
    today = local.date()
    which = slot or ("am" if local.hour < 12 else "pm")
    for w in curriculum["weeks"]:
        start = date.fromisoformat(w["start"])
        if start <= today <= date.fromisoformat(w["end"]):
            if not w["generate"]:
                return None
            n = (today - start).days + 1
            return Slot(
                week=w["week"],
                day=f"d{n:02d}",
                slot=which,
                slot_id=f"{w['week'].lower()}-d{n:02d}-{which}",
                date=today.isoformat(),
                topic=w["topic"],
                track=w["track"],
            )
    return None


def slot_exists(slot_id: str, lessons_dir: Path, remote_branches: list[str]) -> bool:
    lessons_dir = Path(lessons_dir)
    if lessons_dir.is_dir() and any(p.is_dir() for p in lessons_dir.glob(f"{slot_id}-*")):
        return True
    prefix = f"feat/lesson-{slot_id}-"
    for b in remote_branches:
        name = b.removeprefix("refs/heads/")
        if name.startswith(prefix):
            return True
    return False


def _remote_branches() -> list[str]:
    out = subprocess.run(
        ["git", "ls-remote", "--heads", "origin"],
        capture_output=True, text=True, check=True, cwd=ROOT,
    ).stdout
    return [line.split("\t", 1)[1].strip() for line in out.splitlines() if "\t" in line]


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--at", help="ISO 8601 time with offset (default: now)")
    ap.add_argument("--slot", choices=["am", "pm"], help="force the slot")
    ap.add_argument("--exists", action="store_true", help="also report whether the slot already exists")
    args = ap.parse_args(argv)
    now = datetime.fromisoformat(args.at) if args.at else datetime.now(KST)
    try:
        s = resolve_slot(now, load_curriculum(ROOT / "data" / "curriculum.json"), args.slot)
    except ValueError as e:
        print(f"error: {e}", file=sys.stderr)
        return 2
    data = dataclasses.asdict(s) if s else None
    if args.exists:
        exists = bool(s) and slot_exists(s.slot_id, ROOT / "lessons", _remote_branches())
        data = {"slot": data, "exists": exists}
    print(json.dumps(data, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
