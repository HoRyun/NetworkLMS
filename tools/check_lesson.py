"""Check lesson folders: lesson.json structure, source domains and evidence sentences.

Usage:
    python tools/check_lesson.py [LESSON_DIR ...] [--fetch-to DIR] [--changed-from REF]

With no LESSON_DIR it checks every folder under LESSONS_DIR (or the
NETWORKLMS_LESSONS_DIR environment variable) that has a lesson.json.
Without --fetch-to only the structure is checked and nothing is downloaded.
With --fetch-to each source page is downloaded once, its text is saved as
DIR/<slug>/<claim id>.txt, the claims as DIR/<slug>/claims.json, and every
evidence sentence must appear in its source text.

Exit codes: 0 all lessons pass (or no lessons), 1 any error.
"""
from __future__ import annotations

import argparse
import html
import json
import os
import re
import subprocess
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path
from typing import Callable, Sequence
from urllib.parse import urlparse

if __package__ in (None, ""):  # run as a script: make `tools` importable
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from tools.config import ALLOWED_DOMAINS, LESSONS_DIR, REPO_ROOT  # noqa: E402

USER_AGENT = "NetworkLMS-lesson-check"
TIMEOUT = 20
RETRIES = 2
MAX_BYTES = 10 * 1024 * 1024

SLUG_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
CLAIM_ID_RE = re.compile(r"^c[1-9][0-9]*$")
REQUEST_PREFIXES = ("https://www.notion.so/", "https://notion.so/")
SCHEDULE_REQUEST_RE = re.compile(r"^schedule:w\d{2}-d\d{2}-(am|pm)$")
TIMELINE_KEYS = ("requested", "pr_opened", "verified", "merged", "studied")
MIN_EVIDENCE = 20
MAX_CLAIMS = 5
MIN_QUIZ = 3


class FetchError(Exception):
    def __init__(self, status: int | str):
        super().__init__(f"fetch failed ({status})")
        self.status = status


# --- structure ----------------------------------------------------------------

def _nonempty(v: object) -> bool:
    return isinstance(v, str) and v.strip() != ""


def _iso_with_tz(v: str) -> bool:
    try:
        return datetime.fromisoformat(v).tzinfo is not None
    except ValueError:
        return False


def domain_allowed(url: str) -> bool:
    """https only, and the host is an allowed domain or one of its subdomains."""
    if not isinstance(url, str):
        return False
    try:
        parts = urlparse(url.strip())
        host = parts.hostname
    except ValueError:
        return False
    if parts.scheme != "https" or not host:
        return False
    return any(host == d or host.endswith("." + d) for d in ALLOWED_DOMAINS)


def validate_lesson(data: dict, folder: str | None = None) -> list[str]:
    """Return error sentences for a parsed lesson.json; an empty list means it passes."""
    if not isinstance(data, dict):
        return ["lesson.json must be a JSON object"]
    errs: list[str] = []

    slug = data.get("slug")
    if not isinstance(slug, str) or not SLUG_RE.match(slug):
        errs.append("slug must match ^[a-z0-9]+(-[a-z0-9]+)*$")
    elif folder is not None and slug != folder:
        errs.append(f"slug '{slug}' must equal the folder name '{folder}'")

    if not _nonempty(data.get("title")):
        errs.append("title must be a non-empty string")

    req = data.get("request")
    if not isinstance(req, str) or not (req.startswith(REQUEST_PREFIXES) or SCHEDULE_REQUEST_RE.match(req)):
        errs.append("request must start with https://www.notion.so/ or https://notion.so/, or be schedule:wNN-dNN-am|pm")

    claims = data.get("claims")
    if not isinstance(claims, list) or not 1 <= len(claims) <= MAX_CLAIMS:
        errs.append(f"claims must be a list of 1 to {MAX_CLAIMS} items")
    else:
        seen: set[str] = set()
        for i, c in enumerate(claims):
            if not isinstance(c, dict):
                errs.append(f"claims[{i}] must be an object")
                continue
            cid = c.get("id")
            label = cid if isinstance(cid, str) and cid else f"claims[{i}]"
            if not isinstance(cid, str) or not CLAIM_ID_RE.match(cid):
                errs.append(f"{label}: id must look like c1, c2, ...")
            elif cid in seen:
                errs.append(f"{label}: duplicate claim id")
            else:
                seen.add(cid)
            if not _nonempty(c.get("text")):
                errs.append(f"{label}: text must be a non-empty string")
            if not domain_allowed(c.get("source")):
                errs.append(f"{label}: source must be an https URL on "
                            + ", ".join(ALLOWED_DOMAINS))
            ev = c.get("evidence")
            if not isinstance(ev, str) or len(ev.strip()) < MIN_EVIDENCE:
                errs.append(f"{label}: evidence must be at least {MIN_EVIDENCE} characters")

    quiz = data.get("quiz")
    if not isinstance(quiz, list) or len(quiz) < MIN_QUIZ:
        errs.append(f"quiz must be a list of at least {MIN_QUIZ} items")
    else:
        for i, item in enumerate(quiz):
            if not isinstance(item, dict) or not _nonempty(item.get("q")) or not _nonempty(item.get("answer")):
                errs.append(f"quiz[{i}] needs a non-empty q and answer")

    tl = data.get("timeline")
    if not isinstance(tl, dict):
        errs.append("timeline must be an object with keys " + ", ".join(TIMELINE_KEYS))
    else:
        for key in TIMELINE_KEYS:
            if key not in tl:
                errs.append(f"timeline.{key} is missing")
                continue
            v = tl[key]
            if not isinstance(v, str) or (v != "" and not _iso_with_tz(v)):
                errs.append(f"timeline.{key} must be empty or ISO 8601 with a time zone")
    return errs


