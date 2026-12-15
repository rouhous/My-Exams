/* حارس الأشكال: يطبع لكل ورقة أشكالها ونوعها وحالتها، ويفشل إن كان ملف شكل مفقودًا.
   الاستبدال (picture-svg) تحذير لا فشل حتى تُنجز الدفعات. */
import fs from 'node:fs';
const M = JSON.parse(fs.readFileSync('scripts/figure-map.json', 'utf8'));
const verbose = process.argv.includes('--all');
let bad = 0, need = 0, shown = 0;
for (const [id, p] of Object.entries(M.papers)) {
  if (!p.missing && !p.needsReplacement && !verbose) continue;
  bad += p.missing; need += p.needsReplacement;
  if (shown++ < 40 || verbose) {
    const k = Object.entries(p.counts).map(([a, b]) => `${a}:${b}`).join(' ');
    console.log(`${p.missing ? '✗' : '•'} ${id} [${p.type}] ${k}${p.missing ? ` — مفقود ${p.missing}` : ''}`);
  }
}
console.log(`\nالأشكال المفقودة: ${bad} · أشكال SVG بديل صورة: ${need} · أوراق تحتاج استبدالًا: ${M.totals.papersNeedingReplacement}`);
process.exit(bad ? 1 : 0);
