// Practice and check adapter: Word Parts & Family (vocab_word_parts).
// Connects vocabulary meaning to prefixes, roots, suffixes, and optional L1 Cognate Bridges.
module.exports = {
  id: 'vocab_word_parts',
  title: 'Word Parts & Meaning',
  labels: {
    vocab_word_parts_intro: 'Break each word into meaningful parts and choose what the highlighted part means.',
    vocab_word_parts_directions: 'Look at the word parts and choose the meaning of the highlighted part.',
    vocab_word_parts_question: 'What does the highlighted word part mean?',
    vocab_word_parts_cognate: 'Cognate bridge:',
    vocab_word_parts_correct: 'Yes! Knowing word parts helps you unlock many new words.',
    vocab_word_parts_retry: 'Not quite. Look at the word parts again and try once more.',
    vocab_word_parts_missed: 'Review the word part meaning shown below.',
    vocab_word_parts_hear: 'Hear the word',
  },
  prepare: function (p) {
    p = p || {};
    var line = function (v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
    var word = line(p.word, 80);
    var focusPart = line(p.focusPart, 40);
    var partsExpr = line(p.partsExpr, 120);
    if (!word || !focusPart || !partsExpr) return { missing: ['word', 'focusPart', 'partsExpr'] };
    if (!Array.isArray(p.choices) || p.choices.length < 2 || p.choices.length > 6) return { missing: ['choices'] };
    var texts = p.choices.map(function (c) { return line(c, 220); });
    var keys = texts.map(function (t) { return t.slice(0, 80); });
    if (texts.some(function (t) { return !t; }) || keys.some(function (k, i) { return keys.indexOf(k) !== i; })) return { missing: ['different choices'] };
    var answer = line(p.answer, 220).slice(0, 80);
    if (!answer || keys.indexOf(answer) < 0) return { missing: ['answer'] };
    var lang = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})?$/.test(String(p.lang || '')) ? String(p.lang) : 'en';
    var out = {
      word: word,
      focusPart: focusPart,
      focusRole: line(p.focusRole, 24) || 'part',
      partsExpr: partsExpr,
      wordAudio: line(p.wordAudio || p.askAudio || p.audio, 80),
      choices: texts.map(function (t) { return { text: t }; }),
      answer: answer,
      lang: lang,
    };
    if (!p.check && line(p.cognate, 140)) out.cognate = line(p.cognate, 140);
    if (!p.check && line(p.wordMeaning, 220)) out.wordMeaning = line(p.wordMeaning, 220);
    return { item: out };
  },
  render: function (item, ctx) {
    var L = ctx.L || {};
    var isCheck = !!ctx.check;
    var tried = [];
    var btns = [];

    ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0', text: L.vocab_word_parts_question || 'What does the highlighted word part mean?' }));
    ctx.root.appendChild(ctx.el('p', { class: 'letters', lang: item.lang || 'en', 'data-read': '', style: 'font-size:1.9rem;margin:8px 0 4px', text: item.word }));
    var canPlayWord = !!(item.wordAudio && typeof ctx.play === 'function');
    var canSpeak = typeof ctx.speakText === 'function';
    if (canPlayWord || (!isCheck && canSpeak)) {
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'margin-bottom:8px' }, [
        ctx.el('button', {
          type: 'button',
          'data-vwp-hear': '',
          text: L.vocab_word_parts_hear || 'Hear the word',
          on: { click: function () { if (canPlayWord) ctx.play(item.wordAudio); else if (canSpeak) ctx.speakText(item.word); } },
        }),
      ]));
    }

    var partsRow = ctx.el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0 12px', 'data-vwp-parts': '' });
    String(item.partsExpr || '').split(/\s*\+\s*/).filter(Boolean).forEach(function (tok, idx, arr) {
      var isFocus = tok.toLowerCase() === String(item.focusPart || '').toLowerCase();
      partsRow.appendChild(ctx.el('span', {
        style: isFocus
          ? 'padding:6px 12px;border-radius:10px;border:2px solid var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:800;font-size:1.15rem'
          : 'padding:6px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--soft);color:var(--ink);font-weight:700;font-size:1.1rem',
        text: isFocus ? ('[' + tok + ']') : tok,
      }));
      if (idx < arr.length - 1) partsRow.appendChild(ctx.el('span', { 'aria-hidden': 'true', style: 'font-weight:800', text: '+' }));
    });
    ctx.root.appendChild(partsRow);

    var hintBox = !isCheck && (item.cognate || item.wordMeaning)
      ? ctx.el('p', {
          class: 'muted',
          'data-vwp-hint': '',
          hidden: true,
          style: 'margin:6px 0 10px;padding:8px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-size:.95rem',
          text: (item.wordMeaning ? ('Whole word: ' + item.wordMeaning + (item.cognate ? ' · ' : '')) : '')
            + (item.cognate ? ((L.vocab_word_parts_cognate || 'Cognate bridge:') + ' ' + item.cognate) : ''),
        })
      : null;
    if (hintBox) ctx.root.appendChild(hintBox);

    var list = ctx.el('ul', { class: 'choices', style: 'grid-template-columns:1fr' });
    item.choices.forEach(function (c, i) {
      var b = ctx.el('button', {
        type: 'button',
        'data-choice': String(i + 1),
        style: 'width:100%;text-align:start;font-size:1.1rem;min-height:52px',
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
              correctText: L.vocab_word_parts_correct || 'Yes! Knowing word parts helps you unlock many new words.',
              retryText: L.vocab_word_parts_retry || 'Not quite. Look at the word parts again and try once more.',
              missedText: L.vocab_word_parts_missed || 'Review the word part meaning shown below.',
            });
            if (out === 'retry') {
              tried[i] = true;
              b.setAttribute('aria-disabled', 'true');
              b.style.opacity = '0.55';
              if (hintBox) hintBox.hidden = false;
              if (typeof ctx.support === 'function') ctx.support('wordPartsHint');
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
