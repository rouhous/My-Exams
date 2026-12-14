#!/usr/bin/env node
/* فحص أوراق المشروع: يفشل بصوت عالٍ بدل أن يمرّ خطأ صامت.
   قاعدة المحرّك: درجة المفردة = مجموع درجات فروعها إن كانت لها فروع،
   وإلا حقل m، وإن غاب الحقلان تُحسب المفردة درجة واحدة — وهذا هو الخطأ الذي نرفضه.
   الاستخدام: node scripts/check-papers.js [معرّف ورقة ...] */
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'shared', 'papers');
const only = process.argv.slice(2);
const files = fs.readdirSync(dir).filter(f => f.endsWith('.js') && (!only.length || only.some(o => f === o + '.js')));
global.window = { PAPERS: {} };
let failures = 0, checked = 0;
function marks(it) { const ps = it.subItems || it.parts; return ps ? ps.reduce((a, p) => a + (p.m || 0), 0) : (it.m || 1); }
for (const f of files) {
  try { eval(fs.readFileSync(path.join(dir, f), 'utf8')); }
  catch (e) { console.log('FAIL ' + f + ': لا يمكن قراءة الملف — ' + e.message); failures++; continue; }
}
for (const [id, p] of Object.entries(window.PAPERS)) {
  if (only.length && !only.includes(id)) continue;
  checked++;
  let total = 0; const problems = [];
  (p.sections || []).forEach((s, si) => {
    (s.items || []).forEach((it, ii) => {
      const ps = it.subItems || it.parts;
      if (!ps && typeof it.m !== 'number') {
        problems.push('المفردة ' + (ii + 1) + ' في القسم ' + (si + 1) + ' بلا درجة ولا فروع (تُحسب درجة واحدة صامتة): ' + String(it.q || '').slice(0, 60));
      }
      if (!ps && it.points && it.points.reduce((a, x) => a + (x.m || 0), 0) !== it.m) {
        problems.push('نموذج الإجابة في المفردة ' + (ii + 1) + ' بالقسم ' + (si + 1) + ' يجمع ' + it.points.reduce((a, x) => a + (x.m || 0), 0) + ' والدرجة ' + it.m);
      }
      total += marks(it);
    });
  });
  if (typeof p.totalMarks === 'number' && total !== p.totalMarks) problems.push('مجموع الأقسام ' + total + ' والدرجة المعلنة ' + p.totalMarks);
  if (problems.length) { failures++; console.log('FAIL ' + id); problems.forEach(x => console.log('   - ' + x)); }
  else console.log('ok   ' + id + ' = ' + total);
}
console.log('\nفُحصت ' + checked + ' ورقة، فشلت ' + failures + '.');
process.exit(failures ? 1 : 0);
