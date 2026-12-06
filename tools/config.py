"""Shared paths and constants for the learning pipeline tools."""
from pathlib import Path

REPO_ROOT: Path = Path(__file__).resolve().parent.parent
LESSONS_DIR: Path = REPO_ROOT / "lessons"
ALLOWED_DOMAINS: tuple[str, ...] = ("cisco.com", "rfc-editor.org", "ietf.org", "ieee.org")
