#!/usr/bin/env python3
"""يضيف/يستبدل اختبارًا تجريبيًا في قسم «اختبارات تفاعلية» لصفحة مراجعة.

  python3 scripts/add-trial-exam.py --slug g6-science --id 1 \
      --title "اختبار تجريبي ١ — هيكل الوزارة" \
      --html /downloads/trial1.html --pdf /downloads/trial1.pdf

يضع الملفين في review/<slug>/t<id>.html و .pdf، و يحدّث data/access.json (trials).
لا حاجة لأي مدخل في papers-list أو papers-manifest: القائمة تُبنى من المفتاح.
ثم: ./scripts/sync-access-gate.sh && git add -A && git commit && git push
"""
import argparse, json, os, shutil
import pymupdf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = os.path.join(ROOT, 'data', 'access.json')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--slug', required=True)
    ap.add_argument('--id', required=True)
    ap.add_argument('--title', required=True)
    ap.add_argument('--html')
    ap.add_argument('--pdf', required=True)
    a = ap.parse_args()

    cfg0 = json.load(open(CFG, encoding='utf-8'))
    ent = None
    for o in cfg0['open']:
        if o.get('path', '').replace('.html', '').rstrip('/') == '/review/%s' % a.slug:
            ent = o
    if ent is None:
        raise SystemExit('لا يوجد سطر لهذه الصفحة في data/access.json: %s' % a.slug)
    # مجلد الاختبارات = مجلد أول اختبار موجود، و إلا review/<slug>/
    tr0 = (ent.get('trials') or [{}])[0]
    if tr0.get('pdf'):
        rel_dir = os.path.dirname(tr0['pdf'].lstrip('/'))
        base = os.path.join(ROOT, rel_dir)
        url_dir = '/' + rel_dir
    else:
        base = os.path.join(ROOT, 'review', a.slug)
        url_dir = '/review/%s' % a.slug
    os.makedirs(base, exist_ok=True)
    pdf_dst = os.path.join(base, 't%s.pdf' % a.id)
    if os.path.abspath(a.pdf) != os.path.abspath(pdf_dst):
        shutil.copy(a.pdf, pdf_dst)
    pages = pymupdf.open(pdf_dst).page_count
    html_url = None
    if a.html:
        if os.path.abspath(a.html) != os.path.abspath(os.path.join(base, 't%s.html' % a.id)):
            shutil.copy(a.html, os.path.join(base, 't%s.html' % a.id))
        html_url = '%s/t%s.html' % (url_dir, a.id)

    cfg = cfg0
    entry = ent
    trials = [t for t in entry.get('trials', []) if t.get('id') != 't' + a.id]
    trials.append({"id": 't' + a.id, "title": a.title, "pages": pages,
                   "pdf": '%s/t%s.pdf' % (url_dir, a.id), "html": html_url})
    entry['trials'] = trials
    json.dump(cfg, open(CFG, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print('trial t%s: %d صفحة، html=%s' % (a.id, pages, html_url))
    print('التالي: ./scripts/sync-access-gate.sh && git add -A && git commit -m "..." && git push')


if __name__ == '__main__':
    main()
