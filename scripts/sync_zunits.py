#!/usr/bin/env python3
"""Rewrite the files array inside shared/zunits.js from the files actually
present in shared/zunits/. Touches nothing else.

Two modes:
  python3 scripts/sync_zunits.py            rewrite, then re-read and verify
  python3 scripts/sync_zunits.py --check    verify only; exit 1 when the list
                                            and the folder disagree (for CI)

Both modes exit non-zero when the list does not match the folder, so a stale
list is a loud failure and never a silent gap.
"""
import os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOADER = os.path.join(ROOT, 'shared', 'zunits.js')
FOLDER = os.path.join(ROOT, 'shared', 'zunits')
NEEDLE = 'base + "zunits/" + files[j]'
PAT = re.compile(r'^[ \t]*var files = \[(.*?)\];[ \t]*$', re.M)


def load_order(name):
    """Grade, then subject, then units in natural order (u1, u2, ... u9, u10),
    and a "comp" summary file last for its subject: a comp file reads the unit
    files of its subject, so it has to load after them."""
    parts = name.split('-')
    grade = parts[0] if parts else ''
    subject = parts[1] if len(parts) > 1 else ''
    is_comp = 1 if parts and parts[-1] == 'comp' else 0
    rest = tuple(
        (t.rstrip('0123456789'), int(m.group(1)) if (m := re.search(r'(\d+)$', t)) else -1)
        for t in parts[2:]
    )
    return (grade, subject, is_comp, rest, name)


def folder_names():
    return sorted((n[:-3] for n in os.listdir(FOLDER)
                   if n.endswith('.js') and os.path.isfile(os.path.join(FOLDER, n))),
                  key=load_order)


def listed_names():
    with open(LOADER, encoding='utf-8') as f:
        src = f.read()
    hits = PAT.findall(src)
    if len(hits) != 1:
        raise SystemExit('refusing: expected exactly one files array, found %d' % len(hits))
    return [p.strip().strip('"') for p in hits[0].split(',') if p.strip()]


def verify():
    want = folder_names()
    got = listed_names()
    if want != got:
        missing = [n for n in want if n not in got]
        extra = [n for n in got if n not in want]
        print('MISMATCH: folder %d files, loader %d entries' % (len(want), len(got)), file=sys.stderr)
        if missing:
            print('  in the folder but not listed (%d): %s' % (len(missing), ' '.join(missing)), file=sys.stderr)
        if extra:
            print('  listed but not in the folder (%d): %s' % (len(extra), ' '.join(extra)), file=sys.stderr)
        if not missing and not extra:
            print('  same names, different order', file=sys.stderr)
        return 1
    print('loader matches the folder: %d files' % len(want))
    subject_field_check()
    return subject_index(True)


def subject_field_check():
    """Warn when a file that loads last (a comp) changes the book or offset its
    units set: the loader puts comps last, so that silently moves every lesson
    link. Advisory only, so it never blocks a push."""
    script = os.path.join(ROOT, 'scripts', 'check-subject-fields.mjs')
    if not os.path.exists(script):
        return
    try:
        r = subprocess.run(['node', script], capture_output=True, text=True, cwd=ROOT)
    except FileNotFoundError:
        return
    out = (r.stdout or '').strip()
    if out:
        print(out)


def subject_index(check_only):
    """Build (or verify) shared/zsubjects.js, the grade -> subject list grade.html
    reads. Kept in the same step as the loader so the two can never drift apart."""
    script = os.path.join(ROOT, 'scripts', 'build-subject-index.mjs')
    if not os.path.exists(script):
        print('missing builder: %s' % script, file=sys.stderr)
        return 1
    args = ['node', script] + (['--check'] if check_only else [])
    try:
        r = subprocess.run(args, capture_output=True, text=True, cwd=ROOT)
    except FileNotFoundError:
        print('node not found: cannot build shared/zsubjects.js', file=sys.stderr)
        return 1
    out = (r.stdout or '').strip()
    if out:
        print(out)
    if r.returncode != 0:
        err = (r.stderr or '').strip()
        if err:
            print(err, file=sys.stderr)
        return 1
    return 0


def main(argv):
    check_only = '--check' in argv
    if check_only:
        return verify()

    with open(LOADER, encoding='utf-8') as f:
        src = f.read()
    if NEEDLE not in src:
        print('refusing: document.write line is not the expected shape', file=sys.stderr)
        return 1
    names = folder_names()
    if not names:
        print('refusing: no unit files found', file=sys.stderr)
        return 1
    newline = '  var files = [' + ', '.join('"%s"' % n for n in names) + '];'
    hits = PAT.findall(src)
    if len(hits) != 1:
        print('refusing: expected exactly one files array, found %d' % len(hits), file=sys.stderr)
        return 1
    current = '  var files = [' + hits[0] + '];'
    if current == newline:
        print('loader already lists %d files, nothing to do' % len(names))
        if subject_index(False):
            return 1
        return verify()
    out = PAT.sub(lambda m: newline, src, count=1)
    if NEEDLE not in out:
        print('refusing: rewrite would break the document.write line', file=sys.stderr)
        return 1
    with open(LOADER, 'w', encoding='utf-8') as f:
        f.write(out)
    print('loader updated: %d files' % len(names))
    if subject_index(False):
        return 1
    return verify()


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
