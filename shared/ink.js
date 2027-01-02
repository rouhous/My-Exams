/* شريط الكتابة والرسم على ورقة الاختبار: قلم حرّ، مسطرة (خط مستقيم)، ممحاة، واختيار لون.
   الرسم على الشاشة فقط: لا يُطبع، ولا يدخل PDF، ولا يُرسل إلى التصحيح، ولا يمسّ الإعلان. */
(function () {
  'use strict';
  if (window.MEX_INK || document.getElementById('ink-layer')) return;

  var COLORS = ['#1e6fd9', '#b00020', '#1b7f3b'];   /* أزرق واضح، أحمر، أخضر */
  var strokes = [];          /* {c, w, pts:[{x,y}...], line:bool} */
  var tool = 'pen', color = COLORS[0], drawing = false, cur = null, rulerStart = null;
  var canvas, ctx, bar, on = false;

  function css() {
    var s = document.createElement('style');
    s.textContent =
      '#ink-layer{position:fixed;inset:0;z-index:55;pointer-events:none;touch-action:auto}' +
      '#ink-layer.active{pointer-events:auto;touch-action:none}' +
      '#ink-bar{position:fixed;inset-inline:0;top:0;z-index:70;display:flex;gap:4px;justify-content:center;' +
      'align-items:center;padding:5px 6px;background:#0f4c55;color:#fff;font:inherit;font-size:13px;' +
      'box-shadow:0 2px 8px rgba(0,0,0,.15);flex-wrap:nowrap}' +
      '#ink-bar .ink-row{display:flex;gap:5px;justify-content:center;align-items:center;flex-wrap:nowrap;width:100%}' +
      '#ink-bar button{font:inherit;font-size:12px;font-weight:700;border:0;border-radius:9px;padding:5px 7px;white-space:nowrap;' +
      'background:#ffffff22;color:#fff;cursor:pointer}' +
      '#ink-bar button.on{background:#fff;color:#0f4c55}' +
      '#ink-bar .sw{width:19px;height:19px;border-radius:50%;border:2px solid #ffffff88;cursor:pointer;flex:none}' +
      '#ink-bar .sw.on{border-color:#fff;transform:scale(1.12)}' +
      'body.ink-on{padding-top:44px}' +
      '@media print{#ink-layer,#ink-bar{display:none!important}body.ink-on{padding-top:0}}';
    document.head.appendChild(s);
  }

  function size() {
    var dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redraw();
  }

  function redraw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    strokes.forEach(function (s) {
      ctx.strokeStyle = s.c; ctx.lineWidth = s.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
      ctx.beginPath();
      if (s.line && s.pts.length > 1) {
        ctx.moveTo(s.pts[0].x, s.pts[0].y);
        ctx.lineTo(s.pts[s.pts.length - 1].x, s.pts[s.pts.length - 1].y);
      } else {
        s.pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
      }
      ctx.stroke();
    });
    ctx.globalCompositeOperation = 'source-over';
  }

  function pos(e) {
    var r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function start(e) {
    if (!on) return;
    drawing = true;
    var p = pos(e);
    cur = { c: color, w: tool === 'eraser' ? 18 : 2.4, pts: [p], line: tool === 'ruler', erase: tool === 'eraser' };
    if (tool === 'ruler') cur.pts.push(p);
    strokes.push(cur);
    e.preventDefault();
  }
  function move(e) {
    if (!drawing || !cur) return;
    var p = pos(e);
    if (cur.line) { cur.pts[1] = p; } else { cur.pts.push(p); }
    redraw();
    e.preventDefault();
  }
  function end(e) { drawing = false; cur = null; if (e) e.preventDefault(); }

  function build() {
    bar = document.createElement('div');
    bar.id = 'ink-bar';
    /* سطر واحد لا يلتف: القلم، الألوان الثلاثة، الممحاة، المسطرة، و«مسح الكل»،
       و«اكتب» معهم إن اتّسع العرض. */
    bar.innerHTML =
      '<div class="ink-row">' +
        '<button id="ink-toggle" type="button">✏️ اكتب</button>' +
        '<button id="ink-pen" type="button" class="on">قلم</button>' +
        '<span id="ink-sws" style="display:flex;gap:5px;align-items:center"></span>' +
        '<button id="ink-eraser" type="button">ممحاة</button>' +
        '<button id="ink-ruler" type="button">مسطرة</button>' +
        '<button id="ink-clear" type="button">مسح الكل</button>' +
      '</div>';
    document.body.appendChild(bar);

    /* لا يغطّي شريط أدوات الورقة: يُثبَّت أسفله بمقاسه الفعلي. */
    function place() {
      var off = 0;
      Array.prototype.forEach.call(document.body.children, function (el) {
        if (el === bar) return;
        var st = getComputedStyle(el);
        if (st.position !== 'fixed') return;
        var r = el.getBoundingClientRect();
        if (r.top <= 8 && r.height > 10 && r.height < 140) off = Math.max(off, r.bottom);
      });
      bar.style.top = off + 'px';
      document.body.style.paddingTop = (off + bar.offsetHeight) + 'px';
    }
    place();
    addEventListener('resize', place);
    /* سطر واحد: إن ضاق العرض أُخفي زر «اكتب» وحده، ولا يُضاف سطر ثانٍ. */
    function fit() {
      var t = bar.querySelector('#ink-toggle');
      if (!t) return;
      t.style.display = '';
      if (bar.scrollWidth > bar.clientWidth + 1) t.style.display = 'none';
    }
    fit();
    addEventListener('resize', fit);

    var sws = bar.querySelector('#ink-sws');
    COLORS.forEach(function (c, i) {
      var b = document.createElement('span');
      b.className = 'sw' + (i === 0 ? ' on' : '');
      b.style.background = c;
      b.dataset.c = c;
      b.addEventListener('click', function () {
        color = c;
        sws.querySelectorAll('.sw').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
      });
      sws.appendChild(b);
    });

    function pick(t) {
      tool = t;
      ['pen', 'ruler', 'eraser'].forEach(function (k) {
        bar.querySelector('#ink-' + k).classList.toggle('on', k === t);
      });
    }
    bar.querySelector('#ink-pen').onclick = function () { pick('pen'); };
    bar.querySelector('#ink-ruler').onclick = function () { pick('ruler'); };
    bar.querySelector('#ink-eraser').onclick = function () { pick('eraser'); };
    bar.querySelector('#ink-clear').onclick = function () { strokes = []; redraw(); };
    bar.querySelector('#ink-toggle').onclick = function () {
      on = !on;
      this.classList.toggle('on', on);
      this.textContent = on ? '✋ توقّف' : '✏️ اكتب';
      canvas.classList.toggle('active', on);
      document.body.classList.toggle('ink-on', on);
      if (on) { try { canvas.focus(); } catch (e) {} }
    };
  }

  function init() {
    css();
    canvas = document.createElement('canvas');
    canvas.id = 'ink-layer';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    size();
    addEventListener('resize', size);
    canvas.addEventListener('pointerdown', start);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('pointerleave', end);
    build();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.MEX_INK = { strokes: function () { return strokes; } };
})();
