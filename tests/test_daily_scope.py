"""Tests for tools/daily_scope.py: daily lesson branch scope check."""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

from tools.daily_scope import Change, check_scope

ROOT = Path(__file__).resolve().parent.parent
B = "feat/lesson-w02-d01-am-ethernet-frame"
S = "w02-d01-am-ethernet-frame"
T = b'{"week": "W02"}'


def test_lesson_folder_only_ok():
    assert check_scope(B, [Change(f"lessons/{S}/index.html", "A", b"x", None)]) == []


def test_new_topics_file_ok():
    assert check_scope(B, [Change("data/daily-topics/w02.json", "A", T, None)]) == []


def test_topics_identical_to_main_ok():
    assert check_scope(B, [Change("data/daily-topics/w02.json", "A", T, T)]) == []


def test_topics_differs_from_main_fails():
    assert check_scope(B, [Change("data/daily-topics/w02.json", "A", T, b"{}")])


def test_modifying_existing_topics_fails():
    assert check_scope(B, [Change("data/daily-topics/w02.json", "M", T, b"{}")])


def test_other_week_topics_fails():
    assert check_scope(B, [Change("data/daily-topics/w03.json", "A", T, None)])


def test_rejects_workflow_change():
    assert check_scope(B, [Change(".github/workflows/verify.yml", "M", b"x", b"y")])


def test_rejects_tools_change():
    assert check_scope(B, [Change("tools/claim_review.py", "M", b"x", b"y")])


def test_rejects_other_lesson_folder():
    assert check_scope(B, [Change("lessons/w02-d01-pm-capture/index.html", "A", b"x", None)])


def test_rejects_delete_outside_scope():
    assert check_scope(B, [Change("js/study-ui.js", "D", None, b"x")])


def test_rejects_bad_branch_name():
    assert check_scope(
        "feat/lesson-unknown-unicast-flooding",
        [Change("lessons/unknown-unicast-flooding/a", "A", b"x", None)],
    )


def test_rejects_empty_change_list():
    assert check_scope(B, [])


def test_rename_checks_old_and_new_path():
    # new path in scope, old path outside scope -> violation
    errs = check_scope(B, [Change(f"lessons/{S}/x.py", "R", b"x", None, old_path="tools/x.py")])
    assert errs and any("tools/x.py" in e for e in errs)
    # both paths inside the lesson folder -> ok
    assert check_scope(
        B, [Change(f"lessons/{S}/b.html", "R", b"x", None, old_path=f"lessons/{S}/a.html")]
    ) == []
    # old path in scope, new path outside -> violation
    assert check_scope(B, [Change("tools/y.py", "R", b"x", None, old_path=f"lessons/{S}/a.py")])


def _git(repo, *args):
    subprocess.run(["git", *args], cwd=repo, check=True, capture_output=True)


def _cli(repo):
    return subprocess.run(
        [sys.executable, str(ROOT / "tools" / "daily_scope.py"), "--branch", B,
         "--base", "main", "--repo", str(repo)],
        capture_output=True, text=True,
    )


def test_cli_on_temp_repo(tmp_path):
    repo = tmp_path
    _git(repo, "init", "-b", "main")
    _git(repo, "config", "user.email", "t@example.com")
    _git(repo, "config", "user.name", "t")
    _git(repo, "config", "commit.gpgsign", "false")
    (repo / "README.md").write_text("hi\n")
    _git(repo, "add", "-A")
    _git(repo, "commit", "-m", "init")
    _git(repo, "checkout", "-b", B)
    d = repo / "lessons" / S
    d.mkdir(parents=True)
    (d / "index.html").write_text("<p>x</p>\n")
    _git(repo, "add", "-A")
    _git(repo, "commit", "-m", "lesson")
    r = _cli(repo)
    assert r.returncode == 0 and r.stdout.strip() == "ok", r.stdout + r.stderr
    (repo / "tools").mkdir()
    (repo / "tools" / "x.py").write_text("print(1)\n")
    _git(repo, "add", "-A")
    _git(repo, "commit", "-m", "tools")
    r = _cli(repo)
    assert r.returncode == 1 and "tools/x.py" in r.stdout
