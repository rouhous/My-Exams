/* MEX_MATH — turns the papers' stored maths notation into LaTeX and renders it with KaTeX.
   The stored data is never rewritten: ^ powers, / fractions, √ and ∛ roots, ÷ × ± operators
   and Arabic-Indic digits are all interpreted here, at render time.
   KaTeX is bundled in the repo (shared/katex/), so exam time needs no network. */
(function () {
  'use strict';
  if (window.MEX_MATH) return;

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

  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function rawHtml(src, opts) {
    var tex = toTex(src);
    if (!tex) return '';
    if (!window.katex) return esc(src);
    try {
      return window.katex.renderToString(tex, {
        throwOnError: false, strict: false, displayMode: !!(opts && opts.display)
      });
    } catch (e) { return esc(src); }
  }

  function wrap(h) {
    return '<span class="mex" dir="ltr" style="direction:ltr;unicode-bidi:isolate;display:inline-block;white-space:nowrap;vertical-align:middle">' + h + '</span>';
  }

  /* A whole Arabic sentence: [[...]] blocks become rendered formulas, the rest stays text. */
  function sentence(text, opts) {
    var s = String(text == null ? '' : text), out = '', last = 0, m;
    var re = /\[\[([^\]]+)\]\]/g;
    while ((m = re.exec(s))) {
      out += esc(s.slice(last, m.index));
      out += wrap(rawHtml(m[1], opts));
      last = m.index + m[0].length;
    }
    out += esc(s.slice(last));
    return out;
  }

  window.MEX_MATH = {
    toTex: toTex,
    html: function (src, opts) { return wrap(rawHtml(src, opts)); },
    sentence: sentence
  };
})();
