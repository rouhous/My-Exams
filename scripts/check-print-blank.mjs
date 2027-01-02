/* حارس طباعة نموذج الإجابة: مساحات كتابة الطالب (.wr) ومربّع ملخص الدرجات الفارغ (.psum:empty)
   كانا يُطبعان في النموذج، فتنفرد آخر مساحة بصفحة بيضاء فيها مستطيل وحده.
   الشرط: قاعدة إخفاء .wr داخل @media print، وقاعدة إخفاء .psum الفارغ. ورقة الطالب لا تُمسّ.
     node scripts/check-print-blank.mjs */
import fs from 'node:fs';
import path from 'node:path';

export function checkPrintBlank() {
  const cssPath = path.resolve('shared/paper.css');
  const css = fs.readFileSync(cssPath, 'utf8');
  const compact = css.replace(/\s+/g, ' ');
  const problems = [];

  /* .wr مخفيّة في طباعة النموذج فقط، وداخل كتلة @media print */
  const printBlocks = compact.split('@media print').slice(1).join('@media print');
  const wrHidden = /body\.pp\.keyon \.wr\s*\{[^}]*display:\s*none/i.test(printBlocks);
  if (!wrHidden) problems.push('قاعدة إخفاء مساحات الكتابة في طباعة النموذج (body.pp.keyon .wr) غير موجودة داخل @media print');

  /* .psum الفارغ لا يُطبع */
  const psumEmpty = /\.psum:empty\s*\{[^}]*display:\s*none/i.test(compact);
  if (!psumEmpty) problems.push('قاعدة إخفاء مربّع ملخص الدرجات الفارغ (.psum:empty) غير موجودة');

  /* ورقة الطالب: لا قاعدة عامة تُخفي .wr خارج نطاق keyon */
  const rules = compact.match(/[^{}]+\{[^}]*\}/g) || [];
  const bare = rules.filter((r) => {
    const sel = r.slice(0, r.indexOf('{'));
    const body = r.slice(r.indexOf('{') + 1);
    const hasWr = /(^|[\s,>+~])\.wr(\s|,|$|\{)/.test(sel.trim() + ' ');
    return hasWr && /display:\s*none/i.test(body) && !/keyon/.test(sel);
  });
  if (bare.length) problems.push('قاعدة عامة تُخفي .wr (ورقة الطالب تتأثر): ' + bare[0].slice(0, 60));

  if (problems.length) {
    console.error(`\n✗ ${problems.length} خلل في طباعة النموذج:`);
    for (const p of problems) console.error('  · ' + p);
  } else {
    console.log('\n✓ طباعة النموذج: مساحات الكتابة والمربّع الفارغ مخفيّان، وورقة الطالب كما هي.');
  }
  return problems;
}

if ((process.argv[1] || '').endsWith('check-print-blank.mjs')) {
  if (checkPrintBlank().length) process.exitCode = 1;
}
