/* Shared four-level visual shell for Grades 5–12.
   Reads the existing page markup, ZUNITS and verified illustration assets only. */
(function(){
 'use strict';
 var params=new URLSearchParams(location.search),grade=+(params.get('grade')||0);
 if(grade<5||grade>12)return;
 var page=(location.pathname.split('/').pop()||'').toLowerCase();
 if(['subject.html','unit.html','lesson.html'].indexOf(page)<0)return;
 var subject=params.get('subject')||'',term=params.get('term')==='2'?'2':'1',unitNo=+(params.get('unit')||0);
 var body=document.body,app=document.getElementById('app'),LP=window.LP,Preview=window.JahezGradePreview;
 if(!app||!LP||!Preview)return;
 var unitsForPage=LP.unitsOf(grade,subject,term);
 var noUnitSubject=page==='subject.html'&&grade!==5&&!unitsForPage.length&&!LP.unitsOf(grade,subject,term==='1'?'2':'1').length;

 /* Each Back action returns exactly one level, including direct URL entry. */
 var parentHref=page==='subject.html'?'grade.html?grade='+grade:
  page==='unit.html'?'subject.html?grade='+grade+'&subject='+encodeURIComponent(subject)+'&term='+term:
  'unit.html?grade='+grade+'&subject='+encodeURIComponent(subject)+'&unit='+unitNo+'&term='+term;
 body.setAttribute('data-back',parentHref);
 body.setAttribute('data-grade',String(grade));
 document.addEventListener('click',function(event){
  var link=event.target&&event.target.closest?event.target.closest('.om-top a'):null;
  if(!link||!/^‹?\s*رجوع/.test((link.textContent||'').trim()))return;
  event.preventDefault();event.stopImmediatePropagation();location.assign('./'+parentHref);
 },true);
 if(noUnitSubject)return;

 body.classList.add('jz-concept-grade','jz-g5-flow','g5-flow-page','lp');
 body.classList.add(page==='subject.html'?'g5-flow-subject':page==='unit.html'?'g5-flow-unit':'g5-flow-lesson');
 var gradeName=LP.GN[grade]||('الصف '+grade);
 var top=document.querySelector('.om-top');
 if(top){
  top.className='om-top concept-header';
  top.innerHTML='<a class="home-brand" href="./index.html"><span class="concept-brand-mark" aria-hidden="true">ج</span> جاهز للاختبارات</a>'
   +'<nav class="concept-nav" aria-label="التنقل الرئيسي"><a href="./index.html">الرئيسية</a><a href="./grade.html?grade='+grade+'">'+gradeName+'</a></nav>'
   +'<button class="jz-theme-toggle" id="jz-theme-toggle" type="button" aria-label="التبديل إلى النمط الحيوي" aria-pressed="false"><span class="jz-theme-icon" aria-hidden="true">✦</span><span class="jz-theme-label">النمط الحيوي</span></button>';
 }
 var hero=document.querySelector('.om-hero');if(hero)hero.remove();
 var main=document.querySelector('.om-content');if(main)main.classList.add('g5-flow-main');
 var wrapper=main&&main.querySelector('.c');if(wrapper)wrapper.classList.add('g5-flow-container');
 var crumb=app.querySelector('.lp-crumb'),title=app.querySelector('.lp-h1'),sub=app.querySelector('.lp-sub');
 if(crumb&&title&&sub){
  var intro=document.createElement('section');intro.className='g5-flow-intro';
  crumb.parentNode.insertBefore(intro,crumb);intro.appendChild(crumb);intro.appendChild(title);intro.appendChild(sub);
 }
 function addImage(row,src){
  if(!src||row.querySelector('.g5-flow-art'))return;
  var img=document.createElement('img');img.className='g5-flow-art';img.src=src;
  img.alt='';img.setAttribute('aria-hidden','true');img.loading='lazy';img.decoding='async';
  row.insertBefore(img,row.firstChild);
 }
 function addPlaceholder(row,label){
  if(!row||row.querySelector('.g5-flow-art'))return;
  var visual=document.createElement('span');visual.className='g5-flow-art g5-flow-art-placeholder';
  visual.setAttribute('aria-hidden','true');visual.textContent=String(label==null?'':label);
  row.insertBefore(visual,row.firstChild);
 }
 function addPastExamsEntry(){
  var hasPastExams=Array.isArray(window.ZAW)&&window.ZAW.some(function(r){return +r[0]===grade&&r[3]===subject;});
  var archive=document.createElement(hasPastExams?'a':'div');
  archive.className='lp-row g5-past-exams-entry';
  if(hasPastExams)archive.href='./past-exams.html#p/'+grade+'///'+encodeURIComponent(subject);
  archive.innerHTML='<span class="g5-past-exams-icon" aria-hidden="true">▤</span><span class="g5-past-exams-copy"><span class="t">الاختبارات السابقة</span><span class="p">'+(hasPastExams?'السنة والفصل والنماذج المتاحة':'لا توجد اختبارات سابقة لهذه المادة بعد')+'</span></span>';
  var list=app.querySelector('.lp-list');
  if(list&&list.parentNode)list.parentNode.insertBefore(archive,list.nextSibling);
 }
 if(page==='subject.html'){
  var units=unitsForPage,rows=app.querySelectorAll('.lp-list .lp-row');
  Array.prototype.forEach.call(rows,function(row,i){
   if(!units[i])return;
   var src=grade===5?Preview.firstImage(subject,units[i],term):Preview.firstImageFor(grade,subject,units[i],term);
   if(src)addImage(row,src);
   else if(grade>=6)addPlaceholder(row,units[i].u);
  });
  function loadArchive(){addPastExamsEntry();}
  if(Array.isArray(window.ZAW))loadArchive();
  else{var archiveIndex=document.createElement('script');archiveIndex.src='./shared/zaw.js';archiveIndex.onload=loadArchive;document.head.appendChild(archiveIndex);}

 }
 if(page==='unit.html'){
  var unit=unitsForPage.filter(function(x){return +x.u===unitNo;})[0]||unitsForPage[0];
  var rows=app.querySelectorAll('.lp-list .lp-row');
  Array.prototype.forEach.call(rows,function(row,i){
   if(!unit)return;
   if(grade===5){addImage(row,Preview.imageFor(subject,unit,i,term));return;}
   if(grade>=6&&grade<=8){
    var src=Preview.lessonImageFor(grade,subject,unit,i,term);
    if(src)addImage(row,src);else addPlaceholder(row,unit.u);
   }else if(grade>=9){
    var titleNode=row.querySelector('.t');
    if(titleNode&&!row.querySelector('.g5-lesson-number')){
     var number=document.createElement('span');number.className='g5-lesson-number';
     number.textContent=String(i+1).padStart(2,'0');row.insertBefore(number,titleNode);
    }
   }
  });
 }
 if(page==='lesson.html'){
  var unit=unitsForPage.filter(function(x){return +x.u===unitNo;})[0]||unitsForPage[0],lessonIndex=+(params.get('l')||0);
  var source=grade===5?(unit?Preview.imageFor(subject,unit,lessonIndex,term):''):(grade<=8&&unit?Preview.lessonImageFor(grade,subject,unit,lessonIndex,term):'');
  var first=app.querySelector('.lz'),heading=first&&first.querySelector('h3');
  var isSummary=heading&&/ملخص الدرس/.test(heading.textContent||'');
  var existing=isSummary&&first.querySelector('.lesson-summary-figure img');
  if(source&&existing){existing.src=source;}
  else if(source&&isSummary){
   var figure=document.createElement('figure');figure.className='lesson-summary-figure';
   var img=document.createElement('img');img.src=source;img.alt='';img.loading='lazy';img.decoding='async';img.setAttribute('aria-hidden','true');
   figure.appendChild(img);if(heading.nextSibling)first.insertBefore(figure,heading.nextSibling);else first.insertBefore(figure,first.firstChild);
  }
 }
 var saved='modern';try{var stored=localStorage.getItem('JZ_VISUAL_THEME_V1');if(stored==='energetic'||stored==='modern')saved=stored;}catch(e){}
 function applyTheme(theme,save){
  body.setAttribute('data-jz-theme',theme);
  var b=document.getElementById('jz-theme-toggle'),energetic=theme==='energetic';
  if(b){b.setAttribute('aria-pressed',energetic?'true':'false');b.setAttribute('aria-label',energetic?'التبديل إلى النمط الأكاديمي':'التبديل إلى النمط الحيوي');var label=b.querySelector('.jz-theme-label'),icon=b.querySelector('.jz-theme-icon');if(label)label.textContent=energetic?'النمط الأكاديمي':'النمط الحيوي';if(icon)icon.textContent=energetic?'◈':'✦';}
  var meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=energetic?'#4934b8':'#0f4c55';
  if(save){try{localStorage.setItem('JZ_VISUAL_THEME_V1',theme);}catch(e){}}
 }
 applyTheme(saved,false);
 var toggle=document.getElementById('jz-theme-toggle');
 if(toggle)toggle.addEventListener('click',function(){applyTheme(body.getAttribute('data-jz-theme')==='energetic'?'modern':'energetic',true);});
})();