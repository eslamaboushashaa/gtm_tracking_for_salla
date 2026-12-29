#!/usr/bin/env python3
"""Keep every copy of the server-side foundation identical to server-side-core/foundation.md.

The foundation is copied into each server-side skill (foundation.md) and embedded at the
end of each server-side prompt, so that a skill or a prompt works on its own. Edit only
server-side-core/foundation.md, then run:

    python3 scripts/sync-foundation.py          # rewrite the copies
    python3 scripts/sync-foundation.py --check  # exit 1 if any copy differs (for CI or pre-commit)
"""
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CORE = ROOT / 'server-side-core' / 'foundation.md'
HEADING = '# SERVER-SIDE FOUNDATION'


def main():
    check = '--check' in sys.argv[1:]
    core = CORE.read_text(encoding='utf-8')
    if not core.startswith(HEADING):
        sys.exit(f'{CORE} must start with "{HEADING}"')

    stale = []
    copies = sorted(ROOT.glob('*/server-side/skill/*/foundation.md'))
    prompts = sorted(ROOT.glob('*/server-side/*-prompt.md'))
    if not copies or not prompts:
        sys.exit('no copies found: run from inside the repository')

    for path in copies:
        if path.read_text(encoding='utf-8') != core:
            stale.append(path)
            if not check:
                path.write_text(core, encoding='utf-8')

    for path in prompts:
        text = path.read_text(encoding='utf-8')
        start = text.find('\n' + HEADING)
        if start == -1:
            sys.exit(f'{path} has no "{HEADING}" section')
        updated = text[:start + 1] + core
        if updated != text:
            stale.append(path)
            if not check:
                path.write_text(updated, encoding='utf-8')

    for path in stale:
        print(('differs: ' if check else 'updated: ') + str(path.relative_to(ROOT)))
    print(f'{len(copies)} skill copies and {len(prompts)} prompts checked, {len(stale)} '
          + ('out of date' if check else 'rewritten'))
    if check and stale:
        sys.exit(1)


if __name__ == '__main__':
    main()
