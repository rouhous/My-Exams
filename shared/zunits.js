/* My Exams unit index: loads the unit files this page needs.
   Each file is small; the whole set is fetched in parallel and executed in
   the original order, so ZUNITS ends up exactly as it did when every grade
   was loaded one file after another. A page only loads its own grade. */
var ZUNITS = {};
(function () {
  var src = (document.currentScript && document.currentScript.src) || "";
  if (!src) {
    var all = document.getElementsByTagName("script");
    for (var i = all.length - 1; i >= 0; i--) {
      if (/\/shared\/zunits\.js/.test(all[i].src)) { src = all[i].src; break; }
    }
  }
  var base = src.replace(/[^\/]*$/, "");
  var files = ["g10-ar-u1", "g10-ar-u2", "g10-ar-u3", "g10-ar-u4", "g10-ar-u5", "g10-ar-u6", "g10-ar-u7", "g10-ar-u8", "g10-ar-u9", "g10-ar2-u1", "g10-ar2-u2", "g10-ar2-u3", "g10-ar2-u4", "g10-ar2-u5", "g10-ar2-u6", "g10-ar2-u7", "g10-ar2-u8", "g10-ar2-u9", "g10-bio-u1", "g10-bio-u2", "g10-bio-u3", "g10-bio-u4", "g10-bio-u5", "g10-bio-u6", "g10-bio-u7", "g10-chem-u1", "g10-chem-u2", "g10-chem-u3", "g10-chem-u4", "g10-chem-u5", "g10-chem-u6", "g10-chem-u7", "g10-chem-u8", "g10-chem-comp", "g10-isl-u1", "g10-isl-u2", "g10-isl-u3", "g10-isl-u4", "g10-isl-u5", "g10-isl-u6", "g10-isl-u7", "g10-isl-u8", "g10-isl-u9", "g10-isl-u10", "g10-isl-u11", "g10-isl-u12", "g10-math-u1", "g10-math-u2", "g10-math-u3", "g10-math-u4", "g10-math-u5", "g10-math-u6", "g10-math-u7", "g10-math-u8", "g10-physics-u1", "g10-physics-u2", "g10-physics-u3", "g10-physics-u4", "g10-physics-u5", "g10-physics-u6", "g10-physics-u7", "g10-physics-u8", "g10-physics-u9", "g10-physics-u10", "g10-physics-u11", "g10-physics-u12", "g10-physics-u13", "g10-physics-u14", "g10-physics-u15", "g10-physics-u16", "g10-physics-u17", "g10-physics-u18", "g10-physics-u19", "g10-so-u1", "g10-so-u2", "g10-so-u3", "g10-so2-u4", "g10-so2-u5", "g10-so2-u6", "g11-arabic-t2-u1", "g11-arabic-t2-u2", "g11-arabic-t2-u3", "g11-arabic-t2-u4", "g11-arabic-u1", "g11-arabic-u2", "g11-arabic-u3", "g11-arabic-u4", "g11-arabic-comp", "g11-arabic-t2-comp", "g11-biology-t2-u1", "g11-biology-t2-u2", "g11-biology-t2-u3", "g11-biology-t2-u4", "g11-biology-u1", "g11-biology-u2", "g11-biology-u3", "g11-biology-u4", "g11-biology-t2-comp", "g11-chem-t2-u8", "g11-chem-t2-u9", "g11-chem-u1", "g11-chem-u2", "g11-chem-u3", "g11-chem-u4", "g11-chem-u5", "g11-chem-comp", "g11-chem-t2-comp", "g11-env-t2-u5", "g11-env-t2-u6", "g11-env-t2-u7", "g11-env-u1", "g11-env-u2", "g11-env-u3", "g11-env-u4", "g11-env-comp", "g11-env-t2-comp", "g11-geography-t2-u3", "g11-geography-t2-u4", "g11-geography-u1", "g11-geography-u2", "g11-geography-comp", "g11-geography-t2-comp", "g11-hadara-t2-u3", "g11-hadara-t2-u4", "g11-hadara-u1", "g11-hadara-u2", "g11-hadara-comp", "g11-hadara-t2-comp", "g11-islamic-t2-u1", "g11-islamic-t2-u2", "g11-islamic-t2-u3", "g11-islamic-t2-u4", "g11-islamic-t2-u5", "g11-islamic-t2-u6", "g11-islamic-u1", "g11-islamic-u2", "g11-islamic-u3", "g11-islamic-u4", "g11-islamic-u5", "g11-islamic-u6", "g11-islamic-comp", "g11-islamic-t2-comp", "g11-mathadv-t2-u7", "g11-mathadv-t2-u8", "g11-mathadv-t2-u9", "g11-mathadv-t2-u10", "g11-mathadv-t2-u11", "g11-mathadv-u1", "g11-mathadv-u2", "g11-mathadv-u3", "g11-mathadv-u4", "g11-mathadv-u5", "g11-mathadv-u6", "g11-mathadv-t2-comp", "g11-mathbasic-t2-u6", "g11-mathbasic-t2-u7", "g11-mathbasic-t2-u8", "g11-mathbasic-t2-u9", "g11-mathbasic-u1", "g11-mathbasic-u2", "g11-mathbasic-u3", "g11-mathbasic-u4", "g11-mathbasic-u5", "g11-mathbasic-t2-comp", "g11-physics-t2-u1", "g11-physics-t2-u2", "g11-physics-t2-u3", "g11-physics-t2-u4", "g11-physics-u1", "g11-physics-u2", "g11-physics-u3", "g11-physics-u4", "g11-physics-t2-comp", "g11-social-t2-u3", "g11-social-t2-u4", "g11-social-u1", "g11-social-u2", "g11-social-comp", "g11-social-t2-comp", "g12-alam-u1", "g12-alam-u2", "g12-alam-u3", "g12-arabic-exam-adab", "g12-arabic-exam-balagha", "g12-arabic-exam-mutalaa", "g12-arabic-exam-nahw", "g12-arabic-t2-u1", "g12-arabic-t2-u2", "g12-arabic-t2-u3", "g12-arabic-t2-u4", "g12-arabic-t2-u5", "g12-arabic-t2-u6", "g12-arabic-t2-u7", "g12-arabic-u1", "g12-arabic-u2", "g12-arabic-u3", "g12-arabic-u4", "g12-arabic-u5", "g12-arabic-u6", "g12-arabic-u7", "g12-arabic-u8", "g12-arabic-u9", "g12-arabic-u10", "g12-arabic-u11", "g12-arabic-comp", "g12-art-subject", "g12-biology-u1", "g12-biology-u2", "g12-biology-u3", "g12-biology-u4", "g12-biology-u5", "g12-biology-u6", "g12-biology-u7", "g12-biology-u8", "g12-biology-u9", "g12-chemistry-u1", "g12-chemistry-u2", "g12-chemistry-u3", "g12-chemistry-u4", "g12-chemistry-u5", "g12-chemistry-u6", "g12-chemistry-u7", "g12-chemistry-u8", "g12-env-u1", "g12-env-u2", "g12-env-u3", "g12-env-u4", "g12-env-comp", "g12-french-subject", "g12-geotech-u1", "g12-geotech-u2", "g12-geotech-u3", "g12-geotech-u4", "g12-islamic-u1", "g12-islamic-u2", "g12-islamic-u3", "g12-islamic-u4", "g12-islamic-u5", "g12-islamic-u6", "g12-islamic-comp", "g12-islamic2-u1", "g12-islamic2-u2", "g12-islamic2-u3", "g12-islamic2-u4", "g12-islamic2-u5", "g12-islamic2-u6", "g12-islamic2-comp", "g12-mathadv-t2-u5", "g12-mathadv-t2-u6", "g12-mathadv-t2-u7", "g12-mathadv-t2-u8", "g12-mathadv-u1", "g12-mathadv-u2", "g12-mathadv-u3", "g12-mathadv-u4", "g12-mathbasic-t2-u4", "g12-mathbasic-t2-u5", "g12-mathbasic-t2-u6", "g12-mathbasic-u1", "g12-mathbasic-u2", "g12-mathbasic-u3", "g12-music-subject", "g12-physics-t2-u1", "g12-physics-t2-u2", "g12-physics-t2-u3", "g12-physics-t2-u4", "g12-physics-u1", "g12-physics-u2", "g12-physics-u3", "g12-physics-u4", "g12-physics-u5", "g12-social-u1", "g12-social-u2", "g12-sport-subject", "g5-arabic-m1", "g5-arabic-m2", "g5-arabic-m3", "g5-arabic-m4", "g5-arabic-t2-u5", "g5-arabic-t2-u6", "g5-arabic-t2-u7", "g5-arabic-comp", "g5-islamic-t2-u3", "g5-islamic-t2-u4", "g5-islamic-t2-u5", "g5-islamic-u1", "g5-islamic-u2", "g5-islamic-u3", "g5-islamic-u4", "g5-maths-t2-u15", "g5-maths-t2-u16", "g5-maths-t2-u17", "g5-maths-t2-u18", "g5-maths-t2-u19", "g5-maths-t2-u20", "g5-maths-t2-u21", "g5-maths-t2-u22", "g5-maths-t2-u23", "g5-maths-t2-u24", "g5-maths-t2-u25", "g5-maths-t2-u26", "g5-maths-t2-u27", "g5-maths-t2-u28", "g5-maths-t2-u29", "g5-maths-t2-u30", "g5-maths-t2-u31", "g5-maths-t2-u32", "g5-maths-u1", "g5-maths-u2", "g5-maths-u3", "g5-maths-u4", "g5-maths-u5", "g5-maths-u6", "g5-maths-u7", "g5-maths-u8", "g5-maths-u9", "g5-maths-u10", "g5-maths-u11", "g5-maths-u12", "g5-maths-u13", "g5-maths-u14", "g5-science-t2-u4", "g5-science-t2-u5", "g5-science-t2-u6", "g5-science-u1", "g5-science-u2", "g5-science-u3", "g5-social-t2-u4", "g5-social-t2-u5", "g5-social-t2-u6", "g5-social-u1", "g5-social-u2", "g5-social-u3", "g6-arabic-t2-u1", "g6-arabic-t2-u2", "g6-arabic-t2-u3", "g6-arabic-u1", "g6-arabic-u2", "g6-arabic-u3", "g6-arabic-comp", "g6-arabic-t2-comp", "g6-islamic-t2-u1", "g6-islamic-t2-u2", "g6-islamic-t2-u3", "g6-islamic-t2-u4", "g6-islamic-u1", "g6-islamic-u2", "g6-islamic-u3", "g6-islamic-u4", "g6-islamic-comp", "g6-islamic-t2-comp", "g6-math-t2-u1", "g6-math-t2-u2", "g6-math-t2-u3", "g6-math-t2-u4", "g6-math-t2-u5", "g6-math-u1", "g6-math-u2", "g6-math-u3", "g6-math-u4", "g6-math-comp", "g6-math-t2-comp", "g6-science-t2-u4", "g6-science-t2-u5", "g6-science-u1", "g6-science-u2", "g6-science-u3", "g6-science-comp", "g6-science-t2-comp", "g6-social-t2-u1", "g6-social-t2-u2", "g6-social-t2-u3", "g6-social-u1", "g6-social-u2", "g6-social-u3", "g6-social-comp", "g6-social-t2-comp", "g7-arabic-u1", "g7-arabic-u2", "g7-arabic-u3", "g7-arabic-u4", "g7-arabic-u5", "g7-arabic-u6", "g7-arabic-comp", "g7-islamic-u1", "g7-islamic-u2", "g7-islamic-u3", "g7-islamic-u4", "g7-math-t2-u9", "g7-math-t2-u10", "g7-math-t2-u11", "g7-math-t2-u12", "g7-math-t2-u13", "g7-math-t2-u14", "g7-math-t2-u15", "g7-math-t2-u16", "g7-math-t2-u17", "g7-math-u1", "g7-math-u2", "g7-math-u3", "g7-math-u4", "g7-math-u5", "g7-math-u6", "g7-math-u7", "g7-math-u8", "g7-math-comp", "g7-science-t2-u7", "g7-science-t2-u8", "g7-science-t2-u9", "g7-science-t2-u10", "g7-science-t2-u11", "g7-science-u1", "g7-science-u2", "g7-science-u3", "g7-science-u4", "g7-science-u5", "g7-science-u6", "g7-science-comp", "g7-social-u1", "g7-social-u2", "g7-social-u3", "g7-social-comp", "g8-arabic-u1", "g8-arabic-u2", "g8-arabic-u3", "g8-arabic-u4", "g8-arabic-u5", "g8-arabic-u6", "g8-arabic-comp", "g8-islamic-u1", "g8-islamic-u2", "g8-islamic-u3", "g8-islamic-u4", "g8-math-t2-u9", "g8-math-t2-u10", "g8-math-t2-u11", "g8-math-t2-u12", "g8-math-t2-u13", "g8-math-t2-u14", "g8-math-t2-u15", "g8-math-u1", "g8-math-u2", "g8-math-u3", "g8-math-u4", "g8-math-u5", "g8-math-u6", "g8-math-u7", "g8-math-u8", "g8-math-comp", "g8-math-t2-comp", "g8-science-t2-u1", "g8-science-t2-u2", "g8-science-t2-u3", "g8-science-t2-u4", "g8-science-t2-u5", "g8-science-t2-u6", "g8-science-u1", "g8-science-u2", "g8-science-u3", "g8-science-u4", "g8-science-u5", "g8-science-u6", "g8-science-comp", "g8-science-t2-comp", "g8-social-u1", "g8-social-u2", "g8-social-u3", "g8-social-comp", "g9-arabic-t2-u1", "g9-arabic-t2-u2", "g9-arabic-t2-u3", "g9-arabic-t2-u4", "g9-arabic-t2-u5", "g9-arabic-t2-u6", "g9-arabic-t2-u7", "g9-arabic-t2-u8", "g9-arabic-u1", "g9-arabic-u2", "g9-arabic-u3", "g9-arabic-u4", "g9-arabic-u5", "g9-arabic-u6", "g9-arabic-u7", "g9-arabic-u8", "g9-bio-t2-u1", "g9-bio-t2-u2", "g9-bio-t2-u3", "g9-bio-t2-u4", "g9-bio-u1", "g9-bio-u2", "g9-bio-u3", "g9-bio-u4", "g9-bio-u5", "g9-bio-u6", "g9-chem-u1", "g9-chem-u2", "g9-chem-u3", "g9-chem-u4", "g9-chem-u5", "g9-chem-u6", "g9-chem-u7", "g9-chem-u8", "g9-chem-u9", "g9-chem-u10", "g9-islamic-t2-u1", "g9-islamic-t2-u2", "g9-islamic-t2-u3", "g9-islamic-t2-u4", "g9-islamic-u1", "g9-islamic-u2", "g9-islamic-u3", "g9-islamic-u4", "g9-it-t2-u1", "g9-it-t2-u2", "g9-math-t2-u10", "g9-math-t2-u11", "g9-math-t2-u12", "g9-math-t2-u13", "g9-math-t2-u14", "g9-math-t2-u15", "g9-math-u1", "g9-math-u2", "g9-math-u3", "g9-math-u4", "g9-math-u5", "g9-math-u6", "g9-math-u7", "g9-math-u8", "g9-math-u9", "g9-phys-t2-u11", "g9-phys-t2-u12", "g9-phys-t2-u13", "g9-phys-t2-u14", "g9-phys-t2-u15", "g9-phys-t2-u16", "g9-phys-u1", "g9-phys-u2", "g9-phys-u3", "g9-phys-u4", "g9-phys-u5", "g9-phys-u6", "g9-phys-u7", "g9-phys-u8", "g9-phys-u9", "g9-phys-u10", "g9-skills-t2-u3", "g9-skills-t2-u4", "g9-social-t2-u4", "g9-social-t2-u5", "g9-social-t2-u6", "g9-social-u1", "g9-social-u2", "g9-social-u3"];
  function pageGrade() {
    var m = /[?&]grade=(\d+)/.exec(location.search);
    if (m) return m[1];
    m = /\/grade(\d+)\//.exec(location.pathname);
    if (m) return m[1];
    m = /\/g(\d+)\.html$/.exec(location.pathname);
    if (m) return m[1];
    var el = document.body && document.body.getAttribute && document.body.getAttribute("data-grade");
    if (el) return String(el);
    return "";
  }
  if (window.MX_ZIDX || document.querySelector('script[data-zidx]')) {
    /* Titles-only mode: one small index file for the whole grade, so the page can draw its
       subject and unit lists without fetching every unit file. Unit files load on demand. */
    var lg = pageGrade();
    if (lg) {
      if (document.readyState === 'loading') { document.write('<script src="' + base + 'zidx/g' + lg + '.js"><\/script>'); }
      else { var zl = document.createElement('script'); zl.src = base + 'zidx/g' + lg + '.js';
        zl.onload = zl.onerror = function () { try { window.dispatchEvent(new Event('zunits-ready')); } catch (e) {} };
        document.head.appendChild(zl); }
      return;
    }
  }
  if (document.querySelector('script[data-zsubj]')) {
    /* One subject's full unit data only: the page names the subject in its URL. */
    var sg = pageGrade();
    var sm = /[?&]subject=([^&]*)/.exec(location.search);
    var subj = sm ? decodeURIComponent(sm[1].replace(/\+/g, ' ')) : '';
    if (sg && subj) {
      document.write('<script src="' + base + 'zsubjfiles.js"><\/script>');
      var map = (window.ZSUBJFILES || {})[sg] || {};
      var pick = map[subj] || null;
      if (!pick) { for (var kk in map) { if (kk.indexOf(subj) >= 0 || subj.indexOf(kk) >= 0) { pick = map[kk]; break; } } }
      if (pick && pick.length) {
        var hh = '', bb = '';
        for (var q = 0; q < pick.length; q++) {
          hh += '<link rel="preload" as="script" href="' + base + 'zunits/' + pick[q] + '.js?v=20270102a">';
          bb += '<script src="' + base + 'zunits/' + pick[q] + '.js?v=20270102a"><\/script>';
        }
        document.write(hh + bb);
        return;
      }
    }
  }
  var g = pageGrade(), list = [];
  if (g) {
    for (var k = 0; k < files.length; k++) {
      if (files[k].indexOf("g" + g + "-") === 0) list.push(files[k]);
    }
  }
  if (!list.length) list = files;
  var head = "", body = "";
  for (var j = 0; j < list.length; j++) {
    head += '<link rel="preload" as="script" href="' + base + "zunits/" + list[j] + '.js?v=20270102a">';
    body += '<script src="' + base + "zunits/" + list[j] + '.js?v=20270102a"><\/script>';
  }
  if (document.readyState === 'loading') {
    document.write(head + body);
  } else {
    /* Loaded after parsing (a page that injects this file itself): append the same files in the
       same order and announce when the last one has run, so the caller can read ZUNITS. */
    var i = 0;
    (function next() {
      if (i >= list.length) { try { window.dispatchEvent(new Event('zunits-ready')); } catch (e) {} return; }
      var el = document.createElement('script');
      el.src = base + 'zunits/' + list[i++] + '.js?v=20270102a';
      el.async = false;
      el.onload = el.onerror = next;
      document.head.appendChild(el);
    })();
  }
})();
