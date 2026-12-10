/* My Exams unit index: loads one small file per subject unit.
   Keeps the global ZUNITS shape every page already expects. */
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
  var files = ["g10-bio-u1", "g10-bio-u2", "g10-bio-u3", "g10-bio-u4", "g10-bio-u5", "g10-bio-u6", "g10-bio-u7", "g10-chem-u1", "g10-chem-u2", "g10-chem-u3", "g10-chem-u4", "g10-chem-u5", "g10-chem-u6", "g10-chem-u7", "g10-chem-u8", "g10-math-u1", "g10-math-u2", "g10-math-u3", "g10-math-u4", "g10-math-u5", "g10-math-u6", "g10-math-u7", "g10-math-u8", "g10-physics-u1", "g10-physics-u2", "g11-biology-u1", "g11-biology-u2", "g11-biology-u3", "g11-biology-u4", "g11-mathadv-u1", "g11-mathadv-u2", "g11-mathadv-u3", "g11-mathadv-u4", "g11-mathadv-u5", "g11-mathadv-u6", "g11-mathbasic-u1", "g11-mathbasic-u2", "g11-mathbasic-u3", "g11-mathbasic-u4", "g11-mathbasic-u5", "g11-physics-u1", "g11-physics-u2", "g11-physics-u3", "g11-physics-u4", "g12-arabic-u1", "g12-arabic-u2", "g12-biology-u1", "g12-biology-u2", "g12-biology-u3", "g12-biology-u4", "g12-biology-u5", "g12-chemistry-u1", "g12-chemistry-u2", "g12-chemistry-u3", "g12-chemistry-u4", "g12-mathadv-u1", "g12-mathadv-u2", "g12-mathadv-u3", "g12-mathadv-u4", "g12-mathbasic-u1", "g12-mathbasic-u2", "g12-mathbasic-u3", "g12-physics-u1", "g12-physics-u2", "g12-physics-u3", "g12-physics-u4", "g12-physics-u5", "g5-arabic-m1", "g5-arabic-m2", "g5-arabic-m3", "g5-arabic-m4", "g5-islamic-u1", "g5-islamic-u2", "g5-maths-u1", "g5-maths-u2", "g5-maths-u3", "g5-maths-u4", "g5-maths-u5", "g5-maths-u6", "g5-maths-u7", "g5-maths-u8", "g5-maths-u9", "g5-maths-u10", "g5-maths-u11", "g5-maths-u12", "g5-science-u1", "g5-science-u2", "g5-science-u3", "g5-social-u1", "g5-social-u2", "g5-social-u3", "g6-arabic-u1", "g6-arabic-u2", "g6-arabic-u3", "g6-arabic-comp", "g6-islamic-u1", "g6-islamic-u2", "g6-islamic-u3", "g6-math-u1", "g6-math-u2", "g6-math-u3", "g6-math-u4", "g6-math-comp", "g6-science-u1", "g6-science-u2", "g6-science-u3", "g6-science-comp", "g7-math-u1", "g7-math-u2", "g7-math-u3", "g7-math-u4", "g7-math-u5", "g7-math-u6", "g7-math-u7", "g7-science-u1", "g7-science-u2", "g7-science-u3", "g7-science-u4", "g7-science-u5", "g7-science-u6", "g8-math-u1", "g8-math-u2", "g8-math-u3", "g8-math-u4", "g8-math-u5", "g8-math-u6", "g8-math-u7", "g8-math-u8", "g8-math-comp", "g8-science-t2-u1", "g8-science-t2-u4", "g8-science-u1", "g8-science-u2", "g8-science-u3", "g8-science-u4", "g8-science-u5", "g8-science-u6", "g8-science-comp", "g9-bio-u1", "g9-bio-u2", "g9-bio-u3", "g9-bio-u4", "g9-bio-u5", "g9-bio-u6", "g9-chem-u1", "g9-chem-u2", "g9-chem-u3", "g9-chem-u4", "g9-chem-u5", "g9-math-u1", "g9-math-u2", "g9-math-u3", "g9-math-u4", "g9-math-u5", "g9-math-u6", "g9-math-u7", "g9-math-u8", "g9-math-u9", "g9-phys-u1", "g9-phys-u2", "g9-phys-u3", "g9-phys-u4", "g9-phys-u5", "g9-phys-u6", "g9-phys-u7", "g9-phys-u8", "g9-phys-u9", "g9-phys-u10"];
  for (var j = 0; j < files.length; j++) {
    document.write('<script src="' + base + "zunits/" + files[j] + '.js"><\/script>');
  }
})();
