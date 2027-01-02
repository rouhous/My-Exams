/* زر «رجوع» يذهب إلى الصفحة الأب المنطقية، لا إلى الرئيسية ولا إلى سجل التصفح.
   كل صفحة تُعرف أبوها من نوعها + معاملات رابطها (الصف/المادة/الترم/الوحدة)،
   فزر الرجوع في صفحة تدريب أو مراجعة أو امتحان يرجع إلى صفحة المادة نفسها.
   يعمل مع shared/jahez-nav.js (يضبط data-back ويصلح الزر الذي بناه)،
   وإذا لم تُحمَّل jahez-nav في الصفحة يبني الزر بنفسه في الشريط العلوي. */
(function () {
  'use strict';
  var P = new URLSearchParams(location.search);
  function enc(v) { return encodeURIComponent(v == null ? '' : v); }
  function pageName() {
    var raw = location.pathname;
    var p = raw.replace(/\/+$/, '');
    var parts = p.split('/').filter(function (x) { return x; });
    var n = parts.length ? parts[parts.length - 1] : 'index.html';
    /* صفحة داخل مجلد: نُرجع «المجلد/index.html» حتى تُعرف من جدول الصفحات */
    if (raw.charAt(raw.length - 1) === '/' && parts.length) {
      return n.replace(/\.html$/, '') + '/My-Exams/index.html';
    }
    if (n === 'index.html' && parts.length > 1) {
      return parts[parts.length - 2] + '/My-Exams/index.html';
    }
    return (n || 'index.html').replace(/\.html$/, '');
  }
  function link(name, params) { return '/' + name + (params ? '?' + params : ''); }

  function parentHref() {
    var g = P.get('grade') || '';
    var s = P.get('subject') || '';
    var t = P.get('term') || '';
    var u = P.get('unit') || '';
    var subj = 'grade=' + enc(g) + '&subject=' + enc(s) + '&term=' + enc(t || '1');
    var grade = g ? link('grade.html', 'grade=' + enc(g)) : '/My-Exams/index.html';

    switch (pageName()) {
      /* صفحات التدريب والمراجعة والامتحانات: الأب هو صفحة المادة */
      case 'interactive':
      case 'exams':
      case 'summaries':
      case 'unit':
        return (g && s) ? link('subject.html', subj) : grade;
      case 'lesson':
        if (g && s && u) return link('unit.html', subj + '&unit=' + enc(u));
        return (g && s) ? link('subject.html', subj) : grade;
      case 'results': {
        var pp = P.get('paper') || P.get('id') || '';
        if (pp) return link('paper.html', 'paper=' + enc(pp));
        return (g && s) ? link('subject.html', subj) : grade;
      }
      case 'mixed-exams':
      case 'mixed-exams/index.html':
        return (g && s) ? link('exams.html', subj) : '/My-Exams/exams.html';
      /* صفحات المستوى الأعلى */
      case 'subject':
      case 'term':
      case 'english':
        return grade;
      case 'grade-skills':
      case 'grade12-skills':
        return g ? grade : link('exams.html');
      case 'paper':
        /* paper.js يبني زر الرجوع بنفسه؛ لا نتدخّل */
        return null;
      default:
        return null;
    }
  }

  var target = parentHref();
  if (!target) return;

  function styleOf(b) {
    b.style.cssText = 'margin-inline-start:auto;background:rgba(255,255,255,.16);color:#fff;'
      + 'border-radius:16px;padding:5px 12px;font-size:13px;text-decoration:none;white-space:nowrap';
  }

  function apply() {
    if (!document.body) return;
    document.body.setAttribute('data-back', target);
    var top = document.querySelector('.om-top') || document.querySelector('.concept-nav');
    if (!top) return;
    var b = top.querySelector('.jz-back');
    if (!b) {
      b = document.createElement('a');
      b.className = 'jz-back';
      b.textContent = '‹ رجوع';
      styleOf(b);
      top.appendChild(b);
    }
    if (b.getAttribute('href') !== target) b.setAttribute('href', target);
    b.setAttribute('data-jz-parent', target);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
  window.addEventListener('load', apply);
  setTimeout(apply, 400);
  setTimeout(apply, 1200);
  setTimeout(apply, 2600);
})();
