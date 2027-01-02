/* نافذة «حل السؤال»: تُفتح بزر ✓ الذي يظهر بجانب كل سؤال بعد التصحيح.
   لا تكتب نصًّا جديدًا: الجواب من مفتاح الورقة (it.a)، وخطوات الحل من it.sol،
   وتوزيع الدرجات من it.points، كما هي في ملف الورقة نفسه.
   تُستعمل من ورقة الطبقة (overlay.js) ومن الورقة النصّية (paper.js). */
(function () {
  'use strict';
  if (window.MEX_SOLPANEL) return;

  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  var LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل', 'م', 'ن', 'س', 'ع'];
  var LATIN = 'ABCDEFGHIJKLMNOP';

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  /* الشكل داخل خيار: قد يكون مسارًا كاملًا أو مختصرًا بـ ill/. */
  function figPath(p) { return String(p == null ? '' : p).replace(/^\/?(?:shared\/)?(ill\/)/, 'shared/$1'); }
  function figHtml(f) { return f ? '<img class="soloptimg" src="./' + esc(figPath(f)) + '" alt="">' : ''; }

  function close() {
    var d = document.querySelector('.solpop');
    if (d && d.parentNode) d.parentNode.removeChild(d);
    document.removeEventListener('keydown', escKey);
  }
  function escKey(e) { if (e.key === 'Escape') close(); }

  /* cfg = { n: رقم السؤال المعروض، it: المفردة، digits: 'ar'|'en'، rich: دالة تنسيق النص } */
  function open(cfg) {
    cfg = cfg || {};
    var it = cfg.it || {};
    var en = cfg.digits === 'en';
    var dg = en ? String : toAr;
    var letter = en ? function (i) { return LATIN.charAt(i) || String(i + 1); }
                    : function (i) { return LETTERS[i] || String(i + 1); };
    var rich = cfg.rich || function (v) {
      return (window.MEX_MATH && window.MEX_MATH.sentence) ? window.MEX_MATH.sentence(v) : esc(v);
    };
    close();

    var dlg = document.createElement('div');
    dlg.className = 'solpop';

    var h = '<div class="solcard" dir="rtl" role="dialog" aria-modal="true" aria-label="حل السؤال">';
    h += '<button type="button" class="solx" aria-label="إغلاق">×</button>';
    h += '<h4 class="solh">حل السؤال ' + dg(cfg.n) + '</h4>';

    var opts = Array.isArray(it.o) ? it.o : [];
    if (opts.length && it.a != null) {
      var o = opts[+it.a];
      var optHtml = (o && typeof o === 'object') ? (figHtml(o.f) + (o.t != null ? esc(o.t) : '')) : rich(o == null ? '' : String(o));
      h += '<p class="solans"><b>الجواب الصحيح:</b> <span class="solopt">(' + esc(letter(+it.a)) + ') ' + optHtml + '</span></p>';
    } else if (!opts.length) {
      h += '<p class="solans"><b>إجابة كتابية</b> — تُصحَّح يدويًا.</p>';
    }

    /* مواد اللغات والأدب: لا «خطوات حل» — الشرح وحده يكفي (قرار الأستاذ ٣١ ديسمبر) */
    var LANG = /العربية|الإنجليزية|الفرنسية|الألمانية|الصينية|الدراسات الاجتماعية|التربية الإسلامية|الجغرافيا|التاريخ|الحضارة|هذا وطني|العالم من حولي|المهارات|الفنون|الرياضة/;
    var isLang = LANG.test(String(cfg.subject || ''));
    /* الشرح المؤلَّف أولًا، ثم خطوات مفتاح الوزارة */
    if (it.e && String(it.e).trim()) {
      h += '<h5 class="solsub">الشرح</h5><p class="solexp">' + rich(String(it.e)) + '</p>';
    }
    var steps = (!isLang && it.sol && it.sol.length) ? it.sol : [];
    if (steps.length) {
      h += '<h5 class="solsub">خطوات الحل</h5><ol class="solsteps">';
      steps.forEach(function (s) { h += '<li>' + rich(s) + '</li>'; });
      h += '</ol>';
    }

    if (it.points && it.points.length) {
      var tot = 0;
      h += '<h5 class="solsub">توزيع الدرجات</h5><ul class="solmarks">';
      it.points.forEach(function (p) {
        var m = +((p && p.m) || 0); tot += m;
        h += '<li><span class="solm">' + dg(m) + '</span><span class="solt">' + rich((p && p.t) == null ? '' : p.t) + '</span></li>';
      });
      h += '</ul><p class="solsum">المجموع: ' + dg(tot) + ' ' +
        (tot === 1 ? 'درجة' : (tot === 2 ? 'درجتان' : 'درجات')) + '</p>';
    }

    if (!steps.length && !(it.points && it.points.length) && !(it.e && String(it.e).trim())) {
      h += '<p class="solnone">لا يوجد شرح مخزّن لهذا السؤال في ملف الورقة.</p>';
    }
    h += '</div>';

    dlg.innerHTML = h;
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || (e.target.classList && e.target.classList.contains('solx'))) close();
    });
    document.addEventListener('keydown', escKey);
    document.body.appendChild(dlg);
  }

  window.MEX_SOLPANEL = { open: open, close: close };
})();
