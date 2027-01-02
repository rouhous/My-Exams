# Image prompts — grade 9 Islamic studies, term 1

One block per lesson illustration for grade 9 التربية الإسلامية, term 1. Grade 9 Islamic has 24 lessons
across four units, and every lesson now carries a caption (`fc`); the pictures themselves are still to be
drawn, because the daily image limit was reached on the day this file was written.

Six lesson files exist in `shared/ill/` (`u1-l1`, `u1-l5`, `u2-l1`, `u2-l3`, `u3-l3`, `u3-l4`), but they are
old text-bearing summary diagrams, not the flat cartoon scenes this batch calls for. They are wired in and
working, and each block below replaces its file when the picture is generated.

## Rules for the whole batch

- Output: 900x675 webp (4:3, the same shape as the other subjects), quality about 82, white or very light background, no frame or border.
- Style: flat 2D cartoon, thick clean outlines, warm friendly palette, one clear focal action, simple background. Same family as the grade 5 and grade 6 pictures in `shared/ill/`.
- All 24 are lesson summary pages, which are revision pages, so every picture here is a **colour cartoon scene**. If one of these lessons later needs a figure on an exam paper, that one is black-and-white line art and is not covered by this file.
- **No text inside any image.** No letters, numerals, words, symbols, labels, captions, speech bubbles or logos, and no writing on any book, tablet, board or sign.
- **Nothing religiously ambiguous.** No depiction of any prophet, no depiction of God or of any created thing being worshipped, and no sacred text shown. Where the lesson is a sura or a hadith, the picture shows the setting or the idea of the lesson, never the sacred words themselves.
- People: Omani children and adults, modest clothing, boys and girls, warm and respectful.
- Caption field name is `fc`: the lesson page reads `fc` for the caption under the figure.
- After generating, wire each picture in: set that lesson's `im` to `shared/ill/<file>` and keep its `fc` as given in its block, in the matching `shared/zunits/g9-islamic-u<unit>.js`. Never edit anything else in those files.

## Blocks

### g9-islamic-u1-l1 — المكّي والمدني
- file: `shared/ill/g9-islamic-u1-l1.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: An Omani teacher stands beside a large wall map with two winding roads drawn on it, holding two plain blank cards, one green and one blue; a boy at the map points at the longer road while a second boy watches from his desk.
- caption (`fc`): رسم توضيحي لدرس المكّي والمدني

### g9-islamic-u1-l2 — سورة آل عمران (١٤-١٧)
- file: `shared/ill/g9-islamic-u1-l2.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: In a warm courtyard a father gently sets aside a small pile of gold coins and a toy horse so he can hand a plate of food to a poor neighbour waiting at the gate, while his son watches from the doorway.
- caption (`fc`): رسم توضيحي لدرس سورة آل عمران (١٤-١٧)

### g9-islamic-u1-l3 — الإجمال في طلب الدنيا
- file: `shared/ill/g9-islamic-u1-l3.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A calm Omani shopkeeper weighs grain on a balance scale for a customer, a small clock and closed sacks on the shelf behind him, both men smiling and unhurried.
- caption (`fc`): رسم توضيحي لدرس الإجمال في طلب الدنيا

### g9-islamic-u1-l4 — المعطي المانع
- file: `shared/ill/g9-islamic-u1-l4.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: An Omani man with open palms raised in supplication under a wide starry sky, a closed wooden chest beside him and an open one, his face calm and trusting.
- caption (`fc`): رسم توضيحي لدرس المعطي المانع

### g9-islamic-u1-l5 — صلح الحديبية
- file: `shared/ill/g9-islamic-u1-l5.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: Two groups of men in traditional Arabian dress meeting in a desert valley, one man pouring water for another, a kneeling camel and a low table between them holding a plain unmarked sheet of paper.
- caption (`fc`): رسم توضيحي لدرس صلح الحديبية

### g9-islamic-u1-l6 — الأمن النفسي
- file: `shared/ill/g9-islamic-u1-l6.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A boy asleep peacefully on a mat, a small lamp glowing beside him, a cat curled at his feet, and his mother gently closing the window shutter so the moonlight does not wake him.
- caption (`fc`): رسم توضيحي لدرس الأمن النفسي

### g9-islamic-u2-l1 — التقاء الساكنين (١)
- file: `shared/ill/g9-islamic-u2-l1.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A Quran teacher sits beside a boy holding an open plain book, the teacher's hand raised in a stopping gesture as the boy repeats after him; the chart on the wall shows only faint blank shapes.
- caption (`fc`): رسم توضيحي لدرس التقاء الساكنين (١)

### g9-islamic-u2-l2 — سورة الإسراء (١٠٥-١١١)
- file: `shared/ill/g9-islamic-u2-l2.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A mosque courtyard at night with a hanging lantern, a boy standing in prayer on a mat facing away, stars and a crescent above the minaret, quiet and still.
- caption (`fc`): رسم توضيحي لدرس سورة الإسراء (١٠٥-١١١)

