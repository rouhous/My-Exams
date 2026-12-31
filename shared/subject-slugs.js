/* أسماء المواد في الروابط باللاتينية (قرار ٣١ ديسمبر).
   الرابط يُكتب بـ subject=arabic بدل «اللغة العربية»، والروابط القديمة بالعربية
   تبقى تعمل: تُحوَّل في المتصفح إلى الاسم اللاتيني مع بقاء الصفحة نفسها.
   النصوص والعناوين تبقى عربية؛ التغيير في الرابط فقط. */
(function () {
  'use strict';
  var MAP = {
    'اللغة العربية': 'arabic',
    'اللغة الإنجليزية': 'english',
    'مهارات اللغة الإنجليزية': 'english-skills',
    'الرياضيات': 'math',
    'الرياضيات الأساسية': 'math-basic',
    'الرياضيات المتقدمة': 'math-adv',
    'العلوم': 'science',
    'الفيزياء': 'physics',
    'الكيمياء': 'chemistry',
    'الأحياء': 'biology',
    'التربية الإسلامية': 'islamic',
    'التربية الإسلامية (التربية الخاصة)': 'islamic-special',
    'الدراسات الاجتماعية': 'social',
    'الجغرافيا الاقتصادية': 'geography-econ',
    'الجغرافيا والتقنيات الحديثة': 'geography-tech',
    'التاريخ (العالم من حولي)': 'history',
    'العالم من حولي': 'world-around-me',
    'الحضارة الإسلامية': 'islamic-civ',
    'العلوم البيئية': 'environmental',
    'الفنون التشكيلية': 'art',
    'الرياضة المدرسية': 'sport',
    'المهارات الموسيقية': 'music',
    'اللغة الفرنسية': 'french',
    'اللغة الألمانية': 'german'
  };
  var REV = {};
  for (var k in MAP) { if (Object.prototype.hasOwnProperty.call(MAP, k)) REV[MAP[k]] = k; }
  function isAr(v) { return /[\u0600-\u06FF]/.test(String(v || '')); }
  function slug(v) { v = String(v == null ? '' : v).trim(); if (!v) return v; return REV[v] ? v : (MAP[v] || v); }
  function name(v) { v = String(v == null ? '' : v).trim(); return REV[v] || v; }
  window.MEX_SLUG = slug;
  window.MEX_SUBJ = name;
  window.MEX_SUBJECT_MAP = MAP;

  /* ١) عنوان الصفحة يصير لاتينيًا إن جاء عربيًا */
  try {
    var u = new URL(location.href), changed = false;
    var v = u.searchParams.get('subject');
    if (v && isAr(v) && MAP[v]) { u.searchParams.set('subject', MAP[v]); changed = true; }
    if (changed) history.replaceState(null, '', u.pathname + u.search + u.hash);
  } catch (e) {}

  /* ٢) الصفحات تقرأ subject= كاسم عربي كما كانت، حتى لا يتغيّر أي محتوى */
  try {
    var G = URLSearchParams.prototype.get;
    URLSearchParams.prototype.get = function (k) {
      var val = G.call(this, k);
      if (k === 'subject' && val && REV[val]) return REV[val];
      return val;
    };
  } catch (e) {}

  /* ٣) كل رابط داخلي يُكتب بالاسم اللاتيني. الحلّ ضد document.baseURI لا عنوان الصفحة:
   في المسارات القصيرة (/g12/arabic/) العنوان داخل مجلد المادة، و<base> هو جذر التطبيق،
   والحل ضد العنوان كان ينتج /g12/arabic/summaries.html وهو 404. */
  function fixHref(href) {
    if (!href || href.charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(href)) return null;
    if (href.indexOf('subject=') < 0) return null;
    var abs;
    try { abs = new URL(href, document.baseURI); } catch (e) { return null; }
    var sv = abs.searchParams.get('subject');
    if (!sv || !isAr(sv) || !MAP[sv]) return null;
    abs.searchParams.set('subject', MAP[sv]);
    return abs.pathname + abs.search + abs.hash;
  }
  var writing = false;
  function fixAnchor(a) {
    var h = a.getAttribute('href');
    var n = fixHref(h);
    if (!n || n === h) return;
    writing = true;
    a.setAttribute('href', n);
    writing = false;
  }
  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.tagName === 'A') fixAnchor(root);
    var as = root.querySelectorAll ? root.querySelectorAll('a[href*="subject="]') : [];
    for (var i = 0; i < as.length; i++) fixAnchor(as[i]);
  }
  function boot() {
    scan(document.body);
    try {
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) {
          var m = ms[i];
          if (m.type === 'attributes') { if (!writing && m.target && m.target.tagName === 'A') fixAnchor(m.target); continue; }
          for (var j = 0; j < m.addedNodes.length; j++) scan(m.addedNodes[j]);
        }
      }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
