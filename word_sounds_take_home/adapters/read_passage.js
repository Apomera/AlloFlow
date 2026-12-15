// Take-home adapter: Read the Story (read_passage).
// App: board { story, parts: [{text} | {before, after}], options: [word + 3] }
// built from a gated three-sentence story, one blank per sentence that holds
// the word (word_sounds_setup_source.jsx:4742-4768, splitPackSentence
// 2474-2483, packStoryIsUsable 2504-2527). The player takes it when story is
// set, some part is a blank and options (>= 2) hold the word
// (word_sounds_module.js:13128-13167) and prints every part, one choice
// filling every blank (20929-21028). Picture clue, else "Your word:" card
// (20938-20945,20978-20989). Graded by tap at 20946-20954 -> checkAnswer(w,
// rpWord): lower-cased, trimmed comparison (17099-17113), 2 tries. The prompt,
// story and per-sentence clips are packed by setup (5423-5436); after a right
// answer the app reads the story back line by line when the sentence split
// matches the parts, else the whole-story clip (17301-17337).
// 2026-11-13 parity: the file does that too, by itself once the praise clip is over
// (payoff; the Hear the story button stays). Choices print as written, so a name
// keeps its capital (the app lower-cases its chips: file has / app lacks).

var SPLIT = /(?<=[.!?])\s+/;
function pictureFor(text, env) {
  var raw = typeof env.packImage === 'function' ? env.packImage(text) : null;
  if (typeof raw !== 'string' || !raw || /^https?:/i.test(raw)) return null;
  return env.image(/^data:/i.test(raw) ? raw : 'data:image/png;base64,' + raw);
}
// A blank line as printed: the authored sentence when the fragments locate the
// word in it (WS_CORE.preparedSentenceParts), else the app's own layout of the
// trimmed fragments, sentence-initial blanks capitalized (20973).
function blankLine(core, sentence, part, word) {
  var located = typeof sentence === 'string' ? core.preparedSentenceParts(sentence, part.before, word, part.after) : null;
  if (located) return { before: located.before, answer: located.answer, after: located.after };
  return {
    before: part.before ? part.before + ' ' : '',
    answer: part.before ? word : word.charAt(0).toUpperCase() + word.slice(1),
    after: part.after ? (/^[.,!?;:]/.test(part.after) ? '' : ' ') + part.after : '',
  };
}

