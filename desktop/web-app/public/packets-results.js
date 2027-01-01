// The "Add up results" page (packets-results.html).
// Results files are read in this tab with the browser's file reader, added up and drawn.
// Nothing is sent: the page's rule (connect-src 'none') has the browser refuse every connection, and
// this script calls nothing that could make one. Nothing is kept on the device unless the switch
// "Keep these results on this device" is turned on.
// Everything from a file is shown as text (textContent). No markup is ever built from a file.
(function () {
  'use strict';

  var _studioHelpers = function () { return (typeof window !== 'undefined' && window.AlloPacketStudioHelpers) || null; };
  function _safeJsonParse(raw) {
    var sh = _studioHelpers();
    if (sh && typeof sh.safeJsonParse === 'function') return sh.safeJsonParse(raw, { throwOnError: true });
    return JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
  }
  function _escHtml(v) {
    var sh = _studioHelpers();
    if (sh && typeof sh.escHtml === 'function') return sh.escHtml(v);
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var STORE_KEY = 'alloflow-packets-results/1';
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // The three lines that say what a comparison inside a group is, and is not.
  var HONEST = 'This compares students in these files with each other. It does not compare them with any published scores. Compare only results gathered the same way.';
  // "1 digit correct per minute", "1 item correct": the unit with one of it.
  function unitFor(value, unitName) { return Number(value) === 1 ? String(unitName).replace(/^digits /, 'digit ').replace(/^items /, 'item ').replace(/^sound items /, 'sound item ') : unitName; }
  function probeScoreText(s) {
    if (!s || s.value === null || s.value === undefined) return 'No score';
    if (s.unit === 'tier_1_to_8' || s.measure === 'word_reading_cat') {
      // 2026-11-29: never a bare tier. The check places a student to within about one tier, so the estimate
      // is shown with its likely range, and with how the check was given (the two ways are different tasks).
      var catAtt = s.score && s.score.itemsAttempted ? (' (' + s.score.itemsCorrect + '/' + s.score.itemsAttempted + ' right)') : '';
      var catNext = s.score && s.score.teachNextTier ? (' · Teach Step ' + s.score.teachNextTier) : '';
      var catLow = s.score && s.score.tierLow, catHigh = s.score && s.score.tierHigh;
      var catRange = catLow && catHigh && catLow < catHigh ? (', likely ' + catLow + ' to ' + catHigh) : '';
      var catMode = s.score && s.score.deliveryMode === 'adult' ? ' · read aloud to an adult' : s.score && s.score.deliveryMode === 'student' ? ' · heard each word and picked its spelling' : '';
      return 'About Decoding Step ' + s.value + ' of 8' + catRange + catAtt + catNext + catMode;
    }
    if (s.measure === 'sound_skills_check' || s.measure === 'sound_check') {
      var scAtt = s.score && s.score.itemsAttempted ? ('/' + s.score.itemsAttempted) : '';
      var scNext = s.score && s.score.teachNextLevel ? (' · Teach Level ' + s.score.teachNextLevel) : '';
      return s.value + scAtt + ' right' + scNext;
    }
    return s.value + ' ' + unitFor(s.value, s.unitName);
  }
  var GOAL_NOTE = 'Goal typed by the teacher';
  // A note on a result, in plain words. The short codes come from the reader.
  var NOTES = {
    left_the_page: 'left the page for more than 3 seconds',
    clock_changed: 'the device clock was set back',
    reloaded: 'the page was reloaded',
    // 2026-11-13: three flags a check writes from today (word_sounds_take_home_loader.js).
    time_up_away: 'the time ran out while the page was hidden or closed, so there is no score',
    two_tabs: 'the check was open in two tabs or windows while it ran',
    attempt_unknown: 'that browser could not keep the count of tries, so the try number may be wrong',
    // 2026-11-17: a timed check can be paused ("Stop the check", then "Keep going"). The clock stops; the problem on screen is not counted.
    paused: 'paused; the problem on screen at each pause was set aside and not counted',
    stopped_early: 'stopped early, so there is no score',
    // 2026-12-09: RAN stopped at a set time (packets-literacy-cbm.js).
    ran_set_time: 'the clock stopped before the end of the grid, so the score is items named correctly per minute',
    // 2026-12-09: a note only; the score is as counted (packet_check_builder.js ranManyErrors).
    ran_many_errors: 'more than 1 in 10 were named wrong, so read this score with care; the score is as counted',
    no_time_limit: 'no time limit, so there is no score per minute',
    too_fast: 'finished in under 20 seconds, so there is no score',
    score_unreadable: 'the score line in the file could not be read',
    no_score_line: 'the file has no score line',
    finished_early: 'finished before the time was up, so the score is for the time used',
    // 2026-11-23: a note only; the score is as counted (packets_results_reader.js sameAnswerOf).
    same_answer: 'at least 8 in 10 answers were the same answer, and most of those were not right, so some answers may be guesses; the score is as counted',
    // CBM-Maze 3-consecutive-error discontinue caution: a note only; the score is as counted.
    three_consecutive_errors: '3 consecutive errors on CBM-Maze items — consider reviewing reading level or discontinuing; the score is as counted',
    score_differs: 'the score line in the file does not match its answers; the score shown is counted from the answers',
    file_changed: 'this file was changed after it was saved',
    no_check_value: 'an older file, with no check value in it',
    not_checked: 'this browser could not check the file for changes',
    // 2026-11-23: a result that came in through Collect by sealed QR with details left out to fit one code.
    qr_short: 'collected by QR code: every question is counted, but some details did not fit in the code (the time on each question, or the words of some questions); add the student\'s saved results file to see them',
    date_from_file: 'the date comes from the file, not from the results',
    no_date: 'no date in the file',
    untimed: 'untimed (an accommodation): kept apart from timed results and never compared with them',
    untimed_no_rate: 'no clock, so there is no score per minute; the answers right are in the table',
    paper_examiner: 'scored by examiner on a paper sheet',
    // 2026-11-29: the adaptive word reading check.
    cat_sound_failed: 'at least one word did not play on the student\'s device, so some answers may be guesses; check the sound and give the check again',
    cat_slow_audio: 'the slower audio (0.75x) was used',
    cat_floor: 'stopped early because the easiest words were missed; the student may not be ready for this check yet',
    // 2026-11-29: a try begun on a device after the check's answers were shown there (behind the teacher code).
    after_review: 'this try was started on a device where the answers to this check had already been shown',
  };
  // Notes that say how to read a result. They do not put a ring on a chart dot.
  var QUIET = { finished_early: true, no_check_value: true, untimed: true, untimed_no_rate: true, qr_short: true, paper_examiner: true, cat_slow_audio: true, cat_floor: true };
  var TOOL_NAMES = { textLarger: 'larger text', textLargest: 'largest text', textExtraLarge: 'extra large text', contrastHigh: 'high contrast',
    contrastSoft: 'soft contrast', colorsDark: 'dark colors', colorsOcean: 'ocean colors', colorsSunny: 'sunny colors',
    colorsForest: 'forest colors', colorsRose: 'rose colors', spacingWide: 'wider spacing', spacingExtraWide: 'Extra-wide spacing', lettersLexend: 'Lexend letters', lettersAtkinson: 'Atkinson letters', lettersBook: 'book letters', lettersRounded: 'rounded letters', lettersMono: 'monospace letters', lettersOpenDyslexic: 'OpenDyslexic letters', readingFocus: 'reading focus line',
    readingRuler: 'Reading ruler', boldStart: 'Bold word starts', magnifier: 'magnifier', readChoices: 'read choices aloud', readAloud: 'Read aloud', slowAudio: 'Slower audio (0.75x)', switchScan: 'Switch auto-scan', phraseCues: 'Phrase scoops (/)' };

  var reader = window.AlloPacketResults;
  var lessonTab = window.AlloPacketHandoff && window.AlloPacketHandoff.takeLessonTab
    ? window.AlloPacketHandoff.takeLessonTab('results') : null;
  var followupKit = window.AlloPacketFollowup;
  var doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  var el = function (tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  var add = function (parent) {
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]);
    return parent;
  };
  var button = function (className, text) { var node = el('button', className, text); node.type = 'button'; return node; };
  var setText = function (id, text) { var node = $(id); if (node) node.textContent = text; };
  var show = function (id, on) { var node = $(id); if (node) node.hidden = !on; };
  var count = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var own = function (object, key) { return Object.prototype.hasOwnProperty.call(object, key); };
  var productName = function () { var node = $('product-name'); return node ? String(node.textContent || '').trim() : ''; };
  function ensureSrStatus() {
    var node = $('said');
    if (!node && doc && doc.body) {
      node = doc.createElement('p');
      node.id = 'said';
      node.className = 'sr-only';
      ($('main') || doc.body).appendChild(node);
    }
    if (node) {
      if (!node.classList.contains('sr-only')) node.classList.add('sr-only');
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }
  var say = function (text) {
    var node = ensureSrStatus();
    if (node) node.textContent = String(text == null ? '' : text);
  };
  function prefersReducedMotion() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) { return false; }
  }
  function safeScrollIntoView(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var merged = Object.assign({ block: 'start' }, opts || {});
    if (prefersReducedMotion()) merged.behavior = 'auto';
    try { node.scrollIntoView(merged); } catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }
  var cvdOn = !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  function bandCueOf(bandKey) {
    return bandKey === 'green' ? 'mastery' : bandKey === 'yellow' ? 'approaching' : bandKey === 'red' ? 'reteach' : 'unobserved';
  }
  function applyCvdPalette(on) {
    cvdOn = !!on;
    if (doc && doc.documentElement) {
      if (cvdOn) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('results-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      btn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }
  function toggleCvdPalette() {
    applyCvdPalette(!cvdOn);
    say(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function wireRovingBar(container, selector) {
    if (!container || container.getAttribute('data-results-roving') === '1') return;
    container.setAttribute('data-results-roving', '1');
    container.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      var list = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) {
        return !n.hidden && !n.disabled && !(n.closest && n.closest('[hidden]'));
      });
      if (list.length < 2) return;
      var idx = list.indexOf(doc.activeElement);
      if (idx < 0 && ev.target) idx = list.indexOf(ev.target);
      if (idx < 0) return;
      ev.preventDefault();
      var next = k === 'Home' ? 0 : k === 'End' ? list.length - 1 : (idx + (k === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
      if (list[next] && typeof list[next].focus === 'function') list[next].focus();
    });
  }
  function printableCvdAttrs(useCvd) { return useCvd ? ' data-cvd-palette="okabe-ito"' : ''; }
  function printableA11yCss(useCvd) {
    return (useCvd ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-amber:#E69F00;--cvd-purple:#CC79A7}h1,.box h2{color:var(--cvd-blue)}.box{border-color:var(--cvd-blue)}' : '')
      + ':focus-visible{outline:3px solid #0072B2;outline-offset:2px}'
      + '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}';
  }
  // The SVG namespace, read from the mark in the header: a chart is built with DOM calls only.
  var SVG_NS = (doc.querySelector('.brand svg') || doc.documentElement).namespaceURI;
  var svg = function (tag, attrs, text) {
    var node = doc.createElementNS(SVG_NS, tag);
    if (tag === 'svg') node.setAttribute('focusable', 'false');
    Object.keys(attrs || {}).forEach(function (name) { node.setAttribute(name, attrs[name]); });
    if (text != null) node.textContent = text;
    return node;
  };

  var state = fresh();
  var model = null;
  var busy = false;
  var chartCount = 0;
  var redraws = [];
  var unsavedEdits = false;
  var lastBrowserCopy = null, unreadableCopy = false, browserSaveFailed = false;
  var downloadPending = null, resultsEpoch = 0;
  var lastRemoved = null;
  var modFoldOpenKey = '';
  // 2026-11-17: "To pick up here next week, save all of this as one file." Shown once in a visit, after a goal, a goal date or a
  // paper score is typed or more files are added, and never again in that visit: 'none', then 'shown', then 'done'.
  var nudge = 'none';
  function markEdited() { if (!state.sample) { unsavedEdits = true; invalidateVerification(); } }
  function offerSave() {
    if (nudge !== 'none' || state.sample) return;
    nudge = 'shown';
    show('save-nudge', state.screen === 'results');
  }
  function endNudge() {
    if (nudge === 'shown') nudge = 'done';
    show('save-nudge', false);
  }
  function drawUndo() {
    var host = $('results-undo');
    if (!host) return;
    host.textContent = '';
    if (!lastRemoved) { host.hidden = true; return; }
    var info = lastRemoved.session;
    var label = (info.title || info.measureName || 'result') + (info.date ? ' (' + showDate(info.date) + ')' : '');
    var undoBtn = button('btn btn-small', 'Undo');
    undoBtn.id = 'results-undo-btn';
    undoBtn.addEventListener('click', function () {
      if (!lastRemoved) return;
      var back = lastRemoved;
      lastRemoved = null;
      if (!state.byId[back.session.sessionId]) {
        state.sessions.splice(Math.min(back.index, state.sessions.length), 0, back.session);
        state.byId[back.session.sessionId] = back.session;
      }
      changed();
      go('results', true);
      say('Restored ' + label + '.');
    });
    add(host, el('span', '', 'Removed ' + label + '.'), undoBtn);
    host.hidden = false;
  }

  function fresh() {
    return { screen: 'empty', sessions: [], byId: Object.create(null), notResults: [], duplicates: [], leftOut: 0, merges: Object.create(null), apart: Object.create(null),
      asked: Object.create(null), goals: Object.create(null), sample: false, view: 'group', learner: '',
      // 2026-11-17: a goal's date (the same keys as goals) and the paper scores typed on this page.
      goalDates: Object.create(null), paper: [], openMarks: Object.create(null), adultRatings: Object.create(null),
      settContextByLearner: Object.create(null),
      languageGoals: [], languageChecks: [],
      // Each table of the group sorts on its own (2026-11-13: checks and practice are two tables).
      sort: { checks: { by: 'learner', down: false }, practice: { by: 'learner', down: false } }, keep: false,
      groupQuery: '', sessionNewest: false, sessionKind: 'all', sessionQuery: '',
      heatmapMode: 'auto', heatmapReteachOnly: false, triageView: 'heatmap' };
  }

  // ---------------------------------------------------------------------------
  // Words for dates, times and values
  // ---------------------------------------------------------------------------
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
  function nowLocal() {
    var d = new Date(), off = -d.getTimezoneOffset(), a = Math.abs(off);
    return today() + 'T' + two(d.getHours()) + ':' + two(d.getMinutes()) + ':' + two(d.getSeconds()) + (off < 0 ? '-' : '+') + two(Math.floor(a / 60)) + ':' + two(a % 60);
  }
  function showDate(iso, short) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    if (!m || !MONTHS[Number(m[2]) - 1]) return 'No date';
    return MONTHS[Number(m[2]) - 1] + ' ' + Number(m[3]) + (short ? '' : ', ' + m[1]);
  }
  function dateRange(first, last) {
    if (!first) return '';
    if (first === last) return showDate(first);
    return showDate(first, first.slice(0, 4) === last.slice(0, 4)) + ' to ' + showDate(last);
  }
  function dayNumber(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso); return m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000 : 0; }
  // 2026-11-13: hours and days are named (a file finished on another day read "2610 min 28 s").
  function timeTaken(seconds) {
    if (seconds === null || seconds === undefined) return '';
    if (seconds < 60) return seconds + ' s';
    if (seconds < 3600) return Math.floor(seconds / 60) + ' min' + (seconds % 60 ? ' ' + seconds % 60 + ' s' : '');
    var minutes = Math.floor(seconds / 60), hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + ' h' + (minutes % 60 ? ' ' + minutes % 60 + ' min' : '');
    return count(Math.floor(hours / 24), 'day') + (hours % 24 ? ' ' + hours % 24 + ' h' : '');
  }
  // The time a result took: a check's own clock (the time on the check, not the time the file was open),
  // else start to finish. A file started on one day and finished on another says so.
  // 2026-11-13: practice saved from today says its time on the items (activeS: each item from shown to done,
  // time on another tab left out). That comes first; start to finish is under it when it says more.
  function timeCell(s) {
    var check = s.mode === 'probe' && s.score && s.score.elapsedS > 0;
    var took = timeTaken(check ? Math.round(s.score.elapsedS) : s.durationS);
    var began = /^\d{4}-\d{2}-\d{2}/.exec(s.startedLocal || '');
    var days = !check && began && s.date && began[0] !== s.date ? 'started ' + showDate(began[0]) + ', finished ' + showDate(s.date) : '';
    var span = s.durationS !== null && s.durationS !== undefined;
    if (!check && s.activeS !== null && s.activeS !== undefined) {
      var lines = [timeTaken(s.activeS) + ' on the items'];
      if (days) lines.push((span ? 'open ' + took + ': ' : '') + days);
      else if (span && s.durationS - s.activeS >= 60) lines.push(took + ' start to finish');
      return lines.length > 1 ? lines : lines[0];
    }
    if (days) return [took, days];
    return took;
  }
  // Why a check has no score, in a few words for a table cell.
  var NO_SCORE_SHORT = { stopped_early: 'stopped early', too_fast: 'done in under 20 seconds', no_score_line: 'no score line', score_unreadable: 'score line unreadable',
    no_time_limit: 'no time limit', untimed_no_rate: 'no clock', time_up_away: 'time ran out while away' };
  function noScoreShort(code) { return own(NO_SCORE_SHORT, code) ? NO_SCORE_SHORT[code] : 'no score'; }
  // A check's form as a teacher reads it: a letter, or nothing for a teacher's own set ("custom" in the file).
  // On screen it is called a version, the makers' word (2026-11-16); the results file keeps its column name "form".
  function formText(form) { return form && form !== 'custom' ? form : ''; }
  function valueText(value, percent) { return value === null || value === undefined ? 'No score' : value + (percent ? '%' : ''); }
  function sentence(text) { return text ? text.charAt(0).toUpperCase() + text.slice(1) : ''; }
  function isExitTicket(s) {
    return !!(s && s.items && s.items.length && s.items.every(function (it) { return it.activity === 'exit_ticket'; }));
  }
  function ticketLine(s) {
    var graded = s.summary.given;
    var manual = s.items.filter(function (it) { return it.practice && it.responses.length; }).length;
    var skipped = s.items.filter(function (it) { return !it.responses.length; }).length;
    var parts = [];
    if (graded) parts.push(s.summary.correct + ' of ' + graded + ' correct on auto-graded items');
    if (manual) parts.push(count(manual, 'answer') + ' for teacher review');
    if (skipped) parts.push(skipped + ' unanswered');
    return parts.join(' · ') || 'No responses';
  }
  // Work with the currently visible students. Populate a single response set
  // on demand and discard its text when the teacher closes the disclosure.
  function addTicketReview(host, rows) {
    var tickets = [];
    rows.forEach(function (student) {
      student.sessions.slice().reverse().forEach(function (s) {
        if (isExitTicket(s)) tickets.push({ student: student.label, session: s });
      });
    });
    if (!tickets.length) return false;
    var fold = el('details', 'ticket-review no-print');
    var summaryEl = el('summary', '', 'Review exit tickets (' + tickets.length + ')');
    var panel = el('div', 'ticket-review-panel');
    add(host, add(fold, summaryEl, panel));
    fold.addEventListener('keydown', function (ev) {
      if (!fold.open || !ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        fold.open = false;
        panel.textContent = '';
        if (typeof summaryEl.focus === 'function') summaryEl.focus();
      }
    });
    fold.addEventListener('toggle', function () {
      panel.textContent = '';
      if (!fold.open) return;
      var select = el('select');
      var status = el('p', 'ticket-score');
      status.setAttribute('role', 'status');
      var answers = el('ol');
      tickets.forEach(function (row, n) {
        var s = row.session;
        var title = [row.student, s.title || s.packetId, formText(s.form), showDate(s.date, true), (s.finishedLocal || '').slice(11, 16)].filter(Boolean);
        var option = el('option', '', title.join(' · '));
        option.value = String(n);
        add(select, option);
      });
      add(panel, el('p', 'hint', 'Private answers. Close this section before sharing your screen.'),
        add(el('label', '', 'Choose a return'), select), status, answers);
      function review() {
        answers.textContent = '';
        var s = tickets[select.selectedIndex].session;
        status.textContent = s.integrity === 'changed'
          ? 'This file changed after it was saved. Check the original before using the results.'
          : ticketLine(s);
        s.items.forEach(function (it) {
          var answer = it.responses.join(' | ');
          var outcome = !answer ? 'No response' : it.practice ? 'For teacher review' :
            it.correct ? (it.firstTry ? 'Correct on the first try' : 'Correct after a retry') : 'Review this answer';
          var row = el('li');
          var question = el('strong', '', it.word || 'Question ' + it.n);
          question.dir = 'auto';
          add(row, question, el('p', 'hint', outcome));
          if (answer) {
            var response = el('p', 'ticket-response', answer);
            response.dir = 'auto';
            add(row, response);
          }
          if (!it.practice && it.target) add(row, add(el('p', 'hint', 'Answer key · '), el('bdi', '', it.target)));
          add(answers, row);
        });
      }
      select.addEventListener('change', review);
      review();
    });
    return true;
  }

  function buildReteachActionLinks(stdCode) {
    if (!stdCode || !reader || typeof reader.buildReteachTargetForStandard !== 'function') return null;
    var target = reader.buildReteachTargetForStandard(stdCode);
    if (!target || !target.href) return null;
    var wrap = el('span', 'reteach-action-row no-print');
    wrap.setAttribute('data-reteach-links', stdCode);

    var launchLink = el('a', 'btn btn-small reteach-action-link reteach-launch-link');
    launchLink.href = target.href;
    launchLink.setAttribute('data-reteach-action', 'launch');
    launchLink.setAttribute('data-reteach-standard', stdCode);
    launchLink.setAttribute('data-reteach-label', target.label);
    launchLink.title = target.label + ' (' + stdCode + ')';
    add(launchLink, doc.createTextNode('Launch Reteach'), el('span', 'sr-only', ' (' + target.label + ' for ' + stdCode + ')'));

    var quizLink = el('a', 'btn btn-small reteach-action-link reteach-quiz-link');
    quizLink.href = target.quizHref || target.href;
    quizLink.setAttribute('data-reteach-action', 'quiz');
    quizLink.setAttribute('data-reteach-standard', stdCode);
    quizLink.title = 'Build Reteach Quiz (' + stdCode + ')';
    add(quizLink, doc.createTextNode('Build Reteach Quiz'), el('span', 'sr-only', ' for ' + stdCode));

    add(wrap, launchLink, quizLink);
    return wrap;
  }

  function addQuizItemAnalysis(host, rows) {
    if (!reader || typeof reader.quizItemAnalysisReport !== 'function') return false;
    var report = reader.quizItemAnalysisReport(rows);
    if (!report || !report.hasData) return false;
    var fold = el('details', 'ticket-review');
    fold.setAttribute('data-quiz-item-analysis', '1');
    var sumText = 'Item analysis, distractors & standards (' + count(report.items.length, 'item')
      + (report.byStandard.length ? ' · ' + count(report.byStandard.length, 'standard') : '') + ')';
    var panel = el('div', 'ticket-review-panel');
    add(host, add(fold, el('summary', '', sumText), panel));

    if (report.byStandard.length) {
      add(panel, el('h4', 'group-sub', 'Standards mastery rollup'));
      var sTbl = el('table', 'data');
      add(sTbl, el('caption', 'sr-only', 'Standards mastery rollup for returned quizzes.'));
      var sHead = el('tr');
      ['Standard', 'Items', 'Correct / Attempted', 'Mastery %', 'Students >=80%', 'Band', 'Reteach'].forEach(function (lbl) {
        var th = el('th', '', lbl); th.scope = 'col'; add(sHead, th);
      });
      var sBody = el('tbody');
      report.byStandard.forEach(function (st) {
        var tr = el('tr');
        var bandKey = st.masteryBand === 'Reteach' ? 'red' : st.masteryBand === 'Approaching' ? 'yellow' : st.masteryBand === 'Mastery' ? 'green' : 'gray';
        var bandCue = bandCueOf(bandKey);
        tr.setAttribute('data-mastery-band', bandKey);
        tr.setAttribute('data-cvd-cue', bandCue);
        tr.setAttribute('data-standard-code', st.standard);
        var reteachTd = el('td');
        if (bandKey === 'red' || bandKey === 'yellow') {
          var links = buildReteachActionLinks(st.standard);
          if (links) add(reteachTd, links);
          else reteachTd.textContent = '—';
        } else {
          reteachTd.textContent = '—';
        }
        var bandTd = el('td', '', st.masteryBand);
        bandTd.setAttribute('data-cvd-cue', bandCue);
        add(tr,
          el('th', '', st.standard),
          el('td', 'num', String(st.itemCount)),
          el('td', 'num', st.correct + ' / ' + st.attempted),
          el('td', 'num', st.masteryPct != null ? (st.masteryPct + '%') : '—'),
          el('td', 'num', st.studentsMastered + ' of ' + st.studentsTotal),
          bandTd,
          reteachTd
        );
        tr.firstChild.scope = 'row';
        add(sBody, tr);
      });
      var sScroll = scrollBox();
      sScroll.setAttribute('aria-label', 'Standards mastery rollup table');
      add(panel, add(sScroll, add(sTbl, add(el('thead'), sHead), sBody)));
    }

    add(panel, el('h4', 'group-sub', 'Item difficulty (p-value) & distractor breakdown'));
    var iTbl = el('table', 'data');
    add(iTbl, el('caption', 'sr-only', 'Item difficulty p-value and distractor frequency breakdown.'));
    var iHead = el('tr');
    ['#', 'Question', 'Standard', 'p-value (% right)', 'Top distractor / response split'].forEach(function (lbl) {
      var th = el('th', '', lbl); th.scope = 'col'; add(iHead, th);
    });
    var iBody = el('tbody');
    report.items.forEach(function (it) {
      var tr = el('tr');
      var pText = it.pValue != null ? (it.pValue.toFixed(2) + ' (' + it.pctCorrect + '%)') : 'Teacher review';
      var distText = it.distractors.length
        ? it.distractors.slice(0, 4).map(function (d) {
            return (d.isCorrect ? '✓ ' : '') + d.response + ' (' + d.count + ', ' + d.pct + '%)';
          }).join(' · ')
        : 'No responses';
      var numTh = el('th', 'num', String(it.n));
      numTh.scope = 'row';
      add(tr,
        numTh,
        el('td', '', it.prompt),
        el('td', '', it.standard || '—'),
        el('td', 'num', pText),
        el('td', '', distText)
      );
      add(iBody, tr);
    });
    var iScroll = scrollBox();
    iScroll.setAttribute('aria-label', 'Item difficulty and distractor breakdown table');
    add(panel, add(iScroll, add(iTbl, add(el('thead'), iHead), iBody)));

    if (report.focusAlerts && report.focusAlerts.length) {
      var focusNote = el('p', 'hint', 'Check-mode focus notes (informational only): ' + report.focusAlerts.map(function (a) {
        return a.learner + ' (' + count(a.tabLeaves, 'tab switch', 'tab switches') + ', ' + a.hiddenS + ' s away)';
      }).join('; ') + '.');
      add(panel, focusNote);
    }
    return true;
  }

  function notesOf(s) {
    var out = s.flags.filter(function (flag) {
      return flag !== 'no_score_line' || !isExitTicket(s);
    }).map(function (flag) {
      if (flag === 'left_the_page' && s.score && s.score.hiddenS >= 1) return NOTES.left_the_page + ' (' + count(Math.round(s.score.hiddenS), 'second') + ' away in all)';
      if (flag === 'paused' && s.score && s.score.pausedS >= 1) return NOTES.paused + ' (' + count(Math.round(s.score.pausedS), 'second') + ' paused in all)';
      // 2026-11-23: which answer, and how often (the answer is the child's own text: shown as text only, by the caller).
      if (flag === 'same_answer' && s.sameAnswer) return NOTES.same_answer + ' (' + s.sameAnswer.count + ' of ' + s.sameAnswer.of + ' answers were "' + s.sameAnswer.answer + '", ' + s.sameAnswer.wrong + ' of them not right)';
      if (flag === 'three_consecutive_errors' && s.mazeCeiling) return NOTES.three_consecutive_errors + ' (reached at item ' + s.mazeCeiling.ceilingItem + ')';
      return own(NOTES, flag) ? NOTES[flag] : flag.replace(/_/g, ' ');
    });
    if (s.score && Array.isArray(s.score.tools) && s.score.tools.length) {
      out.push('reading tools used: ' + s.score.tools.map(function (t) { return own(TOOL_NAMES, t) ? TOOL_NAMES[t] : t; }).join(', '));
    }
    // 2026-11-17: a check for the youngest students may carry a recording of its directions.
    if (s.score && s.score.directionsHeard) out.push('pressed Hear the directions before starting' + (s.score.directionsHeard > 1 ? ' (' + count(s.score.directionsHeard, 'time') + ')' : ''));
    if (s.examiner) out.push('examiner: ' + s.examiner);
    return out;
  }
  function hasLoudNote(flags) { return flags.some(function (flag) { return !own(QUIET, flag); }); }
  // A practice file that folds new facts in among known ones (newFacts from the reader): how the new
  // ones went, shown beside the overall line; the known facts come last.
  function newFactsLines(nk) {
    if (!nk) return [];
    var lines = [];
    if (nk.items) lines.push('New facts: ' + nk.firstTry + ' of ' + nk.items + ' on the first try.');
    if (nk.missed.length) lines.push('New facts missed on the first try: ' + nk.missed.join(', ') + '.');
    if (nk.knownItems) lines.push('Known facts: ' + nk.knownFirstTry + ' of ' + nk.knownItems + ' on the first try.');
    return lines;
  }
  // 2026-11-17: two more kinds of line for a result that has them.
  // Matching and conflicting items (Symbol Runner color words, middle letter, dots and digits): how many were right at the
  // first try, and the typical (median) time of those. Recall time (cover, copy, compare; rehearsal): the typical time
  // from the fact being covered to the first answer from memory, for the facts that were right.
  function tenths(ms) { return (Math.round(ms / 100) / 10) + ' s'; }
  function extraLines(s) {
    var lines = [];
    if (!s) return lines;
    var probe = s.mode === 'probe';
    var c = s.conflict;
    var half = function (name, items, firstTry, ms) {
      return name + ': ' + firstTry + ' of ' + items + (probe ? ' right' : ' on the first try') + (ms ? ', typical time ' + tenths(ms) : '') + '.';
    };
    if (c && c.matchItems) lines.push(half('Matching items', c.matchItems, c.matchFirstTry, c.matchMedianMs));
    if (c && c.conflictItems) lines.push(half('Conflicting items', c.conflictItems, c.conflictFirstTry, c.conflictMedianMs));
    var r = s.recall;
    if (r && r.items && r.medianMs !== null && r.medianMs !== undefined) lines.push('Typical time to answer from memory: ' + tenths(r.medianMs) + ' (' + count(r.items, 'fact') + ' right on the first try).');
    var fuLine = followUpScoreLine(s);
    if (fuLine) lines.push(fuLine);
    return lines;
  }
  // 2026-12-07: the score of a Dynamic practice file is the packet's own questions, the number the student saw on the
  // finish screen. The follow-up items the file added after a teaching moment are said in their own line.
  function followUpScoreLine(s) {
    var fu = s && s.mode !== 'probe' && s.summary ? s.summary.followUp : null;
    if (!fu || !fu.items) return '';
    return 'Follow-up items added after teaching: ' + (fu.attempted ? fu.firstTry + ' of ' + fu.attempted + ' right on the first try' : 'none answered') +
      '. They are counted apart: the score is the packet\'s own questions.';
  }
  // 2026-11-23: a read-along result (readAlong from the reader; nothing in it is scored, so nothing is added up to a percent).
  // One line: the pages the student read, the pages the file only played, the time on the pages.
  function readAlongLine(ra) {
    var line = 'Read ' + ra.read + ' of ' + count(ra.pages, 'page') + '.';
    if (ra.played) line += ' ' + (ra.played === 1 ? '1 page was only played: the file read it aloud by itself.' : ra.played + ' pages were only played: the file read them aloud by itself.');
    var rest = ra.pages - ra.read - ra.played;
    if (rest > 0) line += ' ' + (rest === 1 ? '1 page was neither read nor played.' : rest + ' pages were neither read nor played.');
    var out = line + ' ' + timeTaken(Math.round(ra.timeMs / 1000)) + ' on the pages.';
    if (ra.fluencyReads && (ra.fluencyReads.coldSec > 0 || ra.fluencyReads.warmSec > 0)) {
      var cw = [];
      if (ra.fluencyReads.coldSec > 0) cw.push('Cold Read ' + ra.fluencyReads.coldSec + 's');
      if (ra.fluencyReads.warmSec > 0) cw.push('Warm Read ' + ra.fluencyReads.warmSec + 's');
      out += ' Fluency tracker: ' + cw.join(', ') + '.';
    }
    if (Array.isArray(ra.prosodyChecks) && ra.prosodyChecks.length) {
      out += ' Prosody self-check: ' + ra.prosodyChecks.join(', ') + '.';
    }
    if (Array.isArray(ra.trickyWords) && ra.trickyWords.length) {
      out += ' Flagged tricky words: ' + ra.trickyWords.join(', ') + '.';
    }
    return out;
  }
  // The answers to the pages' "Check your understanding" questions, each under its page, in one closed fold; null when
  // there are none. A typed answer is a child's own words: text only, 240 characters at most. Right and not right are
  // said in words.
  var READ_ALONG_SHOWN = 240;
  function readAlongFold(ra, learnerName) {
    var hasTricky = Array.isArray(ra.trickyWords) && ra.trickyWords.length > 0;
    if (!ra.answers && !hasTricky) return null;
    var fold = el('details', 'ra-fold');
    var sumTitle = ra.answers
      ? ('Answers to Check your understanding (' + ra.answers + ')' + (hasTricky ? (' & ' + ra.trickyWords.length + ' flagged tricky words') : ''))
      : ('Student-flagged tricky words (' + ra.trickyWords.length + ')');
    add(fold, el('summary', '', sumTitle));
    if (hasTricky) {
      var twCsv = encodeURIComponent(ra.trickyWords.join(','));
      var learnerClean = String(learnerName || '').trim();
      var learnerQ = learnerClean ? ('&learners=' + encodeURIComponent(learnerClean)) : '';
      var twP = el('p', 'ra-page', 'Practice student-flagged tricky words (' + ra.trickyWords.join(', ') + '): ');
      var spLink = el('a', 'btn btn-small', 'Sound-Box Dictation');
      spLink.href = 'packets-spelling-teach.html#words=' + twCsv + learnerQ + '&from=results';
      spLink.target = '_blank'; spLink.rel = 'noopener noreferrer';
      var chLink = el('a', 'btn btn-small', 'Word Chaining');
      chLink.href = 'packets-chain-teach.html#words=' + twCsv + learnerQ + '&from=results';
      chLink.target = '_blank'; chLink.rel = 'noopener noreferrer';
      add(twP, spLink, ' ', chLink);
      add(fold, twP);
    }
    ra.byPage.forEach(function (page) {
      var word = String(page.word || '').trim();
      var list = el('ul', 'ra-answers');
      page.answers.forEach(function (answer) {
        var mark = answer.result === 'right' ? ' (right' + (answer.tries > 1 ? ', on try ' + answer.tries : '') + ')'
          : answer.result === 'not_right' ? ' (not right' + (answer.tries > 1 ? ', after ' + count(answer.tries, 'try', 'tries') : '') + ')' : '';
        list.appendChild(add(el('li'), answer.question ? el('span', 'ra-question', 'Question ' + answer.question + ': ') : null,
          el('span', 'ra-said', String(answer.text == null ? '' : answer.text).slice(0, READ_ALONG_SHOWN)), mark ? el('span', 'ra-mark', mark) : null));
      });
      // The page's own words in the file are the start of its first sentence (40 characters at most).
      add(fold, el('p', 'ra-page', 'Page ' + page.page + (word ? ': ' + word + (word.length >= 40 ? '...' : '') : '')), list);
    });
    return fold;
  }
  // 2026-11-24 (Wave 5C): surface UDL Choice Board chosen pathway/modality without touching other activity lines.
  var CHOICE_PATHWAY_NAMES = {
    concept_sort: 'Concept Sort',
    sequence_order: 'Sequencing & Timeline',
    tiered_writing: 'Tiered Writing',
    cloze_short: 'Fill-in-the-Blank',
  };
  function choiceModalityInfo(s) {
    if (!s || !Array.isArray(s.items)) return { picked: [], switched: false };
    var picked = [], switched = false;
    var pushKind = function (k) {
      var clean = String(k || '').toLowerCase();
      if (!clean || clean === 'switch') return;
      var label = own(CHOICE_PATHWAY_NAMES, clean) ? CHOICE_PATHWAY_NAMES[clean] : clean.replace(/_/g, ' ');
      if (picked.indexOf(label) < 0) picked.push(label);
    };
    s.items.forEach(function (it) {
      if (!it || it.activity !== 'choice_board') return;
      var parseSupKey = function (k, val) {
        if (val != null && !(Number(val) > 0)) return;
        if (k === 'modality_switch') { switched = true; return; }
        var m = /^modality_([a-z0-9_]+)$/.exec(k);
        if (m) pushKind(m[1]);
      };
      if (typeof it.supports === 'string' && it.supports.trim()) {
        it.supports.split(/[;,]+/).forEach(function (tok) {
          var m = /^([a-z0-9_]+)(?:\s*[:=]\s*(\d+))?$/i.exec(tok.trim());
          if (m) parseSupKey(m[1].toLowerCase(), m[2]);
        });
      } else if (it.supports && typeof it.supports === 'object') {
        Object.keys(it.supports).forEach(function (k) { parseSupKey(k.toLowerCase(), it.supports[k]); });
      }
      if (Array.isArray(it.responses)) {
        it.responses.forEach(function (raw) {
          var rm = /^mod:([a-z0-9_]+)\b/i.exec(String(raw || '').trim());
          if (rm) pushKind(rm[1]);
        });
      }
    });
    return { picked: picked, switched: switched };
  }
  function choiceModalityLine(s) {
    var info = choiceModalityInfo(s);
    if (!info.picked.length) return '';
    return (info.picked.length === 1 ? 'Chosen pathway: ' : 'Chosen pathways: ') + info.picked.join(', ') + (info.switched ? ' (switched pathway)' : '') + '.';
  }
  function learnerNamed(key) { return model ? model.learners.filter(function (row) { return row.key === key; })[0] || null : null; }
  // Follow state.merges chains with cycle protection (matches reader.addUp).
  function canonKey(key) {
    var k = String(key == null ? '' : key);
    for (var hop = 0; hop < 12 && k && Object.prototype.hasOwnProperty.call(state.merges, k) && state.merges[k] !== k; hop++) {
      k = state.merges[k];
    }
    return k;
  }
  function wouldCycle(fromKey, intoKey) {
    var cur = String(intoKey == null ? '' : intoKey);
    for (var hop = 0; hop < 12 && cur; hop++) {
      if (cur === fromKey) return true;
      if (!Object.prototype.hasOwnProperty.call(state.merges, cur) || state.merges[cur] === cur) break;
      cur = state.merges[cur];
    }
    return false;
  }
  function mergedMapValue(map, learnerKey, measureKey) {
    var direct = learnerKey + '\n' + measureKey;
    if (direct in map) return map[direct];
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i], at = k.indexOf('\n');
      if (at >= 0 && k.slice(at + 1) === measureKey && canonKey(k.slice(0, at)) === learnerKey) return map[k];
    }
    return undefined;
  }
  function clearMergedMap(map, learnerKey, measureKey) {
    delete map[learnerKey + '\n' + measureKey];
    Object.keys(map).forEach(function (k) {
      var at = k.indexOf('\n');
      if (at >= 0 && k.slice(at + 1) === measureKey && canonKey(k.slice(0, at)) === learnerKey) delete map[k];
    });
  }
  function labelFor(key) {
    var found = '';
    state.sessions.forEach(function (s) { if (!found && reader.labelKey(s.learner) === key) found = s.learner; });
    return found || key;
  }

  // ---------------------------------------------------------------------------
  // Reading files
  // ---------------------------------------------------------------------------
  var MAX_ZIP_BYTES = 50 * 1024 * 1024;
  function readText(file) {
    if (file && Number(file.size) > reader.MAX_BYTES) return Promise.reject(new Error('too_big'));
    if (file && file._bytes) {
      if (file._bytes.byteLength > reader.MAX_BYTES) return Promise.reject(new Error('too_big'));
      try {
        if (typeof TextDecoder === 'function') return Promise.resolve(new TextDecoder('utf-8').decode(file._bytes));
        // Embedded readers can support FileReader without TextDecoder.
        file = new Blob([file._bytes]);
      }
      catch (_) { return Promise.reject(new Error('unreadable')); }
    }
    return new Promise(function (done, fail) {
      var fileReader = new FileReader();
      fileReader.onload = function () { done(String(fileReader.result == null ? '' : fileReader.result)); };
      fileReader.onerror = function () { fail(new Error('unreadable')); };
      fileReader.readAsText(file);
    });
  }
  function readBuffer(file) {
    var zipLimit = Number(reader.MAX_ZIP_BYTES) || MAX_ZIP_BYTES;
    if (file && Number(file.size) > zipLimit) return Promise.reject(new Error('too_big'));
    if (file && file._bytes) {
      if (file._bytes.byteLength > zipLimit) return Promise.reject(new Error('too_big'));
      return Promise.resolve(file._bytes);
    }
    if (file && typeof file.arrayBuffer === 'function') return file.arrayBuffer();
    return new Promise(function (done, fail) {
      var fileReader = new FileReader();
      fileReader.onload = function () { done(fileReader.result); };
      fileReader.onerror = function () { fail(new Error('unreadable')); };
      fileReader.readAsArrayBuffer(file);
    });
  }
  function extractZipRosterText(buf) {
    try {
      var bytes = buf instanceof Uint8Array
        ? buf
        : (ArrayBuffer.isView(buf) ? new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength)
          : (buf && typeof buf.byteLength === 'number' ? new Uint8Array(buf) : null));
      if (!bytes || bytes.byteLength < 22) return '';
      var u16 = function (o) { return bytes[o] | (bytes[o + 1] << 8); };
      var u32 = function (o) { return (bytes[o] | (bytes[o + 1] << 8) | (bytes[o + 2] << 16) | (bytes[o + 3] << 24)) >>> 0; };
      var eocd = -1;
      for (var p = bytes.byteLength - 22; p >= Math.max(0, bytes.byteLength - 65557); p--) {
        if (bytes[p] === 0x50 && bytes[p + 1] === 0x4b && bytes[p + 2] === 0x05 && bytes[p + 3] === 0x06) { eocd = p; break; }
      }
      if (eocd < 0) return '';
      var total = u16(eocd + 10), cdSize = u32(eocd + 12), cdOff = u32(eocd + 16);
      if (cdOff + cdSize > bytes.byteLength) return '';
      var dec = typeof window.TextDecoder === 'function' ? new window.TextDecoder('utf-8') : null;
      var toText = function (arr) {
        if (dec) return dec.decode(arr);
        var s = '';
        for (var k = 0; k < arr.length; k++) s += String.fromCharCode(arr[k]);
        return s;
      };
      var cur = cdOff, end = cdOff + cdSize;
      for (var i = 0; i < total && cur + 46 <= end; i++) {
        if (u32(cur) !== 0x02014b50) break;
        var method = u16(cur + 10);
        var compSize = u32(cur + 20);
        var nameLen = u16(cur + 28), extraLen = u16(cur + 30), cmtLen = u16(cur + 32);
        var localOff = u32(cur + 42);
        var rawName = toText(bytes.subarray(cur + 46, cur + 46 + nameLen));
        cur += 46 + nameLen + extraLen + cmtLen;
        var baseName = String(rawName || '').split(/[\/\\]/).pop() || '';
        if (method === 0 && compSize > 0 && compSize <= 65536 && /^Packets-(?:waiting|class-list)\.txt$/i.test(baseName)) {
          if (localOff + 30 <= bytes.byteLength && u32(localOff) === 0x04034b50) {
            var lNameLen = u16(localOff + 26), lExtraLen = u16(localOff + 28);
            var start = localOff + 30 + lNameLen + lExtraLen;
            if (start + compSize <= bytes.byteLength) {
              return toText(bytes.subarray(start, start + compSize));
            }
          }
        }
      }
    } catch (_) {}
    return '';
  }
  function isZipFile(file) {
    var name = String((file && file.name) || '');
    var type = String((file && file.type) || '');
    return /\.zip$/i.test(name) || type === 'application/zip' || type === 'application/x-zip-compressed';
  }
  function writingOf(s) {
    return (s.items || []).filter(function (it) {
      return it.activity === 'comp_reflect' || it.activity === 'pathway_cer_write';
    }).map(function (it) { return { activity: it.activity, answer: (it.responses || [])[0] || '' }; });
  }
  function compareWriting(first, next) {
    var a = writingOf(first), b = writingOf(next);
    if (!a.length && !b.length) return '';
    if (first.packetId !== next.packetId || first.packetVersion !== next.packetVersion || first.learner !== next.learner || a.length !== b.length) return 'conflict';
    var decision = '';
    for (var i = 0; i < a.length; i++) {
      if (a[i].activity !== b[i].activity) return 'conflict';
      var oldText = a[i].answer, newText = b[i].answer;
      if (oldText === newText) continue;
      var longer = newText.length > oldText.length;
      var brief = longer ? first : next, full = longer ? next : first;
      var prefix = longer ? oldText : newText, answer = longer ? newText : oldText;
      // Old class files may lack the QR marker. Require a complete, verified continuation.
      if ((!brief.qrShort && prefix.length !== 260) || full.qrShort || full.integrity !== 'ok' ||
          answer.indexOf(prefix) !== 0 || (decision && decision !== (longer ? 'replace' : 'keep'))) return 'conflict';
      decision = longer ? 'replace' : 'keep';
    }
    return decision;
  }
  function addSession(s, drop, fromFile) {
    var have = state.byId[s.sessionId];
    if (have) {
      // Of two copies of one result, the one that was not changed is the one kept, and the list says which (2026-11-13).
      // 2026-11-23: the student's own results file also replaces a copy collected by QR code that left details out.
      var writing = compareWriting(have, s);
      if (writing === 'conflict') {
        state.duplicates.push({ file: s.sourceFile, first: have.sourceFile, sessionId: s.sessionId, competing: s,
          note: ' The responses differ. Check the two originals before choosing the response to use.' });
        drop.look++;
        return;
      }
      var fuller = writing === 'replace' || (!!have.qrShort && !s.qrShort && s.integrity === 'ok');
      var swap = writing !== 'keep' && ((have.integrity !== 'ok' && s.integrity === 'ok') || fuller);
      var note = fuller && have.integrity === 'ok' ? ' The copy collected by QR code left some details out, so this one is used.'
        : swap && have.integrity === 'changed' ? ' That copy was changed after it was saved, so this one is counted.'
        : !swap && s.integrity === 'changed' && have.integrity === 'ok' ? ' This copy was changed after it was saved; the one that was not is counted.' : '';
      if (fromFile) { state.duplicates.push({ file: s.sourceFile, first: have.sourceFile, note: note, sessionId: s.sessionId }); drop.look++; }
      if (swap) {
        state.sessions[state.sessions.indexOf(have)] = s; state.byId[s.sessionId] = s;
        // 2026-11-13: the changed copy was counted as "needs a look" when it came in; now it is listed only once, as a copy.
        if (drop.changed && drop.changed[s.sessionId]) { drop.look--; delete drop.changed[s.sessionId]; }
      }
      return;
    }
    if (state.sessions.length >= reader.MAX_SESSIONS) { state.leftOut++; return; }
    state.sessions.push(s);
    state.byId[s.sessionId] = s;
    if (fromFile && s.integrity === 'changed') { drop.look++; if (drop.changed) drop.changed[s.sessionId] = true; }
  }
  function takeBundle(bundle, drop) {
    bundle.sessions.forEach(function (s) { addSession(s, drop, false); });
    if (drop.allowChecklist && bundle.returnChecklist) restoreReturnChecklist(bundle.returnChecklist, drop);
    bundle.merges.forEach(function (row) {
      if (row.from && row.into && !(row.from in state.merges) && !wouldCycle(row.from, row.into)) {
        state.merges[row.from] = canonKey(row.into);
      }
    });
    bundle.apart.forEach(function (row) { state.apart[reader.pairKey(row[0], row[1])] = true; });
    bundle.goals.forEach(function (row) { var key = row.learner + '\n' + row.measure; if (!(key in state.goals)) state.goals[key] = row.value; });
    // 2026-11-17: goal dates and paper scores, kept the way goals are. A paper score already on the page is not added twice.
    (bundle.goalDates || []).forEach(function (row) { var key = row.learner + '\n' + row.measure; if (!(key in state.goalDates)) state.goalDates[key] = row.date; });
    (bundle.paper || []).forEach(function (row) {
      if (state.paper.length >= 500) return;
      var rowForm = cleanTyped(row.form || '', 20).replace(/^form\s+/i, '').trim().toUpperCase();
      var same = state.paper.some(function (p) { return p.learner === row.learner && p.measure === row.measure && p.date === row.date && p.value === row.value && (p.form || '') === rowForm && p.note === row.note; });
      if (!same) addPaper(row);
    });
    if (bundle.openMarks && typeof bundle.openMarks === 'object') {
      Object.keys(bundle.openMarks).forEach(function (k) {
        if (!(k in state.openMarks)) state.openMarks[k] = bundle.openMarks[k];
      });
    }
    if (bundle.adultRatings && typeof bundle.adultRatings === 'object') {
      Object.keys(bundle.adultRatings).forEach(function (k) {
        if (!(k in state.adultRatings)) state.adultRatings[k] = bundle.adultRatings[k];
      });
    }
    var rawSettMap = (bundle.settContextByLearner && typeof bundle.settContextByLearner === 'object')
      ? bundle.settContextByLearner
      : (drop && drop.settContextByLearner && typeof drop.settContextByLearner === 'object' ? drop.settContextByLearner : null);
    if (rawSettMap) {
      var restoredSett = cleanSettContextMap(rawSettMap);
      if (!state.settContextByLearner) state.settContextByLearner = Object.create(null);
      Object.keys(restoredSett).forEach(function (k) {
        if (!(k in state.settContextByLearner)) state.settContextByLearner[k] = restoredSett[k];
      });
    }
    (bundle.languageGoals || []).forEach(function (row) {
      if (state.languageGoals.length >= 400) return;
      if (!state.languageGoals.some(function (g) { return g.id === row.id; })) state.languageGoals.push(row);
    });
    (bundle.languageChecks || []).forEach(function (row) {
      if (state.languageChecks.length >= 2000) return;
      if (!state.languageChecks.some(function (c) { return c.id === row.id; })) state.languageChecks.push(row);
    });
  }
  var paperCount = 0;
  function addPaper(row) {
    var formVal = cleanTyped(row.form || '', 20).replace(/^form\s+/i, '').trim().toUpperCase();
    var entry = { id: 'paper-' + (++paperCount), learner: row.learner, measure: row.measure, name: row.name, date: row.date, value: row.value, note: row.note || '' };
    if (formVal) entry.form = formVal;
    state.paper.push(entry);
    return entry;
  }
  function absorb(result, drop) {
    drop.read++;
    if (!result.ok) { state.notResults.push({ file: result.name, why: result.why }); drop.look++; return; }
    if (result.bundle) { takeBundle(result.bundle, drop); return; }
    result.sessions.forEach(function (s) { addSession(s, drop, true); });
  }
  function startDrop() {
    invalidateVerification();
    if (state.sample) { var keep = state.keep; endPrivateSession(); resetReturns(); state = fresh(); state.keep = keep; }
    return { read: 0, look: 0, changed: Object.create(null), had: state.sessions.length };
  }
  function finishDrop(drop) {
    changed();
    // 2026-11-17: more files added to results already on the page: offer, once, to save it all for next week.
    if (drop.had > 0 && state.sessions.length > drop.had) offerSave();
    var pairs = model.suggestions.filter(function (row) { return !state.asked[row.pair]; });
    pairs.forEach(function (row) { state.asked[row.pair] = true; });
    var look = drop.look + pairs.length;
    go(look || (!state.sessions.length && !drop.classReviewOpened) ? 'check' : 'results', true);
    say(count(drop.read, 'file') + ' read' + (look ? ', ' + look + (look === 1 ? ' needs' : ' need') + ' a look.' : '.'));
  }
  var activeReadPromise = null;
  async function takeFiles(list) {
    var all = Array.prototype.slice.call(list || []);
    if (!all.length) return { ok: false, skipped: true };
    if (busy) { say('Still reading the last files.'); return { ok: false, busy: true }; }
    busy = true;
    var finishActive = null;
    activeReadPromise = new Promise(function (resolve) { finishActive = resolve; });
    var drop = startDrop();
    var dropEpoch = resultsEpoch;
    try {
      // Recognize our own teacher downloads, including browser-numbered copies.
      // Keep them out of the result reader, the ZIP budget and saved bundles.
      if (window.AlloPacketHandoff && window.AlloPacketHandoff.classList && $('class-returns')) {
        var lists = [];
        all = all.filter(function (item) {
          if (!/^Packets-(?:class-list|waiting)(?: ?\(\d+\)|-\d+)?\.(?:txt|csv)$/i.test(item.name)) return true;
          lists.push(item);
          return false;
        });
        if (lists.length) {
          say('Reading the class list.');
          if (lists.length > 1) listProblem('Choose one class list at a time. No lists were combined.');
          else if (expectedCodes.length) listProblem('The current list is still in use. Clear it before adding a different list.');
          else await openReturnList(lists[0]);
          $('class-returns').open = true;
          if (!all.length) {
            if (state.screen === 'empty') go('empty', false);
            else placeReturns();
            var ready = !!expectedCodes.length && $('returns-error').hidden;
            if (ready && state.screen === 'empty') $('choose').focus();
            else if (!ready) safeScrollIntoView($('returns-error'), { block: 'center' });
            else $('class-returns').querySelector('summary').focus();
            say(ready ? 'Class list read. ' + $('returns-total').textContent + '.' : 'No new list was read.');
            return { ok: ready, read: 0, look: 0 };
          }
        }
      }
      lastRemoved = null;
      var files = all.slice(0, reader.MAX_FILES);
      // Only a single backup opened on a clean page can supply a class list.
      drop.allowChecklist = !drop.had && !expectedCodes.length && all.length === 1 &&
        !isZipFile(files[0]) && !(lists && lists.length);
      state.leftOut += all.length - files.length;
      say('Reading ' + count(files.length, 'file') + '.');
      var budget = reader.MAX_FILES;
      for (var i = 0; i < files.length; i++) {
        var file = files[i], result;
        if (isZipFile(file) && typeof reader.unpackZip === 'function') {
          if (budget <= 0) { state.leftOut++; continue; }
          var zipLimit = Number(reader.MAX_ZIP_BYTES) || MAX_ZIP_BYTES;
          if (Number(file.size) > zipLimit) {
            absorb({ ok: false, name: String(file.name || 'archive.zip'), why: 'This .zip file is larger than 50 MB. Unzip it on your device and drop the results files in smaller groups.' }, drop);
            continue;
          }
          var zipBuf = null;
          var zipRosterTxt = '';
          var unpacked;
          try {
            zipBuf = await readBuffer(file);
            zipRosterTxt = extractZipRosterText(zipBuf);
            unpacked = await reader.unpackZip(zipBuf, { maxFiles: budget });
          }
          catch (_) { unpacked = { ok: false, why: reader.REASONS.unreadable, entries: [], skipped: [], leftOut: 0 }; }
          if (dropEpoch !== resultsEpoch) return { ok: false, cancelled: true };
          if (!unpacked.ok) {
            absorb({ ok: false, name: String(file.name || 'archive.zip'), why: unpacked.why }, drop);
            continue;
          }
          if (zipRosterTxt) {
            var zipRosterCodes = extractRosterCodesFromText(zipRosterTxt, 'Packets-waiting.txt').split(/\r?\n/).map(function (c) { return c.trim(); }).filter(Boolean);
            if (zipRosterCodes.length) drop.expectedRoster = zipRosterCodes;
          }
          state.leftOut += unpacked.leftOut || 0;
          var remainingSkipped = (unpacked.skipped || []).filter(function (skip) {
            if (zipRosterTxt && /^Packets-(?:waiting|class-list)\.txt$/i.test(String((skip && skip.name) || '').split(/[\/\\]/).pop() || '')) {
              return false;
            }
            return true;
          });
          remainingSkipped.forEach(function (skip) {
            state.notResults.push({ file: skip.name, why: skip.why });
            drop.look++;
          });
          if (!unpacked.entries.length && remainingSkipped.length) drop.read++;
          for (var j = 0; j < unpacked.entries.length; j++) {
            if (budget <= 0) { state.leftOut++; continue; }
            budget--;
            var entry = unpacked.entries[j];
            if (/\.json$/i.test(String(entry.name || '')) && entry.text && entry.text.indexOf('"expectedRoster"') >= 0) {
              var maybeRoster = _safeJsonParse(entry.text);
              if (maybeRoster && Array.isArray(maybeRoster.expectedRoster) && maybeRoster.expectedRoster.length && !maybeRoster.items && !maybeRoster.sessions) {
                drop.expectedRoster = maybeRoster.expectedRoster.slice(0, 500);
                continue;
              }
            }
            try { result = await reader.read(entry.text, { name: entry.name, lastModified: file.lastModified }); }
            catch (_) { result = reader.refuse('unreadable', entry.name); }
            if (dropEpoch !== resultsEpoch) return { ok: false, cancelled: true };
            absorb(result, drop);
          }
          continue;
        }
        if (budget <= 0) { state.leftOut++; continue; }
        budget--;
        var jsonFile = /\.json$/i.test(String(file.name || ''));
        if (Number(file.size) > (jsonFile ? reader.MAX_TEACHER_BYTES : reader.MAX_BYTES)) result = reader.refuse(jsonFile ? 'teacher_too_big' : 'too_big', file.name);
        else {
          try {
            var rawText = await readText(file);
            if (dropEpoch !== resultsEpoch) return { ok: false, cancelled: true };
            var jsonTextForSett = rawText;
            if (/\.json$/i.test(String(file.name || '')) && /^\s*\{/.test(rawText) && rawText.indexOf('"packets-rti-locked/1"') >= 0) {
              if (state.sessions.length || all.length !== 1 || expectedCodes.length) {
                absorb({ ok: false, name: file.name, why: 'Open a locked teacher file by itself on a clear page. Save your current work first, then choose Start over.' }, drop);
                continue;
              }
              var unlockedText = await unlockResultsBundleText(rawText, file.name);
              if (unlockedText === null) {
                result = reader.refuse('unreadable', file.name);
                jsonTextForSett = '';
              } else if (unlockedText.indexOf('"alloflow-packets-class-review/1"') >= 0) {
                suspendBrowserSave();
                var openedLockedCr = await openDroppedClassReview(unlockedText, file.name, true, drop);
                if (openedLockedCr) continue;
                result = reader.refuse('unreadable', file.name);
              } else {
                jsonTextForSett = unlockedText;
                result = await reader.read(unlockedText, { name: file.name, lastModified: file.lastModified });
                if (dropEpoch !== resultsEpoch) return { ok: false, cancelled: true };
                if (result.ok && result.bundle) suspendBrowserSave();
                else result = reader.refuse('not_results', file.name);
              }
            } else if (/\.json$/i.test(String(file.name || '')) && /^\s*\{/.test(rawText) && rawText.indexOf('"alloflow-packets-class-review/1"') >= 0) {
              var openedPlainCr = await openDroppedClassReview(rawText, file.name, false, drop);
              if (openedPlainCr) continue;
              result = reader.refuse('unreadable', file.name);
            } else {
              result = await reader.read(rawText, { name: file.name, lastModified: file.lastModified });
            }
            if (result && result.ok && result.bundle && jsonTextForSett && jsonTextForSett.indexOf('"settContextByLearner"') >= 0) {
              var rawBundleObj = _safeJsonParse(jsonTextForSett);
              if (rawBundleObj && rawBundleObj.settContextByLearner && typeof rawBundleObj.settContextByLearner === 'object') {
                result.bundle.settContextByLearner = rawBundleObj.settContextByLearner;
              }
            }
          } catch (_) { result = reader.refuse('unreadable', file.name); }
        }
        if (dropEpoch !== resultsEpoch) return { ok: false, cancelled: true };
        absorb(result, drop);
      }
    } finally {
      busy = false;
      if (finishActive) finishActive();
      activeReadPromise = null;
    }
    finishDrop(drop);
    if (Array.isArray(drop.expectedRoster) && drop.expectedRoster.length) {
      applyExpectedRosterCodes(drop.expectedRoster);
    }
    return { ok: true, read: drop.read, look: drop.look };
  }
  async function loadSamples(examples) {
    if (busy) return;
    endPrivateSession();
    busy = true;
    var finishActive = null;
    activeReadPromise = new Promise(function (resolve) { finishActive = resolve; });
    lastRemoved = null;
    unsavedEdits = false;
    resetReturns();
    state = fresh();
    state.sample = true;
    say('Reading the sample files.');
    var drop = { read: 0, look: 0 };
    try {
      var files = Array.isArray(examples) ? examples : SAMPLE_FILES;
      for (var i = 0; i < files.length; i++) {
        var text = files[i].json || String.fromCharCode(0xFEFF) + files[i].lines.join('\r\n') + '\r\n';
        absorb(await reader.read(text, { name: files[i].name }), drop);
      }
    } finally {
      busy = false;
      if (finishActive) finishActive();
      activeReadPromise = null;
    }
    finishDrop(drop);
    setInlineActionStatus('samples', 'Loaded ' + drop.read + ' sample result files.');
  }

  // Built-in 15-student synthetic PPS standards mastery cohort (STU-01..STU-15, zero PII)
  // across 6 CCSS/IM Grade 6 standards (3 items per standard = 18 items) so educators can
  // explore the Red/Yellow/Green Class Mastery Heatmap, Item Analysis, and Infinite Campus CSV in 1 click.
  var SAMPLE_CLASS_STANDARDS = [
    { std: 'CCSS.MATH.6.RP.A.1', dok: 1, q: 'Write the ratio of 3 apples to 5 oranges', target: '3:5', wrong: '5:3' },
    { std: 'CCSS.MATH.6.RP.A.1', dok: 2, q: 'Find a ratio equivalent to 2:3', target: '6:9', wrong: '4:5' },
    { std: 'CCSS.MATH.6.RP.A.1', dok: 2, q: 'Mix 4 cups blue to 6 cups yellow in simplest form', target: '2:3', wrong: '3:2' },
    { std: 'CCSS.MATH.6.RP.A.3', dok: 2, q: 'A bike travels 45 miles in 3 hours. Find the unit rate', target: '15 mph', wrong: '12 mph' },
    { std: 'CCSS.MATH.6.RP.A.3', dok: 2, q: 'Find 60 percent of 25 students', target: '15 students', wrong: '12 students' },
    { std: 'CCSS.MATH.6.RP.A.3', dok: 2, q: 'If 4 notebooks cost 10 dollars, find the cost of 6', target: '15 dollars', wrong: '12 dollars' },
    { std: 'CCSS.MATH.6.NS.A.1', dok: 2, q: 'Compute 3/2 divided by 1/4', target: '6', wrong: '3/8' },
    { std: 'CCSS.MATH.6.NS.A.1', dok: 2, q: 'How many 3/8-cup scoops fit in 3/4 cup', target: '2', wrong: '1/2' },
    { std: 'CCSS.MATH.6.NS.A.1', dok: 2, q: 'Compute 2/3 divided by 1/6', target: '4', wrong: '1/9' },
    { std: 'CCSS.MATH.6.EE.B.7', dok: 1, q: 'Solve for x: x + 9 = 24', target: '15', wrong: '33' },
    { std: 'CCSS.MATH.6.EE.B.7', dok: 2, q: 'Solve for x: 4x = 36', target: '9', wrong: '32' },
    { std: 'CCSS.MATH.6.EE.B.7', dok: 2, q: 'Solve for y: y - 7 = 18', target: '25', wrong: '11' },
    { std: 'CCSS.MATH.6.G.A.1', dok: 1, q: 'Area of a 9 cm by 6 cm rectangle', target: '54 sq cm', wrong: '30 sq cm' },
    { std: 'CCSS.MATH.6.G.A.1', dok: 2, q: 'Area of a triangle with base 8 m and height 5 m', target: '20 sq m', wrong: '40 sq m' },
    { std: 'CCSS.MATH.6.G.A.1', dok: 2, q: 'Area of a parallelogram with base 7 in and height 4 in', target: '28 sq in', wrong: '22 sq in' },
    { std: 'CCSS.MATH.6.SP.B.5', dok: 1, q: 'Find the mean of 6, 8, 10, 12, 14', target: '10', wrong: '12' },
    { std: 'CCSS.MATH.6.SP.B.5', dok: 2, q: 'Find the median of 5, 9, 13, 18', target: '11', wrong: '9' },
    { std: 'CCSS.MATH.6.SP.B.5', dok: 2, q: 'Find the range of 8, 11, 14, 18', target: '10', wrong: '12' }
  ];
  // 15 students x 6 standards (counts right out of 3 per standard: 3=Green 100%, 2=Yellow 67%, 1=Red 33%, 0=Red 0%)
  var SAMPLE_CLASS_COHORT_15 = [
    { code: 'STU-01', scores: [3, 3, 3, 3, 3, 3], focus: '' },
    { code: 'STU-02', scores: [3, 3, 2, 3, 3, 3], focus: '' },
    { code: 'STU-03', scores: [3, 2, 2, 3, 3, 2], focus: '' },
    { code: 'STU-04', scores: [3, 3, 1, 2, 3, 3], focus: '' },
    { code: 'STU-05', scores: [2, 2, 1, 2, 3, 2], focus: '' },
    { code: 'STU-06', scores: [3, 2, 1, 1, 2, 3], focus: ';tab_leaves:1;hidden_s:11' },
    { code: 'STU-07', scores: [3, 3, 2, 2, 3, 2], focus: '' },
    { code: 'STU-08', scores: [2, 1, 1, 1, 2, 2], focus: '' },
    { code: 'STU-09', scores: [3, 2, 0, 1, 2, 2], focus: ';tab_leaves:2;hidden_s:18' },
    { code: 'STU-10', scores: [3, 3, 3, 2, 3, 3], focus: '' },
    { code: 'STU-11', scores: [2, 2, 1, 2, 2, 2], focus: '' },
    { code: 'STU-12', scores: [1, 1, 0, 1, 2, 1], focus: '' },
    { code: 'STU-13', scores: [3, 3, 2, 3, 3, 3], focus: '' },
    { code: 'STU-14', scores: [2, 1, 1, 2, 3, 2], focus: '' },
    { code: 'STU-15', scores: [3, 2, 2, 1, 2, 3], focus: '' }
  ];
  function buildSampleClassCsvForStudent(entry, idx) {
    var sid = 'sample-cohort-g6-' + two(idx + 1);
    var title = 'IM Grade 6 Mid-Year Check';
    var header = reader.COLUMNS.map(function (c) { return reader.csvCell(c); }).join(',');
    var rows = [];
    var rightTotal = 0;
    for (var i = 0; i < SAMPLE_CLASS_STANDARDS.length; i++) {
      var item = SAMPLE_CLASS_STANDARDS[i];
      var stdIdx = Math.floor(i / 3);
      var subIdx = i % 3;
      var isRight = subIdx < entry.scores[stdIdx];
      if (isRight) rightTotal += 1;
      var supports = 'offline_quiz;std:' + item.std + ';dok:' + item.dok + (i === 0 && entry.focus ? entry.focus : '');
      var rowObj = {
        format: reader.FORMAT,
        session_id: sid,
        packet_id: 'im-g6-midyear-check',
        packet_version: 'r1',
        form: 'A',
        mode: 'check',
        learner: entry.code,
        started_local: '2026-12-18T09:00:00-05:00',
        finished_local: '2026-12-18T09:12:00-05:00',
        duration_s: '720',
        item_n: String(i + 1),
        item_id: 'exit_ticket-' + two(i + 1),
        activity: 'exit_ticket',
        activity_title: title,
        scored: '1',
        word: item.q,
        target: item.target,
        responses: isRight ? item.target : item.wrong,
        correct: isRight ? '1' : '0',
        first_try: isRight ? '1' : '0',
        tries: '1',
        time_ms: '35000',
        supports: supports,
        flag: isRight ? '' : 'review'
      };
      rows.push(reader.COLUMNS.map(function (c) { return reader.csvCell(rowObj[c]); }).join(','));
    }
    var given = SAMPLE_CLASS_STANDARDS.length;
    var acc = Math.round((rightTotal / given) * 100);
    var summaryRow = ['#summary', sid, 'items_given=' + given, 'items_attempted=' + given, 'correct=' + rightTotal, 'first_try=' + rightTotal, 'accuracy_pct=' + acc, 'title=' + title]
      .map(function (c) { return reader.csvCell(c); }).join(',');
    var scoreRow = ['#score', sid, 'measure=compiled_quiz', 'score=' + rightTotal, 'score_unit=items_correct', 'completion=complete', 'elapsed_s=720']
      .map(function (c) { return reader.csvCell(c); }).join(',');
    return String.fromCharCode(0xFEFF) + [header].concat(rows, [summaryRow, scoreRow]).join('\r\n') + '\r\n';
  }
  async function loadSampleClassHeatmap() {
    if (busy) return;
    endPrivateSession();
    busy = true;
    var finishActive = null;
    activeReadPromise = new Promise(function (resolve) { finishActive = resolve; });
    lastRemoved = null;
    unsavedEdits = false;
    resetReturns();
    state = fresh();
    state.sample = true;
    state.heatmapMode = 'standard';
    state.triageView = 'heatmap';
    say('Loading synthetic 15-student class standards mastery cohort.');
    var drop = { read: 0, look: 0 };
    try {
      for (var i = 0; i < SAMPLE_CLASS_COHORT_15.length; i++) {
        var entry = SAMPLE_CLASS_COHORT_15[i];
        var csvText = buildSampleClassCsvForStudent(entry, i);
        absorb(await reader.read(csvText, { name: 'IM-Grade-6-Check__' + entry.code + '__2026-12-18.csv' }), drop);
      }
    } finally {
      busy = false;
      if (finishActive) finishActive();
      activeReadPromise = null;
    }
    finishDrop(drop);
    syncTriageTab('heatmap');
  }

  // ---------------------------------------------------------------------------
  // What this page keeps: nothing, unless the switch is on
  // ---------------------------------------------------------------------------
  function storage() { try { return window.localStorage; } catch (_) { return null; } }
  function cleanSettContextMap(rawMap) {
    var out = Object.create(null);
    if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return out;
    Object.keys(rawMap).slice(0, 500).forEach(function (k) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      var row = rawMap[k];
      if (!row || typeof row !== 'object') return;
      var cleanKey = String(k || '').trim().slice(0, 80);
      if (!cleanKey) return;
      var sn = cleanTyped(row.studentNeeds || '', 280);
      var env = cleanTyped(row.environment || '', 240);
      var task = cleanTyped(row.taskDemand || '', 240);
      var rd = /^\d{4}-\d{2}-\d{2}$/.test(String(row.reviewDate || '').trim()) ? String(row.reviewDate).trim() : '';
      if (sn || env || task || rd) {
        out[cleanKey] = { studentNeeds: sn, environment: env, taskDemand: task, reviewDate: rd };
      }
    });
    return out;
  }
  function bundleNow() {
    var bundle = reader.makeBundle({ sessions: state.sessions, savedLocal: nowLocal(),
      merges: Object.keys(state.merges).map(function (from) { return { from: from, into: state.merges[from] }; }),
      apart: Object.keys(state.apart).map(function (pair) { return pair.split('\n'); }),
      goals: Object.keys(state.goals).map(function (key) { var at = key.indexOf('\n'); return { learner: key.slice(0, at), measure: key.slice(at + 1), value: state.goals[key] }; }),
      goalDates: Object.keys(state.goalDates).map(function (key) { var at = key.indexOf('\n'); return { learner: key.slice(0, at), measure: key.slice(at + 1), date: state.goalDates[key] }; }),
      paper: state.paper.map(function (p) {
        var row = { learner: p.learner, measure: p.measure, name: p.name, date: p.date, value: p.value, note: p.note };
        if (p.form) row.form = p.form;
        return row;
      }),
      openMarks: state.openMarks,
      adultRatings: state.adultRatings,
      languageGoals: state.languageGoals,
      languageChecks: state.languageChecks });
    var settMap = cleanSettContextMap(state.settContextByLearner);
    if (Object.keys(settMap).length) bundle.settContextByLearner = settMap;
    return bundle;
  }
  // Keep the list out of localStorage, automatic saves and ordinary results files.
  // A teacher can explicitly include it in one private download.
  function downloadBundle() {
    var bundle = bundleNow();
    if (expectedCodes.length && !state.sample && $('include-return-list') && $('include-return-list').checked) {
      bundle.returnChecklist = {
        codes: expectedCodes.slice(), activity: returnScope, fromDate: returnFrom,
        repeats: state.duplicates.map(function (d) { return d.sessionId; }).filter(function (id) {
          return !!state.byId[id];
        }).slice(0, reader.MAX_SESSIONS)
      };
    }
    return bundle;
  }
  function restoreReturnChecklist(data, drop) {
    var kit = window.AlloPacketHandoff;
    if (!data || !kit || !kit.classList || !$('class-returns') || expectedCodes.length || !state.sessions.length) return;
    var parsed = kit.classList(data.codes.join('\n'), 500);
    if (parsed.error || parsed.names.length !== data.codes.length) return;
    resetReturns();
    expectedCodes = parsed.names;
    returnScope = data.activity;
    returnFrom = data.fromDate;
    data.repeats.forEach(function (id) {
      var first = state.byId[id];
      if (!first) return;
      state.duplicates.push({ file: 'Duplicate recorded in backup', first: first.sourceFile, sessionId: id,
        note: ' The saved checklist counted this result once.' });
      drop.look++;
    });
    $('class-returns').open = true;
  }
  // Keep the list out of localStorage, automatic saves and ordinary results files.
  // A teacher can explicitly include it in one private download.
  function downloadBundle() {
    var bundle = bundleNow();
    if (expectedCodes.length && !state.sample && $('include-return-list') && $('include-return-list').checked) {
      bundle.returnChecklist = {
        codes: expectedCodes.slice(), activity: returnScope, fromDate: returnFrom,
        repeats: state.duplicates.map(function (d) { return d.sessionId; }).filter(function (id) {
          return !!state.byId[id];
        }).slice(0, reader.MAX_SESSIONS)
      };
    }
    return bundle;
  }
  function restoreReturnChecklist(data, drop) {
    var kit = window.AlloPacketHandoff;
    if (!data || !kit || !kit.classList || !$('class-returns') || expectedCodes.length || !state.sessions.length) return;
    var parsed = kit.classList(data.codes.join('\n'), 500);
    if (parsed.error || parsed.names.length !== data.codes.length) return;
    resetReturns();
    expectedCodes = parsed.names;
    returnScope = data.activity;
    returnFrom = data.fromDate;
    data.repeats.forEach(function (id) {
      var first = state.byId[id];
      if (!first) return;
      state.duplicates.push({ file: 'Duplicate recorded in backup', first: first.sourceFile, sessionId: id,
        note: ' The saved checklist counted this result once.' });
      drop.look++;
    });
    $('class-returns').open = true;
  }
  function browserNotice(message, retry, previous) {
    setText('results-storage-message', message);
    show('results-storage-warning', !!message);
    show('keep-retry', !!retry);
    show('keep-original', !!previous);
    show('keep-remove', !!previous);
  }
  function forgetStored(explicit) {
    try {
      var store = storage();
      if (!store) throw new Error();
      if (!explicit && (unreadableCopy || browserCopy(store) !== lastBrowserCopy)) return false;
      store.removeItem(STORE_KEY);
      lastBrowserCopy = null;
      unreadableCopy = browserSaveFailed = false;
      browserNotice('');
      return true;
    } catch (_) {
      browserNotice('Could not remove the browser copy. Keep this device private until you can remove it.', false, true);
      return false;
    }
  }
  function suspendBrowserSave() {
    state.keep = false;
    browserSaveFailed = false;
    drawKeep();
    var prior = !!lastBrowserCopy || unreadableCopy;
    browserNotice('Protected results stay in this tab. The browser save switch is off.' +
      (prior ? ' A separate, unprotected copy remains on this device. Remove it before sharing.' : ''), false, prior);
  }
  function persist() {
    if (!state.keep || state.sample || !state.sessions.length) return;
    try {
      var store = storage();
      if (!store) throw new Error();
      var prior = browserCopy(store);
      if (unreadableCopy || prior !== lastBrowserCopy) {
        state.keep = false;
        browserSaveFailed = unsavedEdits = true;
        browserNotice('Browser save paused. A previous copy is unreadable or changed in another tab. Save this page as a separate file before continuing.', false, !!prior);
        drawKeep();
        return;
      }
      var next = JSON.stringify(bundleNow());
      store.setItem(STORE_KEY, next);
      lastBrowserCopy = next;
      browserSaveFailed = false;
      browserNotice('');
      unsavedEdits = false;
    } catch (_) {
      state.keep = false;
      browserSaveFailed = unsavedEdits = true;
      browserNotice('Changes are unsaved. Keep this page open and retry or save all results as a file.' +
        (lastBrowserCopy ? ' Your previous browser copy was not replaced.' : ''), true, !!lastBrowserCopy);
      drawKeep();
    }
  }
  function drawKeep(said) {
    var box = $('keep');
    box.checked = state.keep && !state.sample;
    box.disabled = state.sample;
    show('forget', (state.keep || !!lastBrowserCopy) && !state.sample);
    setText('keep-said', said != null ? said : state.sample ? 'Sample results are not kept.' : browserSaveFailed ? 'Unsaved changes. Retry or save a file.' : state.keep ? 'On. The results on this page are kept in this browser on this device.' : '');
  }
  function browserCopy(store) { return store.getItem(STORE_KEY); }
  function openStored() {
    var raw = null;
    try { raw = browserCopy(storage()); } catch (_) { raw = null; }
    if (!raw) return false;
    var bundle = null;
    var parsedRaw = null;
    try {
      parsedRaw = _safeJsonParse(raw);
      bundle = reader.readBundle(parsedRaw);
      if (bundle && bundle.ok && parsedRaw && parsedRaw.settContextByLearner && typeof parsedRaw.settContextByLearner === 'object') {
        bundle.settContextByLearner = parsedRaw.settContextByLearner;
      }
    } catch (_) { bundle = null; }
    if (!bundle || !bundle.ok || !bundle.sessions.length) {
      unreadableCopy = true;
      browserNotice('This browser has a results copy this version cannot open. It has been left untouched. Download it before trying another version.', false, true);
      return false;
    }
    lastBrowserCopy = raw;
    takeBundle(bundle, { read: 0, look: 0 });
    state.keep = true;
    return true;
  }

  // ---------------------------------------------------------------------------
  // The three states of the page
  // ---------------------------------------------------------------------------
  function syncWorkspaceHandoffBtn() {
    var loaded = !state.sample && !!(state.sessions && state.sessions.length);
    if ($('open-in-console')) $('open-in-console').hidden = loaded;
    if ($('results-handoff-console')) $('results-handoff-console').hidden = !loaded;
    setText('class-progress-said', '');
  }
  function changed(restoring) {
    syncWorkspaceHandoffBtn();
    model = reader.addUp(state.sessions, { merges: state.merges, apart: state.apart });
    if (!restoring) { invalidateVerification(); persist(); }
    if (expectedCodes.length) drawReturns();
  }

  // The teacher's comparison list never goes into state, bundles, reports or browser storage.
  var expectedCodes = [], listRead = 0, returnScope = '', returnFrom = '';
  function placeReturns() {
    var box = $('class-returns');
    if (!box || box.hidden) return;
    var active = expectedCodes.length || !$('returns-error').hidden;
    var waiting = active && state.screen === 'empty';
    var before = waiting ? $('state-empty').querySelector('.drop-foot')
      : active && state.screen === 'check' ? $('check-body') : $('save-nudge');
    if (box.nextElementSibling !== before) before.parentNode.insertBefore(box, before);
    $('state-empty').querySelector('.drop-foot').hidden = !!waiting && !!expectedCodes.length;
    setText('drop-sub', waiting && expectedCodes.length
      ? 'List ready for ' + count(expectedCodes.length, 'student') + '. Choose the files your students turned in.'
      : defaultDropHint);
  }
  var defaultDropHint = $('drop-sub') && $('drop-sub').textContent;
  function resetReturns() {
    listRead++;
    expectedCodes = [];
    returnScope = returnFrom = '';
    if ($('include-return-list')) $('include-return-list').checked = false;
    show('include-return-list-wrap', false);
    if (!$('class-returns')) return;
    $('returns-codes').value = $('returns-file').value = '';
    $('returns-type').setAttribute('aria-expanded', 'false');
    show('returns-manual', false);
    show('returns-entry', true);
    show('returns-report', false);
    show('returns-error', false);
    ['returns-only', 'returns-packet', 'returns-from', 'returns-breakdown', 'returns-total', 'returns-error', 'returns-said'].forEach(function (id) { setText(id, ''); });
  }
  function returnActivity(s) {
    return JSON.stringify([s.mode, s.packetId, s.packetVersion || '', s.title, s.form]);
  }
  function drawReturns() {
    var body = $('returns-breakdown'), pick = $('returns-packet'), from = $('returns-from');
    show('include-return-list-wrap', !!expectedCodes.length && !!state.sessions.length && !state.sample);
    // A teacher who combined several versions has not chosen to include a later assignment.
    var combined = returnScope === '*' && pick.options.length > 0 && new Set(Array.from(pick.options, function (item) { return item.value; }));
    body.textContent = pick.textContent = from.textContent = '';
    var activities = new Map(), labels = new Map();
    state.sessions.forEach(function (s) {
      var key = returnActivity(s);
      if (activities.has(key)) return;
      var title = (s.title || s.packetId || 'Untitled') + (formText(s.form) ? ' · ' + s.form : '') +
        (s.packetVersion ? ' · Version ' + s.packetVersion : ' · Version unknown');
      activities.set(key, { title: title, id: s.packetId });
      labels.set(title, (labels.get(title) || 0) + 1);
    });
    function option(control, key, label) {
      var item = el('option', '', label);
      item.value = key;
      control.appendChild(item);
    }
    if (activities.size > 1) option(pick, '', 'Choose an activity');
    activities.forEach(function (a, key) {
      if (combined && !combined.has(key)) returnScope = '';
      option(pick, key, a.title + (labels.get(a.title) > 1 ? ' · ' + a.id : ''));
    });
    if (activities.size > 1) option(pick, '*', 'Count all these activities together');
    show('returns-activity', activities.size > 1);
    show('returns-only', activities.size === 1);
    setText('returns-only', activities.size === 1 ? pick.options[0].textContent : '');
    if (returnScope !== '*' && !activities.has(returnScope)) returnScope = '';
    if (activities.size === 1) returnScope = pick.value;
    pick.value = returnScope;
    var sessions = state.sessions.filter(function (s) { return returnScope === '*' || returnActivity(s) === returnScope; });
    var days = Array.from(new Set(sessions.map(function (s) { return s.date; }).filter(Boolean))).sort();
    show('returns-dates', days.length > 1 || (days.length === 1 && sessions.some(function (s) { return !s.date; })));
    option(from, '', 'All dates');
    days.forEach(function (day) { option(from, day, showDate(day) + ' onward'); });
    if (days.indexOf(returnFrom) < 0) returnFrom = '';
    from.value = returnFrom;
    show('returns-entry', false);
    show('returns-report', true);
    function report(text) {
      setText('returns-total', text);
      setText('returns-said', text);
    }
    if (!activities.size) {
      report(count(expectedCodes.length, 'student') + ' on the list');
      add(body, el('p', 'hint', 'Add student results to see who has turned in their work. The class list stays in this tab unless you save it with the results.'));
      return;
    }
    if (!returnScope) {
      report('Choose an activity');
      add(body, el('p', 'hint', 'Select one activity. Count all together only if these files belong to the same assignment, such as different versions of a check.'));
      return;
    }
    var counts = new Map(), included = new Set(), outside = new Set(), changedFiles = new Set();
    var latest = new Map();
    function keyOf(name) { return canonKey(reader.labelKey(name)); }
    expectedCodes.forEach(function (name) { counts.set(keyOf(name), 0); });
    if (counts.size !== expectedCodes.length) {
      report('Check combined code names');
      add(body, el('p', 'hint', 'Two listed students are combined in these results. Review the combined names under Check what was read or correct the list.'));
      return;
    }
    sessions.forEach(function (s) {
      if (returnFrom && (!s.date || s.date < returnFrom)) return;
      included.add(s.sessionId);
      var key = keyOf(s.learner);
      if (s.integrity === 'changed') changedFiles.add(s.learner || 'No code name');
      else if (!counts.has(key)) outside.add(s.learner || 'No code name');
      else {
        counts.set(key, counts.get(key) + 1);
        if (!latest.has(key)) latest.set(key, new Map());
        var activity = returnActivity(s), byActivity = latest.get(key), prior = byActivity.get(activity);
        if (!prior || s.start > prior.start || (s.start === prior.start && s.sessionId > prior.sessionId)) byActivity.set(activity, s);
      }
    });
    var waiting = [], received = [], multiple = [];
    expectedCodes.forEach(function (code) {
      var n = counts.get(keyOf(code));
      (n ? received : waiting).push(code);
      if (n > 1) multiple.push(code + ' (' + n + ')');
    });
    var repeats = state.duplicates.filter(function (d) { return included.has(d.sessionId); }).length;
    report(received.length + ' of ' + expectedCodes.length + ' received');
    var progress = el('progress', 'class-progress');
    progress.max = expectedCodes.length;
    progress.value = received.length;
    progress.setAttribute('aria-label', 'Students with a matching result');
    add(body, progress, el('p', 'hint', 'Counts each student once using the files on this page. A match means a result was received, even if the student stopped early.'));
    function group(title, codes, expand) {
      if (!codes.length) return;
      var details = el('details', 'return-group'), list = el('ul');
      details.open = !!expand;
      codes.forEach(function (name) { add(list, el('li', '', name)); });
      add(body, add(details, el('summary', '', title + ' (' + codes.length + ')'), list));
      return details;
    }
    var missing = group('Still waiting', waiting, waiting.length <= 8);
    if (missing) {
      var save = button('btn btn-small', 'Save waiting list');
      save.addEventListener('click', function () {
        var ok = window.AlloPacketHandoff.startDownload(doc, waiting.join('\r\n') + '\r\n', 'Packets-waiting.txt', 'text/plain;charset=utf-8');
        setText('returns-said', ok ? 'Waiting list saved.' : 'This browser could not save the list.');
      });
      add(missing, save);
    }
    group('Received', received);
    group('More than one result', multiple);
    group('Code names outside this list', Array.from(outside), true);
    group('Changed files left out of the count', Array.from(changedFiles), true);
    if (repeats) add(body, el('p', 'hint', count(repeats, 'duplicate copy', 'duplicate copies') + ' ignored. See Check what was read for details.'));
    // A return, a complete set of responses and success after another try are
    // different observations. Ordinary access tools do not affect any count.
    var ready = [], unfinished = [], unscored = [], retried = [], needsReview = [];
    var firstTry = 0, afterRetry = 0, stillMissed = 0;
    var hasTicketReturn = false;
    received.forEach(function (code) {
      var key = keyOf(code), sessions = [];
      var partial = false, noScore = false, triedAgain = false, missed = false;
      latest.get(key).forEach(function (s) {
        var sum = s.summary || {}, probe = s.mode === 'probe';
        // Quick Check returns have item-level answers, without a timed test score.
        var ticket = isExitTicket(s);
        if (ticket) hasTicketReturn = true;
        if (ticket && s.items.some(function (it) { return !it.responses.length; })) partial = true;
        if (probe && !(ticket && s.score && s.score.noScore === 'no_score_line') && (!s.score || s.score.noScore || s.score.score == null)) {
          if (s.score && ['ended_early', 'time_up_away'].indexOf(s.score.completion) >= 0) partial = true;
          else noScore = true;
          return;
        }
        if (!sum.given) { noScore = true; return; }
        if (!probe && (sum.attempted < sum.given || !s.finishedLocal)) { partial = true; return; }
        if (!sum.attempted) { noScore = true; return; }
        firstTry += sum.firstTry;
        afterRetry += Math.max(0, sum.correct - sum.firstTry);
        stillMissed += Math.max(0, sum.attempted - sum.correct);
        if (sum.correct > sum.firstTry) triedAgain = true;
        if (sum.attempted > sum.correct) missed = true;
        sessions.push(s);
      });
      if (partial) unfinished.push(code);
      if (noScore) unscored.push(code);
      if (triedAgain) retried.push(code);
      if (missed) needsReview.push(code);
      if (sessions.length) ready.push({ label: code, key: key, sessions: sessions });
    });
    if (received.length) {
      var note = el('div', 'return-next-step');
      add(note, el('strong', '', 'Latest work for each student and activity'));
      if (ready.length) {
        add(note, el('p', '', count(ready.length, 'student') + ' with scored work. ' +
          firstTry + ' correct on the first try, ' + afterRetry + ' correct after a retry, ' + stillMissed + ' still to review.'));
      }
      if (unfinished.length) add(note, el('p', '', 'Check unfinished work with the student before planning practice.'));
      if (unscored.length) add(note, el('p', '', 'Review work without a score directly. A missing score does not count as a miss.'));
      if (hasTicketReturn) add(note, el('p', 'hint', 'Use Review exit tickets in the group or student view to read answers. Only auto-graded items count toward the totals.'));
      if (!unfinished.length && !unscored.length && ready.length && !afterRetry && !stillMissed) {
        add(note, el('p', '', 'Try a new example to see whether the idea carries over.'));
      }
      add(body, note);
      group('Check unfinished work', unfinished);
      group('Work without a score', unscored);
      group('Correct after a retry', retried);
      group('Still to review', needsReview);
    }
    if (ready.length && !state.sample) addReturnPractice(body, ready);
    if (lessonTab && !state.sample) {
      var mapped = sessions.length > 0 && sessions.every(lessonTab.matches);
      if (!mapped) {
        add(body, el('p', 'hint', 'This selection includes a different packet or version. Choose the one you prepared in Lesson Map to share its totals.'));
      } else {
        var sendTotals = button('btn btn-small', 'Show totals in Lesson Map');
        var status = el('p', 'hint', 'Only counts go to the open lesson on this device. Code names and answers stay here.');
        status.setAttribute('role', 'status');
        sendTotals.addEventListener('click', function () {
          sendTotals.disabled = true;
          status.textContent = 'Checking for the open lesson…';
          lessonTab.sendTotals({ received: received.length, expected: expectedCodes.length, repeats: repeats,
            scored: ready.length, retried: retried.length, review: needsReview.length,
            unfinished: unfinished.length, unscored: unscored.length }, function (confirmed) {
            sendTotals.disabled = false;
            status.textContent = confirmed
              ? 'Totals are on Lesson Map. Update them here after another return.'
              : 'Could not confirm the update. Open Add up results again from the same lesson. Your results are still here.';
          });
        });
        add(body, sendTotals, status);
      }
    }
  }

  // Use each student's Try again items, never their review items or total score.
  // Prefer shared items that distinguish a smaller group. Count each student
  // once, even when multiple items match. Ties follow class list and item order.
  function suggestPracticeGroups(candidates) {
    var byItem = new Map(), assigned = new Set(), suggestions = [];
    candidates.forEach(function (candidate) {
      candidate.missed.forEach(function (word) {
        var key = word.toLowerCase();
        if (!byItem.has(key)) byItem.set(key, { focus: word, rows: [] });
        byItem.get(key).rows.push(candidate);
      });
    });
    function priority(item) { return item.rows.length === candidates.length ? 1 : item.rows.length; }
    function assign(rows, focus) {
      // When one focus exceeds the maker limit, keep both sets a similar size.
      var size = Math.ceil(rows.length / Math.ceil(rows.length / 40));
      for (var start = 0; start < rows.length; start += size) {
        var members = rows.slice(start, start + size);
        members.forEach(function (row) { assigned.add(row); });
        suggestions.push({ members: new Set(members), focus: focus, opened: false });
      }
    }
    Array.from(byItem.values()).filter(function (item) { return item.rows.length > 1; })
      .sort(function (a, b) { return priority(b) - priority(a); })
      .forEach(function (item) {
        var remaining = item.rows.filter(function (row) { return !assigned.has(row); });
        if (remaining.length > 1) assign(remaining, item.focus);
      });
    candidates.forEach(function (row) { if (!assigned.has(row)) assign([row], row.missed[0]); });
    return suggestions;
  }

  // Keep this review independent of the group table and its search. A teacher
  // can combine versions, but only the returns counted above enter the draft.
  function addReturnPractice(host, learners) {
    var kit = window.AlloPacketHandoff;
    if (!kit || !kit.openReturnPractice || !followupKit || !followupKit.analyzeFollowup) return;
    var titles = { word_sounds: 'Phonics practice', vocab: 'Vocabulary practice', math_practice: 'Math fact practice' };
    function plan(rows) {
      return followupKit.analyzeFollowup({ scope: 'group', learners: rows }, { reader: reader }).targets;
    }
    var all = plan(learners);
    var kinds = Object.keys(titles).filter(function (kind) { return !!all[kind]; });
    if (!kinds.length) return;
    var reason = el('p', 'return-reason');
    function explain(kind) {
      var missed = all[kind].missedItems || [];
      reason.textContent = titles[kind] + ' can help with items missed on the first try' +
        (missed.length ? ', including ' + missed.slice(0, 3).join(', ') : '') +
        '. Review the students and adjust the group before opening practice.';
    }
    explain(kinds[0]);
    add(host, reason);
    var fold = el('details', 'return-practice');
    add(host, add(fold, el('summary', '', 'Plan follow-up practice')));
    fold.addEventListener('toggle', function build() {
      if (!fold.open) return;
      fold.removeEventListener('toggle', build);
      var groups = {}, selections = {};
      kinds.forEach(function (kind) { groups[kind] = []; });
      learners.forEach(function (learner) {
        var targets = plan([learner]);
        kinds.forEach(function (kind) {
          if (targets[kind]) groups[kind].push({ learner: learner, missed: targets[kind].missedItems });
        });
      });
      var review = el('div', 'return-review');
      if (kinds.length > 1) {
        var select = el('select');
        kinds.forEach(function (id) {
          var option = el('option', '', titles[id]);
          option.value = id;
          select.appendChild(option);
        });
        select.addEventListener('change', function () { showGroup(select.value); });
        add(fold, add(el('label', '', 'What would you like to practice?'), select));
      }
      fold.appendChild(review);
      function showGroup(kind) {
        explain(kind);
        review.textContent = '';
        var candidates = groups[kind];
        var saved = selections[kind];
        if (!saved) {
          var suggestions = suggestPracticeGroups(candidates);
          saved = selections[kind] = {
            current: 0, edited: false, lastOpened: [],
            sets: [{ members: new Set(candidates.length <= 40 ? candidates : []) }].concat(suggestions.length > 1 ? suggestions : [])
          };
        }
        var sets = saved.sets;
        var picker, editor, members, unassigned, restore, next, warning;
        var group = el('fieldset', 'class-list-picker');
        var legend = el('legend', '', 'Who will practice?');
        var grid = el('div', 'class-list-grid');
        var checks = candidates.map(function (row) {
          var box = el('input');
          box.type = 'checkbox';
          add(grid, add(el('label'), box, el('span', '', row.learner.label)));
          return box;
        });
        add(group, legend, grid);
        var bulk;
        if (candidates.length > 4) {
          bulk = button('btn btn-small btn-text', 'Clear selection');
          bulk.addEventListener('click', function () {
            var selectAll = sets[0].members.size === 0;
            checks.forEach(function (box) { box.checked = selectAll; });
            update();
          });
          group.appendChild(bulk);
        }
        if (sets.length > 1) {
          picker = el('select', 'return-sets');
          sets.forEach(function (_, i) {
            var option = el('option', '', i ? '' : 'One practice set');
            option.value = String(i);
            picker.appendChild(option);
          });
          picker.addEventListener('change', function () { pickSet(picker.selectedIndex); });
          var prompt = el('label', 'return-set-label', 'One set or ' + (sets.length - 1) + ' suggested groups?');
          var basis = kind === 'math_practice' ? 'facts' : 'words';
          add(review, add(prompt, picker), el('p', 'hint', 'Groups are based on ' + basis + ' students missed or retried in their latest work.'));
          members = el('p', 'return-members');
          unassigned = el('p', 'hint return-unassigned');
          warning = el('p', 'hint return-changed');
          warning.setAttribute('role', 'status');
          editor = el('details', 'return-editor');
          restore = button('btn btn-text btn-small', 'Restore suggested groups');
          restore.addEventListener('click', function () {
            sets = saved.sets = [sets[0]].concat(suggestPracticeGroups(candidates));
            saved.edited = false;
            pickSet(1);
            picker.focus();
          });
          add(editor, el('summary', '', 'Change students'),
            el('p', 'hint', 'Select a student to move them here. Clear their box to leave them out.'), group, restore);
          next = button('btn btn-small return-next', 'Next group');
          next.addEventListener('click', function () {
            var index = nextSet();
            if (index) { pickSet(index); picker.focus(); }
          });
        } else {
          add(review, el('p', 'hint', 'These students missed an item or tried again in their latest work.'));
        }
        var preview = el('div', 'return-preview');
        var msg = el('p', 'hint');
        msg.setAttribute('role', 'status');
        var launch = button('btn btn-primary btn-small', 'Open ' + titles[kind].toLowerCase());
        var lbLaunch = el('a', 'btn btn-small', 'Launch Small-Group Lesson Block');
        lbLaunch.setAttribute('data-return-lesson-block', '1');
        lbLaunch.target = '_blank';
        lbLaunch.rel = 'noopener noreferrer';
        lbLaunch.hidden = true;
        var draft;
        function items(label, values) {
          if (!values.length) return;
          var list = el('ul');
          values.forEach(function (word) { add(list, el('li', '', word)); });
          add(preview, el('strong', '', label), list);
        }
        function pickSet(index) {
          saved.current = index;
          if (picker) {
            picker.selectedIndex = index;
            editor.open = false;
            [members, unassigned, editor, warning].forEach(function (node) {
              if (index) review.insertBefore(node, preview);
              else node.remove();
            });
          }
          if (index) editor.insertBefore(group, restore);
          else review.insertBefore(group, preview);
          checks.forEach(function (box, i) { box.checked = sets[index].members.has(candidates[i]); });
          update();
        }
        function nextSet() {
          for (var step = 1; step < sets.length - 1; step++) {
            var index = 1 + (saved.current - 1 + step) % (sets.length - 1);
            if (sets[index].members.size && !sets[index].opened) return index;
          }
          return 0;
        }
        function describeSets(chosen) {
          if (!picker) return;
          var owners = new Map(), changed = [];
          sets.forEach(function (set, i) {
            if (!i) return;
            var rows = Array.from(set.members);
            // A previous tab keeps its original students, including after Restore.
            var prior = saved.lastOpened[i];
            set.opened = !!prior && prior.size === rows.length && rows.every(function (row) { return prior.has(row); });
            if (prior && !set.opened) changed.push(i);
            rows.forEach(function (row) { owners.set(row, i); });
            var shared = rows.length && rows.every(function (row) {
              return row.missed.some(function (word) { return word.toLowerCase() === set.focus.toLowerCase(); });
            }) && set.focus;
            picker.options[i].textContent = 'Group ' + i + (shared ? ' · ' + shared : '') +
              ' (' + rows.length + ')' + (set.opened ? ' · opened' : '');
          });
          var left = candidates.filter(function (row) { return !owners.has(row); });
          unassigned.hidden = !saved.current || !left.length;
          unassigned.textContent = unassigned.hidden ? '' : 'Outside the groups · ' + left.map(function (row) { return row.learner.label; }).join(', ');
          members.textContent = saved.current ? chosen.map(function (row) { return row.learner.label; }).join(', ') || 'No students selected' : '';
          warning.hidden = !changed.length;
          warning.textContent = !changed.length ? '' : (changed.length === 1 ? 'Group ' : 'Groups ') + changed.join(', ') +
            ' changed. Earlier tabs still have the old lists. Reopen changed groups before saving.';
          restore.hidden = !saved.edited;
          next.hidden = !saved.current || !sets[saved.current].opened || !nextSet();
          checks.forEach(function (box, i) {
            var row = candidates[i], owner = owners.get(row);
            box.disabled = !!saved.current && chosen.length >= 40 && !box.checked;
            var label = box.nextElementSibling;
            label.textContent = row.learner.label;
            if (saved.current) {
              var source = !owner ? 'Outside groups' : owner !== saved.current ? 'Group ' + owner : '';
              add(label, el('small', '', (source ? source + ' · ' : '') + row.missed.slice(0, 2).join(', ')));
            }
          });
          legend.textContent = saved.current && chosen.length === 40 ? 'Group full. Clear a box to add someone.' : 'Who will practice?';
        }
        function update() {
          draft = null;
          launch.disabled = true;
          lbLaunch.hidden = true;
          preview.textContent = '';
          var chosen = candidates.filter(function (_, i) { return checks[i].checked; });
          sets[saved.current].members = new Set(chosen);
          describeSets(chosen);
          if (bulk) {
            bulk.textContent = chosen.length ? 'Clear selection' : 'Select all';
            bulk.hidden = !!saved.current || (!chosen.length && candidates.length > 40);
          }
          if (!chosen.length || chosen.length > 40) {
            msg.textContent = candidates.length > 40 ? 'Choose 1 to 40 students for this group.' : 'Choose at least one student.';
            if (saved.current) editor.open = true;
            return;
          }
          var students = chosen.map(function (row) { return row.learner; });
          var spec = plan(students)[kind];
          if (!spec) { msg.textContent = 'There are no practice items for this selection.'; return; }
          draft = Object.assign({}, spec.draft, {
            title: titles[kind] + (saved.current ? ' - Set ' + saved.current : ''),
            studentCodes: students.map(function (learner) { return learner.label; })
          });
          // The teaching summary can include scores. Only the practice settings are needed.
          delete draft.focusSummary;
          // Rehearsal teaches at most three new facts and assumes everyone knows
          // the review facts. Cover, copy, compare includes the whole preview.
          if (kind === 'math_practice') draft.method = 'ccc';
          items('Try again', spec.missedItems);
          items('Review', spec.reviewItems);
          if (kind === 'vocab' && spec.items.length < 4) {
            add(preview, el('p', 'hint', 'Add words in the maker to reach four choices for each question.'));
          }
          msg.textContent = count(chosen.length, 'student') + (chosen.length === 1 ? ' selected.' : ' will practice the same set.');
          launch.disabled = false;
          var lbPreset = kind === 'math_practice' ? 'math_intervention_15' : (kind === 'vocab' ? 'literacy_upper_20' : 'literacy_k3_20');
          var lbCodes = students.map(function (l) { return l.label; }).slice(0, 6).join(', ');
          var lbWords = (spec.missedItems || []).slice(0, 12).join(', ');
          lbLaunch.href = 'packets-lesson-block.html#preset=' + encodeURIComponent(lbPreset)
            + '&title=' + encodeURIComponent(draft.title + ' — Small-Group Block')
            + (lbCodes ? '&learners=' + encodeURIComponent(lbCodes) : '')
            + (lbWords && kind !== 'math_practice' ? '&words=' + encodeURIComponent(lbWords) : '');
          lbLaunch.hidden = false;
        }
        grid.addEventListener('change', function (event) {
          if (saved.current) {
            var row = candidates[checks.indexOf(event.target)];
            saved.edited = true;
            sets.forEach(function (set, i) {
              if (i && i !== saved.current) set.members.delete(row);
            });
          }
          update();
        });
        launch.addEventListener('click', function () {
          if (!draft || !launch.isConnected) return;
          try {
            kit.openReturnPractice(draft);
            if (saved.current) {
              saved.lastOpened[saved.current] = new Set(sets[saved.current].members);
              describeSets(Array.from(sets[saved.current].members));
            }
            msg.textContent = 'Draft opened. Review the activity in the new tab before saving.';
          } catch (error) { msg.textContent = error.message || 'Could not open practice. Please try again.'; }
        });
        add(review, preview, msg, add(el('div', 'return-actions'), launch, lbLaunch, next),
          el('p', 'hint', 'Opens a new tab with these items and the selected code names. Nothing is sent to students.'));
        pickSet(saved.current);
      }
      showGroup(kinds[0]);
    });
  }
  function listProblem(text) { setText('returns-error', text); show('returns-error', !!text); }
  function extractRosterCodesFromText(raw, fileName) {
    var src = String(raw == null ? '' : raw);
    if (src.charCodeAt(0) === 0xFEFF) src = src.slice(1);
    var isCsv = /\.csv$/i.test(String(fileName || '')) || /(?:^|\r?\n)[^,\r\n]+,/.test(src);
    if (!isCsv) return src;
    var rows = (reader && typeof reader.parseCsv === 'function')
      ? reader.parseCsv(src)
      : src.split(/\r?\n/).map(function (line) { return line.split(','); });
    var namedCodeRe = /^(?:code_?name|anonymous_?code|anon_?code|student_?code|learner_?code|code|alias)$/i;
    var fallbackHeaderRe = /^(?:learner|student|name|student_?name|full_?name|real_?name|id|sis_?id|student_?id)$/i;
    var firstRow = null;
    var firstRowIdx = -1;
    for (var ri = 0; ri < rows.length; ri++) {
      if (Array.isArray(rows[ri]) && rows[ri].some(function (c) { return String(c == null ? '' : c).trim() !== ''; })) {
        firstRow = rows[ri];
        firstRowIdx = ri;
        break;
      }
    }
    var codeCol = 0;
    var skipHeaderRow = false;
    if (firstRow) {
      var foundNamed = -1;
      for (var ci = 0; ci < firstRow.length; ci++) {
        var hdr = String(firstRow[ci] == null ? '' : firstRow[ci]).trim().replace(/^["']|["']$/g, '').replace(/[\s-]+/g, '_');
        if (namedCodeRe.test(hdr)) {
          foundNamed = ci;
          break;
        }
      }
      if (foundNamed >= 0) {
        codeCol = foundNamed;
        skipHeaderRow = true;
      } else {
        var col0Hdr = String(firstRow[0] == null ? '' : firstRow[0]).trim().replace(/^["']|["']$/g, '').replace(/[\s-]+/g, '_');
        if (fallbackHeaderRe.test(col0Hdr)) skipHeaderRow = true;
      }
    }
    var out = [];
    rows.forEach(function (cols, idx) {
      if (!Array.isArray(cols) || !cols.length) return;
      if (skipHeaderRow && idx === firstRowIdx) return;
      var cell = String(cols[codeCol] == null ? '' : cols[codeCol]).trim().replace(/^"|"$/g, '');
      if (!cell) return;
      out.push(cell);
    });
    return out.join('\n');
  }
  function applyExpectedRosterCodes(codesArray) {
    var kit = window.AlloPacketHandoff;
    if (!Array.isArray(codesArray) || !codesArray.length || !kit || !kit.classList || !$('class-returns')) return false;
    var cleanLines = codesArray.map(function (c) { return String(c == null ? '' : c).trim(); }).filter(Boolean);
    if (!cleanLines.length) return false;
    var parsed = kit.classList(cleanLines.join('\n'), 500);
    if (parsed.error || !parsed.names.length) return false;
    resetReturns();
    expectedCodes = parsed.names;
    $('class-returns').open = true;
    drawReturns();
    placeReturns();
    return true;
  }
  function useReturnList(raw, fileName) {
    var normalized = extractRosterCodesFromText(raw, fileName);
    var parsed = window.AlloPacketHandoff.classList(normalized, 500);
    if (parsed.error) { listProblem(parsed.error); return; }
    resetReturns();
    expectedCodes = parsed.names;
    drawReturns();
    placeReturns();
    if ($('returns-activity').hidden) $('class-returns').querySelector('summary').focus();
    else $('returns-packet').focus();
  }
  async function openReturnList(file) {
    if (!file) return;
    var read = ++listRead;
    if (file.size > 65536 || !/\.(?:txt|csv)$/i.test(file.name)) {
      listProblem('Choose a small .txt or .csv file of code names, such as Packets-class-list.txt or a class roster CSV.');
      return;
    }
    var raw;
    try { raw = await readText(file); }
    catch (_) {
      if (read === listRead) listProblem('Could not read the list. Try pasting the code names instead.');
      return;
    }
    if (read === listRead) useReturnList(raw, file.name);
  }
  function setupReturns() {
    var kit = window.AlloPacketHandoff;
    if (!$('class-returns') || !kit || !kit.classList) return;
    show('class-returns', true);
    $('returns-type').addEventListener('click', function () {
      var on = $('returns-manual').hidden;
      show('returns-manual', on);
      this.setAttribute('aria-expanded', String(on));
      if (on) $('returns-codes').focus();
    });
    $('returns-use').addEventListener('click', function () { listRead++; useReturnList($('returns-codes').value); });
    $('returns-codes').addEventListener('input', function () { listRead++; listProblem(''); });
    $('returns-open').addEventListener('click', function () { $('returns-file').click(); });
    $('returns-file').addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      openReturnList(file);
    });
    $('returns-clear').addEventListener('click', function () {
      resetReturns();
      placeReturns();
      $(state.screen === 'empty' ? 'choose' : state.screen === 'check' ? 'check-more' : 'returns-open').focus();
    });
    $('returns-packet').addEventListener('change', function () { returnScope = this.value; returnFrom = ''; drawReturns(); });
    $('returns-from').addEventListener('change', function () { returnFrom = this.value; drawReturns(); });
  }
  // 2026-11-27 (Item 2.5): flag when two distinct results share the same two-word code name on the same day for the same packet.
  function duplicateCodeNames() {
    var groups = Object.create(null);
    var out = [];
    state.sessions.forEach(function (s) {
      var name = String(s && s.learner || '').trim();
      if (!/^[A-Z][a-z]+ [A-Z][a-z]+$/.test(name)) return;
      if (s.score && Number(s.score.attempt) > 1) return;
      var day = String(s.date || '').trim();
      var pkt = String(s.measureKey || s.title || s.measureName || '').trim().toLowerCase();
      if (!day || !pkt) return;
      var k = reader.labelKey(name) + '\n' + day + '\n' + pkt;
      if (!groups[k]) groups[k] = { name: name, date: day, title: s.title || s.measureName || 'packet', files: [] };
      groups[k].files.push(s.sourceFile || s.sessionId);
    });
    Object.keys(groups).forEach(function (k) {
      if (groups[k].files.length >= 2) out.push(groups[k]);
    });
    return out;
  }
  function lookCount() { return state.notResults.length + state.duplicates.length + model.changed.length + model.suggestions.length + duplicateCodeNames().length; }
  function go(screen, focus) {
    state.screen = screen;
    placeReturns();
    show('state-empty', screen === 'empty');
    show('state-check', screen === 'check');
    show('state-results', screen === 'results');
    if (screen === 'check') drawCheck();
    if (screen === 'results') drawResults();
    var heading = screen === 'check' ? $('check-title') : screen === 'results' ? $('results-title') : null;
    if (focus && heading) { heading.focus(); safeScrollIntoView(heading, { block: 'start' }); }
  }

  // State b: what needs a look.
  function checkGroup(title, intro, rows) {
    var group = el('div', 'check-group');
    add(group, el('h3', '', title), el('p', 'hint', intro));
    var list = el('ul', 'check-list');
    rows.forEach(function (row) { list.appendChild(row); });
    return add(group, list);
  }
  function fileRow(name, why) { return add(el('li'), el('span', 'check-file', name), el('span', 'check-why', why)); }
  function drawCheck() {
    var body = $('check-body');
    body.textContent = '';
    var results = state.sessions.length;
    setText('check-line', results ? count(results, 'result') + ' counted, from ' + count(model.learners.length, 'student') + '. Look through the points below, then show the results.'
      : 'None of these files is a results file, so there is nothing to show yet.');
    if (state.notResults.length) add(body, checkGroup('Not results files', 'These files were not counted.',
      state.notResults.map(function (row) { return fileRow(row.file, row.why); })));
    if (state.duplicates.length) add(body, checkGroup('The same result more than once', 'Each result is counted once.',
      state.duplicates.map(function (row) {
        var item = fileRow(row.file, 'The same result as ' + row.first + '.' + (row.note || ''));
        var current = state.byId[row.sessionId];
        if (!row.competing || !current) return item;
        var fold = el('details', 'no-print');
        add(fold, el('summary', '', 'Compare written responses privately'));
        [current, row.competing].forEach(function (candidate, index) {
          add(fold, el('strong', '', candidate.sourceFile));
          writingOf(candidate).forEach(function (w) {
            var text = el('p', 'ticket-response', w.answer || 'No response');
            text.dir = 'auto';
            add(fold, text);
          });
          var choose = button('btn btn-small', index ? 'Use incoming response' : 'Keep current response');
          choose.addEventListener('click', function () {
            if (state.byId[row.sessionId] !== current) return;
            if (index) {
              state.sessions[state.sessions.indexOf(current)] = candidate;
              state.byId[row.sessionId] = candidate;
            }
            row.note = ' You chose ' + candidate.sourceFile + '. Keep both original files.';
            delete row.competing;
            markEdited();
            changed();
            go('check', true);
          });
          add(fold, choose);
        });
        return add(item, fold);
      })));
    if (model.changed.length) add(body, checkGroup('Changed after saving', 'These files were changed after they were saved. They are still counted, and each one carries a note.',
      model.changed.map(function (s) { return fileRow(s.sourceFile, (s.learner || reader.NO_NAME) + ', ' + showDate(s.date) + '.'); })));
    var codeDups = duplicateCodeNames();
    if (codeDups.length) add(body, checkGroup('Same code name used twice on one day', 'Two different files used the same code name on the same day for the same packet. Two students may have picked the same code name.',
      codeDups.map(function (row) { return fileRow(row.name + ' (' + row.files.length + ' files)', row.title + ', ' + showDate(row.date) + ': ' + row.files.join(', ') + '.'); })));
    if (model.suggestions.length) add(body, checkGroup('One student, written two ways?', 'These names are close. Nothing is put together unless you say so.',
      model.suggestions.map(function (row) {
        var item = el('li', 'pair');
        var line = add(el('p', 'pair-names'), el('strong', '', row.a.label), doc.createTextNode(' (' + count(row.a.count, 'result') + ') and '),
          el('strong', '', row.b.label), doc.createTextNode(' (' + count(row.b.count, 'result') + ')'));
        var same = button('btn btn-small', 'These are the same student');
        var differ = button('btn btn-small', 'These are different students');
        same.setAttribute('aria-label', row.a.label + ' and ' + row.b.label + ': these are the same student');
        differ.setAttribute('aria-label', row.a.label + ' and ' + row.b.label + ': these are different students');
        same.addEventListener('click', function () {
          // The name with fewer results joins the one with more.
          var from = row.a.count < row.b.count ? row.a : row.b, into = from === row.a ? row.b : row.a;
          if (!from.key || !into.key || wouldCycle(from.key, into.key)) return;
          state.merges[from.key] = canonKey(into.key);
          markEdited();
          answered(from.label + ' and ' + into.label + ' are counted as one student.');
        });
        differ.addEventListener('click', function () {
          state.apart[row.pair] = true;
          markEdited();
          answered(row.a.label + ' and ' + row.b.label + ' stay two students.');
        });
        return add(item, line, add(el('p', 'pair-buttons'), same, differ));
      })));
    var merged = Object.keys(state.merges);
    if (merged.length) add(body, checkGroup('Counted as one student', 'You said these are the same student.', merged.map(function (from) {
      var item = el('li', 'pair');
      var undo = button('btn btn-small', 'Count them apart again');
      var line = labelFor(from) + ' is counted with ' + labelFor(state.merges[from]) + '.';
      undo.setAttribute('aria-label', line + ' Count them apart again');
      undo.addEventListener('click', function () { delete state.merges[from]; markEdited(); answered(labelFor(from) + ' is counted apart again.'); });
      return add(item, el('p', 'pair-names', line), add(el('p', 'pair-buttons'), undo));
    })));
    if (state.leftOut) add(body, el('p', 'note', 'Only the first ' + reader.MAX_FILES + ' files of a drop are read, and the page holds ' + reader.MAX_SESSIONS + ' results. Left out: ' + state.leftOut + '.'));
    if (!body.firstChild) add(body, el('p', 'hint', 'Nothing needs a look.'));
    var mergeFold = $('manual-merge'), mergeHost = $('manual-merge-body');
    if (mergeFold && mergeHost) {
      mergeHost.textContent = '';
      var mergeable = model.learners.filter(function (l) { return !!l.key; });
      if (mergeable.length >= 2) {
        mergeFold.hidden = false;
        var fromSel = el('select');
        fromSel.id = 'merge-from';
        var intoSel = el('select');
        intoSel.id = 'merge-into';
        mergeable.forEach(function (l) {
          var o1 = el('option', '', l.label + ' (' + count(l.count, 'result') + ')'); o1.value = l.key; fromSel.appendChild(o1);
          var o2 = el('option', '', l.label + ' (' + count(l.count, 'result') + ')'); o2.value = l.key; intoSel.appendChild(o2);
        });
        intoSel.selectedIndex = 1;
        var fromLab = el('label', '', 'Move results from'); fromLab.htmlFor = 'merge-from';
        var intoLab = el('label', '', 'Into'); intoLab.htmlFor = 'merge-into';
        var mergeGo = button('btn btn-small', 'Combine names');
        mergeGo.id = 'merge-go';
        var mergeNote = el('p', 'hint', '');
        mergeNote.setAttribute('role', 'status');
        mergeGo.addEventListener('click', function () {
          var fKey = fromSel.value, tKey = intoSel.value;
          if (!fKey || !tKey || fKey === tKey || wouldCycle(fKey, tKey)) { mergeNote.textContent = 'Choose two different names to combine.'; return; }
          state.merges[fKey] = canonKey(tKey);
          markEdited();
          offerSave();
          answered(labelFor(fKey) + ' and ' + labelFor(tKey) + ' are counted as one student.');
        });
        add(mergeHost, el('p', 'hint', 'If one student typed two different names in their files, combine them here.'),
          add(el('div', 'manual-merge-row'), add(el('div', 'field'), fromLab, fromSel), add(el('div', 'field'), intoLab, intoSel), mergeGo), mergeNote);
      } else {
        mergeFold.hidden = true;
        mergeFold.open = false;
      }
    }
    show('show-results', results > 0);
  }
  function answered(text) {
    changed();
    drawCheck();
    var next = $('check-body').querySelector('.pair button') || $('show-results');
    if (next && !next.hidden) next.focus(); else $('check-title').focus();
    say(text);
  }

  // A single return has a different first question from a class comparison.
  // Use the reader's normalized counts and published rate, including its
  // decision to withhold a rate. Never calculate a speed from a short run.
  function drawOneReturn() {
    var prior = $('single-return');
    if (prior) prior.remove();
    var heading = doc.querySelector('#state-results .results-head');
    if (!heading || model.count !== 1 || model.learners.length !== 1) return;
    var learner = model.learners[0];
    var s = learner.sessions && learner.sessions[0];
    if (!s || s.integrity === 'changed' || s.conflict || !s.summary) return;
    var sums = s.summary;
    var mathRate = s.measure === 'math_dcpm' && s.score;
    var activities = s.byActivity || [];
    var practice = s.mode === 'practice' && sums.given > 0 && sums.attempted > 0 && activities.some(function (a) {
      return /^(?:vocab_|comp_|morph_|gram_|maze|manip_|math_|symbol_runner|word_chain|spelling|isolation|blending|segmentation|mapping|orthography)/.test(a.activity);
    });
    if (!mathRate && !practice) return;
    var card = el('section', 'single-return no-print');
    card.id = 'single-return';
    card.setAttribute('aria-labelledby', 'single-return-title');
    var title = el('h3', '', learner.label + ' · ' + (s.title || s.measureName || 'Practice'));
    title.id = 'single-return-title';
    if (practice && activities.every(function (a) { return !a.graded || /^vocab_/.test(a.activity); })) {
      var words = Object.create(null);
      (s.items || []).forEach(function (item) {
        if (item.word && !item.practice && /^vocab_/.test(item.activity)) words[String(item.word).trim().toLowerCase()] = true;
      });
      var distinct = Object.keys(words).length;
      if (distinct) title.textContent += ' · ' + count(distinct, 'word') + ', ' + count(sums.given, 'question');
    }
    var stats = el('dl', 'return-stats');
    function metric(label, value, detail) {
      var cell = el('div');
      add(cell, el('dt', '', label), el('dd', 'return-number', value));
      if (detail) add(cell, el('dd', 'return-description', detail));
      stats.appendChild(cell);
    }
    var takeaway = '';
    if (mathRate) {
      var check = s.score;
      var correct = check.itemsCorrect, attempted = check.itemsAttempted;
      if (typeof correct === 'number' && attempted > 0) {
        metric('Answer accuracy', Math.round(100 * correct / attempted) + '%', correct + ' of ' + attempted + ' questions right');
      }
      var timed = typeof s.value === 'number' && !check.noScore;
      var reason = check.noScore === 'too_fast' ? 'Finished in under 20 seconds' :
        (s.untimed || check.noScore === 'untimed_no_rate') ? 'Untimed check' : noScoreShort(check.noScore);
      metric('Fluency rate', timed ? String(s.value) : 'No rate', timed ? unitFor(s.value, s.unitName) : reason);
      if (typeof check.elapsedS === 'number' && check.elapsedS > 0) {
        metric('Time used', Math.round(check.elapsedS * 10) / 10 + ' s', check.prorated ? 'Rate adjusted to one minute' : '');
      }
      if (check.noScore === 'too_fast') takeaway = 'Use the answers to review mistakes. For a fluency rate, take a new timed check with enough questions to last at least 20 seconds.';
    } else {
      var later = Math.max(0, sums.correct - sums.firstTry);
      var review = Math.max(0, sums.attempted - sums.correct);
      metric('Right on first try', sums.firstTry + ' of ' + sums.given, typeof sums.firstTryPct === 'number' ? sums.firstTryPct + '% of questions' : '');
      metric('Right after a retry', String(later), sums.correct + ' right in all');
      metric('Still to review', String(review), count(sums.attempted, 'question') + ' attempted');
      var areas = activities.filter(function (a) { return a.graded && a.graded > a.correct; });
      areas.sort(function (a, b) { return (b.graded - b.correct) - (a.graded - a.correct); });
      if (areas.length && review && sums.attempted === sums.given) {
        var area = areas[0];
        takeaway = 'Start with “' + area.name + '” and review ' + count(area.graded - area.correct, 'missed question') + '.';
      } else if (later && !review) {
        takeaway = 'Try a fresh example of the work that took a second try.';
      }
      if (sums.given > sums.attempted) takeaway = count(sums.given - sums.attempted, 'question') + ' left unanswered.';
    }
    var full = button('btn btn-small', 'View student details');
    full.addEventListener('click', function () {
      state.view = 'learner';
      state.learner = learner.key;
      drawView();
      if ($('learner-title')) $('learner-title').focus();
    });
    add(card, title, stats, takeaway ? el('p', 'return-next', takeaway) : null, full);
    // Put the result before the import controls in both reading and tab order.
    heading.insertBefore(card, heading.querySelector('.results-tools'));
  }

  // State c: the results.
  function drawResults() {
    var range = dateRange(model.firstDate, model.lastDate);
    setText('results-line', count(model.count, 'result') + ' from ' + count(model.learners.length, 'student') + (range ? '. ' + range + '.' : '.'));
    var look = lookCount();
    show('open-check', look > 0 || Object.keys(state.merges).length > 0 || model.learners.length >= 2);
    setText('open-check', 'Check what was read' + (look ? ' (' + look + ')' : ''));
    show('sample-note', state.sample);
    show('save-nudge', nudge === 'shown' && !state.sample);
    drawUndo();
    show('start-over-ask', false);
    if (!learnerNamed(state.learner)) state.learner = model.learners.length ? model.learners[0].key : '';
    var pick = $('pick-learner');
    pick.textContent = '';
    model.learners.forEach(function (learner) {
      var option = el('option', '', learner.label + ' (' + count(learner.count, 'result') + ')');
      option.value = learner.key;
      pick.appendChild(option);
    });
    pick.value = state.learner;
    drawOneReturn();
    drawView();
    syncTriageTab(state.triageView || 'heatmap');
    syncLearnerControls();
    drawKeep();
  }
  var classReviewCtrl = null;
  function ensureClassReview() {
    return loadLocalScript('packets_learning_review.js', 'data-cr-core', function () {
      return !!window.AlloPacketLearningReview;
    }).then(function (ok) {
      if (!ok) return false;
      return loadLocalScript('packets_learning_review_ui.js', 'data-cr-ui', function () {
        return !!(window.AlloPacketLearningReviewUi && typeof window.AlloPacketLearningReviewUi.mount === 'function');
      });
    });
  }
  function drawClassReview() {
    var fold = $('class-review-fold');
    var host = $('class-review-body');
    if (!fold || !host || !fold.open) return;
    if (classReviewCtrl && typeof classReviewCtrl.refresh === 'function') {
      classReviewCtrl.refresh();
      return;
    }
    var mountNow = function () {
      var ui = window.AlloPacketLearningReviewUi;
      if (!ui || typeof ui.mount !== 'function') return;
      classReviewCtrl = ui.mount(host, {
        review: window.AlloPacketLearningReview,
        handoff: window.AlloPacketHandoff,
        getSessions: function () { return state.sessions || []; },
        saveFile: saveFile,
        ensureVault: ensureResultsVault,
        ensureVerifier: function () {
          return loadLocalScript('packets_verify_core.js', 'data-cr-verify', function () {
            return !!(window.AlloPacketVerify && typeof window.AlloPacketVerify.readParts === 'function');
          }).then(function (ok) { return ok ? window.AlloPacketVerify : null; });
        },
        say: say
      });
    };
    if (window.AlloPacketLearningReview && window.AlloPacketLearningReviewUi) { mountNow(); return; }
    setText(host, 'Loading private class review…');
    ensureClassReview().then(function (ok) {
      if (!fold.open) return;
      if (ok) mountNow();
      else setText(host, 'Private class review could not load in this browser.');
    });
  }
  async function openDroppedClassReview(rawText, fileName, locked, drop) {
    var ok = await ensureClassReview();
    if (!ok || !window.AlloPacketLearningReview || !window.AlloPacketLearningReviewUi) return false;
    var book;
    try {
      book = window.AlloPacketLearningReview.parse(rawText);
    } catch (_) {
      return false;
    }
    if (book.results && Array.isArray(book.results.sessions) && book.results.sessions.length) {
      try {
        var r = await reader.read(JSON.stringify(book.results), { name: fileName });
        if (r && r.ok) absorb(r, drop);
      } catch (_) {}
    } else if (drop) {
      drop.read++;
    }
    if (drop) drop.classReviewOpened = true;
    if ($('state-empty')) $('state-empty').hidden = true;
    if ($('state-results')) $('state-results').hidden = false;
    if ($('triage-tab-exports') && typeof $('triage-tab-exports').click === 'function') {
      try { $('triage-tab-exports').click(); } catch (_) {}
    } else if ($('state-results')) {
      $('state-results').setAttribute('data-triage-view', 'exports');
    }
    var fold = $('class-review-fold');
    if (fold) fold.open = true;
    drawClassReview();
    if (classReviewCtrl && typeof classReviewCtrl.openFileText === 'function') {
      var forMerge = !!(typeof classReviewCtrl.hasUnsavedChanges === 'function' && classReviewCtrl.hasUnsavedChanges());
      classReviewCtrl.openFileText(rawText, forMerge, locked ? { locked: true, vaultSession: resultsVaultSession } : null);
    }
    return true;
  }
  function ensureLanguageGoals() {
    return loadLocalScript('packets_language_goals.js', 'data-lg-lib', function () {
      return !!(window.AlloPacketLanguageGoals && typeof window.AlloPacketLanguageGoals.renderPanel === 'function');
    });
  }
  function drawLanguageGoals() {
    var fold = $('language-goals-fold');
    var host = $('language-goals-body');
    var hint = $('language-goals-count');
    if (!fold || !host) return;
    if (hint) {
      var gCount = state.languageGoals.length;
      var cCount = state.languageChecks.length;
      hint.textContent = gCount
        ? (count(gCount, 'language goal') + ', ' + count(cCount, 'check-in'))
        : 'Track Reading, Writing, Listening & Speaking goals and scaffold independence';
    }
    if (!fold.open) return;
    var renderNow = function () {
      var api = window.AlloPacketLanguageGoals;
      if (!api || typeof api.renderPanel !== 'function') return;
      api.renderPanel(host, {
        learners: model && Array.isArray(model.learners) ? model.learners : [],
        activeLearner: state.view === 'learner' ? state.learner : '',
        goals: state.languageGoals,
        checks: state.languageChecks,
        today: today(),
        say: say,
        onChange: function () {
          unsavedEdits = true;
          persist();
          drawLanguageGoals();
        },
        onExportCsv: function (csvText) {
          var name = (state.sample ? 'sample-' : '') + 'language-goals__' + today() + '.csv';
          if (saveFile(name, csvText, 'text/csv;charset=utf-8')) {
            setText('take-said', 'Saved ' + name + '.');
          }
        },
        onExportHtml: function (htmlText) {
          var name = (state.sample ? 'sample-' : '') + 'language-goals__' + today() + '.html';
          if (saveFile(name, htmlText, 'text/html;charset=utf-8')) {
            setText('take-said', 'Saved ' + name + '.');
          }
        }
      });
    };
    if (window.AlloPacketLanguageGoals && typeof window.AlloPacketLanguageGoals.renderPanel === 'function') {
      renderNow();
    } else {
      ensureLanguageGoals().then(function (ok) { if (ok) renderNow(); });
    }
  }
  function syncFilteredActionButton(btn, isFiltered, filteredLabel, filteredAria) {
    if (!btn) return;
    if (!btn.getAttribute('data-default-label')) {
      btn.setAttribute('data-default-label', String(btn.textContent || '').trim());
    }
    if (isFiltered) {
      btn.textContent = filteredLabel;
      if (filteredAria) btn.setAttribute('aria-label', filteredAria);
    } else {
      btn.textContent = btn.getAttribute('data-default-label') || btn.textContent;
      btn.removeAttribute('aria-label');
    }
  }
  function syncLearnerControls() {
    var list = model && Array.isArray(model.learners) ? model.learners : [];
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (list[i].key === state.learner) { idx = i; break; }
    var prev = $('prev-learner'), next = $('next-learner'), printBtn = $('print-learner'), copyBtn = $('copy-summary'), mtssBtn = $('export-mtss'), studentDocxBtn = $('export-student-docx'), allStudentDocxBtn = $('export-all-student-docx');
    if (prev) prev.disabled = !(list.length > 1 && idx > 0);
    if (next) next.disabled = !(list.length > 1 && idx >= 0 && idx < list.length - 1);
    var cur = idx >= 0 ? list[idx] : null;
    if (printBtn) {
      printBtn.disabled = !cur;
      printBtn.textContent = cur ? 'Print ' + cur.label : 'Print this student';
    }
    if (copyBtn) {
      copyBtn.disabled = !cur;
      if (cur) copyBtn.setAttribute('aria-label', 'Copy student summary for ' + cur.label);
      else copyBtn.removeAttribute('aria-label');
    }
    if (studentDocxBtn) {
      studentDocxBtn.hidden = !cur;
      studentDocxBtn.disabled = !cur;
      studentDocxBtn.textContent = cur ? ('Conference handout for ' + cur.label + ' (.docx)') : 'Student conference handout (.docx)';
    }
    var shownCls = filteredLearners();
    var hasClsFilter = !!(String(state.groupQuery || '').trim() || String(state.groupTier || '').trim());
    var isClsFiltered = hasClsFilter && shownCls.length > 0 && shownCls.length < list.length;
    if (allStudentDocxBtn) {
      allStudentDocxBtn.hidden = list.length === 0;
      allStudentDocxBtn.disabled = list.length === 0;
      if (isClsFiltered) {
        allStudentDocxBtn.textContent = 'Filtered student conference handouts (' + shownCls.length + ' of ' + list.length + ', .zip)';
        allStudentDocxBtn.setAttribute('aria-label', 'Download conference handouts for ' + shownCls.length + ' of ' + list.length + ' filtered students as a .zip');
      } else if (list.length > 0) {
        allStudentDocxBtn.textContent = 'All student conference handouts (.zip)';
        allStudentDocxBtn.setAttribute('aria-label', 'Download conference handouts for all ' + list.length + ' students as a .zip');
      } else {
        allStudentDocxBtn.removeAttribute('aria-label');
      }
    }
    var classDocxBtn = $('export-docx');
    if (classDocxBtn) {
      if (isClsFiltered) {
        classDocxBtn.textContent = 'Filtered progress report (' + shownCls.length + ' of ' + list.length + ', .docx)';
        classDocxBtn.setAttribute('aria-label', 'Download Word progress report for ' + shownCls.length + ' of ' + list.length + ' filtered students (.docx)');
      } else {
        classDocxBtn.textContent = 'Word progress report (.docx)';
        classDocxBtn.removeAttribute('aria-label');
      }
    }
    syncFilteredActionButton(
      $('save-csv'),
      isClsFiltered,
      'Filtered summary (' + shownCls.length + ' of ' + list.length + ', CSV)',
      'Save filtered summary CSV for ' + shownCls.length + ' of ' + list.length + ' students'
    );
    syncFilteredActionButton(
      $('save-udl-csv'),
      isClsFiltered,
      'Filtered UDL & supports (' + shownCls.length + ' of ' + list.length + ', CSV)',
      'Save filtered UDL and supports CSV for ' + shownCls.length + ' of ' + list.length + ' students'
    );
    syncFilteredActionButton(
      mtssBtn,
      isClsFiltered,
      'Filtered MTSS triage (' + shownCls.length + ' of ' + list.length + ', JSON)',
      'Export filtered MTSS triage JSON for ' + shownCls.length + ' of ' + list.length + ' students'
    );
    syncClassCopyButtonLabel();
    if (mtssBtn) mtssBtn.disabled = !(list.length > 0 && followupKit && typeof followupKit.buildMtssTriageExport === 'function');
    syncReportLangPreview();
  }
  function hideSummaryBox() {
    var box = $('copy-summary-box');
    if (box) { box.textContent = ''; box.hidden = true; }
  }
  function drawView() {
    clearOnePagePrint();
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="view"]'), function (radio) {
      radio.checked = radio.value === state.view;
      radio.parentNode.classList.toggle('is-on', radio.checked);
    });
    show('view-group', state.view === 'group');
    show('view-learner', state.view === 'learner');
    hideSummaryBox();
    // Only the view that is shown is on the page: the other one is emptied, not just hidden.
    $('middles').textContent = '';
    if ($('group-filter')) $('group-filter').remove();
    if ($('group-pathway-checkins')) $('group-pathway-checkins').remove();
    $('group-table').textContent = '';
    if ($('group-heatmap')) { $('group-heatmap').textContent = ''; $('group-heatmap').hidden = true; }
    if ($('group-udl')) { $('group-udl').textContent = ''; $('group-udl').hidden = true; }
    if ($('group-missed')) { $('group-missed').textContent = ''; $('group-missed').hidden = true; }
    if ($('group-mtss-host')) { $('group-mtss-host').textContent = ''; $('group-mtss-host').hidden = true; }
    if ($('group-followup')) { $('group-followup').textContent = ''; $('group-followup').hidden = true; }
    $('learner-body').textContent = '';
    if (state.view === 'group') drawGroup(); else drawLearner();
    setPrintHead();
    syncLearnerControls();
    drawLanguageGoals();
    // A table measured while its view was hidden is measured again now it shows.
    measureCues();
  }
  function setPrintHead() {
    var learner = learnerNamed(state.learner);
    var what = 'The group';
    if (state.view === 'learner' && learner) {
      what = learner.label;
    } else if (model && Array.isArray(model.learners) && model.learners.length) {
      var shown = filteredLearners();
      var hasFilter = !!(String(state.groupQuery || '').trim() || String(state.groupTier || '').trim());
      if (hasFilter && shown.length < model.learners.length) {
        what = 'The group (filtered: ' + shown.length + ' of ' + model.learners.length + ' students)';
      }
    }
    setText('print-head', productName() + ': Add up results. ' + what + '. ' + (state.sample ? 'Sample results. ' : '') + 'Printed ' + showDate(today()) + '.');
  }

  // ---------------------------------------------------------------------------
  // The group: one row for each learner
  // ---------------------------------------------------------------------------
  function activeMiddles() {
    if (!model || !Array.isArray(model.middles) || !model.middles.length) {
      return { list: [], isFiltered: false };
    }
    var hasFilter = !!(String(state.groupQuery || '').trim() || String(state.groupTier || '').trim());
    var shown = filteredLearners();
    if (!hasFilter || shown.length === model.learners.length) {
      return { list: model.middles, isFiltered: false };
    }
    if (!shown.length) return { list: [], isFiltered: true };
    var minGroup = Number(reader && reader.MIN_GROUP) || 5;
    var minHalf = Number(reader && reader.MIN_GROUP_HALF) || 10;
    var list = [];
    model.middles.forEach(function (baseMid) {
      var values = [], mazeNets = [];
      shown.forEach(function (learner) {
        if (learner && learner.forms && Object.prototype.hasOwnProperty.call(learner.forms, baseMid.key)) {
          values.push(learner.forms[baseMid.key]);
        }
        if (learner && learner.formMazeNets && Object.prototype.hasOwnProperty.call(learner.formMazeNets, baseMid.key)) {
          mazeNets.push(learner.formMazeNets[baseMid.key]);
        }
      });
      if (values.length < minGroup) return;
      var mid = reader.middle(values);
      if (!mid) return;
      var entry = {
        key: baseMid.key,
        seriesKey: baseMid.seriesKey,
        label: baseMid.label,
        form: baseMid.form,
        unitName: baseMid.unitName,
        n: mid.n,
        median: mid.median,
        q1: mid.n >= minHalf ? mid.q1 : null,
        q3: mid.n >= minHalf ? mid.q3 : null,
        min: mid.min,
        max: mid.max,
      };
      if (baseMid.mazeNet && mazeNets.length >= minGroup) {
        var nm = reader.middle(mazeNets);
        if (nm) {
          entry.mazeNet = {
            n: nm.n,
            median: nm.median,
            q1: nm.n >= minHalf ? nm.q1 : null,
            q3: nm.n >= minHalf ? nm.q3 : null,
            min: nm.min,
            max: nm.max,
          };
        }
      }
      list.push(entry);
    });
    return { list: list, isFiltered: true };
  }
  function drawMiddles() {
    var host = $('middles');
    host.textContent = '';
    var scoped = activeMiddles();
    if (!scoped.list.length) return;
    var row = el('div', 'middles');
    scoped.list.forEach(function (mid) {
      var card = el('div', 'middle');
      var mazeLine = mid.mazeNet
        ? el('p', 'middle-range middle-maze-net', 'Maze net median: ' + mid.mazeNet.median + (mid.mazeNet.q1 !== null ? ' (middle half: ' + mid.mazeNet.q1 + ' to ' + mid.mazeNet.q3 + ')' : '') + '.')
        : null;
      var midLabel = scoped.isFiltered
        ? ('Middle of this filtered group (n = ' + mid.n + ')')
        : ('Middle of this group (n = ' + mid.n + ')');
      add(card, el('p', 'middle-name', mid.label + (formText(mid.form) ? ', version ' + mid.form : '')), el('p', 'middle-label', midLabel),
        add(el('p', 'middle-value'), el('span', 'middle-number', String(mid.median)), doc.createTextNode(' ' + unitFor(mid.median, mid.unitName))),
        el('p', 'middle-range', (mid.q1 !== null ? 'Middle half: ' + mid.q1 + ' to ' + mid.q3 + '. ' : '') + 'Lowest ' + mid.min + ', highest ' + mid.max + '.'),
        mazeLine);
      row.appendChild(card);
    });
    add(host, row, el('p', 'honest', HONEST),
      el('p', 'hint', 'Each student counts once, with the latest score on that form. The middle score is the median. From 10 students the middle half is shown too: it leaves out the lowest quarter and the highest quarter of these scores.'));
  }
  // A check's cell: the latest result with a score (the one the middle of the group counts), its form, and a
  // note when a later result has no score. With no scored result yet, the latest one and why it has none.
  function checkCell(cell) {
    if (!cell) return null;
    var parts = [valueText(cell.value, false), formText(cell.form) ? 'version ' + cell.form : ''];
    if (cell.value === null && cell.noScore) parts.push(cell.noScore === 'untimed_no_rate' ? 'no clock: ' + cell.correct + ' of ' + cell.attempted + ' right' : noScoreShort(cell.noScore));
    if (cell.after) parts.push('Later, ' + showDate(cell.after.date, true) + ': no score (' + noScoreShort(cell.after.noScore) + ')');
    return parts;
  }
  // 2026-11-17: a practice cell is the latest result for that skill from ANY file, so it says which file: its title, and its
  // version when it has one. Files are told apart by their packet id and version (the title when an old file has no id).
  function fileOfCell(cell) {
    var s = cell && state.byId[cell.sessionId];
    if (!s) return null;
    var label = (s.title || s.packetId || 'a file') + (formText(s.form) ? ', version ' + s.form : '');
    return { key: (s.packetId || s.title) + '\t' + s.form, label: label };
  }
  // The practice columns whose students' latest results come from more than one file.
  function mixedStrands() {
    return model.strands.filter(function (strand) {
      var seen = Object.create(null), n = 0;
      model.learners.forEach(function (learner) {
        var from = fileOfCell(learner.strands[strand[0]]);
        if (from && !seen[from.key]) { seen[from.key] = true; n++; }
      });
      return n > 1;
    }).map(function (strand) { return strand[1]; });
  }
  function listWords(words) { return words.length < 2 ? words.join('') : words.slice(0, -1).join(', ') + ' and ' + words[words.length - 1]; }
  // The columns of the group's two tables (2026-11-13; one table of 2524 px before): checks first, then practice.
  // Each starts with the student's name; the first one shown also has the number of results and the last date.
  function groupColumns() {
    var base = [
      { id: 'learner', label: 'Student', value: function (row) { return row.label.toLowerCase(); } },
      { id: 'count', label: 'Results', number: true, value: function (row) { return row.count; } },
      { id: 'last', label: 'Last date', number: true, value: function (row) { return row.lastDate || null; } },
    ];
    var practice = model.strands.map(function (strand) {
      return { id: 's:' + strand[0], label: strand[1], number: true, value: function (row) { var cell = row.strands[strand[0]]; return cell ? cell.value : null; },
        cell: function (row) {
          var cell = row.strands[strand[0]];
          if (!cell) return null;
          var nk = cell.newFacts;
          var from = fileOfCell(cell);
          return [cell.value + '%', cell.firstTry + ' of ' + cell.graded].concat(nk && nk.items ? ['new facts ' + nk.firstTry + ' of ' + nk.items] : [], from ? ['from ' + from.label] : []);
        } };
    });
    var checks = model.checks.map(function (series) {
      return { id: 'c:' + series.key, label: series.label, sub: series.unitName, number: true, value: function (row) { var cell = row.checks[series.key]; return cell ? cell.value : null; },
        cell: function (row) { return checkCell(row.checks[series.key]); } };
    });
    var tables = [
      { id: 'checks', title: 'Checks: latest score', columns: checks,
        hint: 'Each check shows the latest result with a score, the one the middle of the group counts. A later result with no score is noted under it.' },
      { id: 'practice', title: 'Practice: latest first-try percent', columns: practice,
        hint: 'Practice shows the share of answers that were right on the first try, in the latest result that has that skill, from any file. Each cell names the file it came from.' },
    ].filter(function (table) { return table.columns.length; });
    tables.forEach(function (table, i) { table.columns = (i ? base.slice(0, 1) : base).concat(table.columns); });
    return tables;
  }
  var lastTierByKey = Object.create(null);
  var TIER_FILTER_LABELS = {
    tier3: 'MTSS Tier 3 — intensive review',
    tier2: 'MTSS Tier 2 — targeted review',
    tier1: 'MTSS Tier 1 — on-track',
    unscored: 'Unscored support or practice only',
  };
  function syncTierIndex(payload) {
    lastTierByKey = Object.create(null);
    if (!payload || !Array.isArray(payload.students) || !model || !Array.isArray(model.learners)) return;
    var byLabel = Object.create(null);
    model.learners.forEach(function (l) { if (l && l.label) byLabel[l.label] = l.key; });
    payload.students.forEach(function (st) {
      if (!st) return;
      var key = typeof st.studentKey === 'string' ? st.studentKey : byLabel[st.studentCode];
      if (key === undefined) return;
      lastTierByKey[key] = st.suggestedTier === null || st.suggestedTier === undefined ? 'unscored' : ('tier' + st.suggestedTier);
    });
  }
  function foldSearch(s) {
    var t = String(s == null ? '' : s);
    try { t = t.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').normalize('NFC'); } catch (_) {}
    t = t.replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي');
    return t.toLowerCase();
  }
  function filteredLearners() {
    var list = model ? model.learners.slice() : [];
    var tier = String(state.groupTier || '').trim();
    if (tier && Object.keys(lastTierByKey).length) {
      list = list.filter(function (row) { return lastTierByKey[row.key] === tier; });
    }
    var q = foldSearch(String(state.groupQuery || '').trim());
    if (!q || !model || model.learners.length < 4) return list;
    return list.filter(function (row) {
      if (foldSearch(row.label).indexOf(q) >= 0) return true;
      if (Array.isArray(row.labels) && row.labels.some(function (alt) { return foldSearch(alt).indexOf(q) >= 0; })) return true;
      return Array.isArray(row.sessions) && row.sessions.some(function (s) {
        if (!s) return false;
        var hay = [s.title, s.measureName, s.form].filter(Boolean).join(' ');
        return hay && foldSearch(hay).indexOf(q) >= 0;
      });
    });
  }
  function sortedLearners(columns, sort, list) {
    var column = columns.filter(function (c) { return c.id === sort.by; })[0] || columns[0];
    var turn = column.id === sort.by && sort.down ? -1 : 1;
    return (list || model.learners).slice().sort(function (a, b) {
      var x = column.value(a), y = column.value(b);
      // A learner with nothing in this column goes last, whichever way the column is sorted.
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
      return x < y ? -turn : x > y ? turn : 0;
    });
  }
  function mergeWordLists(first, second, max) {
    var seen = Object.create(null), out = [];
    (first || []).concat(second || []).forEach(function (word) {
      var text = String(word || '').trim();
      var key = text.toLowerCase();
      if (!text || seen[key] || (max && out.length >= max)) return;
      seen[key] = true;
      out.push(text);
    });
    return out;
  }
  function setInlineActionStatus(btnOrId, msg) {
    var btn = typeof btnOrId === 'string' ? $(btnOrId) : btnOrId;
    var id = typeof btnOrId === 'string' ? btnOrId : (btn && btn.id ? btn.id : '');
    var slot = id ? doc.querySelector('[data-inline-status-for="' + id + '"]') : null;
    if (!slot && btn && btn.nextElementSibling && btn.nextElementSibling.classList && btn.nextElementSibling.classList.contains('inline-action-status')) {
      slot = btn.nextElementSibling;
    }
    if (!slot && btn && btn.parentNode) {
      slot = el('span', 'inline-action-status', '');
      slot.setAttribute('role', 'status');
      slot.setAttribute('aria-live', 'polite');
      if (id) slot.setAttribute('data-inline-status-for', id);
      btn.parentNode.insertBefore(slot, btn.nextSibling);
    }
    if (slot) slot.textContent = String(msg || '');
    return slot;
  }

  // A box a table scrolls in, with a cue that shows when the table is wider than the box (2026-11-13).
  // measureCues() says which boxes are wider, once they are on the page.
  function scrollBox(extra) {
    var scroll = el('div', 'table-scroll' + (extra ? ' ' + extra : ''));
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'region');
    var cue = el('p', 'scroll-cue', 'More columns to the right: scroll this table sideways.');
    cue.setAttribute('aria-hidden', 'true');
    cue.hidden = true;
    return add(scroll, cue);
  }
  function measureCues() {
    Array.prototype.forEach.call(doc.querySelectorAll('#state-results .table-scroll'), function (box) {
      var wide = box.scrollWidth > box.clientWidth + 2;
      box.classList.toggle('is-wide', wide);
      var cue = box.querySelector('.scroll-cue');
      if (cue) cue.hidden = !wide;
    });
  }
  function parseMathFactText(raw) {
    var m = /^(\d{1,3})\s*([-+xX*/:\u2212\u00D7\u00F7])\s*(\d{1,3})$/.exec(String(raw || '').trim());
    if (!m) return null;
    var op = m[2] === '+' ? '+' : (m[2] === '-' || m[2] === '\u2212') ? '-' : (m[2] === 'x' || m[2] === 'X' || m[2] === '*' || m[2] === '\u00D7') ? 'x' : '/';
    return { text: m[0], a: m[1], b: m[3], op: op, key: m[1] + op + m[3] };
  }

  function mentalMathFlags(factTexts) {
    var flags = { make10: false, doubles: false, mult2510: false, squares: false };
    (factTexts || []).forEach(function (txt) {
      var parsed = parseMathFactText(txt);
      if (!parsed) return;
      var a = Number(parsed.a), b = Number(parsed.b);
      if (parsed.op === '+') {
        if (a >= 0 && b >= 0 && a + b === 10) flags.make10 = true;
        if (a >= 2 && b >= 2 && Math.abs(a - b) <= 1) flags.doubles = true;
      } else if (parsed.op === 'x') {
        if (a >= 1 && b >= 1 && a <= 12 && b <= 12 && (a === 2 || a === 5 || a === 10 || b === 2 || b === 5 || b === 10)) flags.mult2510 = true;
        if (a >= 2 && a <= 10 && a === b) flags.squares = true;
      }
    });
    return flags;
  }

  // 2026-11-17: a maker opens in a new tab, so this page and what is on it stay (it was the same tab, and the results were gone
  // unless "Keep these results" was on). The words "opens in a new tab" are part of the link's name, and a line under the links says it too.
  var NEW_TAB = ' (opens in a new tab)';
  function navButton(label, target) {
    var link = el('a', 'btn btn-small nav-new-tab', label);
    link.href = target;
    link.target = '_blank';
    link.rel = 'noopener';
    add(link, el('span', 'sr-only', NEW_TAB));
    return link;
  }
  function buildBucketTrendCell(bucket) {
    var label = (bucket && bucket.trendLabel) || '1 date';
    var pts = [];
    if (bucket && bucket._byDate && typeof bucket._byDate === 'object') {
      Object.keys(bucket._byDate).sort().forEach(function (d) {
        var r = bucket._byDate[d];
        if (r && r.items > 0) pts.push({ date: d, pct: Math.round((r.firstTryRight / r.items) * 100) });
      });
    } else if (bucket && typeof bucket.firstDatePct === 'number' && typeof bucket.latestDatePct === 'number' && bucket.datesCount >= 2) {
      pts.push({ date: 'start', pct: bucket.firstDatePct }, { date: 'latest', pct: bucket.latestDatePct });
    }
    if (pts.length < 2) return label;
    var W = 56, H = 18, pad = 2;
    var step = (W - pad * 2) / (pts.length - 1);
    var coords = pts.map(function (p, i) {
      var x = pad + i * step;
      var y = pad + (1 - Math.max(0, Math.min(100, p.pct)) / 100) * (H - pad * 2);
      return x.toFixed(1) + ',' + y.toFixed(1);
    });
    var last = pts[pts.length - 1];
    var delta = last.pct - pts[0].pct;
    var color = delta > 0 ? '#15803d' : (delta < 0 ? '#b91c1c' : '#475569');
    var sparkSummary = (bucket.label || 'Skill') + ' trend: ' + label + ' (' + pts.length + ' observations, from ' + pts[0].pct + '% to ' + last.pct + '%, change ' + (delta > 0 ? '+' : '') + delta + ' percentage points)';
    var chart = svg('svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      width: String(W),
      height: String(H),
      role: 'img',
      'aria-label': sparkSummary,
      'data-bucket-sparkline': '1',
    });
    add(chart, svg('title', {}, (bucket.label || 'Skill') + ' trend sparkline'));
    add(chart, svg('desc', {}, sparkSummary));
    add(chart, svg('polyline', {
      points: coords.join(' '),
      fill: 'none',
      stroke: color,
      'stroke-width': '1.8',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }));
    var lastParts = coords[coords.length - 1].split(',');
    add(chart, svg('circle', { cx: lastParts[0], cy: lastParts[1], r: '2.2', fill: color }));
    var wrap = el('span', 'trend-spark-wrap');
    add(wrap, chart, el('span', '', label));
    return wrap;
  }

  function buildGroupMasteryCopyButton(groupMathFam, groupLitSkill, scopeLabel) {
    var hasM = !!(groupMathFam && groupMathFam.hasData && Array.isArray(groupMathFam.buckets) && groupMathFam.buckets.length);
    var hasL = !!(groupLitSkill && groupLitSkill.hasData && Array.isArray(groupLitSkill.buckets) && groupLitSkill.buckets.length);
    if (!hasM && !hasL) return null;
    var scope = scopeLabel || 'Class';
    var btn = button('btn btn-small no-print', 'Copy Class Huddle Brief');
    btn.setAttribute('data-group-mastery-copy', '1');
    btn.addEventListener('click', function () {
      var lines = [scope + ' Mastery Huddle Brief (' + today() + ')'];
      if (hasM) {
        var mFocus = groupMathFam.buckets.filter(function (b) { return b.firstTryPct < 85; }).slice(0, 4);
        lines.push('Math focus (' + mFocus.length + '): ' + (mFocus.length ? mFocus.map(function (b) { return b.label + ' ' + b.firstTryPct + '%'; }).join('; ') : 'All tracked fact families solid'));
      }
      if (hasL) {
        var lFocus = groupLitSkill.buckets.filter(function (b) { return b.firstTryPct < 85; }).slice(0, 4);
        lines.push('Literacy focus (' + lFocus.length + '): ' + (lFocus.length ? lFocus.map(function (b) { return b.label + ' ' + b.firstTryPct + '%'; }).join('; ') : 'All tracked skill families solid'));
      }
      lines.push(HONEST);
      var textOut = lines.join('\n');
      var finishCopy = function () {
        btn.textContent = 'Copied brief';
        setInlineActionStatus(btn, 'Copied ' + scope + ' huddle brief.');
        say('Copied ' + scope + ' huddle brief.');
        window.setTimeout(function () { btn.textContent = 'Copy Class Huddle Brief'; }, 2000);
      };
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(textOut).then(finishCopy).catch(function () {
          setInlineActionStatus(btn, 'Could not copy automatically. Use CSV or MTSS Brief download.');
          say('Could not copy automatically. Use the CSV or MTSS Brief download instead.');
        });
      } else {
        setInlineActionStatus(btn, 'Clipboard unavailable. Use CSV or MTSS Brief download.');
        say('Clipboard unavailable in this browser. Use the CSV or MTSS Brief download instead.');
      }
    });
    return btn;
  }

  function buildGroupMasteryZipButton(shown, groupMathFam, groupLitSkill, langSel, scopeLabel) {
    if (typeof reader.learnerFamilyMasteryNoteHtml !== 'function') return null;
    var btn = button('btn btn-small no-print', 'Download Conference Profiles (.zip)');
    btn.setAttribute('data-group-mastery-profiles-zip', '1');
    btn.addEventListener('click', function () {
      var chosenLang = langSel ? String(langSel.value || '').trim().toLowerCase() : '';
      var scope = scopeLabel || 'Class';
      btn.disabled = true;
      say('Preparing ' + scope + ' conference profiles ZIP...');
      ensureDocxTools().then(function () {
        if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
          say('Could not load ZIP builder. Reload this page and try again.');
          return;
        }
        var zip = window.AlloPacketZip.create();
        var enc = typeof window.TextEncoder === 'function' ? new window.TextEncoder() : null;
        var toBytes = function (str) {
          if (enc) return enc.encode(String(str || ''));
          var out = new Uint8Array(str.length);
          for (var i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 255;
          return out;
        };
        var briefHtml = typeof reader.masteryMatrixBriefHtml === 'function'
          ? reader.masteryMatrixBriefHtml(groupMathFam, groupLitSkill, { scope: 'Group' })
          : '';
        if (briefHtml) zip.add('00_Class_MTSS_Mastery_Brief' + '.html', toBytes(briefHtml));
        if (groupMathFam && groupMathFam.hasData && typeof reader.mathFamilyMasteryCsv === 'function') {
          zip.add('group-math-family-mastery.csv', toBytes(reader.mathFamilyMasteryCsv(groupMathFam, 'Group')));
        }
        if (groupLitSkill && groupLitSkill.hasData && typeof reader.literacySkillMasteryCsv === 'function') {
          zip.add('group-literacy-skill-mastery.csv', toBytes(reader.literacySkillMasteryCsv(groupLitSkill, 'Group')));
        }
        var biLib = (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null;
        var added = 0;
        var mtssAdded = 0;
        (Array.isArray(shown) ? shown : []).forEach(function (stu) {
          if (!stu || !Array.isArray(stu.sessions)) return;
          var mRep = typeof reader.mathFamilyMasteryReport === 'function' ? reader.mathFamilyMasteryReport(stu.sessions) : null;
          var lRep = typeof reader.literacySkillMasteryReport === 'function' ? reader.literacySkillMasteryReport(stu.sessions) : null;
          var hasM = !!(mRep && mRep.hasData);
          var hasL = !!(lRep && lRep.hasData);
          if (!hasM && !hasL) return;
          added += 1;
          var slug = fileSafeName(stu.label, 'student');
          var langSuffix = chosenLang ? ('_en_' + chosenLang) : '';
          var noteHtml = reader.learnerFamilyMasteryNoteHtml(mRep, lRep, {
            codeName: stu.label || 'Student',
            homeLang: chosenLang,
            bilingualLib: biLib,
          });
          if (noteHtml) {
            zip.add(two(added) + '_' + slug + '_family_profile' + langSuffix + '.html', toBytes(noteHtml));
          }
          if (typeof reader.learnerMtssProgressHtml === 'function') {
            var mtssHtml = reader.learnerMtssProgressHtml(stu);
            if (mtssHtml) {
              mtssAdded += 1;
              zip.add(two(added) + '_' + slug + '_mtss_progress' + '.html', toBytes(mtssHtml));
            }
          }
        });
        var prod = productName();
        var readme = [
          (prod ? (prod + ' \u2014 ') : '') + scope + ' Offline Conference & MTSS Pack (' + today() + ')',
          'Family profile language: ' + (chosenLang ? ('Bilingual EN/' + chosenLang.toUpperCase()) : 'English only'),
          'Included: 00_Class_MTSS_Mastery_Brief.html (when available), class mastery CSV(s), ' + added + ' individual family profile(s), and ' + mtssAdded + ' individual MTSS progress sheet(s).',
          'Every HTML file opens locally with zero scripts and zero internet connections (connect-src none).',
          HONEST,
        ].join('\r\n') + '\r\n';
        zip.add('README-class-conferences.txt', toBytes(readme));
        var parts = zip.finish();
        var zname = 'class-conference-profiles__' + (chosenLang ? ('en-' + chosenLang + '__') : '') + today() + '.zip';
        if (saveZipBlob(zname, parts)) {
          say('Downloaded ' + scope + ' conference profiles ZIP (' + added + ' students).');
        } else {
          say('Could not save the ' + scope + ' conference profiles ZIP in this browser.');
        }
      }).catch(function () {
        say('Could not build the ' + scope + ' conference profiles ZIP.');
      }).then(function () {
        btn.disabled = false;
      });
    });
    return btn;
  }

  var ALL_22_PROFILE_LANGS = [
    ['es', 'Espa\u00f1ol (EN/ES)'],
    ['pt', 'Portugu\u00eas (EN/PT)'],
    ['fr', 'Fran\u00e7ais (EN/FR)'],
    ['ar', '\u0627\u0644\u0639\u0631\u0628\u064a\u0629 (EN/AR)'],
    ['vi', 'Ti\u1ebfng Vi\u1ec7t (EN/VI)'],
    ['zh', '\u4e2d\u6587 (EN/ZH)'],
    ['so', 'Soomaali (EN/SO)'],
    ['ht', 'Krey\u00f2l ayisyen (EN/HT)'],
    ['sw', 'Kiswahili (EN/SW)'],
    ['fa', '\u062f\u0631\u06cc / \u0641\u0627\u0631\u0633\u06cc (EN/FA)'],
    ['ln', 'Ling\u00e1la (EN/LN)'],
    ['rw', 'Ikinyarwanda (EN/RW)'],
    ['rn', 'Kirundi (EN/RN)'],
    ['ps', '\u067e\u069a\u062a\u0648 (EN/PS)'],
    ['uk', '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430 (EN/UK)'],
    ['ru', '\u0420\u0443\u0441\u0441\u043a\u0438\u0439 (EN/RU)'],
    ['hi', '\u0939\u093f\u0928\u094d\u0926\u0940 (EN/HI)'],
    ['bn', '\u09ac\u09be\u0982\u09b2\u09be (EN/BN)'],
    ['ur', '\u0627\u0631\u062f\u0648 (EN/UR)'],
    ['ne', '\u0928\u0947\u092a\u093e\u0932\u0940 (EN/NE)'],
    ['ko', '\ud55c\uad6d\uc5b4 (EN/KO)'],
    ['tl', 'Tagalog (EN/TL)'],
  ];
  function secondaryProfileLangPairs(includeEnglish) {
    var bi = typeof window !== 'undefined' && window.AlloPacketStationBilingual;
    var list = [];
    if (includeEnglish) list.push(['en', 'English only']);
    if (bi && typeof bi.listAllLanguages === 'function') {
      var all = bi.listAllLanguages();
      if (Array.isArray(all) && all.length) {
        all.forEach(function (item) {
          if (!item || !item.code) return;
          var code = String(item.code).toLowerCase();
          var label = (item.nativeName || item.name || code.toUpperCase()) + ' (EN/' + code.toUpperCase() + ')';
          list.push([code, label]);
        });
        return list;
      }
    }
    return list.concat(ALL_22_PROFILE_LANGS);
  }
  function buildParaSubClusterScriptHtml(cl) {
    var esc = function (v) {
      return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
    var isMath = cl && cl.domain === 'math';
    var title = (isMath ? 'Math' : 'Reading') + ' Step ' + (cl ? cl.step : 1) + ' — ' + ((cl && cl.skillLabel) || 'Small-Group Reteach');
    var codes = (cl && Array.isArray(cl.learners) && cl.learners.length) ? cl.learners : ['SmallGroup'];
    var targets = (cl && Array.isArray(cl.words) && cl.words.length) ? cl.words.join(', ') : ('Step ' + (cl ? cl.step : 1) + ' target items');
    var cues = isMath
      ? [
        '1. Model (My turn · 2 min): Show 1 example with a concrete visual model (blocks, number line, fraction bar, or balance scale) and narrate each step clearly.',
        '2. Guided (Our turn · 2 min): Solve 1 matching example together. Ask students to point to the step that changes before computing.',
        '3. Check (Your turn · 1 min): Give 1 fresh example without hints. Mark Got it or Not yet for each student below.'
      ]
      : [
        '1. Model (My turn · 2 min): Point to the target sound or word part, blend slowly, then read smoothly.',
        '2. Guided (Our turn · 2 min): Tap and blend 2 to 3 target words together, contrasting look-alike spellings side by side.',
        '3. Check (Your turn · 1 min): Have each student read or spell 1 fresh target word independently. Mark Got it or Not yet below.'
      ];
    var rowsHtml = codes.map(function (c) {
      return '<tr><td><strong>' + esc(c) + '</strong></td><td>&#9744; Got it</td><td>&#9744; Not yet</td><td></td></tr>';
    }).join('');
    return '<!doctype html><html lang="en"' + printableCvdAttrs(cvdOn) + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">'
      + '<meta name="referrer" content="no-referrer">'
      + '<title>Para &amp; Sub 5-Min Group Script — ' + esc(title) + '</title>'
      + '<style>:root{color-scheme:light}@page{margin:12mm}body{font:1rem/1.42 system-ui,sans-serif;color:#142422;background:#fff;max-width:48rem;margin:1rem auto;padding:0 1rem}'
      + 'h1{font-size:1.35rem;margin:0 0 .2rem;color:#10534a}.meta{font-size:.9rem;color:#3b4f4c;margin:0 0 .8rem}'
      + '.box{border:1.5px solid #14645d;border-radius:6px;padding:.7rem .9rem;margin:.7rem 0;break-inside:avoid}'
      + '.box h2{font-size:1.02rem;margin:0 0 .35rem;color:#10534a}ol{margin:.2rem 0 0 1.2rem;padding:0}li{margin:.3rem 0}'
      + 'table{width:100%;border-collapse:collapse;margin-top:.8rem}th,td{border:1.5px solid #333;padding:.45rem .55rem;text-align:left}th{background:#eef4f2}'
      + printableA11yCss(cvdOn)
      + '@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}@media (forced-colors:active){.box,th,td{border-color:CanvasText}}@media print{body{margin:0;padding:0;color:#000}h1,.box h2,.meta{color:#000}.box{border-color:#000}th{background:#fff}}</style></head>'
      + '<body><main><h1>5-Minute Para / Sub Small-Group Script</h1>'
      + '<p class="meta"><strong>Focus:</strong> ' + esc(title) + ' &middot; <strong>Prepared:</strong> ' + esc(today()) + ' &middot; Code names only</p>'
      + '<div class="box"><h2>Target Words / Focus Items</h2><p>' + esc(targets) + '</p></div>'
      + '<div class="box"><h2>3-Step Direct Instruction Cue</h2><ol>' + cues.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ol></div>'
      + '<table aria-label="Small-group student check-in log"><thead><tr><th scope="col">Student (code)</th><th scope="col">Got it</th><th scope="col">Not yet</th><th scope="col">Quick note for teacher</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>'
      + '<p class="meta">Packets classroom intervention clipboard sheet. Return to the classroom teacher after the 5-minute check-in.</p>'
      + '</main></body></html>';
  }
  function openInRtiStudies(payloadOverride) {
    var kit = window.AlloPacketHandoff;
    if (!kit || typeof kit.put !== 'function') {
      say('RTI Studies handoff is unavailable on this browser. Use Export MTSS triage JSON instead.');
      return Promise.resolve(false);
    }
    var basePayload = payloadOverride || buildMtssPayload();
    if (!basePayload) {
      say('Load results first before opening RTI Studies.');
      return Promise.resolve(false);
    }
    var scoped = filterMtssPayloadForActiveGroup(basePayload);
    var payload = (scoped && scoped.payload) ? scoped.payload : basePayload;
    var activeLearners = hasActiveSubgroupFilter() ? filteredLearners() : (model && Array.isArray(model.learners) ? model.learners : []);
    var sessionsOut = [];
    activeLearners.forEach(function (lrn) {
      if (!lrn || !Array.isArray(lrn.sessions)) return;
      lrn.sessions.forEach(function (s) {
        if (!s || sessionsOut.length >= 600) return;
        sessionsOut.push({
          sessionId: String(s.sessionId || ''),
          learner: String(lrn.label || s.learner || ''),
          date: String(s.date || ''),
          measure: String(s.measure || ''),
          form: String(s.form || ''),
          mode: String(s.mode || 'practice'),
          value: s.value != null ? s.value : null,
          unit: String(s.unit || ''),
          score: s.score || null,
          packetId: String(s.packetId || ''),
          title: String(s.title || ''),
        });
      });
    });
    var handoffId = 'rti-' + Date.now().toString(36);
    var envelope = {
      kind: 'rti-triage-handoff',
      schemaVersion: 1,
      id: handoffId,
      exportedAt: today() + 'T00:00:00',
      window: String(payload.window || ''),
      sample: !!state.sample,
      triage: payload,
      sessions: sessionsOut,
    };
    var jsonText = JSON.stringify(envelope);
    var Enc = (typeof window !== 'undefined' && typeof window.TextEncoder === 'function') ? window.TextEncoder : (typeof TextEncoder === 'function' ? TextEncoder : null);
    var bytes = Enc ? new Enc().encode(jsonText).buffer : null;
    if (!bytes) {
      var arr = new Uint8Array(jsonText.length);
      for (var i = 0; i < jsonText.length; i++) arr[i] = jsonText.charCodeAt(i) & 255;
      bytes = arr.buffer;
    }
    var fileName = 'rti-triage-handoff' + '.json';
    return Promise.resolve(kit.put({ name: fileName, bytes: bytes })).then(function () {
      var targetUrl = 'packets-rti.html#handoff=' + encodeURIComponent(handoffId);
      var a = doc.createElement('a');
      a.href = targetUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.hidden = true;
      doc.body.appendChild(a);
      try { a.click(); } finally { if (a.parentNode) a.parentNode.removeChild(a); }
      say('Opened RTI Studies in a new tab with ' + count(payload.summary ? payload.summary.totalStudents : activeLearners.length, 'student') + '.');
      return true;
    }, function () {
      say('Could not hand off to RTI Studies on this browser. Use Export MTSS triage JSON instead.');
      return false;
    });
  }
  function buildFamilyNoteLangSelect(attrName) {
    var bi = typeof window !== 'undefined' && window.AlloPacketStationBilingual;
    if (!bi || typeof bi.listAllLanguages !== 'function') return null;
    var langs = bi.listAllLanguages();
    if (!Array.isArray(langs) || !langs.length) return null;
    var sel = doc.createElement('select');
    sel.className = 'btn btn-small no-print';
    sel.setAttribute('aria-label', 'Home language for Family Practice Notes');
    if (attrName) sel.setAttribute(attrName, '1');
    var enOpt = doc.createElement('option');
    enOpt.value = '';
    enOpt.textContent = 'Family note: English only';
    sel.appendChild(enOpt);
    langs.forEach(function (item) {
      if (!item || !item.code) return;
      var opt = doc.createElement('option');
      opt.value = String(item.code);
      opt.textContent = (item.name || item.code) + (item.nativeName ? (' (' + item.nativeName + ')') : '');
      sel.appendChild(opt);
    });
    return sel;
  }
  // 2026-12-07 (round 3): when handing a draft to a maker fails, the button becomes the plain link it already is (its
  // own address, in a new tab) and is followed once. This page opens no window by script; if the browser does not
  // follow it, the button is still there and the next press is an ordinary link.
  function openAsPlainLink(link) {
    if (!link || link.getAttribute('data-plain-link') === '1') return;
    link.setAttribute('data-plain-link', '1');
    try { link.click(); } catch (_) {}
  }
  function secondaryPracticeLink(label, href, draft) {
    var link = navButton(label, href);
    link.setAttribute('data-sec-launch', draft.kind);
    link.addEventListener('click', function (ev) {
      if (link.getAttribute('data-plain-link') === '1') return;
      var handoff = window.AlloPacketHandoff;
      if (!handoff || typeof handoff.redirectDraft !== 'function') return;
      ev.preventDefault();
      try {
        Promise.resolve(handoff.redirectDraft(draft, href.split('#')[0], true)).catch(function () { openAsPlainLink(link); });
      } catch (_) { openAsPlainLink(link); }
    });
    return link;
  }
  function storyTrailReteachLink(sessions, scope) {
    if (!reader || typeof reader.buildStoryTrailReteachDraft !== 'function') return null;
    var draft = reader.buildStoryTrailReteachDraft(sessions);
    if (!draft || !Array.isArray(draft.words) || !draft.words.length) return null;
    var wordsParam = draft.subject === 'vocab' ? draft.words.join('\n') : draft.words.join(', ');
    var fallbackHref = 'packets-story-trail.html#subject=' + encodeURIComponent(draft.subject)
      + '&title=' + encodeURIComponent(draft.title)
      + '&seed=' + encodeURIComponent(draft.seed)
      + '&words=' + encodeURIComponent(wordsParam)
      + '&rate=0.8&classic=1';
    var label = (scope === 'group' ? 'Reteach in Story Trail (group · ' : 'Reteach in Story Trail (') + draft.words.length + (draft.words.length === 1 ? ' item)' : ' items)');
    var link = navButton(label, fallbackHref);
    link.setAttribute('data-st-reteach', '1');
    link.setAttribute('data-st-reteach-scope', scope === 'group' ? 'group' : 'learner');
    link.setAttribute('data-st-reteach-subject', draft.subject);
    link.addEventListener('click', function (ev) {
      if (link.getAttribute('data-plain-link') === '1') return;
      var handoff = window.AlloPacketHandoff;
      if (!handoff || typeof handoff.redirectDraft !== 'function') return;
      ev.preventDefault();
      try {
        Promise.resolve(handoff.redirectDraft(draft, 'packets-story-trail.html', true)).then(function () {
          say('Opened Reteach in Story Trail (' + draft.words.length + (draft.words.length === 1 ? ' item' : ' items') + ', guided audio defaults).');
        }, function () { openAsPlainLink(link); });
      } catch (_) { openAsPlainLink(link); }
    });
    return link;
  }
  function newTabHint() { return el('p', 'hint new-tab-hint no-print', 'These buttons open the maker in a new tab. This page stays open as it is.'); }
  function nextPracticeCard(links) {
    if (!links || !links.length) return null;
    var box = el('section', 'next-practice no-print');
    var row = el('div', 'next-practice-links');
    links.forEach(function (link) { if (link) row.appendChild(link); });
    return add(box, el('h4', 'next-practice-title', 'Next practice from missed items'), row, newTabHint());
  }

  var SR_CUSTOM_TOKEN = /^[A-Za-z0-9]{1,16}$/;
  var SR_SPECIAL_MODE = /(?:stroop|subitize|flanker|^math_)/i;
  var SR_MODE_LABELS = {
    color_word_stroop: 'ink color',
    number_size_stroop: 'number size',
    quantity_stroop: 'count the symbols',
    flanker_letters: 'center letter',
    subitize_dots: 'dot patterns',
    ras_switch: 'rapid switching',
    ras_triple: '3-way rapid switching',
    math_make_10: 'make-10 partners',
    math_doubles: 'doubles facts',
    math_mult_2_5_10: '2s, 5s, and 10s',
    math_squares: 'multiplication squares',
  };
  function srModeLabel(modeId) {
    var k = String(modeId || '').toLowerCase();
    return Object.prototype.hasOwnProperty.call(SR_MODE_LABELS, k) ? SR_MODE_LABELS[k] : k.replace(/_/g, ' ');
  }
  function srModeOf(session) {
    var m = /^symbol-runner-([a-z0-9_]+)-/i.exec(String((session && session.packetId) || ''));
    return m ? m[1].toLowerCase() : '';
  }
  function isSrSpecialMode(mode) { return !!mode && SR_SPECIAL_MODE.test(mode); }

  var MAZE_STOP_WORDS = {
    that: true, with: true, from: true, this: true, they: true, them: true,
    when: true, what: true, into: true, have: true, were: true, been: true,
    will: true, just: true, some: true, more: true, than: true, very: true,
    also: true, then: true, only: true, each: true, about: true, after: true,
    before: true, while: true, where: true, which: true, their: true, there: true,
    these: true, those: true, would: true, could: true, should: true, other: true,
    over: true, under: true, through: true, between: true, because: true,
    without: true, around: true, across: true, during: true, every: true,
    many: true, much: true, most: true, both: true, such: true, here: true,
    your: true, does: true, done: true, make: true, made: true, said: true,
    went: true, come: true, came: true, like: true, back: true, down: true,
    even: true, still: true, well: true, good: true, long: true, away: true,
    onto: true, upon: true, until: true,
  };
  function mazeContentWord(it) {
    var raw = String((it && (it.word || it.target)) || '').trim().toLowerCase();
    if (!raw || !/^[a-z]{4,20}$/.test(raw) || own(MAZE_STOP_WORDS, raw)) return '';
    return raw;
  }

  function drawGroupMissed() {
    var viewGroup = $('view-group');
    var groupTable = $('group-table');
    if (!viewGroup || !groupTable) return;
    var host = $('group-missed');
    if (!host) {
      host = el('div', 'group-missed');
      host.id = 'group-missed';
      if (groupTable.parentNode === viewGroup) viewGroup.insertBefore(host, groupTable.nextSibling);
      else viewGroup.appendChild(host);
    }
    host.textContent = '';
    if (!model || !Array.isArray(model.learners) || model.learners.length < 2) {
      host.hidden = true;
      return;
    }
    var shown = filteredLearners();
    var hasFilter = !!(String(state.groupQuery || '').trim() || String(state.groupTier || '').trim());
    if (hasFilter && !shown.length) {
      host.hidden = true;
      return;
    }
    var activeLearners = shown.length ? shown : model.learners;
    var isFilteredMissed = hasFilter && activeLearners.length < model.learners.length;

    var byKey = Object.create(null);
    var list = [];
    var mathEverMastered = Object.create(null);
    var mathAnyMissed = Object.create(null);

    function ensureEntry(uid, display, kind) {
      if (!byKey[uid]) {
        byKey[uid] = { uid: uid, display: display, kind: kind, students: 0, misses: 0, wrongCounts: Object.create(null), names: [] };
        list.push(byKey[uid]);
      }
      return byKey[uid];
    }

    function recordMiss(learnerSeen, uid, display, kind, it) {
      var entry = ensureEntry(uid, display, kind);
      entry.misses += 1;
      if (!learnerSeen[uid]) {
        learnerSeen[uid] = true;
        entry.students += 1;
        entry.names.push(learnerNow);
      }
      var targetLower = String(it.target || it.word || display || '').trim().toLowerCase();
      var responses = Array.isArray(it.responses) ? it.responses : [];
      var wrongSeen = Object.create(null);
      responses.forEach(function (raw) {
        var r = String(raw || '').trim();
        var rl = r.toLowerCase();
        if (!rl || rl === targetLower || wrongSeen[rl]) return;
        wrongSeen[rl] = true;
        if (!entry.wrongCounts[rl]) entry.wrongCounts[rl] = { value: r, count: 0 };
        entry.wrongCounts[rl].count += 1;
      });
    }

    var learnerNow = '';
    var groupManipCounts = Object.create(null);
    var groupStemCounts = Object.create(null);
    var groupLifeCounts = Object.create(null);
    activeLearners.forEach(function (learner) {
      var learnerSeen = Object.create(null);
      learnerNow = learner.label;
      (learner.sessions || []).forEach(function (s) {
        var sMode = srModeOf(s);
        var srSpecial = isSrSpecialMode(sMode);
        (s.items || []).forEach(function (it) {
          if (it.practice || !it.attempted) return;
          var act = String(it.activity || '');
          if (/^math_(?:computation|ccc|rehearsal)$/i.test(act)) {
            var mf = parseMathFactText(it.word);
            if (!mf) return;
            if (it.firstTry && it.correct) {
              if (!mathEverMastered[mf.key]) mathEverMastered[mf.key] = mf;
            } else {
              mathAnyMissed[mf.key] = true;
              if (mf.op === '+' || mf.op === 'x') mathAnyMissed[mf.b + mf.op + mf.a] = true;
              recordMiss(learnerSeen, 'math:' + mf.key, mf.text, 'math', it);
            }
            return;
          }
          if (it.firstTry && it.correct) return;
          if (act === 'symbol_runner') {
            var sym = String(it.target || it.word || '').trim();
            if (!sym) return;
            var srKind = srSpecial ? ('sr_mode:' + sMode) : (SR_CUSTOM_TOKEN.test(sym) ? 'sr' : 'sr_other');
            recordMiss(learnerSeen, 'sr:' + sym.toLowerCase(), sym, srKind, it);
          } else if (/^vocab_/i.test(act)) {
            var vw = String(it.word || it.target || '').trim();
            if (!vw) return;
            recordMiss(learnerSeen, 'vocab:' + vw.toLowerCase(), vw, 'vocab', it);
          } else if (act === 'maze_reading') {
            var mw = mazeContentWord(it);
            if (!mw) return;
            recordMiss(learnerSeen, 'maze:' + mw, mw, 'maze', it);
          } else if (act === 'quantity_discrimination') {
            var qdDisp = String(it.word || it.target || '').trim();
            if (!qdDisp) return;
            recordMiss(learnerSeen, 'qd:' + qdDisp.toLowerCase(), qdDisp, 'qd', it);
          } else if (act === 'missing_number') {
            var mnDisp = String(it.word || it.target || '').trim();
            if (!mnDisp) return;
            recordMiss(learnerSeen, 'mn:' + mnDisp.toLowerCase(), mnDisp, 'mn', it);
          } else if (/^manip_/i.test(act)) {
            groupManipCounts[act] = (groupManipCounts[act] || 0) + 1;
            var mDisp = String(it.word || it.target || '').trim();
            if (!mDisp) return;
            recordMiss(learnerSeen, 'manip:' + act + ':' + mDisp.toLowerCase(), mDisp, 'manip', it);
          } else if (/^stem_/i.test(act)) {
            groupStemCounts[act] = (groupStemCounts[act] || 0) + 1;
            var stDisp = String(it.word || it.target || '').trim();
            if (!stDisp) return;
            recordMiss(learnerSeen, 'stem:' + act + ':' + stDisp.toLowerCase(), stDisp, 'stem', it);
          } else if (/^life_/i.test(act)) {
            groupLifeCounts[act] = (groupLifeCounts[act] || 0) + 1;
            var lsDisp = String(it.word || it.target || '').trim();
            if (!lsDisp) return;
            recordMiss(learnerSeen, 'life:' + act + ':' + lsDisp.toLowerCase(), lsDisp, 'life', it);
          } else if (act === 'concept_sort' || act === 'sequence_order') {
            var chDisp = String(it.word || it.target || '').trim();
            if (!chDisp) return;
            recordMiss(learnerSeen, 'choice:' + act + ':' + chDisp.toLowerCase(), chDisp, 'choice', it);
          } else if (act === 'compiled_quiz' || act === 'compiled_cloze') {
            var cpDisp = String(it.word || it.target || '').trim();
            if (!cpDisp) return;
            recordMiss(learnerSeen, 'compiled:' + act + ':' + cpDisp.toLowerCase(), cpDisp, 'compiled', it);
          } else if (act === 'audio_companion' || (reader && reader.ACTIVITIES && own(reader.ACTIVITIES, act))) {
            if (it.transferType === 'made-up') return;
            var ww = String(it.word || it.target || '').trim().replace(/^[^a-z]+|[^a-z]+$/gi, '');
            if ((!ww || !/^[a-z]{2,16}$/i.test(ww)) && act === 'audio_companion') {
              ww = String(it.target || '').trim().replace(/^[^a-z]+|[^a-z]+$/gi, '');
            }
            if (!ww || !/^[a-z]{2,16}$/i.test(ww)) return;
            recordMiss(learnerSeen, 'ws:' + ww.toLowerCase(), ww.toLowerCase(), 'ws', it);
          }
        });
      });
    });

    if (!list.length) {
      var soloStorySessions = [];
      activeLearners.forEach(function (lrn) {
        if (lrn && Array.isArray(lrn.sessions)) lrn.sessions.forEach(function (sess) { soloStorySessions.push(sess); });
      });
      var soloStoryBtn = storyTrailReteachLink(soloStorySessions, 'group');
      if (soloStoryBtn) {
        host.hidden = false;
        add(host, nextPracticeCard([soloStoryBtn]));
      } else {
        host.hidden = true;
      }
      return;
    }

    list.sort(function (a, b) {
      return (b.students - a.students) || (b.misses - a.misses) || a.display.localeCompare(b.display);
    });

    function topWrongText(entry) {
      var best = null;
      Object.keys(entry.wrongCounts).forEach(function (k) {
        var row = entry.wrongCounts[k];
        if (!best || row.count > best.count || (row.count === best.count && row.value < best.value)) best = row;
      });
      if (!best) return '\u2014';
      return best.value + (best.count > 1 ? ' (' + best.count + ')' : '');
    }

    host.hidden = false;
    // 2026-11-17: the students' code names under each count, so a teacher can form a small group. More than 6: in a closed fold.
    function sortedNames(entry) {
      return entry.names.slice().sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0; });
    }
    function namesOf(entry) {
      var names = sortedNames(entry);
      if (names.length <= 6) return el('span', 'cell-sub missed-names', names.join(', '));
      var fold = el('details', 'missed-fold');
      add(fold, el('summary', '', 'Show the ' + names.length + ' names'), el('span', 'cell-sub missed-names', names.join(', ')));
      return fold;
    }
    var copySaid = el('p', 'copy-names-said no-print', '');
    copySaid.setAttribute('role', 'status');
    var copyBox = el('div', 'copy-names-wrap no-print');
    copyBox.hidden = true;
    function copyNamesBtn(entry) {
      var names = sortedNames(entry);
      var btn = button('btn btn-text btn-small no-print copy-names', 'Copy names');
      btn.setAttribute('aria-label', 'Copy student names for ' + entry.display);
      btn.addEventListener('click', function () {
        var text = names.join('\n');
        var manual = function () {
          copyBox.textContent = '';
          var area = el('textarea', 'copy-names-box');
          area.readOnly = true;
          area.rows = Math.min(6, Math.max(2, names.length));
          area.setAttribute('aria-label', 'Student code names to copy');
          area.value = text;
          copyBox.appendChild(area);
          copyBox.hidden = false;
          var msg = 'Select and copy the ' + count(names.length, 'name') + ' below to paste into a batch file.';
          copySaid.textContent = msg;
          say(msg);
          area.focus();
          area.select();
        };
        var onCopied = function () {
          copyBox.hidden = true;
          var msg = 'Copied ' + count(names.length, 'name') + ' for ' + entry.display + ' (one per line for batch files).';
          copySaid.textContent = msg;
          say(msg);
        };
        var execFallback = function () {
          var prevFocus = document && document.activeElement;
          var ta = null;
          var ok = false;
          try {
            if (document && document.body && typeof document.execCommand === 'function') {
              ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
              document.body.appendChild(ta); ta.focus(); ta.select();
              ok = document.execCommand('copy');
            }
          } catch (_) {
          } finally {
            if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
            try { if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
          }
          if (ok) { onCopied(); return; }
          manual();
        };
        try {
          window.navigator.clipboard.writeText(text).then(onCopied, execFallback);
        } catch (_) { execFallback(); }
      });
      return btn;
    }
    var missedTitle = isFilteredMissed
      ? ('Most missed across this filtered group (' + activeLearners.length + ' of ' + model.learners.length + ' students)')
      : 'Most missed across the group';
    add(host, el('h4', 'group-sub', missedTitle));
    add(host, plainTable(missedTitle, ['Item', 'Students', 'Misses', 'Common wrong answer'],
      list.slice(0, 10).map(function (entry) {
        return [entry.display, [entry.students + ' of ' + activeLearners.length, namesOf(entry), copyNamesBtn(entry)], String(entry.misses), topWrongText(entry)];
      }), 'narrow'));
    add(host, el('p', 'hint', 'Under each count are the students who missed it, by the names in their files. Use them to form a small group.'), copySaid, copyBox);

    var srList = list.filter(function (e) { return e.kind === 'sr'; }).slice(0, 6).map(function (e) { return e.display; });
    var srModes = [];
    list.forEach(function (e) {
      if (e.kind.indexOf('sr_mode:') === 0) {
        var modeId = e.kind.slice(8);
        if (modeId && srModes.indexOf(modeId) < 0 && srModes.length < 2) srModes.push(modeId);
      }
    });
    var vocabList = list.filter(function (e) { return e.kind === 'vocab'; }).slice(0, 12).map(function (e) { return e.display; });
    var mazeList = list.filter(function (e) { return e.kind === 'maze'; }).slice(0, 12).map(function (e) { return e.display; });
    var groupVocabAll = mergeWordLists(vocabList, mazeList, 12);
    var wsList = list.filter(function (e) { return e.kind === 'ws'; }).slice(0, 12).map(function (e) { return e.display; });
    var mathList = list.filter(function (e) { return e.kind === 'math'; }).slice(0, 12).map(function (e) { return e.display; });
    var hasQd = list.some(function (e) { return e.kind === 'qd'; });
    var hasMn = list.some(function (e) { return e.kind === 'mn'; });
    var hasManip = list.some(function (e) { return e.kind === 'manip'; });
    var hasStem = list.some(function (e) { return e.kind === 'stem'; });
    var hasLife = list.some(function (e) { return e.kind === 'life'; });
    var hasChoice = list.some(function (e) { return e.kind === 'choice'; });

    var groupLinks = [];
    if (srList.length || srModes.length) {
      if (srList.length) {
        groupLinks.push(navButton('Practice group missed symbols in Quick Naming', 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(srList.join(','))));
        var grpSrScript = navButton('Teacher script: group missed symbols', 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(srList.join(',')) + '&script=1');
        grpSrScript.setAttribute('data-sr-script', '1');
        groupLinks.push(grpSrScript);
      }
      srModes.forEach(function (modeId) {
        groupLinks.push(navButton('Practice group ' + srModeLabel(modeId) + ' in Quick Naming', 'packets-symbol-runner.html#mode=' + encodeURIComponent(modeId)));
      });
    }
    if (groupVocabAll.length) {
      var groupVocabLabel = (!vocabList.length && mazeList.length)
        ? 'Practice group missed Maze words in Vocabulary'
        : 'Practice group missed words in Vocabulary';
      groupLinks.push(navButton(groupVocabLabel, 'packets-vocab.html#rehearse=' + encodeURIComponent(groupVocabAll.join(','))));
      var grpVocScript = navButton('Teacher script: group missed vocabulary', 'packets-vocab.html#rehearse=' + encodeURIComponent(groupVocabAll.join(',')) + '&script=1');
      grpVocScript.setAttribute('data-vocab-script', '1');
      groupLinks.push(grpVocScript);
    }
    if (wsList.length) {
      groupLinks.push(navButton('Practice group missed words in Phonics & Sounds', 'packets-make.html#rehearse=' + encodeURIComponent(wsList.join(','))));
      var grpTeachWords = navButton('Teach & blend group missed words', 'packets-make.html#rehearse=' + encodeURIComponent(wsList.join(',')) + '&teach=words');
      grpTeachWords.setAttribute('data-group-teach-words', '1');
      groupLinks.push(grpTeachWords);
      var grpSingleWs = wsList.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(String(w || '').trim()); }).slice(0, 12);
      if (grpSingleWs.length) {
        var grpWsNames = [];
        list.filter(function (e) { return e.kind === 'ws'; }).forEach(function (e) {
          sortedNames(e).forEach(function (n) {
            if (n && grpWsNames.indexOf(n) < 0 && grpWsNames.length < 6) grpWsNames.push(n);
          });
        });
        var grpWsLearnerQ = grpWsNames.length ? ('&learners=' + encodeURIComponent(grpWsNames.join(','))) : '';
        groupLinks.push(navButton('Teach group 1-sound-swap chain', 'packets-chain-teach.html#words=' + encodeURIComponent(grpSingleWs.join(',')) + grpWsLearnerQ + '&from=results'));
        groupLinks.push(navButton('Teach group Elkonin sound-box dictation', 'packets-spelling-teach.html#words=' + encodeURIComponent(grpSingleWs.join(',')) + grpWsLearnerQ + '&from=results'));
      }
    }
    var groupWordCards = mergeWordLists(groupVocabAll, wsList, 24);
    if (groupWordCards.length) {
      groupLinks.push(navButton('Open group missed words in Present & print word cards', 'packets-present-export.html#words=' + encodeURIComponent(groupWordCards.join(','))));
      var grpWcScript = navButton('Teacher script: group word-card drill', 'packets-present-export.html#words=' + encodeURIComponent(groupWordCards.join(',')) + '&script=1');
      grpWcScript.setAttribute('data-word-cards-script', '1');
      groupLinks.push(grpWcScript);
    }
    if (mathList.length) {
      var groupKnown = [];
      Object.keys(mathEverMastered).forEach(function (k) {
        if (groupKnown.length >= 8 || mathAnyMissed[k]) return;
        groupKnown.push(mathEverMastered[k].text);
      });
      var mathGroupHref = 'packets-math-practice.html#rehearse=' + encodeURIComponent(mathList.join(',')) + (groupKnown.length >= 3 ? '&known=' + encodeURIComponent(groupKnown.join(',')) : '');
      // 2026-11-17: the maker's own name ("Make math fact practice"), not "Math Facts".
      groupLinks.push(navButton('Practice group missed facts in Math fact practice', mathGroupHref));
      groupLinks.push(navButton('Open group Math Fact Teacher script', mathGroupHref + '&script=1'));
      var gMental = mentalMathFlags(mathList);
      if (gMental.make10) groupLinks.push(navButton('Practice group make-10 partners in Quick Naming', 'packets-symbol-runner.html#mode=math_make_10'));
      if (gMental.doubles) groupLinks.push(navButton('Practice group doubles facts in Quick Naming', 'packets-symbol-runner.html#mode=math_doubles'));
      if (gMental.mult2510) groupLinks.push(navButton('Practice group 2s, 5s, and 10s in Quick Naming', 'packets-symbol-runner.html#mode=math_mult_2_5_10'));
      if (gMental.squares) groupLinks.push(navButton('Practice group multiplication squares in Quick Naming', 'packets-symbol-runner.html#mode=math_squares'));
    }
    if (hasQd || hasMn) {
      if (hasQd) {
        groupLinks.push(navButton('Practice group number comparison in Quick Naming', 'packets-symbol-runner.html#mode=number_size_stroop'));
        groupLinks.push(navButton('Practice group place value in Visual Math Manipulatives', 'packets-manipulatives.html#activity=manip_base_ten&starter=b10_place_value_g2&script=1'));
      }
      if (hasMn) {
        groupLinks.push(navButton('Practice group teen and decade numbers in Quick Naming', 'packets-symbol-runner.html#mode=digits_teen_decade'));
        groupLinks.push(navButton('Practice group number line in Visual Math Manipulatives', 'packets-manipulatives.html#activity=manip_number_line&starter=nl_add_sub_g2&script=1'));
      }
    }
    if (hasManip) {
      var topGroupManip = Object.keys(groupManipCounts).sort(function (a, b) { return (groupManipCounts[b] - groupManipCounts[a]) || (a < b ? -1 : 1); })[0] || '';
      var groupManipHref = topGroupManip ? ('packets-manipulatives.html#activity=' + encodeURIComponent(topGroupManip) + '&script=1') : 'packets-manipulatives.html';
      groupLinks.push(navButton('Practice group missed items in Visual Math Manipulatives', groupManipHref));
    }
    if (hasStem) {
      var topGroupStem = Object.keys(groupStemCounts).sort(function (a, b) { return (groupStemCounts[b] - groupStemCounts[a]) || (a < b ? -1 : 1); })[0] || '';
      var groupStemHref = topGroupStem ? ('packets-stem-lab.html#activity=' + encodeURIComponent(topGroupStem) + '&script=1') : 'packets-stem-lab.html';
      groupLinks.push(navButton('Practice group missed items in STEM Labs', groupStemHref));
    }
    if (hasLife) {
      var topGroupLife = Object.keys(groupLifeCounts).sort(function (a, b) { return (groupLifeCounts[b] - groupLifeCounts[a]) || (a < b ? -1 : 1); })[0] || '';
      var groupLifeHref = topGroupLife ? ('packets-life-skills.html#activity=' + encodeURIComponent(topGroupLife) + '&script=1') : 'packets-life-skills.html';
      groupLinks.push(navButton('Practice group missed scenarios in Life Skills & Transition', groupLifeHref));
    }
    if (hasChoice) {
      var grpChoiceLearners = [];
      activeLearners.forEach(function (lrn) {
        if (lrn && lrn.label && lrn.label !== reader.NO_NAME && grpChoiceLearners.indexOf(lrn.label) < 0 && grpChoiceLearners.length < 12) {
          grpChoiceLearners.push(lrn.label);
        }
      });
      var grpChoiceQ = (grpChoiceLearners.length ? ('&learners=' + encodeURIComponent(grpChoiceLearners.join(','))) : '') + '&from=results';
      groupLinks.push(navButton('Practice group missed items in Choice, Sort & Write', 'packets-choice.html' + (grpChoiceLearners.length ? ('#learners=' + encodeURIComponent(grpChoiceLearners.join(',')) + '&from=results') : '#from=results')));
      groupLinks.push(navButton('Open K–12 Structured Writing Studio', 'packets-choice.html#mode=writing' + grpChoiceQ));
    }
    var groupStorySessions = [];
    activeLearners.forEach(function (lrn) {
      if (lrn && Array.isArray(lrn.sessions)) lrn.sessions.forEach(function (sess) { groupStorySessions.push(sess); });
    });
    var grpStoryTrailBtn = storyTrailReteachLink(groupStorySessions, 'group');
    if (grpStoryTrailBtn) groupLinks.push(grpStoryTrailBtn);
    function buildGroupTriageLink(huddleRepArg) {
      function triageActivityForStation(stKey) {
        var k = String(stKey || '').toLowerCase();
        if (k === 'math_facts') return 'math_ccc';
        if (k.indexOf('routine:') === 0) return 'math_visual_routine';
        if (k === 'math_studio_help') return 'math_studio_worksheet';
        if (k.indexOf('misc:manip_fraction_bars:') === 0) return 'manip_fraction_bars';
        if (k.indexOf('misc:manip_base_ten:') === 0 || k === 'math_check:regrouping_tens' || k === 'math_check:regrouping_multi_column' || k === 'math_check:smaller_from_larger_sub' || k === 'math_check:place_value_align' || k === 'math_check:qd_digit_reversal' || k === 'math_check:qd_same_tens_ones') return 'manip_base_ten';
        if (k.indexOf('misc:manip_area_model:') === 0 || k === 'math_check:partial_product_zero_drop' || k === 'math_check:division_mixup') return 'manip_area_model';
        if (k.indexOf('misc:manip_clock:') === 0 || k.indexOf('misc:life_calendar:') === 0 || k.indexOf('misc:life_transit:') === 0) return 'manip_clock';
        if (k.indexOf('misc:manip_balance_scale:') === 0 || k === 'math_check:relational_equals' || k === 'math_check:subtraction_missing_inversion') return 'manip_balance_scale';
        if (k.indexOf('misc:manip_number_line:') === 0 || k === 'math_check:negative_sign_flip' || k === 'math_check:off_by_one' || k === 'math_check:qd_close_magnitude' || k === 'math_check:qd_position_bias') return 'manip_number_line';
        if (k === 'math_check:fraction_decimal_error') return 'manip_fraction_bars';
        if (k === 'word_problem_schemas') return 'math_studio_worksheet';
        if (k === 'vocab_teach') return 'vocab_meaning';
        if (k === 'literacy_scaffolds') return 'spelling_bee';
        if (k === 'maze_context') return 'maze';
        if (k === 'comp:echoread' || k === 'comp:evidencejump' || k.indexOf('read_along_comp:') === 0) return 'read_along';
        if (k === 'comp:sentence_routine' || k === 'comp:diag_seq_anchor') return 'tiered_writing';
        return '';
      }
      var fallbackMap = {
        manipulation: ['reading-phonics', 'single-sound-swap'],
        blending: ['reading-phonics', 'sound-blending'],
        counting: ['reading-phonics', 'sound-blending'],
        isolation: ['reading-phonics', 'sound-blending'],
        segmentation: ['reading-phonics', 'sound-blending'],
        spelling_bee: ['reading-phonics', 'encoding-dictation'],
        orthography: ['reading-phonics', 'encoding-dictation'],
        vocab_meaning: ['vocab-writing', 'word-meaning'],
        tiered_writing: ['vocab-writing', 'short-sentences'],
        read_along: ['fluency-comp', 'choppy-reading'],
        maze: ['fluency-comp', 'comprehension-drift'],
        orf: ['fluency-comp', 'choppy-reading'],
        nwf: ['reading-phonics', 'sound-blending'],
        math_ccc: ['math', 'math-facts-slow'],
        math_rehearsal: ['math', 'math-facts-slow'],
        math_computation: ['math', 'math-facts-slow'],
        math_fluency: ['math', 'math-facts-slow'],
        missing_number: ['math', 'equations-balance'],
        quantity_discrimination: ['math', 'regrouping-place-value'],
        manip_base_ten: ['math', 'regrouping-place-value'],
        manip_fraction_bars: ['math', 'fractions-compare'],
        manip_number_line: ['math', 'number-line-integers'],
        manip_area_model: ['math', 'multi-digit-multiply'],
        manip_balance_scale: ['math', 'equations-balance'],
        manip_balance: ['math', 'equations-balance'],
        manip_clock: ['math', 'clocks-elapsed-time'],
        math_studio_worksheet: ['math', 'word-problems-schemas'],
        math_studio_check: ['math', 'regrouping-place-value'],
        math_visual_routine: ['math', 'fractions-compare'],
        math_visual_practice: ['math', 'regrouping-place-value'],
        math_placement_item: ['math', 'equations-balance'],
        math_placement_summary: ['math', 'equations-balance'],
        math_sec_rational: ['math', 'number-line-integers'],
        math_sec_algebra: ['math', 'equations-balance'],
        math_sec_geometry: ['math', 'multi-digit-multiply'],
        word_problem: ['math', 'word-problems-schemas']
      };
      var topSt = huddleRepArg && huddleRepArg.stations && huddleRepArg.stations.length ? huddleRepArg.stations[0] : null;
      var domAct = topSt ? triageActivityForStation(topSt.key) : '';
      var domLearners = (topSt && Array.isArray(topSt.students) && topSt.students.length) ? topSt.students.slice(0, 6) : [];
      if (!domAct && state.sessions && state.sessions.length) {
        var counts = Object.create(null);
        state.sessions.forEach(function (s) {
          if (s && Array.isArray(s.items)) {
            s.items.forEach(function (it) {
              var ia = String((it && it.activity) || '').toLowerCase();
              if (ia && Object.prototype.hasOwnProperty.call(fallbackMap, ia)) counts[ia] = (counts[ia] || 0) + (it.correct === false ? 3 : 1);
            });
          }
          var act = String((s && s.activity) || (s && s.summary && s.summary.activity) || '').toLowerCase();
          if (act && Object.prototype.hasOwnProperty.call(fallbackMap, act)) counts[act] = (counts[act] || 0) + 1;
        });
        var best = '';
        Object.keys(counts).forEach(function (a) { if (!best || counts[a] > counts[best]) best = a; });
        domAct = best;
      }
      var trHref = 'packets-lesson-block.html#triage';
      var trApi = typeof window !== 'undefined' && window.AlloPacketDiTriage;
      if (domAct && trApi && typeof trApi.recommendFromActivity === 'function') {
        var mapped = trApi.recommendFromActivity(domAct, { learners: domLearners });
        if (mapped && mapped.href) trHref = mapped.href;
      } else if (domAct && Object.prototype.hasOwnProperty.call(fallbackMap, domAct)) {
        var pair = fallbackMap[domAct];
        trHref = 'packets-lesson-block.html#triage&area=' + encodeURIComponent(pair[0]) + '&signal=' + encodeURIComponent(pair[1])
          + (domLearners.length ? ('&learners=' + encodeURIComponent(domLearners.join(','))) : '');
      }
      var trBtn = navButton('3-step Pathway Triage', trHref);
      trBtn.setAttribute('data-group-pathway-triage', '1');
      return trBtn;
    }
    var huddleRep = typeof reader.smallGroupDiHuddleReport === 'function' ? reader.smallGroupDiHuddleReport(activeLearners, state.openMarks) : null;
    if (!(huddleRep && huddleRep.hasData)) {
      groupLinks.push(buildGroupTriageLink(huddleRep));
    }
    add(host, nextPracticeCard(groupLinks));
    if (huddleRep && huddleRep.hasData) {
      var huddleBtn = button('btn btn-small no-print', 'Open small-group DI huddle script (' + huddleRep.stations.length + (huddleRep.stations.length === 1 ? ' station' : ' stations') + ')');
      huddleBtn.setAttribute('data-group-di-huddle', '1');
      huddleBtn.addEventListener('click', function () {
        var stItems = huddleRep.stations.map(function (st) {
          return {
            primary: st.domain + ': ' + st.title,
            secondary: 'Students: ' + st.students.join(', ') + (st.items.length ? (' \u00b7 Targets: ' + st.items.slice(0, 5).join(', ')) : '') + ' \u00b7 Cue: ' + st.cue,
            href: st.href || '',
            hrefLabel: 'Open station',
          };
        });
        var huddleSpec = {
          kind: 'custom_di_script',
          scriptTitle: 'Small-group DI huddle script',
          packetTitle: 'Small-Group Intervention Huddle (' + today() + ')',
          subtitle: huddleRep.stations.length + (huddleRep.stations.length === 1 ? ' focus station' : ' focus stations') + ' \u00b7 ' + activeLearners.length + ' students',
          objective: 'Run a 10-minute targeted small-group re-teaching huddle using the top missed patterns and student code names from this group.',
          parallelDemo: 'Start each station with a 60-second I-Do parallel model targeting that group\'s shared error pattern before guided practice.',
          demoSay: 'Call students by station group, model once cleanly, guide 1 trial together, then check independence before releasing to practice.',
          items: stItems,
          misconceptions: huddleRep.stations.slice(0, 5).map(function (st) { return [st.domain + ' (' + st.students.join(', ') + ')', st.cue]; }),
          closeSay: 'Mark + or \u2212 on each station above and carry any repeated misses into tomorrow\'s warm-up.',
        };
        var fallbackDl = function () {
          var escH = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
          var rowsH = stItems.map(function (it, idx) {
            return '<li><strong>' + (idx + 1) + '. ' + escH(it.primary) + '</strong><br><span>' + escH(it.secondary) + '</span> <code>[ + ] [ \u2212 ]</code></li>';
          }).join('\n');
          var htmlH = '<!doctype html><html lang="en"' + printableCvdAttrs(cvdOn) + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'"><meta name="referrer" content="no-referrer"><title>Small-Group DI Huddle Script</title><style>:root{color-scheme:light}body{font-family:system-ui,Arial,sans-serif;color:#000;background:#fff;padding:14px;font-size:13px}li{margin:8px 0}.di-paper-log{border:1px solid #444;border-radius:6px;padding:6px 9px;margin:10px 0 4px;font-size:12px;break-inside:avoid}' + printableA11yCss(cvdOn) + '@media (forced-colors:active){body,.di-paper-log{background:Canvas;color:CanvasText;border-color:CanvasText}}@media print{body{padding:0;color:#000;background:#fff}.di-paper-log{border-color:#000}}</style></head><body><main><h1>Small-Group DI Huddle Script</h1><ol>' + rowsH + '</ol><div class="di-paper-log" data-di-paper-log="1"><p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Group / code: ________________ &nbsp; Got it (+): ____ / ____</p><p>Ask again next session: ___________________________________________________________</p></div></main></body></html>';
          saveFile('small-group-di-huddle__' + today() + '.html', htmlH, 'text/html;charset=utf-8');
        };
        if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openCustomDiScript === 'function') {
          window.AlloPacketPrintCards.openCustomDiScript(huddleSpec);
        } else if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.ensurePrintCards === 'function') {
          window.AlloPacketHandoff.ensurePrintCards(doc, window).then(function (pc) {
            if (pc && typeof pc.openCustomDiScript === 'function') pc.openCustomDiScript(huddleSpec);
            else fallbackDl();
          }).catch(fallbackDl);
        } else {
          fallbackDl();
        }
      });
      var huddleRow = el('p', 'row no-print');
      add(huddleRow, huddleBtn);
      if (typeof reader.smallGroupDiHuddleHtml === 'function') {
        var huddleDlBtn = button('btn btn-small no-print', 'Download 1-page DI huddle (.html)');
        huddleDlBtn.setAttribute('data-group-di-huddle-dl', '1');
        huddleDlBtn.addEventListener('click', function () {
          var htmlH = reader.smallGroupDiHuddleHtml(activeLearners, { date: today(), openMarks: state.openMarks });
          if (htmlH) {
            saveFile('small-group-di-huddle__' + today() + '.html', htmlH, 'text/html;charset=utf-8');
            say('Downloaded 1-page small-group DI huddle sheet.');
          }
        });
        add(huddleRow, huddleDlBtn);
      }
      if (typeof reader.smallGroupDiHuddleText === 'function') {
        var huddleCopyBtn = button('btn btn-small no-print', 'Copy huddle plan');
        huddleCopyBtn.setAttribute('data-group-di-huddle-copy', '1');
        huddleCopyBtn.addEventListener('click', function () {
          var txtH = reader.smallGroupDiHuddleText(activeLearners, { openMarks: state.openMarks });
          if (!txtH) return;
          if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            window.navigator.clipboard.writeText(txtH).then(
              function () { say('Copied small-group DI huddle plan.'); },
              function () { say('Copy unavailable in this browser; use Download 1-page DI huddle.'); }
            );
          } else {
            say('Copy unavailable in this browser; use Download 1-page DI huddle.');
          }
        });
        add(huddleRow, huddleCopyBtn);
      }
      if (typeof reader.smallGroupDiHuddleCsv === 'function') {
        var huddleCsvBtn = button('btn btn-small no-print', 'Download DI huddle (.csv)');
        huddleCsvBtn.setAttribute('data-group-di-huddle-csv', '1');
        huddleCsvBtn.addEventListener('click', function () {
          var csvH = reader.smallGroupDiHuddleCsv(activeLearners, { openMarks: state.openMarks });
          if (csvH) {
            saveFile('small-group-di-huddle__' + today() + '.csv', csvH, 'text/csv;charset=utf-8');
            say('Downloaded small-group DI huddle spreadsheet.');
          }
        });
        add(huddleRow, huddleCsvBtn);
      }
      if (typeof reader.smallGroupWeekPlanJson === 'function') {
        var weekPlanBtn = button('btn btn-small no-print', 'Download weekly rotation (.json)');
        weekPlanBtn.setAttribute('data-group-week-plan-json', '1');
        weekPlanBtn.addEventListener('click', function () {
          var wkJson = reader.smallGroupWeekPlanJson(activeLearners, { openMarks: state.openMarks });
          if (wkJson) {
            saveFile('small-group-weekly-rotation__' + today() + '.json', wkJson, 'application/json;charset=utf-8');
            say('Downloaded weekly small-group rotation JSON for Weekly Rotation Planner.');
          }
        });
        add(huddleRow, weekPlanBtn);
      }
      if (typeof reader.smallGroupLessonBlockHref === 'function') {
        var lbHref = reader.smallGroupLessonBlockHref(activeLearners, { openMarks: state.openMarks });
        if (lbHref) {
          var lbBtn = navButton('Launch live Lesson Block', lbHref);
          lbBtn.setAttribute('data-group-lesson-block-launch', '1');
          add(huddleRow, lbBtn);
        }
      }
      if (typeof reader.smallGroupOfflineQuizHref === 'function') {
        var oqHref = reader.smallGroupOfflineQuizHref(activeLearners, { openMarks: state.openMarks });
        if (oqHref) {
          var oqBtn = navButton('Build offline / paper exit ticket', oqHref);
          oqBtn.setAttribute('data-group-offline-quiz', '1');
          add(huddleRow, oqBtn);
        }
      }
      add(huddleRow, buildGroupTriageLink(huddleRep));
      if (typeof reader.persistenceBriefHtml === 'function' && huddleRep.persistentTargets && huddleRep.persistentTargets.length) {
        var persBriefBtn = button('btn btn-small no-print', 'Download persistence brief (.html)');
        persBriefBtn.setAttribute('data-group-persistence-brief', '1');
        persBriefBtn.addEventListener('click', function () {
          var briefHtml = reader.persistenceBriefHtml(activeLearners, { date: today(), openMarks: state.openMarks });
          if (briefHtml) {
            saveFile('multi-date-persistence-brief__' + today() + '.html', briefHtml, 'text/html;charset=utf-8');
            say('Downloaded 1-page multi-date persistence intervention brief.');
          }
        });
        add(huddleRow, persBriefBtn);
        if (typeof reader.persistenceBriefText === 'function') {
          var persCopyBtn = button('btn btn-small no-print', 'Copy persistence brief');
          persCopyBtn.setAttribute('data-group-persistence-copy', '1');
          persCopyBtn.addEventListener('click', function () {
            var briefTxt = reader.persistenceBriefText(activeLearners, { openMarks: state.openMarks });
            if (!briefTxt) return;
            if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
              window.navigator.clipboard.writeText(briefTxt).then(
                function () { say('Copied multi-date persistence intervention brief.'); },
                function () { say('Copy unavailable in this browser; use Download persistence brief.'); }
              );
            } else {
              say('Copy unavailable in this browser; use Download persistence brief.');
            }
          });
          add(huddleRow, persCopyBtn);
        }
      }
      add(host, huddleRow);
      var huddleFold = el('details', 'help-needed-section no-print');
      huddleFold.setAttribute('data-group-di-huddle-card', '1');
      add(huddleFold, el('summary', '', 'Preview small-group DI stations (' + huddleRep.stations.length + (huddleRep.stations.length === 1 ? ' station' : ' stations') + ')'));
      var hTbl = el('table', 'plain-table');
      add(hTbl, el('caption', 'sr-only', 'Small-group lesson stations'));
      var hThead = el('thead', '');
      var hHeadRow = el('tr', '');
      ['Station', 'Students', 'Targets', 'Action'].forEach(function (col) { var th = el('th', '', col); th.scope = 'col'; add(hHeadRow, th); });
      add(hThead, hHeadRow);
      add(hTbl, hThead);
      var hTbody = el('tbody', '');
      huddleRep.stations.forEach(function (st) {
        var tr = el('tr', '');
        tr.setAttribute('data-huddle-preview-station', st.key || '');
        var tdTitle = el('th', '');
        tdTitle.scope = 'row';
        add(tdTitle, el('strong', '', st.domain + ': '), doc.createTextNode(st.title || ''));
        var tdStudents = el('td', '', (st.students || []).join(', '));
        var tdTargets = el('td', '', (st.items || []).slice(0, 5).join(', ') || st.cue || '');
        var tdAct = el('td', '');
        var safeHref = String(st.href || '');
        if (safeHref === 'packets-maze.html#practice-mode&script=1') safeHref = 'packets-maze.html#mode=practice&script=1';
        if (/^packets-[a-z-]+\.html#[a-z]+=/.test(safeHref)) {
          var openStBtn = navButton('Open station', safeHref);
          openStBtn.setAttribute('data-huddle-open-station', st.key || '');
          add(tdAct, openStBtn);
        }
        var hProbsQ = (st.items && st.items.length) ? ('&problems=' + encodeURIComponent(st.items.slice(0, 8).join('\n'))) : '';
        if (st.key === 'math_facts' && st.items && st.items.length) {
          var hLiveHref = 'packets-math-teach.html#rehearse=' + encodeURIComponent(st.items.slice(0, 8).join(','))
            + (st.students && st.students.length ? ('&learners=' + encodeURIComponent(st.students.slice(0, 6).join(','))) : '')
            + '&from=results';
          var hLiveBtn = navButton('Teach facts live', hLiveHref);
          hLiveBtn.setAttribute('data-huddle-teach-live', 'math_facts');
          add(tdAct, doc.createTextNode(' '), hLiveBtn);
        } else if (String(st.key || '').indexOf('misc:manip_fraction_bars:') === 0 && st.students && st.students.length) {
          var hFracBtn = navButton('Teach fractions live', 'packets-fraction-teach.html#learners=' + encodeURIComponent(st.students.slice(0, 6).join(',')) + hProbsQ + '&from=results');
          hFracBtn.setAttribute('data-huddle-teach-live', 'fractions');
          add(tdAct, doc.createTextNode(' '), hFracBtn);
        } else if ((String(st.key || '').indexOf('misc:manip_base_ten:') === 0 || st.key === 'math_check:regrouping_tens' || st.key === 'math_check:place_value_align') && st.students && st.students.length) {
          var hPvBtn = navButton('Teach place value live', 'packets-place-value-teach.html#learners=' + encodeURIComponent(st.students.slice(0, 6).join(',')) + hProbsQ + '&from=results');
          hPvBtn.setAttribute('data-huddle-teach-live', 'place_value');
          add(tdAct, doc.createTextNode(' '), hPvBtn);
        } else if (String(st.key || '').indexOf('misc:manip_area_model:') === 0 && st.students && st.students.length) {
          var hAmBtn = navButton('Teach area model live', 'packets-area-model-teach.html#learners=' + encodeURIComponent(st.students.slice(0, 6).join(',')) + hProbsQ + '&from=results');
          hAmBtn.setAttribute('data-huddle-teach-live', 'area_model');
          add(tdAct, doc.createTextNode(' '), hAmBtn);
        } else if ((String(st.key || '').indexOf('misc:manip_clock:') === 0 || String(st.key || '').indexOf('misc:life_calendar:') === 0 || String(st.key || '').indexOf('misc:life_transit:') === 0) && st.students && st.students.length) {
          var hTmBtn = navButton('Teach time live', 'packets-time-teach.html#learners=' + encodeURIComponent(st.students.slice(0, 6).join(',')) + hProbsQ + '&from=results');
          hTmBtn.setAttribute('data-huddle-teach-live', 'time');
          add(tdAct, doc.createTextNode(' '), hTmBtn);
        } else if (String(st.key || '').indexOf('misc:manip_balance_scale:') === 0 && st.students && st.students.length) {
          var hBsBtn = navButton('Teach equations live', 'packets-balance-teach.html#learners=' + encodeURIComponent(st.students.slice(0, 6).join(',')) + hProbsQ + '&from=results');
          hBsBtn.setAttribute('data-huddle-teach-live', 'balance');
          add(tdAct, doc.createTextNode(' '), hBsBtn);
        } else if (String(st.key || '').indexOf('misc:manip_number_line:') === 0 && st.students && st.students.length) {
          var hNlBtn = navButton('Teach number line live', 'packets-number-line-teach.html#learners=' + encodeURIComponent(st.students.slice(0, 6).join(',')) + hProbsQ + '&from=results');
          hNlBtn.setAttribute('data-huddle-teach-live', 'number_line');
          add(tdAct, doc.createTextNode(' '), hNlBtn);
        } else if (st.key === 'word_problem_schemas' && st.students && st.students.length) {
          var hWpBtn = navButton('Teach word problems live', 'packets-word-problem-teach.html#learners=' + encodeURIComponent(st.students.slice(0, 6).join(',')) + hProbsQ + '&from=results');
          hWpBtn.setAttribute('data-huddle-teach-live', 'word_problems');
          add(tdAct, doc.createTextNode(' '), hWpBtn);
        } else if (st.key === 'vocab_teach' && st.items && st.items.length) {
          var hVocHref = 'packets-vocab-teach.html#words=' + encodeURIComponent(st.items.slice(0, 12).join(','))
            + (st.students && st.students.length ? ('&learners=' + encodeURIComponent(st.students.slice(0, 6).join(','))) : '');
          var hVocBtn = navButton('Teach vocab live', hVocHref);
          hVocBtn.setAttribute('data-huddle-teach-live', 'vocab');
          add(tdAct, doc.createTextNode(' '), hVocBtn);
        } else if (st.key === 'literacy_scaffolds' && st.items && st.items.length) {
          var hSpHref = 'packets-spelling-teach.html#words=' + encodeURIComponent(st.items.slice(0, 12).join(','))
            + (st.students && st.students.length ? ('&learners=' + encodeURIComponent(st.students.slice(0, 6).join(','))) : '');
          var hSpBtn = navButton('Teach spelling live', hSpHref);
          hSpBtn.setAttribute('data-huddle-teach-live', 'spelling');
          add(tdAct, doc.createTextNode(' '), hSpBtn);
          var hMoHref = 'packets-morphology-teach.html#words=' + encodeURIComponent(st.items.slice(0, 12).join(','))
            + (st.students && st.students.length ? ('&learners=' + encodeURIComponent(st.students.slice(0, 6).join(','))) : '');
          var hMoBtn = navButton('Peel morphemes live', hMoHref);
          hMoBtn.setAttribute('data-huddle-teach-live', 'morphology');
          add(tdAct, doc.createTextNode(' '), hMoBtn);
        } else if ((st.key === 'comp:echoread' || st.key === 'comp:evidencejump' || String(st.key || '').indexOf('read_along_comp:') === 0 || st.key === 'maze_context') && st.students && st.students.length) {
          var hFlBtn = navButton('Teach fluency live', 'packets-fluency-teach.html#learners=' + encodeURIComponent(st.students.slice(0, 6).join(',')));
          hFlBtn.setAttribute('data-huddle-teach-live', 'fluency');
          add(tdAct, doc.createTextNode(' '), hFlBtn);
        } else if ((st.key === 'comp:sentence_routine' || st.key === 'comp:diag_seq_anchor') && st.students && st.students.length) {
          var hSeBtn = navButton('Teach sentences live', 'packets-sentence-teach.html#learners=' + encodeURIComponent(st.students.slice(0, 6).join(',')));
          hSeBtn.setAttribute('data-huddle-teach-live', 'sentence');
          add(tdAct, doc.createTextNode(' '), hSeBtn);
        }
        add(tr, tdTitle, tdStudents, tdTargets, tdAct);
        add(hTbody, tr);
      });
      add(hTbl, hTbody);
      var hScroll = scrollBox();
      hScroll.setAttribute('aria-label', 'Small-group lesson stations');
      add(huddleFold, add(hScroll, hTbl));
      add(host, huddleFold);
    }
  }

  function drawGroupTables() {
    var host = $('group-table');
    host.textContent = '';
    var tables = groupColumns();
    var shown = filteredLearners();
    var q = String(state.groupQuery || '').trim();
    var countEl = $('group-filter-count');
    if (countEl) {
      countEl.textContent = q ? (shown.length ? 'Showing ' + shown.length + ' of ' + model.learners.length + ' students.' : 'No students match "' + q + '".') : '';
    }
    var hasTickets = addTicketReview(host, shown);
    addQuizItemAnalysis(host, shown);
    // Results in which nothing is scored (a read-along, Letter Trace alone): say so; an empty space reads as a fault.
    var hasTyping = shown.some(function (learner) { return (learner.sessions || []).some(isTypingSession); });
    if (!tables.length && !hasTickets && !hasTyping && shown.length) add(host, el('p', 'group-none', 'Nothing in these results is scored: they are practice that is never scored, such as a read-along. Choose One student to see what each student did.'));
    else if (q && !shown.length) add(host, el('p', 'hint', 'No students match "' + q + '". Clear the search box to show all ' + model.learners.length + ' students.'));
    else tables.forEach(function (spec, n) {
      var sort = state.sort[spec.id];
      var title = el('h4', 'group-sub', spec.title);
      title.id = 'group-' + spec.id + '-title';
      var table = el('table', 'data data-group-table');
      add(table, el('caption', 'sr-only', spec.title + '. One row for each student. Press a column heading to sort by it.'));
      var headRow = el('tr');
      spec.columns.forEach(function (column) {
        var th = el('th');
        th.scope = 'col';
        var on = sort.by === column.id;
        th.setAttribute('aria-sort', on ? (sort.down ? 'descending' : 'ascending') : 'none');
        var sorter = button('sort');
        sorter.setAttribute('data-sort', column.id);
        sorter.setAttribute('data-table', spec.id);
        add(sorter, el('span', 'sort-name', column.label), column.sub ? el('span', 'sort-sub', column.sub) : null);
        sorter.addEventListener('click', function () {
          var next = state.sort[spec.id] = { by: column.id, down: on ? !sort.down : !!column.number };
          drawGroupTables();
          var again = Array.prototype.find.call($('group-table').querySelectorAll('.sort'), function (btn) {
            return btn.getAttribute('data-table') === spec.id && btn.getAttribute('data-sort') === column.id;
          });
          if (again) again.focus();
          say('Sorted by ' + column.label + ', ' + (column.number ? (next.down ? 'high to low' : 'low to high') : (next.down ? 'Z to A' : 'A to Z')) + '.');
        });
        headRow.appendChild(add(th, sorter));
      });
      var body = el('tbody');
      sortedLearners(spec.columns, sort, shown).forEach(function (learner) {
        var row = el('tr');
        var name = el('th');
        name.scope = 'row';
        var open = button('btn btn-text name-link', learner.label);
        open.setAttribute('aria-label', learner.label + ': show this student');
        open.addEventListener('click', function () { state.learner = learner.key; state.sessionQuery = ''; $('pick-learner').value = learner.key; state.view = 'learner'; drawView(); $('learner-title').focus(); });
        row.appendChild(add(name, open, learner.labels.length > 1 ? el('span', 'cell-sub', 'also written ' + learner.labels.filter(function (l) { return l !== learner.label; }).join(', ')) : null));
        spec.columns.forEach(function (column) {
          if (column.id === 'learner') return;
          if (column.id === 'count') { row.appendChild(el('td', 'num', String(learner.count))); return; }
          if (column.id === 'last') { row.appendChild(el('td', 'num', learner.lastDate ? showDate(learner.lastDate) : 'No date')); return; }
          var parts = column.cell(learner);
          var td = el('td', 'num');
          if (parts) parts.forEach(function (part, i) { if (part) add(td, el('span', i ? 'cell-sub' : 'cell-value', part)); });
          else add(td, el('span', 'sr-only', 'No result'));
          row.appendChild(td);
        });
        body.appendChild(row);
      });
      var scroll = scrollBox();
      scroll.setAttribute('aria-labelledby', title.id);
      // 2026-11-17: one plain sentence when a practice column puts results from different files side by side.
      var mixed = spec.id === 'practice' ? mixedStrands() : [];
      var warn = mixed.length ? el('p', 'note mixed-files', 'In ' + listWords(mixed) + ', the students\' latest results come from different files, so compare them with care.') : null;
      add(host, title, warn, add(scroll, add(table, add(el('thead'), headRow), body)),
        el('p', 'hint', spec.hint + (n === tables.length - 1 ? ' Choose a name to see that student over time.' : '')));
    });
    // 2026-11-23: a read-along is never scored, so it has no column in the tables: say where it is shown.
    if (tables.length && shown.length && state.sessions.some(function (s) { return s.mode !== 'probe' && !!s.readAlong; })) {
      add(host, el('p', 'hint group-read-along', 'A read-along is not scored, so it is not in these tables. Choose a name to see what that student read and answered.'));
    }
    measureCues();
  }

  function heatmapThemeKind() {
    var rootEl = doc && doc.documentElement;
    if (!rootEl) return 'light';
    var dt = String(rootEl.getAttribute('data-theme') || '').toLowerCase();
    var rt = String(rootEl.getAttribute('data-reading-theme') || '').toLowerCase();
    var cls = String(rootEl.className || '');
    if (dt === 'contrast' || rt === 'highcontrast' || /\btheme-contrast\b/.test(cls)) return 'contrast';
    if (dt === 'dark' || rt === 'dark' || /\b(?:dark|theme-dark)\b/.test(cls)) return 'dark';
    if (dt === 'light' || dt === 'warm' || dt === 'sepia' || dt === 'dim' || rt === 'default' || rt === 'warm' || rt === 'sepia' || rt === 'dim') return 'light';
    try {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    } catch (_) {}
    return 'light';
  }

  function styleHeatmapPill(node, bandKey) {
    if (!node) return;
    var classByBand = {
      green: 'dynamic-outcome dynamic-outcome-held heatmap-pill-green',
      yellow: 'dynamic-outcome dynamic-outcome-partly heatmap-pill-yellow',
      red: 'dynamic-outcome dynamic-outcome-not_yet heatmap-pill-red',
      gray: 'dynamic-outcome dynamic-outcome-no_followup heatmap-pill-gray',
    };
    var safeBand = own(classByBand, bandKey) ? bandKey : 'gray';
    node.className = classByBand[safeBand];
    node.setAttribute('data-heatmap-band', safeBand);
    node.setAttribute('data-cvd-cue', bandCueOf(safeBand));
    var theme = heatmapThemeKind();
    if (theme === 'contrast') {
      node.removeAttribute('data-heatmap-theme');
      return;
    }
    node.setAttribute('data-heatmap-theme', theme === 'dark' ? 'dark' : 'light');
  }

  function drawGroupHeatmap() {
    var host = $('group-heatmap');
    if (!host || !reader || typeof reader.buildClassResultsHeatmap !== 'function') return;
    host.textContent = '';
    // A drill can clear an accuracy threshold without every key being correct.
    // Only item-level checks belong in the class mastery heatmap.
    var shown = filteredLearners().map(function (learner) {
      var sessions = (learner.sessions || []).filter(function (s) { return !isTypingSession(s); });
      return Object.assign({}, learner, { sessions: sessions });
    }).filter(function (learner) { return learner.sessions.length > 0; });
    if (!shown.length) { host.hidden = true; return; }
    var stdLabels = (window.AlloPacketPlaafp && window.AlloPacketPlaafp.standards) || null;
    var heatmap = reader.buildClassResultsHeatmap(shown, {
      mode: state.heatmapMode || 'auto',
      reteachOnly: !!state.heatmapReteachOnly,
      standardLabels: stdLabels,
    });
    if (!heatmap.hasStandards && !heatmap.hasActivities) {
      host.hidden = true;
      return;
    }
    host.hidden = false;
    host.setAttribute('data-heatmap-mode', heatmap.mode);
    host.setAttribute('data-heatmap-reteach-only', String(!!heatmap.reteachOnly));

    var head = el('div', 'udl-group-head');
    var heading = el('h4', 'udl-group-title', 'Class Mastery Heatmap');
    heading.id = 'group-heatmap-title';
    add(head, heading);

    var controls = el('div', 'session-controls no-print');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Class mastery heatmap view controls');

    var modeGroup = el('div', 'session-controls-group');
    var addModeBtn = function (modeKey, label) {
      var btn = button('btn btn-small' + (heatmap.mode === modeKey ? ' is-on' : ''), label);
      btn.id = 'heatmap-mode-' + modeKey;
      btn.setAttribute('data-heatmap-mode-btn', modeKey);
      btn.setAttribute('aria-pressed', String(heatmap.mode === modeKey));
      btn.addEventListener('click', function () {
        state.heatmapMode = modeKey;
        drawGroupHeatmap();
        var nextBtn = $('heatmap-mode-' + modeKey);
        if (nextBtn) nextBtn.focus();
        say('Class mastery heatmap switched to ' + label + '.');
      });
      modeGroup.appendChild(btn);
    };
    addModeBtn('standard', 'By Standard');
    addModeBtn('activity', 'By Activity / Check');
    if (heatmap.hasQuestions) addModeBtn('question', 'By Question');
    wireRovingBar(modeGroup, 'button');

    var filterLabel = el('label', 'session-controls-group');
    var filterBox = el('input');
    filterBox.type = 'checkbox';
    filterBox.id = 'heatmap-reteach-only';
    filterBox.checked = !!state.heatmapReteachOnly;
    filterBox.addEventListener('change', function () {
      state.heatmapReteachOnly = !!filterBox.checked;
      drawGroupHeatmap();
      var again = $('heatmap-reteach-only');
      if (again) again.focus();
      say(state.heatmapReteachOnly ? 'Showing students and targets needing reteach or support only.' : 'Showing all students and targets in the heatmap.');
    });
    add(filterLabel, filterBox, el('span', '', 'Show Reteach Needs Only'));

    var copyBtn = button('btn btn-small', 'Copy Reteach Groups');
    copyBtn.id = 'heatmap-copy-reteach';
    copyBtn.setAttribute('data-heatmap-copy', '1');
    var csvBtn = button('btn btn-small', 'Download Reteach CSV');
    csvBtn.id = 'heatmap-download-reteach-csv';
    csvBtn.setAttribute('data-heatmap-csv', '1');

    add(controls, modeGroup, filterLabel, copyBtn, csvBtn);
    add(head, controls);
    add(host, head);

    var legend = el('ul', 'dynamic-parts-strip');
    legend.setAttribute('aria-label', 'Mastery band key');
    [
      ['green', '\u2713 Mastery (80%+)'],
      ['yellow', '\u25D0 Approaching (60\u201379%)'],
      ['red', '\u2715 Reteach (<60%)'],
      ['gray', '\u2014 Not yet observed'],
    ].forEach(function (pair) {
      var li = el('li');
      var pill = el('span', '', pair[1]);
      styleHeatmapPill(pill, pair[0]);
      add(li, pill);
      legend.appendChild(li);
    });
    add(host, legend);

    var copySaid = el('p', 'udl-group-copy-said', '');
    copySaid.id = 'heatmap-copy-said';
    copySaid.setAttribute('role', 'status');
    copySaid.hidden = true;
    var copyBox = el('div', 'copy-summary-wrap udl-group-copy-box');
    copyBox.id = 'heatmap-copy-box';
    copyBox.hidden = true;

    copyBtn.addEventListener('click', function () {
      var text = reader.classResultsHeatmapReteachText(heatmap);
      if (!text) return;
      var manual = function () {
        copyBox.textContent = '';
        var area = el('textarea', 'copy-summary-box');
        area.readOnly = true;
        area.rows = 6;
        area.setAttribute('aria-label', 'Reteach groups text');
        area.value = text;
        copyBox.appendChild(area);
        copyBox.hidden = false;
        copySaid.textContent = 'This browser did not let the page copy. Select all of the text below and copy it.';
        copySaid.hidden = false;
        area.focus();
        area.select();
        say(copySaid.textContent);
      };
      var onCopied = function () {
        copyBox.hidden = true;
        copySaid.textContent = heatmap.reteachRoster.length
          ? ('Copied reteach groups for ' + count(heatmap.reteachRoster.length, 'target') + ' (pseudonym codes only).')
          : 'Copied mastery note (no reteach groups needed).';
        copySaid.hidden = false;
        say(copySaid.textContent);
      };
      var execFallback = function () {
        var prevFocus = doc && doc.activeElement;
        var ta = null;
        var ok = false;
        try {
          if (doc && doc.body && typeof doc.execCommand === 'function') {
            ta = doc.createElement('textarea');
            ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
            doc.body.appendChild(ta); ta.focus(); ta.select();
            ok = doc.execCommand('copy');
          }
        } catch (_) {
        } finally {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
          try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
        }
        if (ok) { onCopied(); return; }
        manual();
      };
      try {
        if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
          window.navigator.clipboard.writeText(text).then(onCopied, execFallback);
        } else {
          execFallback();
        }
      } catch (_) { execFallback(); }
    });

    csvBtn.addEventListener('click', function () {
      var csv = reader.classResultsHeatmapReteachCsv(heatmap);
      saveFile('reteach-groups__' + today() + '.csv', csv, 'text/csv;charset=utf-8');
      copySaid.textContent = 'Saved reteach groups CSV (pseudonym codes only).';
      copySaid.hidden = false;
      say(copySaid.textContent);
    });

    if (heatmap.mode === 'standard' && !heatmap.hasStandards) {
      var emptyStd = el('p', 'hint udl-group-note', 'No standard tags (std:*) were found in these files. Standard tags are included automatically in Offline Quizzes, NGSS Exploration Sheets, and STEM Investigation Cases.');
      var switchBtn = button('btn btn-small no-print', 'Switch to By Activity / Check');
      switchBtn.addEventListener('click', function () {
        state.heatmapMode = 'activity';
        drawGroupHeatmap();
      });
      add(host, emptyStd, switchBtn, copySaid, copyBox);
      return;
    }

    if (heatmap.summaryLine) {
      var summaryNote = heatmap.reteachOnly
        ? (heatmap.summaryLine + ' Showing ' + heatmap.rows.length + ' of ' + heatmap.totalStudents + ' students and ' + heatmap.columns.length + ' of ' + heatmap.totalColumns + ' columns needing reteach or support.')
        : heatmap.summaryLine;
      add(host, el('p', 'hint udl-group-note', summaryNote));
    }

    var detailLine = el('p', 'hint udl-group-note', 'Focus or select any cell to inspect exact counts and standard details.');
    detailLine.id = 'heatmap-cell-detail';
    detailLine.setAttribute('role', 'status');
    detailLine.setAttribute('aria-live', 'polite');
    add(host, detailLine);

    if (!heatmap.rows.length || !heatmap.columns.length) {
      add(host, el('p', 'note', 'All observed students are at 80% or higher on every observed target. Uncheck Show Reteach Needs Only to view the full class grid.'));
    } else {
      var table = el('table', 'data data-small');
      table.setAttribute('data-heatmap-table', '1');
      var capMode = heatmap.mode === 'standard' ? 'standards' : (heatmap.mode === 'question' ? 'questions' : 'activities and checks');
      add(table, el('caption', 'sr-only', 'Class mastery heatmap by ' + capMode + '. ' + count(heatmap.rows.length, 'student') + ' across ' + count(heatmap.columns.length, 'column') + '. Use arrow keys or Tab to inspect cells.'));

      var thead = el('thead');
      var headRow = el('tr');
      var stTh = el('th', '', 'Student');
      stTh.scope = 'col';
      var ovTh = el('th', '', 'Overall');
      ovTh.scope = 'col';
      add(headRow, stTh, ovTh);
      heatmap.columns.forEach(function (col) {
        var th = el('th');
        th.scope = 'col';
        if (col.description) th.title = col.label + ' — ' + col.description;
        add(th, el('span', '', col.label), col.description ? el('span', 'cell-sub', col.description.slice(0, 44)) : null);
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);

      var masteryRow = el('tr');
      masteryRow.setAttribute('data-heatmap-summary-row', '1');
      var mTh = el('th', '', 'Students at 80% or higher');
      mTh.scope = 'row';
      var mCount = el('td', 'num', heatmap.rows.length + ' ' + (heatmap.rows.length === 1 ? 'student' : 'students'));
      add(masteryRow, mTh, mCount);
      heatmap.columns.forEach(function (col) {
        var td = el('td', 'num');
        var single = col.observedStudents === 1;
        var badge = el('span', '', single ? col.masteryCount + ' of 1' :
          col.classMasteryPct !== null ? (col.symbol + ' ' + col.classMasteryPct + '%') : col.symbol);
        styleHeatmapPill(badge, col.band);
        var subText = col.observedStudents > 0 ? (col.masteryCount + '/' + col.observedStudents + ' at 80%+') : 'Not observed';
        add(td, badge, single ? null : el('span', 'cell-sub', subText));
        masteryRow.appendChild(td);
      });

      var tbody = el('tbody');
      tbody.appendChild(masteryRow);
      var cellGrid = [];
      heatmap.rows.forEach(function (row, rIdx) {
        var tr = el('tr');
        var th = el('th');
        th.scope = 'row';
        var nameBtn = button('btn btn-text name-link', row.studentCode);
        nameBtn.setAttribute('aria-label', row.studentCode + ': show this student');
        nameBtn.addEventListener('click', function () {
          state.learner = row.studentKey;
          state.sessionQuery = '';
          if ($('pick-learner')) $('pick-learner').value = row.studentKey;
          state.view = 'learner';
          drawView();
          if ($('learner-title')) $('learner-title').focus();
        });
        add(th, nameBtn);
        tr.appendChild(th);

        var ovTd = el('td', 'num');
        var ovBadge = el('span', '', row.overallPct !== null ? (row.overallSymbol + ' ' + row.overallPct + '%') : row.overallSymbol);
        styleHeatmapPill(ovBadge, row.overallBand);
        ovTd.appendChild(ovBadge);
        tr.appendChild(ovTd);

        var rowBtns = [];
        row.cells.forEach(function (cell, cIdx) {
          var td = el('td', 'num');
          var cellBtn = el('button');
          cellBtn.type = 'button';
          cellBtn.textContent = cell.pct !== null ? (cell.symbol + ' ' + cell.pct + '%') : cell.symbol;
          styleHeatmapPill(cellBtn, cell.band);
          cellBtn.setAttribute('data-heatmap-cell', '1');
          cellBtn.setAttribute('data-student', row.studentCode);
          cellBtn.setAttribute('data-column', cell.columnId);
          cellBtn.setAttribute('aria-label', cell.ariaLabel);
          cellBtn.title = cell.ariaLabel;
          var colMeta = heatmap.columns[cIdx];
          var fullDetail = cell.ariaLabel + (colMeta && colMeta.description ? (' (' + colMeta.description + ')') : '') + '.';
          var announceCell = function () { detailLine.textContent = fullDetail; };
          cellBtn.addEventListener('focus', announceCell);
          cellBtn.addEventListener('click', function () { announceCell(); say(fullDetail); });
          cellBtn.addEventListener('keydown', function (ev) {
            var nr = rIdx, nc = cIdx;
            if (ev.key === 'ArrowRight') nc++;
            else if (ev.key === 'ArrowLeft') nc--;
            else if (ev.key === 'ArrowDown') nr++;
            else if (ev.key === 'ArrowUp') nr--;
            else return;
            if (nr >= 0 && nr < cellGrid.length && nc >= 0 && nc < cellGrid[nr].length) {
              ev.preventDefault();
              cellGrid[nr][nc].focus();
            }
          });
          rowBtns.push(cellBtn);
          td.appendChild(cellBtn);
          tr.appendChild(td);
        });
        cellGrid.push(rowBtns);
        tbody.appendChild(tr);
      });

      var scroll = scrollBox();
      scroll.setAttribute('aria-labelledby', heading.id);
      add(host, add(scroll, add(table, thead, tbody)));
    }

    var grid = el('div', 'udl-group-grid');

    var targetsBlock = el('div', 'udl-group-block');
    targetsBlock.id = 'heatmap-top-targets';
    add(targetsBlock, el('p', 'udl-group-sub', 'Top Reteach Targets'));
    if (!heatmap.topReteachTargets.length) {
      add(targetsBlock, el('p', 'hint', 'All observed targets are at 80% or higher in these loaded files.'));
    } else {
      var tList = el('ul', 'udl-group-list');
      heatmap.topReteachTargets.slice(0, 8).forEach(function (tgt) {
        var li = el('li');
        li.setAttribute('data-reteach-target-band', tgt.band);
        li.setAttribute('data-cvd-cue', bandCueOf(tgt.band));
        var pctTxt = tgt.classMasteryPct !== null ? (tgt.classMasteryPct + '% class mastery') : 'Not observed';
        var parts = [];
        if (tgt.reteachCount) parts.push(tgt.reteachCount + ' Reteach (<60%)');
        if (tgt.approachingCount) parts.push(tgt.approachingCount + ' Approaching (60\u201379%)');
        add(li, el('strong', '', tgt.symbol + ' ' + tgt.label), el('span', '', (tgt.description ? (' — ' + tgt.description) : '') + ' · ' + pctTxt + ' (' + parts.join(', ') + ')'));
        if (heatmap.mode === 'standard' && (tgt.band === 'red' || tgt.band === 'yellow')) {
          var stdCode = tgt.id || tgt.label;
          li.setAttribute('data-reteach-standard', stdCode);
          var links = buildReteachActionLinks(stdCode);
          if (links) add(li, links);
        }
        tList.appendChild(li);
      });
      add(targetsBlock, tList);
    }

    var rosterBlock = el('div', 'udl-group-block');
    rosterBlock.id = 'heatmap-reteach-roster';
    add(rosterBlock, el('p', 'udl-group-sub', 'Small-Group Reteach Roster (pseudonym codes)'));
    if (!heatmap.reteachRoster.length) {
      add(rosterBlock, el('p', 'hint', 'No small-group reteach roster is needed for these loaded files.'));
    } else {
      var rList = el('ul', 'udl-group-list');
      heatmap.reteachRoster.slice(0, 8).forEach(function (grp) {
        var li = el('li');
        var detailParts = [];
        if (grp.reteachStudents.length) detailParts.push('Reteach (<60%): ' + grp.reteachStudents.join(', '));
        if (grp.approachingStudents.length) detailParts.push('Approaching (60\u201379%): ' + grp.approachingStudents.join(', '));
        add(li, el('strong', '', grp.targetLabel + ': '), el('span', '', detailParts.join(' · ')));
        rList.appendChild(li);
      });
      add(rosterBlock, rList);
    }

    add(grid, targetsBlock, rosterBlock);
    add(host, grid, copySaid, copyBox, el('p', 'hint udl-group-foot', heatmap.disclaimer));
    measureCues();
  }
  function launchFollowupSpec(spec) {
    if (!followupKit || typeof followupKit.launchFollowupDraft !== 'function') {
      return Promise.reject(new Error('Follow-up handoff is not available right now.'));
    }
    return followupKit.launchFollowupDraft(spec, window.AlloPacketHandoff, { openNewTab: true });
  }
  function drawGroupFollowup() {
    var viewGroup = $('view-group');
    if (!viewGroup || !followupKit || typeof followupKit.analyzeFollowup !== 'function' || typeof followupKit.renderFollowupCard !== 'function') return;
    var host = $('group-followup');
    if (!host) {
      host = el('div', 'group-followup');
      host.id = 'group-followup';
      viewGroup.appendChild(host);
    }
    host.textContent = '';
    var shown = filteredLearners();
    if (!shown.length) { host.hidden = true; return; }
    var analysis = followupKit.analyzeFollowup({
      scope: 'group',
      learners: shown,
      totalLearners: model ? model.learners.length : shown.length,
      query: state.groupQuery || '',
    }, { reader: reader, goals: state.goals, canonKey: canonKey });
    var card = followupKit.renderFollowupCard(doc, analysis, { onLaunch: launchFollowupSpec, say: say });
    if (!card) { host.hidden = true; return; }
    host.hidden = false;
    host.appendChild(card);
  }
  var CAT_TIER_GROUPS = {
    1: { name: 'Decoding Step 1: Short vowel CVC words', acts: ['decoding', 'blending', 'mapping'] },
    2: { name: 'Decoding Step 2: Consonant digraphs and doubled endings', acts: ['decoding', 'mapping', 'orthography'] },
    3: { name: 'Decoding Step 3: Consonant blends', acts: ['blending', 'segmentation', 'decoding'] },
    4: { name: 'Decoding Step 4: Silent-e long vowels', acts: ['decoding', 'orthography', 'missing_letter'] },
    5: { name: 'Decoding Step 5: Vowel teams and r-controlled vowels', acts: ['decoding', 'orthography', 'sound_sort'] },
    6: { name: 'Decoding Step 6: Diphthongs, soft c/g, and complex spellings', acts: ['orthography', 'decoding', 'word_scramble'] },
    7: { name: 'Decoding Step 7: Two-syllable words and consonant-le', acts: ['syllable_blending', 'syllable_counting', 'decoding'] },
    8: { name: 'Decoding Step 8: Multisyllabic words and affixes', acts: ['syllable_counting', 'orthography', 'spelling_bee'] },
  };
  var SC_LEVEL_GROUPS = {
    1: { name: 'Level 1: Words and syllables', acts: ['syllable_counting', 'syllable_blending'] },
    // 2026-12-07 (round 3): every level names the activities the Sound Check itself recommends for it (LEVELS in
    // packet_sound_check_builder.js). Levels 2, 4, 5 and 6 named other activities here, so a teacher saw one list on the
    // student's Sound Check and another on this page. This page does not load that file, so
    // tests/packets_round3_results_2026_12_07.test.js compares the two tables and fails when they differ.
    2: { name: 'Level 2: Rhyme and word families', acts: ['rhyming', 'word_families'] },
    3: { name: 'Level 3: Beginning sounds', acts: ['isolation', 'sound_sort'] },
    4: { name: 'Level 4: Ending and middle sounds', acts: ['isolation', 'mapping'] },
    5: { name: 'Level 5: Blending and breaking three sounds', acts: ['blending', 'segmentation', 'counting'] },
    6: { name: 'Level 6: Consonant blends', acts: ['mapping', 'missing_letter', 'segmentation'] },
    7: { name: 'Level 7: Sound swaps and vowel changes', acts: ['isolation', 'segmentation', 'blending'] },
  };

  function drawGroupReadingActionPlan() {
    var host = $('group-reading-action-plan');
    if (!host || !reader || typeof reader.buildReadingActionPlan !== 'function') return;
    host.textContent = '';
    var shown = filteredLearners();
    if (!shown.length) { host.hidden = true; return; }
    var visibleSessions = [];
    shown.forEach(function (l) {
      if (Array.isArray(l.sessions)) visibleSessions = visibleSessions.concat(l.sessions);
    });
    var plan = reader.buildReadingActionPlan(visibleSessions);
    if (!plan || !plan.hasReadingPathway || !plan.rows.length) {
      host.hidden = true;
      return;
    }
    host.hidden = false;

    var heading = el('h4', 'udl-group-title', 'Reading Pathway Weekly Usage & Action Plan');
    heading.id = 'reading-action-plan-title';
    add(host, heading, el('p', 'hint', 'Monday-morning triage across Reading Pathway backpacks: weekly active minutes vs. goal, 3-strand snapshot (Word Study · Grammar · Comprehension), and 1-click 5-minute Mini-Lessons for stalled skills.'));

    var kpiRow = el('div', 'rap-kpi-row');
    kpiRow.appendChild(el('span', 'rap-kpi' + (plan.needsInstructionCount ? ' is-alert' : ''), 'Needs Instruction: ' + plan.needsInstructionCount));
    kpiRow.appendChild(el('span', 'rap-kpi' + (plan.lowUsageCount ? ' is-warn' : ''), 'Below Weekly Goal: ' + plan.lowUsageCount));
    kpiRow.appendChild(el('span', 'rap-kpi is-good', 'On Track: ' + plan.onTrackCount + ' / ' + plan.totalLearners));
    host.appendChild(kpiRow);

    var table = el('table', 'data rap-table');
    add(table, el('caption', 'sr-only', 'Reading Pathway weekly usage and action plan'));
    var thead = el('thead');
    var hRow = el('tr');
    ['Student', 'Step', 'Weekly Usage', 'Word Study · Grammar · Comp', 'Action Plan'].forEach(function (lbl) {
      var th = el('th', '', lbl);
      th.scope = 'col';
      hRow.appendChild(th);
    });
    thead.appendChild(hRow);

    var tbody = el('tbody');
    var fmtPct = function (st, shortLabel) {
      return shortLabel + ': ' + (st && st.pct !== null ? (st.pct + '%') : '\u2014');
    };
    plan.rows.forEach(function (row) {
      var tr = el('tr');
      tr.setAttribute('data-rap-priority', row.priority);
      var stuTh = el('th', '', row.learner);
      stuTh.scope = 'row';
      tr.appendChild(stuTh);

      tr.appendChild(el('td', 'num', 'Step ' + row.currentStep));

      var usageTd = el('td');
      var uCls = row.usageBand === 'on_track' ? 'is-good' : (row.usageBand === 'zero_usage' ? 'is-alert' : 'is-warn');
      var uText = row.weeklyMinutes + ' / ' + row.weeklyGoalMin + ' min (' + row.usagePct + '%)';
      usageTd.appendChild(el('span', 'rap-pill ' + uCls, uText));
      tr.appendChild(usageTd);

      var strandTd = el('td');
      strandTd.appendChild(el('span', 'rap-strand-line', [
        fmtPct(row.strands.wordStudy, 'WS'),
        fmtPct(row.strands.grammar, 'GR'),
        fmtPct(row.strands.comprehension, 'CP')
      ].join(' \u00b7 ')));
      tr.appendChild(strandTd);

      var actTd = el('td');
      if (row.needsInstruction.length) {
        var flagText = row.needsInstruction.slice(0, 2).map(function (n) { return n.label; }).join('; ');
        actTd.appendChild(el('span', 'rap-pill is-alert', 'Needs Instruction: ' + flagText));
        actTd.appendChild(doc.createTextNode(' '));
      } else if (row.usageBand === 'zero_usage') {
        actTd.appendChild(el('span', 'rap-pill is-warn', '0 min logged \u2014 check in'));
        actTd.appendChild(doc.createTextNode(' '));
      } else if (row.usageBand === 'low_usage') {
        actTd.appendChild(el('span', 'rap-pill is-warn', 'Boost weekly minutes'));
        actTd.appendChild(doc.createTextNode(' '));
      } else {
        actTd.appendChild(el('span', 'rap-pill is-good', 'On track'));
        actTd.appendChild(doc.createTextNode(' '));
      }
      var mlLink = el('a', 'btn btn-small reteach-action-link reteach-launch-link', 'Open 5-Min Mini-Lesson \u2192');
      mlLink.href = row.miniLessonHref;
      actTd.appendChild(mlLink);
      tr.appendChild(actTd);

      tbody.appendChild(tr);
    });

    var scroll = scrollBox();
    scroll.setAttribute('aria-labelledby', heading.id);
    add(host, add(scroll, add(table, thead, tbody)));
  }

  function drawGroupStoryTrailReports(focusAttribute) {
    drawGroupStoryTrailSkillGroups();
    drawGroupStoryTrailMasteryMatrix();
    var matrix = $('group-story-trail-mastery-matrix');
    var tabs = $('group-tabs'), shortcut = $('story-trail-reports-link');
    if (tabs && matrix && !matrix.hidden && !shortcut) {
      shortcut = button('btn btn-small no-print', 'Review Story Trail skills and reports');
      shortcut.id = 'story-trail-reports-link';
      shortcut.addEventListener('click', function () {
        syncGroupTab('skills');
        var groups = $('group-story-trail-skill-groups');
        var target = groups && !groups.hidden ? $('group-st-skill-groups-heading') : $('group-st-mastery-matrix-heading');
        if (target) target.focus();
      });
      tabs.parentNode.insertBefore(shortcut, tabs.nextSibling);
    }
    if (shortcut) shortcut.hidden = !matrix || matrix.hidden;
    // Replacing both panels removes the select that the teacher just used.
    if (focusAttribute && matrix && !matrix.hidden) {
      var control = matrix.querySelector('[' + focusAttribute + ']');
      if (control) control.focus({ preventScroll: true });
      var status = matrix.querySelector('[data-st-filter-count]');
      if (status) say(status.textContent);
    }
  }

  function drawGroupStoryTrailSkillGroups() {
    var viewGroup = $('view-group');
    if (!viewGroup || !reader || typeof reader.buildStoryTrailSkillGroups !== 'function') return;
    var host = $('group-story-trail-skill-groups');
    if (!host) {
      host = el('section', 'group-story-trail-skill-groups udl-group-card no-print');
      host.id = 'group-story-trail-skill-groups';
      host.setAttribute('data-st-skill-groups', '1');
      var anchor = $('group-adaptive-skills') || $('group-help-needed') || $('group-udl') || null;
      if (anchor && anchor.parentNode === viewGroup) viewGroup.insertBefore(host, anchor);
      else viewGroup.appendChild(host);
    }
    host.textContent = '';
    if (!model || !Array.isArray(model.learners) || !model.learners.length) {
      host.hidden = true;
      return;
    }
    var shown = filteredLearners();
    var hasFilter = !!(String(state.groupQuery || '').trim() || String(state.groupTier || '').trim());
    var activeLearners = (hasFilter && shown.length) ? shown : (hasFilter ? [] : model.learners);
    var allStorySessions = [];
    activeLearners.forEach(function (lrn) {
      if (lrn && Array.isArray(lrn.sessions)) lrn.sessions.forEach(function (sess) { allStorySessions.push(sess); });
    });
    var stFilt = state.stFilter || { subject: 'all', companion: 'all', days: 'all' };
    var storySessions = (typeof reader.filterStoryTrailSessions === 'function')
      ? reader.filterStoryTrailSessions(allStorySessions, stFilt)
      : allStorySessions;
    var report = reader.buildStoryTrailSkillGroups(storySessions);
    if (!report || report.totalSessions < 2 || !Array.isArray(report.groups) || !report.groups.length) {
      host.hidden = true;
      return;
    }
    host.hidden = false;
    var heading = el('h4', 'next-practice-title', 'Small-Group Story Trail Grouping');
    heading.id = 'group-st-skill-groups-heading';
    heading.tabIndex = -1;
    var intro = el('p', 'hint', report.totalSessions + ' Story Trail sessions · ' + report.totalLearners + (report.totalLearners === 1 ? ' student' : ' students') + ' grouped by independent accuracy and support use (zero student names included in launched trails).');
    var grid = el('div', 'next-practice-links');
    report.groups.forEach(function (grp) {
      var card = el('div', 'st-skill-group-card');
      card.setAttribute('data-st-skill-group', grp.id);
      var titleRow = el('p', 'st-skill-group-head', '');
      titleRow.appendChild(el('strong', '', grp.label));
      titleRow.appendChild(doc.createTextNode(' · ' + grp.learnerCount + (grp.learnerCount === 1 ? ' student' : ' students')));
      var summaryP = el('p', 'hint', grp.focusSummary);
      card.appendChild(titleRow);
      card.appendChild(summaryP);
      if (Array.isArray(grp.items) && grp.items.length) {
        var previewText = 'Focus items (' + grp.items.length + '): ' + grp.items.slice(0, 6).join(', ') + (grp.items.length > 6 ? ', …' : '');
        card.appendChild(el('p', 'hint', previewText));
      }
      var wordsParam = grp.draft.subject === 'vocab' ? grp.draft.words.join('\n') : grp.draft.words.join(', ');
      var fallbackHref = 'packets-story-trail.html#subject=' + encodeURIComponent(grp.draft.subject)
        + '&title=' + encodeURIComponent(grp.draft.title)
        + '&seed=' + encodeURIComponent(grp.draft.seed)
        + '&words=' + encodeURIComponent(wordsParam)
        + (grp.id === 'foundations' ? '&rate=0.8&classic=1' : '')
        + (grp.draft.stop3 ? ('&stop3=' + encodeURIComponent(grp.draft.stop3)) : '');
      var launchBtn = navButton('Launch Group Trail · ' + grp.label, fallbackHref);
      launchBtn.setAttribute('data-st-group-launch', grp.id);
      launchBtn.addEventListener('click', function (ev) {
        if (launchBtn.getAttribute('data-plain-link') === '1') return;
        var handoff = window.AlloPacketHandoff;
        if (!handoff || typeof handoff.redirectDraft !== 'function') return;
        ev.preventDefault();
        try {
          Promise.resolve(handoff.redirectDraft(grp.draft, 'packets-story-trail.html', true)).then(function () {
            say('Opened ' + grp.label + ' in Story Trail (' + grp.learnerCount + (grp.learnerCount === 1 ? ' student' : ' students') + ', ' + grp.draft.words.length + ' items).');
          }, function () { openAsPlainLink(launchBtn); });
        } catch (_) { openAsPlainLink(launchBtn); }
      });
      card.appendChild(launchBtn);
      grid.appendChild(card);
    });
    var rotActions = null;
    if (typeof reader.buildPrintableRotationPlanHtml === 'function') {
      rotActions = el('div', 'next-practice-links');
      var printRotBtn = button('btn btn-small no-print', 'Print Group Rotation Sheet (.html)');
      printRotBtn.setAttribute('data-st-print-rotation', '1');
      printRotBtn.addEventListener('click', function () {
        var html = reader.buildPrintableRotationPlanHtml(storySessions);
        var fname = 'Packets-story-trail-rotation-plan-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (1-page printable small-group rotation sheet, zero student names).');
        }
      });
      rotActions.appendChild(printRotBtn);
    }
    add(host, heading, intro, grid);
    if (rotActions) host.appendChild(rotActions);
    host.appendChild(newTabHint());
  }

  function drawGroupStoryTrailMasteryMatrix() {
    var viewGroup = $('view-group');
    if (!viewGroup || !reader || typeof reader.buildStoryTrailMasteryMatrix !== 'function') return;
    var host = $('group-story-trail-mastery-matrix');
    if (!host) {
      host = el('section', 'group-story-trail-mastery-matrix udl-group-card no-print');
      host.id = 'group-story-trail-mastery-matrix';
      host.setAttribute('data-st-mastery-matrix', '1');
      var sgNode = $('group-story-trail-skill-groups');
      if (sgNode && sgNode.parentNode === viewGroup) viewGroup.insertBefore(host, sgNode.nextSibling);
      else {
        var anchor = $('group-adaptive-skills') || $('group-help-needed') || $('group-udl') || null;
        if (anchor && anchor.parentNode === viewGroup) viewGroup.insertBefore(host, anchor);
        else viewGroup.appendChild(host);
      }
    }
    host.textContent = '';
    if (!model || !Array.isArray(model.learners) || !model.learners.length) {
      host.hidden = true;
      return;
    }
    var shown = filteredLearners();
    var hasFilter = !!(String(state.groupQuery || '').trim() || String(state.groupTier || '').trim());
    var activeLearners = (hasFilter && shown.length) ? shown : (hasFilter ? [] : model.learners);
    var allStorySessions = [];
    activeLearners.forEach(function (lrn) {
      if (lrn && Array.isArray(lrn.sessions)) lrn.sessions.forEach(function (sess) { allStorySessions.push(sess); });
    });
    var totalStoryAll = (typeof reader.filterStoryTrailSessions === 'function')
      ? reader.filterStoryTrailSessions(allStorySessions, { subject: 'all', companion: 'all', days: 'all' })
      : allStorySessions;
    if (!totalStoryAll.length) {
      host.hidden = true;
      return;
    }
    if (!state.stFilter) state.stFilter = { subject: 'all', companion: 'all', days: 'all' };
    var stFilt = state.stFilter;
    var storySessions = (typeof reader.filterStoryTrailSessions === 'function')
      ? reader.filterStoryTrailSessions(totalStoryAll, stFilt)
      : totalStoryAll;
    var matrix = reader.buildStoryTrailMasteryMatrix(storySessions);
    host.hidden = false;
    var heading = el('h4', 'next-practice-title', 'Story Trail Skill Mastery Matrix');
    heading.id = 'group-st-mastery-matrix-heading';
    heading.tabIndex = -1;

    var filterBar = el('div', 'next-practice-links no-print');
    filterBar.setAttribute('data-st-results-filter', '1');
    filterBar.setAttribute('role', 'group');
    filterBar.setAttribute('aria-label', 'Filter Story Trail sessions');
    var makeFilterSelect = function (attrName, ariaLabel, options, curVal, onChange) {
      var sel = doc.createElement('select');
      sel.className = 'btn btn-small';
      sel.setAttribute(attrName, '1');
      sel.setAttribute('aria-label', ariaLabel);
      options.forEach(function (pair) {
        var opt = doc.createElement('option');
        opt.value = pair[0];
        opt.textContent = pair[1];
        sel.appendChild(opt);
      });
      sel.value = String(curVal || 'all');
      sel.addEventListener('change', function () {
        onChange(sel.value);
        drawGroupStoryTrailReports(attrName);
      });
      return sel;
    };
    filterBar.appendChild(makeFilterSelect('data-st-filter-subject', 'Filter Story Trail by subject', [
      ['all', 'All subjects'],
      ['phonics', 'Phonics'],
      ['vocab', 'Vocabulary'],
      ['math', 'Math'],
    ], stFilt.subject, function (v) { stFilt.subject = v; }));
    filterBar.appendChild(makeFilterSelect('data-st-filter-companion', 'Filter Story Trail by companion', [
      ['all', 'All companions'],
      ['pip', 'Pip'],
      ['mina', 'Mina'],
      ['bram', 'Bram'],
      ['cora', 'Cora'],
      ['tessa', 'Tessa'],
    ], stFilt.companion, function (v) { stFilt.companion = v; }));
    filterBar.appendChild(makeFilterSelect('data-st-filter-days', 'Filter Story Trail by date window', [
      ['all', 'All dates'],
      ['7', 'Last 7 days'],
      ['30', 'Last 30 days'],
    ], stFilt.days, function (v) { stFilt.days = v; }));

    var filterCount = el('span', 'hint', 'Showing ' + storySessions.length + ' of ' + totalStoryAll.length + (totalStoryAll.length === 1 ? ' session' : ' sessions'));
    filterCount.setAttribute('data-st-filter-count', '1');
    filterCount.setAttribute('role', 'status');
    filterCount.setAttribute('aria-live', 'polite');
    filterBar.appendChild(filterCount);

    var isFiltered = stFilt.subject !== 'all' || stFilt.companion !== 'all' || String(stFilt.days) !== 'all';
    var resetFilterBtn = button('btn btn-text btn-small no-print', 'Reset');
    resetFilterBtn.setAttribute('data-st-filter-reset', '1');
    resetFilterBtn.disabled = !isFiltered;
    resetFilterBtn.addEventListener('click', function () {
      state.stFilter = { subject: 'all', companion: 'all', days: 'all' };
      drawGroupStoryTrailReports('data-st-filter-subject');
      say('Reset Story Trail session filters.');
    });
    filterBar.appendChild(resetFilterBtn);

    if (!matrix || matrix.totalSessions < 1 || !Array.isArray(matrix.rows) || !matrix.rows.length) {
      var emptyMsg = el('p', 'hint', 'No Story Trail sessions match the current filters. Choose Reset to show all ' + totalStoryAll.length + (totalStoryAll.length === 1 ? ' session.' : ' sessions.'));
      add(host, heading, filterBar, emptyMsg);
      return;
    }
    var visibleRows = matrix.rows.slice(0, 25);
    var capNote = matrix.rows.length > 25
      ? ('Showing top 25 priority items of ' + matrix.rows.length + ' total (sorted lowest independent % first).')
      : (matrix.rows.length + (matrix.rows.length === 1 ? ' item' : ' items') + ' sorted lowest independent % first (zero student names).');
    var intro = el('p', 'hint', matrix.totalSessions + (matrix.totalSessions === 1 ? ' Story Trail session' : ' Story Trail sessions') + ' · ' + capNote);

    var udlBadges = [];
    var udl = matrix.udlUsage || {};
    var udlLabels = [
      ['readAloud', 'Read aloud'],
      ['slowAudio', '0.8× pace'],
      ['cpaFade', 'CPA fade'],
      ['focusGuide', 'Focus guide'],
      ['vowelTint', 'Vowel tint'],
      ['switchScan', 'Switch scan'],
    ];
    udlLabels.forEach(function (pair) {
      var n = Number(udl[pair[0]]) || 0;
      if (n > 0) udlBadges.push(pair[1] + ': ' + n);
    });

    var table = el('table', 'results-table');
    table.setAttribute('aria-labelledby', heading.id);
    var thead = el('thead');
    var htr = el('tr');
    ['Item', 'Subject', 'Strand', 'Attempts', 'Independent', 'Retries', 'Supported', 'Missed', 'Independent %'].forEach(function (col) {
      var th = el('th', '', col);
      th.scope = 'col';
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    var tbody = el('tbody');
    visibleRows.forEach(function (r) {
      var tr = el('tr');
      tr.appendChild(el('td', '', r.item));
      tr.appendChild(el('td', '', r.subject));
      tr.appendChild(el('td', '', r.strand));
      tr.appendChild(el('td', '', String(r.attempts)));
      tr.appendChild(el('td', '', String(r.independentCount)));
      tr.appendChild(el('td', '', String(r.retryCount)));
      tr.appendChild(el('td', '', String(r.supportedCount)));
      tr.appendChild(el('td', '', String(r.missedCount)));
      tr.appendChild(el('td', '', r.independentPct + '%'));
      tbody.appendChild(tr);
    });
    table.appendChild(thead);
    table.appendChild(tbody);
    var scroll = scrollBox();
    scroll.setAttribute('aria-labelledby', heading.id);
    scroll.appendChild(table);

    var actions = el('div', 'next-practice-links st-action-groups no-print');
    actions.setAttribute('data-st-results-toolbar-groups', '1');
    function makeActionGroup(groupKey, groupTitle) {
      var grp = el('details', 'st-action-group');
      grp.setAttribute('data-st-action-group', groupKey);
      grp.appendChild(el('summary', 'st-action-group-title', groupTitle));
      var btnWrap = el('div', 'st-action-group-btns');
      grp.appendChild(btnWrap);
      return { el: grp, btns: btnWrap };
    }
    var dataGrp = makeActionGroup('data', 'Data & MTSS Reports');
    var instrGrp = makeActionGroup('instruction', 'Small-Group Instruction');
    var keepsakeGrp = makeActionGroup('keepsakes', 'Student & Family Keepsakes');

    // Data & MTSS Reports (7 buttons)
    if (typeof reader.buildExecutiveBriefHtml === 'function') {
      var execBriefBtn = button('btn btn-small no-print', 'Print Executive Brief (.html)');
      execBriefBtn.setAttribute('data-st-print-exec-brief', '1');
      execBriefBtn.addEventListener('click', function () {
        var html = reader.buildExecutiveBriefHtml(storySessions);
        var fname = 'Packets-story-trail-executive-brief-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (1-page MTSS/RTI executive data brief, zero student names).');
        }
      });
      dataGrp.btns.appendChild(execBriefBtn);
    }
    if (typeof reader.buildPrintableClassOverviewHtml === 'function') {
      var printOverviewBtn = button('btn btn-small no-print', 'Print Class Overview (.html)');
      printOverviewBtn.setAttribute('data-st-print-class-overview', '1');
      printOverviewBtn.addEventListener('click', function () {
        var html = reader.buildPrintableClassOverviewHtml(storySessions);
        var fname = 'Packets-story-trail-class-overview-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (1-page printable whole-class PLC overview, zero student names).');
        }
      });
      dataGrp.btns.appendChild(printOverviewBtn);
    }
    if (typeof reader.buildCohortTrendSheetHtml === 'function') {
      var trendWallBtn = button('btn btn-small no-print', 'Print Trend Wall (.html)');
      trendWallBtn.setAttribute('data-st-print-trend-wall', '1');
      trendWallBtn.addEventListener('click', function () {
        var html = reader.buildCohortTrendSheetHtml(storySessions);
        var fname = 'Packets-story-trail-trend-wall-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (1-page cohort RTI sparkline trend wall, zero student names).');
        }
      });
      dataGrp.btns.appendChild(trendWallBtn);
    }
    if (typeof reader.buildPrintableUdlSupportsLogHtml === 'function') {
      var printUdlLogBtn = button('btn btn-small no-print', 'Print UDL Supports Log (.html)');
      printUdlLogBtn.setAttribute('data-st-print-udl-log', '1');
      printUdlLogBtn.addEventListener('click', function () {
        var html = reader.buildPrintableUdlSupportsLogHtml(storySessions);
        var fname = 'Packets-story-trail-udl-supports-log-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (1-page printable UDL accommodations & supports log, zero student names).');
        }
      });
      dataGrp.btns.appendChild(printUdlLogBtn);
    }
    if (typeof reader.buildPrintableStoryTrailReportHtml === 'function') {
      var printProgBtn = button('btn btn-small no-print', 'Print Progress Summary (.html)');
      printProgBtn.setAttribute('data-st-print-progress', '1');
      printProgBtn.addEventListener('click', function () {
        var html = reader.buildPrintableStoryTrailReportHtml(storySessions);
        var fname = 'Packets-story-trail-progress-summary-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (1-page printable Story Trail progress summary, zero student names).');
        }
      });
      dataGrp.btns.appendChild(printProgBtn);
    }
    var csvBtn = button('btn btn-small no-print', 'Download Skill Matrix (.csv)');
    csvBtn.setAttribute('data-st-export-matrix-csv', '1');
    csvBtn.addEventListener('click', function () {
      if (typeof reader.exportStoryTrailMatrixCsv !== 'function') return;
      var csvText = reader.exportStoryTrailMatrixCsv(matrix);
      var fname = 'Packets-story-trail-skill-matrix-' + today() + '.csv';
      if (saveFile(fname, csvText, 'text/csv;charset=utf-8')) {
        say('Saved ' + fname + ' (' + matrix.rows.length + ' Story Trail items, zero student names).');
      }
    });
    dataGrp.btns.appendChild(csvBtn);
    if (typeof reader.buildStoryTrailSummaryCsv === 'function') {
      var sessionsCsvBtn = button('btn btn-small no-print', 'Export Sessions CSV (.csv)');
      sessionsCsvBtn.setAttribute('data-st-export-sessions-csv', '1');
      sessionsCsvBtn.addEventListener('click', function () {
        var csvText = reader.buildStoryTrailSummaryCsv(storySessions);
        var fname = 'Packets-story-trail-sessions-summary-' + today() + '.csv';
        if (saveFile(fname, csvText, 'text/csv;charset=utf-8')) {
          say('Saved ' + fname + ' (' + storySessions.length + ' Story Trail sessions, formula-safe CSV, zero student names).');
        }
      });
      dataGrp.btns.appendChild(sessionsCsvBtn);
    }

    // Small-Group Instruction (3 buttons)
    if (typeof reader.buildPrintableRotationPlanHtml === 'function') {
      var rotToolbarBtn = button('btn btn-small no-print', 'Print Group Rotation Sheet (.html)');
      rotToolbarBtn.setAttribute('data-st-print-rotation', '1');
      rotToolbarBtn.addEventListener('click', function () {
        var html = reader.buildPrintableRotationPlanHtml(storySessions);
        var fname = 'Packets-story-trail-rotation-plan-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (1-page printable small-group rotation sheet, zero student names).');
        }
      });
      instrGrp.btns.appendChild(rotToolbarBtn);
    }
    if (typeof reader.buildReteachMiniLessonHtml === 'function') {
      var reteachLessonBtn = button('btn btn-small no-print', 'Print Reteach Mini-Lesson (.html)');
      reteachLessonBtn.setAttribute('data-st-print-reteach-lesson', '1');
      reteachLessonBtn.addEventListener('click', function () {
        var html = reader.buildReteachMiniLessonHtml(storySessions);
        var fname = 'Packets-story-trail-reteach-lesson-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (10-minute I Do / We Do / You Do reteach mini-lesson, zero student names).');
        }
      });
      instrGrp.btns.appendChild(reteachLessonBtn);
    }
    if (typeof reader.buildPrintableProgressTrackerHtml === 'function') {
      var trackerBtn = button('btn btn-small no-print', 'Print Mastery Tracker (.html)');
      trackerBtn.setAttribute('data-st-print-tracker', '1');
      trackerBtn.addEventListener('click', function () {
        var html = reader.buildPrintableProgressTrackerHtml(storySessions);
        var fname = 'Packets-story-trail-mastery-tracker-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (1-page 4-week skill mastery checkoff tracker, zero student names).');
        }
      });
      instrGrp.btns.appendChild(trackerBtn);
    }

    // Student & Family Keepsakes (4 buttons)
    if (typeof reader.buildPrintableCertificateHtml === 'function') {
      var printCertBtn = button('btn btn-small no-print', 'Print Achievement Certificates (.html)');
      printCertBtn.setAttribute('data-st-print-certificates', '1');
      printCertBtn.addEventListener('click', function () {
        var html = reader.buildPrintableCertificateHtml(storySessions);
        var fname = 'Packets-story-trail-certificates-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (printable Story Trail achievement certificates with write-in lines, zero student names).');
        }
      });
      keepsakeGrp.btns.appendChild(printCertBtn);
    }
    if (typeof reader.buildPrintableConferenceSheetHtml === 'function') {
      var printConfBtn = button('btn btn-small no-print', 'Print Conference Cards (.html)');
      printConfBtn.setAttribute('data-st-print-conference', '1');
      printConfBtn.addEventListener('click', function () {
        var html = reader.buildPrintableConferenceSheetHtml(storySessions);
        var fname = 'Packets-story-trail-conference-cards-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (printable 1-on-1 student conference cards with write-in lines, zero student names).');
        }
      });
      keepsakeGrp.btns.appendChild(printConfBtn);
    }
    if (typeof reader.buildPrintableCaregiverNoteHtml === 'function') {
      var printCaregiverBtn = button('btn btn-small no-print', 'Print Caregiver Note (.html)');
      printCaregiverBtn.setAttribute('data-st-print-caregiver', '1');
      printCaregiverBtn.addEventListener('click', function () {
        var langSel = $('f-report-lang');
        var cgLang = (langSel && langSel.value === 'es') ? 'es' : 'en';
        var html = reader.buildPrintableCaregiverNoteHtml(storySessions, { lang: cgLang });
        var fname = 'Packets-story-trail-caregiver-note-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (1-page printable caregiver home-link note, zero student names).');
        }
      });
      keepsakeGrp.btns.appendChild(printCaregiverBtn);
    }
    if (typeof reader.buildHomePracticeMenuHtml === 'function') {
      var homeMenuBtn = button('btn btn-small no-print', 'Print Home-Practice Menu (.html)');
      homeMenuBtn.setAttribute('data-st-print-home-menu', '1');
      homeMenuBtn.addEventListener('click', function () {
        var html = reader.buildHomePracticeMenuHtml(storySessions);
        var fname = 'Packets-story-trail-home-menu-' + today() + '.html';
        if (saveFile(fname, html, 'text/html;charset=utf-8')) {
          say('Saved ' + fname + ' (1-page 3x3 family home-practice choice board, zero student names).');
        }
      });
      keepsakeGrp.btns.appendChild(homeMenuBtn);
    }

    if (dataGrp.btns.childNodes.length) actions.appendChild(dataGrp.el);
    if (instrGrp.btns.childNodes.length) actions.appendChild(instrGrp.el);
    if (keepsakeGrp.btns.childNodes.length) actions.appendChild(keepsakeGrp.el);

    add(host, heading, filterBar);
    if (typeof reader.buildRecommendedNextSteps === 'function') {
      var nextSteps = reader.buildRecommendedNextSteps(storySessions);
      if (Array.isArray(nextSteps) && nextSteps.length) {
        var nsCard = el('section', 'st-next-steps-card no-print');
        nsCard.setAttribute('data-st-next-steps-card', '1');
        nsCard.appendChild(el('h3', 'st-next-steps-title', 'Recommended Next Steps Today'));
        nextSteps.forEach(function (step) {
          var row = el('div', 'st-next-step-row');
          row.setAttribute('data-st-next-step', step.id);
          var copy = el('div', 'st-next-step-copy');
          copy.appendChild(el('strong', '', step.title));
          copy.appendChild(el('span', 'hint', ' — ' + step.detail));
          var goBtn = button('btn btn-small', step.actionLabel || 'Open');
          goBtn.setAttribute('data-st-next-step-btn', step.id);
          goBtn.addEventListener('click', function () {
            var target = (host && host.querySelector(step.targetSelector)) || doc.querySelector(step.targetSelector);
            if (target && typeof target.click === 'function') target.click();
          });
          add(row, copy, goBtn);
          nsCard.appendChild(row);
        });
        host.appendChild(nsCard);
      }
    }
    host.appendChild(intro);
    if (typeof reader.buildSkillGrowthComparison === 'function') {
      var growth = reader.buildSkillGrowthComparison(storySessions);
      if (growth && growth.multiSessionLearners > 0) {
        var growthBox = el('div', 'story-trail-growth-snapshot');
        growthBox.setAttribute('data-st-growth-snapshot', '1');
        var signedAvg = (growth.avgDeltaPct > 0 ? '+' : '') + growth.avgDeltaPct + ' pts';
        var growthHead = el('p', 'hint',
          'First-vs-Latest Growth Snapshot (' + growth.multiSessionLearners + (growth.multiSessionLearners === 1 ? ' multi-session learner' : ' multi-session learners') + '): '
          + 'Avg independent ' + growth.avgFirstPct + '% → ' + growth.avgLatestPct + '% (' + signedAvg + ') · '
          + growth.improvedCount + ' improved · ' + growth.steadyCount + ' steady · ' + growth.needsCheckCount + ' check-in.'
        );
        growthBox.appendChild(growthHead);
        var growthList = el('ul', 'story-trail-growth-list');
        growthList.setAttribute('data-st-growth-rows', '1');
        growth.rows.slice(0, 6).forEach(function (r) {
          var sDelta = (r.deltaPct > 0 ? '+' : '') + r.deltaPct + ' pts';
          var li = el('li', '',
            r.seatLabel + ': ' + r.firstPct + '% → ' + r.latestPct + '% (' + sDelta + ', hints ' + r.firstHints + ' → ' + r.latestHints + ', ' + r.sessionsCount + ' sessions)'
          );
          growthList.appendChild(li);
        });
        growthBox.appendChild(growthList);
        host.appendChild(growthBox);
      }
    }
    if (udlBadges.length) {
      var udlP = el('p', 'hint', 'UDL supports used across sessions: ' + udlBadges.join(' · '));
      udlP.setAttribute('data-st-matrix-udl', '1');
      host.appendChild(udlP);
    }
    add(host, scroll, actions);

    if (typeof reader.buildProgressNoteDrafts === 'function') {
      var noteDrafts = reader.buildProgressNoteDrafts(storySessions);
      if (Array.isArray(noteDrafts) && noteDrafts.length) {
        var notesFold = el('details', 'take-more no-print');
        notesFold.setAttribute('data-st-iep-notes', '1');
        var notesSummary = el('summary', '', 'Progress / IEP Note Drafts (' + noteDrafts.length + (noteDrafts.length === 1 ? ' zero-PII draft)' : ' zero-PII drafts)'));
        var notesBody = el('div', 'take-more-body');
        var notesStatus = el('p', 'hint', '');
        notesStatus.setAttribute('role', 'status');
        notesStatus.setAttribute('aria-live', 'polite');
        notesStatus.setAttribute('data-st-iep-notes-status', '1');
        var copyNoteOffline = function (copyStr, doneMsg) {
          var announce = function (ok) {
            var msg = ok ? doneMsg : 'Clipboard unavailable in this browser — select and copy the draft text directly.';
            notesStatus.textContent = msg;
            say(msg);
          };
          var execFallback = function () {
            var ta = doc.createElement('textarea');
            ta.value = copyStr;
            ta.setAttribute('readonly', 'readonly');
            ta.className = 'visually-hidden';
            doc.body.appendChild(ta);
            var ok = false;
            try {
              ta.select();
              if (typeof doc.execCommand === 'function') ok = !!doc.execCommand('copy');
            } catch (_) { ok = false; }
            finally { ta.remove(); }
            announce(ok);
          };
          if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            try {
              window.navigator.clipboard.writeText(copyStr).then(function () { announce(true); }, execFallback);
              return;
            } catch (_) {}
          }
          execFallback();
        };

        var notesTopRow = el('div', 'next-practice-links');
        var copyAllBtn = button('btn btn-small no-print', 'Copy all notes');
        copyAllBtn.setAttribute('data-st-copy-all-iep-notes', '1');
        copyAllBtn.addEventListener('click', function () {
          var combined = noteDrafts.map(function (d) { return d.label + ': ' + d.text; }).join('\n\n');
          copyNoteOffline(combined, 'Copied all ' + noteDrafts.length + ' strengths-first observation drafts (zero student names).');
        });
        notesTopRow.appendChild(copyAllBtn);
        notesBody.appendChild(notesTopRow);

        noteDrafts.forEach(function (draft) {
          var itemBox = el('div', 'st-iep-note-item');
          itemBox.setAttribute('data-st-iep-note-id', draft.id);
          itemBox.appendChild(el('strong', '', draft.label));
          itemBox.appendChild(el('p', '', draft.text));
          var copyOneBtn = button('btn btn-text btn-small no-print', 'Copy note');
          copyOneBtn.setAttribute('data-st-copy-iep-note', draft.id);
          copyOneBtn.addEventListener('click', function () {
            copyNoteOffline(draft.text, 'Copied observation note for ' + draft.label + ' (zero student names).');
          });
          itemBox.appendChild(copyOneBtn);
          notesBody.appendChild(itemBox);
        });
        notesBody.appendChild(notesStatus);
        add(notesFold, notesSummary, notesBody);
        host.appendChild(notesFold);
      }
    }
  }

  function drawGroupAdaptiveSkillGroups() {
    var viewGroup = $('view-group');
    if (!viewGroup) return;
    var host = $('group-adaptive-skills');
    if (!host) {
      host = el('div', 'group-adaptive-skills');
      host.id = 'group-adaptive-skills';
      var anchor = $('group-help-needed') || $('group-udl') || $('group-mtss-host') || $('group-followup') || null;
      if (anchor && anchor.parentNode === viewGroup) viewGroup.insertBefore(host, anchor);
      else viewGroup.appendChild(host);
    }
    host.textContent = '';
    var shown = filteredLearners();
    if (!shown.length) { host.hidden = true; return; }

    var catBuckets = Object.create(null);
    var scBuckets = Object.create(null);
    var catStudents = 0;
    var scStudents = 0;

    function addToBucket(map, key, label, learnerName, missedList) {
      if (!map[key]) map[key] = { key: key, label: label, names: [], words: [], wordSet: Object.create(null) };
      if (map[key].names.indexOf(learnerName) < 0) map[key].names.push(learnerName);
      (missedList || []).forEach(function (w) {
        var clean = String(w || '').trim().toLowerCase();
        if (clean && !map[key].wordSet[clean] && map[key].words.length < 24) {
          map[key].wordSet[clean] = true;
          map[key].words.push(clean);
        }
      });
    }

    shown.forEach(function (learner) {
      var latestCat = null;
      var latestSc = null;
      (learner.sessions || []).forEach(function (s) {
        if (!s || s.value === null || s.value === undefined) return;
        if (s.measure === 'word_reading_cat' || s.unit === 'tier_1_to_8') latestCat = s;
        else if (s.measure === 'sound_skills_check' || s.measure === 'sound_check') latestSc = s;
      });
      if (latestCat) {
        catStudents++;
        var tNext = latestCat.score && Number(latestCat.score.teachNextTier);
        var missedCat = (latestCat.items || []).filter(function (it) { return !it.correct && it.word; }).map(function (it) { return it.word; });
        if (tNext >= 1 && tNext <= 8 && CAT_TIER_GROUPS[tNext]) {
          addToBucket(catBuckets, String(tNext), CAT_TIER_GROUPS[tNext].name, learner.label, missedCat);
        } else {
          addToBucket(catBuckets, 'solid', 'All checked decoding steps solid and quick', learner.label, []);
        }
      }
      if (latestSc) {
        scStudents++;
        var lNext = latestSc.score && Number(latestSc.score.teachNextLevel);
        if (lNext >= 1 && lNext <= 7 && SC_LEVEL_GROUPS[lNext]) {
          addToBucket(scBuckets, String(lNext), SC_LEVEL_GROUPS[lNext].name, learner.label, []);
        } else {
          addToBucket(scBuckets, 'solid', 'All checked sound levels solid and quick', learner.label, []);
        }
      }
    });

    if (!catStudents && !scStudents) { host.hidden = true; return; }
    host.hidden = false;

    var copySaid = el('p', 'copy-names-said no-print', '');
    copySaid.setAttribute('role', 'status');

    function makeCopyGroupBtn(groupLabel, names) {
      var btn = button('btn btn-text btn-small no-print copy-names', 'Copy names');
      btn.setAttribute('aria-label', 'Copy student code names for ' + groupLabel);
      btn.addEventListener('click', function () {
        var text = names.join('\n');
        var done = function () {
          var msg = 'Copied ' + count(names.length, 'name') + ' for ' + groupLabel + ' (one per line for batch files).';
          copySaid.textContent = msg;
          say(msg);
        };
        var execFallback = function () {
          var prevFocus = document && document.activeElement;
          var ta = null;
          var ok = false;
          try {
            ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.top = '0';
            ta.style.left = '-9999px';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            if (typeof ta.focus === 'function') ta.focus();
            ta.select();
            ok = document.execCommand && document.execCommand('copy');
          } catch (_) {
          } finally {
            if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
            try { if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
          }
          if (ok) done();
        };
        try {
          if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            window.navigator.clipboard.writeText(text).then(done, execFallback);
            return;
          }
        } catch (_) {}
        execFallback();
      });
      return btn;
    }

    function makePracticeBtn(groupLabel, acts, words, studentCodes) {
      var fallbackHref = 'packets-make.html#activities=' + encodeURIComponent(acts.join(','))
        + (words && words.length ? '&rehearse=' + encodeURIComponent(words.slice(0, 20).join(',')) : '');
      var link = navButton('Make phonics and sound practice', fallbackHref);
      link.setAttribute('aria-label', 'Make phonics and sound practice for ' + groupLabel);
      link.addEventListener('click', function (ev) {
        var handoff = window.AlloPacketHandoff;
        if (link.getAttribute('data-plain-link') === '1') return;
        if (!handoff || typeof handoff.redirectDraft !== 'function' || !(words && words.length)) return;
        ev.preventDefault();
        var draft = {
          kind: 'word_sounds',
          activities: acts.slice(),
          words: words.slice(0, 20),
          title: groupLabel + ' — Small-Group Practice',
        };
        if (Array.isArray(studentCodes) && studentCodes.length) {
          draft.studentCodes = studentCodes.slice(0, 40);
        }
        handoff.redirectDraft(draft, 'packets-make.html', true).catch(function () { openAsPlainLink(link); });
      });
      return link;
    }

    function makeScriptBtn(groupLabel, acts, words) {
      var scriptHref = 'packets-make.html#activities=' + encodeURIComponent(acts.join(','))
        + (words && words.length ? '&rehearse=' + encodeURIComponent(words.slice(0, 20).join(',')) : '')
        + '&script=1';
      var link = navButton('Teacher script', scriptHref);
      link.setAttribute('data-group-script', '1');
      link.setAttribute('aria-label', 'Open Teacher script for ' + groupLabel);
      return link;
    }

    function renderAdaptiveSection(titleText, subtitleText, map, lookup, attrName) {
      var keys = Object.keys(map).sort(function (a, b) {
        if (a === 'solid') return 1;
        if (b === 'solid') return -1;
        return Number(a) - Number(b);
      });
      if (!keys.length) return;
      var sec = el('section', 'help-needed-section');
      sec.setAttribute(attrName, '');
      add(sec, el('h4', 'learner-sub', titleText));
      add(sec, el('p', 'hint', subtitleText));
      var rows = keys.map(function (k) {
        var b = map[k];
        var sorted = b.names.slice().sort(function (a, c) { return a.toLowerCase() < c.toLowerCase() ? -1 : a.toLowerCase() > c.toLowerCase() ? 1 : 0; });
        var info = lookup[Number(k)] || null;
        var actionCell = info ? [makePracticeBtn(b.label, info.acts, b.words, sorted), makeScriptBtn(b.label, info.acts, b.words)] : 'Extension or vocabulary practice';
        return [
          b.label,
          String(sorted.length),
          [sorted.join(', '), makeCopyGroupBtn(b.label, sorted)],
          actionCell,
        ];
      });
      add(sec, plainTable(titleText, ['Skill step to teach next', 'Students', 'Code names', 'Small-group practice'], rows, 'wide'));
      host.appendChild(sec);
    }

    if (catStudents) {
      renderAdaptiveSection(
        'Word Reading Check — Small-group decoding stations',
        'Grouped by each student\'s latest Word Reading Check next decoding step (Steps 1–8, separate from MTSS support tiers). Informal grouping from these files only — no published scores.',
        catBuckets,
        CAT_TIER_GROUPS,
        'data-group-cat-skills'
      );
    }
    if (scStudents) {
      renderAdaptiveSection(
        'Sound Skills Check — Small-group phonemic stations',
        'Grouped by each student\'s latest Sound Skills Check next-step level. Informal grouping from these files only.',
        scBuckets,
        SC_LEVEL_GROUPS,
        'data-group-sound-skills'
      );
    }
    host.appendChild(copySaid);
  }

  function drawGroupHelpNeeded() {
    var viewGroup = $('view-group');
    if (!viewGroup) return;
    var host = $('group-help-needed');
    if (!host) {
      host = el('div', 'group-help-needed');
      host.id = 'group-help-needed';
      var anchor = $('group-udl') || $('group-mtss-host') || $('group-followup') || null;
      if (anchor && anchor.parentNode === viewGroup) viewGroup.insertBefore(host, anchor);
      else viewGroup.appendChild(host);
    }
    host.textContent = '';
    var shown = filteredLearners();
    if (!shown.length || (typeof reader.groupHelpNeededReport !== 'function' && typeof reader.helpNeededReport !== 'function' && typeof reader.readAlongComprehensionReport !== 'function')) {
      host.hidden = true;
      return;
    }
    var rows = typeof reader.groupHelpNeededReport === 'function' ? reader.groupHelpNeededReport(shown, state.openMarks) : [];
    var groupScaffolds = typeof reader.groupLiteracyScaffoldReport === 'function' ? reader.groupLiteracyScaffoldReport(shown) : null;
    var groupVocabTeach = typeof reader.groupVocabTeachingReport === 'function' ? reader.groupVocabTeachingReport(shown) : null;
    var groupQuickNaming = typeof reader.groupQuickNamingRehearsalReport === 'function' ? reader.groupQuickNamingRehearsalReport(shown) : null;
    var groupCompDi = typeof reader.groupComprehensionDiReport === 'function' ? reader.groupComprehensionDiReport(shown) : null;
    var groupMathDi = typeof reader.groupMathTeachingReport === 'function' ? reader.groupMathTeachingReport(shown) : null;
    var groupMathFam = typeof reader.groupMathFamilyMasteryReport === 'function' ? reader.groupMathFamilyMasteryReport(shown) : null;
    var groupLitSkill = typeof reader.groupLiteracySkillMasteryReport === 'function' ? reader.groupLiteracySkillMasteryReport(shown) : null;
    var groupSecLit = typeof reader.groupSecondaryLiteracyReport === 'function' ? reader.groupSecondaryLiteracyReport(shown) : null;
    var groupMathPlace = typeof reader.groupMathPlacementReport === 'function' ? reader.groupMathPlacementReport(shown) : null;
    var groupSecMath = typeof reader.groupSecondaryMathReport === 'function' ? reader.groupSecondaryMathReport(shown) : null;
    var cohortMathGrowth = typeof reader.buildLongitudinalMathGrowth === 'function' ? reader.buildLongitudinalMathGrowth(shown) : null;
    var allGroupSessions = [];
    shown.forEach(function (lrn) {
      if (lrn && Array.isArray(lrn.sessions)) allGroupSessions = allGroupSessions.concat(lrn.sessions);
    });
    var groupCompRep = typeof reader.readAlongComprehensionReport === 'function'
      ? reader.readAlongComprehensionReport(allGroupSessions, state.openMarks)
      : null;
    var groupCompGuide = groupCompRep && groupCompRep.questions && groupCompRep.questions.length && typeof reader.readAlongComprehensionGuide === 'function'
      ? reader.readAlongComprehensionGuide(groupCompRep)
      : null;
    var hasGroupHelp = rows.length > 0;
    var hasGroupScaf = !!(groupScaffolds && groupScaffolds.hasData);
    var hasGroupVocab = !!(groupVocabTeach && groupVocabTeach.hasData);
    var hasGroupQn = !!(groupQuickNaming && groupQuickNaming.hasData);
    var hasGroupComp = !!(groupCompGuide && groupCompGuide.hasData);
    var hasGroupCompDi = !!(groupCompDi && groupCompDi.hasData);
    var hasGroupMathDi = !!(groupMathDi && groupMathDi.hasData);
    var hasGroupMathFam = !!(groupMathFam && groupMathFam.hasData);
    var hasGroupLitSkill = !!(groupLitSkill && groupLitSkill.hasData);
    var hasGroupSecLit = !!(groupSecLit && groupSecLit.hasData);
    var hasGroupMathPlace = !!(groupMathPlace && groupMathPlace.hasData);
    var hasGroupSecMath = !!(groupSecMath && groupSecMath.hasData);
    var hasCohortMathGrowth = !!(cohortMathGrowth && cohortMathGrowth.hasData);
    var hasPathwayClusters = shown.some(function (lrn) {
      return lrn && Array.isArray(lrn.sessions) && lrn.sessions.some(function (s) {
        return s && Array.isArray(s.items) && s.items.some(function (it) {
          if (!it) return false;
          var act = String(it.activity || '').toLowerCase();
          var tk = String(it.teachKind || it.teach_kind || '').toLowerCase();
          return act === 'pathway_needs_teacher' || tk === 'needs_teacher';
        });
      });
    });
    if (!hasGroupHelp && !hasGroupScaf && !hasGroupVocab && !hasGroupQn && !hasGroupComp && !hasGroupCompDi && !hasGroupMathDi && !hasGroupMathFam && !hasGroupLitSkill && !hasGroupSecLit && !hasGroupMathPlace && !hasGroupSecMath && !hasCohortMathGrowth && !hasPathwayClusters) { host.hidden = true; return; }
    host.hidden = false;
    if (hasCohortMathGrowth && window.AlloPacketResultsMathUi && typeof window.AlloPacketResultsMathUi.renderClassMathHeatmapPanel === 'function') {
      var hmPanel = window.AlloPacketResultsMathUi.renderClassMathHeatmapPanel(doc, cohortMathGrowth, {
        reader: reader,
        onDownloadHeatmapDocx: function (cg, triggerBtn) {
          if (triggerBtn) triggerBtn.disabled = true;
          say('Preparing Class PLC / MTSS Math Misconception Heatmap (.docx)...');
          ensureDocxTools().then(function (docxLib) {
            if (!docxLib || typeof docxLib.buildGeneralHandoutDocx !== 'function' || !window.AlloPacketZip) {
              say('Could not load the Word document builder on this page. Reload and try again.');
              return;
            }
            var model = window.AlloPacketResultsMathUi.buildClassMathHeatmapDocxModel(cg, { today: today(), reader: reader });
            var fname = 'class-math-misconception-heatmap__' + today() + '.docx';
            var built = docxLib.buildGeneralHandoutDocx(model, {
              zip: window.AlloPacketZip,
              filename: fname,
              mathTypography: true,
              hideHeaderFields: true,
              answerKeyOn: false,
            });
            if (built && docxLib.downloadDocx(built)) {
              say('Downloaded Class PLC / MTSS Math Misconception Heatmap (.docx).');
            } else {
              say('Could not save the Class Math Heatmap in this browser.');
            }
          }).catch(function () {
            say('Could not build the Class Math Heatmap.');
          }).then(function () {
            if (triggerBtn) triggerBtn.disabled = false;
          });
        },
      });
      if (hmPanel) host.appendChild(hmPanel);
    }
    if (hasGroupSecMath) {
      var gSm = el('section', 'help-needed-section');
      gSm.setAttribute('data-group-secondary-math', '1');
      add(gSm, el('h4', 'learner-sub', 'Grades 6\u201312 Interactive Math Progress & Flexible Groups'));
      add(gSm, el('p', 'hint', groupSecMath.disclaimer));
      if (groupSecMath.summaryLine) add(gSm, el('p', 'hint', groupSecMath.summaryLine));
      var gSmSignalBits = [];
      if (groupSecMath.formGrowth && groupSecMath.formGrowth.summary) gSmSignalBits.push(groupSecMath.formGrowth.summary);
      if (groupSecMath.errorAnalysisPassed > 0) gSmSignalBits.push('Worked-example error analysis passed: ' + groupSecMath.errorAnalysisPassed);
      var gSmHl = groupSecMath.hintLadderCounts || { step1: 0, step2: 0, step3: 0 };
      if ((gSmHl.step1 + gSmHl.step2 + gSmHl.step3) > 0) {
        gSmSignalBits.push('Hint Ladder uses: Step 1 (' + gSmHl.step1 + '), Step 2 (' + gSmHl.step2 + '), Step 3 (' + gSmHl.step3 + ')');
      }
      if (gSmSignalBits.length) {
        var gSmSigP = el('p', 'note', gSmSignalBits.join(' \u00b7 ') + '.');
        gSmSigP.setAttribute('data-group-sec-math-signals', '1');
        add(gSm, gSmSigP);
      }
      if (groupSecMath.groups.length) {
        var gSmGrpRows = groupSecMath.groups.map(function (g) {
          return [g.label, String(g.studentCount), g.students.join(', '), g.actionLabel];
        });
        add(gSm, plainTable('Grades 6 to 12 interactive math groups', ['Group', 'Students', 'Code names', 'Suggested live or practice step'], gSmGrpRows, 'wide'));
      }
      if (groupSecMath.studentRows.length) {
        var gSmStuRows = groupSecMath.studentRows.map(function (r) {
          return [r.learner, r.rationalOps, r.proportionsAlgebra, r.geometryData, r.rescueTransfer, r.topMisconceptions, r.nextMove];
        });
        add(gSm, plainTable('Grades 6 to 12 interactive math student matrix', ['Student', 'Rational Ops', 'Proportions & Algebra', 'Geometry & Data', 'Rescue & transfer', 'Misconceptions', 'Next move'], gSmStuRows, 'wide'));
      }
      if (groupSecMath.topMisconceptions.length) {
        var gSmDiagUl = el('ul', 'math-misc-list');
        gSmDiagUl.setAttribute('data-group-sec-math-diags', '1');
        groupSecMath.topMisconceptions.slice(0, 6).forEach(function (m) {
          gSmDiagUl.appendChild(el('li', '', m.label + ' \u2014 ' + m.students.join(', ') + ' (' + m.count + ')'));
        });
        add(gSm, el('p', 'hint', 'Shared Grades 6\u201312 misconception patterns:'), gSmDiagUl);
        var gSmCraBox = buildCraCoachingCards(groupSecMath.topMisconceptions, 'data-group-sec-cra');
        if (gSmCraBox) add(gSm, gSmCraBox);
      }
      var gSmActions = el('div', 'next-practice-links no-print');
      if (!hasGroupMathDi) {
        gSmActions.appendChild(makeMathSmallGroupBriefDocxButton(groupMathDi, groupSecMath, groupMathPlace, shown));
      }
      gSmActions.appendChild(makeTieredMathClassZipButton(groupSecMath, shown));
      if (typeof reader.groupSecondaryMathCsv === 'function') {
        var gSmCsvBtn = button('btn btn-small', 'Download 6\u201312 Interactive Math CSV');
        gSmCsvBtn.setAttribute('data-group-sec-math-csv', '1');
        gSmCsvBtn.addEventListener('click', function () {
          saveFile('grades-6-12-interactive-math-class__' + today() + '.csv', reader.groupSecondaryMathCsv(shown), 'text/csv;charset=utf-8');
          say('Downloaded Grades 6 to 12 interactive math class CSV.');
        });
        gSmActions.appendChild(gSmCsvBtn);
      }
      var seenSmHref = Object.create(null);
      groupSecMath.groups.forEach(function (g) {
        var batches = Array.isArray(g.groupBatches) && g.groupBatches.length ? g.groupBatches : [{ label: 'Group', href: g.href }];
        batches.forEach(function (bt) {
          if (!bt.href || seenSmHref[bt.href]) return;
          seenSmHref[bt.href] = true;
          gSmActions.appendChild(navButton(batches.length > 1 ? (g.actionLabel + ' \u2014 ' + bt.label) : g.actionLabel, bt.href));
        });
        if (g.practiceHref && !seenSmHref[g.practiceHref]) {
          seenSmHref[g.practiceHref] = true;
          gSmActions.appendChild(navButton('Assign practice: ' + g.label.split(' \u2014 ')[0], g.practiceHref));
        }
      });
      add(gSm, gSmActions);
      host.appendChild(gSm);
    }
    if (hasGroupMathPlace) {
      var gMp = el('section', 'help-needed-section');
      gMp.setAttribute('data-group-math-placement', '1');
      add(gMp, el('h4', 'learner-sub', 'Grades 6\u201312 3-Strand Math Placement Groups & Class Overview'));
      add(gMp, el('p', 'hint', groupMathPlace.disclaimer));
      if (groupMathPlace.summaryLine) add(gMp, el('p', 'hint', groupMathPlace.summaryLine));
      if (window.AlloPacketResultsMathUi && typeof window.AlloPacketResultsMathUi.renderPlacementMstAndDiagSection === 'function') {
        var gMpMstEl = window.AlloPacketResultsMathUi.renderPlacementMstAndDiagSection(doc, groupMathPlace, { scope: 'group', learners: shown, reader: reader });
        if (gMpMstEl) add(gMp, gMpMstEl);
      }
      if (groupMathPlace.groups.length) {
        var gMpGrpRows = groupMathPlace.groups.map(function (g) {
          return [g.label, String(g.studentCount), g.students.join(', '), g.actionLabel];
        });
        add(gMp, plainTable('Grades 6 to 12 math placement groups', ['Group', 'Students', 'Code names', 'Suggested live or practice step'], gMpGrpRows, 'wide'));
      }
      if (groupMathPlace.studentRows.length) {
        var gMpStuRows = groupMathPlace.studentRows.map(function (r) {
          return [r.learner, r.rationalOps, r.proportionsAlgebra, r.geometryData, r.k5BridgeNudge ? 'Zone 1 < 60% (K\u20135 bridge)' : 'Not flagged', r.nextMove];
        });
        add(gMp, plainTable('Grades 6 to 12 math placement matrix', ['Student', 'Rational Ops', 'Proportions & Algebra', 'Geometry & Data', 'Foundational bridge', 'Next move'], gMpStuRows, 'wide'));
      }
      var gMpActions = el('div', 'next-practice-links no-print');
      if (!hasGroupMathDi && !hasGroupSecMath) {
        gMpActions.appendChild(makeMathSmallGroupBriefDocxButton(groupMathDi, groupSecMath, groupMathPlace, shown));
      }
      gMpActions.appendChild(makeTieredMathClassZipButton(groupMathPlace, shown));
      if (typeof reader.groupMathPlacementCsv === 'function') {
        var gMpCsvBtn = button('btn btn-small', 'Download 6\u201312 Math Placement CSV');
        gMpCsvBtn.setAttribute('data-group-math-placement-csv', '1');
        gMpCsvBtn.addEventListener('click', function () {
          saveFile('grades-6-12-math-placement-class__' + today() + '.csv', reader.groupMathPlacementCsv(shown), 'text/csv;charset=utf-8');
          say('Downloaded Grades 6 to 12 math placement class CSV.');
        });
        gMpActions.appendChild(gMpCsvBtn);
      }
      var seenMpHref = Object.create(null);
      groupMathPlace.groups.forEach(function (g) {
        var batches = Array.isArray(g.groupBatches) && g.groupBatches.length ? g.groupBatches : [{ label: 'Group', href: g.href }];
        batches.forEach(function (bt) {
          if (!bt.href || seenMpHref[bt.href]) return;
          seenMpHref[bt.href] = true;
          var btnText = batches.length > 1 ? (g.actionLabel + ' \u2014 ' + bt.label) : g.actionLabel;
          gMpActions.appendChild(navButton(btnText, bt.href));
        });
      });
      add(gMp, gMpActions);
      host.appendChild(gMp);
    }
    if (hasGroupSecLit) {
      var gSec = el('section', 'help-needed-section');
      gSec.setAttribute('data-group-secondary-literacy', '1');
      add(gSec, el('h4', 'learner-sub', 'Grades 6\u201312 Flexible Intervention Groups & Class Overview'));
      add(gSec, el('p', 'hint', groupSecLit.disclaimer));
      if (groupSecLit.summaryLine) add(gSec, el('p', 'hint', groupSecLit.summaryLine));
      if (groupSecLit.groups.length) {
        var gSecGrpRows = groupSecLit.groups.map(function (g) {
          return [g.label, String(g.studentCount), g.students.join(', '), g.focusItems.join(', ') || 'General track pacing', g.actionLabel];
        });
        add(gSec, plainTable('Grades 6 to 12 flexible intervention groups', ['Group', 'Students', 'Code names', 'Shared focus', 'Suggested live or practice step'], gSecGrpRows, 'wide'));
      }
      if (groupSecLit.studentRows.length) {
        var gSecStuRows = groupSecLit.studentRows.map(function (r) {
          return [r.learner, r.wordStudy, r.grammar, r.comprehension, r.growthTrend || '\u2014', String(r.cerCount), r.topSupports, r.nextMove];
        });
        add(gSec, plainTable('Grades 6 to 12 student strand matrix', ['Student', 'Word Study', 'Grammar', 'Comprehension', 'Growth trend', 'CER', 'Supports', 'Next move'], gSecStuRows, 'wide'));
      }
      var gSecActions = el('div', 'next-practice-links no-print');
      if (typeof reader.groupSecondaryLiteracyCsv === 'function') {
        var gSecCsvBtn = button('btn btn-small', 'Download Grades 6\u201312 Class CSV');
        gSecCsvBtn.setAttribute('data-group-sec-csv', '1');
        gSecCsvBtn.addEventListener('click', function () {
          var csv = reader.groupSecondaryLiteracyCsv(shown);
          saveFile('grades-6-12-literacy-class__' + today() + '.csv', csv, 'text/csv;charset=utf-8');
          say('Downloaded Grades 6 to 12 literacy class summary CSV.');
        });
        gSecActions.appendChild(gSecCsvBtn);
      }
      if (typeof reader.groupSecondaryLiteracyPrintHtml === 'function') {
        var gSecPrintBtn = button('btn btn-small', 'Print Class Grouping Plan (.html)');
        gSecPrintBtn.setAttribute('data-group-sec-print', '1');
        gSecPrintBtn.addEventListener('click', function () {
          var planHtml = reader.groupSecondaryLiteracyPrintHtml(groupSecLit);
          if (planHtml) {
            saveFile('grades-6-12-class-grouping-plan__' + today() + '.html', planHtml, 'text/html;charset=utf-8');
            say('Downloaded printable 1-page Grades 6 to 12 class grouping plan.');
          }
        });
        gSecActions.appendChild(gSecPrintBtn);
      }
      if (typeof reader.secondaryLiteracyProfileHtml === 'function') {
        var gSecZipLang = el('select', 'btn btn-small');
        gSecZipLang.setAttribute('aria-label', 'Class conference profiles language');
        gSecZipLang.setAttribute('data-group-sec-profile-lang', '1');
        secondaryProfileLangPairs(true).forEach(function (pair) {
          var opt = doc.createElement('option');
          opt.value = pair[0];
          opt.textContent = pair[1];
          gSecZipLang.appendChild(opt);
        });
        gSecActions.appendChild(gSecZipLang);

        var gSecZipBtn = button('btn btn-small', 'Download All Student Profiles (.zip)');
        gSecZipBtn.setAttribute('data-group-sec-profiles-zip', '1');
        gSecZipBtn.addEventListener('click', function () {
          var chosenLang = String(gSecZipLang.value || 'en').toLowerCase();
          gSecZipBtn.disabled = true;
          say('Preparing Grades 6 to 12 conference profiles ZIP...');
          ensureDocxTools().then(function () {
            if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
              say('Could not load ZIP builder. Reload this page and try again.');
              return;
            }
            var zip = window.AlloPacketZip.create();
            var enc = typeof window.TextEncoder === 'function' ? new window.TextEncoder() : null;
            var toBytes = function (str) {
              if (enc) return enc.encode(String(str || ''));
              var out = new Uint8Array(str.length);
              for (var i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 255;
              return out;
            };
            var planName = '00_Class_Intervention_Rotation_Plan' + '.html';
            var planHtml = typeof reader.groupSecondaryLiteracyPrintHtml === 'function' ? reader.groupSecondaryLiteracyPrintHtml(groupSecLit) : '';
            if (planHtml) zip.add(planName, toBytes(planHtml));
            if (typeof reader.groupSecondaryLiteracyCsv === 'function') {
              zip.add('grades-6-12-class-summary' + '.csv', toBytes(reader.groupSecondaryLiteracyCsv(shown)));
            }
            var added = 0;
            shown.forEach(function (stu) {
              var sRep = reader.secondaryLiteracyReport(stu.sessions || [], stu.label);
              if (!sRep || !sRep.hasData) return;
              added += 1;
              var langSuffix = chosenLang !== 'en' ? ('_en_' + chosenLang) : '';
              var fname = two(added) + '_' + fileSafeName(stu.label, 'student') + '_literacy_profile' + langSuffix + '.html';
              zip.add(fname, toBytes(reader.secondaryLiteracyProfileHtml(sRep, stu.label, { lang: chosenLang })));
            });
            var prod = productName();
            var readme = [
              (prod ? (prod + ' \u2014 ') : '') + 'Grades 6-12 Offline Conference & MTSS Pack (' + today() + ')',
              'Profile language: ' + (chosenLang === 'en' ? 'English only' : ('Bilingual EN/' + chosenLang.toUpperCase())),
              'Included: ' + planName + ', grades-6-12-class-summary.csv, and ' + added + ' individual 1-page student literacy profile(s).',
              'Every file opens locally with zero scripts and zero internet connections (connect-src none).',
              HONEST,
            ].join('\r\n') + '\r\n';
            zip.add('README-grades-6-12-conferences.txt', toBytes(readme));
            var parts = zip.finish();
            var zname = 'grades-6-12-conference-profiles__' + (chosenLang !== 'en' ? ('en-' + chosenLang + '__') : '') + today() + '.zip';
            if (saveZipBlob(zname, parts)) {
              say('Downloaded Grades 6 to 12 conference profiles ZIP (' + added + ' students).');
            } else {
              say('Could not save the Grades 6 to 12 conference profiles ZIP in this browser.');
            }
          }).catch(function () {
            say('Could not build the Grades 6 to 12 conference profiles ZIP.');
          }).then(function () {
            gSecZipBtn.disabled = false;
          });
        });
        gSecActions.appendChild(gSecZipBtn);
      }
      if (typeof reader.groupSecondaryLiteracyBriefText === 'function') {
        var gSecCopyBtn = button('btn btn-small', 'Copy Class Huddle Brief');
        gSecCopyBtn.setAttribute('data-group-sec-copy', '1');
        var gSecBriefStatus = el('span', 'hint', '');
        gSecBriefStatus.setAttribute('role', 'status');
        gSecCopyBtn.addEventListener('click', function () {
          var brief = reader.groupSecondaryLiteracyBriefText(groupSecLit);
          var doneCopy = function () {
            gSecCopyBtn.textContent = 'Copied brief';
            gSecBriefStatus.textContent = 'Copied Grades 6\u201312 class huddle brief.';
            window.setTimeout(function () { gSecCopyBtn.textContent = 'Copy Class Huddle Brief'; }, 2000);
          };
          try {
            if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
              window.navigator.clipboard.writeText(brief).then(doneCopy, function () { gSecBriefStatus.textContent = brief; });
            } else {
              gSecBriefStatus.textContent = brief;
            }
          } catch (_) {
            gSecBriefStatus.textContent = brief;
          }
        });
        gSecActions.appendChild(gSecCopyBtn);
        gSecActions.appendChild(gSecBriefStatus);
      }
      groupSecLit.groups.slice(0, 3).forEach(function (g) {
        if (!g.href) return;
        var gActLink = navButton(g.actionLabel, g.href);
        gActLink.setAttribute('data-group-sec-launch', g.key);
        gSecActions.appendChild(gActLink);
      });
      add(gSec, gSecActions);
      host.appendChild(gSec);
    }
    if (hasGroupHelp) {
      var sec = el('section', 'help-needed-section');
      sec.setAttribute('data-group-help-needed', '');
      add(sec, el('h4', 'learner-sub', 'Help needed across this group'));
      add(sec, el('p', 'hint', 'Counts from these files only. Not compared with any published score. Use the student code names below to form a small group.'));
      var copySaid = el('p', 'copy-names-said no-print', '');
      copySaid.setAttribute('role', 'status');
      var copyBox = el('div', 'copy-names-wrap no-print');
      copyBox.hidden = true;
      function makeCopyBtn(skillName, names) {
        var btn = button('btn btn-text btn-small no-print copy-names', 'Copy names');
        btn.setAttribute('data-group-help-copy', skillName);
        btn.setAttribute('aria-label', 'Copy student names needing help for ' + skillName);
        btn.addEventListener('click', function () {
          var text = names.join('\n');
          var manual = function () {
            copyBox.textContent = '';
            var area = el('textarea', 'copy-names-box');
            area.readOnly = true;
            area.rows = Math.min(6, Math.max(2, names.length));
            area.setAttribute('aria-label', 'Student code names to copy');
            area.value = text;
            copyBox.appendChild(area);
            copyBox.hidden = false;
            var msg = 'Select and copy the ' + count(names.length, 'name') + ' below to paste into a batch file.';
            copySaid.textContent = msg;
            say(msg);
            area.focus();
            area.select();
          };
          var onCopied = function () {
            copyBox.hidden = true;
            var msg = 'Copied ' + count(names.length, 'name') + ' for ' + skillName + ' (one per line for batch files).';
            copySaid.textContent = msg;
            say(msg);
          };
          var execFallback = function () {
            var prevFocus = document && document.activeElement;
            var ta = null;
            var ok = false;
            try {
              if (document && document.body && typeof document.execCommand === 'function') {
                ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
                document.body.appendChild(ta); ta.focus(); ta.select();
                ok = document.execCommand('copy');
              }
            } catch (_) {
            } finally {
              if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
              try { if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
            }
            if (ok) { onCopied(); return; }
            manual();
          };
          try {
            window.navigator.clipboard.writeText(text).then(onCopied, execFallback);
          } catch (_) { execFallback(); }
        });
        return btn;
      }
      var grpRows = rows.map(function (r) {
        var whoCell = r.neededHelp.length
          ? [r.neededHelp.join(', '), makeCopyBtn(r.name, r.neededHelp)]
          : 'All right with no help';
        return [r.name, String(r.students), r.rightNoHelp + ' of ' + r.items, r.mostCommonStep || 'None', whoCell];
      });
      add(sec, plainTable('Help needed across this group', ['Skill', 'Students', 'Right with no help', 'Most common step', 'Students who needed help'], grpRows, 'wide'));
      add(sec, copySaid, copyBox);
      if (typeof reader.groupHelpNeededCsv === 'function') {
        var csvBtn = button('btn btn-small no-print', 'Download group help-needed CSV');
        csvBtn.setAttribute('data-group-help-csv', '');
        csvBtn.addEventListener('click', function () {
          var csv = reader.groupHelpNeededCsv(shown, state.openMarks);
          saveFile('group-help-needed__' + today() + '.csv', csv, 'text/csv;charset=utf-8');
          say('Downloaded group help-needed spreadsheet.');
        });
        add(sec, add(el('div', 'row no-print'), csvBtn));
      }
      host.appendChild(sec);
    }
    if (hasGroupScaf) {
      var scSec = el('section', 'help-needed-section');
      scSec.setAttribute('data-group-literacy-scaffolds', '1');
      add(scSec, el('h4', 'learner-sub', 'Decoding & spelling scaffolds used across this group'));
      add(scSec, el('p', 'hint', groupScaffolds.disclaimer));
      if (groupScaffolds.summaryLine) add(scSec, el('p', 'hint', groupScaffolds.summaryLine));
      var scRows = groupScaffolds.rows.slice(0, 12).map(function (r) {
        return [
          r.word,
          r.activities.join(', '),
          r.scaffolds.join(', '),
          r.students.join(', '),
          r.stillMissedCount ? (r.stillMissedCount + ' still missed') : 'Right after scaffold',
        ];
      });
      add(scSec, plainTable('Decoding and spelling scaffolds across this group', ['Word', 'Activity', 'Scaffolds used', 'Students', 'Outcome'], scRows, 'wide'));
      if (groupScaffolds.persistentSummary) {
        var gLitPers = el('p', 'note', groupScaffolds.persistentSummary);
        gLitPers.setAttribute('data-group-literacy-persistent', '1');
        add(scSec, gLitPers);
      }
      var scActions = el('div', 'next-practice-links no-print');
      if (typeof reader.groupLiteracyScaffoldCsv === 'function') {
        var gScCsvBtn = button('btn btn-small', 'Download group scaffolds CSV');
        gScCsvBtn.setAttribute('data-group-literacy-scaffolds-csv', '');
        gScCsvBtn.addEventListener('click', function () {
          var csv = reader.groupLiteracyScaffoldCsv(shown);
          saveFile('group-decoding-spelling-scaffolds__' + today() + '.csv', csv, 'text/csv;charset=utf-8');
          say('Downloaded group decoding and spelling scaffolds spreadsheet.');
        });
        scActions.appendChild(gScCsvBtn);
      }
      if (groupScaffolds.wordsToReteach && groupScaffolds.wordsToReteach.length) {
        var grpPhonicsScript = navButton('Open Phonics Teacher script for group words', 'packets-make.html#rehearse=' + encodeURIComponent(groupScaffolds.wordsToReteach.join(',')) + '&script=1');
        grpPhonicsScript.setAttribute('data-group-literacy-scaffolds-script', '1');
        scActions.appendChild(grpPhonicsScript);
        var grpCardsScript = navButton('Open Word-Card drill script', 'packets-present-export.html#words=' + encodeURIComponent(groupScaffolds.wordsToReteach.join(',')) + '&script=1');
        grpCardsScript.setAttribute('data-group-literacy-scaffolds-cards', '1');
        scActions.appendChild(grpCardsScript);
        var grpScBlendWords = groupScaffolds.wordsToReteach.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(String(w || '').trim()); }).slice(0, 12);
        if (grpScBlendWords.length) {
          var grpScBlend = navButton('Teach & blend group words', 'packets-make.html#rehearse=' + encodeURIComponent(grpScBlendWords.join(',')) + '&teach=words');
          grpScBlend.setAttribute('data-group-literacy-scaffolds-blend', '1');
          scActions.appendChild(grpScBlend);
          var gScCodes = [];
          (groupScaffolds.rows || []).forEach(function (r) {
            (r.students || []).forEach(function (c) { if (c && gScCodes.indexOf(c) < 0 && gScCodes.length < 6) gScCodes.push(c); });
          });
          var gScTail = gScCodes.length ? ('&learners=' + encodeURIComponent(gScCodes.join(','))) : '';
          var gSpBtn = navButton('Teach spelling live', 'packets-spelling-teach.html#words=' + encodeURIComponent(grpScBlendWords.join(',')) + gScTail);
          gSpBtn.setAttribute('data-group-spelling-teach-live', '1');
          scActions.appendChild(gSpBtn);
          var gChBtn = navButton('Word-chaining live', 'packets-chain-teach.html#words=' + encodeURIComponent(grpScBlendWords.join(',')) + gScTail);
          gChBtn.setAttribute('data-group-chain-teach-live', '1');
          scActions.appendChild(gChBtn);
          var gMoBtn = navButton('Peel morphemes live', 'packets-morphology-teach.html#words=' + encodeURIComponent(grpScBlendWords.join(',')) + gScTail);
          gMoBtn.setAttribute('data-group-morphology-teach-live', '1');
          scActions.appendChild(gMoBtn);
        }
      }
      add(scSec, scActions);
      host.appendChild(scSec);
    }
    if (hasGroupVocab) {
      var gvSec = el('section', 'help-needed-section');
      gvSec.setAttribute('data-group-vocab-teaching', '1');
      add(gvSec, el('h4', 'learner-sub', 'Response to vocabulary teaching across this group'));
      add(gvSec, el('p', 'hint', groupVocabTeach.disclaimer));
      if (groupVocabTeach.summaryLine) add(gvSec, el('p', 'hint', groupVocabTeach.summaryLine));
      var gvRows = groupVocabTeach.rows.slice(0, 12).map(function (r) {
        return [
          r.word,
          String(r.studentCount),
          String(r.heldCount),
          String(r.partlyCount + r.notYetCount),
          r.reteachStudents.length ? r.reteachStudents.join(', ') : 'All checked held',
        ];
      });
      add(gvSec, plainTable('Response to vocabulary teaching across this group', ['Word', 'Students taught', 'Held', 'Partly / Not yet', 'Students to reteach'], gvRows, 'wide'));
      if (groupVocabTeach.persistentSummary) {
        var gVocPers = el('p', 'note', groupVocabTeach.persistentSummary);
        gVocPers.setAttribute('data-group-vocab-persistent', '1');
        add(gvSec, gVocPers);
      }
      var gvActions = el('div', 'next-practice-links no-print');
      if (typeof reader.groupVocabTeachingCsv === 'function') {
        var gvCsvBtn = button('btn btn-small', 'Download group vocab teaching CSV');
        gvCsvBtn.setAttribute('data-group-vocab-teaching-csv', '');
        gvCsvBtn.addEventListener('click', function () {
          var csv = reader.groupVocabTeachingCsv(shown);
          saveFile('group-vocab-teaching__' + today() + '.csv', csv, 'text/csv;charset=utf-8');
          say('Downloaded group vocabulary teaching spreadsheet.');
        });
        gvActions.appendChild(gvCsvBtn);
      }
      if (groupVocabTeach.wordsToReteach && groupVocabTeach.wordsToReteach.length) {
        var gvScript = navButton('Open Vocabulary Teacher script for group words', 'packets-vocab.html#rehearse=' + encodeURIComponent(groupVocabTeach.wordsToReteach.join(',')) + '&script=1');
        gvScript.setAttribute('data-group-vocab-teaching-script', '1');
        gvActions.appendChild(gvScript);
        var gvCards = navButton('Open Word-Card drill script', 'packets-present-export.html#words=' + encodeURIComponent(groupVocabTeach.wordsToReteach.join(',')) + '&script=1');
        gvCards.setAttribute('data-group-vocab-teaching-cards', '1');
        gvActions.appendChild(gvCards);
        var gvBlendWords = groupVocabTeach.wordsToReteach.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(String(w || '').trim()); }).slice(0, 12);
        if (gvBlendWords.length) {
          var gvBlend = navButton('Teach & blend group words', 'packets-make.html#rehearse=' + encodeURIComponent(gvBlendWords.join(',')) + '&teach=words');
          gvBlend.setAttribute('data-group-vocab-teaching-blend', '1');
          gvActions.appendChild(gvBlend);
        }
        var gVocCodes = [];
        (groupVocabTeach.rows || []).forEach(function (r) {
          (r.reteachStudents || r.students || []).forEach(function (c) { if (c && gVocCodes.indexOf(c) < 0 && gVocCodes.length < 6) gVocCodes.push(c); });
        });
        var gVocLive = navButton('Teach vocab live', 'packets-vocab-teach.html#words=' + encodeURIComponent(groupVocabTeach.wordsToReteach.join(',')) + (gVocCodes.length ? ('&learners=' + encodeURIComponent(gVocCodes.join(','))) : ''));
        gVocLive.setAttribute('data-group-vocab-teach-live', '1');
        gvActions.appendChild(gVocLive);
      }
      add(gvSec, gvActions);
      host.appendChild(gvSec);
    }
    if (hasGroupQn) {
      var qnSec = el('section', 'help-needed-section');
      qnSec.setAttribute('data-group-quick-naming', '1');
      add(qnSec, el('h4', 'learner-sub', 'Quick Naming incremental rehearsal across this group'));
      add(qnSec, el('p', 'hint', groupQuickNaming.disclaimer));
      if (groupQuickNaming.summaryLine) add(qnSec, el('p', 'hint', groupQuickNaming.summaryLine));
      var qnRows = groupQuickNaming.rows.slice(0, 12).map(function (r) {
        return [
          r.symbol,
          String(r.studentCount),
          String(r.heldCount),
          String(r.partlyCount + r.notYetCount),
          r.reteachStudents.length ? r.reteachStudents.join(', ') : 'All checked held',
        ];
      });
      add(qnSec, plainTable('Quick Naming incremental rehearsal across this group', ['Symbol', 'Students practiced', 'Held', 'Partly / Not yet', 'Students to rehearse'], qnRows, 'wide'));
      var qnActions = el('div', 'next-practice-links no-print');
      if (typeof reader.groupQuickNamingRehearsalCsv === 'function') {
        var qnCsvBtn = button('btn btn-small', 'Download group Quick Naming CSV');
        qnCsvBtn.setAttribute('data-group-quick-naming-csv', '');
        qnCsvBtn.addEventListener('click', function () {
          var csv = reader.groupQuickNamingRehearsalCsv(shown);
          saveFile('group-quick-naming-rehearsal__' + today() + '.csv', csv, 'text/csv;charset=utf-8');
          say('Downloaded group Quick Naming rehearsal spreadsheet.');
        });
        qnActions.appendChild(qnCsvBtn);
      }
      if (groupQuickNaming.symbolsToRehearse && groupQuickNaming.symbolsToRehearse.length) {
        var qnScript = navButton('Open Quick Naming Teacher DI script', 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(groupQuickNaming.symbolsToRehearse.join(',')) + '&script=1');
        qnScript.setAttribute('data-group-quick-naming-script', '1');
        qnActions.appendChild(qnScript);
      }
      add(qnSec, qnActions);
      host.appendChild(qnSec);
    }
    if (hasGroupCompDi) {
      var gcdSec = el('section', 'help-needed-section');
      gcdSec.setAttribute('data-group-comp-di-card', '1');
      add(gcdSec, el('h4', 'learner-sub', 'Comprehension, fluency & visual-cue scaffolds across this group'));
      add(gcdSec, el('p', 'hint', groupCompDi.disclaimer));
      if (groupCompDi.summaryLine) add(gcdSec, el('p', 'hint', groupCompDi.summaryLine));
      var gcdRows = groupCompDi.rows.slice(0, 12).map(function (r) {
        return [r.domain, r.label, String(r.studentCount), String(r.totalUses), r.students.join(', '), r.recommendation];
      });
      add(gcdSec, plainTable('Comprehension and fluency scaffolds across this group', ['Domain', 'Signal', 'Students', 'Uses', 'Codes', 'Next teaching move'], gcdRows, 'wide'));
      var gcdActions = el('div', 'next-practice-links no-print');
      if (typeof reader.groupComprehensionDiCsv === 'function') {
        var gcdCsvBtn = button('btn btn-small', 'Download group comprehension DI CSV');
        gcdCsvBtn.setAttribute('data-group-comp-di-csv', '1');
        gcdCsvBtn.addEventListener('click', function () {
          var csv = reader.groupComprehensionDiCsv(shown);
          saveFile('group-comprehension-di-scaffolds__' + today() + '.csv', csv, 'text/csv;charset=utf-8');
          say('Downloaded group comprehension and fluency scaffolds spreadsheet.');
        });
        gcdActions.appendChild(gcdCsvBtn);
      }
      var seenGcdHref = Object.create(null);
      var gcdFluencyCodes = [];
      var gcdSentCodes = [];
      groupCompDi.rows.forEach(function (r) {
        if ((/Read-Along|Maze/i.test(String(r.domain || '')) || r.key === 'echoread' || r.key === 'evidencejump') && Array.isArray(r.students)) {
          r.students.forEach(function (c) { if (c && gcdFluencyCodes.indexOf(c) < 0 && gcdFluencyCodes.length < 6) gcdFluencyCodes.push(c); });
        }
        if ((/Sentence|Sequence/i.test(String(r.domain || '')) || r.key === 'sentence_routine' || r.key === 'diag_seq_anchor') && Array.isArray(r.students)) {
          r.students.forEach(function (c) { if (c && gcdSentCodes.indexOf(c) < 0 && gcdSentCodes.length < 6) gcdSentCodes.push(c); });
        }
        if (!r.href || seenGcdHref[r.href] || gcdActions.children.length >= 4) return;
        seenGcdHref[r.href] = true;
        gcdActions.appendChild(navButton(r.linkLabel || 'Open Teacher DI script', r.href));
      });
      if (gcdFluencyCodes.length) {
        var gFlBtn = navButton('Teach fluency live', 'packets-fluency-teach.html#learners=' + encodeURIComponent(gcdFluencyCodes.join(',')));
        gFlBtn.setAttribute('data-group-fluency-teach-live', '1');
        gcdActions.appendChild(gFlBtn);
      }
      if (gcdSentCodes.length) {
        var gSeBtn = navButton('Teach sentences live', 'packets-sentence-teach.html#learners=' + encodeURIComponent(gcdSentCodes.join(',')));
        gSeBtn.setAttribute('data-group-sentence-teach-live', '1');
        gcdActions.appendChild(gSeBtn);
      }
      add(gcdSec, gcdActions);
      host.appendChild(gcdSec);
    }
    if (hasGroupMathDi) {
      var gmdSec = el('section', 'help-needed-section');
      gmdSec.setAttribute('data-group-math-di-card', '1');
      add(gmdSec, el('h4', 'learner-sub', 'Math, manipulative, STEM & life skills teaching focus across this group'));
      add(gmdSec, el('p', 'hint', groupMathDi.disclaimer));
      if (groupMathDi.summaryLine) add(gmdSec, el('p', 'hint', groupMathDi.summaryLine));
      var gmdRows = [];
      (groupMathDi.routineRows || []).slice(0, 8).forEach(function (r) {
        gmdRows.push(['Visual Math Lesson', r.title, String(r.studentCount), String(r.totalProblems), r.students.join(', ')]);
      });
      groupMathDi.factRows.slice(0, 8).forEach(function (r) {
        gmdRows.push(['Math Fact', r.fact, String(r.studentCount), String(r.totalTaught), r.students.join(', ')]);
      });
      (groupMathDi.accurateButSlowRows || []).slice(0, 8).forEach(function (r) {
        gmdRows.push(['Accurate but Slow (>4s)', r.fact + ' (' + (r.maxRecallMs / 1000).toFixed(1) + 's max)', String(r.studentCount), String(r.totalCount), r.students.join(', ')]);
      });
      groupMathDi.misconceptionRows.slice(0, 8).forEach(function (r) {
        gmdRows.push([r.activityName, r.label, String(r.studentCount), String(r.totalUses), r.students.join(', ')]);
      });
      (groupMathDi.checkPatternRows || []).slice(0, 6).forEach(function (r) {
        gmdRows.push(['Math Check Pattern', r.label, String(r.studentCount), String(r.totalCount), r.students.join(', ')]);
      });
      (groupMathDi.studioRows || []).forEach(function (r) {
        gmdRows.push([r.activityName, r.label + (r.toolsUsed.length ? (' (' + r.toolsUsed.join(', ') + ')') : ''), String(r.studentCount), String(r.totalHelp), r.students.join(', ')]);
      });
      (groupMathDi.wordProblemRows || []).forEach(function (r) {
        gmdRows.push([r.activityName, r.label, String(r.studentCount), String(r.totalMissed), r.students.join(', ')]);
      });
      if (gmdRows.length) {
        add(gmdSec, plainTable('Math, STEM, and life skills teaching focus across this group', ['Domain', 'Fact or misconception', 'Students', 'Count', 'Codes'], gmdRows, 'wide'));
      }
      if (groupMathDi.persistentRows && groupMathDi.persistentRows.length) {
        var gPers = el('p', 'note', 'Repeatedly missed across 2+ dates: ' + groupMathDi.persistentRows.slice(0, 4).map(function (p) { return p.label + ' (' + p.students.join(', ') + ')'; }).join('; ') + ' \u2014 consider stepping back to a concrete manipulative model.');
        gPers.setAttribute('data-group-math-persistent', '1');
        add(gmdSec, gPers);
      }
      var gmdCraBox = buildCraCoachingCards(
        (groupMathDi.misconceptionRows || []).concat(groupMathDi.checkPatternRows || []),
        'data-group-math-cra'
      );
      if (gmdCraBox) add(gmdSec, gmdCraBox);
      var gmdActions = el('div', 'next-practice-links no-print');
      gmdActions.appendChild(makeMathSmallGroupBriefDocxButton(groupMathDi, groupSecMath, groupMathPlace, shown));
      if (typeof reader.groupMathTeachingCsv === 'function') {
        var gmdCsvBtn = button('btn btn-small', 'Download group math DI CSV');
        gmdCsvBtn.setAttribute('data-group-math-di-csv', '1');
        gmdCsvBtn.addEventListener('click', function () {
          var csv = reader.groupMathTeachingCsv(shown);
          saveFile('group-math-stem-life-di__' + today() + '.csv', csv, 'text/csv;charset=utf-8');
          say('Downloaded group math, STEM, and life skills DI spreadsheet.');
        });
        gmdActions.appendChild(gmdCsvBtn);
      }
      var seenGmdHref = Object.create(null);
      (groupMathDi.routineRows || []).slice(0, 4).forEach(function (r) {
        if (!r.href || seenGmdHref[r.href]) return;
        seenGmdHref[r.href] = true;
        var gRtBtn = navButton('Reteach: ' + r.title, r.href);
        gRtBtn.setAttribute('data-group-routine-reteach', '1');
        gmdActions.appendChild(gRtBtn);
      });
      if (groupMathDi.factsToReteach.length) {
        var gmdFactsHref = 'packets-math-practice.html#rehearse=' + encodeURIComponent(groupMathDi.factsToReteach.join(',')) + '&script=1';
        seenGmdHref[gmdFactsHref] = true;
        gmdActions.appendChild(navButton('Open Math Fact Teacher script', gmdFactsHref));
        var gmdTeachHref = 'packets-math-teach.html#rehearse=' + encodeURIComponent(groupMathDi.factsToReteach.slice(0, 8).join(','));
        seenGmdHref[gmdTeachHref] = true;
        gmdActions.appendChild(navButton('Teach live in Math Teach Studio', gmdTeachHref));
        var gmdCheckHref = 'packets-check.html#own=' + encodeURIComponent(groupMathDi.factsToReteach.slice(0, 12).join('\n'));
        seenGmdHref[gmdCheckHref] = true;
        var gmdCheckBtn = navButton('Quick check on missed facts', gmdCheckHref);
        gmdCheckBtn.setAttribute('data-group-math-quick-check', '1');
        gmdActions.appendChild(gmdCheckBtn);
      }
      if (groupMathDi.slowFactsToRehearse && groupMathDi.slowFactsToRehearse.length) {
        var gmdSlowHref = 'packets-math-teach.html#rehearse=' + encodeURIComponent(groupMathDi.slowFactsToRehearse.slice(0, 8).join(','));
        if (!seenGmdHref[gmdSlowHref]) {
          seenGmdHref[gmdSlowHref] = true;
          var gmdSlowBtn = navButton('Build automaticity on slow (>4s) facts', gmdSlowHref);
          gmdSlowBtn.setAttribute('data-group-math-slow-rehearse', '1');
          gmdActions.appendChild(gmdSlowBtn);
        }
      }
      var fracStudents = [];
      var pvStudents = [];
      var amStudents = [];
      var tmStudents = [];
      var bsStudents = [];
      var nlStudents = [];
      groupMathDi.misconceptionRows.forEach(function (r) {
        if ((r.activity === 'manip_fraction_bars' || r.code === 'diag_frac_add_den') && Array.isArray(r.students)) {
          r.students.forEach(function (code) {
            if (code && fracStudents.indexOf(code) < 0 && fracStudents.length < 6) fracStudents.push(code);
          });
        }
        if ((r.activity === 'manip_base_ten' || r.code === 'diag_decimal_place' || r.code === 'diag_regroup_carry' || r.code === 'diag_regroup_borrow') && Array.isArray(r.students)) {
          r.students.forEach(function (code) {
            if (code && pvStudents.indexOf(code) < 0 && pvStudents.length < 6) pvStudents.push(code);
          });
        }
        if ((r.activity === 'manip_area_model' || r.code === 'diag_area_partial' || r.code === 'diag_remainder_drop') && Array.isArray(r.students)) {
          r.students.forEach(function (code) {
            if (code && amStudents.indexOf(code) < 0 && amStudents.length < 6) amStudents.push(code);
          });
        }
        if ((r.activity === 'manip_clock' || r.activity === 'life_calendar' || r.activity === 'life_transit') && Array.isArray(r.students)) {
          r.students.forEach(function (code) {
            if (code && tmStudents.indexOf(code) < 0 && tmStudents.length < 6) tmStudents.push(code);
          });
        }
        if ((r.activity === 'manip_balance_scale' || r.code === 'diag_eq_inverse') && Array.isArray(r.students)) {
          r.students.forEach(function (code) {
            if (code && bsStudents.indexOf(code) < 0 && bsStudents.length < 6) bsStudents.push(code);
          });
        }
        if ((r.activity === 'manip_number_line' || r.code === 'diag_sign_error') && Array.isArray(r.students)) {
          r.students.forEach(function (code) {
            if (code && nlStudents.indexOf(code) < 0 && nlStudents.length < 6) nlStudents.push(code);
          });
        }
        if (!r.href || seenGmdHref[r.href] || gmdActions.children.length >= 6) return;
        seenGmdHref[r.href] = true;
        gmdActions.appendChild(navButton('Open ' + r.activityName + ' DI script', r.href));
      });
      (groupMathDi.checkPatternRows || []).forEach(function (r) {
        if ((r.code === 'regrouping_tens' || r.code === 'place_value_align') && Array.isArray(r.students)) {
          r.students.forEach(function (code) {
            if (code && pvStudents.indexOf(code) < 0 && pvStudents.length < 6) pvStudents.push(code);
          });
        }
      });
      if (fracStudents.length) {
        var gFracHref = 'packets-fraction-teach.html#learners=' + encodeURIComponent(fracStudents.join(','));
        if (!seenGmdHref[gFracHref]) {
          seenGmdHref[gFracHref] = true;
          var gFracBtn = navButton('Teach fractions live', gFracHref);
          gFracBtn.setAttribute('data-group-frac-teach-live', '1');
          gmdActions.appendChild(gFracBtn);
        }
      }
      if (pvStudents.length) {
        var gPvHref = 'packets-place-value-teach.html#learners=' + encodeURIComponent(pvStudents.join(','));
        if (!seenGmdHref[gPvHref]) {
          seenGmdHref[gPvHref] = true;
          var gPvBtn = navButton('Teach place value live', gPvHref);
          gPvBtn.setAttribute('data-group-pv-teach-live', '1');
          gmdActions.appendChild(gPvBtn);
        }
      }
      if (amStudents.length) {
        var gAmHref = 'packets-area-model-teach.html#learners=' + encodeURIComponent(amStudents.join(','));
        if (!seenGmdHref[gAmHref]) {
          seenGmdHref[gAmHref] = true;
          var gAmBtn = navButton('Teach area model live', gAmHref);
          gAmBtn.setAttribute('data-group-am-teach-live', '1');
          gmdActions.appendChild(gAmBtn);
        }
      }
      if (tmStudents.length) {
        var gTmHref = 'packets-time-teach.html#learners=' + encodeURIComponent(tmStudents.join(','));
        if (!seenGmdHref[gTmHref]) {
          seenGmdHref[gTmHref] = true;
          var gTmBtn = navButton('Teach time live', gTmHref);
          gTmBtn.setAttribute('data-group-time-teach-live', '1');
          gmdActions.appendChild(gTmBtn);
        }
      }
      if (bsStudents.length) {
        var gBsHref = 'packets-balance-teach.html#learners=' + encodeURIComponent(bsStudents.join(','));
        if (!seenGmdHref[gBsHref]) {
          seenGmdHref[gBsHref] = true;
          var gBsBtn = navButton('Teach equations live', gBsHref);
          gBsBtn.setAttribute('data-group-balance-teach-live', '1');
          gmdActions.appendChild(gBsBtn);
        }
      }
      if (nlStudents.length) {
        var gNlHref = 'packets-number-line-teach.html#learners=' + encodeURIComponent(nlStudents.join(','));
        if (!seenGmdHref[gNlHref]) {
          seenGmdHref[gNlHref] = true;
          var gNlBtn = navButton('Teach number line live', gNlHref);
          gNlBtn.setAttribute('data-group-nl-teach-live', '1');
          gmdActions.appendChild(gNlBtn);
        }
      }
      (groupMathDi.checkPatternRows || []).forEach(function (r) {
        if (r.href && !seenGmdHref[r.href] && gmdActions.children.length < 7) {
          seenGmdHref[r.href] = true;
          gmdActions.appendChild(navButton(r.linkLabel || 'Open Math DI script', r.href));
        }
        if (r.studioHref && r.studioHref !== r.href && !seenGmdHref[r.studioHref] && gmdActions.children.length < 9) {
          seenGmdHref[r.studioHref] = true;
          gmdActions.appendChild(navButton(r.studioLabel || 'Open Visual Teach Studio', r.studioHref));
        }
      });
      if (groupMathDi.studioRows && groupMathDi.studioRows.length) {
        groupMathDi.studioRows.forEach(function (r) {
          var batches = Array.isArray(r.groupBatches) && r.groupBatches.length ? r.groupBatches : [{ label: 'Group', href: r.liveStudioHref || r.href }];
          batches.forEach(function (bt) {
            if (!bt.href || seenGmdHref[bt.href]) return;
            seenGmdHref[bt.href] = true;
            var sTitle = (r.skillTitle && r.skillTitle !== 'Math Intervention Studio') ? r.skillTitle : 'Math Intervention Studio';
            var btnLbl = batches.length > 1 ? ('Teach ' + sTitle + ' live \u2014 ' + bt.label) : ('Open ' + sTitle);
            var stBtn = navButton(btnLbl, bt.href);
            stBtn.setAttribute('data-group-studio-skill', r.key || 'general');
            gmdActions.appendChild(stBtn);
          });
        });
      } else if (groupMathDi.checkPatternRows && groupMathDi.checkPatternRows.length) {
        var studioHref = 'packets-math-studio.html#from=results';
        if (!seenGmdHref[studioHref] && gmdActions.children.length < 10) {
          seenGmdHref[studioHref] = true;
          gmdActions.appendChild(navButton('Open Math Intervention Studio', studioHref));
        }
      }
      if (groupMathDi.wordProblemRows && groupMathDi.wordProblemRows.length) {
        var wpBatches = Array.isArray(groupMathDi.wordProblemRows[0].groupBatches) && groupMathDi.wordProblemRows[0].groupBatches.length
          ? groupMathDi.wordProblemRows[0].groupBatches
          : [{ label: 'Group', href: groupMathDi.wordProblemRows[0].href }];
        wpBatches.forEach(function (bt, bIdx) {
          if (!bt.href || seenGmdHref[bt.href]) return;
          seenGmdHref[bt.href] = true;
          var gWpBtn = navButton(wpBatches.length > 1 ? ('Teach word-problem schemas live \u2014 ' + bt.label) : 'Teach word-problem schemas live', bt.href);
          if (bIdx === 0) gWpBtn.setAttribute('data-group-wp-teach-live', '1');
          gmdActions.appendChild(gWpBtn);
        });
      }
      add(gmdSec, gmdActions);
      host.appendChild(gmdSec);
    }
    if (hasGroupMathFam) {
      var gmfSec = el('section', 'help-needed-section');
      gmfSec.setAttribute('data-group-math-family-mastery', '1');
      add(gmfSec, el('h4', 'learner-sub', 'Math fact-family mastery across this group'));
      add(gmfSec, el('p', 'hint', groupMathFam.disclaimer));
      var gmfRows = groupMathFam.buckets.map(function (b) {
        var famAct = b.firstTryPct < 85
          ? navButton('Teach ' + b.label + ' with the focus group', b.familyHref + (b.studentsNeedingFocus.length ? ('&learners=' + encodeURIComponent(b.studentsNeedingFocus.slice(0, 6).join(','))) : ''))
          : 'Solid';
        return [
          b.label,
          b.firstTryRight + ' / ' + b.items + ' (' + b.firstTryPct + '%)',
          b.status,
          buildBucketTrendCell(b),
          b.sampleMissed.length ? b.sampleMissed.join(', ') : 'None',
          famAct,
        ];
      });
      add(gmfSec, plainTable('Math fact-family mastery across this group', ['Fact family', 'First-try accuracy', 'Status', 'Trend', 'Sample misses', 'Action'], gmfRows, 'wide'));
      var gmfActions = el('div', 'next-practice-links no-print');
      if (typeof reader.mathFamilyMasteryCsv === 'function') {
        var gmfCsvBtn = button('btn btn-small no-print', 'Download math family mastery CSV');
        gmfCsvBtn.setAttribute('data-group-math-family-csv', '1');
        gmfCsvBtn.addEventListener('click', function () {
          saveFile('group-math-family-mastery.csv', reader.mathFamilyMasteryCsv(groupMathFam, 'Group'), 'text/csv;charset=utf-8');
        });
        gmfActions.appendChild(gmfCsvBtn);
      }
      if (typeof reader.mathFamilyFocusOfflineQuizHref === 'function') {
        var gmfQuizHref = reader.mathFamilyFocusOfflineQuizHref(groupMathFam, 'Group');
        if (gmfQuizHref) {
          var gmfQuizBtn = navButton('Offline exit ticket on focus math facts', gmfQuizHref);
          gmfQuizBtn.setAttribute('data-group-math-family-quiz', '1');
          gmfActions.appendChild(gmfQuizBtn);
        }
      }
      if (!hasGroupLitSkill && typeof reader.masteryMatrixBriefHtml === 'function') {
        var gmfBriefBtn = button('btn btn-small no-print', 'Print 1-page MTSS Mastery Brief (.html)');
        gmfBriefBtn.setAttribute('data-group-mastery-brief', '1');
        gmfBriefBtn.addEventListener('click', function () {
          var html = reader.masteryMatrixBriefHtml(groupMathFam, groupLitSkill, { scope: 'Group' });
          if (html) saveFile('group-mtss-mastery-brief__' + today() + '.html', html, 'text/html;charset=utf-8');
        });
        gmfActions.appendChild(gmfBriefBtn);
      }
      if (!hasGroupLitSkill && typeof reader.groupFamilyMasteryNotesHtml === 'function') {
        var gmfLangSel = buildFamilyNoteLangSelect('data-group-family-lang');
        if (gmfLangSel) gmfActions.appendChild(gmfLangSel);
        var gmfFamBtn = button('btn btn-small no-print', 'Print all Family Practice Notes (.html)');
        gmfFamBtn.setAttribute('data-group-family-notes', '1');
        gmfFamBtn.addEventListener('click', function () {
          var lang = gmfLangSel ? String(gmfLangSel.value || '') : '';
          var html = reader.groupFamilyMasteryNotesHtml(shown, { homeLang: lang, bilingualLib: (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null });
          if (html) saveFile('class-family-practice-notes__' + today() + '.html', html, 'text/html;charset=utf-8');
        });
        gmfActions.appendChild(gmfFamBtn);
        var gmfZipBtn = buildGroupMasteryZipButton(shown, groupMathFam, groupLitSkill, gmfLangSel, 'K\u20135 & Math');
        if (gmfZipBtn) gmfActions.appendChild(gmfZipBtn);
        var gmfCopyBtn = buildGroupMasteryCopyButton(groupMathFam, groupLitSkill, 'K\u20135 & Math');
        if (gmfCopyBtn) gmfActions.appendChild(gmfCopyBtn);
      }
      if (!hasGroupLitSkill && typeof reader.masteryFocusWeekPlanJson === 'function') {
        var gmfWpJson = reader.masteryFocusWeekPlanJson(groupMathFam, groupLitSkill, { title: 'Group Math Mastery Focus Rotation' });
        if (gmfWpJson) {
          var gmfWpBtn = button('btn btn-small no-print', 'Download Focus Weekly Rotation (.json)');
          gmfWpBtn.setAttribute('data-group-mastery-week-plan', '1');
          gmfWpBtn.addEventListener('click', function () {
            saveFile('group-mastery-focus-week-plan__' + today() + '.json', gmfWpJson, 'application/json;charset=utf-8');
          });
          gmfActions.appendChild(gmfWpBtn);
        }
      }
      if (!hasGroupLitSkill && typeof reader.masteryFocusWeekPlanHref === 'function') {
        var gmfWpHref = reader.masteryFocusWeekPlanHref(groupMathFam, groupLitSkill, { title: 'Group Math Mastery Focus Weekly Rotation' });
        if (gmfWpHref) {
          var gmfOpenWpBtn = navButton('Plan weekly practice for math fact groups', gmfWpHref);
          gmfOpenWpBtn.setAttribute('data-group-mastery-open-week', '1');
          gmfActions.appendChild(gmfOpenWpBtn);
        }
      }
      if (!hasGroupLitSkill && typeof reader.masteryFocusLessonBlockHref === 'function') {
        var gmfLbHref = reader.masteryFocusLessonBlockHref(groupMathFam, groupLitSkill, { title: 'Group Math Mastery Focus Block' });
        if (gmfLbHref) {
          var gmfLbBtn = navButton('Launch Focus Lesson Block', gmfLbHref);
          gmfLbBtn.setAttribute('data-group-mastery-lesson-block', '1');
          gmfActions.appendChild(gmfLbBtn);
        }
      }
      if (gmfActions.childNodes.length) add(gmfSec, gmfActions);
      host.appendChild(gmfSec);
    }
    if (hasGroupLitSkill) {
      var glsSec = el('section', 'help-needed-section');
      glsSec.setAttribute('data-group-literacy-skill-mastery', '1');
      add(glsSec, el('h4', 'learner-sub', 'Literacy skill-family mastery across this group'));
      add(glsSec, el('p', 'hint', groupLitSkill.disclaimer));
      var glsRows = groupLitSkill.buckets.map(function (b) {
        var skAct = b.firstTryPct < 85 && b.studioHref
          ? navButton('Teach skill live', b.studioHref + (b.studentsNeedingFocus.length ? ('&learners=' + encodeURIComponent(b.studentsNeedingFocus.slice(0, 6).join(','))) : ''))
          : 'Solid';
        return [
          b.label,
          b.firstTryRight + ' / ' + b.items + ' (' + b.firstTryPct + '%)',
          b.status,
          buildBucketTrendCell(b),
          b.sampleMissed.length ? b.sampleMissed.join(', ') : 'None',
          skAct,
        ];
      });
      add(glsSec, plainTable('Literacy skill-family mastery across this group', ['Skill family', 'First-try accuracy', 'Status', 'Trend', 'Sample misses', 'Action'], glsRows, 'wide'));
      var glsActions = el('div', 'next-practice-links no-print');
      if (typeof reader.literacySkillMasteryCsv === 'function') {
        var glsCsvBtn = button('btn btn-small no-print', 'Download literacy skill mastery CSV');
        glsCsvBtn.setAttribute('data-group-literacy-skill-csv', '1');
        glsCsvBtn.addEventListener('click', function () {
          saveFile('group-literacy-skill-mastery.csv', reader.literacySkillMasteryCsv(groupLitSkill, 'Group'), 'text/csv;charset=utf-8');
        });
        glsActions.appendChild(glsCsvBtn);
      }
      if (typeof reader.literacySkillFocusOfflineQuizHref === 'function') {
        var glsQuizHref = reader.literacySkillFocusOfflineQuizHref(groupLitSkill, 'Group');
        if (glsQuizHref) {
          var glsQuizBtn = navButton('Offline exit ticket on focus literacy words', glsQuizHref);
          glsQuizBtn.setAttribute('data-group-literacy-skill-quiz', '1');
          glsActions.appendChild(glsQuizBtn);
        }
      }
      if (typeof reader.masteryMatrixBriefHtml === 'function') {
        var glsBriefBtn = button('btn btn-small no-print', 'Print 1-page MTSS Mastery Brief (.html)');
        glsBriefBtn.setAttribute('data-group-mastery-brief', '1');
        glsBriefBtn.addEventListener('click', function () {
          var html = reader.masteryMatrixBriefHtml(groupMathFam, groupLitSkill, { scope: 'Group' });
          if (html) saveFile('group-mtss-mastery-brief__' + today() + '.html', html, 'text/html;charset=utf-8');
        });
        glsActions.appendChild(glsBriefBtn);
      }
      if (typeof reader.groupFamilyMasteryNotesHtml === 'function') {
        var glsLangSel = buildFamilyNoteLangSelect('data-group-family-lang');
        if (glsLangSel) glsActions.appendChild(glsLangSel);
        var glsFamBtn = button('btn btn-small no-print', 'Print all Family Practice Notes (.html)');
        glsFamBtn.setAttribute('data-group-family-notes', '1');
        glsFamBtn.addEventListener('click', function () {
          var lang = glsLangSel ? String(glsLangSel.value || '') : '';
          var html = reader.groupFamilyMasteryNotesHtml(shown, { homeLang: lang, bilingualLib: (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null });
          if (html) saveFile('class-family-practice-notes__' + today() + '.html', html, 'text/html;charset=utf-8');
        });
        glsActions.appendChild(glsFamBtn);
        var glsZipBtn = buildGroupMasteryZipButton(shown, groupMathFam, groupLitSkill, glsLangSel, 'K\u20135 & Literacy');
        if (glsZipBtn) glsActions.appendChild(glsZipBtn);
        var glsCopyBtn = buildGroupMasteryCopyButton(groupMathFam, groupLitSkill, 'K\u20135 & Literacy');
        if (glsCopyBtn) glsActions.appendChild(glsCopyBtn);
      }
      if (typeof reader.masteryFocusWeekPlanJson === 'function') {
        var glsWpJson = reader.masteryFocusWeekPlanJson(groupMathFam, groupLitSkill, { title: 'Group Mastery Focus Weekly Rotation' });
        if (glsWpJson) {
          var glsWpBtn = button('btn btn-small no-print', 'Download Focus Weekly Rotation (.json)');
          glsWpBtn.setAttribute('data-group-mastery-week-plan', '1');
          glsWpBtn.addEventListener('click', function () {
            saveFile('group-mastery-focus-week-plan__' + today() + '.json', glsWpJson, 'application/json;charset=utf-8');
          });
          glsActions.appendChild(glsWpBtn);
        }
      }
      if (typeof reader.masteryFocusWeekPlanHref === 'function') {
        var glsWpHref = reader.masteryFocusWeekPlanHref(groupMathFam, groupLitSkill, { title: 'Group Mastery Focus Weekly Rotation' });
        if (glsWpHref) {
          var glsOpenWpBtn = navButton(hasGroupMathFam ? 'Plan weekly practice for math and literacy groups' : 'Plan weekly practice for literacy groups', glsWpHref);
          glsOpenWpBtn.setAttribute('data-group-mastery-open-week', '1');
          glsActions.appendChild(glsOpenWpBtn);
        }
      }
      if (typeof reader.masteryFocusLessonBlockHref === 'function') {
        var glsLbHref = reader.masteryFocusLessonBlockHref(groupMathFam, groupLitSkill, { title: 'Group Mastery Focus Lesson Block' });
        if (glsLbHref) {
          var glsLbBtn = navButton('Launch Focus Lesson Block', glsLbHref);
          glsLbBtn.setAttribute('data-group-mastery-lesson-block', '1');
          glsActions.appendChild(glsLbBtn);
        }
      }
      if (glsActions.childNodes.length) add(glsSec, glsActions);
      host.appendChild(glsSec);
    }
    var groupStalled = typeof reader.stalledSkillStepBackReport === 'function'
      ? reader.stalledSkillStepBackReport(groupMathFam, groupLitSkill, { title: 'Group Tier-3 Step-Back Lesson Block' })
      : null;
    if (groupStalled && groupStalled.hasData) {
      var gstSec = el('section', 'help-needed-section');
      gstSec.setAttribute('data-group-stalled-stepback', '1');
      add(gstSec, el('h4', 'learner-sub', 'Stalled skills across 2+ dates — Concrete step-back plan'));
      add(gstSec, el('p', 'hint', groupStalled.disclaimer));
      var gstRows = groupStalled.items.map(function (it) {
        return [
          it.domain + ' · ' + it.label,
          it.trendLabel,
          it.stepBackCue,
          navButton('Step-back live', it.stepBackHref),
        ];
      });
      add(gstSec, plainTable('Stalled skills across 2+ dates for this group', ['Skill family', 'Multi-date trend', 'Concrete step-back plan', 'Action'], gstRows, 'wide'));
      var gstActions = el('div', 'next-practice-links no-print');
      var gstCopyStatus = el('span', 'hint', '');
      gstCopyStatus.setAttribute('role', 'status');
      if (typeof reader.stalledSkillStepBackText === 'function') {
        var gstCopyBtn = button('btn btn-small no-print', 'Copy MTSS step-back note');
        gstCopyBtn.setAttribute('data-group-stalled-copy', '1');
        gstCopyBtn.addEventListener('click', function () {
          var txt = reader.stalledSkillStepBackText(groupStalled, 'Group');
          if (!txt) return;
          if (typeof window !== 'undefined' && window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            window.navigator.clipboard.writeText(txt).then(function () {
              gstCopyStatus.textContent = 'Copied MTSS step-back note (code names only).';
            }, function () {
              saveFile('group-mtss-stepback-note.txt', txt + '\n', 'text/plain;charset=utf-8');
              gstCopyStatus.textContent = 'Downloaded group-mtss-stepback-note.txt.';
            });
          } else {
            saveFile('group-mtss-stepback-note.txt', txt + '\n', 'text/plain;charset=utf-8');
            gstCopyStatus.textContent = 'Downloaded group-mtss-stepback-note.txt.';
          }
        });
        gstActions.appendChild(gstCopyBtn);
      }
      if (groupStalled.stepBackLessonBlockHref) {
        var gstLbBtn = navButton('Launch Tier-3 Step-Back Lesson Block', groupStalled.stepBackLessonBlockHref);
        gstLbBtn.setAttribute('data-group-stalled-lesson-block', '1');
        gstActions.appendChild(gstLbBtn);
      }
      add(gstSec, gstActions, gstCopyStatus);
      host.appendChild(gstSec);
    }
    var groupFlex = (shown.length >= 2 && typeof reader.flexibleSmallGroupsReport === 'function')
      ? reader.flexibleSmallGroupsReport(shown, { maxGroupSize: 6 })
      : null;
    if (groupFlex && groupFlex.hasData) {
      var gflSec = el('section', 'help-needed-section');
      gflSec.setAttribute('data-group-flexible-groups', '1');
      add(gflSec, el('h4', 'learner-sub', 'Suggested flexible small groups (max 6 per table)'));
      add(gflSec, el('p', 'hint', groupFlex.disclaimer));
      if (groupFlex.summaryLine) add(gflSec, el('p', 'hint', groupFlex.summaryLine));
      var gflLangSel = typeof reader.groupFamilyMasteryNotesHtml === 'function' ? buildFamilyNoteLangSelect('data-group-flexible-lang') : null;
      if (groupFlex.groups.length) {
        var gflRows = groupFlex.groups.map(function (g) {
          var rowBtns = el('div', 'next-practice-links no-print');
          if (g.teachLiveHref) {
            var tb = navButton('Teach group live', g.teachLiveHref);
            tb.setAttribute('data-flex-teach-live', g.id);
            rowBtns.appendChild(tb);
          }
          if (g.lessonBlockHref) {
            var lb = navButton('Lesson Block', g.lessonBlockHref);
            lb.setAttribute('data-flex-lesson-block', g.id);
            rowBtns.appendChild(lb);
          }
          if (g.offlineQuizHref) {
            var qb = navButton('Offline exit ticket', g.offlineQuizHref);
            qb.setAttribute('data-flex-offline-quiz', g.id);
            rowBtns.appendChild(qb);
          }
          if (typeof reader.groupFamilyMasteryNotesHtml === 'function') {
            var fb = button('btn btn-small no-print', 'Family Notes (.html)');
            fb.setAttribute('data-flex-family-notes', g.id);
            fb.addEventListener('click', function () {
              var codeSet = Object.create(null);
              (g.learners || []).forEach(function (c) { codeSet[String(c || '').trim()] = true; });
              var subLearners = shown.filter(function (lrn) { return lrn && codeSet[String(lrn.label || reader.NO_NAME).trim()]; });
              var lang = gflLangSel ? String(gflLangSel.value || '') : '';
              var html = reader.groupFamilyMasteryNotesHtml(subLearners, {
                title: g.name + ' — Family Practice Notes',
                homeLang: lang,
                bilingualLib: (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null,
              });
              if (html) saveFile('family-notes__' + fileSafeName(g.id, 'group') + '.html', html, 'text/html;charset=utf-8');
            });
            rowBtns.appendChild(fb);
          }
          if (typeof reader.groupStudentMtssBriefsHtml === 'function') {
            var mb = button('btn btn-small no-print', 'MTSS Briefs (.html)');
            mb.setAttribute('data-flex-mtss-briefs', g.id);
            mb.addEventListener('click', function () {
              var codeSet = Object.create(null);
              (g.learners || []).forEach(function (c) { codeSet[String(c || '').trim()] = true; });
              var subLearners = shown.filter(function (lrn) { return lrn && codeSet[String(lrn.label || reader.NO_NAME).trim()]; });
              var html = reader.groupStudentMtssBriefsHtml(subLearners, { title: g.name + ' — Student MTSS Progress Briefs' });
              if (html) saveFile('mtss-progress-briefs__' + fileSafeName(g.id, 'group') + '.html', html, 'text/html;charset=utf-8');
            });
            rowBtns.appendChild(mb);
          }
          return [
            g.name,
            g.learners.join(', '),
            g.avgFirstTryPct + '%',
            g.sampleMissed.length ? g.sampleMissed.join(', ') : 'None',
            rowBtns,
          ];
        });
        add(gflSec, plainTable('Suggested flexible small groups for this class', ['Flexible table', 'Student code names', 'Avg first-try', 'Sample misses', 'Launch'], gflRows, 'wide'));
      }
      if (groupFlex.solidLearners && groupFlex.solidLearners.length) {
        var solidP = el('p', 'hint');
        solidP.setAttribute('data-group-flexible-solid', '1');
        solidP.appendChild(el('strong', '', groupFlex.solidHasLit ?
          'Check fresh work after practice (\u226585%) · ' : 'Independent / Maintenance Ready (\u226585%): '));
        solidP.appendChild(doc.createTextNode(groupFlex.solidLearners.join(', ') + ' '));
        if (groupFlex.maintenanceHref) {
          var mBtn = navButton('Mixed maintenance review', groupFlex.maintenanceHref);
          mBtn.setAttribute('data-flex-maintenance', '1');
          solidP.appendChild(mBtn);
        }
        add(gflSec, solidP);
      }
      var gflActions = el('div', 'next-practice-links no-print');
      var gflStatus = el('span', 'hint', '');
      gflStatus.setAttribute('role', 'status');
      if (gflLangSel) gflActions.appendChild(gflLangSel);
      if (typeof reader.flexibleSmallGroupsText === 'function') {
        var gflCopyBtn = button('btn btn-small no-print', 'Copy Flexible Groups Roster (code names)');
        gflCopyBtn.setAttribute('data-group-flexible-copy', '1');
        gflCopyBtn.addEventListener('click', function () {
          var txt = reader.flexibleSmallGroupsText(groupFlex);
          if (!txt) return;
          if (typeof window !== 'undefined' && window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            window.navigator.clipboard.writeText(txt).then(function () {
              gflStatus.textContent = 'Copied flexible small-group roster (code names only).';
            }, function () {
              saveFile('flexible-small-groups-roster.txt', txt + '\n', 'text/plain;charset=utf-8');
              gflStatus.textContent = 'Downloaded flexible-small-groups-roster.txt.';
            });
          } else {
            saveFile('flexible-small-groups-roster.txt', txt + '\n', 'text/plain;charset=utf-8');
            gflStatus.textContent = 'Downloaded flexible-small-groups-roster.txt.';
          }
        });
        gflActions.appendChild(gflCopyBtn);
      }
      if (typeof reader.flexibleSmallGroupsCsv === 'function') {
        var gflCsvBtn = button('btn btn-small no-print', 'Download Small-Group Roster CSV');
        gflCsvBtn.setAttribute('data-group-flexible-csv', '1');
        gflCsvBtn.addEventListener('click', function () {
          saveFile('flexible-small-groups-roster.csv', reader.flexibleSmallGroupsCsv(groupFlex), 'text/csv;charset=utf-8');
        });
        gflActions.appendChild(gflCsvBtn);
      }
      if (typeof reader.flexibleSmallGroupsHtml === 'function') {
        var gflHtmlBtn = button('btn btn-small no-print', 'Print Small-Group Table Cards (.html)');
        gflHtmlBtn.setAttribute('data-group-flexible-html', '1');
        gflHtmlBtn.addEventListener('click', function () {
          var html = reader.flexibleSmallGroupsHtml(groupFlex, { title: 'Flexible Small-Group Table Cards' });
          if (html) saveFile('flexible-small-group-table-cards__' + today() + '.html', html, 'text/html;charset=utf-8');
        });
        gflActions.appendChild(gflHtmlBtn);
      }
      if (typeof reader.flexibleSmallGroupsWeekPlanJson === 'function') {
        var gflWpJson = reader.flexibleSmallGroupsWeekPlanJson(groupFlex, { title: 'Flexible Small-Group Skill Rotation' });
        if (gflWpJson) {
          var gflWpBtn = button('btn btn-small no-print', 'Download Flexible Groups Rotation (.json)');
          gflWpBtn.setAttribute('data-group-flexible-week-plan', '1');
          gflWpBtn.addEventListener('click', function () {
            saveFile('flexible-small-groups-week-plan__' + today() + '.json', gflWpJson, 'application/json;charset=utf-8');
          });
          gflActions.appendChild(gflWpBtn);
        }
      }
      if (typeof reader.flexibleSmallGroupsWeekPlanHref === 'function') {
        var gflWpHref = reader.flexibleSmallGroupsWeekPlanHref(groupFlex, { title: 'Flexible Small-Group Skill Rotation' });
        if (gflWpHref) {
          var gflOpenWpBtn = navButton('Plan weekly rotations for flexible groups', gflWpHref);
          gflOpenWpBtn.setAttribute('data-group-flexible-open-week', '1');
          gflActions.appendChild(gflOpenWpBtn);
        }
      }
      if (typeof reader.mtssMeetingBinderHtml === 'function') {
        var gflBinderBtn = button('btn btn-small no-print', 'Print Complete MTSS Meeting Binder (.html)');
        gflBinderBtn.setAttribute('data-group-mtss-binder', '1');
        gflBinderBtn.addEventListener('click', function () {
          var html = reader.mtssMeetingBinderHtml(shown, { scope: 'Group', maxGroupSize: 6 });
          if (html) saveFile('mtss-data-meeting-binder__' + today() + '.html', html, 'text/html;charset=utf-8');
        });
        gflActions.appendChild(gflBinderBtn);
      }
      if (typeof reader.groupStudentMtssBriefsHtml === 'function') {
        var gflAllBriefsBtn = button('btn btn-small no-print', 'Print all Student MTSS Progress Briefs (.html)');
        gflAllBriefsBtn.setAttribute('data-group-student-mtss-briefs', '1');
        gflAllBriefsBtn.addEventListener('click', function () {
          var html = reader.groupStudentMtssBriefsHtml(shown, { title: 'Class Individual MTSS Progress Briefs' });
          if (html) saveFile('class-student-mtss-progress-briefs__' + today() + '.html', html, 'text/html;charset=utf-8');
        });
        gflActions.appendChild(gflAllBriefsBtn);
      }
      if (gflActions.childNodes.length) add(gflSec, gflActions, gflStatus);
      host.appendChild(gflSec);
    }
    (function renderPathwayStruggleClusters() {
      var byCluster = Object.create(null);
      var clusterKeys = [];
      function isMathPathwaySession(s, it) {
        if (!s) return false;
        if (String(s.domain || '').toLowerCase() === 'math') return true;
        var hay = [s.activity, s.packetId, s.title, it && it.activity].join(' ');
        return /math[-_ ]?pathway|guided[-_ ]?math|hs[-_ ]?math[-_ ]?rti|hs_rti/i.test(hay);
      }
      function weekDaysForCluster(domain, step) {
        if (domain === 'math') {
          if (step === 1) return ['math', 'number_line', 'math', 'manipulatives', 'math_check'];
          if (step === 2 || step === 4) return ['place_value', 'manipulatives', 'place_value', 'number_line', 'math_check'];
          if (step === 3 || step === 11) return ['number_line', 'manipulatives', 'number_line', 'word_problem', 'math_check'];
          if (step === 5 || step === 6 || step === 12) return ['area_model', 'manipulatives', 'area_model', 'word_problem', 'math_check'];
          if (step === 7 || step === 8) return ['fractions', 'manipulatives', 'fractions', 'number_line', 'block:fractions_mastery_20'];
          if (step === 9) return ['time', 'manipulatives', 'time', 'word_problem', 'math_check'];
          if (step >= 14 && step <= 20) return ['math_model:' + step, 'math_pathway:' + step, 'math_practice:' + step, 'math_pathway:' + step, 'math_check:' + step];
          if (step === 10 || step === 13) return ['balance', 'number_line', 'balance', 'word_problem', 'block:algebra_balance_20'];
          return ['visual_math', 'balance', 'word_problem', 'visual_math', 'math_check'];
        }
        if (step <= 2) return ['phonics', 'chain', 'spelling', 'phonics', 'sound_check'];
        if (step <= 6) return ['chain', 'spelling', 'chain', 'fluency', 'block:literacy_k3_20'];
        if (step <= 8) return ['spelling', 'chain', 'spelling', 'fluency', 'block:rapid_firmup_10'];
        return ['morphology', 'vocab', 'morphology', 'fluency', 'block:morphology_upper_20'];
      }
      function formatWeekClusterRow(cl, slotTime) {
        var cleanField = function (v, max) { return String(v == null ? '' : v).replace(/\|/g, '-').replace(/[\r\n]+/g, ' ').trim().slice(0, max || 80); };
        var grpLabel = cleanField((cl.domain === 'math' ? 'Math' : 'Reading') + ' · Step ' + cl.step + ' (' + cl.skillLabel + ')', 80);
        var codes = cleanField(cl.learners.slice(0, 6).join(', '), 160);
        var words = cl.domain === 'math' ? '' : cleanField(cl.words.slice(0, 8).join(', '), 160);
        return [grpLabel, cleanField(slotTime || '', 40), codes, words].concat(weekDaysForCluster(cl.domain, cl.step)).join(' | ');
      }
      shown.forEach(function (lrn) {
        if (!lrn || !Array.isArray(lrn.sessions)) return;
        var code = String(lrn.label || reader.NO_NAME || '').trim();
        lrn.sessions.forEach(function (s) {
          (s.items || []).forEach(function (it) {
            var act = String(it.activity || '').toLowerCase();
            var tk = String(it.teachKind || it.teach_kind || '').toLowerCase();
            if (act !== 'pathway_needs_teacher' && tk !== 'needs_teacher') return;
            var rawCode = String(it.missedSound || it.missed_sound || it.target || it.itemId || it.sound || '');
            var m = /step[_\s-]?(\d+)/i.exec(rawCode);
            var isMath = isMathPathwaySession(s, it);
            var maxStep = isMath ? 20 : 16;
            var stepNum = m ? Math.max(1, Math.min(maxStep, Number(m[1]) || 1)) : Math.max(1, Math.min(maxStep, Number(s.pathwayStep) || 1));
            var skillRaw = rawCode.replace(/^step[_\s-]?\d+[:_]?/i, '') || String(it.word || 'skill');
            var skillCode = /^[a-z0-9_.-]{1,80}$/i.test(skillRaw) ? skillRaw : '';
            var key = (isMath ? 'math' : 'reading') + ':s' + stepNum + ':' + skillRaw.toLowerCase();
            if (!byCluster[key]) {
              byCluster[key] = {
                domain: isMath ? 'math' : 'reading',
                step: stepNum,
                skillLabel: skillRaw.replace(/_/g, ' '),
                skillCode: skillCode,
                taskId: it.itemId,
                learners: [],
                words: []
              };
              clusterKeys.push(key);
            }
            var cl = byCluster[key];
            if (code && cl.learners.indexOf(code) < 0) cl.learners.push(code);
            var w = String(it.word || '').trim();
            if (w && cl.words.indexOf(w) < 0 && cl.words.length < 10) cl.words.push(w);
          });
        });
      });
      if (!clusterKeys.length) return;
      var clSec = el('section', 'help-needed-section');
      clSec.setAttribute('data-pathway-struggle-groups', '1');
      add(clSec, el('h4', 'learner-sub', 'Pathway small-group reteaching clusters (' + clusterKeys.length + ')'));
      add(clSec, el('p', 'hint', 'Students flagged on the same Pathway step are grouped automatically for a 5- to 15-minute live intervention block, Weekly Rotation schedule, and printable Skill Builder.'));
      var weekSlots = ['9:00–9:15', '9:20–9:35', '9:40–9:55', '10:00–10:15', '10:20–10:35', '10:40–10:55'];
      var allWeekRows = [];
      var clRows = clusterKeys.map(function (k, idx) {
        var cl = byCluster[k];
        var preset = cl.domain === 'math' ? 'math_intervention_15' : (cl.step >= 9 ? 'morphology_upper_20' : 'literacy_k3_20');
        var clusterTitle = (cl.domain === 'math' ? 'Math ' : 'Reading ') + 'Step ' + cl.step + ' — ' + cl.skillLabel;
        var lbHref = 'packets-lesson-block.html#preset=' + encodeURIComponent(preset)
          + '&title=' + encodeURIComponent(clusterTitle)
          + (cl.learners.length ? '&learners=' + encodeURIComponent(cl.learners.slice(0, 6).join(', ')) : '')
          + (cl.domain !== 'math' && cl.words.length ? '&words=' + encodeURIComponent(cl.words.join(', ')) : '');
        var wpRow = formatWeekClusterRow(cl, weekSlots[idx] || '');
        if (allWeekRows.length < 6) allWeekRows.push(wpRow);
        var wpHref = 'packets-week-planner.html#title=' + encodeURIComponent(clusterTitle)
          + '&rows=' + encodeURIComponent(wpRow)
          + (cl.learners.length ? '&learners=' + encodeURIComponent(cl.learners.slice(0, 6).join(',')) : '')
          + '&domain=' + encodeURIComponent(cl.domain)
          + '&step=' + encodeURIComponent(String(cl.step));
        var sbHref = cl.domain === 'math'
          ? ('packets-math-pathway.html#step=' + cl.step + '&builder=1')
          : readingSkillBuilderHref(cl.step, cl.skillCode, cl.taskId);
        var acts = el('div', 'next-practice-links no-print');
        var lbBtn = navButton('Launch Small-Group Lesson Block', lbHref);
        lbBtn.setAttribute('data-cluster-lesson-block', k);
        var wpBtn = navButton('Schedule in Weekly Rotation', wpHref);
        wpBtn.setAttribute('data-cluster-week-planner', k);
        var sbBtn = navButton(cl.domain === 'math' ? ('Print Math Step ' + cl.step + ' Skill Builder') : 'Print 1-Page Skill Builder', sbHref);
        sbBtn.setAttribute('data-cluster-skill-builder', k);
        acts.appendChild(lbBtn);
        acts.appendChild(wpBtn);
        acts.appendChild(sbBtn);
        if (cl.domain === 'math') {
          var openStepBtn = navButton('Open Math Step ' + cl.step, 'packets-math-pathway.html#step=' + cl.step);
          openStepBtn.setAttribute('data-cluster-open-step', k);
          acts.appendChild(openStepBtn);
        }
        var paraBtn = button('btn btn-small no-print', 'Print 1-Page Para/Sub Group Script');
        paraBtn.setAttribute('data-cluster-para-script', k);
        paraBtn.addEventListener('click', function () {
          var html = buildParaSubClusterScriptHtml(cl);
          var fname = 'para-sub-group-script__' + cl.domain + '-step-' + cl.step + '__' + today() + '.html';
          saveFile(fname, html, 'text/html;charset=utf-8');
          say('Downloaded 1-page Para/Sub small-group script for ' + clusterTitle + '.');
        });
        acts.appendChild(paraBtn);
        return [
          (cl.domain === 'math' ? 'Math' : 'Reading') + ' · Step ' + cl.step + ' (' + cl.skillLabel + ')',
          cl.learners.join(', '),
          cl.words.length ? cl.words.join(', ') : 'Step ' + cl.step + ' targets',
          acts
        ];
      });
      add(clSec, plainTable('Pathway small-group reteaching clusters', ['Skill & step', 'Flagged code names', 'Target words / focus', 'Teach next'], clRows, 'wide'));
      if (allWeekRows.length > 1) {
        var allWpBar = el('div', 'next-practice-links no-print');
        var allWpHref = 'packets-week-planner.html#title=' + encodeURIComponent('Pathway Reteaching Small-Group Rotation')
          + '&rows=' + encodeURIComponent(allWeekRows.join('\n'));
        var allWpBtn = navButton('Schedule all ' + allWeekRows.length + ' clusters in Weekly Rotation', allWpHref);
        allWpBtn.setAttribute('data-pathway-clusters-week-planner', '1');
        allWpBar.appendChild(allWpBtn);
        add(clSec, allWpBar);
      }
      host.appendChild(clSec);
    }());
    var groupGrowth = typeof reader.groupGrowthCelebrationReport === 'function'
      ? reader.groupGrowthCelebrationReport(shown)
      : null;
    if (groupGrowth && groupGrowth.hasData) {
      var ggrSec = el('section', 'help-needed-section');
      ggrSec.setAttribute('data-group-growth-celebration', '1');
      add(ggrSec, el('h4', 'learner-sub', 'Multi-date growth & ready-to-fade celebrations'));
      add(ggrSec, el('p', 'hint', groupGrowth.disclaimer));
      if (groupGrowth.summaryLine) add(ggrSec, el('p', 'hint', groupGrowth.summaryLine));
      var ggrRows = groupGrowth.items.map(function (it) {
        return [
          it.codeName,
          it.domain + ' \u00b7 ' + it.skillLabel,
          it.trendLabel,
          it.statusLabel,
        ];
      });
      add(ggrSec, plainTable('Multi-date growth and ready-to-fade celebrations', ['Student (code)', 'Skill family', 'Multi-date trend', 'Milestone'], ggrRows, 'wide'));
      var ggrActions = el('div', 'next-practice-links no-print');
      var ggrStatus = el('span', 'hint', '');
      ggrStatus.setAttribute('role', 'status');
      if (typeof reader.groupGrowthCelebrationText === 'function') {
        var ggrCopyBtn = button('btn btn-small no-print', 'Copy Growth Celebrations (code names)');
        ggrCopyBtn.setAttribute('data-group-growth-copy', '1');
        ggrCopyBtn.addEventListener('click', function () {
          var txt = reader.groupGrowthCelebrationText(groupGrowth);
          if (!txt) return;
          if (typeof window !== 'undefined' && window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            window.navigator.clipboard.writeText(txt).then(function () {
              ggrStatus.textContent = 'Copied growth celebrations (code names only).';
            }, function () {
              saveFile('mtss-growth-celebrations.txt', txt + '\n', 'text/plain;charset=utf-8');
              ggrStatus.textContent = 'Downloaded mtss-growth-celebrations.txt.';
            });
          } else {
            saveFile('mtss-growth-celebrations.txt', txt + '\n', 'text/plain;charset=utf-8');
            ggrStatus.textContent = 'Downloaded mtss-growth-celebrations.txt.';
          }
        });
        ggrActions.appendChild(ggrCopyBtn);
      }
      if (typeof reader.groupGrowthCelebrationCsv === 'function') {
        var ggrCsvBtn = button('btn btn-small no-print', 'Download Growth Celebrations CSV');
        ggrCsvBtn.setAttribute('data-group-growth-csv', '1');
        ggrCsvBtn.addEventListener('click', function () {
          saveFile('mtss-growth-celebrations.csv', reader.groupGrowthCelebrationCsv(groupGrowth), 'text/csv;charset=utf-8');
        });
        ggrActions.appendChild(ggrCsvBtn);
      }
      if (ggrActions.childNodes.length) add(ggrSec, ggrActions, ggrStatus);
      host.appendChild(ggrSec);
    }
    if (hasGroupComp) {
      var cgSec = el('section', 'help-needed-section');
      cgSec.setAttribute('data-group-comp-di-guide', '1');
      add(cgSec, el('h4', 'learner-sub', 'Group comprehension teaching focus (Direct Instruction)'));
      if (groupCompGuide.disclaimer) add(cgSec, el('p', 'hint', groupCompGuide.disclaimer));
      if (groupCompGuide.summaryLine) add(cgSec, el('p', 'hint', groupCompGuide.summaryLine));
      var gCgUl = el('ul', 'math-misc-list');
      groupCompGuide.focusSkills.slice(0, 3).forEach(function (sk) {
        var li = el('li', '');
        // 2026-12-15: counts, not a percent: the group view of read-alongs shows no percent.
        li.appendChild(el('strong', '', sk.name + ' (' + sk.rightNoHelp + ' of ' + sk.items + ' right with no help, avg help level ' + sk.avgHelpLevel + '): '));
        li.appendChild(doc.createTextNode(sk.model + ' ' + sk.lead + ' ' + sk.test));
        gCgUl.appendChild(li);
      });
      add(cgSec, gCgUl);
      var gCgBtns = el('div', 'next-practice-links no-print');
      var gCgScriptBtn = button('btn btn-small no-print', 'Open Comprehension DI script');
      gCgScriptBtn.setAttribute('data-group-comp-di-script', '1');
      gCgScriptBtn.addEventListener('click', function () {
        openComprehensionDiScript(groupCompGuide, groupCompRep, '');
      });
      gCgBtns.appendChild(gCgScriptBtn);
      var gCgLink = navButton('Open Read-Along maker', 'packets-read-along.html');
      gCgLink.setAttribute('data-group-comp-di-link', '1');
      gCgBtns.appendChild(gCgLink);
      add(cgSec, gCgBtns);
      host.appendChild(cgSec);
    }
  }
  // 2026-12-13 (Wave 20): Launch a live, printable Direct Instruction Comprehension script from Group or Student
  // Read-Along comprehension focus cards, reusing the custom DI modal (live tally, CSV, pacing timer, 1-click launch).
  function openComprehensionDiScript(compGuide, compRep, learnerLabel) {
    if (!compGuide || !compGuide.hasData || !Array.isArray(compGuide.focusSkills) || !compGuide.focusSkills.length) return;
    var who = String(learnerLabel || '').trim();
    var cItems = compGuide.focusSkills.slice(0, 4).map(function (sk) {
      return {
        primary: sk.name + ' (' + sk.pctNoHelp + '% with no help)',
        secondary: sk.model + ' ' + sk.lead + ' ' + sk.test,
        href: 'packets-read-along.html#practice-mode&script=1',
        hrefLabel: 'Open Read-Along script',
      };
    });
    var qList = (compRep && Array.isArray(compRep.questions)) ? compRep.questions : [];
    var missedQs = qList.filter(function (q) {
      if (!q || !q.prompt) return false;
      if (q.kind === 'open') return q.teacherMark === 'not_yet' || q.teacherMark === 'partly';
      return q.result !== 'right' || (q.helpLevel != null && q.helpLevel >= 2);
    }).slice(0, 4);
    missedQs.forEach(function (q) {
      var markTxt = q.teacherMark ? (' \u00b7 Teacher mark: ' + String(q.teacherMark).replace(/_/g, ' ')) : '';
      cItems.push({
        primary: (q.skillName || 'Comprehension') + ': ' + q.prompt,
        secondary: 'Page ' + (q.page || 1) + (q.helpLabel ? (' \u00b7 ' + q.helpLabel) : '') + markTxt,
      });
    });
    var spec = {
      kind: 'custom_di_script',
      scriptTitle: 'Comprehension DI script',
      packetTitle: (who ? ('Comprehension Focus: ' + who) : 'Group Comprehension Focus') + ' (' + today() + ')',
      subtitle: compGuide.focusSkills.length + (compGuide.focusSkills.length === 1 ? ' focus skill' : ' focus skills') + ' \u00b7 look-back evidence routine',
      objective: compGuide.summaryLine || 'Model look-back text-evidence comprehension routines before guided and solo practice.',
      parallelDemo: 'Read one short paragraph aloud and point straight to the sentence that proves the answer before looking at the choices.',
      demoSay: 'Think aloud: "Let me look back in the passage to find the proving sentence before I answer."',
      items: cItems,
      misconceptions: compGuide.focusSkills.slice(0, 4).map(function (sk) { return [sk.name, sk.model + ' ' + sk.lead]; }),
      closeSay: 'Ask again any flagged item above and have the student point to the proving sentence in the passage.',
    };
    var fallbackDl = function () {
      var escH = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
      var rowsH = cItems.map(function (it, idx) {
        return '<li><strong>' + (idx + 1) + '. ' + escH(it.primary) + '</strong><br><span>' + escH(it.secondary) + '</span> <code>[ + ] [ \u2212 ]</code></li>';
      }).join('\n');
      var htmlH = '<!doctype html><html lang="en"' + printableCvdAttrs(cvdOn) + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'"><meta name="referrer" content="no-referrer"><title>' + escH(spec.packetTitle) + '</title><style>:root{color-scheme:light}body{font-family:system-ui,Arial,sans-serif;color:#000;background:#fff;padding:14px;font-size:13px}li{margin:8px 0}.di-paper-log{border:1px solid #444;border-radius:6px;padding:6px 9px;margin:10px 0 4px;font-size:12px;break-inside:avoid}' + printableA11yCss(cvdOn) + '@media (forced-colors:active){body,.di-paper-log{background:Canvas;color:CanvasText;border-color:CanvasText}}@media print{body{padding:0;color:#000;background:#fff}.di-paper-log{border-color:#000}}</style></head><body><main><h1>' + escH(spec.packetTitle) + '</h1><ol>' + rowsH + '</ol><div class="di-paper-log" data-di-paper-log="1"><p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Group / code: ________________ &nbsp; Got it (+): ____ / ____</p><p>Ask again next session: ___________________________________________________________</p></div></main></body></html>';
      saveFile('comprehension-di-script__' + today() + '.html', htmlH, 'text/html;charset=utf-8');
    };
    if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openCustomDiScript === 'function') {
      window.AlloPacketPrintCards.openCustomDiScript(spec);
    } else if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.ensurePrintCards === 'function') {
      window.AlloPacketHandoff.ensurePrintCards(doc, window).then(function (pc) {
        if (pc && typeof pc.openCustomDiScript === 'function') pc.openCustomDiScript(spec);
        else fallbackDl();
      }).catch(fallbackDl);
    } else {
      fallbackDl();
    }
  }
  function summarizeGroupUdl(learners) {
    var list = Array.isArray(learners) ? learners : [];
    var pathwayCounts = Object.create(null);
    var pathwayStudents = Object.create(null);
    var switchStudents = 0;
    var supportCounts = Object.create(null);
    var toolCounts = Object.create(null);
    var untimedStudents = 0;
    var workedExampleUses = 0;

    var bumpSupport = function (seen, label) {
      if (!label || seen[label]) return;
      seen[label] = true;
      supportCounts[label] = (supportCounts[label] || 0) + 1;
    };

    list.forEach(function (learner) {
      if (!learner) return;
      var lPathways = Object.create(null);
      var lSwitched = false;
      var lUntimed = false;
      var lTools = Object.create(null);
      var lSupports = Object.create(null);

      (learner.sessions || []).forEach(function (s) {
        if (!s) return;
        var info = choiceModalityInfo(s);
        if (info.picked.length) {
          pathwayStudents[learner.key] = true;
          info.picked.forEach(function (lbl) {
            if (!lPathways[lbl]) { lPathways[lbl] = true; pathwayCounts[lbl] = (pathwayCounts[lbl] || 0) + 1; }
          });
          if (info.switched) lSwitched = true;
        }
        if (Array.isArray(s.flags) && s.flags.indexOf('untimed') >= 0) lUntimed = true;
        if (s.score && Array.isArray(s.score.tools)) {
          s.score.tools.forEach(function (t) {
            var label = own(TOOL_NAMES, t) ? TOOL_NAMES[t] : String(t || '').trim();
            if (label && !lTools[label]) { lTools[label] = true; toolCounts[label] = (toolCounts[label] || 0) + 1; }
          });
        }
        (s.items || []).forEach(function (it) {
          if (!it || !it.supports) return;
          var entries = [];
          if (typeof it.supports === 'string') {
            it.supports.split(/[;,]+/).forEach(function (tok) {
              var m = /^([a-z0-9_]+)(?:\s*[:=]\s*(\d+))?$/i.exec(tok.trim());
              if (m && (m[2] == null || Number(m[2]) > 0)) {
                entries.push({ key: m[1].toLowerCase(), n: m[2] != null ? Number(m[2]) : 1 });
              }
            });
          } else if (typeof it.supports === 'object') {
            Object.keys(it.supports).forEach(function (k) {
              var val = Number(it.supports[k]);
              if (it.supports[k] && val !== 0) {
                entries.push({ key: k.toLowerCase(), n: (isFinite(val) && val > 0) ? val : 1 });
              }
            });
          }
          entries.forEach(function (ent) {
            var k = ent.key;
            if (/^(?:bilingual|lang_|home_lang)/.test(k)) bumpSupport(lSupports, 'Bilingual home-language support');
            else if (/^(?:workedexample|worked_example)$/.test(k)) {
              bumpSupport(lSupports, 'Worked examples');
              workedExampleUses += ent.n;
            } else if (/^(?:planningtip|plantip|choiceplan)$/.test(k)) bumpSupport(lSupports, 'Planning tips');
            else if (/^(?:hint|hint_shown|adaptive|scaffold|tier_)/.test(k)) bumpSupport(lSupports, 'Hints & adaptive scaffolds');
            else if (/^stretch/.test(k)) bumpSupport(lSupports, 'Stretch challenge items');
            else if (/^(?:efchecklist|ef_checklist|calm|focustimer|focus_timer|sel_|playlistroadmap)/.test(k)) bumpSupport(lSupports, 'Focus & self-regulation tools');
            else if (/^(?:lab_|manip_|regroup|balancestep)/.test(k)) bumpSupport(lSupports, 'Interactive math or STEM lab tools');
            else if (k === 'aac_scan_used') bumpSupport(lSupports, 'Switch scanning (AAC)');
            else if (/^aac_/.test(k)) bumpSupport(lSupports, 'AAC communication board');
          });
        });
      });

      if (lSwitched) switchStudents++;
      if (lUntimed) untimedStudents++;
    });

    var pathwayRows = Object.keys(pathwayCounts).map(function (k) { return { label: k, count: pathwayCounts[k] }; })
      .sort(function (a, b) { return (b.count - a.count) || a.label.localeCompare(b.label); });
    var toolRows = Object.keys(toolCounts).map(function (k) { return { label: k, count: toolCounts[k] }; })
      .sort(function (a, b) { return (b.count - a.count) || a.label.localeCompare(b.label); });
    var supportRows = Object.keys(supportCounts).map(function (k) { return { label: k, count: supportCounts[k] }; })
      .sort(function (a, b) { return (b.count - a.count) || a.label.localeCompare(b.label); });

    return {
      students: list.length,
      pathwayStudents: Object.keys(pathwayStudents).length,
      pathwayRows: pathwayRows,
      switchStudents: switchStudents,
      toolRows: toolRows,
      supportRows: supportRows,
      untimedStudents: untimedStudents,
      workedExampleUses: workedExampleUses,
      hasAny: !!(pathwayRows.length || toolRows.length || supportRows.length || untimedStudents),
    };
  }
  function drawGroupUdlSummary() {
    var viewGroup = $('view-group');
    if (!viewGroup) return;
    var host = $('group-udl');
    if (!host) {
      host = el('div', 'group-udl');
      host.id = 'group-udl';
      var anchor = $('group-mtss-host') || $('group-followup') || null;
      if (anchor && anchor.parentNode === viewGroup) viewGroup.insertBefore(host, anchor);
      else viewGroup.appendChild(host);
    }
    host.textContent = '';
    var shown = filteredLearners();
    if (!shown.length) { host.hidden = true; return; }

    var udl = summarizeGroupUdl(shown);
    var pathwayRows = udl.pathwayRows;
    var pathwayStudentCount = udl.pathwayStudents;
    var switchStudents = udl.switchStudents;
    var toolRows = udl.toolRows;
    var supportRows = udl.supportRows;
    var untimedStudents = udl.untimedStudents;
    var workedExampleUses = udl.workedExampleUses;

    if (!udl.hasAny) {
      host.hidden = true;
      return;
    }

    host.hidden = false;
    var card = el('section', 'udl-group-card');
    var head = el('div', 'udl-group-head');
    var heading = el('h4', 'udl-group-title', 'UDL pathways and supports used across this group');
    heading.id = 'group-udl-title';
    card.setAttribute('aria-labelledby', heading.id);
    head.appendChild(heading);

    var copyUdlBtn = button('btn btn-small no-print', 'Copy group UDL notes');
    copyUdlBtn.id = 'copy-group-udl';
    var udlCopySaid = el('p', 'hint udl-group-copy-said no-print', '');
    udlCopySaid.id = 'copy-group-udl-said';
    udlCopySaid.setAttribute('role', 'status');
    udlCopySaid.hidden = true;
    var udlCopyBox = el('div', 'udl-group-copy-box no-print');
    udlCopyBox.id = 'copy-group-udl-box';
    udlCopyBox.hidden = true;

    copyUdlBtn.addEventListener('click', function () {
      var lines = [];
      lines.push('UDL pathways and supports summary (' + count(shown.length, 'student') + ')');
      if (model && (model.firstDate || model.lastDate)) {
        var span = dateRange(model.firstDate, model.lastDate);
        if (span) lines.push('Dates: ' + span);
      }
      if (pathwayRows.length) {
        lines.push('');
        lines.push('UDL Choice Board pathways (' + count(pathwayStudentCount, 'student') + '):');
        pathwayRows.forEach(function (r) { lines.push('- ' + r.label + ': ' + count(r.count, 'student')); });
        if (switchStudents) lines.push('- Tried more than one pathway before finishing: ' + count(switchStudents, 'student'));
      }
      if (toolRows.length || supportRows.length || untimedStudents) {
        lines.push('');
        lines.push('Reading tools, scaffolds and accommodations:');
        supportRows.forEach(function (r) {
          var suffix = (r.label === 'Worked examples' && workedExampleUses > 0) ? (' (' + count(workedExampleUses, 'view') + ')') : '';
          lines.push('- ' + r.label + ': ' + count(r.count, 'student') + suffix);
        });
        toolRows.slice(0, 8).forEach(function (r) { lines.push('- Reading tool (' + r.label + '): ' + count(r.count, 'student')); });
        if (untimedStudents) lines.push('- Untimed check accommodation: ' + count(untimedStudents, 'student'));
      }
      lines.push('');
      lines.push('Counts show unique students in the current view. Supports are noted for instructional planning, never penalized.');
      var text = lines.join('\n');
      var manual = function () {
        udlCopyBox.textContent = '';
        var area = el('textarea', 'copy-summary-box');
        area.readOnly = true;
        area.rows = 8;
        area.setAttribute('aria-label', 'Group UDL pathways and supports notes');
        area.value = text;
        udlCopyBox.appendChild(area);
        udlCopyBox.hidden = false;
        udlCopySaid.textContent = 'This browser did not let the page copy. Select all of the text below and copy it.';
        udlCopySaid.hidden = false;
        area.focus();
        area.select();
        say(udlCopySaid.textContent);
      };
      var onUdlCopied = function () {
        udlCopyBox.hidden = true;
        udlCopySaid.textContent = 'Copied group UDL notes for ' + count(shown.length, 'student') + '.';
        udlCopySaid.hidden = false;
        say(udlCopySaid.textContent);
      };
      var execFallback = function () {
        var prevFocus = document && document.activeElement;
        var ta = null;
        var ok = false;
        try {
          if (document && document.body && typeof document.execCommand === 'function') {
            ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
            document.body.appendChild(ta); ta.focus(); ta.select();
            ok = document.execCommand('copy');
          }
        } catch (_) {
        } finally {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
          try { if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
        }
        if (ok) { onUdlCopied(); return; }
        manual();
      };
      try {
        window.navigator.clipboard.writeText(text).then(onUdlCopied, execFallback);
      } catch (_) { execFallback(); }
    });
    head.appendChild(copyUdlBtn);
    card.appendChild(head);
    card.appendChild(udlCopySaid);
    card.appendChild(udlCopyBox);

    var grid = el('div', 'udl-group-grid');
    if (pathwayRows.length) {
      var pBlock = el('div', 'udl-group-block');
      var cbTotal = pathwayStudentCount;
      pBlock.appendChild(el('p', 'udl-group-sub', 'UDL Choice Board pathways (' + count(cbTotal, 'student') + ')'));
      var pList = el('ul', 'udl-group-list');
      pathwayRows.forEach(function (r) {
        pList.appendChild(el('li', '', r.label + ': ' + count(r.count, 'student')));
      });
      pBlock.appendChild(pList);
      if (switchStudents) {
        pBlock.appendChild(el('p', 'hint udl-group-note', count(switchStudents, 'student') + ' tried more than one pathway before finishing.'));
      }
      grid.appendChild(pBlock);
    }

    if (toolRows.length || supportRows.length || untimedStudents) {
      var sBlock = el('div', 'udl-group-block');
      sBlock.appendChild(el('p', 'udl-group-sub', 'Reading tools, scaffolds and accommodations'));
      var sList = el('ul', 'udl-group-list');
      supportRows.forEach(function (r) {
        var isWorked = r.label === 'Worked examples';
        var suffix = (isWorked && workedExampleUses > 0) ? (' (' + count(workedExampleUses, 'view') + ')') : '';
        var li = el('li', '', r.label + ': ' + count(r.count, 'student') + suffix);
        if (isWorked) li.setAttribute('data-group-worked-examples', '1');
        sList.appendChild(li);
      });
      toolRows.slice(0, 8).forEach(function (r) {
        sList.appendChild(el('li', '', 'Reading tool (' + r.label + '): ' + count(r.count, 'student')));
      });
      if (untimedStudents) {
        sList.appendChild(el('li', '', 'Untimed check accommodation: ' + count(untimedStudents, 'student')));
      }
      sBlock.appendChild(sList);
      grid.appendChild(sBlock);
    }

    card.appendChild(grid);
    card.appendChild(el('p', 'hint udl-group-foot', 'Counts show unique students in the current view who chose each pathway or support. Supports are noted for instructional planning, never penalized.'));
    host.appendChild(card);
  }
  function buildMtssPayload() {
    if (!model || !model.learners.length || !followupKit || typeof followupKit.buildMtssTriageExport !== 'function') return null;
    return followupKit.buildMtssTriageExport(model, {
      reader: reader,
      goals: state.goals,
      goalDates: state.goalDates,
      paper: state.paper,
      canonKey: canonKey,
      nowLocal: nowLocal(),
      today: today(),
      sample: state.sample,
    });
  }
  function isMathPathwaySession(s) {
    if (!s || typeof s !== 'object') return false;
    if (s.pathwayDomain === 'math') return true;
    var pid = String(s.packetId || '').toLowerCase();
    var ttl = String(s.title || '').toLowerCase();
    if (pid.indexOf('guided-math-pathway') === 0 || ttl.indexOf('guided math pathway') >= 0) return true;
    return Array.isArray(s.items) && s.items.some(function (it) {
      var act = String((it && it.activity) || '').toLowerCase();
      return act === 'guided_math_pathway' || act.indexOf('manip_') === 0;
    });
  }
  function appendHashParams(baseHref, pairs) {
    var parts = (pairs || []).filter(Boolean);
    if (!parts.length) return baseHref;
    return baseHref + (baseHref.indexOf('#') >= 0 ? '&' : '#') + parts.join('&');
  }
  function routeReadingPathwayStudio(step, skillText, words, studentCodes) {
    var s = Math.max(1, Math.min(16, Math.round(Number(step) || 1)));
    var base = 'packets-morphology-teach.html';
    if (s <= 2) base = 'packets-make.html#teach=1';
    else if (s <= 6) base = 'packets-chain-teach.html';
    else if (s <= 8) base = 'packets-spelling-teach.html';
    else if (s <= 10) base = 'packets-morphology-teach.html';
    else {
      var low = String(skillText || '').toLowerCase();
      if (/(?:grammar|syntax|clause|sva|modifier|parallel|semicolon|colon)/.test(low)) {
        base = 'packets-sentence-teach.html';
      } else if (/(?:comprehension|evidence|main_idea|main idea|inference|synthesis|claim|central_idea)/.test(low)) {
        base = 'packets-comprehension.html';
      } else if (/(?:vocab|context_clue|connotation|academic_word)/.test(low)) {
        base = 'packets-vocab-teach.html';
      } else {
        base = 'packets-morphology-teach.html';
      }
    }
    var params = [];
    if (Array.isArray(studentCodes) && studentCodes.length) {
      params.push('learners=' + encodeURIComponent(studentCodes.slice(0, 12).join(',')));
    }
    if (s > 2 && Array.isArray(words) && words.length) {
      params.push('words=' + encodeURIComponent(words.slice(0, 10).join(',')));
    }
    return appendHashParams(base, params);
  }
  function routeMathPathwayStudio(step, studioHref, strand, studentCodes, problems) {
    var rawS = Number(step);
    var s = (isFinite(rawS) && rawS >= 1) ? Math.min(20, Math.round(rawS)) : 0;
    var rawHref = String(studioHref || '').trim();
    var base = /^packets-[a-z0-9-]+\.html(?:#[^\s"'<>]*)?$/i.test(rawHref) ? rawHref : '';
    // The upper steps changed subjects. Old returns can contain a stale studio.
    if (s >= 14) base = {
      14: 'packets-coord-teach.html#preset=slope_two_points_g78',
      15: 'packets-coord-teach.html#preset=linear_systems_g89',
      16: 'packets-math-secondary.html#strand=rational&unit=ms_rat_u9&mode=practice',
      17: 'packets-math-secondary.html#strand=algebra&unit=ms_alg_u10&mode=practice',
      18: 'packets-geom-teach.html#preset=geom_pythagorean_g89',
      19: 'packets-data-teach.html#preset=dot-center',
      20: 'packets-ratio-teach.html#preset=percent_of_qty_g67'
    }[s];
    if (!base) {
      if (s === 1) base = 'packets-math-teach.html';
      else if (s === 2 || s === 4) base = 'packets-place-value-teach.html';
      else if (s === 3 || s === 11) base = 'packets-number-line-teach.html';
      else if (s === 5 || s === 6 || s === 12) base = 'packets-area-model-teach.html';
      else if (s === 7 || s === 8) base = 'packets-fraction-teach.html';
      else if (s === 9) base = 'packets-time-teach.html';
      else if (s === 10 || s === 13) base = 'packets-balance-teach.html';
      else {
        var stLow = String(strand || '').toLowerCase();
        if (/fraction/.test(stLow)) base = 'packets-fraction-teach.html';
        else if (/ratio|rate|prop|percent/.test(stLow)) base = 'packets-ratio-teach.html';
        else if (/data|stat|prob|iqr/.test(stLow)) base = 'packets-data-teach.html';
        else if (/geom|angle|volume|perim|poly/.test(stLow)) base = 'packets-geom-teach.html';
        else if (/algebra|equation/.test(stLow)) base = 'packets-balance-teach.html';
        else if (/coord|slope|graph/.test(stLow)) base = 'packets-coord-teach.html';
        else if (/operation|area|mult/.test(stLow)) base = 'packets-area-model-teach.html';
        else if (/time|clock/.test(stLow)) base = 'packets-time-teach.html';
        else if (/number_line|integer|measure/.test(stLow)) base = 'packets-number-line-teach.html';
        else if (/place_value/.test(stLow)) base = 'packets-place-value-teach.html';
        else base = 'packets-math-studio.html';
      }
    }
    var params = [];
    if (Array.isArray(studentCodes) && studentCodes.length) {
      params.push('learners=' + encodeURIComponent(studentCodes.slice(0, 12).join(',')));
    }
    if (s < 14 && Array.isArray(problems) && problems.length) {
      var cleanProbs = problems.map(function (p) { return String(p || '').trim(); }).filter(Boolean).slice(0, 10);
      if (cleanProbs.length) params.push('problems=' + encodeURIComponent(cleanProbs.join('\n')));
    }
    return appendHashParams(base, params);
  }
  // The printable reading sheet needs the original task, even for a group.
  // Keep names and the students' written responses out of teaching links.
  function readingSkillBuilderHref(step, skill, task) {
    var href = 'packets-pathway.html#from=results&builder=1&step=' + step;
    if (/^[a-z0-9_.-]{1,80}$/i.test(skill || '')) href += '&skill=' + encodeURIComponent(skill);
    if (/^[a-z0-9_.-]{1,80}$/i.test(task || '')) href += '&task=' + encodeURIComponent(task);
    return href;
  }

  function collectGuidedPathwayAlerts(sessions) {
    var alerts = [];
    var seen = Object.create(null);
    function pushAlert(domain, stepVal, skillCode, skillLabel, strand, wordsList, studioHref, studioLabel, skillText, meta) {
      var dom = domain === 'math' ? 'math' : 'reading';
      var maxSt = dom === 'math' ? 20 : 16;
      var stepNum = Math.max(1, Math.min(maxSt, Math.round(Number(stepVal) || 1)));
      var normSkill = String(skillCode || strand || skillLabel || 'pattern').toLowerCase().replace(/^step[_\s-]?\d+[:_]?/i, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'pattern';
      var key = dom + ':step' + stepNum + ':' + normSkill;
      var mObj = meta && typeof meta === 'object' ? meta : {};
      if (!seen[key]) {
        seen[key] = {
          key: key,
          domain: dom,
          step: stepNum,
          skillCode: normSkill,
          taskId: mObj.taskId,
          skill: String(skillLabel || normSkill.replace(/_/g, ' ') || ('Step ' + stepNum)).trim(),
          strand: String(strand || '').trim(),
          skillText: [skillCode, skillLabel, strand, skillText].filter(Boolean).join(' '),
          studioHref: String(studioHref || '').trim(),
          studioLabel: String(studioLabel || '').trim(),
          misconceptionCode: String(mObj.misconceptionCode || '').trim(),
          misconceptionLabel: String(mObj.misconceptionLabel || '').trim(),
          misconceptionNote: String(mObj.misconceptionNote || '').trim(),
          firstResponse: String(mObj.firstResponse || '').trim(),
          expectedResponse: String(mObj.expectedResponse || '').trim(),
          words: [],
        };
        alerts.push(seen[key]);
      } else {
        if (!seen[key].taskId && mObj.taskId) seen[key].taskId = mObj.taskId;
        if (skillLabel && seen[key].skill.indexOf('_') >= 0 && String(skillLabel).indexOf('_') < 0) {
          seen[key].skill = String(skillLabel).trim();
        }
        if (studioHref && !seen[key].studioHref) seen[key].studioHref = String(studioHref).trim();
        if (studioLabel && !seen[key].studioLabel) seen[key].studioLabel = String(studioLabel).trim();
        if (strand && !seen[key].strand) seen[key].strand = String(strand).trim();
        if (skillText && seen[key].skillText.indexOf(skillText) < 0) seen[key].skillText += ' ' + skillText;
        if (mObj.misconceptionCode && !seen[key].misconceptionCode) seen[key].misconceptionCode = String(mObj.misconceptionCode).trim();
        if (mObj.misconceptionLabel && !seen[key].misconceptionLabel) seen[key].misconceptionLabel = String(mObj.misconceptionLabel).trim();
        if (mObj.misconceptionNote && !seen[key].misconceptionNote) seen[key].misconceptionNote = String(mObj.misconceptionNote).trim();
        if (mObj.firstResponse && !seen[key].firstResponse) seen[key].firstResponse = String(mObj.firstResponse).trim();
        if (mObj.expectedResponse && !seen[key].expectedResponse) seen[key].expectedResponse = String(mObj.expectedResponse).trim();
      }
      (wordsList || []).forEach(function (rawW) {
        var w = String(rawW || '').trim();
        if (w && seen[key].words.indexOf(w) < 0 && seen[key].words.length < 8) {
          seen[key].words.push(w);
        }
      });
    }
    (sessions || []).forEach(function (s) {
      if (!s || typeof s !== 'object') return;
      var sessIsMath = isMathPathwaySession(s);
      var sessStepM = /step[-_\s]+(\d+)/i.exec(String(s.packetId || '') + ' ' + String(s.title || ''));
      var sessFallbackStep = Number(s.pathwayStep) || (sessStepM ? Number(sessStepM[1]) : 1) || 1;
      if (Array.isArray(s.needsTeacherAlerts)) {
        s.needsTeacherAlerts.forEach(function (na) {
          if (!na || typeof na !== 'object' || na.resolved === true) return;
          var dom = na.domain === 'math' ? 'math' : (na.domain === 'reading' ? 'reading' : (sessIsMath ? 'math' : 'reading'));
          var stNum = Number(na.step) || sessFallbackStep;
          var skCode = String(na.skillCode || na.strand || '').replace(/^step[_\s-]?\d+[:_]?/i, '').trim();
          var skLabel = String(na.milestoneName || na.skillName || (skCode ? skCode.replace(/_/g, ' ') : '') || ('Step ' + stNum)).trim();
          var wArr = Array.isArray(na.words) ? na.words.slice() : (Array.isArray(na.missedWords) ? na.missedWords.slice() : []);
          if (na.word) wArr.unshift(na.word);
          pushAlert(dom, stNum, skCode || skLabel, skLabel, na.strand || '', wArr, na.studioHref || '', na.studioLabel || '', [na.id, na.itemId, na.skillCode, na.skillName, na.milestoneName, na.strand].filter(Boolean).join(' '), {
            taskId: na.itemId || na.taskId,
            misconceptionCode: na.misconceptionCode || '',
            misconceptionLabel: na.misconceptionLabel || '',
            misconceptionNote: na.misconceptionNote || '',
            firstResponse: na.firstResponse || '',
            expectedResponse: na.expectedResponse || '',
          });
        });
      }
      (s.items || []).forEach(function (it) {
        if (!it || typeof it !== 'object') return;
        var act = String(it.activity || '').toLowerCase();
        var tk = String(it.teachKind || it.teach_kind || '').toLowerCase();
        if (act !== 'pathway_needs_teacher' && tk !== 'needs_teacher') return;
        var itemIsMath = sessIsMath || act === 'guided_math_pathway' || act === 'hs_rti_problem' || act.indexOf('manip_') === 0 || act.indexOf('math_') === 0;
        var dom = itemIsMath ? 'math' : 'reading';
        var maxSt = itemIsMath ? 20 : 16;
        var rawCode = String(it.missedSound || it.missed_sound || it.target || it.itemId || it.sound || '');
        var m = /step[_\s-]?(\d+)/i.exec(rawCode);
        var stepNum = m ? Math.max(1, Math.min(maxSt, Number(m[1]) || 1)) : Math.max(1, Math.min(maxSt, sessFallbackStep));
        var skillCode = rawCode.replace(/^step[_\s-]?\d+[:_]?/i, '').trim() || String(it.word || 'pattern').trim();
        var skillLabel = skillCode.replace(/_/g, ' ');
        var w = String(it.word || '').trim();
        pushAlert(dom, stepNum, skillCode, skillLabel, itemIsMath ? skillCode : String(it.taughtFrom || ''), w ? [w] : [], '', '', [rawCode, it.taughtFrom, it.itemId, it.word].filter(Boolean).join(' '), {
          taskId: it.itemId,
          misconceptionCode: it.misconceptionCode || '',
          misconceptionLabel: it.misconceptionLabel || '',
          misconceptionNote: it.misconceptionNote || '',
          firstResponse: it.firstResponse || '',
          expectedResponse: it.expectedResponse || '',
        });
      });
    });
    return alerts;
  }
  function cleanPipeToken(raw, max) {
    return String(raw == null ? '' : raw).replace(/[|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max || 100);
  }
  function pathwayStudioKeyForGroup(g) {
    if (!g) return 'morphology';
    var rawSt = Number(g.step);
    var hasSt = isFinite(rawSt) && rawSt >= 1;
    var st = hasSt ? Math.round(rawSt) : 0;
    if (g.domain === 'math') {
      if (st >= 14 && st <= 20) return 'math_model:' + st;
      var href = String(g.studioHref || '').toLowerCase();
      if (href.indexOf('place-value') >= 0) return 'place_value';
      if (href.indexOf('number-line') >= 0) return 'number_line';
      if (href.indexOf('area-model') >= 0) return 'area_model';
      if (href.indexOf('fraction') >= 0) return 'fractions';
      if (href.indexOf('time-teach') >= 0) return 'time';
      if (href.indexOf('balance') >= 0) return 'balance';
      if (href.indexOf('word-problem') >= 0) return 'word_problem';
      if (href.indexOf('ratio-teach') >= 0) return 'ratio';
      if (href.indexOf('coord-teach') >= 0) return 'coord';
      if (href.indexOf('geom-teach') >= 0) return 'geom';
      if (href.indexOf('data-teach') >= 0) return 'data';
      if (href.indexOf('math-teach') >= 0) return 'math';
      if (href.indexOf('math-secondary') >= 0) return 'math_secondary';
      if (st === 1) return 'math';
      if (st === 2 || st === 4) return 'place_value';
      if (st === 3 || st === 11) return 'number_line';
      if (st === 5 || st === 6 || st === 12) return 'area_model';
      if (st === 7 || st === 8) return 'fractions';
      if (st === 9) return 'time';
      if (st === 10 || st === 13) return 'balance';
      var lowM = [g.strand, g.skill, g.skillText, g.skillName].filter(Boolean).join(' ').toLowerCase();
      if (/fraction/.test(lowM)) return 'fractions';
      if (/ratio|rate|prop|percent/.test(lowM)) return 'ratio';
      if (/data|stat|prob|iqr/.test(lowM)) return 'data';
      if (/geom|angle|volume|perim|poly/.test(lowM)) return 'geom';
      if (/coord|slope|graph/.test(lowM)) return 'coord';
      if (/algebra|equation/.test(lowM)) return 'balance';
      if (/number_line|integer|measure/.test(lowM)) return 'number_line';
      if (/area|mult/.test(lowM)) return 'area_model';
      return st >= 14 ? 'math_secondary' : 'math_studio';
    }
    if (!hasSt) st = 1;
    if (st <= 2) return 'phonics';
    if (st <= 6) return 'chain';
    if (st <= 8) return 'spelling';
    if (st <= 10) return 'morphology';
    var lowR = String(g.skillText || g.skill || '').toLowerCase();
    if (/(?:grammar|syntax|clause|sva|modifier|parallel|semicolon|colon)/.test(lowR)) return 'sentence';
    if (/(?:vocab|context_clue|connotation|academic_word)/.test(lowR)) return 'vocab';
    if (/(?:comprehension|evidence|main_idea|main idea|inference|synthesis|claim|central_idea)/.test(lowR)) return 'fluency';
    return 'morphology';
  }
  function buildPathwayWeekRows(groups) {
    return (Array.isArray(groups) ? groups : []).slice(0, 6).map(function (g) {
      var domLabel = g.domain === 'math' ? 'Math' : 'Reading';
      var label = cleanPipeToken(domLabel + ' Step ' + g.step + ' - ' + (g.skill || ('Step ' + g.step)), 76);
      var learners = Array.isArray(g.students) && g.students.length
        ? g.students.slice(0, 6).map(function (c) { return cleanPipeToken(c, 40); }).filter(Boolean).join(', ')
        : 'SmallGroup';
      var words = Array.isArray(g.words) && g.words.length
        ? g.words.slice(0, 8).map(function (w) { return cleanPipeToken(w, 60); }).filter(Boolean).join(', ')
        : '';
      var primary = pathwayStudioKeyForGroup(g);
      if (g.domain === 'math' && g.step >= 14 && g.step <= 20) {
        return [label, '', learners, ''].concat(['math_model:' + g.step, 'math_pathway:' + g.step, 'math_practice:' + g.step, 'math_pathway:' + g.step, 'math_check:' + g.step]).join(' | ');
      }
      var pathKey = (g.domain === 'math' ? 'math_pathway:' : 'reading_pathway:') + g.step;
      var checkKey = g.domain === 'math' ? 'math_check' : 'orf';
      return [label, '', learners, words, primary, pathKey, primary, pathKey, checkKey].join(' | ');
    }).join('\n');
  }
  function buildPathwayWeekHref(groups, titleText) {
    var rows = buildPathwayWeekRows(groups);
    var title = titleText || 'Guided Pathway Check-Ins';
    return 'packets-week-planner.html#title=' + encodeURIComponent(title) + (rows ? ('&rows=' + encodeURIComponent(rows)) : '');
  }
  function buildPathwayLessonBlockHref(groups) {
    var list = (Array.isArray(groups) ? groups : []).slice(0, 6);
    var allLearners = [];
    var allWords = [];
    var allProblems = [];
    var stepLines = list.map(function (g) {
      var isMath = g.domain === 'math';
      var domLabel = isMath ? 'Math' : 'Reading';
      var studioKey = pathwayStudioKeyForGroup(g);
      var codes = Array.isArray(g.students) && g.students.length ? g.students.slice(0, 6) : [];
      codes.forEach(function (c) {
        if (c && allLearners.indexOf(c) < 0 && allLearners.length < 12) allLearners.push(c);
      });
      var itemsList = Array.isArray(g.words) ? g.words : [];
      var probsList = Array.isArray(g.problems) ? g.problems : [];
      if (isMath) {
        (probsList.length ? probsList : itemsList).forEach(function (p) {
          var cp = cleanPipeToken(p, 80);
          if (cp && allProblems.indexOf(cp) < 0 && allProblems.length < 12) allProblems.push(cp);
        });
      } else {
        itemsList.forEach(function (w) {
          var cw = cleanPipeToken(w, 48);
          if (cw && allWords.indexOf(cw) < 0 && allWords.length < 12) allWords.push(cw);
        });
      }
      var noteParts = [];
      if (codes.length) noteParts.push('Learners: ' + codes.join(', '));
      if (itemsList.length) noteParts.push('Focus: ' + itemsList.slice(0, 6).join(', '));
      noteParts.push('My Turn -> Together -> Your Turn');
      return ['5', cleanPipeToken(domLabel + ' Step ' + g.step + ': ' + (g.skill || 'Reteach'), 90), studioKey, cleanPipeToken(noteParts.join(' · '), 180)].join(' | ');
    });
    var href = 'packets-lesson-block.html#title=' + encodeURIComponent('Guided Pathway Check-Ins')
      + '&steps=' + encodeURIComponent(stepLines.join('\n'));
    if (allLearners.length) href += '&learners=' + encodeURIComponent(allLearners.join(','));
    if (allWords.length) href += '&words=' + encodeURIComponent(allWords.join(','));
    if (allProblems.length) href += '&problems=' + encodeURIComponent(allProblems.join('\n'));
    return href;
  }
  function buildPathwayReteachSheetHtml(groups) {
    var list = Array.isArray(groups) ? groups : [];
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var cardsHtml = list.map(function (g, idx) {
      var isMath = g.domain === 'math';
      var domLabel = isMath ? 'Math' : 'Reading';
      var learnersTxt = (Array.isArray(g.students) && g.students.length) ? g.students.join(', ') : '1 learner';
      var focusTxt = (Array.isArray(g.words) && g.words.length)
        ? g.words.join(', ')
        : (isMath ? ('Step ' + g.step + ' visual model examples') : ('Step ' + g.step + ' target pattern words'));
      var myTurn = isMath
        ? 'Model one problem step by step using the visual model and name the rule aloud.'
        : 'Say the target pattern clearly, tap or peel each part, and read one example aloud.';
      var together = isMath
        ? 'Solve 2 focus problems together while learners explain each step and check reasonableness.'
        : 'Guide 2 to 3 focus items chorally; correct errors immediately by modeling and repeating together.';
      var yourTurn = isMath
        ? 'Each learner solves 1 fresh transfer problem independently; note readiness for next-day recheck.'
        : 'Each learner reads or applies 1 fresh transfer item independently; note readiness for next-day recheck.';
      return '<article class="grp">'
        + '<div class="grp-head"><h2>' + esc((idx + 1) + '. ' + domLabel + ' · Step ' + g.step + ' — ' + (g.skill || ('Step ' + g.step))) + '</h2>'
        + '<span class="pill">' + esc(domLabel + ' · 5 min') + '</span></div>'
        + '<p class="meta"><strong>Learners:</strong> ' + esc(learnersTxt) + '</p>'
        + '<p class="meta"><strong>' + (isMath ? 'Focus problems / concepts:' : 'Focus words / items:') + '</strong> ' + esc(focusTxt) + '</p>'
        + '<ol class="steps">'
        + '<li><strong>My Turn (1 min):</strong> ' + esc(myTurn) + '</li>'
        + '<li><strong>Together (2 min):</strong> ' + esc(together) + '</li>'
        + '<li><strong>Your Turn (2 min):</strong> ' + esc(yourTurn) + '</li>'
        + '</ol>'
        + '<p class="note-line">Check-in note / next recheck date: _______________________________________________</p>'
        + '</article>';
    }).join('\n');
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>1-Page Small-Group Reteach Sheet — ' + esc(today()) + '</title>',
      '<style>',
      '@page{size:letter;margin:11mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:12.5px;line-height:1.45;color:#111827;background:#ffffff}',
      'main{max-width:780px;margin:0 auto}',
      'header{border-bottom:2px solid #1e293b;padding-bottom:6px;margin-bottom:10px}',
      'h1{margin:0 0 3px;font-size:1.35em;color:#0f172a}',
      '.sub{margin:0;font-size:.92em;color:#334155}',
      '.grp{border:1.5px solid #334155;border-left:4px solid #124e45;border-radius:6px;padding:8px 10px;margin-bottom:9px;break-inside:avoid}',
      '.grp-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:4px}',
      'h2{margin:0;font-size:1.05em;color:#0f172a}',
      '.pill{font-size:.82em;font-weight:700;padding:2px 7px;border:1px solid #475569;border-radius:999px;background:#f1f5f9}',
      '.meta{margin:2px 0;font-size:.93em}',
      '.steps{margin:5px 0 6px;padding-left:18px}',
      '.steps li{margin:2px 0}',
      '.note-line{margin:5px 0 0;font-size:.88em;color:#334155}',
      '.foot{margin-top:10px;padding-top:6px;border-top:1px solid #94a3b8;font-size:.84em;color:#334155}',
      '@media print{body{padding:0}}',
      '</style>',
      '</head>',
      '<body>',
      '<main>',
      '<header>',
      '<h1>Small-Group Guided Pathway Reteach Sheet</h1>',
      '<p class="sub">Date: ' + esc(today()) + ' · ' + esc(count(list.length, 'group')) + ' · Code names only · 5-minute direct instruction routine</p>',
      '</header>',
      cardsHtml || '<p>No check-in groups loaded.</p>',
      '<p class="foot">Offline classroom planning sheet generated in this browser (code names only, zero network connections).</p>',
      '</main>',
      '</body>',
      '</html>',
    ].join('\n');
  }
  function drawGroupPathwayCheckins() {
    var viewGroup = $('view-group');
    var groupTable = $('group-table');
    if (!viewGroup || !groupTable) return;
    var existing = $('group-pathway-checkins');
    if (existing) existing.remove();
    if (!model || !Array.isArray(model.learners) || !model.learners.length) return;
    var shown = filteredLearners();
    var activeLearners = shown.length ? shown : model.learners;
    var byGroup = Object.create(null);
    var groupList = [];
    activeLearners.forEach(function (learner) {
      var learnerAlerts = collectGuidedPathwayAlerts(learner.sessions || []);
      if (!learnerAlerts.length) return;
      var codeLabel = String(learner.label || '').trim();
      learnerAlerts.forEach(function (al) {
        if (!byGroup[al.key]) {
          byGroup[al.key] = {
            key: al.key,
            domain: al.domain,
            step: al.step,
            skill: al.skill,
            taskId: al.taskId,
            skillCode: al.skillCode,
            strand: al.strand,
            skillText: al.skillText,
            studioHref: al.studioHref,
            studioLabel: al.studioLabel,
            misconceptionCode: al.misconceptionCode || '',
            misconceptionLabel: al.misconceptionLabel || '',
            misconceptionNote: al.misconceptionNote || '',
            students: [],
            words: [],
          };
          groupList.push(byGroup[al.key]);
        }
        var g = byGroup[al.key];
        if (codeLabel && codeLabel !== reader.NO_NAME && g.students.indexOf(codeLabel) < 0) {
          g.students.push(codeLabel);
        }
        if (al.studioHref && !g.studioHref) g.studioHref = al.studioHref;
        if (al.studioLabel && !g.studioLabel) g.studioLabel = al.studioLabel;
        if (al.skillText && g.skillText.indexOf(al.skillText) < 0) g.skillText += ' ' + al.skillText;
        if (al.misconceptionCode && !g.misconceptionCode) g.misconceptionCode = al.misconceptionCode;
        if (al.misconceptionLabel && !g.misconceptionLabel) g.misconceptionLabel = al.misconceptionLabel;
        if (al.misconceptionNote && !g.misconceptionNote) g.misconceptionNote = al.misconceptionNote;
        (al.words || []).forEach(function (w) {
          if (w && g.words.indexOf(w) < 0 && g.words.length < 10) g.words.push(w);
        });
      });
    });
    if (!groupList.length) return;
    groupList.sort(function (a, b) {
      if (b.students.length !== a.students.length) return b.students.length - a.students.length;
      if (a.domain !== b.domain) return a.domain === 'reading' ? -1 : 1;
      return a.step - b.step;
    });
    var card = el('div', 'sec-lit-summary');
    card.id = 'group-pathway-checkins';
    card.setAttribute('data-group-pathway-checkins', '1');
    add(card, el('h4', 'learner-sub', 'Guided Reading & Math Check-Ins (' + count(groupList.length, 'group') + ')'));
    add(card, el('p', 'hint', 'Students paused after two mini-lesson cycles are grouped by shared skill for a 5-minute teacher lesson.'));
    var batchBar = el('div', 'sec-lit-actions no-print');
    batchBar.setAttribute('data-pathway-batch-toolbar', '1');
    var reteachBtn = button('btn btn-small btn-primary', 'Download 1-Page Small-Group Reteach Sheet (.html)');
    reteachBtn.setAttribute('data-pathway-batch-reteach', '1');
    reteachBtn.addEventListener('click', function () {
      var html = buildPathwayReteachSheetHtml(groupList);
      saveFile('guided-pathway-small-group-reteach__' + today() + '.html', html, 'text/html;charset=utf-8');
      say('Downloaded 1-page small-group reteach sheet.');
    });
    batchBar.appendChild(reteachBtn);
    var allWeekBtn = navButton('Send All Groups to Weekly Rotation Planner', buildPathwayWeekHref(groupList, 'Guided Pathway Check-Ins'));
    allWeekBtn.setAttribute('data-pathway-batch-week', '1');
    batchBar.appendChild(allWeekBtn);
    var blockBtn = navButton('Run Today\u2019s Timed DI Block', buildPathwayLessonBlockHref(groupList));
    blockBtn.setAttribute('data-pathway-batch-block', '1');
    batchBar.appendChild(blockBtn);
    add(card, batchBar);
    groupList.forEach(function (g) {
      var domLabel = g.domain === 'math' ? 'Math' : 'Reading';
      var itemBox = el('div', 'pathway-checkin-group');
      itemBox.setAttribute('data-pathway-checkin-group', g.key);
      var namesTxt = g.students.length ? g.students.join(', ') : '1 student';
      var line = domLabel + ' \u00B7 Step ' + g.step + ' \u2014 ' + g.skill
        + ' (' + count(Math.max(1, g.students.length), 'student') + '): ' + namesTxt
        + (g.words.length ? (' \u00B7 Focus: ' + g.words.join(', ')) : '');
      add(itemBox, el('p', 'hint', line));
      if (g.misconceptionLabel || g.misconceptionNote) {
        var grpMisc = el('p', 'hint', 'Observed pattern: ' + (g.misconceptionLabel || 'Skill check-in') + (g.misconceptionNote ? (' \u2014 ' + g.misconceptionNote) : ''));
        grpMisc.setAttribute('data-pathway-misconception', g.misconceptionCode || '1');
        add(itemBox, grpMisc);
      }
      var actions = el('div', 'sec-lit-actions no-print');
      var diHref = g.domain === 'math'
        ? routeMathPathwayStudio(g.step, g.studioHref, g.strand || g.skill, g.students, g.words)
        : routeReadingPathwayStudio(g.step, g.skillText || g.skill, g.words, g.students);
      var singleStudentParam = g.students.length === 1 ? ('&student=' + encodeURIComponent(g.students[0])) : '';
      var builderHref = g.domain === 'math'
        ? ('packets-math-pathway.html#step=' + g.step + singleStudentParam + '&zen=0&builder=1')
        : readingSkillBuilderHref(g.step, g.skillCode, g.taskId);
      var openHref = g.domain === 'math'
        ? ('packets-math-pathway.html#step=' + g.step + singleStudentParam + '&zen=0')
        : ('packets-pathway.html#step=' + g.step + singleStudentParam + '&zen=0');
      var openLabel = g.domain === 'math' ? ('Open Guided Math Pathway at Step ' + g.step) : ('Open Guided Pathway at Step ' + g.step);
      var groupWeekBtn = navButton('Send to Weekly Planner', buildPathwayWeekHref([g], domLabel + ' Step ' + g.step + ' Check-In'));
      groupWeekBtn.setAttribute('data-pathway-group-week', g.key);
      actions.appendChild(navButton('Launch 5-min Live DI Studio (' + domLabel + ' Step ' + g.step + ')', diHref));
      actions.appendChild(navButton('Print 1-Page Skill Builder (' + domLabel + ' Step ' + g.step + ')', builderHref));
      actions.appendChild(navButton(openLabel, openHref));
      actions.appendChild(groupWeekBtn);
      add(itemBox, actions);
      add(card, itemBox);
    });
    viewGroup.insertBefore(card, groupTable);
  }
  function isTypingSession(s) {
    return !!s && (s.activity === 'typing_practice' || s.domain === 'typing' || !!s.typingMetrics);
  }

  function summarizeTypingSessions(sessions) {
    var tp = (Array.isArray(sessions) ? sessions : []).filter(isTypingSession);
    if (!tp.length) return null;
    var sorted = tp.slice().sort(function (a, b) {
      var ta = Date.parse(a.finishedLocal || a.startedLocal || a.date || '') || 0;
      var tb = Date.parse(b.finishedLocal || b.startedLocal || b.date || '') || 0;
      return ta - tb;
    });
    var bestWpm = null, latestTimedWpm = null, timedCount = 0, accSum = 0, accCount = 0, tierLabel = '', masteryLevel = 0;
    var slowMap = Object.create(null);
    sorted.forEach(function (s) {
      var m = s.typingMetrics || {};
      if (m.metricComparable === false || m.measurementComparable === false || m.wpm == null || !isFinite(Number(m.wpm))) return;
      timedCount += 1;
      var wpm = Math.max(0, Math.round(Number(m.wpm) || 0));
      var bestCandidate = Math.max(wpm, Math.round(Number(m.bestWpm) || 0));
      latestTimedWpm = wpm;
      if (bestWpm == null || bestCandidate > bestWpm) bestWpm = bestCandidate;
      if (m.accuracyPct != null && isFinite(Number(m.accuracyPct))) {
        accSum += Math.max(0, Math.min(100, Math.round(Number(m.accuracyPct))));
        accCount += 1;
      }
      if (m.masteryLevel != null && Number(m.masteryLevel) >= masteryLevel) {
        masteryLevel = Math.max(0, Math.round(Number(m.masteryLevel)));
        if (m.tierLabel) tierLabel = String(m.tierLabel);
      }
      if (Array.isArray(m.slowestKeys)) {
        m.slowestKeys.forEach(function (sk) {
          var latency = sk && Number(sk.ewmaMs || sk.medianMs);
          if (sk && sk.key && isFinite(latency) && latency > 0) {
            var k = String(sk.key);
            if (!slowMap[k] || latency > slowMap[k]) slowMap[k] = Math.round(latency);
          }
        });
      }
    });
    var latest = sorted[sorted.length - 1];
    var metric = latest.typingMetrics || {};
    var latestWpm = metric.metricComparable === false || metric.measurementComparable === false || metric.wpm == null || !isFinite(Number(metric.wpm)) ? null : latestTimedWpm;
    var slowKeys = Object.keys(slowMap).map(function (k) { return { key: k, medianMs: slowMap[k] }; })
      .sort(function (a, b) { return b.medianMs - a.medianMs; }).slice(0, 4);
    return {
      count: sorted.length,
      timedCount: timedCount, latestTimedWpm: latestTimedWpm,
      latestWpm: latestWpm,
      latestAccuracy: metric.accuracyPct == null || !isFinite(Number(metric.accuracyPct)) ? null :
        Math.min(100, Math.max(0, Math.round(Number(metric.accuracyPct)))),
      bestWpm: bestWpm,
      avgAccuracy: accCount ? Math.round(accSum / accCount) : null,
      tierLabel: tierLabel || metric.tierLabel || ('Tier ' + (masteryLevel + 1)),
      slowKeys: slowKeys
    };
  }
  function drawGroupTypingSummary() {
    var viewGroup = $('view-group');
    var groupTable = $('group-table');
    if (!viewGroup || !groupTable) return;
    var existing = $('group-typing-summary');
    if (existing) existing.remove();
    var learners = filteredLearners();
    var rows = [];
    learners.forEach(function (learner) {
      var stats = summarizeTypingSessions(learner.sessions);
      if (stats) rows.push({ learner: learner, stats: stats });
    });
    if (!rows.length) return;
    var box = el('section', 'group-panel');
    box.id = 'group-typing-summary';
    box.setAttribute('aria-labelledby', 'group-typing-title');
    var heading = el('h3', '', 'Typing Practice rollup (' + rows.length + (rows.length === 1 ? ' student)' : ' students)'));
    heading.id = 'group-typing-title';
    add(box, heading);
    var timedRows = rows.filter(function (row) { return row.stats.timedCount > 0; });
    if (rows.some(function (row) { return row.stats.timedCount < row.stats.count; })) {
      add(box, el('p', 'hint', 'Practice-only sessions count toward practice. Speed, accuracy comparisons, gradebook exports and RTI groups use comparable sessions only.'));
    }
    function exportRows() {
      return timedRows.map(function (r) {
        var stats = r.stats;
        return {
          student: r.learner.label || reader.NO_NAME, sessions: stats.timedCount,
          bestWpm: stats.bestWpm, latestWpm: stats.latestTimedWpm, avgAccuracy: stats.avgAccuracy,
          tierLabel: stats.tierLabel, slowKeys: stats.slowKeys,
        };
      });
    }
    var tpActions = el('div', 'actions');
    var gbFmtSel = el('select', 'btn btn-small');
    gbFmtSel.id = 'group-typing-gradebook-format';
    gbFmtSel.setAttribute('aria-label', 'Typing gradebook CSV format');
    [
      ['canvas', 'Canvas LMS (Pivoted + Points Possible)'],
      ['synergy', 'Synergy TeacherVUE'],
      ['google_classroom', 'Google Classroom (Sheets)'],
      ['schoology', 'Schoology'],
      ['infinite_campus', 'Infinite Campus'],
    ].forEach(function (pair) {
      var opt = el('option', '', pair[1]);
      opt.value = pair[0];
      gbFmtSel.appendChild(opt);
    });
    tpActions.appendChild(gbFmtSel);
    var gbBtn = el('button', 'btn btn-small', 'Export Typing Gradebook CSV');
    gbBtn.type = 'button';
    gbBtn.id = 'group-typing-export-gradebook';
    gbBtn.addEventListener('click', function () {
      var fmt = gbFmtSel.value || 'canvas';
      var rtiRowsForGb = exportRows();
      var csvOut = (reader && typeof reader.typingGradebookCsv === 'function')
        ? reader.typingGradebookCsv(rtiRowsForGb, { format: fmt, assignmentName: 'Typing Practice' })
        : '';
      if (!csvOut) return;
      var fname = 'alloflow-typing-gradebook-' + fmt.replace(/[^a-z0-9_-]+/gi, '-') + '.csv';
      saveFile(fname, csvOut, 'text/csv;charset=utf-8');
      say('Saved ' + fname + ' for ' + count(rtiRowsForGb.length, 'student') + '.');
    });
    tpActions.appendChild(gbBtn);
    if (window.AlloPacketsAtReport && typeof window.AlloPacketsAtReport.openClassTypingRtiReport === 'function') {
      var rtiSheetBtn = el('button', 'btn btn-small', 'Print Class RTI Grouping Sheet');
      rtiSheetBtn.type = 'button';
      rtiSheetBtn.id = 'group-typing-print-rti';
      rtiSheetBtn.addEventListener('click', function () {
        var rtiRows = exportRows();
        window.AlloPacketsAtReport.openClassTypingRtiReport(rtiRows);
      });
      tpActions.appendChild(rtiSheetBtn);
    }
    if (timedRows.length) box.appendChild(tpActions);
    var scrollWrap = el('div', 'table-scroll');
    scrollWrap.setAttribute('role', 'region');
    scrollWrap.setAttribute('aria-labelledby', 'group-typing-title');
    var table = el('table', 'results-table');
    table.appendChild(el('caption', 'sr-only', 'Typing Practice summary by student'));
    var thead = el('thead');
    var hRow = el('tr');
    ['Student', 'Sessions', 'Latest WPM', 'Best WPM', 'Avg accuracy', 'Tier', 'Slowest keys', 'Next step'].forEach(function (col) {
      var th = el('th', '', col);
      th.setAttribute('scope', 'col');
      hRow.appendChild(th);
    });
    thead.appendChild(hRow);
    table.appendChild(thead);
    var tbody = el('tbody');
    rows.forEach(function (r) {
      var tr = el('tr');
      var st = r.stats;
      tr.appendChild(el('td', '', r.learner.label));
      tr.appendChild(el('td', 'num', String(st.count)));
      tr.appendChild(el('td', 'num', st.latestWpm == null ? 'Practice only' + (st.latestAccuracy == null ? '' : ' \u00b7 ' + st.latestAccuracy + '% accuracy') : String(st.latestWpm)));
      tr.appendChild(el('td', 'num', st.bestWpm == null ? '—' : String(st.bestWpm)));
      tr.appendChild(el('td', 'num', st.avgAccuracy != null ? (st.avgAccuracy + '%') : '—'));
      tr.appendChild(el('td', '', st.tierLabel));
      tr.appendChild(el('td', '', st.slowKeys.length ? st.slowKeys.map(function (sk) { return sk.key.toUpperCase() + ' (' + sk.medianMs + ' ms)'; }).join(', ') : '—'));
      var actCell = el('td', '');
      var focusKeys = st.slowKeys.map(function (sk) { return sk.key.toLowerCase(); }).filter(function (k) {
        return /^[a-z0-9\u00df-\u00f6\u00f8-\u00ff]$/.test(k);
      });
      var assignLink = el('a', 'btn btn-small nav-new-tab', focusKeys.length ? 'Practice these keys' : 'Assign typing');
      var studentCode = r.learner.label && r.learner.label !== reader.NO_NAME ? r.learner.label : '';
      assignLink.href = 'packets-typing.html#' + (studentCode ? ('student=' + encodeURIComponent(studentCode) + '&') : '') + 'zen=1';
      if (focusKeys.length) assignLink.href += '&focusKeys=' + encodeURIComponent(focusKeys.join(','));
      assignLink.setAttribute('aria-label', assignLink.textContent + (studentCode ? ' for ' + studentCode : '') + ', opens in a new tab');
      assignLink.target = '_blank';
      assignLink.rel = 'noopener';
      actCell.appendChild(assignLink);
      tr.appendChild(actCell);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    scrollWrap.appendChild(table);
    box.appendChild(scrollWrap);
    viewGroup.insertBefore(box, groupTable);
  }
  function drawGroupStemSummary() {
    var viewGroup = $('view-group');
    var groupTable = $('group-table');
    if (!viewGroup || !groupTable) return;
    var existing = $('group-stem-summary');
    if (existing) existing.remove();
    var learners = filteredLearners();
    var rows = [];
    learners.forEach(function (learner) {
      var stemSessions = (learner.sessions || []).filter(function (s) {
        return s && (s.stemMetrics || s.activity === 'stem_lab_standalone');
      });
      if (!stemSessions.length) return;
      var totalDone = 0;
      var totalGoal = 0;
      var toolNames = [];
      stemSessions.forEach(function (ss) {
        var sm = ss.stemMetrics || {};
        totalDone += Math.max(0, Number(sm.milestonesDone) || 0);
        totalGoal += Math.max(1, Number(sm.milestonesTotal) || 4);
        var nm = sm.toolTitle || ss.title || 'STEM Lab';
        if (toolNames.indexOf(nm) < 0) toolNames.push(nm);
      });
      var latest = stemSessions[stemSessions.length - 1];
      var latestSum = (latest && latest.stemMetrics && latest.stemMetrics.summary) || '';
      var latestCerClaim = '';
      for (var ci = stemSessions.length - 1; ci >= 0; ci--) {
        var cObj = stemSessions[ci] && stemSessions[ci].stemMetrics && stemSessions[ci].stemMetrics.cer;
        if (cObj && cObj.claim) { latestCerClaim = String(cObj.claim); break; }
      }
      rows.push({
        learner: learner,
        count: stemSessions.length,
        tools: toolNames.join(', '),
        milestones: totalDone + '/' + totalGoal,
        summary: latestSum,
        cerClaim: latestCerClaim
      });
    });
    if (!rows.length) return;
    var box = el('section', 'group-panel');
    box.id = 'group-stem-summary';
    box.setAttribute('aria-labelledby', 'group-stem-title');
    var heading = el('h3', '', 'Standalone STEM & Math Labs rollup (' + rows.length + (rows.length === 1 ? ' student)' : ' students)'));
    heading.id = 'group-stem-title';
    add(box, heading);
    var actionsBar = el('div', 'actions');
    var exportBtn = el('button', 'btn btn-small', 'Export STEM summary (.csv)');
    exportBtn.type = 'button';
    exportBtn.id = 'group-stem-export-csv';
    exportBtn.addEventListener('click', function () {
      var escCsv = function (v) {
        var str = String(v == null ? '' : v).replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
        if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(str)) str = "'" + str;
        return '"' + str.replace(/"/g, '""') + '"';
      };
      var csvLines = [['Student', 'Labs', 'Turn-ins', 'Milestones', 'Latest work', 'CER_Claim'].map(escCsv).join(',')];
      rows.forEach(function (r) {
        csvLines.push([r.learner.label || reader.NO_NAME, r.tools, String(r.count), r.milestones, r.summary || '', r.cerClaim || ''].map(escCsv).join(','));
      });
      var blob = new Blob(['\uFEFF' + csvLines.join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'alloflow-stem-labs-summary.csv';
      a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 2500);
    });
    actionsBar.appendChild(exportBtn);
    box.appendChild(actionsBar);
    var scrollWrap = el('div', 'table-scroll');
    scrollWrap.setAttribute('role', 'region');
    scrollWrap.setAttribute('aria-labelledby', 'group-stem-title');
    var table = el('table', 'results-table');
    table.appendChild(el('caption', 'sr-only', 'Standalone STEM and Math Labs summary by student'));
    var thead = el('thead');
    var hRow = el('tr');
    ['Student', 'Labs', 'Turn-ins', 'Milestones', 'Latest work'].forEach(function (col) {
      var th = el('th', '', col);
      th.setAttribute('scope', 'col');
      hRow.appendChild(th);
    });
    thead.appendChild(hRow);
    table.appendChild(thead);
    var tbody = el('tbody');
    rows.forEach(function (r) {
      var tr = el('tr');
      [r.learner.label || reader.NO_NAME, r.tools, String(r.count), r.milestones, r.summary || '\u2014'].forEach(function (val) {
        tr.appendChild(el('td', '', val));
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    scrollWrap.appendChild(table);
    box.appendChild(scrollWrap);
    viewGroup.insertBefore(box, groupTable);
  }
  function drawGroupSecondaryBanner() {
    var viewGroup = $('view-group');
    var groupTable = $('group-table');
    if (!viewGroup || !groupTable) return;
    var existing = $('group-sec-banner');
    if (existing) existing.remove();
    if (!model || !model.learners || !model.learners.length || typeof reader.groupSecondaryLiteracyReport !== 'function') return;
    var shown = filteredLearners();
    if (!shown.length) return;
    var secRep = reader.groupSecondaryLiteracyReport(shown);
    if (!secRep || !secRep.hasData) return;
    var bar = el('div', 'save-nudge no-print');
    bar.id = 'group-sec-banner';
    bar.setAttribute('data-group-sec-banner', '1');
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Grades 6 to 12 literacy quick jump');
    bar.appendChild(el('span', '', 'Grades 6\u201312 Literacy results ready: ' + secRep.summaryLine));
    var jumpBtn = button('btn btn-small btn-primary', 'View Grades 6\u201312 Groups & Huddle Brief');
    jumpBtn.setAttribute('data-group-sec-jump', '1');
    jumpBtn.addEventListener('click', function () {
      syncGroupTab('supports');
      var target = doc.querySelector('[data-group-secondary-literacy="1"]');
      if (target) {
        safeScrollIntoView(target, { behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        var h4 = target.querySelector('h4');
        if (h4) { h4.tabIndex = -1; try { h4.focus(); } catch (_) {} }
      }
      say('Showing Grades 6 to 12 flexible intervention groups.');
    });
    bar.appendChild(jumpBtn);
    if (typeof reader.groupSecondaryLiteracyCsv === 'function') {
      var csvBtn = button('btn btn-small', 'Download 6\u201312 Class CSV');
      csvBtn.setAttribute('data-group-sec-banner-csv', '1');
      csvBtn.addEventListener('click', function () {
        saveFile('grades-6-12-literacy-class__' + today() + '.csv', reader.groupSecondaryLiteracyCsv(shown), 'text/csv;charset=utf-8');
        say('Downloaded Grades 6 to 12 literacy class summary CSV.');
      });
      bar.appendChild(csvBtn);
    }
    viewGroup.insertBefore(bar, groupTable);
  }
  function drawGroupTierBar() {
    var viewGroup = $('view-group');
    var groupTable = $('group-table');
    if (!viewGroup || !groupTable) return;
    var bar = $('group-tier-bar');
    var tier = String(state.groupTier || '').trim();
    if (!tier || !model || !model.learners.length) {
      if (bar) bar.remove();
      return;
    }
    if (!bar) {
      bar = el('p', 'save-nudge group-tier-bar no-print');
      bar.id = 'group-tier-bar';
      bar.setAttribute('role', 'status');
      viewGroup.insertBefore(bar, groupTable);
    }
    bar.setAttribute('data-cvd-cue', 'tier-' + tier);
    wireRovingBar(bar, 'button');
    bar.textContent = '';
    var shown = filteredLearners();
    var tierName = own(TIER_FILTER_LABELS, tier) ? TIER_FILTER_LABELS[tier] : tier;
    bar.appendChild(el('span', '', 'Filtered to ' + tierName + ' (' + shown.length + ' of ' + count(model.learners.length, 'student') + ').'));
    if (shown.length) {
      var copyTierBtn = button('btn btn-small', 'Copy code names');
      copyTierBtn.id = 'group-tier-copy';
      copyTierBtn.setAttribute('data-group-tier-copy', '1');
      copyTierBtn.addEventListener('click', function () {
        var names = [];
        shown.forEach(function (l) {
          var lbl = String((l && l.label) || '').trim();
          if (lbl && names.indexOf(lbl) < 0) names.push(lbl);
        });
        if (!names.length) return;
        var payload = names.join('\n');
        var onCopied = function () {
          copyTierBtn.textContent = 'Copied';
          window.setTimeout(function () { copyTierBtn.textContent = 'Copy code names'; }, 2000);
          say('Copied ' + count(names.length, 'code name') + ' from ' + tierName + ' to paste into any maker.');
        };
        var execFallback = function () {
          var prevFocus = doc && doc.activeElement;
          var ta = null;
          var ok = false;
          try {
            if (doc && doc.body && typeof doc.execCommand === 'function') {
              ta = doc.createElement('textarea');
              ta.value = payload; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
              doc.body.appendChild(ta); ta.focus(); ta.select();
              ok = doc.execCommand('copy');
            }
          } catch (_) {
          } finally {
            if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
            try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
          }
          if (ok) { onCopied(); return; }
          say('Could not copy code names on this browser.');
        };
        try {
          if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            window.navigator.clipboard.writeText(payload).then(onCopied, execFallback);
          } else {
            execFallback();
          }
        } catch (_) { execFallback(); }
      });
      bar.appendChild(copyTierBtn);
    }
    var clearBtn = button('btn btn-small', 'Show all students');
    clearBtn.id = 'group-tier-clear';
    clearBtn.addEventListener('click', function () {
      state.groupTier = '';
      drawGroup();
      say('Showing all ' + count(model.learners.length, 'student') + '.');
      if ($('group-title')) $('group-title').focus();
    });
    bar.appendChild(clearBtn);
  }
  function drawGroupMtssHuddle(existingPayload) {
    var viewGroup = $('view-group');
    if (!viewGroup) return;
    var host = $('group-mtss-host');
    if (!host) {
      host = el('div', 'group-mtss-host');
      host.id = 'group-mtss-host';
      var anchor = $('group-followup');
      if (anchor && anchor.parentNode === viewGroup) viewGroup.insertBefore(host, anchor);
      else viewGroup.appendChild(host);
    }
    var prevFold = $('group-mtss-fold');
    var wasOpen = !!(prevFold && prevFold.open);
    host.textContent = '';
    if (!followupKit || typeof followupKit.renderMtssHuddleCard !== 'function') {
      host.hidden = true;
      return;
    }
    var basePayload = existingPayload || buildMtssPayload();
    if (!basePayload || !basePayload.summary || !basePayload.summary.totalStudents) {
      host.hidden = true;
      return;
    }
    var hasSearchQuery = !!(String(state.groupQuery || '').trim());
    var payload = basePayload;
    var huddleLearners = model.learners;
    if (hasSearchQuery) {
      var prevTier = state.groupTier;
      state.groupTier = '';
      var searchShown = filteredLearners();
      state.groupTier = prevTier;
      if (!searchShown.length) {
        host.hidden = true;
        return;
      }
      huddleLearners = searchShown;
      var scopedHuddle = filterMtssPayloadForActiveGroup(basePayload, searchShown);
      if (!scopedHuddle.payload || !Array.isArray(scopedHuddle.payload.students) || !scopedHuddle.payload.students.length) {
        host.hidden = true;
        return;
      }
      payload = scopedHuddle.payload;
    }
    var tierFollowups = typeof followupKit.buildTierFollowupSpecs === 'function'
      ? followupKit.buildTierFollowupSpecs(payload, huddleLearners, { reader: reader, goals: state.goals, canonKey: canonKey })
      : null;
    var node = followupKit.renderMtssHuddleCard(doc, payload, {
      activeTier: String(state.groupTier || ''),
      onFilterTier: function (nextTier, label) {
        state.groupTier = nextTier || '';
        drawGroup();
        say(state.groupTier ? ('Filtered group table to ' + (label || state.groupTier) + '.') : 'Showing all students in group table.');
      },
      onSelectStudent: function (studentCode) {
        if (!model || !model.learners) return;
        var match = model.learners.filter(function (l) { return l.label === studentCode || l.key === studentCode; })[0];
        if (!match) return;
        state.learner = match.key;
        if ($('pick-learner')) $('pick-learner').value = match.key;
        state.view = 'learner';
        drawView();
        if ($('learner-title')) $('learner-title').focus();
      },
      tierFollowups: tierFollowups,
      onLaunchFollowup: launchFollowupSpec,
      onSaveCodeList: function (name, text) { return saveFile(name, text, 'text/plain;charset=utf-8'); },
      onPrintHuddle: function () { printMtssHuddle(); },
      onExportCsv: function () { exportMtssCsv(basePayload); },
      onExportJson: function () { exportMtssTriage(); },
      say: say,
    });
    if (!node) {
      host.hidden = true;
      return;
    }
    var mtssActs = node.querySelector && node.querySelector('.mtss-huddle-actions');
    if (mtssActs && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.put === 'function') {
      var rtiBtn = button('btn btn-small', 'Open in RTI Studies');
      rtiBtn.setAttribute('data-open-rti-studies', '1');
      rtiBtn.addEventListener('click', function () { openInRtiStudies(basePayload); });
      mtssActs.appendChild(rtiBtn);
    }
    host.hidden = false;
    host.appendChild(node);
    if (wasOpen && $('group-mtss-fold')) $('group-mtss-fold').open = true;
  }
  function hasActiveSubgroupFilter() {
    return !!(String(state.groupQuery || '').trim() || String(state.groupTier || '').trim());
  }
  function activeFilterZeroMatch() {
    return !!(hasActiveSubgroupFilter() && model && Array.isArray(model.learners) && model.learners.length > 0 && filteredLearners().length === 0);
  }
  function learnerDateSpan(list) {
    var dates = [];
    (Array.isArray(list) ? list : []).forEach(function (l) {
      if (!l || !Array.isArray(l.sessions)) return;
      l.sessions.forEach(function (s) {
        if (s && s.date) dates.push(String(s.date));
      });
    });
    if (!dates.length) return '';
    dates.sort();
    return dateRange(dates[0], dates[dates.length - 1]);
  }
  function formatClassSummary(mtssPayload) {
    if (!model || !Array.isArray(model.learners) || !model.learners.length) return '';
    if (activeFilterZeroMatch()) return '';
    var shown = filteredLearners();
    var learners = shown.length ? shown : model.learners;
    var isFiltered = shown.length > 0 && shown.length !== model.learners.length;
    var totalSessions = learners.reduce(function (acc, l) {
      return acc + (Number(l.count) || (Array.isArray(l.sessions) ? l.sessions.length : 0));
    }, 0);
    var lines = [];
    lines.push('Class progress summary \u2014 ' + count(learners.length, 'student') + ' (' + count(totalSessions, 'result') + ')' + (isFiltered ? ' [filtered view]' : ''));
    var span = isFiltered ? learnerDateSpan(learners) : ((model.firstDate || model.lastDate) ? dateRange(model.firstDate, model.lastDate) : '');
    if (span) lines.push('Dates: ' + span);
    if (state.sample) lines.push('Note: Sample results (example code names and scores).');

    var scopedMid = activeMiddles();
    if (scopedMid.list.length) {
      lines.push('');
      lines.push(scopedMid.isFiltered ? 'Filtered group medians (timed checks):' : 'Group medians (timed checks):');
      scopedMid.list.forEach(function (mid) {
        var rangeTxt = (mid.q1 !== null ? ('middle half ' + mid.q1 + '\u2013' + mid.q3 + ', ') : '') + 'range ' + mid.min + '\u2013' + mid.max;
        lines.push('- ' + mid.label + (formText(mid.form) ? ', version ' + mid.form : '') + ': median ' + mid.median + ' ' + unitFor(mid.median, mid.unitName) + ' (n = ' + mid.n + ', ' + rangeTxt + ')');
      });
    }

    var latestPracticePcts = [];
    learners.forEach(function (l) {
      var sessions = Array.isArray(l.sessions) ? l.sessions : [];
      for (var i = sessions.length - 1; i >= 0; i--) {
        var s = sessions[i];
        if (s && s.mode !== 'probe' && s.summary && typeof s.summary.firstTryPct === 'number') {
          latestPracticePcts.push(s.summary.firstTryPct);
          break;
        }
      }
    });
    if (latestPracticePcts.length) {
      latestPracticePcts.sort(function (a, b) { return a - b; });
      var midIdx = Math.floor(latestPracticePcts.length / 2);
      var medPct = latestPracticePcts.length % 2
        ? latestPracticePcts[midIdx]
        : Math.round((latestPracticePcts[midIdx - 1] + latestPracticePcts[midIdx]) / 2);
      lines.push('');
      lines.push('Practice accuracy snapshot: median ' + medPct + '% first-try accuracy across ' + count(latestPracticePcts.length, 'student') + ' (range ' + latestPracticePcts[0] + '%\u2013' + latestPracticePcts[latestPracticePcts.length - 1] + '%).');
    }

    var scopedMtss = filterMtssPayloadForActiveGroup(mtssPayload);
    var activeMtss = scopedMtss.payload || mtssPayload;
    var sum = activeMtss && activeMtss.summary ? activeMtss.summary : null;
    if (sum && sum.totalStudents) {
      var tierParts = [];
      if (sum.tier1) tierParts.push('Tier 1 (on track): ' + sum.tier1);
      if (sum.tier2) tierParts.push('Tier 2 (targeted): ' + sum.tier2);
      if (sum.tier3) tierParts.push('Tier 3 (intensive): ' + sum.tier3);
      if (sum.unscored) tierParts.push('Unscored practice only: ' + sum.unscored);
      if (tierParts.length) {
        lines.push('');
        lines.push('Suggested MTSS bands: ' + tierParts.join(' \u00b7 '));
      }
    }

    var focusCounts = Object.create(null);
    var focusOrder = [];
    if (activeMtss && Array.isArray(activeMtss.students)) {
      activeMtss.students.forEach(function (st) {
        (Array.isArray(st.nextFocus) ? st.nextFocus : []).forEach(function (area) {
          var a = String(area || '').trim();
          if (!a) return;
          if (!focusCounts[a]) { focusCounts[a] = 0; focusOrder.push(a); }
          focusCounts[a] += 1;
        });
      });
    }
    focusOrder.sort(function (a, b) { return focusCounts[b] - focusCounts[a]; });
    if (focusOrder.length) {
      lines.push('');
      lines.push('Top class focus skills: ' + focusOrder.slice(0, 5).map(function (a) { return a + ' (' + focusCounts[a] + ')'; }).join(', '));
    }

    var supCounts = Object.create(null);
    var supOrder = [];
    var flagCounts = Object.create(null);
    var flagOrder = [];
    learners.forEach(function (l) {
      var info = collectLearnerNoteSupports(l);
      var seenSup = Object.create(null);
      info.supports.forEach(function (rawLbl) {
        var baseLbl = String(rawLbl || '').replace(/\s*\(\d+\s+uses?\)$/i, '').trim();
        if (!baseLbl || seenSup[baseLbl]) return;
        seenSup[baseLbl] = true;
        if (!supCounts[baseLbl]) { supCounts[baseLbl] = 0; supOrder.push(baseLbl); }
        supCounts[baseLbl] += 1;
      });
      var seenFlag = Object.create(null);
      info.flagLines.forEach(function (fl) {
        if (!fl || seenFlag[fl]) return;
        seenFlag[fl] = true;
        if (!flagCounts[fl]) { flagCounts[fl] = 0; flagOrder.push(fl); }
        flagCounts[fl] += 1;
      });
    });
    supOrder.sort(function (a, b) { return supCounts[b] - supCounts[a]; });
    if (supOrder.length) {
      lines.push('');
      lines.push('UDL supports noted: ' + supOrder.slice(0, 6).map(function (s) { return s + ' (' + count(supCounts[s], 'student') + ')'; }).join(', '));
    }
    flagOrder.sort(function (a, b) { return flagCounts[b] - flagCounts[a]; });
    if (flagOrder.length) {
      lines.push('');
      lines.push('Check notes / flags: ' + flagOrder.slice(0, 5).map(function (fl) { return fl + ' (' + count(flagCounts[fl], 'student') + ')'; }).join('; '));
    }

    lines.push('');
    lines.push('Code names only. Informal classroom progress data generated offline in this browser.');
    return lines.join('\n');
  }
  function formatTeamSummary() {
    if (!model || !Array.isArray(model.learners) || !model.learners.length) return '';
    if (activeFilterZeroMatch()) return '';
    var shown = filteredLearners();
    var learners = shown.length ? shown : model.learners;
    var isFiltered = shown.length > 0 && shown.length !== model.learners.length;
    var totalSessions = learners.reduce(function (acc, l) {
      return acc + (Number(l.count) || (Array.isArray(l.sessions) ? l.sessions.length : 0));
    }, 0);
    var lines = [];
    lines.push('Team summary \u2014 ' + count(learners.length, 'student') + ' (' + count(totalSessions, 'session') + ')' + (isFiltered ? ' [filtered view]' : ''));
    var span = isFiltered ? learnerDateSpan(learners) : ((model.firstDate || model.lastDate) ? dateRange(model.firstDate, model.lastDate) : '');
    if (span) lines.push('Dates: ' + span);
    if (state.sample) lines.push('Note: Sample results (example code names and scores).');

    var groupRevisit = Object.create(null);
    var groupRevisitOrder = [];
    var recordGroupRevisit = function (label, learnerKey) {
      var clean = String(label || '').trim();
      if (!clean) return;
      var itemKey = clean.toLowerCase();
      if (!groupRevisit[itemKey]) {
        groupRevisit[itemKey] = { text: clean, learners: Object.create(null), studentCount: 0, misses: 0 };
        groupRevisitOrder.push(itemKey);
      }
      groupRevisit[itemKey].misses += 1;
      if (!groupRevisit[itemKey].learners[learnerKey]) {
        groupRevisit[itemKey].learners[learnerKey] = true;
        groupRevisit[itemKey].studentCount += 1;
      }
    };

    lines.push('');
    lines.push('Students (code names only):');
    learners.forEach(function (l) {
      var sessList = Array.isArray(l.sessions) ? l.sessions : [];
      var sessCount = Number(l.count) || sessList.length;
      var parts = [count(sessCount, 'session')];

      var pracPcts = [];
      var checks = [];
      var revisitSeen = Object.create(null);
      var revisitItems = [];
      var pushRevisit = function (raw) {
        var text = String(raw || '').trim();
        if (!text) return;
        var k = text.toLowerCase();
        recordGroupRevisit(text, l.key || l.label);
        if (revisitSeen[k]) return;
        revisitSeen[k] = true;
        revisitItems.push(text);
      };

      sessList.forEach(function (s) {
        if (!s) return;
        if (s.mode === 'probe') {
          if (s.value !== null && s.value !== undefined) checks.push(s);
        } else if (s.summary && typeof s.summary.firstTryPct === 'number') {
          pracPcts.push(s.summary.firstTryPct);
        }
        (Array.isArray(s.items) ? s.items : []).forEach(function (it) {
          if (!it || it.practice || !it.attempted) return;
          if (!it.firstTry || !it.correct) {
            pushRevisit(it.word || it.target || '');
          }
        });
      });

      if (typeof reader.checkMissedItems === 'function') {
        reader.checkMissedItems(sessList, 5).forEach(function (row) {
          if (row && row.item) pushRevisit(row.item);
        });
      }
      if (typeof reader.wrongAnswers === 'function') {
        reader.wrongAnswers(sessList, 5).forEach(function (row) {
          if (row && row.word) pushRevisit(row.word);
        });
      }

      if (pracPcts.length === 1) {
        parts.push('Practice: ' + pracPcts[0] + '% first try');
      } else if (pracPcts.length > 1) {
        var firstP = pracPcts[0];
        var lastP = pracPcts[pracPcts.length - 1];
        var diffP = lastP - firstP;
        var deltaTxt = diffP > 0 ? ('+' + diffP + '%') : (diffP < 0 ? (diffP + '%') : 'steady');
        parts.push('Practice: ' + lastP + '% first try (from ' + firstP + '%, ' + deltaTxt + ')');
      }
      if (checks.length) {
        var latestChk = checks[checks.length - 1];
        var chkTitle = latestChk.measureName || latestChk.title || 'Check';
        parts.push(chkTitle + ': ' + probeScoreText(latestChk));
      }
      if (!pracPcts.length && !checks.length) {
        parts.push('Unscored practice');
      }
      if (revisitItems.length) {
        parts.push('Revisit: ' + revisitItems.slice(0, 5).join(', '));
      } else {
        parts.push('Revisit: none noted');
      }
      lines.push('- ' + l.label + ': ' + parts.join(' | '));
    });

    groupRevisitOrder.sort(function (a, b) {
      return (groupRevisit[b].studentCount - groupRevisit[a].studentCount) || (groupRevisit[b].misses - groupRevisit[a].misses);
    });
    if (groupRevisitOrder.length) {
      lines.push('');
      lines.push('Items to revisit: ' + groupRevisitOrder.slice(0, 8).map(function (k) {
        var row = groupRevisit[k];
        return row.text + ' (' + count(row.studentCount, 'student') + ')';
      }).join(', '));
    }

    lines.push('');
    lines.push('Code names only. Informal classroom progress summary made offline in this browser.');
    return lines.join('\n');
  }
  function syncClassCopyButtonLabel() {
    var btn = $('copy-class-summary');
    if (!btn || !model || !Array.isArray(model.learners)) return;
    var total = model.learners.length;
    var shownNow = filteredLearners();
    var hasFilter = !!(String(state.groupQuery || '').trim() || String(state.groupTier || '').trim());
    var isFilt = hasFilter && shownNow.length > 0 && shownNow.length < total;
    if (isFilt) {
      btn.textContent = 'Copy filtered summary (' + shownNow.length + ' of ' + total + ')';
      btn.setAttribute('aria-label', 'Copy progress summary for ' + shownNow.length + ' of ' + total + ' filtered students');
    } else {
      btn.textContent = 'Copy class summary';
      btn.removeAttribute('aria-label');
    }
  }
  function drawGroupCopyBar(mtssPayload) {
    var viewGroup = $('view-group');
    var middles = $('middles');
    if (!viewGroup || !middles) return;
    var bar = $('group-copy-bar');
    if (!model || !Array.isArray(model.learners) || !model.learners.length) {
      if (bar) bar.hidden = true;
      return;
    }
    if (!bar) {
      bar = el('div', 'group-copy-bar no-print');
      bar.id = 'group-copy-bar';
      var btn = button('btn btn-small', 'Copy class summary');
      btn.id = 'copy-class-summary';
      btn.setAttribute('data-copy-class-summary', '1');
      var teamBtn = button('btn btn-small', 'Copy team summary');
      teamBtn.id = 'copy-team-summary';
      teamBtn.setAttribute('data-results-copy-summary', 'true');
      var saidSpan = el('span', 'hint', '');
      saidSpan.id = 'copy-class-said';
      saidSpan.setAttribute('role', 'status');
      saidSpan.setAttribute('aria-live', 'polite');
      saidSpan.hidden = true;
      var box = el('div', 'copy-summary-wrap');
      box.id = 'copy-class-box';
      box.hidden = true;
      add(bar, btn, teamBtn, saidSpan, box);
      viewGroup.insertBefore(bar, middles);
      var copyGroupPayload = function (text, triggerBtn, opts) {
        if (!text) return;
        var manual = function () {
          box.textContent = '';
          var area = el('textarea', 'copy-summary-box');
          area.readOnly = true;
          area.rows = 8;
          area.setAttribute('aria-label', opts.ariaLabel);
          area.value = text;
          box.appendChild(area);
          box.hidden = false;
          saidSpan.textContent = 'This browser did not let the page copy. Select all of the text below and copy it.';
          saidSpan.hidden = false;
          area.focus();
          area.select();
          say(saidSpan.textContent);
        };
        var onCopied = function () {
          box.hidden = true;
          triggerBtn.textContent = 'Copied';
          window.setTimeout(opts.restoreLabel, 2000);
          saidSpan.textContent = opts.copiedMessage();
          saidSpan.hidden = false;
          say(saidSpan.textContent);
        };
        var execFallback = function () {
          var prevFocus = doc && doc.activeElement;
          var ta = null;
          var ok = false;
          try {
            if (doc && doc.body && typeof doc.execCommand === 'function') {
              ta = doc.createElement('textarea');
              ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
              doc.body.appendChild(ta); ta.focus(); ta.select();
              ok = doc.execCommand('copy');
            }
          } catch (_) {
          } finally {
            if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
            try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
          }
          if (ok) { onCopied(); return; }
          manual();
        };
        try {
          if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            window.navigator.clipboard.writeText(text).then(onCopied, execFallback);
          } else {
            execFallback();
          }
        } catch (_) { execFallback(); }
      };
      btn.addEventListener('click', function () {
        var text = formatClassSummary(bar._latestMtss || buildMtssPayload());
        copyGroupPayload(text, btn, {
          ariaLabel: 'Class progress summary text',
          restoreLabel: syncClassCopyButtonLabel,
          copiedMessage: function () {
            var shownNow = filteredLearners();
            var isFiltCopy = !!(shownNow.length > 0 && shownNow.length < model.learners.length && (String(state.groupQuery || '').trim() || String(state.groupTier || '').trim()));
            return isFiltCopy
              ? ('Copied summary for ' + shownNow.length + ' of ' + model.learners.length + ' filtered students.')
              : ('Copied class summary for ' + count(model.learners.length, 'student') + '.');
          }
        });
      });
      teamBtn.addEventListener('click', function () {
        var text = formatTeamSummary();
        if (!text) {
          saidSpan.textContent = 'No matching students to copy.';
          saidSpan.hidden = false;
          say(saidSpan.textContent);
          return;
        }
        copyGroupPayload(text, teamBtn, {
          ariaLabel: 'Team summary text',
          restoreLabel: function () { if ($('copy-team-summary')) $('copy-team-summary').textContent = 'Copy team summary'; },
          copiedMessage: function () {
            var shownNow = filteredLearners();
            var isFiltCopy = !!(shownNow.length > 0 && shownNow.length < model.learners.length && (String(state.groupQuery || '').trim() || String(state.groupTier || '').trim()));
            return isFiltCopy
              ? ('Copied team summary for ' + shownNow.length + ' of ' + model.learners.length + ' filtered students.')
              : ('Copied team summary for ' + count(model.learners.length, 'student') + '.');
          }
        });
      });
    }
    bar._latestMtss = mtssPayload || null;
    bar.hidden = false;
    syncClassCopyButtonLabel();
    if ($('copy-team-summary')) $('copy-team-summary').textContent = 'Copy team summary';
    if ($('copy-class-said')) { $('copy-class-said').textContent = ''; $('copy-class-said').hidden = true; }
    if ($('copy-class-box')) { $('copy-class-box').hidden = true; }
  }
  function syncTriageTab(tabId, focusTab) {
    var nextTab = /^(heatmap|reteach|exports)$/.test(tabId) ? tabId : 'heatmap';
    state.triageView = nextTab;
    var rootRes = $('state-results');
    if (rootRes) rootRes.setAttribute('data-triage-view', nextTab);
    var bar = $('results-triage-tabs');
    if (bar) {
      var btns = Array.prototype.slice.call(bar.querySelectorAll('[data-triage-tab]'));
      btns.forEach(function (b) {
        var isOn = b.getAttribute('data-triage-tab') === nextTab;
        b.setAttribute('aria-selected', String(isOn));
        b.tabIndex = isOn ? 0 : -1;
        if (isOn && focusTab && typeof b.focus === 'function') b.focus();
      });
    }
    if (nextTab === 'reteach') {
      syncGroupTab('all');
      var analysisFold = $('group-table') && $('group-table').querySelector('details[data-quiz-item-analysis="1"]');
      if (analysisFold) analysisFold.open = true;
    } else if (nextTab === 'heatmap') {
      if (state.groupTab !== 'overview' && state.groupTab !== 'all') syncGroupTab('overview');
    }
  }
  function wireTriageTabs() {
    var bar = $('results-triage-tabs');
    if (!bar || bar.getAttribute('data-wired')) return;
    bar.setAttribute('data-wired', '1');
    var btns = Array.prototype.slice.call(bar.querySelectorAll('[data-triage-tab]'));
    btns.forEach(function (b) {
      var id = b.getAttribute('data-triage-tab');
      if (id) b.setAttribute('data-cvd-cue', 'triage-' + id);
      b.addEventListener('click', function () {
        syncTriageTab(id, false);
        say('Switched results view to ' + b.textContent + '.');
      });
    });
    bar.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight' && ev.key !== 'Home' && ev.key !== 'End') return;
      var idx = btns.indexOf(doc.activeElement);
      if (idx < 0 && ev.target) idx = btns.indexOf(ev.target);
      if (idx < 0) return;
      ev.preventDefault();
      var ni = ev.key === 'Home' ? 0
        : (ev.key === 'End' ? btns.length - 1
          : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length);
      var targetBtn = btns[ni];
      syncTriageTab(targetBtn.getAttribute('data-triage-tab'), true);
      say('Switched results view to ' + targetBtn.textContent + '.');
    });
    syncTriageTab(state.triageView || 'heatmap', false);
  }
  function syncGroupTab(tabId) {
    var nextTab = /^(overview|skills|supports|all)$/.test(tabId) ? tabId : 'overview';
    state.groupTab = nextTab;
    var viewGroup = $('view-group');
    if (viewGroup) viewGroup.setAttribute('data-group-tab', nextTab);
    var groupTabBar = $('group-tabs');
    if (groupTabBar) {
      var tabBtns = Array.prototype.slice.call(groupTabBar.querySelectorAll('[data-group-tab-btn]'));
      tabBtns.forEach(function (b) {
        var isOn = b.getAttribute('data-group-tab-btn') === nextTab;
        b.setAttribute('aria-selected', String(isOn));
        b.tabIndex = isOn ? 0 : -1;
      });
    }
  }
  function drawGroup() {
    var viewGroup = $('view-group');
    var groupTable = $('group-table');
    var oldDup = $('code-name-dup-note');
    if (oldDup) oldDup.remove();
    var codeDups = duplicateCodeNames();
    if (codeDups.length && viewGroup && groupTable) {
      var names = codeDups.map(function (d) { return d.name + ' (' + showDate(d.date) + ')'; }).join(', ');
      var dupNote = el('p', 'note', 'Same code name in two files on the same day: ' + names + '. Two students may have picked the same code name.');
      dupNote.id = 'code-name-dup-note';
      viewGroup.insertBefore(dupNote, groupTable);
    }
    var mtssPayload = buildMtssPayload();
    syncTierIndex(mtssPayload);
    if (state.groupTier && !model.learners.some(function (l) { return lastTierByKey[l.key] === state.groupTier; })) {
      state.groupTier = '';
    }
    var existing = $('group-filter');
    var compactFilter = $('results-learner-filter-bar');
    if (model.learners.length < 4) {
      state.groupQuery = '';
      if (existing) { existing.remove(); existing = null; }
      if (compactFilter) { compactFilter.remove(); compactFilter = null; }
    } else if (model.learners.length < 8) {
      if (existing) { existing.remove(); existing = null; }
    } else {
      if (compactFilter) { compactFilter.remove(); compactFilter = null; }
    }
    drawMiddles();
    drawGroupCopyBar(mtssPayload);
    var applyGroupFilterQuery = function (nextVal, clearBtn) {
      state.groupQuery = nextVal;
      if (clearBtn) clearBtn.hidden = !String(nextVal || '').trim();
      drawMiddles();
      drawGroupPathwayCheckins();
      drawGroupTypingSummary();
    drawGroupStemSummary();
      drawGroupSecondaryBanner();
      drawGroupTierBar();
      drawGroupTables();
      drawGroupHeatmap();
      drawGroupReadingActionPlan();
      drawGroupMissed();
      drawGroupLiteracyWaves();
      drawGroupAdaptiveSkillGroups();
      drawGroupStoryTrailReports();
      drawGroupHelpNeeded();
      drawGroupUdlSummary();
      drawGroupMtssHuddle();
      drawGroupFollowup();
      syncClassCopyButtonLabel();
      if ($('copy-class-said')) { $('copy-class-said').textContent = ''; $('copy-class-said').hidden = true; }
      if ($('copy-class-box')) { $('copy-class-box').hidden = true; }
      setPrintHead();
      syncLearnerControls();
    };
    if (model.learners.length >= 4 && model.learners.length < 8) {
      if (!compactFilter && viewGroup && groupTable) {
        var cBar = el('div', 'group-filter no-print');
        cBar.id = 'results-learner-filter-bar';
        var cLab = el('label', '', 'Filter code name');
        cLab.htmlFor = 'results-learner-filter';
        var cInput = el('input');
        cInput.id = 'results-learner-filter';
        cInput.type = 'search';
        cInput.setAttribute('data-results-learner-filter', 'true');
        cInput.setAttribute('autocomplete', 'off');
        cInput.setAttribute('aria-keyshortcuts', '/');
        cInput.placeholder = 'Filter by code name';
        cInput.value = state.groupQuery || '';
        var cClearBtn = button('btn btn-text btn-small', 'Clear');
        cClearBtn.id = 'results-learner-filter-clear';
        cClearBtn.setAttribute('aria-label', 'Clear code name filter');
        cClearBtn.hidden = !String(state.groupQuery || '').trim();
        cInput.addEventListener('input', function () {
          applyGroupFilterQuery(cInput.value, cClearBtn);
        });
        cInput.addEventListener('keydown', function (ev) {
          if (ev && !ev.isComposing && ev.keyCode !== 229 && ev.key === 'Escape' && cInput.value) {
            ev.preventDefault();
            cInput.value = '';
            applyGroupFilterQuery('', cClearBtn);
            say('Cleared student filter.');
          }
        });
        cClearBtn.addEventListener('click', function () {
          cInput.value = '';
          applyGroupFilterQuery('', cClearBtn);
          say('Cleared student filter.');
          try { cInput.focus(); } catch (_) {}
        });
        var cCountSpan = el('span', 'group-filter-count', '');
        cCountSpan.id = 'group-filter-count';
        cCountSpan.setAttribute('role', 'status');
        cCountSpan.setAttribute('aria-live', 'polite');
        add(cBar, cLab, cInput, cClearBtn, cCountSpan);
        viewGroup.insertBefore(cBar, groupTable);
      } else if (compactFilter && $('results-learner-filter')) {
        $('results-learner-filter').value = state.groupQuery || '';
        if ($('results-learner-filter-clear')) $('results-learner-filter-clear').hidden = !String(state.groupQuery || '').trim();
      }
    }
    if (model.learners.length >= 8) {
      if (!existing && viewGroup && groupTable) {
        var bar = el('div', 'group-filter no-print');
        bar.id = 'group-filter';
        var lab = el('label', '', 'Find a student');
        lab.htmlFor = 'group-search';
        var input = el('input');
        input.id = 'group-search';
        input.type = 'search';
        input.setAttribute('data-results-learner-filter', 'true');
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('aria-keyshortcuts', '/');
        input.placeholder = 'Code name or activity (press /)';
        input.value = state.groupQuery || '';
        var clearSearchBtn = button('btn btn-text btn-small', 'Clear');
        clearSearchBtn.id = 'group-search-clear';
        clearSearchBtn.setAttribute('data-group-search-clear', '1');
        clearSearchBtn.setAttribute('aria-label', 'Clear student search');
        clearSearchBtn.hidden = !String(state.groupQuery || '').trim();
        var applyGroupSearch = function (nextVal) {
          applyGroupFilterQuery(nextVal, clearSearchBtn);
        };
        input.addEventListener('input', function () {
          applyGroupSearch(input.value);
        });
        input.addEventListener('keydown', function (ev) {
          if (ev && !ev.isComposing && ev.keyCode !== 229 && ev.key === 'Escape' && input.value) {
            ev.preventDefault();
            input.value = '';
            applyGroupSearch('');
            say('Cleared student search.');
          }
        });
        clearSearchBtn.addEventListener('click', function () {
          input.value = '';
          applyGroupSearch('');
          say('Cleared student search.');
          try { input.focus(); } catch (_) {}
        });
        var countSpan = el('span', 'group-filter-count inline-action-status', '');
        countSpan.id = 'group-filter-count';
        countSpan.setAttribute('role', 'status');
        countSpan.setAttribute('aria-live', 'polite');
        countSpan.setAttribute('data-inline-status-for', 'group-search');
        add(bar, lab, input, clearSearchBtn, countSpan);
        viewGroup.insertBefore(bar, groupTable);
      } else if (existing && $('group-search')) {
        $('group-search').value = state.groupQuery || '';
        if ($('group-search-clear')) $('group-search-clear').hidden = !String(state.groupQuery || '').trim();
      }
    }
    var groupTabBar = $('group-tabs');
    if (groupTabBar && !groupTabBar.getAttribute('data-wired')) {
      groupTabBar.setAttribute('data-wired', '1');
      var tabBtns = Array.prototype.slice.call(groupTabBar.querySelectorAll('[data-group-tab-btn]'));
      tabBtns.forEach(function (b) {
        var gid = b.getAttribute('data-group-tab-btn');
        if (gid) b.setAttribute('data-cvd-cue', 'group-' + gid);
        b.addEventListener('click', function () {
          syncGroupTab(gid);
          say('Showing group section: ' + b.textContent + '.');
        });
      });
      groupTabBar.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight' && ev.key !== 'Home' && ev.key !== 'End') return;
        var idx = tabBtns.indexOf(doc.activeElement);
        if (idx < 0 && ev.target) idx = tabBtns.indexOf(ev.target);
        if (idx < 0) return;
        ev.preventDefault();
        var ni = ev.key === 'Home' ? 0
          : (ev.key === 'End' ? tabBtns.length - 1
            : (idx + (ev.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length);
        syncGroupTab(tabBtns[ni].getAttribute('data-group-tab-btn'));
        tabBtns[ni].focus();
        say('Showing group section: ' + tabBtns[ni].textContent + '.');
      });
    }
    syncGroupTab(state.groupTab || 'overview');
    drawGroupPathwayCheckins();
    drawGroupTypingSummary();
    drawGroupStemSummary();
    drawGroupSecondaryBanner();
    drawGroupTierBar();
    drawGroupTables();
    drawGroupHeatmap();
    drawGroupReadingActionPlan();
    drawGroupMissed();
    drawGroupLiteracyWaves();
    drawGroupAdaptiveSkillGroups();
    drawGroupStoryTrailReports();
    drawGroupHelpNeeded();
    drawGroupUdlSummary();
    drawGroupMtssHuddle(mtssPayload);
    drawGroupFollowup();
    setPrintHead();
    syncLearnerControls();
  }

  var WAVE_SOR_ACTS = { heart_words: 'Heart Words', word_chain: 'Word Chaining', sound_box_dictation: 'Sound-Box Dictation', contrast_warmup: 'Sound Contrast Warm-Up', decodable_transfer: 'Connected Decodable Text' };
  var WAVE_DEEP_VOCAB_ACTS = { vocab_example_sort: 'Example or Not?', vocab_context_clue: 'Context-Clue Detective', vocab_word_parts: 'Word Parts & Meaning', vocab_own_it: 'Own It Writing', cognate_match: 'Bilingual Cognate Detective' };
  var WAVE_WRITING_ACTS = { tiered_writing: 'Structured Writing', pathway_cer_write: 'PowerUp CER Quick Write', vocab_own_it: 'Vocabulary Own It', comp_reflect: 'Comprehension Synthesis', choice_board: 'UDL Choice Board' };

  function summarizeLiteracyWaves(learnersList) {
    var sor = { items: 0, correct: 0, firstTry: 0, missedWords: [], activities: Object.create(null), learners: [] };
    var deepVocab = { items: 0, correct: 0, firstTry: 0, missedWords: [], activities: Object.create(null), learners: [] };
    var drafts = [];
    var seenSorW = Object.create(null), seenVocW = Object.create(null);
    var seenSorL = Object.create(null), seenVocL = Object.create(null);
    var seenDraft = Object.create(null);
    (Array.isArray(learnersList) ? learnersList : []).forEach(function (lrn) {
      if (!lrn || !Array.isArray(lrn.sessions)) return;
      var lName = String(lrn.label || 'Student').trim();
      lrn.sessions.forEach(function (s) {
        if (!s || !Array.isArray(s.items)) return;
        s.items.forEach(function (it) {
          if (!it || typeof it !== 'object') return;
          var act = String(it.activity || '').toLowerCase();
          if (Object.prototype.hasOwnProperty.call(WAVE_SOR_ACTS, act) && !it.practice && it.attempted !== false) {
            sor.items += 1;
            if (it.correct) sor.correct += 1;
            if (it.firstTry) sor.firstTry += 1;
            sor.activities[WAVE_SOR_ACTS[act]] = (sor.activities[WAVE_SOR_ACTS[act]] || 0) + 1;
            if (lName && !seenSorL[lName]) { seenSorL[lName] = true; sor.learners.push(lName); }
            if (!it.correct || !it.firstTry) {
              var sw = String(it.word || it.target || '').trim();
              var swk = sw.toLowerCase();
              if (sw && !seenSorW[swk] && sor.missedWords.length < 12) { seenSorW[swk] = true; sor.missedWords.push(sw); }
            }
          }
          if (Object.prototype.hasOwnProperty.call(WAVE_DEEP_VOCAB_ACTS, act) && !it.practice && it.attempted !== false) {
            deepVocab.items += 1;
            if (it.correct) deepVocab.correct += 1;
            if (it.firstTry) deepVocab.firstTry += 1;
            deepVocab.activities[WAVE_DEEP_VOCAB_ACTS[act]] = (deepVocab.activities[WAVE_DEEP_VOCAB_ACTS[act]] || 0) + 1;
            if (lName && !seenVocL[lName]) { seenVocL[lName] = true; deepVocab.learners.push(lName); }
            if (!it.correct || !it.firstTry) {
              var vw = String(it.word || it.target || '').trim();
              var vwk = vw.toLowerCase();
              if (vw && !seenVocW[vwk] && deepVocab.missedWords.length < 12) { seenVocW[vwk] = true; deepVocab.missedWords.push(vw); }
            }
          }
          if (Object.prototype.hasOwnProperty.call(WAVE_WRITING_ACTS, act)) {
            var resps = Array.isArray(it.responses) ? it.responses : (Array.isArray(it.answers) ? it.answers : []);
            var rawDraft = String((resps.length ? resps[resps.length - 1] : '') || it.response || it.answer || '').trim();
            if (rawDraft && !/^(?:recorded|traced|read|skipped|played|done)$/i.test(rawDraft)) {
              var dKey = [lName, act, s.date || '', rawDraft.slice(0, 60)].join('|');
              if (!seenDraft[dKey] && drafts.length < 24) {
                seenDraft[dKey] = true;
                drafts.push({
                  learner: lName,
                  activity: act,
                  activityLabel: WAVE_WRITING_ACTS[act],
                  title: String(s.title || WAVE_WRITING_ACTS[act]).trim(),
                  date: String(s.date || '').trim(),
                  prompt: String(it.word || '').trim(),
                  text: rawDraft,
                });
              }
            }
          }
        });
      });
    });
    sor.firstTryPct = sor.items ? Math.round((sor.firstTry / sor.items) * 100) : null;
    sor.accuracyPct = sor.items ? Math.round((sor.correct / sor.items) * 100) : null;
    deepVocab.firstTryPct = deepVocab.items ? Math.round((deepVocab.firstTry / deepVocab.items) * 100) : null;
    deepVocab.accuracyPct = deepVocab.items ? Math.round((deepVocab.correct / deepVocab.items) * 100) : null;
    return { sor: sor, deepVocab: deepVocab, drafts: drafts };
  }

  function renderLiteracyWavesCard(learnersList, scope) {
    var data = summarizeLiteracyWaves(learnersList);
    if (!data.sor.items && !data.deepVocab.items && !data.drafts.length) return null;
    var sec = el('section', 'dynamic-summary-card');
    sec.setAttribute('data-literacy-waves-card', scope || 'group');
    add(sec, el('h4', 'learner-sub dynamic-summary-title', scope === 'learner' ? 'Literacy Practice, Vocabulary & Writing Samples' : 'Group Phonics SoR, Deep Vocabulary & Writing Drafts'));
    if (data.sor.items > 0) {
      var sorActs = Object.keys(data.sor.activities).join(', ');
      var sorLine = 'Science-of-Reading Phonics (' + sorActs + '): ' + data.sor.firstTryPct + '% first-try (' + data.sor.firstTry + '/' + data.sor.items + ' items)';
      if (data.sor.missedWords.length) sorLine += ' · Needs review: ' + data.sor.missedWords.slice(0, 8).join(', ');
      var sorP = el('p', 'dynamic-line', sorLine + '.');
      sorP.setAttribute('data-waves-sor-summary', '1');
      add(sec, sorP);
    }
    if (data.deepVocab.items > 0) {
      var vocActs = Object.keys(data.deepVocab.activities).join(', ');
      var vocLine = 'Deep Vocabulary & Cognates (' + vocActs + '): ' + data.deepVocab.firstTryPct + '% first-try (' + data.deepVocab.firstTry + '/' + data.deepVocab.items + ' items)';
      if (data.deepVocab.missedWords.length) vocLine += ' · Needs review: ' + data.deepVocab.missedWords.slice(0, 8).join(', ');
      var vocP = el('p', 'dynamic-line', vocLine + '.');
      vocP.setAttribute('data-waves-vocab-summary', '1');
      add(sec, vocP);
    }
    if (data.drafts.length > 0) {
      var dWrap = el('div', 'dynamic-transfer-box');
      dWrap.setAttribute('data-waves-writing-drafts', '1');
      add(dWrap, el('h5', 'dynamic-sub', 'Student Writing & Vocabulary Drafts (' + data.drafts.length + ')'));
      var ul = el('ul', 'dynamic-transfer-list');
      data.drafts.slice(0, 12).forEach(function (d) {
        var li = el('li', 'dynamic-transfer-row');
        var head = el('p', 'dynamic-transfer-main');
        var metaBits = [];
        if (scope !== 'learner' && d.learner) metaBits.push(d.learner);
        metaBits.push(d.activityLabel);
        if (d.title && d.title !== d.activityLabel) metaBits.push(d.title);
        if (d.date) metaBits.push(showDate(d.date));
        add(head, el('strong', '', metaBits.join(' · ')));
        add(li, head);
        add(li, el('p', 'dynamic-transfer-line', d.text));
        add(ul, li);
      });
      add(dWrap, ul);
      add(sec, dWrap);
    }
    return sec;
  }

  function drawGroupLiteracyWaves() {
    var viewGroup = $('view-group');
    var groupMissed = $('group-missed') || $('group-table');
    if (!viewGroup || !groupMissed) return;
    var host = $('group-literacy-waves');
    if (!host) {
      host = el('div', 'group-literacy-waves');
      host.id = 'group-literacy-waves';
      if (groupMissed.parentNode === viewGroup) viewGroup.insertBefore(host, groupMissed.nextSibling);
      else viewGroup.appendChild(host);
    }
    host.textContent = '';
    if (!model || !Array.isArray(model.learners) || !model.learners.length) {
      host.hidden = true;
      return;
    }
    var shown = filteredLearners();
    var activeLearners = shown.length ? shown : model.learners;
    var card = renderLiteracyWavesCard(activeLearners, 'group');
    if (!card) {
      host.hidden = true;
      return;
    }
    host.hidden = false;
    host.appendChild(card);
  }

  // ---------------------------------------------------------------------------
  // One learner: results over time
  // ---------------------------------------------------------------------------
  function niceTop(most) {
    // Whole-number steps (1, 2, 5, 10, 20 ...), about four of them, with room above the highest value.
    var raw = Math.max(1, most) / 4;
    var power = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var step = [1, 2, 5, 10].map(function (m) { return Math.max(1, m * power); }).filter(function (s) { return s >= raw; })[0];
    var top = step * Math.ceil(Math.max(1, most) / step);
    return { step: step, top: most > top * 0.92 ? top + step : top };
  }
  // A small line chart, built with DOM calls. The same numbers are in the table beside or under it.
  // It is drawn at the width of the box it sits in, so its text is the size it says it is.
  // 2026-11-17: extra = { aim, paper }. aim (aimOf): a line from the first score to the goal on the goal date. paper: the paper
  // scores of this check, drawn as squares labeled "paper" and never joined to the line of screen scores.
  function drawChart(series, goal, width, extra) {
    extra = extra || {};
    var points = series.points.filter(function (p) { return p.value !== null && p.date; });
    var paper = (extra.paper || []).filter(function (p) { return p.value !== null && p.date; });
    var aim = extra.aim && !extra.aim.bad ? extra.aim : null;
    var dated = Object.create(null), dates = 0;
    points.concat(paper).forEach(function (p) { if (!dated[p.date]) { dated[p.date] = true; dates++; } });
    if (dates < 2) return null;
    var W = Math.max(280, Math.min(720, Math.round(width) || 680)), H = W < 420 ? 220 : 250;
    var left = 46, right = 34, top = 26, bottom = 46, inset = 16;
    var days = points.map(function (p) { return dayNumber(p.date); });
    var paperDays = paper.map(function (p) { return dayNumber(p.date); });
    var allDays = days.concat(paperDays, aim ? [dayNumber(aim.date)] : []);
    var d0 = Math.min.apply(null, allDays), d1 = Math.max.apply(null, allDays);
    if (!(d1 > d0)) return null;
    var most = Math.max.apply(null, points.concat(paper).map(function (p) { return p.value; }).concat(goal === null ? [] : [goal]));
    var scale = series.percent ? { step: 25, top: 100 } : niceTop(most);
    var x = function (day) { return Math.round((left + inset + (W - left - right - inset * 2) * (day - d0) / (d1 - d0)) * 10) / 10; };
    var y = function (value) { return Math.round((top + (H - top - bottom) * (1 - value / scale.top)) * 10) / 10; };
    var id = 'chart-' + (++chartCount);
    var unit = series.percent ? '%' : '';
    var firstPoint = points[0], lastPoint = points[points.length - 1];
    var chart = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-labelledby': id + '-title ' + id + '-desc', focusable: 'false', 'class': 'chart-svg' });
    var title = svg('title', { id: id + '-title' }, series.name + ': ' + (series.unitName || 'scores') + ' over time');
    var said = (points.length ? count(points.length, 'result') + ' from ' + dateRange(firstPoint.date, lastPoint.date) + '. First ' + firstPoint.value + unit + ', latest ' + lastPoint.value + unit + '.' : '')
      + (paper.length ? (points.length ? ' ' : '') + count(paper.length, 'paper score') + ', drawn as squares: ' + paper.map(function (p) { return p.value + unit + ' on ' + showDate(p.date); }).join(', ') + '.' : '')
      + (goal === null ? '' : ' ' + GOAL_NOTE + ': ' + goal + unit + '.')
      + (aim ? ' Aim line from ' + aim.from.value + unit + ' on ' + showDate(aim.from.date) + ' to ' + aim.goal + unit + ' on ' + showDate(aim.date) + '.' : '')
      + ' The same numbers are in the table below.';
    var desc = svg('desc', { id: id + '-desc' }, said.replace(/^ /, ''));
    add(chart, title, desc);
    for (var level = 0; level <= scale.top + 0.0001; level += scale.step) {
      add(chart, svg('line', { x1: left, x2: W - right, y1: y(level), y2: y(level), 'class': level === 0 ? 'chart-axis' : 'chart-grid' }),
        svg('text', { x: left - 6, y: y(level) + 4, 'text-anchor': 'end', 'class': 'chart-scale' }, level + unit));
    }
    // The dates under the chart: of the results, the paper scores and the goal date, in order.
    var labelDates = Object.keys(dated).concat(aim && !dated[aim.date] ? [aim.date] : []).sort();
    var lastLabel = -100;
    labelDates.forEach(function (date) {
      var day = dayNumber(date), px = x(day), end = x(d1);
      if (day !== d1 && (px - lastLabel < 58 || end - px < 58)) return;
      lastLabel = px;
      add(chart, svg('line', { x1: px, x2: px, y1: H - bottom, y2: H - bottom + 5, 'class': 'chart-axis' }),
        svg('text', { x: px, y: H - bottom + 19, 'text-anchor': 'middle', 'class': 'chart-scale' }, showDate(date, true)));
    });
    var y0 = labelDates[0].slice(0, 4), y1 = labelDates[labelDates.length - 1].slice(0, 4);
    add(chart, svg('text', { x: left, y: H - 6, 'text-anchor': 'start', 'class': 'chart-scale' }, y0 === y1 ? y0 : y0 + ' to ' + y1));
    if (goal !== null) {
      add(chart, svg('line', { x1: left, x2: W - right, y1: y(goal), y2: y(goal), 'class': 'chart-goal', 'stroke-dasharray': '7 5' }),
        svg('text', { x: (left + W - right) / 2, y: y(goal) - 6, 'text-anchor': 'middle', 'class': 'chart-goal-label' }, 'Goal ' + goal + unit));
    }
    if (aim) {
      add(chart, svg('line', { x1: x(dayNumber(aim.from.date)), y1: y(aim.from.value), x2: x(dayNumber(aim.date)), y2: y(aim.goal), 'class': 'chart-aim' }),
        svg('circle', { cx: x(dayNumber(aim.date)), cy: y(aim.goal), r: 5, 'class': 'chart-aim-end', fill: 'none', 'data-date': aim.date, 'data-value': aim.goal }));
    }
    if (points.length) add(chart, svg('polyline', { points: points.map(function (p, i) { return x(days[i]) + ',' + y(p.value); }).join(' '), 'class': 'chart-line', fill: 'none' }));
    var values = points.map(function (p) { return p.value; });
    var low = values.indexOf(Math.min.apply(null, values)), high = values.indexOf(Math.max.apply(null, values));
    var ring = false;
    points.forEach(function (p, i) {
      var px = x(days[i]), py = y(p.value);
      if (hasLoudNote(p.flags)) { ring = true; add(chart, svg('circle', { cx: px, cy: py, r: 9, 'class': 'chart-ring', fill: 'none' })); }
      add(chart, svg('circle', { cx: px, cy: py, r: 4.5, 'class': 'chart-point', 'data-date': p.date, 'data-value': p.value }));
      if (points.length <= 12 || i === 0 || i === points.length - 1 || i === low || i === high) {
        add(chart, svg('text', { x: px, y: py < top + 16 ? py + 20 : py - 11, 'text-anchor': 'middle', 'class': 'chart-value' }, p.value + unit));
      }
    });
    // A paper score: a square, its value above it and the word "paper" under it.
    paper.forEach(function (p, i) {
      var px = x(paperDays[i]), py = y(p.value);
      add(chart, svg('rect', { x: px - 5, y: py - 5, width: 10, height: 10, 'class': 'chart-paper', 'data-date': p.date, 'data-value': p.value }),
        svg('text', { x: px, y: py < top + 16 ? py + 20 : py - 11, 'text-anchor': 'middle', 'class': 'chart-value' }, p.value + unit),
        svg('text', { x: px, y: py + 19 > H - bottom ? py - 24 : py + 19, 'text-anchor': 'middle', 'class': 'chart-paper-label' }, 'paper'));
    });
    var figure = el('figure', 'chart');
    return add(figure, chart, el('figcaption', 'chart-key', (points.length ? 'Each dot is one result.' : '') + (ring ? ' A ring around a dot means that result has a note in the table.' : '')
      + (paper.length ? (points.length ? ' ' : '') + 'Each square labeled "paper" is a paper score. Paper scores are not joined to the line.' : '')
      + (goal === null ? '' : ' Dashed line: ' + GOAL_NOTE.charAt(0).toLowerCase() + GOAL_NOTE.slice(1) + '.')
      + (aim ? ' Thin line: the aim line, from the first score to the goal on the goal date.' : '')));
  }
  function plainTable(caption, heads, rows, size) {
    // 2026-11-13: on a phone, "Every result" and a measure's table read as one card per row (packets-results.css,
    // .data-cards): each cell carries its column's name. The roles keep it a table for a screen reader when the
    // stylesheet changes how its rows are laid out.
    var cards = size === 'wide' || size === 'measure';
    var table = el('table', 'data data-small' + (size === 'wide' ? ' data-wide' : size === 'measure' ? ' data-measure' : '') + (cards ? ' data-cards' : ''));
    var role = function (node, name) { if (cards) node.setAttribute('role', name); return node; };
    role(table, 'table');
    add(table, el('caption', 'sr-only', caption));
    var headRow = role(el('tr'), 'row');
    var headClasses = heads.map(function (h) { return h && typeof h === 'object' ? String(h.className || '') : ''; });
    var headTexts = heads.map(function (h) { return h && typeof h === 'object' ? String(h.text || '') : String(h); });
    headTexts.forEach(function (text, i) { var th = role(el('th', headClasses[i], text), 'columnheader'); th.scope = 'col'; headRow.appendChild(th); });
    var body = role(el('tbody'), 'rowgroup');
    rows.forEach(function (cells) {
      var row = role(el('tr'), 'row');
      // A cell is text, or a list: its first line, then smaller lines under it.
      cells.forEach(function (text, i) {
        var lines = Array.isArray(text) ? text : [text];
        var firstNode = lines[0] && lines[0].nodeType ? lines[0] : null;
        var cell = role(el(i ? 'td' : 'th', headClasses[i], firstNode ? '' : lines[0]), i ? 'cell' : 'rowheader');
        if (firstNode) cell.appendChild(firstNode);
        // A line can also be a node built here (2026-11-17: the names under a count, in a fold).
        lines.slice(1).forEach(function (line) { add(cell, line && line.nodeType ? line : el('span', 'cell-sub', line)); });
        if (!i) cell.scope = 'row';
        else if (cards) cell.setAttribute('data-label', headTexts[i]);
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
    var scroll = scrollBox(size === 'narrow' ? 'table-narrow' : '');
    scroll.setAttribute('aria-label', caption);
    return add(scroll, add(table, add(role(el('thead'), 'rowgroup'), headRow), body));
  }
  // ---------------------------------------------------------------------------
  // 2026-11-17: progress over time. A goal date gives an aim line; from 6 scores, growth per week; paper scores apart.
  // ---------------------------------------------------------------------------
  var MIN_GROWTH = 6;
  // A number with its sign, to one decimal place: "+1.2", "-0.5", "0".
  function signed(n) { var r = Math.round(n * 10) / 10; if (r === 0) return '0'; return (r > 0 ? '+' : '') + r; }
  // A score in its unit: "80%", "24 digits correct per minute", or the number alone when the unit is not known (a paper-only check).
  function amountText(value, series) {
    if (series.percent) return value + '%';
    return series.unitName ? value + ' ' + unitFor(value, series.unitName) : String(value);
  }
  // Growth per week in the score's own unit: "+1.2 digits correct per minute", "+3.1 percentage points".
  function perWeekText(slope, series) {
    var r = Math.round(slope * 10) / 10;
    if (series.percent) return signed(slope) + ' percentage ' + (Math.abs(r) === 1 ? 'point' : 'points');
    return signed(slope) + (series.unitName ? ' ' + unitFor(Math.abs(r), series.unitName) : '');
  }
  // The scores a line can be worked out from: each with a value and a date, in date order.
  function scoresOf(points) {
    return points.filter(function (p) { return p.value !== null && p.value !== undefined && p.date; })
      .slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  // Growth per week: the slope of the least-squares line through the scores, with time in weeks. Only from 6 scores on,
  // and only when they are on more than one date.
  function growthPerWeek(points) {
    var list = scoresOf(points);
    if (list.length < MIN_GROWTH) return { n: list.length, slope: null };
    var xs = list.map(function (p) { return dayNumber(p.date) / 7; }), ys = list.map(function (p) { return p.value; });
    var n = list.length, mx = 0, my = 0, sxx = 0, sxy = 0, i;
    for (i = 0; i < n; i++) { mx += xs[i] / n; my += ys[i] / n; }
    for (i = 0; i < n; i++) { sxx += (xs[i] - mx) * (xs[i] - mx); sxy += (xs[i] - mx) * (ys[i] - my); }
    return { n: n, slope: sxx > 0 ? sxy / sxx : null };
  }
  // The aim line: from the first score to the goal on the goal date. bad: 'no_start' (no score yet) or 'before' (the date is not after it).
  function aimOf(points, goal, goalDate) {
    if (goal === null || !goalDate) return null;
    var first = scoresOf(points)[0];
    if (!first) return { bad: 'no_start' };
    var weeks = (dayNumber(goalDate) - dayNumber(first.date)) / 7;
    if (!(weeks > 0)) return { bad: 'before', from: first };
    return { from: first, date: goalDate, goal: goal, perWeek: (goal - first.value) / weeks };
  }
  function aimText(aim, series) {
    if (!aim) return '';
    if (aim.bad === 'no_start') return 'There is no score yet to start an aim line from.';
    if (aim.bad === 'before') return 'The goal date is not after the first score (' + showDate(aim.from.date) + '), so no aim line is drawn.';
    return 'Aim line: from ' + amountText(aim.from.value, series) + ' on ' + showDate(aim.from.date) + ' (the first score) to the goal of ' + amountText(aim.goal, series) + ' on '
      + showDate(aim.date) + '. To get there: ' + perWeekText(aim.perWeek, series) + ' a week.';
  }
  // ---------------------------------------------------------------------------
  // RTI Aimline Decision Rules (ported from student_analytics_module.js calculateAimline)
  // Decision aid, not a determination: each rule declares a minimum score count and
  // returns 'insufficient' below it so short series are never over-interpreted.
  // ---------------------------------------------------------------------------
  var RTI_ALERT_LABELS = {
    ok: 'On pace',
    warning: 'Review pace',
    critical: 'Consider adjustment',
    insufficient: 'More scores needed',
  };
  function isLowerIsBetterSeries(series) {
    if (!series || typeof series !== 'object') return false;
    var m = String(series.measure || '').toLowerCase();
    var u = String(series.unit || series.unitName || '').toLowerCase();
    var k = String(series.key || '').toLowerCase();
    var nm = String(series.name || '');
    // 2026-12-09: RAN stopped at a set time is scored in items per minute, so higher is better.
    if (m === 'cbm_ran_ipm' || u === 'items_per_min') return false;
    return m === 'cbm_ran_sec'
      || m === 'ran'
      || u === 'seconds'
      || /(?:^|\t)(?:cbm_ran_sec|ran)(?:\t|$)/.test(k)
      || (series.kind === 'paper' && /\b(?:ran|rapid\s+(?:automatized\s+)?naming)\b/i.test(nm));
  }
  function evaluateAimlineRules(points, goalValue, targetDate, options) {
    var opts = options || {};
    var lower = !!opts.lowerIsBetter;
    var target = (goalValue === null || goalValue === undefined || goalValue === '') ? null : Number(goalValue);
    if (target === null || !isFinite(target) || !targetDate) return null;
    var list = scoresOf(points || []);
    if (!list.length) return null;
    var baseDay = dayNumber(list[0].date);
    var targetDay = dayNumber(targetDate);
    if (!(baseDay > 0) || !(targetDay > baseDay)) return null;
    var totalWeeks = (targetDay - baseDay) / 7;
    var baseline = Number(list[0].value);
    var aimSlope = (target - baseline) / totalWeeks;
    var warnAt = (typeof opts.warnThreshold === 'number' && opts.warnThreshold > 0) ? Math.round(opts.warnThreshold) : 4;
    var changeAt = warnAt + 2;
    var pts = list.map(function (p) {
      return { value: Number(p.value), date: p.date, weeks: Math.max(0, (dayNumber(p.date) - baseDay) / 7) };
    });
    var expectedAt = function (w) { return baseline + aimSlope * w; };

    // 1. 4-point rule (4 consecutive off-pace vs aim line -> warning, 6 consecutive -> critical, <4 -> insufficient)
    var consecutiveBelow = 0;
    for (var i = 0; i < pts.length; i++) {
      var offPace = lower ? (pts[i].value > expectedAt(pts[i].weeks)) : (pts[i].value < expectedAt(pts[i].weeks));
      if (offPace) consecutiveBelow++;
      else consecutiveBelow = 0;
    }
    var fourAlert = 'insufficient';
    var fourDetail = '';
    if (pts.length < warnAt) {
      fourDetail = pts.length + ' of ' + warnAt + ' scores needed for the ' + warnAt + '-point rule';
    } else {
      fourAlert = consecutiveBelow >= changeAt ? 'critical' : consecutiveBelow >= warnAt ? 'warning' : 'ok';
      fourDetail = consecutiveBelow > 0
        ? consecutiveBelow + ' consecutive ' + (consecutiveBelow === 1 ? 'score' : 'scores') + (lower ? ' above the aim line' : ' below the aim line')
        : (lower ? 'Most recent score is at or below the aim line' : 'Most recent score is at or above the aim line');
    }

    // 2. Median-of-3 rule (median of last 3 scores vs expected aim line at latest date; <3 -> insufficient)
    var medAlert = 'insufficient';
    var medDetail = '';
    var medianLast3 = null;
    var expectedLatest = null;
    var belowCount = 0;
    if (pts.length < 3) {
      medDetail = pts.length + ' of 3 scores needed for the median-of-3 rule';
    } else {
      var last3 = pts.slice(-3);
      var sorted3 = last3.map(function (p) { return p.value; }).sort(function (a, b) { return a - b; });
      medianLast3 = sorted3[1];
      expectedLatest = expectedAt(last3[last3.length - 1].weeks);
      belowCount = last3.filter(function (p) { return lower ? (p.value > expectedLatest) : (p.value < expectedLatest); }).length;
      if (lower ? (medianLast3 <= expectedLatest) : (medianLast3 >= expectedLatest)) {
        medAlert = 'ok';
        medDetail = 'Median of last 3 (' + medianLast3 + ') is ' + (lower ? 'at or below' : 'at or above') + ' the aim line (' + Math.round(expectedLatest) + ')';
      } else {
        medAlert = belowCount === 3 ? 'critical' : 'warning';
        medDetail = 'Median of last 3 (' + medianLast3 + ') is ' + (lower ? 'above' : 'below') + ' the aim line (' + Math.round(expectedLatest) + '), ' + belowCount + ' of 3 ' + (lower ? 'above' : 'below');
      }
    }

    // 3. Trend-line / ROI rule (OLS observed slope vs required aim-line slope; <6 -> insufficient)
    var trendAlert = 'insufficient';
    var trendDetail = '';
    var trendSlope = null;
    if (pts.length < MIN_GROWTH) {
      trendDetail = pts.length + ' of ' + MIN_GROWTH + ' scores needed for a trend line';
    } else {
      var n = pts.length, mx = 0, my = 0, den = 0, num = 0;
      for (var j = 0; j < n; j++) { mx += pts[j].weeks / n; my += pts[j].value / n; }
      for (var k = 0; k < n; k++) {
        den += (pts[k].weeks - mx) * (pts[k].weeks - mx);
        num += (pts[k].weeks - mx) * (pts[k].value - my);
      }
      if (den === 0) {
        trendAlert = 'insufficient';
        trendDetail = 'All scores fall on the same date, so no trend can be estimated';
      } else {
        trendSlope = num / den;
        if (lower) {
          if (aimSlope >= 0) trendAlert = trendSlope <= aimSlope ? 'ok' : (trendSlope > 0 ? 'critical' : 'warning');
          else if (trendSlope >= 0) trendAlert = 'critical';
          else if (trendSlope <= aimSlope) trendAlert = 'ok';
          else trendAlert = 'warning';
        } else {
          if (aimSlope <= 0) trendAlert = trendSlope >= aimSlope ? 'ok' : (trendSlope < 0 ? 'critical' : 'warning');
          else if (trendSlope <= 0) trendAlert = 'critical';
          else if (trendSlope >= aimSlope) trendAlert = 'ok';
          else trendAlert = 'warning';
        }
        trendDetail = 'Trend ' + signed(trendSlope) + '/wk vs aim line ' + signed(aimSlope) + '/wk (n=' + n + ')';
      }
    }

    var alerts = [fourAlert, medAlert, trendAlert];
    var overallAlert = alerts.indexOf('critical') >= 0 ? 'critical'
      : alerts.indexOf('warning') >= 0 ? 'warning'
      : alerts.indexOf('ok') >= 0 ? 'ok'
      : 'insufficient';

    return {
      baseline: baseline,
      baselineDate: list[0].date,
      goal: target,
      targetDate: targetDate,
      totalWeeks: Math.round(totalWeeks * 10) / 10,
      aimSlope: aimSlope,
      lowerIsBetter: lower,
      pointCount: pts.length,
      disclaimer: 'Decision aid, not a determination',
      four_point: { rule: 'four_point', label: warnAt + '-point rule', alert: fourAlert, minPoints: warnAt, changeThreshold: changeAt, consecutiveBelow: consecutiveBelow, detail: fourDetail },
      median_3: { rule: 'median_3', label: 'Median-of-3', alert: medAlert, minPoints: 3, medianLast3: medianLast3, expectedAtLatest: expectedLatest, belowCount: belowCount, detail: medDetail },
      trend_line: { rule: 'trend_line', label: 'Trend-line ROI', alert: trendAlert, minPoints: MIN_GROWTH, trendSlope: trendSlope, aimSlope: aimSlope, detail: trendDetail },
      overallAlert: overallAlert,
    };
  }

  // ---------------------------------------------------------------------------
  // Honest Instructional Reference Goal Pre-fill
  // Strictly optional 1-click reference targets for educator-administered ORF
  // (Hasbrouck & Tindal 2017, 50th pct, Grades 1-5) and descriptive classroom
  // Math DCPM instructional references (Grades K-8). Never applied to unproctored
  // take-home practice, custom sets, untimed checks, or unproctored ORF.
  // ---------------------------------------------------------------------------
  var ORF_INSTRUCTIONAL_REFS = {
    '1': { fall: null, winter: 29, spring: 60 },
    '2': { fall: 50, winter: 84, spring: 100 },
    '3': { fall: 83, winter: 97, spring: 112 },
    '4': { fall: 94, winter: 120, spring: 133 },
    '5': { fall: 121, winter: 133, spring: 146 },
  };
  var MATH_DCPM_INSTRUCTIONAL_REFS = {
    'K': { add: { fall: 5, winter: 10, spring: 15 }, sub: { fall: 3, winter: 8, spring: 12 } },
    '1': { add: { fall: 10, winter: 20, spring: 30 }, sub: { fall: 8, winter: 15, spring: 25 }, mul: { fall: 0, winter: 0, spring: 5 }, div: { fall: 0, winter: 0, spring: 3 } },
    '2': { add: { fall: 20, winter: 30, spring: 40 }, sub: { fall: 15, winter: 25, spring: 35 }, mul: { fall: 5, winter: 10, spring: 20 }, div: { fall: 3, winter: 8, spring: 15 } },
    '3': { add: { fall: 30, winter: 40, spring: 50 }, sub: { fall: 25, winter: 35, spring: 45 }, mul: { fall: 15, winter: 25, spring: 35 }, div: { fall: 10, winter: 18, spring: 25 } },
    '4': { add: { fall: 40, winter: 50, spring: 60 }, sub: { fall: 35, winter: 45, spring: 55 }, mul: { fall: 25, winter: 35, spring: 45 }, div: { fall: 18, winter: 25, spring: 35 } },
    '5': { add: { fall: 50, winter: 55, spring: 65 }, sub: { fall: 45, winter: 50, spring: 60 }, mul: { fall: 35, winter: 45, spring: 55 }, div: { fall: 25, winter: 35, spring: 45 } },
    '6': { add: { fall: 55, winter: 60, spring: 70 }, sub: { fall: 50, winter: 55, spring: 65 }, mul: { fall: 40, winter: 50, spring: 60 }, div: { fall: 30, winter: 40, spring: 50 } },
    '7': { add: { fall: 60, winter: 65, spring: 70 }, sub: { fall: 55, winter: 60, spring: 65 }, mul: { fall: 45, winter: 55, spring: 65 }, div: { fall: 35, winter: 45, spring: 55 } },
    '8': { add: { fall: 65, winter: 70, spring: 75 }, sub: { fall: 60, winter: 65, spring: 70 }, mul: { fall: 50, winter: 60, spring: 70 }, div: { fall: 40, winter: 50, spring: 60 } },
  };
  function seasonFromIso(iso) {
    var m = /^\d{4}-(\d{2})-\d{2}/.exec(String(iso || ''));
    var month = m ? (Number(m[1]) - 1) : new Date().getMonth();
    if (month >= 7 && month <= 10) return 'fall';
    if (month >= 11 || month <= 1) return 'winter';
    return 'spring';
  }
  function cleanGradeCode(raw) {
    var s = String(raw == null ? '' : raw).trim().toLowerCase();
    if (!s) return '';
    if (/^(?:k|kinder|kindergarten|grade\s*k|g?k)$/.test(s)) return 'K';
    var m = /(?:^|[\s_-]g?|(?:grade\s*))([1-8])(?:st|nd|rd|th)?(?:$|[\s_-])/i.exec(s);
    if (m) return m[1];
    var simple = /^([1-8])$/.exec(s);
    return simple ? simple[1] : '';
  }
  function getInstructionalReference(opts) {
    var o = opts || {};
    if (o.mode !== 'probe' || o.takeHome === true || o.untimed === true) return null;
    if (o.form === 'custom' || /^math-custom-/i.test(String(o.packetId || ''))) return null;
    var measure = String(o.measure || '').toLowerCase();
    var season = ['fall', 'winter', 'spring'].indexOf(String(o.season || '').toLowerCase()) >= 0
      ? String(o.season).toLowerCase()
      : seasonFromIso(o.date);
    var grade = cleanGradeCode(o.grade || o.packetId || o.title);
    if (!grade) return null;

    if (measure === 'orf' || measure === 'cbm_orf_wcpm') {
      if (!o.educatorAdministered) return null;
      if (!own(ORF_INSTRUCTIONAL_REFS, grade)) return null;
      var orfVal = ORF_INSTRUCTIONAL_REFS[grade][season];
      if (typeof orfVal !== 'number' || !(orfVal > 0)) return null;
      return {
        value: orfVal,
        measure: 'orf',
        grade: grade,
        season: season,
        unit: 'wcpm',
        source: 'Hasbrouck & Tindal (2017) 50th pct, Grade ' + grade + ' ' + season,
        label: 'Reference target (' + orfVal + ' WCPM)',
        notice: 'Instructional reference (Hasbrouck & Tindal 2017 50th pct, Grade ' + grade + ' ' + season + ') — not a screening cutoff. Local group median stays the primary comparison.',
      };
    }

    if (measure === 'math_dcpm') {
      if (!own(MATH_DCPM_INSTRUCTIONAL_REFS, grade)) return null;
      var gradeTable = MATH_DCPM_INSTRUCTIONAL_REFS[grade];
      var opKeys = Array.isArray(o.operations) && o.operations.length
        ? o.operations.filter(function (k) { return own(gradeTable, k); })
        : (o.operation && own(gradeTable, o.operation) ? [o.operation] : ['add']);
      var vals = opKeys.map(function (k) { return gradeTable[k][season]; }).filter(function (v) { return typeof v === 'number' && v > 0; });
      if (!vals.length) return null;
      var mathVal = Math.round(vals.reduce(function (sum, v) { return sum + v; }, 0) / vals.length);
      var opText = opKeys.length === 1 ? opKeys[0] : 'mixed';
      return {
        value: mathVal,
        measure: 'math_dcpm',
        grade: grade,
        season: season,
        operation: opText,
        unit: 'digits_correct_per_minute',
        source: 'Classroom Math DCPM reference, Grade ' + grade + ' ' + season,
        label: 'Reference target (' + mathVal + ' DCPM)',
        notice: 'Instructional reference (Grade ' + grade + ' ' + season + ' classroom Math DCPM) — not a screening cutoff. Local group median stays the primary comparison.',
      };
    }
    return null;
  }
  function getInstructionalReferenceForSeries(series) {
    if (!series || series.kind !== 'check' || !Array.isArray(series.points) || !series.points.length) return null;
    var sessions = series.points.map(function (p) { return p && p.session; }).filter(Boolean);
    if (!sessions.length) return null;
    var latest = sessions[sessions.length - 1];
    if (latest.untimed) return null;
    var hasExaminer = sessions.some(function (s) {
      return !!(s.examiner || s.administration === 'educator' || (Array.isArray(s.flags) && s.flags.indexOf('paper_examiner') >= 0));
    });
    var opsSeen = Object.create(null);
    var ops = [];
    if (latest.measure === 'math_dcpm') {
      sessions.forEach(function (s) {
        (s.items || []).forEach(function (it) {
          if (!it || it.practice) return;
          var parsed = parseMathFactText(it.word);
          if (!parsed) return;
          var k = parsed.op === '+' ? 'add' : parsed.op === '-' ? 'sub' : parsed.op === 'x' ? 'mul' : 'div';
          if (!opsSeen[k]) { opsSeen[k] = true; ops.push(k); }
        });
      });
    }
    return getInstructionalReference({
      mode: latest.mode,
      measure: latest.measure,
      packetId: latest.packetId,
      title: latest.title || series.name,
      form: latest.form,
      grade: latest.grade || '',
      date: latest.date || '',
      untimed: !!latest.untimed,
      educatorAdministered: hasExaminer,
      operations: ops,
    });
  }

  // ---------------------------------------------------------------------------
  // Math Fluency Error Taxonomy & >4000ms Automaticity (aligned with mathTeachingReport)
  // ---------------------------------------------------------------------------
  var SLOW_FACT_MS = 4000;
  var MATH_OP_NAMES = { add: 'Addition', sub: 'Subtraction', mul: 'Multiplication', div: 'Division' };
  function mathOpKey(parsedOp) {
    return parsedOp === '+' ? 'add' : parsedOp === '-' ? 'sub' : parsedOp === 'x' ? 'mul' : parsedOp === '/' ? 'div' : '';
  }
  function analyzeMathCheckErrors(sessions) {
    var opErrors = { add: 0, sub: 0, mul: 0, div: 0 };
    var opAttempted = { add: 0, sub: 0, mul: 0, div: 0 };
    var accurateFluent = 0, accurateSlow = 0, inaccurate = 0, skips = 0, totalAttempted = 0;
    var slowByKey = Object.create(null), slowList = [];
    var errByKey = Object.create(null), errList = [];

    (sessions || []).forEach(function (s) {
      if (!s || s.mode !== 'probe' || !Array.isArray(s.items)) return;
      if (Array.isArray(s.flags) && s.flags.indexOf('paper_examiner') >= 0 && s.items.length <= 1) return;
      var mathItems = s.items.filter(function (it) { return it && !it.practice && it.activity === 'math_computation'; });
      if (!mathItems.length) return;
      var lastAttemptedIdx = -1;
      for (var i = 0; i < mathItems.length; i++) {
        if (mathItems[i].attempted) lastAttemptedIdx = i;
      }
      mathItems.forEach(function (it, idx) {
        var parsed = parseMathFactText(it.word);
        var opKey = parsed ? mathOpKey(parsed.op) : '';
        var lastResp = Array.isArray(it.responses) && it.responses.length ? String(it.responses[it.responses.length - 1] || '').trim() : '';
        var explicitSkip = it.flag === 'skipped' || /^skip$/i.test(lastResp)
          || (it.attempted && !it.correct && !lastResp);
        var jumpedSkip = !it.attempted && idx < lastAttemptedIdx && it.flag !== 'time_up' && it.flag !== 'paused';
        if (explicitSkip || jumpedSkip) {
          skips++;
          return;
        }
        if (!it.attempted) return;
        totalAttempted++;
        if (opKey && own(opAttempted, opKey)) opAttempted[opKey]++;
        if (it.correct) {
          var effectiveLatency = (isFinite(it.recallMs) && it.recallMs > 0) ? it.recallMs : it.timeMs;
          var isSlowRecall = isFinite(it.recallMs) && it.recallMs > SLOW_FACT_MS;
          var isSlowTime = !(isFinite(it.recallMs) && it.recallMs > 0) && it.timeMs > SLOW_FACT_MS;
          if (isSlowRecall || isSlowTime) {
            accurateSlow++;
            if (parsed) {
              if (!slowByKey[parsed.key]) {
                slowByKey[parsed.key] = { text: parsed.text, key: parsed.key, op: opKey, timeMs: effectiveLatency, times: 1, label: 'accurate \u2014 build automaticity (>4 s)' };
                slowList.push(slowByKey[parsed.key]);
              } else {
                slowByKey[parsed.key].times++;
                if (effectiveLatency > slowByKey[parsed.key].timeMs) slowByKey[parsed.key].timeMs = effectiveLatency;
              }
            }
          } else {
            accurateFluent++;
          }
        } else {
          inaccurate++;
          if (opKey && own(opErrors, opKey)) opErrors[opKey]++;
          if (parsed) {
            if (!errByKey[parsed.key]) {
              errByKey[parsed.key] = { text: parsed.text, key: parsed.key, op: opKey, target: String(it.target || ''), answered: lastResp, times: 1 };
              errList.push(errByKey[parsed.key]);
            } else {
              errByKey[parsed.key].times++;
            }
          }
        }
      });
    });

    slowList.sort(function (a, b) { return b.timeMs - a.timeMs || a.text.localeCompare(b.text); });
    errList.sort(function (a, b) { return b.times - a.times || a.text.localeCompare(b.text); });

    // Exclude any fact that was also inaccurate from slow-only list so each fact sits in one clear bucket.
    var slowAccurateFacts = slowList.filter(function (row) { return !errByKey[row.key]; });

    var patterns = [];
    var opOrder = ['add', 'sub', 'mul', 'div']
      .filter(function (k) { return opErrors[k] > 0; })
      .sort(function (a, b) { return opErrors[b] - opErrors[a]; });
    if (opOrder.length) {
      patterns.push('Most errors in ' + MATH_OP_NAMES[opOrder[0]] + ' (' + count(opErrors[opOrder[0]], 'error') + ')');
    }
    var skipFrustration = skips > 3;
    var skipFlagMessage = skipFrustration ? (skips + ' problems skipped \u2014 may indicate frustration or uncertainty') : '';
    if (skipFrustration) patterns.push(skipFlagMessage);
    if (slowAccurateFacts.length) {
      patterns.push(count(slowAccurateFacts.length, 'fact') + ' accurate but slow (>4 s) \u2014 build automaticity');
    }

    var practiceSeen = Object.create(null);
    var practiceFacts = [];
    errList.concat(slowAccurateFacts).forEach(function (row) {
      if (!practiceSeen[row.key] && practiceFacts.length < 12) {
        practiceSeen[row.key] = true;
        practiceFacts.push(row.text);
      }
    });

    return {
      hasMathChecks: totalAttempted > 0 || skips > 0,
      totalAttempted: totalAttempted,
      opErrors: opErrors,
      opAttempted: opAttempted,
      skips: skips,
      skipFrustration: skipFrustration,
      skipFlagMessage: skipFlagMessage,
      quadrants: {
        accurateFluent: accurateFluent,
        accurateSlow: accurateSlow,
        inaccurate: inaccurate,
        skipped: skips,
      },
      slowAccurateFacts: slowAccurateFacts,
      inaccurateFacts: errList,
      practiceFacts: practiceFacts,
      patterns: patterns,
    };
  }
  // The paper scores typed for this learner (and any names merged into them) and this check, in date order.
  function paperFor(learner, series) {
    return state.paper.filter(function (p) { return canonKey(p.learner) === learner.key && p.measure === series.key; })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }
  // A measure's table: each result from the files, then each paper score (its own row, labeled paper), then the goal and the
  // growth per week when there are any. The same numbers as the chart, in words.
  function measureTable(series, paper, goal, goalDate, aim, growth) {
    var check = series.kind === 'check';
    var rows = series.points.map(function (p) {
      var details = sentence((check ? (formText(p.form) ? 'version ' + p.form + ', ' : '') + (p.attempt ? 'try ' + p.attempt + '. ' : '') : '') + sentence(p.detail)) + '.';
      var more = (check ? [] : newFactsLines(p.newFacts)).concat(extraLines(p.session));
      return [showDate(p.date), valueText(p.value, series.percent), more.length ? [details].concat(more) : details, sentence(notesOf(p.session).join('; '))];
    });
    paper.forEach(function (p) {
      rows.push([showDate(p.date) + ', paper', valueText(p.value, series.percent), 'Paper score, typed on this page. Never averaged with the scores in the files.' + (p.note ? ' Note: ' + p.note : ''), '']);
    });
    if (goal !== null) {
      rows.push(['Goal' + (goalDate ? ', ' + showDate(goalDate) : ''), valueText(goal, series.percent), aim ? [GOAL_NOTE + '.', aimText(aim, series)] : GOAL_NOTE + '.', '']);
    }
    if (growth && growth.slope !== null) {
      rows.push(['Growth per week (6 or more scores)', perWeekText(growth.slope, series), 'A straight line fitted through ' + count(growth.n, series.kind === 'paper' ? 'paper score' : 'score') + '.', 'A rough guide only']);
    }
    return plainTable(series.name + ': each result', ['Date', series.unitName ? sentence(series.unitName) : 'Score', 'Details', 'Notes'], rows, 'measure');
  }
  function drawMeasure(learner, series, n) {
    var card = el('section', 'measure');
    var title = el('h4', '', series.name);
    title.id = 'measure-' + n;
    card.setAttribute('aria-labelledby', title.id);
    var scored = series.points.filter(function (p) { return p.value !== null; });
    var latest = scored[scored.length - 1];
    var paper = paperFor(learner, series);
    var lastPaper = paper[paper.length - 1];
    // A check typed only on paper has no line of its own scores: its paper scores are its points (and still say "paper").
    var scoresHere = series.kind === 'paper' ? paper : series.points;
    add(card, add(el('div', 'measure-head'), title, el('p', 'measure-unit', series.kind === 'paper' ? 'Paper scores' : sentence(series.unitName))),
      el('p', 'measure-latest', latest ? 'Latest: ' + valueText(latest.value, series.percent) + ', ' + showDate(latest.date) + '.' : series.kind === 'paper' ? 'Paper scores only. No results file has this check.' : 'No score yet.'),
      lastPaper ? el('p', 'measure-paper', 'Latest paper score: ' + amountText(lastPaper.value, series) + ', ' + showDate(lastPaper.date) + '. Paper scores are kept apart from the scores in the files.') : null);
    var mid = series.formKey ? model.middles.filter(function (row) { return row.key === series.formKey; })[0] : null;
    if (mid) add(card, el('p', 'measure-middle', 'Middle of this group on ' + (formText(mid.form) ? 'version ' + mid.form : 'this set') + ' (n = ' + mid.n + '): ' + mid.median + '. ' + (mid.q1 !== null ? 'Middle half: ' + mid.q1 + ' to ' + mid.q3 + '.' : 'Lowest ' + mid.min + ', highest ' + mid.max + '.')));
    var goalKey = learner.key + '\n' + series.key;
    var holder = el('div', 'measure-chart');
    var goalLine = el('p', 'goal-line');
    var aimLine = el('p', 'aim-line');
    var rtiAidBox = el('div', 'rti-decision-aids');
    rtiAidBox.hidden = true;
    var growthLine = el('p', 'growth-line');
    var caution = el('p', 'hint growth-caution');
    var tableBox = null;
    var goalNow = function () { var v = mergedMapValue(state.goals, learner.key, series.key); return v === undefined ? null : v; };
    var dateNow = function () { var d = mergedMapValue(state.goalDates, learner.key, series.key); return d === undefined ? '' : d; };
    var redraw = function () {
      var goal = goalNow(), goalDate = dateNow();
      var aim = aimOf(scoresHere, goal, goalDate);
      var rules = aim && !aim.bad ? evaluateAimlineRules(scoresHere, goal, goalDate, { lowerIsBetter: isLowerIsBetterSeries(series) }) : null;
      var growth = growthPerWeek(scoresHere);
      var width = holder.clientWidth;
      holder.textContent = '';
      add(holder, drawChart(series, goal, width, { aim: aim, paper: paper }) || el('p', 'hint', 'A chart is drawn when there are results from two dates.'));
      goalLine.textContent = goal === null ? '' : GOAL_NOTE + ': ' + amountText(goal, series) + (goalDate ? ', by ' + showDate(goalDate) : '') + '.';
      goalLine.hidden = goal === null;
      aimLine.textContent = aimText(aim, series);
      aimLine.hidden = !aim;
      rtiAidBox.textContent = '';
      if (rules) {
        rtiAidBox.hidden = false;
        add(rtiAidBox, el('p', 'hint rti-aid-note', 'RTI aim-line check (' + rules.disclaimer + '):'));
        var rList = el('ul', 'rti-aid-list');
        [rules.four_point, rules.median_3, rules.trend_line].forEach(function (r) {
          var badgeText = own(RTI_ALERT_LABELS, r.alert) ? RTI_ALERT_LABELS[r.alert] : r.alert;
          var badge = el('strong', 'rti-badge rti-badge-' + r.alert, badgeText);
          badge.setAttribute('data-rti-rule', r.rule);
          badge.setAttribute('data-rti-alert', r.alert);
          rList.appendChild(add(el('li', 'rti-aid-item'), el('span', 'rti-rule-name', r.label + ': '), badge, doc.createTextNode(' \u2014 ' + r.detail + '.')));
        });
        rtiAidBox.appendChild(rList);
      } else {
        rtiAidBox.hidden = true;
      }
      if (growth.slope !== null) {
        growthLine.textContent = 'Growth per week (6 or more scores): ' + perWeekText(growth.slope, series) + '.';
        caution.textContent = 'A rough guide only: it is a straight line through these ' + count(growth.n, 'score') + ', and a few unusual days can change it a lot.';
      } else {
        growthLine.textContent = growth.n >= 2 ? 'Growth per week is shown from 6 scores on (' + growth.n + ' so far).' : '';
        caution.textContent = '';
      }
      growthLine.hidden = !growthLine.textContent;
      caution.hidden = !caution.textContent;
      var next = measureTable(series, paper, goal, goalDate, aim, growth);
      if (tableBox && tableBox.parentNode) tableBox.parentNode.replaceChild(next, tableBox);
      tableBox = next;
    };
    redraws.push(redraw);
    var most = series.percent ? 100 : 100000;
    var field = el('div', 'goal no-print');
    var label = add(el('label'), doc.createTextNode('Goal'), el('span', 'sr-only', ' for ' + series.name), doc.createTextNode(' (optional)'));
    var input = el('input', 'goal-input');
    input.type = 'text';
    input.id = 'goal-' + n;
    input.setAttribute('inputmode', 'decimal');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('data-goal', series.key);
    input.setAttribute('aria-describedby', 'goal-' + n + '-hint');
    input.value = goalNow() !== null ? String(goalNow()) : '';
    label.htmlFor = input.id;
    var hint = el('span', 'hint', 'Type a number. It is drawn as a line on the chart.');
    hint.id = 'goal-' + n + '-hint';
    input.addEventListener('input', function () {
      var typed = input.value.trim().replace(/%$/, '').replace(',', '.');
      var value = typed === '' || !/^\d+(\.\d+)?$/.test(typed) ? null : Number(typed);
      var bad = typed !== '' && (value === null || value > most);
      if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      if (bad) return;
      if (value === null) clearMergedMap(state.goals, learner.key, series.key); else state.goals[goalKey] = value;
      markEdited();
      persist();
      redraw();
      refreshProgressSummary();
      if (value !== null) offerSave();
    });
    var refTarget = getInstructionalReferenceForSeries(series);
    var refBtn = null, refNote = null;
    if (refTarget) {
      refBtn = button('btn btn-small goal-ref-btn', refTarget.label);
      refBtn.setAttribute('data-ref-value', String(refTarget.value));
      refBtn.setAttribute('data-ref-measure', refTarget.measure);
      refBtn.setAttribute('aria-label', 'Fill ' + refTarget.label + ' for ' + series.name + ' (instructional reference, not a screening cutoff)');
      refBtn.addEventListener('click', function () {
        input.value = String(refTarget.value);
        input.removeAttribute('aria-invalid');
        state.goals[goalKey] = refTarget.value;
        markEdited();
        persist();
        redraw();
        refreshProgressSummary();
        offerSave();
        say('Filled goal with ' + refTarget.value + ' (' + refTarget.source + ', instructional reference only).');
      });
      refNote = el('span', 'hint goal-ref-note', refTarget.notice);
    }
    // The goal date (2026-11-17): with a goal, it draws the aim line. A date field; typed as year-month-day where there is no picker.
    var dateField = el('div', 'goal goal-when no-print');
    var dateLabel = add(el('label'), doc.createTextNode('Goal date'), el('span', 'sr-only', ' for ' + series.name), doc.createTextNode(' (optional)'));
    var dateInput = el('input', 'goal-input goal-date');
    dateInput.type = 'date';
    dateInput.id = 'goal-date-' + n;
    dateInput.setAttribute('data-goal-date', series.key);
    dateInput.setAttribute('aria-describedby', 'goal-date-' + n + '-hint');
    dateInput.value = dateNow();
    dateLabel.htmlFor = dateInput.id;
    var dateHint = el('span', 'hint', 'With a goal and a goal date, an aim line is drawn from the first score to the goal.');
    dateHint.id = 'goal-date-' + n + '-hint';
    var onDate = function () {
      var typed = String(dateInput.value || '').trim();
      var day = reader.dayText(typed);
      var bad = typed !== '' && !day;
      if (bad) dateInput.setAttribute('aria-invalid', 'true'); else dateInput.removeAttribute('aria-invalid');
      if (bad || (day || '') === dateNow()) return;
      if (!day) clearMergedMap(state.goalDates, learner.key, series.key); else state.goalDates[goalKey] = day;
      markEdited();
      persist();
      redraw();
      refreshProgressSummary();
      if (day) offerSave();
    };
    dateInput.addEventListener('input', onDate);
    dateInput.addEventListener('change', onDate);
    var goalFold = el('details', 'goal-fold no-print');
    goalFold.open = goalNow() !== null || !!dateNow();
    add(goalFold, el('summary', '', 'Goal & aim line'), add(field, label, input, refBtn, hint, refNote), add(dateField, dateLabel, dateInput, dateHint));
    tableBox = measureTable(series, paper, goalNow(), dateNow(), aimOf(scoresHere, goalNow(), dateNow()), growthPerWeek(scoresHere));
    // The chart and its goal on one side, the same numbers as a table on the other (under it on a narrow screen).
    return add(card, add(el('div', 'measure-body'), add(el('div', 'measure-side'), holder, goalFold,
      goalLine, aimLine, rtiAidBox, growthLine, caution), tableBox));
  }
  // "Add a paper score" (2026-11-17): the check maker prints a paper version; its scores are typed here. Each is kept apart
  // from the scores in the files (its own row, its own mark on the chart) and saved the way goals are.
  function cleanTyped(value, max) { return String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
  function drawPaperForm(learner, seriesList) {
    var box = el('section', 'paper-add no-print');
    var title = el('h4', 'learner-sub', 'Add a paper score');
    title.id = 'paper-title';
    box.setAttribute('aria-labelledby', title.id);
    var mine = state.paper.filter(function (p) { return canonKey(p.learner) === learner.key; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    var fold = el('details', 'paper-fold');
    fold.open = mine.length > 0;
    var foldBody = el('div', 'paper-fold-body');
    add(fold, add(el('summary'), title), foldBody);
    add(box, fold);
    add(foldBody, el('p', 'hint', 'For a check given on paper, such as a printed Math Check or a printed CBM-Maze check. A paper score is kept apart from the scores in the files: it has its own row in the table and its own mark on the chart, labeled "paper", and it is never averaged with them.'));
    var checksHere = seriesList.filter(function (s) { return s.kind === 'check' || s.kind === 'paper'; });
    var field = function (labelText, input, id) {
      input.id = id;
      var lab = el('label', '', labelText);
      lab.htmlFor = id;
      return add(el('div', 'field paper-field'), lab, input);
    };
    var date = el('input', 'paper-input');
    date.type = 'date';
    date.value = today();
    var pick = el('select', 'paper-input');
    checksHere.forEach(function (s) { var option = el('option', '', s.name); option.value = s.key; pick.appendChild(option); });
    var other = el('option', '', 'Another check (type its name)');
    other.value = '';
    pick.appendChild(other);
    var name = el('input', 'paper-input');
    name.type = 'text';
    name.setAttribute('autocomplete', 'off');
    name.maxLength = 80;
    var score = el('input', 'paper-input paper-score');
    score.type = 'text';
    score.setAttribute('inputmode', 'decimal');
    score.setAttribute('autocomplete', 'off');
    var formInput = el('input', 'paper-input paper-form-code');
    formInput.type = 'text';
    formInput.setAttribute('autocomplete', 'off');
    formInput.maxLength = 12;
    formInput.placeholder = 'A–DD';
    var note = el('input', 'paper-input');
    note.type = 'text';
    note.setAttribute('autocomplete', 'off');
    note.maxLength = 200;
    var pickField = checksHere.length ? field('Check', pick, 'paper-check') : null;
    var nameField = field('Name of the check', name, 'paper-name');
    nameField.hidden = checksHere.length > 0;
    pick.addEventListener('change', function () { nameField.hidden = pick.value !== ''; });
    var go = button('btn btn-primary paper-go', 'Add the paper score');
    go.id = 'paper-go';
    var said = el('p', 'paper-said');
    said.id = 'paper-said';
    said.setAttribute('role', 'status');
    var fields = [date, name, score, formInput, note];
    fields.forEach(function (input) { input.addEventListener('keydown', function (event) { if (event.isComposing || event.keyCode === 229) return; if (event.key === 'Enter') { event.preventDefault(); go.click(); } }); });
    go.addEventListener('click', function () {
      fields.forEach(function (input) { input.removeAttribute('aria-invalid'); });
      var day = reader.dayText(String(date.value || '').trim());
      var key = checksHere.length ? pick.value : '';
      var typedName = cleanTyped(name.value, 80);
      var raw = String(score.value || '').trim().replace(',', '.');
      var value = /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : null;
      var formVal = cleanTyped(formInput.value, 12).replace(/^form\s+/i, '').trim().toUpperCase();
      var problem = !day ? [date, 'Type the date of the paper check, as year-month-day (for example ' + today() + ').']
        : !key && !typedName ? [name, 'Type the name of the check.']
        : value === null || value > 100000 ? [score, 'Type the score as a number, such as 12.'] : null;
      if (problem) {
        problem[0].setAttribute('aria-invalid', 'true');
        said.textContent = problem[1];
        problem[0].focus();
        return;
      }
      var target = key ? checksHere.filter(function (s) { return s.key === key; })[0] : null;
      // A typed name that is one of this student's checks goes with that check.
      if (!target) target = checksHere.filter(function (s) { return s.name.toLowerCase() === typedName.toLowerCase(); })[0] || null;
      var entry = addPaper({ learner: learner.key, measure: target ? target.key : 'paper\t' + typedName.toLowerCase(), name: target ? target.name : typedName, date: day, value: value, form: formVal, note: cleanTyped(note.value, 200) });
      markEdited();
      persist();
      offerSave();
      drawLearner();
      var done = 'Added a paper score of ' + entry.value + ' on ' + showDate(entry.date) + ' for ' + entry.name + (entry.form ? ' (Form ' + entry.form + ')' : '') + '.';
      setText('paper-said', done);
      say(done);
      var again = $('paper-go');
      if (again) again.focus();
    });
    add(foldBody, add(el('div', 'paper-form'), field('Date', date, 'paper-date'), pickField, nameField, field('Score', score, 'paper-score'), field('Form (optional)', formInput, 'paper-form'), field('Note (optional)', note, 'paper-note')),
      add(el('p', 'actions'), go), said);
    if (mine.length) {
      var list = el('ul', 'paper-list');
      mine.forEach(function (p) {
        var line = showDate(p.date) + ': ' + p.value + ', ' + p.name + (p.form ? ' (Form ' + p.form + ')' : '') + (p.note ? ' (' + p.note + ')' : '') + '.';
        var remove = button('btn btn-small', 'Remove');
        remove.setAttribute('aria-label', 'Remove the paper score ' + line);
        remove.addEventListener('click', function () {
          state.paper = state.paper.filter(function (q) { return q.id !== p.id; });
          markEdited();
          persist();
          drawLearner();
          setText('paper-said', 'Removed the paper score ' + line);
          say('Removed the paper score ' + line);
          var again = $('paper-go');
          if (again) again.focus();
        });
        list.appendChild(add(el('li'), el('span', '', line), remove));
      });
      add(foldBody, el('p', 'paper-list-title', 'Paper scores typed for this student'), list);
    }
    return box;
  }
  function humanizeLearnerSupportKey(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    if (own(TOOL_NAMES, s)) return TOOL_NAMES[s];
    var k = s.toLowerCase().replace(/[\s-]+/g, '_');
    // 2026-12-07 (round 3): the teach card a file shows after misses (Vocabulary: the word; Math Practice: the fact).
    if (k === 'taughtword') return 'Teach card shown (the word and its meaning)';
    if (k === 'taughtfact') return 'Teach card shown (the fact, worked)';
    if (k === 'afterteaching') return 'Answered after a teach card';
    if (k === 'decodingscaffold') return 'Sound-part reading guide';
    if (k === 'decodingsoundpart') return 'Sound-part audio clip';
    if (k === 'phonicsretrycue') return 'Phonics retry cue';
    if (k === 'soundwarmup') return 'Sound warm-up (Watch · Say · Try)';
    if (k === 'firstsoundhint') return 'First-sound spelling hint';
    if (k === 'slowwordcue') return 'Slow word audio cue';
    if (k === 'adultmathfact') return 'Flagged for adult teaching (missed again after teaching)';
    if (k === 'diag_regroup_trade') return 'Misconception cue: regrouping trade needed';
    if (k === 'diag_digit_swap') return 'Misconception cue: tens/ones place value';
    if (k === 'diag_zero_placeholder') return 'Misconception cue: zero placeholder';
    if (k === 'diag_whole_num_bias') return 'Misconception cue: denominator size comparison';
    if (k === 'diag_added_denoms') return 'Misconception cue: adding denominators';
    if (k === 'diag_additive_equiv') return 'Misconception cue: additive fraction equivalence';
    if (k === 'diag_wrong_direction') return 'Misconception cue: number-line hop direction';
    if (k === 'diag_tick_count') return 'Misconception cue: line-mark vs. jump counting';
    if (k === 'diag_forgot_divide') return 'Misconception cue: dividing by coefficient';
    if (k === 'diag_inverse_sign') return 'Misconception cue: inverse operation sign';
    if (k === 'diag_clock_ampm') return 'Misconception cue: AM/PM rollover';
    if (k === 'diag_clock_numeral_min') return 'Misconception cue: 5-minute clock numerals';
    if (k === 'diag_clock_drift') return 'Misconception cue: hour-hand drift';
    if (k === 'diag_clock_hand_swap') return 'Misconception cue: hour vs. minute hand';
    if (k === 'diag_tens_zero') return 'Misconception cue: tens-place zero in partial products';
    if (k === 'diag_add_not_mul') return 'Added the factors instead of multiplying';
    if (k === 'diag_wrong_operation') return 'Used a different operation';
    if (k === 'diag_group_count') return 'Check the number and size of equal groups';
    if (k === 'diag_zero_rule') return 'Check what zero does in this operation';
    if (k === 'diag_area_perimeter_swap') return 'Misconception cue: area vs. perimeter';
    if (k === 'diag_sign_error') return 'Misconception cue: sign error on negative integers';
    if (k === 'diag_frac_add_den') return 'Misconception cue: added fraction denominators instead of common denominator';
    if (k === 'diag_decimal_place') return 'Misconception cue: decimal place-value alignment';
    if (k === 'diag_eq_inverse') return 'Misconception cue: used same operation instead of inverse in equation';
    if (k === 'diag_regroup_carry') return 'Misconception cue: missed carrying 10 ones into tens column';
    if (k === 'diag_regroup_borrow') return 'Misconception cue: missed borrowing 1 ten into 10 ones';
    if (k === 'diag_ratio_scale') return 'Misconception cue: added instead of scaling multiplicatively in ratio';
    if (k === 'diag_remainder_drop') return 'Misconception cue: dropped or misread remainder in equal-groups division';
    if (k === 'diag_area_partial') return 'Misconception cue: missed partial-product box in area model';
    if (k === 'diag_studio_path_0') return 'Math Intervention Studio: guided strategy-model step needed';
    if (k === 'diag_studio_path_1') return 'Math Intervention Studio: alternative concrete model needed';
    if (k === 'error_analysis_pass') return 'Spotted the mistake in worked-example error analysis';
    if (k === 'hint_step_1') return 'Hint Ladder Step 1 (conceptual cue)';
    if (k === 'hint_step_2') return 'Hint Ladder Step 2 (visual model focus)';
    if (k === 'hint_step_3') return 'Hint Ladder Step 3 (parallel worked example)';
    if (k === 'visual_check') return 'Visual Math Exit Check (no hints)';
    if (k === 'diag_change_countup') return 'Count-up making-change guide';
    if (k === 'diag_circuit_loop') return 'Circuit loop / Ohm\u2019s Law cue';
    if (k === 'diag_data_measure') return 'Mean / median / range & scale cue';
    if (k === 'diag_forces_torque') return 'Lever torque / ramp IMA cue';
    if (k === 'diag_transit_schedule') return 'Transit schedule row / AM-PM cue';
    if (k === 'diag_kitchen_safety') return 'Kitchen sequence / safety cue';
    if (k === 'diag_laundry_symbol') return 'Garment care-tag / sorting cue';
    if (k === 'diag_safety_sign') return 'Safety sign icon / action cue';
    if (k === 'diag_calendar_grid') return 'Calendar week-row (+7 days) cue';
    if (k === 'mathscaffold') return 'Visual math retry scaffold';
    if (k === 'adultvocabword') return 'Flagged for adult teaching (word missed again)';
    if (k === 'preteachwords') return 'Pre-reading key words box';
    if (k === 'echoread') return 'Echo reading fluency pacing';
    if (k === 'evidencejump') return 'Evidence-sentence re-read jump';
    if (k === 'diag_maze_grammar') return 'Maze grammar-fit context cue';
    if (k === 'diag_maze_meaning') return 'Maze meaning-fit context cue';
    if (k === 'diag_sort_rule') return 'Concept Sort category-rule reminder';
    if (k === 'diag_seq_anchor') return 'Sequence Order anchor-step cue';
    if (k === 'diag_sr_letter_cue') return 'Letter/sound visual anchor cue';
    if (k === 'help') return 'Requested worked-example help (Math Studio)';
    if (k === 'steps_shown') return 'Showed step-by-step work (Math Studio)';
    if (k === 'tools') return 'Concrete visual model tool (Math Studio)';
    if (k === 'teacher_modeled') return 'Modeled live in Math Teach Studio';
    if (k === 'math_hint' || k === 'strategy_hint') return 'Used a math hint';
    if (k === 'math_retrieval') return 'Started with the answer covered';
    if (k === 'math_independent') return 'Independent on the first try';
    if (k === 'math_prompted') return 'Correct with a prompt';
    if (k === 'math_corrected') return 'Corrected on return';
    if (k === 'math_retained') return 'Retained on review';
    if (k === 'math_transferred') return 'Transferred to a new problem';
    if (k === 'math_pending') return 'Not yet correct';
    if (k === 'firm_up') return '1-minute firm-up review fact';
    if (k === 'fraction_bars') return 'Fraction Bars Studio (visual equivalence)';
    if (k === 'bar_model') return 'Word-Problem Schema Studio (bar model)';
    if (k === 'base10_regroup_studio') return 'Place Value & Regrouping Studio (Base-10)';
    if (k === 'area_model_studio') return 'Area Model & Partial Products Studio';
    if (k === 'clock_elapsed_studio') return 'Analog Clock & Elapsed Time Studio';
    if (k === 'balance_scale_studio') return 'Balance-Scale Equations Studio';
    if (k === 'number_line_studio') return 'Open Number Line Studio';
    if (k === 'elkonin_boxes') return 'Spelling Studio (Elkonin sound boxes)';
    if (k === 'word_chain_swap') return 'Word-Chaining Studio (sound swap)';
    if (k === 'word_chain_add') return 'Word-Chaining Studio (sound add)';
    if (k === 'word_chain_delete') return 'Word-Chaining Studio (sound delete)';
    if (k === 'word_chain_start') return 'Word-Chaining Studio (anchor word)';
    if (k === 'echo_read') return 'Fluency Studio (Echo Reading)';
    if (k === 'flagged_during_echo') return 'Flagged tricky word in Echo Reading';
    if (k === 'sentence_routine') return 'Sentence Building Studio (syntax routine)';
    if (k === 'morpheme_tiles') return 'Morphology Studio (color-coded morpheme tiles)';
    if (k === 'delayed_return') return 'Live Studio (delayed-return review item)';
    if (k === 'offline_quiz') return 'Air-gapped Offline Student Quiz (exit ticket)';
    if (/^(?:workedexample|worked_example)$/.test(k)) return 'Worked examples';
    if (/^(?:bilingual|bilingual_glossary|lang_|home_lang)/.test(k)) return 'Bilingual home-language support';
    if (/^(?:planningtip|plantip|choiceplan)$/.test(k)) return 'Planning tips';
    if (/^(?:hint|hints|hint_shown|adaptive|scaffold|tier_)/.test(k)) return 'Hints & adaptive scaffolds';
    if (/^stretch/.test(k)) return 'Stretch challenge items';
    if (/^(?:efchecklist|ef_checklist|calm|focustimer|focus_timer|sel_|playlistroadmap)/.test(k)) return 'Focus & self-regulation tools';
    if (/^(?:lab_|manip_|regroup|balancestep)/.test(k)) return 'Interactive math or STEM lab tools';
    if (k === 'aac_scan_used') return 'Switch scanning (AAC)';
    if (/^aac_/.test(k)) return 'AAC communication board';
    if (/^(?:read_aloud|readaloud)$/.test(k)) return 'Read aloud';
    if (/^[a-z0-9]+_[a-z0-9_]+$/i.test(s)) {
      var spaced = s.replace(/_/g, ' ');
      return spaced.charAt(0).toUpperCase() + spaced.slice(1);
    }
    return s;
  }
  function collectLearnerNoteSupports(learner) {
    var supports = [];
    var addSupport = function (label) {
      if (label && supports.indexOf(label) < 0) supports.push(label);
    };
    var workedExUses = 0;
    var flagLines = [];
    var addFlag = function (code) {
      if (!code || QUIET[code]) return;
      var txt = own(NOTES, code) ? NOTES[code] : '';
      if (txt && flagLines.indexOf(txt) < 0) flagLines.push(txt);
    };
    (learner && learner.sessions || []).forEach(function (sess) {
      if (!sess) return;
      if (Array.isArray(sess.supports)) {
        sess.supports.forEach(function (sp) {
          var lbl = humanizeLearnerSupportKey(sp);
          if (lbl === 'Worked examples') workedExUses += 1;
          addSupport(lbl);
        });
      }
      if (sess.score && Array.isArray(sess.score.tools)) {
        sess.score.tools.forEach(function (t) { addSupport(humanizeLearnerSupportKey(t)); });
      }
      (sess.items || []).forEach(function (it) {
        if (!it || !it.supports) return;
        var entries = [];
        if (typeof it.supports === 'string') {
          it.supports.split(/[;,]+/).forEach(function (tok) {
            var m = /^([a-z0-9_]+)(?:\s*[:=]\s*(\d+))?$/i.exec(tok.trim());
            if (m && (m[2] == null || Number(m[2]) > 0)) {
              entries.push({ key: m[1], n: m[2] != null ? Number(m[2]) : 1 });
            }
          });
        } else if (Array.isArray(it.supports)) {
          it.supports.forEach(function (k) { entries.push({ key: k, n: 1 }); });
        } else if (typeof it.supports === 'object') {
          Object.keys(it.supports).forEach(function (k) {
            var val = Number(it.supports[k]);
            if (it.supports[k] && val !== 0) {
              entries.push({ key: k, n: (isFinite(val) && val > 0) ? val : 1 });
            }
          });
        }
        entries.forEach(function (ent) {
          var kl = String(ent.key || '').toLowerCase();
          if (kl === 'source' || kl === 'slow' || kl === 'repeats' || kl === 'attempted' || kl === 'errors'
            || kl === 'accuracy_pct' || kl === 'substitutions' || kl === 'omissions' || kl === 'insertions'
            || kl === 'self_corrections' || kl === 'told_3s' || kl === 'wwr' || kl === 'level' || kl === 'tier'
            || kl === 'b' || kl === 'automatic' || kl === 'correctslot' || kl === 'slot'
            || kl === 'ms_after_audio' || kl === 'choice_listens' || kl === 'replays'
            || kl === 'items_attempted' || kl === 'items_correct') return;
          var lbl = humanizeLearnerSupportKey(ent.key);
          if (lbl === 'Worked examples') workedExUses += ent.n;
          addSupport(lbl);
        });
      });
      if (sess.untimed || (Array.isArray(sess.flags) && sess.flags.indexOf('untimed') >= 0)) addSupport('Untimed accommodation');
      if (sess.readAloudAccommodation) addSupport('Read aloud (Check)');
      if (Array.isArray(sess.flags)) sess.flags.forEach(addFlag);
      if (sess.score && Array.isArray(sess.score.flags)) sess.score.flags.forEach(addFlag);
    });
    if (workedExUses > 0) {
      var weIdx = supports.indexOf('Worked examples');
      var weLabel = 'Worked examples (' + count(workedExUses, 'use') + ')';
      if (weIdx >= 0) supports[weIdx] = weLabel;
      else supports.unshift(weLabel);
    }
    return { supports: supports, workedExUses: workedExUses, flagLines: flagLines };
  }
  function formatSeriesPointValue(series, pt) {
    if (!pt || pt.value == null) return '';
    return series && series.percent ? (pt.value + '%') : (pt.value + (series && series.unitName ? (' ' + series.unitName) : ''));
  }
  function formatLearnerProgressNote(learner, seriesList) {
    if (!learner) return '';
    var lines = [];
    var first = learner.sessions.filter(function (s) { return s.date; })[0];
    lines.push('AlloFlow Student Progress Note \u2014 ' + learner.label);
    lines.push('Results: ' + count(learner.count, 'result') + (first ? (', ' + dateRange(first.date, learner.lastDate)) : ''));
    var list = Array.isArray(seriesList) ? seriesList : [];
    var measureLines = [];
    list.forEach(function (series) {
      var pts = Array.isArray(series && series.points) ? series.points : [];
      if (!pts.length) return;
      var firstPt = pts[0];
      var lastPt = pts[pts.length - 1];
      var latestTxt = formatSeriesPointValue(series, lastPt);
      if (!latestTxt) return;
      var line = '- ' + series.name + ': ' + latestTxt + (lastPt.date ? (' (' + lastPt.date + ')') : '');
      if (pts.length >= 2) {
        var firstTxt = formatSeriesPointValue(series, firstPt);
        if (firstTxt) line += ' \u00b7 ' + pts.length + ' points (start ' + firstTxt + ')';
      }
      measureLines.push(line);
    });
    if (measureLines.length) {
      lines.push('');
      lines.push('Measures & practice:');
      measureLines.forEach(function (l) { lines.push(l); });
    }
    var collected = collectLearnerNoteSupports(learner);
    var supports = collected.supports;
    var workedExUses = collected.workedExUses;
    var flagLines = collected.flagLines;
    if (supports.length) {
      lines.push('');
      lines.push('Supports noted: ' + supports.slice(0, 8).join(', '));
    }
    if (flagLines.length) {
      lines.push('');
      lines.push('Check notes / flags: ' + flagLines.slice(0, 5).join('; '));
    }
    // 2026-12-07 (round 5): the "Response to teaching" lines, as the Word report has them (the before-and-after
    // counts for each taught sound among them), cut to NOTE_TEACHING_LINES so the note stays a note.
    var teachLines = teachingLinesFor(learner, NOTE_TEACHING_LINES);
    if (teachLines.length) {
      lines.push('');
      lines.push('Response to teaching:');
      teachLines.forEach(function (l) { lines.push('- ' + l); });
    }
    var noteLang = String(($('f-report-lang') && $('f-report-lang').value) || '').trim().toLowerCase();
    var noteFam = noteLang && Object.prototype.hasOwnProperty.call(REPORT_FAMILY_PREVIEW, noteLang) ? REPORT_FAMILY_PREVIEW[noteLang] : null;
    if (noteFam) {
      lines.push('');
      lines.push(noteFam.heading);
      lines.push(noteFam.aboutLabel + noteFam.aboutText);
      lines.push(noteFam.celebrateText);
      if (noteFam.supportsLabel && (workedExUses > 0 || supports.length)) {
        var noteSupBits = [];
        if (workedExUses > 0 && noteFam.workedExampleNote) noteSupBits.push(noteFam.workedExampleNote);
        if (supports.length) noteSupBits.push(supports.slice(0, 5).join(', '));
        lines.push(noteFam.supportsLabel + noteSupBits.join(' \u00b7 '));
      }
    }
    lines.push('');
    lines.push('Code name only. Informal classroom progress data generated offline in this browser.');
    return lines.join('\n');
  }
  var NOTE_TEACHING_LINES = 14;
  // The sounds a student was taught in the files read, for the family message: the sounds only, in the order they
  // were taught, with no count and no verdict (a family message is not a score report). [] when there are none.
  function taughtSoundsFor(learner) {
    if (!learner || typeof reader.dynamicResponsivenessReport !== 'function') return [];
    var rep = reader.dynamicResponsivenessReport(learner.sessions);
    var seen = Object.create(null), out = [];
    ((rep && rep.taughtRows) || []).forEach(function (tr) {
      var sound = String((tr && tr.sound) || '').trim();
      if (!/^[a-z_]{1,12}$/i.test(sound) || seen[sound]) return;
      seen[sound] = true;
      // The three sounds whose file name is not how they are read aloud (as the Teacher script prints them).
      out.push(sound === 'oo_short' ? '/oo/ (as in book)' : sound === 'dh' ? '/th/ (as in this)' : sound === 'schwa' ? '/uh/' : '/' + sound + '/');
    });
    return out;
  }
  var FAMILY_LANG_SHORT = {
    es: 'Spanish', fr: 'French', zh: 'Chinese', ar: 'Arabic', vi: 'Vietnamese',
    pt: 'Portuguese', so: 'Somali', ht: 'Haitian Creole', sw: 'Swahili', fa: 'Farsi / Dari',
    ln: 'Lingala', rw: 'Kinyarwanda', rn: 'Kirundi', ps: 'Pashto',
    uk: 'Ukrainian', ru: 'Russian', hi: 'Hindi', bn: 'Bengali', ur: 'Urdu', ne: 'Nepali', ko: 'Korean', tl: 'Tagalog',
  };
  function learnerFamilyButtonLabel(code) {
    var c = String(code || '').trim().toLowerCase();
    return (c && own(FAMILY_LANG_SHORT, c)) ? ('Copy family message (' + FAMILY_LANG_SHORT[c] + ')') : 'Copy family message';
  }
  function syncLearnerFamilyButtonLabel() {
    var btn = $('copy-family-note');
    if (!btn) return;
    var code = String(($('f-report-lang') && $('f-report-lang').value) || '').trim().toLowerCase();
    btn.textContent = learnerFamilyButtonLabel(code);
    btn.setAttribute('data-family-lang', code || 'en');
  }
  function formatLearnerFamilyMessage(learner, seriesList, explicitLang) {
    if (!learner) return '';
    var code = String(explicitLang != null ? explicitLang : (($('f-report-lang') && $('f-report-lang').value) || '')).trim().toLowerCase();
    var pack = (code && Object.prototype.hasOwnProperty.call(REPORT_FAMILY_PREVIEW, code)) ? REPORT_FAMILY_PREVIEW[code] : null;
    var lines = [];
    if (pack) {
      lines.push(pack.heading + ' \u2014 ' + learner.label);
      lines.push(pack.aboutLabel + pack.aboutText);
    } else {
      lines.push('Family Summary \u2014 ' + learner.label);
      lines.push('What this shows: Recent classroom practice and brief progress checks. It is a snapshot to guide instruction and home support, not a grade or a label.');
    }
    var acts = [];
    (seriesList || []).slice(0, 5).forEach(function (series) {
      var pts = (series.points || []).filter(function (p) { return p && p.value != null; });
      if (!pts.length) return;
      var latest = pts[pts.length - 1];
      var valTxt = formatSeriesPointValue(series, latest);
      if (valTxt) acts.push('- ' + series.name + ': ' + valTxt + (latest.date ? ' (' + latest.date + ')' : ''));
    });
    if (acts.length) {
      lines.push('');
      lines = lines.concat(acts);
    }
    var collected = collectLearnerNoteSupports(learner);
    var supports = collected.supports;
    var workedExUses = collected.workedExUses;
    if (workedExUses > 0 || supports.length) {
      lines.push('');
      if (pack && pack.supportsLabel) {
        var bits = [];
        if (workedExUses > 0 && pack.workedExampleNote) bits.push(pack.workedExampleNote);
        if (supports.length) bits.push(supports.slice(0, 6).join(', '));
        lines.push(pack.supportsLabel + bits.join(' \u00b7 '));
      } else {
        var enBits = [];
        if (workedExUses > 0) enBits.push('Used step-by-step worked examples during practice (practice only, never on checks).');
        if (supports.length) enBits.push(supports.slice(0, 6).join(', '));
        lines.push('Study supports used during practice: ' + enBits.join(' \u00b7 '));
      }
    }
    // 2026-12-07 (round 5): the sounds that got a short teaching moment. English message only: the other
    // languages' messages are reviewed texts, and this line has no reviewed translation.
    var taughtSounds = pack ? [] : taughtSoundsFor(learner);
    if (taughtSounds.length) {
      lines.push('');
      lines.push((taughtSounds.length === 1 ? 'A sound we practiced with a short teaching moment: ' : 'Sounds we practiced with a short teaching moment: ')
        + taughtSounds.slice(0, 6).join(', ') + '. You can listen for ' + (taughtSounds.length === 1 ? 'this sound' : 'these sounds') + ' in words together at home.');
    }
    // 2026-12-13 (Wave 19): English-only warm home carryover lines for Vocabulary, Decoding/Spelling, and Quick Naming
    // practice teaching moments (never added to reviewed non-English translations, and no technical counts/verdicts).
    if (!pack) {
      var famVocWords = [];
      var famSeenW = Object.create(null);
      if (typeof reader.vocabTeachingResponsiveness === 'function') {
        var famVocRep = reader.vocabTeachingResponsiveness(learner.sessions);
        if (famVocRep && famVocRep.hasData && Array.isArray(famVocRep.taughtWords)) {
          famVocRep.taughtWords.forEach(function (tw) {
            var wStr = String((tw && tw.word) || '').trim();
            var low = wStr.toLowerCase();
            if (!wStr || famSeenW[low] || famVocWords.length >= 6) return;
            famSeenW[low] = true;
            famVocWords.push(wStr);
          });
        }
      }
      if (famVocWords.length) {
        lines.push('');
        lines.push((famVocWords.length === 1 ? 'A word we practiced with a short teaching moment: ' : 'Words we practiced with a short teaching moment: ')
          + famVocWords.join(', ') + '. You can talk about what ' + (famVocWords.length === 1 ? 'this word means' : 'these words mean') + ' together at home.');
      }
      var famScafWords = [];
      if (typeof reader.literacyScaffoldReport === 'function') {
        var famScRep = reader.literacyScaffoldReport(learner.sessions);
        if (famScRep && famScRep.hasData && Array.isArray(famScRep.wordsToReteach)) {
          famScRep.wordsToReteach.forEach(function (w) {
            var wStr = String(w || '').trim();
            var low = wStr.toLowerCase();
            if (!wStr || famSeenW[low] || famScafWords.length >= 6) return;
            famSeenW[low] = true;
            famScafWords.push(wStr);
          });
        }
      }
      if (famScafWords.length) {
        lines.push('');
        lines.push((famScafWords.length === 1 ? 'A reading and spelling word we practiced step by step: ' : 'Reading and spelling words we practiced step by step: ')
          + famScafWords.join(', ') + '. You can read ' + (famScafWords.length === 1 ? 'it' : 'them') + ' aloud together at home.');
      }
      var famQnSyms = [];
      if (typeof reader.quickNamingRehearsalReport === 'function') {
        var famQnRep = reader.quickNamingRehearsalReport(learner.sessions);
        if (famQnRep && famQnRep.hasData && Array.isArray(famQnRep.newSymbols)) {
          famQnRep.newSymbols.forEach(function (ns) {
            var sym = String((ns && ns.symbol) || '').trim();
            if (!sym || famQnSyms.indexOf(sym) >= 0 || famQnSyms.length >= 6) return;
            famQnSyms.push(sym);
          });
        }
      }
      if (famQnSyms.length) {
        lines.push('');
        lines.push((famQnSyms.length === 1 ? 'A letter or number we practiced together: ' : 'Letters or numbers we practiced together: ')
          + famQnSyms.join(', ') + '. You can spot and name ' + (famQnSyms.length === 1 ? 'it' : 'them') + ' aloud together at home.');
      }
    }
    lines.push('');
    lines.push(pack ? pack.celebrateText : 'Celebrate effort, patience, and every steady step forward at home.');
    lines.push('');
    lines.push('Code name only. Informal classroom progress update generated offline in this browser.');
    return lines.join('\n');
  }
  function drawLearnerCopyBar(body, learner, seriesList) {
    if (!body || !learner) return;
    var bar = el('div', 'group-copy-bar no-print');
    bar.id = 'learner-copy-bar';
    var btn = button('btn btn-small', 'Copy student note');
    btn.id = 'copy-learner-summary';
    btn.setAttribute('data-copy-learner-summary', '1');
    var famCodeNow = String(($('f-report-lang') && $('f-report-lang').value) || '').trim().toLowerCase();
    var famBtn = button('btn btn-small', learnerFamilyButtonLabel(famCodeNow));
    famBtn.id = 'copy-family-note';
    famBtn.setAttribute('data-copy-family-note', '1');
    famBtn.setAttribute('data-family-lang', famCodeNow || 'en');
    var saidSpan = el('span', 'hint', '');
    saidSpan.id = 'copy-learner-said';
    saidSpan.setAttribute('role', 'status');
    saidSpan.hidden = true;
    var box = el('div', 'copy-summary-wrap');
    box.id = 'copy-learner-box';
    box.hidden = true;
    add(bar, btn, famBtn, saidSpan, box);
    var copyViaBar = function (targetBtn, restoreLabel, text, doneMsg, rtlDir) {
      if (!text) return;
      var manual = function () {
        box.textContent = '';
        var area = el('textarea', 'copy-summary-box');
        area.readOnly = true;
        area.rows = 8;
        if (rtlDir) area.setAttribute('dir', 'rtl');
        area.setAttribute('aria-label', 'Student progress note text');
        area.value = text;
        box.appendChild(area);
        box.hidden = false;
        saidSpan.textContent = 'This browser did not let the page copy. Select all of the text below and copy it.';
        saidSpan.hidden = false;
        area.focus();
        area.select();
        say(saidSpan.textContent);
      };
      var onCopied = function () {
        box.hidden = true;
        targetBtn.textContent = 'Copied';
        window.setTimeout(function () { targetBtn.textContent = restoreLabel(); }, 2000);
        saidSpan.textContent = doneMsg;
        saidSpan.hidden = false;
        say(saidSpan.textContent);
      };
      var execFallback = function () {
        var prevFocus = doc && doc.activeElement;
        var ta = null;
        var ok = false;
        try {
          if (doc && doc.body && typeof doc.execCommand === 'function') {
            ta = doc.createElement('textarea');
            ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
            doc.body.appendChild(ta); ta.focus(); ta.select();
            ok = doc.execCommand('copy');
          }
        } catch (_) {
        } finally {
          if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
          try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
        }
        if (ok) { onCopied(); return; }
        manual();
      };
      try {
        if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
          window.navigator.clipboard.writeText(text).then(onCopied, execFallback);
        } else {
          execFallback();
        }
      } catch (_) { execFallback(); }
    };
    btn.addEventListener('click', function () {
      copyViaBar(
        btn,
        function () { return 'Copy student note'; },
        formatLearnerProgressNote(learner, seriesList),
        'Copied student progress note for ' + learner.label + '.',
        false
      );
    });
    famBtn.addEventListener('click', function () {
      var curCode = String(($('f-report-lang') && $('f-report-lang').value) || '').trim().toLowerCase();
      var isRtl = curCode === 'ar' || curCode === 'fa' || curCode === 'ps' || curCode === 'ur';
      var langLabel = (curCode && own(FAMILY_LANG_SHORT, curCode)) ? (' (' + FAMILY_LANG_SHORT[curCode] + ')') : '';
      copyViaBar(
        famBtn,
        function () {
          var liveCode = String(($('f-report-lang') && $('f-report-lang').value) || '').trim().toLowerCase();
          return learnerFamilyButtonLabel(liveCode);
        },
        formatLearnerFamilyMessage(learner, seriesList, curCode),
        'Copied family message' + langLabel + ' for ' + learner.label + '.',
        isRtl
      );
    });
    add(body, bar);
  }
  // 2026-12-07: the saved adult observation for one student ({ responsiveness, effort, carryover }, any of them), for
  // the card and for the exports. It was saved with the results but written into no export.
  function adultRatingFor(lKey) {
    if (!state.adultRatings || !lKey) return {};
    if (own(state.adultRatings, lKey)) return state.adultRatings[lKey] || {};
    var rKeys = Object.keys(state.adultRatings);
    for (var ri = 0; ri < rKeys.length; ri++) {
      if (canonKey(rKeys[ri]) === lKey) return state.adultRatings[rKeys[ri]] || {};
    }
    return {};
  }
  // A student's name as part of a file name: letters, digits, _ and -, at most 40.
  function fileSafeName(value, fallback) {
    var s = String(value || '').trim(), out = '';
    try { out = s.normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}_-]+/gu, '-'); } catch (_) { out = s.replace(/[^a-zA-Z0-9_-]+/g, '-'); }
    out = out.replace(/^-+|-+$/g, '').slice(0, 40);
    return out && !/^[_-]+$/.test(out) ? out : fallback;
  }
  // The "Response to teaching" lines for one student, as plain text for the Word export and the copies: the headline,
  // the counts, one line per taught sound (per session when there is more than one), the sounds missed but not taught,
  // and the saved adult observation. [] when the student has no file that gives help.
  // 2026-12-07 (round 4): under each taught sound's line, its before-and-after line (one for each session that taught
  // it), then the note that says what the two counts are, and the "Which help came before a right answer" lines, in
  // the words of the card. max: the most lines to give back. When there are more, the last two are a pointer to the
  // page and the disclaimer, so the disclaimer is never the line that is cut.
  var TEACHING_LINES_MAX = 40;
  function teachingLinesFor(learner, max) {
    var out = [];
    if (!learner) return out;
    var rep = typeof reader.dynamicResponsivenessReport === 'function' ? reader.dynamicResponsivenessReport(learner.sessions) : null;
    var hasTeaching = !!(rep && rep.taughtRows && rep.taughtRows.length);
    var hasDyn = !!(rep && (hasTeaching || rep.alsoMissedLine));
    var ratingLines = typeof reader.adultRatingLines === 'function' ? reader.adultRatingLines(adultRatingFor(learner.key)) : [];
    var vocRep = typeof reader.vocabTeachingResponsiveness === 'function' ? reader.vocabTeachingResponsiveness(learner.sessions) : null;
    var scRep = typeof reader.literacyScaffoldReport === 'function' ? reader.literacyScaffoldReport(learner.sessions) : null;
    var qnRep = typeof reader.quickNamingRehearsalReport === 'function' ? reader.quickNamingRehearsalReport(learner.sessions) : null;
    var compGuide = (typeof reader.readAlongComprehensionReport === 'function' && typeof reader.readAlongComprehensionGuide === 'function')
      ? reader.readAlongComprehensionGuide(reader.readAlongComprehensionReport(learner.sessions, state.openMarks))
      : null;
    var secRep = typeof reader.secondaryLiteracyReport === 'function' ? reader.secondaryLiteracyReport(learner.sessions, learner.label) : null;
    var hasLitDi = !!((vocRep && vocRep.hasData) || (scRep && scRep.hasData) || (qnRep && qnRep.hasData) || (compGuide && compGuide.hasData) || (secRep && secRep.hasData));
    if (!hasDyn && !hasLitDi && !(rep && ratingLines.length)) return out;
    if (rep && (hasDyn || ratingLines.length)) {
      if (rep.modeLine) out.push(rep.modeLine);
      if (rep.description) out.push(rep.description);
      if (rep.summaryLine) out.push(rep.summaryLine);
      (rep.taughtRows || []).forEach(function (tr) {
        var entries = Array.isArray(tr.sessions) ? tr.sessions : [];
        if (entries.length <= 1) {
          out.push(tr.lineText || ('/' + tr.sound + '/'));
          if (tr.beforeAfterText) out.push('/' + tr.sound + '/ before and after: ' + tr.beforeAfterText);
          return;
        }
        entries.forEach(function (entry) {
          var when = entry.date ? showDate(entry.date, true) : (entry.whenText || 'date not saved');
          out.push('/' + tr.sound + '/, ' + when + ': ' + (entry.lineText || ''));
          if (entry.beforeAfterText) out.push('/' + tr.sound + '/ before and after, ' + when + ': ' + entry.beforeAfterText);
        });
      });
      if (rep.beforeAfterNote) out.push(rep.beforeAfterNote);
      if (rep.historyNote) out.push(rep.historyNote);
      if (rep.wordsNote) out.push(rep.wordsNote);
      if (rep.alsoMissedLine) out.push(rep.alsoMissedLine);
      (Array.isArray(rep.helpBlockLines) ? rep.helpBlockLines : []).forEach(function (line) { out.push(line); });
    }
    // 2026-12-13 (Wave 17): Include vocabulary teaching, decoding/spelling scaffolds, quick naming incremental
    // rehearsal, and read-along comprehension focus in Word Progress Reports and copied student notes.
    if (vocRep && vocRep.hasData) {
      if (vocRep.summaryLine) out.push('Vocabulary teaching: ' + vocRep.summaryLine);
      if (Array.isArray(vocRep.wordsNeedReteach) && vocRep.wordsNeedReteach.length) {
        out.push('Vocabulary words to reteach live: ' + vocRep.wordsNeedReteach.slice(0, 8).join(', ') + '.');
      }
    }
    if (scRep && scRep.hasData) {
      if (scRep.summaryLine) out.push('Decoding & spelling scaffolds: ' + scRep.summaryLine);
      if (Array.isArray(scRep.wordsToReteach) && scRep.wordsToReteach.length) {
        out.push('Decoding & spelling words to reteach: ' + scRep.wordsToReteach.slice(0, 8).join(', ') + '.');
      }
    }
    if (qnRep && qnRep.hasData) {
      if (qnRep.summaryLine) out.push('Quick Naming rehearsal: ' + qnRep.summaryLine);
      if (Array.isArray(qnRep.symbolsToRehearse) && qnRep.symbolsToRehearse.length) {
        out.push('Quick Naming symbols to rehearse: ' + qnRep.symbolsToRehearse.slice(0, 8).join(', ') + '.');
      }
    }
    if (compGuide && compGuide.hasData && compGuide.summaryLine) {
      out.push('Read-Along comprehension focus: ' + compGuide.summaryLine);
    }
    if (secRep && secRep.hasData) {
      if (secRep.summaryLine) out.push('Grades 6-12 literacy strands: ' + secRep.summaryLine);
      if (secRep.supports && secRep.supports.length) {
        out.push('Supports observed: ' + secRep.supports.slice(0, 6).map(function (s) { return s.label + ' (' + s.count + ')'; }).join(', ') + '.');
      }
    }
    ratingLines.forEach(function (r) { out.push('Adult observation. ' + r.question + ' ' + r.answer + '.'); });
    var disclaimerText = (rep && (hasDyn || ratingLines.length) && rep.disclaimer)
      ? rep.disclaimer
      : (hasLitDi ? 'Classroom practice counts only across these loaded files; not a standardized score. Use with other classroom evidence.' : '');
    if (out.length && disclaimerText) {
      var most = Number(max) > 2 ? Math.floor(Number(max)) : 0;
      if (most && out.length + 1 > most) {
        out = out.slice(0, most - 2);
        out.push('More lines are on the results page, on this student\'s Response to teaching card.');
      }
      out.push(disclaimerText);
    }
    return out;
  }
  function drawLearner() {
    clearOnePagePrint();
    var body = $('learner-body');
    body.textContent = '';
    hideSummaryBox();
    var learner = learnerNamed(state.learner);
    if (!learner) return;
    var first = learner.sessions.filter(function (s) { return s.date; })[0];
    add(body, add(el('p', 'learner-line'), el('strong', '', learner.label), doc.createTextNode('. ' + count(learner.count, 'result') + (first ? ', ' + dateRange(first.date, learner.lastDate) : '') + '.')));
    if (learner.labels.length > 1) add(body, el('p', 'hint', 'Written in the files as: ' + learner.labels.join(', ') + '.'));
    addTicketReview(body, [learner]);
    var learnerWavesCard = renderLiteracyWavesCard([learner], 'learner');
    if (learnerWavesCard) add(body, learnerWavesCard);
    var measures = el('div', 'measures');
    redraws = [];
    var seriesList = reader.learnerSeries(learner, model);
    // 2026-11-17: a check that has only paper scores (typed under a name no results file has) gets a card of its own.
    var have = Object.create(null);
    seriesList.forEach(function (series) { have[series.key] = true; });
    state.paper.forEach(function (p) {
      if (canonKey(p.learner) !== learner.key || have[p.measure]) return;
      have[p.measure] = true;
      seriesList.push({ key: p.measure, kind: 'paper', name: p.name, unitName: '', percent: false, points: [], dates: 0, formKey: '' });
    });
    seriesList.forEach(function (series, i) { measures.appendChild(drawMeasure(learner, series, i + 1)); });
    drawLearnerCopyBar(body, learner, seriesList);
    if (window.AlloPlaafp) window.AlloPlaafp.mount(body, {
      reader: reader, sessions: learner.sessions, openMarks: state.openMarks,
      ordinal: model.learners.indexOf(learner) + 1, sample: !!state.sample
    });
    // Section 3 + Dynamic Practice Responsiveness Summary (Ranks 2 & 6):
    // Placed right at the top of dynamic results so the non-overselling disclaimer and plain
    // qualitative response summary appear before any charts or tables.
    var dynRep = typeof reader.dynamicResponsivenessReport === 'function' ? reader.dynamicResponsivenessReport(learner.sessions) : null;
    if (dynRep) {
      var dynSec = el('section', 'dynamic-summary-card');
      dynSec.setAttribute('data-dynamic-summary', '1');
      dynSec.setAttribute('aria-labelledby', 'dynamic-summary-title');
      var dynTitle = el('h4', 'learner-sub dynamic-summary-title', 'Response to teaching');
      dynTitle.id = 'dynamic-summary-title';
      add(dynSec, dynTitle);
      var disc = el('p', 'dynamic-disclaimer', dynRep.disclaimer);
      disc.setAttribute('data-dynamic-disclaimer', '1');
      add(dynSec, disc);
      // 2026-12-07: which help the file gave (Guided practice and Choose myself files teach too, and get this card).
      if (dynRep.modeLine) {
        var modeEl = el('p', 'hint dynamic-mode-line', dynRep.modeLine);
        modeEl.setAttribute('data-dynamic-mode', '1');
        add(dynSec, modeEl);
      }
      // The headline names each taught sound by what its follow-up items showed (Held, Partly, Not yet).
      var descEl = el('p', 'dynamic-desc', dynRep.description);
      descEl.setAttribute('data-dynamic-desc', '1');
      add(dynSec, descEl);
      if (dynRep.summaryLine) {
        var sumLineEl = el('p', 'dynamic-line', dynRep.summaryLine);
        sumLineEl.setAttribute('data-dynamic-line', '1');
        add(dynSec, sumLineEl);
      }
      if (dynRep.fadingLine) {
        var fadeLineEl = el('p', 'dynamic-line dynamic-fading-line', dynRep.fadingLine);
        fadeLineEl.setAttribute('data-dynamic-fading', '1');
        add(dynSec, fadeLineEl);
      }
      if (dynRep.taughtRows && dynRep.taughtRows.length && dynRep.outcomeLegend) {
        var legendEl = el('p', 'hint dynamic-legend', dynRep.outcomeLegend + (dynRep.latestNote ? ' ' + dynRep.latestNote : ''));
        legendEl.setAttribute('data-dynamic-legend', '1');
        add(dynSec, legendEl);
      }
      var partBits = [];
      var followCount = (dynRep.parts.posttest || 0) + (dynRep.parts.transfer || 0);
      if (dynRep.parts.pretest) partBits.push('Packet items: ' + dynRep.parts.pretest);
      if (dynRep.parts.teaching) partBits.push('Teaching moments: ' + dynRep.parts.teaching);
      if (followCount) partBits.push('Follow-up items: ' + followCount);
      if (partBits.length) {
        var partsStrip = el('ul', 'dynamic-parts-strip');
        partsStrip.setAttribute('data-dynamic-parts', '1');
        partBits.forEach(function (label) { add(partsStrip, el('li', 'dynamic-part-pill', label)); });
        add(dynSec, partsStrip);
      }
      if (dynRep.taughtRows && dynRep.taughtRows.length) {
        var trBox = el('div', 'dynamic-transfer-box');
        trBox.setAttribute('data-transfer-rows', '1');
        add(trBox, el('h5', 'dynamic-sub', 'Taught sounds and follow-up items'));
        var trUl = el('ul', 'dynamic-transfer-list');
        var historyYears = Object.create(null), multiYear = false;
        dynRep.taughtRows.forEach(function (tr) { (tr.sessions || []).forEach(function (e) { if (e.date) historyYears[e.date.slice(0, 4)] = true; }); });
        multiYear = Object.keys(historyYears).length > 1;
        dynRep.taughtRows.forEach(function (tr) {
          var li = el('li', 'dynamic-transfer-row');
          li.setAttribute('data-taught-sound', tr.sound);
          // 2026-12-07: one line per taught sound: how often it was taught, its follow-up items right alone, the
          // follow-up words by kind (a made-up word is called one), where the miss happened when the follow-up items
          // checked another activity, and a mark when the file stopped and asked for an adult.
          var entries = Array.isArray(tr.sessions) ? tr.sessions : [];
          if (tr.outcome) li.setAttribute('data-outcome', tr.outcome);
          var mainLine = el('p', 'dynamic-transfer-main');
          add(mainLine, el('strong', 'dynamic-sound', '/' + tr.sound + '/'));
          if (tr.outcomeLabel) add(mainLine, doc.createTextNode(' '), el('span', 'dynamic-outcome dynamic-outcome-' + tr.outcome, tr.outcomeLabel));
          if (tr.needsAdult) {
            var adultMark = el('span', 'dynamic-adult-flag', 'Teach this one with an adult');
            adultMark.setAttribute('data-needs-adult', '1');
            add(mainLine, doc.createTextNode(' '), adultMark);
          }
          add(li, mainLine);
          if (entries.length === 1) {
            add(li, el('p', 'dynamic-transfer-line', entries[0].detailText || entries[0].lineText || ''));
            // Round 4: the two counts for this sound, side by side: before its first teaching moment, and after.
            if (entries[0].beforeAfterText) {
              var beforeAfterEl = el('p', 'dynamic-transfer-line dynamic-before-after', entries[0].beforeAfterText);
              beforeAfterEl.setAttribute('data-before-after', '1');
              add(li, beforeAfterEl);
            }
          } else if (entries.length > 1) {
            // Over time (round 3): one table row for each session, dated sessions in date order and then the ones
            // with no saved date. The date is the one the result saved; a missing one is said, never filled in.
            // Round 4: a session that taught the sound says its own two counts under its result. Sessions are
            // never added up into one pair.
            var historyRows = entries.map(function (entry) {
              var whenCell = entry.date ? showDate(entry.date, !multiYear) : (entry.whenText || 'date not saved');
              var detail = [entry.wordsText ? entry.wordsText + '.' : '', entry.fromText || ''].filter(Boolean).join(' ');
              var under = [detail, entry.beforeAfterText || ''].filter(Boolean);
              return [whenCell, entry.taughtHow || entry.taughtText || '', entry.rightText || (entry.total ? entry.right + ' of ' + entry.total : ''),
                under.length ? [entry.resultLabel || ''].concat(under) : (entry.resultLabel || '')];
            });
            var historyTable = plainTable('/' + tr.sound + '/ over time, one row for each session', ['Date', 'How it was taught', 'Right alone', 'Result'], historyRows, 'measure');
            historyTable.className += ' dynamic-history';
            historyTable.setAttribute('data-sound-history', tr.sound);
            add(li, historyTable);
          } else {
            add(li, el('p', 'dynamic-transfer-line', tr.rowText || ''));
          }
          if (tr.sinceText) add(li, el('p', 'hint dynamic-since', tr.sinceText));
          var metaBits = [];
          if (entries.length <= 1 && tr.transferSpeed != null) {
            metaBits.push('First right alone: ' + tr.transferSpeed + (tr.transferSpeed === 1 ? ' item after teaching' : ' items after teaching'));
          }
          if (tr.supportsUsed && tr.supportsUsed.length) {
            metaBits.push('Supports used: ' + tr.supportsUsed.join(' \u2192 '));
          }
          if (metaBits.length) add(li, el('p', 'hint dynamic-transfer-meta', metaBits.join(' \u00b7 ') + '.'));
          add(trUl, li);
        });
        add(trBox, trUl);
        // Round 4: what "Before teaching" and "After teaching" count, said once under the list.
        if (dynRep.beforeAfterNote) {
          var beforeAfterNoteEl = el('p', 'hint dynamic-history-note', dynRep.beforeAfterNote);
          beforeAfterNoteEl.setAttribute('data-before-after-note', '1');
          add(trBox, beforeAfterNoteEl);
        }
        if (dynRep.historyNote) {
          var historyNoteEl = el('p', 'hint dynamic-history-note', dynRep.historyNote);
          historyNoteEl.setAttribute('data-history-note', '1');
          add(trBox, historyNoteEl);
        }
        if (dynRep.wordsNote) {
          var wordsNoteEl = el('p', 'hint dynamic-history-note', dynRep.wordsNote);
          wordsNoteEl.setAttribute('data-words-note', '1');
          add(trBox, wordsNoteEl);
        }
        add(dynSec, trBox);
      }
      // 2026-12-07: a sound that was missed but not taught is named (Test, teach, retest teaches the two most missed).
      if (dynRep.alsoMissedLine) {
        var alsoEl = el('p', 'dynamic-also-missed', dynRep.alsoMissedLine);
        alsoEl.setAttribute('data-also-missed', '1');
        add(dynSec, alsoEl);
      }
      if (dynRep.soundsToWorkOn && dynRep.soundsToWorkOn.length) {
        var workBox = el('div', 'dynamic-workon-box');
        workBox.setAttribute('data-sounds-to-work-on', '1');
        add(workBox, el('h5', 'dynamic-sub', 'Sounds to work on'));
        add(workBox, el('p', 'hint dynamic-workon-hint', 'Sounds whose follow-up items were not all right alone. The Teacher script is a Direct Instruction script: I do, we do, you do.'));
        var workUl = el('ul', 'dynamic-workon-list');
        dynRep.soundsToWorkOn.forEach(function (sw) {
          var pickedStr = sw.picked && sw.picked.length
            ? ' Picked instead: ' + sw.picked.map(function (p) { return '/' + p.sound + '/ ' + (p.times === 1 ? 'once' : p.times + ' times'); }).join(', ') + '.'
            : '';
          var li = el('li', 'dynamic-workon-item');
          li.setAttribute('data-work-sound', sw.sound);
          add(li, el('span', 'dynamic-workon-text', (sw.text || ('/' + sw.sound + '/.')) + pickedStr));
          if (sw.sinceText) add(li, el('span', 'hint dynamic-workon-since', sw.sinceText));
          // The next step for this sound, carried into the maker: the sound, Dynamic practice, the session's format when
          // known, the sound picked instead, the activity where it was missed, and for the second link the Teacher script.
          // The reader builds and encodes the link; an older reader gives the sound and the help mode only.
          // Round 6: when this student's results name exactly one sound-bridge language, the link carries it (l1=<code>),
          // so the maker turns that sound bridge on. No language, or two different ones: the link is as it was.
          var canLink = typeof reader.dynamicMakerLink === 'function';
          var bridgeL1 = canLink && typeof reader.soundBridgeOf === 'function' ? reader.soundBridgeOf(learner.sessions) : '';
          var makeHref = canLink ? reader.dynamicMakerLink(sw, bridgeL1 ? { l1: bridgeL1 } : undefined) : 'packets-make.html#sound=' + encodeURIComponent(sw.sound) + '&help=dynamic';
          var scriptHref = canLink ? reader.dynamicMakerLink(sw, bridgeL1 ? { script: true, l1: bridgeL1 } : { script: true }) : '';
          var linkRow = el('span', 'dynamic-workon-links no-print');
          if (makeHref) {
            var goLink = navButton('Practice /' + sw.sound + '/ (Dynamic check)', makeHref);
            goLink.className += ' dynamic-practice-link';
            goLink.setAttribute('data-practice-sound', sw.sound);
            add(linkRow, goLink);
          }
          if (scriptHref) {
            var scriptLink = navButton('Teacher script for /' + sw.sound + '/', scriptHref);
            scriptLink.className += ' dynamic-script-link';
            scriptLink.setAttribute('data-script-sound', sw.sound);
            add(linkRow, scriptLink);
          }
          var topPicked = sw.picked && sw.picked.length && sw.picked[0] && sw.picked[0].sound ? String(sw.picked[0].sound) : '';
          var teachHref = 'packets-make.html#sound=' + encodeURIComponent(sw.sound)
            + (topPicked ? '&confused=' + encodeURIComponent(topPicked) : '')
            + (bridgeL1 ? '&l1=' + encodeURIComponent(bridgeL1) : '')
            + '&teach=1';
          var teachLink = navButton('Teach /' + sw.sound + '/ now', teachHref);
          teachLink.className += ' dynamic-teach-link';
          teachLink.setAttribute('data-teach-sound', sw.sound);
          add(linkRow, teachLink);
          if (linkRow.firstChild) add(li, linkRow);
          add(workUl, li);
        });
        add(workBox, workUl);
        add(dynSec, workBox);
      }
      // Round 4: which help came before a right answer. A heading, a list with one line for each help that was
      // shown (how many times, and how many times the very next try was right), a list for the kinds of teaching,
      // and a note that says what the counts cannot show. Words and numbers only: nothing is said by color.
      if (dynRep.helpBlock) {
        var helpBlock = dynRep.helpBlock;
        var helpBox = el('div', 'dynamic-workon-box dynamic-help-box');
        helpBox.setAttribute('data-help-block', '1');
        helpBox.setAttribute('role', 'group');
        var helpTitle = el('h5', 'dynamic-sub', helpBlock.title);
        helpTitle.id = 'dynamic-help-title';
        helpBox.setAttribute('aria-labelledby', 'dynamic-help-title');
        add(helpBox, helpTitle);
        if (helpBlock.lead) add(helpBox, el('p', 'hint dynamic-workon-hint', helpBlock.lead));
        if (helpBlock.steps && helpBlock.steps.length) {
          var helpStepsUl = el('ul', 'dynamic-workon-list');
          helpStepsUl.setAttribute('data-help-steps', '1');
          helpBlock.steps.forEach(function (line) { add(helpStepsUl, el('li', '', line)); });
          add(helpBox, helpStepsUl);
        }
        if (helpBlock.teaching && helpBlock.teaching.length) {
          var teachKindsLead = el('p', 'dynamic-transfer-line', helpBlock.teachingLead || '');
          teachKindsLead.id = 'dynamic-help-teaching-lead';
          var teachKindsUl = el('ul', 'dynamic-workon-list');
          teachKindsUl.setAttribute('data-teaching-kinds', '1');
          teachKindsUl.setAttribute('aria-labelledby', 'dynamic-help-teaching-lead');
          helpBlock.teaching.forEach(function (line) { add(teachKindsUl, el('li', '', line)); });
          add(helpBox, teachKindsLead, teachKindsUl);
        }
        if (helpBlock.note) {
          var helpNoteEl = el('p', 'hint dynamic-history-note', helpBlock.note);
          helpNoteEl.setAttribute('data-help-note', '1');
          add(helpBox, helpNoteEl);
        }
        add(dynSec, helpBox);
      }
      // Information only, apart from the headline: where in the list the help steps fell.
      if (dynRep.helpsLine) {
        var helpsEl = el('p', 'hint dynamic-helps-line', dynRep.helpsLine);
        helpsEl.setAttribute('data-dynamic-helps', '1');
        add(dynSec, helpsEl);
      }
      // The teaching data as a file (one row per taught sound per session), with the saved adult observation.
      if (typeof reader.dynamicTeachingCsv === 'function' && ((dynRep.taughtRows && dynRep.taughtRows.length) || (dynRep.missedNotTaught && dynRep.missedNotTaught.length))) {
        var teachCsvBtn = button('btn btn-small no-print', 'Download teaching CSV');
        teachCsvBtn.setAttribute('data-teaching-csv', '');
        teachCsvBtn.addEventListener('click', function () {
          var ratingNow = adultRatingFor(learner.key);
          var teachCsvText = reader.dynamicTeachingCsv(learner.sessions, learner.label, ratingNow);
          saveFile('response-to-teaching__' + fileSafeName(learner.label, 'student') + '.csv', teachCsvText, 'text/csv;charset=utf-8');
        });
        add(dynSec, add(el('p', 'row no-print'), teachCsvBtn));
      }
      // Optional, skippable 3-question adult observation rating (zero setup required).
      var readAdultRating = function (lKey) {
        if (!state.adultRatings) return {};
        if (own(state.adultRatings, lKey)) return state.adultRatings[lKey] || {};
        var rKeys = Object.keys(state.adultRatings);
        for (var ri = 0; ri < rKeys.length; ri++) {
          if (canonKey(rKeys[ri]) === lKey) return state.adultRatings[rKeys[ri]] || {};
        }
        return {};
      };
      var savedRating = readAdultRating(learner.key);
      var hasAnyRating = !!(savedRating.responsiveness || savedRating.effort || savedRating.carryover);
      var modFold = el('details', 'modifiability-fold');
      modFold.setAttribute('data-modifiability-rating', '1');
      if (hasAnyRating || modFoldOpenKey === learner.key) modFold.open = true;
      modFold.addEventListener('toggle', function () {
        modFoldOpenKey = modFold.open ? learner.key : '';
      });
      add(modFold, el('summary', '', 'Optional adult observation (3 quick questions, skippable)' + (hasAnyRating ? ' \u2014 saved' : '')));
      var modBody = el('div', 'modifiability-body');
      add(modBody, el('p', 'hint', 'Only for an adult who watched the session. Leave blank to skip. Kept on this device only.'));
      var ratingQuestions = [
        { field: 'responsiveness', label: 'How responsive was the student during teaching?', opts: [['quick', 'Quick to respond'], ['coached', 'Responded with coaching'], ['hard', 'Needed full modeling']] },
        { field: 'effort', label: 'How much teaching effort did it take?', opts: [['low', 'Low effort'], ['moderate', 'Moderate effort'], ['high', 'High effort']] },
        { field: 'carryover', label: 'Did the student use what was taught on later items?', opts: [['right_away', 'Used right away'], ['with_reminder', 'Used with a reminder'], ['not_yet', 'Not yet']] },
      ];
      ratingQuestions.forEach(function (q) {
        var row = el('div', 'modifiability-row');
        row.setAttribute('data-mod-field', q.field);
        add(row, el('p', 'modifiability-q', q.label));
        var grp = el('div', 'modifiability-opts');
        grp.setAttribute('role', 'group');
        grp.setAttribute('aria-label', q.label);
        q.opts.forEach(function (pair) {
          var on = savedRating[q.field] === pair[0];
          var b = button('btn btn-small' + (on ? ' is-on' : ''), pair[1]);
          b.setAttribute('data-mod-val', pair[0]);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          b.addEventListener('click', function () {
            if (!state.adultRatings) state.adultRatings = Object.create(null);
            var cur = Object.assign({}, readAdultRating(learner.key));
            Object.keys(state.adultRatings).forEach(function (rk) {
              if (rk !== learner.key && canonKey(rk) === learner.key) delete state.adultRatings[rk];
            });
            var cleared = cur[q.field] === pair[0];
            if (cleared) delete cur[q.field];
            else cur[q.field] = pair[0];
            if (Object.keys(cur).length) state.adultRatings[learner.key] = cur;
            else delete state.adultRatings[learner.key];
            modFoldOpenKey = learner.key;
            markEdited();
            persist();
            offerSave();
            drawLearner();
            var nextBtn = body.querySelector('[data-mod-field="' + q.field + '"] [data-mod-val="' + pair[0] + '"]');
            if (nextBtn && typeof nextBtn.focus === 'function') {
              try { nextBtn.focus({ preventScroll: true }); } catch (_) { try { nextBtn.focus(); } catch (_) {} }
            }
            say(cleared ? ('Cleared observation: ' + pair[1] + '.') : ('Saved observation: ' + pair[1] + '.'));
          });
          grp.appendChild(b);
        });
        add(row, grp);
        add(modBody, row);
      });
      add(modFold, modBody);
      add(dynSec, modFold);
      add(body, dynSec);
    }
    add(body, measures);
    // Section 3: "Help needed" view for sound skills help-ladder items (counts/averages from this student's own answers only).
    if (typeof reader.helpNeededReport === 'function') {
      var helpReport = reader.helpNeededReport(learner.sessions);
      if (helpReport && helpReport.skills.length) {
        var helpSec = el('section', 'help-needed-section');
        helpSec.setAttribute('data-help-needed', '');
        add(helpSec, el('h4', 'learner-sub', 'Help needed'));
        if (!dynRep && reader.DYNAMIC_DISCLAIMER) {
          var helpDisc = el('p', 'dynamic-disclaimer', reader.DYNAMIC_DISCLAIMER);
          helpDisc.setAttribute('data-dynamic-disclaimer', '1');
          add(helpSec, helpDisc);
        }
        add(helpSec, el('p', 'hint', 'Counts and averages from this student\'s own answers only. Not compared with any published score.'));
        var skillRows = helpReport.skills.map(function (sk) {
          return [sk.name, String(sk.items), sk.rightNoHelp + ' of ' + sk.items + ' (' + sk.pctNoHelp + '%)', String(sk.avgHelpLevel), sk.summaryLine];
        });
        add(helpSec, plainTable('Help needed by skill', ['Skill', 'Items', 'Right with no help', 'Avg help level', 'Summary'], skillRows, ''));
        helpReport.skills.forEach(function (sk) {
          if (sk.uncheckedWords.length) {
            add(helpSec, el('p', 'hint', sk.name + ' — words using dictionary sounds not checked by teacher: ' + sk.uncheckedWords.join(', ') + '.'));
          }
          if (sk.series.length >= 2) {
            var chartWrap = el('div', 'help-chart-wrap');
            var W = 440, H = 160, padL = 38, padR = 38, padT = 18, padB = 28;
            var plotW = W - padL - padR, plotH = H - padT - padB;
            var helpDesc = sk.series.map(function (pt) { return (pt.date || 'session') + ': ' + pt.pctNoHelp + '% right with no help, avg help ' + pt.avgHelpLevel; }).join('; ');
            var chart = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': sk.name + ' over time: ' + helpDesc });
            add(chart, svg('title', {}, sk.name + ' over time'));
            add(chart, svg('desc', {}, helpDesc));
            add(chart, svg('line', { x1: padL, y1: padT + plotH, x2: padL + plotW, y2: padT + plotH, stroke: 'currentColor', 'stroke-opacity': '0.35' }));
            var xFor = function (idx) { return padL + (sk.series.length === 1 ? plotW / 2 : (idx / (sk.series.length - 1)) * plotW); };
            var yPct = function (pct) { return padT + plotH - (Math.max(0, Math.min(100, pct)) / 100) * plotH; };
            var yLvl = function (lvl) { return padT + plotH - (Math.max(0, Math.min(5, lvl)) / 5) * plotH; };
            var pctPts = sk.series.map(function (pt, idx) { return xFor(idx).toFixed(1) + ',' + yPct(pt.pctNoHelp).toFixed(1); }).join(' ');
            var lvlPts = sk.series.map(function (pt, idx) { return xFor(idx).toFixed(1) + ',' + yLvl(pt.avgHelpLevel).toFixed(1); }).join(' ');
            add(chart, svg('polyline', { class: 'help-chart-pct', points: pctPts }));
            add(chart, svg('polyline', { class: 'help-chart-lvl', points: lvlPts }));
            sk.series.forEach(function (pt, idx) {
              var x = xFor(idx);
              add(chart, svg('circle', { class: 'help-chart-dot-pct', cx: x.toFixed(1), cy: yPct(pt.pctNoHelp).toFixed(1), r: '3.5' }));
              add(chart, svg('circle', { class: 'help-chart-dot-lvl', cx: x.toFixed(1), cy: yLvl(pt.avgHelpLevel).toFixed(1), r: '3.5' }));
              add(chart, svg('text', { x: x.toFixed(1), y: String(H - 8), 'text-anchor': 'middle', 'font-size': '10', fill: 'currentColor' }, (pt.date || '').slice(5) + (pt.phase ? ' (' + pt.phase.slice(0, 10) + ')' : '')));
            });
            add(chartWrap, chart, el('p', 'hint', sk.name + ' over time — solid line: % right with no help (0–100); dashed line: average help level (0–5).'));
            add(helpSec, chartWrap);
          }
          var fold = el('details', 'help-words-fold');
          add(fold, el('summary', '', sk.name + ': word-by-word help (' + sk.words.length + ')'));
          var wordRows = sk.words.map(function (w) {
            var srcLabel = w.soundSource === 'teacher' ? 'Teacher checked' : (w.soundSource === 'dictionary' ? 'Dictionary (not checked)' : '');
            // 2026-12-07: a follow-up item says what kind of word it used, so a made-up word ("shib") is not read as a real one.
            var wordCell = w.followupKind ? [w.word, 'Follow-up item: ' + w.followupKind + (w.taughtSound ? ', for /' + w.taughtSound + '/' : '')] : w.word;
            return [wordCell, w.phonemes.length ? '/' + w.phonemes.join('/ /') + '/' : '', srcLabel, w.phase || '', w.helpLabel + ' (' + w.helpLevel + ')'];
          });
          add(fold, plainTable(sk.name + ' words', ['Word', 'Sounds', 'Sound source', 'Phase', 'Help level'], wordRows, 'narrow'));
          add(helpSec, fold);
        });
        if (typeof reader.helpNeededCsv === 'function') {
          var csvBtn = button('btn btn-small', 'Download help-needed CSV');
          csvBtn.setAttribute('data-help-needed-csv', '');
          csvBtn.addEventListener('click', function () {
            var csvText = reader.helpNeededCsv(learner.sessions, learner.label);
            var safe = (function(_v,_fb){var _s=String(_v||"").trim();if(!_s)return _fb;var _o="";try{_o=_s.normalize("NFKC").replace(/[^\p{L}\p{M}\p{N}_-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,40);}catch(_){_o=_s.replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40);}if(_o&&!/^[_-]+$/.test(_o))return _o;var _h=2166136261;for(var _i=0;_i<_s.length;_i++){_h^=_s.charCodeAt(_i);_h=((_h*16777619)>>>0);}return (_fb||"id")+"-"+_h.toString(36);})(learner.label,'student');
            saveFile('help-needed__' + safe + '.csv', csvText, 'text/csv;charset=utf-8');
          });
          add(helpSec, add(el('p', 'row'), csvBtn));
        }
        add(body, helpSec);
      }
    }
    // Section 4.6: Read-Along comprehension report (by skill, by question with teacher Right/Partly/Not yet on open responses, over-time chart, CSV).
    if (typeof reader.readAlongComprehensionReport === 'function') {
      var compRep = reader.readAlongComprehensionReport(learner.sessions, state.openMarks);
      if (compRep && compRep.questions.length) {
        var compSec = el('section', 'help-needed-section');
        compSec.setAttribute('data-read-along-comp', '');
        add(compSec, el('h4', 'learner-sub', 'Reading comprehension'));
        if (compRep.skills.length) {
          var cSkillRows = compRep.skills.map(function (sk) {
            return [sk.name, String(sk.items), sk.rightNoHelp + ' of ' + sk.items + ' (' + sk.pctNoHelp + '%)', String(sk.avgHelpLevel), sk.summaryLine];
          });
          add(compSec, plainTable('Reading comprehension by skill', ['Skill', 'Questions', 'Right with no help', 'Avg help level', 'Summary'], cSkillRows, ''));
          compRep.skills.forEach(function (sk) {
            if (sk.series.length < 2) return;
            var cw = el('div', 'help-chart-wrap');
            var W = 440, H = 160, padL = 38, padR = 38, padT = 18, padB = 28;
            var plotW = W - padL - padR, plotH = H - padT - padB;
            var compDesc = sk.series.map(function (pt) { return (pt.date || 'session') + ': ' + pt.pctNoHelp + '% right with no help, avg help ' + pt.avgHelpLevel; }).join('; ');
            var ch = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': sk.name + ' comprehension over time: ' + compDesc });
            add(ch, svg('title', {}, sk.name + ' comprehension over time'));
            add(ch, svg('desc', {}, compDesc));
            add(ch, svg('line', { x1: padL, y1: padT + plotH, x2: padL + plotW, y2: padT + plotH, stroke: 'currentColor', 'stroke-opacity': '0.35' }));
            var xF = function (idx) { return padL + (sk.series.length === 1 ? plotW / 2 : (idx / (sk.series.length - 1)) * plotW); };
            var yP = function (pct) { return padT + plotH - (Math.max(0, Math.min(100, pct)) / 100) * plotH; };
            var yL = function (lvl) { return padT + plotH - (Math.max(0, Math.min(5, lvl)) / 5) * plotH; };
            add(ch, svg('polyline', { class: 'help-chart-pct', points: sk.series.map(function (pt, idx) { return xF(idx).toFixed(1) + ',' + yP(pt.pctNoHelp).toFixed(1); }).join(' ') }));
            add(ch, svg('polyline', { class: 'help-chart-lvl', points: sk.series.map(function (pt, idx) { return xF(idx).toFixed(1) + ',' + yL(pt.avgHelpLevel).toFixed(1); }).join(' ') }));
            sk.series.forEach(function (pt, idx) {
              var x = xF(idx);
              add(ch, svg('circle', { class: 'help-chart-dot-pct', cx: x.toFixed(1), cy: yP(pt.pctNoHelp).toFixed(1), r: '3.5' }));
              add(ch, svg('circle', { class: 'help-chart-dot-lvl', cx: x.toFixed(1), cy: yL(pt.avgHelpLevel).toFixed(1), r: '3.5' }));
              add(ch, svg('text', { x: x.toFixed(1), y: String(H - 8), 'text-anchor': 'middle', 'font-size': '10', fill: 'currentColor' }, (pt.date || '').slice(5) + (pt.phase ? ' (' + pt.phase.slice(0, 10) + ')' : '')));
            });
            add(cw, ch, el('p', 'hint', sk.name + ' over time — solid line: % right with no help; dashed line: average help level (0–5).'));
            add(compSec, cw);
          });
        }
        var qRows = compRep.questions.map(function (q) {
          var helpCell;
          if (q.kind === 'open') {
            var grp = el('span', 'open-mark-group');
            grp.setAttribute('data-open-mark-key', q.key);
            [['right', 'Right'], ['partly', 'Partly'], ['not_yet', 'Not yet']].forEach(function (pair) {
              var on = q.teacherMark === pair[0];
              var mb = button('btn btn-small' + (on ? ' is-on' : ''), pair[1]);
              mb.setAttribute('data-open-mark', pair[0]);
              mb.setAttribute('aria-pressed', on ? 'true' : 'false');
              mb.addEventListener('click', function () {
                if (state.openMarks[q.key] === pair[0]) delete state.openMarks[q.key];
                else state.openMarks[q.key] = pair[0];
                markEdited();
                persist();
                offerSave();
                drawLearner();
              });
              grp.appendChild(mb);
            });
            helpCell = grp;
          } else {
            helpCell = q.helpLabel ? (q.helpLabel + (q.helpLevel != null ? ' (' + q.helpLevel + ')' : '')) : (q.result === 'right' ? 'Right' : q.result === 'not_right' ? 'Not right' : '');
          }
          return ['P' + q.page + ': ' + q.prompt, q.skillName, String(q.answer || '').slice(0, READ_ALONG_SHOWN), helpCell, q.tries != null ? String(q.tries) : ''];
        });
        add(compSec, plainTable('Reading comprehension by question', ['Question', 'Skill', 'Student answer', 'Help / Teacher review', 'Tries'], qRows, 'wide'));
        if (typeof reader.readAlongComprehensionCsv === 'function') {
          var compCsvBtn = button('btn btn-small', 'Download comprehension CSV');
          compCsvBtn.setAttribute('data-read-along-comp-csv', '');
          compCsvBtn.addEventListener('click', function () {
            var csvText = reader.readAlongComprehensionCsv(learner.sessions, learner.label, state.openMarks);
            var safe = (function(_v,_fb){var _s=String(_v||"").trim();if(!_s)return _fb;var _o="";try{_o=_s.normalize("NFKC").replace(/[^\p{L}\p{M}\p{N}_-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,40);}catch(_){_o=_s.replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40);}if(_o&&!/^[_-]+$/.test(_o))return _o;var _h=2166136261;for(var _i=0;_i<_s.length;_i++){_h^=_s.charCodeAt(_i);_h=((_h*16777619)>>>0);}return (_fb||"id")+"-"+_h.toString(36);})(learner.label,'student');
            saveFile('read-along-comprehension__' + safe + '.csv', csvText, 'text/csv;charset=utf-8');
          });
          add(compSec, add(el('p', 'row'), compCsvBtn));
        }
        var compGuide = typeof reader.readAlongComprehensionGuide === 'function' ? reader.readAlongComprehensionGuide(compRep) : null;
        if (compGuide && compGuide.hasData) {
          var cgBox = el('div', 'dynamic-card');
          cgBox.setAttribute('data-comp-di-guide', '1');
          add(cgBox, el('h5', 'learner-sub', 'Next comprehension teaching focus (Direct Instruction)'));
          if (compGuide.disclaimer) add(cgBox, el('p', 'hint', compGuide.disclaimer));
          if (compGuide.summaryLine) add(cgBox, el('p', 'hint', compGuide.summaryLine));
          var cgUl = el('ul', 'math-misc-list');
          compGuide.focusSkills.slice(0, 3).forEach(function (sk) {
            var li = el('li', '');
            li.appendChild(el('strong', '', sk.name + ' (' + sk.pctNoHelp + '% with no help, avg help level ' + sk.avgHelpLevel + '): '));
            li.appendChild(doc.createTextNode(sk.model + ' ' + sk.lead + ' ' + sk.test));
            cgUl.appendChild(li);
          });
          add(cgBox, cgUl);
          var cgBtns = el('div', 'next-practice-links no-print');
          var cgScriptBtn = button('btn btn-small no-print', 'Open Comprehension DI script');
          cgScriptBtn.setAttribute('data-comp-di-script', '1');
          cgScriptBtn.addEventListener('click', function () {
            openComprehensionDiScript(compGuide, compRep, learner.label);
          });
          cgBtns.appendChild(cgScriptBtn);
          var cgLink = navButton('Open Read-Along maker', 'packets-read-along.html');
          cgLink.setAttribute('data-comp-di-link', '1');
          cgBtns.appendChild(cgLink);
          add(cgBox, cgBtns);
          add(compSec, cgBox);
        }
        add(body, compSec);
      }
    }
    if (typeof reader.readingNotices === 'function') {
      var readingNotes = reader.readingNotices(learner.sessions);
      if (readingNotes.length) {
        var evidenceBox = el('section', 'help-needed-section');
        evidenceBox.setAttribute('data-reading-review', '1');
        add(evidenceBox, el('h4', 'learner-sub', 'Reading evidence to review'));
        add(evidenceBox, plainTable('Reading evidence', ['Date', 'Assignment', 'Version', 'How to use the result'],
          readingNotes.map(function (entry) { return [entry.date || 'Undated', entry.id || 'Reading', entry.version || 'Unknown', entry.note]; }), 'wide'));
        add(evidenceBox, navButton('Choose work and record a fresh check', 'packets-reading-plan.html'));
        add(body, evidenceBox);
      }
    }
    // Section 4.7: Grades 6–12 Secondary Literacy Progress, CER Samples, Copy-Ready IEP/RTI Note & 1-Click Handoffs.
    if (typeof reader.secondaryLiteracyReport === 'function') {
      var secLit = reader.secondaryLiteracyReport(learner.sessions, learner.label);
      if (secLit && secLit.hasData) {
        var secBox = el('section', 'help-needed-section');
        secBox.setAttribute('data-secondary-literacy', '1');
        add(secBox, el('h4', 'learner-sub', 'Grades 6\u201312 Literacy Progress & Next Steps'));
        add(secBox, el('p', 'hint', secLit.disclaimer));
        if (secLit.strands.length) {
          var secRows = secLit.strands.map(function (st) {
            var hintStr = st.scaffolds === 1 ? '1 hint' : (st.scaffolds + ' hints');
            var rescStr = st.rescues === 1 ? '1 rescue' : (st.rescues + ' rescues');
            var accCell = st.pctFirstTry != null ? (st.pctFirstTry + '% (' + st.firstTryRight + '/' + st.items + ')') : (st.sessions + ' session(s)');
            if (st.trendLabel) accCell += ' \u00b7 Trend: ' + st.trendLabel;
            return [
              st.label,
              String(st.items),
              accCell,
              st.rescues ? (hintStr + ', ' + rescStr) : (st.scaffolds ? hintStr : 'None logged'),
              st.nextStep + (st.missed.length ? (' \u2014 Focus: ' + st.missed.slice(0, 4).join(', ')) : ''),
            ];
          });
          add(secBox, plainTable('Grades 6 to 12 literacy strands', ['Strand', 'Items', 'First-try accuracy', 'Scaffolds', 'Suggested next step'], secRows, 'wide'));
        }
        if (secLit.placement && secLit.placement.hasData && secLit.placement.tracks) {
          add(secBox, el('p', 'hint',
            'Provisional starts. Confirm each strand on new work with a teacher. Word Study (' + secLit.placement.tracks.wordStudy + '), Grammar (' + secLit.placement.tracks.grammar + '), Comprehension (' + secLit.placement.tracks.comprehension + ').' +
            (secLit.placement.catNudge ? ' Foundational Word Study < 60%: consider the 4-minute Word Reading Check.' : '')
          ));
        }
        if (secLit.supports.length) {
          add(secBox, el('p', 'hint', 'Supports & accommodations observed: ' + secLit.supports.slice(0, 8).map(function (sp) { return sp.label + ' (' + sp.count + ')'; }).join(', ') + '.'));
        }
        if (secLit.writtenSamples.length) {
          var wsList = el('ul', 'math-misc-list');
          wsList.setAttribute('data-secondary-cer-samples', '1');
          secLit.writtenSamples.forEach(function (ws) {
            var li = el('li', '');
            li.appendChild(el('strong', '', (ws.date ? (ws.date + ' \u00b7 ') : '') + ws.title + ': '));
            if (ws.summary) li.appendChild(el('span', 'hint', 'QR summary. Open the complete file to check the full response. '));
            var written = el('span', 'ticket-response', ws.text);
            written.dir = 'auto';
            li.appendChild(written);
            wsList.appendChild(li);
          });
          add(secBox, el('h5', 'learner-sub', 'Written Synthesis (CER) samples'), wsList);
        }
        var secActions = el('div', 'next-practice-links no-print');
        var noteText = typeof reader.secondaryLiteracyNoteText === 'function' ? reader.secondaryLiteracyNoteText(secLit, learner.label) : '';
        if (noteText) {
          var copyIepBtn = button('btn btn-small', 'Copy IEP / progress note');
          copyIepBtn.setAttribute('data-copy-secondary-note', '1');
          var iepStatus = el('span', 'hint', '');
          iepStatus.setAttribute('role', 'status');
          copyIepBtn.addEventListener('click', function () {
            var done = function () {
              copyIepBtn.textContent = 'Copied note';
              iepStatus.textContent = 'Copied Grades 6\u201312 progress note for ' + learner.label + '.';
              window.setTimeout(function () { copyIepBtn.textContent = 'Copy IEP / progress note'; }, 2000);
            };
            try {
              if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
                window.navigator.clipboard.writeText(noteText).then(done, function () {
                  iepStatus.textContent = noteText;
                });
              } else {
                iepStatus.textContent = noteText;
              }
            } catch (_) {
              iepStatus.textContent = noteText;
            }
          });
          secActions.appendChild(copyIepBtn);
          secActions.appendChild(iepStatus);
        }
        if (typeof reader.secondaryLiteracyProfileHtml === 'function') {
          var profBtn = button('btn btn-small', 'Print 1-Page Literacy Profile (.html)');
          profBtn.setAttribute('data-print-secondary-profile', '1');
          profBtn.addEventListener('click', function () {
            var htmlOut = reader.secondaryLiteracyProfileHtml(secLit, learner.label);
            if (htmlOut) {
              saveFile('literacy-profile__' + fileSafeName(learner.label, 'student') + '__' + today() + '.html', htmlOut, 'text/html;charset=utf-8');
              say('Downloaded printable 1-page Grades 6 to 12 literacy profile.');
            }
          });
          secActions.appendChild(profBtn);

          var profLangSel = el('select', 'btn btn-small');
          profLangSel.setAttribute('aria-label', 'Bilingual family profile language');
          profLangSel.setAttribute('data-secondary-profile-lang', '1');
          secondaryProfileLangPairs(false).forEach(function (pair) {
            var opt = doc.createElement('option');
            opt.value = pair[0];
            opt.textContent = pair[1];
            profLangSel.appendChild(opt);
          });
          secActions.appendChild(profLangSel);

          var profEsBtn = button('btn btn-small', 'Print Bilingual Profile (.html)');
          profEsBtn.setAttribute('data-print-secondary-profile-es', '1');
          profEsBtn.addEventListener('click', function () {
            var pickLang = String(profLangSel.value || 'es').toLowerCase();
            var htmlBi = reader.secondaryLiteracyProfileHtml(secLit, learner.label, { lang: pickLang });
            if (htmlBi) {
              saveFile('literacy-profile-en-' + pickLang + '__' + fileSafeName(learner.label, 'student') + '__' + today() + '.html', htmlBi, 'text/html;charset=utf-8');
              say('Downloaded printable bilingual Grades 6 to 12 literacy profile (' + pickLang.toUpperCase() + ').');
            }
          });
          secActions.appendChild(profEsBtn);
        }
        var byStrand = {};
        secLit.strands.forEach(function (st) {
          if (st.pctFirstTry != null && st.recommendedZone) byStrand[st.strand] = st;
        });
        if (byStrand.word_study_morphology) {
          var wsSt = byStrand.word_study_morphology;
          var wsHref = 'packets-morphology.html#zone=' + encodeURIComponent(wsSt.recommendedZone) + (wsSt.missed.length ? ('&words=' + encodeURIComponent(wsSt.missed.slice(0, 12).join(','))) : '');
          secActions.appendChild(secondaryPracticeLink('Build Morphology practice', wsHref, {
            kind: 'morphology', source: 'results', zone: wsSt.recommendedZone, recommendationBand: wsSt.band, words: wsSt.missed.slice(0, 12)
          }));
          if (wsSt.missed.length) {
            var wsTeachParams = [];
            if (learner.label) wsTeachParams.push('learners=' + encodeURIComponent(learner.label));
            wsTeachParams.push('words=' + encodeURIComponent(wsSt.missed.slice(0, 12).join(',')));
            secActions.appendChild(navButton('Teach Morphology live', 'packets-morphology-teach.html#' + wsTeachParams.join('&')));
          }
        }
        if (byStrand.grammar_syntax) {
          var grSt = byStrand.grammar_syntax;
          var grHref = 'packets-grammar.html#zone=' + encodeURIComponent(grSt.recommendedZone);
          secActions.appendChild(secondaryPracticeLink('Build Grammar practice', grHref, {
            kind: 'grammar', source: 'results', zone: grSt.recommendedZone, recommendationBand: grSt.band
          }));
          var grTeachParams = [];
          if (learner.label) grTeachParams.push('learners=' + encodeURIComponent(learner.label));
          if (grSt.missed.length) grTeachParams.push('focus=' + encodeURIComponent(grSt.missed.slice(0, 6).join(',')));
          secActions.appendChild(navButton('Teach Sentences live', 'packets-sentence-teach.html' + (grTeachParams.length ? ('#' + grTeachParams.join('&')) : '')));
        }
        if (byStrand.comprehension_strategy) {
          var cpSt = byStrand.comprehension_strategy;
          var cpZone = cpSt.band === 'reteach' ? 'hilo' : (cpSt.band === 'advance' ? 'hs' : 'ms');
          var cpHref = 'packets-comprehension.html#zone=' + encodeURIComponent(cpZone);
          secActions.appendChild(secondaryPracticeLink('Build Comprehension practice', cpHref, {
            kind: 'comprehension', source: 'results', zone: cpZone, recommendationBand: cpSt.band
          }));
        }
        if (secLit.placement && secLit.placement.catNudge) {
          secActions.appendChild(navButton('Open 4-min Word Reading Check', 'packets-cat.html'));
        }
        add(secBox, secActions);
        add(body, secBox);
      }
    }
    // Section 4.75: Grades 6–12 3-Strand Informal Math Placement Check & Follow-Up.
    if (typeof reader.mathPlacementReport === 'function') {
      var mathPlace = reader.mathPlacementReport(learner.sessions, learner.label);
      if (mathPlace && mathPlace.hasData) {
        var mpBox = el('section', 'help-needed-section');
        mpBox.setAttribute('data-math-placement-card', '1');
        add(mpBox, el('h4', 'learner-sub', 'Grades 6\u201312 3-Strand Math Placement & Next Steps'));
        add(mpBox, el('p', 'hint', mathPlace.disclaimer));
        if (mathPlace.summaryLine) add(mpBox, el('p', 'hint', mathPlace.summaryLine));
        if (window.AlloPacketResultsMathUi && typeof window.AlloPacketResultsMathUi.renderPlacementMstAndDiagSection === 'function') {
          var mpMstEl = window.AlloPacketResultsMathUi.renderPlacementMstAndDiagSection(doc, mathPlace, { scope: 'student', learner: learner.label, reader: reader });
          if (mpMstEl) add(mpBox, mpMstEl);
        }
        var mpRows = mathPlace.strands.map(function (st) {
          var scoreStr = st.pct != null ? (st.correct + '/' + st.total + ' (' + st.pct + '%)') : '\u2014';
          return [st.label, scoreStr, st.trackLabel, st.nextStep];
        });
        add(mpBox, plainTable('Grades 6 to 12 math placement strands for ' + learner.label, ['Strand', 'Score', 'Track', 'Suggested next step'], mpRows, 'wide'));
        if (mathPlace.k5BridgeNudge) {
          var k5P = el('p', 'note', 'Foundational bridge alert: Zone 1 items were below 60% \u2014 consider a brief K\u20135 foundational math check or concrete visual model before pacing.');
          k5P.setAttribute('data-math-placement-k5-nudge', '1');
          add(mpBox, k5P);
        }
        var mpActions = el('div', 'next-practice-links no-print');
        if (typeof reader.mathPlacementCsv === 'function') {
          var mpCsvBtn = button('btn btn-small', 'Download Math Placement CSV');
          mpCsvBtn.setAttribute('data-math-placement-csv', '1');
          mpCsvBtn.addEventListener('click', function () {
            saveFile('math-placement__' + fileSafeName(learner.label, 'student') + '__' + today() + '.csv', reader.mathPlacementCsv(mathPlace, learner.label), 'text/csv;charset=utf-8');
            say('Downloaded Grades 6 to 12 math placement CSV.');
          });
          mpActions.appendChild(mpCsvBtn);
        }
        var mpStudentTail = learner.label && learner.label !== reader.NO_NAME ? ('&learners=' + encodeURIComponent(learner.label)) : '';
        mathPlace.strands.forEach(function (st) {
          if (st.track === 'bridge' || st.track === 'builder') {
            mpActions.appendChild(navButton('Teach ' + st.label.split(' ')[0] + ' live', st.studioHref + mpStudentTail));
          }
          mpActions.appendChild(navButton('Practice ' + st.trackLabel + ' (' + st.label.split(' ')[0] + ')', st.practiceHref));
        });
        if (mathPlace.k5BridgeNudge) {
          mpActions.appendChild(navButton('Open K\u20135 Foundational Math Check', 'packets-check.html'));
        }
        add(mpBox, mpActions);
        add(body, mpBox);
      }
    }
    // Section 4.76: Grades 6–12 Interactive 3-Strand Math Progress, Rescue/Transfer Rates & Misconceptions.
    if (typeof reader.secondaryMathReport === 'function') {
      var secMath = reader.secondaryMathReport(learner.sessions, learner.label);
      if (secMath && secMath.hasData) {
        var smBox = el('section', 'help-needed-section');
        smBox.setAttribute('data-secondary-math-card', '1');
        add(smBox, el('h4', 'learner-sub', 'Grades 6\u201312 Interactive Math Progress & Next Steps'));
        add(smBox, el('p', 'hint', secMath.disclaimer));
        if (secMath.summaryLine) add(smBox, el('p', 'hint', secMath.summaryLine));
        var smSigBits = [];
        if (secMath.formGrowth && secMath.formGrowth.overall) smSigBits.push('Parallel growth: ' + secMath.formGrowth.overall.summary);
        if (secMath.errorAnalysisPassed > 0) smSigBits.push('Error analysis spotted: ' + secMath.errorAnalysisPassed);
        var smHl = secMath.hintLadderCounts || { step1: 0, step2: 0, step3: 0 };
        if ((smHl.step1 + smHl.step2 + smHl.step3) > 0) {
          smSigBits.push('Hint Ladder uses: Step 1 (' + smHl.step1 + '), Step 2 (' + smHl.step2 + '), Step 3 (' + smHl.step3 + ')');
        }
        if (smSigBits.length) {
          var smSigP = el('p', 'note', smSigBits.join(' \u00b7 ') + '.');
          smSigP.setAttribute('data-secondary-math-signals', '1');
          add(smBox, smSigP);
        }
        var smRows = secMath.strands.map(function (st) {
          var accStr = st.pctFirstTry != null ? (st.pctFirstTry + '% (' + st.firstTryRight + '/' + st.items + ')') : (st.sessions + ' session(s)');
          if (st.formGrowth && st.formGrowth.summary) accStr += ' \u00b7 ' + st.formGrowth.summary;
          var rescStr = st.rescues > 0
            ? (st.rescues + ' rescue \u00b7 ' + st.guidedRescuePasses + ' guided \u00b7 ' + st.rescueTransferPasses + ' transfer' + (st.rescueRecoveryPct != null ? (' (' + st.rescueRecoveryPct + '%)') : ''))
            : 'None needed';
          var diagStr = st.misconceptions.length
            ? st.misconceptions.slice(0, 3).map(function (m) { return m.label + ' (' + m.count + ')'; }).join('; ')
            : 'None logged';
          return [st.label, accStr, rescStr, diagStr, st.nextStep];
        });
        add(smBox, plainTable('Grades 6 to 12 interactive math strands for ' + learner.label, ['Strand', 'First-try accuracy', 'Rescue & transfer', 'Misconceptions', 'Suggested next step'], smRows, 'wide'));
        var smActions = el('div', 'next-practice-links no-print');
        var smPrintBtn = button('btn btn-small', 'Print student math summary (.html)');
        smPrintBtn.setAttribute('data-secondary-math-print', '1');
        smPrintBtn.addEventListener('click', function () {
          var html = buildStudentMathSummaryHtml(secMath, learner.label);
          if (html) {
            saveFile('student-math-summary__' + fileSafeName(learner.label, 'student') + '__' + today() + '.html', html, 'text/html;charset=utf-8');
            say('Downloaded printable student math summary.');
          }
        });
        smActions.appendChild(smPrintBtn);
        if (typeof reader.secondaryMathCsv === 'function') {
          var smCsvBtn = button('btn btn-small', 'Download 6\u201312 Interactive Math CSV');
          smCsvBtn.setAttribute('data-secondary-math-csv', '1');
          smCsvBtn.addEventListener('click', function () {
            saveFile('secondary-math-progress__' + fileSafeName(learner.label, 'student') + '__' + today() + '.csv', reader.secondaryMathCsv(secMath, learner.label), 'text/csv;charset=utf-8');
            say('Downloaded Grades 6 to 12 interactive math CSV.');
          });
          smActions.appendChild(smCsvBtn);
        }
        var smStudentTail = learner.label && learner.label !== reader.NO_NAME ? ('&learners=' + encodeURIComponent(learner.label)) : '';
        secMath.strands.forEach(function (st) {
          if (st.band === 'reteach') {
            smActions.appendChild(navButton(st.studioLabel, st.studioHref + smStudentTail));
          }
          smActions.appendChild(navButton('Practice ' + st.label.split(' ')[0] + ' (' + st.recommendedTrack + ')', st.practiceHref + smStudentTail));
        });
        add(smBox, smActions);
        add(body, smBox);
      }
    }
    // Section 4.77: Longitudinal Multi-Session Math Growth, Misconception Resolution & Editable IEP Progress Report (.docx).
    if (typeof reader.buildLongitudinalMathGrowth === 'function') {
      var mathGrowth = reader.buildLongitudinalMathGrowth(learner.sessions, learner.label);
      if (mathGrowth && mathGrowth.hasData && window.AlloPacketResultsMathUi && typeof window.AlloPacketResultsMathUi.renderLongitudinalMathGrowthPanel === 'function') {
        var growthPanel = window.AlloPacketResultsMathUi.renderLongitudinalMathGrowthPanel(doc, mathGrowth, {
          learner: learner.label && learner.label !== reader.NO_NAME ? learner.label : '',
          onDownloadIepDocx: function (gData, triggerBtn) {
            if (triggerBtn) triggerBtn.disabled = true;
            say('Preparing editable IEP / MTSS Math Progress Report (.docx)...');
            ensureDocxTools().then(function (docxLib) {
              if (!docxLib || typeof docxLib.buildGeneralHandoutDocx !== 'function' || !window.AlloPacketZip) {
                say('Could not load the Word document builder on this page. Reload and try again.');
                return;
              }
              var model = window.AlloPacketResultsMathUi.buildIepMathProgressDocxModel(gData, {
                learner: learner.label,
                today: today(),
                mathInstruction: window.AlloPacketMathInstruction,
              });
              var fname = 'iep-math-progress__' + fileSafeName(learner.label, 'student') + '__' + today() + '.docx';
              var built = docxLib.buildGeneralHandoutDocx(model, {
                zip: window.AlloPacketZip,
                filename: fname,
                mathTypography: true,
                hideHeaderFields: true,
                answerKeyOn: false,
              });
              if (built && docxLib.downloadDocx(built)) {
                say('Downloaded editable IEP / MTSS Math Progress Report (.docx).');
              } else {
                say('Could not save the IEP / MTSS Math Progress Report in this browser.');
              }
            }).catch(function () {
              say('Could not build the IEP / MTSS Math Progress Report.');
            }).then(function () {
              if (triggerBtn) triggerBtn.disabled = false;
            });
          },
        });
        if (growthPanel) add(body, growthPanel);
      }
    }
    // 2026-12-28: Typing Practice learner summary card when typing_practice sessions are loaded.
    var learnerTyping = summarizeTypingSessions(learner.sessions);
    if (learnerTyping) {
      var tpBox = el('section', 'learner-panel');
      tpBox.id = 'learner-typing-summary';
      add(tpBox, el('h4', '', 'Accessible Typing Practice'));
      var tpLine = learnerTyping.count + (learnerTyping.count === 1 ? ' session' : ' sessions')
        + (learnerTyping.latestWpm == null ? ' · Latest session was practice only' : ' · Latest ' + learnerTyping.latestWpm + ' WPM')
        + (learnerTyping.latestAccuracy == null ? '' : ' \u00b7 Latest accuracy ' + learnerTyping.latestAccuracy + '%')
        + (learnerTyping.bestWpm == null ? '' : ' · Best ' + learnerTyping.bestWpm + ' WPM')
        + (learnerTyping.timedCount > 1 && learnerTyping.avgAccuracy != null ? (' \u00b7 Avg accuracy: ' + learnerTyping.avgAccuracy + '%') : '')
        + ' \u00b7 ' + learnerTyping.tierLabel;
      add(tpBox, el('p', '', tpLine));
      if (learnerTyping.slowKeys.length) {
        add(tpBox, el('p', 'hint', 'Slowest keys (fluency bottlenecks): ' + learnerTyping.slowKeys.map(function (sk) { return sk.key.toUpperCase() + ' (' + sk.medianMs + ' ms)'; }).join(', ')));
      }
      var tpStudentCode = learner.label && learner.label !== reader.NO_NAME ? learner.label : '';
      var tpAssign = el('a', 'btn btn-small nav-new-tab', 'Open Typing Practice for this student');
      tpAssign.href = 'packets-typing.html#' + (tpStudentCode ? ('student=' + encodeURIComponent(tpStudentCode) + '&') : '') + 'zen=1';
      tpAssign.target = '_blank';
      tpAssign.rel = 'noopener';
      add(tpBox, tpAssign);
      add(body, tpBox);
    }
    // 2026-12-28: Standalone STEM Labs learner summary card when stem_lab_standalone sessions are loaded.
    var learnerStemSessions = (learner.sessions || []).filter(function (s) { return s && (s.stemMetrics || s.activity === 'stem_lab_standalone'); });
    if (learnerStemSessions.length) {
      var stemBox = el('section', 'learner-panel');
      stemBox.id = 'learner-stem-summary';
      add(stemBox, el('h4', '', 'Standalone STEM & Math Labs'));
      var stemList = el('ul');
      learnerStemSessions.forEach(function (ss) {
        var sm = ss.stemMetrics || {};
        var line = (sm.toolTitle || ss.title || 'STEM Lab')
          + ' \u00b7 ' + (sm.milestonesDone != null ? (sm.milestonesDone + '/' + (sm.milestonesTotal || 4) + ' milestones') : 'Completed')
          + (sm.summary ? (' \u00b7 ' + sm.summary) : '');
        var li = el('li', '', line);
        var cer = sm.cer && typeof sm.cer === 'object' ? sm.cer : null;
        if (cer && (cer.claim || cer.evidence || cer.reasoning)) {
          var cerWrap = el('div', 'hint');
          cerWrap.setAttribute('data-stem-cer', '1');
          if (cer.claim) add(cerWrap, el('p', '', 'Claim: ' + cer.claim));
          if (cer.evidence) add(cerWrap, el('p', '', 'Evidence: ' + cer.evidence));
          if (cer.reasoning) add(cerWrap, el('p', '', 'Reasoning: ' + cer.reasoning));
          add(li, cerWrap);
        }
        add(stemList, li);
      });
      add(stemBox, stemList);
      add(body, stemBox);
    }
    // 2026-12-28: Cross-domain SETT-framework IEP / 504 Assistive Technology Trial Report across all loaded Packets domains.
    if (window.AlloPacketsAtReport && learner.sessions && learner.sessions.length) {
      if (!state.settContextByLearner) state.settContextByLearner = Object.create(null);
      var savedSett = state.settContextByLearner[learner.key] || { studentNeeds: '', environment: '', taskDemand: '', reviewDate: '' };
      var atSummary = window.AlloPacketsAtReport.analyzeLearnerSessions(learner.label || 'Student', learner.sessions, savedSett);
      var atBox = el('section', 'learner-panel');
      atBox.id = 'learner-at-trial-panel';
      add(atBox, el('h4', '', 'IEP / 504 Assistive Technology (AT) Trial Report (SETT)'));
      var supCount = Array.isArray(atSummary.supports) ? atSummary.supports.length : 0;
      var atDesc = atSummary.sessionCount + (atSummary.sessionCount === 1 ? ' session' : ' sessions')
        + ' across ' + atSummary.domains.length + (atSummary.domains.length === 1 ? ' domain' : ' domains')
        + (supCount ? (' \u00b7 ' + supCount + (supCount === 1 ? ' support' : ' supports') + ' detected') : '')
        + (atSummary.abComparisons.length ? (' \u00b7 ' + atSummary.abComparisons.length + ' A/B comparison' + (atSummary.abComparisons.length === 1 ? '' : 's') + ' ready') : '');
      add(atBox, el('p', '', atDesc));
      if (supCount) {
        add(atBox, el('p', 'hint', 'Supports recorded: ' + atSummary.supports.slice(0, 6).map(function (s) { return s.label + ' (' + s.count + ')'; }).join(' \u00b7 ')));
      }
      var settFold = el('details', 'goal-fold no-print');
      settFold.id = 'learner-sett-context-fold';
      add(settFold, el('summary', '', 'Optional 4-part SETT context (Student, Environment, Task, Review Date)'));
      var settGrid = el('div', 'manual-merge-row');
      var makeSettField = function (id, lblTxt, prop, placeholder, inputType) {
        var wrap = el('div', 'field');
        var lbl = el('label', '', lblTxt);
        lbl.htmlFor = id;
        var inp = el('input');
        inp.id = id;
        inp.type = inputType || 'text';
        inp.value = savedSett[prop] || '';
        if (placeholder) inp.placeholder = placeholder;
        inp.addEventListener('input', function () {
          if (!state.settContextByLearner[learner.key]) {
            state.settContextByLearner[learner.key] = { studentNeeds: '', environment: '', taskDemand: '', reviewDate: '' };
          }
          state.settContextByLearner[learner.key][prop] = inp.value;
          markEdited();
          persist();
        });
        add(wrap, lbl, inp);
        return wrap;
      };
      add(settGrid,
        makeSettField('learner-sett-student', 'S \u2014 Student strengths / barriers', 'studentNeeds', 'e.g., strong oral vocabulary; decoding fatigue on long text'),
        makeSettField('learner-sett-env', 'E \u2014 Environment / hardware', 'environment', 'e.g., General ed Chromebook, quiet station, keyguard'),
        makeSettField('learner-sett-task', 'T \u2014 Curriculum task demand', 'taskDemand', 'e.g., Independent multi-paragraph reading and typed responses'),
        makeSettField('learner-sett-date', 'Scheduled team review date', 'reviewDate', '', 'date')
      );
      add(settFold, settGrid);
      add(atBox, settFold);
      var currentSett = function () {
        return state.settContextByLearner[learner.key] || savedSett;
      };
      var atActions = el('p', 'row no-print');
      var atOpenBtn = el('button', 'btn btn-small', 'Open IEP / 504 AT Trial Report');
      atOpenBtn.type = 'button';
      atOpenBtn.id = 'learner-at-report-open';
      atOpenBtn.addEventListener('click', function () {
        var ok = window.AlloPacketsAtReport.openPrintableAtReport(learner.label || 'Student', learner.sessions, currentSett());
        say(ok ? 'Opened printable IEP / 504 Assistive Technology Trial Report.' : 'Could not open the AT Trial Report in this browser.');
      });
      var atDlBtn = el('button', 'btn btn-small', 'Download AT Trial Report (.html)');
      atDlBtn.type = 'button';
      atDlBtn.id = 'learner-at-report-download';
      atDlBtn.addEventListener('click', function () {
        var ok = window.AlloPacketsAtReport.downloadAtReport(learner.label || 'Student', learner.sessions, currentSett());
        say(ok ? 'Downloaded offline IEP / 504 Assistive Technology Trial Report.' : 'Could not download the AT Trial Report.');
      });
      var atCopyBtn = el('button', 'btn btn-small', 'Copy PLAAFP / SETT summary');
      atCopyBtn.type = 'button';
      atCopyBtn.id = 'learner-at-report-copy-plaafp';
      var atCopyHost = el('div', 'copy-summary-wrap no-print');
      atCopyHost.id = 'learner-at-plaafp-box';
      atCopyHost.hidden = true;
      atCopyBtn.addEventListener('click', function () {
        var txt = typeof window.AlloPacketsAtReport.buildPlaafpSummaryText === 'function'
          ? window.AlloPacketsAtReport.buildPlaafpSummaryText(learner.label || 'Student', learner.sessions, currentSett())
          : window.AlloPacketsAtReport.analyzeLearnerSessions(learner.label || 'Student', learner.sessions, currentSett()).draftWording;
        var showManual = function () {
          atCopyHost.textContent = '';
          var ta = el('textarea', 'copy-summary-box');
          ta.readOnly = true;
          ta.rows = 7;
          ta.setAttribute('aria-label', 'PLAAFP and SETT summary text');
          ta.value = txt;
          add(atCopyHost, ta);
          atCopyHost.hidden = false;
          try { ta.focus(); ta.select(); } catch (_) {}
          say('PLAAFP / SETT summary is ready below to copy.');
        };
        if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
          window.navigator.clipboard.writeText(txt).then(function () {
            atCopyHost.hidden = true;
            atCopyBtn.textContent = 'Copied PLAAFP summary';
            window.setTimeout(function () { atCopyBtn.textContent = 'Copy PLAAFP / SETT summary'; }, 2200);
            say('Copied PLAAFP / SETT summary for ' + (learner.label || 'student') + '.');
          }, showManual);
        } else {
          showManual();
        }
      });
      add(atActions, atOpenBtn, atDlBtn, atCopyBtn);
      add(atBox, atActions, atCopyHost);
      add(body, atBox);
    }
    // 2026-12-22: Guided Reading & Math Pathway closed teacher check-in loop (needs_teacher alerts -> 1-click Live DI + 1-page Skill Builder).
    (function renderGuidedPathwayAlerts() {
      var alerts = collectGuidedPathwayAlerts(learner.sessions || []);
      if (!alerts.length) return;
      var hasRead = alerts.some(function (a) { return a.domain !== 'math'; });
      var hasMath = alerts.some(function (a) { return a.domain === 'math'; });
      var headingText = (hasRead && hasMath)
        ? ('Guided Reading & Math Pathways: Needs a 5-min teacher lesson (' + alerts.length + ')')
        : (hasMath
          ? ('Guided Math Pathway: Needs a 5-min teacher lesson (' + alerts.length + ')')
          : ('Guided Reading Pathway: Needs a 5-min teacher lesson (' + alerts.length + ')'));
      var pwBox = el('div', 'sec-lit-summary');
      pwBox.setAttribute('data-guided-pathway-alerts', '1');
      add(pwBox, el('h4', 'learner-sub', headingText));
      var studentCodes = learner.label && learner.label !== reader.NO_NAME ? [learner.label] : [];
      var learnerParam = studentCodes.length ? ('&student=' + encodeURIComponent(studentCodes[0])) : '';
      alerts.forEach(function (al) {
        var isMathAl = al.domain === 'math';
        var domPrefix = (hasRead && hasMath) ? (isMathAl ? 'Math \u00B7 ' : 'Reading \u00B7 ') : '';
        var focusLabel = isMathAl ? ' \u00B7 Focus: ' : ' \u00B7 Words: ';
        var rowText = domPrefix + 'Step ' + al.step + ' \u2014 ' + al.skill + (al.words.length ? (focusLabel + al.words.join(', ')) : '') + ' \u00B7 Paused after 2 mini-lesson cycles.';
        add(pwBox, el('p', 'hint', rowText));
        if (al.misconceptionLabel || al.misconceptionNote) {
          var miscRow = el('p', 'hint', 'Observed pattern: ' + (al.misconceptionLabel || 'Skill check-in') + (al.misconceptionNote ? (' \u2014 ' + al.misconceptionNote) : ''));
          miscRow.setAttribute('data-pathway-misconception', al.misconceptionCode || '1');
          add(pwBox, miscRow);
        }
        var actions = el('div', 'sec-lit-actions');
        var diHref = isMathAl
          ? routeMathPathwayStudio(al.step, al.studioHref, al.strand || al.skill, studentCodes, al.words)
          : routeReadingPathwayStudio(al.step, al.skillText || al.skill, al.words, studentCodes);
        var diLabel = isMathAl
          ? (al.studioLabel ? (al.studioLabel + ' (Step ' + al.step + ')') : ('Launch 5-min Live Math DI Studio (Step ' + al.step + ')'))
          : ('Launch 5-min Live DI Script (Step ' + al.step + ')');
        var openLabel = isMathAl ? ('Open Guided Math Pathway at Step ' + al.step) : ('Open Guided Pathway at Step ' + al.step);
        var builderHref = isMathAl
          ? ('packets-math-pathway.html#step=' + al.step + learnerParam + '&zen=0&builder=1')
          : readingSkillBuilderHref(al.step, al.skillCode, al.taskId);
        var openHref = isMathAl
          ? ('packets-math-pathway.html#step=' + al.step + learnerParam + '&zen=0')
          : ('packets-pathway.html#step=' + al.step + learnerParam + '&zen=0');
        actions.appendChild(navButton(diLabel, diHref));
        actions.appendChild(navButton('Print 1-Page Skill Builder', builderHref));
        actions.appendChild(navButton(openLabel, openHref));
        add(pwBox, actions);
      });
      add(body, pwBox);
    }());
    (function renderGuidedPathwayTeacherChecks() {
      var checks = [];
      var seenChk = Object.create(null);
      var obsLabels = {
        independent: 'Independent',
        with_support: 'With support',
        revisit: 'Revisit',
        not_checked: 'Not checked',
        needs_practice: 'Needs practice',
        pending: 'Pending',
      };
      (learner.sessions || []).forEach(function (s) {
        if (!s || !Array.isArray(s.teacherChecks) || !s.teacherChecks.length) return;
        var domPrefix = isMathPathwaySession(s) ? 'Math' : 'Reading';
        s.teacherChecks.forEach(function (chk) {
          if (!chk || typeof chk !== 'object') return;
          var dateStr = String(chk.date || '').trim();
          var stepNum = Number(chk.step) || 1;
          var skillStr = String(chk.skillName || ('Step ' + stepNum)).trim();
          var rawObs = String(chk.observation || '').trim();
          var obsStr = own(obsLabels, rawObs.toLowerCase()) ? obsLabels[rawObs.toLowerCase()] : (rawObs || '\u2014');
          var noteStr = String(chk.note || '').trim() || '\u2014';
          var nextStr = String(chk.nextRecheckDate || '').trim() || '\u2014';
          var key = [domPrefix, dateStr, stepNum, skillStr, obsStr, noteStr, nextStr].join('|');
          if (seenChk[key]) return;
          seenChk[key] = true;
          checks.push({
            date: dateStr || '\u2014',
            sortKey: dateStr || '',
            stepSkill: domPrefix + ' · Step ' + stepNum + ' — ' + skillStr,
            observation: obsStr,
            note: noteStr,
            nextRecheckDate: nextStr,
          });
        });
      });
      if (!checks.length) return;
      checks.sort(function (a, b) {
        return String(b.sortKey).localeCompare(String(a.sortKey));
      });
      var fold = el('details', 'pathway-rti-log');
      fold.setAttribute('data-pathway-rti-log', '1');
      add(fold, el('summary', '', 'Teacher check-in log (' + checks.length + ')'));
      var rows = checks.slice(0, 40).map(function (c) {
        return [c.date, c.stepSkill, c.observation, c.note, c.nextRecheckDate];
      });
      add(fold, plainTable('Teacher check-in log for ' + learner.label, ['Date', 'Step / Skill', 'Observation', 'Note', 'Next recheck'], rows, 'wide'));
      add(body, fold);
    }());
    // The cards are on the page now, so each chart can be drawn at the width it has.
    redraws.forEach(function (redraw) { redraw(); });
    add(body, drawPaperForm(learner, seriesList));
    var wrong = reader.wrongAnswers(learner.sessions, 8);
    if (wrong.length) {
      add(body, el('h4', 'learner-sub', 'Most frequent wrong answers in practice'),
        plainTable('Most frequent wrong answers in practice', ['Word', 'Answered', 'Times'], wrong.map(function (row) { return [row.madeUp ? [row.word, 'made-up word'] : row.word, row.answer, String(row.times)]; }), 'narrow'));
    }
    var srSeen = Object.create(null), srMissed = [], srModes = [];
    var vocabSeen = Object.create(null), vocabMissed = [];
    var mazeSeen = Object.create(null), mazeMissed = [];
    var wsSeen = Object.create(null), wsMissed = [];
    var mathSeen = Object.create(null), mathMissed = [];
    var mathKnownSeen = Object.create(null), mathKnownCandidates = [];
    var qdMissedCount = 0, mnMissedCount = 0;
    var manipMissedCount = 0, stemMissedCount = 0, lifeMissedCount = 0, choiceMissedCount = 0;
    var manipMissedByAct = Object.create(null);
    var stemMissedByAct = Object.create(null);
    var lifeMissedByAct = Object.create(null);
    var mathBlocked = Object.create(null);
    learner.sessions.forEach(function (s) {
      var sMode = srModeOf(s);
      var srSpecial = isSrSpecialMode(sMode);
      (s.items || []).forEach(function (it) {
        if (it.practice || !it.attempted) return;
        var act = String(it.activity || '');
        if (/^math_(?:computation|ccc|rehearsal)$/i.test(act)) {
          var mf = parseMathFactText(it.word);
          if (!mf) return;
          if (!(it.firstTry && it.correct)) {
            mathBlocked[mf.key] = true;
            if (mf.op === '+' || mf.op === 'x') mathBlocked[mf.b + mf.op + mf.a] = true;
            if (!mathSeen[mf.key] && mathMissed.length < 12) {
              mathSeen[mf.key] = true;
              mathMissed.push(mf.text);
            }
          } else if (!mathKnownSeen[mf.key] && mathKnownCandidates.length < 24) {
            mathKnownSeen[mf.key] = true;
            mathKnownCandidates.push(mf);
          }
          return;
        }
        if (it.firstTry && it.correct) return;
        if (act === 'symbol_runner') {
          var sym = String(it.target || it.word || '').trim();
          if (!sym) return;
          if (srSpecial) {
            if (srModes.indexOf(sMode) < 0 && srModes.length < 2) srModes.push(sMode);
            return;
          }
          if (!SR_CUSTOM_TOKEN.test(sym)) return;
          var key = sym.toLowerCase();
          if (srSeen[key] || srMissed.length >= 6) return;
          srSeen[key] = true;
          srMissed.push(sym);
        } else if (/^vocab_/i.test(act)) {
          var vw = String(it.word || it.target || '').trim();
          var vKey = vw.toLowerCase();
          if (!vw || vocabSeen[vKey] || vocabMissed.length >= 12) return;
          vocabSeen[vKey] = true;
          vocabMissed.push(vw);
        } else if (act === 'maze_reading') {
          var mw = mazeContentWord(it);
          if (!mw || mazeSeen[mw] || mazeMissed.length >= 12) return;
          mazeSeen[mw] = true;
          mazeMissed.push(mw);
        } else if (act === 'quantity_discrimination') {
          qdMissedCount += 1;
        } else if (act === 'missing_number') {
          mnMissedCount += 1;
        } else if (/^manip_/i.test(act)) {
          manipMissedCount += 1;
          manipMissedByAct[act] = (manipMissedByAct[act] || 0) + 1;
        } else if (/^stem_/i.test(act)) {
          stemMissedCount += 1;
          stemMissedByAct[act] = (stemMissedByAct[act] || 0) + 1;
        } else if (/^life_/i.test(act)) {
          lifeMissedCount += 1;
          lifeMissedByAct[act] = (lifeMissedByAct[act] || 0) + 1;
        } else if (act === 'concept_sort' || act === 'sequence_order') {
          choiceMissedCount += 1;
        } else if (act === 'audio_companion' || (reader && reader.ACTIVITIES && own(reader.ACTIVITIES, act))) {
          if (it.transferType === 'made-up') return;
          var ww = String(it.word || it.target || '').trim().replace(/^[^a-z]+|[^a-z]+$/gi, '');
          if ((!ww || !/^[a-z]{2,16}$/i.test(ww)) && act === 'audio_companion') {
            ww = String(it.target || '').trim().replace(/^[^a-z]+|[^a-z]+$/gi, '');
          }
          var wKey = ww.toLowerCase();
          if (!ww || !/^[a-z]{2,16}$/i.test(ww) || wsSeen[wKey] || wsMissed.length >= 12) return;
          wsSeen[wKey] = true;
          wsMissed.push(ww);
        }
      });
    });
    var mathDiag = analyzeMathCheckErrors(learner.sessions);
    var mathPatterns = typeof reader.classifyMathCheckErrors === 'function' ? reader.classifyMathCheckErrors(learner.sessions) : null;
    var mathSlowKeys = Object.create(null);
    mathDiag.slowAccurateFacts.forEach(function (row) { mathSlowKeys[row.key] = true; });
    var mathKnown = [];
    mathKnownCandidates.forEach(function (cand) {
      if (mathKnown.length >= 8 || mathBlocked[cand.key] || mathSlowKeys[cand.key]) return;
      mathKnown.push(cand.text);
    });
    if ((mathDiag.hasMathChecks && (mathDiag.quadrants.inaccurate > 0 || mathDiag.quadrants.accurateSlow > 0 || mathDiag.skipFrustration)) || (mathPatterns && mathPatterns.patterns.length > 0)) {
      var mfFold = el('details', 'check-missed-fold math-error-fold');
      var opSummaryParts = ['add', 'sub', 'mul', 'div']
        .filter(function (k) { return mathDiag.opErrors[k] > 0; })
        .map(function (k) { return MATH_OP_NAMES[k] + ': ' + mathDiag.opErrors[k]; });
      var quadText = 'Accurate & fluent: ' + mathDiag.quadrants.accurateFluent
        + ' \u00b7 Accurate \u2014 build automaticity (>4 s): ' + mathDiag.quadrants.accurateSlow
        + ' \u00b7 Inaccurate: ' + mathDiag.quadrants.inaccurate
        + (mathDiag.skips > 0 ? ' \u00b7 Skipped: ' + mathDiag.skips : '') + '.';
      var mfBody = el('div', 'math-error-body');
      if (mathDiag.hasMathChecks) add(mfBody, el('p', 'hint math-quadrant-line', quadText));
      if (opSummaryParts.length) add(mfBody, el('p', 'hint math-op-line', 'Errors by operation: ' + opSummaryParts.join(', ') + '.'));
      if (mathPatterns && mathPatterns.summaryLine) {
        var patP = el('p', 'hint math-pattern-line', 'Error patterns noticed: ' + mathPatterns.summaryLine);
        patP.setAttribute('data-math-error-patterns', '1');
        add(mfBody, patP);
      }
      if (mathDiag.skipFrustration) add(mfBody, el('p', 'note math-skip-flag', mathDiag.skipFlagMessage + '.'));
      if (mathDiag.slowAccurateFacts.length) {
        add(mfBody, plainTable('Accurate but slow math facts for ' + learner.label, ['Fact', 'Time', 'Status'],
          mathDiag.slowAccurateFacts.slice(0, 12).map(function (row) {
            return [row.text, tenths(row.timeMs), row.label];
          }), 'narrow'));
      }
      add(mfFold, el('summary', '', 'Math fluency error & automaticity breakdown'), mfBody);
      add(body, mfFold);
    }
    var buildDomainObservationFold = function (domainKey, domainLabel) {
      var readDomRating = function () {
        return (state.adultRatings && own(state.adultRatings, domainKey) && state.adultRatings[domainKey]) || {};
      };
      var savedDom = readDomRating();
      var hasDom = !!(savedDom.responsiveness || savedDom.effort || savedDom.carryover);
      var fold = el('details', 'modifiability-fold');
      fold.setAttribute('data-domain-observation', domainLabel);
      if (hasDom || modFoldOpenKey === domainKey) fold.open = true;
      fold.addEventListener('toggle', function () { modFoldOpenKey = fold.open ? domainKey : ''; });
      add(fold, el('summary', '', 'Optional adult observation (' + domainLabel + ', 3 quick questions)' + (hasDom ? ' \u2014 saved' : '')));
      var mBody = el('div', 'modifiability-body');
      add(mBody, el('p', 'hint', 'Only for an adult who watched the session. Leave blank to skip. Kept on this device only.'));
      [
        { field: 'responsiveness', label: 'How responsive was the student during teaching?', opts: [['quick', 'Quick to respond'], ['coached', 'Responded with coaching'], ['hard', 'Needed full modeling']] },
        { field: 'effort', label: 'How much teaching effort did it take?', opts: [['low', 'Low effort'], ['moderate', 'Moderate effort'], ['high', 'High effort']] },
        { field: 'carryover', label: 'Did the student use what was taught on later items?', opts: [['right_away', 'Used right away'], ['with_reminder', 'Used with a reminder'], ['not_yet', 'Not yet']] },
      ].forEach(function (q) {
        var row = el('div', 'modifiability-row');
        row.setAttribute('data-mod-field', q.field);
        add(row, el('p', 'modifiability-q', q.label));
        var grp = el('div', 'modifiability-opts');
        grp.setAttribute('role', 'group');
        grp.setAttribute('aria-label', q.label);
        q.opts.forEach(function (pair) {
          var on = savedDom[q.field] === pair[0];
          var b = button('btn btn-small' + (on ? ' is-on' : ''), pair[1]);
          b.setAttribute('data-mod-val', pair[0]);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          b.addEventListener('click', function () {
            if (!state.adultRatings) state.adultRatings = Object.create(null);
            var cur = Object.assign({}, readDomRating());
            var cleared = cur[q.field] === pair[0];
            if (cleared) delete cur[q.field];
            else cur[q.field] = pair[0];
            if (Object.keys(cur).length) state.adultRatings[domainKey] = cur;
            else delete state.adultRatings[domainKey];
            modFoldOpenKey = domainKey;
            markEdited();
            persist();
            offerSave();
            drawLearner();
            say(cleared ? ('Cleared observation: ' + pair[1] + '.') : ('Saved observation: ' + pair[1] + '.'));
          });
          grp.appendChild(b);
        });
        add(row, grp);
        add(mBody, row);
      });
      add(fold, mBody);
      return { fold: fold, read: readDomRating };
    };
    var mathTeach = typeof reader.mathTeachingReport === 'function' ? reader.mathTeachingReport(learner.sessions) : null;
    var learnerMathFam = typeof reader.mathFamilyMasteryReport === 'function' ? reader.mathFamilyMasteryReport(learner.sessions) : null;
    var learnerLitSkill = typeof reader.literacySkillMasteryReport === 'function' ? reader.literacySkillMasteryReport(learner.sessions) : null;
    if (learnerMathFam && learnerMathFam.hasData) {
      var lmfSec = el('section', 'dynamic-card');
      lmfSec.setAttribute('data-learner-math-family-mastery', '1');
      add(lmfSec, el('h4', 'learner-sub', 'Math fact-family mastery'));
      add(lmfSec, el('p', 'hint', learnerMathFam.disclaimer));
      var lmfTail = learner.label && learner.label !== reader.NO_NAME ? ('&learner=' + encodeURIComponent(learner.label)) : '';
      var lmfRows = learnerMathFam.buckets.map(function (b) {
        return [
          b.label,
          b.firstTryRight + ' / ' + b.items + ' (' + b.firstTryPct + '%)',
          b.status,
          buildBucketTrendCell(b),
          b.sampleMissed.length ? b.sampleMissed.join(', ') : 'None',
          b.firstTryPct < 85 ? navButton('Teach ' + b.label + ' with this student', b.familyHref + lmfTail) : 'Solid',
        ];
      });
      add(lmfSec, plainTable('Math fact-family mastery for ' + learner.label, ['Fact family', 'First-try accuracy', 'Status', 'Trend', 'Sample misses', 'Action'], lmfRows, 'narrow'));
      var lmfActions = el('div', 'next-practice-links no-print');
      if (typeof reader.mathFamilyMasteryCsv === 'function') {
        var lmfCsvBtn = button('btn btn-small no-print', 'Download math family mastery CSV');
        lmfCsvBtn.setAttribute('data-learner-math-family-csv', '1');
        lmfCsvBtn.addEventListener('click', function () {
          saveFile('math-family-mastery__' + fileSafeName(learner.label, 'student') + '.csv', reader.mathFamilyMasteryCsv(learnerMathFam, learner.label), 'text/csv;charset=utf-8');
        });
        lmfActions.appendChild(lmfCsvBtn);
      }
      if (typeof reader.mathFamilyFocusOfflineQuizHref === 'function') {
        var lmfQuizHref = reader.mathFamilyFocusOfflineQuizHref(learnerMathFam, learner.label !== reader.NO_NAME ? learner.label : '');
        if (lmfQuizHref) {
          var lmfQuizBtn = navButton('Offline exit ticket on focus math facts', lmfQuizHref);
          lmfQuizBtn.setAttribute('data-learner-math-family-quiz', '1');
          lmfActions.appendChild(lmfQuizBtn);
        }
      }
      if (!(learnerLitSkill && learnerLitSkill.hasData) && typeof reader.masteryMatrixBriefHtml === 'function') {
        var lmfBriefBtn = button('btn btn-small no-print', 'Print 1-page MTSS Mastery Brief (.html)');
        lmfBriefBtn.setAttribute('data-learner-mastery-brief', '1');
        lmfBriefBtn.addEventListener('click', function () {
          var html = reader.masteryMatrixBriefHtml(learnerMathFam, learnerLitSkill, { scope: learner.label });
          if (html) saveFile('mtss-mastery-brief__' + fileSafeName(learner.label, 'student') + '.html', html, 'text/html;charset=utf-8');
        });
        lmfActions.appendChild(lmfBriefBtn);
      }
      if (!(learnerLitSkill && learnerLitSkill.hasData) && typeof reader.learnerMtssProgressHtml === 'function') {
        var lmfProgBtn = button('btn btn-small no-print', 'Print Student MTSS Progress Brief (.html)');
        lmfProgBtn.setAttribute('data-learner-mtss-progress-brief', '1');
        lmfProgBtn.addEventListener('click', function () {
          var html = reader.learnerMtssProgressHtml(learner, { codeName: learner.label });
          if (html) saveFile('student-mtss-progress-brief__' + fileSafeName(learner.label, 'student') + '.html', html, 'text/html;charset=utf-8');
        });
        lmfActions.appendChild(lmfProgBtn);
      }
      if (!(learnerLitSkill && learnerLitSkill.hasData) && typeof reader.learnerFamilyMasteryNoteHtml === 'function') {
        var lmfLangSel = buildFamilyNoteLangSelect('data-learner-family-lang');
        if (lmfLangSel) lmfActions.appendChild(lmfLangSel);
        var lmfFamBtn = button('btn btn-small no-print', 'Print Family Practice Note (.html)');
        lmfFamBtn.setAttribute('data-learner-family-note', '1');
        lmfFamBtn.addEventListener('click', function () {
          var lang = lmfLangSel ? String(lmfLangSel.value || '') : '';
          var html = reader.learnerFamilyMasteryNoteHtml(learnerMathFam, learnerLitSkill, { codeName: learner.label, homeLang: lang, bilingualLib: (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null });
          if (html) saveFile('family-practice-note__' + fileSafeName(learner.label, 'student') + '.html', html, 'text/html;charset=utf-8');
        });
        lmfActions.appendChild(lmfFamBtn);
      }
      if (!(learnerLitSkill && learnerLitSkill.hasData) && typeof reader.masteryFocusWeekPlanJson === 'function') {
        var lmfLearners = learner.label && learner.label !== reader.NO_NAME ? [learner.label] : [];
        var lmfWpJson = reader.masteryFocusWeekPlanJson(learnerMathFam, learnerLitSkill, { title: (lmfLearners[0] ? (lmfLearners[0] + ' — ') : '') + 'Math Focus Weekly Plan', learners: lmfLearners });
        if (lmfWpJson) {
          var lmfWpBtn = button('btn btn-small no-print', 'Download Focus Weekly Rotation (.json)');
          lmfWpBtn.setAttribute('data-learner-mastery-week-plan', '1');
          lmfWpBtn.addEventListener('click', function () {
            saveFile('mastery-focus-week-plan__' + fileSafeName(learner.label, 'student') + '.json', lmfWpJson, 'application/json;charset=utf-8');
          });
          lmfActions.appendChild(lmfWpBtn);
        }
      }
      if (!(learnerLitSkill && learnerLitSkill.hasData) && typeof reader.masteryFocusLessonBlockHref === 'function') {
        var lmfLbLearners = learner.label && learner.label !== reader.NO_NAME ? [learner.label] : [];
        var lmfLbHref = reader.masteryFocusLessonBlockHref(learnerMathFam, learnerLitSkill, { title: (lmfLbLearners[0] ? (lmfLbLearners[0] + ' — ') : '') + 'Math Focus Lesson Block', learners: lmfLbLearners });
        if (lmfLbHref) {
          var lmfLbBtn = navButton('Launch Focus Lesson Block', lmfLbHref);
          lmfLbBtn.setAttribute('data-learner-mastery-lesson-block', '1');
          lmfActions.appendChild(lmfLbBtn);
        }
      }
      if (!(learnerLitSkill && learnerLitSkill.hasData)) {
        var lmfCopyBtn = buildGroupMasteryCopyButton(learnerMathFam, learnerLitSkill, learner.label);
        if (lmfCopyBtn) lmfActions.appendChild(lmfCopyBtn);
      }
      if (lmfActions.childNodes.length) add(lmfSec, lmfActions);
      add(body, lmfSec);
    }
    if (learnerLitSkill && learnerLitSkill.hasData) {
      var llsSec = el('section', 'dynamic-card');
      llsSec.setAttribute('data-learner-literacy-skill-mastery', '1');
      add(llsSec, el('h4', 'learner-sub', 'Literacy skill-family mastery'));
      add(llsSec, el('p', 'hint', learnerLitSkill.disclaimer));
      var llsTail = learner.label && learner.label !== reader.NO_NAME ? ('&learners=' + encodeURIComponent(learner.label)) : '';
      var llsRows = learnerLitSkill.buckets.map(function (b) {
        return [
          b.label,
          b.firstTryRight + ' / ' + b.items + ' (' + b.firstTryPct + '%)',
          b.status,
          buildBucketTrendCell(b),
          b.sampleMissed.length ? b.sampleMissed.join(', ') : 'None',
          b.firstTryPct < 85 && b.studioHref ? navButton('Teach skill live', b.studioHref + llsTail) : 'Solid',
        ];
      });
      add(llsSec, plainTable('Literacy skill-family mastery for ' + learner.label, ['Skill family', 'First-try accuracy', 'Status', 'Trend', 'Sample misses', 'Action'], llsRows, 'narrow'));
      var llsActions = el('div', 'next-practice-links no-print');
      if (typeof reader.literacySkillMasteryCsv === 'function') {
        var llsCsvBtn = button('btn btn-small no-print', 'Download literacy skill mastery CSV');
        llsCsvBtn.setAttribute('data-learner-literacy-skill-csv', '1');
        llsCsvBtn.addEventListener('click', function () {
          saveFile('literacy-skill-mastery__' + fileSafeName(learner.label, 'student') + '.csv', reader.literacySkillMasteryCsv(learnerLitSkill, learner.label), 'text/csv;charset=utf-8');
        });
        llsActions.appendChild(llsCsvBtn);
      }
      if (typeof reader.literacySkillFocusOfflineQuizHref === 'function') {
        var llsQuizHref = reader.literacySkillFocusOfflineQuizHref(learnerLitSkill, learner.label !== reader.NO_NAME ? learner.label : '');
        if (llsQuizHref) {
          var llsQuizBtn = navButton('Offline exit ticket on focus literacy words', llsQuizHref);
          llsQuizBtn.setAttribute('data-learner-literacy-skill-quiz', '1');
          llsActions.appendChild(llsQuizBtn);
        }
      }
      if (typeof reader.masteryMatrixBriefHtml === 'function') {
        var llsBriefBtn = button('btn btn-small no-print', 'Print 1-page MTSS Mastery Brief (.html)');
        llsBriefBtn.setAttribute('data-learner-mastery-brief', '1');
        llsBriefBtn.addEventListener('click', function () {
          var html = reader.masteryMatrixBriefHtml(learnerMathFam, learnerLitSkill, { scope: learner.label });
          if (html) saveFile('mtss-mastery-brief__' + fileSafeName(learner.label, 'student') + '.html', html, 'text/html;charset=utf-8');
        });
        llsActions.appendChild(llsBriefBtn);
      }
      if (typeof reader.learnerMtssProgressHtml === 'function') {
        var llsProgBtn = button('btn btn-small no-print', 'Print Student MTSS Progress Brief (.html)');
        llsProgBtn.setAttribute('data-learner-mtss-progress-brief', '1');
        llsProgBtn.addEventListener('click', function () {
          var html = reader.learnerMtssProgressHtml(learner, { codeName: learner.label });
          if (html) saveFile('student-mtss-progress-brief__' + fileSafeName(learner.label, 'student') + '.html', html, 'text/html;charset=utf-8');
        });
        llsActions.appendChild(llsProgBtn);
      }
      if (typeof reader.learnerFamilyMasteryNoteHtml === 'function') {
        var llsLangSel = buildFamilyNoteLangSelect('data-learner-family-lang');
        if (llsLangSel) llsActions.appendChild(llsLangSel);
        var llsFamBtn = button('btn btn-small no-print', 'Print Family Practice Note (.html)');
        llsFamBtn.setAttribute('data-learner-family-note', '1');
        llsFamBtn.addEventListener('click', function () {
          var lang = llsLangSel ? String(llsLangSel.value || '') : '';
          var html = reader.learnerFamilyMasteryNoteHtml(learnerMathFam, learnerLitSkill, { codeName: learner.label, homeLang: lang, bilingualLib: (typeof window !== 'undefined' && window.AlloPacketStationBilingual) || null });
          if (html) saveFile('family-practice-note__' + fileSafeName(learner.label, 'student') + '.html', html, 'text/html;charset=utf-8');
        });
        llsActions.appendChild(llsFamBtn);
      }
      if (typeof reader.masteryFocusWeekPlanJson === 'function') {
        var llsLearners = learner.label && learner.label !== reader.NO_NAME ? [learner.label] : [];
        var llsWpJson = reader.masteryFocusWeekPlanJson(learnerMathFam, learnerLitSkill, { title: (llsLearners[0] ? (llsLearners[0] + ' — ') : '') + 'Mastery Focus Weekly Plan', learners: llsLearners });
        if (llsWpJson) {
          var llsWpBtn = button('btn btn-small no-print', 'Download Focus Weekly Rotation (.json)');
          llsWpBtn.setAttribute('data-learner-mastery-week-plan', '1');
          llsWpBtn.addEventListener('click', function () {
            saveFile('mastery-focus-week-plan__' + fileSafeName(learner.label, 'student') + '.json', llsWpJson, 'application/json;charset=utf-8');
          });
          llsActions.appendChild(llsWpBtn);
        }
      }
      if (typeof reader.masteryFocusLessonBlockHref === 'function') {
        var llsLbLearners = learner.label && learner.label !== reader.NO_NAME ? [learner.label] : [];
        var llsLbHref = reader.masteryFocusLessonBlockHref(learnerMathFam, learnerLitSkill, { title: (llsLbLearners[0] ? (llsLbLearners[0] + ' — ') : '') + 'Mastery Focus Lesson Block', learners: llsLbLearners });
        if (llsLbHref) {
          var llsLbBtn = navButton('Launch Focus Lesson Block', llsLbHref);
          llsLbBtn.setAttribute('data-learner-mastery-lesson-block', '1');
          llsActions.appendChild(llsLbBtn);
        }
      }
      var llsCopyBtn = buildGroupMasteryCopyButton(learnerMathFam, learnerLitSkill, learner.label);
      if (llsCopyBtn) llsActions.appendChild(llsCopyBtn);
      if (llsActions.childNodes.length) add(llsSec, llsActions);
      add(body, llsSec);
    }
    var learnerStalledLearners = learner.label && learner.label !== reader.NO_NAME ? [learner.label] : [];
    var learnerStalled = typeof reader.stalledSkillStepBackReport === 'function'
      ? reader.stalledSkillStepBackReport(learnerMathFam, learnerLitSkill, {
          title: (learnerStalledLearners[0] ? (learnerStalledLearners[0] + ' — ') : '') + 'Tier-3 Step-Back Lesson Block',
          learners: learnerStalledLearners,
        })
      : null;
    if (learnerStalled && learnerStalled.hasData) {
      var lstSec = el('section', 'dynamic-card');
      lstSec.setAttribute('data-learner-stalled-stepback', '1');
      add(lstSec, el('h4', 'learner-sub', 'Stalled skills across 2+ dates — Concrete step-back plan'));
      add(lstSec, el('p', 'hint', learnerStalled.disclaimer));
      var lstRows = learnerStalled.items.map(function (it) {
        return [
          it.domain + ' · ' + it.label,
          it.trendLabel,
          it.stepBackCue,
          navButton('Step-back live', it.stepBackHref),
        ];
      });
      add(lstSec, plainTable('Stalled skills across 2+ dates for ' + learner.label, ['Skill family', 'Multi-date trend', 'Concrete step-back plan', 'Action'], lstRows, 'narrow'));
      var lstActions = el('div', 'next-practice-links no-print');
      var lstCopyStatus = el('span', 'hint', '');
      lstCopyStatus.setAttribute('role', 'status');
      if (typeof reader.stalledSkillStepBackText === 'function') {
        var lstCopyBtn = button('btn btn-small no-print', 'Copy MTSS step-back note');
        lstCopyBtn.setAttribute('data-learner-stalled-copy', '1');
        lstCopyBtn.addEventListener('click', function () {
          var txt = reader.stalledSkillStepBackText(learnerStalled, learner.label);
          if (!txt) return;
          if (typeof window !== 'undefined' && window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            window.navigator.clipboard.writeText(txt).then(function () {
              lstCopyStatus.textContent = 'Copied MTSS step-back note (code names only).';
            }, function () {
              saveFile('mtss-stepback-note__' + fileSafeName(learner.label, 'student') + '.txt', txt + '\n', 'text/plain;charset=utf-8');
              lstCopyStatus.textContent = 'Downloaded MTSS step-back note (.txt).';
            });
          } else {
            saveFile('mtss-stepback-note__' + fileSafeName(learner.label, 'student') + '.txt', txt + '\n', 'text/plain;charset=utf-8');
            lstCopyStatus.textContent = 'Downloaded MTSS step-back note (.txt).';
          }
        });
        lstActions.appendChild(lstCopyBtn);
      }
      if (learnerStalled.stepBackLessonBlockHref) {
        var lstLbBtn = navButton('Launch Tier-3 Step-Back Lesson Block', learnerStalled.stepBackLessonBlockHref);
        lstLbBtn.setAttribute('data-learner-stalled-lesson-block', '1');
        lstActions.appendChild(lstLbBtn);
      }
      add(lstSec, lstActions, lstCopyStatus);
      add(body, lstSec);
    }
    var learnerGrowth = typeof reader.groupGrowthCelebrationReport === 'function'
      ? reader.groupGrowthCelebrationReport([learner])
      : null;
    if (learnerGrowth && learnerGrowth.hasData) {
      var lgrSec = el('section', 'dynamic-card');
      lgrSec.setAttribute('data-learner-growth-celebration', '1');
      add(lgrSec, el('h4', 'learner-sub', 'Multi-date growth & ready-to-fade celebrations'));
      add(lgrSec, el('p', 'hint', learnerGrowth.disclaimer));
      if (learnerGrowth.summaryLine) add(lgrSec, el('p', 'hint', learnerGrowth.summaryLine));
      var lgrRows = learnerGrowth.items.map(function (it) {
        return [it.domain + ' \u00b7 ' + it.skillLabel, it.trendLabel, it.statusLabel];
      });
      add(lgrSec, plainTable('Multi-date growth celebrations for ' + learner.label, ['Skill family', 'Multi-date trend', 'Milestone'], lgrRows, 'narrow'));
      var lgrActions = el('div', 'next-practice-links no-print');
      var lgrStatus = el('span', 'hint', '');
      lgrStatus.setAttribute('role', 'status');
      if (typeof reader.groupGrowthCelebrationText === 'function') {
        var lgrCopyBtn = button('btn btn-small no-print', 'Copy Growth Celebrations (code name)');
        lgrCopyBtn.setAttribute('data-learner-growth-copy', '1');
        lgrCopyBtn.addEventListener('click', function () {
          var txt = reader.groupGrowthCelebrationText(learnerGrowth, { title: learner.label + ' — Growth & Ready-to-Fade Celebrations' });
          if (!txt) return;
          if (typeof window !== 'undefined' && window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            window.navigator.clipboard.writeText(txt).then(function () {
              lgrStatus.textContent = 'Copied student growth celebrations (code name only).';
            }, function () {
              saveFile('growth-celebrations__' + fileSafeName(learner.label, 'student') + '.txt', txt + '\n', 'text/plain;charset=utf-8');
              lgrStatus.textContent = 'Downloaded student growth celebrations (.txt).';
            });
          } else {
            saveFile('growth-celebrations__' + fileSafeName(learner.label, 'student') + '.txt', txt + '\n', 'text/plain;charset=utf-8');
            lgrStatus.textContent = 'Downloaded student growth celebrations (.txt).';
          }
        });
        lgrActions.appendChild(lgrCopyBtn);
      }
      add(lgrSec, lgrActions, lgrStatus);
      add(body, lgrSec);
    }
    if (mathTeach && mathTeach.hasData) {
      var mtSec = el('section', 'dynamic-card');
      mtSec.setAttribute('data-math-teaching-card', '1');
      add(mtSec, el('h4', 'learner-sub', 'Response to math teaching'));
      if (mathTeach.summaryLine) add(mtSec, el('p', 'hint', mathTeach.summaryLine));
      if (mathTeach.evidence && mathTeach.evidence.length) {
        var responses = plainTable('Math responses for ' + learner.label,
          ['Response', 'Problems', 'Examples', 'Next teaching step'], mathTeach.evidence.map(function (row) {
            return [row.label, String(row.count) + (row.helped ? ' (' + row.helped + ' with help)' : ''), row.examples.join(' · '), row.next];
          }), 'narrow');
        responses.setAttribute('data-math-responses', '1');
        add(mtSec, responses, el('p', 'hint', 'Each problem counts once per session. Corrected means a successful retry. Retained means an unaided first answer on a later day. Transferred means an unaided first answer to a new example.'));
        var reviews = mathTeach.reviewLessons || [];
        function lessonLink(lesson, problem) {
          var link = el('a', 'btn btn-small no-print nav-new-tab', lesson ? 'Revisit “' + lesson.title + '” · ' + problem.number : 'Teach a short visual math lesson');
          link.href = 'packets-math-routines.html' + (lesson ? '#routine=' + encodeURIComponent(lesson.id) + '&problem=' + problem.slot +
            (lesson.mixId ? '&mix=' + encodeURIComponent(lesson.mixId) : '') : '');
          link.target = '_blank';
          link.rel = 'noopener';
          add(link, el('span', 'sr-only', NEW_TAB));
          return link;
        }
        if (reviews.length) add(mtSec, el('h5', 'learner-sub', 'Steps to revisit from the latest practice'));
        else add(mtSec, lessonLink());
        reviews.forEach(function (lesson, i) {
          lesson.problems.forEach(function (problem, j) {
            var details = el('details', 'math-review');
            details.open = i === 0 && j === 0;
            add(details, el('summary', '', problem.outcome + ' · ' + problem.prompt));
            if (problem.response) add(details, el('p', 'hint', problem.response));
            if (problem.modelNote) add(details, el('p', 'hint', problem.modelNote));
            if (problem.stepHelp && problem.stepHelp.length) {
              var shown = problem.stepHelp.map(function (step) { return step.note; }).join(' ');
              add(details, el('p', 'hint', shown + ' Revisit the problem and choose Work in steps. Ask for each number before showing a cue.'));
            }
            add(details, lessonLink(lesson, problem));
            add(mtSec, details);
          });
        });
      }
      if (mathTeach.persistentSummary) {
        var lPers = el('p', 'note', mathTeach.persistentSummary);
        lPers.setAttribute('data-math-persistent-cue', '1');
        add(mtSec, lPers);
      }
      if (mathTeach.taughtFacts.length) {
        add(mtSec, plainTable('Response to math fact teaching for ' + learner.label, ['Fact', 'Times taught', 'Outcome', 'Notes'],
          mathTeach.taughtFacts.map(function (row) {
            return [row.fact, String(row.taughtCount || (row.adultFlag ? 2 : 1)), row.verdict, row.detail];
          }), 'narrow'));
      }
      if (mathTeach.accurateButSlowFacts && mathTeach.accurateButSlowFacts.length) {
        var lb = mathTeach.latencyBands || { automatic: 0, strategic: 0, hesitant: mathTeach.accurateButSlowFacts.length, total: mathTeach.accurateButSlowFacts.length };
        add(mtSec, el('p', 'hint', 'Recall latency bands: ' + lb.automatic + ' automatic (<2 s) \u00b7 ' + lb.strategic + ' strategic (2\u20134 s) \u00b7 ' + lb.hesitant + ' hesitant (>4 s).'));
        var slowTbl = plainTable('Accurate but slow math facts (>4 s) for ' + learner.label, ['Fact', 'Max recall', 'Average', 'Next step'],
          mathTeach.accurateButSlowFacts.slice(0, 12).map(function (row) {
            return [row.fact, (row.recallMs / 1000).toFixed(1) + ' s', (row.avgRecallMs / 1000).toFixed(1) + ' s', 'Accurate but slow (>4 s) \u2014 build automaticity'];
          }), 'narrow');
        slowTbl.setAttribute('data-math-accurate-slow', '1');
        add(mtSec, slowTbl);
      }
      if (mathTeach.misconceptions.length) {
        var miscUl = el('ul', 'math-misc-list');
        miscUl.setAttribute('data-math-misconceptions', '1');
        mathTeach.misconceptions.forEach(function (m) {
          miscUl.appendChild(el('li', '', m.activityName + ': ' + m.label + ' (' + m.count + ')'));
        });
        add(mtSec, el('p', 'hint', 'Misconception cues flagged during practice:'), miscUl);
      }
      if (mathTeach.note) add(mtSec, el('p', 'hint', mathTeach.note));
      var mathObs = buildDomainObservationFold(learner.key + '::math', 'math');
      var mtBtns = [];
      if (typeof reader.mathTeachingCsv === 'function') {
        var mtCsvBtn = button('btn btn-small no-print', 'Download math teaching CSV');
        mtCsvBtn.setAttribute('data-math-teaching-csv', '');
        mtCsvBtn.addEventListener('click', function () {
          var mtCsvText = reader.mathTeachingCsv(learner.sessions, learner.label, mathObs.read());
          saveFile('math-response-to-teaching__' + fileSafeName(learner.label, 'student') + '.csv', mtCsvText, 'text/csv;charset=utf-8');
        });
        mtBtns.push(mtCsvBtn);
      }
      if (mathTeach.factsToTeachAgain.length) {
        var mtHref = 'packets-math-practice.html#rehearse=' + encodeURIComponent(mathTeach.factsToTeachAgain.join(','))
          + (mathKnown.length >= 3 ? '&known=' + encodeURIComponent(mathKnown.join(',')) : '') + '&script=1';
        mtBtns.push(navButton('Open Teacher routine for facts to teach again', mtHref));
        var mtLiveHref = 'packets-math-teach.html#rehearse=' + encodeURIComponent(mathTeach.factsToTeachAgain.slice(0, 8).join(','))
          + (learner.label && learner.label !== reader.NO_NAME ? ('&learner=' + encodeURIComponent(learner.label)) : '');
        mtBtns.push(navButton('Teach live in Math Teach Studio', mtLiveHref));
        var mtCheckHref = 'packets-check.html#own=' + encodeURIComponent(mathTeach.factsToTeachAgain.slice(0, 12).join('\n'));
        var mtCheckBtn = navButton('Quick check on missed facts', mtCheckHref);
        mtCheckBtn.setAttribute('data-learner-math-quick-check', '1');
        mtBtns.push(mtCheckBtn);
      }
      if (mathTeach.accurateButSlowFacts && mathTeach.accurateButSlowFacts.length) {
        var slowListStr = mathTeach.accurateButSlowFacts.slice(0, 8).map(function (r) { return r.fact; }).join(',');
        var mtSlowHref = 'packets-math-teach.html#rehearse=' + encodeURIComponent(slowListStr)
          + (learner.label && learner.label !== reader.NO_NAME ? ('&learner=' + encodeURIComponent(learner.label)) : '');
        var mtSlowBtn = navButton('Build automaticity on slow (>4s) facts', mtSlowHref);
        mtSlowBtn.setAttribute('data-learner-math-slow-rehearse', '1');
        mtBtns.push(mtSlowBtn);
      }
      if (mathTeach.topManipActivity) {
        mtBtns.push(navButton('Open Teacher DI script for Visual Math Manipulatives', 'packets-manipulatives.html#activity=' + encodeURIComponent(mathTeach.topManipActivity) + '&script=1'));
      }
      var hasFracMisc = mathTeach.topManipActivity === 'manip_fraction_bars'
        || mathTeach.studioTopic === 'fractions'
        || (Array.isArray(mathTeach.misconceptions) && mathTeach.misconceptions.some(function (m) { return m && m.activity === 'manip_fraction_bars'; }));
      if (hasFracMisc) {
        var lFracCode = learner.label && learner.label !== reader.NO_NAME ? learner.label : 'Student';
        var lFracBtn = navButton('Teach fractions live', 'packets-fraction-teach.html#learners=' + encodeURIComponent(lFracCode));
        lFracBtn.setAttribute('data-learner-frac-teach-live', '1');
        mtBtns.push(lFracBtn);
      }
      var hasPvMisc = mathTeach.placeValueFollowup
        || mathTeach.topManipActivity === 'manip_base_ten'
        || mathTeach.studioTopic === 'place_value'
        || (Array.isArray(mathTeach.misconceptions) && mathTeach.misconceptions.some(function (m) { return m && m.activity === 'manip_base_ten'; }));
      if (hasPvMisc) {
        var lPvCode = learner.label && learner.label !== reader.NO_NAME ? learner.label : 'Student';
        var lPvBtn = navButton('Teach place value live', 'packets-place-value-teach.html#learners=' + encodeURIComponent(lPvCode));
        lPvBtn.setAttribute('data-learner-pv-teach-live', '1');
        mtBtns.push(lPvBtn);
      }
      var hasAmMisc = mathTeach.areaModelFollowup
        || mathTeach.topManipActivity === 'manip_area_model'
        || mathTeach.studioTopic === 'area_model'
        || (Array.isArray(mathTeach.misconceptions) && mathTeach.misconceptions.some(function (m) { return m && m.activity === 'manip_area_model'; }));
      if (hasAmMisc) {
        var lAmCode = learner.label && learner.label !== reader.NO_NAME ? learner.label : 'Student';
        var lAmBtn = navButton('Teach area model live', 'packets-area-model-teach.html#learners=' + encodeURIComponent(lAmCode));
        lAmBtn.setAttribute('data-learner-am-teach-live', '1');
        mtBtns.push(lAmBtn);
      }
      var hasTimeMisc = mathTeach.timeLiveFollowup
        || mathTeach.topManipActivity === 'manip_clock'
        || mathTeach.studioTopic === 'time'
        || (Array.isArray(mathTeach.misconceptions) && mathTeach.misconceptions.some(function (m) {
          return m && (m.activity === 'manip_clock' || m.activity === 'life_calendar' || m.activity === 'life_transit');
        }));
      if (hasTimeMisc) {
        var lTmCode = learner.label && learner.label !== reader.NO_NAME ? learner.label : 'Student';
        var lTmBtn = navButton('Teach time live', 'packets-time-teach.html#learners=' + encodeURIComponent(lTmCode));
        lTmBtn.setAttribute('data-learner-time-teach-live', '1');
        mtBtns.push(lTmBtn);
      }
      var hasBalanceMisc = mathTeach.balanceLiveFollowup
        || mathTeach.topManipActivity === 'manip_balance_scale'
        || mathTeach.studioTopic === 'equations'
        || (Array.isArray(mathTeach.misconceptions) && mathTeach.misconceptions.some(function (m) {
          return m && m.activity === 'manip_balance_scale';
        }));
      if (hasBalanceMisc) {
        var lBsCode = learner.label && learner.label !== reader.NO_NAME ? learner.label : 'Student';
        var lBsBtn = navButton('Teach equations live', 'packets-balance-teach.html#learners=' + encodeURIComponent(lBsCode));
        lBsBtn.setAttribute('data-learner-balance-teach-live', '1');
        mtBtns.push(lBsBtn);
      }
      var hasNlMisc = mathTeach.numberLineLiveFollowup
        || mathTeach.topManipActivity === 'manip_number_line'
        || mathTeach.studioTopic === 'number_line'
        || (Array.isArray(mathTeach.misconceptions) && mathTeach.misconceptions.some(function (m) {
          return m && m.activity === 'manip_number_line';
        }));
      if (hasNlMisc) {
        var lNlCode = learner.label && learner.label !== reader.NO_NAME ? learner.label : 'Student';
        var lNlBtn = navButton('Teach number line live', 'packets-number-line-teach.html#learners=' + encodeURIComponent(lNlCode));
        lNlBtn.setAttribute('data-learner-nl-teach-live', '1');
        mtBtns.push(lNlBtn);
      }
      if (mathTeach.wordProblemFollowup || mathTeach.studioTopic === 'word_problems') {
        var lWpCode = learner.label && learner.label !== reader.NO_NAME ? learner.label : 'Student';
        var lWpBtn = navButton('Teach word-problem schemas live', 'packets-word-problem-teach.html#learners=' + encodeURIComponent(lWpCode));
        lWpBtn.setAttribute('data-learner-wp-teach-live', '1');
        mtBtns.push(lWpBtn);
      }
      if (mathTeach.topStemActivity) {
        mtBtns.push(navButton('Open Teacher DI script for STEM Labs', 'packets-stem-lab.html#activity=' + encodeURIComponent(mathTeach.topStemActivity) + '&script=1'));
      }
      if (mathTeach.topLifeActivity) {
        mtBtns.push(navButton('Open Teacher DI script for Life Skills', 'packets-life-skills.html#activity=' + encodeURIComponent(mathTeach.topLifeActivity) + '&script=1'));
      }
      if (mathTeach.studioFollowup || mathTeach.misconceptions.length > 0) {
        mtBtns.push(navButton('Open Math Intervention Studio', 'packets-math-studio.html#from=results'));
      }
      if (mtBtns.length) {
        var mtRow = el('div', 'next-practice-links no-print');
        mtBtns.forEach(function (b) { mtRow.appendChild(b); });
        add(mtSec, mtRow);
      }
      add(mtSec, mathObs.fold);
      add(body, mtSec);
    }
    var vocabTeach = typeof reader.vocabTeachingReport === 'function' ? reader.vocabTeachingReport(learner.sessions) : null;
    if (vocabTeach && vocabTeach.hasData) {
      var vtSec = el('section', 'dynamic-card');
      vtSec.setAttribute('data-vocab-teaching-card', '1');
      add(vtSec, el('h4', 'learner-sub', 'Response to vocabulary teaching'));
      if (vocabTeach.summaryLine) add(vtSec, el('p', 'hint', vocabTeach.summaryLine));
      if (vocabTeach.persistentSummary) {
        var vPers = el('p', 'note', vocabTeach.persistentSummary);
        vPers.setAttribute('data-vocab-persistent-cue', '1');
        add(vtSec, vPers);
      }
      add(vtSec, plainTable('Response to vocabulary teaching for ' + learner.label, ['Word', 'Times taught', 'Outcome', 'Notes'],
        vocabTeach.taughtWords.map(function (row) {
          return [row.word, String(row.taughtCount || (row.adultFlag ? 2 : 1)), row.verdict, row.detail];
        }), 'narrow'));
      if (vocabTeach.note) add(vtSec, el('p', 'hint', vocabTeach.note));
      var vocabObs = buildDomainObservationFold(learner.key + '::vocab', 'vocabulary');
      var vtBtns = [];
      if (typeof reader.vocabTeachingCsv === 'function') {
        var vtCsvBtn = button('btn btn-small no-print', 'Download vocabulary teaching CSV');
        vtCsvBtn.setAttribute('data-vocab-teaching-csv', '');
        vtCsvBtn.addEventListener('click', function () {
          var vtCsvText = reader.vocabTeachingCsv(learner.sessions, learner.label, vocabObs.read());
          saveFile('vocab-response-to-teaching__' + fileSafeName(learner.label, 'student') + '.csv', vtCsvText, 'text/csv;charset=utf-8');
        });
        vtBtns.push(vtCsvBtn);
      }
      if (vocabTeach.wordsToTeachAgain.length) {
        var vtCardScript = navButton('Open Teacher script for words to teach again', 'packets-vocab.html#rehearse=' + encodeURIComponent(vocabTeach.wordsToTeachAgain.join(',')) + '&script=1');
        vtCardScript.setAttribute('data-vocab-teaching-card-script', '1');
        vtBtns.push(vtCardScript);
        var vtCardCards = navButton('Open Word-Card drill script', 'packets-present-export.html#words=' + encodeURIComponent(vocabTeach.wordsToTeachAgain.join(',')) + '&script=1');
        vtCardCards.setAttribute('data-vocab-teaching-card-cards', '1');
        vtBtns.push(vtCardCards);
        var vtCardSingle = vocabTeach.wordsToTeachAgain.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(String(w || '').trim()); }).slice(0, 12);
        if (vtCardSingle.length) {
          var vtCardBlend = navButton('Teach & blend words', 'packets-make.html#rehearse=' + encodeURIComponent(vtCardSingle.join(',')) + '&teach=words');
          vtCardBlend.setAttribute('data-vocab-teaching-card-blend', '1');
          vtBtns.push(vtCardBlend);
        }
        var lVocCode1 = learner.label && learner.label !== reader.NO_NAME ? ('&learners=' + encodeURIComponent(learner.label)) : '';
        var vtCardLive = navButton('Teach vocab live', 'packets-vocab-teach.html#words=' + encodeURIComponent(vocabTeach.wordsToTeachAgain.join(',')) + lVocCode1);
        vtCardLive.setAttribute('data-learner-vocab-teach-live', '1');
        vtBtns.push(vtCardLive);
      }
      if (vtBtns.length) {
        var vtRow = el('div', 'next-practice-links no-print');
        vtBtns.forEach(function (b) { vtRow.appendChild(b); });
        add(vtSec, vtRow);
      }
      add(vtSec, vocabObs.fold);
      add(body, vtSec);
    }
    var qnReh = typeof reader.quickNamingRehearsalReport === 'function' ? reader.quickNamingRehearsalReport(learner.sessions) : null;
    if (qnReh && qnReh.hasData) {
      var qnSec = el('section', 'dynamic-card');
      qnSec.setAttribute('data-qn-rehearsal-card', '1');
      add(qnSec, el('h4', 'learner-sub', 'Quick Naming incremental rehearsal retention'));
      if (qnReh.summaryLine) add(qnSec, el('p', 'hint', qnReh.summaryLine));
      if (qnReh.newSymbols.length) {
        add(qnSec, plainTable('New symbol retention for ' + learner.label, ['New symbol', 'First-try right', 'Outcome'],
          qnReh.newSymbols.map(function (row) {
            return [row.symbol, row.firstTry + ' of ' + row.total, row.verdict];
          }), 'narrow'));
      }
      if (qnReh.symbolsToRehearse.length) {
        var qnRow = el('div', 'next-practice-links no-print');
        qnRow.appendChild(navButton('Rehearse hesitant symbols in Quick Naming', 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(qnReh.symbolsToRehearse.join(','))));
        var qnScriptBtn = navButton('Open Quick Naming Teacher script', 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(qnReh.symbolsToRehearse.join(',')) + '&script=1');
        qnScriptBtn.setAttribute('data-qn-rehearsal-script', '1');
        qnRow.appendChild(qnScriptBtn);
        add(qnSec, qnRow);
      }
      add(body, qnSec);
    }
    var vocabTeach = typeof reader.vocabTeachingResponsiveness === 'function' ? reader.vocabTeachingResponsiveness(learner.sessions) : null;
    if (vocabTeach && vocabTeach.hasData) {
      var vtSec = el('section', 'dynamic-card');
      vtSec.setAttribute('data-vocab-teaching-summary', '1');
      add(vtSec, el('h4', 'learner-sub', 'Response to vocabulary teaching'));
      if (vocabTeach.disclaimer) add(vtSec, el('p', 'hint', vocabTeach.disclaimer));
      if (vocabTeach.summaryLine) add(vtSec, el('p', 'hint', vocabTeach.summaryLine));
      if (vocabTeach.persistentSummary) {
        var vPers = el('p', 'note', vocabTeach.persistentSummary);
        vPers.setAttribute('data-vocab-persistent-cue', '1');
        add(vtSec, vPers);
      }
      if (vocabTeach.taughtWords.length) {
        add(vtSec, plainTable('Response to vocabulary teaching for ' + learner.label, ['Word', 'Times taught', 'Outcome', 'Notes'],
          vocabTeach.taughtWords.map(function (row) {
            return [row.word, String(row.taughtCount), row.verdict, row.detail];
          }), 'narrow'));
      }
      if (vocabTeach.note) add(vtSec, el('p', 'hint', vocabTeach.note));
      var vtBtns = [];
      if (typeof reader.vocabTeachingCsv === 'function') {
        var vtCsvBtn = button('btn btn-small no-print', 'Download vocabulary teaching CSV');
        vtCsvBtn.setAttribute('data-vocab-teaching-csv', '');
        vtCsvBtn.addEventListener('click', function () {
          var vtCsvText = reader.vocabTeachingCsv(learner.sessions, learner.label);
          saveFile('vocab-response-to-teaching__' + fileSafeName(learner.label, 'student') + '.csv', vtCsvText, 'text/csv;charset=utf-8');
        });
        vtBtns.push(vtCsvBtn);
      }
      if (vocabTeach.wordsToWorkOn.length) {
        var vtHref = 'packets-vocab.html#rehearse=' + encodeURIComponent(vocabTeach.wordsToWorkOn.join(',')) + '&script=1';
        var vtScriptLink = navButton('Open Teacher script for words to teach again', vtHref);
        vtScriptLink.setAttribute('data-vocab-teaching-script', '1');
        vtBtns.push(vtScriptLink);
        var vtCardsLink = navButton('Open Word-Card drill script', 'packets-present-export.html#words=' + encodeURIComponent(vocabTeach.wordsToWorkOn.join(',')) + '&script=1');
        vtCardsLink.setAttribute('data-vocab-teaching-cards', '1');
        vtBtns.push(vtCardsLink);
        var vtSingle = vocabTeach.wordsToWorkOn.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(String(w || '').trim()); });
        if (vtSingle.length) {
          var vtBlendLink = navButton('Teach & blend words', 'packets-make.html#rehearse=' + encodeURIComponent(vtSingle.join(',')) + '&teach=words');
          vtBlendLink.setAttribute('data-vocab-teaching-blend', '1');
          vtBtns.push(vtBlendLink);
        }
      }
      if (vtBtns.length) {
        var vtRow = el('div', 'next-practice-links no-print');
        vtBtns.forEach(function (b) { vtRow.appendChild(b); });
        add(vtSec, vtRow);
      }
      add(body, vtSec);
    }
    var litScaf = typeof reader.literacyScaffoldReport === 'function' ? reader.literacyScaffoldReport(learner.sessions) : null;
    if (litScaf && litScaf.hasData) {
      var lsSec = el('section', 'dynamic-card');
      lsSec.setAttribute('data-literacy-scaffolds', '1');
      add(lsSec, el('h4', 'learner-sub', 'Decoding & spelling scaffolds used in practice'));
      if (litScaf.disclaimer) add(lsSec, el('p', 'hint', litScaf.disclaimer));
      if (litScaf.summaryLine) add(lsSec, el('p', 'hint', litScaf.summaryLine));
      if (litScaf.persistentSummary) {
        var lsPers = el('p', 'note', litScaf.persistentSummary);
        lsPers.setAttribute('data-literacy-persistent-cue', '1');
        add(lsSec, lsPers);
      }
      if (litScaf.wordRows.length) {
        add(lsSec, plainTable('Decoding and spelling scaffolds used by ' + learner.label, ['Word', 'Activity', 'Scaffolds used', 'Outcome'],
          litScaf.wordRows.slice(0, 20).map(function (row) {
            return [row.word, row.activityName, row.scaffolds.join(', '), row.outcome];
          }), 'narrow'));
      }
      var lsBtns = [];
      if (typeof reader.literacyScaffoldCsv === 'function') {
        var lsCsvBtn = button('btn btn-small no-print', 'Download scaffolds CSV');
        lsCsvBtn.setAttribute('data-literacy-scaffolds-csv', '');
        lsCsvBtn.addEventListener('click', function () {
          var lsCsvText = reader.literacyScaffoldCsv(learner.sessions, learner.label);
          saveFile('literacy-practice-scaffolds__' + fileSafeName(learner.label, 'student') + '.csv', lsCsvText, 'text/csv;charset=utf-8');
        });
        lsBtns.push(lsCsvBtn);
      }
      if (litScaf.wordsToReteach.length) {
        var lsPhonics = navButton('Open Phonics Teacher script for these words', 'packets-make.html#rehearse=' + encodeURIComponent(litScaf.wordsToReteach.join(',')) + '&script=1');
        lsPhonics.setAttribute('data-literacy-scaffolds-script', '1');
        lsBtns.push(lsPhonics);
        var lsCards = navButton('Open Word-Card drill script', 'packets-present-export.html#words=' + encodeURIComponent(litScaf.wordsToReteach.join(',')) + '&script=1');
        lsCards.setAttribute('data-literacy-scaffolds-cards', '1');
        lsBtns.push(lsCards);
        var lsSingle = litScaf.wordsToReteach.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(String(w || '').trim()); });
        if (lsSingle.length) {
          var lsBlend = navButton('Teach & blend words', 'packets-make.html#rehearse=' + encodeURIComponent(lsSingle.join(',')) + '&teach=words');
          lsBlend.setAttribute('data-literacy-scaffolds-blend', '1');
          lsBtns.push(lsBlend);
          var lLitCode = learner.label && learner.label !== reader.NO_NAME ? ('&learners=' + encodeURIComponent(learner.label)) : '';
          var lSpBtn = navButton('Teach spelling live', 'packets-spelling-teach.html#words=' + encodeURIComponent(lsSingle.join(',')) + lLitCode);
          lSpBtn.setAttribute('data-learner-spelling-teach-live', '1');
          lsBtns.push(lSpBtn);
          var lChBtn = navButton('Word-chaining live', 'packets-chain-teach.html#words=' + encodeURIComponent(lsSingle.join(',')) + lLitCode);
          lChBtn.setAttribute('data-learner-chain-teach-live', '1');
          lsBtns.push(lChBtn);
          var lMoBtn = navButton('Peel morphemes live', 'packets-morphology-teach.html#words=' + encodeURIComponent(lsSingle.join(',')) + lLitCode);
          lMoBtn.setAttribute('data-learner-morphology-teach-live', '1');
          lsBtns.push(lMoBtn);
        }
      }
      if (lsBtns.length) {
        var lsRow = el('div', 'next-practice-links no-print');
        lsBtns.forEach(function (b) { lsRow.appendChild(b); });
        add(lsSec, lsRow);
      }
      add(body, lsSec);
    }
    var compDi = typeof reader.comprehensionDiReport === 'function' ? reader.comprehensionDiReport(learner.sessions) : null;
    if (compDi && compDi.hasData) {
      var cdSec = el('section', 'dynamic-card');
      cdSec.setAttribute('data-comp-di-card', '1');
      add(cdSec, el('h4', 'learner-sub', 'Comprehension, fluency & visual-cue scaffolds'));
      if (compDi.disclaimer) add(cdSec, el('p', 'hint', compDi.disclaimer));
      if (compDi.summaryLine) add(cdSec, el('p', 'hint', compDi.summaryLine));
      if (compDi.signals.length) {
        add(cdSec, plainTable('Comprehension and fluency scaffolds for ' + learner.label, ['Domain', 'Scaffold signal', 'Uses', 'Next teaching move'],
          compDi.signals.map(function (sig) {
            return [sig.domain, sig.label + (sig.items.length ? (' (' + sig.items.slice(0, 3).join(', ') + ')') : ''), String(sig.count), sig.recommendation];
          }), 'narrow'));
      }
      var cdBtns = [];
      if (typeof reader.comprehensionDiCsv === 'function') {
        var cdCsvBtn = button('btn btn-small no-print', 'Download comprehension DI CSV');
        cdCsvBtn.setAttribute('data-comp-di-csv', '1');
        cdCsvBtn.addEventListener('click', function () {
          var cdCsvText = reader.comprehensionDiCsv(learner.sessions, learner.label);
          saveFile('comprehension-di-scaffolds__' + fileSafeName(learner.label, 'student') + '.csv', cdCsvText, 'text/csv;charset=utf-8');
        });
        cdBtns.push(cdCsvBtn);
      }
      var seenCdHref = Object.create(null);
      var lNeedFluency = false;
      var lNeedSentence = false;
      compDi.signals.forEach(function (sig) {
        if (/Read-Along|Maze/i.test(String(sig.domain || '')) || sig.key === 'echoread' || sig.key === 'evidencejump') lNeedFluency = true;
        if (/Sentence|Sequence/i.test(String(sig.domain || '')) || sig.key === 'sentence_routine' || sig.key === 'diag_seq_anchor') lNeedSentence = true;
        if (!sig.href || seenCdHref[sig.href] || cdBtns.length >= 4) return;
        seenCdHref[sig.href] = true;
        cdBtns.push(navButton(sig.linkLabel || 'Open Teacher DI script', sig.href));
      });
      var lCompCode = learner.label && learner.label !== reader.NO_NAME ? learner.label : 'Student';
      if (lNeedFluency) {
        var lFlBtn = navButton('Teach fluency live', 'packets-fluency-teach.html#learners=' + encodeURIComponent(lCompCode));
        lFlBtn.setAttribute('data-learner-fluency-teach-live', '1');
        cdBtns.push(lFlBtn);
      }
      if (lNeedSentence) {
        var lSeBtn = navButton('Teach sentences live', 'packets-sentence-teach.html#learners=' + encodeURIComponent(lCompCode));
        lSeBtn.setAttribute('data-learner-sentence-teach-live', '1');
        cdBtns.push(lSeBtn);
      }
      if (cdBtns.length) {
        var cdRow = el('div', 'next-practice-links no-print');
        cdBtns.forEach(function (b) { cdRow.appendChild(b); });
        add(cdSec, cdRow);
      }
      add(body, cdSec);
    }
    var checkMissed = typeof reader.checkMissedItems === 'function' ? reader.checkMissedItems(learner.sessions, 20) : [];
    if (checkMissed.length) {
      var cmFold = el('details', 'check-missed-fold');
      add(cmFold, el('summary', '', 'Missed items on checks (' + checkMissed.length + ')'),
        plainTable('Missed items on checks for ' + learner.label, ['Item', 'Check', 'Answered', 'Times'],
          checkMissed.map(function (row) {
            return [row.item, row.check, row.answers.length ? row.answers.join(', ') : '\u2014', String(row.times)];
          }), 'narrow'));
      add(body, cmFold);
    }
    var learnerLinks = [];
    var learnerStoryLink = storyTrailReteachLink(learner.sessions, 'learner');
    if (learnerStoryLink) learnerLinks.push(learnerStoryLink);
    if (srMissed.length || srModes.length) {
      if (srMissed.length) {
        learnerLinks.push(navButton('Practice missed symbols in Quick Naming', 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(srMissed.join(','))));
        var lrnSrScript = navButton('Teacher script: missed symbols', 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(srMissed.join(',')) + '&script=1');
        lrnSrScript.setAttribute('data-sr-script', '1');
        learnerLinks.push(lrnSrScript);
      }
      srModes.forEach(function (modeId) {
        learnerLinks.push(navButton('Practice ' + srModeLabel(modeId) + ' in Quick Naming', 'packets-symbol-runner.html#mode=' + encodeURIComponent(modeId)));
      });
    }
    var learnerVocabAll = mergeWordLists(vocabMissed, mazeMissed, 12);
    if (learnerVocabAll.length) {
      var learnerVocabLabel = (!vocabMissed.length && mazeMissed.length)
        ? 'Practice missed Maze words in Vocabulary'
        : 'Practice missed words in Vocabulary';
      learnerLinks.push(navButton(learnerVocabLabel, 'packets-vocab.html#rehearse=' + encodeURIComponent(learnerVocabAll.join(','))));
      var lrnVocScript = navButton('Teacher script: missed vocabulary', 'packets-vocab.html#rehearse=' + encodeURIComponent(learnerVocabAll.join(',')) + '&script=1');
      lrnVocScript.setAttribute('data-vocab-script', '1');
      learnerLinks.push(lrnVocScript);
    }
    if (wsMissed.length) {
      learnerLinks.push(navButton('Practice missed words in Phonics & Sounds', 'packets-make.html#rehearse=' + encodeURIComponent(wsMissed.join(','))));
      var lrnTeachWords = navButton('Teach & blend missed words', 'packets-make.html#rehearse=' + encodeURIComponent(wsMissed.join(',')) + '&teach=words');
      lrnTeachWords.setAttribute('data-learner-teach-words', '1');
      learnerLinks.push(lrnTeachWords);
      var lrnSingleWs = wsMissed.filter(function (w) { return /^[A-Za-z][A-Za-z'-]{0,23}$/.test(String(w || '').trim()); }).slice(0, 12);
      if (lrnSingleWs.length) {
        var lrnCodeQ = (learner.label && learner.label !== reader.NO_NAME) ? ('&learners=' + encodeURIComponent(learner.label)) : '';
        learnerLinks.push(navButton('Teach 1-sound-swap word chain', 'packets-chain-teach.html#words=' + encodeURIComponent(lrnSingleWs.join(',')) + lrnCodeQ));
        learnerLinks.push(navButton('Teach Elkonin sound-box dictation', 'packets-spelling-teach.html#words=' + encodeURIComponent(lrnSingleWs.join(',')) + lrnCodeQ));
      }
    }
    var learnerWordCards = mergeWordLists(learnerVocabAll, wsMissed, 24);
    if (learnerWordCards.length) {
      learnerLinks.push(navButton('Open missed words in Present & print word cards', 'packets-present-export.html#words=' + encodeURIComponent(learnerWordCards.join(','))));
      var lrnWcScript = navButton('Teacher script: word-card drill', 'packets-present-export.html#words=' + encodeURIComponent(learnerWordCards.join(',')) + '&script=1');
      lrnWcScript.setAttribute('data-word-cards-script', '1');
      learnerLinks.push(lrnWcScript);
    }
    var mathPracticeTargets = mergeWordLists(mathMissed, mathDiag.slowAccurateFacts.map(function (r) { return r.text; }), 12);
    if (mathPracticeTargets.length) {
      var mathTarget = 'packets-math-practice.html#rehearse=' + encodeURIComponent(mathPracticeTargets.join(',')) + (mathKnown.length >= 3 ? '&known=' + encodeURIComponent(mathKnown.join(',')) : '');
      learnerLinks.push(navButton('Practice missed facts in Math fact practice', mathTarget));
      learnerLinks.push(navButton('Open Math Fact Teacher script', mathTarget + '&script=1'));
      var teachLiveHref = 'packets-math-teach.html#rehearse=' + encodeURIComponent(mathPracticeTargets.slice(0, 8).join(','))
        + (learner.label && learner.label !== reader.NO_NAME ? ('&learner=' + encodeURIComponent(learner.label)) : '');
      learnerLinks.push(navButton('Teach live in Math Teach Studio', teachLiveHref));
      var lMental = mentalMathFlags(mathPracticeTargets);
      if (lMental.make10) learnerLinks.push(navButton('Practice make-10 partners in Quick Naming', 'packets-symbol-runner.html#mode=math_make_10'));
      if (lMental.doubles) learnerLinks.push(navButton('Practice doubles facts in Quick Naming', 'packets-symbol-runner.html#mode=math_doubles'));
      if (lMental.mult2510) learnerLinks.push(navButton('Practice 2s, 5s, and 10s in Quick Naming', 'packets-symbol-runner.html#mode=math_mult_2_5_10'));
      if (lMental.squares) learnerLinks.push(navButton('Practice multiplication squares in Quick Naming', 'packets-symbol-runner.html#mode=math_squares'));
    }
    if (mathPatterns && mathPatterns.totalClassified > 0) {
      if (mathPatterns.counts && mathPatterns.counts.smaller_from_larger_sub > 0) {
        learnerLinks.push(navButton('Practice subtraction regrouping in Visual Math Manipulatives', 'packets-manipulatives.html#activity=manip_base_ten&starter=b10_regroup_sub_g3&script=1'));
      }
      if (mathPatterns.counts && mathPatterns.counts.regrouping_tens > 0) {
        learnerLinks.push(navButton('Practice regrouping in Visual Math Manipulatives', 'packets-manipulatives.html#activity=manip_base_ten&starter=b10_regroup_add_g3&script=1'));
      }
      if (typeof reader.mathCheckPatternMeta === 'function' && Array.isArray(mathPatterns.patterns)) {
        var seenPatStudio = Object.create(null);
        mathPatterns.patterns.slice(0, 3).forEach(function (pat) {
          var pMeta = reader.mathCheckPatternMeta(pat.code, pat.examples);
          if (pMeta && pMeta.studioHref && !seenPatStudio[pMeta.studioHref]) {
            seenPatStudio[pMeta.studioHref] = true;
            learnerLinks.push(navButton(pMeta.studioLabel || pMeta.linkLabel, pMeta.studioHref));
          }
        });
      }
      learnerLinks.push(navButton('Teach explicit steps in Math Intervention Studio', 'packets-math-studio.html#from=results'));
    }
    if (qdMissedCount || mnMissedCount) {
      if (qdMissedCount) {
        learnerLinks.push(navButton('Practice number comparison in Quick Naming', 'packets-symbol-runner.html#mode=number_size_stroop'));
        learnerLinks.push(navButton('Practice place value in Visual Math Manipulatives', 'packets-manipulatives.html#activity=manip_base_ten&starter=b10_place_value_g2&script=1'));
      }
      if (mnMissedCount) {
        learnerLinks.push(navButton('Practice teen and decade numbers in Quick Naming', 'packets-symbol-runner.html#mode=digits_teen_decade'));
        var mnManipHref = (mathPatterns && mathPatterns.counts && mathPatterns.counts.relational_equals > 0)
          ? 'packets-manipulatives.html#activity=manip_balance_scale&starter=bal_one_step_g6&script=1'
          : 'packets-manipulatives.html#activity=manip_number_line&starter=nl_add_sub_g2&script=1';
        learnerLinks.push(navButton('Practice missing numbers in Visual Math Manipulatives', mnManipHref));
      }
    }
    if (manipMissedCount) {
      var topLearnerManip = Object.keys(manipMissedByAct).sort(function (a, b) { return (manipMissedByAct[b] - manipMissedByAct[a]) || (a < b ? -1 : 1); })[0] || '';
      var learnerManipHref = topLearnerManip ? ('packets-manipulatives.html#activity=' + encodeURIComponent(topLearnerManip) + '&script=1') : 'packets-manipulatives.html';
      learnerLinks.push(navButton('Practice missed items in Visual Math Manipulatives', learnerManipHref));
    }
    if (stemMissedCount) {
      var topLearnerStem = Object.keys(stemMissedByAct).sort(function (a, b) { return (stemMissedByAct[b] - stemMissedByAct[a]) || (a < b ? -1 : 1); })[0] || '';
      var learnerStemHref = topLearnerStem ? ('packets-stem-lab.html#activity=' + encodeURIComponent(topLearnerStem) + '&script=1') : 'packets-stem-lab.html';
      learnerLinks.push(navButton('Practice missed items in STEM Labs', learnerStemHref));
    }
    if (lifeMissedCount) {
      var topLearnerLife = Object.keys(lifeMissedByAct).sort(function (a, b) { return (lifeMissedByAct[b] - lifeMissedByAct[a]) || (a < b ? -1 : 1); })[0] || '';
      var learnerLifeHref = topLearnerLife ? ('packets-life-skills.html#activity=' + encodeURIComponent(topLearnerLife) + '&script=1') : 'packets-life-skills.html';
      learnerLinks.push(navButton('Practice missed scenarios in Life Skills & Transition', learnerLifeHref));
    }
    if (choiceMissedCount) {
      var lrnChoiceCode = (learner && learner.label && learner.label !== reader.NO_NAME)
        ? ('&learners=' + encodeURIComponent(learner.label)) : '';
      learnerLinks.push(navButton('Practice missed items in Choice, Sort & Write', 'packets-choice.html' + (lrnChoiceCode ? ('#learners=' + encodeURIComponent(learner.label) + '&from=results') : '#from=results')));
      learnerLinks.push(navButton('Open K–12 Structured Writing Studio', 'packets-choice.html#mode=writing' + lrnChoiceCode + '&from=results'));
    }
    var learnerFollowup = (followupKit && typeof followupKit.analyzeFollowup === 'function')
      ? followupKit.analyzeFollowup({ scope: 'student', learner: learner }, { reader: reader, goals: state.goals, canonKey: canonKey })
      : null;
    if (learnerFollowup && learnerFollowup.targets) {
      var followupLink = function (label, spec, fallbackHref) {
        var link = navButton(label, (spec && spec.href) || fallbackHref);
        if (spec && spec.draft && followupKit && typeof followupKit.launchFollowupDraft === 'function') {
          link.addEventListener('click', function (ev) {
            if (link.getAttribute('data-plain-link') === '1') return;
            ev.preventDefault();
            launchFollowupSpec(spec).catch(function () { openAsPlainLink(link); });
          });
        }
        return link;
      };
      if (learnerFollowup.targets.cbm_nwf && !wsMissed.length) {
        learnerLinks.push(followupLink('Practice CVC blending and sound mapping in Phonics & Sounds', learnerFollowup.targets.cbm_nwf, 'packets-make.html'));
      }
      if (learnerFollowup.targets.cbm_lnf_ran && !srMissed.length && !srModes.length) {
        learnerLinks.push(followupLink('Practice ' + learnerFollowup.targets.cbm_lnf_ran.name + ' in Quick Naming', learnerFollowup.targets.cbm_lnf_ran, 'packets-symbol-runner.html'));
      }
      if (learnerFollowup.targets.cbm_orf) {
        learnerLinks.push(followupLink('Practice repeated reading in Read-Along', learnerFollowup.targets.cbm_orf, 'packets-read-along.html'));
        var orfBaseSpec = learnerFollowup.targets.cbm_orf;
        var orfScriptSpec = Object.assign({}, orfBaseSpec, {
          href: 'packets-read-along.html#script=1',
          draft: Object.assign({}, orfBaseSpec.draft || {}, { kind: 'cbm_orf', mode: 'practice', openScript: true }),
        });
        var orfScriptLink = followupLink('Teacher script: Read-Along', orfScriptSpec, 'packets-read-along.html#script=1');
        orfScriptLink.setAttribute('data-read-along-script', '1');
        learnerLinks.push(orfScriptLink);
        learnerLinks.push(navButton('Teach Fluency & Echo Reading live', 'packets-fluency-teach.html'));
      }
      if (learnerFollowup.targets.cbm_maze) {
        learnerLinks.push(followupLink('Practice CBM-Maze (Form ' + learnerFollowup.targets.cbm_maze.recommendedForm + ')', learnerFollowup.targets.cbm_maze, 'packets-maze.html'));
        var mazeBaseSpec = learnerFollowup.targets.cbm_maze;
        var mazeScriptSpec = Object.assign({}, mazeBaseSpec, {
          href: 'packets-maze.html#practice-mode&script=1',
          draft: Object.assign({}, mazeBaseSpec.draft || {}, { kind: 'cbm_maze', mode: 'practice', openScript: true }),
        });
        var mazeScriptLink = followupLink('Teacher script: Maze (Form ' + mazeBaseSpec.recommendedForm + ')', mazeScriptSpec, 'packets-maze.html#practice-mode&script=1');
        mazeScriptLink.setAttribute('data-maze-script', '1');
        learnerLinks.push(mazeScriptLink);
      }
      if (learnerFollowup.targets.word_reading_cat) {
        learnerLinks.push(followupLink('Next Word Reading Check (' + learnerFollowup.targets.word_reading_cat.recommendedPoolLabel + ')', learnerFollowup.targets.word_reading_cat, 'packets-cat.html'));
      }
      if (learnerFollowup.targets.sound_check) {
        learnerLinks.push(followupLink('Next Sound Skills Check (Form ' + learnerFollowup.targets.sound_check.recommendedForm + ')', learnerFollowup.targets.sound_check, 'packets-sound-check.html'));
      }
    }
    var followupCardNode = (learnerFollowup && followupKit && typeof followupKit.renderFollowupCard === 'function')
      ? followupKit.renderFollowupCard(doc, learnerFollowup, { onLaunch: launchFollowupSpec, say: say })
      : null;
    if (followupCardNode) {
      if (learnerLinks.length) {
        var existingHrefs = Object.create(null);
        Array.prototype.forEach.call(followupCardNode.querySelectorAll('a[href]'), function (a) {
          existingHrefs[String(a.getAttribute('href') || '')] = true;
        });
        var extraLinks = learnerLinks.filter(function (link) {
          if (!link) return false;
          var href = typeof link.getAttribute === 'function' ? String(link.getAttribute('href') || '') : '';
          return !href || !existingHrefs[href];
        });
        if (extraLinks.length) {
          var extraWrap = el('div', 'followup-extra-practice next-practice no-print');
          var extraRow = el('div', 'next-practice-links');
          extraLinks.forEach(function (link) { extraRow.appendChild(link); });
          add(extraWrap, el('h4', 'next-practice-title', 'More targeted practice from missed items'), extraRow, newTabHint());
          followupCardNode.appendChild(extraWrap);
        }
      }
      add(body, followupCardNode);
    } else {
      add(body, nextPracticeCard(learnerLinks));
    }
    var learnerHuddle = typeof reader.smallGroupDiHuddleReport === 'function' ? reader.smallGroupDiHuddleReport([learner], state.openMarks) : null;
    if (learnerHuddle && learnerHuddle.hasData) {
      var lDiBtn = button('btn btn-small no-print', 'Open 1-on-1 DI reteach script for ' + learner.label + ' (' + learnerHuddle.stations.length + (learnerHuddle.stations.length === 1 ? ' focus' : ' focuses') + ')');
      lDiBtn.setAttribute('data-learner-di-script', '1');
      lDiBtn.addEventListener('click', function () {
        var lItems = learnerHuddle.stations.map(function (st) {
          return {
            primary: st.domain + ': ' + st.title,
            secondary: (st.items.length ? ('Targets: ' + st.items.slice(0, 6).join(', ') + ' \u00b7 ') : '') + 'Cue: ' + st.cue,
            href: st.href || '',
            hrefLabel: 'Open station',
          };
        });
        var lSpec = {
          kind: 'custom_di_script',
          scriptTitle: '1-on-1 DI reteach script',
          packetTitle: '1-on-1 Reteach Script: ' + learner.label + ' (' + today() + ')',
          subtitle: learner.label + ' \u00b7 ' + learnerHuddle.stations.length + (learnerHuddle.stations.length === 1 ? ' focus area' : ' focus areas'),
          objective: 'Run a 5-minute 1-on-1 Direct Instruction conference targeting ' + learner.label + '\'s highest-priority missed skills and words.',
          parallelDemo: 'Start each focus with a 30-second I-Do model on a parallel example, then guide 1 trial together before checking solo.',
          demoSay: 'Model cleanly once, practice together until firm, then check independence on the student\'s missed items.',
          items: lItems,
          misconceptions: learnerHuddle.stations.slice(0, 5).map(function (st) { return [st.domain, st.cue]; }),
          closeSay: 'Mark + or \u2212 on each focus above and carry any repeated misses into tomorrow\'s warm-up for ' + learner.label + '.',
        };
        var lFallbackDl = function () {
          var escH = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
          var rowsH = lItems.map(function (it, idx) {
            return '<li><strong>' + (idx + 1) + '. ' + escH(it.primary) + '</strong><br><span>' + escH(it.secondary) + '</span> <code>[ + ] [ \u2212 ]</code></li>';
          }).join('\n');
          var htmlH = '<!doctype html><html lang="en"' + printableCvdAttrs(cvdOn) + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'"><meta name="referrer" content="no-referrer"><title>1-on-1 DI Reteach Script: ' + escH(learner.label) + '</title><style>:root{color-scheme:light}body{font-family:system-ui,Arial,sans-serif;color:#000;background:#fff;padding:14px;font-size:13px}li{margin:8px 0}.di-paper-log{border:1px solid #444;border-radius:6px;padding:6px 9px;margin:10px 0 4px;font-size:12px;break-inside:avoid}' + printableA11yCss(cvdOn) + '@media (forced-colors:active){body,.di-paper-log{background:Canvas;color:CanvasText;border-color:CanvasText}}@media print{body{padding:0;color:#000;background:#fff}.di-paper-log{border-color:#000}}</style></head><body><main><h1>1-on-1 DI Reteach Script: ' + escH(learner.label) + '</h1><ol>' + rowsH + '</ol><div class="di-paper-log" data-di-paper-log="1"><p><strong>Quick session log</strong> &mdash; Date: ____________ &nbsp; Student code: ' + escH(learner.label) + ' &nbsp; Got it (+): ____ / ____</p><p>Ask again next session: ___________________________________________________________</p></div></main></body></html>';
          var slug = String(learner.label || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'student';
          saveFile('1on1-di-reteach-' + slug + '__' + today() + '.html', htmlH, 'text/html;charset=utf-8');
        };
        if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openCustomDiScript === 'function') {
          window.AlloPacketPrintCards.openCustomDiScript(lSpec);
        } else if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.ensurePrintCards === 'function') {
          window.AlloPacketHandoff.ensurePrintCards(doc, window).then(function (pc) {
            if (pc && typeof pc.openCustomDiScript === 'function') pc.openCustomDiScript(lSpec);
            else lFallbackDl();
          }).catch(lFallbackDl);
        } else {
          lFallbackDl();
        }
      });
      var lDiRow = el('p', 'row no-print');
      add(lDiRow, lDiBtn);
      var lPlanSlug = String(learner.label || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'student';
      if (typeof reader.smallGroupDiHuddleHtml === 'function') {
        var lPlanDlBtn = button('btn btn-small no-print', 'Download 1-page DI plan (.html)');
        lPlanDlBtn.setAttribute('data-learner-di-plan-dl', '1');
        lPlanDlBtn.addEventListener('click', function () {
          var htmlP = reader.smallGroupDiHuddleHtml([learner], {
            title: '1-on-1 Direct Instruction Plan: ' + learner.label,
            date: today(),
            openMarks: state.openMarks,
            pacingLabel: '5-minute 1-on-1 pacing:',
            pacingText: '1 min Warm-Up (1 known item) -> 1.5 min I Do (Parallel model) -> 1.5 min We Do (Guided trial) -> 1 min You Do (Solo check & tally)',
          });
          if (htmlP) {
            saveFile('1on1-di-plan-' + lPlanSlug + '__' + today() + '.html', htmlP, 'text/html;charset=utf-8');
            say('Downloaded 1-page 1-on-1 DI plan for ' + learner.label + '.');
          }
        });
        add(lDiRow, lPlanDlBtn);
      }
      if (typeof reader.smallGroupDiHuddleText === 'function') {
        var lPlanCopyBtn = button('btn btn-small no-print', 'Copy 1-on-1 DI plan');
        lPlanCopyBtn.setAttribute('data-learner-di-plan-copy', '1');
        lPlanCopyBtn.addEventListener('click', function () {
          var txtP = reader.smallGroupDiHuddleText([learner], {
            title: '1-on-1 Direct Instruction Plan: ' + learner.label + ' (5 min)',
            openMarks: state.openMarks,
            pacing: 'Pacing: 1 min Warm-Up | 1.5 min I Do (Model) | 1.5 min We Do (Guided) | 1 min You Do (Solo Check)',
          });
          if (!txtP) return;
          if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
            window.navigator.clipboard.writeText(txtP).then(
              function () { say('Copied 1-on-1 DI plan for ' + learner.label + '.'); },
              function () { say('Copy unavailable in this browser; use Download 1-page DI plan.'); }
            );
          } else {
            say('Copy unavailable in this browser; use Download 1-page DI plan.');
          }
        });
        add(lDiRow, lPlanCopyBtn);
      }
      if (typeof reader.smallGroupDiHuddleCsv === 'function') {
        var lPlanCsvBtn = button('btn btn-small no-print', 'Download 1-on-1 DI plan (.csv)');
        lPlanCsvBtn.setAttribute('data-learner-di-plan-csv', '1');
        lPlanCsvBtn.addEventListener('click', function () {
          var csvP = reader.smallGroupDiHuddleCsv([learner], { openMarks: state.openMarks });
          if (csvP) {
            saveFile('1on1-di-plan-' + lPlanSlug + '__' + today() + '.csv', csvP, 'text/csv;charset=utf-8');
            say('Downloaded 1-on-1 DI plan spreadsheet for ' + learner.label + '.');
          }
        });
        add(lDiRow, lPlanCsvBtn);
      }
      if (typeof reader.smallGroupLessonBlockHref === 'function') {
        var lLbHref = reader.smallGroupLessonBlockHref([learner], {
          title: '1-on-1 DI Block: ' + learner.label,
          openMarks: state.openMarks,
        });
        if (lLbHref) {
          var lLbBtn = navButton('Launch 1-on-1 Lesson Block', lLbHref);
          lLbBtn.setAttribute('data-learner-lesson-block-launch', '1');
          add(lDiRow, lLbBtn);
        }
      }
      if (typeof reader.smallGroupWeekPlanJson === 'function') {
        var lWkBtn = button('btn btn-small no-print', 'Download 1-on-1 weekly rotation (.json)');
        lWkBtn.setAttribute('data-learner-week-plan-json', '1');
        lWkBtn.addEventListener('click', function () {
          var lWkJson = reader.smallGroupWeekPlanJson([learner], {
            title: '1-on-1 Weekly Rotation: ' + learner.label,
            openMarks: state.openMarks,
          });
          if (lWkJson) {
            saveFile('1on1-weekly-rotation-' + lPlanSlug + '__' + today() + '.json', lWkJson, 'application/json;charset=utf-8');
            say('Downloaded 1-on-1 weekly rotation JSON for ' + learner.label + '.');
          }
        });
        add(lDiRow, lWkBtn);
      }
      if (typeof reader.smallGroupOfflineQuizHref === 'function') {
        var lOqHref = reader.smallGroupOfflineQuizHref([learner], {
          title: '1-on-1 Exit Ticket: ' + learner.label,
          openMarks: state.openMarks,
        });
        if (lOqHref) {
          var lOqBtn = navButton('Build 1-on-1 exit ticket', lOqHref);
          lOqBtn.setAttribute('data-learner-offline-quiz', '1');
          add(lDiRow, lOqBtn);
        }
      }
      if (typeof reader.persistenceBriefHtml === 'function' && learnerHuddle.persistentTargets && learnerHuddle.persistentTargets.length) {
        var lPersDlBtn = button('btn btn-small no-print', 'Download persistence brief (.html)');
        lPersDlBtn.setAttribute('data-learner-persistence-brief', '1');
        lPersDlBtn.addEventListener('click', function () {
          var lBriefHtml = reader.persistenceBriefHtml([learner], {
            title: 'Multi-Date Persistence Brief: ' + learner.label,
            date: today(),
            openMarks: state.openMarks,
          });
          if (lBriefHtml) {
            saveFile('persistence-brief-' + lPlanSlug + '__' + today() + '.html', lBriefHtml, 'text/html;charset=utf-8');
            say('Downloaded 1-page multi-date persistence brief for ' + learner.label + '.');
          }
        });
        add(lDiRow, lPersDlBtn);
        if (typeof reader.persistenceBriefText === 'function') {
          var lPersCopyBtn = button('btn btn-small no-print', 'Copy persistence brief');
          lPersCopyBtn.setAttribute('data-learner-persistence-copy', '1');
          lPersCopyBtn.addEventListener('click', function () {
            var lBriefTxt = reader.persistenceBriefText([learner], {
              title: 'Multi-Date Persistence Brief: ' + learner.label,
              openMarks: state.openMarks,
            });
            if (!lBriefTxt) return;
            if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
              window.navigator.clipboard.writeText(lBriefTxt).then(
                function () { say('Copied multi-date persistence brief for ' + learner.label + '.'); },
                function () { say('Copy unavailable in this browser; use Download persistence brief.'); }
              );
            } else {
              say('Copy unavailable in this browser; use Download persistence brief.');
            }
          });
          add(lDiRow, lPersCopyBtn);
        }
      }
      add(body, lDiRow);
      var lFocusFold = el('details', 'help-needed-section no-print');
      lFocusFold.setAttribute('data-learner-di-card', '1');
      add(lFocusFold, el('summary', '', 'Preview 1-on-1 DI focus areas (' + learnerHuddle.stations.length + (learnerHuddle.stations.length === 1 ? ' focus' : ' focuses') + ')'));
      var lTbl = el('table', 'plain-table');
      add(lTbl, el('caption', 'sr-only', 'Individual teaching focus areas'));
      var lThead = el('thead', '');
      var lHeadRow = el('tr', '');
      ['Focus area', 'Targets', 'Teaching cue', 'Action'].forEach(function (col) { var th = el('th', '', col); th.scope = 'col'; add(lHeadRow, th); });
      add(lThead, lHeadRow);
      add(lTbl, lThead);
      var lTbody = el('tbody', '');
      learnerHuddle.stations.forEach(function (st) {
        var tr = el('tr', '');
        tr.setAttribute('data-learner-preview-station', st.key || '');
        var tdTitle = el('th', '');
        tdTitle.scope = 'row';
        add(tdTitle, el('strong', '', st.domain + ': '), doc.createTextNode(st.title || ''));
        var tdTargets = el('td', '', (st.items || []).slice(0, 6).join(', ') || '\u2014');
        var tdCue = el('td', '', st.cue || '');
        var tdAct = el('td', '');
        var safeHref = String(st.href || '');
        if (safeHref === 'packets-maze.html#practice-mode&script=1') safeHref = 'packets-maze.html#mode=practice&script=1';
        if (/^packets-[a-z-]+\.html#[a-z]+=/.test(safeHref)) {
          var openLBtn = navButton('Open station', safeHref);
          openLBtn.setAttribute('data-learner-open-station', st.key || '');
          add(tdAct, openLBtn);
        }
        var lCodeSafe = learner.label && learner.label !== reader.NO_NAME ? learner.label : 'Student';
        if (st.key === 'math_facts' && st.items && st.items.length) {
          var lLiveBtn = navButton('Teach facts live', 'packets-math-teach.html#rehearse=' + encodeURIComponent(st.items.slice(0, 8).join(',')) + '&learners=' + encodeURIComponent(lCodeSafe));
          lLiveBtn.setAttribute('data-learner-teach-live', 'math_facts');
          add(tdAct, doc.createTextNode(' '), lLiveBtn);
        } else if (String(st.key || '').indexOf('misc:manip_fraction_bars:') === 0) {
          var lFracLiveBtn = navButton('Teach fractions live', 'packets-fraction-teach.html#learners=' + encodeURIComponent(lCodeSafe));
          lFracLiveBtn.setAttribute('data-learner-teach-live', 'fractions');
          add(tdAct, doc.createTextNode(' '), lFracLiveBtn);
        } else if (String(st.key || '').indexOf('misc:manip_base_ten:') === 0 || st.key === 'math_check:regrouping_tens' || st.key === 'math_check:place_value_align') {
          var lPvLiveBtn = navButton('Teach place value live', 'packets-place-value-teach.html#learners=' + encodeURIComponent(lCodeSafe));
          lPvLiveBtn.setAttribute('data-learner-teach-live', 'place_value');
          add(tdAct, doc.createTextNode(' '), lPvLiveBtn);
        } else if (String(st.key || '').indexOf('misc:manip_area_model:') === 0) {
          var lAmLiveBtn = navButton('Teach area model live', 'packets-area-model-teach.html#learners=' + encodeURIComponent(lCodeSafe));
          lAmLiveBtn.setAttribute('data-learner-teach-live', 'area_model');
          add(tdAct, doc.createTextNode(' '), lAmLiveBtn);
        } else if (String(st.key || '').indexOf('misc:manip_clock:') === 0 || String(st.key || '').indexOf('misc:life_calendar:') === 0 || String(st.key || '').indexOf('misc:life_transit:') === 0) {
          var lTmLiveBtn = navButton('Teach time live', 'packets-time-teach.html#learners=' + encodeURIComponent(lCodeSafe));
          lTmLiveBtn.setAttribute('data-learner-teach-live', 'time');
          add(tdAct, doc.createTextNode(' '), lTmLiveBtn);
        } else if (String(st.key || '').indexOf('misc:manip_balance_scale:') === 0) {
          var lBsLiveBtn = navButton('Teach equations live', 'packets-balance-teach.html#learners=' + encodeURIComponent(lCodeSafe));
          lBsLiveBtn.setAttribute('data-learner-teach-live', 'balance');
          add(tdAct, doc.createTextNode(' '), lBsLiveBtn);
        } else if (String(st.key || '').indexOf('misc:manip_number_line:') === 0) {
          var lNlLiveBtn = navButton('Teach number line live', 'packets-number-line-teach.html#learners=' + encodeURIComponent(lCodeSafe));
          lNlLiveBtn.setAttribute('data-learner-teach-live', 'number_line');
          add(tdAct, doc.createTextNode(' '), lNlLiveBtn);
        } else if (st.key === 'word_problem_schemas') {
          var lWpLiveBtn = navButton('Teach word problems live', 'packets-word-problem-teach.html#learners=' + encodeURIComponent(lCodeSafe));
          lWpLiveBtn.setAttribute('data-learner-teach-live', 'word_problems');
          add(tdAct, doc.createTextNode(' '), lWpLiveBtn);
        } else if (st.key === 'vocab_teach' && st.items && st.items.length) {
          var lVocLiveBtn = navButton('Teach vocab live', 'packets-vocab-teach.html#words=' + encodeURIComponent(st.items.slice(0, 12).join(',')) + '&learners=' + encodeURIComponent(lCodeSafe));
          lVocLiveBtn.setAttribute('data-learner-teach-live', 'vocab');
          add(tdAct, doc.createTextNode(' '), lVocLiveBtn);
        } else if (st.key === 'literacy_scaffolds' && st.items && st.items.length) {
          var lSpLiveBtn = navButton('Teach spelling live', 'packets-spelling-teach.html#words=' + encodeURIComponent(st.items.slice(0, 12).join(',')) + '&learners=' + encodeURIComponent(lCodeSafe));
          lSpLiveBtn.setAttribute('data-learner-teach-live', 'spelling');
          add(tdAct, doc.createTextNode(' '), lSpLiveBtn);
          var lMoLiveBtn = navButton('Peel morphemes live', 'packets-morphology-teach.html#words=' + encodeURIComponent(st.items.slice(0, 12).join(',')) + '&learners=' + encodeURIComponent(lCodeSafe));
          lMoLiveBtn.setAttribute('data-learner-teach-live', 'morphology');
          add(tdAct, doc.createTextNode(' '), lMoLiveBtn);
        } else if (st.key === 'comp:echoread' || st.key === 'comp:evidencejump' || String(st.key || '').indexOf('read_along_comp:') === 0 || st.key === 'maze_context') {
          var lFlLiveBtn = navButton('Teach fluency live', 'packets-fluency-teach.html#learners=' + encodeURIComponent(lCodeSafe));
          lFlLiveBtn.setAttribute('data-learner-teach-live', 'fluency');
          add(tdAct, doc.createTextNode(' '), lFlLiveBtn);
        } else if (st.key === 'comp:sentence_routine' || st.key === 'comp:diag_seq_anchor') {
          var lSeLiveBtn = navButton('Teach sentences live', 'packets-sentence-teach.html#learners=' + encodeURIComponent(lCodeSafe));
          lSeLiveBtn.setAttribute('data-learner-teach-live', 'sentence');
          add(tdAct, doc.createTextNode(' '), lSeLiveBtn);
        }
        add(tr, tdTitle, tdTargets, tdCue, tdAct);
        add(lTbody, tr);
      });
      add(lTbl, lTbody);
      var lScroll = scrollBox();
      lScroll.setAttribute('aria-label', 'Individual teaching focus areas');
      add(lFocusFold, add(lScroll, lTbl));
      add(body, lFocusFold);
    }
    add(body, buildProgressSummaryNode(learner));
    if (followupKit && typeof followupKit.renderL1TransferCard === 'function') {
      // Round 6: with no pick by the teacher yet, the lens starts on the file's sound-bridge language when the
      // student's results name exactly one (the lens reads session.soundBridge). The teacher's pick wins from then on.
      var l1PickKey = 'k:' + String(learner.key == null ? '' : learner.key);
      var l1Card = followupKit.renderL1TransferCard(doc, learner.sessions, {
        chosen: typeof l1LensPicks[l1PickKey] === 'string' ? l1LensPicks[l1PickKey] : undefined,
        onChoose: function (code) { l1LensPicks[l1PickKey] = String(code || ''); },
        onLaunchFollowup: function (spec) {
          launchFollowupSpec(spec).catch(function () {
            say('Could not open the follow-up maker in this browser.');
          });
        },
        ensurePhonemeLookup: ensureL1PhonemeTools,
      });
      if (l1Card) add(body, l1Card);
    }
    var showSessionControls = learner.sessions.length >= 6;
    if (!showSessionControls) {
      state.sessionNewest = false;
      state.sessionKind = 'all';
      state.sessionQuery = '';
    }
    var everyHeading = el('h4', 'learner-sub', 'Every result, in date order');
    var sessionStatus = showSessionControls ? el('span', 'group-filter-count', '') : null;
    if (sessionStatus) {
      sessionStatus.id = 'session-filter-count';
      sessionStatus.setAttribute('role', 'status');
    }
    function buildEveryTable() {
      var list = learner.sessions.slice();
      if (showSessionControls && state.sessionKind === 'check') list = list.filter(function (s) { return s.mode === 'probe'; });
      else if (showSessionControls && state.sessionKind === 'practice') list = list.filter(function (s) { return s.mode !== 'probe'; });
      var qRaw = showSessionControls ? String(state.sessionQuery || '').trim() : '';
      var qFold = qRaw ? foldSearch(qRaw) : '';
      if (qFold) {
        list = list.filter(function (s) {
          var probe = s.mode === 'probe';
          var whatTxt = probe ? s.measureName + (formText(s.form) ? ', version ' + s.form : '') + (s.attempt ? ', try ' + s.attempt : '') : 'Practice: ' + s.title;
          var hay = [showDate(s.date), whatTxt, s.title, s.measureName, s.form, notesOf(s).join(' ')].filter(Boolean).join(' ');
          return foldSearch(hay).indexOf(qFold) >= 0;
        });
      }
      if (showSessionControls && state.sessionNewest) list.reverse();
      if (sessionStatus) {
        if (qRaw && !list.length) sessionStatus.textContent = 'No results match "' + qRaw + '".';
        else if (state.sessionKind !== 'all' || state.sessionNewest || qRaw) sessionStatus.textContent = 'Showing ' + list.length + ' of ' + learner.sessions.length + ' results.';
        else sessionStatus.textContent = '';
      }
      var rows = list.length ? list.map(function (s) {
        var probe = s.mode === 'probe';
        var what = probe ? s.measureName + (formText(s.form) ? ', version ' + s.form : '') + (s.attempt ? ', try ' + s.attempt : '') : 'Practice: ' + s.title;
        var result = isExitTicket(s) ? ticketLine(s) : probe ? probeScoreText(s) : s.summary.firstTryPct === null ? 'Not scored' : s.summary.firstTryPct + '% on the first try';
        var more = (probe ? [] : newFactsLines(s.newFacts)).concat(extraLines(s));
        if (probe && s.mazeNet) {
          more = more.concat(['Maze net: ' + s.mazeNet.net + ' (' + s.mazeNet.correct + ' right, ' + s.mazeNet.incorrect + ' wrong)']);
        }
        // 2026-11-23: a read-along says its pages and its time in one line; the answers to its questions are in a fold under it.
        var ra = probe ? null : s.readAlong;
        if (ra) more = more.concat([readAlongLine(ra)], readAlongFold(ra, learner && learner.name) || []);
        var cbLine = choiceModalityLine(s);
        if (cbLine) more = more.concat([cbLine]);
        // Practice that is never scored (Letter Trace alone): how much was done, not "0 of 0".
        var answered = !probe && !s.summary.given ? s.summary.done + ' done (practice, not scored)' : s.summary.attempted + ' of ' + s.summary.given;
        if (isExitTicket(s)) answered = s.items.filter(function (it) { return it.responses.length; }).length + ' of ' + s.items.length;
        // A read-along and nothing else: its pages read, in place of "N done".
        if (ra && !s.summary.given && ra.pages === s.items.length) answered = ra.read + ' of ' + count(ra.pages, 'page') + ' read (practice, not scored)';
        var rem = button('btn btn-text btn-small no-print row-remove', 'Remove');
        rem.setAttribute('aria-label', 'Remove ' + what + ' from ' + showDate(s.date));
        rem.addEventListener('click', function () {
          var idx = state.sessions.indexOf(s);
          if (idx < 0) return;
          lastRemoved = { session: s, index: idx };
          state.sessions.splice(idx, 1);
          delete state.byId[s.sessionId];
          markEdited();
          changed();
          if (!state.sessions.length) {
            lastRemoved = null;
            go('empty', false);
            if ($('choose')) $('choose').focus();
            say('Removed the last result. The page is clear.');
            return;
          }
          drawResults();
          if ($('results-undo-btn')) $('results-undo-btn').focus();
          say('Removed ' + what + ' from ' + showDate(s.date) + '. Press Undo to restore it.');
        });
        return [showDate(s.date), what, more.length ? [result].concat(more) : result, answered, timeCell(s), sentence(notesOf(s).join('; ')), rem];
      }) : [['\u2014', qRaw ? 'No results match "' + qRaw + '". Clear the search box to show all results.' : (state.sessionKind === 'check' ? 'No check results for this student.' : 'No practice results for this student.'), '', '', '', '', '']];
      return plainTable('Every result for ' + learner.label + ', in date order', ['Date', 'What', 'Result', 'Answered', 'Time taken', 'Notes', { text: 'Action', className: 'no-print' }], rows, 'wide');
    }
    var everyBox = buildEveryTable();
    add(body, everyHeading);
    if (showSessionControls) {
      var controls = el('div', 'session-controls no-print');
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-label', 'Filter and sort every result');
      var newestBtn = button('btn btn-small' + (state.sessionNewest ? ' is-on' : ''), 'Newest first');
      newestBtn.id = 'sessions-newest';
      newestBtn.setAttribute('aria-pressed', state.sessionNewest ? 'true' : 'false');
      var kindBtns = [
        ['all', 'All'],
        ['check', 'Checks'],
        ['practice', 'Practice'],
      ].map(function (pair) {
        var b = button('btn btn-small' + (state.sessionKind === pair[0] ? ' is-on' : ''), pair[1]);
        b.setAttribute('data-session-kind', pair[0]);
        b.setAttribute('aria-pressed', state.sessionKind === pair[0] ? 'true' : 'false');
        return b;
      });
      var refreshEvery = function () {
        newestBtn.classList.toggle('is-on', state.sessionNewest);
        newestBtn.setAttribute('aria-pressed', state.sessionNewest ? 'true' : 'false');
        kindBtns.forEach(function (b) {
          var on = b.getAttribute('data-session-kind') === state.sessionKind;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        var nextBox = buildEveryTable();
        if (everyBox && everyBox.parentNode) everyBox.parentNode.replaceChild(nextBox, everyBox);
        everyBox = nextBox;
        measureCues();
      };
      newestBtn.addEventListener('click', function () {
        state.sessionNewest = !state.sessionNewest;
        refreshEvery();
        say(state.sessionNewest ? 'Sorted newest first.' : 'Sorted oldest first.');
      });
      kindBtns.forEach(function (b) {
        b.addEventListener('click', function () {
          state.sessionKind = b.getAttribute('data-session-kind');
          refreshEvery();
          say('Showing ' + b.textContent.toLowerCase() + ' results.');
        });
      });
      var sessionSearch = el('input');
      sessionSearch.id = 'session-search';
      sessionSearch.type = 'search';
      sessionSearch.setAttribute('autocomplete', 'off');
      sessionSearch.setAttribute('aria-label', 'Filter this student\'s results');
      sessionSearch.setAttribute('aria-keyshortcuts', '/');
      sessionSearch.placeholder = 'Activity, measure, or date (press /)';
      sessionSearch.value = state.sessionQuery || '';
      var sessionClearBtn = button('btn btn-text btn-small', 'Clear');
      sessionClearBtn.id = 'session-search-clear';
      sessionClearBtn.setAttribute('aria-label', 'Clear result filter');
      sessionClearBtn.hidden = !String(state.sessionQuery || '').trim();
      var applySessionSearch = function (nextVal) {
        state.sessionQuery = nextVal;
        sessionClearBtn.hidden = !String(nextVal || '').trim();
        refreshEvery();
      };
      sessionSearch.addEventListener('input', function () {
        applySessionSearch(sessionSearch.value);
      });
      sessionSearch.addEventListener('keydown', function (ev) {
        if (ev && !ev.isComposing && ev.keyCode !== 229 && ev.key === 'Escape' && sessionSearch.value) {
          ev.preventDefault();
          sessionSearch.value = '';
          applySessionSearch('');
          say('Cleared result filter.');
        }
      });
      sessionClearBtn.addEventListener('click', function () {
        sessionSearch.value = '';
        applySessionSearch('');
        say('Cleared result filter.');
        try { sessionSearch.focus(); } catch (_) {}
      });
      var kindGroup = el('span', 'session-controls-group');
      kindBtns.forEach(function (b) { kindGroup.appendChild(b); });
      add(controls, newestBtn, kindGroup, sessionSearch, sessionClearBtn, sessionStatus);
      add(body, controls);
    }
    add(body, everyBox);
    measureCues();
  }

  // ---------------------------------------------------------------------------
  // Take it with you
  // ---------------------------------------------------------------------------
  function saveFile(name, text, type) {
    var sh = _studioHelpers();
    if (sh && typeof sh.downloadBlob === 'function') {
      if (sh.downloadBlob(doc, window, name, text, type)) return true;
      setText('take-said', 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.');
      return false;
    }
    var url = '';
    try { url = URL.createObjectURL(new Blob([text], { type: type })); } catch (_) { url = ''; }
    if (!url) { setText('take-said', 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.'); return false; }
    var link = doc.createElement('a');
    link.href = url;
    link.download = name;
    link.hidden = true;
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) { /* already gone */ } }, 15000);
    return true;
  }
  function csvCellEsc(value) {
    var s = value === null || value === undefined ? '' : String(value);
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  function saveSummary() {
    if (activeFilterZeroMatch()) {
      var noneMsg = 'No students match the current filter. Clear or adjust the filter to save.';
      setText('take-said', noneMsg);
      say(noneMsg);
      return;
    }
    var shownGroup = filteredLearners();
    var isFilteredGroup = shownGroup.length > 0 && shownGroup.length < model.learners.length;
    var targetLearners = isFilteredGroup ? shownGroup : model.learners;
    var rows = [];
    targetLearners.forEach(function (learner) { learner.sessions.forEach(function (session) { rows.push({ learner: learner.label, session: session }); }); });
    var name = (state.sample ? 'sample-' : '') + 'results-summary__' + today() + '.csv';
    if (saveFile(name, reader.summaryCsv(rows), 'text/csv;charset=utf-8')) {
      var msg = isFilteredGroup
        ? ('Saved ' + name + ': ' + count(rows.length, 'row') + ' across ' + targetLearners.length + ' of ' + model.learners.length + ' filtered students.')
        : ('Saved ' + name + ': ' + count(rows.length, 'row') + ', one for each result.');
      setText('take-said', msg);
      setInlineActionStatus('save-csv', msg);
    }
  }
  function saveInfiniteCampusCsv() {
    if (!reader || (typeof reader.lmsGradebookCsv !== 'function' && typeof reader.infiniteCampusGradebookCsv !== 'function')) return;
    if (activeFilterZeroMatch()) {
      var noneMsg = 'No students match the current filter. Clear or adjust the filter to save.';
      setText('take-said', noneMsg);
      setInlineActionStatus('save-ic-csv', noneMsg);
      say(noneMsg);
      return;
    }
    var shownGroup = filteredLearners();
    var isFilteredGroup = shownGroup.length > 0 && shownGroup.length < model.learners.length;
    var targetLearners = isFilteredGroup ? shownGroup : model.learners;
    var fmtSel = $('lms-gradebook-format');
    var fmt = (fmtSel && fmtSel.value) ? String(fmtSel.value) : 'infinite_campus';
    var csvText = (fmt !== 'infinite_campus' && typeof reader.lmsGradebookCsv === 'function')
      ? reader.lmsGradebookCsv(targetLearners, { format: fmt, includeStandardCols: true })
      : reader.infiniteCampusGradebookCsv(targetLearners, { includeStandardCols: true });
    var fmtLabels = {
      infinite_campus: 'Infinite Campus',
      canvas: 'Canvas LMS',
      synergy: 'Synergy TeacherVUE',
      google_classroom: 'Google Classroom',
      schoology: 'Schoology',
    };
    var fmtSlug = fmt === 'infinite_campus' ? 'infinite-campus' : fmt.replace(/[^a-z0-9]+/gi, '-');
    var name = (state.sample ? 'sample-' : '') + fmtSlug + '-gradebook__' + today() + '.csv';
    if (saveFile(name, csvText, 'text/csv;charset=utf-8')) {
      var msg = 'Saved ' + name + ' (' + (fmtLabels[fmt] || fmt) + ' gradebook CSV for ' + count(targetLearners.length, 'student') + ', pseudonym codes only).';
      setText('take-said', msg);
      setInlineActionStatus('save-ic-csv', msg);
      say(msg);
    }
  }
  function handoffBundleToConsole(event) {
    var handoff = window.AlloPacketHandoff;
    if (state.sample || !handoff || typeof handoff.redirect !== 'function' || !state.sessions || !state.sessions.length) {
      setText('class-progress-said', 'Load at least one result file first to open in Class progress.');
      return;
    }
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    var enc = typeof window.TextEncoder === 'function' ? new window.TextEncoder() : null;
    if (!enc) {
      setText('class-progress-said', 'Use Save all of this as one file, then open Class progress.');
      return;
    }
    var bundleJson = JSON.stringify(bundleNow());
    var bytes = enc.encode(bundleJson);
    var buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    setText('class-progress-said', 'Opening loaded results in Class progress...');
    handoff.redirect(
      { name: 'results-bundle.json', bytes: buf },
      'packets-district-console.html',
      '#import-results'
    ).catch(function () {
      setText('class-progress-said', 'Could not hand off to Class progress. Use Save all of this as one file instead.');
    });
  }
  function handoffSummaryCsvToDrive(event) {
    var handoff = window.AlloPacketHandoff;
    if (!handoff || typeof handoff.redirect !== 'function' || !model || !model.learners || !model.learners.length) return;
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    if (activeFilterZeroMatch()) {
      var noneMsg = 'No students match the current filter. Clear or adjust the filter to send.';
      setText('take-said', noneMsg);
      say(noneMsg);
      return;
    }
    var shownGroup = filteredLearners();
    var isFilteredGroup = shownGroup.length > 0 && shownGroup.length < model.learners.length;
    var targetLearners = isFilteredGroup ? shownGroup : model.learners;
    var rows = [];
    targetLearners.forEach(function (learner) { learner.sessions.forEach(function (session) { rows.push({ learner: learner.label, session: session }); }); });
    var name = (state.sample ? 'sample-' : '') + 'results-summary__' + today() + '.csv';
    var csvText = reader.summaryCsv(rows);
    var enc = typeof window.TextEncoder === 'function' ? new window.TextEncoder() : null;
    if (!enc) {
      setText('take-said', 'Use Save a summary (CSV), then open Send to Google Drive.');
      return;
    }
    var bytes = enc.encode(csvText);
    setText('take-said', 'Handing off ' + name + ' to Send to Google Drive...');
    handoff.redirect(
      { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
      'packets-drive.html',
      '#deliver-file'
    ).catch(function () {
      setText('take-said', 'Could not hand off to Send to Google Drive. Use Save a summary (CSV) instead.');
    });
  }
  function handoffDocxToDrive(event) {
    var handoff = window.AlloPacketHandoff;
    if (!handoff || typeof handoff.redirect !== 'function') return;
    var hasSessions = !!(model && Array.isArray(model.learners) && model.learners.length > 0);
    var hasPaper = Array.isArray(state.paper) && state.paper.length > 0;
    if (!hasSessions && !hasPaper) return;
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    if (activeFilterZeroMatch()) {
      var noneMsg = 'No students match the current filter. Clear or adjust the filter to send.';
      setText('take-said', noneMsg);
      say(noneMsg);
      return;
    }
    var eo = readReportExportOptions();
    setText('take-said', 'Preparing Word progress report for Send to Google Drive...');
    ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip) {
        setText('take-said', 'Could not load the Word report builder. Load the page again.');
        return;
      }
      var reportModel = buildProgressReportModel(null, eo);
      var fname = (state.sample ? 'sample-' : '') + 'progress-report__' + today() + '.docx';
      var res = docxLib.buildProgressReportDocx(reportModel, {
        zip: window.AlloPacketZip,
        filename: fname,
        fontFamily: eo.fontFamily,
        pageSize: eo.pageSize,
        familyLang: eo.familyLang,
        bilingualLang: eo.bilingualLang,
      });
      if (!res || !res.bytes) {
        setText('take-said', 'Could not prepare the Word progress report.');
        return;
      }
      var raw = res.bytes;
      var buf = raw.buffer.slice(raw.byteOffset || 0, (raw.byteOffset || 0) + raw.byteLength);
      return handoff.redirect({ name: res.filename || fname, bytes: buf }, 'packets-drive.html', '#deliver-file');
    }).catch(function () {
      setText('take-said', 'Could not hand off the Word report. Use Word progress report (.docx) instead.');
    });
  }
  function saveUdlCsv() {
    if (!model || !model.learners.length || !followupKit || typeof followupKit.buildStudentProgressSummary !== 'function') return '';
    if (activeFilterZeroMatch()) {
      var noneMsg = 'No students match the current filter. Clear or adjust the filter to save.';
      setText('take-said', noneMsg);
      say(noneMsg);
      return '';
    }
    var shownGroup = filteredLearners();
    var isFilteredGroup = shownGroup.length > 0 && shownGroup.length < model.learners.length;
    var targetLearners = isFilteredGroup ? shownGroup : model.learners;
    var header = [
      'student_code',
      'sessions',
      'date_range',
      'choice_pathways',
      'pathway_switch_sessions',
      'maze_net_latest',
      'reading_tools',
      'scaffolds_and_supports',
      'untimed_checks',
      'directions_heard_sessions',
      'next_focus',
      'worked_examples_used',
      'udl_supports',
    ];
    var lines = [header];
    targetLearners.forEach(function (learner) {
      var summary = followupKit.buildStudentProgressSummary(learner, model, {
        reader: reader,
        goals: state.goals,
        goalDates: state.goalDates,
        paper: state.paper,
        canonKey: canonKey,
        today: today(),
        sample: state.sample,
      });
      var udl = summary.udlSupports || {};
      var pathways = (udl.choicePathways || []).map(function (cp) { return cp.label + ' (' + cp.sessions + ')'; }).join('; ');
      var mazeSessions = (learner.sessions || []).filter(function (s) { return !!(s && s.mazeNet); });
      var lastMaze = mazeSessions.length ? mazeSessions[mazeSessions.length - 1].mazeNet : null;
      var mazeNetStr = lastMaze ? (lastMaze.net + ' (' + lastMaze.correct + '/' + (lastMaze.correct + lastMaze.incorrect) + ')') : '';
      var tools = (udl.readingTools || []).map(function (t) { return t.label + ' (' + t.sessions + ')'; }).join('; ');
      var supports = (udl.itemSupports || []).map(function (it) { return it.label + ' (' + it.uses + ')'; }).join('; ');
      var focus = (summary.nextFocus || []).slice(0, 3).map(function (f) { return f.area; }).join('; ');
      var workedExamplesUsed = (udl.itemSupports || []).reduce(function (acc, it) {
        return (it && /^(?:workedexample|worked_example)$/i.test(String(it.key || ''))) ? (acc + (Number(it.uses) || 0)) : acc;
      }, 0);
      var udlSummaryParts = [];
      if (tools) udlSummaryParts.push('Tools: ' + tools);
      if (supports) udlSummaryParts.push('Supports: ' + supports);
      if (pathways) udlSummaryParts.push('Pathways: ' + pathways);
      var udlSupportsStr = udlSummaryParts.join(' | ');
      lines.push([
        learner.label,
        String(learner.count || 0),
        (summary.student && summary.student.dateRangeText) || '',
        pathways,
        String(udl.pathwaySwitchSessions || 0),
        mazeNetStr,
        tools,
        supports,
        String(udl.untimedChecks || 0),
        String(udl.directionsHeardSessions || 0),
        focus,
        String(workedExamplesUsed),
        udlSupportsStr,
      ]);
    });
    var csv = String.fromCharCode(0xFEFF) + lines.map(function (cells) { return cells.map(csvCellEsc).join(','); }).join('\r\n') + '\r\n';
    var name = (state.sample ? 'sample-' : '') + 'results-udl-supports__' + today() + '.csv';
    if (saveFile(name, csv, 'text/csv;charset=utf-8')) {
      var scopeDesc = isFilteredGroup
        ? (targetLearners.length + ' of ' + model.learners.length + ' filtered students')
        : count(targetLearners.length, 'student');
      var msg = 'Saved ' + name + ': ' + scopeDesc + ' with UDL pathways and supports.';
      setText('take-said', msg);
      setInlineActionStatus('save-udl-csv', msg);
      say(msg);
      return name;
    }
    return '';
  }
  var resultsVaultSession = null;
  var copyRequest = null;
  function invalidateVerification() {
    if (downloadPending) setText('take-said', '');
    downloadPending = null;
    show('results-verify', false);
    setText('results-verify-said', '');
    if ($('results-verify-file')) $('results-verify-file').value = '';
  }
  function endPrivateSession() {
    resultsEpoch++;
    resultsVaultSession = null;
    classReviewCtrl = null;
    if ($('class-review-fold')) $('class-review-fold').open = false;
    if ($('class-review-body')) $('class-review-body').textContent = '';
    copyRequest = null;
    show('results-copy-ask', false);
    showResultsRecoveryCode('');
    if ($('results-vault-input')) $('results-vault-input').value = '';
    if ($('results-vault-dialog') && !$('results-vault-dialog').hidden && $('results-vault-cancel')) $('results-vault-cancel').click();
    if ($('lock-bundle')) $('lock-bundle').checked = false;
    setText('results-vault-message', '');
    invalidateVerification();
  }
  function offerResultsFile(name, contents) {
    var raw = JSON.stringify(contents);
    if (reader.byteLength(raw) > reader.MAX_TEACHER_BYTES) {
      setText('take-said', 'The file is over 16 MiB and cannot be reopened here. Keep this page and your previous copy. Save smaller groups of results separately.');
      return false;
    }
    try {
      if (!saveFile(name, raw, 'application/json')) return false;
    } catch (_) {
      setText('take-said', 'The download could not start. Keep this page open and try again.');
      return false;
    }
    invalidateVerification();
    downloadPending = { raw: raw, name: name };
    show('results-verify', true);
    if ($('include-return-list')) $('include-return-list').checked = false;
    setText('take-said', 'Download requested for ' + name + '. Check the file before clearing this page.');
    setInlineActionStatus('save-bundle', 'Download requested for ' + name + '.');
    return true;
  }
  async function verifyResultsFile() {
    var pending = downloadPending, input = $('results-verify-file');
    var file = input && input.files && input.files[0];
    if (!file || !pending) return;
    input.value = '';
    var matches = false;
    try { matches = file.size <= reader.MAX_TEACHER_BYTES && (await readText(file)) === pending.raw; } catch (_) {}
    if (pending !== downloadPending) return;
    if (matches) {
      unsavedEdits = false;
      downloadPending = null;
      show('results-verify', false);
      setText('take-said', 'Verified the downloaded copy of these results. Keep the file private.');
    } else {
      setText('results-verify-said', 'That copy does not match this download. Your open work has not changed. Choose the latest file or save again.');
    }
  }
  function ensureResultsVault() {
    var hasQr = function () { return !!window.AlloPacketQrCrypto; };
    var hasVault = function () { return !!window.AlloRTIVault; };
    if (hasQr() && hasVault()) return Promise.resolve(window.AlloRTIVault);
    return loadLocalScript('packets_qr_crypto.js', 'data-allo-qr-crypto', hasQr).then(function (ok) {
      if (!ok) return null;
      return loadLocalScript('packets_rti_vault.js', 'data-allo-rti-vault', hasVault).then(function (ok2) {
        return ok2 && window.AlloRTIVault ? window.AlloRTIVault : null;
      });
    });
  }
  function askResultsVaultSecret(opts) {
    var dialog = $('results-vault-dialog');
    var form = $('results-vault-form');
    var titleEl = $('results-vault-title');
    var msgEl = $('results-vault-message');
    var labelEl = $('results-vault-label');
    var input = $('results-vault-input');
    var toggle = $('results-vault-toggle');
    var errEl = $('results-vault-error');
    var submitBtn = $('results-vault-submit');
    var cancelBtn = $('results-vault-cancel');
    if (!dialog || !form || !input || !submitBtn || !cancelBtn) return Promise.resolve(null);
    var opener = doc.activeElement && typeof doc.activeElement.focus === 'function' ? doc.activeElement : null;
    if (titleEl) titleEl.textContent = (opts && opts.title) || 'Passphrase';
    if (msgEl) msgEl.textContent = (opts && opts.message) || '';
    if (labelEl) labelEl.textContent = (opts && opts.label) || 'Passphrase';
    submitBtn.textContent = (opts && opts.submitLabel) || 'Unlock';
    if (errEl) { errEl.textContent = ''; errEl.hidden = true; }
    input.value = '';
    input.type = 'password';
    if (toggle) {
      toggle.textContent = 'Show';
      toggle.setAttribute('aria-pressed', 'false');
    }
    return new Promise(function (resolve) {
      var settled = false;
      function cleanup() {
        form.removeEventListener('submit', onSubmit);
        submitBtn.removeEventListener('click', onSubmit);
        cancelBtn.removeEventListener('click', onCancel);
        dialog.removeEventListener('cancel', onNativeCancel);
        dialog.removeEventListener('keydown', onKeyDown);
        if (toggle) toggle.removeEventListener('click', onToggle);
        input.value = '';
        input.type = 'password';
        if (toggle) {
          toggle.textContent = 'Show';
          toggle.setAttribute('aria-pressed', 'false');
        }
        try {
          if (typeof dialog.close === 'function' && dialog.open) dialog.close();
          else dialog.removeAttribute('open');
        } catch (_) {}
        dialog.hidden = true;
        if (opener && opener.isConnected !== false) {
          try { opener.focus(); } catch (_) {}
        }
      }
      function finish(val) {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(val);
      }
      function onToggle() {
        var reveal = input.type === 'password';
        input.type = reveal ? 'text' : 'password';
        toggle.textContent = reveal ? 'Hide' : 'Show';
        toggle.setAttribute('aria-pressed', reveal ? 'true' : 'false');
      }
      function onSubmit(ev) {
        ev.preventDefault();
        var value = input.value;
        if (!value || !String(value).trim()) {
          if (errEl) {
            errEl.textContent = (opts && opts.emptyMessage) || 'Enter your passphrase or cancel.';
            errEl.hidden = false;
          }
          input.focus();
          return;
        }
        finish(value);
      }
      function onCancel() { finish(null); }
      function onNativeCancel(ev) {
        ev.preventDefault();
        finish(null);
      }
      function onKeyDown(ev) {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          finish(null);
        }
      }
      form.addEventListener('submit', onSubmit);
      submitBtn.addEventListener('click', onSubmit);
      cancelBtn.addEventListener('click', onCancel);
      dialog.addEventListener('cancel', onNativeCancel);
      dialog.addEventListener('keydown', onKeyDown);
      if (toggle) toggle.addEventListener('click', onToggle);
      dialog.hidden = false;
      if (typeof dialog.showModal === 'function') {
        try { dialog.showModal(); } catch (_) { dialog.setAttribute('open', ''); }
      } else {
        dialog.setAttribute('open', '');
      }
      try { input.focus(); } catch (_) {}
    });
  }
  function unlockResultsBundleText(rawText, fileName) {
    var epoch = resultsEpoch;
    var parsed;
    try {
      parsed = _safeJsonParse(rawText.trimStart());
    } catch (_) { return Promise.resolve(null); }
    if (!parsed || parsed.kind !== 'packets-rti-locked/1') return Promise.resolve(null);
    return ensureResultsVault().then(function (vault) {
      if (!vault || epoch !== resultsEpoch) return null;
      if (resultsVaultSession) {
        try {
          var same = vault.openWithSession(parsed, resultsVaultSession);
          if (same && same.file) return JSON.stringify(same.file);
        } catch (_) {}
      }
      return askResultsVaultSecret({
        title: 'Unlock results file',
        label: 'Passphrase or recovery code',
        message: 'Enter the passphrase or 20-character recovery code to unlock ' + (fileName || 'this results file') + '.',
        submitLabel: 'Unlock',
        emptyMessage: 'Enter a passphrase or recovery code, or choose Cancel.'
      }).then(function (secret) {
        if (!secret || !String(secret).trim()) return null;
        return vault.unlock(parsed, secret).then(function (opened) {
          if (epoch !== resultsEpoch || !opened.file || opened.file.kind !== reader.BUNDLE_KIND || !reader.readBundle(opened.file).ok) return null;
          resultsVaultSession = opened.session;
          showResultsRecoveryCode('');
          if ($('lock-bundle')) $('lock-bundle').checked = true;
          return JSON.stringify(opened.file);
        }, function () { return null; });
      });
    });
  }
  function showResultsRecoveryCode(code) {
    var box = $('results-recovery-box'), out = $('results-recovery-code');
    if (!box || !out) return;
    if (!code) { box.hidden = true; out.textContent = ''; return; }
    out.textContent = code;
    box.hidden = false;
  }
  function wireResultsRecoveryCard() {
    var copyBtn = $('results-recovery-copy');
    var doneBtn = $('results-recovery-done');
    if (copyBtn && !copyBtn.getAttribute('data-wired')) {
      copyBtn.setAttribute('data-wired', '1');
      copyBtn.addEventListener('click', function () {
        var code = ($('results-recovery-code') && $('results-recovery-code').textContent) || '';
        if (!code) return;
        var done = function () { setText('take-said', 'Recovery code copied to clipboard. Store it in your teaching notes.'); };
        var fallback = function () {
          var prevFocus = doc && doc.activeElement;
          var ta = null;
          var ok = false;
          try {
            ta = doc.createElement('textarea');
            ta.value = code;
            ta.setAttribute('readonly', '');
            ta.className = 'sr-only';
            doc.body.appendChild(ta);
            ta.focus();
            ta.select();
            ok = doc.execCommand && doc.execCommand('copy');
          } catch (_) {
          } finally {
            if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
            try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
          }
          if (ok) { done(); return; }
          setText('take-said', 'Select and copy the recovery code shown above.');
        };
        if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
          window.navigator.clipboard.writeText(code).then(done, fallback);
        } else {
          fallback();
        }
      });
    }
    if (doneBtn && !doneBtn.getAttribute('data-wired')) {
      doneBtn.setAttribute('data-wired', '1');
      doneBtn.addEventListener('click', function () {
        showResultsRecoveryCode('');
        setText('take-said', 'Recovery code hidden. Keep your saved copy with your teaching notes.');
      });
    }
  }
  function saveLockedBundle() {
    var epoch = resultsEpoch;
    wireResultsRecoveryCard();
    return ensureResultsVault().then(function (vault) {
      if (epoch !== resultsEpoch) return '';
      if (!vault) {
        setText('take-said', 'Passphrase lock helper could not load.');
        return '';
      }
      var ensureSession = resultsVaultSession
        ? Promise.resolve({ session: resultsVaultSession, recoveryCode: '' })
        : askResultsVaultSecret({
          title: 'Lock results file',
          label: 'Passphrase',
          message: 'Choose a passphrase (at least 10 characters) to lock this results file.',
          submitLabel: 'Lock file',
          emptyMessage: 'Choose a passphrase of at least 10 characters, or choose Cancel.'
        }).then(function (pass) {
          if (pass == null) return null;
          var check = vault.checkPassphrase(pass);
          if (!check.ok) {
            setText('take-said', check.message || 'Use a passphrase of at least 10 characters.');
            return null;
          }
          setText('take-said', 'Locking results file\u2026');
          return vault.create(pass);
        });
      return ensureSession.then(function (created) {
        if (!created || !created.session || epoch !== resultsEpoch) return '';
        var locked = vault.lock(downloadBundle(), created.session);
        var name = (state.sample ? 'sample-' : '') + 'results-all__' + today() + '.locked' + '.json';
        if (offerResultsFile(name, locked)) {
          resultsVaultSession = created.session;
          if (created.recoveryCode) showResultsRecoveryCode(created.recoveryCode);
          suspendBrowserSave();
          return name;
        }
        return '';
      });
    });
  }
  function saveBundle() {
    var name = (state.sample ? 'sample-' : '') + 'results-all__' + today() + '.json';
    return offerResultsFile(name, downloadBundle()) ? name : '';
  }
  function mtssCsvGuard(value) {
    var raw = value == null ? '' : String(value);
    var s = /^[\t\r\n]/.test(raw) || /^\s*[=+\-@|]/.test(raw) ? "'" + raw : raw;
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function filterMtssPayloadForActiveGroup(basePayload, overrideShown) {
    if (!basePayload) return { payload: null, isFilteredGroup: false };
    var shownGroup = Array.isArray(overrideShown) ? overrideShown : filteredLearners();
    var isFilteredGroup = !!(model && Array.isArray(model.learners) && shownGroup.length > 0 && shownGroup.length < model.learners.length);
    if (!isFilteredGroup || !Array.isArray(basePayload.students)) {
      return { payload: basePayload, isFilteredGroup: false };
    }
    var shownLabels = Object.create(null);
    var shownKeys = Object.create(null);
    shownGroup.forEach(function (l) {
      if (!l) return;
      if (l.label) shownLabels[String(l.label)] = true;
      if (typeof l.key === 'string') shownKeys[l.key] = true;
    });
    var filtStudents = basePayload.students.filter(function (st) {
      if (!st) return false;
      if (typeof st.studentKey === 'string' && shownKeys[st.studentKey]) return true;
      return !!(st.studentCode && shownLabels[String(st.studentCode)]);
    });
    var t1 = 0, t2 = 0, t3 = 0, unscored = 0;
    var mvSum = { improved: 0, steady: 0, intensified: 0, singleWindow: 0, multiWindow: 0 };
    var groupPathways = Object.create(null);
    var groupSupports = Object.create(null);
    var studentsWithChoicePathways = 0;
    var untimedStudents = 0;
    filtStudents.forEach(function (st) {
      if (st.suggestedTier === 3) t3++;
      else if (st.suggestedTier === 2) t2++;
      else if (st.suggestedTier === 1) t1++;
      else unscored++;
      if (st.movement === 'less_intensive') { mvSum.improved++; mvSum.multiWindow++; }
      else if (st.movement === 'same') { mvSum.steady++; mvSum.multiWindow++; }
      else if (st.movement === 'more_intensive') { mvSum.intensified++; mvSum.multiWindow++; }
      else mvSum.singleWindow++;
      if (Array.isArray(st.choicePathways) && st.choicePathways.length) {
        studentsWithChoicePathways += 1;
        var seenP = Object.create(null);
        st.choicePathways.forEach(function (cp) {
          if (cp && cp.label && !seenP[cp.label]) {
            seenP[cp.label] = true;
            groupPathways[cp.label] = (groupPathways[cp.label] || 0) + 1;
          }
        });
      }
      var seenS = Object.create(null);
      (Array.isArray(st.udlSupportsUsed) ? st.udlSupportsUsed : []).forEach(function (lbl) {
        if (!lbl || seenS[lbl]) return;
        seenS[lbl] = true;
        if (lbl === 'untimed check accommodation') untimedStudents += 1;
        groupSupports[lbl] = (groupSupports[lbl] || 0) + 1;
      });
    });
    var filtDatasets = Array.isArray(basePayload.datasets)
      ? basePayload.datasets.map(function (ds) {
          if (!ds) return null;
          var dsRows = (Array.isArray(ds.rows) ? ds.rows : []).filter(function (r) {
            return r && shownLabels[String(r.code)];
          });
          if (!dsRows.length) return null;
          var pasteCsv = ['Code,Score'].concat(dsRows.map(function (r) {
            return mtssCsvGuard(r.code) + ',' + r.score;
          })).join('\n');
          return Object.assign({}, ds, { rows: dsRows, pasteCsv: pasteCsv });
        }).filter(Boolean)
      : [];
    var filtGroups = Array.isArray(basePayload.suggestedGroups)
      ? basePayload.suggestedGroups.map(function (grp) {
          if (!grp) return null;
          var members = (Array.isArray(grp.members) ? grp.members : []).filter(function (m) {
            return shownLabels[String(m)];
          });
          if (!members.length) return null;
          return Object.assign({}, grp, { members: members });
        }).filter(Boolean)
      : [];
    var filtUdlSummary = {
      studentsWithChoicePathways: studentsWithChoicePathways,
      choicePathways: Object.keys(groupPathways).map(function (k) { return { label: k, students: groupPathways[k] }; })
        .sort(function (a, b) { return (b.students - a.students) || a.label.localeCompare(b.label); }),
      supportsUsed: Object.keys(groupSupports).map(function (k) { return { label: k, students: groupSupports[k] }; })
        .sort(function (a, b) { return (b.students - a.students) || a.label.localeCompare(b.label); }),
      untimedStudents: untimedStudents,
    };
    return {
      isFilteredGroup: true,
      payload: Object.assign({}, basePayload, {
        students: filtStudents,
        datasets: filtDatasets,
        suggestedGroups: filtGroups,
        udlSummary: filtUdlSummary,
        filteredSubgroup: { included: filtStudents.length, totalClass: model.learners.length },
        movementSummary: mvSum,
        summary: Object.assign({}, basePayload.summary || {}, {
          totalStudents: filtStudents.length,
          tier1: t1,
          tier2: t2,
          tier3: t3,
          unscored: unscored,
        }),
      }),
    };
  }
  function exportMtssCsv(existingPayload) {
    if (activeFilterZeroMatch()) {
      var noneMsg = 'No students match the current filter. Clear or adjust the filter to export.';
      setText('take-said', noneMsg);
      say(noneMsg);
      return '';
    }
    var basePayload = existingPayload || buildMtssPayload();
    if (!basePayload || !followupKit || typeof followupKit.buildMtssCsv !== 'function') return '';
    var scoped = filterMtssPayloadForActiveGroup(basePayload);
    var payload = scoped.payload;
    var isFilteredGroup = scoped.isFilteredGroup;
    var csv = followupKit.buildMtssCsv(payload);
    if (!csv) return '';
    var name = (state.sample ? 'sample-' : '') + 'mtss-screening__' + today() + '.csv';
    if (saveFile(name, csv, 'text/csv;charset=utf-8')) {
      var scopeText = isFilteredGroup
        ? (payload.summary.totalStudents + ' of ' + model.learners.length + ' filtered students')
        : count(payload.summary.totalStudents, 'student');
      var msg = 'Saved ' + name + ': ' + scopeText
        + ' (Tier 3: ' + payload.summary.tier3 + ', Tier 2: ' + payload.summary.tier2 + ', Tier 1: ' + payload.summary.tier1 + ').';
      setText('take-said', msg);
      say(msg);
      return name;
    }
    return '';
  }
  function exportMtssTriage() {
    if (activeFilterZeroMatch()) {
      var noneMsg = 'No students match the current filter. Clear or adjust the filter to export.';
      setText('take-said', noneMsg);
      say(noneMsg);
      return '';
    }
    var basePayload = buildMtssPayload();
    if (!basePayload) return '';
    var scoped = filterMtssPayloadForActiveGroup(basePayload);
    var payload = scoped.payload;
    var isFilteredGroup = scoped.isFilteredGroup;
    var name = (state.sample ? 'sample-' : '') + 'mtss-triage__' + today() + '.json';
    if (saveFile(name, JSON.stringify(payload, null, 2), 'application/json')) {
      var scopeText = isFilteredGroup
        ? (payload.summary.totalStudents + ' of ' + model.learners.length + ' filtered students')
        : count(payload.summary.totalStudents, 'student');
      var msg = 'Saved ' + name + ': ' + scopeText
        + ' (Tier 1: ' + payload.summary.tier1 + ', Tier 2: ' + payload.summary.tier2 + ', Tier 3: ' + payload.summary.tier3 + ').';
      setText('take-said', msg);
      say(msg);
      return name;
    }
    return '';
  }
  var lazyScriptPromises = Object.create(null);
  function loadLocalScript(file, attr, isReady) {
    if (isReady()) return Promise.resolve(true);
    if (lazyScriptPromises[file]) return lazyScriptPromises[file];
    if (!doc || typeof doc.createElement !== 'function') return Promise.resolve(false);
    var settled = false;
    var p = new Promise(function (resolve) {
      var sc = null;
      var timer = null;
      var existingNode = null;
      var clearTimer = function () {
        if (timer !== null) {
          try { if (typeof window.clearTimeout === 'function') window.clearTimeout(timer); } catch (_) {}
          timer = null;
        }
      };
      var finish = function () {
        if (settled) return;
        settled = true;
        clearTimer();
        if (existingNode) {
          try { existingNode.removeEventListener('load', finish); existingNode.removeEventListener('error', finish); } catch (_) {}
        }
        if (sc) { sc.onload = null; sc.onerror = null; }
        var ok = !!isReady();
        if (!ok) {
          delete lazyScriptPromises[file];
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        }
        resolve(ok);
      };
      try {
        var existing = doc.querySelector && doc.querySelector('script[' + attr + '="1"]');
        if (existing) {
          sc = existing;
          existingNode = existing;
          existing.addEventListener('load', finish);
          existing.addEventListener('error', finish);
          if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 4000);
          return;
        }
        sc = doc.createElement('script');
        sc.setAttribute('src', file);
        sc.async = true;
        sc.setAttribute(attr, '1');
        sc.onload = finish;
        sc.onerror = finish;
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 15000);
        (doc.head || doc.documentElement || doc.body).appendChild(sc);
      } catch (_) {
        finish();
      }
    });
    if (!settled) lazyScriptPromises[file] = p;
    return p;
  }
  function ensureDocxTools() {
    var hasZip = function () {
      return !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
    };
    var hasDocx = function () {
      return !!(window.AlloPacketDocx
        && typeof window.AlloPacketDocx.buildProgressReportDocx === 'function'
        && typeof window.AlloPacketDocx.downloadDocx === 'function');
    };
    return loadLocalScript('packets_zip.js', 'data-allo-zip', hasZip).then(function (zipOk) {
      if (!zipOk) return null;
      return loadLocalScript('packets_docx.js', 'data-allo-docx', hasDocx).then(function (docxOk) {
        return docxOk ? window.AlloPacketDocx : null;
      });
    });
  }
  function splitCodeBatches(students, batchSize) {
    var clean = [];
    var seen = Object.create(null);
    (Array.isArray(students) ? students : []).forEach(function (c) {
      var s = String(c || '').trim();
      if (!s || seen[s]) return;
      seen[s] = true;
      clean.push(s);
    });
    var size = batchSize && batchSize > 0 ? batchSize : 6;
    if (!clean.length) return [];
    var out = [];
    for (var i = 0; i < clean.length; i += size) {
      var chunk = clean.slice(i, i + size);
      out.push({
        index: out.length + 1,
        rangeLabel: clean.length > size ? ('Group ' + (out.length + 1) + ' (' + (i + 1) + '\u2013' + (i + chunk.length) + ')') : 'Group 1',
        students: chunk,
      });
    }
    return out;
  }
  var DIAG_CODE_ALIASES = {
    negative_sign_flip: 'diag_sign_error',
    diag_neg_sign: 'diag_sign_error',
    diag_added_denoms: 'diag_frac_add_den',
    fraction_decimal_error: 'diag_frac_add_den',
    diag_inverse_sign: 'diag_eq_inverse',
    relational_equals: 'diag_eq_inverse',
    subtraction_missing_inversion: 'diag_eq_inverse',
    diag_slope_invert: 'diag_slope_inverted_run_rise',
    diag_slope_run_over_rise: 'diag_slope_inverted_run_rise',
    diag_order_ops: 'diag_order_ops_ltr',
    order_of_operations: 'diag_order_ops_ltr',
    diag_geom_area_perim: 'diag_area_perimeter_swap',
    diag_keyword_guess: 'diag_keyword_trap',
    diag_ratio_add: 'diag_ratio_scale',
    diag_unbalanced_move: 'diag_one_side_only',
    smaller_from_larger_sub: 'diag_smaller_from_larger',
  };
  var DIAG_COACHING_FALLBACK = {
    diag_order_ops_ltr: {
      code: 'diag_order_ops_ltr',
      label: 'Left-to-right order of operations',
      concrete: 'Build equal groups with counters for the multiplication or division chunk first, then combine remaining single counters.',
      representational: 'Draw a box around grouping symbols or the multiplication/division chunk before computing addition or subtraction.',
      abstract: 'Rewrite the expression line by line replacing one boxed chunk at a time, then compare with the left-to-right attempt.',
      studioHref: 'packets-math-secondary.html#strand=rational_ops',
      studioLabel: 'Secondary Math \u00b7 Rational Operations',
      altStudioHref: 'packets-math-studio.html#from=results',
      altStudioLabel: 'Math Intervention Studio',
    },
    diag_one_side_only: {
      code: 'diag_one_side_only',
      label: 'Changed one side only',
      concrete: 'Place equal counter sets on both pans of a balance model and remove or add the same amount on both pans to keep them level.',
      representational: 'Draw a vertical line through the equals sign and write the matching inverse step directly underneath both sides.',
      abstract: 'Complete both sides before simplifying, then substitute the solution back into the original equation to verify equality.',
      studioHref: 'packets-balance-teach.html#from=results',
      studioLabel: 'Teach Balance-Scale Equations',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      altStudioLabel: 'Secondary Math \u00b7 Proportions & Algebra',
    },
    diag_wrong_inverse: {
      code: 'diag_wrong_inverse',
      label: 'Used same operation instead of inverse',
      concrete: 'Model the equation with algebra tiles or cups and counters; show that adding more counters grows the side instead of creating zero pairs.',
      representational: 'Label the operation attached to the variable and draw an arrow to its opposite pair (add/subtract or multiply/divide) before solving.',
      abstract: 'Apply the inverse operation to both sides, confirm the constant cancels to zero or one, and substitute to check.',
      studioHref: 'packets-balance-teach.html#from=results',
      studioLabel: 'Teach Balance-Scale Equations',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      altStudioLabel: 'Secondary Math \u00b7 Proportions & Algebra',
    },
    diag_distribute_second_term: {
      code: 'diag_distribute_second_term',
      label: 'Forgot to distribute to second term',
      concrete: 'Build repeated groups of the entire binomial (such as 3 groups of x and 4) with tiles so both parts scale together.',
      representational: 'Sketch a 1-by-2 area-model rectangle with the outside factor on the left and both inside terms across the top, filling both boxes.',
      abstract: 'Draw distribution arcs from the outside factor to every term inside parentheses, record both partial products, and simplify.',
      studioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      studioLabel: 'Secondary Math \u00b7 Proportions & Algebra',
      altStudioHref: 'packets-area-model-teach.html#from=results',
      altStudioLabel: 'Teach Multiplication Area Models',
    },
    diag_inequality_flip_sign: {
      code: 'diag_inequality_flip_sign',
      label: 'Did not reverse inequality sign',
      concrete: 'Mark two numbers such as 2 and 5 on a number line (2 < 5), then reflect both across zero to -2 and -5 to see the order reverse.',
      representational: 'Highlight the negative coefficient before dividing, circle the inequality symbol as a reversal reminder, and shade the solution ray.',
      abstract: 'Solve the inequality, reverse the symbol when multiplying or dividing by a negative, and test a shaded value in the original statement.',
      studioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      studioLabel: 'Secondary Math \u00b7 Proportions & Algebra',
      altStudioHref: 'packets-number-line-teach.html#from=results',
      altStudioLabel: 'Teach Open Number Lines & Integers',
    },
    diag_slope_inverted_run_rise: {
      code: 'diag_slope_inverted_run_rise',
      label: 'Inverted slope as run over rise',
      concrete: 'Walk up and over on a stair or pegboard grid, naming vertical height first and horizontal step second.',
      representational: 'Draw a right-angled rise/run triangle between two plotted points, labeling the vertical leg "rise (change in y)" first.',
      abstract: 'Write m = (y2 - y1) / (x2 - x1) before substituting coordinates, keeping y-values in the numerator and x-values in the denominator.',
      studioHref: 'packets-math-secondary.html#strand=geometry_data',
      studioLabel: 'Secondary Math \u00b7 Geometry & Data',
      altStudioHref: 'packets-math-studio.html#from=results',
      altStudioLabel: 'Math Intervention Studio',
    },
    diag_area_perimeter_swap: {
      code: 'diag_area_perimeter_swap',
      label: 'Swapped area and perimeter',
      concrete: 'Cover the inside of a rectangle with square tiles for area, then trace the outer border with string or unit strips for perimeter.',
      representational: 'Label the grid with square units inside ("cover = area") and linear edge lengths around the outside ("fence = perimeter").',
      abstract: 'Write the matching formula with explicit units (square units for area, single linear units for perimeter) before calculating.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Multiplication Area Models',
      altStudioHref: 'packets-math-secondary.html#strand=geometry_data',
      altStudioLabel: 'Secondary Math \u00b7 Geometry & Data',
    },
    diag_median_unsorted: {
      code: 'diag_median_unsorted',
      label: 'Found median without sorting data',
      concrete: 'Write each data value on a separate slip of paper and physically line the slips up from smallest to largest before finding the middle.',
      representational: 'Plot every value on a number-line dot plot and cross off pairs from the lowest and highest ends inward toward the center.',
      abstract: 'Rewrite the ordered dataset, verify the count matches the original list, and take the middle value (or average of the two middle values).',
      studioHref: 'packets-math-secondary.html#strand=geometry_data',
      studioLabel: 'Secondary Math \u00b7 Geometry & Data',
      altStudioHref: 'packets-math-studio.html#from=results',
      altStudioLabel: 'Math Intervention Studio',
    },
    diag_sign_error: {
      code: 'diag_sign_error',
      label: 'Signed-number direction or sign error',
      concrete: 'Use two-color zero-pair chips (+1 yellow, -1 red) to pair and cancel opposites, then count the color that remains.',
      representational: 'Mark zero on an open number line, place a starting dot on the first number, and draw a labeled arrow left for negative moves and right for positive moves.',
      abstract: 'Predict the sign of the answer before computing magnitude, then verify whether the move crosses zero.',
      studioHref: 'packets-number-line-teach.html#from=results',
      studioLabel: 'Teach Open Number Lines & Integers',
      altStudioHref: 'packets-math-secondary.html#strand=rational_ops',
      altStudioLabel: 'Secondary Math \u00b7 Rational Operations',
    },
    diag_frac_add_den: {
      code: 'diag_frac_add_den',
      label: 'Added fraction denominators directly',
      concrete: 'Align fraction strips of the same whole and trade pieces until both fractions use equal-size parts before joining them.',
      representational: 'Draw two equal-length fraction bars partitioned into a common denominator so students see the piece size stays the same when counting shaded parts.',
      abstract: 'Rename both fractions with a common denominator, add or subtract only the numerators, keep the common denominator, and simplify.',
      studioHref: 'packets-fraction-teach.html#from=results',
      studioLabel: 'Teach Fraction Comparison',
      altStudioHref: 'packets-math-studio.html#from=results',
      altStudioLabel: 'Math Intervention Studio',
    },
    diag_decimal_place: {
      code: 'diag_decimal_place',
      label: 'Misaligned decimal place value',
      concrete: 'Model tenths with base-ten rods and hundredths with unit cubes so students trade 10 hundredths for 1 tenth before combining.',
      representational: 'Write each number in a place-value grid (Tens | Ones | . | Tenths | Hundredths) with decimal points stacked vertically and trailing zeros filled in.',
      abstract: 'Estimate the answer with whole numbers first, align decimal points vertically, compute, and check reasonableness against the estimate.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-math-studio.html#from=results',
      altStudioLabel: 'Math Intervention Studio',
    },
    diag_eq_inverse: {
      code: 'diag_eq_inverse',
      label: 'Applied same operation in equation',
      concrete: 'Build the equation with balance counters and show how removing the known part reveals the unknown weight on the other pan.',
      representational: 'Draw a two-pan balance sketch, name the inverse operation underneath both sides, and cross out the canceled constant.',
      abstract: 'Isolate the variable step by step using inverse operations on both sides, then plug the answer back into the original equation to verify.',
      studioHref: 'packets-balance-teach.html#from=results',
      studioLabel: 'Teach Balance-Scale Equations',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      altStudioLabel: 'Secondary Math \u00b7 Proportions & Algebra',
    },
    diag_smaller_from_larger: {
      code: 'diag_smaller_from_larger',
      label: 'Subtracted smaller digit from larger instead of regrouping',
      concrete: 'Build the top number with base-ten rods and ones cubes, then physically trade 1 ten rod for 10 ones cubes before removing the bottom ones.',
      representational: 'Sketch tens sticks and ones dots, cross out 1 ten and draw 10 ones, then cross off the subtracted amount.',
      abstract: 'Check the ones column first; when the top digit is smaller, regroup 1 ten into 10 ones before subtracting each column.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-math-routines.html#routine=bridge-ten',
      altStudioLabel: 'Visual Math Lessons \u00b7 Bridge Ten',
    },
    diag_missed_box: {
      code: 'diag_missed_box',
      label: 'Missed a partial-product or partial-quotient box',
      concrete: 'Build every rectangle section with base-ten flats, rods, and units so every row-by-column region is physically filled.',
      representational: 'Check off each box of the area model in order as you copy its partial product or quotient into the addition list.',
      abstract: 'Count the number of boxes (rows \u00d7 columns) and confirm the final sum includes every partial product before checking magnitude.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Multiplication Area Models',
      altStudioHref: 'packets-math-routines.html#routine=equal-groups',
      altStudioLabel: 'Visual Math Lessons \u00b7 Equal Groups',
    },
    diag_like_terms: {
      code: 'diag_like_terms',
      label: 'Did not combine matching variable like terms',
      concrete: 'Sort algebra tiles into matching shapes (x-squared tiles, x-bars, and unit squares) before counting totals.',
      representational: 'Underline or color-code matching variable terms along the area-model diagonal before adding coefficients.',
      abstract: 'Group terms with the same variable and exponent together, combine their coefficients, and verify by substituting a test value.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Area Models & Binomials',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      altStudioLabel: 'Secondary Math \u00b7 Proportions & Algebra',
    },
    diag_keyword_trap: {
      code: 'diag_keyword_trap',
      label: 'Picked operation by keyword instead of story schema',
      concrete: 'Act out the story with counters while covering the numbers to decide whether amounts join, separate, compare, or form equal groups.',
      representational: 'Label the known parts and missing box on a tape/bar model before writing any operation symbol.',
      abstract: 'Write an equation matching the bar model (with a box for the unknown), solve, and check whether the answer makes sense in the story.',
      studioHref: 'packets-word-problem-teach.html#from=results',
      studioLabel: 'Teach Word-Problem Schemas',
      altStudioHref: 'packets-math-routines.html#routine=combine-and-share',
      altStudioLabel: 'Visual Math Lessons \u00b7 Word Problems',
    },
    diag_fraction_live_reteach: {
      code: 'diag_fraction_live_reteach',
      label: 'Needed guided fraction comparison modeling',
      concrete: 'Line up physical fraction strips of equal whole length to compare unit size before counting pieces.',
      representational: 'Sketch aligned fraction bars partitioned into equal wholes and benchmark against 1/2 and 1.',
      abstract: 'Rename with common denominators or benchmark comparisons and justify the inequality symbol aloud.',
      studioHref: 'packets-fraction-teach.html#from=results',
      studioLabel: 'Teach Fraction Comparison',
      altStudioHref: 'packets-math-routines.html#routine=equivalent-fractions',
      altStudioLabel: 'Visual Math Lessons \u00b7 Fractions',
    },
    diag_place_value_live_reteach: {
      code: 'diag_place_value_live_reteach',
      label: 'Needed guided Base-10 regrouping model',
      concrete: 'Model tens and ones with base-ten blocks and physically bundle or unbundle 10 ones for 1 ten.',
      representational: 'Draw a place-value chart with trading arrows showing each regrouped ten or hundred.',
      abstract: 'Compute column by column while recording each regrouped digit and checking with inverse addition/subtraction.',
      studioHref: 'packets-place-value-teach.html#from=results',
      studioLabel: 'Teach Place Value & Regrouping',
      altStudioHref: 'packets-math-routines.html#routine=make-ten',
      altStudioLabel: 'Visual Math Lessons \u00b7 Make Ten',
    },
    diag_area_model_live_reteach: {
      code: 'diag_area_model_live_reteach',
      label: 'Needed guided area-model partial products',
      concrete: 'Partition an array into tens and ones sections with base-ten pieces to see every partial product.',
      representational: 'Label each box of an area model with expanded factors and record each partial product beside it.',
      abstract: 'Sum all partial products systematically and compare against a rounded estimate.',
      studioHref: 'packets-area-model-teach.html#from=results',
      studioLabel: 'Teach Multiplication Area Models',
      altStudioHref: 'packets-math-routines.html#routine=equal-groups',
      altStudioLabel: 'Visual Math Lessons \u00b7 Equal Groups',
    },
    diag_time_live_reteach: {
      code: 'diag_time_live_reteach',
      label: 'Needed guided clock or elapsed-time model',
      concrete: 'Move geared analog clock hands hour by hour, then by 5-minute marks, watching the hour hand advance.',
      representational: 'Draw an open time number line with labeled +1 hr, +10 min, and +5 min mountain/hill jumps to the next hour.',
      abstract: 'Count minutes to the next whole hour first (60 minutes per hour), add whole hours, then add remaining minutes.',
      studioHref: 'packets-time-teach.html#from=results',
      studioLabel: 'Teach Clocks & Elapsed Time',
      altStudioHref: 'packets-math-studio.html#from=results',
      altStudioLabel: 'Math Intervention Studio',
    },
    diag_balance_live_reteach: {
      code: 'diag_balance_live_reteach',
      label: 'Needed guided balance-scale inverse operation',
      concrete: 'Remove identical weights from both pans of a balance model so the beam stays level.',
      representational: 'Draw a vertical line down the equals sign and write the matching inverse move under both sides.',
      abstract: 'Isolate the variable with inverse operations and substitute the answer back into the original equation.',
      studioHref: 'packets-balance-teach.html#from=results',
      studioLabel: 'Teach Balance-Scale Equations',
      altStudioHref: 'packets-math-secondary.html#strand=proportions_algebra',
      altStudioLabel: 'Secondary Math \u00b7 Proportions & Algebra',
    },
    diag_number_line_live_reteach: {
      code: 'diag_number_line_live_reteach',
      label: 'Needed guided open number-line jumps',
      concrete: 'Mark the starting number with a counter and step physically right (+) or left (-) across friendly benchmarks.',
      representational: 'Sketch labeled jumps to the nearest ten or zero on an open number line before adding the remaining distance.',
      abstract: 'Check that all jump sizes sum to the change amount and confirm sign/direction against zero.',
      studioHref: 'packets-number-line-teach.html#from=results',
      studioLabel: 'Teach Open Number Lines & Integers',
      altStudioHref: 'packets-math-routines.html#routine=bridge-ten',
      altStudioLabel: 'Visual Math Lessons \u00b7 Bridge Ten',
    },
  };
  function getDiagCoachingSafe(code) {
    var raw = typeof code === 'string' ? code.trim().toLowerCase() : '';
    if (!raw) return null;
    var lib = typeof window !== 'undefined' ? window.AlloPacketMathInstruction : null;
    if (lib && typeof lib.resolveDiagCoaching === 'function') {
      var resolvedLib = lib.resolveDiagCoaching(raw);
      if (resolvedLib) return resolvedLib;
    }
    var canonical = (lib && lib.DIAG_ALIASES && own(lib.DIAG_ALIASES, raw))
      ? lib.DIAG_ALIASES[raw]
      : (own(DIAG_CODE_ALIASES, raw) ? DIAG_CODE_ALIASES[raw] : raw);
    if (lib && typeof lib.resolveDiagCoaching === 'function') {
      var resolvedCanon = lib.resolveDiagCoaching(canonical);
      if (resolvedCanon) return resolvedCanon;
    }
    if (lib && typeof lib.getDiagCoaching === 'function') {
      var fromLib = lib.getDiagCoaching(canonical) || lib.getDiagCoaching(raw);
      if (fromLib) return fromLib;
    }
    return own(DIAG_COACHING_FALLBACK, canonical)
      ? Object.assign({}, DIAG_COACHING_FALLBACK[canonical])
      : (own(DIAG_COACHING_FALLBACK, raw) ? Object.assign({}, DIAG_COACHING_FALLBACK[raw]) : null);
  }
  function buildCraCoachingCards(entries, attrName) {
    var seen = Object.create(null);
    var cards = [];
    (Array.isArray(entries) ? entries : []).forEach(function (entry) {
      if (!entry || !entry.code || cards.length >= 6) return;
      var coaching = getDiagCoachingSafe(entry.code);
      if (!coaching || seen[coaching.code]) return;
      seen[coaching.code] = true;
      var codes = Array.isArray(entry.students) ? entry.students.filter(Boolean).slice(0, 6) : [];
      var card = el('article', 'cra-coaching-card note');
      card.setAttribute('data-cra-code', coaching.code);
      var head = el('p', '');
      var titleEl = el('strong', '', coaching.label);
      head.appendChild(titleEl);
      var cnt = Number(entry.totalUses || entry.totalCount || entry.count || 0);
      if (codes.length || cnt > 0) {
        var metaBits = [];
        if (codes.length) metaBits.push(codes.join(', '));
        if (cnt > 0) metaBits.push(String(cnt) + (cnt === 1 ? ' cue' : ' cues'));
        head.appendChild(doc.createTextNode(' \u2014 ' + metaBits.join(' \u00b7 ')));
      }
      card.appendChild(head);
      var ul = el('ul', 'cra-steps');
      [
        ['Concrete', coaching.concrete],
        ['Representational', coaching.representational],
        ['Abstract', coaching.abstract],
      ].forEach(function (pair) {
        if (!pair[1]) return;
        var li = el('li', '');
        li.appendChild(el('strong', '', pair[0] + ': '));
        li.appendChild(doc.createTextNode(pair[1]));
        ul.appendChild(li);
      });
      card.appendChild(ul);
      var actRow = el('div', 'next-practice-links no-print');
      if (coaching.studioHref) {
        var stuSep = coaching.studioHref.indexOf('#') >= 0 ? '&' : '#';
        var fullHref = codes.length ? (coaching.studioHref + stuSep + 'learners=' + encodeURIComponent(codes.join(','))) : coaching.studioHref;
        var primaryBtn = navButton(coaching.studioLabel || 'Open Visual Teach Studio', fullHref);
        primaryBtn.setAttribute('data-cra-studio-link', coaching.code);
        actRow.appendChild(primaryBtn);
      }
      if (coaching.altStudioHref && coaching.altStudioHref !== coaching.studioHref) {
        var altSep = coaching.altStudioHref.indexOf('#') >= 0 ? '&' : '#';
        var altFull = codes.length ? (coaching.altStudioHref + altSep + 'learners=' + encodeURIComponent(codes.join(','))) : coaching.altStudioHref;
        actRow.appendChild(navButton(coaching.altStudioLabel || 'Open Math Studio', altFull));
      }
      if (actRow.childNodes.length) card.appendChild(actRow);
      cards.push(card);
    });
    if (!cards.length) return null;
    var wrap = el('div', 'cra-coaching-grid');
    wrap.setAttribute('data-cra-coaching-cards', '1');
    if (attrName) wrap.setAttribute(attrName, '1');
    add(wrap, el('p', 'hint', 'Concrete \u2192 Representational \u2192 Abstract (CRA) coaching moves for these misconceptions:'));
    cards.forEach(function (c) { wrap.appendChild(c); });
    return wrap;
  }
  function studioNameForBriefHref(href) {
    var h = String(href || '').toLowerCase();
    if (h.indexOf('packets-number-line-teach.html') >= 0) return 'Open Number-Line Studio';
    if (h.indexOf('packets-fraction-teach.html') >= 0) return 'Fraction Comparison Studio';
    if (h.indexOf('packets-place-value-teach.html') >= 0) return 'Place-Value & Regrouping Studio';
    if (h.indexOf('packets-balance-teach.html') >= 0) return 'Balance-Scale Equations Studio';
    if (h.indexOf('packets-area-model-teach.html') >= 0) return 'Area-Model Teaching Studio';
    if (h.indexOf('packets-time-teach.html') >= 0) return 'Clocks & Elapsed Time Studio';
    if (h.indexOf('packets-word-problem-teach.html') >= 0) return 'Word-Problem Schema Studio';
    if (h.indexOf('packets-math-secondary.html') >= 0) return 'Grades 6\u201312 Interactive Math Studio';
    if (h.indexOf('packets-math-routines.html') >= 0) return 'Visual Math Lessons';
    if (h.indexOf('packets-math-teach.html') >= 0) return 'Math Facts Studio';
    if (h.indexOf('packets-math-studio.html') >= 0) return 'Math Intervention Studio (50 Skills)';
    if (h.indexOf('packets-stem-lab.html') >= 0) return 'STEM Quick Checks';
    if (h.indexOf('packets-life-skills.html') >= 0) return 'Life Skills & Transition';
    return 'Visual Math Manipulatives';
  }
  function buildMathSmallGroupBriefDocxModel(groupMathDi, groupSecMath, groupMathPlace, shown) {
    var gmd = groupMathDi && typeof groupMathDi === 'object' ? groupMathDi : {};
    var gsm = groupSecMath && typeof groupSecMath === 'object' ? groupSecMath : {};
    var gmp = groupMathPlace && typeof groupMathPlace === 'object' ? groupMathPlace : {};
    var studentCount = Math.max(
      Number(gmd.studentCount) || 0,
      Number(gsm.studentCount) || 0,
      Number(gmp.studentCount) || 0,
      Array.isArray(shown) ? shown.length : 0
    );
    var clusterRows = [];
    var promptItems = [];
    var seenPrompts = Object.create(null);
    var pushPrompt = function (promptTxt, hintTxt) {
      var p = String(promptTxt || '').replace(/\s+/g, ' ').trim();
      if (!p || seenPrompts[p.toLowerCase()] || promptItems.length >= 12) return;
      seenPrompts[p.toLowerCase()] = true;
      promptItems.push({ prompt: p, writeLines: 0, hint: String(hintTxt || '').trim() });
    };
    var diagSamplePrompt = function (code) {
      var c = String(code || '').toLowerCase();
      if (c === 'diag_sign_error' || c === 'negative_sign_flip') return '-4 + 7 = 3  (contrast with -4 - 7 = -11)';
      if (c === 'diag_frac_add_den' || c === 'diag_added_denoms') return '1/2 + 1/4 = 3/4  (common denominator 4)';
      if (c === 'diag_decimal_place') return '0.4 + 0.35 = 0.75  (align tenths & hundredths)';
      if (c === 'diag_eq_inverse' || c === 'diag_inverse_sign' || c === 'diag_wrong_inverse') return '2x + 3 = 11  ->  2x = 8  ->  x = 4';
      if (c === 'diag_regroup_carry' || c === 'regrouping_tens') return '48 + 37 = 85  (trade 10 ones for 1 ten)';
      if (c === 'diag_regroup_borrow' || c === 'smaller_from_larger_sub') return '52 - 27 = 25  (trade 1 ten for 10 ones)';
      if (c === 'diag_area_partial' || c === 'partial_product_zero_drop') return '23 x 14 = (20 x 10) + (20 x 4) + (3 x 10) + (3 x 4) = 322';
      if (c === 'diag_ratio_scale') return '3/5 = x/20  (scale by x4 -> x = 12)';
      if (c === 'diag_remainder_drop') return '29 / 4 = 7 remainder 1  (interpret leftover in context)';
      if (c === 'diag_order_ops_ltr') return '3 + 4 x 5 = 23  (multiply before adding)';
      if (c === 'diag_inequality_flip_sign') return '-2x < 10  ->  x > -5  (flip sign when dividing by -2)';
      if (c === 'diag_slope_inverted_run_rise') return 'm = (y2 - y1) / (x2 - x1)  (rise over run)';
      return '';
    };
    var addClusterBatches = function (label, students, countVal, nextStep) {
      var batches = splitCodeBatches(students, 6);
      if (!batches.length) return;
      batches.forEach(function (bt) {
        var groupTag = batches.length > 1 ? (bt.rangeLabel + ': ') : '';
        clusterRows.push([
          label,
          groupTag + bt.students.join(', '),
          String(countVal || bt.students.length),
          nextStep,
        ]);
      });
    };

    var craDocxRows = [];
    var seenCraDocx = Object.create(null);
    var addCraDocxRow = function (code, students) {
      var c = getDiagCoachingSafe(code);
      if (!c || seenCraDocx[c.code] || craDocxRows.length >= 6) return;
      seenCraDocx[c.code] = true;
      var codeStr = Array.isArray(students) && students.length ? (' (' + students.slice(0, 6).join(', ') + ')') : '';
      craDocxRows.push([
        c.label + codeStr,
        c.concrete,
        c.representational,
        c.abstract,
      ]);
    };

    (gmd.misconceptionRows || []).slice(0, 10).forEach(function (r) {
      var meta = typeof reader.mathCheckPatternMeta === 'function' ? reader.mathCheckPatternMeta(r.code, []) : null;
      var targetName = studioNameForBriefHref(r.href || (meta && meta.studioHref));
      addClusterBatches(r.label || r.code, r.students, r.totalUses, targetName);
      addCraDocxRow(r.code, r.students);
      var ex = diagSamplePrompt(r.code);
      if (ex) pushPrompt(ex, (r.label || r.code) + (meta && meta.cue ? (' — ' + meta.cue) : ''));
    });
    (gmd.checkPatternRows || []).slice(0, 8).forEach(function (r) {
      var targetName = studioNameForBriefHref(r.studioHref || r.href);
      addClusterBatches('Math Check: ' + (r.label || r.code), r.students, r.totalCount, targetName);
      addCraDocxRow(r.code, r.students);
      var exList = Array.isArray(r.examples) && r.examples.length ? r.examples.slice(0, 2).join(' ; ') : diagSamplePrompt(r.code);
      if (exList) pushPrompt(exList, r.cue || r.label);
    });
    (gsm.topMisconceptions || []).slice(0, 6).forEach(function (m) {
      addClusterBatches('6\u201312 Math: ' + (m.label || m.code), m.students, m.count, 'Grades 6\u201312 Interactive Math Studio');
      addCraDocxRow(m.code, m.students);
      var ex = diagSamplePrompt(m.code);
      if (ex) pushPrompt(ex, m.label || m.code);
    });
    (gmd.studioRows || []).slice(0, 8).forEach(function (r) {
      var targetName = studioNameForBriefHref(r.liveStudioHref || r.href);
      addClusterBatches('Math Studio: ' + (r.skillTitle || r.label), r.students, r.totalHelp, targetName);
    });
    (gmd.factRows || []).slice(0, 6).forEach(function (r) {
      addClusterBatches('Math Fact Reteach: ' + r.fact, r.students, r.totalTaught, 'Math Facts Studio');
      pushPrompt(r.fact + ' = ?', 'Model derived strategy (Make-10, Doubles, or Known Anchor), then rehearse in Math Facts Studio.');
    });
    (gmd.accurateButSlowRows || []).slice(0, 4).forEach(function (r) {
      addClusterBatches('Accurate but Slow (>4s): ' + r.fact, r.students, r.totalCount, 'Math Facts Studio (automaticity)');
      pushPrompt(r.fact + ' = ?', 'Accurate but slow (' + ((Number(r.maxRecallMs) || 0) / 1000).toFixed(1) + 's max) — rehearse with known facts.');
    });

    var groupPlanRows = [];
    var seenGroupKeys = Object.create(null);
    var addSmallGroupRows = function (focusName, students, nextTarget) {
      var batches = splitCodeBatches(students, 6);
      batches.forEach(function (bt) {
        var key = (focusName + '|' + bt.students.join(',')).toLowerCase();
        if (seenGroupKeys[key]) return;
        seenGroupKeys[key] = true;
        groupPlanRows.push([
          focusName + (batches.length > 1 ? (' \u2014 ' + bt.rangeLabel) : ''),
          bt.students.join(', '),
          String(bt.students.length),
          nextTarget,
        ]);
      });
    };
    (gmd.studioRows || []).forEach(function (r) {
      addSmallGroupRows(r.skillTitle || 'Math Intervention Studio', r.students, studioNameForBriefHref(r.liveStudioHref || r.href));
    });
    (gmd.routineRows || []).forEach(function (r) {
      addSmallGroupRows('Visual Math Lesson: ' + (r.title || r.id), r.students, 'Visual Math Lessons');
    });
    (gmd.wordProblemRows || []).forEach(function (r) {
      addSmallGroupRows('Word-Problem Schemas', r.students, 'Word-Problem Schema Studio');
    });
    (gsm.groups || []).forEach(function (g) {
      addSmallGroupRows(g.label || 'Grades 6\u201312 Math Group', g.students, g.actionLabel || 'Grades 6\u201312 Interactive Math Studio');
    });
    (gmp.groups || []).forEach(function (g) {
      addSmallGroupRows(g.label || '6\u201312 Placement Group', g.students, g.actionLabel || 'Grades 6\u201312 Interactive Math Studio');
    });
    if (!groupPlanRows.length && clusterRows.length) {
      clusterRows.slice(0, 6).forEach(function (cr) {
        groupPlanRows.push([cr[0], cr[1], cr[2], cr[3]]);
      });
    }

    var overviewItems = [
      { label: 'Scope', detail: studentCount + (studentCount === 1 ? ' student' : ' students') + ' with math focus data · Generated ' + today() + ' (max 6 students per table).' },
      { label: 'Minutes 1\u20132 (I Do)', detail: 'Model one target misconception item live on the matched visual model (Number Line, Fraction Bars, Base-Ten, Area Model, or Balance Scale).' },
      { label: 'Minutes 3\u20135 (We Do)', detail: 'Solve two parallel problems together aloud while naming the rule or concrete trade.' },
      { label: 'Minutes 6\u20138 (You Do)', detail: 'Students solve 2\u20133 fresh items independently with cues covered.' },
      { label: 'Minutes 9\u201310 (Ask-Again Firm-Up)', detail: 'Re-check every missed item before releasing students to offline practice or Series B review.' },
    ];
    if (gsm.formGrowth && gsm.formGrowth.summary) {
      overviewItems.push({ label: 'Parallel Form A \u2192 Form B Growth', detail: gsm.formGrowth.summary + '.' });
    }
    if (gsm.errorAnalysisPassed > 0) {
      overviewItems.push({ label: 'Worked-Example Error Analysis', detail: gsm.errorAnalysisPassed + ' misconception spot-the-mistake pass' + (gsm.errorAnalysisPassed === 1 ? '' : 'es') + ' logged.' });
    }
    var gsmHl = gsm.hintLadderCounts || { step1: 0, step2: 0, step3: 0 };
    if ((gsmHl.step1 + gsmHl.step2 + gsmHl.step3) > 0) {
      overviewItems.push({ label: 'Hint Ladder Independence', detail: 'Step 1 cues: ' + gsmHl.step1 + ' \u00b7 Step 2 visual focus: ' + gsmHl.step2 + ' \u00b7 Step 3 parallel examples: ' + gsmHl.step3 + '.' });
    }
    var sections = [
      {
        heading: '1. Overview & 10-Minute Small-Group DI Huddle Routine',
        directions: 'Code names only (zero student PII). Classroom practice patterns from these loaded files only; not a standardized score.',
        type: 'checklist',
        items: overviewItems,
      },
    ];
    if (clusterRows.length) {
      sections.push({
        heading: '2. Misconception & Error-Pattern Clusters (Batches of 6)',
        directions: 'Grouped by error pattern or Studio skill. Any cluster over 6 students is split into separate small-group tables.',
        type: 'table',
        columns: ['Cluster / Pattern', 'Student Code Names (Max 6)', 'Count', 'Recommended Next Studio'],
        rows: clusterRows.slice(0, 18),
      });
    }
    if (promptItems.length) {
      sections.push({
        heading: '3. Sample Worked Prompts & Strategy Cues',
        directions: 'Use these exact expressions for your 2-minute I Do model and 3-minute We Do guided practice.',
        type: 'questions',
        items: promptItems,
      });
    }
    if (groupPlanRows.length) {
      sections.push({
        heading: '4. Flexible Small Groups & Recommended Next Steps',
        directions: 'Launch each 6-student table in the matched Visual Teach Studio, 6\u201312 Secondary Math Studio, or 50-Skill Math Intervention Studio.',
        type: 'table',
        columns: ['Small-Group Focus', 'Student Code Names (Max 6)', 'Size', 'Next Instructional Step'],
        rows: groupPlanRows.slice(0, 14),
      });
    }
    if (window.AlloPacketResultsMathUi && typeof window.AlloPacketResultsMathUi.appendPlacementCraRowsToBrief === 'function') {
      var plBrief = window.AlloPacketResultsMathUi.appendPlacementCraRowsToBrief(craDocxRows, gmp, shown, { reader: reader });
      if (plBrief && Array.isArray(plBrief.overviewNotes) && plBrief.overviewNotes.length) {
        plBrief.overviewNotes.forEach(function (noteItem) { overviewItems.push(noteItem); });
      }
    }
    if (craDocxRows.length) {
      sections.push({
        heading: '5. Concrete \u2192 Representational \u2192 Abstract (CRA) Coaching Moves',
        directions: 'Use one Concrete build, one Representational sketch, and one Abstract verification step for each shared misconception.',
        type: 'table',
        columns: ['Misconception', 'Concrete (Build)', 'Representational (Draw)', 'Abstract (Verify)'],
        rows: craDocxRows,
      });
    }
    return {
      title: 'Math Small-Group Intervention Brief',
      subtitle: 'Code Names Only \u00b7 Offline Editable Word (.docx) \u00b7 ' + today(),
      hideHeaderFields: true,
      mathTypography: true,
      answerKeyOn: false,
      sections: sections,
    };
  }
  function buildStudentMathSummaryHtml(secRep, studentCode) {
    var rep = secRep && typeof secRep === 'object' ? secRep : {};
    var code = String(studentCode || rep.learner || 'Student').trim() || 'Student';
    var esc = function (v) {
      return String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };
    var csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    var strands = Array.isArray(rep.strands) ? rep.strands : [];
    var rowsHtml = strands.map(function (st) {
      var acc = st.pctFirstTry != null ? (st.pctFirstTry + '% (' + st.firstTryRight + '/' + st.items + ')') : (st.sessions + ' session(s)');
      var gr = st.formGrowth && st.formGrowth.summary ? st.formGrowth.summary : '\u2014';
      var resc = st.rescues > 0
        ? (st.rescues + ' rescue / ' + st.rescueTransferPasses + ' transfer' + (st.rescueRecoveryPct != null ? (' (' + st.rescueRecoveryPct + '%)') : ''))
        : 'Independent';
      var calmStep = String(st.nextStep || 'Continue parallel practice').replace(/Secondary Math/gi, 'Interactive Math');
      return '<tr><td><strong>' + esc(st.label) + '</strong></td><td>' + esc(acc) + '</td><td>' + esc(gr) + '</td><td>' + esc(resc) + '</td><td>' + esc(calmStep) + '</td></tr>';
    }).join('\n');
    var hl = rep.hintLadderCounts || { step1: 0, step2: 0, step3: 0 };
    var hlTotal = (hl.step1 || 0) + (hl.step2 || 0) + (hl.step3 || 0);
    var growthBox = (rep.formGrowth && rep.formGrowth.overall)
      ? '<section class="card"><h2>Parallel Form A \u2192 Form B Growth</h2><p class="lead">' + esc(rep.formGrowth.overall.summary) + '</p></section>'
      : '';
    var signalParts = [];
    if (rep.totalRescues > 0) {
      signalParts.push('Step-down rescue recovery: ' + rep.totalTransferPasses + ' fresh transfer pass' + (rep.totalTransferPasses === 1 ? '' : 'es') + ' across ' + rep.totalRescues + ' rescue' + (rep.totalRescues === 1 ? '' : 's') + '.');
    } else {
      signalParts.push('Step-down rescues: none needed across loaded sessions.');
    }
    if (rep.errorAnalysisPassed > 0) {
      signalParts.push('Worked-example error analysis: spotted ' + rep.errorAnalysisPassed + (rep.errorAnalysisPassed === 1 ? ' mistake accurately.' : ' mistakes accurately.'));
    }
    if (hlTotal > 0) {
      signalParts.push('Hint Ladder independence: Step 1 cues (' + hl.step1 + '), Step 2 visual focus (' + hl.step2 + '), Step 3 parallel examples (' + hl.step3 + ').');
    }
    var nextSteps = strands.map(function (st) {
      return '<li><strong>' + esc(st.label) + ':</strong> ' + esc(String(st.nextStep || 'Continue parallel practice').replace(/Secondary Math/gi, 'Interactive Math')) + '.</li>';
    }).join('\n');
    var dateSpan = rep.dateStart && rep.dateEnd
      ? (rep.dateStart === rep.dateEnd ? rep.dateStart : (rep.dateStart + ' to ' + rep.dateEnd))
      : today();
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>Interactive Math Progress Summary \u2014 ' + esc(code) + '</title>',
      '<style>',
      '@page{size:letter;margin:13mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm;font-family:Arial,Helvetica,sans-serif;font-size:13.5px;line-height:1.5;color:#111827;background:#ffffff}',
      'main{max-width:760px;margin:0 auto}',
      'header{border-bottom:2px solid #1e293b;padding-bottom:8px;margin-bottom:14px}',
      'h1{margin:0 0 4px;font-size:1.5em;color:#0f172a}',
      'h2{margin:14px 0 6px;font-size:1.12em;color:#1e293b}',
      '.meta{margin:0;color:#334155;font-size:.95em}',
      '.card{margin:10px 0 12px;padding:10px 12px;border:1.5px solid #334155;border-left:4px solid #3730a3;border-radius:6px;background:#f8fafc;break-inside:avoid}',
      '.lead{margin:0;font-size:1.08em;font-weight:700;color:#0f172a}',
      'table{width:100%;border-collapse:collapse;margin:8px 0 14px}',
      'th,td{border:1px solid #475569;padding:6px 8px;text-align:left;vertical-align:top}',
      'th{background:#f1f5f9;font-weight:700}',
      'ul{margin:6px 0 12px;padding-left:20px}',
      'li{margin:4px 0}',
      '.foot{margin-top:16px;padding-top:8px;border-top:1px solid #94a3b8;font-size:.88em;color:#334155}',
      '@media print{body{padding:0}}',
      '</style>',
      '</head>',
      '<body>',
      '<main>',
      '<header>',
      '<h1>Interactive Math Progress Summary</h1>',
      '<p class="meta"><strong>Student code:</strong> ' + esc(code) + ' \u00b7 <strong>Dates:</strong> ' + esc(dateSpan) + ' \u00b7 Offline practice snapshot</p>',
      '</header>',
      growthBox,
      '<h2>3-Strand Practice Accuracy</h2>',
      '<table aria-label="3-strand practice accuracy summary"><thead><tr><th scope="col">Strand</th><th scope="col">First-try accuracy</th><th scope="col">Form A \u2192 B growth</th><th scope="col">Rescue &amp; transfer</th><th scope="col">Next practice step</th></tr></thead><tbody>',
      rowsHtml || '<tr><td colspan="5">No interactive math sessions recorded yet.</td></tr>',
      '</tbody></table>',
      '<section class="card"><h2>Error Analysis, Rescue Recovery &amp; Supports</h2><ul>',
      signalParts.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('\n'),
      '</ul></section>',
      '<h2>Calm Next Practice Steps</h2>',
      '<ul>' + (nextSteps || '<li>Continue building fluency and checking steps on parallel problems.</li>') + '</ul>',
      '<p class="foot">Informal classroom practice summary from offline student files only (code name only, zero network connections).</p>',
      '</main>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  function ensureTieredMathZipTools() {
    // Use the same local loader as the other exports, including its retry and timeout handling.
    return loadLocalScript('packets_zip.js', 'data-allo-zip', function () {
      return !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function');
    }).then(function () {
      return loadLocalScript('word_sounds_take_home_loader.js', 'data-allo-offline', function () { return !!window.AlloWordSoundsTakeHome; });
    }).then(function () {
      return loadLocalScript('packets_math_render.js', 'data-allo-math-render', function () { return !!window.AlloPacketMathRender; });
    }).then(function () {
      return loadLocalScript('packet_math_secondary_builder.js', 'data-allo-math-secondary', function () {
        return !!(window.AlloPacketMathSecondary && typeof window.AlloPacketMathSecondary.buildHtml === 'function');
      });
    });
  }

  function makeTieredMathClassZipButton(report, shown) {
    var btn = button('btn btn-small', 'Build Differentiated Tiered Class ZIP');
    btn.setAttribute('data-build-tiered-math-zip', '1');
    btn.addEventListener('click', function () {
      var ui = window.AlloPacketResultsMathUi;
      if (!ui || typeof ui.buildTieredMathClassZip !== 'function') {
        say('Differentiated class ZIP builder is unavailable on this page.');
        return;
      }
      btn.disabled = true;
      say('Building differentiated Tier 1/2/3 offline math packets (.zip)...');
      ensureTieredMathZipTools().then(function () {
        var res = ui.buildTieredMathClassZip(report, {
          learners: shown,
          reader: reader,
          zip: window.AlloPacketZip,
          secBuilder: window.AlloPacketMathSecondary,
          loader: window.AlloWordSoundsTakeHome,
          mathRender: window.AlloPacketMathRender,
          stationBilingual: window.AlloPacketStationBilingual,
          today: today(),
        });
        if (!res || !res.ok || !res.bytes) {
          say((res && res.error) || 'Could not build differentiated tiered math ZIP.');
          return;
        }
        saveFile(res.filename, res.bytes, 'application/zip');
        say('Downloaded ' + res.filename + ' (' + res.tiers.length + ' differentiated tier packet' + (res.tiers.length === 1 ? '' : 's') + ', ' + res.studentCount + ' students).');
      }).catch(function () {
        say('Could not build differentiated tiered math ZIP.');
      }).then(function () {
        btn.disabled = false;
      });
    });
    return btn;
  }

  function makeMathSmallGroupBriefDocxButton(groupMathDi, groupSecMath, groupMathPlace, shown) {
    var btn = button('btn btn-small', 'Download Math Small-Group Brief (.docx)');
    btn.setAttribute('data-group-math-brief-docx', '1');
    btn.addEventListener('click', function () {
      btn.disabled = true;
      say('Preparing editable Math Small-Group Intervention Brief (.docx)...');
      ensureDocxTools().then(function (docxLib) {
        if (!docxLib || typeof docxLib.buildGeneralHandoutDocx !== 'function' || !window.AlloPacketZip) {
          say('Could not load the Word document builder on this page. Reload and try again.');
          return;
        }
        var model = buildMathSmallGroupBriefDocxModel(groupMathDi, groupSecMath, groupMathPlace, shown);
        var fname = 'math-small-group-intervention-brief__' + today() + '.docx';
        var built = docxLib.buildGeneralHandoutDocx(model, {
          zip: window.AlloPacketZip,
          filename: fname,
          mathTypography: true,
          hideHeaderFields: true,
          answerKeyOn: false,
        });
        if (built && docxLib.downloadDocx(built)) {
          say('Downloaded editable Math Small-Group Intervention Brief (.docx).');
        } else {
          say('Could not save the Math Small-Group Intervention Brief in this browser.');
        }
      }).catch(function () {
        say('Could not build the Math Small-Group Intervention Brief.');
      }).then(function () {
        btn.disabled = false;
      });
    });
    return btn;
  }
  // 2026-12-08 (round 6): the language the teacher picked in a student's "Home language sound lens", by the student's
  // key ('' is "None selected"). In memory for this tab only: it is not part of state, so it is never kept in the
  // browser, never in "Save all of this as one file" and never in an export. A reload forgets it.
  var l1LensPicks = Object.create(null);
  var cachedL1PhonemeLookup = null;
  function ensureL1PhonemeTools() {
    if (cachedL1PhonemeLookup) return Promise.resolve(cachedL1PhonemeLookup);
    var hasPhonemes = function () {
      return typeof window.createWordSoundsPhonemeData === 'function'
        || !!(window.WordSoundsPhonemes && typeof window.WordSoundsPhonemes.lookup === 'function');
    };
    var hasL1 = function () {
      return !!(window.AlloPacketL1Phonology && typeof window.AlloPacketL1Phonology.analyzeItems === 'function');
    };
    return loadLocalScript('word_sounds_phonemes_en.js', 'data-allo-phonemes', hasPhonemes).then(function (phOk) {
      return loadLocalScript('packets_l1_phonology.js', 'data-allo-l1-phonology', hasL1).then(function () {
        if (!phOk) return null;
        try {
          if (typeof window.createWordSoundsPhonemeData === 'function') {
            var data = window.createWordSoundsPhonemeData();
            if (data && typeof data.lookup === 'function') {
              cachedL1PhonemeLookup = function (w) { return data.lookup(w); };
              return cachedL1PhonemeLookup;
            }
          }
          if (window.WordSoundsPhonemes && typeof window.WordSoundsPhonemes.lookup === 'function') {
            cachedL1PhonemeLookup = function (w) { return window.WordSoundsPhonemes.lookup(w); };
            return cachedL1PhonemeLookup;
          }
        } catch (_) {}
        return null;
      });
    });
  }
  function sessionSupportsList(s) {
    var out = [];
    var seen = Object.create(null);
    var pushUnique = function (text) {
      var clean = String(text || '').trim();
      if (!clean || seen[clean]) return;
      seen[clean] = true;
      out.push(clean);
    };
    var cb = choiceModalityInfo(s);
    if (cb.picked.length) pushUnique('Choice pathway: ' + cb.picked.join(', ') + (cb.switched ? ' (switched)' : ''));
    if (s && s.score && Array.isArray(s.score.tools)) {
      s.score.tools.forEach(function (t) {
        pushUnique(own(TOOL_NAMES, t) ? TOOL_NAMES[t] : String(t || ''));
      });
    }
    if (s && Array.isArray(s.flags) && s.flags.indexOf('untimed') >= 0) pushUnique('untimed check');
    if (s && s.score && s.score.directionsHeard) pushUnique('heard directions');
    if (followupKit && typeof followupKit.analyzeUdlSupports === 'function') {
      var udl = followupKit.analyzeUdlSupports([s]);
      (udl && Array.isArray(udl.itemSupports) ? udl.itemSupports : []).forEach(function (it) {
        pushUnique(it.label);
      });
    }
    return out;
  }
  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', form: '', bilingualLang: '' };
    try {
      var st = storage();
      if (!st || typeof st.getItem !== 'function') return empty;
      var raw = st.getItem(SHARED_UDL_KEY);
      if (!raw) return empty;
      var parsed = _safeJsonParse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
      var f = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      var p = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      var bi = typeof parsed.bilingualLang === 'string' ? parsed.bilingualLang.trim().toLowerCase() : '';
      return {
        fontFamily: (f === 'arial' || f === 'lexend' || f === 'atkinson' || f === 'opendyslexic' || f === 'andika') ? f : '',
        pageSize: (p === 'letter' || p === 'a4') ? p : '',
        form: '',
        bilingualLang: /^(es|fr|zh|ar|vi|pt|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(bi) ? bi : '',
      };
    } catch (_) {
      return empty;
    }
  }
  var REPORT_FAMILY_PREVIEW = {
    es: { dir: 'ltr', heading: 'Family Summary / Resumen para la familia', aboutLabel: 'Qu\u00e9 muestra este resumen: ', aboutText: 'Muestra pr\u00e1ctica reciente en clase y comprobaciones breves. Es una foto del momento para guiar el apoyo, no una calificaci\u00f3n ni una etiqueta.', celebrateText: 'Elogie el intento, la paciencia y cada paso constante hacia adelante.', supportsLabel: 'Apoyos de estudio que ayudaron en la pr\u00e1ctica: ', workedExampleNote: 'Us\u00f3 ejemplos resueltos paso a paso durante la pr\u00e1ctica (solo en pr\u00e1ctica, no en comprobaciones).' },
    fr: { dir: 'ltr', heading: 'Family Summary / R\u00e9sum\u00e9 pour la famille', aboutLabel: 'Ce que montre ce r\u00e9sum\u00e9 : ', aboutText: 'Il pr\u00e9sente les exercices r\u00e9cents en classe et de courtes v\u00e9rifications. C\u2019est un aper\u00e7u pour guider le soutien, pas une note ni une \u00e9tiquette.', celebrateText: 'F\u00e9licitez la pers\u00e9v\u00e9rance, les essais et chaque petit progr\u00e8s r\u00e9gulier.', supportsLabel: 'Outils d\u2019aide utilis\u00e9s pendant la pratique : ', workedExampleNote: 'A consult\u00e9 des exemples r\u00e9solus \u00e9tape par \u00e9tape pendant la pratique (pratique uniquement, pas dans les v\u00e9rifications).' },
    zh: { dir: 'ltr', heading: 'Family Summary / \u5bb6\u5ead\u6458\u8981', aboutLabel: '\u8fd9\u4efd\u6458\u8981\u8bf4\u660e\u4ec0\u4e48\uff1a', aboutText: '\u672c\u6458\u8981\u8bb0\u5f55\u4e86\u5b69\u5b50\u8fd1\u671f\u7684\u8bfe\u5802\u7ec3\u4e60\u548c\u7b80\u77ed\u6d4b\u9a8c\uff0c\u53ea\u662f\u7528\u4e8e\u6307\u5bfc\u5b66\u4e60\u652f\u6301\u7684\u9636\u6bb5\u6027\u53c2\u8003\uff0c\u4e0d\u662f\u6210\u7ee9\u5355\u6216\u6807\u7b7e\u3002', celebrateText: '\u591a\u80af\u5b9a\u5b69\u5b50\u613f\u610f\u5c1d\u8bd5\u3001\u8ba4\u771f\u575a\u6301\u4ee5\u53ca\u7a33\u6b65\u524d\u8fdb\u7684\u6bcf\u4e00\u70b9\u8fdb\u6b65\u3002', supportsLabel: '\u7ec3\u4e60\u4e2d\u4f7f\u7528\u7684\u5b66\u4e60\u652f\u6301\u5de5\u5177\uff1a', workedExampleNote: '\u7ec3\u4e60\u65f6\u67e5\u770b\u4e86\u5206\u6b65\u793a\u8303\u4f8b\u9898\uff08\u4ec5\u9650\u7ec3\u4e60\uff0c\u6d4b\u9a8c\u4e2d\u4e0d\u63d0\u4f9b\uff09\u3002' },
    ar: { dir: 'rtl', heading: '\u0645\u0644\u062e\u0635 \u0644\u0644\u0639\u0627\u0626\u0644\u0629', aboutLabel: '\u0645\u0627\u0630\u0627 \u064a\u0648\u0636\u062d \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u062e\u0635: ', aboutText: '\u064a\u0639\u0631\u0636 \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u062e\u0635 \u0627\u0644\u062a\u062f\u0631\u064a\u0628\u0627\u062a \u0627\u0644\u0635\u0641\u064a\u0629 \u0627\u0644\u0623\u062e\u064a\u0631\u0629 \u0648\u0627\u0644\u0641\u062d\u0648\u0635\u0627\u062a \u0627\u0644\u0633\u0631\u064a\u0639\u0629. \u0648\u0647\u0648 \u0644\u0642\u0637\u0629 \u0644\u0644\u0645\u0633\u0627\u0639\u062f\u0629 \u0641\u064a \u062a\u0648\u062c\u064a\u0647 \u0627\u0644\u062f\u0639\u0645 \u0627\u0644\u062a\u0639\u0644\u064a\u0645\u064a\u060c \u0648\u0644\u064a\u0633 \u062f\u0631\u062c\u0629 \u0623\u0648 \u062a\u0635\u0646\u064a\u0641\u064b\u0627 \u0644\u0644\u0637\u0627\u0644\u0628.', celebrateText: '\u0627\u0645\u062f\u062d\u0648\u0627 \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629 \u0648\u0627\u0644\u0627\u062c\u062a\u0647\u0627\u062f \u0648\u0627\u0644\u062e\u0637\u0648\u0627\u062a \u0627\u0644\u062b\u0627\u0628\u062a\u0629 \u0644\u0644\u0623\u0645\u0627\u0645 \u0641\u064a \u0643\u0644 \u0645\u0631\u0629.', supportsLabel: '\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u062f\u0639\u0645 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645\u0629 \u0641\u064a \u0627\u0644\u062a\u062f\u0631\u064a\u0628: ', workedExampleNote: '\u0627\u0633\u062a\u062e\u062f\u0645 \u0623\u0645\u062b\u0644\u0629 \u0645\u062d\u0644\u0648\u0644\u0629 \u062e\u0637\u0648\u0629 \u0628\u062e\u0637\u0648\u0629 \u0623\u062b\u0646\u0627\u0621 \u0627\u0644\u062a\u062f\u0631\u064a\u0628 (\u0644\u0644\u062a\u062f\u0631\u064a\u0628 \u0641\u0642\u0637\u060c \u0648\u0644\u064a\u0633 \u0641\u064a \u0627\u0644\u0641\u062d\u0648\u0635\u0627\u062a).' },
    vi: { dir: 'ltr', heading: 'Family Summary / T\u00f3m t\u1eaft d\u00e0nh cho gia \u0111\u00ecnh', aboutLabel: 'B\u1ea3n t\u00f3m t\u1eaft n\u00e0y cho bi\u1ebft \u0111i\u1ec1u g\u00ec: ', aboutText: 'B\u1ea3n n\u00e0y ghi l\u1ea1i c\u00e1c b\u00e0i luy\u1ec7n t\u1eadp g\u1ea7n \u0111\u00e2y tr\u00ean l\u1edbp v\u00e0 c\u00e1c b\u00e0i ki\u1ec3m tra ng\u1eafn. \u0110\u00e2y l\u00e0 g\u00f3c nh\u00ecn h\u1ed7 tr\u1ee3 vi\u1ec7c h\u1ecdc, kh\u00f4ng ph\u1ea3i \u0111i\u1ec3m s\u1ed1 hay s\u1ef1 \u0111\u00e1nh gi\u00e1 g\u1eafn nh\u00e3n.', celebrateText: 'H\u00e3y khen ng\u1ee3i s\u1ef1 c\u1ed1 g\u1eafng, ki\u00ean tr\u00ec v\u00e0 t\u1eebng b\u01b0\u1edbc ti\u1ebfn v\u1eefng v\u00e0ng c\u1ee7a em.', supportsLabel: 'C\u00e1c c\u00f4ng c\u1ee5 h\u1ed7 tr\u1ee3 h\u1ecdc t\u1eadp \u0111\u00e3 d\u00f9ng khi luy\u1ec7n t\u1eadp: ', workedExampleNote: '\u0110\u00e3 xem v\u00ed d\u1ee5 h\u01b0\u1edbng d\u1eabn t\u1eebng b\u01b0\u1edbc khi luy\u1ec7n t\u1eadp (ch\u1ec9 c\u00f3 trong b\u00e0i luy\u1ec7n t\u1eadp, kh\u00f4ng c\u00f3 trong b\u00e0i ki\u1ec3m tra).' },
    pt: { dir: 'ltr', heading: 'Family Summary / Resumo para a fam\u00edlia', aboutLabel: 'O que este resumo mostra: ', aboutText: 'Mostra pr\u00e1ticas recentes em sala de aula e verifica\u00e7\u00f5es r\u00e1pidas. \u00c9 um retrato do momento para orientar o apoio, n\u00e3o uma nota nem um r\u00f3tulo.', celebrateText: 'Elogie a dedica\u00e7\u00e3o, as tentativas e cada passo constante para a frente.', supportsLabel: 'Apoios de estudo usados na pr\u00e1tica: ', workedExampleNote: 'Usou exemplos resolvidos passo a passo durante a pr\u00e1tica (somente na pr\u00e1tica, n\u00e3o nas verifica\u00e7\u00f5es).' },
    so: { dir: 'ltr', heading: 'Family Summary / Koobidda qoyska', aboutLabel: 'Waxa koobiddani muujinayso: ', aboutText: 'Waxay muujinaysaa tababarkii u dambeeyay ee fasalka iyo hubin gaaban. Waa sawir xilliyeed lagu hago taageerada, ma aha darajo ama calaamadayn.', celebrateText: 'Ammaan isku dayga, dulqaadka, iyo tallaabo kasta oo joogto ah oo horay loo qaado.', supportsLabel: 'Qalabka taageerada ee la adeegsaday intii lagu jiray tababarka: ', workedExampleNote: 'Waxa la adeegsaday tusaalooyin tallaabo-tallaabo ah intii lagu jiray tababarka (tababarka oo keliya, ma aha hubinta).' },
    ht: { dir: 'ltr', heading: 'Family Summary / Rezime pou fanmi an', aboutLabel: 'Sa rezime sa a montre: ', aboutText: 'Li montre pratik resan nan klas la ak ti verifikasyon kout. Se yon ap\u00e8si pou gide sip\u00f2 a, se pa yon n\u00f2t ni yon etik\u00e8t.', celebrateText: 'Felisite es\u00e8 yo, pasyans la, ak chak ti pa ki f\u00e8t pi devan.', supportsLabel: 'Zouti sip\u00f2 ki te itilize pandan pratik la: ', workedExampleNote: 'Te gade egzanp ki rezoud etap pa etap pandan pratik la (nan pratik s\u00e8lman, pa nan verifikasyon yo).' },
    sw: { dir: 'ltr', heading: 'Family Summary / Muhtasari kwa familia', aboutLabel: 'Muhtasari huu unaonyesha nini: ', aboutText: 'Unaonyesha mazoezi ya hivi karibuni darasani na ukaguzi mfupi. Ni picha ya kusaidia mwongozo wa kujifunza, si alama wala lebo.', celebrateText: 'Pongeza majaribio, uvumilivu, na kila hatua thabiti ya kusonga mbele.', supportsLabel: 'Vifaa vya msaada vilivyotumika wakati wa mazoezi: ', workedExampleNote: 'Alitumia mifano iliyofafanuliwa hatua kwa hatua wakati wa mazoezi (mazoezi pekee, si kwenye ukaguzi).' },
    fa: { dir: 'rtl', heading: '\u062e\u0644\u0627\u0635\u0647 \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647', aboutLabel: '\u0627\u06cc\u0646 \u062e\u0644\u0627\u0635\u0647 \u0686\u0647 \u0646\u0634\u0627\u0646 \u0645\u06cc\u200c\u062f\u0647\u062f: ', aboutText: '\u062a\u0645\u0631\u06cc\u0646\u200c\u0647\u0627\u06cc \u0627\u062e\u06cc\u0631 \u06a9\u0644\u0627\u0633 \u0648 \u0628\u0631\u0631\u0633\u06cc\u200c\u0647\u0627\u06cc \u06a9\u0648\u062a\u0627\u0647 \u0631\u0627 \u0646\u0634\u0627\u0646 \u0645\u06cc\u200c\u062f\u0647\u062f. \u0627\u06cc\u0646 \u06cc\u06a9 \u0646\u0645\u0627\u06cc \u0644\u062d\u0638\u0647\u200c\u0627\u06cc \u0628\u0631\u0627\u06cc \u0631\u0627\u0647\u0646\u0645\u0627\u06cc\u06cc \u067e\u0634\u062a\u06cc\u0628\u0627\u0646\u06cc \u0627\u0633\u062a\u060c \u0646\u0647 \u0646\u0645\u0631\u0647 \u06cc\u0627 \u0628\u0631\u0686\u0633\u0628.', celebrateText: '\u062a\u0644\u0627\u0634\u060c \u0635\u0628\u0631 \u0648 \u0647\u0631 \u06af\u0627\u0645 \u067e\u06cc\u0648\u0633\u062a\u0647 \u0628\u0647 \u062c\u0644\u0648 \u0631\u0627 \u062a\u062d\u0633\u06cc\u0646 \u06a9\u0646\u06cc\u062f.', supportsLabel: '\u0627\u0628\u0632\u0627\u0631\u0647\u0627\u06cc \u06a9\u0645\u06a9\u06cc \u0627\u0633\u062a\u0641\u0627\u062f\u0647\u200c\u0634\u062f\u0647 \u062f\u0631 \u062a\u0645\u0631\u06cc\u0646: ', workedExampleNote: '\u0627\u0632 \u0646\u0645\u0648\u0646\u0647\u200c\u0647\u0627\u06cc \u062d\u0644\u200c\u0634\u062f\u0647 \u06af\u0627\u0645\u200c\u0628\u0647\u200c\u06af\u0627\u0645 \u062f\u0631 \u062a\u0645\u0631\u06cc\u0646 \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u0634\u062f (\u0641\u0642\u0637 \u062f\u0631 \u062a\u0645\u0631\u06cc\u0646\u060c \u0646\u0647 \u062f\u0631 \u0628\u0631\u0631\u0633\u06cc\u200c\u0647\u0627).' },
    ln: { dir: 'ltr', heading: 'Family Summary / Lisolo na mokuse mpo na libota', aboutLabel: 'Oyo lisolo oyo na mokuse ezali kolakisa: ', aboutText: 'Ezali kolakisa mosala ya komesana oyo esalemaki na kelasi mik\u0254l\u0254 oyo eleki mpe botali ya mokuse. Ezali lokola f\u0254t\u0254 ya lelo mpo na kosalisa ndenge ya kopesa lisungi; ezali noti te mpe elembo ya kotya na mwana te.', celebrateText: 'Kumis\u00e1 komeka na ye, motema molai na ye, mpe litambe mokomoko oyo azali kosala mpo na kokende liboso.', supportsLabel: 'Bisaleli ya lisungi oyo esalisaki na nt\u00e1ngo ya komesana: ', workedExampleNote: 'Asalelaki bandakisa oyo esalami litambe na litambe na nt\u00e1ngo ya komesana (kaka na komesana, na botali te).' },
    rw: { dir: 'ltr', heading: 'Family Summary / Incamake igenewe umuryango', aboutLabel: 'Icyo iyi ncamake yerekana: ', aboutText: 'Yerekana imyitozo iherutse gukorerwa mu ishuri n\'amagenzura magufi. Ni ifoto y\'uko ibintu bimeze ubu, igamije kuyobora ubufasha; si amanota kandi si ikirango cy\'umwana.', celebrateText: 'Shimira umwana ku bwo kugerageza, kwihangana, na buri ntambwe ihamye ateye imbere.', supportsLabel: 'Ubufasha bwamufashije mu myitozo: ', workedExampleNote: 'Yakoresheje ingero zisobanuye intambwe ku yindi mu gihe cy\'imyitozo (mu myitozo gusa, si mu igenzura).' },
    rn: { dir: 'ltr', heading: 'Family Summary / Incamake yagenewe umuryango', aboutLabel: 'Ico iyi ncamake yerekana: ', aboutText: 'Yerekana imyimenyerezo iheruka gukorerwa mw\'ishure n\'amasuzuma matoyi. Ni ifoto y\'ingene ibintu vyifashe ubu, igamije kuyobora imfashanyo; si amanota kandi si ikiranga c\'umwana.', celebrateText: 'Shimira umwana kubera kugerageza, ukwihangana, n\'intambwe yose ihamye atera imbere.', supportsLabel: 'Imfashanyo zamufashije mu myimenyerezo: ', workedExampleNote: 'Yakoresheje uturorero dusobanuye intambwe ku yindi mu gihe c\'imyimenyerezo (mu myimenyerezo gusa, si mu masuzuma).' },
    ps: { dir: 'rtl', heading: '\u062f \u06a9\u0648\u0631\u0646\u06cd \u0644\u067e\u0627\u0631\u0647 \u0644\u0646\u0689\u06cc\u0632', aboutLabel: '\u062f\u0627 \u0644\u0646\u0689\u06cc\u0632 \u0685\u0647 \u069a\u064a\u064a: ', aboutText: '\u062f\u0627 \u067e\u0647 \u067c\u0648\u0644\u06ab\u064a \u06a9\u06d0 \u0648\u0631\u0648\u0633\u062a\u064a \u062a\u0645\u0631\u06cc\u0646\u0648\u0646\u0647 \u0627\u0648 \u0644\u0646\u0689\u06d0 \u06a9\u062a\u0646\u06d0 \u069a\u064a\u064a. \u062f\u0627 \u062f \u0647\u0645\u062f\u06d0 \u0634\u06d0\u0628\u06d0 \u06cc\u0648 \u0627\u0646\u0681\u0648\u0631 \u062f\u06cc \u0686\u06d0 \u062f \u0645\u0631\u0633\u062a\u06d0 \u0644\u067e\u0627\u0631\u0647 \u0644\u0627\u0631 \u0648\u069a\u064a\u064a\u060c \u0646\u0647 \u0646\u0645\u0631\u0647 \u062f\u0647 \u0627\u0648 \u0646\u0647 \u067c\u0627\u067e\u0647.', celebrateText: '\u0647\u0685\u0647\u060c \u0635\u0628\u0631 \u0627\u0648 \u0645\u062e \u062a\u0647 \u0647\u0631 \u0645\u0646\u0638\u0645 \u06ab\u0627\u0645 \u0648\u0633\u062a\u0627\u06cc\u0626.', supportsLabel: '\u062f \u0632\u062f\u0647 \u06a9\u0693\u06d0 \u0645\u0631\u0633\u062a\u0646\u062f\u0648\u06cc\u0647 \u0648\u0633\u0627\u06cc\u0644 \u0686\u06d0 \u067e\u0647 \u062a\u0645\u0631\u06cc\u0646 \u06a9\u06d0 \u06cc\u06d0 \u0645\u0631\u0633\u062a\u0647 \u0648\u06a9\u0693\u0647: ', workedExampleNote: '\u062f \u062a\u0645\u0631\u06cc\u0646 \u067e\u0631 \u0645\u0647\u0627\u0644 \u06cc\u06d0 \u06ab\u0627\u0645 \u067e\u0647 \u06ab\u0627\u0645 \u062d\u0644 \u0634\u0648\u064a \u0645\u062b\u0627\u0644\u0648\u0646\u0647 \u0648\u06a9\u0627\u0631\u0648\u0644 (\u06cc\u0648\u0627\u0632\u06d0 \u067e\u0647 \u062a\u0645\u0631\u06cc\u0646 \u06a9\u06d0\u060c \u0646\u0647 \u067e\u0647 \u06a9\u062a\u0646\u0648 \u06a9\u06d0).' },
    uk: { dir: 'ltr', heading: "Family Summary / Підсумок для родини", aboutLabel: "Що показує цей підсумок: ", aboutText: "Показує нещодавню практику в класі та короткі перевірки. Це орієнтир для підтримки навчання, а не оцінка чи ярлик.", celebrateText: "Хваліть за старання, терпіння і кожен упевнений крок уперед.", supportsLabel: "Навчальні опори, які допомогли під час практики: ", workedExampleNote: "Використовував(ла) покрокові приклади під час практики (лише в практиці, не на перевірках)." },
    ru: { dir: 'ltr', heading: "Family Summary / Сводка для семьи", aboutLabel: "Что показывает эта сводка: ", aboutText: "Показывает недавнюю практику в классе и короткие проверки. Это ориентир для поддержки обучения, а не оценка и не ярлык.", celebrateText: "Хвалите за попытки, терпение и каждый уверенный шаг вперёд.", supportsLabel: "Учебные опоры, которые помогли во время практики: ", workedExampleNote: "Использовал(а) пошаговые примеры во время практики (только в практике, не на проверках)." },
    hi: { dir: 'ltr', heading: "Family Summary / परिवार के लिए सारांश", aboutLabel: "यह सारांश क्या दिखाता है: ", aboutText: "यह कक्षा के हालिया अभ्यास और छोटी जाँच को दिखाता है। यह सहायता तय करने की झलक है, कोई अंक या लेबल नहीं।", celebrateText: "कोशिश, धैर्य और आगे बढ़ने के हर छोटे कदम की सराहना करें।", supportsLabel: "अभ्यास में मदद करने वाले अध्ययन साधन: ", workedExampleNote: "अभ्यास के दौरान चरण-दर-चरण हल किए गए उदाहरण देखे (केवल अभ्यास में, जाँच में नहीं)।" },
    bn: { dir: 'ltr', heading: "Family Summary / পরিবারের জন্য সারসংক্ষেপ", aboutLabel: "এই সারসংক্ষেপে কী দেখানো হয়েছে: ", aboutText: "এতে শ্রেণিকক্ষের সাম্প্রতিক অনুশীলন ও সংক্ষিপ্ত যাচাই দেখানো হয়েছে। এটি শেখার সহায়তার দিকনির্দেশনা, কোনো নম্বর বা তকমা নয়।", celebrateText: "চেষ্টা, ধৈর্য এবং সামনে এগিয়ে যাওয়ার প্রতিটি ছোট পদক্ষেপের প্রশংসা করুন।", supportsLabel: "অনুশীলনে সহায়ক শেখার উপকরণ: ", workedExampleNote: "অনুশীলনের সময় ধাপে ধাপে সমাধান করা উদাহরণ দেখেছে (শুধু অনুশীলনে, যাচাইয়ে নয়)।" },
    ur: { dir: 'rtl', heading: "خاندان کے لیے خلاصہ", aboutLabel: "یہ خلاصہ کیا دکھاتا ہے: ", aboutText: "یہ کلاس کی حالیہ مشق اور مختصر جانچ کو دکھاتا ہے۔ یہ سیکھنے میں مدد کے لیے ایک جھلک ہے، کوئی نمبر یا لیبل نہیں۔", celebrateText: "کوشش، صبر اور آگے بڑھنے کے ہر مستقل قدم کی تعریف کریں۔", supportsLabel: "مشق کے دوران مدد دینے والے تعلیمی ذرائع: ", workedExampleNote: "مشق کے دوران مرحلہ وار حل شدہ مثالیں دیکھیں (صرف مشق میں، جانچ میں نہیں)۔" },
    ne: { dir: 'ltr', heading: "Family Summary / परिवारका लागि सारांश", aboutLabel: "यो सारांशले के देखाउँछ: ", aboutText: "यसमा कक्षाको हालैको अभ्यास र छोटो जाँच देखाइएको छ। यो सहयोगको मार्गदर्शनका लागि झलक हो, अंक वा चिनारी होइन।", celebrateText: "प्रयास, धैर्य र अगाडि बढ्ने हरेक सानो कदमको प्रशंसा गर्नुहोस्।", supportsLabel: "अभ्यासमा मद्दत गर्ने अध्ययन साधनहरू: ", workedExampleNote: "अभ्यासका बेला चरणबद्ध उदाहरणहरू प्रयोग गरियो (अभ्यासमा मात्र, जाँचमा होइन)।" },
    ko: { dir: 'ltr', heading: "Family Summary / 가족 요약", aboutLabel: "이 요약이 보여 주는 내용: ", aboutText: "최근 수업 연습과 짧은 확인 활동을 보여 줍니다. 학습 지원을 돕기 위한 참고 자료이며 성적이나 평가 등급이 아닙니다.", celebrateText: "시도하는 마음, 끈기, 그리고 꾸준히 나아가는 한 걸음 한 걸음을 칭찬해 주세요.", supportsLabel: "연습에 도움이 된 학습 지원 도구: ", workedExampleNote: "연습 중 단계별 풀이 예시를 활용했습니다(연습 전용이며 확인 평가에서는 제공되지 않습니다)." },
    tl: { dir: 'ltr', heading: "Family Summary / Buod para sa pamilya", aboutLabel: "Ano ang ipinapakita ng buod na ito: ", aboutText: "Ipinapakita nito ang kamakailang pagsasanay sa klase at maiikling pagsusuri. Gabay ito sa pagsuporta sa pagkatuto, hindi marka o tatak.", celebrateText: "Purihin ang pagsubok, pagtitiyaga, at bawat matatag na hakbang pasulong.", supportsLabel: "Mga tulong sa pag-aaral na ginamit sa pagsasanay: ", workedExampleNote: "Gumamit ng sunod-sunod na halimbawa sa pagsasanay (para sa pagsasanay lang, hindi sa pagsusuri)." },
  };
  function collectPreviewStudySupports() {
    var empty = { labels: [], hasWorkedExample: false };
    if (!model || !Array.isArray(model.learners) || !model.learners.length) return empty;
    var activeLearner = (state.view === 'learner' && learnerNamed(state.learner)) ? learnerNamed(state.learner) : null;
    var targetLearners = activeLearner ? [activeLearner] : (hasActiveSubgroupFilter() ? filteredLearners() : model.learners);
    var sessions = [];
    targetLearners.forEach(function (l) {
      if (l && Array.isArray(l.sessions)) sessions = sessions.concat(l.sessions);
    });
    if (!sessions.length) return empty;
    var labels = [];
    var seen = Object.create(null);
    var hasWorkedExample = false;
    var pushUnique = function (text) {
      var clean = String(text || '').trim();
      if (!clean) return;
      if (/worked\s*example/i.test(clean)) hasWorkedExample = true;
      var k = clean.toLowerCase();
      if (seen[k]) return;
      seen[k] = true;
      labels.push(clean);
    };
    if (followupKit && typeof followupKit.analyzeUdlSupports === 'function') {
      var udl = followupKit.analyzeUdlSupports(sessions);
      if (udl) {
        (udl.itemSupports || []).forEach(function (it) {
          if (it && /^(?:workedexample|worked_example)$/i.test(String(it.key || '')) && Number(it.uses) > 0) hasWorkedExample = true;
          if (it && it.label) pushUnique(it.label + (it.uses ? ' (' + it.uses + ')' : ''));
        });
        (udl.readingTools || []).forEach(function (rt) {
          if (rt && rt.label) pushUnique(rt.label + (rt.sessions ? ' (' + rt.sessions + ')' : ''));
        });
        (udl.choicePathways || []).forEach(function (cp) {
          if (cp && cp.label) pushUnique('Choice pathway: ' + cp.label);
        });
      }
    } else {
      sessions.forEach(function (s) {
        sessionSupportsList(s).forEach(pushUnique);
      });
    }
    return { labels: labels.slice(0, 5), hasWorkedExample: hasWorkedExample };
  }
  function syncReportLangPreview() {
    var langEl = $('f-report-lang');
    if (!langEl) return;
    var row = langEl.closest ? langEl.closest('.manual-merge-row') : (langEl.parentNode && langEl.parentNode.parentNode);
    if (!row || !row.parentNode) return;
    var box = $('report-lang-preview');
    if (!box) {
      box = el('div', 'bi-preview');
      box.id = 'report-lang-preview';
      box.setAttribute('data-bi-preview', '1');
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', 'Preview of family summary language');
      row.parentNode.insertBefore(box, row.nextSibling);
    }
    var code = String(langEl.value || '').trim().toLowerCase();
    var pack = code && Object.prototype.hasOwnProperty.call(REPORT_FAMILY_PREVIEW, code) ? REPORT_FAMILY_PREVIEW[code] : null;
    box.textContent = '';
    if (!pack) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    var supInfo = collectPreviewStudySupports();
    var hasSupLine = !!(pack.supportsLabel && (supInfo.hasWorkedExample || supInfo.labels.length));
    var supCopyLine = '';
    if (hasSupLine) {
      var supBits = [];
      if (supInfo.hasWorkedExample && pack.workedExampleNote) supBits.push(pack.workedExampleNote);
      if (supInfo.labels.length) supBits.push(supInfo.labels.join(', '));
      supCopyLine = pack.supportsLabel + supBits.join(' \u00b7 ');
    }
    var bar = el('div', 'bi-preview-bar');
    bar.appendChild(el('p', 'bi-preview-head', 'Family note included in Word handouts and copied summaries'));
    var copyBtn = el('button', 'btn btn-text btn-small bi-copy-btn', 'Copy family note');
    copyBtn.type = 'button';
    copyBtn.setAttribute('data-copy-bi-note', '1');
    var payloadParts = [pack.heading, pack.aboutLabel + pack.aboutText, pack.celebrateText];
    if (supCopyLine) payloadParts.push(supCopyLine);
    var copyPayload = payloadParts.join('\n');
    copyBtn.addEventListener('click', function () {
      var done = function () {
        copyBtn.textContent = 'Copied';
        window.setTimeout(function () { copyBtn.textContent = 'Copy family note'; }, 2000);
      };
      var execFallback = function () {
        try {
          var ta = document.createElement('textarea');
          ta.value = copyPayload;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          var prevFocus = document.activeElement;
          document.body.appendChild(ta);
          if (typeof ta.focus === 'function') ta.focus();
          ta.select();
          var ok = document.execCommand && document.execCommand('copy');
          document.body.removeChild(ta);
          if (prevFocus && typeof prevFocus.focus === 'function') { try { prevFocus.focus(); } catch (_) {} }
          if (ok) done();
        } catch (_) {}
      };
      if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
        window.navigator.clipboard.writeText(copyPayload).then(done, execFallback);
      } else {
        execFallback();
      }
    });
    bar.appendChild(copyBtn);
    box.appendChild(bar);
    var item = el('div', 'bi-preview-item');
    item.setAttribute('lang', code);
    item.setAttribute('dir', pack.dir);
    item.setAttribute('data-bi-preview-lang', code);
    var titleRow = el('div', 'bi-preview-title');
    titleRow.appendChild(el('strong', '', pack.heading));
    if (pack.dir === 'rtl') {
      var badge = el('span', 'bi-preview-rtl', 'RTL');
      badge.setAttribute('dir', 'ltr');
      titleRow.appendChild(badge);
    }
    item.appendChild(titleRow);
    item.appendChild(el('p', 'bi-preview-copy', pack.aboutLabel + pack.aboutText + ' ' + pack.celebrateText));
    if (hasSupLine) {
      var supP = el('p', 'bi-preview-copy bi-preview-supports');
      supP.setAttribute('data-bi-preview-supports', '1');
      supP.appendChild(el('strong', '', pack.supportsLabel));
      if (supInfo.hasWorkedExample && pack.workedExampleNote) {
        supP.appendChild(doc.createTextNode(pack.workedExampleNote));
      }
      if (supInfo.labels.length) {
        if (supInfo.hasWorkedExample && pack.workedExampleNote) supP.appendChild(doc.createTextNode(' \u00b7 '));
        var toolSpan = el('span', '', supInfo.labels.join(', '));
        if (pack.dir === 'rtl') toolSpan.setAttribute('dir', 'ltr');
        supP.appendChild(toolSpan);
      }
      item.appendChild(supP);
    }
    box.appendChild(item);
  }
  function seedReportExportDefaultsFromUdl() {
    var udl = readSharedUdlDefaults();
    var pick = function (sel, val) {
      if (!sel || !sel.options || !val) return;
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value === val) { sel.value = val; return; }
      }
    };
    if (udl.fontFamily) pick($('f-report-font'), udl.fontFamily);
    if (udl.pageSize) pick($('f-report-page-size'), udl.pageSize);
    if (udl.bilingualLang) pick($('f-report-lang'), udl.bilingualLang);
    syncReportLangPreview();
  }
  function readReportExportOptions(overrideOpts) {
    var eo = overrideOpts && typeof overrideOpts === 'object' ? overrideOpts : {};
    var fontEl = $('f-report-font');
    var pageEl = $('f-report-page-size');
    var langEl = $('f-report-lang');
    var rawFont = eo.fontFamily !== undefined ? eo.fontFamily
      : (eo.font !== undefined ? eo.font : (fontEl ? fontEl.value : 'arial'));
    var rawPage = eo.pageSize !== undefined ? eo.pageSize : (pageEl ? pageEl.value : 'letter');
    var rawLang = eo.familyLang !== undefined ? eo.familyLang
      : (eo.bilingualLang !== undefined ? eo.bilingualLang : (langEl ? langEl.value : ''));
    var fontFamily = String(rawFont == null ? 'arial' : rawFont).trim() || 'arial';
    var pageSize = String(rawPage == null ? 'letter' : rawPage).trim().toLowerCase() === 'a4' ? 'a4' : 'letter';
    var familyLang = String(rawLang == null ? '' : rawLang).trim().toLowerCase();
    return {
      fontFamily: fontFamily,
      pageSize: pageSize,
      familyLang: familyLang,
      bilingualLang: familyLang,
    };
  }
  var FIRST_TRY_UNIT_NAME = 'first-try percent';
  // One line of the averages for each kind of score: { label, unit, percent, average, averageText, students, results,
  // noScore, basis }. A kind with no score at all still says how many results had none.
  function averagesOf(kinds, singleMode) {
    return kinds.map(function (kind) {
      var values = [];
      kind.learnerOrder.forEach(function (key) {
        var list = kind.byLearner[key];
        if (singleMode) { list.forEach(function (row) { values.push(row.value); }); return; }
        var latest = list.reduce(function (best, row) {
          if (!best) return row;
          if (row.start !== best.start) return row.start > best.start ? row : best;
          if (row.date !== best.date) return row.date > best.date ? row : best;
          return row.index > best.index ? row : best;
        }, null);
        values.push(latest.value);
      });
      var avg = values.length ? values.reduce(function (a, b) { return a + b; }, 0) / values.length : null;
      var shown = avg === null ? null : kind.percent ? Math.round(avg) : Math.round(avg * 10) / 10;
      return {
        label: kind.label,
        unit: kind.percent ? 'percent' : (shown === null ? kind.unitName : unitFor(shown, kind.unitName)),
        percent: kind.percent,
        average: shown,
        averageText: shown === null ? '' : kind.percent ? shown + '%' : shown + (kind.unitName ? ' ' + unitFor(shown, kind.unitName) : ''),
        students: kind.learnerOrder.length,
        results: kind.learnerOrder.reduce(function (n, key) { return n + kind.byLearner[key].length; }, 0),
        noScore: kind.noScore,
        basis: singleMode ? 'all results' : 'latest result per student',
      };
    });
  }
  function buildProgressReportModel(onlyLearner, reportOpts) {
    var rOpts = readReportExportOptions(reportOpts);
    var singleMode = !!(onlyLearner && typeof onlyLearner === 'object' && typeof onlyLearner.key === 'string');
    var allModelLearners = (model && Array.isArray(model.learners)) ? model.learners : [];
    var shownGroup = !singleMode ? filteredLearners() : [];
    var isFilteredGroup = !singleMode && shownGroup.length > 0 && shownGroup.length < allModelLearners.length;
    var learners = singleMode
      ? [onlyLearner]
      : (isFilteredGroup ? shownGroup : allModelLearners);
    var paperList = Array.isArray(state.paper) ? state.paper : [];
    if (singleMode) {
      paperList = paperList.filter(function (p) { return canonKey(p.learner) === onlyLearner.key; });
    } else if (isFilteredGroup) {
      var filteredKeyMap = Object.create(null);
      learners.forEach(function (l) { if (l && typeof l.key === 'string') filteredKeyMap[l.key] = true; });
      paperList = paperList.filter(function (p) { return !!filteredKeyMap[canonKey(p.learner)]; });
    }
    var rows = [];
    var studentFocus = [];
    var allAimlineRules = [];
    var allMazeCeilings = [];
    var allIncludedSessions = [];
    var mtssPayload = buildMtssPayload();
    var mtssByKey = Object.create(null);
    var mtssByCode = Object.create(null);
    if (mtssPayload && Array.isArray(mtssPayload.students)) {
      mtssPayload.students.forEach(function (st) {
        if (!st) return;
        if (typeof st.studentKey === 'string') mtssByKey[st.studentKey] = st;
        if (st.studentCode) mtssByCode[String(st.studentCode).toLowerCase()] = st;
      });
    }
    // 2026-11-29: averages are taken only within one kind of score (one measure, in one unit), each with its count of
    // students. A percent correct, a words-per-minute score and a decoding tier are never averaged together, and a
    // result with no score is left out of every average and counted as "no score". The class report takes each
    // student's latest score of a kind; a one-student handout averages that student's own results of the kind.
    var avgKinds = Object.create(null);
    var avgOrder = [];
    var noScoreCount = 0;
    function avgKind(key, label, unitName, percent) {
      if (!avgKinds[key]) { avgKinds[key] = { key: key, label: label, unitName: unitName, percent: percent, byLearner: Object.create(null), learnerOrder: [], noScore: 0 }; avgOrder.push(key); }
      return avgKinds[key];
    }
    function addAverage(kind, learnerKey, s, value, index) {
      if (!kind.byLearner[learnerKey]) { kind.byLearner[learnerKey] = []; kind.learnerOrder.push(learnerKey); }
      kind.byLearner[learnerKey].push({ value: value, start: typeof s.start === 'number' ? s.start : 0, date: String(s.date || ''), index: index });
    }
    var learnerKeySet = Object.create(null);

    learners.forEach(function (learner) {
      learnerKeySet[learner.key] = true;
      var learnerMazeCeilings = [];
      (learner.sessions || []).forEach(function (s, sIndex) {
        allIncludedSessions.push(s);
        var probe = s.mode === 'probe';
        var actTitle = probe
          ? (s.measureName + (formText(s.form) ? ', version ' + s.form : '') + (s.attempt ? ', try ' + s.attempt : ''))
          : (s.title || s.packetId || 'Practice');
        var actKind = probe
          ? 'Check'
          : (Array.isArray(s.byActivity) && s.byActivity.length
            ? s.byActivity.map(function (a) { return a.name; }).slice(0, 3).join(', ')
            : 'Practice');
        var scoreText = '';
        var pctVal = null;
        if (probe) {
          if (s.value === null || s.value === undefined) {
            scoreText = 'No score' + (s.score && s.score.noScore ? ' (' + noScoreShort(s.score.noScore) + ')' : '');
          } else {
            scoreText = probeScoreText(s) + (s.mazeNet ? ' (Maze net ' + s.mazeNet.net + ')' : '');
          }
          if (s.summary && s.summary.accuracyPct !== null && s.summary.accuracyPct !== undefined) pctVal = s.summary.accuracyPct;
        } else if (s.readAlong && (!s.summary || !s.summary.given)) {
          scoreText = s.readAlong.read + ' of ' + count(s.readAlong.pages, 'page') + ' read';
        } else if (s.summary && s.summary.firstTryPct !== null && s.summary.firstTryPct !== undefined) {
          scoreText = s.summary.firstTryPct + '% (' + s.summary.firstTry + '/' + s.summary.given + ')';
          pctVal = s.summary.firstTryPct;
        } else {
          scoreText = s.summary && s.summary.done ? (s.summary.done + ' done (not scored)') : 'Not scored';
        }
        if (probe) {
          var checkKind = avgKind('check\t' + s.measure + '\t' + (s.unit || '') + (s.untimed ? '\tuntimed' : ''),
            String(s.measureName || s.measure || 'Check') + (s.untimed ? ' (untimed)' : ''), String(s.unitName || s.unit || ''), false);
          if (typeof s.value === 'number' && isFinite(s.value)) addAverage(checkKind, learner.key, s, s.value, sIndex);
          else { checkKind.noScore += 1; noScoreCount += 1; }
        } else if (typeof pctVal === 'number' && isFinite(pctVal)) {
          addAverage(avgKind('practice\tfirst_try_pct', 'Practice (first try)', FIRST_TRY_UNIT_NAME, true), learner.key, s, pctVal, sIndex);
        } else {
          noScoreCount += 1;
        }
        var tc = timeCell(s);
        var timeText = Array.isArray(tc) ? tc.filter(Boolean).join(' \u2014 ') : String(tc || '');
        var sups = sessionSupportsList(s);
        var rowNotes = notesOf(s).filter(function (line) {
          return String(line || '').indexOf('reading tools used:') !== 0;
        });
        // 2026-12-07: the score above is the packet's own questions; the follow-up items are said beside it.
        var fuNote = followUpScoreLine(s);
        if (fuNote) rowNotes.push(fuNote);
        var hasMazeCeiling = (Array.isArray(s.flags) && s.flags.indexOf('three_consecutive_errors') >= 0)
          || !!(s.mazeCeiling && (s.mazeCeiling.reached || s.mazeCeiling.ceilingItem != null));
        if (hasMazeCeiling) {
          var cEntry = {
            learner: learner.label,
            title: actTitle,
            date: s.date ? showDate(s.date) : 'No date',
            ceilingItem: s.mazeCeiling && s.mazeCeiling.ceilingItem != null ? s.mazeCeiling.ceilingItem : null,
            note: NOTES.three_consecutive_errors,
          };
          learnerMazeCeilings.push(cEntry);
          allMazeCeilings.push(cEntry);
        }
        rows.push({
          learner: learner.label,
          title: actTitle,
          activity: actKind,
          date: s.date ? showDate(s.date) : 'No date',
          scoreText: scoreText,
          percent: pctVal,
          correct: s.summary ? (probe ? s.summary.correct : s.summary.firstTry) : null,
          total: s.summary ? s.summary.given : null,
          timeText: timeText,
          supports: sups,
          notes: rowNotes,
          flags: Array.isArray(s.flags) ? s.flags.slice() : [],
          mazeCeiling: s.mazeCeiling ? Object.assign({}, s.mazeCeiling) : null,
        });
      });

      var seriesList = (reader && typeof reader.learnerSeries === 'function' && model)
        ? reader.learnerSeries(learner, model)
        : [];
      var haveSeries = Object.create(null);
      seriesList.forEach(function (sr) { haveSeries[sr.key] = true; });
      paperList.forEach(function (p) {
        if (canonKey(p.learner) !== learner.key || haveSeries[p.measure]) return;
        haveSeries[p.measure] = true;
        seriesList.push({ key: p.measure, kind: 'paper', name: p.name, unitName: '', percent: false, points: [], dates: 0, formKey: '' });
      });

      var goals = [];
      var learnerAimlineRules = [];
      seriesList.forEach(function (sr) {
        var gv = mergedMapValue(state.goals, learner.key, sr.key);
        if (gv === undefined || gv === null) return;
        var gd = mergedMapValue(state.goalDates, learner.key, sr.key);
        goals.push({
          measure: sr.name,
          target: amountText(gv, sr),
          date: gd ? ('by ' + showDate(gd)) : '',
        });
        if (gd) {
          var aimPts = sr.kind === 'paper'
            ? paperFor(learner, sr).map(function (p) { return { date: p.date, value: Number(p.value) }; })
            : (sr.points || []);
          var evaluated = evaluateAimlineRules(aimPts, gv, gd, { lowerIsBetter: isLowerIsBetterSeries(sr) });
          if (evaluated) {
            var aimEntry = {
              learner: learner.label,
              measure: sr.name,
              goalText: 'Goal: ' + amountText(gv, sr) + ' by ' + showDate(gd),
              targetDate: gd,
              rules: evaluated,
            };
            learnerAimlineRules.push(aimEntry);
            allAimlineRules.push(aimEntry);
          }
        }
      });

      var learnerMathAnalysis = analyzeMathCheckErrors(learner.sessions || []);
      var hasLearnerMath = !!(learnerMathAnalysis && learnerMathAnalysis.hasMathChecks);

      var learnerPaper = paperList
        .filter(function (p) { return canonKey(p.learner) === learner.key; })
        .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; })
        .map(function (p) {
          return {
            name: p.name || 'Paper check',
            value: String(p.value),
            date: p.date ? showDate(p.date) : '',
            note: p.note || '',
          };
        });

      var missedItems = [];
      var missedSeen = Object.create(null);
      var checkMissed = (reader && typeof reader.checkMissedItems === 'function')
        ? reader.checkMissedItems(learner.sessions, 8)
        : [];
      checkMissed.forEach(function (row) {
        var k = 'c:' + row.item + '|' + row.check;
        if (missedSeen[k]) return;
        missedSeen[k] = true;
        missedItems.push({
          item: row.item + (row.check ? ' (' + row.check + ')' : ''),
          count: row.times,
          wrong: Array.isArray(row.answers) && row.answers.length ? row.answers.join('/') : '',
        });
      });
      var wrongList = (reader && typeof reader.wrongAnswers === 'function')
        ? reader.wrongAnswers(learner.sessions, 8)
        : [];
      wrongList.forEach(function (row) {
        var k = 'w:' + row.word + '|' + row.answer;
        if (missedSeen[k]) return;
        missedSeen[k] = true;
        missedItems.push({
          word: row.word,
          count: row.times,
          wrong: row.answer,
        });
      });

      var focusNotes = [];
      var learnerSupports = [];
      var learnerStrengths = [];
      if (followupKit && typeof followupKit.buildStudentProgressSummary === 'function') {
        var prog = followupKit.buildStudentProgressSummary(learner, model, {
          reader: reader,
          goals: state.goals,
          goalDates: state.goalDates,
          paper: paperList,
          canonKey: canonKey,
          today: today(),
          sample: state.sample,
        });
        if (prog && Array.isArray(prog.strengths)) {
          prog.strengths.forEach(function (st) {
            var line = typeof st === 'string' ? st : (st && (st.text || st.label || st.area || ''));
            if (line) learnerStrengths.push(String(line));
          });
        }
        if (prog && Array.isArray(prog.nextFocus)) {
          prog.nextFocus.forEach(function (nf) {
            if (nf && nf.area) focusNotes.push(nf.area + (nf.detail ? ': ' + nf.detail : ''));
          });
        }
        var udlInfo = prog && prog.udlSupports ? prog.udlSupports : null;
        if (udlInfo) {
          (udlInfo.choicePathways || []).forEach(function (cp) {
            learnerSupports.push('Choice pathway: ' + cp.label + ' (' + cp.sessions + ')');
          });
          (udlInfo.readingTools || []).forEach(function (rt) {
            learnerSupports.push(rt.label + ' (' + rt.sessions + ')');
          });
          (udlInfo.itemSupports || []).forEach(function (isup) {
            learnerSupports.push(isup.label + ' (' + isup.uses + ')');
          });
          if (udlInfo.untimedChecks > 0) learnerSupports.push('Untimed checks (' + udlInfo.untimedChecks + ')');
        }
      }

      // Surface Guided Math Pathway (Steps 1–20) milestone & next-step practice in individual/class .docx handouts
      var mpSessions = 0, mpMaxStep = 0, mpRight = 0, mpTotal = 0;
      (learner.sessions || []).forEach(function (s) {
        if (!s || typeof s !== 'object') return;
        var items = Array.isArray(s.items) ? s.items : [];
        var isMathPw = (s.domain === 'math' && s.mode !== 'check')
          || /math-pathway/i.test(String(s.packetId || ''))
          || items.some(function (it) {
            var a = String((it && it.activity) || '').toLowerCase();
            return a === 'guided_math_pathway' || a === 'math_pathway' || a === 'hs_rti_problem';
          });
        if (!isMathPw) return;
        mpSessions++;
        var stNum = Math.round(Number(s.pathwayStep || 0));
        if (!(stNum >= 1 && stNum <= 20)) {
          var smMatch = /step-(\d{1,2})\b/i.exec(String(s.packetId || '') + ' ' + String(s.title || ''));
          if (smMatch) stNum = Math.round(Number(smMatch[1]));
        }
        if (stNum >= 1 && stNum <= 20 && stNum > mpMaxStep) mpMaxStep = stNum;
        items.forEach(function (it) {
          if (!it || it.practice || it.scored === false || it.attempted === false) return;
          mpTotal++;
          if (it.correct && it.firstTry) mpRight++;
        });
      });
      if (mpSessions > 0) {
        var stepPhrase = mpMaxStep > 0 ? ('Step ' + mpMaxStep + ' of 20') : 'active pathway steps';
        var mpLine = 'Guided Math Pathway: ' + stepPhrase
          + (mpTotal > 0 ? (' (' + mpRight + ' of ' + mpTotal + ' first-try across ' + count(mpSessions, 'session') + ')') : (' (' + count(mpSessions, 'session') + ')')) + '.';
        if (learnerStrengths.indexOf(mpLine) < 0) learnerStrengths.push(mpLine);
        var mpNextStep = mpMaxStep > 0 ? ((mpTotal > 0 && mpRight < mpTotal) ? mpMaxStep : Math.min(20, mpMaxStep + 1)) : 1;
        var mpFocus = 'Guided Math Pathway next practice: Step ' + mpNextStep + ' of 20 with visual models and worked examples (informal classroom practice, not a diagnosis).';
        if (focusNotes.indexOf(mpFocus) < 0) focusNotes.push(mpFocus);
      }

      var mtssStudent = own(mtssByKey, learner.key)
        ? mtssByKey[learner.key]
        : (mtssByCode[String(learner.label || '').toLowerCase()] || null);
      var tierCode = mtssStudent
        ? (mtssStudent.suggestedTier === null || mtssStudent.suggestedTier === undefined ? 'unscored' : ('tier' + mtssStudent.suggestedTier))
        : (lastTierByKey[learner.key] || '');
      var tierLabel = tierCode && own(TIER_FILTER_LABELS, tierCode) ? TIER_FILTER_LABELS[tierCode] : '';
      var windowMovement = mtssStudent && mtssStudent.firstWindowTier != null && mtssStudent.latestWindowTier != null
        ? {
            movement: mtssStudent.movement,
            firstWindowTier: mtssStudent.firstWindowTier,
            latestWindowTier: mtssStudent.latestWindowTier,
            firstWindowDate: mtssStudent.firstWindowDate || '',
            latestWindowDate: mtssStudent.latestWindowDate || '',
          }
        : null;

      // 2026-12-07: the "Response to teaching" lines (one per taught sound, as on the card) and the saved adult
      // observation go into the Word report. Round 4: with each sound's before-and-after line and the help counts,
      // at most 40 lines for one student (it was 16), the disclaimer always the last of them.
      var teachingLines = teachingLinesFor(learner, TEACHING_LINES_MAX).slice(0, TEACHING_LINES_MAX);
      if (singleMode || missedItems.length || goals.length || learnerPaper.length || learnerSupports.length || learnerStrengths.length || focusNotes.length || tierLabel || learnerAimlineRules.length || hasLearnerMath || learnerMazeCeilings.length || windowMovement || teachingLines.length) {
        studentFocus.push({
          learner: learner.label,
          tier: tierLabel,
          teaching: teachingLines,
          strengths: learnerStrengths,
          missedItems: missedItems.slice(0, 12),
          goals: goals,
          aimlineRules: learnerAimlineRules,
          mathFluency: hasLearnerMath ? learnerMathAnalysis : null,
          mazeCeilings: learnerMazeCeilings,
          windowMovement: windowMovement,
          paperScores: learnerPaper,
          supports: learnerSupports,
          notes: focusNotes.join(' '),
        });
      }
    });

    // Include any paper scores whose student has no loaded session file (class report only).
    var orphanPaperByKey = Object.create(null);
    if (!singleMode) {
      paperList.forEach(function (p) {
        var ck = canonKey(p.learner);
        if (learnerKeySet[ck]) return;
        var label = labelFor(ck) || p.learner || 'Student';
        if (!orphanPaperByKey[ck]) orphanPaperByKey[ck] = { label: label, scores: [] };
        orphanPaperByKey[ck].scores.push(p);
        rows.push({
          learner: label,
          title: p.name || 'Paper check',
          activity: 'Paper score',
          date: p.date ? showDate(p.date) : 'No date',
          scoreText: String(p.value),
          timeText: '',
          supports: [],
          notes: p.note ? [p.note] : ['Paper score typed on this page'],
        });
      });
      Object.keys(orphanPaperByKey).forEach(function (ck) {
        var grp = orphanPaperByKey[ck];
        studentFocus.push({
          learner: grp.label,
          paperScores: grp.scores.map(function (p) {
            return { name: p.name || 'Paper check', value: String(p.value), date: p.date ? showDate(p.date) : '', note: p.note || '' };
          }),
        });
      });
    }

    var measures = [];
    if (singleMode) {
      var sList = (reader && typeof reader.learnerSeries === 'function' && model)
        ? reader.learnerSeries(onlyLearner, model)
        : [];
      sList.forEach(function (sr) {
        var scored = (sr.points || []).filter(function (pt) { return pt.value !== null && pt.value !== undefined; });
        var latest = scored[scored.length - 1];
        if (latest) {
          measures.push(sr.name + ': latest ' + amountText(latest.value, sr) + (latest.date ? ' (' + showDate(latest.date) + ')' : ''));
        }
      });
    } else if (model) {
      var midScoped = isFilteredGroup
        ? activeMiddles()
        : { list: Array.isArray(model.middles) ? model.middles : [], isFiltered: false };
      if (midScoped.list.length) {
        midScoped.list.forEach(function (mid) {
          measures.push({
            label: mid.label + (formText(mid.form) ? ', version ' + mid.form : ''),
            median: mid.median,
            unit: unitFor(mid.median, mid.unitName),
            count: mid.n,
            summary: mid.mazeNet ? ('Maze net median ' + mid.mazeNet.median) : '',
          });
        });
      } else {
        (model.checks || []).forEach(function (chk) {
          measures.push(chk.label + (chk.unitName ? ' (' + chk.unitName + ')' : ''));
        });
        (model.strands || []).forEach(function (st) {
          measures.push(st[1] + ' (practice)');
        });
      }
    }

    var totalStudents = learners.length + Object.keys(orphanPaperByKey).length;
    var span = '';
    if (singleMode) {
      var dated = (onlyLearner.sessions || []).filter(function (s) { return s.date; });
      span = dated.length ? dateRange(dated[0].date, onlyLearner.lastDate || dated[dated.length - 1].date) : '';
    } else if (isFilteredGroup) {
      span = learnerDateSpan(learners);
    } else {
      span = model ? dateRange(model.firstDate, model.lastDate) : '';
    }
    var reportTitle = singleMode
      ? ((state.sample ? 'Sample ' : '') + onlyLearner.label + ' \u2014 Student Progress & Conference Handout')
      : ((state.sample ? 'Sample ' : '') + (totalStudents === 1 && learners[0]
        ? (learners[0].label + ' \u2014 Progress Report')
        : 'Class & Student Progress Report'));

    var aggregateMath = analyzeMathCheckErrors(allIncludedSessions);
    var groupUdlSummary = summarizeGroupUdl(learners);
    var reportMtss = (!singleMode && isFilteredGroup && mtssPayload)
      ? (filterMtssPayloadForActiveGroup(mtssPayload).payload || mtssPayload)
      : mtssPayload;
    var mtssMovement = (!singleMode && reportMtss && reportMtss.movementSummary && reportMtss.movementSummary.multiWindow > 0)
      ? {
          movementSummary: reportMtss.movementSummary,
          students: (reportMtss.students || []).filter(function (st) {
            return st && (st.firstWindowTier != null && st.latestWindowTier != null || (st.movement && st.movement !== 'single_window'));
          }),
        }
      : null;

    var subtitleParts = [];
    if (state.sample) subtitleParts.push('Sample results with made-up code names and scores.');
    if (isFilteredGroup) {
      var filterBits = [];
      var tierLabel = String(state.groupTier || '').trim();
      var queryLabel = String(state.groupQuery || '').trim();
      if (tierLabel) filterBits.push(own(TIER_FILTER_LABELS, tierLabel) ? TIER_FILTER_LABELS[tierLabel] : tierLabel);
      if (queryLabel) filterBits.push('matching "' + queryLabel + '"');
      subtitleParts.push('Filtered group: ' + learners.length + ' of ' + allModelLearners.length + ' students' + (filterBits.length ? (' (' + filterBits.join(', ') + ')') : '') + '.');
    }

    return {
      title: reportTitle,
      subtitle: subtitleParts.join(' '),
      singleStudent: singleMode,
      studentName: singleMode ? onlyLearner.label : undefined,
      learner: singleMode ? onlyLearner.label : undefined,
      generatedDate: showDate(today()),
      dateRange: span,
      fontFamily: rOpts.fontFamily,
      pageSize: rOpts.pageSize,
      familyLang: rOpts.familyLang,
      bilingualLang: rOpts.bilingualLang,
      workedExamplesUsed: groupUdlSummary.workedExampleUses || 0,
      groupUdl: (!singleMode && groupUdlSummary.hasAny) ? groupUdlSummary : null,
      summary: {
        students: totalStudents,
        files: singleMode
          ? (onlyLearner.sessions ? onlyLearner.sessions.length : rows.length)
          : (isFilteredGroup ? allIncludedSessions.length : state.sessions.length),
        averages: averagesOf(avgOrder.map(function (key) { return avgKinds[key]; }), singleMode),
        noScore: noScoreCount,
        paperCount: paperList.length,
        dateRange: span,
        measures: measures,
      },
      rows: rows,
      studentFocus: studentFocus,
      aimlineRules: allAimlineRules,
      mtssMovement: mtssMovement,
      mathFluency: aggregateMath && aggregateMath.hasMathChecks ? aggregateMath : null,
      mazeCeilings: allMazeCeilings,
      notesPrompt: true,
      notesLines: 5,
      credits: [HONEST],
    };
  }
  function exportProgressDocx(exportOpts) {
    var eo = readReportExportOptions(exportOpts);
    var hasSessions = !!(model && Array.isArray(model.learners) && model.learners.length > 0);
    var hasPaper = Array.isArray(state.paper) && state.paper.length > 0;
    if (!hasSessions && !hasPaper) {
      var emptyMsg = 'Load student results or add a paper score first to download a Word progress report.';
      setText('take-said', emptyMsg);
      say(emptyMsg);
      return Promise.resolve('');
    }
    if (activeFilterZeroMatch()) {
      var noneMsg = 'No students match the current filter. Clear or adjust the filter to download.';
      setText('take-said', noneMsg);
      say(noneMsg);
      return Promise.resolve('');
    }
    var btn = $('export-docx');
    if (btn) btn.disabled = true;
    var waitMsg = 'Preparing Word progress report (.docx)...';
    setText('take-said', waitMsg);
    say(waitMsg);
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip) {
        var failMsg = 'Could not load the Word report builder. Load the page again.';
        setText('take-said', failMsg);
        say(failMsg);
        return '';
      }
      var reportModel = buildProgressReportModel(null, eo);
      var fname = (state.sample ? 'sample-' : '') + 'progress-report__' + today() + '.docx';
      var res = docxLib.buildProgressReportDocx(reportModel, {
        zip: window.AlloPacketZip,
        filename: fname,
        fontFamily: eo.fontFamily,
        pageSize: eo.pageSize,
        familyLang: eo.familyLang,
        bilingualLang: eo.bilingualLang,
      });
      if (docxLib.downloadDocx(res, window, doc)) {
        var shownGroup = filteredLearners();
        var hasSubFilter = !!(String(state.groupQuery || '').trim() || String(state.groupTier || '').trim());
        var isFilteredGroup = !!(hasSubFilter && model && Array.isArray(model.learners) && shownGroup.length > 0 && shownGroup.length < model.learners.length);
        var okMsg = isFilteredGroup
          ? ('Saved ' + res.filename + ': ' + count(reportModel.rows.length, 'row') + ' across ' + shownGroup.length + ' of ' + model.learners.length + ' filtered students.')
          : ('Saved ' + res.filename + ': ' + count(reportModel.rows.length, 'row') + ' across ' + count(reportModel.summary.students, 'student') + '.');
        setText('take-said', okMsg);
        say(okMsg);
        return res.filename;
      }
      var dlFail = 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.';
      setText('take-said', dlFail);
      say(dlFail);
      return '';
    }).catch(function () {
      var errMsg = 'Could not create the Word progress report.';
      setText('take-said', errMsg);
      say(errMsg);
      return '';
    }).then(function (out) {
      if (btn) btn.disabled = false;
      return out;
    });
  }
  function exportStudentConferenceDocx(exportOpts) {
    var eo = readReportExportOptions(exportOpts);
    var learner = learnerNamed(state.learner);
    if (!learner) {
      var emptyMsg = 'Select a student with results first to download a student conference handout.';
      setText('take-said', emptyMsg);
      say(emptyMsg);
      return Promise.resolve('');
    }
    var btn = $('export-student-docx');
    if (btn) btn.disabled = true;
    var waitMsg = 'Preparing conference handout for ' + learner.label + ' (.docx)...';
    setText('take-said', waitMsg);
    say(waitMsg);
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip) {
        var failMsg = 'Could not load the Word conference handout builder. Load the page again.';
        setText('take-said', failMsg);
        say(failMsg);
        return '';
      }
      var studentModel = buildProgressReportModel(learner, eo);
      var res = docxLib.buildProgressReportDocx(studentModel, {
        zip: window.AlloPacketZip,
        singleStudent: true,
        fontFamily: eo.fontFamily,
        pageSize: eo.pageSize,
        familyLang: eo.familyLang,
        bilingualLang: eo.bilingualLang,
      });
      if (docxLib.downloadDocx(res, window, doc)) {
        var okMsg = 'Saved ' + res.filename + ' for ' + learner.label + ' (' + count(studentModel.rows.length, 'result') + ').';
        setText('take-said', okMsg);
        say(okMsg);
        return res.filename;
      }
      var dlFail = 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.';
      setText('take-said', dlFail);
      say(dlFail);
      return '';
    }).catch(function () {
      var errMsg = 'Could not create the student conference handout.';
      setText('take-said', errMsg);
      say(errMsg);
      return '';
    }).then(function (out) {
      if (btn) btn.disabled = !learnerNamed(state.learner);
      return out;
    });
  }
  function safeConferenceSlug(label, fallbackIdx) {
    var s = String(label || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    return s || ('student-' + String(fallbackIdx || 1));
  }
  function saveZipBlob(name, parts) {
    var sh = _studioHelpers();
    if (sh && typeof sh.downloadBlob === 'function') {
      var zipBlob = null;
      try { zipBlob = new Blob(parts, { type: 'application/zip' }); } catch (_) { zipBlob = null; }
      if (zipBlob && sh.downloadBlob(doc, window, name, zipBlob, 'application/zip')) return true;
      setText('take-said', 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.');
      return false;
    }
    var url = '';
    try { url = URL.createObjectURL(new Blob(parts, { type: 'application/zip' })); } catch (_) { url = ''; }
    if (!url) { setText('take-said', 'This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.'); return false; }
    var link = doc.createElement('a');
    link.href = url;
    link.download = name;
    link.hidden = true;
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) { /* already gone */ } }, 15000);
    return true;
  }
  function exportAllStudentConferenceZip(exportOpts) {
    if (activeFilterZeroMatch()) {
      var noneMsg = 'No students match the current filter. Clear or adjust the filter to download.';
      setText('take-said', noneMsg);
      say(noneMsg);
      return Promise.resolve('');
    }
    var eo = readReportExportOptions(exportOpts);
    var allLearners = model && Array.isArray(model.learners) ? model.learners : [];
    var shownGroup = filteredLearners();
    var isFilteredGroup = shownGroup.length > 0 && shownGroup.length < allLearners.length;
    var rawLearners = isFilteredGroup ? shownGroup : allLearners;
    var seenKeys = Object.create(null);
    var learners = [];
    rawLearners.forEach(function (learner) {
      if (!learner) return;
      var k = String(learner.key || learner.label || '');
      if (!k || seenKeys[k]) return;
      seenKeys[k] = true;
      learners.push(learner);
    });
    if (!learners.length) {
      var emptyMsg = 'Load student results first to download all student conference handouts.';
      setText('take-said', emptyMsg);
      say(emptyMsg);
      return Promise.resolve('');
    }
    var btn = $('export-all-student-docx');
    if (btn) btn.disabled = true;
    var waitMsg = 'Preparing ' + count(learners.length, 'student conference handout') + ' (.zip)...';
    setText('take-said', waitMsg);
    say(waitMsg);
    return ensureDocxTools().then(function (docxLib) {
      if (!docxLib || !window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
        var failMsg = 'Could not load the conference handout pack builder. Load the page again.';
        setText('take-said', failMsg);
        say(failMsg);
        return '';
      }
      var zip = window.AlloPacketZip.create();
      var enc = typeof window.TextEncoder === 'function' ? new window.TextEncoder() : null;
      var entries = [];
      learners.forEach(function (learner, idx) {
        var studentModel = buildProgressReportModel(learner, eo);
        var entryName = two(idx + 1) + '-' + safeConferenceSlug(learner.label, idx + 1) + '-conference.docx';
        var res = docxLib.buildProgressReportDocx(studentModel, {
          zip: window.AlloPacketZip,
          singleStudent: true,
          filename: entryName,
          fontFamily: eo.fontFamily,
          pageSize: eo.pageSize,
          familyLang: eo.familyLang,
          bilingualLang: eo.bilingualLang,
        });
        if (res && res.bytes) {
          zip.add(entryName, res.bytes);
          entries.push(entryName);
        }
      });
      if (!entries.length) {
        var noneMsg = 'Could not build any student conference handouts.';
        setText('take-said', noneMsg);
        say(noneMsg);
        return '';
      }
      var FAMILY_LANG_NAMES = {
        en: 'English (en)', es: 'Spanish (es)', fr: 'French (fr)', zh: 'Chinese (zh)', ar: 'Arabic (ar)',
        vi: 'Vietnamese (vi)', pt: 'Portuguese (pt)', so: 'Somali (so)',
        ht: 'Haitian Creole (ht)', sw: 'Swahili (sw)', fa: 'Farsi / Dari (fa)',
        ln: 'Lingala (ln)', rw: 'Kinyarwanda (rw)', rn: 'Kirundi (rn)', ps: 'Pashto (ps)',
        uk: 'Ukrainian (uk)', ru: 'Russian (ru)', hi: 'Hindi (hi)', bn: 'Bengali (bn)',
        ur: 'Urdu (ur)', ne: 'Nepali (ne)', ko: 'Korean (ko)', tl: 'Tagalog (tl)',
      };
      var familyLangLabel = eo.familyLang ? (FAMILY_LANG_NAMES[eo.familyLang] || eo.familyLang) : 'English only';
      var prod = productName();
      var studentsScopeLine = isFilteredGroup
        ? ('Students included: ' + entries.length + ' of ' + allLearners.length + ' (filtered subgroup)')
        : ('Students included: ' + entries.length);
      var readmeLines = [
        (prod ? prod + ' \u2014 ' : '') + 'Student Conference Handouts Class Pack',
        'Generated: ' + showDate(today()) + ' (' + today() + ')',
        studentsScopeLine,
        'Print font: ' + eo.fontFamily,
        'Page size: ' + (eo.pageSize === 'a4' ? 'A4' : 'US Letter'),
        'Family summary language: ' + familyLangLabel,
        '',
        'Included files:',
      ].concat(entries.map(function (name) { return '- ' + name; }), ['', HONEST, '']);
      var readmeText = readmeLines.join('\r\n');
      zip.add('00-README.txt', enc ? enc.encode(readmeText) : readmeText);
      var parts = zip.finish();
      var zname = 'conference-handouts__' + today() + '.zip';
      if (saveZipBlob(zname, parts)) {
        var okMsg = isFilteredGroup
          ? ('Saved ' + entries.length + ' of ' + allLearners.length + ' filtered student conference handout' + (entries.length === 1 ? '' : 's') + ' (.zip).')
          : ('Saved ' + entries.length + ' student conference handout' + (entries.length === 1 ? '' : 's') + ' (.zip).');
        setText('take-said', okMsg);
        say(okMsg);
        return zname;
      }
      return '';
    }).catch(function () {
      var errMsg = 'Could not create the student conference handouts .zip.';
      setText('take-said', errMsg);
      say(errMsg);
      return '';
    }).then(function (out) {
      if (btn) btn.disabled = !(model && Array.isArray(model.learners) && model.learners.length > 0);
      return out;
    });
  }
  function buildFamilyNoteForLearner(learner, summary) {
    var langCode = String(($('f-report-lang') && $('f-report-lang').value) || '').trim().toLowerCase();
    var pack = langCode && Object.prototype.hasOwnProperty.call(REPORT_FAMILY_PREVIEW, langCode) ? REPORT_FAMILY_PREVIEW[langCode] : null;
    if (!pack) return null;
    var udl = (summary && summary.udlSupports)
      || (learner && followupKit && typeof followupKit.analyzeUdlSupports === 'function' ? followupKit.analyzeUdlSupports(learner.sessions || []) : null);
    var seen = Object.create(null);
    var labels = [];
    var hasWorkedExample = false;
    var pushUnique = function (txt) {
      var clean = String(txt || '').trim();
      if (!clean) return;
      if (/worked\s*example/i.test(clean)) hasWorkedExample = true;
      var k = clean.toLowerCase();
      if (seen[k]) return;
      seen[k] = true;
      labels.push(clean);
    };
    if (udl) {
      (udl.itemSupports || []).forEach(function (it) {
        if (it && /^(?:workedexample|worked_example)$/i.test(String(it.key || '')) && Number(it.uses) > 0) hasWorkedExample = true;
        if (it && it.label) pushUnique(it.label + (it.uses ? ' (' + it.uses + ')' : ''));
      });
      (udl.readingTools || []).forEach(function (rt) {
        if (rt && rt.label) pushUnique(rt.label + (rt.sessions ? ' (' + rt.sessions + ')' : ''));
      });
      (udl.choicePathways || []).forEach(function (cp) {
        if (cp && cp.label) pushUnique('Choice pathway: ' + cp.label);
      });
    }
    return {
      lang: langCode,
      dir: pack.dir,
      heading: pack.heading,
      aboutLabel: pack.aboutLabel,
      aboutText: pack.aboutText,
      celebrateText: pack.celebrateText,
      supportsLabel: pack.supportsLabel || '',
      workedExampleNote: pack.workedExampleNote || '',
      supportLabels: labels.slice(0, 5),
      hasWorkedExample: hasWorkedExample,
    };
  }
  function buildProgressSummaryNode(learner) {
    if (!learner || !model || !followupKit || typeof followupKit.buildStudentProgressSummary !== 'function' || typeof followupKit.renderProgressSummaryCard !== 'function') return null;
    var summary = followupKit.buildStudentProgressSummary(learner, model, {
      reader: reader,
      goals: state.goals,
      goalDates: state.goalDates,
      paper: state.paper,
      canonKey: canonKey,
      today: today(),
      sample: state.sample,
    });
    return followupKit.renderProgressSummaryCard(doc, summary, {
      onPrint: printProgressSummary,
      familyNote: buildFamilyNoteForLearner(learner, summary),
    });
  }
  function refreshProgressSummary() {
    if (state.view !== 'learner') return;
    var existing = $('student-progress-summary');
    var learner = learnerNamed(state.learner);
    if (!existing || !existing.parentNode || !learner) return;
    var wasOpen = !!($('progress-sheet-fold') && $('progress-sheet-fold').open);
    var nextNode = buildProgressSummaryNode(learner);
    if (!nextNode) return;
    existing.parentNode.replaceChild(nextNode, existing);
    var nextFold = $('progress-sheet-fold');
    if (nextFold && wasOpen) nextFold.open = true;
  }
  function studentSummaryText(learner) {
    var lines = [];
    var first = learner.sessions.filter(function (s) { return s.date; })[0];
    var range = first ? dateRange(first.date, learner.lastDate) : '';
    lines.push('Student: ' + learner.label);
    if (learner.labels.length > 1) {
      lines.push('Also written in files as: ' + learner.labels.filter(function (l) { return l !== learner.label; }).join(', '));
    }
    lines.push('Results: ' + count(learner.count, 'result') + (range ? ', ' + range : '') + '.');
    lines.push('Prepared: ' + showDate(today()) + '.');
    if (state.sample) lines.push('Note: Sample results with made-up code names and scores.');

    var seriesList = reader.learnerSeries(learner, model);
    var have = Object.create(null);
    seriesList.forEach(function (series) { have[series.key] = true; });
    state.paper.forEach(function (p) {
      if (canonKey(p.learner) !== learner.key || have[p.measure]) return;
      have[p.measure] = true;
      seriesList.push({ key: p.measure, kind: 'paper', name: p.name, unitName: '', percent: false, points: [], dates: 0, formKey: '' });
    });

    var checks = seriesList.filter(function (s) { return s.kind === 'check' || s.kind === 'paper'; });
    var strands = seriesList.filter(function (s) { return s.kind !== 'check' && s.kind !== 'paper'; });

    function pushSeriesLines(series) {
      var scored = series.points.filter(function (p) { return p.value !== null; });
      var latest = scored[scored.length - 1];
      var paper = paperFor(learner, series);
      var scoresHere = series.kind === 'paper' ? paper : series.points;
      var goalVal = mergedMapValue(state.goals, learner.key, series.key);
      var goal = goalVal === undefined ? null : goalVal;
      var goalDateVal = mergedMapValue(state.goalDates, learner.key, series.key);
      var goalDate = goalDateVal === undefined ? '' : goalDateVal;
      var aim = aimOf(scoresHere, goal, goalDate);
      var growth = growthPerWeek(scoresHere);
      var head = '- ' + series.name + ': ';
      if (latest) {
        head += 'latest ' + amountText(latest.value, series) + ' on ' + showDate(latest.date);
        if (latest.session && latest.session.mazeNet) head += ', Maze net ' + latest.session.mazeNet.net;
        if (scored.length > 1) head += ' (' + count(scored.length, 'scored result') + ')';
        head += '.';
      } else if (series.kind === 'paper') {
        head += 'paper scores only (no results file has this check).';
      } else {
        head += 'no score yet.';
      }
      lines.push(head);
      var mid = series.formKey ? model.middles.filter(function (row) { return row.key === series.formKey; })[0] : null;
      if (mid) {
        lines.push('  Middle of this group on ' + (formText(mid.form) ? 'version ' + mid.form : 'this set') + ' (n = ' + mid.n + '): ' + mid.median + '. '
          + (mid.q1 !== null ? 'Middle half: ' + mid.q1 + ' to ' + mid.q3 + '.' : 'Lowest ' + mid.min + ', highest ' + mid.max + '.'));
      }
      if (goal !== null) {
        lines.push('  ' + GOAL_NOTE + ': ' + amountText(goal, series) + (goalDate ? ', by ' + showDate(goalDate) : '') + '.');
      }
      if (aim && !aim.bad) {
        lines.push('  ' + aimText(aim, series));
        var rules = evaluateAimlineRules(scoresHere, goal, goalDate, { lowerIsBetter: isLowerIsBetterSeries(series) });
        if (rules) {
          lines.push('  RTI aim-line check (' + rules.disclaimer + '): '
            + [rules.four_point, rules.median_3, rules.trend_line].map(function (r) {
              return r.label + ' — ' + (own(RTI_ALERT_LABELS, r.alert) ? RTI_ALERT_LABELS[r.alert] : r.alert);
            }).join('; ') + '.');
        }
      }
      if (growth.slope !== null) {
        lines.push('  Growth per week (6 or more scores): ' + perWeekText(growth.slope, series) + ' (rough guide across ' + count(growth.n, 'score') + ').');
      } else if (growth.n >= 2) {
        lines.push('  Growth per week is shown from 6 scores on (' + growth.n + ' so far).');
      }
      if (paper.length) {
        lines.push('  Paper scores (kept apart from file scores): ' + paper.map(function (p) {
          return showDate(p.date) + ': ' + amountText(p.value, series) + (p.note ? ' (' + p.note + ')' : '');
        }).join('; ') + '.');
      }
    }

    if (checks.length) {
      lines.push('');
      lines.push('Checks:');
      checks.forEach(pushSeriesLines);
    }
    if (strands.length) {
      lines.push('');
      lines.push('Practice strands:');
      strands.forEach(pushSeriesLines);
    }

    var toolSeen = Object.create(null), toolsUsed = [], untimedCount = 0;
    learner.sessions.forEach(function (s) {
      if (s.score && Array.isArray(s.score.tools)) {
        s.score.tools.forEach(function (t) {
          var label = own(TOOL_NAMES, t) ? TOOL_NAMES[t] : String(t);
          if (label && !toolSeen[label]) { toolSeen[label] = true; toolsUsed.push(label); }
        });
      }
      if (Array.isArray(s.flags) && s.flags.indexOf('untimed') >= 0) untimedCount++;
    });
    var udlInfo = (followupKit && typeof followupKit.analyzeUdlSupports === 'function')
      ? followupKit.analyzeUdlSupports(learner.sessions)
      : null;
    var choicePaths = udlInfo && Array.isArray(udlInfo.choicePathways) ? udlInfo.choicePathways : [];
    var itemSups = udlInfo && Array.isArray(udlInfo.itemSupports) ? udlInfo.itemSupports : [];
    if (choicePaths.length || toolsUsed.length || itemSups.length || untimedCount) {
      lines.push('');
      if (choicePaths.length) {
        lines.push('UDL Choice Board pathways: ' + choicePaths.map(function (p) {
          return p.label + ' (' + count(p.sessions, 'session') + ')';
        }).join(', ') + (udlInfo && udlInfo.pathwaySwitchSessions > 0 ? '; switched pathway in ' + count(udlInfo.pathwaySwitchSessions, 'session') : '') + '.');
      }
      if (toolsUsed.length) lines.push('Reading tools used: ' + toolsUsed.join(', ') + '.');
      if (itemSups.length) {
        lines.push('Activity supports used: ' + itemSups.map(function (it) {
          return it.label + ' (' + count(it.items, 'item') + ')';
        }).join(', ') + '.');
      }
      if (untimedCount) lines.push('Untimed check accommodation recorded on ' + count(untimedCount, 'check') + ' (kept apart from timed scores).');
    }

    var checkMissed = typeof reader.checkMissedItems === 'function' ? reader.checkMissedItems(learner.sessions, 8) : [];
    var wrong = reader.wrongAnswers(learner.sessions, 8);
    if (checkMissed.length || wrong.length) {
      lines.push('');
      if (checkMissed.length) {
        lines.push('Top missed items on checks: ' + checkMissed.map(function (row) {
          return row.item + ' (' + row.check + (row.answers.length ? ', answered ' + row.answers.join('/') : '') + ', ' + count(row.times, 'time') + ')';
        }).join('; ') + '.');
      }
      if (wrong.length) {
        lines.push('Most frequent wrong answers in practice: ' + wrong.map(function (row) {
          return row.word + ' (answered ' + row.answer + ', ' + count(row.times, 'time') + ')';
        }).join('; ') + '.');
      }
    }

    var summaryFlags = [];
    var pushSummaryFlag = function (code) {
      if (!code || QUIET[code]) return;
      var txt = own(NOTES, code) ? NOTES[code] : '';
      if (txt && summaryFlags.indexOf(txt) < 0) summaryFlags.push(txt);
    };
    (learner.sessions || []).forEach(function (s) {
      if (!s) return;
      if (Array.isArray(s.flags)) s.flags.forEach(pushSummaryFlag);
      if (s.score && Array.isArray(s.score.flags)) s.score.flags.forEach(pushSummaryFlag);
    });
    if (summaryFlags.length) {
      lines.push('');
      lines.push('Check notes / flags: ' + summaryFlags.slice(0, 5).join('; ') + '.');
    }

    var langCode = String(($('f-report-lang') && $('f-report-lang').value) || '').trim().toLowerCase();
    var famPack = langCode && Object.prototype.hasOwnProperty.call(REPORT_FAMILY_PREVIEW, langCode) ? REPORT_FAMILY_PREVIEW[langCode] : null;
    if (famPack) {
      lines.push('');
      lines.push(famPack.heading);
      lines.push(famPack.aboutLabel + famPack.aboutText);
      lines.push(famPack.celebrateText);
      if (famPack.supportsLabel) {
        var famSeen = Object.create(null);
        var famSupLabels = [];
        var hasFamWorkedEx = false;
        var pushFamSup = function (txt) {
          var clean = String(txt || '').trim();
          if (!clean) return;
          if (/worked\s*example/i.test(clean)) hasFamWorkedEx = true;
          var k = clean.toLowerCase();
          if (famSeen[k]) return;
          famSeen[k] = true;
          famSupLabels.push(clean);
        };
        itemSups.forEach(function (it) {
          if (it && /^(?:workedexample|worked_example)$/i.test(String(it.key || '')) && Number(it.uses) > 0) hasFamWorkedEx = true;
          if (it && it.label) pushFamSup(it.label + (it.uses ? ' (' + it.uses + ')' : ''));
        });
        toolsUsed.forEach(pushFamSup);
        choicePaths.forEach(function (cp) {
          if (cp && cp.label) pushFamSup('Choice pathway: ' + cp.label);
        });
        if (hasFamWorkedEx || famSupLabels.length) {
          var famSupBits = [];
          if (hasFamWorkedEx && famPack.workedExampleNote) famSupBits.push(famPack.workedExampleNote);
          if (famSupLabels.length) famSupBits.push(famSupLabels.slice(0, 5).join(', '));
          lines.push(famPack.supportsLabel + famSupBits.join(' \u00b7 '));
        }
      }
    }

    lines.push('');
    lines.push(HONEST);
    return lines.join('\n');
  }
  function copyStudentSummary() {
    var learner = learnerNamed(state.learner);
    if (!learner) return;
    var text = studentSummaryText(learner);
    var box = $('copy-summary-box');
    var manual = function () {
      if (box) {
        box.textContent = '';
        var area = el('textarea', 'copy-summary-box');
        area.readOnly = true;
        area.rows = 10;
        area.setAttribute('aria-label', 'Plain-text summary for ' + learner.label);
        area.value = text;
        box.appendChild(area);
        box.hidden = false;
        area.focus();
        area.select();
      }
      var msg = 'This browser did not let the page copy. Select all of the text below and copy it.';
      setText('take-said', msg);
      say(msg);
    };
    var onSummaryCopied = function () {
      hideSummaryBox();
      var msg = 'Copied a plain-text summary for ' + learner.label + '.';
      setText('take-said', msg);
      say(msg);
    };
    var execFallback = function () {
      var prevFocus = document && document.activeElement;
      var ta = null;
      var ok = false;
      try {
        if (document && document.body && typeof document.execCommand === 'function') {
          ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.focus(); ta.select();
          ok = document.execCommand('copy');
        }
      } catch (_) {
      } finally {
        if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
        try { if (prevFocus && prevFocus !== document.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
      }
      if (ok) { onSummaryCopied(); return; }
      manual();
    };
    try {
      window.navigator.clipboard.writeText(text).then(onSummaryCopied, execFallback);
    } catch (_) { execFallback(); }
  }
  var restoreOnePagePrint = null;
  function clearOnePagePrint() {
    if (typeof restoreOnePagePrint === 'function') {
      var fn = restoreOnePagePrint;
      restoreOnePagePrint = null;
      fn();
    } else {
      doc.body.classList.remove('print-one-page-summary');
      doc.body.classList.remove('print-mtss-huddle');
    }
  }
  function isCanvasHost() {
    try {
      if (window._isCanvasEnv) return true;
      var h = String((window.location && window.location.hostname) || '').toLowerCase();
      return /(^|\.)usercontent\.goog$/.test(h) || /\.googleusercontent\.com$/.test(h);
    } catch (_) { return false; }
  }
  function downloadPrintableSnapshot(filenameBase, titleText) {
    try {
      var scopeEl = null;
      if (doc.body && doc.body.classList.contains('print-one-page-summary')) scopeEl = $('student-progress-summary');
      else if (doc.body && doc.body.classList.contains('print-mtss-huddle')) scopeEl = $('group-mtss-host');
      if (!scopeEl) scopeEl = doc.querySelector('#view-learner:not([hidden]), #view-group:not([hidden]), #view-check:not([hidden])') || doc.querySelector('main') || doc.body;
      var esc = _escHtml;
      var bodyText = '';
      if (scopeEl) {
        var clone = scopeEl.cloneNode(true);
        Array.prototype.forEach.call(clone.querySelectorAll('[hidden], .no-print, .modifiability-fold, button'), function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
        bodyText = String(clone.innerText || clone.textContent || '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
      }
      var html = '<!doctype html><html lang="' + esc((doc.documentElement && doc.documentElement.lang) || 'en') + '"' + printableCvdAttrs(cvdOn) + '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">'
        + '<meta name="referrer" content="no-referrer">'
        + '<title>' + esc(titleText || 'Results Report') + '</title>'
        + '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,sans-serif;max-width:860px;margin:24px auto;padding:0 16px;color:#0f172a;background:#fff;line-height:1.5}pre{white-space:pre-wrap;font:inherit}' + printableA11yCss(cvdOn) + '@media (forced-colors:active){body{background:Canvas;color:CanvasText}}@media print{body{margin:0;padding:0;color:#000;background:#fff}h1{color:#000}}</style>'
        + '</head><body><main><h1>' + esc(titleText || 'Results Report') + '</h1><pre>' + esc(bodyText) + '</pre></main></body></html>';
      var sh = _studioHelpers();
      if (sh && typeof sh.downloadBlob === 'function') {
        return sh.downloadBlob(doc, window, (filenameBase || 'packets-report') + '.html', html, 'text/html;charset=utf-8', { revokeMs: 15000 });
      }
      var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = doc.createElement('a');
      a.href = url;
      a.download = (filenameBase || 'packets-report') + '.html';
      var okDl = false;
      try {
        doc.body.appendChild(a);
        a.click();
        okDl = true;
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, okDl ? 15000 : 0);
      }
      return true;
    } catch (_) { return false; }
  }
  function triggerSafePrint(filenameBase, titleText, onDone) {
    var finished = false;
    var timer = null;
    var mq = null;
    var onMq = null;
    var finish = function () {
      if (finished) return;
      finished = true;
      if (timer) { window.clearTimeout(timer); timer = null; }
      try { window.removeEventListener('afterprint', finish); } catch (_) {}
      try { if (mq && onMq) { if (mq.removeEventListener) mq.removeEventListener('change', onMq); else if (mq.removeListener) mq.removeListener(onMq); } } catch (_) {}
      if (typeof onDone === 'function') { try { onDone(); } catch (_) {} }
    };
    if (isCanvasHost() || typeof window.print !== 'function') {
      downloadPrintableSnapshot(filenameBase, titleText);
      finish();
      return finish;
    }
    window.addEventListener('afterprint', finish);
    try {
      if (typeof window.matchMedia === 'function') {
        mq = window.matchMedia('print');
        onMq = function (ev) { if (!ev.matches) finish(); };
        if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
      }
    } catch (_) {}
    timer = window.setTimeout(finish, 60000);
    try {
      window.print();
    } catch (_) {
      downloadPrintableSnapshot(filenameBase, titleText);
      finish();
    }
    return finish;
  }
  function printView(view) {
    if (!model || !model.learners.length) return;
    clearOnePagePrint();
    state.view = view;
    drawView();
    triggerSafePrint('packets-' + String(view || 'report'), 'Results Report');
  }
  function printProgressSummary() {
    if (!model || !model.learners.length) return;
    clearOnePagePrint();
    if (state.view !== 'learner') {
      state.view = 'learner';
      drawView();
    }
    var fold = $('progress-sheet-fold');
    var wasOpen = !!(fold && fold.open);
    if (fold) fold.open = true;
    setPrintHead();
    doc.body.classList.add('print-one-page-summary');
    var donePrint = false;
    var restore = function () {
      if (donePrint) return;
      donePrint = true;
      if (restoreOnePagePrint === restore) restoreOnePagePrint = null;
      doc.body.classList.remove('print-one-page-summary');
      if (fold && !wasOpen) fold.open = false;
    };
    restoreOnePagePrint = restore;
    triggerSafePrint('packets-progress-summary', 'Learner Progress Summary', restore);
  }
  function printMtssHuddle() {
    if (!model || !model.learners.length) return;
    clearOnePagePrint();
    if (state.view !== 'group') {
      state.view = 'group';
      drawView();
    }
    var fold = $('group-mtss-fold');
    var wasOpen = !!(fold && fold.open);
    if (fold) fold.open = true;
    setPrintHead();
    doc.body.classList.add('print-mtss-huddle');
    var donePrint = false;
    var restore = function () {
      if (donePrint) return;
      donePrint = true;
      if (restoreOnePagePrint === restore) restoreOnePagePrint = null;
      doc.body.classList.remove('print-mtss-huddle');
      if (fold && !wasOpen) fold.open = false;
    };
    restoreOnePagePrint = restore;
    triggerSafePrint('packets-mtss-huddle', 'MTSS Huddle Summary', restore);
  }
  var clearFolderWatchRef = null;
  function startOver(onExit) {
    if (busy && onExit !== true) { say('Finish reading or cancel the current file before clearing the page.'); return; }
    endPrivateSession();
    clearOnePagePrint();
    if (typeof clearFolderWatchRef === 'function') clearFolderWatchRef();
    resetReturns();
    if ($('class-returns')) $('class-returns').open = false;
    if (onExit !== true && lastBrowserCopy && !forgetStored(false)) {
      browserNotice('The original copy could not be removed or was changed in another tab. Check it before sharing this device.', false, true);
    } else if (!lastBrowserCopy && !unreadableCopy) browserNotice('');
    state = fresh();
    model = null;
    modFoldOpenKey = '';
    l1LensPicks = Object.create(null);
    unsavedEdits = false;
    lastRemoved = null;
    redraws = [];
    nudge = 'none';
    browserSaveFailed = false;
    endNudge();
    drawUndo();
    hideSummaryBox();
    if ($('group-filter')) $('group-filter').remove();
    if ($('results-learner-filter-bar')) $('results-learner-filter-bar').remove();
    if ($('group-tier-bar')) $('group-tier-bar').remove();
    if ($('group-pathway-checkins')) $('group-pathway-checkins').remove();
    if ($('code-name-dup-note')) $('code-name-dup-note').remove();
    syncGroupTab('overview');
    lastTierByKey = Object.create(null);
    if ($('group-mtss-host')) { $('group-mtss-host').textContent = ''; $('group-mtss-host').hidden = true; }
    if ($('group-udl')) { $('group-udl').textContent = ''; $('group-udl').hidden = true; }
    if ($('group-copy-bar')) { $('group-copy-bar')._latestMtss = null; $('group-copy-bar').hidden = true; }
    ['group-table', 'middles', 'group-missed', 'group-adaptive-skills', 'group-help-needed', 'group-followup', 'learner-body', 'check-body'].forEach(function (cid) {
      var node = $(cid);
      if (node) { node.textContent = ''; }
    });
    $('files').value = '';
    syncWorkspaceHandoffBtn();
    go('empty', false);
    syncLearnerControls();
    ['pick-learner', 'results-line', 'check-line', 'copy-summary-box', 'results-verify-said', 'results-vault-message'].forEach(function (id) {
      if ($(id)) $(id).textContent = '';
    });
    drawKeep('');
    setText('take-said', '');
    say('The page is clear.');
    if (onExit !== true) $('choose').focus();
  }

  // ---------------------------------------------------------------------------
  // Wiring
  // ---------------------------------------------------------------------------
  function hasFiles(event) {
    var types = event.dataTransfer && event.dataTransfer.types;
    return !!types && Array.prototype.indexOf.call(types, 'Files') >= 0;
  }
  function start() {
    if (!reader) {
      setText('drop-title', 'The page could not load all of its parts');
      setText('drop-sub', 'Check the connection, then load the page again.');
      $('choose').hidden = true;
      $('samples').hidden = true;
      return;
    }
    setupReturns();
    var pickFiles = function () { $('files').click(); };
    $('choose').addEventListener('click', pickFiles);
    $('add-more').addEventListener('click', pickFiles);
    $('check-more').addEventListener('click', pickFiles);
    var dropGoInit = $('choose') && $('choose').parentElement;
    if (dropGoInit && !$('load-sample-class-btn')) {
      var sampleClassBtn = el('button', 'btn btn-sample-heatmap', 'Try 1-Click Sample Class Heatmap');
      sampleClassBtn.type = 'button';
      sampleClassBtn.id = 'load-sample-class-btn';
      sampleClassBtn.addEventListener('click', loadSampleClassHeatmap);
      dropGoInit.appendChild(doc.createTextNode(' '));
      dropGoInit.appendChild(sampleClassBtn);
    }
    ensureSrStatus();
    var resultsTools = doc.querySelector('.results-tools');
    if (!$('results-cvd-toggle')) {
      var cvdBtn = button('btn btn-small', cvdOn ? 'Colorblind palette: On' : 'Colorblind palette');
      cvdBtn.id = 'results-cvd-toggle';
      cvdBtn.setAttribute('data-cvd-toggle', '1');
      cvdBtn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      cvdBtn.addEventListener('click', toggleCvdPalette);
      var leadEl = doc.querySelector('#main .results-lead');
      if (leadEl && leadEl.parentNode) {
        var cvdBar = $('results-cvd-bar');
        if (!cvdBar) {
          cvdBar = el('p', 'results-tools no-print');
          cvdBar.id = 'results-cvd-bar';
          leadEl.parentNode.insertBefore(cvdBar, leadEl.nextSibling);
        }
        cvdBar.appendChild(cvdBtn);
      } else if (resultsTools) {
        resultsTools.appendChild(cvdBtn);
      }
    }
    if (resultsTools) wireRovingBar(resultsTools, 'button, a');
    wireTriageTabs();
    var watchedClassDir = null;
    var watchedFileKeys = Object.create(null);
    var watchedTimerId = 0;
    function setFolderStatus(msg) {
      if ($('results-folder-status')) {
        $('results-folder-status').textContent = msg || '';
        $('results-folder-status').hidden = !msg;
      }
      if ($('results-folder-watch-note')) {
        $('results-folder-watch-note').textContent = msg || '';
        $('results-folder-watch-note').hidden = !msg;
      }
    }
    function stopAutoRescan() {
      if (watchedTimerId) {
        clearInterval(watchedTimerId);
        watchedTimerId = 0;
      }
      if ($('results-auto-rescan')) $('results-auto-rescan').checked = false;
    }
    function syncFolderWatchUi() {
      var hasDir = !!watchedClassDir;
      if ($('results-rescan-folder')) $('results-rescan-folder').hidden = !hasDir;
      if ($('results-auto-rescan-wrap')) $('results-auto-rescan-wrap').hidden = !hasDir;
    }
    clearFolderWatchRef = function () {
      stopAutoRescan();
      watchedClassDir = null;
      watchedFileKeys = Object.create(null);
      syncFolderWatchUi();
      setFolderStatus('');
    };
    async function collectFolderFiles(dirHandle) {
      var found = [];
      var maxFiles = (reader && reader.MAX_FILES) || 500;
      var walk = async function (handle, depth, prefix) {
        if (!handle || depth > 4 || found.length >= maxFiles) return;
        var iter = typeof handle.values === 'function' ? handle.values() : (typeof handle.entries === 'function' ? handle.entries() : null);
        if (!iter) return;
        for await (var entry of iter) {
          if (found.length >= maxFiles) break;
          var item = Array.isArray(entry) ? entry[1] : entry;
          if (!item || !item.name || item.name.charAt(0) === '.') continue;
          var relPath = prefix ? (prefix + '/' + item.name) : item.name;
          if (item.kind === 'file' && /\.(?:csv|json|zip|txt)$/i.test(item.name)) {
            try {
              var f = await item.getFile();
              found.push({ file: f, key: relPath + '|' + Number(f.size || 0) + '|' + Number(f.lastModified || 0) });
            } catch (_) {}
          } else if (item.kind === 'directory' && depth < 4) {
            try { await walk(item, depth + 1, relPath); } catch (_) {}
          }
        }
      };
      await walk(dirHandle, 0, '');
      return found;
    }
    async function rescanWatchedFolder(isAuto) {
      if (!watchedClassDir || busy) return;
      var entries = [];
      try {
        entries = await collectFolderFiles(watchedClassDir);
      } catch (_) {
        if (!isAuto) setFolderStatus('Could not rescan the Class Folder. Choose Open my Class Folder again.');
        return;
      }
      var fresh = [];
      entries.forEach(function (ent) {
        if (!watchedFileKeys[ent.key]) {
          watchedFileKeys[ent.key] = true;
          fresh.push(ent.file);
        }
      });
      var folderName = String(watchedClassDir.name || 'Class Folder');
      if (fresh.length) {
        await takeFiles(fresh);
        setFolderStatus('Class Folder "' + folderName + '": loaded ' + count(fresh.length, 'new file') + ' (' + entries.length + ' total in folder).');
      } else if (!isAuto) {
        setFolderStatus('Class Folder "' + folderName + '" is up to date (' + entries.length + ' file' + (entries.length === 1 ? '' : 's') + ').');
      }
    }
    var pickFolder = async function () {
      if (typeof window.showDirectoryPicker !== 'function') {
        setFolderStatus('Direct Class Folder watch needs Chrome or Edge. Use Choose files or drop a folder/ZIP here.');
        return;
      }
      var dir;
      try {
        dir = await window.showDirectoryPicker({ mode: 'read' });
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        say('Could not open that folder. Use Choose files instead.');
        return;
      }
      watchedClassDir = dir;
      watchedFileKeys = Object.create(null);
      syncFolderWatchUi();
      var entries = await collectFolderFiles(dir);
      if (!entries.length) {
        setFolderStatus('Opened Class Folder "' + String(dir.name || 'Class Folder') + '" — no CSV, JSON, ZIP, or class list files yet. Press Rescan Class Folder when students turn files in.');
        say('No CSV, JSON, ZIP, or class list files were found in that folder yet.');
        return;
      }
      entries.forEach(function (ent) { watchedFileKeys[ent.key] = true; });
      await takeFiles(entries.map(function (ent) { return ent.file; }));
      setFolderStatus('Watching Class Folder "' + String(dir.name || 'Class Folder') + '" (' + count(entries.length, 'file') + ' loaded). Press Rescan Class Folder or turn on Auto-rescan (30s) as new files arrive.');
    };
    var dropGo = $('choose') && $('choose').parentElement;
    if (dropGo && !$('choose-folder')) {
      var folderBtn = el('button', 'btn', 'Open my Class Folder');
      folderBtn.type = 'button';
      folderBtn.id = 'choose-folder';
      folderBtn.setAttribute('data-open-class-folder', '1');
      if (typeof window.showDirectoryPicker !== 'function') {
        folderBtn.disabled = true;
        folderBtn.title = 'Live Class Folder watch requires Chrome or Edge. Use Choose files or drop a ZIP instead.';
        setFolderStatus('Tip: Live Class Folder watch works in Chrome or Edge. In this browser, use Choose files or drop a ZIP.');
      }
      folderBtn.addEventListener('click', pickFolder);
      dropGo.appendChild(doc.createTextNode(' '));
      dropGo.appendChild(folderBtn);
    }
    if (typeof window.showDirectoryPicker === 'function') {
      var addMore = $('add-more');
      if (addMore && addMore.parentElement && !$('add-more-folder')) {
        var addFolderBtn = el('button', 'btn btn-small', 'Open my Class Folder');
        addFolderBtn.type = 'button';
        addFolderBtn.id = 'add-more-folder';
        addFolderBtn.setAttribute('data-open-class-folder', '1');
        addFolderBtn.addEventListener('click', pickFolder);
        addMore.parentElement.insertBefore(addFolderBtn, addMore.nextSibling);
      }
    }
    if ($('results-rescan-folder')) {
      $('results-rescan-folder').addEventListener('click', function () { rescanWatchedFolder(false); });
    }
    if ($('results-auto-rescan')) {
      $('results-auto-rescan').addEventListener('change', function () {
        if ($('results-auto-rescan').checked && watchedClassDir) {
          if (watchedTimerId) clearInterval(watchedTimerId);
          watchedTimerId = setInterval(function () { rescanWatchedFolder(true); }, 30000);
          setFolderStatus('Auto-rescan active (every 30s) on "' + String(watchedClassDir.name || 'Class Folder') + '".');
        } else {
          stopAutoRescan();
          if (watchedClassDir) setFolderStatus('Auto-rescan paused for "' + String(watchedClassDir.name || 'Class Folder') + '".');
        }
      });
    }
    window.addEventListener('beforeunload', stopAutoRescan);
    $('files').addEventListener('change', function () {
      var chosen = Array.prototype.slice.call($('files').files || []);
      $('files').value = '';
      takeFiles(chosen);
    });
    $('samples').addEventListener('click', loadSamples);
    // A file dropped anywhere on the page is read here; without this the browser would leave the page to show it.
    var depth = 0;
    var over = function (on) { show('drop-over', on && state.screen !== 'empty'); $('drop').classList.toggle('is-over', on); };
    doc.addEventListener('dragenter', function (event) { if (!hasFiles(event)) return; event.preventDefault(); depth++; over(true); });
    doc.addEventListener('dragover', function (event) { if (!hasFiles(event)) return; event.preventDefault(); if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy'; });
    doc.addEventListener('dragleave', function (event) { if (!hasFiles(event)) return; depth = Math.max(0, depth - 1); if (!depth) over(false); });
    doc.addEventListener('drop', function (event) {
      if (!hasFiles(event)) return;
      event.preventDefault();
      depth = 0;
      over(false);
      takeFiles(event.dataTransfer.files);
    });
    $('show-results').addEventListener('click', function () { go('results', true); });
    $('open-check').addEventListener('click', function () { go('check', true); });
    $('start-over').addEventListener('click', function () { show('start-over-ask', true); $('start-over-yes').focus(); });
    $('start-over-no').addEventListener('click', function () { show('start-over-ask', false); $('start-over').focus(); });
    $('start-over-yes').addEventListener('click', startOver);
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="view"]'), function (radio) {
      radio.addEventListener('change', function () { if (radio.checked) { state.view = radio.value; drawView(); } });
    });
    $('pick-learner').addEventListener('change', function () { state.learner = $('pick-learner').value; state.sessionQuery = ''; drawLearner(); setPrintHead(); syncLearnerControls(); });
    function stepLearner(delta) {
      if (!model || !model.learners.length) return;
      var idx = -1;
      for (var i = 0; i < model.learners.length; i++) if (model.learners[i].key === state.learner) { idx = i; break; }
      var next = idx < 0 ? 0 : Math.max(0, Math.min(model.learners.length - 1, idx + delta));
      if (next === idx) return;
      state.learner = model.learners[next].key;
      state.sessionQuery = '';
      $('pick-learner').value = state.learner;
      drawLearner();
      setPrintHead();
      syncLearnerControls();
      say(model.learners[next].label + ', student ' + (next + 1) + ' of ' + model.learners.length + '.');
    }
    doc.addEventListener('keydown', function (ev) {
      if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var t = ev.target;
      var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
      var inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(t && t.isContentEditable);
      if (t && t.closest && t.closest('[role="dialog"], dialog[open]')) return;
      var k = String(ev.key || '');
      if (k === '/' && !inField) {
        if (state.screen !== 'results') return;
        var targetSearch = state.view === 'learner' ? $('session-search') : ($('group-search') || $('results-learner-filter'));
        if (!targetSearch || targetSearch.disabled || targetSearch.hidden || (targetSearch.closest && targetSearch.closest('[hidden]'))) return;
        ev.preventDefault();
        if (typeof targetSearch.focus === 'function') targetSearch.focus();
        if (typeof targetSearch.select === 'function') targetSearch.select();
        return;
      }
      if ((k === 'c' || k === 'C') && !inField) {
        ev.preventDefault();
        toggleCvdPalette();
        return;
      }
      if (k === 'Escape' && !inField) {
        if ($('start-over-ask') && !$('start-over-ask').hidden) {
          ev.preventDefault();
          show('start-over-ask', false);
          if ($('start-over') && typeof $('start-over').focus === 'function') $('start-over').focus();
          say('Cancelled start over.');
          return;
        }
        if ($('results-copy-ask') && !$('results-copy-ask').hidden) {
          ev.preventDefault();
          if ($('results-copy-cancel')) $('results-copy-cancel').click();
          say('Cancelled copy confirmation.');
          return;
        }
        if ($('save-nudge') && !$('save-nudge').hidden) {
          ev.preventDefault();
          endNudge();
          say('Dismissed save reminder.');
          return;
        }
        if ($('copy-summary-box') && !$('copy-summary-box').hidden) {
          ev.preventDefault();
          hideSummaryBox();
          say('Closed copied summary box.');
          return;
        }
        if ($('heatmap-copy-box') && !$('heatmap-copy-box').hidden) {
          ev.preventDefault();
          $('heatmap-copy-box').hidden = true;
          say('Closed copied reteach text box.');
          return;
        }
        var openPanel = doc.querySelector('#state-results details[open], #state-check details[open]');
        if (openPanel) {
          ev.preventDefault();
          openPanel.open = false;
          var sum = openPanel.querySelector('summary');
          if (sum && typeof sum.focus === 'function') sum.focus();
          say('Closed expanded panel.');
        }
      }
    });
    if ($('prev-learner')) $('prev-learner').addEventListener('click', function () { stepLearner(-1); });
    if ($('next-learner')) $('next-learner').addEventListener('click', function () { stepLearner(1); });
    syncLearnerControls();
    $('print-group').addEventListener('click', function () { printView('group'); });
    $('print-learner').addEventListener('click', function () { printView('learner'); });
    if ($('copy-summary')) $('copy-summary').addEventListener('click', function () {
      copyStudentSummary();
      var ts = $('take-said') ? $('take-said').textContent : '';
      if (ts) setInlineActionStatus('copy-summary', ts);
    });
    $('save-csv').addEventListener('click', saveSummary);
    if ($('save-ic-csv')) $('save-ic-csv').addEventListener('click', saveInfiniteCampusCsv);
    var EDUCATOR_HANDOFF_KEY = 'alloflow-educator-workspace-handoff/1';
    if ($('results-handoff-console')) $('results-handoff-console').addEventListener('click', handoffBundleToConsole);
    syncWorkspaceHandoffBtn();
    if ($('save-udl-csv')) $('save-udl-csv').addEventListener('click', saveUdlCsv);
    function requestResultsDownload() {
      if ($('lock-bundle') && $('lock-bundle').checked) {
        saveLockedBundle().then(function (name) {
          if (name) { endNudge(); setInlineActionStatus('save-bundle', $('take-said').textContent); say($('take-said').textContent); }
        }).catch(function () {
          var lockErr = 'Could not lock the file. Keep the page open and retry. No unprotected copy was downloaded.';
          setText('take-said', lockErr);
          setInlineActionStatus('save-bundle', lockErr);
        });
        return;
      }
      if (saveBundle()) { endNudge(); setInlineActionStatus('save-bundle', $('take-said').textContent); say($('take-said').textContent); }
    }
    $('save-bundle').addEventListener('click', requestResultsDownload);
    if ($('results-verify-file')) $('results-verify-file').addEventListener('change', verifyResultsFile);
    if ($('export-mtss')) $('export-mtss').addEventListener('click', function () {
      exportMtssTriage();
      var ts = $('take-said') ? $('take-said').textContent : '';
      if (ts) setInlineActionStatus('export-mtss', ts);
    });
    if ($('export-docx')) $('export-docx').addEventListener('click', function () {
      exportProgressDocx();
      setInlineActionStatus('export-docx', ($('take-said') && $('take-said').textContent) || 'Preparing Word progress report (.docx)...');
    });
    if ($('export-student-docx')) $('export-student-docx').addEventListener('click', function () {
      exportStudentConferenceDocx();
      setInlineActionStatus('export-student-docx', ($('take-said') && $('take-said').textContent) || 'Preparing student conference sheet (.docx)...');
    });
    if ($('export-all-student-docx')) $('export-all-student-docx').addEventListener('click', function () {
      exportAllStudentConferenceZip();
      setInlineActionStatus('export-all-student-docx', ($('take-said') && $('take-said').textContent) || 'Preparing all student conference sheets (.zip)...');
    });
    if ($('send-csv-drive')) $('send-csv-drive').addEventListener('click', handoffSummaryCsvToDrive);
    if ($('send-docx-drive')) $('send-docx-drive').addEventListener('click', handoffDocxToDrive);
    if ($('language-goals-fold')) $('language-goals-fold').addEventListener('toggle', function () {
      if ($('language-goals-fold').open) drawLanguageGoals();
    });
    if ($('class-review-fold')) $('class-review-fold').addEventListener('toggle', function () {
      if ($('class-review-fold') && $('class-review-fold').open) drawClassReview();
    });
    seedReportExportDefaultsFromUdl();
    if ($('f-report-lang')) $('f-report-lang').addEventListener('change', function () {
      syncReportLangPreview();
      syncLearnerFamilyButtonLabel();
      refreshProgressSummary();
    });
    $('save-nudge-go').addEventListener('click', function () {
      requestResultsDownload();
      if (!$('lock-bundle') || !$('lock-bundle').checked) $('results-title').focus();
    });
    function askForCopyChoice(action, opener) {
      copyRequest = { action: action, opener: opener, epoch: resultsEpoch };
      setText('results-copy-question', action === 'keep'
        ? 'Keep a separate, unprotected browser copy? Anyone using this browser profile could open it.'
        : 'Remove the previous browser copy? This cannot be undone. Check that you have a private file first.');
      setText('results-copy-yes', action === 'keep' ? 'Keep unprotected copy' : 'Remove previous copy');
      show('results-copy-ask', true);
      $('results-copy-cancel').focus();
    }
    function finishCopyChoice(confirmed) {
      var request = copyRequest;
      copyRequest = null;
      show('results-copy-ask', false);
      if (!request || request.epoch !== resultsEpoch) return;
      if (confirmed && request.action === 'keep') saveInBrowser(true);
      if (confirmed && request.action === 'remove') removeBrowserCopy('The previous copy was removed. Current work is only in this tab.');
      (request.opener && !request.opener.hidden ? request.opener : state.sessions.length ? $('keep') : $('choose')).focus();
    }
    if ($('results-copy-yes')) $('results-copy-yes').addEventListener('click', function () { finishCopyChoice(true); });
    if ($('results-copy-cancel')) $('results-copy-cancel').addEventListener('click', function () { finishCopyChoice(false); });
    function saveInBrowser(confirmed) {
      if (state.sample) return;
      if (resultsVaultSession && confirmed !== true) { drawKeep(); askForCopyChoice('keep', $('keep')); return; }
      state.keep = true;
      persist();
      drawKeep();
    }
    function removeBrowserCopy(message) {
      state.keep = false;
      drawKeep(forgetStored(true) ? message : 'Could not remove the browser copy.');
    }
    $('keep').addEventListener('change', function () {
      if ($('keep').checked) saveInBrowser();
      else removeBrowserCopy('Off. Nothing is kept on this device.');
    });
    $('forget').addEventListener('click', function () {
      removeBrowserCopy('Removed from this device. The results stay on this page until you close it.');
      $('keep').focus();
    });
    if ($('keep-retry')) $('keep-retry').addEventListener('click', saveInBrowser);
    if ($('keep-original')) $('keep-original').addEventListener('click', function () {
      try {
        var raw = browserCopy(storage());
        if (raw && saveFile('results-previous__' + today() + '.json', raw, 'application/json')) {
          setText('results-storage-message', 'Previous browser copy requested. Check your downloads and keep it private. New edits are separate.');
          return;
        }
      } catch (_) {}
      setText('results-storage-message', 'Cannot download the previous copy here. Keep this page open and try again.');
    });
    if ($('keep-remove')) $('keep-remove').addEventListener('click', function () {
      askForCopyChoice('remove', $('keep-remove'));
    });
    window.addEventListener('pagehide', function () {
      if (resultsVaultSession || ($('lock-bundle') && $('lock-bundle').checked) || ($('results-vault-dialog') && !$('results-vault-dialog').hidden)) startOver(true);
      else endPrivateSession();
    });
    var openedMissed = [];
    function preparePrint() {
      setPrintHead();
      openedMissed = [];
      Array.prototype.forEach.call(doc.querySelectorAll('details.missed-fold, details.check-missed-fold'), function (box) {
        if (!box.open) { box.open = true; openedMissed.push(box); }
      });
    }
    function finishPrint() {
      openedMissed.forEach(function (box) { box.open = false; });
      openedMissed = [];
    }
    window.addEventListener('beforeprint', preparePrint);
    window.addEventListener('afterprint', finishPrint);
    window.addEventListener('beforeunload', function (event) {
      var crDirty = !!(classReviewCtrl && typeof classReviewCtrl.hasUnsavedChanges === 'function' && classReviewCtrl.hasUnsavedChanges());
      if (!crDirty && (!unsavedEdits || state.keep || state.sample || !state.sessions.length)) return;
      event.preventDefault();
      event.returnValue = '';
    });
    // A chart is drawn at the width of its box: draw the charts again when the window has settled at a new width.
    var settle = 0, lastWidth = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(settle);
      settle = setTimeout(function () {
        if (state.screen === 'results' && state.view === 'learner') redraws.forEach(function (redraw) { redraw(); });
        if (state.screen === 'results') measureCues();
      }, 150);
    });
    if (openStored()) {
      changed(true);
      go('results', false);
      say('Opened the results kept on this device.');
    }
    if (window.location && window.location.hash === '#from-workspace=1') {
      try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
      try {
        var rawWs = window.sessionStorage ? window.sessionStorage.getItem(EDUCATOR_HANDOFF_KEY) : '';
        if (rawWs && window.sessionStorage) window.sessionStorage.removeItem(EDUCATOR_HANDOFF_KEY);
        if (rawWs) {
          var wsObj = JSON.parse(rawWs, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
          if (wsObj && wsObj.kind === 'alloflow-educator-handoff/1') {
            var encWs = typeof window.TextEncoder === 'function' ? new window.TextEncoder() : null;
            var importFiles = [];
            if (Array.isArray(wsObj.rawSessions) && wsObj.rawSessions.length && encWs) {
              var bObj = { kind: reader.BUNDLE_KIND || 'alloflow-packet-results-bundle', version: reader.BUNDLE_VERSION || 1, sessions: wsObj.rawSessions };
              var bBytes = encWs.encode(JSON.stringify(bObj));
              importFiles.push({ name: 'console-class-sessions.json', size: bBytes.byteLength, lastModified: Date.now(), _bytes: bBytes });
            } else if (wsObj.snapshot) {
              say('This class summary has no individual answers. Open the original results files to see the details.');
            }
            if (importFiles.length) {
              takeFiles(importFiles);
            }
          }
        }
      } catch (_) {}
    }
    if (!state.sessions.length && window.location && window.location.hash === '#demo=1') {
      var isoD = new Date().toISOString();
      var demoPayloads = [
        { kind: 'alloflow-typing-practice-result', schemaVersion: 1, exportedAt: isoD, learner: 'RiverJay', keyboardLayout: 'qwerty-us', masteryLevel: 3, tierLabel: 'All Letters', slowestKeys: [{ key: 'a', medianMs: 510 }, { key: 'q', medianMs: 560 }], sessions: [{ date: isoD, drillId: 'benchmark', drillName: 'Connected-Prose Benchmark', wpm: 29, accuracyPct: 96, durationSec: 180, errors: 2, charsTyped: 455, metricComparable: true }] },
        { kind: 'alloflow-typing-practice-result', schemaVersion: 1, exportedAt: isoD, learner: 'BlueFox', keyboardLayout: 'qwerty-us', masteryLevel: 4, tierLabel: 'Capitals & Shift', slowestKeys: [{ key: 'p', medianMs: 420 }], sessions: [{ date: isoD, drillId: 'timed-test', drillName: '3-Minute Timed Test', wpm: 36, accuracyPct: 97, durationSec: 180, errors: 2, charsTyped: 540, metricComparable: true }] },
        { kind: 'alloflow-typing-practice-result', schemaVersion: 1, exportedAt: isoD, learner: 'CedarJay', keyboardLayout: 'qwerty-us', masteryLevel: 2, tierLabel: 'Bottom Row', slowestKeys: [{ key: 'z', medianMs: 590 }, { key: 'x', medianMs: 520 }], sessions: [{ date: isoD, drillId: 'benchmark', drillName: 'Connected-Prose Benchmark', wpm: 18, accuracyPct: 89, durationSec: 180, errors: 6, charsTyped: 270, metricComparable: true }] },
        { kind: 'alloflow-typing-practice-result', schemaVersion: 1, exportedAt: isoD, learner: 'MapleOwl', keyboardLayout: 'qwerty-us', masteryLevel: 5, tierLabel: 'Numbers & Symbols', slowestKeys: [], sessions: [{ date: isoD, drillId: 'state-test-writing', drillName: 'State Test Writing', wpm: 42, accuracyPct: 98, durationSec: 180, errors: 1, charsTyped: 630, metricComparable: true }] },
        { kind: 'alloflow-typing-practice-result', schemaVersion: 1, exportedAt: isoD, learner: 'SageWren', keyboardLayout: 'dvorak-left', masteryLevel: 2, tierLabel: 'Bottom Row', slowestKeys: [{ key: 'c', medianMs: 490 }], sessions: [{ date: isoD, drillId: 'benchmark', drillName: 'Connected-Prose Benchmark', wpm: 22, accuracyPct: 93, durationSec: 180, errors: 3, charsTyped: 330, metricComparable: true }] },
        { kind: 'alloflow-typing-practice-result', schemaVersion: 1, exportedAt: isoD, learner: 'EchoFox', keyboardLayout: 'qwerty-us', masteryLevel: 3, tierLabel: 'All Letters', slowestKeys: [{ key: 'b', medianMs: 460 }], sessions: [{ date: isoD, drillId: 'benchmark', drillName: 'Connected-Prose Benchmark', wpm: 26, accuracyPct: 94, durationSec: 180, errors: 3, charsTyped: 390, metricComparable: true }] },
        { kind: 'alloflow-packets-stem-session', schemaVersion: 1, toolId: 'graphCalc', toolTitle: 'Accessible Graphing Calculator', learner: 'BlueFox', exportedAt: isoD, milestonesDone: 4, milestonesTotal: 4, summary: 'Plotted y=2x+1 and y=x^2-3; completed challenge' },
        { kind: 'alloflow-packets-stem-session', schemaVersion: 1, toolId: 'chemBalance', toolTitle: 'Chemistry & Equation Balancing Lab', learner: 'RiverJay', exportedAt: isoD, milestonesDone: 4, milestonesTotal: 5, summary: 'Chemical equations balanced: 4 (streak 3)' },
        { kind: 'alloflow-packets-stem-session', schemaVersion: 1, toolId: 'punnett', toolTitle: 'Genetics & Punnett Square Lab', learner: 'MapleOwl', exportedAt: isoD, milestonesDone: 5, milestonesTotal: 5, summary: 'Genetic crosses completed: 4; presets: 2' }
      ];
      loadSamples(demoPayloads.map(function (obj, idx) {
        return { name: 'sample-' + idx + '.json', json: JSON.stringify(obj) };
      }));
    }
    var handoff = window.AlloPacketHandoff;
    var resultsHash = (handoff && handoff.RESULTS_HASH) || '#import-results';
    var rawHash = String(window.location.hash || '');
    var isResultsImportHash = rawHash === resultsHash || rawHash.indexOf(resultsHash + '&') === 0;
    if (handoff && typeof handoff.take === 'function' && isResultsImportHash) {
      var hashRosterCodes = [];
      if (rawHash.indexOf('&') >= 0) {
        try {
          var hp = new window.URLSearchParams(rawHash.slice(rawHash.indexOf('&') + 1));
          var rStr = hp.get('roster') || '';
          if (rStr) hashRosterCodes = rStr.split(/[\r\n,]+/).map(function (c) { return c.trim(); }).filter(Boolean);
        } catch (_) {}
      }
      try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
      handoff.take().then(function (handed) {
        if (handed && handed.bytes) {
          var handedRoster = (Array.isArray(handed.expectedRoster) && handed.expectedRoster.length)
            ? handed.expectedRoster
            : hashRosterCodes;
          takeFiles([{ name: handed.name || 'results.csv', size: handed.bytes.byteLength, lastModified: Date.now(), _bytes: handed.bytes }]).then(function () {
            if (handedRoster && handedRoster.length) applyExpectedRosterCodes(handedRoster);
          }, function () {});
          // 2026-11-23: results handed over from Collect by sealed QR exist in no file yet, so leaving this page asks first
          // (unless "Keep these results" is on, as for typed goals).
          markEdited();
        } else {
          say('The results file was no longer waiting. Choose or drop it here.');
        }
      }, function () {
        say('This browser could not hand the results file over. Choose or drop it here.');
      });
    }
    // 2026-11-30: live cross-tab bridge from Collect by sealed QR ("Scan more QR codes") via AlloPacketHandoff
    // so newly scanned students append directly into this open tab without losing loaded students, goals, or paper scores.
    if (handoff && typeof handoff.listenLiveResults === 'function') {
      var liveChain = Promise.resolve();
      handoff.listenLiveResults(function (handed) {
        if (!handed || !handed.bytes) return Promise.reject(new Error('No live QR results bytes.'));
        var runOne = async function () {
          while (busy && activeReadPromise) {
            try { await activeReadPromise; } catch (_) {}
          }
          var out = await takeFiles([{ name: handed.name || 'sealed-qr-results.zip', size: handed.bytes.byteLength, lastModified: Date.now(), _bytes: handed.bytes }]);
          if (!out || !out.ok) throw new Error('Could not import live QR results.');
          if (Array.isArray(handed.expectedRoster) && handed.expectedRoster.length) {
            applyExpectedRosterCodes(handed.expectedRoster);
          }
          markEdited();
          say('Added newly scanned QR results to this page.');
          return true;
        };
        var task = liveChain.then(runOne, runOne);
        liveChain = task.catch(function () {});
        return task;
      });
    }
    try {
      var demoSearch = String(window.location && window.location.search || '');
      var demoHash = String(window.location && window.location.hash || '');
      if (!busy && state.screen === 'empty' && !state.sessions.length && (/(?:^|[?&])demo=1(?:&|$)/i.test(demoSearch) || /(?:^|[#&])demo=1(?:&|$)/i.test(demoHash))) {
        loadSampleClassHeatmap();
      }
    } catch (_) {}
  }

  // BEGIN SAMPLE FILES
  // Eight made-up results files for "Try with sample results". Each is a real results file as a check or a
  // practice file saves it, one line of the file per line here. The code names and the scores are invented.
  var SAMPLE_FILES = [
    { name: 'Math-Fluency-check-2A__RedFox3__2026-10-06.csv', lines: [
      '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","1","math_computation-0","math_computation","Math Fluency","1","7 + 8","15","15","1","1","1","8000","","","2","2"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","2","math_computation-1","math_computation","Math Fluency","1","12 \u2212 5","7","7","1","1","1","8000","","","1","1"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","3","math_computation-2","math_computation","Math Fluency","1","9 + 6","15","15","1","1","1","8000","","","2","2"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","4","math_computation-3","math_computation","Math Fluency","1","15 \u2212 7","8","8","1","1","1","8000","","","1","1"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","5","math_computation-4","math_computation","Math Fluency","1","8 + 8","16","16","1","1","1","8000","","","2","2"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","6","math_computation-5","math_computation","Math Fluency","1","14 \u2212 6","8","9","0","0","1","8000","","","0","1"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","7","math_computation-6","math_computation","Math Fluency","1","6 + 7","13","13","1","1","1","8000","","","2","2"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","8","math_computation-7","math_computation","Math Fluency","1","17 \u2212 9","8","8","1","1","1","8000","","","1","1"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","9","math_computation-8","math_computation","Math Fluency","1","23 + 14","37","37","1","1","1","8000","","","2","2"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","10","math_computation-9","math_computation","Math Fluency","1","36 \u2212 12","24","24","1","1","1","8000","","","2","2"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","11","math_computation-10","math_computation","Math Fluency","1","45 + 31","76","76","1","1","1","8000","","","2","2"',
      '"alloflow-packet-result/1","sample-redfox3-check-2a","math-computation-g2","r5a3c2e10","A","check","RedFox3","2026-10-06T09:12:05-04:00","2026-10-06T09:13:53-04:00","108","12","math_computation-11","math_computation","Math Fluency","1","58 \u2212 25","33","33","1","1","1","8000","","","2","2"',
      '"#summary","sample-redfox3-check-2a","items_given=12","attempted=12","correct=11","first_try=11","accuracy_pct=92","attempt=1","title=Math Fluency check (2A)"',
      '"#score","sample-redfox3-check-2a","measure=math_dcpm","score=12","score_unit=digits_correct_per_minute","digits_correct=19","digits_possible=20","items_correct=11","items_attempted=12","time_limit_s=120","elapsed_s=96","hidden_s=0","completion=complete","prorated=1","scoring_version=3","form_version=2","attempt=1","flags="',
      '"#integrity","sha256","548dc717fca9bedf71cb6c6972c7d78bedbbe22e1ec95748b12cb15201c98202","detects accidental edits, not deliberate ones"',
    ] },
    { name: 'Math-Fluency-check-2A__BlueHeron7__2026-10-06.csv', lines: [
      '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","1","math_computation-0","math_computation","Math Fluency","1","7 + 8","15","15","1","1","1","12000","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","2","math_computation-1","math_computation","Math Fluency","1","12 \u2212 5","7","7","1","1","1","12000","","","1","1"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","3","math_computation-2","math_computation","Math Fluency","1","9 + 6","15","15","1","1","1","12000","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","4","math_computation-3","math_computation","Math Fluency","1","15 \u2212 7","8","9","0","0","1","12000","","","0","1"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","5","math_computation-4","math_computation","Math Fluency","1","8 + 8","16","16","1","1","1","12000","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","6","math_computation-5","math_computation","Math Fluency","1","14 \u2212 6","8","8","1","1","1","12000","","","1","1"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","7","math_computation-6","math_computation","Math Fluency","1","6 + 7","13","13","1","1","1","12000","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","8","math_computation-7","math_computation","Math Fluency","1","17 \u2212 9","8","8","1","1","1","12000","","","1","1"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","9","math_computation-8","math_computation","Math Fluency","1","23 + 14","37","37","1","1","1","12000","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","10","math_computation-9","math_computation","Math Fluency","1","36 \u2212 12","24","24","1","1","1","12000","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","11","math_computation-10","math_computation","Math Fluency","1","45 + 31","76","","0","0","0","0","","time_up","",""',
      '"alloflow-packet-result/1","sample-blueheron7-check-2a","math-computation-g2","r5a3c2e10","A","check","BlueHeron7","2026-10-06T09:12:40-04:00","2026-10-06T09:14:52-04:00","132","12","math_computation-11","math_computation","Math Fluency","1","58 \u2212 25","33","","0","0","0","0","","","",""',
      '"#summary","sample-blueheron7-check-2a","items_given=12","attempted=10","correct=9","first_try=9","accuracy_pct=75","attempt=1","title=Math Fluency check (2A)"',
      '"#score","sample-blueheron7-check-2a","measure=math_dcpm","score=8","score_unit=digits_correct_per_minute","digits_correct=15","digits_possible=16","items_correct=9","items_attempted=10","time_limit_s=120","elapsed_s=120","hidden_s=0","completion=time","prorated=0","scoring_version=3","form_version=2","attempt=1","flags="',
      '"#integrity","sha256","01248c1c507943d09f01ca554731acabcca45ef9685246c22e11e7f05c0b13b8","detects accidental edits, not deliberate ones"',
    ] },
    { name: 'Math-Fluency-check-2A__GreenTurtle2__2026-10-06.csv', lines: [
      '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","1","math_computation-0","math_computation","Math Fluency","1","7 + 8","15","15","1","1","1","6250","","","2","2"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","2","math_computation-1","math_computation","Math Fluency","1","12 \u2212 5","7","7","1","1","1","6250","","","1","1"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","3","math_computation-2","math_computation","Math Fluency","1","9 + 6","15","15","1","1","1","6250","","","2","2"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","4","math_computation-3","math_computation","Math Fluency","1","15 \u2212 7","8","8","1","1","1","6250","","","1","1"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","5","math_computation-4","math_computation","Math Fluency","1","8 + 8","16","16","1","1","1","6250","","","2","2"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","6","math_computation-5","math_computation","Math Fluency","1","14 \u2212 6","8","8","1","1","1","6250","","","1","1"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","7","math_computation-6","math_computation","Math Fluency","1","6 + 7","13","13","1","1","1","6250","","","2","2"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","8","math_computation-7","math_computation","Math Fluency","1","17 \u2212 9","8","8","1","1","1","6250","","","1","1"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","9","math_computation-8","math_computation","Math Fluency","1","23 + 14","37","37","1","1","1","6250","","","2","2"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","10","math_computation-9","math_computation","Math Fluency","1","36 \u2212 12","24","24","1","1","1","6250","","","2","2"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","11","math_computation-10","math_computation","Math Fluency","1","45 + 31","76","76","1","1","1","6250","","","2","2"',
      '"alloflow-packet-result/1","sample-greenturtle2-check-2a","math-computation-g2","r5a3c2e10","A","check","GreenTurtle2","2026-10-06T09:13:02-04:00","2026-10-06T09:14:29-04:00","87","12","math_computation-11","math_computation","Math Fluency","1","58 \u2212 25","33","33","1","1","1","6250","","","2","2"',
      '"#summary","sample-greenturtle2-check-2a","items_given=12","attempted=12","correct=12","first_try=12","accuracy_pct=100","attempt=1","title=Math Fluency check (2A)"',
      '"#score","sample-greenturtle2-check-2a","measure=math_dcpm","score=16","score_unit=digits_correct_per_minute","digits_correct=20","digits_possible=20","items_correct=12","items_attempted=12","time_limit_s=120","elapsed_s=75","hidden_s=0","completion=complete","prorated=1","scoring_version=3","form_version=2","attempt=1","flags="',
      '"#integrity","sha256","7fd7ec5816d72a8572ec8eb9e1196fcbb659fbfef00d65d9983d4a55935ee8c2","detects accidental edits, not deliberate ones"',
    ] },
    { name: 'Math-Fluency-check-2A__GoldFinch5__2026-10-06.csv', lines: [
      '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","1","math_computation-0","math_computation","Math Fluency","1","7 + 8","15","15","1","1","1","17142","","","2","2"',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","2","math_computation-1","math_computation","Math Fluency","1","12 \u2212 5","7","7","1","1","1","17142","","","1","1"',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","3","math_computation-2","math_computation","Math Fluency","1","9 + 6","15","14","0","0","1","17142","","","1","2"',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","4","math_computation-3","math_computation","Math Fluency","1","15 \u2212 7","8","8","1","1","1","17142","","","1","1"',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","5","math_computation-4","math_computation","Math Fluency","1","8 + 8","16","16","1","1","1","17142","","","2","2"',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","6","math_computation-5","math_computation","Math Fluency","1","14 \u2212 6","8","8","1","1","1","17142","","","1","1"',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","7","math_computation-6","math_computation","Math Fluency","1","6 + 7","13","12","0","0","1","17142","","","1","2"',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","8","math_computation-7","math_computation","Math Fluency","1","17 \u2212 9","8","","0","0","0","0","","time_up","",""',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","9","math_computation-8","math_computation","Math Fluency","1","23 + 14","37","","0","0","0","0","","","",""',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","10","math_computation-9","math_computation","Math Fluency","1","36 \u2212 12","24","","0","0","0","0","","","",""',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","11","math_computation-10","math_computation","Math Fluency","1","45 + 31","76","","0","0","0","0","","","",""',
      '"alloflow-packet-result/1","sample-goldfinch5-check-2a","math-computation-g2","r5a3c2e10","A","check","GoldFinch5","2026-10-06T09:13:30-04:00","2026-10-06T09:15:42-04:00","132","12","math_computation-11","math_computation","Math Fluency","1","58 \u2212 25","33","","0","0","0","0","","","",""',
      '"#summary","sample-goldfinch5-check-2a","items_given=12","attempted=7","correct=5","first_try=5","accuracy_pct=42","attempt=1","title=Math Fluency check (2A)"',
      '"#score","sample-goldfinch5-check-2a","measure=math_dcpm","score=5","score_unit=digits_correct_per_minute","digits_correct=9","digits_possible=11","items_correct=5","items_attempted=7","time_limit_s=120","elapsed_s=120","hidden_s=0","completion=time","prorated=0","scoring_version=3","form_version=2","attempt=1","flags="',
      '"#integrity","sha256","289e4df0bd59cf2b458aebf1c743bdc84dc611a84dd9acf9d62de36deed8e963","detects accidental edits, not deliberate ones"',
    ] },
    { name: 'Math-Fluency-check-2A__GrayOwl4__2026-10-06.csv', lines: [
      '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","1","math_computation-0","math_computation","Math Fluency","1","7 + 8","15","15","1","1","1","10909","","","2","2"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","2","math_computation-1","math_computation","Math Fluency","1","12 \u2212 5","7","7","1","1","1","10909","","","1","1"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","3","math_computation-2","math_computation","Math Fluency","1","9 + 6","15","15","1","1","1","10909","","","2","2"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","4","math_computation-3","math_computation","Math Fluency","1","15 \u2212 7","8","8","1","1","1","10909","","","1","1"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","5","math_computation-4","math_computation","Math Fluency","1","8 + 8","16","16","1","1","1","10909","","","2","2"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","6","math_computation-5","math_computation","Math Fluency","1","14 \u2212 6","8","8","1","1","1","10909","","","1","1"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","7","math_computation-6","math_computation","Math Fluency","1","6 + 7","13","13","1","1","1","10909","","","2","2"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","8","math_computation-7","math_computation","Math Fluency","1","17 \u2212 9","8","8","1","1","1","10909","","","1","1"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","9","math_computation-8","math_computation","Math Fluency","1","23 + 14","37","37","1","1","1","10909","","","2","2"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","10","math_computation-9","math_computation","Math Fluency","1","36 \u2212 12","24","23","0","0","1","10909","","","1","2"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","11","math_computation-10","math_computation","Math Fluency","1","45 + 31","76","76","1","1","1","10909","","","2","2"',
      '"alloflow-packet-result/1","sample-grayowl4-check-2a","math-computation-g2","r5a3c2e10","A","check","GrayOwl4","2026-10-06T09:14:11-04:00","2026-10-06T09:16:23-04:00","132","12","math_computation-11","math_computation","Math Fluency","1","58 \u2212 25","33","","0","0","0","0","","time_up","",""',
      '"#summary","sample-grayowl4-check-2a","items_given=12","attempted=11","correct=10","first_try=10","accuracy_pct=83","attempt=1","title=Math Fluency check (2A)"',
      '"#score","sample-grayowl4-check-2a","measure=math_dcpm","score=9","score_unit=digits_correct_per_minute","digits_correct=17","digits_possible=18","items_correct=10","items_attempted=11","time_limit_s=120","elapsed_s=120","hidden_s=14","completion=time","prorated=0","scoring_version=3","form_version=2","attempt=1","flags=left_the_page"',
      '"#integrity","sha256","b4d1529e562e5e3ccbbf83a90342438b906ce17d6444120855781945e4af2ae0","detects accidental edits, not deliberate ones"',
    ] },
    { name: 'Short-vowels__Blue-Heron-7__2026-10-13.csv', lines: [
      '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"',
      '"alloflow-packet-result/1","sample-blueheron7-practice-1","ws-short-vowels","r91b7d204","","practice","Blue Heron 7","2026-10-13T16:02:10-04:00","2026-10-13T16:05:18-04:00","188","1","isolation-0","isolation","Find Sounds","1","cat","k","k","1","1","1","4200","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-1","ws-short-vowels","r91b7d204","","practice","Blue Heron 7","2026-10-13T16:02:10-04:00","2026-10-13T16:05:18-04:00","188","2","isolation-1","isolation","Find Sounds","1","map","m","p | m","1","0","2","4510","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-1","ws-short-vowels","r91b7d204","","practice","Blue Heron 7","2026-10-13T16:02:10-04:00","2026-10-13T16:05:18-04:00","188","3","isolation-2","isolation","Find Sounds","1","sun","n","s | u","0","0","2","4820","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-1","ws-short-vowels","r91b7d204","","practice","Blue Heron 7","2026-10-13T16:02:10-04:00","2026-10-13T16:05:18-04:00","188","4","blending-0","blending","Blend Sounds","1","ship","ship","ship","1","1","1","5130","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-1","ws-short-vowels","r91b7d204","","practice","Blue Heron 7","2026-10-13T16:02:10-04:00","2026-10-13T16:05:18-04:00","188","5","blending-1","blending","Blend Sounds","1","frog","frog","fog | frog","1","0","2","5440","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-1","ws-short-vowels","r91b7d204","","practice","Blue Heron 7","2026-10-13T16:02:10-04:00","2026-10-13T16:05:18-04:00","188","6","missing_letter-0","missing_letter","Missing Letter","1","bed","e","e","1","1","1","5750","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-1","ws-short-vowels","r91b7d204","","practice","Blue Heron 7","2026-10-13T16:02:10-04:00","2026-10-13T16:05:18-04:00","188","7","missing_letter-1","missing_letter","Missing Letter","1","pig","i","e | i","1","0","2","6060","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-1","ws-short-vowels","r91b7d204","","practice","Blue Heron 7","2026-10-13T16:02:10-04:00","2026-10-13T16:05:18-04:00","188","8","missing_letter-2","missing_letter","Missing Letter","1","hop","o","o","1","1","1","6370","",""',
      '"#summary","sample-blueheron7-practice-1","items_given=8","attempted=8","correct=7","first_try=4","accuracy_pct=88","title=Short vowels"',
      '"#integrity","sha256","a3b02c767050f30bfbe605d2562849a56116cdbbfd190bcccb44f531ef495e00","detects accidental edits, not deliberate ones"',
    ] },
    { name: 'Math-Fluency-check-2B__BlueHeron7__2026-10-20.csv', lines: [
      '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag","digits_correct","digits_possible"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","1","math_computation-0","math_computation","Math Fluency","1","9 + 7","16","16","1","1","1","9166","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","2","math_computation-1","math_computation","Math Fluency","1","13 \u2212 6","7","7","1","1","1","9166","","","1","1"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","3","math_computation-2","math_computation","Math Fluency","1","8 + 5","13","13","1","1","1","9166","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","4","math_computation-3","math_computation","Math Fluency","1","16 \u2212 8","8","8","1","1","1","9166","","","1","1"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","5","math_computation-4","math_computation","Math Fluency","1","7 + 7","14","14","1","1","1","9166","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","6","math_computation-5","math_computation","Math Fluency","1","11 \u2212 4","7","7","1","1","1","9166","","","1","1"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","7","math_computation-6","math_computation","Math Fluency","1","5 + 9","14","14","1","1","1","9166","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","8","math_computation-7","math_computation","Math Fluency","1","18 \u2212 9","9","9","1","1","1","9166","","","1","1"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","9","math_computation-8","math_computation","Math Fluency","1","32 + 15","47","47","1","1","1","9166","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","10","math_computation-9","math_computation","Math Fluency","1","47 \u2212 23","24","34","0","0","1","9166","","","1","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","11","math_computation-10","math_computation","Math Fluency","1","21 + 64","85","85","1","1","1","9166","","","2","2"',
      '"alloflow-packet-result/1","sample-blueheron7-check-2b","math-computation-g2","r5a3c2e10","B","check","BlueHeron7","2026-10-20T09:10:15-04:00","2026-10-20T09:12:17-04:00","122","12","math_computation-11","math_computation","Math Fluency","1","69 \u2212 34","35","35","1","1","1","9166","","","2","2"',
      '"#summary","sample-blueheron7-check-2b","items_given=12","attempted=12","correct=11","first_try=11","accuracy_pct=92","attempt=1","title=Math Fluency check (2B)"',
      '"#score","sample-blueheron7-check-2b","measure=math_dcpm","score=10","score_unit=digits_correct_per_minute","digits_correct=19","digits_possible=20","items_correct=11","items_attempted=12","time_limit_s=120","elapsed_s=110","hidden_s=0","completion=complete","prorated=1","scoring_version=3","form_version=2","attempt=1","flags="',
      '"#integrity","sha256","5fcf9b7d96d5b77a0c946fd51d5480b5e05d10bde74a95b3cbe1b51cdbad4c99","detects accidental edits, not deliberate ones"',
    ] },
    { name: 'Short-vowels__BlueHeron7__2026-10-27.csv', lines: [
      '"format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"',
      '"alloflow-packet-result/1","sample-blueheron7-practice-2","ws-short-vowels","r91b7d204","","practice","BlueHeron7","2026-10-27T16:05:44-04:00","2026-10-27T16:08:15-04:00","151","1","isolation-0","isolation","Find Sounds","1","bat","b","b","1","1","1","4200","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-2","ws-short-vowels","r91b7d204","","practice","BlueHeron7","2026-10-27T16:05:44-04:00","2026-10-27T16:08:15-04:00","151","2","isolation-1","isolation","Find Sounds","1","pin","n","n","1","1","1","4510","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-2","ws-short-vowels","r91b7d204","","practice","BlueHeron7","2026-10-27T16:05:44-04:00","2026-10-27T16:08:15-04:00","151","3","isolation-2","isolation","Find Sounds","1","mud","u","o | u","1","0","2","4820","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-2","ws-short-vowels","r91b7d204","","practice","BlueHeron7","2026-10-27T16:05:44-04:00","2026-10-27T16:08:15-04:00","151","4","blending-0","blending","Blend Sounds","1","chip","chip","chip","1","1","1","5130","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-2","ws-short-vowels","r91b7d204","","practice","BlueHeron7","2026-10-27T16:05:44-04:00","2026-10-27T16:08:15-04:00","151","5","blending-1","blending","Blend Sounds","1","slug","slug","slug","1","1","1","5440","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-2","ws-short-vowels","r91b7d204","","practice","BlueHeron7","2026-10-27T16:05:44-04:00","2026-10-27T16:08:15-04:00","151","6","missing_letter-0","missing_letter","Missing Letter","1","web","e","e","1","1","1","5750","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-2","ws-short-vowels","r91b7d204","","practice","BlueHeron7","2026-10-27T16:05:44-04:00","2026-10-27T16:08:15-04:00","151","7","missing_letter-1","missing_letter","Missing Letter","1","fin","i","i","1","1","1","6060","",""',
      '"alloflow-packet-result/1","sample-blueheron7-practice-2","ws-short-vowels","r91b7d204","","practice","BlueHeron7","2026-10-27T16:05:44-04:00","2026-10-27T16:08:15-04:00","151","8","missing_letter-2","missing_letter","Missing Letter","1","log","o","o","1","1","1","6370","",""',
      '"#summary","sample-blueheron7-practice-2","items_given=8","attempted=8","correct=8","first_try=7","accuracy_pct=100","title=Short vowels"',
      '"#integrity","sha256","2fcc0747064ec7e90bf8ee2ea0ce7da14ac67bef04d9d49651cec76b03fb7c13","detects accidental edits, not deliberate ones"',
    ] },
  ];
  // END SAMPLE FILES

  // Read-only export of psychometric helpers for tests and reuse.
  window.AlloPacketResultsUi = {
    evaluateAimlineRules: evaluateAimlineRules,
    analyzeMathCheckErrors: analyzeMathCheckErrors,
    buildProgressReportModel: buildProgressReportModel,
    buildMathSmallGroupBriefDocxModel: buildMathSmallGroupBriefDocxModel,
    buildStudentMathSummaryHtml: buildStudentMathSummaryHtml,
    buildPathwayReteachSheetHtml: buildPathwayReteachSheetHtml,
    buildPathwayWeekHref: buildPathwayWeekHref,
    buildPathwayLessonBlockHref: buildPathwayLessonBlockHref,
    routeMathPathwayStudio: routeMathPathwayStudio,
    pathwayStudioKeyForGroup: pathwayStudioKeyForGroup,
    summarizeLiteracyWaves: summarizeLiteracyWaves,
    getDiagCoachingSafe: getDiagCoachingSafe,
    exportAllStudentConferenceZip: exportAllStudentConferenceZip,
    getInstructionalReference: getInstructionalReference,
    getInstructionalReferenceForSeries: getInstructionalReferenceForSeries,
    ORF_INSTRUCTIONAL_REFS: ORF_INSTRUCTIONAL_REFS,
    MATH_DCPM_INSTRUCTIONAL_REFS: MATH_DCPM_INSTRUCTIONAL_REFS,
    SLOW_FACT_MS: SLOW_FACT_MS,
  };

  start();
})();
