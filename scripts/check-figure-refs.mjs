/* حارس الأشكال الناقصة: مفردة يشير نصّها إلى شكل أو خريطة أو مخطط أو صورة وليس معها شكل،
   أو تشير إلى جدول وليس معها جدول ولا شكل. الأوراق العلمية بلا أي شكل تُسرد أيضًا.
     node scripts/check-figure-refs.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
/* «ظلّل الشكل (□)» تعليمة صندوق إجابة لا إشارة إلى شكل، وهي أكثر ما يوقع الفحص في الخطأ. */
const ANSWER_BOX = /(ظلل|ظلّل)\s+الشكل/;
const FIG_REF = /(الشكل\s*\(?\s*[٠-٩0-9]|الشكل\s+(الآتي|التالي|المجاور|أمامك|المرفق)|انظر\s+إلى\s+الشكل|(الخريطة|خريطة)\s*\(?\s*[٠-٩0-9]|(الخريطة|خريطة)\s+(الآتية|التالية|المجاور|أمامك)|انظر\s+إلى\s+(الخريطة|خريطة)|المخطط\s+(الآتي|التالي|المجاور)|انظر\s+إلى\s+المخطط|(الرسم|رسم)\s+البياني\s+(الآتي|التالي|المجاور)|انظر\s+إلى\s+(الرسم|الصورة)|الصورة\s*\(?\s*[٠-٩0-9])/;
const TAB_REF = /(الجدول\s*\(?\s*[٠-٩0-9]|الجدول\s+(الآتي|التالي|المجاور|أمامك)|أكمل\s+الجدول|انظر\s+إلى\s+الجدول)/;
const SCI = /(العلوم|الرياضيات|الفيزياء|الكيمياء|الدراسات|الأحياء|العلوم البيئية)/;

/* رقم الشكل المذكور في النص: «الشكل (٢)» أو «الشكل 2» أو «الصورة ٤» → 2/4 */
const AR_DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
const toAscii = (x) => String(x).replace(/[٠-٩]/g, (d) => AR_DIGITS[d]);
const refNumber = (t) => {
  const m = /(?:الشكل|الصورة|الخريطة|خريطة|الجدول)\s*\(?\s*([٠-٩0-9]+)/.exec(t);
  return m ? Number(toAscii(m[1])) : null;
};

/* «الصورة 40 مم» أو «الشكل 12.5» ليست إشارة إلى شكل مرقّم: رقم يتبعه رقم أو وحدة قياس. */
const NOT_A_NUMBER = /(?:الشكل|الصورة|الخريطة|خريطة|الجدول)\s*\(?\s*[٠-٩0-9]+(?:[٠-٩0-9]|[.٫]|\s*(?:مم|سم|متر|كجم|كغ|مل|لتر|%|درجة))/;

export const loadPapers = (dir = DIR) => {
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
const txt = (it) => {
  const lines = Array.isArray(it.lines) ? it.lines.flat().filter((x) => typeof x === 'string') : [];
  return [it.q, it.t, it.fc, ...lines].filter((x) => typeof x === 'string').join(' ');
};

export function checkFigureRefs({ quiet = false, dir = DIR } = {}) {
  const papers = loadPapers(dir);
  const suspects = [];
  const noFigs = [];
  for (const { id, P } of papers) {
    let n = 0, figs = 0, flagged = 0;
    const seen = [];
    /* عدّ أشكال الورقة المختلفة وجداولها قبل الفحص. */
    const paths = new Set();
    let tabCount = 0;
    const countAll = (it) => {
      if (!it) return;
      if (it.f) paths.add(String(it.f).replace(/^\/?(?:shared\/)?ill\//, 'ill/'));
      if (Array.isArray(it.rows) && it.rows.length) tabCount++;
      (it.parts || []).forEach(countAll);
      (it.subItems || []).forEach(countAll);
    };
    for (const s of P.sections || []) for (const it of s.items || []) countAll(it);
    const figCount = paths.size;
    /* الشكل يُعدّ موجودًا إذا كان في هذه المفردة أو في أي فرع منها أو في أب أعلى داخل المفردة نفسها:
       المحرّك يرسم شكل الأب فوق الفروع، فإشارة الفرع إليه ليست نقصًا. وكذلك الجدول (rows/head).
       والـSVG ملفًا في shared/ill يُعدّ شكلًا كأي صورة (f: 'ill/x.svg'). */
    const subFlags = (it) => {
      let fig = !!(it && it.f);
      let tab = !!(it && Array.isArray(it.rows) && it.rows.length);
      for (const kid of [].concat(it && it.parts || [], it && it.subItems || [])) {
        const s = subFlags(kid);
        fig = fig || s.fig;
        tab = tab || s.tab;
      }
      return { fig, tab };
    };
    /* المحرّك يرقّم الأشكال على مستوى الورقة (أول ظهور لكل مسار)، فـ«الشكل (n)» موجود
       إذا كانت الورقة تحمل n شكلًا مختلفًا على الأقل، حتى لو رُسم في مفردة أخرى.
       الناقص حقًا: إشارة إلى رقم أكبر من عدد أشكال الورقة، أو جدول ولا جدول في الورقة. */
    const walk = (it, label, ancFig, ancTab) => {
      if (!it) return;
      if (it.f) figs++;
      const sub = subFlags(it);
      const hasFig = ancFig || sub.fig;
      const hasTable = ancTab || sub.tab;
      const t = txt(it);
      if (FIG_REF.test(t) && !hasFig && !ANSWER_BOX.test(t) && !NOT_A_NUMBER.test(t)) {
        const num = refNumber(t);
        if (!(num != null && num <= figCount) && !(num == null && figCount > 0)) { flagged++; seen.push(`${label}:${t.match(FIG_REF)[0]}`); }
      } else if (TAB_REF.test(t) && !hasTable && !hasFig && !NOT_A_NUMBER.test(t)) {
        const num = refNumber(t);
        if (!(num != null && num <= tabCount) && !(num == null && tabCount > 0)) { flagged++; seen.push(`${label}:جدول`); }
      }
      for (const kid of [].concat(it.parts || [], it.subItems || [])) walk(kid, label + '.' + ((it.parts || []).indexOf(kid) + 1), hasFig, hasTable);
    };
    for (const s of P.sections || []) for (const it of s.items || []) { n++; walk(it, String(it.paperNumber != null ? it.paperNumber : n)); }
    if (flagged) suspects.push({ id, g: P.grade, s: P.subject, n, figs, flagged, seen: seen.slice(0, 4) });
    if (SCI.test(P.subject || '') && figs === 0) noFigs.push({ id, g: P.grade, s: P.subject, n });
  }
  suspects.sort((a, b) => b.flagged - a.flagged);
  if (!quiet) {
    console.log(`فُحصت ${papers.length} ورقة.`);
    console.log(`\n${suspects.length} ورقة فيها إشارة إلى شكل/جدول بلا شكل (${suspects.reduce((a, x) => a + x.flagged, 0)} موضع):`);
    const byGS = {};
    for (const x of suspects) {
      const k = `صف ${x.g} · ${x.s}`;
      byGS[k] = byGS[k] || { papers: 0, items: 0 };
      byGS[k].papers++; byGS[k].items += x.flagged;
    }
    for (const k of Object.keys(byGS).sort((a, b) => byGS[b].items - byGS[a].items))
      console.log(`  ${k} · ${byGS[k].papers} ورقة · ${byGS[k].items} موضع`);
    console.log('\nأكثر الأوراق نقصًا (١٥ الأولى):');
    for (const x of suspects.slice(0, 15)) console.log(`  ${x.id} · صف ${x.g} ${x.s} · ${x.flagged}/${x.n} · ${x.seen.join(' | ')}`);
    if (noFigs.length) {
      console.log(`\n${noFigs.length} ورقة علمية بلا أي شكل إطلاقًا:`);
      for (const x of noFigs.slice(0, 20)) console.log(`  ${x.id} · صف ${x.g} ${x.s} · ${x.n} مفردة`);
    }
  }
  return { papers: papers.length, suspects, noFigs };
}

if ((process.argv[1] || '').endsWith('check-figure-refs.mjs')) checkFigureRefs();
