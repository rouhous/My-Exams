/* جاهز للاختبارات — مفتاح الوصول.
   ملف واحد هو المصدر: /data/access.json. كل صفحة تحمّل هذا السكربت في الرأس قبل الرسم:
   - إن كان siteOpen = true فالموقع مفتوح كما هو.
   - وإلا: المسارات المسموحة تُفتح، و التحويلات تُنفَّذ، و الباقي يُحوَّل إلى صفحة «المحتوى المتاح».
   لا يحذف شيئًا: الإغلاق عرضيّ، و فتح صف لاحقًا = إضافة سطر في access.json فقط. */
(function () {
  'use strict';
  if (window.MEX_ACCESS_READY) return;
  window.MEX_ACCESS_READY = true;

  var CFG_URL = '/My-Exams/data/access.json';
  var CFG_VER = '87605627';
  var CACHE_KEY = 'mex_access_cfg_v1';
  var host = location.hostname;
  var force = /[?&]gate=1/.test(location.search); /* لفحص الإغلاق محليًا */
  if (!force && (host === 'localhost' || host === '127.0.0.1' || host === '')) { window.MEX_ACCESS_ALLOWED = true; return; }

  var path = location.pathname.replace(/\/+$/, '') || '/My-Exams/index.html';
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

  /* مسارات مقيّدة بصف ومادة بعينهما: تُفتح لصف ومادة محدّدين فقط
     (مثال: وحدات وملخصات ومراجعة اللغة العربية للصف ١٢) وباقي المواد تبقى مغلقة. */
  function allowedSubject(cfg, p, search) {
    var rules = (cfg && cfg.allowSubject) || [];
    if (!rules.length) return false;
    var q;
    try { q = new URLSearchParams(search); } catch (e) { return false; }
    var g = q.get('grade') || '', sub = q.get('subject') || '';
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i] || {};
      var paths = r.paths || [], hit = false;
      for (var j = 0; j < paths.length; j++) { if (same(p, paths[j])) { hit = true; break; } }
      if (!hit) continue;
      if (String(r.grade || '') !== g) continue;
      if ((r.subjects || []).indexOf(sub) >= 0) return true;
    }
    return false;
  }

  function apply(cfg) {
    window.MEX_ACCESS_DONE = true;
    if (!cfg || cfg.siteOpen === true) { window.MEX_ACCESS_ALLOWED = true; return; }
    /* التحويلات أولًا: صف مغلق يُحوَّل إلى «المحتوى المتاح» حتى لو كان مسار التنقّل مسموحًا */
    var red = (cfg.redirects || []);
    for (var i = 0; i < red.length; i++) {
      if (same(full, red[i].from) || same(path, red[i].from)) { window.MEX_ACCESS_ALLOWED = false; location.replace(red[i].to); return; }
    }
    if (allowed(cfg, path)) { window.MEX_ACCESS_ALLOWED = true; return; }
    if (allowedQuery(cfg, path, location.search)) { window.MEX_ACCESS_ALLOWED = true; return; }
    if (allowedSubject(cfg, path, location.search)) { window.MEX_ACCESS_ALLOWED = true; return; }
    window.MEX_ACCESS_ALLOWED = false;
    var home = cfg.home || '/My-Exams/available.html';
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

/* ─── عدّاد كل صفحة (جاهز للاختبارات فقط) ───
   سطر صغير أسفل الصفحة يعرض زيارات هذه الصفحة وحدها، بمفتاح مستقل لكل مسار.
   يُحمَّل مع مفتاح الوصول في كل صفحة، ولا يحسب جهاز الأستاذ (?owner=1). */
(function () {
  try {
    var p = location.pathname, h = location.hostname;
    if (!(h === 'myexams.rouhous.com' || /^\/My-Exams\//.test(p) || /^\/(grade|term|subject|train|papers|past-exams|two12|subj12|paper|index)(\.html)?$/.test(p))) return;
    if (/counter|analytics/.test(p)) return;
    if (/paper(\.html)?$/.test(p) || /[?&]paper=/.test(location.search)) return;
    if (document.getElementById('m12-visits') || document.getElementById('mx-pc')) return;
    var q = new URLSearchParams(location.search);
    if (q.get('owner') === '1') { try { localStorage.setItem('me-owner', '1'); } catch (e) {} }
    var owner = false; try { owner = !!localStorage.getItem('me-owner'); } catch (e) {}
    function dayKey(d) { var m = String(d.getMonth() + 1).padStart(2, '0'); var dd = String(d.getDate()).padStart(2, '0'); return '' + d.getFullYear() + m + dd; }
    var today = dayKey(new Date());
    var base = p.replace(/^\/My-Exams\//, '').replace(/^\/+/, '').replace(/\.html$/, '');
    var extra = [];
    ['grade', 'subj', 'subject', 'unit'].forEach(function (k) { var x = q.get(k); if (x) extra.push(k + '-' + x); });
    var slug = (base + (extra.length ? '-' + extra.join('-') : '')).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();
    if (!slug) slug = 'home';
    slug = slug.slice(0, 60);
    var API = 'https://abacus.jasoncameron.dev/', NS = 'myexams2026/p-' + slug + '-';
    function hit(k) { return fetch(API + 'hit/' + NS + k, { cache: 'no-store' }).then(function (r) { return r.ok; }).catch(function () { return false; }); }
    function get(k) { return fetch(API + 'get/' + NS + k, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return (j && typeof j.value === 'number') ? j.value : null; }).catch(function () { return null; }); }
    function box() {
      var b = document.getElementById('mx-pc');
      if (b) return b;
      if (!document.body) return null;
      b = document.createElement('div');
      b.id = 'mx-pc';
      b.style.cssText = 'margin:14px auto 18px;max-width:560px;padding:0 12px;text-align:center;font-size:12.5px;color:#6b7f88;line-height:1.7';
      b.hidden = true;
      (document.querySelector('main') || document.body).appendChild(b);
      return b;
    }
    function show() {
      var b = box();
      if (!b) return;
      Promise.all([get('devices'), get('day-' + today)]).then(function (v) {
        if (v[0] === null && v[1] === null) return;
        b.innerHTML = 'زيارات هذه الصفحة: <b style="color:#0f4c55">' + (v[0] === null ? '—' : v[0]) + '</b> · اليوم: <b style="color:#0f4c55">' + (v[1] === null ? '—' : v[1]) + '</b>';
        b.hidden = false;
      });
    }
    if (!owner) {
      if (!localStorage.getItem('mp-' + slug)) { hit('devices').then(function (ok) { if (ok) { try { localStorage.setItem('mp-' + slug, today); } catch (e) {} } show(); }); }
      if (localStorage.getItem('mpd-' + slug) !== today) {
        Promise.all([hit('entries'), hit('day-' + today)]).then(function (rs) { if (rs[0] && rs[1]) { try { localStorage.setItem('mpd-' + slug, today); } catch (e) {} } show(); });
      }
    }
    function later() { setTimeout(show, 1200); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', later); else later();
  } catch (e) {}
})();
