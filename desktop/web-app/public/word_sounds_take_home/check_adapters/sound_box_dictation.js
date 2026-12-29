// Orthographic Sound-Box Dictation adapter (Elkonin box encoding, Wave 11).
// Students hear the word (plus an optional context sentence), tap sound boxes, and type the grapheme
// for each phoneme (e.g., [sh][i][p]). In Practice mode, box-by-box diagnostic cues show which exact
// sound box needs another look before revealing the mapped spelling. In Check mode, 1 try, sealed key.
module.exports = {
  id: 'sound_box_dictation',
  title: 'Sound-Box Dictation',
  labels: {
    sound_box_dictation_intro: 'Listen to the word and type the letters for each sound in its own box.',
    sound_box_dictation_prompt: 'Type the letters for each sound box:',
    sound_box_dictation_hear: 'Hear the word',
    sound_box_dictation_hear_sentence: 'Hear in a sentence',
    sound_box_dictation_check: 'Check my spelling',
    sound_box_dictation_need_input: 'Type letters into each sound box first.',
    sound_box_dictation_correct: 'Yes! Every sound box matches the word.',
    sound_box_dictation_retry: 'Not quite. Check the marked sound box and listen once more.',
    sound_box_dictation_missed: 'Here is how each sound maps to letters.',
  },
  prepare: function (p) {
    p = p || {};
    var clean = function (v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
    var word = clean(p.word, 40).toLowerCase();
    var boxes = Array.isArray(p.boxes) ? p.boxes.map(function (b) { return clean(b, 8).toLowerCase(); }).filter(Boolean).slice(0, 10) : [];
    if (!word || !boxes.length) return { missing: ['word and sound boxes'] };
    var item = {
      word: word,
      boxes: boxes,
      boxCount: boxes.length,
      sentence: clean(p.sentence, 220),
      rule: clean(p.rule, 220),
      wordAudio: clean(p.wordAudio || p.audio, 80),
      sentenceAudio: clean(p.sentenceAudio, 80),
      answer: boxes.join('|'),
      target: word,
    };
    if (p.check) {
      delete item.rule;
      delete item.boxes;
    }
    return { item: item };
  },
  render: function (item, ctx) {
    var L = ctx.L || {};
    var isCheck = !!ctx.check;
    var count = Number(item.boxCount) || (Array.isArray(item.boxes) ? item.boxes.length : 0);
    var expectedBoxes = Array.isArray(item.boxes) ? item.boxes : [];
    var locked = false;
    var inputs = [];
    var badges = [];

    ctx.root.appendChild(ctx.el('p', { class: 'muted', text: L.sound_box_dictation_prompt || 'Type the letters for each sound box:' }));

    var audioBtns = [];
    var canPlayWord = !!(item.wordAudio && typeof ctx.play === 'function');
    var canPlaySent = !!(item.sentenceAudio && typeof ctx.play === 'function');
    var canSpeak = typeof ctx.speakText === 'function';
    if (canPlayWord || canSpeak) {
      audioBtns.push(ctx.el('button', {
        type: 'button',
        'data-sbd-hear': '',
        on: { click: function () { if (canPlayWord) ctx.play(item.wordAudio); else if (canSpeak) ctx.speakText(item.word); } },
        text: L.sound_box_dictation_hear || 'Hear the word',
      }));
    }
    if (item.sentence && (canPlaySent || canSpeak)) {
      audioBtns.push(ctx.el('button', {
        type: 'button',
        'data-sbd-hear-sent': '',
        on: { click: function () { if (canPlaySent) ctx.play(item.sentenceAudio); else if (canSpeak) ctx.speakText(item.sentence); } },
        text: L.sound_box_dictation_hear_sentence || 'Hear in a sentence',
      }));
    }
    if (audioBtns.length) ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'gap:8px;margin-bottom:10px' }, audioBtns));
    if (item.sentence) {
      var masked = item.sentence.replace(new RegExp('\\b' + item.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), '_____');
      ctx.root.appendChild(ctx.el('p', { style: 'margin:0 0 10px;font-size:1.05rem', 'data-sbd-sentence': '', text: masked }));
    }

    var boxRow = ctx.el('div', { style: 'display:flex;flex-wrap:wrap;gap:10px;margin:12px 0', role: 'group', 'aria-label': 'Elkonin sound boxes' });
    for (var i = 0; i < count; i++) {
      (function (idx) {
        var badge = ctx.el('span', {
          'data-sbd-badge': String(idx),
          style: 'display:block;font-size:.76rem;font-weight:700;min-height:1.1em;margin-bottom:4px;text-align:center',
          text: 'Sound ' + (idx + 1),
        });
        var inp = ctx.el('input', {
          type: 'text',
          maxlength: '5',
          autocomplete: 'off',
          autocapitalize: 'none',
          spellcheck: 'false',
          'data-sbd-box': String(idx),
          'aria-label': 'Letters for sound ' + (idx + 1) + ' of ' + count,
          style: 'width:76px;height:64px;text-align:center;font-size:1.5rem;font-weight:800;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink)',
        });
        inp.addEventListener('keydown', function (ev) {
          if (ev.key === 'ArrowRight' && idx + 1 < count && inputs[idx + 1]) {
            ev.preventDefault();
            inputs[idx + 1].focus();
          } else if (ev.key === 'ArrowLeft' && idx > 0 && inputs[idx - 1]) {
            ev.preventDefault();
            inputs[idx - 1].focus();
          } else if (ev.key === 'Enter' && !locked) {
            ev.preventDefault();
            submitBtn.click();
          }
        });
        badges.push(badge);
        inputs.push(inp);
        boxRow.appendChild(ctx.el('div', { style: 'display:flex;flex-direction:column;align-items:center' }, [badge, inp]));
      })(i);
    }
    ctx.root.appendChild(boxRow);

    var diagBox = !isCheck ? ctx.el('div', {
      'data-sbd-diag': '',
      role: 'status',
      'aria-live': 'polite',
      hidden: true,
      style: 'margin:10px 0;padding:10px 14px;border-radius:12px;border:2px solid var(--accent);background:var(--soft)',
    }) : null;
    if (diagBox) ctx.root.appendChild(diagBox);

    var statusEl = ctx.el('p', { class: 'muted', role: 'status', 'aria-live': 'polite' });
    ctx.root.appendChild(statusEl);

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-sbd-check': '',
      text: L.sound_box_dictation_check || 'Check my spelling',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          var vals = inputs.map(function (el) { return String(el.value || '').trim().toLowerCase().replace(/[^a-z']/g, ''); });
          if (vals.some(function (v) { return !v; })) {
            statusEl.textContent = L.sound_box_dictation_need_input || 'Type letters into each sound box first.';
            return;
          }
          var joined = vals.join('|');
          var whole = vals.join('');
          if (isCheck) {
            var cRes = ctx.answer(joined);
            if (cRes !== 'ignored' && cRes !== 'time_up') {
              locked = true;
              submitBtn.disabled = true;
              inputs.forEach(function (el) { el.disabled = true; });
            }
            return;
          }
          var ok = joined === String(item.answer || '') || whole === String(item.word || '');
          var missedBoxes = [];
          expectedBoxes.forEach(function (exp, bi) {
            var rightBox = vals[bi] === exp;
            if (badges[bi]) badges[bi].textContent = rightBox ? ('\u2713 Sound ' + (bi + 1)) : ('\u2717 Check ' + (bi + 1));
            if (inputs[bi]) inputs[bi].style.borderColor = rightBox ? '#15803d' : '#be123c';
            if (!rightBox) missedBoxes.push(bi + 1);
          });
          var out = ctx.answer(joined, ok, {
            correctText: L.sound_box_dictation_correct || 'Yes! Every sound box matches the word.',
            retryText: L.sound_box_dictation_retry || 'Not quite. Check the marked sound box and listen once more.',
            missedText: L.sound_box_dictation_missed || 'Here is how each sound maps to letters.',
          });
          if (out === 'retry' && diagBox) {
            diagBox.hidden = false;
            diagBox.textContent = missedBoxes.length
              ? ('Listen again and check Sound Box ' + missedBoxes.join(', ') + '. Tap "Hear the word" if helpful.')
              : 'Listen carefully to each sound and try once more.';
            if (typeof ctx.support === 'function') ctx.support('elkonin_boxes');
          } else if (out === 'correct' || out === 'missed') {
            locked = true;
            submitBtn.disabled = true;
            inputs.forEach(function (el, bi) {
              el.disabled = true;
              if (out === 'missed' && expectedBoxes[bi]) el.value = expectedBoxes[bi];
            });
            if (diagBox) {
              diagBox.hidden = false;
              diagBox.textContent = 'Mapped spelling: ' + expectedBoxes.map(function (b) { return '[' + b + ']'; }).join(' ') + ' = ' + item.word + (item.rule ? (' — ' + item.rule) : '');
            }
          }
        },
      },
    });
    ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'margin-top:8px' }, [submitBtn]));
    if (inputs[0]) { try { inputs[0].focus(); } catch (_) {} }
  },
  score: function (item, answer, response) {
    var want = String(answer == null ? '' : answer).trim().toLowerCase();
    var got = String(response == null ? '' : response).trim().toLowerCase();
    var wantWord = want.split('|').join('');
    var gotWord = got.split('|').join('');
    return { correct: !!want && (got === want || gotWord === wantWord), digitsCorrect: null, digitsPossible: null };
  },
};
