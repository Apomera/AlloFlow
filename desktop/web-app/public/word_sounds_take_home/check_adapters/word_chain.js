// Practice and check adapter: Offline Word Chaining (word_chain).
// Student changes exactly ONE sound/grapheme slot to transform fromWord -> target word.
module.exports = {
  id: 'word_chain',
  title: 'Word Chaining',
  labels: {
    word_chain_intro: 'Change one sound spelling to turn each word into the next word in the chain.',
    word_chain_directions: 'Tap the slot that changes, then choose the new spelling tile.',
    word_chain_question: 'Change ONE sound to turn "{from}" into "{to}".',
    word_chain_step1: 'Step 1: Tap the sound box that changes.',
    word_chain_step2: 'Step 2: Choose the new spelling tile for that box.',
    word_chain_check: 'Build new word',
    word_chain_correct: 'Yes! You swapped one sound to make the new word.',
    word_chain_retry: 'Listen to which sound changed (beginning, middle, or end) and try once more.',
    word_chain_missed: 'See how one sound box changed to make the new word.',
    word_chain_hear: 'Hear the words',
  },
  prepare: function (p) {
    p = p || {};
    var line = function (v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
    var fromWord = line(p.fromWord, 30), word = line(p.word, 30);
    var fromG = Array.isArray(p.fromGraphemes) ? p.fromGraphemes.map(function (g) { return line(g, 8); }).filter(Boolean) : [];
    var tiles = Array.isArray(p.tileChoices) ? p.tileChoices.map(function (g) { return line(g, 8); }).filter(Boolean) : [];
    var idx = Math.floor(Number(p.changeIndex));
    var correctTile = line(p.correctTile, 8);
    if (!fromWord || !word || fromG.length < 2 || !(idx >= 0 && idx < fromG.length) || !correctTile || tiles.indexOf(correctTile) < 0) {
      return { missing: ['fromWord', 'word', 'fromGraphemes', 'changeIndex', 'correctTile', 'tileChoices'] };
    }
    return {
      item: {
        word: word,
        fromWord: fromWord,
        fromGraphemes: fromG,
        tileChoices: tiles,
        changeIndex: p.check ? -1 : idx,
        fromAudio: line(p.fromAudio, 80),
        wordAudio: line(p.wordAudio || p.audio, 80),
        answer: idx + ':' + correctTile,
      },
    };
  },
  render: function (item, ctx) {
    var L = ctx.L || {};
    var isCheck = !!ctx.check;
    var selectedSlot = -1;
    var selectedTile = '';
    var locked = false;
    var slotBtns = [], tileBtns = [];

    var qText = (L.word_chain_question || 'Change ONE sound to turn "{from}" into "{to}".')
      .replace('{from}', item.fromWord).replace('{to}', item.word);
    ctx.root.appendChild(ctx.el('p', { class: 'letters', 'data-read': '', style: 'font-size:1.35rem;margin:0 0 10px', text: qText }));
    var canPlayWord = !!((item.fromAudio || item.wordAudio) && typeof ctx.play === 'function');
    var canSpeak = typeof ctx.speakText === 'function';
    if (canPlayWord || (!isCheck && canSpeak)) {
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'margin-bottom:10px' }, [
        ctx.el('button', {
          type: 'button',
          'data-wc-hear': '',
          text: L.word_chain_hear || 'Hear the words',
          on: {
            click: function () {
              if (item.fromAudio && item.wordAudio && typeof ctx.playAll === 'function') {
                ctx.playAll([item.fromAudio, item.wordAudio]);
              } else if (canPlayWord) {
                ctx.play(item.wordAudio || item.fromAudio);
              } else if (canSpeak) {
                ctx.speakText('Turn ' + item.fromWord + ' into ' + item.word);
              }
            },
          },
        }),
      ]));
    }

    var previewEl = ctx.el('p', {
      class: 'muted',
      'data-wc-preview': '',
      role: 'status',
      'aria-live': 'polite',
      style: 'margin:0 0 10px;padding:8px 12px;border-radius:10px;border:1.5px dashed var(--line);background:var(--soft);font-weight:700',
      text: 'Preview: ' + item.fromGraphemes.join(' \u00b7 ') + ' = ' + item.fromWord,
    });
    var updatePreview = function () {
      if (selectedSlot < 0 && !selectedTile) {
        previewEl.textContent = 'Preview: ' + item.fromGraphemes.join(' \u00b7 ') + ' = ' + item.fromWord;
        return;
      }
      var nextG = item.fromGraphemes.slice();
      if (selectedSlot >= 0 && selectedTile) {
        var oldG = nextG[selectedSlot];
        nextG[selectedSlot] = '[' + selectedTile + ']';
        var blended = item.fromGraphemes.map(function (g, i) { return i === selectedSlot ? selectedTile : g; }).join('');
        previewEl.textContent = 'Preview: ' + item.fromWord + ' \u2192 ' + nextG.join(' \u00b7 ') + ' = ' + blended + '  [CHANGED Box ' + (selectedSlot + 1) + ': ' + oldG + ' \u2192 ' + selectedTile + ']';
      } else if (selectedSlot >= 0) {
        previewEl.textContent = 'Preview: Selected Box ' + (selectedSlot + 1) + ' (' + item.fromGraphemes[selectedSlot] + '). Now choose a replacement tile below.';
      } else {
        previewEl.textContent = 'Preview: Pick which sound box to replace with "' + selectedTile + '".';
      }
    };

    ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0 0 6px;font-weight:700', text: L.word_chain_step1 || 'Step 1: Tap the sound box that changes.' }));
    var slotRow = ctx.el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px', role: 'group', 'aria-label': 'Current word sound boxes' });
    item.fromGraphemes.forEach(function (g, idx) {
      var b = ctx.el('button', {
        type: 'button',
        'data-wc-slot': String(idx),
        'aria-pressed': 'false',
        style: 'min-width:68px;min-height:64px;font-size:1.6rem;font-weight:800;border:2px solid var(--line);border-radius:12px;background:var(--card);cursor:pointer',
        text: g,
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            selectedSlot = idx;
            slotBtns.forEach(function (sb, si) {
              sb.setAttribute('aria-pressed', si === idx ? 'true' : 'false');
              sb.style.borderColor = si === idx ? 'var(--accent)' : 'var(--line)';
              sb.style.background = si === idx ? 'var(--soft)' : 'var(--card)';
            });
            updatePreview();
          },
        },
      });
      slotBtns.push(b);
      slotRow.appendChild(b);
    });
    ctx.root.appendChild(slotRow);

    ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0 0 6px;font-weight:700', text: L.word_chain_step2 || 'Step 2: Choose the new spelling tile for that box.' }));
    var tileRow = ctx.el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px', role: 'group', 'aria-label': 'Replacement spelling tiles' });
    item.tileChoices.forEach(function (t) {
      var b = ctx.el('button', {
        type: 'button',
        'data-wc-tile': t,
        'aria-pressed': 'false',
        style: 'min-width:64px;min-height:52px;font-size:1.35rem;font-weight:800;border:2px solid var(--line);border-radius:10px;background:var(--card);cursor:pointer',
        text: t,
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            selectedTile = t;
            tileBtns.forEach(function (tb) {
              var on = tb.getAttribute('data-wc-tile') === t;
              tb.setAttribute('aria-pressed', on ? 'true' : 'false');
              tb.style.background = on ? 'var(--accent)' : 'var(--card)';
              tb.style.color = on ? 'var(--accent-ink)' : 'var(--ink)';
            });
            updatePreview();
          },
        },
      });
      tileBtns.push(b);
      tileRow.appendChild(b);
    });
    ctx.root.appendChild(tileRow);
    ctx.root.appendChild(previewEl);

    var hintEl = !isCheck ? ctx.el('p', { class: 'muted', 'data-wc-hint': '', hidden: true, style: 'margin:6px 0;padding:8px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-weight:600' }) : null;
    if (hintEl) ctx.root.appendChild(hintEl);
    var statusEl = ctx.el('p', { class: 'muted', role: 'status', 'aria-live': 'polite' });
    ctx.root.appendChild(statusEl);

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-wc-submit': '',
      text: L.word_chain_check || 'Build new word',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          if (selectedSlot < 0 || !selectedTile) {
            statusEl.textContent = 'Pick both the sound box that changes and the new spelling tile.';
            return;
          }
          var resp = selectedSlot + ':' + selectedTile;
          if (isCheck) {
            var res = ctx.answer(resp);
            if (res !== 'ignored' && res !== 'time_up') {
              locked = true;
              submitBtn.disabled = true;
            }
            return;
          }
          var ok = resp === String(item.answer || '');
          var out = ctx.answer(resp, ok, {
            correctText: L.word_chain_correct || 'Yes! You swapped one sound to make the new word.',
            retryText: L.word_chain_retry || 'Listen to which sound changed (beginning, middle, or end) and try once more.',
            missedText: L.word_chain_missed || 'See how one sound box changed to make the new word.',
          });
          if (out === 'retry' && hintEl && item.changeIndex >= 0) {
            var posName = item.changeIndex === 0 ? 'first' : (item.changeIndex === item.fromGraphemes.length - 1 ? 'last' : 'middle');
            hintEl.textContent = 'Hint: Listen closely to the ' + posName + ' sound box (Box ' + (item.changeIndex + 1) + ').';
            hintEl.hidden = false;
            if (typeof ctx.support === 'function') ctx.support('wordChainCue');
          } else if (out !== 'retry') {
            locked = true;
            submitBtn.disabled = true;
            if (hintEl && item.changeIndex >= 0) {
              var expParts = String(item.answer || '').split(':');
              var expTile = expParts[1] || '';
              var swapPos = item.changeIndex === 0 ? 'first' : (item.changeIndex === item.fromGraphemes.length - 1 ? 'last' : 'middle');
              hintEl.textContent = 'Sound swap: ' + item.fromWord + ' \u2192 ' + item.word + ' (changed ' + swapPos + ' sound ' + item.fromGraphemes[item.changeIndex] + ' \u2192 ' + expTile + ').';
              hintEl.setAttribute('data-wc-summary', '1');
              hintEl.hidden = false;
            }
          }
        },
      },
    });
    ctx.root.appendChild(ctx.el('div', { class: 'row' }, [submitBtn]));
    return { focus: function () { if (slotBtns[0]) slotBtns[0].focus(); } };
  },
  score: function (item, answer, response) {
    var got = String(response == null ? '' : response).trim();
    return { correct: got !== '' && got === String(answer || '').trim(), digitsCorrect: null, digitsPossible: null };
  },
};
