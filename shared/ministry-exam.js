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
    b += listenBox(cfg.audio.lst2, sec.verifiedAudio, /Part One/.test(sec.script||sec.passage||''));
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
        const mqs = qs.filter(x => (x.type || 'mc') === 'match');
        const nExtra = Math.max(0, ((mqs[0].options || []).length) - mqs.length);
        const NUMW = ['NO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN'];
        const extraW = NUMW[nExtra] || String(nExtra);
        b += '<div class="minstr" style="margin-top:14px"><b style="font-style:italic"><u>Task Two</u></b>: <i>Choose the most suitable heading for each paragraph from the list. There ' + (nExtra === 1 ? 'is' : 'are') + ' <b>' + extraW + ' extra heading' + (nExtra === 1 ? '' : 's') + '</b> you do not need.</i></div>'; }
      b += ty === 'match' ? matchItem(id, st + i, q.stem, q.options) : mcItem(id, st + i, q.stem, q.options); });
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
  } else {
    const wnum = key === 'wrt1' ? 1 : 2;
    let a = secHeader('Writing ' + wnum, sec.marks);
    a += (key === 'wrt2' && sec.tasks) ? twoMinstr(sec) : '<div class="minstr">Complete the following task. Write at least <b>' + sec.minWords + ' words</b>.</div>';
    a += (key === 'wrt2' && sec.tasks) ? twoPrompt(sec, 0) : '<div class="wprompt">' + esc(sec.prompt) + '</div>';
    a += '<div class="wai-note" dir="rtl">تنبيه: عند تسليم الاختبار يُرسل نص الكتابة إلى خدمة ذكاء اصطناعي للمراجعة التدريبية فقط. لا تُدخل بيانات شخصية.</div>';
    if (sec.chart && window.MyExamsCharts) a += '<div class="mchart">' + window.MyExamsCharts.render(sec.chart) + '</div>';
    a += '<div class="wguid">Your writing should be <b>clear</b> and <b>well-organised</b>.</div>';
    a += ruledArea('write-' + key, (key === 'wrt2' && sec.tasks) ? 6 : 6);
    sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
    let b = secHeader('Writing ' + wnum, 0, true);
    b += (sec.chartGuide ? chartGuideHTML(sec) : '') + ((key === 'wrt2' && sec.tasks) ? twoPrompt(sec, 1) : '') + ruledArea('write-' + key + '-cont', ((key === 'wrt2' && sec.tasks) ? 11 : 12) + (sec.chartGuide ? 2 : 0));
    if (full && key === 'wrt2') b += '<div class="mend">[ End of Examination ]</div><button type="button" class="mfinbig" data-mfinish>إنهاء ومراجعة</button>';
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
    b += listenBox(cfg.audio.lst2, sec.verifiedAudio, /Part One/.test(sec.script||sec.passage||''));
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
      a += (key === 'wrt2' && sec.tasks) ? twoMinstr(sec) : '<div class="minstr">Complete the following task. Write at least <b>' + sec.minWords + ' words</b>.</div>';
      a += (key === 'wrt2' && sec.tasks) ? twoPrompt(sec, 0) : '<div class="wprompt">' + esc(sec.prompt) + '</div>';
    a += '<div class="wai-note" dir="rtl">تنبيه: عند تسليم الاختبار يُرسل نص الكتابة إلى خدمة ذكاء اصطناعي للمراجعة التدريبية فقط. لا تُدخل بيانات شخصية.</div>';
    }
    a += '<div class="wguid">Your writing should be <b>clear</b> and <b>well-organised</b>.</div>';
    a += ruledArea('write-' + key, (key === 'wrt2' && sec.tasks) ? 8 : 8);
    sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
    let b = secHeader('WRITING ' + wnum, 0, true);
    b += (sec.chartGuide ? chartGuideHTML(sec) : '') + ((key === 'wrt2' && sec.tasks) ? twoPrompt(sec, 1) : '') + ruledArea('write-' + key + '-cont', ((key === 'wrt2' && sec.tasks) ? 10 : 11) + (sec.chartGuide ? 2 : 0));
    b += g10Markers();
    if (full && key === 'wrt2') b += '<div class="mend">[ End of Examination ]</div><button type="button" class="mfinbig" data-mfinish>إنهاء ومراجعة</button>';
    sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
  }
}

