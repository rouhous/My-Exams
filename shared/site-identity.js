/* One place for the teacher's name and the rights lines. A correction to the
   surname is this single edit: every credit bar, the «من نحن» card and the
   footer notice read from here. */
(function () {
  var ID = window.SITE_ID = {
    given: 'حسام لطفي',
    surname: 'الرواتبي',
    /* put a portrait at shared/houssem.jpg and set photo to that path */
    photo: '',
    get credit() { return 'إعداد الأستاذ حسام ' + this.surname + ' — جميع الحقوق محفوظة ٢٠٢٦ / ٢٠٢٧'; },
    get cardName() { return 'الأستاذ ' + this.given + ' ' + this.surname; },
    get rights() { return 'جميع الحقوق محفوظة — الأستاذ حسام ' + this.surname; }
  };
  function paint() {
    var i;
    var bars = document.querySelectorAll('.site-credit');
    for (i = 0; i < bars.length; i++) bars[i].textContent = ID.credit;
    var rights = document.querySelectorAll('.site-rights');
    for (i = 0; i < rights.length; i++) rights[i].textContent = ID.rights;
    var nm = document.getElementById('about-name');
    if (nm) nm.textContent = ID.cardName;
    var ph = document.getElementById('about-photo');
    if (ph && ID.photo) {
      ph.innerHTML = '<img src="' + ID.photo + '" alt="' + ID.cardName + '">';
    }
  }

  /* The header bar is rebuilt by the page shell, so the link to the official
     site is added here, after the shell has run, and re-added if it is wiped. */
  function addSiteLink() {
    var host = document.querySelector('.om-top') || document.querySelector('.concept-nav');
    if (!host || document.querySelector('.om-site-link')) return;
    var a = document.createElement('a');
    a.className = 'om-site-link';
    a.href = 'https://rouhous.com/';
    a.textContent = 'الموقع الرسمي';
    host.appendChild(a);
  }

  /* Social links in the footer: one place, every page that loads this file.
     WhatsApp is the Business number; Instagram/Facebook are @jahez4learning. */
  var SOCIALS = [
    ['https://wa.me/21629510305', 'واتساب'],
    ['https://whatsapp.com/channel/0029VbF0FcB9MF94alvGP32e', 'قناة واتساب'],
    ['https://instagram.com/jahez4learning', 'إنستغرام'],
    ['https://www.facebook.com/jahez4learning', 'فيسبوك'],
    ['https://www.youtube.com/@jahezleltaalim', 'يوتيوب']
  ];
  function addSocialLinks() {
    var host = document.querySelector('.om-footer') || document.querySelector('.concept-footer');
    if (!host || host.querySelector('.jz-socials')) return;
    var nav = document.createElement('nav');
    nav.className = 'jz-socials';
    nav.setAttribute('aria-label', 'روابط التواصل');
    nav.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:5px';
    SOCIALS.forEach(function (s) {
      var a = document.createElement('a');
      a.href = s[0];
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = s[1];
      a.style.cssText = 'display:inline-flex;align-items:center;padding:2px 9px;border:1px solid rgba(255,255,255,.4);border-radius:999px;color:#f2d484;font-size:11px;font-weight:700;text-decoration:none;line-height:1.7';
      nav.appendChild(a);
    });
    host.appendChild(nav);
  }
  function boot() { paint(); addSiteLink(); addSocialLinks(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { addSiteLink(); addSocialLinks(); });
  setTimeout(function () { addSiteLink(); addSocialLinks(); }, 900);
  setTimeout(function () { addSiteLink(); addSocialLinks(); }, 2500);
})();
