/* حارس إجابات الفروع: المفردة ذات parts يجب أن تحمل إجاباتها داخل فروعها لا على المستوى الأم،
   وأن يساوي مجموع درجات نقاط الفروع درجة المفردة.
     node scripts/check-parts-answers.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
const loadPapers = (dir = DIR) => {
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
};
const sum = (a) => a.reduce((x, y) => x + (+y || 0), 0);

export function checkPartsAnswers({ quiet = false, dir = DIR } = {}) {
  const papers = loadPapers(dir);
  const warn = [], bad = [], hiddenBad = [];
  /* الورقة المخفيّة ليست معروضة للطالب، فلا توقف البناء؛ تُطبع في قائمة منفصلة. */
  let listed = null;
  try {
    const src = fs.readFileSync('shared/papers-list.js', 'utf8');
    listed = new Set([...src.matchAll(/"i":"([^"]+)"/g)].map((x) => x[1]));
  } catch (e) { listed = null; }
  for (const { id, P } of papers) {
    let n = 0;
    for (const s of P.sections || []) {
      for (const it of s.items || []) {
        n++;
        const parts = it.parts;
        if (!Array.isArray(parts) || !parts.length) continue;
        const label = it.paperNumber != null ? it.paperNumber : n;
        if ((it.points || []).length)
          warn.push({ id, item: label, kind: 'إجابات على المستوى الأم مع وجود فروع', count: it.points.length });
        const partMarks = sum(parts.map((p) => p.m));
        /* درجة الفرع تأتي من نقاطه، أو من اختياره (o/a) إن لم تكن له نقاط — لا من الاثنين معًا. */
        const partPointMarks = sum(parts.map((p) => {
          const pts = sum((p.points || []).map((x) => x.m));
          if (pts) return pts;
          const isChoice = p.a != null || (Array.isArray(p.o) && p.o.length);
          return isChoice ? (+p.m || 0) : 0;
        }));
        if (Math.abs(partPointMarks - partMarks) > 0.001) {
          const rec = { id, item: label, kind: 'مجموع نقاط الفروع لا يساوي درجة المفردة', parts: partMarks, points: partPointMarks };
          (listed && !listed.has(id) ? hiddenBad : bad).push(rec);
        }
      }
    }
  }
  if (!quiet) {
    console.log(`فُحصت ${papers.length} ورقة.`);
    if (warn.length) {
      console.log(`\nتحذير: ${warn.length} مفردة فيها parts وإجاباتها مكتوبة على المستوى الأم (${new Set(warn.map((x) => x.id)).size} ورقة):`);
      for (const x of warn.slice(0, 20)) console.log(`  ${x.id} · مفردة ${x.item} · ${x.count} نقطة على المستوى الأم`);
    }
    if (bad.length) {
      console.log(`\nتحذير: ${bad.length} مفردة مجموع نقاط فروعها لا يساوي درجتها (${new Set(bad.map((x) => x.id)).size} ورقة):`);
      for (const x of bad) console.log(`  ${x.id} · مفردة ${x.item} · درجة الفروع ${x.parts} · مجموع نقاطها ${x.points}`);
    } else console.log('\n✓ كل مفردات الفروع المعروضة: مجموع نقاط الفروع = درجة المفردة.');
    if (hiddenBad.length) console.log(`(وفي أوراق مخفيّة: ${hiddenBad.length} مفردة — لا توقف البناء لأن الورقة غير معروضة: ${[...new Set(hiddenBad.map((x) => x.id))].join(', ')})`);
  }
  /* تحذير فقط الليلة: قاعدة جديدة لا توقف عمل عشرين بنّاءً. */
  return { papers: papers.length, warn, bad, hiddenBad };
}

if ((process.argv[1] || '').endsWith('check-parts-answers.mjs')) checkPartsAnswers();
