# Image prompts — grade 10 Islamic studies, term 1

One block per lesson illustration for grade 10 التربية الإسلامية, term 1. Grade 10 Islamic has 23 lessons
across six units. The pictures are not generated yet: the image service hit its daily limit while this
subject was being built, so every lesson currently carries its caption (`fc`) but no `im`.

## Rules for the whole batch

- Output: 900x675 webp (4:3, the same shape as the other subjects), quality about 82, white or very light background, no frame or border.
- Style: flat 2D cartoon, thick clean outlines, warm friendly palette, one clear focal action, simple background. Same family as the grade 5 and grade 6 pictures in `shared/ill/`.
- All 23 are lesson summary pages, which are revision pages, so every picture here is a **colour cartoon scene**. If one of these lessons later needs a figure on an exam paper, that one is black-and-white line art and is not covered by this file.
- **No text inside any image.** No letters, numerals, words, symbols, labels, captions, speech bubbles or logos, and no writing on any book, tablet, board or sign.
- **Nothing religiously ambiguous.** No depiction of any prophet, no depiction of God or of any created thing being worshipped, and no sacred text shown. Where the lesson is a sura or a hadith, the picture shows the setting or the idea of the lesson, never the sacred words themselves.
- People: Omani children and adults, modest clothing, boys and girls, warm and respectful.
- Caption field name is `fc`: the lesson page reads `fc` for the caption under the figure.
- After generating, wire each picture in: set that lesson's `im` to `https://rouhous.github.io/My-Exams/<file>` and keep the Arabic caption given in its block, in the matching `shared/zunits/g10-isl-u<unit>.js`. Never edit anything else in those files.

## Blocks

### g10-islamic-u1-l1 — التلاوة والحفظ: سورة الحشر

- file: `shared/ill/g10-islamic-u1-l1.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A boy reciting from an open Quran at a low wooden desk in a mosque study circle, an older teacher listening beside him, soft light from a latticed window
- caption (`fc`): طالب يتلو سورة الحشر في حلقة قرآنية داخل مسجد، وأمامه مصحف مفتوح

### g10-islamic-u1-l2 — أحكام الميم والنون الساكنتين والتنوين (١): الإدغام والإخفاء

- file: `shared/ill/g10-islamic-u1-l2.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A boy practising a nasal sound with his teacher in a tajweed lesson, the teacher's hand raised near his own mouth to show the sound, a simple classroom behind them
- caption (`fc`): طالب يتدرب على نطق النون المخفاة أمام معلمه في حصة التجويد

### g10-islamic-u1-l3 — أحكام الميم والنون الساكنتين والتنوين (٢): الإظهار والقلب

- file: `shared/ill/g10-islamic-u1-l3.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A boy pointing to his throat while practising pronunciation in front of two classmates in a bright classroom
- caption (`fc`): طالب يشير إلى حلقه أثناء تدريب النطق بالإظهار أمام زملائه في الصف

### g10-islamic-u1-l4 — التفخيم والترقيق (١)

- file: `shared/ill/g10-islamic-u1-l4.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A tajweed teacher showing with his raised hand how the tongue rises when pronouncing a heavy letter, students watching at their desks
- caption (`fc`): معلم تجويد يوضح بيده ارتفاع أقصى اللسان عند نطق حرف مفخم

### g10-islamic-u1-l5 — التفخيم والترقيق (٢)

- file: `shared/ill/g10-islamic-u1-l5.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A young man reciting quietly in a calm mosque corner, hands open, warm afternoon light on the prayer rug
- caption (`fc`): قارئ يتلو آية تنتهي بألف مدية بعد حرف استعلاء في مجلس هادئ

### g10-islamic-u2-l1 — خاتم النبيين (حديث شريف)

- file: `shared/ill/g10-islamic-u2-l1.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: Two builders on a stone wall, one lifting the last brick into the top corner while the other steadies the ladder, a simple building site
- caption (`fc`): بنّاؤون يكملون بناء جدار ويضع أحدهم اللبنة الأخيرة في أعلى الزاوية

### g10-islamic-u2-l2 — قيم رسخها الأنبياء والرسل (قصة يوسف عليه السلام أنموذجا)

- file: `shared/ill/g10-islamic-u2-l2.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: An Omani father giving advice to his teenage son in a quiet family sitting room, tea on a low table, the son listening attentively
- caption (`fc`): فتى عماني يستقبل نصيحة والده في مجلس عائلي هادئ

### g10-islamic-u2-l3 — الرسالة الخاتمة (المائدة ٤٨-٥٠)

- file: `shared/ill/g10-islamic-u2-l3.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: An open book on a wooden table beside a bright window in a quiet study room, a chair pulled close, no people
- caption (`fc`): مصحف مفتوح على منضدة خشبية بجوار نافذة مشرقة في غرفة هادئة

### g10-islamic-u3-l1 — الذكاة الشرعية (المائدة ٣-٤)

