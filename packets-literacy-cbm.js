// Dedicated Literacy CBM Examiner Checks controller (ORF, NWF, LNF, RAN).
// Reuses AlloPacketChecks (packet_check_builder.js), AlloPacketDocx, AlloPacketZip, and AlloPacketHandoff.
// Offline, zero-AI, zero browser storage: student scores stay in tab memory until exported or handed to Results.
(function () {
  'use strict';

  var doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  var has = function (obj, key) { return !!obj && Object.prototype.hasOwnProperty.call(obj, key); };
  var show = function (id, on) { var node = $(id); if (node) node.hidden = !on; };
  var setText = function (id, text) { var node = $(id); if (node) node.textContent = text; };
  var el = function (tag, cls, text) {
    var node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = String(text);
    return node;
  };
  var said = function (err) { return err && err.message ? String(err.message) : String(err || 'unknown error'); };

  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';

  function studioHelpers() {
    return (typeof window !== 'undefined' && window.AlloPacketStudioHelpers) ? window.AlloPacketStudioHelpers : null;
  }
  function parseJsonHelper(raw, fallback) {
    var sh = studioHelpers();
    if (sh && typeof sh.safeJsonParse === 'function') return sh.safeJsonParse(raw, { fallback: fallback });
    if (typeof raw !== 'string' || !raw) return fallback;
    try {
      return JSON.parse(raw, function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
    } catch (_) {
      return fallback;
    }
  }
  function readStorage(key, fallback) {
    var sh = studioHelpers();
    if (sh && typeof sh.readStorageItem === 'function' && typeof window !== 'undefined') {
      return sh.readStorageItem(window, key, fallback);
    }
    try {
      var ls = typeof window !== 'undefined' ? window.localStorage : null;
      if (!ls || typeof ls.getItem !== 'function') return fallback;
      var v = ls.getItem(key);
      return v == null ? fallback : v;
    } catch (_) {
      return fallback;
    }
  }
  var PRINT_FONTS = {
    arial: { id: 'arial', docx: 'Arial', css: 'Arial,Helvetica,sans-serif' },
    lexend: { id: 'lexend', docx: 'Lexend', css: '"Lexend",Arial,sans-serif' },
    atkinson: { id: 'atkinson', docx: 'Atkinson Hyperlegible', css: '"Atkinson Hyperlegible",Arial,sans-serif' },
    opendyslexic: { id: 'opendyslexic', docx: 'OpenDyslexic', css: '"OpenDyslexic",Arial,sans-serif' },
    andika: { id: 'andika', docx: 'Andika', css: '"Andika",Arial,sans-serif' },
  };
  var normalizePrintFont = function (raw) {
    var k = String(raw || '').trim().toLowerCase();
    return has(PRINT_FONTS, k) ? k : 'arial';
  };
  var printFontEntry = function (raw) { return PRINT_FONTS[normalizePrintFont(raw)] || PRINT_FONTS.arial; };
  var applyLitHtmlFont = function (html, fontId) {
    var entry = printFontEntry(fontId);
    if (!html || entry.id === 'arial') return html;
    return String(html).replace('</style>', '\nbody,table,th,td,p,li{font-family:' + entry.css + '!important}</style>');
  };

  var builder = null;
  var litCatalog = null;
  var SAFE_CLIP_DATA_URL_RE = /^data:audio\/(?:webm|ogg|mp4|mpeg|wav)(?:;[a-z0-9.=_-]+)*;base64,[A-Za-z0-9+/=]+$/i;
  var cbmAsyncClips = [];
  var cbmClipBlobUrl = '';
  var litLive = {
    formData: null,
    missedMap: Object.create(null),
    lastAttemptedIndex: -1,
    mode: 'sub',
    running: false,
    elapsedSec: 0,
    hesitationSec: 0,
    undoStack: [],
    timerId: 0,
    saved: true,
  };
  function hasUnsavedLitWork() {
    if (litLive.saved) return false;
    return !!(litLive.running || litLive.elapsedSec > 0 || litLive.lastAttemptedIndex >= 0 || Object.keys(litLive.missedMap).length > 0);
  }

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

  function downloadUrl(url, filename) {
    var a = doc.createElement('a');
    a.href = url;
    a.download = filename;
    try {
      doc.body.appendChild(a);
      a.click();
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
    }
  }

  function playLitEndChime() {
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
  // 2026-12-09: RAN timing (#f-lit-ran-stop): '' runs to the end of the grid; 60/120/180 stops the stopwatch then.
  function ranStopNow() {
    if (litKindNow() !== 'RAN') return 0;
    var v = Number(($('f-lit-ran-stop') && $('f-lit-ran-stop').value) || 0);
    return isFinite(v) && v > 0 ? v : 0;
  }
  // Why a check has no score, in a few words.
  function noScoreText(reason) {
    return reason === 'needs_last_item' ? 'No score yet (tap the last item the student named)'
      : reason === 'stopped_early' ? 'No score (the grid was not finished)' : 'No score (under 20 seconds)';
  }
  function litStopLimit(fd) {
    if (!fd) return null;
    if (fd.kind === 'RAN') return ranStopNow() || null;
    return fd.timeLimitS || null;
  }
  function ranStopWords(sec) {
    return sec % 60 === 0 ? ((sec / 60) + (sec === 60 ? ' minute' : ' minutes')) : (sec + ' seconds');
  }
  // 2026-12-09: what the student names in RAN (#f-lit-ran-type). It follows the grade until the teacher picks one.
  var ranTypePicked = false;
  var RAN_CAUTION = 'Caution: more than 1 in 10 were named wrong, so read this score with care.';
  function ranTypeNow() { return litKindNow() === 'RAN' && $('f-lit-ran-type') ? $('f-lit-ran-type').value : ''; }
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
      stopAtS: ranStopNow(),
    });
  }
  function litKindNow() { return ($('f-lit-kind') && $('f-lit-kind').value) || 'ORF'; }
  function litGradeNow() { return ($('f-lit-grade') && $('f-lit-grade').value) || ''; }
  function litFormNow() { return ($('f-lit-form') && $('f-lit-form').value) || 'A'; }
  function litPageSizeNow() { return ($('f-lit-page-size') && $('f-lit-page-size').value === 'a4') ? 'a4' : 'letter'; }
  function litFontNow() { return normalizePrintFont($('f-lit-font') ? $('f-lit-font').value : 'arial'); }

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
    var stopAt = litStopLimit(fd);
    var shownSec = limit ? Math.max(0, limit - litLive.elapsedSec) : litLive.elapsedSec;
    var disp = $('lit-cbm-timer-display');
    setText('lit-cbm-timer-display', formatClockSec(shownSec));
    if (disp) {
      var tState = 'ready';
      if (stopAt && litLive.elapsedSec >= stopAt) tState = 'done';
      else if (litLive.running) tState = (stopAt && (stopAt - litLive.elapsedSec) <= 10) ? 'warning' : 'running';
      else if (litLive.elapsedSec > 0) tState = 'paused';
      disp.setAttribute('data-timer-state', tState);
    }
    if ($('lit-cbm-timer-start')) $('lit-cbm-timer-start').disabled = !!litLive.running;
    if ($('lit-cbm-timer-pause')) $('lit-cbm-timer-pause').disabled = !litLive.running;
    syncLitUndoButton();
  }
  var lastSyncedMiscueSum = 0;
  function syncLitLiveToInputs(scoreObj, isReset) {
    if (!scoreObj) return;
    var fd = litLive.formData;
    var setVal = function (id, val) { var node = $(id); if (node) node.value = String(val); };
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
    lastSyncedMiscueSum = (scoreObj.miscues.sub || 0) + (scoreObj.miscues.om || 0) + (scoreObj.miscues.ins || 0) + (scoreObj.miscues.told || 0);
    updateLitScorePreview();
  }
  function drawLitPacingMeter(scored) {
    var hintEl = $('lit-cbm-timer-hint');
    if (!hintEl || !hintEl.parentNode) return;
    var node = $('lit-cbm-pacing');
    if (!node) {
      node = el('p', 'hint', '');
      node.id = 'lit-cbm-pacing';
      node.setAttribute('role', 'status');
      hintEl.parentNode.insertBefore(node, hintEl.nextSibling);
    }
    var fd = litLive.formData;
    if (!fd) {
      node.textContent = '';
      node.hidden = true;
      return;
    }
    var totalItems = Array.isArray(fd.items) ? fd.items.length : 0;
    var totalLines = Array.isArray(fd.lines) ? fd.lines.length : 0;
    var maxCount = Number(fd.totalCount) || totalItems;
    var base = '';
    if (fd.kind === 'ORF') {
      base = 'This sheet: ' + totalItems + ' words across ' + totalLines + ' lines \u00b7 60s fluency target (prorated if finished in 20\u201359s).';
    } else if (fd.kind === 'NWF') {
      base = 'This sheet: ' + totalItems + ' pseudowords (' + maxCount + ' max CLS) across ' + totalLines + ' lines \u00b7 60s target.';
    } else if (fd.kind === 'LNF') {
      base = 'This sheet: ' + totalItems + ' letters across ' + totalLines + ' lines \u00b7 60s target.';
    } else {
      base = 'This sheet: ' + totalItems + ' items across ' + totalLines + ' lines \u00b7 ' + (ranStopNow()
        ? ('stopwatch, stops at ' + ranStopWords(ranStopNow()) + ' if not done (seconds if done, items per minute if stopped).')
        : 'stopwatch (scored in seconds \u2014 lower is faster).');
    }
    var reached = fd.kind === 'NWF'
      ? (scored && typeof scored.wordsAttempted === 'number' ? scored.wordsAttempted : 0)
      : (scored && typeof scored.attempted === 'number' ? scored.attempted : 0);
    if (reached > 0 && totalItems > 0) {
      var pct = Math.min(100, Math.round((reached / totalItems) * 100));
      var unit = fd.kind === 'ORF' ? 'words' : (fd.kind === 'NWF' ? 'pseudowords' : (fd.kind === 'LNF' ? 'letters' : 'items'));
      var progress = 'Reached ' + reached + ' of ' + totalItems + ' ' + unit + ' (' + pct + '%)';
      if (fd.kind === 'ORF' && scored && typeof scored.accuracyPct === 'number') {
        var tier = scored.accuracyPct >= 97
          ? 'Independent 97\u2013100%'
          : (scored.accuracyPct >= 90 ? 'Instructional 90\u201396%' : 'Needs decoding support, under 90%');
        progress += ' \u00b7 ' + scored.accuracyPct + '% accuracy (' + tier + ')';
      }
      node.textContent = base + ' ' + progress + '.';
    } else {
      node.textContent = base;
    }
    node.hidden = false;
  }
  function drawLitLiveSummary(syncInputs, isReset) {
    var fd = litLive.formData;
    var host = $('lit-cbm-live-summary');
    var scored = currentLitLiveScore();
    drawLitPacingMeter(scored);
    if (!fd || !scored) { if (host) host.textContent = ''; return; }
    if (syncInputs) syncLitLiveToInputs(scored, !!isReset);
    if (!host) return;
    host.textContent = '';
    var rateText = scored.rate != null ? (scored.rate + ' ' + scored.unitLabel) : noScoreText(scored.noScoreReason);
    var mainLine = 'Live score: ' + rateText + ' \u00b7 ' + scored.accuracyPct + '% accuracy (' + scored.correct + ' of ' + scored.attempted + ')';
    if (fd.kind === 'ORF') {
      mainLine += ' \u00b7 Sub ' + scored.miscues.sub + ', Om ' + scored.miscues.om + ', Ins ' + scored.miscues.ins + ', Told ' + scored.miscues.told + ', SC ' + scored.miscues.sc;
    } else if (fd.kind === 'NWF') {
      mainLine += ' \u00b7 ' + scored.wordsAttempted + ' words reached \u00b7 ' + (scored.wwr || 0) + ' WWR';
    }
    host.appendChild(el('span', 'count-line', mainLine + '.'));
    if (scored.manyErrors) host.appendChild(el('span', 'hint', ' ' + RAN_CAUTION));
    if (fd.instructionalReference && fd.instructionalReference.displayText) {
      host.appendChild(el('span', 'hint', fd.instructionalReference.displayText));
    }
    if ((fd.kind === 'ORF' || fd.kind === 'NWF') && scored.attempted >= 5) {
      var lowAcc = typeof scored.accuracyPct === 'number' && scored.accuracyPct < 95;
      var rxWrap = el('p', 'hint');
      rxWrap.setAttribute('data-cbm-next-step', lowAcc ? 'decoding' : 'fluency');
      rxWrap.appendChild(doc.createTextNode(lowAcc
        ? 'Suggested next practice (teacher guide, not a diagnosis): focus on word accuracy first with '
        : 'Suggested next practice (teacher guide, not a diagnosis): strong accuracy — build smooth phrasing with '));
      var a1 = doc.createElement('a');
      a1.href = lowAcc ? 'packets-make.html' : 'packets-read-along.html';
      a1.textContent = lowAcc ? 'Phonics, Heart Words & Word Chaining' : 'Phrase-Cued Read-Along';
      var a2 = doc.createElement('a');
      a2.href = lowAcc ? 'packets-spelling-teach.html' : 'packets-fluency-teach.html';
      a2.textContent = lowAcc ? 'Sound-Box Dictation' : 'Teach Fluency & Echo Reading';
      rxWrap.appendChild(a1);
      rxWrap.appendChild(doc.createTextNode(' or '));
      rxWrap.appendChild(a2);
      rxWrap.appendChild(doc.createTextNode('.'));
      host.appendChild(rxWrap);

      var loadCbmScript = function (src, getter) {
        if (getter()) return Promise.resolve(getter());
        return new Promise(function (resolve, reject) {
          var s = doc.createElement('script');
          s.src = src;
          s.async = true;
          s.onload = function () {
            var got = getter();
            if (got) resolve(got);
            else reject(new Error(src + ' did not expose expected API.'));
          };
          s.onerror = function () { reject(new Error('Could not load ' + src)); };
          (doc.head || doc.body || doc.documentElement).appendChild(s);
        });
      };
      var downloadCbmHtml = function (fname, htmlStr) {
        var blob = new Blob([htmlStr], { type: 'text/html;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = doc.createElement('a');
        a.href = url; a.download = fname;
        doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1500);
      };
      var missedWords = [];
      var seenMissed = Object.create(null);
      Object.keys(litLive.missedMap || {}).forEach(function (k) {
        var tag = litLive.missedMap[k];
        if (!tag || tag === 'sc') return;
        if (typeof tag === 'object' && tag.wwr && !(tag.clsMissed > 0)) return;
        var it = fd.items && fd.items[Number(k)];
        var w = String((it && it.label) || '').toLowerCase().replace(/[^a-z'-]/g, '');
        if (w.length >= 2 && !seenMissed[w] && missedWords.length < 12) {
          seenMissed[w] = true;
          missedWords.push(w);
        }
      });
      var btnBar = el('p', 'row');
      if (fd.kind === 'ORF' && Array.isArray(fd.items) && fd.items.length >= 8) {
        var raBtn = el('button', 'btn btn-small', 'Build Phrase-Cued Read-Along from this passage (.html)');
        raBtn.type = 'button';
        raBtn.setAttribute('data-cbm-build-read-along', '1');
        raBtn.addEventListener('click', function () {
          raBtn.disabled = true;
          Promise.all([
            loadCbmScript('word_sounds_take_home_loader.js', function () { return root.AlloWordSoundsTakeHome; }),
            loadCbmScript('packet_read_along_builder.js', function () { return root.AlloPacketReadAlong; }),
          ]).then(function () {
            var loaderApi = root.AlloWordSoundsTakeHome;
            var raApi = root.AlloPacketReadAlong;
            var passageText = fd.passageText || fd.items.map(function (it) { return String((it && it.label) || '').trim(); }).filter(Boolean).join(' ');
            var made = raApi.lessonFromReadAlong({
              loader: loaderApi,
              title: ((fd.title || fd.label || 'ORF Passage') + ' — Fluency Practice').slice(0, 80),
              text: passageText,
              clips: {},
              deviceVoice: true,
              phraseCues: true,
              fluencyPath: true,
              echoRead: true,
              previewWords: missedWords.slice(0, 6).map(function (w) { return { w: w, d: 'Practice word from reading check' }; }),
            });
            var pkt = raApi.buildReadAlongPacket({ made: made, loader: loaderApi });
            downloadCbmHtml('orf-fluency-read-along.html', pkt.html);
          }).finally(function () { raBtn.disabled = false; });
        });
        btnBar.appendChild(raBtn);
      }
      if (missedWords.length >= 2) {
        var dictBtn = el('button', 'btn btn-small', 'Build Sound-Box Dictation for ' + missedWords.length + ' missed words (.html)');
        dictBtn.type = 'button';
        dictBtn.setAttribute('data-cbm-build-dictation', '1');
        dictBtn.addEventListener('click', function () {
          dictBtn.disabled = true;
          Promise.all([
            loadCbmScript('word_sounds_take_home_loader.js', function () { return root.AlloWordSoundsTakeHome; }),
            loadCbmScript('packets_heart_words_en.js', function () { return root.AlloPacketHeartWords; }),
          ]).then(function () {
            var res = root.AlloPacketHeartWords.buildSoundBoxDictationPacket({
              loader: root.AlloWordSoundsTakeHome,
              words: missedWords,
              title: 'Missed Words Sound-Box Practice',
            });
            downloadCbmHtml(res.fileName || 'missed-words-sound-boxes.html', res.html);
          }).finally(function () { dictBtn.disabled = false; });
        });
        btnBar.appendChild(dictBtn);
      }
      if (btnBar.childNodes.length) host.appendChild(btnBar);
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
    Array.prototype.forEach.call(host.querySelectorAll('button[data-lit-idx]'), function (btn) {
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
      if (badge) btn.appendChild(el('span', 'chip-tag', badge));
      if (isLast) btn.appendChild(el('span', 'chip-tag', 'Last'));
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
      btn.setAttribute('aria-label', 'Item ' + (idx + 1) + ': ' + baseText + (badge ? ', ' + badge : '') + (isLast ? ', last item' : ''));
    });
  }
  function pushLitUndo(idx) {
    var hadPrev = has(litLive.missedMap, idx);
    var rawPrev = hadPrev ? litLive.missedMap[idx] : null;
    litLive.undoStack.push({
      idx: idx,
      hadPrev: hadPrev,
      prevVal: rawPrev && typeof rawPrev === 'object' ? Object.assign({}, rawPrev) : rawPrev,
      prevLast: litLive.lastAttemptedIndex,
      prevMode: litLive.mode,
    });
    if (litLive.undoStack.length > 100) litLive.undoStack.shift();
    litLive.saved = false;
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
      if (litLive.lastAttemptedIndex >= 0 && idx > litLive.lastAttemptedIndex) litLive.lastAttemptedIndex = idx;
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
      if (litLive.lastAttemptedIndex >= 0 && idx > litLive.lastAttemptedIndex) litLive.lastAttemptedIndex = idx;
    } else {
      if (litLive.missedMap[idx]) delete litLive.missedMap[idx];
      else litLive.missedMap[idx] = true;
      if (litLive.lastAttemptedIndex >= 0 && idx > litLive.lastAttemptedIndex) litLive.lastAttemptedIndex = idx;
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
      rowSec.appendChild(el('p', 'ws-ie-sec-count', 'Line ' + ln.lineNum + ' \u00b7 ' + cumWord + ln.cumulative));
      var list = el('ol', 'pill-list');
      ln.entries.forEach(function (entry) {
        var li = el('li', '');
        var btn = el('button', 'btn btn-small', entry.label);
        btn.type = 'button';
        btn.setAttribute('data-lit-idx', String(entry.index));
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', function () { handleLitItemTap(entry.index, false); });
        btn.addEventListener('contextmenu', function (ev) { ev.preventDefault(); handleLitItemTap(entry.index, true); });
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
    litLive.saved = true;
    clearLitHesitation();
    clearLitTimerAlert();
    setText('lit-cbm-timer-status', '');
    setText('lit-cbm-copy-score-said', '');
    var fd = litLive.formData;
    litLive.mode = fd && fd.kind === 'ORF' ? 'sub' : 'missed';
    if (fd) {
      if (fd.kind === 'ORF') {
        setText('lit-cbm-timer-hint', 'Start the 60-second timer on the first word. If the student pauses for 3 seconds, supply the word and tag Told. SC does not count as an error.');
      } else if (fd.kind === 'NWF') {
        setText('lit-cbm-timer-hint', 'Start the 60-second timer when the student begins. Use Whole Word Missed, Partial CLS (tap to cycle 1 to 3 missed sounds), WWR for whole words read, or Set Last Item.');
      } else if (fd.kind === 'RAN') {
        setText('lit-cbm-timer-hint', 'Do the practice row first. If the student cannot name all five, stop and do not score this check. Then start the stopwatch, and stop it when the student finishes item 50.' + (ranStopNow() ? (' If they are not done at ' + ranStopWords(ranStopNow()) + ', the stopwatch stops: tap the last item named.') : '') + ' Click any missed item, or use Set Last Item (or right-click).');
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
    try { litLive.formData = builder.getLiteracyCbmFormData({ kind: kind, grade: grade, form: form, ranType: ranTypeNow() }); }
    catch (_) { litLive.formData = null; }
    resetLitLiveCompanion(!!resetInputs);
  }
  function onLitClockStep() {
    if (!litLive.running) return;
    litLive.elapsedSec += 1;
    var fd = litLive.formData;
    var limit = litStopLimit(fd);
    if (limit && litLive.elapsedSec >= limit) {
      litLive.elapsedSec = limit;
      stopLitTimer();
      clearLitHesitation();
      litLive.mode = 'last';
      drawLitModeBar();
      setText('lit-cbm-timer-alert', 'Time is up (' + limit + ' seconds). Tap the last item the student ' + (fd.kind === 'RAN' ? 'named' : 'read') + '.');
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
    var limit = litStopLimit(litLive.formData);
    if (limit && litLive.elapsedSec >= limit) litLive.elapsedSec = 0;
    litLive.running = true;
    litLive.saved = false;
    litLive.timerId = window.setInterval(onLitClockStep, 1000);
    drawLitTimerDisplay();
  }
  function pauseLitTimer() {
    stopLitTimer();
    clearLitHesitation();
    drawLitTimerDisplay();
    drawLitLiveSummary(true);
  }
  function restartLitTimerOnly() {
    stopLitTimer();
    clearLitTimerAlert();
    clearLitHesitation();
    litLive.elapsedSec = 0;
    litLive.running = true;
    litLive.saved = false;
    litLive.timerId = window.setInterval(onLitClockStep, 1000);
    var fd = litLive.formData;
    var shown = (fd && fd.timeLimitS) ? formatClockSec(fd.timeLimitS) : '00:00';
    setText('lit-cbm-timer-status', 'Timer restarted at ' + shown + '; recorded taps kept.');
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
  function buildCurrentResultJson() {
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
      ranType: ranTypeNow(),
      learner: ($('f-lit-learner') && $('f-lit-learner').value) || '',
      examiner: ($('f-lit-examiner') && $('f-lit-examiner').value) || '',
      date: ($('f-lit-date') && $('f-lit-date').value) || '',
      attempted: Number(($('f-lit-attempted') && $('f-lit-attempted').value) || 0),
      errors: Math.max(typedErrors, miscueSum),
      elapsedS: elapsedS,
      stopAtS: ranStopNow(),
      substitutions: subVal,
      omissions: omVal,
      insertions: insVal,
      selfCorrections: scVal,
      told: toldVal,
      wwr: liveScore && kind === 'NWF' ? liveScore.wwr : undefined,
      missedItems: liveScore ? liveScore.missedItems : [],
    });
  }
  function syncLitWordCardsLink() {
    var scriptBtn = $('lit-cbm-open-script');
    if (!scriptBtn || !scriptBtn.parentNode) return;
    var kind = litKindNow();
    var fd = litLive.formData || null;
    var liveScore = fd ? currentLitLiveScore() : null;
    var missedRaw = (liveScore && Array.isArray(liveScore.missedItems)) ? liveScore.missedItems : [];
    var missedWords = [];
    var missedSymbols = [];
    var seen = Object.create(null);
    if (kind === 'ORF' || kind === 'NWF') {
      missedRaw.forEach(function (m) {
        var raw = typeof m === 'string' ? m : (m && (m.item || m.label || m.word || ''));
        var clean = String(raw || '').replace(/^[^A-Za-z]+|[^A-Za-z']+$/g, '').trim();
        if (!clean || !/^[A-Za-z][A-Za-z'-]{0,28}$/.test(clean)) return;
        var low = clean.toLowerCase();
        if (seen[low] || missedWords.length >= 12) return;
        seen[low] = true;
        missedWords.push(clean);
      });
    } else if (kind === 'LNF' || kind === 'RAN') {
      missedRaw.forEach(function (m) {
        var raw = typeof m === 'string' ? m : (m && (m.item || m.label || m.letter || m.word || ''));
        var clean = String(raw || '').trim();
        if (!clean || !/^[A-Za-z0-9]{1,12}$/.test(clean)) return;
        var low = clean.toLowerCase();
        if (seen[low] || missedSymbols.length >= 12) return;
        seen[low] = true;
        missedSymbols.push(clean);
      });
    }
    var tsLink = $('lit-cbm-teach-sounds');
    if (tsLink) {
      var rawL1 = String(($('f-lit-family-lang') && $('f-lit-family-lang').value) || '').trim().toLowerCase();
      var l1Part = (rawL1 && rawL1 !== 'en' && /^[a-z]{2,3}(?:-[a-z0-9]{2,8})?$/.test(rawL1)) ? ('&l1=' + encodeURIComponent(rawL1)) : '';
      if ((kind === 'ORF' || kind === 'NWF') && missedWords.length) {
        tsLink.href = 'packets-make.html#rehearse=' + encodeURIComponent(missedWords.join(',')) + l1Part + '&teach=words';
        tsLink.textContent = 'Teach & blend ' + missedWords.length + ' missed ' + (missedWords.length === 1 ? 'word' : 'words');
      } else if (kind === 'NWF') {
        tsLink.href = 'packets-make.html#activities=blending,mapping' + l1Part + '&teach=words';
        tsLink.textContent = 'Teach sounds & blending (Watch \u00b7 Say \u00b7 Try)';
      } else {
        tsLink.href = 'packets-make.html#teach=1' + l1Part;
        tsLink.textContent = 'Teach sounds (Watch \u00b7 Say \u00b7 Try)';
      }
    }
    var wcLink = $('lit-cbm-word-cards-script');
    var qnLink = $('lit-cbm-qn-script');
    if (missedWords.length) {
      if (!wcLink) {
        wcLink = el('a', 'btn btn-small', 'Word-Card DI drill (missed words)');
        wcLink.id = 'lit-cbm-word-cards-script';
        wcLink.setAttribute('data-lit-cbm-word-cards-script', '1');
        if (scriptBtn.nextSibling) scriptBtn.parentNode.insertBefore(wcLink, scriptBtn.nextSibling);
        else scriptBtn.parentNode.appendChild(wcLink);
      }
      wcLink.href = 'packets-present-export.html#words=' + encodeURIComponent(missedWords.join(',')) + '&script=1';
      wcLink.textContent = 'Word-Card DI drill (' + missedWords.length + ' missed ' + (missedWords.length === 1 ? 'word' : 'words') + ')';
      wcLink.hidden = false;
    } else if (wcLink) {
      wcLink.hidden = true;
    }
    if (missedSymbols.length) {
      if (!qnLink) {
        qnLink = el('a', 'btn btn-small', 'Quick Naming DI script (missed items)');
        qnLink.id = 'lit-cbm-qn-script';
        qnLink.setAttribute('data-lit-cbm-qn-script', '1');
        if (scriptBtn.nextSibling) scriptBtn.parentNode.insertBefore(qnLink, scriptBtn.nextSibling);
        else scriptBtn.parentNode.appendChild(qnLink);
      }
      qnLink.href = 'packets-symbol-runner.html#rehearse=' + encodeURIComponent(missedSymbols.join(',')) + '&script=1';
      qnLink.textContent = 'Quick Naming DI script (' + missedSymbols.length + ' missed ' + (missedSymbols.length === 1 ? 'item' : 'items') + ')';
      qnLink.hidden = false;
    } else if (qnLink) {
      qnLink.hidden = true;
    }
    var cbmLearner = String(($('f-lit-learner') && $('f-lit-learner').value) || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    var cbmLearnerHash = cbmLearner ? ('#learners=' + encodeURIComponent(cbmLearner)) : '';
    var cbmLearnerTail = cbmLearner ? ('&learners=' + encodeURIComponent(cbmLearner)) : '';
    var ensureLiveLink = function (id, attr, label) {
      var node = $(id);
      if (!node) {
        node = el('a', 'btn btn-small', label);
        node.id = id;
        node.target = '_blank';
        node.rel = 'noopener';
        node.setAttribute(attr, '1');
        scriptBtn.parentNode.appendChild(node);
      }
      return node;
    };
    var flLive = $('lit-cbm-fluency-live');
    if (kind === 'ORF') {
      flLive = ensureLiveLink('lit-cbm-fluency-live', 'data-lit-cbm-fluency-live', 'Teach fluency live');
      flLive.href = 'packets-fluency-teach.html' + cbmLearnerHash;
      flLive.hidden = false;
    } else if (flLive) {
      flLive.hidden = true;
    }
    var vocLive = $('lit-cbm-vocab-live');
    if (kind === 'ORF' && missedWords.length) {
      vocLive = ensureLiveLink('lit-cbm-vocab-live', 'data-lit-cbm-vocab-live', 'Teach vocab live');
      vocLive.href = 'packets-vocab-teach.html#words=' + encodeURIComponent(missedWords.join(',')) + cbmLearnerTail;
      vocLive.hidden = false;
    } else if (vocLive) {
      vocLive.hidden = true;
    }
    var spLive = $('lit-cbm-spelling-live');
    if ((kind === 'NWF' || kind === 'ORF') && missedWords.length) {
      spLive = ensureLiveLink('lit-cbm-spelling-live', 'data-lit-cbm-spelling-live', 'Teach spelling live');
      spLive.href = 'packets-spelling-teach.html#words=' + encodeURIComponent(missedWords.join(',')) + cbmLearnerTail;
      spLive.hidden = false;
    } else if (spLive) {
      spLive.hidden = true;
    }
    var chLive = $('lit-cbm-chain-live');
    if (kind === 'NWF' && missedWords.length >= 2) {
      chLive = ensureLiveLink('lit-cbm-chain-live', 'data-lit-cbm-chain-live', 'Word-chaining live');
      chLive.href = 'packets-chain-teach.html#words=' + encodeURIComponent(missedWords.join(',')) + cbmLearnerTail;
      chLive.hidden = false;
    } else if (chLive) {
      chLive.hidden = true;
    }
  }
  function updateLitScorePreview() {
    if (!builder || typeof builder.buildLiteracyCbmResultJson !== 'function') return;
    if (!litGradeNow() || !litFormNow()) { setText('lit-cbm-score-preview', ''); syncLitWordCardsLink(); return; }
    try {
      var res = buildCurrentResultJson();
      var sm = res.summary;
      var scoreText = sm.score != null ? (sm.score + ' ' + sm.unitLabel) : noScoreText(sm.noScoreReason);
      setText('lit-cbm-score-preview', 'Score: ' + scoreText + ' \u00b7 ' + sm.correct + ' correct of ' + sm.attempted + ' (' + sm.accuracyPct + '% accuracy)' + (sm.prorated ? ' \u00b7 prorated' : '') + '.' + (sm.manyErrors ? ' ' + RAN_CAUTION : ''));
    } catch (err) {
      setText('lit-cbm-score-preview', err && /to score RAN\.$/.test(err.message) ? err.message : '');
    }
    syncLitWordCardsLink();
  }
  function syncLitRanStopUi(kind) {
    var isRan = kind === 'RAN';
    ['f-lit-ran-stop-label', 'f-lit-ran-stop', 'f-lit-ran-type-label', 'f-lit-ran-type', 'f-lit-ran-type-hint'].forEach(function (id) { if ($(id)) $(id).hidden = !isRan; });
    // 2026-12-09: these five count reading errors, and only ORF uses them.
    ['f-lit-sub', 'f-lit-om', 'f-lit-ins', 'f-lit-sc', 'f-lit-told'].forEach(function (id) {
      var box = $(id) && $(id).closest('.field');
      if (box) box.hidden = kind !== 'ORF';
    });
    if ($('f-lit-ran-stop-hint')) $('f-lit-ran-stop-hint').hidden = !(isRan && ranStopNow());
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
    var form = fillSelect($('f-lit-form'), forms.map(function (f) { return [f.form, 'Form ' + f.form]; }), true);
    var chosen = forms.filter(function (f) { return f.form === form; })[0] || forms[0];
    var ranTypeSel = $('f-lit-ran-type');
    if (kind === 'RAN' && ranTypeSel && !ranTypePicked) ranTypeSel.value = (builder.RAN_TYPE_FOR_GRADE && builder.RAN_TYPE_FOR_GRADE[grade]) || 'letters';
    syncLitRanStopUi(kind);
    if (chosen && kind === 'RAN') {
      setText('lit-cbm-info', 'RAN form ' + form + ': ' + chosen.totalCount + ' ' + (ranTypeNow() || 'items') + '. Stopwatch' + (ranStopNow() ? ', stops at ' + ranStopWords(ranStopNow()) + ' if not done' : ', scored in seconds') + '.');
    } else if (chosen) {
      var timeNote = chosen.timeLimitS ? (chosen.timeLimitS + ' seconds') : 'Untimed (record total seconds)';
      setText('lit-cbm-info', chosen.title + ' \u00b7 ' + chosen.totalCount + ' max (' + chosen.unitLabel + ') \u00b7 ' + timeNote + '.');
    } else {
      setText('lit-cbm-info', '');
    }
    setText('lit-cbm-problem', '');
    var docxOk = !!(window.AlloPacketDocx && typeof window.AlloPacketDocx.buildLiteracyCbmDocx === 'function');
    show('lit-cbm-download-docx', docxOk);
    var fuBtn = $('lit-cbm-followup');
    if (fuBtn) {
      fuBtn.textContent = kind === 'ORF'
        ? 'Make Read-Along practice'
        : (kind === 'NWF' ? 'Make phonics and sound practice' : 'Make quick-naming practice');
    }
    loadLitLiveForm(!!resetInputs);
    updateLitScorePreview();
  }
  function downloadLitExaminerSheet() {
    setText('lit-cbm-problem', '');
    try {
      var fontEntry = printFontEntry(litFontNow());
      var sheet = builder.buildLiteracyCbmExaminerHtml(litKindNow(), litGradeNow() + '-' + litFormNow(), {
        pageSize: litPageSizeNow(),
        fontFamily: fontEntry.docx,
        learner: ($('f-lit-learner') && $('f-lit-learner').value) || '',
        examiner: ($('f-lit-examiner') && $('f-lit-examiner').value) || '',
        date: ($('f-lit-date') && $('f-lit-date').value) || '',
        stopAtS: ranStopNow(),
        ranType: ranTypeNow(),
      });
      var styledHtml = applyLitHtmlFont(sheet.html, fontEntry.id);
      var sh = studioHelpers();
      if (sh && typeof sh.downloadBlob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function') {
        sh.downloadBlob(doc, window, sheet.filename, styledHtml, 'text/html;charset=utf-8', { revokeMs: 10000 });
      } else {
        var url = URL.createObjectURL(new Blob([styledHtml], { type: 'text/html;charset=utf-8' }));
        downloadUrl(url, sheet.filename);
        window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
      }
      setText('lit-cbm-info', 'Downloaded ' + sheet.filename + ' (' + sheet.lines.length + ' lines, max ' + sheet.totalCount + ' ' + sheet.unitLabel + ').');
    } catch (error) {
      setText('lit-cbm-problem', 'Could not build the examiner sheet (' + said(error) + ').');
    }
  }
  function downloadLitExaminerDocx() {
    setText('lit-cbm-problem', '');
    var docxMod = window.AlloPacketDocx;
    if (!docxMod || typeof docxMod.buildLiteracyCbmDocx !== 'function') {
      setText('lit-cbm-problem', 'The Word examiner sheet builder is not loaded.');
      return;
    }
    try {
      var kind = litKindNow(), grade = litGradeNow(), form = litFormNow(), pageSize = litPageSizeNow(), fontEntry = printFontEntry(litFontNow());
      var formData = typeof builder.getLiteracyCbmFormData === 'function' ? builder.getLiteracyCbmFormData({ kind: kind, grade: grade, form: form, ranType: ranTypeNow() }) : null;
      var result = docxMod.buildLiteracyCbmDocx({
        kind: kind,
        grade: grade,
        form: form,
        formData: formData,
        stopAtS: ranStopNow(),
        pageSize: pageSize,
        fontFamily: fontEntry.docx,
        learner: ($('f-lit-learner') && $('f-lit-learner').value) || '',
        examiner: ($('f-lit-examiner') && $('f-lit-examiner').value) || '',
        date: ($('f-lit-date') && $('f-lit-date').value) || '',
      }, { zip: window.AlloPacketZip, pageSize: pageSize, fontFamily: fontEntry.docx });
      var ok = typeof docxMod.downloadDocx === 'function' ? docxMod.downloadDocx(result, window, doc) : false;
      if (!ok) { setText('lit-cbm-problem', 'This browser cannot save Word files from a page.'); return; }
      setText('lit-cbm-info', 'Downloaded ' + result.filename + '.');
    } catch (error) {
      setText('lit-cbm-problem', 'Could not build the Word examiner sheet (' + said(error) + ').');
    }
  }
  function exportLitResultJson() {
    setText('lit-cbm-problem', '');
    try {
      var exported = buildCurrentResultJson();
      var sh = studioHelpers();
      if (sh && typeof sh.downloadBlob === 'function' && window.URL && typeof window.URL.createObjectURL === 'function') {
        sh.downloadBlob(doc, window, exported.filename, exported.json, 'application/json;charset=utf-8', { revokeMs: 10000 });
      } else {
        var url = URL.createObjectURL(new Blob([exported.json], { type: 'application/json;charset=utf-8' }));
        downloadUrl(url, exported.filename);
        window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 10000);
      }
      litLive.saved = true;
      setText('lit-cbm-score-preview', 'Saved ' + exported.filename + '. Drop it into Add up results.');
    } catch (error) {
      setText('lit-cbm-problem', 'Could not export the scored result (' + said(error) + ').');
    }
  }
  function openLitResultInResults() {
    setText('lit-cbm-problem', '');
    var handoff = window.AlloPacketHandoff;
    try {
      var exported = buildCurrentResultJson();
      var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(exported.json).buffer : null;
      if (handoff && typeof handoff.redirect === 'function' && bytes) {
        litLive.saved = true;
        handoff.redirect({ name: exported.filename, bytes: bytes }, 'packets-results.html', '#import-results').catch(function () {
          exportLitResultJson();
        });
      } else {
        exportLitResultJson();
      }
    } catch (error) {
      setText('lit-cbm-problem', 'Could not prepare the scored result (' + said(error) + ').');
    }
  }
  function copyPlainText(text, onDone, onFail) {
    var sh = studioHelpers();
    if (sh && typeof sh.copyTextSafe === 'function') {
      sh.copyTextSafe(text, doc, window, { onOk: onDone, onFail: onFail });
      return;
    }
    var execFallback = function () {
      var prevFocus = doc.activeElement;
      try {
        if (doc.body && typeof doc.execCommand === 'function') {
          var tmp = doc.createElement('textarea');
          tmp.value = text;
          tmp.setAttribute('readonly', '');
          tmp.style.position = 'fixed';
          tmp.style.top = '0';
          tmp.style.left = '-9999px';
          tmp.style.opacity = '0';
          doc.body.appendChild(tmp);
          tmp.focus();
          tmp.select();
          var ok = doc.execCommand('copy');
          doc.body.removeChild(tmp);
          if (ok) { onDone(); return; }
        }
      } catch (_) {} finally {
        if (prevFocus && typeof prevFocus.focus === 'function') { try { prevFocus.focus(); } catch (_) {} }
      }
      onFail();
    };
    try {
      if (window.navigator && window.navigator.clipboard && typeof window.navigator.clipboard.writeText === 'function') {
        window.navigator.clipboard.writeText(text).then(onDone, execFallback);
      } else {
        execFallback();
      }
    } catch (_) {
      execFallback();
    }
  }
  function formatExaminerScriptText(fd) {
    if (!fd) return '';
    var lines = [];
    lines.push((fd.name || fd.kind) + ' \u2014 ' + fd.title + ' (Form ' + fd.form + ')');
    if (fd.timeLimitS) lines.push('Time limit: ' + fd.timeLimitS + ' seconds');
    if (fd.studentDirections) lines.push('Say to student: ' + fd.studentDirections);
    if (fd.examinerDirections) lines.push('Examiner notes: ' + fd.examinerDirections);
    lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted during timed CBM screening.');
    return lines.join('\n');
  }
  function copyLitExaminerScript() {
    var fd = litLive.formData;
    var text = formatExaminerScriptText(fd);
    if (!text) return;
    var btn = $('lit-cbm-copy-script');
    var done = function () {
      if (btn) {
        btn.textContent = 'Copied';
        window.setTimeout(function () { btn.textContent = 'Copy examiner script'; }, 2000);
      }
      setText('lit-cbm-info', 'Copied examiner script for ' + fd.title + '.');
    };
    copyPlainText(text, done, function () {
      setText('lit-cbm-problem', 'Could not copy examiner script on this browser.');
    });
  }
  function mountCopyScriptButton() {
    var dlBtn = $('lit-cbm-download');
    if (!dlBtn || !dlBtn.parentNode || $('lit-cbm-copy-script')) return;
    var btn = el('button', 'btn btn-text btn-small', 'Copy examiner script');
    btn.type = 'button';
    btn.id = 'lit-cbm-copy-script';
    btn.setAttribute('data-copy-examiner-script', '1');
    btn.addEventListener('click', copyLitExaminerScript);
    dlBtn.parentNode.appendChild(btn);
  }
  function formatLitScoreSummary(res, fd, liveScore) {
    var sm = res && res.summary ? res.summary : null;
    if (!sm) return '';
    var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
    var lines = [];
    lines.push(((fd && fd.name) || kind) + ' \u2014 ' + ((fd && fd.title) || ('Grade ' + grade)) + ' (Form ' + form + ')');
    var meta = [];
    var learner = String(($('f-lit-learner') && $('f-lit-learner').value) || '').trim();
    var examiner = String(($('f-lit-examiner') && $('f-lit-examiner').value) || '').trim();
    var dt = String(($('f-lit-date') && $('f-lit-date').value) || '').trim();
    if (learner) meta.push('Student: ' + learner);
    if (examiner) meta.push('Examiner: ' + examiner);
    if (dt) meta.push('Date: ' + dt);
    if (meta.length) lines.push(meta.join(' \u00b7 '));
    var scoreText = sm.score != null ? (sm.score + ' ' + sm.unitLabel) : noScoreText(sm.noScoreReason);
    var elapsedS = (res && res.payload && res.payload.score && res.payload.score.elapsedS != null)
      ? res.payload.score.elapsedS
      : (sm.elapsedS != null ? sm.elapsedS : readLitElapsedSeconds(kind));
    lines.push('Score: ' + scoreText + ' \u00b7 ' + sm.correct + ' of ' + sm.attempted + ' correct (' + sm.accuracyPct + '% accuracy) \u00b7 ' + elapsedS + 's' + (sm.prorated ? ' (prorated)' : ''));
    if (sm.manyErrors) lines.push(RAN_CAUTION);
    if (kind === 'ORF') {
      lines.push('Miscues: Sub ' + Number(($('f-lit-sub') && $('f-lit-sub').value) || 0)
        + ', Om ' + Number(($('f-lit-om') && $('f-lit-om').value) || 0)
        + ', Ins ' + Number(($('f-lit-ins') && $('f-lit-ins').value) || 0)
        + ', Told ' + Number(($('f-lit-told') && $('f-lit-told').value) || 0)
        + ', SC ' + Number(($('f-lit-sc') && $('f-lit-sc').value) || 0));
    } else if (kind === 'NWF' && liveScore && typeof liveScore.wwr === 'number') {
      lines.push('Whole words read (WWR): ' + liveScore.wwr);
    }
    var missed = liveScore && Array.isArray(liveScore.missedItems) ? liveScore.missedItems : [];
    if (missed.length) {
      var labels = missed.slice(0, 12).map(function (m) {
        return typeof m === 'string' ? m : (m && (m.item || m.label || m.word || m.letter) ? String(m.item || m.label || m.word || m.letter) : '');
      }).filter(Boolean);
      if (labels.length) lines.push('Flagged items: ' + labels.join(', '));
    }
    if (fd && fd.instructionalReference && fd.instructionalReference.displayText) {
      lines.push('Reference: ' + fd.instructionalReference.displayText);
    }
    var litDiCue = litCbmDiCue(kind);
    if (litDiCue) {
      lines.push('Direct Instruction (I do, we do, you do): ' + litDiCue);
    }
    lines.push('Check integrity: hints, worked examples, and bilingual glossary omitted during timed CBM screening.');
    var litFamLang = ($('f-lit-family-lang') && $('f-lit-family-lang').value) ? String($('f-lit-family-lang').value).trim().toLowerCase() : '';
    if (litFamLang && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.formatFamilySummaryLines === 'function') {
      var litFamLines = window.AlloPacketHandoff.formatFamilySummaryLines(litFamLang);
      if (litFamLines.length) lines = lines.concat([''], litFamLines);
    }
    return lines.join('\n');
  }
  function copyLitScoreSummary() {
    setText('lit-cbm-problem', '');
    try {
      var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
      var res = buildCurrentResultJson();
      var fd = litLive.formData && litLive.formData.kind === kind && litLive.formData.grade === grade && litLive.formData.form === form ? litLive.formData : null;
      var liveScore = fd ? currentLitLiveScore() : null;
      var text = formatLitScoreSummary(res, fd, liveScore);
      if (!text) return;
      var btn = $('lit-cbm-copy-score');
      copyPlainText(text, function () {
        if (btn) {
          btn.textContent = 'Copied';
          window.setTimeout(function () { btn.textContent = 'Copy score summary'; }, 2000);
        }
        setText('lit-cbm-copy-score-said', 'Copied progress summary to clipboard.');
      }, function () {
        setText('lit-cbm-problem', 'Could not copy score summary on this browser.');
      });
    } catch (error) {
      setText('lit-cbm-problem', 'Could not prepare the score summary (' + said(error) + ').');
    }
  }
  var LIT_FAMILY_LANGS = [
    ['', 'Family note: English only'],
    ['es', 'Family note: Spanish / Espa\u00f1ol'],
    ['fr', 'Family note: French / Fran\u00e7ais'],
    ['zh', 'Family note: Chinese / \u4e2d\u6587'],
    ['ar', 'Family note: Arabic / \u0627\u0644\u0639\u0631\u0628\u064a\u0629'],
    ['vi', 'Family note: Vietnamese / Ti\u1ebfng Vi\u1ec7t'],
    ['pt', 'Family note: Portuguese / Portugu\u00eas'],
    ['so', 'Family note: Somali / Soomaali'],
    ['ht', 'Family note: Haitian Creole / Krey\u00f2l Ayisyen'],
    ['sw', 'Family note: Swahili / Kiswahili'],
    ['fa', 'Family note: Farsi / \u0641\u0627\u0631\u0633\u06cc'],
    ['ln', 'Family note: Lingala / Ling\u00e1la'],
    ['rw', 'Family note: Kinyarwanda / Ikinyarwanda'],
    ['rn', 'Family note: Kirundi / Ikirundi'],
    ['ps', 'Family note: Pashto / \u067e\u069a\u062a\u0648'],
  ];
  var LIT_CBM_DI_CUES = {
    ORF: 'I do: Preview tricky words and model phrased reading aloud. We do: Echo-read and choral-read the passage together. You do: Student rereads the passage aloud independently.',
    NWF: 'I do: Point under each letter, stretch continuous sounds smoothly, and blend the word. We do: Sound and blend CVC words together. You do: Student reads the target row solo.',
    LNF: 'I do: Name each missed letter clearly and trace its shape. We do: Fold 1 unknown letter into known letters together (Incremental Rehearsal). You do: Student names the row solo.',
    RAN: 'I do: Model a steady, smooth naming rhythm across one practice row. We do: Name two rows in unison at a comfortable pace. You do: Student names the grid independently.',
  };
  function litCbmDiCue(kind) {
    var k = String(kind || '').trim().toUpperCase();
    return has(LIT_CBM_DI_CUES, k) ? LIT_CBM_DI_CUES[k] : '';
  }
  function buildLitConferenceDocxModel() {
    var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
    var res = buildCurrentResultJson();
    var sm = res && res.summary ? res.summary : null;
    if (!sm) return null;
    var fd = litLive.formData && litLive.formData.kind === kind && litLive.formData.grade === grade && litLive.formData.form === form ? litLive.formData : null;
    var liveScore = fd ? currentLitLiveScore() : null;
    var learner = String(($('f-lit-learner') && $('f-lit-learner').value) || '').trim() || 'Student';
    var examiner = String(($('f-lit-examiner') && $('f-lit-examiner').value) || '').trim();
    var dt = String(($('f-lit-date') && $('f-lit-date').value) || '').trim() || new Date().toISOString().slice(0, 10);
    var familyLang = ($('f-lit-family-lang') && $('f-lit-family-lang').value) ? String($('f-lit-family-lang').value).trim().toLowerCase() : '';
    var elapsedS = (res && res.payload && res.payload.score && res.payload.score.elapsedS != null)
      ? res.payload.score.elapsedS
      : (sm.elapsedS != null ? sm.elapsedS : readLitElapsedSeconds(kind));
    var scoreText = sm.score != null ? (sm.score + ' ' + sm.unitLabel) : noScoreText(sm.noScoreReason);
    var measureTitle = ((fd && fd.name) || kind) + ' \u2014 ' + ((fd && fd.title) || ('Grade ' + grade)) + ' (Form ' + form + ')';
    var rowNotes = [];
    if (kind === 'ORF') {
      rowNotes.push('Miscues: Sub ' + Number(($('f-lit-sub') && $('f-lit-sub').value) || 0)
        + ', Om ' + Number(($('f-lit-om') && $('f-lit-om').value) || 0)
        + ', Ins ' + Number(($('f-lit-ins') && $('f-lit-ins').value) || 0)
        + ', Told ' + Number(($('f-lit-told') && $('f-lit-told').value) || 0)
        + ', SC ' + Number(($('f-lit-sc') && $('f-lit-sc').value) || 0));
    } else if (kind === 'NWF' && liveScore && typeof liveScore.wwr === 'number') {
      rowNotes.push('Whole words read (WWR): ' + liveScore.wwr);
    }
    if (sm.manyErrors) rowNotes.push(RAN_CAUTION);
    if (sm.prorated) rowNotes.push('Prorated from ' + elapsedS + 's');
    var missedLabels = (liveScore && Array.isArray(liveScore.missedItems) ? liveScore.missedItems : [])
      .slice(0, 12)
      .map(function (m) {
        return typeof m === 'string' ? m : (m && (m.item || m.label || m.word || m.letter) ? String(m.item || m.label || m.word || m.letter) : '');
      }).filter(Boolean);
    var focusNotes = [];
    if (fd && fd.instructionalReference && fd.instructionalReference.displayText) {
      focusNotes.push('Instructional reference: ' + fd.instructionalReference.displayText + '.');
    }
    var docxDiCue = litCbmDiCue(kind);
    if (docxDiCue) {
      focusNotes.push('Direct Instruction (I do, we do, you do): ' + docxDiCue);
    }
    focusNotes.push('Check integrity: hints, worked examples, and bilingual glossary omitted during timed CBM screening.');
    return {
      title: learner + ' \u2014 ' + ((fd && fd.name) || kind) + ' Conference Handout',
      subtitle: measureTitle + ' \u00b7 ' + scoreText + ' (' + sm.correct + '/' + sm.attempted + ', ' + sm.accuracyPct + '% accuracy, ' + elapsedS + 's).',
      singleStudent: true,
      studentName: learner,
      learner: learner,
      teacher: examiner,
      generatedDate: dt,
      conferenceDate: dt,
      familyLang: familyLang,
      rows: [{
        learner: learner,
        title: measureTitle,
        activity: 'Timed Literacy CBM (' + kind + ')',
        date: dt,
        scoreText: scoreText + ' (' + sm.accuracyPct + '% accuracy)',
        percent: sm.accuracyPct,
        correct: sm.correct,
        total: sm.attempted,
        timeText: elapsedS + 's',
        supports: [],
        notes: rowNotes,
      }],
      studentFocus: [{
        learner: learner,
        strengths: sm.accuracyPct >= 95 ? ['Strong accuracy (' + sm.accuracyPct + '%) on ' + ((fd && fd.name) || kind)] : [],
        missedItems: missedLabels,
        notes: focusNotes.join(' '),
      }],
      summary: { students: 1, files: 1, dateRange: dt },
      notesPrompt: true,
      credits: ['Informal classroom CBM progress check, made offline on this device.'],
    };
  }
  function downloadLitConferenceDocx() {
    setText('lit-cbm-problem', '');
    var docxMod = window.AlloPacketDocx || window.AlloPacketsDocx || null;
    if (!docxMod || typeof docxMod.buildProgressReportDocx !== 'function' || !window.AlloPacketZip) {
      setText('lit-cbm-problem', 'The Word conference report builder is not loaded.');
      return false;
    }
    try {
      var model = buildLitConferenceDocxModel();
      if (!model) return false;
      var pageSize = litPageSizeNow(), fontEntry = printFontEntry(litFontNow());
      var slugWho = String(model.studentName || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'student';
      var kindSlug = String(litKindNow() || 'cbm').toLowerCase();
      var res = docxMod.buildProgressReportDocx(model, {
        singleStudent: true,
        familyLang: model.familyLang,
        pageSize: pageSize,
        fontFamily: fontEntry.docx,
        zip: window.AlloPacketZip,
        filename: 'literacy-cbm-' + kindSlug + '__' + slugWho + '__' + model.generatedDate + '.docx',
      });
      var ok = typeof docxMod.downloadDocx === 'function' ? docxMod.downloadDocx(res, window, doc) : false;
      if (!ok) { setText('lit-cbm-problem', 'This browser cannot save Word files from a page.'); return false; }
      setText('lit-cbm-copy-score-said', 'Downloaded ' + res.filename + '.');
      return true;
    } catch (error) {
      setText('lit-cbm-problem', 'Could not build the Word conference report (' + said(error) + ').');
      return false;
    }
  }
  function mountCopyScoreButton() {
    var fuBtn = $('lit-cbm-followup');
    if (!fuBtn || !fuBtn.parentNode || $('lit-cbm-copy-score')) return;
    var btn = el('button', 'btn btn-text btn-small', 'Copy score summary');
    btn.type = 'button';
    btn.id = 'lit-cbm-copy-score';
    btn.setAttribute('data-copy-lit-score', '1');
    btn.addEventListener('click', copyLitScoreSummary);
    fuBtn.parentNode.appendChild(btn);
    if (!$('f-lit-family-lang')) {
      var langSel = el('select', '');
      langSel.id = 'f-lit-family-lang';
      langSel.setAttribute('aria-label', 'Family conference note language');
      langSel.style.maxWidth = '100%';
      langSel.style.minWidth = '0';
      langSel.style.minHeight = '44px';
      langSel.style.boxSizing = 'border-box';
      LIT_FAMILY_LANGS.forEach(function (pair) {
        var opt = doc.createElement('option');
        opt.value = pair[0];
        opt.textContent = pair[1];
        langSel.appendChild(opt);
      });
      try {
        var rawUdl = readStorage(SHARED_UDL_KEY, '');
        if (rawUdl) {
          var parsedUdl = parseJsonHelper(rawUdl, null);
          var bi = parsedUdl && typeof parsedUdl.bilingualLang === 'string' ? parsedUdl.bilingualLang.trim().toLowerCase() : '';
          if (bi && LIT_FAMILY_LANGS.some(function (p) { return p[0] === bi; })) langSel.value = bi;
        }
      } catch (_) {}
      langSel.addEventListener('change', syncLitWordCardsLink);
      fuBtn.parentNode.appendChild(langSel);
    }
    if (!$('lit-cbm-conference-docx')) {
      var docxBtn = el('button', 'btn btn-small', 'Word conference report (.docx)');
      docxBtn.type = 'button';
      docxBtn.id = 'lit-cbm-conference-docx';
      docxBtn.setAttribute('data-download-lit-conference-docx', '1');
      docxBtn.addEventListener('click', downloadLitConferenceDocx);
      fuBtn.parentNode.appendChild(docxBtn);
    }
    var status = el('span', 'hint', '');
    status.id = 'lit-cbm-copy-score-said';
    status.setAttribute('role', 'status');
    fuBtn.parentNode.appendChild(status);
  }
  function isEditableTarget(target) {
    if (!target || typeof target.tagName !== 'string') return false;
    var tag = target.tagName.toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
  }
  function isInteractiveTarget(target) {
    if (isEditableTarget(target)) return true;
    if (!target || typeof target.tagName !== 'string') return false;
    var tag = target.tagName.toUpperCase();
    if (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') return true;
    if (typeof target.closest === 'function' && target.closest('button,a,summary,[role="button"],[role="tab"],[role="menuitem"],[role="link"]')) return true;
    return false;
  }
  function onLitKeydown(ev) {
    if (!ev || ev.defaultPrevented || ev.repeat || ev.isComposing || ev.keyCode === 229 || !litLive.formData) return;
    if (ev.target && typeof ev.target.closest === 'function' && ev.target.closest('[role="dialog"]')) return;
    var key = String(ev.key || '');
    var lower = key.toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && !ev.altKey && lower === 'z') {
      if (!isEditableTarget(ev.target) && litLive.undoStack.length) {
        ev.preventDefault();
        undoLitTap();
      }
      return;
    }
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (isEditableTarget(ev.target)) return;
    if (lower === 'p' || lower === 't' || ((key === ' ' || key === 'Spacebar') && !isInteractiveTarget(ev.target))) {
      ev.preventDefault();
      if (litLive.running) pauseLitTimer();
      else startLitTimer();
      return;
    }
    if (ev.shiftKey && lower === 'r') {
      ev.preventDefault();
      restartLitTimerOnly();
      return;
    }
    if (lower === 'l') {
      ev.preventDefault();
      litLive.mode = litLive.mode === 'last'
        ? (litLive.formData.kind === 'ORF' ? 'sub' : 'missed')
        : 'last';
      drawLitModeBar();
      return;
    }
    if (/^[1-6]$/.test(key)) {
      var modes = litLive.formData.kind === 'ORF' ? ORF_MODES : (litLive.formData.kind === 'NWF' ? NWF_MODES : GRID_MODES);
      var idx = Number(key) - 1;
      if (modes[idx]) {
        ev.preventDefault();
        litLive.mode = modes[idx][0];
        drawLitModeBar();
      }
    }
  }
  function mountLitShortcutsLegend() {
    var modeBar = $('lit-cbm-mode-bar');
    if (!modeBar || !modeBar.parentNode || $('lit-cbm-shortcuts')) return;
    var details = el('details', 'why');
    details.id = 'lit-cbm-shortcuts';
    details.appendChild(el('summary', '', 'Keyboard shortcuts for live scoring'));
    details.appendChild(el('p', 'hint', 'T or P (or Space outside buttons): start or pause timer \u00b7 Shift+R: restart timer without clearing taps \u00b7 L: toggle Set Last Item \u00b7 1 to 6: pick tap mode \u00b7 Ctrl or Cmd + Z: undo last tap \u00b7 Right-click any item: mark last item.'));
    modeBar.parentNode.insertBefore(details, modeBar.nextSibling);
  }
  var LIT_CBM_PREFS_KEY = 'alloflow_lit_cbm_prefs_v1';
  function seedLitMutePref() {
    var muteBox = $('f-lit-mute');
    if (!muteBox) return;
    try {
      var raw = readStorage(LIT_CBM_PREFS_KEY, '');
      if (raw) {
        var parsed = parseJsonHelper(raw, null);
        if (parsed && typeof parsed === 'object' && typeof parsed.muteChime === 'boolean') {
          muteBox.checked = parsed.muteChime;
        }
      }
    } catch (_) {}
    muteBox.addEventListener('change', function () {
      try {
        var payload = JSON.stringify({ muteChime: !!muteBox.checked });
        var sh = studioHelpers();
        if (sh && typeof sh.writeStorageItem === 'function' && typeof window !== 'undefined') {
          sh.writeStorageItem(window, LIT_CBM_PREFS_KEY, payload);
        } else {
          var ls = window.localStorage;
          if (ls && typeof ls.setItem === 'function') ls.setItem(LIT_CBM_PREFS_KEY, payload);
        }
      } catch (_) {}
    });
  }
  var seededUdlForm = '';
  function seedLitUdlDefaults() {
    try {
      var raw = readStorage(SHARED_UDL_KEY, '');
      if (!raw) return;
      var parsed = parseJsonHelper(raw, null);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
      var ff = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      if (has(PRINT_FONTS, ff) && $('f-lit-font')) $('f-lit-font').value = ff;
      var ps = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      if ((ps === 'a4' || ps === 'letter') && $('f-lit-page-size')) $('f-lit-page-size').value = ps;
      var fm = typeof parsed.form === 'string' ? parsed.form.trim().toUpperCase() : '';
      if (fm === 'A' || fm === 'B' || fm === 'C') seededUdlForm = fm;
    } catch (_) {}
  }
  function applySeededLitForm() {
    if (!seededUdlForm || !$('f-lit-form')) return;
    if (Array.prototype.some.call($('f-lit-form').options, function (o) { return o.value === seededUdlForm; })) {
      $('f-lit-form').value = seededUdlForm;
      syncLitCbmControls(true);
    }
  }
  function openLitFollowupPractice(openScript) {
    var wantScript = openScript === true;
    setText('lit-cbm-problem', '');
    var kind = litKindNow(), grade = litGradeNow(), form = litFormNow();
    var fallbackScriptUrl = kind === 'ORF'
      ? 'packets-read-along.html#script=1'
      : kind === 'NWF'
        ? 'packets-make.html#activities=blending,mapping&script=1'
        : 'packets-symbol-runner.html#script=1';
    var handoff = window.AlloPacketHandoff;
    if (!handoff || typeof handoff.redirectDraft !== 'function') {
      if (wantScript) { try { window.location.href = fallbackScriptUrl; } catch (_) {} return; }
      setText('lit-cbm-problem', 'Follow-up handoff is not available on this browser.');
      return;
    }
    var fd = litLive.formData || (builder && typeof builder.getLiteracyCbmFormData === 'function'
      ? builder.getLiteracyCbmFormData({ kind: kind, grade: grade, form: form, ranType: ranTypeNow() }) : null);
    var learner = String(($('f-lit-learner') && $('f-lit-learner').value) || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    var studentCodes = learner ? [learner] : [];
    var liveScore = fd ? currentLitLiveScore() : null;
    var missed = (liveScore && Array.isArray(liveScore.missedItems)) ? liveScore.missedItems : [];

    if (kind === 'ORF') {
      var passage = (fd && typeof fd.passage === 'string' && fd.passage.trim())
        ? fd.passage.trim()
        : ((fd && Array.isArray(fd.items)) ? fd.items.map(function (it) { return it.label; }).join(' ') : '');
      if (!passage) {
        if (wantScript) { try { window.location.href = fallbackScriptUrl; } catch (_) {} return; }
        setText('lit-cbm-problem', 'No ORF passage is loaded to send to Read-Along.');
        return;
      }
      var orfTitle = 'Repeated Reading: ' + ((fd && fd.title) || ('Grade ' + grade + ' Form ' + form));
      var orfRes = null;
      try { orfRes = buildCurrentResultJson(); } catch (_) { orfRes = null; }
      var orfSum = orfRes && orfRes.summary ? orfRes.summary : null;
      var wcpmSummary = orfSum && orfSum.score != null ? (orfSum.score + ' WCPM (' + orfSum.accuracyPct + '% accuracy)') : '';
      var miscuePairs = [
        ['Substitutions', Number(($('f-lit-sub') && $('f-lit-sub').value) || 0) || 0],
        ['Omissions', Number(($('f-lit-om') && $('f-lit-om').value) || 0) || 0],
        ['Insertions', Number(($('f-lit-ins') && $('f-lit-ins').value) || 0) || 0],
        ['Told (3s hesitation)', Number(($('f-lit-told') && $('f-lit-told').value) || 0) || 0],
      ].filter(function (p) { return p[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; });
      var topMiscuePattern = miscuePairs.length ? (miscuePairs[0][0] + ' (' + miscuePairs[0][1] + ')') : '';
      var orfDraft = {
        kind: 'cbm_orf',
        mode: 'practice',
        title: orfTitle.slice(0, 120),
        text: passage.slice(0, 6000),
        lang: 'en',
        studentCodes: studentCodes,
        wcpmSummary: wcpmSummary,
        topMiscuePattern: topMiscuePattern,
        focusSummary: missed.length ? ('Missed words: ' + missed.slice(0, 12).map(function (m) { return typeof m === 'string' ? m : (m.item || m.label || m.word || ''); }).filter(Boolean).join(', ')) : 'Repeated reading practice from ORF check',
      };
      if (wantScript) orfDraft.openScript = true;
      handoff.redirectDraft(orfDraft, 'packets-read-along.html').catch(function (err) {
        if (wantScript) { try { window.location.href = fallbackScriptUrl; } catch (_) {} return; }
        setText('lit-cbm-problem', 'Could not open Read-Along (' + said(err) + ').');
      });
      return;
    }
    if (kind === 'NWF') {
      var nwfDraft = {
        kind: 'cbm_nwf',
        title: ('NWF Follow-Up: ' + ((fd && fd.title) || ('Grade ' + grade + ' Form ' + form))).slice(0, 120),
        activities: ['blending', 'mapping'],
        studentCodes: studentCodes,
        focusSummary: 'Blending and sound mapping practice after ' + ((fd && fd.title) || 'NWF check'),
      };
      if (wantScript) nwfDraft.openScript = true;
      handoff.redirectDraft(nwfDraft, 'packets-make.html').catch(function (err) {
        if (wantScript) { try { window.location.href = fallbackScriptUrl; } catch (_) {} return; }
        setText('lit-cbm-problem', 'Could not open phonics and sound practice (' + said(err) + ').');
      });
      return;
    }
    // LNF or RAN -> Symbol Runner
    var syms = [];
    var pushSym = function (v) {
      var s = String(v || '').trim();
      if (s && syms.indexOf(s) < 0 && syms.length < 24) syms.push(s);
    };
    // 2026-12-09: a picture's name is a word to read, so it is not sent as a symbol to name.
    var namesPictures = !!(fd && fd.ranType === 'pictures');
    if (!namesPictures) missed.forEach(function (m) { pushSym(typeof m === 'string' ? m : (m && (m.item || m.label || m.letter || m.word))); });
    if (!namesPictures && syms.length < 4 && fd && Array.isArray(fd.items)) {
      fd.items.forEach(function (it) { if (syms.length < 16) pushSym(it.label || it.letter); });
    }
    var srDraft = {
      kind: 'cbm_lnf_ran',
      measure: kind === 'RAN' ? 'ran' : 'lnf',
      title: (kind + ' Fluency Practice: ' + ((fd && fd.title) || ('Grade ' + grade + ' Form ' + form))).slice(0, 120),
      missedItems: syms,
      studentCodes: studentCodes,
      focusSummary: kind + ' rapid naming practice' + (missed.length ? (' (' + missed.length + ' flagged items)') : ''),
    };
    if (wantScript) srDraft.openScript = true;
    handoff.redirectDraft(srDraft, 'packets-symbol-runner.html').catch(function (err) {
      if (wantScript) { try { window.location.href = fallbackScriptUrl; } catch (_) {} return; }
      setText('lit-cbm-problem', 'Could not open quick-naming practice (' + said(err) + ').');
    });
  }
  function openLitCbmScript() {
    openLitFollowupPractice(true);
  }
  function cleanCbmLearnerCode(raw) {
    var t = String(raw == null ? '' : raw);
    try {
      t = (t.normalize ? t.normalize('NFC') : t).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '');
    } catch (_) {
      t = t.replace(/[^\w .-]+/g, '');
    }
    return t.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
  }
  function applyHashSelection() {
    var raw = String((window.location && window.location.hash) || '').replace(/^#/, '').trim();
    if (!raw) return;
    var map = Object.create(null);
    var remaining = [];
    raw.split('&').forEach(function (pair) {
      var eq = pair.indexOf('=');
      if (eq <= 0) { if (pair) remaining.push(pair); return; }
      var k = pair.slice(0, eq).trim().toLowerCase();
      var v = '';
      try { v = decodeURIComponent(pair.slice(eq + 1).replace(/\+/g, ' ')).trim(); } catch (_) { v = ''; }
      if (k === 'learners' || k === 'learner') {
        if (v) map.learners = v;
        return; // scrubbed from history immediately
      }
      remaining.push(pair);
      if (v) map[k] = v;
    });
    if (map.learners) {
      var firstCode = String(map.learners).split(/[\r\n,;]+/).map(cleanCbmLearnerCode).filter(function (c) { return c && c !== 'SmallGroup'; })[0] || '';
      if (firstCode && $('f-lit-learner')) {
        $('f-lit-learner').value = firstCode;
      }
      if (window.history && typeof window.history.replaceState === 'function' && window.location) {
        var nextHash = remaining.length ? ('#' + remaining.join('&')) : '';
        try { window.history.replaceState(null, '', window.location.pathname + (window.location.search || '') + nextHash); } catch (_) {}
      }
    }
    if (!litCatalog) return;
    if (map.kind) {
      var upper = map.kind.toUpperCase();
      if (litCatalog[upper] && litCatalog[upper].available && $('f-lit-kind')) $('f-lit-kind').value = upper;
    }
    syncLitCbmControls(false);
    if (map.grade && $('f-lit-grade')) {
      var gv = map.grade.toUpperCase() === 'K' ? 'K' : map.grade;
      if (Array.prototype.some.call($('f-lit-grade').options, function (o) { return o.value === gv; })) {
        $('f-lit-grade').value = gv;
        syncLitCbmControls(true);
      }
    }
    if (map.form && $('f-lit-form')) {
      var fv = map.form.toUpperCase();
      if (Array.prototype.some.call($('f-lit-form').options, function (o) { return o.value === fv; })) {
        $('f-lit-form').value = fv;
        syncLitCbmControls(true);
      }
    }
  }

  function revokeCbmClipBlob() {
    if (cbmClipBlobUrl) {
      try { URL.revokeObjectURL(cbmClipBlobUrl); } catch (_) {}
      cbmClipBlobUrl = '';
    }
  }
  function parseCbmOralFilename(fileName) {
    var base = String(fileName || '').split(/[\\/]/).pop() || '';
    var m = /^oral-reading-([a-z0-9_-]+)-step(\d+)-(\d{4}-\d{2}-\d{2})\.(?:webm|ogg|wav|mp4)$/i.exec(base);
    if (m) {
      return {
        learner: cleanCbmLearnerCode(m[1]),
        step: Math.max(1, Math.min(16, Number(m[2]) || 1)),
        date: m[3],
        title: 'Step ' + Math.max(1, Math.min(16, Number(m[2]) || 1)) + ' Oral Reading Clip',
      };
    }
    var stem = base.replace(/\.(?:webm|ogg|wav|mp4)$/i, '').replace(/[^a-z0-9_-]+/gi, ' ').trim();
    return {
      learner: cleanCbmLearnerCode(stem.split(/[\s_-]+/)[0] || ''),
      step: 1,
      date: '',
      title: stem ? stem.slice(0, 80) : 'Oral Reading Clip',
    };
  }
  function setCbmClipSpeed(rate) {
    var r = (rate === 1.25 || rate === 1.5) ? rate : 1;
    var audio = $('lit-cbm-clip-audio');
    if (audio) {
      try { audio.playbackRate = r; } catch (_) {}
    }
    Array.prototype.forEach.call(doc.querySelectorAll('[data-cbm-speed]'), function (btn) {
      var on = Number(btn.getAttribute('data-cbm-speed')) === r;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.classList.toggle('btn-primary', on);
    });
  }
  function clearCbmAsyncClip() {
    revokeCbmClipBlob();
    cbmAsyncClips = [];
    var audio = $('lit-cbm-clip-audio');
    if (audio) {
      try { audio.pause(); } catch (_) {}
      audio.removeAttribute('src');
      try { if (typeof audio.load === 'function') audio.load(); } catch (_) {}
    }
    show('lit-cbm-clip-player-wrap', false);
    show('lit-cbm-clip-select', false);
    show('lit-cbm-clip-select-label', false);
    setText('lit-cbm-clip-status', '');
    if ($('lit-cbm-clip-file')) $('lit-cbm-clip-file').value = '';
    loadLitLiveForm(false);
  }
  function applyCbmClipWordsToGrid(clip) {
    if (!clip || !Array.isArray(clip.words) || !clip.words.length) return;
    if ($('f-lit-kind') && $('f-lit-kind').value !== 'ORF') {
      $('f-lit-kind').value = 'ORF';
      syncLitCbmControls(false, false);
    }
    var words = clip.words.slice(0, 350);
    var items = words.map(function (w, idx) { return { index: idx, label: String(w) }; });
    var lines = [];
    for (var i = 0; i < items.length; i += 10) {
      var slice = items.slice(i, i + 10);
      lines.push({
        lineNum: Math.floor(i / 10) + 1,
        cumulative: i + slice.length,
        entries: slice,
      });
    }
    litLive.formData = {
      kind: 'ORF',
      grade: litGradeNow() || '3',
      form: litFormNow() || 'A',
      name: 'Oral Reading Fluency (Async Clip)',
      title: clip.title || 'Async Oral Reading Clip',
      unitLabel: 'WCPM',
      timeLimitS: (clip.durationSec && clip.durationSec > 0) ? Math.min(600, Math.round(clip.durationSec)) : 60,
      totalCount: items.length,
      passage: clip.text || words.join(' '),
      passageText: clip.text || words.join(' '),
      items: items,
      lines: lines,
    };
    resetLitLiveCompanion(false);
    if (clip.durationSec && clip.durationSec > 0) {
      litLive.elapsedSec = Math.min(600, Math.round(clip.durationSec));
      if ($('f-lit-seconds')) $('f-lit-seconds').value = String(litLive.elapsedSec);
    }
    litLive.lastAttemptedIndex = items.length - 1;
    drawLitTimerDisplay();
    refreshLitGridButtons();
    drawLitLiveSummary(true);
  }
  function loadSelectedCbmClip(idx) {
    var clip = cbmAsyncClips[idx];
    if (!clip) return;
    var audio = $('lit-cbm-clip-audio');
    if (audio) {
      audio.src = clip.blobUrl || clip.dataUrl || '';
      try { if (typeof audio.load === 'function') audio.load(); } catch (_) {}
      setCbmClipSpeed(1);
    }
    show('lit-cbm-clip-player-wrap', true);
    if (clip.learner && $('f-lit-learner')) $('f-lit-learner').value = clip.learner;
    if (clip.date && /^\d{4}-\d{2}-\d{2}/.test(clip.date) && $('f-lit-date')) $('f-lit-date').value = clip.date.slice(0, 10);
    if (clip.durationSec && clip.durationSec > 0 && $('f-lit-seconds')) {
      $('f-lit-seconds').value = String(Math.min(600, Math.round(clip.durationSec)));
    }
    if (Array.isArray(clip.words) && clip.words.length) {
      applyCbmClipWordsToGrid(clip);
      setText('lit-cbm-clip-status', 'Loaded "' + clip.title + '" (' + clip.words.length + ' words' + (clip.durationSec ? (', ' + clip.durationSec + 's') : '') + ') into the tap-to-score grid below.');
    } else {
      if ($('f-lit-kind') && $('f-lit-kind').value !== 'ORF') {
        $('f-lit-kind').value = 'ORF';
        syncLitCbmControls(false, false);
      }
      setText('lit-cbm-clip-status', 'Loaded audio clip "' + clip.title + '". Pick the matching ORF passage above or tap words below while listening.');
    }
    updateLitScorePreview();
  }
  function handleLitClipFile(file) {
    if (!file) return;
    var fName = String(file.name || '');
    var fType = String(file.type || '').toLowerCase();
    revokeCbmClipBlob();
    cbmAsyncClips = [];
    if (/\.(?:webm|ogg|wav)$/i.test(fName) || /^audio\//i.test(fType)) {
      var meta = parseCbmOralFilename(fName);
      try { cbmClipBlobUrl = URL.createObjectURL(file); } catch (_) { cbmClipBlobUrl = ''; }
      if (!cbmClipBlobUrl) {
        setText('lit-cbm-clip-status', 'Could not open that audio clip in this browser.');
        return;
      }
      cbmAsyncClips = [{
        title: meta.title,
        learner: meta.learner,
        date: meta.date,
        durationSec: 0,
        words: [],
        text: '',
        blobUrl: cbmClipBlobUrl,
        dataUrl: '',
      }];
      show('lit-cbm-clip-select', false);
      show('lit-cbm-clip-select-label', false);
      loadSelectedCbmClip(0);
      return;
    }
    if (/\.json$/i.test(fName) || fType.indexOf('json') >= 0) {
      var readerPromise = typeof file.text === 'function' ? file.text() : Promise.reject(new Error('Cannot read file'));
      readerPromise.then(function (rawTxt) {
        var parsed = parseJsonHelper(rawTxt, null);
        if (!parsed || typeof parsed !== 'object') {
          setText('lit-cbm-clip-status', 'That file is not valid JSON.');
          return;
        }
        var rawClips = Array.isArray(parsed.oralClips) ? parsed.oralClips : (parsed.payload && Array.isArray(parsed.payload.oralClips) ? parsed.payload.oralClips : []);
        var topLearner = cleanCbmLearnerCode(parsed.learner || parsed.learnerCode || parsed.studentCode || parsed.code || '');
        var valid = [];
        rawClips.forEach(function (c, idx) {
          if (!c || typeof c !== 'object') return;
          var du = typeof c.dataUrl === 'string' ? c.dataUrl.trim() : '';
          if (!du || du.length > 360000 || !SAFE_CLIP_DATA_URL_RE.test(du)) return;
          var txt = String(c.text || '').replace(/\s+/g, ' ').trim().slice(0, 2400);
          var words = Array.isArray(c.words)
            ? c.words.map(function (w) { return String(w || '').trim(); }).filter(Boolean).slice(0, 350)
            : (txt ? txt.split(/\s+/).filter(Boolean).slice(0, 350) : []);
          valid.push({
            title: String(c.title || ('Step ' + (c.step || 1) + ' Clip ' + (idx + 1))).slice(0, 100),
            learner: cleanCbmLearnerCode(c.learner || topLearner),
            date: String(c.recordedAt || '').slice(0, 10),
            durationSec: (Number(c.durationSec) > 0) ? Math.min(600, Math.round(Number(c.durationSec))) : 0,
            words: words,
            text: txt || words.join(' '),
            dataUrl: du,
            blobUrl: '',
          });
        });
        if (!valid.length) {
          setText('lit-cbm-clip-status', 'No playable oralClips audio recordings were found in that JSON file.');
          return;
        }
        cbmAsyncClips = valid;
        var sel = $('lit-cbm-clip-select');
        if (sel) {
          sel.textContent = '';
          valid.forEach(function (cl, i) {
            var opt = el('option', '', (cl.learner ? (cl.learner + ' — ') : '') + cl.title + (cl.durationSec ? (' (' + cl.durationSec + 's)') : ''));
            opt.value = String(i);
            sel.appendChild(opt);
          });
          show('lit-cbm-clip-select', valid.length > 1);
          show('lit-cbm-clip-select-label', valid.length > 1);
        }
        loadSelectedCbmClip(0);
      }).catch(function () {
        setText('lit-cbm-clip-status', 'Could not read that JSON file.');
      });
      return;
    }
    setText('lit-cbm-clip-status', 'Choose a .webm, .ogg, .wav clip or a Pathway Turn-In JSON containing oralClips.');
  }

  function start() {
    builder = window.AlloPacketChecks;
    if (!builder || typeof builder.listLiteracyCbmForms !== 'function') {
      show('cbm-workspace', false);
      show('load-problem', true);
      return;
    }
    litCatalog = builder.listLiteracyCbmForms();
    var any = ['ORF', 'NWF', 'LNF', 'RAN'].some(function (k) { return litCatalog[k] && litCatalog[k].available; });
    if (!any) {
      show('cbm-workspace', false);
      show('load-problem', true);
      return;
    }
    if ($('f-lit-kind')) $('f-lit-kind').addEventListener('change', function () { syncLitCbmControls(false, true); });
    if ($('f-lit-grade')) $('f-lit-grade').addEventListener('change', function () { syncLitCbmControls(true, true); });
    if ($('f-lit-ran-type')) $('f-lit-ran-type').addEventListener('change', function () { ranTypePicked = true; syncLitCbmControls(true, true); });
    if ($('f-lit-ran-stop')) $('f-lit-ran-stop').addEventListener('change', function () { syncLitCbmControls(true, true); });
    if ($('f-lit-form')) $('f-lit-form').addEventListener('change', function () { syncLitCbmControls(true, true); });
    if ($('lit-cbm-download')) $('lit-cbm-download').addEventListener('click', downloadLitExaminerSheet);
    if ($('lit-cbm-download-docx')) $('lit-cbm-download-docx').addEventListener('click', downloadLitExaminerDocx);
    if ($('lit-cbm-timer-start')) $('lit-cbm-timer-start').addEventListener('click', startLitTimer);
    if ($('lit-cbm-timer-pause')) $('lit-cbm-timer-pause').addEventListener('click', pauseLitTimer);
    if ($('lit-cbm-timer-restart')) $('lit-cbm-timer-restart').addEventListener('click', restartLitTimerOnly);
    if ($('lit-cbm-timer-reset')) $('lit-cbm-timer-reset').addEventListener('click', function () { resetLitLiveCompanion(true); });
    if ($('lit-cbm-timer-stop-mark')) $('lit-cbm-timer-stop-mark').addEventListener('click', stopAndMarkLitLast);
    if ($('lit-cbm-undo')) $('lit-cbm-undo').addEventListener('click', undoLitTap);
    if ($('lit-cbm-export-json')) $('lit-cbm-export-json').addEventListener('click', exportLitResultJson);
    if ($('lit-cbm-open-results')) $('lit-cbm-open-results').addEventListener('click', openLitResultInResults);
    if ($('lit-cbm-followup')) $('lit-cbm-followup').addEventListener('click', openLitFollowupPractice);
    if ($('lit-cbm-clip-file')) {
      $('lit-cbm-clip-file').addEventListener('change', function (ev) {
        var f = ev && ev.target && ev.target.files && ev.target.files[0];
        if (f) handleLitClipFile(f);
      });
    }
    if ($('lit-cbm-clip-select')) {
      $('lit-cbm-clip-select').addEventListener('change', function () {
        loadSelectedCbmClip(Number($('lit-cbm-clip-select').value) || 0);
      });
    }
    if ($('lit-cbm-clip-clear')) $('lit-cbm-clip-clear').addEventListener('click', clearCbmAsyncClip);
    Array.prototype.forEach.call(doc.querySelectorAll('[data-cbm-speed]'), function (btn) {
      btn.addEventListener('click', function () { setCbmClipSpeed(Number(btn.getAttribute('data-cbm-speed')) || 1); });
    });
    if ($('lit-cbm-clip-audio')) {
      $('lit-cbm-clip-audio').addEventListener('loadedmetadata', function () {
        var a = $('lit-cbm-clip-audio');
        if (a && isFinite(a.duration) && a.duration > 0) {
          var sec = Math.max(1, Math.min(600, Math.round(a.duration)));
          if ($('f-lit-seconds') && (!Number($('f-lit-seconds').value) || Number($('f-lit-seconds').value) === 60)) {
            $('f-lit-seconds').value = String(sec);
            litLive.elapsedSec = sec;
            drawLitTimerDisplay();
            drawLitLiveSummary(true);
          }
        }
      });
    }
    mountCopyScriptButton();
    if ($('lit-cbm-open-script')) $('lit-cbm-open-script').addEventListener('click', openLitCbmScript);
    mountCopyScoreButton();
    mountLitShortcutsLegend();
    doc.addEventListener('keydown', onLitKeydown);
    var syncErrorsFromMiscues = function () {
      var subV = Math.max(0, Math.round(Number(($('f-lit-sub') && $('f-lit-sub').value) || 0) || 0));
      var omV = Math.max(0, Math.round(Number(($('f-lit-om') && $('f-lit-om').value) || 0) || 0));
      var insV = Math.max(0, Math.round(Number(($('f-lit-ins') && $('f-lit-ins').value) || 0) || 0));
      var toldV = Math.max(0, Math.round(Number(($('f-lit-told') && $('f-lit-told').value) || 0) || 0));
      var mSum = subV + omV + insV + toldV;
      var errEl = $('f-lit-errors');
      if (errEl) {
        var curErr = Math.max(0, Math.round(Number(errEl.value || 0) || 0));
        if (mSum > curErr || curErr === lastSyncedMiscueSum) errEl.value = String(mSum);
      }
      lastSyncedMiscueSum = mSum;
      updateLitScorePreview();
    };
    ['f-lit-sub', 'f-lit-om', 'f-lit-ins', 'f-lit-told'].forEach(function (id) {
      var node = $(id);
      if (node) node.addEventListener('input', syncErrorsFromMiscues);
    });
    ['f-lit-learner', 'f-lit-examiner', 'f-lit-date', 'f-lit-attempted', 'f-lit-errors', 'f-lit-seconds', 'f-lit-sc'].forEach(function (id) {
      var node = $(id);
      if (node) node.addEventListener('input', updateLitScorePreview);
    });
    seedLitUdlDefaults();
    seedLitMutePref();
    syncLitCbmControls(false);
    applySeededLitForm();
    applyHashSelection();
    window.addEventListener('beforeunload', function (ev) {
      if (!hasUnsavedLitWork()) return;
      ev.preventDefault();
      ev.returnValue = '';
      return '';
    });
    window.addEventListener('pagehide', function () {
      stopLitTimer();
      revokeCbmClipBlob();
      doc.removeEventListener('keydown', onLitKeydown);
    });
  }

  try { start(); } catch (error) {
    show('cbm-workspace', false);
    setText('load-problem-text', 'The page stopped while starting (' + said(error) + '). Load the page again.');
    show('load-problem', true);
  }
})();
