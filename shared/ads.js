/* وحدة إعلان واحدة (AdSense Display responsive) في نهاية محتوى الصفحات الخمس.
   غير مخصّص (NPA) + معاملة الفئة العمرية (TEEN) + إخفاء بلا إنترنت وبلا مربّع فارغ. */
(function () {
  'use strict';
  /* داخل التطبيق: لا AdSense في WebView — البانر الأصلي (AdMob) هو اللي يخدم. */
  if (window.AndroidAds) return;
  var CLIENT = 'ca-pub-4398872382599598';
  var SLOT = '6637882222';
  var AGE = '2';            /* 2 = teen (تحت 16) · 1 = child */
  var FILL_TIMEOUT = 6000;

  function style() {
    if (document.getElementById('ad-end-style')) return;
    var s = document.createElement('style');
    s.id = 'ad-end-style';
    s.textContent = '.ad-end{margin:16px auto 0;max-width:560px;padding:0 2px}'
      + '@media(min-width:760px){.ad-end{max-width:960px}}'
      + '.ad-end .ad-end-label{display:none;margin:0 2px 6px;font-size:11.5px;font-weight:700;color:#7b8f8d;letter-spacing:.3px}'
      + '.ad-end[data-ad-filled="1"] .ad-end-label{display:block}'
      + '.ad-end[hidden]{display:none!important}'
      + '.om-footer{display:none!important}'
      + '.mexc-foot{position:fixed;left:0;right:0;bottom:calc(var(--bn-h,57px) + var(--ad-end-h,0px));z-index:49;margin:0;padding:3px 8px;white-space:normal;overflow:visible;line-height:1.45;text-align:center}'
      + '.mexc-foot a{color:inherit;text-decoration:underline}'
      + 'html body .mexc-foot.mexc-foot.mexc-foot{bottom:calc(var(--bn-h,57px) + var(--ad-end-h,0px))!important;margin:0!important;padding:2px 8px!important}';
    document.head.appendChild(s);
  }

  function ensureLoader() {
    if (document.querySelector('script[src*="adsbygoogle.js"]')) return;
    var sc = document.createElement('script');
    sc.async = true;
    sc.crossOrigin = 'anonymous';
    sc.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CLIENT;
    document.head.appendChild(sc);
  }

  /* الانتظار حتى يصبح للوحدة عرض فعلي قبل الطلب، وإلا رفض AdSense الطلب (availableWidth=0) */
  function pushWhenReady(ins, tries) {
    tries = tries || 0;
    if (ins.offsetWidth > 0) {
      var q = (window.adsbygoogle = window.adsbygoogle || []);
      q.requestNonPersonalizedAds = 1;
      try { q.push({}); } catch (e) {}
      return;
    }
    if (tries > 60) return;
    setTimeout(function () { pushWhenReady(ins, tries + 1); }, 50);
  }

  function mount(box) {
    if (!box || box.getAttribute('data-ad-mounted') === '1') return;
    if (!navigator.onLine) { box.hidden = true; return; }
    box.setAttribute('data-ad-mounted', '1');
    style();
    box.hidden = false;

    var label = document.createElement('span');
    label.className = 'ad-end-label';
    label.textContent = 'إعلانات';
    box.appendChild(label);

    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', CLIENT);
    ins.setAttribute('data-ad-slot', SLOT);
    ins.setAttribute('data-ad-format', 'auto');
    ins.setAttribute('data-full-width-responsive', 'true');
    ins.setAttribute('data-tag-for-age-treatment', AGE);
    box.appendChild(ins);

    ensureLoader();
    pushWhenReady(ins);

    var settled = false;
    function settle(filled) {
      if (settled) return;
      settled = true;
      if (filled) { box.setAttribute('data-ad-filled', '1'); }
      else { box.hidden = true; }
    }
    var obs = new MutationObserver(function () {
      var st = ins.getAttribute('data-ad-status');
      if (st === 'filled') { settle(true); obs.disconnect(); }
      else if (st === 'unfilled') { settle(false); obs.disconnect(); }
    });
    obs.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
    setTimeout(function () {
      if (!settled) settle(ins.getAttribute('data-ad-status') === 'filled');
    }, FILL_TIMEOUT);
  }

  function mountAll() {
    var boxes = document.querySelectorAll('[data-ad-end]');
    for (var i = 0; i < boxes.length; i++) mount(boxes[i]);
  }

  function mergeFooterLines() {
    var foot = document.querySelector('.mexc-foot');
    var rights = document.querySelector('.om-footer .site-rights');
    if (!foot || !rights || foot.getAttribute('data-jz-merged') === '1') return;
    var rightsText = rights.textContent.trim();
    var privacyLink = foot.querySelector('a');
    foot.textContent = '';
    var rightsSpan = document.createElement('span');
    rightsSpan.textContent = rightsText;
    foot.appendChild(rightsSpan);
    if (privacyLink) {
      foot.appendChild(document.createTextNode(' · '));
      foot.appendChild(privacyLink);
    }
    foot.setAttribute('data-jz-merged', '1');
  }

  function initFooter() {
    style();
    mergeFooterLines();
    setTimeout(mergeFooterLines, 900);
    setTimeout(mergeFooterLines, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAll);
    document.addEventListener('DOMContentLoaded', initFooter);
  } else {
    mountAll();
    initFooter();
  }

  window.addEventListener('offline', function () {
    var boxes = document.querySelectorAll('[data-ad-end]');
    for (var i = 0; i < boxes.length; i++) boxes[i].hidden = true;
  });
  window.addEventListener('online', function () {
    var boxes = document.querySelectorAll('[data-ad-end]');
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].hidden) { boxes[i].hidden = false; mount(boxes[i]); }
    }
  });
})();
