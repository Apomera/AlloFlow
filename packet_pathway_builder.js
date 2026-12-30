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

  function getBilingual() {
    if (root && root.AlloPacketStationBilingual) return root.AlloPacketStationBilingual;
    if (typeof require === 'function') {
      try { return require('./packets_station_bilingual.js'); } catch (_) {}
    }
    return null;
  }

  function resolveHomeLanguageInfo(opts) {
    var lang = String((opts && opts.homeLanguage) || 'en').toLowerCase().trim().slice(0, 12) || 'en';
    var customIntro = opts && typeof opts.homeIntro === 'string' ? opts.homeIntro.trim() : '';
    var customDir = opts && (opts.homeDir === 'rtl' || opts.homeDir === 'ltr') ? opts.homeDir : '';
    if (lang === 'en' && !customIntro) {
      return { homeLanguage: 'en', homeIntro: '', homeDir: 'ltr', homeLangName: '', homeHeading: '' };
    }
    var bi = getBilingual();
    var pack = bi && typeof bi.getLanguagePack === 'function' ? bi.getLanguagePack(lang) : null;
    if (!pack && bi && bi.LANGUAGES && Object.prototype.hasOwnProperty.call(bi.LANGUAGES, lang)) {
      pack = bi.LANGUAGES[lang];
    }
    var intro = customIntro || (pack && ((pack.strings && pack.strings.intro) || pack.startLine)) || '';
    var dir = customDir || (pack && (pack.dir === 'rtl' || pack.rtl ? 'rtl' : 'ltr')) || (/^(ar|fa|ps|ur|he)(?:[-_]|$)/.test(lang) ? 'rtl' : 'ltr');
    var name = (pack && (pack.nativeName || pack.name)) || '';
    var heading = (pack && pack.strings && pack.strings.directions_heading) || (name ? 'Directions (' + name + ')' : '');
    return { homeLanguage: lang, homeIntro: intro, homeDir: dir, homeLangName: name, homeHeading: heading };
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
        [it.prompt, it.microLesson && it.microLesson.ruleBody, it.microLesson && it.microLesson.checkPrompt].forEach(function (line) { pictureClip('lines', line); });
        if (it.guidedHint && opts.pictureAudio && opts.pictureAudio.lines && opts.pictureAudio.lines[it.guidedHint]) {
          pictureClip('lines', it.guidedHint);
        }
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
    var homeLangInfo = resolveHomeLanguageInfo(opts);
    return {
      format: 'alloflow-pathway-window/1',
      learnerCode: cleanCode(opts.learnerCode),
      startStep: Math.max(steps[0], Math.min(steps[steps.length - 1], Math.round(Number(opts.currentStep) || steps[0]))),
      windowSteps: steps,
      skin: opts.skin === 'cards' ? 'cards' : 'cottage',
      zenMode: Boolean(opts.zenMode),
      untimedMode: Boolean(opts.untimedMode),
      slowPace: Boolean(opts.slowPace),
      wideSpacing: Boolean(opts.wideSpacing),
      homeLanguage: homeLangInfo.homeLanguage,
      homeIntro: homeLangInfo.homeIntro,
      homeDir: homeLangInfo.homeDir,
      homeLangName: homeLangInfo.homeLangName,
      homeHeading: homeLangInfo.homeHeading,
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
          audio.playbackRate = (typeof options.rate === 'function' ? options.rate() : options.rate) || 1;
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
    var pageAt = (controls && controls.pageAt) || {};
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
          if (typeof controls.rate === 'function') audio.playbackRate = controls.rate();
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
      var prevBtn = button(bar, 'Previous page', function () {
        pageAt[step] = Math.max(0, index - 1);
        controls.render();
      });
      prevBtn.id = 'pw-book-prev';
      prevBtn.disabled = index === 0;
      var last = index + 1 === book.pages.length;
      button(bar, last ? 'Finish book' : 'Next page', function () {
        pageAt[step] = last ? 0 : index + 1;
        if (last) controls.closeBook(true, step);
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
      if (!lesson && it.phonemeKey && audio.sounds[it.phonemeKey]) {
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

  function appendHighlightedPattern(parent, text) {
    var doc = parent && parent.ownerDocument ? parent.ownerDocument : document;
    var str = String(text == null ? '' : text);
    if (!parent || !str) return parent;
    str.split(/(\[[^\]]+\])/).forEach(function (part) {
      if (!part) return;
      if (part.charAt(0) === '[' && part.charAt(part.length - 1) === ']' && part.length > 2) {
        var m = doc.createElement('mark');
        m.className = 'pw-pattern-hl';
        m.textContent = part.slice(1, -1);
        parent.appendChild(m);
      } else {
        parent.appendChild(doc.createTextNode(part));
      }
    });
    return parent;
  }

  function diagnoseOfflineContrast(item, picked) {
    if (!item) return '';
    var p = String(picked == null ? '' : picked).trim();
    var exp = (Array.isArray(item.choices) && Number.isInteger(item.answer) && typeof item.choices[item.answer] === 'string')
      ? String(item.choices[item.answer]).trim()
      : '';
    var pLow = p.toLowerCase();
    var eLow = exp.toLowerCase();
    var sk = String(item.skillCode || '').toLowerCase();
    var stepNum = Number(item.step) || 1;
    if (!pLow || pLow === eLow) return item.visualCue ? ('Look closely at the clue: ' + item.visualCue) : '';
    if (/(sh|ch|th|wh|ck)/.test(eLow) && /(sh|ch|th|wh|ck)/.test(pLow) && eLow !== pLow) {
      return 'Compare the two-letter digraph in your choice ("' + p + '") with the target sound — two letters work together to spell one sound.';
    }
    if ((eLow.slice(-1) === 'e' && pLow + 'e' === eLow) || (pLow.slice(-1) === 'e' && eLow + 'e' === pLow)) {
      return 'Watch for final silent e — adding or dropping final e flips the vowel between short and long.';
    }
    if (eLow.length === 3 && pLow.length === 3 && eLow.charAt(0) === pLow.charAt(0) && eLow.charAt(2) === pLow.charAt(2) && eLow.charAt(1) !== pLow.charAt(1)) {
      return 'Listen closely to the middle vowel sound — "' + p + '" uses a different short vowel than the target word.';
    }
    if (stepNum === 5 || /blend/.test(sk)) {
      return 'Check every consonant sound in the blend so no letter sound gets skipped or swapped.';
    }
    if (/(ai|ay|ee|ea|oa|ow|ar|or|er|ir|ur|oi|oy|ou)/.test(eLow) || /vteam|vowel|r_ctrl|diphthong/.test(sk)) {
      return 'Look closely at the vowel team or bossy-r chunk inside the word rather than reading only the first vowel.';
    }
    if (stepNum >= 9 || /syllable|morph|prefix|suffix|root|clause|syntax|grammar/.test(sk)) {
      return 'Break the word or sentence into its meaningful parts (prefix, base, suffix, or clause) and test how each part fits.';
    }
    if (item.visualCue) {
      return 'Notice the pattern clue (' + item.visualCue + ') and compare it against "' + p + '".';
    }
    return 'Compare "' + p + '" carefully with the clue below and try the two narrowed choices.';
  }

  function buildRuntimeScript() {
    return [
      '(function(){',
      '"use strict";',
      appendHighlightedPattern.toString(),
      diagnoseOfflineContrast.toString(),
      storyPanel.toString(),
      bookWord.toString(),
      illustratedReading.toString(),
      'var DATA = JSON.parse(document.getElementById("pw-data").textContent);',
      'var TAB_KEY = "alloflow-pathway-window/1:" + DATA.learnerCode + ":" + DATA.windowSteps.join("-");',
      'var state = {',
      '  learner: DATA.learnerCode,',
      '  step: DATA.startStep,',
      '  skin: DATA.skin,',
      '  zenMode: !!DATA.zenMode,',
      '  slowPace: !!DATA.slowPace,',
      '  wideSpacing: !!DATA.wideSpacing,',
      '  bigText: false,',
      '  highContrast: false,',
      '  celebration: null,',
      '  certStep: null,',
      '  certOpener: null,',
      '  lessonStep: 0,',
      '  lessonExIdx: 0,',
      '  warmUp: null,',
      '  story: null,',
      '  book: false,',
      '  bookPages: {},',
      '  booksFinished: [],',
      '  storiesPassed: [],',
      '  independent: [],',
      '  completedSteps: [],',
      '  doneIds: [],',
      '  pending: {},',
      '  turns: {},',
      '  review: {},',
      '  cycles: {},',
      '  alerts: [],',
      '  history: [],',
      '  sessionId: newId(), saved: false, savePart: 1, returnStep: null, activeMs: 0, lastActive: Date.now(),',
      '  activeItem: null,',
      '  branch: null,',
      '  feedback: "",',
      '  startedAt: new Date().toISOString().slice(0, 19)',
      '};',
      'function newId(){ return "pw-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2); }',
      'function $(id){ return document.getElementById(id); }',
      'function pctBucket(pct){ var p=Math.max(0,Math.min(100,Math.round(Number(pct)||0))); var b=Math.round(p/5)*5; if(p>0 && b===0) b=5; return Math.max(0,Math.min(100,b)); }',
      'function fmtDur(ms){ var s=Math.max(0,Math.round((Number(ms)||0)/1000)); var m=Math.floor(s/60), r=s%60; return m>0 ? (m+"m "+r+"s") : (r+"s"); }',
      'function audioRate(){ return state.slowPace ? 0.85 : 1; }',
      'function speechRate(){ return state.slowPace ? 0.85 : 0.92; }',
      'function getTabStore(){ try { return window.sessionStorage; } catch(_) { return null; } }',
      'function itemById(id){ for(var i=0;i<DATA.items.length;i++){ if(DATA.items[i].id===id) return DATA.items[i]; } return null; }',
      'function saveTabState(){',
      '  try {',
      '    var store = getTabStore(); if(!store) return;',
      '    var pend = {};',
      '    Object.keys(state.pending).forEach(function(k){',
      '      var p = state.pending[k];',
      '      if(p && p.item && p.branch) pend[k] = { itemId: p.item.id, branch: p.branch };',
      '    });',
      '    var sp = {};',
      '    Object.keys(storyProgress).forEach(function(k){',
      '      var pr = storyProgress[k];',
      '      if(!pr) return;',
      '      sp[k] = {',
      '        round: pr.round || 0,',
      '        days: pr.days || {},',
      '        current: pr.current ? { form: pr.current.cap.form, index: pr.current.index, right: pr.current.right, listenRequested: !!pr.current.listenRequested, practice: !!pr.current.practice } : null',
      '      };',
      '    });',
      '    store.setItem(TAB_KEY, JSON.stringify({',
      '      v: 1, step: state.step, skin: state.skin, zenMode: !!state.zenMode, slowPace: !!state.slowPace,',
      '      wideSpacing: !!state.wideSpacing, bigText: !!state.bigText, highContrast: !!state.highContrast,',
      '      book: !!state.book, bookPages: state.bookPages, booksFinished: state.booksFinished, storiesPassed: state.storiesPassed,',
      '      storyStep: state.story && state.story.cap ? state.story.cap.step : null,',
      '      independent: state.independent, completedSteps: state.completedSteps, doneIds: state.doneIds,',
      '      pending: pend, turns: state.turns, review: state.review, cycles: state.cycles, alerts: state.alerts,',
      '      history: state.history, sessionId: state.sessionId, saved: !!state.saved, savePart: state.savePart || 1,',
      '      returnStep: state.returnStep, activeMs: state.activeMs, startedAt: state.startedAt, storyProgress: sp',
      '    }));',
      '  } catch(_) {}',
      '}',
      'function restoreTabState(){',
      '  try {',
      '    var store = getTabStore(); if(!store) return false;',
      '    var raw = store.getItem(TAB_KEY); if(!raw) return false;',
      '    var snap = JSON.parse(raw, function(k, v){ return (k==="__proto__"||k==="constructor"||k==="prototype") ? undefined : v; });',
      '    if(!snap || snap.v !== 1) return false;',
      '    if(DATA.windowSteps.indexOf(Number(snap.step)) >= 0) state.step = Number(snap.step);',
      '    if(snap.skin === "cards" || snap.skin === "cottage") state.skin = snap.skin;',
      '    if(typeof snap.zenMode === "boolean") state.zenMode = snap.zenMode;',
      '    if(typeof snap.slowPace === "boolean") state.slowPace = snap.slowPace;',
      '    if(typeof snap.wideSpacing === "boolean") state.wideSpacing = snap.wideSpacing;',
      '    if(typeof snap.bigText === "boolean") state.bigText = snap.bigText;',
      '    if(typeof snap.highContrast === "boolean") state.highContrast = snap.highContrast;',
      '    if(Array.isArray(snap.independent)) state.independent = snap.independent.filter(function(id){ return typeof id === "string"; });',
      '    if(Array.isArray(snap.completedSteps)) state.completedSteps = snap.completedSteps.filter(function(s){ return DATA.windowSteps.indexOf(Number(s)) >= 0; }).map(Number);',
      '    if(Array.isArray(snap.booksFinished)) state.booksFinished = snap.booksFinished.filter(function(s){ return DATA.windowSteps.indexOf(Number(s)) >= 0; }).map(Number);',
      '    if(Array.isArray(snap.storiesPassed)) state.storiesPassed = snap.storiesPassed.filter(function(s){ return DATA.windowSteps.indexOf(Number(s)) >= 0; }).map(Number);',
      '    if(Array.isArray(snap.doneIds)) state.doneIds = snap.doneIds.filter(function(id){ return typeof id === "string"; });',
      '    if(snap.turns && typeof snap.turns === "object") state.turns = snap.turns;',
      '    if(snap.review && typeof snap.review === "object") state.review = snap.review;',
      '    if(snap.cycles && typeof snap.cycles === "object") state.cycles = snap.cycles;',
      '    if(Array.isArray(snap.alerts)) state.alerts = snap.alerts.filter(function(a){ return a && typeof a.id === "string"; });',
      '    if(Array.isArray(snap.history)) state.history = snap.history.filter(function(h){ return h && typeof h === "object"; });',
      '    if(typeof snap.sessionId === "string" && snap.sessionId) state.sessionId = snap.sessionId;',
      '    if(typeof snap.saved === "boolean") state.saved = snap.saved;',
      '    if(Number.isInteger(snap.savePart) && snap.savePart >= 1) state.savePart = snap.savePart;',
      '    if(DATA.windowSteps.indexOf(Number(snap.returnStep)) >= 0) state.returnStep = Number(snap.returnStep);',
      '    if(Number.isFinite(Number(snap.activeMs)) && Number(snap.activeMs) >= 0) state.activeMs = Number(snap.activeMs);',
      '    if(typeof snap.startedAt === "string" && snap.startedAt) state.startedAt = snap.startedAt;',
      '    if(snap.bookPages && typeof snap.bookPages === "object"){',
      '      Object.keys(snap.bookPages).forEach(function(k){',
      '        var bk = DATA.books[k], pg = Number(snap.bookPages[k]);',
      '        if(bk && Number.isInteger(pg) && pg >= 0 && pg < bk.pages.length) state.bookPages[k] = pg;',
      '      });',
      '    }',
      '    if(snap.pending && typeof snap.pending === "object"){',
      '      Object.keys(snap.pending).forEach(function(k){',
      '        var entry = snap.pending[k], real = entry && itemById(entry.itemId), br = entry && entry.branch;',
      '        if(real && br && (br.phase==="standard" || br.phase==="guided" || br.phase==="micro_lesson")){',
      '          state.pending[Number(k)] = { item: real, branch: {',
      '            phase: br.phase, helpLevel: Number(br.helpLevel)||0, stepsSeen: Number(br.stepsSeen)||1,',
      '            responses: Array.isArray(br.responses) ? br.responses.slice(0,3) : [],',
      '            phases: Array.isArray(br.phases) ? br.phases.slice(0,3) : [],',
      '            targetedClue: typeof br.targetedClue === "string" ? br.targetedClue.slice(0,260) : "",',
      '            practice: !!br.practice, listenRequested: !!br.listenRequested',
      '          } };',
      '        }',
      '      });',
      '    }',
      '    if(snap.storyProgress && typeof snap.storyProgress === "object"){',
      '      Object.keys(snap.storyProgress).forEach(function(k){',
      '        var pr = snap.storyProgress[k], forms = DATA.storyForms[k];',
      '        if(!pr || !Array.isArray(forms) || !forms.length) return;',
      '        var rebuilt = { round: Number(pr.round)||0, days: (pr.days && typeof pr.days === "object") ? pr.days : {}, current: null };',
      '        if(pr.current && pr.current.form){',
      '          var cap = forms.find(function(c){ return c.form === pr.current.form; });',
      '          var idx = Number(pr.current.index);',
      '          if(cap && Number.isInteger(idx) && idx >= 0 && idx < cap.questions.length){',
      '            rebuilt.current = { cap: cap, index: idx, right: Number(pr.current.right)||0, listenRequested: !!pr.current.listenRequested, practice: !!pr.current.practice };',
      '          }',
      '        }',
      '        storyProgress[k] = rebuilt;',
      '      });',
      '    }',
      '    if(snap.book && DATA.books[state.step]) state.book = true;',
      '    else if(snap.storyStep != null && storyProgress[snap.storyStep] && storyProgress[snap.storyStep].current){ state.story = storyProgress[snap.storyStep].current; }',
      '    document.body.classList.toggle("is-big", !!state.bigText);',
      '    document.body.classList.toggle("is-hc", !!state.highContrast);',
      '    document.body.classList.toggle("is-wide", !!state.wideSpacing);',
      '    if($("pw-big")) $("pw-big").setAttribute("aria-pressed", state.bigText ? "true" : "false");',
      '    if($("pw-hc")) $("pw-hc").setAttribute("aria-pressed", state.highContrast ? "true" : "false");',
      '    if($("pw-wide")) $("pw-wide").setAttribute("aria-pressed", state.wideSpacing ? "true" : "false");',
      '    if($("pw-slow")) $("pw-slow").setAttribute("aria-pressed", state.slowPace ? "true" : "false");',
      '    if(state.saved && state.history.length) $("pw-save-status").textContent = "Previous download saved. New answers will go in a separate return.";',
      '    return !!(state.doneIds.length || state.history.length || Object.keys(state.pending).length);',
      '  } catch(_) { return false; }',
      '}',
      'function rememberAnswer(entry){',
      '  if(state.saved){ state.sessionId=newId(); state.saved=false; state.savePart=(state.savePart||1)+1; state.history=[]; state.activeMs=0; state.startedAt=new Date(state.lastActive).toISOString().slice(0,19); }',
      '  var now=Date.now(); state.activeMs+=Math.min(60000,Math.max(0,now-state.lastActive)); state.lastActive=now;',
      '  state.returnStep=state.step; state.history.push(entry); $("pw-save-status").textContent="";',
      '}',
      'document.addEventListener("visibilitychange",function(){ state.lastActive=Date.now(); });',
      'window.addEventListener("beforeunload",function(e){ if(state.history.length > 0 && !state.saved){ e.preventDefault(); e.returnValue=""; } });',
      'function el(tag, cls, text){ var n = document.createElement(tag); if(cls) n.className = cls; if(text != null) n.textContent = String(text); return n; }',
      'function clear(node){ while(node && node.firstChild) node.removeChild(node.firstChild); }',
      'function stepItems(s){ return DATA.items.filter(function(it){ return it.step === s; }); }',
      'function milestoneInfo(s){ for(var i=0;i<DATA.milestones.length;i++){ if(DATA.milestones[i].step===s) return DATA.milestones[i]; } return DATA.milestones[0]; }',
      'function isFlagged(it){ var key="step"+it.step+":"+it.skillCode; return state.alerts.some(function(a){ return a.id===key; }); }',
      'function pickNext(excludeId, avoidStrand){',
      '  var list = stepItems(state.step);',
      '  var open = list.filter(function(it){ return it.id!==excludeId && state.doneIds.indexOf(it.id)<0 && !isFlagged(it); });',
      '  var reviews = list.filter(function(it){ return state.review[it.id] != null && !isFlagged(it); });',
      '  reviews.sort(function(a,b){ return state.review[a.id]-state.review[b.id]; });',
      '  if(reviews.length && state.review[reviews[0].id] <= (state.turns[state.step] || 0)) return reviews[0];',
      '  if(avoidStrand){ var sib = open.filter(function(it){ return it.strand!==avoidStrand; }); if(sib.length) return sib[0]; }',
      '  return open[0] || reviews[0] || null;',
      '}',
      'function startItem(it){',
      '  var pending=state.pending[state.step];',
      '  state.activeItem = pending ? pending.item : it;',
      '  state.branch = pending ? pending.branch : it ? { phase:"standard", helpLevel:0, stepsSeen:1, responses:[], phases:[], targetedClue:"", practice:state.doneIds.indexOf(it.id)>=0 } : null;',
      '  state.lessonStep = 0; state.lessonExIdx = 0;',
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
      '      br.targetedClue = diagnoseOfflineContrast(it, options[idx]);',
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
      '      state.lessonStep = 0; state.lessonExIdx = 0;',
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
      '        var ml = it.microLesson || {};',
      '        if(!isFlagged(it)) state.alerts.push({',
      '          id: key, step: it.step, skillCode: it.skillCode, skillName: it.skillName || it.skillCode,',
      '          word: it.targetWord || it.id, prompt: it.prompt || "", stimulus: it.stimulus || "",',
      '          firstResponse: br.responses.length ? br.responses[0] : "",',
      '          checkPrompt: ml.checkPrompt || "",',
      '          checkResponse: br.responses.length ? br.responses[br.responses.length - 1] : "",',
      '          ruleTitle: ml.ruleTitle || "", ruleBody: ml.ruleBody || it.guidedHint || ""',
      '        });',
      '        finishItem(it, false, "micro_lesson", 2, 3, "needs_teacher", "Good effort — your teacher has a quick 5-minute tip for this pattern. Let us switch to a skill you are ready for now.", true);',
      '      } else {',
      '        finishItem(it, false, "micro_lesson", 2, 3, "", "No worries — we will take a quick breather and try this pattern once more later.", false);',
      '      }',
      '    }',
      '  }',
      '}',
      'function checkStepCompletion(step){',
      '  var doneOnStep = stepItems(step).filter(function(x){ return state.independent.indexOf(x.id)>=0; }).length;',
      '  if(doneOnStep >= goal(step) && state.completedSteps.indexOf(step)<0 && !state.alerts.some(function(a){return a.step===step;})){',
      '    state.completedSteps.push(step);',
      '    var prevMs = milestoneInfo(step);',
      '    var idx = DATA.windowSteps.indexOf(step);',
      '    if(idx >= 0 && idx + 1 < DATA.windowSteps.length){',
      '      if(state.step === step) state.step = DATA.windowSteps[idx + 1];',
      '      state.celebration = { step: prevMs.step, title: "Lantern lit for Step " + prevMs.step, body: "You answered "+doneOnStep+" different questions on your own. Step "+DATA.windowSteps[idx + 1]+" is ready." };',
      '    } else if(!state.celebration){',
      '      state.celebration = { step: step, title: "Step "+step+" complete", body: "You reached the last step in this packet. Save your results." };',
      '    }',
      '  }',
      '}',
      'function unlockAlert(alertId){',
      '  var target = null;',
      '  state.alerts = state.alerts.filter(function(a){ if(a.id === alertId){ target = a; return false; } return true; });',
      '  if(!target) return;',
      '  state.cycles[alertId] = 0;',
      '  DATA.items.forEach(function(x){',
      '    if(("step"+x.step+":"+x.skillCode) === alertId && state.independent.indexOf(x.id) < 0){',
      '      if(state.doneIds.indexOf(x.id) >= 0) state.review[x.id] = state.turns[x.step] || 0;',
      '    }',
      '  });',
      '  state.feedback = "Unlocked " + (target.skillName || target.skillCode) + " for another try.";',
      '  checkStepCompletion(target.step);',
      '  if(!state.activeItem){',
      '    var next = pickNext("", "");',
      '    if(next){ startItem(next); focusQuestion(); return; }',
      '  }',
      '  render();',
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
      '  checkStepCompletion(state.step);',
      '  startItem(pickNext(it.id, pivot ? it.strand : ""));',
      '}',
      'function goal(step){ return Math.min(stepItems(step).length, step>10?5:8); }',
      'function startWarmUp(){',
      '  $("pw-tools").open=false;',
      '  state.story=null; state.book=false; state.celebration=null;',
      '  if(DATA.untimedMode){ state.feedback = "Automaticity Warm-Up is skipped while Untimed fluency is active."; render(); return; }',
      '  var pool = stepItems(state.step).filter(function(x){ return !x.pictureChoices && x.guidedPreview !== true && !x.passage && Array.isArray(x.choices) && x.choices.length >= 2; }).slice(0, 10);',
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
      'function resultFileName(ext){',
      '  var stem = String(state.learner || "Reader1").replace(/[^\\w.-]+/g, "-").replace(/^-+|-+$/g, "") || "Reader1";',
      '  return "pathway-results-" + stem + (state.savePart > 1 ? ("-part" + state.savePart) : "") + "." + ext;',
      '}',
      'function downloadFile(name, text, mime){',
      '  var url = "", a = null;',
      '  try {',
      '    var blob = new Blob([text], { type: mime });',
      '    url = URL.createObjectURL(blob);',
      '    a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a);',
      '    try { a.click(); } finally { a.remove(); }',
      '    state.saved=true; state.lastActive=Date.now();',
      '    $("pw-save-status").textContent="Download started for "+name+". New answers will go in a separate return.";',
      '    saveTabState();',
      '    var rev = url; url = "";',
      '    setTimeout(function(){ try { URL.revokeObjectURL(rev); } catch (_) {} }, 2000);',
      '  } catch (_) {',
      '    if (a && a.parentNode) { try { a.parentNode.removeChild(a); } catch (__) {} }',
      '    if (url) { try { URL.revokeObjectURL(url); } catch (__) {} }',
      '    $("pw-save-status").textContent="Download did not start. Please try saving again.";',
      '  }',
      '}',
      'function exportJson(){ var r = buildResultObj(); downloadFile(resultFileName("json"), JSON.stringify(r, null, 2), "application/json"); }',
      'function exportCsv(){',
      '  var r = buildResultObj();',
      '  var head = ["format","session_id","learner","packet_id","packet_version","started_local","finished_local","duration_s","item_id","activity","word","target","scored","correct","first_try","tries","help_mode","help_level","steps_seen","missed_sound","teach_kind","taught_from","responses","supports"];',
      '  var rows = [head.join(",")];',
      '  r.items.forEach(function(it){ rows.push(["alloflow-packet-result/1",r.sessionId,r.learner,r.packet.id,r.packet.version,r.startedLocal,r.finishedLocal,Math.round(r.durationMs/1000),',
      '    it.itemId,it.activity,it.word,it.target,it.practice?0:1,it.correct?1:0,it.firstTry?1:0,it.attempts,it.helpMode,it.helpLevel,(it.stepsSeen||[]).join(">"),it.missedSound,it.teachKind,it.taughtFrom,',
      '    (it.responses||[]).join(" | "),Object.keys(it.supports||{}).map(function(k){return k+":"+it.supports[k];}).join(";")].map(csvCell).join(",")); });',
      '  downloadFile(resultFileName("csv"), rows.join("\\n")+"\\n", "text/csv");',
      '}',
      'var storyReader=null, voiceTicket=0, storyProgress={}, cachedVoices=[], voiceWaitCleanup=null;',
      'function refreshVoices(){',
      '  try {',
      '    var synth = window.speechSynthesis;',
      '    if(synth && typeof synth.getVoices === "function"){',
      '      var list = synth.getVoices();',
      '      if(Array.isArray(list) && list.length) cachedVoices = list;',
      '    }',
      '  } catch(_) {}',
      '  return cachedVoices;',
      '}',
      'function findLocalVoice(){',
      '  return refreshVoices().find(function(v){ return v && v.localService===true && /^en([-_]|$)/i.test(v.lang); }) || null;',
      '}',
      'try {',
      '  if(window.speechSynthesis){',
      '    refreshVoices();',
      '    if(typeof window.speechSynthesis.addEventListener === "function") window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);',
      '    else if("onvoiceschanged" in window.speechSynthesis) window.speechSynthesis.onvoiceschanged = refreshVoices;',
      '  }',
      '} catch(_) {}',
      'var reader=illustratedReading(DATA,{document:document,stop:stopPlayback,speak:readLocal,render:render,closeBook:closeBook,rate:audioRate,pageAt:state.bookPages});',
      'function closeBook(finished, doneStep){',
      '  if(finished && doneStep != null && state.booksFinished.indexOf(doneStep) < 0) state.booksFinished.push(doneStep);',
      '  state.book=false; render(); $("pw-book").focus();',
      '}',
      'function closeCertSheet(restoreFocus){',
      '  var sheet=$("pw-cert-sheet"); if(sheet){ clear(sheet); sheet.hidden=true; }',
      '  document.body.classList.toggle("is-cert-print", false);',
      '  state.certStep=null;',
      '  var op=state.certOpener; state.certOpener=null;',
      '  if(restoreFocus && op && typeof op.focus==="function"){ try{ op.focus(); }catch(_){} }',
      '}',
      'function openCertSheet(stepNum, openerEl){',
      '  var sheet=$("pw-cert-sheet"); if(!sheet) return;',
      '  var ms=milestoneInfo(stepNum);',
      '  state.certStep=ms.step; state.certOpener=openerEl || document.activeElement;',
      '  clear(sheet); sheet.hidden=false;',
      '  document.body.classList.toggle("is-cert-print", true);',
      '  var frame=el("div","pw-cert-frame"); frame.setAttribute("data-cert-preview", String(ms.step));',
      '  frame.appendChild(el("h2","","Reading Milestone Certificate"));',
      '  frame.appendChild(el("h3","",state.learner));',
      '  frame.appendChild(el("p","","Celebrates steady effort and growth through Step "+ms.step+": "+ms.name+"."));',
      '  frame.appendChild(el("p","pw-meta","Issued "+new Date().toISOString().slice(0,10)+" · "+DATA.disclaimer));',
      '  sheet.appendChild(frame);',
      '  var bar=el("div","pw-bar pw-no-print");',
      '  var prBtn=el("button","pw-primary","Print Certificate"); prBtn.type="button";',
      '  prBtn.addEventListener("click",function(){ window.print(); });',
      '  var clBtn=el("button","","Close certificate"); clBtn.type="button";',
      '  clBtn.addEventListener("click",function(){ closeCertSheet(true); });',
      '  bar.appendChild(prBtn); bar.appendChild(clBtn); sheet.appendChild(bar);',
      '  sheet.focus();',
      '}',
      'function buildSessionRecap(){',
      '  var doneN=state.history.length;',
      '  var firstN=state.history.filter(function(h){ return h && h.firstTry===true; }).length;',
      '  var grid=el("div","pw-session-recap-grid"); grid.setAttribute("aria-label","Session summary");',
      '  [[String(doneN),"Practiced"],[String(firstN),"First-try"],[fmtDur(state.activeMs),"Active time"]].forEach(function(pair){',
      '    var card=el("div","pw-session-recap-stat");',
      '    card.appendChild(el("strong","",pair[0])); card.appendChild(el("span","",pair[1]));',
      '    grid.appendChild(card);',
      '  });',
      '  return grid;',
      '}',
      'function stopVoice(){',
      '  voiceTicket++;',
      '  if(voiceWaitCleanup){ var fn=voiceWaitCleanup; voiceWaitCleanup=null; fn(); }',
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
      '  function speakWith(voice){',
      '    if(ticket!==voiceTicket) return false;',
      '    var u=new window.SpeechSynthesisUtterance(text);',
      '    u.lang=voice.lang; u.voice=voice; u.rate=speechRate();',
      '    u.onend=function(){if(ticket===voiceTicket && done) done();};',
      '    u.onerror=unavailable;',
      '    synth.speak(u);',
      '    return true;',
      '  }',
      '  try {',
      '    if(!synth || typeof synth.getVoices !== "function" || typeof window.SpeechSynthesisUtterance!=="function") return false;',
      '    var voice = findLocalVoice();',
      '    if(voice) return speakWith(voice);',
      '    var raw = synth.getVoices();',
      '    if(Array.isArray(raw) && raw.length === 0 && typeof synth.addEventListener === "function"){',
      '      var timer = null;',
      '      function cleanup(){',
      '        if(timer != null){ clearTimeout(timer); timer = null; }',
      '        try { synth.removeEventListener("voiceschanged", onReady); } catch(_) {}',
      '        if(voiceWaitCleanup === cleanup) voiceWaitCleanup = null;',
      '      }',
      '      function onReady(){',
      '        cleanup();',
      '        if(ticket !== voiceTicket) return;',
      '        var v = findLocalVoice();',
      '        if(!v || !speakWith(v)) unavailable();',
      '      }',
      '      voiceWaitCleanup = cleanup;',
      '      synth.addEventListener("voiceschanged", onReady);',
      '      timer = setTimeout(onReady, 450);',
      '      return true;',
      '    }',
      '    return false;',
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
      '    before:stopPlayback, stopSpeech:stopVoice, speak:readLocal, rate:audioRate,',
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
      '        if(!story.practice && cap.questions.length > 0 && (story.right / cap.questions.length) >= 0.8 && state.storiesPassed.indexOf(cap.step) < 0){ state.storiesPassed.push(cap.step); }',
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
      '  saveTabState();',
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
      '  var fbEl = $("pw-feedback");',
      '  if(fbEl){',
      '    var fbMsg = state.celebration ? "" : (state.feedback || "");',
      '    fbEl.textContent = fbMsg;',
      '    fbEl.hidden = !fbMsg;',
      '  }',
      '  var alertBox = $("pw-alerts"); clear(alertBox);',
      '  if(state.alerts.length){',
      '    alertBox.appendChild(el("h3", "", "Teacher check-in queue (" + state.alerts.length + ")"));',
      '    state.alerts.forEach(function(a){',
      '      var card = el("div", "pw-alert-item");',
      '      card.setAttribute("data-pw-alert", a.id);',
      '      card.appendChild(el("p", "pw-alert-title", "Step " + a.step + " — " + a.skillName + (a.word ? " (" + a.word + ")" : "")));',
      '      if(a.prompt) card.appendChild(el("p", "pw-meta", "Prompt: " + a.prompt + (a.stimulus ? " · " + a.stimulus : "")));',
      '      var picked = [];',
      '      if(a.firstResponse) picked.push("First choice: " + a.firstResponse);',
      '      if(a.checkResponse && a.checkResponse !== a.firstResponse) picked.push("Check choice: " + a.checkResponse);',
      '      else if(!a.firstResponse && a.checkResponse) picked.push("Choice: " + a.checkResponse);',
      '      if(picked.length) card.appendChild(el("p", "pw-meta", picked.join(" · ")));',
      '      if(a.ruleTitle || a.ruleBody) card.appendChild(el("p", "pw-hint", "Rule tip" + (a.ruleTitle ? " (" + a.ruleTitle + ")" : "") + ": " + (a.ruleBody || a.ruleTitle)));',
      '      var unlockBtn = el("button", "pw-btn pw-alert-unlock", "Teacher: unlock skill");',
      '      unlockBtn.type = "button";',
      '      unlockBtn.setAttribute("data-pw-unlock", a.id);',
      '      unlockBtn.addEventListener("click", function(){ unlockAlert(a.id); });',
      '      card.appendChild(unlockBtn);',
      '      alertBox.appendChild(card);',
      '    });',
      '  }',
      '  if(state.celebration){',
      '    var cel = el("div", "pw-celebration"); cel.setAttribute("data-pw-celebration", "1");',
      '    cel.appendChild(el("h2", "", state.celebration.title));',
      '    cel.appendChild(el("p", "", state.celebration.body));',
      '    cel.appendChild(buildSessionRecap());',
      '    var cBar = el("div", "pw-bar");',
      '    var cont = el("button", "pw-step is-active", "Continue"); cont.type = "button";',
      '    cont.addEventListener("click", function(){ state.celebration=null; state.feedback=""; render(); focusQuestion(); });',
      '    cBar.appendChild(cont);',
      '    if(state.celebration.step){',
      '      var certBtn = el("button", "", "Preview & Print Certificate"); certBtn.type = "button";',
      '      certBtn.setAttribute("data-cert-step", String(state.celebration.step));',
      '      certBtn.addEventListener("click", function(){ openCertSheet(state.celebration.step, certBtn); });',
      '      cBar.appendChild(certBtn);',
      '    }',
      '    cel.appendChild(cBar); stage.appendChild(cel); return;',
      '  }',
      '  var ms = milestoneInfo(state.step);',
      '  var complete=stepItems(ms.step).filter(function(x){return state.independent.indexOf(x.id)>=0;}).length;',
      '  var meterLabel = "", meterPct = 0;',
      '  if(state.book && DATA.books[state.step]){',
      '    var bLen = DATA.books[state.step].pages.length || 4, bCur = Math.min(bLen, (state.bookPages[state.step]||0)+1);',
      '    meterLabel = "Mini-Book · Page " + bCur + " of " + bLen; meterPct = Math.round((bCur/bLen)*100);',
      '  } else if(state.story && state.story.cap){',
      '    var sLen = state.story.cap.questions.length || 2, sCur = Math.min(sLen, state.story.index+1);',
      '    meterLabel = "Story Check · Question " + sCur + " of " + sLen; meterPct = Math.round((sCur/sLen)*100);',
      '  } else if(state.warmUp){',
      '    var wLen = state.warmUp.cards.length || 1, wCur = state.warmUp.done ? wLen : Math.min(wLen, state.warmUp.idx+1);',
      '    meterLabel = "Warm-Up · Card " + wCur + " of " + wLen; meterPct = Math.round((wCur/wLen)*100);',
      '  } else {',
      '    var gTot = Math.max(1, goal(ms.step)), gCur = Math.min(complete, gTot);',
      '    meterLabel = "Step " + ms.step + " · " + gCur + " of " + gTot; meterPct = Math.round((gCur/gTot)*100);',
      '  }',
      '  var meter = el("div", "pw-stage-meter");',
      '  var mLbl = el("span", "pw-stage-meter-label", meterLabel); mLbl.id = "pw-stage-meter-label";',
      '  var mTrack = el("div", "pw-bar-track"); mTrack.setAttribute("role", "progressbar"); mTrack.setAttribute("aria-valuemin", "0"); mTrack.setAttribute("aria-valuemax", "100"); mTrack.setAttribute("aria-valuenow", String(meterPct)); mTrack.setAttribute("aria-labelledby", "pw-stage-meter-label");',
      '  mTrack.appendChild(el("div", "pw-bar-fill pw-pct-" + pctBucket(meterPct)));',
      '  meter.appendChild(mLbl); meter.appendChild(mTrack); stage.appendChild(meter);',
      '  if(state.completedSteps.length || state.booksFinished.length || state.storiesPassed.length){',
      '    var bBar = el("div", "pw-badges-bar"); bBar.setAttribute("aria-label", "Earned badges");',
      '    state.completedSteps.forEach(function(st){',
      '      var bBtn = el("button", "pw-badge-pill is-cert", "Step "+st+" Badge ✓ · Certificate"); bBtn.type = "button"; bBtn.setAttribute("data-cert-step", String(st));',
      '      bBtn.addEventListener("click", function(){ openCertSheet(st, bBtn); }); bBar.appendChild(bBtn);',
      '    });',
      '    if(state.storiesPassed.length) bBar.appendChild(el("span", "pw-badge-pill", "Stories passed: " + state.storiesPassed.length));',
      '    if(state.booksFinished.length) bBar.appendChild(el("span", "pw-badge-pill", "Mini-Books finished: " + state.booksFinished.length));',
      '    stage.appendChild(bBar);',
      '  }',
      '  stage.appendChild(el("p","pw-meta", "Step "+ms.step+" · "+complete+(complete<goal(ms.step)?" of "+goal(ms.step):"")+" on your own"));',
      '  if(DATA.homeIntro){',
      '    var biBox = el("div", "pw-bilingual");',
      '    biBox.setAttribute("data-pw-bilingual", "1");',
      '    biBox.setAttribute("dir", DATA.homeDir === "rtl" ? "rtl" : "ltr");',
      '    if(DATA.homeLanguage && DATA.homeLanguage !== "en") biBox.setAttribute("lang", DATA.homeLanguage);',
      '    if(DATA.homeHeading || DATA.homeLangName) biBox.appendChild(el("p", "pw-bilingual-head", DATA.homeHeading || ("Directions (" + DATA.homeLangName + ")")));',
      '    biBox.appendChild(el("p", "", DATA.homeIntro));',
      '    stage.appendChild(biBox);',
      '  }',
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
      '      if(!wc.guidedPreview && wc.stimulus) wbox.appendChild(el("div", "pw-stim", wc.stimulus));',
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
      '    stage.appendChild(buildSessionRecap());',
      '    if(state.completedSteps.indexOf(state.step) >= 0){',
      '      var doneCert = el("button", "pw-primary", "Preview & Print Certificate"); doneCert.type = "button"; doneCert.setAttribute("data-cert-step", String(state.step));',
      '      doneCert.addEventListener("click", function(){ openCertSheet(state.step, doneCert); });',
      '      stage.appendChild(doneCert);',
      '    }',
      '    stage.appendChild(el("p","","Save your results. You can read a mini-book, try a Story Check or choose another step in Reading tools.")); return;',
      '  }',
      '  if(br.practice) stage.appendChild(el("p","pw-hint","Try again for practice. Your score stays the same.")).setAttribute("data-pw-retry","1");',
      '  var shown=br.phase;',
      '  if(it.pictureChoices){',
      '    reader.pictures(stage,it,shown,function(n){ handleChoice(n,br,shown); },function(){ br.listenRequested=true; });',
      '  } else if(br.phase === "micro_lesson"){',
      '    var ml = it.microLesson;',
      '    var examples = Array.isArray(ml.workedExamples) ? ml.workedExamples : [];',
      '    var curStep = Math.max(0, Math.min(2, Number(state.lessonStep)||0)); state.lessonStep = curStep;',
      '    var curEx = Math.max(0, Math.min(Math.max(0, examples.length - 1), Number(state.lessonExIdx)||0)); state.lessonExIdx = curEx;',
      '    var box = el("section", "pw-lesson");',
      '    box.appendChild(el("h2", "", "30-Second Mini-Lesson: " + ml.ruleTitle));',
      '    var stepBar = el("div", "pw-lesson-steps"); stepBar.setAttribute("role", "group"); stepBar.setAttribute("aria-label", "Mini-lesson steps");',
      '    [[0,"1. Rule"],[1, examples.length ? ("2. Examples ("+(curEx+1)+"/"+examples.length+")") : "2. Examples"],[2,"3. Quick Check"]].forEach(function(sd){',
      '      var sb = el("button", "pw-lesson-step-pill" + (curStep===sd[0] ? " is-active" : ""), sd[1]); sb.type = "button";',
      '      sb.setAttribute("data-lesson-step", String(sd[0])); sb.setAttribute("aria-pressed", curStep===sd[0] ? "true" : "false");',
      '      sb.addEventListener("click", function(){ state.lessonStep = sd[0]; render(); var focusPill = document.querySelector("[data-lesson-step=\\""+sd[0]+"\\"]"); if(focusPill) focusPill.focus(); });',
      '      stepBar.appendChild(sb);',
      '    });',
      '    box.appendChild(stepBar);',
      '    var ruleSec = el("div", "pw-lesson-section" + (curStep===0 ? " is-active-lesson-step" : "")); ruleSec.setAttribute("data-lesson-panel", "0");',
      '    var ruleP = el("p", ""); appendHighlightedPattern(ruleP, ml.ruleBody); ruleSec.appendChild(ruleP);',
      '    if(curStep===0 && examples.length){',
      '      var toEx = el("button", "", "Next: See examples"); toEx.type = "button";',
      '      toEx.addEventListener("click", function(){ state.lessonStep = 1; render(); var focusPill = document.querySelector("[data-lesson-step=\\"1\\"]"); if(focusPill) focusPill.focus(); });',
      '      ruleSec.appendChild(toEx);',
      '    }',
      '    box.appendChild(ruleSec);',
      '    var exSec = el("div", "pw-lesson-section" + (curStep===1 ? " is-active-lesson-step" : "")); exSec.setAttribute("data-lesson-panel", "1");',
      '    examples.forEach(function(ex, exIdx){',
      '      var exRow = el("div", "pw-ex-row" + (exIdx===curEx ? " is-current-ex" : ""));',
      '      var exP = el("p", "pw-ex"); appendHighlightedPattern(exP, ex.word + " -> " + ex.breakdown + " (" + ex.cue + ")"); exRow.appendChild(exP);',
      '      var hearEx = el("button", "", "Hear example"); hearEx.type = "button";',
      '      hearEx.addEventListener("click", function(){ state.lessonStep = 1; state.lessonExIdx = exIdx; speakOfflineText(ex.word + ". " + ex.breakdown + ". " + ex.cue); });',
      '      exRow.appendChild(hearEx); exSec.appendChild(exRow);',
      '    });',
      '    if(examples.length > 1){',
      '      var exNav = el("div", "pw-bar");',
      '      var exPrev = el("button", "", "Previous example"); exPrev.type = "button"; exPrev.id = "pw-lesson-ex-prev"; exPrev.disabled = curEx <= 0;',
      '      exPrev.addEventListener("click", function(){ state.lessonStep = 1; state.lessonExIdx = Math.max(0, curEx - 1); render(); var f = $(state.lessonExIdx > 0 ? "pw-lesson-ex-prev" : "pw-lesson-ex-next") || document.querySelector("[data-lesson-step=\\"1\\"]"); if(f) f.focus(); });',
      '      var exNext = el("button", "", "Next example"); exNext.type = "button"; exNext.id = "pw-lesson-ex-next"; exNext.disabled = curEx >= examples.length - 1;',
      '      exNext.addEventListener("click", function(){ state.lessonStep = 1; state.lessonExIdx = Math.min(examples.length - 1, curEx + 1); render(); var f = $(state.lessonExIdx < examples.length - 1 ? "pw-lesson-ex-next" : "pw-lesson-ex-prev") || document.querySelector("[data-lesson-step=\\"1\\"]"); if(f) f.focus(); });',
      '      exNav.appendChild(exPrev); exNav.appendChild(exNext); exSec.appendChild(exNav);',
      '    }',
      '    if(curStep===1){',
      '      var toChk = el("button", "pw-primary", "Next: Try Quick Check"); toChk.type = "button"; toChk.id = "pw-lesson-to-check";',
      '      toChk.addEventListener("click", function(){ state.lessonStep = 2; render(); var fc = document.querySelector("[data-pw-choice=\\"0\\"]") || document.querySelector("[data-lesson-step=\\"2\\"]"); if(fc) fc.focus(); });',
      '      exSec.appendChild(toChk);',
      '    }',
      '    box.appendChild(exSec);',
      '    var chkSec = el("div", "pw-lesson-section" + (curStep===2 ? " is-active-lesson-step" : "")); chkSec.setAttribute("data-lesson-panel", "2");',
      '    chkSec.appendChild(el("h3", "", "Try one more: " + ml.checkPrompt));',
      '    var mlStim = el("div", "pw-stim"); appendHighlightedPattern(mlStim, ml.checkStimulus); chkSec.appendChild(mlStim);',
      '    var row = el("div", "pw-choices");',
      '    ml.checkChoices.forEach(function(c, i){ var btn = el("button", "pw-choice", c); btn.type="button"; btn.setAttribute("data-pw-choice", String(i)); btn.setAttribute("aria-keyshortcuts", String(i+1)); btn.addEventListener("click", function(){ if(btn.isConnected) handleChoice(i,br,shown); }); row.appendChild(btn); });',
      '    chkSec.appendChild(row); box.appendChild(chkSec); stage.appendChild(box);',
      '  } else {',
      '    stage.appendChild(el("h2", "", it.prompt));',
      '    if(!it.guidedPreview || br.phase === "guided") stage.appendChild(el("div", "pw-stim", it.stimulus));',
      '    if(br.phase === "guided"){',
      '      var cueP = el("p", "pw-cue"); cueP.appendChild(document.createTextNode("Visual clue: ")); appendHighlightedPattern(cueP, it.visualCue); stage.appendChild(cueP);',
      '      var hintP = el("p", "pw-hint"); hintP.appendChild(document.createTextNode("Tip: ")); appendHighlightedPattern(hintP, it.guidedHint); stage.appendChild(hintP);',
      '      if(br.targetedClue){',
      '        var tcBox = el("div", "pw-targeted-clue"); tcBox.setAttribute("data-pw-targeted-clue", "1");',
      '        tcBox.appendChild(el("strong", "", "Closer look: ")); appendHighlightedPattern(tcBox, br.targetedClue);',
      '        stage.appendChild(tcBox);',
      '      }',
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
      'function cleanOfflineSpeech(raw){',
      '  return String(raw||"")',
      '    .replace(/\\[([^\\]]+)\\]/g,"$1")',
      '    .replace(/\\s*·\\s*/g,", ")',
      '    .replace(/\\s*->\\s*/g," becomes ")',
      '    .replace(/\\s*<->\\s*/g," opposite of ")',
      '    .replace(/(^|[^a-zA-Z0-9])\\/([a-zA-Z]{1,4})\\/(?![a-zA-Z0-9])/g,"$1sound $2")',
      '    .replace(/([a-zA-Z][a-zA-Z0-9\'-]*)\\s*\\/\\s*(?=[a-zA-Z])/g,"$1 or ")',
      '    .replace(/___+/g,"blank")',
      '    .replace(/\\s+/g," ")',
      '    .trim();',
      '}',
      'function speakOfflineText(raw){',
      '  stopPlayback();',
      '  var txt=cleanOfflineSpeech(raw);',
      '  if(!txt) return false;',
      '  function unavailable(){',
      '    $("pw-stop").hidden=true;',
      '    $("pw-audio-status").textContent="This question needs an installed English voice. Read along or ask someone to read with you.";',
      '  }',
      '  $("pw-stop").hidden=false;',
      '  if(!readLocal(txt,function(){$("pw-stop").hidden=true;},unavailable)){ unavailable(); return false; }',
      '  return true;',
      '}',
      'function speakNow(){',
      '  if(storyReader){storyReader.listen();return;}',
      '  if(reader.listen()) return;',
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
      '  speakOfflineText(txt);',
      '}',
      '$("pw-stop").addEventListener("click",stopPlayback);',
      'window.addEventListener("pagehide",stopPlayback);',
      '$("pw-listen").addEventListener("click", speakNow);',
      '$("pw-zen").addEventListener("click", function(){ state.zenMode = !state.zenMode; applyZen(); saveTabState(); });',
      '$("pw-slow").addEventListener("click", function(){ state.slowPace = !state.slowPace; this.setAttribute("aria-pressed", state.slowPace ? "true" : "false"); saveTabState(); });',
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
      '$("pw-big").addEventListener("click", function(){ state.bigText = document.body.classList.toggle("is-big"); this.setAttribute("aria-pressed", String(state.bigText)); saveTabState(); });',
      '$("pw-hc").addEventListener("click", function(){ state.highContrast = document.body.classList.toggle("is-hc"); this.setAttribute("aria-pressed", String(state.highContrast)); saveTabState(); });',
      'if($("pw-wide")) $("pw-wide").addEventListener("click", function(){ state.wideSpacing = document.body.classList.toggle("is-wide"); this.setAttribute("aria-pressed", String(state.wideSpacing)); saveTabState(); });',
      '$("pw-csv").addEventListener("click", exportCsv);',
      '$("pw-json").addEventListener("click", exportJson);',
      'document.addEventListener("keydown", function(e){',
      '  if(e.defaultPrevented || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;',
      '  var tag = e.target && e.target.tagName;',
      '  if(tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;',
      '  if(e.key === "Escape"){',
      '    if($("pw-cert-sheet") && !$("pw-cert-sheet").hidden){ e.preventDefault(); closeCertSheet(true); }',
      '    else if($("pw-tools") && $("pw-tools").open){ e.preventDefault(); $("pw-tools").open = false; var ts = $("pw-tools").querySelector("summary"); if(ts) ts.focus(); }',
      '    else if(state.celebration){ state.celebration = null; render(); focusQuestion(); }',
      '    else if(state.book){ closeBook(false); }',
      '    else if(state.story){ state.story = null; state.feedback = ""; render(); $("pw-story").focus(); }',
      '    else if(state.warmUp){ state.warmUp = null; render(); focusQuestion(); }',
      '  }',
      '  else if($("pw-cert-sheet") && !$("pw-cert-sheet").hidden){ return; }',
      '  else if(e.key === "ArrowLeft" && state.book){ var prevB = $("pw-book-prev"); if(prevB && !prevB.disabled){ e.preventDefault(); prevB.click(); } }',
      '  else if(e.key === "ArrowRight" && state.book){ var nextB = $("pw-book-next"); if(nextB && !nextB.disabled){ e.preventDefault(); nextB.click(); } }',
      '  else if(e.key === "r" || e.key === "R"){ e.preventDefault(); speakNow(); }',
      '  else if(e.key === "h" || e.key === "H"){',
      '    e.preventDefault();',
      '    var helpBtn = document.querySelector("[data-pw-help=\\"1\\"]");',
      '    if(helpBtn && !state.book && !state.story && !state.warmUp && !state.celebration){ helpBtn.click(); }',
      '    else if(state.activeItem && state.branch && state.branch.phase === "guided"){ speakOfflineText("Clue: " + (state.activeItem.visualCue || "") + ". " + (state.activeItem.guidedHint || "")); }',
      '    else { speakNow(); }',
      '  }',
      '  else if(/^[1-4]$/.test(e.key) && state.warmUp && !state.warmUp.done){ var wb = document.querySelector("[data-wu-choice=\\""+(Number(e.key)-1)+"\\"]"); if(wb) wb.click(); }',
      '  else if(/^[1-4]$/.test(e.key) && !state.celebration && !state.warmUp && !state.book){ var pb = document.querySelector("[data-pw-choice=\\""+(Number(e.key)-1)+"\\"]"); if(pb) pb.click(); }',
      '});',
      'if(restoreTabState() && !state.feedback) state.feedback = "Resumed your progress in this tab.";',
      'document.body.classList.toggle("is-wide", !!state.wideSpacing);',
      'if($("pw-wide")) $("pw-wide").setAttribute("aria-pressed", state.wideSpacing ? "true" : "false");',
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
      '.pw-pattern-hl{background:#fef08a;color:#1e293b;padding:.05em .28em;border-radius:4px;font-weight:800}',
      'body.is-hc .pw-pattern-hl{background:#ff0;color:#000}',
      '.pw-ex{font-weight:600;margin:.35rem 0}',
      '.pw-status{padding:.6rem .85rem;border-radius:8px;background:#f1f5f9;font-weight:600}',
      '.pw-meta{font-size:.9rem;color:#475569;margin-top:0}',
      '.pw-note{font-size:.85rem;color:#475569;margin-top:1.5rem}',
      '.pw-bilingual{background:#eef7f5;border-left:4px solid #0f766e;border-radius:10px;padding:.65rem .9rem;margin:.5rem 0 .85rem}',
      '.pw-bilingual[dir="rtl"]{border-left:none;border-right:4px solid #0f766e;text-align:right}',
      '.pw-bilingual-head{font-weight:700;margin:0 0 .2rem;font-size:.92em}',
      '.pw-bilingual p{margin:0}',
      'body.is-hc .pw-bilingual{background:#111;color:#fff;border-color:#ff0}',
      '.pw-alert-item{border-top:1px solid #d6d3cd;padding:.75rem 0}',
      '.pw-alert-item:first-of-type{border-top:none;padding-top:0}',
      '.pw-alert-title{font-weight:700;margin:0 0 .25rem}',
      '.pw-alert-unlock{margin-top:.45rem}',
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
      '.pw-stage-meter{display:flex;flex-wrap:wrap;align-items:center;gap:.55rem;margin-bottom:.65rem;padding:.45rem .65rem;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc}',
      '.pw-stage-meter-label{font-size:.86rem;font-weight:700;color:#1e293b}',
      '.pw-bar-track{flex:1 1 8rem;height:10px;border-radius:99px;background:#e2e8f0;overflow:hidden}',
      '.pw-bar-fill{height:100%;background:#0f766e;border-radius:99px;width:0%}',
      '.pw-pct-0{width:0%}.pw-pct-5{width:5%}.pw-pct-10{width:10%}.pw-pct-15{width:15%}.pw-pct-20{width:20%}.pw-pct-25{width:25%}.pw-pct-30{width:30%}.pw-pct-35{width:35%}.pw-pct-40{width:40%}.pw-pct-45{width:45%}.pw-pct-50{width:50%}.pw-pct-55{width:55%}.pw-pct-60{width:60%}.pw-pct-65{width:65%}.pw-pct-70{width:70%}.pw-pct-75{width:75%}.pw-pct-80{width:80%}.pw-pct-85{width:85%}.pw-pct-90{width:90%}.pw-pct-95{width:95%}.pw-pct-100{width:100%}',
      '.pw-targeted-clue{margin:.55rem 0;padding:.55rem .8rem;border-radius:8px;border-left:4px solid #0f766e;background:#f0fdfa;color:#1e293b;font-size:.96rem}',
      '.pw-lesson-steps{display:flex;flex-wrap:wrap;gap:.4rem;margin:.5rem 0 .7rem}',
      '.pw-lesson-step-pill{min-height:44px;padding:.35rem .75rem;border-radius:99px;border:1.5px solid #94a3b8;background:#fff;font-size:.88rem}',
      '.pw-lesson-step-pill.is-active{background:#0f766e;border-color:#0f766e;color:#fff}',
      '.pw-lesson-section{padding:.6rem .75rem;border-radius:10px;border:2px solid transparent;background:rgba(255,255,255,.55);margin-bottom:.55rem}',
      '.pw-lesson-section.is-active-lesson-step{border-color:#0f766e;background:#fff}',
      '.pw-ex-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.45rem;padding:.4rem .55rem;border-radius:8px;border:1px solid #cbd5e1;background:#fff;margin:.35rem 0}',
      '.pw-ex-row.is-current-ex{border-color:#0f766e;background:#f0fdfa}',
      '.pw-badges-bar{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:.6rem}',
      '.pw-badge-pill{display:inline-flex;align-items:center;padding:.25rem .65rem;border-radius:99px;border:1px solid #15803d;background:#dcfce7;color:#166534;font-size:.82rem;font-weight:700}',
      '.pw-badge-pill.is-cert{min-height:44px;cursor:pointer}',
      '.pw-session-recap-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(8rem,100%),1fr));gap:.5rem;margin:.6rem 0}',
      '.pw-session-recap-stat{padding:.55rem .7rem;border-radius:10px;border:1px solid #cbd5e1;background:#fff}',
      '.pw-session-recap-stat strong{display:block;font-size:1.25rem;color:#0f766e}',
      '.pw-session-recap-stat span{display:block;font-size:.82rem;color:#475569}',
      '.pw-cert-frame{border:4px double #0f766e;border-radius:14px;padding:1.25rem;text-align:center;background:#fffdf8;margin-bottom:.75rem}',
      '.pw-kbd-hint{margin:.75rem 0 0;font-size:.84rem}',
      'body.is-wide .pw-card :is(h2,h3,p,li,.pw-stim,.pw-choice,.pw-cue,.pw-hint,.pw-targeted-clue,.pw-capstone-passage,.pw-evidence-sentence,.pw-book-word,.pw-status){line-height:1.6;letter-spacing:.12em;word-spacing:.16em;overflow-wrap:anywhere}',
      'body.is-wide .pw-card :is(p,.pw-stim,.pw-cue,.pw-targeted-clue){margin-bottom:1.3em}',
      'body.is-wide svg,body.is-wide svg *{letter-spacing:normal;word-spacing:normal}',
      'body.is-hc .pw-stage-meter,body.is-hc .pw-targeted-clue,body.is-hc .pw-lesson-section,body.is-hc .pw-ex-row,body.is-hc .pw-badge-pill,body.is-hc .pw-session-recap-stat,body.is-hc .pw-cert-frame{background:#000;color:#fff;border-color:#ff0}',
      'body.is-hc .pw-bar-track{background:#1a1a1a;border:1px solid #ff0}body.is-hc .pw-bar-fill{background:#ff0}body.is-hc .pw-session-recap-stat strong{color:#ff0}body.is-hc .pw-lesson-step-pill.is-active{background:#ff0;color:#000;border-color:#ff0}',
      'body.is-hc button,body.is-hc summary{background:black;color:white;border-color:#ff0}body.is-hc button:focus-visible,body.is-hc summary:focus-visible{outline:3px solid #fff;outline-offset:2px}',
      'body.is-hc .pw-step.is-active,body .pw-card .is-speaking,body.is-hc .pw-card .is-speaking{background:#ffebae;color:#241502;outline:3px solid #ac640c;outline-offset:1px}',
      'body.is-hc .pw-card .is-speaking{outline-color:white}button{touch-action:manipulation}button:focus-visible.is-speaking{outline-style:double;outline-width:5px}',
      '@media print{.pw-top,.pw-no-print,#pw-save-status,#pw-audio-status,.pw-note,.pw-kbd-hint{display:none!important}body.is-cert-print #pw-feedback,body.is-cert-print #pw-stage,body.is-cert-print #pw-alerts{display:none!important}#pw-cert-sheet:not([hidden]){display:block!important;border:0;padding:0;margin:0}}',
      '@media(max-width:36rem){body{padding:.6rem}.pw-card{padding:.75rem;margin:.65rem 0}.pw-top h1{font-size:1.08em}.pw-bar{gap:.35rem}.pw-top button,.pw-top summary{padding:.36rem .55rem}.pw-picture-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:.55rem}.pw-picture svg{max-height:13vh}.pw-card h2{font-size:1.16em}.pw-stim{font-size:1.25em}.pw-pictures .pw-primary{width:100%}}',
      '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}',
    ].join('');

    return [
      '<!doctype html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; object-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; media-src data:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">',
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
      '<button type="button" id="pw-slow" aria-pressed="' + (payload.slowPace ? 'true' : 'false') + '">Calm pace (0.85x)</button>',
      '<button type="button" id="pw-warmup">Warm-Up</button>',
      '<button type="button" id="pw-big" aria-pressed="false">Larger text</button>',
      '<button type="button" id="pw-hc" aria-pressed="false">High contrast</button>',
      '<button type="button" id="pw-wide" aria-pressed="' + (payload.wideSpacing ? 'true' : 'false') + '">Wider spacing</button>',
      '<button type="button" id="pw-csv" class="pw-teacher-only" disabled>Save results (.csv)</button>',
      '</div>',
      '<nav id="pw-map" class="pw-bar" aria-label="Included milestones"></nav></details></div>',
      '</header>',
      '<p id="pw-save-status" role="status"></p>',
      '<p id="pw-audio-status" role="status"></p>',
      '<p id="pw-feedback" class="pw-status" role="status" aria-live="polite" hidden></p>',
      '<section id="pw-stage" class="pw-card"></section>',
      '<section id="pw-cert-sheet" class="pw-card pw-cert-sheet" tabindex="-1" aria-label="Printable Milestone Certificate" hidden></section>',
      '<section id="pw-alerts" class="pw-card" aria-live="polite"></section>',
      '<p class="pw-kbd-hint pw-meta">Shortcuts: <strong>1–4</strong> choose · <strong>R</strong> listen · <strong>H</strong> clue · <strong>Esc</strong> close</p>',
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
