/* Ministry-style interactive exam engine (My Exams).
   Renders the 9-section diploma paper (Grades 11-12) as paged sheets mirroring
   the official paper, with clickable bubbles, writable lines,
   a paged navigation bar, countdown timer and objective marking. */
(function (g) {
'use strict';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let SESSION_HDR = "Diploma, English 'Core', Semester One - First Session";
let YEAR = '2026/2027';
let DURATION_AR = 'ثلاث ساعات';
let TOTAL_MARKS = 70;
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = n => String(n).replace(/\d/g, d => AR_DIGITS[Number(d)]);
const CORE_ORDER = ['lst1', 'lst2', 'grm', 'vcb', 'rdg1', 'rdg2', 'rdg3', 'wrt1', 'wrt2'];
const NAMES = { lst1: 'Listening 1', lst2: 'Listening 2', grm: 'Grammar', vcb: 'Vocabulary', rdg1: 'Reading 1', rdg2: 'Reading 2', rdg3: 'Reading 3', wrt1: 'Writing 1', wrt2: 'Writing 2' };
const BUB = '<span class="mbub" aria-hidden="true"></span>';

function mcItem(id, num, stem, options) {
  return '<div class="q mq"><div class="mstem"><b>' + num + '.</b>&nbsp;&nbsp;' + esc(stem) + '</div>' +
    '<div class="mopts" role="radiogroup" aria-label="Item ' + num + '">' +
    options.map((o, j) =>
      '<label class="mopt"><input class="mr" type="radio" name="' + id + '" value="' + j + '">' + BUB + '<span class="ot">' + esc(o) + '</span></label>'
    ).join('') + '</div></div>';
}

function shortItem(id, num, stem) {
  return '<div class="q mq"><div class="mstem"><b>' + num + '.</b>&nbsp;&nbsp;' + esc(stem) + '</div>' +
    '<input type="text" class="mans" name="' + id + '" maxlength="160" autocomplete="off" aria-label="Answer ' + num + '"></div>';
}

function tfItem(id, num, passage, stem) {
  return '<div class="q mq"><div class="mbox">' + esc(passage) + '</div>' +
    '<div class="mtf"><div class="mtfhead"><div class="hb"><div>True</div><div>False</div></div></div>' +
    '<div class="mtfrow"><div class="st"><b>' + num + '.</b>&nbsp;&nbsp;' + esc(stem) + '</div>' +
    '<div class="bs" role="radiogroup" aria-label="Item ' + num + '">' +
    '<label><input class="mr" type="radio" name="' + id + '" value="0">' + BUB + '</label>' +
    '<label><input class="mr" type="radio" name="' + id + '" value="1">' + BUB + '</label>' +
    '</div></div></div></div>';
}

function tfRow(id, num, stem) {
  return '<div class="q mq"><div class="mtf"><div class="mtfhead"><div class="hb"><div>True</div><div>False</div></div></div>' +
    '<div class="mtfrow"><div class="st"><b>' + num + '.</b>&nbsp;&nbsp;' + esc(stem) + '</div>' +
    '<div class="bs" role="radiogroup" aria-label="Item ' + num + '">' +
    '<label><input class="mr" type="radio" name="' + id + '" value="0">' + BUB + '</label>' +
    '<label><input class="mr" type="radio" name="' + id + '" value="1">' + BUB + '</label>' +
    '</div></div></div></div>';
}

function noteItem(id, num, stem) {
  return '<div class="q mq"><div class="mstem"><b>' + num + '.</b>&nbsp;&nbsp;' + esc(stem) + ': ' +
    '<input type="text" class="mans minline" name="' + id + '" maxlength="80" autocomplete="off" aria-label="Answer ' + num + '"></div></div>';
}

function gapItem(id, num, stem) {
  const h = esc(stem).replace(/_{2,}/, '<input type="text" class="mans minline" name="' + id + '" maxlength="80" autocomplete="off" aria-label="Answer ' + num + '">');
  return '<div class="q mq"><div class="mstem"><b>' + num + '.</b>&nbsp;&nbsp;' + h + '</div></div>';
}

function matchItem(id, num, stem, options) {
  return '<div class="q mq"><div class="mstem"><b>' + num + '.</b>&nbsp;&nbsp;' + esc(stem) + ' ' +
    '<select class="mmatch" name="' + id + '" aria-label="Heading choice for item ' + num + '">' +
    '<option value="">—</option>' +
    options.map((o, j) => '<option value="' + j + '">' + esc(o) + '</option>').join('') +
    '</select></div></div>';
}

/* Elective track (6 sections): mixed MC/TF listening, note completion,
   gap-fill, short answers and paragraph-heading matching. */
function electSheetsFor(cfg, key, sec, st, questions, sheets, nextNo, full) {
  const qs = sec.questions || [], end = st + qs.length - 1;
  const pushQ = (id, q) => questions.push({ id, key, q });
  const SA = 'For each item, write a <u>short</u> answer (<b>not more than FOUR WORDS or a NUMBER</b>).';
  const TFI = 'Are the statements <b>True</b> or <b>False</b>? Shade in the bubble (' + BUB + ') under the correct option.';
  if (key === 'lst1') {
    let b = secHeader('Listening 1  (Items ' + st + ' – ' + end + ')', sec.marks);
    b += '<div class="minstr">You are going to hear a conversation.<br><b style="font-style:italic"><u>Part One</u></b>: <i>For each item, shade in the bubble (' + BUB + ') next to the correct option.</i></div>';
    b += listenBox(cfg.audio.lst1, sec.verifiedAudio);
    if (cfg.mode === 'skill' && sec.script) b += '<details><summary>Teacher script (supervised practice only)</summary><div class="mscript">' + esc(sec.script) + '</div></details>';
    let parted = false;
    qs.forEach((q, i) => { const id = key + '-' + i; pushQ(id, q);
      if (q.type === 'tf' && !parted) { parted = true; b += '<div class="minstr" style="margin-top:14px"><b style="font-style:italic"><u>Part Two</u></b>: <i>' + TFI + '</i></div>'; }
      b += q.type === 'tf' ? tfRow(id, st + i, q.stem) : mcItem(id, st + i, q.stem, q.options); });
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'left') });
  } else if (key === 'lst2') {
    const isNote = (qs[0].type === 'note');
    let b = secHeader('Listening 2  (Items ' + st + ' – ' + end + ')', sec.marks);
    b += '<div class="minstr">You are going to hear a talk.<br><b style="font-style:italic"><u>Part One</u></b>: <i>' +
      (isNote ? 'Complete the notes. Write <b>NO MORE THAN TWO WORDS</b> for each answer.' : SA) + '</i></div>';
    b += listenBox(cfg.audio.lst2, sec.verifiedAudio);
    if (cfg.mode === 'skill' && sec.script) b += '<details><summary>Teacher script (supervised practice only)</summary><div class="mscript">' + esc(sec.script) + '</div></details>';
    let parted = false;
    qs.forEach((q, i) => { const id = key + '-' + i; pushQ(id, q); const ty = q.type || 'short';
      if (!parted && ((isNote && ty === 'short') || (!isNote && ty === 'gap'))) { parted = true;
        b += '<div class="minstr" style="margin-top:14px"><b style="font-style:italic"><u>Part Two</u></b>: <i>' + (ty === 'gap' ? 'Complete each sentence with <b>ONE or TWO words</b>.' : SA) + '</i></div>'; }
      b += ty === 'note' ? noteItem(id, st + i, q.stem) : ty === 'gap' ? gapItem(id, st + i, q.stem) : shortItem(id, st + i, q.stem); });
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'left') });
  } else if (key === 'rdg1') {
    let a = secHeader('Reading 1  (Items ' + st + ' – ' + end + ')', sec.marks);
    a += '<div class="minstr">Read the text. Then complete the tasks.</div>';
    a += '<div class="mpass">' + esc(sec.passage) + '</div>';
    sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
    const firstT = qs[0].type || 'short';
    let b = secHeader('Reading 1', 0, true);
    b += '<div class="minstr"><b style="font-style:italic"><u>Task One</u></b>: <i>' + (firstT === 'tf' ? TFI : SA) + '</i></div>';
    let parted = false;
    qs.forEach((q, i) => { const id = key + '-' + i; pushQ(id, q); const ty = q.type || 'short';
      if (!parted && ty !== firstT) { parted = true;
        b += '<div class="minstr" style="margin-top:14px"><b style="font-style:italic"><u>Task Two</u></b>: <i>' + (ty === 'tf' ? TFI : ty === 'gap' ? 'Complete each sentence with <b>NO MORE THAN THREE WORDS</b>.' : SA) + '</i></div>'; }
      b += ty === 'tf' ? tfRow(id, st + i, q.stem) : ty === 'gap' ? gapItem(id, st + i, q.stem) : shortItem(id, st + i, q.stem); });
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
  } else if (key === 'rdg2') {
    let a = secHeader('Reading 2  (Items ' + st + ' – ' + end + ')', sec.marks);
    a += '<div class="minstr">Read the text. Then complete the tasks.</div>';
    a += '<div class="mpass">' + esc(sec.passage) + '</div>';
    sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
    let b = secHeader('Reading 2', 0, true);
    b += '<div class="minstr"><b style="font-style:italic"><u>Task One</u></b>: <i>For each item, shade in the bubble (' + BUB + ') next to the correct option.</i></div>';
    let parted = false;
    qs.forEach((q, i) => { const id = key + '-' + i; pushQ(id, q); const ty = q.type || 'mc';
      if (ty === 'match' && !parted) { parted = true;
        b += '<div class="minstr" style="margin-top:14px"><b style="font-style:italic"><u>Task Two</u></b>: <i>Choose the most suitable heading for each paragraph from the list. There are <b>THREE extra headings</b> you do not need.</i></div>'; }
      b += ty === 'match' ? matchItem(id, st + i, q.stem, q.options) : mcItem(id, st + i, q.stem, q.options); });
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
  } else {
    const wnum = key === 'wrt1' ? 1 : 2;
    let a = secHeader('Writing ' + wnum, sec.marks);
    a += '<div class="minstr">Complete the following task. Write at least <b>' + sec.minWords + ' words</b>.</div>';
    a += '<div class="wprompt">' + esc(sec.prompt) + '</div>';
    if (sec.chart && window.MyExamsCharts) a += '<div class="mchart">' + window.MyExamsCharts.render(sec.chart) + '</div>';
    a += '<div class="wguid">Your writing should be <b>clear</b> and <b>well-organised</b>.</div>';
    a += ruledArea('write-' + key, 10);
    sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
    let b = secHeader('Writing ' + wnum, 0, true);
    b += ruledArea('write-' + key + '-cont', 12);
    if (full && key === 'wrt2') b += '<div class="mend">[ End of Examination ]</div><button type="button" class="mfinbig" data-mfinish>Finish and review</button>';
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
  }
}

