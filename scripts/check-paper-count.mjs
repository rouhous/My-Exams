/* حارس الاختفاء: عدد ملفات الأوراق في shared/papers/ لا يجوز أن ينقص بين كوميت وآخر.
   الورقة تُخفى بقائمة الإخفاء (scripts/hide-list.json) ولا تُحذف، فالنقص يعني حذفًا
   غير مقصود يُسقط ورقة من الموقع بلا خطأ ظاهر.
     node scripts/check-paper-count.mjs */
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const DIR = 'shared/papers';
const CLEAN = /^g\d{1,2}-[a-z0-9]+(?:-[a-z0-9]+)*\.js$/;

function countNow() {
  return fs.readdirSync(DIR).filter((f) => CLEAN.test(f)).length;
}
function git(cmd) {
  try { return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch (e) { return null; }
}

export function checkPaperCount({ quiet = false } = {}) {
  const now = countNow();
  const hasGit = git('git rev-parse --git-dir') != null;
  let prev = null, deleted = [];
  if (hasGit) {
    /* عدّ غير متداخل: المسار المتداخل shared/papers/shared/papers/... ليس ورقة. */
    const listing = git(`git ls-tree --name-only HEAD~1 -- ${DIR}`);
    if (listing != null) {
      prev = listing.split('\n').filter((p) => CLEAN.test(p.split('/').pop() || '')).length;
      const diff = git(`git diff --diff-filter=D --name-only HEAD~1 HEAD -- ${DIR}`);
      if (diff) deleted = diff.split('\n').filter(Boolean);
    }
  }
  if (!quiet) {
    console.log(`ملفات الأوراق الآن: ${now}` + (prev != null ? ` · في الكوميت السابق: ${prev}` : ' · لا مقارنة (بلا git)'));
  }
  if (prev != null && now < prev) {
    console.error(`\n✗ عدد ملفات الأوراق نقص من ${prev} إلى ${now}. الحذف ممنوع: أخفِ الورقة بقائمة الإخفاء بدل حذف ملفها.`);
    for (const f of deleted) console.error('  محذوف: ' + f);
    process.exitCode = 1;
    return { now, prev, deleted, ok: false };
  }
  return { now, prev, deleted, ok: true };
}

if ((process.argv[1] || '').endsWith('check-paper-count.mjs')) {
  const r = checkPaperCount();
  if (r.ok) console.log('✓ لا حذف: عدد ملفات الأوراق لم ينقص.');
}
