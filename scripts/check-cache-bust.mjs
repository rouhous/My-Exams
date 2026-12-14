/* حارس كسر الكاش: الملفات المولَّدة تُخدَم من الحافة بـ cache-control: public, max-age=14400،
   فأي صفحة تطلبها بلا ?v=<بصمة المحتوى> تعرض نسخة قديمة للطالب أربع ساعات.
   يفحص: (١) كل إشارة إلى فهرس مولَّد تحمل ?v= وبصمة مطابقة لمحتواه الآن،
          (٢) كل fetch لملف بيانات محلي يستخدم cache:'no-store' أو ?v=.
   يفشل البناء ويطبع كل موضع مخالف.
     node scripts/check-cache-bust.mjs */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const INDEXES = [
  'shared/papers-list.js', 'shared/papers-manifest.js', 'shared/papers-index.js',
  'shared/past-interactive.js', 'shared/zunits.js', 'shared/zsubjects.js',
  'shared/zaw.js', 'shared/zpast.js', 'shared/mistakes-index.js',
];

function md5(f) {
  return crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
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

export function checkCacheBust({ quiet = false } = {}) {
  const hash = {};
  for (const f of INDEXES) if (fs.existsSync(f)) hash[path.basename(f)] = md5(f);
  const bad = [];
  let refs = 0;
  for (const file of walk('.')) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
      for (const [name, h] of Object.entries(hash)) {
        /* إشارة تحميل: src= أو href= */
        const attr = new RegExp('(?:src|href)="[^"]*' + name.replace(/\./g, '\\.') + '([^"]*)"', 'g');
        let m;
        while ((m = attr.exec(line))) {
          refs++;
          const q = m[1];
          const v = /[?&]v=([0-9a-f]+)/.exec(q);
          if (!v) bad.push({ file, line: i + 1, what: name, why: 'بلا ?v=' });
          else if (v[1] !== h) bad.push({ file, line: i + 1, what: name, why: `بصمة قديمة ${v[1]} بدل ${h}` });
        }
      }
      /* fetch لملف بيانات محلي */
      const fet = /fetch\(\s*'\.\/(?:shared|data)\/[^']+'\s*(,\s*\{[^}]*\})?/g;
      let f;
      while ((f = fet.exec(line))) {
        refs++;
        const opts = f[1] || '';
        const url = /'([^']+)'/.exec(f[0])[1];
        if (!/[?&]v=/.test(url) && !/no-store/.test(opts)) {
          bad.push({ file, line: i + 1, what: url, why: "fetch بلا ?v= ولا cache:'no-store'" });
        }
      }
    });
  }
  if (bad.length) {
    console.error(`✗ كسر الكاش: ${bad.length} موضعًا يعرض نسخة قديمة للطالب:`);
    for (const b of bad) console.error(`  ${b.file}:${b.line} · ${b.what} · ${b.why}`);
    console.error('  أصلح الموضع، ثم node scripts/stamp-indexes.mjs');
    throw new Error('cache-bust');
  }
  if (!quiet) console.log(`✓ كسر الكاش: ${refs} إشارة إلى ملفات مولَّدة، كلها ببصمة محتواها الحالية.`);
  return { bad, refs };
}

if (import.meta.url === `file://${process.argv[1]}`) checkCacheBust();
