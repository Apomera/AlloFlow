// Practice adapter: Connected Decodable Text Transfer (decodable_transfer).
// Bridges isolated phonics practice into connected text reading (WWC Foundational Reading K-3 Rec 4)
// with focus-word highlights, optional syllable dots, and a quick comprehension/focus-word check.
module.exports = {
  id: 'decodable_transfer',
  title: 'Read in a Short Story',
  labels: {
    decodable_transfer_intro: 'Read this short decodable story aloud, then answer the quick check below.',
    decodable_transfer_directions: 'Read every sentence in the story, then answer the question.',
    decodable_transfer_pattern: 'Pattern focus:',
    decodable_transfer_focus_words: 'Focus words to spot:',
    decodable_transfer_correct: 'Nice reading! You spotted the pattern inside a real story.',
    decodable_transfer_retry: 'Look back at the underlined focus words in the story and try once more.',
    decodable_transfer_missed: 'Review the focus word highlighted in the story.',
    decodable_transfer_hear: 'Hear this story',
  },
  prepare: function (p) {
    p = p || {};
    var line = function (v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
    var sentences = Array.isArray(p.sentences) ? p.sentences.map(function (s) { return line(s, 260); }).filter(Boolean) : [];
    var choices = Array.isArray(p.checkChoices) ? p.checkChoices.map(function (c) { return line(c, 80); }).filter(Boolean) : [];
    var answer = line(p.checkAnswer, 80);
    if (!sentences.length || choices.length < 2 || !answer || choices.indexOf(answer) < 0) {
      return { missing: ['sentences', 'checkChoices', 'checkAnswer'] };
    }
    return {
      item: {
        word: line(p.title, 80) || 'Decodable Story',
        patternFocus: line(p.patternFocus, 100),
        sentences: sentences,
        storyAudio: line(p.storyAudio || p.audio, 80),
        sentenceAudio: Array.isArray(p.sentenceAudio) ? p.sentenceAudio.map(function (a) { return line(a, 80); }).filter(Boolean).slice(0, 12) : [],
        focusWords: Array.isArray(p.focusWords) ? p.focusWords.map(function (w) { return line(w, 30); }).filter(Boolean).slice(0, 12) : [],
        prompt: line(p.checkPrompt, 180) || 'Which focus word appeared in this decodable story?',
        choices: choices,
        answer: answer,
      },
    };
  },
  render: function (item, ctx) {
    var L = ctx.L || {};
    var btns = [];
    var tried = [];
    ctx.root.appendChild(ctx.el('h3', { style: 'margin:0 0 6px', text: item.word }));
    if (item.patternFocus) {
      ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0 0 10px;font-weight:700', text: (L.decodable_transfer_pattern || 'Pattern focus:') + ' ' + item.patternFocus }));
    }
    var sentClips = Array.isArray(item.sentenceAudio) ? item.sentenceAudio.filter(Boolean) : [];
    var canPlayStory = !!((item.storyAudio || sentClips.length) && typeof ctx.play === 'function');
    var canSpeak = typeof ctx.speakText === 'function';
    if (canPlayStory || canSpeak) {
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'margin-bottom:10px' }, [
        ctx.el('button', {
          type: 'button',
          'data-dec-hear': '',
          text: L.decodable_transfer_hear || 'Hear this story',
          on: {
            click: function () {
              if (sentClips.length > 1 && typeof ctx.playAll === 'function') ctx.playAll(sentClips);
              else if (canPlayStory) ctx.play(item.storyAudio || sentClips[0]);
              else if (canSpeak) ctx.speakText(item.sentences.join(' '));
            },
          },
        }),
      ]));
    }
    var focusSet = Object.create(null);
    (item.focusWords || []).forEach(function (w) {
      var k = String(w || '').toLowerCase().trim();
      if (k) focusSet[k] = true;
    });
    var hasFocusSet = Object.keys(focusSet).length > 0;
    var storyBox = ctx.el('div', { 'data-dec-story': '', style: 'padding:14px 16px;border-radius:12px;border:2px solid var(--line);background:var(--soft);margin-bottom:12px;display:grid;gap:8px' });
    item.sentences.forEach(function (s) {
      var p = ctx.el('p', { lang: 'en', 'data-read': '', 'aria-label': s, style: 'margin:0;font-size:1.25rem;line-height:1.55' });
      if (!hasFocusSet) {
        p.textContent = s;
      } else {
        var toks = String(s).split(/([A-Za-z']+)/);
        toks.forEach(function (tok) {
          if (!tok) return;
          if (/^[A-Za-z']+$/.test(tok) && focusSet[tok.toLowerCase()]) {
            p.appendChild(ctx.el('mark', {
              'data-dec-focus-hit': tok.toLowerCase(),
              style: 'background:transparent;color:inherit;text-decoration:underline;text-decoration-thickness:2.5px;text-underline-offset:3px;font-weight:800',
              text: tok,
            }));
          } else {
            p.appendChild(ctx.root.ownerDocument.createTextNode(tok));
          }
        });
      }
      storyBox.appendChild(p);
    });
    ctx.root.appendChild(storyBox);
    if (item.focusWords && item.focusWords.length) {
      ctx.root.appendChild(ctx.el('p', { class: 'muted', style: 'margin:0 0 10px;font-size:.95rem', text: (L.decodable_transfer_focus_words || 'Focus words to spot:') + ' ' + item.focusWords.join(', ') }));
    }
    ctx.root.appendChild(ctx.el('p', { style: 'margin:6px 0;font-weight:700', text: item.prompt }));
    var list = ctx.el('ul', { class: 'choices', style: 'grid-template-columns:repeat(2,minmax(0,1fr))' });
    item.choices.forEach(function (choice, idx) {
      var b = ctx.el('button', {
        type: 'button',
        'data-choice': String(idx + 1),
        style: 'width:100%;min-height:48px;font-size:1.1rem;font-weight:700',
        text: choice,
        on: {
          click: function () {
            if (ctx.isDone() || tried[idx]) return;
            var ok = choice === item.answer;
            var out = ctx.answer(choice, ok, {
              correctText: L.decodable_transfer_correct || 'Nice reading! You spotted the pattern inside a real story.',
              retryText: L.decodable_transfer_retry || 'Look back at the underlined focus words in the story and try once more.',
              missedText: L.decodable_transfer_missed || 'Review the focus word highlighted in the story.',
            });
            if (out === 'retry') {
              tried[idx] = true;
              b.setAttribute('aria-disabled', 'true');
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
    return { correct: String(response || '') === String(answer || ''), digitsCorrect: null, digitsPossible: null };
  },
};
