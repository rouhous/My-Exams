/* كشف تكرار الأوراق الوزارية: ورقتان لنفس (الصف، المادة، السنة، الدور، الفترة، المسار) تعني
   أن الطالب قد يرى الاختبار نفسه مرتين: مرة حرفية ومرة معاد كتابتها.
   يطبع كل مجموعة مع نطاق كل ورقة ليُراجعها إنسان قبل أي دمج. لا يُفشل البناء بعد.
     node scripts/check-duplicate-papers.mjs */
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'shared/papers';
const VARIANT = /-(isi|sped|rg|sp|b|c|d)(?=-|$)/;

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

function round(id, P) {
  const t = `${P.round || ''} ${P.session || ''} ${P.scope || ''} ${id}`;
  if (/الدور الثاني|r2|s2|second session/i.test(t)) return '2';
  if (/الدور الأول|r1|s1|first session/i.test(t)) return '1';
  const m = id.match(/-s(\d)/);
  return m ? m[1] : '';
}
function term(id, P) {
  const m = id.match(/-s(\d)/);
  if (m) return m[1];
  const t = String(P.scope || '') + ' ' + String(P.termAr || '');
  if (/الثاني|second|semester two/i.test(t)) return '2';
  if (/الأول|first|semester one/i.test(t)) return '1';
  return P.term ? String(P.term) : '';
}
function session(id, P) {
  const t = `${P.session || ''} ${P.scope || ''} ${id}`;
  if (/مسائي|evening|eve|-m\b|r1m|r2m/i.test(t)) return 'مسائية';
  if (/صباحي|morning|dh|sh1/i.test(t)) return 'صباحية';
  return '';
}

export function checkDuplicatePapers({ quiet = false, dir = DIR } = {}) {
  const groups = new Map();
  for (const { id, P } of loadPapers(dir)) {
    if ((P.type || '') !== 'moe') continue;
    const v = (id.match(VARIANT) || [])[1] || '';
    const key = [P.grade, P.subject, P.year || '', 'ف' + (term(id, P) || '-'), 'د' + (round(id, P) || '-'), session(id, P) || '-', v || '-'].join(' | ');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ id, scope: P.scope || '', label: P.paperLabel || '' });
  }
  const dup = [...groups.entries()].filter(([, v]) => v.length > 1).sort();
  if (!quiet) {
    if (!dup.length) console.log('✓ لا تكرار.');
    else {
      console.log(`مجموعات مكرّرة: ${dup.length} · أوراق: ${dup.reduce((a, [, v]) => a + v.length, 0)}`);
      for (const [key, v] of dup) {
        console.log(`\n${key}`);
        for (const x of v) console.log(`  ${x.id}\n    نطاق: ${x.scope}`);
      }
    }
  }
  return { groups: dup.length, dup };
}

if ((process.argv[1] || '').endsWith('check-duplicate-papers.mjs')) checkDuplicatePapers();
