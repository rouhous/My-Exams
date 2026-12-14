/* حارس فقدان الأوراق الصامت.
   يقارن ملفات shared/papers/ (ما هو موجود فعلًا) بما في shared/papers-list.js (ما يراه الموقع).
   ملف ورقة موجود على القرص بلا مدخل في القائمة يعني ورقة لا يستطيع الطالب الوصول إليها،
   وهذا ما حدث حين كتب وكيلٌ قائمةً مولَّدة من حالة أقدم فمسحت أوراقًا أخرى.
   يُشغَّل تلقائيًا في نهاية scripts/build-papers-manifest.mjs، ويمكن تشغيله وحده:
     node scripts/check-papers-index.mjs */
import fs from 'node:fs';
import { readPapers, exclusionReason } from './build-site-tree.mjs';

const LIST = 'shared/papers-list.js';

function idsFromList() {
  const src = fs.readFileSync(LIST, 'utf8');
  const at = src.indexOf('window.PAPERS_LIST=');
  if (at < 0) throw new Error(`${LIST}: window.PAPERS_LIST غير موجود`);
  const body = src.slice(at + 'window.PAPERS_LIST='.length).replace(/;\s*$/, '');
  const list = JSON.parse(body);
  const ids = new Set();
  for (const g of Object.keys(list)) {
    for (const s of Object.keys(list[g] || {})) {
      for (const t of Object.keys(list[g][s] || {})) {
        for (const p of list[g][s][t] || []) if (p && p.i) ids.add(p.i);
      }
    }
  }
  return ids;
}

export function checkPapersIndex({ quiet = false } = {}) {
  const papers = readPapers();
  const listed = idsFromList();
  const onDisk = new Set(papers.map((p) => p.id));
  const missing = papers.filter((p) => !listed.has(p.id) && !exclusionReason(p)).map((p) => p.id).sort();
  const dangling = [...listed].filter((id) => !onDisk.has(id)).sort();
  const excluded = papers.filter((p) => exclusionReason(p) && !listed.has(p.id)).map((p) => p.id).sort();
  /* coverPages حقل اختياري: عدد صفحات الأسئلة كما يطبعه غلاف الوزارة. إن وُجد فيجب أن يكون عددًا صحيحًا موجبًا. */
  const badCover = papers.filter((p) => p.coverPages != null && !(Number.isInteger(+p.coverPages) && +p.coverPages > 0)).map((p) => p.id).sort();
  if (!quiet) {
    console.log(`ملفات الأوراق: ${papers.length} · مداخل القائمة: ${listed.size} · مستبعدة بقاعدة: ${excluded.length}`);
    if (excluded.length) console.log('  مستبعدة عمدًا: ' + excluded.join(', '));
  }
  if (missing.length) {
    console.error(`\n✗ ${missing.length} ورقة موجودة في shared/papers/ وليست في ${LIST}:`);
    for (const id of missing) console.error('  - ' + id);
    console.error('\nأعد توليد القائمة: node scripts/build-papers-manifest.mjs');
  }
  if (dangling.length) {
    console.error(`\n✗ ${dangling.length} مدخل في ${LIST} بلا ملف ورقة:`);
    for (const id of dangling) console.error('  - ' + id);
  }
  if (badCover.length) {
    console.error(`\n✗ ${badCover.length} ورقة فيها coverPages غير صالح (يجب عدد صحيح موجب):`);
    for (const id of badCover) console.error('  - ' + id);
  }
  if (missing.length || dangling.length || badCover.length) process.exitCode = 1;
  return { files: papers.length, listed: listed.size, missing, dangling, excluded };
}

if ((process.argv[1] || '').endsWith('check-papers-index.mjs')) {
  const r = checkPapersIndex();
  if (!process.exitCode) console.log('✓ كل ملف ورقة له مدخل في القائمة، وكل مدخل له ملف.');
}
