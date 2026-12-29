/* وضع «صورة + طبقة» — الورقة الأصلية كما هي، وفوقها طبقة تفاعلية فقط.
   لا نعيد بناء نص ولا ننقل سؤالًا: الصفحة صورة من ورقة الوزارة، والمستطيلات مرسومة عليها.
   البيانات: p.overlay = { w, h, pages:[...], boxes:[{p,x,y,w,h,kind,q,i}], key:{q:index} }
   kind: "option" (خيار قابل للنقر) أو "input" (فراغ يصبح مربع كتابة). */
(function () {
  'use strict';
  if (window.MEX_OVERLAY) return;

  function el(tag, cls, css) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (css) e.setAttribute('style', css);
    return e;
  }
  function pct(v, of) { return (v / of * 100).toFixed(3) + '%'; }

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

  function render(host, p) {
    var ov = p.overlay, W = ov.w || 1240, H = ov.h || 1754;
    var items = itemsIndex(p);
    var base = '/shared/overlay/' + p.id + '/';
    var answers = {}, pages = [];
    host.innerHTML = '';

    var wrap = el('div', 'ov-wrap');
    var note = el('div', 'ov-note');
    note.textContent = 'هذه ورقة الوزارة الأصلية كما هي. الإجابة بالنقر على الخيار أو الكتابة في المربّع.';
    wrap.appendChild(note);

    (ov.pages || []).forEach(function (file, idx) {
      var pno = idx + 1;
      var pg = el('div', 'ov-page');
      var img = el('img', 'ov-img');
      img.src = base + file;
      img.alt = 'صفحة ' + pno;
      img.loading = idx ? 'lazy' : 'eager';
      pg.appendChild(img);

      (ov.boxes || []).filter(function (b) { return +b.p === pno; }).forEach(function (b) {
        var css = 'left:' + pct(b.x, W) + ';top:' + pct(b.y, H) + ';width:' + pct(b.w, W) + ';height:' + pct(b.h, H) + ';';
        if (b.kind === 'input') {
          var inp = el('textarea', 'ov-input', css);
          inp.setAttribute('aria-label', 'إجابة السؤال ' + (b.q || ''));
          inp.addEventListener('input', function () { answers['q' + b.q] = inp.value; });
          pg.appendChild(inp);
        } else {
          var btn = el('button', 'ov-opt', css);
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
      wrap.appendChild(pg);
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
      (ov.boxes || []).forEach(function (b) { if (b.kind === 'option') qs[b.q] = 1; });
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
        var s = it.e ? { text: it.e } : null;
        if (s && !wrap.querySelector('.ov-sol[data-q="' + q + '"]')) {
          var box = el('div', 'ov-sol');
          box.dataset.q = q;
          var h = el('b');
          h.textContent = 'حل السؤال ' + q + (it.a != null && it.o ? ' — الجواب: ' + it.o[it.a] : '') + ':';
          box.appendChild(h);
          if (s.text) {
            var tx = el('p', 'ov-soltext');
            tx.textContent = s.text;
            box.appendChild(tx);
          }
          var pg = wrap.querySelectorAll('.ov-page')[+((ov.boxes || []).filter(function (b) { return +b.q === +q; })[0] || {}).p - 1];
          (pg || wrap).appendChild(box);
        }
      });
      res.textContent = qs.length ? ('الدرجة: ' + ok + ' من ' + qs.length + ' — على نموذج الحل الوزاري') : ('أجبت عن ' + Object.keys(answers).length + ' بندًا.');
    });
    bar.appendChild(btnEnd);
    bar.appendChild(res);
    wrap.appendChild(bar);
    host.appendChild(wrap);
  }

  window.MEX_OVERLAY = { render: render };
})();
