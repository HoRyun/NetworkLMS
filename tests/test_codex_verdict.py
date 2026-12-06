"""Tests for tools/codex_verdict.py. The real codex CLI is never called: a fake runner is injected."""
from __future__ import annotations

import json
import shutil
from pathlib import Path

import pytest

from tools.codex_verdict import check, judge, lesson_hash, parse_verdicts, run_verdict

ROOT = Path(__file__).resolve().parent.parent
FIXTURE_DIR = ROOT / "tests" / "fixtures" / "lesson-ok"

OK = '[{"id":"c1","verdict":"PASS","reason":"r"},{"id":"c2","verdict":"PASS","reason":"r"}]'
OK3 = json.dumps({"verdicts": [{"id": f"c{i}", "verdict": "PASS", "reason": "r"} for i in (1, 2, 3)]})

FIXTURE_PAGE = """<p>The switch floods the frame to all ports in the same VLAN's broadcast domain.</p>
<p>The frame is not forwarded on the port on which it was received.</p>
<p>The switch forwards the frame without changing the destination MAC address.</p>"""


# --- parse_verdicts / judge ---------------------------------------------------

def test_all_pass():
    assert judge(parse_verdicts(OK), ["c1", "c2"]) == []


def test_prose_around_json():
    assert judge(parse_verdicts("Here:\n" + OK + "\nDone."), ["c1", "c2"]) == []


def test_object_wrapper_from_output_schema():
    # codex --output-schema needs an object root, so the schema wraps the array.
    assert judge(parse_verdicts(OK3), ["c1", "c2", "c3"]) == []


def test_brackets_inside_reason_do_not_confuse_parser():
    text = '[{"id":"c1","verdict":"PASS","reason":"see [1] and [2]"}]'
    assert judge(parse_verdicts(text), ["c1"]) == []


def test_unsure_fails():
    assert judge([{"id": "c1", "verdict": "UNSURE", "reason": "x"}], ["c1"])


def test_fail_reason_is_reported():
    errs = judge([{"id": "c1", "verdict": "FAIL", "reason": "page says otherwise"}], ["c1"])
    assert any("c1" in e and "page says otherwise" in e for e in errs)


def test_missing_claim_fails():
    assert any("c2" in e for e in judge(parse_verdicts(OK)[:1], ["c1", "c2"]))


def test_extra_claim_fails():
    assert judge(parse_verdicts(OK), ["c1"])


def test_duplicate_fails():
    dup = [{"id": "c1", "verdict": "PASS", "reason": "r"}, {"id": "c1", "verdict": "PASS", "reason": "r"}]
    assert any("duplicate" in e and "c1" in e for e in judge(dup, ["c1"]))


def test_lowercase_pass_is_not_pass():
    assert judge([{"id": "c1", "verdict": "pass", "reason": ""}], ["c1"])


def test_malformed_items_do_not_crash():
    assert judge([None, "x", {"verdict": "PASS"}], ["c1"])  # type: ignore[list-item]


def test_no_json_raises():
    pytest.raises(ValueError, parse_verdicts, "I think all claims are correct.")


def test_object_without_verdicts_raises():
    pytest.raises(ValueError, parse_verdicts, '{"answer": "PASS"}')


# --- lesson_hash ---------------------------------------------------------------

def _copy_lesson(dest: Path, newline: str = "\n") -> Path:
    dest.mkdir(parents=True)
    for f in FIXTURE_DIR.iterdir():
        text = f.read_text(encoding="utf-8").replace("\r\n", "\n").replace("\n", newline)
        (dest / f.name).write_bytes(text.encode("utf-8"))
    return dest


def test_hash_ignores_crlf(tmp_path):
    lf = _copy_lesson(tmp_path / "lf" / "lesson-ok", "\n")
    crlf = _copy_lesson(tmp_path / "crlf" / "lesson-ok", "\r\n")
    assert (lf / "index.html").read_bytes() != (crlf / "index.html").read_bytes()
    assert lesson_hash(lf) == lesson_hash(crlf)


def test_hash_changes_with_content_and_name(tmp_path):
    a = _copy_lesson(tmp_path / "a" / "lesson-ok")
    h = lesson_hash(a)
    (a / "extra.txt").write_text("x", encoding="utf-8")
    h2 = lesson_hash(a)
    assert h2 != h
    (a / "extra.txt").rename(a / "other.txt")
    assert lesson_hash(a) != h2


# --- run_verdict / check -------------------------------------------------------