/* Grade 10 layout (8 sections, 60 marks): MC conversation listening,
   short+TF talk, vocabulary cloze, either/or grammar dialogue,
   MC+completion reading, short+TF reading, chart writing and email.
   Item numbering restarts per skill group, as on the official paper. */
function g10ScoreBox(label, marks) {
  return '<div class="mscorebox"><span>' + esc(label) + ' SCORE</span><b>' + marks + '</b></div>';
}

function g10Markers() {
  return '<div class="mmarkers"><span>Marker A</span><span>Marker B</span><span>Average</span></div>';
}

function g10SheetsFor(cfg, key, sec, st, questions, sheets, nextNo, full) {
  const qs = sec.questions || [], end = st + qs.length - 1;
  const pushQ = (id, q) => questions.push({ id, key, q });
  const MCI = 'For each item, shade in the bubble (' + BUB + ') next to the correct option.';
  const SA = 'For each item, write a <u>short</u> answer (<b>not more than FOUR WORDS or a NUMBER</b>).';
  const TFI = 'Are the statements <b>True</b> or <b>False</b>? Shade in the bubble (' + BUB + ') under the correct option.';
  const S = cfg.sections || {};
  if (key === 'lst1') {
    let b = secHeader('LISTENING 1  (Items ' + st + '-' + end + ')', sec.marks);
    b += '<div class="minstr">You are going to hear a conversation' + (sec.speakersLabel ? ' between ' + esc(sec.speakersLabel) : '') + '. Listen, and shade in the bubble (' + BUB + ') next to the correct option.</div>';
    b += listenBox(cfg.audio.lst1, sec.verifiedAudio);
    if (cfg.mode === 'skill' && sec.script) b += '<details><summary>Teacher script (supervised practice only)</summary><div class="mscript">' + esc(sec.script) + '</div></details>';
    qs.forEach((q, i) => { const id = key + '-' + i; pushQ(id, q); b += mcItem(id, st + i, q.stem, q.options); });
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'left') });
  } else if (key === 'lst2') {
    let b = secHeader('LISTENING 2  (Items ' + st + '-' + end + ')', sec.marks);
    b += '<div class="minstr">You are going to hear a talk.<br><b style="font-style:italic"><u>Task One</u></b>: <i>' + SA + '</i></div>';
    b += listenBox(cfg.audio.lst2, sec.verifiedAudio);
    if (cfg.mode === 'skill' && sec.script) b += '<details><summary>Teacher script (supervised practice only)</summary><div class="mscript">' + esc(sec.script) + '</div></details>';
    let parted = false;
    qs.forEach((q, i) => { const id = key + '-' + i; pushQ(id, q); const ty = q.type || 'short';
      if (ty === 'tf' && !parted) { parted = true; b += '<div class="minstr" style="margin-top:14px"><b style="font-style:italic"><u>Task Two</u></b>: <i>' + TFI + '</i></div>'; }
      b += ty === 'tf' ? tfRow(id, st + i, q.stem) : shortItem(id, st + i, q.stem); });
    b += g10ScoreBox('LISTENING', Number(S.lst1 && S.lst1.marks || 0) + Number(sec.marks || 0));
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'left') });
  } else if (key === 'vcb') {
    let b = secHeader('VOCABULARY  (Items ' + st + '-' + end + ')', sec.marks);
    b += '<div class="minstr">Read the text, then ' + MCI.charAt(0).toLowerCase() + MCI.slice(1) + '</div>';
    qs.forEach((q, i) => pushQ(key + '-' + i, q));
    b += vocabHTML(sec, st, qs);
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'left') });
  } else if (key === 'grm') {
    let b = secHeader('GRAMMAR  (Items ' + st + '-' + end + ')', sec.marks);
    b += '<div class="minstr">' + MCI + '</div>';
    qs.forEach((q, i) => pushQ(key + '-' + i, q));
    b += dialogueHTML(sec, st, qs, key);
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'left') });
  } else if (key === 'rdg1') {
    let a = secHeader('READING 1  (Items ' + st + '-' + end + ')', sec.marks);
    a += '<div class="minstr">Read the text. Then complete the two tasks.</div>';
    a += '<div class="mpass">' + esc(sec.passage) + '</div>';
    sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
    let b = secHeader('READING 1', 0, true);
    b += '<div class="minstr"><b style="font-style:italic"><u>Task One</u></b>: <i>' + MCI + '</i></div>';
    let parted = false;
    qs.forEach((q, i) => { const id = key + '-' + i; pushQ(id, q); const ty = q.type || 'mc';
      if (ty === 'gap' && !parted) { parted = true;
        b += '<div class="minstr" style="margin-top:14px"><b style="font-style:italic"><u>Task Two</u></b>: <i>Complete each sentence with <b>NO MORE THAN TWO WORDS or a NUMBER</b>.</i></div>'; }
      b += ty === 'gap' ? gapItem(id, st + i, q.stem) : mcItem(id, st + i, q.stem, q.options); });
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
  } else if (key === 'rdg2') {
    let a = secHeader('READING 2  (Items ' + st + '-' + end + ')', sec.marks);
    a += '<div class="minstr">Read the text. Then complete the two tasks.</div>';
    a += '<div class="mpass">' + esc(sec.passage) + '</div>';
    sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
    let b = secHeader('READING 2', 0, true);
    b += '<div class="minstr"><b style="font-style:italic"><u>Task One</u></b>: <i>' + SA + '</i></div>';
    let parted = false;
    qs.forEach((q, i) => { const id = key + '-' + i; pushQ(id, q); const ty = q.type || 'short';
      if (ty === 'tf' && !parted) { parted = true; b += '<div class="minstr" style="margin-top:14px"><b style="font-style:italic"><u>Task Two</u></b>: <i>' + TFI + '</i></div>'; }
      b += ty === 'tf' ? tfRow(id, st + i, q.stem) : shortItem(id, st + i, q.stem); });
    b += g10ScoreBox('READING', Number(S.rdg1 && S.rdg1.marks || 0) + Number(sec.marks || 0));
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
  } else {
    const wnum = key === 'wrt1' ? 1 : 2;
    let a = secHeader('WRITING ' + wnum, sec.marks);
    if (key === 'wrt1') {
      a += '<div class="minstr">Describe the chart below. Write at least <b>' + sec.minWords + ' words</b>.</div>';
      a += '<div class="wprompt">' + esc(sec.prompt) + '</div>';
      if (sec.chart && window.MyExamsCharts) a += '<div class="mchart">' + window.MyExamsCharts.render(sec.chart) + '</div>';
    } else {
      a += '<div class="minstr">Complete the following task. Write at least <b>' + sec.minWords + ' words</b>.</div>';
      a += '<div class="wprompt">' + esc(sec.prompt) + '</div>';
    }
    a += '<div class="wguid">Your writing should be <b>clear</b> and <b>well-organised</b>.</div>';
    a += ruledArea('write-' + key, 9);
    sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
    let b = secHeader('WRITING ' + wnum, 0, true);
    b += ruledArea('write-' + key + '-cont', 11);
    b += g10Markers();
    if (full && key === 'wrt2') b += '<div class="mend">[ End of Examination ]</div><button type="button" class="mfinbig" data-mfinish>Finish and review</button>';
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
  }
}

