/* أرقام عربية-هندية في النص العربي المعروض (١٤٤٦/٢٠٢٦).

   طبقة عرض واحدة تعمل على النص المرسوم لا على ملفات المحتوى، على نمط bidi.js:
   تُحوّل الأرقام اللاتينية إلى عربية-هندية في النص العربي فقط، وتترك كما هو:
   الصيغ الرياضية والوحدات (3 × 4، 450 °C، 200 atm، 6.02 × 10²³)، الأكواد
   والمسارات (g7-u14-l2)، الحقول والمدخلات، والوسوم التي تحمل data-latin-digits
   أو lang="en"، والصفحات الإنجليزية. المقاطع التي عزلتها bidi.js داخل
   U+2066…U+2069 تبقى لاتينية أيضًا.

   BIDI_DIGITS.apply(root) و watch(root) متاحتان لإعادة الاستخدام. */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var LRI = '\u2066', PDI = '\u2069';
  var ARABIC = /[\u0600-\u06FF]/;
  var SKIP = { SCRIPT: 1, STYLE: 1, CODE: 1, PRE: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, KBD: 1, SAMP: 1, SVG: 1, MATH: 1, NOSCRIPT: 1 };
  /* الجار الذي يعني «اتركه لاتينيًا»: حرف لاتيني، وحدة، رمز رياضي */
  var MATHY = /[0-9A-Za-z°%×÷=+^−√∑⁻⁰¹²³⁴⁵⁶⁷⁸⁹_]/;

  function blocked(el) {
    for (var n = el, i = 0; n && i < 5; n = n.parentNode, i++) {
      if (n.nodeType !== 1) continue;
      if (SKIP[n.nodeName]) return true;
      if (n.hasAttribute && (n.hasAttribute('data-latin-digits') || n.getAttribute('lang') === 'en' || n.getAttribute('dir') === 'ltr')) return true;
    }
    return false;
  }

  function neighbour(s, start, step) {
    for (var j = start; j >= 0 && j < s.length; j += step) {
      var c = s.charAt(j);
      if (c === ' ' || c === '\u00a0' || c === '\u200f' || c === '\u200e' || c === '\t' || c === '\n') continue;
      return c;
    }
    return '';
  }

  /* يحوّل الأرقام خارج مقاطع العزل، ويترك ما التصق برمز أو وحدة أو حرف لاتيني */
  function fix(s) {
    var out = '', i = 0, n = s.length;
    while (i < n) {
      var c = s.charAt(i);
      if (c >= '0' && c <= '9') {
        var j = i;
        while (j < n && s.charAt(j) >= '0' && s.charAt(j) <= '9') j++;
        var run = s.slice(i, j);
        var before = neighbour(s, i - 1, -1), after = neighbour(s, j, 1);
        var c1 = s.charAt(i - 1), c2 = s.charAt(j);
        var decimal = ((c1 === '.' || c1 === '\u066b' || c1 === ',') && i - 2 >= 0 && s.charAt(i - 2) >= '0' && s.charAt(i - 2) <= '9') ||
                      ((c2 === '.' || c2 === '\u066b' || c2 === ',') && j + 1 < n && s.charAt(j + 1) >= '0' && s.charAt(j + 1) <= '9');
        if (decimal || (before && MATHY.test(before)) || (after && MATHY.test(after))) {
          out += run;
        } else {
          for (var k = 0; k < run.length; k++) out += AR.charAt(+run.charAt(k));
        }
        i = j;
        continue;
      }
      out += c; i++;
    }
    return out;
  }

  function convert(text, el) {
    if (!text || !/[0-9]/.test(text)) return text;
    var ctx = ARABIC.test(text);
    if (!ctx) {
      /* عقدة أرقام مجرّدة داخل حاوية عربية: العدّادات والأرقام على البطاقات */
      for (var up = el, k = 0; up && k < 3 && !ctx; up = up.parentNode, k++) {
        var tx = up.textContent || '';
        if (!ARABIC.test(tx)) continue;
        var ar = (tx.match(/[\u0600-\u06FF]/g) || []).length;
        var la = (tx.match(/[A-Za-z]/g) || []).length;
        if (ar > la) ctx = true;   /* حاوية عربية: العدّادات والأرقام على البطاقات */
      }
    }
    if (!ctx) return text;
    return fix(text);
  }

  function apply(root) {
    if (!root || !document.documentElement) return;
    if (document.documentElement.hasAttribute('data-ar-digits-off')) return;
    var nodes = [], w = document.createTreeWalker(root, 4 /* SHOW_TEXT */, null, false), t;
    while ((t = w.nextNode())) nodes.push(t);
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i], el = node.parentNode;
      if (!el || blocked(el)) continue;
      var v = node.nodeValue, nv = convert(v, el);
      if (nv !== v) node.nodeValue = nv;
    }
  }

  function watch(root) {
    if (!root || typeof MutationObserver === 'undefined') return;
    var busy = false;
    new MutationObserver(function (muts) {
      if (busy) return;
      busy = true;
      try {
        for (var i = 0; i < muts.length; i++) {
          var mu = muts[i];
          if (mu.type === 'characterData') { apply(mu.target.parentNode || document.body); continue; }
          for (var j = 0; j < mu.addedNodes.length; j++) {
            var n = mu.addedNodes[j];
            if (n.nodeType === 3) apply(n.parentNode || document.body);
            else if (n.nodeType === 1) apply(n);
          }
        }
      } finally { busy = false; }
    }).observe(root, { childList: true, subtree: true, characterData: true });
  }

  window.BIDI_DIGITS = { fix: fix, apply: apply, watch: watch };

  function start() {
    if (!document.body) return;
    apply(document.body);
    watch(document.body);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/* عنوان الصفحة القانوني (canonical) لبحث جوجل: عنوان واحد لكل صفحة حقيقية.
   الصفحات التي يتغيّر محتواها بالمعامل (grade/subject/term/...) تحتفظ بمعاملاتها،
   ومعاملات التتبع (utm وغيره) تُسقَط، وأي مسار ليس صفحة حقيقية — الخادم يردّ على
   المسارات المجهولة بصفحة البداية — يُعرَّف كصفحة البداية لا كنفسه. */
(function () {
  'use strict';
  try {
    var path = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    if (path.length > 1) path = path.replace(/\/+$/, '');
    var KNOWN = /^\/(|grade|subject|term|exams|interactive|past-exams|results|lesson|practice|papers|paper|papers-list|english|english-train|english-unit|cards|available|mistakes|privacy|grade-skills|grade12-skills|mixed-exams|revision(\/[a-z0-9._-]+)?|grade9|grade10|grade11|grade12|grades5-6|grades7-8|short-tests(\/.+)?|counter|analytics|draft-paper)$/i;
    var real = KNOWN.test(path);
    var KEEP = ['grade', 'subject', 'term', 'id', 'unit', 'paper', 'skill', 'type', 'q'];
    var q = new URLSearchParams(location.search), parts = [];
    for (var i = 0; i < KEEP.length; i++) {
      if (q.has(KEEP[i])) parts.push(KEEP[i] + '=' + encodeURIComponent(q.get(KEEP[i])));
    }
    var url = location.origin + (real ? path : '/');
    if (real && parts.length && path !== '/') url += '?' + parts.join('&');
    var l = document.querySelector('link[rel="canonical"]');
    if (!l) { l = document.createElement('link'); l.rel = 'canonical'; document.head.appendChild(l); }
    l.setAttribute('href', url);
  } catch (e) {}
})();