def load_lesson(lesson_dir: Path) -> tuple[dict | None, list[str]]:
    """Read and validate one lesson folder (lesson.json, index.html, slug = folder)."""
    lesson_dir = Path(lesson_dir)
    errs: list[str] = []
    if not (lesson_dir / "index.html").is_file():
        errs.append("index.html is missing")
    path = lesson_dir / "lesson.json"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return None, errs + ["lesson.json is missing"]
    except (UnicodeDecodeError, json.JSONDecodeError) as e:
        return None, errs + [f"lesson.json is not valid UTF-8 JSON ({e.__class__.__name__})"]
    errs += validate_lesson(data, folder=lesson_dir.name)
    return data, errs


# --- text ---------------------------------------------------------------------

_BLOCK_TAGS = {"p", "div", "br", "li", "ul", "ol", "tr", "td", "th", "table", "pre",
               "h1", "h2", "h3", "h4", "h5", "h6", "section", "article", "header",
               "footer", "nav", "blockquote", "dd", "dt", "hr"}
_SKIP_TAGS = {"script", "style", "noscript", "template"}


class _TextParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.parts: list[str] = []
        self._skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in _SKIP_TAGS:
            self._skip += 1
        elif tag in _BLOCK_TAGS:
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if tag in _SKIP_TAGS:
            self._skip = max(0, self._skip - 1)
        elif tag in _BLOCK_TAGS:
            self.parts.append("\n")

    def handle_data(self, data):
        if not self._skip:
            self.parts.append(data)


def html_to_text(page: str) -> str:
    """Visible text of an HTML page, without script/style contents."""
    p = _TextParser()
    p.feed(page)
    p.close()
    text = "".join(p.parts)
    lines = (re.sub(r"[ \t\r\f\v ]+", " ", ln).strip() for ln in text.split("\n"))
    return "\n".join(ln for ln in lines if ln)


_QUOTES = str.maketrans({"‘": "'", "’": "'", "‚": "'", "‛": "'", "′": "'",
                         "“": '"', "”": '"', "„": '"', "‟": '"', "″": '"'})
_INVISIBLE_RE = re.compile("[­​‌‍⁠﻿]")


def normalize(s: str) -> str:
    """NFKC, entities unescaped, curly quotes straightened, whitespace collapsed, casefolded."""
    s = unicodedata.normalize("NFKC", html.unescape(s))
    s = _INVISIBLE_RE.sub("", s.translate(_QUOTES))
    return re.sub(r"\s+", " ", s).strip().casefold()


# --- fetching -----------------------------------------------------------------

