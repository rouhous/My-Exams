#!/usr/bin/env node
/* يبني طبقة تفاعلية فوق صورة ورقة أصلية (PDF):
   - يصوّر كل صفحة JPG بدقة مقروءة
   - يستخرج مواضع بدائل الاختيار (أ. ب. ج. د.) من pdftotext -bbox
   - يكتب shared/overlay/<id>/boxes.json بالإحداثيات بمقاس الصورة الأصلي
   الاستخدام: node scripts/build-overlay.mjs --id <paper-id> --pdf <path.pdf> [--dpi 150] */
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';

const args = process.argv.slice(2);
const get = (k, d) => { const i = args.indexOf('--' + k); return i > -1 ? args[i + 1] : d; };
const id = get('id'); const pdf = get('pdf'); const dpi = Number(get('dpi', 150));
if (!id || !pdf) { console.error('usage: --id <paper-id> --pdf <file.pdf> [--dpi 150]'); process.exit(2); }

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const OUT = path.join(ROOT, 'shared/overlay', id);
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

/* ١) صفحات الورقة صورًا */
execFileSync('pdftoppm', ['-r', String(dpi), '-jpeg', '-jpegopt', 'quality=82', pdf, path.join(OUT, 'p')], { stdio: 'inherit' });
const files = (await readdir(OUT)).filter((f) => /^p-\d+\.jpg$/.test(f)).sort();
const pages = files.length;

/* ٢) مواضع الكلمات لاستخراج البدائل */
const bbox = execFileSync('pdftotext', ['-bbox', pdf, '-'], { maxBuffer: 64 * 1024 * 1024 }).toString();
const pageRe = /<page width="([\d.]+)" height="([\d.]+)">([\s\S]*?)<\/page>/g;
const wordRe = /<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g;
const MARK = /^[أ-ي]$/;
const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
const boxes = [];
let m, pageNo = 0, W = 0, H = 0;
while ((m = pageRe.exec(bbox))) {
  pageNo++;
  W = Number(m[1]); H = Number(m[2]);
  const words = [...m[3].matchAll(wordRe)].map((w) => ({ x1: +w[1], y1: +w[2], x2: +w[3], y2: +w[4], t: w[5] }));
  /* علامة البديل: كلمة من حرف واحد من LETTERS أو «أ.» */
  const marks = words.filter((w) => MARK.test(w.t.replace(/[.،]/g, '')) && LETTERS.includes(w.t.replace(/[.،]/g, '')));
  /* نجمع البدائل المتجاورة أفقيًّا في صفوف (نفس y تقريبًا) */
  const rows = [];
  marks.forEach((w) => {
    const r = rows.find((row) => Math.abs(row.y - w.y1) < 6);
    if (r) r.items.push(w); else rows.push({ y: w.y1, items: [w] });
  });
  rows.forEach((row) => {
    row.items.sort((a, b) => a.x1 - b.x1);
    if (row.items.length < 2) return;
    const h = Math.max(...row.items.map((w) => w.y2 - w.y1)) * 3.2;
    row.items.forEach((w, i) => {
      const next = row.items[i + 1];
      const x1 = w.x1 - 6;
      const x2 = next ? next.x1 - 6 : Math.min(W, w.x1 + (w.x2 - w.x1) * 14);
      boxes.push({
        p: pageNo,
        x: Math.round(x1), y: Math.round(row.y - h * 0.25),
        w: Math.round(Math.max(28, x2 - x1)), h: Math.round(h),
        kind: 'option', i, label: w.t.replace(/[.،]/g, ''),
      });
    });
  });
}

/* مقاس الصورة الفعلي من أول صفحة (يحتمل دوران الصفحة في الـPDF) */
let imgW = Math.round((W / 72) * dpi), imgH = Math.round((H / 72) * dpi);
try {
  const info = execFileSync('file', [path.join(OUT, files[0])]).toString();
  const all = [...info.matchAll(/(\d{2,5})x(\d{2,5})/g)];
  const dim = all[all.length - 1];   /* آخر زوج هو مقاس الصورة، والأول كثافة الطباعة */
  if (dim) { imgW = Number(dim[1]); imgH = Number(dim[2]); }
} catch (e) {}

const out = {
  id, pdf: path.basename(pdf), dpi,
  w: imgW, h: imgH,
  pages: files, boxes,
};
await writeFile(path.join(OUT, 'boxes.json'), JSON.stringify(out, null, 1));
console.log(`overlay ${id}: ${pages} صفحة · ${boxes.length} بديلًا · ${out.w}×${out.h}`);
