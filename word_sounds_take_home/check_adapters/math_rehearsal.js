// Practice adapter: math facts by rehearsal with known facts (math_rehearsal), modelled on
// incremental rehearsal. A PRACTICE activity with feedback and more than one try, not a check. It
// sits with the check adapters because those are the ones the app's Word Sounds take-home dialog
// never lists; buildHtml runs it as practice (lesson.mode is not 'probe').
// The plan of cards (a few new facts folded in among facts the learner knows) is made by
// packet_math_practice_builder.js (planMathPractice); this file draws one card. A card of a new
// fact that is shown for the first time starts with the fact and its answer (study); every other
// card asks at once. A wrong answer is shown with its answer and typed while looking, then covered
// and asked again from memory on the same card. Each answer from memory is one try
// (item.maxAttempts = 3), and each time the answer is typed while looking counts as the support
// "copied".
// render() is the same code as math_ccc.js render() apart from the label prefix
// (tests/packets_math_practice.test.js compares them); the shared core lives in
// word_sounds_take_home_loader.js (takeHomeMathFactCore).
module.exports = {
  id: 'math_rehearsal',
  title: 'Fact rehearsal',
  labels: {
    math_rehearsal_intro: 'Type the answer to each math fact. Most are facts you know. When a new fact comes, look at it first.',
    math_rehearsal_look: 'A new fact. Look at it and its answer. Say it to yourself.',
    math_rehearsal_cover: 'Cover it',
    math_rehearsal_type: 'Type the answer.',
    math_rehearsal_label: '{fact}. Type the answer.',
    math_rehearsal_done: 'Done',
    math_rehearsal_keys: 'Number keys',
    math_rehearsal_delete: 'Delete',
    math_rehearsal_correct: 'Yes! {fact} = {answer}.',
    math_rehearsal_retry: 'Not quite. You typed {typed}. Look: {fact} = {answer}. Type it while you look.',
    math_rehearsal_copy: 'Type it while you look.',
    math_rehearsal_copy_label: '{fact} = {answer}. Type {answer}.',
    math_rehearsal_copy_wrong: 'Type {answer}, the number you see.',
    math_rehearsal_again: 'Now it is covered. Type it from memory.',
    math_rehearsal_missed: 'Here is the answer: {fact} = {answer}.',
  },
  // p: a fact as math_computation.js prepare() writes it ({ word: '7 × 8', answer: '56' }), with
  // role 'new' or 'known' and study: true on the first card of a new fact.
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
    if (p.role !== 'new' && p.role !== 'known') return { missing: ['a role: new or known'] };
    if (p.study === true && p.role !== 'new') return { missing: ['a known fact that is asked, not shown first'] };
    var out = { word: fact, answer: answer, target: answer, role: p.role, study: p.study === true, maxAttempts: 3 };
    if (ext) out.allowExtended = true;
    if (typeof p.workedExample === 'string' && p.workedExample.trim()) out.workedExample = p.workedExample.replace(/\s+/g, ' ').trim().slice(0, 260);
    return { item: out };
  },
  render: function (item, ctx) {
    var L = ctx.L;
    var cfg = {
      look: L.math_rehearsal_look,
      cover: L.math_rehearsal_cover,
      type: L.math_rehearsal_type,
      label: L.math_rehearsal_label,
      done: L.math_rehearsal_done,
      keys: L.math_rehearsal_keys,
      del: L.math_rehearsal_delete,
      correct: L.math_rehearsal_correct,
      retry: L.math_rehearsal_retry,
      copy: L.math_rehearsal_copy,
      copyLabel: L.math_rehearsal_copy_label,
      copyWrong: L.math_rehearsal_copy_wrong,
      again: L.math_rehearsal_again,
      missed: L.math_rehearsal_missed,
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
