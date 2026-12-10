#!/usr/bin/env python3
"""Rewrite the files array inside shared/zunits.js from the files actually
present in shared/zunits/. Touches nothing else. Exits 0 without writing when
the list is already correct."""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOADER = os.path.join(ROOT, 'shared', 'zunits.js')
FOLDER = os.path.join(ROOT, 'shared', 'zunits')
NEEDLE = 'base + "zunits/" + files[j]'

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


def main():
    with open(LOADER, encoding='utf-8') as f:
        src = f.read()
    if NEEDLE not in src:
        print('refusing: document.write line is not the expected shape', file=sys.stderr)
        return 1
    names = sorted((n[:-3] for n in os.listdir(FOLDER)
                    if n.endswith('.js') and os.path.isfile(os.path.join(FOLDER, n))),
                   key=load_order)
    if not names:
        print('refusing: no unit files found', file=sys.stderr)
        return 1
    newline = '  var files = [' + ', '.join('"%s"' % n for n in names) + '];'
    pat = re.compile(r'^[ \t]*var files = \[.*?\];[ \t]*$', re.M)
    hits = pat.findall(src)
    if len(hits) != 1:
        print('refusing: expected exactly one files array, found %d' % len(hits), file=sys.stderr)
        return 1
    if hits[0] == newline:
        print('loader already lists %d files, nothing to do' % len(names))
        return 0
    out = pat.sub(lambda m: newline, src, count=1)
    if NEEDLE not in out:
        print('refusing: rewrite would break the document.write line', file=sys.stderr)
        return 1
    with open(LOADER, 'w', encoding='utf-8') as f:
        f.write(out)
    print('loader updated: %d files' % len(names))
    return 0

if __name__ == '__main__':
    sys.exit(main())
