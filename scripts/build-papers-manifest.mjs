/* يبني shared/papers-manifest.js: عدد الأوراق المنشورة فعليًا لكل (صف، مادة، فصل) من ملفات shared/papers/.
   يُشغَّل بعد إضافة أي ورقة: node scripts/build-papers-manifest.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { paperType, markLegacy, readPapers, paperYear, exclusionReason } from './build-site-tree.mjs';


/* A readable name for a paper, from its id, because the paper's own title is the first
   section heading and several papers share it (six cards all reading "LISTENING 1"). */
function arDigits(x) { return String(x).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]); }
/* عنوان مقطع («السؤال الأول: …»، «الأسئلة ١ – ٣»، «… ١٥ درجة») ليس اسم ورقة.
   يُطبَّق على اسم الملف نفسه وعلى عنوانه، حتى لا يعود الاسم من عنوان أول مقطع. */
const SECTION_HEAD = /^(السؤال|الأسئلة|أولا|ثانيا|ثالثا|رابعا|خامسا|سادسا|سابعا|أجب)/;
function isSectionHeading(s) {
  const b = String(s || '').replace(/[\u064B-\u0652]/g, '');
  return !b || SECTION_HEAD.test(b) || /درجة/.test(b) || /[:：]\s*$/.test(b);
}
function fieldOf(src, key) {
  const m = src.match(new RegExp('"?\\b' + key + '"?\\s*:\\s*"([^"]*)"'));
  return m ? m[1].replace(/\s+/g, ' ').trim() : '';
}
function instOf(h1, scope) {
  const t = String(h1 || '');
  const sc = String(scope || '');
  /* الجهات الخاصة أولًا: غلافها يبدأ بـ«دبلوم التعليم العام (…الجهة…)»،
     ففحص «تعليم عام» قبلها يبتلعها كلها (أربع أوراق دور ثانٍ ٢٠٢٤/٢٠٢٥ بنفس الاسم). */
  if (/كلية الحرس السلطاني/.test(t)) return 'كلية الحرس السلطاني العماني التقنية';
  if (/التربية الخاصة/.test(t)) return 'التربية الخاصة';
  if (/معاهد العلوم الإسلامية|معهد/.test(t)) return 'معاهد إسلامية';
  if (/ثنائية اللغة|ثنائي اللغة/.test(t)) return 'ثنائية اللغة الخاصة';
  /* «اللغة العربية (٢)» لدبلوم التعليم العام والعلوم الإسلامية: الجهة في الـscope لا الغلاف */
  if (/دبلوم التعليم العام والعلوم الإسلامية/.test(sc)) return 'تعليم عام والعلوم الإسلامية';
  if (/دبلوم التعليم العام|تعليم عام/.test(t)) return 'تعليم عام';
  if (/دبلوم التعليم العام/.test(sc)) return 'تعليم عام';
  return '';
}
/* اسم الاختبار كما على أول صفحة الورقة: الدور + الجهة + السنة، بلا أرقام ولا «شامل» */
function paperTitle(id, src) {
  const type = fieldOf(src, 'type');
  const round = fieldOf(src, 'round');
  const year = fieldOf(src, 'year');
  const h1 = fieldOf(src, 'h1');
  const inst = instOf(h1, fieldOf(src, 'scope'));
  if (type === 'trial' || /-trial/.test(id)) {
    return 'اختبار تجريبي' + (year ? ' — ' + year : '');
  }
  if (/-(comp|comp2)-t/.test(id)) return 'اختبار تجريبي' + (year ? ' — ' + year : '');
  if (type === 'moe' || /-moe-/.test(id)) {
    const parts = [];
    parts.push(round ? 'اختبار ' + round : 'اختبار وزاري');
    if (inst) parts.push(inst);
    const model = (fieldOf(src, 'scope').match(/\(نموذج (ثالث|رابع|ثانٍ|أول)\)/) || [])[1];
    if (model) parts.push('نموذج ' + model);
    if (year) parts.push(year);
    return parts.join(' — ');
  }
  return '';
}
function paperLabel(id, src) {
  const AR = { a: 'أ', b: 'ب', c: 'ج', d: 'د', e: 'هـ', f: 'و', g: 'ز' };
  const own = (src.match(/"?\bpaperLabel"?\s*:\s*"([^"]+)"/) || [])[1];
  const clean = own ? own.replace(/\s+/g, ' ').trim() : '';
  /* عنوان مقطع («أجب عن جميع الأسئلة الآتية:») ليس اسم ورقة: نتجاهله ونبني اسمًا من المعرّف */
  const bare = clean.replace(/[\u064B-\u0652]/g, '');
  const weak = !clean || clean.length < 12 || isSectionHeading(clean);
  if (clean && !weak) return clean;
  const ROUNDS = { '': 'الدور الأول', m: 'الفترة الصباحية', e: 'الفترة المسائية', r1: 'الدور الأول', r2: 'الدور الثاني',
    r1m: 'الدور الأول · مسائية', r2m: 'الدور الثاني · مسائية', r1b: 'الدور الأول (ب)', r2b: 'الدور الثاني (ب)',
    r2c: 'الدور الثاني (ج)', eve: 'الفترة المسائية', dh: 'الفترة الصباحية', sh1: 'الدور الأول' };
  let m = id.match(/-(\d{2})(\d{2})-?s(\d)(.*)$/);
  if (m && /^2\d$/.test(m[1]) && /^2\d$/.test(m[2])) {
    const yr = '\u2066٢٠' + arDigits(m[1]) + '/٢٠' + arDigits(m[2]) + '\u2069';
    const tail = (m[4] || '').replace(/^-/, '');
    const tagM = id.match(/-(?:moe|isi)-([a-z]{2})-(\d{2})(\d{2})-/);
    const tag = tagM ? ' (' + tagM[1].toUpperCase() + ')' : '';
    if (/-trial-/.test(id)) return 'اختبار تجريبي ' + yr + (ROUNDS[tail] ? ' · ' + ROUNDS[tail] : '');
    if (ROUNDS[tail]) return 'وزاري ' + yr + tag + ' · ' + ROUNDS[tail];
    const a = tail.match(/^a(?:-r(\d))?$/);
    if (a) return 'وزاري ' + yr + tag + ' · ' + (a[1] ? (a[1] === '1' ? 'الدور الأول' : 'الدور الثاني') : 'نسخة أ');
    return 'وزاري ' + yr + tag + (tail ? ' · ' + tail : '');
  }
  m = id.match(/-trial-([a-z])(?:-|$)/) || id.match(/-trial(\d)(?:-|$)/);
  if (m) return 'اختبار تجريبي ' + (AR[m[1]] || arDigits(m[1]));
  m = id.match(/-u(\d+)-s(\d)$/);
  if (m) return 'الوحدة ' + arDigits(m[1]) + ' · اختبار قصير';
  let t = (src.match(/"?\btitle"?\s*:\s*"([^"]+)"/) || [])[1] || '';
  t = t.replace(/\s+/g, ' ').trim().slice(0, 70);
  const tbare = t.replace(/[\u064B-\u0652]/g, '');
  /* عنوان مقطع مثل «السؤال الأول: …» أو «الأسئلة ١ – ٣» أو «… ١٥ درجة» ليس اسم ورقة */
  if (isSectionHeading(t)) t = '';
  if (t && t.length >= 12) return t;
  /* اسم من المعرّف حين لا يحمل الملف اسمًا صالحًا */
  const u = id.match(/-u(\d+)-/);
  if (/-comp2-t/.test(id)) return 'اختبار شامل (٢)';
  if (/-comp-t/.test(id)) return 'اختبار شامل';
  if (/-train/.test(id)) return 'تدريب' + (u ? ' · الوحدة ' + arDigits(u[1]) : '');
  if (/-drill-/.test(id)) { const du = id.match(/-u(\d+)-/); return du ? 'الوحدة ' + arDigits(du[1]) + ' · تدريب' : 'تدريب'; }
  if (/-rev-t/.test(id)) return 'مراجعة شاملة';
  if (/-trial/.test(id)) return 'اختبار تجريبي';
  if (u) return 'الوحدة ' + arDigits(u[1]) + ' · ' + (/"type"\s*:\s*"short"/.test(src) ? 'اختبار قصير' : 'اختبار');
  return id;
}
const dir = 'shared/papers';
const out = {};
const files = fs.readdirSync(dir).filter((f) => /^g\d{1,2}-[a-z0-9]+(?:-[a-z0-9]+)*\.js$/.test(f));
for (const f of files) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  /* bare keys ("grade: 12") and quoted keys ("grade": 12) both occur in shared/papers/. */
  const g = (s.match(/"?\bgrade"?\s*:\s*(\d+)/) || [])[1];
  const sub = (s.match(/"?\bsubject"?\s*:\s*["']([^"']+)["']/) || [])[1];
  const t = (s.match(/"?\bterm"?\s*:\s*(\d+)/) || [])[1];
  if (!g || !sub || !t) continue;
  out[g] = out[g] || {};
  out[g][sub] = out[g][sub] || {};
  out[g][sub][t] = (out[g][sub][t] || 0) + 1;
}
const legacySet = new Set(markLegacy(readPapers()).map((x) => x.retire));

