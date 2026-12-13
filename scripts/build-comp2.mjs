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

const sections = [];
let total = 0;
for (const file of unitFiles) {
  const P = load(file);
  if (!P) continue;
  const items = [];
  P.sections.forEach((s) => (s.items || []).forEach((it) => items.push(it)));
  const mcq = items.filter(isMcq);
  const rest = items.filter((x) => !isMcq(x));
  const picked = [];
  if (mcq.length) picked.push(mcq[0]);
  for (const it of rest) {
    if (picked.length >= perUnit) break;
    picked.push(it);
  }
  if (!picked.length) continue;
  const m = picked.reduce((a, it) => a + marksOf(it), 0);
  total += m;
  sections.push({ title: `الوحدة ${P.unit} — ${P.unitTitle || ''}`.trim(), items: picked });
}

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
  totalMarks: total,
  sections,
};
const body =
  `/* ${paper.paperLabel} — ${paper.subject} — ${paper.gradeAr}\n` +
  `   جُمع من أسئلة أوراق الوحدات نفسها (scripts/build-comp2.mjs). */\n` +
  `window.PAPERS[${JSON.stringify(id)}] = ${JSON.stringify(paper, null, 1)};\n`;
fs.writeFileSync(`${dir}/${id}.js`, body);
console.log('built', id, '| sections', sections.length, '| items', sections.reduce((a, s) => a + s.items.length, 0), '| marks', total);
