// The math check maker (packets-check.html): three steps, then one check file.
// Everything happens in this tab. The page asks for nothing but the scripts it names: it fetches nothing,
// and its rule (connect-src 'none') makes the browser refuse if it tried. A check file has no sound and no
// pictures, so there is nothing else to get. The page runs without AI, and there is no account and no cookie.
// What it keeps on the device is listed under "About this page". The teacher code is never kept, and it is
// never put in an address: it is read from its box when the file is made and handed to the builder.
// 2026-11-13: a title for every check, a student's code name in the file, one file for each student in a .zip
// (packets_zip.js) and "Open a file I made" (packets_reopen.js readCheck), as on the other makers.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-check/1';
  var TRY_PAGE = 'packets-try.html';
  var OWN = 'own';
  // What each ready check asks of the learner. The name comes from the builder (the app's own name for it);
  // the grades, the time and the number of problems come from the problem sets, through the builder.
  // tests/packets_check_page.test.js compares every card with both.
  // item: what one thing to answer is called in the summary. Quantity Discrimination shows two numbers to
  // compare, which is a question; the other checks are problems to work out.
  var READY = [
    { id: 'quantity_discrimination', what: 'Tap the bigger of two numbers.', item: 'question' },
    // 2026-11-18: the real problem this card showed ("like __ + 8 = 14") moved to the card's worked example (cardExample).
    { id: 'missing_number', what: 'Type the number that is missing from a number sentence.' },
    { id: 'math_computation', what: 'Add, subtract, multiply or divide, a different mix for each grade.' },
  ];
  var OWN_NAME = 'My own problems';
  // The problem the My own problems card's example types (2026-11-18), looked at as a typed problem is (checkPart).
  var OWN_EXAMPLE = '6 x 4';
  var GRADE_ORDER = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  var TIME_CHOICES = [0, 60, 120, 180, 300];   // seconds; 0 is no clock
  var TIME_DEFAULT = 120;
  var OP_WORDS = [['add', 'add'], ['sub', 'subtract'], ['mul', 'multiply'], ['div', 'divide']];
  var CODE_MIN = 4, CODE_MAX = 64;             // the builder's own limits; it has the last word when the file is made
  var MAX_TYPED = 4000;
  var MAX_STUDENTS = 40;                       // "Make one for each student": files in one .zip, as on the other makers
  var NBSP = String.fromCharCode(0xA0);

  var doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  var el = function (tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  var setText = function (id, text) { var node = $(id); if (node) node.textContent = text; };
  var show = function (id, on) { var node = $(id); if (node) node.hidden = !on; };
  var has = function (object, key) { return !!object && Object.prototype.hasOwnProperty.call(object, key); };
  var count = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var listed = function (names) { return names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names.join(''); };
  var capital = function (text) { return text.charAt(0).toUpperCase() + text.slice(1); };
  var fileSize = function (bytes) { return bytes >= 1e6 ? (bytes / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1000)) + ' KB'; };
  var productName = function () { var node = $('product-name'); return node ? String(node.textContent || '').trim() : ''; };
  var said = function (error) { return String((error && error.message) || error || ''); };

  var loader, builder;
  var OPTIONAL_SCRIPT_LOADS = Object.create(null);
  var ALLOWED_OPTIONAL_SCRIPTS = {
    'word_sounds_take_home_loader.js': function () { return window.AlloWordSoundsTakeHome || null; },
    'packets_check_directions.js': function () { return window.AlloPacketCheckDirections || null; },
    'packets_docx.js': function () { return window.AlloPacketDocx || null; },
  };
  var FALLBACK_SAVE_CSV = 'Save results as a spreadsheet file (CSV)';
  var FALLBACK_CHECK_LABELS = {
    check_one_minute: '1 minute',
    check_minutes: '{n} minutes',
    check_seconds: '{n} seconds',
    check_ready_timed: 'You have {time}. Do as many as you can.',
    check_ready_untimed: 'There is no clock. Take your time.',
  };
  var FALLBACK_CHECK_ADAPTERS = {
    quantity_discrimination: {
      labels: { quantity_discrimination_question: 'Which number is bigger?' },
      prepare: function (p) {
        p = p || {};
        var whole = function (v) { return (typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) && Number.isSafeInteger(Number(v)) && Math.abs(Number(v)) <= 99999999; };
        if (!whole(p.left) || !whole(p.right)) return { missing: ['two whole numbers'] };
        var left = Number(p.left), right = Number(p.right);
        if (left === right) return { missing: ['two different numbers'] };
        var bigger = Math.max(left, right);
        if (p.answer != null && (!whole(p.answer) || Number(p.answer) !== bigger)) return { missing: ['an answer that is the bigger number'] };
        return { item: { word: left + ' or ' + right, left: left, right: right, answer: String(bigger) } };
      },
    },
    missing_number: {
      labels: { missing_number_question: 'What number is missing?', missing_number_label: '{problem}. Type the missing number.' },
      prepare: function (p) {
        p = p || {};
        var display = String(p.display == null ? '' : p.display).replace(/\s+/g, ' ').trim();
        if (!display || display.length > 40 || (display.match(/_{2,}/g) || []).length !== 1) return { missing: ['a problem with one blank written as __'] };
        if (p.answer == null || p.answer === '' || !Number.isSafeInteger(Number(p.answer)) || Math.abs(Number(p.answer)) > 99999999) return { missing: ['a whole-number answer'] };
        return { item: { word: display, display: display, answer: String(Number(p.answer)) } };
      },
    },
    math_computation: {
      labels: { math_computation_label: '{problem}. Type the answer.' },
      prepare: function (p) {
        p = p || {};
        var whole = function (v) { return v != null && v !== '' && Number.isSafeInteger(Number(v)) && Math.abs(Number(v)) <= 99999999; };
        if (p.a == null && p.b == null && p.display != null) {
          var display = String(p.display).replace(/\s+/g, ' ').trim();
          if (!display || display.length > 40) return { missing: ['a problem of 1 to 40 characters'] };
          if (!whole(p.answer)) return { missing: ['a whole-number answer'] };
          return { item: { word: display, display: display, answer: String(Number(p.answer)) } };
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
        if (p.op === 'div' && p.allowRemainder === true) item.remainder = true;
        return { item: item };
      },
    },
  };
  function checkAdapters() {
    var active = loader || window.AlloWordSoundsTakeHome;
    if (active && active.CHECK_ADAPTERS) return active.CHECK_ADAPTERS;
    return FALLBACK_CHECK_ADAPTERS;
  }
  function checkLabels() {
    var active = loader || window.AlloWordSoundsTakeHome;
    if (active && active.CHECK_LABELS) return active.CHECK_LABELS;
    return FALLBACK_CHECK_LABELS;
  }
  function ensureOptionalScript(file) {
    var getter = has(ALLOWED_OPTIONAL_SCRIPTS, file) ? ALLOWED_OPTIONAL_SCRIPTS[file] : null;
    if (!getter) return Promise.resolve(null);
    var readyVal = getter();
    if (readyVal) {
      if (file === 'word_sounds_take_home_loader.js') loader = readyVal;
      return Promise.resolve(readyVal);
    }
    if (!doc || !doc.head) return Promise.resolve(null);
    if (!OPTIONAL_SCRIPT_LOADS[file]) {
      OPTIONAL_SCRIPT_LOADS[file] = new Promise(function (resolve) {
        var settled = false;
        var sc = doc.createElement('script');
        var finish = function () {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          sc.onload = sc.onerror = null;
          if (sc.parentNode) sc.parentNode.removeChild(sc);
          var val = getter();
          if (file === 'word_sounds_take_home_loader.js' && val) {
            loader = val;
            if (val.DEFAULT_LABELS && val.DEFAULT_LABELS.save_csv) setText('csv-label', val.DEFAULT_LABELS.save_csv);
          }
          if (!val) delete OPTIONAL_SCRIPT_LOADS[file];
          resolve(val || null);
        };
        var timer = setTimeout(finish, 8000);
        sc.src = file;
        sc.onload = sc.onerror = finish;
        try {
          doc.head.appendChild(sc);
        } catch (_) {
          finish();
        }
      });
    }
    return OPTIONAL_SCRIPT_LOADS[file];
  }
  function needsDirectionsScript() {
    return true;
  }
  function ensureBuildScripts(todo) {
    var loads = [];
    if (!loader && window.AlloWordSoundsTakeHome) loader = window.AlloWordSoundsTakeHome;
    if (!loader || typeof loader.buildHtml !== 'function') loads.push(ensureOptionalScript('word_sounds_take_home_loader.js'));
    if (needsDirectionsScript(todo) && !window.AlloPacketCheckDirections) loads.push(ensureOptionalScript('packets_check_directions.js'));
    if (!loads.length) return null;
    return Promise.all(loads).then(function () {
      if (!loader && window.AlloWordSoundsTakeHome) loader = window.AlloWordSoundsTakeHome;
      return loader;
    });
  }
  var bank = {};            // the problem sets, under the names the builder asks for
  var ready = [];           // the ready checks this page can make
  var lessons = {};         // one lesson for each check, grade and version, as the builder makes it
  var state = null;
  var step = 1;
  var ownRows = [], ownStop = '', ownTimer = 0;
  var fallbackTitle = '';
  var buildTimer = 0, buildRun = 0, built = null, fileUrl = '', batchFile = null, batchBusy = false;
  var previewOmit = {}, previewOmitKey = '', previewSession = null, inPreviewAction = false;
  function formEditKey(id, grade, version, untimed) { return id + '|' + grade + '|' + version + '|' + !!untimed; }
  function stopPreviewSession() {
    if (previewSession) { try { previewSession.stop(); } catch (_) {} previewSession = null; }
  }
  function resetPreview(stopSession) {
    previewOmit = {};
    previewOmitKey = '';
    if (stopSession) stopPreviewSession();
  }

  // untimed (an accommodation) is for one student's file: it is not kept, so the page never opens with it on.
  // title: the title of your own problems; readyTitle (2026-11-13): a title for a ready check, empty for the builder's own.
  // learner (2026-11-13): a student's code name for the file. It is not kept: the next file is often for someone else.
  function defaults() { return { check: '', grades: {}, version: '', problems: '', title: '', readyTitle: '', time: TIME_DEFAULT, skip: true, allowRemainders: false, untimed: false, timeMultiplier: 1, verticalMath: false, hideTimer: false, readAloud: false, learner: '', stationMode: false, homeLanguages: [] }; }

  // ---------------------------------------------------------------------------
  // What this page keeps: the last choices, in this browser only. Never the teacher code or a code name.
  // ---------------------------------------------------------------------------
  var drafts = null;
  function remember() {
    if (drafts) return drafts.saveLocal();
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, check: state.check, grades: state.grades, version: state.version,
        problems: state.problems, title: state.title, readyTitle: state.readyTitle, time: state.time, skip: state.skip,
        allowRemainders: !!state.allowRemainders, homeLanguages: Array.isArray(state.homeLanguages) ? state.homeLanguages.slice() : [],
        stationMode: !!state.stationMode }));
    } catch (_) { /* a browser that cannot keep them still works */ }
  }
  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  var hadSavedMakerState = false;
  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', form: '', bilingualLang: '' };
    try {
      if (!window.localStorage || typeof window.localStorage.getItem !== 'function') return empty;
      var _h = window.AlloPacketStudioHelpers;
      var raw = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, SHARED_UDL_KEY, null) : window.localStorage.getItem(SHARED_UDL_KEY);
      if (!raw) return empty;
      var parsed = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(raw, { fallback: null })
        : JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
      var f = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      var p = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      var bi = typeof parsed.bilingualLang === 'string' ? parsed.bilingualLang.trim().toLowerCase() : '';
      return {
        fontFamily: (f === 'arial' || f === 'lexend' || f === 'atkinson' || f === 'opendyslexic' || f === 'andika') ? f : '',
        pageSize: (p === 'letter' || p === 'a4') ? p : '',
        form: '',
        bilingualLang: /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(bi) ? bi : ''
      };
    } catch (_) {
      return empty;
    }
  }
  function pickSelectOption(sel, preferred) {
    if (!sel || !sel.options) return;
    var want = String(preferred || '');
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value === want) { sel.value = want; return; }
    }
  }
  function applySharedUdlPrintControls() {
    var udl = readSharedUdlDefaults();
    if (udl.fontFamily) {
      pickSelectOption($('f-math-print-font'), udl.fontFamily);
      pickSelectOption($('f-lit-font'), udl.fontFamily);
    }
    if (udl.pageSize) {
      pickSelectOption($('f-docx-page-size'), udl.pageSize);
      pickSelectOption($('f-lit-page-size'), udl.pageSize);
    }
  }
  function recall() {
    var fresh = defaults(), saved = null;
    try {
      var _h = window.AlloPacketStudioHelpers;
      var rawSaved = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, STORE_KEY, null) : window.localStorage.getItem(STORE_KEY);
      saved = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(rawSaved || 'null', { fallback: null })
        : JSON.parse(rawSaved || 'null', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (_) { saved = null; }
    if (!saved || saved.v !== 1) {
      hadSavedMakerState = false;
      var udlInit = readSharedUdlDefaults();
      if (udlInit.bilingualLang) fresh.homeLanguages = [udlInit.bilingualLang];
      return fresh;
    }
    hadSavedMakerState = true;
    if (saved.check === OWN || readyRow(saved.check)) fresh.check = saved.check;
    ready.forEach(function (row) {
      var grade = saved.grades && typeof saved.grades === 'object' && has(saved.grades, row.id) ? saved.grades[row.id] : '';
      if (row.grades.indexOf(grade) >= 0) fresh.grades[row.id] = grade;
    });
    if (typeof saved.version === 'string' && /^[A-Z]$/.test(saved.version)) fresh.version = saved.version;
    if (typeof saved.problems === 'string') fresh.problems = saved.problems.slice(0, MAX_TYPED);
    if (typeof saved.title === 'string') fresh.title = saved.title.slice(0, 80);
    if (typeof saved.readyTitle === 'string') fresh.readyTitle = saved.readyTitle.slice(0, 80);
    if (TIME_CHOICES.indexOf(saved.time) >= 0) fresh.time = saved.time;
    if (typeof saved.skip === 'boolean') fresh.skip = saved.skip;
    if (typeof saved.allowRemainders === 'boolean') fresh.allowRemainders = saved.allowRemainders;
    if (typeof saved.stationMode === 'boolean') fresh.stationMode = saved.stationMode;
    if (Array.isArray(saved.homeLanguages)) {
      fresh.homeLanguages = saved.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); })
        .filter(function (c, i, arr) { return /^[a-z]{2,3}$/.test(c) && arr.indexOf(c) === i; });
    }
    return fresh;
  }

  // ---------------------------------------------------------------------------
  // The ready checks, read from the problem sets through the builder
  // ---------------------------------------------------------------------------
  function byGrade(a, b) {
    var x = GRADE_ORDER.indexOf(a), y = GRADE_ORDER.indexOf(b);
    if (x < 0 || y < 0) return x < 0 && y < 0 ? (a < b ? -1 : a > b ? 1 : 0) : x < 0 ? 1 : -1;
    return x - y;
  }
  function formLesson(id, grade, version, untimed, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var mult = untimed ? 1 : (o.timeMultiplier === 1.5 || o.timeMultiplier === 2 ? o.timeMultiplier : 1);
    var vMath = !!o.verticalMath, hTimer = !!o.hideTimer, rAloud = !!o.readAloud;
    var key = id + '|' + grade + '|' + version + (untimed ? '|untimed' : (mult > 1 ? '|x' + mult : '')) + (vMath ? '|v' : '') + (hTimer ? '|ht' : '') + (rAloud ? '|ra' : '');
    if (!has(lessons, key)) {
      try {
        var req = { bank: bank, measure: id, grade: grade, form: version, untimed: !!untimed };
        if (mult > 1) req.timeMultiplier = mult;
        if (vMath) req.verticalMath = true;
        if (hTimer) req.hideTimer = true;
        if (rAloud) req.readAloud = true;
        lessons[key] = builder.lessonFromMathForm(req);
      } catch (_) { lessons[key] = null; }
    }
    return lessons[key];
  }
  function versionsOf(id, grade) {
    var measure = builder.MEASURES[id], sets = measure ? bank[measure.bank] : null;
    var forms = sets && has(sets, grade) && sets[grade] && typeof sets[grade] === 'object' ? sets[grade] : {};
    return Object.keys(forms).sort().filter(function (version) { return !!formLesson(id, grade, version); });
  }
  function readyRow(id) {
    for (var i = 0; i < ready.length; i++) if (ready[i].id === id) return ready[i];
    return null;
  }
  function scoredItems(lesson) { return lesson.blocks[0].items.filter(function (item) { return !item.practice; }); }
  function minutes(seconds) { return seconds % 60 === 0 ? count(seconds / 60, 'minute') : count(seconds, 'second'); }
  function gradeWord(grade, first) { return grade === 'K' ? (first ? 'Kindergarten' : 'kindergarten') : (first ? 'Grade ' : 'grade ') + grade; }
  // "Kindergarten and grade 1", "Kindergarten to grade 5": the grades a check has, in words.
  function gradeSpan(grades) {
    var names = grades.map(function (grade, i) { return gradeWord(grade, i === 0); });
    var at = grades.map(function (grade) { return GRADE_ORDER.indexOf(grade); });
    var inARow = at.every(function (n, i) { return n >= 0 && (i === 0 || n === at[i - 1] + 1); });
    if (names.length === 2) return names[0] + ' and ' + names[1];
    return names.length > 2 && inARow ? names[0] + ' to ' + names[names.length - 1] : listed(names);
  }
  function readReady() {
    var out = [];
    READY.forEach(function (card) {
      var measure = builder.MEASURES && has(builder.MEASURES, card.id) ? builder.MEASURES[card.id] : null;
      var sets = measure ? window[measure.bank] : null;
      if (!measure || !sets || typeof sets !== 'object') return;
      bank[measure.bank] = sets;
      var grades = Object.keys(sets).filter(function (grade) { return versionsOf(card.id, grade).length > 0; }).sort(byGrade);
      if (!grades.length) return;
      var limits = [];
      grades.forEach(function (grade) {
        versionsOf(card.id, grade).forEach(function (version) {
          var limit = formLesson(card.id, grade, version).timeLimitS;
          if (limits.indexOf(limit) < 0) limits.push(limit);
        });
      });
      limits.sort(function (a, b) { return a - b; });
      // The card's worked example is a real problem: the first one of grade 1, version A, when there is one (cardExample).
      var shown = formLesson(card.id, '1', 'A') || formLesson(card.id, grades[0], versionsOf(card.id, grades[0])[0]);
      var what = card.what;
      var time = limits.length > 1 ? minutes(limits[0]) + ' to ' + minutes(limits[limits.length - 1]) : minutes(limits[0]);
      out.push({ id: card.id, name: measure.name, slug: measure.slug, what: what, grades: grades, item: card.item || 'problem', example: cardExample(card.id, scoredItems(shown)[0]),
        line: what + ' ' + capital(time) + '. ' + gradeSpan(grades) + '.' + (measure.unit === 'digits_correct_per_minute' ? ' Scored by digits correct per minute.' : '') });
    });
    return out;
  }
  // A card's worked example (2026-11-18): the problem as the file shows it (the adapter's own prepare step), then the
  // question in the file's words: its question label, or for Math Fluency its "{problem}. Type the answer." label.
  // Its spaces do not break (2026-11-13, teacher-journey L11): "__ + 8 = 14" stays on one line at any width.
  // tests/packets_maker_examples.test.js works each one out again from the builder.
  function cardExample(id, item) {
    var adapter = checkAdapters()[id], words = (adapter && adapter.labels) || {}, made = null;
    try { made = adapter.prepare(item, {}); } catch (_) { made = null; }
    if (!made || !made.item) return '';
    var problem = String(made.item.word).replace(/ /g, NBSP);
    var ask = words[id + '_question'] ? problem + '. ' + words[id + '_question'] : String(words[id + '_label'] || '').replace('{problem}', function () { return problem; });
    return ask ? 'Example: ' + ask + ' Answer: ' + made.item.answer + '.' : '';
  }
  function ownExample() {
    var seen = checkPart(OWN_EXAMPLE), label = checkAdapters().math_computation.labels.math_computation_label;
    return seen.ok && label ? 'Example: You type ' + OWN_EXAMPLE + '. The student sees ' + label.replace('{problem}', function () { return String(seen.text).replace(/ /g, NBSP); }) + ' Answer: ' + seen.answer + '.' : '';
  }
  // What one version holds, in numbers: said at step 2 and again in the summary.
  function mixOf(lesson) {
    var items = scoredItems(lesson), top = 0;
    var ops = OP_WORDS.filter(function (row) { return items.some(function (item) { return item.op === row[0]; }); }).map(function (row) { return row[1]; });
    items.forEach(function (item) {
      ['a', 'b', 'left', 'right', 'answer'].forEach(function (key) { if (typeof item[key] === 'number' && item[key] > top) top = item[key]; });
      (String(item.display || '').match(/\d+/g) || []).forEach(function (n) { if (Number(n) > top) top = Number(n); });
    });
    return (ops.length ? capital(listed(ops)) + '. ' : '') + 'Numbers up to ' + top + '.';
  }

  // ---------------------------------------------------------------------------
  // Step 1: which check
  // ---------------------------------------------------------------------------
  function drawCards() {
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="check"]'), function (radio) {
      var label = radio.parentNode, example = label.querySelector('.choice-example');
      if (radio.value === OWN) { if (example) example.textContent = ownExample(); return; }
      var row = readyRow(radio.value);
      label.hidden = !row;
      if (!row) return;
      label.querySelector('.choice-name').textContent = row.name;
      label.querySelector('.choice-line').textContent = row.line;
      if (example) example.textContent = row.example;
    });
  }
  function syncRadios(name, value) {
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="' + name + '"]'), function (radio) {
      radio.checked = radio.value === value;
      radio.parentNode.classList.toggle('is-on', radio.checked);
    });
  }
  function syncCheck() {
    var mine = state.check === OWN;
    syncRadios('check', state.check);
    setText('tab-2-name', mine ? 'Your problems' : 'Grade and version');
    setText('step-2-title', mine ? 'Your problems' : 'Grade and version');
    setText('next-1', mine ? 'Next: type the problems' : 'Next: grade and version');
    if (state.check) setText('step-1-problem', '');
  }

  // ---------------------------------------------------------------------------
  // Step 2, a ready check: grade and version
  // ---------------------------------------------------------------------------
  function drawRadios(hostId, name, rows, value, describedBy, onChange) {
    var host = $(hostId);
    host.textContent = '';
    rows.forEach(function (row) {
      var label = el('label', 'radio'), radio = el('input');
      radio.type = 'radio';
      radio.name = name;
      radio.value = row[0];
      if (describedBy) radio.setAttribute('aria-describedby', describedBy);
      radio.checked = row[0] === value;
      radio.addEventListener('change', function () { if (radio.checked) onChange(row[0]); });
      label.appendChild(radio);
      label.appendChild(doc.createTextNode(' ' + row[1]));
      label.classList.toggle('is-on', radio.checked);
      host.appendChild(label);
    });
  }
  function gradeNow() {
    var row = readyRow(state.check), grade = row && has(state.grades, row.id) ? state.grades[row.id] : '';
    return row && row.grades.indexOf(grade) >= 0 ? grade : '';
  }
  // The versions of the chosen grade (before a grade is chosen, of the first grade).
  function versionsNow() { var row = readyRow(state.check); return row ? versionsOf(row.id, gradeNow() || row.grades[0]) : []; }
  function versionNow() { var versions = versionsNow(); return versions.indexOf(state.version) >= 0 ? state.version : versions[0] || ''; }
  function drawVersions() {
    drawRadios('versions', 'version', versionsNow().map(function (version) { return [version, 'Version ' + version]; }), versionNow(), 'version-hint', function (version) {
      state.version = version;
      resetPreview(false);
      remember();
      syncRadios('version', version);
      drawFormLine();
    });
  }
  function currentCheckExtras() {
    return {
      timeMultiplier: (!state || state.untimed) ? 1 : (state.timeMultiplier === 1.5 || state.timeMultiplier === 2 ? state.timeMultiplier : 1),
      verticalMath: !!(state && state.verticalMath),
      hideTimer: !!(state && state.hideTimer),
      readAloud: !!(state && state.readAloud),
    };
  }
  function drawFormLine() {
    var grade = gradeNow();
    if (!grade) { setText('form-line', 'Choose a grade.'); setText('form-sub', ''); return; }
    var extras = currentCheckExtras();
    var lesson = formLesson(state.check, grade, versionNow(), state.untimed, extras);
    var items = lesson.blocks[0].items, practice = items.length - scoredItems(lesson).length;
    var extTag = (!state.untimed && extras.timeMultiplier > 1) ? (' (' + extras.timeMultiplier + 'x extended time)') : '';
    setText('form-line', count(scoredItems(lesson).length, readyRow(state.check).item) + '. ' + (lesson.timeLimitS ? capital(minutes(lesson.timeLimitS)) + extTag : state.untimed ? 'Untimed: no clock' : 'No clock') + '. '
      + (practice ? count(practice, 'practice question') + ' first.' : 'No practice questions.'));
    setText('form-sub', mixOf(lesson));
    setText('step-2-problem', '');
  }
  function drawUntimed() {
    var row = readyRow(state.check), box = $('f-untimed');
    if (!row || !box) return;
    box.checked = !!state.untimed;
    box.parentNode.classList.toggle('is-on', box.checked);
    var extSel = $('f-ext-time');
    if (extSel) {
      extSel.disabled = !!state.untimed;
      extSel.value = state.untimed ? '1' : String(state.timeMultiplier === 1.5 || state.timeMultiplier === 2 ? state.timeMultiplier : 1);
    }
    if (box.checked || (state.timeMultiplier > 1)) $('untimed-box').open = true;
    setText('untimed-item', row.item);
    show('untimed-rate', builder.MEASURES[row.id].unit === 'digits_correct_per_minute');
  }
  function drawCheckSupports() {
    var vBox = $('f-vertical-math'), hBox = $('f-hide-timer'), rBox = $('f-read-aloud');
    if (vBox) { vBox.checked = !!state.verticalMath; vBox.parentNode.classList.toggle('is-on', vBox.checked); }
    if (hBox) { hBox.checked = !!state.hideTimer; hBox.parentNode.classList.toggle('is-on', hBox.checked); }
    if (rBox) { rBox.checked = !!state.readAloud; rBox.parentNode.classList.toggle('is-on', rBox.checked); }
  }
  function drawReady() {
    var row = readyRow(state.check);
    setText('ready-intro', row.name + '. ' + row.what);
    drawUntimed();
    drawRadios('grades', 'grade', row.grades.map(function (grade) { return [grade, gradeWord(grade, true)]; }), gradeNow(), '', function (grade) {
      state.grades[row.id] = grade;
      resetPreview(false);
      remember();
      syncRadios('grade', grade);
      drawVersions();
      drawFormLine();
    });
    drawVersions();
    drawFormLine();
  }

  // ---------------------------------------------------------------------------
  // Step 2, my own problems: each one is looked at by the builder, with its reason in plain words
  // ---------------------------------------------------------------------------
  // Clean pasted worksheet lines: strip BOM, numbering/bullets, empty trailing "= / = ? / = ___", and typographic operators.
  function cleanProblemPart(raw) {
    var s = String(raw || '').replace(/^\uFEFF/, '').trim();
    if (!s) return '';
    s = s.replace(/^(?:\d+\s*[.)]\s+|[\u2022\u25e6\u25aa\u2023\u2043*\-]\s+)/, '').trim();
    s = s.replace(/\s*=\s*(?:[?\uff1f_.\u2026\s]*)$/, '').trim();
    s = s.replace(/[\u2013\u2014]/g, '\u2212').replace(/[\u00b7\u22c5]/g, '\u00d7');
    s = s.replace(/=\s*\u2212(\d+)$/, '= -$1');
    return s;
  }
  function typedParts() {
    return String(state.problems || '').replace(/^\uFEFF/, '').split(/[,;\r\n]+/).map(cleanProblemPart).filter(Boolean);
  }
  // The builder's reason for one problem, without its "Problem 1:".
  function reason(error) {
    return capital(said(error).replace(/^Problem [^:]*: /, '').replace(/^".*" is not a problem\./, 'This is not a problem.'));
  }
  function checkPart(part) {
    var out = function (says) { return { text: part, ok: false, says: says }; };
    var parsed, problem, given = null, builtOne, raw, act, made;
    // A number with a decimal point ("2.5 + 1") is a problem, with a number this check does not take.
    if (/\d\.\d|(?:^|[^\d])\.\d/.test(part)) return out('Whole numbers only.');
    try { parsed = builder.parseProblems(part); } catch (error) { return out(reason(error)); }
    if (parsed.length !== 1) return out('This is not a problem.');
    problem = parsed[0];
    // "7 + 8 = 15": the left side is a plain problem, so it is held to the same rules and the answer has to agree.
    if (problem.display != null && !/_{2,}/.test(problem.display)) {
      var inner = null;
      try { inner = builder.parseProblems(problem.display); } catch (_) { inner = null; }
      if (inner && inner.length === 1 && inner[0].display == null && inner[0].left == null) { given = problem.answer; problem = inner[0]; }
    }
    // 2026-12-07: state is not read yet when the page first draws its examples; reading it then threw, and the
    // example under "Your own problems" came out empty.
    try { builtOne = builder.lessonFromMathProblems({ problems: [problem], allowRemainders: !!(state && state.allowRemainders) }); } catch (error) { return out(reason(error)); }
    act = builtOne.blocks[0].activity;
    raw = builtOne.blocks[0].items[0];
    try { made = checkAdapters()[act].prepare(raw, {}); } catch (_) { made = null; }
    if (!made || !made.item) return out('This cannot be used' + (made && made.missing ? ': it needs ' + made.missing.join(', ') : '') + '.');
    if (given != null && String(given) !== made.item.answer) return out(made.item.word + ' is ' + made.item.answer + ', not ' + given + '.');
    // An answer below 0 is shown with the minus sign the problems use (U+2212), not a hyphen (2026-11-13, teacher-journey pass).
    var isStated = problem.display != null && !/_{2,}/.test(problem.display);
    return { text: made.item.word, ok: true, problem: problem, answer: made.item.answer, says: 'Ready. The answer ' + (isStated ? 'you gave is ' : 'is ') + String(made.item.answer).replace(/^-/, '−') + '.' };
  }
  // Answers below 0 are allowed; the teacher is told, in case one was typed the wrong way round (3 - 5 for 5 - 3). 2026-11-13.
  function belowZero(rows) {
    var below = rows.filter(function (row) { return row.ok && /^-/.test(row.answer); });
    if (!below.length) return '';
    return (below.length === 1 ? below[0].text + ' has an answer below 0' : count(below.length, 'problem') + ' have an answer below 0 (' + listed(below.slice(0, 3).map(function (row) { return row.text; })) + (below.length > 3 ? ' and more' : '') + ')')
      + ': the keypad in the file gets a minus key. Change ' + (below.length === 1 ? 'it' : 'them') + ' if that is not what you meant.';
  }
  function ownLesson() {
    var extras = currentCheckExtras();
    var req = { title: state.title, problems: ownRows.filter(function (row) { return row.ok; }).map(function (row) { return row.problem; }),
      timeLimitS: state.time || null, allowSkip: state.skip, allowRemainders: !!state.allowRemainders };
    if (extras.verticalMath) req.verticalMath = true;
    if (extras.hideTimer) req.hideTimer = true;
    if (extras.readAloud) req.readAloud = true;
    return builder.lessonFromMathProblems(req);
  }
  function updateOwnLengthWarn() {
    var warnEl = $('own-length-warn');
    if (!warnEl) return;
    var good = ownRows.filter(function (row) { return row.ok; }).length;
    var secs = Number(state.time) || 0;
    var needed = secs > 0 ? Math.min(60, Math.round((secs / 60) * 20)) : 0;
    var parts = [];
    if (!ownStop && good > 0 && needed > 0 && good < needed) {
      parts.push('With ' + count(good, 'problem') + ' on a ' + minutes(secs) + ' clock, fast students may finish before time runs out. Add more problems (aim for at least ' + needed + ') or choose a shorter clock so the check runs the full time.');
    }
    if (!ownStop && secs > 0) {
      var dirBank = window.AlloPacketCheckDirections;
      var timeLine = builder && typeof builder.readyTimeLine === 'function' && loader && loader.CHECK_LABELS
        ? builder.readyTimeLine(loader.CHECK_LABELS, secs)
        : '';
      var hasRecordedTime = !!(dirBank && dirBank.clips && timeLine && typeof dirBank.clips[timeLine] === 'string' && dirBank.clips[timeLine].indexOf('data:audio/') === 0);
      if (dirBank && dirBank.clips && timeLine && !hasRecordedTime) {
        parts.push('Note: the pre-recorded directions clip covers task and one-try rules, not ' + minutes(secs) + '. Read the time limit aloud before starting.');
      }
    }
    if (parts.length) {
      warnEl.textContent = parts.join(' ');
      warnEl.hidden = false;
    } else {
      warnEl.textContent = '';
      warnEl.hidden = true;
    }
  }
  function removeProblemAt(removeIdx) {
    var parts = typedParts();
    var kept = parts.filter(function (_, i) { return i !== removeIdx; });
    state.problems = kept.join('\n').slice(0, MAX_TYPED);
    if ($('f-problems')) $('f-problems').value = state.problems;
    remember();
    drawOwn();
  }
  function appendQuickProblems(rawText) {
    var incoming = String(rawText || '').replace(/^\uFEFF/, '').split(/[,;\r\n]+/).map(cleanProblemPart).filter(Boolean);
    if (!incoming.length) return false;
    var existing = typedParts();
    var merged = existing.concat(incoming);
    state.problems = merged.join('\n').slice(0, MAX_TYPED);
    if ($('f-problems')) $('f-problems').value = state.problems;
    remember();
    drawOwn();
    return true;
  }
  function mountChkQuickRecipes() {
    var step1 = $('step-1');
    if (!step1 || $('chk-quick-recipes')) return;
    var anchor = step1.querySelector('fieldset');
    var CHK_RECIPES = [
      {
        id: 'add-20',
        label: '1-Min Addition Facts to 20',
        title: '1-Min Addition Facts to 20',
        problems: ['2 + 5', '4 + 7', '6 + 6', '8 + 5', '9 + 4', '7 + 6', '8 + 8', '9 + 7', '5 + 8', '6 + 9', '7 + 8', '9 + 8', '8 + 6', '11 + 5', '12 + 6', '13 + 4', '10 + 9', '14 + 5', '11 + 7', '12 + 8'],
      },
      {
        id: 'sub-20',
        label: '1-Min Subtraction Within 20',
        title: '1-Min Subtraction Within 20',
        problems: ['9 - 4', '10 - 3', '12 - 5', '11 - 6', '13 - 7', '14 - 8', '15 - 6', '16 - 9', '17 - 8', '18 - 9', '14 - 5', '13 - 4', '12 - 7', '15 - 8', '16 - 7', '17 - 9', '19 - 6', '20 - 8', '18 - 7', '20 - 11'],
      },
      {
        id: 'mul-facts',
        label: '1-Min Multiplication Facts',
        title: '1-Min Multiplication Facts',
        problems: ['2 x 3', '3 x 4', '4 x 5', '5 x 6', '6 x 3', '7 x 2', '8 x 3', '9 x 2', '4 x 6', '5 x 7', '6 x 6', '7 x 4', '8 x 4', '9 x 3', '6 x 7', '7 x 8', '8 x 6', '9 x 5', '8 x 8', '9 x 7'],
      },
      {
        id: 'mixed-ops',
        label: '1-Min Mixed Operations',
        title: '1-Min Mixed Operations',
        problems: ['6 + 7', '14 - 6', '4 x 5', '24 / 6', '8 + 9', '17 - 8', '6 x 7', '36 / 9', '9 + 5', '15 - 7', '8 x 4', '28 / 7', '7 + 8', '19 - 6', '5 x 9', '42 / 6', '11 + 6', '18 - 9', '7 x 6', '48 / 8'],
      },
    ];
    var wrap = el('div', 'quick-classroom-recipes');
    wrap.id = 'chk-quick-recipes';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Quick-start check recipes');
    wrap.appendChild(el('span', 'quick-classroom-recipes-head', 'Quick-start check recipes'));
    var row = el('div', 'quick-classroom-recipes-row');
    var status = el('p', 'hint quick-classroom-recipes-status');
    status.id = 'chk-quick-recipes-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');

    var btns = [];
    CHK_RECIPES.forEach(function (rec) {
      var btn = el('button', 'btn btn-small', rec.label);
      btn.type = 'button';
      btn.setAttribute('data-chk-recipe', rec.id);
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', function () {
        state.check = OWN;
        state.problems = rec.problems.join('\n');
        state.time = 60;
        state.skip = true;
        state.allowRemainders = false;
        state.title = rec.title;
        if ($('f-problems')) $('f-problems').value = state.problems;
        resetPreview(false);
        remember();
        syncCheck();
        drawOwnPanel();
        btns.forEach(function (other) {
          other.setAttribute('aria-pressed', String(other === btn));
        });
        status.textContent = 'Loaded recipe: ' + rec.label + ' (20 problems, 1 minute). Press Next to review or adjust.';
      });
      btns.push(btn);
      row.appendChild(btn);
    });
    wrap.appendChild(row);
    wrap.appendChild(status);
    if (anchor) step1.insertBefore(wrap, anchor);
    else step1.appendChild(wrap);
  }
  function mountQuickProblemBar() {
    var area = $('f-problems');
    if (!area || !area.parentNode || $('chk-quick-problem')) return;
    var row = el('p', 'v-quick-row');
    var inp = el('input');
    inp.type = 'text';
    inp.id = 'chk-quick-problem';
    inp.maxLength = 100;
    inp.autocomplete = 'off';
    inp.spellcheck = false;
    inp.placeholder = 'Quick add a problem, e.g. 24 / 6 or 7 x 8 (press Enter)';
    inp.setAttribute('aria-label', 'Quick add a math problem');
    var addBtn = el('button', 'btn btn-small', '+ Add problem');
    addBtn.type = 'button';
    addBtn.id = 'chk-quick-add';
    var preview = el('p', 'hint', '');
    preview.id = 'chk-quick-preview';
    preview.hidden = true;
    var syncPreview = function () {
      var raw = String(inp.value || '').trim();
      if (!raw) {
        preview.textContent = '';
        preview.hidden = true;
        return;
      }
      var parts = raw.split(/[,;\r\n]+/).map(cleanProblemPart).filter(Boolean);
      if (parts.length > 1) {
        preview.textContent = 'Ready to add ' + count(parts.length, 'problem') + '.';
        preview.hidden = false;
        return;
      }
      var res = checkPart(parts[0] || raw);
      preview.textContent = res.ok ? (res.text + ' — ' + res.says) : res.says;
      preview.hidden = false;
    };
    var commit = function () {
      var val = String(inp.value || '').trim();
      if (!val) { inp.focus(); return; }
      appendQuickProblems(val);
      inp.value = '';
      syncPreview();
      inp.focus();
    };
    inp.addEventListener('input', syncPreview);
    addBtn.addEventListener('click', commit);
    inp.addEventListener('keydown', function (ev) {
      if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
      if (ev.key === 'Enter') {
        ev.preventDefault();
        commit();
      }
    });
    row.appendChild(inp);
    row.appendChild(addBtn);
    area.parentNode.insertBefore(row, area);
    area.parentNode.insertBefore(preview, area);
  }
  function drawOwn() {
    clearTimeout(ownTimer);
    var parts = typedParts(), list = $('own-list');
    ownRows = parts.map(checkPart);
    list.textContent = '';
    ownRows.forEach(function (row, idx) {
      var item = el('li', row.ok ? 'is-ok' : 'is-out');
      item.appendChild(el('span', 'w', row.text));
      item.appendChild(el('span', 's', row.says));
      var rmBtn = el('button', 'btn btn-text btn-small v-word-rm', 'Remove');
      rmBtn.type = 'button';
      rmBtn.setAttribute('data-remove-problem', String(idx));
      rmBtn.setAttribute('aria-label', 'Remove ' + row.text);
      rmBtn.addEventListener('click', function () { removeProblemAt(idx); });
      item.appendChild(rmBtn);
      list.appendChild(item);
    });
    var good = ownRows.filter(function (row) { return row.ok; }).length, bad = ownRows.length - good;
    var line = good + ' of ' + count(ownRows.length, 'problem') + ' can be used.';
    ownStop = '';
    if (!parts.length) { line = 'Type or paste your problems above.'; ownStop = 'Type at least one problem to go on.'; }
    else if (bad) ownStop = count(bad, 'problem') + ' cannot be used. Change ' + (bad === 1 ? 'it' : 'them') + ' or take ' + (bad === 1 ? 'it' : 'them') + ' out to go on.';
    else { try { ownLesson(); } catch (error) { line = ownStop = said(error); } }
    if (!ownStop && belowZero(ownRows)) line += ' ' + belowZero(ownRows);
    setText('own-line', line);
    updateOwnLengthWarn();
    show('own-example-row', !parts.length);
    if (!ownStop) setText('step-2-problem', '');
  }
  function drawOwnPanel() {
    if ($('f-problems').value !== state.problems) $('f-problems').value = state.problems;
    drawRadios('times', 'time', TIME_CHOICES.map(function (seconds) { return [String(seconds), seconds ? minutes(seconds) : 'No clock']; }), String(state.time), 'time-hint', function (value) {
      state.time = Number(value);
      remember();
      syncRadios('time', value);
      updateOwnLengthWarn();
    });
    $('f-skip').checked = state.skip;
    $('f-skip').parentNode.classList.toggle('is-on', state.skip);
    if ($('f-remainders')) {
      $('f-remainders').checked = !!state.allowRemainders;
      $('f-remainders').parentNode.classList.toggle('is-on', !!state.allowRemainders);
    }
    drawOwn();
  }

  // ---------------------------------------------------------------------------
  // The teacher code: read from its box, never kept
  // ---------------------------------------------------------------------------
  function codeNow() { var box = $('f-code'); return box ? String(box.value || '').trim() : ''; }
  function codeProblem() {
    var code = codeNow();
    if (code && code.length < CODE_MIN) return 'The teacher code needs ' + CODE_MIN + ' or more characters.';
    if (code.length > CODE_MAX) return 'The teacher code can have ' + CODE_MAX + ' characters at most.';
    return '';
  }
  // The line under the box says only what the hints above do not (2026-11-13, teacher-journey L10): a problem with the
  // code, or that the answers screen will ask for it. With no code it is empty: the hint already says what that means.
  function drawCode() {
    var stop = codeProblem();
    setText('code-line', stop || (codeNow() ? 'The answers screen will ask for this code.' : ''));
  }
  // The box hides the code as it is typed: a class may be looking at the screen. "Show" lets the teacher read it
  // back. The button keeps its name and says, with aria-pressed, whether the code is shown.
  function showCode(on) {
    var box = $('f-code'), button = $('code-show');
    if (!box || !button) return;
    box.setAttribute('type', on ? 'text' : 'password');
    button.setAttribute('aria-pressed', on ? 'true' : 'false');
    button.classList.toggle('btn-primary', !!on);
  }

  // ---------------------------------------------------------------------------
  // Step 3: make the file
  // ---------------------------------------------------------------------------
  // The name of the file: for a ready check the builder's own short name with the grade and the version, as the
  // app names the same file; for a list of problems, its title. A student's code name comes last (...__BlueHeron7.html).
  function fileStem(title) {
    var stem = String(title == null ? '' : title).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60);
    return stem || 'math-check';
  }
  function withName(name, learner) {
    var code = String(learner || '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    return code ? name.replace(/\.html$/, '__' + code + '.html') : name;
  }
  function codeNameNow() { return builder.codeName(state.learner); }
  // The title field (2026-11-13): the title of your own problems, or a title for a ready check. Left empty, the check's own.
  function titleFallback() {
    if (state.check === OWN) return fallbackTitle;
    var row = readyRow(state.check), grade = gradeNow();
    return row && grade ? builder.formTitle(row.name, grade, versionNow(), !!state.untimed) : '';
  }
  function drawTitle() {
    var field = $('f-title'), typed = state.check === OWN ? state.title : state.readyTitle;
    if (field && field.value !== typed) field.value = typed;
    if (field) field.placeholder = titleFallback();
  }
  function syncCodeName() {
    var field = $('f-batch-names');
    if (!field) return;
    if (state.learner && !field.value.trim()) field.value = state.learner;
    if (state.learner && $('batch') && !$('batch').open) $('batch').open = true;
  }
  function patchSingleCodeName(name) {
    state.learner = name || '';
    if (!built || !built.baseHtml || typeof builder.withCodeName !== 'function') return;
    var clean = codeNameNow();
    var nextHtml = builder.withCodeName(built.baseHtml, clean);
    var nextName = withName(built.todo.name, clean);
    if (nextHtml === built.html && nextName === built.name) return;
    var blob = new Blob([nextHtml], { type: 'text/html' });
    if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
    try { fileUrl = URL.createObjectURL(blob); } catch (_) { fileUrl = ''; }
    built.html = nextHtml;
    built.name = nextName;
    built.bytes = blob.size;
    renderSummaryRows(built, clean);
    setText('summary-facts', count(built.items, built.item) + '. ' + (built.limit ? capital(minutes(built.limit)) : built.usual ? 'Untimed' : 'No clock') + '. ' + fileSize(built.bytes) + '.');
    if (fileUrl) {
      $('try').setAttribute('href', TRY_PAGE + '#' + fileUrl);
      if (previewSession) previewSession.update({ url: fileUrl, html: built.html });
    }
  }
  // One check, as one version of it: the version picks the problems of a ready check. Your own problems have no versions.
  function planFor(version) {
    if (state.check === OWN) {
      var mine = ownLesson();
      return { own: true, lesson: mine, version: '', name: fileStem(mine.title) + '.html', problems: ownRows.filter(function (row) { return row.ok; }).map(function (row) { return row.text; }) };
    }
    var row = readyRow(state.check), grade = gradeNow(), extras = currentCheckExtras(), lesson = formLesson(row.id, grade, version, state.untimed, extras);
    if (!lesson) throw new Error('there is no version ' + version + ' for this grade');
    var key = formEditKey(row.id, grade, version, state.untimed);
    var edited = version === versionNow() && previewOmitKey === key && Object.keys(previewOmit).length > 0;
    var title = state.readyTitle;
    if (edited) {
      lesson = JSON.parse(JSON.stringify(lesson));
      lesson.blocks = lesson.blocks.map(function (b) {
        return Object.assign({}, b, { items: (b.items || []).filter(function (it) { return it.practice || !previewOmit[it.id]; }) });
      });
      lesson.form = version + '-edited';
      if (!/ \(edited\)$/i.test(lesson.title)) lesson.title = lesson.title + ' (edited)';
      if (title && !/ \(edited\)$/i.test(title)) title = title + ' (edited)';
    }
    var extSlug = (!state.untimed && extras.timeMultiplier > 1) ? ('-' + extras.timeMultiplier + 'x') : '';
    return { own: false, row: row, grade: grade, version: version, untimed: !!state.untimed, extendedTime: (!state.untimed && extras.timeMultiplier > 1) ? (extras.timeMultiplier + 'x') : '', edited: edited, lesson: lesson, title: title,
      name: row.slug + '-g' + grade + '-' + version + (state.untimed ? '-untimed' : extSlug) + (edited ? '-edited' : '') + '.html' };
  }
  function plan() { return planFor(state.check === OWN ? '' : versionNow()); }
  var autoQrCtrl = null;
  function buildFor(todo, learner) {
    // 2026-11-17: the recordings of the directions (packets_check_directions.js). The builder puts them only into the two
    // checks for the youngest students, and only when every line of the Get ready screen has one.
    var activeLoader = autoQrCtrl ? autoQrCtrl.wrapLoader(loader) : loader;
    var req = { lesson: todo.lesson, title: todo.own ? '' : todo.title, teacherCode: codeNow(), loader: activeLoader, learner: learner || '', directions: window.AlloPacketCheckDirections || null, stationMode: !!state.stationMode, homeLanguages: Array.isArray(state.homeLanguages) && state.homeLanguages.length ? state.homeLanguages.slice() : undefined, stationBilingual: window.AlloPacketStationBilingual || null };
    if (state && state.readAloud) req.readAloud = true;
    return builder.buildCheckPacket(req);
  }
  function clearBuilt() {
    buildRun++;
    built = null;
    if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
    dropBatchFile();
    show('summary', false);
    drawPreviewNote(null);
    show('try', false);
    show('save', false);
    show('after-save', false);
    show('build-problem', false);
    clearPaper();
  }
  function making(text) {
    show('making', true);
    setText('making-line', text);
  }
  function problem(text) {
    show('making', false);
    setText('build-problem-text', text);
    show('build-problem', true);
    setText('making-said', text);
  }
  function makeSoon(delay) {
    clearTimeout(buildTimer);
    clearBuilt();
    making('Putting the file together.');
    buildTimer = setTimeout(make, delay);
  }
  function make() {
    clearTimeout(buildTimer);
    clearBuilt();
    var run = buildRun, todo, result;
    try {
      todo = plan();
    } catch (error) {
      var planMsg = 'The file could not be put together (' + (said(error) || 'no reason was given') + '). Your choices are still here.';
      if (run === buildRun) problem(planMsg);
      return Promise.resolve({ html: null, said: said(error) || planMsg });
    }
    var finishMake = function () {
      if (run !== buildRun) return { html: null, said: 'Build superseded.' };
      if (!loader && window.AlloWordSoundsTakeHome) loader = window.AlloWordSoundsTakeHome;
      if (!loader || typeof loader.buildHtml !== 'function' || !loader.CHECK_ADAPTERS || !loader.CHECK_ADAPTERS.math_computation) {
        var missMsg = 'This page could not load the part that writes the file. Check the connection, then try again.';
        problem(missMsg);
        return { html: null, said: missMsg };
      }
      try {
        result = buildFor(todo, '');
      } catch (error) {
        var msg = 'The file could not be put together (' + (said(error) || 'no reason was given') + '). Your choices are still here.';
        if (run === buildRun) problem(msg);
        return { html: null, said: said(error) || msg };
      }
      if (run === buildRun) drawResult(result, todo);
      return built && built.html ? { html: built.html, url: fileUrl } : { html: null, said: 'Could not update the file.' };
    };
    var pending = ensureBuildScripts(todo);
    if (pending) {
      making('Loading the file builder…');
      return pending.then(finishMake, finishMake);
    }
    return Promise.resolve(finishMake());
  }
  function describePreview(lesson) {
    var out = [], blocks = lesson && Array.isArray(lesson.blocks) ? lesson.blocks : [];
    blocks.forEach(function (block) {
      (Array.isArray(block.items) ? block.items : []).forEach(function (item) {
        out.push({
          itemId: String(item.id || ''),
          activity: String(block.activity || ''),
          word: String(item.word || item.display || ''),
          sample: !!item.practice,
          label: String(item.word || item.display || item.id || ''),
          canSwap: false,
          canTogglePicture: false,
          noPicture: false,
        });
      });
    });
    return out;
  }
  function onPreviewAction(req) {
    var item = req && req.item;
    if (!req || req.action !== 'remove' || !item) return { said: 'Nothing changed.' };
    if (item.sample) return { said: 'Practice questions stay in checks.' };
    if (state.check === OWN) {
      var targetOkIdx = req.index;
      if (built && built.todo && built.todo.lesson && Array.isArray(built.todo.lesson.blocks) && built.todo.lesson.blocks[0]) {
        var bItems = built.todo.lesson.blocks[0].items || [], countBefore = 0;
        for (var j = 0; j < req.index && j < bItems.length; j++) if (!bItems[j].practice) countBefore++;
        targetOkIdx = countBefore;
      }
      var parts = typedParts(), removeAt = -1, okSeen = 0;
      for (var i = 0; i < ownRows.length; i++) {
        if (!ownRows[i].ok) continue;
        if (okSeen === targetOkIdx) { removeAt = i; break; }
        okSeen++;
      }
      if (removeAt < 0) return { said: 'Could not find that problem.' };
      if (ownRows.filter(function (r) { return r.ok; }).length <= 1) return { said: 'A check needs at least one problem.' };
      var prevProblems = state.problems;
      parts.splice(removeAt, 1);
      state.problems = parts.join('\n');
      $('f-problems').value = state.problems;
      remember();
      drawOwn();
      inPreviewAction = true;
      return make().then(function (res) {
        inPreviewAction = false;
        if (!res || !res.html) {
          state.problems = prevProblems;
          $('f-problems').value = prevProblems;
          remember();
          drawOwn();
          return make().then(function () { return { said: (res && res.said) || 'Could not remove that problem.' }; });
        }
        return { html: res.html, url: res.url, said: 'Removed problem.' };
      }, function (err) {
        inPreviewAction = false;
        return { said: said(err) || 'Could not remove that problem.' };
      });
    }
    var row = readyRow(state.check), grade = gradeNow(), version = versionNow();
    if (!row || !grade) return { said: 'No check is selected.' };
    var key = formEditKey(row.id, grade, version, state.untimed);
    var todoNow;
    try { todoNow = plan(); } catch (err) { return { said: said(err) || 'Could not read the check.' }; }
    var remaining = ((todoNow.lesson.blocks[0] && todoNow.lesson.blocks[0].items) || []).filter(function (it) { return !it.practice && it.id !== item.itemId; });
    if (!remaining.length) return { said: 'A check needs at least one problem.' };
    var prevKey = previewOmitKey, prevOmit = Object.assign({}, previewOmit);
    if (previewOmitKey !== key) { previewOmit = {}; previewOmitKey = key; }
    previewOmit[item.itemId] = true;
    inPreviewAction = true;
    return make().then(function (res) {
      inPreviewAction = false;
      if (!res || !res.html) {
        previewOmitKey = prevKey;
        previewOmit = prevOmit;
        return make().then(function () { return { said: (res && res.said) || 'Could not remove that problem.' }; });
      }
      return { html: res.html, url: res.url, said: 'Removed problem.' };
    }, function (err) {
      inPreviewAction = false;
      previewOmitKey = prevKey;
      previewOmit = prevOmit;
      return { said: said(err) || 'Could not remove that problem.' };
    });
  }
  function renderSummaryRows(entry, learner) {
    var rows = entry.baseRows.slice();
    if (learner) rows.push(['Code name', learner + '. The file opens with it filled in.']);
    rows.push(['File', entry.name + ', ' + fileSize(entry.bytes) + '.']);
    var host = $('summary-rows');
    host.textContent = '';
    rows.forEach(function (row) {
      host.appendChild(el('dt', '', row[0]));
      host.appendChild(el('dd', '', row[1]));
    });
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountSummaryCopyButton === 'function') {
      window.AlloPacketHandoff.mountSummaryCopyButton(host, {
        id: 'chk-copy-summary',
        getText: function () {
          if (!built) return '';
          var langs = Array.isArray(state.homeLanguages) ? state.homeLanguages.filter(Boolean).map(function (c) { return String(c).toUpperCase(); }) : [];
          var langTxt = langs.length ? langs.join(', ') : 'English only';
          var qrOn = !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn());
          var timeTxt = built.limit ? capital(minutes(built.limit)) : built.usual ? 'Untimed' : 'No clock';
          var lines = [
            'AlloFlow Math Check \u2014 ' + (built.title || 'Math Check'),
            'Summary: ' + count(built.items, built.item) + ' \u00b7 ' + timeTxt + ' \u00b7 ' + fileSize(built.bytes),
          ];
          (built.baseRows || []).forEach(function (pair) {
            lines.push(pair[0] + ': ' + pair[1]);
          });
          if (state.learner) lines.push('Code name: ' + state.learner);
          if (built.name) lines.push('File: ' + built.name);
          lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted during Check mode.');
          lines.push('Home languages: ' + langTxt + ' \u00b7 Station Mode: ' + (state.stationMode ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (qrOn ? 'Enabled' : 'Off'));
          lines.push('Runs offline in any browser with no internet connection.');
          return lines.join('\n');
        },
      });
    }
  }
  function drawPreviewNote(todo) {
    var box = $('summary'), note = $('preview-note');
    var omitCount = todo && todo.edited ? Object.keys(previewOmit).length : 0;
    if (!omitCount) {
      if (note && note.parentNode) note.parentNode.removeChild(note);
      return;
    }
    if (!box) return;
    if (!note) {
      note = el('p', 'result-sub');
      note.id = 'preview-note';
      box.appendChild(note);
    }
    note.textContent = count(omitCount, 'question') + ' removed in Preview. ';
    var restoreBtn = el('button', 'btn btn-text btn-small', 'Restore');
    restoreBtn.type = 'button';
    restoreBtn.id = 'preview-restore';
    restoreBtn.addEventListener('click', function () {
      resetPreview(false);
      makeSoon(0);
    });
    note.appendChild(restoreBtn);
  }
  function drawResult(result, todo) {
    show('making', false);
    var check = result.manifest.check, limit = check.timeLimitS, items = check.items, practice = check.practiceItems;
    var coded = check.teacherCode !== 'none';
    var learner = codeNameNow();
    var baseHtml = result.html;
    var html = learner && builder.withCodeName ? builder.withCodeName(baseHtml, learner) : baseHtml;
    var blob = new Blob([html], { type: 'text/html' });
    // "question" for Quantity Discrimination, "problem" for every other check and for the teacher's own list.
    var item = todo.own ? 'problem' : todo.row.item;
    var skip = todo.lesson.check.allowSkip ? 'The student may skip a ' + item + '.' : 'There is no skip button.';
    var score = check.scoreUnit === 'digits_correct_per_minute' ? 'The score is digits correct per minute.' : 'The score is the number of ' + item + 's correct.';
    var rows = [['Check', todo.own ? OWN_NAME : todo.row.name]];
    if (!todo.own) rows.push(['Grade', gradeWord(todo.grade, true)], ['Version', todo.version]);
    rows.push([capital(item) + 's', todo.own ? items + ': ' + todo.problems.join(', ') + '. ' + skip : items + '. ' + mixOf(todo.lesson) + ' ' + skip]);
    var usual = todo.untimed && todo.lesson.check.usualTimeLimitS;
    var extTime = !todo.untimed && todo.lesson.check && todo.lesson.check.extendedTime;
    var extUsual = extTime && todo.lesson.check.usualTimeLimitS;
    if (usual && check.scoreUnit === 'digits_correct_per_minute') score = 'There is no score per minute: the results show the digits and the ' + item + 's correct.';
    rows.push(['Time', (limit ? capital(minutes(limit)) + (extTime ? ' (' + extTime + ' extended time; usual time is ' + minutes(extUsual || limit) + '). ' : '. ') + 'The clock does not stop and does not give time back. '
      : usual ? 'Untimed (an accommodation): no clock, the student does every ' + item + '. The usual time is ' + minutes(usual) + '. The results say "untimed" and are kept apart from timed results. '
      : 'No clock. ') + score]);
    rows.push(['Practice first', practice ? count(practice, 'practice question') + ', not scored.' : 'None.']);
    rows.push(['Teacher screen', coded ? 'Opens only with your teacher code. It shows the score and each answer.' : 'Shows only the score, not each answer. No teacher code is set.']);
    if (result.spokenTimeOmitted && limit) rows.push(['Spoken directions', 'Plays task and one-try rules (no pre-recorded clip for ' + minutes(limit) + '; tell the student the time limit aloud).']);
    var homeLangList = Array.isArray(state.homeLanguages) ? state.homeLanguages.filter(Boolean) : [];
    if (homeLangList.length) {
      var sbObj = window.AlloPacketStationBilingual;
      var langNames = homeLangList.map(function (c) {
        var pack = sbObj && sbObj.LANGUAGES && sbObj.LANGUAGES[c];
        return pack && pack.name ? pack.name : String(c).toUpperCase();
      });
      rows.push(['Home-language directions', langNames.join(', ') + '. Written and spoken directions switch offline (spoken home-language directions use the device local voice; English uses pre-recorded clips).']);
    }
    var accessNotes = [];
    if (state && state.verticalMath) accessNotes.push('vertical multi-digit display with scratchpad');
    if (state && state.hideTimer) accessNotes.push('countdown bar hidden by default');
    if (state && state.readAloud) accessNotes.push('local device voice Hear problem button');
    if (accessNotes.length) rows.push(['Display and access', capital(accessNotes.join(', ')) + '.']);
    if (state.stationMode) rows.push(['Station Mode', 'On. Clears between students and holds up to 15 sealed results in tab memory.']);
    rows.push(['Title', result.manifest.title]);
    built = { html: html, baseHtml: baseHtml, baseRows: rows, items: items, item: item, limit: limit, usual: usual,
      name: withName(todo.name, learner), bytes: blob.size, coded: coded, title: result.manifest.title, todo: todo };
    try { fileUrl = URL.createObjectURL(blob); } catch (_) { fileUrl = ''; }
    renderSummaryRows(built, learner);
    setText('summary-facts', count(items, item) + '. ' + (limit ? capital(minutes(limit)) : usual ? 'Untimed' : 'No clock') + '. ' + fileSize(built.bytes) + '.');
    drawPreviewNote(todo);
    show('summary', true);
    if (fileUrl) {
      $('try').setAttribute('href', TRY_PAGE + '#' + fileUrl);
      show('try', true);
      var handoff = window.AlloPacketHandoff;
      if (!inPreviewAction && handoff && typeof handoff.hostPreview === 'function') {
        if (previewSession) previewSession.update({ url: fileUrl, html: built.html });
        else previewSession = handoff.hostPreview({ url: fileUrl, html: built.html, describe: describePreview, onAction: onPreviewAction });
      }
    }
    show('save', true);
    setText('practice-now', 'Open check');
    var chkActionsRow = $('save') && $('save').parentNode;
    if (chkActionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
      var chkPlBtn = window.AlloPacketHandoff.mountAddToPlaylistButton(chkActionsRow, function () {
        return built && built.html ? { name: built.name || '', bytes: built.html } : null;
      });
      if (chkPlBtn) chkPlBtn.hidden = false;
    }
    if (chkActionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
      window.AlloPacketHandoff.renderReadinessBar(chkActionsRow, {
        homeLanguages: Array.isArray(state.homeLanguages) ? state.homeLanguages : [],
        stationMode: !!state.stationMode,
        qrSealed: !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn()),
      });
    }
    // The paper copy comes from the same lesson, under the file's title. If it cannot be drawn, there is no print button.
    try { drawPaper(Object.assign({}, todo.lesson, { title: result.manifest.title || todo.lesson.title })); } catch (_) { clearPaper(); }
    setText('making-said', 'The file is ready: ' + count(items, item) + ', ' + fileSize(built.bytes) + '.');
    drawBatch();
  }
  function download(url, name) {
    var link = doc.createElement('a');
    link.href = url;
    link.download = name;
    link.hidden = true;
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
  }
  function saveFile() {
    if (!built) return;
    var url = fileUrl;
    var temporaryUrl = false;
    if (!url) {
      try { url = URL.createObjectURL(new Blob([built.html], { type: 'text/html' })); temporaryUrl = true; } catch (_) { url = ''; }
    }
    if (!url) return problem('This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.');
    download(url, built.name);
    if (temporaryUrl) window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
    show('after-code', built.coded);
    show('after-save', true);
    $('after-save').focus();
  }

  // ---------------------------------------------------------------------------
  // Step 3: "Make one for each student" (2026-11-13, as on the Word Sounds and vocabulary makers). One file for each
  // code name, in one .zip file (packets_zip.js). Each file is the one above with the code name in its manifest
  // (builder.withCodeName), which is exactly what a single make with that code name gives. A ready check can give the
  // students versions A, B and C in turn; each version is made once.
  // ---------------------------------------------------------------------------
  function cleanRosterLine(line) {
    var s = String(line || '').replace(/^\uFEFF/, '').trim();
    if (!s) return '';
    if (s.indexOf('\t') >= 0) s = s.split('\t')[0].trim();
    else if (s.indexOf(',') >= 0) s = s.split(',')[0].trim();
    s = s.replace(/^["'\u201c\u201d]+|["'\u201c\u201d]+$/g, '').trim();
    s = s.replace(/^(?:\d+\s*[.)]\s+|[\u2022\u25e6\u25aa\u2023\u2043\u2013\u2014*\-]\s+)/, '').trim();
    return s;
  }
  function batchList() {
    var seen = Object.create(null), out = { names: [], twice: [], unusable: [], over: 0 };
    String(($('f-batch-names') && $('f-batch-names').value) || '').split(/\r?\n/).forEach(function (line) {
      var cleaned = cleanRosterLine(line);
      if (!cleaned) return;
      var name = builder.codeName(cleaned);
      if (!name) { out.unusable.push(cleaned.slice(0, 40)); return; }
      var key = name.toLowerCase();
      if (seen[key]) { if (out.twice.indexOf(name) < 0) out.twice.push(name); return; }
      seen[key] = true;
      if (out.names.length >= MAX_STUDENTS) { out.over++; return; }
      out.names.push(name);
    });
    return out;
  }
  function batchRotates() { return state.check !== OWN && !!($('f-batch-rotate') && $('f-batch-rotate').checked) && versionsNow().length > 1; }
  // The version of each student's file: the one chosen for all, or the versions in turn from the one chosen.
  function batchVersions(n) {
    var versions = versionsNow(), start = Math.max(0, versions.indexOf(versionNow())), out = [];
    for (var i = 0; i < n; i++) out.push(batchRotates() ? versions[(start + i) % versions.length] : '');
    return out;
  }
  function drawBatch() {
    var classInput = $('f-batch-names');
    if (classInput && classInput._packetClassList) classInput._packetClassList.sync();
    var list = batchList(), n = list.names.length, parts = [];
    show('batch-rotate-wrap', n >= 2 && state.check !== OWN && versionsNow().length > 1);
    show('batch-make', n >= 2);
    if (n >= 2) setText('batch-make', 'Save .zip for ' + n + ' students');
    if (batchBusy) return;
    if (!n) parts.push('Type or paste code names, one on each line. One name puts it in the file above; 2 to 40 make a .zip file.');
    else if (n === 1) parts.push('The file above is personalized for ' + list.names[0] + '. Press Save the file above.');
    else parts.push(count(n, 'file') + (built ? ', about ' + fileSize(n * built.bytes) + ' in all.' : '. The size shows here once the file above is ready.'));
    if (n >= 2 && batchRotates()) parts.push('Versions ' + listed(versionsNow()) + ' in turn, starting with ' + versionNow() + '.');
    if (list.over) parts.push('Not used: ' + count(list.over, 'more code name') + '. At most ' + MAX_STUDENTS + ' go in one .zip file.');
    if (list.twice.length) parts.push('Listed more than once, used once: ' + list.twice.join(', ') + '.');
    if (list.unusable.length) parts.push('Not used, because a code name needs a letter or a number: ' + list.unusable.join(', ') + '.');
    setText('batch-said', parts.join(' '));
  }
  function dropBatchFile() {
    if (batchFile && batchFile.url) { try { URL.revokeObjectURL(batchFile.url); } catch (_) {} }
    batchFile = null;
  }
  function makeBatch() {
    setText('batch-problem', '');
    dropBatchFile();
    var list = batchList();
    if (list.names.length < 2) { setText('batch-problem', 'Type at least two code names for a .zip file, or press Save the file above for one student.'); return; }
    if (!built) { setText('batch-problem', 'The file above is not ready yet.'); return; }
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') { setText('batch-problem', 'This page could not load the part that makes .zip files. Load the page again.'); return; }
    var pending = ensureBuildScripts(built.todo);
    if (pending) {
      setText('batch-said', 'Loading the file builder…');
      return pending.then(function () { return makeBatch(); });
    }
    var versions = batchVersions(list.names.length), bases = {}, rotating = batchRotates();
    var csvCellSafe = function (v) {
      var s = String(v == null ? '' : v);
      if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    try {
      var zip = window.AlloPacketZip.create(), encoder = new TextEncoder();
      var formKeyRows = [['Student', 'Form', 'File']];
      var usedFileNames = Object.create(null);
      list.names.forEach(function (name, i) {
        var version = versions[i];
        if (!bases[version]) {
          if (!version && built.baseHtml) {
            bases[version] = { html: built.baseHtml, name: built.todo.name };
          } else {
            var todo = version ? planFor(version) : built.todo;
            bases[version] = { html: buildFor(todo, '').html, name: todo.name };
          }
        }
        var outFileName = withName(bases[version].name, name);
        var lowOut = outFileName.toLowerCase();
        if (usedFileNames[lowOut]) {
          var dupN = usedFileNames[lowOut] + 1;
          var dotAt = outFileName.lastIndexOf('.');
          var basePart = dotAt > 0 ? outFileName.slice(0, dotAt) : outFileName;
          var extPart = dotAt > 0 ? outFileName.slice(dotAt) : '';
          while (usedFileNames[(basePart + '-' + dupN + extPart).toLowerCase()]) dupN += 1;
          usedFileNames[lowOut] = dupN;
          outFileName = basePart + '-' + dupN + extPart;
        }
        usedFileNames[outFileName.toLowerCase()] = 1;
        zip.add(outFileName, encoder.encode(builder.withCodeName(bases[version].html, name)));
        if (rotating) formKeyRows.push([name, version || versionNow(), outFileName]);
      });
      if (rotating) {
        var formKeyCsv = '\uFEFF' + formKeyRows.map(function (row) { return row.map(csvCellSafe).join(','); }).join('\r\n') + '\r\n';
        zip.add('Teacher-Form-Key.csv', encoder.encode(formKeyCsv));
      }
      var parts = zip.finish();
      var todo0 = built.todo;
      var stem = todo0.own ? fileStem(built.title) : todo0.row.slug + '-g' + todo0.grade + (versions[0] ? '' : '-' + todo0.version) + (todo0.untimed ? '-untimed' : '');
      batchFile = { parts: parts, bytes: zip.bytes, count: list.names.length, rotating: rotating, name: stem + '__' + list.names.length + '-students.zip', url: '' };
    } catch (error) { setText('batch-problem', 'The .zip file could not be made (' + said(error) + ').'); return; }
    saveBatch();
  }
  function saveBatch() {
    if (!batchFile) return;
    if (!batchFile.url) { try { batchFile.url = URL.createObjectURL(new Blob(batchFile.parts, { type: 'application/zip' })); } catch (_) { batchFile.url = ''; } }
    if (!batchFile.url) { setText('batch-problem', 'This browser cannot save files from a page.'); return; }
    download(batchFile.url, batchFile.name);
    setText('batch-said', 'Saved ' + batchFile.name + ' (' + count(batchFile.count, 'file') + (batchFile.rotating ? ' + Teacher-Form-Key.csv' : '') + ', ' + fileSize(batchFile.bytes) + '). Each file\'s name ends with the student\'s code name. Send each student their own file.');
  }
  function batchNamesChanged() {
    dropBatchFile();
    setText('batch-problem', '');
    var list = batchList();
    var singleName = list.names.length === 1 ? list.names[0] : '';
    if (singleName !== state.learner) patchSingleCodeName(singleName);
    drawBatch();
  }

  // ---------------------------------------------------------------------------
  // The paper copy: the same check on paper, for a learner with no device
  // ---------------------------------------------------------------------------
  // It is drawn from the lesson the file is made from, each item through the loader's own prepare step (the step that
  // seals it into the file), so the problems, their order and the answers are the file's. It is never shown on screen:
  // while a file is ready, printing the page prints it and nothing else (packets-check-print.css).
  // Sizes are in millimeters. A sheet holds what fits inside the print margins on the smaller of US Letter and A4
  // (180 mm across, 255 mm down on Letter), so either paper gives the same pages. The heights of the boxes are the ones
  // in packets-check-print.css: change them together.
  var PAPER = { across: 180, down: 238, page: 8, turn: 8, stack: 36, tall: 44, line: 18, pair: 24 };
  // What the learner reads on paper: the file's own directions, with the word for paper (tap and type become circle and write).
  var PAPER_HOW = { quantity_discrimination: 'Circle the bigger number.', missing_number: 'Write the missing number.', math_computation: 'Write the answer to each one.' };
  var DIVIDE = String.fromCharCode(0xF7);
  var BLANK = /_{2,}/;
  var paperOn = false;
  var currentPaper = null;
  var currentPaperLesson = null;
  var currentPaperHow = '';
  // Numbers and signs as the file shows them on screen (math_computation.js, missing_number.js; 2026-11-13): the minus sign,
  // times and divide, never a hyphen or an x, and a number of 10000 or more in groups of three with a narrow no-break space,
  // which reads the same in every language (a comma is a decimal mark in many).
  var GAP = String.fromCharCode(0x202F);
  function shown(text) {
    return String(text).replace(/(^|[\s(])[-\u2013\u2014](?=\s|\d|\()/g, '$1\u2212')
      .replace(/([\d)_])\s*[-\u2013\u2014]\s*(?=[\d(_])/g, '$1 \u2212 ')
      .replace(/([\d)_])\s*[xX*\u00B7\u22C5]\s*(?=[\d(_])/g, '$1 \u00D7 ')
      .replace(/([\d)_])\s*\/\s*(?=[\d(_])/g, '$1 \u00F7 ')
      .replace(/\d{5,}/g, function (n) { return n.replace(/\B(?=(\d{3})+(?!\d))/g, GAP); });
  }

  var fill = function (text, values) { return String(text).replace(/\{(\w+)\}/g, function (all, key) { return has(values, key) ? String(values[key]) : all; }); };
  // A time in the file's own words: "1 minute", "2 minutes", "90 seconds".
  function fileTime(seconds) {
    var words = checkLabels(), n = Math.round(seconds);
    if (n % 60 === 0) return n === 60 ? words.check_one_minute : fill(words.check_minutes, { n: n / 60 });
    return fill(words.check_seconds, { n: n });
  }
  // The check as the file holds it: the samples (the practice questions) and the scored items, in order, each with its answer.
  function paperOf(lesson) {
    var block = lesson.blocks[0], adapter = checkAdapters()[block.activity], check = lesson.check || {};
    var rows = block.items.map(function (raw, i) {
      var made = adapter && typeof adapter.prepare === 'function' ? adapter.prepare(raw || {}, {}) : null;
      if (!made || !made.item) throw new Error('item ' + (i + 1) + ' cannot be printed');
      return Object.assign({ practice: !!(raw && raw.practice) }, made.item);
    });
    return { kind: block.activity, title: lesson.title, limit: Number(lesson.timeLimitS) > 0 ? Number(lesson.timeLimitS) : null, skip: !!check.allowSkip, unit: check.scoreUnit,
      samples: rows.filter(function (row) { return row.practice; }), items: rows.filter(function (row) { return !row.practice; }) };
  }
  // About how wide a run of text is, in ems of the numeral size.
  function ems(text) {
    var n = 0;
    String(text).split('').forEach(function (ch) { n += /[0-9]/.test(ch) ? 0.56 : ch === ' ' || ch === GAP ? 0.3 : 0.64; });
    return n;
  }
  // One item on paper: a pair of numbers, a stacked problem (a division in its bracket) or a line, and the width it needs.
  // A stacked problem that takes more than one line of working (two numbers of two or more digits multiplied, a division
  // by a number of two or more digits or with an answer of two or more digits) gets a taller box.
  function shapeOf(kind, row) {
    if (kind === 'quantity_discrimination') return { shape: 'pair', mm: 34 };
    if (row.display != null) {
      var gap = BLANK.test(row.display);
      return { shape: 'line', mm: ems(gap ? row.display.replace(BLANK, '') : row.display + ' = ') * 7.1 + (gap ? 16 : Math.max(16, ems(row.answer) * 7.1 + 6)) + 14 };
    }
    var a = String(row.a), b = String(row.b), divide = row.symbol === DIVIDE;
    var tall = divide ? b.length > 1 || String(row.answer).replace('-', '').length > 1 : row.symbol === String.fromCharCode(0xD7) && Math.min(a.length, b.length) > 1;
    var wide = divide ? ems(a) + ems(b) + 0.8 : Math.max(ems(a), ems(b), ems(row.answer)) + 1;
    return { shape: 'stack', tall: tall, mm: wide * 7.8 + 12 };
  }
  var PRINT_FONTS = {
    arial: { id: 'arial', label: 'Arial (Default)', css: 'Arial, Helvetica, sans-serif', docx: 'Arial' },
    lexend: { id: 'lexend', label: 'Lexend', css: 'Lexend, "Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Lexend' },
    atkinson: { id: 'atkinson', label: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible", Verdana, sans-serif', docx: 'Atkinson Hyperlegible' },
    opendyslexic: { id: 'opendyslexic', label: 'OpenDyslexic', css: 'OpenDyslexic, "Comic Sans MS", Arial, sans-serif', docx: 'OpenDyslexic' },
    andika: { id: 'andika', label: 'Andika', css: 'Andika, Verdana, sans-serif', docx: 'Andika' }
  };
  function normalizePrintFont(value) {
    var s = String(value == null ? '' : value).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (s === 'lexend') return 'lexend';
    if (s === 'atkinson' || s === 'atkinsonhyperlegible') return 'atkinson';
    if (s === 'opendyslexic') return 'opendyslexic';
    if (s === 'andika' || s === 'andikasil') return 'andika';
    return 'arial';
  }
  function printFontEntry(value) {
    return PRINT_FONTS[normalizePrintFont(value)] || PRINT_FONTS.arial;
  }
  function applyLitHtmlFont(html, fontId) {
    var entry = printFontEntry(fontId);
    var out = String(html || '');
    var extra = entry.id === 'opendyslexic' ? 'letter-spacing:0.03em;word-spacing:0.1em;' : '';
    out = out.replace(/font-family\s*:\s*Arial\s*,\s*Helvetica\s*,\s*sans-serif\s*;/i, 'font-family:' + entry.css + ';' + extra);
    if (entry.id === 'opendyslexic') {
      out = out.replace(/line-height\s*:\s*1\.4\b/, 'line-height:1.55');
    }
    out = out.replace(/<section class="cbm-page cbm-student"/, '<section class="cbm-page cbm-student" data-font="' + entry.id + '"');
    return out;
  }
  function paperPrintOpts() {
    var denSel = $('f-docx-density');
    var density = denSel && (denSel.value === 'primary' || denSel.value === 'compact') ? denSel.value : 'standard';
    var psSel = $('f-docx-page-size');
    var pageSize = psSel && psSel.value === 'a4' ? 'a4' : 'letter';
    var fontSel = $('f-math-print-font');
    var fontId = normalizePrintFont(fontSel ? fontSel.value : 'arial');
    var font = printFontEntry(fontId);
    var keyBox = $('f-docx-key');
    var includeKey = keyBox ? !!keyBox.checked : true;
    return { density: density, pageSize: pageSize, fontId: fontId, font: font, fontFamily: font.docx, includeKey: includeKey };
  }
  function paperMetrics(density, pageSize) {
    var scale = density === 'primary' ? 1.25 : (density === 'compact' ? 0.85 : 1);
    var downBase = pageSize === 'a4' ? 255 : PAPER.down;
    return {
      across: PAPER.across,
      down: downBase,
      page: PAPER.page,
      turn: PAPER.turn,
      stack: Math.round(PAPER.stack * scale * 10) / 10,
      tall: Math.round(PAPER.tall * scale * 10) / 10,
      line: Math.round(PAPER.line * scale * 10) / 10,
      pair: Math.round(PAPER.pair * scale * 10) / 10,
      widthScale: scale,
      maxCols: density === 'primary' ? 3 : 5
    };
  }
  // The columns of a list, and how many columns each item takes: a stacked problem or a pair takes one, a long line more.
  // A list of lines has two columns at most, so that one line never runs into the next.
  function layOut(kind, rows, metrics) {
    var m = metrics || paperMetrics('standard', 'letter');
    var shapes = rows.map(function (row) {
      var s = shapeOf(kind, row);
      s.mm = s.mm * m.widthScale;
      return s;
    });
    var boxes = shapes.filter(function (s) { return s.shape !== 'line'; });
    var widest = Math.max.apply(null, (boxes.length ? boxes : shapes).map(function (s) { return s.mm; }));
    var lineCap = m.maxCols < 2 ? 1 : 2;
    var cols = Math.max(1, Math.min(boxes.length ? m.maxCols : lineCap, Math.floor(m.across / widest)));
    shapes.forEach(function (s) { s.span = s.shape === 'line' && boxes.length ? Math.min(cols, Math.ceil(s.mm / (m.across / cols))) : 1; });
    return { cols: cols, shapes: shapes };
  }
  // The rows of a grid, as the browser places them: an item that does not fit in what is left of a row starts the next one.
  function rowsOf(shapes, cols, metrics) {
    var m = metrics || paperMetrics('standard', 'letter');
    var rows = [], row = null;
    shapes.forEach(function (s, i) {
      if (!row || row.used + s.span > cols) rows.push(row = { from: i, to: i, used: 0, mm: 0 });
      row.to = i + 1;
      row.used += s.span;
      row.mm = Math.max(row.mm, m[s.tall ? 'tall' : s.shape]);
    });
    return rows;
  }
  // The sheets: as many rows as fit, never part of an item. The first sheet also holds the title, the name line, the
  // directions and the samples.
  function sheetsOf(rows, firstRoom, metrics) {
    var m = metrics || paperMetrics('standard', 'letter');
    var sheets = [[]], room = firstRoom;
    rows.forEach(function (row) {
      var sheet = sheets[sheets.length - 1];
      if (row.mm > room && sheet.length) { sheets.push(sheet = []); room = m.down - m.page - m.turn; }
      sheet.push(row);
      room -= row.mm;
    });
    return sheets;
  }
  function paperItem(row, label, shape) {
    var item = el('li', 'pi pi-' + shape.shape + (shape.tall ? ' pi-tall' : '') + (shape.span > 1 ? ' wide-' + shape.span : ''));
    item.appendChild(el('span', 'pn', label));
    var box;
    if (shape.shape === 'pair') {
      box = el('span', 'pp');
      box.appendChild(el('span', 'pp-n', shown(row.left)));
      box.appendChild(el('span', 'pp-n', shown(row.right)));
    } else if (shape.shape === 'line') {
      // "__ + 8 = 14" as written (with the file's signs), with a line to write on for the blank. A line with no blank ends "= ____".
      box = el('span', 'pl');
      var parts = shown(row.display).split(/(_{2,})/).filter(Boolean);
      if (!BLANK.test(row.display)) parts.push(' = ', '__');
      parts.forEach(function (part) { box.appendChild(BLANK.test(part) ? el('span', row.answer.length > 3 ? 'pblank pblank-wide' : 'pblank') : doc.createTextNode(part)); });
    } else if (row.symbol === DIVIDE) {
      box = el('span', 'pdv');
      box.appendChild(el('span', 'pdv-by', shown(row.b)));
      box.appendChild(el('span', 'pdv-in', shown(row.a)));
    } else {
      box = el('span', 'ps');
      box.appendChild(el('span', 'ps-a', shown(row.a)));
      box.appendChild(el('span', 'ps-op', row.symbol));
      box.appendChild(el('span', 'ps-b', shown(row.b)));
    }
    item.appendChild(box);
    return item;
  }
  // How the paper is given and scored. Each sentence says what the file does (word_sounds_take_home_loader.js:
  // checkScore, and the score halves of the check adapters); none adds a rule of its own.
  function teacherWords(paper) {
    var noun = paper.kind === 'quantity_discrimination' ? 'question' : 'problem';
    var samples = paper.samples.length, limit = paper.limit, rate = paper.unit === 'digits_correct_per_minute';
    var minus = paper.samples.concat(paper.items).some(function (row) { return /^-/.test(row.answer); });
    var give = [], score = [], tally = [];
    // "Practice", as the screen says ("Practice 1 of 1"), not "Samples" (2026-11-13, teacher-journey L9).
    if (samples) give.push((samples === 1 ? 'Do the practice question first, with the student, and say the answer.' : 'Do the ' + samples + ' practice questions first, with the student, and say each answer.') + ' Practice questions do not count.');
    give.push(limit ? (samples ? 'Then start a clock for ' : 'Start a clock for ') + fileTime(limit) + '. When the time is up, the student stops.' : 'There is no clock. The student may take as long as needed.');
    if (paper.skip) give.push('The student may skip a ' + noun + ', as on screen.');
    if (rate && limit) give.push('If the student finishes every ' + noun + ' before the time is up, write down the number of seconds used.');
    if (rate) {
      score.push('Compare each answer with the key one place at a time: ones with ones, tens with tens, and so on. Each digit that matches is 1 digit correct.');
      var example = digitExample(paper);
      if (example) score.push(example);
      score.push('A ' + noun + ' left blank gets 0.' + (minus ? ' So does an answer with the wrong sign.' : ''));
      score.push('Add up the digits correct' + (samples ? ', leaving out the practice questions.' : '.'));
      if (!limit) score.push('With no clock there is no score in digits correct per minute.');
      else {
        score.push(limit === 60 ? 'If the time ran out: the score is the number of digits correct, because the time is 1 minute.'
          : 'If the time ran out: score = digits correct ' + DIVIDE + ' ' + (limit / 60) + ' (the minutes), rounded to a whole number.');
        score.push('If every ' + noun + ' was finished early: score = digits correct ' + String.fromCharCode(0xD7) + ' 60 ' + DIVIDE + ' seconds used, rounded to a whole number. Under 20 seconds, there is no score.');
      }
      tally.push(['Digits correct', '']);
      if (limit) tally.push(['Seconds used, if finished early', '']);
      tally.push(['Score', 'digits correct per minute']);
    } else {
      score.push(noun === 'question' ? 'A question is right when the circled number is the bigger one, the one in the key.' : 'A problem is right when the number written is the one in the key.');
      score.push('The score is the number of ' + noun + 's right' + (samples ? ', leaving out the practice questions.' : '.'));
      if (limit) score.push('If the student finishes before the time is up, the score is still the number right.');
      tally.push(['Number right', 'of ' + paper.items.length]);
    }
    score.push(limit ? 'If the check is stopped before the time is up and before the last ' + noun + ', there is no score.' : 'If the check is stopped before the last ' + noun + ', there is no score.');
    var note = 'The numbers are the ones the student sees on screen' + (samples ? '. In the results file the practice questions are numbered first, so ' + noun + ' 1 here is item ' + (samples + 1) + ' there.' : ' and in the results file.');
    return { give: give, score: score, tally: tally, note: note };
  }
  // A worked example of digits correct, counted by the file's own scoring of one item.
  function digitExample(paper) {
    var adapter = checkAdapters().math_computation;
    var row = paper.items.filter(function (item) { return /^[0-9]{2,}$/.test(item.answer); })[0];
    if (!row || !adapter || typeof adapter.score !== 'function') return '';
    var key = row.answer, wrote = key.slice(0, -1) + ((Number(key.charAt(key.length - 1)) + 1) % 10);
    var got = adapter.score(row, key, wrote).digitsCorrect;
    return 'For example, if the key says ' + key + ' and the student wrote ' + wrote + ', that is ' + count(got, 'digit') + ' correct.';
  }
  function clearPaper() {
    paperOn = false;
    currentPaper = null;
    currentPaperLesson = null;
    currentPaperHow = '';
    doc.body.classList.remove('paper-on');
    var paperHost = $('paper');
    if (paperHost) {
      paperHost.removeAttribute('data-density');
      paperHost.removeAttribute('data-page-size');
      paperHost.removeAttribute('data-include-key');
      paperHost.removeAttribute('data-font');
      paperHost.style.removeProperty('--font');
      paperHost.style.fontFamily = '';
      paperHost.style.letterSpacing = '';
      paperHost.style.wordSpacing = '';
    }
    var teacherSec = doc.querySelector('#paper .paper-teacher');
    if (teacherSec) teacherSec.hidden = false;
    show('print', false);
    show('download-docx', false);
    show('download-bundle', false);
    show('paper-choices', false);
    show('check-docx-options', false);
    show('paper-score-fold', false);
    show('print-note', false);
    var learner = $('paper-learner');
    if (!learner) return;
    while (learner.children.length > 1) learner.removeChild(learner.lastElementChild);
    Array.prototype.forEach.call(learner.querySelectorAll('.paper-bilingual-box'), function (n) {
      if (n && n.parentNode) n.parentNode.removeChild(n);
    });
    ['paper-page-1', 'paper-title', 'paper-how', 'paper-time', 'paper-samples', 'paper-items-1', 'paper-turn-1', 'paper-key-title', 'paper-give', 'paper-score', 'paper-tally', 'paper-key-note', 'paper-key']
      .forEach(function (id) { setText(id, ''); });
    setText('paper-answers-title', 'Answers');
    $('paper-answers').className = '';
  }
  function drawPaper(lesson) {
    clearPaper();
    var pOpts = paperPrintOpts();
    var metrics = paperMetrics(pOpts.density, pOpts.pageSize);
    var paper = paperOf(lesson), learner = $('paper-learner');
    var all = paper.samples.concat(paper.items), plan = layOut(paper.kind, all, metrics);
    var sampleShapes = plan.shapes.slice(0, paper.samples.length), itemShapes = plan.shapes.slice(paper.samples.length);
    var how = PAPER_HOW[paper.kind] + (all.some(function (row) { return row.remainder; }) ? ' Leave out the remainder.' : '') + (plan.cols > 1 ? ' Go across each row.' : '') + (paper.skip ? ' If you get stuck, go on to the next one.' : '');
    // The first sheet: the page line, the title (about 50 characters to a line), the name line, the directions (about 70 to a
    // line), the time, the samples and the start line. The rest of the sheet is for the problems.
    var sbPaper = window.AlloPacketStationBilingual || window.AlloStationBilingual || null;
    var paperBiLangs = (lesson && lesson.bilingual && Array.isArray(lesson.bilingual.codes) && lesson.bilingual.codes.length)
      ? lesson.bilingual.codes.slice()
      : (state && Array.isArray(state.homeLanguages) ? state.homeLanguages.slice() : []);
    if (sbPaper && typeof sbPaper.normalizeHomeLanguages === 'function') {
      paperBiLangs = sbPaper.normalizeHomeLanguages(paperBiLangs);
    }
    var head = metrics.page + 12 * Math.ceil(paper.title.length / 50) + 15 + 8 * Math.ceil(how.length / 70) + 12 + 10
      + (paperBiLangs.length ? 16 * paperBiLangs.length : 0)
      + (paper.samples.length ? 12 + rowsOf(sampleShapes, plan.cols, metrics).reduce(function (sum, row) { return sum + row.mm; }, 0) : 0);
    var sheets = sheetsOf(rowsOf(itemShapes, plan.cols, metrics), metrics.down - metrics.turn - head, metrics);
    var paperHost = $('paper');
    if (paperHost) {
      paperHost.setAttribute('data-density', pOpts.density);
      paperHost.setAttribute('data-page-size', pOpts.pageSize);
      paperHost.setAttribute('data-include-key', pOpts.includeKey ? 'true' : 'false');
      paperHost.setAttribute('data-font', pOpts.fontId);
      paperHost.style.setProperty('--font', pOpts.font.css);
      paperHost.style.fontFamily = pOpts.font.css;
      if (pOpts.fontId === 'opendyslexic') {
        paperHost.style.letterSpacing = '0.03em';
        paperHost.style.wordSpacing = '0.1em';
      } else {
        paperHost.style.letterSpacing = '';
        paperHost.style.wordSpacing = '';
      }
    }
    setText('paper-title', paper.title);
    setText('paper-how', how);
    var paperHowEl = $('paper-how');
    if (paperBiLangs.length && paperHowEl && paperHowEl.parentNode && sbPaper && sbPaper.LANGUAGES) {
      var insertRef = paperHowEl.nextSibling;
      paperBiLangs.forEach(function (code) {
        var pack = sbPaper.LANGUAGES[code];
        var s = pack && pack.strings;
        var text = (s && s.intro_check) || (sbPaper.CHECK_INTROS && sbPaper.CHECK_INTROS[code]) || (s && s.intro) || '';
        if (!text) return;
        var box = el('div', 'paper-bilingual-box');
        box.setAttribute('lang', code);
        box.setAttribute('dir', (pack && pack.dir === 'rtl') ? 'rtl' : 'ltr');
        box.setAttribute('data-bilingual-lang', code);
        box.style.margin = '4px 0 6px';
        box.style.padding = '5px 8px';
        box.style.border = '1.5px solid #000000';
        box.style.color = '#000000';
        box.style.background = '#ffffff';
        box.appendChild(el('p', 'paper-bilingual-head', (s && s.directions_heading) || (pack && pack.name) || code));
        box.appendChild(el('p', 'paper-bilingual-text', text));
        paperHowEl.parentNode.insertBefore(box, insertRef);
      });
    }
    setText('paper-time', paper.limit ? fill(checkLabels().check_ready_timed, { time: fileTime(paper.limit) }) : checkLabels().check_ready_untimed);
    show('paper-samples-part', paper.samples.length > 0);
    $('paper-samples').className = 'paper-items paper-samples cols-' + plan.cols;
    paper.samples.forEach(function (row, i) { $('paper-samples').appendChild(paperItem(row, 'Practice', sampleShapes[i])); });
    sheets.forEach(function (rows, n) {
      var list = n ? el('ol', '') : $('paper-items-1'), page = n ? el('p', 'paper-page') : $('paper-page-1'), turn = n ? el('p', 'paper-turn') : $('paper-turn-1');
      list.className = 'paper-items cols-' + plan.cols;
      if (sheets.length > 1) page.textContent = 'Page ' + (n + 1) + ' of ' + sheets.length;
      if (n < sheets.length - 1) turn.textContent = 'Go on to the next page.';
      rows.forEach(function (row) {
        for (var i = row.from; i < row.to; i++) list.appendChild(paperItem(paper.items[i], String(i + 1), itemShapes[i]));
      });
      if (!n) return;
      var sheet = el('section', 'paper-sheet');
      sheet.appendChild(page);
      sheet.appendChild(list);
      sheet.appendChild(turn);
      learner.appendChild(sheet);
    });
    // An odd number of learner pages gets a blank one when the teacher page is included, so printed on both sides the answers are not on the back of a learner page.
    if (pOpts.includeKey && sheets.length % 2) {
      var blank = el('section', 'paper-sheet paper-empty');
      blank.appendChild(el('p', 'paper-empty-line', 'This page is blank on purpose, so that the teacher page starts on a sheet of its own.'));
      learner.appendChild(blank);
    }
    // The teacher page.
    var teacherSec = doc.querySelector('#paper .paper-teacher');
    if (teacherSec) teacherSec.hidden = !pOpts.includeKey;
    if (pOpts.includeKey) {
      var words = teacherWords(paper);
      setText('paper-key-title', 'Teacher page: ' + paper.title);
      words.give.forEach(function (text) { $('paper-give').appendChild(el('li', '', text)); });
      words.score.forEach(function (text) { $('paper-score').appendChild(el('li', '', text)); });
      words.tally.forEach(function (row) {
        var field = el('span', 'paper-field', row[0] + ' ');
        field.appendChild(el('span', 'paper-fill'));
        if (row[1]) field.appendChild(doc.createTextNode(' ' + row[1]));
        $('paper-tally').appendChild(field);
      });
      setText('paper-key-note', words.note);
      var longest = Math.max.apply(null, all.map(function (row) { return String(row.word).length; }));
      var keyCols = longest <= 12 ? 3 : longest <= 22 ? 2 : 1;
      $('paper-key').className = 'paper-key key-cols-' + keyCols;
      // The key stays on the teacher page while it fits under the directions (about 70 mm, in rows of 6.6 mm). A longer
      // one starts a sheet of its own, under its own heading.
      var apart = Math.ceil(all.length / keyCols) * 6.6 > 70;
      $('paper-answers').className = apart ? 'paper-apart' : '';
      setText('paper-answers-title', apart ? 'Answers: ' + paper.title : 'Answers');
      all.forEach(function (row, i) {
        var line = el('li', '');
        line.appendChild(el('span', 'kn', row.practice ? 'Practice' : String(i - paper.samples.length + 1)));
        line.appendChild(el('span', 'kw', shown(row.word)));
        line.appendChild(el('span', 'ka', shown(row.answer)));
        $('paper-key').appendChild(line);
      });
    }
    currentPaper = paper;
    currentPaperLesson = lesson;
    currentPaperHow = how;
    paperOn = true;
    doc.body.classList.add('paper-on');
    show('print', true);
    show('download-docx', true);
    show('download-bundle', !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function'));
    show('paper-choices', true);
    show('check-docx-options', true);
    show('paper-score-fold', true);
    if ($('f-ps-seconds') && !Number($('f-ps-seconds').getAttribute('data-edited'))) {
      $('f-ps-seconds').value = String(paper.limit || 120);
    }
    if ($('f-ps-lang') && !$('f-ps-lang').value) {
      var seedPsLang = (state && Array.isArray(state.homeLanguages) && state.homeLanguages[0]) || readSharedUdlDefaults().bilingualLang || '';
      if (seedPsLang) pickSelectOption($('f-ps-lang'), seedPsLang);
    }
    updatePaperScorePreview();
    show('print-note', true);
  }
  function paperScoreValues() {
    var paper = currentPaper;
    var totalItems = paper && Array.isArray(paper.items) ? paper.items.length : 0;
    var rawLearner = String(($('f-ps-learner') && $('f-ps-learner').value) || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    var displayLearner = rawLearner || 'Student';
    var correct = Math.max(0, Math.floor(Number(($('f-ps-correct') && $('f-ps-correct').value) || 0) || 0));
    var rawAtt = Math.max(0, Math.floor(Number(($('f-ps-attempted') && $('f-ps-attempted').value) || 0) || 0));
    var attempted = Math.max(correct, rawAtt);
    if (totalItems > 0) {
      attempted = Math.min(totalItems, attempted);
      correct = Math.min(attempted, correct);
    }
    var possibleDigits = (paper && Array.isArray(paper.items) && attempted > 0)
      ? paper.items.slice(0, attempted).reduce(function (sum, row) {
          var ansStr = String(row && row.answer != null ? row.answer : '').replace(/^-/, '');
          return sum + Math.max(1, ansStr.length);
        }, 0)
      : 0;
    var rawDig = String(($('f-ps-digits') && $('f-ps-digits').value) || '').trim();
    var digitsCorrect = rawDig !== '' ? Math.max(0, Math.floor(Number(rawDig) || 0)) : null;
    var digitsCapped = false;
    if (digitsCorrect !== null && possibleDigits > 0 && digitsCorrect > possibleDigits) {
      digitsCorrect = possibleDigits;
      digitsCapped = true;
    }
    var limitS = paper && paper.limit ? Number(paper.limit) : null;
    var rawSecStr = String(($('f-ps-seconds') && $('f-ps-seconds').value) || '').trim();
    var rawSecNum = rawSecStr === '' ? NaN : Number(rawSecStr);
    var elapsedS = rawSecStr === ''
      ? Math.max(1, Math.floor(Number(limitS) || 120))
      : Math.max(1, Math.floor(isFinite(rawSecNum) ? rawSecNum : (Number(limitS) || 120)));
    var elapsedCapped = false;
    if (limitS && elapsedS > limitS) {
      elapsedS = limitS;
      elapsedCapped = true;
    }
    var familyLang = String(($('f-ps-lang') && $('f-ps-lang').value) || '').trim().toLowerCase();
    var accPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    var kind = (paper && paper.kind) || 'math_computation';
    var measure = kind === 'math_computation' ? (limitS ? 'math_dcpm' : 'math_items') : kind;
    var scoreUnit = measure === 'math_dcpm' ? 'digits_correct_per_minute' : 'items_correct';
    var digitsMissing = !!(measure === 'math_dcpm' && digitsCorrect === null);
    var stoppedEarly = totalItems > 0 && attempted < totalItems && (!limitS || elapsedS < limitS);
    var completion = stoppedEarly ? 'ended_early' : (limitS && elapsedS >= limitS ? 'time' : 'complete');
    var earlyComplete = !!(limitS && completion === 'complete' && elapsedS < limitS);
    var tooFast = !!(measure === 'math_dcpm' && earlyComplete && elapsedS < 20);
    var prorated = !!(measure === 'math_dcpm' && earlyComplete && elapsedS >= 20 && !digitsMissing);
    var noScoreReason = stoppedEarly ? 'stopped_early' : (tooFast ? 'too_fast' : (digitsMissing ? 'digits_empty' : ''));
    var scoreVal = noScoreReason
      ? null
      : (measure === 'math_dcpm'
          ? Math.round(digitsCorrect / Math.max(1 / 60, elapsedS / 60))
          : correct);
    return {
      learner: rawLearner,
      displayLearner: displayLearner,
      title: (paper && paper.title) || (built && built.title) || 'Timed Math Check',
      kind: kind,
      measure: measure,
      form: (built && built.todo && !built.todo.own && built.todo.version) ? built.todo.version : 'Paper',
      totalItems: totalItems,
      correct: correct,
      attempted: attempted,
      digitsCorrect: digitsCorrect,
      possibleDigits: possibleDigits,
      digitsCapped: digitsCapped,
      digitsMissing: digitsMissing,
      limitS: limitS,
      elapsedS: elapsedS,
      elapsedCapped: elapsedCapped,
      accPct: accPct,
      scoreUnit: scoreUnit,
      scoreVal: scoreVal,
      completion: completion,
      prorated: prorated,
      stoppedEarly: stoppedEarly,
      tooFast: tooFast,
      noScoreReason: noScoreReason,
      familyLang: familyLang,
    };
  }
  function updatePaperScorePreview() {
    if (!$('ps-preview') || !currentPaper) return;
    var v = paperScoreValues();
    var rateNote = v.noScoreReason === 'stopped_early'
      ? ' (stopped early \u2014 no score)'
      : (v.noScoreReason === 'too_fast'
          ? ' (under 20s \u2014 no score)'
          : (v.noScoreReason === 'digits_empty'
              ? ' (enter digits correct for DCPM \u2014 blank saves with no score)'
              : (v.measure === 'math_dcpm' && v.scoreVal !== null ? (' (' + v.scoreVal + ' DCPM' + (v.prorated ? ', prorated' : '') + ')') : '')));
    var digPart = v.digitsCorrect !== null
      ? (' \u00b7 ' + v.digitsCorrect + ' digits correct' + (v.digitsCapped ? (' (capped at ' + v.possibleDigits + ' possible)') : '') + rateNote)
      : (v.noScoreReason ? (' \u00b7' + rateNote) : '');
    var timePart = v.limitS ? (v.elapsedS + 's of ' + v.limitS + 's limit' + (v.elapsedCapped ? ' (capped at limit)' : '')) : (v.elapsedS + 's (untimed)');
    setText('ps-preview', (v.displayLearner || v.learner || 'Student') + ': ' + v.correct + ' of ' + v.attempted + ' attempted (' + v.accPct + '% accuracy)' + digPart + ' \u00b7 ' + timePart + '.');
    setText('ps-problem', v.digitsMissing ? 'Enter Digits correct to calculate a DCPM score for this timed math check.' : '');
  }
  function paperFnv1a(source) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < source.length; i++) { h ^= source.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function paperCsvCell(value) {
    var cell = value == null ? '' : String(value);
    if (typeof value === 'string' && /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(cell)) cell = "'" + cell;
    return '"' + cell.replace(/"/g, '""') + '"';
  }
  function buildMathPaperResultPayload() {
    var v = paperScoreValues();
    var nowMs = Date.now();
    var startMs = Math.max(0, nowMs - v.elapsedS * 1000);
    var pDate = new Date(nowMs);
    var pad2 = function (n) { return n < 10 ? '0' + n : String(n); };
    var todayIso = pDate.getFullYear() + '-' + pad2(pDate.getMonth() + 1) + '-' + pad2(pDate.getDate());
    var slugBase = fileStem(v.title) || 'math-check';
    var learnerSlug = fileStem(v.learner) || 'student';
    var sessionId = 'math-paper-' + slugBase + '-' + nowMs;
    var packet = {
      id: 'math-check-paper-' + slugBase,
      version: '1',
      form: 'Paper-' + v.form,
      mode: 'probe',
      title: v.title,
    };
    var startedLocal = todayIso + 'T00:00:00';
    var finishedLocal = todayIso + 'T00:00:00';
    var durationMs = v.elapsedS * 1000;
    // Wave 152 (P0): emit a single examiner summary item (matching Literacy CBM) even when attempted === 0,
    // avoiding fabricated per-problem misses, bogus latencies, false guessing alerts, or UDL support pollution.
    var summaryItem = {
      n: 1,
      itemId: 'math-paper-' + slugBase + '-summary',
      activity: v.kind,
      word: (v.title + ' (Paper ' + v.form + ')').slice(0, 40),
      target: String(v.totalItems || v.attempted),
      responses: [v.digitsCorrect !== null
        ? (v.digitsCorrect + ' digits (' + v.correct + '/' + v.attempted + ')')
        : (v.correct + '/' + v.attempted)],
      correct: v.attempted > 0 && v.accPct >= 85,
      firstTry: v.attempted > 0 && v.accPct >= 85,
      attempts: 1,
      done: true,
      scored: true,
      practice: false,
      ms: durationMs,
      supports: {},
      flag: '',
      digitsCorrect: v.digitsCorrect,
      digitsPossible: null,
    };
    var rowLine = [
      'alloflow-packet-result/1', sessionId, packet.id, packet.version, packet.form, packet.mode, v.learner,
      startedLocal, finishedLocal, Math.round(durationMs / 1000), summaryItem.n, summaryItem.itemId, summaryItem.activity, v.title,
      1, summaryItem.word, summaryItem.target, summaryItem.responses.join(' | '),
      summaryItem.correct ? 1 : 0, summaryItem.firstTry ? 1 : 0, summaryItem.attempts, summaryItem.ms, '', '',
      summaryItem.digitsCorrect == null ? '' : summaryItem.digitsCorrect, '',
    ].map(paperCsvCell).join(',');
    var prefix = [packet.id, packet.version, packet.form, sessionId].join('|').slice(0, 600);
    var integrityValue = paperFnv1a(prefix + '\n' + rowLine);
    var completion = v.completion || (v.limitS && v.elapsedS >= v.limitS ? 'time' : 'complete');
    var scoreFlags = ['paper_examiner'];
    if (v.tooFast) scoreFlags.push('too_fast');
    if (v.prorated) scoreFlags.push('finished_early');
    var payload = {
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      sessionId: sessionId,
      lessonId: 'math-paper-' + slugBase,
      lessonTitle: v.title,
      packet: packet,
      learner: v.learner,
      startedAt: new Date(startMs).toISOString(),
      finishedAt: new Date(nowMs).toISOString(),
      startedLocal: startedLocal,
      finishedLocal: finishedLocal,
      durationMs: durationMs,
      activityTitles: (function () { var t = {}; t[v.kind] = v.title; return t; })(),
      items: [summaryItem],
      score: {
        measure: v.measure,
        score: v.scoreVal,
        scoreUnit: v.scoreUnit,
        itemsCorrect: v.correct,
        itemsAttempted: v.attempted,
        digitsCorrect: v.digitsCorrect,
        digitsPossible: v.possibleDigits || null,
        timeLimitS: v.limitS,
        elapsedS: v.elapsedS,
        hiddenS: 0,
        completion: completion,
        prorated: !!v.prorated,
        scoringVersion: 3,
        formVersion: String(v.form || '1'),
        attempt: 1,
        flags: scoreFlags,
        untimed: !v.limitS,
      },
      integrity: {
        method: 'fnv1a',
        value: integrityValue,
        note: 'detects accidental edits, not deliberate ones',
      },
    };
    if (v.noScoreReason) payload.score.noScoreReason = v.noScoreReason;
    return {
      payload: payload,
      json: JSON.stringify(payload, null, 2),
      filename: slugBase + '__' + learnerSlug + '__' + todayIso + '-paper-result.json',
      meta: v,
      todayIso: todayIso,
    };
  }
  function formatMathPaperSummary() {
    var builtRes = buildMathPaperResultPayload();
    var v = builtRes.meta;
    var lines = [
      'Timed Math Check (Paper) — ' + v.title,
      'Student: ' + (v.displayLearner || v.learner || 'Student') + ' · Date: ' + builtRes.todayIso + ' · Form: ' + v.form,
      'Score: ' + v.correct + ' correct of ' + v.attempted + ' attempted (' + v.accPct + '% accuracy)' + (v.digitsCorrect !== null ? (' · ' + v.digitsCorrect + ' digits correct') : ''),
      'Time: ' + v.elapsedS + 's' + (v.limitS ? (' (limit ' + v.limitS + 's)') : ' (untimed)'),
      'Note: Paper administration — compare against the student\'s own earlier paper checks.',
    ];
    if (v.familyLang && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.formatFamilySummaryLines === 'function') {
      var famLines = window.AlloPacketHandoff.formatFamilySummaryLines(v.familyLang, { supports: [] });
      if (famLines.length) {
        lines.push('');
        famLines.forEach(function (l) { lines.push(l); });
      }
    }
    return lines.join('\n');
  }
  function openMathPaperInResults() {
    setText('ps-problem', '');
    if (!currentPaper) { setText('ps-problem', 'Build a math check first.'); return; }
    var res = buildMathPaperResultPayload();
    var handoff = window.AlloPacketHandoff;
    var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(res.json).buffer : null;
    if (handoff && typeof handoff.redirect === 'function' && bytes) {
      setText('ps-preview', 'Opening ' + res.filename + ' in Add up results...');
      Promise.resolve(handoff.redirect({ name: res.filename, bytes: bytes }, 'packets-results.html', '#import-results')).catch(function () {
        var url = URL.createObjectURL(new Blob([res.json], { type: 'application/json' }));
        download(url, res.filename);
        window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
        setText('ps-preview', 'Saved ' + res.filename + '. Drop it into Add up results.');
      });
    } else {
      var url = URL.createObjectURL(new Blob([res.json], { type: 'application/json' }));
      download(url, res.filename);
      window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
      setText('ps-preview', 'Saved ' + res.filename + '. Drop it into Add up results.');
    }
  }
  function copyMathPaperSummary() {
    setText('ps-problem', '');
    if (!currentPaper) { setText('ps-problem', 'Build a math check first.'); return; }
    var text = formatMathPaperSummary();
    var done = function () { setText('ps-preview', 'Copied score summary to clipboard.'); };
    var fail = function () { setText('ps-problem', 'Could not copy automatically. Select and copy the preview line above.'); };
    var execFallback = function () {
      var prevFocus = doc && doc.activeElement;
      var ta = null;
      var ok = false;
      try {
        if (doc.body && typeof doc.execCommand === 'function') {
          ta = doc.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.top = '0';
          ta.style.left = '-9999px';
          ta.style.opacity = '0';
          doc.body.appendChild(ta);
          ta.focus();
          ta.select();
          ok = doc.execCommand('copy');
        }
      } catch (_) {
      } finally {
        if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
        try { if (prevFocus && prevFocus !== doc.body && typeof prevFocus.focus === 'function') prevFocus.focus(); } catch (_) {}
      }
      if (ok) { done(); return; }
      fail();
    };
    var _h = window.AlloPacketStudioHelpers;
    if (_h && typeof _h.copyTextSafe === 'function') {
      _h.copyTextSafe(text, doc, window, { onOk: done, onFail: fail });
      return;
    }
    try {
      if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
        window.navigator.clipboard.writeText(text).then(done, execFallback);
      } else {
        execFallback();
      }
    } catch (_) { execFallback(); }
  }
  function downloadMathPaperDocx() {
    setText('ps-problem', '');
    if (!currentPaper) { setText('ps-problem', 'Build a math check first.'); return; }
    if (!window.AlloPacketDocx) {
      setText('ps-preview', 'Loading Word export builder…');
      return ensureOptionalScript('packets_docx.js').then(function (mod) {
        if (!mod) { setText('ps-problem', 'The Word conference report builder is not loaded.'); return; }
        downloadMathPaperDocx();
      });
    }
    var docxMod = window.AlloPacketDocx;
    var zipMod = window.AlloPacketZip;
    if (!docxMod || typeof docxMod.buildProgressReportDocx !== 'function' || !zipMod) {
      setText('ps-problem', 'The Word conference report builder is not loaded.');
      return;
    }
    var builtRes = buildMathPaperResultPayload();
    var v = builtRes.meta;
    var who = v.displayLearner || v.learner || 'Student';
    var pOpts = paperPrintOpts();
    var model = {
      title: who + ' \u2014 Timed Math Check Conference Handout',
      subtitle: v.title + ' (Paper Form ' + v.form + ') \u00b7 ' + v.correct + ' of ' + v.attempted + ' attempted (' + v.accPct + '% accuracy)' + (v.digitsCorrect !== null ? (' \u00b7 ' + v.digitsCorrect + ' digits correct') : '') + '.',
      singleStudent: true,
      studentName: who,
      learner: who,
      generatedDate: builtRes.todayIso,
      conferenceDate: builtRes.todayIso,
      familyLang: v.familyLang,
      rows: [{
        learner: who,
        title: v.title + ' (Paper ' + v.form + ')',
        activity: v.title + ' (Paper ' + v.form + ')',
        date: builtRes.todayIso,
        scoreText: v.digitsCorrect !== null
          ? (v.digitsCorrect + ' digits' + (v.measure === 'math_dcpm' ? (v.scoreVal !== null ? (' / ' + v.scoreVal + ' DCPM' + (v.prorated ? ' (prorated)' : '')) : ' (no score)') : '') + ' (' + v.correct + '/' + v.attempted + ', ' + v.accPct + '%)')
          : (v.correct + '/' + v.attempted + ' (' + v.accPct + '%)' + (v.noScoreReason ? ' (no score)' : '')),
        percent: v.accPct,
        correct: v.correct,
        total: v.attempted,
        timeText: v.elapsedS + 's' + (v.limitS ? (' / ' + v.limitS + 's') : ' (untimed)'),
      }],
      studentFocus: [{
        learner: who,
        strengths: v.accPct >= 85 ? ['Strong accuracy (' + v.accPct + '%) on ' + v.title] : [],
        missedItems: [],
        supports: [],
        notes: 'Paper check administration (' + v.elapsedS + 's' + (v.limitS ? (' of ' + v.limitS + 's limit') : ', untimed') + '). Compare against earlier paper checks gathered the same way.',
      }],
      summary: { students: 1, files: 1, dateRange: builtRes.todayIso },
      notesPrompt: true,
      credits: ['Informal classroom math progress check, made offline on this device.'],
    };
    try {
      var res = docxMod.buildProgressReportDocx(model, {
        singleStudent: true,
        familyLang: v.familyLang,
        fontFamily: pOpts.fontFamily,
        pageSize: pOpts.pageSize,
        zip: zipMod,
        filename: fileStem(v.title) + '__' + (fileStem(v.learner) || 'student') + '__' + builtRes.todayIso + '.docx',
      });
      var ok = typeof docxMod.downloadDocx === 'function' ? docxMod.downloadDocx(res, window, doc) : false;
      if (!ok) {
        setText('ps-problem', 'This browser cannot save Word files from a page.');
        return;
      }
      setText('ps-preview', 'Downloaded ' + res.filename + '.');
    } catch (error) {
      setText('ps-problem', 'Could not build the Word conference report (' + said(error) + ').');
    }
  }
  function printPaper() {
    if (!paperOn) return;
    if (currentPaperLesson) {
      try { drawPaper(currentPaperLesson); } catch (_) {}
    }
    try { window.print(); } catch (_) { /* the browser's own print menu still prints the paper copy */ }
  }
  function docxFactsFromPaper(paper) {
    if (!paper) return [];
    var all = (paper.samples || []).concat(paper.items || []);
    return all.map(function (row) {
      if (paper.kind === 'quantity_discrimination') {
        return { left: shown(row.left), right: shown(row.right), answer: shown(row.answer), practice: !!row.practice };
      }
      if (row.display != null) {
        return { display: shown(row.display), answer: shown(row.answer), practice: !!row.practice };
      }
      return { a: row.a, b: row.b, op: row.op, symbol: row.symbol, word: shown(row.word), answer: shown(row.answer), practice: !!row.practice };
    });
  }
  function docxLayoutFromPaper(paper) {
    if (!paper || paper.kind !== 'math_computation') return 'horizontal';
    var all = (paper.samples || []).concat(paper.items || []);
    if (!all.length) return 'horizontal';
    var hasStackable = all.some(function (row) {
      return row.display == null && row.a != null && row.b != null;
    });
    if (!hasStackable) return 'horizontal';
    var allNonDiv = all.every(function (row) {
      return row.display == null && row.a != null && row.b != null && row.symbol !== DIVIDE;
    });
    return allNonDiv ? 'vertical' : 'mixed';
  }
  function docxModelFromPaper(paper, pOpts, langs) {
    var words = teacherWords(paper);
    var example = digitExample(paper);
    var hasPractice = !!(paper.samples && paper.samples.length);
    return {
      title: paper.title,
      mode: 'probe',
      directions: currentPaperHow,
      timeLimitSeconds: paper.limit || 0,
      facts: docxFactsFromPaper(paper),
      layout: docxLayoutFromPaper(paper),
      perItemLayout: paper.kind === 'math_computation',
      separatePractice: hasPractice,
      practiceHeading: hasPractice ? 'Practice. These do not count.' : undefined,
      scoredHeading: hasPractice ? 'Start when your teacher says.' : undefined,
      teacherScoringPage: !!pOpts.includeKey,
      scoreUnit: paper.unit,
      allowSkip: !!paper.skip,
      administrationScript: pOpts.includeKey ? words.give : undefined,
      scoringSteps: pOpts.includeKey ? words.score : undefined,
      dcpmExample: (pOpts.includeKey && example) ? example : undefined,
      paperVsScreenNote: pOpts.includeKey ? 'Scores on paper and on screen may differ. Compare a student with their own earlier results, gathered the same way.' : undefined,
      density: pOpts.density,
      pageSize: pOpts.pageSize,
      fontFamily: pOpts.fontFamily,
      homeLanguages: langs.length ? langs : undefined,
      bilingualLang: langs[0] || undefined,
      answerKeyOn: pOpts.includeKey,
    };
  }
  function downloadDocx() {
    if (!paperOn || !currentPaper) return;
    if (!window.AlloPacketDocx) {
      return ensureOptionalScript('packets_docx.js').then(function (mod) {
        if (!mod) return problem('This page could not load the part that makes Word files. Load the page again.');
        return downloadDocx();
      });
    }
    var docxMod = window.AlloPacketDocx;
    var zipMod = window.AlloPacketZip;
    if (!docxMod || typeof docxMod.buildMathWorksheetDocx !== 'function' || typeof docxMod.downloadDocx !== 'function') {
      return problem('This page could not load the part that makes Word files. Load the page again.');
    }
    if (!zipMod || typeof zipMod.create !== 'function') {
      return problem('This page could not load the part that makes .zip files. Load the page again.');
    }
    try {
      var paper = currentPaper;
      var stem = (built && built.todo && built.todo.name) ? built.todo.name.replace(/\.html$/i, '') : fileStem(paper.title);
      var pOpts = paperPrintOpts();
      var chkLangs = Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [];
      var result = docxMod.buildMathWorksheetDocx(docxModelFromPaper(paper, pOpts, chkLangs),
        { zip: zipMod, filename: stem + '-math-worksheet.docx', density: pOpts.density, pageSize: pOpts.pageSize, fontFamily: pOpts.fontFamily, homeLanguages: chkLangs.length ? chkLangs : undefined, bilingualLang: chkLangs[0] || undefined });
      var ok = docxMod.downloadDocx(result, window, doc);
      if (!ok) {
        return problem('This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.');
      }
      setText('making-said', 'Downloaded ' + result.filename + '.');
    } catch (error) {
      problem('The Word file could not be made (' + said(error) + ').');
    }
  }
  function escPaperHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function paperItemMarkup(row, label, shape) {
    var cls = 'pi pi-' + shape.shape + (shape.tall ? ' pi-tall' : '') + (shape.span > 1 ? ' wide-' + shape.span : '');
    var box = '';
    if (shape.shape === 'pair') {
      box = '<span class="pp"><span class="pp-n">' + escPaperHtml(shown(row.left)) + '</span><span class="pp-n">' + escPaperHtml(shown(row.right)) + '</span></span>';
    } else if (shape.shape === 'line') {
      var parts = shown(row.display).split(/(_{2,})/).filter(Boolean);
      if (!BLANK.test(row.display)) parts.push(' = ', '__');
      box = '<span class="pl">' + parts.map(function (part) {
        return BLANK.test(part) ? '<span class="' + (row.answer.length > 3 ? 'pblank pblank-wide' : 'pblank') + '"></span>' : escPaperHtml(part);
      }).join('') + '</span>';
    } else if (row.symbol === DIVIDE) {
      box = '<span class="pdv"><span class="pdv-by">' + escPaperHtml(shown(row.b)) + '</span><span class="pdv-in">' + escPaperHtml(shown(row.a)) + '</span></span>';
    } else {
      box = '<span class="ps"><span class="ps-a">' + escPaperHtml(shown(row.a)) + '</span><span class="ps-op">' + escPaperHtml(row.symbol) + '</span><span class="ps-b">' + escPaperHtml(shown(row.b)) + '</span></span>';
    }
    return '<li class="' + cls + '"><span class="pn">' + escPaperHtml(label) + '</span>' + box + '</li>';
  }
  function buildMathCheckPaperHtml(paper, overrides) {
    if (!paper) return '';
    var pOpts = Object.assign({}, paperPrintOpts(), overrides || {});
    var font = printFontEntry(pOpts.fontId || pOpts.fontFamily);
    var pageSize = pOpts.pageSize === 'a4' ? 'a4' : 'letter';
    var density = (pOpts.density === 'primary' || pOpts.density === 'compact') ? pOpts.density : 'standard';
    var includeKey = pOpts.includeKey === true;
    var metrics = paperMetrics(density, pageSize);
    var all = paper.samples.concat(paper.items);
    var laid = layOut(paper.kind, all, metrics);
    var sampleShapes = laid.shapes.slice(0, paper.samples.length);
    var itemShapes = laid.shapes.slice(paper.samples.length);
    var how = PAPER_HOW[paper.kind] + (all.some(function (row) { return row.remainder; }) ? ' Leave out the remainder.' : '') + (laid.cols > 1 ? ' Go across each row.' : '') + (paper.skip ? ' If you get stuck, go on to the next one.' : '');
    var timeLine = paper.limit ? fill(checkLabels().check_ready_timed, { time: fileTime(paper.limit) }) : checkLabels().check_ready_untimed;
    var rawChkBi = Array.isArray(pOpts.homeLanguages) && pOpts.homeLanguages.length
      ? pOpts.homeLanguages
      : (pOpts.bilingualLang ? [pOpts.bilingualLang] : ((state && Array.isArray(state.homeLanguages) && state.homeLanguages.length) ? state.homeLanguages : (readSharedUdlDefaults().bilingualLang ? [readSharedUdlDefaults().bilingualLang] : [])));
    var chkBiLangs = rawChkBi.map(function (c) { return String(c || '').trim().toLowerCase().split(/[-_]/)[0]; })
      .filter(function (c, i, arr) { return /^(es|fr|zh|ar|vi|pt|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(c) && arr.indexOf(c) === i; });
    var chkBiBannerHtml = (!includeKey && chkBiLangs.length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderBilingualDirectionsHtml === 'function')
      ? window.AlloPacketHandoff.renderBilingualDirectionsHtml(chkBiLangs, 'math', { mode: 'probe' })
      : '';
    var head = metrics.page + 12 * Math.ceil(paper.title.length / 50) + 15 + 8 * Math.ceil(how.length / 70) + 12 + 10
      + (chkBiBannerHtml ? (6 + chkBiLangs.length * 14) : 0)
      + (paper.samples.length ? 12 + rowsOf(sampleShapes, laid.cols, metrics).reduce(function (sum, row) { return sum + row.mm; }, 0) : 0);
    var sheets = sheetsOf(rowsOf(itemShapes, laid.cols, metrics), metrics.down - metrics.turn - head, metrics);
    var extraSpacing = font.id === 'opendyslexic' ? 'letter-spacing:0.03em;word-spacing:0.1em;line-height:1.45;' : 'line-height:1.3;';
    var scaleTitle = density === 'primary' ? '21pt' : (density === 'compact' ? '15pt' : '18pt');
    var scaleHow = density === 'primary' ? '16pt' : (density === 'compact' ? '12pt' : '14pt');
    var scaleStackH = density === 'primary' ? '45mm' : (density === 'compact' ? '30.6mm' : '36mm');
    var scaleTallH = density === 'primary' ? '55mm' : (density === 'compact' ? '37.4mm' : '44mm');
    var scaleLineH = density === 'primary' ? '22.5mm' : (density === 'compact' ? '15.3mm' : '18mm');
    var scalePairH = density === 'primary' ? '30mm' : (density === 'compact' ? '20.4mm' : '24mm');
    var scalePs = density === 'primary' ? '27pt' : (density === 'compact' ? '19pt' : '22pt');
    var scalePl = density === 'primary' ? '24pt' : (density === 'compact' ? '17pt' : '20pt');
    var scalePp = density === 'primary' ? '31pt' : (density === 'compact' ? '22pt' : '26pt');
    var css = [
      '@page{size:' + (pageSize === 'a4' ? 'A4' : 'letter') + ' portrait;margin:12mm 15mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:12mm 15mm;background:#ffffff;color:#000000;font-family:' + font.css + ';font-size:12pt;' + extraSpacing + '}',
      '@media print{body{padding:0}}',
      '.paper{max-width:185mm;margin:0 auto;color:#000000;background:#ffffff}',
      '.paper h1,.paper h2,.paper h3{color:#000000}',
      '.paper-sheet+.paper-sheet{break-before:page;page-break-before:always}',
      '.paper-page{height:8mm;margin:0;font-size:10pt;text-align:right}',
      '.paper-title{margin:0 0 4mm;font-size:' + scaleTitle + ';line-height:1.2}',
      '.paper-who{display:flex;gap:8mm;align-items:flex-end;height:10mm;margin:0 0 5mm;font-size:13pt}',
      '.paper-field{display:flex;flex:2 1 0;gap:2mm;align-items:flex-end;white-space:nowrap}',
      '.paper-field-short{flex:1 1 0}',
      '.paper-fill{display:inline-block;flex:1 1 auto;min-width:22mm;height:7mm;border-bottom:0.3mm solid #000000}',
      '.paper-how{margin:0;font-size:' + scaleHow + ';line-height:1.35}',
      '.paper-time{margin:1mm 0 5mm;font-size:' + scaleHow + ';font-weight:700}',
      '.ws-bilingual-box{margin:2mm 0 4mm;padding:2.5mm 3.5mm;border:0.4mm solid #000000;border-left:1.2mm solid #000000;background:#ffffff;color:#000000;break-inside:avoid;page-break-inside:avoid}',
      '.ws-bilingual-box[dir="rtl"]{direction:rtl;text-align:right;border-left:0.4mm solid #000000;border-right:1.2mm solid #000000}',
      '.ws-bilingual-head{margin:0 0 1mm;font-weight:700;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}',
      '.ws-bilingual-text{margin:0;font-size:max(12pt,1em);line-height:1.5;overflow-wrap:anywhere;color:#000000}',
      '.paper-sub{margin:0 0 1.5mm;font-size:12pt;line-height:1.3}',
      '.paper-turn{height:8mm;margin:0;padding-top:2mm;font-size:12pt;font-weight:700;text-align:right}',
      '.paper-items{display:grid;margin:0;padding:0;list-style:none}',
      '.paper-items.paper-samples{margin-bottom:4mm}',
      '.cols-1{grid-template-columns:minmax(0,1fr)}',
      '.cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}',
      '.cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}',
      '.cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}',
      '.cols-5{grid-template-columns:repeat(5,minmax(0,1fr))}',
      '.wide-2{grid-column:span 2}.wide-3{grid-column:span 3}.wide-4{grid-column:span 4}.wide-5{grid-column:span 5}',
      '.pi{overflow:hidden;break-inside:avoid;page-break-inside:avoid;padding:1.5mm 2mm 0;font-variant-numeric:tabular-nums lining-nums}',
      '.pi-stack{display:flex;flex-direction:column;align-items:center;height:' + scaleStackH + '}',
      '.pi-tall{height:' + scaleTallH + '}',
      '.pi-line{display:flex;gap:3mm;align-items:center;height:' + scaleLineH + '}',
      '.pi-pair{display:flex;flex-direction:column;height:' + scalePairH + ';padding:1.5mm 3mm 0}',
      '.pn{align-self:flex-start;min-width:7mm;font-size:10pt;font-weight:700;line-height:1.3;white-space:nowrap}',
      '.ps{display:inline-grid;grid-template-columns:auto auto;margin-top:1mm;font-size:' + scalePs + ';line-height:1.15}',
      '.ps-a{grid-column:2;text-align:right}',
      '.ps-op{grid-column:1;padding-right:2.5mm;border-bottom:0.6mm solid #000000}',
      '.ps-b{grid-column:2;text-align:right;border-bottom:0.6mm solid #000000}',
      '.pdv{display:inline-flex;align-items:flex-start;margin-top:11mm;font-size:' + scalePs + ';line-height:1.15}',
      '.pdv-by{padding:0.8mm 1.5mm 0 0}',
      '.pdv-in{padding:0.8mm 1mm 0 2mm;border-top:0.6mm solid #000000;border-left:0.6mm solid #000000;border-top-left-radius:3mm}',
      '.pl{font-size:' + scalePl + ';line-height:1.2;white-space:nowrap}',
      '.pblank{display:inline-block;width:16mm;height:0.9em;margin:0 1.5mm;vertical-align:baseline;border-bottom:0.6mm solid #000000}',
      '.pblank-wide{width:30mm}',
      '.pp{display:flex;justify-content:space-around;align-items:center;height:15.5mm;margin-top:0.5mm;border:0.3mm solid #000000;border-radius:2mm;font-size:' + scalePp + ';line-height:1}',
      '.pp-n{padding:0 2mm}',
      '.paper-teacher{font-size:11pt;line-height:1.35}',
      '.paper-keep{margin:0 0 2mm;font-weight:700}',
      '.paper-steps{margin:0 0 3mm;padding-left:6mm}',
      '.paper-steps li{margin:0 0 1mm}',
      '.paper-tally{display:flex;flex-wrap:wrap;gap:3mm 8mm;margin:3mm 0 4mm}',
      '.paper-tally .paper-field{flex:0 0 auto;align-items:flex-end}',
      '.paper-tally .paper-fill{flex:0 0 auto;width:22mm;height:6mm}',
      '.paper-key-note{margin:0 0 2mm;font-size:10pt}',
      '.paper-key{margin:0 0 4mm;padding:0;list-style:none;column-gap:8mm;font-variant-numeric:tabular-nums lining-nums}',
      '.key-cols-1{columns:1}.key-cols-2{columns:2}.key-cols-3{columns:3}',
      '.paper-key li{display:flex;gap:2mm;padding:0.5mm 0;border-bottom:0.2mm solid #808080;break-inside:avoid;page-break-inside:avoid}',
      '.kn{flex:0 0 15mm;font-weight:700}.kw{flex:1 1 auto}.ka{flex:0 0 auto;font-weight:700}',
      '.paper-caution{margin:0;padding:2mm 3mm;border:0.4mm solid #000000;font-weight:700;break-inside:avoid}',
      'a:focus-visible,button:focus-visible,[tabindex]:focus-visible{outline:3px solid #000000;outline-offset:2px}',
      '@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}',
      '@media(forced-colors:active){.paper-fill,.ps-op,.ps-b,.pdv-in,.pblank,.pp,.paper-key li,.paper-caution,.ws-bilingual-box{border-color:CanvasText}}',
    ].join('\n');

    var sections = [];
    if (!includeKey) {
      sheets.forEach(function (rows, n) {
        var pageLine = sheets.length > 1 ? '<p class="paper-page">Page ' + (n + 1) + ' of ' + sheets.length + '</p>' : '';
        var turnLine = n < sheets.length - 1 ? '<p class="paper-turn">Go on to the next page.</p>' : '';
        var listHtml = '<ol class="paper-items cols-' + laid.cols + '">' + rows.map(function (row) {
          var itemsHtml = '';
          for (var i = row.from; i < row.to; i++) itemsHtml += paperItemMarkup(paper.items[i], String(i + 1), itemShapes[i]);
          return itemsHtml;
        }).join('') + '</ol>';
        if (n === 0) {
          var samplesHtml = paper.samples.length
            ? '<div><h3 class="paper-sub">Practice. These do not count.</h3><ol class="paper-items paper-samples cols-' + laid.cols + '">'
              + paper.samples.map(function (row, i) { return paperItemMarkup(row, 'Practice', sampleShapes[i]); }).join('')
              + '</ol></div>'
            : '';
          sections.push('<section class="paper-sheet">' + pageLine
            + '<h1 class="paper-title">' + escPaperHtml(paper.title) + '</h1>'
            + '<p class="paper-who"><span class="paper-field">Name or code name <span class="paper-fill"></span></span><span class="paper-field paper-field-short">' + 'D' + 'ate <span class="paper-fill"></span></span></p>'
            + '<p class="paper-how">' + escPaperHtml(how) + '</p>'
            + '<p class="paper-time">' + escPaperHtml(timeLine) + '</p>'
            + chkBiBannerHtml
            + samplesHtml
            + '<h3 class="paper-sub">Start when your teacher says.</h3>'
            + listHtml + turnLine + '</section>');
        } else {
          sections.push('<section class="paper-sheet">' + pageLine + listHtml + turnLine + '</section>');
        }
      });
    } else {
      var words = teacherWords(paper);
      var longest = Math.max.apply(null, all.map(function (row) { return String(row.word).length; }));
      var keyCols = longest <= 12 ? 3 : longest <= 22 ? 2 : 1;
      var giveHtml = words.give.map(function (t) { return '<li>' + escPaperHtml(t) + '</li>'; }).join('');
      var scoreHtml = words.score.map(function (t) { return '<li>' + escPaperHtml(t) + '</li>'; }).join('');
      var tallyHtml = words.tally.map(function (row) {
        return '<span class="paper-field">' + escPaperHtml(row[0]) + ' <span class="paper-fill"></span>' + (row[1] ? ' ' + escPaperHtml(row[1]) : '') + '</span>';
      }).join('');
      var keyHtml = all.map(function (row, i) {
        var num = row.practice ? 'Practice' : String(i - paper.samples.length + 1);
        return '<li><span class="kn">' + escPaperHtml(num) + '</span><span class="kw">' + escPaperHtml(shown(row.word)) + '</span><span class="ka">' + escPaperHtml(shown(row.answer)) + '</span></li>';
      }).join('');
      sections.push('<section class="paper-sheet paper-teacher">'
        + '<h1 class="paper-title">Teacher page: ' + escPaperHtml(paper.title) + '</h1>'
        + '<p class="paper-keep">For the teacher. Keep this page away from the student.</p>'
        + '<h2 class="paper-sub">How to give it</h2><ol class="paper-steps">' + giveHtml + '</ol>'
        + '<h2 class="paper-sub">How to score it: the same way the file does</h2><ul class="paper-steps">' + scoreHtml + '</ul>'
        + '<p class="paper-tally">' + tallyHtml + '</p>'
        + '<h2 class="paper-sub">Answers</h2>'
        + '<p class="paper-key-note">' + escPaperHtml(words.note) + '</p>'
        + '<ol class="paper-key key-cols-' + keyCols + '">' + keyHtml + '</ol>'
        + '<p class="paper-caution">Scores on paper and on screen may differ. Compare a student with their own earlier results, gathered the same way.</p>'
        + '</section>');
    }

    var docTitle = (includeKey ? 'Teacher key: ' : '') + paper.title;
    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escPaperHtml(docTitle) + '</title>\n'
      + '<style>\n' + css + '\n</style>\n</head>\n<body>\n'
      + '<main class="paper" data-density="' + escPaperHtml(density) + '" data-page-size="' + escPaperHtml(pageSize) + '" data-font="' + escPaperHtml(font.id) + '" data-include-key="' + (includeKey ? 'true' : 'false') + '"' + (chkBiLangs.length ? (' data-bilingual-lang="' + escPaperHtml(chkBiLangs[0]) + '"') : '') + '>\n'
      + sections.join('\n')
      + '\n</main>\n</body>\n</html>\n';
  }
  function downloadBundle() {
    if (!built || !paperOn || !currentPaper) return;
    if (!window.AlloPacketDocx) {
      return ensureOptionalScript('packets_docx.js').then(function (mod) {
        if (!mod) return problem('This page could not load the part that makes Word files. Load the page again.');
        return downloadBundle();
      });
    }
    var zipMod = window.AlloPacketZip;
    var docxMod = window.AlloPacketDocx;
    if (!zipMod || typeof zipMod.create !== 'function') {
      return problem('This page could not load the part that makes .zip files. Load the page again.');
    }
    if (!docxMod || typeof docxMod.buildMathWorksheetDocx !== 'function') {
      return problem('This page could not load the part that makes Word files. Load the page again.');
    }
    try {
      var paper = currentPaper;
      var pOpts = paperPrintOpts();
      var stem = (built.todo && built.todo.name) ? built.todo.name.replace(/\.html$/i, '') : fileStem(paper.title);
      var paperHtml = buildMathCheckPaperHtml(paper, Object.assign({}, pOpts, { includeKey: false }));
      var keyHtml = buildMathCheckPaperHtml(paper, Object.assign({}, pOpts, { includeKey: true }));
      var bundleLangs = Array.isArray(state && state.homeLanguages) ? state.homeLanguages.slice() : [];
      var docxRes = docxMod.buildMathWorksheetDocx(docxModelFromPaper(paper, pOpts, bundleLangs),
        { zip: zipMod, filename: "04-Math-Check-Editable.docx", density: pOpts.density, pageSize: pOpts.pageSize, fontFamily: pOpts.fontFamily, homeLanguages: bundleLangs.length ? bundleLangs : undefined, bilingualLang: bundleLangs[0] || undefined });
      var enc = new TextEncoder();
      var zip = zipMod.create();
      var bundleFiles = [
        { name: '01-Interactive-Math-Check.html', role: 'Student digital', note: 'Offline interactive Timed Math Check (open in any browser)' },
        { name: '02-Math-Check-Paper.html', role: 'Student paper', note: 'Clean black-and-white student paper check (same items & order)' },
        { name: '03-Math-Check-Teacher-Key.html', role: 'Teacher only', note: 'Scoring directions and answer key — keep separate from students' },
      ];
      zip.add("01-Interactive-Math-Check.html", enc.encode(built.html));
      zip.add("02-Math-Check-Paper.html", enc.encode(paperHtml));
      zip.add("03-Math-Check-Teacher-Key.html", enc.encode(keyHtml));
      if (docxRes && docxRes.bytes) {
        zip.add("04-Math-Check-Editable.docx", docxRes.bytes);
        bundleFiles.push({ name: '04-Math-Check-Editable.docx', role: 'Editable Word', note: 'Editable Word math check' + (pOpts.includeKey ? ' (includes Teacher Answer Key on final page)' : ' (student copy only)') });
      }
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
        zip.add('00-README.txt', enc.encode(window.AlloPacketHandoff.buildBundleReadme({
          title: paper.title,
          maker: 'Timed Math Check Maker',
          mode: 'probe',
          fontFamily: pOpts.fontFamily,
          pageSize: pOpts.pageSize,
          homeLanguages: bundleLangs,
          stationMode: !!(state && state.stationMode),
          files: bundleFiles,
        })));
      }
      var parts = zip.finish();
      var bundleName = stem + '-classroom-bundle.zip';
      var url = URL.createObjectURL(new Blob(parts, { type: 'application/zip' }));
      download(url, bundleName);
      window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
      setText('making-said', 'Downloaded ' + bundleName + ' (' + fileSize(zip.bytes) + ').');
    } catch (error) {
      problem('The classroom bundle could not be made (' + said(error) + ').');
    }
  }

  // ---------------------------------------------------------------------------
  // "Open a file I made" (2026-11-13): the page fills itself in from a check made earlier. packets_reopen.js reads it
  // (readCheck, with packets_verify_core.js). The file is read in this tab only. Nothing in it is run.
  // ---------------------------------------------------------------------------
  var reopenKit = null, reopenPending = null;
  function showReopen(line, items, page) {
    setText('reopen-line', line);
    var host = $('reopen-list');
    host.textContent = '';
    (items || []).forEach(function (text) { host.appendChild(el('li', '', text)); });
    host.hidden = !(items && items.length);
    var link = $('reopen-page');
    if (page) { link.setAttribute('href', page.href); link.textContent = 'Open ' + page.name; }
    link.hidden = !page;
    show('reopen-note', true);
    $('reopen-note').focus();
  }
  function nearestTime(seconds) {
    if (!(seconds > 0)) return 0;
    return TIME_CHOICES.filter(Boolean).reduce(function (best, t) { return Math.abs(t - seconds) < Math.abs(best - seconds) ? t : best; }, TIME_DEFAULT);
  }
  function applyReopen(result, name, bytes) {
    if (!result.ok) {
      var handoff = window.AlloPacketHandoff;
      var pageHref = result.page ? result.page.href : '';
      if (pageHref && bytes) {
        reopenPending = {
          file: { name: name, bytes: bytes },
          href: pageHref,
          hash: pageHref === 'packets-results.html' ? ((handoff && handoff.RESULTS_HASH) || '#import-results') : ((handoff && handoff.HASH) || '#open-file'),
        };
      } else {
        reopenPending = null;
      }
      showReopen(result.why, [], result.page);
      return;
    }
    reopenPending = null;
    var got = result.check, items = [];
    clearTimeout(buildTimer);
    resetPreview(true);
    clearBuilt();
    var fresh = defaults();
    fresh.grades = state.grades;
    if (got.id === OWN) {
      fresh.check = OWN;
      fresh.problems = got.problems;
      fresh.title = result.title;
      fresh.time = nearestTime(got.time);
      fresh.skip = got.skip;
      fresh.allowRemainders = !!got.allowRemainders;
      var lines = got.problems ? got.problems.split('\n').length : 0;
      items.push(OWN_NAME + ': ' + count(lines, 'problem') + '. They are in step 2.');
      items.push('Time limit: ' + (fresh.time ? minutes(fresh.time) : 'no clock') + '. ' + (fresh.skip ? 'Students may skip a problem.' : 'No skip button.'));
      if (got.time > 0 && got.time !== fresh.time) items.push('The file had a clock of ' + minutes(got.time) + '. This page offers ' + listed(TIME_CHOICES.filter(Boolean).map(minutes)) + ', so ' + minutes(fresh.time) + ' is chosen.');
    } else {
      var row = readyRow(got.id);
      if (!row) { showReopen('This check is not offered on this page now.', [], null); return; }
      fresh.check = got.id;
      if (row.grades.indexOf(got.grade) >= 0) fresh.grades[got.id] = got.grade;
      else items.push('The file is for ' + (got.grade ? gradeWord(got.grade, false) : 'a grade') + ', which this page does not offer now. Choose a grade in step 2.');
      fresh.version = got.version;
      fresh.untimed = got.untimed;
      fresh.readyTitle = result.title;
      items.push(row.name + (fresh.grades[got.id] ? ', ' + gradeWord(got.grade, false) : '') + ', version ' + got.version + (got.untimed ? ', untimed' : '') + '.');
    }
    fresh.learner = result.learner || '';
    if (Array.isArray(result.homeLanguages)) {
      fresh.homeLanguages = result.homeLanguages
        .map(function (c) { return String(c || '').trim().toLowerCase(); })
        .filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(c); });
    }
    if (typeof result.stationMode === 'boolean') fresh.stationMode = result.stationMode;
    if (result.title) items.push('Title: ' + result.title + (/[.!?]$/.test(result.title) ? '' : '.'));
    result.notes.forEach(function (note) { items.push(note); });
    state = fresh;
    $('f-code').value = '';
    if ($('f-batch-names')) $('f-batch-names').value = state.learner || '';
    if ($('batch')) $('batch').open = !!state.learner;
    showCode(false);
    remember();
    goTo(1, true);
    showReopen('Filled in from ' + name + '. Change what you want, then make the new file in step 3.', items, null);
  }
  function reopenText(text, name, bytes) {
    if (!reopenKit) return;
    var rawBytes = bytes || (typeof TextEncoder === 'function' ? new TextEncoder().encode(String(text || '')).buffer : null);
    applyReopen(reopenKit.readCheck(text, { verify: window.AlloPacketVerify, builder: builder, codeName: builder.codeName }), String(name || 'the file').slice(0, 120), rawBytes);
  }
  function openReopenFile(file) {
    if (!file) return;
    var _h = window.AlloPacketStudioHelpers;
    if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, 60 * 1024 * 1024) : file.size > 60 * 1024 * 1024) { showReopen('This file is larger than 60 MB, so it cannot be opened here.', [], null); return; }
    var done = function (buf) {
      var text = typeof TextDecoder === 'function' ? new TextDecoder('utf-8').decode(buf) : '';
      reopenText(text, file.name, buf);
    };
    if (typeof file.arrayBuffer === 'function') {
      file.arrayBuffer().then(done, function () { showReopen('This browser could not read the file.', [], null); });
    } else {
      var reader = new FileReader();
      reader.onload = function () { done(reader.result); };
      reader.onerror = function () { showReopen('This browser could not read the file.', [], null); };
      reader.readAsArrayBuffer(file);
    }
  }
  function wireReopen() {
    $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
    $('reopen-file').addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      openReopenFile(file);
    });
    if ($('reopen-close')) {
      $('reopen-close').addEventListener('click', function () {
        show('reopen-note', false);
        reopenPending = null;
        if ($('reopen-choose')) $('reopen-choose').focus();
      });
    }
    var dropHost = doc.querySelector('main') || doc.body;
    var reopenBox = $('reopen');
    if (dropHost) {
      var dragDepth = 0;
      dropHost.addEventListener('dragenter', function (event) {
        if (!event.dataTransfer || !reopenKit) return;
        dragDepth++;
        if (reopenBox) reopenBox.classList.add('is-dropping');
      });
      dropHost.addEventListener('dragover', function (event) {
        if (!event.dataTransfer || !reopenKit) return;
        event.preventDefault();
        if (reopenBox) reopenBox.classList.add('is-dropping');
      });
      dropHost.addEventListener('dragleave', function () {
        dragDepth = Math.max(0, dragDepth - 1);
        if (!dragDepth && reopenBox) reopenBox.classList.remove('is-dropping');
      });
      dropHost.addEventListener('drop', function (event) {
        dragDepth = 0;
        if (reopenBox) reopenBox.classList.remove('is-dropping');
        var files = event.dataTransfer && event.dataTransfer.files;
        if (!files || !files.length || !reopenKit) return;
        event.preventDefault();
        openReopenFile(files[0]);
      });
    }
    if ($('reopen-page')) {
      $('reopen-page').addEventListener('click', function (event) {
        var handoff = window.AlloPacketHandoff;
        if (!reopenPending || !handoff || typeof handoff.redirect !== 'function') return;
        event.preventDefault();
        var target = reopenPending;
        reopenPending = null;
        handoff.redirect(target.file, target.href, target.hash).catch(function () { $('reopen-page').click(); });
      });
    }
  }
  // A file handed over by "Change this file" on Open a practice file or check (packets-open.html, packets_handoff.js),
  // or a starter draft from the Starter Pack Library (packets-packs.html).
  function applyOwnCheckFromTeach(problemsText, titleText) {
    var cleaned = String(problemsText || '').replace(/\r\n?/g, '\n').trim().slice(0, MAX_TYPED);
    if (!cleaned) return false;
    var fresh = defaults();
    fresh.check = OWN;
    fresh.problems = cleaned;
    fresh.time = 60;
    if (typeof titleText === 'string' && titleText.trim()) {
      fresh.title = titleText.replace(/\s+/g, ' ').trim().slice(0, 80);
    }
    state = fresh;
    remember();
    goTo(2, true);
    var countLines = cleaned.split('\n').filter(Boolean).length;
    showReopen('Loaded quick check on the exact facts you just taught (' + count(countLines, 'fact') + '). Check the time limit and make your check.', [], null);
    return true;
  }

  function takeHanded() {
    var handoff = window.AlloPacketHandoff;
    var hash = window.location.hash;
    var isOwnHash = !!(hash && hash.indexOf('#own=') === 0);
    var isLearnersHash = !!(hash && /(?:^#|&)learners=/.test(hash));
    var draftHash = (handoff && handoff.DRAFT_HASH) || '#import-draft';
    var isDraft = !!(handoff && hash === draftHash && typeof handoff.takeDraft === 'function');
    var isFile = !!(handoff && reopenKit && typeof handoff.take === 'function' && hash === handoff.HASH);
    if (!isOwnHash && !isLearnersHash && !isDraft && !isFile) return;
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    if (isLearnersHash) {
      var rawLearners = '';
      hash.replace(/^#/, '').split('&').forEach(function (part) {
        if (part.indexOf('learners=') !== 0) return;
        try { rawLearners = decodeURIComponent(part.slice(9).replace(/\+/g, ' ')); } catch (_) { rawLearners = ''; }
      });
      var cleanFn = (builder && typeof builder.codeName === 'function')
        ? builder.codeName
        : function (s) { return String(s || '').replace(/[^\w .-]+/g, '').trim().slice(0, 40); };
      var seenL = Object.create(null);
      var parsedCodes = [];
      String(rawLearners || '').split(/[\r\n,;]+/).forEach(function (part) {
        var c = cleanFn(part);
        if (!c || c === 'SmallGroup' || seenL[c] || parsedCodes.length >= MAX_STUDENTS) return;
        seenL[c] = true;
        parsedCodes.push(c);
      });
      if (parsedCodes.length && $('f-batch-names')) {
        $('f-batch-names').value = parsedCodes.join('\n');
        batchNamesChanged();
      }
      if (!isOwnHash && !isDraft && !isFile) return;
    }
    if (isOwnHash) {
      try {
        applyOwnCheckFromTeach(decodeURIComponent(hash.slice(5)), 'Quick check on taught facts');
      } catch (_) {}
      return;
    }
    if (isDraft) {
      handoff.takeDraft().then(function (draft) {
        if (!draft) return;
        if (draft.kind === 'math_own_check') {
          applyOwnCheckFromTeach(draft.problems, draft.title);
          return;
        }
        if (draft.kind !== 'math_check' && draft.kind !== 'math_number_sense') return;
        var wantedId = draft.kind === 'math_number_sense'
          ? String(draft.measure || 'quantity_discrimination')
          : String(draft.checkId || 'math_computation');
        var row = readyRow(wantedId) || readyRow('math_computation');
        if (!row) return;
        var fresh = defaults();
        fresh.check = row.id;
        var gradeStr = String(draft.grade || (row.grades && row.grades[0]) || '2');
        if (row.grades.indexOf(gradeStr) >= 0) fresh.grades[row.id] = gradeStr;
        var verStr = String(draft.version || 'A').toUpperCase();
        if (['A', 'B', 'C'].indexOf(verStr) >= 0) fresh.version = verStr;
        fresh.untimed = !!draft.untimed;
        if (typeof draft.title === 'string' && draft.title.trim()) fresh.readyTitle = draft.title.trim().slice(0, 80);
        state = fresh;
        var chkCodes = typeof handoff.cleanStudentCodes === 'function' ? handoff.cleanStudentCodes(draft.studentCodes) : [];
        if (chkCodes.length && $('f-batch-names')) {
          $('f-batch-names').value = chkCodes.join('\n');
          drawBatch();
        }
        remember();
        goTo(2, true);
        var notes = chkCodes.length ? ['Students (' + chkCodes.length + ' pre-filled in batch list): ' + chkCodes.join(', ') + '.'] : [];
        showReopen('Loaded ' + (draft.kind === 'math_number_sense' ? 'follow-up check: ' : 'starter check: ') + row.name + ', ' + gradeWord(fresh.grades[row.id] || gradeStr, false) + ', version ' + fresh.version + '.', notes, null);
      }, function () {});
      return;
    }
    handoff.take().then(function (file) {
      if (!file) { showReopen('The file is not here any more. Choose it with Open a file I made.', [], null); return; }
      reopenText(new TextDecoder('utf-8').decode(file.bytes), file.name, file.bytes);
    }, function () { showReopen('This browser could not hand the file over. Choose it with Open a file I made.', [], null); });
  }

  // ---------------------------------------------------------------------------
  // Moving between the steps
  // ---------------------------------------------------------------------------
  // Why step 3 cannot be reached yet, or '' when it can.
  function stopAtStep2() {
    if (state.check === OWN) { drawOwn(); if (ownStop) return ownStop; }
    else if (!gradeNow()) return 'Choose a grade to go on.';
    var stop = codeProblem();
    if (stop) return stop + ' Make it longer, or leave it empty for no code.';
    return '';
  }
  function goTo(wanted, quiet) {
    var target = wanted, stop = '';
    if (target >= 2 && !state.check) {
      target = 1;
      setText('step-1-problem', 'Choose a check to go on.');
    }
    if (target === 3) {
      stop = stopAtStep2();
      if (stop) target = 2;
    }
    if (target !== 3) { clearTimeout(buildTimer); stopPreviewSession(); clearBuilt(); show('making', false); }
    // Sent back to the step already on screen: the reason is announced and the focus stays where it is.
    var stayed = target !== wanted && target === step;
    step = target;
    [1, 2, 3].forEach(function (n) { show('step-' + n, n === step); });
    Array.prototype.forEach.call(doc.querySelectorAll('.step-tab'), function (tab) {
      var n = Number(tab.getAttribute('data-go'));
      if (n === step) tab.setAttribute('aria-current', 'step'); else tab.removeAttribute('aria-current');
      tab.classList.toggle('is-done', n < step);
    });
    var name = productName();
    doc.title = (name ? name + ': ' : '') + 'Make a math check, step ' + step + ' of 3';
    syncCheck();
    if (step === 2) {
      var mine = state.check === OWN;
      show('panel-ready', !mine);
      show('panel-own', mine);
      if (mine) drawOwnPanel(); else drawReady();
      drawCheckSupports();
      drawCode();
      setText('step-2-problem', stop);
    }
    if (step === 3) {
      drawTitle();
      syncCodeName();
      if ($('f-station-mode')) {
        $('f-station-mode').checked = !!state.stationMode;
        if ($('f-station-mode').parentNode && $('f-station-mode').parentNode.classList) {
          $('f-station-mode').parentNode.classList.toggle('is-on', !!state.stationMode);
        }
      }
      drawBilingualPicker();
      drawBatch();
      makeSoon(30);
    }
    if (!quiet && !stayed) {
      var heading = $('step-' + step + '-title');
      if (heading) { heading.focus(); if (typeof heading.scrollIntoView === 'function') heading.scrollIntoView({ block: 'start' }); }
    }
  }

  function drawBilingualPicker() {
    var host = $('bilingual-langs');
    var sb = window.AlloPacketStationBilingual;
    if (!host || !sb || typeof sb.listLanguages !== 'function') return;
    var selected = Array.isArray(state.homeLanguages) ? state.homeLanguages : [];
    host.textContent = '';
    host.appendChild(el('p', 'field-label', 'Home-language directions (optional)'));
    host.appendChild(el('p', 'hint', 'Adds an offline toggle for written and spoken directions in selected home languages alongside English (spoken home-language directions use the device local voice; English uses pre-recorded clips). Math problems stay unchanged.'));
    var list = el('p', 'pill-list');
    sb.listLanguages().forEach(function (lang) {
      var on = selected.indexOf(lang.code) >= 0;
      var item = el('label', 'radio' + (on ? ' is-on' : ''));
      var cb = el('input');
      cb.type = 'checkbox';
      cb.value = lang.code;
      cb.checked = on;
      cb.addEventListener('change', function () {
        var cur = Array.isArray(state.homeLanguages) ? state.homeLanguages.slice() : [];
        if (cb.checked) { if (cur.indexOf(lang.code) < 0) cur.push(lang.code); }
        else { cur = cur.filter(function (c) { return c !== lang.code; }); }
        state.homeLanguages = cur;
        remember();
        item.classList.toggle('is-on', cb.checked);
        if (typeof sb.renderBilingualPreview === 'function') sb.renderBilingualPreview(doc, host, cur, { mode: 'check' });
        if (step === 3) makeSoon(30);
      });
      var sp = el('span', '', lang.name + (lang.nativeName && lang.nativeName !== lang.name ? ' (' + lang.nativeName + ')' : ''));
      item.appendChild(cb);
      item.appendChild(sp);
      list.appendChild(item);
    });
    host.appendChild(list);
    if (typeof sb.renderBilingualPreview === 'function') sb.renderBilingualPreview(doc, host, selected, { mode: 'check' });
  }

  function wire() {
    Array.prototype.forEach.call(doc.querySelectorAll('.step-tab'), function (tab) {
      tab.addEventListener('click', function () { goTo(Number(tab.getAttribute('data-go'))); });
    });
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="check"]'), function (radio) {
      radio.addEventListener('change', function () { if (!radio.checked) return; state.check = radio.value; resetPreview(false); remember(); syncCheck(); });
    });
    $('next-1').addEventListener('click', function () { goTo(2); });
    $('back-2').addEventListener('click', function () { goTo(1); });
    $('next-2').addEventListener('click', function () { goTo(3); });
    $('back-3').addEventListener('click', function () { goTo(2); });
    $('fix-choices').addEventListener('click', function () { goTo(2); });
    $('retry').addEventListener('click', function () { makeSoon(30); });
    mountChkQuickRecipes();
    mountQuickProblemBar();
    $('f-problems').addEventListener('input', function () {
      state.problems = this.value.slice(0, MAX_TYPED);
      remember();
      clearTimeout(ownTimer);
      ownTimer = setTimeout(drawOwn, 250);
    });
    if ($('own-example')) {
      $('own-example').addEventListener('click', function () {
        state.problems = [
          '7 + 8', '12 - 5', '6 x 4', '24 / 6', '15 + 9', '30 - 12', '8 x 7', '36 / 9', '9 + 6', '18 - 9',
          '5 x 8', '42 / 7', '14 + 7', '25 - 8', '9 x 3', '32 / 4', '16 + 8', '21 - 6', '7 x 6', '48 / 8',
          '13 + 9', '27 - 9', '4 x 9', '28 / 7', '11 + 8', '34 - 15', '8 x 6', '45 / 9', '17 + 6', '29 - 11',
          '9 x 7', '54 / 6', '19 + 8', '33 - 14', '6 x 8', '56 / 8', '18 + 7', '40 - 17', '7 x 9', '63 / 9',
        ].join('\n');
        $('f-problems').value = state.problems;
        remember();
        drawOwn();
        $('f-problems').focus();
      });
    }
    // The title is in step 3 (2026-11-13): the file is made again as it is typed.
    $('f-title').addEventListener('input', function () {
      var typed = this.value.slice(0, 80);
      if (state.check === OWN) state.title = typed; else state.readyTitle = typed;
      remember();
      if (step === 3) makeSoon(400);
    });
    $('f-batch-names').addEventListener('input', batchNamesChanged);
    $('f-batch-rotate').addEventListener('change', function () { this.parentNode.classList.toggle('is-on', this.checked); batchNamesChanged(); });
    $('batch-make').addEventListener('click', makeBatch);
    if ($('batch-load') && $('batch-file')) {
      if (window.AlloPacketHandoff && window.AlloPacketHandoff.mountClassList) {
        window.AlloPacketHandoff.mountClassList($('f-batch-names'), $('batch-load').parentNode);
      }
      $('batch-load').addEventListener('click', function () { $('batch-file').click(); });
      $('batch-file').addEventListener('change', function () {
        var file = this.files && this.files[0];
        this.value = '';
        if (!file) return;
        var _h = window.AlloPacketStudioHelpers;
        if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, 65536) : file.size > 65536) { setText('batch-problem', 'That text file is too large for a list of code names.'); return; }
        var r = new FileReader();
        r.onload = function () {
          var lines = String(r.result || '').replace(/^\uFEFF/, '').split(/\r?\n/).map(cleanRosterLine).filter(Boolean);
          $('f-batch-names').value = lines.join('\n');
          setText('batch-problem', '');
          batchNamesChanged();
        };
        r.onerror = function () { setText('batch-problem', 'This browser could not read that text file.'); };
        r.readAsText(file);
      });
    }
    $('f-skip').addEventListener('change', function () { state.skip = this.checked; remember(); this.parentNode.classList.toggle('is-on', this.checked); });
    if ($('f-remainders')) {
      $('f-remainders').addEventListener('change', function () {
        state.allowRemainders = this.checked;
        remember();
        this.parentNode.classList.toggle('is-on', this.checked);
        drawOwn();
      });
    }
    $('f-untimed').addEventListener('change', function () {
      state.untimed = this.checked;
      if (this.checked) state.timeMultiplier = 1;
      resetPreview(false);
      this.parentNode.classList.toggle('is-on', this.checked);
      drawUntimed();
      drawFormLine();
    });
    if ($('f-ext-time')) {
      $('f-ext-time').addEventListener('change', function () {
        var m = Number(this.value);
        state.timeMultiplier = (m === 1.5 || m === 2) ? m : 1;
        if (state.timeMultiplier > 1) state.untimed = false;
        resetPreview(false);
        drawUntimed();
        drawFormLine();
      });
    }
    if ($('f-vertical-math')) {
      $('f-vertical-math').addEventListener('change', function () {
        state.verticalMath = this.checked;
        this.parentNode.classList.toggle('is-on', this.checked);
      });
    }
    if ($('f-hide-timer')) {
      $('f-hide-timer').addEventListener('change', function () {
        state.hideTimer = this.checked;
        this.parentNode.classList.toggle('is-on', this.checked);
      });
    }
    if ($('f-read-aloud')) {
      $('f-read-aloud').addEventListener('change', function () {
        state.readAloud = this.checked;
        this.parentNode.classList.toggle('is-on', this.checked);
      });
    }
    $('f-code').addEventListener('input', function () { drawCode(); if (!codeProblem()) setText('step-2-problem', ''); });
    $('code-show').addEventListener('click', function () { showCode(this.getAttribute('aria-pressed') !== 'true'); });
    $('save').addEventListener('click', saveFile);
    $('print').addEventListener('click', printPaper);
    if ($('download-docx')) $('download-docx').addEventListener('click', downloadDocx);
    if ($('download-bundle')) $('download-bundle').addEventListener('click', downloadBundle);
    if ($('ps-open-results')) $('ps-open-results').addEventListener('click', openMathPaperInResults);
    if ($('ps-copy-summary')) $('ps-copy-summary').addEventListener('click', copyMathPaperSummary);
    if ($('ps-download-docx')) $('ps-download-docx').addEventListener('click', downloadMathPaperDocx);
    ['f-ps-learner', 'f-ps-correct', 'f-ps-attempted', 'f-ps-digits', 'f-ps-seconds', 'f-ps-lang'].forEach(function (id) {
      var node = $(id);
      if (!node) return;
      node.addEventListener(id === 'f-ps-lang' ? 'change' : 'input', function () {
        if (id === 'f-ps-seconds') node.setAttribute('data-edited', '1');
        updatePaperScorePreview();
      });
    });
    if ($('f-station-mode')) $('f-station-mode').addEventListener('change', function () {
      state.stationMode = this.checked;
      remember();
      if (this.parentNode && this.parentNode.classList) this.parentNode.classList.toggle('is-on', this.checked);
      if (step === 3) makeSoon(30);
    });
    var syncPaperOptions = function () {
      if (paperOn && currentPaperLesson) {
        try { drawPaper(currentPaperLesson); } catch (_) {}
      }
    };
    if ($('f-docx-density')) $('f-docx-density').addEventListener('change', syncPaperOptions);
    if ($('f-docx-page-size')) $('f-docx-page-size').addEventListener('change', syncPaperOptions);
    if ($('f-math-print-font')) $('f-math-print-font').addEventListener('change', syncPaperOptions);
    if ($('f-docx-key')) $('f-docx-key').addEventListener('change', function () {
      if (this.parentNode && this.parentNode.classList) this.parentNode.classList.toggle('is-on', this.checked);
      syncPaperOptions();
    });
    $('forget').addEventListener('click', function () {
      try { window.localStorage.removeItem(STORE_KEY); } catch (_) {}
      resetPreview(true);
      state = defaults();
      $('f-code').value = '';
      $('f-title').value = '';
      if ($('f-station-mode')) {
        $('f-station-mode').checked = false;
        if ($('f-station-mode').parentNode && $('f-station-mode').parentNode.classList) $('f-station-mode').parentNode.classList.remove('is-on');
      }
      if ($('f-remainders')) {
        $('f-remainders').checked = false;
        if ($('f-remainders').parentNode && $('f-remainders').parentNode.classList) $('f-remainders').parentNode.classList.remove('is-on');
      }
      if ($('f-ext-time')) { $('f-ext-time').value = '1'; $('f-ext-time').disabled = false; }
      ['f-vertical-math', 'f-hide-timer', 'f-read-aloud'].forEach(function (id) {
        if ($(id)) { $(id).checked = false; if ($(id).parentNode && $(id).parentNode.classList) $(id).parentNode.classList.remove('is-on'); }
      });
      if ($('f-batch-names')) $('f-batch-names').value = '';
      state.homeLanguages = [];
      drawBilingualPicker();
      show('reopen-note', false);
      reopenPending = null;
      showCode(false);
      goTo(1, true);
      setText('forget-said', 'Done. The page is back to how it started.');
    });
  }

  // ---------------------------------------------------------------------------
  // Literacy CBM Examiner Sheets (Paper — NWF, LNF, RAN, ORF)
  // Uses builder.listLiteracyCbmForms, buildLiteracyCbmExaminerHtml, and buildLiteracyCbmResultJson.
  // ---------------------------------------------------------------------------
  var litCatalog = null;
  var litLive = {
    formData: null,
    missedMap: Object.create(null),
    lastAttemptedIndex: -1,
    mode: 'missed',
    running: false,
    elapsedSec: 0,
    hesitationSec: 0,
    undoStack: [],
    timerId: 0,
  };
  var ORF_MODES = [
    ['sub', 'Sub'],
    ['om', 'Om'],
    ['ins', 'Ins'],
    ['told', 'Told'],
    ['sc', 'SC'],
    ['last', 'Set Last Word'],
  ];
  var NWF_MODES = [
    ['missed', 'Whole Word Missed'],
    ['partial', 'Partial CLS'],
    ['wwr', 'WWR'],
    ['last', 'Set Last Item'],
  ];
  var GRID_MODES = [
    ['missed', 'Flag Missed'],
    ['last', 'Set Last Item'],
  ];
  var MISCUE_BADGES = { sub: 'Sub', om: 'Om', ins: 'Ins', told: 'Told', sc: 'SC', missed: 'Missed', wwr: 'WWR' };
  function isSrQuiet() {
    try {
      if (window.AlloPacketUdl && typeof window.AlloPacketUdl.isScreenReaderQuiet === 'function' && window.AlloPacketUdl.isScreenReaderQuiet()) return true;
      var de = document.documentElement;
      if (de && de.dataset && (de.dataset.udlSrQuiet === '1' || de.dataset.alloSrQuiet === '1')) return true;
    } catch (_) {}
    return false;
  }
  function playLitEndChime() {
    if (isSrQuiet()) return;
    var muteBox = $('f-lit-mute');
    if (muteBox && muteBox.checked) return;
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var now = ctx.currentTime || 0;
      var tone = function (freq, startOffset, dur) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + startOffset);
        gain.gain.setValueAtTime(0.08, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + dur);
      };
      tone(660, 0, 0.16);
      tone(880, 0.18, 0.24);
      if (typeof ctx.close === 'function') window.setTimeout(function () { try { ctx.close(); } catch (_) {} }, 600);
    } catch (_) {}
  }
  function clearLitHesitation() {
    litLive.hesitationSec = 0;
    setText('lit-cbm-hesitation', '');
    show('lit-cbm-hesitation', false);
  }
  function clearLitTimerAlert() {
    setText('lit-cbm-timer-alert', '');
    show('lit-cbm-timer-alert', false);
  }
  function syncLitUndoButton() {
    var btn = $('lit-cbm-undo');
    if (btn) btn.disabled = !litLive.undoStack.length;
  }
  var RAN_CAUTION = 'Caution: more than 1 in 10 were named wrong, so read this score with care.';
  function currentLitLiveScore() {
    var fd = litLive.formData;
    if (!fd || !builder || typeof builder.scoreLiteracyCbmTapState !== 'function') return null;
    var secForScore = litLive.elapsedSec > 0 ? litLive.elapsedSec : (fd.timeLimitS || 0);
    return builder.scoreLiteracyCbmTapState({
      kind: fd.kind,
      items: fd.items,
      missedMap: litLive.missedMap,
      lastAttemptedIndex: litLive.lastAttemptedIndex >= 0 ? litLive.lastAttemptedIndex : undefined,
      elapsedSec: secForScore,
    });
  }
  function litKindNow() {
    var sel = $('f-lit-kind');
    return sel && sel.value ? sel.value : 'NWF';
  }
  function litGradeNow() {
    var sel = $('f-lit-grade');
    return sel && sel.value ? sel.value : '';
  }
  function litFormNow() {
    var sel = $('f-lit-form');
    return sel && sel.value ? sel.value : 'A';
  }
  function litPageSizeNow() {
    var sel = $('f-lit-page-size');
    return sel && sel.value === 'a4' ? 'a4' : 'letter';
  }
  function litFontNow() {
    var sel = $('f-lit-font');
    return normalizePrintFont(sel ? sel.value : 'arial');
  }
  function formatClockSec(sec) {
    var n = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(n / 60);
    var s = n % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function stopLitTimer() {
    if (litLive.timerId) {
      window.clearInterval(litLive.timerId);
      litLive.timerId = 0;
    }
    litLive.running = false;
  }
  function drawLitTimerDisplay() {
    var fd = litLive.formData;
    var limit = fd && fd.timeLimitS ? fd.timeLimitS : null;
    var shownSec = limit ? Math.max(0, limit - litLive.elapsedSec) : litLive.elapsedSec;
    setText('lit-cbm-timer-display', formatClockSec(shownSec));
    var startBtn = $('lit-cbm-timer-start');
    var pauseBtn = $('lit-cbm-timer-pause');
    if (startBtn) startBtn.disabled = !!litLive.running;
    if (pauseBtn) pauseBtn.disabled = !litLive.running;
    syncLitUndoButton();
  }
  var lastSyncedLitMiscueSum = 0;
  function syncLitLiveToInputs(scoreObj, isReset) {
    if (!scoreObj) return;
    var fd = litLive.formData;
    var setVal = function (id, val) {
      var node = $(id);
      if (node) node.value = String(val);
    };
    setVal('f-lit-attempted', scoreObj.attempted);
    setVal('f-lit-errors', scoreObj.errors);
    if (litLive.elapsedSec > 0) {
      setVal('f-lit-seconds', litLive.elapsedSec);
    } else if (fd && fd.timeLimitS) {
      setVal('f-lit-seconds', fd.timeLimitS);
    } else if (isReset) {
      setVal('f-lit-seconds', '');
    }
    setVal('f-lit-sub', scoreObj.miscues.sub);
    setVal('f-lit-om', scoreObj.miscues.om);
    setVal('f-lit-ins', scoreObj.miscues.ins);
    setVal('f-lit-sc', scoreObj.miscues.sc);
    setVal('f-lit-told', scoreObj.miscues.told);
    lastSyncedLitMiscueSum = (scoreObj.miscues.sub || 0) + (scoreObj.miscues.om || 0) + (scoreObj.miscues.ins || 0) + (scoreObj.miscues.told || 0);
    updateLitScorePreview();
  }
  function drawLitLiveSummary(syncInputs, isReset) {
    var fd = litLive.formData;
    var host = $('lit-cbm-live-summary');
    var scored = currentLitLiveScore();
    if (!fd || !scored) {
      if (host) host.textContent = '';
      return;
    }
    if (syncInputs) syncLitLiveToInputs(scored, !!isReset);
    if (!host) return;
    host.textContent = '';
    var rateText = scored.rate != null ? (scored.rate + ' ' + scored.unitLabel) : (scored.noScoreReason === 'stopped_early' ? 'No score (the grid was not finished)' : 'No score (under 20 seconds)');
    var mainLine = 'Live score: ' + rateText + ' · ' + scored.accuracyPct + '% accuracy (' + scored.correct + ' of ' + scored.attempted + ')';
    if (fd.kind === 'ORF') {
      mainLine += ' · Sub ' + scored.miscues.sub + ', Om ' + scored.miscues.om + ', Ins ' + scored.miscues.ins + ', Told ' + scored.miscues.told + ', SC ' + scored.miscues.sc;
    } else if (fd.kind === 'NWF') {
      mainLine += ' · ' + scored.wordsAttempted + ' words reached · ' + (scored.wwr || 0) + ' WWR';
    }
    host.appendChild(el('span', 'count-line', mainLine + '.'));
    if (scored.manyErrors) host.appendChild(el('span', 'hint', ' ' + RAN_CAUTION));
    if (fd.instructionalReference && fd.instructionalReference.displayText) {
      host.appendChild(el('span', 'hint', fd.instructionalReference.displayText));
    }
  }
  function drawLitModeBar() {
    var host = $('lit-cbm-mode-bar');
    var fd = litLive.formData;
    if (!host || !fd) return;
    host.textContent = '';
    var modes = fd.kind === 'ORF' ? ORF_MODES : (fd.kind === 'NWF' ? NWF_MODES : GRID_MODES);
    modes.forEach(function (pair) {
      var key = pair[0], label = pair[1];
      var active = litLive.mode === key;
      var btn = el('button', 'btn btn-small', label);
      btn.type = 'button';
      btn.setAttribute('data-lit-mode', key);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('btn-primary', active);
      btn.classList.toggle('is-on', active);
      btn.addEventListener('click', function () {
        litLive.mode = key;
        drawLitModeBar();
      });
      host.appendChild(btn);
    });
  }
  function refreshLitGridButtons() {
    var host = $('lit-cbm-live-grid');
    if (!host) return;
    var btns = host.querySelectorAll('button[data-lit-idx]');
    Array.prototype.forEach.call(btns, function (btn) {
      var idx = Number(btn.getAttribute('data-lit-idx'));
      var fd = litLive.formData;
      var item = fd && fd.items[idx];
      var baseText = item ? item.label : '';
      var rawTag = has(litLive.missedMap, idx) ? litLive.missedMap[idx] : '';
      var isLast = idx === litLive.lastAttemptedIndex;
      var isSc = rawTag === 'sc';
      var isWwr = !!(rawTag && typeof rawTag === 'object' && rawTag.wwr && !(rawTag.clsMissed > 0));
      var clsMissed = rawTag && typeof rawTag === 'object' && typeof rawTag.clsMissed === 'number' ? rawTag.clsMissed : null;
      var isErr = !!rawTag && !isSc && !isWwr && (clsMissed === null || clsMissed > 0);
      var badge = '';
      var miscueAttr = '';
      if (isWwr) {
        badge = 'WWR';
        miscueAttr = 'wwr';
      } else if (rawTag && typeof rawTag === 'object') {
        var maxCls = item && typeof item.cls === 'number' && item.cls > 0 ? item.cls : 3;
        badge = clsMissed != null && clsMissed < maxCls ? ('-' + clsMissed + ' CLS') : 'Missed';
        miscueAttr = clsMissed != null && clsMissed < maxCls ? ('cls-' + clsMissed) : (rawTag.type || 'missed');
      } else if (rawTag) {
        badge = MISCUE_BADGES[rawTag === true ? 'missed' : rawTag] || 'Missed';
        miscueAttr = rawTag === true ? 'missed' : String(rawTag);
      }
      btn.textContent = '';
      btn.appendChild(el('span', '', baseText));
      if (badge) {
        btn.appendChild(el('span', 'chip-tag', badge));
      }
      if (isLast) {
        btn.appendChild(el('span', 'chip-tag', 'Last'));
      }
      btn.classList.toggle('is-missed', isErr);
      btn.classList.toggle('is-omitted', isErr);
      btn.classList.toggle('is-sc', isSc);
      btn.classList.toggle('is-wwr', isWwr);
      btn.classList.toggle('is-on', isSc || isWwr);
      btn.classList.toggle('is-last', isLast);
      btn.classList.toggle('btn-primary', isLast);
      if (miscueAttr) btn.setAttribute('data-miscue', miscueAttr);
      else btn.removeAttribute('data-miscue');
      if (clsMissed != null && clsMissed > 0) btn.setAttribute('data-cls-missed', String(clsMissed));
      else btn.removeAttribute('data-cls-missed');
      btn.setAttribute('aria-pressed', (isErr || isSc || isWwr || isLast) ? 'true' : 'false');
      var stateNote = (badge ? ', ' + badge : '') + (isLast ? ', last item' : '');
      btn.setAttribute('aria-label', 'Item ' + (idx + 1) + ': ' + baseText + stateNote);
    });
  }
  function pushLitUndo(idx) {
    var hadPrev = has(litLive.missedMap, idx);
    var rawPrev = hadPrev ? litLive.missedMap[idx] : null;
    var prevVal = rawPrev && typeof rawPrev === 'object' ? Object.assign({}, rawPrev) : rawPrev;
    litLive.undoStack.push({
      idx: idx,
      hadPrev: hadPrev,
      prevVal: prevVal,
      prevLast: litLive.lastAttemptedIndex,
      prevMode: litLive.mode,
    });
    if (litLive.undoStack.length > 100) litLive.undoStack.shift();
    syncLitUndoButton();
  }
  function undoLitTap() {
    if (!litLive.undoStack.length) return;
    var snap = litLive.undoStack.pop();
    if (snap.hadPrev) litLive.missedMap[snap.idx] = snap.prevVal;
    else delete litLive.missedMap[snap.idx];
    litLive.lastAttemptedIndex = snap.prevLast;
    clearLitHesitation();
    syncLitUndoButton();
    refreshLitGridButtons();
    drawLitLiveSummary(true);
  }
  function handleLitItemTap(idx, forceLast) {
    var fd = litLive.formData;
    if (!fd || idx < 0 || idx >= fd.items.length) return;
    clearLitHesitation();
    pushLitUndo(idx);
    if (forceLast || litLive.mode === 'last') {
      litLive.lastAttemptedIndex = idx;
      clearLitTimerAlert();
      if (!forceLast && litLive.mode === 'last') {
        litLive.mode = fd.kind === 'ORF' ? 'sub' : 'missed';
        drawLitModeBar();
      }
    } else if (fd.kind === 'ORF') {
      var mode = litLive.mode;
      if (litLive.missedMap[idx] === mode) delete litLive.missedMap[idx];
      else litLive.missedMap[idx] = mode;
      if (litLive.lastAttemptedIndex >= 0 && idx > litLive.lastAttemptedIndex) {
        litLive.lastAttemptedIndex = idx;
      }
    } else if (fd.kind === 'NWF') {
      var item = fd.items[idx];
      var maxCls = item && typeof item.cls === 'number' && item.cls > 0 ? item.cls : 3;
      var cur = has(litLive.missedMap, idx) ? litLive.missedMap[idx] : null;
      if (litLive.mode === 'partial') {
        var prevCls = cur && typeof cur === 'object' && typeof cur.clsMissed === 'number' ? cur.clsMissed : (cur === true ? maxCls : 0);
        var nextCls = (prevCls + 1) % (maxCls + 1);
        if (nextCls === 0) delete litLive.missedMap[idx];
        else litLive.missedMap[idx] = { type: 'missed', clsMissed: nextCls, wwr: false };
      } else if (litLive.mode === 'wwr') {
        var alreadyWwr = !!(cur && typeof cur === 'object' && cur.wwr && !(cur.clsMissed > 0));
        if (alreadyWwr) delete litLive.missedMap[idx];
        else litLive.missedMap[idx] = { type: 'missed', clsMissed: 0, wwr: true };
      } else {
        var alreadyFull = cur === true || (cur && typeof cur === 'object' && cur.clsMissed === maxCls && !cur.wwr);
        if (alreadyFull) delete litLive.missedMap[idx];
        else litLive.missedMap[idx] = { type: 'missed', clsMissed: maxCls, wwr: false };
      }
      if (litLive.lastAttemptedIndex >= 0 && idx > litLive.lastAttemptedIndex) {
        litLive.lastAttemptedIndex = idx;
      }
    } else {
      if (litLive.missedMap[idx]) delete litLive.missedMap[idx];
      else litLive.missedMap[idx] = true;
      if (litLive.lastAttemptedIndex >= 0 && idx > litLive.lastAttemptedIndex) {
        litLive.lastAttemptedIndex = idx;
      }
    }
    refreshLitGridButtons();
    drawLitLiveSummary(true);
  }
  function drawLitLiveGrid() {
    var host = $('lit-cbm-live-grid');
    var fd = litLive.formData;
    if (!host) return;
    host.textContent = '';
    if (!fd || !Array.isArray(fd.lines) || !fd.lines.length) return;
    var cumWord = fd.kind === 'NWF' ? 'Cum. CLS ' : (fd.kind === 'LNF' ? 'Cum. LPM ' : (fd.kind === 'ORF' ? 'Cum. words ' : 'Cum. items '));
    fd.lines.forEach(function (ln) {
      var rowSec = el('section', 'ws-ie-item');
      rowSec.appendChild(el('p', 'ws-ie-sec-count', 'Line ' + ln.lineNum + ' · ' + cumWord + ln.cumulative));
      var list = el('ol', 'pill-list');
      ln.entries.forEach(function (entry) {
        var li = el('li', '');
        var btn = el('button', 'btn btn-small', entry.label);
        btn.type = 'button';
        btn.setAttribute('data-lit-idx', String(entry.index));
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', function () { handleLitItemTap(entry.index, false); });
        btn.addEventListener('contextmenu', function (ev) {
          ev.preventDefault();
          handleLitItemTap(entry.index, true);
        });
        li.appendChild(btn);
        list.appendChild(li);
      });
      rowSec.appendChild(list);
      host.appendChild(rowSec);
    });
    refreshLitGridButtons();
  }
  function resetLitLiveCompanion(syncInputs) {
    stopLitTimer();
    litLive.missedMap = Object.create(null);
    litLive.lastAttemptedIndex = -1;
    litLive.elapsedSec = 0;
    litLive.undoStack = [];
    clearLitHesitation();
    clearLitTimerAlert();
    var fd = litLive.formData;
    litLive.mode = fd && fd.kind === 'ORF' ? 'sub' : 'missed';
    if (fd) {
      if (fd.kind === 'ORF') {
        setText('lit-cbm-timer-hint', 'Start the 60-second timer on the first word. If the student pauses for 3 seconds, supply the word and tag Told. SC does not count as an error.');
      } else if (fd.kind === 'NWF') {
        setText('lit-cbm-timer-hint', 'Start the 60-second timer when the student begins. Use Whole Word Missed, Partial CLS (tap to cycle 1 to 3 missed sounds), WWR for whole words read, or Set Last Item.');
      } else if (fd.kind === 'RAN') {
        setText('lit-cbm-timer-hint', 'Do the practice row first. If the student cannot name all five, stop and do not score this check. Then start the stopwatch, and stop it when the student finishes item 50. Click any missed item, or use Set Last Item (or right-click).');
      } else {
        setText('lit-cbm-timer-hint', 'Start the 60-second timer when the student begins. Click any missed item, or use Set Last Item (or right-click) to record the last item reached.');
      }
    }
    drawLitTimerDisplay();
    drawLitModeBar();
    drawLitLiveGrid();
    drawLitLiveSummary(!!syncInputs, !!syncInputs);
  }
  function loadLitLiveForm(resetInputs) {
    if (!builder || typeof builder.getLiteracyCbmFormData !== 'function') return;
    var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
    if (!grade || !form) { litLive.formData = null; return; }
    try {
      litLive.formData = builder.getLiteracyCbmFormData({ kind: kind, grade: grade, form: form });
    } catch (_) {
      litLive.formData = null;
    }
    resetLitLiveCompanion(!!resetInputs);
  }
  function onLitClockStep() {
    if (!litLive.running) return;
    litLive.elapsedSec += 1;
    var fd = litLive.formData;
    var limit = fd && fd.timeLimitS;
    if (limit && litLive.elapsedSec >= limit) {
      litLive.elapsedSec = limit;
      stopLitTimer();
      clearLitHesitation();
      litLive.mode = 'last';
      drawLitModeBar();
      setText('lit-cbm-timer-alert', 'Time is up (' + limit + ' seconds). Tap the last item the student read.');
      show('lit-cbm-timer-alert', true);
      playLitEndChime();
    } else if (fd && fd.kind === 'ORF') {
      litLive.hesitationSec += 1;
      if (litLive.hesitationSec >= 3) {
        setText('lit-cbm-hesitation', '3 seconds since last tap: if the student hesitates, supply the word and tag Told.');
        show('lit-cbm-hesitation', true);
      }
    }
    drawLitTimerDisplay();
    drawLitLiveSummary(true);
  }
  function startLitTimer() {
    if (litLive.running) return;
    clearLitTimerAlert();
    clearLitHesitation();
    var limit = litLive.formData && litLive.formData.timeLimitS;
    if (limit && litLive.elapsedSec >= limit) litLive.elapsedSec = 0;
    litLive.running = true;
    litLive.timerId = window.setInterval(onLitClockStep, 1000);
    drawLitTimerDisplay();
  }
  function pauseLitTimer() {
    stopLitTimer();
    clearLitHesitation();
    drawLitTimerDisplay();
    drawLitLiveSummary(true);
  }
  function stopAndMarkLitLast() {
    stopLitTimer();
    clearLitHesitation();
    litLive.mode = 'last';
    drawLitTimerDisplay();
    drawLitModeBar();
    drawLitLiveSummary(true);
  }
  function syncLitDocxButton() {
    var docxMod = window.AlloPacketDocx;
    var available = !!(window.AlloPacketZip && (!docxMod || typeof docxMod.buildLiteracyCbmDocx === 'function'));
    show('lit-cbm-download-docx', available);
    var btn = $('lit-cbm-download-docx');
    if (btn) btn.disabled = !available;
  }
  function downloadLitExaminerDocx() {
    setText('lit-cbm-problem', '');
    if (!window.AlloPacketDocx) {
      setText('lit-cbm-info', 'Loading Word examiner sheet builder…');
      return ensureOptionalScript('packets_docx.js').then(function (mod) {
        if (!mod || typeof mod.buildLiteracyCbmDocx !== 'function') {
          setText('lit-cbm-problem', 'The Word examiner sheet builder is not loaded.');
          return;
        }
        downloadLitExaminerDocx();
      });
    }
    var docxMod = window.AlloPacketDocx;
    if (!docxMod || typeof docxMod.buildLiteracyCbmDocx !== 'function') {
      setText('lit-cbm-problem', 'The Word examiner sheet builder is not loaded.');
      return;
    }
    try {
      var kind = litKindNow(), grade = litGradeNow(), form = litFormNow(), pageSize = litPageSizeNow(), fontEntry = printFontEntry(litFontNow());
      var formData = builder && typeof builder.getLiteracyCbmFormData === 'function'
        ? builder.getLiteracyCbmFormData({ kind: kind, grade: grade, form: form })
        : null;
      var result = docxMod.buildLiteracyCbmDocx({
        kind: kind,
        grade: grade,
        form: form,
        formData: formData,
        pageSize: pageSize,
        fontFamily: fontEntry.docx,
        learner: ($('f-lit-learner') && $('f-lit-learner').value) || '',
        examiner: ($('f-lit-examiner') && $('f-lit-examiner').value) || '',
        date: ($('f-lit-date') && $('f-lit-date').value) || '',
      }, { zip: window.AlloPacketZip, pageSize: pageSize, fontFamily: fontEntry.docx });
      var ok = typeof docxMod.downloadDocx === 'function' ? docxMod.downloadDocx(result, window, doc) : false;
      if (!ok) {
        setText('lit-cbm-problem', 'This browser cannot save Word files from a page.');
        return;
      }
      setText('lit-cbm-info', 'Downloaded ' + result.filename + '.');
    } catch (error) {
      setText('lit-cbm-problem', 'Could not build the Word examiner sheet (' + said(error) + ').');
    }
  }
  function fillSelect(sel, rows, keepValue) {
    if (!sel) return '';
    var prev = keepValue ? sel.value : '';
    sel.textContent = '';
    rows.forEach(function (row) {
      var opt = el('option', '', row[1]);
      opt.value = row[0];
      sel.appendChild(opt);
    });
    var hasPrev = rows.some(function (row) { return row[0] === prev; });
    sel.value = hasPrev ? prev : (rows[0] ? rows[0][0] : '');
    return sel.value;
  }
  function litFormsFor(kind, grade) {
    var entry = litCatalog && litCatalog[kind];
    if (!entry || !Array.isArray(entry.forms)) return [];
    return entry.forms.filter(function (f) { return f.grade === grade; });
  }
  function readLitElapsedSeconds(kind) {
    var raw = String(($('f-lit-seconds') && $('f-lit-seconds').value) || '').trim();
    if (kind === 'RAN') {
      var n = raw === '' ? NaN : Number(raw);
      if (!isFinite(n) || n <= 0) throw new Error('Enter completion seconds to score RAN.');
      return n;
    }
    if (raw === '') return 60;
    var t = Number(raw);
    return isFinite(t) && t >= 0 ? t : 60;
  }
  function buildCurrentLitResultJson() {
    var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
    var liveMatches = !!(litLive.formData && litLive.formData.kind === kind && litLive.formData.grade === grade && litLive.formData.form === form);
    var liveScore = liveMatches ? currentLitLiveScore() : null;
    var isOrf = kind === 'ORF';
    var subVal = isOrf ? Math.max(0, Math.round(Number(($('f-lit-sub') && $('f-lit-sub').value) || 0) || 0)) : 0;
    var omVal = isOrf ? Math.max(0, Math.round(Number(($('f-lit-om') && $('f-lit-om').value) || 0) || 0)) : 0;
    var insVal = isOrf ? Math.max(0, Math.round(Number(($('f-lit-ins') && $('f-lit-ins').value) || 0) || 0)) : 0;
    var scVal = isOrf ? Math.max(0, Math.round(Number(($('f-lit-sc') && $('f-lit-sc').value) || 0) || 0)) : 0;
    var toldVal = isOrf ? Math.max(0, Math.round(Number(($('f-lit-told') && $('f-lit-told').value) || 0) || 0)) : 0;
    var miscueSum = isOrf ? (subVal + omVal + insVal + toldVal) : 0;
    var typedErrors = Math.max(0, Math.round(Number(($('f-lit-errors') && $('f-lit-errors').value) || 0) || 0));
    var elapsedS = readLitElapsedSeconds(kind);
    return builder.buildLiteracyCbmResultJson({
      kind: kind,
      grade: grade,
      form: form,
      learner: ($('f-lit-learner') && $('f-lit-learner').value) || '',
      examiner: ($('f-lit-examiner') && $('f-lit-examiner').value) || '',
      date: ($('f-lit-date') && $('f-lit-date').value) || '',
      attempted: Number(($('f-lit-attempted') && $('f-lit-attempted').value) || 0),
      errors: Math.max(typedErrors, miscueSum),
      elapsedS: elapsedS,
      substitutions: subVal,
      omissions: omVal,
      insertions: insVal,
      selfCorrections: scVal,
      told: toldVal,
      wwr: liveScore && kind === 'NWF' ? liveScore.wwr : undefined,
      missedItems: liveScore ? liveScore.missedItems : [],
    });
  }
  function updateLitScorePreview() {
    if (!builder || typeof builder.buildLiteracyCbmResultJson !== 'function') return;
    if (!litGradeNow() || !litFormNow()) { setText('lit-cbm-score-preview', ''); return; }
    try {
      var res = buildCurrentLitResultJson();
      var sm = res.summary;
      var scoreText = sm.score != null ? (sm.score + ' ' + sm.unitLabel) : (sm.noScoreReason === 'stopped_early' ? 'No score (the grid was not finished)' : 'No score (under 20 seconds)');
      setText('lit-cbm-score-preview', 'Score: ' + scoreText + ' · ' + sm.correct + ' correct of ' + sm.attempted + ' (' + sm.accuracyPct + '% accuracy)' + (sm.prorated ? ' · prorated' : '') + '.' + (sm.manyErrors ? ' ' + RAN_CAUTION : ''));
    } catch (err) {
      setText('lit-cbm-score-preview', err && err.message === 'Enter completion seconds to score RAN.' ? err.message : '');
    }
  }
  function syncLitCbmControls(keepGrade, resetInputs) {
    if (!litCatalog) return;
    var kind = litKindNow();
    var entry = litCatalog[kind];
    if (!entry || !entry.available) {
      setText('lit-cbm-info', 'This measure is not loaded on this page.');
      return;
    }
    var grade = fillSelect($('f-lit-grade'), entry.grades.map(function (g) {
      return [g, g === 'K' ? 'Kindergarten' : ('Grade ' + g)];
    }), !!keepGrade);
    var forms = litFormsFor(kind, grade);
    var form = fillSelect($('f-lit-form'), forms.map(function (f) {
      return [f.form, 'Form ' + f.form];
    }), true);
    var chosen = forms.filter(function (f) { return f.form === form; })[0] || forms[0];
    if (chosen) {
      var timeNote = chosen.timeLimitS ? (chosen.timeLimitS + ' seconds') : 'Untimed (record total seconds)';
      setText('lit-cbm-info', chosen.title + ' · ' + chosen.totalCount + ' max (' + chosen.unitLabel + ') · ' + timeNote + '.');
    } else {
      setText('lit-cbm-info', '');
    }
    setText('lit-cbm-problem', '');
    // 2026-12-09: these five count reading errors, and only ORF uses them.
    ['f-lit-sub', 'f-lit-om', 'f-lit-ins', 'f-lit-sc', 'f-lit-told'].forEach(function (id) {
      var box = $(id) && $(id).closest('.field');
      if (box) box.hidden = kind !== 'ORF';
    });
    syncLitDocxButton();
    loadLitLiveForm(!!resetInputs);
    updateLitScorePreview();
  }
  function downloadLitExaminerSheet() {
    setText('lit-cbm-problem', '');
    if (!builder || typeof builder.buildLiteracyCbmExaminerHtml !== 'function') {
      setText('lit-cbm-problem', 'The examiner sheet builder is not loaded.');
      return;
    }
    try {
      var fontEntry = printFontEntry(litFontNow());
      var sheet = builder.buildLiteracyCbmExaminerHtml(litKindNow(), litGradeNow() + '-' + litFormNow(), {
        pageSize: litPageSizeNow(),
        fontFamily: fontEntry.docx,
        learner: ($('f-lit-learner') && $('f-lit-learner').value) || '',
        examiner: ($('f-lit-examiner') && $('f-lit-examiner').value) || '',
        date: ($('f-lit-date') && $('f-lit-date').value) || '',
      });
      var styledHtml = applyLitHtmlFont(sheet.html, fontEntry.id);
      var url = URL.createObjectURL(new Blob([styledHtml], { type: 'text/html' }));
      download(url, sheet.filename);
      window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
      setText('lit-cbm-info', 'Downloaded ' + sheet.filename + ' (' + sheet.lines.length + ' lines, max ' + sheet.totalCount + ' ' + sheet.unitLabel + ').');
    } catch (error) {
      setText('lit-cbm-problem', 'Could not build the examiner sheet (' + said(error) + ').');
    }
  }
  function exportLitResultJson() {
    setText('lit-cbm-problem', '');
    if (!builder || typeof builder.buildLiteracyCbmResultJson !== 'function') {
      setText('lit-cbm-problem', 'The result exporter is not loaded.');
      return;
    }
    try {
      var exported = buildCurrentLitResultJson();
      var url = URL.createObjectURL(new Blob([exported.json], { type: 'application/json' }));
      download(url, exported.filename);
      window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
      setText('lit-cbm-score-preview', 'Saved ' + exported.filename + '. Drop it into Add up results.');
    } catch (error) {
      setText('lit-cbm-problem', 'Could not export the scored result (' + said(error) + ').');
    }
  }
  function wireLitCbm() {
    if (!$('literacy-cbm-sheets') || !builder || typeof builder.listLiteracyCbmForms !== 'function') return;
    litCatalog = builder.listLiteracyCbmForms();
    var any = ['NWF', 'LNF', 'RAN', 'ORF'].some(function (k) { return litCatalog[k] && litCatalog[k].available; });
    show('literacy-cbm-sheets', any);
    if (!any) return;
    syncLitCbmControls(false);
    if ($('f-lit-kind')) $('f-lit-kind').addEventListener('change', function () { syncLitCbmControls(false, true); });
    if ($('f-lit-grade')) $('f-lit-grade').addEventListener('change', function () { syncLitCbmControls(true, true); });
    if ($('f-lit-form')) $('f-lit-form').addEventListener('change', function () { syncLitCbmControls(true, true); });
    if ($('lit-cbm-download')) $('lit-cbm-download').addEventListener('click', downloadLitExaminerSheet);
    if ($('lit-cbm-download-docx')) $('lit-cbm-download-docx').addEventListener('click', downloadLitExaminerDocx);
    if ($('lit-cbm-timer-start')) $('lit-cbm-timer-start').addEventListener('click', startLitTimer);
    if ($('lit-cbm-timer-pause')) $('lit-cbm-timer-pause').addEventListener('click', pauseLitTimer);
    if ($('lit-cbm-timer-reset')) $('lit-cbm-timer-reset').addEventListener('click', function () { resetLitLiveCompanion(true); });
    if ($('lit-cbm-timer-stop-mark')) $('lit-cbm-timer-stop-mark').addEventListener('click', stopAndMarkLitLast);
    if ($('lit-cbm-undo')) $('lit-cbm-undo').addEventListener('click', undoLitTap);
    if ($('lit-cbm-export-json')) $('lit-cbm-export-json').addEventListener('click', exportLitResultJson);
    var syncLitErrorsFromMiscues = function () {
      var subV = Math.max(0, Math.round(Number(($('f-lit-sub') && $('f-lit-sub').value) || 0) || 0));
      var omV = Math.max(0, Math.round(Number(($('f-lit-om') && $('f-lit-om').value) || 0) || 0));
      var insV = Math.max(0, Math.round(Number(($('f-lit-ins') && $('f-lit-ins').value) || 0) || 0));
      var toldV = Math.max(0, Math.round(Number(($('f-lit-told') && $('f-lit-told').value) || 0) || 0));
      var mSum = subV + omV + insV + toldV;
      var errEl = $('f-lit-errors');
      if (errEl) {
        var curErr = Math.max(0, Math.round(Number(errEl.value || 0) || 0));
        if (mSum > curErr || curErr === lastSyncedLitMiscueSum) errEl.value = String(mSum);
      }
      lastSyncedLitMiscueSum = mSum;
      updateLitScorePreview();
    };
    ['f-lit-sub', 'f-lit-om', 'f-lit-ins', 'f-lit-told'].forEach(function (id) {
      var node = $(id);
      if (node) node.addEventListener('input', syncLitErrorsFromMiscues);
    });
    ['f-lit-learner', 'f-lit-examiner', 'f-lit-date', 'f-lit-attempted', 'f-lit-errors', 'f-lit-seconds', 'f-lit-sc'].forEach(function (id) {
      var node = $(id);
      if (node) node.addEventListener('input', updateLitScorePreview);
    });
  }

  function start() {
    loader = window.AlloWordSoundsTakeHome || null;
    builder = window.AlloPacketChecks;
    var missing = [];
    if (loader && (typeof loader.buildHtml !== 'function' || !loader.CHECK_ADAPTERS || !loader.CHECK_ADAPTERS.math_computation)) missing.push('the part that writes the file');
    if (!builder || typeof builder.buildCheckPacket !== 'function' || typeof builder.lessonFromMathForm !== 'function' || typeof builder.lessonFromMathProblems !== 'function'
      || typeof builder.parseProblems !== 'function') missing.push('the part that makes a check');
    if (!missing.length) {
      ready = readReady();
      if (ready.length < READY.length) missing.push('the problem sets');
    }
    if (missing.length) {
      show('loading', false);
      setText('load-problem-text', 'Missing: ' + listed(missing) + '. Check the connection, then load the page again. Nothing has been lost.');
      show('load-problem', true);
      return;
    }
    fallbackTitle = builder.lessonFromMathProblems({ problems: [{ a: 1, b: 1, op: 'add' }] }).title;
    drawCards();
    state = recall();
    var helper = window.AlloPacketTeacherDrafts;
    if (helper) drafts = helper.stateEditor({
      editor: 'check', initial: defaults(), get: function () { return state; },
      fields: 'f-docx-density f-docx-page-size f-math-print-font f-docx-key',
      validate: function (s) { return !s.check || s.check === OWN || !!readyRow(s.check); },
      apply: function (next, startup) {
        state = next;
        if (startup) { hadSavedMakerState = true; return; }
        goTo(1, false);
        drawBilingualPicker();
        if ($('f-problems')) $('f-problems').value = state.problems;
      }
    });
    if (drafts) drafts.loadLocal();
    setText('csv-label', (loader && loader.DEFAULT_LABELS && loader.DEFAULT_LABELS.save_csv) || FALLBACK_SAVE_CSV);
    // "Open a file I made" and one file for each student are extras: without their scripts the page works as before.
    var kit = window.AlloPacketReopen;
    reopenKit = kit && typeof kit.readCheck === 'function' && window.AlloPacketVerify && typeof window.AlloPacketVerify.readParts === 'function' && typeof FileReader === 'function' ? kit : null;
    if ($('batch') && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStep3AutoQrToggle === 'function') {
      autoQrCtrl = window.AlloPacketHandoff.mountStep3AutoQrToggle($('batch'), {
        onChange: function () { if (step === 3) makeSoon(0); },
      });
    }
    wire();
    wireLitCbm();
    applySharedUdlPrintControls();
    if (reopenKit) wireReopen();
    show('reopen', !!reopenKit);
    show('batch', !!(window.AlloPacketZip && typeof builder.withCodeName === 'function'));
    show('loading', false);
    goTo(1, true);
    takeHanded();
    window.addEventListener('pagehide', function () {
      if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
      try { dropBatchFile(); } catch (_) {}
      try { stopPreviewSession(); } catch (_) {}
      try { stopLitTimer(); } catch (_) {}
    });
  }

  try { start(); } catch (error) {
    show('loading', false);
    setText('load-problem-text', 'The page stopped while starting (' + said(error) + '). Load the page again. Nothing has been lost.');
    show('load-problem', true);
  }
})();
