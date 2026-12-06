#!/usr/bin/env python3
"""Copy content/profile.json into the frontend and backend build contexts.

Fly builds frontend/ and backend/ as separate Docker contexts, so each needs its
own copy. Run after editing content/profile.json; `--check` fails if a copy is stale.
"""
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "content" / "profile.json"
DESTS = [ROOT / "frontend" / "content" / "profile.json", ROOT / "backend" / "data" / "profile.json"]


def main() -> int:
    data = SRC.read_bytes()
    stale = [d for d in DESTS if not d.exists() or d.read_bytes() != data]
    if "--check" in sys.argv:
        for d in stale:
            print(f"stale: {d.relative_to(ROOT)} (run scripts/sync_content.py)")
        return 1 if stale else 0
    for d in DESTS:
        d.parent.mkdir(parents=True, exist_ok=True)
        d.write_bytes(data)
        print(f"wrote {d.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