def http_get(url: str) -> str:
    """Download a page. Retries network errors, 429 and 5xx twice; raises FetchError."""
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    last: int | str = "network error"
    for attempt in range(RETRIES + 1):
        if attempt:
            time.sleep(2 * attempt)
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as resp:
                if not domain_allowed(resp.geturl()):
                    raise FetchError("redirected off the allowed domains")
                body = resp.read(MAX_BYTES + 1)
                if len(body) > MAX_BYTES:
                    raise FetchError("page larger than 10 MB")
                charset = resp.headers.get_content_charset() or "utf-8"
                return body.decode(charset, errors="replace")
        except urllib.error.HTTPError as e:
            last = e.code
            if e.code != 429 and e.code < 500:
                break
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            last = getattr(e, "reason", None).__class__.__name__ if hasattr(e, "reason") else e.__class__.__name__
    raise FetchError(last)


def _clear_previous(dest: Path) -> None:
    if dest.is_dir():
        for f in list(dest.glob("c*.txt")) + [dest / "claims.json"]:
            if f.is_file():
                f.unlink()


def fetch_and_check(lesson_dir: Path, out_dir: Path,
                    fetch: Callable[[str], str] = http_get) -> list[str]:
    """Validate a lesson, download each source once, save its text and check the evidence."""
    data, errs = load_lesson(Path(lesson_dir))
    if errs or data is None:
        return errs
    dest = Path(out_dir) / data["slug"]
    _clear_previous(dest)
    dest.mkdir(parents=True, exist_ok=True)

    pages: dict[str, str | FetchError] = {}
    for c in data["claims"]:
        url = c["source"]
        if url not in pages:
            try:
                pages[url] = html_to_text(fetch(url))
            except FetchError as e:
                pages[url] = e
        page = pages[url]
        if isinstance(page, FetchError):
            errs.append(f"{c['id']}: {page} for {url}")
            continue
        (dest / f"{c['id']}.txt").write_text(page, encoding="utf-8")
        if normalize(c["evidence"]) not in normalize(page):
            errs.append(f"{c['id']}: evidence sentence not found in {url}")

    (dest / "claims.json").write_text(json.dumps(data["claims"], ensure_ascii=False, indent=2) + "\n",
                                      encoding="utf-8")
    return errs


# --- CLI ----------------------------------------------------------------------

def _lessons_dir() -> Path:
    return Path(os.environ.get("NETWORKLMS_LESSONS_DIR") or LESSONS_DIR)


def _all_lessons(root: Path) -> list[Path]:
    if not root.is_dir():
        return []
    return sorted(d for d in root.iterdir() if (d / "lesson.json").is_file())


def _changed_lessons(root: Path, ref: str) -> list[Path]:
    rel = root.resolve().relative_to(REPO_ROOT.resolve())
    out = subprocess.run(["git", "diff", "--name-only", f"{ref}...HEAD", "--", rel.as_posix()],
                         cwd=REPO_ROOT, capture_output=True, check=True).stdout.decode("utf-8")
    slugs = sorted({Path(line).parts[len(rel.parts)] for line in out.splitlines()
                    if len(Path(line).parts) > len(rel.parts) + 1})
    return [root / s for s in slugs if (root / s / "lesson.json").is_file()]


def main(argv: Sequence[str] | None = None) -> int:
    for s in (sys.stdout, sys.stderr):
        if hasattr(s, "reconfigure"):
            s.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("lessons", nargs="*", help="lesson folders (default: every lesson)")
    ap.add_argument("--fetch-to", metavar="DIR", help="download sources and check evidence")
    ap.add_argument("--changed-from", metavar="REF", help="only lessons changed since REF")
    args = ap.parse_args(argv)

    root = _lessons_dir()
    if args.lessons:
        dirs = [Path(p) for p in args.lessons]
    elif args.changed_from:
        try:
            dirs = _changed_lessons(root, args.changed_from)
        except (ValueError, subprocess.CalledProcessError) as e:
            print(f"check_lesson: cannot list changed lessons ({e.__class__.__name__})", file=sys.stderr)
            return 1
    else:
        dirs = _all_lessons(root)
    if not dirs:
        print("check_lesson: no lessons to check")
        return 0

    failed = 0
    for d in dirs:
        if args.fetch_to:
            errs = fetch_and_check(d, Path(args.fetch_to))
        else:
            errs = load_lesson(d)[1]
        if errs:
            failed += 1
            for e in errs:
                print(f"{d.name}: {e}")
        else:
            print(f"{d.name}: ok")
    if failed:
        print(f"check_lesson: {failed} lesson(s) failed", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
