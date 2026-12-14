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
  /* المقارنة على مستوى المفردة لا الفرع: إعادة هيكلة مفردة (نقاط ← بنود فرعية أو جدول)
     ليست تراجعًا ما دامت المفردة ما زالت مُجابة. التراجع = مفردة كانت مُجابة وصارت فارغة. */
  const items = {};
  let n = 0;
  const answeredIn = (it) => {
    let c = 0;
    const walk = (x) => {
      if (!x) return;
      const kids = (x.subItems && x.subItems.length) ? x.subItems : ((x.parts && x.parts.length) ? x.parts : null);
      if (kids) kids.forEach(walk);
      else if (answered(x)) c++;
    };
    walk(it);
    return c;
  };
  for (const s of P.sections || []) {
    for (const it of s.items || []) {
      n++;
      const k = it.paperNumber != null ? 'p' + it.paperNumber : 'i' + n;
      items[k] = { ans: answeredIn(it), note: (typeof it.keyNote === 'string' && it.keyNote.trim().length > 3) ? 1 : 0 };
    }
  }
  return { items };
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
      const lostAns = [];
      const lostNote = [];
      const changed = [];
      for (const k of Object.keys(a.items)) {
        const before = a.items[k];
        const after = b.items[k];
        if (!after) continue;
        if (before.ans > 0 && after.ans === 0) lostAns.push(k);
        else if (before.ans !== after.ans) changed.push(k);
        if (before.note > after.note) lostNote.push(k);
      }
      if (lostAns.length || lostNote.length) {
        bad.push({ id, visible: !listed || listed.has(id), lostAns, lostNote });
      } else if (changed.length) {
        changedAnswers.push({ id, visible: !listed || listed.has(id), items: changed });
      }
    }
  }
  if (!quiet) {
    if (changedAnswers.length) console.log(`معلومة: عدد نقاط إجابات تغيّر في ${changedAnswers.length} ورقة عدّلها الكوميت الأخير (${changedAnswers.map((x) => x.id).join(', ')}) — راجعها صاحبها.`);
    if (!bad.length) console.log('✓ لا تراجع في عدد إجابات أو ملاحظات أي ورقة عدّلها الكوميت الأخير.');
    else {
      console.error(`\n✗ تراجع مفتاح في ${bad.length} ورقة (الكوميت الأخير دهس تصحيحًا سابقًا):`);
      for (const x of bad) console.error(`  ${x.id} · ${x.visible ? 'معروضة' : 'مخفيّة'}${x.lostAns.length ? ' · مفردات فقدت إجابتها: ' + x.lostAns.join(', ') : ''}${x.lostNote.length ? ' · مفردات فقدت ملاحظتها: ' + x.lostNote.join(', ') : ''}`);
    }
  }
  if (bad.some((x) => x.visible)) process.exitCode = 1;
  return { bad };
}

if ((process.argv[1] || '').endsWith('check-key-regression.mjs')) checkKeyRegression();
