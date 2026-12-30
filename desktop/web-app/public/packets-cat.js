// Controller for packets-cat.html (Adaptive Word Reading Check / CAT).
// Loads ONE static mixed-level audio pool BEFORE Start; zero network requests occur during student testing.
// Runs without AI. No accounts. Pure DOM construction only.
(function () {
  'use strict';

  var api = window.AlloPacketCat;
  var POOL_INDEX_URL = 'packets_cat_pools/index.json';
  function studioHelpers() { return window.AlloPacketStudioHelpers || null; }
  function safeJsonParse(raw, opts) {
    var h = studioHelpers();
    if (h && typeof h.safeJsonParse === 'function') return h.safeJsonParse(raw, opts);
    var fb = opts && Object.prototype.hasOwnProperty.call(opts, 'fallback') ? opts.fallback : null;
    var throwErr = !!(opts && opts.throwOnError);
    try {
      var text = String(raw == null ? '' : raw);
      if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
      return JSON.parse(text, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (e) { if (throwErr) throw e; return fb; }
  }
  function isFileWithinLimit(f, maxBytes) {
    var h = studioHelpers();
    if (h && typeof h.isFileWithinLimit === 'function') return h.isFileWithinLimit(f, maxBytes);
    return !!(f && typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= maxBytes);
  }
  function copyTextSafe(text, onOk, onFail) {
    var h = studioHelpers();
    if (h && typeof h.copyTextSafe === 'function') {
      h.copyTextSafe(text, document, window, { onOk: onOk, onFail: onFail });
      return;
    }
    var runFb = function () {
      var ok = false;
      try {
        if (document.body && typeof document.execCommand === 'function') {
          var prev = document.activeElement;
          var ta = document.createElement('textarea');
          ta.value = String(text == null ? '' : text);
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.top = '0'; ta.style.left = '-9999px'; ta.style.opacity = '0';
          document.body.appendChild(ta);
          try { if (typeof ta.focus === 'function') ta.focus(); ta.select(); ok = !!document.execCommand('copy'); }
          finally { if (ta.parentNode) ta.parentNode.removeChild(ta); if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} } }
        }
      } catch (_) { ok = false; }
      if (ok) { if (typeof onOk === 'function') onOk(); } else if (typeof onFail === 'function') onFail();
    };
    try {
      if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
        window.navigator.clipboard.writeText(String(text == null ? '' : text)).then(function () { if (typeof onOk === 'function') onOk(); }, runFb);
        return;
      }
    } catch (_) {}
    runFb();
  }
  var $ = function (id) { return (typeof document !== 'undefined' && document) ? document.getElementById(id) : null; };
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  };

  // Same code-name list as every other Packets maker (AlloPacketHandoff.CODENAME_ADJECTIVES / CODENAME_ANIMALS).
  var ADJ = ['Alpine', 'Arctic', 'Bold', 'Brave', 'Bright', 'Calm', 'Clever', 'Cool', 'Cosmic', 'Daring', 'Eager', 'Epic', 'Fair', 'Fast', 'Fierce', 'Gentle', 'Grand', 'Happy', 'Heroic', 'Hyper', 'Jolly', 'Kind', 'Lively', 'Lucky', 'Magic', 'Mighty', 'Neon', 'Noble', 'Proud', 'Quick', 'Rapid', 'Royal', 'Silent', 'Smart', 'Solar', 'Sonic', 'Steady', 'Super', 'Swift', 'Tough', 'Turbo', 'Unique', 'Vivid', 'Wild', 'Wise', 'Zealous'];
  var ANI = ['Badger', 'Bear', 'Beaver', 'Bison', 'Cat', 'Cobra', 'Cougar', 'Crane', 'Crow', 'Deer', 'Dingo', 'Dolphin', 'Dragon', 'Eagle', 'Elk', 'Falcon', 'Ferret', 'Fox', 'Gecko', 'Goat', 'Hawk', 'Heron', 'Horse', 'Husky', 'Ibex', 'Jaguar', 'Koala', 'Lemur', 'Leopard', 'Lion', 'Lizard', 'Lynx', 'Moose', 'Otter', 'Owl', 'Panda', 'Panther', 'Parrot', 'Penguin', 'Puma', 'Rabbit', 'Raven', 'Ray', 'Rhino', 'Seal', 'Shark', 'Sloth', 'Snake', 'Spider', 'Swan', 'Tiger', 'Turtle', 'Viper', 'Wolf'];

  var poolIndex = null;
  var loadedPool = null;
  var poolCache = Object.create(null);
  var engine = null;
  var inWarmup = false;
  var warmupObj = null;
  var startedAt = 0;
  var itemStartedAt = 0;
  var timerId = null;
  var timerRunning = false;
  var timerAccumMs = 0;
  var timerRunFrom = 0;
  var timerUsed = false;
  var currentMode = 'student';
  var lastFiles = null;
  var lastSummary = null;
  var activeAudio = null;
  var CAT_PREFS_KEY = 'alloflow_cat_prefs_v1';
  var CAT_CVD_KEY = 'alloflow_cat_cvd_v1';
  var cvdPalette = false;
  var slowAudio = false;
  var slowAudioUsed = false;
  var replays = 0;
  var audioFailures = 0;
  var warmupResult = 'none';
  // 2026-11-29 pilot logging, per word: replays, slower audio on, when it was shown, and when its first playing ended.
  var itemReplays = 0;
  var itemSlowAudio = false;
  var itemShownAt = 0;
  var firstEndAt = 0;
  var audioPlaying = false;
  var audioWatchdog = null;
  // 2026-11-30: the recorded instruction lines (packets_check_directions.js; api.createInstructionPlayer), student mode only.
  // introDue: the main line plays when the check starts, before the first word.
  var INS = null;
  var introDue = false;
  var loadSeq = 0;
  var autoQr = null;
  var biOn = true;
  var playGen = 0;
  var failGen = -1;
  // Student mode: run once when the first playing of the current word ends (the clock for that word starts then).
  var endHook = null;
  // 2026-11-29: results live only in this tab until they are saved, so warn before they are dropped.
  var resultsSaved = true;
  var leaveArmed = false;
  var restartLabel = '';
  // 2026-11-29: in student mode, ending a check early takes a second press by an adult.
  var STOP_NOTE = 'Ending early keeps only the answers so far. An adult presses Stop again to end.';
  var STOP_DISARM_MS = 6000;
  var STOP_DOUBLE_TAP_MS = 700;
  var stopArmed = false;
  var stopArmedAt = 0;
  var stopArmTimer = null;
  var stopLabel = '';
  // 2026-12-09: plain wording (owner): a pool is shown to the teacher as a word set ("Pool 3" -> "Set 3"); ids and data keep "pool".
  function setName(label) { return String(label == null ? '' : label).replace(/^Pool(?= \d)/, 'Set'); }

  function selectedHomeLang() {
    return ($('cat-lang') && $('cat-lang').value) || '';
  }

  function currentBiPack() {
    return typeof api.bilingualPack === 'function' ? api.bilingualPack(selectedHomeLang()) : null;
  }

  function readCatPrefs() {
    try {
      var ls = window.localStorage;
      if (!ls || typeof ls.getItem !== 'function') return null;
      var raw = ls.getItem(CAT_PREFS_KEY);
      if (!raw) return null;
      var parsed = safeJsonParse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function ensureSrStatus() {
    var node = $('cat-sr-status');
    if (!node && typeof document !== 'undefined' && document.body) {
      node = document.createElement('div');
      node.id = 'cat-sr-status';
      node.className = 'sr-only';
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
      document.body.appendChild(node);
    }
    return node;
  }

  function announce(msg) {
    var text = msg == null ? '' : String(msg);
    var sr = ensureSrStatus();
    if (sr) sr.textContent = text;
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
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }

  function applyCvdPalette(on) {
    cvdPalette = !!on;
    if (typeof document !== 'undefined' && document.documentElement) {
      if (cvdPalette) document.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else document.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('cat-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }

  function readCatCvdPref() {
    try {
      var ls = window.localStorage;
      return !!(ls && typeof ls.getItem === 'function' && ls.getItem(CAT_CVD_KEY) === '1');
    } catch (_) {
      return false;
    }
  }

  function writeCatCvdPref(on) {
    try {
      var ls = window.localStorage;
      if (!ls) return;
      if (on && typeof ls.setItem === 'function') ls.setItem(CAT_CVD_KEY, '1');
      else if (!on && typeof ls.removeItem === 'function') ls.removeItem(CAT_CVD_KEY);
    } catch (_) {}
  }

  function toggleCvdPalette() {
    applyCvdPalette(!cvdPalette);
    writeCatCvdPref(cvdPalette);
    announce(cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function mountCvdPaletteToggle() {
    if ($('cat-cvd-toggle') || typeof document === 'undefined') return $('cat-cvd-toggle');
    var anchor = ($('cat-begin') && $('cat-begin').parentNode) || $('cat-setup');
    if (!anchor) return null;
    var btn = el('button', 'btn btn-small', cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'cat-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    anchor.appendChild(btn);
    applyCvdPalette(cvdPalette);
    return btn;
  }

  function writeCatPrefs() {
    try {
      var ls = window.localStorage;
      if (!ls || typeof ls.setItem !== 'function') return;
      ls.setItem(CAT_PREFS_KEY, JSON.stringify({ slowAudio: !!slowAudio }));
    } catch (_) {}
  }

  function clearCatPrefs() {
    try {
      var ls = window.localStorage;
      if (ls && typeof ls.removeItem === 'function') ls.removeItem(CAT_PREFS_KEY);
    } catch (_) {}
  }

  function syncSlowUi() {
    if ($('cat-slow')) $('cat-slow').setAttribute('aria-pressed', slowAudio ? 'true' : 'false');
  }

  function renderSetupBiPreview(pack) {
    var sel = $('cat-lang');
    var host = sel && sel.parentNode;
    if (!host) return;
    var box = $('cat-bi-preview');
    if (!box) {
      box = document.createElement('div');
      box.id = 'cat-bi-preview';
      box.className = 'bi-preview';
      box.setAttribute('data-bi-preview', '1');
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', 'Preview of home-language directions');
      host.appendChild(box);
    }
    box.textContent = '';
    if (!pack) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    var bar = document.createElement('div');
    bar.className = 'bi-preview-bar';
    var head = document.createElement('p');
    head.className = 'bi-preview-head';
    head.textContent = 'Offline directions students will see';
    bar.appendChild(head);
    var copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-text btn-small bi-copy-btn';
    copyBtn.setAttribute('data-copy-bi-note', '1');
    copyBtn.textContent = 'Copy family note';
    var copyPayload = [pack.name ? (pack.name + ' (' + pack.nativeName + ')') : pack.nativeName, pack.runNote || '', pack.doneNote || ''].filter(Boolean).join('\n');
    copyBtn.addEventListener('click', function () {
      var done = function () {
        copyBtn.textContent = 'Copied';
        window.setTimeout(function () { copyBtn.textContent = 'Copy family note'; }, 2000);
      };
      copyTextSafe(copyPayload, done);
    });
    bar.appendChild(copyBtn);
    box.appendChild(bar);
    var item = document.createElement('div');
    item.className = 'bi-preview-item';
    item.setAttribute('lang', pack.code);
    item.setAttribute('dir', pack.dir || 'ltr');
    item.setAttribute('data-bi-preview-lang', pack.code);
    var titleRow = document.createElement('div');
    titleRow.className = 'bi-preview-title';
    var strong = document.createElement('strong');
    strong.textContent = (pack.name ? (pack.name + ' (' + pack.nativeName + ')') : pack.nativeName);
    titleRow.appendChild(strong);
    if (pack.dir === 'rtl') {
      var badge = document.createElement('span');
      badge.className = 'bi-preview-rtl';
      badge.setAttribute('dir', 'ltr');
      badge.textContent = 'RTL';
      titleRow.appendChild(badge);
    }
    item.appendChild(titleRow);
    var body = document.createElement('p');
    body.className = 'bi-preview-copy';
    body.textContent = pack.runNote || '';
    item.appendChild(body);
    box.appendChild(item);
  }

  function syncBiUi() {
    var pack = currentBiPack();
    renderSetupBiPreview(pack);
    var toggle = $('cat-bi-toggle');
    var runNote = $('cat-bi-run');
    var doneNote = $('cat-bi-done');
    if (!pack) {
      if (toggle) toggle.hidden = true;
      if (runNote) { runNote.hidden = true; runNote.textContent = ''; }
      if (doneNote) { doneNote.hidden = true; doneNote.textContent = ''; }
      return;
    }
    if (toggle) {
      toggle.hidden = false;
      toggle.setAttribute('aria-pressed', biOn ? 'true' : 'false');
      toggle.textContent = biOn ? (pack.nativeName + ' (' + pack.engOnly + ')') : pack.nativeName;
    }
    if (runNote) {
      runNote.hidden = !biOn;
      runNote.dir = pack.dir;
      runNote.lang = pack.code;
      runNote.textContent = inWarmup ? pack.warmNote : pack.runNote;
    }
    if (doneNote) {
      doneNote.hidden = !biOn;
      doneNote.dir = pack.dir;
      doneNote.lang = pack.code;
      doneNote.textContent = pack.doneNote;
    }
  }

  function renderSummaryQr() {
    var wrap = $('cat-qr-wrap');
    if (!wrap) return;
    var pubKey = autoQr && autoQr.isOn() ? autoQr.getPublicKey() : '';
    var fp = autoQr && autoQr.isOn() ? autoQr.getFingerprint() : '';
    var qrCrypto = window.AlloPacketQrCrypto;
    if (!pubKey || !qrCrypto || !lastFiles || !lastFiles.json) {
      wrap.hidden = true;
      return;
    }
    try {
      var sealed = qrCrypto.sealResult(lastFiles.json, pubKey);
      var host = $('cat-qr-img');
      if (host) {
        host.textContent = '';
        host.appendChild(qrCrypto.qrImgEl(document, sealed.code, 'Sealed results QR code for teacher'));
      }
      if ($('cat-qr-head')) $('cat-qr-head').textContent = 'Show this QR code to your teacher (key ' + fp + ')';
      if ($('cat-qr-note')) $('cat-qr-note').textContent = 'Scan it on Collect by sealed QR and type your QR password. Any computer or iPad works, and nothing is sent over the internet.';
      wrap.hidden = false;
    } catch (_) {
      wrap.hidden = true;
    }
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function poolFileName(cleanId) {
    var fileName = cleanId + '.json';
    if (poolIndex && Array.isArray(poolIndex.pools)) {
      for (var i = 0; i < poolIndex.pools.length; i++) {
        if (poolIndex.pools[i].id === cleanId && poolIndex.pools[i].file) {
          fileName = poolIndex.pools[i].file;
          break;
        }
      }
    }
    return /^[a-z0-9][a-z0-9_-]*\.json$/i.test(fileName) ? fileName : '';
  }

  var userChosePool = false;

  function fetchBounded(url, ms) {
    if (typeof window.fetch !== 'function') return Promise.reject(new Error('fetch unavailable'));
    var limit = ms || 15000;
    var ctrl = typeof window.AbortController === 'function' ? new window.AbortController() : null;
    var timer = 0;
    return new Promise(function (resolve, reject) {
      if (typeof window.setTimeout === 'function') {
        timer = window.setTimeout(function () {
          if (ctrl) { try { ctrl.abort(); } catch (_) {} }
          reject(new Error('Request timed out'));
        }, limit);
      }
      var clearT = function () { if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; } };
      Promise.resolve().then(function () {
        return ctrl ? window.fetch(url, { signal: ctrl.signal }) : window.fetch(url);
      }).then(function (resp) {
        clearT();
        resolve(resp);
      }, function (err) {
        clearT();
        reject(err);
      });
    });
  }

  function fetchPoolSilent(poolId) {
    var cleanId = String(poolId || 'pool-01').replace(/[^a-z0-9_-]/gi, '') || 'pool-01';
    if (poolCache[cleanId]) return Promise.resolve(poolCache[cleanId]);
    if (typeof window.fetch !== 'function') return Promise.resolve(null);
    var fileName = poolFileName(cleanId);
    if (!fileName) return Promise.resolve(null);
    return fetchBounded('packets_cat_pools/' + fileName, 15000).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.json();
    }).then(function (data) {
      if (!data || data.format !== 'alloflow-cat-pool/1' || !Array.isArray(data.items) || !data.items.length) {
        throw new Error('Unexpected pool format');
      }
      poolCache[cleanId] = data;
      return data;
    }).catch(function () { return null; });
  }

  function focusNoScroll(node) {
    if (!node || typeof node.focus !== 'function') return;
    try { node.focus({ preventScroll: true }); } catch (_) { try { node.focus(); } catch (_) {} }
  }

  function fillCodeNames() {
    var aSel = $('cat-adj'), bSel = $('cat-animal');
    if (!aSel || !bSel) return;
    aSel.textContent = '';
    bSel.textContent = '';
    var oA = el('option', '', 'Pick first word'); oA.value = ''; aSel.appendChild(oA);
    var oB = el('option', '', 'Pick second word'); oB.value = ''; bSel.appendChild(oB);
    ADJ.forEach(function (w) { var o = el('option', '', w); o.value = w; aSel.appendChild(o); });
    ANI.forEach(function (w) { var o = el('option', '', w); o.value = w; bSel.appendChild(o); });
  }

  function selectedCodeName() {
    var a = ($('cat-adj') && $('cat-adj').value) || '';
    var b = ($('cat-animal') && $('cat-animal').value) || '';
    return (a && b) ? (a + ' ' + b) : '';
  }

  // True while a check is running, or while finished results have not been saved yet.
  function hasUnsavedWork() {
    if (!engine) return false;
    return !lastFiles || !resultsSaved;
  }

  function disarmLeave() {
    leaveArmed = false;
    var btn = $('cat-restart');
    if (btn && restartLabel) btn.textContent = restartLabel;
  }

  function markSaved() {
    resultsSaved = true;
    disarmLeave();
  }

  function armStop() {
    stopArmed = true;
    stopArmedAt = Date.now();
    var btn = $('cat-stop');
    if (btn) btn.textContent = 'Adult: press again to end';
    var note = $('cat-run-note');
    if (note) { note.hidden = false; note.textContent = STOP_NOTE; }
    if (stopArmTimer) window.clearTimeout(stopArmTimer);
    stopArmTimer = window.setTimeout(disarmStop, STOP_DISARM_MS);
  }

  function disarmStop() {
    stopArmed = false;
    if (stopArmTimer) { window.clearTimeout(stopArmTimer); stopArmTimer = null; }
    var btn = $('cat-stop');
    if (btn && stopLabel) btn.textContent = stopLabel;
    var note = $('cat-run-note');
    if (note && note.textContent === STOP_NOTE) { note.hidden = true; note.textContent = ''; }
  }

  // 2026-11-29: clear the code name between students, so the next student's results
  // can never be saved under the last student's name.
  function clearCodeName() {
    if ($('cat-adj')) $('cat-adj').value = '';
    if ($('cat-animal')) $('cat-animal').value = '';
  }

  function clearAudioWatchdog() {
    if (audioWatchdog !== null) {
      try { window.clearTimeout(audioWatchdog); } catch (_) {}
      audioWatchdog = null;
    }
  }

  function stopAudio() {
    clearAudioWatchdog();
    if (INS) INS.stop();
    if (activeAudio) {
      try { activeAudio.onended = activeAudio.onerror = activeAudio.onloadedmetadata = null; activeAudio.pause(); } catch (_) {}
    }
  }

  function applyAudioRate(a) {
    if (!a) return;
    var rate = slowAudio ? 0.75 : 1;
    try {
      if ('preservesPitch' in a) a.preservesPitch = true;
      else if ('mozPreservesPitch' in a) a.mozPreservesPitch = true;
      else if ('webkitPreservesPitch' in a) a.webkitPreservesPitch = true;
    } catch (_) {}
    try { a.defaultPlaybackRate = rate; a.playbackRate = rate; } catch (_) {}
  }

  // Said on screen when a recording does not play, so nobody is left with four words and no prompt.
  function soundNote(on) {
    var n = $('cat-sound-note');
    if (!n) return;
    var bp = currentBiPack();
    n.hidden = !on;
    n.textContent = on ? ((biOn && bp && bp.noSound) ? (api.NO_SOUND_TEXT + ' (' + bp.noSound + ')') : api.NO_SOUND_TEXT) : '';
  }

  // One count and one note for each word that did not play. A clip cut off by the next word is not a failure.
  function clipFailed(gen, err) {
    if (gen !== playGen || failGen === gen) return;
    if (err && err.name === 'AbortError') return;
    failGen = gen;
    audioFailures++;
    soundNote(true);
    if (!isSrQuiet() && INS && currentMode === 'student') INS.play(['nosound']);
  }

  function isSrQuiet() {
    try {
      if (window.AlloPacketUdl && typeof window.AlloPacketUdl.isScreenReaderQuiet === 'function' && window.AlloPacketUdl.isScreenReaderQuiet()) return true;
      var de = document.documentElement;
      if (de && de.dataset && (de.dataset.udlSrQuiet === '1' || de.dataset.alloSrQuiet === '1')) return true;
    } catch (_) {}
    return false;
  }

  function playWord(uri) {
    if (introDue && INS) { introDue = false; INS.play(['main'], function () { playClip(uri); }); return; }
    playClip(uri);
  }

  function sharedAudio() {
    if (!activeAudio) activeAudio = new Audio();
    return activeAudio;
  }

  function playClip(uri) {
    stopAudio();
    audioPlaying = false;
    if (currentMode === 'adult') {
      if (timerId) { window.clearInterval(timerId); timerId = null; }
      timerRunning = false;
      timerAccumMs = 0;
      timerRunFrom = 0;
    }
    var gen = ++playGen;
    soundNote(false);
    if (!uri) { clipFailed(gen); renderTimerDisplay(); return; }
    if (currentMode === 'adult') {
      endHook = function () {
        if (!firstEndAt) { firstEndAt = Date.now(); itemStartedAt = firstEndAt; }
        beginTimer(true);
      };
    }
    try {
      // Reuse ONE audio element so iPhone/iPad Safari stays unlocked across sequential words.
      if (!activeAudio) activeAudio = new Audio();
      var finishEnded = function () {
        if (gen !== playGen) return;
        clearAudioWatchdog();
        audioPlaying = false;
        if (!endHook) { renderTimerDisplay(); return; }
        var hook = endHook;
        endHook = null;
        hook();
      };
      var armAudioWatchdog = function () {
        clearAudioWatchdog();
        if (gen !== playGen || !audioPlaying || typeof window.setTimeout !== 'function') return;
        var rate = slowAudio ? 0.75 : 1;
        var dur = (typeof activeAudio.duration === 'number' && isFinite(activeAudio.duration) && activeAudio.duration > 0) ? activeAudio.duration : 4;
        var AUDIO_WATCHDOG_MAX_MS = 20000;
        var ms = Math.max(4500, Math.min(AUDIO_WATCHDOG_MAX_MS, Math.ceil((dur / rate) * 1000) + 1800));
        audioWatchdog = window.setTimeout(function () {
          audioWatchdog = null;
          if (gen === playGen && audioPlaying) {
            try { activeAudio.pause(); } catch (_) {}
            finishEnded();
          }
        }, ms);
      };
      activeAudio.onerror = function () { clearAudioWatchdog(); if (gen === playGen) { audioPlaying = false; renderTimerDisplay(); } clipFailed(gen); };
      activeAudio.onended = finishEnded;
      activeAudio.onloadedmetadata = function () { if (gen === playGen && audioPlaying) armAudioWatchdog(); };
      activeAudio.src = uri;
      applyAudioRate(activeAudio);
      if (slowAudio) itemSlowAudio = true;
      audioPlaying = true;
      renderTimerDisplay();
      var p = activeAudio.play();
      if (p && typeof p.catch === 'function') p.catch(function (e) { clearAudioWatchdog(); if (gen === playGen && !(e && e.name === 'AbortError')) { audioPlaying = false; renderTimerDisplay(); } clipFailed(gen, e); });
      if (gen === playGen && audioPlaying) armAudioWatchdog();
    } catch (_) { clearAudioWatchdog(); audioPlaying = false; renderTimerDisplay(); clipFailed(gen); }
  }

  // Time from the end of the first playing of this word (the same moment the student-mode clock restarts, see
  // endHook): 0 while that first playing is still going, null if no playing of this word finished (adult-led, or
  // the audio failed). The engine's quick rule (api.isQuick) reads it.
  function msAfterAudio() {
    if (firstEndAt) return Math.max(0, Date.now() - firstEndAt);
    return audioPlaying ? 0 : null;
  }

  function withItemLog(entry) {
    entry.replays = itemReplays;
    entry.slowAudio = itemSlowAudio;
    entry.msAfterAudio = msAfterAudio();
    entry.shownAt = itemShownAt;
    return entry;
  }

  function currentTimerMs() {
    if (timerRunning) return timerAccumMs + Math.max(0, Date.now() - timerRunFrom);
    return timerAccumMs;
  }

  function renderTimerDisplay() {
    var out = $('cat-timer');
    var toggleBtn = $('cat-timer-toggle');
    var resetBtn = $('cat-timer-reset');
    var shortcutsBox = $('cat-shortcuts');
    var isAdult = currentMode === 'adult' && !inWarmup;
    if (out) out.hidden = !isAdult;
    if (toggleBtn) toggleBtn.hidden = !isAdult;
    if (resetBtn) resetBtn.hidden = !isAdult;
    if (shortcutsBox) shortcutsBox.hidden = !isAdult;
    if (!isAdult) return;
    var s = currentTimerMs() / 1000;
    if (out) {
      if (timerRunning) {
        out.textContent = s.toFixed(1) + ' s' + (s >= 2.5 ? ' (2.5+ s)' : '');
        out.setAttribute('data-timer-state', s >= 2.5 ? 'slow' : 'running');
        out.setAttribute('data-cvd-cue', s >= 2.5 ? 'slow' : 'running');
      } else if (audioPlaying) {
        out.textContent = '0.0 s \u00b7 Listening\u2026';
        out.setAttribute('data-timer-state', 'listening');
        out.setAttribute('data-cvd-cue', 'listening');
      } else if (timerAccumMs > 0) {
        out.textContent = s.toFixed(1) + ' s' + (s >= 2.5 ? ' (2.5+ s)' : '') + ' \u00b7 Paused';
        out.setAttribute('data-timer-state', s >= 2.5 ? 'slow' : 'paused');
        out.setAttribute('data-cvd-cue', s >= 2.5 ? 'slow' : 'paused');
      } else {
        out.textContent = '0.0 s \u00b7 Ready';
        out.setAttribute('data-timer-state', 'ready');
        out.setAttribute('data-cvd-cue', 'ready');
      }
    }
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', timerRunning ? 'true' : 'false');
      toggleBtn.textContent = timerRunning ? 'Stop timer (T)' : (timerAccumMs > 0 ? 'Resume timer (T)' : 'Start timer (T)');
    }
  }

  function stopTimer() {
    if (timerId) { window.clearInterval(timerId); timerId = null; }
    if (timerRunning) {
      timerAccumMs += Math.max(0, Date.now() - timerRunFrom);
      timerRunning = false;
      timerRunFrom = 0;
    }
    renderTimerDisplay();
  }

  function beginTimer(resetFirst) {
    if (currentMode !== 'adult' || inWarmup) return;
    if (timerId) { window.clearInterval(timerId); timerId = null; }
    if (resetFirst) timerAccumMs = 0;
    timerRunFrom = Date.now();
    timerRunning = true;
    timerUsed = true;
    if (resetFirst || !itemStartedAt) itemStartedAt = timerRunFrom;
    renderTimerDisplay();
    timerId = window.setInterval(renderTimerDisplay, 100);
  }

  function startTimer() {
    if (timerId) { window.clearInterval(timerId); timerId = null; }
    timerRunning = false;
    timerAccumMs = 0;
    timerRunFrom = 0;
    timerUsed = false;
    itemStartedAt = Date.now();
    itemShownAt = itemStartedAt;
    firstEndAt = 0;
    itemReplays = 0;
    itemSlowAudio = slowAudio;
    renderTimerDisplay();
  }

  function recordedAdultMs() {
    return timerUsed ? currentTimerMs() : Math.max(0, Date.now() - itemStartedAt);
  }

  function showScreen(id) {
    var activeNode = null;
    ['cat-setup', 'cat-run', 'cat-done'].forEach(function (k) {
      var node = $(k);
      if (node) {
        node.hidden = (k !== id);
        if (k === id) activeNode = node;
      }
    });
    if (activeNode) scrollIntoViewRespectingMotion(activeNode, { block: 'start' });
  }

  function setPoolReady(pool, noteText) {
    partialPool = null;
    loadedPool = pool;
    if (typeof document === 'undefined' || !document) return;
    var ok = !!(pool && Array.isArray(pool.items) && pool.items.length >= 16);
    if ($('cat-begin')) $('cat-begin').disabled = !ok;
    if ($('cat-save-offline')) $('cat-save-offline').disabled = !ok;
    if ($('cat-pool-status')) {
      $('cat-pool-status').textContent = noteText || (ok
        ? ('Word set loaded (' + setName(pool.label || pool.poolId) + ', ' + pool.items.length + ' words across 8 skills, spoken by a computer voice) — zero network requests during the check.')
        : 'Could not load that audio pool.');
    }
    syncBiUi();
    syncReadinessBar();
  }

  function loadPoolById(poolId) {
    var cleanId = String(poolId || 'pool-01').replace(/[^a-z0-9_-]/gi, '') || 'pool-01';
    var seq = ++loadSeq;
    if (poolCache[cleanId]) {
      setPoolReady(poolCache[cleanId]);
      return Promise.resolve(poolCache[cleanId]);
    }
    setPoolReady(null, 'Loading ' + cleanId + ' audio pool before Start…');
    var fileName = cleanId + '.json';
    if (poolIndex && Array.isArray(poolIndex.pools)) {
      for (var i = 0; i < poolIndex.pools.length; i++) {
        if (poolIndex.pools[i].id === cleanId && poolIndex.pools[i].file) {
          fileName = poolIndex.pools[i].file;
          break;
        }
      }
    }
    if (!/^[a-z0-9][a-z0-9_-]*\.json$/i.test(fileName)) {
      setPoolReady(null, 'Invalid pool file name.');
      return Promise.resolve(null);
    }
    return fetchBounded('packets_cat_pools/' + fileName, 15000).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.json();
    }).then(function (data) {
      if (seq !== loadSeq) return null;
      if (!data || data.format !== 'alloflow-cat-pool/1' || !Array.isArray(data.items) || !data.items.length) {
        throw new Error('Unexpected pool format');
      }
      poolCache[cleanId] = data;
      setPoolReady(data);
      return data;
    }).catch(function () {
      if (seq !== loadSeq) return null;
      setPoolReady(null, 'Could not fetch ' + fileName + '. Check your connection or press Use a local pool JSON.');
      return null;
    });
  }

  function loadPoolIndex() {
    if (typeof window.fetch !== 'function') {
      setPoolReady(null, 'Use a local pool JSON to load the words offline.');
      return;
    }
    fetchBounded(POOL_INDEX_URL, 15000).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.json();
    }).then(function (idx) {
      if (!idx || idx.format !== 'alloflow-cat-pool-index/1' || !Array.isArray(idx.pools)) return;
      poolIndex = idx;
      var sel = $('cat-pool');
      if (sel) {
        var cur = sel.value || 'pool-01';
        sel.textContent = '';
        idx.pools.forEach(function (p) {
          var kb = p.bytes ? Math.round(p.bytes / 1024) : 0;
          var opt = el('option', '', setName(p.label) + ' (' + p.words + ' words' + (kb ? ', ' + kb + ' KB' : '') + ')');
          opt.value = p.id;
          sel.appendChild(opt);
        });
        sel.value = cur;
      }
    }).catch(function () {}).then(function () {
      if (userChosePool || loadedPool) return;
      var target = ($('cat-pool') && $('cat-pool').value) || 'pool-01';
      loadPoolById(target);
    });
  }

  function renderItem() {
    if (!engine) return;
    disarmStop();
    syncBiUi();
    endHook = null;
    var prompt = $('cat-prompt-text');
    var note = $('cat-run-note');
    var adultRow = $('cat-adult-controls');
    var studentBox = $('cat-student-choices');
    var skipWarm = $('cat-skip-warm');

    if (inWarmup && warmupObj) {
      $('cat-run-head').textContent = 'Audio check (practice — not scored)';
      $('cat-run-meta').textContent = 'Make sure you can hear the word, then pick the matching spelling.';
      prompt.textContent = 'Listen and choose the matching word';
      if (note) { note.hidden = true; note.textContent = ''; }
      adultRow.hidden = true;
      studentBox.hidden = false;
      if (skipWarm) skipWarm.hidden = false;
      studentBox.textContent = '';
      warmupObj.choices.forEach(function (choice, idx) {
        var btn = el('button', 'btn sc-choice-btn', choice);
        btn.type = 'button';
        btn.setAttribute('data-cat-choice', String(idx + 1));
        btn.addEventListener('click', function () {
          if (choice === warmupObj.item.word) {
            inWarmup = false;
            warmupResult = 'passed';
            if (skipWarm) skipWarm.hidden = true;
            if (note) { note.hidden = true; note.textContent = ''; }
            startedAt = Date.now();
            renderItem();
          } else {
            if (note) {
              var bp = currentBiPack();
              note.hidden = false;
              note.textContent = (biOn && bp) ? ('Listen again and tap the word you hear. (' + bp.retryNote + ')') : 'Listen again and tap the word you hear.';
            }
            if (!isSrQuiet()) {
              if (INS && INS.has('retry')) INS.play(['retry'], function () { playClip(warmupObj.item.audio); });
              else playClip(warmupObj.item.audio);
            }
          }
        });
        studentBox.appendChild(btn);
      });
      if (!isSrQuiet()) playWord(warmupObj.item.audio);
      return;
    }

    if (skipWarm) skipWarm.hidden = true;
    if (note) { note.hidden = true; note.textContent = ''; }
    var cur = engine.currentItem();
    if (!cur) { renderSummary(); return; }
    $('cat-run-head').textContent = 'Word ' + cur.itemNumber + ' of up to ' + cur.maxItems;
    $('cat-run-meta').textContent = currentMode === 'adult'
      ? ('Step ' + cur.tier + ' — ' + cur.tierInfo.name + ' · Ask the student to read this word aloud.')
      : 'Listen to the word and pick the matching spelling.';
    if ($('cat-run-meta')) $('cat-run-meta').setAttribute('data-cvd-cue', 'tier-' + cur.tier);

    if ($('cat-undo')) $('cat-undo').hidden = !(currentMode === 'adult' && cur.itemNumber > 1);
    if (currentMode === 'adult') {
      prompt.textContent = cur.item.word;
      adultRow.hidden = false;
      studentBox.hidden = true;
    } else {
      prompt.textContent = 'Listen and choose the matching word';
      adultRow.hidden = true;
      studentBox.hidden = false;
      studentBox.textContent = '';
      var correctSlot = cur.choices.indexOf(cur.item.word) + 1;
      cur.choices.forEach(function (choice, idx) {
        var btn = el('button', 'btn sc-choice-btn', choice);
        btn.type = 'button';
        btn.setAttribute('data-cat-choice', String(idx + 1));
        btn.addEventListener('click', function () {
          var elapsed = Date.now() - itemStartedAt;
          engine.record(withItemLog({
            correct: choice === cur.item.word,
            response: choice,
            ms: elapsed,
            choicePositions: cur.choices,
            correctSlot: correctSlot,
          }));
          renderItem();
          // The answer buttons were rebuilt: put the focus on the screen heading ("Word 4 of up to 18").
          if ($('cat-run') && !$('cat-run').hidden) focusNoScroll($('cat-run-head'));
        });
        studentBox.appendChild(btn);
      });
      if (!isSrQuiet()) playWord(cur.item.audio);
    }
    startTimer();
    // The time on a word is counted from the end of its first playing, so hearing it does not count against "quick".
    endHook = currentMode === 'student' ? function () { itemStartedAt = Date.now(); firstEndAt = itemStartedAt; } : null;
  }

  function statusLabel(st) {
    if (st === 'solid') return 'Solid and quick';
    if (st === 'accurate_slow') return 'Accurate, building speed';
    if (st === 'too_few') return 'Too few items (< 3)';
    return 'Teach next';
  }

  function renderSummary() {
    stopTimer();
    stopAudio();
    soundNote(false);
    var sum = engine.summary();
    lastSummary = sum;
    var codeName = selectedCodeName() || 'Student';
    resultsSaved = false;
    disarmLeave();
    lastFiles = api.buildResultsFiles(sum, {
      codeName: codeName,
      durationMs: Math.max(1000, Date.now() - startedAt),
      startedAtMs: startedAt,
      replays: replays,
      slowAudioUsed: slowAudioUsed,
      audioFailures: audioFailures,
      warmupResult: warmupResult,
      homeLanguageOn: !!(currentBiPack() && biOn),
    });

    showScreen('cat-done');
    if ($('cat-done-said')) $('cat-done-said').textContent = '';
    var hideTeacher = currentMode === 'student';
    if ($('cat-done-title')) $('cat-done-title').textContent = hideTeacher ? 'All done!' : 'Check summary';
    if ($('cat-student-done-msg')) $('cat-student-done-msg').hidden = !hideTeacher;
    if ($('cat-teacher-summary')) $('cat-teacher-summary').open = !hideTeacher;
    ['cat-open-results', 'cat-download-docx', 'cat-copy-summary', 'cat-print-summary', 'cat-make-practice', 'cat-open-script', 'cat-teach-sounds', 'cat-open-chain', 'cat-open-spelling', 'cat-download-sound-wall'].forEach(function (id) {
      if ($(id)) $(id).hidden = hideTeacher;
    });
    $('cat-done-lead').textContent = codeName + ' · ' + sum.poolLabel + ' · ' + sum.totalRight + ' of ' + sum.itemsGiven + ' right (' + sum.totalAutomatic + ' quick) · ' + api.tierLine(sum) + '.';
    if ($('cat-done-note')) $('cat-done-note').textContent = api.tierNote(sum);

    var list = $('cat-tiers-summary');
    list.textContent = '';
    var CAT_STATUS_CUES = {
      solid: { sym: '\u2713', cue: 'solid' },
      automatic: { sym: '\u2713', cue: 'solid' },
      accurate_slow: { sym: '\u25D0', cue: 'building-speed' },
      too_few: { sym: '\u25CB', cue: 'too-few' },
      teach_next: { sym: '\u25B2', cue: 'teach-next' },
    };
    sum.tiersChecked.forEach(function (row) {
      var cueInfo = CAT_STATUS_CUES[row.status] || CAT_STATUS_CUES.teach_next;
      var card = el('div', 'sc-level-row sc-status-' + row.status);
      card.setAttribute('data-cat-tier-cue', cueInfo.cue);
      card.setAttribute('data-cvd-cue', cueInfo.cue);
      card.appendChild(el('strong', '', 'Step ' + row.tier + ': ' + row.info.name));
      var badge = el('span', 'sc-badge');
      badge.setAttribute('data-cvd-cue', cueInfo.cue);
      var cueSpan = el('span', 'sc-cue', cueInfo.sym + ' ');
      cueSpan.setAttribute('aria-hidden', 'true');
      badge.appendChild(cueSpan);
      badge.appendChild(document.createTextNode(statusLabel(row.status)));
      card.appendChild(badge);
      card.appendChild(el('span', 'hint', row.right + '/' + row.given + ' right · ' + row.automatic + ' quick'));
      list.appendChild(card);
    });

    var nextBox = $('cat-next-box');
    nextBox.textContent = '';
    var link = $('cat-make-practice');
    var scriptLink = $('cat-open-script');
    var teachLink = $('cat-teach-sounds');
    var rawCatL1 = String(selectedHomeLang() || '').trim().toLowerCase();
    var catL1Param = /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(rawCatL1) ? ('&l1=' + encodeURIComponent(rawCatL1)) : '';
    var missedRehearseWords = [];
    if (Array.isArray(sum.missedWords)) {
      var seenMissed = Object.create(null);
      sum.missedWords.forEach(function (w) {
        var clean = String(w || '').trim();
        var low = clean.toLowerCase();
        if (!clean || !/^[A-Za-z][A-Za-z'-]{0,23}$/.test(clean) || seenMissed[low] || missedRehearseWords.length >= 20) return;
        seenMissed[low] = true;
        missedRehearseWords.push(clean);
      });
    }
    var rehearsePrefix = missedRehearseWords.length ? ('rehearse=' + encodeURIComponent(missedRehearseWords.join(',')) + '&') : '';
    var CAT_DI_CUES = {
      1: 'I do: Point under each letter, stretch the short vowel smoothly, and blend the word. We do: Sound and blend together. You do: Student reads CVC words solo.',
      2: 'I do: Underline the two-letter digraph as one sound (sh, ch, th, ck). We do: Say one sound for the digraph and blend together. You do: Student reads digraph words solo.',
      3: 'I do: Tap both consonant sounds in the blend without dropping the second sound. We do: Blend all four or five sounds together. You do: Student reads blend words solo.',
      4: 'I do: Point to the final silent e and show how it makes the vowel say its name. We do: Contrast CVC vs. silent-e pairs together. You do: Student reads silent-e words solo.',
      5: 'I do: Box the vowel team or r-controlled pair as one vowel sound. We do: Say the vowel team sound and blend together. You do: Student reads target words solo.',
      6: 'I do: Spotlight the diphthong, soft c/g, or silent-letter spelling explicitly. We do: Decode two examples together. You do: Student reads mixed words solo.',
      7: 'I do: Mark the vowel spots, scoop each syllable clearly, and blend the parts. We do: Scoop and read two-syllable words together. You do: Student decodes syllable by syllable.',
      8: 'I do: Peel off the prefix or suffix, read the base word, then blend the whole word. We do: Break and blend two multisyllabic words together. You do: Student decodes solo.',
    };
    var catStudentParam = codeName ? ('&student=' + encodeURIComponent(codeName)) : '';
    var catPathLangParam = catL1Param ? ('&lang=' + encodeURIComponent(rawCatL1)) : '';
    var catTargetStep = sum.teachNext
      ? Math.max(3, Math.min(10, Number((sum.teachNext.info && sum.teachNext.info.tier) || 1) + 2))
      : 11;
    var catPathZenHref = 'packets-pathway.html#from=cat&step=' + catTargetStep + catStudentParam + '&zen=1' + catPathLangParam;
    var catPathTeacherHref = 'packets-pathway.html#from=cat&step=' + catTargetStep + catStudentParam + '&zen=0' + catPathLangParam;
    if (sum.teachNext) {
      var info = sum.teachNext.info;
      nextBox.appendChild(el('h3', '', 'Suggested next step: Step ' + info.tier + ' — ' + info.name));
      var missedNote = sum.missedWords.length ? (' Missed words: ' + sum.missedWords.slice(0, 8).join(', ') + '.') : '';
      nextBox.appendChild(el('p', '', info.description + ' Recommended phonics and sound activities: ' + info.activityNames.join(', ') + '.' + missedNote));
      var catCue = CAT_DI_CUES[info.tier] || '';
      if (catCue) {
        var catCueP = el('p', 'hint', 'Direct Instruction routine (I do, we do, you do): ' + catCue);
        catCueP.setAttribute('data-cat-di-cue', '1');
        nextBox.appendChild(catCueP);
      }
      if (link) link.href = 'packets-make.html#' + rehearsePrefix + 'activities=' + encodeURIComponent(info.activities.join(',')) + ';from=cat' + catL1Param;
      if (scriptLink) scriptLink.href = 'packets-make.html#' + rehearsePrefix + 'activities=' + encodeURIComponent(info.activities.join(',')) + catL1Param + '&script=1';
      if (teachLink) teachLink.href = 'packets-make.html#' + rehearsePrefix + 'activities=' + encodeURIComponent(info.activities.join(',')) + catL1Param + (missedRehearseWords.length ? '&teach=words' : '&teach=1');
      var catPathWrap = el('p', 'actions');
      var catPathLink = el('a', 'btn btn-small', 'Continue in Guided Reading Pathway (Step ' + catTargetStep + ' \u00b7 Student Focus)');
      catPathLink.id = 'cat-pathway-link';
      catPathLink.setAttribute('data-cat-guided-pathway', '1');
      catPathLink.href = catPathZenHref;
      catPathWrap.appendChild(catPathLink);
      if (!hideTeacher) {
        var catPathTeacher = el('a', 'btn btn-small', 'Open Pathway Teacher View (Step ' + catTargetStep + ')');
        catPathTeacher.setAttribute('data-cat-guided-pathway-teacher', '1');
        catPathTeacher.href = catPathTeacherHref;
        catPathWrap.appendChild(catPathTeacher);
      }
      nextBox.appendChild(catPathWrap);
    } else {
      nextBox.appendChild(el('h3', '', 'All checked decoding steps were solid and quick'));
      nextBox.appendChild(el('p', '', 'No lower decoding pattern was missed in this check. Continue into PowerUp Bridge I (Step 11) in the Guided Reading Pathway, or run vocabulary, multisyllabic reading, or Maze reading practice.'));
      var catBridgeWrap = el('p', 'actions');
      var catBridgeLink = el('a', 'btn btn-small', 'Continue in Guided Reading Pathway \u2014 Step 11 (PowerUp Bridge I \u00b7 Student Focus)');
      catBridgeLink.id = 'cat-pathway-link';
      catBridgeLink.setAttribute('data-cat-guided-pathway', '1');
      catBridgeLink.setAttribute('data-cat-powerup-bridge', '1');
      catBridgeLink.href = catPathZenHref;
      catBridgeWrap.appendChild(catBridgeLink);
      if (!hideTeacher) {
        var catBridgeTeacher = el('a', 'btn btn-small', 'Open Pathway Teacher View (Step 11)');
        catBridgeTeacher.setAttribute('data-cat-guided-pathway-teacher', '1');
        catBridgeTeacher.href = catPathTeacherHref;
        catBridgeWrap.appendChild(catBridgeTeacher);
      }
      nextBox.appendChild(catBridgeWrap);
      if (!hideTeacher) {
        var catAdvLearnerHash = codeName ? ('#learners=' + encodeURIComponent(codeName)) : '';
        var advWrap = el('p', 'actions');
        var vocabLink = el('a', 'btn btn-small', 'Open Vocabulary Teacher script');
        vocabLink.setAttribute('data-cat-vocab-script', '1');
        vocabLink.href = missedRehearseWords.length
          ? ('packets-vocab.html#rehearse=' + encodeURIComponent(missedRehearseWords.slice(0, 12).join(',')) + '&script=1')
          : 'packets-vocab.html#practice-mode&script=1';
        advWrap.appendChild(vocabLink);
        var mazeLink = el('a', 'btn btn-small', 'Open Maze Reading Teacher script');
        mazeLink.setAttribute('data-cat-maze-script', '1');
        mazeLink.href = 'packets-maze.html#practice-mode&script=1';
        advWrap.appendChild(mazeLink);
        var fluencyLive = el('a', 'btn btn-small', 'Teach fluency live');
        fluencyLive.setAttribute('data-cat-fluency-live', '1');
        fluencyLive.href = 'packets-fluency-teach.html' + catAdvLearnerHash;
        fluencyLive.target = '_blank';
        fluencyLive.rel = 'noopener';
        advWrap.appendChild(fluencyLive);
        nextBox.appendChild(advWrap);
      }
      if (link) link.href = (rehearsePrefix || catL1Param) ? ('packets-make.html#' + rehearsePrefix + (catL1Param ? catL1Param.slice(1) : '')).replace(/&$/, '') : 'packets-make.html';
      if (scriptLink) scriptLink.href = 'packets-make.html#' + rehearsePrefix + 'script=1' + catL1Param;
      if (teachLink) teachLink.href = 'packets-make.html#' + rehearsePrefix + (missedRehearseWords.length ? 'teach=words' : 'teach=1') + catL1Param;
    }
    var catDoneAnchor = $('cat-make-practice') || $('cat-restart');
    if (catDoneAnchor && catDoneAnchor.parentNode) {
      var catDonePath = $('cat-done-pathway');
      if (!catDonePath) {
        catDonePath = el('a', 'btn', 'Continue in Guided Reading Pathway');
        catDonePath.id = 'cat-done-pathway';
        catDonePath.setAttribute('data-cat-continue-pathway', '1');
        catDoneAnchor.parentNode.insertBefore(catDonePath, catDoneAnchor);
      }
      catDonePath.href = catPathZenHref;
      catDonePath.textContent = hideTeacher
        ? 'Continue in Guided Reading Pathway'
        : (sum.teachNext
          ? ('Continue in Guided Reading Pathway (Step ' + catTargetStep + ')')
          : 'Continue in Guided Reading Pathway (Step 11 \u00b7 PowerUp Bridge I)');
    }
    if (!hideTeacher && missedRehearseWords.length) {
      var catMissedLearnerTail = codeName ? ('&learners=' + encodeURIComponent(codeName)) : '';
      var catMissedSlice = missedRehearseWords.slice(0, 12);
      var wcWrap = el('p', 'actions');
      var wcBtn = el('a', 'btn btn-small', 'Word-Card DI drill (missed words)');
      wcBtn.setAttribute('data-cat-word-cards-script', '1');
      wcBtn.href = 'packets-present-export.html#words=' + encodeURIComponent(catMissedSlice.join(',')) + '&script=1';
      wcWrap.appendChild(wcBtn);
      var catSpLive = el('a', 'btn btn-small', 'Teach spelling live');
      catSpLive.setAttribute('data-cat-spelling-live', '1');
      catSpLive.href = 'packets-spelling-teach.html#words=' + encodeURIComponent(catMissedSlice.join(',')) + catMissedLearnerTail;
      catSpLive.target = '_blank';
      catSpLive.rel = 'noopener';
      wcWrap.appendChild(catSpLive);
      if (catMissedSlice.length >= 2) {
        var catChLive = el('a', 'btn btn-small', 'Word-chaining live');
        catChLive.setAttribute('data-cat-chain-live', '1');
        catChLive.href = 'packets-chain-teach.html#words=' + encodeURIComponent(catMissedSlice.join(',')) + catMissedLearnerTail;
        catChLive.target = '_blank';
        catChLive.rel = 'noopener';
        wcWrap.appendChild(catChLive);
      }
      var cpMissedBtn = el('button', 'btn btn-small', 'Copy missed words');
      cpMissedBtn.type = 'button';
      cpMissedBtn.setAttribute('data-cat-copy-missed', '1');
      cpMissedBtn.addEventListener('click', function () {
        var txt = missedRehearseWords.slice(0, 20).join(', ');
        var onOk = function () { cpMissedBtn.textContent = 'Copied missed words'; };
        var onFail = function () { cpMissedBtn.textContent = 'Copy unavailable'; };
        copyTextSafe(txt, onOk, onFail);
      });
      wcWrap.appendChild(cpMissedBtn);
      nextBox.appendChild(wcWrap);
    }
    syncBiUi();
    renderSummaryQr();
    // 2026-11-29: mention the QR code only when one is on screen.
    if ($('cat-student-done-msg')) {
      var qrShown = !!($('cat-qr-wrap') && !$('cat-qr-wrap').hidden);
      $('cat-student-done-msg').textContent = qrShown
        ? 'All done! Press Save my results, or show the QR code to your teacher.'
        : 'All done! Press Save my results.';
    }
    announce('Word Reading Check summary ready: ' + sum.totalRight + ' of ' + sum.itemsGiven + ' right.');
    focusNoScroll($('cat-done-title'));
  }

  function downloadBlob(name, blob) {
    var h = studioHelpers();
    if (h && typeof h.downloadBlob === 'function') {
      return h.downloadBlob(document, window, name, blob, undefined, { revokeMs: 15000 });
    }
    if (!window.URL || typeof window.URL.createObjectURL !== 'function') return false;
    var url = '';
    try {
      url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.hidden = true;
      document.body.appendChild(a);
      try {
        a.click();
      } finally {
        a.remove();
      }
      window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      return true;
    } catch (_) {
      if (url) { try { URL.revokeObjectURL(url); } catch (__) {} }
      return false;
    }
  }

  function downloadFile(name, text, type) {
    downloadBlob(name, new Blob([text], { type: type }));
  }

  function runBatchZip() {
    var btn = $('cat-batch-zip');
    var status = $('cat-batch-status');
    var area = $('cat-batch-names');
    if (!area) return;
    var zipMod = window.AlloPacketZip;
    if (!zipMod || typeof zipMod.create !== 'function') {
      if (status) status.textContent = 'ZIP export is unavailable in this browser.';
      return;
    }
    var handoff = window.AlloPacketHandoff;
    var parsed = handoff && typeof handoff.parseBatchListText === 'function'
      ? handoff.parseBatchListText(area.value, 40)
      : { names: String(area.value || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 40) };
    var names = parsed.names || [];
    if (!names.length) {
      if (status) status.textContent = 'Add at least one student code name first (or press Make random code names).';
      return;
    }
    var startTier = Number(($('cat-start') && $('cat-start').value) || 3);
    var modeEl = document.querySelector('input[name="cat-mode"]:checked');
    var mode = modeEl ? modeEl.value : 'student';
    var homeLang = selectedHomeLang();
    var qrPub = autoQr && autoQr.isOn() ? autoQr.getPublicKey() : '';
    var qrFp = autoQr && autoQr.isOn() ? autoQr.getFingerprint() : '';
    var rotate = !!($('cat-batch-rotate') && $('cat-batch-rotate').checked);

    var allPoolIds = (poolIndex && Array.isArray(poolIndex.pools) && poolIndex.pools.length)
      ? poolIndex.pools.map(function (p) { return p.id; })
      : ['pool-01', 'pool-02', 'pool-03', 'pool-04', 'pool-05', 'pool-06', 'pool-07', 'pool-08', 'pool-09', 'pool-10'];
    var curPoolId = ($('cat-pool') && $('cat-pool').value) || (loadedPool && loadedPool.poolId) || allPoolIds[0];
    var startIdx = Math.max(0, allPoolIds.indexOf(curPoolId));

    var targetIds = names.map(function (_, i) {
      return rotate ? allPoolIds[(startIdx + i) % allPoolIds.length] : curPoolId;
    });
    var needed = [];
    targetIds.forEach(function (pid) {
      if (needed.indexOf(pid) < 0) needed.push(pid);
    });

    if (btn) btn.disabled = true;
    var poolMap = Object.create(null);
    if (loadedPool && loadedPool.poolId) poolMap[loadedPool.poolId] = loadedPool;

    var chain = Promise.resolve();
    needed.forEach(function (pid, idx) {
      chain = chain.then(function () {
        if (poolMap[pid]) return;
        if (status) status.textContent = 'Loading audio pools (' + (idx + 1) + ' of ' + needed.length + ')…';
        return fetchPoolSilent(pid).then(function (data) {
          if (data) poolMap[pid] = data;
        });
      });
    });

    chain.then(function () {
      var fallback = loadedPool || poolMap[needed[0]] || null;
      if (!fallback) {
        if (status) status.textContent = 'Could not load audio pools for the batch ZIP. Load a local pool JSON or check your connection.';
        if (btn) btn.disabled = false;
        return;
      }
      if (status) status.textContent = 'Building ' + names.length + ' offline student files…';
      var zip = zipMod.create();
      var usedFiles = Object.create(null);
      var usedPools = Object.create(null);
      var csvRows = [
        ['student_code', 'pool_id', 'pool_label', 'start_tier', 'mode', 'home_language', 'sealed_qr_key', 'file_name'].map(csvCell).join(','),
      ];
      names.forEach(function (studentCode, i) {
        var assigned = poolMap[targetIds[i]] || fallback;
        var built = api.buildOfflineHtml({
          pool: assigned,
          startTier: startTier,
          mode: mode,
          slowAudio: slowAudio,
          homeLang: homeLang,
          studentCode: studentCode,
          qrPublicKey: qrPub,
          qrCrypto: window.AlloPacketQrCrypto,
          instructions: window.AlloPacketCheckDirections || null,
          includeAttribution: !$('cat-include-attribution') || !!$('cat-include-attribution').checked,
        });
        var fname = built.filename;
        var fnameKey = String(fname).toLowerCase();
        if (usedFiles[fnameKey]) {
          var k = 2;
          var base = fname.replace(/\.html$/i, '');
          while (usedFiles[(base + '-' + k + '.html').toLowerCase()]) k++;
          fname = base + '-' + k + '.html';
          fnameKey = fname.toLowerCase();
        }
        usedFiles[fnameKey] = true;
        usedPools[assigned.poolId || targetIds[i]] = true;
        zip.add(fname, built.html);
        csvRows.push([
          studentCode,
          assigned.poolId || targetIds[i],
          assigned.label || assigned.poolId || targetIds[i],
          String(startTier),
          mode,
          homeLang || 'en',
          qrFp || '',
          fname,
        ].map(csvCell).join(','));
      });
      zip.add('Teacher-Pool-Key.csv', '\uFEFF' + csvRows.join('\r\n') + '\r\n');
      var zipBlob = new Blob(zip.finish(), { type: 'application/zip' });
      var zipName = 'Word-Reading-CAT-Class-Batch.zip';
      downloadBlob(zipName, zipBlob);
      var poolCount = Object.keys(usedPools).length;
      if (status) {
        status.textContent = 'Saved ' + zipName + ' (' + names.length + ' student ' + (names.length === 1 ? 'file' : 'files') + ' across ' + poolCount + ' ' + (poolCount === 1 ? 'pool' : 'pools') + ' + Teacher-Pool-Key.csv' + (qrFp ? ', sealed QR key ' + qrFp : '') + ').';
      }
      if (btn) btn.disabled = false;
    }).catch(function () {
      if (status) status.textContent = 'Could not build the class batch ZIP on this browser.';
      if (btn) btn.disabled = false;
    });
  }

  function applySetup(cfg, note) {
    if (!cfg || typeof cfg !== 'object') return;
    if (cfg.poolId && $('cat-pool')) {
      userChosePool = true;
      $('cat-pool').value = String(cfg.poolId);
      loadPoolById(cfg.poolId);
    }
    if (cfg.startTier && $('cat-start')) {
      var lv = Math.max(1, Math.min(8, Math.round(Number(cfg.startTier) || 3)));
      $('cat-start').value = String(lv);
    }
    if (cfg.mode === 'student' || cfg.mode === 'adult') {
      var radio = document.querySelector('input[name="cat-mode"][value="' + cfg.mode + '"]');
      if (radio) radio.checked = true;
    }
    if (typeof cfg.slowAudio === 'boolean') {
      slowAudio = cfg.slowAudio;
      syncSlowUi();
    }
    var langPick = cfg.homeLang !== undefined ? cfg.homeLang
      : (cfg.bilingualLang !== undefined ? cfg.bilingualLang
        : (Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length ? cfg.homeLanguages[0] : undefined));
    if (langPick !== undefined && $('cat-lang')) {
      $('cat-lang').value = String(langPick || '');
      biOn = true;
      syncBiUi();
    }
    if (typeof cfg.stationMode === 'boolean' && $('cat-station-mode')) {
      $('cat-station-mode').checked = cfg.stationMode;
    }
    if ($('cat-batch-names')) {
      if (Array.isArray(cfg.studentCodes) && cfg.studentCodes.length) {
        $('cat-batch-names').value = cfg.studentCodes.filter(Boolean).join('\n');
      } else if (typeof cfg.learner === 'string' && cfg.learner.trim()) {
        $('cat-batch-names').value = cfg.learner.trim();
      }
    }
    showScreen('cat-setup');
    if (note && $('cat-setup-said')) $('cat-setup-said').textContent = note;
    syncBiUi();
    syncReadinessBar();
  }

  function syncReadinessBar(bytes) {
    var handoff = window.AlloPacketHandoff;
    var anchor = $('cat-save-offline') && $('cat-save-offline').parentNode;
    if (!handoff || typeof handoff.renderReadinessBar !== 'function' || !anchor) return;
    var start = Number(($('cat-start') && $('cat-start').value) || 3);
    var modeEl = document.querySelector('input[name="cat-mode"]:checked');
    var modeLabel = modeEl && modeEl.value === 'adult' ? 'Adult-led' : 'Student audio';
    var homeLang = selectedHomeLang();
    var poolNote = loadedPool && Array.isArray(loadedPool.items) ? (loadedPool.items.length + ' words') : 'Loading pool';
    handoff.renderReadinessBar(anchor, {
      bytes: bytes || 0,
      homeLanguages: homeLang ? [homeLang] : [],
      stationMode: !!($('cat-station-mode') && $('cat-station-mode').checked),
      qrSealed: !!(autoQr && typeof autoQr.isOn === 'function' && autoQr.isOn()),
      extra: 'Step ' + start + ' \u00b7 ' + modeLabel + ' \u00b7 ' + poolNote,
    });
  }

  function reopenBytes(bytes) {
    var reopen = window.AlloPacketReopen;
    var verify = window.AlloPacketVerify;
    if (!reopen || typeof reopen.readCat !== 'function' || !verify) return;
    var res = reopen.readCat(bytes, { verify: verify });
    if (!res.ok) {
      if ($('cat-setup-said')) $('cat-setup-said').textContent = res.why || 'That file was not made with Word Reading Check.';
      return;
    }
    var c = Object.assign({}, res.cat, res.learner ? { learner: res.learner } : {});
    applySetup(c, 'Opened ' + (c.poolLabel || c.poolId) + ' (starts at Step ' + c.startTier + ', ' + (c.mode === 'adult' ? 'adult-led mode' : 'student listen-and-pick mode') + ').');
  }

  function checkHandoff() {
    var handoff = window.AlloPacketHandoff;
    if (!handoff) return;
    var h = String(window.location.hash || '');
    if (h === (handoff.HASH || '#open-file') && typeof handoff.take === 'function') {
      handoff.take().then(function (item) {
        if (item && item.bytes) reopenBytes(item.bytes);
      }).catch(function () {});
    } else if (h === (handoff.DRAFT_HASH || '#import-draft') && typeof handoff.takeDraft === 'function') {
      handoff.takeDraft().then(function (draft) {
        if (draft && draft.kind === 'word_reading_cat') {
          applySetup(draft, 'Loaded starter setup: ' + (draft.poolId || 'pool-01') + ', Step ' + (draft.startTier || 3) + '.');
        }
      }).catch(function () {});
    }
  }

  var partialPool = null;
  function setupPoolDraft() {
    var h = window.AlloPacketTeacherDrafts;
    if (!h) return;
    function capture(media) {
      var pool = loadedPool || partialPool, radio = document.querySelector('input[name="cat-mode"]:checked');
      if (!pool) media.omit('The word set has not loaded. Reattach its local JSON before starting.');
      var words = pool ? pool.items.map(function (item) {
        var row = h.pick(item, 'id word tier b choices');
        row.clip = media.add('recording', row.word + ' — prompt', item.audio);
        return row;
      }) : [];
      return { mode: radio && radio.value === 'adult' ? 'adult' : 'student', slowAudio: !!slowAudio, poolId: String(pool && pool.poolId || $('cat-pool').value),
        label: String(pool && pool.label || ''), words: words };
    }
    function valid(s, refs) {
      if (!h.exact(s, 'mode slowAudio poolId label words') || !/^(student|adult)$/.test(s.mode) ||
          typeof s.slowAudio !== 'boolean' || typeof s.poolId !== 'string' || typeof s.label !== 'string' || !Array.isArray(s.words)) return false;
      return s.words.every(function (row) {
        if (!h.exact(row, 'id word tier b choices clip') || typeof row.id !== 'string' || typeof row.word !== 'string' ||
            !Number.isFinite(row.b) || !Number.isInteger(row.tier) || row.tier < 1 || row.tier > 8 ||
            !Array.isArray(row.choices) || !row.choices.every(function (c) { return typeof c === 'string'; })) return false;
        refs.get(row.clip, 'recording');
        return true;
      });
    }
    function apply(s, refs) {
      ++loadSeq;
      userChosePool = true;
      applySetup({ mode: s.mode, slowAudio: s.slowAudio, homeLang: selectedHomeLang() });
      var pool = { format: 'alloflow-cat-pool/1', poolId: s.poolId, label: s.label, wordCount: s.words.length, items: s.words.map(function (row) {
        var item = h.pick(row, 'id word tier b choices');
        item.audio = refs.get(row.clip, 'recording');
        return item;
      }) };
      if (!pool.items.length || pool.items.some(function (item) { return !item.audio; })) {
        setPoolReady(null, 'Some prompts are missing. Use a local pool JSON to reattach them before starting.');
        partialPool = pool;
      } else setPoolReady(pool);
    }
    h.mount({ editor: 'cat', host: 'cat-setup', fields: 'cat-pool cat-start cat-lang cat-station-mode cat-include-attribution cat-batch-rotate',
      clear: 'cat-adj cat-animal cat-batch-names', capture: capture, validate: valid, apply: apply,
      note: 'The selected word set and prompt recordings travel together. Reattach the local JSON before using a copy with missing prompts.' });
  }
  function wire() {
    fillCodeNames();
    ensureSrStatus();
    cvdPalette = readCatCvdPref();
    mountCvdPaletteToggle();
    setupPoolDraft();
    var savedCatPrefs = readCatPrefs();
    if (savedCatPrefs && typeof savedCatPrefs.slowAudio === 'boolean') {
      slowAudio = savedCatPrefs.slowAudio;
    }
    syncSlowUi();
    loadPoolIndex();
    var handoff = window.AlloPacketHandoff;
    if (handoff && typeof handoff.mountStep3AutoQrToggle === 'function' && $('cat-qr-anchor')) {
      autoQr = handoff.mountStep3AutoQrToggle($('cat-qr-anchor'), { onChange: function () { syncReadinessBar(); } });
    }
    if (handoff && typeof handoff.mountBatchListHelper === 'function' && $('cat-batch-names')) {
      handoff.mountBatchListHelper($('cat-batch-names'), { maxNames: 40 });
    }
    ['cat-start', 'cat-station-mode'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('change', function () { syncReadinessBar(); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="cat-mode"]'), function (r) {
      r.addEventListener('change', function () { syncReadinessBar(); });
    });
    if ($('cat-lang')) {
      $('cat-lang').addEventListener('change', function () {
        biOn = true;
        syncBiUi();
        syncReadinessBar();
      });
    }
    syncBiUi();
    syncReadinessBar();
    if ($('cat-bi-toggle')) {
      $('cat-bi-toggle').addEventListener('click', function () {
        biOn = !biOn;
        syncBiUi();
      });
    }
    if ($('cat-batch-zip')) {
      $('cat-batch-zip').addEventListener('click', runBatchZip);
    }

    if ($('cat-pool')) {
      $('cat-pool').addEventListener('change', function () {
        userChosePool = true;
        loadPoolById($('cat-pool').value);
        announce('Loading word set ' + setName($('cat-pool').value) + '.');
      });
    }
    if ($('cat-next-pool') && $('cat-pool')) {
      $('cat-next-pool').addEventListener('click', function () {
        var sel = $('cat-pool');
        if (!sel.options || !sel.options.length) return;
        userChosePool = true;
        sel.selectedIndex = (sel.selectedIndex + 1) % sel.options.length;
        loadPoolById(sel.value);
        announce('Selected word set ' + setName(sel.value) + '.');
      });
    }
    $('cat-begin').addEventListener('click', function () {
      if (!loadedPool) return;
      if (!selectedCodeName()) {
        if ($('cat-setup-said')) $('cat-setup-said').textContent = 'Pick both words of the student code name before starting.';
        var targetSel = ($('cat-adj') && $('cat-adj').value) ? $('cat-animal') : $('cat-adj');
        if (targetSel && typeof targetSel.focus === 'function') targetSel.focus();
        return;
      }
      if ($('cat-setup-said')) $('cat-setup-said').textContent = '';
      replays = 0;
      audioFailures = 0;
      slowAudioUsed = slowAudio;
      warmupResult = 'none';
      var start = Number(($('cat-start') && $('cat-start').value) || 3);
      var modeEl = document.querySelector('input[name="cat-mode"]:checked');
      currentMode = modeEl ? modeEl.value : 'student';
      engine = api.createCatEngine({ pool: loadedPool, startTier: start, mode: currentMode });
      warmupObj = typeof engine.warmupItem === 'function' ? engine.warmupItem() : null;
      inWarmup = !!(currentMode === 'student' && warmupObj);
      startedAt = Date.now();
      var say = currentMode === 'student' && typeof api.instructionClips === 'function' ? api.instructionClips(window.AlloPacketCheckDirections || null) : null;
      INS = say ? api.createInstructionPlayer(say, sharedAudio) : null;
      introDue = !!INS;
      if ($('cat-hear-ins')) $('cat-hear-ins').hidden = !INS;
      showScreen('cat-run');
      renderItem();
      focusNoScroll($('cat-run-head'));
    });
    if ($('cat-skip-warm')) {
      $('cat-skip-warm').addEventListener('click', function () {
        inWarmup = false;
        warmupResult = 'skipped';
        startedAt = Date.now();
        renderItem();
      });
    }
    if ($('cat-save-offline')) {
      $('cat-save-offline').addEventListener('click', function () {
        if (!loadedPool) return;
        var start = Number(($('cat-start') && $('cat-start').value) || 3);
        var modeEl = document.querySelector('input[name="cat-mode"]:checked');
        var mode = modeEl ? modeEl.value : 'student';
        var homeLang = selectedHomeLang();
        var qrPub = autoQr && autoQr.isOn() ? autoQr.getPublicKey() : '';
        var stationOn = !!($('cat-station-mode') && $('cat-station-mode').checked);
        var built = api.buildOfflineHtml({
          pool: loadedPool,
          startTier: start,
          mode: mode,
          slowAudio: slowAudio,
          homeLang: homeLang,
          studentCode: stationOn ? '' : selectedCodeName(),
          qrPublicKey: qrPub,
          qrCrypto: window.AlloPacketQrCrypto,
          instructions: window.AlloPacketCheckDirections || null,
          stationMode: stationOn,
          includeAttribution: !$('cat-include-attribution') || !!$('cat-include-attribution').checked,
        });
        downloadFile(built.filename, built.html, 'text/html;charset=utf-8');
        syncReadinessBar(built.bytes);
        var extras = [];
        if (homeLang) extras.push('bilingual notes (' + homeLang + ')');
        if (qrPub && autoQr) extras.push('sealed QR key ' + autoQr.getFingerprint());
        if (!qrPub && autoQr && typeof autoQr.isWaiting === 'function' && autoQr.isWaiting()) extras.push('no QR code, because the QR password is not set yet');
        $('cat-setup-said').textContent = 'Saved ' + built.filename + ' (' + Math.max(1, Math.round(built.bytes / 1024)) + ' KB' + (extras.length ? ', ' + extras.join(' + ') : '') + '). It runs offline in any browser with zero network requests.';
        announce('Saved ' + built.filename + '.');
      });
    }
    if ($('cat-open-btn') && $('cat-open-file')) {
      $('cat-open-btn').addEventListener('click', function () { $('cat-open-file').click(); });
      $('cat-open-file').addEventListener('change', function () {
        var f = $('cat-open-file').files && $('cat-open-file').files[0];
        $('cat-open-file').value = '';
        if (!f || typeof f.arrayBuffer !== 'function') return;
        if (!isFileWithinLimit(f, 10 * 1024 * 1024)) {
          if ($('cat-setup-said')) $('cat-setup-said').textContent = 'That file is over 10 MB. Choose a smaller activity HTML file.';
          return;
        }
        f.arrayBuffer().then(function (buf) { reopenBytes(new Uint8Array(buf)); }).catch(function () {});
      });
    }
    if ($('cat-local-pool-btn') && $('cat-local-pool-file')) {
      $('cat-local-pool-btn').addEventListener('click', function () { $('cat-local-pool-file').click(); });
      $('cat-local-pool-file').addEventListener('change', function () {
        var f = $('cat-local-pool-file').files && $('cat-local-pool-file').files[0];
        $('cat-local-pool-file').value = '';
        if (!f || typeof f.text !== 'function') return;
        if (!isFileWithinLimit(f, 50 * 1024 * 1024)) {
          if ($('cat-setup-said')) $('cat-setup-said').textContent = 'That pool file is too large (max 50 MB).';
          return;
        }
        f.text().then(function (txt) {
          var parsed = safeJsonParse(txt, { throwOnError: true });
          if (!parsed || parsed.format !== 'alloflow-cat-pool/1' || !Array.isArray(parsed.items) || !parsed.items.length) {
            throw new Error('Not a valid CAT audio pool JSON');
          }
          userChosePool = true;
          loadSeq++;
          setPoolReady(parsed, 'Loaded local pool file: ' + f.name + ' (' + parsed.items.length + ' words) — works offline.');
        }).catch(function () {
          if ($('cat-setup-said')) $('cat-setup-said').textContent = 'That file is not an AlloFlow CAT audio pool (.json).';
        });
      });
    }
    // 2026-11-30: Hear directions again: the instruction lines on screen. A word whose first playing it cut off plays again after.
    if ($('cat-hear-ins')) {
      $('cat-hear-ins').addEventListener('click', function () {
        if (!INS) return;
        var keys = inWarmup ? ['warm', 'main'] : ['main'];
        var note = $('cat-run-note');
        if (note && !note.hidden && note.textContent.indexOf('Listen again') === 0) keys.push('retry');
        if ($('cat-sound-note') && !$('cat-sound-note').hidden) keys.push('nosound');
        var cur = !inWarmup && endHook && engine ? engine.currentItem() : null;
        var uri = cur ? cur.item.audio : '';
        introDue = false;
        stopAudio();
        INS.play(keys, function () { if (uri) playClip(uri); });
      });
    }
    $('cat-play').addEventListener('click', function () {
      replays++;
      if (inWarmup && warmupObj) { playClip(warmupObj.item.audio); return; }
      var cur = engine && engine.currentItem();
      if (cur) { itemReplays++; playClip(cur.item.audio); }
    });
    if ($('cat-slow')) {
      $('cat-slow').addEventListener('click', function () {
        slowAudio = !slowAudio;
        if (slowAudio) { slowAudioUsed = true; itemSlowAudio = true; }
        syncSlowUi();
        applyAudioRate(activeAudio);
        writeCatPrefs();
      });
    }
    if ($('cat-print-summary')) {
      $('cat-print-summary').addEventListener('click', function () {
        if (typeof window.print === 'function') window.print();
      });
    }
    if ($('cat-download-sound-wall')) {
      $('cat-download-sound-wall').addEventListener('click', function () {
        var btn = $('cat-download-sound-wall');
        btn.disabled = true;
        var ensureSw = function () {
          if (window.AlloPacketSoundWallCard && typeof window.AlloPacketSoundWallCard.buildSoundWallDeskCardHtml === 'function') {
            return Promise.resolve(window.AlloPacketSoundWallCard);
          }
          return new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = 'packets_sound_wall_card.js';
            s.async = true;
            s.onload = function () {
              if (window.AlloPacketSoundWallCard && typeof window.AlloPacketSoundWallCard.buildSoundWallDeskCardHtml === 'function') resolve(window.AlloPacketSoundWallCard);
              else reject(new Error('Sound-Wall card builder did not load.'));
            };
            s.onerror = function () { reject(new Error('Could not load packets_sound_wall_card.js')); };
            (document.head || document.body || document.documentElement).appendChild(s);
          });
        };
        ensureSw().then(function (swApi) {
          var res = swApi.buildSoundWallDeskCardHtml({ tier: 'k', heartWordCount: 24 });
          var blob = new Blob([res.html], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = res.fileName;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
          if ($('cat-done-said')) $('cat-done-said').textContent = 'Downloaded ' + res.fileName + ' (2-up printable Sound-Wall & Heart-Word Desk Card).';
        }).catch(function (err) {
          if ($('cat-done-said')) $('cat-done-said').textContent = 'Could not build Sound-Wall Desk Card: ' + String((err && err.message) || err);
        }).finally(function () { btn.disabled = false; });
      });
    }
    if ($('cat-make-practice')) {
      $('cat-make-practice').addEventListener('click', function (ev) {
        var handoff = window.AlloPacketHandoff;
        var missed = lastSummary && Array.isArray(lastSummary.missedWords) ? lastSummary.missedWords.slice(0, 20) : [];
        if (!missed.length || !handoff || typeof handoff.redirectDraft !== 'function') return;
        ev.preventDefault();
        var info = lastSummary.teachNext ? lastSummary.teachNext.info : lastSummary.estimatedTierInfo;
        var draft = {
          kind: 'word_sounds',
          words: missed,
          activities: info && Array.isArray(info.activities) ? info.activities.slice() : ['decoding', 'blending'],
          title: 'Word Reading Follow-Up: ' + ((info && info.shortName) || 'Decoding'),
        };
        var fallbackHref = $('cat-make-practice').href;
        handoff.redirectDraft(draft, 'packets-make.html').catch(function () {
          window.location.href = fallbackHref;
        });
      });
    }
    if ($('cat-timer-toggle')) {
      $('cat-timer-toggle').addEventListener('click', function () {
        if (!engine || currentMode !== 'adult' || inWarmup) return;
        if (timerRunning) {
          stopTimer();
          return;
        }
        if (audioPlaying) {
          stopAudio();
          audioPlaying = false;
        }
        beginTimer(false);
      });
    }
    if ($('cat-timer-reset')) {
      $('cat-timer-reset').addEventListener('click', function () {
        if (!engine || currentMode !== 'adult' || inWarmup) return;
        if (audioPlaying) {
          stopAudio();
          audioPlaying = false;
        }
        beginTimer(true);
      });
    }
    $('cat-btn-quick').addEventListener('click', function () {
      if (!engine) return;
      engine.record(withItemLog({ correct: true, automatic: true, ms: recordedAdultMs() }));
      renderItem();
    });
    $('cat-btn-slow').addEventListener('click', function () {
      if (!engine) return;
      engine.record(withItemLog({ correct: true, automatic: false, ms: recordedAdultMs() }));
      renderItem();
    });
    $('cat-btn-missed').addEventListener('click', function () {
      if (!engine) return;
      engine.record(withItemLog({ correct: false, automatic: false, ms: recordedAdultMs() }));
      renderItem();
    });
    if ($('cat-undo')) {
      $('cat-undo').addEventListener('click', function () {
        if (!engine || currentMode !== 'adult' || typeof engine.undo !== 'function') return;
        engine.undo();
        renderItem();
        if ($('cat-run-note')) {
          $('cat-run-note').hidden = false;
          $('cat-run-note').textContent = 'Undid last word — re-score this word.';
        }
      });
    }
    if ($('cat-stop')) stopLabel = $('cat-stop').textContent;
    $('cat-stop').addEventListener('click', function () {
      if (!engine) return;
      if (currentMode === 'student') {
        if (!stopArmed) { armStop(); return; }
        // A quick double tap is not an adult's second press.
        if (Date.now() - stopArmedAt < STOP_DOUBLE_TAP_MS) return;
      }
      disarmStop();
      inWarmup = false;
      engine.finishEarly();
      renderSummary();
    });
    $('cat-save-csv').addEventListener('click', function () {
      if (!lastFiles) return;
      downloadFile(lastFiles.csvName, lastFiles.csvText, 'text/csv;charset=utf-8');
      markSaved();
      $('cat-done-said').textContent = 'Saved ' + lastFiles.csvName + '. You can drop it into Add up results.';
      announce('Saved ' + lastFiles.csvName + '.');
    });
    $('cat-save-json').addEventListener('click', function () {
      if (!lastFiles) return;
      downloadFile(lastFiles.jsonName, lastFiles.jsonText, 'application/json;charset=utf-8');
      markSaved();
      $('cat-done-said').textContent = 'Saved ' + lastFiles.jsonName + '. You can drop it into Add up results.';
      announce('Saved ' + lastFiles.jsonName + '.');
    });
    if ($('cat-restart')) restartLabel = $('cat-restart').textContent;
    $('cat-restart').addEventListener('click', function () {
      if (lastFiles && !resultsSaved && !leaveArmed) {
        // First press: say the results are not saved. A second press moves on anyway
        // (for example when the teacher already scanned the sealed QR code).
        leaveArmed = true;
        $('cat-restart').textContent = 'Next student anyway';
        var who = selectedCodeName() || 'This student';
        if ($('cat-done-said')) $('cat-done-said').textContent = who + '\u2019s results are not saved on this device yet. Save them first, or press Next student anyway if the QR code was already scanned.';
        return;
      }
      disarmLeave();
      resultsSaved = true;
      stopTimer();
      stopAudio();
      engine = null;
      inWarmup = false;
      warmupObj = null;
      lastFiles = null;
      lastSummary = null;
      if ($('cat-done-said')) $('cat-done-said').textContent = '';
      if ($('cat-qr-wrap')) $('cat-qr-wrap').hidden = true;
      clearCodeName();
      showScreen('cat-setup');
      if ($('cat-setup-said')) $('cat-setup-said').textContent = 'Pick the next student’s code name.';
      syncBiUi();
      focusNoScroll($('cat-adj'));
    });

    if (typeof window.addEventListener === 'function') {
      window.addEventListener('beforeunload', function (ev) {
        if (!hasUnsavedWork()) return;
        ev.preventDefault();
        ev.returnValue = '';
        return '';
      });
      window.addEventListener('pagehide', function () {
        stopTimer();
        stopAudio();
        try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
      });
    }

    var wireRovingButtons = function (container) {
      if (!container) return;
      container.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End') return;
        var btns = Array.prototype.filter.call(container.querySelectorAll('button'), function (b) { return !b.hidden && !b.disabled; });
        if (!btns.length) return;
        var cur = btns.indexOf(document.activeElement);
        if (cur < 0) return;
        ev.preventDefault();
        var nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        if (btns[nextIdx] && typeof btns[nextIdx].focus === 'function') btns[nextIdx].focus();
      });
    };
    wireRovingButtons(document.querySelector('.sc-prompt-tools'));
    wireRovingButtons($('cat-adult-controls'));
    wireRovingButtons($('cat-student-choices'));

    document.addEventListener('keydown', function (ev) {
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      var ltp = $('lt-panel');
      if (ltp && !ltp.hidden) return;
      if (ev.target && ev.target.closest && ev.target.closest('#lt-panel,[role="dialog"]')) return;
      if (ev.key === 'Escape') {
        if (stopArmed) {
          ev.preventDefault();
          disarmStop();
          announce('Cancelled early stop.');
          return;
        }
        var batchBox = $('cat-batch-box');
        if (batchBox && batchBox.open && document.activeElement && batchBox.contains(document.activeElement)) {
          ev.preventDefault();
          batchBox.open = false;
          var bSum = batchBox.querySelector('summary');
          if (bSum && typeof bSum.focus === 'function') bSum.focus();
          announce('Collapsed class batch section.');
          return;
        }
        if ($('cat-run-note') && !$('cat-run-note').hidden) {
          ev.preventDefault();
          $('cat-run-note').hidden = true;
          $('cat-run-note').textContent = '';
          announce('Dismissed notice.');
          return;
        }
        if ($('cat-sound-note') && !$('cat-sound-note').hidden) {
          ev.preventDefault();
          soundNote(false);
          announce('Dismissed sound notice.');
          return;
        }
        return;
      }
      if (isEditableTarget(ev.target)) return;
      if (ev.key === 'c' || ev.key === 'C') {
        ev.preventDefault();
        toggleCvdPalette();
        return;
      }
      if (!engine || ($('cat-run') && $('cat-run').hidden)) return;
      if (ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        $('cat-play').click();
        return;
      }
      if (ev.key === 'l' || ev.key === 'L') {
        var slowBtn = $('cat-slow');
        if (slowBtn && !slowBtn.hidden && !slowBtn.disabled) {
          ev.preventDefault();
          slowBtn.click();
          return;
        }
      }
      if (currentMode === 'adult') {
        if (ev.key === 't' || ev.key === 'T') { ev.preventDefault(); if ($('cat-timer-toggle')) $('cat-timer-toggle').click(); return; }
        if (ev.key === '1' || ev.key === 'q' || ev.key === 'Q') { ev.preventDefault(); $('cat-btn-quick').click(); return; }
        if (ev.key === '2' || ev.key === 's' || ev.key === 'S') { ev.preventDefault(); $('cat-btn-slow').click(); return; }
        if (ev.key === '3' || ev.key === 'm' || ev.key === 'M') { ev.preventDefault(); $('cat-btn-missed').click(); return; }
        if ((ev.key === 'z' || ev.key === 'Z' || ev.key === 'Backspace') && $('cat-undo') && !$('cat-undo').hidden) {
          ev.preventDefault();
          $('cat-undo').click();
          return;
        }
      }
      if (currentMode === 'student' && /^[1-4]$/.test(ev.key)) {
        var btn = document.querySelector('#cat-student-choices button[data-cat-choice="' + ev.key + '"]');
        if (btn) { ev.preventDefault(); btn.click(); }
      }
    });

    if ($('forget')) {
      $('forget').addEventListener('click', function () {
        stopTimer();
        stopAudio();
        try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
        disarmStop();
        disarmLeave();
        engine = null;
        inWarmup = false;
        warmupObj = null;
        lastFiles = null;
        lastSummary = null;
        resultsSaved = true;
        if ($('cat-done-said')) $('cat-done-said').textContent = '';
        if ($('cat-qr-wrap')) $('cat-qr-wrap').hidden = true;
        clearCodeName();
        if ($('cat-start')) $('cat-start').value = '3';
        if ($('cat-lang')) $('cat-lang').value = '';
        if ($('cat-station-mode')) $('cat-station-mode').checked = false;
        var stuRadio = document.querySelector('input[name="cat-mode"][value="student"]');
        if (stuRadio) stuRadio.checked = true;
        slowAudio = false;
        applyCvdPalette(false);
        writeCatCvdPref(false);
        clearCatPrefs();
        syncSlowUi();
        syncBiUi();
        showScreen('cat-setup');
        if ($('forget-said')) $('forget-said').textContent = 'Page choices reset.';
        announce('Page choices reset.');
      });
    }
    var onUdlSrQuiet = function () {
      if (isSrQuiet()) {
        stopAudio();
        try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
      }
    };
    window.addEventListener('alloflow:udl-change', onUdlSrQuiet);
    window.addEventListener('alloflow-udl-change', onUdlSrQuiet);

    function formatCatExaminerDirections() {
      var modeRadio = document.querySelector('input[name="cat-mode"]:checked');
      var modeVal = modeRadio ? modeRadio.value : 'student';
      var startVal = ($('cat-start') && $('cat-start').value) || '3';
      var poolTag = (loadedPool && (loadedPool.label || loadedPool.poolId || loadedPool.id)) || (($('cat-pool') && $('cat-pool').value) || 'pool-01');
      var lines = [];
      lines.push('Word Reading Check \u2014 Examiner Directions (Starting Step ' + startVal + ', ' + poolTag + ')');
      lines.push('Mode: ' + (modeVal === 'adult'
        ? 'Adult-led oral reading mode (Quick < 2.5 s [1], Slow 2.5+ s [2], Missed [3], T start/stop timer, Z undo)'
        : 'Student self-tap audio mode (hear spoken word and tap matching printed word, R repeat, 0.75x Slower available)'));
      lines.push('Say to student: "You will see or hear words one at a time. Read or pick each word the best you can. Some words may feel easy and some may feel tricky, and that is okay."');
      lines.push('Scoring guide: Adaptive check adjusts difficulty automatically up to 18 words. Record responses calmly without prompting letter sounds.');
      var biPack = currentBiPack();
      if (biPack && biPack.runNote) {
        lines.push('Home language (' + (biPack.name || biPack.nativeName || biPack.code) + '): ' + biPack.runNote);
      }
      return lines.join('\n');
    }
    function mountCatDirectionsCopy() {
      var beginBtn = $('cat-begin');
      if (!beginBtn || !beginBtn.parentNode || $('cat-copy-directions')) return;
      var btn = el('button', 'btn btn-text', 'Copy examiner directions');
      btn.type = 'button';
      btn.id = 'cat-copy-directions';
      btn.setAttribute('data-copy-examiner-directions', '1');
      btn.addEventListener('click', function () {
        var text = formatCatExaminerDirections();
        var onCopied = function () {
          btn.textContent = 'Copied';
          window.setTimeout(function () { btn.textContent = 'Copy examiner directions'; }, 2000);
          if ($('cat-setup-said')) $('cat-setup-said').textContent = 'Copied examiner directions to clipboard.';
        };
        copyTextSafe(text, onCopied, function () {
          if ($('cat-setup-said')) $('cat-setup-said').textContent = 'Could not copy examiner directions on this browser.';
        });
      });
      beginBtn.parentNode.appendChild(btn);
    }
    function formatCatScoreSummary(sum) {
      if (!sum) return '';
      var who = selectedCodeName() || 'Student';
      var lines = [];
      lines.push('Word Reading Check \u2014 ' + who + ' (' + sum.poolLabel + ')');
      lines.push('Score: ' + sum.totalRight + ' of ' + sum.itemsGiven + ' right (' + sum.totalAutomatic + ' quick) \u00b7 ' + api.tierLine(sum));
      if (Array.isArray(sum.tiersChecked) && sum.tiersChecked.length) {
        sum.tiersChecked.forEach(function (row) {
          lines.push('- Step ' + row.tier + ': ' + row.info.name + ' \u2014 ' + statusLabel(row.status) + ' (' + row.right + '/' + row.given + ' right, ' + row.automatic + ' quick)');
        });
      }
      var CAT_DI_COPY_CUES = {
        1: 'I do: Point under each letter and blend smoothly. We do: Sound and blend together. You do: Student reads CVC words solo.',
        2: 'I do: Underline the digraph as one sound. We do: Blend together. You do: Student reads digraph words solo.',
        3: 'I do: Tap both consonants in the blend clearly. We do: Blend every sound together. You do: Student reads blend words solo.',
        4: 'I do: Point to final silent e making the vowel long. We do: Contrast CVC vs. silent-e pairs together. You do: Student reads solo.',
        5: 'I do: Box the vowel team or r-controlled pair as one sound. We do: Blend together. You do: Student reads target words solo.',
        6: 'I do: Spotlight the diphthong, soft c/g, or silent letter explicitly. We do: Decode together. You do: Student reads mixed words solo.',
        7: 'I do: Mark vowels and scoop each syllable cleanly. We do: Scoop and blend together. You do: Student decodes syllable by syllable.',
        8: 'I do: Peel off the affix, read the base word, and blend. We do: Break and blend together. You do: Student decodes multisyllabic words solo.',
      };
      if (sum.teachNext && sum.teachNext.info) {
        var info = sum.teachNext.info;
        var missedNote = Array.isArray(sum.missedWords) && sum.missedWords.length
          ? (' Missed words: ' + sum.missedWords.slice(0, 8).join(', ') + '.')
          : '';
        lines.push('Suggested next step: Step ' + info.tier + ' \u2014 ' + info.name + '. Recommended phonics and sound activities: ' + info.activityNames.join(', ') + '.' + missedNote);
        if (CAT_DI_COPY_CUES[info.tier]) lines.push('Direct Instruction (I do, we do, you do): ' + CAT_DI_COPY_CUES[info.tier]);
      } else {
        lines.push('Suggested next step: All checked decoding steps were solid and quick.');
      }
      lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted during adaptive screening.');
      var catFamLang = ($('cat-lang') && $('cat-lang').value) ? String($('cat-lang').value).trim().toLowerCase() : '';
      if (catFamLang && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.formatFamilySummaryLines === 'function') {
        var catFamLines = window.AlloPacketHandoff.formatFamilySummaryLines(catFamLang, {
          supports: slowAudioUsed ? ['Slower audio (0.75x)'] : [],
        });
        if (catFamLines.length) lines = lines.concat([''], catFamLines);
      }
      lines.push('Informal classroom progress check, made offline on this device.');
      return lines.join('\n');
    }
    function mountCatScoreCopy() {
      var printBtn = $('cat-print-summary');
      var anchor = printBtn || $('cat-save-csv') || $('cat-save-json');
      if (!anchor || !anchor.parentNode || $('cat-copy-summary')) return;
      var btn = el('button', 'btn', 'Copy score summary');
      btn.type = 'button';
      btn.id = 'cat-copy-summary';
      btn.setAttribute('data-copy-score-summary', '1');
      btn.hidden = currentMode === 'student';
      btn.addEventListener('click', function () {
        var text = formatCatScoreSummary(lastSummary);
        if (!text) return;
        var onCopied = function () {
          btn.textContent = 'Copied';
          window.setTimeout(function () { btn.textContent = 'Copy score summary'; }, 2000);
          if ($('cat-done-said')) $('cat-done-said').textContent = 'Copied score summary to clipboard.';
        };
        copyTextSafe(text, onCopied, function () {
          if ($('cat-done-said')) $('cat-done-said').textContent = 'Could not copy score summary on this browser.';
        });
      });
      anchor.parentNode.insertBefore(btn, anchor.nextSibling);

      var catDocxPromise = null;
      function ensureCatDocxTools() {
        var existing = window.AlloPacketDocx || window.AlloPacketsDocx || null;
        if (existing && typeof existing.buildProgressReportDocx === 'function') return Promise.resolve(existing);
        if (catDocxPromise) return catDocxPromise;
        catDocxPromise = new Promise(function (resolve) {
          var settled = false;
          var sc = null;
          var timer = 0;
          var clearT = function () { if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; } };
          var finish = function () {
            if (settled) return;
            settled = true;
            clearT();
            var mod = window.AlloPacketDocx || window.AlloPacketsDocx || null;
            if (!mod) { catDocxPromise = null; try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {} }
            resolve(mod);
          };
          var onFail = function () {
            if (settled) return;
            settled = true;
            clearT();
            catDocxPromise = null;
            try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
            resolve(null);
          };
          try {
            sc = document.createElement('script');
            sc.src = 'packets_docx.js';
            sc.async = true;
            sc.onload = finish;
            sc.onerror = onFail;
            (document.head || document.body || document.documentElement).appendChild(sc);
            if (typeof window.setTimeout === 'function') timer = window.setTimeout(onFail, 12000);
          } catch (_) {
            onFail();
          }
        });
        return catDocxPromise;
      }
      function buildCatConferenceDocxModel(sum) {
        if (!sum) return null;
        var who = selectedCodeName() || 'Student';
        var todayIso = new Date().toISOString().slice(0, 10);
        var familyLang = ($('cat-lang') && $('cat-lang').value) ? String($('cat-lang').value).trim().toLowerCase() : '';
        var rows = (Array.isArray(sum.tiersChecked) ? sum.tiersChecked : []).map(function (row) {
          return {
            learner: who,
            title: 'Step ' + row.tier + ': ' + row.info.name,
            activity: 'Word Reading CAT (' + sum.poolLabel + ')',
            date: todayIso,
            scoreText: row.right + '/' + row.given + ' right (' + row.automatic + ' quick) \u2014 ' + statusLabel(row.status),
            percent: row.given > 0 ? Math.round((row.right / row.given) * 100) : null,
            correct: row.right,
            total: row.given,
            supports: slowAudioUsed ? ['Slower audio (0.75x)'] : [],
            notes: [],
          };
        });
        var strengths = (Array.isArray(sum.tiersChecked) ? sum.tiersChecked : [])
          .filter(function (r) { return r.status === 'solid' || r.status === 'automatic'; })
          .map(function (r) { return 'Step ' + r.tier + ': ' + r.info.name + ' (' + statusLabel(r.status) + ')'; });
        var missedList = Array.isArray(sum.missedWords) ? sum.missedWords.slice(0, 12) : [];
        var focusNotes = [api.tierLine(sum) + '.'];
        var CAT_DOCX_DI_CUES = {
          1: 'I do: Point under each letter and blend smoothly. We do: Sound and blend together. You do: Student reads CVC words solo.',
          2: 'I do: Underline the digraph as one sound. We do: Blend together. You do: Student reads digraph words solo.',
          3: 'I do: Tap both consonants in the blend clearly. We do: Blend every sound together. You do: Student reads blend words solo.',
          4: 'I do: Point to final silent e making the vowel long. We do: Contrast CVC vs. silent-e pairs together. You do: Student reads solo.',
          5: 'I do: Box the vowel team or r-controlled pair as one sound. We do: Blend together. You do: Student reads target words solo.',
          6: 'I do: Spotlight the diphthong, soft c/g, or silent letter explicitly. We do: Decode together. You do: Student reads mixed words solo.',
          7: 'I do: Mark vowels and scoop each syllable cleanly. We do: Scoop and blend together. You do: Student decodes syllable by syllable.',
          8: 'I do: Peel off the affix, read the base word, and blend. We do: Break and blend together. You do: Student decodes multisyllabic words solo.',
        };
        if (sum.teachNext && sum.teachNext.info) {
          var info = sum.teachNext.info;
          focusNotes.push('Suggested next step: Step ' + info.tier + ' \u2014 ' + info.name + '. Recommended phonics and sound activities: ' + info.activityNames.join(', ') + '.');
          if (CAT_DOCX_DI_CUES[info.tier]) {
            focusNotes.push('Direct Instruction (I do, we do, you do): ' + CAT_DOCX_DI_CUES[info.tier]);
          }
        } else {
          focusNotes.push('All checked decoding steps were solid and quick. Continue with vocabulary, multisyllabic reading, or Maze reading practice.');
        }
        focusNotes.push('Check integrity: hints, worked examples, and bilingual glossary omitted during adaptive screening.');
        if (audioFailures > 0) focusNotes.push('Audio note: ' + audioFailures + ' word(s) had playback issues during this check.');
        return {
          title: who + ' \u2014 Word Reading Check Conference Handout',
          subtitle: sum.poolLabel + ' \u00b7 ' + sum.totalRight + ' of ' + sum.itemsGiven + ' right (' + sum.totalAutomatic + ' quick) \u00b7 ' + api.tierLine(sum) + '.',
          singleStudent: true,
          studentName: who,
          learner: who,
          generatedDate: todayIso,
          conferenceDate: todayIso,
          familyLang: familyLang,
          rows: rows,
          studentFocus: [{
            learner: who,
            strengths: strengths,
            missedItems: missedList,
            supports: slowAudioUsed ? ['Slower audio (0.75x)'] : [],
            notes: focusNotes.join(' '),
          }],
          summary: { students: 1, files: 1, dateRange: todayIso },
          notesPrompt: true,
          credits: ['Informal classroom progress check, made offline on this device.'],
        };
      }
      function openCatInResults() {
        if (!lastFiles || !lastFiles.jsonText) return;
        resultsSaved = true;
        disarmLeave();
        var handoff = window.AlloPacketHandoff;
        var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(lastFiles.jsonText).buffer : null;
        if (handoff && typeof handoff.redirect === 'function' && bytes) {
          if ($('cat-done-said')) $('cat-done-said').textContent = 'Opening ' + lastFiles.jsonName + ' in Add Up Results...';
          Promise.resolve(handoff.redirect({ name: lastFiles.jsonName, bytes: bytes }, 'packets-results.html', '#import-results')).catch(function () {
            downloadFile(lastFiles.jsonName, lastFiles.jsonText, 'application/json;charset=utf-8');
          });
        } else {
          downloadFile(lastFiles.jsonName, lastFiles.jsonText, 'application/json;charset=utf-8');
          if ($('cat-done-said')) $('cat-done-said').textContent = 'Saved ' + lastFiles.jsonName + '. You can drop it into Add up results.';
        }
      }
      function downloadCatConferenceDocx() {
        if (!lastSummary) return Promise.resolve(false);
        var model = buildCatConferenceDocxModel(lastSummary);
        if (!model) return Promise.resolve(false);
        var docxBtnEl = $('cat-download-docx');
        if (docxBtnEl) docxBtnEl.disabled = true;
        if ($('cat-done-said')) $('cat-done-said').textContent = 'Preparing Word conference report (.docx)...';
        return ensureCatDocxTools().then(function (docxLib) {
          if (!docxLib || typeof docxLib.buildProgressReportDocx !== 'function' || !window.AlloPacketZip) {
            if ($('cat-done-said')) $('cat-done-said').textContent = 'Could not load the Word report builder. Try Print summary instead.';
            return false;
          }
          var slugWho = String(model.studentName || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'student';
          var catUdl = { fontFamily: '', pageSize: '' };
          try {
            var rawCatUdl = window.localStorage && window.localStorage.getItem('alloflow-packets-packs-udl/1');
            if (rawCatUdl) {
              var pUdl = safeJsonParse(rawCatUdl, { throwOnError: true });
              if (pUdl && typeof pUdl === 'object') {
                if (typeof pUdl.fontFamily === 'string') catUdl.fontFamily = pUdl.fontFamily.trim().toLowerCase();
                if (typeof pUdl.pageSize === 'string') catUdl.pageSize = pUdl.pageSize.trim().toLowerCase();
              }
            }
          } catch (_) {}
          var res = docxLib.buildProgressReportDocx(model, {
            singleStudent: true,
            familyLang: model.familyLang,
            fontFamily: catUdl.fontFamily || undefined,
            pageSize: catUdl.pageSize || undefined,
            zip: window.AlloPacketZip,
            filename: 'word-reading-cat__' + slugWho + '__' + model.generatedDate + '.docx',
          });
          if (typeof docxLib.downloadDocx === 'function' && docxLib.downloadDocx(res, window, document)) {
            if ($('cat-done-said')) $('cat-done-said').textContent = 'Downloaded ' + res.filename + '.';
            return true;
          }
          if ($('cat-done-said')) $('cat-done-said').textContent = 'This browser could not save the Word report.';
          return false;
        }).catch(function () {
          if ($('cat-done-said')) $('cat-done-said').textContent = 'Could not create the Word conference report.';
          return false;
        }).then(function (ok) {
          if (docxBtnEl) docxBtnEl.disabled = false;
          return ok;
        });
      }

      if (!$('cat-open-results')) {
        var openResBtn = el('button', 'btn', 'Open in Add Up Results');
        openResBtn.type = 'button';
        openResBtn.id = 'cat-open-results';
        openResBtn.setAttribute('data-open-results', '1');
        openResBtn.hidden = currentMode === 'student';
        openResBtn.addEventListener('click', openCatInResults);
        btn.parentNode.insertBefore(openResBtn, btn.nextSibling);
      }
      if (!$('cat-download-docx')) {
        var docxBtn = el('button', 'btn', 'Word conference report (.docx)');
        docxBtn.type = 'button';
        docxBtn.id = 'cat-download-docx';
        docxBtn.setAttribute('data-download-docx', '1');
        docxBtn.hidden = currentMode === 'student';
        docxBtn.addEventListener('click', downloadCatConferenceDocx);
        var refBtn = $('cat-open-results') || btn;
        refBtn.parentNode.insertBefore(docxBtn, refBtn.nextSibling);
      }
    }
    mountCatDirectionsCopy();
    mountCatScoreCopy();
    checkHandoff();
  }

  if (api) wire();
})();