### g9-islamic-u2-l3 — شعب الإيمان
- file: `shared/ill/g9-islamic-u2-l3.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A large healthy tree with many branches, two children watering its roots, and a third boy carefully lifting a thorn branch off a garden path nearby.
- caption (`fc`): رسم توضيحي لدرس شعب الإيمان

### g9-islamic-u2-l4 — دعوة نوح عليه السلام
- file: `shared/ill/g9-islamic-u2-l4.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A wooden boat under construction on dry land, an elderly man with a long white beard shaping a plank with a hand tool, a few helpers carrying timber up a ramp behind him.
- caption (`fc`): رسم توضيحي لدرس دعوة نوح عليه السلام

### g9-islamic-u2-l5 — من مصادر التشريع الإسلامي (١)
- file: `shared/ill/g9-islamic-u2-l5.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A scholar at a low desk with two closed plain books stacked before him, one larger and one smaller, pointing to them while two students sit and listen attentively.
- caption (`fc`): رسم توضيحي لدرس من مصادر التشريع الإسلامي (١)

### g9-islamic-u2-l6 — سمت أهل عمان
- file: `shared/ill/g9-islamic-u2-l6.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: Three Omani men in clean white dishdasha and kuma walking together along a tidy lane, one of them shaking hands warmly with a schoolboy, a cat sitting by a low wall.
- caption (`fc`): رسم توضيحي لدرس سمت أهل عمان

### g9-islamic-u3-l1 — التقاء الساكنين (٢)
- file: `shared/ill/g9-islamic-u3-l1.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A circle of students reciting with their teacher in a bright classroom, the teacher's hand raised in a different gesture from the previous lesson, a blank chart on the wall.
- caption (`fc`): رسم توضيحي لدرس التقاء الساكنين (٢)

### g9-islamic-u3-l2 — سورة الحجر (٨٧-٩٩)
- file: `shared/ill/g9-islamic-u3-l2.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A boy holding a lantern walking past ancient stone ruins in a desert valley at dusk, a closed plain book under his arm, the first stars appearing.
- caption (`fc`): رسم توضيحي لدرس سورة الحجر (٨٧-٩٩)

### g9-islamic-u3-l3 — أكبر الكبائر
- file: `shared/ill/g9-islamic-u3-l3.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A gathering of men seated in a circle on the floor of a simple room listening intently to a speaker who has risen from leaning on a cushion, every face serious and attentive.
- caption (`fc`): رسم توضيحي لدرس أكبر الكبائر

### g9-islamic-u3-l4 — من مصادر التشريع الإسلامي (٢)
- file: `shared/ill/g9-islamic-u3-l4.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: Four scholars seated around a low round table with blank sheets, one of them holding up a small balance scale with two plain tokens in its pans, the others leaning in to look.
- caption (`fc`): رسم توضيحي لدرس من مصادر التشريع الإسلامي (٢)

### g9-islamic-u3-l5 — المجلس النبوي
- file: `shared/ill/g9-islamic-u3-l5.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A shaded mosque courtyard where men and a boy sit on the ground in a circle, one man speaking with an open hand, another listening with his hand on his chin, no cushions or raised seats.
- caption (`fc`): رسم توضيحي لدرس المجلس النبوي

### g9-islamic-u3-l6 — سماحة المؤمن
- file: `shared/ill/g9-islamic-u3-l6.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: Two men who had disagreed shaking hands warmly, one offering the other a small plate of dates, a boy watching from the side with a relieved smile.
- caption (`fc`): رسم توضيحي لدرس سماحة المؤمن

### g9-islamic-u4-l1 — سورة يوسف (٩٤-١٠١)
- file: `shared/ill/g9-islamic-u4-l1.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: An elderly man receiving a folded shirt from a traveller, his face lighting up with hope, a caravan of laden camels behind them on a desert road.
- caption (`fc`): رسم توضيحي لدرس سورة يوسف (٩٤-١٠١)

### g9-islamic-u4-l2 — المستظلون بظل الله
- file: `shared/ill/g9-islamic-u4-l2.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: Seven figures of different ages standing together in the shade of one large tree, bright sunlight on the sand beyond the edge of the shade, a boy among them holding a small water jug.
- caption (`fc`): رسم توضيحي لدرس المستظلون بظل الله

### g9-islamic-u4-l3 — دعوة إبراهيم
- file: `shared/ill/g9-islamic-u4-l3.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A young man gesturing calmly with an open hand toward a row of plain stone shapes in a dusty courtyard, an older man turning away angrily with his cloak pulled tight.
- caption (`fc`): رسم توضيحي لدرس دعوة إبراهيم

### g9-islamic-u4-l4 — الأيمان
- file: `shared/ill/g9-islamic-u4-l4.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A man raising his right hand in a solemn oath before two seated witnesses in a plain room, a judge's low table and a sealed plain envelope in front of him.
- caption (`fc`): رسم توضيحي لدرس الأيمان

### g9-islamic-u4-l5 — القعقاع بن عمرو
- file: `shared/ill/g9-islamic-u4-l5.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: An Arab horseman in simple armour at the head of a column of riders on a desert plain, a plain banner with no writing held high behind him, dust rising from the hooves.
- caption (`fc`): رسم توضيحي لدرس القعقاع بن عمرو

### g9-islamic-u4-l6 — النزاهة
- file: `shared/ill/g9-islamic-u4-l6.webp`
- page: lesson summary (revision) → colour cartoon scene
- show: A clerk at a desk handing a small purse of coins back to its owner, a sealed plain envelope and a balance scale beside him, his expression honest and steady.
- caption (`fc`): رسم توضيحي لدرس النزاهة
