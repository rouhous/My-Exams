/* جاهز للاختبارات: bottom navigation for portal pages, brand icon, "تابع من حيث توقفت" card. */
(() => {
  'use strict';
  const cs = document.currentScript;
  const root = cs ? new URL('../', cs.src).href : './';
  const here = location.pathname.replace(/^.*\//, '') || 'index.html';
  const icon = {
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    train: '<path d="M4 20h4l10-10-4-4L4 16zM14 6l4 4"/>',
    past: '<path d="M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h8"/>',
    star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.2 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M4.5 12H2.1M21.9 12h-2.4M6.7 6.7L5 5M19 19l-1.7-1.7M6.7 17.3L5 19M19 5l-1.7 1.7"/>'
  };
  const items = [
    ['index.html', 'الرئيسية', 'home', ''], ['results.html', 'نتائجي', 'star', ''],
    ['#settings', 'الإعدادات', 'gear', '']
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
      brand.childNodes.forEach(n => { if (n.nodeType === 3 && /My Exams/.test(n.textContent)) n.textContent = ' جاهز للاختبارات'; });
    }
    const nav = document.createElement('nav'); nav.className = 'jz-bn'; nav.setAttribute('aria-label', 'التنقل');
    const a = activeIdx();
    nav.innerHTML = items.map((it, i) => '<a href="' + (it[0] === '#settings' ? '#' : root + it[0]) + '"' + (i === a ? ' class="on"' : '') + (it[0] === '#settings' ? ' data-jz-settings="1"' : '') + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icon[it[2]] + '</svg>' + it[1] + '</a>').join('');
    document.body.appendChild(nav); document.body.classList.add('jz-has-bn');
    /* ارتفاع شريط التنقل الفعلي إلى المتغيّر --bn-h، فترتفع عنه الشريطان الثابتان
       على أي جهاز (خط كبير، حافة آمنة، تكبير المتصفح) بدل رقم ثابت يخطئ. */
    let _bnMax = 0;
    const setBnH = () => {
      const h = Math.round(nav.getBoundingClientRect().height || nav.offsetHeight || 0);
      /* نأخذ أكبر ارتفاع نشوفوه: أول قياس قد يجي قبل ما تترتّب الأيقونات والخط */
      if (h > _bnMax) { _bnMax = h; document.documentElement.style.setProperty('--bn-h', h + 'px'); }
    };
    setBnH(); requestAnimationFrame(setBnH); window.addEventListener('resize', () => { _bnMax = 0; setBnH(); });
    window.addEventListener('load', setBnH); setTimeout(setBnH, 400); setTimeout(setBnH, 1200);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(setBnH).catch(function(){}); }
    if (window.ResizeObserver) { try { new ResizeObserver(setBnH).observe(nav); } catch (e) {} }
    const st = nav.querySelector('[data-jz-settings]');
    if (st) st.addEventListener('click', e => {
      e.preventDefault();
      if (window.MexConsent) { (window.MexConsent.openSettings||window.MexConsent.open)(); return; }
      setTimeout(() => { if (window.MexConsent) (window.MexConsent.openSettings||window.MexConsent.open)(); }, 500);
    });
    if (!window.MexConsent && !document.getElementById('mex-consent-script')) {
      const cs = document.createElement('script'); cs.id = 'mex-consent-script'; cs.src = root + 'shared/consent.js?v=a255f6e6'; (document.head || document.documentElement).appendChild(cs);
    }
    const ptop = document.querySelector('.om-top');
    if (ptop && !ptop.querySelector('.jz-priv')) { const pl = document.createElement('a'); pl.className = 'jz-priv'; pl.href = root + 'privacy.html'; pl.textContent = 'الخصوصية';
      pl.style.cssText = 'margin-inline-start:8px;background:rgba(255,255,255,.16);color:#fff;border-radius:16px;padding:5px 12px;font-size:13px;text-decoration:none;white-space:nowrap'; ptop.appendChild(pl); }
    /* الشريط العلوي قد يعيد بناء نفسه بعد التحميل، فنضيف زر الرجوع ونعيد إضافته لو اختفى. */
    const addBack = () => {
      const bk = document.body.getAttribute('data-back'), top = document.querySelector('.om-top');
      if (!bk || !top || top.querySelector('.jz-back')) return;
      const b = document.createElement('a'); b.className = 'jz-back'; b.href = root + bk; b.textContent = '‹ رجوع';
      b.style.cssText = 'margin-inline-start:auto;background:rgba(255,255,255,.16);color:#fff;border-radius:16px;padding:5px 12px;font-size:13px;text-decoration:none;white-space:nowrap';
      b.addEventListener('click', e => {
        /* نرجّع للصفحة اللي جاء منها المستخدم بالضبط (المهارة/الوحدة)، ماشي لصفحة عشوائية في التاريخ */
        try {
          const ref = document.referrer ? new URL(document.referrer) : null;
          if (ref && ref.origin === location.origin && (ref.pathname + ref.search) !== (location.pathname + location.search)) {
            e.preventDefault(); location.href = ref.href; return;
          }
        } catch (_) {}
        if (history.length > 1) { e.preventDefault(); history.back(); }
      });
      top.appendChild(b);
    };
    addBack();
    window.addEventListener('load', addBack);
    setTimeout(addBack, 900);
    setTimeout(addBack, 2500);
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
