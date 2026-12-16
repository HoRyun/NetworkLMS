"""Tests for tools/check_lesson.py: lesson.json schema, source domains and evidence matching."""
from __future__ import annotations

import copy
import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

from tools.check_lesson import (
    FetchError,
    domain_allowed,
    fetch_and_check,
    html_to_text,
    normalize,
    validate_lesson,
)

ROOT = Path(__file__).resolve().parent.parent
FIXTURE_DIR = ROOT / "tests" / "fixtures" / "lesson-ok"
FIXTURE = FIXTURE_DIR / "lesson.json"

# The fake fetch returns the same page for every URL, so it carries all three
# evidence sentences. Each one is written the way real pages write it: entities,
# curly quotes, line breaks inside the sentence, markup around words.
FIXTURE_PAGE = """<html><head><title>Fixture</title>
<style>p { color: red }</style><script>var x = "not text";</script></head>
<body>
<p>The switch floods&nbsp;the frame
   to all ports in the same VLAN&#8217;s broadcast domain.</p>
<p>The frame is <b>not</b> forwarded on the port on which it was received.</p>
<p>The switch forwards the frame without changing the destination MAC address.</p>
</body></html>"""


def load(path: Path = FIXTURE) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def with_claim(**changes) -> dict:
    data = load()
    data["claims"][0].update(changes)
    return data


def with_quiz(n: int) -> dict:
    data = load()
    data["quiz"] = data["quiz"][:n]
    return data


def copy_fixture(tmp_path: Path, name: str, data: dict | None = None) -> Path:
    dest = tmp_path / name
    dest.mkdir(parents=True)
    (dest / "index.html").write_bytes((FIXTURE_DIR / "index.html").read_bytes())
    (dest / "lesson.json").write_text(json.dumps(data or load(), ensure_ascii=False), encoding="utf-8")
    return dest


# --- validate_lesson ---------------------------------------------------------

def test_fixture_valid():
    assert validate_lesson(load(FIXTURE)) == []


def test_missing_evidence():
    assert any("c1" in e and "evidence" in e for e in validate_lesson(with_claim(evidence="")))


def test_short_evidence():
    assert any("c1" in e and "evidence" in e for e in validate_lesson(with_claim(evidence="too short")))


def test_quiz_needs_three():
    assert validate_lesson(with_quiz(2))


def test_quiz_item_needs_answer():
    data = load()
    data["quiz"][1]["answer"] = "  "
    assert validate_lesson(data)


def test_slug_must_match_folder(tmp_path):
    data = load()
    data["slug"] = "other-name"
    lesson = copy_fixture(tmp_path / "lessons", "lesson-ok", data)
    errs = fetch_and_check(lesson, tmp_path / "out", fetch=lambda u: FIXTURE_PAGE)
    assert any("slug" in e and "folder" in e for e in errs)
    assert validate_lesson(data, folder="lesson-ok")


@pytest.mark.parametrize("slug", ["Lesson", "lesson_ok", "-lesson", "lesson-", "lesson--ok", ""])
def test_bad_slug(slug):
    data = load()
    data["slug"] = slug
    assert any("slug" in e for e in validate_lesson(data))


def test_request_must_be_notion():
    data = load()
    data["request"] = "https://example.com/request"
    assert any("request" in e for e in validate_lesson(data))
    data["request"] = "https://notion.so/abc"
    assert validate_lesson(data) == []


def test_schedule_request_accepted():
    data = load()
    data["request"] = "schedule:w02-d01-am"
    assert validate_lesson(data) == []


@pytest.mark.parametrize("bad", ["schedule:w2-d1-am", "schedule:w02-d01-noon", "schedule:w02-d01-am-x"])
def test_bad_schedule_request_rejected(bad):
    data = load()
    data["request"] = bad
    assert any("request" in e for e in validate_lesson(data))


def test_claim_count_limits():
    data = load()
    data["claims"] = []
    assert validate_lesson(data)
    data = load()
    data["claims"] = [dict(data["claims"][0], id=f"c{i}") for i in range(1, 7)]
    assert validate_lesson(data)


def test_duplicate_claim_id():
    data = load()
    data["claims"][1]["id"] = "c1"
    assert any("duplicate" in e and "c1" in e for e in validate_lesson(data))


def test_claim_source_domain():
    errs = validate_lesson(with_claim(source="https://en.wikipedia.org/wiki/VLAN"))
    assert any("c1" in e and "source" in e for e in errs)


def test_timeline_needs_all_keys_and_time_zone():
    data = load()
    del data["timeline"]["studied"]
    assert any("studied" in e for e in validate_lesson(data))
    data = load()
    data["timeline"]["requested"] = "2026-12-06T09:00:00"
    assert any("requested" in e for e in validate_lesson(data))
    data["timeline"]["requested"] = "yesterday"
    assert any("requested" in e for e in validate_lesson(data))
    data["timeline"]["requested"] = "2026-12-06T00:00:00Z"
    assert validate_lesson(data) == []


