(() => {
  'use strict';
  const names = ['الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر'];
  const ordinals = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة'];
  const units = {
    5: ['Talent show', 'Then and now', 'Let’s explore!', 'Off to the shops'],
    6: ['Free-time fun', 'Technology', 'Places'],
    7: ['Entertainment', 'Awesome animals', 'Travel'],
    8: ['Our planet', 'Adventure sports', 'Spend or save?'],
    9: ['Identity', 'Connections', 'The future is now'],
    10: ['New Media', 'Climate Change', 'Renewable Energy', 'Civilisation'],
    '11-core': ['Communication', 'Those Teenage Things', 'Travellers and Tourists', 'Innovation'],
    '11-elective': ['Fame', 'The Mind', 'In the Past', 'Careers'],
    '12-core': ['Retail Therapy', 'Starting University', 'Tourism and Hospitality', 'Travel and Transport'],
    '12-elective': ['The Arts', 'Doing the Right Thing', 'Living in a Changing World', 'Higher Education']
  };
  const standard = [
    ['listening1', 'Listening 1'], ['listening2', 'Listening 2'],
    ['grammar', 'Grammar'], ['vocabulary', 'Vocabulary'], ['reading1', 'Reading 1'],
    ['reading2', 'Reading 2'], ['writing1', 'Writing 1'], ['writing2', 'Writing 2']
  ];
  const upperElective = [
    ['lst1', 'Listening 1'], ['lst2', 'Listening 2'], ['rdg1', 'Reading 1'],
    ['rdg2', 'Reading 2'], ['wrt1', 'Writing 1'], ['wrt2', 'Writing 2']
  ];
  const upperCore = [
    ...upperElective.slice(0, 2), ['grm', 'Grammar'], ['vcb', 'Vocabulary'],
    ...upperElective.slice(2, 4), ['rdg3', 'Reading 3'], ...upperElective.slice(4)
  ];
  const gradeSkills = {
    5: standard, 6: standard,
    7: [['listening1', 'Listening 1'], ['listening2', 'Listening 2'],
      ['grammarvocabulary', 'Grammar & Vocabulary'], ['reading1', 'Reading 1'],
      ['reading2', 'Reading 2'], ['writing1', 'Writing 1'], ['writing2', 'Writing 2']],
    10: [...upperCore.slice(0, 6), ...upperCore.slice(7)]
  };
  gradeSkills[8] = gradeSkills[7];
  gradeSkills[9] = gradeSkills[7];

  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const requestedGrade = Number(document.body.dataset.grade || params.get('grade'));
  const grade = Number.isInteger(requestedGrade) && requestedGrade >= 5 && requestedGrade <= 12 ? requestedGrade : 5;
  const track = (params.get('track') || '').replace(/^(11|12)-/, '');
  const gradeUrl = grade === 12 ? './grade12-skills.html' : './grade-skills.html?grade=' + grade;
  const divider = grade === 12 ? '?' : '&';
  const isUpper = grade >= 11;
  const gradeName = 'الصف ' + names[grade - 5];

  $('gradeTitle').textContent = 'اختبارات ' + gradeName;
  document.title = $('gradeTitle').textContent + ' | My Exams';
  $('enTitle').textContent = 'Grade ' + grade + ' English Exams';
  if (isUpper && !['core', 'elective'].includes(track)) {
    for (const name of ['core', 'elective']) {
      $(name + 'Link').href = gradeUrl + divider + 'track=' + name;
    }
    $('chooseTrack').hidden = false;
    return;
  }
  try{document.body.setAttribute('data-back','./grade.html?grade='+grade);
   var _bk=[].slice.call(document.querySelectorAll('.om-top a, .jz-top a')).filter(function(a){return /رجوع/.test(a.textContent||'')}).pop();
   if(_bk)_bk.setAttribute('href','./grade.html?grade='+grade);}catch(e){}
  if (isUpper) {
    var _tb=$('trackBack'); if(_tb){_tb.href = gradeUrl; _tb.hidden = false;}
    $('enTitle').textContent += track === 'core' ? ' · Core' : ' · Elective';
  }

  const revFile = isUpper ? grade + (track === 'core' ? 'c' : 'e') : String(grade);
  const revBar = document.createElement('div');
  revBar.className = 'om-actions rev-bar';
  revBar.style.cssText = 'margin:0 0 10px';
  revBar.innerHTML = '<a class="om-btn gold" style="width:100%;font-size:1.05rem" href="./revision/g' + revFile + '.html"><bdi dir="ltr">المراجعة الذكية</bdi></a>';
  const gc = $('gradeContent');
  let hideRev = false;
  try { hideRev = sessionStorage.getItem('jzRev') === '1'; } catch (e) {}
  if (gc && !hideRev) gc.insertBefore(revBar, gc.firstChild);

  const topics = units[isUpper ? grade + '-' + track : grade];
  function unitLink(index, skill) {
    const model = 'ABCD'[index];
    if (grade >= 5 && grade <= 9 && !skill) return './mixed-exams/index.html?grade=' + grade + '&unit=' + (index + 1) + '&mode=exam';
    if (grade <= 6) return './grades5-6/index.html?grade=' + grade + '&model=' + model + (skill ? '&skill=' + skill : '&mode=exam');
    if (grade <= 8) return './grades7-8/index.html?grade=' + grade + '&model=' + model + (skill ? '&mode=practice&skill=' + skill : '&mode=exam');
    if (grade === 9) {
      const task = gradeSkills[9].findIndex(([key]) => key === skill);
      return './grade9/unit-exams/index.html?unit=' + (index + 1) + (task < 0 ? '&mode=full' : '&mode=skill&skill=' + task) + '&open=1';
    }
    if (grade === 10) return './grade10/units/paper-' + model.toLowerCase() + '-preview.html?' + (skill ? 'mode=skill&skill=' + skill : 'mode=full') + '&open=1';
    const paper = grade === 12 && track === 'elective' ? 'a' : model.toLowerCase();
    const unitQuery = grade === 12 && track === 'elective' ? 'unit=' + (index + 1) + '&' : '';
    return './grade' + grade + '/' + track + '/units/paper-' + paper + '-preview.html?' + unitQuery + (skill ? 'mode=skill&skill=' + skill : 'mode=full') + '&open=1';
  }
  function mixedLink(random) {
    return './mixed-exams/index.html?grade=' + grade + (isUpper ? '&track=' + track : '') +
      '&mode=' + (random ? 'random' : 'exam');
  }
  function card(url, name, detail, accessibleName) {
    const a = document.createElement('a');
    a.className = 'om-card';
    a.href = url;
    const title = document.createElement('strong');
    title.textContent = name;
    const sub = document.createElement('small');
    sub.textContent = detail;
    a.append(title, sub);
    if (accessibleName) a.setAttribute('aria-label', accessibleName);
    return a;
  }

  topics.forEach((topic, index) => {
    const title = 'الوحدة ' + ordinals[index];
    $('units').append(card(unitLink(index), title, topic));
    $('unit').add(new Option(title + ' · ' + topic, index));
  });
  const mixed = card(mixedLink(false), 'اختبار شامل', 'مراجعة من عدة وحدات');
  mixed.classList.add('om-card-comprehensive');
  if (grade <= 9) {
    const final2 = card(mixedLink(false) + '&final=2', 'الامتحان النهائي 2', 'نموذج نهائي كامل بمحتوى جديد');
    const final3 = card(mixedLink(false) + '&final=3', 'الامتحان النهائي 3', 'نموذج نهائي كامل بمحتوى جديد');
    final2.classList.add('om-card-comprehensive');
    final3.classList.add('om-card-comprehensive');
    $('units').append(mixed, final2, final3);
  } else if (grade === 10) {
    const final2 = card('./grade10/units/final-2-preview.html?mode=full&open=1', 'الامتحان النهائي 2', 'نموذج نهائي كامل بمحتوى جديد');
    const final3 = card('./grade10/units/final-3-preview.html?mode=full&open=1', 'الامتحان النهائي 3', 'نموذج نهائي كامل بمحتوى جديد');
    final2.classList.add('om-card-comprehensive');
    final3.classList.add('om-card-comprehensive');
    $('units').append(mixed, final2, final3);
  } else {
    const final2 = card('./grade' + grade + '/' + track + '/units/final-2-preview.html?mode=full&open=1', 'الامتحان النهائي 2', 'نموذج نهائي كامل بمحتوى جديد');
    const final3 = card('./grade' + grade + '/' + track + '/units/final-3-preview.html?mode=full&open=1', 'الامتحان النهائي 3', 'نموذج نهائي كامل بمحتوى جديد');
    final2.classList.add('om-card-comprehensive');
    final3.classList.add('om-card-comprehensive');
    const random = card(mixedLink(true), 'اختبار عشوائي', 'أسئلة تتغير عند بدء اختبار جديد');
    random.classList.add('om-card-comprehensive');
    $('units').append(mixed, final2, final3, random);
  }

  const requestedUnit = Number(params.get('unit')) || 'ABCD'.indexOf(params.get('model') || '-') + 1;
  if (requestedUnit >= 1 && requestedUnit <= topics.length) $('unit').value = requestedUnit - 1;
  const skills = isUpper ? (track === 'core' ? upperCore : upperElective) : gradeSkills[grade];
  /* الصفان الخامس والسادس: التدريب معروض بالوحدة ثم بأقسام ورقة الوزارة نفسها،
     وكل قسم مدخل مستقل (Listening 1، Listening 2، Vocabulary، Grammar، Reading 1،
     Reading 2، Writing 1، Writing 2) حتى يتدرّب الطالب على مهارة واحدة.
     القائمة المنسدلة القديمة تبقى كما هي للصفوف الأخرى. */
  if (grade <= 6) {
    const panel = document.querySelector('.om-formpanel');
    if (panel) panel.hidden = true;
    const host = $('skills');
    host.className = '';
    host.innerHTML = topics.map((topic, index) => {
      const model = 'ABCD'[index];
      const links = skills.map(([key, title]) =>
        '<a class="om-card" href="./grades5-6/index.html?grade=' + grade + '&model=' + model + '&skill=' + key + '">' +
        '<strong>' + title + '</strong><small>تدريب · 5 marks</small></a>').join('');
      return '<div style="margin:0 0 16px"><h3 style="margin:6px 2px 8px;color:#0f4c55;font-size:1rem">' +
        'الوحدة ' + ordinals[index] + ' · ' + topic + '</h3><div class="om-skillgrid">' + links + '</div></div>';
    }).join('');
    $('gradeContent').hidden = false;
    return;
  }
  function showSkills() {
    const unit = Number($('unit').value);
    $('skills').replaceChildren(...skills
      .filter(([key]) => params.get('section') !== 'listening' || /^(lst|listening)/.test(key))
      .map(([key, title]) => card(unitLink(unit, key), title, 'ابدأ التدريب', 'بدء ' + title)));
  }
  $('unit').addEventListener('change', showSkills);
  showSkills();
  $('gradeContent').hidden = false;
})();
