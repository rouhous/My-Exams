import fs from 'node:fs';
import vm from 'node:vm';

const tree = JSON.parse(fs.readFileSync('data/site-tree.json', 'utf8'));
const source = fs.readFileSync('shared/papers-list.js', 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox, { filename: 'shared/papers-list.js' });
const list = sandbox.window.PAPERS_LIST || {};
const typeKeys = new Set((tree.types || []).map(type => type.k));
const seen = new Set();
const duplicateIds = [];
const invalidTypes = [];
const malformedRecords = [];
const orphanIds = [];
let listCount = 0;
let renderedCardCount = 0;

const treeNodes = new Set();
for (const grade of tree.grades || []) {
  for (const subject of grade.subjects || []) {
    for (const term of subject.terms || []) {
      treeNodes.add(String(grade.g) + '||' + subject.s + '||' + String(term.t));
    }
  }
}

for (const [grade, subjects] of Object.entries(list)) {
  for (const [subject, terms] of Object.entries(subjects || {})) {
    for (const [term, papers] of Object.entries(terms || {})) {
      if (!Array.isArray(papers)) continue;
      for (const paper of papers) {
        listCount++;
        if (!paper || typeof paper.i !== 'string' || !paper.i) {
          malformedRecords.push({ grade, subject, term });
          continue;
        }
        if (seen.has(paper.i)) {
          duplicateIds.push(paper.i);
          continue;
        }
        seen.add(paper.i);
        if (!treeNodes.has(String(grade) + '||' + subject + '||' + String(term))) {
          orphanIds.push(paper.i);
          continue;
        }
        if (!typeKeys.has(paper.ty)) invalidTypes.push({ id: paper.i, type: paper.ty });
        renderedCardCount++;
      }
    }
  }
}

const exactMatch = listCount === renderedCardCount &&
  duplicateIds.length === 0 && orphanIds.length === 0 && malformedRecords.length === 0;

console.log(JSON.stringify({
  listCount,
  renderedCardCount,
  exactMatch,
  uniqueIds: seen.size,
  duplicateIds,
  invalidTypes,
  orphanIds,
  malformedRecords
}, null, 2));

if (!exactMatch || invalidTypes.length) process.exitCode = 1;
