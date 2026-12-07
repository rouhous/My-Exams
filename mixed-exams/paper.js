(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const params = new URLSearchParams(location.search);
  const grade = Number(params.get('grade'));
  const track = params.get('track');
  const scope = grade < 11 ? String(grade) : grade + '-' + track;
  /* Final exams 2 and 3 (grades 5-12): full papers with their own all-new banks (<scope>-final2.json, -final3.json). The old random link opens one of them when it exists. */
  const hasBank = n => { try { const x = new XMLHttpRequest(); x.open('HEAD', './' + scope + '-final' + n + '.json', false); x.send(); return x.status === 200; } catch (e) { return false; } };
  let finalNo = 0;
  if (grade >= 5 && grade <= 12 && !/^\d$/.test(params.get('unit') || '')) {
    const asked = Number(params.get('final')) || 0;
    if ((asked === 2 || asked === 3) && hasBank(asked)) finalNo = asked;
    else if (params.get('mode') === 'random') { const pick = 2 + (crypto.getRandomValues(new Uint32Array(1))[0] % 2); if (hasBank(pick)) finalNo = pick; else if (hasBank(2)) finalNo = 2; }
  }
  const finalSuffix = finalNo ? '-final' + finalNo : '-final';
  const randomExam = params.get('mode') === 'random' && !finalNo;
  const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0];
  const validSeed = /^\d{1,10}$/.test(params.get('seed') || '') && Number(params.get('seed')) <= 0xffffffff;
  const seed = randomExam ? (validSeed ? Number(params.get('seed')) : newSeed()) : 20261120 + (grade <= 9 && /^\d$/.test(params.get('unit') || '') ? Number(params.get('unit')) : 0);
  const unitNo = grade >= 5 && grade <= 9 && !randomExam && /^\d$/.test(params.get('unit') || '') ? Number(params.get('unit')) : 0;
  const title = unitNo ? 'Unit ' + unitNo + ' exam' : randomExam ? 'Random exam' : finalNo ? 'Final exam ' + finalNo : 'Comprehensive exam';
  /* The comprehensive exam uses its own all-new bank (<scope>-final.json) when that file exists; unit and random papers keep using <scope>.json. */
  let finalBank = false;
  if (finalNo) finalBank = true;
  else if (!unitNo && !randomExam) { try { const x = new XMLHttpRequest(); x.open('HEAD', './' + scope + '-final.json', false); x.send(); finalBank = x.status === 200; } catch (e) { finalBank = false; } }
  const paperKey = 'my-exams-mixed-v1:' + scope + ':' + (unitNo ? 'unit' + unitNo + '-' : randomExam ? 'random-' : finalBank ? 'final' + (finalNo || '') + '-' : 'fixed-') + seed;
  const storageKey = window.MyExamsJourney?.storageKey(paperKey) || paperKey;
  const cachedPaper = 'my-exams-downloaded-papers-v1';
  const emptyState = () => ({ attemptId: window.MyExamsJourney ? crypto.randomUUID() : null, version: 2, started: null, page: 0, answers: {}, finished: false });
  let state = emptyState();
  let sections = [], interval = 0, bank;
  const assessed = [];
  const media = new Set();

  function escape(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }

  function titleFor(key) {
    if (key === 'grammarvocabulary') return 'Grammar / Vocabulary';
    return key[0].toUpperCase() + key.slice(1).replace(/(\d+)$/, ' $1');
  }

  function file(path) {
    media.add('../' + path);
    return escape('../' + path);
  }

  function shortInput(id, q) {
    /* Official ministry papers show a plain answer line with no caption (the limit is in the instruction). */
    const label = q.maxWords ? 'Answer, up to ' + q.maxWords + (q.maxWords === 1 ? ' word' : ' words') : 'Answer';
    return '<input type="text" name="' + id + '" aria-label="' + label + '" maxlength="250">';
  }

  function radio(id, i, label) {
    return '<input type="radio" name="' + id + '" value="' + i + '" aria-label="' + escape(label) + '">';
  }

  function renderOptions(q, id) {
    if (!q.options) return shortInput(id, q);
    if (q.images) return '<div class="image-options">' + q.images.map((src, i) =>
      '<label class="answer"><b>' + letters[i] + '</b><img src="' + file(src) + '" alt="Picture ' + letters[i] + '">' +
      radio(id, i, 'Option ' + letters[i]) + '</label>').join('') + '</div>';
    return '<div class="answers">' + q.options.map((label, i) =>
      '<label class="answer">' + radio(id, i, label) + '<span>' + (mm ? '' : letters[i] + '. ') + escape(label) + '</span></label>').join('') + '</div>';
  }

  function renderQuestion(q, i, s, omitPassage = false) {
    const id = s.key + '-' + (i + 1);
    assessed.push({ id, q, skill: s.key });
    return '<div class="question" id="' + id + '-item" data-unit="' + q.source.unit + '">' +
      (q.passage && !omitPassage ? '<div class="passage">' + escape(q.passage) + '</div>' : '') +
      '<h3>' + (i + 1) + '. ' + escape(q.stem) + '</h3>' +
      (q.picture ? '<img class="stem-image" src="' + file(q.picture) + '" alt="Picture for item ' + (i + 1) + '">' : '') +
      renderOptions(q, id) + '</div>';
  }

  function renderGrid(s) {
    const { kind, options } = s.grid;
    // Grade 5 vocabulary: picture letters down the left, shuffled words across columns.
    if (bank.grade === 5 && s.key === 'vocabulary' && kind === 'words') {
      const pictures = '<div class="image-options vocabulary-picture-list">' +
        s.questions.map((q,i)=>'<figure><figcaption>'+letters[i]+'</figcaption><img src="'+file(q.picture)+'" alt="Picture '+letters[i]+'"></figure>').join('')+'</div>';
      const headings = '<thead><tr><th scope="col">Picture</th>' + options.map(word =>
        '<th scope="col" class="word-column">'+escape(word)+'</th>').join('')+'</tr></thead>';
      const rows = s.questions.map((q,i)=>{
        const id = s.key+'-'+(i+1);
        assessed.push({id,q,skill:s.key});
        return '<tr id="'+id+'-item" data-unit="'+q.source.unit+'"><th scope="row">'+letters[i]+'</th>' +
          options.map((word,j)=>'<td><label>'+radio(id,j,'Picture '+letters[i]+', '+word)+'</label></td>').join('')+'</tr>';
      }).join('');
      return pictures+'<p class="exam-ar-instruction" lang="ar" dir="rtl">طابق الصور (A–E) مع الكلمات المكتوبة أعلى الأعمدة. توجد كلمة إضافية.</p>'+
        '<div class="vocabulary-grid-wrap"><table class="answer-grid vocabulary-word-grid" aria-label="Match each picture letter with a word">'+headings+'<tbody>'+rows+'</tbody></table></div>';
    }
    const gallery = kind === 'images'
      ? '<div class="image-options">' + options.map((src, i) =>
        '<figure><figcaption>' + letters[i] + '</figcaption><img src="' + file(src) + '" alt="Illustration ' + letters[i] + '"></figure>').join('') + '</div>'
      : '<ol class="words">' + options.map((word, i) => '<li><b>' + letters[i] + '</b> ' + escape(word) + '</li>').join('') + '</ol>';
    let prompts = '';
    if (s.key !== 'listening1') {
      prompts = '<ol>' + s.questions.map((q, i) => '<li>' + (q.picture
        ? '<img class="stem-image" src="' + file(q.picture) + '" alt="Picture for item ' + (i + 1) + '">'
        : escape(q.stem)) + '</li>').join('') + '</ol>';
    }
    const head = '<thead><tr><th scope="col">Item</th>' +
      options.map((_, i) => '<th scope="col">' + letters[i] + '</th>').join('') + '</tr></thead>';
    const rows = s.questions.map((q, i) => {
      const id = s.key + '-' + (i + 1);
      assessed.push({ id, q, skill: s.key });
      return '<tr id="' + id + '-item" data-unit="' + q.source.unit + '"><th scope="row">' + (i + 1) + '</th>' +
        options.map((_, j) => '<td><label>' + radio(id, j, 'Item ' + (i + 1) + ', option ' + letters[j]) + '</label></td>').join('') + '</tr>';
    }).join('');
    const answerTable = prompts + '<table class="answer-grid" aria-label="Shade one answer for each item">' + head + '<tbody>' + rows + '</tbody></table>';
    return s.key.startsWith('reading') ? readingPanes(gallery, answerTable) : gallery + answerTable;
  }

  function renderWriting(task) {
    const figures = [...(task.survey || []), ...(task.chart ? [task.chart] : [])];
    const charts = figures.map(c => window.MyExamsCharts.render(c)).join('');
    const facts = task.facts ? (task.title ? '<div class="fact-box"><b class="fact-title">' + escape(task.title) + '</b><ul>' : '<ul>') + task.facts.map(x => '<li>' + escape(x) + '</li>').join('') + (task.title ? '</ul></div>' : '</ul>') : '';
    const imgs = (task.images || []).map((src, i) => '<img class="stem-image" src="' + file(src) + '" alt="Writing picture ' + (i + 1) + '">').join('');
    const images = (imgs ? '<div class="story-pics">' + imgs + '</div>' : '') + (task.wordBox ? '<div class="word-box"><b>Useful words:</b> ' + task.wordBox.map(escape).join(' &nbsp;·&nbsp; ') + '</div>' : '');
    if (task.tasks && task.tasks.length) {
      const labels = ['A', 'B'];
      return '<div class="writing-task writing-pair" data-unit="' + task.unit + '"><p class="minstr-both">Complete <b>both</b> tasks. Write at least <b>' + escape(task.minWords || 100) + ' words</b> for each task.</p>' +
        task.tasks.map((t, i) => '<div class="writing-sub"><p class="prompt"><b>Writing 2 ' + labels[i] + '</b> (' + escape(t.type) + ')\n' + escape(t.prompt) + '</p><textarea name="' + task.key + labels[i] + '" data-writing data-min-words="' +
          escape(task.minWords || '') + '" aria-label="Write your answer for task ' + labels[i] + '"></textarea><p id="' + task.key + labels[i] + '-words"></p></div>').join('') + '</div>';
    }
    if (task.lead) {
      const bold = t => escape(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
      const plan = (task.plan && task.plan.length) ? '<p class="wplan-h">Use these questions to plan your writing:</p><ul class="wplan">' + task.plan.map(x => '<li>' + escape(x) + '</li>').join('') + '</ul><p class="wclear">Your writing should be <b>clear</b> and <b>organised</b>.</p>' : '';
      const marker = document.body.classList.contains('mm') ? '<table class="wmark"><thead><tr><th>Marker A</th><th>Marker B</th><th>Average</th></tr></thead><tbody><tr><td></td><td></td><td></td></tr></tbody></table>' : '';
      return '<div class="writing-task wm" data-unit="' + task.unit + '"><p class="prompt"><span class="wlead">' + bold(task.lead) + '</span>' +
        (task.topic ? '<span class="wtopic">\u201c' + escape(task.topic) + '\u201d</span>' : '') +
        (task.situation ? '<span class="wsit"><u>Situation</u>: ' + bold(task.situation) + '</span>' : '') + '</p>' + plan +
        '<textarea name="' + task.key + '" data-writing data-min-words="' + escape(task.minWords || '') + '" aria-label="Write your answer"></textarea><p id="' + task.key + '-words"></p>' + marker + '</div>';
    }
    return '<div class="writing-task" data-unit="' + task.unit + '">' + charts + facts + images +
      '<p class="prompt">' + escape(task.prompt) + '</p>' + (task.starter ? '<p class="starter">' + escape(task.starter) + '</p>' : '') + '<textarea name="' + task.key + '" data-writing data-min-words="' +
      escape(task.minWords || '') + '" aria-label="Write your answer"></textarea><p id="' + task.key + '-words"></p></div>';
  }

  function readingPanes(text, questions) {
    const pane = (title, content) => '<div class="exam-dual-panel" tabindex="0" role="region" aria-label="'+title+'">' +
      '<strong class="exam-dual-heading">'+title+'</strong>'+content+'</div>';
    return '<div class="exam-dual-grid">'+pane('Reading text',text)+pane('Questions',questions)+'</div>';
  }

  function prepareMatching(section) {
    const correctTexts = section.questions.map(q => q.options[q.answer]);
    const extra = section.questions.flatMap(q => q.source.options || q.options.filter(option =>
      !q.source.questions.some(original => original.options[original.answer] === option)))
      .find(option => !correctTexts.includes(option));
    if (new Set(correctTexts).size !== correctTexts.length || !extra) return;
    const options = [...correctTexts, extra];
    // Keep the options stable for a saved attempt.
    let x = seed;
    for (let i = options.length - 1; i > 0; i--) {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
      const j = x % (i + 1);
      [options[i], options[j]] = [options[j], options[i]];
    }
    section.matching = options;
    section.questions = section.questions.map((q, i) => ({
      ...q, oldOptions: q.options, options, answer: options.indexOf(correctTexts[i]), matching: true
    }));
  }

  function renderMatching(s) {
    const controls = window.MyExamsSplitPanels;
    const prompts = s.questions.map(q => q.stem);
    return '<p>Write one letter for each numbered text. One choice is extra.</p>' +
      controls.matching(prompts, s.matching, (i, allowed) => {
        const id = s.key + '-' + (i + 1);
        assessed.push({ id, q: s.questions[i], skill: s.key });
        return controls.letterField(i, allowed, 'name="'+id+'" id="'+id+'-item" data-unit="'+s.questions[i].source.unit+'"');
      })+'<div id="match-review" class="exam-match-review"></div>';
  }

  function renderReading(s) {
    let index = 0;
    if (mm && (grade === 5 || grade === 6) && s.groups && s.groups.length === 1 && s.groups[0].questions.every(q => q.options && q.options.length === 2 && /^true$/i.test(q.options[0]) && /^false$/i.test(q.options[1]))) {
      const g = s.groups[0];
      const rows = g.questions.map((q, i) => {
        const id = s.key + '-' + (i + 1);
        assessed.push({ id, q, skill: s.key });
        return '<div class="question tf-row" id="' + id + '-item" data-unit="' + q.source.unit + '"><div class="tf-sentence">' + (i + 1) + '. ' + escape(q.stem) + '</div>' +
          '<label class="tf-cell">' + radio(id, 0, 'True') + '</label><label class="tf-cell">' + radio(id, 1, 'False') + '</label></div>';
      }).join('');
      return '<div class="tf-reading"><div class="passage">' + escape(g.source.passage) + '</div>' +
        '<div class="tf-grid"><div class="tf-head"><strong>Statements</strong><b>True</b><b>False</b></div>' + rows + '</div></div>';
    }
    if (s.groups) {
      const text = s.groups.map(({ source }, i) =>
        '<section><h3>Text '+letters[i]+'</h3><div class="passage">'+escape(source.passage)+'</div></section>').join('');
      const questions = s.groups.map(({ questions }, i) =>
        '<section><h3>Questions for Text '+letters[i]+'</h3>'+questions.map(q => renderQuestion(q,index++,s)).join('')+'</section>').join('');
      return readingPanes(text, questions);
    }
    if (s.questions.every(q => q.passage)) {
      const text = s.questions.map((q,i) => '<h3>Text '+(i+1)+'</h3><div class="passage">'+escape(q.passage)+'</div>').join('');
      return readingPanes(text, s.questions.map((q,i) => renderQuestion(q,i,s,true)).join(''));
    }
    if (bank.grade === 6 && s.key === 'reading1') {
      const groups = [...new Set(s.questions.map(q => q.source.unit))];
      const text = groups.map((unit,i) => {
        const choices = s.questions.find(q => q.source.unit === unit).options;
        return '<h3>Text set '+(i+1)+'</h3>'+choices.map((choice,j) => '<div class="passage"><strong>'+letters[j]+'.</strong> '+escape(choice)+'</div>').join('');
      }).join('');
      const questions = s.questions.map((q,i) => {
        const choices = q.options.map((_,j) => 'Text '+letters[j]);
        return renderQuestion({...q, options:choices, stem:'Text set '+(groups.indexOf(q.source.unit)+1)+' · '+q.stem},i,s);
      }).join('');
      return readingPanes(text, questions);
    }
    return s.questions.map((q,i) => renderQuestion(q,i,s)).join('');
  }

  function arabicExamInstruction(section) {
    if (grade < 5 || grade > 8) return '';
    const key = section.key || '';
    let guidance = '';
    if (section.writing) guidance = 'اقرأ موضوع الكتابة واكتب إجابتك باللغة الإنجليزية في المساحة المخصصة.';
    else if (section.matching) guidance = 'اقرأ النصوص ثم طابق كل نص مع الاختيار المناسب. اكتب حرفًا واحدًا فقط، وهناك اختيار إضافي.';
    else if (section.grid) guidance = key.startsWith('listening')
      ? 'استمع إلى التسجيل، ثم طابق النصوص مع الصور أو الاختيارات المناسبة بتظليل حرف الإجابة.'
      : 'انظر إلى الصور أو الكلمات، ثم ظلل حرف الإجابة المناسبة لكل سؤال.';
    else if (key.startsWith('listening')) guidance = 'استمع إلى التسجيل كاملًا ثم أجب عن الأسئلة. سيُعاد التسجيل مرة ثانية.';
    else if (key.startsWith('reading')) guidance = 'اقرأ النص بعناية، ثم أجب عن الأسئلة اعتمادًا على المعلومات الواردة فيه.';
    else if (key.startsWith('grammar')) guidance = 'اقرأ الجمل أو الفقرة، ثم اختر الإجابة الصحيحة لكل فراغ.';
    else if (key.startsWith('vocabulary')) guidance = 'اقرأ الجمل واختر المفردة المناسبة لكل سؤال.';
    else guidance = 'اقرأ التعليمات جيدًا، ثم أجب عن جميع الأسئلة باللغة الإنجليزية.';
    return '<p class="exam-ar-instruction" lang="ar" dir="rtl">' + guidance + '</p>';
  }

  const gradeWords = ['', '', '', '', '', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
  const ministryPaper = grade >= 5 && grade <= 9;
  const mm = ministryPaper && params.get('layout') !== 'online';
  if (mm) document.body.classList.add('mm');
  if (mm && grade === 6) document.body.classList.add('g6');
  if (mm) document.body.classList.add('gr' + grade);
  function paperStrip() {
    return ministryPaper ? '<div class="paper-strip"><span>ENGLISH, GRADE ' + grade + ', SEMESTER ONE, 1st SESSION</span><span>2026/2027</span></div>' : '';
  }
  function coverSection() {
    if (!ministryPaper) return '';
    const sum = prefix => sections.filter(x => x.key.startsWith(prefix)).reduce((n, x) => n + Number(x.marks), 0);
    const gv = sections.filter(x => x.key === 'grammarvocabulary' || x.key === 'grammar' || x.key === 'vocabulary').reduce((n, x) => n + Number(x.marks), 0);
    const hours = bank.minutes >= 120 ? bank.minutes / 60 + ' hours' : (bank.minutes === 90 ? '1\u00bd hours' : bank.minutes + ' minutes');
    const row = (a, n) => '<tr><th scope="row">' + a + '</th><td>' + n + '</td><td></td><td></td><td></td><td></td></tr>';
    return '<section class="exam-part paper-cover" id="cover"><div class="cover-title"><h2>ENGLISH LANGUAGE TEST</h2><h3>GRADE ' + gradeWords[grade] +
      '</h3><p>Academic Year 2026/2027</p><p>Semester One - First Session</p><p class="cover-kind">' + escape(title) + '</p></div>' +
      '<dl class="cover-fields"><div><dt>GOVERNORATE</dt><dd></dd></div><div><dt>Name</dt><dd></dd></div><div><dt>School</dt><dd></dd></div><div><dt>Class</dt><dd></dd></div></dl>' +
      '<p class="cover-note">Write your answers on the Test Paper</p><p class="cover-time">Time: ' + hours + '</p>' +
      '<table class="cover-marks"><thead><tr><th rowspan="2">ELEMENT</th><th rowspan="2">Marks</th><th colspan="2">Marks awarded</th><th colspan="2">Signature with Name</th></tr>' +
      '<tr><th>In Numbers</th><th>In Words</th><th>First Marker</th><th>Second Marker</th></tr></thead><tbody>' +
      row('LISTENING', sum('listening')) + row('GRM/VCB', gv) + row('READING', sum('reading')) + row('WRITING', sum('writing')) +
      '<tr><th scope="row">TOTAL</th><td>' + bank.marks + '</td><td></td><td></td><td></td><td></td></tr></tbody></table></section>';
  }

  function minstr(s) {
    const B = '<b>shade in the bubble</b>';
    const qs = s.questions || [];
    const noOpts = qs.length && qs.every(q => !q.options);
    let text;
    if (s.writing && s.writing.lead) return '';
    if (s.writing) text = 'Complete the task below.' + (s.writing.minWords ? ' Write at least <b>' + s.writing.minWords + ' words</b>.' : '') + ' Your writing should be <b>clear</b> and <b>well-organised</b>.';
    else if (s.matching) text = 'Read the texts. Match each text with the correct option by shading in the bubble. There is <b>one extra option</b>.';
    else if (s.grid) text = s.key.startsWith('listening') ? 'Listen to the recording twice. Match each text with the correct option by shading in the bubble under it.' : 'Look at the pictures and words. For each item, shade in the bubble under the correct option.';
    else if (s.cloze) text = 'Read the text. For each gap, ' + B + ' next to the correct option.';
    else if (s.key.startsWith('listening')) text = 'You are going to hear some recordings. Listen, then for each item ' + B + ' next to the correct option. You will hear each recording <b>twice</b>.';
    else if ((grade === 5 || grade === 6) && s.groups && s.groups.length === 1 && s.groups[0].questions.every(q => q.options && q.options.length === 2 && /^true$/i.test(q.options[0]) && /^false$/i.test(q.options[1]))) text = 'Read the text. Are the statements <b><u>True</u></b> or <b><u>False</u></b>?<br>For each item, shade in the bubble <span class="tf-bub"></span> under the correct option.';
    else if (s.key.startsWith('reading')) text = noOpts ? 'Read the text. For each item, write a <u>short</u> answer (<b>not more than FOUR WORDS or a NUMBER</b>).' : 'Read the text. Then, for each item, ' + B + ' next to the correct option.';
    else text = noOpts ? 'For each item, write your answer in the space provided.' : 'For each item, ' + B + ' next to the correct option.';
    return '<div class="minstr">' + text + '</div>';
  }

  function listenUrl(sec) {
    const u = new URL(location.href);
    u.hash = '';
    const keep = new URLSearchParams();
    keep.set('grade', String(grade));
    if (track) keep.set('track', track);
    keep.set('mode', randomExam ? 'random' : 'exam');
    if (randomExam) keep.set('seed', String(seed));
    if (unitNo) keep.set('unit', String(unitNo));
    if (finalNo) keep.set('final', String(finalNo));
    keep.set('listen', '1');
    if (sec) keep.set('sec', sec);
    u.search = '?' + keep.toString();
    return u.href;
  }
  function listenQr(sec) {
    const svg = window.MyExamsMinistry && window.MyExamsMinistry.qrSvg ? window.MyExamsMinistry.qrSvg(listenUrl(sec)) : '';
    return svg ? '<div class="listen-qr"><div class="qrimg">' + svg + '</div><div><b>Scan to listen</b><br>Each recording is played twice.<br><small>' +
      escape(listenUrl(sec).replace(/^https?:\/\//, '')) + '</small></div></div>' : '';
  }

  function renderSection(s, idx) {
    const device = s.audio ? (mm ? '' : '<p>Listen to texts 1–5, then listen to the same texts again.</p>') + '<button type="button" id="' + s.key +
      '-prepare">Prepare recording</button><p id="' + s.key + '-audio-status" role="status"></p><audio controls hidden></audio>' : '';
    s.audio?.forEach(({ path }) => file(path));
    let i = 0;
    const spellingGrid = bank.grade === 6 && s.key === 'vocabulary' && !s.grid &&
      s.questions.length === 5 && s.questions.every(q => q.picture);
    const content = spellingGrid ? '<div class="mixed-five-spelling-grid">' +
        s.questions.map((q,index) => renderQuestion(q,index,s)).join('') + '</div>'
      : s.cloze ? '<div class="passage cloze-text">' + escape(s.cloze).replace(/\((\d+)\)/g, '<b>($1)</b> ______') + '</div>' +
          s.questions.map(q => renderQuestion({ ...q, stem: 'Gap ' + (i + 1) }, i++, s)).join('')
      : s.writing ? renderWriting(s.writing)
      : s.matching ? renderMatching(s)
      : s.grid ? renderGrid(s)
      : s.key.startsWith('reading') ? renderReading(s)
      : s.groups ? s.groups.map(({ source, questions }, n) => '<div class="source-group"><h3>' +
          (source.audio ? 'Recording ' : 'Text ') + letters[n] + '</h3>' +
          (source.audio ? '<audio controls preload="none" class="twice" src="' + file(source.audio) + '"></audio>'
            : '<div class="passage">' + escape(source.passage) + '</div>') +
          questions.map(q => renderQuestion(q, i++, s)).join('') + '</div>').join('')
      : s.questions.map(q => renderQuestion(q, i++, s)).join('');
    const last = idx === sections.length - 1;
    return '<section class="exam-part" id="' + s.key + '">' + paperStrip() + '<h2>' + titleFor(s.key) + '<small>' + (s.marks === 2.5 ? '2½' : s.marks) + ' marks</small></h2>' +
      (mm ? minstr(s) : '') + arabicExamInstruction(s) + (mm && s.key.startsWith('listening') ? listenQr(s.key) : '') + device + content +
      (mm && last ? '<div class="mend">[ End of Examination ]</div>' : '') + (mm ? '<div class="mpageno">' + (idx + 1) + '</div>' : '') + '</section>';
  }

  const sampleRate = 24000;

  function wave(clips) {
    const length = clips.reduce((total, c) => total + c.samples.length + c.pause, 0);
    const buffer = new ArrayBuffer(44 + 2 * length);
    const header = new DataView(buffer);
    for (const [offset, label] of [[0, 'RIFF'], [8, 'WAVE'], [12, 'fmt '], [36, 'data']]) {
      for (let i = 0; i < label.length; i++) header.setUint8(offset + i, label.charCodeAt(i));
    }
    header.setUint32(4, buffer.byteLength - 8, true);
    header.setUint32(16, 16, true);
    header.setUint16(20, 1, true);
    header.setUint16(22, 1, true);
    header.setUint32(24, sampleRate, true);
    header.setUint32(28, sampleRate * 2, true);
    header.setUint16(32, 2, true);
    header.setUint16(34, 16, true);
    header.setUint32(40, 2 * length, true);
    let offset = 44;
    for (const { samples, pause } of clips) {
      for (const s of samples) {
        header.setInt16(offset, Math.max(-32768, Math.min(32767, s * 32767)), true);
        offset += 2;
      }
      offset += pause * 2;
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }

  async function prepareAudio(section) {
    const button = $(section.key + '-prepare');
    const status = $(section.key + '-audio-status');
    button.disabled = true;
    status.textContent = 'Preparing the recording…';
    try {
      const Decoder = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const ctx = new Decoder(1, 1, sampleRate);
      const paths = [...new Set(section.audio.map(clip => clip.path))];
      const decoded = new Map(await Promise.all(paths.map(async path => {
        const response = await fetch('../' + path);
        if (!response.ok) throw Error('Recording unavailable');
        const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
        return [path, buffer.getChannelData(0)];
      })));
      const clips = section.audio.map(({path, range, pause}) => ({
        samples: decoded.get(path).subarray(Math.round(range[0] * sampleRate), Math.round(range[1] * sampleRate)),
        pause: Math.round(pause * sampleRate)
      }));
      const audio = $(section.key).querySelector('audio');
      audio.src = URL.createObjectURL(wave(clips));
      audio.hidden = false;
      button.hidden = true;
      status.textContent = 'Recording ready. Press play to begin.';
    } catch {
      status.textContent = 'The recording could not be prepared. Try again after checking your connection.';
      button.disabled = false;
    }
  }

  function persist() {
    try { sessionStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
  }

  function countWords(area) {
    const count = area.value.trim().split(/\s+/).filter(Boolean).length;
    $(area.name + '-words').textContent = count + ' words' + (area.dataset.minWords ? ' · minimum ' + area.dataset.minWords : '');
  }

  function restore() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (saved && (saved.started === null || Number.isFinite(saved.started)) && saved.answers) {
        state = { ...emptyState(), ...saved, version: 2 };
        if (saved.version !== 2) {
          state.page = 0;
          for (const { id, q } of assessed.filter(row => row.q.matching)) {
            const old = saved.answers[id];
            const index = q.options.indexOf(q.oldOptions[Number(old)]);
            if (old !== undefined) state.answers[id] = index >= 0 ? letters[index] : '';
          }
        }
      }
    } catch {}
    for (const input of $('paper').querySelectorAll('input, textarea')) {
      const saved = state.answers[input.name];
      if (input.type === 'radio') input.checked = input.value === saved;
      else input.value = saved || '';
      if (input.tagName === 'TEXTAREA') countWords(input);
    }
    persist();
  }

  function finish(expired = false, move = true) {
    clearInterval(interval);
    const wasFinished = state.finished;
    state.finished = true;
    persist();
    $('finish').disabled = true;
    $('paper').querySelectorAll('input').forEach(input => { input.disabled = true; });
    $('paper').querySelectorAll('textarea').forEach(area => { area.readOnly = true; });
    let correct = 0, unanswered = 0;
    const review = [];
    for (const { id, q, skill } of assessed) {
      const selected = state.answers[id] || '';
      const normalized = selected.trim().toUpperCase();
      const okay = selected.trim() && (q.options
        ? (q.matching ? normalized === letters[q.answer] : Number(selected) === q.answer)
        : window.MyExamsShortAnswers.evaluate(selected, q).correct);
      if (okay) correct++;
      if (!selected.trim()) unanswered++;
      if (!okay && window.MyExamsLearning && q.options) {
        try {
          const n = id.split('-').pop();
          const ctx = { skill: skill, passage: q.passage || q.source && q.source.passage || '', script: q.script || q.source && q.source.script || '' };
          review.push('<section class="exam-review-item"><h3 lang="en" dir="ltr">' + escape(skill.replace(/(\d)$/, ' $1').toUpperCase()) + ' · Item ' + n + (q.stem ? ' · ' + escape(q.stem) : '') + '</h3>' +
            (selected.trim() ? '' : '<p dir="rtl" lang="ar">لم تُجب عن هذا السؤال.</p>') + window.MyExamsLearning.feedback(q, ctx, false) + '</section>');
        } catch (e) { /* the score still shows */ }
      }
    }
    const result = $('result');
    result.hidden = false;
    result.innerHTML = '<h2>' + (expired ? 'Time is up · Result' : 'Your result') +
      '</h2><p class="exam-final-score"><strong>' + correct + ' / ' + assessed.length + '</strong></p>' +
      (review.length ? '<h3 dir="rtl" lang="ar">مراجعة الإجابات الخاطئة (' + review.length + ')</h3>' + review.join('') : '');

    if (!wasFinished) window.MyExamsJourney?.report({earned:correct, possible:assessed.length,
      writingPending:sections.some(section => section.key.startsWith('writing')), attemptId:state.attemptId});
    if (!randomExam) $('retry').hidden = false;
    if (move) { result.focus(); result.scrollIntoView({block:'start',behavior:'smooth'}); }
  }

  function tick(move = true) {
    const seconds = state.started === null ? bank.minutes * 60 : Math.max(0, Math.ceil((state.started + bank.minutes * 60000 - Date.now()) / 1000));
    $('clock').textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n =>
      String(n).padStart(2, '0')).join(':');
    if (!seconds && !state.finished) finish(true, move);
  }

  async function download() {
    const button = $('download');
    const status = $('downloadState');
    button.disabled = true;
    try {
      const cache = await caches.open(cachedPaper);
      const assets = [location.href, './' + scope + (finalBank ? finalSuffix : '') + '.json', './paper.css?v=10', './ministry59.css?v=11', './paper.js?v=30', '../shared/journey-results.js', './assemble.js?v=7',
        '../shared/reading-split.js?v=3', '../shared/reading-split.css?v=5', '../shared/exam-pages.js?v=1', '../shared/exam-pages.css?v=3',
        '../shared/oman-theme.css?v=29', '../shared/short-answer-marking.js',
        '../shared/data-charts.js', '../shared/learning-feedback.js?v=1', ...media];
      let done = 0;
      for (const asset of assets) {
        const url = new URL(asset, location.href);
        const response = await fetch(url);
        if (!response.ok) throw Error('File unavailable');
        await cache.put(url, response);
        status.textContent = 'Downloading ' + ++done + ' / ' + assets.length;
      }
      status.textContent = 'This paper is ready for offline use on this device.';
    } catch {
      status.textContent = 'The download did not finish. Try again while online.';
    } finally {
      button.disabled = false;
    }
  }

  async function init() {
    if (!/^(?:[5-9]|10|1[12]-(?:core|elective))$/.test(scope)) throw Error('Choose a grade from the exam portal.');
    const query = new URLSearchParams({ grade: String(grade), mode: randomExam ? 'random' : 'exam' });
    if (unitNo) query.set('unit', String(unitNo));
    if (grade >= 11) query.set('track', track);
    if (randomExam) {
      $('newPaper').href = '?' + query.toString();
      $('newPaper').hidden = false;
      query.set('seed', String(seed));
      if (!validSeed) history.replaceState(null, '', '?' + query.toString());
    }
    $('gradeLink').href = grade === 12 ? '../grade12-skills.html?track=' + track
      : '../grade-skills.html?grade=' + grade + (grade === 11 ? '&track=' + track : '');
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js', { updateViaCache: 'none' }).catch(() => {});
    let response;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 20000);
        response = await fetch('./' + scope + (finalBank ? finalSuffix : '') + '.json', { signal: ctl.signal });
        clearTimeout(timer);
        if (response.ok) break;
      } catch (e) { response = null; }
      await new Promise(r => setTimeout(r, 800));
    }
    if (!response || !response.ok) throw Error('The question bank could not be loaded. Check the connection and reload the page.');
    bank = await response.json();
    if (unitNo) {
      const only = bank.units.filter(u => u.unit === unitNo);
      if (!only.length) throw Error('This unit is not available for this grade.');
      bank = { ...bank, units: only };
    }
    sections = window.MyExamsMixed.build(bank, seed);
    if (grade >= 7 && grade <= 9) prepareMatching(sections.find(section => section.key === 'reading1'));
    $('title').textContent = title + ' · Grade ' + grade + (grade >= 11 ? ' ' + titleFor(track) : '');
    document.title = $('title').textContent + ' | My Exams';
    $('mobileExamTitle').textContent = title + ' · Grade ' + grade + (grade >= 11 ? ' ' + titleFor(track) : '');
    $('paperMarks').textContent = bank.marks + ' marks · ' + bank.minutes + ' minutes';
    $('paper').innerHTML = coverSection() + sections.map(renderSection).join('');
    $('paper').addEventListener('submit', e => e.preventDefault());
    $('paper').addEventListener('play', event => {
      for (const audio of $('paper').querySelectorAll('audio')) {
        if (audio !== event.target && !audio.paused) audio.pause();
      }
    }, true);
    /* Ministry format: every recording is heard twice with a short gap. The prepared
       Listening 1 track already contains its repeat; group players (Listening 2, and
       upper-grade recordings) replay automatically once after the first play ends. */
    $('paper').addEventListener('ended', event => {
      const audio = event.target;
      if (!audio.matches || !audio.matches('audio.twice') || audio.dataset.replayed) return;
      audio.dataset.replayed = '1';
      audio.currentTime = 0;
      const note = document.createElement('p');
      note.className = 'replay-note';
      note.textContent = 'Listen again.';
      audio.insertAdjacentElement('afterend', note);
      setTimeout(() => { note.remove(); audio.play().catch(() => {}); }, 3000);
    }, true);
    $('paper').addEventListener('input', event => {
      if (state.finished || !event.target.name) return;
      state.answers[event.target.name] = event.target.value;
      if (event.target.tagName === 'TEXTAREA') countWords(event.target);
      persist();
    });
    $('paper').addEventListener('error', event => {
      const img = event.target;
      if (img && img.tagName === 'IMG' && !img.dataset.retried) {
        img.dataset.retried = '1';
        setTimeout(() => { img.src = img.src.split('#')[0] + (img.src.includes('?') ? '&' : '?') + 'r=' + Date.now(); }, 700);
      }
    }, true);
    sections.filter(s => s.audio).forEach(s => { $(s.key + '-prepare').onclick = () => prepareAudio(s); });
    $('download').onclick = download;
    if (params.get('listen') === '1') {
      document.body.classList.add('listen-only');
      const sec = params.get('sec');
      if (sec) {
        const st = document.createElement('style');
        st.textContent = 'body.listen-only #paper>.exam-part:not(#' + sec + '){display:none!important}';
        document.head.appendChild(st);
        const target = sections.find(s => s.key === sec && s.audio);
        if (target) prepareAudio(target);
      }
    }
    if (mm && $('printPaper')) $('printPaper').onclick = () => window.print();
    $('finish').onclick = () => finish();
    $('retry').onclick = () => {
      state = emptyState();
      persist();
      location.reload();
    };
    $('status').hidden = true;
    $('session').hidden = false;
    restore();
    window.MyExamsPages.refresh();
    window.MyExamsPages.restore(Math.max(0, Math.min(state.page, sections.length - 1)));
    $('paper').addEventListener('exam:page', event => {
      state.page = event.detail.index;
      if (state.started === null && !state.finished) state.started = Date.now();
      persist();
      tick(false);
    });
    if (state.started === null && !state.finished) { state.started = Date.now(); persist(); }
    tick(false);
    if ($('finish').disabled) return;
    if (state.finished) finish(false, false);
    else interval = setInterval(tick, 1000);
  }

  init().catch(error => { $('status').textContent = error.message + ' (' + (error.name || 'Error') + ')'; });
})();
