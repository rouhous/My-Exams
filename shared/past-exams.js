/* Past ministry exams (index only). Files open directly from home.moe.gov.om (Zawiyati); nothing is copied.
   pastHTML(hashParts) returns the page markup. The host page supplies nav(hash), fopen(file, mode) and toast(msg). Needs zaw.js.
   Every published paper is listed under its own year and round: the ministry PDFs from zaw.js (split by zseg.js
   when one file holds several papers) plus the interactive papers that exist in papers-list.js. */
/* أوارق وزارية صارت تفاعلية: اسم ملف زاويتي ← معرّف الورقة في shared/papers */
var PAST_INTERACTIVE = window.PAST_INTERACTIVE || {};
function pastHTML(h) {
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  var G = [5, 6, 7, 8, 9, 10, 11, 12], gr = +h[1] || 5, sm = +h[3] || 0, sub = h[4] ? decodeURIComponent(h[4]) : '';
  var ar = {5: 'الخامس', 6: 'السادس', 7: 'السابع', 8: 'الثامن', 9: 'التاسع', 10: 'العاشر', 11: 'الحادي عشر', 12: 'الثاني عشر'};
  var gr_rows = ZAW.filter(function (r) { return r[0] === gr; });
  var subs = []; gr_rows.forEach(function (r) { if (subs.indexOf(r[3]) < 0) subs.push(r[3]); });
  subs.sort(function (a, b) { var ea = /إنجليزية/.test(a) ? 0 : 1, eb = /إنجليزية/.test(b) ? 0 : 1; return ea - eb || a.localeCompare(b, 'ar'); });
  if (subs.indexOf(sub) < 0 && !window.PAST_FIXED) sub = subs[0];
  if (subs.indexOf(sub) < 0) sub = subs[0] || '';
  var subRows = gr_rows.filter(function (r) { return r[3] === sub; });
  var ss = []; subRows.forEach(function (r) { if (ss.indexOf(r[2]) < 0) ss.push(r[2]); }); ss.sort();
  if (ss.indexOf(sm) < 0) sm = ss[0] || 1;
  function u(g, y, s, f) { return 'p/' + g + '/' + (y || '') + '/' + (s || '') + '/' + encodeURIComponent(f || ''); }

  var seg = (typeof ZSEG !== 'undefined') ? ZSEG : {};
  var KN = { f: 'الدور الأول', s: 'الدور الثاني', r: 'دور الإعادة' }, PN = { m: 'الفترة الصباحية', e: 'الفترة المسائية' };
  var RL = { 1: 'الدور الأول', 2: 'الدور الثاني', 3: 'دور الإعادة' };
  var REGS = ['ظفار', 'الظاهرة', 'البريمي'];

  function btn(p, lab, pri, pg, pe, ti) {
    if (!p) return '<span class="fb off">' + lab + ' · غير متوفر</span>';
    var aud = /\.mp3$/i.test(p);
    return '<span class="fg"><span class="fb' + (pri ? ' pri' : '') + '" onclick="fopen(\'' + p + '\',\'view\'' + (pg ? ',' + pg + ',' + (pe || 0) + ',\'' + String(ti || '').replace(/'/g, '') + '\'' : '') + ')">' + (aud ? '▶ ' : '👁 ') + lab + '</span><span class="fb dl" onclick="fopen(\'' + p + '\',\'save\')" title="تحميل">⬇</span></span>';
  }
  function card(icon, title, sub2, btns) {
    return '<div class="row2"><div class="rt"><div class="ic">' + icon + '</div><div><b>' + esc(title) + '</b><small>' + sub2 + '</small></div></div><div class="fr">' + btns + '</div></div>';
  }
  function interBtn(x) {
    return '<a class="fb pri" style="text-decoration:none" href="./paper.html?paper=' + encodeURIComponent(x.id) + '">✎ حل تفاعلي</a>';
  }
  /* مفتاح الورقة: السنة + الدور + الفترة. بهذا تتوحّد نسخة زاويتي والاختبار التفاعلي
     للورقة نفسها في بطاقة واحدة، ولا تظهر الورقة مرتين. */
  function keyOf(y, rd, per) { return String(y) + '|' + (rd || 0) + '|' + (per || ''); }
  /* الدور والفترة من عنوان زاويتي حين لا توجد مقاطع صفحات */
  function labOf(t) {
    t = String(t || '');
    var r = 0, p = '';
    if (/الإعادة/.test(t)) r = 3;
    else if (/الأول/.test(t) && !/الثاني/.test(t)) r = 1;
    else if (/الثاني/.test(t)) r = 2;
    if (/الصباحية/.test(t)) p = 'm'; else if (/المسائية/.test(t)) p = 'e';
    return { r: r, p: p };
  }
  /* معرّف الورقة التفاعلية يحمل السنة والفصل والدور: g12-english-elective-2526-s1-r2 */
  function idMeta(id) {
    var m = /(\d{2})(\d{2})-s(\d)(?:-r(\d+))?([a-z]*)$/.exec(String(id || ''));
    if (!m) return null;
    var x = m[5] || '';
    return { year: '20' + m[1] + '-20' + m[2], term: +m[3], round: m[4] ? +m[4] : 0, per: /m/.test(x) ? 'm' : (/e/.test(x) ? 'e' : '') };
  }

  /* ---------- الاختبارات التفاعلية المنشورة لهذه المادة وهذا الفصل ---------- */
  var PL = (window.PAPERS_LIST && window.PAPERS_LIST[gr] && window.PAPERS_LIST[gr][sub] && window.PAPERS_LIST[gr][sub][sm]) || [];
  var inter = [];
  PL.forEach(function (p) {
    if (!p || !p.i || p.ty !== 'moe' || p.lg) return;
    var m = idMeta(p.i);
    if (!m || m.term !== sm) return;
    m.id = p.i; m.title = p.t || '';
    inter.push(m);
  });

  /* ---------- بطاقات أوراق زاويتي (مقسّمة حسب المقاطع) ---------- */
  var cards = [], listenCards = [];
  subRows.filter(function (r) { return r[2] === sm; }).forEach(function (r) {
    if (r[7] === 'l') return;
    var S = seg[r[5]];
    var lisRow = S ? subRows.filter(function (x) { return x[2] === sm && x[1] === r[1] && x[7] === 'l'; }) : [];
    var usedRow = {}, seenRow = {};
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
    if (!S) {
      var lb = labOf(r[4]);
      cards.push({ y: r[1], key: keyOf(r[1], lb.r, lb.p), title: r[4] || 'الامتحان', sub2: 'الملف الرسمي · زاويتي · وزارة التعليم',
        btns: btn(r[5], 'الأسئلة', 1) + (r[6] ? btn(r[6], 'الإجابة', 0) : '') });
      return;
    }
    S.forEach(function (d) {
      var y = d.y || r[1], rd = (d.k === 'f' ? 1 : d.k === 's' ? 2 : 3), per = d.p || '';
      var t = KN[d.k] + (per ? ' · ' + PN[per] : '') + (d.r ? ' · ' + d.r : '');
      var b = '';
      lisRow.forEach(function (lr, i) { if (lmatch(lr, d)) { usedRow[i] = 1; b += btn(lr[5] || lr[6], /\.mp3$/i.test(lr[5] || '') ? 'استماع' : 'نص الاستماع', 1); } });
      var qend = d.qe || (d.g ? d.g - 1 : d.e);
      b += btn(r[5], 'الأسئلة', b ? 0 : 1, d.s, qend, t + ' · الأسئلة');
      if (d.g) b += btn(r[5], 'التصحيح', 0, d.g, d.ge || d.e, t + ' · التصحيح');
      else if (r[6]) b += d.gs ? btn(r[6], 'التصحيح', 0, d.gs, d.ge, t + ' · التصحيح') : btn(r[6], 'التصحيح', 0);
      else b += '<span class="fb off">التصحيح · غير متوفر</span>';
      cards.push({ y: y, key: keyOf(y, rd, per), title: t, sub2: 'ص ' + d.s + '–' + qend + ' · زاويتي · وزارة التعليم', btns: b });
    });
    lisRow.forEach(function (lr, i) {
      if (usedRow[i]) return;
      var k0 = lr[4] || '', nm = k0 || 'تسجيل الاستماع';
      var same = lisRow.filter(function (o) { return (o[4] || '') === k0; }).length;
      if (same > 1) { seenRow[k0] = (seenRow[k0] || 0) + 1; nm += ' · تسجيل ' + seenRow[k0]; }
      listenCards.push({ y: r[1], title: nm, sub2: 'تسجيل الاستماع · زاويتي · وزارة التعليم', btns: btn(lr[5] || lr[6], 'استماع', 1) });
    });
  });

  /* ---------- وصل الاختبار التفاعلي ببطاقة ورقته ---------- */
  var byKey = {};
  cards.forEach(function (c) { (byKey[c.key] = byKey[c.key] || []).push(c); });
  var usedInter = {};
  inter.forEach(function (x) {
    var list = byKey[keyOf(x.year, x.round, x.per)];
    if (!list) return;
    for (var i = 0; i < list.length; i++) {
      if (!list[i].inter) { list[i].inter = x; list[i].btns += interBtn(x); usedInter[x.id] = 1; return; }
    }
  });
  /* لا تخمين: ورقة تفاعلية بلا دور واضح في معرّفها تبقى بطاقة مستقلة بعنوانها هي،
     ولا تُلصق ببطاقة دور آخر. */
  /* ما بقي بلا بطاقة زاويتي: بطاقة تفاعلية مستقلة تحت سنتها ودورها */
  inter.forEach(function (x) {
    if (usedInter[x.id]) return;
    var t = x.round ? (RL[x.round] || ('دور ' + x.round)) + (x.per ? ' · ' + PN[x.per] : '') : (x.title || 'اختبار وزاري');
    cards.push({ y: x.year, title: t, sub2: 'اختبار تفاعلي · وزارة التربية والتعليم', btns: interBtn(x) });
  });

  /* ---------- العرض: كل سنة بقسمها، الأحدث أولًا ---------- */
  var years = [];
  cards.forEach(function (c) { if (years.indexOf(c.y) < 0) years.push(c.y); });
  listenCards.forEach(function (c) { if (years.indexOf(c.y) < 0) years.push(c.y); });
  years.sort().reverse();

  var o = '';
  if (!window.PAST_FIXED) {
    o += '<h2 style="margin-top:6px">الصف</h2><div class="g4">' + G.map(function (g) { return '<div class="grade' + (g === gr ? ' gon' : '') + '" onclick="nav(\'' + u(g, '', '', '') + '\')">الصف<br>' + ar[g].replace(' ', '<br>') + '</div>'; }).join('') + '</div>';
    o += '<div class="sel"><label>المادة</label><select onchange="nav(\'p/' + gr + '///\'+encodeURIComponent(this.value))">' + subs.map(function (s) { return '<option value="' + esc(s) + '"' + (s === sub ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select></div>';
  }
  o += '<div class="tabs">' + [1, 2].map(function (s) { var has = ss.indexOf(s) >= 0; return '<div class="' + (s === sm ? 'on' : '') + '" style="' + (has ? '' : 'opacity:.45') + '" onclick="' + (has ? 'nav(\'' + u(gr, '', s, sub) + '\')' : 'toast(\'لا توجد ملفات منشورة لهذا الفصل\')') + '">' + (s === 1 ? 'الفصل الأول' : 'الفصل الثاني') + '</div>'; }).join('') + '</div>';
  o += '<p class="lp-note" style="margin:4px 4px 0;font-size:12.5px;opacity:.8">كل أوراق هذه المادة المنشورة، سنة بسنة: اختبارات وزارية سابقة من زاويتي و الاختبارات التفاعلية.</p>';

  if (!years.length) o += '<div class="card"><small>لا توجد ملفات منشورة في زاويتي لهذا الاختيار.</small></div>';
  years.forEach(function (y) {
    var cs = cards.filter(function (c) { return c.y === y; });
    var ls = listenCards.filter(function (c) { return c.y === y; });
    o += '<h2 style="margin:20px 4px 8px;font-size:17px">' + esc(String(y).replace('-', '/')) + '</h2>';
    o += '<div class="cg2">' + cs.map(function (c) { return card('▤', c.title, c.sub2, c.btns); }).join('') + ls.map(function (c) { return card('♪', c.title, c.sub2, c.btns); }).join('') + '</div>';
  });
  return o;
}
function pastFileUrl(p) { return p.indexOf('P:') === 0 ? ZAW_BASE + 'ar/zawity/' + p.slice(2) : ZAW_BASE + 'files/zawity/' + p; }
