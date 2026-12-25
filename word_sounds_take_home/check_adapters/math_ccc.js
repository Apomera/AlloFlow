// Practice adapter: math facts by cover, copy, compare (math_ccc). A PRACTICE activity with
// feedback and more than one try, not a check. It sits with the check adapters because those are
// the ones the app's Word Sounds take-home dialog never lists; buildHtml runs it as practice
// (lesson.mode is not 'probe'). Made by packet_math_practice_builder.js.
// One card: the learner looks at the fact and its answer (7 × 8 = 56) and presses Cover it; the
// answer is covered and typed from memory on the number pad; then it is uncovered and compared.
// A wrong answer shows the fact again and is typed while looking, then it is covered and asked once
// more from memory. Each answer from memory is one try (item.maxAttempts = 3); a right one ends the
// card, so "first try" is right from memory at the first go. Each time the answer is typed while
// looking counts as the support "copied".
// render() is the same code as math_rehearsal.js render() apart from the label prefix
// (tests/packets_math_practice.test.js compares them); the shared core lives in
// word_sounds_take_home_loader.js (takeHomeMathFactCore).
module.exports = {
  id: 'math_ccc',
  title: 'Cover, copy, compare',
  labels: {
    math_ccc_intro: 'Look at each math fact and its answer. Cover it, type the answer from memory, then see if it matches.',
    math_ccc_look: 'Look at the fact and its answer. Say it to yourself.',
    math_ccc_cover: 'Cover it',
    math_ccc_type: 'Type the answer from memory.',
    math_ccc_label: '{fact}. Type the answer.',
    math_ccc_done: 'Done',
    math_ccc_keys: 'Number keys',
    math_ccc_delete: 'Delete',
    math_ccc_correct: 'Yes! {fact} = {answer}.',
    math_ccc_retry: 'Not quite. You typed {typed}. Look: {fact} = {answer}. Type it while you look.',
    math_ccc_copy: 'Type it while you look.',
    math_ccc_copy_label: '{fact} = {answer}. Type {answer}.',
    math_ccc_copy_wrong: 'Type {answer}, the number you see.',
    math_ccc_again: 'Now it is covered. Type it from memory.',
    math_ccc_missed: 'Here is the answer: {fact} = {answer}.',
  },
  // p: a fact as math_computation.js prepare() writes it ({ word: '7 × 8', answer: '56' }), or when
  // p.allowExtended === true, a signed, decimal, fraction, or 1-step equation item.
  prepare: function (p) {
    p = p || {};
    var ext = p.allowExtended === true;
    var fact = String(p.word == null ? '' : p.word).replace(/\s+/g, ' ').trim();
    if (!fact || fact.length > 40 || (!ext && fact.indexOf('=') >= 0)) return { missing: ['a fact of 1 to 40 characters, with no = sign'] };
    var answer = '';
    if (ext) {
      var rawA = String(p.answer == null ? '' : p.answer).replace(/\u2212/g, '-').replace(/\s+/g, '').trim();
      var fm = /^(-?\d+)\/([1-9]\d*)$/.exec(rawA);
      if (fm && Math.abs(Number(fm[1])) <= 99999999 && Number(fm[2]) <= 999999) {
        answer = String(Number(fm[1])) + '/' + String(Number(fm[2]));
      } else if (/^-?(?:\d+(?:\.\d{1,6})?|\.\d{1,6})$/.test(rawA) && isFinite(Number(rawA)) && Math.abs(Number(rawA)) <= 99999999) {
        answer = String(Number(rawA));
      } else {
        return { missing: ['a whole-number, signed, decimal, or fraction answer'] };
      }
    } else {
      if (p.answer == null || p.answer === '' || typeof p.answer === 'boolean' || !Number.isSafeInteger(Number(p.answer)) || Number(p.answer) < 0 || Number(p.answer) > 99999999) {
        return { missing: ['a whole-number answer of 0 or more'] };
      }
      answer = String(Number(p.answer));
    }
    var out = { word: fact, answer: answer, target: answer, study: true, maxAttempts: 3 };
    if (ext) out.allowExtended = true;
    if (typeof p.workedExample === 'string' && p.workedExample.trim()) out.workedExample = p.workedExample.replace(/\s+/g, ' ').trim().slice(0, 260);
    return { item: out };
  },
  render: function (item, ctx) {
    var L = ctx.L;
    var cfg = {
      look: L.math_ccc_look,
      cover: L.math_ccc_cover,
      type: L.math_ccc_type,
      label: L.math_ccc_label,
      done: L.math_ccc_done,
      keys: L.math_ccc_keys,
      del: L.math_ccc_delete,
      correct: L.math_ccc_correct,
      retry: L.math_ccc_retry,
      copy: L.math_ccc_copy,
      copyLabel: L.math_ccc_copy_label,
      copyWrong: L.math_ccc_copy_wrong,
      again: L.math_ccc_again,
      missed: L.math_ccc_missed,
    };
    return ctx && typeof ctx.mathFact === 'function'
      ? ctx.mathFact(item, cfg)
      : (typeof takeHomeMathFactCore === 'function' ? takeHomeMathFactCore(item, ctx, cfg, null) : { reveal: function () {} });
  },
  score: function (item, answer, response) {
    var typed = String(response == null ? '' : response).replace(/\u2212/g, '-').trim();
    var want = String(answer == null ? '' : answer).replace(/\u2212/g, '-').trim();
    if (item && item.allowExtended) {
      var parseV = function (s) {
        var fm = /^(-?\d+)\/([1-9]\d*)$/.exec(s);
        if (fm) return Number(fm[1]) / Number(fm[2]);
        return /^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s) ? Number(s) : NaN;
      };
      var tv = parseV(typed), wv = parseV(want);
      return { correct: isFinite(tv) && isFinite(wv) && Math.abs(tv - wv) < 1e-9, digitsCorrect: null, digitsPossible: null };
    }
    return { correct: /^[0-9]+$/.test(typed) && Number(typed) === Number(want), digitsCorrect: null, digitsPossible: null };
  },
};
