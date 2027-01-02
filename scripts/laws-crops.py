#!/usr/bin/env python3
"""يقترح مستطيلات قصّ لبنود صفحة القوانين من الصورة نفسها.

- يكشف أسطر الحبر بمشروع أفقي، ويدمج الأسطر المتقاربة (صيغة من عدّة أسطر).
- يستبعد رؤوس الأقسام (شريط رمادي) وعنوان الصفحة.
- يعطي كل بند هامشًا حوله حتى لا يُقطع أي طرف من المعادلة.
الناتج JSON: [{n, page, x, y, w, h}]
"""
import sys, json
import numpy as np
from PIL import Image

def bands(path, gap=14, min_h=12, max_h=110):
    a = np.array(Image.open(path).convert('L'))
    H, W = a.shape
    ink = a < 160
    prof = ink.sum(axis=1)
    rows = []
    inb = False; start = 0
    for y in range(H):
        on = prof[y] > 2
        if on and not inb: inb, start = True, y
        elif not on and inb:
            inb = False
            if y - start >= min_h: rows.append([start, y])
    if inb and H - start >= min_h: rows.append([start, H])
    # دمج المتقارب
    merged = []
    for r in rows:
        if merged and r[0] - merged[-1][1] <= gap: merged[-1][1] = r[1]
        else: merged.append(list(r))
    out = []
    for (y0, y1) in merged:
        if y1 - y0 > max_h:      # عنوان أو شريط قسم
            continue
        sub = ink[y0:y1, :]
        cols = np.where(sub.sum(axis=0) > 0)[0]
        if not len(cols): continue
        # شريط رمادي = رأس قسم: خلفية الصف أغمق من الورق
        gray = a[y0:y1, :].mean()
        if gray < 235: continue
        x0, x1 = int(cols[0]), int(cols[-1])
        padx, pady = 10, 8
        out.append({'x': max(0, x0 - padx), 'y': max(0, y0 - pady),
                    'w': min(W, x1 + padx) - max(0, x0 - padx),
                    'h': min(H, y1 + pady) - max(0, y0 - pady)})
    return out

if __name__ == '__main__':
    files = sys.argv[1:]
    res, n = [], 0
    for i, f in enumerate(files, start=1):
        for b in bands(f):
            n += 1
            b['n'] = n; b['page'] = i
            res.append(b)
    print(json.dumps(res, ensure_ascii=False))

# ── مطابقة الكتل بالقوانين عبر OCR ─────────────────────────────────────────────
def ocr_text(img_path, box, tessdir):
    import subprocess, tempfile, os
    from PIL import Image
    im = Image.open(img_path).crop((box['x'], box['y'], box['x'] + box['w'], box['y'] + box['h']))
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    tmp = tempfile.mktemp(suffix='.png')
    im.save(tmp)
    try:
        out = subprocess.run(['tesseract', tmp, 'stdout', '-l', 'ara', '--tessdata-dir', tessdir],
                             capture_output=True, text=True).stdout
    finally:
        os.unlink(tmp)
    return out

def norm(s):
    import re, unicodedata
    s = unicodedata.normalize('NFKC', s or '')
    s = re.sub(r'\[\[|\]\]', ' ', s)
    s = re.sub(r'[\u064B-\u0652]', '', s)          # تشكيل
    s = re.sub(r'[^\w\u0621-\u06FF\u0660-\u0669=+×÷−^√∑/()<>.\-]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def similar(a, b):
    from difflib import SequenceMatcher
    a, b = norm(a), norm(b)
    if not a or not b: return 0.0
    r = SequenceMatcher(None, a, b).ratio()
    ta, tb = set(a.split()), set(b.split())
    j = len(ta & tb) / max(1, len(ta | tb))
    return max(r, j)

def match(blocks, laws, tessdir):
    """يعيد {n: crop} للقوانين التي عُثر لكتلتها على مطابقة موثوقة."""
    scored = []
    for b in blocks:
        txt = ocr_text(b['_file'], b, tessdir)
        for law in laws:
            scored.append((similar(txt, law.get('t', '')), b['n'], law['n']))
    scored.sort(reverse=True)
    used_b, out = set(), {}
    for sc, bn, ln in scored:
        if sc < 0.34: break
        if bn in used_b or ln in out: continue
        used_b.add(bn); out[ln] = bn
    return out
