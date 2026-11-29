/* Home page: show the student's finished-exam grades kept on this device (works offline). */
(() => {
  'use strict';
  const mount = document.getElementById('my-grades');
  if (!mount || !window.MyExamsLocalResults) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const gname = r => r.grade ? 'الصف ' + r.grade + (r.track === 'core' ? ' Core' : r.track === 'elective' ? ' Elective' : '') : (r.grades === 'grades5-6' ? 'الصفان 5-6' : r.grades === 'grades7-8' ? 'الصفان 7-8' : '');
  function render() {
    const rows = window.MyExamsLocalResults.read();
    if (!rows.length) { mount.hidden = true; return; }
    mount.hidden = false;
    const best = {};
    rows.forEach(r => { const k = r.href + '|' + r.skill + '|' + r.model; (best[k] = best[k] || []).push(r); });
    const list = rows.slice(0, 12).map(r => {
      const pct = r.possible ? Math.round(100 * r.earned / r.possible) : 0;
      const d = new Date(r.ts);
      const when = d.toLocaleDateString('ar-OM-u-nu-latn', {day: 'numeric', month: 'short'}) + ' ' + d.toLocaleTimeString('ar-OM-u-nu-latn', {hour: '2-digit', minute: '2-digit'});
      const kind = r.skill ? 'مهارة: ' + esc(r.skill) : 'اختبار كامل';
      return '<li class="mg-row"><a href="' + esc(r.href) + '"><b>' + esc(r.title || 'اختبار') + '</b></a>' +
        '<span class="mg-meta">' + esc(gname(r)) + ' · ' + kind + ' · ' + esc(when) + '</span>' +
        '<span class="mg-score" dir="ltr">' + r.earned + ' / ' + r.possible + ' <small>(' + pct + '%)</small></span>' +
        (r.writingPending ? '<span class="mg-note">الكتابة تُقيَّم من المعلم ولا تدخل في هذه الدرجة</span>' : '') + '</li>';
    }).join('');
    mount.innerHTML = '<h2>درجاتي</h2><ul class="mg-list">' + list + '</ul><p><button type="button" id="mg-clear">مسح الدرجات من هذا الجهاز</button></p>';
    document.getElementById('mg-clear').onclick = () => { if (confirm('مسح كل الدرجات المحفوظة على هذا الجهاز؟')) { window.MyExamsLocalResults.clear(); render(); } };
  }
  render();
  window.addEventListener('pageshow', render);
  window.addEventListener('storage', render);
})();
