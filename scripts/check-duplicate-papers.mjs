/* حارس التكرار: ورقتان لنفس (الصف، المادة، السنة، الجلسة) تعني أن الطالب قد يرى الاختبار
   نفسه مرتين، مرة حرفية ومرة معاد كتابتها. يطبع كل مجموعة مكرّرة، ويفشل البناء.
   يُشغَّل تلقائيًا في نهاية scripts/build-papers-manifest.mjs، ووحده:
     node scripts/check-duplicate-papers.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
const SESSION = { r1: 'الدور الأول', r2: 'الدور الثاني', dh: 'صباحية', eve: 'مسائية', m: 'مسائية', r1m: 'الدور الأول مسائية', r2m: 'الدور الثاني مسائية' };

function sitting(id, P) {
  const s = String(P.session || '').trim();
  if (s) return s;
  const tail = (id.match(/-s(\d)(.*)$/) || [])[2] || '';
  const key = tail.replace(/^-/, '');
  return SESSION[key] || key || 'الدور الأول';
}

export function loadPapers(dir = DIR) {
  const out = [];
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) {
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

export function checkDuplicatePapers({ quiet = false, dir = DIR } = {}) {
  const groups = new Map();
  for (const { id, P } of loadPapers(dir)) {
    if ((P.type || '') !== 'moe') continue;             /* الوزاري وحده يُقارن بالوزاري */
    const key = [P.grade, P.subject, P.year || '', sitting(id, P)].join(' | ');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(id);
  }
  const dup = [...groups.entries()].filter(([, ids]) => ids.length > 1).sort();
  if (!quiet) {
    if (!dup.length) console.log('✓ لا ورقتين وزاريتين لنفس الصف والمادة والسنة والجلسة.');
    else {
      console.error(`\n✗ ${dup.length} مجموعة مكرّرة (${dup.reduce((a, [, ids]) => a + ids.length, 0)} ورقة):`);
      for (const [key, ids] of dup) console.error(`  ${key}\n    ${ids.join('\n    ')}`);
    }
  }
  if (dup.length) process.exitCode = 1;
  return { groups: dup.length, dup };
}

if ((process.argv[1] || '').endsWith('check-duplicate-papers.mjs')) checkDuplicatePapers();
