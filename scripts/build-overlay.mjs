#!/usr/bin/env node
/* يبني طبقة تفاعلية فوق صورة ورقة أصلية (PDF):
   - يصوّر كل صفحة JPG بدقة مقروءة
   - يستخرج مواضع بدائل الاختيار (أ. ب. ج. د.) من pdftotext -bbox
   - يكتب shared/overlay/<id>/boxes.json بالإحداثيات بمقاس الصورة الأصلي
   الاستخدام: node scripts/build-overlay.mjs --id <paper-id> --pdf <path.pdf> [--dpi 150] */
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile, readdir, rm } from 'node:fs/promises';
import { existsSync, readFileSync, rmSync } from 'node:fs';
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


/* ٢ب) صفحات بلا طبقة نص (ممسوحة): OCR عربي يقترح مواضع البدائل.
   لا نعتمد على قراءة الحرف نفسه (OCR يخطئ فيه)، بل على شبكة الأعمدة:
   - نجمع كل الكلمات القصيرة المرشّحة كعلامة بديل، ونستخرج منها أعمدة x المتكررة.
   - كل صف (نفس y) يحمل بدائل، والخلية تمتد من علامتها إلى علامة العمود التالي (RTL).
   الناتج اقتراح؛ المراجعة بالعين تبقى. */
