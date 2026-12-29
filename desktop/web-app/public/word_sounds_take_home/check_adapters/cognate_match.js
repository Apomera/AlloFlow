// Bilingual Academic Cognate Detective adapter (Wave 14).
// Supports both true-cognate transfer matching (English <-> Spanish / French / Portuguese + shared root)
// and zero-deficit False-Friend Watchout spotting (e.g., actual vs. actual/current, library vs. librería).
module.exports = {
  id: 'cognate_match',
  title: 'Bilingual Cognate Detective',
  labels: {
    cognate_match_intro: 'Use what you know across languages to unlock academic vocabulary.',
    cognate_match_hear: 'Hear English word',
    cognate_match_correct: 'Great transfer! You connected the word meaning across languages.',
    cognate_match_retry: 'Not quite. Compare the word parts and meaning clue, then try once more.',
    cognate_match_missed: 'Here is the language connection to remember.',
  },
  prepare: function (p) {
    p = p || {};
    var clean = function (v, max) { return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
    var word = clean(p.word, 60);
    var prompt = clean(p.prompt, 240);
    var choices = Array.isArray(p.choices) ? p.choices.map(function (c) { return clean(c, 160); }).filter(Boolean).slice(0, 4) : [];
    var answer = clean(p.answer, 160);
    if (!word || !prompt || choices.length < 2 || !answer) return { missing: ['word, prompt, choices, answer'] };
    var item = {
      word: word,
      cognateWord: clean(p.cognateWord, 60),
      langLabel: clean(p.langLabel, 40) || 'Spanish',
      kind: p.kind === 'false_friend' ? 'false_friend' : 'true_cognate',
      rootNote: clean(p.rootNote, 200),
      wordAudio: clean(p.wordAudio || p.audio, 80),
      prompt: prompt,
      choices: choices,
      answer: answer,
      target: word,
    };
    if (p.check) {
      delete item.rootNote;
    }
    return { item: item };
  },
  render: function (item, ctx) {
    var L = ctx.L || {};
    var isCheck = !!ctx.check;
    var locked = false;
    var btns = [];

    var badgeText = item.kind === 'false_friend' ? '[WATCH OUT: FALSE FRIEND]' : ('[COGNATE BRIDGE \u00b7 ' + (item.langLabel || 'Spanish').toUpperCase() + ']');
    ctx.root.appendChild(ctx.el('p', {
      'data-cm-badge': item.kind,
      style: 'display:inline-block;padding:3px 10px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);font-weight:800;font-size:.82rem;margin:0 0 8px',
      text: badgeText,
    }));

    var wordRow = [ctx.el('span', { style: 'font-size:1.5rem;font-weight:800', text: item.word })];
    if (item.cognateWord) {
      wordRow.push(ctx.el('span', { style: 'font-size:1.15rem;font-weight:700;margin-left:10px;opacity:.85', text: '\u2194 ' + item.cognateWord + ' (' + (item.langLabel || 'Spanish') + ')' }));
    }
    ctx.root.appendChild(ctx.el('p', { style: 'margin:0 0 8px' }, wordRow));

    if (!isCheck && item.cognateWord) {
      var foldAcc = function (s) {
        return String(s || '').toLowerCase()
          .replace(/[áàâäã]/g, 'a').replace(/[éèêë]/g, 'e').replace(/[íìîï]/g, 'i')
          .replace(/[óòôöõ]/g, 'o').replace(/[úùûü]/g, 'u').replace(/ñ/g, 'n').replace(/ç/g, 'c');
      };
      var wA = String(item.word || '');
      var wB = String(item.cognateWord || '');
      var fA = foldAcc(wA), fB = foldAcc(wB);
      var sharedLen = 0;
      while (sharedLen < fA.length && sharedLen < fB.length && fA.charAt(sharedLen) === fB.charAt(sharedLen)) {
        sharedLen++;
      }
      if (item.kind === 'false_friend') {
        ctx.root.appendChild(ctx.el('p', {
          'data-cm-overlap': 'false-friend',
          style: 'margin:0 0 8px;padding:6px 10px;border-radius:8px;border:1.5px dashed #b45309;background:#fffbeb;color:#78350f;font-size:.9rem;font-weight:700',
          text: '[WATCH OUT] Look-alike spelling ("' + wA + '" vs. "' + wB + '"), DIFFERENT meanings \u2014 read the choices carefully!',
        }));
      } else if (sharedLen >= 3) {
        var preA = wA.slice(0, sharedLen), restA = wA.slice(sharedLen);
        var preB = wB.slice(0, sharedLen), restB = wB.slice(sharedLen);
        ctx.root.appendChild(ctx.el('p', {
          'data-cm-overlap': preA.toLowerCase(),
          'aria-label': 'Shared root letters ' + preA + ': ' + wA + ' and ' + wB,
          style: 'margin:0 0 8px;padding:6px 10px;border-radius:8px;border:1.5px solid var(--accent);background:var(--soft);font-size:.92rem',
        }, [
          ctx.el('strong', { text: '[SHARED ROOT] ' }),
          ctx.el('u', { style: 'font-weight:800;text-decoration-thickness:2px', text: preA }),
          ctx.el('span', { text: restA + ' \u2194 ' }),
          ctx.el('u', { style: 'font-weight:800;text-decoration-thickness:2px', text: preB }),
          ctx.el('span', { text: restB }),
        ]));
      }
    }

    var canPlayWord = !!(item.wordAudio && typeof ctx.play === 'function');
    var canSpeak = typeof ctx.speakText === 'function';
    if (canPlayWord || canSpeak) {
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'margin-bottom:8px' }, [
        ctx.el('button', {
          type: 'button',
          'data-cm-hear': '',
          on: { click: function () { if (canPlayWord) ctx.play(item.wordAudio); else if (canSpeak) ctx.speakText(item.word); } },
          text: L.cognate_match_hear || 'Hear English word',
        }),
      ]));
    }

    ctx.root.appendChild(ctx.el('p', { style: 'font-weight:600;margin:0 0 10px', text: item.prompt }));

    var noteBox = !isCheck ? ctx.el('div', {
      'data-cm-note': '',
      role: 'status',
      'aria-live': 'polite',
      hidden: true,
      style: 'margin:10px 0;padding:10px 14px;border-radius:12px;border:2px solid var(--accent);background:var(--soft)',
    }) : null;

    var grid = ctx.el('div', { style: 'display:grid;gap:8px;margin:8px 0' });
    (item.choices || []).forEach(function (choice, ci) {
      var b = ctx.el('button', {
        type: 'button',
        'data-choice': String(ci),
        style: 'text-align:start;padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer',
        text: choice,
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            if (isCheck) {
              var res = ctx.answer(choice);
              if (res !== 'ignored' && res !== 'time_up') {
                locked = true;
                btns.forEach(function (x) { x.disabled = true; });
              }
              return;
            }
            var ok = choice === item.answer;
            var out = ctx.answer(choice, ok, {
              correctText: L.cognate_match_correct || 'Great transfer! You connected the word meaning across languages.',
              retryText: L.cognate_match_retry || 'Not quite. Compare the word parts and meaning clue, then try once more.',
              missedText: L.cognate_match_missed || 'Here is the language connection to remember.',
            });
            if (out === 'retry') {
              b.disabled = true;
              b.style.opacity = '0.5';
              if (noteBox && item.rootNote) {
                noteBox.hidden = false;
                noteBox.textContent = 'Language clue: ' + item.rootNote;
              }
              if (typeof ctx.support === 'function') ctx.support('cognate_bridge');
            } else if (out === 'correct' || out === 'missed') {
              locked = true;
              btns.forEach(function (x) { x.disabled = true; });
              if (noteBox && item.rootNote) {
                noteBox.hidden = false;
                noteBox.textContent = (out === 'correct' ? '\u2713 ' : '') + item.rootNote;
              }
            }
          },
        },
      });
      btns.push(b);
      grid.appendChild(b);
    });
    ctx.root.appendChild(grid);
    if (noteBox) ctx.root.appendChild(noteBox);
  },
  score: function (item, answer, response) {
    var want = String(answer == null ? '' : answer).trim().toLowerCase();
    var got = String(response == null ? '' : response).trim().toLowerCase();
    return { correct: !!want && got === want, digitsCorrect: null, digitsPossible: null };
  },
};
