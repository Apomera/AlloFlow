// Local teacher workspace. Only explicit downloads persist a group or any response.
(function (w) {
  'use strict';
  var d = w.document, m = w.AlloReadingPlan, c = w.AlloReadingLessons;
  var $ = function (id) { return d.getElementById(id); };
  if (!$('rp-form')) return;
  if (!m || !c) { $('rp-error').textContent = 'Reopen the complete reading planner. A local lesson file is missing.'; return; }
  var study = m.emptyStudy(), dirty = false, page = 'build', phase = 'apply', reviewing = '', sharePhase = 'apply';
  var importLog = [], generation = 0, readToken = 0;
  var colors = ['a', 'b', 'c'];

  // On-demand local script loader (strict CSP 'self' allowlist; supports http/https/file and portable Teacher Kits).
  var OPTIONAL_SCRIPT_LOADS = Object.create(null);
  var OPTIONAL_SCRIPTS = {
    'packets_results_reader.js': function () { return w.AlloPacketResults || null; },
    'word_sounds_take_home_loader.js': function () { return w.AlloWordSoundsTakeHome || null; },
    'packets_morphology_bank.js': function () { return w.AlloMorphologyBank || null; },
    'packet_morphology_builder.js': function () { return w.AlloPacketMorphology || null; },
    'packets_grammar_bank.js': function () { return w.AlloGrammarBank || null; },
    'packet_grammar_builder.js': function () { return w.AlloPacketGrammar || null; },
    'packet_maze_builder.js': function () { return w.AlloPacketMaze || null; },
    'packets_comp_passages.js': function () { return w.AlloCompPassages || null; },
    'packet_comprehension_builder.js': function () { return w.AlloPacketComprehension || null; },
    'packet_playlist_builder.js': function () { return w.AlloPacketPlaylist || null; },
    'packet_hs_placement_builder.js': function () { return w.AlloPacketHsPlacement || null; },
    'packets_pathway_passage.js': function () { return w.AlloPathwayPassage || null; },
    'packets_pathway_checks.js': function () { return w.AlloPathwayChecks || null; },
    'packets_pathway_bank.js': function () { return w.AlloReadingPathwayBank || null; },
    'packets_pathway_deep_banks.js': function () { return w.AlloReadingPathwayDeepBanks || null; },
    'packets_pathway_expanded_modes.js': function () { return w.AlloReadingPathwayExpandedModes || null; },
    'packets_pathway_powerup.js': function () { return w.AlloReadingPathwayPowerUp || null; },
    'packets_pathway_minibooks.js': function () { return w.AlloReadingPathwayMiniBooks || null; },
    'packets_pathway_generators.js': function () { return w.AlloReadingPathwayGenerators || null; },
    'packet_pathway_builder.js': function () { return w.AlloPacketPathwayBuilder || null; },
    'packets_pathway_returns.js': function () { return w.AlloPathwayReturns || null; },
    'packets_pathway_oral.js': function () { return w.AlloPathwayOral || null; },
    'packets_pathway_engine.js': function () { return w.AlloReadingPathway || null; }
  };
  var STARTER_SCRIPTS = ['word_sounds_take_home_loader.js', 'packet_hs_placement_builder.js'];
  var BUNDLE_SCRIPTS = [
    'word_sounds_take_home_loader.js',
    'packets_morphology_bank.js', 'packet_morphology_builder.js',
    'packets_grammar_bank.js', 'packet_grammar_builder.js',
    'packet_maze_builder.js',
    'packets_comp_passages.js', 'packet_comprehension_builder.js',
    'packet_playlist_builder.js'
  ];
  var PATHWAY_SCRIPTS = [
    'word_sounds_take_home_loader.js',
    'packets_pathway_passage.js', 'packets_pathway_checks.js',
    'packets_pathway_bank.js', 'packets_pathway_deep_banks.js',
    'packets_pathway_expanded_modes.js', 'packets_pathway_powerup.js',
    'packets_pathway_minibooks.js', 'packets_pathway_generators.js',
    'packet_pathway_builder.js', 'packets_pathway_returns.js',
    'packets_pathway_oral.js', 'packets_pathway_engine.js'
  ];
  function ensureOptionalScript(file) {
    var getter = Object.prototype.hasOwnProperty.call(OPTIONAL_SCRIPTS, file) ? OPTIONAL_SCRIPTS[file] : null;
    if (!getter) return Promise.resolve(null);
    var ready = getter();
    if (ready) return Promise.resolve(ready);
    if (!d || !d.head) return Promise.resolve(null);
    if (!OPTIONAL_SCRIPT_LOADS[file]) {
      var prefix = d.documentElement && d.documentElement.hasAttribute('data-reading-kit') ? 'program/' : '';
      OPTIONAL_SCRIPT_LOADS[file] = new Promise(function (resolve) {
        var settled = false;
        var sc = el('script');
        function finish() {
          if (settled) return;
          settled = true;
          w.clearTimeout(timer);
          sc.onload = sc.onerror = null;
          sc.remove();
          var val = getter();
          if (!val) delete OPTIONAL_SCRIPT_LOADS[file];
          resolve(val || null);
        }
        var timer = w.setTimeout(finish, 12000);
        sc.src = prefix + file;
        sc.onload = sc.onerror = finish;
        try { d.head.appendChild(sc); } catch (_) { finish(); }
      });
    }
    return OPTIONAL_SCRIPT_LOADS[file];
  }
  function ensureOptionalScripts(files) {
    return (files || []).reduce(function (chain, file) {
      return chain.then(function () { return ensureOptionalScript(file); });
    }, Promise.resolve(null));
  }
  function el(tag, txt, cls) {
    var n = d.createElement(tag);
    if (txt != null) n.textContent = String(txt);
    if (cls) n.className = cls;
    return n;
  }
  function add(host, tag, txt, cls) { var n = el(tag, txt, cls); host.appendChild(n); return n; }
  function clear(node) { node.replaceChildren(); return node; }
  function button(host, label, action, id, primary) {
    var b = add(host, 'button', label, primary ? 'rp-solid' : '');
    b.type = 'button';
    if (id) b.id = id;
    b.addEventListener('click', function () { safely(action); });
    return b;
  }
  function link(host, label, href) {
    if (d.documentElement.hasAttribute('data-reading-kit')) return;
    var a = add(host, 'a', label); a.href = href; return a;
  }
  function tag(host, text) { return add(host, 'span', text, 'rp-tag'); }
  function actions(host) { return add(host, 'div', null, 'rp-actions'); }
  function note(host, text) { return add(host, 'p', text, 'rp-note'); }
  function panel(host, title, type) {
    var box = add(host, 'div', null, 'rp-paper ' + (type || ''));
    if (title) add(box, 'h3', title);
    return box;
  }
  function field(host, label, type, id, value) {
    var l = add(host, 'label', label);
    var n = add(l, type === 'textarea' ? 'textarea' : 'input');
    n.id = id; l.htmlFor = id;
    if (type !== 'textarea') n.type = type;
    if (value != null) n.value = value;
    n.autocomplete = 'off';
    return n;
  }
  function populate(select, choices, value) {
    clear(select);
    Object.keys(choices).forEach(function (k) { var opt = add(select, 'option', choices[k]); opt.value = k; });
    if (value != null) select.value = value;
    return select;
  }
  function choose(host, label, id, choices, value) {
    var l = add(host, 'label', label), s = add(l, 'select');
    l.htmlFor = s.id = id;
    return populate(s, choices, value);
  }
  function ensureSrStatus() {
    var node = $('packets-sr-status') || $('rp-sr-status');
    if (!node && d.body) {
      node = el('div', '', 'sr-only');
      node.id = 'packets-sr-status';
      d.body.appendChild(node);
    }
    if (node) {
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    if ($('rp-status')) {
      $('rp-status').setAttribute('aria-live', 'polite');
      $('rp-status').setAttribute('aria-atomic', 'true');
    }
    return node;
  }
  function announce(message) {
    var sr = ensureSrStatus();
    if (sr && message) sr.textContent = String(message);
  }
  function prefersReducedMotion() {
    try {
      return !!(w && typeof w.matchMedia === 'function' && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try { node.scrollIntoView({ behavior: behavior, block: block }); }
    catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }
  var cvdOn = !!(d.documentElement && d.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  function applyCvdPalette(on) {
    cvdOn = !!on;
    if (d.documentElement) {
      if (cvdOn) d.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else d.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('rp-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      btn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }
  function toggleCvdPalette() {
    applyCvdPalette(!cvdOn);
    announce(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function wireRovingBar(container, selector) {
    if (!container || !container.dataset || container.dataset.rpRovingWired === '1') return;
    container.dataset.rpRovingWired = '1';
    container.addEventListener('keydown', function (ev) {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      var k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      var list = Array.prototype.slice.call(container.querySelectorAll(selector)).filter(function (n) { return !n.hidden && !n.disabled; });
      if (list.length < 2) return;
      var idx = list.indexOf(d.activeElement);
      if (idx < 0) return;
      ev.preventDefault();
      var next = idx;
      if (k === 'ArrowRight') next = (idx + 1) % list.length;
      else if (k === 'ArrowLeft') next = (idx - 1 + list.length) % list.length;
      else if (k === 'Home') next = 0;
      else if (k === 'End') next = list.length - 1;
      if (list[next] && typeof list[next].focus === 'function') list[next].focus();
    });
  }
  function show(message, failed, focus) {
    $('rp-error').textContent = ''; $('rp-status').textContent = '';
    var n = $(failed ? 'rp-error' : 'rp-status');
    n.textContent = message || '';
    if (message) announce(message);
    if (focus) n.focus();
  }
  function safely(run) {
    try {
      var result = run();
      if (result && typeof result.catch === 'function') result.catch(problem);
    } catch (e) { problem(e); }
  }
  // Use local actions for teacher work. No submission target exists, even
  // before the page scripts start. Keep native validation and keyboard use.
  function localAction(group, action, run) {
    action.type = 'button';
    action.addEventListener('click', function () {
      var fields = group.querySelectorAll('input, select, textarea');
      for (var i = 0; i < fields.length; i++) {
        if (!fields[i].reportValidity()) return;
      }
      safely(run);
    });
    group.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229 || e.defaultPrevented || e.repeat ||
          e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !e.target.matches('input:not([type]), input[type="text"], input[type="number"]')) return;
      e.preventDefault(); action.click();
    });
  }
  function amount(n, label) { return n + ' ' + label + (n === 1 ? '' : 's'); }
  function problem(e) { show((e && e.message) || 'This action could not finish. Keep your original files.', true, true); }
  function current() { return study.plans.find(function (p) { return p.id === study.active; }); }
  function sync() {
    $('rp-unsaved').textContent = dirty ? 'Unsaved changes · save before closing' : study.plans.length ? 'Teacher file · ' + amount(study.plans.length, 'group plan') : 'No group plan yet';
    $('rp-unsaved').classList.toggle('rp-warn', dirty);
    $('rp-unsaved').setAttribute('data-cvd-cue', dirty ? 'unsaved' : 'saved');
    $('rp-current').hidden = !study.plans.length;
    var opts = {};
    study.plans.forEach(function (p) { opts[p.id] = p.group + ' · ' + p.start; });
    populate($('rp-switch'), opts, study.active);
  }
  function changed() { dirty = true; sync(); }
  function navigate(view, quiet) {
    page = view;
    d.querySelectorAll('[data-view]').forEach(function (s) { s.hidden = s.dataset.view !== view; });
    d.querySelectorAll('[data-panel]').forEach(function (b) {
      b.setAttribute('data-cvd-cue', 'view-' + b.dataset.panel);
      if (b.dataset.panel === view) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    if (!quiet) show('');
    sync();
    var host = $('rp-' + page);
    if (!current() && ['teach', 'returns', 'groups'].includes(view)) {
      var box = panel(clear(host), 'Start with a group');
      add(box, 'p', 'Create a plan or open the teacher file that matches the learner assignment.');
      button(box, 'Plan a week', function () { navigate('build'); }, '', true);
    } else if (view === 'teach') renderTeach();
    else if (view === 'returns') renderReturns();
    else if (view === 'groups') renderGroups();
    else if (view === 'pilot') renderPilot();
    if (!quiet) {
      var titleEl = $('rp-' + page + '-title');
      if (titleEl) {
        scrollIntoViewRespectingMotion(titleEl, { block: 'nearest' });
        titleEl.focus();
        announce('Switched to ' + String(titleEl.textContent || view).trim() + '.');
      }
    }
  }
  function save(name, value, type) {
    var blob = value instanceof Blob ? value : new Blob([value], { type: type || 'application/json' });
    var url = w.URL.createObjectURL(blob), a = el('a');
    a.download = name; a.href = url; d.body.appendChild(a); a.click(); a.remove();
    w.setTimeout(function () { w.URL.revokeObjectURL(url); }, 3000);
    show('Download requested. Check that ' + name + ' opens before clearing this screen.', false, true);
  }
  function filePicker(host, label, id, onFiles, multiple) {
    var input = field(host, label, 'file', id);
    input.multiple = !!multiple; input.accept = '.json';
    input.addEventListener('change', function () {
      var files = Array.from(input.files || []); input.value = '';
      if (files.length) safely(function () { return onFiles(files); });
    });
    return input;
  }
  async function readFile(file, max) {
    if (file.size > max) throw new Error('This file is larger than expected. Select the original return or teacher file.');
    var str = (await file.text()).replace(/^\uFEFF/, '');
    // Pause files are unfinished work. Never display the saved code or answers
    // in a staff preview, even when the download was renamed.
    if (str.indexOf('alloflow-reading-pause/') !== -1) {
      var held = null;
      try { held = JSON.parse(str); } catch (_) {}
      if (held && /^alloflow-reading-pause\//.test(held.kind)) throw new Error(
        'This is a private pause file. Reopen the matching reading activity, enter the same code and choose Continue from a pause file. Finish and save the results for your teacher.');
    }
    return str;
  }
  function parsed(str) {
    try { return JSON.parse(str); } catch (_) { throw new Error('Unreadable JSON. Ask for the original file or record the paper sample.'); }
  }
  function printCopy(banner, build) {
    var out = clear($('rp-print'));
    try {
      add(out, 'p', banner, 'rp-overline'); build(out);
      announce('Printing ' + banner + '.');
      w.print();
    } finally {
      // Never leave the key in the print DOM for a later learner print.
      clear(out);
    }
  }
  function mapLabels(keys, fn) {
    return keys.reduce(function (obj, k) { obj[k] = fn(k); return obj; }, {});
  }
  function readOptions() {
    return { group: $('rp-group').value, codes: $('rp-codes').value, start: $('rp-start').value, due: $('rp-due').value,
      band: $('rp-band').value, week: Number($('rp-week').value), language: $('rp-lang').value, set: Number($('rp-set').value),
      levels: mapLabels(c.strands, function (k) { return $('rp-level-' + k).value; }),
      reasons: mapLabels(c.strands, function (k) { return $('rp-why-' + k).value; }) };
  }
  function preview() {
    var box = clear($('rp-week-preview')), draft = readOptions();
    add(box, 'strong', 'Additional catalog practice');
    if (!c.strands.every(function (k) { return draft.levels[k]; })) {
      note(box, 'Choose the three targets to preview the week.'); return;
    }
    var cfg = m.unitConfig(draft);
    note(box, 'These activities follow the selected library and levels. The short teacher-led lesson checks the targets above.');
    if (draft.levels.word === 'sound') note(box, 'Use Step 4 in Guided Reading for sh and ch. The playlist covers sentences and meaning.');
    var list = add(box, 'ul');
    cfg.stages.forEach(function (s) { add(list, 'li', s.label || s.starterId); });
    var prior = study.plans.filter(function (p) {
      return p.set === draft.set && p.codes.some(function (reader) { return draft.codes.toUpperCase().split(/[\s,]+/).includes(reader); });
    });
    if (prior.length) add(box, 'p', 'Some codes have this text set in another plan. Choose a different set for fresh evidence.', 'rp-warn');
  }
  function resetDraft() {
    hideLesson();
    $('rp-form').querySelectorAll('select').forEach(function (s) { s.selectedIndex = 0; });
    $('rp-start').value = m.today(); $('rp-due').value = m.plusDays(m.today(), 7);
    $('rp-group').value = ''; $('rp-codes').value = '';
    preview();
  }
  async function prepareDownload(control, scripts) {
    if (!control || control.disabled) return false;
    var version = generation, view = page;
    control.disabled = true;
    try {
      await ensureOptionalScripts(scripts);
      return generation === version && page === view && control.isConnected;
    } finally {
      if (generation === version) control.disabled = false;
    }
  }
  async function starter(form) {
    var lang = $('rp-lang').value;
    var voice = $('rp-device-voice').checked;
    if (!await prepareDownload($('rp-' + form.toLowerCase()), STARTER_SCRIPTS)) return;
    if (lang !== $('rp-lang').value || voice !== $('rp-device-voice').checked) {
      show('The directions or voice setting changed. Choose the starter again to use the new settings.');
      return;
    }
    if (!w.AlloPacketHsPlacement || typeof w.AlloPacketHsPlacement.buildHtml !== 'function') {
      throw new Error('Starter file builder could not load. Check the local files and try again.');
    }
    var opts = { placementForm: form };
    if (voice) opts.deviceVoice = true;
    if (lang && lang !== 'en') {
      opts.homeLanguages = [lang];
      if (w.AlloPacketStationBilingual) opts.stationBilingual = w.AlloPacketStationBilingual;
    }
    var result = w.AlloPacketHsPlacement.buildHtml(opts);
    save('Reading-starter-' + form + '.html', result.html, 'text/html;charset=utf-8');
  }
  function getPathway() { return w.AlloReadingPathway; }
  function getReadingBank() { return w.AlloReadingPathwayBank; }
  var nextLesson = null;
  function hideLesson() {
    nextLesson = null;
    clear($('rp-next-lesson')).hidden = true;
  }
  function datedPrompt(out, review, print) {
    var readingBank = getReadingBank();
    var plan = readingBank.TEACHER_LESSONS[review.lessonId];
    function prompt(label, text, key) {
      add(out, 'h4', label);
      add(out, 'p', text);
      if (key) {
        var guide = print ? out : add(out, 'details');
        if (!print) add(guide, 'summary', 'What to listen for');
        note(guide, key);
      }
    }
    prompt('Model', plan.model);
    prompt('Try together', plan.together.join(' '));
    prompt('Try independently', plan.exit, plan.key);
    var date = $('rp-due').value;
    prompt('Check again' + (date ? ' · ' + date : ' on another day'), review.prompt, review.key);
    note(out, 'Use an unfamiliar example. If you supply the answer or give a clue, record the help and keep the independent check open.');
    if (print) {
      ['First response', 'Later response'].forEach(function (label) {
        add(out, 'h4', label + ' · Date ____________');
        add(out, 'p', '□ Independent   □ With help   □ Still learning   □ Not observed');
        add(out, 'p', 'Response, access and help _______________________________________________________');
      });
      add(out, 'p', 'Next action and date ___________________________________________________________');
    }
  }
  function showLesson(review, focus) {
    var readingBank = getReadingBank();
    if (!review || !readingBank || !readingBank.TEACHER_LESSONS[review.lessonId]) return;
    nextLesson = review;
    var host = clear($('rp-next-lesson'));
    host.hidden = false;
    var plan = readingBank.TEACHER_LESSONS[review.lessonId];
    var h = add(host, 'h3', 'Guided Reading · Step ' + review.step);
    h.tabIndex = -1;
    add(host, 'strong', plan.goal);
    var section = add(host, 'details');
    add(section, 'summary', 'Five-minute lesson and a later check');
    datedPrompt(section, review, false);
    var row = actions(host);
    button(row, 'Print teacher lesson', function () {
      printCopy('Teacher copy · prompts and possible responses', function (out) {
        add(out, 'h1', plan.goal);
        add(out, 'p', 'Step ' + review.step + ' · Reader code ____________    Method or access _____________________');
        datedPrompt(out, review, true);
      });
    }, 'rp-print-guided-lesson');
    var k = review.strand, level = review.level;
    if (k && c.skillNames[k] && c.skillNames[k][level]) {
      var target = $('rp-level-' + k), why = $('rp-why-' + k);
      var label = c.skillNames[k][level];
      var existing = c.skillNames[k][target.value];
      add(host, 'p', 'Related group target · ' + label + '. Confirm the fit with a new example.');
      if (target.value !== level) {
        if (existing) note(host, 'This would replace “' + existing + '” in this draft.');
        var change = actions(host);
        button(change, (existing ? 'Replace' : 'Use') + ' ' + c.labels[k].toLowerCase() + ' target', function () {
          if (nextLesson !== review || !change.isConnected) return;
          var before = target.value, reason = why.value;
          target.value = level;
          why.value = 'review';
          preview();
          showLesson(review, true);
          var undo = actions($('rp-next-lesson'));
          button(undo, 'Undo target change', function () {
            if (nextLesson !== review || !undo.isConnected || target.value !== level || why.value !== 'review') return;
            target.value = before;
            why.value = reason;
            preview();
            showLesson(review, true);
            show('Draft target restored.');
          }, 'rp-undo-guided-target');
          show('Changed just the ' + c.labels[k].toLowerCase() + ' target and reason. Confirm the remaining choices before creating the plan.');
        }, 'rp-use-guided-target', true);
      } else note(host, 'This target is already in the draft. Keep or change it below.');
    } else note(host, 'Use this lesson for a separate check. Choose group targets from the reader’s work.');
    button(row, 'Close lesson', function () {
      hideLesson();
      $('rp-level-' + (review.strand || 'word')).focus();
    }, 'rp-hide-guided-lesson');
    if (focus) h.focus();
  }
  async function requestedLesson(hash) {
    // Accept catalog entries only. A shared URL carries no work or reader code.
    var match = /^guided=([1-9]|1[0-6])&lesson=([a-zA-Z]{1,28})(?:&skill=([a-z0-9_]{1,48}))?$/.exec(hash);
    if (!match) return;
    if (!getPathway() || !getReadingBank()) {
      var token = readToken;
      await ensureOptionalScripts(['packets_pathway_checks.js', 'packets_pathway_bank.js',
        'packets_pathway_returns.js', 'packets_pathway_oral.js', 'packets_pathway_engine.js']);
      if (token !== readToken || page !== 'build' || w.location.hash.slice(1) !== hash) return;
    }
    var pathway = getPathway();
    if (!pathway || !pathway.teacherReview || !getReadingBank()) {
      throw new Error('The guided lesson could not load. Reopen the link or check the local reading files.');
    }
    var suggestion = pathway.teacherReview(Number(match[1]), match[3] || '', match[2]);
    if (suggestion && (!match[3] || suggestion.skill === match[3])) showLesson(suggestion, d.activeElement === d.body);
  }
  function readingRecord(host, it) {
    var panel = add(host, 'details');
    var when = it.recordedAt || it.timestamp;
    function title(name) {
      add(panel, 'summary', name + (when ? ' · ' + when.slice(0, 10) : ''));
    }
    if (it.activity === 'pathway_oral_wcpm') {
      var names = { first: 'Timed first reading', reread: 'Timed rereading', supported: 'Supported reading',
        untimed: 'Untimed reading', listen: 'Listened to the text' };
      var verified = it.oral_confirmed && it.oral_rule === 'oral-reading/2';
      title(verified ? names[it.oral_use] : 'Earlier reading record');
      if (it.word) add(panel, 'p', it.word);
      if (!verified) {
        note(panel, 'The time or reading conditions could not be confirmed. Check again with a new passage.');
        return;
      }
      if (it.oral_use === 'listen') {
        note(panel, 'Listening only. Use a fresh passage to hear the reader read.');
        return;
      }
      add(panel, 'p', it.words_read + ' words attempted · ' + it.oral_errors + ' errors · ' +
        it.self_corrections + ' self-corrections · ' + it.accuracy_pct + '% accuracy.');
      if (it.oral_use === 'first') {
        add(panel, 'p', it.wcpm + ' words correct per minute · ' + it.oral_seconds + ' seconds timed.');
      } else if (it.oral_use === 'reread') {
        note(panel, 'Practice only · ' + it.practice_wcpm + ' words correct per minute on a rereading · ' + it.oral_seconds + ' seconds.');
      } else note(panel, 'No rate for this reading. Use the error pattern to plan practice.');
      [['Phrasing', it.oral_phrasing], ['Expression', it.oral_expression], ['Retell', it.oral_retell]].forEach(function (entry) {
        if (entry[1] && entry[1] !== 'unseen') note(panel, entry[0] + ' · ' + entry[1].replace(/_/g, ' '));
      });
      return;
    }
    var writing = it.activity === 'pathway_cer_write' || it.activity === 'comp_reflect';
    var heading = it.prompt || it.word || it.itemId || 'Practice';
    if (writing) {
      title(it.activity === 'comp_reflect' ? 'Written synthesis · unscored' : 'Evidence writing · unscored');
      add(panel, 'p', heading);
      var support = { independent: 'Independent', read_aloud: 'Read aloud', help: 'With help', dictated: 'Dictated' };
      note(panel, support[it.writing_support] || 'Confirm what help was used.');
      add(panel, 'p', it.responses[0] || 'No written response saved.', 'rp-response');
      note(panel, 'Look for a claim, a relevant detail and an explanation. Check again on a different text.');
      return;
    }
    var match = /^pathway_(?:step|needs_teacher)$/.test(it.activity) && /^step_([1-9]|1[0-6]):([a-z0-9_]{1,80})$/.exec(it.target || '');
    title((match ? 'Step ' + match[1] + ' · ' : '') + heading);
    if (it.stimulus && it.stimulus !== heading) note(panel, it.stimulus);
    var requested = /(?:^|;)clue_requested:1(?:;|$)/.test(it.supports || '');
    var listened = /(?:^|;)passage_audio:1(?:;|$)/.test(it.supports || '');
    if (requested) note(panel, 'A clue came before the first response.');
    if (listened) note(panel, 'The reader heard the passage.');
    if (it.practice) note(panel, 'Practice only.');
    if (it.provisional) note(panel, 'Earlier scoring held. Check the original item.');
    if (it.helpLevel) note(panel, 'Help level ' + it.helpLevel + ' · confirm the support used.');
    it.responses.forEach(function (r, i) {
      add(panel, 'p', (!i ? 'First response' : 'Response ' + (i + 1)) + ' · ' + r, 'rp-response');
    });
    var pathway = getPathway();
    if (!match || it.provisional || !pathway || !pathway.returnedSkillSheet) return;
    var linkBox = actions(panel);
    button(linkBox, 'Find a lesson for this skill', function () {
      if (!panel.isConnected) return;
      var sheet = pathway.returnedSkillSheet(Number(match[1]), it.itemId, match[2]);
      if (sheet && sheet.teacherReview) showLesson(sheet.teacherReview, true);
      else {
        clear(linkBox);
        var message = note(linkBox, 'This lesson could not be matched. Check the original example with the reader before choosing a target.');
        message.tabIndex = -1;
        message.focus();
      }
    }).setAttribute('data-rp-match', 'skill');
  }
  function reviewRecords(host, sessions) {
    var samples = [], attempts = [];
    sessions.forEach(function (s) { s.items.forEach(function (it) {
      if (!it) return;
      if (it.activity === 'pathway_oral_wcpm' || it.activity === 'pathway_cer_write' || it.activity === 'comp_reflect') samples.push(it);
      else if (it.attempted && (!it.firstTry || it.provisional) && it.responses && it.responses.length) attempts.push(it);
    }); });
    function section(title, list) {
      if (!list.length) return;
      add(host, 'h3', title + ' (' + list.length + ')');
      var offset = 0;
      function next(more) {
        var index = offset, until = Math.min(list.length, offset + 6);
        if (more) more.remove();
        var group = add(host, 'div');
        for (; offset < until; ++offset) readingRecord(group, list[offset]);
        if (index) group.querySelector('summary').focus();
        if (offset < list.length) {
          var b = button(host, 'Show more · ' + (list.length - offset) + ' left', function () { next(b); });
        }
      }
      next();
    }
    section('Reading and writing samples', samples);
    section('Responses to review', attempts);
    $('rp-source-status').textContent = 'Evidence loaded for one reader. Your draft is unchanged.';
  }
  function sourceClear() {
    readToken++;
    hideLesson();
    clear($('rp-source-status'));
    clear($('rp-source-note')); $('rp-clear-source').hidden = true; $('rp-source').value = '';
  }
  async function sourcePreview(file) {
    sourceClear();
    var token = readToken;
    await ensureOptionalScript('packets_results_reader.js');
    if (token !== readToken) return;
    var reader = w.AlloPacketResults;
    if (!reader || typeof reader.read !== 'function') throw new Error('Results reader could not load. Check the local files and try again.');
    var result;
    try {
      var text = await readFile(file, 8000000);
      if (token !== readToken) return;
      result = await reader.read(text, { name: file.name });
    } catch (e) {
      if (token !== readToken) return;
      throw e;
    }
    if (token !== readToken) return;
    if (result && Array.isArray(result.sessions) && result.sessions.some(function (s) { return !!(s && s.pathwayEvidence); })) {
      await ensureOptionalScripts(PATHWAY_SCRIPTS);
      if (token !== readToken) return;
    }
    if (!result.ok || !result.sessions || !result.sessions.length) throw new Error('Select a Packets starter, comprehension or Guided Reading result. Group returns go in Returns.');
    if (new Set(result.sessions.map(function (s) { return s.learner; })).size !== 1) throw new Error('Review one reader at a time here. Use Add up results for class files.');
    var host = $('rp-source-note'), check = reader.secondaryPlacement(result.sessions);
    var notes = reader.readingNotices(result.sessions);
    add(host, 'strong', 'Evidence preview · ' + (result.sessions[0].learner || 'Unknown code'));
    if (check) c.strands.forEach(function (k, i) {
      var row = check.strands[['word_study', 'grammar', 'comprehension'][i]];
      if (row) add(host, 'p', c.labels[k] + ' · ' + row.correct + '/' + row.total + ' · ' +
        (row.complete && row.supported === 0 ? 'provisional ' + c.levels[row.track] : 'teacher choice') + ' · ' + row.reason);
    });
    notes.forEach(function (n) { note(host, [n.date, n.id, n.version, n.note].filter(Boolean).join(' · ')); });
    if (!notes.length && !check) note(host, 'No starting level was assigned. Use the actual work and a new example.');
    result.sessions.forEach(function (s) {
      if (!s.pathwayEvidence) return;
      s.pathwayEvidence.coverage.forEach(function (row) {
        var names = { phonological: 'Sounds', phonics: 'Phonics', fluency: 'Fluency practice', vocabulary: 'Vocabulary',
          comprehension: 'Comprehension', structural: 'Word structure' };
        note(host, 'Step ' + row.step + ' · ' + Object.keys(row.counts).map(function (k) {
          return (names[k] || k) + ' ' + Math.min(2, row.counts[k]) + '/2';
        }).join(' · ') + (row.story ? ' · Story complete' : ' · Story due') + (row.pendingLesson ? ' · Teacher help due' : ''));
      });
    });
    reviewRecords(host, result.sessions);
    $('rp-clear-source').hidden = false;
  }

  function assignmentHeader(host, p) {
    if (p.version !== c.VERSION) {
      var held = m.TARGETS.filter(function (key) {
        return c.phases.some(function (phase) { return c.retiredSample(p, phase, key); });
      }).map(function (key) { return m.LABELS[key]; });
      add(host, 'p', 'Earlier reading set · use this plan to match work already given. ' +
        (held.length ? 'Some samples need a fresh check for ' + held.join(', ') + '. ' : '') +
        'Choose Start a revised plan in Teach & share for new material.', 'rp-warn');
    }
    add(host, 'p', p.group + ' · ' + amount(p.codes.length, 'reader') + ' · Week ' + p.week + ' · ' + c.topics[p.set - 1] +
      ' · Check again ' + p.due, 'rp-caption');
  }
  function lessonScript(host, p, k) {
    var lesson = c.lesson(p, 'model');
    var material = lesson.learner, script = lesson.scripts[k];
    add(host, 'h4', c.labels[k] + ' · ' + lesson.skill[k]);
    note(host, 'Chosen from ' + m.REASONS[p.reasons[k]].toLowerCase() + '.');
    var list = add(host, 'ol', null, 'rp-script');
    function part(label, text) { var li = add(list, 'li'); add(li, 'strong', label + ' '); li.appendChild(d.createTextNode(text)); }
    part('Check first.', script[0]);
    part('Model.', script[1]);
    if (k === 'word') {
      part('Read and spell.', material.word + ' · ' + material.line + ' ' + lesson.keys.word);
      part('Say without showing.', lesson.keys.spell + '. Repeat the word, allow time to spell it and repeat it once more.');
    } else if (k === 'sentence') {
      part('Try together.', material.sentence + ' ' + material.sentencePrompt);
      part('One response.', lesson.keys.sentence);
    } else {
      part('Ask.', material.question);
      part('One response.', lesson.keys.meaning);
    }
    part('Guide.', script[2]);
    part('If needed.', script[3]);
    part('New work.', 'Hide this page. Ask for the first response on the separate learner task and record the response mode before offering help.');
  }
  function sharedText(host, p) {
    var body = c.lesson(p, 'model').learner;
    add(host, 'h3', body.title);
    add(host, 'p', body.passage, 'rp-passage');
    if (body.second) { add(host, 'strong', 'Second source'); add(host, 'p', body.second, 'rp-passage'); }
  }
  function learnerPaper(host, p, which) {
    var x = c.lesson(p, which).learner;
    add(host, 'h1', x.title);
    var dirEl = add(host, 'p', x.directions.join(' '));
    dirEl.lang = x.language;
    if (x.dir === 'rtl' || /^(ar|fa|ps|ur)$/.test(String(x.language || '').toLowerCase())) {
      dirEl.dir = 'rtl';
    }
    add(host, 'p', 'Code _____________________      Date _____________________');
    m.TARGETS.forEach(function (k) {
      var part = add(host, 'section');
      add(part, 'h2', m.LABELS[k]);
      if (k === 'word') {
        add(part, 'p', x.readPrompt); add(part, 'p', x.word + '       ' + x.invented, 'rp-words'); add(part, 'p', x.line);
      }
      if (k === 'spell') add(part, 'p', x.spellPrompt);
      if (k === 'sentence') { add(part, 'p', x.sentencePrompt); add(part, 'p', x.sentence, 'rp-passage'); }
      if (k === 'meaning') {
        add(part, 'p', x.passage, 'rp-passage');
        if (x.second) { add(part, 'strong', 'Second source'); add(part, 'p', x.second); }
        add(part, 'p', x.question);
        add(part, 'p', 'I read the passage / I listened / We read together');
      }
      add(part, 'div', null, k === 'meaning' || k === 'sentence' ? 'rp-rule rp-long' : 'rp-rule');
      add(part, 'p', 'Response method ____________________   Help given ____________________', 'rp-note');
    });
    add(host, 'small', m.phaseId(p, which) + ' · ' + p.version);
  }
  function answerKey(host, p, which) {
    var lesson = c.lesson(p, which);
    add(host, 'h4', c.phaseNames[which] + ' · ' + lesson.learner.title);
    add(host, 'p', 'Read the directions. Leave the target for the reader. Record the first response before modeling a solution.');
    m.TARGETS.forEach(function (k) {
      var para = add(host, 'p');
      add(para, 'strong', m.LABELS[k] + ' · ');
      para.appendChild(d.createTextNode(k === 'spell' ? 'Say “' + lesson.keys.spell + '” without showing it. Record the first spelling.' : lesson.keys[k]));
    });
    note(host, 'Accept speech, writing, signing, pointing or AAC where the response shows the same skill. Record listening separately. Reading a word to the learner cannot show their own decoding.');
  }
  function teacherCopy(p, which) {
    printCopy('Teacher copy · keep separate from learner papers', function (box) {
      assignmentHeader(box, p); sharedText(box, p);
      c.strands.forEach(function (k) { lessonScript(add(box, 'section'), p, k); });
      answerKey(add(box, 'section'), p, which);
    });
  }
  async function downloadPractice(p, weekly) {
    if (!await prepareDownload($(weekly ? 'rp-zip' : 'rp-practice'), BUNDLE_SCRIPTS)) return;
    if (page !== 'teach' || current() !== p) return;
    var practice = m.practicePacket(p);
    if (!weekly) return save(p.group + '-practice.html', practice.html, 'text/html;charset=utf-8');
    var zip = w.AlloPacketZip.create();
    zip.add('1-Practice.html', practice.html);
    zip.add('2-Your-turn.html', m.studentHtml(p, 'apply'));
    zip.add('Read-first.txt', [
      'Reading group ' + p.group + ' · Week ' + p.week,
      'Extract the folder and open the HTML files in a browser. Use your own class code.',
      '1. Practice with feedback after your teacher introduces the lesson.',
      '2. Open Your turn with an adult. Keep the first answer. Tell us what help you had.',
      'Give the Your turn JSON file to the teacher for Returns. The teacher can preview practice files separately in Plan.',
      'Confirm receipt. Clear the page and follow school rules for removing local downloads on a shared device.',
      c.languages[p.language].join(' ')
    ].join('\n'));
    save('Reading-' + p.group + '-week-' + p.week + '.zip', new Blob(zip.finish(), { type: 'application/zip' }));
  }
  function deliver(host, p, which) {
    clear(host);
    host.setAttribute('data-cvd-cue', 'phase-' + which);
    var mat = c.lesson(p, which);
    var h = add(host, 'h4', mat.learner.title);
    h.setAttribute('data-cvd-cue', 'phase-' + which);
    note(host, which === 'entry' ? 'Give this before teaching. Record the first response, then choose or revise the plan.' :
      which === 'apply' ? 'Use after the model. Give the teacher file only to staff.' :
      which === 'later' ? 'Hold until ' + p.due + '. A later, different response is needed to document follow-up.' :
      'Use this unused text for a missed or compromised check. Record why the first check needs another look.');
    if (which !== 'entry') {
      var later = p.codes.map(function (reader) {
        var day = m.checkDay(p, reader, which);
        return day > (which === 'apply' ? p.start : p.due) ? reader + ' · ' + day : '';
      }).filter(Boolean);
      if (later.length) add(host, 'p', 'Wait for these individual check dates before sharing. ' + later.join(', '), 'rp-warn');
    }
    var controls = actions(host);
    button(controls, 'Get learner file', function () {
      save(p.group + '-' + which + '.html', m.studentHtml(p, which), 'text/html;charset=utf-8');
    }, 'rp-learner', true);
    button(controls, 'Print learner sheet', function () {
      printCopy(p.group + ' · ' + c.phaseNames[which] + ' · Learner copy', function (out) { learnerPaper(out, p, which); });
    }, 'rp-paper-copy');
    var key = add(host, 'details', null, 'rp-reveal');
    add(key, 'summary', 'Teacher key and dictation word');
    answerKey(key, p, which);
    button(key, 'Print teacher copy', function () { teacherCopy(p, which); }, 'rp-teacher-copy');
    button(actions(host), 'Review these returns', function () { phase = which; reviewing = ''; navigate('returns'); });
  }
  // The planner makes a single-step handout, including recordings only
  // when requested. The portable kit reads the same files from its own folder.
  function lessonAudio(builder, step, stillSelected) {
    var media = builder.stepMedia(step);
    var prefix = d.documentElement.hasAttribute('data-reading-kit') ? 'program/' : '';
    function load(file, ready) {
      var loaded = ready();
      if (loaded) return Promise.resolve(loaded);
      return new Promise(function (resolve, reject) {
        var script = el('script');
        function finish() {
          w.clearTimeout(timer);
          script.onload = script.onerror = null;
          script.remove();
          var data = ready();
          if (data) resolve(data);
          else reject(new Error('A recording file did not load. Check the complete folder or try again. You can also choose a smaller file without recordings.'));
        }
        var timer = w.setTimeout(finish, 20000);
        script.src = prefix + file;
        script.onload = script.onerror = finish;
        d.head.appendChild(script);
      });
    }
    var files = [
      load(media.practiceFile, function () { return w.AlloPathwayPracticeAudio && w.AlloPathwayPracticeAudio[media.lesson]; }),
      load(media.bookFile, function () { return w.AlloPathwayBookAudio && w.AlloPathwayBookAudio[media.group]; }),
      load(media.checkFile, function () { return w.AlloPathwayCheckAudio && w.AlloPathwayCheckAudio[step]; })
    ];
    if (media.pictureFile) files.push(load(media.pictureFile, function () { return w.AlloPathwayPictureAudio; }));
    return Promise.all(files).then(function (result) {
      var lessons = {}, books = {}, checks = {};
      lessons[step] = result[0];
      books[media.group] = result[1];
      checks[step] = result[2];
      // Keep the most recent lesson in memory. A second group might
      // already be preparing a different step when the first one arrives.
      if (stillSelected()) {
        [w.AlloPathwayPracticeAudio, w.AlloPathwayBookAudio, w.AlloPathwayCheckAudio].forEach(function (collection, i) {
          var keep = [media.lesson, String(media.group), String(step)][i];
          Object.keys(collection).forEach(function (key) { if (key !== keep) delete collection[key]; });
        });
      }
      return { practiceAudio: lessons, checkAudio: checks, bookAudio: books,
        pictureAudio: result[3], requireCheckAudio: true, requirePracticeAudio: true, requireActivityAudio: true };
    });
  }
  function guidedPractice(host, p) {
    var box = panel(host, 'One Guided Reading step');
    function renderGuidedBody() {
      clear(box);
      add(box, 'h3', 'One Guided Reading step');
      var builder = w.AlloPacketPathwayBuilder, bank = w.AlloReadingPathwayBank, upper = w.AlloReadingPathwayPowerUp;
      if (!builder || !bank || !upper) {
        note(box, 'These files are unavailable. Use the printed group lesson.');
        return;
      }
      var names = { '': 'Choose a step' };
      bank.MILESTONES.concat(upper.POWERUP_MILESTONES).forEach(function (s) {
        names[s.step] = s.step + ' · ' + s.name;
      });
      note(box, 'Optional practice for one reader. Choose a step based on work you have seen. Steps 3–5 include shorter readings under Mini-book.');
      var who = choose(box, 'Learner code for this file', 'rp-guided-code',
        Object.assign({ '': 'Choose one code' }, mapLabels(p.codes, function (s) { return s; })), '');
      var step = choose(box, 'Guided Reading step', 'rp-guided-step', names, p.levels.word === 'sound' ? '4' : '');
      var canRecord = !d.documentElement.hasAttribute('data-reading-kit') || d.documentElement.hasAttribute('data-reading-audio');
      var include, coverage, loading = false, revision = 0;
      if (canRecord && builder.stepMedia) {
        var label = add(box, 'label');
        include = add(label, 'input');
        include.type = 'checkbox';
        include.id = 'rp-guided-audio';
        include.checked = true;
        label.appendChild(d.createTextNode(' Include recorded questions, Story Checks, mini-books and picture activities when available'));
        coverage = add(box, 'p', '', 'rp-note');
      } else {
        note(box, 'This small kit has no recordings. Read together or use an installed voice for text. Use the audio edition for picture and sound tasks.');
      }
      var busy = add(box, 'p', '', 'rp-note');
      busy.setAttribute('role', 'status');
      function changedStep() {
        revision++;
        if (include) {
          var media = step.value && builder.stepMedia(Number(step.value));
          var files = w.AlloPathwayRecordings || [];
          var available = media && (d.documentElement.hasAttribute('data-reading-audio') ||
            [media.practiceFile, media.checkFile, media.bookFile, media.pictureFile].every(function (file) {
              return !file || files.indexOf(file) !== -1;
            }));
          label.hidden = include.disabled = !available;
          coverage.textContent = !media ? 'Choose a step to check for recordings.' :
            available ? 'With recordings, the file can play offline without a device voice.' :
            'This copy has no recording set for Step ' + step.value + '. The file uses text and an installed voice. Read together for sound practice.';
        }
        make.disabled = loading || !who.value || !step.value;
      }
      var make = button(actions(box), 'Get step file', async function () {
        if (loading || !make.isConnected) return;
        if (!who.value || !step.value || !p.codes.includes(who.value)) throw new Error('Choose a learner and a step.');
        var code = who.value, n = Number(step.value), request = revision, audio = include && !include.disabled && include.checked;
        var current = function () {
          return request === revision && make.isConnected && p.id === study.active && page === 'teach' &&
            who.value === code && Number(step.value) === n;
        };
        loading = make.disabled = true;
        busy.textContent = audio ? 'Preparing the recordings for Step ' + n + '…' : 'Preparing Step ' + n + '…';
        try {
          var media = audio ? await lessonAudio(builder, n, current) : {};
          if (!current()) return;
          var html = builder.buildOfflineWindowHtml(Object.assign({ currentStep: n, radius: 0, schoolMode: true,
            learnerCode: code, skin: 'cards' }, media));
          save(p.group + '-' + code + '-step-' + n + '.html', html, 'text/html;charset=utf-8');
          show('Give this step file only to ' + code + '. Review their results in Plan. Keep the Your turn return separate.');
        } catch (e) {
          if (current()) throw e;
        } finally {
          loading = false;
          make.disabled = !who.value || !step.value;
          busy.textContent = current() ? '' : 'Selection changed. Choose Get step file again.';
        }
      }, 'rp-guided-save');
      who.onchange = step.onchange = changedStep;
      if (include) include.onchange = changedStep;
      changedStep();
      note(box, 'The file contains one code and no roster. Reading tools can save a private Continue file. Reopen that copy to resume. Save work produces the results to review in Plan.');
    }
    if (w.AlloPacketPathwayBuilder && w.AlloReadingPathwayBank && w.AlloReadingPathwayPowerUp) {
      renderGuidedBody();
    } else {
      note(box, 'Loading Guided Reading steps…');
      ensureOptionalScripts(PATHWAY_SCRIPTS).then(function () {
        if (box.isConnected) renderGuidedBody();
      });
    }
  }

  function transferMaterials(host, p) {
    var checks = panel(host, 'Listen to a fresh reading');
    note(checks, 'Optional teacher observation on paper. Select a text the reader has never seen. Keep the staff sheet separate.');
    var choices = mapLabels(c.transferIds, function (id) {
      var t = c.transferCheck(id);
      return t.area + ' · ' + id.slice(-1) + ' · ' + t.title;
    });
    var select = choose(checks, 'Reading sample', 'rp-transfer', choices, 'T' + p.set + 'A');
    var info = add(checks, 'div');
    function renderSample() {
      var q = c.transferCheck(select.value);
      clear(info);
      var edition = q.version + ' · ' + q.id;
      note(info, q.words + ' words · ' + (q.sound ? 'Sounds, spelling, connected reading and retell' :
        'Oral reading, evidence, paragraph editing and vocabulary in context'));
      function learner(out) {
        add(out, 'h1', q.title);
        add(out, 'p', q.text, q.sound ? 'rp-transfer-early' : 'rp-transfer-text');
      }
      function observation(out) {
        add(out, 'h1', q.title + ' · ' + q.area);
        add(out, 'p', 'Code ____________    Date ____________    Method or access _____________________');
        add(out, 'p', '□ New text    □ Reread    □ Heard an adult read    □ Shared reading    □ Help with words');
        if (q.sound) {
          add(out, 'h2', 'Before showing the passage');
          add(out, 'p', 'Prerequisites · ' + q.patterns + ' Check separately taught words (' + q.exception + '). Read unfamiliar parts together.');
          add(out, 'p', 'Say the sounds without print or pictures. Use your local pronunciation. ' + q.sound + ' Accept a response in speech, with counters or by an accessible method that can show the skill.');
          add(out, 'p', 'Listen for ' + q.soundKey + '. Show just the word strip. Accept plausible readings of the invented word. Hide it, then dictate “' + q.dictate + '” without showing the spelling.');
          add(out, 'p', 'First sound, word and spelling responses ___________________________________');
        }
        add(out, 'h2', 'Read and retell');
        add(out, 'p', 'Use the learner page. Ask for a natural reading. Note words supplied, errors and corrections. For listening, use a different text and mark who read. Timing is optional. Skip it for listening and supported reading.');
        add(out, 'p', q.words + ' words excluding title · Words attempted _____   Errors _____   Seconds _____');
        add(out, 'p', 'Phrasing, expression, self-corrections and help __________________________________');
        add(out, 'p', 'Ask for a retell first. Then ask “' + q.question + '”');
        add(out, 'p', 'Response and evidence ____________________________________________________');
        add(out, 'p', 'Possible response · ' + q.key + ' Accept other answers supported by the text.');
        if (q.term) {
          add(out, 'h2', 'After the first response');
          add(out, 'p', 'Give the learner the editing strip. ' + q.editPrompt);
          add(out, 'p', 'One possible edit · ' + q.example + ' Accept equivalent punctuation and an explanation of the contrast.');
          add(out, 'p', (q.meaning ? 'Teach ' + q.term + ' · ' + q.meaning + ' Then ask for an example. ' :
            'Check the word on another day before giving a definition. ') + q.apply);
          add(out, 'p', 'Edit and new use of the word ______________________________________________');
        }
        add(out, 'p', 'Observed independently ____________   With help ____________   Check again ______');
        note(out, 'Keep this record with staff. Mark anything you could not observe. The samples differ in difficulty. Do not use a speed cutoff or assign a level from them.');
      }
      var buttons = actions(info);
      button(buttons, 'Print learner passage', function () {
        printCopy('Reading · ' + q.id, learner);
      }, 'rp-transfer-text');
      button(buttons, q.sound ? 'Print word strip' : 'Print editing strip', function () {
        printCopy('After your teacher asks · ' + q.id, function (out) {
          add(out, 'h1', q.sound ? 'Read the word and the invented word' : 'Edit the paragraph');
          if (!q.sound) add(out, 'p', q.editPrompt);
          add(out, 'p', q.sound ? q.read : q.edit, q.sound ? 'rp-words' : 'rp-passage');
          if (!q.sound) for (var n = 0; n < 4; n++) add(out, 'div', null, 'rp-rule');
        });
      }, 'rp-transfer-strip');
      button(buttons, 'Print staff notes', function () {
        printCopy('Private teacher observation · ' + edition, observation);
      }, 'rp-transfer-staff');
      var preview = add(info, 'details', null, 'rp-reveal');
      add(preview, 'summary', 'Preview the text and teacher prompts');
      add(preview, 'p', q.text, 'rp-passage');
      if (q.sound) {
        add(preview, 'p', q.patterns + ' Check ' + q.exception + '.');
        add(preview, 'p', q.sound + ' ' + q.soundKey);
        add(preview, 'p', 'Word strip · ' + q.read + ' · Dictate ' + q.dictate);
      }
      add(preview, 'p', q.question); note(preview, q.key);
      if (q.term) {
        add(preview, 'p', q.editPrompt + ' ' + q.edit); note(preview, q.example);
        add(preview, 'p', (q.meaning || 'Another day · ') + ' ' + q.apply);
      }
      note(preview, 'For a listening comparison, use a different text and the same type of prompt. Keep the access method with every observation.');
    }
    select.onchange = function () { safely(renderSample); };
    renderSample();
    link(actions(checks), 'Open full Reading Fluency Checks', 'packets-literacy-cbm.html');
  }

  function renderTeach() {
    var p = current(), host = clear($('rp-teach'));
    assignmentHeader(host, p);
    var grid = add(host, 'div', null, 'rp-columns'), left = add(grid, 'div'), side = add(grid, 'aside');
    var main = panel(left, null);
    add(main, 'p', 'Shared reading · teacher model', 'rp-overline'); sharedText(main, p);
    note(main, 'Use this text for the shared lesson. Keep the independent text out of sight.');
    c.strands.forEach(function (k, i) {
      var section = add(main, 'details', null, 'rp-reveal rp-' + colors[i]);
      section.setAttribute('data-cvd-cue', 'strand-' + k);
      section.open = i === 0;
      add(section, 'summary', [4, 5, 6][i] + ' min · ' + c.skillNames[k][p.levels[k]]);
      lessonScript(section, p, k);
    });
    var student = panel(side, 'Learner materials', 'rp-tint');
    var pick = choose(student, 'Sample to share', 'rp-stage', mapLabels(m.PHASES, function (k) { return c.phaseNames[k]; }), sharePhase);
    var slot = add(student, 'div'); deliver(slot, p, sharePhase);
    pick.onchange = function () {
      sharePhase = pick.value;
      deliver(slot, p, sharePhase);
      announce('Selected phase: ' + (c.phaseNames[sharePhase] || sharePhase) + '.');
    };
    var week = panel(side, 'Weekly folder');
    var cfg = m.unitConfig(p);
    note(week, 'Includes catalog practice and Your turn. Keep the later check, spare and teacher key here.');
    var list = add(week, 'ul');
    cfg.stages.forEach(function (s, i) { add(list, 'li', (s.label || s.starterId) + ' · ' + cfg.sources[i]); });
    if (p.levels.word === 'sound') {
      note(week, 'Teach the sound target separately. The catalog folder will include sentences and reading.');
      link(week, 'Practice sh and ch in Step 4', 'packets-pathway.html#step=4&school=1&skin=cards');
    }
    var buttons = actions(week);
    button(buttons, 'Download weekly ZIP', function () { return downloadPractice(p, true); }, 'rp-zip', true);
    button(buttons, 'Practice only', function () { return downloadPractice(p, false); }, 'rp-practice');
    note(week, 'Preview optional practice results in Plan. Send Your turn files to Returns.');
    guidedPractice(side, p);
    transferMaterials(left, p);
    var handoff = panel(left, 'Plan the next check');
    note(handoff, 'Record reading, spelling, sentence work and understanding separately. After help, schedule another example of that same skill.');
    var row = actions(handoff);
    button(row, 'Start a revised plan', function () {
      $('rp-group').value = p.group; $('rp-codes').value = p.codes.join(', ');
      $('rp-start').value = m.plusDays(p.start, 7); $('rp-due').value = m.plusDays(p.due, 7);
      $('rp-band').value = p.band; $('rp-lang').value = p.language;
      $('rp-week').value = String(Math.min(12, p.week + 1)); $('rp-set').value = String(p.set % 4 + 1);
      c.strands.forEach(function (k) { $('rp-level-' + k).value = p.levels[k]; $('rp-why-' + k).value = p.reasons[k]; });
      preview(); navigate('build');
      show('The previous plan is preserved. Review the dates, choose a fresh text and adjust the targets before creating another plan.');
    }, 'rp-revise');
    var lbPreset = p.band === 'ms' || p.band === 'hs' ? 'morphology_upper_20' : 'literacy_k3_20';
    var lbCodes = Array.isArray(p.codes) ? p.codes.slice(0, 6).join(', ') : '';
    link(row, 'View weekly practice results', 'packets-results.html');
    link(row, 'Open Guided Reading',
      'packets-pathway.html#school=1&skin=cards' + (lbCodes ? '&learners=' + encodeURIComponent(lbCodes) : ''));
    var lbLink = link(row, 'Launch Small-Group Lesson Block',
      'packets-lesson-block.html#preset=' + encodeURIComponent(lbPreset)
      + '&title=' + encodeURIComponent((p.group || 'Reading Group') + ' — Week ' + (p.week || 1))
      + (lbCodes ? '&learners=' + encodeURIComponent(lbCodes) : ''));
    if (lbLink) lbLink.setAttribute('data-rp-lesson-block', '1');
    var stSubj = p.levels && p.levels.word === 'sound' ? 'phonics' : 'vocab';
    var stLink = link(row, 'Open matching Story Trail',
      'packets-story-trail.html#subject=' + encodeURIComponent(stSubj)
      + (p.codes && p.codes[0] ? '&learner=' + encodeURIComponent(p.codes[0]) : ''));
    if (stLink) stLink.setAttribute('data-rp-story-trail', '1');
  }

  function table(host, title, heads) {
    var wrap = add(host, 'div', null, 'rp-table');
    wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', title);
    var grid = add(wrap, 'table');
    add(grid, 'caption', title);
    var tr = add(add(grid, 'thead'), 'tr');
    heads.forEach(function (txt) { add(tr, 'th', txt).scope = 'col'; });
    return add(grid, 'tbody');
  }
  function stats(host, items) {
    var strip = add(host, 'div', null, 'rp-stats');
    items.forEach(function (pair) {
      var box = add(strip, 'div');
      add(box, 'strong', pair[0]); add(box, 'span', pair[1]);
    });
  }
  function ratingPane(box, p, reader, row) {
    var isPaper = !row, template = isPaper ? m.emptyAttempt(m.task(p, phase), reader) : row.data;
    add(box, 'p', reader + ' · ' + c.phaseNames[phase], 'rp-overline');
    var title = add(box, 'h3', isPaper ? 'Record a paper or in-person sample' : 'Review the first response');
    title.tabIndex = -1; title.id = 'rp-review-title';
    var sample = c.lesson(p, phase);
    var original = add(box, 'details', null, 'rp-reveal');
    add(original, 'summary', 'Task and teacher key');
    add(original, 'p', sample.learner.word + ' · ' + sample.learner.invented + ' · ' + sample.learner.line);
    add(original, 'p', sample.learner.sentence + ' ' + sample.learner.sentencePrompt);
    add(original, 'p', sample.learner.passage + ' ' + sample.learner.second + ' ' + sample.learner.question);
    answerKey(original, p, phase);
    if (isPaper) {
      var metadata = add(box, 'div', null, 'rp-grid');
      field(metadata, 'Work date', 'date', 'rp-work-date', m.today());
      choose(metadata, 'Source', 'rp-route', { paper: 'Paper', teacher: 'Teacher observation' }, 'paper');
      choose(metadata, 'Passage access', 'rp-access', m.ACCESS, 'own');
    } else {
      note(box, [template.date, template.route, template.attempt, template.rule, template.version, m.ACCESS[template.access]].join(' · '));
      if (template.firstDate && template.firstDate !== template.date) note(box, 'First opened or recorded on ' + template.firstDate + '. The first date counts for delayed checks.');
      if (template.history && template.history.access && template.access === 'own') note(box, 'Earlier in this attempt · ' + m.ACCESS[template.history.access]);
      if (template.state === 'partial') {
        add(box, 'p', 'Return the original unfinished file to the same learner. Reopen the matching task, enter the same code and choose Continue unfinished work. Then import the finished file.');
        return;
      }
      var ack = button(box, row.acknowledged ? 'Receipt confirmed' : 'Confirm receipt with learner', function () {
        row.acknowledged = true; changed(); renderReturns();
        show('Receipt confirmed for ' + reader + ' · ' + c.phaseNames[phase] + '. Tell the learner they can clear their screen.', false, true);
      }, 'rp-ack');
      ack.disabled = row.acknowledged;
    }
    var form = add(box, 'div');
    form.setAttribute('role', 'group'); form.setAttribute('aria-labelledby', title.id);
    m.TARGETS.forEach(function (k) {
      var a = template.answers[k], ev = isPaper ? null : m.evidence(study, p, row, k), old = isPaper ? null : row.ratings[k];
      var card = add(form, 'fieldset');
      add(card, 'legend', m.LABELS[k]);
      if (isPaper) {
        var answer = field(card, 'First response or observation', 'textarea', 'rp-answer-' + k);
        answer.maxLength = 1200; answer.rows = 2; answer.spellcheck = false;
        var meta = add(card, 'div', null, 'rp-grid');
        choose(meta, 'Response method', 'rp-mode-' + k, m.MODES, 'paper');
        choose(meta, 'Help used', 'rp-help-' + k, m.HELP, 'skip');
      } else {
        var earlier = template.firstSaved && template.firstSaved[k];
        if (earlier) {
          add(card, 'strong', 'First saved draft');
          add(card, 'p', earlier, 'rp-response');
          add(card, 'strong', 'Later response');
        }
        add(card, 'p', a.response || (a.help === 'skip' ? 'Not tried' : 'Response observed outside the file'), 'rp-response');
        if (earlier) note(card, 'Check whether the draft was unfinished or corrected with help. Use a fresh example if the first response is uncertain.');
        note(card, [m.MODES[a.mode], m.HELP[a.help], ev.retired ? 'Earlier version' : ev.fresh ? 'New in this file' : 'Repeated material', ev.note].join(' · '));
        if (template.history && template.history[k] && template.history[k] !== a.help) note(card, 'Earlier in this attempt · ' + m.HELP[template.history[k]]);
      }
      var mark = add(card, 'div', null, 'rp-grid');
      choose(mark, 'Teacher observation', 'rp-rate-' + k, m.SCORES, old ? old.level : 'unseen');
      choose(mark, 'What needs attention?', 'rp-focus-' + k, Object.assign({ '': 'No error recorded' }, m.ERRORS[k]), old ? old.error : '');
      var adult = field(card, ' An adult prompted or modeled the target', 'checkbox', 'rp-assisted-' + k);
      adult.checked = !!(old && old.assisted);
      adult.parentNode.className = 'rp-check';
      adult.parentNode.prepend(adult);
    });
    note(form, 'Use Independent only when you observed the skill. A clue or model limits that rating to Supported. Listening can show understanding. Observe the learner’s own reading separately.');
    var submit = add(actions(form), 'button', 'Save observations', 'rp-solid');
    submit.id = 'rp-record';
    localAction(form, submit, function () {
      var ratings = mapLabels(m.TARGETS, function (k) {
        return { level: $('rp-rate-' + k).value, error: $('rp-focus-' + k).value, assisted: $('rp-assisted-' + k).checked };
      });
      if (isPaper) {
        template.date = $('rp-work-date').value; template.route = $('rp-route').value; template.access = $('rp-access').value;
        template.answers = mapLabels(m.TARGETS, function (k) {
          var a = { mode: $('rp-mode-' + k).value, help: $('rp-help-' + k).value, response: $('rp-answer-' + k).value };
          if (a.help === 'skip' && (ratings[k].level !== 'unseen' || a.response.trim())) {
            throw new Error('Record the help used for ' + m.LABELS[k] + ' before saving.');
          }
          return a;
        });
        row = m.register(study, template).row;
        row.acknowledged = true;
      }
      m.rate(study, p, row, ratings); changed(); renderReturns();
      show('Observations saved for ' + reader + '. Save the teacher file to keep these changes.', false, true);
    });
  }
  async function loadReturns(files) {
    var version = generation;
    var notes = [], added = 0, duplicates = 0, issues = 0;
    if (files.length > 250) throw new Error('Choose up to 250 small return files at a time.');
    for (var i = 0; i < files.length; i++) {
      try {
        var data = parsed(await readFile(files[i], 90000));
        if (version !== generation) return;
        var match = m.register(study, data);
        if (match.status === 'duplicate') duplicates++; else { added++; changed(); }
        notes.push(data.code + ' · ' + match.plan.group + ' · ' + c.phaseNames[data.phase] + ' · ' + match.status);
      } catch (e) {
        issues++;
        notes.push('File ' + (i + 1) + ' · ' + e.message);
      }
    }
    if (version !== generation) return;
    importLog = notes;
    if (page === 'returns') renderReturns();
    show(added + ' added or updated · ' + amount(duplicates, 'duplicate') + ' ignored · ' + issues + (issues === 1 ? ' needs review.' : ' need review.') + ' Check the group and sample below.', !!issues, true);
  }
  function renderReturns() {
    var p = current(), host = clear($('rp-returns'));
    assignmentHeader(host, p);
    var load = panel(host, null, 'rp-tint'), grid = add(load, 'div', null, 'rp-grid');
    filePicker(grid, 'Learner sample returns (.json)', 'rp-import', loadReturns, true);
    var select = choose(grid, 'Sample to review', 'rp-phase', mapLabels(m.PHASES, function (k) { return c.phaseNames[k]; }), phase);
    select.onchange = function () {
      phase = select.value;
      reviewing = '';
      renderReturns();
      $('rp-phase').focus();
      announce('Reviewing phase: ' + (c.phaseNames[phase] || phase) + '.');
    };
    note(load, 'Each file goes to its matching group and sample. A duplicate never adds a score. Preview optional practice in Plan.');
    if (importLog.length) {
      var detail = add(load, 'details'); detail.open = true;
      add(detail, 'summary', 'Most recent import · ' + importLog.length + ' files');
      var log = add(detail, 'ul', null, 'rp-log');
      importLog.forEach(function (line) { add(log, 'li', line); });
    }
    if (phase === 'spare') {
      var assign = actions(load);
      var extra = choose(assign, 'Give a spare to', 'rp-spare-for', mapLabels(p.codes, function (s) { return s; }));
      button(assign, 'Expect spare', function () {
        if (!p.spares.includes(extra.value)) p.spares.push(extra.value);
        changed(); renderReturns();
      });
    }
    var slots = m.ledger(p, phase);
    function count(s) { return slots.filter(function (entry) { return entry.status === s; }).length; }
    stats(host, [[slots.length, 'Expected'], [count('Received') + count('Confirmed'), 'Received'], [count('Confirmed'), 'Confirmed'],
      [count('Partial'), 'Unfinished'], [count('Missing'), 'Missing'], [count('Absent'), 'Absent']]);
    if (!slots.length) { note(host, 'No spare samples expected. Assign one if a check was compromised.'); return; }
    var pair = add(host, 'div', null, 'rp-halves');
    var records = panel(pair, 'Group list');
    var body = table(records, c.phaseNames[phase] + ' · ' + p.group, ['Code', 'Status', 'Action']);
    slots.forEach(function (s) {
      var tr = add(body, 'tr');
      if (s.code === reviewing) tr.classList.add('rp-active');
      add(tr, 'th', s.code).scope = 'row';
      var stat = add(tr, 'td', s.status);
      stat.setAttribute('data-cvd-cue', 'status-' + String(s.status || 'unknown').toLowerCase().replace(/[^a-z0-9]+/g, '-'));
      if (s.row && s.row.reviewed) note(stat, 'Reviewed ' + s.row.reviewed);
      if (s.status === 'Scheduled') note(stat, s.due);
      var controls = add(tr, 'td');
      button(controls, s.row ? s.status === 'Partial' ? 'Recover' : 'Review' : 'Record', function () {
        reviewing = s.code; renderReturns(); $('rp-review-title').focus();
      }, 'rp-for-' + s.code);
      if (!s.row) button(controls, s.status === 'Absent' ? 'Undo absence' : 'Absent', function () {
        m.setAbsent(p, s.code, phase, s.status !== 'Absent'); changed(); renderReturns();
        show('Attendance updated. Keep the same file for make-up work if the learner has not seen it.', false, true);
      });
    });
    note(records, 'Missing work stays separate from reading difficulty. For an absence, offer the unused sample on return. If the text is familiar, assign the spare or use a different set.');
    var selectRow = slots.find(function (s) { return s.code === reviewing; });
    var pane = panel(pair, '');
    if (selectRow) ratingPane(pane, p, selectRow.code, selectRow.row);
    else {
      add(pane, 'h3', 'Choose a reader');
      add(pane, 'p', 'Use Review for a returned file or Record for paper and live responses. Keep the original first answer. A spoken or signed response can be transcribed.');
      note(pane, 'Before a student clears a device, open their return and confirm receipt with them. Keep the teacher file private.');
      button(pane, 'See next groups', function () { navigate('groups'); });
    }
    var ho = w.AlloPacketHandoff;
    if (ho && ho.followup && typeof ho.followup.offer === 'function') {
      var followSpec = { draft: { kind: 'comprehension', zone: p.band || 'ms', mode: 'practice' } };
      if (ho.followup.supports(followSpec)) {
        var followBox = panel(host, 'Prepare follow-up activity (offline)');
        note(followBox, 'Save a Comprehension follow-up draft without student codes or class history, then choose an unfamiliar passage in the editor.');
        ho.followup.offer(d, followBox, followSpec, function (msg) { show(msg, false, true); });
      }
    }
  }

  function lessonForm(host, plan, info, correction) {
    var form = add(host, 'div', null, 'rp-soft');
    form.setAttribute('role', 'group');
    var prefix = correction ? 'rp-correct-' : 'rp-lesson-';
    var heading = add(form, 'h4', (correction ? 'Correct a lesson' : 'Record teaching') + ' · ' + m.LABELS[info.key]);
    heading.tabIndex = -1; heading.id = prefix + 'heading';
    form.setAttribute('aria-labelledby', heading.id);
    note(form, m.targetName(plan, info.key) + ' · After ' + c.phaseNames[info.source] +
      '. Record only time spent teaching. The original observation stays on file.');
    var who = add(form, 'fieldset');
    add(who, 'legend', 'Who attended?');
    var checks = actions(who);
    var people = info.codes.map(function (reader, i) {
      var check = field(checks, ' ' + reader, 'checkbox', prefix + 'who-' + i);
      check.parentNode.className = 'rp-check';
      check.parentNode.prepend(check);
      check.checked = correction;
      return { code: reader, check: check };
    });
    var line = add(form, 'div', null, 'rp-grid');
    var when = field(line, 'Day taught', 'date', prefix + 'date', correction ? info.date : m.today());
    when.min = plan.start; when.max = m.today(); when.required = true;
    var duration = field(line, 'Minutes with this group', 'number', prefix + 'minutes', correction ? info.minutes : '');
    duration.min = 1; duration.max = 180; duration.required = true;
    var method = choose(line, 'What did you do?', prefix + 'method',
      Object.assign({ '': 'Choose what happened' }, m.METHODS), correction ? info.method : '');
    method.required = true;
    var check = field(line, 'New response due', 'date', prefix + 'due');
    function dates() {
      if (!when.value) return;
      check.min = info.source === 'entry' ? when.value : [plan.due, m.plusDays(when.value, 1)].sort().pop();
      check.value = info.source === 'entry' ? when.value : [plan.due, m.plusDays(when.value, 7)].sort().pop();
    }
    when.onchange = dates; dates(); check.required = true;
    if (correction) check.value = info.due;
    var next = m.nextPhase(info.source);
    note(form, next ? 'Follow up with ' + c.phaseNames[next] + '. Wait until the latest date needed for the skills on that sheet.' :
      'The spare was used. Choose another unseen task for this exact skill and check it with the teacher.');
    var saveLog = add(actions(form), 'button', correction ? 'Save corrected lesson' : 'Record lesson', 'rp-solid');
    saveLog.id = prefix + 'record';
    localAction(form, saveLog, function () {
      var attended = people.filter(function (person) { return person.check.checked; }).map(function (person) { return person.code; });
      if (!attended.length) throw new Error('Select the readers who attended this lesson.');
      var event = m.logLesson(plan, { id: correction ? info.id : undefined, codes: attended,
        key: info.key, source: info.source, error: info.error, date: when.value, due: check.value,
        method: method.value, minutes: Number(duration.value) });
      changed(); renderGroups();
      show('Recorded ' + amount(event.minutes, 'minute') + ' for ' + attended.join(', ') + '. Check again ' + event.due +
        '. Save the teacher file to keep the lesson.', false, true);
    });
    if (correction) heading.focus();
  }
  function datedHistory(host) {
    var section = add(host, 'details', null, 'rp-paper');
    section.id = 'rp-history';
    add(section, 'summary', 'Review one reader over time');
    note(section, 'Use the same unique code for the same reader in this teacher file. Compare observations on the same skill. Materials and support can differ.');
    var codes = Array.from(new Set(study.plans.flatMap(function (plan) { return plan.codes; }))).sort();
    var select = choose(section, 'Reader code', 'rp-history-code',
      Object.assign({ '': 'Choose one code' }, mapLabels(codes, function (s) { return s; })), '');
    var results = add(section, 'div');
    function view() {
      clear(results);
      var reader = select.value;
      if (!reader) return;
      var entries = m.historyFor(study, reader);
      function draw(out, paper) {
        add(out, paper ? 'h1' : 'h3', reader + ' · Dated work and lessons');
        note(out, 'School observations only. A recorded lesson, missed task or supported response cannot establish independent reading.');
        entries.forEach(function (entry) {
          var item = add(out, 'section', null, paper ? '' : 'rp-soft');
          var plan = study.plans.find(function (p) { return p.id === entry.planId; });
          var title = entry.date + ' · ' + entry.group + ' · ';
          if (entry.lessonId) {
            add(item, paper ? 'h2' : 'h4', title + 'Teaching · ' + m.LABELS[entry.key]);
            add(item, 'p', [entry.target, entry.focus, entry.method, entry.minutes + ' min', 'Check again ' + entry.due].filter(Boolean).join(' · '));
            if (!paper) button(item, 'Correct lesson record', function () {
              var event = plan.lessons.find(function (l) { return l.id === entry.lessonId; });
              lessonForm(clear(editor), plan, event, true);
            });
            return;
          }
          add(item, paper ? 'h2' : 'h4', title + c.phaseNames[entry.phase] + ' · ' + entry.status);
          var keys = Object.keys(entry.marks);
          if (!keys.length) return;
          note(item, [c.topics[entry.set - 1], entry.route, entry.reviewed && 'Reviewed ' + entry.reviewed].filter(Boolean).join(' · '));
          keys.forEach(function (k) {
            var mark = entry.marks[k], line = add(item, 'p');
            add(line, 'strong', m.LABELS[k] + ' · ' + mark.target + ' ');
            add(line, 'span', mark.summary);
          });
          if (!paper) button(item, 'Open original work', function () {
            study.active = plan.id; phase = entry.phase; reviewing = reader; navigate('returns');
            $('rp-review-title').focus();
          });
        });
      }
      button(actions(results), 'Print this reader only', function () {
        printCopy('Private · Teacher observations for ' + reader, function (out) { draw(out, true); });
      }, 'rp-history-print');
      var editor = add(results, 'div');
      draw(results, false);
    }
    select.onchange = function () { safely(view); };
  }
  function newSample(group) {
    var p = group.plan;
    if (($('rp-codes').value || $('rp-group').value) && !w.confirm('Replace the current draft with this group? Saved plans stay in the file.')) return;
    resetDraft();
    var start = group.due > m.today() ? group.due : m.today();
    $('rp-group').value = p.group;
    $('rp-codes').value = group.codes.join(', ');
    $('rp-start').value = start; $('rp-due').value = m.plusDays(start, 7);
    $('rp-band').value = p.band; $('rp-week').value = String(p.week); $('rp-lang').value = p.language;
    var next = [1, 2, 3, 4].find(function (set) {
      return !study.plans.some(function (old) { return old.set === set && old.codes.some(function (code) { return group.codes.includes(code); }); });
    });
    $('rp-set').value = String(next || p.set);
    c.strands.forEach(function (key) {
      $('rp-level-' + key).value = p.levels[key];
      $('rp-why-' + key).value = key === group.strand ? 'review' : p.reasons[key];
    });
    preview(); navigate('build');
    var specific = group.strand === 'word' && group.level === 'builder';
    show(!next ? 'All four sets have been planned. Use a new teacher-selected text outside this set. A repeated sample stays practice.' :
      specific ? 'A new set changes the prefix. Check ' + group.target + ' with your own fresh example before moving on.' :
      'A different set is ready to review. Check each target and the date before creating a new group plan.', false, true);
  }
  function renderGroups() {
    var host = clear($('rp-groups'));
    var groups = m.nextGroups(study);
    note(host, 'Across saved groups, organized by the skill and first error observed. A completed practice packet alone cannot close a check.');
    datedHistory(host);
    if (!groups.length) { panel(host, 'No pending observations in these plans'); return; }
    var box = panel(host, 'Teaching list');
    var tableBody = table(box, 'Review and reteach', ['When', 'Group and codes', 'Skill', 'Next action']);
    groups.forEach(function (g, i) {
      var tr = add(tableBody, 'tr');
      add(tr, 'td', g.due);
      var names = add(tr, 'td');
      add(names, 'strong', g.plan.group); note(names, c.phaseNames[g.source]); add(names, 'p', g.codes.join(', '));
      var skill = add(tr, 'td');
      add(skill, 'strong', g.label); add(skill, 'p', g.target);
      if (g.focus) tag(skill, g.focus);
      var action = add(tr, 'td');
      add(action, 'p', g.action);
      var controls = actions(action);
      button(controls, '5-minute lesson', function () {
        var lesson = clear($('rp-mini'));
        var h = add(lesson, 'h3', g.label + ' · ' + g.codes.join(', '));
        h.tabIndex = -1;
        note(lesson, '1 min check · 1 min model · 2 min together · 1 min new response. Extend the time if needed.');
        if (g.focus) add(lesson, 'p', 'Look for this pattern · ' + g.focus);
        if (g.move) add(lesson, 'p', g.move, 'rp-soft');
        sharedText(lesson, g.plan); lessonScript(lesson, g.plan, g.strand);
        var teaching = g.action === 'Teach in a small group';
        if (teaching) lessonForm(lesson, g.plan, g, false);
        var sample = teaching ? m.nextPhase(g.source) : g.phase;
        if (g.freshPlan || !sample) button(actions(lesson), 'Draft a new plan', function () { newSample(g); });
        else button(actions(lesson), 'Open group materials', function () {
          study.active = g.plan.id; sharePhase = sample;
          navigate('teach');
        }, '', !teaching);
        h.focus();
      }, 'rp-mini-' + i);
      if (g.freshPlan) {
        note(action, 'Use an unseen task for this skill. Keep the first responses.');
        button(controls, 'Draft a new plan', function () { newSample(g); });
      } else if (g.phase !== g.source) {
        button(controls, 'Get ' + c.phaseNames[g.phase], function () {
          study.active = g.plan.id; sharePhase = g.phase;
          navigate('teach');
        });
      }
      button(controls, 'Open work', function () {
        study.active = g.plan.id; reviewing = g.codes[0];
        phase = g.freshPlan || (g.phase === 'spare' && !g.plan.spares.includes(reviewing)) ? g.source : g.phase;
        navigate('returns');
        if ($('rp-review-title')) $('rp-review-title').focus();
      });
    });
    var mini = panel(host, 'Choose a five-minute lesson');
    mini.id = 'rp-mini';
    note(mini, 'Use only the target the group needs. A paper or digital recheck stays separate from today’s teaching.');
    var links = actions(host);
    var cleanPipe = function (v, max) {
      return String(v == null ? '' : v).replace(/\|/g, '-').replace(/[\r\n]+/g, ' ').trim().slice(0, max || 80);
    };
    var rpCodesAll = [];
    var rpWeekSlots = ['9:00–9:15', '9:20–9:35', '9:40–9:55', '10:00–10:15', '10:20–10:35', '10:40–10:55'];
    var rpWeekRows = groups.slice(0, 6).map(function (g, idx) {
      (g.codes || []).forEach(function (code) {
        if (code && rpCodesAll.indexOf(code) < 0 && rpCodesAll.length < 6) rpCodesAll.push(code);
      });
      var days = g.strand === 'word'
        ? ['morphology', 'spelling', 'morphology', 'fluency', 'block:morphology_upper_20']
        : (g.strand === 'sentence'
          ? ['sentence', 'fluency', 'sentence', 'vocab', 'block:literacy_upper_20']
          : (g.strand === 'fluency'
            ? ['fluency', 'chain', 'fluency', 'sentence', 'orf']
            : ['vocab', 'fluency', 'sentence', 'vocab', 'block:literacy_upper_20']));
      var grpName = cleanPipe(((g.plan && g.plan.group) ? (g.plan.group + ' · ') : '') + (g.label || 'Reading Group'), 80);
      var rowCodes = cleanPipe((g.codes || []).slice(0, 6).join(', '), 160);
      return [grpName, rpWeekSlots[idx] || '', rowCodes, ''].concat(days).join(' | ');
    });
    var rpLearnersCsv = rpCodesAll.join(', ');
    var rpWeekTitle = ((groups[0] && groups[0].plan && groups[0].plan.group) ? (groups[0].plan.group + ' — ') : '') + 'Reading Plan Small-Group Rotation';
    var rpWeekHref = 'packets-week-planner.html#title=' + encodeURIComponent(rpWeekTitle)
      + '&rows=' + encodeURIComponent(rpWeekRows.join('\n'))
      + (rpLearnersCsv ? '&learners=' + encodeURIComponent(rpLearnersCsv) : '')
      + '&domain=reading';
    link(links, 'Schedule small-group rotations', rpWeekHref);
    link(links, 'Word study studio', 'packets-morphology-teach.html' + (rpLearnersCsv ? '#learners=' + encodeURIComponent(rpLearnersCsv) : ''));
    link(links, 'Sentence studio', 'packets-sentence-teach.html' + (rpLearnersCsv ? '#learners=' + encodeURIComponent(rpLearnersCsv) : ''));
  }
  function percent(n) { return n === null ? 'No denominator' : (100 * n).toFixed(1).replace(/\.0$/, '') + '%'; }
  function staffReview(host) {
    var review = w.AlloReadingReview, plan = current();
    var box = add(host, 'details', null, 'rp-paper rp-staff');
    box.id = 'rp-staff';
    add(box, 'summary', 'Review questions with two staff members');
    if (!review) { note(box, 'Open the complete reading kit to create independent staff forms.'); return; }
    note(box, 'Give each reviewer a different numbered copy. Ask them to work separately and explain every answer. ' +
      'Use the current group to check the weekly practice or any lesson sample. No roster goes into these forms.');
    if (!plan) note(box, 'Open or create a plan for group materials. The starter, steps and passage library are available now.');
    var picker = choose(box, 'Questions to review', 'rp-staff-set',
      w.AlloCompPassages ? review.list(plan) : { 'starter-A': 'Reading starter A', 'starter-B': 'Reading starter B', quick: 'Guided Reading · quick check' },
      plan ? 'week' : 'starter-A');
    var pickerLoaded = !!w.AlloCompPassages;
    var caption = note(box, ''), controls = actions(box);
    var active, change = 0;
    [1, 2].forEach(function (role) {
      button(controls, 'Get reviewer ' + role + ' copy', function () {
        if (!active) throw new Error('Choose an available set.');
        save('Questions-' + active.id + '-' + active.stamp + '-' + role + '.html', review.formHtml(active, role), 'text/html');
      }, 'rp-staff-' + role);
    });
    var result = el('div');
    result.id = 'rp-staff-out';
    var labels = { agree: 'Both chose the keyed answer', missing: 'Waiting for answers or reasons', flagged: 'Concern to check',
      discuss: 'Answers differ or conflict with the key', manual: 'Read both responses and decide' };
    function renderReport(out, data) {
      var counts = data.counts;
      add(out, 'h4', data.title + ' · ' + data.stamp);
      if (data.source) note(out, 'Source version · ' + data.source);
      add(out, 'p', counts.agree + ' of ' + data.entries.length + ' match the key · ' + counts.missing + ' unfinished · ' +
        counts.flagged + ' flagged · ' + counts.discuss + ' to discuss · ' + counts.manual + ' open responses', 'rp-soft');
      note(out, 'Confirm that two different people completed the review. Check reasons and alternatives, resolve concerns and test the actual delivery route. Agreement alone does not approve a lesson.');
      var rows = data.entries.map(function (entry, i) { return { entry: entry, n: i + 1 }; });
      rows.sort(function (a, b) { return Number(a.entry.status === 'agree') - Number(b.entry.status === 'agree'); });
      rows.forEach(function (row) {
        var entry = row.entry;
        var group = add(out, 'details');
        add(group, 'summary', row.n + '. ' + labels[entry.status] + ' · ' + entry.skill);
        note(group, entry.key + ' · ' + entry.prompt);
        entry.responses.forEach(function (a, i) {
          add(group, 'p', 'Reviewer ' + (i + 1) + (a && a.flag ? ' · Concern raised' : ''));
          add(group, 'p', a ? [a.text, a.note].filter(Boolean).join('\n') || 'Awaiting a response' : 'File missing', 'rp-response');
        });
        if (entry.expected) add(group, 'p', 'Teacher guidance · ' + entry.expected, 'rp-response');
      });
    }
    filePicker(box, 'Compare one or both review JSON files together', 'rp-staff-files', async function (files) {
      var set = active, token = ++change;
      clear(result);
      if (!set || files.length > 2) throw new Error('Choose a question set and up to two staff files.');
      var payload = await Promise.all(files.map(async function (f) { return parsed(await readFile(f, 512 * 1024)); }));
      if (token !== change || !result.isConnected) return;
      var report = review.compare(set, payload);
      report.date = m.today();
      button(actions(result), 'Save comparison with reasons', function () {
        save('Staff-comparison-' + set.id + '-' + set.stamp + '.json', JSON.stringify(report, null, 2));
      }, 'rp-staff-report');
      renderReport(result, report);
      show('Staff comparison is ready. Save the comparison before leaving Pilot.');
      result.tabIndex = -1; result.focus();
    }, true);
    note(box, 'The comparison stays on this screen until you change the set or leave Pilot. Save it separately from the teacher file. Keep it with staff.');
    box.appendChild(result);
    async function select() {
      var token = ++change;
      active = null;
      clear(result);
      caption.textContent = 'Preparing question set…';
      await ensureOptionalScripts(BUNDLE_SCRIPTS.concat(STARTER_SCRIPTS, PATHWAY_SCRIPTS));
      if (token !== change || !box.isConnected) return;
      if (!pickerLoaded && w.AlloCompPassages) {
        var prevVal = picker.value || (plan ? 'week' : 'starter-A');
        populate(picker, review.list(plan), prevVal);
        pickerLoaded = true;
      }
      caption.textContent = 'This set could not be prepared. Check the local lesson files.';
      active = review.reviewSet(picker.value, plan);
      caption.textContent = active.rows.length + ' questions · version ' + active.stamp +
        (active.id.indexOf('sample-') === 0 ? '. Read the spelling word from the teacher copy to each reviewer separately.' :
          active.id.indexOf('step-') === 0 ? '. Review text labels here. Check images, audio, pacing and supported practice in the learner file.' :
          active.id === 'week' ? '. Review the main questions. Check teaching models, optional feedback and extensions in the learner file.' : '.');
    }
    picker.onchange = function () { safely(select); };
    box.ontoggle = function () { if (box.open && !active) safely(select); };
  }
  function printRehearsal() {
    printCopy('Packets · Staff rehearsal · Fictional work only', function (out) {
      add(out, 'h1', 'Can we run a reading group on this device?');
      add(out, 'p', 'Date ____________   Device and browser _______________________   Time ______ min');
      add(out, 'p', 'Work without coaching in a clean teacher tab. Circle any step that needed help and note where it stopped. Use the same transfer method your class would use.');
      var tasks = [
        'In Plan, choose Fill fictional example, then Create group plan. Save the teacher file and find it in approved storage. Keep the teacher copy separate.',
        'In Teach & share, download Your turn. Test the learner file offline. Check that it has no roster or scoring key. Print a learner sheet and find the private dictation word for the teacher.',
        'Enter K2, answer one prompt and save unfinished work. Clear the screen. Try opening that file with K7. The earlier response should stay hidden. Reopen as K2 and finish with a clue on one task.',
        'In Returns, import the partial file and the finished file. Import the finished one again. Verify one return, confirm receipt and record the help. Check the suggested lesson in Next groups.',
        'Record a paper or signed response for K7. Leave K9 missing, then mark K9 absent. Check that absence does not create an incorrect response.',
        'Use keyboard only, zoom and a screen reader. Try the directions without a voice. Check language, pictures, sound and an alternate way to respond on the learner device.',
        'Save and reopen the teacher file. Confirm all three outcomes. Check downloads, recent files and print queues before another learner uses the device.'
      ];
      tasks.forEach(function (task, i) { add(out, 'p', '□  ' + (i + 1) + '. ' + task); });
      add(out, 'h2', 'Staff record');
      add(out, 'p', '□ Finished alone     □ Needed coaching     □ Blocked     □ Access issue     □ Lost work');
      add(out, 'p', 'Where it stopped or needed help __________________________________________');
      add(out, 'p', 'Next action and retest date ______________________________________________');
      add(out, 'p', 'Pause affected activities for any exposure, lost work, access barrier or wrong key. Try the paper or teacher-led route. Enter the combined staff counts in Pilot in a separate teacher file. Keep fictional groups out of class totals.');
    });
  }
  // These are intentionally blank. The two judgments must be made without
  // seeing a starter, a group level, a class list or one another's notes.
  function printStartingCheck() {
    printCopy('Packets · Reading 3.3 · Staff only · 1 of 3', function (out) {
      var targets = [
        ['Word study', 'Listen to a new word and invented word. Dictate a different word. Separate reading from spelling.'],
        ['Sentences', 'Ask the reader to join two ideas, then explain the relationship in another way.'],
        ['Understanding', 'Use a new text. Ask for a conclusion and a detail that supports it. Record who read it.']
      ];
      [1, 2].forEach(function (number) {
        var page = add(out, 'div', null, number === 2 ? 'rp-next-page' : '');
        if (number === 2) add(page, 'p', 'Packets · Reading 3.3 · Staff only · 2 of 3', 'rp-overline');
        add(page, 'h1', 'Independent judgment ' + number);
        add(page, 'p', 'Reader code __________   Reviewer code __________   Date __________');
        add(page, 'p', 'Use the same unfamiliar work for both reviewers. Score it separately before seeing any starter, plan or other rating. Keep the usual access arrangements. Use codes only.');
        add(page, 'p', 'Work sample ID __________   Language and response method ____________________');
        add(page, 'p', 'Access tools, help with the target and prior exposure ___________________________');
        targets.forEach(function (pair) {
          var group = add(page, 'section', null, 'rp-check-field');
          add(group, 'h2', pair[0]);
          add(group, 'p', pair[1]);
          add(group, 'p', 'Evidence', 'rp-write');
          add(group, 'p', 'Teach next', 'rp-write');
          add(group, 'p', 'Starting point     □ Bridge     □ Builder     □ Stretch     □ Other     □ Need more evidence');
        });
        add(page, 'p', 'Unresolved concern or alternate response to try', 'rp-write');
        note(page, 'Keep this page with staff. Finish both judgments before using page 3. A method of communication alone is never a reason to choose easier material.');
      });
      var page = add(out, 'div', null, 'rp-next-page');
      add(page, 'p', 'Packets · Reading 3.3 · Staff only · 3 of 3', 'rp-overline');
      add(page, 'h1', 'Compare the starting points');
      add(page, 'p', 'Reader code __________   Review date __________   Starter form and date __________');
      add(page, 'p', 'Open the starter only after both reviews. Copy each judgment before discussing it. For an incomplete, helped or earlier result, record “check again.” Keep disagreements visible.');
      targets.forEach(function (pair) {
        var group = add(page, 'section', null, 'rp-check-field');
        add(group, 'h2', pair[0]);
        add(group, 'p', 'Reviewer 1 __________   Reviewer 2 __________   Starter __________');
        add(group, 'p', 'Starter compared with new work     □ Lower     □ Similar     □ Higher     □ Cannot compare');
        add(group, 'p', 'Teaching choice and reason', 'rp-write');
        add(group, 'p', 'Unfamiliar follow-up task _______________________________   Due ____________');
      });
      add(page, 'h2', 'What needs another look?');
      add(page, 'p', 'Check for a missed need, prior teaching, an inaccessible format or a difference in language. If the evidence conflicts, try a different example before deciding. Never average the three levels.');
      add(page, 'p', 'Next action __________________________   Owner __________   Revisit __________');
      note(page, 'Keep with the school record. Use each confirmed choice in Plan. This comparison does not establish a grade level or reading diagnosis.');
    });
  }
  function printPilotDecision() {
    printCopy('Packets · Reading 3.3 · Staff planning record', function (out) {
      add(out, 'h1', 'One-class pilot decision');
      add(out, 'p', 'Class code _________   Dates __________ to __________   Teacher __________');
      add(out, 'p', 'IT contact __________   Backup __________   Fallback lesson ___________________');
      add(out, 'h2', 'Before the first lesson');
      add(out, 'p', 'Approved storage _______________________   Delete or review by ______________');
      add(out, 'p', 'Usual support and minutes ______________________   Access plan _____________');
      add(out, 'p', 'Independent measure ____________________   Dates ________   Scorer __________');
      add(out, 'p', '□ Two content reviews complete   □ Access checked   □ File restored   □ Paper ready');
      add(out, 'p', 'Rehearsals without help ____ of ____     Unresolved issues and action ____________');
      add(out, 'p', 'Local goals for returns ______   Follow-ups ______   Extra minutes ______');
      add(out, 'h2', 'Record the actual week');
      add(out, 'p', 'Count absences separately. Keep missing work in the assigned total. Include file recovery and preparation in administration time.');
      [1, 2, 3, 4].forEach(function (n) {
        add(out, 'p', 'Week ' + n + '     Returns ___ / ___     Follow-ups ___ / ___     Absent ___     Extra minutes ___', 'rp-week-field');
      });
      add(out, 'h2', 'Review with the school');
      add(out, 'p', 'Teaching minutes ____   Attendance ____ / ____   Extra support __________________');
      add(out, 'p', 'Access or language barriers, missing work and costs', 'rp-write');
      add(out, 'p', 'What new work showed and what remains uncertain', 'rp-write');
      add(out, 'p', '□ Pause   □ Revise and repeat   □ Discuss one more class     Review date __________');
      add(out, 'p', 'Action, owner and reason', 'rp-write');
      note(out, 'Pause affected work for a wrong answer key, lost work, disclosure or access barrier. A four-week rehearsal tests feasibility. Study reading outcomes separately.');
    });
  }
  function renderPilot() {
    var host = clear($('rp-pilot')), info = m.opsSummary(study);
    note(host, 'Use one teacher file for one class. These counts describe delivery and workload. Check reading transfer separately with unfamiliar material.');
    stats(host, [[info.received + '/' + info.expected, 'Your turn returns · ' + percent(info.returnRate)],
      [info.checked + '/' + info.due, 'Due checks reviewed · ' + percent(info.reviewRate)], [info.absent, 'Absent at application'],
      [info.pendingReview, 'Awaiting teacher review'], [info.acknowledged, 'Receipts confirmed'], [info.independent + '/' + info.attempted, 'Independent observations']]);
    note(host, amount(info.partial, 'unfinished application') + ' · ' + amount(info.missing, 'missing application') +
      ' · ' + amount(info.absent, 'absence') + '. These stay in the expected total.');
    var teaching = panel(host, 'Recorded small-group teaching');
    add(teaching, 'p', amount(info.lessons, 'lesson') + ' · ' + amount(info.teachingMinutes, 'minute') + ' · ' + amount(info.attendances, 'attendance'));
    note(teaching, 'One group session counts once for teaching time. A reader can attend several sessions. Enter administrative time separately.');
    add(teaching, 'p', amount(info.activeWeeks, 'week') + ' with recorded instruction or reviewed work from Starting sample or Your turn.', 'rp-soft');
    note(teaching, 'Count seven-day periods from the first activity. Multiple groups in a period count once. Scheduled lessons, paperwork and delayed checks alone do not add weeks.');
    if (study.plans.length) button(teaching, 'Review dated work by code', function () {
      navigate('groups'); $('rp-history').open = true; $('rp-history-code').focus();
    }, 'rp-pilot-history');
    var columns = add(host, 'div', null, 'rp-columns');
    var log = panel(columns, 'Readiness and workload');
    add(log, 'p', 'Rehearse with five staff, including an assistive technology user or specialist. Try a missing file, an interrupted response, keyboard navigation, magnification, a screen reader, no speech and a change of learner.');
    button(log, 'Print staff rehearsal', printRehearsal, 'rp-staff-print');
    note(log, 'Use a separate file for fictional work so it stays out of class totals.');
    var grid = add(log, 'div', null, 'rp-grid');
    function num(host, label, key, n) {
      var f = field(host, label, 'number', 'rp-ops-' + key, n);
      f.min = '0'; f.max = '10080'; f.step = '1'; return f;
    }
    num(grid, 'Staff who tried', 'rehearsals', study.ops.rehearsals);
    num(grid, 'Completed without coaching', 'withoutCoaching', study.ops.withoutCoaching);
    num(grid, 'Open critical issues', 'unresolved', study.ops.unresolved);
    var box = field(grid, ' Device and access rehearsal complete', 'checkbox', 'rp-access-test');
    box.checked = study.ops.accessTest; box.parentNode.prepend(box); box.parentNode.className = 'rp-check';
    add(log, 'h4', 'Extra administration in minutes');
    var mins = add(log, 'div', null, 'rp-grid');
    study.ops.admin.forEach(function (n, i) { num(mins, 'Week ' + (i + 1), 'w' + i, n); });
    button(actions(log), 'Update pilot record', function () {
      function val(id) { var n = $('rp-ops-' + id); return n.value === '' ? null : Number(n.value); }
      m.updateOps(study, { rehearsals: val('rehearsals'), withoutCoaching: val('withoutCoaching'), unresolved: val('unresolved'),
        accessTest: box.checked, admin: [0, 1, 2, 3].map(function (i) { return val('w' + i); }) });
      changed(); renderPilot(); show('Pilot record updated. Save the teacher file to keep it.', false, true);
    }, 'rp-update-ops', true);
    var side = add(columns, 'aside'), findings = panel(side, 'Proposed operating targets', 'rp-tint');
    add(findings, 'p', study.ops.unresolved ? 'Pause the affected task and offer a paper or teacher-led route.' :
      !info.rehearsed ? 'Complete the staff rehearsal and resolve access or lost-work issues before trying a class.' :
      !info.fourWeeks || info.activeWeeks < 4 ? 'Review at least four active weeks of lessons and classwork over 28 days or more before adding a class.' :
      info.readyForDiscussion ? 'The recorded operating targets are met. Review the work and costs with the school.' :
        'Review missing work, follow-ups and time before adding a class.');
    note(findings, 'Aim for 4 of 5 staff without coaching, 90% of expected work returned, 80% of due checks reviewed and no more than 10 extra minutes in week four.');
    note(findings, 'A due check counts when all four observations are recorded on fresh material after the independent task and on or after the due date. Supported work counts as observed. Absences remain in the denominator. Confirm and review each completed application before expanding.');
    button(findings, 'Save aggregate counts', function () {
      save('Reading-pilot-counts-' + m.today() + '.json', JSON.stringify({ kind: 'reading-pilot-counts/1', date: m.today(),
        scope: 'Operational rehearsal and workload only', totals: info, staff: study.ops }, null, 2));
    });
    var methods = panel(side, 'Check transfer');
    note(methods, 'Compare the suggested starts with an independent teacher judgment. Double-score a sample, record access needs and compare with usual support before making a growth claim.');
    note(methods, 'Use two separate ratings of the same unfamiliar work before looking at the starter. These blank sheets leave names and scores off the page.');
    var sheets = actions(methods);
    button(sheets, 'Print starting-point comparison', printStartingCheck, 'rp-starting-print');
    button(sheets, 'Print pilot decision record', printPilotDecision, 'rp-decision-print');
    link(methods, 'Open the local study tools', 'packets-rti.html');
    staffReview(host);
    var estimate = panel(host, 'First-year cost comparison');
    note(estimate, 'Illustrative inputs in USD. Staff time is an opportunity cost. Substitute your own numbers for a comparison with equal coverage and support.');
    var inputs = add(estimate, 'div', null, 'rp-grid');
    var fields = [
      ['Teachers', 6], ['School weeks', 36], ['Teacher cost per hour', 45], ['IT cost per hour', 50],
      ['Packets minutes per teacher each week', 15], ['Other option minutes per teacher each week', 5],
      ['Packets training hours per teacher', 2], ['Other training hours per teacher', 2],
      ['Packets IT hours', 6], ['Other IT hours', 2], ['Packets other cash costs', 180], ['Other cash costs excluding license', 0],
      ['Other annual license quote, if known', null]
    ].map(function (pair, i) {
      var f = field(inputs, pair[0], 'number', 'rp-cost-' + i, pair[1]); f.min = '0'; f.step = 'any'; return f;
    });
    var output = add(estimate, 'p', null, 'rp-soft');
    function recalc() {
      var v = fields.map(function (f) { return f.value === '' ? null : Number(f.value); });
      var asMoney = function (n) { return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' }); };
      if (!v.every(function (n, i) { return (n == null && i === 12) || (Number.isFinite(n) && n >= 0); })) {
        output.textContent = 'Fill each cost except the optional quote with a nonnegative number.'; return;
      }
      var cost = function (i) { return v[10 + i] + v[8 + i] * v[3] + (v[4 + i] * v[1] / 60 + v[6 + i]) * v[0] * v[2]; };
      var a = cost(0), b = cost(1);
      output.textContent = 'Packets ' + asMoney(a) + ' · Other option ' + asMoney(b + (v[12] || 0)) +
        (v[12] == null ? ' before licensing. ' : ' including your quote. ') +
        (a >= b ? 'An annual fee of ' + asMoney(a - b) + ' would make the totals equal.' :
          'Packets costs less at these inputs even if the other license is free.');
    }
    fields.forEach(function (f) { f.oninput = recalc; }); recalc();
    note(estimate, 'This scratch calculation resets when you leave Pilot. It is excluded from the teacher file and aggregate download.');
  }

  function replaceStudy(next) {
    generation++; sourceClear(); importLog = []; study = next;
    $('rp-a').disabled = $('rp-b').disabled = false;
    dirty = false; phase = 'apply'; sharePhase = 'apply'; reviewing = '';
    ['rp-teach', 'rp-returns', 'rp-groups', 'rp-pilot', 'rp-print'].forEach(function (id) { clear($(id)); });
    resetDraft();
    navigate(study.plans.length ? 'returns' : 'build');
  }
  function init() {
    ensureSrStatus();
    var headActions = d.querySelector('.rp-heading .rp-actions');
    if (headActions && !$('rp-cvd-toggle')) {
      var cvdBtn = el('button', cvdOn ? 'Colorblind palette: On' : 'Colorblind palette');
      cvdBtn.type = 'button';
      cvdBtn.id = 'rp-cvd-toggle';
      cvdBtn.setAttribute('data-cvd-toggle', '1');
      cvdBtn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      cvdBtn.addEventListener('click', toggleCvdPalette);
      headActions.appendChild(cvdBtn);
      wireRovingBar(headActions, 'button');
    }
    if ($('rp-nav')) wireRovingBar($('rp-nav'), 'button[data-panel]');
    var weeks = {}, topics = {};
    for (var i = 1; i <= 12; i++) weeks[i] = 'Week ' + i;
    c.topics.forEach(function (v, j) { topics[j + 1] = v; });
    populate($('rp-set'), topics, '1'); populate($('rp-week'), weeks, '1');
    c.strands.forEach(function (k, i) {
      var group = add($('rp-levels'), 'fieldset', null, 'rp-' + colors[i]);
      group.setAttribute('data-cvd-cue', 'strand-' + k);
      add(group, 'legend', c.labels[k]);
      var row = add(group, 'div', null, 'rp-grid');
      var options = mapLabels(Object.keys(c.skillNames[k]), function (level) { return c.levels[level] + ' · ' + c.skillNames[k][level]; });
      var level = choose(row, 'Target', 'rp-level-' + k, Object.assign({ '': 'Choose a target' }, options));
      level.required = true;
      choose(row, 'Reason', 'rp-why-' + k, Object.assign({ '': 'Choose evidence' }, m.REASONS)).required = true;
    });
    resetDraft(); sync();
    $('rp-form').addEventListener('change', function (e) {
      if (e.target.id === 'rp-start' && e.target.value) $('rp-due').value = m.plusDays(e.target.value, 7);
      if (nextLesson && /^rp-(?:start$|due$|level-|why-)/.test(e.target.id)) {
        var open = $('rp-next-lesson').querySelector('details').open;
        showLesson(nextLesson, false);
        $('rp-next-lesson').querySelector('details').open = open;
      }
      safely(preview);
    });
    localAction($('rp-form'), $('rp-create'), function () {
      var plan = m.addGroup(study, readOptions());
      changed(); sourceClear(); reviewing = ''; sharePhase = 'apply'; phase = 'apply';
      resetDraft(); navigate('teach');
      show('Plan created for ' + plan.group + '. Save the teacher file before sharing learner copies.');
    });
    $('rp-demo').onclick = function () {
      if (($('rp-codes').value || $('rp-group').value) && !w.confirm('Replace the current draft fields with the fictional example?')) return;
      $('rp-group').value = 'RIVER7'; $('rp-codes').value = 'K2, K7, K9';
      $('rp-week').value = '1'; $('rp-band').value = 'ms'; $('rp-set').value = '1';
      c.strands.forEach(function (k, i) {
        $('rp-level-' + k).value = ['bridge', 'builder', 'advanced'][i];
        $('rp-why-' + k).value = ['review', 'work', 'challenge'][i];
      });
      preview(); show('Fictional group filled. Review the three goals, then create the plan.', false, true);
    };
    $('rp-a').onclick = function () { safely(function () { return starter('A'); }); };
    $('rp-b').onclick = function () { safely(function () { return starter('B'); }); };
    $('rp-source').onchange = function () {
      var f = this.files && this.files[0]; if (f) safely(function () { return sourcePreview(f); });
    };
    $('rp-clear-source').onclick = sourceClear;
    d.querySelectorAll('[data-panel]').forEach(function (b) { b.onclick = function () { safely(function () { navigate(b.dataset.panel); }); }; });
    $('rp-switch').onchange = function () {
      study.active = this.value; reviewing = ''; sharePhase = 'apply'; phase = 'apply';
      navigate(page === 'build' ? 'teach' : page);
    };
    $('rp-save').onclick = function () {
      safely(function () {
        var encoded = JSON.stringify(study);
        m.restore(JSON.parse(encoded));
        save('Teacher-reading-plans-' + m.today() + '.json', encoded);
        dirty = false; sync(); $('rp-unsaved').textContent = 'Backup requested · check Downloads';
      });
    };
    var openRequest = 0;
    $('rp-open').onclick = function () { $('rp-open-file').click(); };
    $('rp-open-file').onchange = function () {
      var f = this.files && this.files[0]; this.value = '';
      if (!f) return;
      var gen = generation, request = ++openRequest;
      safely(async function () {
        var text;
        try {
          text = await readFile(f, 30000000);
        } catch (e) {
          if (gen !== generation || request !== openRequest) return;
          throw e;
        }
        if (gen !== generation || request !== openRequest) return;
        var next = m.restore(parsed(text));
        var draft = $('rp-group').value.trim() || $('rp-codes').value.trim();
        if ((dirty || study.plans.length || draft) &&
            !w.confirm('Replace this workspace with the selected backup? This clears the current draft and any unsaved changes.')) return;
        replaceStudy(next);
        show('Teacher file opened. Review the selected group before importing work.', false, true);
      });
    };
    $('rp-clear').onclick = function () {
      if (!w.confirm('Clear all groups and observations in this tab? Save the teacher file first. Downloads will stay on disk.')) return;
      replaceStudy(m.emptyStudy()); show('Workspace cleared. Remove downloaded copies according to school policy.', false, true);
    };
    d.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var k = String(ev.key || '');
      if (k === 'Escape') {
        var nextBox = $('rp-next-lesson');
        if (nextBox && !nextBox.hidden) {
          ev.preventDefault();
          hideLesson();
          announce('Closed guided lesson panel.');
          return;
        }
        var activeSection = d.querySelector('[data-view]:not([hidden])');
        var openFold = (activeSection && activeSection.querySelector('details[open]')) || d.querySelector('main details[open]');
        if (openFold) {
          ev.preventDefault();
          openFold.open = false;
          var sum = openFold.querySelector('summary');
          if (sum && typeof sum.focus === 'function') { try { sum.focus(); } catch (_) {} }
          announce('Closed details panel.');
          return;
        }
        return;
      }
      var tgt = ev.target;
      var tag = tgt && tgt.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      if (k.toLowerCase() === 'c') {
        ev.preventDefault();
        toggleCvdPalette();
      }
    });
    w.AlloPacketReadingPlanA11y = {
      toggleCvdPalette: toggleCvdPalette,
      prefersReducedMotion: prefersReducedMotion,
      scrollIntoViewRespectingMotion: scrollIntoViewRespectingMotion,
      announce: announce
    };
    w.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
    w.addEventListener('pageshow', function (e) { if (e.persisted) replaceStudy(m.emptyStudy()); });
    var requested = w.location.hash.slice(1);
    if (['build', 'teach', 'returns', 'groups', 'pilot'].includes(requested)) navigate(requested);
    else { navigate('build', true); return requestedLesson(requested); }
  }
  safely(init);
})(window);

