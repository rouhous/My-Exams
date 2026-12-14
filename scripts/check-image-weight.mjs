/* وزن الصور: صفحة الورقة على جوال بشبكة محدودة لا تحتمل صورًا ثقيلة.
   يطبع تحذيرًا لكل صورة فوق ١٥٠ ك.ب ولكل ورقة مجموع صورها فوق ١ ميغا. لا يفشل البناء.
     node scripts/check-image-weight.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
const BIG = 150 * 1024;
const TOTAL = 1024 * 1024;

export function loadPapers(dir = DIR) {
  const out = [];
  for (const f of fs.readdirSync(dir).filter((x) => /^g\d{1,2}-[a-z0-9]+(?:-[a-z0-9]+)*\.js$/.test(x))) {
    const win = { PAPERS: {} };
    try {
      // eslint-disable-next-line no-new-func
      new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(win);
    } catch (e) { continue; }
    const id = f.replace(/\.js$/, '');
    if (win.PAPERS[id]) out.push({ id, P: win.PAPERS[id] });
  }
  return out;
}

export function checkImageWeight({ quiet = false, dir = DIR } = {}) {
  const papers = loadPapers(dir);
  const heavyImgs = [];
  const heavyPapers = [];
  for (const { id, P } of papers) {
    const seen = new Set();
    let total = 0;
    const walkItem = (it) => {
      if (!it) return;
      if (it.f) seen.add(it.f);
      (it.parts || []).forEach(walkItem);
      (it.subItems || []).forEach(walkItem);
    };
    (P.sections || []).forEach((s) => (s.items || []).forEach(walkItem));
    for (const f of seen) {
      const p = String(f).replace(/^\/?(?:shared\/)?(ill\/)/, 'shared/$1');
      let size = 0;
      try { size = fs.statSync(p).size; } catch (e) { continue; }
      total += size;
      if (size > BIG) heavyImgs.push({ paper: id, file: p, kb: Math.round(size / 1024) });
    }
    if (total > TOTAL) heavyPapers.push({ id, mb: +(total / 1048576).toFixed(2), files: seen.size });
  }
  heavyImgs.sort((a, b) => b.kb - a.kb);
  heavyPapers.sort((a, b) => b.mb - a.mb);
  if (!quiet) {
    console.log(`فُحص وزن صور ${papers.length} ورقة.`);
    if (!heavyImgs.length && !heavyPapers.length) console.log('✓ لا صورة فوق ١٥٠ ك.ب ولا ورقة فوق ١ ميغا.');
    else {
      if (heavyPapers.length) {
        console.log(`\n${heavyPapers.length} ورقة مجموع صورها فوق ١ ميغا:`);
        for (const x of heavyPapers.slice(0, 20)) console.log(`  ${x.id} · ${x.mb} م.ب · ${x.files} صورة`);
      }
      if (heavyImgs.length) {
        console.log(`\n${heavyImgs.length} صورة فوق ١٥٠ ك.ب (أثقل ١٥):`);
        for (const x of heavyImgs.slice(0, 15)) console.log(`  ${x.kb} ك.ب · ${x.file} · ${x.paper}`);
      }
    }
  }
  return { papers: papers.length, heavyImgs, heavyPapers };
}

if ((process.argv[1] || '').endsWith('check-image-weight.mjs')) checkImageWeight();
