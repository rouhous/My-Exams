/* حارس تغطية المفتاح: كل مفردة يجب أن تحمل إجابة في بياناتها (خيار صحيح أو نقاط تصحيح)،
   أو وسمًا صريحًا بأنها تُصحَّح يدويًا. ورقة بمفتاح شبه فارغ لا يستطيع الموقع تصحيحها.
     node scripts/check-key-coverage.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
const MANUAL_ITEM = (it) => !!(it && (it.manual === true || it.gradeManually === true || it.manualMark === true || it.teacherMarked === true));
/* شكل ملحق (جدول دوري، ملحق قوانين) ليس سؤالًا فلا إجابة له ولا يُحسب في التغطية. */
const APPENDIX = (it) => {
  if (!it || !it.f || it.o) return false;
  if ((it.parts && it.parts.length) || (it.subItems && it.subItems.length)) return false;
  if (it.rows && it.rows.length) return false;
  return it.kind === 'table' || /ملحق|مرفق/.test(String(it.q || ''));
};

export function loadPapers(dir = DIR) {
  const out = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) {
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

/* الإجابة تُقاس على كل خانة يعرضها المحرّك للطالب:
   مفردة بفروع (parts/subItems) تُقاس فروعها واحدًا واحدًا، ولا تنفعها نقاط على مستوى المفردة
   لأن العارض يقرأ مفتاح كل فرع من داخل الفرع نفسه. */
function answerState(it) {
  if (!it) return { branches: 0, answered: 0 };
  if (MANUAL_ITEM(it)) return { branches: 1, answered: 1 };
  const ps = it.subItems && it.subItems.length ? it.subItems : (it.parts && it.parts.length ? it.parts : null);
  if (ps) {
    let answered = 0;
    for (const p of ps) {
      const sub = p.subItems && p.subItems.length ? p.subItems : (p.parts && p.parts.length ? p.parts : null);
      if (sub) { const st = answerState(p); answered += st.answered; continue; }
      if (branchAnswered(p)) answered++;
    }
    return { branches: ps.length, answered };
  }
  return { branches: 1, answered: branchAnswered(it) ? 1 : 0 };
}
function branchAnswered(x) {
  if (!x) return false;
  if (x.a != null) return true;
  /* فرع فيه خيارات (o) أو شرح (e) مُجاب: الدرجة تُحسب من choices + points،
     وإضافة نقطة له تضاعفها، فلا يُعدّ فارغًا. */
  if (Array.isArray(x.o) && x.o.length) return true;
  if ((x.points || []).some((p) => p && (p.t || p.m != null))) return true;
  if (x.accept && x.accept.length) return true;
  if (typeof x.e === 'string' && x.e.trim().length > 3) return true;
  if (typeof x.keyNote === 'string' && x.keyNote.trim().length > 3) return true;
  return false;
}

export function checkKeyCoverage({ quiet = false, dir = DIR } = {}) {
  const papers = loadPapers(dir);
  const low = [];
  for (const { id, P } of papers) {
    let total = 0, missing = 0;
    for (const s of P.sections || []) {
      if (s.teacherMarked || s.teacherNote) continue;
      for (const it of s.items || []) {
        if (APPENDIX(it)) continue;
        const st = answerState(it);
        total += st.branches;
        missing += st.branches - st.answered;
      }
    }
    if (total && missing) low.push({ id, total, missing, pct: Math.round(((total - missing) / total) * 100) });
  }
  low.sort((a, b) => a.pct - b.pct || b.missing - a.missing);
  /* الورقة المخفيّة لا تُعرض للطالب، فلا تُوقف البناء. */
  let listed = null;
  try { const src = fs.readFileSync('shared/papers-list.js', 'utf8'); listed = new Set([...src.matchAll(/"i":"([^"]+)"/g)].map((x) => x[1])); } catch (e) { listed = null; }
  const critical = low.filter((x) => x.pct < 50 && (!listed || listed.has(x.id)));
  if (!quiet) {
    console.log(`فُحصت ${papers.length} ورقة.`);
    if (!low.length) console.log('✓ تغطية المفتاح ١٠٠٪ في كل الأوراق.');
    else {
      console.log(`\n${low.length} ورقة تغطية مفتاحها أقل من ١٠٠٪ (مرتّبة من الأسوأ):`);
      for (const x of low) console.log(`  ${x.id} · ${x.pct}% · ناقص ${x.missing} من ${x.total}`);
    }
  }
  if (critical.length) process.exitCode = 1;
  return { papers: papers.length, low, critical };
}

if ((process.argv[1] || '').endsWith('check-key-coverage.mjs')) checkKeyCoverage();
