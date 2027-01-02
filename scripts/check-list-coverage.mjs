/* حارس التغطية: كل ملف ورقة في shared/papers/ يجب أن يكون له معرّف في papers-list،
   إلا ما أخفاه الأستاذ في scripts/hide-list.json. ورقة على القرص بلا مدخل تعني ورقة
   لا يصلها الطالب ولا تظهر في أي قائمة — العيب غالبًا نسيان تشغيل المولّد.
     node scripts/check-list-coverage.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { paperType, paperYear, exclusionReason } from './build-site-tree.mjs';

const DIR = 'shared/papers';
const CLEAN = /^g\d{1,2}-[a-z0-9]+(?:-[a-z0-9]+)*\.js$/;

function listIds() {
  const src = fs.readFileSync('shared/papers-list.js', 'utf8');
  const win = { PAPERS_LIST: null };
  // eslint-disable-next-line no-new-func
  new Function('window', src)(win);
  const ids = new Set();
  const walk = (o) => {
    if (Array.isArray(o)) { for (const x of o) { if (x && typeof x === 'object' && typeof x.i === 'string') ids.add(x.i); else walk(x); } }
    else if (o && typeof o === 'object') { for (const k of Object.keys(o)) walk(o[k]); }
  };
  walk(win.PAPERS_LIST);
  return ids;
}

function hiddenIds() {
  try {
    const d = JSON.parse(fs.readFileSync('scripts/hide-list.json', 'utf8'));
    const arr = d.hidden || d['.hidden'] || [];
    return new Set(arr.map((x) => (typeof x === 'string' ? x : x.id)).filter(Boolean));
  } catch (e) { return new Set(); }
}

export function checkListCoverage({ quiet = false } = {}) {
  const ids = listIds();
  const hidden = hiddenIds();
  const disk = fs.readdirSync(DIR).filter((f) => CLEAN.test(f)).map((f) => f.replace(/\.js$/, ''));
  const missing = disk.filter((id) => {
    if (ids.has(id) || hidden.has(id)) return false;
    /* الاستبعاد المقصود (خارج الشجرة/بلا صف) ليس نسيانًا للمولّد */
    const s = fs.readFileSync(path.join(DIR, id + '.js'), 'utf8');
    const g = (s.match(/"?\bgrade"?\s*:\s*(\d+)/) || [])[1];
    const sub = (s.match(/"?\bsubject"?\s*:\s*["']([^"']+)["']/) || [])[1];
    const t = (s.match(/"?\bterm"?\s*:\s*(\d+)/) || [])[1];
    if (!g || !sub || !t) return true; /* بلا صف: المولّد يتخطاها أيضًا */
    if (exclusionReason({ id, g: Number(g), s: sub, t: Number(t), type: paperType(id, s), year: paperYear(id, s) })) return false;
    return true;
  });
  if (!quiet) {
    if (missing.length) {
      console.error(`\n✗ ${missing.length} ورقة على القرص بلا مدخل في papers-list (البناء لا يمر):`);
      for (const id of missing.slice(0, 15)) console.error('  · ' + id);
      console.error('  الحل: شغّل المولّد — node scripts/build-papers-manifest.mjs — ثم ادفع الملفين المولَّدين.');
    } else {
      console.log(`✓ تغطية القائمة: كل الأوراق على القرص لها مدخل (مخفيّة: ${hidden.size}).`);
    }
  }
  return missing;
}

if ((process.argv[1] || '').endsWith('check-list-coverage.mjs')) {
  if (checkListCoverage().length) process.exitCode = 1;
}