function secHeader(title, marks, continued) {
  if (continued) return '<div class="msec"><div class="cont">' + esc(title) + ' (continued)</div><div></div></div>';
  return '<div class="msec"><div>' + esc(title) + '</div><div>(' + marks + ' marks)</div></div>';
}

function listenBox(url, verified) {
  if (url) return '<div class="mlisten"><span class="lab">&#9654; Listen</span><audio controls preload="metadata" src="' + esc(url) + '"></audio></div>' +
    '<div class="mnote">' + (verified ? 'Source-matched recording, read twice.' : 'Recording is played twice.') + '</div>';
  return '<div class="mnote">No verified recording online: the teacher reads the script twice.</div>';
}

function furniture(pageNo, side) {
  const strip = s => '<div class="mstrip ' + s + '"><span>Do not write in this space</span></div>';
  return '<div class="mhdr"><div>' + esc(SESSION_HDR) + '</div><div>Academic Year: ' + YEAR + '</div></div>' +
    strip(side || 'left') +
    '<div class="mbot b' + (side === 'right' ? 'r' : 'l') + '">Do not write in this space</div>' +
    (pageNo ? '<div class="mpageno">' + pageNo + '</div>' : '');
}

function sheet(content, pageNo, side, extraClass) {
  return '<div class="msheet' + (extraClass ? ' ' + extraClass : '') + '" data-mpage="' + (pageNo || 0) + '">' +
    furniture(pageNo, side) + '<div class="mbody">' + content + '</div>' +
    '<div class="mwm">Mr. Houssem Rouatbi</div></div>';
}

