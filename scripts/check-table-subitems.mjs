/* حارس إسقاط نقاط مفردة الجدول: فرع kind='table' في العارض كان يطبع الجدول ونقاط المفردة الأم
   فقط ولا يقرأ subItems، فتضيع نقاط الفروع وkeyNote من نموذج الإجابة بلا أي خطأ ظاهر.
   يفحص: (١) هل العارض يعالج subItems داخل فرع الجدول؟ (٢) أي ورقة فيها مفردة جدول ببنود فرعية.
   يفشل البناء ويطبع أسماء الأوراق والمفردات ما دام العارض لا يعالجها.
     node scripts/check-table-subitems.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
const ENGINE = 'shared/paper.js';

export function checkTableSubitems({ quiet = false, dir = DIR } = {}) {
  const engine = fs.readFileSync(ENGINE, 'utf8');
  /* فرع الجدول: نأخذ ما بين `kind === 'table'` ونهاية الفرع التقريبي. */
  const i = engine.indexOf("else if (kind === 'table')");
  /* الفرع ينتهي عند أول `} else` بعده؛ لا نقرأ ما بعده حتى لا نرى subItems في فرع آخر. */
  const j = i >= 0 ? engine.indexOf('} else', i) : -1;
  const branch = i >= 0 && j > i ? engine.slice(i, j) : '';
  const engineHandles = /subItems/.test(branch);

  const hits = [];
  for (const f of fs.readdirSync(dir).filter((x) => /^g\d{1,2}-[a-z0-9]+(?:-[a-z0-9]+)*\.js$/.test(x))) {
    const win = { PAPERS: {} };
    try {
      // eslint-disable-next-line no-new-func
      new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(win);
    } catch (e) { continue; }
    const id = f.replace(/\.js$/, '');
    const P = win.PAPERS[id];
    if (!P) continue;
    let n = 0;
    const walk = (it) => {
      if (!it) return;
      const isTable = it.kind === 'table' || (Array.isArray(it.rows) && it.rows.length && !it.o);
      if (isTable && Array.isArray(it.subItems) && it.subItems.length) {
        hits.push({ id, item: it.paperNumber != null ? it.paperNumber : n, subs: it.subItems.length });
      }
      (it.parts || []).forEach(walk);
      (it.subItems || []).forEach(walk);
    };
    for (const s of P.sections || []) for (const it of s.items || []) { n++; walk(it); }
  }
  const bad = [];
  if (!engineHandles && hits.length) {
    bad.push(`${ENGINE}: فرع kind='table' لا يقرأ subItems`);
    for (const h of hits) bad.push(`${h.id} · مفردة ${h.item} · ${h.subs} بندًا فرعيًا ستُسقط نقاطه`);
  }
  if (!quiet) {
    if (!hits.length) console.log('✓ لا مفردة جدول ببنود فرعية.');
    else if (engineHandles) console.log(`✓ العارض يعالج subItems في فرع الجدول (${hits.length} مفردة جدول ببنود فرعية).`);
    if (bad.length) {
      console.error(`\n✗ إسقاط نقاط الجدول: ${bad.length} حالة، البناء لا يمر:`);
      for (const b of bad) console.error('  ' + b);
    }
  }
  if (bad.length) process.exitCode = 1;
  return { hits, bad, engineHandles };
}

if ((process.argv[1] || '').endsWith('check-table-subitems.mjs')) checkTableSubitems();
