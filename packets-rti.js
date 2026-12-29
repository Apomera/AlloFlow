// Local staff workspace. Never forward files to another page or remember a study.
(function () {
  'use strict';
  const T = window.AlloRTI, F = window.AlloRTIForms, S = window.AlloRTIStats, V = window.AlloRTIVault;
  const growth = window.AlloPilot;

  // On-demand local script loader (strict CSP 'self' allowlist; supports http/https/file).
  const OPTIONAL_RTI_LOADS = Object.create(null);
  const OPTIONAL_RTI_SCRIPTS = {
    'word_sounds_wordlist_en.js': () => (window.AlloModules && window.AlloModules.WordSoundsWordlist) || window.WORD_SOUNDS_WORDLIST || null,
    'word_sounds_take_home_loader.js': () => window.AlloWordSoundsTakeHome || null,
    'packet_maze_builder.js': () => window.AlloPacketMaze || null,
    'packets_qr_crypto.js': () => window.AlloPacketQrCrypto || null
  };
  function ensureRtiScript(file) {
    const getter = Object.prototype.hasOwnProperty.call(OPTIONAL_RTI_SCRIPTS, file) ? OPTIONAL_RTI_SCRIPTS[file] : null;
    if (!getter) return Promise.resolve(null);
    const ready = getter();
    if (ready) return Promise.resolve(ready);
    if (typeof document === 'undefined' || !document.head) return Promise.resolve(null);
    if (!OPTIONAL_RTI_LOADS[file]) {
      OPTIONAL_RTI_LOADS[file] = new Promise(resolve => {
        let settled = false;
        const sc = document.createElement('script');
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          sc.onload = sc.onerror = null;
          sc.remove();
          const val = getter();
          if (!val) delete OPTIONAL_RTI_LOADS[file];
          resolve(val || null);
        };
        const timer = setTimeout(finish, 12000);
        sc.src = file;
        sc.onload = sc.onerror = finish;
        try { document.head.appendChild(sc); } catch (_) { finish(); }
      });
    }
    return OPTIONAL_RTI_LOADS[file];
  }
  async function ensureRtiProbeDeps() {
    for (const file of ['word_sounds_wordlist_en.js', 'word_sounds_take_home_loader.js', 'packet_maze_builder.js']) {
      await ensureRtiScript(file);
    }
  }
  function ensureRtiCrypto() {
    return ensureRtiScript('packets_qr_crypto.js');
  }
  const studioHelpers = () => (typeof window !== 'undefined' && window.AlloPacketStudioHelpers) ? window.AlloPacketStudioHelpers : null;
  const parseJsonStrict = raw => {
    const sh = studioHelpers();
    if (sh && typeof sh.safeJsonParse === 'function') return sh.safeJsonParse(raw, { throwOnError: true });
    return JSON.parse(String(raw || '').replace(/^\uFEFF/, ''), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
  };
  const fileWithinLimit = (file, maxBytes) => {
    const sh = studioHelpers();
    if (sh && typeof sh.isFileWithinLimit === 'function') return sh.isFileWithinLimit(file, maxBytes);
    return !!(file && typeof file.size === 'number' && Number.isFinite(file.size) && file.size >= 0 && file.size <= maxBytes);
  };
  const csvCell = v => {
    const s = v == null ? '' : String(v);
    const safe = /^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s) ? "'" + s : s;
    return '"' + safe.replace(/"/g, '""') + '"';
  };
  const practiceOnly = document.documentElement.hasAttribute('data-rehearsal-only');
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const val = id => $(id).value.trim();
  const number = id => $(id).valueAsNumber;
  const show = (id, visible) => { $(id).hidden = !visible; };
  const put = (id, text) => { $(id).textContent = text; };
  const fmt = n => n == null || !Number.isFinite(n) ? '—' : String(+n.toFixed(2));
  const pct = (n, d) => d ? fmt(100 * n / d) + '%' : '—';
  const interval = p => p ? pct(p.k, p.n) + ' (' + pct(p.lo, 1) + ' to ' + pct(p.hi, 1) + ')' : 'Insufficient cases';
  const today = () => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  function el(tag, value, cls) {
    const node = document.createElement(tag);
    if (value != null) node.textContent = value;
    if (cls) node.className = cls;
    return node;
  }
  function options(id, values, selected) {
    $(id).replaceChildren(...values.map(v => {
      const [key, label] = Array.isArray(v) ? v : [v, v];
      const opt = el('option', label);
      opt.value = key;
      return opt;
    }));
    if (selected && values.some(v => (Array.isArray(v) ? v[0] : v) === selected)) $(id).value = selected;
  }
  function table(label, columns, rows) {
    const parent = el('div', null, 'table-box');
    parent.tabIndex = 0;
    parent.setAttribute('role', 'region');
    parent.setAttribute('aria-label', label);
    const t = el('table');
    t.append(el('caption', label));
    const h = t.createTHead().insertRow();
    columns.forEach(s => { const th = el('th', s); th.scope = 'col'; h.append(th); });
    const body = t.createTBody();
    rows.forEach(cells => {
      const tr = body.insertRow();
      cells.forEach(v => {
        const td = tr.insertCell();
        // Create controls only on the visible page of a long private list.
        if (typeof v === 'function') v = v();
        if (v instanceof Node) td.append(v);
        else td.textContent = v;
      });
    });
    parent.append(t);
    return parent;
  }
  function metrics(values) {
    const grid = el('div', null, 'stat-grid');
    for (const [label, value] of values) {
      const item = el('div', label + ' ');
      item.append(el('b', value));
      grid.append(item);
    }
    return grid;
  }
  // Limit private lists to a page of DOM nodes even for district-size
  // rosters. The matching restricted CSV still covers every row.
  function privateList(label, columns, rows) {
    if (rows.length <= 50) return table(label, columns, rows);
    const parent = el('div'), pages = Math.ceil(rows.length / 50);
    const draw = (index, focus = false) => {
      const nav = el('div', null, 'rti-actions'), caption = label + ' · Page ' + (index + 1) + ' of ' + pages;
      const area = table(caption, columns, rows.slice(index * 50, index * 50 + 50));
      for (const delta of [-1, 1]) {
        const b = el('button', delta < 0 ? 'Previous' : 'Next', 'btn btn-small');
        b.type = 'button';
        b.disabled = index + delta < 0 || index + delta >= pages;
        b.setAttribute('aria-label', b.textContent + ' page of ' + label);
        b.addEventListener('click', () => draw(index + delta, true));
        nav.append(b);
      }
      parent.replaceChildren(area, nav);
      if (focus) area.focus();
    };
    draw(0);
    return parent;
  }
  let db = null, dirty = false, busy = false, refs = [], priorYears = [], selecting = null, copyState = '', paired = null;
  let handoffTriage = null, handoffCodeMap = new Map();
  let activeRole = 'interventions';
  const RTI_ROLES = [
    { key: 'interventions', tabId: 'rti-tab-interventions', panelId: 'rti-role-panel-interventions', sections: ['support'], defaultStep: 'support' },
    { key: 'setup', tabId: 'rti-tab-setup', panelId: 'rti-role-panel-setup', sections: ['setup', 'checks'], defaultStep: 'setup' },
    { key: 'norms', tabId: 'rti-tab-norms', panelId: 'rti-role-panel-norms', sections: ['norms'], defaultStep: 'norms' },
    { key: 'exports', tabId: 'rti-tab-exports', panelId: 'rti-role-panel-exports', sections: ['governance', 'evidence', 'pilot'], defaultStep: 'pilot' }
  ];
  const STEP_TO_ROLE = {
    support: 'interventions',
    setup: 'setup',
    checks: 'setup',
    norms: 'norms',
    governance: 'exports',
    evidence: 'exports',
    pilot: 'exports'
  };
  // The key that locks this study's saved copies. Memory only: cleared when the study closes or another opens.
  let lockSession = null, exportWarned = false;
  // A district that hosts its own copy may add its recovery public key here. Empty means no district lock.
  const districtKey = (document.querySelector('meta[name="alloflow-rti-district-key"]')?.content || '').trim();
  const season = () => $('season').selectedIndex;
  const studyLabel = () => [db.demo ? 'Sample only' : db.config.rehearsal ? 'Staff rehearsal only' : db.config.study, 'Grade ' + db.config.grade,
    F.specs[db.config.measure].name, db.config.year + '–' + (db.config.year + 1)].join(' · ');
  function ensureSrStatus() {
    let node = $('rti-sr-status');
    if (!node && document.body) {
      node = el('div', '', 'sr-only');
      node.id = 'rti-sr-status';
      const host = $('main') || document.body;
      host.append(node);
    }
    if (node) {
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }
  function announce(text) {
    const sr = ensureSrStatus();
    if (sr) sr.textContent = String(text == null ? '' : text);
  }
  function prefersReducedMotion() {
    try {
      return !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }
  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    const behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    const block = (opts && opts.block) || 'nearest';
    try { node.scrollIntoView({ behavior, block }); }
    catch (_) { try { node.scrollIntoView(); } catch (__) {} }
  }
  const RTI_TIER_CUES = {
    1: { cue: 'tier-1', badge: '\u2713 Tier 1 \u00b7 Core', color: '#009E73' },
    2: { cue: 'tier-2', badge: '\u25b2 Tier 2 \u00b7 Targeted', color: '#E69F00' },
    3: { cue: 'tier-3', badge: '\u25a0 Tier 3 \u00b7 Intensive', color: '#D55E00' }
  };
  function formatTierCue(tier, fallbackLabel) {
    const n = Number(tier);
    if (Object.prototype.hasOwnProperty.call(RTI_TIER_CUES, n)) return RTI_TIER_CUES[n];
    return { cue: 'tier-unscored', badge: '\u25cb ' + String(fallbackLabel || 'Unscored'), color: '#0072B2' };
  }
  function bandCueFor(bandText) {
    const s = String(bandText || '').toLowerCase();
    if (/below\s*p10|under\s*p10|<\s*p10|tier\s*3|intensive/.test(s)) return 'tier-3';
    if (/p10|p25|tier\s*2|targeted/.test(s)) return 'tier-2';
    if (/p50|p75|p90|above|tier\s*1|core/.test(s)) return 'tier-1';
    return 'band-neutral';
  }
  let cvdOn = !!(document.documentElement && document.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  function applyCvdPalette(on) {
    cvdOn = !!on;
    if (document.documentElement) {
      if (cvdOn) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    const btn = $('rti-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
      btn.textContent = cvdOn ? 'Colorblind palette: On' : 'Colorblind palette';
    }
    if (db && activeRole === 'interventions') drawProgress();
  }
  function toggleCvdPalette() {
    applyCvdPalette(!cvdOn);
    announce(cvdOn ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }
  function wireRovingBar(container, selector) {
    if (!container || !container.dataset || container.dataset.rtiRovingWired === '1') return;
    container.dataset.rtiRovingWired = '1';
    container.addEventListener('keydown', ev => {
      if (!ev || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229) return;
      const k = ev.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      const list = Array.from(container.querySelectorAll(selector)).filter(n => !n.hidden && !n.disabled);
      if (list.length < 2) return;
      const idx = list.indexOf(document.activeElement);
      if (idx < 0) return;
      ev.preventDefault();
      let next = idx;
      if (k === 'ArrowRight') next = (idx + 1) % list.length;
      else if (k === 'ArrowLeft') next = (idx - 1 + list.length) % list.length;
      else if (k === 'Home') next = 0;
      else if (k === 'End') next = list.length - 1;
      if (list[next] && typeof list[next].focus === 'function') list[next].focus();
    });
  }
  ensureSrStatus();
  const workbarActions = document.querySelector('.workbar .rti-actions');
  if (workbarActions && !$('rti-cvd-toggle')) {
    const cvdBtn = el('button', cvdOn ? 'Colorblind palette: On' : 'Colorblind palette', 'btn btn-small no-print');
    cvdBtn.type = 'button';
    cvdBtn.id = 'rti-cvd-toggle';
    cvdBtn.setAttribute('data-cvd-toggle', '1');
    cvdBtn.setAttribute('aria-pressed', cvdOn ? 'true' : 'false');
    cvdBtn.addEventListener('click', toggleCvdPalette);
    workbarActions.append(cvdBtn);
    wireRovingBar(workbarActions, 'button');
  }
  function notify(text, error = false) {
    put('status', text);
    $('status').classList.toggle('problem', error);
    $('status').setAttribute('data-cvd-cue', error ? 'error' : 'info');
    if (text) announce(text);
    if (text && ($('status').getBoundingClientRect().top < 0 || error)) $('status').focus();
  }
  function guard(fn) {
    return async function (event) {
      if (busy && event?.type !== 'change') return;
      try { await fn(event); }
      catch (e) { notify(e.message || 'Could not complete that action. Check the file or settings.', true); }
    };
  }
  function on(id, fn, type = 'click') { $(id).addEventListener(type, guard(fn)); }
  function download(data, file, type = 'application/json') {
    // Study files are locked. Spreadsheets, staff packets and forms are not, so say so once per study.
    if (type !== 'application/json' && file !== 'RTI-roster-template.csv' && db && !db.demo && !db.config.rehearsal && !exportWarned) {
      if (!confirm('This file is not encrypted. Anyone who gets it can read the student codes in it, and any scores. ' +
        'Save it only to approved school storage. Continue?')) throw new Error('Not saved. Nothing was downloaded.');
      exportWarned = true;
    }
    const sh = studioHelpers();
    if (sh && typeof sh.downloadBlob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function') {
      sh.downloadBlob(document, window, file, data, type, { revokeMs: 15000 });
      return;
    }
    const a = el('a');
    const url = URL.createObjectURL(new Blob([data], { type }));
    a.download = file;
    a.href = url;
    let ok = false;
    try {
      document.body.append(a);
      a.click();
      ok = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, ok ? 15000 : 0);
    }
  }
  function choose(accept, callback, multiple = false) {
    const input = $('pick-file');
    input.value = '';
    input.accept = accept;
    input.multiple = multiple;
    selecting = callback;
    input.click();
  }
  on('pick-file', async () => {
    const files = Array.from($('pick-file').files), callback = selecting;
    selecting = null;
    $('pick-file').value = '';
    if (!files.length || !callback) return;
    if (files.length > 500 || files.some(f => !fileWithinLimit(f, 16777216)) ||
        files.reduce((n, f) => n + f.size, 0) > 67108864) throw new Error('Use up to 500 files and 64 MiB in total. Each file must be at most 16 MiB.');
    busy = true;
    $('main').setAttribute('aria-busy', 'true');
    try { await callback(files); }
    finally { busy = false; $('main').removeAttribute('aria-busy'); }
  }, 'change');
  // Locked studies open with this tab's key when it fits (a copy just saved, a companion file), otherwise with a
  // passphrase, recovery code or district key. sessionOnly is for Verify saved copy, which must match this tab.
  function chooseJson(callback, sessionOnly = false) {
    choose('.json', async ([file]) => {
      let data, unlocked = null;
      try { data = parseJsonStrict(await file.text()); }
      catch (_) { throw new Error('Choose a readable RTI JSON file.'); }
      if (!V && data?.kind?.startsWith?.('packets-rti-locked/')) throw new Error('The study lock is unavailable. Reopen the complete RTI page.');
      if (V && V.isLocked(data)) {
        if (practiceOnly) throw new Error('This staff rehearsal opens fictional practice studies only.');
        unlocked = V.openWithSession(data, lockSession);
        if (!unlocked && sessionOnly) throw new Error('This file was locked for a different study. Choose the copy you just saved.');
        if (!unlocked) unlocked = await askUnlock(data);
        data = unlocked.file;
      } else if (sessionOnly && lockSession) {
        throw new Error('This copy is not locked. Choose the copy you just saved.');
      }
      if (practiceOnly && data?.data?.config?.rehearsal !== true) throw new Error('This staff rehearsal opens fictional practice studies only.');
      await callback(data, unlocked);
    });
  }
  function lockDialog(title, intro) {
    const d = el('dialog', null, 'rti rti-lock');
    d.setAttribute('aria-labelledby', 'rti-lock-title');
    const h = el('h2', title);
    h.id = 'rti-lock-title';
    const description = el('p', intro);
    description.id = 'rti-lock-intro';
    d.setAttribute('aria-describedby', description.id);
    d.append(h, description);
    // File reads mark the workspace busy. Keep the modal outside it so that
    // assistive technology can announce the prompt before the read finishes.
    document.body.append(d);
    return d;
  }
  function field(label, type = 'password') {
    const l = el('label', label), input = el('input');
    input.type = type;
    input.autocomplete = 'off';
    input.maxLength = 512;
    input.autocapitalize = 'none';
    input.spellcheck = false;
    l.append(input);
    return [l, input];
  }
  function buttons(d, primaryText, onPrimary, onCancel) {
    const row = el('div', null, 'rti-actions'), go = el('button', primaryText, 'btn btn-primary'), stop = el('button', 'Cancel', 'btn');
    go.type = stop.type = 'button';
    go.addEventListener('click', onPrimary);
    stop.addEventListener('click', onCancel);
    d.oncancel = e => { e.preventDefault(); onCancel(); };
    row.append(go, stop);
    d.append(row);
    return go;
  }
  // Ask for the passphrase, recovery code or district key that opens a locked file.
  function askUnlock(vault) {
    return new Promise((resolve, reject) => {
      const d = lockDialog('Open a locked study', 'Enter the study passphrase or recovery code.' +
        (districtKey && V.hasDistrictLock(vault) ? ' District IT can also use its recovery key on this copy.' : ''));
      const [label, input] = field('Passphrase or recovery code');
      const note = el('p', '', 'rti-lock-note');
      note.setAttribute('role', 'alert');
      d.append(label, note);
      const finish = (fn, value) => { d.close(); d.remove(); fn(value); };
      const go = buttons(d, 'Open', async () => {
        go.disabled = true;
        note.textContent = 'Checking…';
        try {
          await ensureRtiCrypto();
          if (!districtKey && input.value.trim().startsWith('AFSK1.')) throw new Error('Use the district recovery key only on a trusted district copy.');
          const opened = await V.unlock(vault, input.value);
          if (!d.open) return;
          input.value = '';
          finish(resolve, opened);
        } catch (e) {
          if (!d.open) return;
          note.textContent = e.message;
          go.disabled = false;
          input.select();
        }
      }, () => finish(reject, new Error('Not opened.')));
      input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat && !e.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey && !go.disabled) { e.preventDefault(); go.click(); } });
      d.showModal();
      input.focus();
    });
  }
  // First save of a study: choose a passphrase, then keep the one-time recovery code.
  function setUpLock() {
    return new Promise((resolve, reject) => {
      const d = lockDialog('Lock this study', 'Choose a unique passphrase of at least 8 characters. Use several unrelated words. ' +
        'Capital letters and extra spaces do not matter. Keep the recovery code separate from the study.' +
        (districtKey ? ' District IT can also recover this file.' : ''));
      const [l1, first] = field('Study passphrase'), [l2, second] = field('Type it again');
      const note = el('p', '', 'rti-lock-note');
      note.setAttribute('role', 'alert');
      d.append(l1, l2, note);
      const finish = (fn, value) => { d.close(); d.remove(); fn(value); };
      const go = buttons(d, 'Lock and continue', async () => {
        await ensureRtiCrypto();
        const check = V.checkPassphrase(first.value);
        if (!check.ok) { note.textContent = 'Use at least 8 characters. Three or more words are best.'; first.focus(); return; }
        if (window.AlloPacketQrCrypto.normalizePassword(first.value) !== window.AlloPacketQrCrypto.normalizePassword(second.value)) { note.textContent = 'The two passphrases do not match.'; second.focus(); return; }
        go.disabled = true;
        note.textContent = 'Locking…';
        let made;
        try { made = await V.create(first.value, { districtKey }); }
        catch (e) { if (d.open) { note.textContent = e.message; go.disabled = false; } return; }
        if (!d.open) return;
        first.value = second.value = '';
        d.replaceChildren();
        d.removeAttribute('aria-describedby');
        showRecovery(d, made, value => finish(resolve, value), () => finish(reject, new Error('Not saved. The study is still open in this tab.')));
      }, () => finish(reject, new Error('Not saved. The study is still open in this tab.')));
      first.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat && !e.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); second.focus(); } });
      second.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat && !e.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey && !go.disabled) { e.preventDefault(); go.click(); } });
      d.showModal();
      first.focus();
    });
  }
  function showRecovery(d, made, done, cancel) {
    const h = el('h2', 'Keep your recovery code');
    h.id = 'rti-lock-title';
    const code = el('p', made.recoveryCode, 'rti-code');
    const copy = el('button', 'Copy code', 'btn');
    copy.type = 'button';
    copy.addEventListener('click', async () => {
      const sh = studioHelpers();
      if (sh && typeof sh.copyTextSafe === 'function') {
        const ok = await sh.copyTextSafe(made.recoveryCode, document, window);
        if (ok) { copy.textContent = 'Copied'; }
        else { getSelection().selectAllChildren(code); copy.textContent = 'Selected. Copy it now'; }
        return;
      }
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(made.recoveryCode);
          copy.textContent = 'Copied';
          return;
        }
      } catch (_) {}
      let copied = false;
      try {
        if (document.body && typeof document.execCommand === 'function') {
          const prev = document.activeElement;
          const ta = document.createElement('textarea');
          ta.value = made.recoveryCode;
          ta.readOnly = true;
          ta.style.position = 'fixed'; ta.style.top = '-9999px'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          try { copied = !!document.execCommand('copy'); } catch (_) { copied = false; }
          document.body.removeChild(ta);
          if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
        }
      } catch (_) { copied = false; }
      if (copied) { copy.textContent = 'Copied'; }
      else { getSelection().selectAllChildren(code); copy.textContent = 'Selected. Copy it now'; }
    });
    const tick = el('label', null, 'tick'), box = el('input');
    box.type = 'checkbox';
    tick.append(box, document.createTextNode(' I stored the recovery code somewhere safe.'));
    d.append(h,
      el('p', 'If the passphrase is lost, this code opens the study instead. It is shown only now. Store it in the district ' +
        'password manager or on paper kept with other restricted records, not next to the study file.'),
      code, copy, tick);
    if (V.hasDistrictLock(made.session)) d.append(el('p', 'District IT can also open this study with the district recovery key.'));
    const go = buttons(d, 'Save study', () => { if (box.checked) done(made.session); else box.focus(); }, cancel);
    go.disabled = true;
    box.addEventListener('change', () => { go.disabled = !box.checked; });
    h.tabIndex = -1;
    h.focus();
  }
  function needRoster() {
    if (!db.roster.length) throw new Error('Load the coded roster under Study setup first.');
  }
  function top() {
    put('scope', db ? studyLabel() : 'No study open');
    put('state', !db ? 'Files stay on this device. Save before closing.' : db.demo ? 'Made-up data · Review only · Close study to start your own.'
      : db.roster.length + ' eligible · ' + db.rows.length + (db.rows.length === 1 ? ' record · ' : ' records · ') +
        (copyState || (dirty ? 'Unsaved changes' : 'Working in this tab')));
    $('save-study').disabled = !db || db.demo;
    show('verify-study', !!db && !db.demo);
    show('partner-setup', !!db?.roster.length && !db.demo);
    show('clear', !!db);
    show('open', !db);
    show('demo', !db);
    show('rehearse', !db);
    show('practice-info', !db);
    show('training-note', !!db?.config.rehearsal);
    show('create', !db && !practiceOnly);
    $('config').disabled = !!db || practiceOnly;
    $('roster').disabled = !db || db.demo || T.rosterLocked(db);
    $('merge').disabled = !db || db.demo || !!db.config.rehearsal;
    put('roster-result', db ? db.roster.length + ' eligible codes. The roster locks when data collection starts.' : 'Start a study to load a CSV with code and site columns.');
    all('[data-step]').forEach(b => { b.disabled = !db && b.dataset.step !== 'setup' && b.dataset.step !== 'support'; });
    for (const id of ['returns', 'record', 'miss', 'load-reference', 'export-scores', 'outcomes', 'outcome-template', 'log-plan', 'log-visit', 'visit-import', 'visit-import-pathway', 'visit-template', 'log-review', 'freeze', 'print-summary', 'review-growth', 'earlier-load', 'print-landmarks', 'makeup-list', 'analyze', 'print-evidence', 'pilot-print', 'partner-open', 'room-plan', 'room-template', 'room-import', 'schedule-draft', 'schedule-load', 'schedule-copy', 'schedule-export', 'instruction-missing', 'instruction-status', 'print-delivery', 'instruction-draft', 'instruction-load', 'instruction-copy', 'download', 'print-probe', 'timer', 'order-import', 'allocation-draw', 'allocation-load', 'allocation-save', 'rule-add', 'print-plan']) {
      if ($(id)) $(id).disabled = !db || db.demo || !db.roster.length;
    }
    if (db) {
      if ($('print-probe')) $('print-probe').disabled = false;
      if ($('timer')) $('timer').disabled = false;
      if ($('download')) $('download').disabled = !!db.demo;
    }
    if (db?.demo) {
      for (const id of ['print-summary', 'review-growth', 'print-landmarks', 'analyze', 'pilot-print', 'print-delivery']) {
        if ($(id)) $(id).disabled = false;
      }
    }
    $('print-progress').disabled = !db?.roster.length;
    if (!db?.roster.length) $('next-probe').disabled = true;
    if (db?.config.rehearsal) $('load-reference').disabled = true;
  }
  function changed(keepPair = false) {
    dirty = true;
    copyState = '';
    if (!keepPair) {
      paired = null;
      $('pair-list').replaceChildren();
      $('pilot-report').replaceChildren();
    }
    $('approval').checked = false;
    $('research').replaceChildren();
    show('linkage-save', false);
    $('print-evidence').disabled = true;
    top();
  }
  function renderEmptySupportReady() {
    const area = $('progress');
    if (area) {
      area.replaceChildren(el('p', 'Open a saved RTI study or choose Try sample data above to view intervention trends, monitoring probes, and student progress.', 'sub'));
    }
    put('visit-student', 'Open a study and select a student code to log scheduled days.');
    renderStudentIepBridge('', null, []);
  }
  function setRoleTab(roleKey, opts = {}) {
    const role = RTI_ROLES.find(r => r.key === roleKey) || RTI_ROLES[0];
    if (timer && role.key !== 'setup') throw new Error('Finish or stop the active timer before switching sections.');
    activeRole = role.key;
    RTI_ROLES.forEach(r => {
      const active = r.key === role.key;
      const tab = $(r.tabId);
      const panel = $(r.panelId);
      if (tab) {
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
        tab.setAttribute('data-cvd-cue', 'role-' + r.key);
      }
      if (panel) panel.classList.toggle('rti-role-hidden', !active);
      r.sections.forEach(secId => {
        if ($(secId)) $(secId).hidden = !active;
      });
    });
    const activeStep = opts.stepId || role.defaultStep;
    all('[data-step]').forEach(b => {
      if (b.dataset.step === activeStep) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    if (db) {
      if (role.key === 'interventions') drawProgress();
      if (role.key === 'setup') drawForm();
      if (role.key === 'norms') drawNorms();
      if (role.key === 'exports') { drawNorms(); resetEvidence(); drawOrder(); drawPilot(); }
    } else {
      if (role.key === 'interventions') renderEmptySupportReady();
      if (role.key === 'setup' && $('form-name') && !$('form-name').textContent.trim()) {
        put('form-name', 'Start or open a study to load a fixed check form');
      }
      if (role.key === 'norms' && $('norm-info') && !$('norm-info').textContent.trim()) {
        put('norm-info', 'Open a study or choose Try sample data above to review local benchmark scores and reference bands.');
      }
      if (role.key === 'exports') {
        if ($('gates') && !$('gates').textContent.trim()) put('gates', 'Open a study to check coordinator review gates and export a local reference.');
        if ($('partner-info') && !$('partner-info').textContent.trim()) put('partner-info', 'Open a study or choose Try sample data above to review pilot participation, rooms, and schedules.');
      }
    }
    if (opts.focusTab && $(role.tabId)) $(role.tabId).focus();
    else if (opts.focusHeading) {
      const headingEl = $(opts.focusHeading);
      if (headingEl) {
        if (headingEl.tabIndex < 0 && !headingEl.hasAttribute('tabindex')) headingEl.tabIndex = -1;
        scrollIntoViewRespectingMotion(headingEl, { block: 'nearest' });
        headingEl.focus();
      }
    }
    if (opts.announceTab !== false) {
      const activeTabEl = $(role.tabId);
      if (activeTabEl) announce('Switched to ' + String(activeTabEl.textContent || role.key).trim() + '.');
    }
    return role.key;
  }
  function step(id, focus = true) {
    if (busy && !db) return;
    if (timer && id !== 'checks') throw new Error('Finish or stop the active timer before switching sections.');
    notify('');
    const mappedRole = STEP_TO_ROLE[id] || 'interventions';
    setRoleTab(mappedRole, { stepId: id, focusHeading: focus ? (id + '-title') : '' });
  }
  all('[data-step],[data-go]').forEach(b => b.addEventListener('click', guard(() => step(b.dataset.step || b.dataset.go))));
  const roleTabList = $('rti-role-tabs');
  if (roleTabList) {
    RTI_ROLES.forEach((r, idx) => {
      const btn = $(r.tabId);
      if (!btn) return;
      btn.addEventListener('click', guard(() => setRoleTab(r.key)));
      btn.addEventListener('keydown', guard(event => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        let next = -1;
        if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = RTI_ROLES.length - 1;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          let delta = event.key === 'ArrowRight' ? 1 : -1;
          if (typeof getComputedStyle === 'function' && getComputedStyle(btn).direction === 'rtl') delta = -delta;
          next = (idx + delta + RTI_ROLES.length) % RTI_ROLES.length;
        } else return;
        event.preventDefault();
        setRoleTab(RTI_ROLES[next].key, { focusTab: true });
      }));
    });
  }
  function listMeasures(selected) {
    const grade = val('grade');
    const choices = Object.entries(F.specs).filter(([, s]) => s.grades.includes(grade)).map(([id, s]) => [id, s.name]);
    options('measure', choices, selected);
    measureInfo();
  }
  function measureInfo() {
    const key = val('measure'), s = F.specs[key];
    put('measure-info', (s.digital ? 'Student file' : 'Adult scored') + ' · ' + s.unit + ' · 3 benchmarks and ' +
      (F.list(key).length - 3) + ' candidate monitoring forms. ' +
      (['orf', 'maze'].includes(key) ? 'Maze and oral reading share passages. Assign distinct texts if using both.'
        : key === 'arithmetic' ? 'Secondary computation (signed integers, exponents/order of operations, percents/fractions of whole numbers, and multi-digit operations). Use Secondary Math or Placement for full algebra and geometry.' : 'Form comparability requires local study.'));
  }
  function windows(dates) {
    $('windows').replaceChildren(...F.seasons.map((s, i) => {
      const row = el('div', null, 'window');
      row.append(el('strong', s + ' · Form ' + 'ABC'[i]));
      ['start', 'end'].forEach((label, j) => {
        const wrap = el('label', s + ' ' + label);
        const field = el('input');
        field.type = 'date';
        field.id = label + i;
        field.value = dates[i][j];
        wrap.append(field);
        row.append(wrap);
      });
      return row;
    }));
  }
  function rosterSelect() {
    const ids = db?.roster.map(r => r.code) || [];
    for (const id of ['student', 'oral-code', 'rotation', 'miss-code']) options(id, ids, val(id));
    const choices = [['shared', 'Shared copy · type code on opening']];
    if (db && !db.demo) {
      for (let i = 0; i < ids.length; i += 50) {
        const end = Math.min(i + 50, ids.length);
        choices.push(['zip-' + i, 'Staff ZIP · ' + ids[i] + ' through ' + ids[end - 1]]);
      }
      choices.push(...ids);
    }
    options('recipient', choices);
    options('partner-measure', db ? T.companionMeasures(db).map(m => [m, F.specs[m].name]) : []);
    options('room-site', db ? [...new Set(db.roster.map(r => r.site))].sort() : []);
    top();
  }
  function load(next, target = 'support') {
    if (practiceOnly && next && !next.demo && !next.config.rehearsal) throw new Error('Use a fictional rehearsal study in this edition.');
    if ($('pilot-growth')) $('pilot-growth').replaceChildren();
    db = next;
    lockSession = null;
    exportWarned = false;
    refs = [];
    priorYears = [];
    dirty = false;
    copyState = '';
    paired = null;
    delete $('criterion').dataset.season;
    delete $('criterion').dataset.choices;
    stopClock();
    selecting = null;
    $('scores').parentElement.ontoggle = null;
    for (const id of ['scores', 'research', 'participation', 'progress', 'comparison', 'held', 'summary', 'import-report', 'printout',
      'sample-result', 'follow-up', 'gates', 'held-count', 'norm-info', 'form-name', 'form-meta', 'directions', 'examiner',
      'caution', 'rotation-note', 'risk-direction', 'letter', 'unscored', 'miss-form', 'criterion',
      'pilot-report', 'partner-info', 'pair-list', 'room-log', 'room-id', 'schedule-list', 'order-list', 'alternate',
      'delivery-report', 'delivery-list', 'allocation-info', 'rule-list', 'rule-state', 'rule-direction',
      'landmarks', 'year-comparison', 'visit-student']) $(id).replaceChildren();
    put('form-name', 'Start or open a study to load a fixed check form');
    put('held-count', 'Review exclusions');
    if ($('rti-iep-mount')) $('rti-iep-mount').replaceChildren();
    put('instruction-title', 'Check scheduled instruction and missing logs');
    show('linkage-save', false);
    delete $('cut').dataset.context;
    all('.rti input:not([type=file]), .rti textarea').forEach(i => {
      if (i.type === 'checkbox') i.checked = false;
      else i.value = i.defaultValue;
    });
    all('.rti details').forEach(d => { d.open = false; });
    all('.rti select').forEach(s => { s.selectedIndex = 0; });
    const c = db?.config;
    $('study').value = c?.study || '';
    $('grade').value = c?.grade || '9';
    $('year').value = c?.year || Number(today().slice(0, 4)) - (today().slice(5, 7) < '08' ? 1 : 0);
    listMeasures(c?.measure);
    windows(c?.windows || T.defaults(number('year')));
    rosterSelect();
    for (const id of ['oral-date', 'plan-date', 'visit-date', 'review-date', 'miss-date']) $(id).value = today();
    if (db) {
      const current = c.windows.findIndex(w => today() <= w[1]);
      const index = current < 0 || db.demo ? 0 : current;
      for (const id of ['purpose', 'season', 'research-season', 'pilot-season', 'rule-season']) $(id).selectedIndex = index;
      $('pilot-through').value = db.demo ? c.windows[2][1] : today();
      $('instruction-through').value = $('pilot-through').value;
      const start = c.year + '-08-01', end = (c.year + 1) + '-07-31';
      $('instruction-first').value = today() >= start && today() <= end ? today() : start;
      $('instruction-last').value = end;
      $('schedule-start').value = db.demo ? db.schedule[0].scheduled : today();
      setForms();
    }
    step(target, !!db);
  }
  options('grade', F.grades);
  options('condition', T.conditions);
  options('miss-reason', T.noScoreReasons);
  on('estimate', () => {
    const area = $('sample-result');
    area.replaceChildren();
    const s = S.planSample(...['size', 'complete', 'match', 'risk', 'sens', 'spec', 'share'].map(k => number('sample-' + k)));
    const roster = number('sample-size');
    area.append(metrics([['Usable scores', s.n], ['Matched', s.paired], ['In analysis', s.evaluated], ['At risk in analysis', s.positive]]),
      el('p', roster < 100 ? 'Even full participation would fall short of the 100-score minimum for a local reference. Consider additional comparable sites.'
        : 'With this roster, the local reference count and coverage checks need at least ' + s.localMinimum + ' usable scores. ' +
        (s.n < s.localMinimum ? 'Projected shortfall · ' + (s.localMinimum - s.n) + '.' : 'The projection meets those two checks only.')),
      el('p', s.found ? 'If the check identifies ' + s.found.k + ' of ' + s.positive + ' independent cases, estimated sensitivity and its 95% Wilson interval would be ' +
        interval(s.found) + '.' : 'With no independent cases, sensitivity cannot be estimated.'),
      el('p', s.cleared ? 'Correctly excluding ' + s.cleared.k + ' of ' + s.negative + ' other students gives estimated specificity and its 95% Wilson interval of ' +
        interval(s.cleared) + '.' : 'With no students outside the risk group, specificity cannot be estimated.'));
    if (s.found && s.cleared) area.append(metrics([['Expected misses', s.positive - s.found.k], ['Expected false alarms', s.negative - s.cleared.k]]));
    const targets = [s.targets, s.specificityTargets].flatMap((ts, i) => ts.map(t =>
      [i ? 'Specificity' : 'Sensitivity', '±' + t.margin + ' points', t.cases + (i ? ' outside risk' : ' at risk'), t.matched, t.invite]));
    if (targets.length) area.append(table('Approximate precision targets for the selected analysis share',
      ['Estimate', '95% margin', 'Needed in analysis', 'Total matched', 'Students to invite'], targets),
      el('p', 'Choose the larger invitation count for the desired margins. The same students contribute to the study. These normal approximations can be unreliable near 0% and 100%.', 'sub'));
    area.append(el('p', 'Illustration only. Counts round at each step. Intervals assume independent students. Allow for clustering, missing results and separate groups. A larger sample cannot correct biased participation.', 'sub'));
  });
  for (const field of all('[id^="sample-"]')) if (field.tagName === 'INPUT') field.addEventListener('input', () => $('sample-result').replaceChildren());
  on('generate', () => {
    const site = val('site').toUpperCase();
    const csv = T.makeRoster(number('roster-size'), site, val('prefix').toUpperCase());
    download(csv, 'RTI-roster-' + site + '-' + today() + '.csv', 'text/csv');
    notify('Coded roster prepared. Assign codes privately, then load this CSV in the study.');
  });
  on('year', () => { if (!db && $('year').checkValidity()) windows(T.defaults(number('year'))); }, 'change');
  on('grade', () => listMeasures(val('measure')), 'change');
  on('measure', measureInfo, 'change');
  on('create', async () => {
    await ensureRtiProbeDeps();
    load(T.study({ study: val('study').toUpperCase(), grade: val('grade'), measure: val('measure'), year: number('year'),
      windows: F.seasons.map((_, i) => [val('start' + i), val('end' + i)]) }), 'setup');
    changed();
    notify('Study started. Load a coded roster before collecting scores.');
  });
  on('demo', async () => {
    await ensureRtiProbeDeps();
    const targetStep = activeRole === 'norms' ? 'norms' : activeRole === 'setup' ? 'setup' : activeRole === 'exports' ? 'pilot' : 'support';
    load(T.demo(), targetStep);
  });
  on('rehearse', async () => {
    await ensureRtiProbeDeps();
    load(T.rehearsal(today()), 'setup');
    changed();
    notify('Training only. Use fictional codes. Save the second study under Eligible roster to practice both measures.');
  });
  on('clear', () => {
    if (timer) throw new Error('Stop the timer before closing.');
    if (dirty && !confirm(copyState ? 'The downloaded copy has not been verified. Close anyway?'
      : 'Discard unsaved changes in this tab? Existing downloads will remain.')) return;
    load(null);
    notify('Study closed. Keep or remove downloads under school policy.');
  });
  window.addEventListener('beforeunload', e => {
    if (dirty || timer) { e.preventDefault(); e.returnValue = ''; }
  });
  on('open', () => chooseJson(async (file, unlocked) => {
    await ensureRtiProbeDeps();
    load(T.open(file), 'setup');
    // After a recovery code or district key, the next save asks for a new passphrase and gives a new recovery code.
    const recovered = unlocked && (unlocked.via === 'district' || unlocked.via === 'recovery');
    lockSession = unlocked && !recovered ? unlocked.session : null;
    const reset = recovered ? ' When you save, choose a new passphrase. You will get a new recovery code.' :
      !unlocked && !db.config.rehearsal ? ' This older file is unencrypted. Save a locked copy and keep the original secure.' : '';
    notify((db.config.bindReturns ? 'Study opened. Verify the roster and window.'
      : 'Earlier study format. This study uses the original check IDs. Verify each return belongs to this study before importing.') + reset);
  }));
  on('merge', () => chooseJson(async file => {
    await ensureRtiProbeDeps();
    const joined = T.merge(db, file), keep = lockSession;
    load(joined);
    lockSession = keep;
    changed();
    notify('Combined matching studies. Review the roster and exclusions before saving.');
  }));
  // Real studies are saved locked. Fictional rehearsal studies stay readable for training.
  async function saveStaff(source, prefix = 'staff') {
    const c = source.config, file = T.save(source);
    if (!c.rehearsal) await ensureRtiCrypto();
    if (!c.rehearsal && (!V || !window.AlloPacketQrCrypto)) throw new Error('The study lock is unavailable. Keep this tab open and restore the study lock scripts.');
    if (!c.rehearsal && !lockSession) lockSession = await setUpLock();
    const data = c.rehearsal ? file : V.lock(file, lockSession);
    const text = JSON.stringify(data);
    if (new Blob([text]).size > 67108864) throw new Error('This study is too large to reopen. Nothing was downloaded.');
    const label = c.rehearsal ? c.study + '-G' + c.grade + '-' + c.measure : 'locked';
    download(text, 'RTI-' + prefix + '-' + label + '-' + today() + '.json');
  }
  on('save-study', async () => {
    await saveStaff(db);
    copyState = 'Download requested · Verify saved copy';
    top();
    notify('Download requested. Choose Verify saved copy and select the saved staff file before closing.');
  });
  on('verify-study', () => chooseJson(file => {
    T.verifyCopy(db, file);
    dirty = false;
    copyState = 'Saved copy verified';
    top();
    notify(lockSession ? 'This locked copy reopens and matches the study in this tab. Keep it in restricted storage.'
      : 'This copy reopens and matches the study in this tab. Keep it in restricted storage.');
  }, true));
  on('partner-save', async () => {
    const next = T.companion(db, val('partner-measure'));
    await saveStaff(next, 'blank');
    notify('Separate ' + F.specs[next.config.measure].name + ' file requested with ' + next.roster.length +
      ' codes and no results. The current study still needs its own saved copy.');
  });
  on('roster-template', () => download('code,site\r\nP001,EAST\r\nP002,EAST\r\n', 'RTI-roster-template.csv', 'text/csv'));
  on('roster', () => choose('.csv', async ([file]) => {
    T.setRoster(db, await file.text());
    rosterSelect();
    setForms();
    changed();
    notify('Loaded ' + db.roster.length + ' codes. Check the eligible count, then choose Give checks.');
  }));

  let timer = null;
  function stopClock() {
    clearInterval(timer);
    timer = null;
    put('clock', '');
    put('timer', 'Start timer');
    for (const id of ['purpose', 'letter', 'rotation', 'oral-code', 'print-probe']) $(id).disabled = false;
    if (db) top();
  }
  function setForms() {
    const i = $('purpose').selectedIndex;
    const monitor = i === 3;
    const letters = F.list(db.config.measure);
    const rotation = monitor && val('rotation') ? T.rotation(db, val('rotation')) : null;
    const candidates = rotation?.order || letters.slice(3);
    options('letter', monitor ? candidates.map(l => [l, l + (rotation?.used.has(l) ? ' · used' :
      rotation?.reserved.has(l) ? ' · form comparison' : '')]) : [letters[i]], rotation?.next);
    show('rotation-label', monitor && !!db.roster.length);
    if (monitor && val('rotation')) $('oral-code').value = val('rotation');
    $('recipient').value = monitor && !db.demo && val('rotation') ? val('rotation') : 'shared';
    $('recipient').disabled = monitor && !!val('rotation');
    drawForm();
  }
  function drawForm() {
    const f = T.canonical(db, val('letter'));
    const digital = !!f.lesson;
    const isMathPaper = digital && ['math', 'arithmetic', 'missing', 'quantity'].includes(f.measure);
    show('digital', digital);
    show('returns', digital);
    for (const id of ['counts', 'adult', 'record']) show(id, !digital);
    const dlBtn = $('download');
    if (dlBtn && dlBtn.parentNode) {
      let mathPrintBtn = $('print-math-probe');
      if (!mathPrintBtn) {
        mathPrintBtn = el('button', 'Print paper probe & digit key', 'btn');
        mathPrintBtn.type = 'button';
        mathPrintBtn.id = 'print-math-probe';
        mathPrintBtn.setAttribute('data-rti-print-math-probe', '1');
        mathPrintBtn.addEventListener('click', guard(() => printMathProbe(T.canonical(db, val('letter')))));
        dlBtn.parentNode.append(mathPrintBtn);
      }
      mathPrintBtn.hidden = !isMathPaper;
    }
    put('form-name', f.title);
    put('miss-form', 'Recording for ' + f.purpose + ' · Form ' + f.letter);
    if (f.purpose === 'Monitor') $('miss-code').value = val('rotation');
    const window = db.config.windows[F.seasons.indexOf(f.purpose)];
    put('form-meta', [f.purpose, 'Form ' + f.letter, window?.join(' through '), f.limit ? f.limit + ' seconds' : 'Stopwatch',
      f.total + (f.measure === 'nwf' ? ' sounds' : f.measure === 'orf' ? ' words' : ' items'), f.unit, f.protocol + ' · ' + f.fp.slice(0, 10)].filter(Boolean).join(' / '));
    put('directions', f.instructions);
    put('examiner', digital ? 'Present the same instructions, examples and time limit. Give no answers, hints or extra practice during scoring.'
      : f.lit.data.examinerDirections);
    put('caution', f.caution);
    const used = T.seenForms(db).filter(r => r.letter === f.letter);
    const rotation = f.purpose === 'Monitor' && val('rotation') ? T.rotation(db, val('rotation')) : null;
    const repeat = rotation?.used.has(f.letter);
    $('download').disabled = !!repeat || !!db.demo;
    put('rotation-note', repeat ? (rotation.next ? 'This student has already used this form. Next unused form • ' + rotation.next :
      'No unused forms remain for this student. Consult the team before continuing.') :
      rotation?.reserved.has(f.letter) ? 'Reserved for this student’s form comparison. Check the assigned order and dates. This result stays out of the intervention trend.' :
      used.length ? 'This form has ' + used.length + ' prior record(s) here. Check prior exposure before assigning.' : '');
    if (!digital) {
      put('attempt-name', f.measure === 'nwf' ? 'Letter sounds attempted' : f.measure === 'orf' ? 'Words attempted' : 'Items attempted');
      $('attempted').max = f.total;
      $('attempted').value = f.lower ? f.total : '';
      $('errors').value = '';
      if ($('orf-sc-wrap')) show('orf-sc-wrap', f.measure === 'orf');
      if ($('orf-sc')) $('orf-sc').value = '';
      $('seconds').value = f.limit || '';
    }
    $('attest').checked = false;
  }
  on('purpose', setForms, 'change');
  on('rotation', setForms, 'change');
  on('oral-code', () => {
    $('attest').checked = false;
    if (val('purpose') === 'Monitor') {
      $('rotation').value = val('oral-code');
      setForms();
    } else drawForm();
  }, 'change');
  on('letter', drawForm, 'change');
  on('condition', () => { $('attest').checked = false; }, 'change');
  function codedCopy(html, id) {
    const page = window.AlloPacketChecks.withCodeName(html, T.code(id));
    if (page === html) throw new Error('Could not attach a study code. Use a supervised shared copy.');
    return page;
  }
  function teacherCode(id) {
    const code = val(id);
    if (code && code.length < 4) throw new Error('Use at least four characters for the optional teacher code.');
    return code;
  }
  on('download', async () => {
    await ensureRtiProbeDeps();
    const f = T.canonical(db, val('letter'));
    const html = F.packet(f, teacherCode('teacher-code'), db.config);
    const stem = (db.config.rehearsal ? 'REHEARSAL-' : '') + 'Check-' + f.measure + '-' + f.letter + '-' + f.fp.slice(0, 6);
    const who = val('recipient');
    const used = new Set(T.seenForms(db).filter(r => r.letter === f.letter).map(r => r.code));
    const assigned = id => {
      if (used.has(id)) throw new Error('This code already has a record on this form. Check prior exposure.');
      return codedCopy(html, id);
    };
    let omitted = 0;
    if (who.startsWith('zip-')) {
      const first = Number(who.slice(4)), zip = window.AlloPacketZip.create();
      const group = db.roster.slice(first, first + 50);
      for (const r of group) {
        if (used.has(r.code)) omitted++;
        else zip.add(stem + '-' + r.code + '.html', assigned(r.code));
      }
      if (omitted === group.length) throw new Error('Every code in this batch already has a record on this form.');
      download(new Blob(zip.finish()), 'Staff-' + stem + '-' + (first + 1) + '.zip', 'application/zip');
    } else {
      download(who === 'shared' ? html : assigned(who), stem + '-' + who + '.html', 'text/html');
    }
    $('teacher-code').value = '';
    notify(who.startsWith('zip-') ? 'Keep the ZIP with staff. Distribute each HTML file privately by code. Previously tested codes omitted • ' + omitted : 'Student file prepared. Return the original JSON or CSV for review.');
  });
  on('miss', () => {
    if (timer) throw new Error('Stop the timer before recording a missed check.');
    const item = { code: val('miss-code'), date: val('miss-date'), reason: val('miss-reason'), letter: val('letter') };
    T.miss(db, item);
    changed();
    drawForm();
    notify(item.code + ' · ' + item.letter + ' · ' + item.reason + '. See Participation and missing codes for the log.');
  });
  on('timer', () => {
    const f = T.canonical(db, val('letter'));
    if (timer) {
      const time = parseFloat($('clock').textContent);
      stopClock();
      $('seconds').value = time;
      put('clock', time + ' s');
      return;
    }
    const start = performance.now();
    put('timer', 'Stop timer');
    for (const id of ['purpose', 'letter', 'rotation', 'oral-code', 'record', 'print-probe']) $(id).disabled = true;
    put('clock', '0.0 s');
    timer = setInterval(() => {
      const t = (performance.now() - start) / 1000;
      if (f.limit && t >= f.limit) {
        stopClock();
        $('seconds').value = f.limit;
        put('clock', 'Stop · ' + f.limit + ' s');
        put('status', 'Time is up. Mark the last item.');
      } else put('clock', t.toFixed(1) + ' s');
    }, 100);
  });
  document.addEventListener('visibilitychange', () => {
    if (timer && document.hidden) {
      stopClock();
      $('seconds').value = '';
      $('condition').value = 'Interrupted';
      $('attest').checked = false;
      notify('The timer was interrupted. Do not use this administration for norms.', true);
    }
  });
  window.addEventListener('pagehide', () => { if (timer) stopClock(); });
  function attest() {
    needRoster();
    if (!$('attest').checked) throw new Error('Confirm the conditions for this administration before recording.');
    $('attest').checked = false;
    return val('condition');
  }
  on('record', () => {
    const rawSc = $('orf-sc') && !($('orf-sc-wrap') && $('orf-sc-wrap').hidden) ? val('orf-sc') : '';
    const fields = { code: val('oral-code'), date: val('oral-date'), letter: val('letter'), attempted: number('attempted'),
      errors: number('errors'), seconds: number('seconds'), condition: attest() };
    if (rawSc !== '') fields.selfCorrections = number('orf-sc');
    const row = T.oralRecord(db, fields);
    const result = T.append(db, [row]);
    changed();
    drawForm();
    const held = T.audit(db).held.find(h => h.row.sid === row.sid);
    const scLabel = row.selfCorrections != null ? (' · ' + row.selfCorrections + ' SC') : '';
    notify(result.added ? row.code + ' · ' + row.score + ' ' + F.specs[db.config.measure].unit + scLabel +
      (held ? ' · Held for review • ' + held.why.join(', ') : ' · Recorded') : 'This score is already in the study.');
  });
  on('returns', () => {
    const condition = attest();
    choose('.csv,.json,.zip', async files => {
      await ensureRtiProbeDeps();
      const records = [], rejected = [];
      let count = 0, bytes = 0;
      const read = async (text, name) => {
        if (++count > 500 || (bytes += text.length) > 64000000) throw new Error('Split this import into smaller batches.');
        try { records.push(await T.digitalRecord(db, text, condition)); }
        catch (e) { rejected.push([name, e.message]); }
        if (count % 20 === 0) {
          put('status', 'Checking returns · ' + count);
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      };
      for (const file of files) {
        if (/\.zip$/i.test(file.name)) {
          const zip = await window.AlloPacketResults.unpackZip(await file.arrayBuffer(), { maxFiles: 500 - count });
          if (!zip.ok || zip.leftOut) throw new Error(zip.why || 'Some entries were left out. Split the folder into smaller batches.');
          zip.skipped.forEach(e => rejected.push([e.name, e.why]));
          for (const entry of zip.entries) await read(entry.text, entry.name);
        } else await read(await file.text(), file.name);
      }
      const result = T.append(db, records);
      if (result.added) { changed(); drawForm(); }
      const held = new Map(T.audit(db).held.map(h => [h.row.sid, h.why.join(', ')]));
      const report = $('import-report');
      report.replaceChildren();
      if (rejected.length) report.append(table('Files not imported', ['Local file', 'Reason'], rejected));
      if (records.length) report.append(table('Checked returns', ['Code', 'Date', 'Form', 'Score', 'Status'],
        records.map(r => [r.code, r.date, r.letter, r.score, held.get(r.sid) || rowPurpose(r)])));
      notify(result.added + ' added · ' + result.copies + ' copies skipped · ' + rejected.length + ' not imported. See the import report below.');
    }, true);
  });

  async function print(...nodes) {
    const out = $('printout');
    out.replaceChildren(...nodes.map(n => n.cloneNode(true)));
    out.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    await Promise.all(Array.from(out.querySelectorAll('img')).map(img => img.decode()));
    document.body.classList.add('print-rti');
    out.hidden = false;
    announce('Preparing print view.');
    window.print();
  }
  window.addEventListener('afterprint', () => {
    document.body.classList.remove('print-rti');
    show('printout', false);
    $('printout').replaceChildren();
  });
  function printMathProbe(f) {
    const items = (f.items || []).filter(it => it && !it.practice);
    const practice = (f.items || []).filter(it => it && it.practice);
    const isDigits = f.measure === 'math' || f.measure === 'arithmetic';
    const student = el('div', null, 'paper'), teacher = el('div', null, 'paper');
    const title = f.title + ' · Form ' + f.letter;
    student.append(el('h2', title), el('p', 'Study code __________   Date __________   Time limit: ' + (f.limit || 120) + ' s'));
    student.append(el('p', f.instructions));
    const itemLabel = it => {
      if (it.left != null && it.right != null) return 'Circle the greater number:   ' + it.left + '    or    ' + it.right;
      const expr = String(it.shown || it.display || it.word || '').trim();
      return expr.endsWith('=') ? expr : (expr.includes('=') || /\bof\b/i.test(expr) ? (expr + ' =') : (expr + ' ='));
    };
    if (practice.length) {
      student.append(el('h3', 'Practice (untimed)'));
      const pList = el('ol');
      practice.forEach(it => pList.append(el('li', itemLabel(it) + ' ________')));
      student.append(pList);
    }
    student.append(el('h3', 'Timed Probe — Start Here'));
    const sList = el('ol');
    items.forEach(it => sList.append(el('li', itemLabel(it) + ' ____________')));
    student.append(sList);
    teacher.append(
      el('h2', 'Examiner Scoring Key · ' + title),
      el('p', 'Study code __________   Date __________   Form ID ' + f.fp.slice(0, 10) + '   Time: ' + (f.limit || 120) + ' s'),
      el('p', 'Read aloud • ' + f.instructions),
      el('p', isDigits
        ? 'CBM Digits-Correct Scoring: award 1 point for each correct digit in its correct place value (wrong sign earns 0 digits). Divide total digits correct by minutes used for DCPM.'
        : 'Award 1 point per correct item. Record items attempted, correct, and elapsed seconds.')
    );
    let cum = 0;
    const keyRows = items.map((it, idx) => {
      const ansStr = String(it.answer != null ? it.answer : '');
      const pts = isDigits ? String(Math.abs(Number(ansStr))).length : 1;
      cum += pts;
      return [String(idx + 1), itemLabel(it), ansStr, String(pts), String(cum)];
    });
    teacher.append(
      table('Answer key & cumulative ' + (isDigits ? 'digits' : 'points'),
        ['#', 'Item', 'Answer', isDigits ? 'Digits' : 'Pts', 'Cumulative'], keyRows),
      el('p', 'Attempted ____    ' + (isDigits ? 'Digits correct ____    DCPM ____' : 'Correct ____') + '    Seconds ____    Condition __________')
    );
    return print(student, teacher);
  }
  on('print-probe', () => {
    const f = T.canonical(db, val('letter')), data = f.lit.data;
    const student = el('div', null, 'paper'), teacher = el('div', null, 'paper');
    const title = f.measure === 'orf' ? f.title + ' · Form ' + f.letter : f.title;
    student.append(el('h2', title));
    const grid = (words, examiner = false) => {
      const line = el('div', null, 'gridline' + (f.measure === 'lnf' ? ' letters' : '') + (examiner ? ' scoring' : ''));
      for (const word of words) {
        if (!examiner && data.itemPictures?.[word]) {
          const image = el('img');
          image.src = data.itemPictures[word];
          image.alt = word;
          line.append(image);
        } else line.append(el('span', word));
      }
      return line;
    };
    if (data.practiceItems?.length) student.append(el('p', 'Practice'), grid(data.practiceItems), el('p', 'Start here'));
    if (f.measure === 'orf') student.append(el('p', data.lines.flatMap(line => line.items).join(' '), 'reading'));
    else data.lines.forEach(line => student.append(grid(line.items)));
    teacher.append(el('h2', 'Examiner · ' + title), el('p', 'Study code __________   Date __________   Form ID ' + f.fp.slice(0, 10)),
      el('p', 'Read aloud • ' + f.instructions), el('p', data.examinerDirections));
    if (f.measure === 'orf') teacher.append(el('p', 'Mark S for substitution, – for omission, ^ for insertion and T for a supplied word. Each counts as one error. Mark SC for self-correction without an error.'));
    teacher.append(el('p', 'Right column shows cumulative ' + (f.measure === 'nwf' ? 'letter sounds.' : f.measure === 'orf' ? 'words.' : 'items.')));
    data.lines.forEach(line => {
      const p = el('div', null, 'guide-line');
      p.append(f.measure === 'orf' ? el('span', line.items.join(' ')) : grid(line.items, true), el('b', line.cumulative));
      teacher.append(p);
    });
    teacher.append(el('p', (f.measure === 'nwf' ? 'Sounds' : f.measure === 'orf' ? 'Words' : 'Items') + ' attempted ____    Errors ____    Seconds ____    Conditions __________'));
    return print(student, teacher);
  });

  function rowPurpose(r) {
    if ('ABC'.includes(r.letter)) return F.seasons['ABC'.indexOf(r.letter)];
    return db.assignments.some(p => p.code === r.code && p.letter === r.letter) ? 'Form comparison' : 'Monitoring';
  }
  function drawLandmarks(s, form, index) {
    const box = $('landmarks'), earlier = $('year-comparison'), pair = priorYears[index], ref = refs[index];
    box.replaceChildren();
    earlier.replaceChildren();
    $('earlier-load').disabled = !ref;
    show('earlier-clear', !!pair);
    $('print-landmarks').disabled = s.n < 10 && !pair;
    const sites = new Map(db.roster.map(r => [r.code, r.site]));
    const a = S.landmarkReview(s.rows.map(r => ({ score: r.score, site: sites.get(r.code) })), s.sites.map(r => r.site), form.lower);
    if (a) {
      box.append(table('Current records · ' + s.n + ' usable scores · ' + form.unit,
        ['Landmark', 'Score', 'Weaker', 'Equal', 'Weaker only', 'Weaker or equal'],
        a.rows.map(r => [r.label, r.score, r.weaker, r.equal, pct(r.weaker, a.n), pct(r.inclusive, a.n)])),
        el('p', 'Compare the last two columns to see how ties change the share included. An interpolated score may have no exact matches. Keep tied students together. These percentages cannot determine risk.'));
      if (a.ranges) box.append(table('Recalculate after leaving out one site at a time', a.rows.map(r => r.label),
        [a.ranges.map(range => range.map(fmt).join(' to '))]),
        el('p', 'Ranges show the smallest and largest landmark across ' + a.sites + ' omissions. Wide changes suggest the mix of participating sites matters. These ranges measure neither individual change nor statistical confidence.', 'sub'));
      else box.append(el('p', 'To check how much one site changes the results, include at least two sites with ten or more usable scores at each.', 'sub'));
    } else box.append(el('p', 'Ten usable scores in this window are needed for the tie review.'));
    if (!pair) {
      if (!ref) earlier.append(el('p', 'No current frozen reference loaded for this window.', 'sub'));
      return;
    }
    const rows = [pair.prior, pair.current], data = r => [r.year + ' · ' + r.study + ' · ' + r.version, r.window.join(' through '),
      r.n + ' / ' + r.eligible, pct(r.n, r.eligible), r.date];
    earlier.append(el('h3', 'Two frozen references · ' + form.unit),
      table('Participation and dates', ['Year · Study · Version', 'Window', 'Usable / roster', 'Coverage', 'Release'], rows.map(data)),
      table('Recorded landmarks', ['Starting year', 'P10', 'P25', 'P50', 'P75', 'P90'],
        [...rows.map(r => [r.year, ...r.values.map(fmt)]), ['Current minus earlier', ...pair.changes.map(fmt)]]),
      el('p', (form.lower ? 'Lower times are stronger.' : 'Higher scores are stronger.') +
        ' Review changes in participation, administration dates, instruction and access. Differences between cohorts cannot establish individual growth, stability in future years or screening validity.'));
    if (s.n !== ref.n || s.eligible !== ref.eligible || ref.marks.some((v, j) => v !== s.marks[j])) {
      earlier.append(el('p', 'The open records differ from the current frozen reference. The year comparison uses only the two frozen files.', 'note'));
    }
  }
  function drawNorms() {
    const index = season(), form = T.canonical(db, 'ABC'[index]);
    const a = T.audit(db), s = T.summary(db, index, a);
    const profile = F.seasons[index] + ' · ' + db.config.windows[index].join(' through ') + ' · Form ' + form.letter +
      ' · ' + form.unit + ' · ' + form.fp.slice(0, 10);
    put('norm-info', profile);
    const box = $('summary');
    box.replaceChildren(metrics([['Eligible roster', s.eligible], ['Included', s.n], ['Coverage', pct(s.n, s.eligible)], ['Held records', s.held]]));
    if (s.eligible && !db.demo && !db.config.rehearsal) {
      const target = 'Count and coverage minimum · ' + s.minimum + ' usable scores. ';
      if (s.shortfall) {
        const detail = s.eligible < s.minimum ? 'This roster alone is too small for a reference.'
          : today() > db.config.windows[index][1] ? 'The window has closed. Reconcile outstanding returns from the original testing dates.'
          : s.makeup.length < s.shortfall ? 'Too few codes remain without known exposure. Do not repeat forms or drop students to meet the target.'
          : 'Verify permission and exposure before any in-window makeup.';
        box.append(el('p', target + 'Still needed · ' + s.shortfall + '. Without known exposure · ' + s.makeup.length + '. ' + detail, 'note'));
      } else box.append(el('p', target + 'Check every site, score distribution and testing condition before coordinator review.', 'sub'));
    }
    const marks = ['P10', 'P25', 'P50', 'P75', 'P90'];
    if (s.n >= 10) {
      const title = s.n < 100 ? 'Descriptive group only' : 'Provisional local distribution';
      box.append(table(title + ' · ' + form.unit, ['Mean', 'Sample SD', ...marks], [[s.mean, s.sd, ...s.marks].map(fmt)]),
        el('p', 'P50 is the middle score. ' + (form.lower ? 'Fewer seconds indicate stronger performance. ' : 'Higher scores indicate stronger performance. ') +
          'Landmarks interpolate between ordered scores. Ties can collapse several percentiles. Tail estimates are unstable in small groups.'),
        el('p', 'Access conditions recorded for ' + s.access + ' included students. Zero scores • ' + s.floor + (form.lower ? '' : '. Finished the entire form • ' + s.ceiling) + '. Check coverage and unusual concentrations before use.', 'sub'));
      box.append(table('95% intervals for percentile scores', marks, [s.ranges.map(pair => pair ? pair.map(fmt).join(' to ') : 'Unbounded')]),
        el('p', 'Order-statistic intervals illustrate sampling uncertainty for a wider population under independent, representative sampling. They do not measure individual score error or correct for missing students. An unbounded interval has too little data at one end.', 'sub'));
      if (s.missing.length) {
        const x = S.missingScenarios(s.rows.map(r => r.score), s.eligible, form.lower);
        const endpoint = v => v === null ? 'Unknown' : fmt(v);
        box.append(table('Effect of missing results · ' + x.missing + ' without usable scores', ['Performance', ...marks], [
          ['All weaker', ...x.weaker.map(endpoint)], ['All stronger', ...x.stronger.map(endpoint)]
        ]), el('p', 'These two scenarios show how missing scores could shift the full roster’s percentiles. Unknown means a needed rank falls among unobserved scores. No substitute scores enter the study or reference.', 'sub'));
      }
    } else box.append(el('p', 'Group statistics appear with at least 10 eligible scores. Review individual results below.', 'note'));
    const participation = $('participation');
    participation.replaceChildren(table('Coverage by site', ['Site', 'Roster', 'Included', 'Coverage'],
      s.sites.map(site => [site.site, site.eligible, site.n, pct(site.n, site.eligible)])),
      el('p', s.missing.length ? 'Without an eligible benchmark • ' + s.missing.map(r => r.code).join(', ') : 'No missing codes.'),
      el('p', s.makeup.length + ' without known exposure. Verify testing permission, outside exposure and window dates before offering a makeup.'));
    if (s.suppressed) participation.append(el('p', 'Group comparison withheld because a group has fewer than ten roster members. Review participation privately with the school data lead.'));
    if (s.groups.length) participation.append(table('Internal coverage by roster group', ['Group', 'Roster', 'Included', 'Coverage'],
      s.groups.map(g => [g.id, g.eligible, g.n, pct(g.n, g.eligible)])),
      el('p', 'Largest difference in coverage • ' + fmt(s.gap * 100) + ' percentage points. Check missing codes and barriers before interpreting the distribution.'));
    if (s.gap != null && s.gap >= 0.1 - 1e-10) box.append(el('p', 'Coverage differs by at least 10 percentage points across roster groups. Review access and missing students before using this distribution.', 'note'));
    $('makeup-list').disabled = db.demo || !s.makeup.length;
    const unscored = $('unscored');
    unscored.replaceChildren();
    if (db.unscored.length) unscored.append(table('Missed checks across all forms', ['Code', 'Date', 'Form', 'Reason', 'Correction'],
      db.unscored.map(r => {
        const remove = el('button', 'Remove', 'btn btn-small');
        remove.type = 'button';
        remove.disabled = db.demo;
        remove.setAttribute('aria-label', 'Remove missed check for ' + r.code + ' on ' + r.date + ' form ' + r.letter);
        remove.addEventListener('click', guard(() => {
          if (!confirm('Remove this entry error? Keep all actual exposures. Record any correction in the school log.')) return;
          db.unscored = db.unscored.filter(v => v !== r);
          changed();
          drawNorms();
          notify('Missed check entry removed. Check the revised counts.');
        }));
        return [r.code, r.date, r.letter, r.reason, remove];
      })));
    const held = $('held');
    put('held-count', 'Review exclusions across all forms (' + a.held.length + ')');
    held.replaceChildren(a.held.length ? table('Held records', ['Code', 'Date', 'Form', 'Reason'],
      a.held.map(h => [h.row.code, h.row.date, h.row.letter, h.why.join(', ')])) : el('p', 'No flagged records.'));
    const reason = new Map(a.held.map(h => [h.row.sid, h.why.join(', ')]));
    const scores = $('scores');
    scores.replaceChildren();
    const drawRows = () => {
      const view = db.rows.filter(r => r.letter === form.letter || !'ABC'.includes(r.letter) || reason.has(r.sid));
      const labels = ['Code', 'Date', 'Form', 'Score', 'Condition', 'Use', 'Correction'];
      const drawPage = (page = 0) => {
        scores.replaceChildren(table('Selected window, all monitoring and exclusions', labels, view.slice(page * 50, page * 50 + 50).map(r => {
          const button = el('button', 'Remove', 'btn btn-small');
          button.type = 'button';
          button.disabled = db.demo;
          button.setAttribute('aria-label', 'Remove entry for ' + r.code + ' on ' + r.date + ' form ' + r.letter);
          button.addEventListener('click', guard(() => {
            if (!confirm('Remove this entry error from the study? Retain actual repeat administrations. The original return file remains on disk.')) return;
            db.rows = db.rows.filter(v => v !== r);
            changed();
            drawNorms();
            notify('Entry removed. Record the correction in your local log. Previously frozen references have not changed.');
          }));
          const useNote = (reason.get(r.sid) || rowPurpose(r)) + (r.selfCorrections != null ? (' · SC: ' + r.selfCorrections) : '');
          return [r.code, r.date, r.letter, r.score, r.condition, useNote, button];
        })));
        if (view.length > 50) {
          const nav = el('div', null, 'rti-actions');
          for (const delta of [-1, 1]) {
            const btn = el('button', delta === -1 ? 'Previous' : 'Next', 'btn btn-small');
            btn.type = 'button';
            btn.disabled = page + delta < 0 || (page + delta) * 50 >= view.length;
            btn.addEventListener('click', () => drawPage(page + delta));
            nav.append(btn);
          }
          nav.append(el('span', 'Page ' + (page + 1) + ' of ' + Math.ceil(view.length / 50)));
          scores.append(nav);
        }
      };
      drawPage();
    };
    const fold = scores.parentElement;
    fold.ontoggle = () => { if (fold.open) drawRows(); };
    if (fold.open) drawRows();
    $('approval').checked = false;
    const holds = s.blocked.slice();
    if (today() <= db.config.windows[index][1]) holds.push('Testing window is still open');
    put('gates', holds.length ? 'On hold • ' + holds.join(' · ') : 'Ready for coordinator review.');
    $('freeze').disabled = !!holds.length;
    const ref = refs[index];
    drawLandmarks(s, form, index);
    const comparison = $('comparison');
    comparison.replaceChildren();
    if (ref) {
      comparison.append(table('Frozen reference ' + ref.version + ' · ' + ref.date + ' · ' + ref.n + ' of ' + ref.eligible, marks, [ref.marks.map(fmt)]));
      if (s.n !== ref.n || s.eligible !== ref.eligible || ref.marks.some((v, j) => v !== s.marks[j])) {
        comparison.append(el('p', 'The current counts or landmarks differ from the frozen file. Bands still use the frozen version. Confirm that the difference is intended, such as a site using a district comparison. Review corrections before further use.', 'note'));
      }
      if (s.n) comparison.append(table('Internal student comparisons', ['Code', 'Score', 'Local band'],
        s.rows.map(r => {
          const bandVal = T.band(ref, r);
          const badge = el('span', bandVal, 'rti-band-badge');
          badge.setAttribute('data-cvd-cue', bandCueFor(bandVal));
          return [r.code, r.score, badge];
        })));
    }
  }
  on('season', drawNorms, 'change');
  on('makeup-list', () => {
    const s = T.summary(db, season());
    const list = ['code,site', ...s.makeup.map(r => [r.code, r.site].map(csvCell).join(','))];
    download(list.join('\r\n'), 'RTI-restricted-makeup-' + db.config.study + '-' + db.config.measure + '-' + F.seasons[season()] + '.csv', 'text/csv');
    notify('Possible makeup codes only. Keep the full roster as the denominator and check local permission first.');
  });
  on('freeze', () => {
    const i = season();
    const file = T.freeze(db, i, val('version').toUpperCase(), today(), $('approval').checked);
    refs[i] = T.reference(db, file, i);
    priorYears[i] = null;
    download(JSON.stringify(file), 'RTI-reference-' + db.config.study + '-' + db.config.measure + '-' + F.seasons[i] + '-' + refs[i].version + '.json');
    drawNorms();
    notify('Frozen comparison loaded. Keep the downloaded reference and its approval record together.');
  });
  on('load-reference', () => chooseJson(file => {
    const i = season();
    refs[i] = T.reference(db, file, i);
    priorYears[i] = null;
    drawNorms();
    notify('Reference matched. Student bands appear only for eligible scores in this window.');
  }));
  on('earlier-load', () => {
    const i = season();
    chooseJson(file => {
      if (i !== season()) throw new Error('Choose the matching window again.');
      priorYears[i] = T.compareYears(db, i, refs[i], file);
      drawNorms();
      notify('Compared frozen references. Student bands and exports still use only this year’s approved file.');
    });
  });
  on('earlier-clear', () => { priorYears[season()] = null; drawNorms(); });
  on('print-landmarks', () => print(heading('Reference review'), $('norm-info'), $('landmarks'), $('year-comparison')));
  on('export-scores', () => {
    const a = T.audit(db), sites = new Map(db.roster.map(r => [r.code, r.site]));
    const held = new Map(a.held.map(h => [h.row.sid, h.why.join(' | ')]));
    const rows = [['study', 'site', 'code', 'grade', 'measure', 'unit', 'date', 'form', 'fingerprint', 'purpose', 'score', 'digits_correct', 'attempted',
      'correct', 'seconds', 'condition', 'exclusion', 'diag_summary', 'reference', 'band', 'self_corrections']];
    db.rows.forEach(r => {
      const f = T.canonical(db, r.letter), ref = !held.has(r.sid) && refs['ABC'.indexOf(r.letter)];
      const diagSummary = r.diag && typeof r.diag === 'object'
        ? Object.keys(r.diag).sort().map(k => k + ':' + r.diag[k]).join('; ')
        : '';
      rows.push([db.config.study, sites.get(r.code), r.code, f.grade, f.measure, f.unit, r.date, r.letter, r.fp, rowPurpose(r),
        r.score, r.digits != null ? r.digits : '', r.attempted, r.correct, r.seconds, r.condition, held.get(r.sid) || '', diagSummary, ref ? ref.version : '', ref ? T.band(ref, r) : '',
        r.selfCorrections != null ? r.selfCorrections : '']);
    });
    download(rows.map(row => row.map(csvCell).join(',')).join('\r\n'), 'RTI-restricted-scores-' + db.config.study + '-' + db.config.measure + '.csv', 'text/csv');
    notify('Staff export includes coded student data across all windows. Keep it restricted.');
  });
  function heading(title) {
    const h = el('div');
    h.append(el('h2', title), el('p', studyLabel()), el('p', 'Field study · ' + today() + ' · Internal review only. No screening or placement determinations.'));
    return h;
  }
  on('print-summary', () => print(heading('Local participation and score summary'), $('norm-info'), $('summary'), $('gates')));
  const pilotSeason = () => $('pilot-season').selectedIndex;
  const pilotForm = () => 'ABC'[pilotSeason()];
  function pilotCsv(name, source) {
    const c = db.config;
    download(source, ['RTI', name, c.study, 'G' + c.grade, c.measure, F.seasons[pilotSeason()]].join('-') + '.csv', 'text/csv');
  }
  if ($('review-growth')) on('review-growth', () => {
    step('pilot');
    const title = $('pilot-growth').querySelector('h3');
    if (title) { title.tabIndex = -1; title.focus(); }
  });
  function drawPilot() {
    const i = pilotSeason(), window = db.config.windows[i], report = $('pilot-report');
    if (paired && paired.season !== i) paired = null;
    $('pilot-print').disabled = true;
    $('partner-open').disabled = !db.roster.length;
    show('partner-clear', !!paired && !db.demo);
    show('partner-open', !db.demo);
    show('room-fold', !!db.roster.length);
    show('schedule-fold', !!db.roster.length);
    show('pair-fold', false);
    $('pair-list').replaceChildren();
    $('schedule-list').replaceChildren();
    report.replaceChildren();
    if ($('pilot-growth')) $('pilot-growth').replaceChildren();
    if (!db.roster.length) {
      put('partner-info', 'Load the full eligible roster under Study setup to start this review.');
      return;
    }
    if (db.demo && !paired) paired = T.reconcile(db, null, i);
    put('partner-info', db.demo ? 'Practice review with two made-up studies. The checklists and codes are examples.'
      : paired ? 'Viewing a snapshot of ' + F.specs[paired.partner.measure].name + '. Scores remain separate. Reopen the second file after any changes.'
      : 'Use a staff file with the identical roster, calendar and study code in another domain. Create it in Study setup. The comparison stays in this tab only.');
    const checked = T.audit(db), main = T.coverage(db, i, checked), roster = main.eligible;
    if (growth) growth.mount($('pilot-growth'), { study: growth.fromStudy(db, checked), demo: db.demo });
    const name = c => F.specs[c.measure].name;
    const list = paired ? [main, paired.partner] : [main];
    const period = F.seasons[i] + ' · Form ' + pilotForm() + ' · ' + window.join(' through ');
    report.append(el('h3', period),
      table('Participation out of ' + roster + ' eligible students', ['Measure', 'Usable', 'Coverage', 'Held', 'Exposed only', 'Unresolved'],
        list.map(c => [name(c), c.n, pct(c.n, roster), c.counts.Held, c.counts.Exposed, roster - c.n - c.counts.Held - c.counts.Exposed])),
      el('p', 'Count each student once per measure. Unresolved includes absences, checks never given and missing records. Aim for 90% usable per measure. Review every missed class.', 'sub'));
    for (const c of list) {
      const action = [];
      if (c.n * 10 < 9 * roster) action.push('below the 90% participation target');
      if (c.missingSites) action.push('sites without a usable score · ' + c.missingSites);
      if (c.suppressed) action.push('group comparison withheld for small groups');
      else if (c.gap == null) action.push('no roster group comparison');
      else action.push('group coverage gap ' + fmt(c.gap * 100) + ' percentage points' +
        (c.gap >= .1 - 1e-10 ? ' · investigate barriers' : ''));
      if (c.heldRecords) action.push('held records · ' + c.heldRecords + ' (' + c.reasons.map(([r, n]) => r + ' ' + n).join(', ') + ')');
      report.append(el('p', name(c) + ' · ' + action.join(' · ') + '.'));
    }
    if (paired) {
      const { both, first, second, neither, partner, pending } = paired;
      if (paired.splitConflict) report.append(el('p', 'Sample assignments differ between the two studies for at least one code. Check the approved split before cross-measure research. Participation totals remain separate.', 'note'));
      const sensitive = [both, first, second, neither].some(n => n > 0 && n < 10);
      if (!sensitive) report.append(table('Usable checks across the two studies', ['Both', name(main) + ' only', name(partner) + ' only', 'Neither'],
        [[both, first, second, neither]]));
      else report.append(el('p', 'Combined counts withheld because at least one cell has fewer than ten students. Review missing codes privately.', 'sub'));
      const box = $('pair-list');
      box.append(metrics([['Both', both], [name(main) + ' only', first], [name(partner) + ' only', second], ['Neither', neither]]));
      if (pending.length) box.append(privateList('Private follow-up · ' + pending.length + ' codes', ['Code', 'Site', name(main), name(partner)],
        pending.map(r => [r.code, r.site, r.a, r.b])));
      else box.append(el('p', 'All students have usable results on both measures.'));
      $('pair-save').disabled = db.demo || !pending.length;
      show('pair-fold', true);
    }
    drawRooms(report);
    drawSchedule(report, checked);
    report.append(el('p', 'Use the approved school calendar and independent evidence. Check access, privacy and scoring concerns immediately. Record the team’s action and next review separately.', 'sub'));
    $('pilot-print').disabled = roster < 10;
    if (roster < 10) report.append(el('p', 'Printing is withheld for rosters under ten. Review the records privately.'));
  }
  on('pilot-season', () => {
    paired = null;
    $('pair-fold').open = false;
    drawPilot();
  }, 'change');
  on('pilot-through', drawPilot, 'change');
  on('partner-open', () => {
    const i = pilotSeason();
    paired = null;
    drawPilot();
    chooseJson(file => {
      if (i !== pilotSeason()) throw new Error('The window changed. Choose the comparison file again.');
      paired = T.reconcile(db, file, i);
      drawPilot();
      notify('Rosters match. Review participation separately for each measure. The second study was not merged.');
    });
  });
  on('partner-clear', () => { paired = null; drawPilot(); notify('Comparison removed from this tab.'); });
  on('pair-save', () => {
    if (!paired || db.demo || paired.season !== pilotSeason()) throw new Error('Compare the two staff files first.');
    const rows = [['code', 'site', 'form', db.config.measure, paired.partner.measure],
      ...paired.pending.map(r => [r.code, r.site, pilotForm(), r.a, r.b])];
    pilotCsv('restricted-follow-up-' + paired.partner.measure, rows.map(r => r.map(csvCell).join(',')).join('\r\n'));
    notify('Keep the list restricted. A missing score does not establish that a student can repeat a form.');
  });
  on('pilot-print', () => print(heading('Pilot participation and delivery'), $('pilot-report')));
  for (const [key, choices] of Object.entries(T.roomChoices)) {
    options('room-' + key, key === 'status' ? choices : [['', 'Choose…'], ...choices]);
  }
  const currentRooms = () => db.rooms.filter(r => r.site === val('room-site') && r.form === pilotForm());
  function drawRooms(report) {
    const s = T.roomSummary(db, pilotSeason());
    report.append(el('h3', 'Primary class periods'));
    if (!s.planned) report.append(el('p', 'No room plan recorded here. If two measures share a period, check the lead study.'));
    else {
      const alerts = [];
      if (s.unplannedSites) alerts.push('sites without a plan · ' + s.unplannedSites);
      if (s.pending || s.missed) alerts.push('check outstanding logs and missed classes');
      if (s.observed < 2) alerts.push('fewer than two periods observed');
      if (s.onTime * 10 < s.planned * 9) alerts.push('below 90% confirmed within 20 minutes');
      if (s.changed || s.review) alerts.push('review protocol changes and outstanding returns');
      report.append(table('Checklists in the open study', ['Scheduled', 'Complete', 'Pending', 'Missed', 'Observed', 'Within 20 min'],
        [[s.planned, s.complete, s.pending, s.missed, s.observed, s.onTime + ' of ' + s.planned + ' (' + pct(s.onTime, s.planned) + ')']]),
        el('p', 'Protocol changes · ' + s.changed + ' · Return issues · ' + s.review +
          (s.barriers.length ? ' · Main barriers · ' + s.barriers.map(([b, n]) => b + ' ' + n).join(', ') : '') + '.'));
      if (alerts.length) report.append(el('p', 'Follow-up · ' + alerts.join(' · ') + '.'));
    }
    listRooms();
  }
  function listRooms() {
    const rows = currentRooms();
    $('room-count').value = rows.length || '';
    $('room-count').max = db.roster.filter(r => r.site === val('room-site')).length;
    $('room-count').disabled = $('room-plan').disabled = db.demo;
    $('room-template').disabled = $('room-import').disabled = db.demo || !rows.length;
    show('room-editor', !!rows.length);
    $('room-log').replaceChildren();
    const selected = val('room-id');
    options('room-id', rows.map(r => r.room), selected);
    if (!rows.length) return;
    $('room-log').append(privateList('Periods at this site · ' + F.seasons[pilotSeason()], ['Room', 'Status', 'Date', 'Minutes', 'Observed', 'Protocol', 'Returns', 'Barrier'],
      rows.map(r => T.roomColumns.slice(2).map(k => r[k] || '—'))));
    editRoom();
  }
  function roomFields() {
    show('room-details', val('room-status') !== 'Pending');
    all('.room-complete').forEach(label => { label.hidden = val('room-status') !== 'Complete'; });
  }
  function editRoom() {
    const r = currentRooms().find(r => r.room === val('room-id'));
    if (!r) return;
    for (const key of T.roomColumns.slice(3)) {
      $('room-' + key).value = r[key];
      $('room-' + key).disabled = db.demo;
    }
    const range = db.config.windows[pilotSeason()];
    $('room-date').min = range[0];
    $('room-date').max = range[1];
    $('room-record').disabled = db.demo;
    roomFields();
  }
  on('room-site', listRooms, 'change');
  on('room-id', editRoom, 'change');
  on('room-status', roomFields, 'change');
  on('room-plan', () => {
    const total = number('room-count');
    if (!Number.isInteger(total) || total < 1 || total > Number($('room-count').max)) throw new Error('Enter a whole number up to the site roster count.');
    if (total > currentRooms().length && !confirm('Plan ' + total + ' primary periods for ' + val('room-site') + ' in ' +
      F.seasons[pilotSeason()] + '? Missing or canceled periods will remain in the total.')) return;
    T.planRooms(db, pilotSeason(), val('room-site'), total);
    changed(true);
    drawPilot();
    notify('Room plan recorded. Save the staff study and collect a checklist for each scheduled period.');
  });
  on('room-template', () => pilotCsv('room-log-' + val('room-site'), T.roomTemplate(db, pilotSeason(), val('room-site'))));
  on('room-import', () => {
    const i = pilotSeason(), site = val('room-site');
    choose('.csv', async ([file]) => {
      const result = T.importRooms(db, i, site, await file.text());
      if (result.added) changed(true);
      drawPilot();
      notify(result.added + ' checklists added · ' + result.copies + ' unchanged. Review the room totals.');
    });
  });
  on('room-record', () => {
    const prior = currentRooms().find(r => r.room === val('room-id')), status = val('room-status');
    const complete = status === 'Complete', pending = status === 'Pending';
    const entry = { ...prior, status, date: pending ? '' : val('room-date'), minutes: complete ? number('room-minutes') : '',
      barrier: pending ? '' : val('room-barrier'), observed: complete ? val('room-observed') : '',
      protocol: complete ? val('room-protocol') : '', returns: complete ? val('room-returns') : '' };
    if (prior.status !== 'Pending' && !confirm('Correct this checklist for ' + prior.room + '? Keep the original and log the change separately.')) return;
    const result = T.recordRooms(db, pilotSeason(), prior.site, [entry], true);
    if (result.added) changed(true);
    drawPilot();
    notify(prior.room + ' · ' + status + '. Save the study to retain changes.');
  });
  on('room-print', () => {
    const i = pilotSeason(), f = pilotForm(), sheet = el('div', null, 'paper room-sheet');
    const measures = [db.config.measure];
    if (paired && paired.season === i) measures.push(paired.partner.measure);
    // Keep the pilot's reading-first order regardless of which file is open.
    if (measures.includes('maze') && measures.includes('arithmetic')) measures.sort(a => a === 'maze' ? -1 : 1);
    sheet.append(el('h2', 'Proctor checklist · ' + F.seasons[i] + ' · Form ' + f),
      el('p', [db.demo ? 'Practice only' : db.config.study, 'Grade ' + db.config.grade, val('room-site'), val('room-id'),
        db.config.windows[i].join(' through ')].join(' · ')),
      el('h3', 'Before students start'),
      el('p', '□ Verify participation, private codes, assigned forms, prior exposure, devices and required supports. Prepare an alternative activity. Keep the class key separate.'),
      el('p', '□ Explain that this pilot does not affect grades. Follow the approved directions. Stop for distress, an access failure, a privacy concern or a scoring problem.'));
    for (const m of measures) {
      const form = F.get(m, db.config.grade, f);
      sheet.append(el('h3', F.specs[m].name + ' · ' + (form.limit ? form.limit + ' seconds' : 'Stopwatch') + ' · ' + form.fp.slice(0, 10)),
        el('p', 'Read aloud · “' + form.instructions + '”'),
        el('p', form.lesson ? '□ Complete the built-in examples, then begin together. Give no hints or extra practice. Save each original return privately.'
          : '□ Use the separate student and examiner sheets. Follow the printed administration and scoring rules.'));
    }
    sheet.append(el('h3', 'At the end of the period'),
      el('p', '□ Confirm receipts by code. Document missed checks, interruptions and individual changes separately. Do not repeat exposed material.'),
      el('p', '□ Secure staff and student files. Follow the approved cleanup plan. Report unresolved issues to the coordinator.'),
      el('p', 'Date ____________     □ Complete    □ Missed      Total minutes (round up) ______'),
      el('p', 'Observed independently  □ Yes  □ No      Protocol  □ As planned  □ Changed'),
      el('p', 'Returns  □ Reconciled  □ Review     For a missed class record only date and barrier.'),
      el('p', 'Main barrier   ' + T.roomChoices.barrier.map(v => '□ ' + v).join('   ')),
      el('p', 'Internal pilot · Return to the coordinator. Keep student details off this sheet.'));
    return print(sheet);
  });
  function drawSchedule(report, checked) {
    for (const id of ['schedule-draft', 'schedule-load', 'schedule-start', 'schedule-count', 'schedule-interval']) {
      $(id).disabled = db.demo || !db.plans.length;
    }
    $('schedule-copy').disabled = $('schedule-export').disabled = db.demo || !db.schedule.length;
    const list = $('schedule-list');
    if (!db.plans.length) list.append(el('p', 'Start an intervention plan before preparing a schedule.'));
    const s = T.monitoring(db, val('pilot-through'), checked);
    report.append(el('h3', 'Monitoring through ' + s.through + ' · ' + F.specs[db.config.measure].name));
    if (s.gaps.length) {
      report.append(el('p', s.gaps.length + ' of ' + s.phases + ' started phases have no probe dates within the plan. Check the calendar before interpreting coverage.'));
      list.append(privateList('Started phases with no scheduled probes · private', ['Code', 'Phase start'], s.gaps.map(r => [r.code, r.date])));
    }
    if (!s.rows.length) {
      report.append(el('p', 'No monitoring schedule loaded. Instructional attendance alone cannot establish probe coverage.'));
      return;
    }
    const c = s.counts;
    report.append(table('Scheduled probes since the start of the study', ['Due', 'Usable', 'Coverage', 'Held or exposed', 'Absent or not given', 'No record', 'Upcoming'],
      [[s.due, s.usable, pct(s.usable, s.due), c.Held + c.Exposed, c.Absent + c['Not given'], c['No record'], c.Upcoming]]),
      el('p', s.moved + ' dates moved in this schedule. Count one usable monitoring result per code on the scheduled or rescheduled day. ' +
        (s.due && s.usable * 5 < 4 * s.due ? 'Below 80% usable. Review barriers and scheduling.' : 'Check coverage against the full planned calendar.'), 'sub'));
    const outside = s.rows.filter(r => r.check);
    if (outside.length) {
      report.append(el('p', outside.length + ' scheduled dates fall after a target or conclusion. The calendar retains those appointments. Check the phase dates before using the coverage figures.'));
      list.append(privateList('Dates outside the plan · private', ['Code', 'Date', 'Status', 'Check'],
        outside.map(r => [r.code, r.date, r.status, r.check])));
    }
    const missing = s.rows.filter(r => !['Usable', 'Upcoming'].includes(r.status));
    list.append(missing.length ? privateList('Due without usable results · private follow-up', ['Code', 'Original date', 'Due date', 'Status'],
      missing.map(r => [r.code, r.scheduled, r.date, r.status])) : el('p', 'No due checks lack a usable result through the selected date.'));
  }
  on('schedule-draft', () => {
    const csv = T.scheduleTemplate(db, val('schedule-start'), number('schedule-count'), number('schedule-interval'));
    pilotCsv('restricted-probe-draft', csv);
    notify('Review the draft against actual plans and the school calendar before loading. No dates added yet.');
  });
  on('schedule-load', () => choose('.csv', async ([file]) => {
    const batch = T.scheduleBatch(db, await file.text());
    if (!batch.added && !batch.moved) { notify('All scheduled dates already match.'); return; }
    if (!confirm('Add ' + batch.added + ' and change ' + batch.moved + ' scheduled checks? Verify the school calendar. Keep missed dates in the schedule.')) return;
    db.schedule = batch.schedule;
    changed(true);
    drawPilot();
    notify(batch.added + ' scheduled · ' + batch.moved + ' changed · ' + batch.copies + ' unchanged. Save this study.');
  }));
  function scheduleCsv(audit) {
    const cols = audit ? T.scheduleColumns.concat('date', 'status', 'check') : T.scheduleColumns;
    const rows = audit ? T.monitoring(db, val('pilot-through')).rows : db.schedule;
    const csv = [cols.map(csvCell).join(','), ...rows.map(r => cols.map(k => csvCell(r[k])).join(','))].join('\r\n');
    pilotCsv('restricted-probe-' + (audit ? 'status-' + val('pilot-through') : 'schedule'), csv);
    notify('Keep coded schedules and reports in restricted storage.');
  }
  on('schedule-copy', () => scheduleCsv(false));
  on('schedule-export', () => scheduleCsv(true));
  function chart(label, coords, axes, goal, fit) {
    const svg = (tag, attrs) => {
      const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
      return n;
    };
    const figure = svg('svg', { viewBox: '0 0 480 228', class: 'chart', role: 'img', 'aria-label': label, 'data-cvd-cue': 'rti-chart' });
    if (cvdOn) figure.setAttribute('data-cvd-palette', 'okabe-ito');
    const yMax = Math.max(1, ...coords.map(p => p[1]), goal[1], goal[2]);
    const xMax = Math.max(1, ...coords.map(p => p[0]), goal[0]);
    const x = v => 44 + 408 * v / xMax, y = v => 188 - 166 * v / yMax;
    const goalStroke = cvdOn ? '#D55E00' : 'currentColor';
    const dataStroke = cvdOn ? '#0072B2' : 'currentColor';
    function line(x1, y1, x2, y2, dash = false) {
      figure.append(svg('line', { x1, y1, x2, y2, stroke: dash ? goalStroke : 'currentColor', 'stroke-width': dash ? 2 : 1.6, 'stroke-dasharray': dash ? '6 4' : 'none' }));
    }
    function labelAt(text, px, py, anchor = 'middle') {
      const t = svg('text', { x: px, y: py, 'text-anchor': anchor, fill: 'currentColor', 'font-size': 14 });
      t.textContent = text;
      figure.append(t);
    }
    line(x(0), y(0), x(xMax), y(0));
    line(x(0), y(0), x(0), y(yMax));
    line(x(0), y(goal[1]), x(goal[0]), y(goal[2]), true);
    if (fit && Number.isFinite(fit.slope) && Number.isFinite(fit.intercept) && coords.length >= 2) {
      const tx1 = coords[0][0], tx2 = Math.max(coords[coords.length - 1][0], tx1 + 0.01);
      const clampY = v => Math.max(0, Math.min(yMax, v));
      const ty1 = clampY(fit.intercept + fit.slope * tx1);
      const ty2 = clampY(fit.intercept + fit.slope * tx2);
      figure.append(svg('line', {
        x1: x(tx1), y1: y(ty1), x2: x(tx2), y2: y(ty2),
        stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-dasharray': '2 3',
        class: 'ols-trend', 'data-ols-trend': '1'
      }));
    }
    labelAt(fmt(yMax), 38, 26, 'end');
    labelAt('0', 38, 194, 'end');
    labelAt(fmt(xMax), 452, 208);
    labelAt(axes, 240, 218);
    figure.append(svg('polyline', { points: coords.map(([a, b]) => x(a) + ',' + y(b)).join(' '), stroke: dataStroke, 'stroke-width': 2.2, fill: 'none' }));
    if (coords.length <= 40) coords.forEach(([a, b]) => figure.append(svg('circle', { cx: x(a), cy: y(b), r: 4.5, class: 'mark', fill: dataStroke })));
    return figure;
  }

  function drawFollowUp(checked) {
    const list = $('follow-up'), current = today();
    const latest = (map, row) => {
      if (!map.has(row.code) || row.date > map.get(row.code).date) map.set(row.code, row);
      return map;
    };
    const plans = db.plans.reduce(latest, new Map());
    const reviews = db.reviews.reduce(latest, new Map());
    const ended = new Set(db.reviews.filter(r => r.action === 'Conclude' && r.date >= plans.get(r.code)?.date).map(r => r.code));
    const probes = checked.monitor.reduce(latest, new Map());
    const bulk = !!F.specs[db.config.measure].digital && !!plans.size && !db.demo;
    const headers = ['Code', 'Plan start', 'Last usable probe', 'Unused form', 'Follow-up', 'Quick actions'];
    if (bulk) headers.push('Include');
    show('probe-files', bulk);
    const activeMeasure = db.config.measure;
    const activeIsMath = isMathMeasureId(activeMeasure);
    const activeMathStep = mathPathwayStepForMeasure(activeMeasure, db.config.grade);
    const activeCodes = [...plans.keys()];
    const rows = [...plans.values()].map(plan => {
      const id = plan.code, last = probes.get(id), review = reviews.get(id);
      const due = review && review.date >= plan.date ? review.next : null;
      const find = el('button', id, 'btn btn-small');
      find.type = 'button';
      find.addEventListener('click', guard(() => {
        $('student').value = id;
        resetEntry();
        drawProgress();
        $('student').focus();
      }));
      const next = ended.has(id) ? null : T.rotation(db, id).next;
      const actWrap = el('div', null, 'rti-actions');
      const wkBtn = el('a', 'Schedule in Weekly Rotation', 'btn btn-small');
      wkBtn.href = buildWeekPlannerHrefForRti(activeMeasure, [id], 'RTI ' + id);
      wkBtn.target = '_blank';
      wkBtn.rel = 'noopener';
      wkBtn.setAttribute('data-rti-row-week-planner', id);
      actWrap.append(wkBtn);
      if (activeIsMath) {
        const mpBtn = el('a', 'Math Step ' + activeMathStep, 'btn btn-small');
        mpBtn.href = 'packets-math-pathway.html#step=' + activeMathStep + '&builder=1';
        mpBtn.target = '_blank';
        mpBtn.rel = 'noopener';
        mpBtn.setAttribute('data-rti-row-math-pathway', id);
        actWrap.append(mpBtn);
      }
      const row = [find, plan.date, last && last.date >= plan.date ? last.date : 'None', ended.has(id) ? 'Concluded' : next || 'None left',
        due ? due + (due <= current ? ' · Check now' : '') : 'Set with team', actWrap];
      if (bulk) {
        const pick = el('input');
        pick.type = 'checkbox';
        pick.value = id;
        pick.disabled = !next;
        pick.setAttribute('aria-label', 'Include a monitoring file for ' + id);
        row.push(pick);
      }
      return row;
    }).sort((a, b) => a[4].localeCompare(b[4]));
    if (rows.length) {
      const groupBar = el('div', null, 'rti-actions');
      const grpWk = el('a', 'Schedule active group in Weekly Rotation', 'btn btn-small');
      grpWk.href = buildWeekPlannerHrefForRti(activeMeasure, activeCodes, 'RTI Group (' + activeMeasure + ')');
      grpWk.target = '_blank';
      grpWk.rel = 'noopener';
      grpWk.setAttribute('data-rti-group-week-planner', '1');
      groupBar.append(grpWk);
      if (activeIsMath) {
        const grpMp = el('a', 'Open Guided Math Pathway (Step ' + activeMathStep + ')', 'btn btn-small');
        grpMp.href = 'packets-math-pathway.html#step=' + activeMathStep + '&builder=1';
        grpMp.target = '_blank';
        grpMp.rel = 'noopener';
        grpMp.setAttribute('data-rti-group-math-pathway', '1');
        groupBar.append(grpMp);
      }
      list.replaceChildren(table('Latest recorded phases', headers, rows), groupBar);
    } else {
      list.replaceChildren(el('p', 'No intervention plans recorded yet.'));
    }
  }
  on('probe-zip', async () => {
    await ensureRtiProbeDeps();
    const ids = all('#follow-up input:checked:enabled').map(node => node.value);
    if (!ids.length || ids.length > 50) throw new Error('Select between one and 50 scheduled students.');
    const password = teacherCode('probe-password'), zip = window.AlloPacketZip.create(), pages = new Map();
    for (const id of ids) {
      const letter = T.rotation(db, id).next;
      if (!letter) throw new Error('No unused form remains for ' + id + '.');
      const form = T.canonical(db, letter);
      if (!pages.has(letter)) pages.set(letter, F.packet(form, password, db.config));
      zip.add('Check-' + form.measure + '-' + letter + '-' + form.fp.slice(0, 6) + '-' + id + '.html', codedCopy(pages.get(letter), id));
    }
    download(new Blob(zip.finish()), 'Staff-monitor-' + db.config.study + '-' + db.config.measure + '-' + today() + '.zip', 'application/zip');
    $('probe-password').value = '';
    all('#follow-up input').forEach(node => { node.checked = false; });
    notify('Prepared ' + ids.length + ' monitoring files. Give each student only their own HTML. Reconcile returns before issuing the next set.');
  });
  $('follow-up').parentElement.addEventListener('toggle', () => {
    if (db && $('follow-up').parentElement.open) drawFollowUp(T.audit(db));
  });
  const deliveryColumns = ['code', 'date', 'planned', 'actual', 'status', 'fidelity', 'check'];
  function enterDayButton(row) {
    const b = el('button', 'Enter day', 'btn btn-small');
    b.type = 'button';
    b.setAttribute('aria-label', 'Enter day for ' + row.code + ' on ' + row.date);
    b.addEventListener('click', guard(() => {
      const switching = row.code !== val('student');
      const hasDraft = val('visit-note') || val('delivered') || val('attendance') !== 'Present' ||
        (switching && (val('review-note') || val('next-date') || ($('plan-fold').open &&
          ['focus', 'strategy', 'baseline', 'goal', 'target', 'minutes', 'frequency', 'size'].some(id => val(id)))));
      if (hasDraft && !confirm('Open this missing day? Any unfinished entries in the fields being reset will be cleared. Recorded entries stay in the study.')) return;
      if (switching) {
        $('student').value = row.code;
        resetEntry();
      }
      $('visit-date').value = row.date;
      $('visit-note').value = $('delivered').value = '';
      $('attendance').selectedIndex = $('fidelity').selectedIndex = 0;
      drawProgress();
      $('visit-fold').open = true;
      $('attendance').focus();
    }));
    return b;
  }
  function staffCsv(name, data) {
    const c = db.config;
    download(data, ['RTI-restricted', name, c.study, c.year, 'G' + c.grade, c.measure].join('-') + '.csv', 'text/csv');
  }
  function drawDelivery(id) {
    const report = $('delivery-report'), list = $('delivery-list'), through = val('instruction-through');
    report.replaceChildren();
    list.replaceChildren();
    show('instruction-editor', !db.demo);
    for (const name of ['instruction-draft', 'instruction-load']) $(name).disabled = db.demo || !db.plans.length;
    $('instruction-copy').disabled = db.demo || !db.instruction.length;
    for (const name of ['instruction-status', 'instruction-missing', 'print-delivery']) $(name).disabled = true;
    put('instruction-title', 'Check scheduled instruction and missing logs');
    if (!T.validDate(through)) {
      report.append(el('p', 'Choose a date to review scheduled instruction.'));
      return;
    }
    if (!db.instruction.length) {
      report.append(el('p', db.plans.length ? 'No instruction calendar loaded. Prepare one below to check for missing logs. Logged days alone cannot show the share of scheduled instruction delivered.' :
        'Start a plan first. Then prepare a calendar for each group.'));
      return;
    }
    const s = T.delivery(db, through);
    put('instruction-title', 'Instruction calendar · ' + s.missing + ' missing logs through ' + through);
    $('instruction-status').disabled = db.demo;
    $('instruction-missing').disabled = db.demo || !s.missing;
    $('print-delivery').disabled = false;
    report.append(el('h3', 'Instruction through ' + through),
      metrics([['Days due', s.due], ['Logged', s.logged], ['Missing logs', s.missing], ['Upcoming', s.upcoming]]),
      el('p', 'One day means one scheduled student on a date. A missing log leaves delivery unknown. Check for holidays and missing calendar entries.'),
      table('Scheduled days and implementation', ['With minutes', 'As planned¹', 'Absent', 'Canceled', 'Present with no minutes', 'Log coverage'],
        [[s.delivered, s.asPlanned, s.absent, s.canceled, s.logged - s.delivered - s.absent - s.canceled, pct(s.logged, s.due)]]),
      el('p', '¹ Counted when staff recorded As planned and met the scheduled minutes for that day.', 'sub'),
      table('Instructional minutes on days due', ['Planned', 'Logged', 'Counted up to daily plan', 'Documented share', 'Planned without a log'],
        [[s.plannedMinutes, s.actualMinutes, s.creditedMinutes, pct(s.creditedMinutes, s.plannedMinutes), s.missingMinutes]]),
      el('p', 'The documented share counts up to the planned minutes each day. Longer sessions cannot fill gaps on other dates. Extra days are listed separately.'),
      el('p', s.extra.length + ' logs outside the calendar · ' + s.check + ' scheduled days to check against the current plans · ' +
        s.unscheduled.length + ' started phases without scheduled days. Verify the calendar before drawing conclusions.', 'delivery-note'));
    const missing = s.rows.filter(r => r.status === 'Missing log' || r.check).concat(s.extra);
    if (s.unscheduled.length) list.append(privateList('Started phases without a calendar · private', ['Code', 'Start date'],
      s.unscheduled.map(r => [r.code, r.date])));
    if (missing.length) {
      const columns = ['Code', 'Date', 'Planned', 'Logged', 'Status', 'Check'];
      const edit = !db.demo && s.missing;
      if (edit) columns.push('Action');
      list.append(privateList('Check these days · private', columns, missing.map(r => {
        const cells = [r.code, r.date, r.planned ?? '—', r.actual ?? '—', r.status, r.check || '—'];
        if (edit) cells.push(r.status === 'Missing log' ? () => enterDayButton(r) : '—');
        return cells;
      })));
    }
    if (s.missing) list.append(el('p', 'Complete the missing log template from source records. Omit unknown days. Load it under Log a scheduled day. Keep all coded lists private.'));
    if (id) {
      const a = T.delivery(db, through, id);
      const parts = [a.logged + ' of ' + a.due + ' scheduled days logged', a.missing + ' missing', a.extra.length + ' outside the calendar'];
      if (a.due) parts.push(a.creditedMinutes + ' of ' + a.plannedMinutes + ' minutes documented up to each day’s plan');
      if (a.unscheduled.length) parts.push(a.unscheduled.length + ' started phases without a calendar');
      if (a.check) parts.push(a.check + ' days to check against the plan');
      $('progress').append(el('p', 'Instruction calendar through ' + through + ' · ' + parts.join(' · ') + '.', 'delivery-note'));
    }
  }
  on('instruction-through', drawProgress, 'input');
  on('instruction-draft', () => {
    const days = all('#instruction-days input:checked').map(i => Number(i.value));
    const codes = val('instruction-codes').split(/[\s,]+/).filter(Boolean);
    const draft = T.instructionTemplate(db, val('instruction-first'), val('instruction-last'), days, codes);
    staffCsv('instruction-draft', draft);
    notify('Draft saved. Verify codes, minutes, holidays and closures before loading. No dates have been added yet.');
  });
  on('instruction-load', () => choose('.csv', async ([file]) => {
    const batch = T.instructionBatch(db, await file.text());
    if (!batch.added) { notify('Every submitted day is already scheduled.'); return; }
    if (!confirm('Add ' + batch.added + ' scheduled student days and ' + batch.minutes + ' planned minutes? ' +
      (batch.check ? batch.check + ' days are outside active dates or differ from plan minutes. Review those days first. ' : '') +
      'Verify calendar, minutes and holidays. Later imports cannot silently remove or change these entries.')) return;
    db.instruction = batch.instruction;
    changed(true);
    drawProgress();
    notify(batch.added + ' instruction days added · ' + batch.copies + ' copies skipped. Save and verify the study.');
  }));
  on('instruction-copy', () => staffCsv('instruction-calendar', T.instructionCsv(db.instruction)));
  on('instruction-missing', () => {
    staffCsv('missing-logs-' + val('instruction-through'), T.missingLogs(db, val('instruction-through')));
    notify('Enter only verified attendance, minutes and delivery. Load the completed file under Log a scheduled day.');
  });
  on('instruction-status', () => {
    const s = T.delivery(db, val('instruction-through'));
    staffCsv('instruction-status-' + s.through, [deliveryColumns.join(','), ...s.rows.concat(s.extra).map(r =>
      deliveryColumns.map(k => r[k]).join(','))].join('\r\n'));
    notify('Restricted day list includes all calendar and extra days. Keep it with authorized staff.');
  });
  on('print-delivery', () => print(heading('Instructional delivery'), $('delivery-report')));
  const RTI_MATH_STUDIO_SKILLS = Object.freeze([
    ['Core Skills (18)', [
      ['parts', 'Split a set'], ['ten', 'Complete a ten'], ['teen', 'Build teen numbers'],
      ['bridge', 'Make ten to add'], ['back', 'Subtract through ten'], ['trade', 'Regroup ten ones'],
      ['groups', 'Count equal groups'], ['share', 'Share equally'], ['half', 'Find half of a set'],
      ['tenths', 'Connect tenths to percent'], ['story', 'Find the change'], ['box', 'Solve for a missing part'],
      ['line', 'Count on a number line'], ['columns', 'Add tens and ones'], ['unbundle', 'Exchange a ten to subtract'],
      ['quarters', 'Find one quarter'], ['fraction', 'Find several equal parts'], ['factor', 'Find a missing factor'],
    ]],
    ['Worksheet & Upper-Grade Skills (32)', [
      ['makeWhole', 'Complete a whole'], ['equivalent', 'Make equivalent fractions'], ['compareHalf', 'Compare with one half'],
      ['equivalentScale', 'Equivalent fractions (×3, ×4 & simplify)'], ['mixedImproper', 'Mixed numbers & improper fractions'],
      ['fractionOps', 'Multiply & divide fractions'], ['columnSubtract', 'Subtract tens and ones · no trade'],
      ['regroupAdd', 'Add two-digit numbers · regroup'], ['regroupSubtract', 'Subtract two-digit numbers · trade'],
      ['doubles', 'Add doubles'], ['nearDoubles', 'Add near doubles'], ['startMinus', 'Find the starting amount (subtraction)'],
      ['missingTake', 'Find the amount taken away'], ['startDivide', 'Find the total in equal groups'],
      ['missingGroups', 'Find the number of equal groups'], ['wideAdd', 'Add 3- and 4-digit numbers · no regrouping'],
      ['carryPlaces', 'Add 3- and 4-digit numbers · regroup'], ['wideSubtract', 'Subtract 3- and 4-digit numbers · no trade'],
      ['tradePlaces', 'Subtract 3- and 4-digit numbers · trade'], ['crossZeros', 'Subtract across zeros'],
      ['fiveGroups', 'Multiply from five groups'], ['splitTimes', 'Multiply by tens and ones (area model)'],
      ['areaTwoDigit', '2-digit × 2-digit area-model multiplication'], ['shareTens', 'Divide by place · no trade'],
      ['shareTrade', 'Divide by place · trade tens'], ['shareRemainders', 'Divide with remainders'],
      ['shareThreeDigit', '3-digit ÷ 1-digit by place'], ['decimalAdd', 'Add decimals (tenths & hundredths)'],
      ['decimalSubtract', 'Subtract decimals (tenths & hundredths)'], ['signedOps', 'Signed integer operations on the number line'],
      ['ratioRate', 'Ratios & unit rates'], ['linearEq', '1-step & 2-step linear equations'],
    ]],
  ]);
  function cleanRtiStudentCode(rawCode) {
    let cur = '';
    const src = String(rawCode || '');
    try { cur = (src.normalize ? src.normalize('NFC') : src).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), ''); } catch (_) { cur = src.replace(/[^\w .-]+/g, ''); }
    return cur.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
  }
  function sanitizeLearnerCode(raw) {
    return cleanRtiStudentCode(raw);
  }
  function isMathMeasureId(measure) {
    const mId = String(measure || '').toLowerCase();
    return /math|arithmetic|math_comp|computation|missing_?num|^missing$|quantity|qd|mn|frac|word.?prob/.test(mId)
      && !/read|lit|vocab|maze|orf|nwf|lnf|ran|phon|sound/.test(mId);
  }
  function withLearnersHash(baseHref, codes) {
    const list = (Array.isArray(codes) ? codes : [codes]).map(sanitizeLearnerCode).filter(Boolean);
    if (!list.length) return baseHref;
    const unique = [...new Set(list)].slice(0, 40);
    return baseHref + (baseHref.indexOf('#') >= 0 ? '&learners=' : '#learners=') + encodeURIComponent(unique.join(','));
  }
  function mathPathwayStepForMeasure(measure, grade) {
    const mId = String(measure || '').toLowerCase();
    const g = String(grade || '').toUpperCase();
    const gNum = g === 'K' ? 0 : (Number(g) || 0);
    if (/quantity|qd/.test(mId)) return gNum <= 0 ? 1 : 2;
    if (/missing|mn/.test(mId)) return 3;
    if (/frac/.test(mId)) return 7;
    if (/word.?prob/.test(mId)) return gNum >= 6 ? 10 : 5;
    if (/arithmetic/.test(mId) || gNum >= 6) return gNum >= 8 ? 13 : 11;
    if (gNum <= 0) return 1;
    if (gNum === 1) return 2;
    if (gNum === 2) return 3;
    if (gNum === 3) return 5;
    return 6;
  }
  function weekDaysForMeasure(measure) {
    const mId = String(measure || '').toLowerCase();
    const isMath = isMathMeasureId(mId);
    if (isMath) {
      if (/quantity|qd/.test(mId)) return ['place_value', 'number_line', 'place_value', 'math', 'math_check'];
      if (/missing|mn/.test(mId)) return ['number_line', 'balance', 'number_line', 'math', 'math_check'];
      if (/frac/.test(mId)) return ['fractions', 'number_line', 'fractions', 'word_problem', 'math_check'];
      if (/word.?prob/.test(mId)) return ['word_problem', 'area_model', 'word_problem', 'math', 'math_check'];
      return ['math', 'number_line', 'math', 'word_problem', 'math_check'];
    }
    if (/vocab/.test(mId)) return ['vocab', 'morphology', 'sentence', 'vocab', 'orf'];
    if (/syllable|morph/.test(mId)) return ['morphology', 'spelling', 'fluency', 'morphology', 'orf'];
    if (/maze/.test(mId)) return ['vocab', 'fluency', 'sentence', 'fluency', 'maze'];
    if (/orf|read|comp|story/.test(mId)) return ['fluency', 'vocab', 'fluency', 'sentence', 'orf'];
    if (/nwf/.test(mId)) return ['chain', 'spelling', 'chain', 'fluency', 'orf'];
    return ['chain', 'spelling', 'chain', 'fluency', 'orf'];
  }
  function buildWeekPlannerHrefForRti(measure, codes, labelOverride) {
    const list = (Array.isArray(codes) ? codes : [codes]).map(sanitizeLearnerCode).filter(Boolean);
    const unique = [...new Set(list)].slice(0, 40);
    const safeMeasure = String(measure || 'RTI').replace(/\|/g, '-').slice(0, 40);
    const title = 'RTI Weekly Rotation (' + safeMeasure + ')';
    const grpLabel = String(labelOverride || ('RTI Group · ' + safeMeasure)).replace(/\|/g, '-').slice(0, 60);
    const days = weekDaysForMeasure(measure);
    const row = [grpLabel, '20 min', unique.join(', '), '', ...days].join(' | ');
    return 'packets-week-planner.html#title=' + encodeURIComponent(title)
      + '&rows=' + encodeURIComponent(row)
      + (unique.length ? '&learners=' + encodeURIComponent(unique.join(',')) : '');
  }
  function syncDiLinksForMeasure(measure) {
    const diLink = $('rti-di-script-link');
    const teachLink = $('rti-teach-sounds-link');
    const mathTeachLink = $('rti-teach-math-link');
    if (!measure) return;
    const mId = String(measure).toLowerCase();
    const isMathMeasure = isMathMeasureId(mId);
    const isSecondaryMath = isMathMeasure && (/arithmetic|secondary|algebra|geom/.test(mId) || (db && db.config && Number(db.config.grade) >= 6));
    const curCode = sanitizeLearnerCode(val('student'));
    if (diLink) {
      const baseDi = /maze/.test(mId) ? 'packets-maze.html#practice-mode&script=1'
        : /vocab/.test(mId) ? 'packets-vocab.html#practice-mode&script=1'
        : /orf/.test(mId) ? 'packets-read-along.html#script=1'
        : /nwf/.test(mId) ? 'packets-make.html#activities=blending,decoding&script=1'
        : isMathMeasure ? 'packets-math-practice.html#script=1'
        : /read|comp|story/.test(mId) ? 'packets-read-along.html#practice-mode&script=1'
        : /lnf|ran/.test(mId) ? 'packets-symbol-runner.html#script=1'
        : 'packets-make.html#script=1';
      diLink.href = withLearnersHash(baseDi, curCode);
    }
    if (teachLink) {
      teachLink.hidden = isMathMeasure;
      if (!isMathMeasure) {
        const baseTeach = /vocab/.test(mId) ? 'packets-present-export.html#script=1'
          : /nwf/.test(mId) ? 'packets-make.html#activities=blending,decoding&teach=words'
          : /orf|maze|read|comp|story/.test(mId) ? 'packets-make.html#teach=words'
          : 'packets-make.html#teach=1';
        teachLink.href = withLearnersHash(baseTeach, curCode);
        teachLink.textContent = /vocab/.test(mId) ? 'Word-Card DI drill'
          : /nwf|orf|maze|read|comp|story/.test(mId) ? 'Teach & blend words'
          : 'Teach sounds (Watch \u00b7 Say \u00b7 Try)';
      }
      if (teachLink.parentNode) {
        let wcLink = $('rti-word-cards-link');
        if (!wcLink) {
          wcLink = document.createElement('a');
          wcLink.className = 'btn';
          wcLink.id = 'rti-word-cards-link';
          wcLink.setAttribute('data-rti-word-cards', '1');
          wcLink.href = 'packets-present-export.html#script=1';
          wcLink.textContent = 'Word-Card DI drill';
          teachLink.parentNode.insertBefore(wcLink, teachLink.nextSibling);
        }
        wcLink.href = withLearnersHash('packets-present-export.html#script=1', curCode);
        wcLink.hidden = isMathMeasure || /vocab/.test(mId);
        let litStudioLink = $('rti-teach-lit-studio-link');
        if (!litStudioLink) {
          litStudioLink = document.createElement('a');
          litStudioLink.className = 'btn';
          litStudioLink.id = 'rti-teach-lit-studio-link';
          litStudioLink.setAttribute('data-rti-lit-studio-live', '1');
          litStudioLink.target = '_blank';
          litStudioLink.rel = 'noopener';
          wcLink.parentNode.insertBefore(litStudioLink, wcLink.nextSibling);
        }
        litStudioLink.hidden = isMathMeasure;
        if (!isMathMeasure) {
          if (/vocab/.test(mId)) {
            litStudioLink.href = withLearnersHash('packets-vocab-teach.html', curCode);
            litStudioLink.textContent = 'Teach vocab live';
          } else if (/syllable|morph/.test(mId)) {
            litStudioLink.href = withLearnersHash('packets-morphology-teach.html', curCode);
            litStudioLink.textContent = 'Peel morphemes live';
          } else if (/maze/.test(mId)) {
            litStudioLink.href = withLearnersHash('packets-sentence-teach.html', curCode);
            litStudioLink.textContent = 'Teach sentences live';
          } else if (/orf|read|comp|story/.test(mId)) {
            litStudioLink.href = withLearnersHash('packets-fluency-teach.html', curCode);
            litStudioLink.textContent = 'Teach fluency live';
          } else if (/nwf/.test(mId)) {
            litStudioLink.href = withLearnersHash('packets-spelling-teach.html', curCode);
            litStudioLink.textContent = 'Teach spelling live';
          } else {
            litStudioLink.href = withLearnersHash('packets-chain-teach.html', curCode);
            litStudioLink.textContent = 'Word-chaining live';
          }
        }
      }
    }
    if (mathTeachLink) {
      mathTeachLink.hidden = !isMathMeasure;
      if (isMathMeasure) {
        if (/quantity|qd/.test(mId)) {
          mathTeachLink.href = withLearnersHash('packets-manipulatives.html#activity=manip_base_ten&starter=b10_place_value_g2&script=1', curCode);
          mathTeachLink.textContent = 'Teach place value visually';
        } else if (/missing|mn/.test(mId)) {
          mathTeachLink.href = withLearnersHash('packets-manipulatives.html#activity=manip_number_line&starter=nl_add_sub_g2&script=1', curCode);
          mathTeachLink.textContent = 'Teach missing numbers visually';
        } else if (/frac/.test(mId)) {
          mathTeachLink.href = withLearnersHash('packets-fraction-teach.html', curCode);
          mathTeachLink.textContent = 'Teach fractions live';
        } else if (/word.?prob/.test(mId)) {
          mathTeachLink.href = withLearnersHash('packets-word-problem-teach.html', curCode);
          mathTeachLink.textContent = 'Teach word-problem schemas live';
        } else if (isSecondaryMath) {
          mathTeachLink.href = 'packets-number-line-teach.html' + (curCode ? ('#learners=' + encodeURIComponent(curCode)) : '');
          mathTeachLink.textContent = 'Teach integers on number line live';
        } else {
          mathTeachLink.href = withLearnersHash('packets-math-teach.html', curCode);
          mathTeachLink.textContent = 'Teach math facts live';
        }
      }
      if (mathTeachLink.parentNode) {
        let visLink = $('rti-visual-studio-link');
        if (!visLink) {
          visLink = document.createElement('a');
          visLink.className = 'btn';
          visLink.id = 'rti-visual-studio-link';
          visLink.setAttribute('data-rti-visual-studio', '1');
          visLink.target = '_blank';
          visLink.rel = 'noopener';
          mathTeachLink.parentNode.insertBefore(visLink, mathTeachLink.nextSibling);
        }
        visLink.hidden = !isMathMeasure;
        if (isMathMeasure) {
          const learnerQ = curCode ? ('#learners=' + encodeURIComponent(curCode)) : '';
          if (isSecondaryMath) {
            visLink.href = 'packets-math-secondary.html' + (curCode ? ('#strand=rational&learners=' + encodeURIComponent(curCode)) : '#strand=rational');
            visLink.textContent = 'Open Secondary Math Studio (6–12)';
          } else if (/quantity|qd/.test(mId)) {
            visLink.href = 'packets-place-value-teach.html' + learnerQ;
            visLink.textContent = 'Open Place-Value Teach Studio';
          } else if (/missing|mn/.test(mId)) {
            visLink.href = 'packets-balance-teach.html' + learnerQ;
            visLink.textContent = 'Open Balance-Scale Teach Studio';
          } else {
            visLink.href = 'packets-math-routines.html' + learnerQ;
            visLink.textContent = 'Open Visual Math Lessons';
          }
        }
        let plLink = $('rti-placement-link');
        if (!plLink) {
          plLink = document.createElement('a');
          plLink.className = 'btn';
          plLink.id = 'rti-placement-link';
          plLink.setAttribute('data-rti-math-placement', '1');
          plLink.target = '_blank';
          plLink.rel = 'noopener';
          visLink.parentNode.insertBefore(plLink, visLink.nextSibling);
        }
        plLink.hidden = !isSecondaryMath;
        if (isSecondaryMath) {
          plLink.href = 'packets-math-placement.html' + (curCode ? ('#learners=' + encodeURIComponent(curCode)) : '');
          plLink.textContent = 'Open 6–12 Math Placement Check';
        }
        let studioBar = $('rti-math-studio-picker');
        const actionsRow = mathTeachLink.parentNode;
        if (!studioBar && actionsRow && actionsRow.parentNode) {
          studioBar = el('div', null, 'rti-actions');
          studioBar.id = 'rti-math-studio-picker';
          studioBar.setAttribute('data-rti-math-studio-picker', '1');
          const lbl = el('label', 'Math Intervention Studio (50 skills)');
          const sel = el('select');
          sel.id = 'rti-math-studio-skill';
          sel.setAttribute('aria-label', 'Math Intervention Studio skill');
          for (const [grpLabel, list] of RTI_MATH_STUDIO_SKILLS) {
            const og = document.createElement('optgroup');
            og.label = grpLabel;
            for (const [sid, title] of list) {
              const opt = el('option', title);
              opt.value = sid;
              og.append(opt);
            }
            sel.append(og);
          }
          lbl.append(sel);
          const openBtn = document.createElement('a');
          openBtn.className = 'btn';
          openBtn.id = 'rti-math-studio-open';
          openBtn.setAttribute('data-rti-math-studio-open', '1');
          openBtn.target = '_blank';
          openBtn.rel = 'noopener';
          openBtn.textContent = 'Open Math Studio skill';
          const syncStudioHref = () => {
            const sid = sel.value || 'bridge';
            const who = cleanRtiStudentCode(val('student'));
            openBtn.href = 'packets-math-studio.html#from=rti&skill=' + encodeURIComponent(sid) + (who ? ('&learners=' + encodeURIComponent(who)) : '');
          };
          sel.addEventListener('change', syncStudioHref);
          studioBar.append(lbl, openBtn);
          actionsRow.parentNode.insertBefore(studioBar, actionsRow.nextSibling);
        }
        if (studioBar) {
          studioBar.hidden = !isMathMeasure;
          const sel = $('rti-math-studio-skill');
          const openBtn = $('rti-math-studio-open');
          if (isMathMeasure && sel && openBtn) {
            const defaultSkill = isSecondaryMath ? 'signedOps'
              : /quantity|qd/.test(mId) ? 'unbundle'
              : /missing|mn/.test(mId) ? 'box'
              : /frac/.test(mId) ? 'equivalent'
              : /word.?prob/.test(mId) ? 'story'
              : 'bridge';
            if (sel.dataset.measure !== mId) {
              sel.value = defaultSkill;
              sel.dataset.measure = mId;
            }
            openBtn.href = 'packets-math-studio.html#from=rti&skill=' + encodeURIComponent(sel.value || defaultSkill) + (curCode ? ('&learners=' + encodeURIComponent(curCode)) : '');
          }
        }
      }
    }
    const anchorForLb = $('rti-placement-link') || $('rti-visual-studio-link') || mathTeachLink || teachLink || diLink;
    if (anchorForLb && anchorForLb.parentNode) {
      let lbLink = $('rti-lesson-block-link');
      if (!lbLink) {
        lbLink = document.createElement('a');
        lbLink.className = 'btn';
        lbLink.id = 'rti-lesson-block-link';
        lbLink.setAttribute('data-rti-lesson-block', '1');
        lbLink.target = '_blank';
        lbLink.rel = 'noopener';
        lbLink.textContent = 'Launch 15-min Lesson Block';
        anchorForLb.parentNode.insertBefore(lbLink, anchorForLb.nextSibling);
      }
      const lbSteps = isMathMeasure
        ? (isSecondaryMath
          ? ['5 | Signed Integers & Number Line | number_line | Model signed jumps and order of operations', '7 | Secondary Math Interactive Practice | math_secondary | Multi-step rational, algebra, or geometry practice', '3 | Computation Fluency Check | math_check | Progress check']
          : /quantity|qd/.test(mId)
          ? ['8 | Place Value & Base-10 | place_value | Compare and decompose multi-digit numbers', '4 | Supporting Math Facts | math | Quick fluency warm-up', '3 | 1-Minute Math Check | math_check | Progress check']
          : /missing|mn/.test(mId)
            ? ['8 | Open Number Line & Missing Numbers | number_line | Solve missing-addend jumps visually', '4 | Balance-Scale Equivalence | balance | Reinforce relational equals sign', '3 | 1-Minute Math Check | math_check | Progress check']
            : /frac/.test(mId)
              ? ['8 | Fraction Comparison & Equivalence | fractions | Compare benchmarks and unit fractions', '4 | Number-Line Fractions | number_line | Place fractions on a 0-1 number line', '3 | 1-Minute Math Check | math_check | Progress check']
              : /word.?prob/.test(mId)
                ? ['8 | Word-Problem Schema & Bar Models | word_problem | Name schema and map bar model', '4 | Math Fact Firm-Up | math | Firm up supporting facts', '3 | 1-Minute Math Check | math_check | Progress check']
                : ['5 | Math Fact Strategy Teaching | math | Model derived strategy + 3s Cover & Ask', '5 | Concrete Visual Model | number_line | Step back to number line on missed facts', '5 | 1-Minute Math Check | math_check | Progress check'])
        : (/vocab/.test(mId)
          ? ['6 | Explicit Vocabulary Teaching | vocab | Say & see -> partner talk -> 3s check', '5 | Morpheme & Word-Part Peel | morphology | Connect prefixes, roots, and suffixes', '4 | Sentence Application | sentence | Use target words in complete sentences']
          : /syllable|morph/.test(mId)
            ? ['6 | Multisyllabic & Morpheme Peel | morphology | Peel affixes and blend syllable scoops', '5 | Sound-Box Dictation | spelling | Spell multisyllabic words cleanly', '4 | Connected Fluency Read | fluency | Read smoothly in context']
            : /maze/.test(mId)
              ? ['5 | Pre-Teach Target Words | vocab | Preview context words aloud', '5 | Fluency & Context Reading | fluency | Read past blanks to test meaning', '5 | Syntax & Sentence Combining | sentence | Test grammar fit aloud']
              : /orf|read|comp|story/.test(mId)
                ? ['7 | Model, Echo & Fluency Read | fluency | Phrase scooping, prosody, and gist look-back', '4 | Key Passage Vocabulary | vocab | Explicit oral definitions', '4 | Evidence Sentence Response | sentence | Summarize using text evidence']
                : /nwf/.test(mId)
                  ? ['5 | Sound-by-Sound Word Chaining | chain | Tap and swap phonemes cleanly', '6 | Elkonin Sound-Box Dictation | spelling | Map and write CVC/blend words', '4 | Connected Fluency Read | fluency | Apply decoding to connected text']
                  : ['5 | Phonics & Sound Warm-Up | phonics | Watch -> Say -> Try target sounds', '5 | Word-Chain Practice | chain | Build rapid sound-symbol automaticity', '5 | Elkonin Sound-Box Dictation | spelling | Spell target patterns cleanly']);
      const lbTitle = 'RTI Intervention Block (' + String(measure).replace(/\|/g, '-').slice(0, 50) + ')';
      lbLink.href = 'packets-lesson-block.html#title=' + encodeURIComponent(lbTitle)
        + '&steps=' + encodeURIComponent(lbSteps.join('\n'))
        + (curCode ? ('&learners=' + encodeURIComponent(curCode)) : '');

      let wkLink = $('rti-week-planner-link');
      if (!wkLink) {
        wkLink = document.createElement('a');
        wkLink.className = 'btn';
        wkLink.id = 'rti-week-planner-link';
        wkLink.setAttribute('data-rti-week-planner', '1');
        wkLink.target = '_blank';
        wkLink.rel = 'noopener';
        wkLink.textContent = 'Schedule in Weekly Rotation';
        lbLink.parentNode.insertBefore(wkLink, lbLink.nextSibling);
      }
      wkLink.href = buildWeekPlannerHrefForRti(measure, curCode ? [curCode] : [], curCode ? ('RTI · ' + curCode) : ('RTI · ' + String(measure)));

      let mpLink = $('rti-math-pathway-link');
      if (!mpLink) {
        mpLink = document.createElement('a');
        mpLink.className = 'btn';
        mpLink.id = 'rti-math-pathway-link';
        mpLink.setAttribute('data-rti-math-pathway', '1');
        mpLink.target = '_blank';
        mpLink.rel = 'noopener';
        wkLink.parentNode.insertBefore(mpLink, wkLink.nextSibling);
      }
      const mpStep = mathPathwayStepForMeasure(measure, db && db.config ? db.config.grade : val('grade'));
      mpLink.hidden = !isMathMeasure;
      mpLink.href = 'packets-math-pathway.html#step=' + mpStep + '&builder=1';
      mpLink.textContent = 'Open Guided Math Pathway (Step ' + mpStep + ')';
    }
  }
  function mapRtiMeasureToPlaafp(measure) {
    const m = String(measure || '').toLowerCase();
    if (m === 'orf') return { measure: 'orf', unit: 'wcpm' };
    if (m === 'maze') return { measure: 'maze_correct_3m', unit: 'items_correct' };
    if (m === 'math' || m === 'arithmetic') return { measure: 'math_dcpm', unit: 'digits_correct_per_minute' };
    if (m === 'missing' || m === 'quantity') return { measure: 'math_dcpm', unit: 'items_correct' };
    if (m === 'nwf') return { measure: 'nwf', unit: 'cls_per_min' };
    if (m === 'lnf') return { measure: 'lnf', unit: 'lpm' };
    if (m === 'ran') return { measure: 'ran', unit: 'seconds' };
    return { measure: m, unit: 'items_correct' };
  }
  function buildRtiPlaafpDraft(id, checked, phasesIn) {
    const plaafp = window.AlloPlaafp;
    if (!plaafp || typeof plaafp.summary !== 'function') return null;
    const spec = db && db.config && F.specs[db.config.measure] ? F.specs[db.config.measure] : { name: 'RTI measure', unit: 'score' };
    const mapped = mapRtiMeasureToPlaafp(db && db.config ? db.config.measure : '');
    const rosterIdx = db && Array.isArray(db.roster) ? db.roster.findIndex(r => r.code === id) : -1;
    const ordinal = rosterIdx >= 0 ? rosterIdx + 1 : 1;
    const sample = !!(db && (db.demo || db.config.rehearsal));
    const sessions = [];
    const seen = new Set();
    const pushRow = (r, tag) => {
      if (!r || r.code !== id || !Number.isFinite(Number(r.score))) return;
      const sid = String(r.sid || (tag + ':' + r.date + ':' + r.letter + ':' + r.score));
      if (seen.has(sid)) return;
      seen.add(sid);
      const ts = Date.parse(String(r.date || '') + 'T12:00:00Z');
      sessions.push({
        sessionId: sid,
        mode: 'probe',
        measure: mapped.measure,
        unit: mapped.unit,
        value: Number(r.score),
        start: Number.isFinite(ts) ? ts : 0,
        date: String(r.date || ''),
        score: { untimed: false }
      });
    };
    if (checked) {
      (checked.good || []).flat().forEach(r => pushRow(r, 'bench'));
      (checked.monitor || []).forEach(r => pushRow(r, 'mon'));
    }
    if (handoffTriage && Array.isArray(handoffTriage.sessions)) {
      const mappedSource = handoffCodeMap.get(id) || '';
      const targetNorm = sanitizeLearnerCode(id);
      const sourceNorm = mappedSource ? sanitizeLearnerCode(mappedSource) : '';
      handoffTriage.sessions.forEach((hs, idx) => {
        const hsNorm = hs ? sanitizeLearnerCode(hs.learner) : '';
        if (!hsNorm || (hsNorm !== targetNorm && (!sourceNorm || hsNorm !== sourceNorm))) return;
        const sid = String(hs.sessionId || ('handoff-' + idx));
        if (seen.has(sid)) return;
        seen.add(sid);
        const ts = Date.parse(String(hs.date || '') + 'T12:00:00Z');
        sessions.push({
          sessionId: sid,
          mode: hs.mode === 'probe' ? 'probe' : 'practice',
          measure: String(hs.measure || ''),
          unit: String(hs.unit || ''),
          value: hs.value != null && Number.isFinite(Number(hs.value)) ? Number(hs.value) : null,
          start: Number.isFinite(ts) ? ts : 0,
          date: String(hs.date || ''),
          score: hs.score && typeof hs.score === 'object' ? hs.score : {},
          packetId: String(hs.packetId || ''),
          title: String(hs.title || ''),
          items: Array.isArray(hs.items) ? hs.items : []
        });
      });
    }
    const report = plaafp.summary({
      ordinal,
      sample,
      sessions,
      reader: window.AlloPacketResults || window.AlloPacketResultsReader
    });
    const phases = Array.isArray(phasesIn) ? phasesIn : [];
    const latest = phases.length ? phases[phases.length - 1] : null;
    const rtiLines = [];
    const usableCount = checked ? ((checked.good || []).flat().filter(r => r.code === id).length + (checked.monitor || []).filter(r => r.code === id).length) : 0;
    rtiLines.push('Measure · ' + spec.name + ' (' + spec.unit + ') · ' + usableCount + ' usable RTI ' + (usableCount === 1 ? 'probe' : 'probes') + ' recorded across ' + phases.length + ' intervention ' + (phases.length === 1 ? 'phase' : 'phases') + '.');
    if (latest) {
      const p = latest.plan;
      rtiLines.push('Latest phase monitoring · ' + latest.n + ' probes across ' + fmt(latest.span) + ' weeks · baseline ' + fmt(p.baseline) + ', goal ' + fmt(p.goal) + ' ' + spec.unit + ' (goal rate ' + fmt(latest.weekly) + '/week).');
      if (latest.fit) {
        rtiLines.push('Observed weekly slope · ' + fmt(latest.fit.slope) + ' ' + spec.unit + '/week (standard error ' + fmt(latest.fit.slopeSE) + '). Descriptive pilot estimate only.');
      } else {
        rtiLines.push('Observed weekly slope · unavailable (requires at least 6 probes spanning 4 weeks).');
      }
      rtiLines.push('Documented instruction · ' + latest.minutes + ' of ' + latest.planned + ' planned minutes across ' + latest.delivered + ' of ' + latest.visits.length + ' logged days (' + latest.asPlanned + ' as planned).');
    }
    const baseText = report.text();
    const splitAt = baseText.indexOf('\n\nStrengths\n');
    const rtiBlock = 'RTI longitudinal monitoring (numeric summary · non-diagnostic, team review only)\n' + rtiLines.join('\n');
    const draftText = splitAt >= 0
      ? baseText.slice(0, splitAt) + '\n\n' + rtiBlock + baseText.slice(splitAt)
      : baseText + '\n\n' + rtiBlock;
    const familyData = Object.assign({}, report.data, { sample });
    if (isMathMeasureId(db && db.config ? db.config.measure : '') && !familyData.mathStep) {
      familyData.mathStep = mathPathwayStepForMeasure(db.config.measure, db.config.grade);
    }
    return { ordinal, draftText, familyData, report };
  }
  function renderStudentIepBridge(id, checked, phasesIn) {
    const host = $('rti-iep-mount');
    if (!host) return;
    host.replaceChildren();
    const plaafp = window.AlloPlaafp;
    const family = window.AlloIepFamily;
    if (!plaafp && !family) return;
    const hasStudyStudent = !!(id && db);
    const built = hasStudyStudent && plaafp ? buildRtiPlaafpDraft(id, checked, phasesIn) : null;
    const ordNum = built ? built.ordinal : (hasStudyStudent ? Math.max(1, db.roster.findIndex(r => r.code === id) + 1) : 1);
    const ordPad = String(ordNum).padStart(3, '0');

    const section = el('section', null, 'protocol no-print');
    section.id = 'rti-iep-section';
    section.tabIndex = -1;
    section.setAttribute('aria-label', 'PLAAFP Draft and IEP Family Prep');
    section.append(
      el('h3', 'PLAAFP Draft & 22-Language IEP Family Prep'),
      el('p', hasStudyStudent
        ? ('Uses temporary Learner ' + ordPad + ' with numeric evidence only (zero names, codes, or free-text notes). Descriptive pilot summary for team review — not diagnostic.')
        : 'DMGroup-aligned numeric PLAAFP Evidence Bridge & 22-language Family IEP Prep Sheet (zero PII). Load the sample study or open a local study to populate learner slopes and observations.', 'sub')
    );

    const actions = el('div', null, 'rti-actions');
    const statusLine = el('p', '', 'sub');
    statusLine.id = 'rti-iep-status';
    statusLine.setAttribute('role', 'status');
    statusLine.setAttribute('aria-live', 'polite');

    let previewFold = null, outputArea = null;
    if (built) {
      previewFold = el('details');
      previewFold.id = 'rti-plaafp-preview';
      previewFold.append(el('summary', 'Review numeric PLAAFP draft'));
      const outLabel = el('label', 'PLAAFP draft');
      outputArea = el('textarea');
      outputArea.id = 'rti-plaafp-output';
      outputArea.rows = 12;
      outputArea.readOnly = true;
      outputArea.value = built.draftText;
      outLabel.append(outputArea);
      previewFold.append(outLabel);

      const genBtn = el('button', 'Generate PLAAFP Draft', 'btn btn-small btn-primary');
      genBtn.type = 'button';
      genBtn.id = 'rti-plaafp-generate';
      genBtn.addEventListener('click', () => {
        const fresh = buildRtiPlaafpDraft(id, checked, phasesIn);
        if (fresh) outputArea.value = fresh.draftText;
        previewFold.open = true;
        outputArea.focus();
        statusLine.textContent = 'Numeric PLAAFP draft prepared for Learner ' + ordPad + '. Verify dates and conditions before sharing.';
      });

      const copyBtn = el('button', 'Copy PLAAFP Draft', 'btn btn-small');
      copyBtn.type = 'button';
      copyBtn.id = 'rti-plaafp-copy';
      copyBtn.addEventListener('click', () => {
        const text = outputArea.value;
        const fallback = () => {
          previewFold.open = true;
          outputArea.focus();
          outputArea.select();
          statusLine.textContent = 'Use Copy on the selected PLAAFP draft. The text stays on this device.';
        };
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            Promise.resolve(navigator.clipboard.writeText(text)).then(
              () => { statusLine.textContent = 'PLAAFP draft copied for Learner ' + ordPad + '. Verify before sharing.'; },
              fallback
            );
          } else fallback();
        } catch (_) { fallback(); }
      });

      const saveBtn = el('button', 'Save PLAAFP Draft (.txt)', 'btn btn-small');
      saveBtn.type = 'button';
      saveBtn.id = 'rti-plaafp-save';
      saveBtn.addEventListener('click', () => {
        try {
          download(outputArea.value + '\n', 'plaafp-rti-learner-' + ordPad + '.txt', 'text/plain;charset=utf-8');
          statusLine.textContent = 'Saved plaafp-rti-learner-' + ordPad + '.txt. Keep copies in approved school records.';
        } catch (e) {
          statusLine.textContent = (e && e.message) || 'Not saved. Nothing was downloaded.';
        }
      });
      actions.append(genBtn, copyBtn, saveBtn);
    } else if (!hasStudyStudent) {
      previewFold = el('details');
      previewFold.id = 'rti-plaafp-preview';
      previewFold.append(
        el('summary', 'Preview PLAAFP Evidence Bridge format'),
        el('p', 'When a study is open, the PLAAFP draft reports numeric probe counts, baseline, goal rate, observed weekly slope, and documented instructional minutes using temporary Learner ordinals only.', 'sub')
      );
      const sampleBtn = el('button', 'Load Sample Study for PLAAFP & IEP Prep', 'btn btn-small btn-primary');
      sampleBtn.type = 'button';
      sampleBtn.id = 'rti-plaafp-sample-btn';
      sampleBtn.addEventListener('click', guard(async () => {
        await ensureRtiProbeDeps();
        load(T.demo(), 'support');
        const fold = $('rti-plaafp-preview');
        if (fold) fold.open = true;
        const out = $('rti-plaafp-output');
        if (out) out.focus();
      }));
      actions.append(sampleBtn);
    }

    if (family && Array.isArray(family.languages) && typeof family.build === 'function') {
      const langLabel = el('label', 'Family sheet language');
      const langSel = el('select');
      langSel.id = 'rti-iep-lang';
      family.languages.forEach(l => {
        const opt = el('option', l.name + (l.code === 'en' ? '' : ' + English'));
        opt.value = l.code;
        langSel.append(opt);
      });
      langLabel.append(langSel);

      const famBtn = el('button', hasStudyStudent ? 'Save IEP Family Prep Sheet (.html)' : 'Save Sample IEP Family Prep Sheet (.html)', 'btn btn-small');
      famBtn.type = 'button';
      famBtn.id = 'rti-iep-family-save';
      famBtn.addEventListener('click', () => {
        try {
          const data = built ? built.familyData : { sample: !db || !!(db.demo || db.config.rehearsal) };
          const htmlOut = family.build(data, langSel.value);
          download(htmlOut, 'iep-prep-' + langSel.value + '.html', 'text/html;charset=utf-8');
          statusLine.textContent = 'Saved iep-prep-' + langSel.value + '.html (numeric evidence only, zero PII). Open the file to print.';
        } catch (e) {
          statusLine.textContent = (e && e.message) || 'Not saved. Nothing was downloaded.';
        }
      });
      actions.append(langLabel, famBtn);
    }

    section.append(actions);
    if (previewFold) section.append(previewFold);
    section.append(statusLine);
    host.append(section);
  }
  function inferRtiMeasureFromHandoff(payload) {
    const pieces = [];
    const tr = payload && payload.triage ? payload.triage : {};
    if (Array.isArray(tr.datasets)) tr.datasets.forEach(d => { if (d) pieces.push(d.measure || '', d.label || ''); });
    if (Array.isArray(tr.suggestedGroups)) tr.suggestedGroups.forEach(g => { if (g) pieces.push(g.measure || '', g.focus || ''); });
    if (Array.isArray(payload && payload.sessions)) payload.sessions.forEach(s => { if (s) pieces.push(s.measure || '', s.title || ''); });
    const joined = pieces.join(' ').toLowerCase();
    if (/orf|oral\s*reading|fluency/.test(joined)) return { measure: 'orf', grade: '3' };
    if (/nwf|nonsense|letter\s*sound/.test(joined)) return { measure: 'nwf', grade: '1' };
    if (/lnf|letter\s*nam/.test(joined)) return { measure: 'lnf', grade: 'K' };
    if (/ran|rapid\s*nam/.test(joined)) return { measure: 'ran', grade: '1' };
    if (/quantity/.test(joined)) return { measure: 'quantity', grade: '1' };
    if (/missing/.test(joined)) return { measure: 'missing', grade: '1' };
    if (/arithmetic|hs.?math|algebra|grade\s*(?:6|7|8|9|10|11|12)/.test(joined) && /math|calc|fact|digit|equat/.test(joined)) return { measure: 'arithmetic', grade: '7' };
    if (/math|dcpm|computation|fact/.test(joined)) return { measure: 'math', grade: '3' };
    return { measure: 'maze', grade: '4' };
  }
  function renderHandoffPanel() {
    const panel = $('rti-handoff-panel');
    if (!panel) return;
    panel.replaceChildren();
    if (!handoffTriage) {
      panel.hidden = true;
      return;
    }
    const tr = handoffTriage.triage && typeof handoffTriage.triage === 'object' ? handoffTriage.triage : {};
    const students = Array.isArray(tr.students) ? tr.students : [];
    const groups = Array.isArray(tr.suggestedGroups) ? tr.suggestedGroups : [];
    const sessions = Array.isArray(handoffTriage.sessions) ? handoffTriage.sessions : [];
    const sum = tr.summary && typeof tr.summary === 'object' ? tr.summary : {};
    const inferred = inferRtiMeasureFromHandoff(handoffTriage);
    const inferredIsMath = isMathMeasureId(inferred.measure);
    const inferredStep = mathPathwayStepForMeasure(inferred.measure, inferred.grade);

    const h = el('h2', 'Imported MTSS triage from Add up results' + (handoffTriage.sample ? ' (Sample data)' : ''));
    h.id = 'rti-handoff-title';
    panel.append(h);
    panel.append(el('p', 'Held in tab memory only (zero browser storage). Screening bands are for MTSS team review, never placement decisions.', 'sub'));
    const handoffMetrics = metrics([
      ['Students', sum.totalStudents != null ? sum.totalStudents : students.length],
      ['\u25a0 Tier 3 \u00b7 Intensive', sum.tier3 != null ? sum.tier3 : students.filter(s => s && Number(s.tier) === 3).length],
      ['\u25b2 Tier 2 \u00b7 Targeted', sum.tier2 != null ? sum.tier2 : students.filter(s => s && Number(s.tier) === 2).length],
      ['\u2713 Tier 1 \u00b7 Core', sum.tier1 != null ? sum.tier1 : students.filter(s => s && Number(s.tier) === 1).length],
      ['Sessions', sessions.length]
    ]);
    const metricCues = ['total', 'tier-3', 'tier-2', 'tier-1', 'sessions'];
    Array.from(handoffMetrics.children).forEach((child, idx) => {
      if (metricCues[idx]) child.setAttribute('data-cvd-cue', metricCues[idx]);
    });
    panel.append(handoffMetrics);

    if (groups.length) {
      const groupRows = groups.map(grp => {
        const members = (Array.isArray(grp.members) ? grp.members : []).map(sanitizeLearnerCode).filter(Boolean);
        const grpMeasure = grp.measure || inferred.measure;
        const grpIsMath = isMathMeasureId(grpMeasure) || isMathMeasureId(grp.focus);
        const act = el('div', null, 'rti-actions');
        const wk = el('a', 'Schedule in Weekly Rotation', 'btn btn-small');
        wk.href = buildWeekPlannerHrefForRti(grpMeasure, members, grp.name || 'MTSS Group');
        wk.target = '_blank';
        wk.rel = 'noopener';
        wk.setAttribute('data-rti-handoff-week-planner', String(grp.id || grp.name || 'group'));
        act.append(wk);
        if (grpIsMath) {
          const mp = el('a', 'Open Math Step ' + inferredStep, 'btn btn-small');
          mp.href = 'packets-math-pathway.html#step=' + inferredStep + '&builder=1';
          mp.target = '_blank';
          mp.rel = 'noopener';
          act.append(mp);
        }
        return [String(grp.name || 'Review group'), members.join(', ') || '—', String(grp.focus || '—'), act];
      });
      panel.append(table('Suggested intervention groups from Add up results', ['Group', 'Codes', 'Focus', 'Schedule'], groupRows));
    }

    if (students.length) {
      const stuRows = students.slice(0, 200).map(s => {
        const code = sanitizeLearnerCode(s.code || s.learner || s.label || '');
        const tc = formatTierCue(s.tier, s.tierLabel || 'Unscored');
        const tierEl = el('span', tc.badge, 'rti-tier-badge ' + tc.cue);
        tierEl.setAttribute('data-cvd-cue', tc.cue);
        if (s.tier) tierEl.setAttribute('data-rti-tier', String(s.tier));
        const scoreText = s.score != null ? String(s.score) : (s.summary || s.primaryScore || '—');
        const focusText = String(s.focus || s.recommendedFocus || s.measure || '—');
        return [code || '—', tierEl, scoreText, focusText];
      });
      panel.append(privateList('Imported triage rows (codes only)', ['Code', 'Band', 'Score', 'Focus'], stuRows));
    }

    const bar = el('div', null, 'rti-actions');
    const allCodes = [...new Set(
      students.map(s => sanitizeLearnerCode(s && (s.code || s.learner || s.label))).filter(Boolean)
        .concat(sessions.map(s => sanitizeLearnerCode(s && s.learner)).filter(Boolean))
    )];
    if (!practiceOnly && allCodes.length) {
      const startBtn = el('button', 'Start RTI study with these ' + allCodes.length + ' codes', 'btn btn-small btn-primary');
      startBtn.type = 'button';
      startBtn.id = 'rti-handoff-start-study';
      startBtn.addEventListener('click', guard(async () => {
        await ensureRtiProbeDeps();
        const yearNow = Number(today().slice(0, 4)) - (today().slice(5, 7) < '08' ? 1 : 0);
        const studyCode = 'MTSS' + String(yearNow).slice(-2);
        const created = T.study({
          study: studyCode,
          grade: inferred.grade,
          measure: inferred.measure,
          year: yearNow,
          windows: T.defaults(yearNow)
        });
        const usedCodes = new Set();
        handoffCodeMap = new Map();
        const uniqueRoster = [];
        let nextSeq = 1;
        allCodes.forEach(c => {
          let rtiCode = /^[A-Za-z]\d{3,8}$/.test(c) ? c.toUpperCase() : '';
          while (!rtiCode || usedCodes.has(rtiCode)) {
            rtiCode = 'T' + String(nextSeq++).padStart(3, '0');
          }
          usedCodes.add(rtiCode);
          uniqueRoster.push(rtiCode);
          handoffCodeMap.set(rtiCode, c);
        });
        const csvLines = ['code,site', ...uniqueRoster.map(c => c + ',TRIAGE')];
        T.setRoster(created, csvLines.join('\r\n'));
        load(created, 'support');
        changed();
        notify('Started RTI study ' + studyCode + ' (' + F.specs[inferred.measure].name + ') with ' + uniqueRoster.length + ' codes from Add up results.');
      }));
      bar.append(startBtn);
    }
    if (allCodes.length) {
      const allWk = el('a', 'Schedule in Weekly Rotation', 'btn btn-small');
      allWk.href = buildWeekPlannerHrefForRti(inferred.measure, allCodes, 'MTSS Triage Group');
      allWk.target = '_blank';
      allWk.rel = 'noopener';
      bar.append(allWk);
      if (inferredIsMath) {
        const allMp = el('a', 'Open Guided Math Pathway (Step ' + inferredStep + ')', 'btn btn-small');
        allMp.href = 'packets-math-pathway.html#step=' + inferredStep + '&builder=1';
        allMp.target = '_blank';
        allMp.rel = 'noopener';
        bar.append(allMp);
      }
    }
    const dismissBtn = el('button', 'Dismiss handoff', 'btn btn-small');
    dismissBtn.type = 'button';
    dismissBtn.id = 'rti-handoff-dismiss';
    dismissBtn.addEventListener('click', () => {
      handoffTriage = null;
      handoffCodeMap = new Map();
      renderHandoffPanel();
      if (db && val('student')) drawProgress();
      notify('Cleared imported triage handoff from tab memory.');
    });
    bar.append(dismissBtn);
    panel.append(bar);
    panel.hidden = false;
  }
  function applyResultsHandoffPayload(payload) {
    if (!payload || typeof payload !== 'object' || payload.kind !== 'rti-triage-handoff') return false;
    handoffTriage = payload;
    renderHandoffPanel();
    if (db && val('student')) drawProgress();
    const students = payload.triage && Array.isArray(payload.triage.students) ? payload.triage.students : [];
    const sessions = Array.isArray(payload.sessions) ? payload.sessions : [];
    notify('Imported ' + students.length + ' triage rows and ' + sessions.length + ' sessions from Add up results (memory only).');
    return true;
  }
  function decodeHandoffBytes(bytes) {
    if (typeof bytes === 'string') return bytes;
    const Dec = typeof TextDecoder === 'function' ? TextDecoder : null;
    if (!Dec || !bytes) return '';
    if (bytes.buffer && typeof bytes.byteLength === 'number') {
      return new Dec('utf-8').decode(new Uint8Array(bytes.buffer, bytes.byteOffset || 0, bytes.byteLength));
    }
    if (typeof bytes.byteLength === 'number') {
      return new Dec('utf-8').decode(new Uint8Array(bytes));
    }
    return '';
  }
  async function consumeResultsHandoff(rawHash) {
    const hash = String(rawHash != null ? rawHash : (window.location && window.location.hash) || '').trim();
    const match = /^#handoff=([a-z0-9_-]+)/i.exec(hash);
    if (!match) return null;
    const expectedId = match[1];
    try {
      if (window.history && typeof window.history.replaceState === 'function' && window.location) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch (_) {}
    const handoff = window.AlloPacketHandoff;
    if (!handoff || typeof handoff.take !== 'function') {
      notify('Could not open the handoff from Add up results in this browser.', true);
      return null;
    }
    try {
      const file = await handoff.take();
      if (!file || !file.bytes) {
        notify('The handoff from Add up results expired or was already read. Send it again from Add up results.', true);
        return null;
      }
      const text = decodeHandoffBytes(file.bytes);
      const parsed = parseJsonStrict(text);
      if (!parsed || parsed.kind !== 'rti-triage-handoff') {
        notify('That handoff file is not an RTI triage handoff from Add up results.', true);
        return null;
      }
      if (parsed.id && String(parsed.id) !== expectedId) {
        notify('The handoff ID did not match this link. Send it again from Add up results.', true);
        return null;
      }
      applyResultsHandoffPayload(parsed);
      return parsed;
    } catch (err) {
      notify(err && err.message ? err.message : 'Could not read the handoff from Add up results.', true);
      return null;
    }
  }
  const RTI_DIAG_ALIASES = {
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
    diag_unbalanced_move: 'diag_one_side_only'
  };
  const RTI_DIAG_COACHING_FALLBACK = {
    diag_order_ops_ltr: {
      code: 'diag_order_ops_ltr',
      concrete: 'Build equal groups with counters for the multiplication or division chunk first, then combine remaining single counters.',
      representational: 'Draw a box around grouping symbols or the multiplication/division chunk before computing addition or subtraction.',
      abstract: 'Rewrite the expression line by line replacing one boxed chunk at a time, then compare with the left-to-right attempt.'
    },
    diag_one_side_only: {
      code: 'diag_one_side_only',
      concrete: 'Place equal counter sets on both pans of a balance model and remove or add the same amount on both pans to keep them level.',
      representational: 'Draw a vertical line through the equals sign and write the matching inverse step directly underneath both sides.',
      abstract: 'Complete both sides before simplifying, then substitute the solution back into the original equation to verify equality.'
    },
    diag_wrong_inverse: {
      code: 'diag_wrong_inverse',
      concrete: 'Model the equation with algebra tiles or cups and counters; show that adding more counters grows the side instead of creating zero pairs.',
      representational: 'Label the operation attached to the variable and draw an arrow to its opposite pair before solving.',
      abstract: 'Apply the inverse operation to both sides, confirm the constant cancels to zero or one, and substitute to check.'
    },
    diag_distribute_second_term: {
      code: 'diag_distribute_second_term',
      concrete: 'Build repeated groups of the entire binomial with tiles so both inside terms scale together.',
      representational: 'Sketch a 1-by-2 area-model rectangle with the outside factor on the left and both inside terms across the top.',
      abstract: 'Draw distribution arcs from the outside factor to every term inside parentheses, record both partial products, and simplify.'
    },
    diag_inequality_flip_sign: {
      code: 'diag_inequality_flip_sign',
      concrete: 'Mark two numbers such as 2 and 5 on a number line, then reflect both across zero to -2 and -5 to see the order reverse.',
      representational: 'Highlight the negative coefficient before dividing, circle the inequality symbol as a reversal reminder, and shade the solution ray.',
      abstract: 'Solve the inequality, reverse the symbol when multiplying or dividing by a negative, and test a shaded value.'
    },
    diag_slope_inverted_run_rise: {
      code: 'diag_slope_inverted_run_rise',
      concrete: 'Walk up and over on a stair or pegboard grid, naming vertical height first and horizontal step second.',
      representational: 'Draw a right-angled rise/run triangle between two plotted points, labeling the vertical leg "rise (change in y)" first.',
      abstract: 'Write m = (y2 - y1) / (x2 - x1) before substituting coordinates, keeping y-values in the numerator and x-values in the denominator.'
    },
    diag_area_perimeter_swap: {
      code: 'diag_area_perimeter_swap',
      concrete: 'Cover the inside of a rectangle with square tiles for area, then trace the outer border with string for perimeter.',
      representational: 'Label the grid with square units inside ("cover = area") and linear edge lengths around the outside ("fence = perimeter").',
      abstract: 'Write the matching formula with explicit units (square units for area, linear units for perimeter) before calculating.'
    },
    diag_median_unsorted: {
      code: 'diag_median_unsorted',
      concrete: 'Write each data value on a slip of paper and line the slips up from smallest to largest before finding the middle.',
      representational: 'Plot every value on a dot plot and cross off pairs from the lowest and highest ends inward toward the center.',
      abstract: 'Rewrite the ordered dataset, verify the count matches, and take the middle value (or average of the two middle values).'
    },
    diag_sign_error: {
      code: 'diag_sign_error',
      concrete: 'Use two-color zero-pair chips (+1 yellow, -1 red) to pair and cancel opposites, then count the color that remains.',
      representational: 'Mark zero on an open number line, place a starting dot, and draw a labeled arrow left for negative moves and right for positive moves.',
      abstract: 'Predict the sign of the answer before computing magnitude, then verify whether the move crosses zero.'
    },
    diag_frac_add_den: {
      code: 'diag_frac_add_den',
      concrete: 'Align fraction strips of the same whole and trade pieces until both fractions use equal-size parts before joining them.',
      representational: 'Draw two equal-length fraction bars partitioned into a common denominator so the piece size stays the same.',
      abstract: 'Rename both fractions with a common denominator, add or subtract only the numerators, keep the common denominator, and simplify.'
    },
    diag_decimal_place: {
      code: 'diag_decimal_place',
      concrete: 'Model tenths with base-ten rods and hundredths with unit cubes so students trade 10 hundredths for 1 tenth before combining.',
      representational: 'Write each number in a place-value grid with decimal points stacked vertically and trailing zeros filled in.',
      abstract: 'Estimate with whole numbers first, align decimal points vertically, compute, and check reasonableness against the estimate.'
    },
    diag_eq_inverse: {
      code: 'diag_eq_inverse',
      concrete: 'Build the equation with balance counters and show how removing the known part reveals the unknown weight on the other pan.',
      representational: 'Draw a two-pan balance sketch, name the inverse operation underneath both sides, and cross out the canceled constant.',
      abstract: 'Isolate the variable step by step using inverse operations on both sides, then plug the answer back into the original equation to verify.'
    }
  };
  function resolveRtiDiagCoaching(code) {
    const raw = typeof code === 'string' ? code.trim().toLowerCase() : '';
    if (!raw) return null;
    const lib = window.AlloPacketMathInstruction;
    if (lib && typeof lib.resolveDiagCoaching === 'function') {
      const direct = lib.resolveDiagCoaching(raw);
      if (direct) return direct;
    }
    const canonical = (lib && lib.DIAG_ALIASES && Object.prototype.hasOwnProperty.call(lib.DIAG_ALIASES, raw))
      ? lib.DIAG_ALIASES[raw]
      : (Object.prototype.hasOwnProperty.call(RTI_DIAG_ALIASES, raw) ? RTI_DIAG_ALIASES[raw] : raw);
    if (lib && typeof lib.resolveDiagCoaching === 'function') {
      const resolved = lib.resolveDiagCoaching(canonical);
      if (resolved) return resolved;
    }
    if (lib && typeof lib.getDiagCoaching === 'function') {
      const hit = lib.getDiagCoaching(canonical) || lib.getDiagCoaching(raw);
      if (hit) return hit;
    }
    return Object.prototype.hasOwnProperty.call(RTI_DIAG_COACHING_FALLBACK, canonical)
      ? Object.assign({}, RTI_DIAG_COACHING_FALLBACK[canonical])
      : null;
  }
  let rtiDocxLoadPromise = null;
  function loadRtiLocalScript(file, marker, isReady) {
    if (isReady()) return Promise.resolve(true);
    return new Promise(resolve => {
      const existing = document.querySelector('script[' + marker + '="1"]');
      if (existing) {
        if (isReady()) { resolve(true); return; }
        existing.addEventListener('load', () => resolve(isReady()), { once: true });
        existing.addEventListener('error', () => resolve(false), { once: true });
        return;
      }
      const s = document.createElement('script');
      s.src = file;
      s.setAttribute(marker, '1');
      s.addEventListener('load', () => resolve(isReady()), { once: true });
      s.addEventListener('error', () => resolve(false), { once: true });
      (document.head || document.documentElement).appendChild(s);
    });
  }
  function ensureRtiDocxTools() {
    if (window.AlloPacketDocx && typeof window.AlloPacketDocx.buildGeneralHandoutDocx === 'function' && window.AlloPacketZip) {
      return Promise.resolve(window.AlloPacketDocx);
    }
    if (rtiDocxLoadPromise) return rtiDocxLoadPromise;
    rtiDocxLoadPromise = loadRtiLocalScript('packets_zip.js', 'data-rti-zip', () => !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function'))
      .then(zipOk => {
        if (!zipOk) return null;
        return loadRtiLocalScript('packets_docx.js', 'data-rti-docx', () => !!(window.AlloPacketDocx && typeof window.AlloPacketDocx.buildGeneralHandoutDocx === 'function' && typeof window.AlloPacketDocx.downloadDocx === 'function'))
          .then(docxOk => (docxOk ? window.AlloPacketDocx : null));
      });
    return rtiDocxLoadPromise;
  }

  function drawProgress() {
    const id = val('student'), area = $('progress'), spec = F.specs[db.config.measure];
    if (db && db.config && db.config.measure) syncDiLinksForMeasure(db.config.measure);
    area.replaceChildren();
    put('visit-student', id ? 'Recording for ' + id + '. Verify attendance, minutes and delivery from the original record.' : 'Select a student code first.');
    drawDelivery(id);
    if (!id) {
      area.append(el('p', 'Load the coded roster first.'));
      if ($('rti-iep-mount')) $('rti-iep-mount').replaceChildren();
      return;
    }
    const checked = T.audit(db), phases = T.progress(db, id, checked), phasesChrono = phases.slice();
    const isMathStudy = ['math', 'arithmetic', 'missing', 'quantity'].includes(db.config.measure);
    if (isMathStudy && typeof T.buildTwoWeekMathRtiPlanModel === 'function') {
      const planBar = el('div', null, 'rti-actions');
      const planBtn = el('button', 'Download 2-Week Math RTI Plan (.docx)', 'btn btn-small');
      planBtn.type = 'button';
      planBtn.id = 'rti-download-math-plan';
      planBtn.setAttribute('data-rti-math-plan', '1');
      planBtn.addEventListener('click', guard(async () => {
        planBtn.disabled = true;
        try {
          notify('Preparing editable 2-Week Math RTI Plan (.docx)...');
          const docxLib = await ensureRtiDocxTools();
          if (!docxLib || typeof docxLib.buildGeneralHandoutDocx !== 'function' || !window.AlloPacketZip) {
            throw new Error('Could not load the Word document builder on this page. Reload and try again.');
          }
          const model = T.buildTwoWeekMathRtiPlanModel(db, id, checked, {
            today: today(),
            mathInstruction: window.AlloPacketMathInstruction,
          });
          const fname = 'RTI-2-week-math-plan-' + (cleanRtiStudentCode(id) || 'student') + '-' + today() + '.docx';
          const built = docxLib.buildGeneralHandoutDocx(model, {
            zip: window.AlloPacketZip,
            filename: fname,
            mathTypography: true,
            hideHeaderFields: true,
            answerKeyOn: false,
          });
          if (built && docxLib.downloadDocx(built)) {
            notify('Downloaded editable 2-Week Math RTI Plan (.docx) for ' + id + '.');
          } else {
            throw new Error('Could not save the 2-Week Math RTI Plan in this browser.');
          }
        } finally {
          planBtn.disabled = false;
        }
      }));
      planBar.append(planBtn);
      area.append(planBar);
    }
    if (typeof T.mathDiagnostics === 'function') {
      const studentDiag = T.mathDiagnostics(db, id, checked);
      const cohortDiag = !studentDiag.patterns.length ? T.mathDiagnostics(db, null, checked) : null;
      const shownDiag = studentDiag.patterns.length ? studentDiag : (cohortDiag && cohortDiag.patterns.length ? cohortDiag : null);
      if (shownDiag && shownDiag.patterns.length) {
        const headingText = studentDiag.patterns.length
          ? 'Error-pattern cues for ' + id + ' (' + shownDiag.sessionsWithDiag + (shownDiag.sessionsWithDiag === 1 ? ' check' : ' checks') + ')'
          : 'Group error-pattern cues across returned checks (' + shownDiag.sessionsWithDiag + (shownDiag.sessionsWithDiag === 1 ? ' check' : ' checks') + ')';
        const whoEnc = cleanRtiStudentCode(id);
        const rows = shownDiag.patterns.slice(0, 6).map(p => {
          const actions = el('div', null, 'rti-actions');
          const stLink = document.createElement('a');
          stLink.className = 'btn btn-small';
          stLink.target = '_blank';
          stLink.rel = 'noopener';
          stLink.href = p.studioHref;
          stLink.textContent = p.studioLabel;
          const msLink = document.createElement('a');
          msLink.className = 'btn btn-small';
          msLink.target = '_blank';
          msLink.rel = 'noopener';
          msLink.href = 'packets-math-studio.html#from=rti&skill=' + encodeURIComponent(p.studioSkill) + (whoEnc ? ('&learners=' + encodeURIComponent(whoEnc)) : '');
          msLink.textContent = 'Math Studio (' + p.studioSkill + ')';
          actions.append(stLink, msLink);
          const coaching = resolveRtiDiagCoaching(p.code);
          let cueCell = p.cue;
          if (coaching) {
            const cellWrap = el('div', null, 'rti-cra-cell');
            cellWrap.append(el('p', p.cue));
            const craCard = el('div', null, 'rti-cra-note cra-coaching-card');
            craCard.setAttribute('data-rti-cra-code', coaching.code);
            const steps = [
              ['Concrete', coaching.concrete],
              ['Representational', coaching.representational],
              ['Abstract', coaching.abstract]
            ];
            for (const [stepName, stepText] of steps) {
              if (!stepText) continue;
              const line = el('p');
              line.append(el('strong', stepName + ': '), document.createTextNode(stepText));
              craCard.append(line);
            }
            cellWrap.append(craCard);
            cueCell = cellWrap;
          }
          return [p.label, String(p.count), cueCell, actions];
        });
        area.append(table(headingText, ['Pattern', 'Count', 'Teaching cue', 'Targeted studio'], rows));
        const topSkill = shownDiag.patterns[0].studioSkill;
        const skillSel = $('rti-math-studio-skill'), studioBtn = $('rti-math-studio-open');
        if (topSkill && skillSel && studioBtn && Array.from(skillSel.options).some(o => o.value === topSkill)) {
          skillSel.value = topSkill;
          studioBtn.href = 'packets-math-studio.html#from=rti&skill=' + encodeURIComponent(topSkill) + (whoEnc ? ('&learners=' + encodeURIComponent(whoEnc)) : '');
        }
      }
    }
    $('next-probe').disabled = !!phases.at(-1)?.closed;
    if ($('follow-up').parentElement.open) drawFollowUp(checked);
    const first = phases[0]?.plan.date || '9999-12-31';
    const earlier = checked.monitor.filter(r => r.code === id && r.date < first);
    if (earlier.length) area.append(table('Monitoring before the first recorded plan', ['Date', 'Form', spec.unit],
      earlier.map(r => [r.date, r.letter, r.score])));
    if (!phases.length) area.append(el('p', 'No plan recorded yet. Select Start a plan below.', 'note'));
    for (const g of phases.reverse()) {
      const p = g.plan, start = S.day(p.date);
      area.append(el('h3', p.date + ' · ' + p.focus), el('p', p.strategy),
        el('p', 'Group of ' + p.size + ' · ' + p.minutes + ' minutes on ' + p.frequency + ' days per week. From ' +
          p.baseline + ' to ' + p.goal + ' ' + spec.unit + ' by ' + p.target + '.'),
        metrics([['Probes', g.n], ['Weeks observed', fmt(g.span)], ['Observed / week', fmt(g.fit?.slope)], ['Goal / week', fmt(g.weekly)]]));
      if (g.n) {
        const pts = g.points.map(r => [(S.day(r.date) - start) / 7, r.score]);
        let decisionBadge = null;
        if (pts.length >= 4 && Number.isFinite(g.weekly)) {
          const last4 = pts.slice(-4);
          const allBelow = last4.every(([wk, sc]) => {
            const aim = p.baseline + wk * g.weekly;
            return spec.lower ? (sc > aim) : (sc < aim);
          });
          const allAtOrAbove = last4.every(([wk, sc]) => {
            const aim = p.baseline + wk * g.weekly;
            return spec.lower ? (sc <= aim) : (sc >= aim);
          });
          const ruleText = allBelow
            ? '4-Point Aimline Rule: Last 4 consecutive scores are below the goal aimline \u2014 review or intensify instructional support.'
            : (allAtOrAbove
              ? '4-Point Aimline Rule: Last 4 consecutive scores are at or above the goal aimline \u2014 consider raising the goal or fading support.'
              : '4-Point Aimline Rule: Recent scores cross the goal aimline \u2014 continue current plan and monitor.');
          decisionBadge = el('p', ruleText, 'note');
          decisionBadge.setAttribute('data-rti-four-point-rule', allBelow ? 'below' : (allAtOrAbove ? 'above' : 'mixed'));
        }
        area.append(el('p', 'Solid line and dots show observed scores. Dashed line shows the goal aimline.' +
          (g.fit ? ' Dotted line shows the OLS observed trend.' : '') + ' ' +
          (spec.lower ? 'Lower times indicate stronger performance.' : 'Higher scores indicate stronger performance.')),
          chart('Observed scores, goal aimline' + (g.fit ? ', and OLS trend' : '') + ' for ' + id + '. Exact scores follow.', pts, 'Weeks since plan began', [(S.day(p.target) - start) / 7, p.baseline, p.goal], g.fit),
          ...(decisionBadge ? [decisionBadge] : []),
          table('Monitoring observations', ['Date', 'Form', spec.unit, 'Goal on date'],
            g.points.map((r, i) => [r.date, r.letter, r.score, r.date > p.target ? 'Past target' : fmt(p.baseline + pts[i][0] * g.weekly)])));
      }
      area.append(el('p', 'Descriptive only. Different forms may differ in difficulty. ' +
        (g.fit ? 'Observed slope uses actual dates. Slope standard error ' + fmt(g.fit.slopeSE) + '. ' : 'A line needs six scores spanning at least four weeks. ') +
        (g.regular ? 'At least ten regularly spaced observations span 20 weeks. Review comparability and missed visits.' :
          'The longer study target is ten or more regular observations across 20 weeks.'), 'note'));
      area.append(el('p', g.minutes + ' of ' + g.planned + ' minutes delivered over logged days. ' + g.delivered + ' of ' + g.visits.length +
        ' days delivered, ' + g.asPlanned + ' as planned. Check the schedule for missing logs.'));
      if (g.visits.length) area.append(table('Implementation log', ['Day', 'Attendance', 'Minutes', 'Delivery', 'Note'],
        g.visits.map(r => [r.date, r.attendance, r.minutes, r.fidelity, r.note])));
      if (g.reviews.length) area.append(table('Review decisions', ['Date', 'Team action', 'Basis', 'Follow-up'],
        g.reviews.map(r => [r.date, r.action, r.note, r.next])));
      if (g.closed) {
        area.append(el('p', 'This phase ended on ' + g.closed + '. Later records stay outside its trend and delivery totals. If instruction resumed, record the new start date.', 'note'));
        if (g.afterPoints.length) area.append(table('Monitoring after conclusion', ['Date', 'Form', spec.unit],
          g.afterPoints.map(r => [r.date, r.letter, r.score])));
        if (g.afterVisits.length) area.append(table('Instruction after conclusion', ['Day', 'Attendance', 'Minutes', 'Delivery', 'Note'],
          g.afterVisits.map(r => [r.date, r.attendance, r.minutes, r.fidelity, r.note])));
      }
    }
    renderStudentIepBridge(id, checked, phasesChrono);
  }
  function resetEntry() {
    for (const id of ['focus', 'strategy', 'visit-note', 'review-note', 'baseline', 'goal', 'target', 'frequency', 'minutes', 'size', 'delivered', 'next-date']) $(id).value = '';
    for (const id of ['attendance', 'fidelity', 'decision']) $(id).selectedIndex = 0;
    for (const id of ['plan-date', 'visit-date', 'review-date']) $(id).value = today();
  }
  on('student', () => { resetEntry(); drawProgress(); }, 'change');
  on('next-probe', () => {
    $('purpose').value = 'Monitor';
    $('rotation').value = val('student');
    setForms();
    step('checks');
  });
  on('print-progress', () => print(heading('Intervention review for ' + val('student')), $('progress')));
  function record(kind, fields) {
    T.log(db, kind, { code: val('student'), ...fields });
    changed();
    drawProgress();
    notify('Added to ' + val('student') + '. Save the study to keep this entry.');
  }
  on('log-plan', () => {
    record('plans', { date: val('plan-date'), focus: val('focus'), strategy: val('strategy'), minutes: number('minutes'),
      frequency: number('frequency'), size: number('size'), baseline: number('baseline'), goal: number('goal'), target: val('target') });
    $('plan-fold').open = false;
  });
  on('attendance', () => {
    if (val('attendance') !== 'Present') {
      $('delivered').value = 0;
      $('fidelity').value = 'Not delivered';
    } else {
      $('delivered').value = '';
      $('fidelity').value = 'As planned';
    }
  }, 'change');
  on('log-visit', () => {
    record('visits', { date: val('visit-date'), attendance: val('attendance'), minutes: number('delivered'), fidelity: val('fidelity'), note: val('visit-note') });
    $('visit-note').value = $('delivered').value = '';
    $('attendance').selectedIndex = $('fidelity').selectedIndex = 0;
  });
  on('visit-template', () => {
    download(T.visitTemplate(db, val('visit-date')), 'RTI-restricted-log-' + db.config.study + '-' + val('visit-date') + '.csv', 'text/csv');
    notify('Check the scheduled codes before entering attendance, minutes and implementation. Keep this list restricted.');
  });
  on('visit-import', () => choose('.csv', async ([file]) => {
    const result = T.importVisits(db, await file.text());
    if (result.added) { changed(); drawProgress(); }
    notify(result.added + ' daily logs added · ' + result.copies + ' duplicates skipped. Check the totals and save the study.');
  }));
  if ($('visit-import-pathway')) {
    on('visit-import-pathway', () => choose('.json', async files => {
      const texts = [];
      for (const file of files) texts.push(await file.text());
      const res = T.importPathwayVisits(db, texts);
      if (res.added) { changed(); drawProgress(); }
      const details = [];
      if (res.skippedUnmatched) details.push(res.skippedUnmatched + ' unmatched code(s)');
      if (res.skippedNoPlan) details.push(res.skippedNoPlan + ' without active plan on date');
      if (res.skippedOutOfYear) details.push(res.skippedOutOfYear + ' outside school year');
      if (res.skippedExisting) details.push(res.skippedExisting + ' date(s) already logged');
      notify(res.added + ' Pathway practice log(s) added to Implementation Log (local norms unchanged).' +
        (details.length ? (' Skipped: ' + details.join(', ') + '.') : ''));
    }, true));
  }
  on('log-review', () => {
    record('reviews', { date: val('review-date'), action: val('decision'), next: val('next-date'), note: val('review-note') });
    $('review-note').value = '';
  });
  const researchSeason = () => $('research-season').selectedIndex;
  function drawOrder() {
    const i = researchSeason(), s = T.comparisonStatus(db, i), letter = 'ABC'[i];
    const box = $('order-list');
    box.replaceChildren();
    show('order-start', !s);
    show('order-files', !!s && !db.demo);
    show('alternate-files', !!F.specs[db.config.measure].digital);
    $('order-import').disabled = db.demo || !db.roster.length;
    options('alternate', F.list(db.config.measure).slice(3));
    if (!s) return;
    box.append(el('p', s.rows.length + ' assigned · ' + s.benchmarkFirst + ' benchmark first · ' +
      (s.rows.length - s.benchmarkFirst) + ' extra form first. Check incomplete or reversed sequences with the coordinator.'),
      privateList('Restricted volunteer list · Form ' + letter + ' and ' + s.letter, ['Code', 'First', 'Second', letter + ' date', s.letter + ' date', 'Status'],
        s.rows.map(r => [r.code, r.first, r.second, r.anchor || '—', r.probe || '—', r.status])));
  }
  on('research-season', drawOrder, 'change');
  on('order-import', () => {
    const i = researchSeason(), extra = val('alternate');
    choose('.csv', async ([file]) => {
      const contents = await file.text();
      if (i !== researchSeason() || extra !== val('alternate')) throw new Error('The selection changed. Choose the volunteer file again.');
      if (!confirm('Assign the approved volunteers once to forms ' + 'ABC'[i] + ' and ' + extra +
        '? Confirm that neither has been seen. Save and verify the study before testing.')) return;
      T.assignForms(db, i, extra, contents);
      changed(true);
      drawOrder();
      resetEvidence();
      setForms();
      notify('Order assigned. Save and verify this staff study now. Keep the order list restricted.');
    });
  });
  on('order-save', () => {
    const i = researchSeason(), s = T.comparisonStatus(db, i);
    const site = new Map(db.roster.map(r => [r.code, r.site]));
    const rows = [['code', 'site', 'first', 'second', 'date_' + 'ABC'[i], 'date_' + s.letter, 'status'],
      ...s.rows.map(r => [r.code, site.get(r.code), r.first, r.second, r.anchor, r.probe, r.status])];
    download(rows.map(r => r.map(csvCell).join(',')).join('\r\n'), 'RTI-restricted-order-' + db.config.study + '-' + db.config.measure + '-' + F.seasons[i] + '.csv', 'text/csv');
    notify('Order list prepared for staff. Keep it separate from student materials.');
  });
  on('alternate-zip', async () => {
    await ensureRtiProbeDeps();
    const i = researchSeason(), s = T.comparisonStatus(db, i), first = val('alternate-order') === 'probe';
    const group = s.rows.filter(r => first ? r.first === s.letter && r.status === 'Waiting'
      : r.second === s.letter && r.anchor && r.status === 'Incomplete');
    if (!group.length || group.length > 50) throw new Error('This order needs 1–50 eligible codes. Review actual dates and prior exposure, or use Give checks for individual files.');
    const f = T.canonical(db, s.letter), html = F.packet(f, teacherCode('alternate-password'), db.config);
    const zip = window.AlloPacketZip.create();
    for (const { code } of group) zip.add('Check-' + f.measure + '-' + f.letter + '-' + f.fp.slice(0, 6) + '-' + code + '.html', codedCopy(html, code));
    download(new Blob(zip.finish()), 'Staff-' + db.config.study + '-' + f.measure + '-' + f.letter + '-' + val('alternate-order') + '-first.zip', 'application/zip');
    $('alternate-password').value = '';
    notify(group.length + ' extra files prepared. Check the dates and give each student their own file privately.');
  });
  function thresholdText(cut) {
    const s = F.specs[db.config.measure];
    return cut === null ? 'No classification' : (s.lower ? '≥ ' : '≤ ') + cut + ' ' + s.unit;
  }
  function drawAnalysisPlan() {
    const info = $('allocation-info'), rules = $('rule-list');
    info.replaceChildren();
    rules.replaceChildren();
    const ready = !db.demo && db.roster.length && !db.outcomes.length;
    show('allocation-editor', !!ready && !db.splits.length);
    show('allocation-save', !!db.allocation && !db.demo);
    show('rule-editor', !!ready && !!db.allocation);
    show('print-plan', !!db.allocation);
    if (!db.allocation) {
      info.append(el('p', !db.roster.length ? 'Load the full coded roster first.' : db.splits.length ?
        'Assignments came from outcome files. An opening roster split was not saved. Retain your external records and treat these analyses as exploratory.' :
        db.roster.length + ' eligible codes. Save the assignment before importing outcomes.'));
    } else {
      const held = db.splits.filter(r => r.split === 'holdout').length;
      const how = db.allocation.method === 'draw' ? 'Assigned by site · ' + db.allocation.share + '% reserved' : 'Imported assignment list';
      info.append(el('p', how + ' · ' + db.splits.length + ' assigned · ' + (db.splits.length - held) + ' development · ' + held + ' holdout.'));
      if (held && held < 20) info.append(el('p', 'Fewer than 20 holdout students cannot supply ten cases in each outcome class.'));
      info.append(el('p', 'Assignment stays the same across comparisons and windows. Review the proportion matched for each sample.', 'sub'));
    }
    put('rule-direction', 'Use the approved threshold in ' + F.specs[db.config.measure].unit + '. The analysis counts scores at or ' +
      (F.specs[db.config.measure].lower ? 'above' : 'below') + ' the threshold. Save all rules before the first outcome import.');
    if (db.rules.length) rules.append(table('Saved comparisons for this study', ['Plan', 'Benchmark', 'Dates', 'Outcome', 'Timing', 'Classification'],
      db.rules.map(r => [r.plan, F.seasons[r.season] + ' · ' + 'ABC'[r.season], db.config.windows[r.season].join(' to '), r.criterion,
        r.timing === 'near' ? 'Within 30 days either way' : '31–365 days later', thresholdText(r.cut)])));
    else rules.append(el('p', 'No comparison rules recorded.'));
    if (db.outcomes.length) rules.append(el('p', 'Outcome data have been loaded. New rules cannot be added to this study.'));
    if (db.allocation) rules.append(el('p', 'Keep a dated external protocol, independent risk definition, planned exclusions, sampling method and review record. This file cannot certify independence or prior approval.', 'sub'));
  }
  function recordAllocation(source) {
    T.allocate(db, source);
    changed();
    resetEvidence();
    notify('Sample assignment saved in this tab. Save and verify the study. Reuse the split CSV for related measures.');
  }
  on('allocation-draw', () => {
    const share = number('allocation-share'), count = Math.round(db.roster.length * share / 100);
    if (!Number.isInteger(share) || share < 0 || share > 100) throw new Error('Choose a whole percentage from 0 through 100.');
    if (confirm('Assign ' + (db.roster.length - count) + ' development and ' + count + ' holdout students across sites? ' +
      'Verify the roster and approved sample design. You cannot redraw within this study.')) recordAllocation(share);
  });
  on('allocation-load', () => choose('.csv', async ([file]) => {
    const source = await file.text();
    if (confirm('Use this assignment file for all ' + db.roster.length + ' eligible students? Check it against the approved design. This saves one permanent split in this study.')) recordAllocation(source);
  }));
  on('allocation-save', () => staffCsv('split', T.allocationCsv(db)));
  on('rule-add', () => {
    if (!$('rule-cut').checkValidity()) throw new Error('Check the score threshold or leave it blank for a comparison without classification.');
    const rule = { season: $('rule-season').selectedIndex, criterion: val('rule-name').toUpperCase(),
      plan: val('rule-version').toUpperCase(), timing: val('rule-timing'), cut: val('rule-cut') ? number('rule-cut') : null };
    if (!rule.criterion || !rule.plan) throw new Error('Enter an outcome code and a plan ID.');
    if (!confirm('Record ' + F.seasons[rule.season] + ' with ' + rule.criterion + ' under ' + rule.plan + '? ' +
      $('rule-timing').selectedOptions[0].textContent + '. ' + thresholdText(rule.cut) + '. The rule cannot be changed in this study.')) return;
    T.registerRule(db, rule);
    changed(true);
    $('research-season').selectedIndex = rule.season;
    resetEvidence();
    $('criterion').value = rule.criterion;
    resetEvidence();
    $('rule-name').value = $('rule-cut').value = '';
    notify('Rule recorded. Add any other planned comparisons before importing outcomes. Save and verify the study.');
  });
  on('print-plan', () => print(heading('Study sample and comparison plan'), $('allocation-info'), $('rule-list')));
  function resetEvidence() {
    drawAnalysisPlan();
    show('linkage-save', false);
    const index = $('research-season').selectedIndex, choices = T.criteria(db, index);
    if ($('criterion').dataset.season !== String(index) || $('criterion').dataset.choices !== choices.join('|')) {
      options('criterion', choices.length ? choices : [['', 'No comparison loaded']]);
      $('criterion').dataset.season = String(index);
      $('criterion').dataset.choices = choices.join('|');
    }
    $('criterion').disabled = !choices.length;
    const n = db.outcomes.filter(r => r.season === index && r.criterion === val('criterion')).length;
    const rule = T.ruleFor(db, index, val('criterion')), protectedSample = val('split') === 'holdout';
    const context = [index, val('criterion'), val('split')].join('/');
    if ($('cut').dataset.context !== context) {
      $('cut').dataset.context = context;
      $('timing').value = 'near';
      $('cut').value = '';
    }
    if (rule) {
      $('cut').value = rule.cut ?? '';
      $('timing').value = rule.timing;
    } else if (protectedSample) $('cut').value = '';
    $('cut').disabled = !!rule || protectedSample;
    $('timing').disabled = !!rule;
    put('rule-state', rule ? 'Saved plan ' + rule.plan + ' · ' + thresholdText(rule.cut) + '. Timing and threshold are fixed for both samples.' :
      protectedSample ? 'No saved rule for this comparison. Holdout classification is unavailable. Opening descriptive results can compromise an independent check.' :
        'Exploratory comparison. For a planned analysis, assign the sample and save the rules before importing any outcomes.');
    put('risk-direction', 'Study threshold in ' + F.specs[db.config.measure].unit + '. Flag scores at or ' +
      (F.specs[db.config.measure].lower ? 'above' : 'below') + ' this value for analysis only. Leave blank for descriptive studies.');
    $('research').replaceChildren(el('p', n + ' outcome rows for this comparison across both samples. Choose Run analysis to see matching, form checks and growth coverage.'));
    $('print-evidence').disabled = true;
  }
  for (const id of ['research-season', 'criterion', 'split', 'timing', 'cut']) on(id, resetEvidence, 'input');
  on('outcome-template', () => {
    download(T.outcomeTemplate(db), 'RTI-restricted-outcomes-' + db.config.study + '-' + db.config.measure + '-' + F.seasons[researchSeason()] + '.csv', 'text/csv');
    notify('Template includes roster codes and known study splits. Keep it private. Leave out students without an outcome.');
  });
  on('outcomes', () => {
    const i = $('research-season').selectedIndex;
    choose('.csv', async ([file]) => {
      const batch = T.outcomeBatch(db, i, await file.text());
      if (!db.outcomes.length && !confirm(db.rules.length ?
        'First outcome import. Confirm all planned comparison rules are saved. This closes planning across every window.' :
        'There are no saved comparison rules. Continuing closes planning across every window and limits this study to exploratory analysis. Cancel to save the sample and rules first. Continue?')) return;
      if (db.rules.length && !T.ruleFor(db, i, batch.criterion) && !confirm('No saved rule for ' + batch.criterion + ' in ' + F.seasons[i] +
        '. Check the exact outcome code and window. Import this as an exploratory comparison?')) return;
      if (batch.replaced && !confirm('Replace ' + batch.replaced + ' rows for ' + batch.criterion + ' in ' + F.seasons[i] +
        ' with ' + batch.added + ' rows? Other comparisons will stay in this study.')) return;
      db.outcomes = batch.outcomes;
      db.splits = batch.splits;
      changed();
      $('research-season').selectedIndex = i;
      resetEvidence();
      $('criterion').value = batch.criterion;
      resetEvidence();
      notify(batch.added + ' rows loaded for ' + F.seasons[i] + ' · ' + batch.criterion + '. Confirm timing and sample before running the planned analysis.');
    });
  });
  function correlation(r) {
    if (r?.r == null) return 'Insufficient variation';
    return fmt(r.r) + (r.ci ? ' (' + r.ci.map(fmt).join(' to ') + ')' : ' (interval unavailable)');
  }
  function analyze() {
    const index = $('research-season').selectedIndex, checked = T.audit(db);
    const cut = val('cut') ? number('cut') : null;
    if (!$('cut').checkValidity() || (cut !== null && !(cut >= 0))) throw new Error('Use a nonnegative numeric threshold.');
    if (val('split') === 'holdout' && !db.demo && db.outcomes.some(r => r.split === 'holdout' && r.season === index && r.criterion === val('criterion')) &&
        !confirm('Open holdout results now? Proceed only for the approved independent review. Do not revise a rule using these results.')) return;
    const e = T.evidence(db, index, val('split'), cut, val('timing'), checked, val('criterion'));
    const c = e.classification, box = $('research');
    box.replaceChildren(el('h3', F.seasons[index] + ' · Form ' + 'ABC'[index] + ' · ' + val('split')),
      el('p', (e.criterion || 'No criterion yet') + ' · ' + $('timing').selectedOptions[0].textContent +
        ' · ' + e.n + ' matched · ' + e.unpaired + ' unmatched outcome rows in this sample.'),
      el('p', e.rule ? 'Saved plan ' + e.rule.plan + ' · ' + thresholdText(e.rule.cut) + '. Confirm the external protocol and independence.' :
        'No saved comparison rule. Treat results as exploratory.'));
    show('linkage-save', !!e.linkage?.missing.length && !db.demo);
    if (e.linkage) {
      const l = e.linkage;
      box.append(el('p', e.n + ' of ' + l.assigned + ' assigned students matched (' + pct(e.n, l.assigned) + '). ' +
        l.missing.length + ' lacked a usable pair, including ' + l.unlinked + ' with a usable benchmark. Check for selective missingness.'));
      if (l.matchedMedian !== null) box.append(el('p', 'Median benchmark score · ' + fmt(l.matchedMedian) + ' for matched students and ' +
        fmt(l.unlinkedMedian) + ' for those with a usable benchmark but no timely match. Differences can indicate selection bias.', 'sub'));
    }
    if (e.criterion) box.append(
      table('Matching audit for the selected sample', ['Outcome rows', 'No usable benchmark', 'Outside date range', 'Matched', 'Matched with risk label'],
        [[e.available, e.noBenchmark, e.outside, e.n, e.n - e.unlabeled]]),
      el('p', 'Across both samples, ' + e.withoutOutcome + ' of ' + e.totalEligible + ' usable benchmark scores have no row for this comparison. Check missing matches before interpreting results.', 'sub'));
    if (e.n >= 10) {
      box.append(el('p', 'Pearson correlation with independent scores and approximate 95% interval • ' + correlation(e.correlation)));
      const agreement = [['Blind second score', e.second], ['Short retest', e.retest]].filter(([, a]) => a?.n >= 10);
      if (agreement.length) box.append(table('Reliability checks', ['Comparison', 'Pairs', 'Pearson r (95%)', 'Concordance', 'Mean difference', 'Mean absolute difference'],
        agreement.map(([label, a]) => [label, a.n, correlation(a.regression), fmt(a.concordance), fmt(a.shift), fmt(a.mad)])));
      if (cut !== null && c.tp + c.fn >= 10 && c.tn + c.fp >= 10) {
        box.append(el('h3', 'Risk analysis at ' + (F.specs[db.config.measure].lower ? '≥ ' : '≤ ') + cut),
          metrics([['True positives', c.tp], ['False positives', c.fp], ['True negatives', c.tn], ['False negatives', c.fn]]),
          table('Classification estimates and approximate 95% intervals', ['Group', 'Pairs', 'Sensitivity', 'Specificity', 'Positive predictive value', 'Negative predictive value', 'AUC'],
            [{ ...c, group: 'All matched' }, ...e.groups].map(r => [r.group, r.n, interval(r.sensitivity), interval(r.specificity), interval(r.ppv), interval(r.npv),
              fmt(r.auc) + (r.aucCI ? ' (' + r.aucCI.map(fmt).join(' to ') + ')' : ' (interval unavailable)')])),
          el('p', 'Wilson intervals for proportions. The area under the curve (AUC) uses a DeLong normal interval when the estimated variance is positive. Small samples or near-perfect separation can give unreliable intervals.', 'sub'),
          el('p', 'ROC curve • The vertical axis shows the true positive rate. The dashed diagonal represents chance ranking.'),
          chart('Receiver operating characteristic. Area under the curve ' + fmt(c.auc), c.roc.map(p => [p.fpr, p.tpr]), 'False positive rate', [1, 0, 1]));
      } else box.append(el('p', 'Classification needs a preset threshold and at least 10 independently identified cases in each outcome class. Groups use the same display rule.'));
    } else box.append(el('p', 'External results require at least 10 matching scores. Development and holdout students stay separate.'));
    const comparisons = el('section', null, 'form-comparisons');
    box.append(comparisons);
    comparisons.append(el('h3', 'Form and monitoring checks'));
    if (e.planned) {
      const p = e.planned;
      comparisons.append(el('p', 'Planned comparison with ' + p.letter + ' · ' + p.benchmarkFirst + ' benchmark first and ' +
        (p.rows.length - p.benchmarkFirst) + ' extra form first. Include both observed orders one to seven days apart. Review deviations before interpretation.'),
        table('Volunteer follow-up', ['Assigned', 'As assigned', 'Reversed', 'Same day', 'Outside 7 days', 'Held or exposed', 'Missing'],
          [[p.rows.length, p.asAssigned, p.reversed, p.sameDay, p.late, p.held, p.missing]]));
    } else comparisons.append(el('p', 'Exploratory pairs only. No comparison plan was recorded. Nearby monitoring visits may differ systematically from the full sample.'));
    comparisons.append(el('p', 'Pairs use this window’s benchmark and an extra form within seven days, regardless of external match. Shift means the extra score minus the benchmark score.'));
    const pairs = e.forms.filter(f => f.n >= 10);
    if (pairs.length) comparisons.append(table('Near-date form comparisons', ['Form', 'Pairs', 'Pearson r (95%)', 'Concordance', 'Mean shift', 'Mean absolute difference'],
      pairs.map(({ letter, n, stats }) => [letter, n, correlation(stats.regression), fmt(stats.concordance), fmt(stats.shift), fmt(stats.mad)])));
    else comparisons.append(el('p', 'No monitoring form has 10 pairs yet.'));
    const ordered = pairs.filter(f => f.before?.n >= 10 && f.after?.n >= 10);
    if (ordered.length) comparisons.append(table('Mean shift by administration order', ['Form', 'Probe first', 'Mean shift', 'Benchmark first', 'Mean shift'],
      ordered.map(f => [f.letter, f.before.n, fmt(f.before.shift), f.after.n, fmt(f.after.shift)])));
    if (pairs.length) comparisons.append(el('p', 'Order comparisons require ten pairs in each sequence and exclude same-day pairs. Verify how students were assigned. Differences can reflect the groups as well as the order.', 'sub'));
    const ids = new Set(db.plans.map(p => p.code));
    const latest = [...ids].map(id => T.progress(db, id, checked).at(-1));
    const regular = latest.filter(p => p.regular && p.fit);
    comparisons.append(el('p', 'Students with at least ten regular scores over 20 weeks in their latest phase • ' + regular.length + ' of ' + ids.size + ' with plans.'));
    if (regular.length >= 10) {
      const slopes = S.distribution(regular.map(p => p.fit.slope));
      comparisons.append(el('p', 'Weekly slopes in this intervention sample • median ' + fmt(slopes.marks[2]) + ', middle half ' + fmt(slopes.marks[1]) + ' to ' + fmt(slopes.marks[3]) + '.'));
    }
    comparisons.append(el('p', 'Exploratory analysis. Intervals assume independent students and may be too narrow with clustered data. Small groups and incomplete matches can bias results. Review missingness, scoring, access and subgroup uncertainty before drawing conclusions. These estimates do not establish validity, equivalence or intervention effects.', 'note'));
    $('print-evidence').disabled = false;
  }
  on('analyze', analyze);
  on('linkage-save', () => {
    const i = researchSeason();
    const e = T.evidence(db, i, val('split'), val('cut') ? number('cut') : null, val('timing'), undefined, val('criterion'));
    if (!e.linkage?.missing.length) throw new Error('Run the matching audit again.');
    staffCsv('unmatched-' + F.seasons[i] + '-' + e.criterion + '-' + val('split'),
      ['code,status', ...e.linkage.missing.map(r => r.code + ',' + r.status)].join('\r\n'));
    notify('Saved unmatched codes and reasons only. Keep the file in restricted storage.');
  });
  on('print-evidence', () => print(heading('Evidence review'), $('research')));
  const EDUCATOR_HANDOFF_KEY = 'alloflow-educator-workspace-handoff/1';
  let workspaceHandoff = null;
  function consumeWorkspaceHandoff() {
    if (typeof window === 'undefined' || !window.location || window.location.hash !== '#from-workspace=1') return null;
    try { window.history.replaceState(null, '', window.location.pathname + (window.location.search || '')); } catch (_) {}
    let raw = '';
    try {
      raw = window.sessionStorage ? (window.sessionStorage.getItem(EDUCATOR_HANDOFF_KEY) || '') : '';
      if (raw && window.sessionStorage) window.sessionStorage.removeItem(EDUCATOR_HANDOFF_KEY);
    } catch (_) { return null; }
    if (!raw) return null;
    let payload = null;
    try { payload = parseJsonStrict(raw); } catch (_) { return null; }
    if (!payload || payload.kind !== 'alloflow-educator-handoff/1') return null;
    const snap = payload.snapshot && typeof payload.snapshot === 'object' ? payload.snapshot : null;
    const dashboards = snap && snap.classDashboards && typeof snap.classDashboards === 'object' ? snap.classDashboards : null;
    const cid = payload.classId || (snap && snap.activeClassId) || (dashboards ? Object.keys(dashboards)[0] : '');
    const cls = dashboards && cid ? dashboards[cid] : null;
    const students = (cls && Array.isArray(cls.students)) ? cls.students : [];
    const codes = students.map(s => String((s && s.code) || '').trim()).filter(Boolean).slice(0, 500);
    const className = String(payload.className || (cls && ((cls.classInfo && cls.classInfo.name) || cls.name)) || 'Console Class').trim().slice(0, 60);
    workspaceHandoff = {
      from: String(payload.from || 'console'),
      className,
      domain: String((cls && cls.domain) || (snap && snap.domain) || 'reading'),
      codes,
      receivedAt: String(payload.createdAt || today()),
    };
    const safeStudy = className.toUpperCase().replace(/[^A-Z0-9_-]+/g, '').slice(0, 18) || 'CLASSRTI';
    if ($('study') && !$('study').value.trim()) $('study').value = safeStudy;
    const siteTag = safeStudy.slice(0, 12) || 'CLASS';
    const rosterHost = $('roster-result');
    if (rosterHost && codes.length) {
      rosterHost.replaceChildren();
      rosterHost.append(el('span', 'Handed off from District Console: ' + className + ' (' + codes.length + ' student code' + (codes.length === 1 ? '' : 's') + '). '));
      const dlBtn = el('button', 'Download handed-off roster CSV (code,site)', 'btn btn-small');
      dlBtn.type = 'button';
      dlBtn.id = 'rti-download-handoff-roster';
      dlBtn.addEventListener('click', () => {
        const lines = ['code,site', ...codes.map(c => csvCell(c) + ',' + csvCell(siteTag))];
        download(lines.join('\r\n') + '\r\n', 'RTI-console-handoff-roster-' + safeStudy + '.csv', 'text/csv;charset=utf-8');
      });
      rosterHost.append(dlBtn);
    }
    notify('Received ' + className + ' (' + codes.length + ' code' + (codes.length === 1 ? '' : 's') + ') from District Console. Press Start study, then load the handed-off roster CSV.');
    return workspaceHandoff;
  }
  function applyRoleHash(rawHash) {
    const hash = String(rawHash != null ? rawHash : (window.location && window.location.hash) || '').trim().toLowerCase();
    if (!hash || hash === '#' || /^#handoff=/.test(hash) || /^#from-workspace=/.test(hash)) return null;
    const token = hash.replace(/^#/, '').split('&')[0].replace(/^(?:tab|section|role)=/, '');
    if (token === 'plaafp' || token === 'intervention' || token === 'interventions' || token === 'iep' || token === 'support') {
      setRoleTab('interventions', { stepId: 'support' });
      const preview = $('rti-plaafp-preview');
      if (preview) preview.open = true;
      const focusTarget = (token === 'plaafp' || token === 'iep') ? ($('rti-iep-section') || $('support-title')) : $('support-title');
      if (focusTarget && typeof focusTarget.focus === 'function') {
        try { focusTarget.focus(); } catch (_) {}
      }
      return 'interventions';
    }
    if (token === 'setup' || token === 'checks') {
      setRoleTab('setup', { stepId: token, focusHeading: token + '-title' });
      return 'setup';
    }
    if (token === 'norms') {
      setRoleTab('norms', { stepId: 'norms', focusHeading: 'norms-title' });
      return 'norms';
    }
    if (token === 'exports' || token === 'governance' || token === 'evidence' || token === 'pilot') {
      const targetHeading = token === 'evidence' ? 'evidence-title' : token === 'pilot' ? 'pilot-title' : 'governance-title';
      setRoleTab('exports', { stepId: token === 'evidence' ? 'evidence' : 'pilot', focusHeading: targetHeading });
      if (token === 'exports' || token === 'governance') {
        const fold = $('coordinator-review-fold');
        if (fold) fold.open = true;
      }
      return 'exports';
    }
    return null;
  }
  document.addEventListener('keydown', ev => {
    if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const k = String(ev.key || '');
    if (k === 'Escape') {
      if (document.querySelector('dialog[open]')) return;
      const activePanel = document.querySelector('.rti-role-panel:not(.rti-role-hidden)');
      const openFold = (activePanel && activePanel.querySelector('details[open]')) || document.querySelector('main details[open]');
      if (openFold) {
        ev.preventDefault();
        openFold.open = false;
        const sum = openFold.querySelector('summary');
        if (sum && typeof sum.focus === 'function') { try { sum.focus(); } catch (_) {} }
        announce('Closed details panel.');
        return;
      }
      return;
    }
    const tgt = ev.target;
    const tag = tgt && tgt.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
    if (k.toLowerCase() === 'c') {
      ev.preventDefault();
      toggleCvdPalette();
    }
  });
  window.AlloPacketRtiTools = {
    syncDiLinksForMeasure,
    consumeWorkspaceHandoff,
    getWorkspaceHandoff: () => workspaceHandoff,
    buildWeekPlannerHrefForRti,
    mathPathwayStepForMeasure,
    buildRtiPlaafpDraft,
    renderStudentIepBridge,
    applyResultsHandoffPayload,
    consumeResultsHandoff,
    setRoleTab,
    applyRoleHash,
    formatTierCue,
    toggleCvdPalette,
    prefersReducedMotion,
    scrollIntoViewRespectingMotion
  };
  window.addEventListener('hashchange', () => {
    consumeResultsHandoff();
    consumeWorkspaceHandoff();
    applyRoleHash();
  });
  load(null, 'support');
  consumeResultsHandoff();
  consumeWorkspaceHandoff();
  applyRoleHash();
})();
