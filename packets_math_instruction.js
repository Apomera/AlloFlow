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
      studioHref: 'packets-coord-teach.html#from=results',
      studioLabel: 'Coordinate Plane & Linear Studio',
      altStudioHref: 'packets-math-secondary.html#strand=geometry_data',
      altStudioLabel: 'Secondary Math · Geometry & Data'
    },
    diag_area_perimeter_swap: {
      code: 'diag_area_perimeter_swap',
      label: 'Swapped area and perimeter',
      summary: 'Used the perimeter sum when area was asked, or multiplied side lengths when outer boundary perimeter was asked.',
      concrete: 'Cover the inside of a rectangle with square tiles for area, then trace the outer border with string or unit strips for perimeter.',
      representational: 'Label the grid with square units inside ("cover = area") and linear edge lengths around the outside ("fence = perimeter").',
      abstract: 'Write the matching formula with explicit units (square units for area, single linear units for perimeter) before calculating.',
      studioHref: 'packets-geom-teach.html#from=results',
      studioLabel: 'Geometry, Angles & Volume Studio',
      altStudioHref: 'packets-area-model-teach.html#from=results',
      altStudioLabel: 'Teach Multiplication Area Models'
    },
    diag_median_unsorted: {
      code: 'diag_median_unsorted',
      label: 'Found median without sorting data',
      summary: 'Selected the middle number in the given list without ordering the values from least to greatest first.',
      concrete: 'Write each data value on a separate slip of paper and physically line the slips up from smallest to largest before finding the middle.',
      representational: 'Plot every value on a number-line dot plot and cross off pairs from the lowest and highest ends inward toward the center.',
      abstract: 'Rewrite the ordered dataset, verify the count matches the original list, and take the middle value (or average of the two middle values).',
      studioHref: 'packets-data-teach.html#from=results',
      studioLabel: 'Data, Statistics & Probability Studio',
      altStudioHref: 'packets-math-secondary.html#strand=geometry_data',
      altStudioLabel: 'Secondary Math · Geometry & Data'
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
    },
    diag_add_not_mul: {
      code: 'diag_add_not_mul',
      label: 'Added factors instead of multiplying',
      summary: 'Combined the two factors with addition instead of building equal groups or a rectangular area.',
      concrete: 'Build equal rows of counters (a rows of b) and compare the full grid against simply laying a counters next to b counters.',
      representational: 'Draw an a-by-b array or area box and label every row with its repeated count before summing.',
      abstract: 'Write the repeated-addition sum alongside a × b and verify that the product grows with the number of equal groups.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Multiplication Area Models',
      altStudioHref: 'packets-math-teach.html#from=results',
      altStudioLabel: 'Teach Math Facts (On Screen)'
    },
    diag_additive_equiv: {
      code: 'diag_additive_equiv',
      label: 'Used addition instead of scaling for equivalent fractions',
      summary: 'Added the same number to numerator and denominator (or changed only one number) instead of multiplying both by the same scale factor.',
      concrete: 'Fold a paper fraction strip so every equal piece splits into 2 or 3 smaller pieces; notice both shaded count and total parts multiply together.',
      representational: 'Overlay a common-denominator partition grid onto equal-length fraction bars and verify the shaded edge aligns.',
      abstract: 'Multiply numerator and denominator by n/n (= 1) so the fraction value stays invariant.',
      studioHref: 'packets-fraction-teach.html#from=results',
      studioLabel: 'Teach Fraction Comparison',
      altStudioHref: 'packets-math-routines.html#routine=equivalent-fractions',
      altStudioLabel: 'Visual Math Lessons · Equivalent Fractions'
    },
    diag_clock_ampm: {
      code: 'diag_clock_ampm',
      label: 'Missed AM/PM crossing on elapsed time',
      summary: 'Crossed 12:00 without switching between AM and PM during an elapsed-time jump.',
      concrete: 'Trace a 24-hour day strip split at 12:00 noon and 12:00 midnight while moving an analog clock hand past 12.',
      representational: 'Mark 12:00 noon or midnight as a bold benchmark on an open elapsed-time number line and label AM/PM on each side.',
      abstract: 'Jump to 12:00 first, flip AM/PM once the hand passes 12:00, then add the remaining hours and minutes.',
      studioHref: 'packets-time-teach.html#from=results',
      studioLabel: 'Teach Clocks & Elapsed Time',
      altStudioHref: 'packets-manipulatives.html#activity=manip_clock',
      altStudioLabel: 'Visual Math Manipulatives · Clock'
    },
    diag_clock_drift: {
      code: 'diag_clock_drift',
      label: 'Read the next hour early near :45–:59',
      summary: 'Read the hour hand as the upcoming hour when the minute hand is close to 12.',
      concrete: 'Sweep the minute hand slowly from :00 to :55 on a geared clock so the student watches the hour hand glide through the hour zone without crossing the next numeral.',
      representational: 'Shade each hour zone (from one numeral up to, but not including, the next) on a paper clock face and trace the short hand back to the numeral it passed.',
      abstract: 'Verify that any minute from :45 to :59 belongs to the hour just passed before writing H:MM.',
      studioHref: 'packets-time-teach.html#from=results',
      studioLabel: 'Teach Clocks & Elapsed Time',
      altStudioHref: 'packets-manipulatives.html#activity=manip_clock',
      altStudioLabel: 'Visual Math Manipulatives · Clock'
    },
    diag_clock_hand_swap: {
      code: 'diag_clock_hand_swap',
      label: 'Swapped hour and minute hands',
      summary: 'Read the long minute hand as the hour or read the short hour hand as minutes.',
      concrete: 'Use color-coded clock hands (short = hour, long = minutes) and say "short word hour = short hand, longer word minute = long hand."',
      representational: 'Label an inner ring (1–12 hours) and an outer ring (00–55 by fives) on a clock diagram.',
      abstract: 'Record the hour from the short hand first, then count by 5s and 1s to the long hand for minutes.',
      studioHref: 'packets-time-teach.html#from=results',
      studioLabel: 'Teach Clocks & Elapsed Time',
      altStudioHref: 'packets-manipulatives.html#activity=manip_clock',
      altStudioLabel: 'Visual Math Manipulatives · Clock'
    },
    diag_clock_numeral_min: {
      code: 'diag_clock_numeral_min',
      label: 'Read clock numeral directly as minutes',
      summary: 'Recorded the numeral the minute hand pointed to (e.g. :04 at the 4) instead of counting by 5-minute intervals.',
      concrete: 'Snap 5-bead groups around each numeral on a geared clock face so every numeral visibly marks a jump of 5 minutes.',
      representational: 'Label the outer minute ring (:05, :10, :15, … :55) around the 1–12 numerals and skip-count by 5s from 12.',
      abstract: 'Multiply the numeral by 5 and add any single minute ticks past that mark.',
      studioHref: 'packets-time-teach.html#from=results',
      studioLabel: 'Teach Clocks & Elapsed Time',
      altStudioHref: 'packets-manipulatives.html#activity=manip_clock',
      altStudioLabel: 'Visual Math Manipulatives · Clock'
    },
    diag_digit_swap: {
      code: 'diag_digit_swap',
      label: 'Reversed place-value digits',
      summary: 'Swapped tens and ones (or hundreds and tens) when building or writing a multi-digit number.',
      concrete: 'Build the number on a labeled Base-Ten Place-Value Mat (Hundreds | Tens | Ones) and count each column from left to right.',
      representational: 'Write expanded form directly underneath each block column (e.g., 40 + 7 = 47 vs 70 + 4 = 74) and compare magnitudes.',
      abstract: 'Read the place name aloud for each digit before writing standard form.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-manipulatives.html#activity=manip_base_ten',
      altStudioLabel: 'Visual Math Manipulatives · Base-Ten Blocks'
    },
    diag_forgot_divide: {
      code: 'diag_forgot_divide',
      label: 'Stopped before dividing by coefficient',
      summary: 'Isolated ax = k correctly on the balance scale but stopped before dividing both sides by a to find a single x.',
      concrete: 'Place equal x-boxes on the left pan and split the unit weights on the right pan into that many equal piles so each x-box gets one share.',
      representational: 'Draw division bars underneath both sides of ax = k and circle one group to show x = k / a.',
      abstract: 'Finish by dividing both sides by the coefficient of x, then substitute x back into the original equation.',
      studioHref: 'packets-balance-teach.html#from=results',
      studioLabel: 'Teach Balance-Scale Equations',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      altStudioLabel: 'Secondary Math · Proportions & Algebra'
    },
    diag_regroup_trade: {
      code: 'diag_regroup_trade',
      label: 'Missed a 10-for-1 place-value trade',
      summary: 'Left 10 or more units in one place-value column or forgot to include a traded ten/hundred when adding or subtracting.',
      concrete: 'Bundle 10 ones cubes into 1 ten rod (or unbundle 1 ten rod into 10 ones) physically on a Place-Value Mat before counting columns.',
      representational: 'Circle groups of 10 in a base-ten sketch with an arrow moving the bundled unit into the next column left.',
      abstract: 'Record the traded 1 above the next place-value column (or cross out and rename during subtraction) and check with expanded form.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-math-studio.html#from=results&skill=trade',
      altStudioLabel: 'Math Intervention Studio · Trade'
    },
    diag_tens_zero: {
      code: 'diag_tens_zero',
      label: 'Dropped place-value zero in partial products',
      summary: 'Multiplied the leading digits (e.g., 20 × 30 as 60 instead of 600) and lost a trailing zero.',
      concrete: 'Build tens-by-ones and tens-by-tens with base-ten rods and flats so 10 × 10 visibly forms a 100-flat.',
      representational: 'Label every box in an area model with explicit place units ("2 tens × 3 tens = 6 hundreds = 600").',
      abstract: 'Estimate the product with rounded factors first, compute each partial product with place-value zeros, and verify magnitude.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Multiplication Area Models',
      altStudioHref: 'packets-math-studio.html#from=results&skill=areaTwoDigit',
      altStudioLabel: 'Math Intervention Studio · Area Model'
    },
    diag_tick_count: {
      code: 'diag_tick_count',
      label: 'Counted starting tick mark instead of jumps',
      summary: 'Counted the starting number as jump 1 on a number line, landing off by 1.',
      concrete: 'Place a finger on the starting mark and say "zero jumps," counting "one" only when the finger lands on the next mark.',
      representational: 'Draw curved jump arcs between tick marks and number each arc (1, 2, 3…) instead of numbering the ticks.',
      abstract: 'Verify landing position by checking start ± total jump length = end.',
      studioHref: 'packets-number-line-teach.html#from=results',
      studioLabel: 'Teach Open Number Lines & Integers',
      altStudioHref: 'packets-math-routines.html#routine=count-on',
      altStudioLabel: 'Visual Math Lessons · Count On'
    },
    diag_whole_num_bias: {
      code: 'diag_whole_num_bias',
      label: 'Compared fraction denominators as whole numbers',
      summary: 'Assumed a larger denominator means a larger fraction instead of recognizing that more equal cuts make smaller pieces.',
      concrete: 'Compare identical-length fraction strips cut into 3 parts vs 6 parts to see that 1/3 is physically longer than 1/6.',
      representational: 'Align two equal-whole fraction bars or plot both fractions on the same 0–1 number line against the 1/2 benchmark.',
      abstract: 'Compare unit piece sizes first or rename both fractions to a common denominator before choosing <, =, or >.',
      studioHref: 'packets-fraction-teach.html#from=results',
      studioLabel: 'Teach Fraction Comparison',
      altStudioHref: 'packets-math-studio.html#from=results&skill=compareHalf',
      altStudioLabel: 'Math Intervention Studio · Compare to 1/2'
    },
    diag_wrong_direction: {
      code: 'diag_wrong_direction',
      label: 'Moved the wrong direction on the number line',
      summary: 'Jumped right when subtracting (or adding a negative) or jumped left when adding a positive.',
      concrete: 'Walk forward (right) for adding positives and backward (left) for subtracting or adding negatives on a desk/floor number line.',
      representational: 'Draw a directional arrow above the operation symbol before sketching any labeled jump arcs.',
      abstract: 'Predict whether the answer must be greater or less than the starting value before computing.',
      studioHref: 'packets-number-line-teach.html#from=results',
      studioLabel: 'Teach Open Number Lines & Integers',
      altStudioHref: 'packets-math-studio.html#from=results&skill=signedOps',
      altStudioLabel: 'Math Intervention Studio · Signed Ops'
    },
    diag_zero_placeholder: {
      code: 'diag_zero_placeholder',
      label: 'Omitted zero placeholder in multi-digit numbers',
      summary: 'Dropped an empty place-value column (writing 24 instead of 204 for 2 hundreds, 0 tens, 4 ones).',
      concrete: 'Place 2 hundred-flats and 4 ones-cubes on a 3-column mat, pointing to the empty Tens column and placing a 0 card in it.',
      representational: 'Write every place-value header (H | T | O) and fill a digit in every column, including 0 for empty places.',
      abstract: 'Check standard form against expanded form (200 + 0 + 4 = 204) to verify magnitude.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-manipulatives.html#activity=manip_base_ten',
      altStudioLabel: 'Visual Math Manipulatives · Base-Ten Blocks'
    },
    diag_smaller_from_larger: {
      code: 'diag_smaller_from_larger',
      label: 'Subtracted smaller digit from larger in a column',
      summary: 'Subtracted top from bottom in the ones/tens column instead of unbundling from the next larger place.',
      concrete: 'Build ONLY the starting total with base-ten blocks; when there are too few ones to take away, trade 1 ten rod for 10 ones cubes first.',
      representational: 'Cross out 1 ten on a place-value drawing, draw 10 new ones in the ones column, and then cross out the amount subtracted.',
      abstract: 'Rename the top number before subtracting each column, then check by adding the difference back to the subtrahend.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-math-studio.html#from=results&skill=unbundle',
      altStudioLabel: 'Math Intervention Studio · Exchange to Subtract'
    },
    diag_missed_box: {
      code: 'diag_missed_box',
      label: 'Omitted a partial-product or chunk box',
      summary: 'Left out one of the interior partial products (or division chunks) when summing the area model.',
      concrete: 'Place a counter or checkmark inside each section of a 2×2 or multi-chunk mat as its value is added to the running total.',
      representational: 'Trace every row across all columns of the area rectangle, writing each box product inside and listing all box values vertically.',
      abstract: 'Count the boxes (rows × columns) and verify that the sum list has the same number of addends.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Multiplication Area Models',
      altStudioHref: 'packets-math-studio.html#from=results&skill=areaTwoDigit',
      altStudioLabel: 'Math Intervention Studio · Area Model'
    },
    diag_like_terms: {
      code: 'diag_like_terms',
      label: 'Did not combine like terms cleanly',
      summary: 'Left diagonal variable terms uncombined or combined unlike powers/constants after expanding a binomial area model.',
      concrete: 'Sort algebra tiles by exact shape (x²-squares, x-rods, 1-units) before counting how many of each tile type remain.',
      representational: 'Highlight matching diagonal boxes in the 2×2 binomial area grid using the same color or underline style.',
      abstract: 'Add coefficients only on terms with identical variable powers, keeping x², x, and constant terms separate.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Multiplication Area Models',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      altStudioLabel: 'Secondary Math · Proportions & Algebra'
    },
    diag_guessed_quotient: {
      code: 'diag_guessed_quotient',
      label: 'Guessed quotient without inverse multiplication check',
      summary: 'Estimated a quotient without verifying that quotient × divisor rebuilds the dividend.',
      concrete: 'Deal counters into equal groups (or build friendly multiples of the divisor) to verify all items are accounted for.',
      representational: 'Use a partial-quotient area box where each top quotient chunk multiplies by the divisor to match the inside chunk.',
      abstract: 'Check every division answer with quotient × divisor (+ remainder) = dividend.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Multiplication Area Models',
      altStudioHref: 'packets-math-studio.html#from=results&skill=shareTrade',
      altStudioLabel: 'Math Intervention Studio · Division by Place'
    },
    diag_group_count: {
      code: 'diag_group_count',
      label: 'Miscounted equal groups or confused groups vs group size',
      summary: 'Lost track of one equal row/group or swapped the number of groups with the size of each group.',
      concrete: 'Build the exact number of plates/rows first, deal equal counters into each, and point-count one group vs all groups.',
      representational: 'Draw an array split at 5 rows (5-group anchor) and label both "number of groups" and "items in each group."',
      abstract: 'Write groups × size = total with explicit units on every factor before solving.',
      studioHref: 'packets-math-teach.html#from=results',
      studioLabel: 'Teach Math Facts (On Screen)',
      altStudioHref: 'packets-math-routines.html#routine=equal-groups',
      altStudioLabel: 'Visual Math Lessons · Equal Groups'
    },
    diag_wrong_operation: {
      code: 'diag_wrong_operation',
      label: 'Chose the wrong arithmetic operation',
      summary: 'Added when the situation removed/compared parts, or subtracted/multiplied inappropriately.',
      concrete: 'Act out the action with counters—joining sets, removing a part, or repeating equal groups—before naming an operation.',
      representational: 'Map known and unknown quantities onto a part-whole or change bar diagram before choosing +, −, ×, or ÷.',
      abstract: 'Write the equation with a box for the unknown and verify whether the answer should be larger or smaller than the given values.',
      studioHref: 'packets-word-problem-teach.html#from=results',
      studioLabel: 'Teach Word-Problem Schemas',
      altStudioHref: 'packets-math-teach.html#from=results',
      altStudioLabel: 'Teach Math Facts (On Screen)'
    },
    diag_zero_rule: {
      code: 'diag_zero_rule',
      label: 'Confused zero and identity multiplication rules',
      summary: 'Treated n × 0 as n (or n × 1 as 1), confusing the additive identity (+0) with the multiplicative zero property (×0).',
      concrete: 'Show 0 plates of 6 counters (0 total) alongside 1 plate of 6 counters (6 total) and 6 counters + 0 more (6 total).',
      representational: 'Sketch 0 rows of b vs 1 row of b and compare both against a + 0 on a number line.',
      abstract: 'State the structural rule aloud: zero groups always total 0; one group of n always totals n.',
      studioHref: 'packets-math-teach.html#from=results',
      studioLabel: 'Teach Math Facts (On Screen)',
      altStudioHref: 'packets-math-practice.html#from=results',
      altStudioLabel: 'Math Fact Practice'
    },
    diag_reversed_symbol: {
      code: 'diag_reversed_symbol',
      label: 'Reversed inequality comparison symbol (< vs >)',
      summary: 'Identified the larger value correctly but pointed the inequality sign the wrong way.',
      concrete: 'Place two unequal block towers side by side and lay two sticks opening wide toward the taller tower and meeting at a point toward the shorter tower.',
      representational: 'Locate both values on a number line; the wide opening faces the point farther right.',
      abstract: 'Read the full comparison sentence aloud left to right ("a is less than b" or "a is greater than b") to verify sense.',
      studioHref: 'packets-fraction-teach.html#from=results',
      studioLabel: 'Teach Fraction Comparison',
      altStudioHref: 'packets-number-line-teach.html#from=results',
      altStudioLabel: 'Teach Open Number Lines & Integers'
    },
    diag_lost_jump_part: {
      code: 'diag_lost_jump_part',
      label: 'Lost part of a decomposed number-line jump',
      summary: 'Split a jump to reach a friendly ten or zero but forgot or miscounted the remaining part of the distance.',
      concrete: 'Snap a cube train for the total jump length, break off the part used to reach 10 or 0, and count the leftover cubes.',
      representational: 'Write a number bond under the second operand (e.g., 15 = 2 + 10 + 3) and check off each arc label against the bond.',
      abstract: 'Sum all labeled jump arcs at the end and confirm they equal the exact change in the problem.',
      studioHref: 'packets-number-line-teach.html#from=results',
      studioLabel: 'Teach Open Number Lines & Integers',
      altStudioHref: 'packets-math-routines.html#routine=make-ten',
      altStudioLabel: 'Visual Math Lessons · Make Ten'
    },
    diag_hour_100_min: {
      code: 'diag_hour_100_min',
      label: 'Treated 1 hour as 100 minutes in elapsed time',
      summary: 'Added or subtracted clock times as base-10 decimals (100 minutes per hour) instead of base-60 hours.',
      concrete: 'Count 60 minute marks around a geared clock face to show the minute hand resets to :00 at 60, not 100.',
      representational: 'Draw an elapsed-time number line with bold hour benchmarks (:00) and label the gap to the next hour using 60 − current minutes.',
      abstract: 'Bridge to the next :00 hour first (using 60 minutes = 1 hour), then add remaining hours and minutes.',
      studioHref: 'packets-time-teach.html#from=results',
      studioLabel: 'Teach Clocks & Elapsed Time',
      altStudioHref: 'packets-manipulatives.html#activity=manip_clock',
      altStudioLabel: 'Visual Math Manipulatives · Clock'
    },
    diag_duration_vs_clock: {
      code: 'diag_duration_vs_clock',
      label: 'Confused elapsed duration with clock time',
      summary: 'Reported a clock endpoint when asked for total elapsed duration (or vice versa).',
      concrete: 'Use two clocks (Start and End) plus a separate stopwatch/duration card showing the jumps in between.',
      representational: 'Label clock times beneath the time line (points) and duration jumps above the arcs (intervals).',
      abstract: 'Reread the question stem to verify whether the answer needs a clock time (H:MM) or a duration (hours and minutes).',
      studioHref: 'packets-time-teach.html#from=results',
      studioLabel: 'Teach Clocks & Elapsed Time',
      altStudioHref: 'packets-manipulatives.html#activity=manip_clock',
      altStudioLabel: 'Visual Math Manipulatives · Clock'
    },
    diag_keyword_trap: {
      code: 'diag_keyword_trap',
      label: 'Chose operation from a surface keyword',
      summary: 'Picked +, −, ×, or ÷ based on a single keyword ("more", "altogether", "left") instead of modeling the problem schema.',
      concrete: 'Cover all numbers and act out the story situation with blank cubes or strips to identify who has more or what changes.',
      representational: 'Select the matching schema diagram (Combine, Compare, Change, Equal Groups, or 2-Step) and place ? in the unknown slot before writing numbers.',
      abstract: 'Write the schema equation first, solve for ?, and test whether the answer makes sense in the story.',
      studioHref: 'packets-word-problem-teach.html#from=results',
      studioLabel: 'Teach Word-Problem Schemas',
      altStudioHref: 'packets-math-routines.html#routine=combine-and-share',
      altStudioLabel: 'Visual Math Lessons · Multi-Step Stories'
    },
    diag_wrong_quantity: {
      code: 'diag_wrong_quantity',
      label: 'Solved for a different or intermediate quantity',
      summary: 'Stopped after Step 1 of a two-step problem or answered with an extraneous detail instead of the asked quantity.',
      concrete: 'Cross out unused detail cards and build two physical steps in order, labeling the final target card with its unit.',
      representational: 'Draw a 2-step chained bar model labeling "Step 1 result" and "Final question (? + unit)" separately.',
      abstract: 'Write a complete answer sentence including the unit and verify it directly answers the final question.',
      studioHref: 'packets-word-problem-teach.html#from=results',
      studioLabel: 'Teach Word-Problem Schemas',
      altStudioHref: 'packets-math-routines.html#routine=groups-then-change',
      altStudioLabel: 'Visual Math Lessons · Two-Step Stories'
    },
    diag_area_partial: {
      code: 'diag_area_partial',
      label: 'Partial-product decomposition or summing error',
      summary: 'Mis-decomposed a multi-digit factor or missed a partial product when computing an area model.',
      concrete: 'Build the rectangle with base-ten flats, rods, and unit cubes grouped into clean tens and ones regions.',
      representational: 'Sketch a labeled area box decomposing each factor into tens + ones, fill every interior box, and sum systematically.',
      abstract: 'Verify using the distributive property (a + b)(c + d) and check against a rounded product estimate.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Multiplication Area Models',
      altStudioHref: 'packets-math-studio.html#from=results&skill=splitTimes',
      altStudioLabel: 'Math Intervention Studio · Area Model'
    },
    diag_ratio_scale: {
      code: 'diag_ratio_scale',
      label: 'Scaled ratio additively instead of multiplicatively',
      summary: 'Added the same constant to both parts of a ratio instead of multiplying or dividing both quantities by a constant scale factor.',
      concrete: 'Build repeated batches of two-color counters (e.g., 2 red : 3 blue per batch) to see both quantities grow by equal multiples.',
      representational: 'Complete a ratio table or aligned double number line showing multiplicative ×k arrows on both rows.',
      abstract: 'Find the unit rate first or multiply both ratio terms by the same scale factor, checking that the ratio value stays constant.',
      studioHref: 'packets-ratio-teach.html#from=results',
      studioLabel: 'Ratios & Double Number Line Studio',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra&unit=ms_alg_u1',
      altStudioLabel: 'Secondary Math · Ratios & Unit Rates'
    },
    diag_regroup_borrow: {
      code: 'diag_regroup_borrow',
      label: 'Subtraction regrouping / borrowing error',
      summary: 'Missed unbundling a ten/hundred or failed to decrement the column borrowed from (including across zeros).',
      concrete: 'Trade 1 hundred flat for 10 ten rods (and 1 ten rod for 10 ones cubes) physically before taking away any blocks.',
      representational: 'Show every trade on a place-value chart with crossed-out original counts and updated column totals.',
      abstract: 'Check multi-digit subtraction by adding the answer back to the number subtracted.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-math-studio.html#from=results&skill=crossZeros',
      altStudioLabel: 'Math Intervention Studio · Subtract Across Zeros'
    },
    diag_regroup_carry: {
      code: 'diag_regroup_carry',
      label: 'Addition regrouping / carrying error',
      summary: 'Wrote a two-digit sum inside a single column or omitted the carried ten/hundred in the next place.',
      concrete: 'Combine base-ten blocks column by column, trading each bundle of 10 into 1 unit in the next column left.',
      representational: 'Draw a place-value chart circling each group of 10 and showing the traded block arriving in the left column.',
      abstract: 'Add partial sums by place value (hundreds, tens, ones) to verify the standard-algorithm sum.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-math-studio.html#from=results&skill=carryPlaces',
      altStudioLabel: 'Math Intervention Studio · Multi-Digit Regroup'
    },
    diag_remainder_drop: {
      code: 'diag_remainder_drop',
      label: 'Dropped or misinterpreted division remainder',
      summary: 'Ignored leftover items in a division problem or rounded the wrong direction for the story context.',
      concrete: 'Deal counters into equal groups and hold the leftover counters aside while rereading what the story asks.',
      representational: 'Draw full groups in solid boxes and leftovers in a dashed box, deciding whether leftovers need an extra group, are discarded, or split.',
      abstract: 'Write q × divisor + r = dividend and justify whether the context requires q, q + 1, or r.',
      studioHref: 'packets-math-routines.html#routine=enough-space',
      studioLabel: 'Visual Math Lessons · Remainders',
      altStudioHref: 'packets-math-studio.html#from=results&skill=shareRemainders',
      altStudioLabel: 'Math Intervention Studio · Remainders'
    },
    diag_data_measure: {
      code: 'diag_data_measure',
      label: 'Confused measures of center or spread (mean/median/range)',
      summary: 'Computed the wrong summary statistic (e.g. mean vs median vs range) or misread frequencies on a dot plot.',
      concrete: 'Stack snap cubes for each data point: level towers equally for mean, line up towers shortest-to-tallest for median, compare tallest minus shortest for range.',
      representational: 'Plot every value on a labeled dot plot, marking the balance point (mean), middle dot (median), and total span (range).',
      abstract: 'Write the target statistic definition before computing and verify the result lies reasonably within the data range.',
      studioHref: 'packets-data-teach.html#from=results',
      studioLabel: 'Data, Statistics & Probability Studio',
      altStudioHref: 'packets-math-secondary.html#strand=geometry_data&unit=ms_geo_u8',
      altStudioLabel: 'Secondary Math · Data & Dot Plots'
    },
    diag_area_model_live_reteach: {
      code: 'diag_area_model_live_reteach',
      label: 'Area-model partial products live reteach needed',
      summary: 'Student needed prompted or corrected support during live Area Model instruction and needs another independent visual pass.',
      concrete: 'Decompose both factors with base-ten rods/flats and construct each partial-product rectangle physically.',
      representational: 'Fill an interactive area box one cell at a time, naming place units before summing.',
      abstract: 'Fade the box labels and verify total area with distributive notation and an estimate.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Multiplication Area Models',
      altStudioHref: 'packets-math-studio.html#from=results&skill=splitTimes',
      altStudioLabel: 'Math Intervention Studio · Area Model'
    },
    diag_balance_live_reteach: {
      code: 'diag_balance_live_reteach',
      label: 'Balance-scale equations live reteach needed',
      summary: 'Student needed prompted or corrected support during live Balance-Scale Equation instruction.',
      concrete: 'Model both sides of the equation with physical weights/cups and perform identical inverse moves on both pans.',
      representational: 'Draw a balance line through the equals sign and record every inverse step on both sides.',
      abstract: 'Solve symbolically line by line and verify by substituting x into the original equation.',
      studioHref: 'packets-balance-teach.html#from=results',
      studioLabel: 'Teach Balance-Scale Equations',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra&unit=ms_alg_u5',
      altStudioLabel: 'Secondary Math · Linear Equations'
    },
    diag_fraction_live_reteach: {
      code: 'diag_fraction_live_reteach',
      label: 'Fraction comparison & equivalence live reteach needed',
      summary: 'Student needed prompted or corrected support during live Fraction Studio instruction.',
      concrete: 'Align equal-whole fraction strips side by side and compare against a 1/2 strip before naming <, =, or >.',
      representational: 'Toggle common-denominator overlay lines on fraction bars to show equivalent piece counts.',
      abstract: 'Justify comparisons using 1/2 benchmarks or common denominators without visual strips.',
      studioHref: 'packets-fraction-teach.html#from=results',
      studioLabel: 'Teach Fraction Comparison',
      altStudioHref: 'packets-math-studio.html#from=results&skill=equivalent',
      altStudioLabel: 'Math Intervention Studio · Equivalent Fractions'
    },
    diag_number_line_live_reteach: {
      code: 'diag_number_line_live_reteach',
      label: 'Open number-line jumps live reteach needed',
      summary: 'Student needed prompted or corrected support during live Open Number Line instruction.',
      concrete: 'Step along a floor or desk number line, stopping at friendly tens or zero before taking the remaining jump.',
      representational: 'Sketch labeled jump arcs above an open number line and verify the sum of all arcs equals the operand.',
      abstract: 'Record the decomposed jump equation symbolically and compute mentally without drawing arcs.',
      studioHref: 'packets-number-line-teach.html#from=results',
      studioLabel: 'Teach Open Number Lines & Integers',
      altStudioHref: 'packets-math-studio.html#from=results&skill=signedOps',
      altStudioLabel: 'Math Intervention Studio · Signed Ops'
    },
    diag_place_value_live_reteach: {
      code: 'diag_place_value_live_reteach',
      label: 'Place-value regrouping live reteach needed',
      summary: 'Student needed prompted or corrected support during live Place Value Studio instruction.',
      concrete: 'Build the starting quantity with base-ten blocks and practice 10-for-1 trades in both directions.',
      representational: 'Use a labeled Place-Value Chart sketching trades explicitly before writing column totals.',
      abstract: 'Connect each regrouping mark in the standard algorithm to expanded form.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-math-studio.html#from=results&skill=unbundle',
      altStudioLabel: 'Math Intervention Studio · Regrouping'
    },
    diag_time_live_reteach: {
      code: 'diag_time_live_reteach',
      label: 'Clocks & elapsed time live reteach needed',
      summary: 'Student needed prompted or corrected support during live Time Studio instruction.',
      concrete: 'Manipulate a geared analog clock to trace hour zones and cross :00 hour boundaries.',
      representational: 'Draw mountain (+1 hr), hill (+5/+10 min), and rock (+1 min) jumps on an elapsed-time line.',
      abstract: 'Bridge to the next :00 hour mentally using 60 minutes = 1 hour, then sum remaining minutes.',
      studioHref: 'packets-time-teach.html#from=results',
      studioLabel: 'Teach Clocks & Elapsed Time',
      altStudioHref: 'packets-manipulatives.html#activity=manip_clock',
      altStudioLabel: 'Visual Math Manipulatives · Clock'
    },
    diag_coord_live_reteach: {
      code: 'diag_coord_live_reteach',
      label: 'Coordinate plane & linear slope live reteach needed',
      summary: 'Student needed prompted or corrected support during live Coordinate Plane and Linear Studio instruction.',
      concrete: 'Trace rise (vertical) and run (horizontal) steps on a pegboard or grid mat between two plotted points.',
      representational: 'Plot both points on a labeled four-quadrant coordinate plane and draw a right-angled slope triangle labeling rise over run.',
      abstract: 'Write y = mx + b from the y-intercept and simplified slope ratio, then verify with a third point on the line.',
      studioHref: 'packets-data-teach.html#from=results',
      studioLabel: 'Data, Statistics & Probability Studio',
      altStudioHref: 'packets-math-secondary.html#strand=geometry_data',
      altStudioLabel: 'Secondary Math · Geometry & Data'
    },
    diag_ratio_live_reteach: {
      code: 'diag_ratio_live_reteach',
      label: 'Ratios, unit rates & percents live reteach needed',
      summary: 'Student needed prompted or corrected support during live Ratios and Double Number Line Studio instruction.',
      concrete: 'Build repeated equal batches of two-color counters so both quantities scale together multiplicatively.',
      representational: 'Align quantities on a labeled double number line or tape diagram marking 0, unit rate, and 100% benchmarks.',
      abstract: 'Multiply or divide both ratio terms by the same scale factor and check that the unit rate stays invariant.',
      studioHref: 'packets-ratio-teach.html#from=results',
      studioLabel: 'Ratios & Double Number Line Studio',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      altStudioLabel: 'Secondary Math · Proportions & Algebra'
    },
    diag_geom_live_reteach: {
      code: 'diag_geom_live_reteach',
      label: 'Geometry, angles & volume live reteach needed',
      summary: 'Student needed prompted or corrected support during live Geometry, Angles and Volume Studio instruction.',
      concrete: 'Cover planar shapes with unit squares, wrap edges for perimeter, and pack prism layers with unit cubes.',
      representational: 'Sketch labeled dimension diagrams marking right angles, base area, height, and linear vs square vs cubic units.',
      abstract: 'Select the matching area, perimeter, angle-sum, Pythagorean, or volume formula and verify units on the result.',
      studioHref: 'packets-geom-teach.html#from=results',
      studioLabel: 'Geometry, Angles & Volume Studio',
      altStudioHref: 'packets-math-secondary.html#strand=geometry_data',
      altStudioLabel: 'Secondary Math · Geometry & Data'
    },
    diag_data_live_reteach: {
      code: 'diag_data_live_reteach',
      label: 'Data plots, center, spread & probability live reteach needed',
      summary: 'Student needed prompted or corrected support during live Data, Statistics and Probability Studio instruction.',
      concrete: 'Sort numbered value slips from least to greatest and stack cube towers to feel how balancing levels towers into the mean.',
      representational: 'Plot every value on a dot plot, mark Q1, median, Q3, and test how adding an outlier shifts the mean more than the median.',
      abstract: 'Order the dataset first, compute mean, median, IQR, or simple probability as favorable over total outcomes, and check reasonableness.',
      studioHref: 'packets-data-teach.html#from=results',
      studioLabel: 'Data, Statistics & Probability Studio',
      altStudioHref: 'packets-math-secondary.html#strand=geometry_data',
      altStudioLabel: 'Secondary Math · Geometry & Data'
    },
    diag_pct_base: {
      code: 'diag_pct_base',
      label: 'Percent base / whole mismatch',
      summary: 'Student applied the percentage to the wrong reference whole or treated percent as a flat number.',
      concrete: 'Shade a 10×10 hundred-grid or 10-bar tape showing 100% equals the original whole.',
      representational: 'Use a double number line aligning 0%–100% with 0 to the original base value before finding part or change.',
      abstract: 'Write part = percent × whole (or change ÷ original) and check whether the result is reasonable relative to 100%.',
      studioHref: 'packets-ratio-teach.html#from=results',
      studioLabel: 'Ratios & Double Number Line Studio',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra&unit=ms_alg_u3',
      altStudioLabel: 'Secondary Math · Percents & Ratios'
    },
    diag_column_answer_mismatch: {
      code: 'diag_column_answer_mismatch',
      label: 'Column computation answer mismatch',
      summary: 'Final column total did not match the partial steps or place-value sums entered above it.',
      concrete: 'Rebuild the final total with base-ten blocks column by column from ones to hundreds.',
      representational: 'Verify each place-value column in a lined grid and circle any carried or borrowed digits.',
      abstract: 'Check the answer with an inverse operation or rounded front-end estimate before submitting.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-math-studio.html#from=results&skill=addRegroup',
      altStudioLabel: 'Math Intervention Studio · Column Computation'
    },
    diag_incomplete_column_row: {
      code: 'diag_incomplete_column_row',
      label: 'Incomplete column work row',
      summary: 'Student skipped a place-value column or left an intermediate partial-product/regrouping row unfinished.',
      concrete: 'Use place-value mats with one box per digit so every column gets touched in sequence.',
      representational: 'Highlight each column or partial-product box as you record it before summing rows.',
      abstract: 'Complete every required place-value column right-to-left and recount the total number of digits.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-area-model-teach.html#from=results',
      altStudioLabel: 'Teach Area Models & Partial Products'
    },
    diag_change_countup: {
      code: 'diag_change_countup',
      label: 'Making change / counting-up jump error',
      summary: 'Student miscalculated change due when counting up from the price to the amount paid across dollar or dime boundaries.',
      concrete: 'Count up physically from the price using real or play coins (pennies to next 10¢, dimes/quarters to next $1.00).',
      representational: 'Draw an open number line starting at the item cost with friendly hops to the next dime and next dollar.',
      abstract: 'Sum the friendly jump increments and verify: cost + change = amount tendered.',
      studioHref: 'packets-number-line-teach.html#from=results',
      studioLabel: 'Teach Open Number Lines & Friendly Jumps',
      altStudioHref: 'packets-math-studio.html#from=results&skill=makeTen',
      altStudioLabel: 'Math Intervention Studio · Counting Up'
    }
  };

  var DIAG_ALIASES = Object.freeze({
    diag_slope_run_over_rise: 'diag_slope_inverted_run_rise',
    diag_slope_invert: 'diag_slope_inverted_run_rise',
    diag_added_denoms: 'diag_frac_add_den',
    diag_inverse_sign: 'diag_eq_inverse',
    diag_neg_sign: 'diag_sign_error',
    diag_order_ops: 'diag_order_ops_ltr',
    diag_geom_area_perim: 'diag_area_perimeter_swap',
    diag_keyword_guess: 'diag_keyword_trap',
    diag_ratio_add: 'diag_ratio_scale',
    diag_unbalanced_move: 'diag_one_side_only',
    diag_bigger_denom: 'diag_whole_num_bias',
    diag_regroup_mark_used: 'diag_regroup_trade'
  });

  function canonicalDiagCode(code) {
    var clean = typeof code === 'string' ? code.trim().toLowerCase() : '';
    if (!clean || clean === '__proto__' || clean === 'constructor' || clean === 'prototype') return '';
    if (Object.prototype.hasOwnProperty.call(DIAG_ALIASES, clean)) return DIAG_ALIASES[clean];
    return clean;
  }

  function resolveDiagCoaching(code) {
    var canonical = canonicalDiagCode(code);
    if (!canonical || !Object.prototype.hasOwnProperty.call(MATH_DIAG_COACHING, canonical)) return null;
    return Object.assign({}, MATH_DIAG_COACHING[canonical]);
  }

  function getDiagCoaching(code) {
    return resolveDiagCoaching(code);
  }

  var api = {
    balanceAnswers: balanceAnswers, createModelSession: createModelSession,
    coachingChoices: coachingChoices,
    MATH_DIAG_COACHING: MATH_DIAG_COACHING, DIAG_ALIASES: DIAG_ALIASES,
    canonicalDiagCode: canonicalDiagCode,
    resolveDiagCoaching: resolveDiagCoaching, getDiagCoaching: getDiagCoaching,
    evidence: evidence, supports: supports, renderEvidence: renderEvidence, laterReview: laterReview,
    groupButton: groupButton, renderSupport: renderSupport
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlloPacketMathInstruction = api;
})(typeof window !== 'undefined' ? window : null);
