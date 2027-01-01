// Take-home adapter: Blend Sounds (blending).
// App: board from compileActivityItems (word_sounds_setup_source.jsx:4628,4801)
// { options: [word + up to 5 distractors], answer: word }; played by
// playBlending + the instruction sequence (word_sounds_module.js:9767,16790);
// graded at word_sounds_module.js:19516-19523 (option.toLowerCase() ===
// word.toLowerCase(), then checkAnswer("correct"|"incorrect","correct"),
// default budget 2 tries, word_sounds_module.js:17130).
// 2026-11-13 parity: the app's sound-only choices are now cards (a tap plays and selects, a
// large Check submits, a missed card is crossed out: 94704af0e4). The file keeps two buttons
// per choice, Listen first, then Choose, in every activity, as Find Sounds always had them
// (hear, then choose).
// Fewer choices: the app trims this board below Hard (WS_CORE.choiceLimit + trimChoices:
// Easy 3, Medium 4). A packet does the same when made with Choices Easy or Medium
// (word_sounds_packet_builder.js, choiceLevels); a board as built (All) is shown whole.
module.exports = {
  id: 'blending',
  title: 'Blend Sounds',
  labels: {
    blending_prompt: 'Blend these sounds together!',
    blending_question: 'Which word did you hear?',
    blending_hear_sounds: 'Hear the sounds',
    blending_play_all: 'Hear all',
    blending_option_n: 'Option {n}',
    blending_listen: 'Listen',
    blending_guide: 'Listen plays a word. Choose an option to answer.',
    blending_guide_short: 'Speaker to listen \u00b7 Number to choose',
    blending_listen_option: 'Listen to option {n}',
    blending_listen_word: 'Listen to {word}',
    blending_choose_option: 'Choose option {n}',
    blending_choose_word: 'Choose {word}',
    blending_correct: 'Yes! You blended the sounds.',
    blending_missed: 'The word was {word}. Listen.',
    blending_missed_no_letters: 'Here is the word. Listen.',
    blending_answer_mark: '(the answer)',
  },
  prepare: function (w, env) {
    var board = w && w.activityItems && w.activityItems.blending;
    if (!board) return { missing: ['board'] };
    var word = String(env.word);
    var target = word.trim().toLowerCase();
    // Same usable-board test as preparedBlendingOptionsFor
    // (word_sounds_module.js:12352-12358).
    var options = Array.isArray(board.options) ? board.options.filter(function (o) { return typeof o === 'string' && o.trim(); }) : [];
    if (options.length < 2 || !options.some(function (o) { return o.trim().toLowerCase() === target; })) return { missing: ['board'] };
    // playBlending speaks every phoneme; a one-sound "blend" is not a blend
    // (the printable presentation also requires 2+, word_sounds_module.js:6277).
    var phonemes = Array.isArray(w.phonemes) ? w.phonemes : [];
    var labels = phonemes.map(function (p) { return env.label(p); });
    if (labels.length < 2 || labels.some(function (l) { return !l; })) return { missing: ['board'] };
    var missing = [];
    var sounds = labels.map(function (label) {
      var clip = env.phonemeClip(label);
      if (!clip) missing.push('/' + label + '/');
      return clip;
    });
    // Instruction: the bank clip the app plays first (INST_KEY_MAP blending ->
    // inst_blending), else the prompt text it would speak.
    var instruction = env.bankClip('instructions', 'inst_blending') || env.packClip('Blend these sounds together!');
    // playBlending ends with which_word_did_you_hear, else this text.
    var question = env.bankClip('instructions', 'which_word_did_you_hear') || env.packClip('Which word did you hear?');
    if (!question) missing.push('question');
    var answerClip = null;
    var choices = options.map(function (text) {
      var clip = env.wordClip(text);
      var isTarget = text.trim().toLowerCase() === target;
      if (!clip && !missing.some(function (m) { return m === (isTarget ? 'word' : 'word:' + text.trim().toLowerCase()); })) {
        missing.push(isTarget ? 'word' : 'word:' + text.trim().toLowerCase());
      }
      if (isTarget) answerClip = clip;
      var choiceObj = { text: text, audio: clip };
      if (isTarget) {
        choiceObj.phonemes = labels.slice();
      } else if (env.core && typeof env.core.dictionarySounds === 'function') {
        var entry = env.core.dictionarySounds(text);
        var cp = entry && Array.isArray(entry.sounds) ? entry.sounds.map(function (p) { return env.label(p); }).filter(Boolean) : [];
        if (cp.length) choiceObj.phonemes = cp;
      }
      return choiceObj;
    });
    if (missing.length) return { missing: missing };
    return { item: { target: word, phonemes: labels, instruction: instruction, question: question, sounds: sounds, choices: choices,
      wordAudio: answerClip, answerAudio: [answerClip] } };
  },
  helpSteps: function (item, ctx) {
    var timings = (ctx && ctx.timings) || { blendNormalGapMs: 600, blendCloserGapMs: 250, modelBoxGapMs: 380 };
    var phonemes = Array.isArray(item.phonemes) ? item.phonemes : [];
    var sounds = Array.isArray(item.sounds) ? item.sounds : [];
    var wordClip = item.wordAudio || (Array.isArray(item.answerAudio) ? item.answerAudio[0] : null);
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var targetLow = String(item.target || '').toLowerCase();
    var rightIdx = -1;
    for (var i = 0; i < choices.length; i++) {
      if (String(choices[i] && choices[i].text || '').toLowerCase() === targetLow) { rightIdx = i; break; }
    }
    var wrongIdx = ctx && typeof ctx.closestWrongIndex === 'function' ? ctx.closestWrongIndex(choices, item.target) : -1;
    if (wrongIdx < 0) { for (var j = 0; j < choices.length; j++) if (j !== rightIdx) { wrongIdx = j; break; } }
    var keepChoices = rightIdx >= 0 && wrongIdx >= 0 ? [rightIdx, wrongIdx].sort(function (a, b) { return a - b; }) : null;
    var firstTwo = Math.min(2, sounds.length);
    return [
      { id: 'again', label: 'Listen again', announce: 'Listen again', audio: sounds.slice(), gapMs: timings.blendNormalGapMs || 600 },
      { id: 'slower', label: 'Slower', announce: 'Slower', audio: sounds.slice(), gapMs: timings.blendCloserGapMs || 250 },
      { id: 'cue', label: firstTwo > 1 ? 'Here are the first sounds' : 'Here is the first sound',
        announce: firstTwo > 1 ? 'Here are the first sounds' : 'Here is the first sound',
        cuePosition: firstTwo > 1 ? 'first_two' : 'first',
        audio: sounds.slice(0, firstTwo), gapMs: 120,
        boxes: phonemes.map(function (p, idx) { return { index: idx, lit: idx < firstTwo, filled: idx < firstTwo, label: idx < firstTwo ? p : '', clip: idx < firstTwo ? (sounds[idx] || null) : null }; }),
        keepChoices: keepChoices },
      { id: 'model', label: 'Watch and listen', announce: 'Watch and listen',
        audio: sounds.slice().concat(wordClip ? [wordClip] : []), gapMs: timings.modelBoxGapMs || 380,
        boxes: phonemes.map(function (p, idx) { return { index: idx, lit: true, filled: true, label: p, clip: sounds[idx] || null }; }),
        fillInOrder: true, clearAfter: true },
    ];
  },
  render: function (item, ctx) {
    var doc = ctx.root.ownerDocument;
    var win = doc.defaultView;
    var cards = [];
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
    // Play a sequence with the app's pauses; any tap, answer or new screen
    // ends it (a stopped clip never resolves, and the token moves on).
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
    var soundSteps = function () {
      var gap = ctx.soundGap ? ctx.soundGap() : 500;
      return item.sounds.map(function (id) { return { id: id, gap: gap }; }).concat([{ id: item.question, gap: 100 }]);
    };
    var optionSteps = function (gap) {
      return item.choices.map(function (c, i) { return { id: c.audio, gap: gap, hi: i }; });
    };
    var list = ctx.el('ul', { class: 'choices' });
    item.choices.forEach(function (choice, i) {
      var n = i + 1;
      var shownWord = choice.text;
      var listen = ctx.el('button', { type: 'button',
        'aria-label': ctx.showLetters ? ctx.fmt(ctx.L.blending_listen_word, { word: shownWord }) : ctx.fmt(ctx.L.blending_listen_option, { n: n }),
        on: { click: function () { halt(); ctx.support('optionListens'); ctx.play(choice.audio); } } }, ctx.showLetters ? ['▶ ', ctx.L.blending_listen]
        // "Fewer words" (the player's CSS) shows the speaker and the big number in place of these words.
        : [ctx.el('span', { class: 'fw-tx' }, ['▶ ', ctx.L.blending_listen]), ctx.el('span', { class: 'fw-ic fw-spk', 'aria-hidden': 'true' })]);
      var choose = ctx.el('button', { type: 'button', class: 'primary',
        'aria-label': ctx.showLetters ? ctx.fmt(ctx.L.blending_choose_word, { word: shownWord }) : ctx.fmt(ctx.L.blending_choose_option, { n: n }),
        on: { click: function () {
          if (ctx.isDone() || choose.getAttribute('aria-disabled') === 'true') return;
          halt();
          // word_sounds_module.js:19517-19519: case-insensitive, exact otherwise.
          var right = String(choice.text).toLowerCase() === String(item.target).toLowerCase();
          var outcome = ctx.answer(choice.text, right, {
            correctText: ctx.L.blending_correct,
            missedText: ctx.showLetters ? ctx.fmt(ctx.L.blending_missed, { word: item.target }) : ctx.L.blending_missed_no_letters,
          });
          if (outcome !== 'correct' && !(ctx.helpPlan && ctx.helpPlan.mode === 'check')) {
            var otherEnabled = cards.filter(function (c) { return c.choose !== choose && c.choose.getAttribute('aria-disabled') !== 'true'; }).length;
            if (outcome !== 'retry' || otherEnabled >= 2) {
              box.classList.add('tried'); choose.setAttribute('aria-disabled', 'true');
            }
            var teachHidden = !!(ctx.root && ((ctx.root.closest && ctx.root.closest('[aria-hidden="true"]')) || (ctx.root.ownerDocument && ctx.root.ownerDocument.querySelector && ctx.root.ownerDocument.querySelector('[data-teach-panel="1"]'))));
            if (outcome === 'retry' && !ctx.noFocus && !teachHidden) {
              var nx = cards.filter(function (c) { return c.choose.getAttribute('aria-disabled') !== 'true'; })[0];
              if (nx && nx.choose && typeof nx.choose.focus === 'function') { try { nx.choose.focus({ preventScroll: true }); } catch (_) { try { nx.choose.focus(); } catch (_) {} } }
            }
          }
        } } }, [ctx.showLetters ? ctx.el('span', { class: 'letters', lang: 'en', text: shownWord }) : ctx.el('span', { class: 'fw-tx', text: ctx.fmt(ctx.L.blending_option_n, { n: n }) }),
        ctx.showLetters ? null : ctx.el('span', { class: 'fw-ic fw-num', 'data-n': String(n), 'aria-hidden': 'true' })]);
      var box = ctx.el('li', { class: 'choice' }, [listen, choose]);
      cards.push({ box: box, choose: choose, right: String(choice.text).toLowerCase() === String(item.target).toLowerCase() });
      list.appendChild(box);
    });
    ctx.root.appendChild(ctx.el('p', { text: ctx.L.blending_prompt }));
    ctx.root.appendChild(ctx.el('p', { class: 'letters', text: ctx.L.blending_question }));
    // Play all the words: the player's Hear all (ctx.hearAll), each choice marked with its number.
    var hear = typeof ctx.hearAll === 'function' ? ctx.hearAll({ label: ctx.L.blending_play_all, support: 'optionReplays', before: halt, auto: false,
      list: function () { return cards.map(function (c, i) { return { box: c.box, say: function () { return ctx.play(item.choices[i].audio); } }; }); } }) : null;
    ctx.root.appendChild(ctx.el('div', { class: 'row' }, [
      ctx.el('button', { type: 'button', on: { click: function () { ctx.support('soundReplays'); run(soundSteps()); } }, text: ctx.L.blending_hear_sounds }),
      hear ? hear.button : ctx.el('button', { type: 'button', on: { click: function () { ctx.support('optionReplays'); run(optionSteps(600)); } }, text: ctx.L.blending_play_all }),
      hear ? hear.note : null,
    ]));
    // A replay never submits an answer. Show the two actions together
    // once, using the same options when the compact display is on.
    if (!ctx.showLetters && ctx.sessionCache && !ctx.sessionCache.blendGuideShown) {
      ctx.sessionCache.blendGuideShown = true;
      ctx.root.appendChild(ctx.el('p', { 'data-blend-guide': '', style: 'margin:6px 0;font-size:.9rem;text-align:center' }, [
        ctx.el('span', { class: 'fw-tx', text: ctx.L.blending_guide }),
        ctx.el('span', { class: 'fw-ic', text: ctx.L.blending_guide_short }),
      ]));
    }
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
    // Opening sequence (word_sounds_module.js:16790-16845): instruction, each
    // sound, "Which word did you hear?", then every choice in turn.
    // Deferred when Guided practice models the item first (ctx.willModelFirst) so the two audio streams never collide.
    if (!ctx.isDone() && !ctx.willModelFirst) {
      run((ctx.skipDirections || !item.instruction ? [] : [{ id: item.instruction, gap: 200 }]).concat(soundSteps(), optionSteps(200)));
    }
    return {
      stop: halt,
      // The R key: the sounds and the question again.
      replay: function () { run(soundSteps()); },
      reveal: function () {
        halt();
        cards.forEach(function (c) {
          c.choose.setAttribute('aria-disabled', 'true');
          if (c.right && !c.box.classList.contains('right')) {
            c.box.classList.add('right');
            c.choose.setAttribute('aria-label', c.choose.getAttribute('aria-label') + ' ' + ctx.L.blending_answer_mark);
          }
        });
      },
    };
  },
};
