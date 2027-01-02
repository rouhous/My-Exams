#!/usr/bin/env python3
"""يجعل ملفات A4 التفاعلية تناسب عرض الهاتف: ميتا viewport + تصغير كل .page إلى عرض الشاشة.
   يُشغَّل مرة على كل ملف؛ لا يكرّر نفسه.

   python3 scripts/mobile-fit-shim.py review/g6-science-interactive.html review/g6-science-t/t*.html
"""
import sys

SHIM = '''<meta name="viewport" content="width=device-width, initial-scale=1">
<script id="mex-mobile-fit">
/* ملاءمة الهاتف: صفحات A4 بعرض ٧٩٤ بكسل تُصغَّر إلى عرض الشاشة بدل أن تُقطع */
(function(){
  function fit(){
    var vw=document.documentElement.clientWidth||window.innerWidth;
    var k=Math.min(1, vw/794);
    var pgs=document.querySelectorAll('.page');
    for(var i=0;i<pgs.length;i++){ pgs[i].style.zoom=k; }
    document.documentElement.style.overflowX='hidden';
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fit); else fit();
  window.addEventListener('resize',fit); window.addEventListener('load',fit);
})();
</script>
'''

for path in sys.argv[1:]:
    s = open(path, encoding='utf-8').read()
    if 'mex-mobile-fit' in s:
        print('skip (already):', path); continue
    if '<meta charset="utf-8">' not in s:
        print('SKIP (no charset anchor):', path); continue
    s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + SHIM, 1)
    open(path, 'w', encoding='utf-8').write(s)
    print('shim added:', path)