function zawityCover(cfg) {
  const S = cfg.sections || {}, ORD = cfg.order || CORE_ORDER;
  const sum = (ks) => ks.reduce((n, k) => n + (S[k] && S[k].marks ? Number(S[k].marks) : 0), 0);
  const groups = [['LISTENING', ['lst1', 'lst2']], ['GRM/VCB', ['grm', 'vcb']], ['READING', ['rdg1', 'rdg2', 'rdg3']], ['WRITING', ['wrt1', 'wrt2']]]
    .filter(g => g[1].some(k => ORD.indexOf(k) >= 0));
  const rows = groups.map(g => '<tr><th>' + g[0] + '</th><th class="mk">' + sum(g[1]) + '</th><td></td><td></td><td></td><td></td><td></td></tr>').join('');
  const total = groups.reduce((n, g) => n + sum(g[1]), 0);
  const hrs = cfg.durationMinutes === 150 ? '2\u00bd hours' : (cfg.durationMinutes / 60) + ' hours';
  return '<div class="msheet mcover mzc" data-mpage="0"><div class="zc">' +
    '<div class="zc-top"><div>SULTANATE OF OMAN<br>MINISTRY OF EDUCATION</div><img src="' + cfg.logoBase + 'emblem.jpg" alt=""><div class="zc-yr">' + esc(cfg.zYear || '2026/2027') + '</div></div>' +
    '<h2>ENGLISH LANGUAGE TEST</h2><h3>GRADE ' + esc(cfg.zGrade || 'ELEVEN') + ' \u2018' + esc(cfg.zTrack || 'CORE') + '\u2019</h3>' +
    '<h4>Semester One<br>First Session</h4><div class="zc-prac">(Practice paper \u00b7 ' + esc(cfg.scopeLine || '') + ')</div>' +
    '<table class="zc-id"><tr><th>Name</th><td colspan="3"></td></tr><tr><th>School</th><td></td><th class="cl">Class</th><td class="clv"></td></tr></table>' +
    '<div class="zc-box">Write your answers on the Test Paper<div class="zc-row"><span>Time: ' + hrs + '</span><span>Pages: ' + (cfg.printedPages || 14) + '</span></div></div>' +
    '<table class="zc-gr"><tr><th colspan="2" rowspan="2">ELEMENT</th><th colspan="2" rowspan="2">Marks</th><th>Red Marker</th><th>Green Marker</th><th>Blue Checker</th></tr><tr><th>Name</th><th>Name</th><th>Name</th></tr>' +
    groups.map(g => '<tr><th>' + g[0] + '</th><th class="mk">' + sum(g[1]) + '</th><td></td><td></td><td></td><td></td><td></td></tr>').join('') +
    '<tr class="tot"><th>TOTAL</th><th class="mk">' + total + '</th><td></td><td></td><td></td><td></td><td></td></tr></table>' +
    '<div class="startrow"><button type="button" class="mfinbig" data-mstart>\u0627\u0628\u062f\u0623 \u0627\u0644\u0627\u0645\u062a\u062d\u0627\u0646 \u00b7 Start</button></div>' +
    '</div><div class="mwm">Mr. Houssem Rouatbi</div></div>';
}

function g10Cover(cfg) {
  const S = cfg.sections || {};
  const m = k => S[k] && S[k].marks ? Number(S[k].marks) : 0;
  const rows = [['LISTENING', m('lst1') + m('lst2')], ['VOCABULARY', m('vcb')], ['GRAMMAR', m('grm')], ['READING', m('rdg1') + m('rdg2')], ['WRITING', m('wrt1') + m('wrt2')]];
  const total = rows.reduce((n, r) => n + r[1], 0);
  return '<div class="msheet mcover mzc" data-mpage="0"><div class="zc">' +
    '<div class="zc-top"><div>SULTANATE OF OMAN<br>MINISTRY OF EDUCATION</div><img src="' + cfg.logoBase + 'emblem.jpg" alt=""><div class="zc-yr">' + esc(cfg.zYear || '2026/2027') + '</div></div>' +
    '<h2>ENGLISH LANGUAGE TEST</h2><h3>GRADE TEN</h3>' +
    '<h4>Semester One<br>First Session</h4><div class="zc-prac">(Practice paper \u00b7 ' + esc(cfg.scopeLine || '') + ')</div>' +
    '<table class="zc-id"><tr><th>Name</th><td colspan="3"></td></tr><tr><th>School</th><td></td><th class="cl">Class</th><td class="clv"></td></tr></table>' +
    '<div class="zc-box">Write your answers on the Test Paper<div class="zc-row"><span>Total Marks: ' + total + '</span></div><div class="zc-row"><span>Time: 2\u00bd hours</span><span>Pages: ' + (cfg.printedPages || 12) + '</span></div></div>' +
    '<table class="zc-gr zc-g10"><tr><th rowspan="2">ELEMENT</th><th colspan="2">Marks</th><th colspan="2">Signature with Name</th></tr>' +
    '<tr><th>In Numbers</th><th>In Words</th><th>First Marker</th><th>Second Marker</th></tr>' +
    rows.map(r => '<tr><th>' + r[0] + '</th><th class="mk">' + r[1] + '</th><td></td><td></td><td></td></tr>').join('') +
    '<tr class="tot"><th>TOTAL</th><th class="mk">' + total + '</th><td></td><td></td><td></td></tr></table>' +
    '<div class="startrow"><button type="button" class="mfinbig" data-mstart>\u0627\u0628\u062f\u0623 \u0627\u0644\u0627\u0645\u062a\u062d\u0627\u0646 \u00b7 Start</button></div>' +
    '</div><div class="mwm">Mr. Houssem Rouatbi</div></div>';
}

