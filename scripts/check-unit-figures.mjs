/* حارس أشكال اختبارات الوحدة: قرار المستخدم ١٥ ديسمبر ٢٠٢٦ —
   كل اختبار وحدة يطابق نموذج الوزارة، وأي سؤال يحتاج شكلًا يُقصّ الشكل من الأصل
   ويوضع في مكانه، بلا وصف نصي بديل.
   يُرفض في اختبار الوحدة:
     • مفردة تقول «الشكل أمامك/المجاور/انظر الشكل» وليس معها ملف صورة،
     • مفردة تشير إلى «الشكل (n)» والورقة كلها فيها أقل من n شكلًا،
     • مفردة تشير إلى جدول وليس معها جدول ولا شكل،
     • مفردة استُبدل شكلها بوصف نصي (keyNote: حُوّلت/بدل الشكل/وصف نصي).
   المحرّك يرقّم الأشكال على مستوى الورقة (figN في shared/paper.js)، فالإشارة المرقّمة
   تتحقّق مقابل عدد أشكال الورقة، والإشارة غير المرقّمة تتحقّق داخل المفردة نفسها.
     node scripts/check-unit-figures.mjs [--all] */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
const ANSWER_BOX = /(ظلل|ظلّل)\s+الشكل/;
const SPOKEN_FIG = /(الشكل\s+(الآتي|التالي|المجاور|المقابل|أمامك|المرفق|أدناه|أعلاه)|انظر\s+(?:إلى\s+)?(?:الشكل|الخريطة|خريطة|المخطط|الرسم|الصورة)|(الخريطة|خريطة|المخطط|الرسم\s+البياني|رسم\s+البياني)\s+(الآتي|التالي|المجاور|أمامك))/;
const NUM_FIG = /(?:الشكل|الصورة|الخريطة|خريطة|المخطط)\s*\(?\s*([٠-٩0-9]+)/;
const TAB_REF = /(الجدول\s*\(?\s*[٠-٩0-9]|الجدول\s+(الآتي|التالي|المجاور|أمامك)|أكمل\s+الجدول|انظر\s+إلى\s+الجدول)/;
const DESC_REPLACED = /(حُوّلت|حولت|بدل\s+الشكل|بدلاً\s+من\s+الشكل|بدلا\s+من\s+الشكل|وصف\s+نصي|وصفًا\s+نصيًا)/;
const NOT_A_NUMBER = /(?:الشكل|الصورة|الخريطة|خريطة|الجدول)\s*\(?\s*[٠-٩0-9]+(?:[٠-٩0-9]|[.٫]|\s*(?:مم|سم|متر|كجم|كغ|مل|لتر|%|درجة))/;
const AR_DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
const toAscii = (x) => String(x).replace(/[٠-٩]/g, (d) => AR_DIGITS[d]);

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
  return [it.q, it.t, it.fc, it.keyNote, ...lines].filter((x) => typeof x === 'string').join(' ');
};
const own = (it) => {
  let fig = !!(it && it.f);
  /* الخيار نفسه قد يكون صورة: هذا شكل مقصوص في مكانه، لا وصفًا نصيًا. */
  if (it && Array.isArray(it.o) && it.o.some((x) => x && typeof x === 'object' && x.f)) fig = true;
  let tab = !!(it && (Array.isArray(it.rows) && it.rows.length || it.head));
  for (const kid of [].concat(it && it.parts || [], it && it.subItems || [])) {
    const s = own(kid); fig = fig || s.fig; tab = tab || s.tab;
  }
  return { fig, tab };
};

export function checkUnitFigures({ quiet = false, dir = DIR, all = false } = {}) {
  const papers = loadPapers(dir);
  const scope = papers.filter((p) => all || String(p.P.type || '') === 'unit');
  const bad = [];
  for (const { id, P } of scope) {
    /* عدد أشكال الورقة ومساراتها المختلفة — أساس ترقيم المحرّك */
    const paths = new Set();
    let tabs = 0;
    const count = (it) => {
      if (!it) return;
      if (it.f) paths.add(String(it.f).replace(/^\/?(?:shared\/)?ill\//, 'ill/'));
      if (Array.isArray(it.rows) && it.rows.length) tabs++;
      for (const kid of [].concat(it.parts || [], it.subItems || [])) count(kid);
    };
    for (const s of P.sections || []) for (const it of s.items || []) count(it);
    const figCount = paths.size;
    const seen = [];
    let n = 0;
    const walk = (it, label, ancFig = false, ancTab = false, laterFig = false, exc = null) => {
      if (!it) return;
      const t = txt(it);
      const self = own(it);
      /* المحرّك يرسم شكل الأب فوق فروعه، فإشارة الفرع إلى شكل الأب ليست نقصًا. */
      const has = { fig: self.fig || ancFig, tab: self.tab || ancTab };
      const num = NUM_FIG.exec(t);
      const numOk = num && Number(toAscii(num[1])) <= figCount;
      if (!has.fig && !ANSWER_BOX.test(t) && !NOT_A_NUMBER.test(t)) {
        const m = t.match(SPOKEN_FIG);
        const above = /أعلاه/.test(t);
        const next = /(التالي|الآتي|أدناه)/.test(t);
        const okNeighbour = (above && ancFig) || (next && laterFig);
        if (m && !okNeighbour) seen.push(`${label}: إشارة غير مرقّمة إلى شكل بلا صورة — «${m[0]}»`);
        else if (num && !numOk) seen.push(`${label}: «الشكل (${num[1]})» والورقة فيها ${figCount} شكلًا فقط`);
      }
      if (!has.tab && !has.fig && !NOT_A_NUMBER.test(t) && TAB_REF.test(t))
        seen.push(`${label}: إشارة إلى جدول بلا جدول — «${(t.match(TAB_REF) || [''])[0]}»`);
      /* keyNote يقول صراحةً إن صور الأصل حُوّلت إلى وصف: هذا استبدال شكل بالكلام،
         ما لم تسجّل الورقة سببًا صريحًا (figException) لأن الشكل غير قابل للقص. */
      const exception = it.figException || exc;
      if (DESC_REPLACED.test(String(it.keyNote || '')) && !exception)
        seen.push(`${label}: keyNote يقول إن الشكل استُبدل بوصف نصي — يحتاج قصًّا أو figException`);
      for (const kid of [].concat(it.parts || [], it.subItems || []))
        walk(kid, label + '.' + ((it.parts || []).indexOf(kid) + 1), has.fig, has.tab, laterFig, exception);
    };
    for (const s of P.sections || []) {
      const items = s.items || [];
      /* «الشكل أعلاه» يشير إلى شكل مفردة سابقة، و«الشكل التالي/الآتي» إلى شكل لاحق في القسم نفسه. */
      const figAt = items.map((it) => own(it).fig);
      for (let i = 0; i < items.length; i++) {
        n++;
        const before = figAt.slice(0, i).some(Boolean);
        const after = figAt.slice(i + 1).some(Boolean);
        walk(items[i], String(items[i].paperNumber != null ? items[i].paperNumber : n), before, false, after);
      }
    }
    if (seen.length) bad.push({ id, type: P.type, g: P.grade, s: P.subject, n, seen });
  }
  if (!quiet) {
    console.log(`حارس أشكال اختبارات الوحدة: ${scope.length} ورقة${all ? ' (كل الأوراق — --all)' : ' من نوع unit'}.`);
    if (!bad.length) console.log('✓ كل مفردة تشير إلى شكل أو جدول معها صورته المقصوصة، ولا وصف نصي بدل شكل.');
    else {
      console.log(`✗ ${bad.length} ورقة فيها ${bad.reduce((a, x) => a + x.seen.length, 0)} مخالفة:`);
      for (const x of bad) { console.log(`  ${x.id} · ${x.type} · صف ${x.g} ${x.s} · ${x.n} مفردة`); for (const l of x.seen.slice(0, 8)) console.log(`     ${l}`); }
    }
  }
  return { bad, figScope: scope.length };
}

if ((process.argv[1] || '').endsWith('check-unit-figures.mjs')) {
  const r = checkUnitFigures({ all: process.argv.includes('--all') });
  if (r.bad.length) process.exitCode = 1;
}
