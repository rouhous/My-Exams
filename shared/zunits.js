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
  var files = ["g7-science-u1", "g7-science-u2", "g7-science-u3", "g7-science-u4", "g7-science-u5", "g7-science-u6", "g7-math-u1", "g7-math-u2", "g7-math-u3", "g7-math-u4", "g7-math-u5", "g7-math-u6"];
  for (var j = 0; j < files.length; j++) {
    document.write('<script src="' + base + "zunits/", "g12-physics-u1" + files[j] + '.js"><\/script>');
  }
})();
