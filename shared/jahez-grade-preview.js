/* Grade 5 / Term 1 card preview. Presentation-only: reads the existing ZUNITS data and links. */
(function(){
 'use strict';
 function esc(LP,s){return LP.esc(s==null?'':s);}
 var SLUG={'اللغة العربية':'arabic','التربية الإسلامية':'islamic','الدراسات الاجتماعية':'social','الرياضيات':'maths','العلوم':'science','اللغة الإنجليزية':'english'};
 var ASSETS={"g5-arabic-m1-l1.webp":1,"g5-arabic-m1-l2.webp":1,"g5-arabic-m1-l3.webp":1,"g5-arabic-m2-l1.webp":1,"g5-arabic-m2-l2.webp":1,"g5-arabic-m2-l3.webp":1,"g5-arabic-m3-l1.webp":1,"g5-arabic-m3-l2.webp":1,"g5-arabic-m3-l3.webp":1,"g5-arabic-m4-l1.webp":1,"g5-arabic-m4-l2.webp":1,"g5-arabic-m4-l3.webp":1,"g5-arabic-m4-l4.webp":1,"g5-arabic-m4-l5.webp":1,"g5-arabic-m4-l6.webp":1,"g5-arabic-m4-l7.webp":1,"g5-arabic-m4-l8.webp":1,"g5-arabic-m4-l9.webp":1,"g5-english-u1-l1.webp":1,"g5-english-u1-l2.webp":1,"g5-english-u1-l3.webp":1,"g5-english-u1-l4.webp":1,"g5-english-u1-l5.webp":1,"g5-english-u1-l6.webp":1,"g5-english-u1-l7.webp":1,"g5-english-u1-l8.webp":1,"g5-english-u2-l1.webp":1,"g5-english-u2-l2.webp":1,"g5-english-u2-l3.webp":1,"g5-english-u2-l4.webp":1,"g5-english-u2-l5.webp":1,"g5-english-u2-l6.webp":1,"g5-english-u2-l7.webp":1,"g5-english-u2-l8.webp":1,"g5-english-u3-l1.webp":1,"g5-english-u3-l2.webp":1,"g5-english-u3-l3.webp":1,"g5-english-u3-l4.webp":1,"g5-english-u3-l5.webp":1,"g5-english-u3-l6.webp":1,"g5-english-u3-l7.webp":1,"g5-english-u3-l8.webp":1,"g5-english-u4-l1.webp":1,"g5-english-u4-l2.webp":1,"g5-english-u4-l3.webp":1,"g5-english-u4-l4.webp":1,"g5-english-u4-l5.webp":1,"g5-english-u4-l6.webp":1,"g5-english-u4-l7.webp":1,"g5-english-u4-l8.webp":1,"g5-islamic-u1-l1.webp":1,"g5-islamic-u1-l2.webp":1,"g5-islamic-u1-l3.webp":1,"g5-islamic-u1-l4.webp":1,"g5-islamic-u1-l5.webp":1,"g5-islamic-u1-l6.webp":1,"g5-islamic-u1-l7.webp":1,"g5-islamic-u2-l1.webp":1,"g5-islamic-u2-l2.webp":1,"g5-islamic-u2-l3.webp":1,"g5-islamic-u2-l4.webp":1,"g5-islamic-u2-l5.webp":1,"g5-islamic-u2-l6.webp":1,"g5-islamic-u2-l7.webp":1,"g5-islamic-u3-l1.webp":1,"g5-islamic-u3-l2.webp":1,"g5-islamic-u3-l3.webp":1,"g5-islamic-u3-l4.webp":1,"g5-islamic-u3-l5.webp":1,"g5-islamic-u3-l6.webp":1,"g5-islamic-u3-l7.webp":1,"g5-islamic-u4-l1.webp":1,"g5-islamic-u4-l2.webp":1,"g5-islamic-u4-l3.webp":1,"g5-islamic-u4-l4.webp":1,"g5-islamic-u4-l5.webp":1,"g5-islamic-u4-l6.webp":1,"g5-maths-u1-l1.webp":1,"g5-maths-u1-l2.webp":1,"g5-maths-u1-l3.webp":1,"g5-maths-u10-l1.webp":1,"g5-maths-u10-l2.webp":1,"g5-maths-u10-l3.webp":1,"g5-maths-u11-l1.webp":1,"g5-maths-u11-l2.webp":1,"g5-maths-u12-l1.webp":1,"g5-maths-u12-l2.webp":1,"g5-maths-u13-l1.webp":1,"g5-maths-u13-l2.webp":1,"g5-maths-u13-l3.webp":1,"g5-maths-u14-l1.webp":1,"g5-maths-u2-l1.webp":1,"g5-maths-u2-l2.webp":1,"g5-maths-u3-l1.webp":1,"g5-maths-u3-l2.webp":1,"g5-maths-u3-l3.webp":1,"g5-maths-u4-l1.webp":1,"g5-maths-u4-l2.webp":1,"g5-maths-u4-l3.webp":1,"g5-maths-u4-l4.webp":1,"g5-maths-u5-l1.webp":1,"g5-maths-u5-l2.webp":1,"g5-maths-u5-l3.webp":1,"g5-maths-u6-l1.webp":1,"g5-maths-u6-l2.webp":1,"g5-maths-u7-l1.webp":1,"g5-maths-u8-l1.webp":1,"g5-maths-u8-l2.webp":1,"g5-maths-u9-l1.webp":1,"g5-maths-u9-l2.webp":1,"g5-science-t2-u4-l1.webp":1,"g5-science-t2-u4-l2.webp":1,"g5-science-t2-u4-l5.webp":1,"g5-science-t2-u5-l1.webp":1,"g5-science-t2-u5-l4.webp":1,"g5-science-t2-u6-l1.webp":1,"g5-science-t2-u6-l3.webp":1,"g5-science-t2-u6-l5.webp":1,"g5-science-u1-l1-seeds.webp":1,"g5-science-u1-l2-germination.webp":1,"g5-science-u1-l3-germination-test.webp":1,"g5-science-u1-l4-plant-needs.webp":1,"g5-science-u1-l5-plant-light.webp":1,"g5-science-u1-l6-recap.webp":1,"g5-science-u2-l1-flowers.webp":1,"g5-science-u2-l2-dispersal-animals.webp":1,"g5-science-u2-l3-dispersal-wind.webp":1,"g5-science-u2-l4-flower-parts.webp":1,"g5-science-u2-l5-pollination.webp":1,"g5-science-u2-l6-pollination-investigation.webp":1,"g5-science-u2-l7-life-cycle.webp":1,"g5-science-u2-l8-recap.webp":1,"g5-science-u3-l1-particles.webp":1,"g5-science-u3-l10-recap.webp":1,"g5-science-u3-l2-evaporation-uses.webp":1,"g5-science-u3-l3-evaporation-investigation.webp":1,"g5-science-u3-l4-solution.webp":1,"g5-science-u3-l5-condensation.webp":1,"g5-science-u3-l6-water-cycle.webp":1,"g5-science-u3-l7-boiling.webp":1,"g5-science-u3-l8-melting.webp":1,"g5-science-u3-l9-thermometers.webp":1,"g5-social-u1-l1.webp":1,"g5-social-u1-l2.webp":1,"g5-social-u1-l3.webp":1,"g5-social-u2-l1.webp":1,"g5-social-u2-l2.webp":1,"g5-social-u2-l3.webp":1,"g5-social-u3-l1.webp":1,"g5-social-u3-l2.webp":1};
 function raster(src){
  if(!src||! /\.(?:webp|png|jpe?g)(?:[?#].*)?$/i.test(String(src)))return '';
  var value=String(src).trim();
  var production='https://myexams.rouhous.com/';
  if(value.indexOf(production)===0)value='./'+value.slice(production.length);
  else if(value.indexOf('/My-Exams/')===0)value='./'+value.slice('/My-Exams/'.length);
  else if(value.indexOf('shared/ill/')===0)value='./'+value;
  return value;
 }
 function lessonsFor(unit){
  if(unit&&unit.sum&&unit.sum.length)return unit.sum.map(function(s,i){return {title:s.t||'',page:s.p||0,index:i,raw:s};});
  return (unit&&unit.lessons||[]).map(function(l,i){return {title:l[0]||'',page:l[1]||0,index:i,raw:null};});
 }
 function lessonImage(subject,unit,lesson,term){
  var raw=lesson.raw&&raster(lesson.raw.im);if(raw)return raw;
  var slug=SLUG[subject];if(!slug)return '';
  var t2=String(term)==='2';
  var unitCode=subject==='اللغة العربية'?'m'+unit.u:'u'+unit.u;
  var candidate='g5-'+slug+(t2?'-t2':'')+'-'+unitCode+'-l'+(lesson.index+1)+'.webp';
  if(ASSETS[candidate])return './shared/ill/'+candidate;
  /* Science illustrations carry descriptive suffixes in the existing asset filenames. */
  if(subject==='العلوم'){
   var prefix='g5-science'+(t2?'-t2':'')+'-u'+unit.u+'-l'+(lesson.index+1)+'-';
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
 function renderTermPick(ctx){
  var LP=ctx.LP,grade=ctx.grade,gradeName=ctx.gradeName;
  document.body.setAttribute('data-grade',String(grade));
  document.body.classList.add('jz-concept-grade','jz-grade-page');
  var top=document.querySelector('.om-top');
  if(top){top.className='concept-header';top.innerHTML='<a class="home-brand" href="./index.html"><span class="concept-brand-mark" aria-hidden="true">ج</span> جاهز للاختبارات</a><nav class="concept-nav" aria-label="التنقل الرئيسي"><a href="./index.html">الرئيسية</a><a href="./index.html#grades">الصفوف</a></nav>';}
  var hero=document.querySelector('.om-hero');if(hero)hero.remove();
  var T1=LP.termTotals(grade,'1'),T2=LP.termTotals(grade,'2');
  var o='<div class="concept-grade-shell"><aside class="concept-grade-rail"><a class="concept-back" href="./index.html">← العودة إلى الرئيسية</a><div class="concept-rail-title">مسار التعلّم</div><ol><li class="active"><b>01</b><span>الصف</span></li><li class="active"><b>02</b><span>الفصل</span></li><li><b>03</b><span>المادة</span></li><li><b>04</b><span>الوحدة</span></li><li><b>05</b><span>الدرس</span></li></ol></aside>';
  o+='<section class="concept-grade-content"><div class="concept-grade-heading"><div><span class="concept-kicker">مسارك الدراسي</span><h1>'+esc(LP,gradeName)+'</h1><p>اختر الفصل الدراسي أولًا، ثم تظهر مواده ووحداته.</p></div></div>';
  o+='<div class="concept-term-pick">';
  ['1','2'].forEach(function(t){var T=t==='1'?T1:T2;var meta=T.units?(LP.ar(T.subjects)+' مواد · '+LP.ar(T.units)+' '+LP.units(T.units)+' · '+LP.ar(T.lessons)+' '+LP.lessons(T.lessons)):'لم تُنشر وحدات هذا الفصل بعد';o+='<a class="concept-term-big'+(T.units?'':' soon')+'" href="./grade.html?grade='+grade+'&term='+t+'"><b>'+LP.termName(t)+'</b><small>'+meta+'</small></a>';});
  o+='</div></section></div>';
  document.getElementById('app').innerHTML=o;
 }
 function render(ctx){
  document.body.classList.add('jz-grade-page');
  document.body.setAttribute('data-grade',String(ctx.grade));
  var _t=(new URLSearchParams(location.search)).get('term');
  if(_t!=='1'&&_t!=='2'){renderTermPick(ctx);return;}
  if(true){renderExpanded(ctx);return;}
  var LP=ctx.LP,grade=ctx.grade,gradeName=ctx.gradeName,Z=window.ZUNITS&&window.ZUNITS[grade]||{};
  var subjects=LP.subjectsOf(grade),termSubjects=subjects.filter(function(subject){return (Z[subject]&&Z[subject].units&&Z[subject].units.length)||/إنجليزية/.test(subject);});
  /* Keep the grade page intentionally short: show subjects only. Units and lessons live on their own URLs. */
  var termOne=LP.termTotals(grade,'1'),termTwo=LP.termTotals(grade,'2');
  var totalSubjects=LP.subjectCount(grade),totalUnits=termOne.units+termTwo.units,totalLessons=termOne.lessons+termTwo.lessons;
  var o='<div class="concept-grade-shell"><aside class="concept-grade-rail"><a class="concept-back" href="./index.html">← العودة إلى الرئيسية</a><div class="concept-rail-title">مسار التعلّم</div><ol><li class="active"><b>01</b><span>الصف</span></li><li><b>02</b><span>الفصل</span></li><li><b>03</b><span>المادة</span></li><li><b>04</b><span>الوحدة</span></li><li><b>05</b><span>الدرس</span></li></ol></aside>';
  o+='<section class="concept-grade-content"><div class="concept-grade-heading"><div><span class="concept-kicker">مسارك الدراسي</span><h1>'+esc(LP,gradeName)+'</h1><p>'+esc(LP,LP.termName('1'))+'</p></div><span class="concept-grade-seal">05</span></div>';
  o+='<div class="concept-preview-summary"><span class="concept-preview-summary-label">إجمالي الصف — الفصلان معًا</span><div class="concept-preview-counts"><span>'+LP.ar(totalSubjects)+' مواد</span><span>'+LP.ar(totalUnits)+' '+LP.units(totalUnits)+'</span><span>'+LP.ar(totalLessons)+' '+LP.lessons(totalLessons)+'</span></div></div>';
  o+='<div class="concept-preview-summary"><span class="concept-preview-summary-label">إجمالي الفصل الأول</span><div class="concept-preview-counts"><span>'+LP.ar(termOne.subjects)+' مواد</span><span>'+LP.ar(termOne.units)+' '+LP.units(termOne.units)+'</span><span>'+LP.ar(termOne.lessons)+' '+LP.lessons(termOne.lessons)+'</span></div></div>';
  o+='<nav class="concept-term-switch" aria-label="اختيار الفصل"><span class="is-current" aria-current="page"><span>الفصل الأول<small>المواد المتاحة</small></span><b>✓</b></span><a href="./term.html?grade=5&amp;term=2"><span>الفصل الثاني<small>'+LP.ar(termTwo.subjects)+' مواد · '+LP.ar(termTwo.units)+' '+LP.units(termTwo.units)+' · '+LP.ar(termTwo.lessons)+' '+LP.lessons(termTwo.lessons)+'</small></span><b aria-hidden="true">←</b></a></nav>';
  o+='<div class="concept-term-heading"><div><span class="concept-kicker">'+esc(LP,LP.termName('1'))+'</span><h2>المواد</h2></div><span>'+LP.ar(termSubjects.length)+' مواد</span></div>';
  o+='<div class="concept-subject-grid">';
  termSubjects.forEach(function(subject,si){
   var units=LP.unitsOf(grade,subject,'1'),firstImage='';
   for(var x=0;x<units.length&&!firstImage;x++){var ls=lessonsFor(units[x]);for(var y=0;y<ls.length&&!firstImage;y++)firstImage=lessonImage(subject,units[x],ls[y]);}
   var subjectLessons=0;units.forEach(function(u){subjectLessons+=lessonsFor(u).length;});
   var meta=units.length?(LP.ar(units.length)+' '+LP.units(units.length)+' · '+LP.ar(subjectLessons)+' '+LP.lessons(subjectLessons)):'تدريب · اختبارات سابقة';
   o+='<article class="concept-subject-card" id="subject-'+si+'"><header class="concept-subject-head">'+img(firstImage,'concept-subject-image')+'<div class="concept-subject-title"><a href="'+hrefSubject(subject)+'">'+esc(LP,subject)+'</a><small>'+meta+'</small></div><a class="concept-subject-open" href="'+hrefSubject(subject)+'" aria-label="'+esc(LP,subject)+'">↗</a></header>';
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
   if(!b)return;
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

 /* Verified illustration filenames from shared/ill for Grades 6–12. */
 var EXTRA_ASSETS={};
 ["g10-ar-u1-l1.svg","g10-ar-u1-l2.svg","g10-ar-u1-l3.svg","g10-ar-u1-l4.svg","g10-ar-u2-l1.svg","g10-ar-u2-l2.svg","g10-ar-u2-l3.svg","g10-ar-u3-l1.svg","g10-ar-u3-l2.svg","g10-ar-u3-l3.svg","g10-ar-u3-l4.svg","g10-ar-u4-l1.svg","g10-ar-u4-l2.svg","g10-ar-u4-l3.svg","g10-ar-u4-l4.svg","g10-ar-u5-l1.svg","g10-ar-u5-l2.svg","g10-ar-u5-l3.svg","g10-ar-u6-l1.svg","g10-ar-u6-l2.svg","g10-ar-u6-l3.svg","g10-ar-u6-l4.svg","g10-ar-u7-l1.svg","g10-ar-u7-l2.svg","g10-ar-u7-l3.svg","g10-ar-u8-l1.svg","g10-ar-u8-l2.svg","g10-ar-u8-l3.svg","g10-ar-u8-l4.svg","g10-ar-u9-l1.svg","g10-ar-u9-l2.svg","g10-ar-u9-l3.svg","g10-ar-u9-l4.svg","g10-bio-u1-l1.svg","g10-bio-u1-l2.svg","g10-bio-u1-l4.svg","g10-bio-u2-l1.svg","g10-bio-u2-l2.svg","g10-bio-u3-l1.svg","g10-bio-u3-l3.svg","g10-bio-u4-l1.svg","g10-bio-u4-l2.svg","g10-bio-u4-l3.svg","g10-bio-u4-l4.svg","g10-chem-u1-l1.webp","g10-chem-u1-l2.svg","g10-chem-u1-l3.svg","g10-chem-u1-l4.webp","g10-chem-u2-l1.svg","g10-chem-u2-l2.webp","g10-chem-u2-l3.svg","g10-chem-u2-l4.webp","g10-chem-u3-l1.svg","g10-chem-u3-l2.webp","g10-chem-u3-l3.svg","g10-chem-u3-l4.webp","g10-chem-u3-l5.svg","g10-chem-u4-l1.webp","g10-chem-u4-l2.webp","g10-chem-u4-l3.webp","g10-chem-u5-l1.webp","g10-chem-u5-l2.webp","g10-chem-u6-l1.webp","g10-chem-u6-l2.webp","g10-chem-u6-l3.webp","g10-chem-u7-l1.webp","g10-chem-u7-l2.webp","g10-chem-u8-l1.webp","g10-chem-u8-l2.webp","g10-chem-u8-l3.webp","g10-isl-u1-l1.svg","g10-isl-u1-l2.svg","g10-isl-u1-l3.svg","g10-isl-u1-l4.svg","g10-isl-u2-l1.svg","g10-isl-u2-l2.svg","g10-isl-u2-l3.svg","g10-isl-u3-l1.svg","g10-isl-u3-l2.svg","g10-isl-u3-l3.svg","g10-isl-u3-l4.svg","g10-isl-u4-l1.svg","g10-isl-u4-l2.svg","g10-isl-u4-l3.svg","g10-isl-u4-l4.svg","g10-isl-u5-l1.svg","g10-isl-u5-l2.svg","g10-isl-u5-l3.svg","g10-isl-u5-l4.svg","g10-isl-u6-l1.svg","g10-isl-u6-l2.svg","g10-isl-u6-l3.svg","g10-math-u1-l1.svg","g10-math-u1-l2.svg","g10-math-u1-l3.svg","g10-math-u1-l4.svg","g10-math-u2-l1.svg","g10-math-u2-l2.svg","g10-math-u2-l3.svg","g10-math-u3-l1.svg","g10-math-u4-l1.svg","g10-math-u4-l2.svg","g10-math-u5-l1.svg","g10-math-u5-l3.svg","g10-math-u6-l1.svg","g10-math-u7-l1.svg","g10-math-u7-l2.svg","g10-math-u7-l3.svg","g10-math-u8-l1.svg","g10-physics-u1-l1.svg","g10-physics-u1-l2.webp","g10-physics-u1-l3.svg","g10-physics-u1-l4.svg","g10-physics-u10-l1.svg","g10-physics-u10-l2.svg","g10-physics-u10-l3.svg","g10-physics-u11-l1.svg","g10-physics-u2-l1.svg","g10-physics-u2-l2.webp","g10-physics-u3-l1.svg","g10-physics-u3-l2.svg","g10-physics-u4-l1.svg","g10-physics-u4-l2.svg","g10-physics-u4-l4.svg","g10-physics-u5-l1.svg","g10-physics-u5-l3.svg","g10-physics-u6-l1.svg","g10-physics-u6-l2.svg","g10-physics-u7-l1.svg","g10-physics-u8-l1.svg","g10-physics-u9-l1.svg","g10-physics-u9-l2.svg","g10-physics-u9-l3.svg","g10-so-u1-l1.svg","g10-so-u1-l2.svg","g10-so-u2-l1.svg","g10-so-u2-l2.svg","g10-so-u3-l1.svg","g10-so-u3-l2.svg","g10-so-u3-l3.svg","g12-arabic-u2-l1.webp","g12-arabic-u3-l5.webp","g12-biology-u1-l4.webp","g12-biology-u2-l4.webp","g12-biology-u3-l3.webp","g12-biology-u4-l2.webp","g12-islamic-u1-l1.webp","g12-islamic-u1-l2.webp","g12-islamic-u1-l3.webp","g12-islamic-u2-l1.webp","g12-islamic-u2-l2.webp","g12-islamic-u2-l3.webp","g12-islamic-u2-l4.webp","g12-islamic-u2-l5.webp","g12-islamic-u3-l1.webp","g12-islamic-u3-l2.webp","g12-islamic-u3-l3.webp","g12-islamic-u3-l4.webp","g12-islamic-u3-l5.webp","g12-islamic-u4-l1.webp","g12-islamic-u4-l2.webp","g12-islamic-u4-l3.webp","g12-islamic-u4-l4.webp","g12-islamic-u5-l1.webp","g12-islamic-u5-l2.webp","g12-islamic-u5-l3.webp","g12-islamic-u5-l4.webp","g12-islamic-u5-l5.webp","g12-islamic-u6-l1.webp","g12-islamic-u6-l2.webp","g12-islamic-u6-l3.webp","g12-islamic-u6-l4.webp","g12-islamic-u6-l5.webp","g6-arabic-u1-l3.webp","g6-arabic-u2-l1.webp","g6-arabic-u3-l1.webp","g6-islamic-u1-l1.webp","g6-islamic-u1-l2.webp","g6-islamic-u1-l3.webp","g6-islamic-u1-l4.webp","g6-islamic-u1-l5.webp","g6-islamic-u1-l6.webp","g6-islamic-u1-l7.webp","g6-islamic-u2-l1.webp","g6-islamic-u2-l2.webp","g6-islamic-u2-l3.webp","g6-islamic-u2-l4.webp","g6-islamic-u2-l5.webp","g6-islamic-u2-l6.webp","g6-islamic-u2-l7.webp","g6-islamic-u3-l1.webp","g6-islamic-u3-l2.webp","g6-islamic-u3-l3.webp","g6-islamic-u3-l4.webp","g6-islamic-u3-l5.webp","g6-islamic-u3-l6.webp","g6-islamic-u3-l7.webp","g6-islamic-u4-l1.webp","g6-islamic-u4-l2.webp","g6-islamic-u4-l3.webp","g6-islamic-u4-l4.webp","g6-islamic-u4-l6.webp","g6-math-comp-q4.svg","g6-math-comp-q7.svg","g6-math-comp-q8.svg","g6-math-u1-l1.webp","g6-math-u1-l10.webp","g6-math-u1-l2.webp","g6-math-u1-l3.webp","g6-math-u1-l4.webp","g6-math-u1-l5.webp","g6-math-u1-l6.webp","g6-math-u1-l7.webp","g6-math-u1-l8.webp","g6-math-u1-l9.webp","g6-math-u2-l1.webp","g6-math-u2-l2.webp","g6-math-u2-l3.webp","g6-math-u2-l4.webp","g6-math-u2-l5.webp","g6-math-u2-q11.svg","g6-math-u2-q2.svg","g6-math-u2-q3.svg","g6-math-u2-q4.svg","g6-math-u2-q5.svg","g6-math-u2-q6.svg","g6-math-u2-q8.svg","g6-math-u3-l1.webp","g6-math-u3-l2.webp","g6-math-u3-l3.webp","g6-math-u3-l4.webp","g6-math-u3-l5.webp","g6-math-u3-l6.webp","g6-math-u3-l7.webp","g6-math-u3-q0.svg","g6-math-u3-q1.svg","g6-math-u3-q10.svg","g6-math-u3-q11.svg","g6-math-u3-q2.svg","g6-math-u3-q3.svg","g6-math-u3-q4.svg","g6-math-u3-q5.svg","g6-math-u3-q6.svg","g6-math-u3-q7.svg","g6-math-u3-q8.svg","g6-math-u3-q9.svg","g6-math-u4-l1.webp","g6-math-u4-l10.webp","g6-math-u4-l11.webp","g6-math-u4-l12.webp","g6-math-u4-l13.webp","g6-math-u4-l2.webp","g6-math-u4-l3.webp","g6-math-u4-l4.webp","g6-math-u4-l5.webp","g6-math-u4-l6.webp","g6-math-u4-l7.webp","g6-math-u4-l8.webp","g6-math-u4-l9.webp","g6-science-u1-l2.webp","g6-science-u1-l5.webp","g6-science-u2-l2.webp","g6-science-u2-l8.webp","g6-science-u3-l2.webp","g6-social-u1-l1.svg","g6-social-u1-l1.webp","g6-social-u1-l2.svg","g6-social-u1-l2.webp","g6-social-u2-l1.svg","g6-social-u2-l1.webp","g6-social-u2-l2.webp","g6-social-u2-l3.webp","g6-social-u3-l1.webp","g6-social-u3-l2.svg","g6-social-u3-l2.webp","g6-social-u3-l3.webp","g7-math-u5-l1.webp","g7-math-u5-l2.webp","g7-math-u5-l3.webp","g7-math-u5-l4.webp","g7-math-u6-l1.webp","g7-math-u6-l3.webp","g7-math-u6-l5.webp","g7-math-u6-l7.webp","g7-math-u6-l8.webp","g7-science-u1-l1.webp","g7-science-u1-l10.webp","g7-science-u1-l3.webp","g7-science-u1-l4.webp","g7-science-u1-l5.webp","g7-science-u1-l8.webp","g7-science-u1-l9.webp","g7-science-u3-l1.webp","g7-science-u3-l10.webp","g7-science-u3-l11.webp","g7-science-u3-l12.webp","g7-science-u3-l13.webp","g7-science-u3-l14.webp","g7-science-u3-l2.webp","g7-science-u3-l3.webp","g7-science-u3-l4.webp","g7-science-u3-l6.webp","g7-science-u3-l7.webp","g7-science-u3-l8.webp","g7-science-u3-l9.webp","g7-science-u4-l1.webp","g7-science-u4-l2.webp","g7-science-u4-l3.webp","g7-science-u4-l4.webp","g7-science-u4-l5.webp","g7-science-u4-l8.webp","g7-science-u5-l2.webp","g7-science-u5-l3.webp","g7-science-u5-l4.webp","g7-science-u5-l5.webp","g7-science-u5-l6.webp","g7-science-u5-l7.webp","g7-science-u5-l9.webp","g7-science-u6-l1.webp","g7-science-u6-l3.webp","g7-science-u6-l4.webp","g7-science-u6-l6.webp","g7-science-u6-l7.webp","g7-social-u1-l1.webp","g7-social-u1-l2.webp","g7-social-u1-l3.webp","g7-social-u2-l1.webp","g7-social-u2-l2.webp","g7-social-u3-l1.webp","g8-math-u1-l1.webp","g8-math-u2-l2.webp","g8-math-u3-l1.webp","g8-math-u4-l2.webp","g8-math-u5-l8.webp","g8-math-u6-l2.webp","g8-math-u7-l3.webp","g8-math-u8-l1.webp","g8-science-u1-l1.webp","g8-science-u1-l5.webp","g8-science-u2-l3.webp","g8-science-u3-l4.webp","g8-science-u3-l5.webp","g8-science-u4-l4.webp","g8-science-u5-l1.webp","g8-science-u6-l5.webp","g9-arabic-u1-l1.webp","g9-arabic-u1-l2.webp","g9-arabic-u1-l3.webp","g9-arabic-u1-l4.webp","g9-arabic-u1-l5.webp","g9-arabic-u1-l6.webp","g9-arabic-u2-l1.webp","g9-arabic-u2-l2.webp","g9-arabic-u2-l3.webp","g9-arabic-u2-l4.webp","g9-arabic-u2-l5.webp","g9-arabic-u3-l1.webp","g9-arabic-u3-l2.webp","g9-arabic-u3-l3.webp","g9-arabic-u3-l4.webp","g9-arabic-u4-l5.webp","g9-arabic-u4-l6.webp","g9-arabic-u5-l1.webp","g9-arabic-u5-l2.webp","g9-arabic-u5-l3.webp","g9-arabic-u5-l4.webp","g9-arabic-u5-l5.webp","g9-arabic-u6-l1.webp","g9-arabic-u6-l2.webp","g9-arabic-u6-l3.webp","g9-arabic-u7-l4.webp","g9-arabic-u7-l5.webp","g9-arabic-u8-l1.webp","g9-arabic-u8-l2.webp","g9-bio-u3-l3.webp","g9-bio-u3-l4.webp","g9-bio-u3-l5.webp","g9-bio-u4-l1.webp","g9-bio-u4-l2.webp","g9-bio-u5-l1.webp","g9-bio-u5-l2.webp","g9-bio-u6-l1.webp","g9-bio-u6-l2.webp","g9-bio-u6-l3.webp","g9-bio-u6-l4.webp","g9-bio-u6-l5.webp","g9-chem-u1-l1.webp","g9-chem-u1-l2.webp","g9-chem-u2-l1.webp","g9-chem-u2-l2.webp","g9-chem-u2-l3.webp","g9-chem-u3-l1.webp","g9-chem-u3-l2.webp","g9-chem-u4-l1.webp","g9-chem-u4-l2.webp","g9-chem-u4-l3.webp","g9-chem-u5-l1.webp","g9-chem-u5-l2.webp","g9-chem-u5-l3.webp","g9-islamic-u1-l1.webp","g9-islamic-u1-l2.webp","g9-islamic-u1-l3.webp","g9-islamic-u1-l4.webp","g9-islamic-u1-l5.webp","g9-islamic-u1-l6.webp","g9-islamic-u2-l1.webp","g9-islamic-u2-l2.webp","g9-islamic-u2-l3.webp","g9-islamic-u2-l4.webp","g9-islamic-u2-l5.webp","g9-islamic-u2-l6.webp","g9-islamic-u3-l1.webp","g9-islamic-u3-l2.webp","g9-islamic-u3-l3.webp","g9-islamic-u3-l4.webp","g9-islamic-u3-l5.webp","g9-islamic-u3-l6.webp","g9-islamic-u4-l1.webp","g9-islamic-u4-l2.webp","g9-islamic-u4-l3.webp","g9-islamic-u4-l4.webp","g9-islamic-u4-l5.webp","g9-islamic-u4-l6.webp","g9-math-u1-l1.webp","g9-math-u1-l2.webp","g9-math-u1-l3.webp","g9-math-u1-l4.webp","g9-math-u1-l5.webp","g9-math-u2-l1.webp","g9-math-u2-l2.webp","g9-math-u2-l3.webp","g9-math-u2-l4.webp","g9-math-u2-l5.webp","g9-math-u2-l6.webp","g9-math-u3-l1.webp","g9-math-u3-l2.webp","g9-math-u3-l3.webp","g9-math-u3-l4.webp","g9-math-u3-l5.webp","g9-math-u4-l1.webp","g9-math-u4-l2.webp","g9-math-u4-l3.webp","g9-math-u4-l4.webp","g9-math-u4-l5.webp","g9-math-u4-l6.webp","g9-math-u5-l1.webp","g9-math-u5-l2.webp","g9-math-u5-l3.webp","g9-math-u6-l1.webp","g9-math-u6-l2.webp","g9-math-u6-l3.webp","g9-math-u6-l4.webp","g9-math-u6-l5.webp","g9-math-u6-l6.webp","g9-phys-u1-l1.webp","g9-phys-u1-l2.webp","g9-phys-u1-l3.webp","g9-phys-u10-l1.webp","g9-phys-u10-l2.webp","g9-phys-u10-l3.webp","g9-phys-u10-l4.webp","g9-phys-u2-l1.webp","g9-phys-u2-l2.webp","g9-phys-u2-l3.webp","g9-phys-u2-l4.webp","g9-phys-u3-l1.webp","g9-phys-u5-l1.webp","g9-phys-u5-l2.webp","g9-phys-u5-l3.webp","g9-phys-u5-l4.webp","g9-phys-u6-l1.webp","g9-phys-u7-l1.webp","g9-phys-u7-l2.webp","g9-phys-u8-l1.webp","g9-phys-u8-l3.webp","g9-phys-u8-l4.webp","g9-phys-u8-l6.webp","g9-phys-u9-l1.webp","g9-phys-u9-l2.webp","g9-phys-u9-l3.webp","g9-social-u1-l1.webp","g9-social-u1-l2.webp","g9-social-u1-l3.webp","g9-social-u1-l4.webp","g9-social-u2-l1.webp","g9-social-u2-l2.webp","g9-social-u2-l3.webp","g9-social-u3-l1.webp","g9-social-u3-l2.webp","00-g9-math-u6-l7-f88601ff.webp","01-g9-phys-u8-l2-d0c7f483.webp","02-g9-phys-u8-l5-0d1e5f8b.webp","00-g9-arabic-u6-l4-22d9f44f.webp","01-g9-arabic-u8-l3-0699c603.webp","02-g9-arabic-u8-l4-67f610dd.webp","03-g9-arabic-u8-l5-adacd151.webp","04-g9-arabic-u8-l6-190d9317.webp","00-g9-arabic-u8-l7-03bd43bb.webp","01-g9-bio-u1-l1-3cdf8769.webp","02-g9-bio-u1-l2-39da345f.webp","03-g9-bio-u1-l3-c77d9d57.webp","04-g9-bio-u2-l1-7542d802.webp","00-g9-bio-u2-l2-96c8443f.webp","01-g9-bio-u3-l1-a4ddc902.webp","02-g9-bio-u3-l2-86dc4621.webp","g9-math-u7-l1.webp","g9-math-u7-l2.webp","g9-math-u8-l1.webp","g9-math-u8-l2.webp","g9-math-u8-l3.webp","g9-math-u8-l4.webp","g9-math-u9-l1.webp","g9-math-u9-l2.webp","g8-arabic-u1-l1.webp","g8-arabic-u1-l2.webp","g8-arabic-u1-l3.webp","g8-arabic-u1-l4.webp","g8-arabic-u1-l5.webp","g8-arabic-u2-l1.webp","g8-arabic-u2-l2.webp","g8-arabic-u2-l3.webp","g8-arabic-u2-l4.webp","g8-arabic-u3-l1.webp","g8-arabic-u3-l2.webp","g8-arabic-u3-l3.webp","g8-arabic-u3-l4.webp","g8-arabic-u4-l2.webp","g8-arabic-u4-l3.webp","g8-arabic-u4-l4.webp","g8-arabic-u4-l5.webp","g8-arabic-u5-l1.webp","g8-arabic-u5-l2.webp","g8-arabic-u5-l3.webp","g8-arabic-u5-l4.webp","g8-arabic-u5-l5.webp","g8-arabic-u6-l1.webp","g8-arabic-u6-l2.webp","g8-arabic-u6-l3.webp","g8-arabic-u6-l4.webp","g8-islamic-u1-l1.webp","g8-islamic-u1-l2.webp","g8-islamic-u1-l3.webp","g8-islamic-u1-l4.webp","g8-islamic-u1-l5.webp","g8-arabic-u3-l5.webp","g8-arabic-u4-l1.webp","g8-islamic-u2-l1.webp","g9-arabic-u4-l1.webp","g9-arabic-u4-l2.webp","g9-arabic-u4-l3.webp","g9-arabic-u4-l4.webp","g9-arabic-u6-l5.webp","g9-arabic-u6-l6.webp","g9-arabic-u7-l1.webp","g9-arabic-u7-l2.webp","g9-arabic-u7-l3.webp","g9-phys-u4-l1.webp","g8-islamic-u1-l6.webp","g8-islamic-u1-l7.webp","g8-islamic-u2-l2.webp","g8-islamic-u2-l3.webp","g8-islamic-u2-l4.webp","g8-islamic-u2-l5.webp","g8-islamic-u2-l6.webp","g8-islamic-u2-l7.webp","g8-islamic-u3-l1.webp","g8-islamic-u3-l2.webp","g8-islamic-u3-l3.webp","g8-islamic-u3-l4.webp","g8-islamic-u3-l5.webp","g8-islamic-u3-l6.webp","g8-islamic-u3-l7.webp","g8-islamic-u4-l1.webp","g8-islamic-u4-l2.webp","g8-islamic-u4-l3.webp","g8-islamic-u4-l4.webp","g8-islamic-u4-l5.webp","g8-islamic-u4-l6.webp","g8-math-u1-l2.webp","g8-math-u1-l3.webp","g8-math-u1-l4.webp","g8-math-u2-l1.webp","g8-math-u2-l3.webp","g8-math-u2-l4.webp","g8-math-u3-l2.webp","g8-math-u3-l3.webp","g8-math-u4-l1.webp","g8-math-u4-l3.webp","g8-math-u4-l4.webp","g8-math-u4-l5.webp","g8-math-u5-l1.webp","g8-math-u5-l2.webp","g8-math-u5-l3.webp","g8-math-u5-l4.webp","g8-math-u5-l5.webp","g8-math-u5-l6.webp","g8-math-u5-l7.webp","g8-math-u6-l1.webp","g8-math-u6-l3.webp","g8-math-u7-l1.webp","g8-math-u7-l2.webp","g8-math-u7-l4.webp","g8-math-u8-l2.webp","g8-math-u8-l3.webp","g8-math-u8-l4.webp","g8-science-u1-l2.webp","g8-science-u1-l3.webp","g8-science-u1-l4.webp","g8-science-u1-l6.webp","g8-science-u1-l7.webp","g8-science-u1-l8.webp","g8-science-u2-l1.webp","g8-science-u2-l2.webp","g8-science-u2-l4.webp","g8-science-u2-l5.webp","g8-science-u2-l6.webp","g8-science-u2-l7.webp","g8-science-u2-l8.webp","g8-science-u2-l9.webp","g8-science-u2-l10.webp","g8-science-u3-l1.webp","g8-science-u3-l2.webp","g8-science-u3-l3.webp","g8-science-u3-l6.webp","g8-science-u4-l1.webp","g8-science-u4-l2.webp","g8-science-u4-l3.webp","g8-science-u4-l5.webp","g8-science-u5-l2.webp","g8-science-u5-l3.webp","g8-science-u5-l4.webp","g8-science-u5-l5.webp","g8-science-u5-l6.webp","g8-science-u5-l7.webp","g8-science-u5-l8.webp","g8-science-u6-l1.webp","g8-science-u6-l2.webp","g8-science-u6-l3.webp","g8-science-u6-l4.webp","g8-science-u6-l6.webp","g8-science-u6-l7.webp","g8-science-u6-l8.webp","g7-math-u1-l1.webp","g7-math-u1-l2.webp","g7-math-u1-l3.webp","g7-math-u1-l4.webp","g7-math-u1-l5.webp","g7-math-u1-l6.webp","g7-math-u1-l7.webp","g7-math-u1-l8.webp","g7-math-u2-l1.webp","g7-math-u2-l2.webp","g7-math-u2-l3.webp","g7-math-u2-l4.webp","g7-math-u2-l5.webp","g7-math-u3-l1.webp","g7-math-u3-l2.webp","g7-math-u3-l3.webp","g7-math-u3-l4.webp","g7-math-u3-l5.webp","g7-math-u3-l6.webp","g7-math-u3-l7.webp","g7-math-u3-l8.webp","g7-math-u4-l1.webp","g7-math-u4-l2.webp","g7-math-u6-l2.webp","g7-math-u6-l4.webp","g7-math-u6-l6.webp","g7-math-u7-l1.webp","g7-math-u7-l2.webp","g7-math-u7-l3.webp","g7-math-u7-l4.webp","g7-math-u7-l5.webp","g7-math-u7-l6.webp","g7-math-u8-l1.webp","g7-math-u8-l2.webp","g7-math-u8-l3.webp","g7-math-u8-l4.webp","g7-islamic-u1-l1.webp","g7-islamic-u1-l2.webp","g7-islamic-u1-l3.webp","g7-islamic-u1-l4.webp","g7-islamic-u1-l5.webp","g7-islamic-u1-l6.webp","g7-islamic-u1-l7.webp","g7-islamic-u2-l1.webp","g7-islamic-u2-l2.webp","g7-islamic-u2-l3.webp","g7-islamic-u2-l4.webp","g7-islamic-u2-l5.webp","g7-islamic-u2-l6.webp","g7-islamic-u2-l7.webp","g7-islamic-u3-l1.webp","g7-islamic-u3-l2.webp","g7-islamic-u3-l3.webp","g7-islamic-u3-l4.webp","g7-islamic-u3-l5.webp","g7-islamic-u3-l6.webp","g7-islamic-u3-l7.webp","g7-islamic-u4-l1.webp","g7-islamic-u4-l2.webp","g7-islamic-u4-l3.webp","g7-islamic-u4-l4.webp","g7-islamic-u4-l5.webp","g7-islamic-u4-l6.webp","g7-arabic-u1-l1.webp","g7-arabic-u1-l2.webp","g7-arabic-u1-l3.webp","g7-arabic-u2-l1.webp","g7-arabic-u2-l2.webp","g7-arabic-u2-l3.webp","g7-arabic-u2-l4.webp","g7-arabic-u3-l1.webp","g7-arabic-u3-l2.webp","g7-arabic-u3-l3.webp","g7-arabic-u4-l1.webp","g7-arabic-u4-l2.webp","g7-arabic-u4-l3.webp","g7-arabic-u4-l4.webp","g7-arabic-u5-l1.webp","g7-arabic-u5-l2.webp","g7-arabic-u5-l3.webp","g7-arabic-u5-l4.webp","g7-arabic-u5-l5.webp","g7-arabic-u5-l6.webp","g7-arabic-u6-l1.webp","g7-arabic-u6-l2.webp","g7-arabic-u6-l3.webp","g7-arabic-u6-l4.webp","g7-arabic-u6-l5.webp","g7-arabic-u6-l6.webp","g8-social-u1-l1.webp","g8-social-u1-l2.webp","g8-social-u1-l3.webp","g8-social-u2-l1.webp","g8-social-u2-l2.webp","g8-social-u2-l3.webp","g8-social-u3-l1.webp","g8-social-u3-l2.webp","g10-ar-u2-l4.webp","g10-ar-u3-l5.webp","g10-ar-u5-l4.webp","g10-ar-u7-l4.webp","g10-ar-u9-l5.webp","g10-bio-u1-l3.webp","g10-bio-u3-l2.webp","g10-isl-u1-l1.webp","g10-isl-u1-l2.webp","g10-isl-u1-l3.webp","g10-isl-u1-l4.webp","g10-isl-u1-l5.webp","g10-isl-u2-l1.webp","g10-isl-u2-l2.webp","g10-isl-u2-l3.webp","g10-isl-u3-l1.webp","g10-isl-u3-l2.webp","g10-isl-u3-l3.webp","g10-isl-u3-l4.webp","g10-isl-u4-l1.webp","g10-isl-u4-l2.webp","g10-isl-u4-l3.webp","g10-isl-u4-l4.webp","g10-isl-u5-l1.webp","g10-isl-u5-l2.webp","g10-isl-u5-l3.webp","g10-isl-u5-l4.webp","g10-isl-u6-l1.webp","g10-isl-u6-l2.webp","g10-isl-u6-l3.webp","g6-science-u1-l1.webp","g6-science-u1-l3.webp","g6-science-u1-l4.webp","g6-science-u1-l6.webp","g6-science-u1-l7.webp","g6-science-u2-l1.webp","g6-science-u2-l3.webp","g6-science-u2-l4.webp","g6-science-u2-l5.webp","g6-science-u2-l6.webp","g6-science-u2-l7.webp","g6-science-u2-l9.webp","g6-science-u3-l1.webp","g6-science-u3-l3.webp","g6-science-u3-l4.webp","g6-science-u3-l5.webp","g6-science-u3-l6.webp","g6-science-u3-l7.webp","g7-science-u1-l2.webp","g7-science-u1-l7.webp","g7-science-u2-l1.webp","g7-science-u2-l2.webp","g7-science-u2-l3.webp","g7-science-u2-l4.webp","g7-science-u2-l5.webp","g7-science-u2-l6.webp","g7-science-u1-l6.webp","g7-science-u2-l7.webp","g7-science-u3-l5.webp","g7-science-u4-l6.webp","g7-science-u4-l7.webp","g7-science-u5-l1.webp","g7-science-u5-l8.webp","g7-science-u6-l2.webp","g7-science-u6-l5.webp","g6-arabic-u1-l1.webp","g6-arabic-u1-l2.webp","g6-arabic-u1-l4.webp","g6-arabic-u1-l5.webp","g6-arabic-u1-l6.webp","g6-arabic-u2-l2.webp","g6-arabic-u2-l3.webp","g6-arabic-u2-l4.webp","g6-arabic-u3-l2.webp","g6-arabic-u3-l3.webp","g6-arabic-u3-l4.webp","g10-physics-u4-l3.webp","g10-physics-u4-l5.webp","g10-physics-u5-l2.webp","g10-physics-u6-l3.webp","g10-physics-u7-l2.webp","g10-math-u1-l5.webp","g10-math-u5-l2.webp","g7-social-u2-l3.webp","g7-social-u3-l2.webp","g6-islamic-u4-l5.webp","g10-so-u1-l3.webp","g10-so-u2-l3.webp","g10-so-u2-l4.webp"].forEach(function(name){EXTRA_ASSETS[name]=1;});
 var GRADE_SLUGS={
  6:{'اللغة العربية':['arabic'],'التربية الإسلامية':['islamic'],'الدراسات الاجتماعية':['social'],'الرياضيات':['math'],'العلوم':['science'],'اللغة الإنجليزية':['english']},
  7:{'اللغة العربية':['arabic'],'التربية الإسلامية':['islamic'],'الدراسات الاجتماعية':['social'],'الرياضيات':['math'],'العلوم':['science'],'اللغة الإنجليزية':['english']},
  8:{'الرياضيات':['math'],'العلوم':['science']},
  9:{'الأحياء':['bio'],'التربية الإسلامية':['islamic'],'الدراسات الاجتماعية':['social'],'الرياضيات':['math'],'الفيزياء':['phys'],'الكيمياء':['chem'],'اللغة الإنجليزية':['english'],'اللغة العربية':['arabic'],'المهارات الحياتية':['skills'],'تقنية المعلومات':['it']},
  10:{'الأحياء':['bio'],'التربية الإسلامية':['isl'],'الدراسات الاجتماعية':['so'],'الرياضيات':['math'],'الفيزياء':['physics'],'الكيمياء':['chem'],'اللغة العربية':['ar']},
  11:{},
  12:{'الأحياء':['biology'],'التربية الإسلامية':['islamic'],'اللغة العربية':['arabic'],'الفيزياء':['physics'],'الكيمياء':['chemistry'],'الرياضيات الأساسية':['mathbasic'],'الرياضيات المتقدمة':['mathadv']}
 };
 function verifiedExtra(src){
  var value=String(src||'').trim();
  if(!/\.(?:webp|png|jpe?g|svg)(?:[?#].*)?$/i.test(value))return '';
  if(/^assets\//.test(value))return './'+value;
  var name=value.split(/[?#]/)[0].split('/').pop();
  /* Remote illustrations are accepted only when an identical local asset is verified. */
  return EXTRA_ASSETS[name]?'./shared/ill/'+name:'';
 }
 function lessonImageFor(grade,subject,unit,index,term){
  var rows=lessonsFor(unit),lesson=rows[index];if(!lesson)return '';
  var raw=lesson.raw&&verifiedExtra(lesson.raw.im);if(raw)return raw;
  var aliases=(GRADE_SLUGS[grade]&&GRADE_SLUGS[grade][subject])||[];
  var unitNo=+unit.u,lessonNo=lesson.index+1;
  var t2=String(term)==='2';
  for(var a=0;a<aliases.length;a++){
   /* A term 2 lesson may only use a term 2 file: never fall back to a term 1 picture. */
   var prefixes=t2?['g'+grade+'-'+aliases[a]+'-t2-u'+unitNo+'-l'+lessonNo]
                  :['g'+grade+'-'+aliases[a]+'-u'+unitNo+'-l'+lessonNo];
   for(var q=0;q<prefixes.length;q++){
    var candidates=[prefixes[q]+'.webp',prefixes[q]+'.svg'];
    for(var c=0;c<candidates.length;c++)if(EXTRA_ASSETS[candidates[c]])return './shared/ill/'+candidates[c];
   }
  }
  return '';
 }
 function firstImageFor(grade,subject,unit,term){
  var rows=lessonsFor(unit);
  for(var i=0;i<rows.length;i++){var src=lessonImageFor(grade,subject,unit,i,term);if(src)return src;}
  return '';
 }
 function subjectImageFor(grade,subject,units,term){
  for(var i=0;i<units.length;i++){var src=firstImageFor(grade,subject,units[i],term);if(src)return src;}
  return '';
 }
 function gradeSubjects(grade,LP){
  var list=[];
  if(grade>=7){
   if(window.ZSUBJ&&window.ZSUBJ[grade])window.ZSUBJ[grade].forEach(function(n){if(list.indexOf(n)<0)list.push(n);});
   if(list.indexOf('اللغة الإنجليزية')<0)list.push('اللغة الإنجليزية');
   list.sort(function(a,b){var ea=/إنجليزية/.test(a)?0:1,eb=/إنجليزية/.test(b)?0:1;return ea-eb||a.localeCompare(b,'ar');});
   return list;
  }
  if(window.ZSUBJ&&window.ZSUBJ[grade])return window.ZSUBJ[grade].slice();
  return LP.subjectsOf(grade);
 }
 function placeholder(label,className){
  var safe=String(label==null?'':label).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});
  return '<span class="'+className+' g5-flow-art-placeholder" aria-hidden="true">'+safe+'</span>';
 }
 function renderExpanded(ctx){
  var LP=ctx.LP,grade=ctx.grade,gradeName=ctx.gradeName;
  document.body.setAttribute('data-grade',String(grade));
  document.body.classList.add('jz-concept-grade');
  var top=document.querySelector('.om-top');
  if(top){top.className='concept-header';top.innerHTML='<a class="home-brand" href="./index.html"><span class="concept-brand-mark" aria-hidden="true">ج</span> جاهز للاختبارات</a><nav class="concept-nav" aria-label="التنقل الرئيسي"><a href="./index.html">الرئيسية</a><a href="./index.html#grades">الصفوف الدراسية</a></nav><button class="jz-theme-toggle" id="jz-theme-toggle" type="button" aria-label="التبديل إلى النمط الحيوي" aria-pressed="false"><span class="jz-theme-icon" aria-hidden="true">✦</span><span class="jz-theme-label">النمط الحيوي</span></button>';}
  var hero=document.querySelector('.om-hero');if(hero)hero.remove();
  var _term=(new URLSearchParams(location.search)).get('term')==='2'?'2':'1';
  var subjects=gradeSubjects(grade,LP).filter(function(sub){var u1=LP.unitsOf(grade,sub,_term);var hasPapers=Array.isArray(window.ZAW)&&window.ZAW.some(function(r){return +r[0]===grade&&r[3]===sub;});return u1.length>0||sub==='اللغة الإنجليزية'||hasPapers;});
  var EXTRA_SUBJECTS={};
  var _extraSubs=(EXTRA_SUBJECTS[grade]||[]).filter(function(s){return Array.isArray(window.ZAW)&&window.ZAW.some(function(r){return +r[0]===grade&&r[3]===s&&String(r[2])===_term;});});
 var T1=LP.termTotals(grade,'1'),T2=LP.termTotals(grade,'2');
  var totalUnits=0,totalLessons=0;subjects.forEach(function(sub){['1','2'].forEach(function(t){var us=LP.unitsOf(grade,sub,t);totalUnits+=us.length;us.forEach(function(u){totalLessons+=lessonsFor(u).length;});});});
  var o='<div class="concept-grade-shell"><aside class="concept-grade-rail"><a class="concept-back" href="./index.html">← العودة إلى الرئيسية</a><div class="concept-rail-title">مسار التعلّم</div><ol><li class="active"><b>01</b><span>الصف</span></li><li class="active"><b>02</b><span>الفصل</span></li><li class="active"><b>03</b><span>المادة</span></li><li><b>04</b><span>الوحدة</span></li><li><b>05</b><span>الدرس</span></li></ol></aside>';
  o+='<section class="concept-grade-content"><div class="concept-grade-heading"><div><span class="concept-kicker">مسارك الدراسي</span><h1>'+esc(LP,gradeName)+'</h1><p>الفصلان الدراسيان</p></div><span class="concept-grade-seal">'+String(grade).padStart(2,'0')+'</span></div>';
  o+='<div class="concept-preview-summary"><span class="concept-preview-summary-label">إجمالي الصف — الفصلان معًا</span><div class="concept-preview-counts"><span>'+String(subjects.length+_extraSubs.length)+' مواد</span><span>'+String(totalUnits)+' '+LP.units(totalUnits)+'</span><span>'+String(totalLessons)+' '+LP.lessons(totalLessons)+'</span></div></div>';

  o+='<div class="concept-term-heading"><div><span class="concept-kicker">'+LP.termName(_term)+'</span><h2>المواد</h2></div><span>'+String(subjects.length+_extraSubs.length)+' مواد</span></div><div class="concept-subject-grid">';
  subjects.forEach(function(subject,si){
   var units1=LP.unitsOf(grade,subject,'1'),units2=LP.unitsOf(grade,subject,'2'),allUnits=units1.concat(units2);
   var lessonTotal=0;allUnits.forEach(function(u){lessonTotal+=lessonsFor(u).length;});
   var hasUnits=allUnits.length>0,hasPast=Array.isArray(window.ZAW)&&window.ZAW.some(function(r){return +r[0]===grade&&r[3]===subject;});
   var inOfficial=!!(window.ZSUBJ&&window.ZSUBJ[grade]&&window.ZSUBJ[grade].indexOf(subject)>=0);
   var skill=/إنجليزية/.test(subject),skillUrl=skill?(grade===12?'./grade12-skills.html':'./grade-skills.html?grade='+grade):'';
   var href=(!inOfficial&&skillUrl)?skillUrl:'./subject.html?grade='+grade+'&subject='+encodeURIComponent(subject)+'&term='+_term;
   var isEn=subject==='اللغة الإنجليزية';
   var ENC={5:[4,32],6:[3,24],7:[3,21],8:[3,21],9:[3,21],10:[4,32],11:[4,0],12:[4,0]};var _en=ENC[grade]||[0,0];var enLabel=_en[0]?(LP.ar(_en[0])+' '+LP.units(_en[0])+(_en[1]?(' · '+LP.ar(_en[1])+' تدريبًا'):' · مساران: أساسي واختياري')):'';var stdLabel=(hasUnits&&lessonTotal>0)?(String(allUnits.length)+' '+LP.units(allUnits.length)+' · '+String(lessonTotal)+' '+LP.lessons(lessonTotal)):'';var label=isEn?(enLabel||stdLabel):stdLabel;
   var src=subjectImageFor(grade,subject,allUnits,_term);
   var visual=src?img(src,'concept-subject-image'):placeholder((subject||'').trim().charAt(0)||'•','concept-subject-image');
   var chips='';
   o+='<article class="concept-subject-card'+(chips?' has-chips':'')+'" id="subject-'+si+'"><a class="concept-subject-head" href="'+href+'">'+visual+'<div class="concept-subject-title"><strong>'+esc(LP,subject)+'</strong>'+(label?'<small>'+esc(LP,label)+'</small>':'')+'</div><span class="concept-subject-open" aria-hidden="true">↗</span></a>'+chips+'</article>';
  });
  _extraSubs.forEach(function(subject,ei){
   var n=window.ZAW.filter(function(r){return +r[0]===grade&&r[3]===subject&&String(r[2])===_term;}).length;
   var lab=LP.ar(n)+((n>=3&&n<=10)?' اختبارات سابقة':' اختبارًا سابقًا');
   var href='./past-exams.html#p/'+grade+'//'+_term+'/'+encodeURIComponent(subject);
   var visual=placeholder((subject||'').trim().charAt(0)||'•','concept-subject-image');
   o+='<article class="concept-subject-card" id="subject-x'+ei+'"><a class="concept-subject-head" href="'+href+'">'+visual+'<div class="concept-subject-title"><strong>'+esc(LP,subject)+'</strong><small>'+esc(LP,lab)+'</small></div><span class="concept-subject-open" aria-hidden="true">↗</span></a></article>';
  });
  o+='</div></section></div>';
  document.getElementById('app').innerHTML=o;
  var saved='modern';try{var stored=localStorage.getItem('JZ_VISUAL_THEME_V1');if(stored==='energetic'||stored==='modern')saved=stored;}catch(e){}
  function applyTheme(theme,save){
   document.body.setAttribute('data-jz-theme',theme);
   var b=document.getElementById('jz-theme-toggle'),energetic=theme==='energetic';
   if(b){b.setAttribute('aria-pressed',energetic?'true':'false');b.setAttribute('aria-label',energetic?'التبديل إلى النمط الأكاديمي':'التبديل إلى النمط الحيوي');var lab=b.querySelector('.jz-theme-label'),ico=b.querySelector('.jz-theme-icon');if(lab)lab.textContent=energetic?'النمط الأكاديمي':'النمط الحيوي';if(ico)ico.textContent=energetic?'◈':'✦';}
   var meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=energetic?'#4934b8':'#0f4c55';
   if(save){try{localStorage.setItem('JZ_VISUAL_THEME_V1',theme);}catch(e){}}
  }
  applyTheme(saved,false);
  var toggle=document.getElementById('jz-theme-toggle');
  if(toggle)toggle.addEventListener('click',function(){applyTheme(document.body.getAttribute('data-jz-theme')==='energetic'?'modern':'energetic',true);});
 }

 function imageFor(subject,unit,index,term){
  var rows=lessonsFor(unit),lesson=rows[index];
  return lesson?lessonImage(subject,unit,lesson,term):'';
 }
 function firstImage(subject,unit,term){
  var rows=lessonsFor(unit);
  for(var i=0;i<rows.length;i++){var src=lessonImage(subject,unit,rows[i],term);if(src)return src;}
  return '';
 }
 window.JahezGradePreview={render:render,imageFor:imageFor,firstImage:firstImage,lessonImageFor:lessonImageFor,firstImageFor:firstImageFor,subjectImageFor:subjectImageFor,gradeSubjects:gradeSubjects,placeholder:placeholder};
})();