/* جلسة الامتحان (الدور الأول/الثاني، الصباحية/المسائية) من خريطة الملفات الوزارية،
   حتى لا يختار الطالب بين ورقتين لا يعرف أيّهما صباحية وأيّهما مسائية. */
const SITTING = (() => {
  const map = {};
  try {
    const src = fs.readFileSync('shared/past-interactive.js', 'utf8');
    const w = {};
    new Function('window', src)(w);
    for (const f of Object.keys(w.PAST_INTERACTIVE || {})) {
      const arr = w.PAST_INTERACTIVE[f];
      (Array.isArray(arr) ? arr : [arr]).forEach((x) => {
        const id = typeof x === 'string' ? x : x && x.id;
        const label = (x && x.label) || '';
        if (id && label) map[id] = label;
      });
    }
  } catch (e) { /* لا خريطة: نكمل بلا جلسة */ }
  return map;
})();
const head = '/* مُولَّد آليًا — scripts/build-papers-manifest.mjs. لا تُحرّره يدويًا. */\n';
/* papers-manifest يُكتب في نهاية الملف من القائمة نفسها (بعد استثناء المخفيّ)،
   حتى لا تعرض بطاقات الشجرة عددًا أكبر من الأوراق التي يراها الطالب. */

/* the same pass also writes the flat list every page needs: which papers exist for each
   (grade, subject, term), with their own titles, so no page has to keep a hand-written list. */
