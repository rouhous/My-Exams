/* جرد بيانات الورقة: ترقيم المفردات وعدد الصفحات المطبوع في أصل الوزارة.
   لا يفشل البناء: الأرقام تُطبع ليرى المالك حجم الحالة قبل أي قاعدة إلزامية.
     node scripts/check-paper-meta.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';

export function loadPapers(dir = DIR) {
  const out = [];
  for (const f of fs.readdirSync(dir).filter((x) => /^g\d{1,2}-[a-z0-9]+(?:-[a-z0-9]+)*\.js$/.test(x))) {
    const win = { PAPERS: {} };
    try {
      // eslint-disable-next-line no-new-func
      new Function('window', fs.readFileSync(path.join(dir, f), 'utf8'))(win);
    } catch (e) { continue; }
    const id = f.replace(/\.js$/, '');
    if (win.PAPERS[id]) out.push({ id, P: win.PAPERS[id] });
  }
  return out;
}

export function checkPaperMeta({ quiet = false, dir = DIR } = {}) {
  const papers = loadPapers(dir);
  let listed = null;
  try {
    const src = fs.readFileSync('shared/papers-list.js', 'utf8');
    listed = new Set([...src.matchAll(/"i":"([^"]+)"/g)].map((x) => x[1]));
  } catch (e) { listed = null; }
  const noNum = [];
  const moeNoQP = [];
  for (const { id, P } of papers) {
    let items = 0;
    let missing = 0;
    for (const s of P.sections || []) for (const it of s.items || []) { items++; if (it.paperNumber == null) missing++; }
    if (missing) noNum.push({ id, missing, items, visible: !listed || listed.has(id) });
    const ty = String(P.type || '');
    const qp = P.questionPages != null ? +P.questionPages : (P.coverPages != null ? +P.coverPages : null);
    if (ty === 'moe' && qp == null) moeNoQP.push({ id, pages: +P.pages || 0, items, visible: !listed || listed.has(id) });
  }
  const missingTotal = noNum.reduce((a, x) => a + x.missing, 0);
  const itemsTotal = papers.reduce((a, p) => a + (p.P.sections || []).reduce((b, s) => b + (s.items || []).length, 0), 0);
  if (!quiet) {
    console.log(`جرد الورقة (${papers.length} ورقة، ${itemsTotal} مفردة):`);
    console.log(`  بلا paperNumber: ${missingTotal} مفردة في ${noNum.length} ورقة (منها ${noNum.filter((x) => x.visible).length} معروضة) — المحرّك يرقّم بنفسه، فهذا جرد لا خطأ.`);
    if (moeNoQP.length) {
      console.log(`  أوراق وزارية بلا عدد صفحات الوزارة (questionPages/coverPages): ${moeNoQP.length} ورقة (منها ${moeNoQP.filter((x) => x.visible).length} معروضة). الغلاف يطبع pages التقديري بدل رقم الوزارة.`);
      console.log('    ' + moeNoQP.slice(0, 25).map((x) => `${x.id}(${x.pages})`).join(', '));
    } else console.log('  ✓ كل ورقة وزارية تحمل عدد صفحات الوزارة.');
  }
  return { papers: papers.length, noNum, missingTotal, moeNoQP };
}

if ((process.argv[1] || '').endsWith('check-paper-meta.mjs')) checkPaperMeta();
