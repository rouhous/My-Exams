/* مسارات قصيرة للمواد (قرار ٣١ ديسمبر): /g12/arabic/ و/g12/arabic/summaries/ ...
   GitHub Pages لا يعيد الكتابة، فكل مسار ملف index.html صغير يحفظ العنوان القصير
   ويحمّل الصفحة الحقيقية بمعاملاتها الافتراضية. مُولَّد آليًا — لا يُحرَّر يدويًا. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const MAP = {
  'اللغة العربية': 'arabic', 'اللغة الإنجليزية': 'english', 'مهارات اللغة الإنجليزية': 'english-skills',
  'الرياضيات': 'math', 'الرياضيات الأساسية': 'math-basic', 'الرياضيات المتقدمة': 'math-adv',
  'العلوم': 'science', 'الفيزياء': 'physics', 'الكيمياء': 'chemistry', 'الأحياء': 'biology',
  'التربية الإسلامية': 'islamic', 'التربية الإسلامية (التربية الخاصة)': 'islamic-special',
  'الدراسات الاجتماعية': 'social', 'الجغرافيا الاقتصادية': 'geography-econ',
  'الجغرافيا والتقنيات الحديثة': 'geography-tech', 'التاريخ (العالم من حولي)': 'history',
  'العالم من حولي': 'world-around-me', 'الحضارة الإسلامية': 'islamic-civ',
  'العلوم البيئية': 'environmental', 'الفنون التشكيلية': 'art', 'الرياضة المدرسية': 'sport',
  'المهارات الموسيقية': 'music', 'اللغة الفرنسية': 'french', 'اللغة الألمانية': 'german'
};

const ctx = { window: {}, document: { currentScript: { src: '' } } };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'shared/papers-list.js'), 'utf8'), ctx);
const PL = ctx.window.PAPERS_LIST || {};

const PAGE = (target, defaults, title) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
<script>
/* مسار قصير: يبقى في شريط العنوان، ويُكمل المعاملات الناقصة قبل تحميل الصفحة. */
(function () {
  var T = ${JSON.stringify(target)}, D = ${JSON.stringify(defaults)};
  var N = window.URLSearchParams;
  window.URLSearchParams = function (init) {
    var u = new N(init == null ? '' : String(init));
    Object.keys(D).forEach(function (k) { if (!u.get(k)) u.set(k, D[k]); });
    return u;
  };
  window.URLSearchParams.prototype = N.prototype;
  function go() {
    fetch(T, { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (h) {
        /* أساس الصفحة يُعاد ضبطه على جذر الموقع الحقيقي، لأن الصفحة الأصلية تفترض الجذر */
        var abs = new URL(T, location.href).href;
        var root = abs.replace(/[^/]*$/, '');
        if (/<base\s+href=/i.test(h)) h = h.replace(/<base\s+href="[^"]*"[^>]*>/i, '<base href="' + root + '">');
        else h = h.replace(/<head([^>]*)>/i, '<head$1><base href="' + root + '">');
        document.open(); document.write(h); document.close();
      })
      .catch(function () {
        var q = new URLSearchParams(D);
        location.replace(T + '?' + q.toString());
      });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
</script>
</head>
<body></body>
</html>
`;

function write(rel, html) {
  const p = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
  return rel;
}

const written = [];
const g12 = PL['12'] || {};
for (const name of Object.keys(g12)) {
  const slug = MAP[name];
  if (!slug) continue;
  written.push(write(`g12/${slug}/index.html`, PAGE('../../subject.html', { grade: '12', subject: name, term: '1' }, name)));
  written.push(write(`g12/${slug}/summaries/index.html`, PAGE('../../../summaries.html', { grade: '12', subject: name, term: '1' }, `ملخصات ${name}`)));
  written.push(write(`g12/${slug}/exams/index.html`, PAGE('../../../exams.html', { grade: '12', subject: name, term: '1' }, `اختبارات ${name}`)));
  const terms = g12[name] || {};
  const seen = new Set();
  Object.keys(terms).forEach(t => (terms[t] || []).forEach(p => {
    if (!p || !p.i || p.lg || seen.has(p.i)) return;
    seen.add(p.i);
    written.push(write(`g12/${slug}/exam/${p.i}/index.html`, PAGE('../../../paper.html', { paper: p.i }, String(p.t || p.i))));
  }));
  written.push(write(`${slug}/index.html`, PAGE(`./g12/${slug}/`, {}, name)));
}
console.log('pretty paths written:', written.length);
