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
    /* الشريطان الثابتان فوق شريط التنقل (سطر الحقوق وسطر الموافقة): نقيس ارتفاع كل واحد
       في متغيّر، فيبقى المحتوى فوقهما دائمًا. وعلى الشاشات الضيقة (≤430px) نجمعهما في
       شريط واحد بدل شريطين يأكلان ثلث الشاشة. */
    const MERGE_MAX = 430;
    /* قرار الجمع من عرض الشاشة وحده. قبل، كان القرار يقرأ «هل شريط الحقوق ظاهر؟»
       والسكربت نفسه هو اللي يخفيه، فكان يقلب حالته بلا توقف: شكلان يتبادلان
       كل بضع مئات من الأجزاء من الثانية = خفقان. الحالة الآن محفوظة في متغيّر. */
    let rightsText = '';
    let mergedNow = false;
    let footBusy = false;
    const applyMerge = want => {
      const foot = document.querySelector('.mexc-foot');
      const rights = document.querySelector('.om-footer');
      if (!foot || !rights || want === mergedNow) return;
      if (want) {
        if (!rightsText) {
          const sp = rights.querySelector('.site-rights');
          rightsText = (sp ? sp.textContent : rights.textContent).trim();
        }
        let tag = foot.querySelector('.jz-foot-rights');
        if (!tag) {
          tag = document.createElement('span');
          tag.className = 'jz-foot-rights';
          tag.textContent = rightsText;
          tag.style.cssText = 'display:block;margin:0 0 5px;font-weight:700';
          foot.insertBefore(tag, foot.firstChild);
        }
        rights.style.setProperty('display', 'none', 'important');
      } else {
        const tag = foot.querySelector('.jz-foot-rights');
        if (tag) tag.remove();
        rights.style.removeProperty('display');
      }
      mergedNow = want;
    };
    const setFootH = () => {
      if (footBusy) return;
      footBusy = true;
      try {
        const root = document.documentElement;
        applyMerge(window.innerWidth <= MERGE_MAX);
        const foot = document.querySelector('.mexc-foot');
        const rights = document.querySelector('.om-footer');
        const hf = foot ? Math.round(foot.getBoundingClientRect().height || 0) : 0;
        if (hf) root.style.setProperty('--mex-foot-h', hf + 'px');
        const hr = (rights && getComputedStyle(rights).display !== 'none') ? Math.round(rights.getBoundingClientRect().height || 0) : 0;
        root.style.setProperty('--mex-rights-h', hr + 'px');
      } finally { footBusy = false; }
    };
    setFootH();
    [200, 600, 1200, 2000, 3200].forEach(t => setTimeout(setFootH, t));
    window.addEventListener('load', setFootH);
    window.addEventListener('resize', setFootH);
    window.addEventListener('orientationchange', setFootH);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(setFootH).catch(function(){}); }
    if (window.ResizeObserver) { try {
      const ro = new ResizeObserver(() => setFootH());
      const watch = () => {
        const foot = document.querySelector('.mexc-foot'), rights = document.querySelector('.om-footer');
        if (foot) { try { ro.observe(foot); } catch (e) {} }
        if (rights) { try { ro.observe(rights); } catch (e) {} }
        return !!(foot && rights);
      };
      if (!watch()) { let n = 0; const iv = setInterval(() => { if (watch() || ++n > 20) clearInterval(iv); }, 250); }
    } catch (e) {} }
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
    /* الصفحة الأب المنطقية: اختيار النوع (تدريب/مراجعة/اختبار) للصف والمادة نفسيهما.
       تُستنتج من رابط الصفحة، وإلا من الورقة المحمّلة نفسها (paper.html). */
    const parentUrl = () => {
      try {
        const q = new URLSearchParams(location.search);
        let g = q.get('grade'), s = q.get('subject'), t = q.get('term');
        const pid = q.get('paper');
        if ((!g || !s) && pid && window.PAPERS && window.PAPERS[pid]) {
          const pp = window.PAPERS[pid];
          g = pp.grade; s = pp.subject; t = t || pp.term;
        }
        if (g && s) {
          const url = root + 'subject.html?grade=' + encodeURIComponent(g) + '&subject=' + encodeURIComponent(s) + (t ? '&term=' + encodeURIComponent(t) : '');
          /* إذا كنا في صفحة اختيار النوع نفسها، الأب هو صفحة الصف */
          const u2 = new URL(url);
          if (u2.pathname === location.pathname && String(u2.searchParams.get('grade')) === String(g) && u2.searchParams.get('subject') === s) {
            return root + 'grade.html?grade=' + encodeURIComponent(g);
          }
          return url;
        }
      } catch (_) {}
      return null;
    };
    /* الشريط العلوي قد يعيد بناء نفسه بعد التحميل، فنضيف زر الرجوع ونعيد إضافته لو اختفى. */
    const addBack = () => {
      const bk = document.body.getAttribute('data-back'), top = document.querySelector('.om-top');
      if (!bk || !top || top.querySelector('.jz-back')) return;
      const b = document.createElement('a'); b.className = 'jz-back'; b.href = parentUrl() || root + bk; b.textContent = '‹ رجوع';
      b.style.cssText = 'margin-inline-start:auto;background:rgba(255,255,255,.16);color:#fff;border-radius:16px;padding:5px 12px;font-size:13px;text-decoration:none;white-space:nowrap';
      b.addEventListener('click', e => {
        /* رجوع = الصفحة الأب المنطقية دائمًا (اختيار النوع للصف/المادة نفسيهما).
           لا نستعمل تاريخ المتصفح، ولا نخرج من الموقع، ولا نرجع للرئيسية. */
        const par = parentUrl() || (bk && !/^index\.html$/.test(bk) ? root + bk : null);
        /* لو كان الأب المحسوب هو الصفحة نفسها (صفحة الاختبارات مثلًا) نرجع للرئيسية،
           بدل إعادة تحميل الصفحة نفسها فيبدو الزر ميتًا. */
        const curName = String(here || '').replace(/\.html$/, '');
        const fallback = (curName === 'exams') ? root + 'index.html' : root + 'exams.html';
        const target = par || fallback;
        e.preventDefault();
        if (target !== location.href) location.href = target;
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
