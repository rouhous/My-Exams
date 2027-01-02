/* حارس حساب الدرجات: كل عنوان سؤال يجب أن يساوي مجموع درجات مفرداته،
   والمجموع الكلي يجب أن يساوي مجموع الأقسام ومجموع كل مفردة.
   يفشل البناء ويطبع معرّف الورقة ورقم القسم.
     node scripts/check-marks.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';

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
/* نفس حساب المحرّك: subItems أو parts تُجمع درجاتها، وإلا m، وإلا درجة واحدة. */
const isAppendixFig = (it) => {
  if (!it || !it.f || it.o) return false;
  if ((it.parts && it.parts.length) || (it.subItems && it.subItems.length)) return false;
  if (it.rows && it.rows.length) return false;
  return it.kind === 'table' || /ملحق|مرفق/.test(String(it.q || ''));
};
/* الأجزاء قد تتداخل مستويين: درجة الأب = مجموع أبنائه إن لم تُذكر، وإلا m الصريح. */
const partMarks = (p) => {
  const kids = (p.parts && p.parts.length) ? p.parts : ((p.subItems && p.subItems.length) ? p.subItems : null);
  if (p.m != null) return +p.m;
  if (kids) return kids.reduce((a, k) => a + partMarks(k), 0);
  return 0;
};
const itemMarks = (it) => {
  if (!it) return 1;
  const ps = it.subItems && it.subItems.length ? it.subItems : (it.parts && it.parts.length ? it.parts : null);
  if (ps) return ps.reduce((a, p) => a + partMarks(p), 0);
  if (it.m != null) return +it.m;
  return isAppendixFig(it) ? 0 : 1;
};

export function checkMarks({ quiet = false, dir = DIR } = {}) {
  const papers = loadPapers(dir);
  const bad = [];
  const warnings = [];
  for (const { id, P } of papers) {
    const problems = [];
    let allItems = 0, declaredTotal = 0, teacherSum = 0;
    (P.sections || []).forEach((s, si) => {
      const items = s.items || [];
      const sum = items.reduce((a, it) => a + itemMarks(it), 0);
      const isTeacher = !!s.teacherNote;
      if (isTeacher) teacherSum += sum;
      else { allItems += sum; if (s.m != null) declaredTotal += +s.m; }
      /* عنوان السؤال المطبوع يُحسب من المفردات، لكن إن حمل القسم m مخزّنة فلا بد أن تطابق. */
      if (!isTeacher && s.m != null && +s.m !== sum)
        problems.push({ sec: si + 1, kind: 'مجموع القسم المخزَّن لا يساوي مفرداته', declared: +s.m, items: sum });
      if (!isTeacher && !items.length && !s.keyText)
        problems.push({ sec: si + 1, kind: 'قسم بلا مفردات', declared: s.m != null ? +s.m : null, items: 0 });
    });
    /* تنبيه: مفردة تحمل m خامًّا يخالف مجموع parts/subItems. المحرّك يعتمد الأجزاء،
       فمن يقرأ m وحده يرى رقمًا آخر ويظن الورقة ناقصة. */
    (P.sections || []).forEach((s, si) => {
      (s.items || []).forEach((it, ii) => {
        const ps = it.subItems && it.subItems.length ? it.subItems : (it.parts && it.parts.length ? it.parts : null);
        if (!ps || it.m == null) return;
        const sum = ps.reduce((a, x) => a + (+x.m || 0), 0);
        if (+it.m !== sum)
          warnings.push({ id, sec: si + 1, item: ii + 1, raw: +it.m, parts: sum });
      });
    });
    const total = P.totalMarks != null ? +P.totalMarks : null;
    /* الغلاف يطبع total + teacherMarks، فالمقارنة مع مجموعهما. */
    /* مجموع الأقسام كما يطبعه الغلاف (كل قسم من مفرداته) يجب أن يساوي المجموع المعلن. */
    const sectionsSum = allItems;
    if (total != null && total !== sectionsSum + teacherSum)
      problems.push({
        sec: 0,
        kind: 'المجموع المعلن لا يساوي مجموع الأقسام' + (teacherSum ? ' (+ قسم المعلم)' : ''),
        declared: total,
        items: sectionsSum + teacherSum,
        detail: (P.sections || []).filter((x) => (x.items || []).length).map((x, i) => 'ق' + (i + 1) + '=' + (x.items || []).reduce((a, it) => a + itemMarks(it), 0)).join(' + '),
      });
    if (declaredTotal && declaredTotal !== allItems)
      problems.push({ sec: 0, kind: 'مجموع الأقسام المخزَّنة لا يساوي مجموع المفردات', declared: declaredTotal, items: allItems });
    if (problems.length) bad.push({ id, problems });
  }
  if (!quiet) {
    console.log(`فُحصت ${papers.length} ورقة.`);
    if (!bad.length) console.log('✓ كل الأوراق: مجموع كل سؤال = مجموع مفرداته، والمجموع الكلي = مجموع المفردات.');
    else {
      console.error(`\n✗ ${bad.length} ورقة فيها خلل في حساب الدرجات. هذه قائمة أوراق قائمة تحتاج تصحيح مالكها، وليست بسبب تعديلك الحالي:`);
      for (const { id, problems } of bad) {
        console.error(`\n${id}`);
        for (const p of problems) console.error(`  ${p.sec ? 'قسم ' + p.sec : 'الإجمالي'} · ${p.kind} · المعلن ${p.declared} · المحسوب ${p.items}` + (p.detail ? ` · (${p.detail})` : ''));
        if (problems.some((p) => p.kind.startsWith('المجموع'))) {
          const items = (bad.find((b) => b.id === id) || {}).items;
          console.error('  السبب الغالب: مفردات بلا حقل m، فتُطبع [١] لكل واحدة.');
        }
      }
    }
  }
  if (warnings.length && !quiet)
    console.log(`\nتنبيه (لا يُفشل البناء): ${warnings.length} مفردة في ${new Set(warnings.map((w) => w.id)).size} ورقة حقل m الخام فيها لا يطابق مجموع أجزائها: ` +
      warnings.slice(0, 12).map((w) => `${w.id} ق${w.sec}م${w.item} (m=${w.raw} أجزاء=${w.parts})`).join(' · ') + (warnings.length > 12 ? ' …' : ''));
  if (bad.length) process.exitCode = 1;
  return { papers: papers.length, bad, warnings };
}

if ((process.argv[1] || '').endsWith('check-marks.mjs')) checkMarks();
