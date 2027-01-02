/* جاهز للاختبارات — التخصيص على كل صفحات التطبيق.
   اختيار واحد (الافتراضي / الأكاديمي / لون حرّ) يسري على كل صفحة ويُحفظ.
   يُحمَّل في رأس كل صفحة: يقرأ الاختيار ويضعه على <html> قبل أول رسم، ثم ينسخه على
   <body>، ويضيف زرّ «تخصيص» في الشريط العلوي إن لم يكن موجودًا.
   المفتاح الجديد JZ_PALETTE_V1، ويُقرأ معه المفتاح القديم JZ_VISUAL_THEME_V1
   (الذي تكتبه الصفحة الرئيسية المضمّنة في تطبيق أندرويد القديم) فيبقى متوافقًا. */
(function(){
  'use strict';
  var KEY='JZ_PALETTE_V1';
  var LEGACY='JZ_VISUAL_THEME_V1';
  var root=document.documentElement;

  function readState(){
    try{
      var raw=localStorage.getItem(KEY);
      if(raw){
        var s=JSON.parse(raw);
        if(s&&(s.mode==='academic'||s.mode==='custom'||s.mode==='default')){
          return {mode:s.mode,color:typeof s.color==='string'?s.color:'#0f766e'};
        }
      }
    }catch(_){}
    try{
      if(localStorage.getItem(LEGACY)==='energetic')return {mode:'academic',color:'#5141c8'};
    }catch(_){}
    return {mode:'default',color:'#0f766e'};
  }

  /* HSL → hex */
  function hsl(h,s,l){
    h=((h%360)+360)%360;s=Math.min(100,Math.max(0,s))/100;l=Math.min(100,Math.max(0,l))/100;
    var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,r,g,b;
    if(h<60){r=c;g=x;b=0}else if(h<120){r=x;g=c;b=0}else if(h<180){r=0;g=c;b=x}
    else if(h<240){r=0;g=x;b=c}else if(h<300){r=x;g=0;b=c}else{r=c;g=0;b=x}
    var to=v=>Math.round((v+m)*255).toString(16).padStart(2,'0');
    return '#'+to(r)+to(g)+to(b);
  }
  function hexToHsl(hex){
    var m=/^#?([0-9a-f]{6})$/i.exec(String(hex||'').trim());
    if(!m)return {h:174,s:60,l:30};
    var n=parseInt(m[1],16),r=((n>>16)&255)/255,g=((n>>8)&255)/255,b=(n&255)/255;
    var max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2,h=0,s=0;
    if(d){
      s=d/(1-Math.abs(2*l-1));
      if(max===r)h=60*(((g-b)/d)%6);else if(max===g)h=60*((b-r)/d+2);else h=60*((r-g)/d+4);
    }
    return {h:h,s:s*100,l:l*100};
  }
  /* لوحة كاملة من لون واحد: العمق، اللون الأساسي، الثانوي، الخلفيات، الحدود */
  function palette(color){
    var c=hexToHsl(color), h=c.h, s=Math.min(88,Math.max(38,c.s));
    return {
      '--jz-deep':hsl(h,s,20),'--jz-deep-2':hsl(h,s,14),
      '--jz-accent':hsl(h,s,Math.min(52,Math.max(34,c.l))),'--jz-accent-2':hsl(h+38,s,42),
      '--jz-accent-ink':hsl(h,s,36),'--jz-ink':hsl(h,26,16),
      '--jz-muted':hsl(h,13,54),'--jz-muted-2':hsl(h,12,62),
      '--jz-line':hsl(h,44,91),'--jz-line-2':hsl(h,44,88),'--jz-line-3':hsl(h,48,85),
      '--jz-line-4':hsl(h,50,82),'--jz-line-5':hsl(h,42,96),
      '--jz-paper':hsl(h,58,97),'--jz-tint':hsl(h,58,94),'--jz-tint-2':hsl(h,56,91),
      '--jz-tint-3':hsl(h,54,89),'--jz-tint-4':hsl(h,56,96),'--jz-tint-5':hsl(h,50,98),
      '--jz-tint-6':hsl(h,52,88),'--jz-arrow':hsl(h,42,76),
      '--jz-gold':hsl(40,92,64),'--jz-gold-2':hsl(38,92,56),'--jz-gold-3':hsl(40,86,52),
      '--jz-coral':hsl(345,88,68),'--jz-focus':hsl(28,96,58),
      '--jz-shadow':'0 18px 48px hsla('+Math.round(h)+','+Math.round(s)+'%,32%,.14)'
    };
  }

  var state=readState();
  function metaColor(v){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',v);}
  function apply(next,save){
    state={mode:next.mode==='academic'||next.mode==='custom'?next.mode:'default',
           color:/^#[0-9a-f]{6}$/i.test(next.color||'')?next.color:'#0f766e'};
    var themed=state.mode!=='default';
    ['--jz-deep','--jz-deep-2','--jz-accent','--jz-accent-2','--jz-accent-ink','--jz-ink','--jz-muted','--jz-muted-2','--jz-line','--jz-line-2','--jz-line-3','--jz-line-4','--jz-line-5','--jz-paper','--jz-tint','--jz-tint-2','--jz-tint-3','--jz-tint-4','--jz-tint-5','--jz-tint-6','--jz-arrow','--jz-gold','--jz-gold-2','--jz-gold-3','--jz-coral','--jz-focus','--jz-shadow'].forEach(function(k){root.style.removeProperty(k);});
    if(themed){
      root.setAttribute('data-jz-theme','energetic');
      if(document.body)document.body.setAttribute('data-jz-theme','energetic');
      if(state.mode==='custom'){
        var vars=palette(state.color);
        Object.keys(vars).forEach(function(k){root.style.setProperty(k,vars[k]);});
        metaColor(vars['--jz-deep']);
      }else{
        metaColor('#4934b8');
      }
    }else{
      root.removeAttribute('data-jz-theme');
      if(document.body)document.body.removeAttribute('data-jz-theme');
      metaColor('#0f4c55');
    }
    var button=document.getElementById('jz-theme-toggle');
    if(button){
      var label=button.querySelector('.jz-theme-label');
      if(label)label.textContent='تخصيص';
      button.setAttribute('aria-label','تخصيص الألوان');
      button.setAttribute('aria-pressed',themed?'true':'false');
    }
    if(save){
      try{
        localStorage.setItem(KEY,JSON.stringify(state));
        localStorage.setItem(LEGACY,state.mode==='default'?'modern':'energetic');
      }catch(_){}
      document.dispatchEvent(new CustomEvent('jz-palette',{detail:state}));
    }
  }
  apply(state,false);

  var CSS=''
   +'.jz-pal-veil{position:fixed;inset:0;background:rgba(12,20,30,.45);z-index:9998;display:flex;align-items:flex-end;justify-content:center}'
   +'.jz-pal{width:100%;max-width:520px;background:#fff;color:#1c2a2e;border-radius:18px 18px 0 0;padding:16px 16px 22px;direction:rtl;text-align:right;font:15px/1.6 "Noto Kufi Arabic",system-ui,Tahoma,sans-serif;box-shadow:0 -10px 40px rgba(0,0,0,.25)}'
   +'.jz-pal h2{margin:0 0 4px;font-size:17px}'
   +'.jz-pal p{margin:0 0 12px;font-size:12.5px;color:#5b7271}'
   +'.jz-pal-row{display:flex;align-items:center;gap:10px;border:1px solid #dfe6e6;border-radius:14px;padding:11px 13px;margin:0 0 9px;cursor:pointer;background:#fff}'
   +'.jz-pal-row.on{border-color:#5141c8;background:#f6f4ff}'
   +'.jz-pal-dot{width:30px;height:30px;border-radius:9px;flex:none;border:1px solid rgba(0,0,0,.08)}'
   +'.jz-pal-row b{display:block;font-size:14px}.jz-pal-row small{display:block;font-size:11.5px;color:#5b7271}'
   +'.jz-pal input[type=color]{width:44px;height:34px;border:1px solid #dfe6e6;border-radius:9px;background:#fff;padding:2px;margin-inline-start:auto}'
   +'.jz-pal-close{width:100%;margin-top:6px;padding:12px;border:0;border-radius:12px;background:#0f4c55;color:#fff;font:700 15px system-ui,sans-serif}'
   +'.jz-pal-swatches{display:flex;gap:8px;margin:2px 0 12px;flex-wrap:wrap}'
   +'.jz-pal-swatches button{width:38px;height:38px;border-radius:11px;border:2px solid #fff;box-shadow:0 0 0 1px #dfe6e6;cursor:pointer}';

  function sheet(){
    if(document.getElementById('jz-pal-veil'))return;
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    var veil=document.createElement('div');veil.className='jz-pal-veil';veil.id='jz-pal-veil';
    var box=document.createElement('div');box.className='jz-pal';
    var swatches=['#0f766e','#5141c8','#1f6feb','#b4451f','#2f7d32','#7a2f6b'].map(function(c){
      return '<button type="button" data-color="'+c+'" style="background:'+c+'" aria-label="'+c+'"></button>';
    }).join('');
    box.innerHTML='<h2>تخصيص المظهر</h2><p>يُطبَّق على كل الصفحات ويُحفظ على جهازك.</p>'
      +'<div class="jz-pal-row'+(state.mode==='default'?' on':'')+'" data-mode="default"><span class="jz-pal-dot" style="background:linear-gradient(135deg,#0f4c55,#f9f5eb)"></span><span><b>الافتراضي</b><small>الكريمي والأخضر الحالي</small></span></div>'
      +'<div class="jz-pal-row'+(state.mode==='academic'?' on':'')+'" data-mode="academic"><span class="jz-pal-dot" style="background:linear-gradient(135deg,#30266f,#5141c8)"></span><span><b>النمط الأكاديمي</b><small>البنفسجي والأزرق</small></span></div>'
      +'<div class="jz-pal-row'+(state.mode==='custom'?' on':'')+'" data-mode="custom"><span class="jz-pal-dot" style="background:'+state.color+'"></span><span><b>لوني</b><small>اختر لونًا فتُبنى منه كل الألوان</small></span><input type="color" value="'+state.color+'" aria-label="اختر لونًا"></div>'
      +'<div class="jz-pal-swatches">'+swatches+'</div>'
      +'<button class="jz-pal-close" type="button">تم</button>';
    veil.appendChild(box);document.body.appendChild(veil);
    function close(){veil.remove();}
    veil.addEventListener('click',function(e){if(e.target===veil)close();});
    box.querySelector('.jz-pal-close').addEventListener('click',close);
    box.querySelectorAll('[data-mode]').forEach(function(row){
      row.addEventListener('click',function(e){
        var mode=row.getAttribute('data-mode');
        if(mode==='custom'){
          var input=row.querySelector('input[type=color]');
          apply({mode:'custom',color:input.value},true);
        }else{
          apply({mode:mode,color:state.color},true);
        }
        refresh();
      });
    });
    box.querySelectorAll('[data-color]').forEach(function(b){
      b.addEventListener('click',function(){
        var c=b.getAttribute('data-color');
        box.querySelector('input[type=color]').value=c;
        apply({mode:'custom',color:c},true);refresh();
      });
    });
    var input=box.querySelector('input[type=color]');
    input.addEventListener('input',function(){apply({mode:'custom',color:input.value},true);});
    function refresh(){
      box.querySelectorAll('[data-mode]').forEach(function(r){
        r.classList.toggle('on',r.getAttribute('data-mode')===state.mode);
      });
      var dot=box.querySelector('[data-mode="custom"] .jz-pal-dot');
      if(dot)dot.style.background=state.color;
    }
  }

  function mount(){
    var body=document.body;
    if(!body)return;
    /* الصفحات القديمة المضمّنة في تطبيق أندرويد لا تربط ورقة المظهر؛ نضمنها من هنا. */
    try{
      var hasCss=false,links=document.querySelectorAll('link[rel="stylesheet"]');
      for(var i=0;i<links.length;i++){if((links[i].href||'').indexOf('jahez-themes.css')>=0){hasCss=true;break;}}
      if(!hasCss){
        var cs=document.currentScript&&document.currentScript.src?new URL('jahez-themes.css',document.currentScript.src).href:'./shared/jahez-themes.css?v=b7d31e04';
        var l=document.createElement('link');l.rel='stylesheet';l.href=cs;document.head.appendChild(l);
      }
    }catch(_){}
    if(state.mode!=='default')body.setAttribute('data-jz-theme','energetic');
    var button=document.getElementById('jz-theme-toggle');
    if(!button){
      var host=document.querySelector('.om-top')||document.querySelector('.pp-top');
      if(host){
        button=document.createElement('button');
        button.type='button';button.className='jz-theme-toggle';button.id='jz-theme-toggle';
        button.innerHTML='<span class="jz-theme-icon" aria-hidden="true">◐</span><span class="jz-theme-label">تخصيص</span>';
        var brand=host.querySelector('.om-brand')||host.querySelector('.pp-brand');
        if(brand&&brand.nextSibling)host.insertBefore(button,brand.nextSibling);else host.appendChild(button);
      }
    }
    if(button&&!button.dataset.jzPalWired){
      button.dataset.jzPalWired='1';
      button.addEventListener('click',function(e){e.preventDefault();sheet();});
    }
    apply(state,false);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
  window.addEventListener('storage',function(e){
    if(e.key===KEY||e.key===LEGACY){state=readState();apply(state,false);}
  });
  window.JZPalette={get:function(){return {mode:state.mode,color:state.color};},set:function(mode,color){apply({mode:mode,color:color},true);}};
})();
