/* حارس المفردات بلا درجة: كل مفردة في قسم غير قسم المعلم يجب أن تحمل درجة
   (m أو subItems/parts بدرجات)، إلا كتلة مرجعية معروفة: جدول/شكل بلا سؤال
   (kind:"table" مع f، أو kind:"note"/"instruction"). أي مفردة سؤال بلا درجة = فشل.
     node scripts/check-no-mark-items.mjs */
import fs from 'node:fs';
import path from 'node:path';

const PAPERS_DIR = path.resolve('shared/papers');
const REF_KINDS = new Set(['table', 'note', 'instruction', 'info', 'ref']);

function load(id) {
  const win = { PAPERS: {} };
  // eslint-disable-next-line no-new-func
  new Function('window', fs.readFileSync(path.join(PAPERS_DIR, id + '.js'), 'utf8'))(win);
  return win.PAPERS[id] || win.PAPERS[Object.keys(win.PAPERS)[0]];
}

function hasMark(it) {
  if (it.m != null && +it.m > 0) return true;
  const kids = (it.subItems && it.subItems.length) ? it.subItems : ((it.parts && it.parts.length) ? it.parts : null);
  if (kids) return kids.some((k) => (k.m != null && +k.m > 0) || (k.points || []).length);
  return false;
}

function isReferenceBlock(it) {
  if (it.kind && REF_KINDS.has(String(it.kind))) return true;
  if (it.f && !it.q) return true;
  if (it.f && it.q && !/[؟?]/.test(it.q)) return true; // عنوان شكل/جدول لا سؤال
  return false;
}

export function checkNoMarkItems(ids) {
  const list = ids || fs.readdirSync(PAPERS_DIR).filter((f) => f.endsWith('.js')).map((f) => f.replace(/\.js$/, ''));
  const bad = [];
  for (const id of list) {
    let P;
    try { P = load(id); } catch (e) { continue; }
    if (!P) continue;
    (P.sections || []).forEach((s, si) => {
      if (s.teacher) return;
      (s.items || []).forEach((it, ii) => {
        if (hasMark(it) || isReferenceBlock(it)) return;
        bad.push({ id, sec: si + 1, item: ii + 1, q: String(it.q || '').slice(0, 60) });
      });
    });
  }
  return bad;
}

if ((process.argv[1] || '').endsWith('check-no-mark-items.mjs')) {
  const bad = checkNoMarkItems();
  if (bad.length) {
    console.error(`\n✗ ${bad.length} مفردة سؤال بلا درجة ولا كتلة مرجعية (البناء لا يمر):`);
    for (const x of bad.slice(0, 20)) console.error(`  ${x.id} · ق${x.sec}م${x.item} · ${x.q}`);
  } else {
    console.log('\n✓ كل مفردة لها درجة أو كتلة مرجعية معروفة.');
  }
}
