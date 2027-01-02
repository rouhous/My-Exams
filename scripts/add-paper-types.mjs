/* تمريرة ميكانيكية: تُضيف "type" إلى كل ملف ورقة لم يعلن نوعه.
   لا تُشغَّل الآن. جاهزة للتشغيل حين يفرغ المستودع من الوكلاء.
   التشغيل: node scripts/add-paper-types.mjs --write   (بلا --write تطبع ما ستفعله فقط) */
import fs from 'node:fs';
import path from 'node:path';
import { readPapers } from './build-site-tree.mjs';

const DIR = 'shared/papers';
const write = process.argv.includes('--write');
const papers = readPapers();
const need = papers.filter((p) => !/"?\btype"?\s*:\s*"[a-z]+"/.test(fs.readFileSync(path.join(DIR, p.id + '.js'), 'utf8')));
console.log('papers:', papers.length, '| already declare type:', papers.length - need.length, '| will receive type:', need.length);
const byType = {};
for (const p of need) byType[p.type] = (byType[p.type] || 0) + 1;
console.log('by type:', JSON.stringify(byType));
let changed = 0;
for (const p of need) {
  const f = path.join(DIR, p.id + '.js');
  let s = fs.readFileSync(f, 'utf8');
  let m = s.match(/(\n\s*"?term"?\s*:\s*\d+\s*,)/);
  if (!m) m = s.match(/("?term"?\s*:\s*\d+,)/); /* ملف بسطر واحد */
  if (!m) { console.error('  no anchor for', p.id); continue; }
  if (write) {
    const q = m[1].includes('"term"') ? '"type"' : 'type';
    s = s.replace(m[1], m[1] + '\n ' + q + ': "' + p.type + '",');
    fs.writeFileSync(f, s);
    changed++;
  } else {
    console.log('  would add type "' + p.type + '" to', p.id);
  }
}
console.log(write ? 'files written: ' + changed : 'dry run — nothing written');
