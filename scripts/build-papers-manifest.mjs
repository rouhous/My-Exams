/* يبني shared/papers-manifest.js: عدد الأوراق المنشورة فعليًا لكل (صف، مادة، فصل) من ملفات shared/papers/.
   يُشغَّل بعد إضافة أي ورقة: node scripts/build-papers-manifest.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { paperType } from './build-site-tree.mjs';


/* A readable name for a paper, from its id, because the paper's own title is the first
   section heading and several papers share it (six cards all reading "LISTENING 1"). */
function arDigits(x) { return String(x).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]); }
function paperLabel(id, src) {
  const AR = { a: 'أ', b: 'ب', c: 'ج', d: 'د', e: 'هـ', f: 'و', g: 'ز' };
  const own = (src.match(/"?\bpaperLabel"?\s*:\s*"([^"]+)"/) || [])[1];
  if (own) return own.replace(/\s+/g, ' ').trim();
  const ROUNDS = { '': 'الدور الأول', m: 'الفترة الصباحية', e: 'الفترة المسائية', r1: 'الدور الأول', r2: 'الدور الثاني',
    r1m: 'الدور الأول · مسائية', r2m: 'الدور الثاني · مسائية', r1b: 'الدور الأول (ب)', r2b: 'الدور الثاني (ب)',
    r2c: 'الدور الثاني (ج)', eve: 'الفترة المسائية', dh: 'الفترة الصباحية', sh1: 'الدور الأول' };
  let m = id.match(/-(\d{2})(\d{2})-?s(\d)(.*)$/);
  if (m && /^2\d$/.test(m[1]) && /^2\d$/.test(m[2])) {
    const yr = '\u2066٢٠' + arDigits(m[1]) + '/٢٠' + arDigits(m[2]) + '\u2069';
    const tail = (m[4] || '').replace(/^-/, '');
    const tagM = id.match(/-(?:moe|isi)-([a-z]{2})-(\d{2})(\d{2})-/);
    const tag = tagM ? ' (' + tagM[1].toUpperCase() + ')' : '';
    if (/-trial-/.test(id)) return 'اختبار تجريبي ' + yr + (ROUNDS[tail] ? ' · ' + ROUNDS[tail] : '');
    if (ROUNDS[tail]) return 'وزاري ' + yr + tag + ' · ' + ROUNDS[tail];
    const a = tail.match(/^a(?:-r(\d))?$/);
    if (a) return 'وزاري ' + yr + tag + ' · ' + (a[1] ? (a[1] === '1' ? 'الدور الأول' : 'الدور الثاني') : 'نسخة أ');
    return 'وزاري ' + yr + tag + (tail ? ' · ' + tail : '');
  }
  m = id.match(/-trial-([a-z])(?:-|$)/) || id.match(/-trial(\d)(?:-|$)/);
  if (m) return 'اختبار تجريبي ' + (AR[m[1]] || arDigits(m[1]));
  m = id.match(/-u(\d+)-s(\d)$/);
  if (m) return 'الوحدة ' + arDigits(m[1]) + ' · اختبار قصير';
  let t = (src.match(/"?\btitle"?\s*:\s*"([^"]+)"/) || [])[1] || '';
  t = t.replace(/\s+/g, ' ').trim().slice(0, 70);
  return t || id;
}
const dir = 'shared/papers';
const out = {};
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
for (const f of files) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  /* bare keys ("grade: 12") and quoted keys ("grade": 12) both occur in shared/papers/. */
  const g = (s.match(/"?\bgrade"?\s*:\s*(\d+)/) || [])[1];
  const sub = (s.match(/"?\bsubject"?\s*:\s*["']([^"']+)["']/) || [])[1];
  const t = (s.match(/"?\bterm"?\s*:\s*(\d+)/) || [])[1];
  if (!g || !sub || !t) continue;
  out[g] = out[g] || {};
  out[g][sub] = out[g][sub] || {};
  out[g][sub][t] = (out[g][sub][t] || 0) + 1;
}
const head = '/* مُولَّد آليًا — scripts/build-papers-manifest.mjs. لا تُحرّره يدويًا. */\n';
fs.writeFileSync('shared/papers-manifest.js', head + 'window.PAPERS_MANIFEST=' + JSON.stringify(out) + ';\n');

/* the same pass also writes the flat list every page needs: which papers exist for each
   (grade, subject, term), with their own titles, so no page has to keep a hand-written list. */
const list = {};
for (const f of files) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  const g = (s.match(/"?\bgrade"?\s*:\s*(\d+)/) || [])[1];
  const sub = (s.match(/"?\bsubject"?\s*:\s*["']([^"']+)["']/) || [])[1];
  const t = (s.match(/"?\bterm"?\s*:\s*(\d+)/) || [])[1];
  if (!g || !sub || !t) continue;
  const id = f.replace(/\.js$/, '');
  let title = paperLabel(id, s).replace(/([\u0660-\u0669\d]{4}\/[\u0660-\u0669\d]{4})/g, '\u2066$1\u2069');
  list[g] = list[g] || {};
  list[g][sub] = list[g][sub] || {};
  list[g][sub][t] = list[g][sub][t] || [];
  list[g][sub][t].push({ i: id, t: title, ty: paperType(id, s) });
}
for (const g of Object.keys(list)) for (const sub of Object.keys(list[g])) for (const t of Object.keys(list[g][sub])) list[g][sub][t].sort((a, b) => a.i.localeCompare(b.i));
fs.writeFileSync('shared/papers-list.js', head + 'window.PAPERS_LIST=' + JSON.stringify(list) + ';\n');
console.log('papers-list written:', Object.values(list).reduce((n, m) => n + Object.values(m).reduce((a, o) => a + Object.values(o).reduce((x, y) => x + y.length, 0), 0), 0), 'ids');
console.log('subjects indexed:', Object.keys(out).length, 'papers:', Object.values(out).reduce((n, m) => n + Object.values(m).reduce((a, o) => a + Object.values(o).reduce((x, y) => x + y, 0), 0), 0));
