
function sp(t){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
document.addEventListener('click',function(e){
 var v=e.target.closest('[data-say]');if(v){sp(v.getAttribute('data-say'));}
 var t=e.target.closest('.tab');if(t){var g=t.parentElement.getAttribute('data-g');
  document.querySelectorAll('.tabs[data-g="'+g+'"]>.tab').forEach(x=>x.classList.remove('on'));
  document.querySelectorAll('.pane[data-grp="'+g+'"]').forEach(x=>x.classList.remove('on'));
  t.classList.add('on');document.querySelector('.pane[data-p="'+t.getAttribute('data-p')+'"]').classList.add('on');}
 var d=e.target.closest('.done');if(d){var id=d.getAttribute('data-id');var k='rev-done';var s=JSON.parse(localStorage.getItem(k)||'{}');s[id]=!s[id];localStorage.setItem(k,JSON.stringify(s));paint();}
});
function paint(){var s={};try{s=JSON.parse(localStorage.getItem('rev-done')||'{}')}catch(e){}
 document.querySelectorAll('.done').forEach(b=>{var on=s[b.getAttribute('data-id')];b.textContent=on?'✓ تمت المراجعة':'☐ علّم الوحدة كمراجَعة';b.classList.toggle('off',!on);
  var u=b.closest('details');if(u){var c=u.querySelector('.ck');if(c)c.textContent=on?'✓':''}});
 var h=document.getElementById('prog');if(h){var n=document.querySelectorAll('.done').length,m=0;document.querySelectorAll('.done').forEach(b=>{if(s[b.getAttribute('data-id')])m++});h.textContent='تقدّمك: '+m+' / '+n+' وحدة'}}
paint();
