// Take-home adapter: Sound Sort (sound_sort).
// App: board built at setup by WS_CORE.buildSoundSort over the whole pack +
// WS_CORE.knownWords (word_sounds_setup_source.jsx:4699-4703, kept only for
// English packs). The player re-checks it with WS_CORE.validSoundBoard and
// rebuilds it from soundSortMatches when it fails (computeSoundSortItem,
// word_sounds_module.js:7175-7186); no board = learner skip (7393-7404).
// Opening sequence: sound_match_start|end (or "Find words that start|end with
// the sound") -> the target sound -> "as in" -> the word (16648-16705), then
// every chip in order once the instruction is done (WordFamiliesView,
// 10176-10240). Grading (WordFamiliesView.handleWordClick, 10247-10277): a
// member tap marks it found, all members found = correct; a distractor tap is
// a wrong attempt; find-all budget maxAttempts = max(2, distractors + 1)
// (20494-20504, checkAnswer 17126-17134).
// 2026-11-13 parity: the app's sound-only choices are now cards (a tap plays and selects, a
// large Check submits, a missed card is crossed out: 94704af0e4). The file keeps two buttons
// per choice, Listen first, then Choose, in every activity, as Find Sounds always had them
// (hear, then choose).
// The app does not trim a find-all board; neither does a packet.

// Words this export has shown prepare() so far (the app's pool is the whole
// pack; prepare sees one word at a time).
var seen = { key: null, words: [] };

