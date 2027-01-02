#!/usr/bin/env python3
"""يبني صفحة «مراجعة + اختبارات» لأي صف/مادة بنفس قالب علوم صف ٦.

مثال:
  python3 scripts/build-review-page.py \
    --slug g7-science --grade 7 --subject "العلوم" --term 1 \
    --title "مراجعة العلوم — الصف السابع — الفصل الأول" \
    --review-pdf /downloads/rev7.pdf --review-html /downloads/rev7.html \
    --trial "1:اختبار تجريبي ١:/downloads/t1.pdf:/downloads/t1.html" \
    --trial "2:اختبار تجريبي ٢:/downloads/t2.pdf:/downloads/t2.html"

يُخرج: review/<slug>.html، review/<slug>/pdf + pages + trials، و يضيف السطر في data/access.json.
"""
import argparse, json, os, re, shutil, subprocess, sys, tempfile
import pymupdf
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEMPLATE = os.path.join(ROOT, 'review', 'g6-science.html')
CFG = os.path.join(ROOT, 'data', 'access.json')


def render_pages(pdf_path, out_dir, prefix):
    os.makedirs(out_dir, exist_ok=True)
    doc = pymupdf.open(pdf_path)
    for i, page in enumerate(doc, start=1):
        pix = page.get_pixmap(dpi=150)
        png = os.path.join(tempfile.gettempdir(), 'rp%03d.png' % i)
        pix.save(png)
        im = Image.open(png).convert('RGB')
        im.save(os.path.join(out_dir, '%s%02d.webp' % (prefix, i)), 'WEBP', quality=80, method=6)
        os.remove(png)
    return doc.page_count


def cover_from(pdf_path, out_path, card_path):
    doc = pymupdf.open(pdf_path)
    png = os.path.join(tempfile.gettempdir(), 'cover_src.png')
    doc[0].get_pixmap(dpi=150).save(png)
    im = Image.open(png).convert('RGB')
    im.save(out_path, 'WEBP', quality=88, method=6)
    c = im.copy(); c.thumbnail((560, 560), Image.LANCZOS)
    c.save(card_path, 'WEBP', quality=85, method=6)
    os.remove(png)


VP = '<meta name="viewport" content="width=device-width, initial-scale=1">'
FIX = ('<style id="mobile-fit">@media screen and (max-width:900px){'
       '.page{width:100%!important;height:auto!important;min-height:0!important;overflow:visible!important;'
       'padding:6mm 4mm 8mm!important;margin:0 auto 4mm!important}'
       'html,body{max-width:100%!important;overflow-x:hidden!important}'
       'img,svg{max-width:100%!important;height:auto!important}'
       'table{max-width:100%!important}td,th{word-break:break-word}}</style>')


