# جاهز للاختبارات (My Exams)

موقع الطالب للأستاذ حسام رواتبي: اختبارات وتدريب ومراجعة وأوراق وزارية لمختلف المواد، من الصف الخامس إلى الثاني عشر، تُفتح على الهاتف وتعمل بلا إنترنت.

الاسم الظاهر للزائر هو «جاهز للاختبارات». أما «My Exams» فهو اسم المستودع ومسار الموقع على GitHub Pages فقط: https://rouhous.github.io/My-Exams/ ولا يتغيّر، لأن روابط كثيرة تشير إليه.

## النشر

- **النشر عبر Cloudflare Pages**، والموقع الحيّ هو https://myexams.rouhous.com — أما `rouhous.github.io/My-Exams` فمسار قديم لا يخدم الموقع.
- **حدّ كلاودفلير ٢٥ ميغا للملف الواحد:** أي ملف أكبر يُفشل بناء الموقع كله (لا الملف وحده). الحارس `scripts/check-file-size.mjs` يفشل البناء محليًا باسم الملف وحجمه قبل الدفع؛ الحل إعادة ترميز الصوت (٩٦ كيلو mono يكفي للاستماع) أو ضغط الصورة.

## ما في الموقع

- **الصفوف 5–12**، والمواد الستّ في الصفين الخامس والسادس: اللغة العربية، التربية الإسلامية، الدراسات الاجتماعية، الرياضيات، العلوم، اللغة الإنجليزية.
- **سلّم واحد للصفين 5 و6:** الصف ← الفصل ← المادة ← الوحدة ← الدرس. صفحة الوحدة قائمة دروس وأرقام صفحات، وصفحة الدرس وحدها تحمل الملخّص والكلمات المفتاحية والخطأ الشائع والصورة والأسئلة الأربعة.
- **الملخّصات داخل الدرس**، وليست صفحة منفصلة: صفحات الملخّصات القديمة باقية على الموقع لكن لم تعد طريقًا.
- **تدريب** لكل فصل بثلاثة أوضاع على نفس بنك الأسئلة: بالدرس، بالوحدة، وشامل.
- **أوراق بالشكل الوزاري** لكل فصل: ورقة لكل وحدة وورقة شاملة، تُحل على الشاشة أو تُطبع، مع نموذج الإجابة.
- **مراجعة وتدريب واختبارات سابقة** لبقية الصفوف كما هي، مع التصحيح الفوري وشرح الإجابة.
- **أوراق امتحانات الوزارة السابقة** بالاسم والدور، ونماذج إنجليزية بالشكل الوزاري مع الاستماع.

## Project status
This repository is being prepared for the exam application release. The full reviewed bundle, including graded exam models and offline image/audio media, must be imported from the release ZIP before the student version can be considered usable.

- Grades 5–12, with Core/Elective streams where applicable
- Unit-based models and comprehensive randomized models
- Exam timed mode and individual untimed practice
- Ministry-style listening with black-and-white illustrations
- Offline media download support (upon deployment of full assets)

**IMPORTANT:** The natural audio recordings are not fully available as local MP3 assets yet. Existing local audio assets are provisional. Do not share this repository with students as a final product until tests and offline media verification pass.

## Repository
https://github.com/rouhous/My-Exams

## Deployment
GitHub Pages from GitHub Actions, after adding the complete source package.

## Source ownership
Original practice activities are authored for this project. Official exam documents are used only as format and specification references, not copied as student exam content.
