/* حارس تسريب الإجابة في عرض الطالب.
   يقرأ بيانات كل ورقة كما يقرأها shared/paper.js ويطبع معرّف الورقة ورقم المفردة.
   حالات مؤكدة (تُفشل البناء):
   ١) خلية إجابة غير فارغة في جدول صواب/خطأ (✓ أو ✗ أو «ص»/«خط» أو أي نص)؛
   ٢) خيار واحد وحده يحمل ✓/✗ بين خيارات لا تحملها (إجابة معلَّمة)؛
   ٣) خيار معلَّم بأنه صحيح (correct/ok/right/isCorrect) أو يقول في نصه «الإجابة الصحيحة»؛
   ٤) علامة ✓/✗ وحدها في خلية جدول ليست من عمود السؤال.
   حالات للمراجعة (تُطبع ولا تُفشل): نصّ من نقاط التصحيح يظهر داخل نصّ السؤال، لأن أسئلة
   الحفظ تكرّر بداية الآية في السؤال ونموذج الإجابة معًا.
   يُشغَّل تلقائيًا في نهاية scripts/build-papers-manifest.mjs، ووحده:
     node scripts/check-answer-leak.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
const TICKS = /[✓✔✗✘☑☒✕✖]/;   /* √ و × ليستا علامتي تصحيح: قد تكونان جذرًا وضربًا */
const ANSWER_WORDS = /(الإجابة الصحيحة|الاجابة الصحيحة|الخيار الصحيح|correct answer)/i;
const TF_HEAD = /^(صواب|خطأ|صح|خطا|true|false)$/i;
const KEY_FIELDS = ['keyNote', 'e', 'explain', 'explanation', 'answer', 'model'];
const MIN_KEY = 25;

const str = (v) => (typeof v === 'string' ? v : '');
const norm = (s) => String(s).replace(/[\u064B-\u0652]/g, '').replace(/\s+/g, ' ').trim();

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

function keyTexts(it) {
  const out = [];
  for (const k of KEY_FIELDS) {
    const v = it[k];
    if (typeof v === 'string' && norm(v).length >= MIN_KEY) out.push(norm(v));
  }
  for (const p of it.points || []) if (p && typeof p.t === 'string' && norm(p.t).length >= MIN_KEY) out.push(norm(p.t));
  return out;
}

