#!/usr/bin/env node
/*
Read-only audit of the `l` tag (lesson index) on quiz questions in shared/zunits/*.js.

How the site uses the tag:
  lesson.html  ->  var li = +Q('l') || 0;                          // 0-based index into unit.sum
                   qs = (unit.tq || []).filter(q => q.l === li)     // strict equality: l must be a NUMBER
  unit.html    ->  shows the "اختبر هذا الدرس" link only when unit.tq has a question with q.l === li

So a lesson whose index no question carries gets an empty test page (or no link at all),
and a file whose questions carry no numeric `l` at all has every lesson page empty.

Usage:
  node scripts/audit_l.js            human table of faults only
  node scripts/audit_l.js --json     machine-readable JSON
  node scripts/audit_l.js --all      also list healthy units
Exit code is 0 either way; this script never writes anything.
*/
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'shared', 'zunits');
const MINQ = 4; // a lesson is reported when it carries fewer than this many questions

function loadFile(file) {
  global.ZUNITS = {};
  const full = path.join(DIR, file);
  delete require.cache[require.resolve(full)];
  require(full);
  return global.ZUNITS || {};
}

function normStem(s) {
  return String(s == null ? '' : s)
    .replace(/[\u2066-\u2069\u200e\u200f]/g, '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064a')
    .replace(/\u0629/g, '\u0647')
    .replace(/[^\p{L}\p{N}\u00d7\u00f7+*=\/<>%\-]+/gu, ' ')
    .trim()
    .toLowerCase();
}

function collect() {
  const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.js')).sort();
  const units = [];
  for (const file of files) {
    let Z;
    try {
      Z = loadFile(file);
    } catch (e) {
      units.push({ file, error: String(e && e.message || e) });
      continue;
    }
    for (const grade of Object.keys(Z)) {
      const subjects = Z[grade] || {};
      for (const subject of Object.keys(subjects)) {
        const S = subjects[subject] || {};
        const terms = [['1', S.units || []]];
        if (S.t2 && S.t2.units) terms.push(['2', S.t2.units]);
        for (const [term, list] of terms) {
          for (const unit of list) {
            const lessons = unit.sum || [];
            const tq = unit.tq || [];
            const counts = new Array(lessons.length).fill(0);
            const faults = [];
            let numeric = 0, stringL = 0, other = 0, outOfRange = 0;
            for (const q of tq) {
              const v = q && q.l;
              if (typeof v === 'number' && Number.isInteger(v)) {
                if (v >= 0 && v < lessons.length) { counts[v] += 1; numeric += 1; }
                else { outOfRange += 1; }
              } else if (typeof v === 'string') { stringL += 1; }
              else if (v === undefined || v === null) { /* untagged */ }
              else { other += 1; }
            }
            const withIm = lessons.filter((x) => x && x.im).length;
            const dupStems = [];
            const stemByLesson = {};
            tq.forEach((q, qi) => {
              const li = q && q.l;
              if (typeof li !== 'number') return;
              const k = normStem(q.q);
              if (!k) return;
              const bucket = stemByLesson[li] || (stemByLesson[li] = {});
              (bucket[k] || (bucket[k] = [])).push(qi);
            });
            for (const li of Object.keys(stemByLesson)) {
              for (const k of Object.keys(stemByLesson[li])) {
                const idx = stemByLesson[li][k];
                if (idx.length > 1) dupStems.push({ lesson: +li, title: (lessons[+li] && lessons[+li].t) || '', questions: idx, stem: k.slice(0, 90) });
              }
            }
            const lset = [];
            for (let i = 0; i < counts.length; i++) if (counts[i] > 0) lset.push(i);
            const thin = [];
            for (let i = 0; i < lessons.length; i++) {
              if (counts[i] < MINQ) thin.push({ lesson: i, count: counts[i], title: (lessons[i] && lessons[i].t) || '' });
            }
            units.push({
              file, grade, subject, term,
              unit: unit.u, unitTitle: unit.t || '',
              lessons: lessons.length, questions: tq.length,
              withIm, withoutIm: lessons.length - withIm, dupStems,
              numeric, stringL, outOfRange, other,
              perLesson: counts, thin,
              zeroTagged: tq.length > 0 && numeric === 0,
              shift: (lessons.length > 1 && tq.length > 0 && numeric > 0 && counts[0] === 0 &&
                      counts.filter((c) => c > 0).length > 0 && Math.min(...lset) === 1 && lset.length < lessons.length),
            });
          }
        }
      }
    }
  }
  return units;
}

function fmtRow(u) {
  return [
    u.grade, u.subject, 'u' + u.unit, 't' + u.term,
    u.lessons + 'L/' + u.questions + 'Q', 'im ' + u.withIm + '/' + u.lessons,
    u.thin.map((x) => 'L' + x.lesson + ':' + x.count).join(' '),
  ].join('\t');
}