const list = {};
/* الأسماء المعتمدة في papers-list.js الحالي لا تُعاد كتابتها: الدورة تضيف الناقص فقط.
   (طلب الأستاذ ٢٦/١٢: لا تغيير عنوان ورقة موجودة ولا أي حقل فيها.) */
const prevById = {};
try {
  const prevSrc = fs.readFileSync('shared/papers-list.js', 'utf8');
  const mPrev = prevSrc.match(/window\.PAPERS_LIST=(\{[\s\S]*\});/);
  if (mPrev) {
    const jPrev = JSON.parse(mPrev[1]);
    for (const g of Object.keys(jPrev)) for (const sb of Object.keys(jPrev[g])) for (const tt of Object.keys(jPrev[g][sb]))
      for (const pp of jPrev[g][sb][tt]) prevById[pp.i] = pp;
  }
} catch (e) { /* أول بناء: لا قائمة سابقة */ }
const GOVS = ['شمال الباطنة', 'جنوب الباطنة', 'شمال الشرقية', 'جنوب الشرقية', 'مسقط', 'ظفار', 'مسندم', 'البريمي', 'الداخلية', 'الظاهرة', 'الوسطى'];
function govOf(scope) {
  for (const g of GOVS) if (new RegExp('محافظة\\s+' + g).test(scope)) return g;
  return '';
}
for (const f of files) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  const g = (s.match(/"?\bgrade"?\s*:\s*(\d+)/) || [])[1];
  const sub = (s.match(/"?\bsubject"?\s*:\s*["']([^"']+)["']/) || [])[1];
  const t = (s.match(/"?\bterm"?\s*:\s*(\d+)/) || [])[1];
  if (!g || !sub || !t) continue;
  const id = f.replace(/\.js$/, '');
  /* قواعد الاستبعاد: الورقة تبقى في ملفها ولا تدخل القائمة */
  if (exclusionReason({ id, g: Number(g), s: sub, t: Number(t), type: paperType(id, s), year: paperYear(id, s) })) continue;
  let title = (paperTitle(id, s) || (prevById[id] ? prevById[id].t : paperLabel(id, s))).replace(/([\u0660-\u0669\d]{4}\/[\u0660-\u0669\d]{4})/g, '\u2066$1\u2069');
  list[g] = list[g] || {};
  list[g][sub] = list[g][sub] || {};
  list[g][sub][t] = list[g][sub][t] || [];
  const marks = (s.match(/"?\btotalMarks"?\s*:\s*(\d+)/) || [])[1] || '';
  const scope = (s.match(/"?\bscope"?\s*:\s*"([^"]*)"/) || [])[1] || '';
  /* المحافظة من نص الـscope: بمطابقة اسم من قائمة محافظات السلطنة فقط،
     حتى لا يُقرأ تعبير مثل «المحافظة على الصلاة» اسم محافظة. */
  const gov = govOf(scope);
  const prev = prevById[id];
  if (prev) {
    const nt = paperTitle(id, s) || prev.t;
    const yr2 = fieldOf(s, 'year'), inst2 = instOf(fieldOf(s, 'h1'), fieldOf(s, 'scope')), rd2 = fieldOf(s, 'round');
    list[g][sub][t].push({ ...prev, t: nt, ...(yr2 ? { yr: yr2 } : {}), ...(inst2 ? { inst: inst2 } : {}), ...(rd2 ? { rd: rd2 } : {}) });
    continue;
  }
  list[g][sub][t].push({ i: id, t: title, ty: paperType(id, s), m: marks ? +marks : 0, ...(gov ? { r: gov } : {}), ...(fieldOf(s,'year') ? { yr: fieldOf(s,'year') } : {}), ...(instOf(fieldOf(s,'h1'), fieldOf(s,'scope')) ? { inst: instOf(fieldOf(s,'h1'), fieldOf(s,'scope')) } : {}), ...(fieldOf(s,'round') ? { rd: fieldOf(s,'round') } : {}), ...(legacySet.has(id) ? { lg: 1 } : {}) });
}
for (const g of Object.keys(list)) for (const sub of Object.keys(list[g])) for (const t of Object.keys(list[g][sub])) list[g][sub][t].sort((a, b) => a.i.localeCompare(b.i));

