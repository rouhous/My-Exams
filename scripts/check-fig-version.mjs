/* حارس بصمة الأشكال: shared/fig-versions.js يجب أن يطابق محتوى كل ملف شكل،
   وإلا بقي الشكل المصحَّح عالقًا في كاش المتصفح/PWA لأن رابطه لم يتغيّر.
   يُشغَّل بعد build-fig-versions داخل البناء.
     node scripts/check-fig-version.mjs */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DIRS = ['shared/ill', 'shared/figs'];

export function checkFigVersion() {
  const src = fs.readFileSync('shared/fig-versions.js', 'utf8');
  const win = { FIG_VERS: null };
  // eslint-disable-next-line no-new-func
  new Function('window', src)(win);
  const vers = win.FIG_VERS || {};
  const problems = [];
  let checked = 0;
  for (const dir of DIRS) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (!/\.(png|jpe?g|webp|svg|gif)$/i.test(f)) continue;
      const p = path.posix.join(dir, f);
      const h = crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
      checked++;
      if (!vers[p]) { problems.push('بلا بصمة: ' + p); continue; }
      if (vers[p] !== h) problems.push(`بصمة قديمة: ${p} (المسجَّل ${vers[p]} والمحتوى ${h})`);
    }
  }
  const extra = Object.keys(vers).filter((p) => !fs.existsSync(p));
  for (const p of extra.slice(0, 10)) problems.push('بصمة لملف غير موجود: ' + p);
  if (problems.length) {
    console.error(`\n✗ ${problems.length} خلل في بصمات الأشكال (البناء لا يمر):`);
    for (const p of problems.slice(0, 12)) console.error('  · ' + p);
  } else {
    console.log(`\n✓ بصمات الأشكال مطابقة للمحتوى (${checked} شكلًا).`);
  }
  return problems;
}

if ((process.argv[1] || '').endsWith('check-fig-version.mjs')) {
  if (checkFigVersion().length) process.exitCode = 1;
}
