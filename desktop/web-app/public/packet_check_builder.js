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
    else if (spec.extendedTime) { check.extendedTime = spec.extendedTime; check.usualTimeLimitS = spec.usualTimeLimitS; }
    if (spec.verticalMath) check.verticalMath = true;
    if (spec.hideTimer) check.hideTimer = true;
    if (spec.readAloud) check.readAloudAccommodation = true;
    var lesson = { schema: LESSON_SCHEMA, player: PLAYER, lessonId: spec.lessonId, revision: '', language: 'en', title: spec.title, showLetters: false,
      mode: 'probe', form: spec.form, timeLimitS: spec.timeLimitS || null, check: check, activityTitles: {},
      blocks: [{ activity: spec.activity, items: items }], feedback: { correct: [], retry: null }, audio: {}, images: {}, submit: null };
    lesson.activityTitles[spec.activity] = spec.name;
    return stamp(lesson);
  }
  function normalizeTimeMultiplier(value) {
    if (value == null || value === '' || value === false || value === 1 || value === '1' || value === '1x') return 1;
    var raw = typeof value === 'string' ? value.trim().toLowerCase().replace(/x$/, '') : value;
    var n = Number(raw);
    if (n === 1.5) return 1.5;
    if (n === 2) return 2;
    return 1;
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
  function formTitle(name, grade, form, untimed, legacy, extendedTime) {
    return name + (legacy ? ', ' + (grade === 'K' ? 'kindergarten' : 'grade ' + grade) : '') + ', version ' + form
      + (untimed ? ', untimed' : (extendedTime ? ', ' + extendedTime + ' time' : ''));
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
    var mult = untimed ? 1 : normalizeTimeMultiplier(o.timeMultiplier != null ? o.timeMultiplier : o.extendedTime);
    var extendedTime = mult > 1 ? (String(mult) + 'x') : '';
    var effectiveLimit = untimed ? null : (mult > 1 ? Math.round(limit * mult) : limit);
    var sample = sampleFor(problems, id);
    var defaultPractice = Array.isArray(sample) ? sample : (sample ? [sample] : m.practice);
    return makeLesson({ lessonId: m.slug + '-g' + grade.toLowerCase(), title: formTitle(m.name, grade, form, untimed, false, extendedTime), form: form, activity: id, name: m.name,
      measure: m.code, unit: m.unit, scoringVersion: m.scoringVersion, formVersion: Number.isInteger(version) && version > 0 ? version : 1,
      timeLimitS: effectiveLimit, untimed: untimed, extendedTime: extendedTime, usualTimeLimitS: limit, allowSkip: m.allowSkip, grade: grade,
      verticalMath: o.verticalMath === true, hideTimer: o.hideTimer === true, readAloud: o.readAloud === true,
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
    var mult = limit ? normalizeTimeMultiplier(o.timeMultiplier != null ? o.timeMultiplier : o.extendedTime) : 1;
    var extendedTime = mult > 1 ? (String(mult) + 'x') : '';
    var effectiveLimit = limit ? (mult > 1 ? Math.min(3600, Math.round(limit * mult)) : limit) : null;
    var extraOpts = { extendedTime: extendedTime, usualTimeLimitS: extendedTime ? limit : null, verticalMath: o.verticalMath === true, hideTimer: o.hideTimer === true, readAloud: o.readAloud === true };
    var anyQd = problems.some(function (p) { return p.left != null && p.right != null; });
    var allQd = anyQd && problems.every(function (p) { return p.left != null && p.right != null; });
    if (anyQd && !allQd) throw new Error('Do not mix Quantity Discrimination (e.g. 38 vs 83) with typed problems in the same check.');
    if (allQd) {
      var mQd = MEASURES.quantity_discrimination;
      var qdSample = sampleFor(problems, 'quantity_discrimination');
      var qdPractice = o.practice === false ? [] : (Array.isArray(o.practice) ? practice : (Array.isArray(qdSample) ? qdSample : (qdSample ? [qdSample] : [])));
      return makeLesson(Object.assign({ lessonId: 'qd-custom-' + fnv(JSON.stringify(problems)), title: text(o.title).replace(/\s+/g, ' ').trim().slice(0, 120) || 'Quantity Discrimination check', form: 'custom',
        activity: 'quantity_discrimination', name: mQd.name, measure: mQd.code, unit: mQd.unit, scoringVersion: mQd.scoringVersion, formVersion: 1,
        timeLimitS: effectiveLimit, allowSkip: o.allowSkip === true, practice: qdPractice, problems: problems }, extraOpts));
    }
    var allMn = problems.every(function (p) { return p.display != null && /_{2,}/.test(p.display); });
    if (allMn) {
      var mMn = MEASURES.missing_number;
      var mnSample = sampleFor(problems, 'missing_number');
      var mnPractice = o.practice === false ? [] : (Array.isArray(o.practice) ? practice : (Array.isArray(mnSample) ? mnSample : (mnSample ? [mnSample] : [])));
      return makeLesson(Object.assign({ lessonId: 'mn-custom-' + fnv(JSON.stringify(problems)), title: text(o.title).replace(/\s+/g, ' ').trim().slice(0, 120) || 'Missing Number check', form: 'custom',
        activity: 'missing_number', name: mMn.name, measure: mMn.code, unit: mMn.unit, scoringVersion: mMn.scoringVersion, formVersion: 1,
        timeLimitS: effectiveLimit, allowSkip: o.allowSkip !== false, practice: mnPractice, problems: problems }, extraOpts));
    }
    var m = MEASURES.math_computation;
    return makeLesson(Object.assign({ lessonId: 'math-custom-' + fnv(JSON.stringify(problems)), title: text(o.title).replace(/\s+/g, ' ').trim().slice(0, 120) || 'Math check', form: 'custom',
      activity: 'math_computation', name: m.name, measure: effectiveLimit ? 'math_dcpm' : 'math_items', unit: effectiveLimit ? 'digits_correct_per_minute' : 'items_correct',
      scoringVersion: effectiveLimit ? m.scoringVersion : 1, formVersion: 1, timeLimitS: effectiveLimit, allowSkip: o.allowSkip !== false, practice: practice, problems: problems }, extraOpts));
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
  // 2026-12-25 (Wave 4): 14-language + English localized spoken-directions manifest for offline localService===true
  // playback when pre-recorded clips for a language or 5-minute (300s) duration are not present.
  var CHECK_DIRECTIONS_14_LANGS = Object.freeze({
    en: Object.freeze({ voiceLang: 'en-US', dir: 'ltr', qd: 'Tap the bigger number.', mn: 'Type the missing number.', mc: 'Type the answer to each one.', maze: 'Read the passage. At each blank, choose the one word out of three that makes the best sense in the sentence.', timed: 'You have {time}. Do as many as you can.', untimed: 'There is no clock. Take your time.', one_min: '1 minute', mins: '{n} minutes', secs: '{n} seconds', one_try: 'You get one try for each one. You cannot go back.', hear: 'Hear the directions', stop: 'Stop audio' }),
    es: Object.freeze({ voiceLang: 'es-ES', dir: 'ltr', qd: 'Toca el número más grande.', mn: 'Escribe el número que falta.', mc: 'Escribe la respuesta de cada problema.', maze: 'Lee el pasaje. En cada espacio, elige la palabra que tiene más sentido.', timed: 'Tienes {time}. Haz tantos como puedas.', untimed: 'No hay reloj. Tómate tu tiempo.', one_min: '1 minuto', mins: '{n} minutos', secs: '{n} segundos', one_try: 'Tienes un intento para cada pregunta. No puedes volver atrás.', hear: 'Escuchar las instrucciones', stop: 'Detener audio' }),
    pt: Object.freeze({ voiceLang: 'pt-BR', dir: 'ltr', qd: 'Toque no número maior.', mn: 'Digite o número que falta.', mc: 'Digite a resposta de cada conta.', maze: 'Leia o texto. Em cada espaço, escolha a palavra que faz mais sentido.', timed: 'Você tem {time}. Faça quantos puder.', untimed: 'Não há relógio. Leve o tempo que precisar.', one_min: '1 minuto', mins: '{n} minutos', secs: '{n} segundos', one_try: 'Você tem uma tentativa para cada item. Não é possível voltar.', hear: 'Ouvir as instruções', stop: 'Parar áudio' }),
    fr: Object.freeze({ voiceLang: 'fr-FR', dir: 'ltr', qd: 'Touche le plus grand nombre.', mn: 'Écris le nombre manquant.', mc: 'Écris la réponse de chaque calcul.', maze: 'Lis le passage. Pour chaque blanc, choisis le mot qui a le plus de sens.', timed: 'Tu as {time}. Fais-en autant que possible.', untimed: 'Il n’y a pas de chronomètre. Prends ton temps.', one_min: '1 minute', mins: '{n} minutes', secs: '{n} secondes', one_try: 'Tu as un seul essai par question. Tu ne peux pas revenir en arrière.', hear: 'Écouter les consignes', stop: 'Arrêter l’audio' }),
    ar: Object.freeze({ voiceLang: 'ar-SA', dir: 'rtl', qd: 'اضغط على العدد الأكبر.', mn: 'اكتب العدد الناقص.', mc: 'اكتب الإجابة لكل مسألة.', maze: 'اقرأ الفقرة. في كل فراغ، اختر الكلمة الأنسب للمعنى.', timed: 'لديك {time}. أجب عن أكبر عدد ممكن.', untimed: 'لا يوجد مؤقت. خذ وقتك.', one_min: 'دقيقة واحدة', mins: '{n} دقائق', secs: '{n} ثانية', one_try: 'لديك محاولة واحدة لكل سؤال. لا يمكنك الرجوع.', hear: 'استمع إلى التعليمات', stop: 'إيقاف الصوت' }),
    vi: Object.freeze({ voiceLang: 'vi-VN', dir: 'ltr', qd: 'Chạm vào số lớn hơn.', mn: 'Nhập số còn thiếu.', mc: 'Nhập đáp án cho từng phép tính.', maze: 'Đọc đoạn văn. Ở mỗi chỗ trống, chọn từ phù hợp nhất.', timed: 'Em có {time}. Hãy làm nhiều nhất có thể.', untimed: 'Không có đồng hồ bấm giờ. Em cứ làm từ từ.', one_min: '1 phút', mins: '{n} phút', secs: '{n} giây', one_try: 'Em có một lần trả lời cho mỗi câu. Không thể quay lại.', hear: 'Nghe hướng dẫn', stop: 'Dừng âm thanh' }),
    zh: Object.freeze({ voiceLang: 'zh-CN', dir: 'ltr', qd: '点击较大的数字。', mn: '输入缺少的数字。', mc: '输入每道题的答案。', maze: '阅读短文。在每个空格处，选择最通顺的词语。', timed: '你有{time}。尽量多做几题。', untimed: '没有计时器。请慢慢作答。', one_min: '1分钟', mins: '{n}分钟', secs: '{n}秒', one_try: '每道题有一次机会，不能返回修改。', hear: '收听说明', stop: '停止音频' }),
    so: Object.freeze({ voiceLang: 'so-SO', dir: 'ltr', qd: 'Taabo lambarka weyn.', mn: 'Qor lambarka maqan.', mc: 'Qor jawaabta xisaab kasta.', maze: 'Akhri qoraalka. Meel kasta oo bannaan ka dooro ereyga ugu habboon.', timed: 'Waxaad haysataa {time}. Samee intii aad karto.', untimed: 'Saacad ma jirto. Waqtigaaga qaado.', one_min: '1 daqiiqo', mins: '{n} daqiiqo', secs: '{n} ilbiriqsi', one_try: 'Su’aal kasta hal isku day ayaad leedahay. Dib uma noqon kartid.', hear: 'Dhageyso tilmaamaha', stop: 'Jooji codka' }),
    ht: Object.freeze({ voiceLang: 'ht-HT', dir: 'ltr', qd: 'Tape sou nimewo ki pi gran an.', mn: 'Ekri nimewo ki manke a.', mc: 'Ekri repons pou chak pwoblèm.', maze: 'Li pasaj la. Pou chak espas vid, chwazi mo ki pi byen ale a.', timed: 'Ou gen {time}. Fè otan ou kapab.', untimed: 'Pa gen revèy. Pran tan ou.', one_min: '1 minit', mins: '{n} minit', secs: '{n} segonn', one_try: 'Ou gen yon sèl esè pou chak kesyon. Ou pa ka tounen dèyè.', hear: 'Koute enstriksyon yo', stop: 'Kanpe odyo a' }),
    sw: Object.freeze({ voiceLang: 'sw-KE', dir: 'ltr', qd: 'Gusa nambari kubwa zaidi.', mn: 'Andika nambari inayokosekana.', mc: 'Andika jibu la kila swali.', maze: 'Soma kifungu. Katika kila nafasi, chagua neno linalofaa zaidi.', timed: 'Una {time}. Fanya maswali mengi uwezavyo.', untimed: 'Hakuna kipima muda. Chukua muda wako.', one_min: 'dakika 1', mins: 'dakika {n}', secs: 'sekunde {n}', one_try: 'Una jaribio moja kwa kila swali. Huwezi kurudi nyuma.', hear: 'Sikiliza maelekezo', stop: 'Simamisha sauti' }),
    fa: Object.freeze({ voiceLang: 'fa-IR', dir: 'rtl', qd: 'روی عدد بزرگ‌تر بزنید.', mn: 'عدد جاافتاده را بنویسید.', mc: 'پاسخ هر مسئله را بنویسید.', maze: 'متن را بخوانید. در هر جای خالی، مناسب‌ترین واژه را انتخاب کنید.', timed: 'شما {time} فرصت دارید. تا جایی که می‌توانید پاسخ دهید.', untimed: 'زمان‌بندی وجود ندارد. با آرامش پاسخ دهید.', one_min: '۱ دقیقه', mins: '{n} دقیقه', secs: '{n} ثانیه', one_try: 'برای هر پرسش یک بار فرصت دارید و نمی‌توانید به عقب برگردید.', hear: 'شنیدن راهنما', stop: 'توقف صدا' }),
    ln: Object.freeze({ voiceLang: 'ln-CD', dir: 'ltr', qd: 'Finá motángo ya monene.', mn: 'Komá motángo oyo ezángí.', mc: 'Komá eyano mpo na motuna moko na moko.', maze: 'Tángá lisolo. Na esika nyonso ya mpamba, poná liloba oyo ebongi.', timed: 'Ozali na {time}. Salá mingi ndenge okoki.', untimed: 'Ngonga ezali te. Zwa ntango na yo.', one_min: 'miniti 1', mins: 'miniti {n}', secs: 'sɛgɔ́ndɛ {n}', one_try: 'Ozali na komeka moko mpo na motuna moko. Okoki kozonga sima te.', hear: 'Yoká malako', stop: 'Tika mongongo' }),
    rw: Object.freeze({ voiceLang: 'rw-RW', dir: 'ltr', qd: 'Kanda ku mubare munini.', mn: 'Andika umubare uburamo.', mc: 'Andika igisubizo kuri buri kibazo.', maze: 'Soma umwandiko. Mu mwanya urimo ubusa, hitamo ijambo rikwiye.', timed: 'Ufite {time}. Kora ibishoboka byinshi.', untimed: 'Nta saha ibara. Fata igihe cyawe.', one_min: 'umunota 1', mins: 'iminota {n}', secs: 'amasegonda {n}', one_try: 'Ufite igerageza rimwe kuri buri kibazo. Ntushobora gusubira inyuma.', hear: 'Umva amabwiriza', stop: 'Hagarika amajwi' }),
    rn: Object.freeze({ voiceLang: 'rn-BI', dir: 'ltr', qd: 'Fyonda ku gitigiri kinini.', mn: 'Andika igitigiri kibura.', mc: 'Andika inyishu ku kibazo kimwe kimwe.', maze: 'Soma igisomwa. Mu kibanza kigaragara, hitamwo ijambo ribereye.', timed: 'Ufise {time}. Kora vyinshi bishoboka.', untimed: 'Nta saha ihari. Fata umwanya wawe.', one_min: 'umunota 1', mins: 'iminota {n}', secs: 'amasegonda {n}', one_try: 'Ufise igerageza rimwe kuri buri kibazo. Ntushobora gusubira inyuma.', hear: 'Umviriza amabwiriza', stop: 'Hagarika ijwi' }),
    ps: Object.freeze({ voiceLang: 'ps-AF', dir: 'rtl', qd: 'په لوی عدد کلیک وکړئ.', mn: 'ورک شوی عدد ولیکئ.', mc: 'د هرې پوښتنې ځواب ولیکئ.', maze: 'متن ولولئ. په هر تش ځای کې تر ټولو مناسبه کلمه وټاکئ.', timed: 'تاسو {time} وخت لرئ. څومره چې کولی شئ ځواب ورکړئ.', untimed: 'وخت نه دی ټاکل شوی. په آرامۍ سره کار وکړئ.', one_min: '۱ دقیقه', mins: '{n} دقیقې', secs: '{n} ثانیې', one_try: 'د هرې پوښتنې لپاره یوازې یوه هڅه لرئ. بېرته نشئ تلای.', hear: 'لارښوونې واورئ', stop: 'غږ ودروئ' }),
  });
  function normalizeDirLang(code) {
    var base = text(code).toLowerCase().split(/[-_]/)[0];
    return own(CHECK_DIRECTIONS_14_LANGS, base) ? base : '';
  }
  function localizedTimeLine(pack, seconds) {
    var n = (typeof seconds === 'number' || (typeof seconds === 'string' && seconds.trim() !== '')) ? Math.round(Number(seconds)) : NaN;
    if (!Number.isFinite(n) || !(n > 0)) return pack.untimed;
    var tStr = n % 60 === 0 ? (n === 60 ? pack.one_min : pack.mins.replace('{n}', String(n / 60))) : pack.secs.replace('{n}', String(n));
    return pack.timed.replace('{time}', tStr);
  }
  function localizedDirectionsFor(lesson, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var block = lesson && Array.isArray(lesson.blocks) ? lesson.blocks[0] : null;
    var activity = block && typeof block === 'object' ? text(block.activity) : text(o.activity);
    var taskKey = activity === 'quantity_discrimination' ? 'qd'
      : (activity === 'missing_number' ? 'mn'
        : (activity === 'math_computation' ? 'mc'
          : (activity === 'maze_reading' ? 'maze' : 'mc')));
    var sb = o.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var raw = o.homeLanguages != null ? o.homeLanguages : (lesson && lesson.homeLanguages);
    var requested = Array.isArray(raw) ? raw : (typeof raw === 'string' ? raw.split(/[,\s]+/) : []);
    var langs = [];
    if (o.includeAll === true) {
      langs = Object.keys(CHECK_DIRECTIONS_14_LANGS);
    } else {
      requested.forEach(function (c) {
        var norm = normalizeDirLang(c);
        if (norm && langs.indexOf(norm) < 0) langs.push(norm);
      });
      if (o.includeEnglish !== false && langs.indexOf('en') < 0) langs.unshift('en');
    }
    var seconds = lesson && lesson.timeLimitS != null ? lesson.timeLimitS : o.timeLimitS;
    var nSec = (typeof seconds === 'number' || (typeof seconds === 'string' && seconds.trim() !== '')) ? Math.round(Number(seconds)) : null;
    if (nSec !== null && (!Number.isFinite(nSec) || !(nSec > 0))) nSec = null;
    var bank = o.bank && typeof o.bank === 'object' && o.bank.clips ? o.bank : null;
    var byLang = {};
    langs.forEach(function (code) {
      var p = CHECK_DIRECTIONS_14_LANGS[code] || CHECK_DIRECTIONS_14_LANGS.en;
      var sbPack = sb && sb.LANGUAGES && own(sb.LANGUAGES, code) ? sb.LANGUAGES[code] : null;
      var lines = [p[taskKey], localizedTimeLine(p, nSec), p.one_try];
      var hasClips = !!(code === 'en' && bank && lines.every(function (ln) {
        return own(bank.clips, ln) && /^data:audio\/(?:mpeg|wav);base64,[A-Za-z0-9+/]+=*$/.test(text(bank.clips[ln]));
      }));
      byLang[code] = {
        lang: code,
        voiceLang: p.voiceLang,
        dir: (sbPack && sbPack.dir) || p.dir,
        name: (sbPack && sbPack.name) || (code === 'en' ? 'English' : code),
        nativeName: (sbPack && sbPack.nativeName) || (code === 'en' ? 'English' : code),
        lines: lines,
        text: lines.join(' '),
        hearLabel: p.hear,
        stopLabel: p.stop,
        hasRecordedClips: hasClips,
        requiresLocalSpeech: !hasClips,
      };
    });
    var nonEn = langs.filter(function (c) { return c !== 'en'; });
    return {
      activity: activity || 'math_computation',
      timeLimitS: nSec,
      defaultLang: nonEn.length ? nonEn[0] : 'en',
      languages: langs,
      byLang: byLang,
    };
  }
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
    var fullLines = lines.slice();
    var clips = lines.map(clipFor);
    var timeLineOmitted = false;
    var omittedLine = '';
    if (clips.some(function (uri) { return !isAudioUri(uri); })) {
      var n = Math.round(Number(lesson.timeLimitS));
      var customTime = n > 0 && n !== 60 && n !== 120 && n !== 180 && n !== 300;
      var timeLabelsDefault = TIME_LABELS.every(function (k) { return text(L[k]) === text(baseL[k]); });
      if (customTime && timeLabelsDefault && !own(bank.clips, timeLine) && isAudioUri(clips[0]) && isAudioUri(clips[2])) {
        lines = [howLine, tryLine];
        clips = [clips[0], clips[2]];
        timeLineOmitted = true;
        omittedLine = timeLine;
      } else {
        return null;
      }
    }
    var out = { lines: lines, clips: clips, voice: text(bank.voice).slice(0, 120) || 'a machine voice', timeLineOmitted: timeLineOmitted };
    if (timeLineOmitted) {
      out.fullLines = fullLines;
      out.omittedLine = omittedLine;
      out.spokenText = fullLines.join(' ');
      out.timeLimitS = Math.round(Number(lesson.timeLimitS));
    }
    return out;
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
    if (o.readAloud === true || o.localizedDirections === true || (lesson.check && lesson.check.readAloudAccommodation === true)) {
      options.readAloud = true;
    }
    var directionsText = null;
    if (hasLangs || o.localizedDirections === true || (spoken && spoken.timeLineOmitted)) {
      directionsText = localizedDirectionsFor(lesson, { homeLanguages: rawLangs, stationBilingual: sb, bank: o.directions, includeEnglish: true });
      lesson.directionsText = directionsText;
    }
    if (spoken) {
      lesson.audio = lesson.audio && typeof lesson.audio === 'object' && !Array.isArray(lesson.audio) ? lesson.audio : {};
      lesson.directions = spoken.clips.map(function (uri, i) { var id = 'directions-' + (i + 1); lesson.audio[id] = uri; return id; });
      if (spoken.timeLineOmitted) lesson.directionsTimeOmitted = true;
      labels = Object.assign({ about_never: options.readAloud
        ? 'It never uses the microphone or the camera. It has no cookies and runs no AI. Directions play from recorded clips; opt-in Read aloud uses only a local voice on this device when pressed.'
        : directionsText
          ? 'It never uses the microphone or the camera. It has no cookies and runs no AI. English directions play from recorded clips; home-language directions use only a local voice on this device when pressed.'
          : 'It never uses the microphone or the camera. It has no cookies and runs no AI. The voice that reads the directions is a set of recordings made ahead of time with a computer voice; this file makes no speech itself.' }, labels || {});
      options.attributions = ['Recordings of the directions: made ahead of time with ' + spoken.voice + '. No person has listened to each one.'];
    }
    options.labels = labels;
    var html = loader.buildHtml(lesson, options);
    if (spoken) {
      var spokenRec = { directions: spoken.clips.length, made: 'ahead of time, with ' + spoken.voice, humanReviewed: false };
      html = withManifest(html, options.readAloud
        ? { speech: { engine: 'speechSynthesis', localOnly: true, when: 'only when the student presses Read aloud or Hear this problem (directions play from recorded clips)', recordings: spokenRec } }
        : directionsText
          ? { speech: { engine: 'speechSynthesis', localOnly: true, when: 'only when the student presses Hear the directions in a home language (English directions play from recorded clips)', recordings: spokenRec } }
          : { speech: { engine: 'none', note: 'The file plays recordings of its directions, only when Hear the directions is pressed. It does not use the voice of the device and makes no speech.', recordings: spokenRec } });
    }
    // learner (2026-11-13): a student's code name, put in last, exactly as withCodeName adds it to a finished file.
    if (o.learner) html = withCodeName(html, o.learner);
    var block = /<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(html);
    return { html: html, manifest: block ? safeParseManifest(block[1]) : null, sha256: loader.sha256(html).hex, spoken: spoken ? spoken.lines : null, spokenTimeOmitted: !!(spoken && spoken.timeLineOmitted), directionsText: directionsText };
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
      studentDirections: 'Practice the top row first. Then name every item in the grid out loud, left to right, as quickly and clearly as you can. Do not skip any.',
      examinerDirections: 'Do the practice row first (not timed). If the student cannot name all five, stop and do not score this check. Then start the stopwatch at the first item and stop it after item 50. Slash any item named wrong or skipped. If the student is stuck for 3 seconds, point to the next item and count one error. Write down the seconds and the errors.',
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

  // 2026-12-09 (owner): what the student names in RAN. The Kindergarten forms used to print color words, which is reading.
  // Each kind keeps one set of forms (the layouts in RAN_PROBE_BANKS), so a student can keep the same kind across grades.
  var RAN_TYPES = Object.freeze(['pictures', 'letters', 'numbers']);
  var RAN_TYPE_FOR_GRADE = Object.freeze({ K: 'pictures', '1': 'letters', '2': 'numbers' });
  var RAN_TYPE_HOME = Object.freeze({ pictures: 'K', letters: '1', numbers: '2' });
  var RAN_PICTURE_FOR_COLOR = Object.freeze({ red: 'fish', blue: 'house', green: 'key', yellow: 'star', black: 'tree' });
  // Black and white line pictures: art is the inside of a 48 by 48 SVG; png is the same picture for the Word sheet.
  var RAN_PICTURES = Object.freeze({
    fish: Object.freeze({ art: '<path d="M4 24c7-13 22-13 30 0-8 13-23 13-30 0z"/><path d="M33 24l11-9v18z"/><circle cx="13" cy="21.5" r="2" fill="#000" stroke="none"/>',
      png: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADAAgMAAAAvsoSUAAAADFBMVEX////U1NQ7OzsAAADz2kyRAAADgElEQVR42u1YvU4bQRD+bgl3idxQoAjk4lKkSMcr3CPQ0CQvEIXCvMHdIyAFiSYFbZIC3uD8CC5TULiIFJAoUjjCOPgmxa5vZ2f3jE+pEu3XgPb225mdmZ0fAxEREREREREREf8Ytvylo5fTHgckHy6p+XK4+f4RERE1mzKSS9JoTkNfC2/pmFZo/I84mMuVlCxufQF1460wAnlKZURC7JDvJ3kccqLxGgFEE0Go5VLm7qcHd7/SZyi78l6awL3FvlRR6XMXn4/eftX/ulYspZa53l8AwDvN4EZJvGvVREQPZo9m8CAcSIJyjT+S1x5JQk5E9F04vXA1cgilCKChe0AmCcr9bo5c2sCThKEXobmjUy0JIyHAyJy4cTxx40jE4gERzZi4e05I/dhBxkK2JKJzThgKN7VSq1a9JuOEka+R1mPanjfjhKT2NdJ6zm3gcYIKaKRt2ax80hScMGi19XQqzOc5OCHXRx3f+naaGANPHUJJNAeUFJNoTxgncUJNNAWG0tkoiZZakP4zYXeugAP5Ko2quQ4bRhjoK5Q8PNtLVDAOZIRcH1172Sshomlq4jyzaeYVcBPM5lQBe/sA7oM5jYjI98SyNG/dqpQY/wQIA5ZnrUoJQGMAY0ASjCoL9q4AvHBWHDQ6X39zCbvAI8ISoF1/4hJ2gGsAuPKsAUwBYDF2CYfAFQBcA3eScAcAP6S1zWtTgRhXNtm0ZlWtg4/9SqhsOuOEx+7Wwuar1g/bwLyT8AziYqpvN6OA38Dzzu+P2k9SQrcckuVQAU2w7eB7CiGhAjoJ2wBwAS9NT7oIua11Nrx/Aq+7CDsAkBbeK+l0BKs89sVtBVoXtz2Yuyo1QFKFCS9MHnetRGOgoyvcBZoKSE69jDgLE0qiWW5qnZ/IAn1kRyK7c7TkNQjAxWIMqMqzRdXhtmAyTsIVqzvdm4ISvEK4oORh14VKllolk5Dr3uhkhWsAe96te5XdcGHPQoVdq0RXfgxrjXSh+QT5Ano3J73bn94NVu8WTjeJ6NEkprKPTer1bShqce2nGl2twZmVWD/VSqfuMPZ0s27GAWegWzsOmIHjtmAD4PqBo/dIo7XsHv2GHiHtO5YtxJs7D7YdgV7HYBkeLXl1+3XCv3+UhBtg/JfjMZ93NxvA2ci+4Yi/YjRnm7cGPX+mAICjIv4+FBERERERERHxX+EPBa8U6yBhu44AAAAASUVORK5CYII=' }),
    house: Object.freeze({ art: '<path d="M5 25L24 7l19 18"/><path d="M10 21v21h28V21"/><path d="M19.5 42V30h9v12"/>',
      png: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADAAgMAAAAvsoSUAAAADFBMVEX////T09N5eXkAAAAJZyY3AAACuElEQVR42u1ZMW4bMRAc0oYVxQjiIgbcOYWqNMoPfGU+kKR1nco/kJ6QJ6iP/yA/IMXBdQoVKQIkhQoBdgJZm4JHH48id5dAgAAGtxCo083xhjuzXEJAjRo1avyLME0hYHpfCCDK/GDTlw+Am6IJzok2RTNcAuOiNSIiKlmnERFRW0YhR8LmKBSRMERlJEYOoCcxdQC9OpZEuyXRTnu/JaL7KRHNlYBjIlodE9FKuawTAIs7AGcFFPynlsLGZXuuptC6ZKxUgAuXZENEW6U76QEAZpT16Z4uNl6yrVLa7QApxMzr1Ph3k6X9EEFFCms3fKkicU5EXUk6UJGYBYpYKkiY0DhTBYmBqlMStylp+y8aiQ9FLUvcDr0v+zR66wQJy1DQkIhXfiaQsHFuJZ/uqSdQFufOYeK3KmnvuYN3Z8J/vDvZZ/Dzsz5NMrxgSCTXkPNpMkuWIZHWQd6nNr2t5SWe2XOiyzYrbVniOT/mrtvczpwjkds2sz9kq5bJTJ1f73R+mMob1GedZtI+ZayVlDir+9TDWGelfMp6N3yaDdtCLsaJtpCdISIxkgHt4JUUrdRkAFjIgOextKVX6iRuoe6aLwPARAM4CwCfNYCjHmAbQOjW1oCZPwLGAL7xgB+ehPUUrnjAH0/CdhR2wimM5p6Er7cjPg+tr9QWgJEpOBJNBziUKTgSJx1gK1NwJNa9+O7kvC16tRLwVQZ8D86zy51bCW6V3F3BaVsGuDO5BYDbdxrxRXfJM7DnaaalqgBFHCaunfq6S9f8UaYNy2BQ7KTEveiHVyoOr/vhMxXghGWYAARbjanSyEoD9BEA8KlRA74AAN401XEVUAEVUAEV8DQ2xdP3XetgosER869GLmqjC0BzFo0Awj8HN/tdHY8w+xzecvf/Tkjj9oMfvfoVD/ATNWrU+B/xF2ANKoCIpJVJAAAAAElFTkSuQmCC' }),
    key: Object.freeze({ art: '<circle cx="13" cy="24" r="9"/><circle cx="13" cy="24" r="2.5"/><path d="M22 24h22M36 24v8M43 24v7"/>',
      png: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADAAgMAAAAvsoSUAAAADFBMVEX////U1NRXV1cAAACh3lFHAAADHklEQVR42u2XPW8TQRCGn718GHCBiyAhgUiK9P4JXE+TAhoqfgGmpYo7WktI1DRIkVLEBQ2V/QMoUiGKFCkoEInEFZFysZ0birkvf9zuWgrdvk1ye/d6Z+ad2dmBgICAgICAgICAgDvF1sFan28fi/wZ+H9vTkREJrE3oSciInLj+31bcpx7Eg4Lwq2nx1JisI4H3l4YqcEnUK064dSD0K0TUg/CSERk8uX1iYhI5v4+KkRWuft+qvVL6rmXC1f6766XE6PKjshHbFOXq+ehRKtud9uuRARwD/hcrFwDe26fb+fyNnWn9lX1tGv1OgKI4axa+g3GHaS48XHFDgZkXC3JGGJXVNOFGNgz/KFIYnteMqkDSf3km8GmS4ZxfhAMADZcQjzPo3KYC2BEZg7dsrIU+gCufB3p+ydl7YwsVRpp6AH2AZ4CjJ1Cp+VBkOVRcOwAEMUAJi+82EIwMAO2dOEASOwElarQqkMh42roZwmwows7yn/0asXHFxqNDQ1mV+Smp/63ZTXSOaeBDx8dTYRih1NNENCkaNpB+hDVMlMKyRozKa6bFCvBWs6dBR98EJUGjDH5Ns1Iih06mlSFwI31tqhDP7LrkOmPVUa8/2u3fzK3ewLbg9KjT1VNREf86EN0xM+S0AEu9fWlLl4cV8cWTI+hVc/WzUqtpIxBY1hFCVNdGCrBWqWOEm1pruV/ImCsnvQBMnXJVdMG4DvAL2tBlzuYorlpq3MkSHlU9vLmu3BUzvvgcRjPEzY19HsAk+0Xw7wLz6w+JIVU02Eho52QamsvsQfnVsK0PA8UA9W7mSBg6m03dp7fo7m22Vq4xC2nBuO8OSgeY9MtyjP0frX0psxcW6OuLgtGFtr0CpPS+n3pAbaoKmGiliv2gXc+s0BcWXSLwySGwFd9/Qy7z0o4A9raFM/1iuUgXAN8i8G8pR6AOmZzvc92WS+Mn7uT28aBotRGmefAURC6qedIs5FXsIkbRpR0ebjoW4egpQviKFtz8Ouma46WJr6T4RWjp3e8xgA+Esmcg2i98ZuXxQUnICAgICAgICAg4L/iH6Byi30ot9DMAAAAAElFTkSuQmCC' }),
    star: Object.freeze({ art: '<path d="M24.0 5.5L28.8 18.9L43.0 19.3L31.8 28.0L35.8 41.7L24.0 33.7L12.2 41.7L16.2 28.0L5.0 19.3L19.2 18.9z"/>',
      png: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADAAgMAAAAvsoSUAAAADFBMVEX////Jyck0NDQAAABkhwURAAAEZklEQVR42u1ZsW7jRhB9XMtSABVWcc3FCNwe0vATtJ+gIu6vuCoplCK99QkqUxhIkybnxn8gfYK7pHRhwAjSqDAMKab5UuySEpczIzHIAUagaQzu+u0Mdx5n36yAox3taPss8x0B+bojYFF2jIjsFtMJuZRnnDzcA0ZvDDACel8WMAFOOwF0UwAeyDomWku17CGLXr4coBe39g0BRjXqzQA8uFRS3RmgMWOdK9xwaqKVVGv0LlZdyDog74fk3cEeesCqUFL93wBGwJJK5joDRBuTAFkc7MGDgJLqzgCFGQUwlrmhZLoAVocXsqwC+A7MABRuOCXR0MqA02oGisPfYQTcAi/Au8MBS6ADN8YkoHHDaYnWUt0ZIFmMJUa230MWt1ROdWeAzIwVAJyJ3JDZutJT7XQqyXVDALwDbgGNG05jhsaNdOh0gm93ni7xcisW6ksg+w44nYTMBb+LsKsvt8BfS+Bmizpn017D8FUy/LDVnMlMUbO2vY6TVHCxk43dDfIVAIcB8K8BPZEZAjdGEdCauA9/Wnq9SolLdqOqqZkynm7r51+r8a8/NybKOtP5HQDcADdIqXA6AS6BSwDYfFWNDkn+Zn9V35O8b4rImalWE5k5bTBFsHOSm53n4ZZxsl01IjKFrTKfrpBYO4JhEmNi09Z6zoxJ2kUzJmlPzkmqzWEu7LoVk5zXKyoSDBiIWTJiykUeOJKlGFO2kJm20GIaVJ9CYhdaTDnJJ2G8ryyEBcl5hwktohDT08HDekxqRMqU+mradugRKRRY6JQRU6oTQCGNSXspJoPEVUw+/RRKo5zk6XqDVkTNg/2PVHv24qBVHhoH1Rn3XNJM24CNWdWHSbEZtoqPs1V9W+U7W6u0BbhTdPrWgw2otFKtSFtOOwPaqU5F79r0MEECWKa3QC3N1wLYItGr3biq09d7XsrtX83bgKIlnbz90oWoteyWL6Hrne1hZTpMAb2GTpLpiuQDi4VsuqkL2crwUC+Wzfve+EZ20+SrgvdQX9Ps7xGBq7oEKncJdWEst7pgFqv3q7mtwcM3APCTTNfkMCi2QraMUZb7yToIwvZOoquTuPchPH6Q2OcEdmeRPQNv3GQBAE4C94aV2I4PS9VDzOknAOUMwPt9ZApcdmS48iJnEuObgGVs0nwWG7ETC3BBzkIS1uH4KgGnn+vABenRjykYkOQcmQXISV+tHI7UtU3XMcvwf0+Vyih9TRdpWz2AvgdwDQCPALK5WfsWfMW02bxuasorZM122tqwvwZdM3J9nvZxD8k9anqKfgLwdyQPfwTwfmW2Us/cbQuGJPmL3oCdxIbQN9QN1R9sqg9t3VQ3icBxbXb/vB353eb32bZFbba1K517qegL9xFPSkjB8/Uu4NGsrjllkajSdUxKJ1Czurr0uPzYBDxbR/VC8p4bYp2SqB2Q4m1cJWplv15l63Mb8NEUJ9dtwKOlcl+V9l7dpQf5AkFvaeTWUs10/095/Ic5jna0o/1f7R99DIiuLUCP7AAAAABJRU5ErkJggg==' }),
    tree: Object.freeze({ art: '<path d="M20 31v12h8V31"/><path d="M24 4c-7 0-11 5-11 10-5 1-8 5-7 9 1 6 6 8 10 8h16c4 0 9-2 10-8 1-4-2-8-7-9 0-5-4-10-11-10z"/>',
      png: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADAAgMAAAAvsoSUAAAADFBMVEX////R0dFPT08AAADbKRYOAAADo0lEQVR42u1ZvW4TQRCe2zi+SJbASBESpkhqGj+Cr6RME56AjsKPkCspU/AIKZBSJHR050ewKKgorkAiUSLhwkUS2/dR5HzZn9nZdSIhIW4a+9bz7fzezOyaqKX/mw4PN2J/WQDVp3j+DwAAXMbyv0ZNP5kft9yl7u/1t2cvvsYIGKOh2xj+LjQ6jgAMdcBN2Ab1S3/qJJNoF3kcpeyF9+bjq5BKqiAioqsvH/GGiCgJ6dQDAJwQEQ0AAGWMj07uvw94P5lU6OEaA6hkfmVEqwsAedCEWzNLyqAJ04fHNGjEEVBlD48JgJXEn9g7DgFkAmDL1rkHYBKwObNFlrLNK8coyeoRMDdX9oClHOepuZKKsU7cwCrRTYrZrpCSI2UUHllaGm9ch8hxSUnUlwDXNuBaAvSJZjZgSdSRAOc2YBEAOIkDCZCRm2mYUCIBXF9bAHM3Lm9GgE9CQsQAZkSZv1TygM0kkCiBNpJATKAdoWEJcnsu2cJw6X0bPAD7vdUK95Tfp/I2Nw9Aa3WN0cmJZN4g8/SqCV8+NeOU2T0ZAPhumty35YwvVswvPXg74JjtpkMAuGNrXHLG7VXA7D0GonBDocRZh+mmqTxNjZ2Y7nkTptlv7nRPqVkWdmtydiCnEUGPtCKiHxLggohyS8cs1MCnZpxXFBoRSlPFuQxoOO5t2A+YQHRBtBPb+cx+maxzPgmUFBBUo1JCVIVqUE5JpgMWIcB5XWKVv2wLRTQFZiHA8zpyyl+F+Zqs6oYeA+g/XgJfkDwRjGWEZUMM9R/VgR4HWMbxzp6kUhZiTJ6qUj/E3bFU2gywsUqIkzDRVepE5YUmIQYw0Yv3TcQxW/PShLZDgAOC4dZQHWtSQQVn03rDjEyVKA+mkg6YBbOvmTgbwL4M2FmfRdT6VLErA3bXlUiti86ODNg3S5cKnsytlpOETubOca4QJwfmwDgKTwJLe6EKmDB3JrhcNqF0VubybJI7s0SVSdOPPYscSWf5HnP5sBcaEufcSH4hXPtN2fmXHdgHxmTcvGlHORHR6ann1rLa4qd7L5X8RZGfMvEC0aVbzzDrpSlzC7cS6kA18F/AhUzWvLWYvfUIuNuNuAfVqDqWrooZfuHyuHvm8t8ds+13TdsHpD7T95yo/lycB3tfWrs9ZSvJX5pmWkALaAEtoAW0gKcC+NPV9uEme6XcTNLGwX/3PosCQP93I4qaqamKVHPo/7OZT41v7+ovV9RSS/8y/QERzi4tsHbujgAAAABJRU5ErkJggg==' }),
  });
  var RAN_PICTURE_NOTE = ' Pictures: ' + Object.keys(RAN_PICTURES).join(', ') + '. Another sensible name is fine if the student uses it every time.';
  function ranDataFor(bank, grade, form, raw, wanted) {
    var asked = text(wanted).trim().toLowerCase();
    var type = RAN_TYPES.indexOf(asked) >= 0 ? asked : (own(RAN_TYPE_FOR_GRADE, grade) ? RAN_TYPE_FOR_GRADE[grade] : '');
    var home = type && own(bank, RAN_TYPE_HOME[type]) ? bank[RAN_TYPE_HOME[type]] : null;
    var src = home && own(home, form) ? home[form] : null;
    if (!src || !Array.isArray(src.items)) return raw;
    if (type !== 'pictures') return text(src.type) === type ? src : raw;
    if (!src.items.every(function (v) { return own(RAN_PICTURE_FOR_COLOR, String(v)); })) return raw;
    return Object.assign({}, src, { type: 'pictures', items: src.items.map(function (v) { return RAN_PICTURE_FOR_COLOR[v]; }) });
  }
  // The five items, in an order no row of the grid uses, so the practice row is not a rehearsal of the timed ones.
  var RAN_PRACTICE_ORDERS = [[3, 0, 4, 1, 2], [1, 3, 0, 4, 2], [2, 4, 1, 0, 3], [4, 0, 3, 2, 1]];
  function ranPracticeItems(list) {
    var all = (Array.isArray(list) ? list : []).map(String);
    var uniq = all.filter(function (v, i) { return all.indexOf(v) === i; }).slice(0, 5);
    if (uniq.length < 5) return uniq.reverse();
    var rows = [];
    for (var i = 0; i < all.length; i += 5) rows.push(all.slice(i, i + 5).join(' '));
    var tries = RAN_PRACTICE_ORDERS.map(function (order) { return order.map(function (n) { return uniq[n]; }); });
    return tries.filter(function (t) { return rows.indexOf(t.join(' ')) < 0; })[0] || tries[0];
  }
  function literacyDirections(meta, field, ranType) {
    var base = meta[field];
    if (meta.kind !== 'RAN' || RAN_TYPES.indexOf(ranType) < 0) return base;
    if (field === 'studentDirections') return base.replace('every item', 'every ' + ranType.slice(0, -1));
    return base + (ranType === 'pictures' ? RAN_PICTURE_NOTE : '');
  }
  // More than 1 in 10 wrong: the score stands, with a caution beside it.
  function ranManyErrors(kind, errors, attempted) { return kind === 'RAN' && attempted > 0 && errors * 10 > attempted; }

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
            info.ranType = text(ranDataFor(b, g, f, raw).type) || 'items';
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
    var data = k === 'ORF' ? normalizeOrfPassage(raw, grade, form) : (k === 'RAN' ? ranDataFor(bank, grade, form, raw, o.ranType) : raw);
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
    var practiceItems = k === 'RAN' ? ranPracticeItems(resolved.data.items) : [];
    var itemPictures = null;
    if (ranType === 'pictures') {
      itemPictures = {};
      Object.keys(RAN_PICTURES).forEach(function (name) { itemPictures[name] = RAN_PICTURES[name].png; });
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
      studentDirections: literacyDirections(meta, 'studentDirections', ranType),
      examinerDirections: literacyDirections(meta, 'examinerDirections', ranType),
      ranType: ranType,
      practiceItems: practiceItems,
      itemPictures: itemPictures,
      questions: k === 'ORF' && Array.isArray(resolved.data.questions) ? resolved.data.questions.slice() : [],
      items: items,
      lines: lines,
      itemCount: items.length,
      totalCount: builtLines.totalCount,
      instructionalReference: ref,
    };
  }

  // 2026-12-09: RAN stopped at a set time has its own measure, so Add up results never mixes it with seconds scores.
  var RAN_STOPPED_MEASURE = 'cbm_ran_ipm';
  var RAN_STOPPED_UNIT = 'items_per_min';
  var RAN_NEEDS_LAST = 'Tap the last item the student named to score RAN.';
  var RAN_STOPPED_UNIT_LABEL = 'items per minute (stopped early)';
  function ranStopSeconds(v) {
    var n = Math.round(Number(v));
    return isFinite(n) && n >= 10 && n <= 600 ? n : 0;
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
      // 2026-12-09: stopped by the clock, how far the student got is not known until the last item is marked.
      reachedCount = ranStopSeconds(o.stopAtS) && Number(o.elapsedSec) >= ranStopSeconds(o.stopAtS) ? 0 : list.length;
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
    // 2026-12-09: RAN can stop at a set time; a grid not finished by then is scored in items named correctly per minute.
    var ranStopAt = k === 'RAN' ? ranStopSeconds(o.stopAtS) : 0;
    var ranStoppedEarly = !!(ranStopAt && elapsed >= ranStopAt && reachedCount < list.length);
    if (ranStoppedEarly && attempted === 0) {
      rate = null;
      noScoreReason = 'needs_last_item';
    } else if (ranStoppedEarly) {
      rate = Math.round((correct * 60) / Math.max(1, elapsed));
    } else if (k === 'RAN' && reachedCount < list.length) {
      // 2026-12-09: part of a grid is no seconds score: giving up early would look fast.
      rate = null;
      noScoreReason = 'stopped_early';
    } else if (k === 'RAN') {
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
      unit: ranStoppedEarly ? RAN_STOPPED_UNIT : meta.scoreUnit,
      unitLabel: ranStoppedEarly ? RAN_STOPPED_UNIT_LABEL : meta.unitLabel,
      stoppedEarly: ranStoppedEarly,
      accuracyPct: accuracyPct,
      manyErrors: rate !== null && ranManyErrors(k, errors, attempted),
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

    var stimCell = function (cls, it) {
      if (ranType !== 'pictures' || !own(RAN_PICTURES, it)) return '<span class="' + cls + '">' + escHtml(it) + '</span>';
      return '<span class="' + cls + ' stim-pic"><svg viewBox="0 0 48 48" role="img" focusable="false" aria-label="' + escHtml(it) + '" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + RAN_PICTURES[it].art + '</svg></span>';
    };
    var studentBody = '';
    if (k === 'ORF') {
      studentBody = '<div class="orf-passage"><p>' + escHtml(resolved.data.text) + '</p></div>';
    } else {
      var practiceStrip = '';
      if (k === 'RAN') {
        practiceStrip = '<div class="ran-practice"><div class="ran-practice-lbl">Practice Row (not timed)</div><div class="stim-row cols-5">'
          + ranPracticeItems(resolved.data.items).map(function (it) { return stimCell('stim-cell stim-ran', it); }).join('')
          + '</div></div>';
      }
      var colClass = k === 'LNF' ? 'cols-10' : 'cols-5';
      var cellClass = k === 'LNF' ? 'stim-cell stim-lnf' : (k === 'NWF' ? 'stim-cell stim-nwf' : 'stim-cell stim-ran');
      studentBody = practiceStrip + '<div class="stim-grid" aria-label="Student stimulus">'
        + lines.map(function (ln) {
          return '<div class="stim-row ' + colClass + '">'
            + ln.items.map(function (it) { return stimCell(cellClass, it); }).join('')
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
      : 'Stopwatch · write down the seconds for all 50';

    var scoreFormula = k === 'NWF'
      ? 'CLS/min = Correct Letter Sounds in 60s (max ' + totalCount + ' CLS across 50 words). Also note WWR (Whole Words Read).'
      : (k === 'LNF'
        ? 'LPM = Total Letters Attempted &minus; Errors in 60s (max ' + totalCount + ' letters).'
        : (k === 'ORF'
          ? 'WCPM = Total Words Read &minus; Errors in 60s (max ' + totalCount + ' words). Accuracy % = round(WCPM / Total Read &times; 100).'
          : 'Score = seconds to name all 50 ' + escHtml(ranType) + ' (lower is faster). Count errors separately. With more than 5 errors, read the score with care.'));
    var sheetRanStop = k === 'RAN' ? ranStopSeconds(o.stopAtS) : 0;
    if (sheetRanStop) {
      var stopWords = sheetRanStop % 60 === 0 ? ((sheetRanStop / 60) + (sheetRanStop === 60 ? ' minute' : ' minutes')) : (sheetRanStop + ' seconds');
      timerCue = 'Stopwatch, stop at ' + stopWords + ' if not done';
      scoreFormula += ' If the student is not done at ' + stopWords + ', stop and mark the last item named. Score = items named correctly &times; 60 &divide; seconds (items per minute, stopped early); keep it apart from seconds scores.';
    }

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
      '.stim-pic{padding:5px 4px}',
      '.stim-pic svg{display:block;width:44px;height:44px;margin:0 auto;forced-color-adjust:none;background:#fff}',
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
      + '  <p class="cbm-dir"><strong>Directions:</strong> ' + escHtml(literacyDirections(meta, 'studentDirections', ranType)) + '</p>\n'
      + '  ' + studentBody + '\n'
      + '</section>\n'
      + '<section class="cbm-page cbm-examiner" data-cbm-page="examiner" data-cbm-kind="' + escHtml(k) + '" data-cbm-grade="' + escHtml(resolved.grade) + '" data-cbm-form="' + escHtml(resolved.form) + '">\n'
      + '  <p class="ex-keep">For the examiner only — keep away from the student</p>\n'
      + '  <div class="cbm-hdr"><h2>' + escHtml(examinerTitle) + '</h2><span class="cbm-badge">' + escHtml(meta.unitLabel) + '</span></div>\n'
      + '  <div class="cbm-fields"><div class="cbm-field">Student Code: ' + escHtml(learnerLabel) + '</div><div class="cbm-field">Examiner: ' + escHtml(examinerLabel) + '</div><div class="cbm-field">Session date: ' + escHtml(dateLabel) + '</div></div>\n'
      + '  <p class="ex-cue">' + timerCue + '</p>\n'
      + '  <p class="cbm-dir"><strong>Administration:</strong> ' + escHtml(literacyDirections(meta, 'examinerDirections', ranType)) + '</p>\n'
      + '  <table class="ex-table" aria-label="Examiner scoring stimulus with cumulative counts"><thead><tr><th scope="col">Line</th><th scope="col">' + (k === 'RAN' ? 'Items (slash each one missed)' : 'Stimulus (note miscues above or slash)') + '</th><th scope="col">' + escHtml(cumLabel) + '</th></tr></thead><tbody>' + examinerRows + '</tbody></table>\n'
      + (k === 'RAN' ? '' : '  <div class="ex-legend" aria-label="Running-record miscue legend"><span>&#10003; = Correct</span><span>&#10007; = Substitution</span><span>&mdash; = Omission</span><span>^ = Insertion</span><span>SC = Self-Correction (no error)</span><span>T = Told (3s hesitation)</span></div>\n'
      + '  <div class="ex-tally" aria-label="Running-record miscue tally boxes">'
      + '<div class="ex-box"><b>Substitutions</b></div>'
      + '<div class="ex-box"><b>Omissions</b></div>'
      + '<div class="ex-box"><b>Insertions</b></div>'
      + '<div class="ex-box"><b>Self-Corrections</b></div>'
      + '<div class="ex-box"><b>Told (3s)</b></div>'
      + '</div>\n')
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
    var filename = 'cbm-' + k.toLowerCase() + '-' + (RAN_TYPES.indexOf(ranType) >= 0 ? ranType + '-' : '') + 'g' + gradeSlug + '-' + resolved.form + '-examiner-sheet.html';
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
    if (attempted === 0 && k === 'RAN') {
      if (ranStopSeconds(o.stopAtS) && Number(o.elapsedS) >= ranStopSeconds(o.stopAtS)) throw new Error(RAN_NEEDS_LAST);
      attempted = totalCount;
    }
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
    var ranStopAt = k === 'RAN' ? ranStopSeconds(o.stopAtS) : 0;
    var ranStoppedEarly = !!(ranStopAt && hasElapsed && elapsedS >= ranStopAt && attempted < totalCount);
    var ranUnfinished = k === 'RAN' && !ranStoppedEarly && attempted < totalCount;
    var outMeasure = ranStoppedEarly ? RAN_STOPPED_MEASURE : meta.measure;
    var outUnit = ranStoppedEarly ? RAN_STOPPED_UNIT : meta.scoreUnit;
    var outUnitLabel = ranStoppedEarly ? RAN_STOPPED_UNIT_LABEL : meta.unitLabel;
    var outTimeLimitS = ranStoppedEarly ? ranStopAt : meta.timeLimitS;
    if (ranStoppedEarly) {
      scoreVal = Math.round((correct * 60) / Math.max(1, elapsedS));
      flags.push('ran_set_time'); // not 'stopped_early': that note says there is no score
    } else if (k === 'RAN' && attempted < totalCount) {
      noScoreReason = 'stopped_early';
    } else if (k === 'RAN') {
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
    var manyErrors = scoreVal !== null && ranManyErrors(k, errors, attempted);
    if (manyErrors) flags.push('ran_many_errors');

    var gradeSlug = (function(_v,_fb){var _s=String(_v||"").trim();if(!_s)return _fb;var _o="";try{_o=_s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}_-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,48);}catch(_){_o=_s.toLowerCase().replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,48);}if(_o&&!/^[_-]+$/.test(_o))return _o;var _h=2166136261;for(var _i=0;_i<_s.length;_i++){_h^=_s.charCodeAt(_i);_h=((_h*16777619)>>>0);}return (_fb||"id")+"-"+_h.toString(36);})(resolved.grade,'grade');
    var ranType = k === 'RAN' && RAN_TYPES.indexOf(text(resolved.data.type)) >= 0 ? text(resolved.data.type) : '';
    var packetId = 'cbm-' + k.toLowerCase() + '-' + (ranType ? ranType + '-' : '') + 'g' + gradeSlug;
    var packetVersion = 'cbm-1';
    var learner = codeName(o.learner || '') || 'Student';
    var examiner = text(o.examiner).replace(/\s+/g, ' ').trim().slice(0, 60);
    var startedLocal = cbmLocalIso(o.date);
    var finishedLocal = startedLocal;
    var durationMs = elapsedS * 1000;
    var sessionId = 'cbm-' + fnv([packetId, resolved.form, learner, startedLocal, attempted, errors, elapsedS, sub, om, ins, sc].join('|'));
    var title = k === 'ORF' ? (resolved.data.title + ' (ORF Form ' + resolved.form + ')') : (meta.name + (ranType ? ', ' + ranType : '') + ', Grade ' + resolved.grade + ', Form ' + resolved.form);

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
      responses: [ranUnfinished ? (correct + ' items named correctly') : (String(scoreVal != null ? scoreVal : correct) + ' ' + outUnitLabel)],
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
        measure: outMeasure,
        score: scoreVal,
        scoreUnit: outUnit,
        itemsCorrect: correct,
        itemsAttempted: attempted,
        timeLimitS: outTimeLimitS,
        elapsedS: elapsedS,
        completion: ranUnfinished ? 'ended_early' : (outTimeLimitS && elapsedS >= outTimeLimitS ? 'time' : 'complete'),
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
        unit: outUnit,
        unitLabel: outUnitLabel,
        correct: correct,
        errors: errors,
        attempted: attempted,
        accuracyPct: accuracyPct,
        elapsedS: elapsedS,
        prorated: prorated,
        stoppedEarly: ranStoppedEarly,
        manyErrors: manyErrors,
        noScoreReason: noScoreReason,
        wwr: wwrCount != null ? wwrCount : 0,
        missedItemsCount: cleanMissedItems.length,
      },
    };
  }

  var api = Object.freeze({ VERSION: VERSION, MEASURES: MEASURES, formTitle: formTitle, sampleFor: sampleFor, lessonFromMathForm: lessonFromMathForm, lessonFromMathProblems: lessonFromMathProblems, parseProblems: parseProblems, buildCheckPacket: buildCheckPacket,
    readyTimeLine: readyTimeLine, directionsFor: directionsFor, CHECK_DIRECTIONS_14_LANGS: CHECK_DIRECTIONS_14_LANGS, localizedDirectionsFor: localizedDirectionsFor, withManifest: withManifest,
    codeName: codeName, withCodeName: withCodeName,
    LITERACY_CBM_KINDS: LITERACY_CBM_KINDS, RAN_TYPE_FOR_GRADE: RAN_TYPE_FOR_GRADE, listLiteracyCbmForms: listLiteracyCbmForms, resolveLiteracyCbmForm: resolveLiteracyCbmForm,
    getLiteracyCbmFormData: getLiteracyCbmFormData, scoreLiteracyCbmTapState: scoreLiteracyCbmTapState,
    buildLiteracyCbmExaminerHtml: buildLiteracyCbmExaminerHtml, buildLiteracyCbmResultJson: buildLiteracyCbmResultJson });
  if (root && typeof root === 'object') {
    root.AlloPacketChecks = api;
    root.AlloPacketCheckBuilder = api;
  }
  if (typeof module === 'object' && module && module.exports) module.exports = api;
})(typeof window === 'object' && window ? window : (typeof globalThis === 'object' && globalThis ? globalThis : null));
