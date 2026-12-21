// Page controller for packets-story-trail.html (Wordwright's Cottage & Story Trail).
// Offline, zero-AI, zero-network, zero innerHTML.
(function () {
  'use strict';

  var MAX_IMPORT_BYTES = 2 * 1024 * 1024;
  var MAX_BACKUP_BYTES = 512 * 1024;
  var PRESETS = {
    sameRime: {
      title:'Rhyme pairs · Listen to the ending', subject:'phonics',
      words:'ship, chip, shop, chop, shin, chin, cat, hat', seed:'sound-rhyme-1'
    },
    mixedRime: {
      title:'Rhyme pairs · Different spellings', subject:'phonics',
      words:'night, kite, gate, eight, tree, sea, blue, zoo', seed:'sound-rhyme-2'
    },
    trainBook: {
      title: 'The last train home · Build a blend', soundBook:'train', subject:'phonics',
      words:'rain, train, tack, track, nail, snail, tag, stag', seed:'hill-rails'
    },
    bayBook: {
      title: 'Sail across the bay · Take out a sound', soundBook:'bay', subject:'phonics',
      words:'crab, cab, snail, sail, club, cub, plug, pug', seed:'harbor-ride'
    },
    campBook: {
      title: 'A peep in the dark · Ending blends', soundBook:'camp', subject:'phonics',
      words:'ten, tent, lap, lamp, net, nest, pod, pond', seed:'peep-night'
    },
    paradeBook: {
      title: 'The moon parade · One and more', soundBook:'parade', subject:'phonics',
      words:'boot, boots, bell, bells, duck, ducks, dog, dogs', seed:'moon-band'
    },
    pupBook: {
      title: 'A wet pup · Short vowels', soundBook:'pup', subject:'phonics',
      words:'bug, rug, cap, cup, hat, cat, pen, hen', seed:'porch-pup'
    },
    kiteBook: {
      title: 'The kite hunt · Final sounds', soundBook:'kite', subject:'phonics',
      words:'mat, map, nut, net, bag, bat, pin, pig', seed:'kite-hill'
    },
    chickBook: {
      title: 'The chick on the rock · Listen for sh', soundBook:'chick', subject:'phonics',
      words:'chip, ship, shell, bell, dish, fish, deck, duck', seed:'chick-bay'
    },
    stageBook: {
      title: 'Shadow play · Vowel teams', soundBook:'stage', subject:'phonics',
      words:'night, light, seat, seal, sheet, sheep, coat, goat', seed:'shadow-show'
    },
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
      words: 'habitat | the natural home where a plant or animal lives\npredator | an animal that hunts other animals for food\nevaporate | to change from a liquid to a gas at the surface\ngravity | a force that pulls objects toward each other\nmagnet | an object that pulls iron and some other metals\nsolid | a state of matter that holds its own shape\nliquid | a state of matter that flows and takes the shape of its container\nweather | what the air and sky are like day by day',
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
      words: 'unhappy | feeling sad or upset\ncareful | paying close attention to avoid a mistake\nhopeless | without hope of success\npreview | to look at or see before the main part\ndisagree | to have a different opinion\ninvisible | not able to be seen\nrenewable | able to be made new or replaced naturally\nmicroscope | a tool that makes very small things look larger',
      seed: 'morph-1'
    },
    multisyllabic: {
      title: 'Gr 3-5 Multisyllabic',
      subject: 'phonics',
      words: 'basket, picnic, magnet, sunset, cabin, river, garden, lantern, magnetic, octopus, basketball, butterfly',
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
    twoOo: {
      title: 'Two sounds of oo',
      subject: 'phonics',
      words: 'moon, book, food, look, boot, foot, pool, cook',
      seed: 'two-oo-1'
    },
    twoTh: {
      title: 'Two sounds of th',
      subject: 'phonics',
      words: 'thin, this, bath, then, moth, them, path, that',
      seed: 'two-th-1'
    },
    quietLetters: {
      title: 'Silent letters',
      subject: 'phonics',
      words: 'knock, write, knee, wrap, lamb, thumb, knit, wren',
      seed: 'silent-1'
    },
    trigraphs: {
      title: 'Final tch and dge',
      subject: 'phonics',
      words: 'catch, badge, match, edge, pitch, bridge, stitch, judge',
      seed: 'final-1'
    },
    past: {
      title: 'Three sounds of -ed', subject: 'phonics',
      words: 'jumped, packed, helped, played, called, turned, wanted, needed, planted', seed: 'focus-past-1'
    },
    addingIng: {
      title: 'Spelling changes with -ing', subject: 'phonics',
      words: 'playing, helping, waiting, running, swimming, hopping, hoping, waving, riding, tying', seed: 'focus-ing-41'
    },
    verbPairs: {
      title: 'Verb pairs with -ed and -ing', subject: 'phonics',
      words: 'jumped, jumping, helped, helping, played, playing, waved, waving, waited, waiting, planted, planting', seed: 'verb-pairs-1'
    },
    plural: {
      title: 'Plural endings', subject: 'phonics',
      words: 'cats, books, cups, dogs, bees, birds, boxes, dishes, watches', seed: 'focus-plural-1'
    },
    softC: {
      title: 'Two sounds of c', subject: 'phonics',
      words: 'cat, cup, cake, corn, city, cent, face, ice', seed: 'focus-softc-1'
    },
    softG: {
      title: 'Two sounds of g', subject: 'phonics',
      words: 'gum, gate, goat, game, gem, giant, gentle, gym', seed: 'focus-softg-1'
    },
    twoOw: {
      title: 'Two sounds of ow', subject: 'phonics',
      words: 'snow, grow, bowl, show, cow, town, down, brown', seed: 'focus-twoow-1'
    },
    threeEa: {
      title: 'Three sounds of ea', subject: 'phonics',
      words: 'team, leaf, peach, bread, head, ready, great, break', seed: 'focus-threeea-1'
    },
    twoSounds: {
      title: 'Two sounds in x and qu', subject: 'phonics',
      words: 'box, fox, mix, six, quilt, queen, quick, quiz', seed: 'focus-twosounds-1'
    },
    numberPairs: {
      title: 'Homophones · Counting', subject: 'phonics',
      words: 'one, won, two, too, four, for, eight, ate', seed: 'count-pairs-1'
    },
    naturePairs: {
      title: 'Homophones · Outdoors', subject: 'phonics',
      words: 'bee, be, bear, bare, flower, flour, deer, dear', seed: 'nature-pairs-1'
    },
    actionPairs: {
      title: 'Homophones · Actions', subject: 'phonics',
      words: 'see, sea, hear, here, meet, meat, wait, weight, write, right', seed: 'action-pairs-1'
    },
    compound: {
      title: 'Compound words', subject: 'phonics',
      words: 'rainbow, raincoat, raindrop, snowman, snowball, snowflake, sunrise, sunset, sunlight', seed: 'focus-compound-1'
    },

    wordRoots: {
      title: 'Roots and longer words',
      subject: 'vocab',
      words: 'unpredictable, reconstruction, transportation, disagreement, autobiography, thermometer, chronological, beneficial, contradict',
      seed: 'parts-2'
    },
    academicThinking: {
      title: 'Thinking with evidence',
      subject: 'vocab',
      words: 'analyze, summarize, justify, contrast, evaluate, evidence, cautious, predict',
      seed: 'reason-1'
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
    if (!out.words && !out.subject && !out.title && !out.seed && !out.homelang && !out.route && !out.listening && !out.story && !out.soundbook) return null;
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
    var jump = document.getElementById('st-open-setup');
    var setup = document.getElementById('st-teacher-setup');
    if (jump && setup) jump.addEventListener('click', function (event) {
      event.preventDefault();
      setup.open = true;
      setup.querySelector('summary').focus({ preventScroll: true });
      setup.scrollIntoView({ block: 'start' });
    });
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
    var listeningEl = document.getElementById('st-listening');
    if (listeningEl) api.fillListeningOptions(document, listeningEl);
    var soundBookEl = document.getElementById('st-sound-book');
    if (soundBookEl) Object.keys(api.SOUND_STORIES).forEach(function (id) {
      var book = api.SOUND_STORIES[id], option = document.createElement('option');
      option.value = id; option.textContent = book.title + ' · ' + book.skill;
      soundBookEl.appendChild(option);
    });
    var storyEl = document.getElementById('st-story');
    if (storyEl) api.VILLAGE_VISITORS.forEach(function (visitor) {
      var option = document.createElement('option');
      option.value = visitor.id; option.textContent = api.storyTitle(visitor.id);
      storyEl.appendChild(option);
    });
    var routeEl = document.getElementById('st-route');
    var titleEl = document.getElementById('st-title');
    var exportBtn = document.getElementById('st-export-result');
    var copyLinkBtn = document.getElementById('st-copy-link');
    var previewBody = document.getElementById('st-preview-body');
    var studentHtmlBtn = document.getElementById('st-export-student-html');
    var postcardBtn = document.getElementById('st-export-postcard');
    var worksheetBtn = document.getElementById('st-export-worksheet');
    var prepBtn = document.getElementById('st-export-prep');
    var paperBtn = document.getElementById('st-export-paper');
    var paperChoice = document.getElementById('st-paper-choice');
    var paperBooks = document.getElementById('st-print-sound-stories');
    if (paperBooks) Object.keys(api.SOUND_STORIES).forEach(function (id) {
      var option = document.createElement('option');
      option.value = 'pencil-' + id;
      option.textContent = api.SOUND_STORIES[id].title + ' · 2 pages';
      paperBooks.appendChild(option);
    });
    var backupBtn = document.getElementById('st-export-backup');
    var resetBtn = document.getElementById('st-reset-cottage');
    var importInput = document.getElementById('st-import-result');
    var importBackupInput = document.getElementById('st-import-backup');

    function setStatus(msg) {
      if (statusEl) statusEl.textContent = String(msg || '');
    }

    var imported = { subject: '', pictures: {}, audioClips: {} };
    var clipBox = document.getElementById('st-voice-options');
    var clipWord = document.getElementById('st-clip-word');
    var clipInput = document.getElementById('st-clip-input');
    var clipPlay = document.getElementById('st-clip-play');
    var clipRemove = document.getElementById('st-clip-remove');
    var clipNote = document.getElementById('st-clip-note');
    var clipRequest = 0;

    function selectedAudio() {
      if (imported.subject !== subjectEl.value) return '';
      return imported.audioClips[clipWord.value] || '';
    }
    function refreshClipControls() {
      if (!clipBox) return;
      var ours = !!selectedAudio();
      clipPlay.disabled = !ours && !api.hasRecording(clipWord.value);
      clipRemove.disabled = !ours;
      clipInput.disabled = !clipWord.value;
    }
    function listClipWords(items, subj) {
      if (!clipBox) return;
      var previous = clipWord.value;
      clipBox.hidden = subj === 'math' || !items.length;
      clipWord.textContent = '';
      if (clipBox.hidden) return;
      items.forEach(function (word) {
        var option = document.createElement('option');
        option.value = word;
        var own = imported.subject === subj && imported.audioClips[word];
        option.textContent = word + (own ? ' · attached' : api.hasRecording(word) ? ' · built in' : ' · no recording');
        clipWord.appendChild(option);
      });
      clipWord.value = items.indexOf(previous) >= 0 ? previous : (items.find(function (w) { return !api.hasRecording(w); }) || items[0]);
      refreshClipControls();
    }
    function cancelClipRequest() {
      clipRequest++;
      if (clipNote) clipNote.textContent = '';
      api.stopKokoroVoice(window);
    }
    if (clipBox) {
      clipWord.addEventListener('change', function () { cancelClipRequest(); refreshClipControls(); });
      clipBox.addEventListener('toggle', function () { if (!clipBox.open) cancelClipRequest(); });
      clipPlay.addEventListener('click', function () {
        cancelClipRequest();
        var token = clipRequest, word = clipWord.value;
        function listen(uri) {
          if (token !== clipRequest) return;
          if (!uri) { clipNote.textContent = 'Recording unavailable.'; return; }
          clipNote.textContent = 'Playing “' + word + '”.';
          api.playRecordedAudioUri(window, uri, function () { if (token === clipRequest) clipNote.textContent = ''; });
        }
        if (selectedAudio()) listen(selectedAudio());
        else api.ensureKokoroVoices(document, window, [word]).then(function () { listen(api.lookupKokoroWord(window, word)); }, function () { listen(''); });
      });
      clipRemove.addEventListener('click', function () {
        if (!selectedAudio()) return;
        cancelClipRequest();
        var word = clipWord.value;
        delete imported.audioClips[word];
        updateWordCount();
        clipNote.textContent = 'Removed the recording for “' + word + '”. Apply to update the trail.';
      });
      clipInput.addEventListener('change', function () {
        var file = clipInput.files && clipInput.files[0];
        if (!file || !clipWord.value) return;
        cancelClipRequest();
        var token = clipRequest, word = clipWord.value, subject = subjectEl.value;
        clipInput.value = '';
        if (file.size > 2 * 1024 * 1024) { clipNote.textContent = 'Choose a recording up to 2 MB.'; return; }
        function fail() {
          if (token === clipRequest) clipNote.textContent = 'Choose a playable MP3, WAV, Ogg or WebM recording.';
        }
        var reader = new FileReader();
        clipNote.textContent = 'Checking the recording…';
        reader.onerror = fail;
        reader.onload = function () {
          if (token !== clipRequest) return;
          var clips = Object.create(null);
          clips[word] = reader.result;
          var uri = api.lessonMedia({ subject: subject, words: wordsEl.value, audioClips: clips }).audioClips[word];
          if (!uri) { fail(); return; }
          var check = new window.Audio();
          check.onerror = fail;
          check.onloadeddata = function () {
            if (token !== clipRequest || subjectEl.value !== subject || clipWord.value !== word) return;
            check.onloadeddata = check.onerror = null;
            if (imported.subject !== subject) imported = { subject: subject, pictures: {}, audioClips: Object.create(null) };
            imported.audioClips[word] = uri;
            updateWordCount();
            clipNote.textContent = 'Added “' + word + '”. Apply to use it here, or download the student file with your recording.';
          };
          check.src = uri;
          check.load();
        };
        reader.readAsDataURL(file);
      });
    }
    function getVoiceCoverageSuffix(items, subj) {
      if (!items.length) return '';
      var file = window.AlloPacketStoryTrailVoices;
      var missing = [], hit = 0, custom = 0;
      var hasClip = function (w) {
        return file && file.words ? !!(file.words[w] || (file.wordPacks && file.wordPacks[w])) : api.hasRecording(w);
      };
      items.forEach(function (item) {
        var w = item.toLowerCase();
        var keys = subj === 'math' ? api.factWords(w, 'solved') : [w];
        var attached = subj !== 'math' && imported.subject === subj && imported.audioClips[w];
        if (attached) custom += 1;
        if (attached || (keys.length && keys.every(hasClip))) hit += 1;
        else if (missing.length < 4) missing.push(w);
      });
      var label = subj === 'math' ? 'Spoken equations' : custom ? 'Word audio' : 'Kokoro audio';
      return ' · ' + label + ': ' + hit + '/' + items.length + (hit === items.length ? ' ready' : '') +
        (custom ? ' · ' + custom + (custom === 1 ? ' attached clip' : ' attached clips') : '') +
        (missing.length ? (subj === 'math' ? ' · no full equation audio for ' : ' · no whole-word clip for ') + missing.join(', ') + (subj === 'phonics' ? ' (letter names available)' : '') : '');
    }

    function updateWordCount() {
      if (!wordsCountEl || !wordsEl) return;
      var subj = subjectEl ? subjectEl.value : 'phonics';
      var raw = String(wordsEl.value || '');
      var input = api.lessonItems(subj, raw);
      var items = input.slice(0, 24);
      listClipWords(items, subj);
      var kind = subj === 'vocab' ? 'vocabulary entries' : (subj === 'math' ? 'math facts' : 'phonics words');
      var skipped = subj === 'math' ? raw.split(/[\r\n,;]+/).map(function (s) {
        return s.trim();
      }).filter(function (s) { return !!s && !api.parseMathFact(s); }).slice(0, 3) : [];
      var suffix = getVoiceCoverageSuffix(items, subj);
      if (input.length > 24) suffix += ' · first 24 of ' + input.length + ' unique items';
      if (skipped.length) suffix += ' · skipped: ' + skipped.join(', ');
      if (!items.length) suffix += ' · choose a preset or enter at least one valid item';
      wordsCountEl.textContent = '(' + items.length + ' ' + kind + ' ready' + suffix + ')';
      var vocabHelp = document.getElementById('st-vocab-help');
      if (vocabHelp) vocabHelp.hidden = subj !== 'vocab';
      if (paperChoice) {
        var noSounds = subj === 'math' || !items.some(api.hasRecording);
        paperChoice.querySelector('[value="lesson"]').disabled = noSounds;
        if (noSounds && paperChoice.value === 'lesson') paperChoice.value = 'story';
      }
    }

    function checkItems(cfg) {
      var ok = api.lessonItems(cfg.subject, cfg.words).length > 0;
      if (!ok) {
        setStatus('Choose a preset or enter a valid item first. Your previous trail is still available.');
        if (wordsEl) wordsEl.focus();
      }
      return ok;
    }

    function renderPreviewStops(runObj) {
      if (!previewBody || !runObj) return;
      if (exportBtn) exportBtn.disabled = !(trail && trail.getLastResult());
      previewBody.textContent = '';
      var plan = document.createElement('div');
      plan.className = 'st-teaching-plan';
      function step(title, instruction) {
        var row = document.createElement('div'), heading = document.createElement('strong');
        heading.textContent = title;
        row.appendChild(heading);
        row.appendChild(document.createTextNode(instruction));
        plan.appendChild(row);
      }
      var dock = runObj.scenes[1];
      var listeningModel = runObj.scenes[2].trials.find(function (trial) { return trial.listenMatch; });
      var first = runObj.subject === 'phonics' && dock.id === 'crates' && dock.bins ?
        dock.trials[0] : (listeningModel || runObj.scenes[0].trials[0]);
      var model = api.modelForTrial(first, runObj.subject);
      step('Learning goal', runObj.goal);
      step('Model out loud', model.title + (/[.!?]$/.test(model.title) ? ' ' : '. ') + model.text);
      var practice = api.transferFor(runObj);
      if (practice) {
        step('Try together', practice.guided);
        step('Check independently', practice.prompt);
        step('Listen for', practice.explanation);
      }
      if (runObj.visitor) {
        var story = runObj.visitor.id, moment = api.STORY_MOMENTS[story];
        step('Read and retell', 'Open “' + api.storyTitle(story) + '” in Storybooks. On page two, choose Act it out. ' +
          moment.predict + ' After the change, invite the reader to finish “' + moment.say + '”');
      }
      var soundBooks = api.soundBookIds(soundBookEl && soundBookEl.value);
      if (soundBooks.length) {
        step('Story time', 'Open Sound stories and choose Story time for a first reading. In Class view, pause before the new word and ask what might change. Hide the picture for a second reading. Let the reader choose an ending and tell it back.');
        var focus = soundBooks.length === 1 ? api.SOUND_STORIES[soundBooks[0]] : null;
        var model = focus ? api.soundExample(soundBooks[0]) : null;
        step('Change one sound', (focus ? 'Open “' + focus.title + '”. ' + focus.lesson + ' Model ' + model.pair.from + ' to ' + model.pair.to + '. ' + model.script :
          'Choose a sound story. Use Try an example on the first page to model the same kind of change with a different pair.') +
          ' Ask which sound changed and which sounds stayed in order. Reread the story, ask for the words that explain what happened, then try the new pair. Open Practice notes for a grown-up to see which steps needed help.');
      }
      previewBody.appendChild(plan);
      if (typeof api.inspectRunScaffolds === 'function') {
        var d = api.inspectRunScaffolds(runObj, window);
        var diagEl = document.createElement('p');
        diagEl.className = 'hint';
        diagEl.setAttribute('data-st-diag', '1');
        if (runObj.subject === 'math') {
          var lineNote = d.mathLineCount ? (' (' + d.mathLineCount + ' open number line' + (d.mathLineCount === 1 ? '' : 's') + ')') : '';
          var frameNote = d.mathFrameCount ? (' · ' + d.mathFrameCount + ' frame/array/tray model' + (d.mathFrameCount === 1 ? '' : 's')) : '';
          var stratNote = d.mathStrategyOnlyCount ? (' · ' + d.mathStrategyOnlyCount + ' larger fact' + (d.mathStrategyOnlyCount === 1 ? ' uses' : 's use') + ' strategy + worked example only') : '';
          diagEl.textContent = d.pictureCount + '/' + d.totalWords + ' facts have interactive ten-frames, open number lines, arrays or equal-group trays' + lineNote + frameNote + stratNote + '. All facts include a strategy and a worked example.';
        } else {
          var supports = [d.voiceCount + '/' + d.totalWords + ' words with audio'];
          var countSupport = function (n, one, many) {
            if (n) supports.push(n + ' ' + (n === 1 ? one : many));
          };
          if (runObj.subject === 'vocab') {
            countSupport(d.vocabDefCount, 'recorded meaning', 'recorded meanings');
            countSupport(d.vocabFollowCount, 'word-by-word meaning', 'word-by-word meanings');
            countSupport(d.morphCount, 'word-parts audio clip', 'word-parts audio clips');
          } else {
            countSupport(d.syllableCount, 'word with syllable scoops', 'words with syllable scoops');
            countSupport(d.readBackCount, 'follow-along line', 'follow-along lines');
            countSupport(d.sentenceCount, 'recorded context sentence', 'recorded context sentences');
          }
          diagEl.textContent = supports.join(' · ') + '.' + (d.spellingCount ? ' Add a definition for ' + d.spellingCount + (d.spellingCount === 1 ? ' spelling-only item.' : ' spelling-only items.') : '');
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
          var mask = tr.contextLine ? tr.contextLine + ' · ' : tr.masked && tr.prompt.indexOf(tr.masked) === -1 ? tr.masked + ' · ' : '';
          li.appendChild(document.createTextNode(mask + tr.prompt));
          var previewTag = '';
          if (runObj.subject === 'phonics' && typeof api.detectPhonicsPattern === 'function') {
            previewTag = api.detectPhonicsPattern(tr.word);
            if (previewTag === 'Multisyllabic' && typeof api.getWordSyllables === 'function') {
              var pSyl = api.getWordSyllables(tr.word);
              if (pSyl && pSyl.length >= 2) previewTag = 'Multisyllabic (' + pSyl.join(' \u00b7 ') + ')';
            }
          } else if (runObj.subject === 'math' && typeof api.buildMathStrategyTip === 'function') {
            previewTag = api.buildMathStrategyTip(tr.word, 'solved');
          } else if (runObj.subject === 'vocab' && tr.standardMeaning !== false && typeof api.getMorphParts === 'function') {
            var pParts = api.getMorphParts(tr.word);
            if (pParts && pParts.length) previewTag = 'Parts: ' + pParts.join(' + ');
          }
          if (previewTag) {
            var tagEl = document.createElement('span');
            tagEl.className = 'hint';
            tagEl.setAttribute('data-st-preview-tag', '1');
            tagEl.textContent = previewTag;
            li.appendChild(tagEl);
          }
          var choices = document.createElement('div');
          choices.className = 'st-preview-choices';
          tr.choices.forEach(function (value) {
            var bin = (scene.bins || []).find(function (b) { return b.id === value; });
            var correct = value === tr.target;
            var label = document.createElement(correct ? 'strong' : 'span');
            label.textContent = (correct ? '✓ ' : '') + (bin ? bin.label : value);
            if (correct) label.setAttribute('aria-label', 'Answer · ' + label.textContent.slice(2));
            choices.appendChild(label);
          });
          li.appendChild(choices);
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
    var defaults = startSubject === 'math' ? PRESETS.make10 : (startSubject === 'vocab' ? PRESETS.scienceVocab : PRESETS.digraphs);
    var startTitle = (hashCfg && hashCfg.title) ? hashCfg.title.slice(0, 64) : (hashCfg && hashCfg.words ? 'My practice trail' : defaults.title);
    var startSeed = (hashCfg && hashCfg.seed) ? hashCfg.seed.slice(0, 40) : defaults.seed;
    var startLearner = (hashCfg && hashCfg.learner) ? hashCfg.learner.slice(0, 40) : 'Explorer';
    var homePackMap = api.HOME_ENCOURAGEMENT || Object.create(null);
    var startHomeLang = (hashCfg && hashCfg.homelang && Object.prototype.hasOwnProperty.call(homePackMap, hashCfg.homelang)) ? hashCfg.homelang : '';
    var startListening = hashCfg && api.listeningTask(hashCfg.listening) ? hashCfg.listening : '';
    if (listeningEl) listeningEl.value = startListening;
    var startSoundBook = api.soundBookChoice(hashCfg && hashCfg.soundbook);
    if (soundBookEl) soundBookEl.value = startSoundBook;
    var startStory = api.storyChoice(hashCfg && hashCfg.story);
    if (storyEl) storyEl.value = startStory;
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
        listening: startListening,
        story: startStory,
        soundBook: startSoundBook,
        stop1: startRouteSpec ? startRouteSpec.stop1 : '',
        stop2: startRouteSpec ? startRouteSpec.stop2 : ''
      },
      onExportResult: exportResult,
      onListeningChange: function (id) {
        if (listeningEl) listeningEl.value = id;
        var task = api.listeningTask(id);
        setStatus(task ? 'Added “' + task.title + '” to the next student file.' : 'Removed the extra listening activity.');
      },
      onSoundList: function (words) {
        cancelClipRequest();
        subjectEl.value = 'phonics';
        wordsEl.value = words.join(', ');
        titleEl.value = 'Sound bank · ' + words.slice(0, 3).join(', ');
        markStarter();
        applyForm();
        var go = mount.querySelector('[data-st-action="start-trail"]');
        if (go) go.focus();
      },
      onRunComplete: function () {
        if (exportBtn) exportBtn.disabled = false;
        if (trail && typeof trail.getCurrentRun === 'function') renderPreviewStops(trail.getCurrentRun());
        updateWordCount();
        setStatus('Errand complete! Place your new piece in its room. You can save the results as a JSON file.');
      },
      onNextDay: function (ready, finished) {
        // A teacher may be editing a different list while the pupil finishes.
        if (subjectEl.value === finished.subject && wordsEl.value === finished.words &&
            seedEl.value.trim() === finished.seed && titleEl.value.trim() === finished.title) {
          seedEl.value = ready.seedRaw;
          if (routeEl.value) routeEl.value = ready.route.slice(0, 2).join('-');
        }
        renderPreviewStops(ready);
        setStatus('Keepsake placed. The plan shows the next trail. Choose Save results to download the lesson just completed.');
      }
    });
    if (trail && typeof trail.getCurrentRun === 'function') renderPreviewStops(trail.getCurrentRun());
    updateWordCount();

    if (hashStrNow === '#import-draft' && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.takeDraft === 'function') {
      scrubSensitiveHash();
      window.AlloPacketHandoff.takeDraft().then(function (draft) {
        if (!draft || draft.kind !== 'story_trail') return;
        var dSubj = (draft.subject === 'math' || draft.subject === 'vocab') ? draft.subject : 'phonics';
        var dWords = Array.isArray(draft.words) ? draft.words.map(function (row) {
          if (dSubj !== 'vocab' || !row || typeof row !== 'object') return String(row || '');
          return [row.word, row.def, row.blank].join(' | ');
        }).join(dSubj === 'vocab' ? '\n' : ', ') : String(draft.words || '');
        var dTitle = String(draft.title || 'Story Trail Errand').slice(0, 64);
        if (subjectEl) subjectEl.value = dSubj;
        if (wordsEl && dWords) wordsEl.value = dWords;
        if (titleEl) titleEl.value = dTitle;
        if (seedEl && draft.seed) seedEl.value = String(draft.seed).slice(0, 40);
        imported = api.lessonMedia({ subject: dSubj, words: dWords, pictures: draft.pictures, audioClips: draft.audioClips });
        imported.subject = dSubj;
        var pics = imported.pictures, auds = imported.audioClips;
        var updatedRun = trail.updateConfig(readConfigFromForm());
        markStarter();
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
      var cfg = {
        subject: subj,
        words: wordsEl ? wordsEl.value : PRESETS.digraphs.words,
        seed: seedEl && seedEl.value.trim() ? seedEl.value.trim() : 'wordwright-1',
        learner: learnerEl && learnerEl.value.trim() ? learnerEl.value.trim() : 'Explorer',
        title: titleEl && titleEl.value.trim() ? titleEl.value.trim() : 'Trail Errand',
        homeLang: lang,
        listening: listeningEl ? listeningEl.value : '',
        story: api.storyChoice(storyEl && storyEl.value),
        soundBook: api.soundBookChoice(soundBookEl && soundBookEl.value),
        route: '',
        stop1: rSpec ? rSpec.stop1 : '',
        stop2: rSpec ? rSpec.stop2 : ''
      };
      var data = imported.subject === subj ? imported : {};
      return Object.assign(cfg, api.lessonMedia({ subject: subj, words: cfg.words, pictures: data.pictures, audioClips: data.audioClips }));
    }

    function applyForm() {
      var cfg = readConfigFromForm();
      if (!checkItems(cfg)) return;
      var run = trail.updateConfig(cfg);
      renderPreviewStops(run);
      updateWordCount();
      var extras = [];
      if (cfg.soundBook) extras.push('sound book: ' + (cfg.soundBook === 'all' ? 'all 8' : ((api.SOUND_STORIES && api.SOUND_STORIES[cfg.soundBook] && api.SOUND_STORIES[cfg.soundBook].title) || cfg.soundBook)));
      if (cfg.story && typeof api.storyTitle === 'function') extras.push('story: ' + api.storyTitle(cfg.story));
      if (cfg.listening && typeof api.listeningTask === 'function') {
        var lt = api.listeningTask(cfg.listening);
        if (lt && lt.title) extras.push('listening: ' + lt.title);
      }
      setStatus('Applied "' + run.title + '" (' + run.words.length + ' items, seed ' + run.seedRaw + ', weather: ' + run.weather.label + (extras.length ? (' · ' + extras.join(' · ')) : '') + ').');
    }

    var starterSearch = document.getElementById('st-find-preset');
    var allStarters = document.getElementById('st-show-all');
    function filterStarters() {
      function normalize(str) { return str.toLowerCase().replace(/[-–—/(),|.\n]+/g,' ').trim(); }
      var query = normalize(starterSearch.value).split(/\s+/).filter(Boolean);
      var shown = 0;
      Array.prototype.forEach.call(document.querySelectorAll('.st-preset-group'), function (group) {
        var count = 0;
        Array.prototype.forEach.call(group.querySelectorAll('[data-st-preset]'), function (button) {
          var p = PRESETS[button.getAttribute('data-st-preset')];
          var haystack = normalize([group.getAttribute('aria-label'),button.textContent,p.title,p.subject,p.words].join(' '));
          button.hidden = !query.every(function (part) {
            return part.length === 1 ? (' ' + haystack + ' ').indexOf(' ' + part + ' ') >= 0 : haystack.indexOf(part) >= 0;
          });
          if (!button.hidden) count += 1;
        });
        group.hidden = !count;
        shown += count;
      });
      document.getElementById('st-found').textContent = shown ? shown + (shown === 1 ? ' starter' : ' starters') : 'No match. Try another word or use the list below.';
      allStarters.disabled = !starterSearch.value;
    }
    if (starterSearch && allStarters) {
      starterSearch.addEventListener('input', filterStarters);
      allStarters.addEventListener('click', function () { starterSearch.value = ''; filterStarters(); starterSearch.focus(); });
      filterStarters();
    }

    function markStarter() {
      Array.prototype.forEach.call(document.querySelectorAll('[data-st-preset]'), function (button) {
        var preset = PRESETS[button.getAttribute('data-st-preset')];
        button.setAttribute('aria-pressed', String(!!preset && preset.subject === subjectEl.value && preset.words === wordsEl.value));
      });
    }
    markStarter();
    Array.prototype.forEach.call(document.querySelectorAll('[data-st-preset]'), function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-st-preset');
        var p = PRESETS[key];
        if (!p) return;
        cancelClipRequest();
        imported = { subject: '', pictures: {}, audioClips: {} };
        if (subjectEl) subjectEl.value = p.subject;
        if (wordsEl) wordsEl.value = p.words;
        if (seedEl) seedEl.value = p.seed;
        if (titleEl) titleEl.value = p.title;
        if (p.soundBook && soundBookEl) soundBookEl.value = p.soundBook;
        markStarter();
        applyForm();
      });
    });

    var applyBtn = document.getElementById('st-apply-config');
    if (applyBtn) applyBtn.addEventListener('click', applyForm);
    if (homeLangEl) homeLangEl.addEventListener('change', applyForm);
    if (listeningEl) listeningEl.addEventListener('change', applyForm);
    if (storyEl) storyEl.addEventListener('change', applyForm);
    if (soundBookEl) soundBookEl.addEventListener('change', applyForm);
    if (routeEl) routeEl.addEventListener('change', applyForm);
    if (wordsEl) wordsEl.addEventListener('input', function () { cancelClipRequest(); updateWordCount(); markStarter(); });
    if (subjectEl) subjectEl.addEventListener('change', function () { cancelClipRequest(); updateWordCount(); markStarter(); });
    if (typeof window.addEventListener === 'function') window.addEventListener('st:voices-loaded', function () {
      updateWordCount();
      if (trail && typeof trail.getCurrentRun === 'function') renderPreviewStops(trail.getCurrentRun());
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
        if (!checkItems(cfg)) return;
        var base = window.location ? window.location.href.split(/[?#]/)[0] : 'packets-story-trail.html';
        var parts = [
          'subject=' + encodeURIComponent(cfg.subject),
          'title=' + encodeURIComponent(cfg.title),
          'seed=' + encodeURIComponent(cfg.seed),
          'words=' + encodeURIComponent(cfg.words)
        ];
        if (cfg.homeLang) parts.push('homelang=' + encodeURIComponent(cfg.homeLang));
        if (cfg.listening) parts.push('listening=' + encodeURIComponent(cfg.listening));
        if (cfg.story) parts.push('story=' + encodeURIComponent(cfg.story));
        if (cfg.soundBook) parts.push('soundbook=' + encodeURIComponent(cfg.soundBook));
        var route = api.createStoryRun(Object.assign({}, cfg, { previousRoute: trail.getCottageState().lastRoute })).route;
        parts.push('route=' + route.slice(0, 2).join('-'));
        // Explicitly omit learner code name for classroom privacy.
        var url = base + '#' + parts.join('&');
        copyLinkBtn.setAttribute('data-st-last-link', url);
        var ok = copyTextOffline(url);
        var note = (Object.keys(cfg.pictures).length || Object.keys(cfg.audioClips).length) ?
          ' To include your pictures or recordings, download the one-file student trail.' : '';
        setStatus((ok ? 'Copied station link without the student code name.' : ('Station link ready: ' + url)) + note);
      });
    }

    if (exportBtn) exportBtn.addEventListener('click', function () { exportResult(trail.getLastResult()); });

    if (studentHtmlBtn) {
      studentHtmlBtn.addEventListener('click', function () {
        if (typeof api.buildStandaloneStoryTrailHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'trail';
        var name = 'Packets-story-trail-' + slug + '-' + todayIso() + '.html';
        cfg.previousRoute = trail.getCottageState().lastRoute;
        var exportNow = function () {
          var html = api.buildStandaloneStoryTrailHtml(cfg);
          var hasVoices = html.indexOf('window.AlloPacketStoryTrailVoices=') >= 0;
          var ok = downloadText(name, html, 'text/html;charset=utf-8');
          setStatus(ok
            ? ('Saved standalone offline student file ' + name + (hasVoices ? ' (with embedded Kokoro voices and narration).' : '.'))
            : 'Download unavailable in this browser.');
        };
        var need = api.lessonRecordings(cfg);
        if (!api.voiceClipsReady(window, need.words, need.sections)) {
          studentHtmlBtn.disabled = true;
          setStatus('Gathering the recordings for this lesson…');
          function finish(bank) {
            studentHtmlBtn.disabled = false;
            if (bank && api.voiceClipsReady(window, need.words, need.sections)) exportNow();
            else setStatus('A local recording file could not load. Retry the download when all the Story Trail files are available.');
          }
          api.ensureKokoroVoices(document, window, need.words, need.sections).then(finish, function () { finish(null); });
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

    if (paperBtn && paperChoice) {
      paperBtn.addEventListener('click', function () {
        var kind = paperChoice.value;
        var cfg = readConfigFromForm();
        if ((kind === 'lesson' || kind === 'story') && !checkItems(cfg)) return;
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({},cfg,{unlockedIds:state.unlockedIds, previousRoute:state.lastRoute}));
        var words = kind === 'lesson' ? current.words : null;
        var cards = kind === 'sounds' || kind === 'lesson';
        var pencil = kind.indexOf('pencil-')===0 && api.soundBookChoice(kind.slice(7));
        var file = pencil ? api.buildSoundStoriesHtml(pencil,document) :
          cards ? api.buildSoundCardsHtml(document,words) : api.buildStoryReaderHtml(current,state,document,kind === 'stories');
        if (!file) {
          setStatus('No sound cards match these words. Choose the full deck or enter a recorded word.');
          return;
        }
        var name = 'Packets-' + (pencil ? 'sound-stories-' + pencil : cards ? 'sound-cards' : 'read-and-retell') + '-' + todayIso() + '.html';
        var ok = downloadText(name,file,'text/html;charset=utf-8');
        setStatus(ok ? 'Saved ' + name + '. Open it in your browser to print.' : 'Download unavailable in this browser.');
      });
    }

    if (worksheetBtn) {
      worksheetBtn.addEventListener('click', function () {
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var name = 'Packets-trail-worksheet-' + todayIso() + '.html';
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({}, cfg, { unlockedIds: state.unlockedIds, previousRoute: state.lastRoute }));
        var ok = downloadText(name, api.buildTrailWorksheetHtml(current, state, document), 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable trail map & cards ' + name + '.') : 'Download unavailable in this browser.');
      });
    }

    if (prepBtn) {
      prepBtn.addEventListener('click', function () {
        if (typeof api.buildTeacherPrepHtml !== 'function') return;
        var cfg = readConfigFromForm();
        if (!checkItems(cfg)) return;
        var state = trail.getCottageState();
        var current = api.createStoryRun(Object.assign({}, cfg, { unlockedIds: state.unlockedIds, previousRoute: state.lastRoute }));
        var diagNode = previewBody && previewBody.querySelector('[data-st-diag="1"]');
        var slug = String(cfg.title || 'trail').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'trail';
        var name = 'Packets-teacher-prep-' + slug + '-' + todayIso() + '.html';
        var html = api.buildTeacherPrepHtml(current, { soundBook: soundBookEl && soundBookEl.value, diagText: diagNode ? diagNode.textContent : '' });
        var ok = downloadText(name, html, 'text/html;charset=utf-8');
        setStatus(ok ? ('Saved printable prep sheet ' + name + '.') : 'Download unavailable in this browser.');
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
            renderPreviewStops(trail.getCurrentRun());
            var memCount = res.cottage.memories ? Object.keys(res.cottage.memories).length : 0;
            var dimCount = Array.isArray(res.cottage.dimmedIds) ? res.cottage.dimmedIds.length : 0;
            var extras = [];
            if (memCount) extras.push(memCount + ' saved memor' + (memCount === 1 ? 'y' : 'ies'));
            if (dimCount) extras.push(dimCount + ' dimmed light' + (dimCount === 1 ? '' : 's'));
            setStatus('Restored cottage backup (Day ' + res.cottage.day + ', ' + Object.keys(res.cottage.placed || {}).length + ' placed piece(s)' + (extras.length ? (', ' + extras.join(', ')) : '') + ').');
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
        renderPreviewStops(trail.getCurrentRun());
        setStatus('Reset cottage furniture to Day 1.');
      });
    }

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
      if (typeof parsed.listening === 'string' && listeningEl) {
        listeningEl.value = api.listeningTask(parsed.listening) ? parsed.listening : '';
      }
      if (typeof parsed.soundbook === 'string' && soundBookEl) {
        soundBookEl.value = api.soundBookChoice(parsed.soundbook);
      }
      if (typeof parsed.story === 'string' && storyEl) {
        storyEl.value = api.storyChoice(parsed.story);
      }
      if (parsed.words || parsed.learner) scrubSensitiveHash();
      markStarter();
      applyForm();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