function coverSheet(cfg) {
  if (cfg.coverModel === 'g10') return g10Cover(cfg);
  if (cfg.coverModel === 'zawity') return zawityCover(cfg);
  return '<div class="msheet mcover" data-mpage="0"><div class="mcov">' +
    '<div class="logos"><img src="' + cfg.logoBase + 'logo_ceam.png" alt=""><img src="' + cfg.logoBase + 'logo_ministry.png" alt=""></div>' +
    '<div class="titles">' +
    '<div class="t1">امتحان دبلوم التعليم العام (تجريبي)</div>' +
    '<div class="tscope">' + esc(cfg.scopeLine) + '</div>' +
    '<div class="t2">الفصل الدراسي الأول - الدور الأول</div>' +
    '<div class="t3">للعام الدراسي ١٤٤٩ / ١٤٤٨ هـ - ٢٠٢٧ / ٢٠٢٦ م</div>' +
    '</div>' +
    '<div class="plabel">' + esc(cfg.paperLabel) + '</div>' +
    '<div class="abox"><div class="inforow">' +
    '<div><span class="hd">تنبيه:</span><div style="margin-top:6px"><b>المادة:</b> <span class="ltr">English Language ‘Core’</span></div></div>' +
    '<div><div>• زمن الإجابة: ' + esc(DURATION_AR) + '.</div><div>• الأسئلة في ( ' + arNum(cfg.printedPages || 14) + ' ) صفحة.</div><div>• الإجابة في الورقة نفسها.</div></div>' +
    '</div></div>' +
    '<div class="abox"><div class="hd" style="text-align:center">تعليمات مهمة:</div><ul style="margin-top:8px">' +
    '<li>- يجب الحضور إلى قاعة الامتحان قبل عشر دقائق على الأقل من بدء زمن الامتحان.</li>' +
    '<li>- يجب إحضار أصل ما يثبت الهوية وإبرازها للعاملين بالامتحانات.</li>' +
    '<li>- يحظر على الممتحنين اصطحاب الهواتف النقالة وأجهزة النداء الآلي وآلات التصوير والحواسيب الشخصية والساعات الرقمية الذكية والآلات الحاسبة ذات الصفة التخزينية والمجلات والصحف والكتب الدراسية والدفاتر والمذكرات والحقائب اليدوية والآلات الحادة أو الأسلحة أياً كان نوعها وأي شيء له علاقة بالامتحان.</li>' +
    '<li>- يجب الالتزام بضوابط إدارة امتحانات دبلوم التعليم العام وما في مستواها وأية مخالفة لهذه الضوابط تعرضك للتدابير والإجراءات والعقوبات المنصوص عليها بالقرار الوزاري رقم ٢٠١٥ / ٥٨٨.</li>' +
    '<li>- يقوم المتقدم بالإجابة عن أسئلة الامتحان المقالية بقلم الحبر (الأزرق أو الأسود).</li>' +
    '<li>- يقوم المتقدم بالإجابة عن أسئلة الاختيار من متعدد بتظليل الشكل وفق النموذج الآتي:' +
    '<div style="margin-top:6px">س - عاصمــة سلطنة عمــــان هي:</div>' +
    '<div class="shade">' + BUB + ' الدوحة &nbsp;' + BUB + ' القاهرة &nbsp;' + BUB + ' أبوظبي &nbsp;<span class="mbub filled"></span> مسقط</div>' +
    '<div style="margin-top:4px"><b>ملاحظة:</b> يتم تظليل الشكل باستخدام القلم الرصاص وعند الخطأ، امسح بعناية لإجراء التغيير.</div></li>' +
    '</ul></div>' +
    '<div class="startrow"><button type="button" class="mfinbig" data-mstart>ابدأ الامتحان · Start</button></div>' +
    '</div><div class="mwm">Mr. Houssem Rouatbi</div></div>';
}

function dialogueHTML(sec, startNum, questions, key) {
  let html = esc(sec.passage);
  questions.forEach((q, i) => {
    const id = key + '-' + i;
    const num = startNum + i;
    const pair = '<sup class="gn">(' + num + ')</sup> ' +
      '<label class="gopt"><input class="mr" type="radio" name="' + id + '" value="0">' + BUB + '<span>' + esc(q.options[0]) + '</span></label>' +
      ' <span class="gsep">/</span> ' +
      '<label class="gopt"><input class="mr" type="radio" name="' + id + '" value="1">' + BUB + '<span>' + esc(q.options[1]) + '</span></label>';
    html = html.replace(new RegExp('\\(' + (i + 1) + '\\)\\s*_+'), pair);
  });
  html = html.replace(/^([^\n:]+):/gm, '<span class="sp">$1:</span>');
  return '<div class="mdlg">' + html.replace(/\n/g, '<br>') + '</div>';
}

function vocabHTML(sec, startNum, questions) {
  let html = esc(sec.passage);
  questions.forEach((q, i) => {
    html = html.replace(new RegExp('\\(' + (i + 1) + '\\)\\s*_+'), '____<sup class="gn">(' + (startNum + i) + ')</sup>____');
  });
  let out = '<div class="mvtext">' + html + '</div>';
  questions.forEach((q, i) => {
    const id = 'vcb-' + i, num = startNum + i;
    out += '<div class="q mq"><div class="mstem"><b>' + num + '.</b></div>' +
      '<div class="mopts" role="radiogroup" aria-label="Item ' + num + '">' +
      q.options.map((o, j) => '<label class="mopt"><input class="mr" type="radio" name="' + id + '" value="' + j + '">' + BUB + '<span class="ot">' + esc(o) + '</span></label>').join('') +
      '</div></div>';
  });
  return out;
}

function ruledArea(id, rows) {
  return '<textarea class="ruled" id="' + id + '" rows="' + (rows || 11) + '" aria-label="Writing answer"></textarea>' +
    '<div class="wwords" data-words-for="' + id + '">Words: 0</div>';
}