const all = collect();
const opts = process.argv.slice(2);
const json = opts.includes('--json');
const showAll = opts.includes('--all');
const broken = all.filter((u) => u.error);
const faulty = all.filter((u) => !u.error && (u.zeroTagged || u.thin.length || u.stringL || u.outOfRange || u.shift || (u.dupStems && u.dupStems.length)));

if (json) {
  process.stdout.write(JSON.stringify({
    minQuestions: MINQ,
    files: new Set(all.map((u) => u.file)).size,
    unitsAudited: all.filter((u) => !u.error).length,
    unitsWithFaults: faulty.length,
    unreadable: broken,
    faults: faulty,
    healthy: showAll ? all.filter((u) => !u.error && !faulty.includes(u)) : undefined,
  }, null, 1) + '\n');
} else {
  const out = [];
  out.push('l-tag audit of shared/zunits (read-only). A lesson needs ' + MINQ + '+ questions tagged q.l === lessonIndex.');
  out.push('Units audited: ' + all.filter((u) => !u.error).length + ' in ' + new Set(all.map((u) => u.file)).size + ' files. Units with faults: ' + faulty.length);
  if (broken.length) {
    out.push('', 'UNREADABLE FILES');
    for (const b of broken) out.push('  ' + b.file + '  ' + b.error);
  }
  const none = faulty.filter((u) => u.zeroTagged);
  if (none.length) {
    out.push('', 'NO QUESTION CARRIES ANY l VALUE (every lesson page of the unit is empty)');
    for (const u of none) out.push('  ' + u.file + '\tgrade ' + u.grade + '\t' + u.subject + '\tu' + u.unit + ' t' + u.term + '\t' + u.lessons + ' lessons, ' + u.questions + ' questions, 0 tagged');
  }
  const str = faulty.filter((u) => u.stringL);
  if (str.length) {
    out.push('', 'l IS A STRING (q.l === lessonIndex never matches)');
    for (const u of str) out.push('  ' + u.file + '\tgrade ' + u.grade + '\t' + u.subject + '\tu' + u.unit + ' t' + u.term + '\t' + u.stringL + ' of ' + u.questions + ' questions');
  }
  const oor = faulty.filter((u) => u.outOfRange);
  if (oor.length) {
    out.push('', 'l OUTSIDE THE LESSON RANGE (unreachable questions)');
    for (const u of oor) out.push('  ' + u.file + '\tgrade ' + u.grade + '\t' + u.subject + '\tu' + u.unit + ' t' + u.term + '\t' + u.outOfRange + ' question(s), ' + u.lessons + ' lessons');
  }
  const sh = faulty.filter((u) => u.shift);
  if (sh.length) {
    out.push('', 'POSSIBLE 1-BASED l (lesson 0 has none, tagging starts at 1: every lesson shifts by one)');
    for (const u of sh) out.push('  ' + u.file + '\tgrade ' + u.grade + '\t' + u.subject + '\tu' + u.unit + ' t' + u.term + '\t' + u.thin.map((x) => 'L' + x.lesson + ':' + x.count).join(' '));
  }
  const thin = faulty.filter((u) => u.thin.length && !u.zeroTagged && !u.stringL);
  if (thin.length) {
    out.push('', 'LESSONS WITH FEWER THAN ' + MINQ + ' QUESTIONS (grade / subject / unit / term / lessons,questions / lesson:count)');
    for (const u of thin) out.push('  ' + fmtRow(u));
  }
  const dup = all.filter((u) => !u.error && u.dupStems && u.dupStems.length);
  if (dup.length) {
    out.push('', 'TWO QUESTIONS WITH THE SAME STEM IN ONE LESSON (file / grade / subject / unit / term / lesson: title / question indices)');
    for (const u of dup) {
      for (const d of u.dupStems) {
        out.push('  ' + u.file + '\t' + u.grade + '\t' + u.subject + '\tu' + u.unit + ' t' + u.term + '\tL' + d.lesson + ': ' + d.title.slice(0, 34) + '\tquestions ' + d.questions.join(' & ') + '\t' + d.stem.slice(0, 50));
      }
    }
  }
  const noim = all.filter((u) => !u.error && u.withoutIm > 0);
  if (noim.length) {
    out.push('', 'LESSONS WITH NO PICTURE (file / grade / subject / unit / term / lessons,questions / im present)');
    for (const u of noim) {
      out.push('  ' + u.file + '\t' + u.grade + '\t' + u.subject + '\tu' + u.unit + ' t' + u.term + '\t' + u.lessons + 'L/' + u.questions + 'Q\tim ' + u.withIm + '/' + u.lessons + '\tmissing ' + u.withoutIm);
    }
  }
  if (showAll) {
    out.push('', 'ALL UNITS');
    for (const u of all.filter((x) => !x.error)) out.push('  ' + u.file + '\t' + fmtRow(u));
  }
  process.stdout.write(out.join('\n') + '\n');
}
