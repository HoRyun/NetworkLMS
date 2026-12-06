"""The lesson list page fits 375x812, logs no errors, and shows an empty state."""
from __future__ import annotations

import functools
import json
import os
import shutil
import threading
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import pytest
from playwright.sync_api import Page, expect

from tests.e2e.test_mobile import overflow_px
from tools.build_lesson_index import build_index
from tools.config import LESSONS_DIR
from tools.daily_slot import KST

REMOTE = bool(os.environ.get("LESSON_BASE_URL"))


class _Quiet(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):  # noqa: A002
        pass


def _serve(directory: Path):
    server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(_Quiet, directory=str(directory)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def _make_lesson(root: Path, slug: str, title: str, request: str) -> None:
    d = root / slug
    d.mkdir(parents=True)
    (d / "lesson.json").write_text(
        json.dumps({"slug": slug, "title": title, "request": request,
                    "timeline": {"requested": "2026-12-07T09:00:00+09:00"}}),
        encoding="utf-8",
    )


def _site(tmp_path: Path, index: dict | None) -> Path:
    lessons = tmp_path / "lessons"
    lessons.mkdir()
    shutil.copy(LESSONS_DIR / "index.html", lessons / "index.html")
    if index is not None:
        (lessons / "index.json").write_text(json.dumps(index), encoding="utf-8")
    return tmp_path


@pytest.fixture
def local_url(request, tmp_path):
    def start(index):
        server = _serve(_site(tmp_path, index))
        request.addfinalizer(lambda: (server.shutdown(), server.server_close()))
        return f"http://127.0.0.1:{server.server_address[1]}/lessons/"
    return start


def _errors(page: Page) -> list[str]:
    errors: list[str] = []
    page.on("console", lambda m: errors.append(f"console: {m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
    return errors


@pytest.mark.skipif(REMOTE, reason="local fixture mode only")
def test_list_fits_phone_and_links(page: Page, local_url, tmp_path):
    src = tmp_path / "src"
    _make_lesson(src, "w02-d01-am-ethernet-frame", "이더넷 프레임", "schedule:w02-d01-am")
    _make_lesson(src, "w02-d01-pm-mac-table", "MAC 주소 테이블", "schedule:w02-d01-pm")
    index = build_index(src, tmp_path / "topics", datetime(2026, 12, 7, 9, tzinfo=KST))
    errors = _errors(page)
    page.goto(local_url(index), wait_until="load")
    page.wait_for_load_state("networkidle")
    expect(page.locator("a[href$='/']:not([href='../'])")).to_have_count(2)
    assert overflow_px(page) == 0
    assert errors == []


@pytest.mark.skipif(REMOTE, reason="local fixture mode only")
def test_today_lessons_get_cards(page: Page, local_url):
    today = page.evaluate("new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Seoul'}).format(new Date())")
    entry = {"slug": "s", "title": "오늘 레슨", "href": "s/", "slot_id": "", "week": "", "date": today, "slot": "am"}
    page.goto(local_url({"lessons": [entry]}), wait_until="load")
    expect(page.locator("#today a.card")).to_have_count(1)


@pytest.mark.skipif(REMOTE, reason="local fixture mode only")
def test_empty_list_shows_empty_state(page: Page, local_url):
    errors = _errors(page)
    page.goto(local_url({"lessons": []}), wait_until="load")
    expect(page.get_by_text("아직 레슨이 없습니다")).to_be_visible()
    assert errors == []


@pytest.mark.skipif(REMOTE, reason="local fixture mode only")
def test_unreadable_index_shows_empty_state(page: Page, local_url):
    page.goto(local_url(None), wait_until="load")
    expect(page.get_by_text("아직 레슨이 없습니다")).to_be_visible()


@pytest.mark.skipif(REMOTE, reason="local fixture mode only")
def test_root_page_has_daily_link_without_overflow(page: Page, local_url):
    root = Path(__file__).resolve().parents[2]
    server = _serve(root)
    try:
        page.goto(f"http://127.0.0.1:{server.server_address[1]}/index.html", wait_until="load")
        expect(page.locator("#daily-link")).to_have_attribute("href", "lessons/")
        assert overflow_px(page) == 0
    finally:
        server.shutdown()
        server.server_close()


@pytest.mark.skipif(not REMOTE, reason="deploy check needs LESSON_BASE_URL")
def test_deployed_list(page: Page, base_url_for_lessons):
    errors = _errors(page)
    page.goto(base_url_for_lessons + "lessons/", wait_until="load")
    page.wait_for_load_state("networkidle")
    assert overflow_px(page) == 0
    assert errors == []