function buildSheets(cfg, selected, questions) {
  const ORDER = cfg.order || CORE_ORDER;
  const S = cfg.sections;
  const starts = {};
  let n = 1;
  for (const k of ORDER) {
    starts[k] = n;
    const sec = S[k];
    n += sec && Array.isArray(sec.questions) ? sec.questions.length : 0;
  }
  if (cfg.layout === 'g10') {
    const qlen = k => S[k] && Array.isArray(S[k].questions) ? S[k].questions.length : 0;
    starts.lst1 = 1;
    starts.lst2 = 1 + qlen('lst1');
    starts.vcb = 1;
    starts.grm = 1;
    starts.rdg1 = 1;
    starts.rdg2 = 1 + qlen('rdg1');
  }
  const sheets = [];
  const full = selected.length === ORDER.length;

  let pageNo = 0;
  const nextNo = () => ++pageNo;

  for (const key of selected) {
    const sec = S[key], st = starts[key];
    if (cfg.layout === 'g10') { g10SheetsFor(cfg, key, sec, st, questions, sheets, nextNo, full); continue; }
    if (cfg.layout === 'elective') { electSheetsFor(cfg, key, sec, st, questions, sheets, nextNo, full); continue; }
    if (key === 'lst1') {
      let b = secHeader('Listening 1  (Items ' + st + ' – ' + (st + sec.questions.length - 1) + ')', sec.marks);
      b += '<div class="minstr">You are going to hear a conversation.<br>Listen, and shade in the bubble (' + BUB + ') next to the correct option.</div>';
      b += listenBox(cfg.audio.lst1, sec.verifiedAudio);
      if (cfg.mode === 'skill' && sec.script) b += '<details><summary>Teacher script (supervised practice only)</summary><div class="mscript">' + esc(sec.script) + '</div></details>';
      sec.questions.forEach((q, i) => { const id = key + '-' + i; questions.push({ id, key, q }); b += mcItem(id, st + i, q.stem, q.options); });
      sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'left') });
    } else if (key === 'lst2') {
      let b = secHeader('Listening 2  (Items ' + st + ' – ' + (st + sec.questions.length - 1) + ')', sec.marks);
      b += '<div class="minstr">You are going to hear a talk.<br><b style="font-style:italic"><u>Part One</u></b>: <i>For each item, write a <u>short</u> answer (<b>not more than FOUR WORDS or a NUMBER</b>).</i></div>';
      b += listenBox(cfg.audio.lst2, sec.verifiedAudio);
      if (cfg.mode === 'skill' && sec.script) b += '<details><summary>Teacher script (supervised practice only)</summary><div class="mscript">' + esc(sec.script) + '</div></details>';
      sec.questions.forEach((q, i) => {
        const id = key + '-' + i;
        if (q.type === 'mc' && i === 4) b += '<div class="minstr" style="margin-top:14px"><b style="font-style:italic"><u>Part Two</u></b>: <i>For each item, shade in the bubble (' + BUB + ') next to the correct option.</i></div>';
        questions.push({ id, key, q });
        b += Array.isArray(q.options) && q.options.length ? mcItem(id, st + i, q.stem, q.options) : shortItem(id, st + i, q.stem);
      });
      sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'left') });
    } else if (key === 'grm') {
      let b = secHeader('Grammar  (Items ' + st + ' – ' + (st + sec.questions.length - 1) + ')', sec.marks);
      b += '<div class="minstr">For each item, shade in the bubble (' + BUB + ') next to the correct option.</div>';
      sec.questions.forEach((q, i) => questions.push({ id: key + '-' + i, key, q }));
      b += dialogueHTML(sec, st, sec.questions, key);
      sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'left') });
    } else if (key === 'vcb') {
      let b = secHeader('Vocabulary  (Items ' + st + ' – ' + (st + sec.questions.length - 1) + ')', sec.marks);
      b += '<div class="minstr">For each item, shade in the bubble (' + BUB + ') next to the correct option.</div>';
      sec.questions.forEach((q, i) => questions.push({ id: key + '-' + i, key, q }));
      b += vocabHTML(sec, st, sec.questions);
      sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'left') });
    } else if (key === 'rdg1') {
      const halves = [sec.texts.slice(0, 3), sec.texts.slice(3)];
      halves.forEach((half, h) => {
        let b = h === 0 ? secHeader('Reading 1  (Items ' + st + ' – ' + (st + sec.questions.length - 1) + ')', sec.marks) : secHeader('Reading 1', 0, true);
        if (h === 0) b += '<div class="minstr">Read the texts. Are the statements which follow each text <b>True</b> or <b>False</b>?<br>For each item, shade in the bubble (' + BUB + ') under the correct option.</div>';
        half.forEach((t, j) => {
          const i = h === 0 ? j : j + 3;
          const q = sec.questions[i], id = key + '-' + i;
          questions.push({ id, key, q });
          b += tfItem(id, st + i, t.passage, q.stem);
        });
        sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), h === 0 ? 'left' : 'right') });
      });
    } else if (key === 'rdg2') {
      let a = secHeader('Reading 2  (Items ' + st + ' – ' + (st + sec.questions.length - 1) + ')', sec.marks);
      a += '<div class="minstr">' + esc(sec.instr || 'Read the emails.') + ' Then for each item, shade in the bubble (' + BUB + ') next to the correct option.</div>';
      a += '<div class="mpass">' + esc(sec.passage) + '</div>';
      sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
      let b = secHeader('Reading 2', 0, true);
      sec.questions.forEach((q, i) => { const id = key + '-' + i; questions.push({ id, key, q }); b += mcItem(id, st + i, q.stem, q.options); });
      sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
    } else if (key === 'rdg3') {
      let a = secHeader('Reading 3  (Items ' + st + ' – ' + (st + sec.questions.length - 1) + ')', sec.marks);
      a += '<div class="minstr">Read the text. Then complete the tasks.</div>';
      a += '<div class="mpass">' + esc(sec.passage) + '</div>';
      sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
      let b = secHeader('Reading 3', 0, true);
      b += '<div class="minstr"><b style="font-style:italic"><u>Task One</u></b>: <i>For each item, write a <u>short</u> answer (<b>not more than FOUR WORDS or a NUMBER</b>).</i></div>';
      sec.questions.forEach((q, i) => {
        const id = key + '-' + i;
        if (Array.isArray(q.options) && q.options.length && !b.includes('Task Two') && q.type === 'mc') {
          b += '<div class="minstr" style="margin-top:14px"><b style="font-style:italic"><u>Task Two</u></b>: <i>For each item, shade in the bubble (' + BUB + ') next to the correct option.</i></div>';
        }
        questions.push({ id, key, q });
        b += Array.isArray(q.options) && q.options.length ? mcItem(id, st + i, q.stem, q.options) : shortItem(id, st + i, q.stem);
      });
      sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
    } else if (key === 'wrt1' || key === 'wrt2') {
      const wnum = key === 'wrt1' ? 1 : 2;
      let a = secHeader('Writing ' + wnum, sec.marks);
      if (key === 'wrt1') {
        a += '<div class="minstr">Write at least <b>' + sec.minWords + ' words</b> on the following topic:</div>';
        a += '<div class="wtopic">' + esc(sec.prompt) + '</div>';
      } else {
        a += '<div class="minstr">Complete the following task. Write at least <b>' + sec.minWords + ' words</b>.</div>';
        a += '<div class="wprompt">' + esc(sec.prompt) + '</div>';
      }
      a += '<div class="wguid">Your writing should be <b>clear</b> and <b>well-organised</b>.</div>';
      a += ruledArea('write-' + key, 10);
      sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
      let b = secHeader('Writing ' + wnum, 0, true);
      b += ruledArea('write-' + key + '-cont', 12);
      if (full && key === 'wrt2') b += '<div class="mend">[ End of Examination ]</div><button type="button" class="mfinbig" data-mfinish>Finish and review</button>';
      sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
    }
  }
  if (full) sheets.unshift({ title: 'Cover', label: 'الغلاف', html: coverSheet({ ...cfg, printedPages: pageNo }), cover: true });
  return { sheets, pageCount: pageNo };
}

