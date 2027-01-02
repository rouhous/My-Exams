# حالة الموقع — ٢٥/١٢/٢٠٢٦

## مفتوح للطلاب الآن
صفحة واحدة: **مراجعة العلوم — الصف السادس — الفصل الأول**
- https://myexams.rouhous.com/review/g6-science
- تحميل الـPDF: https://myexams.rouhous.com/review/g6-science-f1.pdf
- المراجعة التفاعلية: https://myexams.rouhous.com/review/g6-science-interactive
- الاختبارات التجريبية: https://myexams.rouhous.com/review/g6-science-t/t1 … t4

## مغلق بلا حذف
`data/access.json` فيه `siteOpen: false`، و `shared/access-gate.js` محمّل في كل صفحة HTML.
كل صفحة غير مذكورة في `allow` تُحوَّل إلى `/available` (صفحة «المحتوى المتاح الآن»).
**لا تحذف سكربت البوابة من أي صفحة** — الإغلاق كله يعتمد عليه.
فتح صف/مادة جديدة: عنصر في `open` + بادئة في `allow`، ثم `./scripts/sync-access-gate.sh` و نشر.

## ملاحظات للمطورين و الوكلاء
- `papers-list.js` و `papers-manifest.js` للاختبارات الوزارية فقط؛ صفحة المراجعة و التجريبية تُبنى من `data/access.json`.
- صور صفحات الـPDF تُولَّد بـPyMuPDF: `scripts/build-review-page.py` لصفحة جديدة، `scripts/add-trial-exam.py` لاختبار تجريبي.
- ملفات A4 التفاعلية تحتاج `meta viewport` و @media screen (النسخة الحالية من المراجعة فيها ذلك).
