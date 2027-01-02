/* جاهز للاختبارات — shared helpers for the learning ladder (صف ← فصل ← مواد ← وحدة ← درس).
   Used by grade.html, term.html, subject.html, unit.html, lesson.html, practice.html and papers.html
   for grades 5 and 6 only. Grades 7–12 keep their own pages and never load this file. */
(function () {
  'use strict';
  var GN = {5:'الصف الخامس',6:'الصف السادس',7:'الصف السابع',8:'الصف الثامن',9:'الصف التاسع',10:'الصف العاشر',11:'الصف الحادي عشر',12:'الصف الثاني عشر'};
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var routeName = (location.pathname.split('/').pop() || '').toLowerCase();
  var interfaceGrade = +(new URLSearchParams(location.search).get('grade') || 0);
  /* الأرقام عربية-هندية في واجهات الصفوف. تبقى لاتينية في صفحة مادة اللغة الإنجليزية فقط. */
  var interfaceSubject = new URLSearchParams(location.search).get('subject') || '';
  var latinInterface = interfaceSubject === 'اللغة الإنجليزية';
  var ORDER = ['اللغة العربية','التربية الإسلامية','الدراسات الاجتماعية','الرياضيات','العلوم','اللغة الإنجليزية'];
  var GLYPH = {'اللغة العربية':'ع','التربية الإسلامية':'☾','الدراسات الاجتماعية':'▦','الرياضيات':'∑','العلوم':'⚗','اللغة الإنجليزية':'A'};

  function ar(n) {
    var value = String(n);
    return latinInterface ? value : value.replace(/[0-9]/g, function (d) { return AR[+d]; });
  }
  /* Interface titles may contain authored numerals; format the displayed title only, never its source data. */
  function ui(s) {
    var value = String(s == null ? '' : s);
    return latinInterface ? value.replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); }) : value;
  }
  /* Arabic counting: 1 / 2 / 3–10 / 11+ each take a different form. */
  function plural(n, forms) {
    n = +n;
    if (n === 1) return forms[0];
    if (n === 2) return forms[1];
    if (n >= 3 && n <= 10) return forms[2];
    return forms[3];
  }
  /* Some unit titles already start with «الوحدة …» / «المحور …»; the rest get the number in front. */
  function unitTitle(u) {
    var t = String((u && u.t) || '');
    if (/^(الوحدة|المحور|الدرس)/.test(t)) return ui(t);
    return 'الوحدة ' + ar(u && u.u) + ' — ' + ui(t);
  }
  function units(n) { return plural(n, ['وحدة', 'وحدتان', 'وحدات', 'وحدة']); }
  function lessons(n) { return plural(n, ['درس', 'درسان', 'دروس', 'درسًا']); }
  function papersWord(n) { return plural(n, ['اختبار', 'اختباران', 'اختبارات', 'اختبار']); }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function glyph(name) { return GLYPH[name] || '▤'; }

  function subjectsOf(g) {
    var list = [];
    if (typeof ZSUBJ !== 'undefined' && ZSUBJ[g]) list = ZSUBJ[g].slice();
    var out = ORDER.filter(function (s) { return list.indexOf(s) >= 0; });
    list.forEach(function (s) { if (out.indexOf(s) < 0) out.push(s); });
    /* Ministry subjects with no unit row yet still get a card, marked «قيد الإعداد» on its face.
       The list is generated from the ministry index, so a card is never invented for a name the
       ministry list does not carry. */
    if (typeof ZSUBJ_EXTRA !== 'undefined' && ZSUBJ_EXTRA[g]) {
      ZSUBJ_EXTRA[g].forEach(function (s) { if (out.indexOf(s) < 0) out.push(s); });
    }
    return out;
  }
  /* true when the subject has no unit row at all: the card must say «قيد الإعداد». */
  function pendingSubject(g, s) {
    var S = (typeof ZUNITS !== 'undefined' && ZUNITS[g]) ? ZUNITS[g][s] : null;
    if (!S) return true;
    return !((S.units || []).length || (S.t2 && (S.t2.units || []).length));
  }

  function termObj(g, subject, term) {
    var S = (typeof ZUNITS !== 'undefined' && ZUNITS[g]) ? ZUNITS[g][subject] : null;
    if (!S) return null;
    if (String(term) === '2') {
      var T = S.t2;
      return T ? {book: T.book || '', units: T.units || [], comp: T.comp || []} : null;
    }
    return {book: S.book || '', units: S.units || [], comp: S.comp || []};
  }

  function lessonCount(t) {
    var n = 0;
    (t && t.units || []).forEach(function (u) { n += (u.sum || []).length || (u.lessons || []).length; });
    return n;
  }

  /* Unit list in the book's own order (unit numbers can be 1..14 or 15..32 in term 2). */
  function unitsOf(g, subject, term) {
    var t = termObj(g, subject, term);
    if (!t) return [];
    /* العربية 12 فصل أول: مسار المراجعة بنود الاختبار فقط بترتيب الدرجات
       (نحو 25، أدب 20، مطالعة 13، بلاغة 12)؛ وحدات الكتاب القديمة مخفية من
       القوائم بعد دمج مفيدها، وبياناتها باقية لروابط الدروس المباشرة. */
    if (String(g) === '12' && subject === 'اللغة العربية' && String(term || '1') === '1') {
      var ord = {12: 0, 15: 1, 14: 2, 13: 3};
      return t.units.filter(function (u) { return u.u >= 12 && u.u <= 15; })
        .sort(function (a, b) { return ord[a.u] - ord[b.u]; });
    }
    return t.units.slice().sort(function (a, b) { return a.u - b.u; });
  }

  function termTotals(g, term) {
    var units = 0, lessons = 0, subs = 0;
    subjectsOf(g).forEach(function (s) {
      var t = termObj(g, s, term);
      if (!t || !t.units.length) return;
      subs++; units += t.units.length; lessons += lessonCount(t);
    });
    return {subjects: subs, units: units, lessons: lessons};
  }

  /* Subjects that have units in at least one term: the header of the grade page must count
     every subject the grade actually teaches, not just the ones in the first term. */
  function subjectCount(g) {
    var n = 0;
    subjectsOf(g).forEach(function (s) {
      var a = termObj(g, s, '1'), b = termObj(g, s, '2');
      if ((a && a.units.length) || (b && b.units.length)) n++;
    });
    return n;
  }

  function statusOf(g, subject, term) {
    var t = termObj(g, subject, term);
    if (!t || !t.units.length) return {k: 'soon', label: 'قيد الإعداد'};
    var withSum = 0, qs = 0, lessons = 0;
    t.units.forEach(function (u) {
      var s = (u.sum || []).length;
      lessons += s; if (s) withSum++;
      qs += (u.tq || []).length;
    });
    if (!lessons) return {k: 'soon', label: 'قيد الإعداد'};
    if (withSum < t.units.length || !qs) return {k: 'part', label: 'قيد الإكمال'};
    return {k: 'ok', label: 'جاهز'};
  }

  /* ---------- ministry-format papers (shared/papers/*.js), counted by probing the index ----------
     Probes are throttled and retried once, and a result is only cached when every probe got a real
     answer, so a flaky connection can never leave a wrong count behind for the rest of the session. */
  function paperIds(g, subject, term) {
    if (!window.PapersIndex || !PapersIndex.slug(subject)) return [];
    var ids = [], t = termObj(g, subject, term);
    (t && t.units || []).forEach(function (u) {
      var id = PapersIndex.idFor(g, subject, u.u, term);
      if (id) ids.push(id);
    });
    for (var n = 1; n <= 4; n++) {
      var tr = PapersIndex.trialId(g, subject, n, term);
      if (tr) ids.push(tr);
    }
    var c = PapersIndex.idFor(g, subject, 'comp', term);
    if (c) ids.push(c);
    var c2 = PapersIndex.idFor(g, subject, 'comp2', term);
    if (c2) ids.push(c2);
    return ids;
  }

  function cacheKey(g, term) { return 'LP_PAPERS_V3:' + g + ':' + term; }
  function readCache(g, term) {
    try { return JSON.parse(sessionStorage.getItem(cacheKey(g, term)) || '{}') || {}; } catch (e) { return {}; }
  }
  function writeCache(g, term, store) {
    try { sessionStorage.setItem(cacheKey(g, term), JSON.stringify(store)); } catch (e) {}
  }

  function probe(id, cb) {
    var done = false;
    var timer = setTimeout(function () { if (!done) { done = true; cb(false, true); } }, 7000);
    try {
      fetch('./shared/papers/' + id + '.js', {cache: 'no-store'})
        .then(function (r) {
          if (done) return;
          if (!r || !r.ok) { done = true; clearTimeout(timer); cb(false, false); return null; }
          return r.text().then(function (txt) {
            if (done) return;
            done = true; clearTimeout(timer);
            /* الملف الغائب يرجع صفحة HTML بحالة 200، فنفحص المحتوى: موديول PAPERS بلا وسم HTML */
            var head = String(txt || '').slice(0, 4000).toLowerCase();
            var ok = head.length > 200 && head.indexOf('<!doctype') < 0 && head.indexOf('<html') < 0 && (head.indexOf('papers') >= 0 || head.indexOf('window.') >= 0);
            cb(ok, false);
          });
        })
        .catch(function () { if (!done) { done = true; clearTimeout(timer); cb(false, true); } });
    } catch (e) { if (!done) { done = true; clearTimeout(timer); cb(false, true); } }
  }

  /* cb(count, idsThatExist) */
  function papers(g, subject, term, cb) {
    var store = readCache(g, term);
    if (store[subject] !== undefined) { cb(store[subject].length, store[subject]); return; }
    var ids = paperIds(g, subject, term);
    if (!ids.length) { store[subject] = []; writeCache(g, term, store); cb(0, []); return; }
    var found = [], failed = false, i = 0, active = 0, left = ids.length, LIMIT = 4;
    function one(id) {
      active++;
      probe(id, function (ok, err) {
        if (err) {
          probe(id, function (ok2, err2) {
            if (err2) failed = true; else if (ok2) found.push(id);
            active--; if (--left === 0) finish(); else pump();
          });
          return;
        }
        if (ok) found.push(id);
        active--; if (--left === 0) finish(); else pump();
      });
    }
    function pump() { while (active < LIMIT && i < ids.length) one(ids[i++]); }
    function finish() {
      found.sort();
      if (!failed) { store[subject] = found; writeCache(g, term, store); }
      cb(found.length, found);
    }
    pump();
  }

  function paperUrl(id) { return './paper.html?paper=' + encodeURIComponent(id); }

  window.LP = {
    GN: GN, ar: ar, ui: ui, esc: esc, glyph: glyph, subjectsOf: subjectsOf, pendingSubject: pendingSubject, termObj: termObj,
    unitsOf: unitsOf, lessonCount: lessonCount, termTotals: termTotals, subjectCount: subjectCount, statusOf: statusOf,
    papers: papers, paperIds: paperIds, paperUrl: paperUrl,
    plural: plural, unitTitle: unitTitle, units: units, lessons: lessons, papersWord: papersWord,
    termName: function (t) { return String(t) === '2' ? 'الفصل الثاني' : 'الفصل الأول'; },
    Q: function (k) { return new URLSearchParams(location.search).get(k) || ''; }
  };
})();
