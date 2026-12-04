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
// (tests/packets_math_practice.test.js compares them).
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
    var fact = String(p.word == null ? '' : p.word).replace(/\s+/g, ' ').trim();
    if (!fact || fact.length > 40 || fact.indexOf('=') >= 0) return { missing: ['a fact of 1 to 40 characters, with no = sign'] };
    if (p.answer == null || p.answer === '' || typeof p.answer === 'boolean' || !Number.isSafeInteger(Number(p.answer)) || Number(p.answer) < 0 || Number(p.answer) > 99999999) {
      return { missing: ['a whole-number answer of 0 or more'] };
    }
    if (p.role !== 'new' && p.role !== 'known') return { missing: ['a role: new or known'] };
    if (p.study === true && p.role !== 'new') return { missing: ['a known fact that is asked, not shown first'] };
    var answer = String(Number(p.answer));
    var out = { word: fact, answer: answer, target: answer, role: p.role, study: p.study === true, maxAttempts: 3 };
    if (typeof p.workedExample === 'string' && p.workedExample.trim()) out.workedExample = p.workedExample.replace(/\s+/g, ' ').trim().slice(0, 260);
    return { item: out };
  },
  render: function (item, ctx) {
    var L = ctx.L;
    var fact = String(item.word);
    var answer = String(item.answer);
    var tag = String(item.id || 'fact').replace(/[^a-z0-9-]/gi, '');
    var strategyNote = function (expr, custom) {
      if (typeof custom === 'string' && custom.trim()) return custom.trim();
      var m = /^(\d+)\s*([+\u2212\-\u00D7xX*\u00F7/])\s*(\d+)$/.exec(String(expr || '').trim());
      if (!m) return '';
      var a = Number(m[1]), op = m[2], b = Number(m[3]);
      if (op === '+') {
        if (a === 0 || b === 0) return 'Parallel example (+ 0): Adding 0 keeps the number (4 + 0 = 4).';
        if (a === 1 || b === 1) return 'Parallel example (+ 1): Adding 1 counts up one (6 + 1 = 7).';
        if (a === b) { var d = a === 4 ? 3 : 4; return 'Parallel example (Doubles): ' + d + ' + ' + d + ' = ' + (d * 2) + '. Add two equal groups.'; }
        if (a + b === 10) { var t = (a === 6 || b === 6) ? 7 : 6; return 'Parallel example (Make 10): ' + t + ' + ' + (10 - t) + ' = 10. Fill a ten-frame.'; }
        if (Math.abs(a - b) === 1) { var n = Math.min(a, b) === 5 ? 4 : 5; return 'Parallel example (Near doubles): ' + n + ' + ' + (n + 1) + ' -> double ' + n + ' is ' + (n * 2) + ', plus 1 = ' + (n * 2 + 1) + '.'; }
        if (a + b > 10 && a < 10 && b < 10) return (a === 8 && b === 5) || (a === 5 && b === 8) ? 'Parallel example (Bridge 10): 7 + 5 -> 7 + 3 = 10, then 10 + 2 = 12.' : 'Parallel example (Bridge 10): 8 + 5 -> 8 + 2 = 10, then 10 + 3 = 13.';
        return 'Parallel example (Count on): Start at the larger number and count up (6 + 3 -> 7, 8, 9).';
      }
      if (op === '-' || op === '\u2212') {
        if (b === 0 || b === 1) return 'Parallel example (Take away 0 or 1): 8 \u2212 0 = 8; 8 \u2212 1 = 7.';
        if (a === 10) return 'Parallel example (From 10): 10 \u2212 3 = 7 because 3 + 7 = 10.';
        if (a === b * 2) return 'Parallel example (Half a double): 12 \u2212 6 = 6 because 6 + 6 = 12.';
        if (a > 10 && a - b < 10) return 'Parallel example (Bridge to 10): 13 \u2212 5 -> 13 \u2212 3 = 10, then 10 \u2212 2 = 8.';
        return 'Parallel example (Think addition): 9 \u2212 4 -> ask "4 + ? = 9" (4 + 5 = 9, so 9 \u2212 4 = 5).';
      }
      if (op === '\u00D7' || op === 'x' || op === 'X' || op === '*') {
        if (a === 0 || b === 0) return 'Parallel example (\u00D7 0): Any groups of 0 equal 0 (5 \u00D7 0 = 0).';
        if (a === 1 || b === 1) return 'Parallel example (\u00D7 1): One group keeps the number (6 \u00D7 1 = 6).';
        if (a === 2 || b === 2) return 'Parallel example (\u00D7 2): Double the other number (2 \u00D7 6 -> 6 + 6 = 12).';
        if (a === 5 || b === 5) return 'Parallel example (\u00D7 5): Skip-count by 5s (5 \u00D7 4 -> 5, 10, 15, 20).';
        if (a === 10 || b === 10) return 'Parallel example (\u00D7 10): Put a 0 in the ones place (10 \u00D7 4 = 40).';
        if (a === 9 || b === 9) return 'Parallel example (\u00D7 9): Multiply by 10, then subtract one group (9 \u00D7 4 -> 40 \u2212 4 = 36).';
        if (a === b) return 'Parallel example (Squares): Picture equal rows and columns (4 \u00D7 4 -> 4 rows of 4 = 16).';
        return 'Parallel example (Split array): 6 \u00D7 4 -> (5 \u00D7 4) + (1 \u00D7 4) = 20 + 4 = 24.';
      }
      if (a === 0 || b === 1) return 'Parallel example (\u00F7 1 or 0 \u00F7): 6 \u00F7 1 = 6; 0 shared equally is 0 (0 \u00F7 4 = 0).';
      if (b === 2) return 'Parallel example (\u00F7 2): Split in half (12 \u00F7 2 = 6 because 6 + 6 = 12).';
      return 'Parallel example (Fact family): 24 \u00F7 4 -> ask "4 \u00D7 ? = 24" (4 \u00D7 6 = 24, so 24 \u00F7 4 = 6).';
    };
    var exampleText = !ctx.check ? strategyNote(fact, item.workedExample) : '';
    // look: the fact and its answer. type: covered, typed from memory. copy: after a miss, the
    // answer shows and is typed while looking. done: the card is over.
    var phase = item.study ? 'look' : 'type';
    var copyMisses = 0;
    var outcome = false;
    var slot = ctx.el('span', { 'data-slot': '', style: 'display:inline-block;min-width:2.2em;padding:0 .25em;border:3px solid var(--line);border-radius:12px;text-align:center' });
    var prompt = ctx.el('p', { id: tag + '-fact', 'data-fact': '', style: 'font-size:2.2rem;font-size:clamp(1.8rem,9vw,2.6rem);font-weight:700;text-align:center;margin:8px 0 12px;font-variant-numeric:tabular-nums' }, [fact + ' = ', slot]);
    var say = ctx.el('p', { id: tag + '-say', 'data-say': '', style: 'text-align:center;font-weight:600;margin:0 0 8px' });
    var coverButton = ctx.el('button', { type: 'button', class: 'primary', 'data-cover': '', 'aria-describedby': tag + '-fact ' + tag + '-say', on: { click: function () {
      if (phase !== 'look' || ctx.isDone()) return;
      phase = 'type';
      // The recall is timed from here to the first answer from memory.
      if (ctx.lap) ctx.lap('recall', true);
      set('');
      draw();
      focusPad();
    } } }, [L.math_rehearsal_cover]);
    var pad = ctx.keypad({
      minus: false, inline: true, padAttr: true,
      keysLabel: L.math_rehearsal_keys, deleteLabel: L.math_rehearsal_delete, nextLabel: L.math_rehearsal_done,
      canPress: function () { return phase === 'type' || phase === 'copy'; },
      onChange: function (v) { if (phase === 'type') slot.textContent = v || '?'; },
      onNext: function () { submit(); },
    });
    var input = pad.input;
    var set = pad.set;
    var focusPad = pad.focus;
    var draw = function () {
      var shown = phase !== 'type';
      slot.textContent = shown ? answer : (input.value || '?');
      slot.style.borderStyle = shown ? 'solid' : 'dashed';
      slot.style.borderColor = phase === 'look' ? 'var(--accent)' : phase === 'copy' ? 'var(--warn)' : phase === 'done' ? (outcome ? 'var(--ok)' : 'var(--warn)') : 'var(--muted)';
      slot.style.background = phase === 'type' ? 'var(--soft)' : phase === 'copy' ? 'var(--warn-bg)' : phase === 'done' ? (outcome ? 'var(--ok-bg)' : 'var(--warn-bg)') : '';
      // Keep the visible problem readable to screen readers in every phase (only hidden when not rendered).
      prompt.removeAttribute('aria-hidden');
      coverButton.hidden = phase !== 'look';
      pad.node.hidden = phase === 'look' || phase === 'done';
      say.textContent = phase === 'look' ? L.math_rehearsal_look : phase === 'copy' ? L.math_rehearsal_copy
        : phase === 'type' ? (ctx.attempts() > 0 ? L.math_rehearsal_again : L.math_rehearsal_type) : '';
      input.setAttribute('aria-label', phase === 'copy' ? ctx.fmt(L.math_rehearsal_copy_label, { fact: fact, answer: answer }) : ctx.fmt(L.math_rehearsal_label, { fact: fact }));
    };
    var submit = function () {
      if (ctx.isDone()) return;
      var v = String(input.value || '');
      if (!/^[0-9]+$/.test(v)) return;
      if (phase === 'copy') {
        var copied = Number(v) === Number(answer);
        if (copied) ctx.support('copied');
        // Typed while looking: then covered and asked from memory. Three wrong copies go on to that too.
        if (copied || ++copyMisses >= 3) {
          phase = 'type';
          set('');
          draw();
          // The answer is covered again: the feedback line that showed it is cleared too.
          if (typeof ctx.feedback === 'function') ctx.feedback('');
          focusPad();
          ctx.announce(L.math_rehearsal_again);
        } else {
          set('');
          say.textContent = ctx.fmt(L.math_rehearsal_copy_wrong, { answer: answer });
          ctx.announce(say.textContent);
        }
        return;
      }
      if (phase !== 'type') return;
      if (ctx.lap && ctx.attempts() === 0) ctx.lap('recall');
      var right = Number(v) === Number(answer);
      var result = ctx.answer(v, right, {
        correctText: ctx.fmt(L.math_rehearsal_correct, { fact: fact, answer: answer }),
        retryText: ctx.fmt(L.math_rehearsal_retry, { typed: v, fact: fact, answer: answer }),
        missedText: ctx.fmt(L.math_rehearsal_missed, { fact: fact, answer: answer }),
      });
      if (result === 'retry') {
        phase = 'copy';
        copyMisses = 0;
        set('');
        draw();
        focusPad();
      }
    };
    set('');
    draw();
    ctx.root.appendChild(prompt);
    ctx.root.appendChild(say);
    ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'justify-content:center' }, [coverButton]));
    ctx.root.appendChild(pad.node);
    if (exampleText) {
      var exBox = ctx.el('p', { id: tag + '-ex', 'data-mf-example': '', hidden: true, style: 'margin:8px auto 0;max-width:34rem;padding:8px 12px;border:1.5px solid var(--line);border-radius:10px;background:var(--soft);color:var(--ink);font-size:.95rem;line-height:1.45;text-align:left' }, [exampleText]);
      var exBtn = ctx.el('button', { type: 'button', 'data-mf-example-btn': '', 'aria-expanded': 'false', 'aria-controls': tag + '-ex', style: 'margin-top:8px', on: { click: function () {
        var open = exBox.hidden;
        exBox.hidden = !open;
        exBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        exBtn.textContent = open ? 'Hide worked example' : 'See worked example';
        if (open) {
          if (ctx.support) ctx.support('workedExample');
          if (ctx.announce) ctx.announce(exampleText);
        }
      } } }, ['See worked example']);
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'justify-content:center' }, [exBtn]));
      ctx.root.appendChild(exBox);
    }
    // A card that starts covered (a known fact) is timed from being shown.
    if (phase === 'look') { if (!ctx.noFocus) { try { coverButton.focus(); } catch (_) {} } } else { if (ctx.lap && !ctx.isDone()) ctx.lap('recall', true); if (!ctx.noFocus) focusPad(); }
    return {
      // The card is over (right, or every try used, or reopened when done): the answer shows, uncovered.
      reveal: function (correct) {
        phase = 'done';
        outcome = correct === true;
        pad.lock();
        draw();
      },
    };
  },
  // The same rule as render(): the whole number typed is the answer. Only a check would call it.
  score: function (item, answer, response) {
    var typed = String(response == null ? '' : response);
    return { correct: /^[0-9]+$/.test(typed) && Number(typed) === Number(answer), digitsCorrect: null, digitsPossible: null };
  },
};
