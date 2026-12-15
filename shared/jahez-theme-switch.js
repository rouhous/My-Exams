/* جاهز للاختبارات — النمط الأكاديمي على كل صفحات التطبيق.
   يُحمَّل في رأس كل صفحة، فيقرأ التفضيل ويضعه على <html> قبل أول رسم (بلا وميض)،
   ثم ينسخه على <body> ويضيف زرّ التبديل في الشريط العلوي إن لم يكن موجودًا.
   المفتاح واحد لكل الصفحات: localStorage['JZ_VISUAL_THEME_V1'] = 'energetic' | 'modern'. */
(function(){
  'use strict';
  var KEY='JZ_VISUAL_THEME_V1';
  var root=document.documentElement;
  function read(){
    try{
      var saved=localStorage.getItem(KEY);
      if(saved==='energetic'||saved==='modern')return saved;
    }catch(_){}
    return 'modern';
  }
  var theme=read();
  function paint(next,save){
    theme=next==='energetic'?'energetic':'modern';
    var energetic=theme==='energetic';
    root.setAttribute('data-jz-theme',theme);
    if(document.body)document.body.setAttribute('data-jz-theme',theme);
    var meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.setAttribute('content',energetic?'#4934b8':'#0f4c55');
    var button=document.getElementById('jz-theme-toggle');
    if(button){
      button.setAttribute('aria-pressed',energetic?'true':'false');
      button.setAttribute('aria-label',energetic?'التبديل إلى النمط الأكاديمي':'التبديل إلى النمط الحيوي');
      var label=button.querySelector('.jz-theme-label');
      if(label)label.textContent=energetic?'النمط الأكاديمي':'النمط الحيوي';
      var icon=button.querySelector('.jz-theme-icon');
      if(icon)icon.textContent=energetic?'◈':'✦';
    }
    if(save){try{localStorage.setItem(KEY,theme);}catch(_){}}
  }
  paint(theme,false);

  function mount(){
    var body=document.body;
    if(!body)return;
    body.setAttribute('data-jz-theme',theme);
    {
      var button=document.getElementById('jz-theme-toggle');
      if(!button){
        var host=document.querySelector('.om-top')||document.querySelector('.pp-top');
        if(host){
          button=document.createElement('button');
          button.type='button';
          button.className='jz-theme-toggle';
          button.id='jz-theme-toggle';
          button.innerHTML='<span class="jz-theme-icon" aria-hidden="true"></span><span class="jz-theme-label"></span>';
          var brand=host.querySelector('.om-brand')||host.querySelector('.pp-brand');
          if(brand&&brand.nextSibling)host.insertBefore(button,brand.nextSibling);
          else host.appendChild(button);
        }
      }
      if(button&&!button.dataset.jzThemeWired){
        button.dataset.jzThemeWired='1';
        button.addEventListener('click',function(){paint(theme==='modern'?'energetic':'modern',true);});
      }
    }
    paint(theme,false);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);
  else mount();

  window.addEventListener('storage',function(event){
    if(event.key===KEY){theme=read();paint(theme,false);}
  });
  window.JZTheme={get:function(){return theme;},set:function(next){paint(next,true);}};
})();
