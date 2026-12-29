// "Open a practice file or check" (packets-open.html): a practice file or a check, run on a phone or a tablet, where a saved
// .html file is shown as a preview that runs no script. The file is read in this tab (packets_verify_core.js,
// readParts, tells a packet from anything else) and runs in a sandboxed frame: scripts and downloads only, no
// allow-same-origin, so it runs on an origin of its own and cannot reach this site's storage (My words, the makers'
// choices) or this page.
//
// The student's place. A sandboxed file has no storage of its own. This page keeps the place for it, in this site's
// localStorage, under the name the file itself uses ('alloflow-take-home:<lessonId>:<revision>[:<code name>]'):
// - before the file starts, what is kept for it is put in the file as a data block that never runs
//   (<script type="application/json" id="packet-store-snapshot">);
// - the file (word_sounds_take_home_loader.js, takeHomeShell, linked()) reads its place from that block when its own
//   storage refuses, and sends each change here as a message; this page checks the message and keeps it;
// - a place is given back only to the same file, byte for byte (its SHA-256), so one file cannot read another's.
// Saving results: the file sends the results file here and this page saves it, as any page saves a download.
// A file made before 2026-11-12 has no such code: it runs, but cannot keep its place here, and saves by itself.
//
// "Change this file" hands the file to the maker that made it (packets_handoff.js), in this tab.
(function () {
  'use strict';
  var doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  var show = function (id, on) { $(id).hidden = !on; };
  var setText = function (id, text) { $(id).textContent = text; };

  var KEY_PREFIX = 'alloflow-take-home:';
  var OWNERS = 'alloflow-packets-open:owners';
  var PROGRESS_KEY = 'alloflow-packets-progress/1';
  var PROGRESS_OPT_KEY = 'alloflow-packets-progress:on';
  var SHELF_DB = 'alloflow-packets-shelf';
  var SHELF_STORE = 'files';
  var MAX_SHELF_BYTES = 25 * 1024 * 1024;
  var MAX_PROGRESS_FILE = 512 * 1024;
  var MAX_PROGRESS_RECORDS = 1000;
  var STORE_KIND = 'alloflow-packet-store';
  var SAVE_KIND = 'alloflow-packet-save';
  var PROGRESS_KIND = 'alloflow-packet-progress';
  var MAX_VALUE = 512 * 1024;          // characters in one kept place
  var MAX_KEYS = 12;                   // places one opened file may keep (one for each code name)
  var MAX_SAVE = 20 * 1024 * 1024;     // characters in one results file
  var SAVE_TYPES = { csv: 'text/csv;charset=utf-8', json: 'application/json' };
  var MAKERS = {
    words: { href: 'packets-make.html', name: 'Make phonics and sound practice', reopens: true },
    sor_phonics: { href: 'packets-make.html#sor-tools-fold', name: 'Science-of-Reading Phonics Studio', reopens: false },
    decodable_minibook: { href: 'packets-make.html#sor-tools-fold', name: 'Decodable Mini-Book Studio', reopens: false },
    cognate_bridge: { href: 'packets-vocab.html', name: 'Bilingual Cognate Detective', reopens: false },
    morphology: { href: 'packets-morphology.html', name: 'Multisyllabic Words & Morphology', reopens: true },
    comprehension: { href: 'packets-comprehension.html', name: 'Guided Reading Comprehension', reopens: true },
    grammar: { href: 'packets-grammar.html', name: 'Grammar & Academic Syntax', reopens: true },
    hs_placement: { href: 'packets-packs.html#path=path_912_reading', name: 'Grades 6\u201312 Reading Placement Check', reopens: false },
    sound_check: { href: 'packets-sound-check.html', name: 'Sound Skills Check', reopens: true },
    word_reading_cat: { href: 'packets-cat.html', name: 'Word Reading Check', reopens: true },
    vocab: { href: 'packets-vocab.html', name: 'Make vocabulary practice', reopens: true },
    symbol: { href: 'packets-symbol-runner.html', name: 'Make quick-naming practice', reopens: true },
    math: { href: 'packets-math-practice.html', name: 'Make math fact practice', reopens: true },
    math_secondary: { href: 'packets-math-secondary.html', name: 'Grades 6\u201312 Interactive Math Studio', reopens: true },
    math_placement: { href: 'packets-math-placement.html', name: 'Grades 6\u201312 Math Placement Check', reopens: true },
    math_routines: { href: 'packets-math-routines.html', name: 'Visual Math Lessons', reopens: false },
    math_visual_practice: { href: 'packets-math-pathway.html', name: 'Visual Math Practice', reopens: false },
    math_studio_check: { href: 'packets-math-studio.html', name: 'Math Intervention Studio', reopens: false },
    check: { href: 'packets-check.html', name: 'Make a math check', reopens: true },
    read: { href: 'packets-read-along.html', name: 'Make a read-along', reopens: true },
    choice: { href: 'packets-choice.html', name: 'Choice, Sort & Write', reopens: true },
    maze: { href: 'packets-maze.html', name: 'CBM-Maze Reading', reopens: true },
    manipulatives: { href: 'packets-manipulatives.html', name: 'Visual Math Manipulatives', reopens: true },
    stem: { href: 'packets-stem-lab.html', name: 'STEM Labs', reopens: true },
    life: { href: 'packets-life-skills.html', name: 'Life Skills & Transition', reopens: true },
    aac: { href: 'packets-aac.html', name: 'AAC Boards', reopens: true },
    sel: { href: 'packets-sel.html', name: 'Focus & Calm-Down Tools', reopens: true },
    playlist: { href: 'packets-playlist.html', name: 'Unit Playlists', reopens: true },
    compile: { href: 'packets-compile.html', name: 'Compile Activity', reopens: true },
    quick_check: { href: 'packets-drive.html', name: 'Quick Check builder', reopens: false },
  };

  var verify = null, handoff = null;
  var current = null;   // the chosen file: { name, bytes, html, title, kind, base, bridged, fingerprint }
  var session = null;   // the running file: { frame, keys, count, lastSave, file, warned }
  var pendingProblemFile = null;
  var pushed = false;
  var pendingBack = 0;
  var chooseRun = 0;

  var isObject = function (value) { return !!value && typeof value === 'object' && !Array.isArray(value); };
  var count = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
  var say = function (text) { setText('said', ''); window.setTimeout(function () { setText('said', text); }, 30); };

  // ---------------------------------------------------------------------------
  // This site's storage, for the places only
  // ---------------------------------------------------------------------------
  var storage = function () { try { return window.localStorage || null; } catch (_) { return null; } };
  function owners() {
    var s = storage();
    var out = Object.create(null);
    try {
      var _h = window.AlloPacketStudioHelpers;
      var heldRaw = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, OWNERS, '{}') : (s && s.getItem(OWNERS));
      var held = s && (_h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(heldRaw || '{}', { fallback: null })
        : JSON.parse(heldRaw || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }));
      if (isObject(held)) {
        Object.keys(held).forEach(function (k) {
          if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype' && typeof held[k] === 'string') out[k] = held[k];
        });
      }
    } catch (_) {}
    return out;
  }
  function keepOwners(map) {
    var s = storage();
    if (!s) return;
    try { if (Object.keys(map).length) s.setItem(OWNERS, JSON.stringify(map)); else s.removeItem(OWNERS); } catch (_) {}
  }
  // A name the chosen file may use: its own, or its own with a code name after it.
  function ours(file, key) {
    return typeof key === 'string' && key !== '__proto__' && key !== 'constructor' && key !== 'prototype' && !!file.base && (key === file.base || (key.indexOf(file.base + ':') === 0 && key.length <= file.base.length + 200));
  }
  // What is kept for this file, by this same file.
  function keptFor(file) {
    var s = storage(), out = Object.create(null);
    if (!s || !file.fingerprint) return out;
    var map = owners();
    try {
      for (var i = 0; i < s.length; i++) {
        var key = s.key(i);
        if (ours(file, key) && map[key] === file.fingerprint) { var value = s.getItem(key); if (typeof value === 'string') out[key] = value; }
      }
    } catch (_) {}
    return out;
  }
  function keptCount() {
    var s = storage();
    if (!s) return 0;
    var n = 0;
    try {
      for (var i = 0; i < s.length; i++) {
        var key = s.key(i);
        if (key && key.indexOf(KEY_PREFIX) === 0) n++;
      }
    } catch (_) {}
    return n;
  }
  function forgetAll() {
    var s = storage();
    var removedAny = false;
    if (s) {
      try {
        var keys = [];
        for (var i = 0; i < s.length; i++) {
          var key = s.key(i);
          if (key && (key.indexOf(KEY_PREFIX) === 0 || key === OWNERS || key === PROGRESS_KEY || key === PROGRESS_OPT_KEY)) keys.push(key);
        }
        keys.forEach(function (key) { s.removeItem(key); removedAny = true; });
      } catch (_) {}
    }
    var hadShelf = shelfCache.length > 0;
    clearShelf().then(function () {
      shelfCache = [];
      return drawShelf();
    }, function () {
      setText('forget-said', 'Saved places were cleared, but files kept on this device could not be removed.');
      return drawShelf().then(syncForget, syncForget);
    });
    drawProgress();
    return removedAny || hadShelf || !!s;
  }

  // ---------------------------------------------------------------------------
  // Optional device shelf (IndexedDB: alloflow-packets-shelf, off by default)
  // ---------------------------------------------------------------------------
  function sizeText(bytes) {
    var n = Number(bytes) || 0;
    if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
    return Math.max(1, Math.round(n / 1024)) + ' KB';
  }
  function openShelfDb() {
    return new Promise(function (resolve, reject) {
      var idb = null;
      try { idb = window.indexedDB; } catch (_) { idb = null; }
      if (!idb) { reject(new Error('no idb')); return; }
      var req;
      try { req = idb.open(SHELF_DB, 1); } catch (err) { reject(err); return; }
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains(SHELF_STORE)) req.result.createObjectStore(SHELF_STORE, { keyPath: 'fingerprint' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error('open failed')); };
    });
  }
  function shelfTx(mode, work) {
    return openShelfDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var ans, tx;
        try {
          tx = db.transaction(SHELF_STORE, mode);
          var req = work(tx.objectStore(SHELF_STORE));
          if (req) req.onsuccess = function () { ans = req.result; };
        } catch (err) { db.close(); reject(err); return; }
        tx.oncomplete = function () { db.close(); resolve(ans); };
        tx.onerror = tx.onabort = function () { db.close(); reject(tx.error || new Error('tx failed')); };
      });
    });
  }
  function listShelf() {
    return shelfTx('readonly', function (store) {
      return typeof store.getAll === 'function' ? store.getAll() : null;
    }).then(function (rows) {
      return Array.isArray(rows) ? rows.filter(function (r) { return isObject(r) && typeof r.fingerprint === 'string' && r.bytes; }) : [];
    }, function () { return []; });
  }
  function putShelf(item) {
    return listShelf().then(function (rows) {
      var total = 0;
      rows.forEach(function (r) { if (r.fingerprint !== item.fingerprint) total += Number(r.size) || 0; });
      if (total + item.size > MAX_SHELF_BYTES) {
        return Promise.reject(new Error('Files on this device are capped at 25 MB. Remove a file first.'));
      }
      return shelfTx('readwrite', function (store) { store.put(item); return null; });
    });
  }
  function removeShelf(fingerprint) {
    return shelfTx('readwrite', function (store) { store.delete(fingerprint); return null; });
  }
  function clearShelf() {
    return shelfTx('readwrite', function (store) {
      if (typeof store.clear === 'function') store.clear();
      return null;
    });
  }
  var shelfCache = [];
  function syncKeepButton() {
    var btn = $('keep-on-device');
    if (!btn) return;
    var onShelf = !!(current && current.fingerprint && shelfCache.some(function (r) { return r.fingerprint === current.fingerprint; }));
    btn.setAttribute('aria-pressed', onShelf ? 'true' : 'false');
    btn.textContent = onShelf ? 'Remove from this device' : 'Keep this file on this device';
  }
  function drawShelf() {
    var sec = $('shelf-section'), list = $('shelf-list'), meta = $('shelf-meta');
    if (!sec || !list) return Promise.resolve();
    return listShelf().then(function (rows) {
      shelfCache = rows;
      syncKeepButton();
      list.textContent = '';
      if (!rows.length) {
        sec.hidden = true;
        syncForget();
        return;
      }
      sec.hidden = false;
      var total = 0;
      rows.forEach(function (r) { total += Number(r.size) || 0; });
      if (meta) meta.textContent = count(rows.length, 'file', 'files') + ' kept in this browser (' + sizeText(total) + ' of 25 MB limit).';
      rows.forEach(function (row) {
        var li = doc.createElement('li');
        li.className = 'shelf-row';
        li.setAttribute('data-shelf-fp', row.fingerprint);
        var info = doc.createElement('div');
        info.className = 'shelf-info';
        var titleEl = doc.createElement('strong');
        titleEl.textContent = String(row.title || row.name || 'Practice file');
        var sub = doc.createElement('span');
        sub.className = 'hint';
        sub.textContent = sizeText(row.size);
        info.appendChild(titleEl);
        info.appendChild(sub);
        var act = doc.createElement('div');
        act.className = 'shelf-actions';
        var openBtn = doc.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'btn btn-small';
        openBtn.textContent = 'Open';
        openBtn.setAttribute('aria-label', 'Open ' + String(row.title || row.name || 'file'));
        openBtn.addEventListener('click', function () {
          choose({ name: row.name, size: row.size, arrayBuffer: function () { return Promise.resolve(row.bytes); } });
        });
        var rmBtn = doc.createElement('button');
        rmBtn.type = 'button';
        rmBtn.className = 'btn btn-text btn-small';
        rmBtn.textContent = 'Remove';
        rmBtn.setAttribute('aria-label', 'Remove ' + String(row.title || row.name || 'file') + ' from this device');
        rmBtn.addEventListener('click', function () {
          removeShelf(row.fingerprint).then(function () {
            setText('shelf-said', 'Removed from this device.');
            return drawShelf().then(function () {
              syncForget();
              var nextBtn = list.querySelector('button') || $('choose');
              if (nextBtn && typeof nextBtn.focus === 'function') { try { nextBtn.focus(); } catch (_) {} }
            });
          }, function () {});
        });
        act.appendChild(openBtn);
        act.appendChild(rmBtn);
        li.appendChild(info);
        li.appendChild(act);
        list.appendChild(li);
      });
      syncForget();
    });
  }

  // ---------------------------------------------------------------------------
  // Opt-in local-only progress (never sent; exact 8 allowlisted keys per record)
  // ---------------------------------------------------------------------------
  function progressOptIn() {
    var s = storage();
    try { return !!(s && s.getItem(PROGRESS_OPT_KEY) === '1'); } catch (_) { return false; }
  }
  function setProgressOptIn(on) {
    var s = storage();
    if (!s) return;
    try { if (on) s.setItem(PROGRESS_OPT_KEY, '1'); else s.removeItem(PROGRESS_OPT_KEY); } catch (_) {}
  }
  function cleanProgressRecord(raw) {
    if (!isObject(raw)) return null;
    var codeName = typeof raw.codeName === 'string' ? raw.codeName.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
    var title = typeof raw.title === 'string' ? raw.title.replace(/\s+/g, ' ').trim().slice(0, 120) : '';
    var fp = typeof raw.fingerprint === 'string' && /^[a-f0-9]{8,64}$/i.test(raw.fingerprint.trim()) ? raw.fingerprint.trim().slice(0, 16).toLowerCase() : '';
    var date = typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date.trim()) ? raw.date.trim() : '';
    if (!title || !fp || !date) return null;
    var acts = Array.isArray(raw.activities)
      ? raw.activities.map(function (a) { return String(a || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 40); }).filter(Boolean).slice(0, 12)
      : [];
    var given = Math.max(0, Math.min(500, Math.floor(Number(raw.given) || 0)));
    var correct = Math.max(0, Math.min(given, Math.floor(Number(raw.correct) || 0)));
    var firstTry = Math.max(0, Math.min(correct, Math.floor(Number(raw.firstTry) || 0)));
    return {
      codeName: codeName || 'No code name',
      title: title,
      fingerprint: fp,
      activities: acts,
      given: given,
      correct: correct,
      firstTry: firstTry,
      date: date,
    };
  }
  function recordKey(r) {
    return [r.codeName.toLowerCase(), r.fingerprint, r.date, r.given, r.correct, r.firstTry, r.activities.join(',')].join('|');
  }
  function readProgress() {
    var s = storage();
    if (!s) return [];
    try {
      var _h = window.AlloPacketStudioHelpers;
      var rawProg = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, PROGRESS_KEY, '[]') : s.getItem(PROGRESS_KEY);
      var raw = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(rawProg || '[]', { fallback: null })
        : JSON.parse(rawProg || '[]', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (!Array.isArray(raw)) return [];
      return raw.map(cleanProgressRecord).filter(Boolean).slice(-MAX_PROGRESS_RECORDS);
    } catch (_) { return []; }
  }
  function writeProgress(records) {
    var s = storage();
    if (!s) return;
    try {
      var clean = (Array.isArray(records) ? records : []).map(cleanProgressRecord).filter(Boolean).slice(-MAX_PROGRESS_RECORDS);
      if (clean.length) s.setItem(PROGRESS_KEY, JSON.stringify(clean));
      else s.removeItem(PROGRESS_KEY);
    } catch (_) {}
  }
  function mergeProgress(incoming) {
    var cur = readProgress();
    var seen = Object.create(null);
    cur.forEach(function (r) { seen[recordKey(r)] = true; });
    var addedKeys = Object.create(null);
    incoming.forEach(function (raw) {
      var rec = cleanProgressRecord(raw);
      if (!rec) return;
      var k = recordKey(rec);
      if (seen[k]) return;
      seen[k] = true;
      cur.push(rec);
      addedKeys[k] = true;
    });
    var kept = cur.slice(-MAX_PROGRESS_RECORDS);
    writeProgress(kept);
    var added = 0;
    kept.forEach(function (r) { if (addedKeys[recordKey(r)]) added++; });
    return { added: added, total: kept.length };
  }
  function forgetCodeName(name) {
    var target = String(name || '').trim().toLowerCase();
    var encTarget = '';
    try { encTarget = encodeURIComponent(target).toLowerCase(); } catch (_) { encTarget = ''; }
    var next = readProgress().filter(function (r) { return r.codeName.toLowerCase() !== target; });
    writeProgress(next);
    var s = storage();
    if (s && target && target !== 'no code name') {
      var map = owners();
      var toDrop = [];
      try {
        for (var i = 0; i < s.length; i++) {
          var key = s.key(i);
          if (!key || key.indexOf(KEY_PREFIX) !== 0) continue;
          var val = s.getItem(key);
          var parsed = null;
          var _h = window.AlloPacketStudioHelpers;
          if (_h && typeof _h.safeJsonParse === 'function') {
            parsed = _h.safeJsonParse(val || '', { fallback: null });
          } else {
            try { parsed = JSON.parse(val || '', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { parsed = null; }
          }
          var lowKey = key.toLowerCase();
          if ((parsed && typeof parsed.name === 'string' && parsed.name.trim().toLowerCase() === target)
            || lowKey.slice(-(target.length + 1)) === ':' + target
            || (encTarget && lowKey.slice(-(encTarget.length + 1)) === ':' + encTarget)) {
            toDrop.push(key);
          }
        }
        toDrop.forEach(function (k) { s.removeItem(k); delete map[k]; });
        keepOwners(map);
      } catch (_) {}
    }
    drawProgress();
    syncForget();
    if (current) drawPlace();
  }
  function requestStoragePersist() {
    var noteEl = $('progress-persist-note');
    if (!noteEl) return;
    var ios = /iPad|iPhone|iPod/.test(String((navigator && navigator.userAgent) || ''));
    var warnText = 'This browser may clear your scores. Save a progress file now and then.' + (ios ? ' On iPhone or iPad, add this page to your Home Screen so Safari keeps scores longer.' : '');
    if (!navigator || !navigator.storage || typeof navigator.storage.persist !== 'function') {
      noteEl.textContent = warnText;
      noteEl.hidden = false;
      return;
    }
    Promise.resolve().then(function () { return navigator.storage.persist(); }).then(function (granted) {
      if (!granted) {
        noteEl.textContent = warnText;
        noteEl.hidden = false;
      } else {
        noteEl.textContent = 'This browser agreed to keep local data longer. Save a progress file now and then as a backup.';
        noteEl.hidden = false;
      }
    }, function () {
      noteEl.textContent = warnText;
      noteEl.hidden = false;
    });
  }
  function drawProgress() {
    var chk = $('progress-opt-in'), warn = $('progress-warn'), saveBtn = $('save-progress'), host = $('progress-list');
    var on = progressOptIn();
    if (chk) chk.checked = on;
    if (warn) warn.hidden = !on;
    var records = readProgress();
    if (saveBtn) saveBtn.hidden = !records.length;
    if (!host) return;
    host.textContent = '';
    if (!records.length) return;
    var byName = Object.create(null), order = [];
    records.forEach(function (r) {
      var k = r.codeName;
      if (!byName[k]) { byName[k] = []; order.push(k); }
      byName[k].push(r);
    });
    order.forEach(function (name) {
      var grp = doc.createElement('div');
      grp.className = 'progress-group';
      grp.setAttribute('data-progress-group', name);
      var head = doc.createElement('div');
      head.className = 'progress-group-head';
      var h3 = doc.createElement('h3');
      h3.textContent = name;
      var fBtn = doc.createElement('button');
      fBtn.type = 'button';
      fBtn.className = 'btn btn-text btn-small';
      fBtn.textContent = 'Forget me';
      fBtn.setAttribute('aria-label', 'Forget progress and places for ' + name);
      fBtn.setAttribute('data-forget-me', name);
      fBtn.addEventListener('click', function () {
        forgetCodeName(name);
        setText('progress-said', 'Cleared local scores and saved places for ' + name + '.');
        var nextBtn = host.querySelector('[data-forget-me]') || $('progress-opt-in');
        if (nextBtn && typeof nextBtn.focus === 'function') { try { nextBtn.focus(); } catch (_) {} }
      });
      head.appendChild(h3);
      head.appendChild(fBtn);
      grp.appendChild(head);
      var ul = doc.createElement('ul');
      ul.className = 'progress-rows';
      byName[name].slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).forEach(function (r) {
        var li = doc.createElement('li');
        li.className = 'progress-row';
        var acts = r.activities.length ? ' (' + r.activities.join(', ') + ')' : '';
        li.textContent = r.date + ' \u2014 ' + r.title + acts + ': ' + r.firstTry + ' of ' + r.given + ' right the first time (' + r.correct + ' right).';
        ul.appendChild(li);
      });
      grp.appendChild(ul);
      host.appendChild(grp);
    });
  }
  function recordProgressFromFrame(data) {
    if (!progressOptIn() || !session || !session.of || !isObject(data.summary)) return;
    if ((session.progressCount || 0) >= 10) return;
    var sum = data.summary;
    var rec = cleanProgressRecord({
      codeName: sum.codeName,
      title: sum.title || session.of.title,
      fingerprint: String(session.of.fingerprint || '').slice(0, 16),
      activities: sum.activities,
      given: sum.given,
      correct: sum.correct,
      firstTry: sum.firstTry,
      date: sum.date || new Date().toISOString().slice(0, 10),
    });
    if (!rec) return;
    session.progressCount = (session.progressCount || 0) + 1;
    mergeProgress([rec]);
    drawProgress();
    syncForget();
  }
  function saveProgressFile() {
    var records = readProgress();
    if (!records.length) return;
    var payload = {
      schema: PROGRESS_KEY,
      exportedDate: new Date().toISOString().slice(0, 10),
      records: records,
    };
    download({ name: 'packets-progress.json', text: JSON.stringify(payload, null, 2), type: 'application/json' });
    setText('progress-said', 'Saved packets-progress.json with ' + count(records.length, 'record', 'records') + '.');
  }
  function loadProgressFile(file) {
    if (!file) return;
    if (Number(file.size) > MAX_PROGRESS_FILE) {
      setText('progress-said', 'That file is larger than 512 KB. Choose a progress file saved from this page.');
      return;
    }
    var reader = typeof file.text === 'function' ? file.text() : readBytes(file).then(function (b) { return new TextDecoder('utf-8').decode(b); });
    reader.then(function (text) {
      var parsed = null;
      try {
        parsed = JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      } catch (_) {
        setText('progress-said', 'That file is not valid JSON. Choose a progress file saved from this page.');
        return;
      }
      if (!isObject(parsed) || parsed.schema !== PROGRESS_KEY || !Array.isArray(parsed.records)) {
        setText('progress-said', 'That file is not a Packets progress file.');
        return;
      }
      var valid = [];
      for (var i = 0; i < parsed.records.length && valid.length < MAX_PROGRESS_RECORDS; i++) {
        var rec = cleanProgressRecord(parsed.records[i]);
        if (!rec) {
          setText('progress-said', 'That progress file contains an unexpected entry and was not loaded.');
          return;
        }
        valid.push(rec);
      }
      var merged = mergeProgress(valid);
      drawProgress();
      syncForget();
      setText('progress-said', 'Loaded progress: ' + merged.added + ' new (' + count(merged.total, 'record', 'records') + ' total).');
    }, function () {
      setText('progress-said', 'This browser could not read that file.');
    });
  }

  // ---------------------------------------------------------------------------
  // Reading the chosen file
  // ---------------------------------------------------------------------------
  function readBytes(file) {
    if (file && typeof file.arrayBuffer === 'function') return file.arrayBuffer();
    return new Promise(function (resolve, reject) {
      try {
        var reader = new FileReader();
        reader.onload = function () { resolve(reader.result); };
        reader.onerror = function () { reject(reader.error); };
        reader.readAsArrayBuffer(file);
      } catch (error) { reject(error); }
    });
  }
  function hex(buffer) {
    var bytes = new Uint8Array(buffer), out = '';
    for (var i = 0; i < bytes.length; i++) out += (bytes[i] < 16 ? '0' : '') + bytes[i].toString(16);
    return out;
  }
  // The file's SHA-256, by the browser where it can (fast), else by packets_verify_core.js.
  function fingerprintOf(bytes) {
    var subtle = window.crypto && window.crypto.subtle;
    var slow = function () { try { return verify.sha256(new Uint8Array(bytes)).hex; } catch (_) { return ''; } };
    if (!subtle || typeof subtle.digest !== 'function') return Promise.resolve(slow());
    return Promise.resolve().then(function () { return subtle.digest('SHA-256', bytes); }).then(hex, slow);
  }

  var HOME_LANG_NAMES = {
    es: 'Spanish',
    pt: 'Portuguese',
    fr: 'French',
    ar: 'Arabic',
    vi: 'Vietnamese',
    zh: 'Simplified Chinese',
    so: 'Somali',
    ht: 'Haitian Creole',
    sw: 'Swahili',
    fa: 'Farsi / Dari',
    ln: 'Lingala',
    rw: 'Kinyarwanda',
    rn: 'Kirundi',
    ps: 'Pashto',
    uk: 'Ukrainian',
    ru: 'Russian',
    hi: 'Hindi',
    bn: 'Bengali',
    ur: 'Urdu',
    ne: 'Nepali',
    ko: 'Korean',
    tl: 'Tagalog',
  };

  // In-tab STORE .zip picker (opens Class Packs and Personalized Quiz Packs on phones/tablets without external unzipping).
  var activeZipRender = null;

  function hideZipPicker() {
    var sec = $('zip-picker');
    if (sec) sec.hidden = true;
  }

  function extractZipPackets(rawBytes) {
    var out = [];
    if (!rawBytes || !verify || typeof verify.readParts !== 'function') return out;
    var bytes = rawBytes instanceof Uint8Array
      ? rawBytes
      : (ArrayBuffer.isView(rawBytes)
        ? new Uint8Array(rawBytes.buffer, rawBytes.byteOffset, rawBytes.byteLength)
        : (typeof rawBytes.byteLength === 'number' ? new Uint8Array(rawBytes) : null));
    if (!bytes || bytes.length < 22) return out;
    var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var decoder = new TextDecoder('utf-8');
    var minEocd = Math.max(0, bytes.length - 65557);
    var eocd = -1;
    for (var pos = bytes.length - 22; pos >= minEocd; pos--) {
      if (view.getUint32(pos, true) === 0x06054b50) { eocd = pos; break; }
    }
    if (eocd < 0) return out;
    var cdSize = view.getUint32(eocd + 12, true);
    var cdOff = view.getUint32(eocd + 16, true);
    var cdEnd = cdOff + cdSize;
    if (cdOff >= bytes.length || cdEnd > bytes.length || cdEnd < cdOff) return out;
    var p = cdOff;
    var totalExtracted = 0;
    var MAX_ENTRIES = 60;
    var MAX_SINGLE = 30 * 1024 * 1024;
    var MAX_TOTAL = 60 * 1024 * 1024;
    while (p + 46 <= cdEnd && out.length < MAX_ENTRIES) {
      if (view.getUint32(p, true) !== 0x02014b50) break;
      var flags = view.getUint16(p + 8, true);
      var method = view.getUint16(p + 10, true);
      var compSize = view.getUint32(p + 20, true);
      var uncompSize = view.getUint32(p + 24, true);
      var nameLen = view.getUint16(p + 28, true);
      var extraLen = view.getUint16(p + 30, true);
      var commentLen = view.getUint16(p + 32, true);
      var localOff = view.getUint32(p + 42, true);
      var nextP = p + 46 + nameLen + extraLen + commentLen;
      if (nextP > cdEnd) break;
      var rawName = decoder.decode(bytes.subarray(p + 46, p + 46 + nameLen)).replace(/\\/g, '/');
      p = nextP;
      if (!rawName || rawName.charAt(rawName.length - 1) === '/') continue;
      if ((flags & 1) || method !== 0 || compSize !== uncompSize) continue;
      if (uncompSize === 0 || uncompSize > MAX_SINGLE || totalExtracted + uncompSize > MAX_TOTAL) continue;
      if (rawName.indexOf('\0') >= 0 || rawName.charAt(0) === '/' || /^[A-Za-z]:/.test(rawName)) continue;
      var segs = rawName.split('/');
      var unsafe = segs.some(function (seg) { return seg === '..' || seg === '__MACOSX' || seg.indexOf('._') === 0; });
      if (unsafe || !/\.html?$/i.test(rawName)) continue;
      if (localOff + 30 > bytes.length || view.getUint32(localOff, true) !== 0x04034b50) continue;
      var lhNameLen = view.getUint16(localOff + 26, true);
      var lhExtraLen = view.getUint16(localOff + 28, true);
      var dataStart = localOff + 30 + lhNameLen + lhExtraLen;
      if (dataStart + uncompSize > bytes.length) continue;
      var entryBytes = bytes.slice(dataStart, dataStart + uncompSize);
      totalExtracted += uncompSize;
      var parts = verify.readParts(entryBytes);
      if (!parts || !parts.ok || !parts.lesson || parts.manifestError) continue;
      var info = describe(parts);
      var baseName = segs[segs.length - 1] || 'practice.html';
      out.push({
        path: rawName,
        name: baseName.slice(0, 160),
        bytes: entryBytes,
        title: (info && info.title) || baseName,
        label: (info && info.label) || 'Practice file',
        learner: (info && info.learner) || ''
      });
    }
    return out;
  }

  function zipHasStationBackpacks(fileName, rawBytes) {
    if (/station-backpacks/i.test(String(fileName || ''))) return true;
    var bytes = rawBytes instanceof Uint8Array
      ? rawBytes
      : (ArrayBuffer.isView(rawBytes)
        ? new Uint8Array(rawBytes.buffer, rawBytes.byteOffset, rawBytes.byteLength)
        : (rawBytes && typeof rawBytes.byteLength === 'number' ? new Uint8Array(rawBytes) : null));
    if (!bytes || bytes.length < 30) return false;
    var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var decoder = new TextDecoder('utf-8');
    // Scan local file headers first (handles standard STORE and DEFLATED archives without trailing data descriptors).
    var off = 0;
    var seen = 0;
    while (off + 30 <= bytes.length && seen < 120 && view.getUint32(off, true) === 0x04034b50) {
      seen++;
      var lfFlags = view.getUint16(off + 6, true);
      var lfComp = view.getUint32(off + 18, true);
      var lfNameLen = view.getUint16(off + 26, true);
      var lfExtraLen = view.getUint16(off + 28, true);
      if (off + 30 + lfNameLen > bytes.length) break;
      var lfName = decoder.decode(bytes.subarray(off + 30, off + 30 + lfNameLen)).replace(/\\/g, '/');
      if (/(?:^|\/)[^/]+-backpack\.json$/i.test(lfName)) return true;
      if (lfFlags & 8) break;
      var nextOff = off + 30 + lfNameLen + lfExtraLen + lfComp;
      if (nextOff <= off) break;
      off = nextOff;
    }
    // Fallback to EOCD central directory entries (covers archives with data descriptors).
    var minEocd = Math.max(0, bytes.length - 65557);
    var eocd = -1;
    for (var pos = bytes.length - 22; pos >= minEocd; pos--) {
      if (view.getUint32(pos, true) === 0x06054b50) { eocd = pos; break; }
    }
    if (eocd < 0) return false;
    var cdSize = view.getUint32(eocd + 12, true);
    var cdOff = view.getUint32(eocd + 16, true);
    var cdEnd = cdOff + cdSize;
    if (cdOff >= bytes.length || cdEnd > bytes.length || cdEnd < cdOff) return false;
    var p = cdOff;
    var cdCount = 0;
    while (p + 46 <= cdEnd && cdCount < 120) {
      if (view.getUint32(p, true) !== 0x02014b50) break;
      cdCount++;
      var cNameLen = view.getUint16(p + 28, true);
      var cExtraLen = view.getUint16(p + 30, true);
      var cCommentLen = view.getUint16(p + 32, true);
      var nextP = p + 46 + cNameLen + cExtraLen + cCommentLen;
      if (nextP > cdEnd) break;
      var cdName = decoder.decode(bytes.subarray(p + 46, p + 46 + cNameLen)).replace(/\\/g, '/');
      if (/(?:^|\/)[^/]+-backpack\.json$/i.test(cdName)) return true;
      p = nextP;
    }
    return false;
  }

  function showZipPicker(zipName, entries) {
    current = null;
    pendingProblemFile = null;
    show('found', false);
    show('problem', false);
    show('drop', true);
    var sec = $('zip-picker');
    if (!sec) {
      sec = doc.createElement('section');
      sec.id = 'zip-picker';
      sec.className = 'open-shelf';
      sec.setAttribute('aria-labelledby', 'zip-picker-title');
      sec.tabIndex = -1;
      var h2 = doc.createElement('h2');
      h2.id = 'zip-picker-title';
      h2.textContent = 'Choose a file from this .zip';
      sec.appendChild(h2);
      var metaP = doc.createElement('p');
      metaP.id = 'zip-picker-meta';
      metaP.className = 'hint';
      sec.appendChild(metaP);
      var filterWrap = doc.createElement('p');
      filterWrap.id = 'zip-picker-filter-wrap';
      var filterLbl = doc.createElement('label');
      filterLbl.setAttribute('for', 'zip-picker-filter');
      filterLbl.textContent = 'Find by code name or file name: ';
      var filterInp = doc.createElement('input');
      filterInp.type = 'search';
      filterInp.id = 'zip-picker-filter';
      filterInp.autocomplete = 'off';
      filterInp.spellcheck = false;
      filterInp.placeholder = 'Type your code name\u2026';
      filterInp.setAttribute('aria-label', 'Find by code name or file name');
      filterInp.addEventListener('input', function () {
        if (typeof activeZipRender === 'function') activeZipRender(filterInp.value);
      });
      filterWrap.appendChild(filterLbl);
      filterWrap.appendChild(filterInp);
      sec.appendChild(filterWrap);
      var ul = doc.createElement('ul');
      ul.id = 'zip-picker-list';
      ul.className = 'shelf-list';
      sec.appendChild(ul);
      var act = doc.createElement('div');
      act.className = 'shelf-actions';
      var closeBtn = doc.createElement('button');
      closeBtn.type = 'button';
      closeBtn.id = 'zip-picker-close';
      closeBtn.className = 'btn btn-small';
      closeBtn.textContent = 'Close list';
      closeBtn.addEventListener('click', function () {
        hideZipPicker();
        say('Closed the .zip file list.');
      });
      act.appendChild(closeBtn);
      sec.appendChild(act);
      var pickSec = $('pick');
      if (pickSec && pickSec.parentNode) pickSec.parentNode.insertBefore(sec, pickSec.nextSibling);
    }
    var listEl = $('zip-picker-list');
    var filterWrapEl = $('zip-picker-filter-wrap');
    var filterInpEl = $('zip-picker-filter');
    var cleanZip = String(zipName || 'class-pack.zip').slice(0, 120);
    setText('zip-picker-meta', count(entries.length, 'practice file', 'practice files') + ' inside ' + cleanZip + '. Choose yours to open it (stays on this device).');
    function renderEntries(query) {
      var q = String(query || '').trim().toLowerCase();
      listEl.replaceChildren();
      var shown = 0;
      entries.forEach(function (entry) {
        var hay = (entry.learner + ' ' + entry.title + ' ' + entry.name + ' ' + entry.label).toLowerCase();
        if (q && hay.indexOf(q) < 0) return;
        shown++;
        var li = doc.createElement('li');
        li.className = 'shelf-row';
        var infoBox = doc.createElement('div');
        infoBox.className = 'shelf-info';
        var titleEl = doc.createElement('strong');
        titleEl.textContent = entry.learner ? (entry.learner + ' \u2014 ' + entry.title) : entry.title;
        infoBox.appendChild(titleEl);
        var subEl = doc.createElement('span');
        subEl.className = 'hint';
        subEl.textContent = entry.label + ' \u00b7 ' + entry.name;
        infoBox.appendChild(subEl);
        li.appendChild(infoBox);
        var openBtn = doc.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'btn btn-small';
        openBtn.textContent = 'Open';
        openBtn.setAttribute('aria-label', 'Open ' + (entry.learner || entry.title));
        openBtn.addEventListener('click', function () {
          hideZipPicker();
          choose({
            name: entry.name,
            size: entry.bytes.byteLength,
            arrayBuffer: function () { return Promise.resolve(entry.bytes.buffer.slice(entry.bytes.byteOffset, entry.bytes.byteOffset + entry.bytes.byteLength)); }
          });
        });
        li.appendChild(openBtn);
        listEl.appendChild(li);
      });
      if (!shown) {
        var emptyLi = doc.createElement('li');
        emptyLi.className = 'hint';
        emptyLi.textContent = 'No matching file in this .zip. Clear the search box to see all files.';
        listEl.appendChild(emptyLi);
      }
    }
    activeZipRender = renderEntries;
    if (filterWrapEl && filterInpEl) {
      filterWrapEl.hidden = entries.length < 2;
      filterInpEl.value = '';
    }
    renderEntries('');
    sec.hidden = false;
    sec.focus();
    say('Found ' + count(entries.length, 'practice file', 'practice files') + ' inside ' + cleanZip + '. Choose one to open.');
  }

  // What kind of file it is, from its two JSON blocks (as packets_reopen.js tells them apart).
  function describe(parts) {
    var m = parts.manifest || {}, lesson = isObject(parts.lesson) ? parts.lesson : {};
    var packet = isObject(m.packet) ? m.packet : {};
    var blocks = (Array.isArray(lesson.blocks) ? lesson.blocks : []).filter(function (block) { return isObject(block) && typeof block.activity === 'string' && Array.isArray(block.items); });
    var every = function (pattern) { return blocks.length > 0 && blocks.every(function (block) { return pattern.test(block.activity); }); };
    var some = function (pattern) { return blocks.some(function (block) { return pattern.test(block.activity); }); };
    var allCheckPlaylist = isObject(lesson.playlist) && Array.isArray(lesson.playlist.stages) && lesson.playlist.stages.length > 0
      && lesson.playlist.stages.every(function (st) { return isObject(st) && (st.mode === 'probe' || st.mode === 'check'); });
    var isHelpCheck = isObject(lesson.helpPlan) && (lesson.helpPlan.mode === 'check' || lesson.helpPlan.mode === 'probe');
    var check = packet.mode === 'check' || packet.mode === 'probe' || lesson.mode === 'probe' || isHelpCheck || allCheckPlaylist;
    var checkMeasure = isObject(m.check) ? String(m.check.measure || '') : '';
    var builderName = isObject(m.builder) ? String(m.builder.name || '') : '';
    var isSoundCheck = isObject(lesson.soundCheck) || checkMeasure === 'sound_skills_check' || /sound_check/i.test(builderName) || every(/^sound_skills_check$/);
    var isCat = isObject(lesson.cat) || checkMeasure === 'word_reading_cat' || /word_reading_cat|cat_builder/i.test(builderName) || every(/^word_reading_cat$/);
    var isPlaylist = some(/^playlist_roadmap$/) || (isObject(m.builder) && /playlist/i.test(String(m.builder.name || '')));
    var isCompiled = (isObject(m.compiled) && !!m.compiled.sourceKind) || some(/^(?:compiled_quiz|compiled_math|compiled_cloze|branching_adventure|anchor_study)$/);
    var isMathPlacement = checkMeasure === 'hs_math_placement' || /math_placement/i.test(builderName) || some(/^math_placement_(?:item|summary)$/);
    var isMathSecondary = /math_secondary/i.test(builderName) || some(/^math_sec_(?:rational|algebra|geometry)$/);
    var isMathRoutines = every(/^math_visual_routine$/);
    var isMathVisualPractice = every(/^math_visual_practice$/);
    var isMathStudioCheck = every(/^math_studio_check$/);
    var isHsPlacement = checkMeasure === 'hs_reading_placement' || /hs_placement/i.test(builderName) || some(/^hs_placement_/);
    var isMorphology = checkMeasure === 'morphology_items' || /morphology/i.test(builderName) || some(/^morph_/);
    var isComprehension = checkMeasure === 'comprehension_items' || /comprehension/i.test(builderName) || some(/^comp_/);
    var isGrammar = checkMeasure === 'grammar_items' || /grammar/i.test(builderName) || some(/^gram_/);
    var hasSorBlock = some(/^(?:heart_words|word_chain|sound_box_dictation|contrast_warmup|decodable_transfer)$/);
    var isDecodableMiniBook = /^decodable-book-step-/i.test(String(lesson.lessonId || '')) || (some(/^read_along$/) && hasSorBlock);
    var isCognateBridge = every(/^cognate_match$/) || checkMeasure === 'cognate_match_items';
    var isSorPhonics = !isDecodableMiniBook && (hasSorBlock || checkMeasure === 'heart_words_items' || checkMeasure === 'word_chain_items' || checkMeasure === 'sound_box_dictation_items');
    var kind = isSoundCheck ? 'sound_check'
      : isCat ? 'word_reading_cat'
      : isMathPlacement ? 'math_placement'
      : isMathSecondary ? 'math_secondary'
      : isMathRoutines ? 'math_routines'
      : isMathVisualPractice ? 'math_visual_practice'
      : isMathStudioCheck ? 'math_studio_check'
      : isPlaylist ? 'playlist'
      : isCompiled ? 'compile'
      : isHsPlacement ? 'hs_placement'
      : isMorphology ? 'morphology'
      : isComprehension ? 'comprehension'
      : isGrammar ? 'grammar'
      : isDecodableMiniBook ? 'decodable_minibook'
      : isCognateBridge ? 'cognate_bridge'
      : isSorPhonics ? 'sor_phonics'
      : every(/^(?:vocab_|cognate_match$)/) ? 'vocab'
      : every(/^symbol_runner$/) ? 'symbol'
      : every(/^read_along$/) ? 'read'
      : every(/^maze_reading$/) ? 'maze'
      : every(/^(?:choice_board|concept_sort|sequence_order|tiered_writing)$/) ? 'choice'
      : every(/^manip_/) ? 'manipulatives'
      : every(/^stem_/) ? 'stem'
      : every(/^life_/) ? 'life'
      : every(/^aac_board$/) ? 'aac'
      : every(/^sel_/) ? 'sel'
      : every(/^exit_ticket$/) ? 'quick_check'
      : (check && !isHelpCheck) ? 'check'
      : every(/^math_/) ? 'math'
      : 'words';
    var label = kind === 'sound_check' ? 'Sound Skills Check'
      : kind === 'word_reading_cat' ? 'Word Reading Check'
      : kind === 'math_placement' ? 'Grades 6\u201312 Math Placement Check'
      : kind === 'math_secondary' ? (check ? 'Grades 6\u201312 Interactive Math check' : 'Grades 6\u201312 Interactive Math practice')
      : kind === 'math_routines' ? 'Visual Math Lesson'
      : kind === 'math_visual_practice' ? 'Visual Math Practice'
      : kind === 'math_studio_check' ? 'Math Studio Exit Check'
      : kind === 'hs_placement' ? 'Grades 6\u201312 Reading Placement Check'
      : kind === 'morphology' ? (check ? 'Multisyllabic Words & Morphology check' : 'Multisyllabic Words & Morphology')
      : kind === 'comprehension' ? (check ? 'Guided Reading Comprehension check' : 'Guided Reading Comprehension')
      : kind === 'grammar' ? (check ? 'Grammar & Academic Syntax check' : 'Grammar & Academic Syntax')
      : kind === 'decodable_minibook' ? 'Decodable Mini-Book packet'
      : kind === 'cognate_bridge' ? (check ? 'Bilingual Cognate check' : 'Bilingual Cognate practice')
      : kind === 'sor_phonics' ? (
        checkMeasure === 'heart_words_items' || every(/^heart_words$/) ? (check ? 'Heart Words check' : 'Heart Words practice')
        : checkMeasure === 'word_chain_items' || every(/^word_chain$/) ? (check ? 'Word Chaining check' : 'Word Chaining practice')
        : checkMeasure === 'sound_box_dictation_items' || every(/^sound_box_dictation$/) ? (check ? 'Sound-Box Dictation check' : 'Sound-Box Dictation practice')
        : (check ? 'Science-of-Reading phonics check' : 'Science-of-Reading phonics practice')
      )
      : kind === 'vocab' ? (check ? 'Vocabulary check' : 'Vocabulary practice')
      : kind === 'symbol' ? (check ? 'Symbol naming check' : 'Quick-naming practice')
      : kind === 'maze' ? (check ? 'CBM-Maze reading check' : 'CBM-Maze reading practice')
      : kind === 'choice' ? (check ? 'Choice, Sort & Write check' : 'Choice, Sort & Write practice')
      : kind === 'manipulatives' ? (check ? 'Visual Math Manipulatives check' : 'Visual Math Manipulatives practice')
      : kind === 'stem' ? (check ? 'STEM Lab check' : 'STEM Lab practice')
      : kind === 'life' ? (check ? 'Life Skills check' : 'Life Skills practice')
      : kind === 'aac' ? 'AAC communication board'
      : kind === 'sel' ? 'Focus & UDL toolkit'
      : kind === 'playlist' ? (allCheckPlaylist ? 'Unit playlist (Check)' : 'Unit playlist')
      : kind === 'compile' ? (check ? 'Compiled activity check' : 'Compiled activity')
      : kind === 'quick_check' ? 'Offline quick check'
      : kind === 'check' ? 'A check'
      : kind === 'math' ? 'Math fact practice'
      : kind === 'read' ? 'A read-along'
      : (check ? 'Phonics and sound check' : 'Phonics and sound practice');
    var all = blocks.reduce(function (list, block) { return list.concat(block.items); }, []);
    var items = isObject(m.check) && Number(m.check.items) > 0 ? Number(m.check.items) : all.filter(function (item) { return !(isObject(item) && item.practice); }).length;
    var title = String(m.title || lesson.title || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    var learnerRaw = typeof m.learner === 'string' && m.learner.trim()
      ? m.learner
      : (typeof lesson.defaultLearner === 'string' ? lesson.defaultLearner : '');
    var learner = learnerRaw ? learnerRaw.replace(/\s+/g, ' ').trim().slice(0, 60) : '';
    var named = Array.isArray(m.stores) && isObject(m.stores[0]) && typeof m.stores[0].key === 'string' ? m.stores[0].key : '';
    var fallbackBase = typeof lesson.lessonId === 'string' && lesson.lessonId && typeof lesson.revision === 'string' && lesson.revision
      ? KEY_PREFIX + lesson.lessonId + ':' + lesson.revision : '';
    var base = named.indexOf(KEY_PREFIX) === 0 && named.length <= 300 ? named
      : (fallbackBase.length <= 300 ? fallbackBase : '');
    var metaAbout = isObject(parts.about) ? parts.about : null;
    var rawLangs = [];
    if (metaAbout && Array.isArray(metaAbout.homeLanguages)) rawLangs = rawLangs.concat(metaAbout.homeLanguages);
    if (isObject(lesson.bilingual)) {
      if (Array.isArray(lesson.bilingual.codes)) rawLangs = rawLangs.concat(lesson.bilingual.codes);
      if (Array.isArray(lesson.bilingual.languages)) rawLangs = rawLangs.concat(lesson.bilingual.languages);
      if (Array.isArray(lesson.bilingual.langs)) rawLangs = rawLangs.concat(lesson.bilingual.langs);
      if (isObject(lesson.bilingual.packs)) rawLangs = rawLangs.concat(Object.keys(lesson.bilingual.packs));
    }
    if (Array.isArray(lesson.homeLanguages)) rawLangs = rawLangs.concat(lesson.homeLanguages);
    var homeLanguages = [];
    rawLangs.forEach(function (code) {
      var key = String(code || '').trim().toLowerCase();
      var name = Object.prototype.hasOwnProperty.call(HOME_LANG_NAMES, key) ? HOME_LANG_NAMES[key] : '';
      if (name && homeLanguages.indexOf(name) < 0) homeLanguages.push(name);
    });
    var bilingualGlossaryCount = 0;
    var bilingualGlossaryLanguages = [];
    var rawGloss = (isObject(lesson.bilingual) && isObject(lesson.bilingual.glossary))
      ? lesson.bilingual.glossary
      : (isObject(lesson.bilingualGlossary) ? lesson.bilingualGlossary : null);
    if (metaAbout && typeof metaAbout.bilingualGlossaryCount === 'number' && metaAbout.bilingualGlossaryCount > 0) {
      bilingualGlossaryCount = metaAbout.bilingualGlossaryCount;
    } else if (rawGloss) {
      Object.keys(rawGloss).forEach(function (t) {
        if (t && t !== '__proto__' && t !== 'constructor' && t !== 'prototype' && isObject(rawGloss[t]) && Object.keys(rawGloss[t]).length) {
          bilingualGlossaryCount++;
        }
      });
    }
    if (bilingualGlossaryCount > 0) {
      var rawGlossLangs = [];
      if (metaAbout && Array.isArray(metaAbout.bilingualGlossaryLanguages)) {
        rawGlossLangs = rawGlossLangs.concat(metaAbout.bilingualGlossaryLanguages);
      } else if (rawGloss) {
        var seenGlossLang = Object.create(null);
        Object.keys(rawGloss).forEach(function (t) {
          if (!t || t === '__proto__' || t === 'constructor' || t === 'prototype' || !isObject(rawGloss[t])) return;
          Object.keys(rawGloss[t]).forEach(function (k) {
            var c = String(k || '').trim().toLowerCase();
            if (Object.prototype.hasOwnProperty.call(HOME_LANG_NAMES, c) && typeof rawGloss[t][k] === 'string' && rawGloss[t][k].trim()) {
              seenGlossLang[c] = true;
            }
          });
        });
        Object.keys(HOME_LANG_NAMES).forEach(function (c) {
          if (seenGlossLang[c]) rawGlossLangs.push(c);
        });
      }
      rawGlossLangs.forEach(function (code) {
        var key = String(code || '').trim().toLowerCase();
        var name = Object.prototype.hasOwnProperty.call(HOME_LANG_NAMES, key) ? HOME_LANG_NAMES[key] : '';
        if (name && bilingualGlossaryLanguages.indexOf(name) < 0) bilingualGlossaryLanguages.push(name);
      });
    }
    var workedExampleCount = 0;
    var hintCount = 0;
    if (!check && metaAbout && typeof metaAbout.workedExampleCount === 'number' && metaAbout.workedExampleCount > 0) {
      workedExampleCount = metaAbout.workedExampleCount;
    } else {
      blocks.forEach(function (b) {
        var act = String(b.activity || '');
        (Array.isArray(b.items) ? b.items : []).forEach(function (it) {
          if (!isObject(it)) return;
          if ((typeof it.hint === 'string' && it.hint.trim())
            || (Array.isArray(it.hints) && it.hints.some(function (h) { return typeof h === 'string' && h.trim(); }))
            || (Array.isArray(it.pathways) && it.pathways.some(function (pw) { return isObject(pw) && isObject(pw.data) && ((typeof pw.data.hint === 'string' && pw.data.hint.trim()) || (Array.isArray(pw.data.hints) && pw.data.hints.length > 0)); }))) {
            hintCount++;
          }
          if (typeof it.workedExample === 'string' && it.workedExample.trim()) { workedExampleCount++; return; }
          if (Array.isArray(it.pathways) && it.pathways.some(function (pw) { return isObject(pw) && isObject(pw.data) && typeof pw.data.workedExample === 'string' && pw.data.workedExample.trim(); })) { workedExampleCount++; return; }
          if (Array.isArray(it.sections) && it.sections.some(function (sec) { return isObject(sec) && typeof sec.example === 'string' && sec.example.trim(); })) { workedExampleCount++; return; }
          if (!check && (act === 'math_ccc' || act === 'math_rehearsal') && typeof it.word === 'string' && it.word.trim()) workedExampleCount++;
        });
      });
    }
    var stationMode = (metaAbout && metaAbout.stationMode === true) || lesson.stationMode === true || m.stationMode === true;
    var readAloudAccommodation = (metaAbout && metaAbout.readAloudAccommodation === true)
      || (isObject(lesson.check) && lesson.check.readAloudAccommodation === true)
      || (isObject(m.check) && m.check.readAloudAccommodation === true);
    var discontinueAfter3Errors = (metaAbout && metaAbout.discontinueAfter3Errors === true)
      || (isObject(lesson.check) && lesson.check.discontinueAfter3Errors === true)
      || lesson.discontinueAfter3Errors === true
      || (isObject(lesson.maze) && lesson.maze.discontinueAfter3Errors === true);
    var sealedQr = isObject(m.qr) || (isObject(lesson.qr) && typeof lesson.qr.k === 'string' && lesson.qr.k.length > 0);
    var stageCount = 0;
    if (kind === 'playlist') {
      if (isObject(lesson.playlist) && Array.isArray(lesson.playlist.stages)) stageCount = lesson.playlist.stages.length;
      else stageCount = blocks.filter(function (b) { return b.activity !== 'playlist_roadmap'; }).length;
    }
    var nonScored = kind === 'aac' || kind === 'sel';
    var checkIntegrityClean = Boolean(check && !workedExampleCount && !hintCount && !bilingualGlossaryCount);
    var studentMic = Boolean(lesson.studentMic === true || (isObject(m.readAlong) && m.readAlong.studentMic === true));
    // 2026-12-13 (Wave 22): Extract practice words for Practice Phonics/Vocab files so the teacher bar can launch
    // a 1-click Word-Card DI drill or live blending session without reopening the maker (never on Check files).
    var practiceWords = [];
    if (!check && (kind === 'words' || kind === 'vocab' || kind === 'sor_phonics' || kind === 'decodable_minibook' || kind === 'cognate_bridge')) {
      var seenPw = Object.create(null);
      var addPw = function (raw) {
        var clean = String(raw || '').replace(/\s+/g, ' ').trim();
        var low = clean.toLowerCase();
        if (!clean || !/^[A-Za-z][A-Za-z\x27 -]{0,24}$/.test(clean) || clean.split(/\s+/).length > 2 || seenPw[low] || practiceWords.length >= 16) return;
        seenPw[low] = true;
        practiceWords.push(clean);
      };
      if (isObject(m.words) && Array.isArray(m.words.used)) m.words.used.forEach(addPw);
      blocks.forEach(function (b) {
        (Array.isArray(b.items) ? b.items : []).forEach(function (it) {
          if (isObject(it)) addPw(it.word || it.target || '');
        });
      });
    }
    // A read-along has pages to listen to, not questions.
    if (kind === 'read') return { kind: kind, label: label, check: false, isCheckMode: check, items: 0, pages: all.length, title: title, learner: learner, base: base, homeLanguages: homeLanguages, bilingualGlossaryCount: bilingualGlossaryCount, bilingualGlossaryLanguages: bilingualGlossaryLanguages, workedExampleCount: workedExampleCount, hintCount: hintCount, checkIntegrityClean: false, stationMode: stationMode, readAloudAccommodation: false, discontinueAfter3Errors: false, sealedQr: sealedQr, stageCount: 0, nonScored: false, studentMic: studentMic, practiceWords: [] };
    return { kind: kind, label: label, check: check, isCheckMode: check, items: items, title: title, learner: learner, base: base, homeLanguages: homeLanguages, bilingualGlossaryCount: bilingualGlossaryCount, bilingualGlossaryLanguages: bilingualGlossaryLanguages, workedExampleCount: workedExampleCount, hintCount: hintCount, checkIntegrityClean: checkIntegrityClean, stationMode: stationMode, readAloudAccommodation: readAloudAccommodation, discontinueAfter3Errors: discontinueAfter3Errors, sealedQr: sealedQr, stageCount: stageCount, nonScored: nonScored, practiceWords: practiceWords };
  }

  function ensureProblemActions() {
    var box = $('problem');
    if (!box) return null;
    var wrap = $('problem-actions');
    if (wrap) return wrap;
    wrap = doc.createElement('p');
    wrap.id = 'problem-actions';
    wrap.className = 'actions';
    wrap.hidden = true;
    var btn = doc.createElement('button');
    btn.type = 'button';
    btn.id = 'problem-handoff-btn';
    btn.className = 'btn btn-primary';
    btn.addEventListener('click', function () {
      if (!pendingProblemFile) return;
      var target = pendingProblemFile;
      var fallbackUrl = target.href + (target.hash || '');
      if (handoff && typeof handoff.redirect === 'function') {
        handoff.redirect(target.file, target.href, target.hash).catch(function () { window.location.href = fallbackUrl; });
      } else {
        window.location.href = fallbackUrl;
      }
    });
    var sep = doc.createTextNode(' ');
    var alt = doc.createElement('a');
    alt.id = 'problem-fallback-link';
    alt.className = 'btn';
    alt.href = 'packets-my-progress.html';
    alt.textContent = 'Open My Progress';
    alt.hidden = true;
    alt.addEventListener('click', function (ev) {
      if (!pendingProblemFile || !pendingProblemFile.fallbackHref || !pendingProblemFile.fallbackHash) return;
      if (!handoff || typeof handoff.redirect !== 'function') return;
      ev.preventDefault();
      var target = pendingProblemFile;
      var fbUrl = target.fallbackHref + (target.fallbackHash || '');
      handoff.redirect(target.file, target.fallbackHref, target.fallbackHash).catch(function () { window.location.href = fbUrl; });
    });
    wrap.appendChild(btn);
    wrap.appendChild(sep);
    wrap.appendChild(alt);
    box.appendChild(wrap);
    return wrap;
  }

  function problem(line, link) {
    current = null;
    hideZipPicker();
    pendingProblemFile = link && link.file ? {
      file: link.file,
      href: link.href,
      hash: link.hash,
      fallbackHref: link.fallbackHref || '',
      fallbackHash: link.fallbackHash || ''
    } : null;
    show('found', false);
    show('drop', true);
    setText('problem-line', line);
    var hasButton = !!(link && link.buttonLabel);
    var actionsWrap = $('problem-actions') || (hasButton ? ensureProblemActions() : null);
    if (actionsWrap) {
      actionsWrap.hidden = !hasButton;
      if (hasButton) {
        var btn = $('problem-handoff-btn');
        if (btn) btn.textContent = link.buttonLabel;
        var alt = $('problem-fallback-link');
        if (alt) {
          if (link.fallbackHref) {
            alt.setAttribute('href', link.fallbackHref);
            alt.textContent = link.fallbackName || 'Open My Progress';
            alt.hidden = false;
          } else {
            alt.hidden = true;
          }
        }
      }
    }
    show('problem-more', !!(link && !hasButton));
    if (link && !hasButton) { $('problem-link').setAttribute('href', link.href); $('problem-link').textContent = link.name; }
    show('problem', true);
    $('problem').focus();
    say(line);
  }

  // 2026-11-13: a file's rule names its one script by its SHA-256, and a browser refuses a script that is not that
  // one. A download cut short or a changed byte would start nothing but the file's own note for previews (which
  // sends the student to this page). Such a file is called damaged here instead. A file whose rule names no hash
  // (made where the hash could not be made) runs as before.
  function scriptIntact(html, file) {
    var rule = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/i.exec(html.slice(0, 20000));
    var pin = rule && /script-src 'sha256-([A-Za-z0-9+/]+=*)'/.exec(rule[1]);
    if (!pin) return Promise.resolve(true);
    // The packet's one script is its only <script> with no attributes; the browser reads its line ends as \n.
    var open = html.indexOf('<script>'), close = open < 0 ? -1 : html.indexOf('</script>', open);
    if (close < 0) return Promise.resolve(false);
    // Fast and usual: no CR in the script and nothing undecodable around it, so the script is the file's own bytes
    // between the two tags (no copy; at 6x CPU this halves the time to read an 18 MB file). Else the exact way.
    var enc = new TextEncoder(), all = new Uint8Array(file), cr = html.indexOf('\r', open), bytes;
    var head = html.slice(0, open + 8), tail = html.slice(close), bad = String.fromCharCode(0xFFFD);
    if ((cr < 0 || cr > close) && head.indexOf(bad) < 0 && tail.indexOf(bad) < 0) {
      var from = (all[0] === 0xEF && all[1] === 0xBB && all[2] === 0xBF ? 3 : 0) + enc.encode(head).length;
      bytes = all.subarray(from, all.length - enc.encode(tail).length);
    } else bytes = enc.encode(html.slice(open + 8, close).replace(/\r\n?/g, '\n'));
    var base64 = function (buffer) { var b = new Uint8Array(buffer), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); };
    var slow = function () { try { return verify.sha256(bytes).base64 === pin[1]; } catch (_) { return false; } };
    var subtle = window.crypto && window.crypto.subtle;
    if (!subtle || typeof subtle.digest !== 'function') return Promise.resolve(slow());
    return Promise.resolve().then(function () { return subtle.digest('SHA-256', bytes); }).then(function (d) { return base64(d) === pin[1]; }, slow);
  }

  function choose(file) {
    if (!file || session) return;
    if (Number(file.size) > 60 * 1024 * 1024) {
      problem('This file is larger than 60 MB, so it is not a practice file.');
      return;
    }
    var run = ++chooseRun;
    show('problem', false);
    show('change-note', false);
    hideZipPicker();
    say('Reading the file.');
    readBytes(file).then(function (bytes) {
      if (run !== chooseRun || session) return null;
      var parts = verify.readParts(bytes);
      if (parts.refused === 'too_big') { problem('This file is larger than 60 MB, so it is not a practice file.'); return null; }
      if (parts.refused === 'empty') { problem('This file is empty. Ask your teacher to send it again.'); return null; }
      if (parts.refused) { problem('This browser could not read the file.'); return null; }
      if (parts.kind === 'pathway_backpack') {
        var bpDomain = parts.backpackDomain || 'reading';
        var bpWho = parts.learnerCode ? (' for ' + parts.learnerCode) : '';
        var bpStep = parts.currentStep ? (' (Step ' + parts.currentStep + ')') : '';
        var bpHref = 'packets-pathway.html';
        var bpHash = '#import-backpack';
        var bpBtn = 'Open in Guided Reading Pathway';
        var bpDefaultName = 'reading-pathway-backpack.json';
        var bpMsg = 'This is a Guided Reading Pathway backpack' + bpWho + bpStep + ', not a single practice file. Open it in Guided Reading Pathway to resume where you left off.';
        if (bpDomain === 'math') {
          bpHref = 'packets-math-pathway.html';
          bpHash = '#import-backpack';
          bpBtn = 'Open in Guided Math Pathway';
          bpDefaultName = 'math-pathway-backpack.json';
          bpMsg = 'This is a Guided Math Pathway backpack' + bpWho + bpStep + ', not a single practice file. Open it in Guided Math Pathway to resume where you left off.';
        } else if (bpDomain === 'bundle') {
          bpHref = 'packets-district-console.html';
          bpHash = handoff && handoff.RESULTS_HASH ? handoff.RESULTS_HASH : '#import-results';
          bpBtn = 'Open in Classroom Console';
          bpDefaultName = 'kiosk-station-bundle.json';
          var bpCountTxt = parts.backpackCount ? (' (' + count(parts.backpackCount, 'student', 'students') + ')') : '';
          bpMsg = 'This is a shared station bundle' + bpCountTxt + ', not a single practice file. Open it in Classroom Console to review student progress.';
        }
        problem(bpMsg, {
          href: bpHref,
          hash: bpHash,
          buttonLabel: bpBtn,
          fallbackHref: 'packets-my-progress.html',
          fallbackName: 'Open My Progress',
          file: { name: String(file.name || bpDefaultName).slice(0, 160), bytes: bytes },
        });
        return null;
      }
      if (parts.kind === 'results') {
        problem('This is a results file, not a practice file. A teacher adds it up on Add up results.', {
          href: 'packets-results.html',
          name: 'Add up results',
          hash: handoff && handoff.RESULTS_HASH ? handoff.RESULTS_HASH : '#import-results',
          file: { name: String(file.name || 'results.csv').slice(0, 160), bytes: bytes },
        });
        return null;
      }
      if (parts.kind === 'zip') {
        var zipEntries = extractZipPackets(bytes);
        if (zipEntries.length > 0) {
          showZipPicker(file.name, zipEntries);
          return null;
        }
        var resHash = handoff && handoff.RESULTS_HASH ? handoff.RESULTS_HASH : '#import-results';
        if (zipHasStationBackpacks(file.name, bytes)) {
          problem('This .zip holds student station backpacks, not a single practice file. Open it in Classroom Console to import student progress, or open it on Add up results.', {
            href: 'packets-district-console.html',
            hash: resHash,
            buttonLabel: 'Open in Classroom Console',
            fallbackHref: 'packets-results.html',
            fallbackHash: resHash,
            fallbackName: 'Add up results',
            file: { name: String(file.name || 'station-backpacks.zip').slice(0, 160), bytes: bytes },
          });
          return null;
        }
        problem('This is a .zip folder, not a single practice file. Unzip it first and choose one .html file inside. If it holds student results, open it on Add up results.', {
          href: 'packets-results.html',
          name: 'Add up results',
          hash: resHash,
          file: { name: String(file.name || 'results.zip').slice(0, 160), bytes: bytes },
        });
        return null;
      }
      if (!parts.ok) { problem('This is not a practice file or a check. Choose the .html file your teacher sent.'); return null; }
      var html = new TextDecoder('utf-8').decode(bytes);
      if (html.charCodeAt(0) === 0xFEFF) html = html.slice(1);
      return scriptIntact(html, bytes).then(function (intact) { return intact && parts.lesson && !parts.manifestError ? html : null; }).then(function (whole) {
        if (run !== chooseRun || session) return null;
        if (whole === null) { problem('This file is damaged, so it cannot run. Ask your teacher to send it again.'); return null; }
        return found(file, bytes, parts, html, run);
      });
    }).catch(function () { if (run === chooseRun && !session) problem('This browser could not read the file.'); });
  }

  function found(file, bytes, parts, html, run) {
    var about = describe(parts);
    var next = { name: String(file.name || 'file.html').slice(0, 160), bytes: bytes, html: html, title: about.title || 'Practice file', kind: about.kind, base: about.base,
      bridged: html.indexOf("getElementById('packet-store-snapshot')") >= 0, fingerprint: '', about: about };
    return fingerprintOf(bytes).then(function (sum) {
      if (run !== chooseRun || session) return;
      next.fingerprint = sum;
      current = next;
      drawFound();
    });
  }

  function drawFound() {
    var about = current.about;
    setText('found-kind', about.label);
    setText('found-title', current.title);
    var line = [];
    if (about.items) line.push(count(about.items, 'question', 'questions') + '.');
    if (about.pages) line.push(count(about.pages, 'page', 'pages') + ' to listen to.');
    if (about.learner) line.push('Made for ' + about.learner + '.');
    if (about.stageCount) line.push(count(about.stageCount, 'stage', 'stages') + '.');
    if (about.nonScored) line.push('Not scored \u2014 support toolkit.');
    if (about.readAloudAccommodation) line.push('Check accommodation: Read Aloud.');
    if (about.discontinueAfter3Errors) line.push('3-error ceiling rule.');
    if (about.homeLanguages && about.homeLanguages.length) line.push('Home languages: ' + about.homeLanguages.join(', ') + '.');
    if (about.bilingualGlossaryCount > 0) line.push('Offline bilingual glossary: ' + count(about.bilingualGlossaryCount, 'term', 'terms') + '.');
    if (about.bilingualGlossaryLanguages && about.bilingualGlossaryLanguages.length) line.push('Glossary languages: ' + about.bilingualGlossaryLanguages.join(', ') + '.');
    if (!about.check && about.workedExampleCount > 0 && about.kind !== 'words' && about.kind !== 'vocab') line.push('Worked examples: ' + count(about.workedExampleCount, 'item', 'items') + '.');
    if (about.stationMode) line.push('Shared device station mode.');
    if (about.sealedQr) line.push('Sealed QR results enabled.');
    setText('found-line', line.join(' '));
    show('found-line', line.length > 0);
    var foundLineEl = $('found-line');
    var integEl = $('found-integrity');
    if (!integEl && foundLineEl && foundLineEl.parentNode) {
      integEl = doc.createElement('p');
      integEl.id = 'found-integrity';
      integEl.className = 'hint';
      integEl.setAttribute('data-check-integrity', '1');
      if (foundLineEl.nextSibling) foundLineEl.parentNode.insertBefore(integEl, foundLineEl.nextSibling);
      else foundLineEl.parentNode.appendChild(integEl);
    }
    if (integEl) {
      var showInteg = !!(about.check && !about.workedExampleCount && !about.hintCount);
      integEl.textContent = showInteg
        ? ('Check integrity: hints and worked examples omitted in Check mode.'
          + (about.checkIntegrityClean ? ' Practice-only bilingual glossary omitted.' : ''))
        : '';
      integEl.hidden = !showInteg;
    }
    drawPlace();
    syncKeepButton();
    setText('shelf-said', '');
    show('older-note', !current.bridged);
    if ($('mic-note')) show('mic-note', !!(about && about.studentMic));
    var maker = MAKERS[current.kind];
    show('found-teacher', !!(maker && maker.reopens));
    var SCRIPT_KINDS = { words: true, vocab: true, read: true, maze: true, symbol: true, choice: true, playlist: true, compile: true, morphology: true, comprehension: true, grammar: true };
    var canTeacherScript = !!(maker && maker.reopens && SCRIPT_KINDS[current.kind] && !about.check && !about.isCheckMode);
    if ($('open-teacher-script')) {
      $('open-teacher-script').hidden = !canTeacherScript;
      $('open-teacher-script').disabled = false;
    }
    var openPw = (!about.check && !about.isCheckMode && Array.isArray(about.practiceWords)) ? about.practiceWords : [];
    var scriptAnchor = $('open-teacher-script') || $('change');
    if (scriptAnchor && scriptAnchor.parentNode) {
      var wcDrill = $('open-word-cards-drill');
      if (!wcDrill && openPw.length) {
        wcDrill = doc.createElement('a');
        wcDrill.id = 'open-word-cards-drill';
        wcDrill.className = 'btn btn-text';
        wcDrill.target = '_blank';
        wcDrill.rel = 'noopener';
        wcDrill.setAttribute('data-open-word-cards-drill', '1');
        wcDrill.textContent = 'Word-Card DI drill';
        scriptAnchor.parentNode.insertBefore(wcDrill, scriptAnchor.nextSibling);
      }
      if (wcDrill) {
        wcDrill.hidden = !openPw.length;
        if (openPw.length) wcDrill.href = 'packets-present-export.html#words=' + encodeURIComponent(openPw.join(',')) + '&script=1';
      }
      var singleOpenPw = current.kind === 'words'
        ? openPw.filter(function (w) { return /^[A-Za-z][A-Za-z\x27-]{0,23}$/.test(w); })
        : [];
      var blendOpen = $('open-blend-words');
      if (!blendOpen && singleOpenPw.length) {
        blendOpen = doc.createElement('a');
        blendOpen.id = 'open-blend-words';
        blendOpen.className = 'btn btn-text';
        blendOpen.target = '_blank';
        blendOpen.rel = 'noopener';
        blendOpen.setAttribute('data-open-blend-words', '1');
        blendOpen.textContent = 'Teach & blend words';
        var afterEl = wcDrill || scriptAnchor;
        afterEl.parentNode.insertBefore(blendOpen, afterEl.nextSibling);
      }
      if (blendOpen) {
        blendOpen.hidden = !singleOpenPw.length;
        if (singleOpenPw.length) blendOpen.href = 'packets-make.html#rehearse=' + encodeURIComponent(singleOpenPw.join(',')) + '&teach=words';
      }
    }
    var canPlaylist = current.kind !== 'playlist' && current.kind !== 'sound_check' && current.kind !== 'word_reading_cat' && current.kind !== 'other';
    if ($('add-playlist')) {
      $('add-playlist').hidden = !canPlaylist;
      $('add-playlist').disabled = false;
    }
    show('change-note', false);
    show('drop', false);
    show('found', true);
    $('found').focus();
    say(about.label + ': ' + current.title + '. Press Start.');
  }
  var FORGET_LABEL = 'Forget the places kept on this device';
  var forgetConfirm = false;
  var forgetTimer = null;

  function syncForget() {
    var btn = $('forget');
    if (!btn) return;
    var n = keptCount();
    var p = readProgress().length;
    var opt = progressOptIn();
    var sh = shelfCache.length;
    if (!n && !p && !opt && !sh) {
      if (forgetTimer) { window.clearTimeout(forgetTimer); forgetTimer = null; }
      forgetConfirm = false;
      btn.textContent = FORGET_LABEL;
      btn.classList.remove('is-confirming');
      btn.disabled = true;
      return;
    }
    btn.disabled = false;
    if (!forgetConfirm) {
      btn.textContent = n ? ('Forget ' + count(n, 'saved place', 'saved places') + ' on this device') : 'Forget everything kept on this device';
      btn.classList.remove('is-confirming');
    }
  }
  function resetForgetConfirm() {
    if (forgetTimer) { window.clearTimeout(forgetTimer); forgetTimer = null; }
    forgetConfirm = false;
    syncForget();
    var said = $('forget-said');
    if (said && said.textContent && said.textContent.indexOf('Tap again to forget ') === 0) said.textContent = '';
  }

  function placeSummary(file, keptMap) {
    var keys = Object.keys(keptMap);
    if (!keys.length) return '';
    var fallback = 'Your place in this file is kept on this device. Start goes on from there.';
    if (keys.length > 1) return fallback;
    var parsed = null;
    try { parsed = JSON.parse(keptMap[keys[0]], function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { parsed = null; }
    if (!isObject(parsed)) return fallback;
    if (parsed.finishedAt || (isObject(parsed.check) && parsed.check.phase === 'done')) {
      return 'Finished \u2014 open to see or save results.';
    }
    var total = Array.isArray(parsed.items) && parsed.items.length > 0
      ? parsed.items.length
      : (file && file.about ? (file.about.items || file.about.pages || 0) : 0);
    var at = Number.isInteger(parsed.index) && parsed.index >= 0 ? parsed.index + 1 : 0;
    if (at > 0 && total > 0) {
      var shownAt = Math.min(total, at);
      var unit = file && file.kind === 'read' ? 'page ' : 'question ';
      return 'Saved at ' + unit + shownAt + ' of ' + total + '. Start goes on from there.';
    }
    return fallback;
  }
  function drawPlace() {
    var keptMap = current && current.bridged ? keptFor(current) : Object.create(null);
    var line = placeSummary(current, keptMap);
    setText('place-line', line);
    show('place-line', !!line);
    syncForget();
  }

  // ---------------------------------------------------------------------------
  // Running the file
  // ---------------------------------------------------------------------------
  // The data block goes in the head, before the file's own script runs. Every < in the JSON is written as its
  // escape (backslash, u003c), so the block can never be closed early.
  function withSnapshot(html, items) {
    var clean = String(html || '').replace(/<script\b[^>]*id="packet-store-snapshot"[^>]*>[\s\S]*?<\/script>/gi, '');
    var lt = new RegExp('<', 'g');
    var block = '<script type="application/json" id="packet-store-snapshot">' + JSON.stringify({ kind: STORE_KIND, items: items }).replace(lt, '\\' + 'u003c') + '</script>';
    var at = clean.search(/<\/head\s*>/i);
    return at >= 0 ? clean.slice(0, at) + block + clean.slice(at) : block + clean;
  }

  function setBackgroundInert(on) {
    var runEl = $('run');
    Array.prototype.forEach.call(doc.body.children, function (node) {
      if (!node || node === runEl || node.tagName === 'SCRIPT' || node.tagName === 'STYLE') return;
      if (on) {
        try { node.inert = true; } catch (_) {}
        node.setAttribute('inert', '');
        node.setAttribute('aria-hidden', 'true');
      } else {
        try { node.inert = false; } catch (_) {}
        node.removeAttribute('inert');
        node.removeAttribute('aria-hidden');
      }
    });
  }

  var CLOSE_ASK = 'This file is not finished yet. Tap again to close.';

  function resetCloseConfirm() {
    if (session && session.confirmTimer) {
      window.clearTimeout(session.confirmTimer);
      session.confirmTimer = null;
    }
    if (session) session.confirmClose = false;
    var btn = $('run-close');
    if (btn) {
      btn.textContent = 'Close';
      btn.classList.remove('is-confirming');
    }
    var said = $('run-said');
    if (said && said.textContent === CLOSE_ASK) said.textContent = '';
  }

  function requestClose() {
    if (!session) return;
    if (session.finished || session.confirmClose) { stop(false); return; }
    session.confirmClose = true;
    var btn = $('run-close');
    if (btn) {
      btn.textContent = 'Tap again to close';
      btn.classList.add('is-confirming');
    }
    note(CLOSE_ASK);
    session.confirmTimer = window.setTimeout(resetCloseConfirm, 12000);
  }

  function focusAfterStop() {
    var candidates = [$('start'), $('choose'), doc.getElementById('main')];
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (!el || typeof el.focus !== 'function' || !el.isConnected) continue;
      if (el.hidden) continue;
      if (typeof el.closest === 'function' && el.closest('[hidden]')) continue;
      try { el.focus(); return; } catch (_) {}
    }
  }

  function start() {
    if (!current || session) return;
    var frame = doc.createElement('iframe');
    frame.className = 'run-frame';
    frame.title = current.title;
    frame.setAttribute('sandbox', 'allow-scripts allow-downloads');
    frame.setAttribute('allow', 'autoplay; clipboard-write');
    session = { frame: frame, keys: Object.create(null), count: 0, lastSave: 0, file: null, warned: false, finished: false, confirmClose: false, confirmTimer: null, of: current };
    frame.srcdoc = current.bridged ? withSnapshot(current.html, keptFor(current)) : current.html;
    setText('run-title', current.title);
    setText('run-said', '');
    resetLiteTurnIn();
    show('run-again', false);
    show('run-share', false);
    if ($('run-share')) $('run-share').classList.remove('btn-primary');
    resetCloseConfirm();
    $('run-host').appendChild(frame);
    setBackgroundInert(true);
    show('run', true);
    doc.body.classList.add('is-running');
    try { window.history.pushState({ packetOpen: true }, ''); pushed = true; } catch (_) { pushed = false; }
    var closeBtn = $('run-close');
    if (closeBtn && typeof closeBtn.focus === 'function') {
      try { closeBtn.focus(); } catch (_) {}
    }
    frame.addEventListener('load', function () {
      if (session && session.frame === frame) {
        try { frame.focus(); } catch (_) {}
      }
    });
  }

  function stop(fromHistory) {
    if (!session) return;
    resetCloseConfirm();
    if ($('run-share')) $('run-share').classList.remove('btn-primary');
    session.frame.remove();
    session = null;
    show('run', false);
    setBackgroundInert(false);
    doc.body.classList.remove('is-running');
    if (pushed && !fromHistory) {
      pushed = false;
      pendingBack++;
      try { window.history.back(); } catch (_) { pendingBack = Math.max(0, pendingBack - 1); }
    }
    pushed = false;
    drawPlace();
    focusAfterStop();
  }

  function note(text) { setText('run-said', text); }
  // 2026-11-13: a download cannot be seen to finish (a browser may refuse it), so this says it is being saved, not that it was.
  function saving(name) { return 'Your browser is saving ' + name + '. If nothing appears, press Save it again.'; }

  // A change of place, from the file. Only a plain object, as JSON, under one of the file's own names.
  function keep(data) {
    var file = session.of, key = data.key, value = data.value;
    if (!ours(file, key) || !file.fingerprint) return;
    if (value !== null && (typeof value !== 'string' || value.length > MAX_VALUE)) return;
    var parsed = null;
    if (value !== null) {
      try { parsed = JSON.parse(value, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); if (!isObject(parsed)) return; } catch (_) { return; }
    }
    if (value === null) {
      session.finished = false;
    } else if (parsed && (parsed.finishedAt || (isObject(parsed.check) && parsed.check.phase === 'done'))) {
      session.finished = true;
      resetCloseConfirm();
    }
    var s = storage(), map = owners();
    if (map[key] && map[key] !== file.fingerprint) {
      // Another file keeps its place under this name: it is left as it is.
      if (s && s.getItem(key) !== null) return;
    }
    if (!session.keys[key]) { if (session.count >= MAX_KEYS) return; session.keys[key] = true; session.count++; }
    try {
      if (!s) throw new Error('no storage');
      if (value === null) { s.removeItem(key); delete map[key]; } else { s.setItem(key, value); map[key] = file.fingerprint; }
      keepOwners(map);
      syncForget();
    } catch (_) {
      if (!session.warned) { session.warned = true; note('This browser could not keep your place. Finish in one go.'); }
    }
  }

  var activeDownloadUrls = new Set();
  function revokeDownloadUrl(url) {
    if (!url) return;
    activeDownloadUrls.delete(url);
    try { URL.revokeObjectURL(url); } catch (_) {}
  }
  function revokeAllDownloadUrls() {
    activeDownloadUrls.forEach(function (url) { try { URL.revokeObjectURL(url); } catch (_) {} });
    activeDownloadUrls.clear();
  }
  function download(file) {
    revokeAllDownloadUrls();
    var url = URL.createObjectURL(new Blob([file.text], { type: file.type }));
    activeDownloadUrls.add(url);
    var a = doc.createElement('a');
    a.href = url;
    a.download = file.name;
    a.hidden = true;
    doc.body.appendChild(a);
    try {
      a.click();
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      window.setTimeout(function () { revokeDownloadUrl(url); }, 60000);
    }
  }
  function shareableFile(file) {
    if (!file || typeof window.File !== 'function' || !navigator || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return null;
    try {
      var sf = new window.File([file.text], file.name, { type: file.type });
      return navigator.canShare({ files: [sf] }) ? sf : null;
    } catch (_) { return null; }
  }
  function shareSaved() {
    if (!session || !session.file) return;
    var sf = shareableFile(session.file);
    if (!sf) return;
    try {
      var p = navigator.share({ files: [sf], title: session.file.name });
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (_) {}
  }
  // A results file, from the file: a plain name that ends .csv or .json, the type that goes with it, text only.
  function saveFor(data) {
    var name = data.name, ext = typeof name === 'string' ? (/\.(csv|json)$/.exec(name) || [])[1] : '';
    if (!ext || name.length > 160 || /[\\/:*?"<>|]/.test(name) || !Array.prototype.every.call(name, function (c) { return c.charCodeAt(0) >= 32; })) return;
    var typeOk = data.type === SAVE_TYPES[ext] || (ext === 'json' && data.type === 'application/json;charset=utf-8');
    if (!typeOk || typeof data.text !== 'string' || data.text.length > MAX_SAVE) return;
    var now = Date.now();
    if (now - session.lastSave < 800) return;
    session.lastSave = now;
    session.finished = true;
    resetCloseConfirm();
    session.file = { name: name, text: data.text, type: data.type };
    // Saved at once after a press in the file; otherwise only when the student presses Save it again.
    var pressed = !navigator.userActivation || navigator.userActivation.isActive;
    if (pressed) download(session.file);
    note(pressed ? saving(name) : 'Press Save it again to save ' + name + '.');
    show('run-again', true);
    var canShare = !!shareableFile(session.file);
    show('run-share', canShare);
    if ($('run-share')) $('run-share').classList.toggle('btn-primary', canShare);
    if (liteTurnInConfig) sendToLiteTurnIn(session.file);
  }

  var liteTurnInConfig = null;
  var liteBatch = null;
  function updateLiteTurnInBanner(msg, showRetry) {
    var banner = $('lite-turnin-banner');
    if (!banner) return;
    banner.hidden = !liteTurnInConfig;
    if (!liteTurnInConfig) return;
    setText('lite-turnin-text', msg);
    show('lite-turnin-retry', !!showRetry);
    show('run-retry-turnin', !!showRetry && !!session);
  }
  function resetLiteTurnIn() {
    liteBatch = null;
    if (!liteTurnInConfig) return;
    var room = liteTurnInConfig.code;
    updateLiteTurnInBanner('Live turn-in ready (Room ' + room + '). Finished results send automatically to this room. Keep your copy until your teacher confirms receipt.', false);
    if (session) note('Finished results send to Room ' + room + '.');
  }
  function initLiteTurnIn() {
    var lite = window.AlloPacketMailboxLiteTurnIn;
    if (!lite || typeof lite.parseStudentTurnInHash !== 'function') return;
    var parsed = lite.parseStudentTurnInHash(window.location && window.location.hash);
    if (!parsed) return;
    liteTurnInConfig = parsed;
    try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
    resetLiteTurnIn();
  }
  function sendToLiteTurnIn(file) {
    var lite = window.AlloPacketMailboxLiteTurnIn;
    if (!liteTurnInConfig || !lite || !file) return;
    if (!liteBatch) liteBatch = { config: liteTurnInConfig, pending: [], sending: false, last: null };
    var batch = liteBatch;
    var same = function (entry) { return entry && entry.file.name === file.name && entry.file.text === file.text; };
    if (same(batch.last)) {
      note('Already sent to Room ' + batch.config.code + '. Keep your copy.');
      return;
    }
    if (!batch.pending.some(same)) {
      // Keep a bounded in-memory queue, including a stable ID across retries.
      if (file.text.length > 88 * 1024 || batch.pending.length >= 10) {
        var msg = 'This file could not be queued for live turn-in. Save it on this device and give your teacher the copy.';
        updateLiteTurnInBanner(msg, !batch.sending && batch.pending.length > 0);
        note(msg);
        return;
      }
      batch.pending.push({ file: file, id: '' });
    }
    flushLiteTurnIn(batch);
  }

  async function flushLiteTurnIn(batch) {
    if (!batch || batch.sending || !batch.pending.length || batch !== liteBatch) return;
    var lite = window.AlloPacketMailboxLiteTurnIn;
    var cfg = batch.config;
    var status = function (msg, retry) {
      if (batch !== liteBatch) return;
      updateLiteTurnInBanner(msg, retry);
      if (session) note(msg);
    };
    batch.sending = true;
    status('Sending results to Room ' + cfg.code + '…', false);
    var failed = [];
    var problem = '';
    while (batch.pending.length && batch === liteBatch) {
      var entry = batch.pending[0];
      try {
        if (!entry.id) entry.id = lite.generateSubmissionId();
        var receipt = await lite.sendStudentResult({
          endpoint: cfg.endpoint, code: cfg.code, roomKey: cfg.roomKey,
          submissionId: entry.id, file: entry.file
        });
        if (!receipt || !receipt.ok) throw new Error('The room did not confirm this return.');
        batch.last = entry;
      } catch (err) {
        failed.push(entry);
        problem = (err && err.message) || 'Could not send the file right now.';
      }
      batch.pending.shift();
    }
    batch.pending = failed;
    batch.sending = false;
    if (failed.length) {
      status(problem + ' ' + failed.length + ' still to send. Retry or give your teacher the saved file.', true);
    } else {
      status('Sent to Room ' + cfg.code + '. Keep your copy until your teacher confirms receipt.', false);
    }
  }

  window.addEventListener('message', function (event) {
    if (!session || event.source !== session.frame.contentWindow || event.origin !== 'null') return;
    var data = event.data;
    if (!isObject(data)) return;
    if (data.kind === STORE_KIND) keep(data);
    else if (data.kind === SAVE_KIND) saveFor(data);
    else if (data.kind === PROGRESS_KIND) recordProgressFromFrame(data);
  });

  // ---------------------------------------------------------------------------
  // Change this file: the maker that made it opens it (Open a file I made)
  // ---------------------------------------------------------------------------
  function change(openScript) {
    if (!current) return;
    var wantScript = openScript === true;
    var maker = MAKERS[current.kind];
    var link = $('change-link');
    link.setAttribute('href', maker.href);
    link.textContent = 'Open ' + maker.name;
    var tell = function (line) { setText('change-line', line); show('change-note', true); $('change-note').focus(); };
    if (!maker.reopens) {
      tell(maker.name + ' cannot open a saved file yet. To change this one, make it again there.');
      return;
    }
    var reopenHref = '';
    if ((current.kind === 'math_secondary' || current.kind === 'math_placement') && window.AlloPacketReopen) {
      try {
        var rFn = current.kind === 'math_secondary' ? window.AlloPacketReopen.readMathSecondary : window.AlloPacketReopen.readMathPlacement;
        if (typeof rFn === 'function') {
          var rRes = rFn(current.bytes, { verify: verify });
          if (rRes && rRes.ok && rRes.makerHref) reopenHref = rRes.makerHref;
        }
      } catch (_) {}
    }
    if (!handoff) {
      if (reopenHref) {
        window.location.href = reopenHref;
        return;
      }
      tell('Open ' + maker.name + ', then press Open a file I made there and choose this file.');
      return;
    }
    var payload = { name: current.name, bytes: current.bytes };
    if (wantScript) payload.openScript = true;
    handoff.put(payload).then(function () {
      window.location.href = reopenHref || (maker.href + handoff.HASH);
    }, function () {
      if (reopenHref) {
        window.location.href = reopenHref;
        return;
      }
      tell('This browser could not hand the file over. Open ' + maker.name + ', then press Open a file I made there and choose this file.');
    });
  }

  // ---------------------------------------------------------------------------
  // Wiring
  // ---------------------------------------------------------------------------
  function wire() {
    $('choose').addEventListener('click', function () { $('file').click(); });
    $('file').addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      choose(file);
    });
    $('another').addEventListener('click', function () { $('file').click(); });
    $('start').addEventListener('click', start);
    $('change').addEventListener('click', function () { change(false); });
    if ($('open-teacher-script')) {
      $('open-teacher-script').addEventListener('click', function () { change(true); });
    }
    if ($('add-playlist')) {
      $('add-playlist').addEventListener('click', function () {
        if (!current || !current.bytes || !handoff || typeof handoff.sendToPlaylist !== 'function') return;
        $('add-playlist').disabled = true;
        handoff.sendToPlaylist({ name: current.name || 'packet.html', bytes: current.bytes }).catch(function (err) {
          $('add-playlist').disabled = false;
          setText('shelf-said', (err && err.message) || 'Could not send this file to Unit Playlists.');
        });
      });
    }
    var foundTeacher = $('found-teacher');
    if (foundTeacher && handoff && typeof handoff.redirect === 'function' && !$('send-to-drive')) {
      var driveBtn = doc.createElement('button');
      driveBtn.type = 'button';
      driveBtn.id = 'send-to-drive';
      driveBtn.className = 'btn btn-text btn-small';
      driveBtn.textContent = 'Send to Google Drive';
      driveBtn.addEventListener('click', function () {
        if (!current || !current.bytes) return;
        driveBtn.disabled = true;
        handoff.redirect({ name: current.name || 'packet.html', bytes: current.bytes }, 'packets-drive.html', '#deliver-file').catch(function (err) {
          driveBtn.disabled = false;
          setText('shelf-said', (err && err.message) || 'Could not hand this file to Send to Google Drive.');
        });
      });
      var inspectLink = $('inspect-link');
      if (inspectLink && inspectLink.parentNode === foundTeacher) foundTeacher.insertBefore(driveBtn, inspectLink);
      else foundTeacher.appendChild(driveBtn);
    }
    if (typeof window.showDirectoryPicker === 'function') {
      var chooseBtn = $('choose');
      if (chooseBtn && chooseBtn.parentElement && !$('choose-folder')) {
        var folderBtn = doc.createElement('button');
        folderBtn.type = 'button';
        folderBtn.id = 'choose-folder';
        folderBtn.className = 'btn';
        folderBtn.textContent = 'Open a folder';
        folderBtn.addEventListener('click', function () {
          var dirP;
          try { dirP = window.showDirectoryPicker({ mode: 'read' }); }
          catch (_) { say('Could not open that folder. Use Choose a file instead.'); return; }
          Promise.resolve(dirP).then(async function (dir) {
            var foundFiles = [];
            var walk = async function (handle, depth) {
              if (!handle || depth > 3 || foundFiles.length >= 80) return;
              var iter = typeof handle.values === 'function' ? handle.values() : (typeof handle.entries === 'function' ? handle.entries() : null);
              if (!iter) return;
              for await (var entry of iter) {
                if (foundFiles.length >= 80) break;
                var item = Array.isArray(entry) ? entry[1] : entry;
                if (!item || !item.name || item.name.charAt(0) === '.') continue;
                if (item.kind === 'file' && /\.html?$/i.test(item.name)) {
                  try { foundFiles.push(await item.getFile()); } catch (_) {}
                } else if (item.kind === 'directory' && depth < 3) {
                  try { await walk(item, depth + 1); } catch (_) {}
                }
              }
            };
            await walk(dir, 0);
            var packets = [];
            for (var i = 0; i < foundFiles.length; i++) {
              try {
                var f = foundFiles[i];
                if (!f || Number(f.size) > 60 * 1024 * 1024) continue;
                var buf = await readBytes(f);
                var parts = verify.readParts(buf);
                if (!parts || !parts.ok) continue;
                var info = describe(parts);
                packets.push({ file: f, name: f.name, title: (info && info.title) || f.name, label: (info && info.label) || 'Practice file' });
              } catch (_) {}
            }
            var sec = $('folder-section');
            if (!sec) {
              sec = doc.createElement('section');
              sec.id = 'folder-section';
              sec.className = 'open-shelf';
              sec.setAttribute('aria-labelledby', 'folder-title');
              var h2 = doc.createElement('h2');
              h2.id = 'folder-title';
              h2.textContent = 'Folder files';
              sec.appendChild(h2);
              var metaP = doc.createElement('p');
              metaP.id = 'folder-meta';
              metaP.className = 'hint';
              sec.appendChild(metaP);
              var ul = doc.createElement('ul');
              ul.id = 'folder-list';
              ul.className = 'shelf-list';
              sec.appendChild(ul);
              var pickSec = $('pick');
              if (pickSec && pickSec.parentNode) pickSec.parentNode.insertBefore(sec, pickSec.nextSibling);
            }
            var listEl = $('folder-list');
            listEl.replaceChildren();
            if (!packets.length) {
              sec.hidden = true;
              say('No practice files were found in that folder.');
              return;
            }
            setText('folder-meta', count(packets.length, 'practice file', 'practice files') + ' ready from this folder.');
            packets.forEach(function (pkt) {
              var li = doc.createElement('li');
              li.className = 'shelf-item';
              var infoBox = doc.createElement('div');
              infoBox.className = 'shelf-info';
              var titleEl = doc.createElement('strong');
              titleEl.textContent = pkt.title;
              infoBox.appendChild(titleEl);
              var subEl = doc.createElement('span');
              subEl.className = 'hint';
              subEl.textContent = ' ' + pkt.label;
              infoBox.appendChild(subEl);
              li.appendChild(infoBox);
              var openItemBtn = doc.createElement('button');
              openItemBtn.type = 'button';
              openItemBtn.className = 'btn btn-small';
              openItemBtn.textContent = 'Open';
              openItemBtn.setAttribute('aria-label', 'Open ' + pkt.title);
              openItemBtn.addEventListener('click', function () { choose(pkt.file); });
              li.appendChild(openItemBtn);
              listEl.appendChild(li);
            });
            sec.hidden = false;
            say('Found ' + count(packets.length, 'practice file', 'practice files') + ' in that folder.');
          }, function (err) {
            if (err && err.name === 'AbortError') return;
            say('Could not open that folder. Use Choose a file instead.');
          });
        });
        chooseBtn.parentElement.appendChild(doc.createTextNode(' '));
        chooseBtn.parentElement.appendChild(folderBtn);
      }
    }
    if ($('keep-on-device')) {
      $('keep-on-device').addEventListener('click', function () {
        if (!current || !current.fingerprint) return;
        var exists = shelfCache.some(function (r) { return r.fingerprint === current.fingerprint; });
        if (exists) {
          removeShelf(current.fingerprint).then(function () {
            setText('shelf-said', 'Removed from this device.');
            drawShelf();
          }, function () { setText('shelf-said', 'Could not update files on this device.'); });
        } else {
          putShelf({
            fingerprint: current.fingerprint,
            name: current.name,
            title: current.title,
            kind: current.kind,
            bytes: current.bytes,
            size: current.bytes ? current.bytes.byteLength : 0,
            savedAt: Date.now(),
          }).then(function () {
            setText('shelf-said', 'Kept on this device in Files on this device.');
            drawShelf();
          }, function (err) {
            setText('shelf-said', (err && err.message) || 'Could not keep this file on this device.');
          });
        }
      });
    }
    if ($('progress-opt-in')) {
      $('progress-opt-in').addEventListener('change', function () {
        setProgressOptIn(this.checked);
        drawProgress();
        syncForget();
        if (this.checked) {
          requestStoragePersist();
          setText('progress-said', 'Score summaries will be kept in this browser on this device only.');
        } else {
          if ($('progress-persist-note')) $('progress-persist-note').hidden = true;
          setText('progress-said', 'New score summaries will not be kept.');
        }
      });
    }
    if ($('save-progress')) $('save-progress').addEventListener('click', saveProgressFile);
    if ($('load-progress')) $('load-progress').addEventListener('click', function () { if ($('progress-file')) $('progress-file').click(); });
    if ($('progress-file')) {
      $('progress-file').addEventListener('change', function () {
        var f = this.files && this.files[0];
        this.value = '';
        loadProgressFile(f);
      });
    }
    $('run-close').addEventListener('click', requestClose);
    $('run-again').addEventListener('click', function () { if (session && session.file) { download(session.file); note(saving(session.file.name)); } });
    if ($('run-share')) $('run-share').addEventListener('click', shareSaved);
    $('problem-link').addEventListener('click', function (event) {
      if (!pendingProblemFile || !handoff || typeof handoff.redirect !== 'function') return;
      event.preventDefault();
      var target = pendingProblemFile;
      handoff.redirect(target.file, target.href, target.hash).catch(function () { window.location.href = target.href; });
    });
    doc.addEventListener('keydown', function (event) {
      if (!session || !event || event.key !== 'Escape' || event.repeat || event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
      if (doc.activeElement !== session.frame) {
        event.preventDefault();
        requestClose();
      }
    });
    window.addEventListener('popstate', function () {
      if (pendingBack > 0) { pendingBack--; return; }
      if (session) stop(true);
    });
    function syncOfflineNetBanner() {
      var banner = $('offline-net-banner');
      if (!banner) return;
      banner.hidden = !(typeof navigator !== 'undefined' && navigator.onLine === false);
    }
    syncOfflineNetBanner();
    window.addEventListener('offline', syncOfflineNetBanner);
    window.addEventListener('online', syncOfflineNetBanner);
    // 2026-12-28: Opt-in offline launcher Service Worker (unified packets-offline-sw.js; recognizes legacy packets-open-sw.js).
    // Never registered automatically; user chooses Save / Remove explicitly.
    var offlineRow = $('offline-launcher-row');
    var offlineBtn = $('offline-launcher-btn');
    var swApi = typeof navigator !== 'undefined' && navigator.serviceWorker ? navigator.serviceWorker : null;
    var swSupported = !!(swApi && typeof swApi.register === 'function' && typeof swApi.getRegistration === 'function'
      && window.location && /^https?:$/.test(window.location.protocol));
    var OPEN_SHELL_NAMES = ['packets-open.html', 'packets-open.css', 'packets-open.js', 'packets-page.js', 'packets.css', 'packets-mark.svg', 'packets_studio_helpers.js', 'packets_verify_core.js', 'packets_handoff.js'];
    function swScriptMatches(worker) {
      var u = String((worker && worker.scriptURL) || '');
      return u.indexOf('packets-offline-sw.js') >= 0 || u.indexOf('packets-open-sw.js') >= 0;
    }
    function countCachedOpenShell() {
      if (!window.caches || typeof window.caches.open !== 'function') return Promise.resolve(0);
      var names = ['alloflow-packets-offline-v1', 'alloflow-packets-open-shell-v4', 'alloflow-packets-open-shell-v1'];
      return Promise.all(names.map(function (cname) {
        return window.caches.open(cname).then(function (cache) { return cache.keys(); }).then(function (keys) {
          if (!Array.isArray(keys)) return 0;
          var hits = 0;
          for (var i = 0; i < keys.length; i++) {
            var u = String((keys[i] && keys[i].url) || '');
            for (var j = 0; j < OPEN_SHELL_NAMES.length; j++) {
              if (u.slice(-OPEN_SHELL_NAMES[j].length) === OPEN_SHELL_NAMES[j]) { hits++; break; }
            }
          }
          return hits;
        }).catch(function () { return 0; });
      })).then(function (counts) {
        return Math.max.apply(null, counts);
      }, function () { return 0; });
    }
    function requestOpenPackCache(reg) {
      var target = (reg && (reg.active || reg.waiting || reg.installing)) || (swApi && swApi.controller);
      if (target && typeof target.postMessage === 'function') {
        try { target.postMessage({ type: 'CACHE_PACK', pack: 'open' }); } catch (_) {}
      }
      if (swApi && swApi.ready && typeof swApi.ready.then === 'function') {
        swApi.ready.then(function (readyReg) {
          if (readyReg && readyReg.active && typeof readyReg.active.postMessage === 'function') {
            try { readyReg.active.postMessage({ type: 'CACHE_PACK', pack: 'open' }); } catch (_) {}
          }
        }).catch(function () {});
      }
    }
    function refreshOfflineCacheReadout() {
      if (!offlineBtn || offlineBtn.getAttribute('data-offline-ready') !== '1') return;
      countCachedOpenShell().then(function (n) {
        if (!offlineBtn || offlineBtn.getAttribute('data-offline-ready') !== '1') return;
        if (n > 0) {
          setText('offline-launcher-said', 'Ready offline on this browser (' + count(n, 'launcher file', 'launcher files') + ' cached \u2014 works without Wi-Fi; never caches student files).');
        }
      }, function () {});
    }
    function syncOfflineLauncher(reg) {
      if (!offlineRow || !offlineBtn) return;
      var active = !!(reg && (swScriptMatches(reg.active) || swScriptMatches(reg.installing) || swScriptMatches(reg.waiting)));
      offlineBtn.setAttribute('data-offline-ready', active ? '1' : '0');
      offlineBtn.textContent = active ? 'Remove offline launcher' : 'Save this launcher for offline use';
      setText('offline-launcher-said', active
        ? 'Ready offline on this browser (caches only this launcher page, never student files).'
        : 'Optional for iPads and tablets: keeps only this launcher page ready when Wi-Fi is off.');
      if (active) {
        refreshOfflineCacheReadout();
        var pending = reg && (reg.installing || reg.waiting);
        if (pending && typeof pending.addEventListener === 'function') {
          pending.addEventListener('statechange', function () {
            if (pending.state === 'installed' || pending.state === 'activated') {
              requestOpenPackCache(reg);
              refreshOfflineCacheReadout();
            }
          });
        }
      }
    }
    if (swSupported && offlineRow && offlineBtn) {
      offlineRow.hidden = false;
      swApi.getRegistration('./').then(function (reg) {
        if (reg && String(((reg.active || reg.waiting || reg.installing) && (reg.active || reg.waiting || reg.installing).scriptURL) || '').indexOf('packets-offline-sw.js') >= 0) {
          return countCachedOpenShell().then(function (n) { syncOfflineLauncher(n > 0 ? reg : null); });
        }
        syncOfflineLauncher(reg);
      }, function () { syncOfflineLauncher(null); });
      offlineBtn.addEventListener('click', function () {
        offlineBtn.disabled = true;
        var isReady = offlineBtn.getAttribute('data-offline-ready') === '1';
        if (isReady) {
          swApi.getRegistration('./').then(function (reg) {
            if (reg && reg.active) { try { reg.active.postMessage({ type: 'CLEAR_OPEN_CACHE' }); } catch (_) {} }
            var url = String(((reg && reg.active && reg.active.scriptURL) || ''));
            if (reg && url.indexOf('packets-open-sw.js') >= 0) return reg.unregister();
            return false;
          }).then(function () {
            if (window.caches && typeof window.caches.delete === 'function') {
              return Promise.all([
                window.caches.delete('alloflow-packets-open-shell-v4').catch(function () {}),
                window.caches.delete('alloflow-packets-open-shell-v1').catch(function () {})
              ]);
            }
          }).then(function () {
            offlineBtn.disabled = false;
            syncOfflineLauncher(null);
            setText('offline-launcher-said', 'Removed the offline launcher from this browser.');
          }, function () {
            offlineBtn.disabled = false;
            setText('offline-launcher-said', 'Could not remove the offline launcher.');
          });
        } else {
          setText('offline-launcher-said', 'Saving this launcher for offline use\u2026');
          swApi.register('packets-offline-sw.js', { scope: './' }).then(function (reg) {
            requestOpenPackCache(reg);
            offlineBtn.disabled = false;
            syncOfflineLauncher(reg);
          }, function () {
            offlineBtn.disabled = false;
            setText('offline-launcher-said', 'Offline launcher is unavailable in this browser.');
          });
        }
      });
    }
    $('forget').addEventListener('click', function () {
      if (session) return;
      var n = keptCount();
      var p = readProgress().length;
      var opt = progressOptIn();
      var sh = shelfCache.length;
      if (!n && !p && !opt && !sh) {
        resetForgetConfirm();
        setText('forget-said', 'This browser keeps no places for this page.');
        return;
      }
      if (!forgetConfirm) {
        forgetConfirm = true;
        var ask = n ? ('Tap again to forget ' + count(n, 'saved place', 'saved places')) : 'Tap again to forget everything kept';
        var btn = $('forget');
        if (btn) {
          btn.textContent = ask;
          btn.classList.add('is-confirming');
        }
        setText('forget-said', ask + ' on this device.');
        forgetTimer = window.setTimeout(resetForgetConfirm, 4000);
        return;
      }
      resetForgetConfirm();
      setText('forget-said', forgetAll() ? 'Done. No places are kept on this device now.' : 'This browser keeps no places for this page.');
      syncForget();
      if (current) drawPlace();
    });
    // A file dropped anywhere on the page.
    var main = $('main');
    var isFiles = function (event) { var types = event.dataTransfer && event.dataTransfer.types; return !!types && Array.prototype.indexOf.call(types, 'Files') >= 0; };
    var dragDepth = 0;
    main.addEventListener('dragenter', function (event) {
      if (!isFiles(event)) return;
      event.preventDefault();
      if (session) return;
      dragDepth++;
      show('drop-over', true);
    });
    main.addEventListener('dragover', function (event) {
      if (!isFiles(event)) return;
      event.preventDefault();
      if (session) return;
      try { event.dataTransfer.dropEffect = 'copy'; } catch (_) {}
      show('drop-over', true);
    });
    main.addEventListener('dragleave', function () {
      dragDepth = Math.max(0, dragDepth - 1);
      if (!dragDepth) show('drop-over', false);
    });
    main.addEventListener('drop', function (event) {
      dragDepth = 0;
      show('drop-over', false);
      if (!isFiles(event)) return;
      event.preventDefault();
      if (session) return;
      choose(event.dataTransfer.files && event.dataTransfer.files[0]);
    });
  }

  function begin() {
    verify = window.AlloPacketVerify;
    var store = window.AlloPacketHandoff;
    handoff = store && typeof store.put === 'function' ? store : null;
    if (!verify || typeof verify.readParts !== 'function' || typeof TextDecoder !== 'function' || !('srcdoc' in doc.createElement('iframe'))) {
      problem('This browser cannot open a file on this page. Open the file in Chrome, Edge or Safari on a computer.');
      $('choose').disabled = true;
      return;
    }
    wire();
    initLiteTurnIn();
    ['lite-turnin-retry', 'run-retry-turnin'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('click', function () {
        if (liteBatch && !liteBatch.sending) flushLiteTurnIn(liteBatch);
      });
    });
    window.addEventListener('hashchange', initLiteTurnIn);
    syncForget();
    drawProgress();
    drawShelf();
    if (handoff && typeof handoff.take === 'function' && window.location && window.location.hash === (handoff.HASH || '#open-file')) {
      try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_) {}
      handoff.take().then(function (waiting) {
        if (!waiting || !waiting.bytes) return;
        choose({
          name: waiting.name || 'practice-file.html',
          size: waiting.bytes.byteLength,
          arrayBuffer: function () { return Promise.resolve(waiting.bytes); },
        });
      }, function () {});
    }
    window.addEventListener('pagehide', revokeAllDownloadUrls);
  }
  begin();
})();
