"""Tests for tools/daily_slot.py: KST slot resolution against the real data/curriculum.json."""
from __future__ import annotations

from datetime import date, datetime, timedelta, timezone

import pytest

from tools.daily_slot import KST, load_curriculum, resolve_slot, slot_exists

CUR = load_curriculum()


def test_utc_2250_is_next_kst_day_am():
    s = resolve_slot(datetime(2026, 12, 6, 22, 50, tzinfo=timezone.utc), CUR)
    assert (s.slot_id, s.date, s.week) == ("w02-d01-am", "2026-12-07", "W02")


def test_utc_0850_is_pm():
    s = resolve_slot(datetime(2026, 12, 7, 8, 50, tzinfo=timezone.utc), CUR)
    assert s.slot_id == "w02-d01-pm"


def test_kst_noon_is_pm():
    assert resolve_slot(datetime(2026, 12, 7, 12, 0, tzinfo=KST), CUR).slot == "pm"


def test_kst_1159_is_am():
    assert resolve_slot(datetime(2026, 12, 7, 11, 59, tzinfo=KST), CUR).slot == "am"


def test_generate_false_week_returns_none():
    assert resolve_slot(datetime(2026, 12, 1, 7, 50, tzinfo=KST), CUR) is None   # W01
    assert resolve_slot(datetime(2027, 3, 23, 7, 50, tzinfo=KST), CUR) is None   # W17


def test_short_and_long_weeks():
    assert resolve_slot(datetime(2026, 12, 31, 7, 50, tzinfo=KST), CUR).slot_id == "w05-d04-am"
    assert resolve_slot(datetime(2027, 1, 10, 17, 50, tzinfo=KST), CUR).slot_id == "w06-d10-pm"


def test_outside_range_returns_none():
    assert resolve_slot(datetime(2027, 7, 20, 7, 50, tzinfo=KST), CUR) is None


def test_curriculum_has_33_contiguous_weeks():
    weeks = CUR["weeks"]
    assert len(weeks) == 33
    for prev, cur in zip(weeks, weeks[1:]):
        assert date.fromisoformat(cur["start"]) == date.fromisoformat(prev["end"]) + timedelta(days=1)


def test_generate_false_set():
    assert {w["week"] for w in CUR["weeks"] if not w["generate"]} == {"W01", "W17", "W18", "W19", "W20", "FINAL"}


def test_naive_datetime_raises():
    with pytest.raises(ValueError):
        resolve_slot(datetime(2026, 12, 7, 7, 50), CUR)


def test_slot_override():
    # 감시 작업이 늦게 돌아 KST 자정 전 23:40이 돼도 pm 회차를 본다
    s = resolve_slot(datetime(2026, 12, 7, 23, 40, tzinfo=KST), CUR, slot="pm")
    assert s.slot_id == "w02-d01-pm"


def test_slot_exists_by_folder_and_branch(tmp_path):
    (tmp_path / "w02-d01-am-ethernet-frame").mkdir()
    assert slot_exists("w02-d01-am", tmp_path, [])
    assert slot_exists("w02-d01-pm", tmp_path, ["refs/heads/feat/lesson-w02-d01-pm-capture"])
    assert not slot_exists("w02-d02-am", tmp_path, ["refs/heads/feat/lesson-w02-d01-pm-capture"])
