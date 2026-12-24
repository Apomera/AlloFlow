// Interactive UI controller for packets-pathway.html (Guided Reading Pathway).
// Pure DOM (zero markup injection, zero inline handlers, zero network calls, zero AI).
// Wires adaptive placement, 3-step branching + micro-lessons, anti-frustration teacher alerts,
// 1-page printable Skill Builders, portable backpack JSON, offline window compiler, and
// sealed alloflow-packet-result/1 CSV + schemaVersion 3 JSON exports.
(function (root) {
  'use strict';

  var REMEMBER_KEY = 'alloflow-packets-pathway-remember/1';

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function downloadBlob(filename, content, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    var okD = false;
    try {
      document.body.appendChild(a);
      a.click();
      okD = true;
    } finally {
      if (a.parentNode) a.parentNode.removeChild(a);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, okD ? 2500 : 0);
    }
  }

  function safeFileStem(name) {
    return String(name || 'reader').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'reader';
  }

  function parseHashParams() {
    var out = {};
    var raw = (window.location && window.location.hash ? window.location.hash : '').replace(/^#/, '');
    if (!raw) return out;
    raw.split('&').forEach(function (pair) {
      var idx = pair.indexOf('=');
      if (idx < 0) return;
      var k = decodeURIComponent(pair.slice(0, idx)).trim();
      var v = decodeURIComponent(pair.slice(idx + 1)).trim();
      if (k) out[k] = v;
    });
    return out;
  }

  function init() {
    var bank = root.AlloReadingPathwayBank;
    var engine = root.AlloReadingPathway;
    var builder = root.AlloPacketPathwayBuilder;
    if (!bank || !engine) return;

    var rememberBox = $('pw-remember-device');
    var rememberOn = false;
    try {
      rememberOn = window.localStorage && window.localStorage.getItem(REMEMBER_KEY) === '1';
    } catch (_) {}
    if (rememberBox) rememberBox.checked = rememberOn;

    var profile = null;
    if (rememberOn) {
      try {
        var saved = window.localStorage.getItem(engine.STORAGE_KEY);
        if (saved) {
          var loaded = engine.importBackpack(saved);
          if (loaded.ok) profile = loaded.profile;
        }
      } catch (_) {}
    }
    if (!profile) profile = engine.createProfile({ learnerCode: 'Reader1', startStep: 1, skin: 'cottage' });

    // Apply URL hash deep-link overrides (e.g. #from=cat&step=5&student=RiverFox4&skin=cards)
    var hash = parseHashParams();
    if (hash.student) profile.learnerCode = String(hash.student).slice(0, 40);
    if (hash.skin === 'cards' || hash.skin === 'cottage') profile.skin = hash.skin;
    if (hash.step) {
      var hashStep = Math.max(1, Math.min(bank.MILESTONES.length, Math.round(Number(hash.step) || 1)));
      profile.currentStep = hashStep;
      for (var hs = 1; hs <= hashStep; hs += 1) {
        if (profile.milestones[hs]) profile.milestones[hs].unlocked = true;
      }
    }

    var state = {
      mode: 'practice',           // 'practice' | 'placement'
      placementSession: null,
      activeItem: null,
      branchState: null,
      feedbackText: hash.from === 'cat'
        ? ('Placed at Step ' + profile.currentStep + ' from Word Reading Check. Ready for calm guided practice.')
        : '',
      feedbackKind: hash.from === 'cat' ? 'good' : '',
      activeBuilderSheet: null,
      autoRead: false,
      slowPace: false,
    };

    // Layered local spoken read-aloud:
    // 1. Pre-recorded local word clips from word_audio_shards/index.json ('self' only, lazy cached).
    // 2. On-device browser speechSynthesis for full prompt sentences, choices, hints, and micro-lessons.
    var audioIndexPromise = null;
    var shardCache = Object.create(null);
    var activeAudioEl = null;

    function cleanForSpeech(text) {
      return String(text || '')
        .replace(/\[([^\]]+)\]/g, '$1')
        .replace(/\s*·\s*/g, ', ')
        .replace(/\s*->\s*/g, ' becomes ')
        .replace(/\s*<->\s*/g, ' opposite of ')
        .replace(/___+/g, 'blank')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function stopAudio() {
      if (activeAudioEl) {
        try { activeAudioEl.pause(); activeAudioEl.currentTime = 0; } catch (_) {}
        activeAudioEl = null;
      }
      try {
        if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
          window.speechSynthesis.cancel();
        }
      } catch (_) {}
    }

    function speakText(text) {
      var cleaned = cleanForSpeech(text);
      if (!cleaned) return false;
      stopAudio();
      try {
        if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') return false;
        var utt = new window.SpeechSynthesisUtterance(cleaned);
        utt.lang = 'en-US';
        utt.rate = state.slowPace ? 0.85 : 0.96;
        window.speechSynthesis.speak(utt);
        return true;
      } catch (_) {
        return false;
      }
    }

    function loadAudioIndex() {
      if (audioIndexPromise) return audioIndexPromise;
      if (typeof fetch !== 'function' || (window.location && window.location.protocol === 'file:')) {
        audioIndexPromise = Promise.resolve(null);
        return audioIndexPromise;
      }
      audioIndexPromise = fetch('word_audio_shards/index.json')
        .then(function (resp) { return resp && resp.ok ? resp.json() : null; })
        .catch(function () { return null; });
      return audioIndexPromise;
    }

    function playWordClip(word) {
      var clean = String(word || '').toLowerCase().replace(/[^a-z'-]/g, '').trim();
      if (!clean) return Promise.resolve(false);
      stopAudio();
      return loadAudioIndex().then(function (idx) {
        var shardId = idx && idx.words ? idx.words[clean] : '';
        if (!shardId) {
          return speakText(clean);
        }
        var shardPromise = shardCache[shardId]
          ? Promise.resolve(shardCache[shardId])
          : fetch('word_audio_shards/' + shardId + '.json')
            .then(function (resp) { return resp && resp.ok ? resp.json() : null; })
            .then(function (data) { shardCache[shardId] = data; return data; })
            .catch(function () { return null; });
        return shardPromise.then(function (shard) {
          var uri = shard && typeof shard[clean] === 'string' ? shard[clean] : '';
          if (uri && typeof Audio === 'function') {
            try {
              var audio = new Audio(uri);
              audio.playbackRate = state.slowPace ? 0.85 : 1.0;
              activeAudioEl = audio;
              var p = audio.play();
              if (p && typeof p.catch === 'function') {
                p.catch(function () { speakText(clean); });
              }
              return true;
            } catch (_) {}
          }
          return speakText(clean);
        });
      }).catch(function () {
        return speakText(clean);
      });
    }

    function buildAudioRow(config) {
      var row = el('div', 'pw-audio-row');
      var listenBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', config.promptLabel || 'Listen to question');
      listenBtn.type = 'button';
      listenBtn.setAttribute('data-pw-listen', 'prompt');
      listenBtn.addEventListener('click', function () {
        speakText(config.promptSpeech);
      });
      row.appendChild(listenBtn);

      if (config.singleWord) {
        var wordBtn = el('button', 'pw-btn pw-btn-quiet pw-btn-listen', 'Hear word: ' + config.singleWord);
        wordBtn.type = 'button';
        wordBtn.setAttribute('data-pw-listen', 'word');
        wordBtn.addEventListener('click', function () {
          playWordClip(config.singleWord);
        });
        row.appendChild(wordBtn);
      }

      if (Array.isArray(config.choices) && config.choices.length) {
        var chBtn = el('button', 'pw-btn pw-btn-quiet', 'Hear choices');
        chBtn.type = 'button';
        chBtn.setAttribute('data-pw-listen', 'choices');
        chBtn.addEventListener('click', function () {
          var spoken = config.choices.map(function (c, i) { return 'Choice ' + (i + 1) + ': ' + c; }).join('. ');
          speakText(spoken);
        });
        row.appendChild(chBtn);
      }

      if (config.extraLabel && config.extraSpeech) {
        var exBtn = el('button', 'pw-btn pw-btn-quiet', config.extraLabel);
        exBtn.type = 'button';
        exBtn.setAttribute('data-pw-listen', 'extra');
        exBtn.addEventListener('click', function () {
          speakText(config.extraSpeech);
        });
        row.appendChild(exBtn);
      }
      return row;
    }

    function speakCurrentActivePrompt() {
      if (state.mode === 'placement' && state.placementSession && !state.placementSession.done) {
        var pi = engine.getCurrentPlacementItem(state.placementSession);
        if (pi) speakText(pi.prompt + '. ' + pi.stimulus);
        return;
      }
      var it = state.activeItem;
      var br = state.branchState;
      if (!it || !br) return;
      if (br.phase === 'micro_lesson') {
        var ml = it.microLesson;
        speakText('Mini-lesson: ' + ml.ruleTitle + '. ' + ml.ruleBody + '. Try one fresh check: ' + ml.checkPrompt);
      } else if (br.phase === 'guided') {
        speakText(it.prompt + '. Tip: ' + it.guidedHint);
      } else {
        speakText(it.prompt + '. ' + it.stimulus);
      }
    }

    function persistIfEnabled() {
      if (!rememberOn) return;
      try {
        window.localStorage.setItem(engine.STORAGE_KEY, engine.exportBackpack(profile));
      } catch (_) {}
    }

    function setFeedback(text, kind) {
      state.feedbackText = text || '';
      state.feedbackKind = kind || '';
      var box = $('pw-feedback');
      if (!box) return;
      if (!state.feedbackText) {
        box.hidden = true;
        box.textContent = '';
        box.className = 'pw-feedback';
        return;
      }
      box.hidden = false;
      box.textContent = state.feedbackText;
      box.className = 'pw-feedback' + (kind === 'good' ? ' is-good' : (kind === 'pivot' ? ' is-pivot' : ''));
    }

    function populateStepSelect() {
      var sel = $('pw-step-select');
      if (!sel) return;
      clear(sel);
      bank.MILESTONES.forEach(function (ms) {
        var opt = el('option', '', 'Step ' + ms.step + ' — ' + ms.name);
        opt.value = String(ms.step);
        if (ms.step === profile.currentStep) opt.selected = true;
        sel.appendChild(opt);
      });
    }

    function loadNextPracticeItem(options) {
      state.mode = 'practice';
      state.placementSession = null;
      var item = engine.selectNextItem(profile, options || {});
      state.activeItem = item;
      if (item) {
        var key = 'step' + item.step + ':' + item.skillCode;
        state.branchState = engine.createBranchState(item, profile.skillCycles[key] || 0);
      } else {
        state.branchState = null;
      }
      renderAll();
    }

    function startPlacement() {
      state.mode = 'placement';
      state.placementSession = engine.createPlacementSession(3);
      setFeedback('Quick Placement Check started — take your time, there is no timer.', '');
      renderAll();
    }

    function renderSkinControls() {
      var cotBtn = $('pw-skin-cottage');
      var cardBtn = $('pw-skin-cards');
      var mapSec = $('pw-map-section');
      var mapHead = $('pw-map-heading');
      var isCottage = profile.skin !== 'cards';
      if (cotBtn) cotBtn.setAttribute('aria-pressed', isCottage ? 'true' : 'false');
      if (cardBtn) cardBtn.setAttribute('aria-pressed', isCottage ? 'false' : 'true');
      if (mapSec) mapSec.className = 'pw-card pw-no-print' + (isCottage ? ' pw-map-cottage' : '');
      if (mapHead) mapHead.textContent = isCottage ? 'Wordwright\'s Trail Map (Steps 1 to 10)' : 'Reading Milestones (Steps 1 to 10)';
    }

    function renderMap() {
      var host = $('pw-map-grid');
      if (!host) return;
      clear(host);
      var isCottage = profile.skin !== 'cards';
      bank.MILESTONES.forEach(function (ms) {
        var mState = profile.milestones[ms.step] || { completedIds: [], mastered: false };
        var stepTotal = bank.getItemsForStep(ms.step).length;
        var doneCount = (mState.completedIds || []).length;
        var hasAlert = (profile.needsTeacherQueue || []).some(function (a) { return a.step === ms.step; });
        var cls = 'pw-milestone-btn';
        if (ms.step === profile.currentStep) cls += ' is-current';
        if (mState.mastered) cls += ' is-mastered';
        if (hasAlert) cls += ' has-alert';

        var btn = el('button', cls);
        btn.type = 'button';
        btn.setAttribute('role', 'listitem');
        btn.setAttribute('data-milestone-step', String(ms.step));
        var top = el('span', 'pw-ms-top');
        top.appendChild(el('span', '', 'Step ' + ms.step));
        var badge = mState.mastered ? 'Complete' : (hasAlert ? 'Teacher tip' : (doneCount + '/' + stepTotal));
        top.appendChild(el('span', '', badge));
        btn.appendChild(top);
        btn.appendChild(el('span', 'pw-ms-title', isCottage ? ms.cottageLandmark : ms.name));
        btn.appendChild(el('span', 'pw-ms-sub', isCottage ? ms.name : ms.targetPattern));

        btn.addEventListener('click', function () {
          profile.currentStep = ms.step;
          if (profile.milestones[ms.step]) profile.milestones[ms.step].unlocked = true;
          setFeedback('Switched to Step ' + ms.step + ' — ' + ms.name + '.', '');
          populateStepSelect();
          persistIfEnabled();
          loadNextPracticeItem({ step: ms.step });
        });
        host.appendChild(btn);
      });
    }

    function renderStrands() {
      var host = $('pw-strands-grid');
      if (!host) return;
      clear(host);
      bank.STRANDS.forEach(function (st) {
        var stat = profile.strands[st.id] || { attempted: 0, mastered: 0, guided: 0, microLesson: 0 };
        var completed = stat.mastered + stat.guided + stat.microLesson;
        var pct = stat.attempted ? Math.round((completed / stat.attempted) * 100) : 0;
        var card = el('div', 'pw-strand-card');
        card.appendChild(el('div', 'pw-strand-name', st.label));
        card.appendChild(el('div', 'pw-strand-stat', stat.attempted
          ? (completed + ' of ' + stat.attempted + ' completed (' + stat.mastered + ' first-try)')
          : 'Ready when you reach this strand'));
        var track = el('div', 'pw-bar-track');
        var fill = el('div', 'pw-bar-fill');
        fill.setAttribute('data-pct', String(pct));
        // CSS-safe width class bucket without inline style (strict CSP: style-src 'self')
        track.appendChild(fill);
        card.appendChild(track);
        card.appendChild(el('div', 'pw-strand-stat', stat.attempted ? (pct + '% completed') : ''));
        host.appendChild(card);
      });
    }

    function renderStage() {
      var host = $('pw-stage-host');
      var pill = $('pw-phase-pill');
      var heading = $('pw-stage-heading');
      if (!host) return;
      clear(host);

      if (state.mode === 'placement' && state.placementSession) {
        var sess = state.placementSession;
        if (sess.done && sess.result) {
          var res = sess.result;
          if (heading) heading.textContent = 'Placement Guide Ready';
          if (pill) { pill.textContent = 'Recommended: Step ' + res.recommendedStep; pill.className = 'pw-pill'; }
          host.appendChild(el('h3', '', 'Suggested Start: Step ' + res.recommendedStep + ' — ' + res.milestoneName));
          host.appendChild(el('p', '', res.reason));
          host.appendChild(el('p', 'hint', res.totalRight + ' of ' + res.itemsGiven + ' right across steps ' + res.checkedSteps.join(', ') + '.'));
          var row = el('div', 'pw-alert-actions');
          var goBtn = el('button', 'pw-btn pw-btn-primary', 'Begin Practice at Step ' + res.recommendedStep);
          goBtn.type = 'button';
          goBtn.addEventListener('click', function () {
            engine.applyPlacement(profile, res);
            populateStepSelect();
            persistIfEnabled();
            setFeedback('Starting at Step ' + res.recommendedStep + ' — ' + res.milestoneName + '.', 'good');
            loadNextPracticeItem({ step: res.recommendedStep });
          });
          row.appendChild(goBtn);
          host.appendChild(row);
          return;
        }
        var pItem = engine.getCurrentPlacementItem(sess);
        if (!pItem) return;
        if (heading) heading.textContent = 'Quick Placement Check (Item ' + (sess.responses.length + 1) + ')';
        if (pill) { pill.textContent = 'Checking Step ' + pItem.step; pill.className = 'pw-pill'; }
        host.appendChild(el('h3', '', pItem.prompt));
        host.appendChild(buildAudioRow({
          promptLabel: 'Listen to question',
          promptSpeech: pItem.prompt + '. ' + pItem.stimulus,
          singleWord: /^[a-zA-Z]{2,18}$/.test(String(pItem.stimulus || '').trim()) ? String(pItem.stimulus).trim() : '',
          choices: pItem.choices,
        }));
        host.appendChild(el('div', 'pw-stimulus', pItem.stimulus));
        var pGrid = el('div', 'pw-choices-grid');
        pItem.choices.forEach(function (ch, idx) {
          var b = el('button', 'pw-choice-btn', ch);
          b.type = 'button';
          b.addEventListener('click', function () {
            var out = engine.answerPlacementItem(sess, idx);
            if (out.done && out.result) {
              engine.applyPlacement(profile, out.result);
              populateStepSelect();
              persistIfEnabled();
              setFeedback('Quick Placement Check finished — recommended start is Step ' + out.result.recommendedStep + '.', 'good');
            }
            renderAll();
          });
          pGrid.appendChild(b);
        });
        host.appendChild(pGrid);
        return;
      }

      var it = state.activeItem;
      var br = state.branchState;
      var ms = bank.getMilestone(profile.currentStep);
      if (heading) heading.textContent = 'Step ' + ms.step + ' — ' + ms.name;
      if (!it || !br) {
        host.appendChild(el('p', '', 'All items in this step are complete. Pick another step on the map or export your results below.'));
        return;
      }

      if (br.phase === 'micro_lesson') {
        if (pill) { pill.textContent = 'Step ' + it.step + ' · 30-Second Mini-Lesson'; pill.className = 'pw-pill pw-pill-lesson'; }
        var ml = it.microLesson;
        var box = el('div', 'pw-lesson-box');
        box.setAttribute('data-branch-phase', 'micro_lesson');
        box.appendChild(el('h3', '', 'Mini-Lesson: ' + ml.ruleTitle));
        var lessonSpeech = 'Mini-lesson: ' + ml.ruleTitle + '. ' + ml.ruleBody + '. '
          + ml.workedExamples.map(function (ex) { return ex.word + ': ' + ex.cue; }).join('. ')
          + '. Try one fresh check: ' + ml.checkPrompt;
        box.appendChild(buildAudioRow({
          promptLabel: 'Listen to mini-lesson',
          promptSpeech: lessonSpeech,
          choices: ml.checkChoices,
        }));
        box.appendChild(el('p', '', ml.ruleBody));
        var ul = el('ul', 'pw-example-list');
        ml.workedExamples.forEach(function (ex) {
          var li = el('li');
          li.appendChild(el('strong', '', ex.word + ': '));
          li.appendChild(document.createTextNode(ex.breakdown + ' — ' + ex.cue));
          ul.appendChild(li);
        });
        box.appendChild(ul);
        box.appendChild(el('h3', '', 'Try one fresh check: ' + ml.checkPrompt));
        box.appendChild(el('div', 'pw-stimulus', ml.checkStimulus));
        var cGrid = el('div', 'pw-choices-grid');
        ml.checkChoices.forEach(function (ch, idx) {
          var b = el('button', 'pw-choice-btn', ch);
          b.type = 'button';
          b.addEventListener('click', function () { handlePracticeChoice(idx); });
          cGrid.appendChild(b);
        });
        box.appendChild(cGrid);
        host.appendChild(box);
        return;
      }

      var isGuided = br.phase === 'guided';
      if (pill) {
        pill.textContent = 'Step ' + it.step + (isGuided ? ' · Guided Clue (2 choices)' : ' · Standard');
        pill.className = 'pw-pill' + (isGuided ? ' pw-pill-guided' : '');
      }
      var wrap = el('div');
      wrap.setAttribute('data-branch-phase', br.phase);
      wrap.appendChild(el('h3', '', it.prompt));
      var list = isGuided ? it.guidedChoices : it.choices;
      var singleTarget = /^[a-zA-Z]{2,18}$/.test(String(it.targetWord || '').trim()) ? String(it.targetWord).trim() : '';
      wrap.appendChild(buildAudioRow({
        promptLabel: 'Listen to question',
        promptSpeech: it.prompt + '. ' + it.stimulus,
        singleWord: singleTarget,
        choices: list,
        extraLabel: isGuided ? 'Listen to tip' : '',
        extraSpeech: isGuided ? ('Visual clue: ' + it.visualCue + '. Strategy tip: ' + it.guidedHint) : '',
      }));
      wrap.appendChild(el('div', 'pw-stimulus', it.stimulus));
      if (isGuided) {
        var scaf = el('div', 'pw-scaffold-box');
        scaf.appendChild(el('p', 'pw-cue-line', 'Visual clue: ' + it.visualCue));
        scaf.appendChild(el('p', '', 'Strategy tip: ' + it.guidedHint));
        wrap.appendChild(scaf);
      }
      var grid = el('div', 'pw-choices-grid');
      list.forEach(function (ch, idx) {
        var b = el('button', 'pw-choice-btn', ch);
        b.type = 'button';
        b.addEventListener('click', function () { handlePracticeChoice(idx); });
        grid.appendChild(b);
      });
      wrap.appendChild(grid);
      host.appendChild(wrap);
    }

    function handlePracticeChoice(choiceIndex) {
      var it = state.activeItem;
      var br = state.branchState;
      if (!it || !br) return;
      var res = engine.submitBranchChoice(br, it, choiceIndex);
      if (res.phase !== 'done') {
        setFeedback(res.message, '');
        renderAll();
        return;
      }
      profile.activeMinutes = Number((profile.activeMinutes + 0.75).toFixed(2));
      var progress = engine.recordOutcome(profile, it, res);
      persistIfEnabled();

      var feedbackKind = res.correct ? 'good' : (res.outcome === 'needs_teacher_pivot' ? 'pivot' : '');
      var msg = res.message;
      if (progress.advanced) {
        var nextMs = bank.getMilestone(progress.currentStep);
        msg += ' Milestone complete! Unlocked Step ' + nextMs.step + ' (' + nextMs.name + ').';
      } else if (progress.unlockedSecondary) {
        msg += ' All ten foundational milestones complete! Secondary Reading Tracks are now unlocked below.';
      }
      setFeedback(msg, feedbackKind);
      populateStepSelect();
      loadNextPracticeItem({
        step: profile.currentStep,
        excludeItemId: it.id,
        confidencePivot: res.outcome === 'needs_teacher_pivot',
        avoidStrand: res.outcome === 'needs_teacher_pivot' ? it.strand : '',
      });
    }

    function renderSecondaryHandoff() {
      var sec = $('pw-secondary-section');
      var sum = $('pw-secondary-summary');
      var links = $('pw-secondary-links');
      if (!sec || !sum || !links) return;
      if (!profile.secondaryHandoff) {
        sec.hidden = true;
        return;
      }
      var info = profile.secondaryHandoff.info || bank.SECONDARY_TRACKS.builder;
      sec.hidden = false;
      sum.textContent = 'Recommended Secondary Track: ' + info.label + ' — ' + info.summary;
      clear(links);
      var pairs = [
        ['Open ' + info.label + ' Packs', info.packsHref],
        ['Multisyllabic Morphology', info.morphHref],
        ['Grammar & Syntax', info.grammarHref],
        ['Guided Comprehension', info.compHref],
        ['My Reading Progress', 'packets-my-progress.html'],
      ];
      pairs.forEach(function (pair, i) {
        var a = el('a', 'pw-btn' + (i === 0 ? ' pw-btn-primary' : ''), pair[0]);
        a.href = pair[1];
        links.appendChild(a);
      });
    }

    function renderSkillBuilderSheet(sheetData) {
      var host = $('pw-builder-sheet');
      if (!host) return;
      clear(host);
      if (!sheetData) {
        host.hidden = true;
        return;
      }
      state.activeBuilderSheet = sheetData;
      host.hidden = false;
      host.appendChild(el('h2', '', sheetData.title));
      host.appendChild(el('p', '', 'Learner: ' + profile.learnerCode + '    Date: ________________    Focus: ' + sheetData.skillFocus));
      host.appendChild(el('p', '', 'Pattern: ' + sheetData.targetPattern));

      host.appendChild(el('h3', '', '1. 5-Minute Teacher Script (I do / We do / You do)'));
      host.appendChild(el('p', '', sheetData.iDoScript));
      var ul = el('ul');
      sheetData.weDoPrompts.forEach(function (p) { ul.appendChild(el('li', '', p)); });
      host.appendChild(ul);

      host.appendChild(el('h3', '', '2. Practice Words (Read, Tap, and Map)'));
      var wGrid = el('div', 'pw-word-grid');
      sheetData.youDoWords.forEach(function (w) { wGrid.appendChild(el('div', 'pw-word-cell', w)); });
      host.appendChild(wGrid);

      host.appendChild(el('h3', '', '3. Read & Write Sentences'));
      sheetData.sentences.forEach(function (s) {
        host.appendChild(el('p', '', s));
        host.appendChild(el('div', 'pw-write-line'));
      });
      host.appendChild(el('p', 'hint', sheetData.scopeNote));

      var act = el('div', 'pw-alert-actions pw-no-print');
      var prBtn = el('button', 'pw-btn pw-btn-primary', 'Print 1-Page Skill Builder');
      prBtn.type = 'button';
      prBtn.addEventListener('click', function () { window.print(); });
      var closeBtn = el('button', 'pw-btn pw-btn-quiet', 'Hide Skill Builder preview');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', function () { renderSkillBuilderSheet(null); });
      act.appendChild(prBtn);
      act.appendChild(closeBtn);
      host.appendChild(act);
    }

    function renderTeacherAlerts() {
      var host = $('pw-teacher-alerts');
      if (!host) return;
      clear(host);
      var queue = profile.needsTeacherQueue || [];
      if (!queue.length) {
        host.appendChild(el('p', 'hint', 'No skills are currently flagged for a 5-minute teacher check-in.'));
        return;
      }
      host.appendChild(el('h3', '', 'Needs a 5-minute teacher lesson (' + queue.length + ')'));
      queue.forEach(function (al) {
        var card = el('div', 'pw-alert-card');
        card.setAttribute('data-teacher-alert', al.id);
        card.appendChild(el('strong', '', 'Step ' + al.step + ' (' + al.milestoneName + ') — ' + al.skillName));
        var wordText = al.missedWords && al.missedWords.length ? ('Target words: ' + al.missedWords.join(', ') + '. ') : '';
        card.appendChild(el('p', '', wordText + 'Paused after ' + al.microLessonCycles + ' mini-lesson cycles so the learner stayed confident.'));
        if (al.diCue) card.appendChild(el('p', 'hint', 'Quick script: ' + al.diCue));

        var actions = el('div', 'pw-alert-actions');
        var diLink = el('a', 'pw-btn pw-btn-primary', al.diStudioLabel || 'Launch 5-min Live DI Script');
        diLink.href = al.diStudioHref || 'packets-chain-teach.html';
        actions.appendChild(diLink);

        var sbBtn = el('button', 'pw-btn', 'Preview & Print 1-Page Skill Builder');
        sbBtn.type = 'button';
        sbBtn.addEventListener('click', function () {
          renderSkillBuilderSheet(engine.buildSkillBuilderSheet(al));
          var sheet = $('pw-builder-sheet');
          if (sheet && typeof sheet.scrollIntoView === 'function') sheet.scrollIntoView();
        });
        actions.appendChild(sbBtn);

        var doneBtn = el('button', 'pw-btn pw-btn-quiet', 'Mark retaught & unlock skill');
        doneBtn.type = 'button';
        doneBtn.addEventListener('click', function () {
          engine.resolveTeacherAlert(profile, al.id);
          persistIfEnabled();
          setFeedback('Marked ' + al.skillName + ' retaught — unlocked for fresh practice.', 'good');
          renderAll();
        });
        actions.appendChild(doneBtn);

        card.appendChild(actions);
        host.appendChild(card);
      });
    }

    function buildSealedCsvText() {
      var resultObj = engine.buildTakeHomeResult(profile);
      var loader = root.AlloWordSoundsTakeHome;
      if (loader && typeof loader.resultsCsv === 'function' && typeof loader.sha256 === 'function') {
        var table = loader.resultsCsv(resultObj);
        var hash = loader.sha256(table.basis).hex;
        return { text: table.text({ method: 'sha256', value: hash }), resultObj: resultObj };
      }
      var cols = ['format', 'learner', 'lesson_id', 'lesson_title', 'started_local', 'finished_local', 'activity', 'word', 'correct', 'attempts', 'sound', 'help_mode', 'help_level', 'steps_seen', 'missed_sound', 'teach_kind', 'taught_from'];
      var lines = [cols.join(',')];
      resultObj.items.forEach(function (it) {
        lines.push(['alloflow-packet-result/1', resultObj.learner, resultObj.lessonId, resultObj.lessonTitle, resultObj.startedLocal, resultObj.finishedLocal, it.activity, it.word, it.correct ? 'true' : 'false', it.attempts, it.sound, it.help_mode, it.help_level, it.steps_seen, it.missed_sound, it.teach_kind, it.taught_from].map(function (v) {
          var s = String(v == null ? '' : v);
          return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
        }).join(','));
      });
      return { text: lines.join('\n') + '\n', resultObj: resultObj };
    }

    function handleImportedFile(file) {
      if (!file) return;
      var status = $('pw-import-status');
      var fileReader = new FileReader();
      fileReader.onload = function () {
        var raw = String(fileReader.result || '');
        // 1. Check if it is a Pathway Backpack JSON
        var bp = engine.importBackpack(raw);
        if (bp.ok) {
          profile = bp.profile;
          if ($('pw-learner-code')) $('pw-learner-code').value = profile.learnerCode;
          populateStepSelect();
          persistIfEnabled();
          if (status) status.textContent = 'Loaded backpack for ' + profile.learnerCode + ' (Step ' + profile.currentStep + ').';
          setFeedback('Welcome back, ' + profile.learnerCode + ' — picked up at Step ' + profile.currentStep + '.', 'good');
          loadNextPracticeItem({ step: profile.currentStep });
          return;
        }
        // 2. Otherwise parse via packets_results_reader.js (CAT, Sound Skills Check, or Secondary Placement)
        var reader = root.AlloPacketResultsReader;
        if (reader && typeof reader.read === 'function') {
          Promise.resolve(reader.read(raw, { name: file.name })).then(function (parsed) {
            var sessions = [];
            if (parsed && parsed.session) sessions.push(parsed.session);
            if (parsed && Array.isArray(parsed.sessions)) sessions = sessions.concat(parsed.sessions);
            for (var i = sessions.length - 1; i >= 0; i -= 1) {
              var placed = engine.placeFromExternalSession(sessions[i]);
              if (placed) {
                if (sessions[i].learner) {
                  profile.learnerCode = String(sessions[i].learner).slice(0, 40);
                  if ($('pw-learner-code')) $('pw-learner-code').value = profile.learnerCode;
                }
                engine.applyPlacement(profile, placed);
                populateStepSelect();
                persistIfEnabled();
                if (status) status.textContent = placed.reason;
                setFeedback(placed.reason, 'good');
                loadNextPracticeItem({ step: profile.currentStep });
                return;
              }
            }
            if (status) status.textContent = 'Could not find a Pathway Backpack, CAT, Sound Check, or Placement result in that file.';
          }).catch(function () {
            if (status) status.textContent = 'Could not read that saved file.';
          });
          return;
        }
        if (status) status.textContent = 'Could not find a Pathway Backpack, CAT, Sound Check, or Placement result in that file.';
      };
      fileReader.readAsText(file);
    }

    function renderAll() {
      renderSkinControls();
      renderMap();
      renderStrands();
      renderStage();
      renderSecondaryHandoff();
      renderTeacherAlerts();
      if (state.autoRead) speakCurrentActivePrompt();
    }

    // Wire controls
    if ($('pw-learner-code')) {
      $('pw-learner-code').value = profile.learnerCode;
      $('pw-learner-code').addEventListener('input', function (e) {
        profile.learnerCode = String(e.target.value || 'Reader1').trim().slice(0, 40) || 'Reader1';
        persistIfEnabled();
      });
    }
    if ($('pw-skin-cottage')) {
      $('pw-skin-cottage').addEventListener('click', function () {
        profile.skin = 'cottage';
        persistIfEnabled();
        renderAll();
      });
    }
    if ($('pw-skin-cards')) {
      $('pw-skin-cards').addEventListener('click', function () {
        profile.skin = 'cards';
        persistIfEnabled();
        renderAll();
      });
    }
    if ($('pw-toggle-large')) {
      $('pw-toggle-large').addEventListener('click', function (e) {
        var on = document.body.classList.toggle('pw-large-text');
        e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if ($('pw-toggle-hc')) {
      $('pw-toggle-hc').addEventListener('click', function (e) {
        var on = document.body.classList.toggle('pw-high-contrast');
        e.currentTarget.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    if ($('pw-toggle-autoread')) {
      $('pw-toggle-autoread').addEventListener('click', function (e) {
        state.autoRead = !state.autoRead;
        e.currentTarget.setAttribute('aria-pressed', state.autoRead ? 'true' : 'false');
        if (state.autoRead) speakCurrentActivePrompt();
        else stopAudio();
      });
    }
    if ($('pw-toggle-slow')) {
      $('pw-toggle-slow').addEventListener('click', function (e) {
        state.slowPace = !state.slowPace;
        e.currentTarget.setAttribute('aria-pressed', state.slowPace ? 'true' : 'false');
      });
    }
    document.addEventListener('keydown', function (e) {
      if (!e || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) return;
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        speakCurrentActivePrompt();
      }
    });
    if ($('pw-start-placement')) $('pw-start-placement').addEventListener('click', startPlacement);
    if ($('pw-jump-step')) {
      $('pw-jump-step').addEventListener('click', function () {
        var sel = $('pw-step-select');
        var step = sel ? Number(sel.value) : 1;
        profile.currentStep = Math.max(1, Math.min(bank.MILESTONES.length, step || 1));
        if (profile.milestones[profile.currentStep]) profile.milestones[profile.currentStep].unlocked = true;
        setFeedback('Opened Step ' + profile.currentStep + ' — ' + bank.getMilestone(profile.currentStep).name + '.', '');
        persistIfEnabled();
        loadNextPracticeItem({ step: profile.currentStep });
      });
    }
    if ($('pw-import-file')) {
      $('pw-import-file').addEventListener('change', function (e) {
        if (e.target.files && e.target.files[0]) handleImportedFile(e.target.files[0]);
        e.target.value = '';
      });
    }
    if ($('pw-download-window') && builder) {
      $('pw-download-window').addEventListener('click', function () {
        var html = builder.buildOfflineWindowHtml({
          learnerCode: profile.learnerCode,
          currentStep: profile.currentStep,
          radius: 1,
          skin: profile.skin,
        });
        var steps = builder.computeWindowSteps(profile.currentStep, 1, bank.MILESTONES.length);
        var fname = 'guided-pathway-' + safeFileStem(profile.learnerCode) + '-steps-' + steps[0] + '-to-' + steps[steps.length - 1] + '.html';
        downloadBlob(fname, html, 'text/html;charset=utf-8');
        if ($('pw-export-status')) $('pw-export-status').textContent = 'Downloaded offline window packet (' + fname + ') covering Steps ' + steps[0] + ' to ' + steps[steps.length - 1] + '.';
      });
    }
    if ($('pw-export-csv')) {
      $('pw-export-csv').addEventListener('click', function () {
        var built = buildSealedCsvText();
        var fname = 'pathway-results-' + safeFileStem(profile.learnerCode) + '.csv';
        downloadBlob(fname, built.text, 'text/csv;charset=utf-8');
        if ($('pw-export-status')) $('pw-export-status').textContent = 'Saved standard CSV results (' + fname + '). Drop it into Add up results or My Reading Progress.';
      });
    }
    if ($('pw-export-json')) {
      $('pw-export-json').addEventListener('click', function () {
        var resObj = engine.buildTakeHomeResult(profile);
        var fname = 'pathway-results-' + safeFileStem(profile.learnerCode) + '.json';
        downloadBlob(fname, JSON.stringify(resObj, null, 2), 'application/json');
        if ($('pw-export-status')) $('pw-export-status').textContent = 'Saved standard JSON results (' + fname + ').';
      });
    }
    if ($('pw-send-results')) {
      $('pw-send-results').addEventListener('click', function () {
        var resObj = engine.buildTakeHomeResult(profile);
        var bytes = new TextEncoder().encode(JSON.stringify(resObj, null, 2));
        var fname = 'pathway-results-' + safeFileStem(profile.learnerCode) + '.json';
        if (root.AlloPacketsHandoff && typeof root.AlloPacketsHandoff.redirect === 'function') {
          Promise.resolve(root.AlloPacketsHandoff.redirect({ name: fname, bytes: bytes }, 'packets-results.html', '#import-result')).catch(function () {
            window.location.href = 'packets-results.html';
          });
        } else {
          window.location.href = 'packets-results.html';
        }
      });
    }
    if ($('pw-export-backpack')) {
      $('pw-export-backpack').addEventListener('click', function () {
        var fname = 'pathway-backpack-' + safeFileStem(profile.learnerCode) + '.json';
        downloadBlob(fname, engine.exportBackpack(profile), 'application/json');
        if ($('pw-export-status')) $('pw-export-status').textContent = 'Saved portable backpack (' + fname + '). Load it on any device to pick up at Step ' + profile.currentStep + '.';
      });
    }
    if ($('pw-print-current-builder')) {
      $('pw-print-current-builder').addEventListener('click', function () {
        renderSkillBuilderSheet(engine.buildSkillBuilderSheet(profile.currentStep));
        var sheet = $('pw-builder-sheet');
        if (sheet && typeof sheet.scrollIntoView === 'function') sheet.scrollIntoView();
      });
    }
    if (rememberBox) {
      rememberBox.addEventListener('change', function () {
        rememberOn = !!rememberBox.checked;
        try {
          if (rememberOn) {
            window.localStorage.setItem(REMEMBER_KEY, '1');
            window.localStorage.setItem(engine.STORAGE_KEY, engine.exportBackpack(profile));
          } else {
            window.localStorage.removeItem(REMEMBER_KEY);
            window.localStorage.removeItem(engine.STORAGE_KEY);
          }
        } catch (_) {}
      });
    }
    if ($('pw-erase-device')) {
      $('pw-erase-device').addEventListener('click', function () {
        rememberOn = false;
        if (rememberBox) rememberBox.checked = false;
        try {
          window.localStorage.removeItem(REMEMBER_KEY);
          window.localStorage.removeItem(engine.STORAGE_KEY);
        } catch (_) {}
        if ($('pw-export-status')) $('pw-export-status').textContent = 'Erased saved pathway progress from this browser.';
      });
    }

    populateStepSelect();
    loadNextPracticeItem({ step: profile.currentStep });
    if (hash.builder === '1') {
      renderSkillBuilderSheet(engine.buildSkillBuilderSheet(profile.currentStep));
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
