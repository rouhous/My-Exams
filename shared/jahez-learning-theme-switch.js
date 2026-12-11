/* Theme switcher for Grades 5–6. Uses the same local preference as the homepage. */
(function(){
  'use strict';
  var body=document.body;
  var button=document.getElementById('jz-learning-theme-toggle');
  if(!body||!button)return;
  var label=button.querySelector('.jz-learning-theme-label');
  var icon=button.querySelector('.jz-learning-theme-icon');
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
