/* Visitor counter: counts each device once per day and once ever, skips the site owner's device.
   Owner exclusion: open any page with ?owner=1 once on the owner's device; it sets a
   permanent localStorage flag so this device is never counted. No cookies, no personal
   data: anonymous JSON counter requests to a free counting API (abacus.jasoncameron.dev). */
(function () {
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('owner') === '1') {
      localStorage.setItem('me-owner', '1');
      q.delete('owner');
      var clean = location.pathname + (q.toString() ? '?' + q.toString() : '') + location.hash;
      history.replaceState(null, '', clean);
    }
    if (localStorage.getItem('me-owner')) return;
    function dayKey(d) {
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      return '' + d.getFullYear() + m + day;
    }
    var today = dayKey(new Date());
    var base = 'https://abacus.jasoncameron.dev/hit/myexams2026/';
    function hit(key) {
      return fetch(base + key, { cache: 'no-store' }).then(function (r) { return r.ok; }).catch(function () { return false; });
    }
    if (!localStorage.getItem('me-dev-ever')) {
      hit('devices').then(function (ok) {
        if (ok) { try { localStorage.setItem('me-dev-ever', today); } catch (e) {} }
      });
    }
    if (localStorage.getItem('me-counted') !== today) {
      Promise.all([hit('entries'), hit('day-' + today)]).then(function (rs) {
        if (rs[0] && rs[1]) { try { localStorage.setItem('me-counted', today); } catch (e) {} }
      });
    }
  } catch (e) {}
})();
