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
        /* العيب الذي يمنع الدفع: نقاط على المفردة الأم والفروع بلا أي نقاط.
           المحرّك يرسم نموذج إجابة الفرع من points داخل الفرع نفسه (modelHtmlParts)،
           فنقاط الأم لا تُقرأ إطلاقًا ويظهر الفرع بلا نقاط قابلة للتأشير. */
        const bareParts = parts.every((p) => !(p.points || []).length && !(Array.isArray(p.o) && p.o.length) && p.a == null);
        if ((it.points || []).length && bareParts) {
          /* المعروضة تمنع الدفع. المخفيّة تُطبع خطأً ظاهرًا ولا توقف البناء، فلا تتوقف الفهارس. */
          const rec = { id, item: label, kind: 'نقاط على المفردة الأم والفروع بلا نقاط', parts: parts.length, points: it.points.length };
          (listed && !listed.has(id) ? hiddenBad : bad).push(rec);
          continue;
        }
        if ((it.points || []).length)
          warn.push({ id, item: label, kind: 'إجابات على المستوى الأم مع وجود فروع', count: it.points.length });
        /* درجة الجزء: صريحة، أو مجموع أبنائه إن كان متداخلًا. */
        const partMarkOf = (p) => {
          if (p.m != null) return +p.m || 0;
          const kids = (p.parts && p.parts.length) ? p.parts : ((p.subItems && p.subItems.length) ? p.subItems : null);
          return kids ? kids.reduce((a, k) => a + partMarkOf(k), 0) : 0;
        };
        const partMarks = sum(parts.map(partMarkOf));
        /* درجة الفرع تأتي من نقاطه، أو من اختياره (o/a) إن لم تكن له نقاط — لا من الاثنين معًا. */
        const pointMarksOf = (p) => {
          const kids = (p.parts && p.parts.length) ? p.parts : ((p.subItems && p.subItems.length) ? p.subItems : null);
          if (kids) return sum(kids.map(pointMarksOf));
          const pts = sum((p.points || []).map((x) => x.m));
          if (pts) return pts;
          const isChoice = p.a != null || (Array.isArray(p.o) && p.o.length);
          return isChoice ? (+p.m || 0) : 0;
        };
        const partPointMarks = sum(parts.map(pointMarksOf));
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
      console.error(`\n✗ ${bad.length} مفردة في ${new Set(bad.map((x) => x.id)).size} ورقة مرفوضة، البناء لا يمر:`);
      for (const x of bad) console.error(`  ${x.id} · مفردة ${x.item} · ${x.kind} · فروع ${x.parts} · نقاط الأم ${x.points}`);
      console.error('  انقل points إلى داخل كل فرع (p.points) بدل المفردة الأم.');
    } else console.log('\n✓ كل مفردات الفروع: إجاباتها داخل فروعها ومجموع نقاطها = درجة المفردة.');
    if (hiddenBad.length) {
      const byPaper = {};
      for (const x of hiddenBad) (byPaper[x.id] = byPaper[x.id] || []).push(x.item);
      console.error(`\n✗ خطأ في أوراق مخفيّة (لا يوقف البناء لأن الطالب لا يراها): ${hiddenBad.length} مفردة`);
      for (const id of Object.keys(byPaper)) console.error(`  ${id} · مفردات ${byPaper[id].join(', ')} — انقل points إلى داخل كل فرع`);
    }
  }
  if (bad.length) process.exitCode = 1;
  return { papers: papers.length, warn, bad, hiddenBad };
}

if ((process.argv[1] || '').endsWith('check-parts-answers.mjs')) checkPartsAnswers();
