/* يبني scripts/figure-map.json: خريطة كل شكل في كل ورقة — نوعه وحالته.
   يُشغَّل بعد أي تعديل على الأشكال: node scripts/build-figure-map.mjs
   الأنواع: image (صورة حقيقية) · chart (رسم بياني/جدول/محاور) · equation (صيغة رياضية)
            · picture-svg (رسم SVG بديل عن صورة حقيقية — يجب استبداله) */
import fs from 'node:fs';
import path from 'node:path';

const PAPERS = 'shared/papers';
const OUT = 'scripts/figure-map.json';
const VECTOR = /(chart|graph|bar|axis|axes|plot|table|equation|formula|geom|triangle|angle|circle|line|grid|coord|numberline|number-line|histogram|pie|vec)/i;
const EQUATION = /(equation|formula|eq|math|algebra|frac|root|sqrt)/i;

function kindOf(ref) {
  if (!/\.svg$/i.test(ref)) return 'image';
  const base = path.basename(ref);
  if (EQUATION.test(base)) return 'equation';
  if (VECTOR.test(base)) return 'chart';
  return 'picture-svg';
}

const papers = fs.readdirSync(PAPERS).filter((f) => f.endsWith('.js')).sort();
const map = {};
const totals = { papers: 0, papersWithFigures: 0, figures: 0, image: 0, chart: 0, equation: 0, 'picture-svg': 0, missing: 0, papersWithMissing: 0, papersNeedingReplacement: 0 };

for (const f of papers) {
  const src = fs.readFileSync(path.join(PAPERS, f), 'utf8');
  const refs = [...new Set(src.match(/shared\/(?:ill|figs)\/[A-Za-z0-9._-]+/g) || [])];
  if (!refs.length) continue;
  let id = (src.match(/"id":\s*"([^"]+)"/) || [])[1] || f.replace(/\.js$/, '');
  let type = (src.match(/"type":\s*"([^"]*)"/) || [])[1] || '';
  const figs = refs.map((r) => ({ ref: r, kind: kindOf(r), state: fs.existsSync(r) ? 'present' : 'missing' }));
  const counts = {};
  for (const x of figs) counts[x.kind] = (counts[x.kind] || 0) + 1;
  const missing = figs.filter((x) => x.state === 'missing').length;
  const need = figs.filter((x) => x.kind === 'picture-svg').length;
  map[id] = { type, figures: figs, counts, missing, needsReplacement: need };
  totals.papersWithFigures++;
  totals.figures += figs.length;
  totals.missing += missing;
  totals['image'] += counts.image || 0;
  totals.chart += counts.chart || 0;
  totals.equation += counts.equation || 0;
  totals['picture-svg'] += counts['picture-svg'] || 0;
  if (missing) totals.papersWithMissing++;
  if (need) totals.papersNeedingReplacement++;
}

fs.writeFileSync(OUT, JSON.stringify({ generated: new Date().toISOString().slice(0, 10), totals, papers: map }, null, 1));
console.log(`figure-map: ${totals.papersWithFigures} ورقة فيها أشكال · ${totals.figures} شكل`);
console.log(`  صور: ${totals.image} · رسوم/جداول: ${totals.chart} · صيغ: ${totals.equation} · SVG بديل صورة: ${totals['picture-svg']}`);
console.log(`  مفقود: ${totals.missing} (في ${totals.papersWithMissing} ورقة) · أوراق تحتاج استبدالًا: ${totals.papersNeedingReplacement}`);
