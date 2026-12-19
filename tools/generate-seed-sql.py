#!/usr/bin/env python3
"""Generate SQL upsert statements from private-src/data/*.json into private-src/seed_curriculum.sql.

`private-src/` is gitignored so proprietary curriculum JSON/SQL is never committed to GitHub.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "private-src" / "data"
OUT_ALL = ROOT / "private-src" / "seed_curriculum.sql"
TAG = "$ihsan_seed_json$"


def dollar_quote(obj: object) -> str:
    raw = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    if TAG in raw:
        raise ValueError(f"Dollar-quote collision detected for tag {TAG}")
    return f"{TAG}{raw}{TAG}::jsonb"


def build_statements() -> list[str]:
    ui_meta = json.loads((DATA_DIR / "ui-meta.json").read_text(encoding="utf-8"))
    s1 = json.loads((DATA_DIR / "s1.json").read_text(encoding="utf-8"))
    s2_5 = json.loads((DATA_DIR / "s2_5.json").read_text(encoding="utf-8"))
    s6_10 = json.loads((DATA_DIR / "s6_10.json").read_text(encoding="utf-8"))

    stmts: list[str] = [
        (
            "INSERT INTO public.curriculum_meta (key, payload) VALUES "
            f"('ui-meta', {dollar_quote(ui_meta)}) "
            "ON CONFLICT (key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = now();"
        )
    ]

    sessions: dict[int, object] = {
        1: s1,
        2: {"s2": s2_5["s2"]},
        3: {"s3": s2_5["s3"]},
        4: {"s4": s2_5["s4"]},
        5: {"s5": s2_5["s5"]},
        6: {"s6": s6_10["s6"]},
        7: {"s7": s6_10["s7"]},
        8: {"s8": s6_10["s8"]},
        9: {"s9": s6_10["s9"]},
        10: {"s10": s6_10["s10"]},
    }

    client_allowed_sessions = {4, 6, 8}
    for num in range(1, 11):
        allowed = "true" if num in client_allowed_sessions else "false"
        stmts.append(
            "INSERT INTO public.curriculum_sessions (session_num, client_allowed, payload) VALUES "
            f"({num}, {allowed}, {dollar_quote(sessions[num])}) "
            "ON CONFLICT (session_num) DO UPDATE SET "
            "client_allowed = EXCLUDED.client_allowed, payload = EXCLUDED.payload, updated_at = now();"
        )

    return stmts


def main() -> None:
    stmts = build_statements()
    OUT_ALL.write_text("\n\n".join(stmts) + "\n", encoding="utf-8")

    # Also write <=45KB chunk files inside private-src/seed_chunks/ for MCP execute_sql
    chunks_dir = ROOT / "private-src" / "seed_chunks"
    chunks_dir.mkdir(parents=True, exist_ok=True)
    s1 = json.loads((DATA_DIR / "s1.json").read_text(encoding="utf-8"))
    s1_a = {k: s1[k] for k in ("m1", "m2", "m3") if k in s1}
    s1_b = {k: s1[k] for k in ("m4", "m5", "m6") if k in s1}

    chunk_map: list[tuple[str, str]] = [
        ("00_meta.sql", stmts[0]),
        (
            "01a_s1_part1.sql",
            "INSERT INTO public.curriculum_sessions (session_num, client_allowed, payload) VALUES "
            f"(1, false, {dollar_quote(s1_a)}) "
            "ON CONFLICT (session_num) DO UPDATE SET client_allowed = EXCLUDED.client_allowed, payload = EXCLUDED.payload, updated_at = now();",
        ),
        (
            "01b_s1_part2.sql",
            f"UPDATE public.curriculum_sessions SET payload = payload || {dollar_quote(s1_b)}, updated_at = now() WHERE session_num = 1;",
        ),
        ("02_s2.sql", stmts[2]),
        ("03_s3_s4.sql", stmts[3] + "\n\n" + stmts[4]),
        ("04_s5_s6.sql", stmts[5] + "\n\n" + stmts[6]),
        ("05_s7_s9_s10.sql", stmts[7] + "\n\n" + stmts[9] + "\n\n" + stmts[10]),
        ("06_s8.sql", stmts[8]),
    ]
    for name, sql in chunk_map:
        p = chunks_dir / name
        p.write_text(sql + "\n", encoding="utf-8")
        print(f"{name}: {p.stat().st_size} bytes")
    print(f"seed_curriculum.sql: {OUT_ALL.stat().st_size} bytes")


if __name__ == "__main__":
    main()
