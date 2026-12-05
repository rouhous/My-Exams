
function sp(t){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
document.addEventListener('click',function(e){
 var v=e.target.closest('[data-say]');if(v){sp(v.getAttribute('data-say'));}
 var t=e.target.closest('.bt');if(t){document.querySelectorAll('.bt').forEach(x=>x.classList.remove('on'));document.querySelectorAll('.tp').forEach(x=>x.classList.remove('on'));t.classList.add('on');document.getElementById(t.getAttribute('data-t')).classList.add('on');window.scrollTo({top:0,behavior:'smooth'})}
});
