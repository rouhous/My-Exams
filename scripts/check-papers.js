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
/* ١) مفتاح مكرر في ملف الورقة: مفتاحان بالاسم نفسه (مقتبسًا أو مجردًا) داخل الكائن نفسه.
   الثاني يفوز صامتًا على الأول، وقد أخفى تصحيحًا كاملًا لعدد الصفحات مرة. */
function duplicateKeys(src) {
  const stack = [new Set()];
  let i = 0, out = [];
  const keyRe = /^(?:\s*)(?:"([^"\\]{1,40})"|([A-Za-z_$][\w$]{0,39}))\s*:/;
  let expectKey = false;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '{') { stack.push(new Set()); expectKey = true; i++; continue; }
    if (ch === '}') { if (stack.length > 1) stack.pop(); expectKey = false; i++; continue; }
    if (ch === ',') { expectKey = true; i++; continue; }
    if (ch === '"' || ch === "'") {           /* تجاوز نص */
      const q = ch; i++;
      while (i < src.length && src[i] !== q) { if (src[i] === '\\') i++; i++; }
      i++; expectKey = false; continue;
    }
    if (expectKey) {
      const m = keyRe.exec(src.slice(i, i + 80));
      if (m) {
        const key = (m[1] || m[2]).trim();
        const set = stack[stack.length - 1];
        if (set.has(key)) out.push(key);
        set.add(key);
        i += m[0].length;
        expectKey = false;
        continue;
      }
      if (!/\s/.test(ch)) expectKey = false;
    }
    i++;
  }
  return out;
}

/* ٢) عدد صفحات الأسئلة مقابل ما يطبعه غلاف الوزارة نفسه (scripts/cover-pages.json).
   لا يُفحص إلا ما له دليل من الغلاف؛ وما لا دليل له يُترك للتدقيق اليدوي. */
let coverPages = {};
try { coverPages = require('./cover-pages.json'); } catch (e) { coverPages = {}; }

let failures = 0, checked = 0;
function marks(it) { const ps = it.subItems || it.parts; return ps ? ps.reduce((a, p) => a + (p.m || 0), 0) : (it.m || 1); }
for (const f of files) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  const dups = duplicateKeys(src);
  if (dups.length) {
    console.log('FAIL ' + f + ': مفتاح مكرر في الكائن نفسه — ' + Array.from(new Set(dups)).join(', ') + ' (الثاني يفوز صامتًا)');
    failures++;
  }
  try { eval(src); }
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
      if (!ps && it.points) {
        const sum = it.points.reduce((a, x) => a + (x.m || 0), 0);
        if (it.cap != null) {
          if (typeof it.cap !== 'number' || it.cap > it.m) problems.push('سقف المفردة ' + (ii + 1) + ' بالقسم ' + (si + 1) + ' = ' + it.cap + ' أكبر من درجتها ' + it.m);
          if (sum < it.m) problems.push('نموذج الإجابة في المفردة ' + (ii + 1) + ' بالقسم ' + (si + 1) + ' يجمع ' + sum + ' والدرجة ' + it.m + ' (سقف ' + it.cap + ')');
        } else if (sum !== it.m) {
          problems.push('نموذج الإجابة في المفردة ' + (ii + 1) + ' بالقسم ' + (si + 1) + ' يجمع ' + sum + ' والدرجة ' + it.m);
        }
      }
      total += marks(it);
    });
  });
  if (typeof p.totalMarks === 'number' && total !== p.totalMarks) problems.push('مجموع الأقسام ' + total + ' والدرجة المعلنة ' + p.totalMarks);
  if (coverPages[id] != null) {
    const want = coverPages[id] + 1;
    if (p.pages == null) problems.push('الغلاف يطبع ' + coverPages[id] + ' صفحة أسئلة، والورقة بلا حقل pages (المتوقع ' + want + ')');
    else if (p.pages !== want) problems.push('حقل pages = ' + p.pages + '، وغلاف الوزارة يطبع ' + coverPages[id] + ' صفحة أسئلة (المتوقع ' + want + ')');
  }
  if (problems.length) { failures++; console.log('FAIL ' + id); problems.forEach(x => console.log('   - ' + x)); }
  else console.log('ok   ' + id + ' = ' + total);
}
console.log('\nفُحصت ' + checked + ' ورقة، فشلت ' + failures + '.');
process.exit(failures ? 1 : 0);
