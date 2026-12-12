# Term 1 image queue - batch plan

Built from the 348 term 1 unit files in `shared/zunits/` and the picture folder `shared/ill/`.
One row per term 1 lesson that has no usable picture. Nothing was generated and no lesson data was changed.

## Totals

- term 1 lessons across all grades and subjects: **1304**
- lessons that already carry a usable cartoon picture: **425**
- lessons in this queue: **824** = 769 to generate + 55 that only need wiring
- ready prompts: **570**; derived and marked for a read first: **254**; flagged as no sensible single picture: **36**

## Why a lesson is in the queue

| reason | rows | what it means |
|--------|------|---------------|
| `no-pointer` | 496 | the lesson has no `im`, and no picture for it exists in `shared/ill/` |
| `no-pointer-file-exists` | 55 | the lesson has no `im`, but its picture is already in `shared/ill/`: wiring only, nothing to generate |
| `dead-host` | 105 | `im` points at `rouhous.github.io/my-exams-ill/...`, which answers 404 for every path |
| `missing-file` | 37 | `im` points at a local path with no file behind it |
| `old-svg-diagram` | 115 | `im` is one of the hand-coded flat SVG diagrams; 256 of the 265 SVGs carry `<text>`, so the Arabic is baked into the picture, which his rule of 2026-12-10 rules out |
| `old-text-figure` | 71 | `im` is a webp that is a text card or a labelled flat diagram, same problem |

The remaining 425 lessons point at a cartoon illustration of the current family and are left alone.

## Phase 0 - wiring only (no generation, no quota)

The picture already exists in `shared/ill/` but the lesson has no `im`. Details in `t1-wiring-only.json`.

- g6 التربية الإسلامية: 13
- g9 الأحياء: 11
- g9 التربية الإسلامية: 5
- g9 الدراسات الاجتماعية: 8
- g9 الفيزياء: 6
- g9 الكيمياء: 12

## Generation batches, in build order

Grade 5 first, then 6, 7, 8, 9, then 10 to 12; inside a grade the subjects follow the site order. Grade 5 is already complete, so it has no batch.
`ready` prompts can run as they are. `review` prompts were derived from the lesson title and key terms because the unit file has no caption for that lesson, and should be read before they run.

