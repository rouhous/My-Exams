#!/usr/bin/env python3
"""Wire lesson illustrations into zunit files and the preview asset list.

Usage: python3 scripts/wire-illustrations.py keys.txt

keys.txt holds one lesson key per line, e.g. g8-science-u2-l5. For each key the
lesson title is read from shared/ill/prompts/<grade>-<subject>-t1.json, the
matching sum object in shared/zunits/<grade>-<subject>-u<unit>.js gets
"im": "shared/ill/<key>.webp", and the file name is added to EXTRA_ASSETS in
shared/jahez-grade-preview.js so unit cards show it too.

Handles both zunit layouts: minified ("t":"...") and pretty-printed ("t": "...").
Only keys whose webp already exists in shared/ill/ are wired, so a lesson never
points at a missing picture. Run node --check shared/jahez-grade-preview.js after.
"""
import json, os, re, sys

if len(sys.argv) < 2:
    sys.exit('usage: wire-illustrations.py keys.txt')

keys = [k.strip() for k in open(sys.argv[1], encoding='utf-8') if k.strip()]
items_cache = {}


def items(path):
    if path not in items_cache:
        items_cache[path] = json.load(open(path, encoding='utf-8'))['items']
    return items_cache[path]


wired = already = 0
missing_img = []
fail = []
for k in keys:
    grade, subj, unit = k.split('-')[:3]
    if not os.path.exists(f'shared/ill/{k}.webp'):
        missing_img.append(k)
        continue
    titles = [it['title'] for it in items(f'shared/ill/prompts/{grade}-{subj}-t1.json')
              if it['lesson'] == k]
    if not titles:
        fail.append(('NO-TITLE', k))
        continue
    title = titles[0]
    path = f'shared/zunits/{grade}-{subj}-{unit}.js'
    src = open(path, encoding='utf-8').read()
    if f'shared/ill/{k}.webp' in src:
        already += 1
        continue
    m = re.search(r'"t":\s*' + re.escape(json.dumps(title, ensure_ascii=False)), src)
    if not m:
        fail.append(('NO-ANCHOR', k, title))
        continue
    pm = re.compile(r'"p":\s*\d+,').search(src, m.end())
    if not pm:
        fail.append(('NO-P', k, title))
        continue
    spaced = '"t": ' in src
    ins = '"im": "shared/ill/%s.webp",' % k if spaced else '"im":"shared/ill/%s.webp",' % k
    open(path, 'w', encoding='utf-8').write(src[:pm.end()] + ins + src[pm.end():])
    wired += 1

preview = 'shared/jahez-grade-preview.js'
s = open(preview, encoding='utf-8').read()
anchor = '].forEach(function(name){EXTRA_ASSETS[name]=1;});'
if anchor not in s:
    sys.exit('ANCHOR MISSING in ' + preview)
add = ''.join(',"%s.webp"' % k for k in keys if '"%s.webp"' % k not in s)
i = s.find(anchor)
open(preview, 'w', encoding='utf-8').write(s[:i] + add + s[i:])

print('wired %d, already %d' % (wired, already))
for k in missing_img:
    print('NO-IMAGE', k)
for f in fail:
    print('FAIL', *f)
