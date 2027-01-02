/* Registers the service worker so the site keeps working offline in a browser.
   The "install as an app" card and its button were removed: the site is shipped as an Android app. */
(function () {
  'use strict';
  try {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).catch(function () {});
    }
  } catch (e) {}
})();
