// Take-home adapter: Word Scramble (word_scramble).
// App source of truth:
//   board   compileActivityItems (word_sounds_setup_source.jsx:4684-4689, 4811):
//           { letters: the word's letters in a seeded shuffle that never equals the
//           word, answer: word }. Without a board the view scrambles the word with
//           the same seeded loop (scrambleWord, word_sounds_module.js:18916-18934).
//   view    case "word_scramble" (word_sounds_module.js:19874-20027): letter tiles
//           (tap adds the letter to the answer, a used tile is disabled), one answer
//           box per letter, Clear, Check (enabled once the answer is not empty),
//           "Play word", and a "Show word" support (:18774-18789; the word is
//           otherwise hidden until answered, SMART_TEXT_VISIBILITY :7568).
//           An apostrophe, hyphen or space is a fixed slot in the answer row, not a
//           tile (wsSpellFixedChar, b38ca18141).
//   grading submitConstructionAnswer (:18887-18902): trimmed, lowercased answer
//           === trimmed, lowercased word (on its letters: wsSpellSame); the same
//           unchanged answer is not graded twice; checkAnswer("correct"|"incorrect",
//           "correct"). Default budget 2 tries (:17130). A first miss clears the
//           answer and frees every tile (checkScramble :19875-19880).
//   audio   inst_word_scramble (INST_KEY_MAP :16449); the word only on request.
// 2026-11-13 (owner): tiles and boxes show the letters in the case the word is written
// (lowercase for a normal word, a name's capital kept); the app shows capitals.
module.exports = {
  id: 'word_scramble',
  title: 'Word Scramble',
  labels: {
    word_scramble_question: 'Unscramble the letters to make the word.',
    word_scramble_how: 'Tap a letter to pick it up, then tap a box to put it there. Tap a filled box to take the letter out.',
    word_scramble_tray: 'Letters',
    word_scramble_boxes: 'Answer boxes',
    word_scramble_box_empty: 'Box {n}, empty',
    word_scramble_box_filled: 'Box {n}: {letter}',
    word_scramble_box_match: 'Box {n}: {letter}, in the right spot',
    word_scramble_pick: 'Pick up {letter}',
    word_scramble_picked: '{letter} picked up. Now choose a box.',
    word_scramble_dropped: '{letter} put back.',
    word_scramble_placed: '{letter} is in box {n}.',
    word_scramble_removed: '{letter} taken out of box {n}.',
    word_scramble_put_back: '↩ Put back',
    word_scramble_put_back_label: 'Put back in letter pool',
    word_scramble_selected: '{letter} selected. Choose another box to move it, or tap Put back.',
    word_scramble_cleared: 'All the boxes are empty again.',
    word_scramble_clear: 'Clear',
    word_scramble_check: 'Check',
    word_scramble_show_word: 'Show word',
    word_scramble_word: 'The word: {word}',
    word_scramble_empty: 'Put some letters in the boxes first.',
    word_scramble_same: 'Change your answer, then check it again.',
    word_scramble_retry: 'Not quite. The letters are back. Listen and try once more.',
    word_scramble_correct: 'Yes! The word is {word}.',
    word_scramble_missed: 'The word is {word}. Listen.',
    word_scramble_slow: 'Hear it slowly',
    word_scramble_di_retry: 'A check mark means the letter fits. Say the word slowly and fill the empty boxes.',
  },
  prepare: function (w, env) {
    var written = String(env.word || '').trim();
    var word = written.toLowerCase();
    if (!word) return { missing: ['word'] };
    // wsSpellFixedChar: an apostrophe, hyphen or space is never a tile.
    var letterRe = null;
    try { letterRe = new RegExp('[\\p{L}\\p{M}\\p{N}_]', 'u'); } catch (_) {}
    var isLetter = function (ch) { return letterRe ? letterRe.test(ch) : !/^['’\- .]$/.test(ch); };
    var board = w && w.activityItems && w.activityItems.word_scramble;
    var letters = board && Array.isArray(board.letters) ? board.letters.map(function (l) { return String(l).toLowerCase(); }).filter(isLetter) : null;
    // The board must be exactly this word's letters (one tile per letter).
    if (letters && letters.slice().sort().join('\u0000') !== word.split('').filter(isLetter).sort().join('\u0000')) return { missing: ['board'] };
    if (!letters) {
      // scrambleWord (word_sounds_module.js:18916-18928), copied exactly, then the tiles only.
      letters = word.split('');
      if (word.length > 2) {
        var seed = word.split('').reduce(function (a, c) { return a + c.charCodeAt(0); }, 0);
        for (var i = letters.length - 1; i > 0; i--) { var j = (seed + i) % (i + 1); var t = letters[i]; letters[i] = letters[j]; letters[j] = t; }
        if (letters.join('') === word) { var t2 = letters[0]; letters[0] = letters[1]; letters[1] = t2; }
      }
      letters = letters.filter(isLetter);
    }
    // 2026-11-18: the tiles never start as the word, also once its ' and - are out ("I'll": i l l) or when the two
    // swapped tiles are the same letter ("eek"): the first tile changes place with the first tile that differs.
    var tilesOf = word.split('').filter(isLetter).join('');
    if (letters.length > 1 && letters.join('') === tilesOf) {
      for (var d = 1; d < letters.length; d++) { if (letters[d] !== letters[0]) { var t3 = letters[0]; letters[0] = letters[d]; letters[d] = t3; break; } }
    }
    var missing = [];
    var wordAudio = env.wordClip(env.word);
    if (!wordAudio) missing.push('word');
    var prompt = env.bankClip('instructions', 'inst_word_scramble');
    if (!prompt) missing.push('question');
    if (missing.length) return { missing: missing };
    var item = { target: word, letters: letters, wordAudio: wordAudio, promptAudio: prompt,
      introAudio: [prompt, wordAudio], answerAudio: [wordAudio] };
    // A word written with a capital (a name): how it is written.
    if (written !== word && written.length === word.length) item.shown = written;
    return { item: item };
  },
  render: function (item, ctx) {
    var doc = ctx.root.ownerDocument;
    var L = ctx.L;
    var target = String(item.target);
    var written = item.shown && String(item.shown).length === target.length ? String(item.shown) : target;
    var letterRe = null;
    try { letterRe = new RegExp('[\\p{L}\\p{M}\\p{N}_]', 'u'); } catch (_) {}
    var fixed = function (ch) { ch = String(ch || ''); return letterRe ? !letterRe.test(ch) : /^['’\- .]$/.test(ch); };
    // The places of the word's letters (a fixed slot has no box).
    var places = [];
    for (var p = 0; p < target.length; p++) if (!fixed(target[p])) places.push(p);
    var n = places.length;
    var boxes = [];
    for (var s = 0; s < n; s++) boxes.push(null);
    // Each tile as it is written in the word: the s of "Sam" shows S.
    var takenAt = [];
    var shownOf = item.letters.map(function (letter) {
      for (var k = 0; k < places.length; k++) {
        var at = places[k];
        if (takenAt.indexOf(at) < 0 && target[at] === letter) { takenAt.push(at); return written[at]; }
      }
      return String(letter);
    });
    var picked = null;
    var pickedFrom = -1;
    var lastSubmitted = null;
    var matchedBoxes = [];
    var defaultOldHow = 'Tap a letter to pick it up, then tap a box to put it there. Tap a filled box to take the letter out.';
    var howText = (!L.word_scramble_how || L.word_scramble_how === defaultOldHow)
      ? 'Tap a letter to pick it up, then tap a box to put it there. Tap a filled box to move it, or tap Put back to return it.'
      : L.word_scramble_how;
    var locked = function () { return ctx.isDone(); };
    var up = function (ti) { return shownOf[ti]; };
    var answerText = function () { return boxes.filter(function (x) { return x != null; }).map(function (ti) { return item.letters[ti]; }).join(''); };
    // The whole word as placed, fixed slots in, once every box is full (the response); else the letters placed.
    var placedWord = function () {
      if (boxes.some(function (x) { return x == null; })) return answerText();
      var k = 0;
      return target.split('').map(function (ch) { return fixed(ch) ? ch : item.letters[boxes[k++]]; }).join('');
    };
    var own = function (text) { return String(text || '').split('').filter(function (ch) { return !fixed(ch); }).join(''); };
    var byKey = function (e) { return !e || e.detail === 0; };

    var drag = null, dragEndedAt = 0;
    var noNative = function (ev) { if (drag) ev.preventDefault(); };
    var dragged = function () { return Date.now() - dragEndedAt < 400; };
    var dragStart = function (e, ti, from, bi) {
      if (locked() || e.isPrimary === false || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = { ti: ti, from: from, bi: bi, x: e.clientX, y: e.clientY, src: e.currentTarget, ghost: null };
      Array.prototype.forEach.call(doc.querySelectorAll('[data-drag-ghost]'), function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
      e.currentTarget.addEventListener('pointermove', dragMove);
      e.currentTarget.addEventListener('pointerup', dragEnd);
      e.currentTarget.addEventListener('pointercancel', dragEnd);
      // 2026-12-09: if the tile stops hearing the press (Safari on a Mac can take it over), the page still ends the drag,
      // so its copy never stays on screen into the next activity.
      e.currentTarget.addEventListener('lostpointercapture', dragEnd);
      doc.addEventListener('pointerup', dragEnd, true);
      doc.addEventListener('pointercancel', dragEnd, true);
      doc.addEventListener('dragstart', noNative, true);
    };
    var dragMove = function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.ghost) {
        if (dx * dx + dy * dy < 100) return;
        var g = drag.src.cloneNode(true);
        ['data-ws-tile', 'data-ws-box', 'aria-label', 'aria-pressed'].forEach(function (a) { g.removeAttribute(a); });
        g.setAttribute('aria-hidden', 'true');
        g.setAttribute('data-drag-ghost', '');
        var r = drag.src.getBoundingClientRect();
        g.style.cssText += ';position:fixed;margin:0;z-index:60;pointer-events:none;opacity:.92;width:' + r.width + 'px;height:' + r.height + 'px';
        doc.body.appendChild(g);
        drag.ghost = g;
        drag.w = r.width; drag.h = r.height;
        if (drag.from === 'tray') { picked = drag.ti; pickedFrom = -1; draw(); }
        else if (drag.from === 'box') { picked = drag.ti; pickedFrom = drag.bi; draw(); }
      }
      drag.ghost.style.left = (e.clientX - drag.w / 2) + 'px';
      drag.ghost.style.top = (e.clientY - drag.h / 2) + 'px';
      e.preventDefault();
    };
    var dragEnd = function (e) {
      var d = drag;
      drag = null;
      if (!d) return;
      d.src.removeEventListener('pointermove', dragMove);
      d.src.removeEventListener('pointerup', dragEnd);
      d.src.removeEventListener('pointercancel', dragEnd);
      d.src.removeEventListener('lostpointercapture', dragEnd);
      doc.removeEventListener('pointerup', dragEnd, true);
      doc.removeEventListener('pointercancel', dragEnd, true);
      doc.removeEventListener('dragstart', noNative, true);
      if (!d.ghost) return;
      if (d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
      dragEndedAt = Date.now();
      var at = (e.type !== 'pointerup' || !ctx.root.contains(d.src)) ? null : (typeof doc.elementFromPoint === 'function' ? doc.elementFromPoint(e.clientX, e.clientY) : null);
      var boxNode = at && at.closest ? at.closest('[data-ws-box]') : null;
      var trayNode = at && at.closest ? at.closest('[data-ws-tray]') : null;
      if (boxNode && ctx.root.contains(boxNode)) {
        var to = Number(boxNode.getAttribute('data-ws-box'));
        if (d.from === 'tray') {
          picked = null; pickedFrom = -1; boxes[to] = d.ti; lastSubmitted = null;
          matchedBoxes = matchedBoxes.filter(function (x) { return x !== to; });
          draw();
          ctx.announce(ctx.fmt(L.word_scramble_placed, { letter: up(d.ti), n: to + 1 }));
        } else if (to !== d.bi) {
          var other = boxes[to];
          boxes[to] = d.ti; boxes[d.bi] = other; picked = null; pickedFrom = -1; lastSubmitted = null;
          matchedBoxes = matchedBoxes.filter(function (x) { return x !== to && x !== d.bi; });
          draw();
          ctx.announce(ctx.fmt(L.word_scramble_placed, { letter: up(d.ti), n: to + 1 }));
        } else {
          picked = null; pickedFrom = -1; draw();
        }
      } else if (trayNode && d.from === 'box') {
        boxes[d.bi] = null; picked = null; pickedFrom = -1; lastSubmitted = null;
        matchedBoxes = matchedBoxes.filter(function (x) { return x !== d.bi; });
        draw();
        ctx.announce(ctx.fmt(L.word_scramble_removed, { letter: up(d.ti), n: d.bi + 1 }));
      } else {
        picked = null; pickedFrom = -1; draw();
      }
    };

    var tray = ctx.el('ul', { class: 'row', 'data-ws-tray': '', 'aria-label': L.word_scramble_tray, style: 'list-style:none;padding:6px 0;margin:16px 0;gap:10px' });
    var tiles = item.letters.map(function (letter, ti) {
      var btn = ctx.el('button', { type: 'button', class: 'primary', 'aria-pressed': 'false', 'data-ws-tile': String(ti), 'aria-label': ctx.fmt(L.word_scramble_pick, { letter: up(ti) }),
        style: 'min-width:var(--ws-tile,56px);min-height:var(--ws-tile,56px);font-size:1.5rem;font-weight:700;touch-action:none',
        on: { click: function (e) { if (dragged()) return; onTile(ti, e); }, contextmenu: function (e) { e.preventDefault(); }, pointerdown: function (e) { dragStart(e, ti, 'tray', -1); } } }, [up(ti)]);
      var li = ctx.el('li', {}, [btn]);
      tray.appendChild(li);
      return { li: li, btn: btn };
    });
    var putBackBtn = ctx.el('button', { type: 'button', 'data-ws-put-back': '', 'data-bi-key': 'put_back', 'aria-label': L.word_scramble_put_back_label || 'Put back in letter pool',
      style: 'min-width:var(--ws-tile,56px);min-height:var(--ws-tile,56px);padding:0 16px;border-radius:16px;font-size:1.05rem;font-weight:800;border:3px dashed var(--accent);background:var(--soft);color:var(--accent);box-shadow:0 0 0 3px var(--accent)',
      on: { click: function (e) {
        if (locked() || picked == null || pickedFrom < 0) return;
        var out = picked, fromBi = pickedFrom;
        boxes[fromBi] = null; picked = null; pickedFrom = -1; lastSubmitted = null; matchedBoxes = matchedBoxes.filter(function (x) { return x !== fromBi; });
        draw();
        ctx.announce(ctx.fmt(L.word_scramble_removed, { letter: up(out), n: fromBi + 1 }));
        if (byKey(e) && tiles[out] && tiles[out].btn) { try { tiles[out].btn.focus(); } catch (_) {} }
      } } }, [L.word_scramble_put_back || '↩ Put back']);
    var putBackLi = ctx.el('li', { 'data-ws-put-back-item': '', hidden: true }, [putBackBtn]);
    tray.appendChild(putBackLi);
    var boxList = ctx.el('ol', { class: 'slots', dir: 'ltr', 'aria-label': L.word_scramble_boxes });
    var boxEls = [];
    target.split('').forEach(function (ch, i) {
      if (fixed(ch)) { boxList.appendChild(ctx.el('li', { 'aria-hidden': 'true', 'data-fixed': '', style: 'display:flex;align-items:center;font-size:1.5rem;font-weight:700' }, [written[i] === ' ' ? ' ' : written[i]])); return; }
      var bi = boxEls.length;
      var btn = ctx.el('button', { type: 'button', class: 'slot', 'data-ws-box': String(bi), 'data-box-n': String(bi + 1), style: 'min-width:var(--ws-box-w,60px);min-height:var(--ws-box-h,64px);font-size:1.5rem;font-weight:700',
        on: { click: function (e) { if (dragged()) return; onBox(bi, e); }, contextmenu: function (e) { e.preventDefault(); }, pointerdown: function (e) { if (boxes[bi] != null) dragStart(e, boxes[bi], 'box', bi); } } });
      boxList.appendChild(ctx.el('li', {}, [btn]));
      boxEls.push(btn);
    });
    var isCheck = !!(ctx.check || (ctx.helpPlan && ctx.helpPlan.mode === 'check'));
    var wordLine = ctx.el('p', { class: 'letters', hidden: true, text: ctx.fmt(L.word_scramble_word, { word: written }) });
    var retryCue = !isCheck ? ctx.el('div', {
      'data-di-retry-cue': '1',
      style: 'margin:6px 0;padding:8px 12px;border-radius:10px;border:1px solid var(--accent);background:var(--soft);display:flex;flex-wrap:wrap;align-items:center;gap:8px',
      hidden: true,
    }, [
      ctx.el('p', { class: 'muted', style: 'margin:0;font-weight:600', text: L.word_scramble_di_retry || 'A check mark means the letter fits. Say the word slowly and fill the empty boxes.' }),
      ctx.el('button', { type: 'button', 'data-ws-hint': 'true', on: { click: function () { if (locked() || isCheck) return; ctx.support('slowReplays'); ctx.play(item.wordAudio, 0.75); } }, text: L.word_scramble_slow || 'Hear it slowly' }),
    ]) : null;
    var showWord = ctx.el('button', { type: 'button', 'data-ws-hint': 'true', 'data-bi-key': 'show_word', hidden: true, 'aria-disabled': 'true', 'aria-pressed': 'false', on: { click: function () {
      if (locked() || ctx.check || ctx.attempts() <= 0) return;
      var on = wordLine.hidden;
      if (on) ctx.support('wordShown');
      wordLine.hidden = !on;
      showWord.setAttribute('aria-pressed', on ? 'true' : 'false');
    } }, text: L.word_scramble_show_word });
    var clearAll = function () { picked = null; pickedFrom = -1; matchedBoxes = []; for (var i = 0; i < n; i++) boxes[i] = null; };
    var clearBtn = ctx.el('button', { type: 'button', on: { click: function () {
      if (locked()) return;
      clearAll(); lastSubmitted = null; draw(); ctx.announce(L.word_scramble_cleared);
      if (!ctx.noFocus && tiles[0] && tiles[0].btn) { try { tiles[0].btn.focus({ preventScroll: true }); } catch (_) { try { tiles[0].btn.focus(); } catch (_) {} } }
    } }, text: L.word_scramble_clear });
    var checkBtn = ctx.el('button', { type: 'button', class: 'primary', on: { click: function () { onCheck(); } }, text: L.word_scramble_check });

    var draw = function () {
      var holding = picked != null && !locked();
      var holdingFromBox = holding && pickedFrom >= 0;
      putBackLi.hidden = !holdingFromBox;
      tray.style.outline = holdingFromBox ? '2px dashed var(--accent)' : '';
      tray.style.borderRadius = holdingFromBox ? '16px' : '';
      tiles.forEach(function (t, ti) {
        t.li.hidden = boxes.indexOf(ti) >= 0;
        var on = picked === ti && pickedFrom < 0;
        t.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        t.btn.style.transform = on ? 'translateY(-6px) scale(1.08)' : '';
        t.btn.style.boxShadow = on ? '0 0 0 3px var(--card), 0 0 0 7px var(--accent)' : '';
        t.btn.style.outline = on ? '3px solid var(--focus)' : '';
        t.btn.style.outlineOffset = on ? '2px' : '';
        if (locked()) t.btn.setAttribute('aria-disabled', 'true');
      });
      boxEls.forEach(function (btn, bi) {
        var ti = boxes[bi];
        var lifted = holdingFromBox && pickedFrom === bi && ti != null;
        var matched = !isCheck && matchedBoxes.indexOf(bi) >= 0 && ti != null;
        btn.textContent = ti == null ? '' : up(ti);
        if (ti != null) btn.setAttribute('aria-pressed', lifted ? 'true' : 'false');
        else btn.removeAttribute('aria-pressed');
        if (matched) btn.setAttribute('data-ws-matched', 'true'); else btn.removeAttribute('data-ws-matched');
        btn.style.borderStyle = ti == null ? 'dashed' : 'solid';
        btn.style.borderColor = matched ? 'var(--ok)' : (ti == null ? (holding ? 'var(--accent)' : 'var(--muted)') : 'var(--accent)');
        btn.style.background = lifted ? 'var(--accent)' : matched ? 'var(--ok-bg)' : (ti == null && holding ? 'var(--soft)' : '');
        btn.style.color = lifted ? 'var(--accent-ink)' : matched ? 'var(--ok)' : '';
        btn.style.transform = lifted ? 'translateY(-6px) scale(1.08)' : '';
        btn.style.boxShadow = lifted ? '0 0 0 3px var(--card), 0 0 0 7px var(--accent)'
          : (ti == null && holding ? '0 0 0 3px var(--accent)' : (holdingFromBox && ti != null ? '0 0 0 2px var(--accent)' : ''));
        btn.style.touchAction = ti == null ? 'manipulation' : 'none';
        var boxLabel = matched ? (L.word_scramble_box_match || 'Box {n}: {letter}, in the right spot') : L.word_scramble_box_filled;
        btn.setAttribute('aria-label', ti == null ? ctx.fmt(L.word_scramble_box_empty, { n: bi + 1 }) : ctx.fmt(boxLabel, { n: bi + 1, letter: up(ti) }));
        if (locked()) btn.setAttribute('aria-disabled', 'true');
      });
      checkBtn.setAttribute('aria-disabled', locked() || !answerText() ? 'true' : 'false');
      var canShowWord = !ctx.check && ctx.attempts() > 0 && !locked();
      showWord.hidden = !!ctx.check || ctx.attempts() <= 0;
      if (!canShowWord) showWord.setAttribute('aria-disabled', 'true');
      else showWord.removeAttribute('aria-disabled');
      if (locked()) { clearBtn.setAttribute('aria-disabled', 'true'); showWord.setAttribute('aria-disabled', 'true'); }
    };
    var nextFocus = function () {
      if (boxes.indexOf(null) < 0) return checkBtn;
      for (var k = 0; k < tiles.length; k++) if (boxes.indexOf(k) < 0) return tiles[k].btn;
      return checkBtn;
    };
    var onTile = function (ti, e) {
      if (locked() || boxes.indexOf(ti) >= 0) return;
      if (picked === ti && pickedFrom < 0) { picked = null; pickedFrom = -1; draw(); ctx.announce(ctx.fmt(L.word_scramble_dropped, { letter: up(ti) })); return; }
      picked = ti; pickedFrom = -1;
      draw();
      ctx.announce(ctx.fmt(L.word_scramble_picked, { letter: up(ti) }));
      var empty = boxes.indexOf(null);
      if (byKey(e)) boxEls[empty >= 0 ? empty : 0].focus();
    };
    var onBox = function (bi, e) {
      if (locked()) return;
      if (picked == null) {
        var inBox = boxes[bi];
        if (inBox == null) { ctx.announce(howText); return; }
        picked = inBox;
        pickedFrom = bi;
        draw();
        ctx.announce(ctx.fmt(L.word_scramble_selected || '{letter} selected. Choose another box to move it, or tap Put back.', { letter: up(inBox) }));
        return;
      }
      if (pickedFrom >= 0) {
        if (bi === pickedFrom) {
          var stayed = picked;
          picked = null; pickedFrom = -1;
          draw();
          ctx.announce(ctx.fmt(L.word_scramble_placed, { letter: up(stayed), n: bi + 1 }));
          return;
        }
        var moved = picked, fromBi = pickedFrom, other = boxes[bi];
        boxes[bi] = moved;
        boxes[fromBi] = other;
        picked = null; pickedFrom = -1; lastSubmitted = null; matchedBoxes = matchedBoxes.filter(function (x) { return x !== bi && x !== fromBi; });
        draw();
        ctx.announce(ctx.fmt(L.word_scramble_placed, { letter: up(moved), n: bi + 1 }));
        if (byKey(e)) nextFocus().focus();
        return;
      }
      var ti = picked;
      picked = null; pickedFrom = -1;
      boxes[bi] = ti; lastSubmitted = null; matchedBoxes = matchedBoxes.filter(function (x) { return x !== bi; });
      draw();
      ctx.announce(ctx.fmt(L.word_scramble_placed, { letter: up(ti), n: bi + 1 }));
      if (byKey(e)) nextFocus().focus();
    };
    var onCheck = function () {
      if (locked()) return;
      var answer = answerText().trim().toLowerCase();
      if (!answer) { ctx.announce(L.word_scramble_empty); return; }
      if (answer === lastSubmitted) { ctx.announce(L.word_scramble_same); return; }
      lastSubmitted = answer;
      // wsSpellSame: judged on the letters; "don't" is right with its apostrophe given.
      var outcome = ctx.answer(placedWord(), answer === own(target).trim().toLowerCase(), {
        correctText: ctx.fmt(L.word_scramble_correct, { word: written }),
        retryText: L.word_scramble_retry,
        missedText: ctx.fmt(L.word_scramble_missed, { word: written }),
      });
      // Keep matched letters in place (per-letter coaching) and return only mismatched tiles to the tray.
      if (outcome === 'retry') {
        if (retryCue && !isCheck) retryCue.hidden = false;
        picked = null; pickedFrom = -1; matchedBoxes = [];
        for (var bi = 0; bi < n; bi++) {
          var placedTi = boxes[bi];
          if (placedTi != null && item.letters[placedTi] === target[places[bi]]) matchedBoxes.push(bi);
          else boxes[bi] = null;
        }
        draw();
        if (!ctx.noFocus) {
          var firstFree = tiles.filter(function (t, ti) { return boxes.indexOf(ti) < 0; })[0];
          if (firstFree && firstFree.btn && typeof firstFree.btn.focus === 'function') { try { firstFree.btn.focus({ preventScroll: true }); } catch (_) { try { firstFree.btn.focus(); } catch (_) {} } }
        }
      }
    };

    if (typeof ctx.keys === 'function') {
      ctx.keys(function (key) {
        if (locked()) return false;
        var k = String(key == null ? '' : key);
        if (k === 'Escape' || k === 'Esc') {
          if (picked == null) return false;
          var drop = picked, wasBox = pickedFrom;
          picked = null; pickedFrom = -1;
          draw();
          if (wasBox >= 0) {
            ctx.announce(ctx.fmt(L.word_scramble_placed, { letter: up(drop), n: wasBox + 1 }));
            if (boxEls[wasBox]) { try { boxEls[wasBox].focus({ preventScroll: true }); } catch (_) { try { boxEls[wasBox].focus(); } catch (_) {} } }
          } else {
            ctx.announce(ctx.fmt(L.word_scramble_dropped, { letter: up(drop) }));
            if (tiles[drop] && tiles[drop].btn) { try { tiles[drop].btn.focus({ preventScroll: true }); } catch (_) { try { tiles[drop].btn.focus(); } catch (_) {} } }
          }
          return true;
        }
        if (k === 'Backspace') {
          if (picked != null && pickedFrom >= 0) {
            var selOut = boxes[pickedFrom], selBi = pickedFrom;
            boxes[selBi] = null; picked = null; pickedFrom = -1; lastSubmitted = null; matchedBoxes = matchedBoxes.filter(function (x) { return x !== selBi; });
            draw();
            ctx.announce(ctx.fmt(L.word_scramble_removed, { letter: up(selOut), n: selBi + 1 }));
            return true;
          }
          for (var bi = n - 1; bi >= 0; bi--) {
            if (boxes[bi] != null) {
              var out = boxes[bi];
              boxes[bi] = null; picked = null; pickedFrom = -1; lastSubmitted = null; matchedBoxes = matchedBoxes.filter(function (x) { return x !== bi; });
              draw();
              ctx.announce(ctx.fmt(L.word_scramble_removed, { letter: up(out), n: bi + 1 }));
              return true;
            }
          }
          return false;
        }
        if (k === 'Enter') {
          var ae = doc && doc.activeElement;
          var onBtn = !!(ae && String(ae.tagName || '').toUpperCase() === 'BUTTON' && ae !== checkBtn && !ae.closest('[hidden]') && !ae.disabled && ae.getAttribute('aria-disabled') !== 'true');
          if (onBtn) return false;
          if (!answerText()) return false;
          onCheck();
          return true;
        }
        if (k.length === 1 && !fixed(k)) {
          var lc = k.toLowerCase();
          var emptyAt = boxes.indexOf(null);
          if (emptyAt < 0) return false;
          for (var ti = 0; ti < item.letters.length; ti++) {
            if (item.letters[ti] === lc && boxes.indexOf(ti) < 0) {
              picked = null; pickedFrom = -1; boxes[emptyAt] = ti; lastSubmitted = null; matchedBoxes = matchedBoxes.filter(function (x) { return x !== emptyAt; });
              draw();
              ctx.announce(ctx.fmt(L.word_scramble_placed, { letter: up(ti), n: emptyAt + 1 }));
              return true;
            }
          }
        }
        return false;
      });
    }

    ctx.root.appendChild(ctx.el('p', { class: 'letters', text: L.word_scramble_question }));
    ctx.root.appendChild(typeof ctx.howTo === 'function' ? ctx.howTo(howText) : ctx.el('p', { class: 'muted', text: howText }));
    ctx.root.appendChild(ctx.el('div', { class: 'row' }, [
      ctx.el('button', { type: 'button', on: { click: function () { ctx.support('questionReplays'); ctx.play(item.promptAudio); } }, text: L.hear_question }),
      ctx.el('button', { type: 'button', on: { click: function () { ctx.support('wordReplays'); ctx.play(item.wordAudio); } }, text: L.hear_word }),
      showWord,
    ]));
    ctx.root.appendChild(wordLine);
    if (retryCue) ctx.root.appendChild(retryCue);
    ctx.root.appendChild(tray);
    ctx.root.appendChild(boxList);
    ctx.root.appendChild(ctx.el('div', { class: 'row' }, [clearBtn, checkBtn]));
    draw();
    return {
      reveal: function (correct) {
        picked = null; pickedFrom = -1; matchedBoxes = [];
        if (!correct) {
          var used = [];
          for (var i = 0; i < n; i++) {
            var hit = -1;
            for (var ti = 0; ti < item.letters.length && hit < 0; ti++) if (used.indexOf(ti) < 0 && item.letters[ti] === target[places[i]]) hit = ti;
            used.push(hit);
            boxes[i] = hit < 0 ? null : hit;
          }
        }
        wordLine.hidden = false;
        draw();
        boxEls.forEach(function (btn) { btn.style.borderColor = 'var(--ok)'; btn.style.background = 'var(--ok-bg)'; btn.style.color = ''; btn.style.boxShadow = ''; });
      },
    };
  },
};
