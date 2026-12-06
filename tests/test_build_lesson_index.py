from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path

from tools.build_lesson_index import build_index
from tools.daily_slot import KST

NOW = datetime(2026, 12, 8, 9, 0, tzinfo=KST)


def make_lesson(lessons: Path, slug: str, request: str, requested: str = "2026-12-07T09:00:00+09:00") -> None:
    d = lessons / slug
    d.mkdir(parents=True)
    (d / "index.html").write_text("<p>x</p>", encoding="utf-8")
    (d / "lesson.json").write_text(
        json.dumps({"slug": slug, "title": f"T {slug}", "request": request,
                    "timeline": {"requested": requested}}),
        encoding="utf-8",
    )


def make_topics(topics: Path) -> None:
    topics.mkdir(parents=True, exist_ok=True)
    days = [
        {"day": "d01", "date": "2026-12-07", "title": "a", "slots": []},
        {"day": "d02", "date": "2026-12-08", "title": "b", "slots": []},
    ]
    (topics / "w02.json").write_text(json.dumps({"week": "W02", "topic": "t", "days": days}), encoding="utf-8")


def test_sorted_newest_first_pm_before_am(tmp_path):
    lessons, topics = tmp_path / "lessons", tmp_path / "topics"
    make_topics(topics)
    for sid in ("w02-d01-am", "w02-d01-pm", "w02-d02-am"):
        make_lesson(lessons, f"{sid}-x", f"schedule:{sid}")
    idx = build_index(lessons, topics, NOW)
    assert [e["slot_id"] for e in idx["lessons"]] == ["w02-d02-am", "w02-d01-pm", "w02-d01-am"]
    assert idx["generated_at"].endswith("+09:00")
    first = idx["lessons"][0]
    assert (first["week"], first["slot"]) == ("W02", "am")


def test_date_from_topics_file(tmp_path):
    lessons, topics = tmp_path / "lessons", tmp_path / "topics"
    make_topics(topics)
    make_lesson(lessons, "w02-d02-am-x", "schedule:w02-d02-am", requested="2026-12-07T23:00:00+09:00")
    assert build_index(lessons, topics, NOW)["lessons"][0]["date"] == "2026-12-08"


def test_date_falls_back_to_requested_kst(tmp_path):
    lessons, topics = tmp_path / "lessons", tmp_path / "topics"
    make_topics(topics)
    # no w03 file, and w02 has no d09 day
    make_lesson(lessons, "w03-d01-am-x", "schedule:w03-d01-am", requested="2026-12-07T20:00:00+00:00")
    make_lesson(lessons, "w02-d09-pm-x", "schedule:w02-d09-pm", requested="2026-12-06T21:00:00+09:00")
    by = {e["slot_id"]: e["date"] for e in build_index(lessons, topics, NOW)["lessons"]}
    assert by == {"w03-d01-am": "2026-12-08", "w02-d09-pm": "2026-12-06"}


def test_non_daily_lesson_listed(tmp_path):
    lessons, topics = tmp_path / "lessons", tmp_path / "topics"
    make_topics(topics)
    make_lesson(lessons, "manual", "https://www.notion.so/x", requested="2026-12-06T21:00:00+09:00")
    make_lesson(lessons, "w02-d01-am-x", "schedule:w02-d01-am")
    make_lesson(lessons, "undated", "https://www.notion.so/y", requested="")
    idx = build_index(lessons, topics, NOW)["lessons"]
    assert [e["slug"] for e in idx] == ["w02-d01-am-x", "manual", "undated"]
    manual = idx[1]
    assert (manual["slot_id"], manual["week"], manual["slot"], manual["date"]) == ("", "", "", "2026-12-06")
    assert idx[2]["date"] == ""


def test_malformed_requested_gives_empty_date(tmp_path):
    lessons = tmp_path / "lessons"
    make_lesson(lessons, "a", "https://www.notion.so/x", requested="not-a-date")
    make_lesson(lessons, "b", "https://www.notion.so/x", requested="2026-12-06T21:00:00")
    assert [e["date"] for e in build_index(lessons, tmp_path / "none", NOW)["lessons"]] == ["", ""]


def test_missing_or_broken_lesson_json_skipped(tmp_path):
    lessons, topics = tmp_path / "lessons", tmp_path / "topics"
    make_lesson(lessons, "ok", "https://www.notion.so/x")
    (lessons / "nojson").mkdir()
    (lessons / "broken").mkdir()
    (lessons / "broken" / "lesson.json").write_text("{nope", encoding="utf-8")
    (lessons / "index.html").write_text("x", encoding="utf-8")
    assert [e["slug"] for e in build_index(lessons, topics, NOW)["lessons"]] == ["ok"]


def test_missing_lessons_dir(tmp_path):
    assert build_index(tmp_path / "nope", tmp_path, NOW)["lessons"] == []


def test_href_is_slug_folder(tmp_path):
    lessons = tmp_path / "lessons"
    make_lesson(lessons, "w02-d01-am-ethernet-frame", "schedule:w02-d01-am")
    idx = build_index(lessons, tmp_path / "topics", NOW)
    assert idx["lessons"][0]["href"] == "w02-d01-am-ethernet-frame/"
    assert idx["lessons"][0]["title"] == "T w02-d01-am-ethernet-frame"