| # | batch | file | rows | ready | review | no single picture | running total |
|---|-------|------|------|-------|--------|-------------------|---------------|
| - | grade 5 | - | 0 | 0 | 0 | 0 | 0 |
| 1 | g6 اللغة العربية | `shared/ill/prompts/g6-arabic-t1.json` | 11 | 11 | 0 | 0 | 11 |
| 2 | g6 التربية الإسلامية | `shared/ill/prompts/g6-islamic-t1.json` | 13 | 12 | 1 | 0 | 24 |
| 3 | g6 العلوم | `shared/ill/prompts/g6-science-t1.json` | 23 | 23 | 0 | 0 | 47 |
| 4 | g6 الدراسات الاجتماعية | `shared/ill/prompts/g6-social-t1.json` | 5 | 0 | 5 | 0 | 52 |
| 5 | g7 اللغة العربية | `shared/ill/prompts/g7-arabic-t1.json` | 26 | 26 | 0 | 0 | 78 |
| 6 | g7 التربية الإسلامية | `shared/ill/prompts/g7-islamic-t1.json` | 27 | 27 | 0 | 0 | 105 |
| 7 | g7 الرياضيات | `shared/ill/prompts/g7-math-t1.json` | 45 | 45 | 0 | 0 | 150 |
| 8 | g7 العلوم | `shared/ill/prompts/g7-science-t1.json` | 19 | 19 | 0 | 0 | 169 |
| 9 | g7 الدراسات الاجتماعية | `shared/ill/prompts/g7-social-t1.json` | 8 | 0 | 8 | 0 | 177 |
| 10 | g8 اللغة العربية | `shared/ill/prompts/g8-arabic-t1.json` | 28 | 28 | 0 | 0 | 205 |
| 11 | g8 التربية الإسلامية | `shared/ill/prompts/g8-islamic-t1.json` | 27 | 27 | 0 | 0 | 232 |
| 12 | g8 الرياضيات | `shared/ill/prompts/g8-math-t1.json` | 35 | 35 | 0 | 0 | 267 |
| 13 | g8 العلوم | `shared/ill/prompts/g8-science-t1.json` | 43 | 43 | 0 | 0 | 310 |
| 14 | g8 الدراسات الاجتماعية | `shared/ill/prompts/g8-social-t1.json` | 8 | 8 | 0 | 0 | 318 |
| 15 | g9 اللغة العربية | `shared/ill/prompts/g9-arabic-t1.json` | 45 | 45 | 0 | 0 | 363 |
| 16 | g9 التربية الإسلامية | `shared/ill/prompts/g9-islamic-t1.json` | 19 | 19 | 0 | 0 | 382 |
| 17 | g9 الرياضيات | `shared/ill/prompts/g9-math-t1.json` | 20 | 20 | 0 | 0 | 402 |
| 18 | g9 الأحياء | `shared/ill/prompts/g9-bio-t1.json` | 7 | 7 | 0 | 0 | 409 |
| 19 | g9 الفيزياء | `shared/ill/prompts/g9-phys-t1.json` | 22 | 22 | 0 | 0 | 431 |
| 20 | g10 اللغة العربية | `shared/ill/prompts/g10-ar-t1.json` | 38 | 38 | 0 | 0 | 469 |
| 21 | g10 التربية الإسلامية | `shared/ill/prompts/g10-islamic-t1.json` | 23 | 23 | 0 | 0 | 492 |
| 22 | g10 الرياضيات | `shared/ill/prompts/g10-math-t1.json` | 19 | 19 | 0 | 0 | 511 |
| 23 | g10 الأحياء | `shared/ill/prompts/g10-bio-t1.json` | 13 | 13 | 0 | 0 | 524 |
| 24 | g10 الكيمياء | `shared/ill/prompts/g10-chem-t1.json` | 16 | 16 | 0 | 0 | 540 |
| 25 | g10 الفيزياء | `shared/ill/prompts/g10-physics-t1.json` | 28 | 28 | 0 | 0 | 568 |
| 26 | g10 الدراسات الاجتماعية | `shared/ill/prompts/g10-so-t1.json` | 10 | 10 | 0 | 0 | 578 |
| 27 | g11 التربية الإسلامية | `shared/ill/prompts/g11-islamic-t1.json` | 1 | 1 | 0 | 0 | 579 |
| 28 | g11 الأحياء | `shared/ill/prompts/g11-bio-t1.json` | 1 | 1 | 0 | 0 | 580 |
| 29 | g11 الحضارة الإسلامية | `shared/ill/prompts/g11-islamic-civ-t1.json` | 1 | 1 | 0 | 0 | 581 |
| 30 | g11 الدراسات الاجتماعية | `shared/ill/prompts/g11-social-t1.json` | 3 | 3 | 0 | 0 | 584 |
| 31 | g12 اللغة العربية | `shared/ill/prompts/g12-arabic-t1.json` | 103 | 0 | 103 | 36 | 687 |
| 32 | g12 التربية الإسلامية | `shared/ill/prompts/g12-islamic-t1.json` | 27 | 0 | 27 | 0 | 714 |
| 33 | g12 الرياضيات المتقدمة | `shared/ill/prompts/g12-mathadv-t1.json` | 24 | 0 | 24 | 0 | 738 |
| 34 | g12 الرياضيات الأساسية | `shared/ill/prompts/g12-mathbasic-t1.json` | 13 | 0 | 13 | 0 | 751 |
| 35 | g12 الأحياء | `shared/ill/prompts/g12-biology-t1.json` | 22 | 0 | 22 | 0 | 773 |
| 36 | g12 الكيمياء | `shared/ill/prompts/g12-chem-t1.json` | 23 | 0 | 23 | 0 | 796 |
| 37 | g12 الفيزياء | `shared/ill/prompts/g12-phys-t1.json` | 28 | 0 | 28 | 0 | 824 |

Total generation rows: 824.

## Flagged: no sensible single picture

These 36 lessons are text, analysis or exercise lessons. A picture would have to be invented rather than read off the lesson, so they are listed with a prompt but should be decided by hand first:

