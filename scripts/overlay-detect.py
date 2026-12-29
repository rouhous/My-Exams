#!/usr/bin/env python3
"""يقترح مستطيلات البدائل على صفحة ممسوحة بلا طبقة نص.

الطريقة: مربّعات الاختيار الصغيرة (□) ومربّعات التظليل تُكشف كعناصر متصلة صغيرة
شبه مربّعة، ثم تُجمَّع في أعمدة x متكررة وصفوف y. كل خلية تمتد من علامتها إلى
علامة العمود التالي (اتجاه الكتابة من اليمين لليسار).
الناتج اقتراح يُراجع بالعين، لا حكم نهائي.
"""
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage

def detect(path, tol_col=2, tol_row=14, strict=True):
    """علامة البديل في أوراق الوزارة تُطبع ككتلة صغيرة ثابتة العرض (حرف + قوس)،
    تتكرر على نفس الإحداثي x في كل صف من صفوف البدائل. نعتمد على هذا التكرار."""
    im = Image.open(path).convert('L')
    a = np.array(im)
    ink = a < 170
    lab, n = ndimage.label(ink)
    if n == 0:
        return []
    objs = ndimage.find_objects(lab)
    marks = []
    for i, sl in enumerate(objs, start=1):
        if sl is None:
            continue
        ys, xs = sl
        h = ys.stop - ys.start
        w = xs.stop - xs.start
        # بصمة علامة البديل في أوراق الوزارة ثابتة تقريبًا: كتلة ٣٥×٢٣ بكسل عند ١٥٠dpi
        if h < 16 or w < 24 or h > 34 or w > 50:
            continue
        lo, hi = 0.16, 0.52
        sub = (lab[sl] == i)
        fill = sub.sum() / float(w * h)
        if fill < lo or fill > hi:
            continue
        marks.append({'x': int(xs.start), 'y': int(ys.start), 'w': int(w), 'h': int(h)})
    if len(marks) < 4:
        return []
    cols = []
    for m in sorted(marks, key=lambda m: m['x']):
        c = next((c for c in cols if abs(c['x'] - m['x']) <= tol_col), None)
        if c:
            c['ys'].add(m['y'])
            c['ws'].append(m['w'])
        else:
            cols.append({'x': m['x'], 'ys': {m['y']}, 'ws': [m['w']]})
    need = 3 if strict else 2
    cols = [c for c in cols if len(c['ys']) >= need]
    cols.sort(key=lambda c: -c['x'])
    if len(cols) < 2:
        return []
    # عمودان متلاصقان ليسا بديلين
    if any(abs(cols[i]['x'] - cols[i + 1]['x']) < 150 for i in range(len(cols) - 1)):
        return []
    rows = []
    for m in sorted(marks, key=lambda m: m['y']):
        if not any(abs(c['x'] - m['x']) <= tol_col for c in cols):
            continue
        r = next((r for r in rows if abs(r['y'] - m['y']) <= tol_row), None)
        if r:
            r['items'].append(m)
        else:
            rows.append({'y': m['y'], 'items': [m]})
    out = []
    for r in rows:
        if len(r['items']) < 2:
            continue
        hh = max(40, int(np.median([m['h'] for m in r['items']]) * 2.2))
        for i, c in enumerate(cols):
            near = next((m for m in r['items'] if abs(c['x'] - m['x']) <= tol_col), None)
            if not near:
                continue
            right = int(c['x'] + near['w'] + 8)
            left = int(cols[i + 1]['x'] + max(c['ws']) + 30) if i + 1 < len(cols) else 8
            out.append({'x': max(6, left), 'y': max(0, int(r['y'] - hh * 0.2)),
                        'w': max(40, right - left), 'h': hh, 'kind': 'option', 'i': i})
    return out

if __name__ == '__main__':
    out = detect(sys.argv[1], strict=True)
    if len(out) < 4:
        alt = detect(sys.argv[1], strict=False)
        if len(alt) >= 4:
            out = alt
    print(json.dumps(out, ensure_ascii=False))
