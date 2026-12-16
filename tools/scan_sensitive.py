"""Scan text for sensitive values: real IPv4/IPv6/MAC addresses and denylist terms.

Findings never carry the matched value, only its kind and a category, so the
scanner's own output is safe to show in CI logs and hook messages.

Usage:
    python tools/scan_sensitive.py [PATH ...] [--staged] [--hook] [--require-denylist]

Exit codes: 0 clean, 1 findings (path/staged mode), 2 blocked (hook mode),
3 denylist empty with --require-denylist.
"""
from __future__ import annotations

import argparse
import ipaddress
import json
import os
import re
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable, Literal, Sequence

DEFAULT_DENYLIST: Path = Path.home() / ".config" / "networklms" / "denylist.txt"
EXCLUDED_DIRS = {".git", "node_modules", "build", "artifacts", "__pycache__", ".venv"}

Kind = Literal["ipv4", "ipv6", "mac", "denylist"]


@dataclass(frozen=True)
class Finding:
    path: str
    line: int
    kind: Kind
    detail: str  # category only, never the matched value


# --- IPv4 -------------------------------------------------------------------

# Section numbers such as "§6.5.2.4" or "6.8.5.3절" look like addresses; skip them.
_IPV4_RE = re.compile(
    r"(?<![\d.§])(?<!§ )(\d{1,3}(?:\.\d{1,3}){3})(?![\d.]*\d)(?!\s?(?:절|항|장|조))"
)
_IPV4_DOC_NETS = [ipaddress.ip_network(n) for n in
                  ("192.0.2.0/24", "198.51.100.0/24", "203.0.113.0/24")]


def _is_mask_or_wildcard(n: int) -> bool:
    inv = (~n) & 0xFFFFFFFF
    return (inv & (inv + 1)) == 0 or (n & (n + 1)) == 0


def _ipv4_category(text: str) -> str | None:
    """Return a category if the address must be blocked, None if it passes."""
    try:
        addr = ipaddress.IPv4Address(text)
    except ValueError:
        return None
    if any(addr in net for net in _IPV4_DOC_NETS) or _is_mask_or_wildcard(int(addr)):
        return None
    if addr.is_loopback or addr.is_multicast:
        return None  # 127/8 and group addresses identify no host
    if addr.is_link_local:
        return "link-local"
    if addr.is_private:
        return "private range"
    if addr.is_global:
        return "public address"
    return "reserved range"


# Verifier tests that must feed a non-documentation address to prove it is
# rejected. Exact file and exact address only; nothing else in these files and
# no other file is exempt. Addresses are kept as octet tuples so this file
# itself still passes a full-repo scan. Owner approved on 2026-12-17.
_IPV4_TEST_ALLOW: dict[str, frozenset[str]] = {
    path: frozenset(".".join(map(str, o)) for o in octets)
    for path, octets in {
        "scripts/sim/schema.test.mjs": ((10, 0, 0, 0), (10, 0, 0, 1)),
        "scripts/verify/content-inventory.test.mjs": ((10, 0, 0, 1),),
        "scripts/verify/fixtures/C12/fail/non-doc.json": ((10, 0, 0, 1),),
        "scripts/verify/fixtures/C12/fail/public.json": ((8, 8, 8, 8),),
    }.items()
}


# --- IPv6 -------------------------------------------------------------------

_IPV6_RE = re.compile(
    r"(?<![\w:.])((?:[0-9A-Fa-f]{0,4}:){2,7}[0-9A-Fa-f]{0,4}(?:\.\d{1,3}){0,3})(?![\w:])"
)
_IPV6_DOC = ipaddress.ip_network("2001:db8::/32")
_IPV6_MCAST = ipaddress.ip_network("ff00::/8")
_IPV6_LL = ipaddress.ip_network("fe80::/64")


def _ipv6_category(text: str) -> str | None:
    try:
        addr = ipaddress.IPv6Address(text)
    except ValueError:
        return None
    n = int(addr)
    if addr in _IPV6_DOC or addr in _IPV6_MCAST or n <= 0xFFFF:
        return None  # documentation, multicast, ::, ::1 and other tiny values
    if addr in _IPV6_LL and (n & ((1 << 64) - 1)) <= 0xFFFF:
        return None  # textbook link-local such as fe80::1
    if addr.is_link_local:
        return "link-local"
    if addr.is_private:
        return "private range"
    if addr.is_global:
        return "public address"
    return "reserved range"


# --- MAC --------------------------------------------------------------------

_MAC_SEP_RE = re.compile(
    r"(?<![\w:-])([0-9A-Fa-f]{2}([:-])[0-9A-Fa-f]{2}(?:\2[0-9A-Fa-f]{2}){4})(?!\w|[:-]\w)"
)
_MAC_DOT_RE = re.compile(r"(?<![\w.])([0-9A-Fa-f]{4}\.[0-9A-Fa-f]{4}\.[0-9A-Fa-f]{4})(?!\w|\.\w)")
_MAC_PASS_PREFIXES = ("00005e0053", "01005e9010", "ffffffffffff", "01005e", "3333", "0180c2")


def _mac_category(text: str) -> str | None:
    hexes = re.sub(r"[^0-9a-f]", "", text.lower())
    if hexes.startswith(_MAC_PASS_PREFIXES):
        return None
    if int(hexes[:2], 16) & 0x02:
        return None  # locally administered (02:..., aa...), not a burned-in address
    return "hardware address"


# --- scanning ---------------------------------------------------------------

