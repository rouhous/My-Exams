/* حارس صور الفروع: العارض يرسم صورة البند (f/fc) داخل parts مثل subItems.
   يفشل البناء إذا: (١) بند فيه صورة وملفها غير موجود، (٢) عاد العارض يتجاهل صورة البند
   (أي اختفى نداء figHtml من مسار parts). ويطبع تحذيرًا للبنود التي تحمل خيارات أو جدولًا
   لأن مسار parts يرسم لها منطقة كتابة فقط.
     node scripts/check-part-figures.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
const ENGINE = 'shared/paper.js';

export function loadPapers(dir = DIR) {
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
}

const figPath = (p) => String(p == null ? '' : p).replace(/^\/?(?:shared\/)?(ill\/)/, 'shared/$1');

export function checkPartFigures({ quiet = false, dir = DIR } = {}) {
  const papers = loadPapers(dir);
  const missingFile = [];
  const withFig = [];
  const withOpts = [];
  const withRows = [];
  const badOpts = [];
  const badOptFig = [];
  let optFigCount = 0;
  for (const { id, P } of papers) {
    let n = 0;
    for (const s of P.sections || []) {
      for (const it of s.items || []) {
        n++;
        const num = it.paperNumber != null ? it.paperNumber : n;
        const optFigs = (Array.isArray(it.o) ? it.o : []).filter((o) => o && typeof o === 'object' && o.f);
        for (const o of optFigs) {
          optFigCount++;
          if (!fs.existsSync(figPath(o.f))) badOptFig.push(`${id}#${num} → ${o.f}`);
        }
        (it.parts || []).forEach((p, i) => {
          if (p.f) {
            withFig.push(`${id}#${num}.${i + 1}`);
            if (!fs.existsSync(figPath(p.f))) missingFile.push(`${id}#${num}.${i + 1} → ${p.f}`);
          }
          if (Array.isArray(p.o) && p.o.length) {
            withOpts.push(`${id}#${num}.${i + 1}`);
            /* بند بخيارات بلا إجابة صحيحة صالحة = لا يمكن تصحيحه. */
            const ai = p.a;
            if (!(Number.isInteger(ai) && ai >= 0 && ai < p.o.length)) badOpts.push(`${id}#${num}.${i + 1} (a=${ai})`);
          }
          if (Array.isArray(p.rows) && p.rows.length) withRows.push(`${id}#${num}.${i + 1}`);
        });
      }
    }
  }
  /* العارض: مسارا subItems و parts يجب أن يرسم كل منهما صورة البند. */
  const engine = fs.readFileSync(ENGINE, 'utf8');
  /* مساران قديمان (subItems و parts) أو مسار واحد متكرّر (renderPartNode) يخدم كل الأعماق. */
  const recursive = /function renderPartNode\s*\(/.test(engine);
  const recDrawsFig = /function renderPartNode[\s\S]{0,3000}figs\[cp\.f\] === undefined/.test(engine);
  const recDrawsOpts = /function renderPartNode[\s\S]{0,3000}mcqHtml\(cp, /.test(engine);
  const draws = Math.max((engine.match(/figs\[p\.f\] === undefined/g) || []).length, recDrawsFig ? 2 : 0);
  const drawsOpts = Math.max((engine.match(/mcqHtml\(p, /g) || []).length, recDrawsOpts ? 2 : 0);
  /* جدول المفردة: مسار table ومسار mcq كلاهما يرسمه. */
  const drawsTables = (engine.match(/tableHtml\(it, /g) || []).length;
  const drawsOptFigs = (engine.match(/class="optimg"/g) || []).length;
  const engineOk = draws >= 2 && drawsOpts >= 2 && drawsTables >= 2 && drawsOptFigs >= 1;
  const bad = [];
  if (!engineOk) bad.push(`${ENGINE}: مسار ناقص (figHtml ${draws}، mcqHtml ${drawsOpts}، tableHtml-it ${drawsTables}، صورة البديل ${drawsOptFigs}؛ المطلوب ٢ و٢ و٢ و١${recursive ? ' — والعارض المتكرّر renderPartNode موجود' : ''})`);
  if (!/\.optimg\b/.test(fs.readFileSync('shared/paper.css', 'utf8'))) bad.push('shared/paper.css: تنسيق .optimg مفقود');
  for (const b of badOpts) bad.push(`بند بخيارات وإجابة صحيحة غير صالحة: ${b}`);
  for (const b of badOptFig) bad.push(`ملف صورة بديل غير موجود: ${b}`);
  for (const m of missingFile) bad.push(`ملف صورة البند غير موجود: ${m}`);
  if (!quiet) {
    console.log(`فُحصت ${papers.length} ورقة.`);
    if (withFig.length) console.log(`بنود فيها صورة: ${withFig.length} — ${withFig.slice(0, 10).join(', ')}`);
    else console.log('لا بند فيه صورة الآن (كل صور البنود محوَّلة إلى subItems).');
    if (withOpts.length) console.log(`تنبيه: ${withOpts.length} بند فيه خيارات (o) — تُرسم اختيارًا من متعدد كما subItems، وتحتاج rec.choices مهيَّأة في مسار parts: ${withOpts.slice(0, 8).join(', ')}`);
    if (optFigCount) console.log(`بدائل بصورة: ${optFigCount} — ملفاتها موجودة وتُرسم فوق النص.`);
    if (withRows.length) console.log(`تحذير: ${withRows.length} بند فيه جدول (rows) — مسار parts لا يرسمه: ${withRows.slice(0, 8).join(', ')}`);
    if (bad.length) {
      console.error(`\n✗ رسم الفروع: ${bad.length} مشكلة، البناء لا يمر:`);
      for (const b of bad) console.error('  ' + b);
    } else console.log('✓ العارض يرسم صورة كل بند وخياراته، وكل ملفات صور البنود موجودة.');
  }
  if (bad.length) process.exitCode = 1;
  return { papers: papers.length, withFig, withOpts, withRows, badOpts, bad };
}

if ((process.argv[1] || '').endsWith('check-part-figures.mjs')) checkPartFigures();
