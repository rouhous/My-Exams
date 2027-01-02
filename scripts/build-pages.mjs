#!/usr/bin/env node
/* بناء نسخة GitHub Pages من الموقع: تُوضع في dist-pages/ وتُنشر على فرع gh-pages.
   القاعدة: المشروع يُخدَم تحت /My-Exams/ ، وGitHub Pages لا يعرف الروابط النظيفة (/grade)،
   وحدّ الموقع المنشور ١ جيجابايت — لذلك تُستثنى الأصوات (تبقى على myexams) والصفوف المغلقة.
   الاستخدام: node scripts/build-pages.mjs [--out dist-pages] [--max-mb 1024] */
import { cp, mkdir, rm, readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const PREF = '/My-Exams';
const args = process.argv.slice(2);
const outArg = args.indexOf('--out');
const OUT = path.resolve(ROOT, outArg > -1 ? args[outArg + 1] : 'dist-pages');
const maxArg = args.indexOf('--max-mb');
const MAX_MB = maxArg > -1 ? Number(args[maxArg + 1]) : 1024;

const SKIP = ['.git', 'node_modules', 'dist-pages', '.github',
  'shared/audio', 'upper-audio', 'audio-natural',
  'grade5', 'grade9', 'grade10', 'grade11', 'grades5-6', 'grades7-8',
  'mixed-exams', 'targeted_units', 'revision', 'android-app', 'android-shell', 'review'];
const SKIP_EXT = ['.zip'];

const PAGE_NAMES = ['available', 'grade', 'term', 'subject', 'paper', 'papers', 'exams', 'train',
  'past-exams', 'review', 'index'];
const URL_PREFIXES = ['shared', 'data', 'img', 'icons', 'assets', 'papers', 'review', 'grade', 'term',
  'subject', 'paper', 'exams', 'train', 'available', 'past-exams', 'manifest', 'favicon', 'index',
  'counter', 'results', 'mistakes', 'summaries', 'interactive', 'lesson', 'unit', 'practice',
  'english', 'cards', 'tree', 'ztest', 'analytics', 'privacy', 'draft-paper', 'papers-list',
  'upper-grades-practice', 'grade-skills', 'grade12-skills', 'english-train', 'english-unit',
  'app-version', 'ads'];

/* كل ورقة لها ملف قصاصات قوانين حتى لو كان فارغًا: الطبقة لا تطلب ملفًا غير موجود،
   والقصاصات الحقيقية تُضاف لاحقًا فتستبدل الفارغ. */
async function ensureLawsCrops() {
  const ovDir = path.join(ROOT, 'shared', 'overlay');
  if (!existsSync(ovDir)) return 0;
  let made = 0;
  for (const d of await readdir(ovDir)) {
    const dir = path.join(ovDir, d);
    try { if (!(await stat(dir)).isDirectory()) continue; } catch { continue; }
    const f = path.join(dir, 'laws-crops.json');
    if (!existsSync(f)) {
      await writeFile(f, JSON.stringify({ crops: [] }, null, 0) + '\n', 'utf8');
      made++;
    }
  }
  return made;
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const alt = URL_PREFIXES.slice().sort((a, b) => b.length - a.length).map(esc).join('|');
const absRef = new RegExp(`(["'\\(=,\\s])/(?!${esc(PREF)}/)(${alt})(?![\\w-])`, 'g');
const pageAlt = PAGE_NAMES.slice().sort((a, b) => b.length - a.length).map(esc).join('|');
const cleanUrl = new RegExp(`(${esc(PREF)}/)(${pageAlt})(?=[?"'\\)\\s]|$)`, 'g');

async function walk(dir, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const rel = path.relative(ROOT, p).split(path.sep).join('/');
    if (SKIP.some((s) => rel === s || rel.startsWith(s + '/'))) continue;
    if (e.isDirectory()) await walk(p, out);
    else if (!SKIP_EXT.includes(path.extname(e.name))) out.push(rel);
  }
  return out;
}

const files = await walk(ROOT);
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
let bytes = 0;
for (const rel of files) {
  const dst = path.join(OUT, rel);
  await mkdir(path.dirname(dst), { recursive: true });
  await cp(path.join(ROOT, rel), dst);
  bytes += (await stat(dst)).size;
}

/* ١) المسارات المطلقة → /My-Exams/…  ٢) الروابط النظيفة → .html */
const textExt = new Set(['.html', '.js', '.json', '.css', '.webmanifest']);
let touched = 0;
async function rewrite(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { await rewrite(p); continue; }
    if (!textExt.has(path.extname(e.name))) continue;
    const before = await readFile(p, 'utf8');
    const after = before.replace(absRef, `$1${PREF}/$2`).replace(cleanUrl, `$1$2.html`);
    if (after !== before) { await writeFile(p, after); touched++; }
  }
}
await rewrite(OUT);

