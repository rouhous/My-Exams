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
    s.textContent = '.ad-end{position:fixed;left:0;right:0;bottom:var(--bn-h,57px);z-index:48;margin:0 auto;max-width:560px;padding:0 8px;background:#f9f5eb;box-shadow:0 -2px 8px rgba(15,76,85,.1)}'
      + '@media(min-width:760px){.ad-end{max-width:960px}}'
      + 'body.jz-ad-page .mexc-foot{position:fixed;left:0;right:0;bottom:calc(var(--bn-h,57px) + var(--ad-end-h,0px))!important;z-index:49;margin:0;white-space:nowrap;overflow:hidden}'
      + 'body.jz-ad-page .om-footer{display:none!important}'
      + 'body.jz-ad-page .om-content{padding-bottom:calc(var(--bn-h,57px) + var(--ad-end-h,0px) + 32px)!important}'
      + '.ad-end .ad-end-label{display:none;margin:0 2px 6px;font-size:11.5px;font-weight:700;color:#7b8f8d;letter-spacing:.3px}'
      + '.ad-end[data-ad-filled="1"] .ad-end-label{display:block}'
      + '.ad-end[hidden]{display:none!important}';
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

  function tuneBottomLayout(boxes) {
    if (!boxes || !boxes.length) return;
    document.body.classList.add('jz-ad-page');
    style();
    var fit = function (box) {
      var h = box.hidden ? 0 : Math.ceil(box.getBoundingClientRect().height || 0);
      document.documentElement.style.setProperty('--ad-end-h', h + 'px');
    };
    function pairRights() {
      var foot = document.querySelector('.mexc-foot');
      var rights = document.querySelector('.om-footer .site-rights');
      if (!foot || !rights || foot.getAttribute('data-jz-rights') === '1') return;
      var privacy = foot.querySelector('a');
      foot.textContent = '';
      var line = document.createElement('span');
      line.className = 'mexc-rights';
      line.textContent = rights.textContent.trim();
      foot.appendChild(line);
      foot.appendChild(document.createTextNode(' · '));
      if (privacy) foot.appendChild(privacy);
      foot.setAttribute('data-jz-rights', '1');
    }
    for (var i = 0; i < boxes.length; i++) {
      fit(boxes[i]);
      if (window.ResizeObserver) { try { new ResizeObserver((function (b) { return function () { fit(b); }; })(boxes[i])).observe(boxes[i]); } catch (e) {} }
    }
    pairRights();
    if (!document.body.getAttribute('data-jz-foot-observer') && window.MutationObserver) {
      document.body.setAttribute('data-jz-foot-observer', '1');
      var mo = new MutationObserver(pairRights);
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { mo.disconnect(); }, 5000);
    }
  }

  function mount(box) {
    if (!box || box.getAttribute('data-ad-mounted') === '1') return;
    if (!navigator.onLine) { box.hidden = true; return; }
    box.setAttribute('data-ad-mounted', '1');
    box.hidden = false;

    var label = document.createElement('span');
    label.className = 'ad-end-label';
    label.textContent = 'إعلانات';
    box.appendChild(label);

    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', CLIENT);
   غير مخصّص (NPA) + معاملة الفئة العمرية (TEEN) + إخفاء بلا إنترنت وبلا مربّع فارغ. */
(function () {
  'use strict';
  /* In the app, keep the shared footer layout but leave ad serving to the native banner. */
  var NATIVE_ADS = !!window.AndroidAds;
  var CLIENT = 'ca-pub-4398872382599598';
  var SLOT = '6637882222';
  var AGE = '2';            /* 2 = teen (تحت 16) · 1 = child */
  var FILL_TIMEOUT = 6000;

  function style() {
    if (document.getElementById('ad-end-style')) return;
    var s = document.createElement('style');
    s.id = 'ad-end-style';
    s.textContent = '.ad-end{position:fixed;left:0;right:0;bottom:var(--bn-h,57px);z-index:48;margin:0 auto;max-width:560px;padding:0 8px;background:#f9f5eb;box-shadow:0 -2px 8px rgba(15,76,85,.1)}'
      + '@media(min-width:760px){.ad-end{max-width:960px}}'
      + 'body.jz-ad-page .mexc-foot{position:fixed;left:0;right:0;bottom:calc(var(--bn-h,57px) + var(--ad-end-h,0px))!important;z-index:49;margin:0;white-space:nowrap;overflow:hidden}'
      + 'body.jz-ad-page .om-footer{display:none!important}'
      + 'body.jz-ad-page .om-content{padding-bottom:calc(var(--bn-h,57px) + var(--ad-end-h,0px) + 32px)!important}'
      + '.ad-end .ad-end-label{display:none;margin:0 2px 6px;font-size:11.5px;font-weight:700;color:#7b8f8d;letter-spacing:.3px}'
      + '.ad-end[data-ad-filled="1"] .ad-end-label{display:block}'
      + '.ad-end[hidden]{display:none!important}';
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

  function tuneBottomLayout(boxes) {
    if (!boxes || !boxes.length) return;
    document.body.classList.add('jz-ad-page');
    style();
    var fit = function (box) {
      var h = box.hidden ? 0 : Math.ceil(box.getBoundingClientRect().height || 0);
      document.documentElement.style.setProperty('--ad-end-h', h + 'px');
    };
    function pairRights() {
      var foot = document.querySelector('.mexc-foot');
      var rights = document.querySelector('.om-footer .site-rights');
      if (!foot || !rights || foot.getAttribute('data-jz-rights') === '1') return;
      var privacy = foot.querySelector('a');
      foot.textContent = '';
      var line = document.createElement('span');
      line.className = 'mexc-rights';
      line.textContent = rights.textContent.trim();
      foot.appendChild(line);
      foot.appendChild(document.createTextNode(' · '));
      if (privacy) foot.appendChild(privacy);
      foot.setAttribute('data-jz-rights', '1');
    }
    for (var i = 0; i < boxes.length; i++) {
      fit(boxes[i]);
      if (window.ResizeObserver) { try { new ResizeObserver((function (b) { return function () { fit(b); }; })(boxes[i])).observe(boxes[i]); } catch (e) {} }
    }
    pairRights();
    if (!document.body.getAttribute('data-jz-foot-observer') && window.MutationObserver) {
      document.body.setAttribute('data-jz-foot-observer', '1');
      var mo = new MutationObserver(pairRights);
      mo.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { mo.disconnect(); }, 5000);
    }
  }

  function mount(box) {
    if (!box || box.getAttribute('data-ad-mounted') === '1') return;
    if (NATIVE_ADS || !navigator.onLine) { box.hidden = true; return; }
    box.setAttribute('data-ad-mounted', '1');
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
    tuneBottomLayout(boxes);
    for (var i = 0; i < boxes.length; i++) mount(boxes[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAll);
  else mountAll();

  window.addEventListener('offline', function () {
    var boxes = document.querySelectorAll('[data-ad-end]');
    for (var i = 0; i < boxes.length; i++) { boxes[i].hidden = true; document.documentElement.style.setProperty('--ad-end-h', '0px'); }
  });
  window.addEventListener('online', function () {
    var boxes = document.querySelectorAll('[data-ad-end]');
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].hidden) { boxes[i].hidden = false; mount(boxes[i]); }
    }
  });
})();
