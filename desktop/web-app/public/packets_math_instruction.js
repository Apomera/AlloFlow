// Shared by the eight teacher-led math studios. Keep generated answer order stable across exports.
(function (root) {
  'use strict';

  function balanceAnswers(lines) {
    var seed = 1;
    var text = lines.join('\n');
    for (var i = 0; i < text.length; i++) seed = (Math.imul(seed, 31) + text.charCodeAt(i)) >>> 0;
    function pick(n) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor((seed / 4294967296) * n);
    }
    var counts = {};
    var last = -1;
    return lines.map(function (line) {
      var choices = line.split(' | ');
      var question = choices.shift();
      var n = choices.length;
      var key = choices.findIndex(function (s) { return s.charAt(0) === '*'; });
      if (n < 2 || key < 0) return line;
      var used = counts[n] || (counts[n] = choices.map(function () { return 0; }));
      var min = Math.min.apply(null, used);
      var available = [];
      used.forEach(function (count, j) { if (count === min && j !== last) available.push(j); });
      var slot = available.length ? available[pick(available.length)] : used.indexOf(min);
      used[slot]++;
      last = slot;
      var answer = choices.splice(key, 1)[0];
      for (var j = choices.length - 1; j > 0; j--) {
        var k = pick(j + 1);
        var swap = choices[j];
        choices[j] = choices[k];
        choices[k] = swap;
      }
      choices.splice(slot, 0, answer);
      return [question].concat(choices).join(' | ');
    }).join('\n');
  }

  // Only a first answer given without a prompt can earn a clean review day.
  function evidence(record) {
    if (!record || !record.finalGotIt) return 'pending';
    if (record.lastPrompted) return 'prompted';
    if (!record.firstTryGotIt) return 'corrected';
    if (record.isTransfer) return 'transferred';
    if (record.isFirmUp && record.laterReview) return 'retained';
    return 'independent';
  }

  function supports(record) {
    var parts = ['math_' + evidence(record)];
    if (record && record.prompted) parts.push('math_hint');
    if (record && Array.isArray(record.diagnostics)) {
      record.diagnostics.forEach(function (code) {
        if (typeof code === 'string' && /^diag_[a-z0-9_]+$/.test(code) && parts.indexOf(code) < 0) {
          parts.push(code);
        }
      });
    }
    return parts.join(';');
  }

  // Reopening a review on the same day is useful retrieval practice. Reserve
  // "Retained" for a check with a documented earlier lesson date.
  function laterReview(store, key, day) {
    var records = store && (store.facts || store.items);
    var row = records && records[key];
    if (!row || !day) return false;
    var dates = [row.lastMiss, row.updated].concat(row.firstTryDays || row.cleanDays || row.daysGotIt || []);
    return dates.some(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d) && d < day; });
  }

  // The studios keep their own problem formats, phases and visual controls. This
  // state machine keeps the original attempt and later evidence for each learner.
  function createModelSession(entries, opts, config) {
    var o = opts || {};
    var learners = Array.isArray(o.learners) && o.learners.length
      ? o.learners.slice(0, 6) : config.parseLearners(o.learner);
    var check = config.check || 'check';
    var queue = [];
    var seen = Object.create(null);
    function enqueue(entry, review) {
      if (!entry) return;
      var key = config.key ? config.key(entry) : entry.id;
      if (!key || seen[key]) return;
      seen[key] = true;
      queue.push({ entry: entry, key: key, isFirmUp: review, laterReview: review && laterReview(o.firmUpStore, key, o.day),
        isTransfer: !!(config.transferId && config.transferId === key), isRecheck: false, recheckNum: 0 });
    }
    (Array.isArray(o.firmUpEntries) ? o.firmUpEntries : []).forEach(function (entry) { enqueue(entry, true); });
    (Array.isArray(entries) ? entries : []).forEach(function (entry) { enqueue(entry, false); });

    var index = 0;
    var phase, shown, scaffoldStep, revealed, assisted, itemStarted;
    var twoState = !!config.twoStateCheck;
    var startedAt = Date.now();
    // Each mark replaces a row. Snapshots can safely share untouched rows.
    var rows = new Map();
    var history = [];
    function current() { return queue[index] || null; }
    function done() { return !current(); }
    function beginTurn() {
      var item = current();
      phase = item && (config.startAtCheck || item.isRecheck || item.isFirmUp || item.isTransfer) ? check : config.model;
      shown = revealed = assisted = false;
      scaffoldStep = 0;
      itemStarted = Date.now();
    }
    beginTurn();

    function advancePhase() {
      if (done()) return 'done';
      if (phase === config.model) {
        phase = config.guided;
        shown = !!config.showGuided;
        scaffoldStep = shown ? (twoState ? 2 : 1) : 0;
      } else if (phase === config.guided) {
        phase = check;
        shown = revealed = assisted = false;
        scaffoldStep = 0;
        itemStarted = Date.now();
      } else if (phase === 'fix') {
        index++;
        beginTurn();
      }
      return phase;
    }
    function toggle() {
      if (twoState) {
        if (phase === check && !revealed) {
          scaffoldStep = scaffoldStep === 0 ? 1 : (scaffoldStep === 1 ? 2 : 1);
          shown = scaffoldStep >= 1;
          assisted = true;
          return scaffoldStep >= 2;
        }
        scaffoldStep = scaffoldStep >= 2 ? 0 : 2;
        shown = scaffoldStep >= 2;
        return shown;
      }
      shown = !shown;
      scaffoldStep = shown ? 2 : 0;
      if (phase === check && shown && !revealed) assisted = true;
      return shown;
    }
    function hideScaffold() {
      scaffoldStep = 0;
      shown = false;
      return false;
    }
    function noteHint() {
      if (phase === check && !revealed) assisted = true;
      return assisted;
    }
    function cloneRow(row) {
      if (!row) return row;
      var copy = Object.assign({}, row, {
        diagnostics: Array.isArray(row.diagnostics) ? row.diagnostics.slice() : []
      });
      if (row.studentMarks) copy.studentMarks = Object.assign(Object.create(null), row.studentMarks);
      if (row.byLearner) {
        var bl = Object.create(null);
        Object.keys(row.byLearner).forEach(function (c) {
          var r = row.byLearner[c];
          bl[c] = r ? Object.assign({}, r, { diagnostics: Array.isArray(r.diagnostics) ? r.diagnostics.slice() : [] }) : r;
        });
        copy.byLearner = bl;
      }
      return copy;
    }
    function snapshotRows() {
      var snap = new Map();
      rows.forEach(function (v, k) { snap.set(k, cloneRow(v)); });
      return snap;
    }
    function record(previous, turn, right, prompted, elapsed) {
      var first = previous ? previous.firstTryCorrect : right && !prompted;
      return {
        key: turn.key, entry: turn.entry, isFirmUp: turn.isFirmUp, laterReview: turn.laterReview, isTransfer: turn.isTransfer,
        firstTryCorrect: first, firstTryGotIt: first, finalGotIt: right,
        rechecked: turn.isRecheck, recheckCorrect: turn.isRecheck ? right && !prompted : null,
        prompted: prompted || !!(previous && previous.prompted), lastPrompted: prompted,
        diagnostics: previous && Array.isArray(previous.diagnostics) ? previous.diagnostics.slice() : [],
        tries: previous ? previous.tries + 1 : 1, timeMs: (previous ? previous.timeMs : 0) + elapsed
      };
    }
    function noteDiagnostic(code) {
      var turn = current();
      var clean = typeof code === 'string' ? code.trim() : '';
      if (!turn || !/^diag_[a-z0-9_]+$/.test(clean)) return false;
      var row = rows.get(turn.key);
      if (!row) return false;
      if (!Array.isArray(row.diagnostics)) row.diagnostics = [];
      if (row.diagnostics.indexOf(clean) < 0) row.diagnostics.push(clean);
      if (row.byLearner) {
        var anyMissed = false;
        learners.forEach(function (c) {
          var lr = row.byLearner[c];
          if (lr && !lr.finalGotIt) {
            anyMissed = true;
            if (!Array.isArray(lr.diagnostics)) lr.diagnostics = [];
            if (lr.diagnostics.indexOf(clean) < 0) lr.diagnostics.push(clean);
          }
        });
        if (!anyMissed) {
          learners.forEach(function (c) {
            var lr = row.byLearner[c];
            if (lr) {
              if (!Array.isArray(lr.diagnostics)) lr.diagnostics = [];
              if (lr.diagnostics.indexOf(clean) < 0) lr.diagnostics.push(clean);
            }
          });
        }
      }
      return true;
    }
    function markGroup(marks, now) {
      var turn = current();
      if (!turn || phase !== check) return { done: done(), phase: phase };
      history.push({ index: index, phase: phase, queue: queue.slice(), rows: snapshotRows(),
        shown: shown, scaffoldStep: scaffoldStep, revealed: revealed, assisted: assisted });
      if (history.length > 30) history.shift();
      var elapsed = Math.max(0, (typeof now === 'number' ? now : Date.now()) - itemStarted);
      var previous = rows.get(turn.key);
      var byLearner = Object.create(null);
      var firstMarks = Object.create(null);
      var allRight = true;
      var anyPrompt = assisted;
      learners.forEach(function (code) {
        var mark = marks && marks[code];
        var right = mark === true || mark === 'prompted';
        var help = assisted || mark === 'prompted';
        var prior = previous && previous.byLearner[code];
        var result = record(prior, turn, right, help, elapsed);
        byLearner[code] = result;
        firstMarks[code] = result.firstTryCorrect;
        if (!right) allRight = false;
        if (help) anyPrompt = true;
      });
      var row = record(previous, turn, allRight, anyPrompt, elapsed);
      row.studentMarks = firstMarks;
      row.byLearner = byLearner;
      rows.set(turn.key, row);
      var schedule = (!allRight || anyPrompt) && turn.recheckNum < (config.maxRechecks || 2);
      if (schedule) {
        queue.splice(Math.min(queue.length, index + 1 + (config.gap || 2)), 0,
          Object.assign({}, turn, { isRecheck: true, recheckNum: turn.recheckNum + 1 }));
      }
      if (allRight) {
        index++;
        beginTurn();
      } else {
        phase = 'fix';
        shown = revealed = true;
        scaffoldStep = 2;
      }
      return { action: allRight ? 'next' : 'fix', done: done(), phase: phase, scheduledReturn: schedule };
    }

    function summary() {
      var outcomes = Array.from(rows.values());
      var byLearner = Object.create(null);
      learners.forEach(function (code) {
        byLearner[code] = outcomes.map(function (row) { return row.byLearner[code]; });
      });
      var end = Date.now();
      return {
        learners: learners.slice(), startedAt: startedAt, finishedAt: end,
        durationSec: Math.max(1, Math.round((end - startedAt) / 1000)),
        outcomes: outcomes, outcomesByLearner: byLearner,
        firstTryRight: outcomes.filter(function (r) { return r.firstTryCorrect; }),
        recheckRight: outcomes.filter(function (r) { return !r.firstTryCorrect && r.recheckCorrect; }),
        needFirmUp: outcomes.filter(function (r) { return !r.firstTryCorrect; }),
        taughtEntries: outcomes.map(function (r) { return r.entry; })
      };
    }
    var session = {
      learners: function () { return learners.slice(); },
      current: current, done: done, isDone: done, advancePhase: advancePhase,
      queue: function () { return queue.slice(); },
      totalTurns: function () { return queue.length; },
      index: function () { return index; },
      turnIndex: function () { return index; },
      phase: function () { return phase; },
      // The visual lessons can show unscored feedback between scored prompts.
      beginResponse: function () { if (phase === check) itemStarted = Date.now(); },
      revealed: function () { return revealed; },
      reveal: function () { if (phase === check) { shown = revealed = true; scaffoldStep = 2; } return revealed; },
      helped: function () { return assisted; },
      noteHint: noteHint,
      noteDiagnostic: noteDiagnostic,
      scaffoldLevel: function () { return scaffoldStep; },
      hideScaffold: hideScaffold,
      hintShown: function () { return twoState ? (scaffoldStep >= 1) : shown; },
      toggleHint: toggle,
      mark: function (value, now) {
        var marks = Object.create(null);
        learners.forEach(function (code) { marks[code] = value === 'prompted' ? value : !!value; });
        return markGroup(marks, now);
      },
      markGroup: markGroup,
      canUndo: function () { return history.length > 0; },
      undo: function () {
        var snap = history.pop();
        if (!snap) return false;
        index = snap.index; queue = snap.queue; rows = snap.rows; phase = snap.phase;
        shown = snap.shown; scaffoldStep = snap.scaffoldStep || 0; revealed = snap.revealed; assisted = snap.assisted;
        itemStarted = Date.now();
        return true;
      },
      summary: summary
    };
    if (config.control) {
      session[config.control + 'Shown'] = twoState
        ? function () { return scaffoldStep >= 2; }
        : session.hintShown;
      session['toggle' + config.control.charAt(0).toUpperCase() + config.control.slice(1)] = toggle;
    }
    return session;
  }

  function coachingChoices(kind, turn) {
    var p = turn.fact || turn.entry;
    var a = p.a, b = p.b;
    var choices = [];
    function add(label, cue, diagCode) { choices.push([label, cue, diagCode || '']); }
    if (kind === 'mt' || kind === 'am') {
      if (kind === 'am' && (p.mode === 'division' || p.kind === 'div')) {
        add('Missed a chunk', 'Check that all chunk dividends inside the boxes add up to ' + p.a + ', then sum the top partial quotients.', 'diag_missed_box');
        add('Lost a place value', 'Check trailing zeros on each partial quotient: tens times the divisor gives tens or hundreds.', 'diag_tens_zero');
        add('Guessed the quotient', 'Multiply each top partial quotient by ' + p.b + ' to confirm it rebuilds the chunk inside the box.', 'diag_guessed_quotient');
      } else if (kind === 'am' && (p.mode === 'binomial' || p.kind === 'binomial')) {
        add('Missed a box', 'Multiply every left term by every top term so all 4 boxes are filled before combining.', 'diag_missed_box');
        add('Did not combine like terms', 'Group the matching variable terms along the diagonal and add their coefficients carefully.', 'diag_like_terms');
      } else if (kind === 'am' || p.op === 'mul') {
        if (typeof a === 'number' && typeof b === 'number' && a && b && a + b !== a * b) {
          var sumLabel = Number.isInteger(a + b) ? String(a + b) : String(Math.round((a + b) * 100) / 100);
          add('Added the factors (' + sumLabel + ')', 'Draw ' + a + ' equal rows of ' + b + '. Count the objects in the rows. Adding the two labels counts something different.', 'diag_add_not_mul');
        }
        if (kind === 'am') {
          add('Missed a box', 'Trace each row across all the columns. Tick off each partial product once, then combine the products.', 'diag_missed_box');
          add('Lost a place value', 'Name the units first. Tens times ones give tens. Tens times tens give hundreds. Label each box with its units.', 'diag_tens_zero');
        } else if (a && b) {
          add('Missed a group', 'Point to one row at a time and add ' + b + ' for each row. Check that you counted exactly ' + a + ' rows.', 'diag_group_count');
        } else add('Used the other factor', 'Build the groups and check whether there are any objects in them. No objects gives a product of zero.', 'diag_zero_rule');
      } else if (p.op === 'div') {
        add('Confused groups and group size', 'Share ' + a + ' objects into ' + b + ' groups. Point to one group. The number in it is the quotient.', 'diag_group_count');
        add('Guessed the quotient', 'Multiply the proposed answer by ' + b + '. Does that rebuild the total of ' + a + '?', 'diag_guessed_quotient');
      }
    }
    if (kind === 'pv' || (kind === 'mt' && (p.op === 'add' || p.op === 'sub'))) {
      if (p.op === 'add' && p.isDecimal && p.needsOnesRegroup) {
        add('Missed the regrouped tenth', 'Ten hundredths trade for 1 tenth rod. Include that traded tenth when you count the tenths column.', 'diag_regroup_trade');
      } else if (p.op === 'add' && !p.isDecimal && a % 10 + b % 10 >= 10) {
        var ones = a % 10 + b % 10;
        add('Missed the new ten (' + (a + b - 10) + ')', 'There are ' + ones + ' ones. Circle 10, exchange them for one ten, and leave ' + (ones - 10) + ' ones. Include that new ten when you count the tens.', 'diag_regroup_trade');
      }
      if (p.op === 'sub' && (p.isDecimal ? p.needsOnesRegroup : (a % 10 < b % 10))) {
        add('Subtracted the smaller digit from the larger', (p.acrossZero ? 'Trade a larger unit across zero first. ' : '') +
          (p.isDecimal ? 'Trade 1 tenth for 10 hundredths before subtracting in the smallest place.' : ('Trade one ten for 10 ones. Now take ' + b % 10 + ' from ' + (10 + a % 10) + ' ones. Use one fewer ten in the tens column.')), 'diag_smaller_from_larger');
      }
      add('Counted the starting number', 'Put a finger on ' + a + '. Say “zero jumps” there. Count one only after the first move ' + (p.op === 'sub' ? 'left.' : 'right.'), 'diag_tick_count');
      add('Used the other operation', p.op === 'sub' ? 'Remove the amount being taken away. Add it back to your answer to check the starting number.' : 'Join both amounts. Check by removing one part from the total.', 'diag_wrong_operation');
    }
    if (kind === 'fr') {
      add('Used the bigger denominator', 'Draw equal wholes. Divide the first into ' + p.da + ' equal parts and the second into ' + p.db + ' equal parts. Compare the size of a single piece before counting pieces.', 'diag_whole_num_bias');
      add('Changed only one number', 'Split every piece in two. The shaded piece count doubles and the total piece count doubles. The amount shaded stays the same.', 'diag_additive_equiv');
      add('Reversed the symbol', 'Find the larger amount on the number line. The open end faces that amount. Use = when the points coincide.', 'diag_reversed_symbol');
    }
    if (kind === 'nl') {
      add('Jumped the wrong way', 'Put a finger on the starting value. The operation tells the direction. ' + (p.op === 'sub' ? 'Subtract a positive amount by moving left.' : 'Add a positive amount by moving right.'), 'diag_wrong_direction');
      add('Lost part of a jump', 'Label each jump with its size. Add the sizes and compare their sum with the amount you needed to move.', 'diag_lost_jump_part');
    }
    if (kind === 'bs') {
      add('Changed one side only', 'Make the same move on both pans. Compare the two sides after the move. They must still have the same value.', 'diag_unbalanced_move');
      if (p.a > 1) add('Stopped before dividing', 'The total belongs to ' + p.a + ' equal groups. Divide both sides by ' + p.a + ' to find the value of one group.', 'diag_forgot_divide');
      add('Chose the wrong inverse', 'Read the operation attached to the variable. Undo it, then put your proposed value into the original equation to check both sides.', 'diag_inverse_sign');
    }
    if (kind === 'tm') {
      if (p.mode === 'tell') {
        add('Read the next hour', 'Follow the short hand back to the last hour mark it reached. ' +
          (p.nearNextHour ? 'It is near ' + (p.start.h % 12 + 1) + ' but still in the ' + p.start.h + ' o’clock zone.' : 'The long hand tells how far through that hour we are.'), 'diag_clock_drift');
        add('Read the minute hand as hours', 'Start at 12 with zero minutes. Count five minutes per large mark, then count the remaining small ticks one at a time.', 'diag_clock_hand_swap');
      } else {
        add('Counted an hour as 100 minutes', 'Mark the next full hour if the interval crosses one. Count the minutes on each side. Each complete hour is 60 minutes.', 'diag_hour_100_min');
        add('Confused duration and clock time', p.mode === 'add' ? 'Start on the given time and jump forward by the duration. Read where you land.' : 'Label the starting and ending times. Add the sizes of the jumps between them.', 'diag_duration_vs_clock');
      }
    }
    if (kind === 'wp') {
      add('Chose by a keyword', 'Cover the numbers. Retell what is happening. Point to what is known and what is missing on the diagram before choosing an operation.', 'diag_keyword_trap');
      add('Found a different quantity', 'Read the final question aloud. Label the missing part with its unit, write the equation with a box for that part, then check your answer against the story.', 'diag_wrong_quantity');
    }
    return choices;
  }

  function rehearse(doc, prefix, item, clock) {
    var p = item.entry || item.fact;
    var problem = prefix === 'fr' ? p.labelA + '  ?  ' + p.labelB
      : item.expr || p.expr || p.story || p.displayEq || p.taskText;
    var prevFocus = doc.activeElement;
    var modal = doc.createElement('dialog');
    modal.className = 'math-retry';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'retry-question');
    var restored = false;
    function restoreFocus() {
      if (restored) return;
      restored = true;
      if (prevFocus && prevFocus.isConnected && typeof prevFocus.focus === 'function') {
        try { prevFocus.focus(); } catch (_) {}
      }
    }
    function add(tag, text, cls) {
      var element = doc.createElement(tag);
      element.textContent = text;
      if (cls) element.className = cls;
      modal.appendChild(element);
      return element;
    }
    add('p', 'Try together · unscored', 'hint');
    add('h2', problem).id = 'retry-question';
    if (clock) modal.appendChild(clock.cloneNode(true));
    add('p', 'Work the first step together. Then ask the student to finish and explain the answer.');
    var controls = add('div', '', 'actions');
    function action(label, advance) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = advance ? 'btn btn-primary' : 'btn';
      b.textContent = label;
      b.onclick = function () {
        if (modal.close) modal.close();
        modal.remove();
        restoreFocus();
        if (advance) doc.getElementById(prefix + '-fix-continue').click();
      };
      controls.appendChild(b);
    }
    action('Continue after practice', true);
    action('Show the model again', false);
    modal.addEventListener('keydown', function (event) {
      event.stopPropagation();
      if (event.key === 'Escape' && !modal.showModal) {
        event.preventDefault();
        modal.remove();
        restoreFocus();
      }
    });
    modal.addEventListener('close', function () { modal.remove(); restoreFocus(); });
    doc.body.appendChild(modal);
    if (modal.showModal) modal.showModal();
    else modal.setAttribute('open', '');
  }

  function renderCorrection(doc, prefix, session) {
    var item = session.current();
    var host = doc.getElementById(prefix + '-coach');
    if (!host) return;
    var plan = doc.getElementById(prefix + '-return-plan');
    if (plan) {
      var gap = session.queue().slice(session.index() + 1).findIndex(function (q) { return q.key === item.key; });
      plan.textContent = gap < 0 ? 'Keep this problem for review next lesson.'
        : gap === 0 ? 'This will come back next. Pause or do another problem aloud before checking.'
        : 'This will come back after ' + gap + (gap === 1 ? ' other problem.' : ' other problems.');
    }
    var choices = coachingChoices(prefix, item);
    if (host.turn === item) return;
    host.turn = item;
    host.replaceChildren();
    if (!choices.length) return;
    var label = doc.createElement('strong');
    label.textContent = 'What did you notice?';
    host.appendChild(label);
    var controls = doc.createElement('div');
    controls.className = 'actions';
    var cue = doc.createElement('p');
    cue.setAttribute('role', 'status');
    cue.setAttribute('aria-live', 'polite');
    cue.hidden = true;
    choices.forEach(function (choice) {
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = choice[0];
      btn.addEventListener('click', function () {
        Array.prototype.forEach.call(controls.children, function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        if (choice[2] && typeof session.noteDiagnostic === 'function') session.noteDiagnostic(choice[2]);
        cue.textContent = choice[1] + ' Try the step together, then have the student explain it.';
        cue.hidden = false;
      });
      controls.appendChild(btn);
    });
    host.appendChild(controls);
    host.appendChild(cue);
    var retry = doc.createElement('button');
    retry.type = 'button';
    retry.className = 'btn';
    retry.textContent = 'Cover and try together';
    retry.addEventListener('click', function () { rehearse(doc, prefix, item, host.clock); });
    host.appendChild(retry);
  }

  function renderSupport(doc, prefix, session, rerender, resetMarks) {
    var ph = session.phase();
    var check = ph === 'check' || ph === 'solve' || ph === 'ask';
    var single = session.learners().length === 1;
    function el(id) { return doc.getElementById(prefix + '-' + id); }
    if (prefix === 'tm' && check && !session.revealed() && !session.hintShown()) {
      // Retain the unmarked face to ask a telling-time question without its answer.
      var clock = el('visual').querySelector('svg');
      el('coach').clock = clock && clock.cloneNode(true);
    }
    var hint = el('help-visual');
    if (hint) {
      hint.hidden = !check || session.revealed();
      hint.setAttribute('aria-pressed', String(session.hintShown()));
      hint.textContent = session.hintShown() ? 'Hide visual hint' : 'Show visual hint';
      hint.onclick = function () { session.toggleHint(); rerender(); };
    }
    var prompted = el('prompted');
    if (prompted) {
      prompted.hidden = !check || !single || session.helped();
      prompted.onclick = function () { session.mark('prompted'); resetMarks(); rerender(); };
    }
    var note = el('help-note');
    if (note) {
      note.hidden = !check;
      note.textContent = session.helped()
        ? 'A hint was shown. Correct answers count as prompted. Check again without the hint.'
        : single ? 'Use “Correct with help” if you gave a cue. Reveal checks an answer already given.'
          : 'Tap a student to cycle through Got it, Not yet and With help. Then record the group marks.';
    }
    if (check && session.helped()) el('got-it').textContent = (single ? 'Correct with help' : 'All correct with help') + ' (G)';
    if (ph === 'fix') renderCorrection(doc, prefix, session);
    else if (el('coach')) el('coach').turn = null;
  }

  function renderEvidence(doc, prefix, summary) {
    var host = doc.getElementById(prefix + '-evidence');
    if (!host) return;
    var counts = { independent: 0, prompted: 0, corrected: 0, retained: 0, transferred: 0, pending: 0 };
    var labels = { independent: 'Independent', prompted: 'Prompted', corrected: 'Corrected', retained: 'Retained', transferred: 'Transferred', pending: 'Not yet' };
    summary.outcomes.forEach(function (row) { counts[evidence(row)]++; });
    host.textContent = Object.keys(counts).filter(function (k) { return counts[k]; }).map(function (k) {
      return labels[k] + ' ' + counts[k];
    }).join(' · ');
    var assisted = summary.outcomes.filter(function (r) { return r.prompted; }).length;
    if (assisted) host.textContent += '. Help was used on ' + assisted + (assisted === 1 ? ' item.' : ' items.') + ' Revisit these without hints.';
  }

  function groupButton(btn, code, pending, session) {
    function label() {
      var mark = pending[code];
      var helped = mark === 'prompted' || session.helped();
      btn.setAttribute('aria-pressed', mark === false ? 'false' : (helped ? 'mixed' : 'true'));
      btn.textContent = code + ' · ' + (mark === false ? 'Not yet' : (helped ? 'With help' : 'Got it'));
    }
    btn.setAttribute('data-learner-chip', code);
    btn.addEventListener('click', function () {
      var mark = pending[code];
      pending[code] = mark === false ? (session.helped() ? true : 'prompted') : (mark === 'prompted' ? true : false);
      label();
    });
    label();
  }

  var MATH_DIAG_COACHING = {
    diag_order_ops_ltr: {
      code: 'diag_order_ops_ltr',
      label: 'Left-to-right order of operations',
      summary: 'Evaluated the expression strictly left to right instead of honoring grouping symbols and multiplication or division priority.',
      concrete: 'Build equal groups with counters for the multiplication or division chunk first, then combine or remove the remaining single counters.',
      representational: 'Draw a box around the grouping symbols or the multiplication/division chunk before computing any addition or subtraction.',
      abstract: 'Rewrite the expression line by line replacing only one boxed chunk at a time, then compare with the left-to-right attempt.',
      studioHref: 'packets-math-secondary.html#strand=rational_ops',
      studioLabel: 'Secondary Math · Rational Operations',
      altStudioHref: 'packets-math-studio.html#from=results',
      altStudioLabel: 'Math Intervention Studio'
    },
    diag_one_side_only: {
      code: 'diag_one_side_only',
      label: 'Changed one side only',
      summary: 'Applied an operation to one side of the equation without keeping both sides balanced.',
      concrete: 'Place equal counter sets on both pans of a balance model and remove or add the same amount on both pans to keep them level.',
      representational: 'Draw a vertical line through the equals sign and write the matching inverse step directly underneath both sides.',
      abstract: 'Complete both sides before simplifying, then substitute the solution back into the original equation to verify equality.',
      studioHref: 'packets-balance-teach.html#from=results',
      studioLabel: 'Teach Balance-Scale Equations',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      altStudioLabel: 'Secondary Math · Proportions & Algebra'
    },
    diag_wrong_inverse: {
      code: 'diag_wrong_inverse',
      label: 'Used same operation instead of inverse',
      summary: 'Repeated the operation shown in the equation instead of applying its inverse to isolate the variable.',
      concrete: 'Model the equation with algebra tiles or cups and counters; show that adding more counters grows the side instead of creating zero pairs.',
      representational: 'Label the operation attached to the variable and draw an arrow to its opposite pair (add/subtract or multiply/divide) before solving.',
      abstract: 'Apply the inverse operation to both sides, confirm the constant cancels to zero or one, and substitute to check.',
      studioHref: 'packets-balance-teach.html#from=results',
      studioLabel: 'Teach Balance-Scale Equations',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      altStudioLabel: 'Secondary Math · Proportions & Algebra'
    },
    diag_distribute_second_term: {
      code: 'diag_distribute_second_term',
      label: 'Forgot to distribute to second term',
      summary: 'Multiplied the outside factor by only the first term inside parentheses and left the second term unchanged.',
      concrete: 'Build repeated groups of the entire binomial (such as 3 groups of x and 4) with tiles so both parts scale together.',
      representational: 'Sketch a 1-by-2 area-model rectangle with the outside factor on the left and both inside terms across the top, filling both boxes.',
      abstract: 'Draw distribution arcs from the outside factor to every term inside the parentheses, record both partial products, and simplify.',
      studioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      studioLabel: 'Secondary Math · Proportions & Algebra',
      altStudioHref: 'packets-area-model-teach.html#from=results',
      altStudioLabel: 'Teach Multiplication Area Models'
    },
    diag_inequality_flip_sign: {
      code: 'diag_inequality_flip_sign',
      label: 'Did not reverse inequality sign',
      summary: 'Multiplied or divided both sides of an inequality by a negative number without reversing the inequality direction.',
      concrete: 'Mark two numbers such as 2 and 5 on a floor or desk number line (2 < 5), then reflect both across zero to -2 and -5 to see the order reverse.',
      representational: 'Highlight the negative coefficient before dividing, circle the inequality symbol as a reversal reminder, and shade the solution ray.',
      abstract: 'Solve the inequality, reverse the symbol when multiplying or dividing by a negative, and test a value from the shaded region in the original statement.',
      studioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      studioLabel: 'Secondary Math · Proportions & Algebra',
      altStudioHref: 'packets-number-line-teach.html#from=results',
      altStudioLabel: 'Teach Open Number Lines & Integers'
    },
    diag_slope_inverted_run_rise: {
      code: 'diag_slope_inverted_run_rise',
      label: 'Inverted slope as run over rise',
      summary: 'Computed horizontal change over vertical change instead of vertical rise over horizontal run.',
      concrete: 'Walk up and over on a stair or pegboard grid, naming vertical height first and horizontal step second.',
      representational: 'Draw a right-angled rise/run triangle between two plotted grid points, labeling the vertical leg "rise (change in y)" first.',
      abstract: 'Write m = (y2 - y1) / (x2 - x1) before substituting coordinates, keeping y-values in the numerator and x-values in the denominator.',
      studioHref: 'packets-math-secondary.html#strand=geometry_data',
      studioLabel: 'Secondary Math · Geometry & Data',
      altStudioHref: 'packets-math-studio.html#from=results',
      altStudioLabel: 'Math Intervention Studio'
    },
    diag_area_perimeter_swap: {
      code: 'diag_area_perimeter_swap',
      label: 'Swapped area and perimeter',
      summary: 'Used the perimeter sum when area was asked, or multiplied side lengths when outer boundary perimeter was asked.',
      concrete: 'Cover the inside of a rectangle with square tiles for area, then trace the outer border with string or unit strips for perimeter.',
      representational: 'Label the grid with square units inside ("cover = area") and linear edge lengths around the outside ("fence = perimeter").',
      abstract: 'Write the matching formula with explicit units (square units for area, single linear units for perimeter) before calculating.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Multiplication Area Models',
      altStudioHref: 'packets-math-secondary.html#strand=geometry_data',
      altStudioLabel: 'Secondary Math · Geometry & Data'
    },
    diag_median_unsorted: {
      code: 'diag_median_unsorted',
      label: 'Found median without sorting data',
      summary: 'Selected the middle number in the given list without ordering the values from least to greatest first.',
      concrete: 'Write each data value on a separate slip of paper and physically line the slips up from smallest to largest before finding the middle.',
      representational: 'Plot every value on a number-line dot plot and cross off pairs from the lowest and highest ends inward toward the center.',
      abstract: 'Rewrite the ordered dataset, verify the count matches the original list, and take the middle value (or average of the two middle values).',
      studioHref: 'packets-math-secondary.html#strand=geometry_data',
      studioLabel: 'Secondary Math · Geometry & Data',
      altStudioHref: 'packets-math-studio.html#from=results',
      altStudioLabel: 'Math Intervention Studio'
    },
    diag_sign_error: {
      code: 'diag_sign_error',
      label: 'Signed-number direction or sign error',
      summary: 'Dropped a negative sign, flipped the final sign, or moved the wrong direction across zero.',
      concrete: 'Use two-color zero-pair chips (+1 yellow, -1 red) to pair and cancel opposites, then count the color that remains.',
      representational: 'Mark zero on an open number line, place a starting dot on the first number, and draw a labeled arrow left for subtracting or adding negatives and right for adding positives.',
      abstract: 'Predict the sign of the answer before computing magnitude, then verify whether the move crosses zero.',
      studioHref: 'packets-number-line-teach.html#from=results',
      studioLabel: 'Teach Open Number Lines & Integers',
      altStudioHref: 'packets-math-secondary.html#strand=rational_ops',
      altStudioLabel: 'Secondary Math · Rational Operations'
    },
    diag_frac_add_den: {
      code: 'diag_frac_add_den',
      label: 'Added fraction denominators directly',
      summary: 'Added or subtracted both numerators and denominators straight across instead of finding a common unit size.',
      concrete: 'Align fraction strips of the same whole and trade pieces until both fractions use equal-size parts before joining them.',
      representational: 'Draw two equal-length fraction bars partitioned into a common denominator so the student sees the piece size stays the same when counting shaded parts.',
      abstract: 'Rename both fractions with a common denominator, add or subtract only the numerators, keep the common denominator, and simplify.',
      studioHref: 'packets-fraction-teach.html#from=results',
      studioLabel: 'Teach Fraction Comparison',
      altStudioHref: 'packets-math-studio.html#from=results',
      altStudioLabel: 'Math Intervention Studio'
    },
    diag_decimal_place: {
      code: 'diag_decimal_place',
      label: 'Misaligned decimal place value',
      summary: 'Shifted the decimal point or lined up digits on the right instead of aligning tenths, hundredths, and decimal points.',
      concrete: 'Model tenths with base-ten rods and hundredths with unit cubes so the student trades 10 hundredths for 1 tenth before combining.',
      representational: 'Write each number in a place-value grid (Tens | Ones | . | Tenths | Hundredths) with decimal points stacked vertically and trailing zeros filled in.',
      abstract: 'Estimate the answer with whole numbers first, align the decimal points vertically, compute, and check reasonableness against the estimate.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-math-studio.html#from=results',
      altStudioLabel: 'Math Intervention Studio'
    },
    diag_eq_inverse: {
      code: 'diag_eq_inverse',
      label: 'Applied same operation in equation',
      summary: 'Applied the same arithmetic operation shown in the equation instead of its inverse to solve for the unknown.',
      concrete: 'Build the equation with balance counters and show how removing the known part reveals the unknown weight on the other pan.',
      representational: 'Draw a two-pan balance sketch, name the inverse operation underneath both sides, and cross out the canceled constant.',
      abstract: 'Isolate the variable step by step using inverse operations on both sides, then plug the answer back into the original equation to verify.',
      studioHref: 'packets-balance-teach.html#from=results',
      studioLabel: 'Teach Balance-Scale Equations',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      altStudioLabel: 'Secondary Math · Proportions & Algebra'
    }
  };

  function getDiagCoaching(code) {
    var clean = typeof code === 'string' ? code.trim().toLowerCase() : '';
    if (!clean || !Object.prototype.hasOwnProperty.call(MATH_DIAG_COACHING, clean)) return null;
    return Object.assign({}, MATH_DIAG_COACHING[clean]);
  }

  var api = {
    balanceAnswers: balanceAnswers, createModelSession: createModelSession,
    coachingChoices: coachingChoices,
    MATH_DIAG_COACHING: MATH_DIAG_COACHING, getDiagCoaching: getDiagCoaching,
    evidence: evidence, supports: supports, renderEvidence: renderEvidence, laterReview: laterReview,
    groupButton: groupButton, renderSupport: renderSupport
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlloPacketMathInstruction = api;
})(typeof window !== 'undefined' ? window : null);
