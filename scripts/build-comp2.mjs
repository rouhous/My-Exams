/* Builds a second comprehensive paper for a subject out of its own unit papers.
   No new content: it reuses the questions already written for each unit, so the
   second comprehensive exam covers the same units with different items.
   Usage: node scripts/build-comp2.mjs <grade> <slug> [items-per-unit]
*/
import fs from 'node:fs';
import vm from 'node:vm';

const [gradeArg, slug, perArg] = process.argv.slice(2);
const grade = Number(gradeArg);
const perUnit = Number(perArg || 5);
if (!grade || !slug) {
  console.error('usage: node scripts/build-comp2.mjs <grade> <slug> [items-per-unit]');
  process.exit(1);
}

const dir = 'shared/papers';
const isMcq = (x) => !!(x && x.o && !x.rows && !x.parts && !x.kind);
const marksOf = (it) => (it.parts ? it.parts.reduce((a, p) => a + p.m, 0) : it.m || 1);

function load(file) {
  const ctx = { PAPERS: {} };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(dir + '/' + file, 'utf8'), ctx);
  return Object.values(ctx.PAPERS)[0];
}

const unitFiles = fs
  .readdirSync(dir)
  .filter((f) => new RegExp(`^g${grade}-${slug}-u\\d+-t1\\.js$`).test(f))
  .sort((a, b) => Number(a.match(/-u(\d+)-/)[1]) - Number(b.match(/-u(\d+)-/)[1]));

// the official total for this subject and grade is the one the site's own
// first comprehensive paper already carries (set from the assessment documents)
const compFile = `g${grade}-${slug}-comp-t1.js`;
let target = 0;
if (fs.existsSync(dir + '/' + compFile)) {
  const C = load(compFile);
  target = C && C.totalMarks ? C.totalMarks : 0;
}

const pool = [];
for (const file of unitFiles) {
  const P = load(file);
  if (!P) continue;
  const items = [];
  P.sections.forEach((s) => (s.items || []).forEach((it) => items.push(it)));
  // an MCQ first, then the written items, so every unit opens with a quick one
  const ordered = [...items.filter(isMcq), ...items.filter((x) => !isMcq(x))];
  if (!ordered.length) continue;
  pool.push({ unit: P.unit, title: P.unitTitle || '', items: ordered });
}

// keep at least one item per unit, then trim from the end until the marks hit
// the official total exactly
const kept = pool.map((u) => ({ unit: u.unit, title: u.title, items: [...u.items] }));
let sum = kept.reduce((a, u) => a + u.items.reduce((b, it) => b + marksOf(it), 0), 0);
if (target) {
  let guard = 0;
  while (sum > target && guard++ < 500) {
    // trim the longest section first so the units stay balanced
    const cand = kept
      .filter((u) => u.items.length > 1)
      .sort((a, b) => b.items.length - a.items.length)
      .map((u) => ({ u, m: marksOf(u.items[u.items.length - 1]) }))
      .filter((c) => c.m <= sum - target)[0];
    if (!cand) break;
    cand.u.items.pop();
    sum -= cand.m;
  }
  // a leftover gap of one or two marks: drop one item or a pair that closes it
  let gap = sum - target;
  if (gap > 0) {
    const removable = [];
    kept.forEach((u) => u.items.forEach((it, i) => { if (u.items.length > 1) removable.push({ u, i, m: marksOf(it) }); }));
    const one = removable.find((r) => r.m === gap);
    if (one) { one.u.items.splice(one.i, 1); sum -= one.m; }
    else {
      const a = removable.find((r) => r.m < gap);
      const b = a && removable.find((r) => r !== a && r.u !== a.u && r.m === gap - a.m);
      if (b) { [b, a].forEach((r) => r.u.items.splice(r.i, 1)); sum -= gap; }
    }
  }
}
const sections = kept
  .filter((u) => u.items.length)
  .map((u) => ({ title: `الوحدة ${u.unit} — ${u.title}`.trim(), items: u.items }));
const total = sum;

if (!sections.length) {
  console.error('no unit papers found for', grade, slug);
  process.exit(1);
}

const first = load(unitFiles[0]);
const id = `g${grade}-${slug}-comp2-t1`;
const paper = {
  id,
  grade,
  gradeAr: first.gradeAr,
  subject: first.subject,
  term: 1,
  termAr: 'الفصل الدراسي الأول',
  paperLabel: 'اختبار شامل (٢) — جميع الوحدات',
  h1: `امتحان مادة ${first.subject} للصف ${String(first.gradeAr).replace('الصف ', '')}`,
  scope: 'شامل جميع الوحدات (الفصل الدراسي الأول)',
  timeAr: 'ساعة ونصف',
  timeMinutes: 90,
  totalMarks: target || total,
  sections,
};
const body =
  `/* ${paper.paperLabel} — ${paper.subject} — ${paper.gradeAr}\n` +
  `   جُمع من أسئلة أوراق الوحدات نفسها (scripts/build-comp2.mjs). */\n` +
  `window.PAPERS[${JSON.stringify(id)}] = ${JSON.stringify(paper, null, 1)};\n`;
fs.writeFileSync(`${dir}/${id}.js`, body);
console.log('built', id, '| sections', sections.length, '| items', sections.reduce((a, s) => a + s.items.length, 0), '| marks', total, '| target', target || 'none', total === (target || total) ? 'EXACT' : 'MISMATCH');
