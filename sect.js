const p=require('puppeteer');
(async()=>{
const b=await p.launch({args:['--no-sandbox']});const pg=await b.newPage();
await pg.setViewport({width:390,height:900,deviceScaleFactor:2});
await pg.goto(process.argv[2],{waitUntil:'networkidle0'});
await new Promise(r=>setTimeout(r,800));
const box=await pg.evaluate((txt)=>{const hs=[...document.querySelectorAll('h2,h3,.sec-title,.section-title')];const el=hs.find(h=>h.textContent.includes(txt));if(!el)return null;const sec=el.closest('section,div.sec,.card')||el.parentElement;const r=sec.getBoundingClientRect();return {x:0,y:r.top+scrollY,w:390,h:Math.min(r.height,2400)};},process.argv[4]);
if(!box){console.log('notfound');await b.close();return;}
await pg.screenshot({path:process.argv[3],clip:{x:box.x,y:box.y,width:box.w,height:box.h},captureBeyondViewport:true});
console.log('shot h='+Math.round(box.h));
await b.close();})();
