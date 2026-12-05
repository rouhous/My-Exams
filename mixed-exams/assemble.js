/* Shared assembly for the fixed semester review and seeded random papers. */
(function (root) {
  'use strict';

  function random(seed) {
    let state = seed >>> 0;
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function shuffle(values, rng) {
    const items = values.slice();
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function normalized(text) {
    return String(text || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  let looseIdentity = false;
  function identity(q, source) {
    if (looseIdentity) return normalized(q.stem) + '|' + (q.options ? normalized(q.options[q.answer]) : '');
    if (q.point) return q.point;
    if (source.key === 'vocabulary' && q.options) return normalized(q.options[q.answer]);
    return q.target || q.picture || normalized([q.passage || source.passage, q.stem].filter(Boolean).join('\n'));
  }

  function orderedSources(sources, count, rng) {
    const order = shuffle(sources, rng);
    return Array.from({ length: count }, (_, i) => order[i % order.length]);
  }

  function select(sources, rng) {
    looseIdentity = false;
    try { return selectOnce(sources, rng); }
    catch (error) { looseIdentity = true; try { return selectOnce(sources, rng); } finally { looseIdentity = false; } }
  }

  function selectOnce(sources, rng) {
    const template = sources[0];
    const count = template.items || template.marks;
    const isNumbered = Boolean(template.timing);
    const planned = shuffle(sources, rng);
    const perUnit = new Map(planned.map((source, i) => [
      source.unit, Math.floor(count / planned.length) + Number(i < count % planned.length)
    ]));
    const used = new Set();
    const usedImages = new Set();
    let requireDistinctImages = true;
    const results = [];
    const slots = Array.from({ length: count }, (_, i) => template.questions[i]);
    const candidates = slots.map((slot, index) => {
      const kind = ['grammar', 'vocabulary', 'grammarvocabulary'].includes(template.key) ? null : slot?.kind;
      const first = index % planned.length;
      return [...planned.slice(first), ...planned.slice(0, first)].flatMap(source => {
        const entries = isNumbered
          ? [{ q: source.questions[index], i: index }]
          : shuffle(source.questions.map((q, i) => ({ q, i })), rng);
        return entries.filter(({ q }) => q && (!kind || q.kind === kind))
          .map(({ q, i }) => ({ q, i, source, id: identity(q, source) }));
      });
    });
    const order = slots.map((_, i) => i).sort((a, b) => candidates[a].length - candidates[b].length);

    function fill(depth) {
      if (depth === slots.length) return true;
      const index = order[depth];
      for (const { q, i, source, id } of candidates[index]) {
        const remaining = perUnit.get(source.unit);
        if (!remaining || used.has(id)) continue;
        if (requireDistinctImages && (q.images || []).some(picture => usedImages.has(picture))) continue;
        used.add(id);
        if (requireDistinctImages) for (const picture of q.images || []) usedImages.add(picture);
        perUnit.set(source.unit, remaining - 1);
        results[index] = { ...q, source, sourceIndex: i };
        if (fill(depth + 1)) return true;
        perUnit.set(source.unit, remaining);
        used.delete(id);
        if (requireDistinctImages) for (const picture of q.images || []) usedImages.delete(picture);
      }
      return false;
    }

    if (!fill(0)) {
      // Preserve exam availability if a very constrained bank cannot supply unique pictures.
      requireDistinctImages = false;
      used.clear();
      usedImages.clear();
      if (!fill(0)) throw Error('Unable to assemble ' + template.key + ' across all units.');
    }
    return results;
  }

  function gridFor(sources, questions, rng) {
    const count = sources[0].options.length;
    const targets = questions.map(q => q.target);
    const subject = option => String(option).split('/').pop().replace(/\.[a-z0-9]+$/i, '').replace(/-(?:[a-z]{0,3}\d?[a-z]?\d?[a-z]|v\d+[a-z]?)$/i, '');
    const used = new Set(targets.map(subject));
    const distractors = [...new Set(sources.flatMap(s => s.options))].filter(option => !targets.includes(option));
    const unique = shuffle(distractors, rng).filter(option => !used.has(subject(option)) && used.add(subject(option)));
    const options = shuffle([...targets, ...unique.slice(0, count - targets.length)], rng);
    return { kind: sources[0].grid, options };
  }

  function groupBySource(questions) {
    const groups = new Map();
    for (const q of questions) {
      if (!groups.has(q.source.unit)) groups.set(q.source.unit, { source: q.source, questions: [] });
      groups.get(q.source.unit).questions.push(q);
    }
    return [...groups.values()].map(group => ({
      ...group, questions: group.questions.sort((a, b) => a.sourceIndex - b.sourceIndex)
    }));
  }

  function build(bank, seed) {
    const rng = random(seed);
    const writingOrder = orderedSources(bank.units, 2, rng);
    return bank.units[0].sections.map((template, index) => {
      const sources = bank.units.map(u => ({ ...u.sections[index], unit: u.unit }));
      const key = template.key;
      if (key.startsWith('writing')) {
        const source = sources.find(s => s.unit === writingOrder[Number(key.slice(-1)) - 1].unit);
        return { key, marks: template.marks, writing: source };
      }
      if (key === 'grammarvocabulary' && sources.every(s => s.cloze)) {
        const unit = shuffle(sources, rng)[0];
        const questions = unit.cloze.gaps.map(i => {
          const q = { ...unit.questions[i], source: unit, sourceIndex: i };
          const order = shuffle(q.options.map((_, k) => k), rng);
          q.options = order.map(k => q.options[k]);
          q.answer = order.indexOf(q.answer);
          return q;
        });
        return { key, marks: template.marks, questions, cloze: unit.cloze.text };
      }
      /* Spec: Listening 2 is ONE dialogue and Reading 2 is ONE text, so take all of its questions from a single unit. */
      const single = (key === 'reading2' || key === 'listening2') && sources.length > 1 && sources.every(s => s.passage || s.script)
        ? (() => { const unit = shuffle(sources, rng)[0]; return unit.questions.map((q, i) => ({ ...q, source: unit, sourceIndex: i })); })()
        : null;
      const selected = single || select(sources, rng);
      const grid = template.grid ? gridFor(sources, selected, rng) : null;
      for (const q of selected) {
        if (grid) {
          q.options = grid.options;
          q.answer = q.options.indexOf(q.target);
        } else if (q.options && q.kind !== 'tf' && q.kind !== 'match') {
          const order = shuffle(q.options.map((_, i) => i), rng);
          q.options = order.map(i => q.options[i]);
          if (q.images) q.images = order.map(i => q.images[i]);
          q.answer = order.indexOf(q.answer);
        }
      }
      const groups = !template.timing && (template.audio || template.passage) ? groupBySource(selected) : null;
      const questions = groups ? groups.flatMap(g => g.questions) : selected;
      const audio = template.timing ? numberedAudio(questions) : null;
      return { key, marks: template.marks, questions, groups, grid, audio };
    });
  }

  function numberedAudio(questions) {
    const first = questions[0].source;
    const tracks = questions.map(({ source, sourceIndex }) => ({
      path: source.audio, range: source.timing.items[sourceIndex], pause: 3
    }));
    return [
      { path: first.audio, range: first.timing.intro, pause: 3 },
      ...tracks,
      { path: first.audio, range: first.timing.repeat, pause: 2 },
      ...tracks
    ];
  }

  root.MyExamsMixed = { build };
})(typeof window === 'undefined' ? globalThis : window);
