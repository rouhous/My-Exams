/* ترويسة واحدة لكل صفحات جاهز للاختبارات (قرار الأستاذ ٣١ ديسمبر):
   سطر واحد: «جاهز للاختبارات» + «تخصيص» + «رجوع» + «الموقع الرسمي».
   تُستدعى في كل صفحة، وتُعيد بناء .om-top بمحتوى موحّد وتُبقي زر التخصيص موصولًا. */
(function () {
  'use strict';
  var cs = document.currentScript;
  var root = cs ? new URL('../', cs.src).href : './';
  var enc = function (v) { return encodeURIComponent(v || ''); };
  function parentHref() {
    try {
      var q = new URLSearchParams(location.search);
      var g = q.get('grade'), s = q.get('subject'), t = q.get('term') || '1', u = q.get('unit');
      var page = (location.pathname.split('/').pop() || '').toLowerCase();
      if (page === 'unit.html' && g && s) return root + 'subject.html?grade=' + enc(g) + '&subject=' + enc(s) + '&term=' + enc(t);
      if (page === 'lesson.html' && g && s && u) return root + 'unit.html?grade=' + enc(g) + '&subject=' + enc(s) + '&unit=' + enc(u) + '&term=' + enc(t);
      if (page === 'subject.html' && g) return root + 'grade.html?grade=' + enc(g);
      if (page === 'interactive.html' && g && s) return root + 'exams.html?grade=' + enc(g) + '&subject=' + enc(s) + '&term=' + enc(t);
      if ((page === 'exams.html' || page === 'papers.html' || page === 'papers-list.html') && g && s) return root + 'subject.html?grade=' + enc(g) + '&subject=' + enc(s) + '&term=' + enc(t);
      if ((page === 'train.html' || page === 'ztest.html' || page === 'practice.html') && g && s) return root + 'unit.html?grade=' + enc(g) + '&subject=' + enc(s) + (u ? '&unit=' + enc(u) : '') + '&term=' + enc(t);
      if ((page === 'grade.html' || page === 'term.html' || page === 'grade-skills.html' || page === 'grade12-skills.html') && g) return root + 'index.html';
      if (page === 'past-exams.html') return root + 'index.html';
    } catch (_) {}
    return '';
  }
  function render() {
    var top = document.querySelector('.om-top') || document.querySelector('.concept-header');
    if (!top) {
      top = document.createElement('div');
      top.className = 'om-top';
      if (document.body && document.body.firstChild) document.body.insertBefore(top, document.body.firstChild);
      else if (document.body) document.body.appendChild(top);
    }
    var btn = top.querySelector('#jz-theme-toggle');
    var brand = top.querySelector('.home-brand') || top.querySelector('.om-brand');
    if (!brand) {
      brand = document.createElement('a');
      brand.className = 'home-brand';
      top.insertBefore(brand, top.firstChild);
    }
    brand.className = 'home-brand';
    brand.setAttribute('href', './index.html');
    brand.innerHTML = '<span class="concept-brand-mark" aria-hidden="true">ج</span><span class="brand-txt">جاهز<span class="brand-long"> للاختبارات</span></span>';
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.id = 'jz-theme-toggle'; btn.className = 'jz-theme-toggle';
      btn.setAttribute('aria-label', 'تخصيص الألوان');
      btn.innerHTML = '<span class="jz-theme-icon" aria-hidden="true">✦</span><span class="jz-theme-label">تخصيص</span>';
    }
    var back = top.querySelector('.jz-back');
    if (!back) { back = document.createElement('a'); back.className = 'jz-back'; }
    back.textContent = '‹ رجوع';
    var target = parentHref() || (function () {
      var bk = document.body && document.body.getAttribute('data-back');
      if (bk && !/^index\.html$/.test(bk)) return root + bk.replace(/^\.?\//, '');
      return root + 'index.html';
    })();
    back.setAttribute('href', target);
    back.setAttribute('data-jz-parent', target);
    back.onclick = function (e) { e.preventDefault(); if (target !== location.href) location.href = target; };
    var site = top.querySelector('.om-site-link');
    if (!site) { site = document.createElement('a'); site.className = 'om-site-link'; }
    site.textContent = 'الموقع الرسمي';
    site.setAttribute('href', 'https://rouhous.com/');
    /* ترتيب السطر من اليمين: الشعار، التخصيص، رجوع، الموقع الرسمي */
    top.textContent = '';
    top.appendChild(brand); top.appendChild(btn); top.appendChild(back); top.appendChild(site);
    top.classList.add('jz-top');
    if (btn && !btn.dataset.jzPalWired && window.JZPalette) { /* theme-switch سيوصله عند DOMContentLoaded */ }
  }
  render();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  window.addEventListener('load', render);
  setTimeout(render, 400); setTimeout(render, 1200); setTimeout(render, 2600);
  window.JZHeader = { render: render, parent: parentHref };
})();
