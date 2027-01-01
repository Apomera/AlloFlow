// AlloFlow math fact practice: makes a PRACTICE file (feedback on every fact, more than one try) for
// learning math facts, by one of two well-known ways to practice them:
//   cover, copy, compare (activity math_ccc), and
//   rehearsal with known facts (activity math_rehearsal), modelled on incremental rehearsal.
// No AI and no app. One plain script for a browser page (window.AlloPacketMathPractice) and for node
// (module.exports). It calls nothing on the network and reads no clock: the same choices give the
// same bytes. It is a sibling of packet_check_builder.js, which makes checks; nothing made here is a
// check, and its results are practice results.
//
// The file itself is made by the take-home loader (AlloWordSoundsTakeHome.buildHtml). Each fact is
// written by the loader's math check adapter (math_computation prepare), so "7 × 8" reads the same
// in a practice file and in a check, and each card then goes through its own practice adapter's
// prepare (word_sounds_take_home/check_adapters/math_ccc.js, math_rehearsal.js): an allowlist.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-math-practice-builder/0.1.0';
  var LESSON_SCHEMA = 'alloflow-take-home-lesson/v2';
  var PLAYER = 'alloflow-word-sounds-take-home/2';
  var MAX_FACTS = 30;        // facts in one file (cover, copy, compare) or in one list
  var MAX_NUMBER = 999;      // each number in a fact the teacher types
  var MAX_ANSWER = 9999;
  var MAX_NEW = 3;           // new facts in one rehearsal file
  var MIN_KNOWN = 3;         // known facts a rehearsal file needs
  var STEPS = 3;             // times a new fact is asked in its own run
  // short: the end of a file's title, so that a set's two kinds of file never save results under the same name.
  var METHODS = Object.freeze({
    ccc: Object.freeze({ activity: 'math_ccc', name: 'Cover, copy, compare', short: 'cover, copy, compare' }),
    rehearsal: Object.freeze({ activity: 'math_rehearsal', name: 'Rehearsal with known facts', short: 'new and known facts' }),
  });
  var OPS = Object.assign(Object.create(null), { add: 'add', '+': 'add', sub: 'sub', '-': 'sub', mul: 'mul', x: 'mul', X: 'mul', '*': 'mul', div: 'div', '/': 'div', ':': 'div' });
  OPS[String.fromCharCode(0x2212)] = 'sub'; OPS[String.fromCharCode(0x2013)] = 'sub'; OPS[String.fromCharCode(0x2014)] = 'sub';
  OPS[String.fromCharCode(0xD7)] = 'mul'; OPS[String.fromCharCode(0xB7)] = 'mul'; OPS[String.fromCharCode(0x22C5)] = 'mul';
  OPS[String.fromCharCode(0xF7)] = 'div';
  Object.freeze(OPS);
  var OP_NAMES = Object.freeze(Object.assign(Object.create(null), { add: 'Addition', sub: 'Subtraction', mul: 'Multiplication', div: 'Division' }));

  function text(value) {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') return String(value);
    try { return String(value); } catch (_) { return ''; }
  }
  function own(object, key) { return !!object && Object.prototype.hasOwnProperty.call(object, key); }
  function fnv(value) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < value.length; i++) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function range(from, to) { var out = []; for (var n = from; n <= to; n++) out.push(n); return out; }
  function fact(a, b, op) { return { a: a, b: b, op: op }; }
  function keyOf(f) {
    if (!f || typeof f !== 'object') return '';
    if (f.allowExtended && f.word != null) return 'ext:' + text(f.word) + '=' + text(f.answer);
    return text(f.op) + ':' + text(f.a) + ':' + text(f.b);
  }
  // The same fact with its two numbers swapped (3 + 7 for 7 + 3). Only + and × have one.
  function turnaround(f) {
    if (!f || typeof f !== 'object' || (f.allowExtended && f.word != null)) return null;
    return f.op === 'add' || f.op === 'mul' ? fact(f.b, f.a, f.op) : null;
  }
  // Expand a list of arithmetic facts into interleaved Fact-Family / Inverse Rehearsal items
  // (e.g. 7 x 8 -> 7 x 8, 8 x 7, 56 / 7, 56 / 8; 7 + 5 -> 7 + 5, 5 + 7, 12 - 7, 12 - 5).
  function expandFactFamily(facts, opts) {
    var o = opts || {};
    var limit = Number(o.max) > 0 ? Math.min(MAX_FACTS, Math.floor(Number(o.max))) : MAX_FACTS;
    var groups = (Array.isArray(facts) ? facts : []).map(function (f) {
      if (!f || typeof f !== 'object' || f.allowExtended) return f ? [f] : [];
      var a = f.a, b = f.b, op = f.op, ans = answerOf(f), fam = [fact(a, b, op)];
      if (op === 'add') {
        if (a !== b) fam.push(fact(b, a, 'add'));
        if (ans <= MAX_NUMBER) {
          fam.push(fact(ans, a, 'sub'));
          if (a !== b) fam.push(fact(ans, b, 'sub'));
        }
      } else if (op === 'sub' && ans >= 0) {
        if (ans !== b) fam.push(fact(a, ans, 'sub'));
        fam.push(fact(b, ans, 'add'));
        if (ans !== b) fam.push(fact(ans, b, 'add'));
      } else if (op === 'mul') {
        if (a !== b) fam.push(fact(b, a, 'mul'));
        if (ans <= MAX_NUMBER && a > 0 && b > 0) {
          fam.push(fact(ans, a, 'div'));
          if (a !== b) fam.push(fact(ans, b, 'div'));
        }
      } else if (op === 'div' && b > 0 && Number.isSafeInteger(ans)) {
        if (ans > 0 && ans !== b) fam.push(fact(a, ans, 'div'));
        if (b * ans <= MAX_ANSWER) {
          fam.push(fact(b, ans, 'mul'));
          if (ans !== b) fam.push(fact(ans, b, 'mul'));
        }
      }
      return fam;
    });
    var out = [], seen = Object.create(null);
    for (var round = 0; round < 4 && out.length < limit; round++) {
      for (var gi = 0; gi < groups.length && out.length < limit; gi++) {
        var cand = groups[gi][round];
        if (!cand) continue;
        var k = keyOf(cand);
        if (seen[k]) continue;
        seen[k] = true;
        out.push(cand);
      }
    }
    return out;
  }
  // The other take-away of the same fact family (7 − 3 for 7 − 4; 56 ÷ 7 for 56 ÷ 8). Only − and ÷ have one; a fact
  // that is its own (8 − 4, 0 ÷ 5) has none. Used only for which facts the teaching order counts as known (knownByOrder):
  // a student who knows 14 ÷ 2 = 7 knows the fact family of 14 ÷ 7. 2026-11-13.
  function related(f) {
    if (!f || typeof f !== 'object') return null;
    if (f.op === 'sub') return typeof f.a === 'number' && typeof f.b === 'number' && f.a - f.b !== f.b ? fact(f.a, f.a - f.b, 'sub') : null;
    if (f.op === 'div') return typeof f.a === 'number' && typeof f.b === 'number' && f.a > 0 && f.b > 0 && f.a % f.b === 0 && f.a / f.b !== f.b ? fact(f.a, f.a / f.b, 'div') : null;
    return null;
  }
  // A fixed mix of a list: the same seed text gives the same order (xorshift32 seeded by FNV-1a).
  function mixed(list, seed) {
    var s = parseInt(fnv(seed), 16) || 1;
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      var j = s % (i + 1);
      var t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  // The fact families, in a common teaching order: easier facts and strategies first. This is common
  // practice, not a standard. Addition: + 0 and + 1, doubles, make 10, near doubles, then the rest.
  // Multiplication: × 2, × 10, × 5, × 1 and × 0, squares, × 3, × 4, × 9, × 6, × 7, × 8.
  // A fact may be in two families (1 + 1 is + 1 and a double); each family lists the facts a teacher
  // expects under its name. line: what the maker page says about it.
  var FAMILIES = (function () {
    var rows = [];
    // title: what a file of the set is called ("× 7 facts"); two sets read better with a title of their own.
    var add = function (id, name, line, facts, title) { rows.push({ id: id, op: 'add', name: name, title: title || name + ' facts', line: line, facts: facts }); };
    var mul = function (id, name, line, facts, title) { rows.push({ id: id, op: 'mul', name: name, title: title || name + ' facts', line: line, facts: facts }); };
    add('add-0-1', '+ 0 and + 1', 'Adding 0 or 1, like 6 + 0 and 6 + 1.', range(0, 9).map(function (n) { return fact(n, 0, 'add'); }).concat(range(0, 9).map(function (n) { return fact(n, 1, 'add'); })));
    add('add-doubles', 'Doubles', 'A number plus itself, 1 + 1 to 9 + 9.', range(1, 9).map(function (n) { return fact(n, n, 'add'); }));
    add('add-make-10', 'Make 10', 'Two numbers that make 10, 1 + 9 to 9 + 1.', range(1, 9).map(function (n) { return fact(n, 10 - n, 'add'); }));
    add('add-near-doubles', 'Near doubles', 'A double and one more, 1 + 2 to 8 + 9.', range(1, 8).map(function (n) { return fact(n, n + 1, 'add'); }));
    // The rest: two numbers from 2 to 9, smaller one first, that are not a double, do not make 10 and are not a near double.
    var rest = [];
    range(2, 9).forEach(function (a) { range(a + 1, 9).forEach(function (b) { if (a + b !== 10 && b !== a + 1) rest.push(fact(a, b, 'add')); }); });
    add('add-rest', 'The rest, up to 9 + 9', 'The other facts with two numbers from 2 to 9, like 4 + 8.', rest, 'Addition facts to 9 + 9');
    var times = function (n) { return range(1, 10).map(function (k) { return fact(n, k, 'mul'); }); };
    var x = String.fromCharCode(0xD7);
    mul('mul-2', x + ' 2', '2 ' + x + ' 1 to 2 ' + x + ' 10.', times(2));
    mul('mul-10', x + ' 10', '10 ' + x + ' 1 to 10 ' + x + ' 10.', times(10));
    mul('mul-5', x + ' 5', '5 ' + x + ' 1 to 5 ' + x + ' 10.', times(5));
    mul('mul-1-0', x + ' 1 and ' + x + ' 0', '1 ' + x + ' 1 to 1 ' + x + ' 10, and 0 ' + x + ' 1 to 0 ' + x + ' 10.', times(1).concat(times(0)));
    mul('mul-squares', 'Squares', 'A number times itself, 1 ' + x + ' 1 to 10 ' + x + ' 10.', range(1, 10).map(function (n) { return fact(n, n, 'mul'); }), 'Square facts');
    [3, 4, 9, 6, 7, 8].forEach(function (n) { mul('mul-' + n, x + ' ' + n, n + ' ' + x + ' 1 to ' + n + ' ' + x + ' 10.', times(n)); });
    // 2026-11-13 (owner-approved): subtraction and division, as the related facts of the sets above, in the same
    // order: each subtraction set takes apart the addition set of the same name (7 + 3 = 10 gives 10 − 3 and 10 − 7),
    // each division set undoes a multiplication set (2 × 7 = 14 gives 14 ÷ 2). The app's Math Fluency practice sets are
    // "within 10" and "within 20" for subtraction and "facts through 10" for division: the last two subtraction sets are
    // within 10 and within 20, and the division sets together are every fact to 100 ÷ 10. Titles name the operation
    // where a set's name is the same as an addition or multiplication set's, so results files never share a name.
    var minus = String.fromCharCode(0x2212), divide = String.fromCharCode(0xF7);
    var sub = function (id, name, line, facts, title) { rows.push({ id: id, op: 'sub', name: name, title: title || name + ' facts', line: line, facts: facts }); };
    var div = function (id, name, line, facts, title) { rows.push({ id: id, op: 'div', name: name, title: title || name + ' facts', line: line, facts: facts }); };
    sub('sub-0-1', minus + ' 0 and ' + minus + ' 1', 'Taking away 0 or 1, like 6 ' + minus + ' 0 and 7 ' + minus + ' 1.',
      range(0, 9).map(function (n) { return fact(n, 0, 'sub'); }).concat(range(1, 10).map(function (n) { return fact(n, 1, 'sub'); })));
    sub('sub-doubles', 'Doubles', 'A double taken apart, 2 ' + minus + ' 1 to 18 ' + minus + ' 9.', range(1, 9).map(function (n) { return fact(2 * n, n, 'sub'); }), 'Subtraction doubles facts');
    sub('sub-from-10', 'From 10', 'Taking away from 10, 10 ' + minus + ' 1 to 10 ' + minus + ' 9.', range(1, 9).map(function (n) { return fact(10, n, 'sub'); }), 'Facts from 10');
    var nearDown = [];
    range(1, 8).forEach(function (n) { nearDown.push(fact(2 * n + 1, n, 'sub'), fact(2 * n + 1, n + 1, 'sub')); });
    sub('sub-near-doubles', 'Near doubles', 'A near double taken apart, like 7 ' + minus + ' 3 and 7 ' + minus + ' 4.', nearDown, 'Subtraction near doubles facts');
    // The rest: the two take-aways of each fact of "The rest, up to 9 + 9" (4 + 8 = 12 gives 12 − 4 and 12 − 8), split at 10.
    var restDown = function (low) {
      var out = [];
      rest.filter(function (f) { return low ? f.a + f.b < 10 : f.a + f.b > 10; }).forEach(function (f) { out.push(fact(f.a + f.b, f.a, 'sub'), fact(f.a + f.b, f.b, 'sub')); });
      return out.sort(function (p, q) { return p.a - q.a || p.b - q.b; });
    };
    sub('sub-rest-10', 'The rest, within 10', 'The other facts from numbers up to 10, like 8 ' + minus + ' 3.', restDown(true), 'Subtraction facts within 10');
    sub('sub-rest-20', 'The rest, within 20', 'The other facts from 11 to 16, like 13 ' + minus + ' 5.', restDown(false), 'Subtraction facts within 20');
    var over = function (n) { return range(1, 10).map(function (k) { return fact(n * k, n, 'div'); }); };
    div('div-2', divide + ' 2', '2 ' + divide + ' 2 to 20 ' + divide + ' 2.', over(2));
    div('div-10', divide + ' 10', '10 ' + divide + ' 10 to 100 ' + divide + ' 10.', over(10));
    div('div-5', divide + ' 5', '5 ' + divide + ' 5 to 50 ' + divide + ' 5.', over(5));
    div('div-1-0', divide + ' 1 and 0 ' + divide, '1 ' + divide + ' 1 to 10 ' + divide + ' 1, and 0 ' + divide + ' 1 to 0 ' + divide + ' 10.',
      range(1, 10).map(function (k) { return fact(k, 1, 'div'); }).concat(range(1, 10).map(function (k) { return fact(0, k, 'div'); })));
    div('div-squares', 'Squares', 'A square divided by its number, 1 ' + divide + ' 1 to 100 ' + divide + ' 10.', range(1, 10).map(function (n) { return fact(n * n, n, 'div'); }), 'Division square facts');
    [3, 4, 9, 6, 7, 8].forEach(function (n) { div('div-' + n, divide + ' ' + n, n + ' ' + divide + ' ' + n + ' to ' + (10 * n) + ' ' + divide + ' ' + n + '.', over(n)); });
    return rows;
  })();
  var ORDER = Object.create(null);
  ['add', 'sub', 'mul', 'div'].forEach(function (op) { ORDER[op] = Object.freeze(FAMILIES.filter(function (f) { return f.op === op; }).map(function (f) { return f.id; })); });
  Object.freeze(ORDER);
  function family(id) {
    for (var i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === id) return FAMILIES[i];
    return null;
  }
  // The families that come before this one in the order of its operation, the nearest first.
  function earlier(fam) { var list = ORDER[fam.op]; return list.slice(0, list.indexOf(fam.id)).reverse().map(family); }
  function copyFamily(f) { return { id: f.id, op: f.op, opName: OP_NAMES[f.op], name: f.name, title: f.title, line: f.line, facts: f.facts.map(function (g) { return fact(g.a, g.b, g.op); }) }; }

  function gcdInt(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function cleanExtendedAnswer(raw) {
    var s = text(raw).replace(/\u2212/g, '-').replace(/\s+/g, '').trim();
    if (!s) return '';
    var fm = /^(-?\d+)\/([1-9]\d*)$/.exec(s);
    if (fm && Math.abs(Number(fm[1])) <= 99999999 && Number(fm[2]) <= 999999) {
      return String(Number(fm[1])) + '/' + String(Number(fm[2]));
    }
    if (/^-?(?:\d+(?:\.\d{1,6})?|\.\d{1,6})$/.test(s) && isFinite(Number(s)) && Math.abs(Number(s)) <= 99999999) {
      return String(Number(s));
    }
    return '';
  }
  function formatExtendedExpr(raw) {
    return text(raw).replace(/\s+/g, ' ').trim()
      .replace(/(^|[\s(])[-\u2013\u2014](?=\s|\d|\()/g, '$1\u2212')
      .replace(/([\d)_a-zA-Z])\s*[-\u2013\u2014]\s*(?=[\d(_a-zA-Z])/g, '$1 \u2212 ')
      .replace(/([\d)_])\s*[xX*\u00B7\u22C5]\s*(?=[\d(_])/g, '$1 \u00D7 ')
      .replace(/([\d)_])\s*:\s*(?=[\d(_])/g, '$1 \u00F7 ');
  }
  function isTerminatingFrac(num, den) {
    if (!Number.isSafeInteger(num) || !Number.isSafeInteger(den) || den === 0) return false;
    var g = gcdInt(num, den);
    var d = Math.abs(den / g);
    while (d % 2 === 0) d /= 2;
    while (d % 5 === 0) d /= 5;
    return d === 1;
  }
  function evalExtendedFact(clean) {
    clean = text(clean).replace(/^([-\u2212\u2013\u2014])\s+(?=\d|\.)/, '-');
    // 1. Piped expression | answer (supports any 1-step equation, fraction, decimal, or signed problem)
    if (clean.indexOf('|') >= 0) {
      var pp = clean.split('|');
      if (pp.length !== 2) return null;
      var lhs = formatExtendedExpr(pp[0]);
      var ans = cleanExtendedAnswer(pp[1]);
      if (!lhs || lhs.length > 40 || !ans) return null;
      return { word: lhs, answer: ans, allowExtended: true };
    }
    // 2. Simple 1-step equations without pipe: "x + 7 = 15", "7 + x = 15", "x - 4 = 9", "15 - x = 8", "3x = 24", "x / 4 = 6", "7 * __ = 56"
    var eqM = /^([a-z]|_{2,})\s*([+\-\u2212])\s*(\d+(?:\.\d+)?)\s*=\s*([-\u2212]?\d+(?:\.\d+)?)$/i.exec(clean);
    if (eqM) {
      var eop = eqM[2] === '+' ? '+' : '-', eb = Number(eqM[3]), er = Number(eqM[4].replace('\u2212', '-'));
      var eAns = eop === '+' ? er - eb : er + eb;
      if (isFinite(eAns)) return { word: formatExtendedExpr(clean), answer: String(Math.round(eAns * 1e6) / 1e6), allowExtended: true };
    }
    var revEqM = /^([-\u2212]?\d+(?:\.\d+)?)\s*([+\-\u2212])\s*([a-z]|_{2,})\s*=\s*([-\u2212]?\d+(?:\.\d+)?)$/i.exec(clean);
    if (revEqM) {
      var rop = revEqM[2] === '+' ? '+' : '-', ra = Number(revEqM[1].replace('\u2212', '-')), rr = Number(revEqM[4].replace('\u2212', '-'));
      var rAns = rop === '+' ? rr - ra : ra - rr;
      if (isFinite(rAns)) return { word: formatExtendedExpr(clean), answer: String(Math.round(rAns * 1e6) / 1e6), allowExtended: true };
    }
    var divEqM = /^([a-z]|_{2,})\s*[/\u00F7:]\s*([-\u2212]?\d+(?:\.\d+)?)\s*=\s*([-\u2212]?\d+(?:\.\d+)?)$/i.exec(clean);
    if (divEqM) {
      var da = Number(divEqM[2].replace('\u2212', '-')), dr = Number(divEqM[3].replace('\u2212', '-'));
      if (da !== 0 && isFinite(dr * da)) return { word: formatExtendedExpr(clean), answer: String(Math.round(dr * da * 1e6) / 1e6), allowExtended: true };
    }
    var coefM = /^([-\u2212]?\d+)\s*\*?\s*([a-z])\s*=\s*([-\u2212]?\d+)$/i.exec(clean);
    if (coefM) {
      var ca = Number(coefM[1].replace('\u2212', '-')), cr = Number(coefM[3].replace('\u2212', '-'));
      if (ca !== 0 && cr % ca === 0) return { word: formatExtendedExpr(clean), answer: String(cr / ca), allowExtended: true };
    }
    var blankMulM = /^(\d+)\s*[xX*\u00D7]\s*_{2,}\s*=\s*(\d+)$/.exec(clean);
    if (blankMulM) {
      var bmA = Number(blankMulM[1]), bmR = Number(blankMulM[2]);
      if (bmA > 0 && bmR % bmA === 0) return { word: bmA + ' \u00D7 __ = ' + bmR, answer: String(bmR / bmA), allowExtended: true };
    }
    var blankMulRevM = /^_{2,}\s*[xX*\u00D7]\s*(\d+)\s*=\s*(\d+)$/.exec(clean);
    if (blankMulRevM) {
      var bmrB = Number(blankMulRevM[1]), bmrR = Number(blankMulRevM[2]);
      if (bmrB > 0 && bmrR % bmrB === 0) return { word: '__ \u00D7 ' + bmrB + ' = ' + bmrR, answer: String(bmrR / bmrB), allowExtended: true };
    }
    var powM = /^(\d+)\s*\^\s*([0-6])$/.exec(clean);
    if (powM) {
      var pb = Number(powM[1]), pe = Number(powM[2]);
      if (pb <= 20) {
        var pv = Math.pow(pb, pe);
        if (Number.isSafeInteger(pv) && pv <= 99999999) return { word: pb + '^' + pe, answer: String(pv), allowExtended: true };
      }
    }
    // 3. Fraction binary arithmetic: "1/2 + 1/4", "3/4 - 1/4", "2/3 * 3/4", "3/4 / 1/2"
    var frM = /^([-\u2212]?\d+)\/([1-9]\d*)\s*([+\-\u2212\u00D7xX*\u00F7/])\s*([-\u2212]?\d+)\/([1-9]\d*)$/.exec(clean);
    if (frM) {
      var n1 = Number(frM[1].replace('\u2212', '-')), d1 = Number(frM[2]);
      var n2 = Number(frM[4].replace('\u2212', '-')), d2 = Number(frM[5]);
      var fop = OPS[frM[3]], rn = 0, rd = 1;
      if (fop === 'add') { rn = n1 * d2 + n2 * d1; rd = d1 * d2; }
      else if (fop === 'sub') { rn = n1 * d2 - n2 * d1; rd = d1 * d2; }
      else if (fop === 'mul') { rn = n1 * n2; rd = d1 * d2; }
      else if (fop === 'div' && n2 !== 0) { rn = n1 * d2; rd = d1 * n2; }
      else return null;
      if (rd < 0) { rn = -rn; rd = -rd; }
      var g = gcdInt(rn, rd); rn /= g; rd /= g;
      var fSym = fop === 'add' ? '+' : fop === 'sub' ? '\u2212' : fop === 'mul' ? '\u00D7' : '\u00F7';
      return { word: String(n1).replace('-', '\u2212') + '/' + d1 + ' ' + fSym + ' ' + String(n2).replace('-', '\u2212') + '/' + d2, answer: rd === 1 ? String(rn) : (rn + '/' + rd), allowExtended: true };
    }
    // 4. Signed or decimal or 4-digit binary arithmetic: "-6 + 9", "3 - 10", "1.5 + 2.25", "1250 + 450"
    var sdM = /^([-\u2212]?\d+(?:\.\d{1,4})?)\s*([+\-\u2212\u00D7xX*\u00F7/:])\s*\(?([-\u2212]?\d+(?:\.\d{1,4})?)\)?$/.exec(clean);
    if (sdM) {
      var sa = Number(sdM[1].replace('\u2212', '-')), sb = Number(sdM[3].replace('\u2212', '-')), sop = OPS[sdM[2]];
      if (!sop || Math.abs(sa) > 9999 || Math.abs(sb) > 9999) return null;
      if (sop === 'div' && sb === 0) return null;
      var sAnsStr = '';
      if (sop === 'div' && Number.isSafeInteger(sa) && Number.isSafeInteger(sb) && !isTerminatingFrac(sa, sb)) {
        var dn = sb < 0 ? -sa : sa, dd = Math.abs(sb);
        var dg = gcdInt(dn, dd);
        dn /= dg; dd /= dg;
        sAnsStr = dd === 1 ? String(dn) : (dn + '/' + dd);
      } else {
        var sAns = sop === 'add' ? sa + sb : sop === 'sub' ? sa - sb : sop === 'mul' ? sa * sb : sa / sb;
        sAns = Math.round(sAns * 1e6) / 1e6;
        if (!isFinite(sAns) || Math.abs(sAns) > 99999999) return null;
        sAnsStr = String(sAns);
      }
      var sSym = sop === 'add' ? '+' : sop === 'sub' ? '\u2212' : sop === 'mul' ? '\u00D7' : '\u00F7';
      var bDisp = sb < 0 ? ('(' + String(sb).replace('-', '\u2212') + ')') : String(sb);
      return { word: String(sa).replace('-', '\u2212') + ' ' + sSym + ' ' + bDisp, answer: sAnsStr, allowExtended: true };
    }
    return null;
  }

  // One fact of a teacher's list -> { a, b, op } (or extended { word, answer, allowExtended: true }), or an Error with a plain reason.
  function checkFact(raw, n, opts) {
    var p = raw && typeof raw === 'object' ? raw : {};
    var ext = !!(opts && opts.allowExtended === true);
    var fail = function (reason) { throw new Error('Fact ' + n + ': ' + reason); };
    if (ext && p.allowExtended && p.word != null) {
      var w = text(p.word).replace(/\s+/g, ' ').trim();
      var aClean = cleanExtendedAnswer(p.answer);
      if (!w || w.length > 40) fail('the expression must be 1 to 40 characters.');
      if (!aClean) fail('the answer must be a whole number, signed integer, decimal, or fraction.');
      return { word: w, answer: aClean, allowExtended: true };
    }
    var maxN = ext ? 9999 : MAX_NUMBER;
    var maxA = ext ? 99999999 : MAX_ANSWER;
    var whole = function (v) {
      if (v == null || typeof v === 'boolean' || typeof v === 'symbol' || typeof v === 'object') return false;
      if (typeof v === 'string' && !v.trim()) return false;
      var num = Number(v);
      return Number.isSafeInteger(num) && (ext ? Math.abs(num) <= maxN : (num >= 0 && num <= maxN));
    };
    if (!whole(p.a) || !whole(p.b)) fail('both numbers must be whole numbers from 0 to ' + maxN + '.');
    var op = own(OPS, text(p.op)) ? OPS[text(p.op)] : '';
    if (!op) fail('the operation must be +, -, x or /.');
    var a = Number(p.a), b = Number(p.b);
    var answer = op === 'add' ? a + b : op === 'sub' ? a - b : op === 'mul' ? a * b : b === 0 ? NaN : a / b;
    if (op === 'div' && b === 0) fail('it divides by 0.');
    if (op === 'div' && a % b !== 0) fail('it does not come out even. Use a division with no remainder.');
    if (!ext && answer < 0) fail('the answer is below 0.');
    if (Math.abs(answer) > maxA) fail('the answer is more than ' + maxA + '.');
    if (ext && (a < 0 || b < 0 || answer < 0 || a > MAX_NUMBER || b > MAX_NUMBER || answer > MAX_ANSWER)) {
      var sym = op === 'add' ? '+' : op === 'sub' ? '\u2212' : op === 'mul' ? '\u00D7' : '\u00F7';
      var bStr = b < 0 ? ('(' + String(b).replace('-', '\u2212') + ')') : String(b);
      return { word: String(a).replace('-', '\u2212') + ' ' + sym + ' ' + bStr, answer: String(answer), allowExtended: true };
    }
    return fact(a, b, op);
  }
  // "7 x 8, 6+7; 12 - 5" -> [{ a, b, op }]. For a plain text box and the command line.
  // Also tolerates real-world pasted worksheets: BOM, leading numbering/bullets, trailing blank = / = ? / = ___, and Word/Docs dashes or middle dots.
  function cleanFactLine(raw, ext) {
    var s = text(raw).replace(/^\uFEFF/, '').trim();
    if (ext) {
      s = s.replace(/^(?:\(\d{1,3}\)|\d{1,3}[.)]|[\u2022\u25CF\u25CB\u25AA\u2023\u2043*])\s+/, '')
        .replace(/^[\u2013\u2014-]\s+(?![\d.(a-zA-Z])/, '');
    } else {
      s = s.replace(/^(?:\(\d{1,3}\)|\d{1,3}[.)]|[\u2022\u25CF\u25CB\u25AA\u2023\u2043*\u2013\u2014-])\s+/, '');
    }
    return s.replace(/\s*=\s*(?:\?|_+|[\u25A1\u2B1C])?$/, '').trim();
  }
  var MAX_PARSE_CHARS = 65536;
  function parseFacts(value, opts) {
    var ext = !!(opts && opts.allowExtended === true);
    var raw = text(value).replace(/^\uFEFF/, '');
    if (raw.length > MAX_PARSE_CHARS) throw new Error('That list is too long to read at once. Paste ' + MAX_FACTS + ' facts or fewer.');
    var shape = new RegExp('^(\\d+)\\s*([-+xX*/:' + String.fromCharCode(0x2212, 0x2013, 0x2014, 0xD7, 0xB7, 0x22C5, 0xF7) + '])\\s*(\\d+)(?:\\s*=\\s*(\\d+))?$');
    return raw.split(/[,;\n]+/).map(function (part) { return part.trim(); }).filter(Boolean).map(function (part, i) {
      var clean = cleanFactLine(part, ext);
      var m = shape.exec(clean);
      if (m && (!ext || (Number(m[1]) <= MAX_NUMBER && Number(m[3]) <= MAX_NUMBER))) {
        try {
          var f = checkFact({ a: Number(m[1]), b: Number(m[3]), op: OPS[m[2]] }, i + 1, opts);
          if (m[4] != null && Number(m[4]) !== answerOf(f)) throw new Error('Fact ' + (i + 1) + ': ' + clean + ' is not right. The answer is ' + answerOf(f) + '.');
          return f;
        } catch (err) {
          if (!ext) throw err;
        }
      }
      if (ext) {
        var parsedExt = evalExtendedFact(clean);
        if (parsedExt) return parsedExt;
        throw new Error('Fact ' + (i + 1) + ': "' + (clean || part) + '" could not be read. Write a fact like 7 x 8, -6 + 9, 1/2 + 1/4, 3x = 24, or expr | answer.');
      }
      throw new Error('Fact ' + (i + 1) + ': "' + (clean || part) + '" is not a fact. Write it like 7 x 8 or 6 + 7.');
    });
  }
  function answerOf(f) {
    if (!f || typeof f !== 'object') return NaN;
    if (f.allowExtended && f.answer != null) return f.answer;
    return f.op === 'add' ? f.a + f.b : f.op === 'sub' ? f.a - f.b : f.op === 'mul' ? f.a * f.b : (f.op === 'div' && f.b !== 0) ? f.a / f.b : NaN;
  }
  // A fact in a reason ("3 + 4"), with the signs the file shows (math_computation.js).
  function sayFact(f) {
    if (f && f.allowExtended && f.word != null) return String(f.word);
    return f.a + ' ' + (f.op === 'add' ? '+' : String.fromCharCode(f.op === 'sub' ? 0x2212 : f.op === 'mul' ? 0xD7 : 0xF7)) + ' ' + f.b;
  }

  // A fact as the take-home loader writes it ("7 × 8"), by the loader's own math check adapter.
  function factWord(f, loader) {
    if (f && typeof f === 'object' && f.allowExtended && f.word != null && f.answer != null) {
      return { word: String(f.word), answer: String(f.answer), allowExtended: true };
    }
    if (!f || typeof f !== 'object' || !loader || !loader.CHECK_ADAPTERS || !loader.CHECK_ADAPTERS.math_computation || typeof loader.CHECK_ADAPTERS.math_computation.prepare !== 'function') {
      throw new Error('A fact cannot be written: ' + keyOf(f));
    }
    var made = loader.CHECK_ADAPTERS.math_computation.prepare({ a: f.a, b: f.b, op: f.op });
    if (!made || !made.item) throw new Error('A fact cannot be written: ' + (made && made.missing ? made.missing.join(', ') : keyOf(f)));
    return made.item;
  }

  // The facts a learner knows by the teaching order: a fact of the family is ticked when it, or its
  // turnaround, is a fact of a family that comes earlier for the same operation (7 × 2, because
  // 2 × 7 is a fact of × 2). The first family of each operation has none.
  // For − and ÷ (2026-11-13) the other take-away of the same fact counts as the turnaround does: 14 ÷ 7 is ticked in
  // ÷ 7 because 14 ÷ 2 is a fact of ÷ 2, as 7 × 2 is ticked in × 7.
  function knownByOrder(familyId) {
    var fam = family(text(familyId));
    if (!fam) throw new Error('Unknown fact family "' + text(familyId) + '".');
    var seen = Object.create(null);
    earlier(fam).forEach(function (e) { e.facts.forEach(function (f) { seen[keyOf(f)] = true; }); });
    return fam.facts.filter(function (f) { var t = turnaround(f) || related(f); return seen[keyOf(f)] || (t && seen[keyOf(t)]); }).map(keyOf);
  }

  // What a set of choices makes, without making it: the facts, and for rehearsal the new facts, the
  // known facts and the cards in order. Throws an Error whose message is a plain reason.
  //   planMathPractice({ mode: 'ccc' | 'rehearsal', factSet: 'mul-7' })
  //   planMathPractice({ mode: 'rehearsal', facts: [{ a: 7, b: 8, op: 'mul' }, ...], known: ['mul:7:2', ...] })
  // known: fact keys ('mul:7:2') or facts. Left out for a fact family, it is knownByOrder(factSet).
  //
  // Cover, copy, compare: every fact once, each card starting with the fact and its answer shown.
  // A fact family is given in a fixed mixed order (so a learner cannot just count on); a typed list
  // keeps the teacher's order, but a fact is never right beside its turnaround (see apart).
  //
  // Rehearsal with known facts (STEPS = 3, MAX_NEW = 3, MIN_KNOWN = 3):
  //   new facts  = the facts not marked known, in the list's order; the first 3 are used.
  //   known      = the facts marked known, in a fixed mixed order. With fewer than 3, facts of the
  //                families before this one (the nearest first, each in a fixed mixed order) are added
  //                until there are 3. A typed list has no family before it. A known fact that is a new
  //                fact turned around is not used (held); a known fact and its turnaround count as one
  //                and take turns (pairs).
  //   each new fact gets one run: the new fact, then the next known fact; the new fact, then those
  //   2 known facts; the new fact, then those 3 known facts (new, known; new, known, known; new,
  //   known, known, known). The 3 known facts of a run are the next 3 in the known list, which
  //   then go to its end, so the known facts take turns.
  //   each new fact comes back once more, followed by the next 2 known facts: after the next new
  //   fact's run, and the last one at the end.
  //   So a new fact is asked 4 times, and 8 of every 12 cards are known facts. The first card of a
  //   new fact shows it with its answer first; every other card asks at once. A wrong answer is
  //   shown with its answer, typed while looking, then covered and asked again on the same card.
  function planMathPractice(input) {
    var o = input || {};
    var mode = text(o.mode || 'ccc');
    if (!own(METHODS, mode)) throw new Error('Unknown way to practice "' + mode + '". Use ccc or rehearsal.');
    var allowExt = o.allowExtended === true;
    var factFamilyOn = o.factFamily === true;
    var fam = null, facts;
    if (o.factSet != null && o.factSet !== '') {
      fam = family(text(o.factSet));
      if (!fam) throw new Error('Unknown fact family "' + text(o.factSet) + '". Use one of: ' + FAMILIES.map(function (f) { return f.id; }).join(', ') + '.');
      facts = fam.facts.slice();
    } else {
      var list = Array.isArray(o.facts) ? o.facts : typeof o.facts === 'string' ? parseFacts(o.facts, { allowExtended: allowExt }) : [];
      if (list.length < 1 || list.length > MAX_FACTS) throw new Error('A list needs 1 to ' + MAX_FACTS + ' facts. This list has ' + list.length + '.');
      facts = list.map(function (f, i) { return checkFact(f, i + 1, { allowExtended: allowExt }); });
      var seen = Object.create(null);
      facts.forEach(function (f, i) {
        if (seen[keyOf(f)]) throw new Error('Fact ' + (i + 1) + ' is in the list twice.');
        seen[keyOf(f)] = true;
      });
    }
    var recallFirst = !!(o.recallFirst || o.hideAnswersFirst || o.studyFirst === false);
    var out = { mode: mode, recallFirst: recallFirst, factFamily: factFamilyOn, allowExtended: allowExt, activity: METHODS[mode].activity, method: METHODS[mode].name, factSet: fam ? fam.id : '', familyName: fam ? fam.name : '', familyTitle: fam ? fam.title : '',
      opName: fam ? OP_NAMES[fam.op] : '', facts: facts, newFacts: [], knownFacts: [], addedKnown: [], addedFrom: [], waiting: [], cards: [] };
    if (mode === 'ccc') {
      var order = factFamilyOn ? expandFactFamily(fam ? mixed(facts, 'ccc|' + fam.id) : facts) : (fam ? mixed(facts, 'ccc|' + fam.id) : facts);
      out.cards = order.map(function (f) { return { fact: f, role: '', study: !recallFirst }; });
      // A typed list keeps the teacher's order, except that a fact and its turnaround are moved apart (2026-11-13),
      // unless Fact-Family / Inverse Rehearsal is explicitly enabled.
      if (!factFamilyOn) apart(out.cards);
      return out;
    }
    var known = Object.create(null);
    var marked = o.known == null && fam ? knownByOrder(fam.id) : Array.isArray(o.known) ? o.known : [];
    marked.forEach(function (k) { known[typeof k === 'string' ? k : keyOf(k || {})] = true; });
    var fresh = facts.filter(function (f) { return !known[keyOf(f)]; });
    var knownFacts = facts.filter(function (f) { return known[keyOf(f)]; });
    if (!fresh.length) throw new Error('Every fact is chosen as known. Leave at least one out: that is the new fact to learn.');
    out.newFacts = fresh.slice(0, MAX_NEW);
    out.waiting = fresh.slice(MAX_NEW);
    // 2026-11-13. A known fact that is a new fact turned around (4 + 3 for a new 3 + 4) would give the new one away: it is
    // not used (held, with the new fact it would give away). A known fact and its own turnaround (1 + 9 and 9 + 1 in Make
    // 10) are one known fact that takes turns: both are used, as the teacher chose, never in the same group of known
    // cards, so never side by side; it counts once toward the 3 known facts a rehearsal needs.
    var isNew = Object.create(null);
    out.newFacts.forEach(function (f) { isNew[keyOf(f)] = true; });
    out.held = [];
    out.pairs = [];
    var inFile = Object.create(null);
    facts.forEach(function (f) { inFile[keyOf(f)] = true; });
    var slots = [], slotOf = Object.create(null);
    mixed(knownFacts, 'known|' + facts.map(keyOf).join(',') + '|' + knownFacts.map(keyOf).join(',')).forEach(function (f) {
      var t = turnaround(f), tk = t ? keyOf(t) : '';
      if (!factFamilyOn && tk && isNew[tk]) { out.held.push({ fact: f, gives: t }); return; }
      if (!factFamilyOn && tk && tk !== keyOf(f) && slotOf[tk]) { slotOf[tk].facts.push(f); slotOf[keyOf(f)] = slotOf[tk]; out.pairs.push([slotOf[tk].facts[0], f]); return; }
      var slot = { facts: [f], turn: 0 };
      slots.push(slot);
      slotOf[keyOf(f)] = slot;
    });
    out.chosenKnown = slots.length;
    if (slots.length < MIN_KNOWN && fam) {
      earlier(fam).forEach(function (e) {
        var took = false;
        mixed(e.facts, 'from|' + e.id).forEach(function (f) {
          // Not a fact whose turnaround is already in the file (2 × 10 beside 10 × 2): it is the same fact.
          var t = turnaround(f);
          if (slots.length >= MIN_KNOWN || inFile[keyOf(f)] || (t && inFile[keyOf(t)])) return;
          inFile[keyOf(f)] = true;
          slots.push({ facts: [f], turn: 0 });
          out.addedKnown.push(f);
          took = true;
        });
        if (took) out.addedFrom.push(e.name);
      });
    }
    if (slots.length < MIN_KNOWN) {
      var n = slots.length;
      throw new Error('Rehearsal needs at least ' + MIN_KNOWN + ' facts the student already knows. ' + (!n ? 'None are chosen.' : out.pairs.length
        ? 'Only ' + n + ' different ' + (n === 1 ? 'fact is' : 'facts are') + ' chosen: a fact and its turnaround (' + sayFact(out.pairs[0][0]) + ' and ' + sayFact(out.pairs[0][1]) + ') count as one.'
        : 'Only ' + n + (n === 1 ? ' is' : ' are') + ' chosen.')
        + out.held.map(function (h) { return ' ' + sayFact(h.fact) + ' is not used: it is the new fact ' + sayFact(h.gives) + ' turned around, so it would give it away.'; }).join(''));
    }
    out.knownFacts = [];
    slots.forEach(function (s) { out.knownFacts = out.knownFacts.concat(s.facts); });
    var queue = slots.slice();
    // The next n known facts: a pair's two facts take turns, one for each time it is taken.
    var take = function (n) { var got = queue.splice(0, n); queue = queue.concat(got); return got.map(function (s) { var f = s.facts[s.turn % s.facts.length]; s.turn++; return f; }); };
    var cards = out.cards;
    var run = function (f) {
      var window = take(STEPS);
      for (var step = 1; step <= STEPS; step++) {
        cards.push({ fact: f, role: 'new', study: !recallFirst && step === 1 });
        window.slice(0, step).forEach(function (k) { cards.push({ fact: k, role: 'known', study: false }); });
      }
    };
    var review = function (f) {
      cards.push({ fact: f, role: 'new', study: false });
      take(2).forEach(function (k) { cards.push({ fact: k, role: 'known', study: false }); });
    };
    out.newFacts.forEach(function (f, i) {
      run(f);
      if (factFamilyOn && !f.allowExtended) {
        var famLinks = expandFactFamily([f], { max: 4 }).slice(1);
        famLinks.forEach(function (inv) {
          cards.push({ fact: inv, role: 'new', study: false });
          take(1).forEach(function (k) { cards.push({ fact: k, role: 'known', study: false }); });
        });
      }
      if (i > 0) review(out.newFacts[i - 1]);
    });
    review(out.newFacts[out.newFacts.length - 1]);
    if (!factFamilyOn) apart(cards);
    return out;
  }
  // Never the same fact or its turnaround twice in a row (as the app's Math Fluency practice): the answer is still in
  // mind. Of two such cards the later one (in a rehearsal, the known one, so new facts stay where they are) swaps
  // places with the nearest card of the same role, later ones first, that leaves fewer such pairs in the list.
  // 2026-11-13.
  function apart(cards) {
    var same = function (x, y) { if (!x || !y) return false; var t = turnaround(x.fact); return keyOf(x.fact) === keyOf(y.fact) || (!!t && keyOf(t) === keyOf(y.fact)); };
    var pairs = function (list) { var n = 0; for (var p = 1; p < list.length; p++) if (same(list[p], list[p - 1])) n++; return n; };
    for (var round = 0, now = pairs(cards); now > 0 && round < cards.length; round++) {
      var moved = false;
      for (var i = 1; i < cards.length && !moved; i++) {
        if (!same(cards[i], cards[i - 1])) continue;
        var m = cards[i].role === 'new' ? i - 1 : i;
        if (cards[m].role === 'new') continue;
        var tries = [];
        for (var j = m + 1; j < cards.length; j++) tries.push(j);
        for (var k = m - 1; k >= 0; k--) tries.push(k);
        for (var n = 0; n < tries.length && !moved; n++) {
          if (cards[tries[n]].role !== cards[m].role) continue;
          var trial = cards.slice(), t = trial[m]; trial[m] = trial[tries[n]]; trial[tries[n]] = t;
          var left = pairs(trial);
          if (left < now) { cards[tries[n]] = trial[tries[n]]; cards[m] = trial[m]; now = left; moved = true; }
        }
      }
      if (!moved) break;
    }
    return cards;
  }

  // Wave 18A: K-5 Contextual Word-Problem Transfer & 2-Step Strategy Hint Ladder
  // Pure deterministic helpers; strictly opt-in (default OFF) and never active in Check mode.
  function coerceBinaryFact(raw) {
    if (!raw) return null;
    if (typeof raw === 'string') {
      try {
        var parsed = parseFacts(raw);
        if (parsed && parsed.length) return parsed[0];
      } catch (_) {}
      return null;
    }
    var src = (raw.fact && typeof raw.fact === 'object') ? raw.fact : raw;
    if (!src || src.allowExtended) return null;
    if (Number.isSafeInteger(src.a) && Number.isSafeInteger(src.b)) {
      try { return checkFact(src, 1); } catch (_) { return null; }
    }
    var expr = text(raw.word || src.word || raw.expr || src.expr || '');
    if (expr) {
      try {
        var p2 = parseFacts(expr);
        if (p2 && p2.length) return p2[0];
      } catch (_) {}
    }
    return null;
  }

  function pluralize(n, singular, plural) {
    return n === 1 ? singular : (plural || (singular + 's'));
  }

  function buildContextualWordProblem(factInput, seed) {
    var f = coerceBinaryFact(factInput);
    if (!f) return '';
    var a = f.a, b = f.b, op = f.op;
    // Use a literal empty set instead of a story about someone collecting zero more objects.
    if (op === 'add' && (!a || !b)) return 'A box holds ' + a + ' red ' + pluralize(a, 'tile') + ' and ' + b + ' blue ' + pluralize(b, 'tile') + '. How many tiles are in the box?';
    if (op === 'sub' && !b) return 'A shelf holds ' + a + ' ' + pluralize(a, 'book') + '. Students take 0 books. How many books are still on the shelf?';
    if (op === 'mul' && (!a || !b)) return 'A game has ' + a + ' bonus ' + pluralize(a, 'round') + '. Each bonus round is worth ' + b + ' ' + pluralize(b, 'point') + '. How many bonus points can you earn?';
    if (op === 'div' && !a) return 'There are 0 apples to share equally among ' + b + ' ' + pluralize(b, 'table') + '. How many apples can each table get?';
    var h = parseInt(fnv(keyOf(f) + ':' + text(seed)), 16) || 0;
    if (op === 'add') {
      var addTemplates = [
        'Maya read ' + a + ' ' + pluralize(a, 'page') + ' before lunch and ' + b + ' more ' + pluralize(b, 'page') + ' after lunch. How many pages did Maya read in all?',
        'A classroom bin holds ' + a + ' red ' + pluralize(a, 'marker') + ' and ' + b + ' blue ' + pluralize(b, 'marker') + '. How many markers are in the bin altogether?',
        'Devon collected ' + a + ' ' + pluralize(a, 'shell') + ' on Saturday and found ' + b + ' more ' + pluralize(b, 'shell') + ' on Sunday. How many shells does Devon have now?',
        'The school garden has ' + a + ' tomato ' + pluralize(a, 'plant') + ' and ' + b + ' pepper ' + pluralize(b, 'plant') + '. How many plants are in the garden in all?',
      ];
      return addTemplates[h % addTemplates.length];
    }
    if (op === 'sub') {
      var subTemplates = [
        'Lina baked ' + a + ' ' + pluralize(a, 'muffin') + ' and shared ' + b + ' ' + pluralize(b, 'muffin') + ' with neighbors. How many muffins are left?',
        'A library cart held ' + a + ' ' + pluralize(a, 'book') + '. Students checked out ' + b + ' ' + pluralize(b, 'book') + '. How many books remain on the cart?',
        'Noah scored ' + a + ' ' + pluralize(a, 'point') + ' and Kai scored ' + b + ' ' + pluralize(b, 'point') + '. What is the difference between their scores?',
        'A bus started with ' + a + ' ' + pluralize(a, 'rider') + ', and ' + b + ' ' + pluralize(b, 'rider') + ' got off at the park stop. How many riders stayed on the bus?',
      ];
      return subTemplates[h % subTemplates.length];
    }
    if (op === 'mul') {
      var mulTemplates = [
        'A teacher sets up ' + a + ' ' + pluralize(a, 'row') + ' of chairs with ' + b + ' ' + pluralize(b, 'chair') + ' in each row. How many chairs are there in all?',
        'Sam packs ' + a + ' snack ' + pluralize(a, 'bag') + ' with ' + b + ' ' + pluralize(b, 'pretzel') + ' in each bag. How many pretzels does Sam pack altogether?',
        'A garden has ' + a + ' raised ' + pluralize(a, 'bed') + ' with ' + b + ' ' + pluralize(b, 'sunflower') + ' planted in each bed. How many sunflowers are planted in all?',
        'Elena stacks ' + a + ' ' + pluralize(a, 'box', 'boxes') + ' of crayons with ' + b + ' ' + pluralize(b, 'crayon') + ' in each box. How many crayons are there in total?',
      ];
      return mulTemplates[h % mulTemplates.length];
    }
    if (op === 'div' && b > 0) {
      var divTemplates = [
        'A coach shares ' + a + ' soccer ' + pluralize(a, 'ball') + ' equally among ' + b + ' ' + pluralize(b, 'team') + '. How many soccer balls does each team get?',
        'Priya has ' + a + ' ' + pluralize(a, 'sticker') + ' and puts ' + b + ' ' + pluralize(b, 'sticker') + ' on each bookmark. How many bookmarks can Priya decorate?',
        'A baker packs ' + a + ' granola ' + pluralize(a, 'bar') + ' into boxes of ' + b + ' ' + pluralize(b, 'bar') + ' each. How many full boxes does the baker fill?',
        'Mr. Ortiz divides ' + a + ' ' + pluralize(a, 'pencil') + ' equally among ' + b + ' table ' + pluralize(b, 'group') + '. How many pencils does each table group receive?',
      ];
      return divTemplates[h % divTemplates.length];
    }
    return '';
  }

  function buildStrategyHintSteps(factInput) {
    var f = coerceBinaryFact(factInput);
    if (!f) return [];
    var a = f.a, b = f.b, op = f.op;
    if (op === 'add') {
      if (a === 0 || b === 0) return [
        'Picture a box of counters. What changes if you add none?',
        'Start at the first number. Move forward by the second. Where do you land?',
      ];
      if (a === b) return [
        'Try a double. Picture two equal rows of ' + a + '.',
        'Match the rows in pairs. Count by twos to find how many in all.',
      ];
      var hi = Math.max(a, b), lo = Math.min(a, b);
      if (hi - lo === 1) return [
        'Try a near double. Double the smaller number first.',
        'Start with ' + lo + ' + ' + lo + ' = ' + (lo * 2) + '. Add one more.',
      ];
      if (hi < 10 && a + b > 10) {
        var need = 10 - hi, left = lo - need;
        return [
          'Make 10. How much of ' + lo + ' do you need to add to ' + hi + '?',
          'Use ' + hi + ' + ' + need + ' = 10. Now add the leftover ' + left + '.',
        ];
      }
      if (hi >= 10) {
        var tens = (Math.floor(a / 10) + Math.floor(b / 10)) * 10;
        var ones = a % 10 + b % 10;
        if (!ones) return [
          'Both numbers are groups of ten. Count the groups first.',
          'Add ' + (a / 10) + ' + ' + (b / 10) + '. How much are that many tens worth?',
        ];
        return [
          'Add the tens first. Then add the ones.',
          'Combine the two amounts. What is ' + tens + ' + ' + ones + '?',
        ];
      }
      return [
        'Count on from the larger number. Start at ' + hi + '.',
        'Move ' + lo + ' ' + pluralize(lo, 'step') + ' to the right on a number line. Where do you land?',
      ];
    }
    if (op === 'sub') {
      if (b === 0) return [
        'Picture a group of counters. Take none away.',
        'Start on the number line and take no steps back. Where are you?',
      ];
      if (a === b) return [
        'Look at the two numbers. How are they alike?',
        'Build the first amount. Take away the entire group. What is left?',
      ];
      if (a > 10 && a < 20 && a - b < 10) {
        var to10 = a - 10, rest = b - to10;
        return [
          'Friendly ten. How far back is it from ' + a + ' to 10?',
          'First take away ' + to10 + ' to reach 10. Now solve 10 \u2212 ' + rest + '.',
        ];
      }
      var nextTen = Math.ceil(b / 10) * 10;
      if (a >= 20 && b % 10 && nextTen < a) return [
        'Count up from ' + b + ' to ' + nextTen + '. Then count up to ' + a + '.',
        'Add the lengths of the two jumps. What is ' + (nextTen - b) + ' + ' + (a - nextTen) + '?',
      ];
      return [
        'Think addition. What can you add to ' + b + ' to make ' + a + '?',
        'Count the jumps from ' + b + ' up to ' + a + ' on a number line.',
      ];
    }
    if (op === 'mul') {
      if (a === 0 || b === 0) return [
        'Think of equal groups. Picture empty boxes.',
        'Count the objects inside the boxes. Do the boxes themselves count?',
      ];
      if (b === 1) return [
        'Picture one counter in each group.',
        'Draw one dot for each group. Count the dots.',
      ];
      if (a === 1) return [
        'There is one group. Which number tells you how much is in it?',
        'Draw that group and count its objects once.',
      ];
      if (a === 9 || b === 9) {
        var other = a === 9 ? b : a;
        return [
          'Try ten groups of ' + other + '. How could you get back to nine groups?',
          'Remove one group. Solve ' + (10 * other) + ' \u2212 ' + other + '.',
        ];
      }
      if (a >= 6 || b >= 6) {
        var splitA = a >= 6;
        var whole = splitA ? a : b, factor = splitA ? b : a;
        var part = whole > 10 ? Math.floor((whole - 1) / 10) * 10 : 5;
        var each = function (n) { return '(' + n + ' \u00d7 ' + factor + ')'; };
        return [
          'Split ' + whole + ' groups into two sets. Try ' + each(part) + ' + ' + each(whole - part) + '.',
          'Now add the two products. What is ' + (part * factor) + ' + ' + ((whole - part) * factor) + '?',
        ];
      }
      if (a === 4 || b === 4) {
        var half = 2 * (a === 4 ? b : a);
        return ['To multiply by four, double the other number twice.', 'Double ' + half + ' again. What is ' + half + ' + ' + half + '?'];
      }
      return [
        'Draw ' + a + ' equal groups with ' + b + ' in each.',
        'Count by ' + b + 's. Stop after ' + a + ' counts.',
      ];
    }
    if (op === 'div') {
      if (a === 0) return [
        'Picture empty plates. Are there any objects to share?',
        'Think about how many objects each plate gets.',
      ];
      if (b === 1) return ['Picture making groups of one.', 'How many groups would use up every object?'];
      if (a >= b * 6) {
        var chunk = 5 * b;
        return [
          'Start with five groups. Use ' + b + ' \u00d7 5 = ' + chunk + '.',
          'There are ' + (a - chunk) + ' left. How many more groups of ' + b + ' can you make? Add those groups to five.',
        ];
      }
      return [
        'Think multiplication. What number times ' + b + ' makes ' + a + '?',
        'Count by ' + b + 's up to ' + a + '. How many jumps did you take?',
      ];
    }
    return [];
  }

  // The lesson for a practice file. loader = AlloWordSoundsTakeHome (word_sounds_take_home_loader.js).
  //   lessonFromMathPractice({ loader, mode: 'ccc', factSet: 'mul-7' })
  //   lessonFromMathPractice({ loader, mode: 'rehearsal', facts: '7 x 8, 6 x 7, ...', known: ['mul:6:7', ...], title })
  // The lesson is mode "practice": feedback on every card, no clock, no teacher code, nothing scrambled.
  function lessonFromMathPractice(input) {
    var o = input || {};
    var loader = o.loader;
    if (!loader || !loader.CHECK_ADAPTERS || !loader.CHECK_ADAPTERS.math_computation || typeof loader.CHECK_ADAPTERS.math_computation.prepare !== 'function'
      || !loader.CHECK_ADAPTERS.math_ccc || typeof loader.CHECK_ADAPTERS.math_ccc.prepare !== 'function'
      || !loader.CHECK_ADAPTERS.math_rehearsal || typeof loader.CHECK_ADAPTERS.math_rehearsal.prepare !== 'function') {
      throw new Error('lessonFromMathPractice needs loader (AlloWordSoundsTakeHome, with the math practice activities)');
    }
    var plan = planMathPractice(o);
    var adapter = loader.CHECK_ADAPTERS[plan.activity];
    var items = plan.cards.map(function (card, i) {
      var written = factWord(card.fact, loader);
      var raw = { word: written.word, answer: written.answer, study: card.study };
      if (written.allowExtended) raw.allowExtended = true;
      if (card.role) raw.role = card.role;
      var made = adapter.prepare(raw);
      if (!made || !made.item) throw new Error('Card ' + (i + 1) + ' cannot be used: ' + (made && made.missing ? made.missing.join(', ') : 'no reason given'));
      var n = (i < 9 ? '0' : '') + (i + 1);
      var builtItem = Object.assign({ id: plan.activity + '-' + n + (card.role ? '-' + card.role : '') }, made.item);
      if (plan.recallFirst) builtItem.study = false;
      if (o.includeWordProblems === true && o.mode !== 'probe') {
        var wsText = buildContextualWordProblem(card.fact, (o.seed || 'mp') + ':' + i);
        if (wsText) builtItem.wordStory = wsText;
      }
      if (o.includeStrategyHints === true && o.mode !== 'probe') {
        var stSteps = buildStrategyHintSteps(card.fact);
        if (stSteps.length) builtItem.strategyHints = stSteps;
      }
      return builtItem;
    });
    // "× 7 facts: cover, copy, compare", "Doubles facts: new and known facts", "My math facts: cover, copy, compare".
    // The results file is named after the title, so a set's two kinds of file save results under different names.
    var titleSuffix = plan.recallFirst ? (plan.mode === 'rehearsal' ? 'recall with known facts' : 'recall from memory') : METHODS[plan.mode].short;
    if (plan.factFamily) titleSuffix += ' (fact families)';
    var title = text(o.title).replace(/\s+/g, ' ').trim().slice(0, 120) || (plan.factSet ? plan.familyTitle : 'My math facts') + ': ' + titleSuffix;
    var source = plan.factSet || 'own-' + fnv(plan.facts.map(keyOf).join(','));
    var lesson = { schema: LESSON_SCHEMA, player: PLAYER, lessonId: 'math-facts-' + source + '-' + plan.mode, revision: '', language: 'en', title: title, showLetters: false,
      mode: 'practice', activityTitles: {}, blocks: [{ activity: plan.activity, items: items }], feedback: { correct: [], retry: null }, audio: {}, images: {}, submit: null };
    lesson.activityTitles[plan.activity] = adapter.title;
    lesson.revision = 'r' + fnv(JSON.stringify([lesson.title, lesson.blocks]));
    // 2026-12-07: teach a missed fact. Written beside the cards, so the cards, the lesson id and the revision
    // are the same with the switch on or off. teachMissed: false leaves it out.
    if (o.teachMissed !== false) lesson.teachFacts = teachFactsFor(plan.cards, items, loader, plan.factFamily);
    if (o.readAloud === true) lesson.readAloud = true;
    if (o.deviceVoice === true || o.readAloud === true) lesson.deviceVoice = true;
    if (o.includeWordProblems === true && o.mode !== 'probe') lesson.includeWordProblems = true;
    if (o.includeStrategyHints === true && o.mode !== 'probe') lesson.includeStrategyHints = true;
    return lesson;
  }

  // The fact that goes with a missed fact on its teaching card: the fact turned around (8 × 7 for 7 × 8), or
  // the + or × fact a take-away or a division comes from (4 + 5 for 9 − 4, 4 × 6 for 24 ÷ 4). None when that
  // fact, its turnaround, or the other fact of the same family (9 − 5) is a card of this file: the card must
  // not show the answer to a question the file still asks.
  function goesWith(f, inFile, allowFamily) {
    if (!f || f.allowExtended) return null;
    var answer = answerOf(f), other = null;
    if (f.op === 'add' || f.op === 'mul') other = turnaround(f);
    else if (f.op === 'sub' && answer >= 0) other = fact(f.b, answer, 'add');
    else if (f.op === 'div' && Number.isSafeInteger(answer)) other = fact(f.b, answer, 'mul');
    if (!other || keyOf(other) === keyOf(f)) return null;
    if (!allowFamily) {
      if (inFile[keyOf(other)]) return null;
      var turned = f.op === 'sub' || f.op === 'div' ? turnaround(other) : null, rel = related(f);
      if ((turned && inFile[keyOf(turned)]) || (rel && inFile[keyOf(rel)])) return null;
    }
    return other;
  }
  function extendedKindOf(f) {
    if (!f || !f.allowExtended) return '';
    var w = text(f.word), a = text(f.answer);
    if (/=|__|[a-z]/i.test(w)) return 'equation';
    if (/\d\s*\/\s*\d/.test(w) || /\d\s*\/\s*\d/.test(a)) return 'fraction';
    if (/\d\.\d|\.\d/.test(w) || /\d\.\d|\.\d/.test(a)) return 'decimal';
    if (/^\s*[-\u2212]|\(\s*[-\u2212]/.test(w) || /^\s*[-\u2212]/.test(a)) return 'signed';
    return 'multi';
  }
  // lesson.teachFacts: { rows: [{ a, b, op, also? } | { ext: true, kind, word, answer }], by: { cardId: rowIndex } }, one row per fact of the file.
  function teachFactsFor(cards, items, loader, allowFamily) {
    var inFile = Object.create(null), at = Object.create(null), rows = [], by = {};
    cards.forEach(function (card) { inFile[keyOf(card.fact)] = true; });
    cards.forEach(function (card, i) {
      var f = card.fact, k = keyOf(f);
      if (at[k] === undefined) {
        var row;
        if (f.allowExtended) {
          row = { ext: true, kind: extendedKindOf(f), word: text(f.word), answer: text(f.answer) };
        } else {
          row = { a: f.a, b: f.b, op: f.op };
          var other = goesWith(f, inFile, allowFamily);
          if (other) { try { var w = factWord(other, loader); row.also = { word: w.word, answer: w.answer }; } catch (_) {} }
        }
        at[k] = rows.length;
        rows.push(row);
      }
      by[items[i].id] = at[k];
    });
    return { rows: rows, by: by };
  }

  // A practice file's answers are whole numbers. buildHtml embeds core.soundAnswerMatches in every
  // practice file as its answer matcher (ctx.matches); WS_CORE's compares sounds, which a math fact
  // does not need, so a math practice file is given this one: the same whole number.
  var WHOLE_NUMBER_ANSWERS = Object.freeze({
    soundAnswerMatches: function (given, answer) { var t = String(given == null ? '' : given).trim(); return /^[0-9]+$/.test(t) && Number(t) === Number(answer); },
  });
  var EXTENDED_ANSWERS = Object.freeze({
    soundAnswerMatches: function (given, answer) {
      var parseV = function (s) {
        var raw = String(s == null ? '' : s).replace(/[\u2212\u2013\u2014]/g, '-').replace(/\u2044/g, '/').trim();
        if (!raw) return null;
        // Parse mixed numbers (e.g. "1 1/2", "-2 3/4", "1,000 1/2") BEFORE stripping whitespace
        var mx = /^([+-]?)\s*(\d{1,3}(?:,\d{3})+|\d+)\s+(\d+)\s*\/\s*([1-9]\d*)$/.exec(raw);
        if (mx) {
          var w = Number(mx[2].replace(/,/g, '')), mn = Number(mx[3]), md = Number(mx[4]);
          if (mn >= md) return null;
          var sg = mx[1] === '-' ? -1 : 1;
          return { v: sg * (w + mn / md), isFrac: true, decDigits: 0 };
        }
        var c = raw.replace(/\s+/g, '');
        var fm = /^([+-]?\d+(?:,\d{3})*)\/([1-9]\d*)$/.exec(c);
        if (fm) {
          return { v: Number(fm[1].replace(/,/g, '')) / Number(fm[2]), isFrac: true, decDigits: 0 };
        }
        if (/^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$|^[+-]?\.\d+$/.test(c)) {
          var noComma = c.replace(/,/g, '');
          var dot = noComma.indexOf('.');
          return { v: Number(noComma), isFrac: false, decDigits: dot >= 0 ? (noComma.length - dot - 1) : 0 };
        }
        return null;
      };
      var tp = parseV(given), wp = parseV(answer);
      if (!tp || !wp || !isFinite(tp.v) || !isFinite(wp.v)) return false;
      var tol = ((tp.isFrac && wp.decDigits >= 6) || (wp.isFrac && tp.decDigits >= 6)) ? 1e-6 : 1e-9;
      return Math.abs(tp.v - wp.v) < tol;
    },
  });

  // Opt-in local device-voice read-aloud wrapper for math_ccc / math_rehearsal.
  // Serialized via Function.prototype.toString into standalone packets ONLY when deviceVoice / readAloud is opted in.
  function mathPracticeReadAloudWrapper(origRender) {
    return function (item, ctx) {
      var handle = origRender(item, ctx) || {};
      if (!ctx || typeof ctx.readAloud !== 'function') return handle;
      var root = ctx.root;
      var speakMath = function (raw) {
        var FRACS = {
          '1/2': 'one half', '1/3': 'one third', '2/3': 'two thirds',
          '1/4': 'one fourth', '3/4': 'three fourths',
          '1/5': 'one fifth', '2/5': 'two fifths', '3/5': 'three fifths', '4/5': 'four fifths',
          '1/6': 'one sixth', '5/6': 'five sixths',
          '1/8': 'one eighth', '3/8': 'three eighths', '5/8': 'five eighths', '7/8': 'seven eighths',
          '1/10': 'one tenth', '3/10': 'three tenths', '7/10': 'seven tenths', '9/10': 'nine tenths',
          '1/12': 'one twelfth', '5/12': 'five twelfths', '7/12': 'seven twelfths', '11/12': 'eleven twelfths'
        };
        var fracWord = function (n, d) {
          var key = String(n) + '/' + String(d);
          return Object.prototype.hasOwnProperty.call(FRACS, key) ? FRACS[key] : (n + ' over ' + d);
        };
        var s = String(raw == null ? '' : raw);
        s = s.replace(/\|([^\s|](?:[^|\n]{0,40}[^\s|])?)\|/g, function (_, inner) {
          return ' the absolute value of ' + speakMath(inner) + ' ';
        });
        s = s
          .replace(/\u221A\s*\(([^)]+)\)/g, ' square root of $1 ')
          .replace(/\u221A\s*([A-Za-z0-9.]+)/g, ' square root of $1 ')
          .replace(/->|\u2192/g, ' becomes ')
          .replace(/(\d+)\s+(\d+)\s*\/\s*(\d+)(?![A-Za-z0-9]|\.\d)/g, function (_, w, n, d) {
            return w + ' and ' + fracWord(n, d);
          })
          .replace(/(^|[^A-Za-z0-9.])(\d+)\s*\/\s*(\d+)(?![A-Za-z0-9]|\.\d)/g, function (_, pre, n, d) {
            return pre + fracWord(n, d);
          })
          .replace(/\u00B2/g, ' squared ')
          .replace(/\u00B3/g, ' cubed ')
          .replace(/\^\s*2(?![0-9])/g, ' squared ')
          .replace(/\^\s*3(?![0-9])/g, ' cubed ')
          .replace(/\^\s*(-?\d+)/g, function (_, e) {
            return e.charAt(0) === '-' ? (' to the power of negative ' + e.slice(1) + ' ') : (' to the power of ' + e + ' ');
          })
          .replace(/(\bratio\s+\d+)\s*:\s*(\d+)/gi, '$1 to $2')
          .replace(/<=|\u2264/g, ' is less than or equal to ')
          .replace(/>=|\u2265/g, ' is greater than or equal to ')
          .replace(/!=|\u2260/g, ' is not equal to ')
          .replace(/</g, ' is less than ')
          .replace(/>/g, ' is greater than ')
          .replace(/([0-9)\u00B2\u00B3])\s*[\-\u2212]\s*([0-9(a-z])/gi, '$1 minus $2')
          .replace(/\b([a-z])\s+[\-\u2212]\s+([0-9(a-z])/gi, '$1 minus $2')
          .replace(/(^|[\s(=,+\u00D7\u00F7<>\[{])[\-\u2212]\s*(\d+(?:\.\d+)?)/g, '$1negative $2')
          .replace(/\u2212/g, ' minus ')
          .replace(/\u00B1/g, ' plus or minus ')
          .replace(/\u00D7/g, ' times ')
          .replace(/\u00F7/g, ' divided by ')
          .replace(/\u03C0/g, ' pi ')
          .replace(/(\d)\s*%/g, '$1 percent')
          .replace(/\+/g, ' plus ')
          .replace(/=/g, ' equals ')
          .replace(/\s+/g, ' ')
          .trim();
        return s;
      };
      return ctx.readAloud({
        handle: handle,
        rowClass: 'mp-read-row',
        anchorSelectors: ['[data-say]', '[data-fact]'],
        getParts: function () {
          var parts = [];
          var add = function (s) {
            var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
            if (t && parts.indexOf(t) < 0) parts.push(t);
          };
          if (item && item.wordStory) add(item.wordStory);
          var slotEl = root && root.querySelector('[data-slot]');
          var factRaw = String((item && item.word) || '').trim();
          var slotVal = slotEl ? String(slotEl.textContent || '').trim() : '';
          var answerShown = !!(slotEl && slotEl.style && slotEl.style.borderStyle === 'solid' && slotVal && slotVal !== '?');
          if (factRaw) {
            add(speakMath(factRaw) + (answerShown ? (' equals ' + speakMath(slotVal)) : ' equals what?'));
          }
          var sayEl = root && root.querySelector('[data-say]');
          if (sayEl && !sayEl.hidden && sayEl.textContent) add(speakMath(sayEl.textContent));
          var fixEl = root && root.querySelector('[data-math-correction]');
          if (fixEl && !fixEl.hidden && fixEl.textContent) add(speakMath(fixEl.textContent));
          var visibleHints = root && root.querySelectorAll && root.querySelectorAll('.mp-strategy-hint[open]:not([hidden]) li:not([hidden])');
          if (visibleHints) for (var i = 0; i < visibleHints.length; i++) add(speakMath(visibleHints[i].textContent));
          return parts;
        },
        getText: function () {
          return this.getParts().map(function (p) { return /[.!?]$/.test(p) ? p : p + '.'; }).join(' ');
        },
      });
    };
  }

  function wrapMathPracticeRender(origRender) {
    var wrapped = function (item, ctx) {
      return mathPracticeReadAloudWrapper(origRender)(item, ctx);
    };
    var src = '(' + mathPracticeReadAloudWrapper.toString() + ')(' + origRender.toString() + ')';
    wrapped.toString = function () { return src; };
    return wrapped;
  }

  // Serialized with the card only for files that request stories or hints.
  // Keep the first hint separate so a learner can try a strategy before
  // seeing the next calculation. An open/close cycle counts as one support.
  function mathPracticeHelpWrapper(render) {
    return function (item, ctx) {
      var handle = render(item, ctx) || {};
      if (!item || !ctx || !ctx.root || !ctx.el || ctx.check || (ctx.lesson && ctx.lesson.mode === 'probe')) return handle;
      var el = ctx.el;
      if (item.wordStory) {
        var story = el('div', { class: 'mp-word-story', 'data-mp-word-story': '1', role: 'note' }, [
          el('span', { class: 'mp-word-story-kicker', text: 'Word problem' }),
          el('p', { class: 'mp-word-story-text', text: String(item.wordStory) })
        ]);
        ctx.root.insertBefore(story, ctx.root.firstChild);
      }
      if (!Array.isArray(item.strategyHints) || !item.strategyHints.length) return handle;
      var panel = el('details', { class: 'mp-strategy-hint', 'data-mp-strategy-hint': '1' });
      var toggle = el('summary', { text: 'Show a strategy hint' });
      var list = el('ol', { class: 'mp-strategy-steps' });
      var steps = item.strategyHints.map(function (text, i) {
        var node = el('li', { text: String(text), tabindex: '-1' });
        node.hidden = i > 0;
        list.appendChild(node);
        return node;
      });
      panel.appendChild(toggle);
      panel.appendChild(list);
      var logged = false;
      var logHint = function () {
        if (logged || (typeof ctx.isDone === 'function' && ctx.isDone())) return;
        logged = true;
        if (typeof ctx.support === 'function') ctx.support('math_hint');
      };
      // The toggle event may run after a quick answer. Capture a real
      // activation immediately and keep the native details behavior.
      toggle.addEventListener('click', function () { if (!panel.open) logHint(); });
      panel.addEventListener('toggle', function () {
        if (panel.open) logHint();
        toggle.textContent = panel.open ? 'Hide strategy hint' : 'Show a strategy hint';
      });
      if (steps.length > 1) {
        var at = 1;
        var more = el('button', { type: 'button', 'data-mp-hint-more': '', text: 'Show the next step' });
        more.addEventListener('click', function () {
          if (at >= steps.length) return;
          logHint();
          var next = steps[at++];
          next.hidden = false;
          more.hidden = at === steps.length;
          next.focus();
        });
        panel.appendChild(more);
      }
      ctx.root.appendChild(panel);
      var reveal = handle.reveal;
      handle.reveal = function () {
        panel.hidden = true;
        if (typeof reveal === 'function') return reveal.apply(handle, arguments);
      };
      return handle;
    };
  }


  // The file. buildMathPracticePacket({ lesson, loader, title, labels, learner }) -> { html, manifest, sha256 }
  // labels: the file's words in another language (the loader's keys); the start screen's line is the
  // activity's own (<activity>_intro).
  function buildMathPracticePacket(input) {
    var o = input || {};
    var loader = o.loader;
    if (!loader || typeof loader.buildHtml !== 'function' || !loader.CHECK_ADAPTERS || typeof loader.sha256 !== 'function') throw new Error('buildMathPracticePacket needs loader (AlloWordSoundsTakeHome)');
    var given = o.lesson;
    var firstBlock = given && Array.isArray(given.blocks) && given.blocks.length === 1 ? given.blocks[0] : null;
    var activity = firstBlock && typeof firstBlock === 'object' ? text(firstBlock.activity) : '';
    if (!given || given.mode !== 'practice' || (activity !== 'math_ccc' && activity !== 'math_rehearsal') || !loader.CHECK_ADAPTERS[activity]) {
      throw new Error('buildMathPracticePacket needs a lesson from lessonFromMathPractice');
    }
    var lesson;
    try {
      lesson = JSON.parse(JSON.stringify(given), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (_) {
      throw new Error('buildMathPracticePacket needs a plain JSON-serializable lesson');
    }
    // Options supplied when exporting belong to this file, not the teacher's reusable lesson.
    firstBlock = lesson.blocks[0];
    var title = text(o.title).replace(/\s+/g, ' ').trim().slice(0, 120);
    if (title) { lesson.title = title; lesson.revision = 'r' + fnv(JSON.stringify([lesson.title, lesson.blocks])); }
    if (o.repeatMissed === true && lesson.mode !== 'probe') lesson.repeatMissed = true;
    // 2026-12-07: the maker's "teach a missed fact" switch, off. The file is then the file with no teaching.
    if (o.teachMissed === false || lesson.mode === 'probe') delete lesson.teachFacts;
    var labels = {};
    if (o.labels && typeof o.labels === 'object' && !Array.isArray(o.labels)) {
      Object.keys(o.labels).forEach(function (k) {
        if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') labels[k] = o.labels[k];
      });
    }
    var adapterLabels = loader.CHECK_ADAPTERS[activity] && typeof loader.CHECK_ADAPTERS[activity].labels === 'object' ? loader.CHECK_ADAPTERS[activity].labels : {};
    var allHidden = Array.isArray(firstBlock.items) && firstBlock.items.length > 0 && firstBlock.items.every(function (it) { return it && it.study === false; });
    if (!labels.intro) {
      labels.intro = allHidden
        ? 'Type the answer to each math fact from memory. If an answer is wrong, look at the fact, type it, and try again from memory.'
        : (labels[activity + '_intro'] || adapterLabels[activity + '_intro']);
    }
    var PRINT_CSS = '@media print{button,[data-tools-open],.tools-bar,.actions{display:none!important}body{background:#fff!important;color:#000!important}}';
    var isProbeLesson = lesson.mode === 'probe';
    if (isProbeLesson) {
      delete lesson.includeWordProblems;
      delete lesson.includeStrategyHints;
      if (Array.isArray(firstBlock.items)) {
        firstBlock.items.forEach(function (it) {
          if (it && typeof it === 'object') { delete it.wordStory; delete it.strategyHints; }
        });
      }
    }
    var wantStories = !isProbeLesson && (o.includeWordProblems === true || lesson.includeWordProblems === true
      || (Array.isArray(firstBlock.items) && firstBlock.items.some(function (it) { return !!(it && it.wordStory); })));
    var wantHints = !isProbeLesson && (o.includeStrategyHints === true || lesson.includeStrategyHints === true
      || (Array.isArray(firstBlock.items) && firstBlock.items.some(function (it) { return !!(it && Array.isArray(it.strategyHints) && it.strategyHints.length); })));
    if ((wantStories || wantHints) && Array.isArray(firstBlock.items)) {
      firstBlock.items.forEach(function (it, idx) {
        if (!it || typeof it !== 'object' || it.allowExtended) return;
        if (wantStories && !it.wordStory) {
          var genStory = buildContextualWordProblem(it.word, (o.seed || 'mp') + ':' + idx);
          if (genStory) it.wordStory = genStory;
        }
        if (wantHints && (!Array.isArray(it.strategyHints) || !it.strategyHints.length)) {
          var genHints = buildStrategyHintSteps(it.word);
          if (genHints.length) it.strategyHints = genHints;
        }
      });
    }
    if (wantHints) {
      if (!labels.done_summary) {
        labels.done_summary = 'You solved {first} of {total} on your first try without a hint.';
        if (labels.done_count == null) labels.done_count = 'You got {right} right!';
      }
      if (!labels.done_first_count) labels.done_first_count = '{first} right on your first try without a hint.';
      if (!labels.done_retry) labels.done_retry = 'You got {retry} right with help or another try.';
    }
    var hasExtended = Array.isArray(firstBlock.items) && firstBlock.items.some(function (it) { return !!(it && it.allowExtended); });
    var wantVoice = o.deviceVoice === true || o.readAloud === true || lesson.deviceVoice === true || lesson.readAloud === true;
    var extraCss = wantVoice
      ? ('.mp-read-row{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:0 0 10px}\n' + PRINT_CSS)
      : PRINT_CSS;
    var extraAdapters = null;
    var baseAdapter = loader.CHECK_ADAPTERS[activity];
    var currentRender = baseAdapter && typeof baseAdapter.render === 'function' ? baseAdapter.render : null;
    if (wantVoice && currentRender) {
      lesson.deviceVoice = true;
      currentRender = wrapMathPracticeRender(currentRender);
    }
    if (wantStories || wantHints) {
      extraCss += '\n' + [
        '.mp-word-story{margin:0 0 12px;padding:10px 14px;border:1.5px solid var(--accent);border-radius:12px;background:var(--soft);color:var(--ink);text-align:start;line-height:1.45}',
        '.mp-word-story-kicker{display:block;font-size:.78rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;margin-bottom:4px;color:var(--ink)}',
        '.mp-word-story-text{margin:0;font-size:1rem;font-weight:600}',
        '.mp-strategy-hint{margin:12px 0 0;padding:8px 12px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);text-align:start}',
        '.mp-strategy-hint summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}',
        '.mp-strategy-hint[hidden],.mp-strategy-hint [hidden]{display:none}',
        '.mp-strategy-steps{margin:6px 0 10px;padding-inline-start:1.5em;display:grid;gap:10px;font-size:1rem;line-height:1.5;overflow-wrap:anywhere}',
        '.mp-strategy-steps li:focus{outline:2px solid currentColor;outline-offset:3px}',
        '.mp-strategy-hint button{min-height:44px;max-width:100%;white-space:normal}',
        '@media (forced-colors:active){.mp-word-story,.mp-strategy-hint{forced-color-adjust:none;border:2px solid Highlight}}',
      ].join('\n');
      if (currentRender) {
        var origRender = currentRender;
        var wrappedRender = mathPracticeHelpWrapper(origRender);
        var wrappedSrc = '(' + mathPracticeHelpWrapper.toString() + ')(' + origRender.toString() + ')';
        wrappedRender.toString = function () { return wrappedSrc; };
        currentRender = wrappedRender;
      }
    }
    if ((wantVoice || wantStories || wantHints) && baseAdapter && currentRender) {
      extraAdapters = {};
      extraAdapters[activity] = Object.assign({}, baseAdapter, {
        id: baseAdapter.id || activity,
        render: currentRender,
      });
    }
    var buildOpts = { core: hasExtended ? EXTENDED_ANSWERS : WHOLE_NUMBER_ANSWERS, labels: labels, extraCss: extraCss };
    if (extraAdapters) buildOpts.extraAdapters = extraAdapters;
    if (wantVoice) buildOpts.readAloud = true;
    if (o.stationMode === true) buildOpts.stationMode = true;
    if (Array.isArray(o.homeLanguages) && o.homeLanguages.length) buildOpts.homeLanguages = o.homeLanguages.slice();
    if (lesson.mode !== 'probe' && o.bilingualGlossary && typeof o.bilingualGlossary === 'object') buildOpts.bilingualGlossary = o.bilingualGlossary;
    var sb = o.stationBilingual || (typeof globalThis !== 'undefined' && globalThis.AlloPacketStationBilingual) || null;
    if (sb && (buildOpts.stationMode || buildOpts.homeLanguages || buildOpts.bilingualGlossary)) buildOpts.stationBilingual = sb;
    var html = loader.buildHtml(lesson, buildOpts);
    // learner (2026-11-13): a student's code name, put in last, exactly as withCodeName adds it to a finished file.
    if (o.learner) html = withCodeName(html, o.learner);
    var block = /<script type="application\/json" id="packet-manifest">([\s\S]*?)<\/script>/.exec(html);
    return { html: html, manifest: block ? JSON.parse(block[1], function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }) : null, sha256: loader.sha256(html).hex, lesson: lesson };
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
    try { manifest = JSON.parse(html.slice(from, to), function (k, v) { return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v; }); } catch (_) { return html; }
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return html;
    if (clean) {
      manifest.learner = clean;
    } else {
      if (!Object.prototype.hasOwnProperty.call(manifest, 'learner')) return html;
      delete manifest.learner;
    }
    var json = JSON.stringify(manifest).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    return html.slice(0, from) + json + html.slice(to);
  }

  var api = Object.freeze({ VERSION: VERSION, METHODS: METHODS, FAMILIES: FAMILIES.map(copyFamily), MAX_FACTS: MAX_FACTS, MAX_NEW: MAX_NEW, MIN_KNOWN: MIN_KNOWN, STEPS: STEPS,
    factKey: keyOf, turnaround: turnaround, related: related, expandFactFamily: expandFactFamily, answerOf: answerOf, factWord: factWord, checkFact: checkFact, parseFacts: parseFacts, knownByOrder: knownByOrder,
    buildContextualWordProblem: buildContextualWordProblem, buildStrategyHintSteps: buildStrategyHintSteps,
    planMathPractice: planMathPractice, lessonFromMathPractice: lessonFromMathPractice, buildMathPracticePacket: buildMathPracticePacket, codeName: codeName, withCodeName: withCodeName });
  if (root && typeof root === 'object') root.AlloPacketMathPractice = api;
  if (typeof module === 'object' && module && module.exports) module.exports = api;
})(typeof window === 'object' && window ? window : (typeof globalThis === 'object' && globalThis ? globalThis : null));
