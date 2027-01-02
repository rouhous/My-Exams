حزمة ورقة: g12-math-basic-moe-2324-s1-r2
=====================================

المحتوى
- g12-math-basic-moe-2324-s1-r2.js  → مكانه: shared/papers/
- boxes.json                        → مكانه: shared/overlay/g12-math-basic-moe-2324-s1-r2/boxes.json
- pages/page-01.png … page-18.png   → مكانها: shared/overlay/g12-math-basic-moe-2324-s1-r2/
- laws/formulas1.png, formulas2.png → موجودة أصلًا في shared/ill/ (نسخة للرجوع)
- explanations.json                 → شرح كل مفردة + نصوص القوانين (مرجع لواجهة «مساعدة»)

الشكل
boxes.json = { w:1240, h:1754, pages:["page-01.png",…], boxes:[{p,x,y,w,h,kind,q,i}], key:{q:index} }
- p: رقم الصفحة داخل الورقة (1..18) — صفحة 1 = ص23 من PDF الوزارة (التعليمات)، وصفحة 3 = أول صفحة أسئلة.
- x,y,w,h: بكسل داخل صورة الصفحة 1240×1754 (150dpi).
- kind: "option" (دائرة خيار، i = ترتيب الخيار 0..3 من اليمين لليسار كما في الورقة) أو "input" (خانة كتابة).
- q: رقم المفردة 1..28 كما في ملف الورقة.
- 48 مستطيل خيار (12 مفردة اختيار من متعدد × 4) و16 خانة كتابة.

ملاحظات للمحرّك
- المحرّك الحالي يقرأ shared/overlay/<id>/boxes.json ولا يقرأ p.overlay إن وُجد boxes.json؛ وإذا غاب boxes.json مع وجود p.overlay.pages تظهر «لا توجد طبقة لهذه الورقة بعد».
- ملف الورقة يحمل p.overlay مطابقًا لمحتوى boxes.json (احتياط).
- p.overlay.key والمفتاح في items[].a متطابقان؛ التصحيح يقرأ items[].a.
