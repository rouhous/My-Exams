/* Spreads objective (multiple-choice) items through each paper so the
   printed page never carries 3+ consecutive MCQs, the way the ministry
   papers interleave them. Item content, marks and totals are untouched;
   only the order inside and between sections changes. */
import fs from 'node:fs';
import vm from 'node:vm';

const dir = 'shared/papers';
const isM = (x) => !!(x && x.o && !x.rows && !x.parts && !x.kind);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
let changed = 0;

function spread(items, cap) {
  const mcq = items.filter(isM);
  const other = items.filter((x) => !isM(x));
  if (!mcq.length || !other.length) return items;
  const k = Math.max(1, Math.min(cap, Math.ceil(mcq.length / (other.length + 1))));
  const out = [];
  let mi = 0, oi = 0;
  while (mi < mcq.length || oi < other.length) {
    for (let n = 0; n < k && mi < mcq.length; n++) out.push(mcq[mi++]);
    if (oi < other.length) out.push(other[oi++]);
  }
  return out;
}

for (const f of files) {
  const path = dir + '/' + f;
  const src = fs.readFileSync(path, 'utf8');
  const ctx = { PAPERS: {} };
  ctx.window = ctx;
  vm.createContext(ctx);
  try { vm.runInContext(src, ctx); } catch (e) { console.error('skip', f, e.message); continue; }
  const P = Object.values(ctx.PAPERS)[0];
  if (!P || !Array.isArray(P.sections)) continue;
  const before = JSON.stringify(P.sections);

  let secs = P.sections.map((s) => ({ ...s, items: [...(s.items || [])] })).filter((s) => s.items.length);
  const allMcq = secs.filter((s) => s.items.every(isM));
  const hosts = secs.filter((s) => !s.items.every(isM));
  if (allMcq.length && hosts.length) {
    const pool = [];
    allMcq.forEach((s) => pool.push(...s.items));
    const total = hosts.reduce((a, s) => a + s.items.length, 0);
    let idx = 0;
    hosts.forEach((h, hi) => {
      const share = hi === hosts.length - 1 ? pool.length - idx : Math.round((pool.length * h.items.length) / total);
      h.items.push(...pool.slice(idx, idx + share));
      idx += share;
    });
    secs = secs.filter((s) => !allMcq.includes(s));
    // the host sections now carry objective items too, so a title that names a
    // single question type would be wrong; say what they are instead
    secs.forEach((s) => {
      if (/(الموضوعية|المقالية|القصيرة)/.test(s.title || '')) {
        s.title = String(s.title).replace(/:\s*[^:]*$/, ': أسئلة متنوعة');
      }
    });
  }
  secs.forEach((s) => { s.items = spread(s.items, 2); });
  // global repair: pull surplus MCQs out of any run longer than two and place
  // them after a non-MCQ item in the section that has the fewest MCQs
  for (let guard = 0; guard < 200; guard++) {
    let moved = false;
    for (const s of secs) {
      const items = s.items;
      let run = 0;
      for (let j = 0; j < items.length; j++) {
        if (isM(items[j])) {
          run++;
          if (run > 2) {
            const [extra] = items.splice(j, 1);
            const target = secs
              .filter((t) => t !== s && t.items.some((x) => !isM(x)))
              .sort((a, b) => a.items.filter(isM).length - b.items.filter(isM).length)[0];
            if (target) {
              const pos = target.items.findIndex((x) => !isM(x));
              target.items.splice(pos + 1, 0, extra);
              moved = true;
            } else {
              items.splice(j, 0, extra);
            }
            j--;
            run = 0;
          }
        } else run = 0;
      }
    }
    if (!moved) break;
  }
  // any section still ending with a long MCQ run: hand the surplus to the next section
  for (let i = 0; i < secs.length - 1; i++) {
    const items = secs[i].items;
    let run = 0, cut = -1;
    for (let j = items.length - 1; j >= 0; j--) { if (isM(items[j])) { run++; if (run > 2) cut = j; } else break; }
    if (cut >= 0) {
      const moved = items.splice(cut);
      const host = secs[i + 1];
      const pos = host.items.findIndex((x) => !isM(x));
      host.items.splice(pos < 0 ? host.items.length : pos + 1, 0, ...moved);
      host.items = spread(host.items, 2);
    }
  }
  // keep the ordinal words in the section headings in sequence after merging
  const ORD = ['أولاً', 'ثانياً', 'ثالثاً', 'رابعاً', 'خامساً', 'سادساً', 'سابعاً'];
  const ordRe = /^\s*(أولاً|ثانياً|ثالثاً|رابعاً|خامساً|سادساً|سابعاً|أولا|ثانيا|ثالثا|رابعا|خامسا|سادسا|سابعا)\s*:/;
  let ordIdx = 0;
  secs.forEach((s) => {
    if (!ordRe.test(s.title || '')) return;
    s.title = (s.title || '').replace(ordRe, ORD[Math.min(ordIdx, ORD.length - 1)] + ':');
    ordIdx++;
  });
  P.sections = secs;
  if (JSON.stringify(P.sections) === before) continue;

  const head = src.match(/^\s*\/\*[\s\S]*?\*\//);
  const body = 'window.PAPERS[' + JSON.stringify(P.id) + '] = ' + JSON.stringify(P, null, 1) + ';\n';
  fs.writeFileSync(path, (head ? head[0] + '\n' : '') + body);
  changed++;
}
console.log('papers reordered:', changed, 'of', files.length);
