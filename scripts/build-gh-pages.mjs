/* Build the gh-pages mirror from main: same files, absolute paths moved under /My-Exams/
   so the project-site URL keeps working with its own ads. No dependencies. */
import { readdirSync, statSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';

const SRC = process.argv[2] || '.';
const OUT = process.argv[3] || 'gh-pages-build';
const BASE = '/My-Exams/';
const SKIP = new Set(['.git', 'node_modules', 'gh-pages-build', '.github']);
const TEXT = new Set(['.html', '.htm', '.css', '.js', '.mjs', '.json', '.webmanifest', '.txt', '.svg']);
const ROOTS = ['data', 'shared', 'icons', 'audio-natural', 'upper-audio', 'grade9', 'grade10', 'grade11', 'grade12',
  'grades5-6', 'grades7-8', 'mixed-exams', 'short-tests', 'targeted_units', 'tests', 'revision', 'reference',
  'review', 'preview', 'app', 'android-app', 'android-shell', 'docs', 'tools', 'scripts'];

rmSync(OUT, { recursive: true, force: true });

function rewrite(text) {
  let out = text;
  /* HTML attributes: src="/x", href='/x', action="/x", data-*="/x" */
  out = out.replace(/(\b(?:src|href|action|poster|data-src|data-href)\s*=\s*["'])\/(?!\/|My-Exams\/)/g, `$1${BASE}`);
  /* CSS url(/x) */
  out = out.replace(/url\(\s*(["']?)\/(?!\/|My-Exams\/)/g, `url($1${BASE}`);
  /* JS/CSS string literals that start with a known top-level folder */
  const re = new RegExp(`(["'\`])/(${ROOTS.join('|')})/`, 'g');
  out = out.replace(re, `$1${BASE}$2/`);
  return out;
}

function walk(dir, rel = '') {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const abs = join(dir, name);
    const r = rel ? `${rel}/${name}` : name;
    const st = statSync(abs);
    if (st.isDirectory()) { walk(abs, r); continue; }
    const dest = join(OUT, r);
    mkdirSync(dirname(dest), { recursive: true });
    const ext = extname(name).toLowerCase();
    if (TEXT.has(ext)) {
      const src = readFileSync(abs, 'utf8');
      const next = rewrite(src);
      writeFileSync(dest, next);
    } else {
      copyFileSync(abs, dest);
    }
  }
}

walk(SRC);
writeFileSync(join(OUT, '.nojekyll'), '');
console.log('built', OUT);
