// Offline Window Compiler for Guided Reading Pathway (Current Milestone +/- 1).
// Plain UMD script for browser pages (window.AlloPacketPathwayBuilder) and Node (module.exports).
// Produces a single self-contained offline HTML file with zero network requests, zero AI,
// zero accounts, full 3-step adaptive branching, anti-frustration teacher flag, UDL display
// controls, and standard alloflow-packet-result/1 CSV + schemaVersion 3 JSON export.
(function (root) {
  'use strict';

  var VERSION = 'alloflow-pathway-window-builder/1';

  function getBank() {
    if (root && root.AlloReadingPathwayBank) return root.AlloReadingPathwayBank;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_bank.js'); } catch (_) {}
    }
    return null;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeJsonForScript(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function cleanCode(value) {
    var s = String(value == null ? '' : value).replace(/[^\w .-]+/g, ' ').replace(/\s+/g, ' ').trim();
    return (s || 'Reader1').slice(0, 40);
  }

  function computeWindowSteps(currentStep, radius, maxStep) {
    var maxS = maxStep || (getPowerUp() ? 16 : 10);
    var r = Math.max(0, Math.min(2, Math.round(Number(radius == null ? 1 : radius) || 0)));
    var cur = Math.max(1, Math.min(maxS, Math.round(Number(currentStep) || 1)));
    var lo = Math.max(1, cur - r);
    var hi = Math.min(maxS, cur + r);
    if (hi - lo < r * 2) {
      if (lo === 1) hi = Math.min(maxS, 1 + r * 2);
      else if (hi === maxS) lo = Math.max(1, maxS - r * 2);
    }
    var out = [];
    for (var s = lo; s <= hi; s += 1) out.push(s);
    return out;
  }

  function getPowerUp() {
    if (root && root.AlloReadingPathwayPowerUp) return root.AlloReadingPathwayPowerUp;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_powerup.js'); } catch (_) {}
    }
    return null;
  }

  function getDeepBanks() {
    if (root && root.AlloReadingPathwayDeepBanks) return root.AlloReadingPathwayDeepBanks;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_deep_banks.js'); } catch (_) {}
    }
    return null;
  }

  function getGenerators() {
    if (root && root.AlloReadingPathwayGenerators) return root.AlloReadingPathwayGenerators;
    if (typeof require === 'function') {
      try { return require('./packets_pathway_generators.js'); } catch (_) {}
    }
    return null;
  }

  function bookWord(token) {
    return String(token || '').replace(/[^a-zA-Z'-]/g, '').toLowerCase();
  }

  // A download is a snapshot of this learner's steps only. Never include a
  // whole four-book recording group, unrelated words or an external media URL.
  function collectReadingActivities(steps, opts) {
    var library = root && root.AlloReadingPathwayMiniBooks;
    var expanded = root && root.AlloReadingPathwayExpandedModes;
    if (typeof require === 'function') {
      if (!library) { try { library = require('./packets_pathway_minibooks.js'); } catch (_) {} }
      if (!expanded) { try { expanded = require('./packets_pathway_expanded_modes.js'); } catch (_) {} }
    }
    var books = {}, pictures = {}, illustrations = {}, words = Object.create(null);
    var pictureAudio = { words: {}, lines: {}, sounds: {} };
    var requireAudio = !!opts.requireActivityAudio;
    function recording(uri) {
      if (typeof uri === 'string' && /^data:audio\/mpeg;base64,[a-zA-Z0-9+/]+=*$/.test(uri)) return uri;
      if (requireAudio) throw new Error('Reading activity audio is incomplete.');
      return '';
    }
    function pictureClip(group, key) {
      if (!key || pictureAudio[group][key]) return;
      var bank = opts.pictureAudio && opts.pictureAudio[group];
      var uri = recording(bank && bank[key]);
      if (uri) pictureAudio[group][key] = uri;
    }
    steps.forEach(function (step) {
      var book = library && library.getMiniBook(step);
      if (requireAudio && (!book || (step <= 2 && !expanded))) throw new Error('Reading activities are incomplete.');
      if (book) {
        var range = 1 + 4 * Math.floor((step - 1) / 4);
        var group = opts.bookAudio && opts.bookAudio[range];
        var takes = group && group.books && group.books[step];
        books[step] = { title: book.title, focus: book.patternFocus, pages: book.pages.map(function (page, index) {
          var item = { text: page.text, scene: page.scene, focusWords: page.focusWords || [] };
          illustrations[page.scene] = library.BOOK_SCENES[page.scene];
          var tokens = page.text.split(/\s+/).filter(Boolean);
          var take = takes && takes[index];
          var valid = take && take.text === page.text && Array.isArray(take.marks) && take.marks.length === tokens.length &&
            take.marks.every(function (t, n) { return Number.isFinite(t) && t >= 0 && (!n || t >= take.marks[n - 1]); });
          var src = recording(valid && take.src);
          if (src) { item.src = src; item.marks = take.marks.slice(); }
          tokens.forEach(function (token) {
            var word = bookWord(token);
            if (!word || words[word]) return;
            var clip = recording(group && group.words && group.words[word]);
            if (clip) words[word] = clip;
          });
          return item;
        }) };
      }
      pictures[step] = expanded ? expanded.PICTURE_SOUND_ITEMS.filter(function (it) { return it.step === step; }) : [];
      pictures[step].forEach(function (it) {
        [it.prompt, it.guidedHint, it.microLesson.checkPrompt].forEach(function (line) { pictureClip('lines', line); });
        pictureClip('sounds', it.phonemeKey);
        it.pictureChoices.concat(it.guidedPictureChoices, it.microLesson.checkChoices).forEach(function (word) {
          illustrations[word] = expanded.PICTURE_SPECS[word];
          pictureClip('words', word);
        });
      });
    });
    return { books: books, bookWords: words, illustrations: illustrations, pictures: pictures, pictureAudio: pictureAudio };
  }

  function buildPayload(options) {
    var opts = options || {};
    var bank = getBank();
    if (!bank) throw new Error('AlloReadingPathwayBank is required.');
    var deep = getDeepBanks();
    var gen = getGenerators();
    var pu = getPowerUp();
    if (!pu && Number(opts.currentStep) > bank.MILESTONES.length) throw new Error('Load the upper reading steps before making this packet.');
    var all = bank.MILESTONES.concat(pu ? pu.POWERUP_MILESTONES : []);
    var steps = computeWindowSteps(opts.currentStep || 1, opts.radius == null ? 1 : opts.radius, all.length);
    var milestones = steps.map(function (s) { return all[s - 1]; });
    var items = [];
    var capstones = [];
    var storyForms = {};
    var checkAudio = {};
    var reading = collectReadingActivities(steps, opts);
    steps.forEach(function (s) {
      var anchors = s <= bank.MILESTONES.length ? bank.getItemsForStep(s) :
        pu.POWERUP_ITEMS.filter(function (it) { return it.step === s; });
      // Start with a listening task in the first two steps. Vary the skill
      // before the next picture so a step cannot finish on picture matches alone.
      var pictures = reading.pictures[s];
      for (var i = 0; i < Math.max(pictures.length, anchors.length); ++i) {
        if (pictures[i]) items.push(pictures[i]);
        if (anchors[i]) items.push(anchors[i]);
      }
      if (deep) {
        if (deep.getReadingPairs) items = items.concat(deep.getReadingPairs(s));
        (deep.FLUENCY_ITEMS || []).filter(function (it) { return it.step === s; }).slice(0, 4).forEach(function (it) { items.push(it); });
        (deep.VOCAB_ITEMS || []).filter(function (it) { return it.step === s; }).slice(0, 4).forEach(function (it) { items.push(it); });
      }
      if (gen && typeof gen.getCapstonesForStep === 'function') {
        var forms = gen.getCapstonesForStep(s).filter(function (cap) { return cap.step === s; });
        if (!forms.length) return;
        capstones.push(forms[0]);
        storyForms[s] = forms;
        var source = opts.checkAudio && opts.checkAudio[s];
        if (!source) return;
        var clips = {};
        var complete = true;
        function include(line) {
          var takes = source[line];
          if (!Array.isArray(takes) || !takes.length || !takes.every(function (v) {
            return typeof v === 'string' && /^data:audio\/mpeg;base64,[a-zA-Z0-9+/]+=*$/.test(v);
          })) complete = false;
          else clips[line] = takes.slice();
        }
        forms.forEach(function (cap) {
          cap.sentences.forEach(include);
          cap.questions.forEach(function (q) {
            include(q.prompt);
            (q.choices || []).forEach(include);
          });
        });
        if (complete) checkAudio[s] = clips;
      }
    });
    return {
      format: 'alloflow-pathway-window/1',
      learnerCode: cleanCode(opts.learnerCode),
      startStep: Math.max(steps[0], Math.min(steps[steps.length - 1], Math.round(Number(opts.currentStep) || steps[0]))),
      windowSteps: steps,
      skin: opts.skin === 'cards' ? 'cards' : 'cottage',
      zenMode: Boolean(opts.zenMode),
      untimedMode: Boolean(opts.untimedMode),
      milestones: milestones,
      strands: bank.STRANDS,
      items: items.map(bank.preparePracticeItem),
      capstones: capstones,
      storyForms: storyForms,
      checkAudio: checkAudio,
      books: reading.books,
      bookWords: reading.bookWords,
      illustrations: reading.illustrations,
      pictureAudio: reading.pictureAudio,
      maxMicroLessonCycles: 2,
      disclaimer: 'Informal reading practice file — not a standardized test or school grade. Works completely offline with no account.',
    };
  }

  // Shared between the live pathway and standalone files. Keep this
  // function self-contained so the same controls work without a network.
  function storyPanel(host, cap, index, options) {
    var doc = host.ownerDocument;
    var q = cap.questions[index];
    var evidence = q.kind === 'evidence_click';
    var wrap = add(host, 'div', 'pw-story-panel');
    wrap.setAttribute('data-capstone-step', cap.step);
    wrap.setAttribute('data-story-form', cap.form);
    var tools = add(wrap, 'div', 'pw-audio-row pw-bar');
    var story = control('Listen to story', 'prompt', function () { read(passageParts, 'story'); });
    control('Hear question', 'question', function () { read([question], 'question'); });
    if (!evidence) control('Hear choices', 'choices', function () { read(answerParts, 'choices'); });
    var pause = control('Pause', 'pause', toggle);
    var stop = control('Stop', 'stop', function () { cancel(); story.focus(); });
    pause.hidden = stop.hidden = true;
    var notice = add(wrap, 'div', 'hint pw-meta');
    notice.setAttribute('role', 'status');
    var question = add(wrap, 'h3', 'pw-story-question', q.prompt);
    question.tabIndex = -1;
    var passage = add(wrap, 'div', 'pw-capstone-passage');
    var passageParts = [], answerParts = [];
    if (evidence) {
      passage.classList.add('pw-evidence');
      passage.setAttribute('role', 'group');
      passage.setAttribute('aria-label', 'Choose the sentence that supports your answer');
    }
    cap.sentences.forEach(function (text, n) {
      if (evidence) {
        var button = choice(passage, text, n, 'pw-evidence-sentence');
        button.setAttribute('data-evidence-sentence', n);
        passageParts.push(button);
      } else {
        if (n) passage.appendChild(doc.createTextNode(' '));
        passageParts.push(add(passage, 'span', 'pw-story-line', text));
      }
    });
    if (!evidence) {
      var grid = add(wrap, 'div', 'pw-choices-grid pw-choices');
      q.choices.forEach(function (text, n) {
        answerParts.push(choice(grid, text, n, 'pw-choice-btn'));
      });
    }
    var ticket = 0, selected = false, queue = null, audio = null, current = null;
    function add(to, tag, cls, text) {
      var node = doc.createElement(tag);
      node.className = cls;
      if (text) node.textContent = text;
      to.appendChild(node);
      return node;
    }
    function control(label, id, fn) {
      var button = add(tools, 'button', 'pw-btn pw-btn-quiet pw-btn-listen', label);
      button.type = 'button';
      button.setAttribute('data-pw-listen', id);
      button.addEventListener('click', fn);
      return button;
    }
    function choice(to, text, n, cls) {
      var button = add(to, 'button', cls + ' pw-choice', text);
      button.type = 'button';
      button.setAttribute('data-pw-choice', n);
      button.setAttribute('aria-keyshortcuts', String(n + 1));
      button.addEventListener('click', function () {
        if (selected || !wrap.isConnected) return;
        selected = true;
        cancel();
        options.answer(n);
      });
      return button;
    }

    function cancel(message) {
      ticket++;
      if (audio) {
        audio.onended = audio.onerror = null;
        try { audio.pause(); } catch (_) {}
        audio = null;
      }
      if (queue) options.stopSpeech();
      if (current) current.classList.remove('is-speaking');
      current = queue = null;
      pause.hidden = stop.hidden = true;
      pause.textContent = 'Pause';
      notice.textContent = message || '';
    }
    function toggle() {
      if (!queue || !current) return;
      queue.paused = !queue.paused;
      pause.textContent = queue.paused ? 'Resume' : 'Pause';
      if (queue.paused) {
        if (audio) audio.pause();
        else options.stopSpeech();
        notice.textContent = 'Paused.';
      } else if (audio) startAudio(audio);
      else next();
    }
    function read(parts, kind) {
      if (selected || !wrap.isConnected) return;
      options.before();
      cancel();
      var id = ticket;
      options.listen(kind);
      queue = { list: parts, kind: kind, n: 0, part: 0, paused: false };
      stop.hidden = false;
      notice.textContent = 'Loading audio…';
      function start(bank) {
        if (id !== ticket || !wrap.isConnected) return;
        queue.bank = bank || {};
        next();
      }
      Promise.resolve().then(options.load).then(start, function () { start(null); });
    }
    function status() {
      var count = queue.list.length;
      var kind = queue.kind === 'choices' ? 'Choice' : 'Sentence';
      notice.textContent = count > 1 ? kind + ' ' + (queue.n + 1) + ' of ' + count : 'Reading the question.';
    }
    function advance(id, wholeLine) {
      if (id !== ticket || !queue || queue.paused) return;
      audio = null;
      if (!wholeLine && ++queue.part < queue.clips.length) { next(); return; }
      current.classList.remove('is-speaking');
      queue.part = 0;
      queue.n++;
      next();
    }
    function device() {
      var id = ++ticket;
      function failed() {
        if (id === ticket) cancel('Audio is unavailable. Read along or ask someone to read with you.');
      }
      if (!options.speak(current.textContent, function () { advance(id, true); }, failed)) failed();
    }
    function startAudio(clip) {
      var id = ++ticket;
      status();
      function failed() {
        if (id !== ticket || audio !== clip || queue.paused) return;
        clip.onended = clip.onerror = null;
        audio = null;
        device();
      }
      clip.onerror = failed;
      clip.onended = function () { advance(id, false); };
      try {
        var result = clip.play();
        if (result && result.catch) result.catch(failed);
      } catch (_) { failed(); }
    }
    function next() {
      if (!queue || !wrap.isConnected) { cancel(); return; }
      current = queue.list[queue.n];
      if (!current) { cancel('Finished reading.'); return; }
      current.classList.add('is-speaking');
      pause.hidden = false;
      status();
      // The displayed line is the key, so older wording can never play.
      var clips = queue.bank[current.textContent];
      queue.clips = Array.isArray(clips) ? clips : [];
      var src = queue.clips[queue.part];
      if (typeof src === 'string' && /^data:audio\/mpeg;base64,/.test(src)) {
        try {
          audio = new doc.defaultView.Audio(src);
          audio.playbackRate = options.rate || 1;
          startAudio(audio);
          return;
        } catch (_) { audio = null; }
      }
      device();
    }
    return { stop: cancel, listen: function () { story.click(); }, heading: question };
  }

  // This function also runs in the generated file. All media is passed as
  // data or read by an installed local voice. A replay is never a response.
  function illustratedReading(data, controls) {
    var doc = controls.document;
    var stopButton = doc.getElementById('pw-stop');
    var status = doc.getElementById('pw-audio-status');
    var pauseButton, playing, timer, current, serial = 0;
    var pageAt = {};
    var listen = null;
    function add(to, tag, cls, text) {
      var n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      to.appendChild(n);
      return n;
    }
    function button(to, name, fn, cls) {
      var b = add(to, 'button', cls || '', name);
      b.type = 'button';
      b.addEventListener('click', function () { if (b.isConnected !== false) fn(); });
      return b;
    }
    function art(to, key, book) {
      var spec = data.illustrations[key];
      if (!spec || !Array.isArray(spec.shapes)) return false;
      var svg = doc.getElementById('pw-vector').content.firstElementChild.cloneNode(false);
      var w = book ? 180 : 64, h = book ? 100 : 64;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      function shape(type, attrs) {
        if (!/^(circle|rect|path|line|ellipse|polygon)$/.test(type)) return;
        var s = doc.createElementNS(svg.namespaceURI, type);
        Object.keys(attrs).forEach(function (a) {
          if (/^(x[12]?|y[12]?|width|height|cx|cy|r|rx|ry|d|points|fill|opacity|stroke|stroke-width|stroke-linecap)$/.test(a) &&
              /^[\w# .,\-]+$/.test(attrs[a])) s.setAttribute(a, String(attrs[a]));
        });
        svg.appendChild(s);
      }
      shape('rect', { width: w, height: h, fill: spec.bg || '#eef4f5', rx: 12 });
      spec.shapes.forEach(function (s) { shape(s[0], s[1] || {}); });
      to.appendChild(svg);
      return true;
    }
    function mark(node) {
      if (node === current) return;
      if (current) current.classList.remove('is-speaking');
      current = node;
      if (node) node.classList.add('is-speaking');
    }
    function release() {
      if (timer != null) clearInterval(timer);
      timer = null;
      mark(null);
      if (playing) {
        playing.onended = playing.onerror = null;
        try { playing.pause(); } catch (_) {}
        playing = null;
      }
      if (pauseButton) { pauseButton.hidden = true; pauseButton.textContent = 'Pause'; }
    }
    function stop() {
      serial++;
      release();
      stopButton.hidden = true;
    }
    function play(parts) {
      controls.stop();
      var id = serial;
      var at = 0;
      stopButton.hidden = false;
      function unavailable() {
        if (id !== serial) return;
        stop();
        status.textContent = 'Audio is unavailable here. Read along or ask someone to read with you.';
      }
      function next() {
        if (id !== serial) return;
        release();
        var part = parts[at++];
        if (!part) { stop(); return; }
        mark(part.node);
        function fallback() {
          if (id !== serial) return;
          release();
          mark(part.node);
          if (!part.text || !controls.speak(part.text, next, unavailable)) unavailable();
        }
        if (!part.src) { fallback(); return; }
        try {
          var audio = playing = new doc.defaultView.Audio(part.src);
          audio.onended = function () { if (audio === playing) next(); };
          function failed() { if (audio === playing) fallback(); }
          audio.onerror = failed;
          if (part.marks && pauseButton) {
            pauseButton.hidden = false;
            function follow() {
              if (id !== serial || audio !== playing) return;
              var pos = audio.currentTime * 1000, word = 0;
              while (word + 1 < part.marks.length && part.marks[word + 1] <= pos) word++;
              mark(part.words[word]);
            }
            follow();
            timer = setInterval(follow, 55);
          }
          var started = audio.play();
          if (started && started.catch) started.catch(function () {
            if (!pauseButton || pauseButton.textContent !== 'Resume') failed();
          });
        } catch (_) { fallback(); }
      }
      next();
    }
    function pause() {
      if (!playing) return;
      if (pauseButton.textContent !== 'Resume') {
        playing.pause();
        pauseButton.textContent = 'Resume';
        return;
      }
      var clip = playing;
      function failed() {
        if (clip === playing) { stop(); status.textContent = 'Choose Listen to page to start again.'; }
      }
      try {
        pauseButton.textContent = 'Pause';
        var resumed = clip.play();
        if (resumed && resumed.catch) resumed.catch(failed);
      } catch (_) { failed(); }
    }
    function showPage(host, step) {
      var book = data.books[step], index = pageAt[step] || 0;
      var page = book.pages[index];
      var box = add(host, 'section', 'pw-reader');
      var heading = add(box, 'h2', '', book.title);
      heading.tabIndex = -1;
      add(box, 'p', 'pw-meta', 'Page ' + (index + 1) + ' of ' + book.pages.length + ' · Read for practice');
      art(box, page.scene, true);
      var words = add(box, 'div', 'pw-book-words');
      var focus = page.focusWords.map(bookWord);
      var buttons = page.text.split(/\s+/).filter(Boolean).map(function (token, i) {
        var key = bookWord(token);
        var b = button(words, token, function () {
          play([{ text: token, src: data.bookWords[key], node: b }]);
        }, focus.indexOf(key) < 0 ? 'pw-book-word' : 'pw-book-word pw-key-word');
        b.setAttribute('data-book-word-idx', String(i));
        b.setAttribute('aria-label', 'Hear ' + token);
        return b;
      });
      var bar = add(box, 'div', 'pw-bar');
      listen = function () { play([{ text: page.text, src: page.src, marks: page.marks, words: buttons }]); };
      button(bar, 'Listen to page', listen, 'pw-primary').id = 'pw-book-read-aloud';
      pauseButton = button(bar, 'Pause', pause);
      pauseButton.id = 'pw-book-pause';
      pauseButton.hidden = true;
      button(bar, 'Previous page', function () {
        pageAt[step] = Math.max(0, index - 1);
        controls.render();
      }).disabled = index === 0;
      var last = index + 1 === book.pages.length;
      button(bar, last ? 'Finish book' : 'Next page', function () {
        pageAt[step] = last ? 0 : index + 1;
        if (last) controls.closeBook();
        else controls.render();
      }).id = 'pw-book-next';
      add(box, 'p', 'pw-hint', 'Tap a word to hear it. Look for the underlined words.');
      add(box, 'p', 'pw-meta', book.focus);
      heading.focus();
    }
    function showPictures(host, it, phase, choose, heard) {
      var guided = phase === 'guided', lesson = phase === 'micro_lesson';
      var audio = data.pictureAudio, check = it.microLesson;
      var labels = lesson ? check.checkChoices : guided ? it.guidedPictureChoices : it.pictureChoices;
      var box = add(host, 'section', 'pw-pictures');
      var prompt = add(box, 'h2', '', lesson ? check.checkPrompt : it.prompt);
      var hint = (guided || lesson) && add(box, 'p', 'pw-cue', it.guidedHint);
      var bar = add(box, 'div', 'pw-bar');
      var grid = add(box, 'div', 'pw-picture-grid');
      var clips = labels.map(function (word, n) {
        var pair = add(grid, 'div', 'pw-picture-pair');
        var b = button(pair, '', function () { choose(n); }, 'pw-choice pw-picture');
        b.setAttribute('data-picture-word', word);
        b.setAttribute('data-pw-choice', String(n));
        b.setAttribute('aria-keyshortcuts', String(n + 1));
        b.setAttribute('aria-label', word);
        if (!art(b, word, false)) b.textContent = word;
        var clip = { src: audio.words[word], text: word, node: b };
        var replay = button(pair, 'Hear', function () { heard(); play([clip]); }, 'pw-replay');
        replay.prepend(doc.getElementById('pw-speaker').content.firstElementChild.cloneNode(true));
        replay.setAttribute('data-replay-picture', word);
        replay.setAttribute('aria-label', 'Hear ' + word);
        return clip;
      });
      listen = function () {
        var lines = [prompt];
        if (guided) lines.push(hint);
        if (lesson) lines.unshift(hint);
        heard();
        play(lines.map(function (node) {
          return { src: audio.lines[node.textContent], text: node.textContent, node: node };
        }).concat(clips));
      };
      button(bar, 'Hear question and pictures', listen, 'pw-primary');
      if (guided && it.phonemeKey && audio.sounds[it.phonemeKey]) {
        button(bar, 'Hear the sound', function () { heard(); play([{ src: audio.sounds[it.phonemeKey] }]); });
      }
    }
    return {
      stop: stop,
      reset: function () { listen = null; pauseButton = null; },
      listen: function () { if (!listen) return false; listen(); return true; },
      page: showPage,
      pictures: showPictures
    };
  }

  function buildRuntimeScript() {
    return [
      '(function(){',
      '"use strict";',
      storyPanel.toString(),
      bookWord.toString(),
      illustratedReading.toString(),
      'var DATA = JSON.parse(document.getElementById("pw-data").textContent);',
      'var state = {',
      '  learner: DATA.learnerCode,',
      '  step: DATA.startStep,',
      '  skin: DATA.skin,',
      '  zenMode: !!DATA.zenMode,',
      '  celebration: null,',
      '  warmUp: null,',
      '  story: null,',
      '  book: false,',
      '  independent: [],',
      '  completedSteps: [],',
      '  doneIds: [],',
      '  pending: {},',
      '  turns: {},',
      '  review: {},',
      '  cycles: {},',
      '  alerts: [],',
      '  history: [],',
      '  sessionId: newId(), saved: false, activeMs: 0, lastActive: Date.now(),',
      '  activeItem: null,',
      '  branch: null,',
      '  feedback: "",',
      '  startedAt: new Date().toISOString().slice(0, 19)',
      '};',
      'function newId(){ return "pw-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2); }',
      'function $(id){ return document.getElementById(id); }',
      'function rememberAnswer(entry){',
      '  if(state.saved){ state.sessionId=newId(); state.saved=false; state.history=[]; state.activeMs=0; state.startedAt=new Date(state.lastActive).toISOString().slice(0,19); }',
      '  var now=Date.now(); state.activeMs+=Math.min(60000,Math.max(0,now-state.lastActive)); state.lastActive=now;',
      '  state.returnStep=state.step; state.history.push(entry); $("pw-save-status").textContent="";',
      '}',
      'document.addEventListener("visibilitychange",function(){ state.lastActive=Date.now(); });',
      'function el(tag, cls, text){ var n = document.createElement(tag); if(cls) n.className = cls; if(text != null) n.textContent = String(text); return n; }',
      'function clear(node){ while(node && node.firstChild) node.removeChild(node.firstChild); }',
      'function stepItems(s){ return DATA.items.filter(function(it){ return it.step === s; }); }',
      'function milestoneInfo(s){ for(var i=0;i<DATA.milestones.length;i++){ if(DATA.milestones[i].step===s) return DATA.milestones[i]; } return DATA.milestones[0]; }',
      'function isFlagged(it){ var key="step"+it.step+":"+it.skillCode; return state.alerts.some(function(a){ return a.id===key; }); }',
      'function pickNext(excludeId, avoidStrand){',
      '  var list = stepItems(state.step);',
      '  var open = list.filter(function(it){ return it.id!==excludeId && state.doneIds.indexOf(it.id)<0 && !isFlagged(it); });',
      '  var reviews = list.filter(function(it){ return state.review[it.id] && !isFlagged(it); });',
      '  reviews.sort(function(a,b){ return state.review[a.id]-state.review[b.id]; });',
      '  if(reviews.length && state.review[reviews[0].id] <= (state.turns[state.step] || 0)) return reviews[0];',
      '  if(avoidStrand){ var sib = open.filter(function(it){ return it.strand!==avoidStrand; }); if(sib.length) return sib[0]; }',
      '  return open[0] || reviews[0] || null;',
      '}',
      'function startItem(it){',
      '  var pending=state.pending[state.step];',
      '  state.activeItem = pending ? pending.item : it;',
      '  state.branch = pending ? pending.branch : it ? { phase:"standard", helpLevel:0, stepsSeen:1, responses:[], phases:[], practice:state.doneIds.indexOf(it.id)>=0 } : null;',
      '  if(state.activeItem) state.pending[state.step]={item:state.activeItem,branch:state.branch};',
      '  render();',
      '}',
      'function focusQuestion(){',
      '  var node=$("pw-stage").querySelector(".pw-celebration button") || $("pw-stage").querySelector("h2");',
      '  if(!node) return;',
      '  if(node.tagName==="H2") node.tabIndex=-1;',
      '  node.focus();',
      '}',
      'function handleChoice(idx, expected, phase){',
      '  var it=state.activeItem, br=state.branch;',
      '  if(!it || !br || br!==expected || br.phase!==phase || state.book || state.story || state.warmUp || state.celebration) return;',
      '  answerPractice(it,br,idx);',
      '  focusQuestion();',
      '}',
      'function answerPractice(it,br,idx){',
      '  var options = br.phase==="micro_lesson" ? it.microLesson.checkChoices : (br.phase==="guided" ? it.guidedChoices : it.choices);',
      '  if(!options || typeof options[idx]!=="string") return;',
      '  br.responses.push(options[idx].replace(/\\s*\\|\\s*/g, " / ").slice(0,200)); br.phases.push(br.phase);',
      '  var key = "step"+it.step+":"+it.skillCode;',
      '  if(br.phase === "standard"){',
      '    if(idx === it.answer){',
      '      finishItem(it, true, "standard", 0, 1, "", "Nice work — right on the first try.");',
      '    } else {',
      '      br.phase = "guided"; br.helpLevel = 1; br.stepsSeen = 2;',
      '      state.feedback = "Let us narrow it down to two choices with a quick visual clue.";',
      '      render();',
      '    }',
      '    return;',
      '  }',
      '  if(br.phase === "guided"){',
      '    if(idx === it.guidedAnswer){',
      '      finishItem(it, true, "guided", 1, 2, "", "Good catch using the clue.");',
      '    } else {',
      '      br.phase = "micro_lesson"; br.helpLevel = 2; br.stepsSeen = 3;',
      '      state.feedback = "Quick 30-second pattern mini-lesson — then try one fresh example.";',
      '      render();',
      '    }',
      '    return;',
      '  }',
      '  if(br.phase === "micro_lesson"){',
      '    if(idx === it.microLesson.checkAnswer){',
      '      finishItem(it, true, "micro_lesson", 2, 3, "", "You applied the rule on the fresh check.");',
      '    } else {',
      '      var cyc = (state.cycles[key] || 0) + 1; state.cycles[key] = cyc;',
      '      if(cyc >= DATA.maxMicroLessonCycles){',
      '        if(!isFlagged(it)) state.alerts.push({ id:key, step:it.step, skillCode:it.skillCode, skillName:it.skillName, word:it.targetWord || it.id });',
      '        finishItem(it, false, "micro_lesson", 2, 3, "needs_teacher", "Good effort — your teacher has a quick 5-minute tip for this pattern. Let us switch to a skill you are ready for now.", true);',
      '      } else {',
      '        finishItem(it, false, "micro_lesson", 2, 3, "", "No worries — we will take a quick breather and try this pattern once more later.", false);',
      '      }',
      '    }',
      '  }',
      '}',
      'function finishItem(it, ok, mode, lvl, seen, teachKind, msg, pivot){',
      '  var review=state.branch.practice;',
      '  delete state.pending[it.step];',
      '  if(!review) state.doneIds.push(it.id);',
      '  var first = !review && !!ok && lvl===0 && seen===1;',
      '  state.turns[it.step]=(state.turns[it.step]||0)+1;',
      '  delete state.review[it.id];',
      '  if((!review && !first || !ok) && !isFlagged(it)) state.review[it.id]=state.turns[it.step]+2;',
      '  if(first && state.independent.indexOf(it.id)<0) state.independent.push(it.id);',
      '  if(ok) state.cycles["step"+it.step+":"+it.skillCode]=0;',
      '  rememberAnswer({itemId:it.id, activity:teachKind==="needs_teacher"?"pathway_needs_teacher":"pathway_step", word:it.targetWord||it.id, target:"step_"+it.step+":"+it.skillCode,',
      '    responses:state.branch.responses.slice(), responsePhases:state.branch.phases.slice(),',
      '    practice:review, scored:!review,',
      '    supports:Object.assign({},state.branch.phases[0]==="guided"?{clue_requested:1}:{},state.branch.listenRequested?{listen_requested:1}:{}),',
      '    done:true, correct:!!ok, firstTry:first, attempts:state.branch.responses.length, helpMode:mode, helpLevel:lvl, stepsSeen:["standard","guided","micro_lesson"].slice(0,seen),',
      '    missedSound:ok?"":("step_"+it.step+":"+it.skillCode), teachKind:teachKind, taughtFrom:it.strand});',
      '  state.feedback = review && ok ? "Practice complete. Your first answer stays in your results." : msg;',
      '  var doneOnStep = stepItems(state.step).filter(function(x){ return state.independent.indexOf(x.id)>=0; }).length;',
      '  if(doneOnStep >= goal(state.step) && state.completedSteps.indexOf(state.step)<0 && !state.alerts.some(function(a){return a.step===state.step;})){',
      '    state.completedSteps.push(state.step);',
      '    var prevMs = milestoneInfo(state.step);',
      '    var idx = DATA.windowSteps.indexOf(state.step);',
      '    if(idx >= 0 && idx + 1 < DATA.windowSteps.length){',
      '      state.step = DATA.windowSteps[idx + 1];',
      '      state.celebration = { title: "Lantern lit for Step " + prevMs.step, body: "You answered "+doneOnStep+" different questions on your own. Step "+state.step+" is ready." };',
      '    } else if(!state.celebration){',
      '      state.celebration = { title: "Step "+state.step+" complete", body: "You reached the last step in this packet. Save your results." };',
      '    }',
      '  }',
      '  startItem(pickNext(it.id, pivot ? it.strand : ""));',
      '}',
      'function goal(step){ return Math.min(stepItems(step).length, step>10?5:8); }',
      'function startWarmUp(){',
      '  $("pw-tools").open=false;',
      '  state.story=null; state.book=false; state.celebration=null;',
      '  if(DATA.untimedMode){ state.feedback = "Automaticity Warm-Up is skipped while Untimed fluency is active."; render(); return; }',
      '  var pool = stepItems(state.step).filter(function(x){ return !x.pictureChoices && Array.isArray(x.choices) && x.choices.length >= 2; }).slice(0, 10);',
      '  if(!pool.length){ state.feedback = "No warm-up cards available on this step."; render(); return; }',
      '  state.warmUp = { cards: pool, idx: 0, right: 0, automatic: 0, shownAt: Date.now(), done: false };',
      '  state.feedback = "Calm pattern warm-up ready. No ticking clock — take a smooth steady pace.";',
      '  render();',
      '}',
      'function answerWarmUp(choiceIdx){',
      '  var wu = state.warmUp; if(!wu || wu.done) return;',
      '  var card = wu.cards[wu.idx]; if(!card) return;',
      '  var ms = Math.max(100, Date.now() - wu.shownAt);',
      '  var ok = choiceIdx === card.answer;',
      '  if(ok){ wu.right += 1; if(ms <= 2600) wu.automatic += 1; }',
      '  rememberAnswer({itemId:card.id, activity:"pathway_warmup", word:card.targetWord||card.id, target:"step_"+card.step+":"+card.skillCode, responses:[card.choices[choiceIdx]], correct:ok, attempts:1, firstTry:false, done:true, practice:true, scored:false});',
      '  wu.idx += 1;',
      '  if(wu.idx >= wu.cards.length){ wu.done = true; } else { wu.shownAt = Date.now(); }',
      '  render();',
      '}',
      'function applyZen(){',
      '  document.body.classList.toggle("is-zen", !!state.zenMode);',
      '  var zb = $("pw-zen"); if(zb){ zb.setAttribute("aria-pressed", state.zenMode ? "true" : "false"); zb.textContent = state.zenMode ? "Teacher tools" : "Focus mode"; }',
      '}',
      'function csvCell(v){ var s=String(v==null?"":v); if(/^[=+@\\t\\r]|^-(?!\\d+(?:\\.\\d+)?$)/.test(s)) s="\'"+s; return /[",\\r\\n]/.test(s) ? \'"\'+s.replace(/"/g,\'""\')+\'"\' : s; }',
      'function buildResultObj(){',
      '  var now = new Date().toISOString().slice(0, 19);',
      '  var graded=state.history.filter(function(a){return !a.practice;});',
      '  var step=state.returnStep || state.step;',
      '  return {kind:"alloflow-take-home-result", schemaVersion:3, player:"alloflow-reading-pathway-window/1", sessionId:state.sessionId,',
      '    packet:{id:"guided-pathway-window-step-"+step, version:"v1", engine:"alloflow-packet/1", mode:"practice", measure:"guided_pathway", pathwayStep:step},',
      '    lessonId:"guided-pathway-window", revision:"v1", lessonTitle:"Guided Reading Pathway Offline Window · Step "+step,',
      '    activityTitles:{pathway_step:"Guided Reading Pathway",pathway_needs_teacher:"Needs 5-Min Teacher Lesson"},',
      '    score:{measure:"guided_pathway",unit:"milestone_1_to_16",value:step,total:graded.length,right:graded.filter(function(a){return a.correct;}).length},',
      '    learner:state.learner,learnerName:state.learner, startedLocal:state.startedAt, finishedLocal:now, durationMs:state.activeMs, activeMs:state.activeMs, items:state.history.slice()};',
      '}',
      'function downloadFile(name, text, mime){',
      '  var url = "", a = null;',
      '  try {',
      '    var blob = new Blob([text], { type: mime });',
      '    url = URL.createObjectURL(blob);',
      '    a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a);',
      '    try { a.click(); } finally { a.remove(); }',
      '    state.saved=true; state.lastActive=Date.now(); $("pw-save-status").textContent="Download started. New answers will go in a separate return.";',
      '    var rev = url; url = "";',
      '    setTimeout(function(){ try { URL.revokeObjectURL(rev); } catch (_) {} }, 2000);',
      '  } catch (_) {',
      '    if (a && a.parentNode) { try { a.parentNode.removeChild(a); } catch (__) {} }',
      '    if (url) { try { URL.revokeObjectURL(url); } catch (__) {} }',
      '    $("pw-save-status").textContent="Download did not start. Please try saving again.";',
      '  }',
      '}',
      'function exportJson(){ var r = buildResultObj(); downloadFile("pathway-results-"+state.learner+".json", JSON.stringify(r, null, 2), "application/json"); }',
      'function exportCsv(){',
      '  var r = buildResultObj();',
      '  var head = ["format","session_id","learner","packet_id","packet_version","started_local","finished_local","duration_s","item_id","activity","word","target","scored","correct","first_try","tries","help_mode","help_level","steps_seen","missed_sound","teach_kind","taught_from","responses","supports"];',
      '  var rows = [head.join(",")];',
      '  r.items.forEach(function(it){ rows.push(["alloflow-packet-result/1",r.sessionId,r.learner,r.packet.id,r.packet.version,r.startedLocal,r.finishedLocal,Math.round(r.durationMs/1000),',
      '    it.itemId,it.activity,it.word,it.target,it.practice?0:1,it.correct?1:0,it.firstTry?1:0,it.attempts,it.helpMode,it.helpLevel,(it.stepsSeen||[]).join(">"),it.missedSound,it.teachKind,it.taughtFrom,',
      '    (it.responses||[]).join(" | "),Object.keys(it.supports||{}).map(function(k){return k+":"+it.supports[k];}).join(";")].map(csvCell).join(",")); });',
      '  downloadFile("pathway-results-"+state.learner+".csv", rows.join("\\n")+"\\n", "text/csv");',
      '}',
      'var storyReader=null, voiceTicket=0, storyProgress={};',
      'var reader=illustratedReading(DATA,{document:document,stop:stopPlayback,speak:readLocal,render:render,closeBook:closeBook});',
      'function closeBook(){ state.book=false; render(); $("pw-book").focus(); }',
      'function stopVoice(){',
      '  voiceTicket++;',
      '  try { if(window.speechSynthesis) window.speechSynthesis.cancel(); } catch(_) {}',
      '}',
      'function stopPlayback(){',
      '  if(storyReader) storyReader.stop();',
      '  reader.stop();',
      '  stopVoice();',
      '  $("pw-stop").hidden=true;',
      '  $("pw-audio-status").textContent="";',
      '}',
      'function readLocal(text, done, failed){',
      '  stopVoice();',
      '  var ticket=voiceTicket, synth=window.speechSynthesis;',
      '  function unavailable(){',
      '    if(ticket!==voiceTicket) return;',
      '    voiceTicket++;',
      '    if(failed) failed();',
      '  }',
      '  try {',
      '    var voice=synth && synth.getVoices && synth.getVoices().find(function(v){return v.localService===true && /^en([-_]|$)/i.test(v.lang);});',
      '    if(!voice || typeof window.SpeechSynthesisUtterance!=="function") return false;',
      '    var u=new window.SpeechSynthesisUtterance(text);',
      '    u.lang=voice.lang; u.voice=voice; u.rate=0.92;',
      '    u.onend=function(){if(ticket===voiceTicket && done) done();};',
      '    u.onerror=unavailable;',
      '    synth.speak(u);',
      '    return true;',
      '  } catch(_) { return false; }',
      '}',
      'function storySession(step){',
      '  var list=DATA.storyForms[step];',
      '  if(!list || !list.length) return null;',
      '  var progress=storyProgress[step] || (storyProgress[step]={round:0, current:null, days:{}});',
      '  if(progress.current) return progress.current;',
      '  var cap=list[progress.round%list.length];',
      '  var day=new Date().toDateString();',
      '  return progress.current={cap:cap,index:0,right:0,listenRequested:false,practice:progress.days[cap.form]===day};',
      '}',
      'function renderStory(stage,story){',
      '  var cap=story.cap, q=cap.questions[story.index], evidence=q.kind==="evidence_click";',
      '  stage.appendChild(el("h2","",cap.title));',
      '  stage.appendChild(el("p","pw-meta",(story.practice?"Story practice · no new score":"Story Check")+" · Question "+(story.index+1)+" of "+cap.questions.length));',
      '  storyReader=storyPanel(stage,cap,story.index,{',
      '    before:stopPlayback, stopSpeech:stopVoice, speak:readLocal,',
      '    load:function(){return DATA.checkAudio[cap.step];},',
      '    listen:function(){story.listenRequested=true;},',
      '    answer:function(n){',
      '      if(story!==state.story || q!==cap.questions[story.index]) return;',
      '      var ok=n===(evidence?q.evidenceIndex:q.answer);',
      '      var text=(evidence?cap.sentences:q.choices)[n];',
      '      var supports=story.listenRequested?{listen_requested:1}:{};',
      '      if(story.practice) supports.story_review=1;',
      '      rememberAnswer({itemId:"story_"+cap.step+"_"+cap.form+"_"+story.index, activity:"pathway_step", word:q.prompt, target:"step_"+cap.step+":"+(evidence?"text_evidence":"story_check"),',
      '        responses:[text],responsePhases:["standard"],supports:supports,practice:story.practice,scored:!story.practice,',
      '        attempts:1,correct:ok,firstTry:ok&&!story.practice,done:true,helpMode:"standard",helpLevel:0,stepsSeen:["standard"],taughtFrom:"comprehension"});',
      '      story.listenRequested=false;',
      '      if(ok) story.right++;',
      '      if(++story.index===cap.questions.length){',
      '        var progress=storyProgress[cap.step];',
      '        progress.days[cap.form]=new Date().toDateString();',
      '        progress.round++;',
      '        progress.current=null;',
      '        state.story=null;',
      '        state.feedback=(story.practice?"Story practice · ":"Story Check · ")+story.right+" of "+cap.questions.length+" right. "+(story.practice?"Your earlier score stays the same.":(story.right===cap.questions.length?"You found the details.":"Look for the sentence that supports your answer."));',
      '      }else state.feedback=ok?"Check the next question.":"Look back at the story for the next question.";',
      '      render();',
      '      if(storyReader) storyReader.heading.focus();',
      '      else $("pw-story").focus();',
      '    }',
      '  });',
      '}',
      'function render(){',
      '  stopPlayback(); storyReader=null; reader.reset();',
      '  applyZen();',
      '  $("pw-book").hidden=!DATA.books[state.step];',
      '  $("pw-book").textContent=state.book?"Close book":"Mini-book";',
      '  $("pw-csv").disabled=$("pw-json").disabled=!state.history.length;',
      '  $("pw-story").hidden=!DATA.capstones.some(function(c){return c.step===state.step;});',
      '  $("pw-story").textContent=state.story?"Back to practice":"Story Check";',
      '  var map = $("pw-map"); clear(map);',
      '  DATA.milestones.forEach(function(m){',
      '    var done = stepItems(m.step).filter(function(x){ return state.independent.indexOf(x.id)>=0; }).length;',
      '    var tot = goal(m.step);',
      '    var b = el("button", "pw-step" + (m.step===state.step ? " is-active" : ""), "Step "+m.step+" · "+(state.skin==="cottage" && m.cottageLandmark ? m.cottageLandmark : m.name)+" ("+Math.min(done,tot)+"/"+tot+")");',
      '    b.type = "button";',
      '    if(m.step===state.step) b.setAttribute("aria-current","step");',
      '    b.addEventListener("click", function(){',
      '      $("pw-tools").open=false; state.story=null; state.book=false; state.celebration=null; state.feedback="";',
      '      state.warmUp=null; state.step=m.step; startItem(pickNext("", "")); focusQuestion();',
      '    });',
      '    map.appendChild(b);',
      '  });',
      '  var stage = $("pw-stage"); clear(stage);',
      '  var alertBox = $("pw-alerts"); clear(alertBox);',
      '  if(state.alerts.length){',
      '    alertBox.appendChild(el("h3", "", "Teacher check-in queue (" + state.alerts.length + ")"));',
      '    state.alerts.forEach(function(a){ alertBox.appendChild(el("p", "", "Step " + a.step + " — " + a.skillName + " (" + a.word + ")")); });',
      '  }',
      '  if(state.celebration){',
      '    var cel = el("div", "pw-celebration"); cel.setAttribute("data-pw-celebration", "1");',
      '    cel.appendChild(el("h2", "", state.celebration.title));',
      '    cel.appendChild(el("p", "", state.celebration.body));',
      '    var cont = el("button", "pw-step is-active", "Continue"); cont.type = "button";',
      '    cont.addEventListener("click", function(){ state.celebration=null; state.feedback=""; render(); focusQuestion(); });',
      '    cel.appendChild(cont); stage.appendChild(cel); return;',
      '  }',
      '  var ms = milestoneInfo(state.step);',
      '  var complete=stepItems(ms.step).filter(function(x){return state.independent.indexOf(x.id)>=0;}).length;',
      '  stage.appendChild(el("p","pw-meta", "Step "+ms.step+" · "+complete+(complete<goal(ms.step)?" of "+goal(ms.step):"")+" on your own"));',
      '  if(state.feedback) stage.appendChild(el("p", "pw-status", state.feedback));',
      '  if(state.book){ reader.page(stage,state.step); return; }',
      '  if(state.story){ renderStory(stage,state.story); return; }',
      '  if(state.warmUp){',
      '    var wu = state.warmUp;',
      '    var wbox = el("section", "pw-lesson"); wbox.setAttribute("data-pw-warmup", wu.done ? "done" : "active");',
      '    if(wu.done){',
      '      wbox.appendChild(el("h2", "", "Warm-Up Complete"));',
      '      wbox.appendChild(el("p", "", wu.right + " of " + wu.cards.length + " accurate · " + wu.automatic + " automatic · " + Math.max(0, wu.right - wu.automatic) + " building speed."));',
      '      var doneBtn = el("button", "pw-step is-active", "Back to Guided Practice"); doneBtn.type = "button";',
      '      doneBtn.addEventListener("click", function(){ state.warmUp = null; render(); });',
      '      wbox.appendChild(doneBtn);',
      '    } else {',
      '      var wc = wu.cards[wu.idx];',
      '      wbox.appendChild(el("p", "pw-meta", "Calm Warm-Up · Card " + (wu.idx + 1) + " of " + wu.cards.length + " (no timer)"));',
      '      wbox.appendChild(el("h2", "", wc.prompt));',
      '      wbox.appendChild(el("div", "pw-stim", wc.stimulus));',
      '      var wrow = el("div", "pw-choices");',
      '      wc.choices.forEach(function(c, i){ var wb = el("button", "pw-choice", c); wb.type="button"; wb.setAttribute("data-wu-choice", String(i)); wb.addEventListener("click", function(){ answerWarmUp(i); }); wrow.appendChild(wb); });',
      '      wbox.appendChild(wrow);',
      '      var exitW = el("button", "", "Return to Practice"); exitW.type = "button"; exitW.addEventListener("click", function(){ state.warmUp = null; render(); });',
      '      wbox.appendChild(exitW);',
      '    }',
      '    stage.appendChild(wbox); return;',
      '  }',
      '  var it = state.activeItem, br = state.branch;',
      '  if(!it || !br){',
      '    stage.appendChild(el("h2","","You have tried all the available questions on this step."));',
      '    stage.appendChild(el("p","","Save your results. You can read a mini-book, try a Story Check or choose another step in Reading tools.")); return;',
      '  }',
      '  if(br.practice) stage.appendChild(el("p","pw-hint","Try again for practice. Your score stays the same.")).setAttribute("data-pw-retry","1");',
      '  var shown=br.phase;',
      '  if(it.pictureChoices){',
      '    reader.pictures(stage,it,shown,function(n){ handleChoice(n,br,shown); },function(){ br.listenRequested=true; });',
      '  } else if(br.phase === "micro_lesson"){',
      '    var ml = it.microLesson;',
      '    var box = el("section", "pw-lesson");',
      '    box.appendChild(el("h2", "", "30-Second Mini-Lesson: " + ml.ruleTitle));',
      '    box.appendChild(el("p", "", ml.ruleBody));',
      '    ml.workedExamples.forEach(function(ex){ box.appendChild(el("p", "pw-ex", ex.word + " -> " + ex.breakdown + " (" + ex.cue + ")")); });',
      '    box.appendChild(el("h3", "", "Try one more: " + ml.checkPrompt));',
      '    box.appendChild(el("div", "pw-stim", ml.checkStimulus));',
      '    var row = el("div", "pw-choices");',
      '    ml.checkChoices.forEach(function(c, i){ var btn = el("button", "pw-choice", c); btn.type="button"; btn.setAttribute("data-pw-choice", String(i)); btn.setAttribute("aria-keyshortcuts", String(i+1)); btn.addEventListener("click", function(){ if(btn.isConnected) handleChoice(i,br,shown); }); row.appendChild(btn); });',
      '    box.appendChild(row); stage.appendChild(box);',
      '  } else {',
      '    stage.appendChild(el("h2", "", it.prompt));',
      '    if(!it.guidedPreview || br.phase === "guided") stage.appendChild(el("div", "pw-stim", it.stimulus));',
      '    if(br.phase === "guided"){',
      '      stage.appendChild(el("p", "pw-cue", "Visual clue: " + it.visualCue));',
      '      stage.appendChild(el("p", "pw-hint", "Tip: " + it.guidedHint));',
      '    }',
      '    var list = br.phase === "guided" ? it.guidedChoices : it.choices;',
      '    var row2 = el("div", "pw-choices");',
      '    list.forEach(function(c, i){ var btn = el("button", "pw-choice", c); btn.type="button"; btn.setAttribute("data-pw-choice", String(i)); btn.setAttribute("aria-keyshortcuts", String(i+1)); btn.addEventListener("click", function(){ if(btn.isConnected) handleChoice(i,br,shown); }); row2.appendChild(btn); });',
      '    stage.appendChild(row2);',
      '  }',
      '  if(br.phase==="standard"){',
      '      var help=el("button","pw-btn","Show a clue"); help.type="button"; help.setAttribute("data-pw-help","1");',
      '      help.addEventListener("click",function(){',
      '        if(state.branch!==br || br.phase!=="standard") return;',
      '        br.phase="guided"; br.helpLevel=1; br.stepsSeen=2;',
      '        state.feedback="Use the clue, then try the question. This counts as guided practice."; render();',
      '        var hint=stage.querySelector(".pw-cue"); if(hint){ hint.tabIndex=-1; hint.focus(); }',
      '      }); stage.appendChild(help);',
      '  }',
      '}',
      'function speakNow(){',
      '  if(storyReader){storyReader.listen();return;}',
      '  if(reader.listen()) return;',
      '  stopPlayback();',
      '  var it=state.activeItem, br=state.branch, txt="";',
      '  if(state.celebration) txt=state.celebration.title+". "+state.celebration.body;',
      '  else if(state.warmUp && !state.warmUp.done){',
      '    var card=state.warmUp.cards[state.warmUp.idx];',
      '    txt=card.prompt+". "+(card.guidedPreview?"":card.stimulus);',
      '  } else if(it && br) {',
      '    br.listenRequested=true;',
      '    var ml=it.microLesson;',
      '    txt=br.phase==="micro_lesson" ? ("Mini-lesson: "+ml.ruleTitle+". "+ml.ruleBody+". "+ml.checkPrompt+". "+(ml.checkAudioWord||ml.checkStimulus))',
      '      : (it.prompt+". "+(it.guidedPreview && br.phase==="standard"?"":it.stimulus)+(br.phase==="guided"?(". Tip: "+it.guidedHint):""));',
      '  }',
      '  txt=String(txt).replace(/\\[([^\\]]+)\\]/g,"$1").replace(/\\s*·\\s*/g,", ").replace(/___+/g,"blank");',
      '  if(!txt) return;',
      '  function unavailable(){',
      '    $("pw-stop").hidden=true;',
      '    $("pw-audio-status").textContent="This question needs an installed English voice. Read along or ask someone to read with you.";',
      '  }',
      '  $("pw-stop").hidden=false;',
      '  if(!readLocal(txt,function(){$("pw-stop").hidden=true;},unavailable)) unavailable();',
      '}',
      '$("pw-stop").addEventListener("click",stopPlayback);',
      'window.addEventListener("pagehide",stopPlayback);',
      '$("pw-listen").addEventListener("click", speakNow);',
      '$("pw-zen").addEventListener("click", function(){ state.zenMode = !state.zenMode; applyZen(); });',
      '$("pw-warmup").addEventListener("click", startWarmUp);',
      '$("pw-book").addEventListener("click",function(){',
      '  if(state.book) { closeBook(); return; }',
      '  if(!DATA.books[state.step]) return;',
      '  state.book=true; state.story=null; state.warmUp=null; state.celebration=null; state.feedback=""; render();',
      '});',
      '$("pw-story").addEventListener("click",function(){',
      '  state.book=false;',
      '  state.story=state.story?null:storySession(state.step);',
      '  state.warmUp=null; state.celebration=null; state.feedback=""; render();',
      '  if(storyReader) storyReader.heading.focus();',
      '});',
      '$("pw-big").addEventListener("click", function(){ this.setAttribute("aria-pressed",String(document.body.classList.toggle("is-big"))); });',
      '$("pw-hc").addEventListener("click", function(){ this.setAttribute("aria-pressed",String(document.body.classList.toggle("is-hc"))); });',
      '$("pw-csv").addEventListener("click", exportCsv);',
      '$("pw-json").addEventListener("click", exportJson);',
      'document.addEventListener("keydown", function(e){',
      '  if(e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;',
      '  if(e.key === "Escape" && state.celebration){ state.celebration = null; render(); }',
      '  else if(e.key === "r" || e.key === "R" || e.key === "h" || e.key === "H"){ speakNow(); }',
      '  else if(/^[1-4]$/.test(e.key) && state.warmUp && !state.warmUp.done){ var wb = document.querySelector("[data-wu-choice=\\""+(Number(e.key)-1)+"\\"]"); if(wb) wb.click(); }',
      '  else if(/^[1-4]$/.test(e.key) && !state.celebration && !state.warmUp){ var pb = document.querySelector("[data-pw-choice=\\""+(Number(e.key)-1)+"\\"]"); if(pb) pb.click(); }',
      '});',
      'startItem(pickNext("", ""));',
      '})();',
    ].join('\n');
  }

  function buildOfflineWindowHtml(options) {
    var payload = buildPayload(options);
    if (options && options.requireCheckAudio && payload.windowSteps.some(function (step) { return !payload.checkAudio[step]; })) {
      throw new Error('Story Check audio is incomplete. Try again or clear the recording option for a smaller file.');
    }
    var title = 'Guided Reading Pathway — Steps ' + payload.windowSteps[0] + ' to ' + payload.windowSteps[payload.windowSteps.length - 1];
    var css = [
      '*{box-sizing:border-box}',
      'body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#faf8f3;color:#1f2933;line-height:1.5;padding:1rem}',
      'body.is-big{font-size:1.25rem}',
      'body.is-hc{background:#000;color:#fff}',
      'body.is-hc .pw-card,body.is-hc .pw-choice,body.is-hc .pw-step{background:#000;color:#fff;border-color:#ff0}',
      '.pw-wrap{max-width:48rem;margin:0 auto}',
      '.pw-top{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;justify-content:space-between;margin-bottom:1rem}',
      '.pw-bar{display:flex;flex-wrap:wrap;gap:.5rem}',
      'button{font:inherit;cursor:pointer;min-height:44px;padding:.55rem .9rem;border-radius:10px;border:2px solid #cbd5e1;background:#fff;color:#1f2933;font-weight:600}',
      'button:focus-visible{outline:3px solid #0f766e;outline-offset:2px}',
      '.pw-step.is-active{background:#0f766e;color:#fff;border-color:#0f766e}',
      '.pw-card{background:#fff;border:2px solid #d6d3cd;border-radius:16px;padding:1.25rem;margin:1rem 0}',
      '.pw-stim{font-size:1.5rem;font-weight:700;letter-spacing:.02em;padding:.9rem 1rem;border-radius:12px;background:#f3f0e8;margin:.75rem 0;text-align:center}',
      'body.is-hc .pw-stim{background:#111;border:2px solid #ff0}',
      '.pw-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(12rem,100%),1fr));gap:.75rem;margin-top:1rem}',
      '.pw-choice{text-align:left;padding:.85rem 1rem;font-size:1.05rem}',
      '.pw-wrap{overflow-wrap:anywhere}button:disabled{opacity:.65;cursor:default}',
      '.pw-capstone-passage{line-height:1.75;margin:1rem 0}.pw-evidence-sentence{display:block;width:100%;text-align:left;margin:.55rem 0}',
      '.pw-story-panel button{min-height:44px}.pw-story-panel .pw-choices{margin-top:1rem}.pw-story-panel .is-speaking{outline:3px solid #ac640c;background:#ffebae;color:#241502}',
      'button[hidden]{display:none}.pw-story-panel .pw-choice:focus-visible{outline:3px solid currentColor;outline-offset:2px}',
      'body.is-hc .pw-lesson,body.is-hc .pw-cue,body.is-hc .pw-status,body.is-hc .pw-celebration{background:#111;color:#fff}body.is-hc .pw-meta,body.is-hc .pw-note,body.is-hc .pw-hint{color:#eee}',
      '.pw-choice:hover{border-color:#0f766e;background:#f0fdfa}',
      '.pw-cue{background:#fef3c7;border-left:4px solid #b45309;padding:.6rem .85rem;border-radius:8px;font-weight:700}',
      '.pw-hint{color:#334155}',
      '.pw-lesson{background:#eef7f5;border:2px solid #0f766e;border-radius:12px;padding:1rem}',
      '.pw-ex{font-weight:600;margin:.35rem 0}',
      '.pw-status{padding:.6rem .85rem;border-radius:8px;background:#f1f5f9;font-weight:600}',
      '.pw-meta{font-size:.9rem;color:#475569;margin-top:0}',
      '.pw-note{font-size:.85rem;color:#475569;margin-top:1.5rem}',
      '.pw-celebration{background:#fefce8;border:2px solid #ca8a04;border-radius:14px;padding:1rem;margin-bottom:1rem}',
      'body.is-zen .pw-teacher-only,body.is-zen #pw-map,body.is-zen #pw-alerts{display:none}',
      '.pw-wrap{font-variant-numeric:tabular-nums}.pw-top{gap:.45rem;margin-bottom:.35rem}.pw-top h1{font-size:1.24em;line-height:1.2;margin:0}.pw-top p{margin:.2rem 0 0}',
      '.pw-top button,.pw-top summary{padding:.4rem .7rem;font-size:.96em}.pw-top summary{min-height:44px;cursor:pointer;color:#0f5a55;font-weight:700;text-decoration:underline;text-underline-offset:.24em}',
      '.pw-top details[open]{width:100%}#pw-map{margin-top:.6rem}.pw-wrap p:empty,#pw-alerts:empty{display:none}',
      '#pw-stop,#pw-listen{min-width:4.3em}#pw-stop:not([hidden])+#pw-listen{display:none}.pw-top>.pw-bar{width:100%;align-items:baseline}',
      '.pw-replay{display:flex;align-items:center;justify-content:center;gap:.45rem}.pw-replay svg{width:1.2em;height:1.2em}.pw-top button{max-width:100%}',
      '.pw-card h2{font-size:1.28em;line-height:1.3;margin:.35rem 0 .65rem}.pw-meta{margin-bottom:.45rem}.pw-primary{background:#0f625c;color:white;border-color:#0f625c}',
      '.pw-reader>svg{width:min(100%,21rem);max-height:23vh;display:block;margin:.4rem auto}.pw-reader>.pw-bar{margin-top:1rem}.pw-reader .pw-hint{font-size:.9em;margin-bottom:.2rem}',
      '.pw-book-words{display:flex;flex-wrap:wrap;justify-content:center;gap:.23rem}.pw-book-word{max-width:100%;font-size:1.26em;padding:.25em .32em;background:#f7fafc;border:1px solid #cbd5e1;font-weight:500}',
      '.pw-key-word{color:#3e3b91;text-decoration:underline;text-decoration-thickness:.12em;text-underline-offset:.22em;font-weight:700}',
      '.pw-picture-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.75rem;margin:.85rem 0}.pw-picture-pair{display:grid;gap:.28rem}.pw-picture{text-align:center;min-width:0;padding:.35rem}',
      '.pw-picture svg{display:block;margin:auto;width:min(100%,8rem);max-height:16vh}.pw-replay{font-size:.95em;padding:.3rem}.pw-pictures .pw-bar button{min-width:0}',
      'body.is-hc button,body.is-hc summary{background:black;color:white;border-color:#ff0}body.is-hc button:focus-visible,body.is-hc summary:focus-visible{outline:3px solid #fff;outline-offset:2px}',
      'body.is-hc .pw-step.is-active,body .pw-card .is-speaking,body.is-hc .pw-card .is-speaking{background:#ffebae;color:#241502;outline:3px solid #ac640c;outline-offset:1px}',
      'body.is-hc .pw-card .is-speaking{outline-color:white}button{touch-action:manipulation}button:focus-visible.is-speaking{outline-style:double;outline-width:5px}',
      '@media(max-width:36rem){body{padding:.6rem}.pw-card{padding:.75rem;margin:.65rem 0}.pw-top h1{font-size:1.08em}.pw-bar{gap:.35rem}.pw-top button,.pw-top summary{padding:.36rem .55rem}.pw-picture-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:.55rem}.pw-picture svg{max-height:13vh}.pw-card h2{font-size:1.16em}.pw-stim{font-size:1.25em}.pw-pictures .pw-primary{width:100%}}',
      '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}',
    ].join('');

    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; media-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
      '<title>' + escapeHtml(title) + '</title>',
      '<style>' + css + '</style>',
      '</head>',
      '<body>',
      '<template id="pw-vector"><svg aria-hidden="true" focusable="false"></svg></template>',
      '<template id="pw-speaker"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/></svg></template>',
      '<main class="pw-wrap">',
      '<header class="pw-top">',
      '<div><h1>' + escapeHtml(title) + '</h1><p class="pw-meta">' + escapeHtml(payload.learnerCode) + ' · Offline practice</p></div>',
      '<div class="pw-bar">',
      '<button type="button" id="pw-stop" aria-label="Stop reading" hidden>Stop</button>',
      '<button type="button" id="pw-listen">Listen</button>',
      '<button type="button" id="pw-book">Mini-book</button>',
      '<button type="button" id="pw-story">Story Check</button>',
      '<button type="button" id="pw-json" class="pw-primary" aria-label="Save work as a JSON results file" disabled>Save work</button>',
      '<details id="pw-tools"><summary>Reading tools</summary><div class="pw-bar">',
      '<button type="button" id="pw-zen" aria-pressed="' + (payload.zenMode ? 'true' : 'false') + '">' + (payload.zenMode ? 'Teacher tools' : 'Focus mode') + '</button>',
      '<button type="button" id="pw-warmup">Warm-Up</button>',
      '<button type="button" id="pw-big" aria-pressed="false">Larger text</button>',
      '<button type="button" id="pw-hc" aria-pressed="false">High contrast</button>',
      '<button type="button" id="pw-csv" class="pw-teacher-only" disabled>Save results (.csv)</button>',
      '</div>',
      '<nav id="pw-map" class="pw-bar" aria-label="Included milestones"></nav></details></div>',
      '</header>',
      '<p id="pw-save-status" role="status"></p>',
      '<p id="pw-audio-status" role="status"></p>',
      '<section id="pw-stage" class="pw-card" aria-live="polite"></section>',
      '<section id="pw-alerts" class="pw-card" aria-live="polite"></section>',
      '<p class="pw-note">' + escapeHtml(payload.disclaimer) + '</p>',
      '</main>',
      '<script type="application/json" id="pw-data">' + safeJsonForScript(payload) + '</script>',
      '<script>' + buildRuntimeScript() + '</script>',
      '</body>',
      '</html>',
    ].join('\n');
  }

  var api = {
    VERSION: VERSION,
    computeWindowSteps: computeWindowSteps,
    buildPayload: buildPayload,
    storyPanel: storyPanel,
    buildOfflineWindowHtml: buildOfflineWindowHtml,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.AlloPacketPathwayBuilder = api;
}(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this)));
