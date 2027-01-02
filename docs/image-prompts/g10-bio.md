# Image prompts: grade 10 biology, term 1

Subject: الأحياء, grade 10, term 1, 13 lessons across four units (النقل في الثدييات، تبادل الغازات، التكاثر في النبات، التكاثر في الإنسان).

Every lesson of this term has a summary with its `fc` caption already written in the unit file. Keys are the lesson file names the site uses, lesson counted from 1 in the lesson order of `sum[]`.

Style for every picture here: colour cartoon, for revision and summary pages. No text, letters, numbers or captions inside any image.

Output: 900px-wide webp at `shared/ill/<key>.webp`, then wire it into that lesson summary as `im` with the `fc` caption already written in the unit file. Two lessons have no drawing of their own yet and still point at a neighbouring lesson's svg: `g10-bio-u1-l3` (الأوعية الدموية) and `g10-bio-u3-l2` (الأزهار). Those two svgs are not in `shared/ill`, so the picture pass should create the webp and switch the `im` over.

## g10-bio-u1-l1 — الجهاز الدوري

- key: `g10-bio-u1-l1`
- target: `shared/ill/g10-bio-u1-l1.webp`
- caption (fc): مخطط للدورة الدموية المزدوجة: القلب في الوسط، وإلى جانبه الرئتان من جهة وأنسجة الجسم من جهة أخرى
- must show: a simple double-circulation diagram: a four-chambered heart in the centre, lungs on one side and body tissue on the other, with blue and red arrows looping through both
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: a simple double-circulation diagram: a four-chambered heart in the centre, lungs on one side and body tissue on the other, with blue and red arrows looping through both
```

## g10-bio-u1-l2 — القلب

- key: `g10-bio-u1-l2`
- target: `shared/ill/g10-bio-u1-l2.webp`
- caption (fc): مقطع في قلب ثديي يظهر الأذينين والبطينين والصمامات والحاجز بين الجانبين
- must show: a cut-away of a mammalian heart showing two thin-walled atria on top, two thick-walled ventricles below, valves between them, and a wall dividing the two sides
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: a cut-away of a mammalian heart showing two thin-walled atria on top, two thick-walled ventricles below, valves between them, and a wall dividing the two sides
```

## g10-bio-u1-l3 — الأوعية الدموية

- key: `g10-bio-u1-l3`
- target: `shared/ill/g10-bio-u1-l3.webp`
- caption (fc): مقارنة بين ثلاثة أوعية: شريان بجدار سميك، وريد بجدار أرق فيه صمام، وشعيرة دموية بجدار رقيق
- must show: three blood vessels side by side in cross-section: a thick-walled artery, a thinner vein with pocket valves, and a one-cell-thick capillary with red cells squeezing through
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: three blood vessels side by side in cross-section: a thick-walled artery, a thinner vein with pocket valves, and a one-cell-thick capillary with red cells squeezing through
```

## g10-bio-u1-l4 — الدم

- key: `g10-bio-u1-l4`
- target: `shared/ill/g10-bio-u1-l4.webp`
- caption (fc): مشهد مجهري للدم يبيّن كريات حمراء قرصية وكريات بيضاء وصفيحات بينها
- must show: a microscope view of blood: many red disc-shaped cells, a few larger white cells with lobed nuclei, and small platelets scattered between them
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: a microscope view of blood: many red disc-shaped cells, a few larger white cells with lobed nuclei, and small platelets scattered between them
```

## g10-bio-u2-l1 — تبادل الغازات في الإنسان

- key: `g10-bio-u2-l1`
- target: `shared/ill/g10-bio-u2-l1.webp`
- caption (fc): حويصلة هوائية محاطة بشعيرات دموية، وسهم يدل على انتشار الأكسجين إلى الدم وثاني أكسيد الكربون إلى الحويصلة
- must show: one alveolus as a round thin-walled sac wrapped in a net of capillaries, with an arrow showing oxygen crossing into the blood and another showing carbon dioxide crossing out into the sac
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: one alveolus as a round thin-walled sac wrapped in a net of capillaries, with an arrow showing oxygen crossing into the blood and another showing carbon dioxide crossing out into the sac
```

## g10-bio-u2-l2 — تدخين التبغ

- key: `g10-bio-u2-l2`
- target: `shared/ill/g10-bio-u2-l2.webp`
- caption (fc): رئة سليمة بجانب رئة مدخّن متضررة بحويصلات متفتتة ومنطقة داكنة تشير إلى ورم
- must show: two lungs side by side: a healthy pink lung with many small round air sacs, and a damaged grey lung with large merged air pockets and a dark spot
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: two lungs side by side: a healthy pink lung with many small round air sacs, and a damaged grey lung with large merged air pockets and a dark spot
```