function tessdataDir() {
  const cands = [process.env.TESSDATA_DIR, path.join(process.env.HOME || '', 'tessdata'),
    '/usr/share/tesseract-ocr/4.00/tessdata', '/usr/share/tesseract-ocr/5/tessdata',
    '/usr/share/tesseract-ocr/4.00/tessdata'].filter(Boolean);
  for (const d of cands) { try { if (existsSync(path.join(d, 'ara.traineddata'))) return d; } catch (e) {} }
  return null;
}
function ocrWords(img, dir) {
  const base = img.replace(/\.jpg$/, '');
  try {
    execFileSync('tesseract', [img, base, '-l', 'ara', '--tessdata-dir', dir, '-c', 'tessedit_create_tsv=1'],
      { stdio: 'ignore' });
  } catch (e) { return []; }
  const tsvPath = base + '.tsv';
  if (!existsSync(tsvPath)) return [];
  const lines = readFileSync(tsvPath, 'utf8').split('\n');
  rmSync(tsvPath, { force: true });
  const out = [];
  for (const ln of lines.slice(1)) {
    const c = ln.split('\t');
    if (c.length < 12) continue;
    const t = (c[11] || '').trim(); const conf = Number(c[10]);
    if (!t || !(conf > 25)) continue;
    out.push({ x: +c[6], y: +c[7], w: +c[8], h: +c[9], conf, t });
  }
  return out;
}
const OPT_LETTERS = ['أ', 'ا', 'ب', 'ج', 'د', 'ه', 'هـ', 'و'];
const looksMarker = (t) => {
  const s = t.replace(/[)(.\-،:"'٠-٩0-9\s]/g, '');
  return s.length >= 1 && s.length <= 2 && [...s].every((ch) => OPT_LETTERS.includes(ch));
};
function ocrBoxes(pdfPath, pageNo, imgW, imgH, outDir) {
  const dir = tessdataDir();
  if (!dir) return { boxes: [], note: 'لا حزمة عربية' };
  /* دقة أعلى للـOCR: الحروف الصغيرة لا تُقرأ عند ١٥٠dpi */
  const hi = path.join(outDir, 'ocr');
  let words = [];
  let scale = 1;
  try {
    execFileSync('pdftoppm', ['-f', String(pageNo), '-l', String(pageNo), '-r', '300', '-png', '-singlefile',
      pdfPath, hi], { stdio: 'ignore' });
    const info = execFileSync('file', [hi + '.png']).toString();
    const dims = [...info.matchAll(/(\d{3,5})x(\d{3,5})/g)].pop();
    if (dims) scale = imgW / Number(dims[1]);
    words = ocrWords(hi + '.png', dir).map((w) => ({ ...w, x: w.x * scale, y: w.y * scale, w: w.w * scale, h: w.h * scale }));
    rmSync(hi + '.png', { force: true });
  } catch (e) { return { boxes: [], note: 'تعذّر تصوير الصفحة للـOCR' }; }
  const marks = words.filter((w) => looksMarker(w.t) && w.h > 12);
  if (marks.length < 6) return { boxes: [], note: `كلمات قليلة (${marks.length})` };
  /* أعمدة x: تجميع مراكز العلامات بسماحية 60 بكسل */
  const cx = marks.map((w) => w.x + w.w / 2).sort((a, b) => a - b);
  const cols = [];
  cx.forEach((x) => {
    const c = cols.find((k) => Math.abs(k.x - x) < 60);
    if (c) { c.n++; c.x = (c.x * (c.n - 1) + x) / c.n; } else cols.push({ x, n: 1 });
  });
  const good = cols.filter((c) => c.n >= 3).sort((a, b) => b.x - a.x);   /* من اليمين لليسار */
  if (good.length < 2) return { boxes: [], note: 'أعمدة غير مستقرة' };
  /* صفوف: تجميع العلامات القريبة من كل عمود بحسب y */
  const rows = [];
  marks.forEach((w) => {
    const c = w.x + w.w / 2;
    if (!good.some((g) => Math.abs(g.x - c) < 60)) return;
    const r = rows.find((k) => Math.abs(k.y - w.y) < 26);
    if (r) { r.items.push(w); r.y = (r.y * (r.items.length - 1) + w.y) / r.items.length; }
    else rows.push({ y: w.y, items: [w] });
  });
  const out = [];
  rows.forEach((r) => {
    if (r.items.length < 2) return;
    const h = Math.max(46, Math.max(...r.items.map((w) => w.h)) * 2.6);
    good.forEach((g, i) => {
      const near = r.items.find((w) => Math.abs((w.x + w.w / 2) - g.x) < 60);
      if (!near) return;
      const right = Math.round(g.x + 14);
      const left = i + 1 < good.length ? Math.round(good[i + 1].x + 30) : Math.max(20, right - 360);
      out.push({ p: pageNo, x: Math.max(6, left), y: Math.round(r.y - h * 0.3), w: Math.max(40, right - left), h: Math.round(h), kind: 'option', i });
    });
  });
  return { boxes: out, note: `${marks.length} علامة · ${good.length} أعمدة · ${out.length} خلية` };
}

/* مقاس الصورة الفعلي من أول صفحة (يحتمل دوران الصفحة في الـPDF) */
let imgW = Math.round((W / 72) * dpi), imgH = Math.round((H / 72) * dpi);
try {
  const info = execFileSync('file', [path.join(OUT, files[0])]).toString();
  const all = [...info.matchAll(/(\d{2,5})x(\d{2,5})/g)];
  const dim = all[all.length - 1];   /* آخر زوج هو مقاس الصورة، والأول كثافة الطباعة */
  if (dim) { imgW = Number(dim[1]); imgH = Number(dim[2]); }
} catch (e) {}

/* ٣) OCR للصفحات الممسوحة التي لم يخرج لها نص */
const pagesWithBoxes = new Set(boxes.map((b) => b.p));
const ocrNotes = [];
for (let i = 0; i < files.length; i++) {
  const pno = i + 1;
  if (pagesWithBoxes.has(pno)) continue;
  /* أولًا: كاشف العلامات الهندسي (أدقّ من OCR على هذه الأوراق) */
  let det = [];
  try {
    det = JSON.parse(execFileSync('python3', [path.join(ROOT, 'scripts/overlay-detect.py'), path.join(OUT, files[i])],
      { maxBuffer: 8 * 1024 * 1024 }).toString() || '[]');
  } catch (e) { det = []; }
  if (det.length) {
    det.forEach((b) => boxes.push({ p: pno, ...b }));
    ocrNotes.push(`ص${pno}: كشف هندسي ${det.length} خلية`);
    continue;
  }
  const r = ocrBoxes(pdf, pno, imgW, imgH, OUT);
  if (r.boxes.length) { boxes.push(...r.boxes); ocrNotes.push(`ص${pno}: OCR ${r.note}`); }
  else if (r.note) ocrNotes.push(`ص${pno}: ${r.note}`);
}

const out = {
  id, pdf: path.basename(pdf), dpi,
  w: imgW, h: imgH,
  pages: files, boxes,
  ocr: ocrNotes.length ? ocrNotes : undefined,
};
await writeFile(path.join(OUT, 'boxes.json'), JSON.stringify(out, null, 1));
console.log(`overlay ${id}: ${pages} صفحة · ${boxes.length} بديلًا · ${out.w}×${out.h}`);
