/* Grade 5 / Term 1 card preview. Presentation-only: reads the existing ZUNITS data and links. */
(function(){
 'use strict';
 function esc(LP,s){return LP.esc(s==null?'':s);}
 var SLUG={'اللغة العربية':'arabic','التربية الإسلامية':'islamic','الدراسات الاجتماعية':'social','الرياضيات':'maths','العلوم':'science','اللغة الإنجليزية':'english'};
 var ASSETS={"g5-arabic-m1-l1.webp":1,"g5-arabic-m1-l2.webp":1,"g5-arabic-m1-l3.webp":1,"g5-arabic-m2-l1.webp":1,"g5-arabic-m2-l2.webp":1,"g5-arabic-m2-l3.webp":1,"g5-arabic-m3-l1.webp":1,"g5-arabic-m3-l2.webp":1,"g5-arabic-m3-l3.webp":1,"g5-arabic-m4-l1.webp":1,"g5-arabic-m4-l2.webp":1,"g5-arabic-m4-l3.webp":1,"g5-arabic-m4-l4.webp":1,"g5-arabic-m4-l5.webp":1,"g5-arabic-m4-l6.webp":1,"g5-arabic-m4-l7.webp":1,"g5-arabic-m4-l8.webp":1,"g5-arabic-m4-l9.webp":1,"g5-english-u1-l1.webp":1,"g5-english-u1-l2.webp":1,"g5-english-u1-l3.webp":1,"g5-english-u1-l4.webp":1,"g5-english-u1-l5.webp":1,"g5-english-u1-l6.webp":1,"g5-english-u1-l7.webp":1,"g5-english-u1-l8.webp":1,"g5-english-u2-l1.webp":1,"g5-english-u2-l2.webp":1,"g5-english-u2-l3.webp":1,"g5-english-u2-l4.webp":1,"g5-english-u2-l5.webp":1,"g5-english-u2-l6.webp":1,"g5-english-u2-l7.webp":1,"g5-english-u2-l8.webp":1,"g5-english-u3-l1.webp":1,"g5-english-u3-l2.webp":1,"g5-english-u3-l3.webp":1,"g5-english-u3-l4.webp":1,"g5-english-u3-l5.webp":1,"g5-english-u3-l6.webp":1,"g5-english-u3-l7.webp":1,"g5-english-u3-l8.webp":1,"g5-english-u4-l1.webp":1,"g5-english-u4-l2.webp":1,"g5-english-u4-l3.webp":1,"g5-english-u4-l4.webp":1,"g5-english-u4-l5.webp":1,"g5-english-u4-l6.webp":1,"g5-english-u4-l7.webp":1,"g5-english-u4-l8.webp":1,"g5-islamic-u1-l1.webp":1,"g5-islamic-u1-l2.webp":1,"g5-islamic-u1-l3.webp":1,"g5-islamic-u1-l4.webp":1,"g5-islamic-u1-l5.webp":1,"g5-islamic-u1-l6.webp":1,"g5-islamic-u1-l7.webp":1,"g5-islamic-u2-l1.webp":1,"g5-islamic-u2-l2.webp":1,"g5-islamic-u2-l3.webp":1,"g5-islamic-u2-l4.webp":1,"g5-islamic-u2-l5.webp":1,"g5-islamic-u2-l6.webp":1,"g5-islamic-u2-l7.webp":1,"g5-islamic-u3-l1.webp":1,"g5-islamic-u3-l2.webp":1,"g5-islamic-u3-l3.webp":1,"g5-islamic-u3-l4.webp":1,"g5-islamic-u3-l5.webp":1,"g5-islamic-u3-l6.webp":1,"g5-islamic-u3-l7.webp":1,"g5-islamic-u4-l1.webp":1,"g5-islamic-u4-l2.webp":1,"g5-islamic-u4-l3.webp":1,"g5-islamic-u4-l4.webp":1,"g5-islamic-u4-l5.webp":1,"g5-islamic-u4-l6.webp":1,"g5-maths-u1-l1.webp":1,"g5-maths-u1-l2.webp":1,"g5-maths-u1-l3.webp":1,"g5-maths-u10-l1.webp":1,"g5-maths-u10-l2.webp":1,"g5-maths-u10-l3.webp":1,"g5-maths-u11-l1.webp":1,"g5-maths-u11-l2.webp":1,"g5-maths-u12-l1.webp":1,"g5-maths-u12-l2.webp":1,"g5-maths-u13-l1.webp":1,"g5-maths-u13-l2.webp":1,"g5-maths-u13-l3.webp":1,"g5-maths-u14-l1.webp":1,"g5-maths-u2-l1.webp":1,"g5-maths-u2-l2.webp":1,"g5-maths-u3-l1.webp":1,"g5-maths-u3-l2.webp":1,"g5-maths-u3-l3.webp":1,"g5-maths-u4-l1.webp":1,"g5-maths-u4-l2.webp":1,"g5-maths-u4-l3.webp":1,"g5-maths-u4-l4.webp":1,"g5-maths-u5-l1.webp":1,"g5-maths-u5-l2.webp":1,"g5-maths-u5-l3.webp":1,"g5-maths-u6-l1.webp":1,"g5-maths-u6-l2.webp":1,"g5-maths-u7-l1.webp":1,"g5-maths-u8-l1.webp":1,"g5-maths-u8-l2.webp":1,"g5-maths-u9-l1.webp":1,"g5-maths-u9-l2.webp":1,"g5-science-t2-u4-l1.webp":1,"g5-science-t2-u4-l2.webp":1,"g5-science-t2-u4-l5.webp":1,"g5-science-t2-u5-l1.webp":1,"g5-science-t2-u5-l4.webp":1,"g5-science-t2-u6-l1.webp":1,"g5-science-t2-u6-l3.webp":1,"g5-science-t2-u6-l5.webp":1,"g5-science-u1-l1-seeds.webp":1,"g5-science-u1-l2-germination.webp":1,"g5-science-u1-l3-germination-test.webp":1,"g5-science-u1-l4-plant-needs.webp":1,"g5-science-u1-l5-plant-light.webp":1,"g5-science-u1-l6-recap.webp":1,"g5-science-u2-l1-flowers.webp":1,"g5-science-u2-l2-dispersal-animals.webp":1,"g5-science-u2-l3-dispersal-wind.webp":1,"g5-science-u2-l4-flower-parts.webp":1,"g5-science-u2-l5-pollination.webp":1,"g5-science-u2-l6-pollination-investigation.webp":1,"g5-science-u2-l7-life-cycle.webp":1,"g5-science-u2-l8-recap.webp":1,"g5-science-u3-l1-particles.webp":1,"g5-science-u3-l10-recap.webp":1,"g5-science-u3-l2-evaporation-uses.webp":1,"g5-science-u3-l3-evaporation-investigation.webp":1,"g5-science-u3-l4-solution.webp":1,"g5-science-u3-l5-condensation.webp":1,"g5-science-u3-l6-water-cycle.webp":1,"g5-science-u3-l7-boiling.webp":1,"g5-science-u3-l8-melting.webp":1,"g5-science-u3-l9-thermometers.webp":1,"g5-social-u1-l1.webp":1,"g5-social-u1-l2.webp":1,"g5-social-u1-l3.webp":1,"g5-social-u2-l1.webp":1,"g5-social-u2-l2.webp":1,"g5-social-u2-l3.webp":1,"g5-social-u3-l1.webp":1,"g5-social-u3-l2.webp":1};
 function raster(src){
  if(!src||! /\.(?:webp|png|jpe?g)(?:[?#].*)?$/i.test(String(src)))return '';
  var value=String(src).trim();
  var production='https://rouhous.github.io/My-Exams/';
  if(value.indexOf(production)===0)value='./'+value.slice(production.length);
  else if(value.indexOf('/My-Exams/')===0)value='./'+value.slice('/My-Exams/'.length);
  else if(value.indexOf('shared/ill/')===0)value='./'+value;
  return value;
 }
 function lessonsFor(unit){
  if(unit&&unit.sum&&unit.sum.length)return unit.sum.map(function(s,i){return {title:s.t||'',page:s.p||0,index:i,raw:s};});
  return (unit&&unit.lessons||[]).map(function(l,i){return {title:l[0]||'',page:l[1]||0,index:i,raw:null};});
 }
 function lessonImage(subject,unit,lesson){
  var raw=lesson.raw&&raster(lesson.raw.im);if(raw)return raw;
  var slug=SLUG[subject];if(!slug)return '';
  var unitCode=subject==='اللغة العربية'?'m'+unit.u:'u'+unit.u;
  var candidate='g5-'+slug+'-'+unitCode+'-l'+(lesson.index+1)+'.webp';
  if(ASSETS[candidate])return './shared/ill/'+candidate;
  /* Science illustrations carry descriptive suffixes in the existing asset filenames. */
  if(subject==='العلوم'){
   var prefix='g5-science-u'+unit.u+'-l'+(lesson.index+1)+'-';
   for(var name in ASSETS)if(name.indexOf(prefix)===0)return './shared/ill/'+name;
  }
  return '';
 }
 function img(src,className){
  if(!src)return '';
  return '<img class="'+className+'" src="'+src.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'" alt="" aria-hidden="true" loading="lazy" decoding="async">';
 }
 function hrefSubject(subject){return './subject.html?grade=5&subject='+encodeURIComponent(subject)+'&term=1';}
 function hrefUnit(subject,unit){return './unit.html?grade=5&subject='+encodeURIComponent(subject)+'&unit='+encodeURIComponent(unit.u)+'&term=1';}
 function hrefLesson(subject,unit,index){return './lesson.html?grade=5&subject='+encodeURIComponent(subject)+'&unit='+encodeURIComponent(unit.u)+'&l='+index+'&term=1';}
 function render(ctx){
  var LP=ctx.LP,grade=ctx.grade,gradeName=ctx.gradeName,Z=window.ZUNITS&&window.ZUNITS[grade]||{};
  var subjects=LP.subjectsOf(grade),termSubjects=subjects.filter(function(s){return Z[s]&&Z[s].units&&Z[s].units.length;});
  /* Grade-wide totals must include both terms and all subjects, not only the visible Term 1 cards. */
  var termOne=LP.termTotals(grade,'1'),termTwo=LP.termTotals(grade,'2');
  var totalSubjects=LP.subjectCount(grade),totalUnits=termOne.units+termTwo.units,totalLessons=termOne.lessons+termTwo.lessons;
  var o='<div class="concept-grade-shell"><aside class="concept-grade-rail"><a class="concept-back" href="./index.html">← العودة إلى الرئيسية</a><div class="concept-rail-title">مسار التعلّم</div><ol><li class="active"><b>01</b><span>الصف</span></li><li class="active"><b>02</b><span>الفصل</span></li><li class="active"><b>03</b><span>المادة</span></li><li class="active"><b>04</b><span>الوحدة</span></li><li class="active"><b>05</b><span>الدرس</span></li></ol></aside>';
  o+='<section class="concept-grade-content"><div class="concept-grade-heading"><div><span class="concept-kicker">مسارك الدراسي</span><h1>'+esc(LP,gradeName)+'</h1><p>'+esc(LP,LP.termName('1'))+'</p></div><span class="concept-grade-seal">05</span></div>';
  o+='<div class="concept-preview-summary"><span class="concept-preview-summary-label">إجمالي الصف — الفصلان معًا</span><div class="concept-preview-counts"><span>'+LP.ar(totalSubjects)+' مواد</span><span>'+LP.ar(totalUnits)+' '+LP.units(totalUnits)+'</span><span>'+LP.ar(totalLessons)+' '+LP.lessons(totalLessons)+'</span></div></div>';
  o+='<div class="concept-preview-summary"><span class="concept-preview-summary-label">إجمالي الفصل الأول — المعروض أدناه</span><div class="concept-preview-counts"><span>'+LP.ar(termOne.subjects)+' مواد</span><span>'+LP.ar(termOne.units)+' '+LP.units(termOne.units)+'</span><span>'+LP.ar(termOne.lessons)+' '+LP.lessons(termOne.lessons)+'</span></div></div>';
  o+='<nav class="concept-term-switch" aria-label="اختيار الفصل"><span class="is-current" aria-current="page"><span>الفصل الأول<small>استعراض المواد والوحدات والدروس</small></span><b>✓</b></span><a href="./term.html?grade=5&amp;term=2"><span>الفصل الثاني<small>'+LP.ar(termTwo.subjects)+' مواد · '+LP.ar(termTwo.units)+' '+LP.units(termTwo.units)+' · '+LP.ar(termTwo.lessons)+' '+LP.lessons(termTwo.lessons)+'</small></span><b aria-hidden="true">←</b></a></nav>';
  o+='<div class="concept-term-heading"><div><span class="concept-kicker">'+esc(LP,LP.termName('1'))+'</span><h2>المواد</h2></div><span>'+LP.ar(termSubjects.length)+' مواد</span></div>';
  o+='<div class="concept-subject-grid">';
  termSubjects.forEach(function(subject,si){
   var units=LP.unitsOf(grade,subject,'1'),firstImage='';
   for(var x=0;x<units.length&&!firstImage;x++){var ls=lessonsFor(units[x]);for(var y=0;y<ls.length&&!firstImage;y++)firstImage=lessonImage(subject,units[x],ls[y]);}
   var subjectLessons=0;units.forEach(function(u){subjectLessons+=lessonsFor(u).length;});
   o+='<article class="concept-subject-card" id="subject-'+si+'"><header class="concept-subject-head">'+img(firstImage,'concept-subject-image')+'<div class="concept-subject-title"><a href="'+hrefSubject(subject)+'">'+esc(LP,subject)+'</a><small>'+LP.ar(units.length)+' '+LP.units(units.length)+' · '+LP.ar(subjectLessons)+' '+LP.lessons(subjectLessons)+'</small></div><a class="concept-subject-open" href="'+hrefSubject(subject)+'" aria-label="'+esc(LP,subject)+'">↗</a></header>';
   if(!units.length){o+='<div class="concept-empty">لم تُنشر وحدات هذه المادة بعد</div>';}
   else{
    o+='<div class="concept-unit-list">';
    units.forEach(function(unit,ui){
     var lessons=lessonsFor(unit),unitImg='';for(var k=0;k<lessons.length&&!unitImg;k++)unitImg=lessonImage(subject,unit,lessons[k]);
     o+='<section class="concept-unit-card"><a class="concept-unit-head" href="'+hrefUnit(subject,unit)+'">'+img(unitImg,'concept-unit-image')+'<span class="concept-unit-name">'+esc(LP,LP.ui(unit.t||''))+'</span><span class="concept-unit-meta">'+LP.ar(lessons.length)+' '+LP.lessons(lessons.length)+' <i>↗</i></span></a>';
     if(lessons.length){
      o+='<div class="concept-lesson-grid">';
      lessons.forEach(function(lesson){
       var source=lessonImage(subject,unit,lesson);
       o+='<a class="concept-lesson-card" href="'+hrefLesson(subject,unit,lesson.index)+'">'+img(source,'concept-lesson-image')+'<span class="concept-lesson-copy"><strong>'+esc(LP,LP.ui(lesson.title))+'</strong>'+(lesson.page?'<small>ص '+LP.ar(lesson.page)+'</small>':'')+'</span></a>';
      });
      o+='</div>';
     }
     o+='</section>';
    });
    o+='</div>';
   }
   o+='</article>';
  });
  o+='</div></section></div>';
  document.getElementById('app').innerHTML=o;
  var saved='modern';try{var stored=localStorage.getItem('JZ_VISUAL_THEME_V1');if(stored==='energetic'||stored==='modern')saved=stored;}catch(e){}
  function applyTheme(theme,save){
   document.body.setAttribute('data-jz-theme',theme);
   var b=document.getElementById('jz-theme-toggle'),energetic=theme==='energetic';
   b.setAttribute('aria-pressed',energetic?'true':'false');
   b.setAttribute('aria-label',energetic?'التبديل إلى النمط الأكاديمي':'التبديل إلى النمط الحيوي');
   b.querySelector('.jz-theme-label').textContent=energetic?'النمط الأكاديمي':'النمط الحيوي';
   b.querySelector('.jz-theme-icon').textContent=energetic?'◈':'✦';
   var meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=energetic?'#4934b8':'#0f4c55';
   if(save){try{localStorage.setItem('JZ_VISUAL_THEME_V1',theme);}catch(e){}}
  }
  applyTheme(saved,false);
  document.getElementById('jz-theme-toggle').addEventListener('click',function(){applyTheme(document.body.getAttribute('data-jz-theme')==='energetic'?'modern':'energetic',true);});
 }
 function imageFor(subject,unit,index){
  var rows=lessonsFor(unit),lesson=rows[index];
  return lesson?lessonImage(subject,unit,lesson):'';
 }
 function firstImage(subject,unit){
  var rows=lessonsFor(unit);
  for(var i=0;i<rows.length;i++){var src=lessonImage(subject,unit,rows[i]);if(src)return src;}
  return '';
 }
 window.JahezGradePreview={render:render,imageFor:imageFor,firstImage:firstImage};
})();