module.exports = {
  id: 'sound_sort',
  title: 'Sound Sort',
  labels: {
    sound_sort_heading_first: 'Starts with {sound}',
    sound_sort_heading_last: 'Ends with {sound}',
    sound_sort_heading_first_hidden: 'Starts with the sound you hear',
    sound_sort_heading_last_hidden: 'Ends with the sound you hear',
    sound_sort_instruction: 'Tap each word to hear it. Find the ones that match!',
    // 2026-11-13: without letters the choices say "Option 1": a tap on one chooses it, so "tap to hear" was wrong.
    sound_sort_instruction_listen: 'Press Listen to hear each word. Then choose every one that matches.',
    sound_sort_instruction_letters: 'Find all words that match: {family}',
    sound_sort_found: '{found} of {total} found',
    sound_sort_listen: 'Listen',
    sound_sort_listen_option: 'Listen to option {n}',
    sound_sort_listen_word: 'Listen to {word}',
    sound_sort_choose_option: 'Choose option {n}',
    sound_sort_choose_word: 'Choose {word}',
    sound_sort_option_n: 'Option {n}',
    sound_sort_hear_all: 'Hear all',
    sound_sort_found_mark: '(found)',
    sound_sort_answer_mark: '(matches)',
    sound_sort_match: 'Yes, that one matches! {found} of {total} found.',
    sound_sort_match_word: 'Yes, {word} matches! {found} of {total} found.',
    sound_sort_no_match: 'That word does not match the sound. Keep looking!',
    sound_sort_no_match_word: '{word} does not match the sound. Keep looking!',
    sound_sort_correct: 'All matched! You found every word.',
    sound_sort_missed: 'The words that match are: {words}. Listen.',
    sound_sort_missed_no_letters: 'Here are the words that match. Listen.',
    sound_sort_di_first_cue: 'Listen closely to the very first sound of each word before choosing.',
    sound_sort_di_last_cue: 'Listen closely to the very last sound of each word before choosing.',
  },
  prepare: function (w, env) {
    if (seen.key !== env.packClip) seen = { key: env.packClip, words: [] };
    seen.words.push(w);
    // Setup builds Sound Sort only for English packs (setup_source.jsx:4700).
    if (!env.isEnglish) return { missing: ['english_only'] };
    var core = env.core;
    var word = String(env.word).trim().toLowerCase();
    var fullPack = Array.isArray(env.packWords) ? env.packWords : null;
    var pool = (fullPack || seen.words).concat(core.knownWords || []);
    var prepared = w.activityItems && w.activityItems.sound_sort;
    if (!prepared && !fullPack) return { missing: ['board'] };
    var board = null;
    if (core.validSoundBoard(prepared, word, pool)) board = prepared;
    else if (fullPack) {
      // The app's rebuild (computeSoundSortItem): only with the whole pack,
      // or the board could differ from the one the app shows.
      var ai = w.soundSortMatches || null;
      var seed = word.split('').reduce(function (n, c) { return n + c.charCodeAt(0); }, 0);
      board = core.buildSoundSort({ word: word, phonemes: w.phonemes, pool: pool,
        mode: (ai && ai.position) || (seed % 2 === 0 ? 'first' : 'last'),
        matches: (ai && ai.words) || [], distractors: (ai && ai.distractors) || [],
        targetSound: ai && ai.phoneme, teacherEdited: !!(ai && ai.teacherEdited) });
    } else if (prepared && core.validSoundBoard(Object.assign({}, prepared, { teacherEdited: true }), word, pool)) {
      // Pack words later in the list are not visible yet. Accept the setup
      // board when its shape is valid and nothing we CAN check contradicts it
      // (a word not yet seen and not in the edge dictionary is unknown here,
      // and setup only places words whose edge sound it knew).
      var data = {};
      seen.words.forEach(function (p) { var k = String((p && (p.word || p.targetWord || p.term)) || '').trim().toLowerCase(); if (k) data[k] = p; });
      var key = core.soundKey(prepared.targetChar);
      var soundOf = function (x) { return core.edgeSound(x, prepared.mode, (data[x] || {}).phonemes); };
      var own = soundOf(word);
      var agrees = function (x, yes) { var s = soundOf(x); if (s == null) return !data[x]; return (core.soundKey(s) === key) === yes; };
      if (prepared.teacherEdited || (own != null && core.soundKey(own) === key &&
          prepared.options.every(function (x) { return agrees(String(x).trim().toLowerCase(), true); }) &&
          prepared.distractors.every(function (x) { return agrees(String(x).trim().toLowerCase(), false); }))) board = prepared;
    }
    if (!board) return { missing: ['sound_review_required'] };
    var mode = board.mode === 'last' ? 'last' : 'first';
    var sound = env.label(board.targetChar);
    if (!sound) return { missing: ['board'] };
    var missing = [];
    var wordAudio = env.wordClip(env.word);
    if (!wordAudio) missing.push('word');
    var prompt = env.bankClip('instructions', mode === 'first' ? 'sound_match_start' : 'sound_match_end') ||
      env.packClip(mode === 'first' ? 'Find words that start with the sound' : 'Find words that end with the sound');
    if (!prompt) missing.push('question');
    var soundAudio = env.phonemeClip(sound);
    if (!soundAudio) missing.push('/' + sound + '/');
    var asIn = env.bankClip('instructions', 'as_in') || env.packClip('as in');
    if (!asIn) missing.push('as in');
    var chips = [];
    var add = function (text, member) {
      text = String(text == null ? '' : text);
      if (!text.trim() || chips.some(function (c) { return c.text === text; })) return;
      var clip = env.wordClip(text);
      if (!clip) missing.push('word:' + text.trim().toLowerCase());
      chips.push({ text: text, audio: clip, member: member });
    };
    (board.options || []).forEach(function (t) { add(t, true); });
    (board.distractors || []).forEach(function (t) { add(t, false); });
    if (!chips.some(function (c) { return c.member; })) return { missing: ['board'] };
    if (missing.length) return { missing: missing };
    // The app shuffles the chips on every mount; the file keeps one fixed,
    // word-seeded order so a resumed item looks the same.
    var s = 0;
    for (var i = 0; i < word.length; i++) s = (Math.imul(s, 31) + word.charCodeAt(i)) >>> 0;
    for (var j = chips.length - 1; j > 0; j--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; var k = s % (j + 1); var tmp = chips[j]; chips[j] = chips[k]; chips[k] = tmp; }
    var members = chips.filter(function (c) { return c.member; });
    return { item: {
      mode: mode, sound: sound, chips: chips, wordAudio: wordAudio,
      instruction: [prompt, soundAudio, asIn, wordAudio],
      maxAttempts: Math.max(2, (board.distractors || []).length + 1),
      target: members.map(function (c) { return c.text; }).join(', '),
      answerAudio: members.map(function (c) { return c.audio; }),
    } };
  },
  // Shared find-all board (identical in word_families.js). The label prefix
  // comes from the item id the shell assigns ("<activity>-<n>").
  render: function (item, ctx) {
    var P = item.mode === 'rime' ? 'word_families_' : 'sound_sort_';
    var T = function (key, params) { return ctx.fmt(ctx.L[P + key] || '', params); };
    var doc = ctx.root.ownerDocument;
    var win = doc.defaultView;
    var cards = [];
    var found = [];
    var total = item.chips.filter(function (c) { return c.member; }).length;
    var token = 0;
    var timer = null;
    var watchingStop = false;
    var clearTimer = function () {
      if (timer != null) { try { win.clearTimeout(timer); } catch (_) {} timer = null; }
    };
    var mark = function (index) {
      cards.forEach(function (c, i) {
        if (i === index) c.box.setAttribute('data-hearing', String(i + 1));
        else c.box.removeAttribute('data-hearing');
      });
    };
    var onDocStop = function (e) {
      if (!ctx.root.isConnected || (e && e.target && e.target.closest && e.target.closest('[data-player-stop-audio]'))) halt();
    };
    var onDocKey = function (e) {
      if (!ctx.root.isConnected) { halt(); return; }
      if (!e || e.repeat || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      var k = String(e.key || '');
      if (k === 'Escape' || k === 'Esc') halt();
    };
    var watchStop = function (on) {
      if (!doc || !doc.addEventListener || watchingStop === on) return;
      watchingStop = on;
      if (on) { doc.addEventListener('click', onDocStop, true); doc.addEventListener('keydown', onDocKey, true); }
      else { doc.removeEventListener('click', onDocStop, true); doc.removeEventListener('keydown', onDocKey, true); }
    };
    var halt = function () { token++; clearTimer(); watchStop(false); mark(-1); };
    var run = function (steps) {
      clearTimer();
      var mine = ++token;
      var i = 0;
      watchStop(true);
      var step = function () {
        timer = null;
        if (mine !== token) return;
        if (!ctx.root.isConnected) { watchStop(false); mark(-1); return; }
        if (i >= steps.length) { watchStop(false); mark(-1); return; }
        var s = steps[i++];
        mark(s.hi == null ? -1 : s.hi);
        ctx.play(s.id).then(function (ok) {
          if (mine !== token) return;
          if (ok === false) { watchStop(false); mark(-1); return; }
          timer = win.setTimeout(step, s.gap || 0);
        });
      };
      step();
    };
    var heading = item.mode === 'rime'
      ? (ctx.showLetters ? T('heading_rime', { rime: '-' + item.rime }) : T('heading_rime_hidden'))
      : (ctx.showLetters ? T('heading_' + item.mode, { sound: typeof ctx.sound === 'function' ? ctx.sound(item.sound) : '/' + item.sound + '/' }) : T('heading_' + item.mode + '_hidden'));
    var counter = ctx.el('p', { class: 'muted', role: 'status', 'aria-live': 'polite', 'data-sort-counter': '',
      style: 'position:sticky;top:0;z-index:2;background:var(--card);padding:6px 10px;border-radius:10px;border-bottom:1px solid var(--line);margin:8px 0;font-weight:600',
      text: T('found', { found: 0, total: total }) });
    var memberText = item.chips.filter(function (c) { return c.member; }).map(function (c) { return c.text; }).join(', ');
    var isCheck = !!(ctx.check || (ctx.helpPlan && ctx.helpPlan.mode === 'check'));
    var retryCue = !isCheck ? ctx.el('p', {
      class: 'muted',
      'data-wf-rime-cue': item.mode === 'rime' ? '1' : null,
      'data-ss-pos-cue': item.mode !== 'rime' ? '1' : null,
      'data-di-retry-cue': '1',
      style: 'margin:6px 0;padding:8px 12px;border-radius:10px;border:1px solid var(--accent);background:var(--soft);font-weight:600',
      hidden: true,
      text: item.mode === 'rime'
        ? (ctx.showLetters && item.rime ? T('di_rime_cue', { rime: item.rime }) : T('di_sound_cue'))
        : (item.mode === 'last' ? T('di_last_cue') : T('di_first_cue')),
    }) : null;
    var list = ctx.el('ul', { class: 'choices' });
    item.chips.forEach(function (chip, i) {
      var n = i + 1;
      var card = { chip: chip, found: false };
      var listen = ctx.el('button', { type: 'button',
        'aria-label': ctx.showLetters ? T('listen_word', { word: chip.text }) : T('listen_option', { n: n }),
        on: { click: function () { halt(); ctx.support('optionListens'); ctx.play(chip.audio); } } }, ctx.showLetters ? ['▶ ', T('listen')]
        // "Fewer words" (the player's CSS) shows the speaker and the big number in place of these words.
        : [ctx.el('span', { class: 'fw-tx' }, ['▶ ', T('listen')]), ctx.el('span', { class: 'fw-ic fw-spk', 'aria-hidden': 'true' })]);
      var choose = ctx.el('button', { type: 'button', class: 'primary',
        'aria-label': ctx.showLetters ? T('choose_word', { word: chip.text }) : T('choose_option', { n: n }),
        on: { click: function () {
          if (ctx.isDone() || card.found || card.tried) return;
          halt();
          if (chip.member) {
            card.found = true;
            found.push(chip.text);
            if (ctx.check) {
              box.setAttribute('data-picked', 'true');
              box.style.borderColor = 'var(--accent)';
              box.style.background = 'var(--soft)';
            } else {
              box.classList.add('right');
            }
            choose.setAttribute('aria-disabled', 'true');
            if (!ctx.check) choose.setAttribute('aria-label', choose.getAttribute('aria-label') + ' ' + T('found_mark'));
            counter.textContent = T('found', { found: found.length, total: total });
            if (found.length >= total) {
              ctx.answer(found.join(', '), true, { correctText: T('correct') });
            } else if (!ctx.check) {
              ctx.play(chip.audio);
              ctx.announce(ctx.showLetters ? T('match_word', { word: chip.text, found: found.length, total: total }) : T('match', { found: found.length, total: total }));
            }
            return;
          }
          // A wrong tap costs one attempt. The chip stays on the board but cannot
          // be chosen again (the app counts a second tap of it as another miss).
          card.tried = true;
          box.classList.add('tried');
          choose.setAttribute('aria-disabled', 'true');
          var outcome = ctx.answer(chip.text, false, {
            retryText: ctx.showLetters ? T('no_match_word', { word: chip.text }) : T('no_match'),
            missedText: ctx.showLetters ? T('missed', { words: memberText }) : T('missed_no_letters'),
          });
          if (outcome === 'retry' && retryCue && !isCheck) retryCue.hidden = false;
          if (outcome === 'retry' && !ctx.noFocus) {
            var nx = cards.filter(function (c) { return !c.found && !c.tried; })[0];
            if (nx && nx.choose && typeof nx.choose.focus === 'function') { try { nx.choose.focus({ preventScroll: true }); } catch (_) { try { nx.choose.focus(); } catch (_) {} } }
          }
        } } }, [ctx.showLetters ? ctx.el('span', { class: 'letters', lang: 'en', text: chip.text }) : ctx.el('span', { class: 'fw-tx', text: T('option_n', { n: n }) }),
        ctx.showLetters ? null : ctx.el('span', { class: 'fw-ic fw-num', 'data-n': String(n), 'aria-hidden': 'true' })]);
      var box = ctx.el('li', { class: 'choice' }, [listen, choose]);
      card.box = box; card.choose = choose;
      cards.push(card);
      list.appendChild(box);
    });
    var chipSteps = function (onlyLeft) {
      return item.chips.map(function (c, i) { return { id: c.audio, gap: 350, hi: i, skip: onlyLeft && cards[i].found }; })
        .filter(function (s) { return !s.skip; });
    };
    var instructionSteps = function () { return item.instruction.map(function (id) { return { id: id, gap: 200 }; }); };
    ctx.root.appendChild(ctx.el('p', { class: 'letters', text: heading }));
    // 2026-12-09: not in Sound Sort with letters on, where it said the heading again. ("-ig family" alone is no direction.)
    if (!ctx.showLetters || item.mode === 'rime') ctx.root.appendChild(ctx.el('p', { text: ctx.showLetters ? T('instruction_letters', { family: heading }) : (T('instruction_listen') || T('instruction')) }));
    // Hear all words: the player's Hear all (ctx.hearAll), the words not found yet, each marked with its number.
    var hear = typeof ctx.hearAll === 'function' ? ctx.hearAll({ label: T('hear_all'), support: 'allWordListens', before: halt, auto: false,
      ready: function () { return !ctx.isDone(); },
      list: function () { return cards.map(function (c, i) { return c.found ? null : { box: c.box, n: i + 1, total: cards.length, say: function () { return ctx.play(c.chip.audio); } }; }); } }) : null;
    var hearBtn = hear ? hear.button : ctx.el('button', { type: 'button', on: { click: function () { if (ctx.isDone()) return; ctx.support('allWordListens'); run(chipSteps(true)); } }, text: T('hear_all') });
    ctx.root.appendChild(ctx.el('div', { class: 'row' }, [
      ctx.el('button', { type: 'button', on: { click: function () { ctx.support('questionReplays'); run(instructionSteps()); } }, text: ctx.L.hear_question }),
      hearBtn,
      hear ? hear.note : null,
    ]));
    ctx.root.appendChild(counter);
    if (retryCue) ctx.root.appendChild(retryCue);
    ctx.root.appendChild(list);
    if (typeof ctx.keys === 'function') {
      ctx.keys(function (key) {
        var k = String(key == null ? '' : key);
        if (k === 'Escape' || k === 'Esc') {
          var active = watchingStop || timer != null;
          halt();
          if (typeof ctx.stop === 'function') ctx.stop();
          return active;
        }
        return false;
      });
    }
    if (!ctx.isDone()) run(instructionSteps().concat(chipSteps(false)));
    return {
      stop: halt,
      // The R key: the instruction again.
      replay: function () { run(instructionSteps()); },
      reveal: function () {
        halt();
        hearBtn.setAttribute('aria-disabled', 'true');
        cards.forEach(function (c) {
          c.choose.setAttribute('aria-disabled', 'true');
          if (c.chip.member && !c.found && !c.box.classList.contains('right')) {
            c.box.classList.add('right');
            c.choose.setAttribute('aria-label', c.choose.getAttribute('aria-label') + ' ' + T('answer_mark'));
          }
        });
      },
    };
  },
};
