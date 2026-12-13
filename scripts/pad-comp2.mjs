/* Tops up a comprehensive paper to its official total with questions from the
   subject's own unit bank (shared/zunits), never repeating a question already
   in the paper. Usage: node scripts/pad-comp2.mjs <paper-id> <target-marks> */
import fs from 'node:fs';
import vm from 'node:vm';

const [id, targetArg] = process.argv.slice(2);
const target = Number(targetArg);
if (!id || !target) { console.error('usage: node scripts/pad-comp2.mjs <paper-id> <target-marks>'); process.exit(1); }

const file = `shared/papers/${id}.js`;
const ctx = { PAPERS: {} };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(file, 'utf8'), ctx);
const P = Object.values(ctx.PAPERS)[0];

const marksOf = (it) => (it.parts ? it.parts.reduce((a, p) => a + p.m, 0) : it.m || 1);
const total = () => P.sections.reduce((a, s) => a + s.items.reduce((b, it) => b + marksOf(it), 0), 0);
const used = new Set();
P.sections.forEach((s) => s.items.forEach((it) => used.add(String(it.q).trim())));

// the unit bank for this grade and subject
const ZC = { ZUNITS: {} };
ZC.window = ZC;
vm.createContext(ZC);
const g = String(P.grade);
fs.readdirSync('shared/zunits')
  .filter((f) => f.startsWith('g' + g + '-'))
  .forEach((f) => { try { vm.runInContext(fs.readFileSync('shared/zunits/' + f, 'utf8'), ZC); } catch (e) {} });
const subj = ZC.ZUNITS[g] && ZC.ZUNITS[g][P.subject];
if (!subj) { console.error('no unit bank for', g, P.subject); process.exit(1); }

const bank = [];
(subj.units || []).forEach((u) => (u.tq || []).forEach((q) => {
  if (!q || !q.o || q.a == null) return;                 // multiple choice only
  const key = String(q.q).trim();
  if (used.has(key)) return;
  used.add(key);
  bank.push({ u: u.u, q });
}));

let n = P.sections.length + 1;
while (total() < target && bank.length) {
  const need = target - total();
  const take = bank.splice(0, Math.min(10, need));
  if (!take.length) break;
  P.sections.push({
    title: `أسئلة شاملة إضافية (${n - P.sections.length + 1})`,
    items: take.map(({ q }) => ({
      m: 1,
      q: q.q,
      o: q.o,
      a: q.a,
      ...(q.e ? { e: q.e } : {}),
      points: [{ m: 1, t: q.o[q.a] }],
    })),
  });
  n++;
}
P.totalMarks = target;
const body = `/* ${P.paperLabel} — ${P.subject} — ${P.gradeAr}\n   أُكملت أسئلتها من بنك أسئلة الوحدات (scripts/pad-comp2.mjs). */\nwindow.PAPERS[${JSON.stringify(P.id)}] = ${JSON.stringify(P, null, 1)};\n`;
fs.writeFileSync(file, body);
console.log(id, 'marks', total(), 'target', target, total() === target ? 'EXACT' : 'SHORT');
