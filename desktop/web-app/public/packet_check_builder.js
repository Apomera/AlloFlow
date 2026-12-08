// AlloFlow check packets: makes a "check" file (one try, no feedback, an honest clock) from one of
// the app's fixed math forms or from a teacher's own list of problems. No AI and no app.
// One plain script for a browser page (window.AlloPacketChecks) and for node (module.exports).
// It calls nothing on the network and reads no clock; the caller hands it every input, and the
// same inputs give the same bytes.
//
// The file itself is made by the take-home loader (AlloWordSoundsTakeHome.buildHtml). The lessons
// made here hold their answers in the clear; buildHtml seals them (scrambled answers, hashed
// teacher code) before anything is written into a file. Never embed a lesson from here yourself.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-check-builder/0.1.0';
  var LESSON_SCHEMA = 'alloflow-take-home-lesson/v2';
  var PLAYER = 'alloflow-word-sounds-take-home/2';
  var MAX_PROBLEMS = 60;
  var MAX_NUMBER = 9999;

  // The three fixed-form measures. bank: the key in psychometric_math_probes.json. code: the
  // measure code the app's own records use. name: the app's visible name for the measure.
  // The time limit comes from the form (60 s, 120 s, 120 s today); timeLimitS is the fallback.
  // practice: sample items shown before the clock starts; they give feedback and are not scored.
  var MEASURES = Object.freeze({
    quantity_discrimination: Object.freeze({ bank: 'QUANTITY_DISCRIMINATION_PROBES', code: 'quantity_discrimination', unit: 'items_correct', scoringVersion: 1, name: 'Quantity Discrimination',
      slug: 'quantity-discrimination', timeLimitS: 60, allowSkip: false, practice: Object.freeze([Object.freeze({ left: 2, right: 5 }), Object.freeze({ left: 4, right: 1 })]) }),
    missing_number: Object.freeze({ bank: 'MISSING_NUMBER_PROBES', code: 'missing_number', unit: 'items_correct', scoringVersion: 1, name: 'Missing Number',
      slug: 'missing-number', timeLimitS: 120, allowSkip: true, practice: Object.freeze([Object.freeze({ display: '2 + __ = 3', answer: 1 })]) }),
    // Scoring version 3 is math_fluency_module.js MF_SCORING_VERSION: digits correct per minute, prorated when every item is done early.
    math_computation: Object.freeze({ bank: 'MATH_PROBE_BANKS', code: 'math_dcpm', unit: 'digits_correct_per_minute', scoringVersion: 3, name: 'Math Fluency',
      slug: 'math-computation', timeLimitS: 120, allowSkip: true, practice: Object.freeze([Object.freeze({ a: 1, b: 1, op: 'add' })]) }),
  });
  var OPS = Object.assign(Object.create(null), { add: 'add', '+': 'add', sub: 'sub', '-': 'sub', mul: 'mul', x: 'mul', X: 'mul', '*': 'mul', div: 'div', '/': 'div', ':': 'div' });
  OPS[String.fromCharCode(0x2212)] = 'sub'; OPS[String.fromCharCode(0x2013)] = 'sub'; OPS[String.fromCharCode(0x2014)] = 'sub';
  OPS[String.fromCharCode(0xD7)] = 'mul'; OPS[String.fromCharCode(0xB7)] = 'mul'; OPS[String.fromCharCode(0x22C5)] = 'mul';
  OPS[String.fromCharCode(0xF7)] = 'div';
  Object.freeze(OPS);
  var SIGNS = Object.freeze(Object.assign(Object.create(null), { add: '+', sub: '-', mul: 'x', div: String.fromCharCode(0xF7) }));

  function text(value) {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') return String(value);
    try { return String(value); } catch (_) { return ''; }
  }
  function own(object, key) { return !!object && Object.prototype.hasOwnProperty.call(object, key); }
  // FNV-1a, as the loader's hashText: names a lesson by its content.
  function fnv(value) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < value.length; i++) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function whole(value, max) {
    if (value == null || typeof value === 'boolean' || typeof value === 'symbol' || typeof value === 'object') return false;
    if (typeof value === 'string' && !value.trim()) return false;
    var n = Number(value);
    return Number.isSafeInteger(n) && n >= 0 && n <= max;
  }
  function signedWhole(value, maxAbs) {
    if (value == null || typeof value === 'boolean' || typeof value === 'symbol' || typeof value === 'object') return false;
    if (typeof value === 'string' && !value.trim()) return false;
    var n = Number(value);
    return Number.isSafeInteger(n) && Math.abs(n) <= maxAbs;
  }

  // The revision names the content: a change to the items, the title or the timing gives a new
  // one, and so a new place in the browser's storage.
  function stamp(lesson) {
    lesson.revision = 'r' + fnv(JSON.stringify([lesson.title, lesson.form, lesson.timeLimitS, lesson.check, lesson.blocks]));
    return lesson;
  }
  function makeLesson(spec) {
    var items = (Array.isArray(spec.practice) ? spec.practice : []).map(function (p, i) { return Object.assign({}, p, { id: spec.activity + '-p' + i, practice: true }); })
      .concat((Array.isArray(spec.problems) ? spec.problems : []).map(function (p, i) { return Object.assign({}, p, { id: spec.activity + '-' + i }); }));
    var check = { measure: spec.measure, scoreUnit: spec.unit, scoringVersion: spec.scoringVersion, formVersion: spec.formVersion, allowSkip: !!spec.allowSkip };
    if (spec.grade) check.grade = spec.grade;
    // Untimed (an accommodation): the form's clock is taken away. usualTimeLimitS is the form's own limit, so the
    // results can say what was changed. A rate cannot be worked out without a clock.
    if (spec.untimed) { check.untimed = true; check.usualTimeLimitS = spec.usualTimeLimitS; }
    var lesson = { schema: LESSON_SCHEMA, player: PLAYER, lessonId: spec.lessonId, revision: '', language: 'en', title: spec.title, showLetters: false,
      mode: 'probe', form: spec.form, timeLimitS: spec.timeLimitS || null, check: check, activityTitles: {},
      blocks: [{ activity: spec.activity, items: items }], feedback: { correct: [], retry: null }, audio: {}, images: {}, submit: null };
    lesson.activityTitles[spec.activity] = spec.name;
    return stamp(lesson);
  }

  // The value of a problem written with numbers and + - x / (and the other signs of OPS) and brackets, worked out with
  // times and divide first; null when it holds anything else (words: then the stated answer is the teacher's to give).
  // 2026-11-13 (answer audit): "3 + 4 + 5 = 13" and "2 + 3 x 4 = 20" were taken with the answer as typed.
  function worked(display) {
    var tokens = text(display).replace(/\s+/g, '').match(/\d+|[^\d]/g) || [], at = 0, mixed = { add: false, mul: false }, zero = false;
    var sign = function (t) { return t === '(' || t === ')' ? t : own(OPS, t) ? OPS[t] : null; };
    if (!tokens.length || tokens.some(function (t) { return !/^\d+$/.test(t) && !sign(t); })) return null;
    var peek = function () { return at < tokens.length ? (/^\d+$/.test(tokens[at]) ? 'n' : sign(tokens[at])) : null; };
    var atom = function (depth) {
      if (depth > 64) return null;
      var k = peek();
      if (k === 'sub') { at++; var v = atom(depth + 1); return v === null ? null : -v; }
      if (k === '(') { at++; var inner = sum(depth + 1); if (peek() !== ')') return null; at++; return inner; }
      if (k !== 'n') return null;
      return Number(tokens[at++]);
    };
    var product = function (depth) {
      if (depth > 64) return null;
      var v = atom(depth + 1);
      while (v !== null && (peek() === 'mul' || peek() === 'div')) { var op = peek(); at++; var w = atom(depth + 1); mixed.mul = true; if (op === 'div' && w === 0) zero = true; v = w === null || zero ? null : op === 'mul' ? v * w : v / w; }
      return v;
    };
    var sum = function (depth) {
      if (depth > 64) return null;
      var v = product(depth + 1);
      while (v !== null && (peek() === 'add' || peek() === 'sub')) { var op = peek(); at++; var w = product(depth + 1); mixed.add = true; v = w === null ? null : op === 'add' ? v + w : v - w; }
      return v;
    };
    var value = sum(0);
    if (zero) return { zero: true };
    return value === null || at !== tokens.length || !isFinite(value) ? null : { value: value, mixed: mixed.add && mixed.mul && text(display).indexOf('(') < 0 };
  }

  // Solve a Missing Number equation containing one blank (__) and one = sign, e.g. "4 + __ = 10" or "___ + 6 = 14".
  function solveMissingNumber(display) {
    var clean = text(display).replace(/\s+/g, ' ').trim();
    var eqParts = clean.split('=');
    if (eqParts.length !== 2) return null;
    var blanks = clean.match(/_{2,}/g) || [];
    if (blanks.length !== 1) return null;
    var left = eqParts[0].trim();
    var right = eqParts[1].trim();
    var blankSide = /_{2,}/.test(left) ? left : right;
    var knownSide = /_{2,}/.test(left) ? right : left;
    if (!knownSide || /_{2,}/.test(knownSide)) return null;
    var targetObj = worked(knownSide);
    if (!targetObj || targetObj.zero || Math.abs(targetObj.value - Math.round(targetObj.value)) > 1e-9) return null;
    var target = Math.round(targetObj.value);
    var normBlank = blankSide.replace(/_{2,}/, '__').trim();
    if (normBlank === '__') return target;
    var opChars = '[-+xX*/:' + String.fromCharCode(0x2212, 0x2013, 0x2014, 0xD7, 0xB7, 0x22C5, 0xF7) + ']';
    var rightBlank = new RegExp('^(\\d+)\\s*(' + opChars + ')\\s*__$').exec(normBlank);
    var leftBlank = new RegExp('^__\\s*(' + opChars + ')\\s*(\\d+)$').exec(normBlank);
    var op, num, ans = null;
    if (rightBlank) {
      num = Number(rightBlank[1]);
      op = OPS[rightBlank[2]];
      if (op === 'add') ans = target - num;
      else if (op === 'sub') ans = num - target;
      else if (op === 'mul') ans = num !== 0 && target % num === 0 ? target / num : null;
      else if (op === 'div') ans = num !== 0 && target !== 0 && num % target === 0 ? num / target : null;
    } else if (leftBlank) {
      op = OPS[leftBlank[1]];
      num = Number(leftBlank[2]);
      if (op === 'add') ans = target - num;
      else if (op === 'sub') ans = target + num;
      else if (op === 'mul') ans = num !== 0 && target % num === 0 ? target / num : null;
      else if (op === 'div') ans = num !== 0 ? target * num : null;
    }
    return ans !== null && Number.isSafeInteger(ans) && Math.abs(ans) <= 99999999 ? ans : null;
  }

  // One problem of a teacher's list -> { a, b, op }, { left, right }, or { display, answer }, or an Error with a plain reason.
  function checkProblem(raw, n, allowRemainders) {
    var p = raw && typeof raw === 'object' ? raw : {};
    var fail = function (reason) { throw new Error('Problem ' + n + ': ' + reason); };
    if (p.left != null || p.right != null) {
      if (!whole(p.left, MAX_NUMBER) || !whole(p.right, MAX_NUMBER)) fail('both numbers must be whole numbers from 0 to ' + MAX_NUMBER + '.');
      var leftNum = Number(p.left), rightNum = Number(p.right);
      if (leftNum === rightNum) fail(leftNum + ' vs ' + rightNum + ' needs two different numbers.');
      return { left: leftNum, right: rightNum };
    }
    if (p.a == null && p.b == null && p.display != null) {
      var display = text(p.display).replace(/\s+/g, ' ').trim();
      if (!display) fail('the problem is empty.');
      if (display.length > 40) fail('the problem is longer than 40 characters.');
      var hasBlank = /_{2,}/.test(display);
      var hasEq = display.indexOf('=') >= 0;
      if (hasBlank && hasEq) {
        if ((display.match(/_{2,}/g) || []).length !== 1 || (display.match(/=/g) || []).length !== 1) {
          fail('write a missing-number problem with one blank (__) and one = sign, like 4 + __ = 10.');
        }
        var solved = solveMissingNumber(display);
        if (solved === null) fail(display + ' cannot be solved for a whole number.');
        if (p.answer != null && p.answer !== '') {
          if (!signedWhole(p.answer, 99999999)) fail('the answer must be a whole number.');
          if (Number(p.answer) !== solved) fail(display + ' has missing number ' + solved + ', not ' + Number(p.answer) + '.');
        }
        return { display: display.replace(/_{2,}/, '__'), answer: solved };
      }
      if (!signedWhole(p.answer, 99999999)) fail('the answer must be a whole number.');
      // A blank without = or a = sign without a blank asks for something else than "type the answer" (2026-11-13, answer audit).
      if (hasBlank) fail('it has a blank (__). Write the whole problem, like 3 + 4 + 5 = 12.');
      if (hasEq) fail('write the problem with one = sign, before its answer.');
      // A problem made only of numbers and signs must have the answer it states.
      var got = worked(display);
      if (got && got.zero) fail(display + ' divides by 0.');
      if (got && Math.abs(got.value - Math.round(got.value)) > 1e-9) fail(display + ' does not come out to a whole number.');
      if (got && Math.round(got.value) !== Number(p.answer)) fail(display + ' is ' + Math.round(got.value) + ', not ' + Number(p.answer) + '.' + (got.mixed ? ' Times and divide are worked out before plus and minus: use brackets, like (2 + 3) x 4.' : ''));
      return { display: display, answer: Number(p.answer) };
    }
    if (!whole(p.a, MAX_NUMBER) || !whole(p.b, MAX_NUMBER)) fail('both numbers must be whole numbers from 0 to ' + MAX_NUMBER + '.');
    var op = own(OPS, text(p.op)) ? OPS[text(p.op)] : '';
    if (!op) fail('the operation must be add, sub, mul or div (or + - x /).');
    var a = Number(p.a), b = Number(p.b);
    var shown = a + ' ' + SIGNS[op] + ' ' + b;
    if (op === 'div' && b === 0) fail(shown + ' divides by 0.');
    if (op === 'div' && a % b !== 0 && !allowRemainders) fail(shown + ' has a remainder. Use a division that comes out even, or allow remainders.');
    // With remainders allowed the answer is the whole-number part, and every division of the check tells the student
    // to leave out the remainder (2026-11-13), so the words are no clue to which ones have one.
    if (op === 'div' && allowRemainders) return { a: a, b: b, op: op, allowRemainder: true };
    return { a: a, b: b, op: op };
  }
  function checkTimeLimit(value) {
    if (value == null || value === '' || value === 0 || value === false) return null;
    if (!whole(value, 3600) || Number(value) < 10) throw new Error('The time limit must be a whole number of seconds from 10 to 3600, or empty for no time limit.');
    return Number(value);
  }

  // Dynamic non-colliding sample(s) for Math Fluency, Quantity Discrimination, and Missing Number:
  // never duplicates a scored item on the form. Returns an object for single-sample measures (Math Fluency,
  // Missing Number) or a 2-item array for Quantity Discrimination; null when no clean sample is found.
  function sampleFor(problems, measureId) {
    var all = Array.isArray(problems) ? problems : [];
    var isQd = measureId === 'quantity_discrimination' || (!measureId && all.length > 0 && all[0] && all[0].left != null && all[0].right != null);
    if (isQd) {
      var takenQd = Object.create(null);
      all.forEach(function (p) {
        if (!p || !whole(p.left, 99999999) || !whole(p.right, 99999999)) return;
        takenQd[Number(p.left) + ':' + Number(p.right)] = true;
        takenQd[Number(p.right) + ':' + Number(p.left)] = true;
      });
      var rightBiggerPool = [[2, 5], [1, 3], [2, 6], [1, 4], [3, 6], [2, 7], [3, 8], [4, 9], [1, 5], [12, 15], [11, 14], [21, 25]];
      var leftBiggerPool = [[4, 1], [5, 2], [6, 2], [7, 2], [8, 3], [9, 4], [6, 3], [5, 1], [7, 3], [14, 11], [15, 12], [24, 21]];
      var pickQd = function (pool, extra) {
        for (var q = 0; q < pool.length; q++) {
          var l = pool[q][0], r = pool[q][1];
          if (takenQd[l + ':' + r] || (extra && extra[l + ':' + r])) continue;
          return { left: l, right: r };
        }
        return null;
      };
      var s1 = pickQd(rightBiggerPool, null);
      var used1 = Object.create(null);
      if (s1) { used1[s1.left + ':' + s1.right] = true; used1[s1.right + ':' + s1.left] = true; }
      var s2 = pickQd(leftBiggerPool, used1);
      return (s1 && s2) ? [s1, s2] : null;
    }
    var isMn = measureId === 'missing_number' || (!measureId && all.length > 0 && all[0] && all[0].display != null && /_{2,}/.test(text(all[0].display)));
    if (isMn) {
      var takenMn = Object.create(null);
      all.forEach(function (p) {
        if (!p || p.display == null) return;
        takenMn[text(p.display).replace(/\s+/g, ' ').replace(/_{2,}/g, '__').trim()] = true;
      });
      var firstDisp = all[0] && all[0].display ? text(all[0].display).trim() : '';
      var blankFirst = /^_{2,}/.test(firstDisp);
      var rightCands = [
        { display: '2 + __ = 3', answer: 1 },
        { display: '1 + __ = 3', answer: 2 },
        { display: '2 + __ = 4', answer: 2 },
        { display: '1 + __ = 4', answer: 3 },
        { display: '3 + __ = 5', answer: 2 },
        { display: '2 + __ = 5', answer: 3 },
        { display: '1 + __ = 5', answer: 4 },
        { display: '4 + __ = 6', answer: 2 },
      ];
      var leftCands = [
        { display: '__ + 1 = 3', answer: 2 },
        { display: '__ + 2 = 3', answer: 1 },
        { display: '__ + 2 = 4', answer: 2 },
        { display: '__ + 1 = 4', answer: 3 },
        { display: '__ + 2 = 5', answer: 3 },
        { display: '__ + 3 = 5', answer: 2 },
        { display: '__ + 1 = 5', answer: 4 },
        { display: '__ + 2 = 6', answer: 4 },
      ];
      var cands = blankFirst ? leftCands.concat(rightCands) : rightCands.concat(leftCands);
      for (var m = 0; m < cands.length; m++) {
        if (!takenMn[cands[m].display]) return cands[m];
      }
      return null;
    }
    var list = all.filter(function (p) { return p && own(SIGNS, OPS[text(p.op)] || '') && whole(p.a, 99999999) && whole(p.b, 99999999); });
    if (!list.length) return null;
    var first = list[0], op = OPS[text(first.op)];
    var digits = function (n) { return String(Math.abs(Math.trunc(Number(n)))).length; };
    var low = function (n) { return n <= 1 ? 1 : Math.pow(10, n - 1); };
    var taken = Object.create(null);
    list.forEach(function (p) { var o2 = OPS[text(p.op)]; taken[o2 + ':' + Number(p.a) + ':' + Number(p.b)] = true; if (o2 === 'add' || o2 === 'mul') taken[o2 + ':' + Number(p.b) + ':' + Number(p.a)] = true; });
    var la = digits(first.a), lb = digits(first.b), lq = op === 'div' && Number(first.b) ? digits(Number(first.a) / Number(first.b)) : 1;
    var steps = [[0, 0], [0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [0, 2], [2, 0], [2, 1], [1, 2], [2, 2], [0, 3], [3, 0], [3, 3]];
    for (var i = 0; i < steps.length; i++) {
      var da = steps[i][0], db = steps[i][1], a, b;
      if (op === 'add') { a = low(la) + da; b = low(lb) + db; }
      else if (op === 'sub') { b = low(lb) + db; a = (la === 1 ? 2 : low(la) + low(lb)) + da + db; }
      else if (op === 'mul') { a = (la === 1 ? 2 : low(la)) + da; b = (lb === 1 ? (la === 1 ? 3 : 2) : low(lb)) + db; }
      else { b = (lb === 1 ? 2 : low(lb)) + db; a = b * ((lq === 1 ? 3 : low(lq)) + da); }
      if (digits(a) !== la || digits(b) !== lb || taken[op + ':' + a + ':' + b]) continue;
      return { a: a, b: b, op: op };
    }
    return null;
  }

  // The title of a fixed form, in words (2026-11-13, owner-approved): "Missing Number, kindergarten, version A",
  // "Math Fluency, grade 3, version B, untimed". It was "Missing Number check (KA, untimed)": KA read as a code.
  // The student sees it at the top of the file and the results file's name starts with it. Readers group results by
  // the measure and the packet id (packets_results_reader.js seriesKey), never by this title.
  // 2026-11-18 (owner): the student sees this title, so it names no grade ("Missing Number, version A"); the grade is in
  // meta.grade and the packet id (-gk, -g3), which the results page reads. legacy = the 11-13 wording, for reopen.
  function formTitle(name, grade, form, untimed, legacy) {
    return name + (legacy ? ', ' + (grade === 'K' ? 'kindergarten' : 'grade ' + grade) : '') + ', version ' + form + (untimed ? ', untimed' : '');
  }

  // A fixed form of one of the three measures. bank = the parsed psychometric_math_probes.json.
  //   lessonFromMathForm({ bank, measure: 'math_computation', grade: '3', form: 'A' })
  // practice: false leaves the sample items out; an array gives your own. Left out, Math Fluency's sample is sampleFor(the form).
  // untimed: true is an accommodation: no clock, and the student does every item. The results say "untimed" and
  // keep the form's own time limit; a rate (digits correct per minute) is not worked out without a clock.
  function lessonFromMathForm(input) {
    var o = input || {};
    var id = text(o.measure);
    if (!own(MEASURES, id)) throw new Error('Unknown measure "' + id + '". Use one of: ' + Object.keys(MEASURES).join(', ') + '.');
    var m = MEASURES[id];
    var bank = o.bank && typeof o.bank === 'object' && own(o.bank, m.bank) ? o.bank[m.bank] : null;
    if (!bank || typeof bank !== 'object') throw new Error('The form bank has no ' + m.bank + '. Pass the parsed psychometric_math_probes.json as bank.');
    var grade = text(o.grade).trim().toUpperCase();
    var form = text(o.form == null ? 'A' : o.form).trim().toUpperCase();
    if (!own(bank, grade) || !bank[grade] || typeof bank[grade] !== 'object') throw new Error('There is no ' + m.name + ' form for grade "' + grade + '". Grades with forms: ' + Object.keys(bank).sort().join(', ') + '.');
    if (!own(bank[grade], form)) throw new Error('There is no form "' + form + '" of ' + m.name + ' for grade ' + grade + '. Forms: ' + Object.keys(bank[grade]).sort().join(', ') + '.');
    var data = bank[grade][form] || {};
    var problems = Array.isArray(data.problems) ? data.problems : [];
    if (!problems.length || problems.length > MAX_PROBLEMS) throw new Error('Form ' + form + ' of ' + m.name + ' for grade ' + grade + ' has ' + problems.length + ' items; a check needs 1 to ' + MAX_PROBLEMS + '.');
    var version = Number(data.version);
    var limit = Number(data.timeLimit) > 0 ? Number(data.timeLimit) : m.timeLimitS;
    var untimed = o.untimed === true;
    var sample = sampleFor(problems, id);
    var defaultPractice = Array.isArray(sample) ? sample : (sample ? [sample] : m.practice);
    return makeLesson({ lessonId: m.slug + '-g' + grade.toLowerCase(), title: formTitle(m.name, grade, form, untimed), form: form, activity: id, name: m.name,
      measure: m.code, unit: m.unit, scoringVersion: m.scoringVersion, formVersion: Number.isInteger(version) && version > 0 ? version : 1,
      timeLimitS: untimed ? null : limit, untimed: untimed, usualTimeLimitS: limit, allowSkip: m.allowSkip, grade: grade,
      practice: o.practice === false ? [] : Array.isArray(o.practice) ? o.practice : defaultPractice, problems: problems });
  }

  // A teacher's own problems, as one fixed list: every learner gets the same problems in the same order.
  //   lessonFromMathProblems({ title, problems: [{ a: 7, b: 8, op: 'add' }, { display: '3 + 4 + 5', answer: 12 }], timeLimitS: 120, allowSkip: true })
  // Also supports custom Missing Number ({ display: '4 + __ = 10', answer: 6 }) and Quantity Discrimination ({ left: 38, right: 83 }) lists.
  // Answers of { a, b, op } problems are worked out here. Whole numbers only; a division must be
  // exact unless allowRemainders is true (then the answer is the whole-number part).
  // With a time limit the score is digits correct per minute; with none it is items correct.
  // Throws an Error whose message is a plain reason.
  function lessonFromMathProblems(input) {
    var o = input || {};
    var list = Array.isArray(o.problems) ? o.problems : [];
    if (list.length < 1 || list.length > MAX_PROBLEMS) throw new Error('A check needs 1 to ' + MAX_PROBLEMS + ' problems. This list has ' + list.length + '.');
    var problems = list.map(function (p, i) { return checkProblem(p, i + 1, o.allowRemainders === true); });
    var practice = (Array.isArray(o.practice) ? o.practice : []).slice(0, 5).map(function (p, i) { return checkProblem(p, 'practice ' + (i + 1), o.allowRemainders === true); });
    var limit = checkTimeLimit(o.timeLimitS);
    var anyQd = problems.some(function (p) { return p.left != null && p.right != null; });
    var allQd = anyQd && problems.every(function (p) { return p.left != null && p.right != null; });
    if (anyQd && !allQd) throw new Error('Do not mix Quantity Discrimination (e.g. 38 vs 83) with typed problems in the same check.');
    if (allQd) {
      var mQd = MEASURES.quantity_discrimination;
      var qdSample = sampleFor(problems, 'quantity_discrimination');
      var qdPractice = o.practice === false ? [] : (Array.isArray(o.practice) ? practice : (Array.isArray(qdSample) ? qdSample : (qdSample ? [qdSample] : [])));
      return makeLesson({ lessonId: 'qd-custom-' + fnv(JSON.stringify(problems)), title: text(o.title).replace(/\s+/g, ' ').trim().slice(0, 120) || 'Quantity Discrimination check', form: 'custom',
        activity: 'quantity_discrimination', name: mQd.name, measure: mQd.code, unit: mQd.unit, scoringVersion: mQd.scoringVersion, formVersion: 1,
        timeLimitS: limit, allowSkip: o.allowSkip === true, practice: qdPractice, problems: problems });
    }
    var allMn = problems.every(function (p) { return p.display != null && /_{2,}/.test(p.display); });
    if (allMn) {
      var mMn = MEASURES.missing_number;
      var mnSample = sampleFor(problems, 'missing_number');
      var mnPractice = o.practice === false ? [] : (Array.isArray(o.practice) ? practice : (Array.isArray(mnSample) ? mnSample : (mnSample ? [mnSample] : [])));
      return makeLesson({ lessonId: 'mn-custom-' + fnv(JSON.stringify(problems)), title: text(o.title).replace(/\s+/g, ' ').trim().slice(0, 120) || 'Missing Number check', form: 'custom',
        activity: 'missing_number', name: mMn.name, measure: mMn.code, unit: mMn.unit, scoringVersion: mMn.scoringVersion, formVersion: 1,
        timeLimitS: limit, allowSkip: o.allowSkip !== false, practice: mnPractice, problems: problems });
    }
    var m = MEASURES.math_computation;
    return makeLesson({ lessonId: 'math-custom-' + fnv(JSON.stringify(problems)), title: text(o.title).replace(/\s+/g, ' ').trim().slice(0, 120) || 'Math check', form: 'custom',
      activity: 'math_computation', name: m.name, measure: limit ? 'math_dcpm' : 'math_items', unit: limit ? 'digits_correct_per_minute' : 'items_correct',
      scoringVersion: limit ? m.scoringVersion : 1, formVersion: 1, timeLimitS: limit, allowSkip: o.allowSkip !== false, practice: practice, problems: problems });
  }

  // "7+8, 12-5, 6x4, 20/4" -> [{ a, b, op }]; "3 + 4 + 5 = 12" -> { display, answer };
  // "4 + __ = 10" / "___ + 6 = 14" -> { display, answer }; "38 vs 83" -> { left, right }.
  // Also tolerates pasted worksheets: BOM, leading numbering/bullets, trailing blank = / = ? / = ___, typographic operators, and Unicode minus on negative answers.
  var MAX_PARSE_CHARS = 65536;
  function parseProblems(value) {
    var raw = text(value).replace(/^\uFEFF/, '');
    if (raw.length > MAX_PARSE_CHARS) throw new Error('That list is too long to read at once. Paste ' + MAX_PROBLEMS + ' problems or fewer.');
    var simpleRe = new RegExp('^(\\d+)\\s*([-+xX*/:' + String.fromCharCode(0x2212, 0x2013, 0x2014, 0xD7, 0xB7, 0x22C5, 0xF7) + '])\\s*(\\d+)$');
    var statedRe = new RegExp('^(.*[^=\\s])\\s*=\\s*([-' + String.fromCharCode(0x2212, 0x2013) + ']?\\d+)$');
    var qdRe = /^(\d+)\s+(?:vs\.?|or)\s+(\d+)$/i;
    return raw.split(/[,;\n]+/).map(function (part) { return part.trim(); }).filter(Boolean).map(function (part, i) {
      var trimmed = part.replace(/^\uFEFF/, '').trim()
        .replace(/^(?:\(\d{1,3}\)|\d{1,3}[.)]|[\u2022\u25CF\u25CB\u25AA\u2023\u2043*\u2013\u2014-])\s+/, '').trim();
      var qd = qdRe.exec(trimmed);
      if (qd) return { left: Number(qd[1]), right: Number(qd[2]) };
      if (/_{2,}/.test(trimmed) && trimmed.indexOf('=') >= 0 && !/\s*=\s*(?:\?|_+|[\u25A1\u2B1C])?$/.test(trimmed)) {
        var mnSolved = solveMissingNumber(trimmed);
        if (mnSolved !== null) return { display: trimmed.replace(/\s+/g, ' ').replace(/_{2,}/, '__'), answer: mnSolved };
      }
      var clean = trimmed.replace(/\s*=\s*(?:\?|_+|[\u25A1\u2B1C])?$/, '').trim();
      var simple = simpleRe.exec(clean);
      if (simple) return { a: Number(simple[1]), b: Number(simple[3]), op: OPS[simple[2]] };
      var stated = statedRe.exec(clean);
      if (stated) return { display: stated[1].trim(), answer: Number(stated[2].replace(/[\u2212\u2013]/, '-')) };
      throw new Error('Problem ' + (i + 1) + ': "' + (clean || part) + '" is not a problem. Write it like 7+8, or like 3 + 4 + 5 = 12.');
    });
  }

  // 2026-11-17: spoken directions for the two checks given to the youngest students. The line of the Get ready screen
  // that says the time, as the file writes it (timeWords and check_ready_timed in the loader). L = the file's labels.
  function readyTimeLine(L, seconds) {
    var labels = L && typeof L === 'object' ? L : {};
    var n = (typeof seconds === 'number' || (typeof seconds === 'string' && seconds.trim() !== '')) ? Math.round(Number(seconds)) : NaN;
    if (!Number.isFinite(n) || !(n > 0)) return text(labels.check_ready_untimed);
    var time = n % 60 === 0 ? (n === 60 ? text(labels.check_one_minute) : text(labels.check_minutes).replace('{n}', n / 60)) : text(labels.check_seconds).replace('{n}', n);
    return text(labels.check_ready_timed).replace('{time}', time);
  }
  // The recordings of a check's own Get ready lines, from bank (packets_check_directions.js: { clips: { line: data URI } }).
  // Standard preset durations (1 min, 2 min, untimed) require all three recorded lines; translated labels or malformed/missing
  // clips return null. For a non-preset custom positive timer (e.g. 90 s, 3 min) whose exact time line is not recorded in
  // bank.clips, falls back to the duration-agnostic 2-clip set (task directions + one-try rule) when labels are untranslated
  // and both clips are valid, rather than speaking the wrong time or silently dropping spoken directions for K-1 students.
  // 2026-11-29: Math Fluency too. Its file gets the recordings once packets_check_directions.js holds a recording of
  // its own first line (dev-tools/build_packets_check_directions.cjs); until then it gets none, never half a screen.
  var SPOKEN = Object.freeze(Object.assign(Object.create(null), { quantity_discrimination: true, missing_number: true, math_computation: true }));
  var TIME_LABELS = Object.freeze(['check_ready_timed', 'check_ready_untimed', 'check_one_minute', 'check_minutes', 'check_seconds']);
  function safeLabelCopy(src) {
    var out = {};
    if (!src || typeof src !== 'object' || Array.isArray(src)) return out;
    Object.keys(src).forEach(function (k) {
      if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') out[k] = src[k];
    });
    return out;
  }
  function directionsFor(lesson, loader, bank, labels) {
    var block = lesson && Array.isArray(lesson.blocks) ? lesson.blocks[0] : null;
    var activity = block && typeof block === 'object' ? text(block.activity) : '';
    if (!bank || typeof bank !== 'object' || !bank.clips || typeof bank.clips !== 'object' || !own(SPOKEN, activity) || !loader || typeof loader !== 'object' || !loader.CHECK_LABELS || !loader.CHECK_ADAPTERS || !loader.CHECK_ADAPTERS[activity]) return null;
    var baseL = loader.CHECK_LABELS;
    var adapterLabels = loader.CHECK_ADAPTERS[activity] && typeof loader.CHECK_ADAPTERS[activity].labels === 'object' ? loader.CHECK_ADAPTERS[activity].labels : {};
    var L = Object.assign({}, safeLabelCopy(baseL), safeLabelCopy(adapterLabels), safeLabelCopy(labels));
    var howLine = text(L[activity + '_directions']);
    var timeLine = readyTimeLine(L, lesson.timeLimitS);
    var tryLine = text(L.check_ready_one_try);
    var isAudioUri = function (uri) { return /^data:audio\/(?:mpeg|wav);base64,[A-Za-z0-9+/]+=*$/.test(uri); };
    var clipFor = function (line) { return line && own(bank.clips, line) ? text(bank.clips[line]) : ''; };
    var lines = [howLine, timeLine, tryLine];
    var clips = lines.map(clipFor);
    if (clips.some(function (uri) { return !isAudioUri(uri); })) {
      var n = Math.round(Number(lesson.timeLimitS));
      var customTime = n > 0 && n !== 60 && n !== 120;
      var timeLabelsDefault = TIME_LABELS.every(function (k) { return text(L[k]) === text(baseL[k]); });
      if (customTime && timeLabelsDefault && !own(bank.clips, timeLine) && isAudioUri(clips[0]) && isAudioUri(clips[2])) {
        lines = [howLine, tryLine];
        clips = [clips[0], clips[2]];
      } else {
        return null;
      }
    }
    return { lines: lines, clips: clips, voice: text(bank.voice).slice(0, 120) || 'a machine voice' };
  }
  function safeParseManifest(raw) {
    return JSON.parse(raw, function (key, value) {
      return (key === '__proto__' || key === 'constructor' || key === 'prototype') ? undefined : value;
    });
  }
  // The manifest (the data block of the file) with more keys. Only the data block changes: the script and its hash do not.
  function withManifest(html, more) {
    var open = '<script type="application/json" id="packet-manifest">';
    var at = html.indexOf(open);
    if (at < 0) return html;
    var from = at + open.length, to = html.indexOf('</script>', from), manifest;
    if (to < 0) return html;
    try { manifest = safeParseManifest(html.slice(from, to)); } catch (_) { return html; }
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return html;
    Object.keys(more).forEach(function (key) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') return;
      manifest[key] = more[key];
    });
    var json = JSON.stringify(manifest).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return html.slice(0, from) + json + html.slice(to);
  }

  // The file. loader = AlloWordSoundsTakeHome (word_sounds_take_home_loader.js).
  //   buildCheckPacket({ lesson, title, teacherCode, loader, learner, directions }) -> { html, manifest, sha256 }
  // directions (2026-11-17): the recordings of packets_check_directions.js. Given, a check for the youngest students
  // carries the recording of each line of its Get ready screen, and that screen has a "Hear the directions" button.
  // Left out, the file has no sound, as before. The items, the answers and the file's version are the same either way.
  // teacherCode (4 or more characters) locks the "For the teacher" screen; it is kept in the file
  // only as a salted hash. It is a lock on a screen, not encryption.
  function buildCheckPacket(input) {
    var o = input || {};
    var loader = o.loader;
    if (!loader || typeof loader.buildHtml !== 'function' || !loader.CHECK_ADAPTERS || typeof loader.sha256 !== 'function') throw new Error('buildCheckPacket needs loader (AlloWordSoundsTakeHome, with check mode)');
    if (!o.lesson || o.lesson.mode !== 'probe' || !Array.isArray(o.lesson.blocks)) throw new Error('buildCheckPacket needs a lesson from lessonFromMathForm or lessonFromMathProblems');
    var lesson;
    try { lesson = safeParseManifest(JSON.stringify(o.lesson)); }
    catch (_) { throw new Error('buildCheckPacket needs a plain JSON-serializable lesson'); }
    var title = text(o.title).replace(/\s+/g, ' ').trim().slice(0, 120);
    if (title) lesson.title = title;
    stamp(lesson);
    var code = text(o.teacherCode).trim();
    if (code && code.length < 4) throw new Error('The teacher code needs 4 or more characters.');
    if (code.length > 64) throw new Error('The teacher code can have 64 characters at most.');
    var spoken = o.directions ? directionsFor(lesson, loader, o.directions, o.labels) : null;
    var labels = o.labels && typeof o.labels === 'object' ? safeLabelCopy(o.labels) : null, options = { teacherCode: code || null };
    var rawLangs = o.homeLanguages != null ? o.homeLanguages : lesson.homeLanguages;
    var hasLangs = Array.isArray(rawLangs) ? rawLangs.length > 0 : !!(typeof rawLangs === 'string' && rawLangs.trim());
    var sb = o.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    if (o.stationMode === true || lesson.stationMode === true) {
      options.stationMode = true;
      if (sb) options.stationBilingual = sb;
    }
    if (hasLangs) {
      options.homeLanguages = rawLangs;
      if (sb) options.stationBilingual = sb;
    }
    if (spoken) {
      lesson.audio = lesson.audio && typeof lesson.audio === 'object' && !Array.isArray(lesson.audio) ? lesson.audio : {};
      lesson.directions = spoken.clips.map(function (uri, i) { var id = 'directions-' + (i + 1); lesson.audio[id] = uri; return id; });
      labels = Object.assign({ about_never: 'It never uses the microphone or the camera. It has no cookies and runs no AI. The voice that reads the directions is a set of recordings made ahead of time with a computer voice; this file makes no speech itself.' }, labels || {});
      options.attributions = ['Recordings of the directions: made ahead of time with ' + spoken.voice + '. No person has listened to each one.'];
    }
    options.labels = labels;
    var html = loader.buildHtml(lesson, options);
    if (spoken) html = withManifest(html, { speech: { engine: 'none', note: 'The file plays recordings of its directions, only when Hear the directions is pressed. It does not use the voice of the device and makes no speech.',
      recordings: { directions: spoken.clips.length, made: 'ahead of time, with ' + spoken.voice, humanReviewed: false } } });
    // learner (2026-11-13): a student's code name, put in last, exactly as withCodeName adds it to a finished file.
    if (o.learner) html = withCodeName(html, o.learner);
    var block = /<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(html);
    return { html: html, manifest: block ? safeParseManifest(block[1]) : null, sha256: loader.sha256(html).hex, spoken: spoken ? spoken.lines : null };
  }

  // A student's code name, as a file may carry it: the rule of word_sounds_packet_builder.js codeName (letters of any
  // language, digits, spaces, . _ and -, at most 40), so "Look inside a file" never reads one as code. 2026-11-13.
  function codeName(value) {
    var t = typeof value === 'string' ? value : '';
    try { return t.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ._-]+/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40).trim(); } catch (_) { return t.replace(/[^A-Za-z0-9 ._-]+/g, '').trim().slice(0, 40); }
  }
  // The file with the code name in its manifest (key "learner"), which the file fills in when it opens. Only the data
  // block changes; the script and its hash do not, so one file per student is this applied to the file made with none.
  function withCodeName(html, name) {
    var clean = codeName(name), open = '<script type="application/json" id="packet-manifest">';
    var at = typeof html === 'string' ? html.indexOf(open) : -1;
    if (at < 0) return html;
    var from = at + open.length, to = html.indexOf('</script>', from), manifest;
    if (to < 0) return html;
    try { manifest = safeParseManifest(html.slice(from, to)); } catch (_) { return html; }
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return html;
    if (clean) manifest.learner = clean;
    else if (own(manifest, 'learner')) delete manifest.learner;
    else return html;
    var json = JSON.stringify(manifest).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return html.slice(0, from) + json + html.slice(to);
  }

  // ---------------------------------------------------------------------------
  // Fixed-Form Literacy CBM Examiner Sheets (Paper — NWF, LNF, RAN, ORF)
  // Reuses Main App psychometric_literacy_probes.js (NWF, LNF, RAN) and
  // psychometric_probes.js (ORF_SCREENING_PASSAGES) without duplicating banks.
  // ---------------------------------------------------------------------------
  var LITERACY_CBM_KINDS = Object.freeze({
    NWF: Object.freeze({
      kind: 'NWF',
      name: 'Nonsense Word Fluency (NWF)',
      shortName: 'NWF',
      measure: 'cbm_nwf_cls',
      activity: 'cbm_nwf',
      scoreUnit: 'cls_per_min',
      unitLabel: 'CLS/min',
      timeLimitS: 60,
      perRow: 5,
      studentDirections: 'Read each made-up word out loud. Read across each row from left to right. If you know the whole word, say it. If not, say each letter sound you know.',
      examinerDirections: 'Start a 60-second timer when the student begins the first word. Slash each incorrect letter sound or word. Underline whole words read smoothly. If the student hesitates for 3 seconds, supply the item and record an error.',
    }),
    LNF: Object.freeze({
      kind: 'LNF',
      name: 'Letter Naming Fluency (LNF)',
      shortName: 'LNF',
      measure: 'cbm_lnf_lpm',
      activity: 'cbm_lnf',
      scoreUnit: 'lpm',
      unitLabel: 'LPM',
      timeLimitS: 60,
      perRow: 10,
      studentDirections: 'Name each letter out loud as clearly and quickly as you can. Go across each row from left to right.',
      examinerDirections: 'Start a 60-second timer when the student names the first letter. Slash any letter missed or misnamed. If the student hesitates for 3 seconds, supply the letter name and record an error.',
    }),
    RAN: Object.freeze({
      kind: 'RAN',
      name: 'Rapid Automatized Naming (RAN)',
      shortName: 'RAN',
      measure: 'cbm_ran_sec',
      activity: 'cbm_ran',
      scoreUnit: 'seconds',
      unitLabel: 'seconds',
      timeLimitS: null,
      perRow: 5,
      studentDirections: 'Practice the top row first. When ready, name every item in the grid out loud from left to right as smoothly and quickly as you can without skipping.',
      examinerDirections: 'Complete the 5-item practice strip first (not timed). Start the stopwatch on the first grid item and stop on item 50. Record total completion seconds and any errors (note 60-second reference cue if student exceeds 1 minute).',
    }),
    ORF: Object.freeze({
      kind: 'ORF',
      name: 'Oral Reading Fluency (ORF)',
      shortName: 'ORF',
      measure: 'cbm_orf_wcpm',
      activity: 'cbm_orf',
      scoreUnit: 'wcpm',
      unitLabel: 'WCPM',
      timeLimitS: 60,
      perRow: 11,
      studentDirections: 'Read this passage out loud in your best reading voice. If you come to a word you do not know, try your best and keep going.',
      examinerDirections: 'Start a 60-second timer when the student reads the first word. Follow along line by line, note miscues using the running-record key below, and bracket the last word read at 60 seconds. Hesitation of 3 seconds: tell the word and record an error.',
    }),
  });

  function escHtml(value) {
    return text(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveLiteracyBanks(explicit) {
    var src = explicit && typeof explicit === 'object' ? explicit : {};
    var g = root && typeof root === 'object' ? root : {};
    var bundled = g.AlloPsychometricLiteracyProbes && typeof g.AlloPsychometricLiteracyProbes === 'object' ? g.AlloPsychometricLiteracyProbes : {};
    return {
      NWF: src.NWF_PROBE_BANKS || src.NWF || bundled.NWF_PROBE_BANKS || g.NWF_PROBE_BANKS || null,
      LNF: src.LNF_PROBE_BANKS || src.LNF || bundled.LNF_PROBE_BANKS || g.LNF_PROBE_BANKS || null,
      RAN: src.RAN_PROBE_BANKS || src.RAN || bundled.RAN_PROBE_BANKS || g.RAN_PROBE_BANKS || null,
      ORF: src.ORF_SCREENING_PASSAGES || src.ORF || bundled.ORF_SCREENING_PASSAGES || g.ORF_SCREENING_PASSAGES || null,
    };
  }

  function sortLiteracyGrades(grades) {
    var order = ['K', '1', '2', '3', '3-5', '4', '5', '6-8'];
    return grades.slice().sort(function (a, b) {
      var ia = order.indexOf(a), ib = order.indexOf(b);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return a < b ? -1 : a > b ? 1 : 0;
    });
  }

  function normalizeOrfPassage(entry, grade, form) {
    var item = Array.isArray(entry) ? entry[0] : entry;
    if (!item || typeof item !== 'object' || typeof item.text !== 'string') return null;
    var words = item.text.trim().split(/\s+/).filter(Boolean);
    return {
      title: text(item.title) || ('Oral Reading Passage ' + form),
      grade: text(item.grade || grade),
      season: text(item.season),
      level: text(item.level),
      text: item.text.trim(),
      words: words,
      wordCount: words.length,
      questions: Array.isArray(item.questions) ? item.questions : [],
      timeLimit: 60,
      scoringUnit: 'WCPM',
    };
  }

  function listLiteracyCbmForms(banksInput) {
    var banks = resolveLiteracyBanks(banksInput);
    var catalog = {};
    ['NWF', 'LNF', 'RAN', 'ORF'].forEach(function (k) {
      var meta = LITERACY_CBM_KINDS[k];
      var b = banks[k];
      var grades = b && typeof b === 'object' ? sortLiteracyGrades(Object.keys(b)) : [];
      var entries = [];
      grades.forEach(function (g) {
        var gObj = b[g];
        if (!gObj || typeof gObj !== 'object') return;
        Object.keys(gObj).sort().forEach(function (f) {
          var raw = gObj[f];
          if (!raw) return;
          var info = {
            kind: k,
            grade: g,
            form: f,
            formId: g + '-' + f,
            timeLimitS: meta.timeLimitS,
            unit: meta.scoreUnit,
            unitLabel: meta.unitLabel,
          };
          if (k === 'NWF' && Array.isArray(raw.words)) {
            info.itemCount = raw.words.length;
            info.totalCount = raw.words.reduce(function (sum, w) { return sum + String(w || '').length; }, 0);
            info.title = meta.name + ' · Form ' + f;
          } else if (k === 'LNF' && Array.isArray(raw.letters)) {
            info.itemCount = raw.letters.length;
            info.totalCount = raw.letters.length;
            info.title = meta.name + ' · Form ' + f;
          } else if (k === 'RAN' && Array.isArray(raw.items)) {
            info.itemCount = raw.items.length;
            info.totalCount = raw.items.length;
            info.ranType = text(raw.type) || 'items';
            info.title = meta.name + ' (' + info.ranType + ') · Form ' + f;
          } else if (k === 'ORF') {
            var p = normalizeOrfPassage(raw, g, f);
            if (!p) return;
            info.itemCount = p.wordCount;
            info.totalCount = p.wordCount;
            info.title = p.title;
            info.season = p.season;
          } else {
            return;
          }
          entries.push(info);
        });
      });
      catalog[k] = {
        kind: k,
        name: meta.name,
        shortName: meta.shortName,
        unit: meta.scoreUnit,
        unitLabel: meta.unitLabel,
        timeLimitS: meta.timeLimitS,
        available: entries.length > 0,
        grades: grades,
        forms: entries,
      };
    });
    return catalog;
  }

  function resolveLiteracyCbmForm(kindInput, formIdInput, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var k = text(kindInput).trim().toUpperCase();
    if (!own(LITERACY_CBM_KINDS, k)) throw new Error('Unknown literacy CBM kind "' + k + '". Use NWF, LNF, RAN, or ORF.');
    var meta = LITERACY_CBM_KINDS[k];
    var banks = resolveLiteracyBanks(o.banks);
    var bank = banks[k];
    if (!bank || typeof bank !== 'object') throw new Error('Literacy bank for ' + k + ' is not loaded.');
    var rawId = text(formIdInput).trim();
    var grade = text(o.grade).trim();
    var form = text(o.form).trim().toUpperCase();
    if (!grade || !form) {
      var m = /^(.+)-([A-Za-z])$/.exec(rawId);
      if (m) {
        if (!grade) grade = m[1].trim();
        if (!form) form = m[2].toUpperCase();
      } else if (/^[A-Za-z]$/.test(rawId)) {
        if (!form) form = rawId.toUpperCase();
      }
    }
    var grades = sortLiteracyGrades(Object.keys(bank));
    if (!grade) grade = grades[0] || '';
    if (!own(bank, grade)) {
      var upperG = grade.toUpperCase();
      if (own(bank, upperG)) grade = upperG;
    }
    if (!own(bank, grade)) throw new Error('No ' + k + ' form for grade "' + grade + '".');
    var gObj = bank[grade];
    if (!form) form = Object.keys(gObj).sort()[0] || 'A';
    if (!own(gObj, form)) throw new Error('No ' + k + ' form "' + form + '" for grade ' + grade + '.');
    var raw = gObj[form];
    var data = k === 'ORF' ? normalizeOrfPassage(raw, grade, form) : raw;
    if (!data) throw new Error('Malformed ' + k + ' form data for ' + grade + '-' + form + '.');
    return { kind: k, meta: meta, grade: grade, form: form, formId: grade + '-' + form, data: data };
  }

  function buildLiteracyCbmLines(resolved) {
    var k = resolved.kind;
    var data = resolved.data;
    var lines = [];
    var cumulative = 0;
    if (k === 'NWF') {
      var words = Array.isArray(data.words) ? data.words : [];
      for (var i = 0; i < words.length; i += 5) {
        var row = words.slice(i, i + 5);
        var rowCls = row.reduce(function (sum, w) { return sum + String(w || '').length; }, 0);
        cumulative += rowCls;
        lines.push({ lineNum: lines.length + 1, items: row, rowCount: rowCls, cumulative: cumulative, wordCumulative: Math.min(words.length, i + row.length) });
      }
    } else if (k === 'LNF') {
      var letters = Array.isArray(data.letters) ? data.letters : [];
      for (var j = 0; j < letters.length; j += 10) {
        var lRow = letters.slice(j, j + 10);
        cumulative += lRow.length;
        lines.push({ lineNum: lines.length + 1, items: lRow, rowCount: lRow.length, cumulative: cumulative });
      }
    } else if (k === 'RAN') {
      var items = Array.isArray(data.items) ? data.items : [];
      for (var r = 0; r < items.length; r += 5) {
        var rRow = items.slice(r, r + 5).map(function (v) { return String(v); });
        cumulative += rRow.length;
        lines.push({ lineNum: lines.length + 1, items: rRow, rowCount: rRow.length, cumulative: cumulative });
      }
    } else if (k === 'ORF') {
      var pWords = Array.isArray(data.words) ? data.words : [];
      var perLine = 11;
      for (var wIdx = 0; wIdx < pWords.length; wIdx += perLine) {
        var wRow = pWords.slice(wIdx, wIdx + perLine);
        cumulative += wRow.length;
        lines.push({ lineNum: lines.length + 1, items: wRow, rowCount: wRow.length, cumulative: cumulative });
      }
    }
    return { lines: lines, totalCount: cumulative };
  }

  // Hasbrouck & Tindal (2017) 50th percentile WCPM instructional reference for ORF Grades 1-5.
  // Explicitly labeled as an instructional reference, never a screening cutoff.
  var ORF_INSTRUCTIONAL_REF_50 = Object.freeze({
    '1': Object.freeze({ fall: 29, winter: 29, spring: 60 }),
    '2': Object.freeze({ fall: 50, winter: 84, spring: 100 }),
    '3': Object.freeze({ fall: 83, winter: 97, spring: 112 }),
    '4': Object.freeze({ fall: 94, winter: 120, spring: 133 }),
    '5': Object.freeze({ fall: 121, winter: 133, spring: 146 }),
  });

  function orfInstructionalReference(gradeInput, seasonInput) {
    var g = text(gradeInput).trim();
    if (!own(ORF_INSTRUCTIONAL_REF_50, g)) return null;
    var row = ORF_INSTRUCTIONAL_REF_50[g];
    var sRaw = text(seasonInput).trim().toLowerCase();
    var seasonKey = sRaw === 'spring' ? 'spring' : (sRaw === 'winter' ? 'winter' : 'fall');
    var seasonLabel = seasonKey === 'spring' ? 'Spring' : (seasonKey === 'winter' ? 'Winter' : (g === '1' ? 'Winter' : 'Fall'));
    var wcpm = row[seasonKey];
    if (!wcpm) return null;
    return {
      source: 'Hasbrouck & Tindal (2017) 50th pct',
      grade: g,
      season: seasonLabel,
      wcpm: wcpm,
      label: 'Instructional reference \u2014 not a screening cutoff',
      displayText: 'Instructional reference (Hasbrouck & Tindal 50th pct): ~' + wcpm + ' WCPM \u2014 not a screening cutoff',
    };
  }

  function getLiteracyCbmFormData(input) {
    var o = input && typeof input === 'object' ? input : {};
    var resolved = resolveLiteracyCbmForm(o.kind, o.formId || o.form, o);
    var k = resolved.kind;
    var meta = resolved.meta;
    var builtLines = buildLiteracyCbmLines(resolved);
    var rawLines = builtLines.lines;
    var items = [];
    var lines = [];
    var idx = 0;
    var ranType = k === 'RAN' ? (text(resolved.data.type) || 'items') : '';
    var practiceItems = [];
    if (k === 'RAN') {
      (resolved.data.items || []).forEach(function (v) {
        var s = String(v);
        if (practiceItems.indexOf(s) < 0 && practiceItems.length < 5) practiceItems.push(s);
      });
    }
    var runningCls = 0;
    rawLines.forEach(function (ln) {
      var startIndex = idx;
      var lineItems = ln.items.map(function (rawVal, posInLine) {
        var label = String(rawVal);
        var isLineEnd = posInLine === ln.items.length - 1;
        var entry;
        if (k === 'NWF') {
          var clsCount = Math.max(1, label.length);
          runningCls += clsCount;
          entry = {
            index: idx,
            label: label,
            word: label,
            cls: clsCount,
            lineNum: ln.lineNum,
            lineBreakAfter: isLineEnd,
            cumulativeCls: runningCls,
            cumulativeWords: idx + 1,
          };
        } else if (k === 'LNF') {
          entry = {
            index: idx,
            label: label,
            letter: label,
            lineNum: ln.lineNum,
            lineBreakAfter: isLineEnd,
            cumulative: idx + 1,
          };
        } else if (k === 'RAN') {
          entry = {
            index: idx,
            label: label,
            value: label,
            category: ranType,
            lineNum: ln.lineNum,
            lineBreakAfter: isLineEnd,
            cumulative: idx + 1,
          };
        } else {
          entry = {
            index: idx,
            label: label,
            word: label,
            lineNum: ln.lineNum,
            lineBreakAfter: isLineEnd,
            cumulativeWords: idx + 1,
          };
        }
        items.push(entry);
        idx++;
        return entry;
      });
      lines.push({
        lineNum: ln.lineNum,
        items: ln.items.slice(),
        entries: lineItems,
        startIndex: startIndex,
        endIndex: idx - 1,
        rowCount: ln.rowCount,
        cumulative: ln.cumulative,
        wordCumulative: ln.wordCumulative,
      });
    });

    var passageGrade = k === 'ORF' ? text(resolved.data.grade || resolved.grade) : resolved.grade;
    var season = k === 'ORF' ? text(resolved.data.season) : '';
    var title = k === 'ORF' ? resolved.data.title : (meta.name + ' \u00b7 Form ' + resolved.form);
    var ref = k === 'ORF' ? orfInstructionalReference(passageGrade, season) : null;

    return {
      kind: k,
      name: meta.name,
      shortName: meta.shortName,
      grade: resolved.grade,
      passageGrade: passageGrade,
      form: resolved.form,
      formId: resolved.formId,
      title: title,
      season: season,
      timeLimitS: meta.timeLimitS,
      unit: meta.scoreUnit,
      unitLabel: meta.unitLabel,
      perRow: meta.perRow,
      studentDirections: meta.studentDirections,
      examinerDirections: meta.examinerDirections,
      ranType: ranType,
      practiceItems: practiceItems,
      questions: k === 'ORF' && Array.isArray(resolved.data.questions) ? resolved.data.questions.slice() : [],
      items: items,
      lines: lines,
      itemCount: items.length,
      totalCount: builtLines.totalCount,
      instructionalReference: ref,
    };
  }

  function scoreLiteracyCbmTapState(input) {
    var o = input && typeof input === 'object' ? input : {};
    var k = text(o.kind || 'ORF').trim().toUpperCase();
    if (!own(LITERACY_CBM_KINDS, k)) throw new Error('Unknown literacy CBM kind "' + k + '". Use NWF, LNF, RAN, or ORF.');
    var meta = LITERACY_CBM_KINDS[k];
    var list = Array.isArray(o.items) ? o.items : [];
    var missedMap = o.missedMap && typeof o.missedMap === 'object' ? o.missedMap : {};
    var miscues = { sub: 0, om: 0, ins: 0, sc: 0, told: 0 };

    function readTag(i) {
      var v = own(missedMap, i) ? missedMap[i] : (own(missedMap, String(i)) ? missedMap[String(i)] : null);
      if (!v) return null;
      if (v === true) return { type: 'missed', clsMissed: null, wwr: false };
      if (typeof v === 'string') {
        var low = v.trim().toLowerCase();
        if (low === 'wwr') return { type: 'wwr', clsMissed: 0, wwr: true };
        return low ? { type: low, clsMissed: null, wwr: false } : null;
      }
      if (typeof v === 'object') {
        var t = text(v.type || 'missed').trim().toLowerCase();
        var cm = typeof v.clsMissed === 'number' && isFinite(v.clsMissed) ? Math.max(0, Math.round(v.clsMissed)) : null;
        var wwrFlag = v.wwr === true || t === 'wwr';
        return (t || wwrFlag) ? { type: t || 'missed', clsMissed: cm, wwr: wwrFlag } : null;
      }
      return null;
    }

    var maxTaggedIdx = -1;
    for (var mIdx = 0; mIdx < list.length; mIdx++) {
      if (readTag(mIdx)) maxTaggedIdx = mIdx;
    }

    var reachedCount = 0;
    if (typeof o.lastAttemptedIndex === 'number' && isFinite(o.lastAttemptedIndex)) {
      reachedCount = o.lastAttemptedIndex < 0 ? 0 : Math.min(list.length, Math.floor(o.lastAttemptedIndex) + 1);
    } else if (k === 'RAN') {
      reachedCount = list.length;
    } else if (maxTaggedIdx >= 0) {
      reachedCount = maxTaggedIdx + 1;
    }

    var hasCls = k === 'NWF' && list.some(function (it) { return it && typeof it === 'object' && typeof it.cls === 'number' && it.cls > 0; });
    var attempted = 0;
    var errors = 0;
    var wwr = 0;
    var missedItems = [];
    var totalPossible = 0;

    for (var j = 0; j < list.length; j++) {
      var allIt = list[j];
      totalPossible += hasCls ? Math.max(1, Math.round((allIt && allIt.cls) || 1)) : 1;
    }

    for (var i = 0; i < reachedCount; i++) {
      var it = list[i];
      var weight = hasCls ? Math.max(1, Math.round((it && it.cls) || 1)) : 1;
      attempted += weight;
      var tag = readTag(i);
      if (!tag) continue;
      if (tag.type === 'sc') {
        miscues.sc++;
        continue;
      }
      var errUnits = tag.type === 'wwr'
        ? 0
        : (hasCls ? (tag.clsMissed != null ? Math.min(weight, tag.clsMissed) : weight) : (tag.clsMissed === 0 ? 0 : 1));
      if (tag.wwr && errUnits === 0) {
        wwr++;
        continue;
      }
      if (errUnits <= 0) continue;
      if (tag.type === 'sub') miscues.sub++;
      else if (tag.type === 'om') miscues.om++;
      else if (tag.type === 'ins') miscues.ins++;
      else if (tag.type === 'told') miscues.told++;
      errors += errUnits;
      var itemLabel = typeof it === 'string' ? it : text((it && (it.word || it.letter || it.label)) || ('Item ' + (i + 1)));
      var missRec = { index: i, item: itemLabel, type: tag.type || 'missed' };
      if (hasCls) {
        missRec.clsMissed = errUnits;
        missRec.clsPossible = weight;
      }
      missedItems.push(missRec);
    }

    var correct = Math.max(0, attempted - errors);
    var accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    var elapsedRaw = o.elapsedSec != null && o.elapsedSec !== '' ? Number(o.elapsedSec) : NaN;
    var hasElapsed = isFinite(elapsedRaw) && elapsedRaw >= 0;
    var elapsed = hasElapsed
      ? (k === 'RAN' ? (elapsedRaw > 0 ? Math.max(0.1, Math.round(elapsedRaw * 10) / 10) : 0) : Math.round(elapsedRaw))
      : (meta.timeLimitS || 0);

    var rate = 0;
    var prorated = false;
    var noScoreReason = '';
    if (k === 'RAN') {
      rate = elapsed;
    } else if (attempted === 0) {
      rate = 0;
    } else {
      var finishedAllEarly = totalPossible > 0 && attempted >= totalPossible && hasElapsed && elapsedRaw < meta.timeLimitS;
      if (finishedAllEarly && elapsedRaw < 20) {
        rate = null;
        noScoreReason = 'too_fast';
      } else if (finishedAllEarly) {
        rate = Math.round((correct * meta.timeLimitS) / Math.max(1, elapsed));
        prorated = true;
      } else {
        rate = correct;
      }
    }

    return {
      kind: k,
      attempted: attempted,
      errors: errors,
      correct: correct,
      rate: rate,
      unit: meta.scoreUnit,
      unitLabel: meta.unitLabel,
      accuracyPct: accuracyPct,
      elapsedSec: elapsed,
      prorated: prorated,
      noScoreReason: noScoreReason,
      wordsAttempted: reachedCount,
      wwr: wwr,
      missedItems: missedItems,
      miscues: miscues,
    };
  }

  function buildLiteracyCbmExaminerHtml(kind, formId, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var resolved = resolveLiteracyCbmForm(kind, formId, o);
    var k = resolved.kind;
    var meta = resolved.meta;
    var builtLines = buildLiteracyCbmLines(resolved);
    var lines = builtLines.lines;
    var totalCount = builtLines.totalCount;
    var pageSize = text(o.pageSize).toLowerCase() === 'a4' ? 'a4' : 'letter';
    var learnerLabel = codeName(o.learner || '');
    var examinerLabel = text(o.examiner).replace(/\s+/g, ' ').trim().slice(0, 60);
    var dateLabel = text(o.date).replace(/\s+/g, ' ').trim().slice(0, 30);

    var studentTitle = k === 'ORF'
      ? resolved.data.title
      : (meta.name + ' — Form ' + resolved.form);
    var examinerTitle = 'Examiner Scoring Sheet: ' + meta.name + ' (Grade ' + resolved.grade + ' · Form ' + resolved.form + ')';
    var ranType = k === 'RAN' ? (text(resolved.data.type) || 'items') : '';

    var studentBody = '';
    if (k === 'ORF') {
      studentBody = '<div class="orf-passage"><p>' + escHtml(resolved.data.text) + '</p></div>';
    } else {
      var practiceStrip = '';
      if (k === 'RAN') {
        var uniq = [];
        (resolved.data.items || []).forEach(function (v) {
          var s = String(v);
          if (uniq.indexOf(s) < 0 && uniq.length < 5) uniq.push(s);
        });
        practiceStrip = '<div class="ran-practice"><div class="ran-practice-lbl">Practice Row (not timed)</div><div class="stim-row cols-5">'
          + uniq.map(function (it) { return '<span class="stim-cell stim-ran">' + escHtml(it) + '</span>'; }).join('')
          + '</div></div>';
      }
      var colClass = k === 'LNF' ? 'cols-10' : 'cols-5';
      var cellClass = k === 'LNF' ? 'stim-cell stim-lnf' : (k === 'NWF' ? 'stim-cell stim-nwf' : 'stim-cell stim-ran');
      studentBody = practiceStrip + '<div class="stim-grid" aria-label="Student stimulus">'
        + lines.map(function (ln) {
          return '<div class="stim-row ' + colClass + '">'
            + ln.items.map(function (it) { return '<span class="' + cellClass + '">' + escHtml(it) + '</span>'; }).join('')
            + '</div>';
        }).join('')
        + '</div>';
    }

    var cumLabel = k === 'NWF' ? 'Cum. CLS' : (k === 'LNF' ? 'Cum. LPM' : (k === 'ORF' ? 'Cum. Words' : 'Cum. Items'));
    var examinerRows = lines.map(function (ln) {
      var itemHtml = k === 'ORF'
        ? '<span class="ex-orf-line">' + ln.items.map(function (w) { return '<span class="ex-word">' + escHtml(w) + '</span>'; }).join(' ') + '</span>'
        : '<div class="ex-cells ' + (k === 'LNF' ? 'cols-10' : 'cols-5') + '">'
          + ln.items.map(function (w) { return '<span class="ex-cell">' + escHtml(w) + '</span>'; }).join('')
          + '</div>';
      return '<tr><td class="ex-ln">L' + ln.lineNum + '</td><td class="ex-stim">' + itemHtml + '</td><td class="ex-cum">' + ln.cumulative + '</td></tr>';
    }).join('');

    var compHtml = '';
    if (k === 'ORF' && Array.isArray(resolved.data.questions) && resolved.data.questions.length) {
      compHtml = '<div class="ex-comp"><h3>Quick Comprehension Check (optional, untimed)</h3><ol>'
        + resolved.data.questions.map(function (q) {
          return '<li><span class="ex-q">' + escHtml(q.question) + '</span> <span class="ex-a">Key: ' + escHtml(q.answer) + '</span></li>';
        }).join('')
        + '</ol></div>';
    }

    var timerCue = meta.timeLimitS
      ? ('60-second timer cue · 3-second hesitation rule · Early-finish proration (&ge;20s): round(correct &times; 60 &divide; seconds)')
      : ('Untimed stopwatch · Record total seconds for 50 items (60-second reference cue) · 3-second hesitation rule');

    var scoreFormula = k === 'NWF'
      ? 'CLS/min = Correct Letter Sounds in 60s (max ' + totalCount + ' CLS across 50 words). Also note WWR (Whole Words Read).'
      : (k === 'LNF'
        ? 'LPM = Total Letters Attempted &minus; Errors in 60s (max ' + totalCount + ' letters).'
        : (k === 'ORF'
          ? 'WCPM = Total Words Read &minus; Errors in 60s (max ' + totalCount + ' words). Accuracy % = round(WCPM / Total Read &times; 100).'
          : 'RAN Score = Total Completion Seconds for all 50 ' + escHtml(ranType) + ' items (lower seconds = faster automaticity). Record errors separately.'));

    var css = [
      '@page{size:' + (pageSize === 'a4' ? 'A4' : 'letter') + ' portrait;margin:12mm 14mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:16px;font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff;line-height:1.4;font-size:11pt}',
      '.cbm-page{max-width:185mm;margin:0 auto 24px;padding:0}',
      '.cbm-examiner{break-before:page;page-break-before:always;border-top:2px dashed #000;padding-top:14px}',
      '@media print{body{padding:0}.cbm-page{margin:0}.cbm-examiner{border-top:0;padding-top:0}}',
      '.cbm-hdr{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #000;padding-bottom:6px;margin-bottom:10px}',
      '.cbm-hdr h1,.cbm-hdr h2{margin:0;font-size:15pt}',
      '.cbm-badge{font-size:10pt;font-weight:700;border:1.5px solid #000;padding:2px 8px}',
      '.cbm-fields{display:flex;flex-wrap:wrap;gap:14px;margin:0 0 10px;font-size:10.5pt}',
      '.cbm-field{flex:1 1 42%;border-bottom:1px solid #000;padding-bottom:2px}',
      '.cbm-dir{margin:0 0 14px;padding:7px 10px;border:1px solid #000;font-size:10.5pt}',
      '.ran-practice{margin:0 0 14px;padding:8px;border:1.5px dashed #000}',
      '.ran-practice-lbl{font-size:9.5pt;font-weight:700;margin-bottom:6px;text-transform:uppercase}',
      '.stim-grid{display:grid;gap:10px}',
      '.stim-row{display:grid;gap:8px;align-items:center}',
      '.cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}',
      '.cols-10{grid-template-columns:repeat(10,minmax(0,1fr))}',
      '.stim-cell{text-align:center;font-weight:700;padding:8px 4px;border:1px solid #000}',
      '.stim-nwf{font-size:18pt;letter-spacing:.03em}',
      '.stim-lnf{font-size:19pt;padding:7px 2px}',
      '.stim-ran{font-size:16pt;padding:10px 4px}',
      '.orf-passage{font-size:14pt;line-height:2.15;margin-top:10px}',
      '.orf-passage p{margin:0}',
      '.ex-keep{margin:0 0 6px;font-weight:700;font-size:10pt;text-transform:uppercase}',
      '.ex-cue{margin:0 0 8px;padding:6px 9px;border:1.5px solid #000;font-size:9.5pt;font-weight:700}',
      '.ex-table{width:100%;border-collapse:collapse;margin:8px 0 10px;font-size:10.5pt}',
      '.ex-table th,.ex-table td{border:1px solid #000;padding:4px 6px;vertical-align:middle}',
      '.ex-table th{text-align:left;font-size:9pt;text-transform:uppercase}',
      '.ex-ln{width:34px;font-weight:700;text-align:center;font-size:9pt}',
      '.ex-cum{width:64px;font-weight:700;text-align:right;font-variant-numeric:tabular-nums}',
      '.ex-cells{display:grid;gap:4px}',
      '.ex-cell{display:inline-block;text-align:center;font-weight:700;padding:2px 2px}',
      '.ex-orf-line{display:block;line-height:1.95;font-size:11pt}',
      '.ex-word{display:inline-block;margin-right:4px}',
      '.ex-legend{display:flex;flex-wrap:wrap;gap:12px;margin:8px 0;padding:6px 8px;border:1px solid #000;font-size:9pt;font-weight:700}',
      '.ex-tally{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:8px 0}',
      '.ex-box{border:1.5px solid #000;padding:5px 6px;min-height:42px;font-size:8.5pt}',
      '.ex-box b{display:block;margin-bottom:4px;text-transform:uppercase}',
      '.ex-score{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0;padding:8px;border:1.5px solid #000;font-size:9.5pt}',
      '.ex-score-item{border-bottom:1px solid #000;padding-bottom:4px}',
      '.ex-formula{margin:4px 0 8px;font-size:9pt}',
      '.ex-comp{margin-top:8px;padding:7px 9px;border:1px solid #000;font-size:9.5pt}',
      '.ex-comp h3{margin:0 0 4px;font-size:10pt}',
      '.ex-comp ol{margin:0;padding-left:18px}',
      '.ex-comp li{margin:2px 0}',
      '.ex-a{font-weight:700;margin-left:6px}',
      'a:focus-visible,button:focus-visible,[tabindex]:focus-visible{outline:3px solid #000;outline-offset:2px}',
      '@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}',
      '@media(forced-colors:active){.cbm-badge,.cbm-dir,.ran-practice,.stim-cell,.ex-cue,.ex-table th,.ex-table td,.ex-legend,.ex-box,.ex-score,.ex-comp{border-color:CanvasText}}',
      '.af-credit{max-width:185mm;margin:10px auto 0;padding-top:4px;border-top:1px solid #000;text-align:center;font-size:8.5pt;color:#000}',
    ].join('\n');
    var includeAttribution = o.includeAttribution !== false;

    var html = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; script-src \'none\'; object-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escHtml(meta.name + ' Form ' + resolved.form) + '</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n'
      + '<section class="cbm-page cbm-student" data-cbm-page="student" data-cbm-kind="' + escHtml(k) + '" data-cbm-form="' + escHtml(resolved.form) + '" data-page-size="' + escHtml(pageSize) + '">\n'
      + '  <div class="cbm-hdr"><h1>' + escHtml(studentTitle) + '</h1><span class="cbm-badge">Student Copy · Form ' + escHtml(resolved.form) + '</span></div>\n'
      + '  <div class="cbm-fields"><div class="cbm-field">Name / Code: ' + escHtml(learnerLabel) + '</div><div class="cbm-field">Session date: ' + escHtml(dateLabel) + '</div></div>\n'
      + '  <p class="cbm-dir"><strong>Directions:</strong> ' + escHtml(meta.studentDirections) + '</p>\n'
      + '  ' + studentBody + '\n'
      + '</section>\n'
      + '<section class="cbm-page cbm-examiner" data-cbm-page="examiner" data-cbm-kind="' + escHtml(k) + '" data-cbm-grade="' + escHtml(resolved.grade) + '" data-cbm-form="' + escHtml(resolved.form) + '">\n'
      + '  <p class="ex-keep">For the examiner only — keep away from the student</p>\n'
      + '  <div class="cbm-hdr"><h2>' + escHtml(examinerTitle) + '</h2><span class="cbm-badge">' + escHtml(meta.unitLabel) + '</span></div>\n'
      + '  <div class="cbm-fields"><div class="cbm-field">Student Code: ' + escHtml(learnerLabel) + '</div><div class="cbm-field">Examiner: ' + escHtml(examinerLabel) + '</div><div class="cbm-field">Session date: ' + escHtml(dateLabel) + '</div></div>\n'
      + '  <p class="ex-cue">' + timerCue + '</p>\n'
      + '  <p class="cbm-dir"><strong>Administration:</strong> ' + escHtml(meta.examinerDirections) + '</p>\n'
      + '  <table class="ex-table" aria-label="Examiner scoring stimulus with cumulative counts"><thead><tr><th>Line</th><th>Stimulus (note miscues above or slash)</th><th>' + escHtml(cumLabel) + '</th></tr></thead><tbody>' + examinerRows + '</tbody></table>\n'
      + '  <div class="ex-legend" aria-label="Running-record miscue legend"><span>&#10003; = Correct</span><span>&#10007; = Substitution</span><span>&mdash; = Omission</span><span>^ = Insertion</span><span>SC = Self-Correction (no error)</span><span>T = Told (3s hesitation)</span></div>\n'
      + '  <div class="ex-tally" aria-label="Running-record miscue tally boxes">'
      + '<div class="ex-box"><b>Substitutions</b></div>'
      + '<div class="ex-box"><b>Omissions</b></div>'
      + '<div class="ex-box"><b>Insertions</b></div>'
      + '<div class="ex-box"><b>Self-Corrections</b></div>'
      + '<div class="ex-box"><b>Told (3s)</b></div>'
      + '</div>\n'
      + '  <div class="ex-score">'
      + '<div class="ex-score-item">Total Attempted: ________</div>'
      + '<div class="ex-score-item">Total Errors: ________</div>'
      + '<div class="ex-score-item">Elapsed Seconds: ________</div>'
      + '<div class="ex-score-item">Final Score (' + escHtml(meta.unitLabel) + '): ________</div>'
      + '<div class="ex-score-item">Accuracy %: ________</div>'
      + '<div class="ex-score-item">Notes: ________________</div>'
      + '</div>\n'
      + '  <p class="ex-formula">' + scoreFormula + '</p>\n'
      + (compHtml ? '  ' + compHtml + '\n' : '')
      + '</section>\n'
      + (includeAttribution ? '<footer class="af-credit" data-af-credit>Made free with AlloFlow &middot; make your own at alloflow.dev</footer>\n' : '')
      + '</body>\n</html>';

    var gradeSlug = (function(_v,_fb){var _s=String(_v||"").trim();if(!_s)return _fb;var _o="";try{_o=_s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}_-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,48);}catch(_){_o=_s.toLowerCase().replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);}if(_o&&!/^[_-]+$/.test(_o))return _o;var _h=2166136261;for(var _i=0;_i<_s.length;_i++){_h^=_s.charCodeAt(_i);_h=((_h*16777619)>>>0);}return (_fb||"id")+"-"+_h.toString(36);})(resolved.grade,'grade');
    var filename = 'cbm-' + k.toLowerCase() + '-g' + gradeSlug + '-' + resolved.form + '-examiner-sheet.html';
    return {
      html: html,
      filename: filename,
      kind: k,
      grade: resolved.grade,
      form: resolved.form,
      formId: resolved.formId,
      title: studentTitle,
      totalCount: totalCount,
      unit: meta.scoreUnit,
      unitLabel: meta.unitLabel,
      timeLimitS: meta.timeLimitS,
      lines: lines,
    };
  }

  // CSV cell helper matching packets_results_reader.js so exported JSON verifies with integrity === 'ok'.
  function cbmCsvCell(value) {
    var cell = value == null ? '' : String(value);
    if (typeof value === 'string' && /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(cell)) cell = "'" + cell;
    return '"' + cell.replace(/"/g, '""') + '"';
  }

  // Deterministic timestamp normalizer (never reads the system clock; caller passes date when available).
  function cbmLocalIso(dateStr) {
    var clean = text(dateStr).trim();
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?/.test(clean)) return clean.slice(0, 19);
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean + 'T12:00:00';
    return '';
  }

  function buildLiteracyCbmResultJson(input) {
    var o = input && typeof input === 'object' ? input : {};
    var resolved = resolveLiteracyCbmForm(o.kind, o.formId || o.form, o);
    var k = resolved.kind;
    var meta = resolved.meta;
    var builtLines = buildLiteracyCbmLines(resolved);
    var totalCount = builtLines.totalCount;

    var attempted = Math.max(0, Math.min(totalCount * 2, Math.round(Number(o.attempted) || 0)));
    var sub = Math.max(0, Math.round(Number(o.substitutions) || 0));
    var om = Math.max(0, Math.round(Number(o.omissions) || 0));
    var ins = Math.max(0, Math.round(Number(o.insertions) || 0));
    var sc = Math.max(0, Math.round(Number(o.selfCorrections) || 0));
    var told = Math.max(0, Math.round(Number(o.told) || 0));
    var miscueSum = sub + om + ins + told;
    var errors = o.errors != null && o.errors !== '' ? Math.max(0, Math.round(Number(o.errors) || 0)) : miscueSum;
    if (attempted === 0 && k === 'RAN') attempted = totalCount;
    var correct = Math.max(0, attempted - errors);
    var elapsedRaw = o.elapsedS != null && o.elapsedS !== '' ? Number(o.elapsedS) : NaN;
    var hasElapsed = isFinite(elapsedRaw) && elapsedRaw >= 0;
    var elapsedS = hasElapsed && elapsedRaw > 0
      ? (k === 'RAN' ? Math.max(0.1, Math.round(elapsedRaw * 10) / 10) : Math.max(1, Math.round(elapsedRaw)))
      : (hasElapsed && elapsedRaw === 0 && k !== 'RAN' ? 0 : (meta.timeLimitS || 60));
    var accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    var prorated = false;
    var scoreVal = null;
    var noScoreReason = '';
    var flags = ['paper_examiner'];
    if (k === 'RAN') {
      scoreVal = elapsedS;
    } else {
      var finishedAllEarly = attempted >= totalCount && hasElapsed && elapsedRaw < meta.timeLimitS;
      if (finishedAllEarly && elapsedRaw < 20) {
        scoreVal = null;
        noScoreReason = 'too_fast';
        flags.push('too_fast');
      } else if (finishedAllEarly) {
        scoreVal = Math.round((correct * meta.timeLimitS) / Math.max(1, elapsedS));
        prorated = true;
        flags.push('finished_early');
      } else {
        scoreVal = correct;
      }
    }

    var gradeSlug = (function(_v,_fb){var _s=String(_v||"").trim();if(!_s)return _fb;var _o="";try{_o=_s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}_-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,48);}catch(_){_o=_s.toLowerCase().replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);}if(_o&&!/^[_-]+$/.test(_o))return _o;var _h=2166136261;for(var _i=0;_i<_s.length;_i++){_h^=_s.charCodeAt(_i);_h=((_h*16777619)>>>0);}return (_fb||"id")+"-"+_h.toString(36);})(resolved.grade,'grade');
    var packetId = 'cbm-' + k.toLowerCase() + '-g' + gradeSlug;
    var packetVersion = 'cbm-1';
    var learner = codeName(o.learner || '') || 'Student';
    var examiner = text(o.examiner).replace(/\s+/g, ' ').trim().slice(0, 60);
    var startedLocal = cbmLocalIso(o.date);
    var finishedLocal = startedLocal;
    var durationMs = elapsedS * 1000;
    var sessionId = 'cbm-' + fnv([packetId, resolved.form, learner, startedLocal, attempted, errors, elapsedS, sub, om, ins, sc].join('|'));
    var title = k === 'ORF' ? (resolved.data.title + ' (ORF Form ' + resolved.form + ')') : (meta.name + ', Grade ' + resolved.grade + ', Form ' + resolved.form);

    var wwrCount = k === 'NWF' && o.wwr != null && o.wwr !== '' ? Math.max(0, Math.round(Number(o.wwr) || 0)) : null;
    var cleanMissedItems = Array.isArray(o.missedItems)
      ? o.missedItems.slice(0, 200).map(function (entry) {
        if (!entry || typeof entry !== 'object') return null;
        var itemTxt = text(entry.item || entry.word || entry.label).replace(/\s+/g, ' ').trim().slice(0, 40);
        if (!itemTxt) return null;
        var outEntry = {
          index: typeof entry.index === 'number' && isFinite(entry.index) ? Math.max(0, Math.round(entry.index)) : 0,
          item: itemTxt,
          type: text(entry.type || 'missed').trim().toLowerCase().slice(0, 20) || 'missed',
        };
        if (typeof entry.clsMissed === 'number' && isFinite(entry.clsMissed)) {
          outEntry.clsMissed = Math.max(0, Math.round(entry.clsMissed));
        }
        if (typeof entry.clsPossible === 'number' && isFinite(entry.clsPossible)) {
          outEntry.clsPossible = Math.max(1, Math.round(entry.clsPossible));
        }
        return outEntry;
      }).filter(Boolean)
      : [];

    var supports = {
      attempted: attempted,
      errors: errors,
      accuracy_pct: accuracyPct,
      substitutions: sub,
      omissions: om,
      insertions: ins,
      self_corrections: sc,
      told_3s: told,
    };
    if (wwrCount !== null) supports.wwr = wwrCount;
    var item = {
      n: 1,
      itemId: packetId + '-' + resolved.form.toLowerCase(),
      activity: meta.activity,
      word: (k + ' Form ' + resolved.form).slice(0, 40),
      target: String(totalCount),
      responses: [String(scoreVal != null ? scoreVal : correct) + ' ' + meta.unitLabel],
      attempts: 1,
      correct: accuracyPct >= 90 && errors <= attempted,
      firstTry: accuracyPct >= 90 && errors <= attempted,
      done: true,
      ms: durationMs,
      supports: supports,
      missedItems: cleanMissedItems,
      practice: null,
      flag: '',
      digitsCorrect: null,
      digitsPossible: null,
    };
    var activityTitles = {};
    activityTitles[meta.activity] = meta.name;

    var packet = { id: packetId, version: packetVersion, form: resolved.form, mode: 'probe' };
    var supportsStr = Object.keys(supports).map(function (sk) { return sk + ':' + String(supports[sk]); }).join(';');
    var rowCells = [
      'alloflow-packet-result/1', sessionId, packet.id, packet.version, packet.form, packet.mode, learner,
      startedLocal, finishedLocal, Math.round(durationMs / 1000), 1, item.itemId, item.activity, meta.name,
      1, item.word, item.target, item.responses.join(' | '),
      item.correct ? 1 : 0, item.firstTry ? 1 : 0, 1, durationMs, supportsStr, '', '', '',
    ].map(cbmCsvCell).join(',');
    var prefix = [packet.id, packet.version, packet.form, sessionId].join('|').slice(0, 600);
    var integrityValue = fnv(prefix + '\n' + rowCells);

    var result = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: sessionId,
      packet: packet,
      lessonId: packetId,
      revision: packetVersion,
      lessonTitle: title,
      activityTitles: activityTitles,
      learner: learner,
      examiner: examiner || undefined,
      startedLocal: startedLocal,
      finishedLocal: finishedLocal,
      durationMs: durationMs,
      activeMs: durationMs,
      score: {
        measure: meta.measure,
        score: scoreVal,
        scoreUnit: meta.scoreUnit,
        itemsCorrect: correct,
        itemsAttempted: attempted,
        timeLimitS: meta.timeLimitS,
        elapsedS: elapsedS,
        completion: meta.timeLimitS && elapsedS >= meta.timeLimitS ? 'time' : 'complete',
        prorated: prorated,
        noScoreReason: noScoreReason,
        scoringVersion: 1,
        formVersion: 1,
        attempt: 1,
        flags: flags,
      },
      summary: {
        items: 1,
        done: 1,
        firstTry: item.firstTry ? 1 : 0,
        afterRetry: 0,
        missed: item.correct ? 0 : 1,
        practised: 0,
      },
      items: [item],
      missedItems: cleanMissedItems,
      integrity: {
        method: 'fnv1a',
        value: integrityValue,
        note: 'detects accidental edits, not deliberate ones',
      },
    };
    if (!examiner) delete result.examiner;

    var cleanWho = (function(_v,_fb){var _s=String(_v||"").trim();if(!_s)return _fb;var _o="";try{_o=_s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}_-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,32);}catch(_){_o=_s.toLowerCase().replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,32);}if(_o&&!/^[_-]+$/.test(_o))return _o;var _h=2166136261;for(var _i=0;_i<_s.length;_i++){_h^=_s.charCodeAt(_i);_h=((_h*16777619)>>>0);}return (_fb||"id")+"-"+_h.toString(36);})(learner,'student');
    var filename = packetId + '-' + resolved.form + '__' + cleanWho + '.json';
    return {
      json: JSON.stringify(result, null, 2),
      result: result,
      filename: filename,
      summary: {
        kind: k,
        grade: resolved.grade,
        form: resolved.form,
        score: scoreVal,
        unit: meta.scoreUnit,
        unitLabel: meta.unitLabel,
        correct: correct,
        errors: errors,
        attempted: attempted,
        accuracyPct: accuracyPct,
        elapsedS: elapsedS,
        prorated: prorated,
        wwr: wwrCount != null ? wwrCount : 0,
        missedItemsCount: cleanMissedItems.length,
      },
    };
  }

  var api = Object.freeze({ VERSION: VERSION, MEASURES: MEASURES, formTitle: formTitle, sampleFor: sampleFor, lessonFromMathForm: lessonFromMathForm, lessonFromMathProblems: lessonFromMathProblems, parseProblems: parseProblems, buildCheckPacket: buildCheckPacket,
    readyTimeLine: readyTimeLine, directionsFor: directionsFor,
    codeName: codeName, withCodeName: withCodeName,
    LITERACY_CBM_KINDS: LITERACY_CBM_KINDS, listLiteracyCbmForms: listLiteracyCbmForms, resolveLiteracyCbmForm: resolveLiteracyCbmForm,
    getLiteracyCbmFormData: getLiteracyCbmFormData, scoreLiteracyCbmTapState: scoreLiteracyCbmTapState,
    buildLiteracyCbmExaminerHtml: buildLiteracyCbmExaminerHtml, buildLiteracyCbmResultJson: buildLiteracyCbmResultJson });
  if (root && typeof root === 'object') {
    root.AlloPacketChecks = api;
    root.AlloPacketCheckBuilder = api;
  }
  if (typeof module === 'object' && module && module.exports) module.exports = api;
})(typeof window === 'object' && window ? window : (typeof globalThis === 'object' && globalThis ? globalThis : null));
