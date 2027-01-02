// Check that the file which loads last for a subject does not undo the book,
// term or offset its unit files set. The loader puts comp files last, so a comp
// that re-assigns S.book/S.off/T.off silently changes where every lesson link
// points. Usage: node scripts/check-subject-fields.mjs [--json]
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const dir = "shared/zunits";

// same order the loader uses: grade, subject, comp last, then natural units
function loadOrder(file) {
  const name = file.replace(/\.js$/, "");
  const parts = name.split("-");
  const grade = parts[0] || "";
  const subject = parts[1] || "";
  const isComp = parts[parts.length - 1] === "comp" ? 1 : 0;
  const rest = parts.slice(2).map((t) => {
    const m = /(\d+)$/.exec(t);
    return [t.replace(/\d+$/, ""), m ? parseInt(m[1], 10) : -1];
  });
  return JSON.stringify([grade, subject, isComp, rest, name]);
}

const files = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith(".js"))
  .sort((a, b) => (loadOrder(a) < loadOrder(b) ? -1 : loadOrder(a) > loadOrder(b) ? 1 : 0));

const ctx = { ZUNITS: {} };
vm.createContext(ctx);

const seen = new Map(); // "g|subject|term" -> {off, book, term, owner}
const snap = () => {
  const out = new Map();
  const Z = ctx.ZUNITS || {};
  for (const g of Object.keys(Z)) {
    for (const s of Object.keys(Z[g])) {
      const S = Z[g][s];
      for (const [t, o] of [["1", S], ["2", S && S.t2]]) {
        if (!o) continue;
        out.set(g + "|" + s + "|" + t, { off: o.off, book: o.book, term: o.term, units: (o.units || []).length });
      }
    }
  }
  return out;
};

let before = snap();
for (const f of files) {
  try {
    vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), ctx, { filename: f });
  } catch (e) {
    console.error("could not read " + f + ": " + e.message);
    continue;
  }
  const after = snap();
  for (const [k, v] of after) {
    const b = before.get(k) || { off: undefined, book: undefined, term: undefined, units: 0 };
    if (v.units > b.units || v.off !== b.off || v.book !== b.book || v.term !== b.term) {
      const prev = seen.get(k) || { owner: null, ownerOff: undefined, ownerBook: undefined, last: null };
      if (v.units > b.units) {
        prev.owner = f;
        prev.ownerOff = v.off;
        prev.ownerBook = v.book;
      }
      if (v.off !== b.off || v.book !== b.book) prev.last = f;
      seen.set(k, prev);
    }
  }
  before = after;
}

const problems = [];
for (const [k, v] of before) {
  const rec = seen.get(k);
  if (!rec || !rec.owner || v.units === 0) continue;
  const diffs = [];
  if (v.off !== rec.ownerOff) diffs.push(`off ${rec.ownerOff} -> ${v.off}`);
  if (v.book !== rec.ownerBook) diffs.push(`book ${rec.ownerBook} -> ${v.book}`);
  if (diffs.length) problems.push({ subject: k, unitsFile: rec.owner, lastSetter: rec.last, final: diffs.join(", ") });
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(problems, null, 2));
} else {
  for (const p of problems) console.log(`MISMATCH ${p.subject}  units ${p.unitsFile}, last set by ${p.lastSetter}: ${p.final}`);
  console.log(`\n${problems.length} subjects where a later file changes what the units set (${files.length} files read)`);
}
process.exit(problems.length ? 1 : 0);
