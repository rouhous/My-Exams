/* شجرة الموقع: الصف ← المادة ← الفصل ← نوع الورقة.
   data/site-tree.json هو المرجع. هذا السكربت يبنيه أول مرة (--init) ثم يتحقق منه فقط.
   أي ورقة لا تجد مكانها في الشجرة تُفشل البناء، ولا تختفي بصمت. */
import fs from 'node:fs';
import path from 'node:path';

const TREE = 'data/site-tree.json';
const DIR = 'shared/papers';

export const TYPES = [
  { k: 'moe', ar: 'وزاري سابق' },
  { k: 'trial', ar: 'تجريبي' },
  { k: 'unit', ar: 'اختبار وحدة' },
  { k: 'short', ar: 'قصير' },
  { k: 'train', ar: 'تدريب' },
  { k: 'rev', ar: 'مراجعة' },
];

/* نوع الورقة: من حقل type المعلن في ملف الورقة فقط. لا استنتاج من الشارة ولا من المعرّف:
   ما لا يعلن نوعه يُفشل البناء ويُعدّ غير موضوع. */
export function paperType(id, src) {
  const declared = (src.match(/"?\btype"?\s*:\s*["']([a-z]+)["']/) || [])[1];
  if (declared) return TYPES.some((t) => t.k === declared) ? declared : 'BAD:' + declared;
  return 'BAD:undeclared';
}

/* سنة الاختبار: من المعرّف (2324/2425/2526) أو من حقل year في الورقة. */
export function paperYear(id, src) {
  const m = id.match(/-(\d{2})(\d{2})(?=[a-z-]|$)/);
  if (m && /^2\d$/.test(m[1]) && /^2\d$/.test(m[2])) return m[1] + m[2];
  const raw = (src.match(/"?\byear"?\s*:\s*["']([^"']+)["']/) || [])[1] || '';
  const digits = raw.replace(/[\u0660-\u0669]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const y = digits.match(/(\d{4})\D+(\d{4})/);
  return y ? y[1].slice(2) + y[2].slice(2) : '';
}

const EXCLUDE_OLD_78 = false;

/* قائمة الإخفاء بقرار الأستاذ: أوراق تبقى في ملفاتها ولا تظهر في القوائم.
   في ملف منفصل حتى لا يعيد تشغيلٌ لاحق «استعادة» ورقة مخفيّة بالخطأ. */
const HIDE_LIST = (() => {
  try {
    const j = JSON.parse(fs.readFileSync('scripts/hide-list.json', 'utf8'));
    return new Map((j.hidden || []).map((x) => [x.id, x.reason || 'مخفيّة بقرار الأستاذ']));
  } catch (e) { return new Map(); }
})();

/* قواعد استبعاد المحتوى (بقرار الأستاذ): الورقة تبقى في ملفاتها كاملة،
   لكنها لا تدخل الشجرة ولا القوائم. */
export function exclusionReason(p) {
  const type = p.type || '';
  const g = Number(p.g);
  if (HIDE_LIST.has(p.id)) return HIDE_LIST.get(p.id);
  if (g === 9 && p.s === 'اللغة الإنجليزية' && type === 'moe')
    return 'إنجليزي الصف التاسع: منهج جديد هذا العام، لا اختبارات وزارية سابقة';
  /* الصفان ٧ و٨: قرار «اختبارات العام الماضي فقط» بانتظار تأكيد الأستاذ.
     القاعدة مكتوبة وجاهزة: قلب EXCLUDE_OLD_78 إلى true وإعادة البناء تكفي. */
  if (EXCLUDE_OLD_78 && (g === 7 || g === 8) && type === 'moe' && p.year && p.year !== '2526')
    return 'الصفان ٧ و٨: اختبارات العام الماضي فقط (٢٠٢٥/٢٠٢٦)، وهذا أقدم';
  return '';
}

/* ملفات الأوراق فقط: اسم يطابق معرّف الورقة. أي اسم آخر (بادئة رقم من رفع GitHub مثلًا)
   لا يُحمَّل أصلًا، فلا يُحسب ورقةً ولا يدخل القوائم. */
export const cleanPaperFile = (f) => f.endsWith('.js') && /^g\d{1,2}-[a-z0-9]+(?:-[a-z0-9]+)*\.js$/.test(f);

export function readPapers() {
  return fs.readdirSync(DIR).filter(cleanPaperFile).map((f) => {
    const src = fs.readFileSync(path.join(DIR, f), 'utf8');
    const id = f.replace(/\.js$/, '');
    return {
      id,
      g: (src.match(/"?\bgrade"?\s*:\s*(\d+)/) || [])[1],
      s: (src.match(/"?\bsubject"?\s*:\s*["']([^"']+)["']/) || [])[1],
      t: (src.match(/"?\bterm"?\s*:\s*(\d+)/) || [])[1],
      label: (src.match(/"?\bpaperLabel"?\s*:\s*"([^"]+)"/) || [])[1] || '',
      type: paperType(id, src),
      marks: +((src.match(/"?\btotalMarks"?\s*:\s*(\d+)/) || [])[1] || 0),
      items: (src.match(/"n"\s*:/g) || []).length,
      year: paperYear(id, src),
      coverPages: (src.match(/"?\bcoverPages"?\s*:\s*(\d+)/) || [])[1] || null,
      size: src.length,
    };
  });
}

const AR_GRADE = { 5: 'الصف الخامس', 6: 'الصف السادس', 7: 'الصف السابع', 8: 'الصف الثامن', 9: 'الصف التاسع', 10: 'الصف العاشر', 11: 'الصف الحادي عشر', 12: 'الصف الثاني عشر' };

function buildTree(papers) {
  const grades = new Map();
  for (const p of papers) {
    if (!grades.has(p.g)) grades.set(p.g, new Map());
    const subs = grades.get(p.g);
    if (!subs.has(p.s)) subs.set(p.s, new Set());
    subs.get(p.s).add(p.t);
  }
  return {
    _note: 'شجرة الموقع: الصف ← المادة ← الفصل ← نوع الورقة. هذا الملف هو المرجع: أي ورقة ليست لها عقدة هنا تُفشل البناء. أضف العقدة ثم أعد البناء.',
    version: 1,
    types: TYPES,
    grades: [...grades.keys()].sort((a, b) => a - b).map((g) => ({
      g: +g,
      ar: AR_GRADE[g] || ('الصف ' + g),
      subjects: [...grades.get(g).keys()].sort((a, b) => a.localeCompare(b, 'ar')).map((s) => ({
        s,
        terms: [...grades.get(g).get(s)].sort().map((t) => ({ t: +t })),
      })),
    })),
  };
}

export function loadTree() {
  if (!fs.existsSync(TREE)) return null;
  return JSON.parse(fs.readFileSync(TREE, 'utf8'));
}

/* يعيد {placed, unplaced, duplicated} — لا يكتب شيئًا */
const SLUG = { phys: 'physics', bio: 'biology', chem: 'chemistry' };
export function markLegacy(papers) {
  const key = (p) => {
    const m = p.id.match(/^g(\d+)-([a-z\-]+?)-(.*)$/);
    if (!m) return null;
    const slug = SLUG[m[2]] || m[2];
    return m[1] + '|' + p.s + '|' + p.t + '|' + slug + '|' + m[3];
  };
  const g = {};
  papers.forEach((p) => { const k = key(p); if (k) (g[k] = g[k] || []).push(p); });
  const legacy = [];
  for (const k of Object.keys(g)) {
    const v = g[k];
    if (v.length < 2) continue;
    if (new Set(v.map((x) => x.marks)).size > 1) continue; // different papers that share a name, not duplicates
    v.sort((a, b) => b.items - a.items || b.size - a.size);
    for (const x of v.slice(1)) { x.legacy = true; legacy.push({ keep: v[0].id, retire: x.id, why: v[0].items + ' items vs ' + x.items }); }
  }
  return legacy;
}

export function checkPapers(tree, papers) {
  const excluded = [];
  const nodes = new Set();
  for (const gr of tree.grades) for (const su of gr.subjects) for (const te of su.terms) nodes.add(gr.g + '|' + su.s + '|' + te.t);
  const unplaced = [];
  const seen = new Map();
  const duplicated = [];
  const labelCollision = [];
  for (const p of papers) {
    if (p.legacy) continue; /* ملف قديم يعمل برابطه، لكنه خارج الشجرة */
    const ex = exclusionReason(p);
    if (ex) { excluded.push({ id: p.id, why: ex }); continue; }
    const key = p.g + '|' + p.s + '|' + p.t;
    if (!p.g || !p.s || !p.t) { unplaced.push({ id: p.id, why: 'لا يعلن الصف أو المادة أو الفصل' }); continue; }
    if (!nodes.has(key)) { unplaced.push({ id: p.id, why: 'عقدة غير موجودة في الشجرة: ' + key }); continue; }
    if (!p.type) { unplaced.push({ id: p.id, why: 'لا يعلن نوعه ولا يُستنتج من معرّفه' }); continue; }
    if (p.type.startsWith('BAD:undeclared')) { unplaced.push({ id: p.id, why: 'لا يعلن نوعه في ملفه (type)' }); continue; }
    if (p.type.startsWith('BAD:')) { unplaced.push({ id: p.id, why: 'نوع غير معروف: ' + p.type.slice(4) }); continue; }
    const dk = key + '|' + p.type + '|' + p.label;
    if (seen.has(dk)) {
      const a = seen.get(dk);
      const slug = (x) => x.replace(/^g\d+-/, '').replace(/-.*$/, '');
      const alias = slug(a) !== slug(p.id) && (slug(a).startsWith(slug(p.id)) || slug(p.id).startsWith(slug(a)));
      (alias ? duplicated : labelCollision).push({ a, b: p.id, why: alias ? 'مادتان بمعرّفين لنفس المادة (' + slug(a) + '/' + slug(p.id) + ')' : 'الاسم نفسه داخل العقدة نفسها' });
    } else seen.set(dk, p.id);
  }
  return { placed: papers.length - unplaced.length - excluded.length, unplaced, duplicated, labelCollision, excluded };
}

const isMain = process.argv[1] && process.argv[1].endsWith('build-site-tree.mjs');
if (isMain) {
  const papers = readPapers();
  if (process.argv.includes('--init')) {
    fs.writeFileSync(TREE, JSON.stringify(buildTree(papers), null, 1) + '\n');
    console.log('tree written:', TREE, '| grades:', buildTree(papers).grades.length, '| papers:', papers.length);
  } else {
    const tree = loadTree();
    if (!tree) { console.error('missing ' + TREE + ' — run with --init'); process.exit(1); }
    markLegacy(papers);
    const r = checkPapers(tree, papers);
    console.log('placed:', r.placed, 'of', papers.length, '| excluded:', r.excluded.length, '| unplaced:', r.unplaced.length, '| duplicate subject slugs:', r.duplicated.length, '| same-name pairs:', r.labelCollision.length);
    for (const x of r.excluded) console.log('  EXCLUDED', x.id, '-', x.why);
    for (const u of r.unplaced) console.error('  UNPLACED', u.id, '-', u.why);
    for (const d of r.duplicated) console.error('  DUPLICATE', d.a, '<->', d.b, '-', d.why);
    if (r.unplaced.length || r.duplicated.length) process.exit(1);
  }
}
