/* MEX_MATH — turns the papers' stored maths notation into LaTeX and renders it with KaTeX.
   The stored data is never rewritten: ^ powers, / fractions, √ and ∛ roots, ÷ × ± operators
   and Arabic-Indic digits are all interpreted here, at render time.
   KaTeX is bundled in the repo (shared/katex/), so exam time needs no network.

   Direction: these papers are set right-to-left, and the ministry's own formulas follow the
   sentence (root hook on the right with the bar running left, powers to the left of the base,
   terms in reading order). That layout is off by default and switched on per page with
   ?mathdir=rtl, or by setting window.MEX_MATH_RTL = true before this file loads.
   Nothing is mirror-imaged: glyphs are drawn normally, only the order and the root's
   geometry change. */
(function () {
  'use strict';
  if (window.MEX_MATH) return;

  /* ---------- direction switch ---------- */
  function readRtl() {
    /* التخطيط من اليمين هو الافتراضي: الصيغة تتبع الجملة العربية، فتبدأ من اليمين
       وينتهي الأس إلى يسار أساسه، مع بقاء ترتيب المقاطع منطقيًّا.
       يُعطَّل بمعامل ?mathdir=ltr أو بتعيين MEX_MATH_RTL = false قبل تحميل هذا الملف. */
    try {
      var m = /[?&]mathdir=(rtl|ltr)/i.exec(String(location.search || ''));
      if (m) return m[1].toLowerCase() === 'rtl';
    } catch (e) {}
    if (typeof window.MEX_MATH_RTL === 'boolean') return window.MEX_MATH_RTL;
    return true;
  }

  var RTL = readRtl();

  /* ---------- tokenizer ---------- */
  var NUM = /[\u0660-\u06690-9]/;
  var AR = /[\u0621-\u06FF]/;
  var LAT = /[A-Za-z]/;

  function lex(src) {
    var s = String(src == null ? '' : src), out = [], i = 0, sp = false;
    /* كل رمز يعرف هل سبقه فراغ: في الرياضيات يُهمل الفراغ، فنحتاج علامة صريحة
       وإلا التصقت الكلمات والأعداد ببعضها («لط ص» تصير «لطص»). */
    function push(t) { t.sp = sp; out.push(t); sp = false; }
    while (i < s.length) {
      var c = s.charAt(i);
      if (/\s/.test(c)) { sp = true; i++; continue; }
      if (NUM.test(c)) {
        var j = i;
        while (j < s.length && /[\u0660-\u06690-9\u066B\u066C.,]/.test(s.charAt(j))) j++;
        push({ k: 'num', v: s.slice(i, j) }); i = j; continue;
      }
      if (AR.test(c)) {
        var k = i;
        while (k < s.length && AR.test(s.charAt(k))) k++;
        /* كلمات عربية متجاورة يفصلها فراغ تبقى نصًّا واحدًا بفراغه، فتُقرأ كلمات */
        for (;;) {
          var m = k;
          while (m < s.length && /\s/.test(s.charAt(m))) m++;
          if (m === k || m >= s.length || !AR.test(s.charAt(m))) break;
          while (m < s.length && AR.test(s.charAt(m))) m++;
          k = m;
        }
        push({ k: 'ar', v: s.slice(i, k).replace(/\s+/g, ' ') }); i = k; continue;
      }
      if (LAT.test(c)) {
        var l = i;
        while (l < s.length && LAT.test(s.charAt(l))) l++;
        push({ k: 'lat', v: s.slice(i, l) }); i = l; continue;
      }
      if (c === '(' || c === ')') { push({ k: c, v: c }); i++; continue; }
      push({ k: 'op', v: c }); i++;
    }
    return out;
  }

  /* ---------- helpers ---------- */
  function texText(v) { return '\\text{' + v + '}'; }

  function opTex(v) {
    switch (v) {
      case '÷': return '\\div';
      case '×': return '\\times';
      case '±': return '\\pm';
      case '∓': return '\\mp';
      case '≤': return '\\le';
      case '≥': return '\\ge';
      case '≠': return '\\ne';
      case '≈': return '\\approx';
      case '≡': return '\\equiv';
      case 'Σ': return '\\sum';
      case 'π': return '\\pi';
      case '°': return '^{\\circ}';
      case '−': case '-': return '-';
      case '←': case '⟵': case '⇒': case '⟹': return '\\Leftarrow';
      case '=': case '+': case '<': case '>': return v;
      case '\u00B4': case "'": return "'";
      case ',': case '،': return ',';
      case ':': return ':';
      case '%': return '\\%';
      default: return v;
    }
  }

  /* ---------- parser (precedence climbing) ---------- */
  function Parser(tokens) { this.t = tokens; this.i = 0; }
  Parser.prototype.peek = function () { return this.t[this.i]; };
  Parser.prototype.next = function () { return this.t[this.i++]; };
  Parser.prototype.done = function () { return this.i >= this.t.length; };

  var REL = { '=': 1, '<': 1, '>': 1, '≤': 1, '≥': 1, '≠': 1, '≈': 1, '≡': 1, '←': 1, '⟵': 1, '⇒': 1, '⟹': 1 };
  var ADD = { '+': 1, '-': 1, '−': 1, '±': 1, '∓': 1 };
  var MUL = { '×': 1, '÷': 1, '*': 1, '/': 1, '⁄': 1 };

  function startsAtom(tk) {
    if (!tk) return false;
    return tk.k === 'num' || tk.k === 'ar' || tk.k === 'lat' || tk.k === '(' || tk.k === '√' || tk.k === '∛' ||
      (tk.k === 'op' && (tk.v === '√' || tk.v === '∛' || tk.v === 'π' || tk.v === 'Σ'));
  }

  Parser.prototype.parseRel = function () {
    var left = this.parseAdd();
    while (!this.done()) {
      var tk = this.peek();
      if (tk.k === 'op' && REL[tk.v]) { this.next(); left = left + ' ' + opTex(tk.v) + ' ' + this.parseAdd(); continue; }
      if (tk.k === ')') break;
      if (!startsAtom(tk) && !(tk.k === 'op' && (ADD[tk.v] || MUL[tk.v] || tk.v === '^'))) {
        this.next(); left += opTex(tk.v); continue;
      }
      break;
    }
    return left;
  };

  Parser.prototype.parseAdd = function () {
    var left = this.parseMul();
    while (!this.done()) {
      var tk = this.peek();
      if (tk.k === 'op' && ADD[tk.v]) { this.next(); left = left + ' ' + opTex(tk.v) + ' ' + this.parseMul(); }
      else break;
    }
    return left;
  };

  Parser.prototype.parseMul = function () {
    var left = this.parsePow();
    while (!this.done()) {
      var tk = this.peek();
      if (tk.k === 'op' && (tk.v === '×' || tk.v === '*')) { this.next(); left += ' \\times ' + this.parsePow(); continue; }
      if (tk.k === 'op' && (tk.v === '÷')) { this.next(); left += ' \\div ' + this.parsePow(); continue; }
      if (tk.k === 'op' && (tk.v === '/' || tk.v === '⁄')) {
        this.next();
        var den = this.parsePow();
        left = '\\frac{' + left + '}{' + den + '}';
        continue;
      }
      /* ضرب ضمني: الفراغ في المصدر يصير فراغًا مرئيًّا، وإلا لصق العاملان */
      if (startsAtom(tk)) { left += (tk.sp ? '\\,' : '') + this.parsePow(); continue; }  /* implicit multiplication */
      break;
    }
    return left;
  };

  Parser.prototype.parsePow = function () {
    var base = this.parseAtom();
    var tk = this.peek();
    if (tk && tk.k === 'op' && (tk.v === '^')) {
      this.next();
      var exp;
      if (this.peek() && this.peek().k === '(') { exp = this.parseAtom(); }
      else { exp = this.parseAtom(); }
      return base + '^{' + exp + '}';
    }
    return base;
  };

  Parser.prototype.parseAtom = function () {
    var tk = this.next();
    if (!tk) return '';
    if (tk.k === 'num') return tk.v;
    if (tk.k === 'ar') return texText(tk.v);
    if (tk.k === 'lat') return tk.v.length === 1 ? tk.v : '\\text{' + tk.v + '}';
    if (tk.k === '(') {
      var inner = this.parseRel();
      if (this.peek() && this.peek().k === ')') this.next();
      return '\\left(' + inner + '\\right)';
    }
    if (tk.k === 'op') {
      if (tk.v === '√' || tk.v === '∛') {
        var idx = tk.v === '∛' ? '[3]' : '';
        var arg;
        if (this.peek() && this.peek().k === '(') arg = this.parseAtom();
        else arg = this.parseAtom();
        return '\\sqrt' + idx + '{' + arg.replace(/^\\left\(|\\right\)$/g, '') + '}';
      }
      if (tk.v === 'Σ') return '\\sum';
      if (tk.v === 'π') return '\\pi';
      if (tk.v === '-' || tk.v === '−') return '-';
      return opTex(tk.v);
    }
    return '';
  };

  function toTex(src) {
    var s = String(src == null ? '' : src);
    if (!s.trim()) return '';
    try {
      var p = new Parser(lex(s));
      var tex = p.parseRel();
      return tex.replace(/\s{2,}/g, ' ').trim();
    } catch (e) {
      return texText(s);
    }
  }

  /* ---------- right-to-left layout ----------
     The stored notation is read as a flat sequence of terms and operators, then written out
     in reverse so the terms sit in the sentence's reading order, the power goes to the left
     of its base, and a root becomes a bar over its radicand with the hook on the right. */
  function RParser(tokens) { this.t = tokens; this.i = 0; }
  RParser.prototype.peek = function () { return this.t[this.i]; };
  RParser.prototype.next = function () { return this.t[this.i++]; };

  RParser.prototype.list = function (stopAtParen) {
    var items = [];
    while (this.i < this.t.length) {
      var tk = this.peek();
      if (!tk) break;
      if (tk.k === ')' && stopAtParen) break;
      if (tk.k === 'op' && (tk.v === '/' || tk.v === '\u2044')) {
        this.next();
        var den = this.atom();
        if (den && this.peek() && this.peek().k === 'op' && this.peek().v === '^') {
          this.next();
          den = { pow: den, exp: this.atom() };
        }
        var num = items.length ? items.pop() : null;
        items.push({ frac: num, den: den });
        continue;
      }
      if (tk.k === 'op' && (REL[tk.v] || ADD[tk.v] || MUL[tk.v])) { this.next(); items.push({ op: tk.v }); continue; }
      var a = this.atom();
      if (!a) { this.next(); continue; }
      var nx = this.peek();
      if (nx && nx.k === 'op' && nx.v === '^') { this.next(); var e = this.atom(); a = { pow: a, exp: e }; }
      items.push(a);
    }
    return items;
  };

  RParser.prototype.atom = function () {
    var tk = this.peek();
    if (!tk) return null;
    if (tk.k === 'num') { this.next(); return { tex: tk.v, sp: tk.sp }; }
    if (tk.k === 'ar') { this.next(); return { tex: texText(tk.v), sp: tk.sp }; }
    if (tk.k === 'lat') { this.next(); return { tex: tk.v.length === 1 ? tk.v : '\\text{' + tk.v + '}', sp: tk.sp }; }
    if (tk.k === '(') {
      this.next();
      var inner = this.list(true);
      if (this.peek() && this.peek().k === ')') this.next();
      return { tex: '\\left(' + rSer(inner, true) + '\\right)', sp: tk.sp };
    }
    if (tk.k === 'op') {
      if (tk.v === '√' || tk.v === '∛') { this.next(); return { rad: this.atom(), idx: tk.v === '∛', sp: tk.sp }; }
      if (tk.v === 'Σ') { this.next(); return { tex: '\\sum', sp: tk.sp }; }
      if (tk.v === 'π') { this.next(); return { tex: '\\pi', sp: tk.sp }; }
      if (tk.v === '-' || tk.v === '−') {
        this.next();
        var n = this.atom();
        return { tex: '-' + (n ? rSer([n], true) : ''), sp: tk.sp };
      }
      this.next();
      return { tex: opTex(tk.v), sp: tk.sp };
    }
    this.next();
    return null;
  };

  function nodeTex(n) {
    if (!n) return '';
    if (n.pow) return rSer([n], true);
    if (n.rad) return rSer([n], true);
    return n.tex || '';
  }

  /* returns LaTeX, or an array of chunks when a root needs its own markup */
  function rSer(items, wantTex) {
    /* ترتيب المقاطع يتبع النص المنطقي دائمًا؛ الوضع من اليمين يغيّر شكل الجذر فقط. */
    var arr = items, chunks = [], i, it;
    function add(t) {
      if (!t) return;
      if (typeof chunks[chunks.length - 1] === 'string') chunks[chunks.length - 1] += t;
      else chunks.push(t);
    }
    for (i = 0; i < arr.length; i++) {
      it = arr[i];
      if (!it) continue;
      if (it.op) { add(' ' + opTex(it.op) + ' '); continue; }
      if (it.pow) {
        var base = nodeTex(it.pow), exp = nodeTex(it.exp);
        add(base + '^{' + exp + '}');
        continue;
      }
      if (it.frac) {
        add('\\frac{' + nodeTex(it.frac) + '}{' + nodeTex(it.den) + '}');
        continue;
      }
      if (it.rad) {
        var inner = nodeTex(it.rad).replace(/^\\left\(|\\right\)$/g, '');
        if (RTL) { chunks.push({ rad: inner, idx: !!it.idx }); continue; }
        add('\\sqrt' + (it.idx ? '[3]' : '') + '{' + inner + '}');
        continue;
      }
      add((it.sp && chunks.length ? '\\,' : '') + (it.tex || ''));
    }
    if (wantTex) {
      return chunks.map(function (c) { return typeof c === 'string' ? c : '\\sqrt{' + c.rad + '}'; }).join('');
    }
    return chunks;
  }

  function toTexRtl(src) {
    var s = String(src == null ? '' : src);
    if (!s.trim()) return '';
    try {
      var p = new RParser(lex(s));
      return rSer(p.list(false), false);
    } catch (e) {
      return texText(s);
    }
  }

  /* ---------- تدوين عربي: يبقى نصًّا داخل الجملة ----------
     التعبير الذي كلّه تدوين عربي (حروف وأرقام وعمليات) لا يحتاج محرّك الرياضيات:
     كان المحرّك يقسّمه إلى مقاطع \text{} كل واحد كتلة مستقلة، فتظهر الجملة قطعًا
     صغيرة منفصلة. هنا يُعرض التعبير نصًّا في خط الجملة نفسه، والأس مرتفع.
     المحرّك يبقى للكسور والجذور والمجموع والنسبة والتكامل واللاتيني وحده. */
  var HARD = /[\/\u2044\u221A\u221B\u2211\u03A3\u03C0\u222B\u220F]/;
  /* العدد السالب وحدة واحدة تُعزل من اليسار إلى اليمين مع إشارته، وإلا وضع التخطيط
     من اليمين الإشارة بعد الرقم فصار «−٥» يُقرأ «٥−». يُطبَّق على نصّ الجملة نفسه
     وعلى تعبيرات [[...]] سواء. الطرح بين عددين لا يتأثر: الإشارة هناك فاصل. */
  function signIso(h) {
    return String(h).replace(/([\u2212-])([\u0660-\u0669\d][\u0660-\u0669\d\u066B\u066C.,]*)/g,
      '<span class="mexsign" dir="ltr" style="direction:ltr;unicode-bidi:isolate">$1$2</span>');
  }
  function plainRun(src) {
    var h = esc(String(src == null ? '' : src));
    h = h.replace(/\^\(([^)]{1,18})\)/g, '<sup>($1)</sup>')
         .replace(/\^([\u0660-\u0669\d]+|[A-Za-z]{1,4}|[\u0621-\u06FF]{1,3})/g, '<sup>$1</sup>');
    /* العدد السالب وحدة واحدة: تُعزل من اليسار إلى اليمين مع إشارتها، وإلا وضع
       التخطيط من اليمين الإشارة بعد الرقم فصار «−٥» يُقرأ «٥−». الطرح بين عددين
       لا يتأثر: الإشارة هناك فاصل، وترتيبها من اليمين صحيح أصلًا. */
    h = signIso(h);
    return '<span class="mex mexp" dir="rtl" style="direction:rtl;unicode-bidi:isolate">' + h + '</span>';
  }
  function isPlainRun(src) {
    var s = String(src == null ? '' : src);
    return !!s.trim() && AR.test(s) && !HARD.test(s);
  }
  function renderInline(src, opts) {
    if (isPlainRun(src)) return plainRun(src);
    return wrap(rawHtml(src, opts));
  }

  /* ---------- output ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function katexHtml(tex, opts) {
    if (!tex || !tex.trim()) return '';
    if (!window.katex) return esc(tex);
    try {
      return window.katex.renderToString(tex, {
        throwOnError: false, strict: false, displayMode: !!(opts && opts.display)
      });
    } catch (e) { return esc(tex); }
  }

  function radHtml(chunk) {
    var inner = katexHtml(chunk.rad);
    return '<span class="mex-rad">' +
      '<span class="mex-radbar"></span>' +
      '<span class="mex-radbody">' + inner + '</span>' +
      '<svg class="mex-radhook" viewBox="0 0 34 100" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0,2 L7,2 L23,97 L32,58" fill="none" stroke="currentColor" stroke-width="7"/></svg>' +
      (chunk.idx ? '<sup class="mex-radidx">\u0663</sup>' : '') +
      '</span>';
  }

  function rawHtml(src, opts) {
    if (RTL) {
      var chunks = toTexRtl(src);
      if (!chunks || !chunks.length) return '';
      var html = '', i;
      for (i = 0; i < chunks.length; i++) {
        html += typeof chunks[i] === 'string' ? katexHtml(chunks[i], opts) : radHtml(chunks[i]);
      }
      return html;
    }
    var tex = toTex(src);
    if (!tex) return '';
    return katexHtml(tex, opts);
  }

  function wrap(h) {
    /* في وضع اليمين تُعرض المقاطع كوحدات معزولة داخل حاوية rtl، فيأتي أول مقطع
       في أقصى اليمين ويتبعه التالي إلى يساره — ترتيب منطقي، عرض من اليمين. */
    var d = RTL ? 'rtl' : 'ltr';
    return '<span class="mex" dir="' + d + '" style="direction:' + d + ';unicode-bidi:isolate;display:inline-block;white-space:nowrap;vertical-align:middle">' + h + '</span>';
  }

  /* A whole Arabic sentence: [[...]] blocks become rendered formulas, the rest stays text. */
  function sentence(text, opts) {
    var s = String(text == null ? '' : text), out = '', last = 0, m;
    var re = /\[\[([^\]]+)\]\]/g;
    while ((m = re.exec(s))) {
      out += signIso(esc(s.slice(last, m.index)));
      out += renderInline(m[1], opts);
      last = m.index + m[0].length;
    }
    out += signIso(esc(s.slice(last)));
    return out;
  }

  /* root geometry for the right-to-left layout */
  function injectCss() {
    if (!RTL || document.getElementById('mex-rtl-css')) return;
    var st = document.createElement('style');
    st.id = 'mex-rtl-css';
    st.textContent =
      '.mex-rad{position:relative;display:inline-block;padding:.16em .40em 0 0;margin:0 .06em;vertical-align:middle}' +
      '.mex-radbar{position:absolute;left:0;right:.32em;top:0;height:1.5px;background:currentColor}' +
      '.mex-radbody{display:inline-block;line-height:1}' +
      '.mex-radhook{position:absolute;right:0;top:0;width:.32em;height:100%}' +
      '.mex-radidx{position:absolute;right:.34em;top:-.15em;font-size:.55em;line-height:1}' +
      /* رموز العلاقة وحدها تعود إلى اتجاهها الأصلي داخل الحاوية من اليمين، وإلا
         انقلب معنى المتباينة: «س > ٢» تُعرض «س < ٢». ولا تُطبَّق على .mbin:
         قيست فأفسدت ترتيب الأرقام داخل الأس وداخل الطرح. */
      '.mex .mrel{direction:ltr;unicode-bidi:bidi-override}';
    (document.head || document.documentElement).appendChild(st);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectCss);
  else injectCss();

  /* علامة المجموع Σ تُعرض معكوسة أفقيًّا كما في ورقة الوزارة. تُوسم بعد رسم KaTeX
     ولا يتغيّر النص ولا ترتيب DOM ولا النسخ. */
  function markSums(root) {
    var scope = (root && root.querySelectorAll) ? root : document;
    var list = scope.querySelectorAll('.mex .mop, .mex .mord');
    for (var i = 0; i < list.length; i++) {
      var t = (list[i].textContent || '').trim();
      if (t === '\u2211' || t === '\u03A3') list[i].classList.add('mex-sum');
    }
    if (root && root.nodeType === 1 && typeof root.className === 'string' &&
        /(^|\s)(mop|mord)(\s|$)/.test(root.className)) {
      var t2 = (root.textContent || '').trim();
      if (t2 === '\u2211' || t2 === '\u03A3') root.classList.add('mex-sum');
    }
  }
  function watchSums() {
    if (!document.getElementById('mex-sum-css')) {
      var st = document.createElement('style');
      st.id = 'mex-sum-css';
      st.textContent = '.mex .mex-sum{display:inline-block;transform:scaleX(-1)}';
      (document.head || document.documentElement).appendChild(st);
    }
    markSums(document);
    if (!window.MutationObserver) return;
    var mo = new MutationObserver(function (recs) {
      for (var i = 0; i < recs.length; i++) {
        for (var j = 0; j < recs[i].addedNodes.length; j++) {
          var n = recs[i].addedNodes[j];
          if (n && n.nodeType === 1) markSums(n);
        }
      }
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchSums);
  else watchSums();

  window.MEX_MATH = {
    rtl: RTL,
    setRtl: function (v) { RTL = !!v; injectCss(); return RTL; },
    toTex: function (src) { return RTL ? toTexRtl(src) : toTex(src); },
    html: function (src, opts) { return renderInline(src, opts); },
    sentence: sentence
  };
})();
