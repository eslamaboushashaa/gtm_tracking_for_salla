#!/usr/bin/env python3
"""Build the standalone skill companions and prompts for the five supported platforms."""
import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLATFORMS = ("meta", "snapchat", "tiktok", "ga4", "google-ads")


def source(path):
    return (ROOT / path).read_text(encoding="utf-8").strip()


def outputs():
    master = source("MASTER.md") + "\n\n## Shared helper implementations\n\n```js\n"
    master += source("core/rules.js") + "\n```\n"
    foundation = source("server-side-core/foundation.md") + "\n"
    if not foundation.startswith("# SERVER-SIDE FOUNDATION"):
        raise ValueError("Missing server foundation heading")
    for platform in PLATFORMS:
        for side in ("client-side", "server-side"):
            folder = ROOT / platform / side
            (skill,) = (folder / "skill").glob("*/SKILL.md")
            chunks = source(skill).split("---\n", 2)
            if len(chunks) != 3 or chunks[0]:
                raise ValueError(f"Invalid skill metadata in {skill}")
            workflow = chunks[2].strip()
            parts = [workflow, master.strip(), source(skill.with_name("reference.md"))]
            yield skill.with_name("master.md"), master
            if side == "server-side":
                yield skill.with_name("foundation.md"), foundation
                parts.append(foundation.strip())
            title = skill.parent.name
            yield folder / f"{title}-prompt.md", "\n\n---\n\n".join(parts) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail on drift without writing")
    args = parser.parse_args()
    count = changed = 0
    for path, expected in outputs():
        count += 1
        if path.exists() and path.read_text(encoding="utf-8") == expected:
            continue
        changed += 1
        print(("stale" if args.check else "writing"), path.relative_to(ROOT))
        if not args.check:
            path.write_text(expected, encoding="utf-8")
    print(f"{count} outputs checked, {changed} differences")
    if args.check and changed:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
