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
    const walk = (it, label) => {
      if (!it) return;
      if (it.f) figs++;
      const t = txt(it);
      const hasFig = !!it.f;
      const hasTable = Array.isArray(it.rows) && it.rows.length;
      if (FIG_REF.test(t) && !hasFig && !ANSWER_BOX.test(t)) { flagged++; seen.push(`${label}:${t.match(FIG_REF)[0]}`); }
      else if (TAB_REF.test(t) && !hasTable && !hasFig) { flagged++; seen.push(`${label}:جدول`); }
      (it.parts || []).forEach((p, i) => walk(p, label + '.' + (i + 1)));
      (it.subItems || []).forEach((p, i) => walk(p, label + '.' + (i + 1)));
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