@pytest.fixture
def workspace(tmp_path):
    lesson = _copy_lesson(tmp_path / "lessons" / "lesson-ok")
    return {
        "lesson": lesson,
        "verdicts_dir": tmp_path / "verdicts",
        "build_dir": tmp_path / "build",
    }


def fake_runner(output: str):
    calls: list[str] = []

    def runner(prompt: str, out_file: Path, repo: Path) -> None:
        calls.append(prompt)
        out_file.write_text(output, encoding="utf-8")

    runner.calls = calls  # type: ignore[attr-defined]
    return runner


def run(ws, output: str = OK3):
    return run_verdict(ws["lesson"], runner=fake_runner(output), verdicts_dir=ws["verdicts_dir"],
                       build_dir=ws["build_dir"], fetch=lambda u: FIXTURE_PAGE, version=lambda: "codex-cli test")


def test_run_writes_verdict_with_fake_codex(workspace):
    record = run(workspace)
    saved = json.loads((workspace["verdicts_dir"] / "lesson-ok.json").read_text(encoding="utf-8"))
    assert saved == record
    assert saved["result"] == "PASS"
    assert saved["slug"] == "lesson-ok"
    assert saved["lesson_hash"] == lesson_hash(workspace["lesson"])
    assert saved["codex_version"] == "codex-cli test"
    assert "T" in saved["judged_at"] and (saved["judged_at"].endswith("Z") or "+" in saved["judged_at"])
    assert [v["id"] for v in saved["verdicts"]] == ["c1", "c2", "c3"]


def test_run_prompt_names_the_lesson_sources(workspace):
    runner = fake_runner(OK3)
    run_verdict(workspace["lesson"], runner=runner, verdicts_dir=workspace["verdicts_dir"],
                build_dir=workspace["build_dir"], fetch=lambda u: FIXTURE_PAGE, version=lambda: "v")
    assert "build/sources/lesson-ok" in runner.calls[0]
    assert "{slug}" not in runner.calls[0]


def test_run_records_fail_on_unsure(workspace):
    out = OK3.replace('"c2", "verdict": "PASS"', '"c2", "verdict": "UNSURE"')
    assert run(workspace, out)["result"] == "FAIL"


def test_run_stops_before_codex_when_evidence_missing(workspace):
    runner = fake_runner(OK3)
    with pytest.raises(RuntimeError):
        run_verdict(workspace["lesson"], runner=runner, verdicts_dir=workspace["verdicts_dir"],
                    build_dir=workspace["build_dir"], fetch=lambda u: "<p>unrelated</p>", version=lambda: "v")
    assert runner.calls == []
    assert not (workspace["verdicts_dir"] / "lesson-ok.json").exists()


def test_check_passes(workspace):
    run(workspace)
    assert check([workspace["lesson"]], verdicts_dir=workspace["verdicts_dir"]) == []


def test_check_fails_on_hash_mismatch(workspace):
    run(workspace)
    html = workspace["lesson"] / "index.html"
    html.write_text(html.read_text(encoding="utf-8") + "x", encoding="utf-8")
    errs = check([workspace["lesson"]], verdicts_dir=workspace["verdicts_dir"])
    assert any("hash" in e for e in errs)


def test_check_fails_when_verdict_missing(workspace):
    errs = check([workspace["lesson"]], verdicts_dir=workspace["verdicts_dir"])
    assert errs and "lesson-ok" in errs[0]


def test_check_fails_when_result_fail(workspace):
    run(workspace)
    path = workspace["verdicts_dir"] / "lesson-ok.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    data["result"] = "FAIL"
    path.write_text(json.dumps(data), encoding="utf-8")
    assert check([workspace["lesson"]], verdicts_dir=workspace["verdicts_dir"])


def test_check_fails_when_verdicts_edited_by_hand(workspace):
    # result says PASS but a claim was dropped from the list: judge() is re-run against lesson.json.
    run(workspace)
    path = workspace["verdicts_dir"] / "lesson-ok.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    data["verdicts"] = data["verdicts"][:2]
    path.write_text(json.dumps(data), encoding="utf-8")
    assert any("c3" in e for e in check([workspace["lesson"]], verdicts_dir=workspace["verdicts_dir"]))


def test_check_fails_on_broken_verdict_file(workspace):
    workspace["verdicts_dir"].mkdir()
    (workspace["verdicts_dir"] / "lesson-ok.json").write_text("{not json", encoding="utf-8")
    assert check([workspace["lesson"]], verdicts_dir=workspace["verdicts_dir"])
