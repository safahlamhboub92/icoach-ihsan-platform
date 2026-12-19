#!/usr/bin/env python3
"""
Static security, schema, syntax, and live HTTP server probe audit
for i Coach | Ihsan Coach.
"""

import base64
import http.server
import json
import re
import socketserver
import sys
import threading
import urllib.request
from pathlib import Path


def scan_for_secrets(root: Path) -> None:
    """Fail if any sb_secret_<token> key or service_role JWT appears in tracked/public files."""
    secret_re = re.compile(r"\bsb_secret_[A-Za-z0-9_-]{8,}")
    jwt_re = re.compile(r"\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b")
    targets: list[Path] = []
    for single in ("index.html", "README.md", "SECURITY.md", ".gitignore"):
        p = root / single
        if p.exists():
            targets.append(p)
    for folder in ("css", "js", "data", "supabase", "tools", ".github"):
        d = root / folder
        if d.exists():
            targets.extend([p for p in d.rglob("*") if p.is_file()])

    for p in targets:
        try:
            text = p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        assert not secret_re.search(text), f"Secret key matching 'sb_secret_*' leaked in {p}"
        for match in jwt_re.findall(text):
            parts = match.split(".")
            payload_b64 = parts[1] + "=" * (-len(parts[1]) % 4)
            try:
                decoded = base64.urlsafe_b64decode(payload_b64).decode("utf-8", errors="ignore")
                if '"service_role"' in decoded or "'service_role'" in decoded:
                    raise AssertionError(f"Supabase service_role JWT leaked in {p}")
            except Exception as exc:
                if isinstance(exc, AssertionError):
                    raise
    print(f"[OK] Secret-leak scan passed across {len(targets)} tracked/public files.")


def check_js_delimiters(path: Path) -> None:
    text = path.read_text(encoding="utf-8")
    stack = []
    pairs = {"(": ")", "[": "]", "{": "}"}
    closing = {")": "(", "]": "[", "}": "{"}
    i = 0
    line = 1
    n = len(text)
    in_single = in_double = in_template = in_line_comment = in_block_comment = False
    while i < n:
        ch = text[i]
        nxt = text[i + 1] if i + 1 < n else ""
        if ch == "\n":
            line += 1
        if in_line_comment:
            if ch == "\n":
                in_line_comment = False
            i += 1
            continue
        if in_block_comment:
            if ch == "*" and nxt == "/":
                in_block_comment = False
                i += 2
            else:
                i += 1
            continue
        if in_single:
            if ch == "\\":
                if nxt == "\n":
                    line += 1
                i += 2
                continue
            if ch == "'":
                in_single = False
            i += 1
            continue
        if in_double:
            if ch == "\\":
                if nxt == "\n":
                    line += 1
                i += 2
                continue
            if ch == '"':
                in_double = False
            i += 1
            continue
        if in_template:
            if ch == "\\":
                if nxt == "\n":
                    line += 1
                i += 2
                continue
            if ch == "`":
                in_template = False
                i += 1
                continue
            if ch == "$" and nxt == "{":
                stack.append(("${", line))
                in_template = False
                i += 2
                continue
            i += 1
            continue

        if ch == "/" and nxt == "/":
            in_line_comment = True
            i += 2
            continue
        if ch == "/" and nxt == "*":
            in_block_comment = True
            i += 2
            continue
        if ch == "'":
            in_single = True
            i += 1
            continue
        if ch == '"':
            in_double = True
            i += 1
            continue
        if ch == "`":
            in_template = True
            i += 1
            continue
        if ch in pairs:
            stack.append((ch, line))
        elif ch in closing:
            if not stack:
                raise AssertionError(f"{path}:{line}: Unexpected closing '{ch}'")
            top, top_line = stack.pop()
            if top == "${" and ch == "}":
                in_template = True
            elif top != closing[ch]:
                raise AssertionError(f"{path}:{line}: Mismatched '{top}' (from line {top_line}) vs '{ch}'")
            elif top == "{" and len(stack) == 1 and line < len(text.splitlines()) - 5:
                raise AssertionError(f"{path}:{line}: Root IIFE '{{' closed early here (stack={stack})")
        i += 1
    if stack:
        raise AssertionError(f"{path}: Unclosed delimiters remaining: {stack}")


