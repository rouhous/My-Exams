/* جاهز للاختبارات — مفتاح الوصول.
   ملف واحد هو المصدر: /data/access.json. كل صفحة تحمّل هذا السكربت في الرأس قبل الرسم:
   - إن كان siteOpen = true فالموقع مفتوح كما هو.
   - وإلا: المسارات المسموحة تُفتح، و التحويلات تُنفَّذ، و الباقي يُحوَّل إلى صفحة «المحتوى المتاح».
   لا يحذف شيئًا: الإغلاق عرضيّ، و فتح صف لاحقًا = إضافة سطر في access.json فقط. */
(function () {
  'use strict';
  if (window.MEX_ACCESS_READY) return;
  window.MEX_ACCESS_READY = true;

  var CFG_URL = '/data/access.json';
  var CFG_VER = 'd17b3ecd';
  var CACHE_KEY = 'mex_access_cfg_v1';
  var host = location.hostname;
  var force = /[?&]gate=1/.test(location.search); /* لفحص الإغلاق محليًا */
  if (!force && (host === 'localhost' || host === '127.0.0.1' || host === '')) return;

  var path = location.pathname.replace(/\/+$/, '') || '/index.html';
  var full = path + location.search;

  function decode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
  function same(a, b) {
    if (a === b || decode(a) === decode(b)) return true;
    a = String(a).replace(/\.html(?=[?#]|$)/, '');
    b = String(b).replace(/\.html(?=[?#]|$)/, '');
    if (a === b) return true;
    /* المسار بلا امتداد وبامتداد .html شيء واحد: GitHub Pages يخدم /subject و/subject.html */
    return false;
  }

  function allowed(cfg, p) {
    var list = (cfg && cfg.allow) || [];
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      if (a.charAt(a.length - 1) === '/') { if (p.indexOf(a) === 0) return true; }
      else if (same(p, a)) return true;
    }
    return false;
  }

  /* مسارات مقيّدة بمعامل: مثل صفحة الورقة، تُفتح فقط لأوراق مادة مفتوحة (بادئة المعرّف) */
  function allowedQuery(cfg, p, search) {
    var q = cfg && cfg.allowQuery;
    if (!q || !q.paths || !q.param) return false;
    for (var i = 0; i < q.paths.length; i++) {
      if (same(p, q.paths[i])) {
        var m = new RegExp('[?&]' + q.param + '=([^&]+)').exec(search);
        if (!m) return false;
        var val = decode(m[1]);
        for (var j = 0; j < (q.prefix || []).length; j++) {
          if (val.indexOf(q.prefix[j]) === 0) return true;
        }
        return false;
      }
    }
    return false;
  }

  function apply(cfg) {
    if (!cfg || cfg.siteOpen === true) return;
    /* التحويلات أولًا: صف مغلق يُحوَّل إلى «المحتوى المتاح» حتى لو كان مسار التنقّل مسموحًا */
    var red = (cfg.redirects || []);
    for (var i = 0; i < red.length; i++) {
      if (same(full, red[i].from) || same(path, red[i].from)) { location.replace(red[i].to); return; }
    }
    if (allowed(cfg, path)) return;
    if (allowedQuery(cfg, path, location.search)) return;
    var home = cfg.home || '/available.html';
    location.replace(home + '?from=' + encodeURIComponent(full));
  }

  function cached() {
    try { var raw = localStorage.getItem(CACHE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  try {
    var x = new XMLHttpRequest();
    x.open('GET', CFG_URL + '?v=' + encodeURIComponent(CFG_VER), true);
    x.onreadystatechange = function () {
      if (x.readyState !== 4) return;
      var cfg = null;
      if (x.status === 200) { try { cfg = JSON.parse(x.responseText); } catch (e) { cfg = null; } }
      if (cfg) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(cfg)); } catch (e) {} }
      apply(cfg || cached());
    };
    x.send();
  } catch (e) { apply(cached()); }
})();