/* اسم البطاقة: اسم الورقة + ما يميّزها (جلسة الامتحان، المحافظة، رقم الوحدة)،
   ثم لا بطاقتان بالاسم نفسه داخل العقدة. */
const ARD = (x) => String(x).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
/* جلسة الامتحان تُضاف مرة واحدة فقط: لا نكرّر الدور أو الفترة إن كان الاسم يذكرهما */
function addSitting(name, sitting) {
  const plain = name.replace(/[\u064B-\u0652]/g, '');
  /* الاسم الذي يذكر الدور والفترة معًا هو المرجع: لا نضيف جلسة قد تخالفه */
  if (/الدور (الأول|الثاني)/.test(plain) && /الفترة (الصباحية|المسائية)/.test(plain)) return name;
  const round = (sitting.match(/الدور (الأول|الثاني)/) || [])[1];
  const period = (sitting.match(/الفترة (الصباحية|المسائية)/) || [])[1];
  const add = [];
  if (round && !plain.includes('الدور ' + round)) add.push('الدور ' + round);
  if (period && !plain.includes('الفترة ' + period)) add.push('الفترة ' + period);
  return add.length ? name + ' · ' + add.join(' · ') : name;
}
for (const g of Object.keys(list)) for (const sub of Object.keys(list[g])) for (const t of Object.keys(list[g][sub])) {
  const arr = list[g][sub][t];
  const seen = new Map();
  for (const p of arr) {
    let name = p.t;
    if (prevById[p.i]) { seen.set(name, p); continue; }
    const sitting = SITTING[p.i] || '';
    const gov = p.r || '';
    if (sitting) name = addSitting(name, sitting);
    if (gov && !name.includes(gov)) name += ' · ' + gov;
    const u = p.i.match(/-u(\d+)-/);
    /* لا نكرّر الوحدة إن كان الاسم يذكرها بأي صيغة («الوحدة الأولى» تكفي) */
    if (u && !name.includes('الوحدة')) name += ' · الوحدة ' + ARD(u[1]);
    if (seen.has(name)) {
      const LET = ['ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط'];
      let k = 0;
      while (seen.has(name + ' (' + LET[k] + ')') && k < LET.length) k++;
      name += ' (' + (LET[k] || 'ب') + ')';
    }
    seen.set(name, p);
    p.t = name;
  }
}

