#!/usr/bin/env python3
"""يقترح مستطيلات قصّ لبنود صفحة القوانين: يكشف أسطر النص بمشروع الحبر الأفقي.
الناتج {n, page, x, y, w, h} بترتيب السطر، ويُراجع بالعين قبل النشر."""
import sys, json
import numpy as np
from PIL import Image

def rows(path, min_gap=6, min_h=14):
    im = Image.open(path).convert('L')
    a = np.array(im)
    H, W = a.shape
    ink = (a < 160)
    prof = ink.sum(axis=1)
    bands = []
    inb = False; start = 0
    for y in range(H):
        on = prof[y] > 2
        if on and not inb:
            inb = True; start = y
        elif not on and inb:
            inb = False
            if y - start >= min_h: bands.append((start, y))
    if inb and H - start >= min_h: bands.append((start, H))
    out = []
    for (y0, y1) in bands:
        sub = ink[y0:y1, :]
        cols = np.where(sub.sum(axis=0) > 0)[0]
        if not len(cols): continue
        x0, x1 = int(cols[0]), int(cols[-1])
        pad = 6
        out.append({'x': max(0, x0 - pad), 'y': max(0, y0 - pad),
                    'w': min(W, x1 + pad) - max(0, x0 - pad),
                    'h': min(H, y1 + pad) - max(0, y0 - pad)})
    return out

if __name__ == '__main__':
    files = sys.argv[1:]
    res = []
    n = 0
    for i, f in enumerate(files, start=1):
        for b in rows(f):
            n += 1
            b['n'] = n; b['page'] = i
            res.append(b)
    print(json.dumps(res, ensure_ascii=False))
