// Practice and check adapter: Example vs. Non-Example (vocab_example_sort).
// Deep academic vocabulary task: student classifies 2-4 concrete scenarios as
// showing the target word or not showing it. Pure DOM, zero outer closures, strict CSP.
module.exports = {
  id: 'vocab_example_sort',
  title: 'Example or Not?',
  labels: {
    vocab_example_sort_intro: 'Read each situation. Decide if it shows the word or not.',
    vocab_example_sort_directions: 'Read each situation and choose Shows it or Does not show it.',
    vocab_example_sort_question: 'Which situations show this word?',
    vocab_example_sort_yes: 'Shows it',
    vocab_example_sort_no: 'Does not show it',
    vocab_example_sort_check: 'Check my answers',
    vocab_example_sort_correct: 'Yes! You sorted every example accurately.',
    vocab_example_sort_retry: 'Check the highlighted cards and adjust your choice, then try once more.',
    vocab_example_sort_missed: 'Review which situations match the word meaning below.',
    vocab_example_sort_need_all: 'Choose an answer for every card before checking.',
    vocab_example_sort_hint: 'Meaning clue: {meaning}',
    vocab_example_sort_hear: 'Hear the word',
  },
  prepare: function (p) {
    p = p || {};
    var line = function (v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
    var word = line(p.word, 80);
    if (!word) return { missing: ['word'] };
    var rawCards = Array.isArray(p.cards) ? p.cards : [];
    var cards = [];
    for (var i = 0; i < rawCards.length && cards.length < 4; i++) {
      var c = rawCards[i] || {};
      var txt = line(c.text, 220);
      if (!txt) continue;
      cards.push({
        id: 'c' + (cards.length + 1),
        text: txt,
        fits: !!c.fits,
        reason: line(c.reason, 180),
      });
    }
    if (cards.length < 2) return { missing: ['cards'] };
    var answer = cards.map(function (c) { return c.id + '=' + (c.fits ? 'yes' : 'no'); }).join(';');
    var cleanCards = p.check ? cards.map(function (c) { return { id: c.id, text: c.text }; }) : cards;
    return {
      item: {
        word: word,
        meaning: line(p.meaning, 220),
        wordAudio: line(p.wordAudio || p.askAudio || p.audio, 80),
        cards: cleanCards,
        answer: answer,
        lang: /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})?$/.test(String(p.lang || '')) ? String(p.lang) : 'en',
      },
    };
  },
  render: function (item, ctx) {
    var L = ctx.L || {};
    var isCheck = !!ctx.check;
    var cards = Array.isArray(item.cards) ? item.cards : [];
    var picks = Object.create(null);
    var locked = false;
    var rowEls = [];

    ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0', text: L.vocab_example_sort_question || 'Which situations show this word?' }));
    ctx.root.appendChild(ctx.el('p', { class: 'letters', lang: item.lang || 'en', 'data-read': '', style: 'font-size:1.85rem;margin:8px 0', text: item.word }));
    var canPlayWord = !!(item.wordAudio && typeof ctx.play === 'function');
    var canSpeak = typeof ctx.speakText === 'function';
    if (canPlayWord || (!isCheck && canSpeak)) {
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'margin-bottom:8px' }, [
        ctx.el('button', {
          type: 'button',
          'data-ves-hear': '',
          text: L.vocab_example_sort_hear || 'Hear the word',
          on: { click: function () { if (canPlayWord) ctx.play(item.wordAudio); else if (canSpeak) ctx.speakText(item.word); } },
        }),
      ]));
    }

    var hintEl = !isCheck && item.meaning
      ? ctx.el('p', {
          class: 'muted',
          'data-ves-hint': '',
          hidden: true,
          style: 'margin:6px 0;padding:8px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-weight:600',
          text: (L.vocab_example_sort_hint || 'Meaning clue: {meaning}').replace('{meaning}', item.meaning),
        })
      : null;
    if (hintEl) ctx.root.appendChild(hintEl);

    var list = ctx.el('div', { style: 'display:grid;gap:10px;margin:10px 0' });
    cards.forEach(function (card) {
      var reasonEl = !isCheck ? ctx.el('p', { class: 'muted', 'data-ves-reason': card.id, hidden: true, style: 'margin:6px 0 0;font-size:.9rem' }) : null;
      var yesBtn = ctx.el('button', {
        type: 'button',
        'data-ves-pick': card.id + ':yes',
        'aria-pressed': 'false',
        style: 'min-height:44px;padding:8px 14px;border-radius:10px;border:2px solid var(--line);background:var(--card);font:inherit;font-weight:700;cursor:pointer',
        text: L.vocab_example_sort_yes || 'Shows it',
      });
      var noBtn = ctx.el('button', {
        type: 'button',
        'data-ves-pick': card.id + ':no',
        'aria-pressed': 'false',
        style: 'min-height:44px;padding:8px 14px;border-radius:10px;border:2px solid var(--line);background:var(--card);font:inherit;font-weight:700;cursor:pointer',
        text: L.vocab_example_sort_no || 'Does not show it',
      });
      var choose = function (val) {
        if (locked || ctx.isDone()) return;
        picks[card.id] = val;
        yesBtn.setAttribute('aria-pressed', val === 'yes' ? 'true' : 'false');
        noBtn.setAttribute('aria-pressed', val === 'no' ? 'true' : 'false');
        yesBtn.style.background = val === 'yes' ? 'var(--accent)' : 'var(--card)';
        yesBtn.style.color = val === 'yes' ? 'var(--accent-ink)' : 'var(--ink)';
        noBtn.style.background = val === 'no' ? 'var(--accent)' : 'var(--card)';
        noBtn.style.color = val === 'no' ? 'var(--accent-ink)' : 'var(--ink)';
      };
      yesBtn.addEventListener('click', function () { choose('yes'); });
      noBtn.addEventListener('click', function () { choose('no'); });
      var box = ctx.el('div', {
        'data-ves-card': card.id,
        style: 'padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card)',
      }, [
        ctx.el('p', { lang: item.lang || 'en', style: 'margin:0 0 8px;font-size:1.05rem;line-height:1.45', text: card.text }),
        ctx.el('div', { class: 'row', role: 'group', 'aria-label': 'Classify situation ' + card.id }, [yesBtn, noBtn]),
        reasonEl,
      ]);
      rowEls.push({ card: card, box: box, yesBtn: yesBtn, noBtn: noBtn, reasonEl: reasonEl });
      list.appendChild(box);
    });
    ctx.root.appendChild(list);

    var noteEl = ctx.el('p', { class: 'muted', role: 'status', 'aria-live': 'polite', style: 'margin:6px 0' });
    ctx.root.appendChild(noteEl);

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-ves-check': '',
      text: L.vocab_example_sort_check || 'Check my answers',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          var allPicked = cards.every(function (c) { return picks[c.id] === 'yes' || picks[c.id] === 'no'; });
          if (!allPicked) {
            noteEl.textContent = L.vocab_example_sort_need_all || 'Choose an answer for every card before checking.';
            return;
          }
          var resp = cards.map(function (c) { return c.id + '=' + picks[c.id]; }).join(';');
          if (isCheck) {
            var res = ctx.answer(resp);
            if (res !== 'ignored' && res !== 'time_up') {
              locked = true;
              submitBtn.disabled = true;
              rowEls.forEach(function (r) { r.yesBtn.disabled = true; r.noBtn.disabled = true; });
            }
            return;
          }
          var ok = resp === String(item.answer || '');
          var out = ctx.answer(resp, ok, {
            correctText: L.vocab_example_sort_correct || 'Yes! You sorted every example accurately.',
            retryText: L.vocab_example_sort_retry || 'Check the highlighted cards and adjust your choice, then try once more.',
            missedText: L.vocab_example_sort_missed || 'Review which situations match the word meaning below.',
          });
          if (out === 'retry') {
            if (hintEl) hintEl.hidden = false;
            if (typeof ctx.support === 'function') ctx.support('exampleSortHint');
            rowEls.forEach(function (r) {
              var expected = r.card.fits ? 'yes' : 'no';
              var right = picks[r.card.id] === expected;
              r.box.style.borderColor = right ? '#065f46' : '#b45309';
              if (r.reasonEl) {
                if (right) {
                  r.reasonEl.textContent = '\u2713 Looks good!';
                  r.reasonEl.hidden = false;
                } else if (r.card.reason) {
                  r.reasonEl.textContent = '\u2717 Re-check: ' + r.card.reason;
                  r.reasonEl.hidden = false;
                } else {
                  r.reasonEl.textContent = '\u2717 Re-check this situation against the word meaning.';
                  r.reasonEl.hidden = false;
                }
              }
            });
          } else {
            locked = true;
            submitBtn.disabled = true;
            rowEls.forEach(function (r) {
              r.yesBtn.disabled = true;
              r.noBtn.disabled = true;
              if (r.reasonEl) {
                var expLbl = r.card.fits ? (L.vocab_example_sort_yes || 'Shows it') : (L.vocab_example_sort_no || 'Does not show it');
                r.reasonEl.textContent = expLbl + (r.card.reason ? ' — ' + r.card.reason : '');
                r.reasonEl.hidden = false;
              }
            });
          }
        },
      },
    });
    ctx.root.appendChild(ctx.el('div', { class: 'row' }, [submitBtn]));
    return { focus: function () { if (rowEls[0]) rowEls[0].yesBtn.focus(); } };
  },
  score: function (item, answer, response) {
    var got = String(response == null ? '' : response).trim();
    return { correct: got !== '' && got === String(answer || '').trim(), digitsCorrect: null, digitsPossible: null };
  },
};
