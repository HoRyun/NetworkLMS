"""Build lessons/index.json, the list the lesson list page reads.

Usage:
    python tools/build_lesson_index.py [--lessons lessons] [--topics data/daily-topics] [--out lessons/index.json]

Every lessons/<slug>/lesson.json becomes one entry. Folders without a readable
lesson.json are skipped. Daily lessons (request "schedule:wNN-dNN-am|pm") get
slot_id, week and slot; their date comes from data/daily-topics/wNN.json, or
from timeline.requested (KST) when that file or day is missing.
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime
from pathlib import Path

if __package__ in (None, ""):  # run as a script: make `tools` importable
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from tools.check_lesson import SCHEDULE_REQUEST_RE  # noqa: E402
from tools.config import LESSONS_DIR, REPO_ROOT  # noqa: E402
from tools.daily_slot import KST  # noqa: E402

SLOT_ORDER = {"pm": 0, "am": 1, "": 2}


def _kst_date(value: object) -> str:
    if not isinstance(value, str) or not value:
        return ""
    try:
        parsed = datetime.fromisoformat(value)
    except ValueError:
        return ""
    if parsed.tzinfo is None:
        return ""
    return parsed.astimezone(KST).date().isoformat()


def _topics_date(topics_dir: Path, week: str, day: str) -> str:
    path = topics_dir / f"{week.lower()}.json"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        for entry in data["days"]:
            if entry["day"] == day:
                date = entry["date"]
                return date if isinstance(date, str) else ""
    except (OSError, ValueError, KeyError, TypeError):
        pass
    return ""


def _entry(folder: Path, topics_dir: Path) -> dict | None:
    try:
        meta = json.loads((folder / "lesson.json").read_text(encoding="utf-8"))
        title = meta["title"]
        request = meta.get("request", "")
        requested = (meta.get("timeline") or {}).get("requested", "")
    except (OSError, ValueError, KeyError, AttributeError, TypeError):
        return None
    slot_id = week = slot = date = ""
    if isinstance(request, str) and SCHEDULE_REQUEST_RE.match(request):
        slot_id = request[len("schedule:"):]
        wk, day, slot = slot_id.split("-")
        week = wk.upper()
        date = _topics_date(topics_dir, wk, day)
    if not date:
        date = _kst_date(requested)
    return {
        "slug": folder.name,
        "title": title,
        "href": f"{folder.name}/",
        "slot_id": slot_id,
        "week": week,
        "date": date,
        "slot": slot,
    }


def build_index(lessons_dir: Path, topics_dir: Path, now: datetime) -> dict:
    entries: list[dict] = []
    if Path(lessons_dir).is_dir():
        for folder in sorted(Path(lessons_dir).iterdir()):
            if folder.is_dir():
                entry = _entry(folder, Path(topics_dir))
                if entry:
                    entries.append(entry)
    entries.sort(key=lambda e: e["slug"])
    entries.sort(key=lambda e: SLOT_ORDER[e["slot"]] if e["date"] else 0)
    entries.sort(key=lambda e: e["date"], reverse=True)  # stable: keeps slot/slug order per date
    entries.sort(key=lambda e: e["date"] == "")  # undated last, still slug order
    return {"generated_at": now.astimezone(KST).isoformat(timespec="seconds"), "lessons": entries}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--lessons", type=Path, default=LESSONS_DIR)
    parser.add_argument("--topics", type=Path, default=REPO_ROOT / "data" / "daily-topics")
    parser.add_argument("--out", type=Path, default=LESSONS_DIR / "index.json")
    args = parser.parse_args(argv)
    index = build_index(args.lessons, args.topics, datetime.now(KST))
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {args.out} ({len(index['lessons'])} lessons)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
