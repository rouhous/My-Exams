/* حارس حدّ كلاودفلير Pages: أي ملف في المستودع أكبر من ٢٥ ميغا يُفشل البناء كله،
   فيُكشف هنا قبل الدفع برسالة فيها المسار والحجم.
     node scripts/check-file-size.mjs */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

export const LIMIT = 25 * 1024 * 1024; /* 25 MiB — حدّ كلاودفلير Pages للملف الواحد */

export function checkFileSize({ quiet = false, limit = LIMIT } = {}) {
  const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  const big = [];
  for (const f of files) {
    let st;
    try { st = fs.statSync(f); } catch (e) { continue; }
    if (!st.isFile()) continue;
    if (st.size > limit) big.push({ f, size: st.size });
  }
  big.sort((a, b) => b.size - a.size);
  if (!quiet) {
    const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
    if (big.length) {
      console.error(`✗ حارس حدّ كلاودفلير Pages: ${big.length} ملف فوق ${mb(limit)} — البناء سيفشل كله:`);
      for (const x of big) console.error(`  ${x.f} — ${mb(x.size)}`);
      console.error('  الحل: أعد ترميز/ضغط الملف تحت الحد، أو انقله خارج المستودع.');
    } else {
      console.log(`✓ حارس حدّ كلاودفلير Pages: ${files.length} ملفًا، ولا واحد فوق ${mb(limit)}.`);
    }
  }
  return big;
}

if ((process.argv[1] || '').endsWith('check-file-size.mjs')) {
  if (checkFileSize().length) process.exitCode = 1;
}
