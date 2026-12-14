/* يختم كل فهرس مولَّد وكل أصل تُحمّله الصفحات ببصمة محتواه (?v=<hash>).
   بهذا لا يمكن أن يخدم المتصفح نسخة قديمة بعد إعادة توليد الملف: الرابط نفسه يتغير.
   يُشغَّل بعد أي توليد: node scripts/stamp-indexes.mjs */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const INDEXES = [
  'shared/papers-list.js', 'shared/papers-manifest.js', 'shared/papers-index.js',
  'shared/past-interactive.js', 'shared/zunits.js', 'shared/zsubjects.js',
  'shared/zaw.js', 'shared/zpast.js', 'shared/mistakes-index.js',
];

/* أصول واجهة نكتبها بأنفسنا: تُختم بنفس الطريقة، ولا تُترك بترقيم يدوي (?v=1) */
const ASSETS = ['shared/exam-tree-ui.js', 'shared/exam-tree-ui.css'];

const md5 = (f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);

const hash = {};
for (const f of INDEXES) {
  if (!fs.existsSync(f)) continue;
  hash[path.basename(f)] = md5(f);
}

/* واجهة الشجرة تحمّل قائمة الاختبارات بنفسها، فبصمتها تُكتب داخل الملف قبل ختم الملف نفسه. */
const uiPath = 'shared/exam-tree-ui.js';
if (fs.existsSync(uiPath) && hash['papers-list.js']) {
  const src = fs.readFileSync(uiPath, 'utf8');
  const next = src.replace(/(LIST_URL\s*=\s*'\.\/shared\/papers-list\.js)(\?v=[0-9A-Za-z]+)?(')/,
    "$1?v=" + hash['papers-list.js'] + "$3");
  if (next !== src) fs.writeFileSync(uiPath, next);
}

for (const f of ASSETS) {
  if (!fs.existsSync(f)) continue;
  hash[path.basename(f)] = md5(f);
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

let changed = 0;
for (const file of walk('.')) {
  let s = fs.readFileSync(file, 'utf8');
  const before = s;
  for (const name of Object.keys(hash)) {
    const esc = name.replace(/\./g, '\\.');
    const withV = new RegExp(esc + '\\?v=[0-9A-Za-z]+', 'g');
    const noV = new RegExp(esc + '(?!\\?v=)', 'g');
    if (withV.test(s)) s = s.replace(withV, name + '?v=' + hash[name]);
    else if (new RegExp(esc).test(s)) s = s.replace(noV, name + '?v=' + hash[name]);
  }
  if (s !== before) { fs.writeFileSync(file, s); changed++; }
}
console.log('stamped', Object.keys(hash).length, 'files across', changed, 'html files');
console.log(Object.entries(hash).map(([k, v]) => k + '=' + v).join('  '));
