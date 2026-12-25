/* My Exams offline router v4. Supports MP3 range requests and previous exam media caches. */
const SHELL_CACHE='my-exams-shell-v234', MEDIA_CACHE='my-exams-media-v8';
const SAVED_PAPERS='my-exams-downloaded-papers-v1';
const SHELL=['manifest.webmanifest','shared/icons/icon-192.png','shared/icons/icon-512.png','shared/icons/apple-touch-icon.png','shared/ministry-exam.css','shared/ministry-exam.js','shared/ministry/logo_ceam.png','shared/ministry/logo_ministry.png','shared/ministry/emblem.jpg','shared/journey-results.js','shared/home-grades.js','shared/grade-lock.js','shared/exam-pages.js','shared/exam-pages.css','shared/mixed-exam-links.js','mixed-exams/index.html','mixed-exams/assemble.js','mixed-exams/paper.js','mixed-exams/paper.css','mixed-exams/ministry59.css','./','index.html','past-exams.html','results.html','revision/g5','revision/g6','revision/g7','revision/g8','revision/g9','revision/g10','revision/g11','revision/g12','revision/style.css','shared/jahez-nav.js','shared/jahez-app.css','shared/past-exams.js','shared/zaw.js','shared/zseg.js','shared/resume.js','shared/icons/jahez-icon-256.png','exams.html','grade-skills.html','grade12-skills.html','shared/grade-catalogue.js','shared/oman-theme.css','shared/assessment-theme.css','shared/oman-hero.svg','shared/oman-hero.webp','grade9/index.html','grade9/data.js','grade9/natural_audio.js','grade9/natural_player.js','grades5-6/index.html','grades5-6/offline_controller.js','grades5-6/activities.json','grades7-8/index.html','grades7-8/offline_controller.js','grades7-8/activities.json','shared/exam-tools.js','shared/exam-tools.css','shared/reading-split.css','shared/reading-split.js','shared/short-answer-marking.js','shared/data-charts.js','shared/learning-feedback.js','upper-grades-practice.html','counter.html','grade10/index.html','grade10/data.json','grade10/units/paper-a-preview.html','grade10/units/unit1-paper-a.json','grade10/units/unit1-listening1-original-draft.json','grade10/units/unit1-listening2-original-draft.json','grade10/units/audio/manifest.json','grade10/units/paper-b-preview.html','grade10/units/unit2-paper-b.json','grade10/units/unit2-listening1-original-draft.json','grade10/units/unit2-listening2-original-draft.json','grade10/units/paper-c-preview.html','grade10/units/unit3-paper-c.json','grade10/units/unit3-listening1-original-draft.json','grade10/units/unit3-listening2-original-draft.json','grade10/units/paper-d-preview.html','grade10/units/unit4-paper-d.json','grade10/units/unit4-listening1-original-draft.json','grade10/units/unit4-listening2-original-draft.json','grade10/units/comprehensive-1-preview.html','grade10/units/comprehensive-1-paper.json','grade10/units/comprehensive-2-preview.html','grade10/units/comprehensive-2-paper.json','grade10/units/final-2-preview.html','grade10/units/final-3-preview.html','grade10/units/final2/paper.json','grade10/units/final2/listening1.json','grade10/units/final2/listening2.json','grade10/units/final2/manifest.json','grade10/units/final3/paper.json','grade10/units/final3/listening1.json','grade10/units/final3/listening2.json','grade10/units/final3/manifest.json','grade11/core/units/paper-a-preview.html','grade11/core/units/unit1-paper-a.json','grade11/core/units/unit1-listening1-original-draft.json','grade11/core/units/unit1-listening2-original-draft.json','grade11/core/units/paper-c-preview.html','grade11/core/units/unit3-paper-c.json','grade11/core/units/unit3-listening1-original-draft.json','grade11/core/units/unit3-listening2-original-draft.json','grade11/core/units/paper-d-preview.html','grade11/core/units/unit4-paper-d.json','grade11/core/units/unit4-listening1-original-draft.json','grade11/core/units/unit4-listening2-original-draft.json','grade12/core/units/paper-c-preview.html','grade12/core/units/unit3-paper-c.json','grade12/core/units/unit3-listening1-original-draft.json','grade12/core/units/unit3-listening2-original-draft.json','grade12/core/units/paper-d-preview.html','grade12/core/units/unit4-paper-d.json','grade12/core/units/unit4-listening1-original-draft.json','grade12/core/units/unit4-listening2-original-draft.json','grade12/core/units/paper-a-preview.html','grade12/core/units/paper-b-preview.html','grade12/core/units/unit2-paper-b.json','grade12/core/units/unit2-listening1-original-draft.json','grade12/core/units/unit2-listening2-original-draft.json','grade12/core/units/unit2-reading2-original-draft.json','grade12/core/units/unit2-reading3-original-draft.json','grade12/core/units/unit2-supporting-sections.json','grade12/core/units/unit1-paper-a.json','grade12/core/units/unit1-listening1-original-draft.json','grade12/core/units/unit1-listening2-original-draft.json','grade11/core/units/paper-b-preview.html','grade11/core/units/unit2-paper-b.json','grade11/core/units/unit2-listening1-original-draft.json','grade11/core/units/unit2-listening2-original-draft.json','grade11/elective/units/paper-a-preview.html','grade11/elective/units/paper-c-preview.html','grade11/elective/units/unit3-listening1-original-draft.json','grade11/elective/units/unit3-listening2-original-draft.json','grade11/elective/units/unit3-reading1-original-draft.json','grade11/elective/units/unit3-reading2-original-draft.json','grade11/elective/units/unit3-writing-original-draft.json','grade11/elective/units/paper-d-preview.html','grade11/elective/units/unit4-listening1-original-draft.json','grade11/elective/units/unit4-listening2-original-draft.json','grade11/elective/units/unit4-reading1-original-draft.json','grade11/elective/units/unit4-reading2-original-draft.json','grade11/elective/units/unit4-writing-original-draft.json','grade11/elective/units/paper-b-preview.html','grade11/elective/units/unit2-listening1-original-draft.json','grade11/elective/units/unit2-listening2-original-draft.json','grade11/elective/units/unit2-reading1-original-draft.json','grade11/elective/units/unit2-reading2-original-draft.json','grade11/elective/units/unit2-writing-original-draft.json','grade11/elective/units/unit1-reading1-original-draft.json','grade11/elective/units/unit1-reading2-original-draft.json','grade11/elective/units/unit1-writing-original-draft.json','grade11/elective/units/unit1-listening1-original-draft.json','grade11/elective/units/unit1-listening2-original-draft.json','targeted_units/full_papers.json','grade9/unit-exams/index.html','grade9/unit-exams/models.json','grade9/unit-exams/audio/manifest.json','grade9/unit-remediation/index.html','grade9/unit-remediation/units.json','tasks_5_to_9_corrected.json','higher_grades_corrected.json','grade12/elective/units/unit1-listening1-original-draft.json','grade12/elective/units/unit1-listening2-original-draft.json','grade12/elective/units/paper-a-preview.html','grade12/elective/units/paper-b-preview.html','grade12/elective/units/paper-c-preview.html','grade12/elective/units/paper-d-preview.html','grade12/elective/units/comprehensive-1-preview.html','grade12/elective/units/comprehensive-2-preview.html','grade12/elective/units/unit1-reading1-original-draft.json','grade12/elective/units/unit1-reading2-original-draft.json','grade12/elective/units/unit1-writing-original-draft.json','FINAL_RELEASE_AUDIT_2026-11-14.json','EXAM_INVENTORY_2026-11-14.json','MEDIA_STATUS_2026-11-14.json','GRADE9_LISTENING_IMAGE_VISUAL_REVIEW_2026-11-14.json','grade12/elective/units/unit2-listening1-original-draft.json','grade12/elective/units/unit2-listening2-original-draft.json','grade12/elective/units/unit2-reading1-original-draft.json','grade12/elective/units/unit2-reading2-original-draft.json','grade12/elective/units/unit2-writing-original-draft.json','grade12/elective/units/unit3-listening1-original-draft.json','grade12/elective/units/unit3-listening2-original-draft.json','grade12/elective/units/unit3-reading1-original-draft.json','grade12/elective/units/unit3-reading2-original-draft.json','grade12/elective/units/unit3-writing-original-draft.json','grade12/elective/units/unit4-listening1-original-draft.json','grade12/elective/units/unit4-listening2-original-draft.json','grade12/elective/units/unit4-reading1-original-draft.json','grade12/elective/units/unit4-reading2-original-draft.json','grade12/elective/units/unit4-writing-original-draft.json','curriculum_units.json','OFFLINE_MEDIA_MANIFEST.json'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(SHELL_CACHE);await Promise.allSettled(SHELL.map(async path=>{const response=await fetch(path,{cache:'no-store'});if(response.ok)await cache.put(path,response)}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys()){if(key.startsWith('my-exams-shell-v')&&key!==SHELL_CACHE)await caches.delete(key)}await self.clients.claim()})()));
/* Prefer the current shell. Older caches can hold outdated CSS/JS that destroyed the mobile layout. */
async function fromCache(req,legacyMedia=false,exact=false){
  const names=[SHELL_CACHE,MEDIA_CACHE,SAVED_PAPERS];
  if(legacyMedia){for(const key of (await caches.keys()).reverse())if(!names.includes(key))names.push(key)}
  /* exact=true للأشكال والصوت: المفتاح يشمل ?v=<بصمة>، فالشكل المستبدل يُجلب من جديد.
     ignoreSearch يبقى للصفحات فقط (رجوع بلا شبكة). */
  const opts=exact?undefined:{ignoreSearch:true};
  for(const name of names){const hit=await (await caches.open(name)).match(req,opts);if(hit)return hit}
  return null;
}
async function rangeResponse(req,res){
  const range=req.headers.get('range');
  if(!range||!res||!res.ok||res.status===206)return res;
  const mime=res.headers.get('content-type')||'';
  if(!mime.includes('audio/')&&!/\.(mp3|wav|m4a|ogg)$/i.test(new URL(req.url).pathname))return res;
  const buf=await res.arrayBuffer(),total=buf.byteLength;
  const m=/^bytes=(\d*)-(\d*)$/.exec(range);
  if(!m)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${total}`}});
  let start=m[1]?Number(m[1]):0,end=m[2]?Number(m[2]):total-1;
  if(!m[1]&&m[2]){start=Math.max(0,total-end);end=total-1}
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=total||start>end)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${total}`}});
  end=Math.min(end,total-1);
  return new Response(buf.slice(start,end+1),{status:206,headers:{
    'Content-Type':mime||'audio/mpeg','Content-Range':`bytes ${start}-${end}/${total}`,
    'Accept-Ranges':'bytes','Content-Length':String(end-start+1)
  }});
}
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  event.respondWith((async()=>{
    if(req.mode==='navigate'){
      /* GitHub Pages sends max-age=600 on HTML, so a plain fetch can hand back a page up to ten minutes old. no-store makes the next navigation the newest deploy. */
      try{const net=await fetch(req,{cache:'no-store'});if(net.ok)await (await caches.open(SHELL_CACHE)).put(req,net.clone());return net}
      catch(e){
        const hit=await fromCache(req);
        if(hit)return hit;
        /* صفحة غير محفوظة وبلا شبكة: صفحة خطأ واضحة بدل إعادة تحميل التطبيق (كانت ترجع الرئيسية فيظنّ المستخدم أن الصفحة أعادت التحميل) */
        const html='<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>الصفحة غير متاحة</title><body style="font-family:system-ui,sans-serif;background:#f6f8f8;color:#0f4c55;margin:0;padding:28px;text-align:center"><h2 style="font-size:20px">الصفحة غير متاحة دون اتصال</h2><p style="color:#4b6462;line-height:1.9">هذه الصفحة لم تُحفظ على جهازك بعد. اتصل بالإنترنت مرة واحدة لتحميلها، أو ارجع للصفحة السابقة.</p><p><a href="'+new URL('index.html',self.registration.scope).href+'" style="display:inline-block;background:#0f4c55;color:#fff;text-decoration:none;border-radius:14px;padding:10px 18px">الصفحة الرئيسية</a></p><p><a href="javascript:history.back()" style="color:#1f7a80">رجوع</a></p></body></html>';
        return new Response(html,{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
      }
    }
    const path=new URL(req.url).pathname;
    const sourceFile=/\.(?:css|js|json)$/i.test(path);
    /* Network-first CSS/JS/JSON prevents old exam banks and charts from persisting after updates. */
    if(sourceFile){
      try{
        const cachedCopy=await fromCache(req);
        const live=await Promise.race([fetch(req,{cache:'no-store'}),new Promise((_,rej)=>setTimeout(()=>rej(new Error('slow')),cachedCopy?6000:20000))]);
        if(live.ok){await (await caches.open(SHELL_CACHE)).put(req,live.clone());return live}
      }catch(e){}
      return await fromCache(req)||fetch(req).catch(()=>Response.error());
    }
    const media=/\.(?:mp3|wav|m4a|ogg|png|jpe?g|webp|svg)$/i.test(path);
    const cached=await fromCache(req,media,true);
    if(cached){
      /* من الكاش نخدم فورًا، ونحدّث في الخلفية: لو تغيّر محتوى الملف تحت الرابط نفسه
         (نادر مع ?v=، لكنه يحدث لملفات الأصوات) يصل التحديث بالزيارة التالية. */
      if(!req.headers.has('range'))event.waitUntil(fetch(req,{cache:'no-store'}).then(async r=>{if(r&&r.ok&&r.status===200)await (await caches.open(MEDIA_CACHE)).put(req,r.clone())}).catch(()=>{}));
      return req.headers.has('range')?rangeResponse(req,cached):cached;
    }
    if(media&&/\.mp3$/i.test(path)&&req.headers.has('range')){
      /* Audio elements ask for byte ranges, which cannot be stored; fetch the whole file once in the background so it plays offline next time. */
      event.waitUntil(fetch(req.url).then(async r=>{if(r.ok&&r.status===200)await (await caches.open(MEDIA_CACHE)).put(req.url,r)}).catch(()=>{}));
    }
    try{
      let net=await fetch(req).catch(()=>null);
      if(!net||!net.ok){await new Promise(r=>setTimeout(r,600));net=await fetch(req)}
      if(net.ok&&net.status===200&&net.type!=='opaque'&&!req.headers.has('range'))
        await (await caches.open(MEDIA_CACHE)).put(req,net.clone());
      return net;
    }catch(e){return Response.error()}
  })());
});
