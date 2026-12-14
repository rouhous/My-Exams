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

/* the same pass also writes the flat list every page needs: which papers exist for each
   (grade, subject, term), with their own titles, so no page has to keep a hand-written list. */
const list = {};
for (const f of files) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  const g = (s.match(/"?\bgrade"?\s*:\s*(\d+)/) || [])[1];
  const sub = (s.match(/"?\bsubject"?\s*:\s*["']([^"']+)["']/) || [])[1];
  const t = (s.match(/"?\bterm"?\s*:\s*(\d+)/) || [])[1];
  if (!g || !sub || !t) continue;
  const id = f.replace(/\.js$/, '');
  let title = (s.match(/"?\btitle"?\s*:\s*"([^"]+)"/) || [])[1] || '';
  title = title.replace(/\s+/g, ' ').trim().slice(0, 70);
  list[g] = list[g] || {};
  list[g][sub] = list[g][sub] || {};
  list[g][sub][t] = list[g][sub][t] || [];
  list[g][sub][t].push({ i: id, t: title });
}
for (const g of Object.keys(list)) for (const sub of Object.keys(list[g])) for (const t of Object.keys(list[g][sub])) list[g][sub][t].sort((a, b) => a.i.localeCompare(b.i));
fs.writeFileSync('shared/papers-list.js', head + 'window.PAPERS_LIST=' + JSON.stringify(list) + ';\n');
console.log('papers-list written:', Object.values(list).reduce((n, m) => n + Object.values(m).reduce((a, o) => a + Object.values(o).reduce((x, y) => x + y.length, 0), 0), 0), 'ids');
console.log('subjects indexed:', Object.keys(out).length, 'papers:', Object.values(out).reduce((n, m) => n + Object.values(m).reduce((a, o) => a + Object.values(o).reduce((x, y) => x + y, 0), 0), 0));
