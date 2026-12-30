// Practice and check adapter: Context-Clue Detective (vocab_context_clue).
// Step 1 (Practice): tap the clue phrase inside the context sentence.
// Step 2: choose the meaning supported by the context clue (with 2-choice step-down rescue on retry).
module.exports = {
  id: 'vocab_context_clue',
  title: 'Context-Clue Detective',
  labels: {
    vocab_context_clue_intro: 'Read the sentence closely, spot the context clue, and choose what the bold word means.',
    vocab_context_clue_directions: 'Read the sentence and choose the meaning of the highlighted word.',
    vocab_context_clue_question: 'Use the context clues in the sentence to choose what this word means.',
    vocab_context_clue_step1: 'Step 1: Tap the context clue in the sentence below (optional helper).',
    vocab_context_clue_clue_found: 'Clue spotted! Now choose the meaning that fits that clue.',
    vocab_context_clue_clue_tip: 'Look closely at the words that explain or show what the bold word does.',
    vocab_context_clue_show_clue: 'Spot the clue for me',
    vocab_context_clue_correct: 'Yes! The context clue supports that meaning.',
    vocab_context_clue_retry: 'Not quite. One wrong choice was removed—re-read the clue and try once more.',
    vocab_context_clue_missed: 'Here is the meaning supported by the sentence.',
    vocab_context_clue_hear: 'Hear sentence',
    vocab_context_clue_hear_word: 'Hear the word',
  },
  prepare: function (p) {
    p = p || {};
    var line = function (v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
    var word = line(p.word, 80);
    var sentence = line(p.sentence, 340);
    if (!word || !sentence) return { missing: ['word', 'sentence'] };
    if (!Array.isArray(p.choices) || p.choices.length < 2 || p.choices.length > 6) return { missing: ['choices'] };
    var texts = p.choices.map(function (c) { return line(c, 260); });
    var keys = texts.map(function (t) { return t.slice(0, 80); });
    if (texts.some(function (t) { return !t; }) || keys.some(function (k, i) { return keys.indexOf(k) !== i; })) return { missing: ['different choices'] };
    var answer = line(p.answer, 260).slice(0, 80);
    if (!answer || keys.indexOf(answer) < 0) return { missing: ['answer'] };
    var cluePhrase = line(p.cluePhrase, 140);
    var lang = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})?$/.test(String(p.lang || '')) ? String(p.lang) : 'en';
    return {
      item: {
        word: word,
        sentence: sentence,
        wordAudio: line(p.wordAudio || p.askAudio || p.audio, 80),
        sentenceAudio: line(p.sentenceAudio, 80),
        cluePhrase: p.check ? '' : cluePhrase,
        choices: texts.map(function (t) { return { text: t }; }),
        answer: answer,
        lang: lang,
      },
    };
  },
  render: function (item, ctx) {
    var L = ctx.L || {};
    var isCheck = !!ctx.check;
    var tried = [];
    var btns = [];
    var clueSpotted = false;

    ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0', text: L.vocab_context_clue_question || 'Use the context clues in the sentence to choose what this word means.' }));

    var clueStatus = !isCheck ? ctx.el('p', { class: 'muted', 'data-vcc-clue-status': '', role: 'status', 'aria-live': 'polite', style: 'margin:6px 0;font-weight:600', text: item.cluePhrase ? (L.vocab_context_clue_step1 || 'Step 1: Tap the context clue in the sentence below (optional helper).') : '' }) : null;

    var sentBox = ctx.el('p', { lang: item.lang || 'en', 'data-read': '', style: 'font-size:1.25rem;line-height:1.65;margin:10px 0;padding:12px 14px;border-radius:12px;border:2px solid var(--line);background:var(--soft)' });
    var rawSent = String(item.sentence || '');
    var lowSent = rawSent.toLowerCase();
    var lowClue = !isCheck && item.cluePhrase ? String(item.cluePhrase).toLowerCase() : '';
    var clueAt = lowClue ? lowSent.indexOf(lowClue) : -1;
    var clueBtn = null;
    if (clueAt >= 0) {
      var before = rawSent.slice(0, clueAt);
      var mid = rawSent.slice(clueAt, clueAt + item.cluePhrase.length);
      var after = rawSent.slice(clueAt + item.cluePhrase.length);
      if (before) sentBox.appendChild(ctx.el('span', { text: before }));
      clueBtn = ctx.el('button', {
        type: 'button',
        'data-vcc-clue': '',
        'aria-pressed': 'false',
        style: 'display:inline;padding:2px 6px;border-radius:6px;border:1.5px dashed var(--accent);background:var(--card);color:var(--ink);font:inherit;cursor:pointer',
        text: mid,
        on: {
          click: function () {
            clueSpotted = true;
            clueBtn.setAttribute('aria-pressed', 'true');
            clueBtn.style.background = '#fef08a';
            clueBtn.style.borderStyle = 'solid';
            if (clueStatus) clueStatus.textContent = L.vocab_context_clue_clue_found || 'Clue spotted! Now choose the meaning that fits that clue.';
            if (typeof ctx.support === 'function') ctx.support('contextClueSpotted');
          },
        },
      });
      sentBox.appendChild(clueBtn);
      if (after) sentBox.appendChild(ctx.el('span', { text: after }));
    } else {
      sentBox.textContent = rawSent;
    }
    ctx.root.appendChild(sentBox);
    var canPlaySent = !!(item.sentenceAudio && typeof ctx.play === 'function');
    var canPlayWord = !!(item.wordAudio && typeof ctx.play === 'function');
    var canSpeak = typeof ctx.speakText === 'function';
    var vccAudioBtns = [];
    if (canPlaySent || (!isCheck && canSpeak)) {
      vccAudioBtns.push(ctx.el('button', {
        type: 'button',
        'data-vcc-hear': '',
        text: L.vocab_context_clue_hear || 'Hear sentence',
        on: { click: function () { if (canPlaySent) ctx.play(item.sentenceAudio); else if (canSpeak) ctx.speakText(rawSent); } },
      }));
    }
    if (canPlayWord) {
      vccAudioBtns.push(ctx.el('button', {
        type: 'button',
        'data-vcc-hear-word': '',
        text: L.vocab_context_clue_hear_word || 'Hear the word',
        on: { click: function () { ctx.play(item.wordAudio); } },
      }));
    }
    if (vccAudioBtns.length) {
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'margin-bottom:8px;gap:8px' }, vccAudioBtns));
    }
    ctx.root.appendChild(ctx.el('p', { style: 'margin:0 0 8px;font-weight:700', text: 'Target word: ' + item.word }));
    if (clueStatus && item.cluePhrase) {
      ctx.root.appendChild(clueStatus);
      var revealBtn = ctx.el('button', {
        type: 'button',
        'data-vcc-reveal': '',
        style: 'min-height:40px;margin-bottom:8px',
        text: L.vocab_context_clue_show_clue || 'Spot the clue for me',
        on: {
          click: function () {
            if (clueBtn) clueBtn.click();
            revealBtn.disabled = true;
          },
        },
      });
      ctx.root.appendChild(revealBtn);
    }

    var list = ctx.el('ul', { class: 'choices', style: 'grid-template-columns:1fr' });
    item.choices.forEach(function (c, i) {
      var b = ctx.el('button', {
        type: 'button',
        'data-choice': String(i + 1),
        style: 'width:100%;text-align:start;font-size:1.1rem;line-height:1.4;min-height:52px',
        text: (i + 1) + '. ' + c.text,
        on: {
          click: function () {
            if (ctx.isDone() || tried[i]) return;
            var resp = c.text.slice(0, 80);
            if (isCheck) {
              var res = ctx.answer(resp);
              if (res !== 'ignored' && res !== 'time_up') {
                b.classList.add('picked');
                btns.forEach(function (x) { x.setAttribute('aria-disabled', 'true'); });
              }
              return;
            }
            var ok = resp === String(item.answer || '');
            var out = ctx.answer(resp, ok, {
              correctText: L.vocab_context_clue_correct || 'Yes! The context clue supports that meaning.',
              retryText: L.vocab_context_clue_retry || 'Not quite. One wrong choice was removed—re-read the clue and try once more.',
              missedText: L.vocab_context_clue_missed || 'Here is the meaning supported by the sentence.',
            });
            if (out === 'retry') {
              tried[i] = true;
              b.setAttribute('aria-disabled', 'true');
              b.style.opacity = '0.55';
              if (clueBtn && !clueSpotted) clueBtn.click();
              // Adaptive step-down: remove one additional wrong choice to narrow to 2 choices.
              for (var j = 0; j < item.choices.length; j++) {
                if (j !== i && !tried[j] && item.choices[j].text.slice(0, 80) !== String(item.answer || '')) {
                  tried[j] = true;
                  btns[j].setAttribute('aria-disabled', 'true');
                  btns[j].style.opacity = '0.4';
                  if (typeof ctx.support === 'function') ctx.support('stepDownRescue');
                  break;
                }
              }
            }
          },
        },
      });
      btns.push(b);
      list.appendChild(ctx.el('li', {}, [b]));
    });
    ctx.root.appendChild(list);
    return { focus: function () { if (btns[0]) btns[0].focus(); } };
  },
  score: function (item, answer, response) {
    var got = String(response == null ? '' : response);
    return { correct: got !== '' && got === String(answer || '').slice(0, 80), digitsCorrect: null, digitsPossible: null };
  },
};
