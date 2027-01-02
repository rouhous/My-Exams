#!/usr/bin/env python3
"""يبني files.json الذي يقرأه تطبيق جاهز للاختبارات (1.5.1+).

يُشغَّل عند كل نشر، فيسرد كل ملف يخدمه الموقع مع حجمه وبصمة sha256.
التطبيق يقارن الحجم المحلي بالحجم المعلن، فينزّل ما هو مفقود أو تغيّر فقط،
ويتجاهل الصوت و PDF والـzip إن وُجدت في القائمة.

الصيغة:
  {"v": 1, "files": [{"p": "shared/ar-digits.js", "s": 5400, "h": "<sha256, 16 hex>"}]}
"""
import hashlib
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'files.json')
# ما يخزّنه التطبيق ويخدمه محليًا
EXTS = {'.html', '.htm', '.css', '.js', '.mjs', '.json', '.webmanifest',
        '.webp', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico',
        '.woff', '.woff2', '.ttf', '.txt', '.xml'}
SKIP_DIRS = {'.git', '.github', 'node_modules', '.idea', '.vscode', 'scripts'}
# نطاق التطبيق: المجلدات والملفات التي تحملها الحزمة. الجديد يُضاف تلقائيًا
# إن وقع داخل أحد هذه المجلدات، فلا ينزل التطبيق بقية ملفات الموقع.
ALLOW_DIRS = ['cdn-cgi/scripts/5c5dd728/cloudflare-static', 'data', 'grade10', 'grade10/units', 'grade10/units/audio', 'grade10/units/final', 'grade10/units/final2', 'grade10/units/final3', 'grade11/core/units', 'grade11/core/units/audio', 'grade11/elective/units', 'grade11/elective/units/audio', 'grade12/core/units', 'grade12/core/units/audio', 'grade12/elective/units', 'grade12/elective/units/audio', 'grade12/elective/units/final', 'grade9', 'grade9/images', 'grade9/images/l1-new', 'grade9/images/unit-listening', 'grade9/unit-exams', 'grade9/unit-exams/audio', 'grade9/unit-remediation', 'grades5-6', 'grades5-6/images', 'grades7-8', 'grades7-8/assets/illustrations', 'mixed-exams', 'shared', 'shared/icons', 'shared/ill', 'shared/ministry', 'shared/papers', 'shared/subjimg', 'shared/zidx', 'shared/zunits', 'targeted_units']
ALLOW_ROOT = ['EXAM_INVENTORY_2026-11-14.json', 'FINAL_RELEASE_AUDIT_2026-11-14.json', 'G7_G8_LISTENING_IMAGE_MAPPING_AUDIT_2026-11-14.json', 'GRADE9_LISTENING_IMAGE_VISUAL_REVIEW_2026-11-14.json', 'MEDIA_STATUS_2026-11-14.json', 'OFFLINE_MEDIA_MANIFEST.json', 'UPPER_GRADES_RELEASE_GATE_2026-11-14.json', 'UPPER_GRADES_SAH_SEM1_2026_SPEC.json', 'counter.html', 'curriculum_units.json', 'english.html', 'exams.html', 'favicon.ico', 'grade-skills.html', 'grade.html', 'grade12-skills.html', 'higher_grades_corrected.json', 'index.html', 'interactive.html', 'lesson.html', 'manifest.webmanifest', 'paper.html', 'past-exams.html', 'privacy.html', 'results.html', 'subject.html', 'summaries.html', 'sw.js', 'tasks_5_to_9_corrected.json', 'term.html', 'unit.html', 'upper-grades-practice.html', 'version.json']



def main():
    files = []
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = sorted(d for d in dirnames if d not in SKIP_DIRS and not d.startswith('.'))
        for fn in sorted(filenames):
            ext = os.path.splitext(fn)[1].lower()
            if ext not in EXTS:
                continue
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, ROOT).replace(os.sep, '/')
            if rel == 'files.json':
                continue
            if os.path.dirname(rel) not in ALLOW_DIRS and rel not in ALLOW_ROOT:
                continue
            with open(full, 'rb') as fh:
                data = fh.read()
            files.append({'p': rel, 's': len(data),
                          'h': hashlib.sha256(data).hexdigest()[:16]})
    files.sort(key=lambda x: x['p'])
    payload = {'v': 1, 'files': files}
    with open(OUT, 'w', encoding='utf-8') as fh:
        json.dump(payload, fh, ensure_ascii=False, separators=(',', ':'))
        fh.write('\n')
    print('files.json: %d files, %d bytes' % (len(files), os.path.getsize(OUT)))


if __name__ == '__main__':
    main()
