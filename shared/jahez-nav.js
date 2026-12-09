/* جاهز للاختبار: bottom navigation for portal pages, brand icon, "تابع من حيث توقفت" card. */
(() => {
  'use strict';
  const cs = document.currentScript;
  const root = cs ? new URL('../', cs.src).href : './';
  const here = location.pathname.replace(/^.*\//, '') || 'index.html';
  const icon = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    train: '<path d="M4 20h4l10-10-4-4L4 16zM14 6l4 4"/>',
    past: '<path d="M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8"/>',
    star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.2 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>'
  };
  const items = [
    ['index.html', 'الرئيسية', 'home', ''], ['results.html', 'نتائجي', 'star', '']
  ];
  function activeIdx() {
    if (here === 'results.html') return 1;
    return 0;
  }
  if (document.body.classList.contains('om-shell')) {
    const brand = document.querySelector('.om-brand');
    if (brand && !brand.querySelector('img')) {
      const img = document.createElement('img'); img.src = root + 'shared/icons/jahez-icon-256.png'; img.alt = '';
      const svg = brand.querySelector('svg'); if (svg) svg.replaceWith(img); else brand.prepend(img);
      brand.childNodes.forEach(n => { if (n.nodeType === 3 && /My Exams/.test(n.textContent)) n.textContent = ' جاهز للاختبار'; });
    }
    const nav = document.createElement('nav'); nav.className = 'jz-bn'; nav.setAttribute('aria-label', 'التنقل');
    const a = activeIdx();
    nav.innerHTML = items.map((it, i) => '<a href="' + root + it[0] + '"' + (i === a ? ' class="on"' : '') + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icon[it[2]] + '</svg>' + it[1] + '</a>').join('');
    document.body.appendChild(nav); document.body.classList.add('jz-has-bn');
    if (!document.querySelector('.jz-consent-link')) {
      const cl = document.createElement('a'); cl.className = 'jz-consent-link'; cl.href = '#'; cl.textContent = 'الإعدادات';
      cl.style.cssText = 'position:fixed;bottom:64px;inset-inline-end:10px;z-index:60;background:#0b6348;color:#fff;border-radius:14px;padding:6px 12px;font:700 12px system-ui,sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.18)';
      cl.addEventListener('click', e => { e.preventDefault(); if (window.MexConsent) { window.MexConsent.open(); return; } setTimeout(() => { if (window.MexConsent) window.MexConsent.open(); }, 500); });
      if (!window.MexConsent && !document.getElementById('mex-consent-script')) {
        const cs = document.createElement('script'); cs.id = 'mex-consent-script'; cs.src = root + 'shared/consent.js'; (document.head || document.documentElement).appendChild(cs);
      }
      document.body.appendChild(cl);
    }
    const ptop = document.querySelector('.om-top');
    if (ptop && !ptop.querySelector('.jz-priv')) { const pl = document.createElement('a'); pl.className = 'jz-priv'; pl.href = 'https://rouhous.github.io/privacy.html'; pl.textContent = 'الخصوصية';
      pl.style.cssText = 'margin-inline-start:8px;background:rgba(255,255,255,.16);color:#fff;border-radius:16px;padding:5px 12px;font-size:13px;text-decoration:none;white-space:nowrap'; ptop.appendChild(pl); }
    const bk = document.body.getAttribute('data-back'), top = document.querySelector('.om-top');
    if (bk && top) {
      const b = document.createElement('a'); b.href = root + bk; b.textContent = '‹ رجوع';
      b.style.cssText = 'margin-inline-start:auto;background:rgba(255,255,255,.16);color:#fff;border-radius:16px;padding:5px 12px;font-size:13px;text-decoration:none;white-space:nowrap';
      b.addEventListener('click', e => { if (history.length > 1) { e.preventDefault(); history.back(); } });
      top.appendChild(b);
    }
  }
  window.jzToast = m => { const t = document.createElement('div'); t.className = 'jz-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 1800); };
  const mount = document.getElementById('jz-continue');
  if (mount) {
    try {
      const r = JSON.parse(localStorage.getItem('JZ_RESUME_V1') || 'null');
      if (r && r.href && Date.now() - r.ts < 30 * 864e5) {
        const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
        mount.innerHTML = '<a class="jz-continue" href="' + esc(r.href) + '"><b>تابع من حيث توقفت</b><small>' + esc(r.title || 'اختبار') + '</small></a>';
        mount.hidden = false;
      }
    } catch {}
  }
})();
