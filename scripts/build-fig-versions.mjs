/* يبني shared/fig-versions.js: بصمة قصيرة من محتوى كل شكل، حتى تُطلب الأشكال بنسخة
   (?v=hash) فلا يبقى شكل مصحَّح عالقًا في كاش المتصفح أو الحافة أربع ساعات بعد استبداله.
   يُشغَّل بعد أي استبدال شكل، ويُشغَّل تلقائيًا في نهاية scripts/build-papers-manifest.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DIRS = ['shared/ill', 'shared/figs'];
const out = {};
let n = 0;
for (const dir of DIRS) {
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!/\.(png|jpe?g|webp|svg|gif)$/i.test(f)) continue;
    const p = path.posix.join(dir, f);
    out[p] = crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex').slice(0, 8);
    n++;
  }
}
const head = '/* مُولَّد آليًا — scripts/build-fig-versions.mjs. لا تُحرّره يدويًا.\n   بصمة كل شكل: يتغيّر رابط الشكل وحده عند استبداله، فيُجلب المصحَّح فورًا. */\n';
fs.writeFileSync('shared/fig-versions.js', head + 'window.FIG_VERS=' + JSON.stringify(out) + ';\n');
console.log(`fig-versions: ${n} شكلًا`);
