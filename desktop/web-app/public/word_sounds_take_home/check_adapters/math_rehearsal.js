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
        if (a === 0 || b === 0) {
          var z = (a === 4 || b === 4) ? 7 : 4;
          return 'Parallel example (+ 0): Adding 0 keeps the number (' + z + ' + 0 = ' + z + ').';
        }
        if (a === 1 || b === 1) {
          var o = (a === 6 || b === 6) ? 8 : 6;
          return 'Parallel example (+ 1): Adding 1 counts up one (' + o + ' + 1 = ' + (o + 1) + ').';
        }
        if (a === b) {
          var d = a === 4 ? 3 : 4;
          return 'Parallel example (Doubles): ' + d + ' + ' + d + ' = ' + (d * 2) + '. Add two equal groups.';
        }
        if (a + b === 10) {
          var t = (a === 6 || b === 6) ? 7 : 6;
          return 'Parallel example (Make 10): ' + t + ' + ' + (10 - t) + ' = 10. Fill a ten-frame.';
        }
        if (Math.abs(a - b) === 1) {
          var n = Math.min(a, b) === 5 ? 4 : 5;
          return 'Parallel example (Near doubles): ' + n + ' + ' + (n + 1) + ' -> double ' + n + ' is ' + (n * 2) + ', plus 1 = ' + (n * 2 + 1) + '.';
        }
        if (a + b > 10 && a < 10 && b < 10) {
          if ((a === 8 && b === 5) || (a === 5 && b === 8)) return 'Parallel example (Bridge 10): 7 + 5 -> 7 + 3 = 10, then 10 + 2 = 12.';
          return 'Parallel example (Bridge 10): 8 + 5 -> 8 + 2 = 10, then 10 + 3 = 13.';
        }
        var cA = (a === 6 && b === 3) || (a === 3 && b === 6) ? 5 : 6;
        var cB = cA === 5 ? 2 : 3;
        return 'Parallel example (Count on): Start at the larger number and count up (' + cA + ' + ' + cB + ' -> ' + (cA + 1) + ', ' + (cA + 2) + (cB === 3 ? ', ' + (cA + 3) : '') + ').';
      }
      if (op === '-' || op === '\u2212') {
        if (b === 0 || b === 1) {
          var s0 = a === 8 ? 5 : 8;
          return 'Parallel example (Take away 0 or 1): ' + s0 + ' \u2212 0 = ' + s0 + '; ' + s0 + ' \u2212 1 = ' + (s0 - 1) + '.';
        }
        if (a === 10) {
          var s10 = (b === 3 || b === 7) ? 4 : 3;
          return 'Parallel example (From 10): 10 \u2212 ' + s10 + ' = ' + (10 - s10) + ' because ' + s10 + ' + ' + (10 - s10) + ' = 10.';
        }
        if (a === b * 2) {
          var sh = b === 6 ? 4 : 6;
          return 'Parallel example (Half a double): ' + (sh * 2) + ' \u2212 ' + sh + ' = ' + sh + ' because ' + sh + ' + ' + sh + ' = ' + (sh * 2) + '.';
        }
        if (a > 10 && a - b < 10) {
          if (a === 13 && (b === 5 || b === 8)) return 'Parallel example (Bridge to 10): 14 \u2212 6 -> 14 \u2212 4 = 10, then 10 \u2212 2 = 8.';
          return 'Parallel example (Bridge to 10): 13 \u2212 5 -> 13 \u2212 3 = 10, then 10 \u2212 2 = 8.';
        }
        var taA = (a === 9 && (b === 4 || b === 5)) ? 8 : 9;
        var taB = taA === 8 ? 3 : 4;
        var taDiff = taA - taB;
        return 'Parallel example (Think addition): ' + taA + ' \u2212 ' + taB + ' -> ask "' + taB + ' + ? = ' + taA + '" (' + taB + ' + ' + taDiff + ' = ' + taA + ', so ' + taA + ' \u2212 ' + taB + ' = ' + taDiff + ').';
      }
      if (op === '\u00D7' || op === 'x' || op === 'X' || op === '*') {
        if (a === 0 || b === 0) {
          var mz = (a === 5 || b === 5) ? 7 : 5;
          return 'Parallel example (\u00D7 0): Any groups of 0 equal 0 (' + mz + ' \u00D7 0 = 0).';
        }
        if (a === 1 || b === 1) {
          var mo = (a === 6 || b === 6) ? 8 : 6;
          return 'Parallel example (\u00D7 1): One group keeps the number (' + mo + ' \u00D7 1 = ' + mo + ').';
        }
        if (a === 2 || b === 2) {
          var m2 = (a === 6 || b === 6) ? 7 : 6;
          return 'Parallel example (\u00D7 2): Double the other number (2 \u00D7 ' + m2 + ' -> ' + m2 + ' + ' + m2 + ' = ' + (m2 * 2) + ').';
        }
        if (a === 5 || b === 5) {
          var m5 = (a === 4 || b === 4) ? 6 : 4;
          var seq = [];
          for (var si = 1; si <= m5; si++) seq.push(si * 5);
          return 'Parallel example (\u00D7 5): Skip-count by 5s (5 \u00D7 ' + m5 + ' -> ' + seq.join(', ') + ').';
        }
        if (a === 10 || b === 10) {
          var m10 = (a === 4 || b === 4) ? 7 : 4;
          return 'Parallel example (\u00D7 10): Put a 0 in the ones place (10 \u00D7 ' + m10 + ' = ' + (m10 * 10) + ').';
        }
        if (a === 9 || b === 9) {
          var m9 = (a === 4 || b === 4) ? 6 : 4;
          return 'Parallel example (\u00D7 9): Multiply by 10, then subtract one group (9 \u00D7 ' + m9 + ' -> ' + (m9 * 10) + ' \u2212 ' + m9 + ' = ' + (m9 * 9) + ').';
        }
        if (a === b) {
          var ms = a === 4 ? 3 : 4;
          return 'Parallel example (Squares): Picture equal rows and columns (' + ms + ' \u00D7 ' + ms + ' -> ' + ms + ' rows of ' + ms + ' = ' + (ms * ms) + ').';
        }
        if ((a === 6 && b === 4) || (a === 4 && b === 6)) {
          return 'Parallel example (Split array): 7 \u00D7 3 -> (5 \u00D7 3) + (2 \u00D7 3) = 15 + 6 = 21.';
        }
        return 'Parallel example (Split array): 6 \u00D7 4 -> (5 \u00D7 4) + (1 \u00D7 4) = 20 + 4 = 24.';
      }
      if (a === 0 || b === 1) {
        var dz1 = a === 6 ? 8 : 6;
        var dz0 = b === 4 ? 7 : 4;
        return 'Parallel example (\u00F7 1 or 0 \u00F7): ' + dz1 + ' \u00F7 1 = ' + dz1 + '; 0 shared equally is 0 (0 \u00F7 ' + dz0 + ' = 0).';
      }
      if (b === 2) {
        var d2 = a === 12 ? 14 : 12;
        var h2 = d2 / 2;
        return 'Parallel example (\u00F7 2): Split in half (' + d2 + ' \u00F7 2 = ' + h2 + ' because ' + h2 + ' + ' + h2 + ' = ' + d2 + ').';
      }
      if (a === 24 && (b === 4 || b === 6)) {
        return 'Parallel example (Fact family): 21 \u00F7 3 -> ask "3 \u00D7 ? = 21" (3 \u00D7 7 = 21, so 21 \u00F7 3 = 7).';
      }
      return 'Parallel example (Fact family): 24 \u00F7 4 -> ask "4 \u00D7 ? = 24" (4 \u00D7 6 = 24, so 24 \u00F7 4 = 6).';
    };
    var exampleText = !ctx.check ? strategyNote(fact, item.workedExample) : '';
    // look: the fact and its answer. type: covered, typed from memory. copy: after a miss, the
    // answer shows and is typed while looking. done: the card is over.
    var again = ctx.practiceKind && ctx.practiceKind() === 'practice';
    var phase = item.study && !again && !ctx.check ? 'look' : 'type';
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
    var fix = ctx.el('p', { 'data-math-correction': '', id: tag + '-fix', hidden: true, role: 'status', style: 'max-width:32rem;margin:8px auto;line-height:1.5' });
    var seen = {};
    var correction = function (v) {
      var m = /^(\d{1,3}) ([+\u2212\u00d7\u00f7]) (\d{1,3})$/.exec(fact);
      if (!m || !ctx.teachFact) return;
      var a = +m[1], op = m[2], b = +m[3], n = +answer, u = a % 10, t = b % 10;
      if ((!a || !b) && v === (n ? 0 : a + b)) {
        return ['diag_zero_rule', n ? 'Adding or taking away zero leaves the number unchanged.' : 'There are no objects to count. Each group is empty or there are zero groups.'];
      }
      if (op === '\u00d7' && v === a + b) {
        return ['diag_add_not_mul', v + ' is the sum. Make ' + a + (a === 1 ? ' row' : ' equal rows') + ' of ' + b + '.' +
          (a > 5 ? ' Count 5 rows (' + (5 * b) + '), then the rest (' + ((a - 5) * b) + '). Add the two counts.' : ' Count each row once.'), a, b];
      }
      if (op === '\u00d7' && b > 1 && Math.abs(v - n) === b) {
        return ['diag_group_count', 'Count ' + a + ' rows of ' + b + '. ' + (v < n ? 'Add' : 'Take away') + ' one row of ' + b + '.'];
      }
      if (op === '+' && u + t >= 10 && v === n - 10) {
        return ['diag_regroup_trade', u + ' + ' + t + ' makes ' + (u + t) + ' ones. Trade 10 ones for 1 ten. Write ' + (n % 10) + ' in the ones place and add the extra ten.'];
      }
      if (op === '\u2212' && a < 100 && u < t && (v === n + 10 || v === (a - u) - (b - t) + (t - u))) {
        return ['diag_regroup_trade', 'Trade one ten for 10 ones. Now take ' + t + ' from ' + (u + 10) + ' ones. Count the remaining tens.'];
      }
      if (op === '+' && (v === Math.abs(a - b) || v === a * b)) return ['diag_wrong_operation', 'The plus sign joins both amounts. Count on from ' + Math.max(a, b) + '.'];
      if (op === '\u2212' && v === a + b) return ['diag_wrong_operation', 'Start with ' + a + '. Move back ' + b + ' steps.'];
      if (op === '\u00f7' && v === a * b) return ['diag_wrong_operation', 'How many groups of ' + b + ' make ' + a + '? Multiply to see.'];
    };
    var draw = function () {
      fix.hidden = true;
      fix.textContent = '';
      input.removeAttribute('aria-describedby');
      if (exBox && !exBox.hidden) {
        exBox.hidden = true;
        exBtn.setAttribute('aria-expanded', 'false');
        exBtn.textContent = 'See worked example';
      }
      var shown = !ctx.check && phase !== 'type';
      slot.textContent = shown ? answer : (input.value || '?');
      slot.style.borderStyle = shown ? 'solid' : 'dashed';
      slot.style.borderColor = phase === 'look' ? 'var(--accent)' : phase === 'copy' ? 'var(--warn)' : phase === 'done' && !ctx.check ? (outcome ? 'var(--ok)' : 'var(--warn)') : 'var(--muted)';
      slot.style.background = phase === 'type' || ctx.check ? 'var(--soft)' : phase === 'copy' ? 'var(--warn-bg)' : phase === 'done' ? (outcome ? 'var(--ok-bg)' : 'var(--warn-bg)') : '';
      // Keep the visible problem readable to screen readers in every phase (only hidden when not rendered).
      prompt.removeAttribute('aria-hidden');
      coverButton.hidden = phase !== 'look';
      pad.node.hidden = phase === 'look' || phase === 'done';
      say.textContent = phase === 'look' ? L.math_rehearsal_look : phase === 'copy' ? L.math_rehearsal_copy
        : phase === 'type' ? (ctx.attempts() > 0 ? L.math_rehearsal_again : L.math_rehearsal_type) : '';
      input.setAttribute('aria-label', phase === 'copy' ? ctx.fmt(L.math_rehearsal_copy_label, { fact: fact, answer: answer }) : ctx.fmt(L.math_rehearsal_label, { fact: fact }));
    };
    // 2026-12-07: every try is used and the answer shows. Teach this fact: the fact and its answer, one line
    // counted from its own numbers, a dot picture when the numbers are small, and one fact that goes with it
    // (only when the builder found it is not a card of this file). Practice only: a check has no
    // ctx.teachFact. Nothing is scored here; the result notes that the card was shown (taughtFact).
    var teachCard = function () {
      var t = typeof ctx.teachFact === 'function' ? ctx.teachFact() : null;
      if (!t || ctx.root.querySelector('[data-math-teach]')) return;
      var a = Number(t.a), b = Number(t.b), n = Number(answer), op = String(t.op || '');
      var whole = function (v) { return Number.isSafeInteger(v) && v >= 0; };
      if (!whole(a) || !whole(b) || !whole(n)) return;
      if (t.adultOnly) {
        var adultTitle = L.math_teach_adult_title || 'Practice this fact with an adult';
        var adultNote = ctx.fmt(L.math_teach_adult_note || 'This fact was missed again after teaching. Practice {fact} = {answer} together with a teacher or family helper.', { fact: fact, answer: answer });
        ctx.root.appendChild(ctx.el('div', { 'data-math-teach': '', 'data-math-teach-adult': '', role: 'group', 'aria-label': adultTitle, style: 'margin:12px auto 0;max-width:34rem;padding:12px 14px;border:2px solid var(--warn);border-radius:12px;background:var(--warn-bg);text-align:left' }, [
          ctx.el('p', { style: 'margin:0 0 6px;font-weight:700', text: adultTitle }),
          ctx.el('p', { 'data-math-teach-fact': '', style: 'font-size:1.4rem;font-weight:700;margin:6px 0;font-variant-numeric:tabular-nums', text: fact + ' = ' + answer }),
          ctx.el('p', { style: 'margin:4px 0;font-size:1.05rem;line-height:1.5', text: adultNote }),
        ]));
        if (typeof ctx.support === 'function') ctx.support('adultMathFact');
        if (typeof ctx.announce === 'function') ctx.announce(adultTitle + '. ' + fact + ' = ' + answer + '. ' + adultNote);
        return;
      }
      var title = L.math_teach_title || "Let's look at this one";
      var line = op === 'add' ? (L.math_teach_add || '{a} and {b} more make {answer}.')
        : op === 'sub' ? (L.math_teach_sub || 'Start with {a}. Take away {b}. That leaves {answer}.')
        : op === 'mul' ? (L.math_teach_mul || 'Rows: {a}. In each row: {b}. In all: {answer}.')
        : op === 'div' ? (L.math_teach_div || 'Put {a} in rows of {b}. Count the rows: {answer}.') : '';
      line = line ? ctx.fmt(line, { a: a, b: b, answer: n }) : '';
      var strategyLine = '';
      if (op === 'add') {
        if (a === 0 || b === 0) strategyLine = 'Strategy: Adding 0 keeps the same number.';
        else if (a === 1 || b === 1) strategyLine = 'Strategy: Adding 1 counts up one.';
        else if (a === b) strategyLine = 'Strategy (Double): ' + a + ' + ' + a + ' = ' + n + '.';
        else if (a + b === 10) strategyLine = 'Strategy (Make 10): ' + a + ' and ' + b + ' fill a full ten-frame.';
        else if (Math.abs(a - b) === 1) { var smA = Math.min(a, b); strategyLine = 'Strategy (Near double): ' + smA + ' + ' + smA + ' = ' + (smA * 2) + ', plus 1 more = ' + n + '.'; }
        else if (a + b > 10 && a < 10 && b < 10) { var bigA = Math.max(a, b), smlA = Math.min(a, b), to10 = 10 - bigA; strategyLine = 'Strategy (Make 10): ' + bigA + ' + ' + to10 + ' = 10, then 10 + ' + (smlA - to10) + ' = ' + n + '.'; }
        else strategyLine = 'Strategy (Count on): Start at ' + Math.max(a, b) + ' and count up ' + Math.min(a, b) + ' to ' + n + '.';
      } else if (op === 'sub') {
        if (b === 0) strategyLine = 'Strategy: Taking away 0 leaves the starting number.';
        else if (b === 1) strategyLine = 'Strategy: Taking away 1 counts back one.';
        else if (a === 10) strategyLine = 'Strategy (From 10): ' + b + ' + ' + n + ' = 10, so 10 \u2212 ' + b + ' = ' + n + '.';
        else if (a === b * 2) strategyLine = 'Strategy (Half a double): ' + b + ' + ' + b + ' = ' + a + ', so ' + a + ' \u2212 ' + b + ' = ' + n + '.';
        else if (a > 10 && n < 10 && b > 1) { var down10 = a - 10, rem10 = b - down10; strategyLine = 'Strategy (Bridge back to 10): ' + a + ' \u2212 ' + down10 + ' = 10, then 10 \u2212 ' + rem10 + ' = ' + n + '.'; }
        else strategyLine = 'Strategy (Think addition): ' + b + ' + ' + n + ' = ' + a + '.';
      } else if (op === 'mul') {
        if (a === 0 || b === 0) strategyLine = 'Strategy (\u00D7 0): Any number of groups of 0 equals 0.';
        else if (a === 1 || b === 1) strategyLine = 'Strategy (\u00D7 1): One group keeps the same number.';
        else if (a === 2 || b === 2) { var o2 = a === 2 ? b : a; strategyLine = 'Strategy (Double): ' + o2 + ' + ' + o2 + ' = ' + n + '.'; }
        else if (a === 5 || b === 5) { var o5 = a === 5 ? b : a; strategyLine = 'Strategy (Count by 5s): Skip-count by 5s ' + o5 + ' times to reach ' + n + '.'; }
        else if (a === 10 || b === 10) { var o10 = a === 10 ? b : a; strategyLine = 'Strategy (\u00D7 10): Put a 0 in the ones place: 10 \u00D7 ' + o10 + ' = ' + n + '.'; }
        else if (a === 9 || b === 9) { var o9 = a === 9 ? b : a; strategyLine = 'Use 10 groups minus 1. 10 \u00D7 ' + o9 + ' = ' + (10 * o9) + '. Then ' + (10 * o9) + ' \u2212 ' + o9 + ' = ' + n + '.'; }
        else if (a > 10 || b > 10) { var hi = a >= b ? a : b, lo = a >= b ? b : a, t10 = Math.floor(hi / 10) * 10, t1 = hi - t10; strategyLine = t1 > 0 ? 'Strategy (Tens and ones): (' + t10 + ' \u00D7 ' + lo + ' = ' + (t10 * lo) + ') + (' + t1 + ' \u00D7 ' + lo + ' = ' + (t1 * lo) + ') = ' + n + '.' : 'Strategy (Tens): ' + hi + ' \u00D7 ' + lo + ' = ' + n + '.'; }
        else if (a >= 6 && b >= 6) strategyLine = 'Split at 5 rows. 5 \u00D7 ' + b + ' = ' + (5 * b) + ' and ' + (a - 5) + ' \u00D7 ' + b + ' = ' + ((a - 5) * b) + '. Add ' + (5 * b) + ' + ' + ((a - 5) * b) + ' = ' + n + '.';
        else if (a === b) strategyLine = 'Strategy (Square): ' + a + ' equal rows of ' + a + ' make ' + n + '.';
        else if (a === 4 || b === 4) { var o4 = a === 4 ? b : a; strategyLine = 'Strategy (Double twice): ' + o4 + ' -> ' + (o4 * 2) + ' -> ' + n + '.'; }
        else if (a === 3 || b === 3) { var o3 = a === 3 ? b : a; strategyLine = 'Strategy (Double plus one group): (' + o3 + ' + ' + o3 + ' = ' + (o3 * 2) + ') + ' + o3 + ' = ' + n + '.'; }
        else strategyLine = 'Strategy: Build ' + a + ' equal groups of ' + b + ' to reach ' + n + '.';
      } else if (op === 'div') {
        if (a === 0) strategyLine = 'Strategy (0 \u00F7): Sharing 0 across ' + b + ' groups leaves 0 in each group.';
        else if (b === 1) strategyLine = 'Strategy (\u00F7 1): Putting everything into 1 group keeps the starting number.';
        else if (b === 2) strategyLine = 'Strategy (Split in half): ' + n + ' + ' + n + ' = ' + a + '.';
        else strategyLine = 'Strategy (Think multiplication): ' + b + ' \u00D7 ' + n + ' = ' + a + '.';
      }
      // The picture: rows of dots. 'a' is a filled dot, 'b' an open dot, 'x' a dot that is taken away.
      var rows = [];
      var fill = function (count, kind) { for (var i = 0; i < count; i++) { if (!rows.length || rows[rows.length - 1].length >= 10) rows.push([]); rows[rows.length - 1].push(kind); } };
      if (op === 'add' && a <= 20 && b <= 20 && a + b >= 1) { fill(a, 'a'); rows.push([]); fill(b, 'b'); }
      else if (op === 'sub' && a >= 1 && a <= 20 && b <= a) { fill(a - b, 'a'); fill(b, 'x'); }
      else if (op === 'mul' && a >= 1 && a <= 10 && b >= 1 && b <= 10) { for (var r = 0; r < a; r++) { rows.push([]); fill(b, 'a'); } }
      else if (op === 'div' && a >= 1 && b >= 1 && b <= 10 && n >= 1 && n <= 10 && n * b === a) { for (var q = 0; q < n; q++) { rows.push([]); fill(b, 'a'); } }
      rows = rows.filter(function (row) { return row.length > 0; });
      var addBridge = op === 'add' && a + b > 10 && a < 10 && b < 10 ? (10 - a) : 0;
      var mulSplit5 = op === 'mul' && a >= 6 && a <= 10 && b >= 1 && b <= 10;
      var subFrame10 = op === 'sub' && a > 10 && a - b < 10 && b > 1;
      var dot = function (kind, idx, len, rIdx) {
        var gap = ((idx + 1) % 5 === 0 && idx < len - 1) ? 'margin-right:8px;' : '';
        var isBridgeDot = addBridge > 0 && rIdx === 1 && idx < addBridge;
        if (addBridge > 0 && rIdx === 1 && idx === addBridge - 1 && idx < len - 1) gap = 'margin-right:10px;';
        var accentMul = mulSplit5 && rIdx >= 5;
        var stroke = (accentMul || isBridgeDot) ? 'var(--accent)' : 'var(--ink)';
        var fillCss = kind === 'a'
          ? ('background:' + stroke)
          : kind === 'b'
            ? 'background:transparent'
            : 'background:transparent;border-style:dashed;opacity:.6';
        var attrs = {
          'data-dot': kind,
          style: 'display:inline-block;box-sizing:border-box;width:16px;height:16px;margin:2px;' + gap + 'border-radius:50%;border:2px solid ' + stroke + ';' + fillCss,
        };
        if (isBridgeDot) attrs['data-ten-bridge'] = '1';
        return ctx.el('span', attrs);
      };
      var picture = rows.length ? ctx.el('div', { 'data-math-teach-model': '', 'aria-hidden': 'true', style: 'margin:8px 0;line-height:0' },
        rows.map(function (row, rIdx) {
          var isSplitRow = (op === 'mul' || op === 'div') && (rIdx + 1) % 5 === 0 && rIdx < rows.length - 1;
          var rowStyle = 'white-space:nowrap;' + (isSplitRow ? (mulSplit5 ? 'display:inline-block;border-bottom:2px dashed var(--accent);padding-bottom:5px;margin-bottom:6px;' : 'margin-bottom:6px;') : '');
          if (subFrame10 && rIdx === 0) rowStyle += 'display:inline-block;padding:3px 5px;border:1.5px solid var(--line);border-radius:8px;margin-bottom:4px;';
          var rAttrs = { 'data-dot-row': '', style: rowStyle };
          if (mulSplit5 && isSplitRow) rAttrs['data-split-after'] = '5';
          if (subFrame10 && rIdx === 0) rAttrs['data-bridge-ten'] = '1';
          var rowNode = ctx.el('div', rAttrs, row.map(function (k, idx) { return dot(k, idx, row.length, rIdx); }));
          return (mulSplit5 && isSplitRow) || (subFrame10 && rIdx === 0) ? ctx.el('div', {}, [rowNode]) : rowNode;
        })) : null;
      var modelNote = '';
      if (!rows.length) {
        if (op === 'mul' && (a === 0 || b === 0)) modelNote = 'Zero model: any number of groups of 0 has 0 dots in all.';
        else if (op === 'div' && a === 0) modelNote = 'Zero model: sharing 0 across ' + b + ' groups leaves 0 in each group.';
        else if (op === 'add' && a + b === 0) modelNote = 'Zero model: 0 and 0 more make 0.';
        else if (op === 'sub' && a === 0) modelNote = 'Zero model: starting with 0 and taking away 0 leaves 0.';
        else if (op === 'mul' && (a > 10 || b > 10)) {
          var hiM = a >= b ? a : b, loM = a >= b ? b : a, tM = Math.floor(hiM / 10) * 10, oM = hiM - tM;
          modelNote = oM > 0 ? 'Break apart by tens and ones: (' + tM + ' \u00D7 ' + loM + ' = ' + (tM * loM) + ') + (' + oM + ' \u00D7 ' + loM + ' = ' + (oM * loM) + ') = ' + n + '.' : 'Place-value picture: ' + hiM + ' groups of ' + loM + ' = ' + n + '.';
        } else if (op === 'div') modelNote = 'Equal groups picture: ' + n + ' groups of ' + b + ' make ' + a + '.';
        else modelNote = 'Place-value picture: break the numbers into tens and ones to reach ' + n + '.';
      }
      var also = t.also && t.also.word && t.also.answer != null ? ctx.fmt(L.math_teach_also || 'This goes with it: {fact} = {answer}.', { fact: String(t.also.word), answer: String(t.also.answer) }) : '';
      ctx.root.appendChild(ctx.el('div', { 'data-math-teach': '', role: 'group', 'aria-label': title, style: 'margin:12px auto 0;max-width:34rem;padding:12px 14px;border:2px solid var(--accent);border-radius:12px;background:var(--soft);text-align:left' }, [
        ctx.el('p', { style: 'margin:0 0 6px;font-weight:700', text: title }),
        ctx.el('p', { 'data-math-teach-fact': '', style: 'font-size:1.6rem;font-weight:700;margin:6px 0;font-variant-numeric:tabular-nums', text: fact + ' = ' + answer }),
        picture,
        modelNote ? ctx.el('p', { 'data-math-teach-model-note': '', style: 'margin:4px 0;font-size:1rem;line-height:1.45;color:var(--muted)', text: modelNote }) : null,
        line ? ctx.el('p', { 'data-math-teach-line': '', style: 'margin:4px 0;font-size:1.1rem;line-height:1.5', text: line }) : null,
        strategyLine ? ctx.el('p', { 'data-math-teach-strategy': '', style: 'margin:4px 0;font-size:1.05rem;line-height:1.45;font-weight:600', text: strategyLine }) : null,
        also ? ctx.el('p', { 'data-math-teach-also': '', style: 'margin:4px 0;font-size:1.1rem;line-height:1.5', text: also }) : null,
      ]));
      if (typeof ctx.support === 'function') ctx.support('taughtFact');
      if (typeof ctx.announce === 'function') ctx.announce(title + '. ' + fact + ' = ' + answer + '. ' + line + (strategyLine ? ' ' + strategyLine : '') + (also ? ' ' + also : ''));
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
      if (ctx.check) { ctx.answer(v, right); pad.lock(); return; }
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
        var cue = correction(Number(v));
        if (cue) {
          fix.hidden = false;
          fix.textContent = cue[1];
          if (cue[2] <= 10 && cue[3] <= 10) {
            for (var row = 0; row < cue[2]; row++) {
              fix.appendChild(ctx.el('span', { 'aria-hidden': 'true', style: 'display:block;text-align:center;line-height:1;letter-spacing:.3em;' + (row === 5 ? 'margin-top:.4em' : ''), text: '\u25cf'.repeat(cue[3]) }));
            }
          }
          input.setAttribute('aria-describedby', fix.id);
          if (!seen[cue[0]] && ctx.support) { ctx.support(cue[0]); seen[cue[0]] = true; }
        }
        focusPad();
      } else if (result === 'missed') teachCard();
    };
    set('');
    draw();
    ctx.root.appendChild(prompt);
    ctx.root.appendChild(say);
    if (!ctx.check && ctx.teachFact) ctx.root.appendChild(fix);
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
          if (ctx.support && !ctx.isDone()) ctx.support('workedExample');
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
