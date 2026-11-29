// Controller for packets-sound-check.html (Adaptive Sound Skills Check).
// Runs entirely in this browser tab with zero network requests and zero AI.
(function () {
  'use strict';

  var api = window.AlloSoundCheck;
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  };

  var ADJ = ['Alpine', 'Amber', 'Bright', 'Calm', 'Cedar', 'Clear', 'Cobalt', 'Coral', 'Crisp', 'Dawn', 'Fern', 'Flint', 'Forest', 'Gentle', 'Golden', 'Harbor', 'Hazel', 'Indigo', 'Ivory', 'Jade', 'Lively', 'Maple', 'Meadow', 'Misty', 'Mossy', 'Nimbus', 'Noble', 'Ochre', 'Olive', 'Pebble', 'Pine', 'Prairie', 'Quartz', 'Quiet', 'River', 'Russet', 'Saffron', 'Silver', 'Solar', 'Spruce', 'Steady', 'Summit', 'Sunny', 'Swift', 'Timber', 'Willow'];
  var ANI = ['Badger', 'Beaver', 'Bison', 'Bobcat', 'Caribou', 'Condor', 'Cougar', 'Crane', 'Cricket', 'Dolphin', 'Eagle', 'Egret', 'Elk', 'Falcon', 'Finch', 'Fox', 'Gazelle', 'Gecko', 'Giraffe', 'Hawk', 'Heron', 'Ibis', 'Iguana', 'Jaguar', 'Jay', 'Kestrel', 'Koala', 'Lemur', 'Leopard', 'Lizard', 'Loon', 'Lynx', 'Marmot', 'Marten', 'Moose', 'Newt', 'Ocelot', 'Osprey', 'Otter', 'Owl', 'Panda', 'Panther', 'Pelican', 'Penguin', 'Puffin', 'Puma', 'Quail', 'Rabbit', 'Raccoon', 'Raven', 'Robin', 'Salmon', 'Seal', 'Wolf'];

  var engine = null;
  var startedAt = 0;
  var itemStartedAt = 0;
  var timerId = null;
  var currentMode = 'adult';
  var lastFiles = null;
  var autoQr = null;
  var biOn = true;
  var replays = 0;
  var audioFailures = 0;

  function selectedHomeLang() {
    return ($('sc-lang') && $('sc-lang').value) || '';
  }

  function currentBiPack() {
    return typeof api.bilingualPack === 'function' ? api.bilingualPack(selectedHomeLang()) : null;
  }

  function syncBiUi() {
    var pack = currentBiPack();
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
      runNote.textContent = pack.runNote;
    }
    if (doneNote) {
      doneNote.hidden = !biOn;
      doneNote.dir = pack.dir;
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
      if ($('sc-qr-head')) $('sc-qr-head').textContent = 'Sealed QR for teacher (key ' + fp + ')';
      if ($('sc-qr-note')) $('sc-qr-note').textContent = 'Scan this code on Collect by sealed QR in this browser — no file transfer needed.';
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

  function stopTimer() {
    if (timerId) { window.clearInterval(timerId); timerId = null; }
  }

  function startTimer() {
    stopTimer();
    itemStartedAt = Date.now();
    var out = $('sc-timer');
    if (currentMode === 'student') {
      if (out) out.hidden = true;
      return;
    }
    if (out) { out.hidden = false; out.textContent = '0.0 s'; }
    timerId = window.setInterval(function () {
      if (!out) return;
      var s = (Date.now() - itemStartedAt) / 1000;
      out.textContent = s.toFixed(1) + ' s' + (s >= 2 ? ' (2+ s)' : '');
    }, 100);
  }

  function speakPrompt(text) {
    try {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance !== 'function') {
        audioFailures++;
        if ($('sc-run-note')) {
          $('sc-run-note').hidden = false;
          $('sc-run-note').textContent = 'Device voice is not available in this browser — an adult should read the prompt aloud.';
        }
        return;
      }
      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var enVoices = voices.filter(function (v) { return v && /^en/i.test(v.lang || ''); });
      var localEn = enVoices.filter(function (v) { return v.localService; });
      var picked = localEn[0] || enVoices[0] || voices[0] || null;
      if (!localEn.length && $('sc-run-note')) {
        $('sc-run-note').hidden = false;
        $('sc-run-note').textContent = picked
          ? 'No local voice detected — if audio does not play offline, an adult should read aloud.'
          : 'No device voice detected — an adult should read the prompt aloud.';
        if (!picked) { audioFailures++; return; }
      }
      window.speechSynthesis.cancel();
      var spoken = typeof api.spokenPrompt === 'function' ? api.spokenPrompt(text) : String(text || '');
      var u = new SpeechSynthesisUtterance(spoken);
      if (picked) u.voice = picked;
      u.lang = 'en-US';
      u.rate = 0.9;
      u.onerror = function () {
        audioFailures++;
        if ($('sc-run-note')) {
          $('sc-run-note').hidden = false;
          $('sc-run-note').textContent = 'Audio could not play on this device — read the prompt aloud.';
        }
      };
      window.speechSynthesis.speak(u);
    } catch (_) {
      audioFailures++;
    }
  }

  function showScreen(id) {
    ['sc-setup', 'sc-run', 'sc-done'].forEach(function (k) {
      var node = $(k);
      if (node) node.hidden = (k !== id);
    });
  }

  function renderItem() {
    if (!engine) return;
    if ($('sc-run-note')) { $('sc-run-note').hidden = true; $('sc-run-note').textContent = ''; }
    var cur = engine.currentItem();
    if (!cur) { renderSummary(); return; }
    if ($('sc-undo')) $('sc-undo').hidden = !(currentMode === 'adult' && cur.itemNumber > 1);
    $('sc-run-level').textContent = 'Level ' + cur.level + ' — ' + cur.levelInfo.name;
    $('sc-run-meta').textContent = 'Item ' + (cur.indexInLevel + 1) + ' of ' + cur.ofInLevel + ' at this level · Question ' + cur.itemNumber + ' overall';
    $('sc-prompt-text').textContent = cur.item.prompt;

    var hint = $('sc-answer-hint');
    var adultRow = $('sc-adult-controls');
    var studentBox = $('sc-student-choices');
    if (currentMode === 'adult') {
      hint.hidden = false;
      hint.textContent = 'Expected answer: ' + cur.item.answer;
      adultRow.hidden = false;
      studentBox.hidden = true;
    } else {
      hint.hidden = true;
      adultRow.hidden = true;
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
          engine.record({
            correct: choice === cur.item.answer,
            automatic: choice === cur.item.answer && elapsed <= 2500,
            response: choice,
            ms: elapsed,
            choicePositions: choices,
            correctSlot: correctSlot,
          });
          renderItem();
        });
        studentBox.appendChild(btn);
      });
    }
    startTimer();
  }

  function statusLabel(st) {
    if (st === 'solid') return 'Solid and quick';
    if (st === 'accurate_slow') return 'Accurate, building speed';
    return 'Teach next';
  }

  function renderSummary() {
    stopTimer();
    var sum = engine.summary();
    var codeName = selectedCodeName() || 'Student';
    lastFiles = api.buildResultsFiles(sum, {
      codeName: codeName,
      durationMs: Math.max(1000, Date.now() - startedAt),
      replays: replays,
      audioFailures: audioFailures,
      homeLanguageOn: !!(currentBiPack() && biOn),
    });

    showScreen('sc-done');
    if ($('sc-done-title')) $('sc-done-title').textContent = currentMode === 'student' ? 'All done!' : 'Check summary';
    if ($('sc-student-done-msg')) $('sc-student-done-msg').hidden = currentMode !== 'student';
    if ($('sc-teacher-summary')) $('sc-teacher-summary').open = currentMode !== 'student';
    $('sc-done-lead').textContent = codeName + ' · Form ' + sum.form + ' · ' + sum.totalRight + ' of ' + sum.itemsGiven + ' right (' + sum.totalAutomatic + ' quick, under 2 seconds).';

    var list = $('sc-levels-summary');
    list.textContent = '';
    sum.levelsChecked.forEach(function (row) {
      var card = el('div', 'sc-level-row sc-status-' + row.status);
      card.appendChild(el('strong', '', 'Level ' + row.level + ': ' + row.info.name));
      card.appendChild(el('span', 'sc-badge', statusLabel(row.status)));
      card.appendChild(el('span', 'hint', row.right + '/' + row.given + ' right · ' + row.automatic + ' quick'));
      list.appendChild(card);
    });

    var nextBox = $('sc-next-box');
    nextBox.textContent = '';
    if (sum.teachNext) {
      var info = sum.teachNext.info;
      nextBox.appendChild(el('h3', '', 'Suggested next step: Level ' + info.level + ' — ' + info.name));
      nextBox.appendChild(el('p', '', info.description + ' Recommended Word Sounds activities: ' + info.activityNames.join(', ') + '.'));
      var link = $('sc-make-practice');
      if (link) link.href = 'packets-make.html#activities=' + encodeURIComponent(info.activities.join(','));
    } else {
      nextBox.appendChild(el('h3', '', 'All checked levels were solid and quick'));
      nextBox.appendChild(el('p', '', 'No lower sound skill was missed in this check. Continue with decoding, spelling, or reading practice.'));
    }
    syncBiUi();
    renderSummaryQr();
    function focusNoScroll(node) {
      if (!node || typeof node.focus !== 'function') return;
      try { node.focus({ preventScroll: true }); } catch (_) { try { node.focus(); } catch (_) {} }
    }
    focusNoScroll($('sc-done-title'));
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function downloadBlob(name, blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 5000);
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
          homeLang: homeLang,
          studentCode: studentCode,
          qrPublicKey: qrPub,
          qrCrypto: window.AlloPacketQrCrypto,
        });
        var fname = built.filename;
        if (usedFiles[fname]) {
          var k = 2;
          var base = fname.replace(/\.html$/i, '');
          while (usedFiles[base + '-' + k + '.html']) k++;
          fname = base + '-' + k + '.html';
        }
        usedFiles[fname] = true;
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
      var zipName = 'Sound-Skills-Check-Class-Batch.zip';
      downloadBlob(zipName, zipBlob);
      var formCount = Object.keys(usedForms).length;
      if (status) {
        status.textContent = 'Saved ' + zipName + ' (' + names.length + ' student ' + (names.length === 1 ? 'file' : 'files') + ' across ' + formCount + ' ' + (formCount === 1 ? 'form' : 'forms') + ' + Teacher-Form-Key.csv' + (qrFp ? ', sealed QR key ' + qrFp : '') + ').';
      }
    } catch (_) {
      if (status) status.textContent = 'Could not build the class batch ZIP on this browser.';
    } finally {
      if (btn) btn.disabled = false;
    }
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
    if (cfg.homeLang !== undefined && $('sc-lang')) {
      $('sc-lang').value = String(cfg.homeLang || '');
      biOn = true;
      syncBiUi();
    }
    showScreen('sc-setup');
    if (note && $('sc-setup-said')) $('sc-setup-said').textContent = note;
  }

  function reopenBytes(bytes) {
    var reopen = window.AlloPacketReopen;
    var verify = window.AlloPacketVerify;
    if (!reopen || typeof reopen.readSoundCheck !== 'function' || !verify) return;
    var res = reopen.readSoundCheck(bytes, { verify: verify });
    if (!res.ok) {
      if ($('sc-setup-said')) $('sc-setup-said').textContent = res.why || 'That file was not made with Adaptive Sound Skills Check.';
      return;
    }
    var sc = res.soundCheck;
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

  function wire() {
    fillCodeNames();
    var handoff = window.AlloPacketHandoff;
    if (handoff && typeof handoff.mountStep3AutoQrToggle === 'function' && $('sc-qr-anchor')) {
      autoQr = handoff.mountStep3AutoQrToggle($('sc-qr-anchor'));
    }
    if (handoff && typeof handoff.mountBatchListHelper === 'function' && $('sc-batch-names')) {
      handoff.mountBatchListHelper($('sc-batch-names'), { maxNames: 40 });
    }
    if ($('sc-batch-zip')) {
      $('sc-batch-zip').addEventListener('click', runBatchZip);
    }
    if ($('sc-lang')) {
      $('sc-lang').addEventListener('change', function () {
        biOn = true;
        syncBiUi();
      });
    }
    if ($('sc-bi-toggle')) {
      $('sc-bi-toggle').addEventListener('click', function () {
        biOn = !biOn;
        syncBiUi();
      });
    }
    $('sc-begin').addEventListener('click', function () {
      if (!selectedCodeName()) {
        if ($('sc-setup-said')) $('sc-setup-said').textContent = 'Pick both words of the student code name before starting.';
        var targetSel = ($('sc-adj') && $('sc-adj').value) ? $('sc-animal') : $('sc-adj');
        if (targetSel && typeof targetSel.focus === 'function') targetSel.focus();
        return;
      }
      if ($('sc-setup-said')) $('sc-setup-said').textContent = '';
      var form = ($('sc-form') && $('sc-form').value) || 'A';
      var start = Number(($('sc-start') && $('sc-start').value) || 3);
      var modeEl = document.querySelector('input[name="sc-mode"]:checked');
      currentMode = modeEl ? modeEl.value : 'adult';
      replays = 0;
      audioFailures = 0;
      engine = api.createAdaptiveEngine({ form: form, startLevel: start, mode: currentMode });
      startedAt = Date.now();
      showScreen('sc-run');
      syncBiUi();
      renderItem();
      try { $('sc-run-level').focus({ preventScroll: true }); } catch (_) { try { $('sc-run-level').focus(); } catch (_) {} }
    });
    if ($('sc-open-btn') && $('sc-open-file')) {
      $('sc-open-btn').addEventListener('click', function () { $('sc-open-file').click(); });
      $('sc-open-file').addEventListener('change', function () {
        var f = $('sc-open-file').files && $('sc-open-file').files[0];
        $('sc-open-file').value = '';
        if (!f || typeof f.arrayBuffer !== 'function') return;
        f.arrayBuffer().then(function (buf) { reopenBytes(new Uint8Array(buf)); }).catch(function () {});
      });
    }
    if ($('sc-save-offline')) {
      $('sc-save-offline').addEventListener('click', function () {
        var form = ($('sc-form') && $('sc-form').value) || 'A';
        var start = Number(($('sc-start') && $('sc-start').value) || 3);
        var modeEl = document.querySelector('input[name="sc-mode"]:checked');
        var mode = modeEl ? modeEl.value : 'adult';
        var homeLang = selectedHomeLang();
        var qrPub = autoQr && autoQr.isOn() ? autoQr.getPublicKey() : '';
        var built = api.buildOfflineHtml({
          form: form,
          startLevel: start,
          mode: mode,
          homeLang: homeLang,
          studentCode: selectedCodeName(),
          qrPublicKey: qrPub,
          qrCrypto: window.AlloPacketQrCrypto,
        });
        downloadFile(built.filename, built.html, 'text/html;charset=utf-8');
        var extras = [];
        if (homeLang) extras.push('bilingual notes (' + homeLang + ')');
        if (qrPub && autoQr) extras.push('sealed QR key ' + autoQr.getFingerprint());
        $('sc-setup-said').textContent = 'Saved ' + built.filename + ' (' + Math.max(1, Math.round(built.bytes / 1024)) + ' KB' + (extras.length ? ', ' + extras.join(' + ') : '') + '). It runs offline in any browser.';
      });
    }
    $('sc-speak').addEventListener('click', function () {
      var cur = engine && engine.currentItem();
      if (cur) { replays++; speakPrompt(cur.item.prompt); }
    });
    $('sc-btn-quick').addEventListener('click', function () {
      if (!engine) return;
      engine.record({ correct: true, automatic: true, ms: Date.now() - itemStartedAt });
      renderItem();
    });
    $('sc-btn-slow').addEventListener('click', function () {
      if (!engine) return;
      engine.record({ correct: true, automatic: false, ms: Date.now() - itemStartedAt });
      renderItem();
    });
    $('sc-btn-missed').addEventListener('click', function () {
      if (!engine) return;
      engine.record({ correct: false, automatic: false, ms: Date.now() - itemStartedAt });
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
    $('sc-stop').addEventListener('click', function () {
      if (!engine) return;
      engine.finishEarly();
      renderSummary();
    });
    $('sc-save-csv').addEventListener('click', function () {
      if (!lastFiles) return;
      downloadFile(lastFiles.csvName, lastFiles.csvText, 'text/csv;charset=utf-8');
      $('sc-done-said').textContent = 'Saved ' + lastFiles.csvName + '. You can drop it into Add up results.';
    });
    $('sc-save-json').addEventListener('click', function () {
      if (!lastFiles) return;
      downloadFile(lastFiles.jsonName, lastFiles.jsonText, 'application/json;charset=utf-8');
      $('sc-done-said').textContent = 'Saved ' + lastFiles.jsonName + '.';
    });
    if ($('sc-print-summary')) {
      $('sc-print-summary').addEventListener('click', function () {
        if (typeof window.print === 'function') window.print();
      });
    }
    $('sc-restart').addEventListener('click', function () {
      stopTimer();
      engine = null;
      lastFiles = null;
      if ($('sc-qr-wrap')) $('sc-qr-wrap').hidden = true;
      showScreen('sc-setup');
      syncBiUi();
    });
    document.addEventListener('keydown', function (ev) {
      if (!engine || ($('sc-run') && $('sc-run').hidden)) return;
      if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
      var tg = ev.target && ev.target.tagName;
      if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
      if (ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        $('sc-speak').click();
        return;
      }
      if (currentMode === 'adult') {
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
    checkHandoff();
  }

  if (api) wire();
})();
