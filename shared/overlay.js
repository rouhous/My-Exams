/* وضع «صورة + طبقة» — الورقة الأصلية كما هي، وفوقها طبقة تفاعلية فقط.
   لا نعيد بناء نص ولا ننقل سؤالًا: الصفحة صورة من ورقة الوزارة، والمستطيلات مرسومة عليها.
   البيانات: p.overlay = { w, h, pages:[...], boxes:[{p,x,y,w,h,kind,q,i}], key:{q:index} }
   kind: "option" (خيار قابل للنقر) أو "input" (فراغ يصبح مربع كتابة). */
(function () {
  'use strict';
  if (window.MEX_OVERLAY) return;


  /* تنسيق مصغّر للرياضة: [[...]] كتلة LTR، و^ رمز أس مرتفع، والأرقام العربية كما هي. */
  /* تنسيق الشرح: لا نُعيد كتابة أي تعبير رياضي ولا نعكسه ولا نستبدل رموزه.
     نكشف التعبير تلقائيًا (أرقام أو عوامل أو دوال مثل لط/جا/ظا/هـ/لو) ونعزله
     كوحدة LTR واحدة، فيُقرأ بترتيب الورقة نفسه وتبقى محارفه كما هي. العزل عرضٌ لا إعادة كتابة. */
  function fmt(v) {
    /* مع محرّك الرياضيات: الجملة تبقى جملة، والتعبير الرياضي كتلة واحدة (fmtMath).
       بلا محرّك: المنسّق القديم كما هو (fmtPlain) فلا يتغيّر شيء. */
    if (window.MEX_MATH && window.MEX_MATH.html) return fmtMath(v);
    return fmtPlain(v);
  }

  /* ---------- تنسيق الشرح مع محرّك الرياضيات ----------
     التقسيم القديم كان يرفع كل رمز رياضي إلى صيغة مستقلة، فتنقطع الجملة إلى قطع
     صغيرة («بمطابقة صه [= م] سه [+] جـ نجد الميل [٤]»). هنا:
     - [[...]] من المؤلف: تعبير مؤكد.
     - وغيره: نلمّ الرموز المتجاورة في تعبير واحد، ولا نرفع تعبيرًا بلا عامل رياضي
       (عدد وحده أو كلمة) فلا يصير «١٥٦» صيغة منفصلة في وسط الجملة. */
  var MOP = /[=+×÷−^√∛≠≤≥≈<>±Σ%\/⁄*←→⇒⟵⟹]/;
  var MPUNCT = /[.,:;،؛!?؟…]/;
  var MSTOP = {
    'و': 1, 'أو': 1, 'ثم': 1, 'إذ': 1, 'أي': 1, 'هو': 1, 'هي': 1, 'ما': 1, 'لا': 1, 'في': 1,
    'من': 1, 'عن': 1, 'أن': 1, 'إن': 1, 'قد': 1, 'بل': 1, 'كل': 1, 'بعد': 1, 'قبل': 1, 'كما': 1,
    'بين': 1, 'عند': 1, 'لكن': 1, 'غير': 1, 'دون': 1, 'على': 1, 'إلى': 1, 'هذا': 1, 'هذه': 1,
    'ذلك': 1, 'تلك': 1, 'حيث': 1, 'مع': 1, 'إلا': 1, 'أما': 1, 'إذا': 1, 'حتى': 1, 'هنا': 1
  };
  var MFN = /^(لط|جا|ظا|ظت|قتا|جتا|هـ|لو|حتا|قا)$/;
  function mBare(w) {
    return String(w).replace(/[()[\]{}«»"]/g, '').replace(/[\u064B-\u0652]/g, '');
  }
  function mIsMath(w) {
    if (!w) return false;
    if (MOP.test(w)) return true;                                  /* فيه عامل: تعبير */
    if (/[0-9\u0660-\u0669]/.test(w)) return true;                /* ١٥٦، ٤س، س^٢ */
    if (/^[A-Za-z][A-Za-z0-9]*$/.test(w)) return true;             /* x، sin */
    var b = mBare(w);
    if (MFN.test(b)) return true;                                  /* دوال عربية */
    if (/^[\u0621-\u064A\u0640]{1,2}$/.test(b) && !MSTOP[b]) return true;   /* س، ص، صه، جـ، دَ(س) */
    if (/[()]/.test(w) && /^[\u0621-\u064A\u0640]{1,3}$/.test(b)) return true; /* ت(و) */
    return false;
  }
  function mEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  /* تعبير واحد: نقطتان أو فاصلة منقوطة داخله تفصل تعبيرين («س = ٧: دَ(٧) = ٢»). */
  function mCore(core) {
    if (!core) return '';
    return String(core).split(/([:؛])/).map(function (seg) {
      if (!seg) return '';
      if (/^[:؛]$/.test(seg)) return mEsc(seg);
      var lead = /^\s/.test(seg) ? ' ' : '', tail = /\s$/.test(seg) ? ' ' : '';
      var t = seg.replace(/^\s+|\s+$/g, '');
      if (!t) return seg;
      /* عدد بإشارة وحده («−٥») يبقى نصًّا: صيغة صغيرة في وسط الجملة تقطعها */
      if (/^[+\u2212-][0-9\u0660-\u0669][0-9\u0660-\u0669\u066B\u066C.,]*$/.test(t)) return lead + mEsc(t) + tail;
      return lead + (MOP.test(t) ? window.MEX_MATH.html(t) : mEsc(t)) + tail;
    }).join('');
  }
  function mSpans(s) {
    var parts = String(s).split(/(\s+)/), out = '', run = [];
    function flush() {
      if (!run.length) return;
      var raw = run.join('');
      var lead = /^\s/.test(raw) ? ' ' : '';
      var tail = /\s$/.test(raw) ? ' ' : '';
      var core = raw.replace(/^\s+|\s+$/g, '');
      var pre = '', post = '', mm;
      mm = new RegExp('^' + MPUNCT.source + '+').exec(core);
      if (mm) { pre = mm[0]; core = core.slice(mm[0].length); }
      mm = new RegExp(MPUNCT.source + '+$').exec(core);
      if (mm) { post = mm[0]; core = core.slice(0, core.length - mm[0].length); }
      out += lead + mEsc(pre) + mCore(core) + mEsc(post) + tail;
      run = [];
    }
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      if (!w) continue;
      if (/^\s+$/.test(w)) { if (run.length) run.push(w); else out += w; continue; }
      if (mIsMath(w)) { run.push(w); continue; }
      flush(); out += mEsc(w);
    }
    flush();
    return out;
  }
  function fmtMath(v) {
    var t = String(v == null ? '' : v), out = '', last = 0, m;
    var re = /\[\[([^\]]+)\]\]/g;
    while ((m = re.exec(t))) {
      out += mSpans(t.slice(last, m.index));
      out += window.MEX_MATH.html(m[1]);
      last = m.index + m[0].length;
    }
    out += mSpans(t.slice(last));
    return out;
  }

  function fmtPlain(v) {
    var t = String(v == null ? '' : v);
    t = t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    /* الأس: ^(…) أو ^رقم/حرف فقط — لا نلتقط ما بعد الرقم من عوامل أو أقواس */
    function sup(x) {
      return x
        .replace(/([^\s<^]{1,8})\^\(([^)]{1,15})\)/g, '$1<sup>($2)</sup>')
        .replace(/([^\s<^]{1,8})\^([\u0660-\u0669\d]+|[A-Za-z]+|[\u0621-\u06FF]{1,2})/g, '$1<sup>$2</sup>');
    }
    /* التعبير كتلة ذرّية باتجاه LTR: inline-block يمنع تفكيكه وإعادة ترتيب أجزائه
       داخل السطر العربي، وunicode-bidi:isolate يمنع تأثير السياق عليه. */
    /* الجذر: √ و∛ تُرسم كبنية جذر — علامة، وفوقية فوق المُجذَّر نفسه، ودليل صغير للجذر
       التكعيبي. البنية تُبنى قبل عزل الحروف فتبقى داخل الكتلة LTR ولا ينقلب ترتيبها. */
    function radHtml(x, idx) {
      return '<span class="rad" dir="ltr" style="direction:ltr;unicode-bidi:isolate"><span class="radsym">√</span>' +
             (idx ? '<span class="radidx">' + idx + '</span>' : '') +
             '<span class="radicand">' + x + '</span></span>';
    }
    function rad(s) {
      return s
        .replace(/\u221B\s*\(([^()]{1,40})\)/g, function (m, x) { return radHtml(x, '\u0663'); })
        .replace(/\u221A\s*\(([^()]{1,40})\)/g, function (m, x) { return radHtml(x, ''); })
        .replace(/\u221B\s*([\u0660-\u06690-9]+(?:[\u066C,.][\u0660-\u06690-9]+)*)/g, function (m, x) { return radHtml(x, '\u0663'); })
        .replace(/\u221A\s*([\u0660-\u06690-9]+(?:[\u066C,.][\u0660-\u06690-9]+)*)/g, function (m, x) { return radHtml(x, ''); })
        .replace(/\u221A\s*([\u0621-\u06FF]{1,2})(?![\u0621-\u06FF])/g, function (m, x) { return radHtml(x, ''); });
    }
    function iso(x) {
      /* إن وُجد محرّك الرياضيات (KaTeX) فهو يصفّ التعبير بنفسه: كسر فوق كسر، جذر بفوقية،
         وأس بعد أساسه — فلا يعتمد الترتيب على اتجاه النص. */
      if (window.MEX_MATH) return window.MEX_MATH.html(x);
      /* الحرف العربي داخل التعبير (هـ، س، ص، لط…) كان يُعزل كوحدة RTL فيقفز إلى يمين
         التعبير ويظهر مقلوبًا. نلفّه في bdi dir=ltr فيصير عنصرًا محايدًا داخل الكتلة. */
      var h = sup(rad(x)).replace(/[\u060C\u061B\u0621-\u06FF]+/g, '<bdi dir="ltr">$&</bdi>');
      return '<span dir="ltr" style="direction:ltr;unicode-bidi:isolate;display:inline-block;white-space:nowrap">' +
             h + '</span>';
    }
    var FN = /^(لط|جا|ظا|ظت|قتا|هـ|لو|جا|حتا|قا|س|ص|ع|ن|م)$/;      /* رموز ودوال عربية */
    var MATH = /[0-9\u0660-\u0669=\u2248\u2260\u2264\u2265<>+\u2212\u00d7\u00f7^\u221a\u2211\u220f\u222b\u222a\u2229{}()\[\]|%\u061b\u060c]/;

    /* ١) كتل [[...]] تبقى معزولة كما وسَمها المؤلف */
    var blocks = [];
    t = t.replace(/\[\[([^\]]+)\]\]/g, function (m, x) {
      blocks.push(x); return '\u0005' + String.fromCharCode(97 + blocks.length - 1) + '\u0006';
    });
    /* ٢) تقسيم إلى كلمات مع فواصلها، ثم تجميع امتداد رياضي متجاور */
    var parts = t.split(/(\s+)/);
    var out = [], run = [], arabStreak = 0;
    function flush() {
      if (!run.length) return;
      var raw = run.join('');
      var lead = /^\s/.test(raw) ? ' ' : '';
      var tail = /\s$/.test(raw) ? ' ' : '';
      var text = raw.replace(/^\s+|\s+$/g, '');
      if (text) {
        /* تعبير يبدأ بعامل (= أو ←) هو تكملة لما قبله: نضمّ علامة الترقيم السابقة إليه
           حتى لا يظهر سطر يبدأ بـ«=» وكأن التعبير مقلوب. */
        var PUNCT = /^[\s\u060c\u061b:.,\u066b\u066c\u061f!?-]+$/;
        if (/^[=+\u00d7\u00f7\u2212\u2248\u27f8\u27f9\u2190\u2192]/.test(text) &&
            out.length && PUNCT.test(out[out.length - 1])) {
          var prev = out.pop();
          out.push(lead + iso(prev.trim() + ' ' + text) + tail);
        } else {
          out.push(lead + iso(text) + tail);
        }
      }
      run = []; arabStreak = 0;
    }
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      if (!w) continue;
      if (/^\s+$/.test(w)) { if (run.length) run.push(w); else out.push(w); continue; }
      var isMath = MATH.test(w) || /\^/.test(w) || FN.test(w);
      if (isMath) { run.push(w); arabStreak = 0; continue; }
      /* لا نضمّ كلمة عربية عادية إلى التعبير؛ فقط رموز/دوال الرياضيات */

      flush(); out.push(w);
    }
    flush();
    t = out.join('');
    /* ٣) إعادة كتل المؤلف */
    t = t.replace(/\u0005([a-z])\u0006/g, function (m, ch) { return iso(blocks[ch.charCodeAt(0) - 97]); });
    return t;
  }

  function el(tag, cls, css) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (css) e.setAttribute('style', css);
    return e;
  }
  function pct(v, of) { return (v / of * 100).toFixed(3) + '%'; }
  /* حرف الخيار: الخيارات قد تكون نصوصًا أو صورًا، فلا تُطبع قيمة الخيار نفسها */
  var LETTER = ['أ', 'ب', 'ج', 'د', 'هـ'];
  function optLabel(it, i) {
    if (!it || i == null) return '';
    if (it.l) return String(it.l);
    var o = it.o && it.o[i];
    if (typeof o === 'string' && o.length < 40) return o;
    return LETTER[i] || String(i + 1);
  }

  /* فهرس بنود الورقة كما هي في ملفها: الترقيم والمفتاح والشرح كلها من ملف الورقة،
     لا من خريطة الطبقة. الطبقة تعطي مواضع فقط. */
  function itemsIndex(P) {
    var out = {}, n = 0;
    function walk(node) {
      if (!node || typeof node !== 'object') return;
      if (Array.isArray(node)) { node.forEach(walk); return; }
      if (Array.isArray(node.items)) {
        /* قسم «قوانين المادة» ليس مفردات اختبار: بنوده بلا خيارات ولا مفتاح،
           فلا تُعدّ ولا تزحزح ترقيم الأسئلة. */
        var isLaws = node.items.length && node.items.every(function (it) {
          return it && !it.o && !it.q && !it.a;
        });
        if (!isLaws) {
          node.items.forEach(function (it) { n++; out[n] = it; });
        }
      }
      Object.keys(node).forEach(function (k) {
        if (k !== 'items' && typeof node[k] === 'object') walk(node[k]);
      });
    }
    (P.sections || []).forEach(walk);
    return out;
  }

  /* نافذة مساعدة القانون: منبثقة فوق الصفحة، تُغلق بزر «إغلاق»، ولا تمسّ الإجابات */
  function openLaws(nums, P, crops, lawSrc, lawSizes) {
    var old = document.querySelector('.ov-laws-pop');
    if (old) old.parentNode.removeChild(old);
    var dlg = el('div', 'ov-laws-pop');
    var card = el('div', 'ov-laws-card');
    var x = el('button', 'ov-laws-x');
    x.type = 'button'; x.textContent = 'إغلاق'; x.setAttribute('aria-label', 'إغلاق');
    var h = el('b', 'ov-laws-h'); h.textContent = 'قانون السؤال';
    var body = el('div', 'ov-laws-body');
    var idx = (P && P.lawsIndex) || [];
    var found = 0;
    (nums || []).forEach(function (n) {
      var row = idx.filter(function (r) { return +r.n === +n; })[0];
      if (!row) return;
      found++;
      var pEl = el('p', 'ov-laws-row');
      var crop = (crops && crops[n]) || row.crop;
      if (crop) {
        /* القانون صورةً مقصوصة من صفحة القوانين كما هي — لا نصّ معاد كتابته */
        var src = lawSrc ? lawSrc(crop.page) : ((P.lawsPages && P.lawsPages[crop.page]) || '');
        var box = el('span', 'ov-laws-crop');
        /* قصّ من صورة صفحة القوانين: الحجم نسبة، والموضع نسبة من الفرق
           (بين الصفحة والقصّة) كما يحسبه CSS لـbackground-position */
        var sz = (lawSizes && lawSizes[crop.page]) || { w: crop.pw || 1241, h: crop.ph || 1754 };
        /* الخلفية تُحسب بالبكسل بعد التخطيط (paintCrops): نسب النسبة المئوية كانت
           تُقرّب فتقصّ ٤–٦px من أول حرف في القصّات العريضة على الهاتف. */
        box.setAttribute('style',
          'background-image:url(\'' + src + '\');' +
          'max-width:' + crop.w + 'px;' +
          'aspect-ratio:' + crop.w + '/' + crop.h + ';');
        box.dataset.cx = crop.x; box.dataset.cy = crop.y;
        box.dataset.cw = crop.w; box.dataset.ch = crop.h;
        box.dataset.pw = sz.w; box.dataset.ph = sz.h;
        pEl.appendChild(el('span', 'ov-laws-n')).textContent = n + '.';
        pEl.appendChild(box);
      } else {
        pEl.innerHTML = '<span class="ov-laws-n">' + n + '.</span> ' + fmt(row.t || '');
      }
      body.appendChild(pEl);
    });
    if (!found) body.textContent = 'لا يوجد نص قانون مسجّل لهذا السؤال في ملف الورقة.';
    card.appendChild(x); card.appendChild(h); card.appendChild(body);
    dlg.appendChild(card);
    function close() { if (dlg.parentNode) dlg.parentNode.removeChild(dlg); }
    x.addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
    document.body.appendChild(dlg);
    /* القصّة: صورة الصفحة بمقاسها الحقيقي، مكبّرة/مصغّرة بنسبة عرض الصندوق نفسه */
    function paintCrops() {
      [].slice.call(card.querySelectorAll('.ov-laws-crop')).forEach(function (b) {
        var w = b.clientWidth;
        if (!w || !b.dataset.cw) return;
        var k = w / (+b.dataset.cw);
        /* مقصوصات القوانين في البيانات مشدودة على النص شدًّا زائدًا: تقصّ نصف
           السطر السفلي (الأسس والذيول). نوسّع المنطقة ربع ارتفاعها من أعلى
           ونصفه من أسفل، وهامشًا أفقيًّا صغيرًا، مع البقاء داخل الصفحة. */
        var cw = +b.dataset.cw, ch = +b.dataset.ch;
        var pw = +b.dataset.pw, ph = +b.dataset.ph;
        var padY = Math.round(ch * 0.5), padTop = Math.round(ch * 0.25), padX = Math.round(cw * 0.02);
        var x0 = Math.max(0, (+b.dataset.cx) - padX);
        var y0 = Math.max(0, (+b.dataset.cy) - padTop);
        var x1 = Math.min(pw, (+b.dataset.cx) + cw + padX);
        var y1 = Math.min(ph, (+b.dataset.cy) + ch + padY);
        var vw2 = x1 - x0, vh2 = y1 - y0;
        b.style.maxWidth = vw2 + 'px';
        b.style.aspectRatio = vw2 + ' / ' + vh2;
        var k2 = w / vw2;
        b.style.backgroundSize = (pw * k2) + 'px ' + (ph * k2) + 'px';
        b.style.backgroundPosition = (-x0 * k2) + 'px ' + (-y0 * k2) + 'px';
        b.style.backgroundRepeat = 'no-repeat';
      });
    }
    paintCrops();
    if (window.requestAnimationFrame) requestAnimationFrame(paintCrops);
    window.addEventListener('resize', paintCrops);
  }

  var LAST_ITEMS = [];   /* للفحص الآلي فقط */
  /* جذر الموقع: '/' على النطاق، و'/My-Exams/' على GitHub Pages.
     كل مسار مطلق في هذا الملف يُبنى على هذا الجذر، فلا يُثبَّت اسم المجلد. */
  var SITE = (function () {
    try {
      var el = document.currentScript || [].slice.call(document.scripts).filter(function (x) {
        return /overlay\.js/.test(x.src || '');
      }).pop();
      var m = el && String(el.src || '').match(/^(.*\/)shared\/overlay\.js/);
      if (m) return m[1];
    } catch (e) {}
    return '/';
  })();
  /* مسار الموقع كما يراه المتصفح: على myexams '/My-Exams/shared/' وعلى مرآة gh-pages '/My-Exams/'.
     بناء المرآة يعيد كتابة النصوص المطلقة داخل هذا الملف، فمسار مثل /shared/overlay/
     يصبح /My-Exams/shared/overlay/؛ وبدون هذا الحارس يُضاف البادئة مرتين. */
  var SITE_PATH = (function () {
    try {
      var p = new URL(SITE, location.href).pathname;
      return p.charAt(p.length - 1) === '/' ? p : p + '/';
    } catch (e) { return '/'; }
  })();
  function siteUrl(u) {
    u = String(u == null ? '' : u);
    if (!u) return u;
    if (/^https?:/i.test(u) || u.charAt(0) !== '/') return u;
    if (SITE_PATH !== '/' && u.indexOf(SITE_PATH) === 0) return u;
    return SITE + u.slice(1);
  }
  function render(host, p, boxesData) {
    var ov = boxesData || p.overlay, W = ov.w || 1240, H = ov.h || 1754;
    var items = itemsIndex(p);
    LAST_ITEMS = items;
    var base = siteUrl('/My-Exams/shared/overlay/' + p.id + '/');
    var answers = {}, pages = [], crops = null, taps = [], solSpots = [];
    /* لا نطلب ملف قصاصات القوانين إلا إذا كان في الورقة بند مسنود إلى قانون،
       فلا تُطلق طلبات ٤٠٤ لصور القوانين في الأوراق التي لا قوانين لها. */
    var hasLaws = Object.keys(items).some(function (k) {
      var it = items[k];
      return it && it.laws && it.laws.length;
    });
    var lawSizes = {};
    /* مصدر صورة القصّة: صفحة قوانين مستقلة إن وُجدت، وإلا صفحة الورقة نفسها
       (صفحات القوانين في كثير من الأوراق هي صفحات الورقة الأخيرة). */
    function lawSrc(page) {
      if (p.lawsPages && p.lawsPages[page]) return siteUrl(p.lawsPages[page]);
      var want = +page;
      var file = (ov.pages || []).filter(function (f) {
        var mm = /(?:^|[^a-z])(?:p|page|laws)-?(\d+)/i.exec(f);
        return mm && +mm[1] === want;
      })[0];
      if (file) return base + file;
      return siteUrl('/My-Exams/shared/ill/' + p.id + '-laws-p' + page + '.png');
    }
    function loadSize(page) {
      if (lawSizes[page]) return;
      var im = new Image();
      im.onload = function () { lawSizes[page] = { w: im.naturalWidth, h: im.naturalHeight }; };
      im.src = lawSrc(page);
    }
    if (hasLaws) {
      fetch(base + 'laws-crops.json?v=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (!d) return;
          crops = {};
          (d.crops || d || []).forEach(function (c) { if (c && c.n) { crops[c.n] = c; loadSize(c.page); } });
        })
        .catch(function () {});
    }
    host.innerHTML = '';

    var wrap = el('div', 'ov-wrap');
    var note = el('div', 'ov-note');
    note.textContent = 'هذه ورقة الوزارة الأصلية كما هي. الإجابة بالنقر على الخيار أو الكتابة في المربّع.';
    wrap.appendChild(note);
    /* سطر تعليمات قصير فوق الورقة: لا يدخل الطباعة ولا يمسّ قياسات الورقة
       (المستطيلات تُحسب نسبةً من كل صفحة، وما يُضاف فوقها لا يزحزحها). */
    var howto = el('div', 'ov-howto');
    howto.textContent = 'اضغط الدائرة للاختيار'
      + (hasLaws ? '، و«؟» لمراجعة قانون السؤال' : '')
      + '، و«✓» لشرح الإجابة بعد «أنهِ الاختبار».';
    wrap.appendChild(howto);

    (ov.pages || []).forEach(function (file, idx) {
      /* رقم الصفحة من اسم الملف، لا من ترتيب المصفوفة: p-03.jpg وp03.jpg وp-3.jpg كلها تعني ٣،
         وp-1.jpg تعني ١ (الترقيم يبدأ من ١ في boxes.json وفي أسماء الملفات معًا). */
      var mm = /p(?:age)?-?(\d+)/.exec(file);
      var pno = mm ? +mm[1] : idx + 1;
      /* غلاف ثابت: ارتفاعه نسبة الصورة نفسها، فلا يحرّكه ما يُضاف بعده */
      var frame = el('div', 'ov-frame');
      var pg = el('div', 'ov-page');
      pg.setAttribute('style', 'aspect-ratio:' + W + '/' + H + ';');
      var img = el('img', 'ov-img');
      img.src = base + file;
      img.alt = 'صفحة ' + pno;
      img.loading = idx ? 'lazy' : 'eager';
      pg.appendChild(img);

      var anchors = {};
      (ov.boxes || []).filter(function (b) {
        var bp = +b.p;
        if (!(bp >= 1) || bp > (ov.pages || []).length) {
          if (!window.MEX_OVERLAY_WARNED) { window.MEX_OVERLAY_WARNED = {}; }
          if (!window.MEX_OVERLAY_WARNED[bp]) {
            window.MEX_OVERLAY_WARNED[bp] = 1;
            console.warn('overlay: مستطيل بصفحة خارج النطاق p=' + b.p + ' أُهمل');
          }
          return false;
        }
        return bp === pno;
      }).forEach(function (b) {
        if (b.q) {
          var an = anchors[b.q] || (anchors[b.q] = { y: 1e9, x: 0 });
          an.y = Math.min(an.y, b.cy != null ? b.cy - (b.r || 0) : b.y);
          an.x = Math.max(an.x, b.cx != null ? b.cx : b.x + b.w);
        }
        var css;
        var isCircle = (b.cx != null && b.cy != null && b.r);
        if (isCircle) {
          /* منطقة الضغط دائرة على الدائرة المطبوعة نفسها: لا تغطية لنص الخيار */
          css = 'left:' + pct(b.cx, W) + ';top:' + pct(b.cy, H) +
                ';width:' + pct(b.r * 2, W) + ';height:' + pct(b.r * 2, H) +
                ';transform:translate(-50%,-50%);border-radius:50%;';
        } else {
          css = 'left:' + pct(b.x, W) + ';top:' + pct(b.y, H) + ';width:' + pct(b.w, W) + ';height:' + pct(b.h, H) + ';';
        }
        if (b.kind === 'input') {
          var padIn = el('div', 'ov-inputwrap', css);
          var inp = el('textarea', 'ov-input');
          inp.setAttribute('aria-label', 'إجابة السؤال ' + (b.q || ''));
          inp.addEventListener('input', function () { answers['q' + b.q] = inp.value; });
          padIn.appendChild(inp);
          padIn.addEventListener('click', function () { inp.focus(); });
          pg.appendChild(padIn);
          taps.push(padIn);
        } else {
          var btn = el('button', 'ov-opt' + (isCircle ? ' ov-opt-round' : ''), css);
          btn.type = 'button';
          btn.setAttribute('aria-label', 'خيار ' + (b.i + 1) + ' للسؤال ' + b.q);
          btn.dataset.q = b.q; btn.dataset.i = b.i;
          pg.appendChild(btn);
          taps.push(btn);
        }
      });
      /* أهداف اللمس تتوسّع إلى ٤٤px فتتداخل بين الخيارات المتقاربة؛ لذلك النقرة تُحال
         إلى الدائرة الأقرب لنقطة اللمس، فلا تختار الهامشُ الشفاف جارًا خاطئًا. */
      pg.addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== pg && !(t.classList && t.classList.contains('ov-opt'))) t = t.parentNode;
        if (!t || t === pg || !t.dataset || !t.dataset.q) return;
        var q = t.dataset.q, best = null, bd = Infinity;
        [].slice.call(pg.querySelectorAll('.ov-opt[data-q="' + q + '"]')).forEach(function (o) {
          var r = o.getBoundingClientRect();
          var dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
          var d = dx * dx + dy * dy;
          if (d < bd) { bd = d; best = o; }
        });
        if (!best) return;
        [].slice.call(pg.querySelectorAll('.ov-opt[data-q="' + q + '"]')).forEach(function (o) { o.classList.remove('is-on'); });
        best.classList.add('is-on');
        answers['q' + q] = +best.dataset.i;
      });

      /* عمود هامش السؤال: زر القانون (؟) ثم زر الحل (✓) بعد التصحيح.
         الزرّان خارج نصّ الورقة وفوق الصفحة بالقياس النسبي، فلا يزحزحان سؤالًا. */
      Object.keys(anchors).forEach(function (q) {
        var it = items[+q] || {};
        var an = anchors[q];
        /* نترك للزر عرضه وهامشه داخل الصفحة، وإلا قصّته حافة الورقة على الهاتف */
        var gut = el('div', 'ov-gutter',
          'left:' + pct(Math.min(W - 74, an.x + 16), W) + ';top:' + pct(Math.max(4, an.y - 6), H) + ';');
        if (it.laws && it.laws.length) {
          var lb = el('button', 'ov-laws');
          lb.type = 'button';
          lb.textContent = '؟';
          lb.setAttribute('aria-label', 'مساعدة بقانون السؤال ' + q);
          lb.title = 'مساعدة بقانون';
          lb.dataset.laws = it.laws.join(',');
          lb.addEventListener('click', function (ev) { ev.preventDefault(); openLaws(it.laws, p, crops, lawSrc, lawSizes); });
          gut.appendChild(lb);
        }
        pg.appendChild(gut);
        solSpots.push({ gut: gut, q: q, it: it });
      });
      frame.appendChild(pg);
      /* شرح الأسئلة يبقى خارج غلاف الصفحة: لا يغيّر ارتفاعها ولا يزحزح المستطيلات */
      var sols = el('div', 'ov-sols');
      sols.dataset.page = String(pno);
      frame.appendChild(sols);
      wrap.appendChild(frame);
      pages.push(pg);
    });

    /* هدف اللمس يُقاس بوحدات الشاشة لا بوحدات صورة الورقة: الصورة تُعرض بمقياس صغير
       (عرض الهاتف ÷ ١٢٤٠) فتكون الدائرة ~٩px. نضيف هامشًا شفافًا حتى يبلغ الهدف ٤٤px. */
    function sizeTaps() {
      taps.forEach(function (t) {
        var r = t.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var s = Math.min(r.width, r.height);
        var pad = Math.max(0, (44 - s) / 2);
        if (pad > 26) pad = 26;          /* لا يبتلع هامش اللمس الخيار المجاور */
        t.style.setProperty('--tap', pad.toFixed(1) + 'px');
      });
    }
    /* ضمان أخير: أي زر هامش يخرج عن حافة الورقة يُزاح يسارًا بقدر تجاوزه،
       فلا يُقصّ على أي عرض شاشة. */
    function keepGuttersInside() {
      [].slice.call(wrap.querySelectorAll('.ov-gutter')).forEach(function (g) {
        g.style.transform = '';
        var pr = g.parentElement.getBoundingClientRect();
        var gr = g.getBoundingClientRect();
        var over = gr.right - (pr.right - 4);
        if (over > 0) g.style.transform = 'translateX(' + (-Math.ceil(over)) + 'px)';
      });
    }
    keepGuttersInside();
    if (window.requestAnimationFrame) requestAnimationFrame(keepGuttersInside);
    window.addEventListener('resize', keepGuttersInside);

    sizeTaps();
    window.addEventListener('resize', sizeTaps);
    if (window.requestAnimationFrame) requestAnimationFrame(sizeTaps);

    var bar = el('div', 'ov-bar');
    var res = el('div', 'ov-res');
    var btnEnd = el('button', 'ov-submit');
    btnEnd.type = 'button';
    btnEnd.textContent = 'أنهِ الاختبار';
    btnEnd.addEventListener('click', function () {
      /* التصحيح من نموذج الحل الوزاري وحده: ov.key[q] = رقم الخيار الصحيح كما في النموذج.
         الأسئلة الكتابية (input) لا تُصحَّح آليًا، لكن يُعرض لها حلّها النموذجي بعد التسليم. */
      var qs = {};
      (ov.boxes || []).forEach(function (b) {
        if (b.q && (b.kind === 'option' || b.kind === 'input')) qs[b.q] = 1;
      });
      qs = Object.keys(qs).sort(function (a, b) { return a - b; });
      var ok = 0, optTotal = 0, written = 0;
      /* ورقة حلولها من إعدادنا لا من نموذج الوزارة: تعلن الورقة ذلك بـ keySource:"own"
         (أو ownKey:true) فلا تدّعي أن التصحيح على نموذج الوزارة. */
      var ownKey = (p.keySource === 'own') || (p.ownKey === true);
      qs.forEach(function (q) {
        var it = items[+q] || {};
        var right = it.a, given = answers['q' + q];
        var isOpt = it.a != null && it.o && it.o.length;
        if (isOpt) { optTotal++; if (given === right) ok++; }
        else if (given != null && String(given).trim() !== '') written++;
        wrap.querySelectorAll('.ov-opt[data-q="' + q + '"]').forEach(function (o) {
          var i = +o.dataset.i;
          o.classList.remove('is-right', 'is-wrong');
          if (!isOpt) return;                       /* لا علامة على خيار بلا مفتاح */
          if (i === right) o.classList.add('is-right');
          else if (i === given) o.classList.add('is-wrong');
        });
        /* الشرح القديم أسفل الورقة أُزيل: الشرح الوحيد هو ورقة ✓ لكل سؤال. */
      });
      /* زر ✓ بجانب كل سؤال: يظهر بعد التصحيح فقط، ويفتح حلّ السؤال المخزّن في الورقة. */
      solSpots.forEach(function (sp) {
        var it = sp.it || {};
        var has = (it.sol && it.sol.length) || it.e || (it.points && it.points.length);
        if (!has || !sp.gut || sp.gut.querySelector('.ov-solbtn')) return;
        var b = el('button', 'ov-solbtn');
        b.type = 'button';
        b.textContent = '✓';
        b.title = 'شرح الحل';
        b.setAttribute('aria-label', 'حل السؤال ' + sp.q);
        b.addEventListener('click', function (ev) {
          ev.preventDefault();
          if (window.MEX_SOLPANEL) window.MEX_SOLPANEL.open({ n: +sp.q, it: it, rich: fmt });
          else {
            var box = wrap.querySelector('.ov-sol[data-q="' + sp.q + '"]');
            if (box) box.scrollIntoView({ block: 'center' });
          }
        });
        sp.gut.appendChild(b);
      });
      res.textContent = optTotal
        ? ('الدرجة: ' + ok + ' من ' + optTotal + ' — ' + (ownKey ? 'على حلول أُعدّت لهذه الورقة' : 'على نموذج الحل الوزاري') +
           (written ? ' • ' + written + ' إجابة كتابية معروضة بلا تصحيح آلي' : ''))
        : ('أجبت عن ' + Object.keys(answers).length + ' بندًا.');
    });
    bar.appendChild(btnEnd);
    bar.appendChild(res);
    wrap.appendChild(bar);
    host.appendChild(wrap);
  }

  /* للفحص البصري: ?lawsdemo=1 يفتح نافذة قانون أول سؤال موسوم */
  if (/[?&]lawsdemo=/.test(location.search)) {
    var want = (/[?&]lawsdemo=(\d+)/.exec(location.search) || [])[1];
    /* ننتظر ظهور أزرار القوانين: بعض الأوراق تُبنى طبقتها بعد جلب boxes.json،
       فمؤقّت ثابت كان يسبق الأزرار فلا تُفتح النافذة. */
    var tries = 0;
    var tick = setInterval(function () {
      var all = [].slice.call(document.querySelectorAll('.ov-laws'));
      if (!all.length) { if (++tries > 40) clearInterval(tick); return; }
      clearInterval(tick);
      var b = want ? all.filter(function (x) { return (',' + x.dataset.laws + ',').indexOf(',' + want + ',') > -1; })[0] : all[0];
      if (b) b.click();
    }, 150);
  }
  /* للفحص الآلي: ?taptest=1 يقيس هدف اللمس الفعلي لأول خيار ولأول خانة كتابة */
  if (/[?&]taptest=1/.test(location.search)) {
    setTimeout(function () {
      function hit(el0) {
        if (!el0) return 'none';
        var r = el0.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        function span(dx, dy) {
          var a = 0;
          for (var d = 1; d <= 90; d += 1) {
            var e = document.elementFromPoint(cx + dx * d, cy + dy * d);
            if (!e || !(e === el0 || el0.contains(e))) break;
            a = d;
          }
          return a;
        }
        var w = span(1, 0) + span(-1, 0) + 1, h = span(0, 1) + span(0, -1) + 1;
        return 'box=' + Math.round(r.width) + 'x' + Math.round(r.height) +
               ' tap=' + (getComputedStyle(el0).getPropertyValue('--tap') || 'none') +
               ' hit=' + w + 'x' + h;
      }
      var opt = document.querySelector('.ov-opt');
      if (opt) {
        var rr = opt.getBoundingClientRect();
        window.scrollTo(0, Math.max(0, rr.top + window.pageYOffset - 300));
      }
      var inp = document.querySelector('.ov-inputwrap') || document.querySelector('.ov-input');
      var o = document.createElement('pre'); o.id = 'taplog';
      o.style.cssText = 'direction:ltr;text-align:left;font:12px monospace;white-space:pre-wrap';
      document.body.appendChild(o);
      setTimeout(function () {
        var r0 = opt ? opt.getBoundingClientRect() : null;
        var probe = r0 ? document.elementsFromPoint(r0.left + r0.width / 2, r0.top + r0.height / 2)
          .slice(0, 3).map(function (x) { return x.tagName + '.' + (x.className || ''); }).join(' > ') : 'none';
        o.textContent = 'OPT ' + hit(opt) + '\nPROBE ' + probe + '\nRECT ' + (r0 ? Math.round(r0.top) + ',' + Math.round(r0.left) : '') + '\nINPUT ' + hit(inp) +
          '\nVP ' + window.innerWidth + ' CW ' + document.documentElement.clientWidth;
      }, 600);
    }, 1200);
  }
  /* للفحص البصري: ?imgdemo=1 يختار خيارًا (الخاطئ إن أمكن) ويكتب في أول فراغ ثم يُنهي الاختبار،
     لفحص موضع ✓/✕ وشرح المفردات الكتابية وطباعة العلامات. */
  if (/[?&]imgdemo=1/.test(location.search)) {
    setTimeout(function () {
      var right = (LAST_ITEMS[0] || {}).a;
      var opts = [].slice.call(document.querySelectorAll('.ov-opt[data-q="1"]'));
      var pick = opts.filter(function (o) { return +o.dataset.i !== right; })[0] || opts[0];
      if (pick) pick.click();
      var inp = document.querySelector('.ov-input');
      if (inp) {
        inp.value = 'إجابة تجريبية';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      var sub = document.querySelector('.ov-submit');
      if (sub) setTimeout(function () { sub.click(); }, 400);
    }, 900);
  }
  window.MEX_FMT = fmt;   /* لفحص اتجاه الشرح آليًا */
  window.MEX_OVERLAY = {
    render: render,
    load: function (host, p) {
      /* الورقة قد تحمل طبقتها كاملة داخل ملفها (p.overlay مع boxes) فلا حاجة لملف خارجي.
         أما إذا كانت p.overlay بلا boxes فالمستطيلات في boxes.json بجانب الصور. */
      if (p.overlay && p.overlay.pages && p.overlay.pages.length &&
          p.overlay.boxes && p.overlay.boxes.length) { render(host, p, p.overlay); return; }
      fetch(siteUrl('/My-Exams/shared/overlay/' + p.id + '/boxes.json') + '?v=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) { render(host, p, d); })
        .catch(function () {
          host.innerHTML = '<div class="sheet"><p style="padding:24px;text-align:center;color:#8e1c1c">' +
            'لا توجد طبقة لهذه الورقة بعد.</p></div>';
        });
    }
  };
})();