function secHeader(title, marks, continued) {
  if (continued) return '<div class="msec"><div class="cont">' + esc(title) + ' (continued)</div><div></div></div>';
  return '<div class="msec"><div>' + esc(title) + '</div><div>(' + marks + ' marks)</div></div>';
}

/* QR code generator (Kazuhiko Arase, MIT licence), used for the printed listening QR. */
const makeQR = (function () {
var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();


  return qrcode;
})();
function qrSvg(url) {
  try { const q = makeQR(0, 'M'); q.addData(url); q.make(); return q.createSvgTag({ cellSize: 2, margin: 0, scalable: true }); }
  catch (e) { return ''; }
}

function listenBox(url, verified, parts) {
  if (url) {
    const abs = (() => { try { return new URL(url, location.href).href; } catch (e) { return url; } })();
    return '<div class="mlisten"><span class="lab">&#9654; Listen</span><audio controls preload="metadata" src="' + esc(url) + '"></audio></div>' +
      '<div class="mnote">' + (parts ? 'Each part is played twice.' : (verified ? 'Source-matched recording, read twice.' : 'Recording is played twice.')) + '</div>' +
      '<div class="mqr"><div class="qrimg">' + qrSvg(abs) + '</div><div class="qrtxt"><b>Scan to listen</b><br>' + (parts ? 'Each part is played twice.' : 'The recording is played twice.') + '<br><span>' + esc(abs.replace(/^https?:\/\//, '')) + '</span></div></div>';
  }
  return '<div class="mnote">No verified recording online: the teacher reads the script twice.</div>';
}

function furniture(pageNo, side) {
  return '<div class="mhdr"><div>' + esc(SESSION_HDR) + '</div><div>Academic Year: ' + YEAR + '</div></div>' +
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
    '<div><span class="hd">تنبيه:</span><div style="margin-top:6px"><b>المادة:</b> <span class="ltr">English Language ‘' + esc((/English '([^']+)'/.exec(SESSION_HDR) || [0, 'Core'])[1]) + '’</span></div></div>' +
    '<div><div>• زمن الإجابة: ' + esc(DURATION_AR) + '.</div><div>• الأسئلة في ( ' + arNum(cfg.printedPages || 14) + ' ) صفحة.</div><div>• الإجابة في الاختبار نفسه.</div></div>' +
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

function chartGuideHTML(sec) {
  const g = sec && sec.chartGuide; if (!g) return '';
  const li = a => (a || []).map(x => '<li>' + esc(x) + '</li>').join('');
  return '<div class="cguide"><div class="cg-title">' + esc(g.title || 'Useful expressions') + '</div>' +
    '<div class="cg-cols"><div><div class="cg-h">Organise your writing</div><ul>' + li(g.structure) + '</ul></div>' +
    '<div><div class="cg-h">Useful expressions</div><ul>' + li(g.expressions) + '</ul><div class="cg-h">Figures and amounts</div><ul>' + li(g.numbers) + '</ul></div></div>' +
    '<div class="cg-h">Check your writing</div><ul class="cg-check">' + (g.checklist || []).map(x => '<li><span class="cg-box"></span>' + esc(x) + '</li>').join('') + '</ul></div>';
}
function twoPrompt(sec, i) {
  const t = sec.tasks[i];
  return '<div class="wprompt" data-pair style="white-space:pre-line"><b>Writing 2 ' + 'AB'[i] + '</b> (' + esc(t.type) + ')\n' + esc(t.prompt) + '</div>';
}
function twoMinstr(sec) {
  return '<div class="minstr">Complete <b>both</b> tasks. Write at least <b>' + sec.minWords + ' words</b> for each task.</div>';
}
function ruledArea(id, rows) {
  const n = rows || 11;
  return '<div class="wbox" style="--rows:' + n + '"><div class="wl" aria-hidden="true">' + '<i></i>'.repeat(Math.max(n, 30)) + '</div>' +
    '<textarea class="ruled" id="' + id + '" rows="' + n + '" aria-label="Writing answer"></textarea></div>' +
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
      b += listenBox(cfg.audio.lst2, sec.verifiedAudio, /Part One/.test(sec.script||sec.passage||''));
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
        a += (key === 'wrt2' && sec.tasks) ? twoMinstr(sec) : '<div class="minstr">Complete the following task. Write at least <b>' + sec.minWords + ' words</b>.</div>';
        a += (key === 'wrt2' && sec.tasks) ? twoPrompt(sec, 0) : '<div class="wprompt">' + esc(sec.prompt) + '</div>';
    a += '<div class="wai-note" dir="rtl">تنبيه: عند تسليم الاختبار يُرسل نص الكتابة إلى خدمة ذكاء اصطناعي للمراجعة التدريبية فقط. لا تُدخل بيانات شخصية.</div>';
      }
      a += '<div class="wguid">Your writing should be <b>clear</b> and <b>well-organised</b>.</div>';
      a += ruledArea('write-' + key, (key === 'wrt2' && sec.tasks) ? 6 : 6);
      sheets.push({ title: NAMES[key], html: sheet(a, nextNo(), 'left') });
      let b = secHeader('Writing ' + wnum, 0, true);
      b += (sec.chartGuide ? chartGuideHTML(sec) : '') + ((key === 'wrt2' && sec.tasks) ? twoPrompt(sec, 1) : '') + ruledArea('write-' + key + '-cont', ((key === 'wrt2' && sec.tasks) ? 11 : 12) + (sec.chartGuide ? 2 : 0));
      if (full && key === 'wrt2') b += '<div class="mend">[ End of Examination ]</div><button type="button" class="mfinbig" data-mfinish>إنهاء ومراجعة</button>';
      sheets.push({ title: NAMES[key], html: sheet(b, nextNo(), 'right') });
    }
  }
  if (full) sheets.unshift({ title: 'Cover', label: 'الغلاف', html: coverSheet({ ...cfg, printedPages: pageNo + 1 }), cover: true });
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

/* Print fit: measure every sheet at the printed width (A4 minus 6mm margins) in a hidden frame and shrink only
   the sheets whose content would run past the footer bar, so an item is never cut off in the PDF. */
function measureFit(mount) {
  const sheets = [...mount.querySelectorAll('.msheet')];
  if (!sheets.length || typeof document === 'undefined') return;
  const links = [...document.querySelectorAll('link[rel=stylesheet]')].map(l => '<link rel="stylesheet" href="' + l.href + '">').join('');
  const css = '.msheet{display:block!important;box-shadow:none!important;margin:0!important;max-width:none!important;width:100%!important;min-height:0!important;height:282mm;overflow:hidden}.mlisten,.mnote{display:none!important}.mqr{display:flex!important;align-items:center;gap:12px;border:1px solid #000;padding:6px 10px;margin:4px 0 10px}.mqr .qrimg{width:84px;height:84px}.mqr .qrimg svg{width:100%;height:100%;display:block}.mqr .qrtxt{font-size:12.5px;line-height:1.4}.mstrip,.mbot{display:none!important}.msheet{padding:36px 26px 40px!important}.msheet.mcover{padding:18px 30px 30px!important}.mhdr{left:26px;right:26px}.mopt{white-space:nowrap}' +
    '.msheet[style*="--fit"]>*:not(.mwm):not(.mhdr):not(.mstrip):not(.mbot):not(.mpageno){zoom:var(--fit)}body{margin:0;background:#fff}';
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed;left:-10000px;top:0;width:748px;height:1200px;border:0;visibility:hidden';
  f.onload = () => {
    try {
      const doc = f.contentDocument, outs = [...doc.querySelectorAll('.msheet')];
      const furniture = el => /\b(mwm|mhdr|mstrip|mbot|mpageno)\b/.test(el.className);
      outs.forEach((s, i) => {
        const limit = Math.min(s.clientHeight, 960) - (/grade=10/.test(location.search) ? 70 : 100) - (s.querySelector('.mqr') ? 115 : 0); /* sized for Letter, the shorter page */
        const pt = parseFloat(doc.defaultView.getComputedStyle(s).paddingTop) || 0;
        const bottom = () => { let b = 0; const top = s.getBoundingClientRect().top;
          [...s.children].filter(c => !furniture(c)).forEach(c => { const r = c.getBoundingClientRect();
            b = Math.max(b, r.bottom - top + (parseFloat(doc.defaultView.getComputedStyle(c).marginBottom) || 0) * (parseFloat(getComputedStyle(c).zoom) || 1)); });
          return b; };
        if (sheets[i]) { sheets[i].dataset.nat = Math.round(bottom()); sheets[i].dataset.lim = Math.round(limit); }
        let k = 1;
        for (let n = 0; n < 8 && bottom() > limit && k > 0.7 && !s.querySelector('.wbox'); n++) {
          const b = bottom();
          k = Math.max(0.7, Math.floor(k * (limit - pt) / (b - pt) * 100) / 100 - 0.005);
          s.style.setProperty('--fit', String(k));
        }
        /* readability: a short sheet is enlarged to fill the page (zoom keeps wrapping, so height grows in proportion) */
        if (k === 1 && !/\bmcover\b/.test(s.className) && !s.querySelector('.wbox')) {
          const b0 = bottom();
          if (b0 > pt && b0 < limit) {
            let g = Math.min(1.25, Math.floor((limit - pt) / (b0 - pt) * 0.86 * 100) / 100);
            if (g > 1.02) {
              s.style.setProperty('--fit', String(g));
              for (let n = 0; n < 6 && bottom() > limit && g > 1; n++) { g = Math.max(1, Math.round((g - 0.04) * 100) / 100); s.style.setProperty('--fit', String(g)); }
              k = g;
            }
          }
        }
        if (k < 1) k = Math.max(0.65, Math.floor(k * 0.97 * 100) / 100); /* the printed page runs a little taller than this hidden frame */
        if (k !== 1 && sheets[i]) sheets[i].style.setProperty('--fit', String(k));
      });
    } catch (e) { /* printing still works without the fit */ }
    setTimeout(() => f.remove(), 0);
  };
  f.srcdoc = '<!doctype html><html><head><meta charset="utf-8">' + links + '<style>' + css + '</style></head><body><div class="mpaper">' + sheets.map(s => s.outerHTML).join('') + '</div></body></html>';
  document.body.appendChild(f);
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
    '<button type="button" data-mprev dir="rtl">السابق</button>' +
    '<div class="mmid"><strong data-mtitle></strong><small data-mcount></small></div>' +
    '<button type="button" data-mnext dir="rtl">التالي</button>' +
    (full ? '<span class="mclock" data-mclock></span>' : '') +
    '<button type="button" class="mfin" data-mfinish dir="rtl">إنهاء ومراجعة</button>' +
    '<button type="button" class="mtool" data-mpdf dir="rtl" title="طباعة أو حفظ كملف PDF">تحميل PDF \u2B07</button>' +
    '<button type="button" class="mtool" data-moff dir="rtl" title="حفظ ملفات الاستماع للاستخدام دون إنترنت">بدون إنترنت \u2B07</button>' +
    '<button type="button" class="mexit" data-mexit dir="rtl">العودة للاختيار</button>' +
    '</div>' +
    '<div class="mpaper">' + sheets.map(s => s.html).join('') + '</div>';

  const sheetEls = [...mount.querySelectorAll('.msheet')];
  setTimeout(() => measureFit(mount), 700);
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
      if (ta.id === 'write-wrt2' || ta.id === 'write-wrt2-cont') {
        if (mount.querySelector('[data-pair]')) {
          mount.querySelectorAll('[data-words-for="' + ta.id + '"]').forEach(c => { c.textContent = 'Words: ' + wordCount(ta.value); });
          return;
        }
      }
      const baseId = ta.id.endsWith('-cont') ? ta.id.slice(0, -5) : ta.id;
      const combined = wordCount((mount.querySelector('#' + baseId) || {}).value) +
        wordCount((mount.querySelector('#' + baseId + '-cont') || {}).value);
      mount.querySelectorAll('[data-words-for="' + baseId + '"], [data-words-for="' + baseId + '-cont"]')
        .forEach(c => { c.textContent = 'Words: ' + combined; });
    });
  });

  const AI_API = 'https://xboracsbzikojobumcke.supabase.co/functions/v1/mej-writing-ai';
  function aiGrade() {
    const q = new URLSearchParams(location.search);
    let gr = Number(q.get('grade'));
    if (!(gr >= 5 && gr <= 12)) { const tr = String(q.get('track') || '').match(/^(11|12)/); gr = tr ? Number(tr[1]) : 0; }
    if (!(gr >= 5 && gr <= 12)) { const m = location.pathname.match(/grade(\d+)/i); gr = m ? Number(m[1]) : 10; }
    return Math.min(12, Math.max(5, gr));
  }
  function aiGenre(t) {
    const s = String(t).toLowerCase();
    if (/\bemail\b|\bletter\b/.test(s)) return 'email';
    if (/\bstory\b|\bnarrative\b/.test(s)) return 'story';
    if (/\bchart\b|\bgraph\b|\bdata\b|\bfigures\b/.test(s)) return 'description';
    if (/\bopinion\b|\bdiscuss\b|\bevaluate\b|\badvantages?\b/.test(s)) return 'opinion';
    return 'informative';
  }
  function aiTasks() {
    const out = [];
    selected.filter(k => k.startsWith('wrt')).forEach(k => {
      const sec = cfg.sections[k] || {};
      const v1 = (mount.querySelector('#write-' + k) || {}).value || '';
      const v2 = (mount.querySelector('#write-' + k + '-cont') || {}).value || '';
      if (k === 'wrt2' && mount.querySelector('[data-pair]') && sec.tasks) {
        sec.tasks.slice(0, 2).forEach((t, i) => out.push({ label: 'Writing 2 ' + 'AB'[i] + ' (' + t.type + ')', text: (i ? v2 : v1).trim(), topic: t.prompt || '', max: 5 }));
      } else {
        out.push({ label: NAMES[k], text: (v1 + ' ' + v2).trim(), topic: sec.prompt || '', max: 10 });
      }
    });
    return out;
  }
  function aiRun(box, tasks) {
    const grade = aiGrade();
    let i = 0, lastAt = 0;
    const row = n => box.querySelector('[data-ai="' + n + '"]');
    const setS = (n, h) => { const r = row(n); if (r) r.querySelector('.mai-body').innerHTML = h; };
    const esc2 = esc;
    async function next() {
      if (i >= tasks.length) return;
      const n = i++, t = tasks[n];
      if (t.text.length < 50) { setS(n, '<p>لم تُكتب إجابة كافية (50 حرفًا على الأقل) للمراجعة.</p>'); return next(); }
      const wait = Math.max(0, 62000 - (Date.now() - lastAt));
      if (lastAt && wait > 0) {
        let left = Math.ceil(wait / 1000);
        const iv = setInterval(() => { left--; setS(n, '<p>في الانتظار... تبدأ المراجعة بعد ' + Math.max(left, 0) + ' ث (خدمة AI تقبل طلبًا واحدًا كل دقيقة)</p>'); }, 1000);
        await new Promise(r => setTimeout(r, wait)); clearInterval(iv);
      }
      setS(n, '<p>جارٍ تحليل الكتابة...</p>');
      lastAt = Date.now();
      let attempt = 0;
      while (true) {
        attempt++;
        try {
          const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 45000);
          const res = await fetch(AI_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', signal: ctl.signal,
            body: JSON.stringify({ text: t.text.slice(0, 7000), topic: String(t.topic).slice(0, 320), genre: aiGenre(t.label + ' ' + t.topic), grade, maxScore: t.max }) });
          clearTimeout(tm);
          const json = await res.json().catch(() => ({}));
          if (res.status === 429 && attempt < 2) { setS(n, '<p>انتظار دقيقة ثم إعادة المحاولة...</p>'); await new Promise(r => setTimeout(r, 62000)); lastAt = Date.now(); continue; }
          if (!res.ok || json.ok !== true || !json.feedback || !Array.isArray(json.feedback.five_points)) throw Error(json.message || 'Service unavailable');
          const f = json.feedback;
          const sc = json.score && Number.isFinite(Number(json.score.value)) ? Number(json.score.value) : (t.max === 10 ? Number(f.score5) * 2 : Number(f.score5));
          let h = '<h4>التقدير: ' + esc2(sc) + ' / ' + t.max + '</h4><p>' + esc2(f.summary) + '</p><p>' + esc2(f.score_reason) + '</p><ol>';
          f.five_points.forEach(p => { h += '<li><b>' + esc2(p.category) + '</b><p>✓ ' + esc2(p.what_works) + '</p><p>↗ ' + esc2(p.what_to_improve) + '</p>' + (p.short_example ? '<p>Example: ' + esc2(p.short_example) + '</p>' : '') + '</li>'; });
          h += '</ol><p><strong>الخطوة التالية: </strong>' + esc2(f.next_step) + '</p>';
          setS(n, h); break;
        } catch (e) {
          setS(n, '<p>تعذّرت مراجعة AI: ' + esc2(String((e && e.message) || 'Service unavailable').slice(0, 120)) + '. لم تُمنح درجة غير مؤكدة. <button type="button" class="mai-retry" data-retry="' + n + '">إعادة المحاولة</button></p>');
          break;
        }
      }
      return next();
    }
    box.addEventListener('click', ev => {
      const b = ev.target.closest('[data-retry]'); if (!b) return;
      const n = Number(b.dataset.retry); const t = tasks[n];
      tasks.push(t); const m = tasks.length - 1;
      const r = row(n); if (r) r.setAttribute('data-ai', String(m));
      if (i >= tasks.length - 1) next();
    });
    next();
  }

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

    const fullReview = [];
    if (cfg.mode !== 'skill' && g.MyExamsLearning) {
      for (const { id, key, q } of questions) {
        const sel = mount.querySelector('select[name="' + id + '"]');
        const chk = mount.querySelector('input[name="' + id + '"]:checked');
        let val;
        if (!Array.isArray(q.options) || !q.options.length) {
          const typed = mount.querySelector('input[name="' + id + '"]');
          if (!typed) continue;
          val = typed.value;
          const verdict = g.MyExamsShortAnswers.evaluate(val, q);
          if (verdict.reason === 'manual' || (val.trim() !== '' && verdict.correct)) continue;
        } else {
          val = sel ? sel.value : chk ? chk.value : '';
          if (val !== '' && Number(val) === q.answer) continue;
        }
        try {
          const part = cfg.sections[key] || {};
          fullReview.push('<section class="mrev"><h3>' + esc(NAMES[key]) + ' · ' + esc(q.stem) + '</h3>' + (String(val).trim() === '' ? '<p dir="rtl" lang="ar">لم تُجب عن هذا السؤال.</p>' : '') +
            g.MyExamsLearning.feedback(q, { skill: key, passage: part.passage, script: part.script || part.transcript }, false) + '</section>');
        } catch (e) { /* score still shows */ }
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
      if (k === 'wrt2' && mount.querySelector('[data-pair]')) return NAMES[k] + ': A ' + wordCount(v1) + ' / B ' + wordCount(v2) + ' words (minimum ' + cfg.sections[k].minWords + ' each)';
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
        '<p>' + manual + ' unmatched answers need teacher check; ' + writings.length + ' writing tasks get an AI estimate below (training only). <b>No total 70-mark examination grade is assigned automatically.</b></p>' +
        (writings.length ? '<p>' + writings.map(esc).join(' · ') + '</p>' : '');
    }
    if (fullReview.length) rh += '<h3 dir="rtl" lang="ar">مراجعة الإجابات الخاطئة (' + fullReview.length + ')</h3>' + fullReview.join('');
    rh += (rows.length ? '<details><summary>Answer key and teacher-review checklist</summary><ol>' + rows.join('') + '</ol></details>' : '');

    const aiList = aiTasks();
    if (aiList.length) {
      rh += '<div class="mai-box" dir="rtl" lang="ar"><h3>تصحيح الكتابة بالذكاء الاصطناعي</h3><p class="mai-note">تقدير تدريبي وليس تقييمًا رسميًا. عند الموافقة يُرسل نص كتابتك وموضوع المهمة ونوعها وصفك إلى خدمة الذكاء الاصطناعي (Groq) للتصحيح والملاحظات. لا تكتب اسمك أو عنوانك أو رقم هاتفك.</p>' +
        '<div class="mai-items" hidden>' + aiList.map((t, n) => '<div class="mai-item" data-ai="' + n + '"><h4 dir="ltr" lang="en">' + esc(t.label) + '</h4><div class="mai-body"><p>في الانتظار...</p></div></div>').join('') + '</div></div>';
    }
    const resSheet = sheet(rh, null, 'left', 'mresults');
    mount.querySelector('.mpaper').insertAdjacentHTML('beforeend', resSheet);
    sheetEls.push(mount.querySelector('.mpaper .msheet:last-child'));
    sheets.push({ title: 'Result' });
    mount.querySelectorAll('[data-mfinish]').forEach(b => { b.disabled = true; });
    show(sheetEls.length - 1, true);
    const aiBox = mount.querySelector('.mai-box');
    if (aiBox) {
      const items = aiBox.querySelector('.mai-items');
      const consentOn = () => !!(g.MexConsent && g.MexConsent.aiOn());
      const startReview = () => { if (items) items.hidden = false; aiRun(aiBox, aiList); };
      if (consentOn()) { startReview(); }
      else if (items) {
        items.hidden = true;
      }
      if (!consentOn() && !aiBox.querySelector('.mai-choice')) {
        const ch = document.createElement('div'); ch.className = 'mai-choice'; ch.setAttribute('dir', 'rtl');
        ch.innerHTML = '<p class="mai-ask">تصحيح الاختبار بالذكاء الاصطناعي</p>';
        const yes = document.createElement('button'); yes.type = 'button'; yes.className = 'mai-yes'; yes.textContent = 'أوافق';
        const no = document.createElement('button'); no.type = 'button'; no.className = 'mai-no'; no.textContent = 'لا';
        const done = document.createElement('p'); done.className = 'mai-done'; done.hidden = true; done.textContent = 'لن يُرسل شيء. تصحيح الكتابة بالذكاء الاصطناعي متوقف لهذا الاختبار.';
        yes.addEventListener('click', () => { if (g.MexConsent && g.MexConsent.setAi) g.MexConsent.setAi(true); ch.hidden = true; startReview(); });
        no.addEventListener('click', () => { ch.hidden = true; done.hidden = false; });
        ch.appendChild(yes); ch.appendChild(no); aiBox.appendChild(ch); aiBox.appendChild(done);
      }
      if (g.MexConsent && g.MexConsent.paint) g.MexConsent.paint();
    }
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

g.MyExamsMinistry = { start, _buildSheets: buildSheets, qrSvg };
})(window);
