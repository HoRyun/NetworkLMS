"""Structural checks for the GitHub Actions workflows (PyYAML, no network)."""
from pathlib import Path

import yaml

WF = Path(__file__).resolve().parent.parent / ".github" / "workflows"


def raw(name):
    return (WF / name).read_text(encoding="utf-8")


def load(name):
    return yaml.safe_load(raw(name))


def on(wf):
    # PyYAML reads the bare key `on` as boolean True.
    return wf.get("on", wf.get(True))


def test_verify_has_no_codex_job():
    assert "codex-verdict" not in load("verify.yml")["jobs"]


def test_verify_and_learning_are_reusable():
    for f in ("verify.yml", "learning-checks.yml"):
        assert "workflow_call" in on(load(f))


def test_daily_branches_excluded_from_verify_push():
    assert "!feat/lesson-w*-d*-*" in on(load("verify.yml"))["push"]["branches"]



def test_daily_lesson_is_read_only():
    wf = load("daily-lesson.yml")
    assert wf["permissions"] == {"contents": "read"}
    assert on(wf)["push"]["branches"] == ["feat/lesson-w*-d*-*"]
    assert {"verify", "learning", "daily-scope", "claim-review"} <= set(wf["jobs"])


def test_merge_runs_from_main_tools():
    wf = load("daily-merge.yml")
    assert on(wf)["workflow_run"]["workflows"] == ["Daily lesson"]
    text = raw("daily-merge.yml")
    assert "persist-credentials: false" in text and "--match-head-commit" in text
    assert "daily_scope.py --repo head" in text and "claim_review.py check head/" in text
    assert wf["jobs"]["deploy"]["needs"] == "merge"
    guard = wf["jobs"]["merge"]["if"]
    assert "workflow_run.event == 'push'" in guard
    assert "head_repository.full_name == github.repository" in guard
    assert 'gh pr ready "$PR"' in text and "--remove-label needs-review" in text
    assert text.index('gh pr ready "$PR"') < text.index("gh pr merge")
    assert text.index("--remove-label needs-review") < text.index("gh pr merge")


def test_pages_deploy_serialized():
    assert load("pages-deploy.yml")["concurrency"] == {"group": "pages", "cancel-in-progress": False}


def test_pages_triggers_reusable_deploy():
    wf = load("pages.yml")
    assert on(wf)["push"]["branches"] == ["main"]
    assert wf["jobs"]["deploy"]["uses"] == "./.github/workflows/pages-deploy.yml"


def test_deploy_smoke_is_callable():
    assert set(on(load("deploy-smoke.yml"))) == {"workflow_call", "workflow_dispatch"}


def test_watchdog_crons_map_to_slots():
    text = raw("daily-watchdog.yml")
    assert "50 0 * * *" in text and "50 10 * * *" in text and "--slot" in text


def test_pages_build_checks_out_current_main():
    steps = load("pages-deploy.yml")["jobs"]["build"]["steps"]
    checkout = next(s for s in steps if s.get("uses", "").startswith("actions/checkout"))
    assert checkout["with"]["ref"] == "main"


def test_merge_can_read_run_jobs():
    assert load("daily-merge.yml")["permissions"]["actions"] == "read"


def test_watchdog_skips_null_slot():
    text = raw("daily-watchdog.yml")
    assert "jq -r '.slot'" in text and '"$out" = "null"' not in text
