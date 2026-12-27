#!/usr/bin/env node
/**
 * حارس الأوراق: يرفض أي ورقة تُنشر وفيها مفردة بلا إجابة ولا نقاط تصحيح
 * وهي غير موسومة صراحةً «قراءة فقط».
 *
 * التشغيل:  node scripts/check-papers.mjs [--dir shared/papers]
 * يخرج بالرمز 1 ويطبع قائمة الأوراق المخالفة.
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const dirArg = process.argv.indexOf('--dir');
const dir = dirArg > -1 ? process.argv[dirArg + 1] : 'shared/papers';

const READONLY_RE = /قراءة\s*فقط|بلا\s*نموذج\s*إجابة/;

/** يستخرج كائن الورقة من ملف JS بصيغة window.PAPERS[...] = { ... } */
function extractObject(src) {
  const i = src.indexOf('window.PAPERS[');
  if (i < 0) return null;
  const start = src.indexOf('{', src.indexOf(']', i));
  if (start < 0) return null;
  // نُسامح المفاتيح غير المُنصَّصة (JS صالح، لا JSON) ونحاول التحليل مرارًا
  let text = src.slice(start);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return JSON.parse(text.replace(/;\s*$/, ''));
    } catch {
      text = text.replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":');
    }
  }
  return null;
}

/** مجموع درجات المفردة من كل مساراتها: m، ثم subItems، ثم parts (بالتكرار). */
function itemMarks(item) {
  for (const key of ['parts', 'subItems']) {
    const v = item[key];
    if (Array.isArray(v) && v.length) return v.reduce((a, x) => a + itemMarks(x), 0);
  }
  return Number(item.m) || 0;
}

function hasAnswer(item) {
  if (item.a != null) return true;
  if (Array.isArray(item.points) && item.points.length) return true;
  if (Array.isArray(item.accept) && item.accept.length) return true;
  if (Array.isArray(item.subItems)) return item.subItems.some(hasAnswer);
  if (Array.isArray(item.parts)) return item.parts.some(hasAnswer);
  return false;
}

const files = (await readdir(dir)).filter((f) => f.endsWith('.js'));
const bad = [];
let checked = 0;
for (const f of files) {
  const src = await readFile(path.join(dir, f), 'utf8');
  const doc = extractObject(src);
  if (!doc || !Array.isArray(doc.sections)) continue;
  checked++;
  const items = doc.sections.flatMap((s) => s.items || []);
  if (!items.length) continue;
  const badge = String(doc.badge || '');
  const readonly = doc.noKey === true || READONLY_RE.test(badge) || READONLY_RE.test(String(doc.keyNote || ''));
  if (readonly) continue;
  const computed = items.reduce((a, it) => a + itemMarks(it), 0);
  if (doc.totalMarks && computed !== doc.totalMarks) {
    bad.push(`${f}: مجموع الدرجات المحسوب ${computed} لا يطابق المعلن ${doc.totalMarks} (m + subItems + parts)`);
    continue;
  }
  const naked = items.filter((it) => !hasAnswer(it));
  const unverified = items.filter((it) => it.aUnverified != null || it.pointsUnverified != null);
  if (naked.length || unverified.length) {
    bad.push(`${f}: ${naked.length} مفردة بلا إجابة، ${unverified.length} إجابة غير مؤكدة، والشارة «${badge}»`);
  }
}

console.log(`حارس الأوراق: فُحص ${checked} ورقة.`);
if (bad.length) {
  console.error(`\nمرفوض: ${bad.length} ورقة مخالفة (إجابات ناقصة/غير مؤكدة بلا وسم قراءة فقط، أو مجموع درجات لا يطابق المعلن):\n`);
  for (const line of bad) console.error('  - ' + line);
  process.exit(1);
}
console.log('لا مخالفات.');
