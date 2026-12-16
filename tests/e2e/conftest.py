"""Shared setup for the 375x812 mobile checks.

Targets:
- LESSON_BASE_URL set: every lesson in LESSONS_DIR, at <base>/lessons/<slug>/ (deploy check).
- otherwise: the repo root is served by a local http.server on a free port, and the
  lessons in LESSONS_DIR plus tests/fixtures/lesson-ok/ are checked.
"""
from __future__ import annotations

import functools
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import pytest

from tools.config import LESSONS_DIR, REPO_ROOT

FIXTURE_PATH = "tests/fixtures/lesson-ok/"
SCREENSHOT_DIR = REPO_ROOT / "artifacts" / "screenshots"


def _lesson_slugs() -> list[str]:
    if not LESSONS_DIR.is_dir():
        return []
    return sorted(p.name for p in LESSONS_DIR.iterdir() if (p / "index.html").is_file())


def lesson_targets() -> list[tuple[str, str]]:
    """(id, path relative to the base URL). The fixture's id starts with "fixture"."""
    rel = LESSONS_DIR.relative_to(REPO_ROOT).as_posix()
    targets = [(slug, f"{rel}/{slug}/") for slug in _lesson_slugs()]
    if not os.environ.get("LESSON_BASE_URL"):
        targets.append(("fixture-lesson-ok", FIXTURE_PATH))
    return targets


def pytest_generate_tests(metafunc):
    if "lesson_target" in metafunc.fixturenames:
        targets = lesson_targets()
        metafunc.parametrize("lesson_target", targets, ids=[t[0] for t in targets])


class _QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):  # noqa: A002 - signature from the base class
        pass


@pytest.fixture(scope="session")
def base_url_for_lessons():
    env = os.environ.get("LESSON_BASE_URL")
    if env:
        yield env.rstrip("/") + "/"
        return
    handler = functools.partial(_QuietHandler, directory=str(REPO_ROOT))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_address[1]}/"
    finally:
        server.shutdown()
        server.server_close()


@pytest.fixture
def lesson_url(base_url_for_lessons, lesson_target) -> str:
    return base_url_for_lessons + lesson_target[1]


@pytest.fixture
def lesson_slug(lesson_target) -> str:
    return lesson_target[0]


@pytest.fixture(scope="session")
def browser_context_args(browser_context_args):
    return {
        **browser_context_args,
        "viewport": {"width": 375, "height": 812},
        "is_mobile": True,
        "has_touch": True,
    }


@pytest.fixture(scope="session")
def screenshot_dir() -> Path:
    SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)
    return SCREENSHOT_DIR
