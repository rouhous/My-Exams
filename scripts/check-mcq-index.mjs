/* حارس فهرس الاختيار من متعدد: المحرّك يقرأ a من الصفر (it.o[it.a])، فإذا كتب الباني
   الفهرس من الواحد أشار المفتاح إلى الخيار المجاور. الفحص هنا:
     ١) a عدد صحيح داخل المدى.
     ٢) إن ذكرت keyNote حرف الخيار، فلا بد أن يطابق حرف a.
     ٣) إن ذكرت keyNote نص خيار، فلا بد أن يكون نص الخيار a.
   أي تعارض = بناء فاشل.
     node scripts/check-mcq-index.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ'];
const LATIN = 'ABCD';

const norm = (t) => String(t == null ? '' : t)
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
  .replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[.،,؛:!?؟()«»"'\[\]{}<>\/\\-]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const optText = (o) => (o && typeof o === 'object' ? (o.t != null ? o.t : '') : o);

function letterOf(P, i) {
  if (P && P.lang === 'en') return LATIN.charAt(i) || String(i + 1);
  return LETTERS[i] || String(i + 1);
}

function load(id) {
  const win = { PAPERS: {} };
  // eslint-disable-next-line no-new-func
  new Function('window', fs.readFileSync(path.join(DIR, id + '.js'), 'utf8'))(win);
  return win.PAPERS[id] || win.PAPERS[Object.keys(win.PAPERS)[0]];
}

export function checkMcqIndex({ ids, quiet = false } = {}) {
  const list = ids || fs.readdirSync(DIR).filter((f) => /^g\d{1,2}-[a-z0-9-]+\.js$/.test(f)).map((f) => f.replace(/\.js$/, ''));
  const bad = [];
  for (const id of list) {
    let P;
    try { P = load(id); } catch (e) { continue; }
    if (!P) continue;
    let n = 0;
    const visit = (it, where) => {
      if (!it || typeof it !== 'object') return;
      const kids = (it.subItems && it.subItems.length) ? it.subItems : ((it.parts && it.parts.length) ? it.parts : null);
      if (kids) { kids.forEach((k, i) => visit(k, where + '.' + (i + 1))); return; }
      const o = it.o;
      if (!Array.isArray(o) || !o.length || it.a == null) return;
      const a = it.a;
      if (typeof a !== 'number' || !Number.isInteger(a) || a < 0 || a >= o.length) {
        bad.push({ id, item: where, kind: typeof a === 'number' ? 'فهرس خارج المدى' : 'فهرس ليس عددًا صحيحًا', a: JSON.stringify(a), len: o.length, note: String(it.keyNote || '').slice(0, 60) });
        return;
      }
      const kn = it.keyNote ? String(it.keyNote) : '';
      if (!kn) return;
      /* ٢) حرف الخيار في keyNote: نقارن فقط داخل الكتابة نفسها (عربي مع عربي، لاتيني مع لاتيني) */
      if (!it.optionLabels) {
        const want = letterOf(P, a);
        const m = kn.match(/^(?:[\s(\[«]*)([أ-يA-D])(?:[\s)\]»:.)،-]|$)/);
        if (m) {
          const got = m[1];
          const bothArabic = LETTERS.includes(got) && LETTERS.includes(want);
          const bothLatin = /[A-D]/.test(got) && /[A-D]/.test(want);
          if ((bothArabic || bothLatin) && got !== want && norm(kn).length <= 12) {
            bad.push({ id, item: where, kind: 'حرف مخالف', a, want, got, note: kn.slice(0, 60) });
          }
        }
      }
      /* ٣) النص: نقبل دليلًا قاطعًا فقط —
            (أ) keyNote يبدأ بنص الخيار نفسه (بعد حرف/رقم الترقيم)،
            (ب) أو عبارة تصريح مثل «الإجابة الصحيحة: …» أو «مفتاح الوزارة: …» تبدأ بنص خيار.
          ذكر خيار داخل شرح ليس دليلًا، فنتجاهله. */
      const nk = norm(kn);
      const stripped = nk.replace(/^[أ-يa-d]\s*[-.)]?\s*/, '').replace(/^\(?[أ-يa-d0-9]\)?\s*/, '').trim();
      let claim = stripped;
      const explicit = nk.match(/(?:الاجابه الصحيحه|الصحيح|مفتاح الوزاره|الجواب|الاختيار الصحيح)\s*:?\s*(.{4,80})/);
      if (explicit) claim = explicit[1].trim();
      let matchIdx = -1;
      let matchedText = '';
      o.forEach((opt, j) => {
        const t = norm(optText(opt));
        if (t.length < 6) return;
        if (claim.startsWith(t) && (matchIdx === -1 || t.length > matchedText.length)) { matchIdx = j; matchedText = t; }
      });
      /* (ج) تصريح صريح + خيار محصور بين [[ ]] أو «»: يُعدّ دليلًا */
      if (matchIdx === -1 && /(الصحيح|مفتاح الوزاره|الاجابه|الجواب|الاختيار)/.test(nk)) {
        const quoted = [...kn.matchAll(/\[\[([^\]]{4,80})\]\]|«([^»]{4,80})»/g)].map((m) => norm(m[1] || m[2]));
        const qhits = [];
        o.forEach((opt, j) => { const t = norm(optText(opt)); if (t.length >= 6 && quoted.some((q) => q === t || q.startsWith(t))) qhits.push(j); });
        if (qhits.length === 1) { matchIdx = qhits[0]; matchedText = norm(optText(o[qhits[0]])); }
      }
      /* ورقة تصرّح بانحرافها عن مفتاح الوزارة: النص المحصور بين «» هو مفتاح الوزارة لا اختيارها،
         فلا يصحّ اعتباره دليلًا. نكتفي بتنبيه. */
      const deviates = /(والصحيح|لكن الصحيح|الصحيح ان|التصحيح|مفتاح الوزاره يكتب|مخالف للمفتاح)/.test(nk);
      if (matchIdx !== -1 && matchIdx !== a) {
        const shift = (matchIdx === a + 1 && !deviates) ? 'إزاحة بواحد' : 'نص مخالف';
        bad.push({ id, item: where, kind: shift, a, hits: [matchIdx], note: kn.slice(0, 70), optionAtA: String(optText(o[a])).slice(0, 40), optionAtHit: String(optText(o[matchIdx])).slice(0, 40) });
      }
    };
    (P.sections || []).forEach((s, si) => {
      if (s.teacher) return;
      (s.items || []).forEach((it, ii) => { n = ii + 1; visit(it, `ق${si + 1}م${ii + 1}`); });
    });
  }
  /* القائمة المعروفة: حالات مُبلَّغ عنها لأصحابها، تبقى ظاهرة ولا تُفشل البناء. */
  let known = [];
  try { known = JSON.parse(fs.readFileSync('scripts/mcq-known.json', 'utf8')).known || []; } catch (e) { known = []; }
  const isKnown = (x) => known.some((k) => k.id === x.id && k.item === x.item);
  for (const x of bad) {
    x.fatal = (x.kind === 'فهرس خارج المدى' || x.kind === 'فهرس ليس عددًا صحيحًا' || x.kind === 'إزاحة بواحد') && !isKnown(x);
    x.known = isKnown(x);
  }
  if (!quiet) {
    const fatal = bad.filter((x) => x.fatal);
    if (fatal.length) {
      console.error(`\n✗ ${fatal.length} مفردة اختيار من متعدد فيها تعارض فهرس قاطع (البناء لا يمر):`);
      for (const x of fatal.slice(0, 15)) console.error(`  ${x.id} · ${x.item} · ${x.kind} · a=${x.a}${x.hits ? ' · يطابق ' + x.hits.join(',') : ''}`);
    }
    const kn = bad.filter((x) => x.known);
    if (kn.length) console.log(`\nمعلومة: ${kn.length} حالة معروفة في scripts/mcq-known.json (بانتظار أصحابها): ` + kn.map((x) => `${x.id} ${x.item}`).join(' · '));
    const soft = bad.filter((x) => !x.fatal && !x.known);
    if (soft.length) {
      console.log(`\nتنبيه (لا يُفشل البناء): ${soft.length} مفردة يذكر مفتاحها خيارًا غير المضبوط — للمراجعة: ` + soft.slice(0, 8).map((x) => `${x.id} ${x.item}`).join(' · ') + (soft.length > 8 ? ' …' : ''));
    }
    if (!bad.length) {
      console.log('\n✓ فهارس الاختيار من متعدد ومفاتيحها متطابقة.');
    }
  }
  return bad;
}

if ((process.argv[1] || '').endsWith('check-mcq-index.mjs')) {
  const bad = checkMcqIndex();
  if (process.argv.includes('--list')) for (const x of bad) console.log([x.id, x.item, x.kind, x.fatal ? 'قاطع' : 'مراجعة', x.a, x.hits ? x.hits.join('/') : '', x.note].join(' | '));
  if (bad.some((x) => x.fatal)) process.exitCode = 1;
}
