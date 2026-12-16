"""Tests for tools/scan_sensitive.py.

Blocked values are assembled at runtime (dotted(), join) so this file itself
passes a full-repo scan.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

from tools.scan_sensitive import load_denylist, scan_text

ROOT = Path(__file__).resolve().parent.parent


def dotted(*p):
    return ".".join(str(x) for x in p)


def run_cli(args, stdin=None, env_home=None):
    env = dict(os.environ)
    if env_home is not None:
        env["HOME"] = str(env_home)
        env["USERPROFILE"] = str(env_home)
    env.pop("SENSITIVE_DENYLIST", None)
    return subprocess.run(
        [sys.executable, "tools/scan_sensitive.py", *args],
        input=stdin, capture_output=True, text=True, encoding="utf-8",
        cwd=ROOT, env=env,
    )


def test_private_ipv4_blocked():
    f = scan_text(f"gw {dotted(10, 20, 30, 40)}", [])
    assert [x.kind for x in f] == ["ipv4"]


def test_doc_and_special_ipv4_pass():
    text = "192.0.2.1 198.51.100.7 203.0.113.9 255.255.255.0 0.0.0.255 0.0.0.0 255.255.255.255 224.0.0.5"
    assert scan_text(text, []) == []


def test_oid_and_version_not_ipv4():
    assert scan_text("OID 1.3.6.1.2.1.1 / IOS XE 17.9.4", []) == []


def test_public_ipv4_blocked():
    assert len(scan_text(dotted(8, 8, 8, 8), [])) == 1


def test_ipv4_at_sentence_end_blocked():
    assert len(scan_text(f"gateway is {dotted(10, 1, 1, 1)}.", [])) == 1


def test_ipv6_rules():
    assert scan_text("2001:db8::1 fe80::1 ff02::5 ::1", []) == []
    assert [x.kind for x in scan_text(":".join(["2400", "cb00", "", "1"]), [])] == ["ipv6"]


def test_css_and_cpp_double_colon_not_ipv6():
    assert scan_text("a::before, p::after { } std::string", []) == []


def test_time_not_ipv6():
    assert scan_text("10:30:45 at 09:00", []) == []


def test_mac_rules():
    assert scan_text("0000.5e00.5301 00-00-5E-00-53-0A ffff.ffff.ffff 01-00-5e-00-00-05", []) == []
    real = ".".join(["a4b1", "c2d3", "e4f5"])
    assert [x.kind for x in scan_text(real, [])] == ["mac"]


def test_mac_colon_form_blocked():
    real = ":".join(["a4", "b1", "c2", "d3", "e4", "f5"])
    assert [x.kind for x in scan_text(real, [])] == ["mac"]


def test_denylist_case_insensitive_and_masked():
    secret = "Ex" + "ampleOrg"
    f = scan_text(f"site {secret.upper()}-core", [secret])
    assert [x.kind for x in f] == ["denylist"]
    assert secret.lower() not in str(f).lower()


def test_findings_never_contain_value():
    v = dotted(192, 168, 7, 9)
    assert v not in str(scan_text(v, []))


def test_generic_hostnames_and_models_pass():
    assert scan_text("SW1 R1 Host-A Catalyst 9300", []) == []


def test_line_numbers():
    assert scan_text("ok\n" + dotted(10, 0, 0, 1), [])[0].line == 2


def test_load_denylist_merges_file_and_env(tmp_path, monkeypatch):
    p = tmp_path / "d.txt"
    p.write_text("# c\n\nalpha\n", encoding="utf-8")
    monkeypatch.setenv("SENSITIVE_DENYLIST", "beta\ngamma")
    assert sorted(load_denylist(p)) == ["alpha", "beta", "gamma"]


def test_load_denylist_missing_file(tmp_path, monkeypatch):
    monkeypatch.delenv("SENSITIVE_DENYLIST", raising=False)
    assert load_denylist(tmp_path / "none.txt") == []


def test_cli_require_denylist_fails_when_empty(tmp_path, monkeypatch):
    monkeypatch.delenv("SENSITIVE_DENYLIST", raising=False)
    r = run_cli([str(tmp_path), "--require-denylist"], env_home=tmp_path)
    assert r.returncode == 3


def test_cli_path_mode_reports_without_value(tmp_path):
    d = tmp_path / "site"
    d.mkdir()
    v = dotted(10, 9, 8, 7)
    (d / "a.html").write_text(f"<p>{v}</p>", encoding="utf-8")
    (d / "ok.html").write_text("<p>192.0.2.1</p>", encoding="utf-8")
    r = run_cli([str(d)], env_home=tmp_path)
    assert r.returncode == 1
    assert "a.html" in r.stdout and "ok.html" not in r.stdout
    assert v not in r.stdout + r.stderr


def test_cli_path_mode_clean(tmp_path):
    d = tmp_path / "site"
    d.mkdir()
    (d / "ok.html").write_text("<p>192.0.2.1</p>", encoding="utf-8")
    (d / "img.bin").write_bytes(b"\xff\xfe\x00\x81")
    assert run_cli([str(d)], env_home=tmp_path).returncode == 0


def test_hook_blocks_write_with_private_ip(tmp_path):
    payload = {"tool_name": "Write", "tool_input": {"file_path": "x.html", "content": dotted(172, 16, 0, 1)}}
    r = run_cli(["--hook"], stdin=json.dumps(payload), env_home=tmp_path)
    assert r.returncode == 2 and dotted(172, 16, 0, 1) not in r.stderr


def test_hook_blocks_multiedit(tmp_path):
    payload = {"tool_name": "MultiEdit", "tool_input": {"file_path": "x.html",
               "edits": [{"old_string": "a", "new_string": "ok"},
                         {"old_string": "b", "new_string": dotted(10, 0, 0, 2)}]}}
    assert run_cli(["--hook"], stdin=json.dumps(payload), env_home=tmp_path).returncode == 2


def test_hook_allows_clean_edit(tmp_path):
    payload = {"tool_name": "Edit", "tool_input": {"file_path": "x.html", "new_string": "192.0.2.10"}}
    assert run_cli(["--hook"], stdin=json.dumps(payload), env_home=tmp_path).returncode == 0


def test_section_numbers_not_ipv4():
    assert scan_text("§6.5.2.4, § 15.10.4.1 / N1570 6.8.5.3절, JLS 15.12.4.5절", []) == []


def test_loopback_and_multicast_ipv4_pass():
    assert scan_text(f"{dotted(127, 0, 0, 1)} {dotted(239, 10, 8, 2)} {dotted(239, 255, 255, 255)}", []) == []


def test_locally_administered_mac_pass():
    assert scan_text("02:00:00:00:00:0a aabb.ccdd.eeff", []) == []


def test_test_allowlist_is_exact_file_and_address():
    allowed = dotted(10, 0, 0, 1)
    other = dotted(10, 0, 0, 2)
    path = "scripts/verify/fixtures/C12/fail/non-doc.json"
    assert scan_text(allowed, [], path) == []
    assert [x.kind for x in scan_text(other, [], path)] == ["ipv4"]
    assert [x.kind for x in scan_text(allowed, [], "lessons/x/index.html")] == ["ipv4"]
    assert [x.kind for x in scan_text(allowed, [], "<text>")] == ["ipv4"]