def inject_mobile(src, dst):
    """ينسخ ملف HTML تفاعلي و يضيف viewport + قاعدة جوال إن كانت ناقصة."""
    import re
    s = open(src, encoding='utf-8', errors='replace').read()
    if 'name="viewport"' not in s:
        s = re.sub(r'(<meta[^>]*charset[^>]*>)', r'\1\n' + VP, s, count=1)
        if 'name="viewport"' not in s:
            s = s.replace('<head>', '<head>\n' + VP, 1)
    if '<style id="mobile-fit">' in s:
        s = re.sub(r'<style id="mobile-fit">.*?</style>', FIX, s, count=1, flags=re.S)
    else:
        s = s.replace('</head>', FIX + '\n</head>', 1)
    open(dst, 'w', encoding='utf-8').write(s)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--slug', required=True)
    ap.add_argument('--grade', required=True)
    ap.add_argument('--subject', required=True)
    ap.add_argument('--term', default='1')
    ap.add_argument('--title', required=True)
    ap.add_argument('--review-pdf', required=True)
    ap.add_argument('--review-html')
    ap.add_argument('--trial', action='append', default=[])
    a = ap.parse_args()

    slug = a.slug
    base = os.path.join(ROOT, 'review', slug)
    os.makedirs(base, exist_ok=True)

    pdf_dst = os.path.join(ROOT, 'review', slug + '-f1.pdf')
    shutil.copy(a.review_pdf, pdf_dst)
    pages_dir = os.path.join(ROOT, 'review', slug + '-pages')
    os.makedirs(pages_dir, exist_ok=True)
    n = render_pages(pdf_dst, pages_dir, slug + '-f1-')
    cover = os.path.join(ROOT, 'review', slug + '-cover.webp')
    cover_card = os.path.join(ROOT, 'review', slug + '-cover-card.webp')
    cover_from(pdf_dst, cover, cover_card)

    tests = None
    if a.review_html:
        tests = '/review/%s-interactive.html' % slug
        inject_mobile(a.review_html, os.path.join(ROOT, 'review', slug + '-interactive.html'))

    trials = []
    for spec in a.trial:
        tid, ttitle, tpdf, thtml = spec.split(':', 3)
        tbase = os.path.join(ROOT, 'review', slug + '-t')
        os.makedirs(tbase, exist_ok=True)
        tp = os.path.join(tbase, 't%s.pdf' % tid)
        shutil.copy(tpdf, tp)
        tpages = pymupdf.open(tp).page_count
        th = None
        if thtml:
            th = '/review/%s-t/t%s.html' % (slug, tid)
            inject_mobile(thtml, os.path.join(tbase, 't%s.html' % tid))
        trials.append({"id": 't' + tid, "title": ttitle, "pages": tpages,
                       "pdf": '/review/%s-t/t%s.pdf' % (slug, tid), "html": th})

    # صفحة من القالب، مع استبدال كل ما يخصّ صف ٦ بقيم الصف الجديد
    html = open(TEMPLATE, encoding='utf-8').read()
    GRADE_AR = {5: 'الخامس', 6: 'السادس', 7: 'السابع', 8: 'الثامن', 9: 'التاسع',
                10: 'العاشر', 11: 'الحادي عشر', 12: 'الثاني عشر'}
    AR = '٠١٢٣٤٥٦٧٨٩'
    ard = lambda x: str(x).translate(str.maketrans('0123456789', AR))
    ga = GRADE_AR.get(int(a.grade), a.grade)
    html = html.replace('g6-science', slug)
    html = html.replace('مراجعة العلوم — الصف السادس — الفصل الأول', a.title)
    html = html.replace('العلوم الصف السادس', 'العلوم الصف ' + ga)
    html = html.replace('الصف السادس', 'الصف ' + ga)
    html = html.replace('لصف السادس', 'للصف ' + ga)
    html = html.replace('٤٢ صفحة', '%s صفحة' % ard(n))
    html = html.replace('٤٢', ard(n))
    html = html.replace('var g6=(PAPERS', 'var sub=(PAPERS').replace('var arr=g6[String(f.term)]', 'var arr=sub[String(f.term)]')
    out_html = os.path.join(ROOT, 'review', slug + '.html')
    open(out_html, 'w', encoding='utf-8').write(html)
    left = sorted(set(re.findall(r'g6|السادس', html)))
    if left:
        print('تحذير: بقايا صف ٦ في الصفحة:', left)

    cfg = json.load(open(CFG, encoding='utf-8'))
    entry = {
        "grade": int(a.grade), "subject": a.subject, "term": int(a.term),
        "title": a.title,
        "desc": "مراجعة و تدريب، اختبارات تفاعلية، و ملف PDF للتصفح و التنزيل.",
        "path": "/review/%s.html" % slug,
        "img": "/review/%s-cover-card.webp" % slug,
        "cover": "/review/%s-cover.webp" % slug,
        "coverCap": a.title,
        "coverSub": "الفصل الدراسي الأول · %d صفحة" % n,
        "pdf": "/review/%s-f1.pdf" % slug,
        "pages": n,
        "pagesDir": "/review/%s-pages/%s-f1-" % (slug, slug),
        "moe": {"grade": str(a.grade), "subject": a.subject, "term": str(a.term)},
        "tests": tests,
        "trials": trials,
    }
    opens = [o for o in cfg['open'] if o.get('path') != entry['path']]
    opens.append(entry)
    cfg['open'] = opens
    allow = cfg.setdefault('allow', [])
    for p in ('/review/%s' % slug,):
        if p not in allow:
            allow.append(p)
    pre = cfg.setdefault('allowQuery', {}).setdefault('prefix', [])
    if '%s-' % slug not in pre:
        pre.append('%s-' % slug)
    json.dump(cfg, open(CFG, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)

    print('page  /review/%s.html  (%d pages, %d trials)' % (slug, n, len(trials)))
    print('run: ./scripts/sync-access-gate.sh && git add -A && git commit && git push')


if __name__ == '__main__':
    main()
