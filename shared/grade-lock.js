/* Grade-locked view. A student who arrives from "رحلتي مع الإنجليزية" (Journey session), or through a link with ?only=N,
   sees only their own grade. The plain My Exams URL keeps showing every grade. */
(() => {
  'use strict';
  const KEY = 'MY_EXAMS_GRADE_LOCK';
  let lock = 0;
  try {
    const q = new URLSearchParams(location.search).get('only');
    if (q && /^(5|6|7|8|9|10|11|12)$/.test(q)) sessionStorage.setItem(KEY, q);
    const stored = Number(sessionStorage.getItem(KEY));
    if (stored >= 5 && stored <= 12) lock = stored;
    if (!lock) {
      const s = JSON.parse(sessionStorage.getItem('MY_EXAMS_JOURNEY_V1') || 'null');
      const g = s && /^[a-f0-9]{64}\.\d{13}\.[a-f0-9]{64}$/.test(s.token || '') ? Number(s.grade) : 0;
      if (g >= 5 && g <= 12) lock = g;
    }
  } catch { return; }
  if (!lock) return;
  const base = new URL('..', document.currentScript ? document.currentScript.src : location.href).href;
  const gradePage = lock === 12 ? base + 'grade12-skills.html' : base + 'grade-skills.html?grade=' + lock;
  const path = location.pathname;
  const p = new URLSearchParams(location.search);
  const here = f => path.endsWith(f);
  const pageGrade = (/\/grade(9|10|11|12)\//.exec(path) || [])[1];
  const inPair = /\/grades5-6\//.test(path) ? [5, 6] : /\/grades7-8\//.test(path) ? [7, 8] : null;
  const goHome = () => location.replace(base + 'index.html');
  if (pageGrade && Number(pageGrade) !== lock) return goHome();
  if (inPair) {
    if (inPair.indexOf(lock) < 0) return goHome();
    if (p.get('grade') !== String(lock)) { p.set('grade', String(lock)); return location.replace(location.pathname + '?' + p.toString() + location.hash); }
  }
  if (here('/My-Exams/grade-skills.html')) {
    const g = Number(p.get('grade'));
    if (lock === 12 || g !== lock) return location.replace(gradePage);
  }
  if (here('/My-Exams/grade12-skills.html') && lock !== 12) return location.replace(gradePage);
  function apply() {
    document.querySelectorAll('a[href]').forEach(a => {
      const h = a.getAttribute('href');
      const m = /grade-skills\.html\?grade=(\d+)/.exec(h);
      const isG12 = /grade12-skills\.html/.test(h) && !/[?&]track=/.test(h);
      if ((m && Number(m[1]) !== lock && !/track=/.test(h)) || (isG12 && lock !== 12)) {
        const card = a.closest('.om-card, article, li') || a;
        card.hidden = true; card.style.display = 'none';
      } else if (/(^|\/)exams\.html$/.test(h.split('?')[0])) {
        a.setAttribute('href', gradePage);
      }
    });
    const hero = document.querySelector('.om-hero p');
    if (hero && !hero.dataset.locked) { hero.dataset.locked = '1'; hero.textContent = 'Grade ' + lock + ' English Portal'; }
    const h2 = document.querySelector('#grades h2'); if (h2) h2.textContent = 'اختباراتي';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
