/* يبني shared/past-interactive.js: خريطة من ملف زاويتي (pdf) إلى أوراق الحل التفاعلي الموجودة في shared/papers/.
   يُشغَّل بعد إضافة أي ورقة وزارية: node scripts/build-past-interactive.mjs */
import fs from 'node:fs';
import path from 'node:path';

const dir = 'shared/papers';
const map = {};
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));

/* الجلسة من الورقة نفسها أولًا (session/round)، ثم من صفّ زاويتي، ثم من نص الورقة. */
const ZAWLAB = {};
try {
  const src = fs.readFileSync('shared/zaw.js', 'utf8');
  const Z = new Function(src + '; return ZAW;')();
  for (const r of Z) for (const f of [r[5], r[6]]) if (f && !ZAWLAB[f]) ZAWLAB[f] = r[4] || '';
} catch (e) { console.error('zaw map:', e.message); }

function fromText(x) {
  if (/مسائية/.test(x)) return 'المسائية';
  if (/صباحية/.test(x)) return 'الصباحية';
  if (/الثاني/.test(x)) return 'الدور الثاني';
  if (/الأول/.test(x)) return 'الدور الأول';
  return '';
}

function label(head) {
  if (/الفترة المسائية/.test(head)) return 'المسائية';
  if (/الفترة الصباحية/.test(head)) return 'الصباحية';
  if (/الدور الثاني/.test(head)) return 'الدور الثاني';
  if (/الدور الأول/.test(head)) return 'الدور الأول';
  return '';
}

for (const f of files) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  const id = (s.match(/"id":\s*"([^"]+)"/) || [])[1];
  if (!id) continue;
  /* الاختبارات الوزارية السابقة فقط: الأوراق التي يصنعها الموقع (تجريبي، شامل، تدريب، مراجعة)
     ليست تحويلًا لورقة وزارية، ولا يجوز أن يفتحها الطالب وهو يظنّها ورقة الوزارة. */
  if (/-(trial|comp|comp2|train|rev|drill)\d*(-|$)/.test(id)) continue;
  const head = s.split('\n').slice(0, 16).join('\n');
  /* ملف الورقة نفسها فقط: السطر الذي يبدأ بـ«المصدر»، لا دليل التصحيح ولا نص الاستماع */
  const srcLine = head.split('\n').find((l) => /المصدر/.test(l)) || '';
  const pdfs = srcLine
    ? (srcLine.match(/zw-g\d{2}-[0-9a-z-]+\.pdf/g) || [])
    : (head.match(/zw-g\d{2}-[0-9a-z-]+\.pdf/g) || []);
  if (!pdfs.length) continue;
  const sess = (s.match(/"session":\s*"([^"]*)"/) || [])[1] || (s.match(/"round":\s*"([^"]*)"/) || [])[1] || '';
  const headLab = label(head);
  for (const p of pdfs) {
    const lab = fromText(sess) || fromText(ZAWLAB[p] || '') || headLab;
    map[p] = map[p] || [];
    if (!map[p].some((x) => x.id === id)) map[p].push({ id, label: lab });
  }
}

/* ترقيعات يدوية لملفات لا تحمل سطر مصدر داخل الورقة (shared/past-archive-patches.json) */
try {
  const patchPath = 'shared/past-archive-patches.json';
  if (fs.existsSync(patchPath)) {
    const patch = JSON.parse(fs.readFileSync(patchPath, 'utf8'));
    for (const pdf of Object.keys(patch)) {
      map[pdf] = map[pdf] || [];
      for (const e of patch[pdf]) if (!map[pdf].some((x) => x.id === e.id)) map[pdf].push({ id: e.id, label: e.label || '' });
    }
  }
} catch (e) { console.error('archive patches:', e.message); }

for (const p of Object.keys(map)) {
  map[p].sort((a, b) => (a.label === '' ? -1 : b.label === '' ? 1 : a.label.localeCompare(b.label, 'ar')));
}

const out = '/* مُولَّد آليًا — scripts/build-past-interactive.mjs. لا تُحرّره يدويًا. */\n'
  + 'window.PAST_INTERACTIVE = ' + JSON.stringify(map, null, 0) + ';\n';
fs.writeFileSync('shared/past-interactive.js', out);
console.log('pdfs:', Object.keys(map).length, 'papers:', Object.values(map).reduce((n, a) => n + a.length, 0));
