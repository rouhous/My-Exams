/* يولّد assets/www/_ver.json لحزمة التطبيق: path → بصمة md5‑8 لمحتوى الملف.
   التطبيق يقارن البصمة المطلوبة (ملف.js?v=xxxx) بالبصمة المحفوظة:
   - متطابقة → يخدم من الحزمة (أوفلاين).
   - مختلفة أو غير موجودة → يجلب من الشبكة (التحديث يوصل بلا APK جديد).
   الاستخدام: node scripts/build-app-ver-json.mjs <مسار assets/www> */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.argv[2];
if (!root) { console.error('usage: node scripts/build-app-ver-json.mjs <assets/www>'); process.exit(2); }

const out = {};
function walk(dir, rel) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) { walk(abs, r); continue; }
    if (!/\.(js|css|json|html|webp|png|jpg|jpeg|svg|woff2?|ttf|ico)$/i.test(e.name)) continue;
    if (r === '_ver.json') continue;
    out[r] = crypto.createHash('md5').update(fs.readFileSync(abs)).digest('hex').slice(0, 8);
  }
}
walk(root, '');
fs.writeFileSync(path.join(root, '_ver.json'), JSON.stringify(out));
console.log('_ver.json:', Object.keys(out).length, 'files');
