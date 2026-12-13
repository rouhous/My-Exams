# أسلوب صور الدروس — القرار النهائي (حسام، ١٣ ديسمبر ٢٠٢٦)

اختار من ثلاثة نماذج: **كرتوني تعليمي نظيف**. يُستخدم لكل صور الدروس من الآن، وتُوقف المقارنة.

## الكتلة التي تُضاف قبل كل وصف درس

```
Style: clean educational cartoon for primary and lower-secondary school.
Soft flat colours (muted teal, warm beige, soft blue, light wood tones),
thick friendly outlines, simple rounded shapes, white squared notebook page
where paper appears, no gradients, no shadows, no texture noise.
No text, no letters, no numbers, no labels, no watermark anywhere in the image.
One clear subject, generous empty space, horizontal 4:3 composition.
```

## قواعد ثابتة

1. لا كتابة ولا أرقام داخل الصورة: النص العربي في الصور يخرج مشوّهاً، والعناوين تُكتب في الصفحة لا في الصورة.
2. كل صورة لدرس واحد: المشهد يخدم فكرة الدرس، لا مشهد عام.
3. الرموز التي تحمل الدرس تبقى كما هي (صيغة كيميائية، مخطط ٢،١، جدول سرعة) — تُرسم بدقة لا تُستبدل بزخرفة.
4. صورة لا تطابق درسها أسوأ من صورة ناقصة: تُفحص بالعين قبل الربط، وتُرفض إن خالفت.
5. المقاس: 4:3، ثم تُحوّل إلى WebP 900×675 بجودة ٨٢ وتُحفظ في `shared/ill/<key>.webp`.
6. الربط: `"im"` على كائن `sum` المطابق، والاسم في EXTRA_ASSETS داخل `shared/jahez-grade-preview.js`، ثم `scripts/wire-illustrations.py`.
