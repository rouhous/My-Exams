# Lesson tagging for unit questions

Every question in `shared/zunits/<grade>-<subject>-u<N>.js` under `units[].tq[]` carries an `l` field: the lesson it belongs to.

- Field name: `l`.
- `l` is 0-based: `l: 0` is the first lesson.
- It follows the order of the same unit's `units[].sum[]`, so `l: 2` is the third summary in that array.
- Minimum four tagged questions per lesson, so no lesson quiz is thin. Where the existing set does not stretch, write new questions to the same standard as the rest of the file (four distinct options, one correct index, an explanation in `e`).
- Data only. `unit.html` already shows "اختبر هذا الدرس ›" for a lesson that has a tagged question and `lesson.html` already builds that lesson's quiz with `unit.tq.filter(q => q.l === li).slice(0, 8)`, so no page or engine change is needed and none should be made for this.

Reference implementation: grade 5 maths term 1 (14 units, 140 questions, 4 or more tagged per lesson).
