/* حارس عرض الرياضيات: العارض يحوّل √ و∛ و^ إلى عناصر حقيقية (جذر بخط علوي، رقم جذر، أس مرتفع)
   في نصوص المفردات والخيارات ونموذج الإجابة. يفشل البناء إذا اختفت المعالجة من العارض،
   ويطبع جردًا بالأوراق التي تحمل √ أو ∛ أو ^ لمراجعة العين.
     node scripts/check-math-render.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
const ENGINE = 'shared/paper.js';

export function checkMathRender({ quiet = false, dir = DIR } = {}) {
  const engine = fs.readFileSync(ENGINE, 'utf8');
  const bad = [];
  const wired = (engine.match(/mathText\(/g) || []).length;
  if (!/function mathText/.test(engine)) bad.push(`${ENGINE}: دالة mathText مفقودة`);
  if (wired < 3) bad.push(`${ENGINE}: mathText غير موصولة بـ richText و under (نداءات ${wired})`);
  if (!/\.rad\b/.test(fs.readFileSync('shared/paper.css', 'utf8'))) bad.push('shared/paper.css: تنسيق .rad مفقود');

  const papers = [];
  let itemsWithMath = 0;
  const txt = (it) => {
    const lines = Array.isArray(it.lines) ? it.lines.flat().filter((x) => typeof x === 'string') : [];
    const opts = Array.isArray(it.o) ? it.o.filter((x) => typeof x === 'string') : [];
    const pts = Array.isArray(it.points) ? it.points.map((p) => p && p.t).filter((x) => typeof x === 'string') : [];
    return [it.q, it.t, it.fc, ...lines, ...opts, ...pts].filter((x) => typeof x === 'string').join(' ');
  };
  for (const f of fs.readdirSync(dir).filter((x) => /^g\d{1,2}-[a-z0-9]+(?:-[a-z0-9]+)*\.js$/.test(x))) {
    const win = { PAPERS: {} };
    try {
      // eslint-disable-next-line no-new-func
      new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(win);
    } catch (e) { continue; }
    const id = f.replace(/\.js$/, '');
    const P = win.PAPERS[id];
    if (!P) continue;
    let hits = 0;
    const walk = (it) => {
      if (!it) return;
      if (/[√∛^]/.test(txt(it))) hits++;
      (it.parts || []).forEach(walk);
      (it.subItems || []).forEach(walk);
    };
    for (const s of P.sections || []) for (const it of s.items || []) walk(it);
    if (hits) { papers.push({ id, hits }); itemsWithMath += hits; }
  }
  if (!quiet) {
    console.log(`جرد الرياضيات: ${itemsWithMath} مفردة فيها √ أو ∛ أو ^ في ${papers.length} ورقة.`);
    if (papers.length) console.log('  ' + papers.sort((a, b) => b.hits - a.hits).slice(0, 12).map((p) => `${p.id}(${p.hits})`).join(', '));
    if (bad.length) {
      console.error(`\n✗ عرض الرياضيات: ${bad.length} مشكلة، البناء لا يمر:`);
      for (const b of bad) console.error('  ' + b);
    } else console.log('✓ العارض يحوّل الجذر والأس في النصوص والخيارات ونموذج الإجابة.');
  }
  if (bad.length) process.exitCode = 1;
  return { papers, itemsWithMath, bad };
}

if ((process.argv[1] || '').endsWith('check-math-render.mjs')) checkMathRender();