## g10-bio-u3-l1 — التكاثر اللاجنسي والتكاثر الجنسي

- key: `g10-bio-u3-l1`
- target: `shared/ill/g10-bio-u3-l1.webp`
- caption (fc): التكاثر الجنسي في البازلاء: خلية ثنائية (14) تنقسم اختزاليًا فتنتج مشيجين أحاديين (7)، ثم يتكوّن الزيجوت (14)
- must show: a pea plant diagram: one parent cell with fourteen dots dividing into two sex cells with seven dots each, then two sex cells joining into one cell with fourteen dots
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: a pea plant diagram: one parent cell with fourteen dots dividing into two sex cells with seven dots each, then two sex cells joining into one cell with fourteen dots
```

## g10-bio-u3-l2 — الأزهار

- key: `g10-bio-u3-l2`
- target: `shared/ill/g10-bio-u3-l2.webp`
- caption (fc): مقطع في زهرة تُلقّحها الحشرات، بتسميات السبلات والبتلات والسداة والكربلة والمبيض والبويضات
- must show: a cut-away flower with sepals, pink petals, stamens with anthers and filaments, and a central carpel with stigma, style, ovary and ovules, plus a small nectary at the base
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: a cut-away flower with sepals, pink petals, stamens with anthers and filaments, and a central carpel with stigma, style, ovary and ovules, plus a small nectary at the base
```

## g10-bio-u3-l3 — مقارنة التكاثر الجنسي بالتكاثر اللاجنسي

- key: `g10-bio-u3-l3`
- target: `shared/ill/g10-bio-u3-l3.webp`
- caption (fc): شكل يقارن نسلًا متماثلًا ناتجًا عن تكاثر لاجنسي بنسل مختلف ناتج عن تكاثر جنسي
- must show: two plants side by side: one making identical copies of itself through a tuber and a runner, the other making seeds of varied colours and shapes after pollination
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: two plants side by side: one making identical copies of itself through a tuber and a runner, the other making seeds of varied colours and shapes after pollination
```

## g10-bio-u4-l1 — أعضاء الجهاز التناسلي في الإنسان

- key: `g10-bio-u4-l1`
- target: `shared/ill/g10-bio-u4-l1.webp`
- caption (fc): مخطط للجهاز التناسلي الأنثوي يبيّن المبيض وقناة البيض والرحم والمهبل
- must show: a front-view diagram of the female reproductive system: two ovaries with oviducts leading to a pear-shaped uterus and a vagina below
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: a front-view diagram of the female reproductive system: two ovaries with oviducts leading to a pear-shaped uterus and a vagina below
```

## g10-bio-u4-l2 — الإخصاب وتطور الجنين

- key: `g10-bio-u4-l2`
- target: `shared/ill/g10-bio-u4-l2.webp`
- caption (fc): حيوان منوي واحد يخترق غشاء البويضة بعد التحام رأسه بها، والباقي يبقى خارجها
- must show: one sperm cell with a head and a tail touching the surface of a large round egg, other sperm cells waiting outside, and a small arrow showing the sperm nucleus entering
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: one sperm cell with a head and a tail touching the surface of a large round egg, other sperm cells waiting outside, and a small arrow showing the sperm nucleus entering
```

## g10-bio-u4-l3 — دورة الطمث (دورة الحيض)

- key: `g10-bio-u4-l3`
- target: `shared/ill/g10-bio-u4-l3.webp`
- caption (fc): دورة الطمث في أربع مراحل: تحرّر البويضة، ثم زيادة سمك بطانة الرحم، ثم الطمث، ثم تكوّن بويضة جديدة
- must show: a four-stage cycle diagram of the menstrual cycle around a uterus: an egg released from an ovary, a thickened lining, the lining breaking down and bleeding, then a new egg forming
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: a four-stage cycle diagram of the menstrual cycle around a uterus: an egg released from an ovary, a thickened lining, the lining breaking down and bleeding, then a new egg forming
```

## g10-bio-u4-l4 — فيروس نقص المناعة عند الإنسان HIV ومرض الإيدز AIDS

- key: `g10-bio-u4-l4`
- target: `shared/ill/g10-bio-u4-l4.webp`
- caption (fc): مقطع في فيروس HIV يبيّن المادة الوراثية داخل الغلاف والبروتينات على السطح
- must show: a cut-away of a virus particle: a round outer envelope with protein spikes, and a coiled strand of genetic material inside
- prompt:

```
2D flat cartoon illustration for a children's science revision page, bright friendly colours, clean plain white background, simple bold shapes with thick outlines, no text, no letters, no numbers, no captions, no words anywhere in the image, educational style for 15-year-olds. Scene: a cut-away of a virus particle: a round outer envelope with protein spikes, and a coiled strand of genetic material inside
```

