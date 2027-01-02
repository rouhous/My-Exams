/* Build the gh-pages mirror from main: same files, absolute paths moved under /My-Exams/
   so the project-site URL keeps working with its own ads. No dependencies. */
import { readdirSync, statSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';

const SRC = process.argv[2] || '.';
const OUT = process.argv[3] || 'gh-pages-build';
const BASE = '/My-Exams/';
/* نفس استثناءات scripts/build-pages.mjs: بلا أصوات ولا مجلدات الصفوف الثقيلة،
   وإلا تجاوز المنشور حدّ GitHub Pages (١ جيجابايت) وسقط الموقع. */
const SKIP = new Set(['.git', 'node_modules', 'gh-pages-build', 'dist-pages', '.github',
  'upper-audio', 'audio-natural',
  'grade5', 'grade9', 'grade10', 'grade11', 'grades5-6', 'grades7-8',
  'mixed-exams', 'targeted_units', 'android-app', 'android-shell', 'review']);
const SKIP_PATHS = ['shared/audio'];
const SKIP_EXT = new Set(['.zip']);
const MAX_MB = Number(process.env.MAX_MB || 900);
const TEXT = new Set(['.html', '.htm', '.css', '.js', '.mjs', '.json', '.webmanifest', '.txt', '.svg']);
const ROOTS = ['data', 'shared', 'icons', 'audio-natural', 'upper-audio', 'grade9', 'grade10', 'grade11', 'grade12',
  'grades5-6', 'grades7-8', 'mixed-exams', 'short-tests', 'targeted_units', 'tests', 'revision', 'reference',
  'review', 'preview', 'app', 'android-app', 'android-shell', 'docs', 'tools', 'scripts'];

rmSync(OUT, { recursive: true, force: true });

function rewrite(text) {
  let out = text;
  /* HTML attributes: src="/My-Exams/x", href='/My-Exams/x', action="/My-Exams/x", data-*="/x" */
  out = out.replace(/(\b(?:src|href|action|poster|data-src|data-href)\s*=\s*["'])\/(?!\/|My-Exams\/)/g, `$1${BASE}`);
  /* CSS url(/My-Exams/x) */
  out = out.replace(/url\(\s*(["']?)\/(?!\/|My-Exams\/)/g, `url($1${BASE}`);
  /* JS/CSS string literals that start with a known top-level folder */
  const re = new RegExp(`(["'\`])/(${ROOTS.join('|')})/`, 'g');
  out = out.replace(re, `$1${BASE}$2/`);
  /* صفحات الجذر داخل النصوص: '/My-Exams/available.html' و'/My-Exams/paper' و'/My-Exams/index.html' */
  out = out.replace(/(["'\`])\/([a-z0-9-]+\.html)(?=[?"'\`#]|$)/g, `$1${BASE}$2`);
  const PAGES = 'available|paper|papers|draft-paper|exams|train|past-exams|practice|review|index|subject|grade|term|results|mistakes|summaries|english|cards|tree|interactive|lesson|unit|privacy';
  out = out.replace(new RegExp(`(["'\`])/(${PAGES})(?=[?"'\`#]|$)`, 'g'), `$1${BASE}$2`);
  return out;
}

function walk(dir, rel = '') {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const abs = join(dir, name);
    const r = rel ? `${rel}/${name}` : name;
    if (SKIP_PATHS.some((p) => r === p || r.startsWith(p + '/'))) continue;
    if (SKIP_EXT.has(extname(name).toLowerCase())) continue;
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

/* الحجم قبل الدفع: إن تجاوز الحد نفشل ولا ندفع شيئًا. */
function du(dir) {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    total += st.isDirectory() ? du(p) : st.size;
  }
  return total;
}
const mb = Math.round(du(OUT) / 1048576);
console.log('built', OUT, mb + ' MB', '(limit ' + MAX_MB + ' MB)');
if (mb > MAX_MB) {
  console.error('REFUSING TO PUBLISH: ' + mb + ' MB exceeds ' + MAX_MB + ' MB');
  process.exit(1);
}
