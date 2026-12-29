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
