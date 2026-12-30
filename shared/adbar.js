/* بانر إعلاني ثابت أسفل الشاشة في صفحات الموقع كلها.
   لا يظهر داخل ورقة الاختبار أثناء الحل (قاعدة ثابتة: لا إعلان داخل الاختبار). */
(function () {
  'use strict';
  if (window.AndroidAds) return;                       /* داخل التطبيق: بانر AdMob الأصلي */
  /* لا استثناء: البانر على كل صفحات الموقع، بما فيها ورقة الاختبار أثناء الحل.
     الشرط: مساحة سفلية كافية فلا يغطي سؤالًا ولا خيارًا ولا شريط التنقل ولا شريط الورقة. */
  /* قاعدة المستخدم (١٠ ديسمبر): لا إعلان في صفحات الاختبار، والإعلان يبقى على الرئيسية
     والمراجعة والتدريب والإنجليزية. */
  if (/\/(draft-)?paper(\.html)?$/i.test(location.pathname) || /[?&]paper=/.test(location.search)) return;
  if (document.getElementById('mex-adbar')) return;

  var CLIENT = 'ca-pub-4398872382599598';
  var SLOT = '6637882222';

  var css = document.createElement('style');
  css.textContent =
    '#mex-adbar{position:fixed;inset-inline:0;bottom:0;z-index:60;background:#fff;' +
    'border-top:1px solid #e3e9e9;box-shadow:0 -2px 10px rgba(15,76,85,.08);' +
    'padding:2px 4px calc(2px + env(safe-area-inset-bottom));text-align:center;' +
    'transition:height .15s ease}' +
    '#mex-adbar[hidden]{display:none}' +
    '#mex-adbar .adbar-in{max-width:728px;margin:0 auto;min-height:50px;overflow:hidden}' +
    '#mex-adbar .adbar-x{position:absolute;inset-inline-end:4px;top:-30px;background:#0f4c55;color:#fff;' +
    'border:0;border-radius:10px 10px 0 0;font:inherit;font-size:12px;padding:4px 10px;cursor:pointer}' +
    'body.has-adbar{padding-bottom:var(--adbar-h,64px)!important}';
  document.head.appendChild(css);

  function mount() {
    var bar = document.createElement('div');
    bar.id = 'mex-adbar';
    bar.setAttribute('role', 'complementary');
    bar.setAttribute('aria-label', 'إعلان');
    var inner = document.createElement('div');
    inner.className = 'adbar-in';
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.style.width = '100%';
    ins.setAttribute('data-ad-client', CLIENT);
    ins.setAttribute('data-ad-slot', SLOT);
    ins.setAttribute('data-ad-format', 'horizontal');
    ins.setAttribute('data-full-width-responsive', 'false');
    inner.appendChild(ins);
    bar.appendChild(inner);
    document.body.appendChild(bar);
    document.body.classList.add('has-adbar');

    function measure() {
      var tb = document.getElementById('bar');
      var tbh = (tb && getComputedStyle(tb).position === 'fixed') ? tb.offsetHeight : 0;
      bar.style.bottom = tbh + 'px';
      var h = (bar.offsetHeight || 60) + tbh;
      document.documentElement.style.setProperty('--adbar-h', h + 'px');
      document.body.style.paddingBottom = h + 'px';
    }
    measure();
    window.addEventListener('resize', measure);
    if (window.ResizeObserver) new ResizeObserver(measure).observe(bar);

    if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
      var sc = document.createElement('script');
      sc.async = true; sc.crossOrigin = 'anonymous';
      sc.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CLIENT;
      document.head.appendChild(sc);
    }
    var q = (window.adsbygoogle = window.adsbygoogle || []);
    q.requestNonPersonalizedAds = 1;
    try { q.push({}); } catch (e) {}

    /* إن لم يُملأ الإعلان بعد ٦ ثوانٍ نخفي الشريط ونرفع المساحة، فلا يبقى صندوق فارغ. */
    /* لا نُبقي صندوقًا فارغًا: إن لم يُملأ الإعلان يُخفى الشريط وتُرفع المساحة.
       ?adbar=keep للفحص البصري فقط. */
    if (!/[?&]adbar=keep/.test(location.search)) {
      setTimeout(function () {
        var st = ins.getAttribute('data-ad-status');
        if (st !== 'filled') { bar.hidden = true; document.body.classList.remove('has-adbar'); }
      }, 6000);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