- `g12-arabic-u1-l5` - 1-5 أسئلة النقاش والتحليل
- `g12-arabic-u2-l5` - 2-5 أسئلة النص ونشاطه وحفظه
- `g12-arabic-u2-l7` - 2-7 معاني أبيات النص (شرح)
- `g12-arabic-u3-l4` - 3-4 أسئلة النقاش
- `g12-arabic-u4-l6` - 4-6 خلاصة المحور وأسئلة النقاش
- `g12-arabic-u4-l9` - 4-9 الشرح المعجمي وأسئلة الإعداد المنزلي
- `g12-arabic-u4-l10` - 4-10 أسئلة الشرح والدلالة
- `g12-arabic-u4-l11` - 4-11 الأسئلة التقييمية والنشاط
- `g12-arabic-u4-l15` - 4-15 الشرح المعجمي وأسئلة الإعداد المنزلي
- `g12-arabic-u4-l16` - 4-16 أسئلة الشرح والدلالة والأسئلة التقييمية
- `g12-arabic-u4-l18` - 4-18 الجدلية والاستقرائية والشكية
- `g12-arabic-u4-l19` - 4-19 الشمولية والواقعية والعقلانية
- `g12-arabic-u4-l22` - 4-22 ملحق: فصل (عقل) في المعجم المفهرس
- `g12-arabic-u5-l5` - 5-5 أسئلة النقاش
- `g12-arabic-u5-l8` - 5-8 الشرح المعجمي وأسئلة الإعداد المنزلي
- `g12-arabic-u5-l9` - 5-9 أسئلة الشرح والدلالة والتقييمية
- `g12-arabic-u6-l4` - 6-4 أسئلة النقاش
- `g12-arabic-u6-l7` - 6-7 الشرح المعجمي
- `g12-arabic-u6-l8` - 6-8 أسئلة النص: الإعداد المنزلي والشرح والدلالة
- `g12-arabic-u6-l9` - 6-9 الأسئلة التقييمية والنشاط والحفظ
- `g12-arabic-u7-l2` - 7-2 أسئلة النقاش والنشاط
- `g12-arabic-u7-l5` - 7-5 أسئلة النقاش والنشاط
- `g12-arabic-u7-l8` - 7-8 أسئلة النقاش والنشاط
- `g12-arabic-u8-l1` - 8-1 منهجية التعبير: التعريف
- `g12-arabic-u8-l2` - 8-2 أقسام التعبير: المقدمة والجوهر والخاتمة
- `g12-arabic-u8-l3` - 8-3 التلخيص (1): التعريف والمرحلة الأولى
- `g12-arabic-u8-l4` - 8-4 التلخيص (1): بقية المراحل والتطبيق
- `g12-arabic-u8-l5` - 8-5 التلخيص (2): نص «المرأة والمجتمع»
- `g12-arabic-u8-l6` - 8-6 التلخيص (2): تطبيق الخطوات على النص
- `g12-arabic-u9-l3` - 9-3 عنوان التحقيق الصحفي وأنواعه
- `g12-arabic-u10-l1` - 10-1 تحليل فقرة: النص وتدريباته
- `g12-arabic-u10-l2` - 10-2 تحليل فقرة: التوسع في فكرة معيّنة وخطواته
- `g12-arabic-u10-l3` - 10-3 تحليل نص أدبي: مفهوم التحليل الأدبي
- `g12-arabic-u10-l4` - 10-4 الخطوات العملية للتحليل وأقسامه: المقدمة
- `g12-arabic-u10-l5` - 10-5 جوهر التحليل وخاتمته
- `g12-arabic-u11-l4` - 11-4 التخطيط: المقدمة ووحدات النص المعنوية

## Notes for the run

- Target path per row is `shared/ill/<lesson key>.webp`, 900x675, quality about 82.
- After a picture lands, wire it: set that lesson's `im` to the file and add an Arabic `fc` caption where `fc_present` is false. That edits lesson data, so it stays a separate, deliberate step.
- Rows with `reason: old-svg-diagram` or `old-text-figure` already have a file at the target path; the new picture replaces it in place. The old SVG stays where it is; only the lesson pointer changes.
- Grade 12 in every subject, plus grade 6 and grade 7 social studies, carry no caption in the unit file, which is why those prompts are derived.
- Where a row carries a `note` that another lesson in the same unit reuses the same figure, the two lessons currently share one picture and each needs its own.