function scanItem(it, idx, hard, soft, info) {
  const n = it.paperNumber || idx + 1;
  /* جدول بصفوف بلا حقل head: كان يُسقط الورقة كلها بصفحة بيضاء. عيب يُفشل البناء. */
  if (Array.isArray(it.rows) && it.rows.length && !Array.isArray(it.head))
    hard.push({ n, kind: 'جدول بصفوف بلا حقل رأس (head)', where: 'head', text: 'rows=' + it.rows.length });
  /* جدول بلا أي مضمون: صفوفه لا تحمل وسمًا ولا نصًّا. أما جدول الفراغات (وسم في أول عمود
     وخلایا إجابة فارغة) فهو مقصود وليس عيبًا. */
  if (it.kind === 'table' || Array.isArray(it.rows)) {
    const rows = Array.isArray(it.rows) ? it.rows : [];
    const hasText = (c) => (typeof c === 'string' ? c.trim().length > 0 : !!(c && (c.label || c.t)));
    const headText = (it.head || []).some(hasText);
    const rowText = rows.some((row) => (row || []).some(hasText));
    /* جدول الفراغات مقصود: رأسه أو صفوفه تحمل وسمًا وبقية الخلايا فارغة. */
    if (!rows.length) info.push({ n, kind: 'جدول بلا صفوف (شكل ملحق: لا خلايا فلا إطار)', where: 'table', text: 'head=' + ((it.head || []).length) + (it.f ? ' · له شكل' : '') });
    else if (!headText && !rowText) info.push({ n, kind: 'جدول بلا أي وسم ولا نص في رأسه وصفوفه', where: 'table', text: 'rows=' + rows.length });
  }
  const head = (it.head || []).map((h) => norm(str(h)));
  const isTF = head.some((h) => TF_HEAD.test(h));
  /* حين تكون الخيارات نفسها صفوف جدول (o فارغة والصفوف هي الأنماط المطبوعة)،
     فعلامات ✓/✗ داخل الصفوف هي نصّ الخيار المطبوع في ورقة الوزارة لا إجابة مسرَّبة. */
  const optsAllBlank = Array.isArray(it.o) && it.o.length > 0 &&
    it.o.every((o) => !norm(str(o)));
  const rowsAreOptions = optsAllBlank && Array.isArray(it.rows) && it.rows.length > 0;
  (it.rows || []).forEach((row, ri) => {
    (row || []).forEach((cell, ci) => {
      const t = str(cell);
      if (!t.trim() || ci === 0) return;
      const where = 'row' + (ri + 1) + 'c' + (ci + 1);
      if (isTF) hard.push({ n, kind: 'خلية إجابة غير فارغة في جدول صواب/خطأ', where, text: t.slice(0, 40) });
      else if (!rowsAreOptions && TICKS.test(t) && norm(t).length <= 4) hard.push({ n, kind: 'علامة ✓/✗ في خلية جدول', where, text: t.slice(0, 40) });
    });
  });
  const opts = it.o || [];
  const withTick = opts.filter((o) => TICKS.test(str(o)));
  opts.forEach((o, i) => {
    const t = str(o);
    if (ANSWER_WORDS.test(t)) hard.push({ n, kind: 'خيار يقول في نصه إنه الصحيح', where: 'o' + (i + 1), text: t.slice(0, 60) });
    if (o && typeof o === 'object' && (o.correct === true || o.ok === true || o.right === true || o.isCorrect === true))
      hard.push({ n, kind: 'خيار معلَّم بأنه صحيح', where: 'o' + (i + 1), text: JSON.stringify(o).slice(0, 60) });
    if (TICKS.test(t) && withTick.length === 1 && opts.length > 1 && norm(t).length > 4)
      hard.push({ n, kind: 'خيار وحده يحمل ✓/✗ بين خيارات بلا علامة', where: 'o' + (i + 1), text: t.slice(0, 60) });
  });
  const kts = keyTexts(it);
  if (kts.length && typeof it.q === 'string') {
    const nq = norm(it.q);
    for (const kt of kts) if (nq.includes(kt)) { soft.push({ n, kind: 'نص من نقاط التصحيح داخل نصّ السؤال (غالبًا سؤال حفظ)', where: 'q', text: nq.slice(0, 70) }); break; }
  }
}

export function checkAnswerLeak({ quiet = false, dir = DIR } = {}) {
  const papers = loadPapers(dir);
  const hardReport = [], softReport = [], infoReport = [];
  for (const { id, P } of papers) {
    const hard = [], soft = [], info = [];
    for (const sec of P.sections || []) (sec.items || []).forEach((it, i) => scanItem(it || {}, i, hard, soft, info));
    if (hard.length) hardReport.push({ id, flags: hard });
    if (soft.length) softReport.push({ id, flags: soft });
    if (info.length) infoReport.push({ id, flags: info });
  }
  if (!quiet) {
    console.log(`فُحصت ${papers.length} ورقة في عرض الطالب.`);
    if (!hardReport.length) console.log('✓ لا تسريب إجابة مؤكد في أي ورقة.');
    else {
      console.error(`\n✗ ${hardReport.length} ورقة فيها تسريب إجابة مؤكد:`);
      for (const { id, flags } of hardReport) {
        console.error(`\n${id} — ${flags.length} موضع`);
        for (const f of flags) console.error(`  مفردة ${f.n} · ${f.kind} · ${f.where} · «${f.text}»`);
      }
    }
    if (softReport.length) {
      console.log(`\nللمراجعة (${softReport.length} ورقة، لا تُفشل البناء):`);
      for (const { id, flags } of softReport) console.log(`  ${id}: ${flags.length} موضع — ${flags[0].kind}`);
    }
    if (infoReport.length) console.log(`\nمعلوماتي (${infoReport.length} ورقة، لا تُوجَّه لأحد): ${infoReport.map((x) => x.id).join(', ')}`);
  }
  if (hardReport.length) process.exitCode = 1;
  return { papers: papers.length, hard: hardReport, soft: softReport, info: infoReport };
}

if ((process.argv[1] || '').endsWith('check-answer-leak.mjs')) checkAnswerLeak();
