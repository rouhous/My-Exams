# Image prompts: grade 9 chemistry, term 1

Subject: الكيمياء, grade 9, term 1, 13 lessons across five units (طبيعة المادة، التركيب الذري، الجدول الدوري، الروابط الكيميائية، معدّل سرعة التفاعل وتغيّرات الطاقة).

This file covers the whole of term 1: no lesson of these five units has a drawing yet, so every lesson gets one block. Keys are the lesson file names the site will use, lesson counted from 1 in the lesson order of `sum[]` (so `l1` is `sum[0]`).

Style for every picture here: colour cartoon, for revision and summary pages. No text, letters, numbers or captions inside any image.

Output: 900px-wide webp at `shared/ill/<key>.webp`, then wire it into that lesson summary as `im` with the `fc` caption already written in the unit file.

## g9-chem-u1-l1 — 1-1 حالات المادة

- key: `g9-chem-u1-l1`
- target: `shared/ill/g9-chem-u1-l1.webp`
- caption (fc): حالات المادة الثلاث: جسيمات متراصة تهتز في الصلب، ومتقاربة تنزلق في السائل، ومتباعدة سريعة في الغاز
- must show: three side-by-side panels inside identical glass containers: on the right a solid block of ice with its particles packed in tight rows and shaking in place, in the middle water filling the lower half of the container with particles touching but sliding past each other, on the left a gas spreading through the whole container with particles far apart and moving in all directions
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: three side-by-side panels inside identical glass containers, a solid ice block with tightly packed particles shaking in place, water with particles touching and sliding past each other, and a gas with particles far apart filling the whole container and moving in every direction
```

## g9-chem-u1-l2 — 2-1 فصل المواد وتنقيتها

- key: `g9-chem-u1-l2`
- target: `shared/ill/g9-chem-u1-l2.webp`
- caption (fc): جهاز التقطير البسيط: ماء البحر في دورق يُسخَّن، والبخار يمر في المكثّف فيتكثف ماءً نقياً في الدورق الآخر
- must show: a simple laboratory distillation set-up seen from the side: a round flask half full of blue sea water on a small burner, a thermometer in its neck, a side tube leading into a water-cooled condenser drawn as a jacket with an inner tube, and clear drops of water collecting in a second flask at the far end
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: a simple laboratory distillation set-up from the side, a round flask of blue sea water heated on a small burner with a thermometer in its neck, a side tube leading into a water-cooled glass condenser, and clear drops of pure water collecting in a second flask at the far end
```

## g9-chem-u2-l1 — 1-2 الذرات والجزيئات

- key: `g9-chem-u2-l1`
- target: `shared/ill/g9-chem-u2-l1.webp`
- caption (fc): مقارنة بين مخلوط (حبيبات حديد وكبريت منفصلة) ومركب (كبريتيد الحديد الأسود الناتج عن تسخينهما)
- must show: two panels side by side: on the right a dish of grey iron filings and yellow sulphur powder lying next to each other as separate grains, on the left the same dish after heating holding one smooth black solid lump, with a small magnet above the right dish attracting only the grey grains
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: two panels side by side, on the right a dish with separate grey iron filings and yellow sulphur powder with a magnet attracting only the grey grains, on the left the same dish after heating holding a single smooth black solid lump
```

## g9-chem-u2-l2 — 2-2 تركيب الذرة

- key: `g9-chem-u2-l2`
- target: `shared/ill/g9-chem-u2-l2.webp`
- caption (fc): نموذج ذرة: نواة فيها بروتونات ونيوترونات، وإلكترونات موزعة على مستويات طاقة حولها
- must show: one large cut-away atom: a small dense nucleus of clustered red protons and grey neutrons at the centre, two circular shells around it drawn as thin rings, two small blue electrons on the inner ring and eight on the outer ring, each electron with a faint arrow showing it moving around the ring
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: one large cut-away atom with a small dense nucleus of clustered red protons and grey neutrons at the centre, two thin circular shells around it, two small blue electrons moving on the inner shell and eight on the outer shell, each with a faint curved arrow showing its motion
```

## g9-chem-u2-l3 — 3-2 ترتيب الإلكترونات في الذرات

- key: `g9-chem-u2-l3`
- target: `shared/ill/g9-chem-u2-l3.webp`
- caption (fc): مخطط مستويات الطاقة في الذرة: المستوى الأول يتسع لإلكترونين، والثاني والثالث لثمانية
- must show: a central nucleus with three concentric energy levels drawn as stepped rings, the innermost ring holding two electrons, the middle ring holding eight, the outer ring holding one, with the outer ring left visibly incomplete and a faint glow marking it as the level that decides how the atom reacts
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: a central nucleus with three concentric stepped energy levels, the innermost holding two small electrons, the middle holding eight, the outer holding one and left visibly incomplete with a soft glow marking it
```

## g9-chem-u3-l1 — 1-3 الجدول الدوري للعناصر: تصنيف العناصر

- key: `g9-chem-u3-l1`
- target: `shared/ill/g9-chem-u3-l1.webp`
- caption (fc): الجدول الدوري الحديث: دورات أفقية ومجموعات رأسية، والفلزات في اليسار واللافلزات في اليمين
- must show: a simplified periodic table wall chart drawn as a grid of blank coloured squares, the left-hand block warm orange for metals with a shiny metal bar and a battery beside it, the right-hand block cool blue for non-metals with a green leaf and a gas cylinder beside it, and the far right column glowing pale gold to mark the noble gases
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: a simplified periodic table wall chart of blank coloured squares, the left block warm orange with a shiny metal bar and a battery beside it, the right block cool blue with a green leaf and a gas cylinder, and the far right column glowing pale gold
```

## g9-chem-u3-l2 — 2-3 دورية خصائص العناصر في الجدول الدوري

