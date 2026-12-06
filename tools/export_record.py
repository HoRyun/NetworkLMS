"""Write a study record for one lesson: claims and sources, time per stage, the slowest stage.

Usage:
    python tools/export_record.py LESSON_DIR --quiz "3/3" --comparison "..."

The record lands in exports/YYYY-MM-DD-<slug>.md (date of timeline.studied) and is checked
with scan_sensitive before the command reports success. Moving it into the vault is a human step.
"""
from __future__ import annotations

import argparse
import sys
from datetime import datetime, timedelta
from pathlib import Path
from typing import Sequence

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from tools import scan_sensitive  # noqa: E402
from tools.check_lesson import load_lesson  # noqa: E402
from tools.config import REPO_ROOT  # noqa: E402

EXPORTS_DIR = REPO_ROOT / "exports"

STAGES = [
    ("requested", "pr_opened", "생성"),
    ("pr_opened", "verified", "검증"),
    ("verified", "merged", "승인 대기"),
    ("merged", "studied", "학습까지"),
]


def _parse(value: object) -> datetime | None:
    if not isinstance(value, str) or not value.strip():
        return None
    return datetime.fromisoformat(value.strip())


def stage_durations(timeline: dict[str, str]) -> list[tuple[str, timedelta | None]]:
    """Time spent in each stage, in STAGES order; None when either end is not recorded."""
    out: list[tuple[str, timedelta | None]] = []
    for start, end, name in STAGES:
        a, b = _parse(timeline.get(start)), _parse(timeline.get(end))
        out.append((name, b - a if a and b else None))
    return out


def slowest(durations: list[tuple[str, timedelta | None]]) -> str | None:
    """Name of the longest recorded stage, or None when no stage is recorded."""
    known = [(d, name) for name, d in durations if d is not None]
    if not known:
        return None
    return max(known, key=lambda x: x[0])[1]


def _fmt(d: timedelta | None) -> str:
    if d is None:
        return "기록 없음"
    sign = "-" if d < timedelta(0) else ""
    minutes = int(abs(d).total_seconds() // 60)
    days, rest = divmod(minutes, 60 * 24)
    hours, mins = divmod(rest, 60)
    parts = [f"{days}일"] if days else []
    if hours:
        parts.append(f"{hours}시간")
    if mins or not parts:
        parts.append(f"{mins}분")
    return sign + " ".join(parts)


def render_record(lesson: dict, quiz_result: str, comparison: str) -> str:
    """Markdown study record: title, claims with sources, stage table, slowest stage, quiz, comparison."""
    durations = stage_durations(lesson.get("timeline") or {})
    lines = [f"# {lesson['title']}", "", f"- 레슨: `{lesson['slug']}`", f"- 요청: {lesson['request']}", "",
             "## 주장과 출처", ""]
    for c in lesson["claims"]:
        lines.append(f"- **{c['id']}** {c['text']}")
        lines.append(f"  - 출처: {c['source']}")
        lines.append(f"  - 근거 문장: \"{c['evidence']}\"")
    lines += ["", "## 단계별 시간", "", "| 단계 | 걸린 시간 |", "|---|---|"]
    lines += [f"| {name} | {_fmt(d)} |" for name, d in durations]
    lines += ["", f"**가장 느린 단계:** {slowest(durations) or '기록 없음'}", "",
              "## 퀴즈 결과", "", quiz_result, "",
              "## 2026-12-02 답변과 비교", "", comparison, ""]
    return "\n".join(lines)


def main(argv: Sequence[str] | None = None) -> int:
    for s in (sys.stdout, sys.stderr):
        if hasattr(s, "reconfigure"):
            s.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("lesson_dir")
    ap.add_argument("--quiz", required=True, help='quiz result, e.g. "3/3"')
    ap.add_argument("--comparison", required=True, help="one line comparing with the 2026-12-02 answer")
    ap.add_argument("--out-dir", default=str(EXPORTS_DIR), help=argparse.SUPPRESS)
    args = ap.parse_args(argv)

    data, errs = load_lesson(Path(args.lesson_dir))
    if errs or data is None:
        print("export_record: lesson is invalid: " + "; ".join(errs), file=sys.stderr)
        return 1
    try:
        studied = _parse((data.get("timeline") or {}).get("studied"))
    except ValueError:
        studied = None
    if studied is None:
        print("export_record: timeline.studied is empty; record the study time first", file=sys.stderr)
        return 1

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / f"{studied.date().isoformat()}-{data['slug']}.md"
    out.write_text(render_record(data, args.quiz, args.comparison), encoding="utf-8")

    if scan_sensitive.main([str(out)]) != 0:
        out.unlink()
        print("export_record: the record holds sensitive values and was removed; fix the inputs", file=sys.stderr)
        return 1
    print(out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
