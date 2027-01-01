// Controller for packets-sound-check.html (Adaptive Sound Skills Check).
// Runs entirely in this browser tab with zero network requests and zero AI.
(function () {
  'use strict';

  var api = window.AlloSoundCheck;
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
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  };

  // Same code-name list as every other Packets maker (AlloPacketHandoff.CODENAME_ADJECTIVES / CODENAME_ANIMALS).
  var ADJ = ['Alpine', 'Arctic', 'Bold', 'Brave', 'Bright', 'Calm', 'Clever', 'Cool', 'Cosmic', 'Daring', 'Eager', 'Epic', 'Fair', 'Fast', 'Fierce', 'Gentle', 'Grand', 'Happy', 'Heroic', 'Hyper', 'Jolly', 'Kind', 'Lively', 'Lucky', 'Magic', 'Mighty', 'Neon', 'Noble', 'Proud', 'Quick', 'Rapid', 'Royal', 'Silent', 'Smart', 'Solar', 'Sonic', 'Steady', 'Super', 'Swift', 'Tough', 'Turbo', 'Unique', 'Vivid', 'Wild', 'Wise', 'Zealous'];
  var ANI = ['Badger', 'Bear', 'Beaver', 'Bison', 'Cat', 'Cobra', 'Cougar', 'Crane', 'Crow', 'Deer', 'Dingo', 'Dolphin', 'Dragon', 'Eagle', 'Elk', 'Falcon', 'Ferret', 'Fox', 'Gecko', 'Goat', 'Hawk', 'Heron', 'Horse', 'Husky', 'Ibex', 'Jaguar', 'Koala', 'Lemur', 'Leopard', 'Lion', 'Lizard', 'Lynx', 'Moose', 'Otter', 'Owl', 'Panda', 'Panther', 'Parrot', 'Penguin', 'Puma', 'Rabbit', 'Raven', 'Ray', 'Rhino', 'Seal', 'Shark', 'Sloth', 'Snake', 'Spider', 'Swan', 'Tiger', 'Turtle', 'Viper', 'Wolf'];

  var engine = null;
  var startedAt = 0;
  var itemStartedAt = 0;
  var timerId = null;
  var timerRunning = false;
  var timerAccumMs = 0;
  var timerRunFrom = 0;
  var SC_PREFS_KEY = 'alloflow_sound_check_prefs_v1';
  var SC_CVD_KEY = 'alloflow_sound_check_cvd_v1';
  var autoPlayVoice = true;
  var slowAudio = false;
  var cvdPalette = false;
  var slowAudioUsed = false;
  var itemSlowAudio = false;
  var currentMode = 'adult';
  var lastFiles = null;
  var lastSummary = null;
  var autoQr = null;
  var biOn = true;
  var replays = 0;
  var audioFailures = 0;
  // 2026-11-29 pilot logging, per item: times the prompt was said again, when the item was shown, and when the
  // first saying of its prompt ended (student mode).
  var itemReplays = 0;
  var itemShownAt = 0;
  var firstEndAt = 0;
  var speechPlaying = false;
  // 2026-11-29: results live only in this tab until they are saved, so warn before they are dropped.
  var resultsSaved = true;
  var leaveArmed = false;
  var restartLabel = '';
  // 2026-11-29: in student mode, ending a check early takes a second press by an adult.
  var STOP_NOTE = 'Ending early keeps only the answers so far. An adult presses Stop again to end.';
  var STOP_DISARM_MS = 6000;
  var STOP_DOUBLE_TAP_MS = 700;
  var stopArmed = false;
  var noteBeforeStop = ''; // a note the Stop confirm covers (e.g. "An adult reads the prompt aloud"), put back after
  var stopArmedAt = 0;
  var stopArmTimer = null;
  var stopLabel = '';

  function selectedHomeLang() {
    return ($('sc-lang') && $('sc-lang').value) || '';
  }

  function currentBiPack() {
    return typeof api.bilingualPack === 'function' ? api.bilingualPack(selectedHomeLang()) : null;
  }

  function readScPrefs() {
    try {
      var ls = window.localStorage;
      if (!ls || typeof ls.getItem !== 'function') return null;
      var raw = ls.getItem(SC_PREFS_KEY);
      if (!raw) return null;
      var parsed = safeJsonParse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function ensureSrStatus() {
    var node = $('sc-sr-status');
    if (!node && typeof document !== 'undefined' && document.body) {
      node = document.createElement('div');
      node.id = 'sc-sr-status';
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
    var btn = $('sc-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette';
    }
  }

  function readScCvdPref() {
    try {
      var ls = window.localStorage;
      return !!(ls && typeof ls.getItem === 'function' && ls.getItem(SC_CVD_KEY) === '1');
    } catch (_) {
      return false;
    }
  }

  function writeScCvdPref(on) {
    try {
      var ls = window.localStorage;
      if (!ls) return;
      if (on && typeof ls.setItem === 'function') ls.setItem(SC_CVD_KEY, '1');
      else if (!on && typeof ls.removeItem === 'function') ls.removeItem(SC_CVD_KEY);
    } catch (_) {}
  }

  function toggleCvdPalette() {
    applyCvdPalette(!cvdPalette);
    writeScCvdPref(cvdPalette);
    announce(cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
  }

  function mountCvdPaletteToggle() {
    if ($('sc-cvd-toggle') || typeof document === 'undefined') return $('sc-cvd-toggle');
    var anchor = ($('sc-begin') && $('sc-begin').parentNode) || $('sc-setup');
    if (!anchor) return null;
    var btn = el('button', 'btn btn-small', cvdPalette ? 'Colorblind palette: On' : 'Colorblind palette');
    btn.type = 'button';
    btn.id = 'sc-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
    btn.addEventListener('click', toggleCvdPalette);
    anchor.appendChild(btn);
    applyCvdPalette(cvdPalette);
    return btn;
  }

  function writeScPrefs() {
    try {
      var ls = window.localStorage;
      if (!ls || typeof ls.setItem !== 'function') return;
      ls.setItem(SC_PREFS_KEY, JSON.stringify({
        autoPlayVoice: !!autoPlayVoice,
        slowAudio: !!slowAudio,
      }));
    } catch (_) {}
  }

  function clearScPrefs() {
    try {
      var ls = window.localStorage;
      if (ls && typeof ls.removeItem === 'function') ls.removeItem(SC_PREFS_KEY);
    } catch (_) {}
  }

  function syncSlowUi() {
    var btn = $('sc-slow');
    if (btn) btn.setAttribute('aria-pressed', slowAudio ? 'true' : 'false');
  }

  function renderSetupBiPreview(pack) {
    var sel = $('sc-lang');
    var host = sel && sel.parentNode;
    if (!host) return;
    var box = $('sc-bi-preview');
    if (!box) {
      box = document.createElement('div');
      box.id = 'sc-bi-preview';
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
    var toggle = $('sc-bi-toggle');
    var runNote = $('sc-bi-run');
    var doneNote = $('sc-bi-done');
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
      runNote.textContent = pack.runNote;
    }
    if (doneNote) {
      doneNote.hidden = !biOn;
      doneNote.dir = pack.dir;
      doneNote.lang = pack.code;
      doneNote.textContent = pack.doneNote;
    }
  }

  function renderSummaryQr() {
    var wrap = $('sc-qr-wrap');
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
      var host = $('sc-qr-img');
      if (host) {
        host.textContent = '';
        host.appendChild(qrCrypto.qrImgEl(document, sealed.code, 'Sealed results QR code for teacher'));
      }
      if ($('sc-qr-head')) $('sc-qr-head').textContent = 'Show this QR code to your teacher (key ' + fp + ')';
      if ($('sc-qr-note')) $('sc-qr-note').textContent = 'Scan it on Collect by sealed QR and type your QR password. Any computer or iPad works, and nothing is sent over the internet.';
      wrap.hidden = false;
    } catch (_) {
      wrap.hidden = true;
    }
  }

  function fillCodeNames() {
    var aSel = $('sc-adj'), bSel = $('sc-animal');
    if (!aSel || !bSel) return;
    aSel.textContent = '';
    bSel.textContent = '';
    var oA = el('option', '', 'Pick first word'); oA.value = ''; aSel.appendChild(oA);
    var oB = el('option', '', 'Pick second word'); oB.value = ''; bSel.appendChild(oB);
    ADJ.forEach(function (w) { var o = el('option', '', w); o.value = w; aSel.appendChild(o); });
    ANI.forEach(function (w) { var o = el('option', '', w); o.value = w; bSel.appendChild(o); });
  }

  function selectedCodeName() {
    var a = ($('sc-adj') && $('sc-adj').value) || '';
    var b = ($('sc-animal') && $('sc-animal').value) || '';
    return (a && b) ? (a + ' ' + b) : '';
  }

  // True while a check is running, or while finished results have not been saved yet.
  function hasUnsavedWork() {
    if (!engine) return false;
    return !lastFiles || !resultsSaved;
  }

  function disarmLeave() {
    leaveArmed = false;
    var btn = $('sc-restart');
    if (btn && restartLabel) btn.textContent = restartLabel;
  }

  function markSaved() {
    resultsSaved = true;
    disarmLeave();
  }

  function armStop() {
    stopArmed = true;
    stopArmedAt = Date.now();
    var btn = $('sc-stop');
    if (btn) btn.textContent = 'Adult: press again to end';
    var note = $('sc-run-note');
    if (note) {
      if (!note.hidden && note.textContent && note.textContent !== STOP_NOTE) noteBeforeStop = note.textContent;
      note.hidden = false;
      note.textContent = STOP_NOTE;
    }
    if (stopArmTimer) window.clearTimeout(stopArmTimer);
    stopArmTimer = window.setTimeout(disarmStop, STOP_DISARM_MS);
  }

  function disarmStop() {
    stopArmed = false;
    if (stopArmTimer) { window.clearTimeout(stopArmTimer); stopArmTimer = null; }
    var btn = $('sc-stop');
    if (btn && stopLabel) btn.textContent = stopLabel;
    var note = $('sc-run-note');
    if (note && note.textContent === STOP_NOTE) {
      if (noteBeforeStop) { note.hidden = false; note.textContent = noteBeforeStop; } else { note.hidden = true; note.textContent = ''; }
    }
    noteBeforeStop = '';
  }

  // 2026-11-29: clear the code name between students, so the next student's results
  // can never be saved under the last student's name.
  function clearCodeName() {
    if ($('sc-adj')) $('sc-adj').value = '';
    if ($('sc-animal')) $('sc-animal').value = '';
  }

  var timerUsed = false;
  function currentTimerMs() {
    if (timerRunning) return timerAccumMs + Math.max(0, Date.now() - timerRunFrom);
    return timerAccumMs;
  }
  function recordedAdultMs() {
    if (timerUsed) return currentTimerMs();
    return itemStartedAt ? Math.max(0, Date.now() - itemStartedAt) : 0;
  }

  function renderTimerDisplay() {
    var out = $('sc-timer');
    var toggleBtn = $('sc-timer-toggle');
    var resetBtn = $('sc-timer-reset');
    var autoBtn = $('sc-autoplay');
    var shortcutsBox = $('sc-shortcuts');
    var isAdult = currentMode === 'adult';
    if (out) out.hidden = !isAdult;
    if (toggleBtn) toggleBtn.hidden = !isAdult;
    if (resetBtn) resetBtn.hidden = !isAdult;
    if (autoBtn) autoBtn.hidden = !isAdult;
    if (shortcutsBox) shortcutsBox.hidden = !isAdult;
    if (!isAdult) return;
    var s = currentTimerMs() / 1000;
    if (out) {
      if (timerRunning) {
        out.textContent = s.toFixed(1) + ' s' + (s >= 2.5 ? ' (2.5+ s)' : '');
        out.setAttribute('data-timer-state', s >= 2.5 ? 'slow' : 'running');
      } else if (speechPlaying) {
        out.textContent = '0.0 s \u00b7 Listening\u2026';
        out.setAttribute('data-timer-state', 'listening');
      } else if (timerAccumMs > 0) {
        out.textContent = s.toFixed(1) + ' s' + (s >= 2.5 ? ' (2.5+ s)' : '') + ' \u00b7 Paused';
        out.setAttribute('data-timer-state', s >= 2.5 ? 'slow' : 'paused');
      } else {
        out.textContent = '0.0 s \u00b7 Ready';
        out.setAttribute('data-timer-state', 'ready');
      }
    }
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', timerRunning ? 'true' : 'false');
      toggleBtn.textContent = timerRunning ? 'Stop timer (T)' : (timerAccumMs > 0 ? 'Resume timer (T)' : 'Start timer (T)');
    }
    if (autoBtn) {
      autoBtn.setAttribute('aria-pressed', autoPlayVoice ? 'true' : 'false');
      autoBtn.textContent = autoPlayVoice ? 'Auto-play voice: On' : 'Auto-play voice: Off';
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
    if (currentMode !== 'adult') return;
    if (timerId) { window.clearInterval(timerId); timerId = null; }
    if (resetFirst) timerAccumMs = 0;
    timerRunFrom = Date.now();
    timerRunning = true;
    timerUsed = true;
    if (resetFirst || !itemStartedAt) itemStartedAt = timerRunFrom;
    renderTimerDisplay();
    timerId = window.setInterval(renderTimerDisplay, 100);
  }

  function resetTimerForItem() {
    if (timerId) { window.clearInterval(timerId); timerId = null; }
    timerRunning = false;
    timerUsed = false;
    timerAccumMs = 0;
    timerRunFrom = 0;
    itemStartedAt = Date.now();
    itemShownAt = itemStartedAt;
    firstEndAt = 0;
    itemReplays = 0;
    itemChoiceListens = 0;
    itemSlowAudio = slowAudio;
    speechPlaying = false;
    renderTimerDisplay();
    syncSlowUi();
  }

  // 2026-11-29: a student who can read answered these listening items from the printed prompt ('Say "cowboy" without
  // "boy"'). In student mode the device now says each prompt and the screen shows LISTEN_LINE in its place. Only a
  // voice that runs on this device is used (a cloud voice would send the prompt off the device). The words are printed
  // only when the device cannot say them: no on-device voice, an error, or no sound started within 4 seconds
  // (showWords). They are then printed the way a child can read them ("m · a · p", the sound "s"; api.printedPrompt)
  // with a note that an adult reads the prompt aloud. The clock of an item starts again when the first saying of its
  // prompt ends, so "quick" still means quick after hearing it. spk numbers each prompt said, so a prompt that was cut
  // off by the next one changes nothing. Adult-led mode prints the prompt with its sound notation, as before. The
  // downloaded file does the same (buildOfflineHtml in packet_sound_check_builder.js).
  var LISTEN_LINE = api && api.LISTEN_LINE ? api.LISTEN_LINE : 'Listen. Then pick your answer.';
  var spk = 0;
  var heardTimer = null;

  function printed(prompt) {
    return typeof api.printedPrompt === 'function' ? api.printedPrompt(prompt, currentMode) : prompt;
  }

  function showWords() {
    var cur = engine && engine.currentItem();
    if (cur && $('sc-prompt-text')) $('sc-prompt-text').textContent = printed(cur.item.prompt);
  }

  // The device could not say the prompt: count it, say why, and print the prompt.
  function cannotSay(why) {
    speechPlaying = false;
    audioFailures++;
    if ($('sc-run-note')) {
      $('sc-run-note').hidden = false;
      $('sc-run-note').textContent = why + ' An adult reads the prompt aloud.';
    }
    showWords();
    renderTimerDisplay();
  }

  function isSrQuiet() {
    try {
      if (window.AlloPacketUdl && typeof window.AlloPacketUdl.isScreenReaderQuiet === 'function' && window.AlloPacketUdl.isScreenReaderQuiet()) return true;
      var de = document.documentElement;
      if (de && de.dataset && (de.dataset.udlSrQuiet === '1' || de.dataset.alloSrQuiet === '1')) return true;
    } catch (_) {}
    return false;
  }

  function quiet() {
    spk++;
    if (heardTimer) { window.clearTimeout(heardTimer); heardTimer = null; }
    if (player) player.stop();
  }

  // 2026-11-30: the prompt is played from recordings made ahead of time (packets_sound_check_audio.js): its words in a
  // machine voice and its speech sounds as recorded sound clips, one after another (api.resolvePrompt,
  // api.createClipPlayer). The device voice (speakPrompt) says it only when a recording is missing or cannot play
  // (voiceFallbacks). The item's clock starts again when the last clip has ended. The downloaded file does the same.
  var bank = window.AlloSoundCheckAudio && window.AlloSoundCheckAudio.clips ? window.AlloSoundCheckAudio : null;
  var player = typeof api.createClipPlayer === 'function' ? api.createClipPlayer(window) : null;
  var voiceFallbacks = 0;
  var choiceListens = 0;
  var itemChoiceListens = 0;

  function sayPrompt(text) {
    var steps = bank && player && typeof api.resolvePrompt === 'function' ? api.resolvePrompt(text, bank) : null;
    if (!steps) { speakPrompt(text); return; }
    quiet();
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
    var my = spk;
    var student = currentMode === 'student';
    if (!student) {
      if (timerId) { window.clearInterval(timerId); timerId = null; }
      timerRunning = false;
      timerAccumMs = 0;
      timerRunFrom = 0;
    }
    if (slowAudio) { itemSlowAudio = true; slowAudioUsed = true; }
    speechPlaying = true;
    renderTimerDisplay();
    player.play(steps, {
      rate: slowAudio ? 0.75 : 1,
      end: function () {
        if (my !== spk) return;
        speechPlaying = false;
        if (!firstEndAt) { firstEndAt = Date.now(); itemStartedAt = firstEndAt; }
        if (!student) beginTimer(true);
      },
      fail: function () {
        if (my !== spk) return;
        speechPlaying = false;
        voiceFallbacks++;
        speakPrompt(text);
      },
    });
  }

  // A choice's Hear button: plays that choice (a sound clip, or the word). It is not an answer (choiceListens).
  // Pressed while the prompt is still playing, it stops the prompt, and the clock starts from then.
  function choiceClip(choice) {
    return bank && typeof api.resolveChoice === 'function' ? api.resolveChoice(choice, bank) : null;
  }
  function hearChoice(choice) {
    var clip = choiceClip(choice);
    if (!clip || !player) return;
    if (speechPlaying && !firstEndAt && currentMode === 'student') { firstEndAt = Date.now(); itemStartedAt = firstEndAt; }
    quiet();
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
    speechPlaying = false;
    choiceListens++;
    itemChoiceListens++;
    if (slowAudio) { itemSlowAudio = true; slowAudioUsed = true; }
    player.play([{ uri: clip.uri, gap: 0, ms: clip.ms }], { rate: slowAudio ? 0.75 : 1 });
  }

  function speakPrompt(text) {
    quiet();
    var my = spk;
    var student = currentMode === 'student';
    if (!student) {
      if (timerId) { window.clearInterval(timerId); timerId = null; }
      timerRunning = false;
      timerAccumMs = 0;
      timerRunFrom = 0;
    }
    try {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') {
        cannotSay('This browser has no device voice.');
        return;
      }
      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var enVoices = voices.filter(function (v) { return v && /^en/i.test(v.lang || ''); });
      // Only voices that run on this device. A cloud voice would send the prompt off the device.
      var localEn = enVoices.filter(function (v) { return v.localService === true; });
      var picked = localEn[0] || null;
      if (!picked) {
        cannotSay('This device has no built-in voice that works offline.');
        return;
      }
      window.speechSynthesis.cancel();
      var spoken = typeof api.spokenPrompt === 'function' ? api.spokenPrompt(text) : String(text || '');
      var u = new SpeechSynthesisUtterance(spoken);
      u.voice = picked;
      u.lang = picked.lang || 'en-US';
      u.rate = slowAudio ? 0.72 : 0.9;
      if (slowAudio) { itemSlowAudio = true; slowAudioUsed = true; }
      var finishSpeech = function () {
        if (my !== spk) return;
        if (heardTimer) { window.clearTimeout(heardTimer); heardTimer = null; }
        speechPlaying = false;
        if (!firstEndAt) { firstEndAt = Date.now(); itemStartedAt = firstEndAt; }
        if (!student) beginTimer(true);
      };
      u.onstart = function () {
        if (my !== spk) return;
        if (heardTimer) { window.clearTimeout(heardTimer); heardTimer = null; }
        var limitMs = Math.max(5000, Math.min(25000, Math.ceil((spoken.length * 95) / Math.max(0.5, u.rate)) + 3000));
        heardTimer = window.setTimeout(function () {
          heardTimer = null;
          if (my !== spk) return;
          try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
          finishSpeech();
        }, limitMs);
      };
      u.onend = finishSpeech;
      u.onerror = function (ev) {
        // A prompt cut off by the next one (or by the end of the check) is not a failure.
        if (my !== spk || (ev && /^(interrupted|canceled)$/.test(String(ev.error || '')))) return;
        if (heardTimer) { window.clearTimeout(heardTimer); heardTimer = null; }
        cannotSay('The device voice could not say the prompt.');
      };
      heardTimer = window.setTimeout(function () { heardTimer = null; if (my === spk) cannotSay('The device voice did not start.'); }, 4000);
      speechPlaying = true;
      renderTimerDisplay();
      window.speechSynthesis.speak(u);
    } catch (_) {
      cannotSay('The device voice could not say the prompt.');
    }
  }

  // Time from the end of the first saying of the prompt (student mode): 0 while it is still being said, null if no
  // saying of it finished (adult-led, or the voice failed). The engine's quick rule (api.isQuick) reads it.
  function msAfterAudio() {
    if (firstEndAt) return Math.max(0, Date.now() - firstEndAt);
    return speechPlaying ? 0 : null;
  }

  function withItemLog(entry) {
    entry.replays = itemReplays;
    entry.choiceListens = itemChoiceListens;
    entry.slowAudio = itemSlowAudio;
    entry.msAfterAudio = msAfterAudio();
    entry.shownAt = itemShownAt;
    return entry;
  }

  function showScreen(id) {
    ['sc-setup', 'sc-run', 'sc-done'].forEach(function (k) {
      var node = $(k);
      if (node) node.hidden = (k !== id);
    });
    var active = $(id);
    if (active) scrollIntoViewRespectingMotion(active, { behavior: 'smooth', block: 'start' });
  }

  function renderItem() {
    if (!engine) return;
    disarmStop();
    quiet();
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
    if ($('sc-run-note')) { $('sc-run-note').hidden = true; $('sc-run-note').textContent = ''; }
    var cur = engine.currentItem();
    if (!cur) { renderSummary(); return; }
    if ($('sc-undo')) $('sc-undo').hidden = !(currentMode === 'adult' && cur.itemNumber > 1);
    $('sc-run-level').textContent = 'Level ' + cur.level + ' — ' + cur.levelInfo.name;
    $('sc-run-meta').textContent = 'Item ' + (cur.indexInLevel + 1) + ' of ' + cur.ofInLevel + ' at this level · Question ' + cur.itemNumber + ' overall';
    // In student mode the prompt is said, not printed (see speakPrompt). The adult's screen keeps the sound notation.
    $('sc-prompt-text').textContent = currentMode === 'student' ? LISTEN_LINE : printed(cur.item.prompt);

    if ($('sc-prompt-label')) $('sc-prompt-label').hidden = currentMode !== 'adult';
    var hint = $('sc-answer-hint');
    var adultRow = $('sc-adult-controls');
    var studentBox = $('sc-student-choices');
    if (currentMode === 'adult') {
      hint.hidden = false;
      hint.textContent = 'Expected answer: ' + cur.item.answer;
      adultRow.hidden = false;
      studentBox.hidden = true;
      studentBox.textContent = '';
    } else {
      hint.hidden = true;
      adultRow.hidden = true;
      hint.textContent = '';
      studentBox.hidden = false;
      studentBox.textContent = '';
      // Fisher-Yates shuffle so the correct answer never sits in a predictable slot cycle.
      var choices = typeof api.shuffleChoices === 'function' ? api.shuffleChoices(cur.item.choices) : cur.item.choices.slice();
      var correctSlot = choices.indexOf(cur.item.answer) + 1;
      choices.forEach(function (choice, idx) {
        var label = typeof api.formatChoiceLabel === 'function' ? api.formatChoiceLabel(choice, 'student') : choice;
        var btn = el('button', 'btn sc-choice-btn', label);
        btn.type = 'button';
        btn.setAttribute('data-sc-choice', String(idx + 1));
        btn.addEventListener('click', function () {
          var elapsed = Date.now() - itemStartedAt;
          engine.record(withItemLog({
            correct: choice === cur.item.answer,
            response: choice,
            ms: elapsed,
            choicePositions: choices,
            correctSlot: correctSlot,
          }));
          renderItem();
          // The answer buttons were rebuilt: put the focus on the screen heading (the level being checked).
          var head = $('sc-run-level');
          if (head && $('sc-run') && !$('sc-run').hidden) { try { head.focus({ preventScroll: true }); } catch (_) { try { head.focus(); } catch (_2) {} } }
        });
        // 2026-11-30: a Hear button before each choice that has a recording (it comes first in the keyboard order).
        if (!choiceClip(choice)) { studentBox.appendChild(btn); return; }
        var hear = el('button', 'btn sc-hear-btn', api.SPEAKER_GLYPH || 'Hear');
        hear.type = 'button';
        hear.setAttribute('aria-label', 'Hear choice: ' + label);
        hear.title = 'Hear this choice';
        hear.addEventListener('click', function () { hearChoice(choice); });
        var pair = el('div', 'sc-choice-pair');
        pair.appendChild(hear);
        pair.appendChild(btn);
        studentBox.appendChild(pair);
      });
    }
    resetTimerForItem();
    if (!isSrQuiet() && (currentMode === 'student' || (currentMode === 'adult' && autoPlayVoice))) sayPrompt(cur.item.prompt);
  }

  var SC_STATUS_SYMBOLS = {
    solid: '\u2713',
    accurate_slow: '\u25D0',
    teach_next: '\u25B8',
  };

  function statusLabel(st) {
    if (st === 'solid') return 'Solid and quick';
    if (st === 'accurate_slow') return 'Accurate, building speed';
    return 'Teach next';
  }

  function renderSummary() {
    stopTimer();
    quiet();
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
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
      audioFailures: audioFailures,
      voiceFallbacks: voiceFallbacks,
      choiceListens: choiceListens,
      slowAudioUsed: slowAudioUsed,
      homeLanguageOn: !!(currentBiPack() && biOn),
    });

    showScreen('sc-done');
    if ($('sc-done-said')) $('sc-done-said').textContent = '';
    var hideTeacher = currentMode === 'student';
    if ($('sc-done-title')) $('sc-done-title').textContent = hideTeacher ? 'All done!' : 'Check summary';
    if ($('sc-student-done-msg')) $('sc-student-done-msg').hidden = !hideTeacher;
    if ($('sc-teacher-summary')) $('sc-teacher-summary').open = !hideTeacher;
    ['sc-open-results', 'sc-download-docx', 'sc-copy-summary', 'sc-print-summary', 'sc-make-practice', 'sc-open-script', 'sc-open-teach', 'sc-download-sound-wall', 'sc-word-cards', 'sc-copy-missed', 'sc-spelling-live', 'sc-chain-live'].forEach(function (id) {
      if ($(id)) $(id).hidden = hideTeacher;
    });
    $('sc-done-lead').textContent = codeName + ' · Form ' + sum.form + ' · ' + sum.totalRight + ' of ' + sum.itemsGiven + ' right (' + sum.totalAutomatic + ' quick, under 2.5 seconds).';

    var list = $('sc-levels-summary');
    list.textContent = '';
    sum.levelsChecked.forEach(function (row) {
      var card = el('div', 'sc-level-row sc-status-' + row.status);
      card.setAttribute('data-sc-mastery-cue', String(row.status || 'teach_next'));
      card.appendChild(el('strong', '', 'Level ' + row.level + ': ' + row.info.name));
      var badge = el('span', 'sc-badge');
      badge.setAttribute('data-sc-mastery-cue', String(row.status || 'teach_next'));
      var sym = el('span', 'sc-cue', (SC_STATUS_SYMBOLS[row.status] || '\u25B8') + ' ');
      sym.setAttribute('aria-hidden', 'true');
      badge.appendChild(sym);
      badge.appendChild(document.createTextNode(statusLabel(row.status)));
      card.appendChild(badge);
      card.appendChild(el('span', 'hint', row.right + '/' + row.given + ' right · ' + row.automatic + ' quick'));
      list.appendChild(card);
    });
    announce('Sound Skills Check summary ready: ' + sum.totalRight + ' of ' + sum.itemsGiven + ' right.');

    var nextBox = $('sc-next-box');
    nextBox.textContent = '';
    var scLangVal = ($('sc-lang') && $('sc-lang').value) ? String($('sc-lang').value).trim().toLowerCase() : '';
    var scL1Param = /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(scLangVal) ? ('&l1=' + encodeURIComponent(scLangVal)) : '';
    var scMissedWords = [];
    if (Array.isArray(sum.history)) {
      var seenScMissed = Object.create(null);
      sum.history.forEach(function (it) {
        if (!it || it.correct) return;
        var clean = String(it.word || '').trim();
        var low = clean.toLowerCase();
        if (!clean || !/^[A-Za-z][A-Za-z'-]{1,23}$/.test(clean) || seenScMissed[low] || scMissedWords.length >= 16) return;
        seenScMissed[low] = true;
        scMissedWords.push(clean);
      });
    }
    var scRehearsePrefix = scMissedWords.length ? ('rehearse=' + encodeURIComponent(scMissedWords.join(',')) + '&') : '';
    var SC_DI_CUES = {
      1: 'I do: Clap each syllable beat clearly (cow · boy). We do: Clap and drop one part together. You do: Student claps and says the remaining part.',
      2: 'I do: Emphasize the shared ending rime aloud on both words. We do: Say the rhyming pair together. You do: Student picks the matching rhyme.',
      3: 'I do: Say the word and clip the first sound cleanly (no extra "uh"). We do: Say the first sound together. You do: Student gives the first sound alone.',
      4: 'I do: Stretch the word slowly and spotlight the middle or ending sound. We do: Say the target sound together. You do: Student names the sound alone.',
      5: 'I do: Slide continuous sounds together without pausing, or tap one finger per sound. We do: Blend or tap together. You do: Student blends or taps solo.',
      6: 'I do: Tap both consonant sounds in the blend clearly so neither drops. We do: Say and map every sound together. You do: Student maps all sounds independently.',
      7: 'I do: Show which sound moves out and which sound moves in. We do: Make the sound swap together. You do: Student says the new word cleanly.',
    };
    if (sum.teachNext) {
      var info = sum.teachNext.info;
      nextBox.appendChild(el('h3', '', 'Suggested next step: Level ' + info.level + ' — ' + info.name));
      nextBox.appendChild(el('p', '', info.description + ' Recommended phonics and sound activities: ' + info.activityNames.join(', ') + '.'));
      var scCue = SC_DI_CUES[info.level] || '';
      if (scCue) {
        var scCueP = el('p', 'hint', 'Direct Instruction routine (I do, we do, you do): ' + scCue);
        scCueP.setAttribute('data-sc-di-cue', '1');
        nextBox.appendChild(scCueP);
      }
      var link = $('sc-make-practice');
      var scriptLink = $('sc-open-script');
      var teachLink = $('sc-open-teach');
      var wantsWordsTeach = scMissedWords.length > 0 || (Array.isArray(info.activities) && info.activities.some(function (a) {
        return a === 'blending' || a === 'segmentation' || a === 'decoding' || a === 'word_families';
      }));
      // 2026-12-07: a level that names a help mode (level 7: Dynamic practice) opens the maker with it chosen.
      if (link) link.href = 'packets-make.html#' + scRehearsePrefix + 'activities=' + encodeURIComponent(info.activities.join(',')) + (info.helpMode === 'dynamic' ? '&help=dynamic' : '') + scL1Param;
      if (scriptLink) scriptLink.href = 'packets-make.html#' + scRehearsePrefix + 'activities=' + encodeURIComponent(info.activities.join(',')) + (info.helpMode === 'dynamic' ? '&help=dynamic' : '') + scL1Param + '&script=1';
      if (teachLink) teachLink.href = 'packets-make.html#' + scRehearsePrefix + 'activities=' + encodeURIComponent(info.activities.join(',')) + scL1Param + (wantsWordsTeach ? '&teach=words' : '&teach=1');
    } else {
      nextBox.appendChild(el('h3', '', 'All checked levels were solid and quick'));
      nextBox.appendChild(el('p', '', 'No lower sound skill was missed in this check. Continue with decoding, spelling, or reading practice.'));
      if (!hideTeacher) {
        var scAdvLearnerHash = codeName ? ('#learners=' + encodeURIComponent(codeName)) : '';
        var scAdvWrap = el('p', 'actions');
        var scVocabLink = el('a', 'btn btn-small', 'Open Vocabulary Teacher script');
        scVocabLink.setAttribute('data-sc-vocab-script', '1');
        scVocabLink.href = scMissedWords.length
          ? ('packets-vocab.html#rehearse=' + encodeURIComponent(scMissedWords.slice(0, 12).join(',')) + '&script=1')
          : 'packets-vocab.html#practice-mode&script=1';
        scAdvWrap.appendChild(scVocabLink);
        var scMazeLink = el('a', 'btn btn-small', 'Open Maze Reading Teacher script');
        scMazeLink.setAttribute('data-sc-maze-script', '1');
        scMazeLink.href = 'packets-maze.html#practice-mode&script=1';
        scAdvWrap.appendChild(scMazeLink);
        var scFluencyLive = el('a', 'btn btn-small', 'Teach fluency live');
        scFluencyLive.setAttribute('data-sc-fluency-live', '1');
        scFluencyLive.href = 'packets-fluency-teach.html' + scAdvLearnerHash;
        scFluencyLive.target = '_blank';
        scFluencyLive.rel = 'noopener';
        scAdvWrap.appendChild(scFluencyLive);
        nextBox.appendChild(scAdvWrap);
      }
      var resetLink = $('sc-make-practice');
      var resetScriptLink = $('sc-open-script');
      var resetTeachLink = $('sc-open-teach');
      if (resetLink) resetLink.href = scRehearsePrefix ? ('packets-make.html#' + scRehearsePrefix.slice(0, -1) + scL1Param) : (scL1Param ? ('packets-make.html#' + scL1Param.slice(1)) : 'packets-make.html');
      if (resetScriptLink) resetScriptLink.href = 'packets-make.html#' + scRehearsePrefix + 'script=1' + scL1Param;
      if (resetTeachLink) resetTeachLink.href = 'packets-make.html#' + scRehearsePrefix + (scMissedWords.length ? 'teach=words' : 'teach=1') + scL1Param;
    }
    var scAcc = sum.itemsGiven > 0 ? (sum.totalRight / sum.itemsGiven) : 0;
    var scPathStep = scAcc < 0.75 ? 1 : 2;
    var scStudentParam = codeName ? ('&student=' + encodeURIComponent(codeName)) : '';
    var scPathLangParam = scL1Param ? ('&lang=' + encodeURIComponent(scLangVal)) : '';
    var scPathZenHref = 'packets-pathway.html#from=sound_check&step=' + scPathStep + scStudentParam + '&zen=1' + scPathLangParam;
    var scPathTeacherHref = 'packets-pathway.html#from=sound_check&step=' + scPathStep + scStudentParam + '&zen=0' + scPathLangParam;
    var scPathWrap = el('p', 'actions');
    var scPathLink = el('a', 'btn btn-small', 'Continue in Guided Reading Pathway (Step ' + scPathStep + ' \u00b7 Student Focus)');
    scPathLink.id = 'sc-pathway-link';
    scPathLink.setAttribute('data-sc-guided-pathway', '1');
    scPathLink.href = scPathZenHref;
    scPathWrap.appendChild(scPathLink);
    if (!hideTeacher) {
      var scPathTeacher = el('a', 'btn btn-small', 'Open Pathway Teacher View (Step ' + scPathStep + ')');
      scPathTeacher.setAttribute('data-sc-guided-pathway-teacher', '1');
      scPathTeacher.href = scPathTeacherHref;
      scPathWrap.appendChild(scPathTeacher);
    }
    nextBox.appendChild(scPathWrap);
    var scDoneAnchor = $('sc-make-practice') || $('sc-restart');
    if (scDoneAnchor && scDoneAnchor.parentNode) {
      var scDonePath = $('sc-done-pathway');
      if (!scDonePath) {
        scDonePath = el('a', 'btn', 'Continue in Guided Reading Pathway');
        scDonePath.id = 'sc-done-pathway';
        scDonePath.setAttribute('data-sc-continue-pathway', '1');
        scDoneAnchor.parentNode.insertBefore(scDonePath, scDoneAnchor);
      }
      scDonePath.href = scPathZenHref;
      scDonePath.textContent = hideTeacher
        ? 'Continue in Guided Reading Pathway'
        : ('Continue in Guided Reading Pathway (Step ' + scPathStep + ')');
    }
    // 2026-12-13 (Wave 21): Mount teacher-only Word-Card DI drill and Copy missed words beside #sc-open-teach
    // whenever missed words are present (hidden when hideTeacher is true or zero words were missed).
    var scHostAnchor = $('sc-open-teach') || $('sc-open-script') || $('sc-make-practice');
    if (scHostAnchor && scHostAnchor.parentNode) {
      var scWordCards = $('sc-word-cards');
      if (!scWordCards) {
        scWordCards = document.createElement('a');
        scWordCards.id = 'sc-word-cards';
        scWordCards.className = 'btn btn-small';
        scWordCards.target = '_blank';
        scWordCards.rel = 'noopener';
        scWordCards.setAttribute('data-sc-word-cards', '1');
        scWordCards.textContent = 'Word-Card DI drill';
        scHostAnchor.parentNode.insertBefore(scWordCards, scHostAnchor.nextSibling);
      }
      scWordCards.href = scMissedWords.length
        ? ('packets-present-export.html#words=' + encodeURIComponent(scMissedWords.join(',')) + '&script=1')
        : 'packets-present-export.html#script=1';
      scWordCards.hidden = hideTeacher || !scMissedWords.length;

      var scCopyMissed = $('sc-copy-missed');
      if (!scCopyMissed) {
        scCopyMissed = document.createElement('button');
        scCopyMissed.type = 'button';
        scCopyMissed.id = 'sc-copy-missed';
        scCopyMissed.className = 'btn btn-text btn-small';
        scCopyMissed.setAttribute('data-sc-copy-missed', '1');
        scCopyMissed.textContent = 'Copy missed words';
        scCopyMissed.addEventListener('click', function () {
          var payload = scCopyMissed.getAttribute('data-words') || '';
          if (!payload) return;
          var okDone = function () {
            scCopyMissed.textContent = 'Copied';
            window.setTimeout(function () { scCopyMissed.textContent = 'Copy missed words'; }, 2000);
          };
          copyTextSafe(payload, okDone);
        });
        scHostAnchor.parentNode.insertBefore(scCopyMissed, scWordCards.nextSibling);
      }
      scCopyMissed.setAttribute('data-words', scMissedWords.join(', '));
      scCopyMissed.hidden = hideTeacher || !scMissedWords.length;
    }
    syncBiUi();
    // 2026-12-13 (Wave 31): Mount teacher-only live Teach-Studio bridges (Spelling & Word-Chaining)
    if (scHostAnchor && scHostAnchor.parentNode) {
      var scCodeTail = codeName ? ('&learners=' + encodeURIComponent(codeName)) : '';
      var scMissedSlice = scMissedWords.slice(0, 12);
      var scAfterNode = $('sc-copy-missed') || $('sc-word-cards') || scHostAnchor;
      var scSpLive = $('sc-spelling-live');
      if (!scSpLive) {
        scSpLive = document.createElement('a');
        scSpLive.id = 'sc-spelling-live';
        scSpLive.className = 'btn btn-small';
        scSpLive.target = '_blank';
        scSpLive.rel = 'noopener';
        scSpLive.setAttribute('data-sc-spelling-live', '1');
        scSpLive.textContent = 'Teach spelling live';
        scHostAnchor.parentNode.insertBefore(scSpLive, scAfterNode.nextSibling);
      }
      scSpLive.href = scMissedSlice.length
        ? ('packets-spelling-teach.html#words=' + encodeURIComponent(scMissedSlice.join(',')) + scCodeTail)
        : 'packets-spelling-teach.html';
      scSpLive.hidden = hideTeacher || !scMissedSlice.length;

      var scChLive = $('sc-chain-live');
      if (!scChLive) {
        scChLive = document.createElement('a');
        scChLive.id = 'sc-chain-live';
        scChLive.className = 'btn btn-small';
        scChLive.target = '_blank';
        scChLive.rel = 'noopener';
        scChLive.setAttribute('data-sc-chain-live', '1');
        scChLive.textContent = 'Word-chaining live';
        scHostAnchor.parentNode.insertBefore(scChLive, scSpLive.nextSibling);
      }
      scChLive.href = scMissedSlice.length >= 2
        ? ('packets-chain-teach.html#words=' + encodeURIComponent(scMissedSlice.join(',')) + scCodeTail)
        : 'packets-chain-teach.html';
      scChLive.hidden = hideTeacher || scMissedSlice.length < 2;
    }
    renderSummaryQr();
    // 2026-11-29: mention the QR code only when one is on screen.
    if ($('sc-student-done-msg')) {
      var qrShown = !!($('sc-qr-wrap') && !$('sc-qr-wrap').hidden);
      $('sc-student-done-msg').textContent = qrShown
        ? 'All done! Press Save my results, or show the QR code to your teacher.'
        : 'All done! Press Save my results.';
    }
    function focusNoScroll(node) {
      if (!node || typeof node.focus !== 'function') return;
      try { node.focus({ preventScroll: true }); } catch (_) { try { node.focus(); } catch (_) {} }
    }
    focusNoScroll($('sc-done-title'));
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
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
      try { a.click(); } finally { a.remove(); }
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
    var btn = $('sc-batch-zip');
    var status = $('sc-batch-status');
    var area = $('sc-batch-names');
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
    var baseForm = ($('sc-form') && $('sc-form').value) || 'A';
    var startLevel = Number(($('sc-start') && $('sc-start').value) || 3);
    var modeEl = document.querySelector('input[name="sc-mode"]:checked');
    var mode = modeEl ? modeEl.value : 'adult';
    var homeLang = selectedHomeLang();
    var qrPub = autoQr && autoQr.isOn() ? autoQr.getPublicKey() : '';
    var qrFp = autoQr && autoQr.isOn() ? autoQr.getFingerprint() : '';
    var rotate = !!($('sc-batch-rotate') && $('sc-batch-rotate').checked);
    var forms = ['A', 'B', 'C'];
    var startIdx = Math.max(0, forms.indexOf(baseForm));

    if (btn) btn.disabled = true;
    try {
      var zip = zipMod.create();
      var usedFiles = Object.create(null);
      var usedForms = Object.create(null);
      var csvRows = [
        ['student_code', 'form', 'start_level', 'mode', 'home_language', 'sealed_qr_key', 'file_name'].map(csvCell).join(','),
      ];
      names.forEach(function (studentCode, i) {
        var assignedForm = rotate ? forms[(startIdx + i) % forms.length] : baseForm;
        var built = api.buildOfflineHtml({
          form: assignedForm,
          startLevel: startLevel,
          mode: mode,
          autoPlayVoice: $('sc-autoplay-setup') ? !!$('sc-autoplay-setup').checked : autoPlayVoice,
          slowAudio: slowAudio,
          homeLang: homeLang,
          studentCode: studentCode,
          qrPublicKey: qrPub,
          qrCrypto: window.AlloPacketQrCrypto,
          includeAttribution: !$('sc-include-attribution') || !!$('sc-include-attribution').checked,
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
        usedForms[assignedForm] = true;
        zip.add(fname, built.html);
        csvRows.push([
          studentCode,
          assignedForm,
          String(startLevel),
          mode,
          homeLang || 'en',
          qrFp || '',
          fname,
        ].map(csvCell).join(','));
      });
      zip.add('Teacher-Form-Key.csv', '\uFEFF' + csvRows.join('\r\n') + '\r\n');
      var zipBlob = new Blob(zip.finish(), { type: 'application/zip' });
      var zipName = 'Sound-Skills-Check-' + (mode === 'adult' ? 'Adult-Led' : 'Student') + '-Class-Batch.zip';
      downloadBlob(zipName, zipBlob);
      var formCount = Object.keys(usedForms).length;
      if (status) {
        status.textContent = 'Saved ' + zipName + ' (' + names.length + (mode === 'adult' ? ' adult-led ' : ' student ') + (names.length === 1 ? 'file' : 'files') + ' across ' + formCount + ' ' + (formCount === 1 ? 'form' : 'forms') + ' + Teacher-Form-Key.csv' + (qrFp ? ', sealed QR key ' + qrFp : '') + ').';
      }
    } catch (_) {
      if (status) status.textContent = 'Could not build the class batch ZIP on this browser.';
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function syncSetupMode() {
    var selected = document.querySelector('input[name="sc-mode"]:checked');
    var student = !!(selected && selected.value === 'student');
    if ($('sc-autoplay-setup-wrap')) $('sc-autoplay-setup-wrap').hidden = student;
    if ($('sc-student-timing')) $('sc-student-timing').hidden = !student;
    if ($('sc-file-role')) $('sc-file-role').textContent = student
      ? 'Student check. Give the student this screen or their own file. They listen and choose an answer.'
      : 'Adult-led check. Keep this screen and file with you. They show the expected answers.';
    if ($('sc-begin')) $('sc-begin').textContent = student ? 'Start student check' : 'Start adult-led check';
    if ($('sc-save-offline')) $('sc-save-offline').textContent = student ? 'Save student file (.html)' : 'Save adult-led file (.html)';
    if ($('sc-batch-role')) $('sc-batch-role').textContent = student
      ? 'Give each student only their own HTML file.'
      : 'Use these files yourself. They include the expected answers.';
    if ($('sc-batch-zip')) $('sc-batch-zip').textContent = student ? 'Download student checks (.zip)' : 'Download adult-led checks (.zip)';
  }

  function applySetup(cfg, note) {
    if (!cfg || typeof cfg !== 'object') return;
    if (cfg.form && $('sc-form') && ['A', 'B', 'C'].indexOf(String(cfg.form).toUpperCase()) >= 0) {
      $('sc-form').value = String(cfg.form).toUpperCase();
    }
    if (cfg.startLevel && $('sc-start')) {
      var lv = Math.max(1, Math.min(7, Math.round(Number(cfg.startLevel) || 3)));
      $('sc-start').value = String(lv);
    }
    if (cfg.mode === 'student' || cfg.mode === 'adult') {
      var radio = document.querySelector('input[name="sc-mode"][value="' + cfg.mode + '"]');
      if (radio) radio.checked = true;
    }
    if (typeof cfg.autoPlayVoice === 'boolean') {
      autoPlayVoice = cfg.autoPlayVoice;
      if ($('sc-autoplay-setup')) $('sc-autoplay-setup').checked = autoPlayVoice;
    }
    if (typeof cfg.slowAudio === 'boolean') {
      slowAudio = cfg.slowAudio;
      syncSlowUi();
    }
    syncSetupMode();
    var langPick = cfg.homeLang !== undefined ? cfg.homeLang
      : (cfg.bilingualLang !== undefined ? cfg.bilingualLang
        : (Array.isArray(cfg.homeLanguages) && cfg.homeLanguages.length ? cfg.homeLanguages[0] : undefined));
    if (langPick !== undefined && $('sc-lang')) {
      $('sc-lang').value = String(langPick || '');
      biOn = true;
      syncBiUi();
    }
    if (typeof cfg.stationMode === 'boolean' && $('sc-station-mode')) {
      $('sc-station-mode').checked = cfg.stationMode;
    }
    if ($('sc-batch-names')) {
      if (Array.isArray(cfg.studentCodes) && cfg.studentCodes.length) {
        $('sc-batch-names').value = cfg.studentCodes.filter(Boolean).join('\n');
      } else if (typeof cfg.learner === 'string' && cfg.learner.trim()) {
        $('sc-batch-names').value = cfg.learner.trim();
      }
    }
    showScreen('sc-setup');
    if (note && $('sc-setup-said')) $('sc-setup-said').textContent = note;
    syncBiUi();
    syncReadinessBar();
  }

  function syncReadinessBar(bytes) {
    var handoff = window.AlloPacketHandoff;
    var anchor = $('sc-save-offline') && $('sc-save-offline').parentNode;
    if (!handoff || typeof handoff.renderReadinessBar !== 'function' || !anchor) return;
    var form = ($('sc-form') && $('sc-form').value) || 'A';
    var start = Number(($('sc-start') && $('sc-start').value) || 3);
    var modeEl = document.querySelector('input[name="sc-mode"]:checked');
    var modeLabel = modeEl && modeEl.value === 'student' ? 'Student 4-choice' : 'Adult-led';
    var homeLang = selectedHomeLang();
    handoff.renderReadinessBar(anchor, {
      bytes: bytes || 0,
      homeLanguages: homeLang ? [homeLang] : [],
      stationMode: !!($('sc-station-mode') && $('sc-station-mode').checked),
      qrSealed: !!(autoQr && typeof autoQr.isOn === 'function' && autoQr.isOn()),
      extra: 'Form ' + form + ' \u00b7 Level ' + start + ' \u00b7 ' + modeLabel,
    });
  }

  function reopenBytes(bytes) {
    var reopen = window.AlloPacketReopen;
    var verify = window.AlloPacketVerify;
    if (!reopen || typeof reopen.readSoundCheck !== 'function' || !verify) return;
    var res = reopen.readSoundCheck(bytes, { verify: verify });
    if (!res.ok) {
      if ($('sc-setup-said')) $('sc-setup-said').textContent = res.why || 'That file was not made with Sound Skills Check.';
      return;
    }
    var sc = Object.assign({}, res.soundCheck, res.learner ? { learner: res.learner } : {});
    applySetup(sc, 'Opened Form ' + sc.form + ' (starts at Level ' + sc.startLevel + ', ' + (sc.mode === 'student' ? 'student 4-choice mode' : 'adult-led mode') + ').');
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
        if (draft && draft.kind === 'sound_check') {
          applySetup(draft, 'Loaded starter setup: Form ' + (draft.form || 'A') + ', Level ' + (draft.startLevel || 3) + '.');
        }
      }).catch(function () {});
    }
  }

  function setupSoundDraft() {
    var h = window.AlloPacketTeacherDrafts;
    if (!h) return;
    h.mount({ editor: 'sound-check', host: 'sc-setup',
      fields: 'sc-form sc-start sc-lang sc-station-mode sc-include-attribution sc-batch-rotate sc-autoplay-setup',
      clear: 'sc-adj sc-animal sc-batch-names',
      capture: function () {
        var radio = document.querySelector('input[name="sc-mode"]:checked');
        return { mode: radio && radio.value === 'adult' ? 'adult' : 'student', slowAudio: !!slowAudio };
      },
      validate: function (s) { return h.shape(s, { mode: '', slowAudio: false }) && /^(student|adult)$/.test(s.mode); },
      apply: function (s) {
        applySetup({ mode: s.mode, slowAudio: s.slowAudio, homeLang: selectedHomeLang(), autoPlayVoice: !!$('sc-autoplay-setup').checked });
      },
      note: 'This saves the selected form and setup. Use the prompt recordings included with the tool. Live scores and student codes stay separate.' });
  }
  function wire() {
    fillCodeNames();
    setupSoundDraft();
    // Asked for once here, so the list of voices is ready by the first question (Chrome fills it a moment after the first ask).
    try { if (window.speechSynthesis && window.speechSynthesis.getVoices) window.speechSynthesis.getVoices(); } catch (_) {}
    var handoff = window.AlloPacketHandoff;
    if (handoff && typeof handoff.mountStep3AutoQrToggle === 'function' && $('sc-qr-anchor')) {
      autoQr = handoff.mountStep3AutoQrToggle($('sc-qr-anchor'), { onChange: function () { syncReadinessBar(); } });
    }
    if (handoff && typeof handoff.mountBatchListHelper === 'function' && $('sc-batch-names')) {
      handoff.mountBatchListHelper($('sc-batch-names'), { maxNames: 40 });
    }
    if ($('sc-batch-zip')) {
      $('sc-batch-zip').addEventListener('click', runBatchZip);
    }
    ['sc-form', 'sc-start', 'sc-station-mode'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('change', function () {
        syncReadinessBar();
        if (id === 'sc-form') announce('Selected Form ' + ($(id).value || 'A') + '.');
        else if (id === 'sc-start') announce('Selected starting level ' + ($(id).value || '3') + '.');
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="sc-mode"]'), function (r) {
      r.addEventListener('change', function () {
        syncSetupMode();
        if ($('sc-setup-said')) $('sc-setup-said').textContent = '';
        if ($('sc-batch-status')) $('sc-batch-status').textContent = '';
        syncReadinessBar();
        announce(r.value === 'student' ? 'Switched to Student 4-choice mode.' : 'Switched to Adult-led mode.');
      });
    });
    var savedPrefs = readScPrefs();
    if (savedPrefs) {
      if (typeof savedPrefs.autoPlayVoice === 'boolean') autoPlayVoice = savedPrefs.autoPlayVoice;
      if (typeof savedPrefs.slowAudio === 'boolean') slowAudio = savedPrefs.slowAudio;
    }
    cvdPalette = readScCvdPref();
    if ($('sc-autoplay-setup')) {
      if (savedPrefs && typeof savedPrefs.autoPlayVoice === 'boolean') {
        $('sc-autoplay-setup').checked = autoPlayVoice;
      } else {
        autoPlayVoice = !!$('sc-autoplay-setup').checked;
      }
      $('sc-autoplay-setup').addEventListener('change', function () {
        autoPlayVoice = !!$('sc-autoplay-setup').checked;
        writeScPrefs();
      });
    }
    syncSlowUi();
    syncSetupMode();
    if ($('sc-lang')) {
      $('sc-lang').addEventListener('change', function () {
        biOn = true;
        syncBiUi();
        syncReadinessBar();
      });
    }
    syncBiUi();
    syncReadinessBar();
    if ($('sc-bi-toggle')) {
      $('sc-bi-toggle').addEventListener('click', function () {
        biOn = !biOn;
        syncBiUi();
      });
    }
    var scAudioPromise = null;
    function ensureSoundCheckAudio() {
      if (window.AlloSoundCheckAudio && window.AlloSoundCheckAudio.clips) return Promise.resolve(window.AlloSoundCheckAudio);
      if (typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || ''))) return Promise.resolve(null);
      if (scAudioPromise) return scAudioPromise;
      scAudioPromise = new Promise(function (resolve) {
        var settled = false, sc = null, timer = 0;
        var clearT = function () { if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; } };
        var finish = function () {
          if (settled) return;
          settled = true;
          clearT();
          var mod = window.AlloSoundCheckAudio && window.AlloSoundCheckAudio.clips ? window.AlloSoundCheckAudio : null;
          if (!mod) { scAudioPromise = null; try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {} }
          resolve(mod);
        };
        try {
          sc = document.createElement('script');
          sc.src = 'packets_sound_check_audio.js';
          sc.async = true;
          sc.setAttribute('data-allo-sc-audio', '1');
          sc.onload = finish;
          sc.onerror = finish;
          (document.head || document.body || document.documentElement).appendChild(sc);
          if (typeof window.setTimeout === 'function') timer = window.setTimeout(finish, 12000);
        } catch (_) {
          finish();
        }
      });
      return scAudioPromise;
    }

    $('sc-begin').addEventListener('click', function () {
      if (!selectedCodeName()) {
        if ($('sc-setup-said')) $('sc-setup-said').textContent = 'Pick both words of the student code name before starting.';
        var targetSel = ($('sc-adj') && $('sc-adj').value) ? $('sc-animal') : $('sc-adj');
        if (targetSel && typeof targetSel.focus === 'function') targetSel.focus();
        return;
      }
      var beginCheckNow = function () {
        syncSetupMode();
        if ($('sc-setup-said')) $('sc-setup-said').textContent = '';
        var form = ($('sc-form') && $('sc-form').value) || 'A';
        var start = Number(($('sc-start') && $('sc-start').value) || 3);
        var modeEl = document.querySelector('input[name="sc-mode"]:checked');
        currentMode = modeEl ? modeEl.value : 'adult';
        if ($('sc-autoplay-setup')) autoPlayVoice = !!$('sc-autoplay-setup').checked;
        replays = 0;
        audioFailures = 0;
        voiceFallbacks = 0;
        choiceListens = 0;
        slowAudioUsed = slowAudio;
        if ($('sc-speak')) $('sc-speak').textContent = currentMode === 'student' ? 'Hear it again (R)' : 'Read prompt aloud (R)';
        engine = api.createAdaptiveEngine({ form: form, startLevel: start, mode: currentMode });
        startedAt = Date.now();
        showScreen('sc-run');
        syncBiUi();
        renderItem();
        try { $('sc-run-level').focus({ preventScroll: true }); } catch (_) { try { $('sc-run-level').focus(); } catch (_) {} }
      };
      if ((window.AlloSoundCheckAudio && window.AlloSoundCheckAudio.clips) || (typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || '')))) {
        beginCheckNow();
      } else {
        if ($('sc-setup-said')) $('sc-setup-said').textContent = 'Loading sound recordings\u2026';
        ensureSoundCheckAudio().then(beginCheckNow);
      }
    });
    if ($('sc-open-btn') && $('sc-open-file')) {
      $('sc-open-btn').addEventListener('click', function () { $('sc-open-file').click(); });
      $('sc-open-file').addEventListener('change', function () {
        var f = $('sc-open-file').files && $('sc-open-file').files[0];
        $('sc-open-file').value = '';
        if (!f || typeof f.arrayBuffer !== 'function') return;
        if (!isFileWithinLimit(f, 10 * 1024 * 1024)) {
          if ($('sc-setup-said')) $('sc-setup-said').textContent = 'That file is over 10 MB. Choose a smaller sound-check HTML file.';
          return;
        }
        f.arrayBuffer().then(function (buf) { reopenBytes(new Uint8Array(buf)); }).catch(function () {});
      });
    }
    if ($('sc-save-offline')) {
      $('sc-save-offline').addEventListener('click', function () {
        var saveOfflineNow = function () {
          var form = ($('sc-form') && $('sc-form').value) || 'A';
          var start = Number(($('sc-start') && $('sc-start').value) || 3);
          var modeEl = document.querySelector('input[name="sc-mode"]:checked');
          var mode = modeEl ? modeEl.value : 'adult';
          var homeLang = selectedHomeLang();
          var qrPub = autoQr && autoQr.isOn() ? autoQr.getPublicKey() : '';
          var stationOn = !!($('sc-station-mode') && $('sc-station-mode').checked);
          var built = api.buildOfflineHtml({
            form: form,
            startLevel: start,
            mode: mode,
            autoPlayVoice: $('sc-autoplay-setup') ? !!$('sc-autoplay-setup').checked : autoPlayVoice,
            slowAudio: slowAudio,
            homeLang: homeLang,
            studentCode: stationOn ? '' : selectedCodeName(),
            qrPublicKey: qrPub,
            qrCrypto: window.AlloPacketQrCrypto,
            stationMode: stationOn,
            includeAttribution: !$('sc-include-attribution') || !!$('sc-include-attribution').checked,
          });
          downloadFile(built.filename, built.html, 'text/html;charset=utf-8');
          syncReadinessBar(built.bytes);
          var extras = [];
          if (homeLang) extras.push('bilingual notes (' + homeLang + ')');
          if (qrPub && autoQr) extras.push('sealed QR key ' + autoQr.getFingerprint());
          if (!qrPub && autoQr && typeof autoQr.isWaiting === 'function' && autoQr.isWaiting()) extras.push('no QR code, because the QR password is not set yet');
          $('sc-setup-said').textContent = 'Saved ' + built.filename + ' (' + Math.max(1, Math.round(built.bytes / 1024)) + ' KB' + (extras.length ? ', ' + extras.join(' + ') : '') + '). ' +
            (mode === 'student' ? 'Give this file to the student.' : 'Keep this file with you. It shows the expected answers.');
          announce('Saved ' + (mode === 'student' ? 'student' : 'adult-led') + ' check file ' + built.filename + '.');
        };
        if ((window.AlloSoundCheckAudio && window.AlloSoundCheckAudio.clips) || (typeof navigator !== 'undefined' && /jsdom/i.test(String(navigator.userAgent || '')))) {
          saveOfflineNow();
        } else {
          if ($('sc-setup-said')) $('sc-setup-said').textContent = 'Loading sound recordings\u2026';
          ensureSoundCheckAudio().then(saveOfflineNow);
        }
      });
    }
    $('sc-speak').addEventListener('click', function () {
      var cur = engine && engine.currentItem();
      if (cur) { replays++; itemReplays++; sayPrompt(cur.item.prompt); }
    });
    if ($('sc-slow')) {
      $('sc-slow').addEventListener('click', function () {
        slowAudio = !slowAudio;
        syncSlowUi();
        if (slowAudio && engine) { itemSlowAudio = true; slowAudioUsed = true; }
        writeScPrefs();
      });
    }
    if ($('sc-autoplay')) {
      $('sc-autoplay').addEventListener('click', function () {
        if (currentMode !== 'adult') return;
        autoPlayVoice = !autoPlayVoice;
        if ($('sc-autoplay-setup')) $('sc-autoplay-setup').checked = autoPlayVoice;
        writeScPrefs();
        if (!autoPlayVoice && speechPlaying) {
          quiet();
          try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
          speechPlaying = false;
        } else if (autoPlayVoice && engine && !timerRunning && timerAccumMs === 0 && !speechPlaying) {
          var cur = engine.currentItem();
          if (cur) { sayPrompt(cur.item.prompt); return; }
        }
        renderTimerDisplay();
      });
    }
    if ($('sc-timer-toggle')) {
      $('sc-timer-toggle').addEventListener('click', function () {
        if (!engine || currentMode !== 'adult') return;
        if (timerRunning) {
          stopTimer();
          return;
        }
        if (speechPlaying) {
          quiet();
          try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
          speechPlaying = false;
        }
        beginTimer(false);
      });
    }
    if ($('sc-timer-reset')) {
      $('sc-timer-reset').addEventListener('click', function () {
        if (!engine || currentMode !== 'adult') return;
        if (speechPlaying) {
          quiet();
          try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
          speechPlaying = false;
        }
        beginTimer(true);
      });
    }
    $('sc-btn-quick').addEventListener('click', function () {
      if (!engine) return;
      engine.record(withItemLog({ correct: true, automatic: true, ms: recordedAdultMs() }));
      renderItem();
    });
    $('sc-btn-slow').addEventListener('click', function () {
      if (!engine) return;
      engine.record(withItemLog({ correct: true, automatic: false, ms: recordedAdultMs() }));
      renderItem();
    });
    $('sc-btn-missed').addEventListener('click', function () {
      if (!engine) return;
      engine.record(withItemLog({ correct: false, automatic: false, ms: recordedAdultMs() }));
      renderItem();
    });
    if ($('sc-undo')) {
      $('sc-undo').addEventListener('click', function () {
        if (!engine || currentMode !== 'adult' || typeof engine.undo !== 'function') return;
        engine.undo();
        renderItem();
        if ($('sc-run-note')) {
          $('sc-run-note').hidden = false;
          $('sc-run-note').textContent = 'Undid last item — re-score this prompt.';
        }
      });
    }
    if ($('sc-stop')) stopLabel = $('sc-stop').textContent;
    $('sc-stop').addEventListener('click', function () {
      if (!engine) return;
      if (currentMode === 'student') {
        if (!stopArmed) { armStop(); return; }
        // A quick double tap is not an adult's second press.
        if (Date.now() - stopArmedAt < STOP_DOUBLE_TAP_MS) return;
      }
      disarmStop();
      engine.finishEarly();
      renderSummary();
    });
    $('sc-save-csv').addEventListener('click', function () {
      if (!lastFiles) return;
      downloadFile(lastFiles.csvName, lastFiles.csvText, 'text/csv;charset=utf-8');
      markSaved();
      $('sc-done-said').textContent = 'Saved ' + lastFiles.csvName + '. You can drop it into Add up results.';
      announce('Saved ' + lastFiles.csvName + '.');
    });
    $('sc-save-json').addEventListener('click', function () {
      if (!lastFiles) return;
      downloadFile(lastFiles.jsonName, lastFiles.jsonText, 'application/json;charset=utf-8');
      markSaved();
      $('sc-done-said').textContent = 'Saved ' + lastFiles.jsonName + '. You can drop it into Add up results.';
      announce('Saved ' + lastFiles.jsonName + '.');
    });
    if ($('sc-print-summary')) {
      $('sc-print-summary').addEventListener('click', function () {
        if (typeof window.print === 'function') window.print();
      });
    }
    if ($('sc-download-sound-wall')) {
      $('sc-download-sound-wall').addEventListener('click', function () {
        var btn = $('sc-download-sound-wall');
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
          if ($('sc-done-said')) $('sc-done-said').textContent = 'Downloaded ' + res.fileName + ' (2-up printable Sound-Wall & Heart-Word Desk Card).';
        }).catch(function (err) {
          if ($('sc-done-said')) $('sc-done-said').textContent = 'Could not build Sound-Wall Desk Card: ' + String((err && err.message) || err);
        }).finally(function () { btn.disabled = false; });
      });
    }
    if ($('sc-restart')) restartLabel = $('sc-restart').textContent;
    $('sc-restart').addEventListener('click', function () {
      if (lastFiles && !resultsSaved && !leaveArmed) {
        // First press: say the results are not saved. A second press moves on anyway
        // (for example when the teacher already scanned the sealed QR code).
        leaveArmed = true;
        $('sc-restart').textContent = 'Next student anyway';
        var who = selectedCodeName() || 'This student';
        if ($('sc-done-said')) $('sc-done-said').textContent = who + '\u2019s results are not saved on this device yet. Save them first, or press Next student anyway if the QR code was already scanned.';
        return;
      }
      disarmLeave();
      resultsSaved = true;
      stopTimer();
      engine = null;
      lastFiles = null;
      lastSummary = null;
      if ($('sc-done-said')) $('sc-done-said').textContent = '';
      if ($('sc-qr-wrap')) $('sc-qr-wrap').hidden = true;
      clearCodeName();
      showScreen('sc-setup');
      if ($('sc-setup-said')) $('sc-setup-said').textContent = 'Pick the next student’s code name.';
      syncBiUi();
      var firstName = $('sc-adj');
      if (firstName && typeof firstName.focus === 'function') {
        try { firstName.focus({ preventScroll: true }); } catch (_) { try { firstName.focus(); } catch (_) {} }
      }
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
        quiet();
        try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
      });
    }
    var promptTools = document.querySelector('.sc-prompt-tools');
    if (promptTools) {
      promptTools.addEventListener('keydown', function (ev) {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'Home' && ev.key !== 'End') return;
        var btns = Array.prototype.filter.call(promptTools.querySelectorAll('button'), function (b) { return !b.hidden && !b.disabled; });
        if (!btns.length) return;
        var cur = btns.indexOf(document.activeElement);
        if (cur < 0) return;
        ev.preventDefault();
        var nextIdx = ev.key === 'Home' ? 0 : ev.key === 'End' ? btns.length - 1 : (cur + (ev.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        if (btns[nextIdx] && typeof btns[nextIdx].focus === 'function') btns[nextIdx].focus();
      });
    }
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
        var batchBox = $('sc-batch-box');
        if (batchBox && batchBox.open && document.activeElement && batchBox.contains(document.activeElement)) {
          ev.preventDefault();
          batchBox.open = false;
          var bSum = batchBox.querySelector('summary');
          if (bSum && typeof bSum.focus === 'function') bSum.focus();
          announce('Collapsed class batch section.');
          return;
        }
        if ($('sc-run-note') && !$('sc-run-note').hidden) {
          ev.preventDefault();
          $('sc-run-note').hidden = true;
          $('sc-run-note').textContent = '';
          announce('Dismissed notice.');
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
      if (!engine || ($('sc-run') && $('sc-run').hidden)) return;
      if (ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        $('sc-speak').click();
        return;
      }
      if (ev.key === 'l' || ev.key === 'L') {
        var slowBtn = $('sc-slow');
        if (slowBtn && !slowBtn.hidden && !slowBtn.disabled) {
          ev.preventDefault();
          slowBtn.click();
          return;
        }
      }
      if (currentMode === 'adult') {
        if (ev.key === 't' || ev.key === 'T') { ev.preventDefault(); if ($('sc-timer-toggle')) $('sc-timer-toggle').click(); return; }
        if (ev.key === '1' || ev.key === 'q' || ev.key === 'Q') { ev.preventDefault(); $('sc-btn-quick').click(); return; }
        if (ev.key === '2' || ev.key === 's' || ev.key === 'S') { ev.preventDefault(); $('sc-btn-slow').click(); return; }
        if (ev.key === '3' || ev.key === 'm' || ev.key === 'M') { ev.preventDefault(); $('sc-btn-missed').click(); return; }
        if ((ev.key === 'z' || ev.key === 'Z' || ev.key === 'Backspace') && $('sc-undo') && !$('sc-undo').hidden) {
          ev.preventDefault();
          $('sc-undo').click();
          return;
        }
      }
      if (currentMode === 'student' && /^[1-4]$/.test(ev.key)) {
        var btn = document.querySelector('#sc-student-choices button[data-sc-choice="' + ev.key + '"]');
        if (btn) { ev.preventDefault(); btn.click(); }
      }
    });
    if ($('forget')) {
      $('forget').addEventListener('click', function () {
        stopTimer();
        quiet();
        try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
        disarmStop();
        disarmLeave();
        engine = null;
        lastFiles = null;
        lastSummary = null;
        resultsSaved = true;
        if ($('sc-done-said')) $('sc-done-said').textContent = '';
        if ($('sc-qr-wrap')) $('sc-qr-wrap').hidden = true;
        clearCodeName();
        if ($('sc-form')) $('sc-form').value = 'A';
        if ($('sc-start')) $('sc-start').value = '3';
        if ($('sc-lang')) $('sc-lang').value = '';
        if ($('sc-station-mode')) $('sc-station-mode').checked = false;
        var adultRadio = document.querySelector('input[name="sc-mode"][value="adult"]');
        if (adultRadio) adultRadio.checked = true;
        autoPlayVoice = true;
        slowAudio = false;
        applyCvdPalette(false);
        writeScCvdPref(false);
        clearScPrefs();
        if ($('sc-autoplay-setup')) $('sc-autoplay-setup').checked = true;
        syncSlowUi();
        syncSetupMode();
        syncBiUi();
        showScreen('sc-setup');
        if ($('forget-said')) $('forget-said').textContent = 'Page choices reset.';
        announce('Page choices reset.');
      });
    }
    var onUdlSrQuiet = function () {
      if (isSrQuiet()) {
        quiet();
        speechPlaying = false;
        try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
      }
    };
    window.addEventListener('alloflow:udl-change', onUdlSrQuiet);
    window.addEventListener('alloflow-udl-change', onUdlSrQuiet);
    function formatScExaminerDirections() {
      var modeRadio = document.querySelector('input[name="sc-mode"]:checked');
      var modeVal = modeRadio ? modeRadio.value : 'adult';
      var formVal = ($('sc-form') && $('sc-form').value) || 'A';
      var startVal = ($('sc-start') && $('sc-start').value) || '3';
      var lines = [];
      lines.push('Sound Skills Check \u2014 Examiner Directions (Form ' + formVal + ', starting Level ' + startVal + ')');
      lines.push('Mode: ' + (modeVal === 'student'
        ? 'Student self-tap mode (choices 1 to 4, press R to repeat audio)'
        : 'Adult-led oral mode (Quick < 2.5 s [1], Slow 2.5+ s [2], Missed [3], T start/stop timer, R repeat, Z undo)'));
      lines.push('Say to student: "We are going to play a listening game with word sounds. Listen carefully and tell me what you hear. Take your time."');
      lines.push('Scoring guide: Tap Quick (< 2.5 s) for automatic mastery, Slow (2.5+ s) for accurate effortful responses, or Missed. Press R to repeat a prompt.');
      var biPack = currentBiPack();
      if (biPack && biPack.runNote) {
        lines.push('Home language (' + (biPack.name || biPack.nativeName || biPack.code) + '): ' + biPack.runNote);
      }
      return lines.join('\n');
    }
    function mountScDirectionsCopy() {
      var beginBtn = $('sc-begin');
      if (!beginBtn || !beginBtn.parentNode || $('sc-copy-directions')) return;
      var btn = el('button', 'btn btn-text', 'Copy examiner directions');
      btn.type = 'button';
      btn.id = 'sc-copy-directions';
      btn.setAttribute('data-copy-examiner-directions', '1');
      btn.addEventListener('click', function () {
        var text = formatScExaminerDirections();
        var onCopied = function () {
          btn.textContent = 'Copied';
          window.setTimeout(function () { btn.textContent = 'Copy examiner directions'; }, 2000);
          if ($('sc-setup-said')) $('sc-setup-said').textContent = 'Copied examiner directions to clipboard.';
        };
        copyTextSafe(text, onCopied, function () {
          if ($('sc-setup-said')) $('sc-setup-said').textContent = 'Could not copy examiner directions on this browser.';
        });
      });
      beginBtn.parentNode.appendChild(btn);
    }
    function formatScScoreSummary(sum) {
      if (!sum) return '';
      var who = selectedCodeName() || 'Student';
      var lines = [];
      lines.push('Sound Skills Check \u2014 ' + who + ' (Form ' + sum.form + ')');
      lines.push('Score: ' + sum.totalRight + ' of ' + sum.itemsGiven + ' right (' + sum.totalAutomatic + ' quick, under 2.5 seconds)');
      if (Array.isArray(sum.levelsChecked) && sum.levelsChecked.length) {
        sum.levelsChecked.forEach(function (row) {
          lines.push('- Level ' + row.level + ': ' + row.info.name + ' \u2014 ' + statusLabel(row.status) + ' (' + row.right + '/' + row.given + ' right, ' + row.automatic + ' quick)');
        });
      }
      var SC_DI_COPY_CUES = {
        1: 'I do: Clap each syllable beat clearly. We do: Clap and drop one part together. You do: Student says the remaining part.',
        2: 'I do: Emphasize the shared ending rime aloud. We do: Say the rhyming pair together. You do: Student names the matching rhyme.',
        3: 'I do: Clip the first sound cleanly (no extra "uh"). We do: Say it together. You do: Student gives the first sound alone.',
        4: 'I do: Stretch the word and spotlight the middle or ending sound. We do: Say it together. You do: Student names the sound alone.',
        5: 'I do: Slide sounds together smoothly or tap one finger per sound. We do: Blend or tap together. You do: Student blends or taps solo.',
        6: 'I do: Tap both consonants in the blend clearly. We do: Map every sound together. You do: Student maps all sounds solo.',
        7: 'I do: Show which sound swaps out and in. We do: Make the swap together. You do: Student says the new word cleanly.',
      };
      if (sum.teachNext && sum.teachNext.info) {
        var info = sum.teachNext.info;
        lines.push('Suggested next step: Level ' + info.level + ' \u2014 ' + info.name + '. Recommended phonics and sound activities: ' + info.activityNames.join(', ') + '.');
        if (SC_DI_COPY_CUES[info.level]) lines.push('Direct Instruction (I do, we do, you do): ' + SC_DI_COPY_CUES[info.level]);
      } else {
        lines.push('Suggested next step: All checked levels were solid and quick.');
      }
      lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted during adaptive screening.');
      var scFamLang = ($('sc-lang') && $('sc-lang').value) ? String($('sc-lang').value).trim().toLowerCase() : '';
      if (scFamLang && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.formatFamilySummaryLines === 'function') {
        var scFamLines = window.AlloPacketHandoff.formatFamilySummaryLines(scFamLang, {
          supports: slowAudioUsed ? ['Slower audio (0.75x)'] : [],
        });
        if (scFamLines.length) lines = lines.concat([''], scFamLines);
      }
      lines.push('Informal classroom progress check, made offline on this device.');
      return lines.join('\n');
    }
    function mountScScoreCopy() {
      var printBtn = $('sc-print-summary');
      var anchor = printBtn || $('sc-save-csv') || $('sc-save-json');
      if (!anchor || !anchor.parentNode || $('sc-copy-summary')) return;
      var btn = el('button', 'btn', 'Copy score summary');
      btn.type = 'button';
      btn.id = 'sc-copy-summary';
      btn.setAttribute('data-copy-score-summary', '1');
      btn.hidden = currentMode === 'student';
      btn.addEventListener('click', function () {
        var text = formatScScoreSummary(lastSummary);
        if (!text) return;
        var onCopied = function () {
          btn.textContent = 'Copied';
          window.setTimeout(function () { btn.textContent = 'Copy score summary'; }, 2000);
          if ($('sc-done-said')) $('sc-done-said').textContent = 'Copied score summary to clipboard.';
        };
        copyTextSafe(text, onCopied, function () {
          if ($('sc-done-said')) $('sc-done-said').textContent = 'Could not copy score summary on this browser.';
        });
      });
      anchor.parentNode.insertBefore(btn, anchor.nextSibling);

      var scDocxPromise = null;
      function ensureScDocxTools() {
        var existing = window.AlloPacketDocx || window.AlloPacketsDocx || null;
        if (existing && typeof existing.buildProgressReportDocx === 'function') return Promise.resolve(existing);
        if (scDocxPromise) return scDocxPromise;
        scDocxPromise = new Promise(function (resolve) {
          var settled = false;
          var sc = null;
          var timer = 0;
          var clearT = function () { if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; } };
          var finish = function () {
            if (settled) return;
            settled = true;
            clearT();
            var mod = window.AlloPacketDocx || window.AlloPacketsDocx || null;
            if (!mod) { scDocxPromise = null; try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {} }
            resolve(mod);
          };
          var onFail = function () {
            if (settled) return;
            settled = true;
            clearT();
            scDocxPromise = null;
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
        return scDocxPromise;
      }
      function buildScConferenceDocxModel(sum) {
        if (!sum) return null;
        var who = selectedCodeName() || 'Student';
        var nowD = new Date();
        var todayIso = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
        var familyLang = ($('sc-lang') && $('sc-lang').value) ? String($('sc-lang').value).trim().toLowerCase() : '';
        var rows = (Array.isArray(sum.levelsChecked) ? sum.levelsChecked : []).map(function (row) {
          return {
            learner: who,
            title: 'Level ' + row.level + ': ' + row.info.name,
            activity: 'Sound Skills Check (Form ' + sum.form + ')',
            date: todayIso,
            scoreText: row.right + '/' + row.given + ' right (' + row.automatic + ' quick) \u2014 ' + statusLabel(row.status),
            percent: row.given > 0 ? Math.round((row.right / row.given) * 100) : null,
            correct: row.right,
            total: row.given,
            supports: slowAudioUsed ? ['Slower audio (0.75x)'] : [],
            notes: [],
          };
        });
        var strengths = (Array.isArray(sum.levelsChecked) ? sum.levelsChecked : [])
          .filter(function (r) { return r.status === 'solid' || r.status === 'automatic'; })
          .map(function (r) { return 'Level ' + r.level + ': ' + r.info.name + ' (' + statusLabel(r.status) + ')'; });
        var SC_DOCX_DI_CUES = {
          1: 'I do: Clap each syllable beat clearly. We do: Clap and drop one part together. You do: Student says the remaining part.',
          2: 'I do: Emphasize the shared ending rime aloud. We do: Say the rhyming pair together. You do: Student names the matching rhyme.',
          3: 'I do: Clip the first sound cleanly (no extra "uh"). We do: Say it together. You do: Student gives the first sound alone.',
          4: 'I do: Stretch the word and spotlight the middle or ending sound. We do: Say it together. You do: Student names the sound alone.',
          5: 'I do: Slide sounds together smoothly or tap one finger per sound. We do: Blend or tap together. You do: Student blends or taps solo.',
          6: 'I do: Tap both consonants in the blend clearly. We do: Map every sound together. You do: Student maps all sounds solo.',
          7: 'I do: Show which sound swaps out and in. We do: Make the swap together. You do: Student says the new word cleanly.',
        };
        var missedList = [];
        if (Array.isArray(sum.history)) {
          var seenDocxMissed = Object.create(null);
          sum.history.forEach(function (it) {
            if (!it || it.correct) return;
            var clean = String(it.word || '').trim();
            var low = clean.toLowerCase();
            if (!clean || !/^[A-Za-z][A-Za-z'-]{1,23}$/.test(clean) || seenDocxMissed[low] || missedList.length >= 12) return;
            seenDocxMissed[low] = true;
            missedList.push(clean);
          });
        }
        var focusNotes = [];
        if (sum.teachNext && sum.teachNext.info) {
          var info = sum.teachNext.info;
          focusNotes.push('Suggested next step: Level ' + info.level + ' \u2014 ' + info.name + '. Recommended phonics and sound activities: ' + info.activityNames.join(', ') + '.');
          if (SC_DOCX_DI_CUES[info.level]) {
            focusNotes.push('Direct Instruction (I do, we do, you do): ' + SC_DOCX_DI_CUES[info.level]);
          }
        } else {
          focusNotes.push('All checked sound levels were solid and quick. Continue with decoding, spelling, or reading practice.');
        }
        focusNotes.push('Check integrity: hints, worked examples, and bilingual glossary omitted during adaptive screening.');
        if (audioFailures > 0) focusNotes.push('Audio note: ' + audioFailures + ' item(s) had playback issues during this check.');
        return {
          title: who + ' \u2014 Sound Skills Check Conference Handout',
          subtitle: 'Form ' + sum.form + ' \u00b7 ' + sum.totalRight + ' of ' + sum.itemsGiven + ' right (' + sum.totalAutomatic + ' quick, under 2.5 seconds).',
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
      function openScInResults() {
        if (!lastFiles || !lastFiles.jsonText) return;
        resultsSaved = true;
        disarmLeave();
        var handoff = window.AlloPacketHandoff;
        var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(lastFiles.jsonText).buffer : null;
        if (handoff && typeof handoff.redirect === 'function' && bytes) {
          if ($('sc-done-said')) $('sc-done-said').textContent = 'Opening ' + lastFiles.jsonName + ' in Add Up Results...';
          Promise.resolve(handoff.redirect({ name: lastFiles.jsonName, bytes: bytes }, 'packets-results.html', '#import-results')).catch(function () {
            downloadFile(lastFiles.jsonName, lastFiles.jsonText, 'application/json;charset=utf-8');
          });
        } else {
          downloadFile(lastFiles.jsonName, lastFiles.jsonText, 'application/json;charset=utf-8');
          if ($('sc-done-said')) $('sc-done-said').textContent = 'Saved ' + lastFiles.jsonName + '. You can drop it into Add up results.';
        }
      }
      function downloadScConferenceDocx() {
        if (!lastSummary) return Promise.resolve(false);
        var model = buildScConferenceDocxModel(lastSummary);
        if (!model) return Promise.resolve(false);
        var docxBtnEl = $('sc-download-docx');
        if (docxBtnEl) docxBtnEl.disabled = true;
        if ($('sc-done-said')) $('sc-done-said').textContent = 'Preparing Word conference report (.docx)...';
        return ensureScDocxTools().then(function (docxLib) {
          if (!docxLib || typeof docxLib.buildProgressReportDocx !== 'function' || !window.AlloPacketZip) {
            if ($('sc-done-said')) $('sc-done-said').textContent = 'Could not load the Word report builder. Try Print summary instead.';
            return false;
          }
          var slugWho = String(model.studentName || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'student';
          var scUdl = { fontFamily: '', pageSize: '' };
          try {
            var rawScUdl = window.localStorage && window.localStorage.getItem('alloflow-packets-packs-udl/1');
            if (rawScUdl) {
              var pUdl = safeJsonParse(rawScUdl, { throwOnError: true });
              if (pUdl && typeof pUdl === 'object') {
                if (typeof pUdl.fontFamily === 'string') scUdl.fontFamily = pUdl.fontFamily.trim().toLowerCase();
                if (typeof pUdl.pageSize === 'string') scUdl.pageSize = pUdl.pageSize.trim().toLowerCase();
              }
            }
          } catch (_) {}
          var res = docxLib.buildProgressReportDocx(model, {
            singleStudent: true,
            familyLang: model.familyLang,
            fontFamily: scUdl.fontFamily || undefined,
            pageSize: scUdl.pageSize || undefined,
            zip: window.AlloPacketZip,
            filename: 'sound-skills-check__' + slugWho + '__' + model.generatedDate + '.docx',
          });
          if (typeof docxLib.downloadDocx === 'function' && docxLib.downloadDocx(res, window, document)) {
            if ($('sc-done-said')) $('sc-done-said').textContent = 'Downloaded ' + res.filename + '.';
            return true;
          }
          if ($('sc-done-said')) $('sc-done-said').textContent = 'This browser could not save the Word report.';
          return false;
        }).catch(function () {
          if ($('sc-done-said')) $('sc-done-said').textContent = 'Could not create the Word conference report.';
          return false;
        }).then(function (ok) {
          if (docxBtnEl) docxBtnEl.disabled = false;
          return ok;
        });
      }

      if (!$('sc-open-results')) {
        var openResBtn = el('button', 'btn', 'Open in Add Up Results');
        openResBtn.type = 'button';
        openResBtn.id = 'sc-open-results';
        openResBtn.setAttribute('data-open-results', '1');
        openResBtn.hidden = currentMode === 'student';
        openResBtn.addEventListener('click', openScInResults);
        btn.parentNode.insertBefore(openResBtn, btn.nextSibling);
      }
      if (!$('sc-download-docx')) {
        var docxBtn = el('button', 'btn', 'Word conference report (.docx)');
        docxBtn.type = 'button';
        docxBtn.id = 'sc-download-docx';
        docxBtn.setAttribute('data-download-docx', '1');
        docxBtn.hidden = currentMode === 'student';
        docxBtn.addEventListener('click', downloadScConferenceDocx);
        var refBtn = $('sc-open-results') || btn;
        refBtn.parentNode.insertBefore(docxBtn, refBtn.nextSibling);
      }
    }
    ensureSrStatus();
    mountCvdPaletteToggle();
    mountScDirectionsCopy();
    mountScScoreCopy();
    checkHandoff();
  }

  if (api) wire();
})();