/* ٣) مفتاح الوصول: allow و redirects.from تُطابق المسار بعد نزع البادئة، والباقي يُبادأ */
const cfgPath = path.join(OUT, 'data/access.json');
const cfg = JSON.parse(await readFile(cfgPath, 'utf8'));
const withHtml = (v) => {
  if (typeof v !== 'string' || !v.startsWith('/')) return v;
  const [head, tail] = [v.split('?')[0], v.includes('?') ? '?' + v.split('?').slice(1).join('?') : ''];
  const name = head.replace(/^\/+|\/+$/g, '');
  return (PAGE_NAMES.includes(name) ? `/${name}.html` : head) + tail;
};
const withPref = (v) => {
  if (typeof v !== 'string' || !v.startsWith('/') || v.startsWith(PREF)) return v;
  const u = withHtml(v);
  const [head, tail] = [u.split('?')[0], u.includes('?') ? '?' + u.split('?').slice(1).join('?') : ''];
  return PREF + head + tail;
};
/* قائمة السماح تبقى بلا بادئة: البوابة تنزع /My-Exams قبل المطابقة. */
cfg.allow = (cfg.allow || []).map((a) => { const bare = String(a).replace(/^\/My-Exams/, ''); return bare.endsWith('/') ? bare : withHtml(bare); });
cfg.redirects = (cfg.redirects || []).map((r) => ({ from: withHtml(r.from), to: withPref(r.to) }));
/* allowQuery.paths تُقارَن بعد نزع البادئة، فتُعاد بلا بادئة. */
if (cfg.allowQuery && Array.isArray(cfg.allowQuery.paths)) {
  cfg.allowQuery.paths = cfg.allowQuery.paths.map((v) => String(v).replace(new RegExp('^' + PREF), ''));
}
cfg.home = withPref(cfg.home || '/My-Exams/available');
for (const o of cfg.open || []) o.path = withPref(o.path || '');
if (cfg.gradeCard) cfg.gradeCard.path = withPref(cfg.gradeCard.path);
if (cfg.nextExam) {
  cfg.nextExam.path = withPref(cfg.nextExam.path);
  cfg.nextExam.source = withPref(cfg.nextExam.source);
}
await writeFile(cfgPath, JSON.stringify(cfg, null, 1));

/* ٤) البوابة: تقرأ ملفها من البادئة وتنزع البادئة قبل المطابقة */
const gatePath = path.join(OUT, 'shared/access-gate.js');
let gate = await readFile(gatePath, 'utf8');
gate = gate.replace(/var CFG_URL = '[^']*';/, `var CFG_URL = '${PREF}/data/access.json';`);
gate = gate.replace(/var path = location\.pathname[^;]*;/,
  `var path = location.pathname.replace(/^\\/My-Exams(?=\\/|$)/, '').replace(/\\/+$/, '') || '/My-Exams/index.html';`);
gate = gate.replace(/cfg\.home \|\| '[^']*'/, `cfg.home || '${PREF}/available.html'`);
await writeFile(gatePath, gate);

/* ٥) ختم بصمة البوابة في كل الصفحات: وسم قديم = نسخة قديمة من الملف على الـCDN */
{
  const { createHash } = await import('node:crypto');
  const gateBuf = await readFile(path.join(OUT, 'shared/access-gate.js'));
  const gv = createHash('md5').update(gateBuf).digest('hex').slice(0, 8);
  let stamped = 0;
  async function restamp(dir) {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { await restamp(p); continue; }
      if (path.extname(e.name) !== '.html') continue;
      const before = await readFile(p, 'utf8');
      const after = before.replace(/(shared\/access-gate\.js\?v=)[0-9a-f]+/g, `$1${gv}`);
      if (after !== before) { await writeFile(p, after); stamped++; }
    }
  }
  await restamp(OUT);
  console.log(`بوابة الوصول: بصمة ${gv} في ${stamped} صفحة`);
}

/* ٥ب) ختم بصمة overlay.js/css: بدونها يخدم الـCDN نسخة قديمة من الطبقة */
{
  const { createHash } = await import('node:crypto');
  const h = async (f) => createHash('md5').update(await readFile(path.join(OUT, f))).digest('hex').slice(0, 8);
  let ojs = '', ocss = '', pjs = '';
  try { ojs = await h('shared/overlay.js'); } catch (e) {}
  try { ocss = await h('shared/overlay.css'); } catch (e) {}
  try { pjs = await h('shared/paper.js'); } catch (e) {}
  let n = 0;
  async function walk(dir) {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { await walk(p); continue; }
      if (!/\.(html|js)$/.test(e.name)) continue;
      const before = await readFile(p, 'utf8');
      let after = before;
      if (ojs) after = after.replace(/(shared\/overlay\.js\?v=)[0-9a-zA-Z]+/g, `$1${ojs}`);
      if (ocss) after = after.replace(/(shared\/overlay\.css\?v=)[0-9a-zA-Z]+/g, `$1${ocss}`);
      if (pjs) after = after.replace(/(shared\/paper\.js\?v=)[0-9a-zA-Z]+/g, `$1${pjs}`);
      if (after !== before) { await writeFile(p, after); n++; }
    }
  }
  await walk(OUT);
  console.log(`طبقة الصورة: بصمة ${ojs}/${ocss} في ${n} ملفًا`);
}

const mb = bytes / 1048576;
  console.log('قصاصات القوانين: أُنشئ ' + (await ensureLawsCrops()) + ' ملفًا فارغًا');

console.log(`dist-pages: ${files.length} ملفًا · ${mb.toFixed(0)} م.ب · ${touched} ملفًا أُعيدت كتابته · الحد ${MAX_MB} م.ب`);
if (mb > MAX_MB) {
  console.error(`✗ الحجم ${mb.toFixed(0)} م.ب يتجاوز حدّ GitHub Pages (${MAX_MB} م.ب) — لن يُنشر.`);
  process.exit(1);
}
