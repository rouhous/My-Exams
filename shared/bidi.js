/* Bidi isolation for maths and number runs inside Arabic text (My Exams).

   Why: in an RTL line a run such as (0، 7) is ordered right-to-left, so the
   student reads (7، 0) - the wrong point. A percentage reads %25, and an
   equation mirrors end to end. The fix gives every run that carries digits or
   Latin letters its own left-to-right direction, using a Unicode isolate, so
   it is laid out as written while the Arabic around it stays right-to-left.

   Short Arabic letter runs that touch a maths run with no space between them
   are treated as variable names and travel inside the isolate, so "س² = 3س + 28"
   stays one run instead of being cut into pieces.

   It runs on rendered text, not on the content: unit files and paper files are
   never edited. Two entry points:
     BIDI.fix(str)          returns the string with isolates inserted
     BIDI.apply(root)       walks the text nodes under root and fixes them
   A MutationObserver keeps late-rendered content covered, because unit and
   paper files load after the page's own script runs.
*/
(function () {
  'use strict';
  var LRI = '\u2066', PDI = '\u2069';

  /* Arabic letters and marks only. Arabic-Indic digits, the Arabic comma and
     the Arabic decimal separator stay OUT: they belong to the maths run. */
  var AR = /[\u0621-\u063A\u0641-\u064A\u064B-\u065F\u0670\u066E\u066F\u0671-\u06D3\u06FA-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
  var MATHY = /[0-9\u0660-\u0669\u06F0-\u06F9A-Za-z\u00C0-\u024F]/;
  var MAX_VAR = 2; /* a run of one or two Arabic letters glued to a formula is a variable */

  function tokenize(s) {
    var out = [], i = 0, n = s.length;
    while (i < n) {
      var isAr = AR.test(s.charAt(i)), j = i;
      while (j < n && AR.test(s.charAt(j)) === isAr) j++;
      out.push({ ar: isAr, text: s.slice(i, j) });
      i = j;
    }
    return out;
  }

  function fix(str) {
    var s = String(str == null ? '' : str);
    if (!s) return s;
    /* strings that already carry hand-placed isolates were authored that way */
    if (s.indexOf(LRI) >= 0 || s.indexOf(PDI) >= 0) return s;
    if (!MATHY.test(s)) return s;

    var t = tokenize(s), changed = true;
    while (changed) {
      changed = false;
      for (var i = 0; i < t.length; i++) {
        if (!t[i].ar || t[i].text.length > MAX_VAR) continue;
        var prev = t[i - 1], next = t[i + 1];
        var leftGlued = prev && !prev.ar && !/\s$/.test(prev.text);
        var rightGlued = next && !next.ar && !/^\s/.test(next.text);
        if (leftGlued || rightGlued) { t[i].ar = false; changed = true; }
      }
    }

    var out = '';
    for (var k = 0; k < t.length; k++) {
      var tok = t[k];
      if (tok.ar) { out += tok.text; continue; }
      var span = tok.text, m = k;
      while (m + 1 < t.length && !t[m + 1].ar) { m++; span += t[m].text; }
      k = m;
      if (MATHY.test(span)) {
        var trim = /^(\s*)([\s\S]*?)(\s*)$/.exec(span);
        if (trim && trim[2]) {
          var core = trim[2], pre = trim[1], post = trim[3];
          /* an operator that merely joins the Arabic to the formula belongs
             outside the isolate: "الميل = (7 - 3)" keeps its "=" on the Arabic
             side, and the formula itself stays one left-to-right run */
          var lead = /^([=+\-\u2212\u00D7\u00F7\/<>\u2264\u2265:\u061B,])\s+/.exec(core);
          if (lead) { pre += lead[1] + ' '; core = core.slice(lead[0].length); }
          var tail = /\s+([=+\-\u2212\u00D7\u00F7\/<>\u2264\u2265:\u061B,])$/.exec(core);
          if (tail) { post = ' ' + tail[1] + post; core = core.slice(0, tail.index); }
          span = core ? pre + LRI + core + PDI + post : span;
        }
      }
      out += span;
    }
    return out;
  }

  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1, CODE: 1, PRE: 1 };

  function apply(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      var v = node.nodeValue;
      if (!v || v.indexOf(LRI) >= 0 || !MATHY.test(v)) return;
      var f = fix(v);
      if (f !== v) node.nodeValue = f;
      return;
    }
    if (node.nodeType !== 1 || SKIP[node.tagName]) return;
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    var list = [], t;
    while ((t = walker.nextNode())) list.push(t);
    for (var i = 0; i < list.length; i++) {
      var nv = list[i].nodeValue;
      if (!nv || nv.indexOf(LRI) >= 0 || !MATHY.test(nv)) continue;
      var nf = fix(nv);
      if (nf !== nv) list[i].nodeValue = nf;
    }
  }

  function watch(root) {
    if (!root || typeof MutationObserver === 'undefined') return;
    var busy = false;
    var mo = new MutationObserver(function (muts) {
      if (busy) return;
      busy = true;
      try {
        for (var i = 0; i < muts.length; i++) {
          var mu = muts[i];
          if (mu.type === 'characterData') { apply(mu.target); continue; }
          for (var j = 0; j < mu.addedNodes.length; j++) apply(mu.addedNodes[j]);
        }
      } finally { busy = false; }
    });
    mo.observe(root, { childList: true, subtree: true, characterData: true });
  }

  window.BIDI = { fix: fix, apply: apply, watch: watch };

  /* a teacher who copies a question or a model answer must get clean text, so
     the isolates are stripped from whatever leaves the page */
  function cleanCopy() {
    document.addEventListener('copy', function (e) {
      var sel = window.getSelection && window.getSelection();
      if (!sel || !e.clipboardData) return;
      var txt = String(sel);
      if (txt.indexOf(LRI) < 0 && txt.indexOf(PDI) < 0) return;
      e.clipboardData.setData('text/plain', txt.split(LRI).join('').split(PDI).join(''));
      e.preventDefault();
    });
  }

  function start() { apply(document.body); watch(document.body); cleanCopy(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