def scan_text(text: str, denylist: Sequence[str], path: str = "<text>") -> list[Finding]:
    terms = [(i, t.lower()) for i, t in enumerate(denylist, start=1) if t.strip()]
    found: list[tuple[int, int, Finding]] = []
    for lineno, line in enumerate(text.splitlines(), start=1):
        for m in _IPV4_RE.finditer(line):
            cat = _ipv4_category(m.group(1))
            if cat and m.group(1) in _IPV4_TEST_ALLOW.get(path, ()):
                cat = None
            if cat:
                found.append((lineno, m.start(), Finding(path, lineno, "ipv4", cat)))
        for m in _IPV6_RE.finditer(line):
            cat = _ipv6_category(m.group(1))
            if cat:
                found.append((lineno, m.start(), Finding(path, lineno, "ipv6", cat)))
        for rx in (_MAC_SEP_RE, _MAC_DOT_RE):
            for m in rx.finditer(line):
                cat = _mac_category(m.group(1))
                if cat:
                    found.append((lineno, m.start(), Finding(path, lineno, "mac", cat)))
        low = line.lower()
        for i, term in terms:
            pos = low.find(term)
            if pos >= 0:
                found.append((lineno, pos, Finding(path, lineno, "denylist", f"denylist entry #{i}")))
    found.sort(key=lambda t: (t[0], t[1]))
    return [f for _, _, f in found]


def load_denylist(file: Path | None = DEFAULT_DENYLIST, env_var: str = "SENSITIVE_DENYLIST") -> list[str]:
    raw: list[str] = []
    if file is not None and Path(file).is_file():
        raw += Path(file).read_text(encoding="utf-8").splitlines()
    raw += os.environ.get(env_var, "").splitlines()
    out: list[str] = []
    for item in raw:
        item = item.strip()
        if item and not item.startswith("#") and item not in out:
            out.append(item)
    return out


def _iter_files(paths: Iterable[str]) -> Iterable[Path]:
    for p in map(Path, paths):
        if p.is_file():
            yield p
        elif p.is_dir():
            for root, dirs, files in os.walk(p):
                dirs[:] = sorted(d for d in dirs if d not in EXCLUDED_DIRS)
                for name in sorted(files):
                    yield Path(root) / name


def _decode(data: bytes) -> str | None:
    try:
        return data.decode("utf-8")
    except UnicodeDecodeError:
        return None


def _display(p: Path) -> str:
    try:
        return p.resolve().relative_to(Path.cwd().resolve()).as_posix()
    except ValueError:
        return p.as_posix()


def _scan_paths(paths: Sequence[str], denylist: Sequence[str]) -> list[Finding]:
    out: list[Finding] = []
    for f in _iter_files(paths):
        text = _decode(f.read_bytes())
        if text is not None:
            out += scan_text(text, denylist, _display(f))
    return out


def _scan_staged(denylist: Sequence[str]) -> list[Finding]:
    names = subprocess.run(
        ["git", "diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"],
        capture_output=True, check=True,
    ).stdout.decode("utf-8").split("\0")
    out: list[Finding] = []
    for name in filter(None, names):
        if any(part in EXCLUDED_DIRS for part in Path(name).parts):
            continue
        blob = subprocess.run(["git", "show", f":{name}"], capture_output=True, check=True).stdout
        text = _decode(blob)
        if text is not None:
            out += scan_text(text, denylist, name)
    return out


def _hook_texts(payload: dict) -> list[tuple[str, str]]:
    ti = payload.get("tool_input") or {}
    texts = []
    for key in ("file_path", "content", "new_string"):
        if isinstance(ti.get(key), str):
            texts.append((key, ti[key]))
    for i, edit in enumerate(ti.get("edits") or []):
        if isinstance(edit, dict) and isinstance(edit.get("new_string"), str):
            texts.append((f"edits[{i}].new_string", edit["new_string"]))
    return texts


def _report(findings: Sequence[Finding], stream) -> None:
    for f in findings:
        print(f"{f.path}:{f.line}: {f.kind} ({f.detail})", file=stream)


def main(argv: Sequence[str] | None = None) -> int:
    for s in (sys.stdout, sys.stderr):
        if hasattr(s, "reconfigure"):
            s.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("paths", nargs="*")
    ap.add_argument("--staged", action="store_true", help="scan files staged for commit")
    ap.add_argument("--hook", action="store_true", help="read a Claude Code PreToolUse payload from stdin")
    ap.add_argument("--require-denylist", action="store_true", help="exit 3 when the denylist is empty")
    args = ap.parse_args(argv)

    denylist = load_denylist()
    if not denylist:
        if args.require_denylist:
            print("scan_sensitive: denylist is empty (file and SENSITIVE_DENYLIST)", file=sys.stderr)
            return 3
        print("scan_sensitive: warning: denylist is empty, only address rules are active", file=sys.stderr)

    if args.hook:
        payload = json.loads(sys.stdin.buffer.read().decode("utf-8") or "{}")
        findings = []
        for field, text in _hook_texts(payload):
            findings += scan_text(text, denylist, f"tool_input.{field}")
        if findings:
            print("Blocked by scan_sensitive: replace real addresses with documentation ranges "
                  "(192.0.2.0/24, 2001:db8::/32, 0000.5e00.53xx) and drop denylisted names.", file=sys.stderr)
            _report(findings, sys.stderr)
            return 2
        return 0

    findings = _scan_staged(denylist) if args.staged else _scan_paths(args.paths or ["."], denylist)
    _report(findings, sys.stdout)
    if findings:
        print(f"scan_sensitive: {len(findings)} finding(s)", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
