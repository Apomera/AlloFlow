// Take-home adapter: Read & Match (decoding).
// App: board { choices: [word + 3 others] } (word_sounds_setup_source.jsx:4717,4816);
// pictures from the pack's shared image manifest (_decodingAssets/_aacAssets on
// the first row, row images win: word_sounds_module.js:8139-8152, setup
// 5231-5254,5552); the grid shows only when EVERY choice has its picture
// (word_sounds_module.js:20798-20805). The printed word is never spoken
// (17169-17171). Graded at word_sounds_module.js:20808 ->
// checkAnswer(choice, word): lower-cased, trimmed comparison
// (17099-17113), 2 tries.
// 2026-11-13: each picture shows the number of its key, 1-9 (the player's keys
// choose the nth picture): file has / app lacks.

// Pictures this export has seen so far, by the app's precedence. prepare()
// receives one row; the manifest rides on the first row, which comes first.
var lib = { key: null, manifest: {}, rows: {} };
function remember(w, env) {
  if (lib.key !== env.packClip) lib = { key: env.packClip, manifest: {}, rows: {} };
  [w && w._decodingAssets, w && w._aacAssets].forEach(function (bucket) {
    if (bucket && typeof bucket === 'object' && !Array.isArray(bucket)) Object.keys(bucket).forEach(function (k) { lib.manifest[k] = bucket[k]; });
  });
  var key = String((w && (w.targetWord || w.word || w.term)) || '').trim().toLowerCase();
  if (key && w && typeof w.image === 'string' && w.image.indexOf('ref::') !== 0) lib.rows[key] = w.image;
}
function pictureFor(text, env) {
  var raw = typeof env.packImage === 'function' ? env.packImage(text) : null;
  if (!raw) { var lc = String(text || '').toLowerCase(); raw = lib.rows[lc] || lib.manifest[lc] || null; }
  if (typeof raw !== 'string' || !raw) return null;
  if (/^https?:/i.test(raw)) return null; // cannot travel inside an offline file
  return env.image(/^data:/i.test(raw) ? raw : 'data:image/png;base64,' + raw);
}

