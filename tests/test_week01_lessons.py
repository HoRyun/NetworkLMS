"""Week 01 page set: topics file, page identity, CCNA v2.0 badge, request, timeline, review, quiz text and CDN hosts."""
import html as htmllib
import json
import re
import subprocess
import sys
from datetime import datetime, timedelta

import pytest

from tools.check_lesson import _iso_with_tz
from tools.config import LESSONS_DIR, REPO_ROOT

TOPICS = REPO_ROOT / "data" / "daily-topics" / "w01.json"

EXPECTED = {  # slug: (slot, date, badge label)
    "w01-d01-am-osi-tcpip-request": ("w01-d01-am", "2026-11-30", "기초"),
    "w01-d01-pm-first-hop": ("w01-d01-pm", "2026-11-30", "기초 (1.3·3.1 바탕)"),
    "w01-d02-am-encapsulation": ("w01-d02-am", "2026-12-01", "기초"),
    "w01-d02-pm-header-rewrite": ("w01-d02-pm", "2026-12-01", "기초 (3.1 바탕)"),
    "w01-d03-am-delivery-scope": ("w01-d03-am", "2026-12-02", "기초"),
    "w01-d03-pm-delivery-type": ("w01-d03-pm", "2026-12-02", "기초 (4.7 바탕)"),
    "w01-d04-am-forwarding-decision": ("w01-d04-am", "2026-12-03", "기초 (3.1·4.6 바탕)"),
    "w01-d04-pm-observation-points": ("w01-d04-pm", "2026-12-03", "2.4 · 1.1"),
    "w01-d05-am-wireshark-pair": ("w01-d05-am", "2026-12-04", "2.4"),
    "w01-d05-pm-capture-narrowing": ("w01-d05-pm", "2026-12-04", "2.4"),
    "w01-d06-am-ping-compare": ("w01-d06-am", "2026-12-05", "2.4"),
    "w01-d07-am-review": ("w01-d07-am", "2026-12-06", "2.4 종합 + 기초"),
}
PAGES = sorted(p.name for p in LESSONS_DIR.glob("w01-*") if p.is_dir())
ALLOWED_CDN = {"fonts.googleapis.com", "fonts.gstatic.com", "cdn.jsdelivr.net"}
ANCHOR_RE = re.compile(r"<a\b[^>]*>", re.IGNORECASE)
XMLNS_RE = re.compile(r'\sxmlns(?::\w+)?="[^"]*"')
URL_RE = re.compile(r"(?<![\w.])(?:(https?:)?//)([a-z0-9.-]+\.[a-z]{2,})(?=[/\"')\s?#:])", re.IGNORECASE)


def _topics() -> dict:
    return json.loads(TOPICS.read_text(encoding="utf-8"))


def _html(slug: str, name: str = "index.html") -> str:
    return (LESSONS_DIR / slug / name).read_text(encoding="utf-8")


def _lesson(slug: str) -> dict:
    return json.loads((LESSONS_DIR / slug / "lesson.json").read_text(encoding="utf-8"))


def _loads(html: str) -> list:
    """(scheme, host) of every external URL that is not an <a> link or an xmlns value."""
    return URL_RE.findall(XMLNS_RE.sub("", ANCHOR_RE.sub("", html)))


def _loads_allowed(loads: list) -> bool:
    return all(s == "https:" for s, _ in loads) and {h.lower() for _, h in loads} <= ALLOWED_CDN


def _element(html: str, start: int) -> str:
    """Text of the element that opens at `start`, up to its matching close tag."""
    tag = re.match(r"<([a-zA-Z0-9]+)", html[start:]).group(1)
    depth = 0
    for m in re.finditer(rf"<(/?){tag}\b[^>]*>", html[start:]):
        depth += -1 if m.group(1) else 1
        if depth == 0:
            return html[start:start + m.end()]
    return html[start:]


def test_topics_file():
    data = _topics()
    assert data["week"] == "W01"
    days = data["days"]
    assert [d["day"] for d in days] == [f"d0{i}" for i in range(1, 8)]
    assert [d["date"] for d in days] == [
        "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03",
        "2026-12-04", "2026-12-05", "2026-12-06",
    ]
    slots = {s["id"] for d in days for s in d["slots"]}
    assert slots == {v[0] for v in EXPECTED.values()}


