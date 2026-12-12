/* Install as an app: registers the service worker (needed for installability) and wires a real
   install button. The button stays hidden unless the browser offers a prompt, so it never sits
   there doing nothing; on iPhone, where there is no prompt, the Safari steps are shown instead. */
(function () {
  'use strict';
  try {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).catch(function () {});
    }
  } catch (e) {}
  var btn = document.getElementById('mx-install');
  var done = document.getElementById('mx-installed');
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (done) done.hidden = !standalone;
  if (!btn) return;
  var prompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); prompt = e; btn.hidden = false;
  });
  btn.addEventListener('click', function () {
    if (!prompt) return;
    btn.hidden = true;
    prompt.prompt();
    prompt.userChoice.then(function () { prompt = null; }).catch(function () {});
  });
  if (isIOS && !standalone) {
    var ios = document.getElementById('mx-ios-steps');
    if (ios) ios.classList.add('mx-now');
  }
  window.addEventListener('appinstalled', function () { btn.hidden = true; if (done) done.hidden = false; });
})();
