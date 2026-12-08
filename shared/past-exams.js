/* Past ministry exams (index only). Files open directly from home.moe.gov.om (Zawiyati); nothing is copied.
   pastHTML(hashParts) returns the page markup. The host page supplies nav(hash), fopen(file, mode) and toast(msg). Needs zaw.js. */
function pastHTML(h) {
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  var G = [5, 6, 7, 8, 9, 10, 11, 12], gr = +h[1] || 5, yr = h[2], sm = +h[3] || 0, sub = h[4] ? decodeURIComponent(h[4]) : '';
  var ar = {5: 'الخامس', 6: 'السادس', 7: 'السابع', 8: 'الثامن', 9: 'التاسع', 10: 'العاشر', 11: 'الحادي عشر', 12: 'الثاني عشر'};
  var gr_rows = ZAW.filter(function (r) { return r[0] === gr; });
  var subs = []; gr_rows.forEach(function (r) { if (subs.indexOf(r[3]) < 0) subs.push(r[3]); });
  subs.sort(function (a, b) { var ea = /إنجليزية/.test(a) ? 0 : 1, eb = /إنجليزية/.test(b) ? 0 : 1; return ea - eb || a.localeCompare(b, 'ar'); });
  if (subs.indexOf(sub) < 0) sub = subs[0];
  var ys = []; gr_rows.forEach(function (r) { if (ys.indexOf(r[1]) < 0) ys.push(r[1]); }); ys.sort().reverse();
  if (!yr || ys.indexOf(yr) < 0) yr = ys[0];
  var rows = gr_rows.filter(function (r) { return r[3] === sub && r[1] === yr; });
  var ss = []; rows.forEach(function (r) { if (ss.indexOf(r[2]) < 0) ss.push(r[2]); }); ss.sort();
  if (ss.indexOf(sm) < 0) sm = ss[0] || 1;
  function u(g, y, s, f) { return 'p/' + g + '/' + (y || '') + '/' + (s || '') + '/' + encodeURIComponent(f || ''); }
  var o = '<div class="src">اختبارات الوزارة السابقة من مكتبة زاويتي · تُفتح الملفات من موقع وزارة التعليم مباشرة، ولا ننسخ محتواها.</div>';
  o += '<h2 style="margin-top:6px">الصف</h2><div class="g4">' + G.map(function (g) { return '<div class="grade' + (g === gr ? ' gon' : '') + '" onclick="nav(\'' + u(g, '', '', '') + '\')">الصف<br>' + ar[g].replace(' ', '<br>') + '</div>'; }).join('') + '</div>';
  o += '<div class="sel"><label>المادة</label><select onchange="nav(\'p/' + gr + '/' + yr + '/' + sm + '/\'+encodeURIComponent(this.value))">' + subs.map(function (s) { return '<option value="' + esc(s) + '"' + (s === sub ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select></div>';
  o += '<div class="sel"><label>السنة</label><select onchange="nav(\'p/' + gr + '/\'+this.value+\'//' + encodeURIComponent(sub) + '\')">' + ys.map(function (y) { return '<option value="' + y + '"' + (y === yr ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></div>';
  o += '<div class="tabs">' + [1, 2].map(function (s) { var has = ss.indexOf(s) >= 0; return '<div class="' + (s === sm ? 'on' : '') + '" style="' + (has ? '' : 'opacity:.45') + '" onclick="' + (has ? 'nav(\'' + u(gr, yr, s, sub) + '\')' : 'toast(\'لا توجد ملفات منشورة لهذا الفصل\')') + '">' + (s === 1 ? 'الفصل الأول' : 'الفصل الثاني') + '</div>'; }).join('') + '</div>';
  var L = rows.filter(function (r) { return r[2] === sm; });
  o += '<h2>' + esc(sub) + ' · <span style="direction:ltr;unicode-bidi:isolate">' + yr + '</span></h2>';
  if (!L.length) o += '<div class="card"><small>لا توجد ملفات منشورة في زاويتي لهذا الاختيار.</small></div>';
  o += '<div class="cg2">';
  L.forEach(function (r) {
    var lis = r[7] === 'l';
    function btn(p, lab, pri) {
      if (!p) return '<span class="fb off">' + lab + ' · غير متوفر</span>';
      var aud = /\.mp3$/i.test(p);
      return '<span class="fg"><span class="fb' + (pri ? ' pri' : '') + '" onclick="fopen(\'' + p + '\',\'view\')">' + (aud ? '▶ ' : '👁 ') + lab + '</span><span class="fb dl" onclick="fopen(\'' + p + '\',\'save\')" title="تحميل">⬇</span></span>';
    }
    o += '<div class="row2"><div class="rt"><div class="ic">' + (lis ? '♪' : '▤') + '</div><div><b>' + esc(r[4] || (lis ? 'تسجيل الاستماع' : 'الامتحان')) + '</b><small>' + (lis ? 'تسجيل الاستماع · ' : '') + 'زاويتي · وزارة التعليم</small></div></div><div class="fr">' +
      (lis ? btn(r[5] || r[6], 'استماع', 1) : btn(r[5], 'الأسئلة', 1) + btn(r[6], 'الإجابة', 0)) + '</div></div>';
  });
  o += '</div>';
  return o;
}
function pastFileUrl(p) { return p.indexOf('P:') === 0 ? ZAW_BASE + 'ar/zawity/' + p.slice(2) : ZAW_BASE + 'files/zawity/' + p; }