def test_every_page_is_planned():
    assert set(PAGES) == set(EXPECTED)


@pytest.mark.parametrize("slug", PAGES)
def test_page_identity(slug):
    html = _html(slug)
    assert f"var SLUG = '{slug}';" in html
    assert f"scope: 'lesson:{slug}'" in html
    assert 'href="visualization.html"' in html
    assert "var SLUG = 'unknown-unicast-flooding'" not in html
    assert "scope: 'lesson:unknown-unicast-flooding'" not in html
    assert (LESSONS_DIR / slug / "visualization.html").is_file()


@pytest.mark.parametrize("slug", PAGES)
def test_v2_badge(slug):
    label = EXPECTED[slug][2]
    marker = f'data-ccna-v2="{label}"'
    html = _html(slug)
    assert html.count(marker) >= 2
    hero = _element(html, html.index('<section class="lesson-card">'))
    assert marker in hero
    concept_start = html.rindex("<", 0, html.index('id="panel-concept"'))
    assert marker in _element(html, concept_start)


@pytest.mark.parametrize("slug", PAGES)
def test_request_matches_topics(slug):
    slot, date, _ = EXPECTED[slug]
    assert _lesson(slug)["request"] == f"schedule:{slot}"
    day = next(d for d in _topics()["days"] if any(s["id"] == slot for s in d["slots"]))
    assert day["date"] == date


@pytest.mark.parametrize("slug", PAGES)
def test_timeline(slug):
    t = _lesson(slug)["timeline"]
    assert datetime.fromisoformat(t["requested"]).utcoffset() == timedelta(hours=9)
    for key in ("pr_opened", "verified", "merged", "studied"):
        assert isinstance(t[key], str)
        assert t[key] == "" or _iso_with_tz(t[key])


@pytest.mark.parametrize("slug", PAGES)
def test_review_is_current(slug):
    r = subprocess.run([sys.executable, "tools/claim_review.py", "check", f"lessons/{slug}"],
                       cwd=REPO_ROOT, capture_output=True, text=True, encoding="utf-8")
    assert r.returncode == 0, r.stdout + r.stderr


QUIZ_P_RE = re.compile(r"<div data-quiz-item[^>]*>\s*<p>(.*?)</p>", re.S)


def _text(fragment: str) -> str:
    fragment = re.sub(r'<span class="q-kind">.*?</span>', "", fragment, flags=re.S)
    return re.sub(r"\s+", " ", htmllib.unescape(re.sub(r"<[^>]+>", "", fragment))).strip()


@pytest.mark.parametrize("slug", PAGES)
def test_quiz_text_matches_lesson(slug):
    """The question a learner reads is the question lesson.json records, in the same order."""
    page = [_text(p) for p in QUIZ_P_RE.findall(_html(slug))]
    data = [re.sub(r"\s+", " ", q["q"]).strip() for q in _lesson(slug)["quiz"]]
    assert page == data


@pytest.mark.parametrize("slug", PAGES)
@pytest.mark.parametrize("name", ["index.html", "visualization.html"])
def test_cdn_hosts(slug, name):
    """Everything the page loads (src, link href, CSS url()/@import, JS strings) comes over
    https from an allowed CDN. Source links in <a href> and SVG xmlns are not loads."""
    loads = _loads(_html(slug, name))
    assert _loads_allowed(loads), loads


@pytest.mark.parametrize("snippet, ok", [
    ('<script src="https://cdn.jsdelivr.net/npm/x.js"></script>', True),
    ('<a href="https://www.rfc-editor.org/rfc/rfc9293">RFC</a>', True),
    ('<svg xmlns="http://www.w3.org/2000/svg"></svg>', True),
    ('<script src="https://evil.example/x.js"></script>', False),
    ('<link rel="stylesheet" href="http://fonts.googleapis.com/css">', False),
    ("<style>@import url('https://evil.example/a.css');</style>", False),
    ('<style>.x{background:url(//evil.example/a.png)}</style>', False),
    ("<script>fetch('https://evil.example/t')</script>", False),
    ('<img src="https://evil.example/p.png">', False),
])
def test_cdn_rule_catches_loads(snippet, ok):
    assert _loads_allowed(_loads(snippet)) is ok
