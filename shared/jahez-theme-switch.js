/* User-controlled homepage theme preference. Defaults to Modern Academic. */
(function(){
  'use strict';
  var body=document.body;
  var button=document.getElementById('jz-theme-toggle');
  if(!body.classList.contains('jz')||!button)return;
  var label=button.querySelector('.jz-theme-label');
  var icon=button.querySelector('.jz-theme-icon');
  var key='JZ_VISUAL_THEME_V1';
  var theme='modern';
  try{
    var saved=localStorage.getItem(key);
    if(saved==='energetic'||saved==='modern')theme=saved;
  }catch(_){}
  function apply(next,save){
    theme=next==='energetic'?'energetic':'modern';
    body.setAttribute('data-jz-theme',theme);
    var energetic=theme==='energetic';
    button.setAttribute('aria-pressed',energetic?'true':'false');
    button.setAttribute('aria-label',energetic?'التبديل إلى النمط الأكاديمي':'التبديل إلى النمط الحيوي');
    if(label)label.textContent=energetic?'النمط الأكاديمي':'النمط الحيوي';
    if(icon)icon.textContent=energetic?'◈':'✦';
    var meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.setAttribute('content',energetic?'#4934b8':'#0f4c55');
    if(save){try{localStorage.setItem(key,theme);}catch(_){}}
  }
  apply(theme,false);
  button.addEventListener('click',function(){apply(theme==='modern'?'energetic':'modern',true);});
})();
