// Check adapter: math computation ("7 + 8 =", type the answer).
// App source of truth (math_fluency_module.js):
//   countCorrectDigits (~1110): CBM digits correct, each correct digit in its
//   place value; an answer with the opposite sign earns no digit.
//   submitAnswer (~1952): a typed whole number, or Skip; a fixed form gives no
//   feedback; correct = the number typed === problem.answer.
//   finishProbe (~1505): digits correct per minute over the time used (see
//   checkScore in the loader for the rate; this file scores one item).
//   Forms: MATH_PROBE_BANKS in psychometric_math_probes.json, 120 seconds.
// Also plays a teacher's own problems: { a, b, op } or { display, answer }.
module.exports = {
  id: 'math_computation',
  title: 'Math Fluency',
  labels: {
    math_computation_directions: 'Type the answer to each one.',
    math_computation_label: '{problem}. Type the answer.',
    math_computation_remainder: 'Leave out the remainder.',
  },
  // p: { a, b, op } with op add, sub, mul or div (the answer is worked out
  // here; a given answer that disagrees is refused), or { display, answer }.
  // A division must be exact unless p.allowRemainder is true; then the answer
  // is the whole-number part, and the student is told to leave out the
  // remainder (item.remainder, on every division of such a check).
  // 2026-11-13: item.shown, when it differs from the plain text, is what the
  // screen shows: a teacher's own problem with the signs of the others (the
  // minus sign, times, divide), and a number of 10000 or more grouped in
  // threes with a narrow no-break space, the same in every language and on the
  // paper copy (packets-check.js). Worked out here, so the file carries no code
  // for it; the screen reader label has the number without the spaces. The
  // problem stays on one line (a long one gets a smaller size).
  prepare: function (p) {
    p = p || {};
    var whole = function (v) { return v != null && v !== '' && Number.isSafeInteger(Number(v)) && Math.abs(Number(v)) <= 99999999; };
    var grouped = function (t) { return t.replace(/\d{5,}/g, function (n) { return n.replace(/\B(?=(\d{3})+(?!\d))/g, String.fromCharCode(0x202F)); }); };
    if (p.a == null && p.b == null && p.display != null) {
      var display = String(p.display).replace(/\s+/g, ' ').trim();
      if (!display || display.length > 40) return { missing: ['a problem of 1 to 40 characters'] };
      if (!whole(p.answer)) return { missing: ['a whole-number answer'] };
      var own = { word: display, display: display, answer: String(Number(p.answer)) };
      var signs = display.replace(/(^|[\s(])[-\u2013\u2014](?=\s|\d|\()/g, '$1\u2212')
        .replace(/([\d)])\s*[-\u2013\u2014]\s*(?=[\d(])/g, '$1 \u2212 ')
        .replace(/([\d)])\s*[xX*\u00B7\u22C5]\s*(?=[\d(])/g, '$1 \u00D7 ')
        .replace(/([\d)])\s*\/\s*(?=[\d(](?!\d*\s+of\b))/gi, '$1 \u00F7 ');
      // said: the label's text (the signs, the plain numbers).
      if (signs !== display) own.said = signs;
      if (grouped(signs) !== display) own.shown = grouped(signs);
      return { item: own };
    }
    if (!whole(p.a) || !whole(p.b)) return { missing: ['two whole numbers'] };
    var a = Number(p.a), b = Number(p.b);
    var symbol = p.op === 'add' ? '+' : p.op === 'sub' ? String.fromCharCode(0x2212) : p.op === 'mul' ? String.fromCharCode(0xD7) : p.op === 'div' ? String.fromCharCode(0xF7) : '';
    if (!symbol) return { missing: ['an operation: add, sub, mul or div'] };
    if (p.op === 'div' && b === 0) return { missing: ['a divisor that is not 0'] };
    if (p.op === 'div' && a % b !== 0 && p.allowRemainder !== true) return { missing: ['a division with no remainder'] };
    var answer = p.op === 'add' ? a + b : p.op === 'sub' ? a - b : p.op === 'mul' ? a * b : Math.trunc(a / b);
    if (!whole(answer)) return { missing: ['an answer of 8 digits or fewer'] };
    if (p.answer != null && Number(p.answer) !== answer) return { missing: ['an answer that matches the problem'] };
    var item = { word: a + ' ' + symbol + ' ' + b, a: a, b: b, symbol: symbol, answer: String(answer) };
    if (grouped(item.word) !== item.word) item.shown = grouped(item.word) + ' =';
    if (p.op === 'div' && p.allowRemainder === true) item.remainder = true;
    return { item: item };
  },
  render: function (item, ctx) {
    var problem = item.display || item.a + ' ' + item.symbol + ' ' + item.b, shown = item.shown || (item.display ? problem : problem + ' ='), n = shown.length;
    var spoken = typeof ctx.mathSpeak === 'function'
      ? ctx.mathSpeak(item.said || problem, true)
      : String(item.said || problem).replace(/(^|[(=\s])[\u2212-](?=\d|\()/g, '$1negative ').split(String.fromCharCode(0x2212)).join('minus ')
        .split('+').join(' plus ').split(String.fromCharCode(0xD7)).join('times').split(String.fromCharCode(0xF7)).join('divided by').replace(/\s+/g, ' ').trim();
    var note = item.remainder ? ' ' + ctx.L.math_computation_remainder : '';
    var pad = ctx.keypad({ label: ctx.fmt(ctx.L.math_computation_label, { problem: spoken }) + note, onNext: function (value) { ctx.answer(value); } });
    var isDiv = item.symbol === String.fromCharCode(0xF7);
    var useStack = !!(ctx.verticalMath && item.display == null && item.a != null && item.b != null && (String(item.a).length >= 2 || String(item.b).length >= 2));
    if (useStack) {
      var stackWrap = ctx.el('div', { style: 'text-align:center' });
      if (isDiv) {
        stackWrap.appendChild(ctx.el('div', { class: 'mc-div', 'data-mc-stack': 'div', 'aria-hidden': 'true' }, [
          ctx.el('span', { class: 'mc-div-by', text: String(item.b) }),
          ctx.el('span', { class: 'mc-div-in', text: String(item.a) }),
        ]));
      } else {
        var scratch = ctx.el('input', { type: 'text', class: 'mc-scratch', 'data-mc-scratch': '', inputmode: 'numeric', maxlength: '8', autocomplete: 'off', spellcheck: 'false',
          'aria-label': ctx.L.mc_scratch_label || 'Carry or borrow scratchpad (not scored)', placeholder: ctx.L.mc_scratch_ph || 'carry / borrow' });
        stackWrap.appendChild(ctx.el('div', { class: 'mc-scratch-row' }, [scratch]));
        stackWrap.appendChild(ctx.el('div', { class: 'mc-stack', 'data-mc-stack': 'col', 'aria-hidden': 'true' }, [
          ctx.el('span', { class: 'mc-stack-a', text: String(item.a) }),
          ctx.el('span', { class: 'mc-stack-op', text: String(item.symbol) }),
          ctx.el('span', { class: 'mc-stack-b', text: String(item.b) }),
        ]));
        if (typeof pad.setRtl === 'function') {
          var rtlOn = false;
          var rtlBtn = ctx.el('button', { type: 'button', 'data-mc-rtl-toggle': '', 'aria-pressed': 'false', on: { click: function () {
            rtlOn = !rtlOn;
            pad.setRtl(rtlOn);
            rtlBtn.setAttribute('aria-pressed', String(rtlOn));
            rtlBtn.textContent = rtlOn ? (ctx.L.mc_rtl_on || 'Entry: Ones first (R\u2192L)') : (ctx.L.mc_rtl_off || 'Entry: Left to right');
            pad.focus();
          } }, text: ctx.L.mc_rtl_off || 'Entry: Left to right' });
          stackWrap.appendChild(ctx.el('div', { class: 'mc-rtl-bar' }, [rtlBtn]));
        }
      }
      ctx.root.appendChild(stackWrap);
    } else {
      ctx.root.appendChild(ctx.el('p', { class: 'prompt', 'aria-hidden': 'true', style: 'white-space:nowrap;font-size:min(2.6rem,' + (137 / n | 0) + 'vw,' + (1130 / n | 0) + 'px)', text: shown }));
    }
    if (typeof ctx.speakText === 'function') {
      var hearBtn = ctx.el('button', { type: 'button', 'data-math-hear': '', 'aria-pressed': 'false', on: { click: function () { ctx.speakText(spoken + (note ? '. ' + note : ''), hearBtn); } }, text: ctx.L.mf_hear_problem || 'Hear problem' });
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'justify-content:center;margin-bottom:8px' }, [hearBtn]));
    }
    if (note) ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'text-align:center', text: note }));
    ctx.root.appendChild(pad.node);
    if (!ctx.noFocus) pad.focus();
    return {
      // Practice items only: lock the keys.
      reveal: function () { pad.lock(); },
    };
  },
  score: function (item, answer, response) {
    // BEGIN COPY of countCorrectDigits (math_fluency_module.js). Keep the body
    // the same, line for line: tests/packet_check_mode.test.js compares the two.
    function countCorrectDigits(expected, actual) {
      if (!Number.isFinite(Number(expected)) || !Number.isFinite(Number(actual))) return 0;
      var expNum = Math.trunc(Number(expected)) || 0;
      var actNum = Math.trunc(Number(actual)) || 0;
      if ((expNum < 0) !== (actNum < 0)) return 0;
      var expectedDigits = String(Math.abs(expNum));
      var actualDigits = String(Math.abs(actNum));
      var extraDigits = Math.max(0, actualDigits.length - expectedDigits.length);
      var len = Math.max(expectedDigits.length, actualDigits.length);
      expectedDigits = expectedDigits.padStart(len, ' ');
      actualDigits = actualDigits.padStart(len, ' ');
      var correct = 0;
      for (var i = 0; i < len; i++) {
        if (expectedDigits[i] !== ' ' && expectedDigits[i] === actualDigits[i]) correct++;
      }
      return Math.max(0, correct - extraDigits);
    }
    // END COPY
    var typed = String(response == null ? '' : response);
    var valid = /^-?[0-9]+$/.test(typed) && Number.isSafeInteger(Number(typed));
    var expected = Number(answer);
    return { correct: valid && Number(typed) === expected, digitsCorrect: valid ? countCorrectDigits(expected, Number(typed)) : 0,
      digitsPossible: Math.max(1, String(Math.abs(expected)).length) };
  },
};
