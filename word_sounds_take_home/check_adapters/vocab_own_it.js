// Practice adapter: Own It — Use in a Sentence (vocab_own_it).
// Productive vocabulary writing practice with 3 toggleable UDL starters, transparent
// local structural checklist (target word present + context clue length), and local Ear Test playback.
module.exports = {
  id: 'vocab_own_it',
  title: 'Own It: Use the Word',
  labels: {
    vocab_own_it_intro: 'Write your own sentence using each word with a clear context clue.',
    vocab_own_it_directions: 'Write one clear sentence that uses the word accurately.',
    vocab_own_it_question: 'Write a sentence of your own using this word so a reader can tell what it means.',
    vocab_own_it_save: 'Save my sentence',
    vocab_own_it_saved: 'Sentence saved for your teacher to review.',
    vocab_own_it_need_text: 'Write a short sentence using the word before saving.',
    vocab_own_it_ear: 'Hear my sentence',
    vocab_own_it_hear: 'Hear the word',
  },
  prepare: function (p) {
    p = p || {};
    var line = function (v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
    var word = line(p.word, 80);
    if (!word) return { missing: ['word'] };
    var starters = Array.isArray(p.starters) && p.starters.length
      ? p.starters.map(function (s) { return line(s, 140); }).filter(Boolean).slice(0, 3)
      : ['In science or reading, ' + word + ' is important because ', 'You can spot ' + word + ' when ', 'A clear example of ' + word + ' is '];
    return {
      item: {
        word: word,
        meaning: line(p.meaning, 220),
        example: line(p.example, 220),
        wordAudio: line(p.wordAudio || p.askAudio || p.audio, 80),
        starters: starters,
        practice: true,
        answer: word,
        lang: /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})?$/.test(String(p.lang || '')) ? String(p.lang) : 'en',
      },
    };
  },
  render: function (item, ctx) {
    var L = ctx.L || {};
    var locked = false;
    ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0', text: L.vocab_own_it_question || 'Write a sentence of your own using this word so a reader can tell what it means.' }));
    ctx.root.appendChild(ctx.el('p', { class: 'letters', lang: item.lang || 'en', 'data-read': '', style: 'font-size:1.85rem;margin:8px 0 4px', text: item.word }));
    var canPlayWord = !!(item.wordAudio && typeof ctx.play === 'function');
    var canSpeak = typeof ctx.speakText === 'function';
    if (canPlayWord || canSpeak) {
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'margin-bottom:8px' }, [
        ctx.el('button', {
          type: 'button',
          'data-voi-hear': '',
          text: L.vocab_own_it_hear || 'Hear the word',
          on: { click: function () { if (canPlayWord) ctx.play(item.wordAudio); else if (canSpeak) ctx.speakText(item.word); } },
        }),
      ]));
    }
    if (item.meaning) {
      ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0 0 8px', text: 'Meaning: ' + item.meaning }));
    }

    var ta = ctx.el('textarea', {
      rows: '4',
      maxlength: '400',
      'data-voi-input': '',
      'aria-label': 'Write a sentence using ' + item.word,
      placeholder: 'Write your sentence using "' + item.word + '" and add a clue about its meaning...',
      style: 'width:100%;font:inherit;font-size:1.08rem;padding:10px 12px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink)',
    });

    var stemRow = ctx.el('div', { class: 'row', style: 'margin:8px 0', role: 'group', 'aria-label': 'Optional sentence starters' });
    (Array.isArray(item.starters) ? item.starters : []).forEach(function (st, idx) {
      stemRow.appendChild(ctx.el('button', {
        type: 'button',
        'data-voi-starter': String(idx + 1),
        style: 'min-height:40px;font-size:.92rem',
        text: '+ Starter ' + (idx + 1),
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            var cur = String(ta.value || '').trim();
            ta.value = (cur ? (cur + ' ') : '') + st;
            refresh();
            ta.focus();
          },
        },
      }));
    });
    ctx.root.appendChild(stemRow);
    ctx.root.appendChild(ta);

    var pillWord = ctx.el('span', { 'data-voi-pill': 'word', style: 'display:inline-block;padding:4px 10px;border-radius:999px;border:1.5px solid var(--line);font-size:.86rem;font-weight:700', text: '\u25CB Used "' + item.word + '"' });
    var pillClue = ctx.el('span', { 'data-voi-pill': 'clue', style: 'display:inline-block;padding:4px 10px;border-radius:999px;border:1.5px solid var(--line);font-size:.86rem;font-weight:700', text: '\u25CB Added context clue (8+ words)' });
    var pillEnd = ctx.el('span', { 'data-voi-pill': 'end', style: 'display:inline-block;padding:4px 10px;border-radius:999px;border:1.5px solid var(--line);font-size:.86rem;font-weight:700', text: '\u25CB Complete sentence (. ! ?)' });
    ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'margin:8px 0' }, [pillWord, pillClue, pillEnd]));

    var statusEl = ctx.el('p', { class: 'muted', role: 'status', 'aria-live': 'polite', style: 'margin:4px 0' });
    ctx.root.appendChild(statusEl);

    var refresh = function () {
      var val = String(ta.value || '').trim();
      var wc = val ? val.split(/\s+/).filter(Boolean).length : 0;
      var rootStem = String(item.word || '').toLowerCase().replace(/(?:e|y|s|ed|ing)$/, '');
      var hasWord = val.toLowerCase().indexOf(String(item.word || '').toLowerCase()) >= 0 || (rootStem.length >= 4 && val.toLowerCase().indexOf(rootStem) >= 0);
      var hasClue = wc >= 8;
      var hasEnd = /[.!?]["']?$/.test(val) && /^[A-Z]/.test(val);
      pillWord.textContent = (hasWord ? '\u2713 ' : '\u25CB ') + 'Used "' + item.word + '"';
      pillClue.textContent = (hasClue ? '\u2713 ' : '\u25CB ') + 'Added context clue (8+ words)';
      pillEnd.textContent = (hasEnd ? '\u2713 ' : '\u25CB ') + 'Complete sentence (. ! ?)';
      pillWord.style.borderColor = hasWord ? '#065f46' : 'var(--line)';
      pillClue.style.borderColor = hasClue ? '#065f46' : 'var(--line)';
      pillEnd.style.borderColor = hasEnd ? '#065f46' : 'var(--line)';
    };
    ta.addEventListener('input', refresh);

    var actions = ctx.el('div', { class: 'row', style: 'margin-top:8px' });
    if (typeof ctx.speakText === 'function') {
      actions.appendChild(ctx.el('button', {
        type: 'button',
        'data-voi-ear': '',
        text: L.vocab_own_it_ear || 'Hear my sentence',
        on: { click: function () { if (String(ta.value || '').trim()) ctx.speakText(String(ta.value || '').trim()); } },
      }));
    }
    var saveBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-voi-save': '',
      text: L.vocab_own_it_save || 'Save my sentence',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          var val = String(ta.value || '').trim();
          if (!val) {
            statusEl.textContent = L.vocab_own_it_need_text || 'Write a short sentence using the word before saving.';
            ta.focus();
            return;
          }
          locked = true;
          ta.disabled = true;
          saveBtn.disabled = true;
          if (typeof ctx.answer === 'function') {
            ctx.answer(val.slice(0, 80), true, { correctText: L.vocab_own_it_saved || 'Sentence saved for your teacher to review.' });
          } else if (typeof ctx.practice === 'function') {
            ctx.practice(val.slice(0, 80), L.vocab_own_it_saved || 'Sentence saved for your teacher to review.', { advance: true });
          }
        },
      },
    });
    actions.appendChild(saveBtn);
    ctx.root.appendChild(actions);
    return { focus: function () { ta.focus(); } };
  },
  score: function (item, answer, response) {
    return { correct: String(response == null ? '' : response).trim().length > 0, digitsCorrect: null, digitsPossible: null };
  },
};
