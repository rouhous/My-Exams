/* Internal visit counter: one row per page view, sent after the page is idle.
   No cookies, no third-party request, and it never blocks or slows the page:
   every failure is swallowed, and the request is fire-and-forget. */
(function () {
  try {
    var C = window.MX_VISITS;
    if (!C || !C.enabled || !C.key) return;
    var LS = 'mx-vid';
    var vid;
    try { vid = localStorage.getItem(LS); } catch (e) {}
    if (!vid) {
      vid = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
        : String(Date.now()) + '-' + Math.random().toString(36).slice(2);
      try { localStorage.setItem(LS, vid); } catch (e) {}
    }
    /* Never count the dashboard itself, nor the throwaway probe paths. */
    var pp = location.pathname;
    if (/\/analytics\.html$/.test(pp) || /\/(selftest|probe-js)$/.test(pp)) return;
    var q = new URLSearchParams(location.search);
    function tab() {
      var b = document.body ? document.body.getAttribute('data-tab') : '';
      if (b) return b;
      var h = (location.hash || '').replace(/^#/, '').split('/');
      if (/^t[12]$/.test(h[0])) {
        var sec = h[1] || '';
        if (sec === 'train') return 't' + h[0].slice(1) + '-train';
        if (sec === 'rev') return 't' + h[0].slice(1) + '-rev';
        if (sec === 'papers') return 't' + h[0].slice(1) + '-papers';
        return h[0];
      }
      var p = location.pathname;
      if (/paper\.html$/.test(p)) return 'paper';
      if (/past-exams\.html$/.test(p)) return 'past';
      if (/papers\.html$/.test(p)) return 'papers';
      if (/revision\//.test(p)) return 'revision';
      if (/lesson\.html$/.test(p)) return 'lesson';
      if (/unit\.html$/.test(p)) return 'unit';
      if (/subject\.html$/.test(p)) return 'subject';
      if (/term\.html$/.test(p)) return 'term';
      if (/grade\.html$/.test(p)) return 'grade';
      if (/ztest\.html$/.test(p)) return 'ztest';
      if (/train\.html$/.test(p)) return 'train';
      return p.replace(/^.*\//, '').replace(/\.html$/, '') || 'home';
    }
    var row = {
      path: location.pathname + location.search,
      grade: Number(q.get('grade')) || (document.body && Number(document.body.getAttribute('data-grade'))) || null,
      subject: q.get('subject') || (document.body && document.body.getAttribute('data-subject')) || null,
      tab: tab(),
      device: vid
    };
    var body = JSON.stringify(row);
    var headers = { 'Content-Type': 'application/json', apikey: C.key, Authorization: 'Bearer ' + C.key, Prefer: 'return=minimal' };
    var url = C.url.replace(/\/$/, '') + '/rest/v1/' + C.table;
    function send() {
      /* fetch with keepalive, not sendBeacon: the request needs the apikey and
         content-type headers, and a beacon cannot carry headers. */
      try { fetch(url, { method: 'POST', headers: headers, body: body, keepalive: true }).catch(function () {}); } catch (e) {}
    }
    if ('requestIdleCallback' in window) requestIdleCallback(send, { timeout: 3000 });
    else setTimeout(send, 1200);
  } catch (e) {}
})();
