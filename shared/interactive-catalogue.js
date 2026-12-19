/* فهرس الاختبارات التفاعلية الكاملة: الشاملة و النهائية و العشوائية.
   كان الطالب يلقاها مدفونة داخل الوحدات (و في تبويب «اختبارات شاملة» لقى اختبار
   تجريبي واحد برك). هذا الملف يجمعها في مكان واحد، و تبويب «اختبارات شاملة»
   في interactive.html هو اللي يعرضها.
   الروابط نفسها اللي كان يبنيها shared/grade-catalogue.js، ما تبدّلش منها شيء. */
(function () {
  'use strict';
  var TRACKED = { 11: true, 12: true };

  function items(grade, track) {
    grade = Number(grade);
    if (!(grade >= 5 && grade <= 12)) return [];
    var upper = !!TRACKED[grade];
    var t = upper ? (track === 'elective' ? 'elective' : 'core') : '';
    var base = './mixed-exams/index.html?grade=' + grade + (upper ? '&track=' + t : '');
    var dir = './grade' + grade + (upper ? '/' + t : '') + '/units/';
    var out = [];
    if (grade <= 9) {
      out.push({ t: 'اختبار شامل', d: 'مراجعة من عدة وحدات', href: base + '&mode=exam' });
      out.push({ t: 'الامتحان النهائي ٢', d: 'نموذج نهائي كامل بمحتوى جديد', href: base + '&mode=exam&final=2' });
      out.push({ t: 'الامتحان النهائي ٣', d: 'نموذج نهائي كامل بمحتوى جديد', href: base + '&mode=exam&final=3' });
      out.push({ t: 'اختبار شامل عشوائي', d: 'أسئلة تتغير عند كل بداية', href: base + '&mode=random' });
      return out;
    }
    var d2 = grade === 10 ? './grade10/units/' : dir;
    out.push({ t: 'اختبار شامل ١', d: 'مراجعة من عدة وحدات', href: d2 + 'comprehensive-1-preview.html?mode=full&open=1' });
    if (grade === 10 || (grade === 12 && t === 'elective')) {
      out.push({ t: 'اختبار شامل ٢', d: 'مراجعة من عدة وحدات', href: d2 + 'comprehensive-2-preview.html?mode=full&open=1' });
    }
    out.push({ t: 'الامتحان النهائي ٢', d: 'نموذج نهائي كامل بمحتوى جديد', href: d2 + 'final-2-preview.html?mode=full&open=1' });
    out.push({ t: 'الامتحان النهائي ٣', d: 'نموذج نهائي كامل بمحتوى جديد', href: d2 + 'final-3-preview.html?mode=full&open=1' });
    out.push({ t: 'اختبار شامل عشوائي', d: 'أسئلة تتغير عند كل بداية', href: d2 + 'random-comprehensive.html?mode=full&open=1' });
    return out;
  }

  /* المسار (core/elective) للصفوف ١١ و ١٢ من الورقة نفسها، و الصفوف الأخرى بلا مسار. */
  function trackFor(grade, subject) {
    grade = Number(grade);
    if (grade !== 11 && grade !== 12) return '';
    /* الصفان ١١ و ١٢ عندهم مادتين انجليزيتين: «اللغة الإنجليزية» (core)
       و «مهارات اللغة الإنجليزية» (elective). */
    if (/مهارات/.test(String(subject || ''))) return 'elective';
    return 'core';
  }

  window.InteractiveCatalogue = { items: items, trackFor: trackFor };
})();
