/* وضع «صورة + طبقة» — الورقة الأصلية كما هي، وفوقها طبقة تفاعلية فقط.
   لا نعيد بناء نص ولا ننقل سؤالًا: الصفحة صورة من ورقة الوزارة، والمستطيلات مرسومة عليها.
   البيانات: p.overlay = { w, h, pages:[...], boxes:[{p,x,y,w,h,kind,q,i}], key:{q:index} }
   kind: "option" (خيار قابل للنقر) أو "input" (فراغ يصبح مربع كتابة). */
(function () {
  'use strict';
  if (window.MEX_OVERLAY) return;


  /* تنسيق مصغّر للرياضة: [[...]] كتلة LTR، و^ رمز أس مرتفع، والأرقام العربية كما هي. */
  function fmt(v) {
    var t = String(v == null ? '' : v);
    t = t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    var D = '[\\u0660-\\u0669\\d]';
    var OP = '[=\\u2248\\u2260\\u2264\\u2265<>+\\u2212\\u00d7\\u00f7^\\u221a\\u2211\\u222a\\u2229]';
    function sup(x) { return x.replace(/([^\s<]{1,8})\^([^\s<]{1,8})/g, '$1<sup>$2</sup>'); }
    function iso(x) { return '<bdi dir="ltr" style="unicode-bidi:isolate">' + x + '</bdi>'; }
    /* نطبّق القواعد على النص وحده، لا على الوسوم التي أضفناها */
    function mapText(str, fn) {
      return str.split(/(<[^>]+>)/).map(function (seg) {
        return seg.charAt(0) === '<' ? seg : fn(seg);
      }).join('');
    }
    /* ١) كتل [[...]] والأقواس {..} [..] تُستخرج فلا تمسّها القواعد التالية */
    var blocks = [], groups = [];
    t = t.replace(/\[\[([^\]]+)\]\]/g, function (m, x) {
      blocks.push(x); return '\u0005' + String.fromCharCode(97 + blocks.length - 1) + '\u0006';
    });
    t = t.replace(/\{[^{}]*\}|\[[^\[\]]*\]/g, function (m) {
      groups.push(m); return '\u0007' + String.fromCharCode(97 + groups.length - 1) + '\u0008';
    });
    t = mapText(t, function (seg) {
      /* ٢) قوة على حرف عربي: ه^٣ */
      seg = seg.replace(/[\u0621-\u06FF]{1,3}\^[\u0660-\u0669\d]+/g, function (m) { return iso(sup(m)); });
      /* ٣) سلسلة حسابية تبدأ برقم: ٠٫٦٩ = ١٫٢١ − ١٫٩ */
      var chain = new RegExp('(' + D + '[\\u0660-\\u0669\\d\\u066b\\u066c.,]*' +
        '(?:\\s*' + OP + '\\s*(?:' + D + '[\\u0660-\\u0669\\d\\u066b\\u066c.,]*|[^\\s<]+))*)', 'g');
      seg = mapText(seg, function (x) { return x.replace(chain, function (m) { return iso(sup(m)); }); });
      /* ٤) رموز منفردة تُعزل باتجاهها فلا تنقلب في السياق العربي */
      seg = mapText(seg, function (x) {
        return x.replace(/[=\u2212\u222a\u2229\u2264\u2265\u2260\u2282\u2283\u221a\u220f\u222b]/g, function (m) { return iso(m); });
      });
      /* ٥) ∑ تُعرض معكوسة أفقيًا كما في الكتابة الرياضية العربية — آخر خطوة */
      seg = mapText(seg, function (x) {
        return x.replace(/\u2211/g, '<span class="ov-mirror">\u2211</span>');
      });
      return seg;
    });
    /* ٦) إعادة الأقواس ثم كتل المؤلف، معزولة */
    t = t.replace(/\u0007([a-z])\u0008/g, function (m, ch) { return iso(groups[ch.charCodeAt(0) - 97]); });
    t = t.replace(/\u0005([a-z])\u0006/g, function (m, ch) { return iso(sup(blocks[ch.charCodeAt(0) - 97])); });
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
        node.items.forEach(function (it) {
          n++;
          out[n] = it;
        });
      }
      Object.keys(node).forEach(function (k) {
        if (k !== 'items' && typeof node[k] === 'object') walk(node[k]);
      });
    }
    (P.sections || []).forEach(walk);
    return out;
  }

  function render(host, p, boxesData) {
    var ov = boxesData || p.overlay, W = ov.w || 1240, H = ov.h || 1754;
    var items = itemsIndex(p);
    var base = '/shared/overlay/' + p.id + '/';
    var answers = {}, pages = [];
    host.innerHTML = '';

    var wrap = el('div', 'ov-wrap');
    var note = el('div', 'ov-note');
    note.textContent = 'هذه ورقة الوزارة الأصلية كما هي. الإجابة بالنقر على الخيار أو الكتابة في المربّع.';
    wrap.appendChild(note);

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
          var inp = el('textarea', 'ov-input', css);
          inp.setAttribute('aria-label', 'إجابة السؤال ' + (b.q || ''));
          inp.addEventListener('input', function () { answers['q' + b.q] = inp.value; });
          pg.appendChild(inp);
        } else {
          var btn = el('button', 'ov-opt' + (isCircle ? ' ov-opt-round' : ''), css);
          btn.type = 'button';
          btn.setAttribute('aria-label', 'خيار ' + (b.i + 1) + ' للسؤال ' + b.q);
          btn.dataset.q = b.q; btn.dataset.i = b.i;
          btn.addEventListener('click', function () {
            pg.querySelectorAll('.ov-opt[data-q="' + b.q + '"]').forEach(function (o) { o.classList.remove('is-on'); });
            btn.classList.add('is-on');
            answers['q' + b.q] = +b.i;
          });
          pg.appendChild(btn);
        }
      });
      frame.appendChild(pg);
      /* شرح الأسئلة يبقى خارج غلاف الصفحة: لا يغيّر ارتفاعها ولا يزحزح المستطيلات */
      var sols = el('div', 'ov-sols');
      sols.dataset.page = String(pno);
      frame.appendChild(sols);
      wrap.appendChild(frame);
      pages.push(pg);
    });

    var bar = el('div', 'ov-bar');
    var res = el('div', 'ov-res');
    var btnEnd = el('button', 'ov-submit');
    btnEnd.type = 'button';
    btnEnd.textContent = 'أنهِ الاختبار';
    btnEnd.addEventListener('click', function () {
      /* التصحيح من نموذج الحل الوزاري وحده: ov.key[q] = رقم الخيار الصحيح كما في النموذج. */
      var qs = {};
      (ov.boxes || []).forEach(function (b) { if (b.kind === 'option' && b.q) qs[b.q] = 1; });
      qs = Object.keys(qs);
      var ok = 0;
      qs.forEach(function (q) {
        var it = items[+q] || {};
        var right = it.a, given = answers['q' + q];
        if (given === right) ok++;
        wrap.querySelectorAll('.ov-opt[data-q="' + q + '"]').forEach(function (o) {
          var i = +o.dataset.i;
          o.classList.remove('is-right', 'is-wrong');
          if (i === right) o.classList.add('is-right');
          else if (i === given) o.classList.add('is-wrong');
        });
        var solText = it.e || (it.sol && it.sol.length ? it.sol.join(' ') : '');
        var s = solText ? { text: solText } : null;
        if (s && !wrap.querySelector('.ov-sol[data-q="' + q + '"]')) {
          var box = el('div', 'ov-sol');
          box.dataset.q = q;
          var h = el('b');
          h.innerHTML = fmt('حل السؤال ' + q + (it.a != null && it.o ? ' — الجواب: ' + optLabel(it, it.a) : '') + ':');
          box.appendChild(h);
          if (s.text) {
            var tx = el('p', 'ov-soltext');
            tx.innerHTML = fmt(s.text);
            box.appendChild(tx);
          }
          var bq = (ov.boxes || []).filter(function (b) { return +b.q === +q; })[0] || {};
          var solHost = wrap.querySelector('.ov-sols[data-page="' + bq.p + '"]');
          (solHost || wrap).appendChild(box);
        }
      });
      res.textContent = qs.length ? ('الدرجة: ' + ok + ' من ' + qs.length + ' — على نموذج الحل الوزاري') : ('أجبت عن ' + Object.keys(answers).length + ' بندًا.');
    });
    bar.appendChild(btnEnd);
    bar.appendChild(res);
    wrap.appendChild(bar);
    host.appendChild(wrap);
  }

  /* للفحص البصري: ?imgdemo=1 يجيب أول سؤال ثم يُنهي الاختبار */
  if (/[?&]imgdemo=1/.test(location.search)) {
    setTimeout(function () {
      var b = document.querySelector('.ov-opt[data-q="1"]');
      if (b) b.click();
      var sub = document.querySelector('.ov-submit');
      if (sub) setTimeout(function () { sub.click(); }, 300);
    }, 800);
  }
  window.MEX_OVERLAY = {
    render: render,
    load: function (host, p) {
      /* الورقة قد تحمل طبقتها كاملة داخل ملفها (p.overlay مع boxes) فلا حاجة لملف خارجي.
         أما إذا كانت p.overlay بلا boxes فالمستطيلات في boxes.json بجانب الصور. */
      if (p.overlay && p.overlay.pages && p.overlay.pages.length &&
          p.overlay.boxes && p.overlay.boxes.length) { render(host, p, p.overlay); return; }
      fetch('/shared/overlay/' + p.id + '/boxes.json?v=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) { render(host, p, d); })
        .catch(function () {
          host.innerHTML = '<div class="sheet"><p style="padding:24px;text-align:center;color:#8e1c1c">' +
            'لا توجد طبقة لهذه الورقة بعد.</p></div>';
        });
    }
  };
})();
