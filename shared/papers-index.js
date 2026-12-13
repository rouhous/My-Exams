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
    'التربية الرياضية': 'sport'
  };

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
    return pre + '-u' + u + '-t' + t;
  }


  function trialId(grade, subject, n, term) {
    var s = slug(subject);
    if (!s) return '';
    var gr = parseInt(grade, 10);
    if (!gr) return '';
    var k = parseInt(n, 10);
    if (!k || k < 1) return '';
    var t = (String(term) === '2') ? '2' : '1';
    return 'g' + gr + '-' + s + '-trial' + k + '-t' + t;
  }

  function exists(id, cb) {
    if (!id) { cb(false); return; }
    var done = false;
    function fin(ok) { if (done) return; done = true; cb(!!ok); }
    var timer = setTimeout(function () { fin(false); }, 8000);
    try {
      fetch('./shared/papers/' + id + '.js', { method: 'HEAD', cache: 'no-store' })
        .then(function (r) {
          clearTimeout(timer);
          /* الموقع يردّ الملف الغائب بصفحة HTML بحالة 200، فرمز الحالة وحده لا يكفي: نفحص نوع المحتوى. */
          var ct = ((r && r.headers && r.headers.get('content-type')) || '').toLowerCase();
          fin(!!(r && r.ok) && ct.indexOf('javascript') >= 0);
        })
        .catch(function () { clearTimeout(timer); fin(false); });
    } catch (e) { clearTimeout(timer); fin(false); }
  }

  function url(id) {
    return './paper.html?paper=' + encodeURIComponent(id);
  }

  window.PapersIndex = { slug: slug, idFor: idFor, trialId: trialId, exists: exists, url: url };
})();
