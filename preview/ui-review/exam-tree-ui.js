(function(){
'use strict';
var TREE_URL='/preview/ui-review/site-tree.json', LIST_URL='/preview/ui-review/papers-list.js';
var TYPES={}, TREE=null, PAPERS=null, ALL=[];
/* الفصل الثاني مجمّد: عُقده تبقى في data/site-tree.json ولا تظهر في أي واجهة. */
var HIDDEN_TERMS=[2];
function termVisible(t){return HIDDEN_TERMS.indexOf(Number(t))<0;}
function visibleTerms(s){return (s.terms||[]).filter(function(t){return termVisible(t.t);});}
function el(tag,cls,txt){var n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function link(href,cls,txt){var n=el('a',cls,txt);n.href=href;return n;}
function loadScript(src){return new Promise(function(resolve,reject){var s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=function(){reject(new Error('تعذر تحميل قائمة الاختبارات'));};document.head.appendChild(s);});}
function readData(){return fetch(TREE_URL,{cache:'no-store'}).then(function(r){if(!r.ok)throw Error('تعذر تحميل شجرة الموقع');return r.json();}).then(function(t){TREE=t;(t.types||[]).forEach(function(x){TYPES[x.k]=x.ar;});return loadScript(LIST_URL);}).then(function(){PAPERS=window.PAPERS_LIST||{};});}
function collect(){var seen=Object.create(null),duplicates=[],invalid=[],orphans=[],count=0,listCount=0,malformed=0,treeKeys=Object.create(null);
 (TREE.grades||[]).forEach(function(g){(g.subjects||[]).forEach(function(sub){(sub.terms||[]).forEach(function(tm){treeKeys[String(g.g)+'||'+sub.s+'||'+String(tm.t)]=true;});});});
 Object.keys(PAPERS).forEach(function(g){Object.keys(PAPERS[g]||{}).forEach(function(sub){Object.keys(PAPERS[g][sub]||{}).forEach(function(tm){var arr=PAPERS[g][sub][tm];if(!Array.isArray(arr))return;arr.forEach(function(p){listCount++;if(!p||typeof p.i!=='string'||!p.i){malformed++;return;}if(seen[p.i]){duplicates.push(p.i);return;}seen[p.i]=1;if(!treeKeys[String(g)+'||'+sub+'||'+String(tm)]){orphans.push(p.i);return;}var grade=(TREE.grades||[]).find(function(x){return String(x.g)===String(g);});if(!grade){orphans.push(p.i);return;}if(!Object.prototype.hasOwnProperty.call(TYPES,p.ty))invalid.push(p.i);ALL.push({grade:Number(g),gradeName:grade.ar,subject:sub,term:String(tm),paper:p});count++;});});});});
 return {count:count,listCount:listCount,duplicates:duplicates,invalid:invalid,orphans:orphans,malformed:malformed,match:count===listCount&&duplicates.length===0&&orphans.length===0&&malformed===0};
}
function renderHome(audit){var host=document.getElementById('jahez-tree-home');if(!host)return;host.innerHTML='';host.className='et-home-grade-grid';
 (TREE.grades||[]).forEach(function(g){var n=link('/preview/ui-review/grade.html?grade='+encodeURIComponent(g.g),'et-home-grade');n.appendChild(el('b',null,String(g.g).padStart(2,'0')));n.appendChild(el('span',null,g.ar));n.appendChild(el('small',null,(g.subjects||[]).length+' مواد مسجلة في الشجرة'));host.appendChild(n);});
 var counter=document.getElementById('jahez-total-count');if(counter)counter.textContent=String(audit.listCount);
 var note=document.getElementById('jahez-data-status');if(note){note.textContent='اختبارات القائمة: '+audit.listCount+'؛ البطاقات التي ستُعرض: '+audit.count+'؛ '+(audit.match?'العددان متطابقان.':'فشل المطابقة: لم تُحذف أي بيانات لإخفاء الفرق.');note.className='et-data-status '+(audit.match?'et-pass':'et-fail');}
}
function renderGrade(audit){var root=document.getElementById('jahez-grade-app');if(!root)return;
 var q=new URLSearchParams(location.search),num=Number(q.get('grade')),g=(TREE.grades||[]).find(function(x){return Number(x.g)===num;});
 root.innerHTML='';if(!g){root.appendChild(el('div','et-empty','لم يُعثر على هذا الصف في شجرة الموقع.'));return;}
 var page=el('div','et-page'),crumb=el('nav','et-breadcrumb');crumb.setAttribute('aria-label','مسار التنقل');crumb.appendChild(link('/preview/ui-review/index.html','', 'الرئيسية'));crumb.appendChild(el('span',null,'←'));crumb.appendChild(el('span',null,g.ar));page.appendChild(crumb);
 var hero=el('header','et-hero');hero.appendChild(el('h1',null,g.ar));hero.appendChild(el('p',null,'اختر المادة والفصل من أدوات التصفية، أو استعرض الاختبارات المتاحة في هذه الصفحة.'));var stats=el('div','et-stats');var gradePapers=ALL.filter(function(x){return Number(x.grade)===num&&termVisible(x.term);});stats.appendChild(stat(gradePapers.length,'اختبارًا في هذا الصف'));stats.appendChild(stat((g.subjects||[]).length,'مادة في الشجرة'));stats.appendChild(stat(audit.listCount,'اختبارًا في قائمة الموقع'));hero.appendChild(stats);page.appendChild(hero);
 var filters=el('section','et-filters');filters.setAttribute('aria-label','تصفية الاختبارات');
 var subject=selectField('المادة','كل المواد'),term=selectField('الفصل','كل الفصول'),type=selectField('نوع الاختبار','كل الأنواع');
 (g.subjects||[]).forEach(function(s){if(visibleTerms(s).length||!(s.terms||[]).length)addOption(subject.select,s.s,s.s);});
 (g.subjects||[]).forEach(function(s){visibleTerms(s).forEach(function(t){var v=s.s+'||'+t.t;addOption(term.select,v,s.s+' — الفصل '+t.t);});});
 (TREE.types||[]).forEach(function(t){addOption(type.select,t.k,t.ar);});
 filters.appendChild(subject.wrap);filters.appendChild(term.wrap);filters.appendChild(type.wrap);page.appendChild(filters);
 var head=el('div','et-results-head');head.appendChild(el('h2',null,'الاختبارات'));var resultCount=el('span','et-results-count','');head.appendChild(resultCount);page.appendChild(head);
 var results=el('div','et-results');page.appendChild(results);
 function draw(){results.innerHTML='';var sVal=subject.select.value,tVal=term.select.value,ty=type.select.value;var visibleNodes=0,shown=0;
 (g.subjects||[]).forEach(function(s){if(sVal&&s.s!==sVal)return;if(!(s.terms||[]).length){visibleNodes++;var emptySubject=el('section','et-node');emptySubject.appendChild(el('h3',null,s.s));emptySubject.appendChild(el('div','et-empty','لا توجد فصول مسجلة لهذه المادة في شجرة الموقع.'));results.appendChild(emptySubject);return;}visibleTerms(s).forEach(function(tm){var nodeKey=s.s+'||'+tm.t;if(tVal&&nodeKey!==tVal)return;visibleNodes++;var papers=gradePapers.filter(function(x){return x.subject===s.s&&String(x.term)===String(tm.t)&&(!ty||x.paper.ty===ty);});
 var box=el('section','et-node'),nh=el('div','et-node-head');nh.appendChild(el('h3',null,s.s+' — الفصل '+tm.t));nh.appendChild(el('span','et-node-meta',papers.length+' اختبار'));nh.appendChild(link('./subject.html?grade='+encodeURIComponent(g.g)+'&subject='+encodeURIComponent(s.s),'et-node-subject','صفحة المادة: مراجعة · تدريب · اختبارات'));var trainHref=(typeof window.JAHEZ_TRAIN_URL==='function')?window.JAHEZ_TRAIN_URL(s.s,g.g):'';if(trainHref)nh.appendChild(link(trainHref,'et-node-train','تدريب · اختبارات سابقة'));box.appendChild(nh);
 if(!papers.length){box.appendChild(el('div','et-empty','لا توجد اختبارات مسجلة لهذه المادة في هذا الفصل'+(ty?' بهذا النوع المحدد.':' حاليًا.')));}
 else{var grid=el('div','et-paper-grid');papers.forEach(function(item){var p=item.paper,a=link('./paper.html?paper='+encodeURIComponent(p.i),'et-paper');a.appendChild(el('div','et-paper-title',p.t));var meta=el('div','et-paper-meta');meta.appendChild(el('span','et-tag et-kind',TYPES[p.ty]||'نوع غير معروف'));meta.appendChild(el('span','et-tag',g.ar));meta.appendChild(el('span','et-tag',s.s));meta.appendChild(el('span','et-tag','الفصل '+tm.t));meta.appendChild(el('span','et-tag',String(p.m)+' درجة'));a.appendChild(meta);grid.appendChild(a);shown++;});box.appendChild(grid);}
 results.appendChild(box);
 });});
 if(!visibleNodes)results.appendChild(el('div','et-empty','لا توجد عقد مطابقة للتصفية المحددة في شجرة هذا الصف.'));
 resultCount.textContent='البطاقات المعروضة الآن: '+shown+'؛ إجمالي بطاقات الصف: '+gradePapers.length+'؛ إجمالي القائمة: '+audit.listCount;
 }
 subject.select.addEventListener('change',function(){term.select.value='';draw();});
 term.select.addEventListener('change',draw);type.select.addEventListener('change',draw);draw();
 if(!(g.subjects||[]).length)results.appendChild(el('div','et-empty','لا توجد مواد مسجلة لهذا الصف في شجرة الموقع.'));
 if(!audit.match||audit.invalid.length){var warn=el('div','et-warning','فشل مطابقة بيانات الاختبارات: القائمة تضم '+audit.listCount+' اختبارًا، والبطاقات المرتبطة بالشجرة '+audit.count+'. المعرّفات المكررة: '+audit.duplicates.length+'؛ الاختبارات خارج الشجرة: '+audit.orphans.length+'؛ السجلات بلا معرّف: '+audit.malformed+'؛ الأنواع غير المعروفة: '+audit.invalid.length+'. لم تُحذف السجلات لإخفاء الاختلاف.');page.insertBefore(warn,filters);}
 root.appendChild(page);
}
function stat(value,label){var n=el('div','et-stat');n.appendChild(el('b',null,String(value)));n.appendChild(document.createTextNode(label));return n;}
function selectField(label,first){var wrap=el('label','et-field',label),select=el('select');addOption(select,'',first);wrap.appendChild(select);return {wrap:wrap,select:select};}
function addOption(select,value,label){var o=el('option',null,label);o.value=value;select.appendChild(o);}
document.addEventListener('DOMContentLoaded',function(){readData().then(function(){var audit=collect();renderHome(audit);renderGrade(audit);}).catch(function(err){['jahez-tree-home','jahez-grade-app'].forEach(function(id){var n=document.getElementById(id);if(n)n.textContent=err.message+'؛ يرجى تحديث الصفحة لاحقًا.';});});});
})();