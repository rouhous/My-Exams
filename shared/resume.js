/* Remember the last exam the student opened so the home page can offer "تابع من حيث توقفت". Cleared when that exam is finished. */
(() => {
  'use strict';
  const KEY = 'JZ_RESUME_V1';
  const href = location.pathname + location.search;
  const title = (document.title || '').replace(/\s*[·|-]\s*(Ministry|My Exams).*$/i, '').slice(0, 90);
  try { localStorage.setItem(KEY, JSON.stringify({href, title, ts: Date.now()})); } catch {}
  const RKEY = 'MY_EXAMS_LOCAL_RESULTS_V1';
  const syncApp = () => { try { if (window.AndroidApp && AndroidApp.sync) { AndroidApp.sync(KEY, localStorage.getItem(KEY) || ''); AndroidApp.sync(RKEY, localStorage.getItem(RKEY) || ''); } } catch {} };
  syncApp();
  const L = window.MyExamsLocalResults;
  if (L && L.log) {
    const orig = L.log;
    L.log = function (o) {
      const r = orig.apply(this, arguments);
      try { localStorage.removeItem(KEY); } catch {}
      syncApp();
      return r;
    };
  }
  /* Back links to the portal step back through real history (so the student returns to where they came from, in the browser and in the app). */
  const PORTAL = /(^|\/)(exams\.html|grade-skills\.html|grade12-skills\.html|index\.html)?$/;
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    let u; try { u = new URL(a.href, location.href); } catch { return; }
    if (u.origin !== location.origin || u.pathname === location.pathname) return;
    const looksBack = a.id === 'gradeLink' || /^\s*(←|‹|›)?\s*(العودة|اختبارات الصف|My Exams|الرئيسية)/.test(a.textContent || '');
    if (!looksBack || !PORTAL.test(u.pathname) || /preview|random|paper/.test(u.pathname)) return;
    if (history.length > 1) { e.preventDefault(); history.back(); }
  }, true);
})();
