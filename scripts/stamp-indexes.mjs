/* يختم كل فهرس مولَّد ببصمة محتواه (?v=<hash>) في كل صفحة تحمّله.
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

const hash = {};
for (const f of INDEXES) {
  if (!fs.existsSync(f)) continue;
  hash[path.basename(f)] = crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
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
    const withV = new RegExp(esc + '\\?v=[0-9a-f]+', 'g');
    const noV = new RegExp(esc + '(?!\\?v=)', 'g');
    if (withV.test(s)) s = s.replace(withV, name + '?v=' + hash[name]);
    else if (new RegExp(esc).test(s)) s = s.replace(noV, name + '?v=' + hash[name]);
  }
  if (s !== before) { fs.writeFileSync(file, s); changed++; }
}
console.log('stamped', Object.keys(hash).length, 'indexes across', changed, 'html files');
console.log(Object.entries(hash).map(([k, v]) => k + '=' + v).join('  '));
