/* ============================================================
   Ministry-shape paper view for subject papers (My Exams).
   Renders a paper from window.PAPERS[<id>] (see papers/README.md):
   figures inside a question (item fields f + fc, the same names the
   unit-test page uses), written-answer items, a mark on every item in
   the margin, and the paper total.
   Used only by paper.html; no existing page loads this file.
   ============================================================ */
(function () {
  'use strict';
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  var LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل', 'م', 'ن', 'س', 'ع', 'ف', 'ص', 'ق', 'ر', 'ش', 'ت', 'ث', 'خ', 'ذ', 'ض', 'ظ', 'غ'];
  var LATIN = 'ABCDEFGHIJ';
  /* حروف الخيارات: عربية للورق العربي، ولاتينية للورق الإنجليزي (P.lang === 'en').
     وإذا زاد عدد الخيارات على الحروف المعروفة يظهر رقم الخيار بدل كلمة undefined. */
  function letterAt(P, i) {
    if (P && P.lang === 'en') return LATIN.charAt(i) || String(i + 1);
    return LETTERS[i] || String(i + 1);
  }
  /* زر الرجوع: يرجع دائمًا إلى الصفحة الرئيسية للمادة (تبويباتها الثلاثة)،
     لا إلى التبويب الذي جاء منه الطالب. وإن لم تكن للورقة مادة، فصفحة الصف. */
  function paperBackHref(P) {
    if (P && P.grade && P.subject) {
      return './subject.html?grade=' + encodeURIComponent(P.grade) +
        '&subject=' + encodeURIComponent(P.subject) +
        '&term=' + encodeURIComponent(P.term || 1);
    }
    if (P && P.grade) return './grade.html?grade=' + encodeURIComponent(P.grade);
    return './index.html';
  }
  function numText(sample, n) { return isLatinText(sample) ? String(n) : toAr(n); }
  function isLatinText(t) { return !/[\u0600-\u06FF]/.test(String(t || '')); }
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  /* كلمة «درجة» بصيغتها الصحيحة: مفرد/مثنى/جمع، وللمجرور (بعد «بحد أقصى») صيغة تختلف في المثنى. */
  function markWord(n, genitive) {
    var v = Number(n);
    if (v === 1) return 'درجة';
    if (v === 2) return genitive ? 'درجتين' : 'درجتان';
    if (v > 2 && Math.floor(v) === v) return 'درجات';
    return 'درجة';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* تعبير رياضي بين [[ ]] يُطبع بترتيب LTR داخل جملة عربية، فيبقى «(٧-) + ٣» كما كُتب. */
  /* رياضيات النص: جذر بخط علوي يمتد فوق المُجذَّر، جذر تكعيبي برقم صغير، وأس مرتفع.
     تُطبَّق على نص مُهرَّب (بعد esc) فلا تُدخل وسومًا من عند الورقة.
     «√)» في أوراق الصح والخطأ ليست جذرًا: لا نلمسها. */
  /* داخل الأقواس: أرقام ورموز، ويُسمح بحروف عربية قصيرة (س، ص، ع) لا بكلمات مثل «عبارة». */
  function looksLikeRadicand(x) {
    if (!/[٠-٩0-9]/.test(x)) return false;
    if (!/^[\s٠-٩0-9٬,.+\-×÷\/^a-zA-Zء-ي]*$/.test(x)) return false;
    var words = x.split(/[\s+\-×÷\/^,٬]+/).filter(Boolean);
    return words.every(function (w) { return !/[ء-ي]{3,}/.test(w); });
  }
  function radHtml(x, idx) {
    return '<span class="rad" dir="ltr" style="direction:ltr;unicode-bidi:isolate"><span class="radsym">√</span>' + (idx ? '<span class="radidx">' + idx + '</span>' : '') +
      '<span class="radicand">' + x + '</span></span>';
  }
  function mathText(h) {
    var s = String(h == null ? '' : h);
    /* الأس أولًا — قبل عزل الأرقام — وإلا صار الأس داخل bdo فلم يُطابق أساسه. */
    s = s.replace(/([\u0621-\u064A]{1,6}|[A-Za-z]{1,8}|[٠-٩0-9]+(?:[٬,.][٠-٩0-9]+)*)\s*\^\s*\(([^()]{1,20})\)/g,
      '<span class="mexp" dir="ltr" style="direction:ltr;unicode-bidi:isolate"><span class="mbase">$1</span><sup>$2</sup></span>');
    s = s.replace(/([\u0621-\u064A]{1,6}|[A-Za-z]{1,8}|[٠-٩0-9]+(?:[٬,.][٠-٩0-9]+)*)\s*\^\s*([٠-٩0-9A-Za-zء-ي+\-]{1,8})/g,
      '<span class="mexp" dir="ltr" style="direction:ltr;unicode-bidi:isolate"><span class="mbase">$1</span><sup>$2</sup></span>');

    /* العزل أولًا: قبل تحويل √ و^ إلى وسوم، وإلا انقسمت المتتالية وصار ترتيبها تابعًا للسياق. */
    s = ltrMath(s);
    /* جذر تكعيبي بأقواس: ∛(...) */
    s = s.replace(/∛\s*\(([^()]{1,40})\)/g, function (m, x) { return radHtml(x, '3'); });
    /* جذر تربيعي بأقواس، فقط إذا كان داخل الأقواس رقمًا/رمزًا رياضيًا */
    s = s.replace(/√\s*\(([^()]{1,40})\)/g, function (m, x) { return looksLikeRadicand(x) ? radHtml(x, '') : m; });
    /* بلا أقواس: √ متبوعًا بأرقام متصلة (مع فواصل الآلاف) */
    s = s.replace(/∛\s*([٠-٩0-9]+(?:[٬,.][٠-٩0-9]+)*)/g, function (m, x) { return radHtml(x, '3'); });
    s = s.replace(/√\s*([٠-٩0-9]+(?:[٬,.][٠-٩0-9]+)*)/g, function (m, x) { return radHtml(x, ''); });
    /* الأس: الأساس والأسّ في وحدة واحدة معزولة، فلا ينفصل الأس عن أساسه
       ولا يُعرض الأساس مقلوبًا. الأساس: كلمة عربية أو لاتينية أو عدد. */
    return s;
  }
  /* المتتاليات الرياضية تُعرض بترتيب الكتابة من اليسار إلى اليمين:
     أرقام وπ و√ و÷ و× والسالب والأسس. يُطبَّق على النص وحده (خارج الوسوم)،
     ولا يلفّ حرفًا عربيًا أبدًا: bdo يقلب ترتيب الحروف أيضًا. */
  var MATH_RUN = /[٠-٩0-9\u066b\u066c\u06d4.,πΠ√∛÷×−+=^³²⁴⁵]+/g;
  function ltrMath(html) {
    return String(html == null ? '' : html).split(/(<[^>]*>)/).map(function (part) {
      if (part.charAt(0) === '<') return part;
      return part.replace(MATH_RUN, function (m) {
        if (!/[٠-٩0-9]/.test(m)) return m;
        return '<bdo dir="ltr">' + m + '</bdo>';
      });
    }).join('');
  }
  function richText(v) {
    /* محرّك الرياضيات أولًا إن كان محمّلًا، وإلا المنسّق القديم كما هو. */
    if (window.MEX_MATH) return window.MEX_MATH.sentence(v);
    return mathText(bdi(esc(v)));
  }
  /* نصّ المفردة في نموذج الإجابة: وسم الصورة المضمّنة {{img:...}} يُحذف،
     لأن موضعه في الورقة صورة لا نص. */
  function noImg(v) { return String(v == null ? '' : v).replace(/\{\{img:[^}]*\}\}/g, ' ').replace(/\s+/g, ' ').trim(); }
  function bdi(html) {
    return String(html == null ? '' : html).replace(/\[\[([^\]]+)\]\]/g, function (m, x) { return '<bdi dir="ltr" style="unicode-bidi:isolate-override">' + x + '</bdi>'; });
  }


  /* زر «مساعدة»: يظهر فقط للسؤال الموسوم بـ laws، ويفتح نافذة صغيرة بالقانون المطلوب.
     النصوص من lawsIndex في ملف الورقة نفسها؛ وصفحة القوانين تُفتح صورةً للتكبير. */
  function lawsBtn(it) {
    if (!it || !it.laws || !it.laws.length) return '';
    var n = it.laws.join(',');
    return '<button type="button" class="laws-help" data-laws="' + esc(n) + '">' +
      '<span aria-hidden="true">؟</span> مساعدة</button>';
  }
  function lawsPopup(nums) {
    var P = window.__MEX_PAPER__ || {};
    var idx = P.lawsIndex || [];
    var byN = {};
    idx.forEach(function (x) { if (x && x.n != null) byN[String(x.n)] = x; });
    var list = String(nums).split(',').map(function (x) { return String(x).trim(); }).filter(Boolean);
    var body = list.map(function (n) {
      var it = byN[n];
      if (!it) return '';
      return '<li><b>قانون ' + toAr(it.n) + ':</b> ' + richText(String(it.t || '')) + '</li>';
    }).join('');
    var pages = {};
    list.forEach(function (n) { if (byN[n] && byN[n].page) pages[byN[n].page] = 1; });
    var pageLinks = Object.keys(pages).map(function (pg) {
      return '<a class="laws-page" href="./' + esc(P.lawsPages && P.lawsPages[pg] ? P.lawsPages[pg] : ('shared/ill/' + (P.id || '') + '-laws-p' + pg + '.png')) +
        '" target="_blank" rel="noopener">صفحة القوانين ' + toAr(pg) + ' ‹</a>';
    }).join('');
    var dlg = document.createElement('div');
    dlg.className = 'laws-pop';
    dlg.innerHTML = '<div class="laws-card" role="dialog" aria-modal="true">' +
      '<button type="button" class="laws-x" aria-label="إغلاق">×</button>' +
      '<h4>القانون المطلوب</h4><ul>' + (body || '<li>لم أجد نص القانون في الورقة.</li>') + '</ul>' +
      (pageLinks ? '<div class="laws-links">' + pageLinks + '</div>' : '') + '</div>';
    document.body.appendChild(dlg);
    function close() { dlg.remove(); document.removeEventListener('keydown', esc2); }
    function esc2(e) { if (e.key === 'Escape') close(); }
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('laws-x')) close(); });
    document.addEventListener('keydown', esc2);
  }
  /* للفحص البصري فقط: ?lawsdemo=1 يفتح أول نافذة قوانين تلقائيًا */
  if (/[?&]lawsdemo=1/.test(location.search)) {
    setTimeout(function () { var b = document.querySelector('.laws-help'); if (b) b.click(); }, 900);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.laws-help');
    if (!b) return;
    e.preventDefault();
    lawsPopup(b.getAttribute('data-laws'));
  });


  /* زر المساعدة لكل سؤال موسوم، أيًّا كان نوع بطاقته (اختيار/كتابي/جدول/خريطة). */
  function addLawsButtons(P) {
    var map = {}, n = 0;
    (function walk(node) {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) { node.forEach(walk); return; }
      if (Array.isArray(node.items)) {
        node.items.forEach(function (it) { n++; if (it && it.laws && it.laws.length) map['i' + n] = it.laws.join(','); });
      }
      Object.keys(node).forEach(function (k) { if (k !== 'items' && typeof node[k] === 'object') walk(node[k]); });
    })(P.sections || []);
    Object.keys(map).forEach(function (k) {
      var fb = document.querySelector('[data-fb="' + k + '"]');
      if (!fb || fb.parentNode.querySelector('.laws-help[data-laws="' + map[k] + '"]')) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'laws-help';
      b.setAttribute('data-laws', map[k]);
      b.innerHTML = '<span aria-hidden="true">؟</span> مساعدة';
      fb.parentNode.insertBefore(b, fb.nextSibling);
    });
  }

  var app = document.getElementById('app');
  window.PAPERS = window.PAPERS || {};
  var bar = document.getElementById('bar');
  var pid = (new URLSearchParams(location.search).get('paper') || '').trim();

  function fail(msg) {
    if (app) app.innerHTML = '<div class="sheet"><p style="padding:24px;text-align:center;color:#8e1c1c;font-size:15px">' + esc(msg) + '</p></div>';
  }
  if (!/^[a-z0-9\-]{3,64}$/i.test(pid)) { fail('لم يتم تحديد اختبار. افتح هذه الصفحة من رابط الاختبار.'); return; }
  // ?draft=1 reads from shared/papers-draft/ so imported ministry papers stay
  // off the published list until they are finished.
  var isDraft = new URLSearchParams(location.search).get('draft') === '1';
  var sc = document.createElement('script');
  /* كل تحميل يحمل بصمة وقت: تصحيح ورقة يجب أن يصل فورًا، لا بعد انتهاء مدة التخزين المؤقت. */
  sc.src = './shared/' + (isDraft ? 'papers-draft/' : 'papers/') + pid + '.js?v=' + Date.now();
  sc.onerror = function () {
    fail('تعذّر تحميل هذا الاختبار الآن. أعد تحميل الصفحة بعد قليل.');
  };
  sc.onload = function () {
    var P = (window.PAPERS || {})[pid];
    window.__MEX_PAPER__ = P;
    if (!P) { fail('لم أجد هذا الاختبار: ' + pid); return; }
    /* وضع «صورة + طبقة»: الورقة الأصلية كما هي، وفوقها طبقة تفاعلية. يُستعمل فقط
       إذا كانت للورقة صفحات مصوّرة في P.overlay.pages. غير ذلك يبقى البناء النصّي كما هو. */
    if ((/[?&]img=1/.test(location.search) || (P.overlay && P.overlay.pages && P.overlay.pages.length)) && !/draft/.test(location.search)) {
      overlayMode(P); return;
    }
    boot(P);
  };
  sc.onerror = function () { fail('لم أجد هذا الاختبار: ' + pid); };
  document.head.appendChild(sc);

  // ترتيب الخيارات: ترتيب ثابت يُشتق من نص السؤال، فيتبدّل موضع الخيار الصحيح معه.
  // الدرجات المذكورة هنا فقط تُبدَّل، حتى تُضاف كل درجة في التزامها المستقل.
  var SHUFFLE_GRADES = { 11: true };
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function shuffleOptions(P) {
    /* ورقة وزارة سابقة: نسخة بنيوية مطابقة، فلا خلط للخيارات نصًّا ولا صورةً.
       الخلط يبقى للاختبارات التجريبية التي نؤلفها. */
    if (P.type === 'moe') return;
    if (P.keepOptionOrder || !SHUFFLE_GRADES[P.grade]) return;
    (P.sections || []).forEach(function (sec) {
      (sec.items || []).forEach(function (it) {
        if (!it.o || it.o.length !== 4 || it.a == null) return;
        /* الخيارات المصوّرة لا تُخلط أبدًا: حرف الخيار على الشاشة يجب أن يطابق حرف ورقة الوزارة. */
        if (it.o.some(function (o) { return o && typeof o === 'object' && o.f; })) return;
        var h = hashStr(String(it.q || ''));
        var target = h % 4;                       // موضع الخيار الصحيح في الترتيب الجديد
        var rest = [];
        for (var i = 0; i < 4; i++) if (i !== it.a) rest.push(i);
        var seed = h >>> 8;
        for (var j = rest.length - 1; j > 0; j--) {   // ترتيب ثابت للخيارات المشتِّتة
          seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
          var k = seed % (j + 1);
          var t = rest[j]; rest[j] = rest[k]; rest[k] = t;
        }
        var out = [], r = 0, posOf = {};
        for (var pos = 0; pos < 4; pos++) { var src = (pos === target ? it.a : rest[r++]); posOf[src] = pos; out.push(it.o[src]); }
        it.o = out;
        it.a = target;
        if (it.accept) it.accept = it.accept.map(function (x) { return posOf[x]; }).filter(function (x) { return x != null; });
      });
    });
  }
  /* accept: أرقام خيارات إضافية تُحتسب صحيحة (opt-in). الافتراضي: a وحده. */
  function acceptIdx(rec, i) {
    if (i == null) return false;
    if (i === rec.a) return true;
    return !!(rec.accept && rec.accept.indexOf(i) >= 0);
  }
  /* لمس صورة شكل يفتحها بحجم كامل (شبكة صور A–F تبقى صغيرة على شاشة الهاتف). */
  (function () {
    var ov = null;
    function close() { if (ov) ov.classList.remove('on'); }
    document.addEventListener('click', function (e) {
      var img = e.target && e.target.closest ? e.target.closest('.pfig img') : null;
      if (!img) return;
      e.preventDefault();
      if (!ov) {
        ov = document.createElement('div');
        ov.className = 'figzoom';
        var b = document.createElement('button');
        b.className = 'fzclose'; b.type = 'button'; b.textContent = 'إغلاق';
        ov.appendChild(b);
        var big = document.createElement('img');
        big.alt = '';
        ov.appendChild(big);
        document.body.appendChild(ov);
        ov.addEventListener('click', function (ev) { if (ev.target === ov || ev.target === b) close(); });
      }
      ov.querySelector('img').src = img.getAttribute('src');
      ov.classList.add('on');
      ov.scrollTop = 0; ov.scrollLeft = 0;
    }, true);
  })();

  function overlayMode(P) {
    function go() {
      if (window.MEX_OVERLAY) { window.MEX_OVERLAY.load(app, P); return; }
      fail('تعذّر تحميل طبقة الاختبار. أعد تحميل الصفحة.');
    }
    var css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = './shared/overlay.css?v=3';
    document.head.appendChild(css);
    if (window.MEX_OVERLAY) { go(); return; }
    var js = document.createElement('script');
    js.src = './shared/overlay.js?v=cc8686d2';
    js.onload = go;
    js.onerror = go;
    document.head.appendChild(js);
  }

  function boot(P) {
    shuffleOptions(P);
    document.body.classList.add('pid-' + pid);
    /* revision: إصدار الورقة داخل مفتاح التخزين، حتى تبدأ النسخة المعاد بناؤها نظيفة دون مسح محاولات الأوراق القديمة. */
    var SKEY = 'myexams-paper-v1:' + pid + (P.revision && Number(P.revision) !== 1 ? ':r' + P.revision : '');
    var state = { c: {}, t: {}, k: {}, m: {}, done: false, key: /[?&]key=1\b/.test(location.search) };
    try { var raw = localStorage.getItem(SKEY); if (raw) { var o = JSON.parse(raw); for (var k in o) state[k] = o[k]; } } catch (e) { }
    function save() { try { localStorage.setItem(SKEY, JSON.stringify(state)); } catch (e) { } }

    var figs = {}, figN = 0, num = 0, meta = [], total = 0, teacherMarks = 0, allItems = [];

    /* بعض الأوراق تكتب «الشكل (٣): …» في تعليق الصورة، والمحرّك يضيف البادئة بنفسه:
       نحذف البادئة من التعليق فقط إن كانت موجودة، ويبقى المحرّك هو من يطبعها دائمًا. */
    function stripFigCap(cap) {
      return String(cap == null ? '' : cap)
        .replace(/^\s*(?:الشكل|شكل|Figure|Fig\.?)\s*\(?\s*[٠-٩0-9]+\s*\)?\s*[:\-–—.]?\s*/, '')
        .trim();
    }
    /* بعض الأوراق تكتب مسار الشكل «ill/x.svg» بدل «shared/ill/x.svg»، فنصحّحه هنا. */
    function figPath(p) { p = String(p == null ? '' : p); return p.replace(/^\/?(?:shared\/)?(ill\/)/, 'shared/$1'); }
    function figHtml(path, n, cap, w, label, marks, noCap) {
      path = figPath(path);
      var cc = stripFigCap(cap);
      /* اسم الشكل: تجاوز اختياري من الورقة (figLabel مثل «الجدول ١-٥») وإلا «الشكل (n)». */
      var enFig = (P.lang === 'en');
      var figName = label ? richText(label) : (esc(P.figLabel || (enFig ? 'Figure' : 'الشكل')) + ' (' + (enFig ? n : toAr(n)) + ')');
      /* الشكل العريض اختياري لكل شكل: يُفعّل فقط إذا طلبه مؤلف الورقة صراحةً (imgWidth ≥ 480 أو wide:true). */
      var wideW = parseInt(w, 10) || 0;
      var wide = (w === 'wide') || wideW >= 480;
      /* نسخة الشكل من بصمة محتواه (shared/fig-versions.js): الشكل المصحَّح يُجلب فورًا
         بدل أن يبقى قديمًا في الكاش أربع ساعات. */
      var fv = (window.FIG_VERS && window.FIG_VERS[path]) || '';
      /* رموز الشكل (أ/ب/ج/د أو ١/٢/٣) تُرسم في HTML فوق الصورة، لا داخل الصورة:
         تبقى واضحة عند الطباعة وتُطابق نص السؤال. marks = [[الرمز, س%, ص%], ...] */
      var marksHtml = '';
      if (marks && marks.length) {
        marks.forEach(function (mk) {
          var lbl = mk[0], mx = parseFloat(mk[1]), my = parseFloat(mk[2]);
          if (isNaN(mx) || isNaN(my)) return;
          marksHtml += '<span class="fmark" style="left:' + mx + '%;top:' + my + '%">' + esc(lbl) + '</span>';
        });
      }
      var boxCls = 'svgbox' + (marksHtml ? ' figov' : '');
      return '<figure class="pfig' + (wide ? ' fig-wide' : '') + (appxMode ? ' fig-appx' : '') + '"><span class="' + boxCls + '"><img src="./' + esc(path) + (fv ? '?v=' + fv : '') + '" alt="' + esc(cc || 'شكل') + '" style="display:block;max-width:' + (appxMode ? '100%' : (wide ? 620 : (wideW || 340)) + 'px') + ';width:100%;height:auto">' + marksHtml + '</span>' +
        (noCap ? '' : '<figcaption>' + figName + (cc ? ': ' + richText(cc) : '') + '</figcaption>') + '</figure>';
    }
    /* خطّ تحت كلمة داخل النص: __الكلمة__ تُطبع <u>الكلمة</u>. لا أثر لها في نصّ لا يستعملها. */
    function oneUnder(s) {
      /* سطر جديد داخل نصّ المفردة يبقى سطرًا على الورقة: خيارات A/B وغيرها تُطبع كل واحدة في سطرها. */
      return mathText(bdi(esc(s)).replace(/__([^_]+)__/g, '<u>$1</u>')).replace(/\r?\n/g, '<br>');
    }
    /* صورة داخل النص: {{img:shared/ill/x.png}} تُطبع صورةً في موضعها (للآيات الكريمة التي لا خط لها). */
    function under(s) {
      var raw = String(s == null ? '' : s);
      if (raw.indexOf('{{img:') === -1) return oneUnder(raw);
      var pieces = raw.split(/\{\{img:([^}]+)\}\}/);
      var out = '';
      for (var i = 0; i < pieces.length; i++) {
        out += (i % 2) ? '<img class="qinline" src="./' + esc(pieces[i].trim()) + '" alt="">' : oneUnder(pieces[i]);
      }
      return out;
    }
    function textHtml(t) {
      var h = '<div class="ptext">';
      if (t.title) h += '<h3 class="ptt">' + esc(t.title) + '</h3>';
      /* body مصفوفة سطور؛ نقبل نصًّا واحدًا أيضًا بدل أن تفشل الورقة كلها بصفحة فارغة. */
      var tbody = typeof t.body === 'string' ? [t.body] : (t.body || []);
      tbody.forEach(function (p) {
        if (Array.isArray(p)) h += '<p class="pverse"><span>' + under(p[0]) + '</span><span>' + under(p[1]) + '</span></p>';
        else h += '<p class="ppara">' + under(p) + '</p>';
      });
      if (t.source) h += '<p class="psrc">' + under(t.source) + '</p>';
      if (t.note) h += '<p class="ptn">' + under(t.note) + '</p>';
      if (t.wordBox) h += '<div class="ptn" style="border:1px solid;padding:8px"><b>' + esc(t.wordBox.title) + '</b><p>' + esc(t.wordBox.text) + '</p></div>';
      return h + '</div>';
    }
    function audioHtml(a) {
      var src = typeof a === 'string' ? a : a.src;
      var label = (typeof a === 'object' && a.label) || 'تسجيل الاستماع';
      var note = (typeof a === 'object' && a.note) || '';
      /* رابط مطلق (تسجيل الوزارة) يبقى كما هو؛ المسار النسبي يُبنى على جذر الموقع. */
      var abs = /^(?:https?:)?\/\//i.test(String(src || ''));
      var url = abs ? String(src) : ('./' + src);
      return '<div class="paudio noprint"><audio controls preload="metadata" src="' + esc(url) + '"></audio>' +
        '<span class="palab">' + esc(label) + '</span>' +
        (note ? '<span class="panote">' + esc(note) + '</span>' : '') + '</div>';
    }
    /* قسم استماع بلا ملف صوت (الوزارة لم تنشر التسجيل): تنبيه واضح للطالب. */
    function listenMissingHtml(P, sec) {
      var round = (P && (P.round || P.session)) || '';
      /* ورقة وزارية: نسبة النشر للوزارة. ورقة من عندنا (trial/unit/train/...): صياغة محايدة بلا أي ادّعاء عن نسخة وزارية. */
      var isMoe = !P || P.type === 'moe';
      /* لا ننسب عدم النشر للوزارة إلا بنص منها؛ الصيغة الافتراضية: ما عندنا تسجيل مطابق متحقَّق منه. */
      var head = 'لا يتوفر حاليًا تسجيل صوتي مطابق لأسئلة هذا القسم';
      var own = sec && sec.audioNote;
      var why = own ? String(own) : (isMoe
        ? ('الأسئلة مثبتة كما في الورقة الوزارية' + (round ? (' (' + round + ')') : '') + '، ولا نشغّل تسجيلًا غير متحقَّق.')
        : 'الأسئلة كاملة كما هي.');
      var tail = '';
      var sp = sec && sec.scriptPdf;
      var ssrc = sp ? (typeof sp === 'string' ? sp : sp.src) : '';
      var slab = (sp && typeof sp === 'object' && sp.label) || 'افتح نص الاستماع الرسمي (PDF)';
      var link = ssrc ? '<a class="plisten-script" href="' + esc(ssrc) + '" target="_blank" rel="noopener">' + esc(slab) + '</a>' : '';
      return '<div class="plisten-missing noprint" role="note">' +
        '<b>' + head + '</b>' +
        '<span>' + esc(why + tail) + '</span>' +
        link +
        '</div>';
    }
    /* شكل ملحق (جدول دوري، ملحق قوانين) ليس سؤالًا: لا درجة له، فلا يُحسب في المجموع. */
    function isAppendixFig(it) {
      if (!it || !it.f || it.o) return false;
      if ((it.parts && it.parts.length) || (it.subItems && it.subItems.length)) return false;
      if (it.rows && it.rows.length) return false;
      return it.kind === 'table' || /ملحق|مرفق/.test(String(it.q || ''));
    }
    /* درجة البند: صريحة، أو مجموع أبنائه (وهم قد يتداخلون)، أو مجموع نقاطه، أو درجة واحدة. */
    function partMarks(p) {
      if (!p) return 0;
      if (p.m != null) return +p.m;
      var kids = (p.parts && p.parts.length) ? p.parts : ((p.subItems && p.subItems.length) ? p.subItems : null);
      if (kids) return kids.reduce(function (a, x) { return a + partMarks(x); }, 0);
      if (p.points && p.points.length) return p.points.reduce(function (a, x) { return a + (+x.m || 0); }, 0);
      return 0;
    }
    function marks(it) {
      var ps = it.subItems || it.parts;
      if (ps) return ps.reduce(function (a, p) { return a + partMarks(p); }, 0);
      if (it.m != null) return +it.m;
      return isAppendixFig(it) ? 0 : 1;
    }
    function areaHtml(k, lines) {
      var n = Math.max(2, lines);
      return '<div class="wr"><div class="rules"></div><textarea data-area="' + k + '" rows="' + n + '" style="height:' + (n * 30 + 4) + 'px" placeholder="' + (P.lang === 'en' ? 'Write your answer here' : 'اكتب إجابتك هنا') + '"></textarea></div>';
    }
    function pointLis(pts, prefix) {
      return pts.map(function (p, idx) {
        var pk = prefix + '.p' + idx;
        return '<li><input type="checkbox" data-pt="' + pk + '"><span class="mp">[' + toAr(p.m) + ']</span><span class="mt">' + bdi(esc(p.t)) + '</span></li>';
      }).join('');
    }
    function srcTag(it) {
      var t = [];
      if (it && it.pg) t.push('كتاب ص ' + toAr(it.pg));
      if (it && it.lv) t.push(it.lv);
      return t.length ? ' · ' + esc(t.join(' · ')) : '';
    }
    /* شكل من نموذج الوزارة داخل نموذج الإجابة: يظهر مع النقاط ولا يغيّر أي درجة. */
    function keyFigHtml(it) {
      return (it && it.keyFig) ? '<li class="kfigli"><img class="kfig" src="./' + esc(it.keyFig) + '" alt=""></li>' : '';
    }
    /* شرح الحل: يظهر مع نموذج الإجابة بعد أن يحلّ الطالب ويضغط «صحّح».
       حقول الورقة: sol = خطوات الحل بالترتيب، wo = سبب خطأ كل بديل بترتيب الخيارات (الفهرس الصحيح يُترك فارغًا). */
    function solHtml(it, key) {
      if (!it || (!(it.sol && it.sol.length) && !(it.wo && it.wo.length))) return '';
      var h = '<div class="sol" data-sol="' + key + '"><h5>' + esc(it.solTitle || 'شرح الحل') + '</h5>';
      if (it.sol && it.sol.length) {
        h += '<ol class="ssteps">' + it.sol.map(function (x) { return '<li>' + richText(x) + '</li>'; }).join('') + '</ol>';
      }
      var wrong = '';
      if (it.wo && it.wo.length) {
        it.wo.forEach(function (x, i) {
          if (x == null || x === '') return;
          wrong += '<li><span class="mp">' + esc(letterAt(P, i)) + '.</span><span class="mt">' + richText(x) + '</span></li>';
        });
      }
      if (wrong) h += '<p class="swh">لماذا البدائل الأخرى خطأ:</p><ul class="swhy">' + wrong + '</ul>';
      return h + '</div>';
    }
    function modelHtml(key, m, pts, rec, it) {
      if (!pts || !pts.length) return '';
      pts.forEach(function (p, idx) { rec.points.push({ key: key + '.p' + idx, m: p.m }); });
      return '<div class="model" data-model="' + key + '"><h4><span>نموذج الإجابة</span><small>' + toAr(m) + ' ' + markWord(m) + srcTag(it) + '</small></h4><ul>' + keyFigHtml(it) + pointLis(pts, key) +
        (it && it.cap != null ? '<li class="note capnote">بحد أقصى ' + toAr(it.cap) + ' ' + markWord(it.cap, true) + ': تُقبل جميع النقاط أعلاه وتُحتسب ' + toAr(it.cap) + ' فقط، كما في نموذج الوزارة.</li>' : '') +
        '<li class="note">علّم النقاط التي حقّقتها في إجابتك لتُحسب درجتك.</li>' + (it && it.keyNote ? '<li class="note knote">' + richText(it.keyNote) + '</li>' : '') + '</ul>' + solHtml(it, key) + '</div>';
    }
    function modelHtmlParts(key, m, parts, it) {
      var h = '<div class="model" data-model="' + key + '"><h4><span>نموذج الإجابة</span><small>' + toAr(m) + ' ' + markWord(m) + srcTag(it) + '</small></h4><ul>' + keyFigHtml(it);
      /* الأجزاء المتداخلة: كل بند أب يُطبع ثم أبناؤه بنقاطهم، وإلا ضاع تصحيح المستوى الثاني. */
      function walkParts(list, prefix, depth) {
        list.forEach(function (p, pi) {
          var kk = prefix + '.q' + pi;
          var label = depth === 0 ? esc(noImg(p.t)) : '(' + toAr(pi + 1) + ') ' + esc(noImg(p.t));
          h += '<li class="ph' + (depth > 0 ? ' ph-sub' : '') + '">' + label + '</li>';
          if (p.parts && p.parts.length) walkParts(p.parts, kk, depth + 1);
          else h += pointLis(p.points || [], kk);
        });
      }
      walkParts(parts, key, 0);
      h += '<li class="note">علّم النقاط التي حقّقتها في إجابتك لتُحسب درجتك.</li>' + (it && it.keyNote ? '<li class="note knote">' + richText(it.keyNote) + '</li>' : '') + '</ul>' + solHtml(it, key) + '</div>';
      return h;
    }

    /* أسئلة الصور: ورقة الوزارة فيها ثلاث صور ودائرة فوق كل صورة (الدوائر مرسومة داخل الصورة).
       الاختيار يصير بالضغط على الصورة نفسها، وما تُطبع خيارات نصّية تحتها. */
    /* مفردة «اختر الصورة»: شكل + خيارات حروف فقط. تُرسم بدوائر فوق الصور بدل قائمة حروف. */
    function isPicItem(it) {
      if (!it || !it.f || it.picOpts === false) return false;
      if (!Array.isArray(it.o) || !it.o.length) return false;
      if (!it.o.every(function (t) { var s = (t && typeof t === 'object') ? String(t.t || '') : String(t); return /^[A-Za-z]$/.test(s.trim()); })) return false;
      return true;
    }
    /* صف حروف تحت ورقة الصور: التلميذ يظلّل حرفًا واحدًا لكل بند (A–F). */
    function letterRowHtml(it, key, letters) {
      var out = '<div class="lrow" dir="ltr">';
      letters.forEach(function (L, i) {
        var idx = it.o.indexOf(L);
        var val = idx >= 0 ? idx : (1000 + i);
        out += '<label class="popt lcell" data-item="' + key + '" data-opt="' + val + '"><input type="radio" name="' + key + '" value="' + val + '"><span class="bub"></span><span class="ol">' + esc(L) + '</span></label>';
      });
      out += '</div><div class="fb" data-fb="' + key + '"></div>' + lawsBtn(it);
      return out;
    }
    /* صور الخيارات في اختباراتنا التجريبية تُطبع بدوائر فارغة بلا حروف، فيتعذّر على الطالب
       أن يعرف أي صورة «ب». نضع حروف الخيارات على الصورة في صفّ واحد بمحاذاة كل صورة.
       أوراق الوزارة لا تُلمس هنا: حروفها مطبوعة داخل صورتها أو تُعطى مواضعها صراحةً (fa). */
    function autoPicMarks(it) {
      if (!Array.isArray(it.o) || !it.o.length) return null;
      if (P.type === 'moe') return null;
      var n = it.o.length;
      if (n < 2 || n > 8) return null;
      var arabic = /[\u0600-\u06FF]/.test(String(it.o[0]));
      var out = [];
      for (var i = 0; i < n; i++) {
        var x = arabic ? (n - i - 0.5) * 100 / n : (i + 0.5) * 100 / n;
        out.push([String(it.o[i]), Math.round(x * 10) / 10, 10]);
      }
      return out;
    }
    function picRowHtml(it, key, m) {
      var path = figPath(it.f);
      var fv = (window.FIG_VERS && window.FIG_VERS[path]) || '';
      var w = parseInt(it.imgWidth, 10) || 480;
      var out = '<div class="picset" style="max-width:' + w + 'px">';
      out += '<img src="./' + esc(path) + (fv ? '?v=' + fv : '') + '" alt="' + esc(it.alt || '') + '">';
      /* مواضع الدوائر: إن كانت الورقة تعرف مواضع الحروف (fa) نستعملها كما هي،
         وإلا نقسم الصورة صفًّا واحدًا بالتساوي (صور الوزارة الثلاث). */
      if (Array.isArray(it.fa) && it.fa.length) {
        it.fa.forEach(function (mk, fi) {
          var lbl = String(mk[0]), idx = it.o.indexOf(lbl);
          /* صورة مشتّتة (حرف غير موجود في الخيارات): قيمتها خارج المدى فتُحتسب خطأ دائمًا. */
          var val = idx >= 0 ? idx : (1000 + fi);
          out += '<label class="pcell fa" data-item="' + key + '" data-opt="' + val + '" style="left:' + mk[1] + '%;top:' + mk[2] + '%">' +
            '<input type="radio" name="' + key + '" value="' + val + '"><span class="pdot"></span></label>';
        });
      } else {
        it.o.forEach(function (t, oi) {
          out += '<label class="pcell" data-item="' + key + '" data-opt="' + oi + '" style="left:' + (oi * 100 / it.o.length) + '%;width:' + (100 / it.o.length) + '%">' +
            '<input type="radio" name="' + key + '" value="' + oi + '"><span class="pdot"></span></label>';
        });
      }
      out += '</div><div class="fb" data-fb="' + key + '"></div>' + lawsBtn(it);
      if (it.a != null && it.o && it.o[it.a] != null) {
        var lbl2 = (it.optionLabels && it.optionLabels[it.a] != null) ? it.optionLabels[it.a] : letterAt(P, it.a);
        out += '<div class="model" data-model="' + key + '"><h4><span>الإجابة الصحيحة</span><small>[' + numText(it.q, m) + ']</small></h4><ul><li><span class="mp">' + esc(lbl2) + '.</span></li></ul></div>';
      }
      return out;
    }
    function mcqHtml(it, key, m) {
      var out = '';
      function optionLabel(i) { return it.optionLabels && it.optionLabels[i] != null ? esc(it.optionLabels[i]) : letterAt(P, i); }
      function rawLabel(i) { return it.optionLabels && it.optionLabels[i] != null ? String(it.optionLabels[i]) : String(letterAt(P, i)); }
      /* بعض الأوراق تحمل حرف البديل داخل نصّه («أ- رجب») وبعضها لا؛ نحذفه فقط إن طابق حرف البديل نفسه. */
      function optBody(t, i) {
        var s = String(t == null ? '' : t);
        var lab = rawLabel(i).trim();
        var m = s.match(/^\s*([^\s\-\u2013\u2014.)]{1,3})\s*[-\u2013\u2014.)]\s*/);
        if (m && m[1] === lab) s = s.slice(m[0].length);
        return s;
      }
      /* البديل قد يكون نصًّا، أو كائنًا {t, f}: نصًّا وصورة (أو صورة وحدها). صورة البديل تُرسم فوق نصّه. */
      function optText(t) { return t && typeof t === 'object' ? (t.t == null ? '' : String(t.t)) : String(t == null ? '' : t); }
      function optFig(t) { return t && typeof t === 'object' && t.f ? figPath(t.f) : null; }
      function optFigHtml(t) { var f = optFig(t); return f ? '<img class="optimg" src="./' + esc(f) + '" alt="">' : ''; }
      /* خيارات مصوّرة بلا نص (optText فارغ): لا تُعتبر لاتينية، وإلا انقلب ترتيب الخيارات إلى LTR
         فصار «أ» على اليسار بدل اليمين في أوراق الوزارة. */
      out += '<div class="popts' + (it.compactOpts ? ' popts-row' : '') + '"' + (String(optText(it.o[0])).trim() && isLatinText(optText(it.o[0])) ? ' dir="ltr"' : '') + '>';
      it.o.forEach(function (t, oi) {
        var txt = optText(t);
        out += '<label class="popt' + (optFig(t) ? ' popt-fig' : '') + '"' + (String(txt).trim() && isLatinText(txt) ? ' dir="ltr"' : '') + ' data-item="' + key + '" data-opt="' + oi + '"><input type="radio" name="' + key + '" value="' + oi + '"><span class="bub"></span>' + (isLatinText(txt) && String(txt).trim().length === 1 && String(txt).trim().toUpperCase() === String(optionLabel(oi)).trim().toUpperCase() ? '' : '<span class="ol">' + optionLabel(oi) + '.</span>') + '<span class="ofig">' + optFigHtml(t) + (txt ? under(optBody(txt, oi)) : '') + '</span></label>';
      });
      out += '</div><div class="fb" data-fb="' + key + '"></div>' + lawsBtn(it);
      if (it.a != null && it.o && it.o[it.a] != null) {
        var accAlts = (it.accept || []).filter(function (x) { return x !== it.a && it.o[x] != null; });
        var accNote = accAlts.length ? '<p class="pacc">مفتاح الوزارة يذكر إجابة واحدة، وتُحتسب أيضًا: ' + accAlts.map(function (x) { return optionLabel(x) + '. ' + under(optBody(optText(it.o[x]), x)); }).join(' / ') + '</p>' : '';
        out += '<div class="model" data-model="' + key + '"><h4><span>الإجابة الصحيحة</span><small>[' + numText(it.q, m) + ']</small></h4><ul><li><span class="mp">' + optionLabel(it.a) + '.</span>' + optFigHtml(it.o[it.a]) + '<span class="mt">' + bdi(esc(optText(it.o[it.a]))) + '</span></li>' + (it.keyNote ? '<li class="note">' + richText(it.keyNote) + '</li>' : '') + '</ul>' + accNote + solHtml(it, key) + '</div>';
      }
      /* بند يُصحَّح من المعلم: نعرض له ما يترجّحه المحرّر موسومًا «مرجَّح» لا «مؤكَّد»، ليعرف المعلم أن الشكّ في المسح لا في الورقة. */
      else if (it.noKey && it.likely != null && it.o && it.o[it.likely] != null) {
        out += '<div class="model likely" data-model="' + key + '"><h4><span>الجواب المرجَّح</span><small>[' + numText(it.q, m) + ']</small></h4><ul><li><span class="mp">' + optionLabel(it.likely) + '.</span>' + optFigHtml(it.o[it.likely]) + '<span class="mt">' + bdi(esc(optText(it.o[it.likely]))) + '</span></li>' + (it.keyNote ? '<li class="note">' + richText(it.keyNote) + '</li>' : '') + '</ul></div>';
      }
      return out;
    }
    function tableHtml(it, key) {
      var out = '';
      /* جدول بلا رأس أو بلا صفوف لا يُسقط الورقة: نطبع ما في البيانات، وغياب الرأس عيب يُكشف في البناء. */
      var head = Array.isArray(it.head) ? it.head : [];
      var rows = Array.isArray(it.rows) ? it.rows : [];
      out += '<table class="ptab">' + (head.length ? '<thead><tr>' + head.map(function (h) { return typeof h === 'string' ? '<th>' + under(h) + '</th>' : '<th colspan="' + (+h.span || 1) + '">' + under(h.t) + '</th>'; }).join('') + '</tr></thead>' : '') + '<tbody>';
      rows.forEach(function (row, ri) {
        out += '<tr>';
        row.forEach(function (cell, ci) {
          if (typeof cell === 'string') { out += '<td class="lbl">' + under(cell) + '</td>'; return; }
          var ck = key + '.r' + ri + '.c' + ci;
          out += '<td' + (cell.span ? ' colspan="' + cell.span + '"' : '') + '>' + (cell.label ? '<span>' + under(cell.label) + '</span>' : '') + '<textarea rows="2" data-cell="' + ck + '" aria-label="فراغ"></textarea></td>';
        });
        out += '</tr>';
      });
      out += '</tbody></table>';
      return out;
    }

    var EN = isLatinText(P.h1 || '') || /الإنجليزية/.test(P.subject || '');
    function dg(n) { return EN ? String(n) : toAr(n); }
    var body = '';
    var appxMode = false; /* القسم الحالي قسم ملاحق: شكله يأخذ صفحة أفقية كاملة عند الطباعة */
    var cvFlat = false;
    var secMeta = [];
    P.sections.forEach(function (sec, si) {
      /* قسم بلا مفردات لا يُطبع: عنوان فارغ ودرجة صفر تشوّه الورقة. */
      if (!sec.items || !sec.items.length) return;
      var secM = sec.items.reduce(function (a, it) { return a + marks(it); }, 0);
      secMeta.push({ title: sec.title, m: secM, got: 0, first: num + 1, last: num + sec.items.length, allMcq: sec.items.every(function (x) { return !x.parts && !x.rows && x.o; }) });
      appxMode = (sec.items || []).some(isAppendixFig);
      var secEn = isLatinText(sec.title);
      var tmSec = !!sec.teacherMarked;
      body += '<div class="sect' + (sec.pageBreakBefore ? ' sbrk' : '') + (appxMode ? ' pappx' : '') + '"' + (secEn ? ' dir="ltr"' : '') + '><h2><span>' + esc(sec.title) + '</span><span class="sm">' + (secEn ? secM + ' marks' : toAr(secM) + ' ' + markWord(secM)) + '</span></h2>';
      if (sec.instruction) body += '<p class="ins">' + richText(sec.instruction) + '</p>';
      if (sec.text) body += textHtml(sec.text);
      if (sec.audio && (sec.audio.src || typeof sec.audio === 'string')) body += audioHtml(sec.audio);
      /* قسم استماع بلا تسجيل: تنبيه ظاهر مكان المشغّل، لا صفحة صامتة. */
      else if (sec.listen === true || /listening|استماع/i.test(String(sec.title || ''))) body += listenMissingHtml(P, sec);
      if (tmSec && sec.teacherNote) body += '<p class="ins tnote">' + esc(sec.teacherNote) + '</p>';
      var secPicLetters = null;
      (sec.items || []).forEach(function (x) {
        if (!secPicLetters && Array.isArray(x.fa) && x.fa.length) secPicLetters = x.fa.map(function (m) { return String(m[0]); });
      });
      sec.items.forEach(function (it) {
        num++;
        allItems.push(it);
        /* مفردة بجدول وأسئلة تحته (rows + subItems) تُعامل مكتوبةً لا جدولًا، وإلا اختفت أسئلتها. */
        var hasSub = !!(it.subItems && it.subItems.length);
        var key = 'i' + num, m = marks(it), kind = it.kind || (it.map ? 'map' : (it.o ? 'mcq' : (it.rows && !hasSub ? 'table' : 'written')));
        if (tmSec) teacherMarks += m; else total += m;
        var rec = { key: key, kind: kind, m: m, cap: it.cap, a: it.a, accept: it.accept, si: si, points: [] };
        var _itemStart = body.length;
        /* مستويان من الأجزاء (بند داخل بند): «١٣أ» تحته (١) و(٢). يُرسم ويُصحَّح بنفس القواعد،
           ودرجة البند الأب = مجموع أبنائه إن لم تُذكر صريحة. */
        function renderPartNode(cp, ck, depth, ordinal) {
          var kids = (cp.parts && cp.parts.length) ? cp.parts : ((cp.subItems && cp.subItems.length) ? cp.subItems : null);
          var cm = partMarks(cp);
          var label = depth === 0 ? under(cp.t || '') : ('<span class="pnum">(' + toAr(ordinal) + ')</span> ' + under(cp.t || ''));
          var out = '<div class="part' + (depth > 0 ? ' subpart' : '') + '"><p class="plabel">' + label + (cm > 0 ? ' <span class="pm2">(' + toAr(cm) + ')</span>' : '') + '</p>';
          if (cp.f) { if (figs[cp.f] === undefined) { figN++; figs[cp.f] = figN; } out += figHtml(cp.f, figs[cp.f], cp.fc, cp.wide === true ? 'wide' : cp.imgWidth, cp.figLabel || cp.figName, cp.fa); }
          if (kids) {
            kids.forEach(function (ch, ci) { out += renderPartNode(ch, ck + '.s' + ci, depth + 1, ci + 1); });
          } else if (Array.isArray(cp.o) && cp.o.length) {
            rec.choices = rec.choices || [];
            rec.choices.push({ key: ck, a: cp.a, m: cm, it: cp });
            out += mcqHtml(cp, ck, cm);
          } else {
            out += (cp.rows ? tableHtml(cp, ck) : areaHtml(ck, cp.lines || 3));
            (cp.points || []).forEach(function (pt, i) { rec.points.push({ key: ck + '.p' + i, m: pt.m }); });
          }
          out += '</div>';
          return out;
        }

        body += '<div class="pq' + (kind === 'mcq' ? '' : ' pqw') + (it.pageBreakBefore ? ' pbrk' : '') + '" id="' + key + '"><div class="pmk">' + (m > 0 && P.showItemMarks ? '<b>[' + numText(it.q, m) + ']</b>' : '') + '<span class="got" data-mk="' + key + '"></span></div><div class="pbody">';
        var qt = String(it.q || '');
        if (isLatinText(qt)) {
          /* لا نكرّر رقم السؤال إذا كان مكتوبًا في نص السؤال نفسه */
          var lead = qt.match(/^\s*\(?\s*(\d+)\s*[\)\.\-:]?\s*/);
          if (lead && +lead[1] === num) qt = qt.slice(lead[0].length);
        }
        /* paperNumber: رقم مطبوع من الورقة نفسها، و0 يخفي الرقم (نموذج الوزارة في الإنجليزية). */
        var qno = (it.paperNumber == null) ? numText(qt, num) : (Number(it.paperNumber) === 0 ? '' : dg(it.paperNumber));
        /* سطور شعر داخل المفردة: lines = [[صدر, عجز], ...] تُطبع قبل نص السؤال */
        if (Array.isArray(it.lines) && it.lines.length) {
          var lh = '<div class="ptext"><div class="pverse-wrap">';
          it.lines.forEach(function (pr) {
            if (!Array.isArray(pr)) return;
            lh += '<p class="pverse"><span>' + esc(pr[0] == null ? '' : pr[0]) + '</span><span>' + esc(pr[1] == null ? '' : pr[1]) + '</span></p>';
          });
          lh += '</div></div>';
          body += lh;
        }
        body += '<p class="pstem"' + (isLatinText(qt) ? ' dir="ltr"' : '') + '><span class="qno">' + qno + (qno === '' ? '' : ')') + '</span>' + under(qt) + '</p>';
        /* ملاحظة صغيرة أسفل نص المفردة (اختيارية): تُطبع رمادية صغيرة، ولا تُغيّر نص الورقة. */
        if (it.note) body += '<p class="pitemnote">' + esc(it.note) + '</p>';
        /* الخريطة ترسم شكلها داخل منطقة الضغط (.pmap) نفسها؛ لا نطبع الشكل مرتين. */
        if (it.f && kind !== 'map' && !it.picOpts && !isPicItem(it)) { if (figs[it.f] === undefined) { figN++; figs[it.f] = figN; } body += figHtml(it.f, figs[it.f], it.fc, it.wide === true ? 'wide' : it.imgWidth, it.figLabel || it.figName, it.fa); }

        if (kind === 'map') {
          var bx = (it.map && it.map.box) || [0, 0, 100, 100];
          body += '<div class="pmap" data-map="' + key + '"><img src="./' + esc(it.f) + '" alt="' + esc(it.fc || 'خريطة') + '">'
            + '<span class="mppin" data-pin="' + key + '"></span>'
            + '<span class="mpbox" data-box="' + key + '" style="left:' + bx[0] + '%;top:' + bx[1] + '%;width:' + (bx[2] - bx[0]) + '%;height:' + (bx[3] - bx[1]) + '%"></span></div>'
            + '<p class="mphint">اضغط على الخريطة لتحديد الموقع.</p>';
          body += modelHtml(key, m, it.points, rec, it);
        } else if (kind === 'mcq') {
          /* جدول المفردة يُرسم قبل خياراتها: مفردة اختيار من متعدد قد تحمل جدولًا (rows). */
          if (it.rows && it.rows.length) body += tableHtml(it, key + '.t');
          if (it.f && (it.picOpts || isPicItem(it))) {
            var pm = (Array.isArray(it.fa) && it.fa.length) ? it.fa : autoPicMarks(it);
            if (pm) {
              if (figs[it.f] === undefined) { figN++; figs[it.f] = figN; }
              body += figHtml(it.f, figs[it.f], '', it.imgWidth, null, pm, true);
              body += letterRowHtml(it, key, secPicLetters || pm.map(function (m) { return String(m[0]); }));
            } else body += picRowHtml(it, key, m);
          }
          else if (!it.f && secPicLetters && it.o && it.o.every(function (t) { var s2 = (t && typeof t === 'object') ? String(t.t || '') : String(t); return /^[A-Za-z]$/.test(s2.trim()); })) body += letterRowHtml(it, key, secPicLetters);
          else body += mcqHtml(it, key, m);
        } else if (kind === 'table' && !hasSub) {
          body += tableHtml(it, key);
          body += modelHtml(key, m, it.points, rec, it);
        } else {
          /* جدول المفردة يُرسم قبل مفرداتها الفرعية: مفردة مكتوبة قد تحمل جدولًا (rows)
             ثم أسئلة تحته، كما في أوراق الوزارة (مسار mcq يفعل ذلك أصلًا). */
          if (it.rows && it.rows.length) body += tableHtml(it, key + '.t');
          if (it.subItems && it.subItems.length) {
            rec.choices = [];
            body += '<div class="parts">';
            it.subItems.forEach(function (p, pi) {
              var pk = key + '.q' + pi;
              body += '<div class="part"><p class="plabel">' + under(p.t) + (+p.m > 0 ? ' <span class="pm2">(' + toAr(p.m) + ')</span>' : '') + '</p>';
              if (p.f) { if (figs[p.f] === undefined) { figN++; figs[p.f] = figN; } body += figHtml(p.f, figs[p.f], p.fc, p.wide === true ? 'wide' : p.imgWidth, p.figLabel || p.figName, p.fa); }
              if (p.o) {
                rec.choices.push({ key: pk, a: p.a, m: p.m, it: p });
                body += mcqHtml(p, pk, p.m);
              } else {
                body += (p.rows ? tableHtml(p, pk) : areaHtml(pk, p.lines || 3));
                body += modelHtml(pk, p.m, p.points, rec, p);
              }
              body += '</div>';
            });
            body += '</div>';
            /* ملاحظة المفردة الأم (keyNote) في مسار المفردات الفرعية: تُطبع في نموذج الإجابة،
               وإلا ضاع تصحيح الوزارة المسجَّل في الملف ولم يره المعلّم. */
            if (it.keyNote) body += '<div class="model" data-model="' + key + '.kn"><h4><span>ملاحظة</span></h4><ul><li class="note knote">' + richText(it.keyNote) + '</li></ul></div>';
          } else if (it.parts) {
            body += '<div class="parts">';
            it.parts.forEach(function (p, pi) {
              body += renderPartNode(p, key + '.q' + pi, 0, pi + 1);
            });
            body += '</div>' + modelHtmlParts(key, m, it.parts, it);
          } else {
            body += areaHtml(key + '.a', it.lines || 5);
            body += modelHtml(key, m, it.points, rec, it);
          }
        }
        /* حارس بناء: مفردة بأسئلة فرعية يجب أن تُطبع أسئلتها (ونقاط تصحيحها) في الورقة
           وفي نموذج الإجابة. أي إسقاط صامت يوقف الرسم بصوت عالٍ بدل ورقة ناقصة. */
        if (hasSub) {
          var seg = body.slice(_itemStart);
          if (seg.indexOf('class="parts"') === -1) throw new Error('PAPER: item ' + num + ' has subItems but none were printed (kind=' + kind + ')');
          if (it.keyNote && seg.indexOf('knote') === -1) throw new Error('PAPER: item ' + num + ' keyNote not printed');
          (it.subItems || []).forEach(function (p, pi) {
            if (p.points && p.points.length && seg.indexOf('data-model="' + key + '.q' + pi) === -1) throw new Error('PAPER: item ' + num + ' sub ' + (pi + 1) + ' model answer missing');
          });
        }
        body += '</div></div>';
        if (!tmSec) meta.push(rec);
      });
      /* كتلة داخل نموذج الإجابة فقط (sec.keyText): نص الاستماع للمعلّم أو نحوه.
         لا تظهر في ورقة الطالب، لأنها تُطبع داخل .model الذي يفتحه زر «نموذج الإجابة» فقط. */
      if (sec.keyText && sec.keyText.length) {
        body += '<div class="model" data-model="sk' + si + '"><h4><span>' + esc(sec.keyLabel || 'نص للمعلّم') + '</span></h4><ul>' +
          sec.keyText.map(function (par) { return '<li class="note knote">' + richText(par) + '</li>'; }).join('') + '</ul></div>';
      }
      body += '</div>';
    });

    if (P.closingLine || P.closingText) body += '<p class="ins" style="text-align:center">' + esc(P.closingLine || P.closingText) + '</p>';

    /* صفوف جدول الغلاف: coverRows إن أرسلتها الورقة (صف لكل سطر في غلاف الوزارة)،
       وإلا صف لكل مفردة في الأوراق القصيرة، وصف لكل قسم في الأوراق الطويلة حتى يبقى الجدول في الصفحة الأولى. */
    var cvRows = '';
    if (P.coverRows && P.coverRows.length) {
      P.coverRows.forEach(function (r) {
        var branchLine = (r.branches || []).map(function (b) {
          return esc(b.label || '') + (b.max != null ? ' ' + dg(b.max) : '');
        }).join(' · ');
        cvRows += '<tr class="sec"><td>' + esc(r.label || '') + (branchLine ? ' <span class="cr">' + branchLine + '</span>' : '') + '</td>'
          + '<td>' + dg(r.total != null ? r.total : (r.branches || []).reduce(function (a, b) { return a + (+b.max || 0); }, 0)) + '</td><td></td><td></td><td></td></tr>';
      });
    } else if ((P.coverFlat || String(P.grade) === '12') && !/-comp\d*-t1$/.test(String(P.id || ''))) {
      cvFlat = true;
      /* جدول غلاف مسطّح لأوراق الوحدات في الصف الثاني عشر: صفّ لكل مفردة أو فرع.
         أما الورقة الشاملة فتمشي على فرع صفوف الأقسام أدناه (صفوف مجمّعة بالنطاق ودرجة كل قسم). */
      allItems.forEach(function (it, i) {
        var n = i + 1, ps = it.subItems || it.parts;
        if (ps && ps.length > 1) {
          ps.forEach(function (pp, pi) {
            cvRows += '<tr><td>' + dg(n) + (EN ? String.fromCharCode(97 + pi) : letterAt(P, pi)) + '</td><td>' + dg(pp.m) + '</td><td></td><td></td><td></td></tr>';
          });
        } else {
          cvRows += '<tr><td>' + dg(n) + '</td><td>' + dg(marks(it)) + '</td><td></td><td></td><td></td></tr>';
        }
      });
    } else {
      var cvGrouped = allItems.length > 20;
      secMeta.forEach(function (s) {
        /* نطاق الأرقام لا يُطبع إلا حين يكون للقسم أكثر من مفردة ولا يكون عنوانه قد ذكر درجاته
           (بالأرقام أو بالحروف)؛ فقسم الحفظ (درجتان) مفردةٌ واحدة، ونطاقه (مثل: ١٥ ـ ١٥) أثرٌ لا معنى له على ورقة مطبوعة. */
        var titled = /[0-9\u0660-\u0669]|درجات|درجة|درجتان|درجتين/.test(String(s.title || ''));
        var rng = (titled || s.first === s.last) ? '' : ' <span class="cr">(' + dg(s.first) + (EN ? '–' : ' ـ ') + dg(s.last) + ')</span>';
        if (cvGrouped && secMeta.length === 1) {
          /* قسم واحد طويل: نجمّع صفوفه في مجموعات صغيرة ليبقى الجدول مفيدًا للتصحيح وأيضًا داخل الصفحة الأولى. */
          var per = Math.ceil((s.last - s.first + 1) / 8), from = s.first, chunk = 0;
          /* لا يبقى صفّ بسؤال واحد: إذا كان آخر صفّ مفردةً واحدة نُنقص السابق ونزيد الأخير. */
          var cvBounds = [], cvCur = s.first;
          while (cvCur <= s.last) { var cvEnd = Math.min(s.last, cvCur + per - 1); cvBounds.push([cvCur, cvEnd]); cvCur = cvEnd + 1; }
          if (cvBounds.length > 1) {
            var cvLast = cvBounds[cvBounds.length - 1], cvPrev = cvBounds[cvBounds.length - 2];
            if (cvLast[1] - cvLast[0] + 1 === 1 && cvPrev[1] - cvPrev[0] + 1 > 1) {
              cvLast[0] -= 1; cvPrev[1] -= 1;
            }
          }
          var cvIdx = 0;
          /* قسم واحد طويل يُقسَّم: كل مجموعة تأخذ ترتيبها (أولاً، ثانياً…) بدل تكرار عنوان واحد سبع مرات. */
          var ords = ['أولاً', 'ثانياً', 'ثالثاً', 'رابعاً', 'خامساً', 'سادساً', 'سابعاً', 'ثامناً', 'تاسعاً', 'عاشراً'];
          var baseTitle = String(s.title || '').replace(/^\s*(أولاً|ثانياً|ثالثاً|رابعاً|خامساً|سادساً|سابعاً|ثامناً|تاسعاً|عاشراً)\s*[:：]\s*/, '');
          while (from <= s.last) {
            var bnd = cvBounds[cvIdx++] || [from, Math.min(s.last, from + per - 1)];
            from = bnd[0]; var to = bnd[1], gm = 0;
            for (var k = from; k <= to; k++) gm += marks(allItems[k - 1]);
            /* صفوف الغلاف تُسمّى بالنطاق فقط، كما في غلاف الوزارة: «الأسئلة ١ – ٤»، بلا ترتيب وبلا وصف. */
            var lab = EN ? ('Questions ' + dg(from) + '–' + dg(to)) : ('الأسئلة ' + dg(from) + ' – ' + dg(to));
            cvRows += '<tr class="sec"><td>' + esc(lab) + '</td><td>' + dg(gm) + '</td><td></td><td></td><td></td></tr>';
            from = to + 1; chunk++;
          }
        } else {
          /* مجموع القسم يُحسب من مفرداته المطبوعة مباشرة، لا من قيمة مخزّنة قد تكون صفرًا. */
          var secSum = 0;
          for (var q = s.first; q <= s.last; q++) { if (allItems[q - 1]) secSum += marks(allItems[q - 1]); }
          if (!secSum && s.m) secSum = s.m;
          cvRows += '<tr class="sec"><td>' + esc(s.title) + rng + '</td><td>' + dg(secSum) + '</td><td></td><td></td><td></td></tr>';
        }
        if (!cvGrouped && !s.allMcq) {
          for (var n = s.first; n <= s.last; n++) {
            cvRows += '<tr><td>' + dg(n) + '</td><td>' + dg(marks(allItems[n - 1])) + '</td><td></td><td></td><td></td></tr>';
          }
        }
      });
    }
    if (P.archiveCover) {
      cvRows = P.archiveCover.map(function (label, i) {
        return '<tr><td>' + dg(i + 1) + '</td><td>' + esc(label) + '</td><td></td><td></td><td></td><td></td></tr>';
      }).join('');
    }
    var scTxt = String(P.scope || '') + ' ' + String(P.paperLabel || '');
    var rnd = (scTxt.match(/الدور (?:الأول|الثاني)/) || [''])[0];
    if (!rnd && /second session/i.test(scTxt)) rnd = 'الدور الثاني';
    if (!rnd && /first session/i.test(scTxt)) rnd = 'الدور الأول';
    var per = (scTxt.match(/الفترة (?:الصباحية|المسائية)/) || [''])[0];
    var coverSession = P.round || P.session || [rnd, per].filter(Boolean).join(' — ');
    var year = P.year || (function(){ var s=[P.paperLabel,P.scope,P.h1,P.pastFile,P.sourcePdf].filter(Boolean).join(' '); var m=s.match(/[٠-٩]{4}[ ]*[/][ ]*[٠-٩]{4}/)||s.match(/20[0-9]{2}[ ]*[/][ ]*20[0-9]{2}/); if(!m) return ''; return m[0].replace(/[ ]/g,'').replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];}); })();
    /* لا نكرّر سطر الفصل/الفترة إذا كان سطر النطاق نفسه يحملهما */
    function dgAscii(s) { return String(s || '').replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }); }
    function stripSaid(scope, said) {
      var out = ' ' + String(scope || '') + ' ';
      said.slice().sort(function (a, b) { return b.length - a.length; }).forEach(function (s) {
        var re = String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp(re, 'gi'), ' ');
      });
      out = out.replace(/[()\[\]{}]/g, ' ');
      out = out.replace(/[٠-٩0-9]{4}\s*[\/–\-]\s*[٠-٩0-9]{4}\s*م?/g, ' ');
      out = out.replace(/(^|\s)م(\s|$)/g, ' ');
      out = out.replace(/\s+[—–\-،,:;]+\s+/g, ' ');
      out = out.replace(/(^|\s)[—–\-،,:;\/]+(\s|$)/g, ' ');
      return out.replace(/\s+/g, ' ').trim();
    }
    var saidParts = [P.termAr, P.round, P.session, rnd, per, year, dgAscii(year),
      'Semester One', 'Semester Two', 'Term One', 'Term Two', 'First Session', 'Second Session',
      'Morning Session', 'Evening Session', 'Morning', 'Evening', 'Session', 'Semester', 'Term']
      .filter(function (x) { return x && String(x).trim().length > 1; });
    var scopeExtra = stripSaid(P.scope, saidParts);
    /* نطاق اختُزل إلى كلمة واحدة بعد حذف ما يُقال في الترويسة (مثل «Semester One — Morning Schools»
       التي كانت تُطبع «Schools» وحدها) لا يُطبع: الكلمة الشاردة أسوأ من غياب السطر. */
    if (scopeExtra && scopeExtra.split(/\s+/).length < 2 && String(P.scope || '').trim().split(/\s+/).length > 1) scopeExtra = '';
    /* كثافة جدول الغلاف بحسب عدد صفوفه، حتى يبقى الجدول في الصفحة الأولى. */
    var cvN = (cvRows.match(/<tr/g) || []).length + 2;
    var cvCls = cvN > 44 ? ' cv-d4' : cvN > 34 ? ' cv-d3' : cvN > 24 ? ' cv-d2' : cvN > 14 ? ' cv-d1' : '';
    /* غلاف الوزارة: الاختبارات الوزارية تعرض جدول التصحيح كما في الاختبار الأصلي
       (السؤال | الدرجة: بالأرقام وبالحروف | التوقيع بالاسم: المصحح الأول والثاني)،
       لا جدول المصحح والمراجع الافتراضي. */
    var minCover = !!(P.archiveCover || P.type === 'moe');
    var cover = '<div class="cover"><div class="cvtop"><img src="./shared/ministry/logo_ministry.png" alt="">' +
      '<div><b>سلطنة عُمان</b><br>وزارة التربية والتعليم</div></div>' +
      '<h1>' + richText(P.h1 || 'اختبار') + (P.badge === '' ? '' : ' <span class="trial">' + esc(P.badge || (P.type === 'moe' ? '(وزاري)' : '(تجريبي)')) + '</span>') + '</h1>' +
      '<p class="cvline">' + esc(P.termAr || '') + (coverSession ? ' — ' + esc(coverSession) : '') + '</p>' +
      (year ? '<p class="cvline">للعام الدراسي ' + esc(year) + 'م</p>' : '') +
      (P.scope && scopeExtra.length > 2 ? '<p class="cvscope">' + richText(scopeExtra) + '</p>' : '') +
      '<ul class="cvbul">' +
      /* الغلاف يطبع رقم الوزارة لصفحات الأسئلة: questionPages ثم coverPages ثم pages.
         pages يبقى كما هو لأن المحرّك يستعمله لحساب صفحات الورقة نفسها. */
      '<li>عدد صفحات الأسئلة: ' + ((P.questionPages || P.coverPages || P.pages) ? toAr(Math.max(1, P.questionPages || P.coverPages || P.pages)) + ' صفحات' : 'يُطبع على حسب الجهاز') + '</li>' +
      '<li>زمن الامتحان: ' + esc(P.timeAr || 'ساعة') + '</li>' +
      '<li>الإجابة في هذا الاختبار نفسه</li>' +
      '<li>الدرجة الكلية للامتحان: ' + toAr(total + teacherMarks) + ' ' + markWord(total + teacherMarks) + '</li>' +
      '<li>تُكتب الإجابة بالقلم الأزرق أو الأسود</li></ul>' +
      '<p class="cvname">اسم الطالب: <span class="ln"></span> الصف: <span class="ln s"></span></p>' +
      '<div class="' + ((cvFlat && cvN > 34) ? 'cvwrap-2col' : '') + '"><table class="cvmarks' + cvCls + '"' + (EN ? ' dir="ltr"' : '') + '><thead><tr>' + (EN
        ? '<th rowspan="2">Question</th><th rowspan="2">Marks<br>in figures</th><th rowspan="2">In words</th><th colspan="2">Signature</th></tr><tr><th>Examiner</th><th>Reviewer</th>'
        : P.archiveCover ? '<th rowspan="2">السؤال</th><th rowspan="2">الفرع</th><th colspan="2">الدرجة</th><th colspan="2">التوقيع بالاسم</th></tr><tr><th>بالأرقام</th><th>بالحروف</th><th>المصحح الأول</th><th>المصحح الثاني</th>'
        : minCover ? '<th rowspan="2">السؤال</th><th colspan="2">الدرجة</th><th colspan="2">التوقيع بالاسم</th></tr><tr><th>بالأرقام</th><th>بالحروف</th><th>المصحح الأول</th><th>المصحح الثاني</th>'
        : '<th rowspan="2">السؤال</th><th rowspan="2">الدرجة<br>بالأرقام</th><th rowspan="2">بالأحرف</th><th colspan="2">التوقيع بالاسم</th></tr><tr><th>اسم المصحح</th><th>اسم المراجع</th>') + '</tr></thead><tbody>' + cvRows +
      (P.archiveCover ? '<tr class="sum"><td></td><td>المجموع</td><td></td><td rowspan="2"></td><td>جمعه</td><td>مراجعة الجمع</td></tr>' +
        '<tr class="sum"><td></td><td>المجموع الكلي</td><td>' + dg(total + teacherMarks) + '</td><td></td><td></td></tr>' :
      minCover ? '<tr class="sum"><td></td><td>المجموع</td><td></td><td>جمعه</td><td>مراجعة الجمع</td></tr>' +
        '<tr class="sum"><td></td><td>المجموع الكلي</td><td>' + dg(total + teacherMarks) + '</td><td></td><td></td></tr>' :
      '<tr class="sum"><td>' + (EN ? 'Check total' : 'مراجعة الجمع') + '</td><td></td><td></td><td colspan="2"></td></tr>' +
      '<tr class="sum"><td>' + (EN ? 'Grand total' : 'المجموع الكلي') + '</td><td>' + dg(total + teacherMarks) + '</td><td></td><td colspan="2"></td></tr>') +
      '</tbody></table></div></div>';

    /* الدور في التذييل من الورقة نفسها: P.round أو ما استُخرج من النطاق، لا قيمة ثابتة. */
    var footRound = P.round || rnd || '';
    var footLine = 'المادة: ' + (P.subject || '') + ' - ' + (P.gradeAr || '') + ' - ' + (P.termAr || '') + (footRound ? ' - ' + footRound : '') + ' - العام الدراسي ' + year + 'م';
    /* تنبيه على مستوى الورقة أعلى نموذج الإجابة: P.keyBanner */
    var keyBanner = P.keyBanner ? '<div class="kbn" style="border:2px solid #b00020;background:#fff5f5;color:#7a0016;padding:10px 12px;margin:10px 0 14px;border-radius:8px;font-weight:700;line-height:1.8">' + esc(P.keyBanner) + '</div>' : '';
    app.innerHTML = '<div class="sheet"><div class="pwatermark">Mr. Houssem Rouatbi</div>' + cover + keyBanner + body + '<div class="psum" id="psum"></div>' +
      '<div class="pfoot" aria-hidden="true">' + esc(footLine) + '</div></div>' +
      '<p class="pnote noprint">اختبار بالشكل الوزاري: كل مفردة تحمل درجتها في الهامش، وبعض المفردات تحمل شكلًا داخلها، وبعضها إجابة كتابية. الدرجة الكلية ' + toAr(total + teacherMarks) + '.</p>';

    if (P.totalMarks && P.totalMarks !== total + teacherMarks) console.warn('paper total mismatch', P.totalMarks, total + teacherMarks);
    try { addLawsButtons(P); } catch (e) {}

    /* ملحق كبير: الشكل العريض فقط (جدول دوري، جدول بيانات) يأخذ صفحة كاملة عند الطباعة.
       الشكل الطولي (ورقة قوانين) يبقى بمقاسه العادي، فلا يُقصّ ولا يصغر. */
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.pappx .pfig.fig-appx img'), function (im) {
        var mark = function () {
          if (im.naturalWidth && im.naturalHeight && im.naturalWidth > im.naturalHeight * 1.15) {
            var fg = im.closest ? im.closest('.pfig') : null;
            if (fg) fg.classList.add('fig-land');
          }
        };
        if (im.complete) mark(); else im.addEventListener('load', mark);
      });
    } catch (e) {}

    bar.innerHTML = '<div class="pscore" id="psc"></div><div class="prow">' +
      '<button id="pgo" class="gold">صحّح</button>' +
      '<button id="pkey">نموذج الإجابة</button>' +
      '<button id="pprint" class="gold">تنزيل PDF</button>' +
      '<button id="pprint2">طباعة</button>' +
      '<button id="prs">إعادة</button>' +
      '<button id="pback" class="ghost">رجوع</button></div>';
    var printHint = document.createElement('p');
    printHint.className = 'pnote noprint';
    printHint.textContent = 'زر «تنزيل PDF» يفتح نافذة الطباعة: اختر «حفظ كـ PDF». و لملف نظيف ألغِ «رؤوس الصفحات وتذييلها».';
    bar.parentNode.insertBefore(printHint, bar.nextSibling);

    function earnedOf(rec) {
      if (rec.kind === 'mcq') return acceptIdx(rec, state.c[rec.key]) ? rec.m : 0;
      if (rec.kind === 'map') {
        var pt = state.m && state.m[rec.key];
        var it = allItems[+rec.key.slice(1) - 1];
        if (!pt || !it || !it.map) return 0;
        var b = it.map.box || [0, 0, 100, 100];
        return pt.x >= b[0] && pt.x <= b[2] && pt.y >= b[1] && pt.y <= b[3] ? rec.m : 0;
      }
      var choiceEarned = (rec.choices || []).reduce(function (a, c) { return a + (state.c[c.key] === c.a ? c.m : 0); }, 0);
      var got = rec.points.reduce(function (a, p) { return a + (state.k[p.key] ? p.m : 0); }, choiceEarned);
      if (rec.cap != null && got > rec.cap) got = rec.cap;
      return got;
    }
    function paintScore() {
      var earned = 0, answered = 0;
      meta.forEach(function (rec) {
        earned += earnedOf(rec);
        if (rec.kind === 'mcq') { if (state.c[rec.key] != null) answered++; }
        else {
          var any = Object.keys(state.t).some(function (k) {
            return k.indexOf(rec.key + '.') === 0 && String(state.t[k] || '').trim() !== '';
          });
          if (any || (rec.choices || []).some(function (c) { return state.c[c.key] != null; })) answered++;
        }
      });
      var box = document.getElementById('psc');
      if (box) box.innerHTML = 'الدرجة: ' + toAr(earned) + ' من ' + toAr(total) + '<small>أجبت ' + toAr(answered) + ' من ' + toAr(meta.length) + ' مفردة</small>' + (teacherMarks ? '<small class="tnote">' + toAr(teacherMarks) + ' ' + markWord(teacherMarks) + ' يصحّحها المعلم خارج هذه الدرجة</small>' : '');
      var sum = document.getElementById('psum');
      if (sum) {
        if (!state.done) { sum.className = 'psum'; sum.innerHTML = ''; }
        else {
          if (!window.__paperLogged) {
            window.__paperLogged = 1;
            try {
              var _pl = { grade: +(P && P.grade) || 0, track: '', model: 'اختبار وزاري', skill: (P && P.subject) || '', earned: earned, possible: total };
              if (window.MyExamsJourney && window.MyExamsJourney.report) window.MyExamsJourney.report(_pl);
              else if (window.MyExamsLocalResults) window.MyExamsLocalResults.log(_pl);
            } catch (e) {}
          }
          secMeta.forEach(function (sm) { sm.got = 0; });
          meta.forEach(function (rec) { secMeta[rec.si].got += earnedOf(rec); });
          sum.className = 'psum on';
          sum.innerHTML = '<h3>الدرجة النهائية: ' + toAr(earned) + ' من ' + toAr(total) + '</h3><table><tbody>' +
            secMeta.map(function (sm) {
              return '<tr><td>' + esc(sm.title) + '</td><td><b>' + toAr(sm.got) + '</b> من ' + toAr(sm.m) + '</td></tr>';
            }).join('') +
            '<tr class="tot"><td>المجموع</td><td><b>' + toAr(earned) + '</b> من ' + toAr(total) + '</td></tr></tbody></table>';
        }
      }
      meta.forEach(function (rec) {
        if (rec.kind === 'map') paintMap(rec);
        var cell = document.querySelector('[data-mk="' + rec.key + '"]');
        if (!cell) return;
        if (!state.done) { cell.textContent = ''; return; }
        var got = earnedOf(rec);
        cell.textContent = toAr(got);
        cell.className = 'got' + (got ? '' : ' zero');
      });
    }
    function paintMcq(rec) {
      var it = rec.it || allItems[+rec.key.slice(1) - 1];
      document.querySelectorAll('.popt[data-item="' + rec.key + '"], .pcell[data-item="' + rec.key + '"]').forEach(function (o) {
        var oi = +o.getAttribute('data-opt');
        o.classList.add('lock');
        if (acceptIdx(rec, oi)) o.classList.add('ok');
        if (state.c[rec.key] === oi && !acceptIdx(rec, oi)) o.classList.add('bad');
        if (state.c[rec.key] === oi) o.classList.add('sel');
      });
      var fb = document.querySelector('[data-fb="' + rec.key + '"]');
      if (!fb) return;
      var ok = acceptIdx(rec, state.c[rec.key]);
      fb.className = 'fb on ' + (ok ? 'good' : 'bad');
      /* البديل الصحيح قد يكون صورة أو كائنًا {t,f}: نطبع صورته ونصّه، لا الكائن نفسه. */
      var oa = it.o[rec.a];
      var oaTxt = (oa && typeof oa === 'object') ? (oa.t == null ? '' : String(oa.t)) : String(oa == null ? '' : oa);
      var oaFig = (oa && typeof oa === 'object' && oa.f) ? figPath(oa.f) : null;
      var oaHtml = (oaFig ? '<img class="optimg" src="./' + esc(oaFig) + '" alt="">' : '') + bdi(esc(oaTxt));
      fb.innerHTML = (ok ? '✔ إجابة صحيحة.' : '✘ الإجابة الصحيحة: ' + oaHtml + '.') + (it.e ? '<br>' + richText(it.e) : '') + (it.keyNote ? '<br>' + richText(it.keyNote) : '');
    }

    /* زر ✓ بجانب كل سؤال: يظهر بعد التصحيح فقط، ويفتح حلّ السؤال المخزّن في الورقة
       (خطوات الحل، وتوزيع الدرجات في المفردات المقالية). لا يزحزح نصًّا ولا سؤالًا:
       الزرّ داخل عمود الدرجة، ولا يزيد ارتفاع الصف إلا إن ضاق العمود عن محتواه. */
    function addSolButtons() {
      if (!window.MEX_SOLPANEL) return;
      document.querySelectorAll('.pq').forEach(function (pq) {
        if (pq.querySelector('.pq-solbtn')) return;
        var n = +(String(pq.id || '').replace(/^i/, '')) || 0;
        var it = allItems[n - 1];
        if (!it) return;
        if (!((it.sol && it.sol.length) || it.e || (it.points && it.points.length))) return;
        var pmk = pq.querySelector('.pmk');
        if (!pmk) return;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pq-solbtn';
        b.textContent = '✓';
        b.title = 'شرح الحل';
        b.setAttribute('aria-label', 'حل السؤال ' + n);
        b.addEventListener('click', function (ev) {
          ev.preventDefault();
          window.MEX_SOLPANEL.open({ n: n, it: it, digits: EN ? 'en' : 'ar', rich: richText, subject: (P && P.subject) || '' });
        });
        pmk.insertBefore(b, pmk.firstChild);
      });
    }

    function paintMap(rec) {
      var pin = document.querySelector('[data-pin="' + rec.key + '"]');
      var box = document.querySelector('[data-box="' + rec.key + '"]');
      var pt = state.m && state.m[rec.key];
      if (pin && pt) { pin.style.display = 'block'; pin.style.left = pt.x + '%'; pin.style.top = pt.y + '%'; }
      if (!box) return;
      if (state.done) { box.style.display = 'block'; box.className = 'mpbox on' + (earnedOf(rec) ? ' ok' : ' bad'); }
      else box.style.display = 'none';
    }
    /* restore saved answers */
    document.querySelectorAll('[data-area]').forEach(function (el) {
      var k = el.getAttribute('data-area');
      if (state.t[k] != null) el.value = state.t[k];
    });
    document.querySelectorAll('[data-cell]').forEach(function (el) {
      var k = el.getAttribute('data-cell');
      if (state.t[k] != null) el.value = state.t[k];
    });
    document.querySelectorAll('[data-pt]').forEach(function (el) {
      if (state.k[el.getAttribute('data-pt')]) el.checked = true;
    });
    function eachMcq(fn) {
      meta.forEach(function (rec) { if (rec.kind === 'mcq') fn(rec); else (rec.choices || []).forEach(fn); });
    }
    eachMcq(function (rec) {
      if (state.c[rec.key] == null) return;
      var opt = document.querySelector('.popt[data-item="' + rec.key + '"][data-opt="' + state.c[rec.key] + '"], .pcell[data-item="' + rec.key + '"][data-opt="' + state.c[rec.key] + '"]');
      if (opt) opt.classList.add('sel');
    });

    app.addEventListener('click', function (ev) {
      var lab = ev.target.closest ? (ev.target.closest('.popt') || ev.target.closest('.pcell')) : null;
      if (!lab) return;
      ev.preventDefault();
      if (state.done) return;
      var key = lab.getAttribute('data-item'), oi = +lab.getAttribute('data-opt');
      state.c[key] = oi;
      document.querySelectorAll('.popt[data-item="' + key + '"], .pcell[data-item="' + key + '"]').forEach(function (o) { o.classList.remove('sel'); });
      lab.classList.add('sel');
      save(); paintScore();
    });
    app.addEventListener('click', function (ev) {
      var box = ev.target.closest ? ev.target.closest('.pmap') : null;
      if (!box) return;
      if (state.done) return;
      var r = box.getBoundingClientRect();
      var x = ((ev.clientX - r.left) / r.width) * 100, y = ((ev.clientY - r.top) / r.height) * 100;
      if (x < 0 || x > 100 || y < 0 || y > 100) return;
      var k = box.getAttribute('data-map');
      state.m[k] = { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
      var pin = document.querySelector('[data-pin="' + k + '"]');
      if (pin) { pin.style.display = 'block'; pin.style.left = state.m[k].x + '%'; pin.style.top = state.m[k].y + '%'; }
      save(); paintScore();
    });
    app.addEventListener('input', function (ev) {
      var el = ev.target;
      if (!el.hasAttribute) return;
      if (el.hasAttribute('data-area')) { state.t[el.getAttribute('data-area')] = el.value; save(); paintScore(); }
      else if (el.hasAttribute('data-cell')) { state.t[el.getAttribute('data-cell')] = el.value; save(); paintScore(); }
    });
    app.addEventListener('change', function (ev) {
      var el = ev.target;
      if (el.hasAttribute && el.hasAttribute('data-pt')) { state.k[el.getAttribute('data-pt')] = el.checked; save(); paintScore(); }
    });

    document.getElementById('pgo').onclick = function () {
      state.done = true;
      eachMcq(paintMcq);
      document.querySelectorAll('.model').forEach(function (m) { m.classList.add('on'); });
      addSolButtons();
      this.disabled = true;
      paintScore(); save();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    document.getElementById('pkey').onclick = function () {
      state.key = !state.key;
      this.classList.toggle('on', state.key);
      document.body.classList.toggle('keyon', state.key);
      document.querySelectorAll('.model').forEach(function (m) { m.classList.toggle('on', state.key || state.done); });
      save();
    };
    document.getElementById('pprint').onclick = function () { window.print(); };
    document.getElementById('pprint2').onclick = function () { window.print(); };
    /* رجوع الورقة يذهب إلى صفحة المادة نفسها، لا إلى سجل التصفح (التبويب السابق) */
    document.getElementById('pback').onclick = function () { location.href = paperBackHref(P); };
    document.getElementById('prs').onclick = function () {
      try { localStorage.removeItem(SKEY); } catch (e) { }
      location.reload();
    };
    if (state.key) {
      document.body.classList.add('keyon');
      document.getElementById('pkey').classList.add('on');
      document.querySelectorAll('.model').forEach(function (m) { m.classList.add('on'); });
    }
    if (state.done) {
      eachMcq(paintMcq);
      document.querySelectorAll('.model').forEach(function (m) { m.classList.add('on'); });
      addSolButtons();
      document.getElementById('pgo').disabled = true;
      document.getElementById('pkey').classList.toggle('on', !!state.key);
      document.body.classList.toggle('keyon', !!state.key);
    }
    paintScore();
  }
})();
