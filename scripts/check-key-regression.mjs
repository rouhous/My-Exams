/* حارس تراجع المفتاح: كوميت يغيّر ملف ورقة ويقلّل عدد الفروع المُجابة (أو يحذف keyNote)
   يعني نسخة قديمة دهست تصحيحًا سابقًا — وهو ما حدث في g7-social-moe-2526-s1.
   يفشل البناء للأوراق المعروضة، ويطبع المخفيّة.
     node scripts/check-key-regression.mjs */
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const DIR = 'shared/papers';

const answered = (x) => {
  if (!x) return false;
  if (x.a != null) return true;
  if (Array.isArray(x.o) && x.o.length) return true;
  if ((x.points || []).some((p) => p && (p.t || p.m != null))) return true;
  if (x.accept && x.accept.length) return true;
  if (typeof x.e === 'string' && x.e.trim().length > 3) return true;
  if (typeof x.keyNote === 'string' && x.keyNote.trim().length > 3) return true;
  return false;
};

function countFromSource(src) {
  const win = { PAPERS: {} };
  try {
    // eslint-disable-next-line no-new-func
    new Function('window', src)(win);
  } catch (e) { return null; }
  const id = Object.keys(win.PAPERS)[0];
  const P = win.PAPERS[id];
  if (!P) return null;
  let total = 0;
  let notes = 0;
  const sig = [];
  const walk = (it) => {
    if (!it) return;
    const kids = (it.subItems && it.subItems.length) ? it.subItems : ((it.parts && it.parts.length) ? it.parts : null);
    if (kids) { kids.forEach((p) => { total++; if (answered(p)) total += 0; }); kids.forEach(walk); }
    else if (answered(it)) { total++; sig.push(String(it.a)); }
    if (typeof it.keyNote === 'string' && it.keyNote.trim().length > 3) notes++;
  };
  for (const s of P.sections || []) for (const it of s.items || []) walk(it);
  return { answered: total, notes, sig: sig.join(',') };
}

const git = (cmd) => { try { return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { return null; } };

export function checkKeyRegression({ quiet = false } = {}) {
  const changed = git(`git diff --name-only HEAD~1 HEAD -- ${DIR}`);
  const bad = [];
  const changedAnswers = [];
  if (changed) {
    let listed = null;
    try { listed = new Set([...fs.readFileSync('shared/papers-list.js', 'utf8').matchAll(/"i":"([^"]+)"/g)].map((x) => x[1])); } catch (e) { listed = null; }
    for (const file of changed.split('\n').filter((f) => f.endsWith('.js'))) {
      const id = file.split('/').pop().replace(/\.js$/, '');
      const before = git(`git show HEAD~1:${file}`);
      const now = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
      if (before == null || now == null) continue;
      const a = countFromSource(before);
      const b = countFromSource(now);
      if (!a || !b) continue;
      if (b.answered < a.answered || b.notes < a.notes) {
        bad.push({ id, visible: !listed || listed.has(id), was: a, now: b });
      } else if (a.sig !== b.sig) {
        changedAnswers.push({ id, visible: !listed || listed.has(id) });
      }
    }
  }
  if (!quiet) {
    if (changedAnswers.length) console.log(`معلومة: قيم إجابات تغيّرت في ${changedAnswers.length} ورقة عدّلها الكوميت الأخير (${changedAnswers.map((x) => x.id).join(', ')}) — راجعها صاحبها.`);
    if (!bad.length) console.log('✓ لا تراجع في عدد إجابات أو ملاحظات أي ورقة عدّلها الكوميت الأخير.');
    else {
      console.error(`\n✗ تراجع مفتاح في ${bad.length} ورقة (الكوميت الأخير دهس تصحيحًا سابقًا):`);
      for (const x of bad) console.error(`  ${x.id} · ${x.visible ? 'معروضة' : 'مخفيّة'} · إجابات ${x.was.answered}→${x.now.answered} · ملاحظات ${x.was.notes}→${x.now.notes}`);
    }
  }
  if (bad.some((x) => x.visible)) process.exitCode = 1;
  return { bad };
}

if ((process.argv[1] || '').endsWith('check-key-regression.mjs')) checkKeyRegression();