def main() -> int:
    root = Path(__file__).resolve().parent.parent

    # 1. JSON curriculum validation
    src_dir = root / "private-src" / "data"
    merged = {}
    for fname in ("ui-meta.json", "s1.json", "s2_5.json", "s6_10.json"):
        p = src_dir / fname
        assert p.exists(), f"Missing {p}"
        obj = json.loads(p.read_text(encoding="utf-8"))
        merged.update(obj)

    assert len(merged["sessions"]) == 10, "Expected 10 sessions"
    for sid in range(1, 11):
        assert str(sid) in merged["sessionModules"], f"Missing sessionModules[{sid}]"
        assert "ar" in merged["sessionModules"][str(sid)] and "en" in merged["sessionModules"][str(sid)]

    # Count indexed questions in s8 + other sessions
    q_count = sum(len(cat["qs"]) for cat in merged["s8"]["ar"]["qBankCats"])
    assert q_count == 49, f"Expected 49 questions in s8 qBankCats, got {q_count}"
    print(f"[OK] JSON schema valid (10 sessions, bilingual AR/EN, {q_count} Session 8 Emotion Bank Qs).")

    # 2. index.html CSP & asset check
    index_html = (root / "index.html").read_text(encoding="utf-8")
    assert "Content-Security-Policy" in index_html, "Missing CSP meta tag in index.html"
    assert "script-src 'self'" in index_html, "Missing strict script-src 'self' in CSP"
    assert "cdn.tailwindcss.com" not in index_html, "Forbidden Tailwind CDN reference found"
    assert not re.search(r"<script(?![^>]*\bsrc=)[^>]*>", index_html, re.I), "Inline <script> tag detected in index.html"

    # Check referenced local assets
    asset_refs = re.findall(r'(?:src|href)=["\']([^"\']+)["\']', index_html)
    local_assets = []
    for ref in asset_refs:
        if ref.startswith("http://") or ref.startswith("https://") or ref.startswith("data:"):
            continue
        target = root / ref
        assert target.exists(), f"Referenced asset missing: {ref}"
        local_assets.append(ref)
    print(f"[OK] index.html strict CSP verified and {len(local_assets)} local assets exist.")

    # 3. JS syntax & security scan
    forbidden = ("eval(", "new Function", "onclick=", "oninput=", "onchange=", "cdn.tailwindcss.com")
    js_files = sorted(list((root / "js").rglob("*.js")))
    for jf in js_files:
        txt = jf.read_text(encoding="utf-8")
        for pat in forbidden:
            assert pat not in txt, f"Forbidden pattern '{pat}' found in {jf}"
        check_js_delimiters(jf)
    assert not any(pat in index_html for pat in ("onclick=", "oninput=", "onchange=")), "Inline event handler in index.html"
    print(f"[OK] {len(js_files)} JS files passed delimiter balance & zero-inline/XSS static scan.")

    # 4. Live local HTTP server probe
    class QuietHandler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(root), **kwargs)
        def log_message(self, format, *args):
            pass

    class ReusableTCPServer(socketserver.TCPServer):
        allow_reuse_address = True

    with ReusableTCPServer(("127.0.0.1", 0), QuietHandler) as httpd:
        port = httpd.server_address[1]
        t = threading.Thread(target=httpd.serve_forever, daemon=True)
        t.start()
        try:
            probe_paths = ["index.html"] + local_assets
            for rel in probe_paths:
                url = f"http://127.0.0.1:{port}/{rel}"
                with urllib.request.urlopen(url, timeout=5) as resp:
                    body = resp.read()
                    assert resp.status == 200 and len(body) > 0, f"HTTP probe failed for {rel}"
            print(f"[OK] Live HTTP server probe passed (200 OK) for {len(probe_paths)} resources.")
        finally:
            httpd.shutdown()

    # 5. Secret-leak scan (sb_secret_ / service_role JWT)
    scan_for_secrets(root)

    # 6. Gitignore check
    gitignore = (root / ".gitignore").read_text(encoding="utf-8")
    assert "private-src/" in gitignore, ".gitignore must exclude private-src/"
    assert "data/vault.enc.js" in gitignore, ".gitignore must exclude data/vault.enc.js"
    assert not (root / "data" / "vault.enc.js").exists(), "Legacy data/vault.enc.js must be removed before public publish"
    print("[OK] .gitignore excludes private-src/ and data/vault.enc.js (not present).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