- key: `g9-chem-u3-l2`
- target: `shared/ill/g9-chem-u3-l2.webp`
- caption (fc): تدرج الخصائص في الجدول الدوري: فلزات نشطة في بداية الدورة، ولافلزات، وغاز نبيل في نهايتها
- must show: a single horizontal row of the periodic table drawn as a row of blank squares, with a shiny reactive metal cube fizzing in water at the right end, a green non-metal gas jar in the middle, and a glowing sealed glass tube of inert gas at the left end, plus a wide arrow underneath showing the change of character along the row
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: one horizontal row of blank periodic table squares with a shiny reactive metal cube fizzing in water at one end, a green non-metal gas jar in the middle, a glowing sealed glass tube of inert gas at the other end, and a wide arrow underneath showing the change of character along the row
```

## g9-chem-u4-l1 — 1-4 الروابط الكيميائية وأهميتها

- key: `g9-chem-u4-l1`
- target: `shared/ill/g9-chem-u4-l1.webp`
- caption (fc): رابطة أيونية بين أيون صوديوم موجب وأيون كلوريد سالب، ورابطة تساهمية بمشاركة إلكترونين في جزيء الماء
- must show: two panels: on the right a purple sodium sphere handing one small electron across to a green chlorine sphere so both glow with plus and minus charge marks and then stick together, on the left one large red oxygen sphere sharing two small electrons with two white hydrogen spheres in a water molecule
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: two panels, on the right a purple sodium sphere handing one small electron across to a green chlorine sphere so the two stick together with charge marks, on the left one large red oxygen sphere sharing two small electrons with two white hydrogen spheres
```

## g9-chem-u4-l2 — 2-4 الصيغ الكيميائية

- key: `g9-chem-u4-l2`
- target: `shared/ill/g9-chem-u4-l2.webp`
- caption (fc): تعادل الشحنات في كلوريد المغنيسيوم: أيون مغنيسيوم 2+ وأيونا كلوريد 1− يعطيان الصيغة MgCl2
- must show: a balanced scene on a simple two-pan balance: one pan holds a single large silver magnesium sphere marked with a double plus glow, the other pan holds two smaller green chlorine spheres each with a single minus glow, the pans level and the spheres drawn touching in a small cluster beside the balance
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: a simple two-pan balance, one pan holding a single large silver magnesium sphere with a double plus glow, the other pan holding two smaller green chlorine spheres each with a single minus glow, the pans perfectly level
```

## g9-chem-u4-l3 — 3-4 البلّورات

- key: `g9-chem-u4-l3`
- target: `shared/ill/g9-chem-u4-l3.webp`
- caption (fc): بناء الماس ثلاثي الأبعاد مقابل طبقات الجرافيت المنزلقة التي توصل الكهرباء
- must show: two panels of carbon structures: on the right a diamond lattice where every ball is joined to four others in a rigid three-dimensional framework, on the left flat stacked graphite sheets of joined balls sliding over one another with tiny sparks of free electrons moving between the layers, and a small pencil beside the graphite
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: two panels of carbon structures, a rigid three-dimensional diamond lattice where every ball joins four others, and flat stacked graphite sheets of joined balls sliding over one another with tiny sparks of free electrons between the layers, a small pencil beside the graphite
```

## g9-chem-u5-l1 — 1-5 معدّل سرعة التفاعل الكيميائي

- key: `g9-chem-u5-l1`
- target: `shared/ill/g9-chem-u5-l1.webp`
- caption (fc): قياس معدّل تفاعل بمخبار مدرج يجمع الغاز المتصاعد كل دقيقة
- must show: a conical flask with a reacting mixture giving off bubbles, a delivery tube leading to an upturned graduated gas syringe collecting the gas, a stopwatch beside the flask, and a small chart pad on the bench showing a rising line drawn as a blank rising curve without any letters
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: a conical flask with a fizzing reacting mixture giving off bubbles, a delivery tube leading to an upturned graduated gas syringe collecting the gas, a stopwatch on the bench, and a small chart pad showing a rising curve
```

## g9-chem-u5-l2 — 2-5 العوامل المؤثّرة في معدّل سرعة التفاعل

- key: `g9-chem-u5-l2`
- target: `shared/ill/g9-chem-u5-l2.webp`
- caption (fc): المادة نفسها في قطعة واحدة وفي مسحوق: مساحة السطح الأكبر تزيد التصادمات فترفع المعدّل
- must show: two identical beakers of acid side by side: in the right beaker one large block of the solid fizzing slowly with a few bubbles, in the left beaker the same amount of solid ground to powder fizzing hard with many bubbles and a small thermometer standing beside each beaker showing the hotter one
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: two identical beakers of acid side by side, the right one holding a single large solid block fizzing slowly with a few bubbles, the left one holding the same amount of solid ground to powder fizzing hard with many bubbles
```

## g9-chem-u5-l3 — 3-5 تغيّرات الطاقة في التفاعلات الكيميائية

- key: `g9-chem-u5-l3`
- target: `shared/ill/g9-chem-u5-l3.webp`
- caption (fc): احتراق شريط المغنيسيوم بضوء أبيض ساطع: تفاعل طارد للحرارة ينتج أكسيد المغنيسيوم
- must show: a pair of tongs holding a thin silver magnesium ribbon burning with a brilliant white flame in a laboratory dish, white powder falling into the dish, and beside it a second small panel of a cold pack squeezed in a hand with frost marks to show the opposite, heat-absorbing change
- prompt:

```
2D flat cartoon illustration for a school chemistry revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 14-year-olds. Scene: tongs holding a thin silver magnesium ribbon burning with a brilliant white flame over a laboratory dish with white powder falling into it, and beside it a small cold pack squeezed in a hand with frost marks
```
