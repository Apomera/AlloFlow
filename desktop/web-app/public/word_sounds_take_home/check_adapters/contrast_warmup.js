// Practice-only adapter: Minimal-Pair Listening Warm-Up (contrast_warmup).
// Zero-deficit ear-training warm-up generated from packets_l1_phonology.js minimal pairs.
module.exports = {
  id: 'contrast_warmup',
  title: 'Listening Warm-Up',
  labels: {
    contrast_warmup_intro: 'Listen closely to two similar English words before starting practice.',
    contrast_warmup_directions: 'Listen to both words, notice the sound difference, then continue.',
    contrast_warmup_hear_a: 'Hear Word 1',
    contrast_warmup_hear_b: 'Hear Word 2',
    contrast_warmup_hear_both: 'Hear both side-by-side',
    contrast_warmup_quiz_btn: 'Quick Ear Check (optional)',
    contrast_warmup_ready: 'I heard the difference — continue',
    contrast_warmup_done: 'Warm-up complete.',
  },
  prepare: function (p) {
    p = p || {};
    var line = function (v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
    var wordA = line(p.wordA, 40), wordB = line(p.wordB, 40);
    if (!wordA || !wordB) return { missing: ['wordA', 'wordB'] };
    return {
      item: {
        word: wordA + ' / ' + wordB,
        wordA: wordA,
        wordB: wordB,
        wordAAudio: line(p.wordAAudio, 80),
        wordBAudio: line(p.wordBAudio, 80),
        label: line(p.label, 80) || 'Sound contrast warm-up',
        tip: line(p.tip, 180) || ('Compare the sounds in "' + wordA + '" and "' + wordB + '".'),
        practice: true,
        answer: 'ready',
      },
    };
  },
  render: function (item, ctx) {
    var L = ctx.L || {};
    ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0 0 6px;font-weight:700', text: item.label }));
    ctx.root.appendChild(ctx.el('p', { style: 'margin:0 0 12px', text: item.tip }));
    var makeDiffWordNode = function (word, other) {
      var a = String(word || ''), b = String(other || '');
      var pre = 0;
      while (pre < a.length && pre < b.length && a.charAt(pre).toLowerCase() === b.charAt(pre).toLowerCase()) pre++;
      var suf = 0;
      while (suf < (a.length - pre) && suf < (b.length - pre) && a.charAt(a.length - 1 - suf).toLowerCase() === b.charAt(b.length - 1 - suf).toLowerCase()) suf++;
      var mid = a.slice(pre, a.length - suf);
      var p = ctx.el('p', { class: 'letters', 'aria-label': a, style: 'font-size:1.7rem;margin:0 0 8px' });
      if (!mid || mid === a) {
        p.textContent = a;
        return p;
      }
      if (pre > 0) p.appendChild(ctx.root.ownerDocument.createTextNode(a.slice(0, pre)));
      p.appendChild(ctx.el('u', { 'data-l1-diff': mid, style: 'text-decoration-thickness:3px;text-underline-offset:3px;font-weight:900', text: mid }));
      if (suf > 0) p.appendChild(ctx.root.ownerDocument.createTextNode(a.slice(a.length - suf)));
      return p;
    };
    var canPlayA = !!(item.wordAAudio && typeof ctx.play === 'function');
    var canPlayB = !!(item.wordBAudio && typeof ctx.play === 'function');
    var canSpeak = typeof ctx.speakText === 'function';
    var playWordA = function () { if (canPlayA) ctx.play(item.wordAAudio); else if (canSpeak) ctx.speakText(item.wordA); };
    var playWordB = function () { if (canPlayB) ctx.play(item.wordBAudio); else if (canSpeak) ctx.speakText(item.wordB); };
    var pairRow = ctx.el('div', { 'data-l1-pair': '', style: 'display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px' }, [
      ctx.el('div', { style: 'flex:1 1 140px;padding:12px;border:2px solid var(--line);border-radius:12px;background:var(--soft);text-align:center' }, [
        makeDiffWordNode(item.wordA, item.wordB),
        (canPlayA || canSpeak)
          ? ctx.el('button', { type: 'button', 'data-l1-hear': 'a', on: { click: playWordA }, text: L.contrast_warmup_hear_a || 'Hear Word 1' })
          : null,
      ]),
      ctx.el('div', { style: 'flex:1 1 140px;padding:12px;border:2px solid var(--line);border-radius:12px;background:var(--soft);text-align:center' }, [
        makeDiffWordNode(item.wordB, item.wordA),
        (canPlayB || canSpeak)
          ? ctx.el('button', { type: 'button', 'data-l1-hear': 'b', on: { click: playWordB }, text: L.contrast_warmup_hear_b || 'Hear Word 2' })
          : null,
      ]),
    ]);
    ctx.root.appendChild(pairRow);

    if ((canPlayA && canPlayB) || canSpeak) {
      var quizTarget = '';
      var quizStatus = ctx.el('p', { class: 'muted', role: 'status', 'aria-live': 'polite', 'data-l1-quiz-status': '', style: 'margin:6px 0 0;font-weight:700' });
      var quizPickRow = ctx.el('div', { class: 'row', hidden: true, style: 'gap:8px;margin-top:8px' }, [
        ctx.el('button', {
          type: 'button',
          'data-l1-quiz-pick': 'a',
          text: item.wordA,
          on: {
            click: function () {
              if (!quizTarget) return;
              quizStatus.textContent = quizTarget === 'a'
                ? ('\u2713 Good ear! That was "' + item.wordA + '".')
                : ('\u2717 Listen again \u2014 that was "' + item.wordB + '". Compare the underlined sound!');
            },
          },
        }),
        ctx.el('button', {
          type: 'button',
          'data-l1-quiz-pick': 'b',
          text: item.wordB,
          on: {
            click: function () {
              if (!quizTarget) return;
              quizStatus.textContent = quizTarget === 'b'
                ? ('\u2713 Good ear! That was "' + item.wordB + '".')
                : ('\u2717 Listen again \u2014 that was "' + item.wordA + '". Compare the underlined sound!');
            },
          },
        }),
      ]);
      var quizBox = ctx.el('div', { 'data-l1-quiz-box': '', style: 'margin:0 0 12px;padding:10px 12px;border-radius:10px;border:1.5px dashed var(--line);background:var(--card)' }, [
        ctx.el('div', { class: 'row', style: 'gap:8px' }, [
          ctx.el('button', {
            type: 'button',
            'data-l1-hear-both': '',
            text: L.contrast_warmup_hear_both || 'Hear both side-by-side',
            on: {
              click: function () {
                if (canPlayA && canPlayB && typeof ctx.playAll === 'function') ctx.playAll([item.wordAAudio, item.wordBAudio]);
                else if (canSpeak) ctx.speakText(item.wordA + '. ' + item.wordB + '.');
                else if (canPlayA) ctx.play(item.wordAAudio);
              },
            },
          }),
          ctx.el('button', {
            type: 'button',
            'data-l1-quiz-btn': '',
            text: L.contrast_warmup_quiz_btn || 'Quick Ear Check (optional)',
            on: {
              click: function () {
                quizTarget = quizTarget === 'a' ? 'b' : 'a';
                quizPickRow.hidden = false;
                quizStatus.textContent = 'Listen closely and tap the word you heard.';
                if (quizTarget === 'a') playWordA(); else playWordB();
              },
            },
          }),
        ]),
        quizPickRow,
        quizStatus,
      ]);
      ctx.root.appendChild(quizBox);
    }
    var goBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-l1-continue': '',
      text: L.contrast_warmup_ready || 'I heard the difference \u2014 continue',
      on: {
        click: function () {
          if (ctx.isDone()) return;
          goBtn.disabled = true;
          if (typeof ctx.answer === 'function') ctx.answer('ready', true, { correctText: L.contrast_warmup_done || 'Warm-up complete.' });
          else if (typeof ctx.practice === 'function') ctx.practice('ready', L.contrast_warmup_done || 'Warm-up complete.', { advance: true });
        },
      },
    });
    ctx.root.appendChild(ctx.el('div', { class: 'row' }, [goBtn]));
    return { focus: function () { goBtn.focus(); } };
  },
  score: function () {
    return { correct: true, digitsCorrect: null, digitsPossible: null };
  },
};
