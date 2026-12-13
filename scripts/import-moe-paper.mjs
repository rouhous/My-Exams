/* Drafts a paper out of an official ministry PDF (zawity) so it can be
   reviewed item by item before it goes into shared/papers/.
   Usage: node scripts/import-moe-paper.mjs <pdf> <out.json> [question-pages]
   Needs pdftotext and pdfimages (poppler) on the machine that runs it.
   It extracts the text of each question page, cleans the bidi marks the
   ministry PDFs carry, splits the items on their "(n)" numbers, and lists
   the images found on each page so every figure can be attached by hand. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const [pdf, out, qpagesArg] = process.argv.slice(2);
if (!pdf || !out) {
  console.error('usage: node scripts/import-moe-paper.mjs <pdf> <out.json> [question-pages]');
  process.exit(1);
}
const qpages = (qpagesArg || '10').split('-').map(Number);
const from = qpages[0] || 1;
const to = qpages[1] || qpages[0] || 10;

const clean = (s) =>
  Array.from(s)
    .filter((ch) => {
      const c = ch.codePointAt(0);
      return !(
        (c >= 0x200b && c <= 0x200f) ||
        (c >= 0x202a && c <= 0x202e) ||
        (c >= 0x2066 && c <= 0x2069) ||
        c === 0x061c
      );
    })
    .join('')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n');

const pages = [];
for (let p = from; p <= to; p++) {
  const text = clean(
    execFileSync('pdftotext', ['-f', String(p), '-l', String(p), '-layout', pdf, '-'], { encoding: 'utf8' })
  );
  pages.push({ page: p, text });
}

// item numbers: the ministry PDFs put the number before ")" in logical order
const items = [];
for (const { page, text } of pages) {
  const re = /\)\s*(\d{1,2})(?!\d)/g;
  let m;
  while ((m = re.exec(text))) {
    const n = Number(m[1]);
    if (n < 1 || n > 80) continue;
    items.push({ n, page, at: m.index, head: text.slice(m.index, m.index + 240).replace(/\n/g, ' ').trim() });
  }
}

// images per page, so each figure can be matched to its question by eye
const figDir = path.join(path.dirname(out), path.basename(out, '.json') + '-figs');
fs.mkdirSync(figDir, { recursive: true });
execFileSync('pdfimages', ['-png', '-f', String(from), '-l', String(to), pdf, path.join(figDir, 'p')], { encoding: 'utf8' });
const figs = fs
  .readdirSync(figDir)
  .filter((f) => f.endsWith('.png'))
  .map((f) => ({ file: path.join(figDir, f), bytes: fs.statSync(path.join(figDir, f)).size }))
  .filter((f) => f.bytes > 4000)
  .sort((a, b) => b.bytes - a.bytes);

const guide = clean(
  execFileSync('pdftotext', ['-f', String(to + 1), '-l', '999', '-layout', pdf, '-'], { encoding: 'utf8' })
);

fs.writeFileSync(
  out,
  JSON.stringify(
    {
      source: pdf,
      questionPages: [from, to],
      items,
      figures: figs,
      guideChars: guide.length,
      guide,
    },
    null,
    1
  )
);
console.log('items drafted:', items.length, '| figures:', figs.length, '| guide chars:', guide.length, '->', out);
