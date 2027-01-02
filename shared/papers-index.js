/* ============================================================
   Paper index helper (My Exams).

   A subject paper lives in shared/papers/<id>.js and is rendered by
   paper.html?paper=<id>. Paper ids follow one convention, so a page can
   offer the paper that actually exists without keeping a list of them:

     <subject-slug>-u<unit>-t<term>    a unit paper
     <subject-slug>-comp-t<term>       the comprehensive paper

   with the grade in front (g5-social-u1-t1), matching the files in this
   folder.

   exists() probes the file, so a page only shows the link once someone
   has published that paper. Adding a paper for any grade or subject is
   enough for the link to appear.
   ============================================================ */
(function () {
  'use strict';
  var SLUG = {
    'الدراسات الاجتماعية': 'social',
    'التربية الإسلامية': 'islamic',
    'اللغة العربية': 'arabic',
    'الرياضيات': 'maths',
    'العلوم': 'science',
    'الأحياء': 'bio',
    'الكيمياء': 'chem',
    'الفيزياء': 'phys',
    'الجغرافيا الاقتصادية': 'geography',
    'الحضارة الإسلامية': 'islamic-civ',
    'الرياضيات الأساسية': 'math-basic',
    'الرياضيات المتقدمة': 'mathadv',
    'العلوم البيئية': 'env',
    'اللغة الإنجليزية': 'english',
    'المهارات الموسيقية': 'music',
    'الفنون التشكيلية': 'art',
    'الرياضة المدرسية (ذكور)': 'sport',
    'التربية الرياضية': 'sport',
    'العالم من حولي': 'alam',
    'الجغرافيا والتقنيات الحديثة': 'geotech'
  };

  /* بعض المواد يكتبها وكيل المحتوى بالاسم الطويل (chemistry, physics) بدل المختصر،
     فنسمح بمعرّف بديل للاختبار القصير للوحدة الواحدة. */
  var ALT = { chem: 'chemistry', phys: 'physics' };


  /* لا معرّف يُبنى من نمط ويُعرض قبل التأكد من وجوده: نتحقق من القائمة المولَّدة.
     كل معرّف يعرضه أي صفحة يجب أن يكون موجودًا في PAPERS_LIST، وإلا رجعنا فراغًا. */
  function inList(id) {
    if (!id) return false;
    var L = window.PAPERS_LIST || {};
    for (var g in L) if (L[g]) for (var s in L[g]) if (L[g][s]) for (var t in L[g][s]) {
      var arr = L[g][s][t] || [];
      for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].i === id) return true;
    }
    return false;
  }
  function only(id) { return inList(id) ? id : ''; }

  function slug(subject) {
    return SLUG[String(subject == null ? '' : subject).trim()] || '';
  }

  function idFor(grade, subject, unit, term) {
    var s = slug(subject);
    if (!s) return '';
    var gr = parseInt(grade, 10);
    if (!gr) return '';
    var pre = 'g' + gr + '-' + s;
    var t = (String(term) === '2') ? '2' : '1';
    if (unit === 'comp' || unit === 'c') return pre + '-comp-t' + t;
    if (unit === 'comp2' || unit === 'c2') return pre + '-comp2-t' + t;
    var u = parseInt(unit, 10);
    if (!u) return '';
    return only(pre + '-u' + u + '-t' + t);
  }


  /* معرّف الاختبار القصير للوحدة (١٠ درجات): <grade>-<الاسم الطويل>-u<unit>-t<term>.
     يرجع '' للمواد التي لا اسم طويل لها. */
  function shortIdFor(grade, subject, unit, term) {
    var s = slug(subject);
    var alt = ALT[s];
    if (!alt) return '';
    var gr = parseInt(grade, 10);
    var u = parseInt(unit, 10);
    if (!gr || !u) return '';
    var t = (String(term) === '2') ? '2' : '1';
    return only('g' + gr + '-' + alt + '-u' + u + '-t' + t);
  }

  /* الشامل بالاسم الطويل (chemistry/physics): <grade>-<الاسم الطويل>-comp-t<term>. */
  function shortCompIdFor(grade, subject, term) {
    var s = slug(subject);
    var alt = ALT[s];
    if (!alt) return '';
    var gr = parseInt(grade, 10);
    if (!gr) return '';
    var t = (String(term) === '2') ? '2' : '1';
    return only('g' + gr + '-' + alt + '-comp-t' + t);
  }

  /* ورقة المراجعة بالشكل الوزاري: <grade>-<slug>-rev-t<term>. */
  function revIdFor(grade, subject, term) {
    var s = slug(subject);
    var gr = parseInt(grade, 10);
    if (!s || !gr) return '';
    var t = (String(term) === '2') ? '2' : '1';
    return only('g' + gr + '-' + s + '-rev-t' + t);
  }

  function trialId(grade, subject, n, term) {
    var s = slug(subject);
    if (!s) return '';
    var gr = parseInt(grade, 10);
    if (!gr) return '';
    var k = parseInt(n, 10);
    if (!k || k < 1) return '';
    var t = (String(term) === '2') ? '2' : '1';
    return only('g' + gr + '-' + s + '-trial' + k + '-t' + t);
  }

  /* الموقع يردّ الملف الغائب بصفحة HTML بحالة 200، فرمز الحالة وحده لا يكفي.
     نقرأ المحتوى نفسه: ورقة صحيحة تبدأ بموديول PAPERS ولا تحمل وسم HTML. */
  function looksLikePaper(txt) {
    if (!txt || txt.length < 200) return false;
    var head = txt.slice(0, 4000).toLowerCase();
    if (head.indexOf('<!doctype') >= 0 || head.indexOf('<html') >= 0) return false;
    return head.indexOf('papers') >= 0 || head.indexOf('window.') >= 0;
  }

  function exists(id, cb) {
    if (!id) { cb(false); return; }
    var done = false;
    function fin(ok) { if (done) return; done = true; cb(!!ok); }
    var timer = setTimeout(function () { fin(false); }, 8000);
    try {
      fetch('./shared/papers/' + id + '.js', { cache: 'no-store' })
        .then(function (r) {
          if (!r || !r.ok) { clearTimeout(timer); fin(false); return null; }
          return r.text().then(function (t) { clearTimeout(timer); fin(looksLikePaper(t)); });
        })
        .catch(function () { clearTimeout(timer); fin(false); });
    } catch (e) { clearTimeout(timer); fin(false); }
  }

  function url(id) {
    return './paper.html?paper=' + encodeURIComponent(id);
  }

  window.PapersIndex = { slug: slug, idFor: idFor, shortIdFor: shortIdFor, shortCompIdFor: shortCompIdFor, revIdFor: revIdFor, trialId: trialId, exists: exists, looksLikePaper: looksLikePaper, url: url };
})();