module.exports = {
  id: 'read_passage',
  title: 'Read the Story',
  labels: {
    read_passage_prompt: 'Read the story. Which word finishes it?',
    read_passage_picture_practice: 'Use the picture to choose a word.',
    read_passage_matching_practice: 'Match your word to a choice.',
    read_passage_word_hint: 'Your word:',
    read_passage_picture_clue: 'Picture clue: {word}',
    read_passage_story: 'Story',
    read_passage_blank: 'blank',
    read_passage_hear_instructions: 'Hear the instructions',
    read_passage_hear_story: 'Hear the story',
    read_passage_syllable_dots: 'Syllable dots (\u00b7)',
    read_passage_choose: 'Choose {word}',
    read_passage_correct: 'Yes! That word finishes the story.',
    read_passage_missed: 'The word {word} finishes the story.',
    read_passage_answer_mark: '(the answer)',
    read_passage_di_retry: 'Re-read the sentence with the blank and check the sentence before it for meaning clues.',
  },
  prepare: function (w, env) {
    var core = env.core;
    var board = w && w.activityItems && w.activityItems.read_passage;
    var word = String(env.word);
    var lower = word.toLowerCase().trim();
    var story = board && typeof board.story === 'string' ? board.story.trim() : '';
    var parts = board && Array.isArray(board.parts) ? board.parts : [];
    var raw = board && Array.isArray(board.options) ? board.options.map(function (v) { return String(v == null ? '' : v).trim(); }).filter(Boolean) : [];
    // The player's gate (13137-13147).
    if (!story || !parts.some(function (p) { return p && !p.text; }) || raw.length < 2) return { missing: ['board'] };
    var options = [], seen = Object.create(null);
    // One choice for each key, the same key render() grades with (2026-11-13, answer audit): "ice  cream" beside
    // "ice cream" showed two choices that look the same, one of them graded wrong. The word's own spelling is kept.
    var keyOf = function (s) { var t = String(s == null ? '' : s); try { t = t.normalize('NFC'); } catch (_) {} return t.toLowerCase().trim().replace(/\s+/g, ' '); };
    var at = Object.create(null);
    raw.forEach(function (o) {
      var k = keyOf(o);
      if (!seen[k]) { seen[k] = true; at[k] = options.length; options.push(o); }
      else if (o === word.trim() && k === keyOf(word)) options[at[k]] = o;
    });
    if (!seen[keyOf(word)] || options.length < 2) return { missing: ['board'] };
    var sentences = story.split(SPLIT).map(function (s) { return s.trim(); }).filter(Boolean);
    var aligned = sentences.length === parts.length;
    var lines = parts.map(function (p, i) {
      if (p && p.text) return { text: String(p.text) };
      var part = { before: String((p && p.before) || '').trim(), after: String((p && p.after) || '').trim() };
      return blankLine(core, aligned ? sentences[i] : null, part, word);
    });
    var prompt = env.packClip('Read the story. Which word finishes it?');
    if (!prompt) return { missing: ['question'] };
    // Read-back (17318-17336): line by line when the split matches the parts,
    // else the whole-story clip. Optional: the item is complete without it.
    var readBack = [];
    if (aligned && sentences.length > 1) {
      var lineClips = sentences.map(function (s) { return env.packClip(s); });
      if (lineClips.every(Boolean)) readBack = lineClips;
    }
    if (!readBack.length) { var whole = env.packClip(story); if (whole) readBack = [whole]; }
    return { item: { target: word, lines: lines, options: options, picture: pictureFor(word, env), prompt: prompt,
      readBack: readBack, readBackByLine: readBack.length > 1, introAudio: [prompt], answerAudio: [] } };
  },
  render: function (item, ctx) {
    // The key prepare() uses (2026-11-13): spaces or an accent written two ways are one choice.
    var norm = function (s) { var t = String(s == null ? '' : s); try { t = t.normalize('NFC'); } catch (_) {} return t.toLowerCase().trim().replace(/\s+/g, ' '); };
    var doc = ctx.root.ownerDocument;
    var picture = ctx.image(item.picture);
    var blanks = [];
    var lineNodes = [];
    var run = 0;
    var watchingStop = false;
    var mark = function (index) {
      lineNodes.forEach(function (n, i) {
        var on = i === index;
        n.style.background = on ? 'var(--ok-bg)' : '';
        if (on) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current');
      });
    };
    var onDocStop = function (e) {
      if (!ctx.root.isConnected || (e && e.target && e.target.closest && e.target.closest('[data-player-stop-audio]'))) halt();
    };
    var onDocKey = function (e) {
      if (!ctx.root.isConnected) { halt(); return; }
      if (!e || e.repeat || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      var k = String(e.key || '');
      if (k === 'Escape' || k === 'Esc') halt();
    };
    var watchStop = function (on) {
      if (!doc || !doc.addEventListener || watchingStop === on) return;
      watchingStop = on;
      if (on) { doc.addEventListener('click', onDocStop, true); doc.addEventListener('keydown', onDocKey, true); }
      else { doc.removeEventListener('click', onDocStop, true); doc.removeEventListener('keydown', onDocKey, true); }
    };
    var halt = function () { run++; watchStop(false); mark(-1); };
    var sylOn = false;
    var chunkWord = function (w) {
      if (w.length < 5) return w;
      return w.replace(/([aeiouy]+)([^aeiouy\s]+)([aeiouy])/gi, function (m, v1, cons, v2) {
        if (cons.length === 1) return v1 + '\u00b7' + cons + v2;
        return v1 + cons.slice(0, 1) + '\u00b7' + cons.slice(1) + v2;
      });
    };
    var chunkText = function (s) { return String(s || '').replace(/[A-Za-z]{5,}/g, chunkWord); };
    var textSlots = [];
    // data-read: running text, where the shell's reading focus can go.
    var storyBox = ctx.el('div', { role: 'group', 'aria-label': ctx.L.read_passage_story, class: 'letters', lang: 'en', dir: 'ltr', 'data-read': '',
      style: 'font-size:clamp(1.2rem,4.5vw,1.6rem);border:1px solid var(--line);border-radius:14px;padding:12px clamp(12px,3.5vw,16px);margin:12px 0;overflow-wrap:anywhere' });
    item.lines.forEach(function (line) {
      var node;
      if (line.text != null) {
        var tn = doc.createTextNode(line.text);
        textSlots.push({ node: tn, raw: line.text });
        node = ctx.el('p', { style: 'margin:6px 0;padding:2px 6px;border-radius:8px' }, [tn]);
      } else {
        var blank = ctx.el('span', { style: 'display:inline-block;min-width:4.5em;border-bottom:3px dashed var(--muted);text-align:center' }, [
          ctx.el('span', { 'aria-hidden': 'true', text: '\u00a0' }), ctx.el('span', { class: 'sr', text: ctx.L.read_passage_blank })]);
        blanks.push({ node: blank, answer: line.answer });
        var tb = doc.createTextNode(line.before || '');
        var ta = doc.createTextNode(line.after || '');
        textSlots.push({ node: tb, raw: line.before || '' }, { node: ta, raw: line.after || '' });
        node = ctx.el('p', { style: 'margin:6px 0;padding:2px 6px;border-radius:8px;white-space:pre-wrap' }, [tb, blank, ta]);
      }
      lineNodes.push(node);
      storyBox.appendChild(node);
    });
    var sylBtn = ctx.el('button', { type: 'button', 'data-syllable-dots': '', 'aria-pressed': 'false', on: { click: function () {
      sylOn = !sylOn;
      sylBtn.setAttribute('aria-pressed', sylOn ? 'true' : 'false');
      textSlots.forEach(function (s) { s.node.nodeValue = sylOn ? chunkText(s.raw) : s.raw; });
      if (ctx.isDone()) blanks.forEach(function (b) { b.node.textContent = sylOn ? chunkText(b.answer) : b.answer; });
      if (sylOn) ctx.support('syllableDots');
    } }, text: ctx.L.read_passage_syllable_dots || 'Syllable dots (\u00b7)' });
    var after = ctx.el('div', { class: 'row' });
    var isCheck = !!(ctx.check || (ctx.helpPlan && ctx.helpPlan.mode === 'check'));
    var retryCue = !isCheck ? ctx.el('p', {
      class: 'muted',
      'data-di-retry-cue': '1',
      style: 'margin:6px 0;padding:8px 12px;border-radius:10px;border:1px solid var(--accent);background:var(--soft);font-weight:600',
      hidden: true,
      text: ctx.L.read_passage_di_retry || 'Re-read the sentence with the blank and check the sentence before it for meaning clues.',
    }) : null;
    var picEl = picture ? ctx.el('img', { class: 'picture', src: picture, alt: 'Picture clue' }) : null;
    ctx.root.appendChild(ctx.el('p', { class: 'letters', text: ctx.L.read_passage_prompt }));
    if (picture) ctx.root.appendChild(ctx.el('p', { class: 'muted', text: ctx.L.read_passage_picture_practice }));
    if (picEl) ctx.root.appendChild(picEl);
    ctx.root.appendChild(storyBox);
    ctx.root.appendChild(ctx.el('div', { class: 'row' }, [
      ctx.el('button', { type: 'button', on: { click: function () { halt(); ctx.support('questionReplays'); ctx.play(item.prompt); } }, text: ctx.L.read_passage_hear_instructions }),
      sylBtn,
    ]));
    var cards = [];
    var list = ctx.el('ul', { class: 'choices' });
    item.options.forEach(function (option) {
      var right = norm(option) === norm(item.target);
      var choose = ctx.el('button', { type: 'button', class: 'primary', 'aria-label': ctx.fmt(ctx.L.read_passage_choose, { word: option }),
        on: { click: function () {
          if (ctx.isDone() || choose.getAttribute('aria-disabled') === 'true') return;
          var outcome = ctx.answer(option, right, { correctText: ctx.L.read_passage_correct, missedText: ctx.fmt(ctx.L.read_passage_missed, { word: item.target }) });
          if (outcome !== 'correct' && !isCheck) {
            box.classList.add('tried'); choose.setAttribute('aria-disabled', 'true');
            if (outcome === 'retry' && retryCue) retryCue.hidden = false;
            if (outcome === 'retry' && !ctx.noFocus) {
              var nx = cards.filter(function (c) { return c.choose.getAttribute('aria-disabled') !== 'true'; })[0];
              if (nx && nx.choose && typeof nx.choose.focus === 'function') { try { nx.choose.focus({ preventScroll: true }); } catch (_) { try { nx.choose.focus(); } catch (_) {} } }
            }
          }
        } } }, [ctx.el('span', { class: 'letters', lang: 'en', text: option })]);
      var box = ctx.el('li', { class: 'choice' }, [choose]);
      cards.push({ box: box, choose: choose, right: right });
      list.appendChild(box);
    });
    if (retryCue) ctx.root.appendChild(retryCue);
    ctx.root.appendChild(list);
    ctx.root.appendChild(after);
    // Follow-along read-back: each line is highlighted while its clip plays.
    // A newer run, Escape/stop, or leaving the screen ends the old one.
    // auto: the read-back after a right answer (not a help the student asked for).
    var readBack = function (auto) {
      var mine = ++run;
      if (auto !== true) ctx.support('storyReadBacks');
      if (!item.readBackByLine) { watchStop(false); mark(-1); ctx.play(item.readBack[0]); return; }
      watchStop(true);
      var step = function (i) {
        if (mine !== run) return;
        if (!ctx.root.isConnected || i >= item.readBack.length) { watchStop(false); mark(-1); return; }
        mark(i);
        ctx.play(item.readBack[i]).then(function (ok) {
          if (mine !== run) return;
          if (ok === false) { watchStop(false); mark(-1); return; }
          step(i + 1);
        });
      };
      step(0);
    };
    if (typeof ctx.keys === 'function') {
      ctx.keys(function (key) {
        var k = String(key == null ? '' : key);
        if (k === 'Escape' || k === 'Esc') {
          var active = watchingStop;
          halt();
          if (typeof ctx.stop === 'function') ctx.stop();
          return active;
        }
        return false;
      });
    }
    return {
      stop: halt,
      // The R key: replay revealed story after isDone(), otherwise replay the instructions.
      replay: function () {
        halt();
        if (ctx.isDone() && item.readBack && item.readBack.length) { readBack(false); return; }
        if (!item.prompt) return false;
        ctx.play(item.prompt);
      },
      // After a right answer, once the praise is over, the story is read back line by line (the app's payoff).
      payoff: function () { if (item.readBack && item.readBack.length) readBack(true); },
      reveal: function () {
        if (picEl) picEl.setAttribute('alt', ctx.fmt(ctx.L.read_passage_picture_clue, { word: item.target }));
        // Every blank fills with the word as written in its sentence.
        blanks.forEach(function (b) {
          b.node.textContent = sylOn ? chunkText(b.answer) : b.answer;
          b.node.style.borderBottomStyle = 'solid';
          b.node.style.color = 'var(--ok)';
        });
        cards.forEach(function (c) {
          c.choose.setAttribute('aria-disabled', 'true');
          if (c.right && !c.box.classList.contains('right')) {
            c.box.classList.add('right');
            c.choose.setAttribute('aria-label', c.choose.getAttribute('aria-label') + ' ' + ctx.L.read_passage_answer_mark);
          }
        });
        if (item.readBack && item.readBack.length && !after.childNodes.length) {
          after.appendChild(ctx.el('button', { type: 'button', on: { click: function () { readBack(false); } }, text: ctx.L.read_passage_hear_story }));
        }
      },
    };
  },
};