fs.writeFileSync('shared/papers-list.js', head + 'window.PAPERS_LIST=' + JSON.stringify(list) + ';\n');
/* حارس: كل ملف ورقة على القرص له مدخل في القائمة، وإلا نفشل بصوت عالٍ بدل فقدان صامت. */
const { checkPapersIndex } = await import('./check-papers-index.mjs');
checkPapersIndex();
/* حارس تسريب الإجابة: يفشل البناء إذا ظهرت إجابة في عرض الطالب. */
const { checkAnswerLeak } = await import('./check-answer-leak.mjs');
checkAnswerLeak();
/* بصمات الأشكال: كل شكل يُطلب بنسخة محتواه. */
await import('./build-fig-versions.mjs');
/* تحذير فقط: تكرار ورقتين لنفس الصف والمادة والسنة والجلسة. لا يُفشل البناء. */
/* حارس حساب الدرجات: مجموع كل سؤال = مفرداته، والمجموع الكلي = مجموع المفردات. */
/* حارس أسماء الملفات: ملف ورقة باسم غير نظيف لا يُحمَّل أبدًا. */
/* حارس الاختفاء: عدد ملفات الأوراق لا ينقص بين كوميت وآخر. */
const { checkPaperCount } = await import('./check-paper-count.mjs');
checkPaperCount();
const { checkPaperFiles } = await import('./check-paper-files.mjs');
checkPaperFiles();
const { checkMarks } = await import('./check-marks.mjs');
checkMarks();
/* حارس تغطية المفتاح: كل مفردة لها إجابة في الحقول التي يقرأها المحرّك. */
/* وزن الصور: تحذير فقط، لا يُفشل البناء. */
/* إشارات الأشكال الناقصة: تحذير فقط. */
const { checkFigureRefs } = await import('./check-figure-refs.mjs');
checkFigureRefs();
/* حارس أشكال اختبارات الوحدة (قرار المستخدم ١٥ ديسمبر ٢٠٢٦): تحذير فقط الآن،
   يصير حاجزًا يوقف النشر بعد ما تُصلَح المواضع المعلومة. */
/* حدّ كلاودفلير Pages: ملف واحد أكبر من ٢٥ ميغا يوقف النشر كله — يُكشف قبل الدفع. */
const { checkFileSize } = await import('./check-file-size.mjs');
if (checkFileSize().length) process.exitCode = 1;
const { checkUnitFigures } = await import('./check-unit-figures.mjs');
const unitFig = checkUnitFigures({ quiet: true });
if (unitFig.bad.length) {
  console.error(`\n✗ حارس أشكال اختبارات الوحدة: ${unitFig.bad.length} ورقة · ${unitFig.bad.reduce((a, x) => a + x.seen.length, 0)} موضع — البناء لا يمر:`);
  for (const x of unitFig.bad) console.error(`  ${x.id} · ${x.seen.slice(0, 4).join(' | ')}`);
  process.exitCode = 1;
}
else console.log(`✓ حارس أشكال اختبارات الوحدة: ${unitFig.figScope} اختبار وحدة، كل إشارة شكل معها صورتها.`);
const { checkImageWeight } = await import('./check-image-weight.mjs');
checkImageWeight();
/* حارس إجابات الفروع: نقاط الفروع = درجة المفردة، ولا إجابات على المستوى الأم. */
const { checkPartsAnswers } = await import('./check-parts-answers.mjs');
checkPartsAnswers();
const { checkKeyCoverage } = await import('./check-key-coverage.mjs');
checkKeyCoverage();
/* حارس المفردات بلا درجة: كل مفردة سؤال لها درجة، والكتل المرجعية معروفة. */
/* حارس فهرس الاختيار من متعدد: a من الصفر، ويطابق ما يصرّح به keyNote. */
const { checkMcqIndex } = await import('./check-mcq-index.mjs');
if (checkMcqIndex().some((x) => x.fatal)) process.exitCode = 1;
const { checkNoMarkItems } = await import('./check-no-mark-items.mjs');
{
  const bad = checkNoMarkItems();
  if (bad.length) {
    console.error(`\n✗ ${bad.length} مفردة سؤال بلا درجة (البناء لا يمر): ` + bad.slice(0, 10).map((x) => `${x.id} ق${x.sec}م${x.item}`).join(' · '));
    process.exitCode = 1;
  } else console.log('\n✓ كل مفردة لها درجة أو كتلة مرجعية معروفة.');
}

