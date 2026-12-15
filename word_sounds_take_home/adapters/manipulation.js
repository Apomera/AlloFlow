// Take-home adapter: Sound Swap (manipulation).
// Only a checked task plays: WS_CORE.resolveManipulationTask + manipulationReady
// (word_sounds_core.js:1145-1160; the player skips any other word,
// word_sounds_module.js:7401, 8713-8723, 3346). Choices are the task's answer
// and its curated distractors (word_sounds_module.js:8717-8718; the setup board
// holds the same set, word_sounds_setup_source.jsx:4643). The instruction is
// spoken in parts, /x/ tokens from the phoneme bank
// (speakInstructionWithPhonemes, word_sounds_module.js:9748-9765; setup packs
// the text parts, word_sounds_setup_source.jsx:5384-5389,5413). Graded at
// word_sounds_module.js:20150-20155: choice.toLowerCase() ===
// task.answer.toLowerCase(), then checkAnswer("correct"|"incorrect","correct"),
// 2 tries.
// 2026-11-13 parity: the app's sound-only choices are now cards (a tap plays and selects, a
// large Check submits, a missed card is crossed out: 94704af0e4). The file keeps two buttons
// per choice, Listen first, then Choose, in every activity, as Find Sounds always had them
// (hear, then choose).
// The task type is said plainly: "Take away a sound" / "Change a sound" (the app's card says
// Phoneme Deletion / Phoneme Substitution).
module.exports = {
  id: 'manipulation',
  title: 'Sound Swap',
  labels: {
    manipulation_prompt: 'Swap the sound to make a new word!',
    // 2026-11-13: plain words for the student (the app's task card says Phoneme Deletion / Substitution).
    manipulation_type_deletion: 'Take away a sound',
    manipulation_type_substitution: 'Change a sound',
    manipulation_hear_instruction: 'Hear the instruction',
    manipulation_option_n: 'Option {n}',
    manipulation_listen: 'Listen',
    manipulation_listen_option: 'Listen to option {n}',
    manipulation_listen_word: 'Listen to {word}',
    manipulation_choose_option: 'Choose option {n}',
    manipulation_choose_word: 'Choose {word}',
    manipulation_correct: 'Yes! That is the new word.',
    manipulation_missed: 'The new word is {word}. Listen.',
    manipulation_missed_no_letters: 'Here is the new word. Listen.',
    manipulation_answer_mark: '(the answer)',
  },
  prepare: function (w, env) {
    var core = env.core;
    var board = w && w.activityItems && w.activityItems.manipulation;
    var supplied = (w && w.manipulationTask) || (board && board.task) || null;
    var task = core.resolveManipulationTask(env.word, supplied, 'en');
    if (!env.isEnglish || !core.manipulationReady(task) || !task.answer) return { missing: ['sound_swap_not_checked'] };
    var answer = String(task.answer);
    var live = [answer].concat(task.distractors || []).filter(function (v, i, all) { return v && all.indexOf(v) === i; });
    // Keep the prepared board's order when it is the same set (the player
    // reshuffles at run time; a file needs one fixed order).
    var boardOptions = board && Array.isArray(board.options) ? board.options : [];
    var sameSet = boardOptions.length === live.length && live.every(function (v) { return boardOptions.indexOf(v) >= 0; });
    var options = sameSet ? boardOptions.slice() : live;
    if (!sameSet) {
      var seed = 0;
      for (var s = 0; s < answer.length; s++) seed = (seed * 31 + answer.charCodeAt(s)) >>> 0;
      for (var i = options.length - 1; i > 0; i--) { seed = (seed * 1103515245 + 12345) >>> 0; var j = seed % (i + 1); var t = options[i]; options[i] = options[j]; options[j] = t; }
    }
    var missing = [];
    var wordAudio = env.wordClip(env.word);
    if (!wordAudio) missing.push('word');
    var parts = String(task.instruction || '').split(/(\/[^\s/]{1,4}\/)/g)
      .map(function (p) { return p.trim(); })
      .filter(function (p) { return p && /[a-z0-9]/i.test(p); });
    var instruction = parts.map(function (part) {
      if (/^\/[^/]+\/$/.test(part)) {
        var label = env.label(part.slice(1, -1));
        var sound = label ? env.phonemeClip(label) : null;
        if (!sound) missing.push('/' + (label || part.slice(1, -1)) + '/');
        return sound;
      }
      var clip = env.packClip(part);
      if (!clip && missing.indexOf('question') < 0) missing.push('question');
      return clip;
    });
    if (!instruction.length) missing.push('question');
    var answerEntry = core && typeof core.dictionarySounds === 'function' ? core.dictionarySounds(answer) : null;
    var targetPhonemes = answerEntry && Array.isArray(answerEntry.sounds) ? answerEntry.sounds.map(function (p) { return env.label(p); }).filter(Boolean) : [];
    var answerAudio = null;
    var choices = options.map(function (text) {
      var clip = env.wordClip(text);
      if (!clip) missing.push('word:' + String(text).trim().toLowerCase());
      var isAnswer = String(text).toLowerCase() === answer.toLowerCase();
      if (isAnswer) answerAudio = clip;
      var choiceObj = { text: String(text), audio: clip };
      if (isAnswer && targetPhonemes.length) {
        choiceObj.phonemes = targetPhonemes.slice();
      } else if (core && typeof core.dictionarySounds === 'function') {
        var cEntry = core.dictionarySounds(text);
        var cp = cEntry && Array.isArray(cEntry.sounds) ? cEntry.sounds.map(function (p) { return env.label(p); }).filter(Boolean) : [];
        if (cp.length) choiceObj.phonemes = cp;
      }
      return choiceObj;
    });
    if (missing.length) return { missing: missing };
    var phonemes = (Array.isArray(w.phonemes) ? w.phonemes : []).map(function (p) { return env.label(p); }).filter(Boolean);
    var phonemeClips = phonemes.map(function (lbl) { return env.phonemeClip(lbl) || null; });
    var targetPhonemeClips = targetPhonemes.map(function (lbl) { return env.phonemeClip(lbl) || null; });
    var changeIndex = 0;
    for (var ci = 0; ci < phonemes.length; ci++) {
      if (targetPhonemes[ci] !== phonemes[ci]) { changeIndex = ci; break; }
    }
    var outItem = { target: answer, type: task.type === 'deletion' ? 'deletion' : 'substitution', instructionText: String(task.instruction),
      instruction: instruction, wordAudio: wordAudio, choices: choices, answerAudio: [answerAudio],
      phonemes: phonemes, changeIndex: changeIndex };
    if (targetPhonemes.length) outItem.targetPhonemes = targetPhonemes;
    if (phonemeClips.some(Boolean)) outItem.phonemeClips = phonemeClips;
    if (targetPhonemeClips.some(Boolean)) outItem.targetPhonemeClips = targetPhonemeClips;
    return { item: outItem };
  },
  helpSteps: function (item, ctx) {
    var timings = (ctx && ctx.timings) || { slowRate: 0.7, slowFallbackGapMs: 250, modelBoxGapMs: 380 };
    var phonemes = Array.isArray(item.phonemes) ? item.phonemes : [];
    var targetPhonemes = Array.isArray(item.targetPhonemes) ? item.targetPhonemes : [];
    var clips = (Array.isArray(item.phonemeClips) ? item.phonemeClips : []).filter(Boolean);
    var changeIdx = Number.isInteger(item.changeIndex) && item.changeIndex >= 0 && item.changeIndex < phonemes.length ? item.changeIndex : 0;
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var targetLow = String(item.target || '').toLowerCase();
    var rightIdx = -1;
    for (var i = 0; i < choices.length; i++) {
      if (String(choices[i] && choices[i].text || '').toLowerCase() === targetLow) { rightIdx = i; break; }
    }
    var wrongIdx = ctx && typeof ctx.closestWrongIndex === 'function' ? ctx.closestWrongIndex(choices, item.target) : -1;
    if (wrongIdx < 0) { for (var j = 0; j < choices.length; j++) if (j !== rightIdx) { wrongIdx = j; break; } }
    var keepChoices = rightIdx >= 0 && wrongIdx >= 0 ? [rightIdx, wrongIdx].sort(function (a, b) { return a - b; }) : null;
    var newWordClip = Array.isArray(item.answerAudio) ? item.answerAudio[0] : null;
    var targetClips = (Array.isArray(item.targetPhonemeClips) ? item.targetPhonemeClips : []).filter(Boolean);
    var modelClips = targetClips.length ? targetClips : clips;
    return [
      { id: 'again', label: 'Listen again', announce: 'Listen again', audio: (item.instruction || []).slice(), gapMs: 120 },
      { id: 'slower', label: 'Slower', announce: 'Slower',
        audio: item.wordAudio ? [item.wordAudio] : (item.instruction || []).slice(),
        rate: timings.slowRate || 0.7, fallbackAudio: clips.slice(), fallbackGapMs: timings.slowFallbackGapMs || 250 },
      { id: 'cue', label: 'Listen to the sound that changes', announce: 'Listen to the sound that changes', cuePosition: 'change',
        audio: (item.phonemeClips && item.phonemeClips[changeIdx]) ? [item.phonemeClips[changeIdx]] : (item.wordAudio ? [item.wordAudio] : []),
        boxes: phonemes.map(function (p, idx) { return { index: idx, lit: idx === changeIdx, filled: idx === changeIdx, swapped: idx === changeIdx, label: idx === changeIdx ? p : '', clip: (item.phonemeClips && item.phonemeClips[idx]) || null }; }),
        keepChoices: keepChoices },
      { id: 'model', label: 'Watch and listen', announce: 'Watch and listen',
        audio: modelClips.slice().concat(newWordClip ? [newWordClip] : []), gapMs: timings.modelBoxGapMs || 380,
        boxes: phonemes.map(function (p, idx) {
          return { index: idx, lit: true, filled: true, swapped: idx === changeIdx, label: p,
            nextLabel: idx === changeIdx ? (item.type === 'deletion' ? '' : (targetPhonemes[idx] || '')) : p,
            clip: (item.targetPhonemeClips && item.targetPhonemeClips[idx]) || (item.phonemeClips && item.phonemeClips[idx]) || null };
        }),
        swap: { index: changeIdx, type: item.type || 'substitution' }, fillInOrder: true, clearAfter: true },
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
    // 120 ms between instruction parts (word_sounds_module.js:9762).
    var instructionSteps = function (lastGap) {
      return item.instruction.map(function (id, i) { return { id: id, gap: i === item.instruction.length - 1 ? lastGap : 120 }; });
    };
    var list = ctx.el('ul', { class: 'choices' });
    item.choices.forEach(function (choice, i) {
      var n = i + 1;
      var right = choice.text.toLowerCase() === String(item.target).toLowerCase();
      var listen = ctx.el('button', { type: 'button',
        'aria-label': ctx.showLetters ? ctx.fmt(ctx.L.manipulation_listen_word, { word: choice.text }) : ctx.fmt(ctx.L.manipulation_listen_option, { n: n }),
        on: { click: function () { halt(); ctx.support('optionListens'); ctx.play(choice.audio); } } }, ctx.showLetters ? ['▶ ', ctx.L.manipulation_listen]
        // "Fewer words" (the player's CSS) shows the speaker and the big number in place of these words.
        : [ctx.el('span', { class: 'fw-tx' }, ['▶ ', ctx.L.manipulation_listen]), ctx.el('span', { class: 'fw-ic fw-spk', 'aria-hidden': 'true' })]);
      var choose = ctx.el('button', { type: 'button', class: 'primary',
        'aria-label': ctx.showLetters ? ctx.fmt(ctx.L.manipulation_choose_word, { word: choice.text }) : ctx.fmt(ctx.L.manipulation_choose_option, { n: n }),
        on: { click: function () {
          if (ctx.isDone() || choose.getAttribute('aria-disabled') === 'true') return;
          halt();
          var outcome = ctx.answer(choice.text, right, {
            correctText: ctx.L.manipulation_correct,
            missedText: ctx.showLetters ? ctx.fmt(ctx.L.manipulation_missed, { word: item.target }) : ctx.L.manipulation_missed_no_letters,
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
        } } }, [ctx.showLetters ? ctx.el('span', { class: 'letters', lang: 'en', text: choice.text }) : ctx.el('span', { class: 'fw-tx', text: ctx.fmt(ctx.L.manipulation_option_n, { n: n }) }),
        ctx.showLetters ? null : ctx.el('span', { class: 'fw-ic fw-num', 'data-n': String(n), 'aria-hidden': 'true' })]);
      var box = ctx.el('li', { class: 'choice' }, [listen, choose]);
      cards.push({ box: box, choose: choose, right: right });
      list.appendChild(box);
    });
    // 2026-12-09: one direction line (three said the same thing): taking a sound away, or swapping one.
    ctx.root.appendChild(ctx.el('p', { 'data-manipulation-direction': '', text: item.type === 'deletion' ? ctx.L.manipulation_type_deletion : ctx.L.manipulation_prompt }));
    // The app prints the instruction itself too; here it is shown with letters on, else after the answer.
    var instLine = ctx.el('p', { class: 'letters', lang: 'en', hidden: !ctx.showLetters, text: item.instructionText });
    ctx.root.appendChild(instLine);
    // Hear all (the player's ctx.hearAll): each choice in turn, marked with its number. The opening already plays them.
    var hear = typeof ctx.hearAll === 'function' ? ctx.hearAll({ before: halt, auto: false,
      list: function () { return cards.map(function (c, i) { return { box: c.box, say: function () { return ctx.play(item.choices[i].audio); } }; }); } }) : null;
    ctx.root.appendChild(ctx.el('div', { class: 'row' }, [
      ctx.el('button', { type: 'button', on: { click: function () { ctx.support('questionReplays'); run(instructionSteps(0)); } }, text: ctx.L.manipulation_hear_instruction }),
      ctx.el('button', { type: 'button', on: { click: function () { halt(); ctx.support('wordReplays'); ctx.play(item.wordAudio); } }, text: ctx.L.hear_word }),
      hear ? hear.button : null,
      hear ? hear.note : null,
    ]));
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
    // Opening sequence (word_sounds_module.js:16890-16937): the instruction,
    // 400 ms, then every choice in turn with 350 ms between.
    // Deferred when Guided practice models the item first (ctx.willModelFirst) so the two audio streams never collide.
    if (!ctx.isDone() && !ctx.willModelFirst) {
      run(instructionSteps(400).concat(item.choices.map(function (c, i) { return { id: c.audio, gap: 350, hi: i }; })));
    }
    return {
      stop: halt,
      // The R key: the instruction again.
      replay: function () { run(instructionSteps(0)); },
      reveal: function () {
        halt();
        instLine.hidden = false;
        cards.forEach(function (c) {
          c.choose.setAttribute('aria-disabled', 'true');
          if (c.right && !c.box.classList.contains('right')) {
            c.box.classList.add('right');
            c.choose.setAttribute('aria-label', c.choose.getAttribute('aria-label') + ' ' + ctx.L.manipulation_answer_mark);
          }
        });
      },
    };
  },
};
