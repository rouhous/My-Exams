import fs from 'node:fs';
import vm from 'node:vm';

const EXPECTED_COUNT = Number(process.env.EXPECTED_PAPER_COUNT || 827);
const tree = JSON.parse(fs.readFileSync('data/site-tree.json', 'utf8'));
const source = fs.readFileSync('shared/papers-list.js', 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox, { filename: 'shared/papers-list.js' });
const list = sandbox.window.PAPERS_LIST || {};
const typeKeys = new Set((tree.types || []).map(type => type.k));
const seen = new Set();
const duplicateIds = [];
const invalidTypes = [];
const listedIds = new Set();
let count = 0;

for (const grade of tree.grades || []) {
  for (const subject of grade.subjects || []) {
    for (const term of subject.terms || []) {
      const papers = list[String(grade.g)]?.[subject.s]?.[String(term.t)] || [];
      for (const paper of papers) {
        if (!paper?.i) continue;
        listedIds.add(paper.i);
        if (seen.has(paper.i)) duplicateIds.push(paper.i);
        else { seen.add(paper.i); count++; }
        if (!typeKeys.has(paper.ty)) invalidTypes.push({ id: paper.i, type: paper.ty });
      }
    }
  }
}

const orphanIds = [];
for (const [grade, subjects] of Object.entries(list)) {
  for (const [subject, terms] of Object.entries(subjects || {})) {
    for (const [term, papers] of Object.entries(terms || {})) {
      for (const paper of papers || []) {
        const inTree = (tree.grades || []).some(g =>
          String(g.g) === grade && (g.subjects || []).some(s =>
            s.s === subject && (s.terms || []).some(t => String(t.t) === term)));
        if (paper?.i && !inTree) orphanIds.push(paper.i);
      }
    }
  }
}

console.log(JSON.stringify({ expected: EXPECTED_COUNT, actual: count, unique: seen.size,
  duplicateIds, invalidTypes, orphanIds }, null, 2));
if (count !== EXPECTED_COUNT || duplicateIds.length || invalidTypes.length || orphanIds.length) {
  process.exitCode = 1;
}