def test_wrong_types_do_not_crash():
    for bad in ({}, {"claims": "x", "quiz": None, "timeline": []}, {"claims": [None], "quiz": [1, 2, 3]}):
        assert validate_lesson(copy.deepcopy(bad))


# --- domain / text helpers ---------------------------------------------------

def test_domain_allowed():
    assert domain_allowed("https://www.cisco.com/c/en/us/x.html")
    assert domain_allowed("https://datatracker.ietf.org/doc/rfc7042/")
    assert not domain_allowed("https://cisco.com.example.net/x")
    assert not domain_allowed("http://www.cisco.com/x")


def test_domain_allowed_edge_cases():
    assert domain_allowed("https://cisco.com/x")
    assert domain_allowed("https://WWW.RFC-EDITOR.ORG/rfc/rfc826")
    assert not domain_allowed("https://notcisco.com/x")
    assert not domain_allowed("https://cisco.com@evil.example/x")
    assert not domain_allowed("not a url")
    assert not domain_allowed("")


def test_html_to_text_drops_script_and_style():
    text = html_to_text(FIXTURE_PAGE)
    assert "not text" not in text and "color" not in text
    assert "destination MAC address" in text


def test_normalize():
    assert normalize("  The VLAN’s   frame\n") == "the vlan's frame"
    assert normalize("A &amp; B &#8220;x&#8221;") == 'a & b "x"'


# --- fetch_and_check -------------------------------------------------------

def test_evidence_matches_despite_entities_and_quotes(tmp_path):
    errs = fetch_and_check(FIXTURE_DIR, tmp_path, fetch=lambda u: FIXTURE_PAGE)
    assert errs == []


def test_evidence_missing_names_claim(tmp_path):
    errs = fetch_and_check(FIXTURE_DIR, tmp_path, fetch=lambda u: "<p>unrelated</p>")
    assert errs and "c1" in errs[0]


def test_fetch_error_fails_with_claim_id(tmp_path):
    def boom(u):
        raise FetchError(403)

    errs = fetch_and_check(FIXTURE_DIR, tmp_path, fetch=boom)
    assert any("403" in e and "c1" in e for e in errs)


def test_same_url_fetched_once(tmp_path):
    calls: list[str] = []

    def counting(u):
        calls.append(u)
        return FIXTURE_PAGE

    fetch_and_check(FIXTURE_DIR, tmp_path, fetch=counting)
    urls = {c["source"] for c in load()["claims"]}
    assert len(urls) < 3  # c1 and c3 share a source in the fixture
    assert sorted(calls) == sorted(urls)


def test_writes_source_text_and_claims(tmp_path):
    fetch_and_check(FIXTURE_DIR, tmp_path, fetch=lambda u: FIXTURE_PAGE)
    out = tmp_path / "lesson-ok"
    assert (out / "c1.txt").exists() and (out / "claims.json").exists()
    assert "destination MAC address" in (out / "c3.txt").read_text(encoding="utf-8")
    claims = json.loads((out / "claims.json").read_text(encoding="utf-8"))
    assert [c["id"] for c in claims] == ["c1", "c2", "c3"]


def test_invalid_lesson_is_not_fetched(tmp_path):
    lesson = copy_fixture(tmp_path / "lessons", "lesson-ok", with_quiz(1))
    calls: list[str] = []
    errs = fetch_and_check(lesson, tmp_path / "out", fetch=lambda u: calls.append(u) or FIXTURE_PAGE)
    assert errs and calls == []


# --- CLI ---------------------------------------------------------------------

def run_cli(*args: str, cwd: Path = ROOT, env_extra: dict | None = None) -> subprocess.CompletedProcess:
    env = dict(os.environ, PYTHONIOENCODING="utf-8", **(env_extra or {}))
    return subprocess.run([sys.executable, str(ROOT / "tools" / "check_lesson.py"), *args],
                          capture_output=True, text=True, encoding="utf-8", cwd=cwd, env=env)


def test_cli_no_lessons_exit_zero(tmp_path):
    r = run_cli(env_extra={"NETWORKLMS_LESSONS_DIR": str(tmp_path)})
    assert r.returncode == 0, r.stderr
    assert "no lessons" in r.stdout


def test_cli_explicit_dir_ok_and_bad(tmp_path):
    assert run_cli(str(FIXTURE_DIR)).returncode == 0
    bad = copy_fixture(tmp_path, "lesson-ok", with_quiz(2))
    r = run_cli(str(bad))
    assert r.returncode == 1 and "quiz" in r.stdout + r.stderr
