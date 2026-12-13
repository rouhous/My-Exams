/* يبني shared/papers-manifest.js: عدد الأوراق المنشورة فعليًا لكل (صف، مادة، فصل) من ملفات shared/papers/.
   يُشغَّل بعد إضافة أي ورقة: node scripts/build-papers-manifest.mjs */
import fs from 'node:fs';
import path from 'node:path';

const dir = 'shared/papers';
const out = {};
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
for (const f of files) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  /* bare keys ("grade: 12") and quoted keys ("grade": 12) both occur in shared/papers/. */
  const g = (s.match(/"?\bgrade"?\s*:\s*(\d+)/) || [])[1];
  const sub = (s.match(/"?\bsubject"?\s*:\s*["']([^"']+)["']/) || [])[1];
  const t = (s.match(/"?\bterm"?\s*:\s*(\d+)/) || [])[1];
  if (!g || !sub || !t) continue;
  out[g] = out[g] || {};
  out[g][sub] = out[g][sub] || {};
  out[g][sub][t] = (out[g][sub][t] || 0) + 1;
}
const head = '/* مُولَّد آليًا — scripts/build-papers-manifest.mjs. لا تُحرّره يدويًا. */\n';
fs.writeFileSync('shared/papers-manifest.js', head + 'window.PAPERS_MANIFEST=' + JSON.stringify(out) + ';\n');
console.log('subjects indexed:', Object.keys(out).length, 'papers:', Object.values(out).reduce((n, m) => n + Object.values(m).reduce((a, o) => a + Object.values(o).reduce((x, y) => x + y, 0), 0), 0));