/* Spread the correct answer across positions (deterministic per question), so the key is never mostly option 1. */
function spreadAnswers(sections) {
  let n = 0;
  Object.keys(sections || {}).forEach(key => {
    const sec = sections[key];
    (sec && sec.questions || []).forEach((q, i) => {
      if (!q || q.__spread || !Array.isArray(q.options) || q.options.length < 2 || typeof q.answer !== 'number') return;
      if (q.type === 'tf' || q.type === 'match' || q.type === 'gap') return;
      if (q.options.some(o => /^(true|false)$/i.test(String(o)) || /above|both|none of|all of/i.test(String(o)))) return;
      q.__spread = true;
      const L = q.options.length; let hsh = 7;
      const s = key + '|' + i + '|' + (q.stem || '');
      for (let k = 0; k < s.length; k++) hsh = (hsh * 31 + s.charCodeAt(k)) >>> 0;
      const target = (hsh + n++) % L, right = q.options[q.answer];
      const others = q.options.filter((_, j) => j !== q.answer);
      others.splice(target, 0, right);
      q.options = others; q.answer = target;
    });
  });
}

function start(cfg) {
  spreadAnswers(cfg.sections);
  const ORDER = cfg.order || CORE_ORDER;
  SESSION_HDR = cfg.sessionHdr || SESSION_HDR;
  YEAR = cfg.year || YEAR;
  DURATION_AR = cfg.durationTextAr || DURATION_AR;
  TOTAL_MARKS = cfg.totalMarks || TOTAL_MARKS;
  const mount = cfg.mount;
  const selected = cfg.mode === 'full' ? ORDER.slice() : [cfg.skill];
  const questions = [];
  const built = buildSheets(cfg, selected, questions);
  const sheets = built.sheets;
  const total = built.pageCount;
  const full = selected.length === ORDER.length;

  mount.innerHTML =
    '<div class="mnav">' +
    '<button type="button" data-mprev>‹ Previous</button>' +
    '<div class="mmid"><strong data-mtitle></strong><small data-mcount></small></div>' +
    '<button type="button" data-mnext>Next ›</button>' +
    (full ? '<span class="mclock" data-mclock></span>' : '') +
    '<button type="button" class="mfin" data-mfinish>Finish and review</button>' +
    '<button type="button" class="mtool" data-mpdf title="Print or save as PDF">PDF \u2B07</button>' +
    '<button type="button" class="mtool" data-moff title="Save listening audio for offline use">Offline \u2B07</button>' +
    '<button type="button" class="mexit" data-mexit>Back to selection</button>' +
    '</div>' +
    '<div class="mpaper">' + sheets.map(s => s.html).join('') + '</div>';

  const sheetEls = [...mount.querySelectorAll('.msheet')];
  const title = mount.querySelector('[data-mtitle]');
  const count = mount.querySelector('[data-mcount]');
  const prev = mount.querySelector('[data-mprev]');
  const next = mount.querySelector('[data-mnext]');
  const clockEl = mount.querySelector('[data-mclock]');
  let index = 0, submitted = false, interval = null, seconds = full ? (cfg.durationMinutes || 180) * 60 : 0;

  const pdfBtn = mount.querySelector('[data-mpdf]');
  if (pdfBtn) pdfBtn.addEventListener('click', () => { sheetEls.forEach(el => { el.hidden = false; }); setTimeout(() => { window.print(); setTimeout(() => show(index), 300); }, 150); });
  const offBtn = mount.querySelector('[data-moff]');
  if (offBtn) offBtn.addEventListener('click', async () => {
    const urls = Object.values(cfg.audio || {}).filter(Boolean).map(u => new URL(u, location.href).href);
    if (!('caches' in window)) { offBtn.textContent = 'Offline not supported'; return; }
    offBtn.disabled = true; offBtn.textContent = 'Saving…';
    try {
      const c = await caches.open('my-exams-media-v6');
      for (const u of urls) { const r = await fetch(u); if (!r.ok) throw new Error('audio'); await c.put(u, r); }
      const shellName = (await caches.keys()).filter(k => k.indexOf('my-exams-shell-v') === 0).sort().pop();
      const pc = await caches.open(shellName || 'my-exams-shell-v1');
      try { const r = await fetch(location.pathname, {cache: 'no-store'}); if (r.ok) await pc.put(location.pathname, r); } catch (e) {}
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
      offBtn.textContent = urls.length ? 'Saved offline ✓ (' + urls.length + ' audio)' : 'Saved offline ✓';
    } catch (e) { offBtn.textContent = 'Save failed - retry'; offBtn.disabled = false; }
  });

  function show(i, user) {
    if (i < 0 || i >= sheetEls.length) return;
    if (user) sheetEls[index].querySelectorAll('audio').forEach(a => a.pause());
    index = i;
    sheetEls.forEach((el, k) => { el.hidden = k !== i; });
    prev.disabled = i === 0;
    next.disabled = i === sheetEls.length - 1;
    title.textContent = sheets[i].title;
    const pn = Number(sheetEls[i].dataset.mpage || 0);
    count.textContent = sheets[i].cover ? 'Cover page' : (pn ? 'Page ' + pn + ' / ' + total : '');
    if (user) window.scrollTo({ top: Math.max(0, window.scrollY + mount.getBoundingClientRect().top - 8), behavior: 'instant' });
  }

  function updateClock() {
    if (!clockEl) return;
    const m = Math.floor(seconds / 60), ss = seconds % 60;
    clockEl.textContent = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  }
  function stopTimer() { if (interval) { clearInterval(interval); interval = null; } }

  function wordCount(v) { return (String(v || '').trim().match(/\S+/g) || []).length; }

  mount.querySelectorAll('textarea.ruled').forEach(ta => {
    ta.addEventListener('input', () => {
      const baseId = ta.id.endsWith('-cont') ? ta.id.slice(0, -5) : ta.id;
      const combined = wordCount((mount.querySelector('#' + baseId) || {}).value) +
        wordCount((mount.querySelector('#' + baseId + '-cont') || {}).value);
      mount.querySelectorAll('[data-words-for="' + baseId + '"], [data-words-for="' + baseId + '-cont"]')
        .forEach(c => { c.textContent = 'Words: ' + combined; });
    });
  });

  function finish() {
    if (submitted) return;
    submitted = true;
    stopTimer();
    sheetEls[index].querySelectorAll('audio').forEach(a => a.pause());

    let objective = 0, correct = 0, manual = 0;
    const rows = [];
    for (const { id, key, q } of questions) {
      const selEl = mount.querySelector('select[name="' + id + '"]');
      if (selEl) {
        objective++;
        if (selEl.value !== '' && Number(selEl.value) === q.answer) correct++;
        else rows.push('<li>' + esc(NAMES[key]) + ' · ' + esc(q.stem) + ' — correct: ' + esc(q.options[q.answer]) + '</li>');
        continue;
      }
      const checked = mount.querySelector('input[name="' + id + '"]:checked');
      if (Array.isArray(q.options) && q.options.length) {
        objective++;
        if (checked && Number(checked.value) === q.answer) correct++;
        else rows.push('<li>' + esc(NAMES[key]) + ' · ' + esc(q.stem) + ' — correct: ' + esc(q.options[q.answer]) + '</li>');
      } else {
        const written = mount.querySelector('input[name="' + id + '"]');
        const result = g.MyExamsShortAnswers.evaluate(written ? written.value : '', q);
        if (result.reason === 'manual') { manual++; rows.push('<li>' + esc(NAMES[key]) + ' · ' + esc(q.stem) + ' — teacher check required</li>'); }
        else {
          objective++;
          if (result.correct) correct++;
          rows.push('<li>' + (result.correct ? '✓ Correct' : '✗ Incorrect') + ' — ' + esc(NAMES[key]) + ' · ' + esc(q.stem) +
            (result.correct ? '' : '; expected: ' + esc(result.reference)) +
            (result.reason === 'too-long' ? '; maximum ' + result.permitted + ' words' : '') + '</li>');
        }
      }
    }

    if (cfg.mode === 'skill' && g.MyExamsLearning) {
      for (const { id, key, q } of questions) {
        const input = mount.querySelector('input[name="' + id + '"]:checked') || mount.querySelector('input[name="' + id + '"]');
        const box = input && input.closest('.q');
        if (!box) continue;
        const good = Array.isArray(q.options) && q.options.length
          ? !!(input && input.type === 'radio' && Number(input.value) === q.answer)
          : g.MyExamsShortAnswers.evaluate(input ? input.value : '', q).correct;
        const part = cfg.sections[key] || {};
        box.querySelectorAll('.mex-fb').forEach(el => el.remove());
        box.insertAdjacentHTML('beforeend', g.MyExamsLearning.feedback(q, { skill: key, passage: part.passage, script: part.script || part.transcript }, good));
      }
    }

    const writings = selected.filter(k => k.startsWith('wrt')).map(k => {
      const v1 = (mount.querySelector('#write-' + k) || {}).value || '';
      const v2 = (mount.querySelector('#write-' + k + '-cont') || {}).value || '';
      return NAMES[k] + ': ' + wordCount(v1 + ' ' + v2) + ' words (minimum ' + cfg.sections[k].minWords + ')';
    });

    g.MyExamsJourney && g.MyExamsJourney.report({
      model: cfg.journeyModel || 'unit',
      skill: selected.length === 1 ? selected[0] : '',
      earned: correct, possible: objective, writingPending: writings.length > 0
    });

    let rh = '<h2>Result</h2><p class="score">' + correct + ' / ' + objective + '</p>';
    if (cfg.mode === 'skill') {
      rh = '<h2>Objective answers: ' + correct + ' / ' + objective + '</h2>' +
        '<p>' + manual + ' unmatched answers and ' + writings.length + ' writing tasks require teacher review. <b>No total 70-mark examination grade is assigned automatically.</b></p>' +
        (writings.length ? '<p>' + writings.map(esc).join(' · ') + '</p>' : '');
    }
    rh += (rows.length ? '<details><summary>Answer key and teacher-review checklist</summary><ol>' + rows.join('') + '</ol></details>' : '');

    const resSheet = sheet(rh, null, 'left', 'mresults');
    mount.querySelector('.mpaper').insertAdjacentHTML('beforeend', resSheet);
    sheetEls.push(mount.querySelector('.mpaper .msheet:last-child'));
    sheets.push({ title: 'Result' });
    mount.querySelectorAll('[data-mfinish]').forEach(b => { b.disabled = true; });
    show(sheetEls.length - 1, true);
    if (cfg.onFinished) cfg.onFinished({ correct, objective, manual, writings });
  }

  mount.addEventListener('click', ev => {
    const t = ev.target.closest('[data-mstart],[data-mfinish],[data-mexit]');
    if (!t) return;
    if (t.hasAttribute('data-mstart')) show(1, true);
    else if (t.hasAttribute('data-mfinish')) finish();
    else if (t.hasAttribute('data-mexit')) { stopTimer(); if (cfg.onExit) cfg.onExit(); }
  });
  prev.addEventListener('click', () => show(index - 1, true));
  next.addEventListener('click', () => show(index + 1, true));

  updateClock();
  if (full) interval = setInterval(() => { seconds--; updateClock(); if (seconds <= 0) { stopTimer(); finish(); } }, 1000);
  const initial = Number.isInteger(cfg.initialPage) ? Math.max(0, Math.min(cfg.initialPage, sheetEls.length - 1)) : 0;
  show(initial, false);
  return { finish, stopTimer, show };
}

g.MyExamsMinistry = { start, _buildSheets: buildSheets };
})(window);
