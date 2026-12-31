(function (w, doc) {
  'use strict';
  const kit = w.AlloPacketClass, build = w.AlloPacketClassBuild, service = w.AlloPacketClassMailbox;
  const levels = w.AlloPacketClassLevels;
  const returns = w.AlloPacketClassReturns;

  // On-demand local script loader (strict CSP 'self' allowlist; supports http/https/file).
  const OPTIONAL_CLASS_LOADS = Object.create(null);
  const OPTIONAL_CLASS_SCRIPTS = {
    'packets_results_reader.js': () => w.AlloPacketResults || null,
    'packet_vocab_builder.js': () => w.AlloPacketVocab || null
  };
  function ensureClassOptionalScript(file) {
    const getter = Object.prototype.hasOwnProperty.call(OPTIONAL_CLASS_SCRIPTS, file) ? OPTIONAL_CLASS_SCRIPTS[file] : null;
    if (!getter) return Promise.resolve(null);
    const ready = getter();
    if (ready) return Promise.resolve(ready);
    if (!doc || !doc.head) return Promise.resolve(null);
    if (!OPTIONAL_CLASS_LOADS[file]) {
      OPTIONAL_CLASS_LOADS[file] = new Promise(resolve => {
        let settled = false;
        const sc = doc.createElement('script');
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          sc.onload = sc.onerror = null;
          sc.remove();
          const val = getter();
          if (!val) delete OPTIONAL_CLASS_LOADS[file];
          resolve(val || null);
        };
        const timer = setTimeout(finish, 12000);
        sc.src = file;
        sc.onload = sc.onerror = finish;
        try { doc.head.appendChild(sc); } catch (_) { finish(); }
      });
    }
    return OPTIONAL_CLASS_LOADS[file];
  }
  const studioHelpers = () => (w && w.AlloPacketStudioHelpers) ? w.AlloPacketStudioHelpers : null;
  const safeJsonReviver = (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
  const parseJsonSafe = (raw, fallback = null) => {
    const sh = studioHelpers();
    if (sh && typeof sh.safeJsonParse === 'function') return sh.safeJsonParse(raw, { fallback });
    if (typeof raw !== 'string' || !raw) return fallback;
    try { return JSON.parse(raw, safeJsonReviver); } catch (_) { return fallback; }
  };
  const fileWithinLimit = (file, maxBytes) => {
    const sh = studioHelpers();
    if (sh && typeof sh.isFileWithinLimit === 'function') return sh.isFileWithinLimit(file, maxBytes);
    return !!(file && typeof file.size === 'number' && Number.isFinite(file.size) && file.size >= 0 && file.size <= maxBytes);
  };
  const readStorage = (key, fallback = '') => {
    const sh = studioHelpers();
    if (sh && typeof sh.readStorageItem === 'function') return sh.readStorageItem(w, key, fallback);
    try {
      const v = w.localStorage.getItem(key);
      return v == null ? fallback : v;
    } catch (_) { return fallback; }
  };
  const $ = id => doc.getElementById(id);
  const show = (id, on) => { $(id).hidden = !on; };
  const say = (id, text) => { $(id).textContent = text; };
  function ensureSrStatus() {
    let node = $('class-sr-status');
    if (!node && doc && doc.body) {
      node = doc.createElement('div');
      node.id = 'class-sr-status';
      node.className = 'sr-only';
      ($('main') || doc.body).appendChild(node);
    }
    if (node) {
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    const notice = $('notice');
    if (notice) {
      notice.setAttribute('role', 'status');
      notice.setAttribute('aria-live', 'polite');
      notice.setAttribute('aria-atomic', 'true');
    }
    return node;
  }
  function announce(msg) {
    const sr = ensureSrStatus();
    if (sr) sr.textContent = String(msg == null ? '' : msg);
  }
  function prefersReducedMotion() {
    try { return !!(w && w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) { return false; }
  }
  function safeScrollIntoView(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    const merged = Object.assign({ block: 'nearest' }, opts || {});
    if (prefersReducedMotion()) merged.behavior = 'auto';
    try { node.scrollIntoView(merged); } catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }
  let cvdOn = !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  function applyCvdPalette(on) {
    cvdOn = !!on;
    if (doc && doc.documentElement) {
      if (cvdOn) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    const btn = $('class-cvd-toggle');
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
    if (!container || container.getAttribute('data-class-roving') === '1') return;
    container.setAttribute('data-class-roving', '1');
    container.addEventListener('keydown', ev => {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      const k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      const list = Array.from(container.querySelectorAll(selector)).filter(n => !n.hidden && !n.disabled && !(n.closest && n.closest('[hidden]')));
      if (list.length < 2) return;
      let idx = list.indexOf(doc.activeElement);
      if (idx < 0 && ev.target) idx = list.indexOf(ev.target);
      if (idx < 0) return;
      ev.preventDefault();
      const next = k === 'Home' ? 0 : k === 'End' ? list.length - 1 : (idx + (k === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
      if (list[next] && typeof list[next].focus === 'function') list[next].focus();
    });
  }
  const pages = ['class', 'materials', 'review', 'share-panel', 'dashboard', 'progress'];
  let sampleClass = false, startingWithNames = false;
  const previews = [];
  let group, variants = [], page = 'class', busy = false, requiresReview = false;
  let pendingTitle;
  let client, tracking, reopening = false, liteDirectFromClass = false, remaining = [], timer, polling, lastCheck = 0, liteClassRoster = null;
  let downloadedReturns = 0;
  let prepared, filePlan, fileFrom, lastReviewData;
  const links = new Map(), submissions = new Map(), latest = new Map(), closed = new Set();
  const many = (n, one, more) => n + ' ' + (n === 1 ? one : more || one + 's');
  function foldCodeSearch(raw) {
    let s = String(raw || '').trim().toLowerCase();
    if (!s) return '';
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F\u0670\u0640]/g, '').normalize('NFC'); }
    catch (_) { s = s.replace(/[\u064B-\u065F\u0670\u0640]/g, ''); }
    return s.replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/\u0649/g, '\u064a');
  }
  function add(parent, tag, text, name) {
    const el = doc.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (name) el.className = name;
    parent.appendChild(el);
    return el;
  }
  function button(parent, text, action) {
    const el = add(parent, 'button', text, 'btn');
    el.type = 'button';
    el.onclick = action;
    return el;
  }
  function fill(el, choices) {
    Object.entries(choices).forEach(([k, v]) => el.add(new Option(v, k)));
  }
  function focuses(el) {
    for (const [label, keys] of [
      ['Phonological awareness', ['rhyming', 'syllable_counting']],
      ['Phonemic awareness', ['isolation', 'blending', 'segmentation']],
      ['Phonics and reading', ['missing_letter', 'vocab_meaning', 'read_along']],
      ['Mathematics', ['math_ccc', 'math_rehearsal', 'math_comp_practice', 'missing_number', 'math_visual_routine', 'math_secondary']],
      ['Visual math manipulatives', ['manip_base_ten', 'manip_fraction_bars', 'manip_number_line', 'manip_balance_scale', 'manip_clock', 'manip_area_model']]
    ]) {
      const group = add(el, 'optgroup');
      group.label = label;
      for (const key of keys) group.appendChild(new Option(kit.focus[key], key));
    }
  }
  function problem(text) {
    say('problem', text);
    if (text) $('problem').focus();
  }
  function go(name) {
    problem('');
    say('notice', '');
    page = name;
    pages.forEach(id => show(id, name === id));
    if ($('class-script-panel')) {
      show('class-script-panel', false);
      doc.body.classList.remove('class-script-open');
    }
    drafts.visit(name);
    show('resume', name === 'class' && !group);
    const making = name !== 'dashboard' && name !== 'progress';
    if (!making && !w.AlloPacketResults) ensureClassOptionalScript('packets_results_reader.js');
    show('local', name === 'class' || name === 'share-panel');
    doc.querySelector('.steps').hidden = !making;
    doc.querySelector('.class-head p').hidden = name !== 'class' || !!group;
    const step = Math.min(3, pages.indexOf(name));
    doc.querySelectorAll('.steps li').forEach((li, i) => {
      if (i === step) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
      li.classList.toggle('done', i < step);
      li.setAttribute('data-cvd-cue', i === step ? 'step-active' : i < step ? 'step-done' : 'step-pending');
      const btn = li.querySelector('.step-btn');
      if (btn) {
        btn.disabled = !(i < step);
        btn.setAttribute('data-cvd-cue', i === step ? 'step-active' : i < step ? 'step-done' : 'step-pending');
      }
    });
    const title = $(name).querySelector('h2');
    // A file picker can replace the contents of the same busy panel. Wait
    // for the task to release it before returning keyboard focus inside.
    if ($(name).inert) pendingTitle = title;
    else title.focus({ preventScroll: true });
    safeScrollIntoView(title, { block: 'nearest' });
    if (title && title.textContent) announce('Opened ' + title.textContent.trim() + '.');
  }
  async function task(job) {
    if (busy) return;
    busy = true;
    problem('');
    const locked = $(page), trigger = doc.activeElement;
    locked.inert = true;
    try { await job(); }
    catch (e) { problem(e.message || 'Something went wrong. Try again.'); }
    finally {
      busy = false;
      locked.inert = false;
      say('notice', '');
      const next = pendingTitle || trigger;
      pendingTitle = null;
      if ($(page) === locked && locked.contains(next) && (doc.activeElement === trigger || doc.activeElement === doc.body))
        next.focus({preventScroll:true});
    }
  }
  function save(name, contents, type) {
    const mime = type || 'application/json';
    const sh = studioHelpers();
    if (sh && typeof sh.downloadBlob === 'function' && w && w.URL && typeof w.URL.createObjectURL === 'function') {
      sh.downloadBlob(doc, w, name, contents, mime, { revokeMs: 30000 });
      announce('Saved ' + name + '.');
      return;
    }
    const blob = contents instanceof Blob ? contents : new Blob([contents], { type: mime });
    const href = URL.createObjectURL(blob), a = doc.createElement('a');
    a.download = name;
    a.href = href;
    let ok = false;
    try {
      doc.body.appendChild(a);
      a.click();
      ok = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(() => { try { URL.revokeObjectURL(href); } catch (_) {} }, ok ? 30000 : 0);
    }
    if (ok) announce('Saved ' + name + '.');
  }
  function openFile(source, handle) {
    const el = $(source);
    el.onchange = () => {
      const file = el.files[0];
      el.value = '';
      if (!file) return;
      task(async () => {
        if (typeof file.size === 'number' && !fileWithinLimit(file, 65536)) throw Error('Choose the small teacher file with up to 40 students.');
        handle(await file.text());
      });
    };
    el.click();
  }
  function brief(p) {
    const tools = Object.keys(kit.supports).filter(k => p[k]).map(k => kit.supports[k]);
    return [kit.focus[p.focus], kit.difficulty[levels.effective(p.focus, p.difficulty)],
      p.focus === 'read_along' ? 'Full passage' : 'Up to ' + p.count, kit.language[p.language], ...tools].filter(Boolean).join(' · ');
  }
  function levelOptions(el, focus, chosen, inherited, scope = 'Class') {
    const ids = levels.levels(focus);
    el.replaceChildren();
    el.parentElement.hidden = !ids.length;
    if (!ids.length) return;
    if (inherited) el.add(new Option(scope + ' · ' + kit.difficulty[levels.effective(focus, inherited.difficulty)], ''));
    for (const id of ids) el.add(new Option(kit.difficulty[id], id));
    el.value = !chosen && inherited ? '' : levels.effective(focus, chosen);
  }
  function fields(parent, target, inherited, change, scope = 'Class') {
    const grid = add(parent, 'div', undefined, 'setting-grid');
    const current = k => target[k] ?? (inherited || kit.defaults)[k];
    function one(key, title, opts, section) {
      const field = add(section, 'label', title), el = add(field, 'select');
      el.dataset.setting = key;
      const bool = key in kit.supports;
      const text = val => bool ? (val ? 'On' : 'Off') : opts[val];
      if (inherited) el.add(new Option(scope + ' · ' + text(inherited[key]), ''));
      if (key === 'focus') focuses(el);
      else fill(el, opts);
      el.value = key in target ? String(target[key]) : inherited ? '' : String(kit.defaults[key]);
      el.onchange = () => {
        if (el.value === '') delete target[key];
        else target[key] = bool ? el.value === 'true' : el.value;
        if (key === 'focus' || key === 'difficulty') adapt();
        change();
      };
      return el;
    }
    const first = parent.id === 'common' && startingWithNames;
    const prompt = first && group.students.length === 1 ? 'What will this student practice?' : 'What will most students practice?';
    const activity = one('focus', first ? prompt : 'Practice', kit.focus, first ? $('first-practice') : grid);
    if (first) activity.setAttribute('aria-describedby','default-summary');
    const difficulty = one('difficulty', 'Difficulty (choices / support)', kit.difficulty, grid);
    const hint = add(grid, 'p', '', 'small level-hint');
    hint.setAttribute('role', 'status');
    const stageField = add(grid, 'label', 'Word stage (phonics content)'), stageSel = add(stageField, 'select');
    stageSel.dataset.setting = 'wordStage';
    if (inherited) {
      const inhStage = inherited.wordStage || '';
      stageSel.add(new Option(scope + ' · ' + ((kit.wordStage && kit.wordStage[inhStage]) || 'Any stage'), '__inherit__'));
    }
    fill(stageSel, kit.wordStage || { '': 'Any stage (teacher list)' });
    stageSel.value = 'wordStage' in target ? String(target.wordStage || '') : inherited ? '__inherit__' : '';
    stageSel.onchange = () => {
      if (stageSel.value === '__inherit__' || stageSel.value === '') delete target.wordStage;
      else target.wordStage = stageSel.value;
      change();
    };
    const phonicsFocuses = new Set(['isolation', 'blending', 'segmentation', 'rhyming', 'syllable_counting', 'missing_letter', 'mapping', 'spelling_bee']);
    const cap = add(grid, 'label', 'Item limit (1–40)'), count = add(cap, 'input');
    count.dataset.setting = 'count';
    count.type = 'number'; count.min = 1; count.max = 40;
    if (inherited) count.placeholder = scope + ' · ' + inherited.count;
    count.value = target.count ?? (inherited ? '' : kit.defaults.count);
    count.onchange = () => {
      if (!count.checkValidity()) {
        count.value = target.count ?? (inherited ? '' : kit.defaults.count);
        return problem('Use a whole number from 1 to 40. The previous limit is still in place.');
      }
      problem('');
      if (!count.value) {
        delete target.count;
        if (!inherited) count.value = kit.defaults.count;
      } else target.count = Number(count.value);
      change();
    };
    function adapt() {
      const focus = current('focus');
      cap.hidden = focus === 'read_along';
      stageField.hidden = !phonicsFocuses.has(focus);
      levelOptions(difficulty, focus, target.difficulty, inherited, scope);
      hint.textContent = levels.describe(focus, current('difficulty'));
    }
    adapt();
    if (scope === 'Class') {
      one('language', 'Offer home-language help', kit.language, grid);
      add(parent, 'p', 'Students can switch written help back to English. Audio stays in the lesson language.', 'small');
    }
    const panel = add(parent, 'details');
    add(panel, 'summary', scope === 'Lesson' ? 'Language and reading supports' : 'Reading supports');
    const supports = add(panel, 'div', undefined, 'setting-grid');
    if (scope === 'Lesson') one('language', 'Offer home-language help', kit.language, supports);
    Object.entries(kit.supports).forEach(([k, name]) => one(k, name, { false: 'Off', true: 'On' }, supports));
    add(panel, 'p', 'Students can adjust these tools while practicing.', 'small');
  }
  function listStudents() {
    const host = $('individuals');
    host.replaceChildren();
    const rows = [];
    let visible = 8, matches = [];
    show('find-box', group.students.length > 7);
    function filter() {
      const match = foldCodeSearch($('find').value);
      matches = rows.filter(r => foldCodeSearch(r.code).includes(match));
      const first = new Set(matches.slice(0,visible));
      for (const r of rows) {
        r.row.hidden = !first.has(r);
        if (r.row.hidden) r.row.open = false;
        if (r.next) r.next.hidden = matches.indexOf(r) === matches.length - 1;
      }
      say('find-count', !matches.length ? 'No matching code name.' :
        match || rows.length > 8 ? 'Showing ' + Math.min(matches.length,visible) + ' of ' + many(matches.length,'student') : '');
      show('find-more', matches.length > visible);
      show('find-clear', !!match);
    }
    $('find').oninput = () => { visible = 8; filter(); };
    $('find').onkeydown = ev => {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape' && $('find').value) {
        ev.preventDefault();
        $('find').value = '';
        $('find').oninput();
      }
    };
    $('find-clear').onclick = () => {
      $('find').value = '';
      $('find').oninput();
      $('find').focus();
    };
    $('find-more').onclick = () => {
      const first = matches[visible];
      visible += 8;
      filter();
      first?.label.focus();
    };
    const base = { ...kit.defaults, ...group.defaults };
    for (const student of group.students) {
      const row = add(host, 'details'), label = add(row, 'summary');
      row.setAttribute('name','student-editor');
      row.setAttribute('data-cvd-cue', Object.keys(student.profile || {}).length ? 'student-custom' : 'student-default');
      const r = { code:student.code, row, label };
      rows.push(r);
      add(label, 'strong', student.code);
      const info = add(label, 'span', '', 'small');
      const update = () => {
        info.textContent = brief(kit.resolve(group, student));
        row.setAttribute('data-cvd-cue', Object.keys(student.profile || {}).length ? 'student-custom' : 'student-default');
        refreshRoll();
      };
      info.textContent = brief(kit.resolve(group, student));
      row.ontoggle = () => {
        if (!row.open || !row.isConnected) return;
        if (label.getBoundingClientRect().top < 0) safeScrollIntoView(label, { block: 'start' });
        if (row.childElementCount > 1) return;
        fields(row, student.profile, base, update);
        const tools = add(row, 'div', '', 'class-tools');
        r.next = button(tools, 'Next student', () => {
          const i = matches.indexOf(r) + 1, next = matches[i];
          if (!next) return;
          if (i >= visible) { visible += 8; filter(); }
          row.open = false;
          next.row.open = true;
          next.label.focus({preventScroll:true});
          safeScrollIntoView(next.label, { block: 'start' });
        });
        r.next.hidden = matches.indexOf(r) === matches.length - 1;
        button(tools, 'Done', () => {
          row.open = false;
          $('personal').open = false;
          $('personal').querySelector('summary').focus();
        }).className = 'bare';
      };
    }
    filter();
  }
  for (const panel of doc.querySelectorAll('details[name="class-settings"]')) panel.ontoggle = () => {
    if (panel.open && panel.getBoundingClientRect().top < 0) safeScrollIntoView(panel, { block: 'start' });
  };
  function refreshRoll() {
    const plans = kit.plan(group);
    say('class-title', sampleClass ? 'Sample class' : 'Your class');
    show('sample-start', sampleClass);
    if (startingWithNames) {
      const p = { ...kit.defaults, ...group.defaults };
      const level = levels.effective(p.focus,p.difficulty);
      say('default-summary', [level && kit.difficulty[level], p.focus !== 'read_along' && 'Up to ' + many(p.count,'item'),
        p.language === 'en' ? 'English directions' : kit.language[p.language] + ' help'].filter(Boolean).join(' · '));
    }
    const pending = [];
    for (const student of group.students) {
      const c = kit.checkInFor(student, kit.resolve(group, student));
      if (c && !c.reviewed) pending.push(c);
    }
    say('roll', many(group.students.length, 'student') + ' · ' + many(plans.length, 'practice version') +
      (pending.length ? ' · ' + many(pending.length, 'follow-up') : ''));
    show('class-totals-option', !sampleClass && pending.some(c => c.totals));
    edits.update();
  }
  function clearVersions() {
    prepared = null;
    for (const url of previews.splice(0)) URL.revokeObjectURL(url);
    $('versions').replaceChildren();
    $('checks').replaceChildren();
    $('one-code').replaceChildren();
    $('zip-options').replaceChildren();
    $('zip-groups').open = false;
    $('download').onclick = null;
    if ($('class-di-script')) { $('class-di-script').hidden = true; $('class-di-script').onclick = null; }
    if ($('class-copy-overview')) {
      $('class-copy-overview').hidden = true;
      $('class-copy-overview').textContent = 'Copy lesson overview';
      $('class-copy-overview').onclick = null;
    }
    if ($('class-overview-status')) { $('class-overview-status').textContent = ''; $('class-overview-status').hidden = true; }
    if ($('class-overview-box')) { $('class-overview-box').replaceChildren(); $('class-overview-box').hidden = true; }
    if ($('class-teach-sounds')) { $('class-teach-sounds').hidden = true; $('class-teach-sounds').href = 'packets-make.html#teach=words'; }
    if ($('class-script-panel')) {
      show('class-script-panel', false);
      doc.body.classList.remove('class-script-open');
      if ($('class-script-body')) $('class-script-body').replaceChildren();
    }
    $('version-find').value = '';
    say('recipient-names', '');
    say('not-included', '');
    variants = [];
  }
  function rebuildSettings() {
    $('common').replaceChildren();
    $('first-practice').replaceChildren();
    show('first-practice',startingWithNames);
    show('default-summary',startingWithNames);
    fields($('common'), group.defaults, null, () => { refreshRoll(); listStudents(); });
    listStudents();
    refreshRoll();
    refreshKioskLauncher();
  }
  function getPathwayRoster(domain) {
    if (!group || !Array.isArray(group.students)) return [];
    const isMath = domain === 'math';
    const key = isMath ? 'mathStep' : 'readingStep';
    const max = isMath ? 20 : 16;
    const domSel = $('kiosk-domain');
    const domMode = (domSel && domSel.value) || 'reading';
    const defSel = (domMode === 'both' && isMath) ? $('kiosk-default-math-step') : $('kiosk-default-step');
    let fallbackStep = (group.defaults && group.defaults[key] !== undefined) ? group.defaults[key] : 'place';
    const appliesDefSel = domMode === 'both' || domMode === (isMath ? 'math' : 'reading');
    if (fallbackStep === 'place' && appliesDefSel && defSel && defSel.value && defSel.value !== 'place') {
      const n = Number(defSel.value);
      if (Number.isInteger(n) && n >= 1 && n <= max) fallbackStep = n;
    }
    return group.students.map(student => {
      const raw = (student && student[key] !== undefined)
        ? student[key]
        : (student && student.profile && student.profile[key] !== undefined ? student.profile[key] : fallbackStep);
      const step = (raw === 'place' || raw === '' || raw === undefined || raw === null)
        ? 'place'
        : (Number.isInteger(Number(raw)) && Number(raw) >= 1 && Number(raw) <= max ? Number(raw) : 'place');
      return { code: student.code, step };
    });
  }
  w.AlloPacketClassActiveCodes = () => (group && Array.isArray(group.students)) ? group.students.map(s => s.code) : [];
  w.AlloPacketClassPathwayRoster = domain => getPathwayRoster(domain);
  function formatStepLabel(val) {
    return val === 'place' || !val ? 'Quick Placement (Day 1)' : ('Step ' + val);
  }
  function populateStepSelect(sel, max, inheritLabel) {
    if (!sel) return;
    sel.replaceChildren();
    if (inheritLabel) sel.add(new Option(inheritLabel, ''));
    sel.add(new Option('Quick Placement on Day 1 (auto-place)', 'place'));
    for (let s = 1; s <= max; s++) sel.add(new Option('Step ' + s, String(s)));
  }
  function activeLiteRoom() {
    const lite = w.AlloPacketMailboxLiteTurnIn;
    return (lite && typeof lite.getActiveTeacherSession === 'function') ? lite.getActiveTeacherSession() : null;
  }
  function setKioskAnchorLabel(linkEl, labelText) {
    if (!linkEl) return;
    const sr = doc.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = '(opens in a new tab)';
    linkEl.replaceChildren(doc.createTextNode(labelText + ' '), sr);
  }
  function buildLauncherKioskUrl(domainOverride) {
    const rawDom = domainOverride || (($('kiosk-domain') && $('kiosk-domain').value) || 'reading');
    const domain = rawDom === 'math' ? 'math' : 'reading';
    const targetPage = domain === 'math' ? 'packets-math-pathway.html' : 'packets-pathway.html';
    const roster = getPathwayRoster(domain);
    const lite = w.AlloPacketMailboxLiteTurnIn;
    const session = activeLiteRoom();
    const attach = !!(session && $('kiosk-attach-lite') && $('kiosk-attach-lite').checked);
    if (attach && lite && typeof lite.buildClassKioskTurnInUrl === 'function') {
      return { url: lite.buildClassKioskTurnInUrl(targetPage, session, roster), roster, domain, attachedRoom: session.code };
    }
    if (lite && typeof lite.buildOfflineClassKioskUrl === 'function') {
      return { url: lite.buildOfflineClassKioskUrl(targetPage, roster), roster, domain, attachedRoom: '' };
    }
    const param = domain === 'math' ? 'kiosk' : 'roster';
    const encoded = roster.map(r => encodeURIComponent(r.code) + ':' + r.step).join(',');
    const url = new URL(targetPage, location.href);
    url.hash = encoded ? ('zen=1&' + param + '=' + encoded) : 'zen=1';
    return { url: url.href, roster, domain, attachedRoom: '' };
  }
  function refreshKioskLauncher() {
    if (!$('pathway-kiosk-launcher') || !group) return;
    const mode = ($('kiosk-domain') && $('kiosk-domain').value) || 'reading';
    const isDual = mode === 'both';
    const isMath = mode === 'math';
    const defReadVal = (group.defaults && group.defaults.readingStep !== undefined) ? String(group.defaults.readingStep) : 'place';
    const defMathVal = (group.defaults && group.defaults.mathStep !== undefined) ? String(group.defaults.mathStep) : 'place';
    const defSel = $('kiosk-default-step');
    const defMathSel = $('kiosk-default-math-step');
    if ($('kiosk-default-step-text')) {
      $('kiosk-default-step-text').textContent = isDual ? 'Default Reading start for this class' : 'Default start for this class';
    }
    if ($('kiosk-default-math-step-wrap')) $('kiosk-default-math-step-wrap').hidden = !isDual;
    if (defSel) {
      populateStepSelect(defSel, isMath ? 20 : 16, '');
      defSel.value = isMath ? defMathVal : defReadVal;
    }
    if (isDual && defMathSel) {
      populateStepSelect(defMathSel, 20, '');
      defMathSel.value = defMathVal;
    }
    const host = $('kiosk-student-steps');
    let overrides = 0;
    if (host) {
      host.replaceChildren();
      for (const student of group.students) {
        if (isDual) {
          const ownR = student.readingStep !== undefined
            ? String(student.readingStep)
            : (student.profile && student.profile.readingStep !== undefined ? String(student.profile.readingStep) : '');
          const ownM = student.mathStep !== undefined
            ? String(student.mathStep)
            : (student.profile && student.profile.mathStep !== undefined ? String(student.profile.mathStep) : '');
          if (ownR) overrides++;
          if (ownM) overrides++;
          const rField = add(host, 'label', student.code + ' — Reading (1–16)');
          const rSel = add(rField, 'select');
          rSel.setAttribute('data-kiosk-student-step', student.code);
          rSel.setAttribute('data-kiosk-student-domain', 'reading');
          populateStepSelect(rSel, 16, 'Class default (' + formatStepLabel(defReadVal) + ')');
          rSel.value = ownR;
          rSel.onchange = () => {
            delete student.readingStep;
            if (!rSel.value) delete student.profile.readingStep;
            else student.profile.readingStep = rSel.value === 'place' ? 'place' : Number(rSel.value);
            refreshKioskLauncher();
          };
          const mField = add(host, 'label', student.code + ' — Math (1–20)');
          const mSel = add(mField, 'select');
          mSel.setAttribute('data-kiosk-student-step-math', student.code);
          mSel.setAttribute('data-kiosk-student-domain', 'math');
          populateStepSelect(mSel, 20, 'Class default (' + formatStepLabel(defMathVal) + ')');
          mSel.value = ownM;
          mSel.onchange = () => {
            delete student.mathStep;
            if (!mSel.value) delete student.profile.mathStep;
            else student.profile.mathStep = mSel.value === 'place' ? 'place' : Number(mSel.value);
            refreshKioskLauncher();
          };
        } else {
          const max = isMath ? 20 : 16;
          const key = isMath ? 'mathStep' : 'readingStep';
          const defVal = isMath ? defMathVal : defReadVal;
          const ownVal = student[key] !== undefined
            ? String(student[key])
            : (student.profile && student.profile[key] !== undefined ? String(student.profile[key]) : '');
          if (ownVal) overrides++;
          const field = add(host, 'label', student.code);
          const sel = add(field, 'select');
          sel.setAttribute('data-kiosk-student-step', student.code);
          sel.setAttribute('data-kiosk-student-domain', isMath ? 'math' : 'reading');
          populateStepSelect(sel, max, 'Class default (' + formatStepLabel(defVal) + ')');
          sel.value = ownVal;
          sel.onchange = () => {
            delete student[key];
            if (!sel.value) delete student.profile[key];
            else student.profile[key] = sel.value === 'place' ? 'place' : Number(sel.value);
            refreshKioskLauncher();
          };
        }
      }
    }
    if ($('kiosk-override-summary')) {
      say('kiosk-override-summary', overrides ? (many(overrides, 'individual step') + ' set') : 'All students using class default');
    }
    const session = activeLiteRoom();
    const attachBox = $('kiosk-attach-lite');
    if (attachBox) {
      attachBox.disabled = !session;
      if ($('kiosk-attach-lite-label')) {
        say('kiosk-attach-lite-label', session
          ? ('Attach active Mailbox Lite Room ' + session.code + ' (live encrypted turn-in)')
          : 'No active Mailbox Lite room yet — Kiosk runs 100% offline with Station Backpacks (or start a room in Share to attach live turn-in)');
      }
    }
    try {
      if (isDual) {
        const readBuilt = buildLauncherKioskUrl('reading');
        const mathBuilt = buildLauncherKioskUrl('math');
        if ($('kiosk-open-link')) {
          $('kiosk-open-link').href = readBuilt.url;
          setKioskAnchorLabel($('kiosk-open-link'), 'Open Reading Kiosk');
        }
        if ($('kiosk-open-math-link')) {
          $('kiosk-open-math-link').href = mathBuilt.url;
          $('kiosk-open-math-link').hidden = false;
        }
        if ($('kiosk-launcher-summary')) {
          say('kiosk-launcher-summary', 'Reading + Math Dual Station (Steps 1–16 & 1–20) · ' + many(readBuilt.roster.length, 'student')
            + ' · R: ' + formatStepLabel(defReadVal) + ' · M: ' + formatStepLabel(defMathVal)
            + (readBuilt.attachedRoom ? (' · Room ' + readBuilt.attachedRoom) : ''));
        }
      } else {
        const built = buildLauncherKioskUrl(isMath ? 'math' : 'reading');
        if ($('kiosk-open-link')) {
          $('kiosk-open-link').href = built.url;
          setKioskAnchorLabel($('kiosk-open-link'), 'Open Chromebook Kiosk');
        }
        if ($('kiosk-open-math-link')) $('kiosk-open-math-link').hidden = true;
        if ($('kiosk-launcher-summary')) {
          say('kiosk-launcher-summary', (isMath ? 'Guided Math (Steps 1–20)' : 'Guided Reading (Steps 1–16)') + ' · ' + many(built.roster.length, 'student') + ' · ' + formatStepLabel(isMath ? defMathVal : defReadVal) + (built.attachedRoom ? (' · Room ' + built.attachedRoom) : ''));
        }
      }
    } catch (e) {
      if ($('kiosk-launcher-status')) say('kiosk-launcher-status', e.message || 'Check student code names to build the Kiosk link.');
    }
  }
  async function copyLauncherText(text) {
    if (!text) return false;
    try {
      if (w.navigator && w.navigator.clipboard && typeof w.navigator.clipboard.writeText === 'function') {
        await w.navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const ta = doc.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.className = 'sr-only';
      doc.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = doc.execCommand && doc.execCommand('copy');
      ta.remove();
      return !!ok;
    } catch (_) { return false; }
  }
  if ($('kiosk-domain')) {
    $('kiosk-domain').onchange = () => {
      const domVal = $('kiosk-domain').value;
      if ($('kiosk-qr-domain')) {
        if (domVal === 'both') $('kiosk-qr-domain').value = 'both';
        else if ($('kiosk-qr-domain').value !== 'both') $('kiosk-qr-domain').value = domVal === 'math' ? 'math' : 'reading';
      }
      say('kiosk-launcher-status', '');
      refreshKioskLauncher();
    };
  }
  if ($('kiosk-default-step')) {
    $('kiosk-default-step').onchange = () => {
      if (!group) return;
      const mode = ($('kiosk-domain') && $('kiosk-domain').value) || 'reading';
      const key = mode === 'math' ? 'mathStep' : 'readingStep';
      const val = $('kiosk-default-step').value;
      if (!val || val === 'place') delete group.defaults[key];
      else group.defaults[key] = Number(val);
      say('kiosk-launcher-status', '');
      refreshKioskLauncher();
    };
  }
  if ($('kiosk-default-math-step')) {
    $('kiosk-default-math-step').onchange = () => {
      if (!group) return;
      const val = $('kiosk-default-math-step').value;
      if (!val || val === 'place') delete group.defaults.mathStep;
      else group.defaults.mathStep = Number(val);
      say('kiosk-launcher-status', '');
      refreshKioskLauncher();
    };
  }
  if ($('kiosk-attach-lite')) $('kiosk-attach-lite').onchange = () => { say('kiosk-launcher-status', ''); refreshKioskLauncher(); };
  if ($('kiosk-open-link')) {
    $('kiosk-open-link').onclick = () => {
      if (!group) return;
      const mode = ($('kiosk-domain') && $('kiosk-domain').value) || 'reading';
      try { $('kiosk-open-link').href = buildLauncherKioskUrl(mode === 'math' ? 'math' : 'reading').url; } catch (_) {}
    };
  }
  if ($('kiosk-open-math-link')) {
    $('kiosk-open-math-link').onclick = () => {
      if (!group) return;
      try { $('kiosk-open-math-link').href = buildLauncherKioskUrl('math').url; } catch (_) {}
    };
  }
  if ($('kiosk-copy-link')) {
    $('kiosk-copy-link').onclick = async () => {
      if (!group) return;
      try {
        const mode = ($('kiosk-domain') && $('kiosk-domain').value) || 'reading';
        if (mode === 'both') {
          const rBuilt = buildLauncherKioskUrl('reading');
          const mBuilt = buildLauncherKioskUrl('math');
          const ok = await copyLauncherText('Reading Kiosk: ' + rBuilt.url + '\nMath Kiosk: ' + mBuilt.url);
          say('kiosk-launcher-status', ok
            ? ('Copied Reading & Math Chromebook Kiosk links for ' + many(rBuilt.roster.length, 'student') + (rBuilt.attachedRoom ? (' + Room ' + rBuilt.attachedRoom + ' live turn-in.') : ' (offline mode).'))
            : 'Could not copy automatically. Use Open Reading Kiosk and Open Math Kiosk instead.');
          return;
        }
        const built = buildLauncherKioskUrl(mode);
        const ok = await copyLauncherText(built.url);
        say('kiosk-launcher-status', ok
          ? ('Copied Chromebook Kiosk link for ' + many(built.roster.length, 'student') + (built.attachedRoom ? (' + Room ' + built.attachedRoom + ' live turn-in.') : ' (offline mode — use Download/Restore Station Backpacks across days).'))
          : 'Could not copy automatically. Use Open Chromebook Kiosk or copy the address from the new tab.');
      } catch (e) {
        say('kiosk-launcher-status', e.message || 'Could not create Kiosk link.');
      }
    };
  }
  function buildPerStudentPathwayLinksForDomain(domain) {
    const isMath = domain === 'math';
    const targetPage = isMath ? 'packets-math-pathway.html' : 'packets-pathway.html';
    const roster = getPathwayRoster(isMath ? 'math' : 'reading');
    const lite = w.AlloPacketMailboxLiteTurnIn;
    const session = activeLiteRoom();
    const attach = !!(session && $('kiosk-attach-lite') && $('kiosk-attach-lite').checked);
    let rows;
    if (attach && lite && typeof lite.buildPerStudentTurnInLinks === 'function') {
      rows = lite.buildPerStudentTurnInLinks(targetPage, session, roster);
    } else if (lite && typeof lite.buildOfflinePerStudentLinks === 'function') {
      rows = lite.buildOfflinePerStudentLinks(targetPage, roster);
    } else {
      const base = new URL(targetPage, location.href);
      base.search = '';
      base.hash = '';
      rows = roster.map(r => ({
        code: r.code,
        step: r.step,
        url: base.href + '#student=' + encodeURIComponent(r.code) + '&step=' + r.step + (r.step === 'place' ? '&placement=1' : '') + '&zen=1'
      }));
    }
    const stepMap = new Map(roster.map(r => [r.code, r.step]));
    return {
      rows: rows.map(r => ({ code: r.code, step: stepMap.has(r.code) ? stepMap.get(r.code) : (r.step || 'place'), url: r.url })),
      attachedRoom: attach && session ? session.code : ''
    };
  }
  function escCardHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function qrFallbackBoxHtml() {
    return '<div class="qr-fallback" role="note">QR unavailable — type code on launcher</div>';
  }
  function qrSvgFromMatrix(qrCrypto, url, ariaLabel, px) {
    if (!qrCrypto || typeof qrCrypto.qrMatrix !== 'function') return '';
    try {
      const mat = qrCrypto.qrMatrix(String(url || ''));
      if (!mat || !mat.size || !mat.modules) return '';
      const n = mat.size;
      const pad = 4;
      const tiles = n + pad * 2;
      const parts = [];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (mat.modules[r * n + c]) parts.push('M' + (c + pad) + ',' + (r + pad) + 'h1v1h-1z');
        }
      }
      const size = px || 132;
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + tiles + ' ' + tiles +
        '" width="' + size + '" height="' + size + '" shape-rendering="crispEdges" role="img" focusable="false" aria-label="' + escCardHtml(ariaLabel) + '">' +
        '<rect width="' + tiles + '" height="' + tiles + '" fill="#ffffff"/>' +
        '<path fill="#000000" d="' + parts.join('') + '"/></svg>';
    } catch (_) {
      return '';
    }
  }
  function buildPathwayQrCardsHtml(qrCrypto, qrMode) {
    const mode = (qrMode === 'math' || qrMode === 'both') ? qrMode : 'reading';
    const readingSet = mode !== 'math' ? buildPerStudentPathwayLinksForDomain('reading') : null;
    const mathSet = mode !== 'reading' ? buildPerStudentPathwayLinksForDomain('math') : null;
    const baseList = (readingSet && readingSet.rows.length) ? readingSet.rows : (mathSet ? mathSet.rows : []);
    const mathByCode = new Map((mathSet ? mathSet.rows : []).map(r => [r.code, r]));
    const attachedRoom = (readingSet && readingSet.attachedRoom) || (mathSet && mathSet.attachedRoom) || '';
    const icons = ['\uD83E\uDD8A', '\uD83E\uDD89', '\uD83D\uDC26', '\uD83D\uDC3B', '\uD83D\uDC22', '\uD83D\uDC2C', '\uD83E\uDD8B', '\uD83E\uDD8C', '\uD83D\uDC1D', '\uD83D\uDC0B', '\uD83D\uDC27', '\uD83E\uDD9D'];
    const modeTitle = mode === 'both'
      ? 'Reading & Math Pathway Student QR Cards'
      : (mode === 'math' ? 'Guided Math Pathway Student QR Cards' : 'Guided Reading Pathway Student QR Cards');
    const csp = "default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    const css = [
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:10mm;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.4;color:#111827;background:#ffffff}',
      '.head{margin:0 0 6mm;padding:8px 10px;border:1.5px solid #1e293b;border-radius:6px}',
      '.head h1{margin:0 0 3px;font-size:1.25em}',
      '.head p{margin:0;font-size:.9em;color:#334155}',
      '.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6mm}',
      '.card{border:1.5px dashed #334155;border-radius:10px;padding:9px 10px;page-break-inside:avoid;break-inside:avoid;display:flex;flex-direction:column;gap:7px}',
      '.top{display:flex;align-items:center;justify-content:space-between;gap:8px}',
      '.who{display:flex;align-items:center;gap:7px;min-width:0}',
      '.icon{font-size:1.55em;line-height:1}',
      '.code{margin:0;font-size:1.25em;font-weight:700;color:#0f172a}',
      '.badge{font-size:.8em;font-weight:700;padding:2px 7px;border:1px solid #475569;border-radius:999px;background:#f1f5f9;white-space:nowrap}',
      '.qrs{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}',
      '.qr-col{display:flex;flex-direction:column;align-items:center;gap:3px;border:1px solid #cbd5e1;border-radius:6px;padding:5px;background:#ffffff}',
      '.qr-fallback{width:112px;min-height:84px;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px;border:1.5px dashed #94a3b8;border-radius:6px;background:#fff7ed;color:#9a3412;font-size:.78em;font-weight:700;line-height:1.3}',
      '.qr-lbl{font-size:.82em;font-weight:700;color:#0f172a;text-align:center}',
      '.qr-step{font-size:.78em;color:#334155;text-align:center}',
      '.tip{margin:0;font-size:.84em;color:#334155}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,.head,.card,.badge,.qr-col,.qr-fallback{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}',
      '@media print{body{padding:0}.head{margin-bottom:4mm}}',
      '@media (max-width:640px){.grid{grid-template-columns:1fr}}'
    ].join('\n');
    const qrSize = mode === 'both' ? 112 : 136;
    const cardsHtml = baseList.map((entry, idx) => {
      const icon = icons[idx % icons.length];
      const qrCols = [];
      if (mode !== 'math') {
        const svgR = qrSvgFromMatrix(qrCrypto, entry.url, 'Reading Pathway QR code for ' + entry.code, qrSize);
        qrCols.push('<div class="qr-col"><span class="qr-lbl">Reading Pathway</span>' + (svgR || qrFallbackBoxHtml()) + '<span class="qr-step">' + escCardHtml(formatStepLabel(entry.step)) + '</span></div>');
      }
      if (mode !== 'reading') {
        const mRow = mode === 'math' ? entry : mathByCode.get(entry.code);
        if (mRow) {
          const svgM = qrSvgFromMatrix(qrCrypto, mRow.url, 'Math Pathway QR code for ' + entry.code, qrSize);
          qrCols.push('<div class="qr-col"><span class="qr-lbl">Math Pathway</span>' + (svgM || qrFallbackBoxHtml()) + '<span class="qr-step">' + escCardHtml(formatStepLabel(mRow.step)) + '</span></div>');
        }
      }
      const roomPill = attachedRoom ? ('<span class="badge">Room <bdi>' + escCardHtml(attachedRoom) + '</bdi></span>') : '<span class="badge">Offline Mode</span>';
      return '<article class="card" data-qr-card="' + escCardHtml(entry.code) + '">' +
        '<div class="top"><div class="who"><span class="icon" aria-hidden="true">' + icon + '</span><p class="code"><bdi>' + escCardHtml(entry.code) + '</bdi></p></div>' + roomPill + '</div>' +
        '<div class="qrs">' + qrCols.join('') + '</div>' +
        '<p class="tip">Scan with a tablet or Chromebook camera to open your pathway directly.</p>' +
        '</article>';
    }).join('\n');
    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escCardHtml(modeTitle) + '</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<header class="head">',
      '<h1>' + escCardHtml(modeTitle) + ' (' + baseList.length + ')</h1>',
      '<p>Cut along dashed lines and hand each learner their own card (code names only' + (attachedRoom ? (' · Live Turn-In Room ' + escCardHtml(attachedRoom) + ' attached') : ' · works offline') + ').</p>',
      '</header>',
      '<main class="grid">',
      cardsHtml,
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }
  const PARENT_QR_I18N = {
    en: {
      dir: 'ltr',
      docTitle: 'Parent & Caregiver Take-Home QR Practice Sheet',
      headerSub: 'Cut along dashed lines and send each family only their child\u2019s code card (code names only — never legal names).',
      cardHeading: 'At-Home Practice Card',
      codeLabel: 'Student Code',
      readingLabel: 'Reading Pathway',
      mathLabel: 'Math Pathway',
      placeLabel: 'Quick Placement (Day 1)',
      stepLabel: n => 'Step ' + n,
      stepsHeading: '3 Easy Steps at Home',
      steps: [
        'Point your phone or tablet camera at the square code',
        'Tap the link — no login needed',
        'Practice 10\u201315 calm minutes'
      ],
      trustBadge: 'No account \u00b7 No password \u00b7 No login \u00b7 Works offline'
    },
    es: {
      dir: 'ltr',
      docTitle: 'Hoja de C\u00f3digos QR para Practicar en Casa',
      headerSub: 'Recorte por las l\u00edneas punteadas y entregue a cada familia solo la tarjeta con el c\u00f3digo de su estudiante.',
      cardHeading: 'Tarjeta de Pr\u00e1ctica en Casa',
      codeLabel: 'C\u00f3digo del estudiante',
      readingLabel: 'Ruta de Lectura',
      mathLabel: 'Ruta de Matem\u00e1ticas',
      placeLabel: 'Ubicaci\u00f3n R\u00e1pida (D\u00eda 1)',
      stepLabel: n => 'Paso ' + n,
      stepsHeading: '3 pasos sencillos en casa',
      steps: [
        'Apunte la c\u00e1mara de su tel\u00e9fono o tableta al c\u00f3digo cuadrado',
        'Toque el enlace — no necesita iniciar sesi\u00f3n',
        'Practiquen 10 a 15 minutos con calma'
      ],
      trustBadge: 'Sin cuenta \u00b7 Sin contrase\u00f1a \u00b7 Sin inicio de sesi\u00f3n \u00b7 Funciona sin internet'
    },
    zh: {
      dir: 'ltr',
      docTitle: '\u5bb6\u5ead\u626b\u7801\u7ec3\u4e60\u5361\u7247',
      headerSub: '\u6cbf\u865a\u7ebf\u526a\u5f00\uff0c\u4ec5\u5c06\u5bf9\u5e94\u5b66\u751f\u4ee3\u53f7\u7684\u5361\u7247\u4ea4\u7ed9\u5bb6\u957f\u3002',
      cardHeading: '\u5bb6\u5ead\u7ec3\u4e60\u5361\u7247',
      codeLabel: '\u5b66\u751f\u4ee3\u53f7',
      readingLabel: '\u9605\u8bfb\u5b66\u4e60\u8def\u5f84',
      mathLabel: '\u6570\u5b66\u5b66\u4e60\u8def\u5f84',
      placeLabel: '\u7b2c\u4e00\u5929\u5feb\u901f\u8d77\u70b9\u5b9a\u4f4d',
      stepLabel: n => '\u7b2c ' + n + ' \u6b65',
      stepsHeading: '\u5728\u5bb6\u8f7b\u677e 3 \u6b65\u5f00\u59cb',
      steps: [
        '\u7528\u624b\u673a\u6216\u5e73\u677f\u7535\u8111\u7684\u76f8\u673a\u5bf9\u51c6\u65b9\u5f62\u4e8c\u7ef4\u7801',
        '\u70b9\u51fb\u51fa\u73b0\u7684\u94fe\u63a5 — \u65e0\u9700\u767b\u5f55\u8d26\u53f7',
        '\u6bcf\u5929\u8f7b\u677e\u7ec3\u4e60 10\u201315 \u5206\u949f'
      ],
      trustBadge: '\u65e0\u9700\u8d26\u53f7 \u00b7 \u65e0\u9700\u5bc6\u7801 \u00b7 \u65e0\u9700\u767b\u5f55 \u00b7 \u79bb\u7ebf\u53ef\u7528'
    },
    vi: {
      dir: 'ltr',
      docTitle: 'Phi\u1ebfu M\u00e3 QR Luy\u1ec7n T\u1eadp T\u1ea1i Nh\u00e0 Cho Gia \u0110\u00ecnh',
      headerSub: 'C\u1eaft theo \u0111\u01b0\u1eddng n\u00e9t \u0111\u1ee9t v\u00e0 ch\u1ec9 g\u1eedi cho m\u1ed7i gia \u0111\u00ecnh th\u1ebb c\u00f3 m\u00e3 c\u1ee7a h\u1ecdc sinh.',
      cardHeading: 'Th\u1ebb Luy\u1ec7n T\u1eadp T\u1ea1i Nh\u00e0',
      codeLabel: 'M\u00e3 h\u1ecdc sinh',
      readingLabel: 'L\u1ed9 Tr\u00ecnh \u0110\u1ecdc',
      mathLabel: 'L\u1ed9 Tr\u00ecnh To\u00e1n',
      placeLabel: 'X\u1ebfp Nhanh B\u01b0\u1edbc \u0110\u1ea7u (Ng\u00e0y 1)',
      stepLabel: n => 'B\u01b0\u1edbc ' + n,
      stepsHeading: '3 b\u01b0\u1edbc \u0111\u01a1n gi\u1ea3n t\u1ea1i nh\u00e0',
      steps: [
        'H\u01b0\u1edbng m\u00e1y \u1ea3nh \u0111i\u1ec7n tho\u1ea1i ho\u1eb7c m\u00e1y t\u00ednh b\u1ea3ng v\u00e0o m\u00e3 \u00f4 vu\u00f4ng',
        'Ch\u1ea1m v\u00e0o \u0111\u01b0\u1eddng d\u1eabn — kh\u00f4ng c\u1ea7n \u0111\u0103ng nh\u1eadp',
        'Luy\u1ec7n t\u1eadp nh\u1eb9 nh\u00e0ng 10\u201315 ph\u00fat'
      ],
      trustBadge: 'Kh\u00f4ng c\u1ea7n t\u00e0i kho\u1ea3n \u00b7 Kh\u00f4ng m\u1eadt kh\u1ea9u \u00b7 Kh\u00f4ng \u0111\u0103ng nh\u1eadp \u00b7 D\u00f9ng ngo\u1ea1i tuy\u1ebfn'
    },
    ar: {
      dir: 'rtl',
      docTitle: '\u0648\u0631\u0642\u0629 \u0631\u0645\u0648\u0632 QR \u0644\u0644\u062a\u062f\u0631\u064a\u0628 \u0627\u0644\u0645\u0646\u0632\u0644\u064a \u0644\u0644\u0623\u0633\u0631',
      headerSub: '\u0642\u064f\u0635\u0651 \u0639\u0644\u0649 \u0627\u0644\u062e\u0637\u0648\u0637 \u0627\u0644\u0645\u062a\u0642\u0637\u0639\u0629 \u0648\u0623\u0631\u0633\u0644 \u0644\u0643\u0644 \u0623\u0633\u0631\u0629 \u0628\u0637\u0627\u0642\u0629 \u0631\u0645\u0632 \u0637\u0641\u0644\u0647\u0627 \u0641\u0642\u0637.',
      cardHeading: '\u0628\u0637\u0627\u0642\u0629 \u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u0627\u0644\u0645\u0646\u0632\u0644\u064a',
      codeLabel: '\u0631\u0645\u0632 \u0627\u0644\u0637\u0627\u0644\u0628',
      readingLabel: '\u0645\u0633\u0627\u0631 \u0627\u0644\u0642\u0631\u0627\u0621\u0629',
      mathLabel: '\u0645\u0633\u0627\u0631 \u0627\u0644\u0631\u064a\u0627\u0636\u064a\u0627\u062a',
      placeLabel: '\u062a\u062d\u062f\u064a\u062f \u0627\u0644\u062e\u0637\u0648\u0629 \u0627\u0644\u0633\u0631\u064a\u0639 (\u0627\u0644\u064a\u0648\u0645 \u0627\u0644\u0623\u0648\u0644)',
      stepLabel: n => '\u0627\u0644\u062e\u0637\u0648\u0629 ' + n,
      stepsHeading: '3 \u062e\u0637\u0648\u0627\u062a \u0633\u0647\u0644\u0629 \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644',
      steps: [
        '\u0648\u062c\u0651\u0647 \u0643\u0627\u0645\u064a\u0631\u0627 \u0627\u0644\u0647\u0627\u062a\u0641 \u0623\u0648 \u0627\u0644\u062c\u0647\u0627\u0632 \u0627\u0644\u0644\u0648\u062d\u064a \u0646\u062d\u0648 \u0627\u0644\u0631\u0645\u0632 \u0627\u0644\u0645\u0631\u0628\u0639',
        '\u0627\u0636\u063a\u0637 \u0639\u0644\u0649 \u0627\u0644\u0631\u0627\u0628\u0637 — \u0644\u0627 \u062d\u0627\u062c\u0629 \u0644\u062a\u0633\u062c\u064a\u0644 \u0627\u0644\u062f\u062e\u0648\u0644',
        '\u062a\u062f\u0631\u0651\u0628 \u0628\u0647\u062f\u0648\u0621 \u0644\u0645\u062f\u0629 10 \u0625\u0644\u0649 15 \u062f\u0642\u064a\u0642\u0629'
      ],
      trustBadge: '\u0628\u0644\u0627 \u062d\u0633\u0627\u0628 \u00b7 \u0628\u0644\u0627 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631 \u00b7 \u0628\u0644\u0627 \u062a\u0633\u062c\u064a\u0644 \u062f\u062e\u0648\u0644 \u00b7 \u064a\u0639\u0645\u0644 \u062f\u0648\u0646 \u0625\u0646\u062a\u0631\u0646\u062a'
    },
    fr: {
      dir: 'ltr',
      docTitle: 'Fiche QR de Pratique \u00e0 la Maison pour les Familles',
      headerSub: 'D\u00e9coupez le long des pointill\u00e9s et remettez \u00e0 chaque famille uniquement la carte de son enfant.',
      cardHeading: 'Carte de Pratique \u00e0 la Maison',
      codeLabel: 'Code de l\u2019\u00e9l\u00e8ve',
      readingLabel: 'Parcours Lecture',
      mathLabel: 'Parcours Math\u00e9matiques',
      placeLabel: 'Placement Rapide (Jour 1)',
      stepLabel: n => '\u00c9tape ' + n,
      stepsHeading: '3 \u00e9tapes simples \u00e0 la maison',
      steps: [
        'Pointez la cam\u00e9ra de votre t\u00e9l\u00e9phone ou tablette vers le code carr\u00e9',
        'Touchez le lien — aucune connexion requise',
        'Pratiquez calmement pendant 10 \u00e0 15 minutes'
      ],
      trustBadge: 'Sans compte \u00b7 Sans mot de passe \u00b7 Sans connexion \u00b7 Fonctionne hors ligne'
    },
    ht: {
      dir: 'ltr',
      docTitle: 'F\u00e8y K\u00f2d QR pou Pratik Lakay pou Fanmi',
      headerSub: 'Koupe sou liy pwentiye yo epi bay chak fanmi s\u00e8lman kat k\u00f2d el\u00e8v pa yo.',
      cardHeading: 'Kat Pratik Lakay',
      codeLabel: 'K\u00f2d el\u00e8v la',
      readingLabel: 'Chemen Lekti',
      mathLabel: 'Chemen Matematik',
      placeLabel: 'Plasman Rapid (Jou 1)',
      stepLabel: n => 'Etap ' + n,
      stepsHeading: '3 etap fasil lakay ou',
      steps: [
        'Lonje kamera telef\u00f2n oswa tabl\u00e8t ou sou k\u00f2d kare a',
        'Peze lyen an — pa bezwen konekte',
        'Pratike trankilman pandan 10 a 15 minit'
      ],
      trustBadge: 'San kont \u00b7 San modpas \u00b7 San koneksyon \u00b7 Mache san ent\u00e8n\u00e8t'
    },
    pt: {
      dir: 'ltr',
      docTitle: 'Folha de C\u00f3digos QR para Pr\u00e1tica em Casa',
      headerSub: 'Recorte nas linhas tracejadas e entregue a cada fam\u00edlia apenas o cart\u00e3o com o c\u00f3digo do estudante.',
      cardHeading: 'Cart\u00e3o de Pr\u00e1tica em Casa',
      codeLabel: 'C\u00f3digo do estudante',
      readingLabel: 'Trilha de Leitura',
      mathLabel: 'Trilha de Matem\u00e1tica',
      placeLabel: 'Posicionamento R\u00e1pido (Dia 1)',
      stepLabel: n => 'Etapa ' + n,
      stepsHeading: '3 passos simples em casa',
      steps: [
        'Aponte a c\u00e2mera do celular ou tablet para o c\u00f3digo quadrado',
        'Toque no link — n\u00e3o precisa fazer login',
        'Pratique com calma por 10 a 15 minutos'
      ],
      trustBadge: 'Sem conta \u00b7 Sem senha \u00b7 Sem login \u00b7 Funciona offline'
    }
  };
  function buildParentTakeHomeQrSheetHtml(qrCrypto, qrMode, langCode) {
    const mode = (qrMode === 'math' || qrMode === 'both') ? qrMode : 'reading';
    const requestedLang = String(langCode || 'en').trim().toLowerCase() || 'en';
    const hasNative = Object.prototype.hasOwnProperty.call(PARENT_QR_I18N, requestedLang);
    const enPack = PARENT_QR_I18N.en;
    const bi = (typeof w !== 'undefined' && w.AlloPacketStationBilingual)
      || (typeof window !== 'undefined' && window.AlloPacketStationBilingual)
      || null;
    const biPack = (!hasNative && requestedLang !== 'en' && bi && typeof bi.getLanguagePack === 'function')
      ? bi.getLanguagePack(requestedLang)
      : null;
    const locPack = hasNative ? PARENT_QR_I18N[requestedLang] : enPack;
    const isRtl = Boolean(locPack.dir === 'rtl' || (biPack && (biPack.dir === 'rtl' || biPack.rtl)));
    const docDir = isRtl ? 'rtl' : 'ltr';
    const isBilingual = requestedLang !== 'en' && (hasNative || Boolean(biPack));
    const readingSet = mode !== 'math' ? buildPerStudentPathwayLinksForDomain('reading') : null;
    const mathSet = mode !== 'reading' ? buildPerStudentPathwayLinksForDomain('math') : null;
    const baseList = (readingSet && readingSet.rows.length) ? readingSet.rows : (mathSet ? mathSet.rows : []);
    const mathByCode = new Map((mathSet ? mathSet.rows : []).map(r => [r.code, r]));
    const attachedRoom = (readingSet && readingSet.attachedRoom) || (mathSet && mathSet.attachedRoom) || '';
    const icons = ['\uD83E\uDD8A', '\uD83E\uDD89', '\uD83D\uDC26', '\uD83D\uDC3B', '\uD83D\uDC22', '\uD83D\uDC2C', '\uD83E\uDD8B', '\uD83E\uDD8C', '\uD83D\uDC1D', '\uD83D\uDC0B', '\uD83D\uDC27', '\uD83E\uDD9D'];
    const csp = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'none'; connect-src 'none'; form-action 'none'; base-uri 'none'";
    const css = [
      '@page{size:letter;margin:10mm}',
      '*{box-sizing:border-box}',
      'body{margin:0;padding:10mm;font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;font-size:12px;line-height:1.4;color:#0f172a;background:#ffffff}',
      '.head{margin:0 0 6mm;padding:9px 12px;border:1.5px solid #0f766e;border-radius:8px;background:#f0fdfa}',
      '.head h1{margin:0 0 3px;font-size:1.25em;color:#0f172a}',
      '.head p{margin:0;font-size:.9em;color:#334155}',
      '.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6mm}',
      '.card{border:1.5px dashed #334155;border-radius:10px;padding:9px 10px;page-break-inside:avoid;break-inside:avoid;display:flex;flex-direction:column;gap:6px;background:#ffffff}',
      '.card-top{display:flex;align-items:flex-start;justify-content:space-between;gap:6px}',
      '.who{display:flex;align-items:center;gap:7px;min-width:0}',
      '.icon{font-size:1.55em;line-height:1}',
      '.eyebrow{margin:0;font-size:.76em;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:#0f766e}',
      '.code{margin:1px 0 0;font-size:1.15em;font-weight:800;color:#0f172a}',
      '.badge{font-size:.74em;font-weight:700;padding:2px 7px;border:1px solid #0f766e;border-radius:999px;background:#f0fdfa;color:#115e59;white-space:nowrap}',
      '.qr-row{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}',
      '.qr-row.is-dual{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}',
      '.qr-slot{display:flex;flex-direction:column;align-items:center;gap:3px;border:1px solid #cbd5e1;border-radius:8px;padding:6px;background:#f8fafc}',
      '.qr-slot svg{display:block;max-width:100%;height:auto}',
      '.qr-fallback{width:112px;min-height:84px;display:flex;align-items:center;justify-content:center;text-align:center;padding:8px;border:1.5px dashed #94a3b8;border-radius:6px;background:#fff7ed;color:#9a3412;font-size:.78em;font-weight:700;line-height:1.3}',
      '.qr-lbl{font-size:.82em;font-weight:700;color:#0f172a;text-align:center}',
      '.qr-step{font-size:.76em;color:#334155;text-align:center}',
      '.inst-block{border:1px solid #e2e8f0;border-radius:7px;padding:6px 8px;background:#f8fafc}',
      '.inst-home{background:#eff6ff;border-color:#93c5fd}',
      '.inst-title{margin:0 0 3px;font-size:.84em;font-weight:700;color:#0f172a}',
      '.inst-list{margin:0;padding-inline-start:18px;font-size:.82em;color:#1e293b}',
      '.inst-list li{margin:2px 0}',
      '.inst-note{margin:2px 0 0;font-size:.82em;color:#1e293b}',
      '.trust-row{margin-top:auto;padding:5px 7px;border:1px solid #0f766e;border-radius:6px;background:#f0fdfa;color:#115e59;font-size:.78em;font-weight:700;text-align:center}',
      '.trust-local{margin-top:3px;background:#ffffff;border-color:#cbd5e1;color:#0f172a}',
      '@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}',
      '@media (forced-colors:active){body,.head,.card,.badge,.qr-slot,.inst-block,.trust-row{background:Canvas!important;color:CanvasText!important;border-color:CanvasText!important}}',
      '@media print{body{padding:0}.head{margin-bottom:4mm}}',
      '@media (max-width:640px){.grid{grid-template-columns:1fr}}'
    ].join('\n');
    const stepText = (val, pack) => (val === 'place' || !val) ? pack.placeLabel : pack.stepLabel(Number(val));
    const qrSize = mode === 'both' ? 108 : 136;
    const cardsHtml = baseList.map((entry, idx) => {
      const icon = icons[idx % icons.length];
      const qrCols = [];
      if (mode !== 'math') {
        const rLbl = (isBilingual && hasNative) ? (locPack.readingLabel + ' / ' + enPack.readingLabel) : enPack.readingLabel;
        const svgR = qrSvgFromMatrix(qrCrypto, entry.url, enPack.readingLabel + ' QR code for ' + entry.code, qrSize);
        qrCols.push('<div class="qr-slot"><span class="qr-lbl">' + escCardHtml(rLbl) + '</span>' + (svgR || qrFallbackBoxHtml()) + '<span class="qr-step">' + escCardHtml(stepText(entry.step, hasNative ? locPack : enPack)) + '</span></div>');
      }
      if (mode !== 'reading') {
        const mRow = mode === 'math' ? entry : mathByCode.get(entry.code);
        if (mRow) {
          const mLbl = (isBilingual && hasNative) ? (locPack.mathLabel + ' / ' + enPack.mathLabel) : enPack.mathLabel;
          const svgM = qrSvgFromMatrix(qrCrypto, mRow.url, enPack.mathLabel + ' QR code for ' + entry.code, qrSize);
          qrCols.push('<div class="qr-slot"><span class="qr-lbl">' + escCardHtml(mLbl) + '</span>' + (svgM || qrFallbackBoxHtml()) + '<span class="qr-step">' + escCardHtml(stepText(mRow.step, hasNative ? locPack : enPack)) + '</span></div>');
        }
      }
      const roomPill = attachedRoom ? ('<span class="badge">Room <bdi>' + escCardHtml(attachedRoom) + '</bdi></span>') : '';
      let localStepsHtml = '';
      if (hasNative && requestedLang !== 'en') {
        localStepsHtml = '<div class="inst-block inst-home" lang="' + escCardHtml(requestedLang) + '" dir="' + escCardHtml(locPack.dir) + '"><p class="inst-title">' + escCardHtml(locPack.stepsHeading) + '</p><ol class="inst-list">' + locPack.steps.map(s => '<li>' + escCardHtml(s) + '</li>').join('') + '</ol></div>';
      } else if (biPack) {
        const bs = biPack.strings || {};
        const bDir = (biPack.dir === 'rtl' || biPack.rtl) ? 'rtl' : 'ltr';
        const bHeading = (biPack.nativeName || biPack.name || requestedLang) + ' \u00b7 ' + (bs.family_note_heading || bs.directions_heading || enPack.stepsHeading);
        const bBody = bs.family_note || bs.intro || '';
        localStepsHtml = '<div class="inst-block inst-home" lang="' + escCardHtml(biPack.code || requestedLang) + '" dir="' + bDir + '"><p class="inst-title">' + escCardHtml(bHeading) + '</p>' + (bBody ? ('<p class="inst-note">' + escCardHtml(bBody) + '</p>') : '') + '</div>';
      }
      const enStepsHtml = '<div class="inst-block inst-en" lang="en" dir="ltr"><p class="inst-title">' + escCardHtml(enPack.stepsHeading) + '</p><ol class="inst-list">' + enPack.steps.map(s => '<li>' + escCardHtml(s) + '</li>').join('') + '</ol></div>';
      const trustHtml = '<div class="trust-row" lang="en" dir="ltr">' + escCardHtml(enPack.trustBadge) + '</div>' +
        (hasNative && requestedLang !== 'en' ? ('<div class="trust-row trust-local" lang="' + escCardHtml(requestedLang) + '" dir="' + escCardHtml(locPack.dir) + '">' + escCardHtml(locPack.trustBadge) + '</div>') : '');
      const cardHeading = (hasNative && requestedLang !== 'en') ? (locPack.cardHeading + ' \u00b7 ' + enPack.cardHeading) : enPack.cardHeading;
      const codeLbl = (isBilingual && hasNative) ? (locPack.codeLabel + ' / ' + enPack.codeLabel) : enPack.codeLabel;
      return '<article class="card" data-parent-qr-card="' + escCardHtml(entry.code) + '">' +
        '<div class="card-top"><div class="who"><span class="icon" aria-hidden="true">' + icon + '</span><div><p class="eyebrow">' + escCardHtml(cardHeading) + '</p><p class="code">' + escCardHtml(codeLbl) + ': <bdi>' + escCardHtml(entry.code) + '</bdi></p></div></div>' + roomPill + '</div>' +
        '<div class="qr-row' + (mode === 'both' ? ' is-dual' : '') + '">' + qrCols.join('') + '</div>' +
        localStepsHtml +
        enStepsHtml +
        trustHtml +
        '</article>';
    }).join('\n');
    const docTitle = (hasNative && requestedLang !== 'en') ? (locPack.docTitle + ' — ' + enPack.docTitle) : enPack.docTitle;
    const headerSub = (hasNative && requestedLang !== 'en') ? (locPack.headerSub + ' ' + enPack.headerSub) : enPack.headerSub;
    return [
      '<!doctype html>',
      '<html lang="' + escCardHtml(requestedLang) + '" dir="' + docDir + '">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">',
      '<meta name="referrer" content="no-referrer">',
      '<title>' + escCardHtml(docTitle) + '</title>',
      '<style>\n' + css + '\n</style>',
      '</head>',
      '<body>',
      '<header class="head">',
      '<h1>' + escCardHtml(docTitle) + ' (' + baseList.length + ')</h1>',
      '<p>' + escCardHtml(headerSub) + '</p>',
      '</header>',
      '<main class="grid">',
      cardsHtml,
      '</main>',
      '</body>',
      '</html>'
    ].join('\n');
  }
  if ($('kiosk-copy-student-links')) {
    $('kiosk-copy-student-links').onclick = async () => {
      if (!group) return;
      try {
        const mode = ($('kiosk-domain') && $('kiosk-domain').value) || 'reading';
        if (mode === 'both') {
          const rBuilt = buildPerStudentPathwayLinksForDomain('reading');
          const mBuilt = buildPerStudentPathwayLinksForDomain('math');
          const mMap = new Map(mBuilt.rows.map(r => [r.code, r.url]));
          const lines = [];
          for (const r of rBuilt.rows) {
            lines.push(r.code + ' (Reading): ' + r.url);
            if (mMap.has(r.code)) lines.push(r.code + ' (Math): ' + mMap.get(r.code));
          }
          const ok = await copyLauncherText(lines.join('\n'));
          say('kiosk-launcher-status', ok
            ? ('Copied Reading & Math individual Pathway links for ' + many(rBuilt.rows.length, 'student') + (rBuilt.attachedRoom ? (' with Room ' + rBuilt.attachedRoom + ' live turn-in.') : '.'))
            : 'Could not copy per-student links automatically.');
          return;
        }
        const domain = mode === 'math' ? 'math' : 'reading';
        const built = buildPerStudentPathwayLinksForDomain(domain);
        const ok = await copyLauncherText(built.rows.map(r => r.code + ': ' + r.url).join('\n'));
        say('kiosk-launcher-status', ok
          ? ('Copied ' + many(built.rows.length, 'individual Pathway link') + (built.attachedRoom ? (' with Room ' + built.attachedRoom + ' live turn-in.') : '.'))
          : 'Could not copy per-student links automatically.');
      } catch (e) {
        say('kiosk-launcher-status', e.message || 'Could not create per-student links.');
      }
    };
  }
  if ($('kiosk-open-console-roster')) {
    $('kiosk-open-console-roster').onclick = () => {
      if (!group || !Array.isArray(group.students) || !group.students.length) return;
      const mode = ($('kiosk-domain') && $('kiosk-domain').value) || 'reading';
      const payload = classFile();
      if (!payload.defaults || typeof payload.defaults !== 'object') payload.defaults = {};
      const rawClassName = String(
        (group && (group.className || group.name || group.title))
        || (sampleClass ? 'Sample Class' : '')
        || ''
      ).trim().slice(0, 80);
      if (rawClassName) {
        payload.className = rawClassName;
        payload.name = rawClassName;
      }
      if (mode === 'both') {
        if (payload.defaults.readingStep === undefined) payload.defaults.readingStep = 'place';
        if (payload.defaults.mathStep === undefined) payload.defaults.mathStep = 'place';
      } else if (mode === 'math') {
        if (payload.defaults.mathStep === undefined) payload.defaults.mathStep = 'place';
      } else {
        if (payload.defaults.readingStep === undefined) payload.defaults.readingStep = 'place';
      }
      const origByCode = new Map((group.students || []).map(s => [s.code, s]));
      const defLang = String((payload.defaults && (payload.defaults.homeLanguage || payload.defaults.language)) || '').trim().toLowerCase();
      const defUntimed = Boolean(payload.defaults && (payload.defaults.untimedMode || payload.defaults.untimed));
      payload.students = (payload.students || []).map(stu => {
        const orig = origByCode.get(stu.code) || {};
        const origProf = (orig.profile && typeof orig.profile === 'object') ? orig.profile : {};
        const prof = (stu.profile && typeof stu.profile === 'object') ? Object.assign({}, stu.profile) : {};
        const resolved = (kit && typeof kit.resolve === 'function') ? kit.resolve(group, orig) : null;
        const lang = String(
          orig.homeLanguage || origProf.homeLanguage || prof.homeLanguage
          || origProf.language || prof.language
          || (resolved && resolved.language)
          || defLang
          || ''
        ).trim().toLowerCase();
        const untimed = Boolean(
          orig.untimedMode || orig.untimed
          || origProf.untimedMode || origProf.untimed
          || prof.untimedMode || prof.untimed
          || defUntimed
        );
        if (lang && lang !== 'en') prof.homeLanguage = lang;
        if (untimed) prof.untimed = true;
        const outStu = Object.assign({}, stu, { profile: prof });
        if (lang && lang !== 'en') outStu.homeLanguage = lang;
        if (untimed) outStu.untimedMode = true;
        return outStu;
      });
      const jsonText = JSON.stringify(payload, null, 2);
      if (!w.AlloPacketHandoff || typeof w.AlloPacketHandoff.redirect !== 'function') {
        save('Packets-class-roster.json', jsonText, 'application/json;charset=utf-8');
        say('kiosk-launcher-status', 'Saved Packets-class-roster.json. Drop it into Classroom Console to open this class.');
        return;
      }
      const enc = typeof w.TextEncoder === 'function' ? new w.TextEncoder() : new TextEncoder();
      const bytes = enc.encode(jsonText);
      w.AlloPacketHandoff.redirect(
        { name: 'Packets-class-roster.json', bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
        'packets-district-console.html',
        '#import-results'
      ).catch(() => {
        save('Packets-class-roster.json', jsonText, 'application/json;charset=utf-8');
        say('kiosk-launcher-status', 'Could not open Classroom Console automatically; saved Packets-class-roster.json instead.');
      });
    };
  }
  if ($('kiosk-open-lite-room')) {
    $('kiosk-open-lite-room').onclick = () => {
      if (!group) return;
      const domain = ($('kiosk-domain') && $('kiosk-domain').value === 'math') ? 'math' : 'reading';
      liteDirectFromClass = true;
      reopening = false;
      if (!variants.length) {
        show('recipients', false);
        show('reconnect-note', false);
        show('offline', false);
        if ($('mailbox-choice')) show('mailbox-choice', false);
        if ($('connected')) show('connected', false);
      }
      go('share-panel');
      if ($('share-panel') && $('share-panel').querySelector('h2')) {
        $('share-panel').querySelector('h2').textContent = 'Live Turn-In Room (Mailbox Lite)';
      }
      const targetSel = $('lite-target-page');
      if (targetSel) {
        targetSel.value = domain === 'math' ? 'packets-math-pathway.html' : 'packets-pathway.html';
        try { targetSel.dispatchEvent(new w.Event('change')); } catch (_) {}
      }
      const litePanel = $('lite-turnin-panel');
      if (litePanel) {
        litePanel.open = true;
        if (typeof litePanel.scrollIntoView === 'function') litePanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const sum = litePanel.querySelector('summary');
        if (sum && typeof sum.focus === 'function') sum.focus({ preventScroll: true });
      }
    };
  }
  if ($('kiosk-print-qr-cards')) {
    $('kiosk-print-qr-cards').onclick = async () => {
      if (!group || !Array.isArray(group.students) || !group.students.length) return;
      const qrMode = ($('kiosk-qr-domain') && $('kiosk-qr-domain').value) || 'reading';
      say('kiosk-launcher-status', 'Building printable QR Student Pathway Cards…');
      try {
        const ok = await loadLocalScriptOnce('packets_qr_crypto.js', () => !!w.AlloPacketQrCrypto);
        if (!ok || !w.AlloPacketQrCrypto || typeof w.AlloPacketQrCrypto.qrMatrix !== 'function') {
          throw Error('Could not load the local QR generator.');
        }
        const html = buildPathwayQrCardsHtml(w.AlloPacketQrCrypto, qrMode);
        const fileName = 'Packets-pathway-qr-cards-' + qrMode + '.html';
        save(fileName, html, 'text/html;charset=utf-8');
        say('kiosk-launcher-status', 'Downloaded ' + fileName + ' (' + many(group.students.length, 'card') + '). Open and print to cut apart.');
      } catch (e) {
        say('kiosk-launcher-status', e.message || 'Could not create QR Student Pathway Cards.');
      }
    };
  }
  if ($('pathway-download-parent-qr-btn')) {
    $('pathway-download-parent-qr-btn').onclick = async () => {
      if (!group || !Array.isArray(group.students) || !group.students.length) return;
      const qrMode = ($('kiosk-qr-domain') && $('kiosk-qr-domain').value) || (($('kiosk-domain') && $('kiosk-domain').value) || 'reading');
      const lang = ($('pathway-parent-qr-lang') && $('pathway-parent-qr-lang').value) || 'en';
      say('kiosk-launcher-status', 'Building Take-Home Parent/Caregiver QR Sheet…');
      try {
        const ok = await loadLocalScriptOnce('packets_qr_crypto.js', () => !!w.AlloPacketQrCrypto);
        if (!ok || !w.AlloPacketQrCrypto || typeof w.AlloPacketQrCrypto.qrMatrix !== 'function') {
          throw Error('Could not load the local QR generator.');
        }
        const html = buildParentTakeHomeQrSheetHtml(w.AlloPacketQrCrypto, qrMode, lang);
        const fileName = 'Packets-parent-take-home-qr-' + qrMode + '-' + lang + '.html';
        save(fileName, html, 'text/html;charset=utf-8');
        say('kiosk-launcher-status', 'Downloaded ' + fileName + ' (' + many(group.students.length, 'family card') + ', language: ' + lang.toUpperCase() + ', zero scripts).');
      } catch (e) {
        say('kiosk-launcher-status', e.message || 'Could not create Parent/Caregiver QR Sheet.');
      }
    };
  }
  doc.addEventListener('alloflow-lite-session-change', () => { if (group) refreshKioskLauncher(); });
  function renderClass(next, fresh = false) {
    const same = !fresh && group && next && group.students.length === next.students.length &&
      group.students.every((s,i) => s.code === next.students[i].code);
    group = next;
    w.AlloPacketClassActiveCodes = () => (group && Array.isArray(group.students)) ? group.students.map(s => s.code) : [];
    w.AlloPacketClassPathwayRoster = domain => getPathwayRoster(domain);
    if (!same) {
      missingAudio = new Map();
      missingAudioLang = '';
      sharedDraft?.resetSession();
      drafts.reset();
      edits.reset(group);
      materials.clear();
    } else materials.refresh();
    $('class-totals').checked = false;
    clearVersions();
    $('find').value = '';
    show('empty', !next);
    show('students', !!next);
    if (!next) {
      say('class-title','Choose your class');
      $('first-practice').replaceChildren();
    }
    for (const el of $('class').querySelectorAll('details')) el.open = false;
    $('common').replaceChildren();
    $('individuals').replaceChildren();
    let kioskBar = $('class-kiosk-bar');
    if (kioskBar) kioskBar.remove();
    if (next && Array.isArray(next.students) && next.students.length && $('students')) {
      const codesParam = next.students.slice(0, 40).map(s => encodeURIComponent(String(s.code || '').trim()) + ':1').filter(Boolean).join(',');
      if (codesParam) {
        kioskBar = doc.createElement('div');
        kioskBar.id = 'class-kiosk-bar';
        kioskBar.className = 'class-kiosk-bar no-print';
        kioskBar.setAttribute('data-class-kiosk-bar', '1');
        kioskBar.setAttribute('data-cvd-cue', 'kiosk-bar');
        add(kioskBar, 'strong', 'Chromebook Pathway Kiosk (' + next.students.length + ' code names)');
        const rLink = add(kioskBar, 'a', 'Open Guided Reading Kiosk');
        rLink.className = 'btn btn-small';
        rLink.href = 'packets-pathway.html#zen=1&roster=' + codesParam;
        rLink.target = '_blank';
        rLink.rel = 'noopener noreferrer';
        rLink.setAttribute('data-class-reading-kiosk', '1');
        const mLink = add(kioskBar, 'a', 'Open Guided Math Kiosk');
        mLink.className = 'btn btn-small';
        mLink.href = 'packets-math-pathway.html#zen=1&roster=' + codesParam;
        mLink.target = '_blank';
        mLink.rel = 'noopener noreferrer';
        mLink.setAttribute('data-class-math-kiosk', '1');
        const stLink = add(kioskBar, 'a', 'Open Story Trail');
        stLink.className = 'btn btn-small';
        stLink.href = 'packets-story-trail.html#roster=' + codesParam;
        stLink.target = '_blank';
        stLink.rel = 'noopener noreferrer';
        stLink.setAttribute('data-class-story-trail-kiosk', '1');
        const learnersCsv = next.students.slice(0, 40).map(s => String(s.code || '').trim()).filter(Boolean).join(',');
        if (learnersCsv) {
          const wkLink = add(kioskBar, 'a', 'Weekly Rotation Planner');
          wkLink.className = 'btn btn-small';
          wkLink.href = 'packets-week-planner.html#learners=' + encodeURIComponent(learnersCsv)
            + '&title=' + encodeURIComponent((next.name ? (next.name + ' — ') : '') + 'Weekly Small-Group Rotation');
          wkLink.target = '_blank';
          wkLink.rel = 'noopener noreferrer';
          wkLink.setAttribute('data-class-week-planner', '1');
        }
        $('students').insertBefore(kioskBar, $('students').firstChild);
        wireRovingBar(kioskBar, 'a');
      }
    }
    if (next) {
      rebuildSettings();
      if ($('kiosk-launcher-status')) say('kiosk-launcher-status', '');
      refreshKioskLauncher();
    }
  }
  function setClass(next, sample) {
    progress.clear();
    filePlan = fileFrom = null;
    show('class-checklist', false);
    sampleClass = !!sample;
    // Lists of code names start with a single visible activity choice.
    // Keep that same control in place while editing, saving and undoing.
    startingWithNames = !!next && !Object.keys(next.defaults).length && next.students.every(s => !Object.keys(s.profile).length);
    for (const id of ['words', 'class-choices', 'passage', 'facts', 'manip', 'today', 'codes']) { if ($(id)) $(id).value = ''; }
    if ($('manip-label-mode')) $('manip-label-mode').value = 'auto';
    $('class-choice-tools').open = false;
    $('lang').value = 'en';
    reading.clear();
    if (sample) $('words').value = 'cat, hat, bat, mat, sun, run, fish, dish';
    renderClass(next, true);
    go('class');
  }
  const materials = w.AlloPacketClassMaterials.create({
    $, add, button, show, say, many, brief, fields, getClass: () => group, go, problem
  });
  const edits = w.AlloPacketClassSettings.mount({
    $, add, button, show, say, many, getClass: () => group, rebuild:rebuildSettings, isSample: () => sampleClass
  });
  function detail(parent, heading, lines) {
    const box = add(parent, 'details');
    add(box, 'summary', heading);
    const ul = add(box, 'ul');
    lines.forEach(t => add(ul, 'li', t));
    return box;
  }
  function adjustLesson(parent, codes, listType) {
    if (codes.length === 1) {
      if (listType) button(parent, 'Edit list for ' + codes[0], () => materials.editMaterial(listType, codes[0])).className = 'bare';
      button(parent, 'Adjust for ' + codes[0] + ' today', () => materials.editStudent(codes[0])).className = 'bare';
      return;
    }
    const box = add(parent, 'details');
    add(box, 'summary', 'Adjust one student for today');
    const select = add(add(box, 'label', 'Student code name'), 'select');
    for (const code of codes) select.add(new Option(code, code));
    if (listType) button(box, 'Edit this list', () => materials.editMaterial(listType, select.value)).className = 'bare';
    button(box, 'Edit this lesson', () => materials.editStudent(select.value));
  }
  async function make(lesson) {
    if (!w.AlloPacketVocab && lesson && Array.isArray(lesson.variants) &&
        lesson.variants.some(v => v && v.profile && (v.profile.focus === 'vocab_meaning' || v.profile.focus === 'read_along'))) {
      await ensureClassOptionalScript('packet_vocab_builder.js');
    }
    const data = { recording: reading.recording };
    for (const id of ['words', 'facts', 'passage', 'lang', 'manip']) { if ($(id)) data[id] = $(id).value; }
    if ($('manip-label-mode')) data.manipLabelMode = $('manip-label-mode').value || 'auto';
    lastReviewData = data;
    const guidedDi = !!($('guided-di-warmups') && (!$('guided-di-wrap') || !$('guided-di-wrap').hidden) && $('guided-di-warmups').checked);
    // Shared vocabulary alternatives must never reach spelling or sound
    // activities which happen to use the same class word list.
    const source = v => v.input || (v.profile.focus === 'vocab_meaning' && lesson.wordPool) || data;
    const SOUND_FOCUSES = ['isolation', 'blending', 'segmentation', 'rhyming', 'syllable_counting', 'missing_letter', 'mapping', 'spelling_bee'];
    const MANIP_FOCUSES = ['manip_base_ten', 'manip_fraction_bars', 'manip_number_line', 'manip_balance_scale', 'manip_clock', 'manip_area_model'];
    const extraActs = Array.isArray(lesson.extraActivities) ? lesson.extraActivities.filter(a => SOUND_FOCUSES.includes(a) || MANIP_FOCUSES.includes(a)) : [];
    const extrasFor = v => {
      if (SOUND_FOCUSES.includes(v.profile.focus)) return extraActs.filter(a => a !== v.profile.focus && SOUND_FOCUSES.includes(a));
      if (MANIP_FOCUSES.includes(v.profile.focus)) return extraActs.filter(a => a !== v.profile.focus && MANIP_FOCUSES.includes(a));
      return [];
    };
    for (const v of lesson.variants) {
      const type = kit.material(v.profile.focus);
      const input = source(v);
      const vExtras = extrasFor(v);
      if (input === lesson.wordPool) v.profile.count = Math.min(v.profile.count,input.count);
      v.targeted = !!(lesson.targeted || v.targeted);
      v.key = JSON.stringify([v.profile, input[type], input.choiceCount,
        type === 'passage' ? [data.lang, reading.serial] : (type === 'manip' ? (data.manipLabelMode || 'auto') : ''), v.targeted, lesson.trial, guidedDi ? 'guided-di' : '', vExtras]);
      // Once shared, even an identical new assignment needs its own return checklist.
      const same = !prepared && variants.find(old => old.key === v.key && old.ready && !old.ready.notes.length);
      // The generic preview has no learner identity. Names are attached only at delivery.
      if (same) v.ready = same.ready;
    }
    clearVersions();
    variants = lesson.variants;
    const host = $('versions');
    const issues = new Map(), meanings = new Set(), cards = [];
    function issue(v, message, blocked) {
      const type = kit.material(v.profile.focus);
      const key = JSON.stringify([type, message, blocked, v.input && v.codes]);
      if (!issues.has(key)) issues.set(key, { type, message, blocked, codes: [] });
      issues.get(key).codes.push(...v.codes);
    }
    let ready = 0, skipped = false, incompleteAudio = false;
    requiresReview = false;
    for (const [i, v] of variants.entries()) {
      say('notice', 'Preparing version ' + (i + 1) + ' of ' + variants.length + '…');
      await new Promise(resolve => setTimeout(resolve, 1));
      const row = add(host, 'details', undefined, 'version');
      const p = v.profile;
      const heading = add(row, 'summary');
      const vExtras = extrasFor(v);
      v._extraActivities = vExtras;
      const focusTitle = vExtras.length
        ? [kit.focus[p.focus]].concat(vExtras.map(a => kit.focus[a] || a)).join(' + ')
        : kit.focus[p.focus];
      const description = [focusTitle, kit.difficulty[levels.effective(p.focus, p.difficulty)],
        v.input && !(lesson.mixed && v.targeted) && 'Individual list'].filter(Boolean);
      let title, names;
      if (lesson.mixed) {
        const recipients = add(heading, 'span', '', 'version-students');
        names = add(recipients, 'strong', v.codes.join(', '));
        const kindBadge = add(recipients, 'span', v.targeted ? 'Retry list' : 'Regular practice', v.targeted ? 'retry-kind' : 'regular-kind');
        kindBadge.setAttribute('data-cvd-cue', v.targeted ? 'version-retry' : 'version-regular');
        title = add(heading, 'span', description.join(' · '), 'small');
      } else {
        title = add(heading, 'strong', description.join(' · '));
        names = add(heading, 'span', v.codes.join(', '), 'small');
      }
      try {
        const baseInput = source(v);
        const buildInput = Object.assign({}, baseInput,
          guidedDi ? { guidedDi: true } : null,
          vExtras.length ? { extraActivities: vExtras } : null);
        if (!v.ready) v.ready = await build.make(p, buildInput, returns.packetId(), v.targeted, lesson.trial);
        const r = v.ready;
        row.setAttribute('data-cvd-cue', v.targeted ? 'version-retry' : 'version-ready');
        ready += v.codes.length;
        title.textContent = description.concat(p.focus === 'read_along' ? r.sample :
          many(r.total, (kit.isManipFocus && kit.isManipFocus(p.focus)) ? 'problem' : ((kit.isMathFocus ? kit.isMathFocus(p.focus) : (p.focus === 'math_ccc' || p.focus === 'math_rehearsal')) ? 'fact' : 'word'))).join(' · ');
        if (p.focus === 'read_along') {
          const passage = add(row, 'p', data.passage, 'passage-sample');
          passage.lang = data.lang;
          passage.dir = 'auto';
          if (data.passage.length > 300) passage.tabIndex = 0;
        }
        else add(row, 'p', r.sample);
        const effManipLevel = levels.effective(p.focus, p.difficulty);
        const effManipLabelMode = (kit.isManipFocus && kit.isManipFocus(p.focus))
          ? ((data.manipLabelMode && data.manipLabelMode !== 'auto')
            ? data.manipLabelMode
            : (effManipLevel === 'guided' ? 'always' : effManipLevel === 'all' ? 'never' : 'after'))
          : '';
        const manipLabelDesc = effManipLabelMode === 'always' ? 'Visual labels shown'
          : (effManipLabelMode === 'never' ? 'Assessment — visual labels hidden'
            : (effManipLabelMode === 'after' ? 'Visual labels hidden until checked' : ''));
        const settings = [levels.describe(p.focus, p.difficulty),
          manipLabelDesc,
          r.guidedDiWarmup === 'fade2' && 'Models first 2 items, then fades',
          r.guidedDiWarmup === 'preview' && 'Previews words first',
          r.guidedDiWarmup === 'repeat_missed' && 'Teaches missed facts & checks again at end',
          p.focus === 'read_along' && 'Passage in ' + $('lang').selectedOptions[0].text,
          p.language === 'en' ? 'English directions' : 'Help in ' + kit.language[p.language],
          ...Object.keys(kit.supports).filter(k => p[k]).map(k => kit.supports[k])].filter(Boolean);
        add(row, 'p', settings.join(' · '), 'small');
        if (r.choices?.length) {
          const options = add(row,'details');
          add(options,'summary','Check answer choices');
          add(options,'p',source(v).choiceCount ?
            'Extra words are used when their meanings fit. Other choices come from the word bank or the practice list.' :
            'Other choices come from the word bank or the practice list.','small');
          const examples = [...new Set(r.choices.map(c => c.example).filter(Boolean))];
          if (examples.length === 1) add(options,'p','Example students can open — ' + examples[0],'small');
          for (const choice of r.choices) {
            add(options,'strong',choice.word + ' — ' + choice.answer);
            if (choice.hint) add(options,'p','Hint — ' + choice.hint,'small');
            if (examples.length > 1) add(options,'p','Example — ' + choice.example,'small');
            const other = add(options,'ul');
            for (const line of choice.alternatives) add(other,'li',line);
          }
        }
        for (const meaning of r.meanings) meanings.add(meaning);
        for (const note of r.notes) issue(v, note, false);
        if (r.notes.length && p.focus === 'read_along') incompleteAudio = true;
        else if (r.notes.length) skipped = true;
        row.open = variants.length === 1;
        const actions = add(row, 'div', '', 'actions');
        if (/^https?:$/.test(location.protocol)) {
          // Avoid a second copy of every audio-rich lesson on a large class list.
          row.ontoggle = () => {
            if (!row.open || !row.isConnected) return;
            row.ontoggle = null;
            const url = URL.createObjectURL(new Blob([r.html], { type: 'text/html' }));
            previews.push(url);
            const peek = add(actions, 'a', 'Try this lesson', 'btn');
            peek.href = 'packets-try.html#' + url;
            peek.target = '_blank';
            peek.rel = 'noopener';
            actions.prepend(peek);
          };
        }
        button(actions, 'Save a preview', () => save('Preview.html', r.html, 'text/html')).className = 'bare';
      } catch (e) {
        const reason = e.message || 'Change the material or choose a different activity.';
        issue(v, reason, true);
        row.setAttribute('data-cvd-cue', 'version-fix');
        title.textContent += ' · Needs a fix';
        add(row, 'p', reason);
      }
      const edit = add(row, 'div');
      const listType = v.input && kit.material(p.focus);
      adjustLesson(edit, v.codes, listType);
      cards.push({ row, names, edit, codes: v.codes, listType });
    }
    const total = lesson.included.length, all = ready === total;
    const checks = $('checks'), definitions = meanings.size > 0;
    show('checks', !!issues.size || definitions);
    const labels = {words:'Edit words', facts:'Edit math facts', passage:'Edit passage', manip:'Edit visual math problems'};
    for (const item of [...issues.values()].sort((a,b) => Number(b.blocked) - Number(a.blocked))) {
      const notice = add(checks, 'div', '', 'warning');
      notice.setAttribute('data-cvd-cue', item.blocked ? 'issue-blocked' : 'issue-warning');
      add(notice, 'strong', (item.blocked ? 'Needs a fix' : item.type === 'passage' ? 'Check the recording' : 'Words left out') + ' · ' + item.codes.join(', '));
      add(notice, 'p', item.message);
      button(notice, labels[item.type], () => materials.editMaterial(item.type, item.codes[0])).className = 'bare';
      adjustLesson(notice, item.codes);
    }
    if (definitions) {
      detail(checks, 'Review word meanings (' + meanings.size + ')', [...meanings]).open = true;
      const sets = variants.filter(v => v.profile.focus === 'vocab_meaning');
      const separate = sets.filter(v => v.input).flatMap(v => v.codes);
      const wordActions = add(checks,'div','','class-tools');
      if (sets.some(v => !v.input))
        button(wordActions, separate.length ? 'Edit class words' : 'Edit vocabulary words',
          () => materials.editMaterial('words')).className = 'bare';
      if (separate.length === 1)
        button(wordActions, 'Edit words for ' + separate[0], () => materials.editMaterial('words', separate[0])).className = 'bare';
      else if (separate.length) button(wordActions, 'Edit individual lists', materials.open).className = 'bare';
    }
    say('summary', (lesson.trial ? 'One-lesson trial · ' : '') + ready + ' of ' + total + ' ready · ' + many(variants.length, 'version') +
      (lesson.mixed ? ' · ' + many(lesson.retries,'retry list') + ' · ' + (total - lesson.retries) + ' regular' : '') +
      (total < group.students.length ? ' · ' + (group.students.length - total) + ' not selected' : '') +
      (all ? '' : '. Fix the items below before sharing.'));
    show('version-search', total > 6);
    show('version-missing', false);
    show('version-status', false);
    $('version-find').oninput = () => {
      const text = foldCodeSearch($('version-find').value);
      let matches = 0;
      for (const { row, names, edit, codes, listType } of cards) {
        const found = codes.filter(code => foldCodeSearch(code).includes(text));
        row.hidden = !found.length;
        names.textContent = found.join(', ');
        // A shared version can have several students. Only offer edits for the names in view.
        if (codes.length > 1 && found.length) {
          edit.replaceChildren();
          adjustLesson(edit, found, listType);
        }
        matches += found.length;
      }
      show('version-missing', !matches);
      show('version-status', matches < total);
      say('version-status', 'Showing ' + matches + ' of ' + total + '. Sharing still includes all ' + total + ' selected students.');
    };
    $('version-find').onkeydown = ev => {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape' && $('version-find').value) {
        ev.preventDefault();
        $('version-find').value = '';
        $('version-find').oninput();
      }
    };
    $('approve').checked = false;
    requiresReview = definitions || skipped || incompleteAudio;
    const checksDone = [definitions && 'the word meanings', skipped && 'the words left out', incompleteAudio && 'the sentences without a recording'].filter(Boolean);
    say('acknowledge', 'I reviewed ' + checksDone.join(' and ') + '.');
    show('approval', requiresReview && all);
    show('share', all);
    $('share').disabled = requiresReview;
    const scriptBtn = $('class-di-script');
    const hasScript = typeof build.hasLiteracyScript === 'function' && build.hasLiteracyScript(variants);
    if (scriptBtn) {
      scriptBtn.hidden = !hasScript;
      scriptBtn.onclick = hasScript ? () => openClassScript(variants, data) : null;
    }
    syncCopyLessonOverview(variants, data);
    const teachFirst = $('class-teach-first');
    if (teachFirst) {
      const firstReady = variants.find(v => v && v.ready && v.ready.html);
      show('class-teach-first', all && !!firstReady);
      const tfScript = $('class-teach-script');
      if (tfScript) {
        tfScript.hidden = !hasScript;
        tfScript.onclick = hasScript ? () => openClassScript(variants, data) : null;
      }
      const tfScreen = $('class-teach-screen');
      if (tfScreen) {
        if (firstReady) {
          const presentUrl = URL.createObjectURL(new Blob([firstReady.ready.html], { type: 'text/html;charset=utf-8' }));
          previews.push(presentUrl);
          tfScreen.href = 'packets-try.html?present=1#' + presentUrl;
          tfScreen.hidden = false;
        } else {
          tfScreen.hidden = true;
        }
      }
      const tfSounds = $('class-teach-sounds');
      if (tfSounds) {
        const wordVariants = variants.filter(v => v && v.ready && v.profile && kit.material(v.profile.focus) === 'words');
        const classWords = [];
        const seenClassWord = new Set();
        const pushClassWord = raw => {
          const clean = String(raw || '').trim();
          const low = clean.toLowerCase();
          if (!clean || !/^[A-Za-z][A-Za-z'-]{0,23}$/.test(clean) || seenClassWord.has(low) || classWords.length >= 24) return;
          seenClassWord.add(low);
          classWords.push(clean);
        };
        for (const v of wordVariants) {
          const blocks = (v.ready.lesson && Array.isArray(v.ready.lesson.blocks)) ? v.ready.lesson.blocks : [];
          for (const b of blocks) {
            if (!b || !Array.isArray(b.items)) continue;
            for (const it of b.items) if (it && it.word) pushClassWord(it.word);
          }
          if (Array.isArray(v.ready.choices)) {
            for (const c of v.ready.choices) if (c && c.word) pushClassWord(c.word);
          }
        }
        if (wordVariants.length && !classWords.length && data && data.words) {
          for (const raw of String(data.words).split(/[\s,;]+/)) pushClassWord(raw);
        }
        if (wordVariants.length && classWords.length) {
          const langs = [...new Set(wordVariants.map(v => String((v.profile && v.profile.language) || '').trim().toLowerCase()).filter(l => l && l !== 'en' && /^[a-z]{2,3}(?:-[a-z0-9]{2,8})?$/.test(l)))];
          const l1Part = langs.length === 1 ? ('&l1=' + encodeURIComponent(langs[0])) : '';
          tfSounds.href = 'packets-make.html#rehearse=' + encodeURIComponent(classWords.join(',')) + l1Part + '&teach=words';
          tfSounds.hidden = false;
        } else {
          tfSounds.href = 'packets-make.html#teach=words';
          tfSounds.hidden = true;
        }
      }
      const tfMathStudio = $('class-teach-math-studio');
      if (tfMathStudio) {
        const MANIP_STUDIO_MAP = {
          manip_base_ten: { href: 'packets-place-value-teach.html', label: 'Teach Place Value Live' },
          manip_fraction_bars: { href: 'packets-fraction-teach.html', label: 'Teach Fraction Bars Live' },
          manip_number_line: { href: 'packets-number-line-teach.html', label: 'Teach Number Line Live' },
          manip_balance_scale: { href: 'packets-balance-teach.html', label: 'Teach Balance Scale Live' },
          manip_clock: { href: 'packets-time-teach.html', label: 'Teach Clocks Live' },
          manip_area_model: { href: 'packets-area-model-teach.html', label: 'Teach Area Model Live' },
        };
        const manipVar = variants.find(v => v && v.ready && v.profile && kit.isManipFocus && kit.isManipFocus(v.profile.focus));
        const studioMeta = manipVar ? MANIP_STUDIO_MAP[manipVar.profile.focus] : null;
        if (studioMeta) {
          tfMathStudio.href = studioMeta.href;
          tfMathStudio.textContent = studioMeta.label + ' ';
          const sr = doc.createElement('span');
          sr.className = 'sr-only';
          sr.textContent = '(opens in a new tab)';
          tfMathStudio.appendChild(sr);
          tfMathStudio.hidden = false;
        } else {
          tfMathStudio.href = 'packets-math-studio.html';
          tfMathStudio.hidden = true;
        }
      }
      const logPanel = $('class-log-panel'), logToggle = $('class-log-toggle'), logSel = $('class-log-method'), logSave = $('class-log-save');
      if (logPanel) logPanel.hidden = true;
      say('class-log-status', '');
      if (logSel && !logSel.options.length && kit.teachingMethods) fill(logSel, kit.teachingMethods);
      if (logToggle && logPanel) {
        logToggle.onclick = () => { logPanel.hidden = !logPanel.hidden; if (!logPanel.hidden && logSel) logSel.focus(); };
      }
      if (logSave && logSel && firstReady) {
        logSave.onclick = () => {
          if (!group) return;
          const allCodes = [...new Set(variants.flatMap(v => v.codes || []))].filter(Boolean);
          const entry = {
            at: Date.now(),
            date: new Date().toISOString().slice(0, 10),
            focus: firstReady.profile.focus,
            method: logSel.value || 'script',
            codes: allCodes.length ? allCodes : group.students.map(s => s.code),
            itemCount: Math.min(40, Math.max(0, Number(firstReady.ready.total) || 0))
          };
          const log = Array.isArray(group.teachingLog) ? group.teachingLog.slice() : [];
          log.push(entry);
          group.teachingLog = log.slice(-200);
          edits.update();
          say('class-log-status', 'Logged for ' + many(entry.codes.length, 'student') + '. Save class settings to keep this teaching log.');
        };
      }
    }
    go('review');
  }
  function buildLessonOverviewText(list, data) {
    const readyList = (Array.isArray(list) ? list : []).filter(v => v && v.ready && v.profile);
    if (!readyList.length) return '';
    const d = data && typeof data === 'object' ? data : {};
    const day = new Date().toISOString().slice(0, 10);
    const allSelected = [...new Set(readyList.flatMap(v => Array.isArray(v.codes) ? v.codes : []))].filter(Boolean);
    const activityNames = [];
    const seenAct = new Set();
    const pushAct = label => {
      const clean = String(label || '').trim();
      if (clean && !seenAct.has(clean)) { seenAct.add(clean); activityNames.push(clean); }
    };
    readyList.forEach(v => {
      pushAct((kit.focus && kit.focus[v.profile.focus]) || v.profile.focus);
      (Array.isArray(v._extraActivities) ? v._extraActivities : []).forEach(a => pushAct((kit.focus && kit.focus[a]) || a));
    });
    const lines = [
      'Lesson Overview \u2014 ' + day + ' (' + many(allSelected.length, 'student') + ', ' + many(readyList.length, 'group') + ')',
      'Selected activities: ' + (activityNames.length ? activityNames.join(', ') : 'Practice')
    ];
    readyList.forEach((v, idx) => {
      const p = v.profile;
      const r = v.ready;
      const eff = levels && typeof levels.effective === 'function' ? levels.effective(p.focus, p.difficulty) : p.difficulty;
      const vExtras = Array.isArray(v._extraActivities) ? v._extraActivities : [];
      const focusLabel = vExtras.length
        ? [(kit.focus && kit.focus[p.focus]) || p.focus].concat(vExtras.map(a => (kit.focus && kit.focus[a]) || a)).join(' + ')
        : ((kit.focus && kit.focus[p.focus]) || p.focus);
      const diffLabel = (kit.difficulty && kit.difficulty[eff]) || eff || '';
      const isMath = kit.isMathFocus ? kit.isMathFocus(p.focus) : (p.focus === 'math_ccc' || p.focus === 'math_rehearsal');
      const countTxt = p.focus === 'read_along'
        ? 'Full passage'
        : many(r.total, isMath ? 'fact' : 'word');
      lines.push('');
      lines.push('Group ' + (idx + 1) + ': ' + [focusLabel, diffLabel, v.targeted ? 'Retry list' : '', countTxt].filter(Boolean).join(' \u00b7 '));
      lines.push('  Students (' + (v.codes || []).length + '): ' + (v.codes || []).join(', '));
      const supportBits = [];
      if (p.language && p.language !== 'en' && kit.language && kit.language[p.language]) {
        supportBits.push('Help in ' + kit.language[p.language]);
      }
      Object.keys(kit.supports || {}).forEach(k => { if (p[k]) supportBits.push(kit.supports[k]); });
      if (supportBits.length) lines.push('  Supports: ' + supportBits.join(' \u00b7 '));
      if (p.focus === 'read_along') {
        const rawPassage = String((v.input && v.input.passage) || d.passage || '').replace(/\s+/g, ' ').trim();
        if (rawPassage) {
          lines.push('  Passage: ' + rawPassage.slice(0, 300) + (rawPassage.length > 300 ? '\u2026' : ''));
        }
      } else {
        const items = [];
        const seenItem = new Set();
        const pushItem = raw => {
          const clean = String(raw || '').trim();
          const low = clean.toLowerCase();
          if (!clean || seenItem.has(low)) return;
          seenItem.add(low);
          items.push(clean);
        };
        const blocks = (r.lesson && Array.isArray(r.lesson.blocks)) ? r.lesson.blocks : [];
        blocks.forEach(b => {
          if (!b || !Array.isArray(b.items)) return;
          b.items.forEach(it => { if (it) pushItem(it.word || it.display); });
        });
        if (!items.length && Array.isArray(r.choices)) {
          r.choices.forEach(c => { if (c && c.word) pushItem(c.word); });
        }
        if (!items.length) {
          const fallbackSrc = isMath
            ? ((v.input && v.input.facts) || d.facts || r.sample || '')
            : ((v.input && v.input.words) || d.words || r.sample || '');
          String(fallbackSrc).split(/[,;\n]+/).forEach(pushItem);
        }
        if (items.length) {
          lines.push((isMath ? '  Math facts: ' : '  Words: ') + items.join(', '));
        }
      }
    });
    if (group && Array.isArray(group.students)) {
      const selectedSet = new Set(allSelected);
      const notIncluded = group.students.map(s => s.code).filter(c => !selectedSet.has(c));
      if (notIncluded.length) {
        lines.push('');
        lines.push('Not included today: ' + notIncluded.join(', '));
      }
    }
    lines.push('');
    lines.push('Code names only. Prepared offline for classroom / substitute plans and LMS.');
    return lines.join('\n');
  }
  function syncCopyLessonOverview(list, data) {
    const reviewSec = $('review');
    if (!reviewSec) return;
    const shareBtn = $('share');
    const actionsRow = shareBtn && shareBtn.parentNode ? shareBtn.parentNode : reviewSec.querySelector('.actions:last-of-type');
    if (!actionsRow) return;
    let btn = $('class-copy-overview');
    if (!btn) {
      btn = doc.createElement('button');
      btn.type = 'button';
      btn.id = 'class-copy-overview';
      btn.className = 'btn no-print';
      btn.setAttribute('data-class-copy-overview', 'true');
      btn.textContent = 'Copy lesson overview';
      const reviseBtn = $('revise');
      if (reviseBtn && reviseBtn.parentNode === actionsRow) actionsRow.insertBefore(btn, reviseBtn);
      else actionsRow.appendChild(btn);
    }
    let statusEl = $('class-overview-status');
    if (!statusEl) {
      statusEl = doc.createElement('p');
      statusEl.id = 'class-overview-status';
      statusEl.className = 'small no-print';
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');
      statusEl.hidden = true;
      actionsRow.insertAdjacentElement('afterend', statusEl);
    }
    let boxEl = $('class-overview-box');
    if (!boxEl) {
      boxEl = doc.createElement('div');
      boxEl.id = 'class-overview-box';
      boxEl.className = 'no-print';
      boxEl.hidden = true;
      statusEl.insertAdjacentElement('afterend', boxEl);
    }
    const readyList = (Array.isArray(list) ? list : []).filter(v => v && v.ready && v.profile);
    btn.hidden = !readyList.length;
    btn.textContent = 'Copy lesson overview';
    statusEl.textContent = '';
    statusEl.hidden = true;
    boxEl.replaceChildren();
    boxEl.hidden = true;
    if (!readyList.length) { btn.onclick = null; return; }
    btn.onclick = () => {
      const plain = buildLessonOverviewText(readyList, data);
      if (!plain) return;
      const totalStudents = [...new Set(readyList.flatMap(v => Array.isArray(v.codes) ? v.codes : []))].length;
      const onOk = () => {
        boxEl.replaceChildren();
        boxEl.hidden = true;
        btn.textContent = 'Copied';
        w.setTimeout(() => { if ($('class-copy-overview')) $('class-copy-overview').textContent = 'Copy lesson overview'; }, 2000);
        statusEl.textContent = 'Copied lesson overview for ' + many(totalStudents, 'student') + ' (' + many(readyList.length, 'group') + ').';
        statusEl.hidden = false;
      };
      const onFail = () => {
        boxEl.replaceChildren();
        const area = doc.createElement('textarea');
        area.readOnly = true;
        area.rows = 8;
        area.setAttribute('aria-label', 'Lesson overview text');
        area.value = plain;
        boxEl.appendChild(area);
        boxEl.hidden = false;
        statusEl.textContent = 'Copy unavailable in this browser. Select and copy the lesson overview below.';
        statusEl.hidden = false;
        try { area.focus(); area.select(); } catch (_) {}
      };
      const sh = studioHelpers();
      if (sh && typeof sh.copyTextSafe === 'function') {
        sh.copyTextSafe(plain, doc, w, { onOk, onFail });
        return;
      }
      const viaTa = () => {
        try {
          if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
          const prev = doc.activeElement;
          const ta = doc.createElement('textarea');
          ta.value = plain;
          ta.readOnly = true;
          ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          doc.body.appendChild(ta);
          ta.focus();
          ta.select();
          let ok = false;
          try { ok = !!doc.execCommand('copy'); } catch (_) { ok = false; }
          doc.body.removeChild(ta);
          if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
          return ok;
        } catch (_) { return false; }
      };
      const fb = () => { if (viaTa()) onOk(); else onFail(); };
      if (w.navigator && w.navigator.clipboard && typeof w.navigator.clipboard.writeText === 'function') {
        w.navigator.clipboard.writeText(plain).then(onOk, fb);
      } else {
        fb();
      }
    };
  }
  let classTimerId = 0;
  let classTimerResetFn = null;
  function stopClassTimer() {
    if (classTimerId) { w.clearInterval(classTimerId); classTimerId = 0; }
  }
  function closeClassScript() {
    stopClassTimer();
    if (!$('class-script-panel') || $('class-script-panel').hidden) return;
    show('class-script-panel', false);
    doc.body.classList.remove('class-script-open');
    show('review', true);
    if ($('class-di-script') && !$('class-di-script').hidden) $('class-di-script').focus();
  }
  function openClassScript(list, data) {
    const panel = $('class-script-panel'), body = $('class-script-body'), missedBar = $('class-script-missed');
    if (!panel || !body || typeof build.classTeacherScriptData !== 'function') {
      const html = build.classTeacherScriptHtml(list, data);
      if (html) save('Class-Teacher-Script.html', html, 'text/html;charset=utf-8');
      return;
    }
    const model = build.classTeacherScriptData(list, data);
    if (!model) return;
    body.replaceChildren();
    say('class-script-status', '');
    let missedOrder = [], missedByRow = Object.create(null), okByRow = Object.create(null), rowControls = [], rowSeq = 0, filterMissedOnly = false, lastJumpIdx = -1;
    const updateMissed = () => {
      if (!missedBar) return;
      const unique = [], seen = Object.create(null), byFocus = new Map();
      missedOrder.forEach(rid => {
        const entry = missedByRow[rid];
        const lbl = entry && entry.label;
        if (!lbl) return;
        if (!seen[lbl]) { seen[lbl] = true; unique.push(lbl); }
        if (entry.focus && entry.focus !== 'read_along') {
          if (!byFocus.has(entry.focus)) byFocus.set(entry.focus, { items: new Set(), codes: new Set() });
          const bucket = byFocus.get(entry.focus);
          bucket.items.add(lbl);
          (entry.codes || []).forEach(c => bucket.codes.add(c));
        }
      });
      const okCount = Object.keys(okByRow).length;
      if (!unique.length) filterMissedOnly = false;
      rowControls.forEach(rc => {
        rc.li.hidden = !!(filterMissedOnly && unique.length > 0 && !rc.li.classList.contains('is-tally-miss'));
      });
      missedBar.replaceChildren();
      if (!unique.length && !okCount) { missedBar.hidden = true; return; }
      missedBar.hidden = false;
      const sumPill = add(missedBar, 'span', 'Got it: ' + okCount + ' \u00b7 Ask again: ' + unique.length, 'small');
      sumPill.setAttribute('data-class-tally-summary', '1');
      if (unique.length) {
        missedBar.appendChild(doc.createTextNode(' '));
        add(missedBar, 'strong', 'Ask again before closing (' + unique.length + '): ');
        add(missedBar, 'span', unique.join(', '));
        const filterBtn = button(missedBar, filterMissedOnly ? 'Show all' : ('Show missed only (' + unique.length + ')'), () => {
          filterMissedOnly = !filterMissedOnly;
          updateMissed();
        });
        filterBtn.setAttribute('data-class-filter-missed', '1');
        filterBtn.setAttribute('aria-pressed', String(filterMissedOnly));
        const jumpBtn = button(missedBar, 'Jump to missed', () => {
          const missIndices = [];
          rowControls.forEach((rc, ri) => { if (rc.li.classList.contains('is-tally-miss')) missIndices.push(ri); });
          if (!missIndices.length) return;
          let nextIdx = missIndices.find(i => i > lastJumpIdx);
          if (nextIdx == null) nextIdx = missIndices[0];
          lastJumpIdx = nextIdx;
          const target = rowControls[nextIdx];
          if (target) {
            if (typeof target.li.scrollIntoView === 'function') safeScrollIntoView(target.li, { block: 'center' });
            if (target.missBtn && typeof target.missBtn.focus === 'function') target.missBtn.focus();
          }
        });
        jumpBtn.setAttribute('data-class-jump-missed', '1');
        const litWords = unique.filter(u => {
          const s = String(u || '').trim();
          return /^[A-Za-z][A-Za-z' -]{0,22}$/.test(s) && s.split(/\s+/).length <= 2;
        }).slice(0, 12);
        if (litWords.length) {
          const wcDrill = add(missedBar, 'a', 'Word-Card DI drill', 'btn');
          wcDrill.setAttribute('data-class-word-cards-drill', '1');
          wcDrill.href = 'packets-present-export.html#words=' + encodeURIComponent(litWords.join(',')) + '&script=1';
          wcDrill.target = '_blank';
          wcDrill.rel = 'noopener';
          const singleLit = litWords.filter(w => /^[A-Za-z][A-Za-z'-]{0,23}$/.test(w));
          if (singleLit.length) {
            const blDrill = add(missedBar, 'a', 'Blend missed words (' + singleLit.length + ')', 'btn');
            blDrill.setAttribute('data-class-blend-missed', '1');
            blDrill.href = 'packets-make.html#rehearse=' + encodeURIComponent(singleLit.join(',')) + '&teach=words';
            blDrill.target = '_blank';
            blDrill.rel = 'noopener';
            const litCodes = [];
            byFocus.forEach((bkt, foc) => {
              if (!(kit.isMathFocus ? kit.isMathFocus(foc) : (foc === 'math_ccc' || foc === 'math_rehearsal'))) {
                bkt.codes.forEach(c => { if (litCodes.indexOf(c) < 0 && litCodes.length < 6) litCodes.push(c); });
              }
            });
            const litTail = litCodes.length ? ('&learners=' + encodeURIComponent(litCodes.join(','))) : '';
            const spDrill = add(missedBar, 'a', 'Teach spelling live', 'btn');
            spDrill.setAttribute('data-class-missed-spelling-live', '1');
            spDrill.href = 'packets-spelling-teach.html#words=' + encodeURIComponent(singleLit.join(',')) + litTail;
            spDrill.target = '_blank';
            spDrill.rel = 'noopener';
            const vocDrill = add(missedBar, 'a', 'Teach vocab live', 'btn');
            vocDrill.setAttribute('data-class-missed-vocab-live', '1');
            vocDrill.href = 'packets-vocab-teach.html#words=' + encodeURIComponent(litWords.join(',')) + litTail;
            vocDrill.target = '_blank';
            vocDrill.rel = 'noopener';
            if (singleLit.some(w => w.length >= 6)) {
              const moDrill = add(missedBar, 'a', 'Peel morphemes live', 'btn');
              moDrill.setAttribute('data-class-missed-morphology-live', '1');
              moDrill.href = 'packets-morphology-teach.html#words=' + encodeURIComponent(singleLit.join(',')) + litTail;
              moDrill.target = '_blank';
              moDrill.rel = 'noopener';
            }
            const litOqLines = singleLit.slice(0, 12).map(w => 'Read, spell, and use "' + w + '" in a complete sentence.').join('\n');
            const litOq = add(missedBar, 'a', 'Offline / paper exit ticket', 'btn');
            litOq.setAttribute('data-class-missed-lit-offline-quiz', '1');
            litOq.href = 'packets-quiz-export.html#form-title=' + encodeURIComponent('Class Follow-Up Exit Ticket') + '&form-lines=' + encodeURIComponent(litOqLines);
            litOq.target = '_blank';
            litOq.rel = 'noopener';
          }
        }
        const missedMathFacts = unique.filter(u => /^\d{1,3}\s*[+\-\u2212\u00D7xX*\u00F7/]\s*\d{1,3}$/.test(String(u || '').trim())).slice(0, 12);
        if (missedMathFacts.length) {
          const mathCodes = [];
          byFocus.forEach((bkt, foc) => {
            if (kit.isMathFocus ? kit.isMathFocus(foc) : (foc === 'math_ccc' || foc === 'math_rehearsal')) {
              bkt.codes.forEach(c => { if (mathCodes.indexOf(c) < 0 && mathCodes.length < 6) mathCodes.push(c); });
            }
          });
          const liveMathDrill = add(missedBar, 'a', 'Teach missed facts live', 'btn');
          liveMathDrill.setAttribute('data-class-missed-math-live', '1');
          liveMathDrill.href = 'packets-math-teach.html#rehearse=' + encodeURIComponent(missedMathFacts.join(','))
            + (mathCodes.length ? ('&learner=' + encodeURIComponent(mathCodes.join(', '))) : '');
          liveMathDrill.target = '_blank';
          liveMathDrill.rel = 'noopener';
          const checkMathDrill = add(missedBar, 'a', 'Quick check on missed facts', 'btn');
          checkMathDrill.setAttribute('data-class-missed-math-check', '1');
          checkMathDrill.href = 'packets-check.html#own=' + encodeURIComponent(missedMathFacts.join('\n'));
          checkMathDrill.target = '_blank';
          checkMathDrill.rel = 'noopener';
          const mathOqLines = missedMathFacts.slice(0, 12).map(expr => {
            const fm = /^(\d{1,3})\s*([+\-\u2212\u00D7xX*\u00F7/])\s*(\d{1,3})$/.exec(String(expr || '').trim());
            if (!fm) return '';
            const fa = Number(fm[1]), fop = fm[2], fb = Number(fm[3]);
            let fans = NaN, fsym = fop;
            if (fop === '+') { fans = fa + fb; fsym = '+'; }
            else if (fop === '-' || fop === '\u2212') { fans = fa - fb; fsym = '\u2212'; }
            else if (fop === '\u00D7' || fop === 'x' || fop === 'X' || fop === '*') { fans = fa * fb; fsym = '\u00D7'; }
            else if (fb !== 0 && fa % fb === 0) { fans = fa / fb; fsym = '\u00F7'; }
            if (!isFinite(fans) || fans < 0) return '';
            const fDist = [];
            [fans + 1, fans - 1, fans + 2, fans + 10, fans + 3].forEach(c => {
              if (c >= 0 && c !== fans && fDist.indexOf(c) < 0 && fDist.length < 3) fDist.push(c);
            });
            return 'What is ' + fa + ' ' + fsym + ' ' + fb + '? | *' + fans + ' | ' + fDist.join(' | ');
          }).filter(Boolean).join('\n');
          if (mathOqLines) {
            const mathOq = add(missedBar, 'a', 'Offline / paper exit ticket', 'btn');
            mathOq.setAttribute('data-class-missed-math-offline-quiz', '1');
            mathOq.href = 'packets-quiz-export.html#form-title=' + encodeURIComponent('Class Missed Math Facts Exit Ticket') + '&form-lines=' + encodeURIComponent(mathOqLines);
            mathOq.target = '_blank';
            mathOq.rel = 'noopener';
          }
        }
      }
      if (byFocus.size) {
        const prac = button(missedBar, 'Practice missed items', () => {
          const [firstFocus, bucket] = byFocus.entries().next().value;
          const itemsArr = [...bucket.items].slice(0, 40);
          const codesArr = [...bucket.codes];
          const students = codesArr.map(code => {
            const s = group && group.students.find(st => st.code === code);
            const resolved = s ? kit.resolve(group, s) : { ...kit.defaults };
            return { code, profile: { ...resolved, focus: firstFocus, count: Math.min(40, itemsArr.length) } };
          });
          if (!students.length) return;
          const roster = kit.roster({ kind: kit.kind, version: 1, students });
          closeClassScript();
          openDraft({ roster, inputs: { [kit.material(firstFocus)]: itemsArr.join(', ') }, targeted: true });
        });
        prac.id = 'class-script-practice-missed';
      }
      const copyViaTextarea = text => {
        try {
          if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
          const prev = doc.activeElement;
          const ta = doc.createElement('textarea');
          ta.value = String(text);
          ta.readOnly = true;
          ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          doc.body.appendChild(ta);
          ta.focus();
          ta.select();
          let ok = false;
          try { ok = !!doc.execCommand('copy'); } catch (_) { ok = false; }
          doc.body.removeChild(ta);
          if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
          return ok;
        } catch (_) { return false; }
      };
      const copyBtn = button(missedBar, 'Copy tally', () => {
        const summaryText = 'Class Teacher Script \u2014 Got it: ' + okCount + ', Ask again: ' + unique.length
          + (unique.length ? (' (' + unique.join(', ') + ')') : '') + '.';
        const onOk = () => say('class-script-status', 'Copied live tally summary.');
        const onFail = () => say('class-script-status', summaryText);
        const sh = studioHelpers();
        if (sh && typeof sh.copyTextSafe === 'function') {
          sh.copyTextSafe(summaryText, doc, w, { onOk, onFail });
          return;
        }
        const fb = () => { if (copyViaTextarea(summaryText)) onOk(); else onFail(); };
        if (w.navigator && w.navigator.clipboard && typeof w.navigator.clipboard.writeText === 'function') {
          w.navigator.clipboard.writeText(summaryText).then(onOk, fb);
        } else {
          fb();
        }
      });
      copyBtn.setAttribute('data-class-copy-tally', '1');
      const csvBtn = button(missedBar, 'Download tally (.csv)', () => {
        const csvCell = v => {
          let s = String(v == null ? '' : v);
          if (/^[ \t\r\n]*[=+\-@|]|^[\t\r]/.test(s)) s = "'" + s;
          return '"' + s.replace(/"/g, '""') + '"';
        };
        const day = new Date().toISOString().slice(0, 10);
        const lines = [['date', 'script', 'group', 'item', 'status'].map(csvCell).join(',')];
        rowControls.forEach(rc => {
          const st = rc.li.classList.contains('is-tally-ok') ? 'Got it' : (rc.li.classList.contains('is-tally-miss') ? 'Ask again' : '');
          if (!st) return;
          lines.push([day, 'Class Teacher Script', rc.group || '', rc.label || '', st].map(csvCell).join(','));
        });
        save('class-teacher-tally-' + day + '.csv', '\ufeff' + lines.join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
        say('class-script-status', 'Downloaded live tally CSV.');
      });
      csvBtn.setAttribute('data-class-download-tally-csv', '1');
      const clr = button(missedBar, 'Clear marks', () => {
        missedOrder = [];
        missedByRow = Object.create(null);
        okByRow = Object.create(null);
        filterMissedOnly = false;
        lastJumpIdx = -1;
        rowControls.forEach(rc => {
          rc.li.hidden = false;
          rc.li.classList.remove('is-tally-ok', 'is-tally-miss');
          rc.okBtn.setAttribute('aria-pressed', 'false');
          rc.missBtn.setAttribute('aria-pressed', 'false');
        });
        updateMissed();
      });
      clr.className = 'bare';
    };
    updateMissed();

    add(body, 'h3', '1. Group routing overview');
    if (model.groups && model.groups.length) {
      const studioKeyForFocus = foc => {
        const f = String(foc || '').toLowerCase();
        if (f === 'math_ccc' || f === 'math_rehearsal') return 'math';
        if (f === 'math_comp_practice') return 'place_value';
        if (f === 'missing_number') return 'balance';
        if (f === 'math_visual_routine') return 'visual_math';
        if (f === 'math_secondary') return 'math_secondary';
        if (f === 'vocab_meaning' || f === 'vocab_cloze') return 'vocab';
        if (f === 'syllable_blending' || f === 'syllable_counting') return 'morphology';
        if (f === 'orthography' || f === 'mapping' || f === 'missing_letter' || f === 'decoding') return 'spelling';
        if (f === 'read_along' || f === 'maze_reading') return 'fluency';
        if (f === 'tiered_writing') return 'sentence';
        if (/^(?:blending|segmentation|manipulation|isolation|rhyming|word_families|sound_sort)$/.test(f)) return 'chain';
        return 'phonics';
      };
      const lbSteps = [];
      const lbLearners = [];
      const lbWords = [];
      const lbMins = model.groups.length <= 2 ? 6 : 5;
      model.groups.slice(0, 6).forEach(g => {
        const sk = studioKeyForFocus(g.focus);
        (g.codes || []).forEach(c => { if (c && lbLearners.indexOf(c) < 0 && lbLearners.length < 6) lbLearners.push(c); });
        if (sk !== 'math') {
          (g.items || []).forEach(it => {
            const wTxt = String((it && it.primary) || '').trim();
            if (/^[A-Za-z][A-Za-z'-]{1,23}$/.test(wTxt) && lbWords.indexOf(wTxt) < 0 && lbWords.length < 16) lbWords.push(wTxt);
          });
        }
        const sTitle = ('Group ' + g.index + ' - ' + String(g.focusName || 'Focus')).replace(/\|/g, '-').slice(0, 88);
        const sNote = ('Students: ' + (g.codes || []).join(', ')).replace(/\|/g, '-').slice(0, 160);
        lbSteps.push([lbMins, sTitle, sk, sNote].join(' | '));
      });
      if (lbSteps.length) {
        const lbParts = [
          'title=' + encodeURIComponent('Class Small-Group DI Block'),
          'steps=' + encodeURIComponent(lbSteps.join('\n')),
        ];
        if (lbLearners.length) lbParts.push('learners=' + encodeURIComponent(lbLearners.join(',')));
        if (lbWords.length) lbParts.push('words=' + encodeURIComponent(lbWords.join(',')));
        const lbWrap = add(body, 'p', undefined, 'no-print');
        const lbLaunch = add(lbWrap, 'a', 'Launch live Lesson Block', 'btn');
        lbLaunch.setAttribute('data-class-lesson-block-launch', '1');
        lbLaunch.href = 'packets-lesson-block.html#' + lbParts.join('&');
        lbLaunch.target = '_blank';
        lbLaunch.rel = 'noopener';
      }
    }
    const tbl = add(body, 'table', undefined, 'cs-table');
    tbl.setAttribute('aria-label', 'Class small-group routing summary');
    const thead = add(tbl, 'thead');
    const htr = add(thead, 'tr');
    ['Group', 'Focus & level', 'Code names', 'Items'].forEach(h => { const th = add(htr, 'th', h); th.scope = 'col'; });
    const tbody = add(tbl, 'tbody');
    model.groups.forEach(g => {
      const tr = add(tbody, 'tr');
      add(tr, 'td', 'Group ' + g.index);
      add(tr, 'td', g.focusName + (g.diffName ? ' · ' + g.diffName : ''));
      add(tr, 'td', g.codes.join(', '));
      add(tr, 'td', g.countTxt);
    });

    add(body, 'h3', '2. Group-by-group prompts');
    add(body, 'p', 'Record + (right on the first try) or \u2212 (missed, ask again before closing).', 'small');
    const classKbdHint = add(body, 'p', 'Keyboard tally: press + (Got it), \u2212 (Ask again), \u2191/\u2193 (move rows), F (missed only).', 'small no-print');
    classKbdHint.setAttribute('data-di-kbd-hint', '1');
    model.groups.forEach(g => {
      const sec = add(body, 'section', undefined, 'cs-group');
      add(sec, 'h3', 'Group ' + g.index + ': ' + g.focusName + (g.diffName ? ' · ' + g.diffName : ''));
      add(sec, 'p', 'Students: ' + g.codes.join(', ') + (g.desc ? ' · ' + g.desc : ''), 'small');
      if ((g.focus === 'math_ccc' || g.focus === 'math_rehearsal') && g.items.length) {
        const groupLiveBtn = add(sec, 'a', 'Teach group live on screen', 'btn no-print');
        groupLiveBtn.setAttribute('data-class-math-teach-live', '1');
        groupLiveBtn.href = 'packets-math-teach.html#rehearse='
          + encodeURIComponent(g.items.slice(0, 12).map(it => it.primary).join(','))
          + (g.codes.length ? ('&learner=' + encodeURIComponent(g.codes.slice(0, 6).join(', '))) : '');
        groupLiveBtn.target = '_blank';
        groupLiveBtn.rel = 'noopener';
      } else if (g.focus === 'math_comp_practice' && g.items.length) {
        const groupCompBtn = add(sec, 'a', 'Teach computation live', 'btn no-print');
        groupCompBtn.setAttribute('data-class-math-comp-live', '1');
        groupCompBtn.href = 'packets-place-value-teach.html#problems='
          + encodeURIComponent(g.items.slice(0, 12).map(it => it.primary).join('\n'))
          + (g.codes.length ? ('&learners=' + encodeURIComponent(g.codes.slice(0, 6).join(','))) : '');
        groupCompBtn.target = '_blank';
        groupCompBtn.rel = 'noopener';
      } else if (g.focus === 'missing_number' && g.items.length) {
        const groupBalBtn = add(sec, 'a', 'Teach equations live', 'btn no-print');
        groupBalBtn.setAttribute('data-class-math-balance-live', '1');
        groupBalBtn.href = 'packets-balance-teach.html#problems='
          + encodeURIComponent(g.items.slice(0, 12).map(it => it.primary).join('\n'))
          + (g.codes.length ? ('&learners=' + encodeURIComponent(g.codes.slice(0, 6).join(','))) : '');
        groupBalBtn.target = '_blank';
        groupBalBtn.rel = 'noopener';
      } else if (g.focus === 'math_visual_routine' && g.items.length) {
        const groupVisBtn = add(sec, 'a', 'Open Visual Math Lessons', 'btn no-print');
        groupVisBtn.setAttribute('data-class-math-visual-live', '1');
        groupVisBtn.href = 'packets-math-routines.html#problems='
          + encodeURIComponent(g.items.slice(0, 12).map(it => it.primary).join('\n'))
          + (g.codes.length ? ('&learners=' + encodeURIComponent(g.codes.slice(0, 6).join(','))) : '');
        groupVisBtn.target = '_blank';
        groupVisBtn.rel = 'noopener';
      } else if (g.focus === 'math_secondary' && g.items.length) {
        const groupSecBtn = add(sec, 'a', 'Open Grades 6\u201312 Interactive Math Studio', 'btn no-print');
        groupSecBtn.setAttribute('data-class-math-secondary-live', '1');
        groupSecBtn.href = 'packets-math-secondary.html#problems='
          + encodeURIComponent(g.items.slice(0, 12).map(it => it.primary).join('\n'))
          + (g.codes.length ? ('&learners=' + encodeURIComponent(g.codes.slice(0, 6).join(','))) : '');
        groupSecBtn.target = '_blank';
        groupSecBtn.rel = 'noopener';
      } else if ((g.focus === 'vocab_meaning' || g.focus === 'vocab_cloze') && g.items.length) {
        const groupVocBtn = add(sec, 'a', 'Teach vocab live', 'btn no-print');
        groupVocBtn.setAttribute('data-class-vocab-teach-live', '1');
        groupVocBtn.href = 'packets-vocab-teach.html#words='
          + encodeURIComponent(g.items.slice(0, 12).map(it => it.primary).join(','))
          + (g.codes.length ? ('&learners=' + encodeURIComponent(g.codes.slice(0, 6).join(','))) : '');
        groupVocBtn.target = '_blank';
        groupVocBtn.rel = 'noopener';
      } else if ((g.focus === 'orthography' || g.focus === 'mapping' || g.focus === 'missing_letter' || g.focus === 'decoding') && g.items.length) {
        const groupSpBtn = add(sec, 'a', 'Teach spelling live', 'btn no-print');
        groupSpBtn.setAttribute('data-class-spelling-teach-live', '1');
        groupSpBtn.href = 'packets-spelling-teach.html#words='
          + encodeURIComponent(g.items.slice(0, 12).map(it => it.primary).join(','))
          + (g.codes.length ? ('&learners=' + encodeURIComponent(g.codes.slice(0, 6).join(','))) : '');
        groupSpBtn.target = '_blank';
        groupSpBtn.rel = 'noopener';
      } else if ((g.focus === 'syllable_blending' || g.focus === 'syllable_counting') && g.items.length) {
        const groupMoBtn = add(sec, 'a', 'Peel morphemes live', 'btn no-print');
        groupMoBtn.setAttribute('data-class-morphology-teach-live', '1');
        groupMoBtn.href = 'packets-morphology-teach.html#words='
          + encodeURIComponent(g.items.slice(0, 12).map(it => it.primary).join(','))
          + (g.codes.length ? ('&learners=' + encodeURIComponent(g.codes.slice(0, 6).join(','))) : '');
        groupMoBtn.target = '_blank';
        groupMoBtn.rel = 'noopener';
      }
      if ((g.focus === 'vocab_meaning' || g.focus === 'vocab_cloze' || g.focus === 'decoding' || g.focus === 'orthography') && g.items.some(it => /^[A-Za-z]{6,}$/.test(String((it && it.primary) || '').trim()))) {
        const groupMoExtra = add(sec, 'a', 'Peel morphemes live', 'btn no-print');
        groupMoExtra.setAttribute('data-class-morphology-teach-live', '1');
        groupMoExtra.href = 'packets-morphology-teach.html#words='
          + encodeURIComponent(g.items.slice(0, 12).map(it => it.primary).filter(w => /^[A-Za-z][A-Za-z'-]{1,23}$/.test(String(w || '').trim())).join(','))
          + (g.codes.length ? ('&learners=' + encodeURIComponent(g.codes.slice(0, 6).join(','))) : '');
        groupMoExtra.target = '_blank';
        groupMoExtra.rel = 'noopener';
      }
      const turns = add(sec, 'ul', undefined, 'cs-turns');
      [['My turn', g.model], ['Together', g.lead], ['Your turn', g.test]].forEach(([lbl, txt]) => {
        const li = add(turns, 'li');
        add(li, 'strong', lbl + ': ');
        li.appendChild(doc.createTextNode('\u201c' + txt + '\u201d'));
      });
      if (g.passage) {
        add(sec, 'div', g.passage.slice(0, 1200) + (g.passage.length > 1200 ? '\u2026' : ''), 'cs-passage');
      } else if (g.items.length) {
        const ul = add(sec, 'ul', undefined, 'cs-items');
        g.items.forEach(it => {
          const rid = 'cs' + (++rowSeq);
          const li = add(ul, 'li', undefined, 'cs-item');
          const txt = add(li, 'span');
          add(txt, 'strong', it.primary);
          if (it.secondary) txt.appendChild(doc.createTextNode(': ' + it.secondary));
          const liveWrap = add(li, 'span', undefined, 'cs-tally no-print');
          liveWrap.setAttribute('role', 'group');
          liveWrap.setAttribute('aria-label', 'Record ' + it.primary);
          const okBtn = add(liveWrap, 'button', '+', 'cs-tally-btn');
          okBtn.type = 'button';
          okBtn.setAttribute('data-di-mark', 'ok');
          okBtn.setAttribute('aria-pressed', 'false');
          okBtn.setAttribute('aria-label', it.primary + ': right on first try');
          const missBtn = add(liveWrap, 'button', '\u2212', 'cs-tally-btn');
          missBtn.type = 'button';
          missBtn.setAttribute('data-di-mark', 'miss');
          missBtn.setAttribute('aria-pressed', 'false');
          missBtn.setAttribute('aria-label', it.primary + ': missed, ask again');
          okBtn.onclick = () => {
            const next = okBtn.getAttribute('aria-pressed') !== 'true';
            okBtn.setAttribute('aria-pressed', String(next));
            missBtn.setAttribute('aria-pressed', 'false');
            li.classList.toggle('is-tally-ok', next);
            li.classList.remove('is-tally-miss');
            if (next) okByRow[rid] = true; else delete okByRow[rid];
            delete missedByRow[rid];
            updateMissed();
          };
          missBtn.onclick = () => {
            const next = missBtn.getAttribute('aria-pressed') !== 'true';
            missBtn.setAttribute('aria-pressed', String(next));
            okBtn.setAttribute('aria-pressed', 'false');
            li.classList.toggle('is-tally-miss', next);
            li.classList.remove('is-tally-ok');
            delete okByRow[rid];
            if (next) {
              if (!missedOrder.includes(rid)) missedOrder.push(rid);
              missedByRow[rid] = { label: it.primary, focus: g.focus, codes: g.codes };
            } else {
              delete missedByRow[rid];
            }
            updateMissed();
          };
          const rowIdx = rowControls.length;
          const onClassKey = ev => {
            if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
            const k = ev.key;
            if (k === '+' || k === '=') {
              ev.preventDefault();
              if (okBtn.getAttribute('aria-pressed') !== 'true') okBtn.click();
              const nxt = rowControls[rowIdx + 1];
              if (nxt && nxt.okBtn && typeof nxt.okBtn.focus === 'function') nxt.okBtn.focus();
            } else if (k === '-' || k === '_') {
              ev.preventDefault();
              if (missBtn.getAttribute('aria-pressed') !== 'true') missBtn.click();
              const nxt = rowControls[rowIdx + 1];
              if (nxt && nxt.missBtn && typeof nxt.missBtn.focus === 'function') nxt.missBtn.focus();
            } else if (k === 'ArrowDown' || k === 'ArrowUp') {
              ev.preventDefault();
              const nxt = rowControls[rowIdx + (k === 'ArrowDown' ? 1 : -1)];
              if (nxt) {
                const targetBtn = ev.currentTarget === missBtn ? nxt.missBtn : nxt.okBtn;
                if (targetBtn && typeof targetBtn.focus === 'function') targetBtn.focus();
              }
            }
          };
          okBtn.addEventListener('keydown', onClassKey);
          missBtn.addEventListener('keydown', onClassKey);
          rowControls.push({ li, okBtn, missBtn, label: it.primary, group: 'Group ' + g.index + ': ' + g.focusName });
          add(li, 'span', '[ ] +   [ ] \u2212', 'cs-tally-print');
        });
      }
    });

    add(body, 'h3', '3. Fix a miss right away (4 steps)');
    const olFix = add(body, 'ol');
    [
      'My turn: Give the exact sound, word, or meaning clearly right away.',
      'Together: Say or read it together once or twice until firm.',
      'Your turn: Ask the student to try the same item independently.',
      'Come back later: Move on for two items, then return to every item with a minus sign before closing.'
    ].forEach(stepTxt => add(olFix, 'li', stepTxt));

    if ($('class-script-print')) $('class-script-print').onclick = () => { if (typeof w.print === 'function') w.print(); };
    if ($('class-script-copy')) $('class-script-copy').onclick = () => {
      const plain = build.classTeacherScriptText(list, data);
      const done = () => say('class-script-status', 'Copied the Class Teacher Script.');
      const fail = () => say('class-script-status', 'Copy unavailable in this browser; use Print or Download HTML.');
      const sh = studioHelpers();
      if (sh && typeof sh.copyTextSafe === 'function') {
        sh.copyTextSafe(plain, doc, w, { onOk: done, onFail: fail });
        return;
      }
      const viaTa = () => {
        try {
          if (!doc || !doc.body || typeof doc.execCommand !== 'function') return false;
          const prev = doc.activeElement;
          const ta = doc.createElement('textarea');
          ta.value = String(plain);
          ta.readOnly = true;
          ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          doc.body.appendChild(ta);
          ta.focus();
          ta.select();
          let ok = false;
          try { ok = !!doc.execCommand('copy'); } catch (_) { ok = false; }
          doc.body.removeChild(ta);
          if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
          return ok;
        } catch (_) { return false; }
      };
      const fb = () => { if (viaTa()) done(); else fail(); };
      if (w.navigator && w.navigator.clipboard && typeof w.navigator.clipboard.writeText === 'function') {
        w.navigator.clipboard.writeText(plain).then(done, fb);
      } else {
        fb();
      }
    };
    if ($('class-script-download')) $('class-script-download').onclick = () => {
      const html = build.classTeacherScriptHtml(list, data);
      if (html) {
        save('Class-Teacher-Script.html', html, 'text/html;charset=utf-8');
        say('class-script-status', 'Downloaded Class-Teacher-Script.html.');
      }
    };
    if ($('class-script-drive')) $('class-script-drive').onclick = () => {
      const html = build.classTeacherScriptHtml(list, data);
      if (!html) return;
      if (!w.AlloPacketHandoff || typeof w.AlloPacketHandoff.redirect !== 'function') {
        say('class-script-status', 'Download the HTML file first, then open Send to Google Drive.');
        return;
      }
      const enc = typeof w.TextEncoder === 'function' ? new w.TextEncoder() : new TextEncoder();
      const bytes = enc.encode(html);
      w.AlloPacketHandoff.redirect(
        { name: 'Class-Teacher-Script.html', bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
        'packets-drive.html',
        '#deliver-file'
      ).catch(() => say('class-script-status', 'Could not hand off to Send to Google Drive. Use Download HTML instead.'));
    };
    if ($('class-script-back')) $('class-script-back').onclick = closeClassScript;
    const actionsRow = panel.querySelector('.actions');
    if (actionsRow) {
      let timerWrap = actionsRow.querySelector('[data-di-timer-wrap="1"]');
      if (!timerWrap) {
        timerWrap = doc.createElement('span');
        timerWrap.className = 'cs-di-timer no-print';
        timerWrap.setAttribute('data-di-timer-wrap', '1');
        timerWrap.setAttribute('role', 'group');
        timerWrap.setAttribute('aria-label', 'Small-group pacing timer');
        const sel = doc.createElement('select');
        sel.setAttribute('aria-label', 'Pacing timer minutes');
        sel.setAttribute('data-di-timer-preset', '1');
        [['120', '2 min'], ['180', '3 min'], ['300', '5 min'], ['600', '10 min']].forEach(([val, lbl]) => {
          const opt = doc.createElement('option');
          opt.value = val;
          opt.textContent = lbl;
          if (val === '600') opt.selected = true;
          sel.appendChild(opt);
        });
        const readout = doc.createElement('span');
        readout.className = 'small';
        readout.setAttribute('data-di-timer-readout', '1');
        readout.textContent = '10:00';
        const toggleBtn = doc.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'btn';
        toggleBtn.setAttribute('data-di-timer-toggle', '1');
        toggleBtn.setAttribute('aria-pressed', 'false');
        toggleBtn.textContent = 'Start';
        const resetBtn = doc.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'bare';
        resetBtn.setAttribute('data-di-timer-reset', '1');
        resetBtn.textContent = 'Reset';
        let presetSec = 600, remSec = 600;
        const fmtTime = sec => {
          const m = Math.floor(sec / 60), s = sec % 60;
          return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
        };
        const syncReadout = () => { readout.textContent = fmtTime(remSec); };
        const pauseTimer = () => {
          stopClassTimer();
          toggleBtn.textContent = 'Start';
          toggleBtn.setAttribute('aria-pressed', 'false');
        };
        const resetTimer = () => {
          pauseTimer();
          remSec = presetSec;
          syncReadout();
        };
        classTimerResetFn = resetTimer;
        sel.onchange = () => {
          presetSec = Number(sel.value) || 600;
          resetTimer();
        };
        toggleBtn.onclick = () => {
          if (classTimerId) { pauseTimer(); return; }
          if (remSec <= 0) remSec = presetSec;
          syncReadout();
          toggleBtn.textContent = 'Pause';
          toggleBtn.setAttribute('aria-pressed', 'true');
          classTimerId = w.setInterval(() => {
            remSec = Math.max(0, remSec - 1);
            syncReadout();
            if (remSec <= 0) {
              pauseTimer();
              say('class-script-status', 'Pacing timer finished \u2014 wrap up with your Ask-Again items.');
            }
          }, 1000);
        };
        resetBtn.onclick = resetTimer;
        timerWrap.append(sel, doc.createTextNode(' '), readout, doc.createTextNode(' '), toggleBtn, doc.createTextNode(' '), resetBtn);
        const backBtn = $('class-script-back');
        if (backBtn && backBtn.parentNode === actionsRow) actionsRow.insertBefore(timerWrap, backBtn);
        else actionsRow.appendChild(timerWrap);
      } else if (typeof classTimerResetFn === 'function') {
        classTimerResetFn();
      }
    }
    const csPanel = $('class-script-panel');
    if (csPanel) {
      csPanel.onkeydown = ev => {
        if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || csPanel.hidden || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        const tag = ev.target && ev.target.tagName ? String(ev.target.tagName).toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ev.target && ev.target.isContentEditable)) return;
        const k = String(ev.key || '');
        if (k === 't' || k === 'T') {
          const tBtn = csPanel.querySelector('[data-di-timer-toggle="1"]');
          if (tBtn && !tBtn.disabled && !tBtn.hidden) { ev.preventDefault(); tBtn.click(); return; }
        }
        if ((k === 'f' || k === 'F') && missedBar) {
          const flt = missedBar.querySelector('[data-class-filter-missed="1"]');
          if (flt) { ev.preventDefault(); flt.click(); }
        }
      };
    }

    show('review', false);
    show('class-script-panel', true);
    doc.body.classList.add('class-script-open');
    if ($('class-script-title')) $('class-script-title').focus();
  }
  focuses($('today'));
  const languages = w.AlloPacketClassDraft.languages;
  fill($('lang'), languages);
  const reading = w.AlloPacketClassReading.mount({
    $, say, show, task, problem, languages, refresh: materials.refresh,
    changed: () => drafts.changed(),
    canAttach: () => !busy && page === 'materials' && !$('passage-box').hidden
  });
  const drafts = w.AlloPacketClassDraft.mount({
    $, add, button, say, show, save, task, problem, reading, materials, edits,
    getClass: () => group, setClass, isSample: () => sampleClass
  });
  // A reusable materials file is separate from the private roster and the individual lesson draft.
  const draftHelper = w.AlloPacketTeacherDrafts;
  let missingAudio = new Map(), missingAudioLang = '';
  const sharedDraft = draftHelper?.mount({
    editor: 'class', host: 'materials', fields: 'today guided-di-warmups draft-name', clear: [],
    note: 'Only shared lesson materials and selected recordings travel with this copy. Use Save for later below for a private draft with your class and individual settings.',
    capture(media) {
      const words = !$('word-box').hidden, hasPassage = !$('passage-box').hidden;
      const passage = hasPassage ? $('passage').value : '';
      const lang = hasPassage ? $('lang').value : 'en';
      const data = {
        words: words ? $('words').value : '',
        choices: words && !$('class-choice-tools').hidden ? $('class-choices').value : '',
        facts: $('fact-box').hidden ? '' : $('facts').value,
        passage, lang, voice: '', audio: []
      };
      const recording = reading.recording;
      const hasLive = !!(passage && recording?.lang === lang);
      const hasMissing = !!(passage && missingAudio.size && missingAudioLang === lang);
      if (hasLive || hasMissing) {
        const keys = new Set();
        for (const [index, row] of w.AlloPacketReadAlong.splitPassage(passage).entries()) {
          const key = w.AlloPacketReadAlong.clipKey(row.text);
          if (keys.has(key)) continue;
          const liveClip = hasLive && recording.clips[key];
          if (liveClip) {
            keys.add(key);
            data.audio.push({ key, ref: media.add('recording','Passage sentence ' + (index + 1), liveClip),
              source: recording.clipSources[key] || 'teacher', times: recording.timings?.[key] || [] });
          } else if (hasMissing && missingAudio.has(key)) {
            const omitted = missingAudio.get(key);
            keys.add(key);
            data.audio.push({ key, ref: media.add('recording','Passage sentence ' + (index + 1), ''),
              source: omitted.source || 'teacher', times: omitted.times || [] });
          }
        }
        if (hasLive && data.audio.length) data.voice = recording.voice || '';
      }
      return data;
    },
    validate(data, media) {
      if (!draftHelper.exact(data,'words choices facts passage lang voice audio') || !Array.isArray(data.audio)
          || !Object.prototype.hasOwnProperty.call(languages, data.lang)
          || !['words','choices','facts','passage','lang','voice'].every(key => typeof data[key] === 'string')) return false;
      sharedRecording(data, media);
      return true;
    },
    apply(data, media) {
      const nextMissing = new Map();
      const recording = sharedRecording(data, media, nextMissing);
      missingAudio = nextMissing;
      missingAudioLang = nextMissing.size ? data.lang : '';
      $('words').value = data.words;
      $('class-choices').value = data.choices;
      $('facts').value = data.facts;
      reading.restore(data.passage, data.lang, recording);
      clearVersions();
      materials.open();
      drafts.changed();
    }
  });
  function sharedRecording(data, media, omitted) {
    const clips = Object.create(null), clipSources = Object.create(null), timings = Object.create(null);
    const keys = new Set(w.AlloPacketReadAlong.splitPassage(data.passage).map(row => w.AlloPacketReadAlong.clipKey(row.text)));
    for (const entry of data.audio) {
      draftHelper.check(draftHelper.exact(entry,'key ref source times') && keys.has(entry.key));
      const uri = media.get(entry.ref, 'recording');
      if (!uri) {
        if (omitted) omitted.set(entry.key, { source: entry.source, times: entry.times });
        continue;
      }
      clips[entry.key] = uri;
      clipSources[entry.key] = entry.source;
      timings[entry.key] = entry.times;
    }
    return Object.keys(clips).length ? w.AlloPacketClassRecordings.clean({
      text: data.passage, lang: data.lang, voice: data.voice, clips, clipSources, timings
    }, languages) : null;
  }
  for (const name of ['input','change','click']) $('materials').addEventListener(name,event => {
    if (event.target.closest('#teacher-draft')) return;
    if (name !== 'click') sharedDraft?.changed();
    if (!group || event.composedPath().includes($('draft-tools'))) return;
    if (name === 'click' && (!event.target.closest('button') ||
        ['make','back','recording-open','recording-make','pick-done','personal-more'].includes(event.target.id))) return;
    if (event.target.type === 'search') return;
    drafts.changed();
  });
  let classVaultSession = null;
  let vaultLoading = null;
  function loadLocalScriptOnce(src, check) {
    if (check()) return Promise.resolve(true);
    return new Promise(resolve => {
      const s = doc.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve(!!check());
      s.onerror = () => resolve(false);
      (doc.head || doc.documentElement).appendChild(s);
    });
  }
  async function ensureClassVault() {
    if (w.AlloRTIVault && w.AlloPacketQrCrypto) return w.AlloRTIVault;
    if (!vaultLoading) {
      vaultLoading = loadLocalScriptOnce('packets_qr_crypto.js', () => !!w.AlloPacketQrCrypto)
        .then(ok => ok ? loadLocalScriptOnce('packets_rti_vault.js', () => !!w.AlloRTIVault) : false)
        .then(ok => { vaultLoading = null; return ok && w.AlloRTIVault ? w.AlloRTIVault : null; });
    }
    return vaultLoading;
  }
  async function unlockClassVaultFile(vaultObj, fileName) {
    const vault = await ensureClassVault();
    if (!vault) throw Error('Could not load the passphrase unlock helper.');
    if (classVaultSession) {
      try {
        const opened = vault.openWithSession(vaultObj, classVaultSession);
        if (opened && opened.file) return opened.file;
      } catch (_) {}
    }
    const secret = w.prompt('Enter the passphrase or 20-character recovery code to unlock ' + (fileName || 'this class file') + ':');
    if (secret == null || !String(secret).trim()) throw Error('Unlock canceled.');
    const unlocked = await vault.unlock(vaultObj, secret);
    classVaultSession = unlocked.session;
    if ($('class-lock')) $('class-lock').checked = true;
    return unlocked.file;
  }
  let pendingQrWork = null;
  function openTeacherFileList(files) {
    if (!files || !files.length) return;
    task(async () => {
      say('notice', 'Checking the selected files…');
      await ensureClassOptionalScript('packets_results_reader.js');
      const opened = await w.AlloPacketClassImport.openSelection(files, kit, w.AlloPacketResults, { unlockVault: unlockClassVaultFile });
      if (opened.draft) return drafts.resume(opened.draft);
      setClass(opened.group);
      const mergedWork = pendingQrWork && !opened.work.sessions.length
        ? { sessions: pendingQrWork.sessions.slice(), skipped: pendingQrWork.skipped + opened.work.skipped }
        : pendingQrWork
          ? { sessions: opened.work.sessions.concat(pendingQrWork.sessions), skipped: opened.work.skipped + pendingQrWork.skipped }
          : opened.work;
      pendingQrWork = null;
      if ($('qr-handoff-note')) show('qr-handoff-note', false);
      progress.prime(mergedWork);
      if (opened.checklist) rememberChecklist(opened.checklist);
      if (opened.tracking) {
        tracking = opened.tracking;
        const note = many(tracking.assignments, 'assignment') + ' · ' + many(tracking.rows.length, 'student lesson') +
          (mergedWork.sessions.length ? ' · ' + many(mergedWork.sessions.length, 'local result') : '');
        say('reconnect-note', note + '. Connect to check returns. Only use files from the same class.');
        share(true);
      } else if (filePlan) fileDashboard(filePlan, 'class');
      else if (mergedWork.sessions.length) progress.open('class', [], false);
    });
  }
  function openTeacherFiles(id) {
    const picker = $(id);
    picker.onchange = () => {
      const files = Array.from(picker.files);
      picker.value = '';
      openTeacherFileList(files);
    };
    picker.click();
  }
  $('open').onclick = () => openTeacherFiles('source');
  let classroomWin = null;
  if ($('classroom-import-btn') && /^https?:$/.test(location.protocol)) {
    show('classroom-import-btn', true);
    $('classroom-import-btn').onclick = () => {
      classroomWin = w.open('classroom-import.html', '_blank');
      if (!classroomWin) problem('Allow the Google Classroom import window to open, or open classroom-import.html directly.');
    };
    w.addEventListener('message', event => {
      if (!classroomWin || event.source !== classroomWin || event.origin !== location.origin) return;
      const data = event.data;
      if (!data || typeof data !== 'object' || data.type !== 'alloflow-classroom-roster' || data.protocol !== 1 || typeof data.json !== 'string') return;
      const reply = (ok, message) => {
        try { classroomWin.postMessage({ type: 'alloflow-classroom-roster-received', ok, message }, location.origin); } catch (_) {}
      };
      const parsed = parseJsonSafe(data.json, null);
      const rawCodes = parsed && parsed.students && typeof parsed.students === 'object' && !Array.isArray(parsed.students)
        ? Object.keys(parsed.students).map(s => String(s || '').trim().replace(/\s+/g, ' ').normalize('NFC')).filter(s => kit.codeValid(s))
        : [];
      if (!rawCodes.length) {
        reply(false, 'No valid student code names were found in that Classroom roster.');
        return;
      }
      const trimmed = rawCodes.slice(0, 40);
      const extraNote = rawCodes.length > 40 ? ' (Packets loads up to 40 students per class; the first 40 will be loaded.)' : '';
      if (!w.confirm('Load ' + many(trimmed.length, 'code name') + ' from Google Classroom into Make for my class?' + extraNote)) {
        reply(false, 'Import canceled in Make for my class.');
        return;
      }
      try {
        setClass(kit.parse(trimmed.join('\n')));
        reply(true, 'Loaded ' + many(trimmed.length, 'code name') + ' into Make for my class.' + extraNote);
      } catch (e) {
        reply(false, e && e.message ? e.message : 'Could not load those code names.');
      }
    });
  }
  if ($('open-folder') && typeof w.showDirectoryPicker === 'function') {
    show('open-folder', true);
    let watchedFolderHandle = null;
    const scanClassFolder = async (dir) => {
      const collected = [];
      for await (const [, handle] of dir.entries()) {
        if (handle.kind !== 'file' || !/\.(?:json|csv|zip|txt)$/i.test(handle.name)) continue;
        collected.push(await handle.getFile());
        if (collected.length >= 101) break;
      }
      if (!collected.length) throw Error('No class settings or result files (.json, .csv, .zip, .txt) found in that folder.');
      openTeacherFileList(collected);
      return collected.length;
    };
    let rescanBtn = $('rescan-class-folder');
    if (!rescanBtn && $('open-folder').parentNode) {
      rescanBtn = doc.createElement('button');
      rescanBtn.type = 'button';
      rescanBtn.id = 'rescan-class-folder';
      rescanBtn.className = 'btn';
      rescanBtn.textContent = 'Rescan Class Folder';
      rescanBtn.hidden = true;
      rescanBtn.onclick = () => task(async () => {
        if (!watchedFolderHandle) return;
        const n = await scanClassFolder(watchedFolderHandle);
        say('notice', 'Rescanned Class Folder (' + many(n, 'file') + ').');
      });
      $('open-folder').parentNode.insertBefore(rescanBtn, $('open-folder').nextSibling);
    }
    $('open-folder').onclick = () => task(async () => {
      let dir;
      try { dir = await w.showDirectoryPicker({ mode: 'read' }); }
      catch (e) { if (e && e.name === 'AbortError') return; throw Error('Could not open that folder. Use Open class file instead.'); }
      watchedFolderHandle = dir;
      if (rescanBtn) rescanBtn.hidden = false;
      await scanClassFolder(dir);
    });
  }
  $('use').onclick = () => task(() => setClass(kit.parse($('codes').value)));
  $('sample').onclick = () => setClass(kit.roster({ kind: kit.kind, version: 1, defaults: { count: 8 },
    students: [{ code: 'BlueFox', profile: { focus: 'blending', language: 'es', largeText: true } },
      { code: 'RedPanda', profile: { focus: 'isolation', count: 4, difficulty: 'easy' } },
      { code: 'GreenOwl', profile: { focus: 'rhyming', spacing: true } },
      { code: 'GoldFinch', profile: { focus: 'isolation', difficulty: 'medium', count: 4, readingGuide: true },
        checkIn: { since: Date.now() - 4 * 86400000, before: { focus: 'isolation', difficulty: 'stretch' },
          after: { focus: 'isolation', difficulty: 'medium' }, totals: { days: 2, count: 8, right: 3 } } }] }), true);
  $('clear').onclick = () => { if (edits.canLeave(drafts.dirty())) { classVaultSession = null; showClassRecoveryCode(''); setClass(null); } };
  function classFile() {
    const file = kit.teacherFile(group, !sampleClass && $('class-totals').checked);
    if (sampleClass) for (const s of file.students) { delete s.checkIn; delete s.kept; }
    return file;
  }
  function showClassRecoveryCode(code) {
    const box = $('class-recovery-box'), out = $('class-recovery-code');
    if (!box || !out) return;
    if (!code) { box.hidden = true; out.textContent = ''; return; }
    out.textContent = code;
    box.hidden = false;
  }
  if ($('class-recovery-copy')) {
    $('class-recovery-copy').onclick = () => {
      const code = ($('class-recovery-code') && $('class-recovery-code').textContent) || '';
      if (!code) return;
      const done = () => { say('class-save-note', 'Recovery code copied to clipboard. Store it in your teaching notes.'); };
      const fail = () => { say('class-save-note', 'Select and copy the recovery code shown below.'); };
      const sh = studioHelpers();
      if (sh && typeof sh.copyTextSafe === 'function') {
        sh.copyTextSafe(code, doc, w, { onOk: done, onFail: fail });
        return;
      }
      const fallback = () => {
        const prevFocus = doc.activeElement;
        try {
          const ta = doc.createElement('textarea');
          ta.value = code;
          ta.setAttribute('readonly', '');
          ta.className = 'sr-only';
          doc.body.appendChild(ta);
          ta.focus();
          ta.select();
          const ok = doc.execCommand && doc.execCommand('copy');
          ta.remove();
          if (ok) { done(); return; }
        } catch (_) {} finally {
          if (prevFocus && typeof prevFocus.focus === 'function') { try { prevFocus.focus(); } catch (_) {} }
        }
        fail();
      };
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(code).then(done, fallback);
      } else {
        fallback();
      }
    };
  }
  if ($('class-recovery-done')) {
    $('class-recovery-done').onclick = () => {
      showClassRecoveryCode('');
      say('class-save-note', 'Recovery code hidden. Keep your saved copy with your teaching notes.');
    };
  }
  function saveClass() {
    if ($('class-lock') && $('class-lock').checked) {
      task(async () => {
        const vault = await ensureClassVault();
        if (!vault) throw Error('Passphrase lock helper could not load.');
        let recoveryCode = '';
        if (!classVaultSession) {
          const pass = w.prompt('Choose a passphrase (at least 10 characters) to lock your class file:');
          if (pass == null) return;
          const check = vault.checkPassphrase(pass);
          if (!check.ok) throw Error(check.message || 'Use a passphrase of at least 10 characters.');
          say('class-save-note', 'Locking class file…');
          const created = await vault.create(pass);
          classVaultSession = created.session;
          recoveryCode = created.recoveryCode;
        }
        const locked = vault.lock(classFile(), classVaultSession);
        save('Packets-class-settings.locked.json', JSON.stringify(locked, null, 2));
        edits.saved();
        if (recoveryCode) showClassRecoveryCode(recoveryCode);
        say('class-save-note', recoveryCode
          ? ('Saved locked class file. Copy or write down the one-time recovery code shown below: ' + recoveryCode)
          : 'Saved locked class file with this tab’s passphrase.');
      });
      return;
    }
    save('Packets-class-settings.json', JSON.stringify(classFile(), null, 2));
    edits.saved();
  }
  $('save-class').onclick = saveClass;
  const progress = w.AlloPacketClassReviewUI.mount({
    $, add, button, many, focuses, levelOptions, task, save, go, openFile, renderClass, followup, nextLesson,
    getClass: () => group,
    saveClass, onReturns:draw, preparePersonal, differentList
  });
  $('progress-open').onclick = () => progress.open('class', [], sampleClass);
  const mailResults = () => Array.from(submissions.values(),r=>r.session);
  async function reviewReturns() {
    const active = client;
    if (!active || fileFrom) throw Error('Go back to Class returns to reconnect.');
    say('notice','Checking for new work…');
    const status = await refresh(true);
    if (active !== client || !status) throw Error('Go back to Class returns to reconnect.');
    if (status.error) throw Error(status.error);
    return {sessions:mailResults(), warning:status.message};
  }
  $('progress-returns').onclick = () => progress.open('dashboard', mailResults(), false,
    client && !fileFrom ? reviewReturns : null);
  $('next').onclick = $('revise').onclick = materials.open;
  $('back').onclick = $('revise-students').onclick = () => go('class');
  $('from-passage').onclick = () => {
    const words = kit.passageWords($('passage').value);
    if (!words.length) return problem('Enter the English passage first.');
    if ($('words').value.trim() && !w.confirm('Replace the current word list with words from this passage?')) return;
    $('words').value = words.join(', ');
    $('class-choices').value = '';
    $('class-choice-tools').open = false;
    materials.refresh();
    problem('');
    $('words').focus();
  };
  if ($('fill-stage-words')) {
    $('fill-stage-words').onclick = () => task(async () => {
      const stageId = $('fill-stage-words').dataset.stage || (group && group.defaults && group.defaults.wordStage) || '';
      if (!stageId) return problem('Choose a Word stage under Class defaults first.');
      if ($('words').value.trim() && !w.confirm('Replace the current word list with words for ' + ((kit.wordStage && kit.wordStage[stageId]) || stageId) + '?')) return;
      say('notice', 'Picking words for ' + stageId + '…');
      const maxCount = group ? Math.max(8, ...group.students.map(s => kit.resolve(group, s).count || 8)) : 12;
      const picked = await build.pickStageWords(stageId, Math.min(20, maxCount));
      if (!picked.length) throw Error('No matching words were found for that word stage.');
      $('words').value = picked.join(', ');
      $('class-choices').value = '';
      $('class-choice-tools').open = false;
      materials.refresh();
      problem('');
      $('words').focus();
    });
  }
  $('make').onclick = () => {
    const lesson = materials.validate();
    if (lesson) task(() => make(lesson));
  };
  $('approve').onchange = () => { $('share').disabled = requiresReview && !$('approve').checked; };
  async function resolveClassQrOpts() {
    const input = $('class-qr-input');
    const raw = input ? input.value.trim() : '';
    if (!raw) { say('class-qr-status', ''); return null; }
    if (!w.AlloPacketQrCrypto && w.AlloPacketHandoff && typeof w.AlloPacketHandoff.ensureQrCryptoScript === 'function') {
      await w.AlloPacketHandoff.ensureQrCryptoScript(doc);
    }
    const Q = w.AlloPacketQrCrypto;
    if (!Q) throw Error('Could not load the sealed QR helper. Leave the QR box blank or reload.');
    if (/^AFPK[12]:/.test(raw)) {
      const parsed = Q.parsePublicKey(raw);
      if (!parsed) throw Error('Check the teacher public key (it starts with AFPK1: or AFPK2:).');
      say('class-qr-status', 'Sealed QR key ready (Key ID ' + parsed.fingerprint + ').');
      return { publicKey: parsed.publicKey, qrCrypto: Q };
    }
    const derived = await Q.keyFromPassword(raw);
    say('class-qr-status', 'Sealed QR password locked into student files (Key ID ' + derived.fingerprint + '). Remember this password for Collect by sealed QR.');
    return { publicKey: derived.publicKey, qrCrypto: Q };
  }
  function zipChoices(plan) {
    const size = bytes => bytes < 1000000 ? Math.ceil(bytes/1000) + ' KB' : (bytes/1000000).toFixed(1) + ' MB';
    const host = $('zip-options');
    host.replaceChildren();
    show('zip-groups', plan.parts.length > 1);
    const hasClassScript = typeof build.hasLiteracyScript === 'function'
      && build.hasLiteracyScript(variants)
      && typeof build.classTeacherScriptHtml === 'function';
    const buildQuickCards = (targetRows) => {
      if (typeof build.studentQuickStartCardsHtml !== 'function') return '';
      const qrActive = Boolean($('class-qr-input') && $('class-qr-input').value.trim());
      return build.studentQuickStartCardsHtml(variants, targetRows || plan.rows, { qrMode: qrActive, deliveryMode: 'file' });
    };
    if ($('download-quick-cards')) {
      $('download-quick-cards').onclick = () => {
        const html = buildQuickCards(plan.rows);
        if (!html) return;
        save('00-Student-Quick-Start-Cards.html', html, 'text/html;charset=utf-8');
        say('class-cards-status', 'Downloaded 00-Student-Quick-Start-Cards.html (' + many(plan.rows.length, 'card') + '). Open and print.');
      };
    }
    if ($('download-station-poster')) {
      $('download-station-poster').onclick = () => {
        if (typeof build.classroomStationPosterHtml !== 'function') return;
        const qrActive = Boolean($('class-qr-input') && $('class-qr-input').value.trim());
        const html = build.classroomStationPosterHtml(variants, { qrMode: qrActive });
        if (!html) return;
        save('00-Classroom-Station-Poster.html', html, 'text/html;charset=utf-8');
        say('class-cards-status', 'Downloaded 00-Classroom-Station-Poster.html. Open and print for your Chromebook/tablet station.');
      };
    }
    if ($('send-quick-cards-drive')) {
      $('send-quick-cards-drive').onclick = () => {
        const html = buildQuickCards(plan.rows);
        if (!html) return;
        if (!w.AlloPacketHandoff || typeof w.AlloPacketHandoff.redirect !== 'function') {
          save('00-Student-Quick-Start-Cards.html', html, 'text/html;charset=utf-8');
          say('class-cards-status', 'Downloaded 00-Student-Quick-Start-Cards.html.');
          return;
        }
        const enc = typeof w.TextEncoder === 'function' ? new w.TextEncoder() : new TextEncoder();
        const bytes = enc.encode(html);
        w.AlloPacketHandoff.redirect(
          { name: '00-Student-Quick-Start-Cards.html', bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html',
          '#deliver-file'
        ).catch(() => {
          save('00-Student-Quick-Start-Cards.html', html, 'text/html;charset=utf-8');
          say('class-cards-status', 'Could not open Send to Google Drive; downloaded locally instead.');
        });
      };
    }
    const download = (name, rows, end) => task(async () => {
      const qrOpts = await resolveClassQrOpts();
      const extraFiles = [];
      if (hasClassScript) {
        try {
          const scriptHtml = build.classTeacherScriptHtml(variants, lastReviewData || {});
          if (scriptHtml) extraFiles.push({ name: '00-Class-Teacher-Script.html', data: scriptHtml });
        } catch (_) {}
      }
      if ($('include-cards-in-zip') && $('include-cards-in-zip').checked) {
        try {
          const cardsHtml = buildQuickCards(rows);
          if (cardsHtml) extraFiles.push({ name: '00-Student-Quick-Start-Cards.html', data: cardsHtml });
        } catch (_) {}
      }
      const zip = await build.archive(rows, (done,total) =>
        say('notice', 'Preparing the ZIP · ' + done + ' of ' + total + ' files ready…'), qrOpts, extraFiles);
      save(name, zip);
      if (rows.length === plan.rows.length) drafts.completed();
      if (end) end();
    });
    say('file-count', many(plan.rows.length, 'personalized practice file') + ' ready · about ' + size(plan.bytes)
      + (hasClassScript ? ' (includes 00-Class-Teacher-Script.html)' : ''));
    $('download').onclick = () => download('Packets-student-files.zip',plan.rows);
    if (plan.parts.length < 2) return;
    for (const [i,part] of plan.parts.entries()) {
      const line = add(host,'div','','zip-option');
      const label = 'Group ' + (i+1) + ' of ' + plan.parts.length;
      add(line,'strong',label + ' · about ' + size(part.bytes));
      add(line,'p',part.rows.map(r=>r.code).join(', '),'small');
      const action = button(line, 'Save group ' + (i+1), () => download('Packets-student-files-' +
        String(i+1).padStart(2,'0') + '.zip',part.rows, () => {
        action.textContent = 'Save group ' + (i+1) + ' again';
        say('receipt-zip-' + i,'Download requested');
      }));
      const result = add(line,'span','','small');
      result.id = 'receipt-zip-' + i;
      result.setAttribute('role','status');
    }
  }
  $('share').onclick = () => {
    if (!variants.length || variants.some(v => !v.ready) || (requiresReview && !$('approve').checked)) return;
    const selected = new Set(variants.flatMap(v => v.codes));
    const codes = group.students.map(s => s.code).filter(code => selected.has(code));
    const others = group.students.map(s => s.code).filter(code => !selected.has(code));
    if (!prepared) {
      prepared = returns.prepare(group, variants);
      zipChoices(build.downloads(variants));
      $('file-tracking').open = false;
    }
    say('file-plan', 'Track ' + many(codes.length, 'selected student') + '. Answers and scores stay out of the teacher copy.');
    show('recording-link', variants.some(v => v.ready.lesson.classReading));
    $('recipients').open = !!others.length && group.students.length <= 8;
    say('recipient-label', 'For ' + codes.length + ' of ' + many(group.students.length, 'student'));
    say('recipient-names', codes.join(', '));
    say('not-included', others.length ? 'Not included today · ' + others.join(', ') : '');
    const select = $('one-code');
    select.replaceChildren(new Option('Choose a student…', ''));
    for (const code of codes) select.add(new Option(code, code));
    const single = codes.length === 1;
    say('download', single ? 'Save a ZIP copy' : 'Save student files (.zip)');
    $('download').classList.toggle('btn', !single);
    $('download').classList.toggle('bare', single);
    say('offline-tip', single ? 'Share the HTML file privately. The student can work offline and return a results file.' :
      'Unzip the folder. Give each student only their own file. They can work offline and return a results file.');
    $('one-file').open = single;
    $('one-file').classList.toggle('single', single);
    $('download').classList.toggle('btn-primary', !single);
    $('download-one').classList.toggle('btn-primary', single);
    select.hidden = $('one-file').querySelector('label').hidden = single;
    if (single) {
      select.value = codes[0];
      $('download').before($('one-file'));
    } else $('download').after($('one-file'));
    select.onchange = () => {
      $('download-one').disabled = !select.value;
      say('download-one', select.value ? 'Save file for ' + select.value : 'Save this file');
    };
    select.onchange();
    share(false);
  };
  $('download-one').onclick = () => task(async () => {
    const code = $('one-code').value, v = variants.find(item => item.codes.includes(code));
    if (!v || !v.ready) throw Error('Choose one student from this lesson.');
    const qrOpts = await resolveClassQrOpts();
    save('Practice-' + code + '.html', build.individual(v, code, qrOpts), 'text/html');
    if ($('one-code').options.length === 2) drafts.completed();
  });

  // The checklist is a separate teacher download. It never enters the student ZIP.
  function rememberChecklist(plan) {
    filePlan = plan;
    show('class-checklist', true);
  }
  function saveChecklist(plan) {
    const {received} = returns.reconcile(plan.rows, progress.work().sessions);
    const file = returns.teacherCopy(classFile(), plan, received);
    const stamp = new Date(plan.created).toISOString().slice(0,10);
    save('Packets-teacher-copy-' + stamp + '.json', JSON.stringify(file, null, 2));
    edits.saved();
    rememberChecklist(file.fileReturns);
    if (plan === prepared) prepared = filePlan;
    if (fileFrom) tracking = filePlan;
    say('notice', 'Keep this teacher copy private. Reopen it with the original results to review scores.');
  }
  function fileDashboard(plan, from) {
    reset();
    rememberChecklist(plan);
    fileFrom = from;
    tracking = plan;
    go('dashboard');
    draw();
  }
  $('class-checklist').onclick = () => fileDashboard(filePlan, 'class');
  $('file-dashboard').onclick = () => fileDashboard(prepared, 'share-panel');
  $('save-checklist').onclick = () => saveChecklist(prepared);
  $('import-fallback').onclick = $('add-returns').onclick = () => $('return-files').click();
  $('return-files').onchange = () => {
    const files = Array.from($('return-files').files);
    $('return-files').value = '';
    if (!files.length) return;
    task(async () => {
      say('notice', 'Checking the selected results…');
      await progress.addFiles(files);
      clearExample();
      if ($('return-more').open) {
        $('return-more').open = false;
        $('return-more').querySelector('summary').focus();
      }
      draw();
    });
  };

  // Connected delivery is a separate, explicit path. Never persist links or the owner credential.
  function reset() {
    clearInterval(timer);
    returnList.clear();
    polling = null;
    $('refresh').disabled = false;
    fileFrom = null;
    links.clear(); latest.clear(); submissions.clear(); closed.clear();
    downloadedReturns = 0;
    client = null; tracking = null; remaining = []; liteClassRoster = null;
    if ($('lite-class-qr')) show('lite-class-qr', false);
    if ($('lite-class-qr-status')) say('lite-class-qr-status', '');
    if ($('lite-class-pin-banner')) { show('lite-class-pin-banner', false); say('lite-class-pin-banner', ''); }
    if ($('lite-pin-opt')) show('lite-pin-opt', false);
    if ($('lite-use-pin')) $('lite-use-pin').checked = false;
    $('endpoint').value = $('owner').value = '';
    if ($('mb-storage-status')) say('mb-storage-status', '');
    say('receipt', '');
    say('return-checked', '');
    $('return-more').open = false;
  }
  function readSavedAlloFlowMailbox() {
    try {
      const url = String(readStorage('alloflow_session_mailbox_url', '')).trim();
      const admin = String(readStorage('alloflow_session_mailbox_admin', '')).trim();
      if (!url || !admin) return null;
      return { url, admin, isLite: admin.startsWith('lite1_') };
    } catch (_) { return null; }
  }
  // Opt-in only: kept while Remember is on, removed when it is turned off.
  const MB_REMEMBER_KEY = 'alloflow-packets-mailbox/1';
  const LITE_REMEMBER_KEY = 'alloflow-packets-mailbox-lite/1';   // kept by the live turn-in section; a Lite mailbox works here too
  const MAILBOX_URL_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/([A-Za-z0-9.-]+)\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
  const keepable = (url, token) => {
    if (typeof url !== 'string' || url.length > 1024 || typeof token !== 'string' || !/^[A-Za-z0-9_-]{24,96}$/.test(token)) return false;
    const m = MAILBOX_URL_RE.exec(url);
    if (!m) return false;
    try { if (new URL(url).href !== url) return false; } catch (_) { return false; }
    const lockMeta = doc.querySelector && doc.querySelector('meta[name="alloflow-mailbox-domain"]');
    const lock = lockMeta ? String(lockMeta.getAttribute('content') || '').trim().toLowerCase() : '';
    if (lock && /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(lock) && String(m[1] || '').toLowerCase() !== lock) {
      return false;
    }
    return true;
  };
  function readRememberedMailbox() {
    for (const key of [MB_REMEMBER_KEY, LITE_REMEMBER_KEY]) {
      try {
        const kept = parseJsonSafe(readStorage(key, ''), null);
        if (kept && keepable(kept.url, kept.token)) return kept;
      } catch (_) { /* unreadable: try the next */ }
    }
    return null;
  }
  function rememberMailbox(url, token) {
    if (!$('mb-remember') || !$('mb-remember').checked || !keepable(url, token)) return false;
    const serialized = JSON.stringify({ v: 1, url, token });
    const sh = studioHelpers();
    if (sh && typeof sh.writeStorageItem === 'function') return sh.writeStorageItem(w, MB_REMEMBER_KEY, serialized);
    try { localStorage.setItem(MB_REMEMBER_KEY, serialized); return true; } catch (_) { return false; }
  }
  function configureLifeOptions(mode) {
    const select = $('life');
    if (!select) return;
    select.textContent = '';
    const legacyLite = mode === 'lite' && client.maxHours === 0.5;
    const choices = legacyLite ? [['0.5', '30 minutes (update for longer links)']] : mode === 'lite'
      ? [['0.5', '30 minutes'], ['1', '1 hour'], ['2', '2 hours'], ['4', '4 hours'], ['6', '6 hours (max for Lite)']]
      : [['1', '1 day'], ['7', '7 days'], ['14', '14 days']];
    const defaultVal = legacyLite ? '0.5' : mode === 'lite' ? '4' : '7';
    for (const [val, label] of choices) {
      const opt = doc.createElement('option');
      opt.value = val;
      opt.textContent = label;
      if (val === defaultVal) opt.selected = true;
      select.appendChild(opt);
    }
  }
  function share(reopen) {
    reopening = reopen;
    liteDirectFromClass = false;
    show('recipients', !reopen);
    show('reconnect-note', reopen);
    show('offline', !reopen);
    if ($('mailbox-choice')) show('mailbox-choice', !reopen);
    if ($('connected')) show('connected', true);
    show('credentials', true);
    show('publishing', false);
    const saved = readSavedAlloFlowMailbox();
    const savedBtn = $('use-saved-mailbox');
    if (savedBtn) {
      show('use-saved-mailbox', !!saved);
      if (saved) savedBtn.textContent = saved.isLite ? 'Use my saved AlloFlow Mailbox (Lite · same-day)' : 'Use my saved AlloFlow Mailbox (Full · Drive)';
    }
    const kept = readRememberedMailbox();
    if ($('mb-remember')) $('mb-remember').checked = !!kept;
    if (kept) {
      $('endpoint').value = kept.url;
      $('owner').value = kept.token;
      say('mb-wizard-status', 'Your remembered mailbox is filled in. Choose Connect to my mailbox.');
    }
    $('connected').open = reopen;
    $('share-panel').querySelector('h2').textContent = reopen ? 'Reconnect to check returns' : 'Share with students';
    $('connected').querySelector('summary').textContent = reopen ? 'Connect to the same Class Mailbox' : 'Make private links with automatic returns · Pilot';
    go('share-panel');
  }
  $('return').onclick = () => {
    if (liteDirectFromClass) {
      liteDirectFromClass = false;
      if ($('connected')) show('connected', true);
      if ($('mailbox-choice')) show('mailbox-choice', true);
      show('offline', true);
      show('recipients', true);
      go('class');
      if ($('pathway-kiosk-launcher')) $('pathway-kiosk-launcher').open = true;
      refreshKioskLauncher();
      return;
    }
    reset();
    go(reopening ? 'class' : 'review');
  };
  $('reopen').onclick = () => openTeacherFiles('tracking-file');
  async function connectMailboxWith(url, token) {
    if (!w.isSecureContext || !/^https?:$/.test(location.protocol)) throw Error('Open the trusted HTTPS version of Packets to connect.');
    const mailboxHash = w.AlloWordSoundsTakeHome.sha256(url).hex;
    if (reopening && mailboxHash !== tracking.mailboxHash) throw Error('Use the mailbox address that created these links.');
    say('notice', 'Connecting to your Class Mailbox…');
    const next = await service.connect(url, token);
    if (reopening && next.mode === 'lite') throw Error('Mailbox Lite sessions stay active only in the original browser tab and cannot be reopened from a tracking file.');
    client = next;
    if (reopening) {
      return dashboard();
    }
    tracking = { kind: 'alloflow-packets-assignment', version: 1, mailboxHash, rows: [] };
    remaining = variants.flatMap(v => v.codes.map(code => ({ code, variant: v })));
    configureLifeOptions(client.mode);
    if ($('lite-pin-opt')) show('lite-pin-opt', client.mode === 'lite');
    const modeNote = $('mailbox-mode-note');
    if (modeNote) {
      show('mailbox-mode-note', true);
      modeNote.textContent = client.mode === 'lite'
        ? (client.maxHours === 0.5 ? 'Older Mailbox Lite script. Update for links longer than 30 minutes. ' : 'Mailbox Lite · Encrypted links for up to 6 hours. ') +
          'Keep this tab open and save results before closing. Temporary storage may clear early.'
        : (client.driveVerified ? 'Full Class Mailbox · Teacher token and Drive storage verified. Links last 1–14 days.'
          : 'Full Class Mailbox · Teacher token accepted. This older script cannot test Drive. Update and test before sharing links.');
    }
    show('credentials', false);
    show('offline', false);
    show('publishing', true);
  }
  $('connect').onclick = () => task(async () => {
    const url = $('endpoint').value.trim(), token = $('owner').value.trim();
    await connectMailboxWith(url, token);
    $('owner').value = '';
    if ($('mb-remember')?.checked && !rememberMailbox(url, token)) {
      if ($('mb-storage-status')) say('mb-storage-status', 'Connected for this tab. The browser could not save these credentials. Keep a private copy of the address and token before leaving.');
      $('mb-remember').checked = false;
    }
  });
  $('endpoint').addEventListener('input', () => {
    const saved = readRememberedMailbox();
    if (saved && $('mb-remember') && saved.url !== $('endpoint').value.trim()) $('mb-remember').checked = false;
  });
  if ($('mb-remember')) $('mb-remember').onchange = () => {
    if (!$('mb-remember').checked) {
      try {
        const url = $('endpoint').value.trim() || readRememberedMailbox()?.url;
        for (const key of [MB_REMEMBER_KEY, LITE_REMEMBER_KEY]) {
          const saved = parseJsonSafe(localStorage.getItem(key) || '', null);
          if (url && saved?.url === url) localStorage.removeItem(key);
        }
      } catch (_) { say('mb-wizard-status', 'Could not remove the saved connection. Check browser storage.'); return; }
      say('mb-wizard-status', 'Packets will not remember this address and token. Other saved connections are unchanged.');
      return;
    }
    say('mb-wizard-status', 'This browser will save the address and token after a successful connection.');
  };
  if ($('use-saved-mailbox')) {
    $('use-saved-mailbox').onclick = () => task(async () => {
      const saved = readSavedAlloFlowMailbox();
      if (!saved) throw Error('No saved AlloFlow Mailbox found in this browser.');
      await connectMailboxWith(saved.url, saved.admin);
      $('owner').value = '';
    });
  }

  (function initMailboxWizard() {
    const genBtn = $('mb-gen-script'), copyCodeBtn = $('mb-copy-code'), copyManifestBtn = $('mb-copy-manifest');
    const saveConnBtn = $('mb-save-conn'), loadConnBtn = $('mb-load-conn'), connInput = $('mb-conn-file');
    if (!genBtn || !copyCodeBtn || !copyManifestBtn) return;
    let generatedCode = '';
    let mailboxSourceLoading = null;
    const MAILBOX_ENDPOINT_RE = /^https:\/\/script\.google\.com\/(?:a\/macros\/[A-Za-z0-9.-]+\/|macros\/)s\/[A-Za-z0-9_-]+\/exec$/;
    const MAILBOX_TOKEN_RE = /^[A-Za-z0-9_-]{24,96}$/;
    const MAILBOX_MANIFEST = JSON.stringify({
      timeZone: 'America/New_York',
      dependencies: { enabledAdvancedServices: [{ userSymbol: 'Drive', version: 'v3', serviceId: 'drive' }] },
      exceptionLogging: 'STACKDRIVER',
      runtimeVersion: 'V8',
      webapp: { access: 'ANYONE_ANONYMOUS', executeAs: 'USER_DEPLOYING' },
      oauthScopes: [
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/drive.file',
        'https://www.googleapis.com/auth/script.external_request'
      ]
    }, null, 2);
    function ensureMailboxSource() {
      if (w.AlloModules && w.AlloModules.MailboxScriptSource && typeof w.AlloModules.MailboxScriptSource.source === 'string') {
        return Promise.resolve(w.AlloModules.MailboxScriptSource);
      }
      if (!mailboxSourceLoading) {
        mailboxSourceLoading = new Promise(resolve => {
          const s = doc.createElement('script');
          s.src = 'mailbox_script_source_module.js';
          s.async = true;
          s.onload = () => {
            mailboxSourceLoading = null;
            resolve(w.AlloModules && w.AlloModules.MailboxScriptSource ? w.AlloModules.MailboxScriptSource : null);
          };
          s.onerror = () => { mailboxSourceLoading = null; resolve(null); };
          (doc.head || doc.documentElement).appendChild(s);
        });
      }
      return mailboxSourceLoading;
    }
    function randomMailboxToken() {
      if (!w.crypto || typeof w.crypto.getRandomValues !== 'function') {
        throw Error('Open Packets in a current browser to generate a private admin token.');
      }
      const bytes = w.crypto.getRandomValues(new Uint8Array(30));
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '').slice(0, 40);
    }
    async function copyOrDownload(text, fileName, mime, okLabel) {
      const sh = studioHelpers();
      if (sh && typeof sh.copyTextSafe === 'function') {
        const ok = await sh.copyTextSafe(text, doc, w);
        if (ok) {
          say('mb-wizard-status', okLabel);
          return;
        }
        save(fileName, text, mime);
        say('mb-wizard-status', 'Saved ' + fileName + ' because clipboard copy was unavailable.');
        return;
      }
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
          say('mb-wizard-status', okLabel);
          return;
        }
      } catch (_) {}
      let copied = false;
      try {
        if (doc && doc.body && typeof doc.execCommand === 'function') {
          const prev = doc.activeElement;
          const ta = doc.createElement('textarea');
          ta.value = String(text);
          ta.readOnly = true;
          ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          doc.body.appendChild(ta);
          ta.focus();
          ta.select();
          try { copied = !!doc.execCommand('copy'); } catch (_) { copied = false; }
          doc.body.removeChild(ta);
          if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
        }
      } catch (_) { copied = false; }
      if (copied) {
        say('mb-wizard-status', okLabel);
        return;
      }
      save(fileName, text, mime);
      say('mb-wizard-status', 'Saved ' + fileName + ' because clipboard copy was unavailable.');
    }
    genBtn.onclick = () => task(async () => {
      say('mb-wizard-status', 'Making your script…');
      const mod = await ensureMailboxSource();
      if (!mod || typeof mod.source !== 'string') throw Error('Could not load mailbox_script_source_module.js.');
      // A full-mailbox token already filled in is kept, so an updated script still matches.
      const current = $('owner').value.trim();
      const kept = /^[A-Za-z0-9_-]{24,96}$/.test(current) && !current.startsWith('lite1_');
      const tok = kept ? current : randomMailboxToken();
      const marker = "var PRECONFIGURED_ADMIN_TOKEN = '';";
      if (!mod.source.includes(marker)) throw Error('Class Mailbox template is missing its token slot.');
      generatedCode = mod.source.replace(marker, "var PRECONFIGURED_ADMIN_TOKEN = '" + tok + "';");
      $('owner').value = tok;
      copyCodeBtn.disabled = false;
      copyManifestBtn.disabled = false;
      say('mb-wizard-status', 'Your script (version ' + (mod.version || '') + (kept ? ') is ready and keeps the token already filled in below. Next: choose Copy the script.' : ') is ready, and your private token is filled in below. Next: choose Copy the script, then go on to step 2.'));
    });
    copyCodeBtn.onclick = () => {
      if (!generatedCode) return;
      void copyOrDownload(generatedCode, 'AlloFlow-Class-Mailbox-Code.gs', 'text/plain', 'Script copied. Now paste it into your Apps Script project (step 2).');
    };
    copyManifestBtn.onclick = () => {
      void copyOrDownload(MAILBOX_MANIFEST, 'appsscript.json', 'application/json', 'Settings file copied. In Apps Script, turn on Project Settings → Show appsscript.json, then paste it over that file.');
    };
    if (saveConnBtn) {
      saveConnBtn.onclick = () => {
        const url = $('endpoint').value.trim();
        const tok = $('owner').value.trim();
        if (!MAILBOX_ENDPOINT_RE.test(url)) {
          say('mb-wizard-status', 'Paste your web app address (it ends in /exec) below first.');
          return;
        }
        if (!MAILBOX_TOKEN_RE.test(tok)) {
          say('mb-wizard-status', 'Enter your private token below first, or choose Make my script to create one.');
          return;
        }
        if (!w.confirm('Save a private connection file containing your Class Mailbox URL and admin token? Keep this file private — never share it with students or upload it to a shared folder.')) return;
        const payload = JSON.stringify({ kind: 'alloflow-mailbox-connection/1', version: 1, url, adminToken: tok }, null, 2);
        save('AlloFlow-mailbox-connection.private.json', payload, 'application/json');
        say('mb-wizard-status', 'Saved private connection file. Keep it in a private teacher folder.');
      };
    }
    if (loadConnBtn && connInput) {
      loadConnBtn.onclick = () => { connInput.value = ''; connInput.click(); };
      connInput.onchange = async () => {
        const file = connInput.files && connInput.files[0];
        connInput.value = '';
        if (!file) return;
        if (typeof file.size === 'number' && !fileWithinLimit(file, 1024 * 1024)) {
          say('mb-wizard-status', 'That connection file is over 1 MB. Choose a Mailbox connection JSON file.');
          return;
        }
        let parsed;
        try { parsed = parseJsonSafe(await file.text(), null); } catch (_) {}
        const token = parsed?.kind === 'alloflow-session-mailbox' && parsed.v === 1 ? parsed.admin :
          parsed?.kind === 'alloflow-mailbox-connection/1' && parsed.version === 1 ? parsed.adminToken : null;
        if (typeof parsed?.url !== 'string' || typeof token !== 'string' || !keepable(parsed.url.trim(), token.trim()) ||
            (parsed.admin != null && parsed.adminToken != null && parsed.admin !== parsed.adminToken)) {
          say('mb-wizard-status', 'Could not read that file as a Class Mailbox connection file.');
          return;
        }
        if ($('mb-remember') && $('endpoint').value.trim() !== parsed.url.trim()) $('mb-remember').checked = false;
        $('endpoint').value = parsed.url.trim();
        $('owner').value = token.trim();
        say('mb-wizard-status', 'Your address and token are filled in below. Choose Connect to my mailbox.');
      };
    }
  })();

  $('cancel').onclick = () => { reset(); share(false); };
  function clearExample() {
    // Even when testing the mailbox with the sample roster, only actual returns belong in this review.
    if (sampleClass && group) {
      for (const student of group.students) { delete student.checkIn; delete student.kept; }
      sampleClass = false;
      refreshRoll();
    }
  }
  const classScan = w.AlloPacketClassScan ? w.AlloPacketClassScan.mount({
    $, say, show,
    linkFor: card => card && card.url,
    shared: () => {}
  }) : null;
  function dashboard() {
    clearExample();
    go('dashboard');
    if ($('lite-class-qr')) show('lite-class-qr', !!(liteClassRoster && liteClassRoster.url));
    if ($('lite-class-pin-banner')) {
      const hasPin = !!(liteClassRoster && liteClassRoster.pin);
      show('lite-class-pin-banner', hasPin);
      say('lite-class-pin-banner', hasPin ? ('Class PIN for the board: ' + liteClassRoster.pin) : '');
    }
    if ($('lite-class-qr-status')) say('lite-class-qr-status', '');
    draw();
    clearInterval(timer);
    timer = setInterval(() => { if (page === 'dashboard' && !doc.hidden && !busy) refresh(); }, 60000);
    lastCheck = Date.now();
    if (reopening) refresh();
  }
  if ($('show-class-qr')) {
    $('show-class-qr').onclick = () => {
      if (!liteClassRoster || !liteClassRoster.url || !classScan) return;
      classScan.open({
        code: liteClassRoster.pin ? ('Class practice · PIN ' + liteClassRoster.pin) : 'Class practice',
        isClassQr: true,
        openLink: true,
        expires: Date.parse(liteClassRoster.expiresAt),
        row: $('lite-class-qr'),
        manual: $('lite-class-qr-status'),
        url: liteClassRoster.url
      });
    };
  }
  if ($('copy-class-link')) {
    $('copy-class-link').onclick = async () => {
      if (!liteClassRoster || !liteClassRoster.url) return;
      const sh = studioHelpers();
      if (sh && typeof sh.copyTextSafe === 'function') {
        const ok = await sh.copyTextSafe(liteClassRoster.url, doc, w);
        say('lite-class-qr-status', ok
          ? 'Class link copied! Paste it into Google Classroom, LMS, or chat.'
          : 'Could not copy automatically. Use Show class QR or select a student link below.');
        return;
      }
      try {
        await navigator.clipboard.writeText(liteClassRoster.url);
        say('lite-class-qr-status', 'Class link copied! Paste it into Google Classroom, LMS, or chat.');
      } catch (_) {
        say('lite-class-qr-status', 'Could not copy automatically. Use Show class QR or select a student link below.');
      }
    };
  }
  async function publish() {
    const unitMs = client && client.mode === 'lite' ? 3600000 : 86400000;
    const end = new Date(Date.now() + Number($('life').value) * unitMs).toISOString();
    // Deduplicate large shared media (audio/images/recordings) once per multi-student variant.
    const sharedByVariant = new Map();
    const countByVariant = new Map();
    for (const item of remaining) countByVariant.set(item.variant, (countByVariant.get(item.variant) || 0) + 1);

    while (remaining.length) {
      say('notice', 'Preparing private links. ' + many(remaining.length, 'student') + ' left…');
      const { code, variant } = remaining[0];
      let sharedAsset = sharedByVariant.get(variant) || null;
      if (!sharedAsset && (countByVariant.get(variant) || 0) >= 2 && typeof client.publishSharedAsset === 'function') {
        const srcLesson = variant.ready.lesson;
        const media = {};
        for (const k of ['audio', 'images', 'classReading']) {
          if (srcLesson && srcLesson[k] != null) media[k] = srcLesson[k];
        }
        if (Object.keys(media).length && JSON.stringify(media).length >= 40 * 1024) {
          say('notice', 'Uploading shared audio once for ' + many(countByVariant.get(variant), 'student') + '…');
          try {
            sharedAsset = await client.publishSharedAsset(media, end);
            sharedByVariant.set(variant, sharedAsset);
          } catch (e) {
            if (tracking.rows.length) dashboard();
            throw Error((e.message || 'Could not upload shared lesson audio.') + ' ' + many(remaining.length, 'student') + ' still waiting for a link.');
          }
        } else {
          sharedByVariant.set(variant, false);
        }
      }
      let result;
      try {
        result = await client.publish(
          { ...variant.ready.lesson, classCode: code },
          end,
          sharedAsset ? { sharedAsset } : undefined
        );
      }
      catch (e) {
        if (tracking.rows.length) dashboard();
        throw Error((e.message || 'Could not create the link.') + ' ' + many(remaining.length, 'student') + ' still waiting for a link.');
      }
      const url = new URL('packets-lesson.html', location.href);
      url.hash = result.fragment;
      links.set(result.packId, url.href);
      tracking.rows.push({ packId: result.packId, expiresAt: result.expiresAt, code, focus: variant.profile.focus, total: variant.ready.total });
      remaining.shift();
    }
    liteClassRoster = null;
    if (client && client.mode === 'lite' && typeof client.publishClassRoster === 'function' && tracking.rows.length > 0) {
      try {
        say('notice', 'Creating one shared class QR and link…');
        const rosterEntries = tracking.rows.map(r => {
          const href = links.get(r.packId);
          return href ? { code: r.code, fragment: new URL(href).hash } : null;
        }).filter(Boolean);
        if (rosterEntries.length > 0) {
          let pin = '';
          if ($('lite-use-pin')?.checked && w.crypto?.getRandomValues) {
            pin = String(1000 + (w.crypto.getRandomValues(new Uint32Array(1))[0] % 9000));
          }
          const roster = await client.publishClassRoster(rosterEntries, end, pin ? { pin } : undefined);
          const classUrl = new URL('packets-lesson.html', location.href);
          classUrl.hash = roster.fragment;
          liteClassRoster = { ...roster, url: classUrl.href };
        }
      } catch (_) { liteClassRoster = null; }
    }
    drafts.completed();
    dashboard();
  }
  $('retry').onclick = $('publish').onclick = () => task(publish);
  $('track').onclick = () => {
    if (client?.mode === 'lite') return;
    if (fileFrom) saveChecklist(tracking);
    else save('Packets-teacher-tracking.json', JSON.stringify(kit.track(tracking), null, 2));
  };
  function buildMailboxResultsZipParts() {
    const zip = w.AlloPacketZip.create();
    let i = 0;
    for (const result of submissions.values()) zip.add('result-' + (++i) + '.json', JSON.stringify(result.takeHomeResult));
    return zip.finish();
  }
  function concatUint8Parts(parts) {
    let total = 0;
    for (const p of parts) total += p.byteLength;
    const out = new Uint8Array(total);
    let offset = 0;
    for (const p of parts) {
      const view = p instanceof Uint8Array ? p : new Uint8Array(p);
      out.set(view, offset);
      offset += view.byteLength;
    }
    return out;
  }
  function liveOpenLinkEntries() {
    if (!tracking || !Array.isArray(tracking.rows) || fileFrom || reopening) return [];
    const now = Date.now();
    const out = [];
    for (const r of tracking.rows) {
      const id = returns.key(r);
      const url = links.get(id);
      if (!url || closed.has(id)) continue;
      const exp = Date.parse(r.expiresAt);
      if (!Number.isFinite(exp) || exp <= now) continue;
      const student = group && Array.isArray(group.students) ? group.students.find(s => s.code === r.code) : null;
      const resolved = student ? kit.resolve(group, student) : null;
      out.push({
        code: r.code,
        focus: r.focus,
        focusLabel: (kit.focus && kit.focus[r.focus]) || r.focus,
        expiresAt: r.expiresAt,
        url,
        language: (resolved && resolved.language) || 'en'
      });
    }
    return out;
  }
  if ($('download-link-slips')) {
    $('download-link-slips').onclick = () => task(async () => {
      const entries = liveOpenLinkEntries();
      if (!entries.length) throw Error('No open private links are available in this tab.');
      say('notice', 'Building printable QR link slips…');
      const html = await w.AlloPacketClassScan.privateLinkSlipsHtml(doc, entries);
      if (!html) throw Error('Could not prepare the QR link slips.');
      save('Packets-private-link-slips.html', html, 'text/html;charset=utf-8');
      say('receipt', 'Downloaded Packets-private-link-slips.html (' + many(entries.length, 'slip') + '). Open, print, and cut apart privately.');
    });
  }
  if ($('download-link-csv')) {
    $('download-link-csv').onclick = () => {
      const entries = liveOpenLinkEntries();
      if (!entries.length) return;
      save('Packets-open-links.csv', w.AlloPacketClassScan.openLinksCsv(entries), 'text/csv;charset=utf-8');
      say('receipt', 'Saved Packets-open-links.csv (' + many(entries.length, 'open link') + '). Keep private.');
    };
  }
  $('results').onclick = () => {
    save('Packets-class-results.zip', new Blob(buildMailboxResultsZipParts(), { type: 'application/zip' }));
    downloadedReturns = submissions.size;
    if (client?.mode === 'lite') draw();
  };
  if ($('open-in-results')) {
    $('open-in-results').onclick = () => {
      if (!submissions.size) return;
      if (!w.AlloPacketHandoff || typeof w.AlloPacketHandoff.redirect !== 'function') {
        say('receipt', 'Save the mailbox results ZIP, then open Add up results.');
        return;
      }
      const bytes = concatUint8Parts(buildMailboxResultsZipParts());
      w.AlloPacketHandoff.redirect(
        { name: 'Packets-class-results.zip', bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
        'packets-results.html',
        '#import-results'
      ).catch(() => say('receipt', 'Could not hand results to Add up results. Use Save mailbox results (.zip) instead.'));
    };
  }
  function handoffCollectedToDistrictConsole() {
    if (!submissions.size) return;
    if (!w.AlloPacketHandoff || typeof w.AlloPacketHandoff.redirect !== 'function') {
      say('receipt', 'Save the mailbox results ZIP, then drop it into District Progress Console.');
      return;
    }
    const bytes = concatUint8Parts(buildMailboxResultsZipParts());
    w.AlloPacketHandoff.redirect(
      { name: 'Packets-class-results.zip', bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
      'packets-district-console.html',
      '#import-results'
    ).catch(() => say('receipt', 'Could not hand results to District Progress Console. Use Save mailbox results (.zip) instead.'));
  }
  if ($('open-in-console-returns')) {
    $('open-in-console-returns').textContent = 'Open in District Console';
    $('open-in-console-returns').onclick = handoffCollectedToDistrictConsole;
  }
  let topConsoleReturnsBtn = $('open-in-district-console-lite');
  if (!topConsoleReturnsBtn && $('return-actions') && $('results')) {
    topConsoleReturnsBtn = doc.createElement('button');
    topConsoleReturnsBtn.type = 'button';
    topConsoleReturnsBtn.id = 'open-in-district-console-lite';
    topConsoleReturnsBtn.className = 'btn btn-primary';
    topConsoleReturnsBtn.setAttribute('data-open-district-console', '1');
    topConsoleReturnsBtn.textContent = 'Open in District Console';
    topConsoleReturnsBtn.hidden = true;
    topConsoleReturnsBtn.onclick = handoffCollectedToDistrictConsole;
    $('return-actions').insertBefore(topConsoleReturnsBtn, $('results').nextSibling);
  }
  if ($('lite-open-console')) {
    $('lite-open-console').textContent = 'Open in District Console';
    $('lite-open-console').setAttribute('data-open-district-console', '1');
  }
  const progressHost = $('progress');
  if (progressHost && !$('review-open-district-console')) {
    const progActions = progressHost.querySelector('.class-tools, .actions');
    if (progActions) {
      const progConsoleBtn = doc.createElement('button');
      progConsoleBtn.type = 'button';
      progConsoleBtn.id = 'review-open-district-console';
      progConsoleBtn.className = 'btn';
      progConsoleBtn.setAttribute('data-open-district-console', '1');
      progConsoleBtn.textContent = 'Open in District Console';
      progConsoleBtn.onclick = () => {
        const work = progress.work();
        const sessList = (work && Array.isArray(work.sessions) && work.sessions.length) ? work.sessions : mailResults();
        if (!sessList.length && (!group || !Array.isArray(group.students) || !group.students.length)) {
          say('notice', 'Add student results or open a class list first.');
          return;
        }
        const payload = (w.AlloPacketClassReview && typeof w.AlloPacketClassReview.buildConsoleHandoffPayload === 'function')
          ? w.AlloPacketClassReview.buildConsoleHandoffPayload(group, sessList)
          : { kind: 'alloflow-packet-results-bundle', version: 1, sessions: sessList };
        const jsonText = JSON.stringify(payload, null, 2);
        if (!w.AlloPacketHandoff || typeof w.AlloPacketHandoff.redirect !== 'function') {
          save('Packets-class-console-bundle.json', jsonText, 'application/json;charset=utf-8');
          say('notice', 'Saved Packets-class-console-bundle.json. Drop it into District Progress Console.');
          return;
        }
        const enc = typeof w.TextEncoder === 'function' ? new w.TextEncoder() : new TextEncoder();
        const bytes = enc.encode(jsonText);
        w.AlloPacketHandoff.redirect(
          { name: 'Packets-class-console-bundle.json', bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-district-console.html',
          '#import-results'
        ).catch(() => {
          save('Packets-class-console-bundle.json', jsonText, 'application/json;charset=utf-8');
          say('notice', 'Could not open District Console automatically; saved Packets-class-console-bundle.json instead.');
        });
      };
      progActions.appendChild(progConsoleBtn);
    }
  }
  function liteAtRisk() {
    return client?.mode === 'lite' && (links.size || submissions.size > downloadedReturns);
  }
  w.addEventListener('beforeunload', event => {
    if (liteAtRisk()) { event.preventDefault(); event.returnValue = ''; }
  });
  $('disconnect').onclick = () => {
    if (fileFrom) {
      const to = fileFrom === 'share-panel' && variants.length ? 'share-panel' : 'class';
      reset();
      go(to);
      return;
    }
    if (client?.mode === 'lite') {
      if (liteAtRisk() && !w.confirm('Leave Mailbox Lite? This tab holds your only collection keys. Check now and download your results first. Open links may still accept work until expiry. You cannot reopen this dashboard.')) return;
    } else if (links.size && !w.confirm('Close this dashboard? Save your tracking file and copy the student links first. Active links will keep working.')) return;
    reset();
    go(variants.length ? 'review' : 'class');
  };
  // Use a single-use handoff to a new tab so reviewing an item cannot clear the dashboard or class.
  const followupKey = 'packets-class-followup/2';
  function nextLesson(codes, rows, trial) {
    const inputs = drafts.inputs();
    try { openDraft(w.AlloPacketClassReview.nextLesson(group, codes, rows, inputs, trial)); }
    catch (e) { problem(e.message || 'Check the selected students and try again.'); }
  }
  function followup(r, review, codes) {
    let roster;
    if (codes) roster = w.AlloPacketClassReview.practiceGroup(group, r, codes);
    else {
      const student = group && group.students.find(s => s.code === r.code);
      const settings = student ? kit.resolve(group, student) : {};
      const profile = { ...settings, focus: r.focus, count: Math.min(40, review.length, settings.count || 40) };
      roster = kit.roster({ kind: kit.kind, version: 1, students: [{ code: r.code, profile }] });
    }
    openDraft({roster, inputs:{ [kit.material(r.focus)]: [...new Set(review)].slice(0,40).join(', ') }, targeted:true});
  }
  function preparePersonal(lists, includeClass = false) {
    const review = w.AlloPacketClassReview;
    try {
      const inputs = drafts.inputs();
      openDraft(includeClass ? review.mixedDraft(group,lists,inputs) : review.personalDraft(group, lists));
    }
    catch (e) { problem(e.message || 'Check the individual lists and try again.'); }
  }
  function differentList(row) {
    const type = kit.material(row.profile.focus);
    let items = [];
    // The class may have an unfinished list or no material at all. The new
    // editor can always start empty. Never copy a student's private retry list.
    if (type !== 'passage' && $(type).value.trim()) {
      try {
        const parsed = build.inspect(type,$(type).value);
        items = type === 'words' ? parsed.words :
          parsed.missingItems ? parsed.missingItems.map(m => m.display) :
          parsed.facts.map(f => w.AlloPacketMathPractice.factWord(f,w.AlloWordSoundsTakeHome).word);
      } catch (_) { items = []; }
    }
    try { openDraft(w.AlloPacketClassReview.differentList(group,row,items)); }
    catch (e) { problem(e.message || 'Check the code name and try again.'); }
  }
  function offerPracticeFile(draft) {
    const dialog = $('practice-backup'), saveButton = $('backup-save');
    const clips = $('backup-clips'), trigger = doc.activeElement;
    const dashboard = page === 'dashboard';
    say('backup-close',dashboard ? 'Back to class returns' : 'Back to review');
    clips.checked = !!draft.recording;
    show('backup-audio',!!draft.recording);
    say('backup-status','');
    say('backup-instructions','Save a private draft for ' + many(draft.group.students.length,'student') +
      '. To continue, choose Open class file in Make for my class. ' +
      (dashboard ? 'Class returns stay here.' : 'Your review stays here.'));
    saveButton.onclick = () => {
      try {
        const result = w.AlloPacketClassDraft.encode({...draft,recording:clips.checked ? draft.recording : undefined});
        save(result.name,result.body);
        say('backup-status','Download requested. Keep this teacher file private.');
        $('backup-close').focus();
      } catch (e) { say('backup-status',e.message); }
    };
    const restoreTriggerFocus = () => {
      if (trigger && trigger.isConnected && typeof trigger.focus === 'function') {
        try { trigger.focus({ preventScroll: true }); } catch (_) { try { trigger.focus(); } catch (__) {} }
      }
    };
    const close = () => {
      saveButton.onclick = null;
      if (dialog.open && dialog.close) dialog.close();
      else { dialog.removeAttribute('open'); restoreTriggerFocus(); }
    };
    $('backup-close').onclick = close;
    dialog.onclose = () => {
      if (!dialog.open) {
        saveButton.onclick = null;
        restoreTriggerFocus();
      }
    };
    if (dialog.showModal) dialog.showModal();
    else {
      dialog.setAttribute('open','');
      dialog.onkeydown = event => {
        if (!event || event.repeat || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === 'Escape') { event.preventDefault(); close(); }
      };
    }
    // Start before the optional recording checkbox and both actions. The
    // teacher can read the privacy note before making a download choice.
    $('backup-title').focus();
  }
  function openDraft(source) {
    const {inputs,roster} = source;
    const audio = inputs.passage && w.AlloPacketClassRecordings.match(reading.recording,inputs.passage,inputs.lang);
    let draft;
    try {
      draft = w.AlloPacketClassDraft.practice({...source,recording:audio?.options || undefined});
    } catch (e) { problem(e.message); return; }
    let tab;
    try {
      tab = w.open('', '_blank');
      if (!tab) throw Error();
      tab.opener = null;
      // Send only recordings matching the draft text and language. Some
      // managed browsers also block session storage or limit audio size.
      tab.sessionStorage.setItem(followupKey, JSON.stringify({...source,at:Date.now(),recording:draft.recording}));
      tab.location.replace('packets-class.html#follow-up');
      say(page === 'progress' ? 'notice' : 'receipt', 'Opened practice for ' + many(roster.students.length, 'student') + ' in a new tab.');
    } catch (_) {
      if (tab) try { tab.close(); } catch (_) {}
      offerPracticeFile(draft);
    }
  }
  const returnList = w.AlloPacketClassReturnsUI.mount({
    $, add, button, detail, many, show, say, followup,
    closeLink(id, code, heading) {
      if (!client || !links.has(id) ||
          !w.confirm('Close the link for ' + code + '? It will stop opening and accepting results.')) return;
      task(async () => {
        const active = client;
        if (active.mode === 'lite') {
          const finalCheck = await refresh(true);
          if (active !== client) return;
          if (!finalCheck || finalCheck.error) throw Error('Could not confirm the final check. The link is still open. Try again.');
          if (finalCheck.message && !w.confirm(finalCheck.message + ' Close this link anyway?')) return;
        }
        await active.revoke(id);
        if (active !== client) return;
        closed.add(id);
        links.delete(id);
        draw();
        say('receipt', 'Link closed for ' + code + '.');
      }).then(() => {
        if (heading.closest('[hidden]')) $('view-all').focus();
        else heading.focus();
      });
    }
  });
  function draw() {
    if (!tracking) return;
    const offline = !!fileFrom, combined = tracking.assignments > 1;
    const work = progress.work();
    const {received, unmatched, duplicates, conflicts} = returns.reconcile(tracking.rows, work.sessions, latest);
    const canReview = (latest.size > 0 || work.sessions.length > 0) && !remaining.length;
    const report = [unmatched && many(unmatched, 'result') + ' did not match this assignment',
      duplicates && many(duplicates, 'duplicate') + ' ignored', conflicts && many(conflicts, 'conflict') + ' left out',
      work.skipped && many(work.skipped, 'file or result', 'files or results') + ' skipped'].filter(Boolean);
    show('file-report', report.length);
    say('file-report', report.join(' · ') + (unmatched ? '. Review progress can use other practice from this class.' : ''));
    const lite = client?.mode === 'lite';
    show('keep', !offline && !reopening && !lite);
    show('retry', remaining.length > 0);
    show('track', !combined && !lite);
    show('refresh', !offline);
    show('add-returns', offline);
    show('return-more', !offline);
    show('poll-note', !offline);
    show('results', submissions.size > 0);
    if ($('lite-download-note')) {
      show('lite-download-note', lite && submissions.size > 0);
      say('lite-download-note', submissions.size > downloadedReturns
        ? many(submissions.size - downloadedReturns, 'result') + ' in this tab since your last download.'
        : 'Download requested. Check the ZIP on this device before leaving.');
    }
    if ($('open-in-results')) show('open-in-results', submissions.size > 0);
    if ($('open-in-console-returns')) show('open-in-console-returns', submissions.size > 0);
    if (topConsoleReturnsBtn) show('open-in-district-console-lite', submissions.size > 0);
    const hasOpenLinks = !offline && !reopening && liveOpenLinkEntries().length > 0;
    if ($('download-link-slips')) show('download-link-slips', hasOpenLinks);
    if ($('download-link-csv')) show('download-link-csv', hasOpenLinks);
    show('progress-returns', canReview);
    say('return-date', offline ? 'File assignment · ' + new Date(tracking.created).toLocaleDateString() : 'Class Mailbox');
    say('return-help', offline ? (received.size === tracking.rows.length ?
      'All files accounted for. A teacher copy saves checkmarks without scores.' :
      'Add CSV, JSON or ZIP results. Save a teacher copy to keep the checkmarks.') :
      (lite ? 'Mailbox Lite uses temporary storage. Keep this tab open. Check returns and save the ZIP before links expire or you leave. A tracking file cannot restore these links.'
        : reopening ? 'Only the original tab can share student links.' : 'Share each link or QR code privately. Save the tracking file to check later.'));
    say('track', offline ? 'Save teacher copy' : 'Save tracking file');
    say('disconnect', offline ? (fileFrom === 'share-panel' && variants.length ? 'Back to sharing' : 'Back to class') : 'Disconnect and close');
    $('progress-returns').classList.toggle('btn-primary', canReview);
    $('track').className = !canReview && !offline && !reopening ? 'btn btn-primary' : 'bare';
    $('add-returns').className = offline && !canReview ? 'btn btn-primary' : 'bare';
    returnList.update({rows:tracking.rows, assignments:tracking.assignments, received, links, closed,
      offline, combined, live:!offline && !reopening});
  }
  // A review opened during a dashboard check can share that same request.
  // Keep its snapshot stable until the teacher asks for new work.
  function refresh(manual = false) {
    if (!client || polling) return polling;
    const active = client;
    polling = collectReturns(active,manual).finally(() => {
      if (active === client) { polling = null; $('refresh').disabled = false; }
    });
    return polling;
  }
  async function collectReturns(active, manual) {
    lastCheck = Date.now();
    $('refresh').disabled = true;
    if (manual) say('receipt', 'Checking for new work…');
    try {
      const rows = await active.collect(tracking.rows.map(r => r.packId), Array.from(submissions.keys()));
      if (active !== client) return;
      if (rows && rows.length) await ensureClassOptionalScript('packets_results_reader.js');
      if (active !== client) return;
      const accepted = [];
      let rejected = false;
      for (const item of rows) {
        const r = tracking.rows.find(s => s.packId === item.packId);
        const answer = item.submission.takeHomeResult;
        const parsed = await w.AlloPacketResults.read(JSON.stringify(answer), { name: item.name });
        if (active !== client) return;
        const s = parsed.ok && parsed.sessions[0];
        if (!returns.matches(r, s) || answer.learner !== r.code) {
          rejected = true;
          continue;
        }
        accepted.push({item,answer,s,r});
      }
      // Commit a complete check together. The dashboard shows the newest
      // receipt for each link. Review needs all accepted days.
      for (const {item,answer,s,r} of accepted) {
        submissions.set(item.name, { takeHomeResult: answer, session: s });
        if (active.acknowledge) active.acknowledge(item.packId, item.name).catch(() => { /* Student keeps their copy. */ });
        const received = Date.parse(item.submission.mailboxReceipt.receivedAt) || 0;
        if (!latest.has(r.packId) || latest.get(r.packId).received < received) {
          latest.set(r.packId, { session: s, received });
        }
      }
      draw();
      say('return-checked', ' · Checked ' + new Date().toLocaleTimeString([], {hour:'numeric', minute:'2-digit'}));
      const message = rows.more || rows.incomplete || rejected
        ? (active.mode === 'lite' ? 'A temporary link or part of a return is unavailable or unmatched. Check again and ask students for their saved copies.'
          : 'Some returns are unavailable or unmatched, or the mailbox index is incomplete. Check again and review the AlloFlow inbox before following up.')
        : '';
      if ($('receipt').textContent !== message) say('receipt', message);
      return {message};
    } catch (e) {
      const error = e.message || 'Try checking again.';
      if (active === client) say('receipt',error);
      return {error};
    }
  }
  $('refresh').onclick = () => refresh(true);
  doc.addEventListener('visibilitychange', () => {
    if (!doc.hidden && page === 'dashboard' && !busy && Date.now() - lastCheck >= 60000) refresh();
  });
  // A slow connection can leave the DOM visible long before deferred scripts run.
  show('class-boot', false);
  show('empty', true);
  show('resume', true);
  if (location.hash === '#import-class-results' && w.AlloPacketHandoff && typeof w.AlloPacketHandoff.take === 'function') {
    try { history.replaceState(null, '', location.pathname); } catch (_) {}
    task(async () => {
      const got = await w.AlloPacketHandoff.take();
      if (!got || !got.bytes) return;
      const fakeZip = {
        name: got.name || 'sealed-qr-results.zip',
        size: got.bytes.byteLength,
        type: 'application/zip',
        arrayBuffer: () => Promise.resolve(got.bytes)
      };
      await ensureClassOptionalScript('packets_results_reader.js');
      const work = await w.AlloPacketClassImport.readFiles([fakeZip], w.AlloPacketResults);
      if (!work.sessions.length) {
        problem('No usable student results were found in the QR handoff. Save the ZIP from Collect by sealed QR and open it with your class file.');
        return;
      }
      pendingQrWork = work;
      progress.prime(work);
      if (group) {
        progress.open('class', [], false);
      } else if ($('qr-handoff-note')) {
        say('qr-handoff-note', 'Loaded ' + many(work.sessions.length, 'scanned QR result') + ' from Collect by sealed QR. Open your class file to review progress.');
        show('qr-handoff-note', true);
      }
    });
  }
  if (location.hash === '#follow-up') {
    try {
      const raw = sessionStorage.getItem(followupKey);
      sessionStorage.removeItem(followupKey);
      history.replaceState(null, '', location.pathname);
      const fromReview = parseJsonSafe(raw, null);
      if (!fromReview || !Number.isFinite(fromReview.at) || Math.abs(Date.now() - fromReview.at) > 60000) throw Error();
      const draft = w.AlloPacketClassDraft.practice(fromReview);
      task(() => drafts.resume(draft,{fresh:fromReview.fresh}));
    } catch (_) { problem('Open the practice draft again from Review progress or Class returns.'); }
  }
  const stepsNav = doc.querySelector('.steps');
  if (stepsNav) {
    stepsNav.addEventListener('click', e => {
      const btn = e.target && e.target.closest ? e.target.closest('.step-btn') : null;
      if (!btn || btn.disabled || busy) return;
      const target = btn.getAttribute('data-step');
      if (target && pages.includes(target) && target !== page) go(target);
    });
    wireRovingBar(stepsNav, '.step-btn');
    stepsNav.querySelectorAll('li').forEach((li, i) => {
      const cue = i === 0 ? 'step-active' : 'step-pending';
      li.setAttribute('data-cvd-cue', cue);
      const b = li.querySelector('.step-btn');
      if (b) b.setAttribute('data-cvd-cue', cue);
    });
  }
  ensureSrStatus();
  const classHead = doc.querySelector('.class-head');
  if (classHead && !$('class-cvd-toggle')) {
    const cvdBtn = doc.createElement('button');
    cvdBtn.type = 'button';
    cvdBtn.className = 'btn btn-small';
    cvdBtn.id = 'class-cvd-toggle';
    cvdBtn.setAttribute('data-cvd-toggle', '1');
    cvdBtn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
    cvdBtn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
    cvdBtn.addEventListener('click', toggleCvdPalette);
    classHead.appendChild(cvdBtn);
  }
  const returnFilters = $('return-filters');
  if (returnFilters) {
    returnFilters.querySelectorAll('button').forEach(b => {
      if (b.id) b.setAttribute('data-cvd-cue', 'filter-' + b.id.replace(/^view-/, ''));
    });
    wireRovingBar(returnFilters, 'button');
  }
  const scriptActions = $('class-script-panel') && $('class-script-panel').querySelector('.actions');
  if (scriptActions) wireRovingBar(scriptActions, 'button');
  doc.addEventListener('keydown', ev => {
    if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const t = ev.target;
    const tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
    const inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!(t && t.isContentEditable);
    if (inField) return;
    if (t && t.closest && t.closest('dialog[open], [role="dialog"]')) return;
    const k = String(ev.key || '');
    if (k === 'c' || k === 'C') {
      ev.preventDefault();
      toggleCvdPalette();
      return;
    }
    if (k === 'Escape') {
      if ($('class-script-panel') && !$('class-script-panel').hidden) {
        ev.preventDefault();
        closeClassScript();
        announce('Closed teacher script.');
        return;
      }
      if ($('class-log-panel') && !$('class-log-panel').hidden) {
        ev.preventDefault();
        $('class-log-panel').hidden = true;
        if ($('class-log-toggle') && typeof $('class-log-toggle').focus === 'function') $('class-log-toggle').focus();
        announce('Closed class log panel.');
        return;
      }
      const activeSection = $(page);
      const openFold = activeSection && activeSection.querySelector('details[open]');
      if (openFold) {
        ev.preventDefault();
        openFold.open = false;
        const sum = openFold.querySelector('summary');
        if (sum && typeof sum.focus === 'function') sum.focus();
        announce('Closed expanded panel.');
      }
    }
  });
  if (typeof w.addEventListener === 'function') {
    w.addEventListener('pagehide', () => { stopClassTimer(); clearInterval(timer); });
  }
})(window, document);
