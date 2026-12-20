// Page controller for packets-story-trail.html (Wordwright's Cottage & Story Trail).
// Offline, zero-AI, zero-network, zero innerHTML.
(function () {
  'use strict';

  var MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  var MAX_BACKUP_BYTES = 512 * 1024;
  var PRESETS = {
    digraphs: {
      title: 'Digraphs sh / ch',
      subject: 'phonics',
      words: 'ship, chip, chin, shin, shop, chop, chat, shut',
      seed: 'digraphs-1'
    },
    cvc: {
      title: 'Short Vowels CVC',
      subject: 'phonics',
      words: 'cat, hat, map, sun, cup, bug, dog, log',
      seed: 'cvc-1'
    },
    silentE: {
      title: 'Silent-e Pairs',
      subject: 'phonics',
      words: 'cap, cape, hop, hope, kit, kite, tap, tape',
      seed: 'vce-1'
    },
    make10: {
      title: 'Make-10 Math Facts',
      subject: 'math',
      words: '6 + 4, 7 + 3, 8 + 2, 5 + 5, 9 + 3, 4 + 3, 8 + 4, 6 + 2',
      seed: 'math-1'
    },
    scienceVocab: {
      title: 'Gr 3-5 Science Vocab',
      subject: 'vocab',
      words: 'habitat | the natural home where a plant or animal lives\npredator | an animal that hunts other animals for food\nevaporate | to change slowly from liquid water into gas\ngravity | the pull that draws objects down toward Earth\nmagnet | an object that pulls iron and some other metals\nsolid | a state of matter that keeps its own firm shape\nliquid | a state of matter that flows to fit its cup\nweather | what the air and sky are like day by day',
      seed: 'vocab-1'
    },
    academicVocab: {
      title: 'Gr 3-5 Academic Vocab',
      subject: 'vocab',
      words: 'adapt | to change in a way that helps you live in a new place\nshelter | a safe place that protects you from weather or danger\nobserve | to watch and notice details carefully\nsurvive | to stay alive even when conditions are hard\npredict | to use clues to say what might happen next\ncompare | to look at two things to see how they are alike and different\nevidence | facts or lines from a text that prove an idea\nresolve | to solve a problem or settle a disagreement',
      seed: 'acad-1'
    },
    morphology: {
      title: 'Word Parts (Prefixes/Suffixes)',
      subject: 'vocab',
      words: 'unhappy | not happy; feeling sad\ncareful | full of care; paying close attention\nhopeless | without hope; feeling like it cannot work\npreview | to look at or see before the main part\ndisagree | to hold a different view; not agree\ninvisible | not able to be seen\nrenewable | able to be made new or replaced naturally\nmicroscope | a tool used to look closely at tiny objects',
      seed: 'morph-1'
    },
    multisyllabic: {
      title: 'Gr 3-5 Multisyllabic',
      subject: 'phonics',
      words: 'basket, picnic, magnet, sunset, cabin, river, garden, lantern',
      seed: 'multi-1'
    },
    timesTables: {
      title: 'Times Tables × 3, 4, 6',
      subject: 'math',
      words: '3 × 4, 4 × 6, 6 × 3, 4 × 4, 6 × 5, 3 × 7, 4 × 8, 6 × 6',
      seed: 'times-1'
    },
    blends: {
      title: 'Consonant Blends',
      subject: 'phonics',
      words: 'plan, clap, flip, slip, stop, step, frog, drum',
      seed: 'blends-1'
    },
    vowelTeams: {
      title: 'Vowel Teams (ai / ee / oa)',
      subject: 'phonics',
      words: 'rain, boat, team, seed, snow, moon, play, float',
      seed: 'vt-1'
    },
    rControlled: {
      title: 'R-Controlled (ar / er / ir / or)',
      subject: 'phonics',
      words: 'star, farm, bird, fern, horn, turn, storm, park',
      seed: 'rc-1'
    },
    diphthongs: {
      title: 'Diphthongs (oi / ou / ow)',
      subject: 'phonics',
      words: 'coin, soil, cloud, house, owl, town, boy, toy',
      seed: 'dp-1'
    },
    sub20: {
      title: 'Subtract Within 20',
      subject: 'math',
      words: '12 - 5, 14 - 6, 11 - 4, 15 - 7, 13 - 8, 16 - 9, 10 - 3, 18 - 9',
      seed: 'sub-1'
    },
    division: {
      title: 'Division Equal Shares',
      subject: 'math',
      words: '12 ÷ 3, 16 ÷ 4, 18 ÷ 3, 20 ÷ 4, 15 ÷ 5, 24 ÷ 6, 14 ÷ 2, 21 ÷ 7',
      seed: 'div-1'
    }
  };

  var ROUTE_CHOICES = {
    'brook-crates': { stop1: 'brook', stop2: 'crates' },
    'train-crates': { stop1: 'train', stop2: 'crates' },
    'brook-garden': { stop1: 'brook', stop2: 'garden' },
    'train-garden': { stop1: 'train', stop2: 'garden' }
  };

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function downloadText(filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      try { a.click(); } finally {
        a.remove();
        setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 1200);
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function parseHashParams(hashStr) {
    var raw = String(hashStr || '').replace(/^#/, '');
    if (!raw) return null;
    var out = Object.create(null);
    raw.split('&').forEach(function (pair) {
      var idx = pair.indexOf('=');
      if (idx <= 0) return;
      var k = pair.slice(0, idx).toLowerCase();
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      var v = pair.slice(idx + 1);
      try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (_) {}
      out[k] = v;
    });
    if (!out.words && !out.subject && !out.title && !out.seed && !out.homelang && !out.route) return null;
    return out;
  }

  function scrubSensitiveHash() {
    try {
      if (window.history && typeof window.history.replaceState === 'function') {
        var cleanUrl = window.location.pathname + window.location.search;
        window.history.replaceState(null, '', cleanUrl);
      }
    } catch (_) {}
  }

  function init() {
    var api = window.AlloPacketStoryTrail;
    var mount = document.getElementById('st-app');
    if (!api || !mount || mount.getAttribute('data-st-mounted') === '1') return;
    mount.setAttribute('data-st-mounted', '1');

    var statusEl = document.getElementById('st-teacher-status');
    var subjectEl = document.getElementById('st-subject');
    var wordsEl = document.getElementById('st-words');
    var wordsCountEl = document.getElementById('st-words-count');
    var seedEl = document.getElementById('st-seed');
    var learnerEl = document.getElementById('st-learner');
    var homeLangEl = document.getElementById('st-home-lang');
    var routeEl = document.getElementById('st-route');
    var titleEl = document.getElementById('st-title');
    var exportBtn = document.getElementById('st-export-result');
    var copyLinkBtn = document.getElementById('st-copy-link');
    var previewBody = document.getElementById('st-preview-body');
    var studentHtmlBtn = document.getElementById('st-export-student-html');
    var postcardBtn = document.getElementById('st-export-postcard');
    var worksheetBtn = document.getElementById('st-export-worksheet');
    var backupBtn = document.getElementById('st-export-backup');
    var resetBtn = document.getElementById('st-reset-cottage');
    var importInput = document.getElementById('st-import-result');
    var importBackupInput = document.getElementById('st-import-backup');

    function setStatus(msg) {
      if (statusEl) statusEl.textContent = String(msg || '');
    }

    function getVoiceCoverageSuffix(items, subj) {
      if (subj === 'math' || !items.length) return '';
      var bank = window.AlloPacketStoryTrailVoices;
      if (!bank || !bank.words) return '';
      var missing = [];
      var hit = 0;
      items.slice(0, 24).forEach(function (w) {
        var key = String(w || '').trim().toLowerCase();
        if (!key) return;
        if (Object.prototype.hasOwnProperty.call(bank.words, key)) hit += 1;
        else if (missing.length < 4) missing.push(key);
      });
      return missing.length
        ? (' \u00b7 Kokoro audio: ' + hit + '/' + Math.min(24, items.length) + ' (no clip yet: ' + missing.join(', ') + ')')
        : (' \u00b7 Kokoro audio: ' + hit + '/' + Math.min(24, items.length) + ' ready');
    }

    function updateWordCount() {
      if (!wordsCountEl || !wordsEl) return;
      var subj = subjectEl ? subjectEl.value : 'phonics';
      var raw = String(wordsEl.value || '');
      var items = [];
      if (subj === 'vocab') {
        var rows = raw.split(/\r?\n/);
        if (rows.length === 1 && rows[0].indexOf('|') < 0 && rows[0].indexOf(',') >= 0) rows = rows[0].split(',');
        items = rows.map(function (r) { return r.split('|')[0].trim(); }).filter(Boolean);
        wordsCountEl.textContent = '(' + Math.min(24, items.length) + ' vocabulary entries ready' + getVoiceCoverageSuffix(items, subj) + ')';
      } else if (subj === 'math') {
        var rawFacts = raw.split(/[\r\n,;]+/).map(function (s) { return s.trim(); }).filter(Boolean);
        var skippedFacts = [];
        rawFacts.forEach(function (s) {
          var okFact = (typeof api.parseMathFact === 'function')
            ? !!api.parseMathFact(s)
            : /^\d{1,3}\s*[+\-*/×÷\u2212]\s*\d{1,3}$/.test(s);
          if (okFact) items.push(s);
          else if (skippedFacts.length < 3) skippedFacts.push(s);
        });
        wordsCountEl.textContent = '(' + Math.min(24, items.length) + ' math facts ready' + (skippedFacts.length ? (' \u00b7 skipped: ' + skippedFacts.join(', ')) : '') + ')';
      } else {
        items = raw.split(/[\r\n,;]+/).map(function (s) { return s.trim().replace(/[^a-z'-]/gi, ''); }).filter(function (s) { return s.length >= 2; });
        wordsCountEl.textContent = '(' + Math.min(24, items.length) + ' phonics words ready' + getVoiceCoverageSuffix(items, subj) + ')';
      }
    }

    function renderPreviewStops(runObj) {
      if (!previewBody || !runObj) return;
      previewBody.textContent = '';
      if (typeof api.inspectRunScaffolds === 'function') {
        var d = api.inspectRunScaffolds(runObj, window);
        var diagEl = document.createElement('p');
        diagEl.className = 'hint';
        diagEl.setAttribute('data-st-diag', '1');
        if (runObj.subject === 'math') {
          var mParts = [];
          if (d.mathFrameCount) mParts.push(d.mathFrameCount + ' ten-frame/array/tray');
          if (d.mathLineCount) mParts.push(d.mathLineCount + ' open number line');
          if (d.mathStrategyOnlyCount) mParts.push(d.mathStrategyOnlyCount + ' strategy-only');
          diagEl.textContent = 'Scaffolds: interactive ten-frames, arrays, open number lines & directional coaching for ' + d.totalWords + ' fact(s)' + (mParts.length ? (' (' + mParts.join(' \u00b7 ') + ')') : '') + '.';
        } else if (runObj.subject === 'vocab') {
          diagEl.textContent = 'Scaffolds: ' + d.vocabDefCount + ' recorded meaning/example pair(s) \u00b7 ' + d.morphCount + ' word-parts audio clip(s)' + (d.voiceCount >= 0 ? (' \u00b7 ' + d.voiceCount + '/' + d.totalWords + ' Kokoro voices loaded') : '') + '.';
        } else {
          diagEl.textContent = 'Scaffolds: ' + d.syllableCount + ' syllable scoop(s) \u00b7 ' + d.sentenceCount + ' recorded context sentence(s)' + (d.voiceCount >= 0 ? (' \u00b7 ' + d.voiceCount + '/' + d.totalWords + ' Kokoro voices loaded') : '') + '.';
        }
        previewBody.appendChild(diagEl);
      }
      if (Array.isArray(runObj.rewardOptions) && runObj.rewardOptions.length) {
        var wishNote = document.createElement('p');
        wishNote.className = 'hint';
        wishNote.textContent = 'Blueprint wish options: ' + runObj.rewardOptions.map(function (it) { return it.name; }).join(' or ');
        previewBody.appendChild(wishNote);
      }
      (Array.isArray(runObj.scenes) ? runObj.scenes : []).forEach(function (scene, sIdx) {
        var head = document.createElement('p');
        head.className = 'st-preview-stop';
        head.textContent = 'Stop ' + (sIdx + 1) + ': ' + scene.title + ' (' + (scene.trials ? scene.trials.length : 0) + ' items)';
        previewBody.appendChild(head);
        var ul = document.createElement('ul');
        ul.className = 'st-preview-list';
        (Array.isArray(scene.trials) ? scene.trials : []).forEach(function (tr) {
          var li = document.createElement('li');
          var ch = Array.isArray(tr.choices) ? tr.choices.join(' | ') : '';
          li.textContent = tr.prompt + (ch ? (' — [' + ch + ']') : '');
          ul.appendChild(li);
        });
        previewBody.appendChild(ul);
      });
    }

    function copyTextOffline(text) {
      var fallback = function () {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', 'readonly');
        ta.className = 'st-sr-only';
        document.body.appendChild(ta);
        var ok = false;
        try {
          ta.select();
          if (typeof document.execCommand === 'function') ok = document.execCommand('copy');
        } catch (_) { ok = false; } finally { ta.remove(); }
        return ok;
      };
      if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          var p = navigator.clipboard.writeText(text);
          if (p && typeof p.then === 'function') {
            p.then(function () {}, fallback);
            return true;
          }
        } catch (_) {}
      }
      return fallback();
    }

    function exportResult(res) {
      if (!res) {
        setStatus('Finish one trail errand first to save a results file.');
        return;
      }
      var name = 'Packets-story-trail-' + todayIso() + '.json';
      var ok = downloadText(name, JSON.stringify(res, null, 2), 'application/json;charset=utf-8');
      setStatus(ok ? ('Saved ' + name + '. Open Add up results to inspect it.') : 'Download unavailable in this browser.');
    }

    var hashStrNow = (window.location && window.location.hash) || '';
    var hashCfg = hashStrNow === '#import-draft' ? null : parseHashParams(hashStrNow);
    var startSubject = (hashCfg && (hashCfg.subject === 'math' || hashCfg.subject === 'vocab' || hashCfg.subject === 'phonics'))
      ? hashCfg.subject : 'phonics';
    var startWords = (hashCfg && hashCfg.words)
      ? hashCfg.words
      : (startSubject === 'math' ? PRESETS.make10.words : (startSubject === 'vocab' ? PRESETS.scienceVocab.words : PRESETS.digraphs.words));
    var startTitle = (hashCfg && hashCfg.title) ? hashCfg.title.slice(0, 64) : PRESETS.digraphs.title;
    var startSeed = (hashCfg && hashCfg.seed) ? hashCfg.seed.slice(0, 40) : PRESETS.digraphs.seed;
    var startLearner = (hashCfg && hashCfg.learner) ? hashCfg.learner.slice(0, 40) : 'Explorer';
    var homePackMap = api.HOME_ENCOURAGEMENT || Object.create(null);
    var startHomeLang = (hashCfg && hashCfg.homelang && Object.prototype.hasOwnProperty.call(homePackMap, hashCfg.homelang)) ? hashCfg.homelang : '';
    var startRouteKey = (hashCfg && hashCfg.route && Object.prototype.hasOwnProperty.call(ROUTE_CHOICES, hashCfg.route)) ? hashCfg.route : '';
    var startRouteSpec = startRouteKey ? ROUTE_CHOICES[startRouteKey] : null;

    if (subjectEl) subjectEl.value = startSubject;
    if (wordsEl) wordsEl.value = startWords;
    if (titleEl) titleEl.value = startTitle;
    if (seedEl) seedEl.value = startSeed;
    if (learnerEl) learnerEl.value = startLearner;
    if (homeLangEl) homeLangEl.value = startHomeLang;
    if (routeEl) routeEl.value = startRouteKey;
    if (hashCfg && (hashCfg.words || hashCfg.learner)) scrubSensitiveHash();

    var trail = api.mountStoryTrail(mount, {
      initialConfig: {
        subject: startSubject,
        words: startWords,
        seed: startSeed,
        title: startTitle,
        learner: startLearner,
        homeLang: startHomeLang,
        stop1: startRouteSpec ? startRouteSpec.stop1 : '',
        stop2: startRouteSpec ? startRouteSpec.stop2 : ''
      },
      onExportResult: exportResult,
      onRunComplete: function () {
        if (exportBtn) exportBtn.disabled = false;
        if (trail && typeof trail.getCurrentRun === 'function') renderPreviewStops(trail.getCurrentRun());
        updateWordCount();
        setStatus('Errand complete! Place your new piece inside the cottage or porch, then save your results (.json) if desired.');
      }
    });
    if (trail && typeof trail.getCurrentRun === 'function') renderPreviewStops(trail.getCurrentRun());
    updateWordCount();

    if (hashStrNow === '#import-draft' && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.takeDraft === 'function') {
      scrubSensitiveHash();
      window.AlloPacketHandoff.takeDraft().then(function (draft) {
        if (!draft || draft.kind !== 'story_trail') return;
        var dSubj = (draft.subject === 'math' || draft.subject === 'vocab') ? draft.subject : 'phonics';
        var dWords = Array.isArray(draft.words) ? draft.words.join(', ') : String(draft.words || '');
        var dTitle = String(draft.title || 'Story Trail Errand').slice(0, 64);
        if (subjectEl) subjectEl.value = dSubj;
        if (wordsEl && dWords) wordsEl.value = dWords;
        if (titleEl) titleEl.value = dTitle;
        var pics = (draft.pictures && typeof draft.pictures === 'object') ? draft.pictures : {};
        var auds = (draft.audioClips && typeof draft.audioClips === 'object') ? draft.audioClips : {};
        var updatedRun = trail.updateConfig({
          subject: dSubj,
          words: dWords || startWords,
          title: dTitle,
          seed: draft.seed || startSeed,
          pictures: pics,
          audioClips: auds
        });
        renderPreviewStops(updatedRun);
        updateWordCount();
        setStatus('Loaded "' + dTitle + '" (' + (Array.isArray(draft.words) ? draft.words.length : 0) + ' words, ' + Object.keys(pics).length + ' local picture(s), ' + Object.keys(auds).length + ' local audio clip(s)).');
      }, function () {});
    }

    function readConfigFromForm() {
      var subj = subjectEl ? subjectEl.value : 'phonics';
      if (subj !== 'math' && subj !== 'vocab') subj = 'phonics';
      var lang = homeLangEl ? homeLangEl.value : '';
      if (!lang || !Object.prototype.hasOwnProperty.call(homePackMap, lang)) lang = '';
      var rKey = routeEl ? routeEl.value : '';
      var rSpec = (rKey && Object.prototype.hasOwnProperty.call(ROUTE_CHOICES, rKey)) ? ROUTE_CHOICES[rKey] : null;
      return {
        subject: subj,
        words: wordsEl ? wordsEl.value : PRESETS.digraphs.words,
        seed: seedEl && seedEl.value.trim() ? seedEl.value.trim() : 'wordwright-1',
        learner: learnerEl && learnerEl.value.trim() ? learnerEl.value.trim() : 'Explorer',
        title: titleEl && titleEl.value.trim() ? titleEl.value.trim() : 'Trail Errand',
        homeLang: lang,
        route: '',
        stop1: rSpec ? rSpec.stop1 : '',
        stop2: rSpec ? rSpec.stop2 : ''
      };
    }

    function applyForm() {
      var run = trail.updateConfig(readConfigFromForm());
      renderPreviewStops(run);
      updateWordCount();
      setStatus('Applied "' + run.title + '" (' + run.words.length + ' items, seed ' + run.seedRaw + ', weather: ' + run.weather.label + ').');
    }

    Array.prototype.forEach.call(document.querySelectorAll('[data-st-preset]'), function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-st-preset');
        var p = PRESETS[key];
        if (!p) return;
        if (subjectEl) subjectEl.value = p.subject;
        if (wordsEl) wordsEl.value = p.words;
        if (seedEl) seedEl.value = p.seed;
        if (titleEl) titleEl.value = p.title;
        applyForm();
      });
    });

    var applyBtn = document.getElementById('st-apply-config');
    if (applyBtn) applyBtn.addEventListener('click', applyForm);
    if (homeLangEl) homeLangEl.addEventListener('change', applyForm);
    if (routeEl) routeEl.addEventListener('change', applyForm);
    if (wordsEl) wordsEl.addEventListener('input', updateWordCount);
    if (subjectEl) subjectEl.addEventListener('change', updateWordCount);
    if (typeof window.addEventListener === 'function') window.addEventListener('st:voices-loaded', function () {
      updateWordCount();
      if (trail && typeof trail.getCurrentRun === 'function') renderPreviewStops(trail.getCurrentRun());
    });
    if (typeof window.addEventListener === 'function') window.addEventListener('hashchange', function () {
      var hNow = (window.location && window.location.hash) || '';
      if (!hNow || hNow === '#import-draft') return;
      var parsed = parseHashParams(hNow);
      if (!parsed) return;
      if (parsed.subject === 'math' || parsed.subject === 'vocab' || parsed.subject === 'phonics') {
        if (subjectEl) subjectEl.value = parsed.subject;
      }
      if (parsed.words && wordsEl) wordsEl.value = parsed.words;
      if (parsed.title && titleEl) titleEl.value = parsed.title.slice(0, 64);
      if (parsed.seed && seedEl) seedEl.value = parsed.seed.slice(0, 40);
      if (parsed.learner && learnerEl) learnerEl.value = parsed.learner.slice(0, 40);
      if (typeof parsed.homelang === 'string' && homeLangEl) {
        homeLangEl.value = Object.prototype.hasOwnProperty.call(homePackMap, parsed.homelang) ? parsed.homelang : '';
      }
      if (typeof parsed.route === 'string' && routeEl) {
        routeEl.value = Object.prototype.hasOwnProperty.call(ROUTE_CHOICES, parsed.route) ? parsed.route : '';
      }
      if (parsed.words || parsed.learner) scrubSensitiveHash();
      applyForm();
    });

    var newSeedBtn = document.getElementById('st-new-seed');
    if (newSeedBtn) {
      newSeedBtn.addEventListener('click', function () {
        var curRaw = seedEl && seedEl.value.trim() ? seedEl.value.trim() : 'trail-1';
        var base = curRaw.replace(/-\d+$/, '');
        var cur = /-(\d+)$/.exec(curRaw);
        var nextNum = cur ? (Number(cur[1]) + 1) : 2;
        if (seedEl) seedEl.value = base + '-' + nextNum;
        applyForm();
      });
    }

    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        var base = (window.location ? (window.location.origin + window.location.pathname) : 'packets-story-trail.html');
        var parts = [
          'subject=' + encodeURIComponent(cfg.subject),
          'title=' + encodeURIComponent(cfg.title),
          'seed=' + encodeURIComponent(cfg.seed),
          'words=' + encodeURIComponent(cfg.words)
        ];
        if (cfg.homeLang) parts.push('homelang=' + encodeURIComponent(cfg.homeLang));
        if (routeEl && Object.prototype.hasOwnProperty.call(ROUTE_CHOICES, routeEl.value)) parts.push('route=' + encodeURIComponent(routeEl.value));
        // Explicitly omit learner code name for classroom privacy.
        var url = base + '#' + parts.join('&');
        copyLinkBtn.setAttribute('data-st-last-link', url);
        var ok = copyTextOffline(url);
        setStatus(ok ? 'Copied privacy-safe station link (no student name included).' : ('Station link ready: ' + url));
      });
    }

    if (exportBtn) exportBtn.addEventListener('click', function () { exportResult(trail.getLastResult()); });

    if (studentHtmlBtn) {
      studentHtmlBtn.addEventListener('click', function () {
        if (typeof api.buildStandaloneStoryTrailHtml !== 'function') return;
        var cfg = readConfigFromForm();
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'trail';
        var name = 'Packets-story-trail-' + slug + '-' + todayIso() + '.html';
        var exportNow = function () {
          var html = api.buildStandaloneStoryTrailHtml(cfg);
          var hasVoices = html.indexOf('window.AlloPacketStoryTrailVoices=') >= 0;
          var ok = downloadText(name, html, 'text/html;charset=utf-8');
          setStatus(ok
            ? ('Saved standalone offline student file ' + name + (hasVoices ? ' (with embedded Kokoro voices).' : '.'))
            : 'Download unavailable in this browser.');
        };
        if (cfg.subject !== 'math' && typeof api.ensureKokoroVoices === 'function' && !(window.AlloPacketStoryTrailVoices && window.AlloPacketStoryTrailVoices.words)) {
          setStatus('Preparing embedded Kokoro voices for the student file...');
          api.ensureKokoroVoices(document, window).then(exportNow, exportNow);
          return;
        }
        exportNow();
      });
    }

    if (postcardBtn) {
      postcardBtn.addEventListener('click', function () {
        var name = 'Packets-cottage-postcard-' + todayIso() + '.html';
        var ok = downloadText(name, trail.getPostcardHtml(), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable keepsake ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (worksheetBtn) {
      worksheetBtn.addEventListener('click', function () {
        if (typeof trail.getWorksheetHtml !== 'function') return;
        var name = 'Packets-trail-worksheet-' + todayIso() + '.html';
        var ok = downloadText(name, trail.getWorksheetHtml(), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable trail map & cards ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (backupBtn) {
      backupBtn.addEventListener('click', function () {
        if (typeof trail.exportBackupJson !== 'function') return;
        var name = 'Packets-cottage-backup-' + todayIso() + '.json';
        var ok = downloadText(name, trail.exportBackupJson(), 'application/json;charset=utf-8');
        setStatus(ok ? ('Saved cottage backup ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (importInput) {
      importInput.addEventListener('change', function () {
        var file = importInput.files && importInput.files[0];
        if (!file) return;
        if (file.size > MAX_IMPORT_BYTES) {
          setStatus('File is over 2 MB. Choose a single Packet results (.json) file.');
          importInput.value = '';
          return;
        }
        var handleText = function (txt) {
          var res = trail.importResultJson(txt);
          if (res && res.ok) {
            setStatus('Imported "' + res.title + '"! Place your new ' + res.item.name + ' souvenir.');
          } else {
            setStatus('Could not import that file. Choose a valid AlloFlow Packet results (.json) file.');
          }
          importInput.value = '';
        };
        if (typeof file.text === 'function') {
          file.text().then(handleText, function () { setStatus('Could not read file.'); importInput.value = ''; });
        } else if (typeof FileReader === 'function') {
          var fr = new FileReader();
          fr.onload = function () { handleText(String(fr.result || '')); };
          fr.onerror = function () { setStatus('Could not read file.'); importInput.value = ''; };
          fr.readAsText(file);
        }
      });
    }

    if (importBackupInput) {
      importBackupInput.addEventListener('change', function () {
        var file = importBackupInput.files && importBackupInput.files[0];
        if (!file) return;
        if (file.size > MAX_BACKUP_BYTES) {
          setStatus('File is over 512 KB. Choose a Cottage Backup (.json) file.');
          importBackupInput.value = '';
          return;
        }
        var handleBackup = function (txt) {
          var res = typeof trail.importBackupJson === 'function' ? trail.importBackupJson(txt) : null;
          if (res && res.ok) {
            setStatus('Restored cottage backup (Day ' + res.cottage.day + ', ' + Object.keys(res.cottage.placed || {}).length + ' placed piece(s)).');
          } else {
            setStatus('Could not restore that file. Choose a valid Cottage Backup (.json) file.');
          }
          importBackupInput.value = '';
        };
        if (typeof file.text === 'function') {
          file.text().then(handleBackup, function () { setStatus('Could not read file.'); importBackupInput.value = ''; });
        } else if (typeof FileReader === 'function') {
          var frb = new FileReader();
          frb.onload = function () { handleBackup(String(frb.result || '')); };
          frb.onerror = function () { setStatus('Could not read file.'); importBackupInput.value = ''; };
          frb.readAsText(file);
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        trail.resetCottage();
        setStatus('Reset cottage furniture to Day 1.');
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
