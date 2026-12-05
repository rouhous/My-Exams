/* Visitor counter: counts each device once per day, skips the site owner's device.
   Owner exclusion: open any page with ?owner=1 once on the owner's device; it sets a
   permanent localStorage flag so this device is never counted. No cookies, no personal
   data: a single hidden image request to a free counting badge service. */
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
    var today = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem('me-counted') === today) return;
    var img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = img.onerror = function () {
      try { localStorage.setItem('me-counted', today); } catch (e) {}
    };
    img.src = 'https://visitor-badge.laobi.icu/badge?page_id=myexams.rouhous2026';
    img.style.display = 'none';
    img.alt = '';
    (document.body || document.documentElement).appendChild(img);
  } catch (e) {}
})();
