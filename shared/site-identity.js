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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint);
  else paint();
})();
