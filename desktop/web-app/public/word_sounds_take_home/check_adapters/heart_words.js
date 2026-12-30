// Practice and check adapter: Heart Words Orthographic Mapping (heart_words).
// Student hears/reads the irregular high-frequency word, inspects its sound-spelling
// boxes, taps the tricky part(s) to mark by heart ([♥ HEART] non-color-only badge),
// and reads the word in its decodable sentence.
module.exports = {
  id: 'heart_words',
  title: 'Heart Words',
  labels: {
    heart_words_intro: 'Map each word by sound. Tap the tricky spelling part you need to know by heart.',
    heart_words_directions: 'Tap the spelling box(es) that make a surprising sound, then check your answer.',
    heart_words_question: 'Which spelling part(s) in this word do we learn by heart?',
    heart_words_hear: 'Hear the word',
    heart_words_check: 'Check my heart part',
    heart_words_need_pick: 'Tap at least one spelling box to mark the heart part first.',
    heart_words_correct: 'Yes! You spotted the heart part and mapped the word.',
    heart_words_retry: 'Not quite. Listen closely to each sound box and try once more.',
    heart_words_missed: 'Here is the heart part to remember.',
    heart_words_sentence_label: 'Read it in a sentence:',
    heart_words_recall_start: 'Hide word & spell from memory',
    heart_words_recall_check: 'Check my spelling',
    heart_words_recall_show: 'Show word',
    heart_words_recall_ok: '\u2713 Mapped from memory!',
  },
  prepare: function (p) {
    p = p || {};
    var line = function (v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
    var word = line(p.word, 40);
    var graphemes = Array.isArray(p.graphemes) ? p.graphemes.map(function (g) { return line(g, 12); }).filter(Boolean) : [];
    var heartIndices = Array.isArray(p.heartIndices) ? p.heartIndices.map(function (n) { return Math.floor(Number(n)); }).filter(function (n) { return n >= 0 && n < graphemes.length; }) : [];
    if (!word || graphemes.length < 2 || !heartIndices.length) return { missing: ['word', 'graphemes', 'heartIndices'] };
    heartIndices.sort(function (a, b) { return a - b; });
    var answer = heartIndices.join(',');
    var out = {
      word: word,
      graphemes: graphemes,
      phonemes: Array.isArray(p.phonemes) ? p.phonemes.map(function (ph) { return line(ph, 12); }) : [],
      heartRule: p.check ? '' : line(p.heartRule, 220),
      sentence: line(p.sentence, 220),
      answer: answer,
      wordAudio: line(p.wordAudio || p.audio, 80),
      sentenceAudio: line(p.sentenceAudio, 80),
    };
    return { item: out };
  },
  render: function (item, ctx) {
    var L = ctx.L || {};
    var isCheck = !!ctx.check;
    var picked = Object.create(null);
    var locked = false;
    var btns = [];

    ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0', text: L.heart_words_question || 'Which spelling part(s) in this word do we learn by heart?' }));
    var wordEl = ctx.el('p', { class: 'letters', lang: 'en', 'data-read': '', 'data-hw-word': '', style: 'font-size:2.1rem;margin:8px 0', text: item.word });
    ctx.root.appendChild(wordEl);
    if (!isCheck) {
      ctx.root.appendChild(ctx.el('p', {
        class: 'muted',
        'data-hw-sound-count': String(item.graphemes.length),
        style: 'margin:0 0 8px;font-size:.9rem;font-weight:700',
        text: item.graphemes.length + ' sounds \u00b7 Tap each box left to right and mark the tricky heart part(s).',
      }));
    }

    if (item.wordAudio && typeof ctx.play === 'function') {
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'margin-bottom:10px' }, [
        ctx.el('button', { type: 'button', 'data-hw-hear': '', on: { click: function () { ctx.play(item.wordAudio); } }, text: L.heart_words_hear || 'Hear the word' }),
      ]));
    } else if (typeof ctx.speakText === 'function') {
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'margin-bottom:10px' }, [
        ctx.el('button', { type: 'button', 'data-hw-hear': '', on: { click: function () { ctx.speakText(item.word); } }, text: L.heart_words_hear || 'Hear the word' }),
      ]));
    }

    var boxRow = ctx.el('div', { style: 'display:flex;flex-wrap:wrap;gap:10px;margin:12px 0', role: 'group', 'aria-label': 'Sound-spelling boxes' });
    item.graphemes.forEach(function (g, idx) {
      var badge = ctx.el('span', { 'data-hw-badge': String(idx), style: 'display:block;font-size:.78rem;font-weight:800;margin-bottom:4px;min-height:1.1em', text: 'Regular' });
      var b = ctx.el('button', {
        type: 'button',
        'data-hw-box': String(idx),
        'aria-pressed': 'false',
        style: 'min-width:76px;min-height:74px;padding:10px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer;text-align:center',
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            picked[idx] = !picked[idx];
            b.setAttribute('aria-pressed', picked[idx] ? 'true' : 'false');
            b.style.borderColor = picked[idx] ? '#be123c' : 'var(--line)';
            b.style.background = picked[idx] ? '#fff1f2' : 'var(--card)';
            badge.textContent = picked[idx] ? '\u2665 HEART' : 'Regular';
          },
        },
      }, [
        badge,
        ctx.el('span', { style: 'display:block;font-size:1.65rem;font-weight:800', text: g }),
      ]);
      btns.push({ btn: b, badge: badge, idx: idx });
      boxRow.appendChild(b);
    });
    ctx.root.appendChild(boxRow);

    var ruleBox = !isCheck ? ctx.el('div', { 'data-hw-rule': '', hidden: true, style: 'margin:10px 0;padding:10px 14px;border-radius:12px;border:2px solid var(--accent);background:var(--soft)' }) : null;
    if (ruleBox) ctx.root.appendChild(ruleBox);
    var recallBox = !isCheck ? ctx.el('div', { 'data-hw-recall-box': '', hidden: true, style: 'margin:10px 0;padding:10px 14px;border-radius:12px;border:1.5px dashed var(--accent);background:var(--card)' }) : null;
    if (recallBox) ctx.root.appendChild(recallBox);
    var statusEl = ctx.el('p', { class: 'muted', role: 'status', 'aria-live': 'polite' });
    ctx.root.appendChild(statusEl);

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-hw-check': '',
      text: L.heart_words_check || 'Check my heart part',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          var chosen = Object.keys(picked).filter(function (k) { return picked[k]; }).map(Number).sort(function (a, b) { return a - b; });
          if (!chosen.length) {
            statusEl.textContent = L.heart_words_need_pick || 'Tap at least one spelling box to mark the heart part first.';
            return;
          }
          var resp = chosen.join(',');
          if (isCheck) {
            var res = ctx.answer(resp);
            if (res !== 'ignored' && res !== 'time_up') {
              locked = true;
              submitBtn.disabled = true;
              btns.forEach(function (x) { x.btn.disabled = true; });
            }
            return;
          }
          var ok = resp === String(item.answer || '');
          var out = ctx.answer(resp, ok, {
            correctText: L.heart_words_correct || 'Yes! You spotted the heart part and mapped the word.',
            retryText: L.heart_words_retry || 'Not quite. Listen closely to each sound box and try once more.',
            missedText: L.heart_words_missed || 'Here is the heart part to remember.',
          });
          if (out === 'retry') {
            if (typeof ctx.support === 'function') ctx.support('heartWordHint');
            if (ruleBox && item.phonemes && item.phonemes.length) {
              ruleBox.textContent = 'Sound clue: ' + item.phonemes.filter(Boolean).map(function (ph) { return '/' + ph + '/'; }).join(' \u00b7 ');
              ruleBox.hidden = false;
            }
          } else {
            locked = true;
            submitBtn.disabled = true;
            var expectedSet = String(item.answer || '').split(',');
            btns.forEach(function (x) {
              x.btn.disabled = true;
              var isH = expectedSet.indexOf(String(x.idx)) >= 0;
              x.badge.textContent = isH ? '\u2665 HEART' : 'Regular';
              if (isH) { x.btn.style.borderColor = '#be123c'; x.btn.style.background = '#fff1f2'; }
            });
            if (ruleBox) {
              ruleBox.textContent = '';
              if (item.heartRule) ruleBox.appendChild(ctx.el('p', { style: 'margin:0 0 6px;font-weight:700', text: '\u2665 ' + item.heartRule }));
              if (item.sentence) ruleBox.appendChild(ctx.el('p', { style: 'margin:0', text: (L.heart_words_sentence_label || 'Read it in a sentence:') + ' ' + item.sentence }));
              ruleBox.hidden = false;
            }
            if (recallBox) {
              recallBox.textContent = '';
              var rStatus = ctx.el('p', { class: 'muted', role: 'status', 'aria-live': 'polite', 'data-hw-recall-status': '', style: 'margin:6px 0 0;font-weight:700' });
              var rForm = ctx.el('div', { hidden: true, style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px' });
              var rInput = ctx.el('input', {
                type: 'text',
                autocomplete: 'off',
                autocapitalize: 'none',
                spellcheck: 'false',
                maxlength: '32',
                'data-hw-recall-input': '',
                'aria-label': 'Type the heart word from memory',
                placeholder: 'Type the word...',
                style: 'min-height:44px;padding:6px 10px;border:2px solid var(--line);border-radius:10px;font:inherit;font-size:1.1rem;font-weight:700;width:180px',
              });
              var revealWord = function () {
                wordEl.textContent = item.word;
                wordEl.removeAttribute('aria-label');
                boxRow.hidden = false;
              };
              var checkRecall = function () {
                var typed = String(rInput.value || '').trim().toLowerCase().replace(/[^a-z']/g, '');
                if (!typed) {
                  rStatus.textContent = 'Type the word first, then check.';
                  return;
                }
                revealWord();
                if (typed === String(item.word || '').toLowerCase()) {
                  rStatus.textContent = (L.heart_words_recall_ok || '\u2713 Mapped from memory!') + ' "' + item.word + '" is locked in.';
                  if (typeof ctx.support === 'function') ctx.support('heartWordRecall');
                } else {
                  var mappedStr = item.graphemes.map(function (g, gi) {
                    return expectedSet.indexOf(String(gi)) >= 0 ? ('[' + g + ' \u2665]') : g;
                  }).join(' \u00b7 ');
                  rStatus.textContent = '\u2717 Almost! Compare "' + typed + '" with ' + mappedStr + ' and try again.';
                }
              };
              rInput.addEventListener('keydown', function (ev) {
                if (ev.key === 'Enter') { ev.preventDefault(); checkRecall(); }
              });
              rForm.appendChild(rInput);
              rForm.appendChild(ctx.el('button', { type: 'button', class: 'primary', 'data-hw-recall-check': '', text: L.heart_words_recall_check || 'Check my spelling', on: { click: checkRecall } }));
              rForm.appendChild(ctx.el('button', { type: 'button', 'data-hw-recall-show': '', text: L.heart_words_recall_show || 'Show word', on: { click: revealWord } }));
              var startBtn = ctx.el('button', {
                type: 'button',
                'data-hw-recall-start': '',
                text: L.heart_words_recall_start || 'Hide word & spell from memory',
                on: {
                  click: function () {
                    wordEl.textContent = '\u2022 \u2022 \u2022';
                    wordEl.setAttribute('aria-label', 'Word hidden for spelling from memory');
                    boxRow.hidden = true;
                    rForm.hidden = false;
                    rInput.value = '';
                    rStatus.textContent = 'Say "' + item.graphemes.length + ' sounds" quietly, then type the word.';
                    rInput.focus();
                  },
                },
              });
              recallBox.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0 0 6px;font-weight:700', text: 'Bonus Orthographic Lock-In (optional):' }));
              recallBox.appendChild(startBtn);
              recallBox.appendChild(rForm);
              recallBox.appendChild(rStatus);
              recallBox.hidden = false;
            }
          }
        },
      },
    });
    ctx.root.appendChild(ctx.el('div', { class: 'row' }, [submitBtn]));
    return { focus: function () { if (btns[0]) btns[0].btn.focus(); } };
  },
  score: function (item, answer, response) {
    var got = String(response == null ? '' : response).trim();
    return { correct: got !== '' && got === String(answer || '').trim(), digitsCorrect: null, digitsPossible: null };
  },
};
