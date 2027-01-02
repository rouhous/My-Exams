/* حارس كسر الكاش: كل ملف مشترك (shared/*.js و shared/*.css) تُخدَم من الحافة بـ
   cache-control: public, max-age=14400، فأي صفحة تطلبها بلا ?v=<بصمة المحتوى> تعرض نسخة
   قديمة للطالب أربع ساعات. يفحص أيضًا كل fetch لملف بيانات محلي: لازم no-store أو ?v=.
   يفشل البناء ويطبع كل موضع مخالف.
     node scripts/check-cache-bust.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { sharedHashes } from './stamp-indexes.mjs';

function walkHtml(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

export function checkCacheBust({ quiet = false } = {}) {
  const hash = sharedHashes();
  const bad = [];
  let refs = 0;
  for (const file of walkHtml('.')) {
    fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
      const urls = [];
      const attr = /(?:src|href)="([^"]*)"/g;
      let m;
      while ((m = attr.exec(line))) urls.push({ url: m[1], kind: 'attr' });
      const fet = /fetch\(\s*'([^']*)'\s*(,\s*\{[^}]*\})?/g;
      while ((m = fet.exec(line))) urls.push({ url: m[1], kind: 'fetch', opts: m[2] || '' });
      for (const u of urls) {
        const shared = /^(?:.*\/)?shared\/([^/?#]+)(.*)$/.exec(u.url);
        if (shared && hash[shared[1]]) {
          refs++;
          const v = /[?&]v=([0-9a-zA-Z.]+)/.exec(shared[2] || '');
          if (!v) bad.push({ file, line: i + 1, what: u.url, why: 'بلا ?v=' });
          else if (v[1] !== hash[shared[1]]) bad.push({ file, line: i + 1, what: u.url, why: `بصمة قديمة ${v[1]} بدل ${hash[shared[1]]}` });
          continue;
        }
        if (u.kind === 'fetch' && /^\.?\/(shared|data)\//.test(u.url)) {
          refs++;
          if (!/[?&]v=/.test(u.url) && !/no-store/.test(u.opts)) bad.push({ file, line: i + 1, what: u.url, why: "fetch بلا ?v= ولا cache:'no-store'" });
        }
      }
    });
  }
  if (bad.length) {
    console.error(`✗ كسر الكاش: ${bad.length} موضعًا يعرض نسخة قديمة للطالب:`);
    for (const b of bad.slice(0, 60)) console.error(`  ${b.file}:${b.line} · ${b.what} · ${b.why}`);
    if (bad.length > 60) console.error(`  … و${bad.length - 60} غيرها`);
    console.error('  أصلح الموضع، ثم node scripts/stamp-indexes.mjs');
    throw new Error('cache-bust');
  }
  if (!quiet) console.log(`✓ كسر الكاش: ${refs} إشارة إلى ملفات مشتركة، كلها ببصمة محتواها الحالية (${Object.keys(hash).length} ملفًا).`);
  return { bad, refs };
}

if (import.meta.url === `file://${process.argv[1]}`) checkCacheBust();
