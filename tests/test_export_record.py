"""Tests for tools/export_record.py: stage times, the slowest stage and the study record."""
from __future__ import annotations

import json
from datetime import timedelta
from pathlib import Path

from tools.export_record import STAGES, main, render_record, slowest, stage_durations

ROOT = Path(__file__).resolve().parent.parent
FIXTURE = ROOT / "tests" / "fixtures" / "lesson-ok" / "lesson.json"

FULL = {
    "requested": "2026-12-07T09:00:00+09:00",
    "pr_opened": "2026-12-07T09:40:00+09:00",
    "verified": "2026-12-07T09:55:00+09:00",
    "merged": "2026-12-07T12:55:00+09:00",
    "studied": "2026-12-07T21:00:00+09:00",
}


def _lesson(timeline: dict | None = None) -> dict:
    data = json.loads(FIXTURE.read_text(encoding="utf-8"))
    if timeline is not None:
        data["timeline"] = timeline
    return data


def test_stage_names_in_order():
    assert [name for _, _, name in STAGES] == ["생성", "검증", "승인 대기", "학습까지"]


def test_generation_takes_40_minutes():
    durations = dict(stage_durations({"requested": "2026-12-07T09:00:00+09:00",
                                      "pr_opened": "2026-12-07T09:40:00+09:00"}))
    assert durations["생성"] == timedelta(minutes=40)


def test_empty_value_is_none():
    durations = dict(stage_durations({"requested": "2026-12-07T09:00:00+09:00",
                                      "pr_opened": "2026-12-07T09:40:00+09:00",
                                      "verified": "", "merged": "", "studied": ""}))
    assert durations["검증"] is None
    assert durations["승인 대기"] is None
    assert durations["학습까지"] is None


def test_different_offsets_are_compared_in_absolute_time():
    durations = dict(stage_durations({"requested": "2026-12-07T09:00:00+09:00",
                                      "pr_opened": "2026-12-07T00:10:00+00:00"}))
    assert durations["생성"] == timedelta(minutes=10)


def test_slowest_names_the_longest_stage():
    assert slowest(stage_durations(FULL)) == "학습까지"


def test_slowest_of_empty_timeline_is_none():
    assert slowest(stage_durations({})) is None
    assert slowest(stage_durations({k: "" for k in FULL})) is None


def test_render_has_slowest_stage_and_every_source():
    text = render_record(_lesson(FULL), "3/3", "12월 2일 답변보다 출처가 분명하다.")
    assert "가장 느린 단계" in text
    for claim in _lesson()["claims"]:
        assert claim["source"] in text
        assert claim["text"] in text
    assert "3/3" in text
    assert "12월 2일 답변보다 출처가 분명하다." in text
    assert _lesson()["title"] in text


def test_render_marks_missing_stages():
    text = render_record(_lesson(), "2/3", "비교 없음")
    assert "기록 없음" in text


def test_cli_writes_dated_export(tmp_path):
    lesson_dir = tmp_path / "lessons" / "lesson-ok"
    lesson_dir.mkdir(parents=True)
    (lesson_dir / "lesson.json").write_text(json.dumps(_lesson(FULL), ensure_ascii=False), encoding="utf-8")
    (lesson_dir / "index.html").write_text("<p>x</p>", encoding="utf-8")
    out_dir = tmp_path / "exports"
    rc = main([str(lesson_dir), "--quiz", "3/3", "--comparison", "한 줄 비교", "--out-dir", str(out_dir)])
    assert rc == 0
    out = out_dir / "2026-12-07-lesson-ok.md"
    assert out.is_file()
    assert "가장 느린 단계" in out.read_text(encoding="utf-8")


def test_cli_refuses_without_studied(tmp_path):
    lesson_dir = tmp_path / "lessons" / "lesson-ok"
    lesson_dir.mkdir(parents=True)
    (lesson_dir / "lesson.json").write_text(json.dumps(_lesson(), ensure_ascii=False), encoding="utf-8")
    (lesson_dir / "index.html").write_text("<p>x</p>", encoding="utf-8")
    out_dir = tmp_path / "exports"
    assert main([str(lesson_dir), "--quiz", "3/3", "--comparison", "x", "--out-dir", str(out_dir)]) != 0
    assert not out_dir.exists() or not any(out_dir.iterdir())


def test_cli_removes_record_with_sensitive_value(tmp_path):
    lesson_dir = tmp_path / "lessons" / "lesson-ok"
    lesson_dir.mkdir(parents=True)
    (lesson_dir / "lesson.json").write_text(json.dumps(_lesson(FULL), ensure_ascii=False), encoding="utf-8")
    (lesson_dir / "index.html").write_text("<p>x</p>", encoding="utf-8")
    out_dir = tmp_path / "exports"
    real_ip = ".".join(["10", "20", "30", "40"])  # built at runtime so the repo scan stays clean
    rc = main([str(lesson_dir), "--quiz", "3/3", "--comparison", f"장비 {real_ip}", "--out-dir", str(out_dir)])
    assert rc != 0
    assert not (out_dir / "2026-12-07-lesson-ok.md").exists()
