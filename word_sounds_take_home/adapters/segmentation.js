// Take-home adapter: Break it Down (segmentation, Elkonin boxes).
// App source of truth:
//   board   compileActivityItems (word_sounds_setup_source.jsx:4603-4610, 4800):
//           { chips: [{ id, phoneme, type, isDistractor }] (the word's sounds plus
//           up to 5 distractor sounds, shuffled), slotCount: phonemeCount || phonemes.length }.
//   view    word_sounds_module.js:19138-19364 ("segmentation"): one box per sound
//           (boxes = phonemeCount || phonemes.length, :15077-15109), the chip tray,
//           tap-to-pick + tap-to-place (:18269-18302), "Test Sequence" (:18795),
//           Check enabled only when every box is filled.
//   grading word_sounds_module.js:19311-19356: per box, a LOCAL normalizePhoneme
//           (lowercase/trim + a small vowel/alias map) of the box chip must equal the
//           same normalisation of the expected phoneme at that index; then
//           checkAnswer("wrong","right") or ("correct","correct"). Default budget 2
//           tries (:17130). A miss keeps the boxes and marks the wrong ones (:19349).
//   audio   inst_segmentation then the word (INST_KEY_MAP :16453, :16847-16854);
//           each chip plays its sound when picked or placed (:18239, :18294).
// 2026-11-13 (answer audit): ir and ur are the sound of er (the dictionary spells it three ways: murder is m ur d er),
// so the two chips of one sound go in either box; before, only one order was right.
// 2026-11-13: each tray chip had Listen first, then the sound to pick up (as every Listen +
// Choose pair). 2026-11-18: no Listen here any more (see render): picking a tile up plays it
// and commits nothing, as in the app. With letters on, a sound whose label is not letters
// shows a name (ctx.sound: oo_short -> "short oo (book)"), else /a/.
module.exports = {
  id: 'segmentation',
  title: 'Break it Down',
  labels: {
    segmentation_question: 'Break the word into its sounds. Put each sound in a box, in order.',
    segmentation_how: 'Tap a sound to pick it up, then tap a box to put it there. Tap a filled box to take its sound out.',
    segmentation_tray: 'Sounds to place',
    segmentation_boxes: 'Sound boxes',
    segmentation_box_empty: 'Box {n}, empty',
    segmentation_box_filled: 'Box {n}: {sound}',
    segmentation_box_check: 'Box {n}: {sound}, check this one',
    segmentation_pick: 'Pick up {sound}',
    segmentation_picked: '{sound} picked up. Now choose a box.',
    segmentation_dropped: '{sound} put back.',
    segmentation_placed: '{sound} is in box {n}.',
    segmentation_swapped: 'Swapped {sound} into box {n} and {other} into box {from}.',
    segmentation_removed: '{sound} taken out of box {n}.',
    segmentation_put_back: '↩ Put back',
    segmentation_put_back_label: 'Put back in sound pool',
    segmentation_selected: '{sound} selected. Choose another box to move it, or tap Put back.',
    segmentation_cleared: 'All the boxes are empty again.',
    segmentation_clear: 'Empty the boxes',
    segmentation_play_boxes: 'Play my sounds',
    segmentation_check: 'Check',
    segmentation_fill_first: 'Put a sound in every box first.',
    segmentation_retry: 'Not quite. Fix the boxes marked to check, then try once more.',
    segmentation_correct: 'Yes! You found every sound.',
    segmentation_missed: 'The sounds are {sounds}. Listen.',
    segmentation_missed_no_letters: 'Here are the sounds, in order. Listen.',
  },
  prepare: function (w, env) {
    var board = w && w.activityItems && w.activityItems.segmentation;
    if (!board || !Array.isArray(board.chips)) return { missing: ['board'] };
    var phonemes = Array.isArray(w.phonemes) ? w.phonemes : [];
    var sounds = phonemes.map(function (p) { return env.label(p); });
    // The app's boxes come from phonemeCount || phonemes.length; its Check does
    // nothing when that differs from the expected phonemes (:19314).
    var boxes = Number(w.phonemeCount) || sounds.length;
    if (!sounds.length || sounds.some(function (s) { return !s; }) || boxes !== sounds.length) return { missing: ['board'] };
    var chips = board.chips.map(function (c) { return env.label(c && c.phoneme); });
    if (chips.length < sounds.length || chips.some(function (c) { return !c; })) return { missing: ['board'] };
    // Same local equivalence the grader uses: every expected sound needs its own chip.
    var MAP = { 'ā': 'ay', 'ē': 'ee', 'ī': 'ie', 'ō': 'oa', 'ū': 'oo', 'ă': 'a', 'ĕ': 'e', 'ĭ': 'i', 'ŏ': 'o', 'ŭ': 'u', oi: 'oy', aw: 'au', ew: 'oo', oe: 'oa', ir: 'er', ur: 'er' };
    var norm = function (p) { var l = String(p || '').toLowerCase().trim(); return Object.prototype.hasOwnProperty.call(MAP, l) ? MAP[l] : l; };
    var free = chips.map(norm);
    for (var i = 0; i < sounds.length; i++) {
      var at = free.indexOf(norm(sounds[i]));
      if (at < 0) return { missing: ['board'] };
      free[at] = null;
    }
    var missing = [];
    var wordAudio = env.wordClip(env.word);
    if (!wordAudio) missing.push('word');
    var prompt = env.bankClip('instructions', 'inst_segmentation');
    if (!prompt) missing.push('question');
    var clipOf = {};
    chips.concat(sounds).forEach(function (label) {
      if (Object.prototype.hasOwnProperty.call(clipOf, label)) return;
      clipOf[label] = env.phonemeClip(label);
      if (!clipOf[label]) missing.push('/' + label + '/');
    });
    if (missing.length) return { missing: missing };
    return { item: {
      target: sounds.join(' '), sounds: sounds, phonemes: sounds,
      chips: chips.map(function (label) { return { label: label, audio: clipOf[label] }; }),
      wordAudio: wordAudio, promptAudio: prompt,
      introAudio: [prompt, wordAudio],
      answerAudio: [wordAudio].concat(sounds.map(function (s) { return clipOf[s]; })),
    } };
  },
  helpSteps: function (item, ctx) {
    var timings = (ctx && ctx.timings) || { slowRate: 0.7, slowFallbackGapMs: 250, modelBoxGapMs: 380 };
    var sounds = Array.isArray(item.phonemes) && item.phonemes.length ? item.phonemes : (Array.isArray(item.sounds) ? item.sounds : []);
    var soundClips = Array.isArray(item.answerAudio) && item.answerAudio.length > 1 ? item.answerAudio.slice(1) : [];
    var wordClip = item.wordAudio || (Array.isArray(item.answerAudio) ? item.answerAudio[0] : null);
    // 2026-12-11 (owner: "show them the right answer first and then have the boxes get infilled"): each box of the
    // model and the cue says which tile's color it takes (slot), so with letters off the boxes fill in the tiles'
    // colors, one by one as each sound plays, instead of showing numbers. The first unused tile of the same sound.
    var MAP = { 'ā': 'ay', 'ē': 'ee', 'ī': 'ie', 'ō': 'oa', 'ū': 'oo', 'ă': 'a', 'ĕ': 'e', 'ĭ': 'i', 'ŏ': 'o', 'ŭ': 'u', oi: 'oy', aw: 'au', ew: 'oo', oe: 'oa', ir: 'er', ur: 'er' };
    var norm = function (p) { var l = String(p || '').toLowerCase().trim(); return Object.prototype.hasOwnProperty.call(MAP, l) ? MAP[l] : l; };
    var chipList = Array.isArray(item.chips) ? item.chips : [];
    var usedChip = [];
    var slots = sounds.map(function (p) {
      for (var ci = 0; ci < chipList.length; ci++) {
        if (!usedChip[ci] && chipList[ci] && norm(chipList[ci].label) === norm(p)) { usedChip[ci] = true; return ci % 6; }
      }
      return null;
    });
    return [
      { id: 'again', label: 'Listen again', announce: 'Listen again', audio: wordClip ? [wordClip] : [] },
      { id: 'slower', label: 'Slower', announce: 'Slower', audio: wordClip ? [wordClip] : [],
        rate: timings.slowRate || 0.7, fallbackAudio: soundClips.slice(), fallbackGapMs: timings.slowFallbackGapMs || 250 },
      { id: 'cue', label: 'Here is the first sound', announce: 'Here is the first sound',
        audio: soundClips.length ? [soundClips[0]] : [],
        boxes: sounds.map(function (p, idx) { return { index: idx, lit: idx === 0, filled: idx === 0, label: idx === 0 ? p : '', clip: idx === 0 ? (soundClips[0] || null) : null, slot: idx === 0 ? slots[0] : null }; }) },
      { id: 'model', label: 'Watch and listen', announce: 'Watch and listen',
        audio: soundClips.slice().concat(wordClip ? [wordClip] : []), gapMs: timings.modelBoxGapMs || 380,
        boxes: sounds.map(function (p, idx) { return { index: idx, lit: true, filled: true, label: p, clip: soundClips[idx] || null, slot: slots[idx] }; }),
        // 2026-12-11: the boxes start empty and fill in order as each sound plays (the player's runStep), then fade.
        fillInOrder: true, clearAfter: true },
    ];
  },
  // 2026-11-18 (owner: a first-time player got stuck here): the app's look, with Packets' words. Each sound is a round
  // colored tile (its letters, or a speaker), side by side, so the tiles and the boxes fit one phone screen; a filled
  // box takes its tile's color; an empty box shows where a sound goes. Tap a tile to hear it and hold it (it lifts and
  // the empty boxes light up), then tap a box, or drag the tile there with a mouse, a finger or a pen. A box's sound
  // can be dragged to another box or back to the tiles. What each move did is shown under the boxes as well as said.
  // A tile has no Listen button of its own: picking it up plays it and changes nothing until it is put in a box.
  render: function (item, ctx) {
    var doc = ctx.root.ownerDocument, win = doc.defaultView;
    var L = ctx.L;
    // word_sounds_module.js:19317-19336, copied exactly.
    var MAP = { 'ā': 'ay', 'ē': 'ee', 'ī': 'ie', 'ō': 'oa', 'ū': 'oo', 'ă': 'a', 'ĕ': 'e', 'ĭ': 'i', 'ŏ': 'o', 'ŭ': 'u', oi: 'oy', aw: 'au', ew: 'oo', oe: 'oa', ir: 'er', ur: 'er' };
    var norm = function (p) { var l = String(p || '').toLowerCase().trim(); return Object.prototype.hasOwnProperty.call(MAP, l) ? MAP[l] : l; };
    var n = item.sounds.length;
    var boxes = [];
    for (var b = 0; b < n; b++) boxes.push(null);
    var picked = null;
    var pickedFrom = -1;
    var errors = [];
    var token = 0;
    var playTimer = null;
    var defaultOldHow = 'Tap a sound to pick it up, then tap a box to put it there. Tap a filled box to take its sound out.';
    var howText = (!L.segmentation_how || L.segmentation_how === defaultOldHow)
      ? 'Tap a sound to pick it up, then tap a box to put it there. Tap a filled box to hear and move it, or tap Put back to return it.'
      : L.segmentation_how;
    // With letters on, a sound like oo_short shows its friendly name (ctx.sound).
    var said = function (label) { return typeof ctx.sound === 'function' ? ctx.sound(label) : '/' + label + '/'; };
    var name = function (ci) { return ctx.showLetters ? said(item.chips[ci].label) : ctx.fmt(L.sound_n, { n: ci + 1 }); };
    var locked = function () { return ctx.isDone(); };
    var halt = function () { token++; if (playTimer != null) { try { win.clearTimeout(playTimer); } catch (_) {} playTimer = null; } };

    // Theme-harmonized multicolored chips: 6 distinct per-theme color slots (--c0..--c5, --c0b..--c5b)
    // that automatically adapt to every Reading Tools theme (Usual, High Contrast, Soft, Dark, Ocean, Sunny,
    // Forest, Rose) and forced-colors, with zero hardcoded hex/rgb values in this adapter.
    var still = !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var chipSlot = function (ci) { return ci % 6; };
    var chipBg = function (ci) { return 'var(--c' + chipSlot(ci) + 'b,var(--soft))'; };
    var chipBd = function (ci) { return 'var(--c' + chipSlot(ci) + ',var(--accent))'; };
    // A "goes here" arrow (a character), and a speaker drawn with borders in the tile's own ink, so it is as dark as the
    // letters (an emoji speaker is pale grey on most devices). No drawing element: a file carries none.
    var icon = function (kind) {
      if (kind === 'drop') return ctx.el('span', { 'aria-hidden': 'true', 'data-seg-icon': 'drop', text: '↓', style: 'display:block;line-height:1;pointer-events:none;font-size:1.7rem;font-weight:800' });
      var part = function (css) { return ctx.el('span', { style: 'position:absolute;display:block;box-sizing:border-box;' + css }); };
      var arc = 'border:2.5px solid;border-color:transparent currentColor transparent transparent;border-radius:50%;';
      return ctx.el('span', { 'aria-hidden': 'true', 'data-seg-icon': 'sound', style: 'position:relative;display:block;width:28px;height:24px;pointer-events:none' }, [
        part('left:2px;top:8px;width:7px;height:8px;background:currentColor;border-radius:1px'),
        part('left:5px;top:3px;width:0;height:0;border-style:solid;border-width:9px 9px 9px 0;border-color:transparent currentColor transparent transparent'),
        part(arc + 'left:10px;top:7px;width:10px;height:10px'),
        part(arc + 'left:9px;top:3px;width:18px;height:18px'),
      ]);
    };
    // What a tile, or a box holding it, shows: its letters, or a speaker.
    var face = function (node, ci) {
      node.textContent = '';
      if (ctx.showLetters) node.appendChild(doc.createTextNode(name(ci))); else node.appendChild(icon('sound'));
    };
    var tileStyle = function (ci) {
      return (ctx.showLetters ? 'min-width:var(--seg-sz,64px);height:calc(var(--seg-sz,64px) - 6px);padding:0 16px;border-radius:999px;' : 'width:var(--seg-sz,64px);height:var(--seg-sz,64px);padding:0;border-radius:50%;')
        + 'display:flex;align-items:center;justify-content:center;font-size:1.25rem;font-weight:800;color:var(--ink);touch-action:none;'
        + 'background:' + chipBg(ci) + ';border:3px solid ' + chipBd(ci) + ';box-shadow:0 3px 0 ' + chipBd(ci)
        + (still ? '' : ';transition:transform .12s ease,box-shadow .12s ease');
    };
    // The line under the boxes: live status region announces each move once (no duplicate ctx.announce).
    var say = ctx.el('p', { class: 'muted', 'data-seg-say': '', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true', style: 'min-height:1.5em;margin:4px 0 0;text-align:center;font-weight:600' });
    var tell = function (text) { say.textContent = text; };
    // A click the keyboard made (detail 0) moves the focus on, as before; a tap leaves it, so the page does not jump.
    var byKey = function (e) { return !e || e.detail === 0; };
    var tray = ctx.el('ul', { class: 'row', 'data-seg-tray': '', 'aria-label': L.segmentation_tray, style: 'list-style:none;padding:6px 0;margin:8px 0;gap:12px;justify-content:center' });
    var chipEls = item.chips.map(function (chip, ci) {
      var pick = ctx.el('button', { type: 'button', class: 'primary', 'aria-pressed': 'false', 'data-seg-tile': String(ci), 'data-seg-c': String(chipSlot(ci)),
        'aria-label': ctx.fmt(L.segmentation_pick, { sound: name(ci) }), style: tileStyle(ci),
        on: { click: function (e) { if (dragged()) return; onChip(ci, e); }, contextmenu: function (e) { e.preventDefault(); }, pointerdown: function (e) { dragStart(e, ci, 'tray', -1); } } });
      face(pick, ci);
      var li = ctx.el('li', {}, [pick]);
      tray.appendChild(li);
      return { li: li, pick: pick };
    });
    var putBackBtn = ctx.el('button', { type: 'button', 'data-seg-put-back': '', 'data-bi-key': 'put_back', 'aria-label': L.segmentation_put_back_label || 'Put back in sound pool',
      style: 'min-width:var(--seg-sz,64px);min-height:var(--seg-sz,64px);padding:0 16px;border-radius:16px;font-size:1.05rem;font-weight:800;border:3px dashed var(--accent);background:var(--soft);color:var(--accent);box-shadow:0 0 0 3px var(--accent)',
      on: { click: function (e) {
        if (locked() || picked == null || pickedFrom < 0) return;
        halt();
        var out = picked, fromBi = pickedFrom;
        boxes[fromBi] = null; picked = null; pickedFrom = -1; errors = [];
        draw();
        tell(ctx.fmt(L.segmentation_removed, { sound: name(out), n: fromBi + 1 }));
        if (byKey(e) && chipEls[out] && chipEls[out].pick) { try { chipEls[out].pick.focus(); } catch (_) {} }
      } } }, [L.segmentation_put_back || '↩ Put back']);
    var putBackLi = ctx.el('li', { 'data-seg-put-back-item': '', hidden: true }, [putBackBtn]);
    tray.appendChild(putBackLi);
    var boxList = ctx.el('ol', { class: 'slots', dir: 'ltr', 'aria-label': L.segmentation_boxes, style: 'justify-content:center;margin:12px 0 0' });
    var boxEls = boxes.map(function (_, bi) {
      var btn = ctx.el('button', { type: 'button', class: 'slot', 'data-seg-box': String(bi), style: 'min-width:var(--seg-box,76px);min-height:var(--seg-box,76px);border-width:3px;border-radius:16px;font-size:1.25rem;font-weight:800',
        on: { click: function (e) { if (dragged()) return; onBox(bi, e); }, contextmenu: function (e) { e.preventDefault(); }, pointerdown: function (e) { if (boxes[bi] != null) dragStart(e, boxes[bi], 'box', bi); } } });
      boxList.appendChild(ctx.el('li', {}, [btn]));
      return btn;
    });
    // Dragging, with a mouse, a finger or a pen: a short move is still a tap. 2026-12-09: tiles and boxes block the
    // browser's right-click menu, which a long press (touchpad, touch screen, pen) or a right button opened mid-drag.
    var drag = null, dragEndedAt = 0;
    var noNative = function (ev) { if (drag) ev.preventDefault(); };
    var dragged = function () { return Date.now() - dragEndedAt < 400; };
    var dragStart = function (e, ci, from, bi) {
      if (locked() || e.isPrimary === false || (e.pointerType === 'mouse' && e.button !== 0)) return;
      drag = { ci: ci, from: from, bi: bi, x: e.clientX, y: e.clientY, src: e.currentTarget, ghost: null };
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
        halt();
        var g = drag.src.cloneNode(true);
        ['data-seg-tile', 'data-seg-box', 'aria-label', 'aria-pressed'].forEach(function (a) { g.removeAttribute(a); });
        g.setAttribute('aria-hidden', 'true');
        g.setAttribute('data-drag-ghost', '');
        var r = drag.src.getBoundingClientRect();
        g.style.cssText += ';position:fixed;margin:0;z-index:60;pointer-events:none;opacity:.92;width:' + r.width + 'px;height:' + r.height + 'px';
        doc.body.appendChild(g);
        drag.ghost = g;
        drag.w = r.width; drag.h = r.height;
        if (drag.from === 'tray') { picked = drag.ci; pickedFrom = -1; draw(); }
        else if (drag.from === 'box') { picked = drag.ci; pickedFrom = drag.bi; draw(); }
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
      if (!d.ghost) return; // a tap: its click does the rest
      if (d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
      dragEndedAt = Date.now();
      var at = (e.type !== 'pointerup' || !ctx.root.contains(d.src)) ? null : doc.elementFromPoint(e.clientX, e.clientY);
      var box = at && at.closest ? at.closest('[data-seg-box]') : null;
      var back = at && at.closest ? at.closest('[data-seg-tray]') : null;
      if (box && ctx.root.contains(box)) {
        var to = Number(box.getAttribute('data-seg-box'));
        if (d.from === 'tray') placeAt(d.ci, to);
        else if (to !== d.bi) { var other = boxes[to]; boxes[to] = d.ci; boxes[d.bi] = other; picked = null; pickedFrom = -1; errors = []; draw(); ctx.play(item.chips[d.ci].audio); tell(other != null ? ctx.fmt(L.segmentation_swapped || 'Swapped {sound} into box {n} and {other} into box {from}.', { sound: name(d.ci), n: to + 1, other: name(other), from: d.bi + 1 }) : ctx.fmt(L.segmentation_placed, { sound: name(d.ci), n: to + 1 })); }
        else { picked = null; pickedFrom = -1; draw(); }
      } else if (back && d.from === 'box') {
        boxes[d.bi] = null; picked = null; pickedFrom = -1; errors = []; draw(); tell(ctx.fmt(L.segmentation_removed, { sound: name(d.ci), n: d.bi + 1 }));
      } else { picked = null; pickedFrom = -1; draw(); }
    };
    var checkBtn = ctx.el('button', { type: 'button', class: 'primary', on: { click: function () { onCheck(); } }, text: L.segmentation_check });
    var clearBtn = ctx.el('button', { type: 'button', 'data-bi-key': 'clear', on: { click: function () {
      if (locked()) return;
      halt(); picked = null; pickedFrom = -1; errors = [];
      for (var i = 0; i < n; i++) boxes[i] = null;
      draw(); tell(L.segmentation_cleared);
      if (chipEls[0] && chipEls[0].pick) { try { chipEls[0].pick.focus({ preventScroll: true }); } catch (_) { try { chipEls[0].pick.focus(); } catch (_) {} } }
    } }, text: L.segmentation_clear });
    // "Test Sequence" (:18795-18815): each box's sound spaced by ctx.soundGap() (500/800/250 ms); +100 ms for an empty box.
    var playBoxes = ctx.el('button', { type: 'button', 'data-bi-key': 'play_my_sounds', on: { click: function () {
      ctx.support('sequenceReplays');
      halt();
      var mine = ++token, i = 0;
      var step = function () {
        playTimer = null;
        if (mine !== token || !ctx.root.isConnected || i >= n) return;
        var gap = typeof ctx.soundGap === 'function' ? ctx.soundGap() : 500;
        var ci = boxes[i++];
        if (ci == null) { playTimer = win.setTimeout(step, gap + 100); return; }
        ctx.play(item.chips[ci].audio).then(function (ok) { if (mine === token && ok !== false) playTimer = win.setTimeout(step, gap); });
      };
      step();
    } }, text: L.segmentation_play_boxes });

    var draw = function () {
      var full = boxes.every(function (x) { return x != null; });
      var holding = picked != null && !locked();
      var holdingFromBox = holding && pickedFrom >= 0;
      putBackLi.hidden = !holdingFromBox;
      tray.style.outline = holdingFromBox ? '2px dashed var(--accent)' : '';
      tray.style.borderRadius = holdingFromBox ? '16px' : '';
      chipEls.forEach(function (c, ci) {
        c.li.hidden = boxes.indexOf(ci) >= 0;
        var on = picked === ci && pickedFrom < 0;
        var bg = chipBg(ci), bd = chipBd(ci);
        c.pick.setAttribute('aria-pressed', on ? 'true' : 'false');
        // Held: it lifts and flips to its own chip accent color with theme accent-ink and a ring.
        c.pick.style.background = on ? bd : bg;
        c.pick.style.color = on ? 'var(--accent-ink)' : 'var(--ink)';
        c.pick.style.borderColor = bd;
        c.pick.style.transform = on ? 'translateY(-6px) scale(1.08)' : '';
        c.pick.style.boxShadow = on ? '0 0 0 3px var(--card), 0 0 0 7px ' + bd : '0 3px 0 ' + bd;
        if (locked()) c.pick.setAttribute('aria-disabled', 'true');
      });
      boxEls.forEach(function (btn, bi) {
        var ci = boxes[bi];
        var bad = errors.indexOf(bi) >= 0 && ci != null;
        var lifted = holdingFromBox && pickedFrom === bi && ci != null;
        if (ci == null) { btn.textContent = ''; btn.appendChild(icon('drop')); } else face(btn, ci);
        if (ci != null && !bad) btn.setAttribute('data-seg-c', String(chipSlot(ci)));
        else btn.removeAttribute('data-seg-c');
        if (ci != null) btn.setAttribute('aria-pressed', lifted ? 'true' : 'false');
        else btn.removeAttribute('aria-pressed');
        btn.style.borderStyle = ci == null ? 'dashed' : 'solid';
        btn.style.borderColor = bad ? 'var(--warn)' : ci == null ? (holding ? 'var(--accent)' : 'var(--muted)') : chipBd(ci);
        btn.style.background = lifted ? chipBd(ci) : bad ? 'var(--warn-bg)' : ci == null ? (holding ? 'var(--soft)' : '') : chipBg(ci);
        btn.style.color = lifted ? 'var(--accent-ink)' : bad ? 'var(--warn)' : ci == null ? (holding ? 'var(--accent)' : 'var(--muted)') : 'var(--ink)';
        btn.style.transform = lifted ? 'translateY(-6px) scale(1.08)' : '';
        // While a tile is held, empty boxes light up; while a placed box chip is lifted, it gets a focus ring and other boxes highlight as targets.
        btn.style.boxShadow = lifted ? ('0 0 0 3px var(--card), 0 0 0 7px ' + chipBd(ci))
          : (holding && ci == null ? '0 0 0 3px var(--accent)' : (holdingFromBox && ci != null ? '0 0 0 2px var(--accent)' : ''));
        btn.style.touchAction = ci == null ? 'manipulation' : 'none';
        btn.setAttribute('aria-label', ci == null ? ctx.fmt(L.segmentation_box_empty, { n: bi + 1 })
          : ctx.fmt(bad ? L.segmentation_box_check : L.segmentation_box_filled, { n: bi + 1, sound: name(ci) }));
        if (locked()) btn.setAttribute('aria-disabled', 'true');
      });
      checkBtn.setAttribute('aria-disabled', locked() || !full ? 'true' : 'false');
      if (locked()) clearBtn.setAttribute('aria-disabled', 'true');
      // 2026-12-07: once the answer is shown, the boxes stay green through any later redraw (the redraw after
      // Check used to paint over them).
      if (revealed) paintRevealed();
    };
    var revealed = false;
    var paintRevealed = function () {
      boxEls.forEach(function (btn) {
        btn.removeAttribute('data-seg-c');
        btn.style.borderColor = 'var(--ok)';
        btn.style.background = 'var(--ok-bg)';
        btn.style.color = 'var(--ok)';
        btn.style.boxShadow = '';
      });
    };
    var nextFocus = function () {
      if (boxes.indexOf(null) < 0) return checkBtn;
      for (var ci = 0; ci < chipEls.length; ci++) if (boxes.indexOf(ci) < 0) return chipEls[ci].pick;
      return checkBtn;
    };
    // A tray tile into box bi (a sound already there goes back to the tiles).
    var placeAt = function (ci, bi) {
      picked = null; pickedFrom = -1; errors = [];
      boxes[bi] = ci;
      draw();
      ctx.play(item.chips[ci].audio);
      tell(ctx.fmt(L.segmentation_placed, { sound: name(ci), n: bi + 1 }));
    };
    var onChip = function (ci, e) {
      if (locked() || boxes.indexOf(ci) >= 0) return;
      halt();
      if (picked === ci && pickedFrom < 0) { picked = null; pickedFrom = -1; draw(); tell(ctx.fmt(L.segmentation_dropped, { sound: name(ci) })); return; }
      picked = ci; pickedFrom = -1;
      draw();
      ctx.play(item.chips[ci].audio);
      tell(ctx.fmt(L.segmentation_picked, { sound: name(ci) }));
      // Keyboard path: go straight to the first empty box.
      var empty = boxes.indexOf(null);
      if (byKey(e)) boxEls[empty >= 0 ? empty : 0].focus();
    };
    var onBox = function (bi, e) {
      if (locked()) return;
      halt();
      errors = [];
      if (picked == null) {
        var inBox = boxes[bi];
        if (inBox == null) { tell(howText); return; }
        picked = inBox;
        pickedFrom = bi;
        draw();
        ctx.play(item.chips[inBox].audio);
        tell(ctx.fmt(L.segmentation_selected || '{sound} selected. Choose another box to move it, or tap Put back.', { sound: name(inBox) }));
        return;
      }
      if (pickedFrom >= 0) {
        if (bi === pickedFrom) {
          var stayed = picked;
          picked = null; pickedFrom = -1;
          draw();
          tell(ctx.fmt(L.segmentation_placed, { sound: name(stayed), n: bi + 1 }));
          return;
        }
        var moved = picked, fromBi = pickedFrom, other = boxes[bi];
        boxes[bi] = moved;
        boxes[fromBi] = other;
        picked = null; pickedFrom = -1;
        draw();
        ctx.play(item.chips[moved].audio);
        tell(other != null
          ? ctx.fmt(L.segmentation_swapped || 'Swapped {sound} into box {n} and {other} into box {from}.', { sound: name(moved), n: bi + 1, other: name(other), from: fromBi + 1 })
          : ctx.fmt(L.segmentation_placed, { sound: name(moved), n: bi + 1 }));
        if (byKey(e)) nextFocus().focus();
        return;
      }
      placeAt(picked, bi);
      if (byKey(e)) nextFocus().focus();
    };
    var onCheck = function () {
      if (locked()) return;
      if (boxes.some(function (x) { return x == null; })) { tell(L.segmentation_fill_first); return; }
      say.textContent = '';
      halt();
      var bad = [];
      boxes.forEach(function (ci, i) { if (norm(item.chips[ci].label) !== norm(item.sounds[i])) bad.push(i); });
      var response = boxes.map(function (ci) { return item.chips[ci].label; }).join(' ');
      var outcome = ctx.answer(response, bad.length === 0, {
        correctText: L.segmentation_correct,
        retryText: L.segmentation_retry,
        missedText: ctx.showLetters ? ctx.fmt(L.segmentation_missed, { sounds: item.sounds.map(said).join(' ') })
          : L.segmentation_missed_no_letters,
      });
      // A first miss keeps the boxes and marks the wrong ones (:19348-19350); Check/done redraws cleanly so locked() disables every control.
      if (outcome === 'retry') { errors = bad; draw(); }
      else { errors = []; picked = null; pickedFrom = -1; draw(); }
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
            tell(ctx.fmt(L.segmentation_placed, { sound: name(drop), n: wasBox + 1 }));
            if (boxEls[wasBox]) { try { boxEls[wasBox].focus({ preventScroll: true }); } catch (_) { try { boxEls[wasBox].focus(); } catch (_) {} } }
          } else {
            tell(ctx.fmt(L.segmentation_dropped, { sound: name(drop) }));
            if (chipEls[drop] && chipEls[drop].pick) { try { chipEls[drop].pick.focus({ preventScroll: true }); } catch (_) { try { chipEls[drop].pick.focus(); } catch (_) {} } }
          }
          return true;
        }
        if (k === 'Backspace') {
          if (picked != null && pickedFrom >= 0) {
            var selOut = boxes[pickedFrom], selBi = pickedFrom;
            halt(); boxes[selBi] = null; picked = null; pickedFrom = -1; errors = [];
            draw();
            tell(ctx.fmt(L.segmentation_removed, { sound: name(selOut), n: selBi + 1 }));
            return true;
          }
          for (var bi = n - 1; bi >= 0; bi--) {
            if (boxes[bi] != null) {
              var out = boxes[bi];
              halt(); boxes[bi] = null; picked = null; pickedFrom = -1; errors = [];
              draw();
              tell(ctx.fmt(L.segmentation_removed, { sound: name(out), n: bi + 1 }));
              return true;
            }
          }
          return false;
        }
        if (k === 'Enter') {
          var ae = doc && doc.activeElement;
          var onBtn = !!(ae && String(ae.tagName || '').toUpperCase() === 'BUTTON' && ae !== checkBtn && !ae.closest('[hidden]') && !ae.disabled && ae.getAttribute('aria-disabled') !== 'true');
          if (onBtn || boxes.some(function (x) { return x == null; })) return false;
          onCheck();
          return true;
        }
        if (/^[1-9]$/.test(k)) {
          var idx = Number(k) - 1;
          if (picked != null) {
            if (idx < n) {
              if (pickedFrom >= 0) onBox(idx, { detail: 1 });
              else placeAt(picked, idx);
              return true;
            }
            return false;
          }
          if (idx < chipEls.length && boxes.indexOf(idx) < 0) {
            onChip(idx, { detail: 1 });
            return true;
          }
        }
        return false;
      });
    }

    ctx.root.appendChild(ctx.el('p', { class: 'letters', text: L.segmentation_question }));
    ctx.root.appendChild(typeof ctx.howTo === 'function' ? ctx.howTo(howText) : ctx.el('p', { class: 'muted', text: howText }));
    ctx.root.appendChild(ctx.el('div', { class: 'row' }, [
      ctx.el('button', { type: 'button', on: { click: function () { halt(); ctx.support('questionReplays'); ctx.play(item.promptAudio); } }, text: L.hear_question }),
      ctx.el('button', { type: 'button', on: { click: function () { halt(); ctx.support('wordReplays'); ctx.play(item.wordAudio); } }, text: L.hear_word }),
    ]));
    // Top to bottom: the boxes, what the last move did, the tiles, then Check with the two box buttons, so the boxes,
    // the tiles and Check are close together (on a phone, on one screen).
    ctx.root.appendChild(boxList);
    ctx.root.appendChild(say);
    // Hear all (the player's ctx.hearAll): each sound still in the tray, in turn, marked with its number.
    var hear = typeof ctx.hearAll === 'function' ? ctx.hearAll({ before: halt, ready: function () { return !locked(); },
      list: function () { return chipEls.map(function (c, ci) { return c.li.hidden ? null : { box: c.li, n: ci + 1, total: chipEls.length, say: function () { return ctx.play(item.chips[ci].audio); } }; }); } }) : null;
    ctx.root.appendChild(tray);
    if (hear) ctx.root.appendChild(hear.node);
    ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'justify-content:center' }, [checkBtn, playBoxes, clearBtn]));
    draw();
    return {
      stop: halt,
      reveal: function (correct) {
        halt();
        picked = null; pickedFrom = -1; errors = [];
        say.textContent = '';
        if (!correct) {
          // Show the right sounds in the boxes, using the tray's own chips.
          var used = [];
          for (var i = 0; i < n; i++) {
            var hit = -1;
            for (var ci = 0; ci < item.chips.length && hit < 0; ci++) {
              if (used.indexOf(ci) < 0 && norm(item.chips[ci].label) === norm(item.sounds[i])) hit = ci;
            }
            used.push(hit);
            boxes[i] = hit;
          }
        }
        revealed = true;
        draw();
      },
    };
  },
};
