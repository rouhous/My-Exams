/* حارس ترقيم البنود الفرعية: LETTERS في shared/paper.js يجب أن يمتد بلا سقف عملي،
   وإلا صار البند السادس «6» بالأرقام اللاتينية في جدول درجات الغلاف (عيب ظهر في ورقة اجتماعيات ١٢).
     node scripts/check-letters.mjs */
import fs from 'node:fs';

export function checkLetters() {
  const src = fs.readFileSync('shared/paper.js', 'utf8');
  const m = src.match(/var LETTERS\s*=\s*\[([^\]]*)\]/);
  const problems = [];
  if (!m) {
    problems.push('لم أجد تعريف LETTERS في shared/paper.js');
    return problems;
  }
  const letters = m[1].split(',').map((x) => x.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
  if (letters.length < 28) problems.push(`LETTERS فيه ${letters.length} حرفًا فقط — يحتاج ٢٨ على الأقل (أ…غ) لتغطية البنود الفرعية`);
  if (new Set(letters).size !== letters.length) problems.push('LETTERS فيه تكرار');
  const bad = letters.filter((l) => !/^[\u0621-\u064A\u0640]{1,3}$/.test(l));
  if (bad.length) problems.push('LETTERS فيه رموز غير عربية: ' + bad.join(' '));
  /* لا يجوز أن يُرقَّم بند فرعي برقم لاتيني: نتحقق أن السقوط الرقمي لا يبدأ قبل ٢٨ */
  if (!/return LETTERS\[i\] \|\| String\(i \+ 1\)/.test(src)) {
    problems.push('تغيّر مسار letterAt: راجع أن السقوط إلى الأرقام لا يحدث داخل نطاق البنود الفرعية');
  }
  if (problems.length) {
    console.error(`\n✗ ${problems.length} خلل في ترقيم البنود الفرعية (البناء لا يمر):`);
    for (const p of problems) console.error('  · ' + p);
  } else {
    console.log(`\n✓ ترقيم البنود الفرعية: ${letters.length} حرفًا عربيًا بلا سقف عملي.`);
  }
  return problems;
}

if ((process.argv[1] || '').endsWith('check-letters.mjs')) {
  if (checkLetters().length) process.exitCode = 1;
}
