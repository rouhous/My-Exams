/* يختم كل ملف مشترك (shared/*.js و shared/*.css) ببصمة محتواه (?v=<hash>) في كل صفحة تحمّله.
   السبب: الحافة تخدم هذه الملفات بـ cache-control: public, max-age=14400، فبلا بصمة يرى
   الطالب نسخة قديمة أربع ساعات بعد أي إصلاح. البصمة من بايتات الملف نفسه فتتغير وحدها.
   يلمس فقط قيم src=/href= ووسائط fetch()، ولا يلمس نصًا مكتوبًا في الصفحة.
   ملفات shared/papers/*.js مستثناة: تُحمَّل ديناميكيًا بـ ?v=Date.now() أو no-store.
   يُشغَّل بعد أي توليد، والبناء نفسه يشغّله: node scripts/stamp-indexes.mjs */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const SKIP_DIRS = new Set(['papers', 'papers-draft', 'ill', 'audio', 'icons', 'fonts', 'img']);

function collect(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (SKIP_DIRS.has(e.name)) continue; collect(p, out); }
    else if (/\.(js|css)$/.test(e.name)) out.push(p);
  }
  return out;
}

export function sharedHashes() {
  const hash = {};
  const seen = new Set();
  for (const f of collect('shared')) {
    const base = path.basename(f);
    if (seen.has(base)) { delete hash[base]; continue; }
    seen.add(base);
    hash[base] = crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
  }
  return hash;
}

/* يعيد كتابة رابط shared/<name> بالبصمة الحالية. أي رابط آخر يُعاد كما هو. */
export function stampUrl(url, hash) {
  const m = /^((?:.*\/)?shared\/)([^/?#]+)(.*)$/.exec(url);
  if (!m) return url;
  const [, prefix, name, rest] = m;
  const h = hash[name];
  if (!h) return url;
  if (!rest) return prefix + name + '?v=' + h;
  if (rest[0] !== '?') return url;
  const params = rest.slice(1).split('&').filter((p) => p && !/^v=/.test(p));
  params.push('v=' + h);
  return prefix + name + '?' + params.join('&');
}

function walkHtml(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

export function stampAll({ quiet = false } = {}) {
  const hash = sharedHashes();
  let changed = 0;
  let touched = 0;
  for (const file of walkHtml('.')) {
    const before = fs.readFileSync(file, 'utf8');
    let n = 0;
    const s = before
      .replace(/((?:src|href)=")([^"]*)(")/g, (m, a, url, b) => { const r = stampUrl(url, hash); if (r !== url) n++; return a + r + b; })
      .replace(/(fetch\(\s*')([^']*)(')/g, (m, a, url, b) => { const r = stampUrl(url, hash); if (r !== url) n++; return a + r + b; });
    if (s !== before) { fs.writeFileSync(file, s); changed++; touched += n; }
  }
  if (!quiet) console.log('stamped', Object.keys(hash).length, 'shared files ·', touched, 'references in', changed, 'html files');
  return { files: Object.keys(hash).length, changed, touched };
}

if (import.meta.url === `file://${process.argv[1]}`) stampAll();