module.exports = {
  id: 'decoding',
  title: 'Read & Match',
  labels: {
    decoding_prompt: 'Read the word, then tap its picture!',
    decoding_hear_instructions: 'Hear the instructions',
    decoding_picture_of: 'Picture of {word}',
    decoding_correct: 'Yes! You read the word.',
    decoding_missed: 'This picture goes with {word}.',
    decoding_answer_mark: '(the answer)',
    decoding_chunk_cue: 'Sound out each part from left to right, then try again.',
    decoding_chunk_label: 'Sound parts for reading',
    decoding_sound_tap_cue: 'Tap each sound part left to right, then blend the word.',
    decoding_hear_part: 'Hear sound {part}',
  },
  prepare: function (w, env) {
    remember(w, env);
    var board = w && w.activityItems && w.activityItems.decoding;
    var word = String(env.word);
    var target = word.toLowerCase();
    var choices = board && Array.isArray(board.choices) ? board.choices.filter(function (c) { return typeof c === 'string' && c; }) : [];
    // word_sounds_module.js:13043-13048.
    if (choices.length < 2 || !choices.some(function (c) { return c.toLowerCase() === target; })) return { missing: ['board'] };
    var missing = [];
    var pics = choices.map(function (c) {
      var id = pictureFor(c, env);
      if (!id) missing.push('picture:' + c.toLowerCase());
      return id;
    });
    if (missing.length) return { missing: missing };
    // 2026-11-13 (answer audit): two words can share one picture (ask and asked, carry and carrying). A wrong choice
    // that shows the answer's picture, or one already shown, is left off: two of the same picture cannot be told apart.
    var answerPic = pics[choices.map(function (c) { return c.toLowerCase(); }).indexOf(target)];
    var shown = [], kept = [];
    choices.forEach(function (c, i) {
      if (c.toLowerCase() !== target && (pics[i] === answerPic || shown.indexOf(pics[i]) >= 0)) return;
      shown.push(pics[i]); kept.push({ text: c, image: pics[i] });
    });
    if (kept.length < 2) return { missing: ['the pictures to choose from are one picture'] };
    // The app speaks only its prompt text; setup does not prepare a clip for
    // it, so a pack that has one is a bonus, not a requirement.
    var prompt = env.packClip('Read the word, then tap its picture!');
    // 2026-12-12 (Wave 4): Carry visual-only grapheme chunks for Practice retry scaffolding
    // (never speaks the answer word, preserving decoding construct validity).
    var mapBoard = w && w.activityItems && w.activityItems.mapping;
    var phonemes = Array.isArray(w && w.phonemes) ? w.phonemes : [];
    var chunkCands = [
      mapBoard && Array.isArray(mapBoard.graphemes) ? mapBoard.graphemes : null,
      w && Array.isArray(w.graphemes) ? w.graphemes : null,
      phonemes.length ? phonemes.map(function (p) { return p && typeof p === 'object' ? p.grapheme : ''; }) : null,
      word.length >= 2 ? word.split('') : null,
    ];
    var chunks = null;
    for (var ci = 0; ci < chunkCands.length; ci++) {
      var cand = chunkCands[ci];
      if (Array.isArray(cand) && cand.length >= 2 &&
        cand.every(function (v) { return typeof v === 'string' && v.trim(); }) &&
        cand.join('').trim().toLowerCase() === target) {
        chunks = cand.map(function (v) { return String(v).trim().toLowerCase(); });
        break;
      }
    }
    var itemObj = { target: word, printed: word, prompt: prompt,
      choices: kept,
      introAudio: prompt ? [prompt] : [], answerAudio: [] };
    if (chunks) {
      itemObj.chunks = chunks;
      // Optional per-chunk phoneme clips (never the whole word) for Practice retry sound-out bar.
      if (phonemes.length === chunks.length && typeof env.phonemeClip === 'function' && typeof env.label === 'function') {
        var pClips = phonemes.map(function (p) {
          var lbl = env.label(p);
          return lbl ? env.phonemeClip(lbl) : null;
        });
        if (pClips.every(Boolean)) itemObj.chunkAudio = pClips;
      }
    }
    return { item: itemObj };
  },
  render: function (item, ctx) {
    var cards = [];
    var isCheck = !!(ctx.check || (ctx.helpPlan && ctx.helpPlan.mode === 'check'));
    var norm = function (s) { return String(s == null ? '' : s).toLowerCase().trim(); };
    var scaffoldEl = null;
    var scaffoldShown = false;
    if (!isCheck && Array.isArray(item.chunks) && item.chunks.length >= 2) {
      var hasPartAudio = Array.isArray(item.chunkAudio) && item.chunkAudio.length === item.chunks.length;
      var chunkRow = ctx.el('div', { class: 'decode-chunks', dir: 'ltr', 'aria-hidden': hasPartAudio ? null : 'true' },
        item.chunks.map(function (ch, idx) {
          var part = String(ch);
          var inner = [
            ctx.el('span', { class: 'decode-chunk-txt', text: part }),
            ctx.el('span', { class: 'decode-chunk-dot', text: part.length > 1 ? '\u2014' : '\u2022' }),
          ];
          if (hasPartAudio) {
            return ctx.el('button', {
              type: 'button',
              class: 'decode-chunk',
              'data-decoding-sound-part': String(idx),
              'aria-label': ctx.fmt(ctx.L.decoding_hear_part || 'Hear sound {part}', { part: part }),
              on: { click: function () { if (ctx.isDone()) return; ctx.support('decodingSoundPart'); ctx.play(item.chunkAudio[idx]); } },
            }, inner);
          }
          return ctx.el('span', { class: 'decode-chunk' }, inner);
        }));
      var cueTxt = hasPartAudio
        ? (ctx.L.decoding_sound_tap_cue || 'Tap each sound part left to right, then blend the word.')
        : (ctx.L.decoding_chunk_cue || 'Sound out each part from left to right, then try again.');
      scaffoldEl = ctx.el('div', {
        'data-decoding-scaffold': '1',
        'data-decoding-sounds': hasPartAudio ? '1' : null,
        'data-di-retry-cue': '1',
        class: 'decode-scaffold',
        role: 'group',
        'aria-label': ctx.L.decoding_chunk_label || 'Sound parts for reading',
        hidden: true,
      }, [
        chunkRow,
        ctx.el('p', { class: 'decode-scaffold-cue', text: cueTxt }),
      ]);
    }
    var list = ctx.el('ul', { class: 'choices' });
    item.choices.forEach(function (choice, i) {
      var right = norm(choice.text) === norm(item.target);
      var src = ctx.image(choice.image);
      var name = 'Picture ' + (i + 1);
      // The picture's number, the key 1-9 that chooses it (2026-11-13).
      var number = i < 9 ? ctx.el('span', { 'aria-hidden': 'true', 'data-key-number': '', style: 'position:absolute;top:6px;inset-inline-start:6px;min-width:28px;height:28px;line-height:26px;border-radius:14px;border:1px solid var(--accent-ink);background:var(--accent);color:var(--accent-ink);font-weight:700;font-size:1rem;text-align:center', text: String(i + 1) }) : null;
      var pick = ctx.el('button', { type: 'button', 'aria-label': name, style: 'position:relative;width:100%;display:flex;justify-content:center',
        on: { click: function () {
          if (ctx.isDone() || pick.getAttribute('aria-disabled') === 'true') return;
          var outcome = ctx.answer(choice.text, right, {
            correctText: ctx.L.decoding_correct,
            missedText: ctx.fmt(ctx.L.decoding_missed, { word: item.printed }),
          });
          if (outcome !== 'correct' && !isCheck) {
            box.classList.add('tried'); pick.setAttribute('aria-disabled', 'true');
            if (outcome === 'retry' && scaffoldEl) {
              scaffoldEl.hidden = false;
              if (!scaffoldShown) {
                scaffoldShown = true;
                ctx.support('decodingScaffold');
              }
              ctx.announce(ctx.L.decoding_chunk_cue || 'Sound out each part from left to right, then try again.');
            }
            if (outcome === 'retry' && !ctx.noFocus) {
              var nx = cards.filter(function (c) { return c.pick.getAttribute('aria-disabled') !== 'true'; })[0];
              if (nx && nx.pick && typeof nx.pick.focus === 'function') { try { nx.pick.focus({ preventScroll: true }); } catch (_) { try { nx.pick.focus(); } catch (_) {} } }
            }
          }
        } } }, [number, ctx.el('img', { class: 'picture', src: src || '', alt: '', style: 'max-width:min(100%,160px);height:auto;object-fit:contain;background:#fff;border-radius:10px;padding:4px' })]);
      var box = ctx.el('li', { class: 'choice' }, [pick]);
      cards.push({ box: box, pick: pick, right: right, text: choice.text });
      list.appendChild(box);
    });
    ctx.root.appendChild(ctx.el('p', { class: 'letters', text: ctx.L.decoding_prompt }));
    // The printed word, as the app shows it (CSS capitalize).
    ctx.root.appendChild(ctx.el('p', { class: 'letters', lang: 'en', dir: 'ltr', style: 'font-size:clamp(2rem,9vw,3rem);text-transform:capitalize;margin:8px 0;overflow-wrap:anywhere', text: item.printed }));
    if (scaffoldEl) ctx.root.appendChild(scaffoldEl);
    if (item.prompt) {
      ctx.root.appendChild(ctx.el('div', { class: 'row' }, [
        ctx.el('button', { type: 'button', on: { click: function () { ctx.support('questionReplays'); ctx.play(item.prompt); } }, text: ctx.L.decoding_hear_instructions }),
      ]));
    }
    ctx.root.appendChild(list);
    if (typeof ctx.keys === 'function') {
      ctx.keys(function (key) {
        if (ctx.isDone()) return false;
        var k = String(key == null ? '' : key);
        if (/^[1-9]$/.test(k)) {
          var hit = cards[Number(k) - 1];
          if (!hit || !hit.pick || hit.pick.disabled || hit.pick.getAttribute('aria-disabled') === 'true') return false;
          hit.pick.click();
          return true;
        }
        return false;
      });
    }
    return {
      reveal: function () {
        cards.forEach(function (c) {
          c.pick.setAttribute('aria-disabled', 'true');
          var revealed = ctx.fmt(ctx.L.decoding_picture_of, { word: c.text });
          if (c.right) {
            if (!c.box.classList.contains('right')) c.box.classList.add('right');
            c.pick.setAttribute('aria-label', revealed + ' ' + ctx.L.decoding_answer_mark);
          } else {
            c.pick.setAttribute('aria-label', revealed);
          }
        });
      },
    };
  },
};