- file: `shared/ill/g10-islamic-u3-l1.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A young Omani man slaughtering a sheep calmly with a sharp knife, the animal resting on its side away from other animals, a clean courtyard
- caption (`fc`): شاب عماني يذبح أضحية بإحسان وسكين حادة بعيدا عن نظر الحيوان الآخر

### g10-islamic-u3-l2 — النذر (حديث شريف)

- file: `shared/ill/g10-islamic-u3-l2.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A student writing a promise to himself in a small notebook at his desk, a determined expression, a plain classroom
- caption (`fc`): طالب يكتب في دفتره عهدا على نفسه بفعل خير ويبتسم

### g10-islamic-u3-l3 — الهدية

- file: `shared/ill/g10-islamic-u3-l3.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A schoolboy handing a small bunch of flowers to his teacher at the start of a school day, other pupils in the background
- caption (`fc`): تلميذ يقدم باقة ورد صغيرة لمعلمه في أول يوم دراسي

### g10-islamic-u3-l4 — القرض الحسن

- file: `shared/ill/g10-islamic-u3-l4.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A man handing a folded banknote to a friend in need in a simple sitting room, both seated on the floor, warm and discreet
- caption (`fc`): رجل يسلم مبلغا لصديق محتاج في مجلس بسيط دون أن يكتب عليه زيادة

### g10-islamic-u4-l1 — الحقوق والواجبات في ميزان الإسلام

- file: `shared/ill/g10-islamic-u4-l1.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: Omani pupils cleaning the school yard together, one older pupil helping a younger one carry a broom
- caption (`fc`): طلاب عمانيون يتعاونون في تنظيف ساحة المدرسة وأحدهم يساعد زميلا أصغر

### g10-islamic-u4-l2 — حق الحياة (النساء ٩٢-٩٣)

- file: `shared/ill/g10-islamic-u4-l2.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A paramedic and a doctor reassuring a child inside an ambulance after a road accident, calm and caring
- caption (`fc`): طبيب ومسعف يطمئنان طفلا في سيارة إسعاف بعد حادث

### g10-islamic-u4-l3 — حقوق ذوي الإعاقة

- file: `shared/ill/g10-islamic-u4-l3.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A pupil sitting beside a classmate who uses a wheelchair at an adapted school desk, both smiling over a book
- caption (`fc`): طالب يجلس إلى زميله من ذوي الإعاقة على مقعد دراسي مهيأ في الصف

### g10-islamic-u4-l4 — حق التملك (حديث شريف)

- file: `shared/ill/g10-islamic-u4-l4.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A schoolboy returning a pen he found to its owner in front of their teacher, both boys standing at a desk
- caption (`fc`): تلميذ يعيد قلما وجده في الصف إلى صاحبه أمام معلمه

### g10-islamic-u5-l1 — عمرة القضاء (حديث شريف)

- file: `shared/ill/g10-islamic-u5-l1.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: Travellers in ihram carrying light bags on a desert road at sunrise, walking together with camels in the distance
- caption (`fc`): مسافرون عمانيون يحملون أمتعتهم في طريق عودتهم من العمرة

### g10-islamic-u5-l2 — فتح مكة

- file: `shared/ill/g10-islamic-u5-l2.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: Families sitting safely in the courtyards of Makkah after the conquest, calm faces, simple houses and palm trees
- caption (`fc`): أهل مكة يجلسون مطمئنين في بيوتهم وساحات الحرم بعد الفتح

### g10-islamic-u5-l3 — وصايا نبوية من حجة الوداع

- file: `shared/ill/g10-islamic-u5-l3.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: Pilgrims standing on the plain of Arafat on a sunny day, rocky hills around them, white garments
- caption (`fc`): حجاج واقفون على صعيد عرفة في يوم مشمس والجبال حولهم

### g10-islamic-u5-l4 — وفاة الرسول ﷺ (آل عمران ١٤٤-١٤٥)

- file: `shared/ill/g10-islamic-u5-l4.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: An elderly companion addressing a crowd beside a simple pulpit in a mosque courtyard, people listening with concern
- caption (`fc`): أبو بكر رضي الله عنه يخطب في الناس بجوار منبر النبي ﷺ في المسجد

### g10-islamic-u6-l1 — التشريع في عهد الرسول ﷺ (حديث شريف)

- file: `shared/ill/g10-islamic-u6-l1.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: Companions walking quickly along a dusty path towards a fortress among palm trees at sunset, swords sheathed
- caption (`fc`): صحابة يسيرون في طريق ترابي نحو حصن بين النخيل في ضوء المغرب

### g10-islamic-u6-l2 — من مقاصد الشريعة

- file: `shared/ill/g10-islamic-u6-l2.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A student performing wudu at a school water tap while a classmate holds a small jug for him
- caption (`fc`): طالب يتوضأ في ساحة مدرسة قبل الصلاة وزميله يناوله الماء

### g10-islamic-u6-l3 — صور من فقه النوازل

- file: `shared/ill/g10-islamic-u6-l3.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A group of scholars seated around a round table in a conference hall discussing a modern question, notebooks open
- caption (`fc`): علماء مجتمعون حول طاولة مستديرة في قاعة مؤتمر يتداولون مسألة معاصرة
