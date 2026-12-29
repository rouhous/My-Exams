/* حارس أسماء ملفات الأوراق: ملف في shared/papers/ لا يطابق نمط معرّف الورقة
   (حروف لاتينية صغيرة وأرقام وشُرَط فقط، وينتهي بـ .js) لا يُحمَّل أبدًا،
   والورقة تصبح 404 بلا أي خطأ. يطبع كل اسم مخالف ويفشل البناء.
     node scripts/check-paper-files.mjs */
import fs from 'node:fs';

const DIR = 'shared/papers';
const ID = /^g\d{1,2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function checkPaperFiles({ quiet = false, dir = DIR } = {}) {
  const files = fs.readdirSync(dir);
  const bad = [];
  for (const f of files) {
    const stem = f.replace(/\.js$/, '');
    const isJs = f.endsWith('.js');
    /* الأشكال والملاحظات في المجلد ليست أوراقًا: لا تُحسب مخالفة. */
    if (!isJs) continue;
    /* ملفات مولَّدة تعيش في المجلد وليست أوراقًا (فهرس القائمة والبيان) */
    if (/^(papers-list|papers-manifest)\.js$/.test(f) || /-(list|manifest)\.js$/.test(f)) continue;
    if (/^\d+-/.test(stem)) { bad.push({ file: f, why: 'بادئة رقم (رفع من واجهة GitHub)' }); continue; }
    if (/\s/.test(stem)) { bad.push({ file: f, why: 'مسافة في الاسم' }); continue; }
    if (/[()（）]/.test(stem)) { bad.push({ file: f, why: 'أقواس في الاسم' }); continue; }
    if (/[^a-z0-9.-]/.test(stem)) { bad.push({ file: f, why: 'حروف غير مسموحة (كبيرة أو غير لاتينية)' }); continue; }
    if (!ID.test(stem)) { bad.push({ file: f, why: 'لا يطابق نمط معرّف الورقة g<صف>-<مادة>-…' }); continue; }
  }
  if (!quiet) {
    console.log(`فُحص ${files.length} ملفًا في ${DIR}.`);
    if (!bad.length) console.log('✓ كل أسماء الملفات نظيفة وتطابق نمط المعرّف.');
    else {
      console.error(`\n✗ ${bad.length} ملفًا لا يطابق نمط معرّف الورقة (لا يُحمَّل، وورقته 404):`);
      for (const b of bad) console.error(`  ${b.file} — ${b.why}`);
    }
  }
  if (bad.length) process.exitCode = 1;
  return { files: files.length, bad };
}

if ((process.argv[1] || '').endsWith('check-paper-files.mjs')) checkPaperFiles();
