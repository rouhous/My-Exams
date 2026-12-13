/* Past ministry exams (index only). Files open directly from home.moe.gov.om (Zawiyati); nothing is copied.
   pastHTML(hashParts) returns the page markup. The host page supplies nav(hash), fopen(file, mode) and toast(msg). Needs zaw.js. */
/* أوارق وزارية صارت تفاعلية: اسم ملف زاويتي ← معرّف الورقة في shared/papers */
var PAST_INTERACTIVE = window.PAST_INTERACTIVE || {};
function pastHTML(h) {
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  var G = [5, 6, 7, 8, 9, 10, 11, 12], gr = +h[1] || 5, yr = h[2], sm = +h[3] || 0, sub = h[4] ? decodeURIComponent(h[4]) : '';
  var ar = {5: 'الخامس', 6: 'السادس', 7: 'السابع', 8: 'الثامن', 9: 'التاسع', 10: 'العاشر', 11: 'الحادي عشر', 12: 'الثاني عشر'};
  var gr_rows = ZAW.filter(function (r) { return r[0] === gr; });
  var subs = []; gr_rows.forEach(function (r) { if (subs.indexOf(r[3]) < 0) subs.push(r[3]); });
  subs.sort(function (a, b) { var ea = /إنجليزية/.test(a) ? 0 : 1, eb = /إنجليزية/.test(b) ? 0 : 1; return ea - eb || a.localeCompare(b, 'ar'); });
  if (subs.indexOf(sub) < 0 && !window.PAST_FIXED) sub = subs[0];
  var ys = []; gr_rows.forEach(function (r) { if (r[3] === sub && ys.indexOf(r[1]) < 0) ys.push(r[1]); }); ys.sort().reverse();
  if (!yr || ys.indexOf(yr) < 0) yr = ys[0];
  var rows = gr_rows.filter(function (r) { return r[3] === sub && r[1] === yr; });
  var ss = []; rows.forEach(function (r) { if (ss.indexOf(r[2]) < 0) ss.push(r[2]); }); ss.sort();
  if (ss.indexOf(sm) < 0) sm = ss[0] || 1;
  function u(g, y, s, f) { return 'p/' + g + '/' + (y || '') + '/' + (s || '') + '/' + encodeURIComponent(f || ''); }
  var o = '';
  if (!window.PAST_FIXED) {
  o += '<h2 style="margin-top:6px">الصف</h2><div class="g4">' + G.map(function (g) { return '<div class="grade' + (g === gr ? ' gon' : '') + '" onclick="nav(\'' + u(g, '', '', '') + '\')">الصف<br>' + ar[g].replace(' ', '<br>') + '</div>'; }).join('') + '</div>';
  o += '<div class="sel"><label>المادة</label><select onchange="nav(\'p/' + gr + '/' + yr + '/' + sm + '/\'+encodeURIComponent(this.value))">' + subs.map(function (s) { return '<option value="' + esc(s) + '"' + (s === sub ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select></div>';
  }
  if (ys.length) o += '<div class="sel"><label>السنة</label><select onchange="nav(\'p/' + gr + '/\'+this.value+\'//' + encodeURIComponent(sub) + '\')">' + ys.map(function (y) { return '<option value="' + y + '"' + (y === yr ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></div>';
  o += '<div class="tabs">' + [1, 2].map(function (s) { var has = ss.indexOf(s) >= 0; return '<div class="' + (s === sm ? 'on' : '') + '" style="' + (has ? '' : 'opacity:.45') + '" onclick="' + (has ? 'nav(\'' + u(gr, yr, s, sub) + '\')' : 'toast(\'لا توجد ملفات منشورة لهذا الفصل\')') + '">' + (s === 1 ? 'الفصل الأول' : 'الفصل الثاني') + '</div>'; }).join('') + '</div>';
  var L = rows.filter(function (r) { return r[2] === sm; });
  o += '<h2>' + esc(sub) + (yr ? ' · <span style="direction:ltr;unicode-bidi:isolate">' + yr + '</span>' : '') + '</h2>';
  if (!L.length) o += '<div class="card"><small>لا توجد ملفات منشورة في زاويتي لهذا الاختيار.</small></div>';
  var seg = (typeof ZSEG !== 'undefined') ? ZSEG : {};
  var KN = { f: 'الدور الأول', s: 'الدور الثاني', r: 'دور الإعادة' }, PN = { m: 'الفترة الصباحية', e: 'الفترة المسائية' };
  var REGS = ['ظفار', 'الظاهرة', 'البريمي'];
  var lis = L.filter(function (r) { return r[7] === 'l'; }), used = {};
  function lmatch(lr, d) {
    var t = lr[4] || '';
    if (d.y) return false;
    if (d.k === 'r') { if (!/إعادة/.test(t)) return false; }
    else if (t.indexOf(KN[d.k]) < 0) return false;
    if (/الصباحية/.test(t) && d.p !== 'm') return false;
    if (/المسائية/.test(t) && d.p !== 'e') return false;
    var hasR = REGS.filter(function (x) { return t.indexOf(x) >= 0; });
    if (d.r ? hasR.indexOf(d.r) < 0 : hasR.length) return false;
    return true;
  }
  function btn(p, lab, pri, pg, pe, ti) {
    if (!p) return '<span class="fb off">' + lab + ' · غير متوفر</span>';
    var aud = /\.mp3$/i.test(p);
    return '<span class="fg"><span class="fb' + (pri ? ' pri' : '') + '" onclick="fopen(\'' + p + '\',\'view\'' + (pg ? ',' + pg + ',' + (pe || 0) + ',\'' + String(ti || '').replace(/'/g, '') + '\'' : '') + ')">' + (aud ? '▶ ' : '👁 ') + lab + '</span><span class="fb dl" onclick="fopen(\'' + p + '\',\'save\')" title="تحميل">⬇</span></span>';
  }
  var PERIODS = ['الصباحية', 'المسائية', 'الدور الثاني', 'الدور الأول'];
  function inter(f, ctx) {
    var v = PAST_INTERACTIVE[f];
    if (!v) return '';
    var arr = typeof v === 'string' ? [{ id: v, label: '' }] : v;
    if (!arr.length) return '';
    ctx = ctx || '';
    var out = '';
    arr.forEach(function (x) {
      if (x.label && ctx && ctx.indexOf(x.label) < 0 && PERIODS.some(function (o) { return ctx.indexOf(o) >= 0; })) return;
      var lab = (arr.length > 1 && x.label) ? 'حل تفاعلي · ' + x.label : 'حل تفاعلي';
      out += '<a class="fb pri" style="text-decoration:none" href="./paper.html?paper=' + encodeURIComponent(x.id) + '">✎ ' + lab + '</a>';
    });
    return out;
  }
  function card(icon, title, sub2, btns) {
    return '<div class="row2"><div class="rt"><div class="ic">' + icon + '</div><div><b>' + esc(title) + '</b><small>' + sub2 + '</small></div></div><div class="fr">' + btns + '</div></div>';
  }
  var cards = '';
  L.forEach(function (r) {
    if (r[7] === 'l') return;
    var S = seg[r[5]];
    if (!S) {
      cards += card('▤', r[4] || 'الامتحان', 'زاويتي · وزارة التعليم', btn(r[5], 'الأسئلة', 1) + btn(r[6], 'الإجابة', 0) + inter(r[5], r[4]));
      return;
    }
    S.forEach(function (d) {
      var t = KN[d.k] + (d.p ? ' · ' + PN[d.p] : '') + (d.r ? ' · ' + d.r : '') + (d.y ? ' · ' + d.y : '');
      var b = '';
      lis.forEach(function (lr, i) { if (lmatch(lr, d)) { used[i] = 1; b += btn(lr[5] || lr[6], /\.mp3$/i.test(lr[5] || '') ? 'استماع' : 'نص الاستماع', 1); } });
      var qend = d.qe || (d.g ? d.g - 1 : d.e);
      b += btn(r[5], 'الأسئلة', b ? 0 : 1, d.s, qend, t + ' · الأسئلة');
      if (d.g) b += btn(r[5], 'التصحيح', 0, d.g, d.ge || d.e, t + ' · التصحيح');
      else if (r[6]) b += d.gs ? btn(r[6], 'التصحيح', 0, d.gs, d.ge, t + ' · التصحيح') : btn(r[6], 'التصحيح', 0);
      else b += '<span class="fb off">التصحيح · غير متوفر</span>';
      cards += card('▤', t, 'ص ' + d.s + '–' + qend + ' · زاويتي · وزارة التعليم', b + inter(r[5], t));
    });
  });
  var cnt = {}, seen = {};
  lis.forEach(function (lr, i) { if (!used[i]) cnt[lr[4] || ''] = (cnt[lr[4] || ''] || 0) + 1; });
  lis.forEach(function (lr, i) {
    if (used[i]) return;
    var k0 = lr[4] || '', nm = k0 || 'تسجيل الاستماع';
    if (cnt[k0] > 1) { seen[k0] = (seen[k0] || 0) + 1; nm += ' · تسجيل ' + seen[k0]; }
    cards += card('♪', nm, 'تسجيل الاستماع · زاويتي · وزارة التعليم', btn(lr[5] || lr[6], 'استماع', 1));
  });
  o += '<div class="cg2">' + cards + '</div>';
  return o;
}
function pastFileUrl(p) { return p.indexOf('P:') === 0 ? ZAW_BASE + 'ar/zawity/' + p.slice(2) : ZAW_BASE + 'files/zawity/' + p; }