/* حارس صور الفروع: العارض يرسم f/fc داخل parts، وملفات الصور موجودة. */
const { checkPartFigures } = await import('./check-part-figures.mjs');
checkPartFigures();
/* جرد بيانات الورقة: ترقيم المفردات وعدد صفحات الوزارة (لا يفشل البناء). */
const { checkPaperMeta } = await import('./check-paper-meta.mjs');
checkPaperMeta();
/* حارس عرض الرياضيات: √ و∛ و^ إلى عناصر حقيقية. */
const { checkMathRender } = await import('./check-math-render.mjs');
checkMathRender();
/* حارس تراجع المفتاح: كوميت يقلّل إجابات ورقة معروضة = نسخة قديمة دهست تصحيحًا. */
const { checkKeyRegression } = await import('./check-key-regression.mjs');
checkKeyRegression();
/* حارس إسقاط نقاط مفردة الجدول (subItems داخل فرع kind='table'). */
const { checkTableSubitems } = await import('./check-table-subitems.mjs');
checkTableSubitems();
const { checkDuplicatePapers } = await import('./check-duplicate-papers.mjs');
const dupRes = checkDuplicatePapers({ quiet: true });
if (dupRes.groups) console.log(`تحذير: ${dupRes.groups} مجموعة تكرار محتملة (${dupRes.dup.reduce((a, [, v]) => a + v.length, 0)} ورقة) — node scripts/check-duplicate-papers.mjs`);
console.log('papers-list written:', Object.values(list).reduce((n, m) => n + Object.values(m).reduce((a, o) => a + Object.values(o).reduce((x, y) => x + y.length, 0), 0), 0), 'ids');
console.log('subjects indexed:', Object.keys(out).length, 'papers:', Object.values(out).reduce((n, m) => n + Object.values(m).reduce((a, o) => a + Object.values(o).reduce((x, y) => x + y, 0), 0), 0));

/* كسر الكاش: نختم الفهارس ببصمة محتواها ثم نتحقق أن كل صفحة تطلب النسخة الحالية. */
const { stampAll } = await import('./stamp-indexes.mjs');
stampAll();
const { checkCacheBust } = await import('./check-cache-bust.mjs');
checkCacheBust();
/* طباعة نموذج الإجابة: لا مساحات كتابة فارغة ولا مربّع درجات فارغ على الورق. */
const { checkPrintBlank } = await import('./check-print-blank.mjs');
if (checkPrintBlank().length) process.exitCode = 1;
/* بصمات الأشكال: رابط الشكل يحمل بصمة محتواه، وإلا بقي المصحَّح في كاش المتصفح/PWA. */
const { checkFigVersion } = await import('./check-fig-version.mjs');
if (checkFigVersion().length) process.exitCode = 1;
/* ترقيم البنود الفرعية: أ…غ بلا سقف، ولا أرقام لاتينية في جدول الغلاف. */
const { checkLetters } = await import('./check-letters.mjs');
if (checkLetters().length) process.exitCode = 1;

/* عدد الأوراق المنشورة فعلًا لكل (صف، مادة، فصل) — من القائمة نفسها، لا من ملفات القرص. */
const man = {};
for (const g of Object.keys(list)) {
  for (const sub of Object.keys(list[g])) {
    for (const t of Object.keys(list[g][sub])) {
      const n = list[g][sub][t].length;
      if (!n) continue;
      man[g] = man[g] || {};
      man[g][sub] = man[g][sub] || {};
      man[g][sub][t] = n;
    }
  }
}
fs.writeFileSync('shared/papers-manifest.js', head + 'window.PAPERS_MANIFEST=' + JSON.stringify(man) + ';\n');
{
  let m = 0;
  for (const g of Object.keys(man)) for (const sub of Object.keys(man[g])) for (const t of Object.keys(man[g][sub])) m += man[g][sub][t];
  console.log('papers-manifest written:', m, 'papers (from the list, hidden excluded)');
}
