import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from tools.claim_review import check, lesson_hash, render_pr_body  # noqa: E402

SLUG = "w02-d01-am-ethernet-frame"
ATTRIBUTION = "🤖 Generated with [Claude Code](https://claude.com/claude-code)"


def make_lesson(tmp_path, verdicts=("PASS", "PASS", "PASS"), crlf=False):
    d = Path(tmp_path) / SLUG
    d.mkdir(parents=True)
    claims = [{"id": f"c{i}", "text": f"claim {i}", "source": "https://www.rfc-editor.org/rfc/rfc826",
               "evidence": f"evidence sentence number {i} long enough"} for i in (1, 2, 3)]
    lesson = {"slug": SLUG, "title": "t", "request": "schedule:w02-d01-am", "claims": claims,
              "quiz": [], "timeline": {}}
    text = json.dumps(lesson, ensure_ascii=False, indent=2) + "\n"
    if crlf:
        text = text.replace("\n", "\r\n")
    (d / "lesson.json").write_bytes(text.encode("utf-8"))
    review = {"slug": SLUG, "lesson_hash": lesson_hash(d), "reviewed_at": "2026-12-07T07:58:00+09:00",
              "browser_checks": "ran",
              "claims": [{"id": f"c{i}", "verdict": v, "evidence": f"quoted {i}", "reason": "ok"}
                         for i, v in enumerate(verdicts, 1)]}
    (d / "review.json").write_text(json.dumps(review, ensure_ascii=False), encoding="utf-8")
    return d


def edit_review(d, fn):
    p = d / "review.json"
    r = json.loads(p.read_text(encoding="utf-8"))
    fn(r)
    p.write_text(json.dumps(r, ensure_ascii=False), encoding="utf-8")


def test_all_pass_ok(tmp_path):
    assert check(make_lesson(tmp_path)) == []


def test_missing_review(tmp_path):
    d = make_lesson(tmp_path)
    (d / "review.json").unlink()
    assert any("review.json" in e for e in check(d))


def test_bad_json(tmp_path):
    d = make_lesson(tmp_path)
    (d / "review.json").write_text("{", encoding="utf-8")
    assert check(d)


def test_hash_mismatch_after_claim_edit(tmp_path):
    d = make_lesson(tmp_path)
    p = d / "lesson.json"
    data = json.loads(p.read_text(encoding="utf-8"))
    data["claims"][0]["text"] = "changed"
    p.write_text(json.dumps(data), encoding="utf-8")
    assert any("lesson_hash" in e for e in check(d))


def test_hash_ignores_crlf(tmp_path):
    a = make_lesson(tmp_path / "a")
    b = make_lesson(tmp_path / "b", crlf=True)
    assert lesson_hash(a) == lesson_hash(b)


def test_hash_ignores_other_files(tmp_path):
    d = make_lesson(tmp_path)
    h = lesson_hash(d)
    (d / "index.html").write_text("x", encoding="utf-8")
    assert lesson_hash(d) == h


def test_unsure_fails(tmp_path):
    assert check(make_lesson(tmp_path, verdicts=("PASS", "UNSURE", "PASS")))


def test_fail_fails(tmp_path):
    assert check(make_lesson(tmp_path, verdicts=("FAIL", "PASS", "PASS")))


def test_claim_id_mismatch(tmp_path):
    d = make_lesson(tmp_path)
    edit_review(d, lambda r: r["claims"].pop())
    assert check(d)


def test_empty_evidence(tmp_path):
    d = make_lesson(tmp_path)
    edit_review(d, lambda r: r["claims"][0].update(evidence=""))
    assert check(d)


def test_naive_reviewed_at(tmp_path):
    d = make_lesson(tmp_path)
    edit_review(d, lambda r: r.update(reviewed_at="2026-12-07T07:58:00"))
    assert any("reviewed_at" in e for e in check(d))


def test_slug_mismatch(tmp_path):
    d = make_lesson(tmp_path)
    edit_review(d, lambda r: r.update(slug="other"))
    assert any("slug" in e for e in check(d))


def test_pr_body_ends_with_attribution(tmp_path):
    body = render_pr_body(make_lesson(tmp_path))
    assert "| c1 |" in body and "w02-d01-am" in body
    assert body.rstrip().endswith(ATTRIBUTION)


def test_pr_body_without_review(tmp_path):
    d = make_lesson(tmp_path)
    (d / "review.json").unlink()
    body = render_pr_body(d)
    assert "review.json 없음" in body and body.rstrip().endswith(ATTRIBUTION)
