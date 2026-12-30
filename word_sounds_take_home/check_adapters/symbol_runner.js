// Practice and check adapter: Rapid symbol, letter, digit, and subitizing trainer (symbol_runner).
// Supports Direct response mode and Aim and lock-on challenge mode (hover or ArrowLeft/ArrowRight
// onto the target lane before responding), plus incremental rehearsal study cards and cue pictures.
module.exports = {
  id: 'symbol_runner',
  title: 'Symbol runner',
  labels: {
    symbol_runner_intro: 'Read or name each symbol shown on the lane. Aim first if lock-on mode is active.',
    symbol_runner_study: 'A new symbol to learn. Look closely at it, then choose Cover it.',
    symbol_runner_cover: 'Cover it',
    symbol_runner_direct: 'Choose the matching key or type the answer.',
    symbol_runner_lockon_wait: 'Lock onto lane {n} by tapping, hovering over it, or using Left and Right arrows.',
    symbol_runner_lockon_ready: 'Target locked on. Now choose or type the answer.',
    symbol_runner_lane_group: 'Three-lane target track',
    symbol_runner_lane: 'Lane {n}',
    symbol_runner_target_lane: 'Target in lane {n}: {word}',
    symbol_runner_hear: 'Hear symbol',
    symbol_runner_picture_alt: 'Picture cue for {word}',
    symbol_runner_input_label: 'Type your answer',
    symbol_runner_keys: 'Response choices',
    symbol_runner_done: 'Check',
    symbol_runner_correct: 'Yes. {word} matches {answer}.',
    symbol_runner_retry: 'Not quite. Look at {word} and try {answer} once more.',
    symbol_runner_retry_prompt: 'Not quite. Look closely and try once more.',
    symbol_runner_missed: 'Here is the answer for {word}: {answer}.',
    symbol_runner_stroop_note: 'Note: This activity uses ink colors (red, blue, green, gold). Learners with color-vision differences may use another mode.',
  },
  prepare: function (p) {
    p = p || {};
    var word = String(p.word == null ? '' : p.word).replace(/\s+/g, ' ').trim();
    if (!word || word.length > 24) return { missing: ['a symbol prompt of 1 to 24 characters'] };
    var answer = String(p.answer == null ? '' : p.answer).replace(/\s+/g, ' ').trim().toLowerCase();
    if (!answer || answer.length > 24) return { missing: ['an answer of 1 to 24 characters'] };
    var role = p.role === 'new' || p.role === 'known' ? p.role : '';
    var study = p.study === true && role !== 'known';
    var laneNum = Number(p.lane);
    var lane = laneNum === 0 || laneNum === 1 || laneNum === 2 ? laneNum : 1;
    var control = p.control === 'lockon' ? 'lockon' : 'direct';
    var dotsNum = Number(p.dots);
    var dots = Number.isInteger(dotsNum) && dotsNum >= 1 && dotsNum <= 9 ? dotsNum : 0;
    var rawChoices = Array.isArray(p.choices) ? p.choices : [answer];
    var choices = [];
    var seen = Object.create(null);
    for (var i = 0; i < rawChoices.length && choices.length < 6; i++) {
      var c = String(rawChoices[i] == null ? '' : rawChoices[i]).replace(/\s+/g, ' ').trim();
      var k = c.toLowerCase();
      if (!c || c.length > 24 || seen[k]) continue;
      seen[k] = true;
      choices.push(c);
    }
    if (!seen[answer]) {
      if (choices.length >= 6) choices.pop();
      choices.push(answer);
    }
    var image = typeof p.image === 'string' && /^[a-z0-9_-]{1,40}$/i.test(p.image) ? p.image : '';
    var audio = typeof p.audio === 'string' && /^[a-z0-9_-]{1,40}$/i.test(p.audio) ? p.audio : '';
    var mode = typeof p.mode === 'string' ? p.mode.replace(/[^a-z0-9_-]/gi, '').slice(0, 24) : '';
    var maxAttempts = Number(p.maxAttempts);
    if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > 5) maxAttempts = 3;
    var prompt = typeof p.prompt === 'string' ? p.prompt.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
    var flankerCenter = Number.isInteger(Number(p.flankerCenter)) && Number(p.flankerCenter) >= 0 && Number(p.flankerCenter) < word.length ? Number(p.flankerCenter) : -1;
    var stroopInk = typeof p.stroopInk === 'string' && /^#[0-9a-f]{6}$/i.test(p.stroopInk.trim()) ? p.stroopInk.trim() : '';
    var allowedShapes = { '●': 1, '▲': 1, '■': 1, '★': 1 };
    var stroopShape = typeof p.stroopShape === 'string' && Object.prototype.hasOwnProperty.call(allowedShapes, p.stroopShape.trim()) ? p.stroopShape.trim() : '';
    var sizePair = null;
    if (p.sizePair && typeof p.sizePair === 'object') {
      var spL = String(p.sizePair.left == null ? '' : p.sizePair.left).replace(/\s+/g, ' ').trim().slice(0, 8);
      var spR = String(p.sizePair.right == null ? '' : p.sizePair.right).replace(/\s+/g, ' ').trim().slice(0, 8);
      if (spL && spR) {
        var ls = Math.max(0.5, Math.min(2.0, Number(p.sizePair.leftScale) || 1));
        var rs = Math.max(0.5, Math.min(2.0, Number(p.sizePair.rightScale) || 1));
        sizePair = { left: spL, right: spR, leftScale: ls, rightScale: rs, pick: p.sizePair.pick === 'size' ? 'size' : 'value' };
      }
    }
    var congruent = typeof p.congruent === 'boolean' ? p.congruent : null;
    return {
      item: {
        word: word,
        answer: answer,
        target: answer,
        role: role,
        study: study,
        lane: lane,
        control: control,
        dots: dots,
        choices: choices,
        image: image,
        audio: audio,
        mode: mode,
        maxAttempts: maxAttempts,
        prompt: prompt,
        flankerCenter: flankerCenter,
        stroopInk: stroopInk,
        stroopShape: stroopShape,
        sizePair: sizePair,
        congruent: congruent,
      },
    };
  },
  render: function (item, ctx) {
    var L = ctx.L;
    var phase = item.study ? 'study' : 'play';
    var isLockOn = item.control === 'lockon';
    var aimLane = isLockOn ? (item.lane === 1 ? 0 : 1) : item.lane;
    var lockedOn = !isLockOn;
    var tried = Object.create(null);
    var outcome = null;

    var imgSrc = item.image ? ctx.image(item.image) : null;
    var hasSafeImg = typeof imgSrc === 'string' && /^data:image\//i.test(imgSrc);

    var say = ctx.el('p', {
      'data-sr-say': '',
      style: 'text-align:center;font-weight:700;margin:0 0 10px',
    });

    var coverButton = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-sr-cover': '',
      style: 'display:block;margin:8px auto',
      on: {
        click: function () {
          if (phase !== 'study' || ctx.isDone()) return;
          phase = 'play';
          redraw();
          if (!ctx.noFocus) {
            try {
              if (isLockOn && laneButtons[aimLane]) { laneButtons[aimLane].focus(); }
              else if (!isSingleKeyItem && textInput && !textInput.disabled) { textInput.focus(); }
              else {
                var nextFocus = ctx.root.querySelector('[data-lane]:not([disabled]), [data-sr-choice]:not([disabled]), input:not([disabled]):not([hidden]), button:not([disabled]):not([hidden])');
                if (nextFocus && typeof nextFocus.focus === 'function') nextFocus.focus();
              }
            } catch (_) {}
          }
        },
      },
    }, [L.symbol_runner_cover]);

    var hearButton = item.audio
      ? ctx.el('button', {
        type: 'button',
        'data-sr-hear': '',
        style: 'display:inline-flex;align-items:center;gap:6px;margin:0 auto 10px',
        on: {
          click: function () {
            if (typeof ctx.play === 'function') ctx.play(item.audio);
            ctx.support('audio');
          },
        },
      }, [L.symbol_runner_hear])
      : null;

    var dotNodes = [];
    function buildDotGrid(count) {
      dotNodes = [];
      // Deterministic conceptual subitizing variation keyed by item id: cycles between domino, ten-frame, and decomposed pairs.
      var idStr = String(item && item.id || count);
      var h = 0;
      for (var hi = 0; hi < idStr.length; hi++) h = ((h * 31) + idStr.charCodeAt(hi)) | 0;
      var styleIdx = Math.abs(h) % 3;
      var kind = count <= 2 ? (styleIdx === 1 ? 'tenframe' : 'domino') : (['domino', 'tenframe', 'pairs'][styleIdx]);
      if (kind === 'tenframe') {
        var tfWrap = ctx.el('span', {
          'data-sr-dots': String(count),
          'data-sr-dot-layout': 'tenframe',
          'aria-hidden': 'true',
          style: 'display:inline-grid;grid-template-columns:repeat(5,13px);gap:4px;padding:5px;border:1.5px solid var(--muted);border-radius:6px;vertical-align:middle',
        });
        for (var ti = 0; ti < 10; ti++) {
          var onTf = ti < count;
          var tdn = ctx.el('span', {
            style: 'width:11px;height:11px;border-radius:50%;display:block;box-sizing:border-box;' + (onTf ? 'background:currentColor;' : 'border:1px dashed var(--muted);opacity:0.4;'),
          });
          if (onTf) dotNodes.push(tdn);
          tfWrap.appendChild(tdn);
        }
        return tfWrap;
      }
      if (kind === 'pairs' && count >= 3) {
        var splitA = count >= 5 ? (count <= 7 ? Math.min(5, count - 2) : 5) : Math.ceil(count / 2);
        var splitB = count - splitA;
        var pWrap = ctx.el('span', {
          'data-sr-dots': String(count),
          'data-sr-dot-layout': 'pairs',
          'aria-hidden': 'true',
          style: 'display:inline-flex;align-items:center;gap:12px;padding:6px;vertical-align:middle',
        });
        var makeCluster = function (nDots) {
          var cols = nDots <= 2 ? nDots : (nDots <= 4 ? 2 : 3);
          var box = ctx.el('span', { style: 'display:inline-grid;grid-template-columns:repeat(' + cols + ',13px);gap:5px' });
          for (var ci = 0; ci < nDots; ci++) {
            var pdn = ctx.el('span', { style: 'width:12px;height:12px;border-radius:50%;display:block;background:currentColor;' });
            dotNodes.push(pdn);
            box.appendChild(pdn);
          }
          return box;
        };
        pWrap.appendChild(makeCluster(splitA));
        pWrap.appendChild(makeCluster(splitB));
        return pWrap;
      }
      var wrap = ctx.el('span', {
        'data-sr-dots': String(count),
        'data-sr-dot-layout': 'domino',
        'aria-hidden': 'true',
        style: 'display:inline-grid;grid-template-columns:repeat(3,14px);gap:6px;padding:6px;vertical-align:middle',
      });
      var layouts = {
        1: [4],
        2: [0, 8],
        3: [0, 4, 8],
        4: [0, 2, 6, 8],
        5: [0, 2, 4, 6, 8],
        6: [0, 2, 3, 5, 6, 8],
        7: [0, 2, 3, 4, 5, 6, 8],
        8: [0, 1, 2, 3, 5, 6, 7, 8],
        9: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      };
      var active = layouts[count] || layouts[1];
      for (var d = 0; d < 9; d++) {
        var on = active.indexOf(d) >= 0;
        var dn = ctx.el('span', {
          style: 'width:12px;height:12px;border-radius:50%;display:block;' + (on ? 'background:currentColor;' : 'opacity:0;'),
        });
        if (on) dotNodes.push(dn);
        wrap.appendChild(dn);
      }
      return wrap;
    }

    var laneTrack = ctx.el('div', {
      'data-sr-lanes': '',
      'data-control': item.control,
      'data-locked': String(!lockedOn),
      role: 'group',
      'aria-label': L.symbol_runner_lane_group,
      style: 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:var(--sr-lane,460px);width:100%;box-sizing:border-box;margin:0 auto 14px;padding:8px;border-radius:16px;background:var(--soft);border:2px solid var(--muted)',
    });

    var laneButtons = [];
    var cueImg = null;
    function focusPlayTarget() {
      if (ctx.noFocus || phase !== 'play' || !lockedOn || ctx.isDone() || sealedPick) return;
      try {
        if (!isSingleKeyItem && textInput && !textInput.disabled) { textInput.focus(); return; }
        var openChoice = choiceButtons.filter(function (c) { return c && c.node && !c.node.disabled; })[0];
        if (openChoice && openChoice.node && typeof openChoice.node.focus === 'function') { openChoice.node.focus(); return; }
        if (textInput && !textInput.disabled) textInput.focus();
      } catch (_) {}
    }
    function lockToLane(idx) {
      if (phase !== 'play' || ctx.isDone()) return;
      aimLane = idx;
      var justLocked = false;
      if (isLockOn && idx === item.lane && !lockedOn) {
        lockedOn = true;
        justLocked = true;
        ctx.support('lockon');
        ctx.announce(L.symbol_runner_lockon_ready);
      }
      redraw();
      if (justLocked) focusPlayTarget();
    }

    for (var i = 0; i < 3; i++) {
      (function (laneIndex) {
        var isTarget = laneIndex === item.lane;
        var children = [];
        children.push(ctx.el('span', {
          style: 'font-size:0.75rem;font-weight:700;opacity:0.8',
          text: ctx.fmt(L.symbol_runner_lane, { n: laneIndex + 1 }),
        }));
        if (isTarget) {
          if (item.dots > 0 && item.mode === 'quantity_stroop') {
            var qWrap = ctx.el('div', {
              style: 'position:relative;display:inline-flex;align-items:center;justify-content:center;padding:4px',
            });
            qWrap.appendChild(ctx.el('span', {
              'aria-hidden': 'true',
              style: 'position:absolute;font-size:2.6rem;font-weight:900;opacity:0.42;color:var(--warn);pointer-events:none',
              text: item.word,
            }));
            qWrap.appendChild(buildDotGrid(item.dots));
            children.push(qWrap);
          } else if (item.dots > 0) {
            children.push(buildDotGrid(item.dots));
          } else if (item.sizePair) {
            children.push(ctx.el('div', {
              'data-sr-symbol': item.word,
              style: 'display:flex;align-items:baseline;justify-content:center;gap:clamp(4px,2vw,12px);line-height:1.1;margin:4px 0',
            }, [
              ctx.el('span', { style: 'font-weight:900;font-size:clamp(' + (1.0 * item.sizePair.leftScale).toFixed(2) + 'rem,' + (4.2 * item.sizePair.leftScale).toFixed(2) + 'vw,' + (1.45 * item.sizePair.leftScale).toFixed(2) + 'rem)', text: item.sizePair.left }),
              ctx.el('span', { 'aria-hidden': 'true', style: 'opacity:0.4;font-size:clamp(0.8rem,2.5vw,1rem)', text: '|' }),
              ctx.el('span', { style: 'font-weight:900;font-size:clamp(' + (1.0 * item.sizePair.rightScale).toFixed(2) + 'rem,' + (4.2 * item.sizePair.rightScale).toFixed(2) + 'vw,' + (1.45 * item.sizePair.rightScale).toFixed(2) + 'rem)', text: item.sizePair.right }),
            ]));
          } else if (item.stroopInk) {
            var badgeChildren = [];
            if (item.stroopShape) {
              badgeChildren.push(ctx.el('span', { 'aria-hidden': 'true', style: 'margin-inline-end:6px', text: item.stroopShape }));
            }
            badgeChildren.push(ctx.el('span', { text: item.word }));
            children.push(ctx.el('span', {
              'data-sr-symbol': item.word,
              // A fixed white card in every theme (and with forced colors), so the ink is seen as it was made.
              style: 'display:inline-block;max-width:100%;font-size:clamp(1.05rem,4.8vw,1.7rem);font-weight:900;line-height:1.1;margin:4px 0;padding:6px clamp(6px,2.5vw,14px);border-radius:10px;border:2px solid #6b7280;background:#ffffff;forced-color-adjust:none;color:' + item.stroopInk,
            }, badgeChildren));
          } else if (item.flankerCenter >= 0) {
            var chars = item.word.split('');
            var fNodes = chars.map(function (ch, idx) {
              return idx === item.flankerCenter
                ? ctx.el('span', { style: 'text-decoration:underline;font-weight:900;padding:0 2px', text: ch })
                : ctx.el('span', { text: ch });
            });
            children.push(ctx.el('span', {
              'data-sr-symbol': item.word,
              style: 'font-size:clamp(1.05rem,5vw,1.8rem);font-weight:800;line-height:1.1;margin:4px 0;letter-spacing:clamp(0.02em,0.8vw,0.08em)',
            }, fNodes));
          } else {
            var srTxt = String(item.word || '').trim();
            var srNoSpace = srTxt.indexOf(' ') < 0;
            var srStyle = (srNoSpace && srTxt.length >= 8)
              ? 'font-size:clamp(0.75rem,3vw,1.6rem);font-weight:900;line-height:1.15;margin:4px 0;max-width:100%;white-space:nowrap'
              : (srNoSpace && srTxt.length >= 4)
                ? 'font-size:clamp(0.92rem,3.9vw,1.9rem);font-weight:900;line-height:1.15;margin:4px 0;max-width:100%;white-space:nowrap'
                : 'font-size:clamp(1.25rem,6.5vw,2.4rem);font-weight:900;line-height:1.1;margin:4px 0;max-width:100%;overflow-wrap:break-word';
            children.push(ctx.el('span', {
              'data-sr-symbol': item.word,
              style: srStyle,
              text: item.word,
            }));
          }
          if (hasSafeImg) {
            cueImg = ctx.el('img', {
              src: imgSrc,
              alt: 'Picture cue',
              style: 'width:52px;height:52px;object-fit:contain;margin-top:4px;border-radius:8px;background:#fff;padding:2px',
            });
            children.push(cueImg);
          }
        } else {
          children.push(ctx.el('span', { 'aria-hidden': 'true', style: 'font-size:1.5rem;opacity:0.3', text: '·' }));
        }
        var lb = ctx.el('button', {
          type: 'button',
          'data-lane': String(laneIndex),
          'data-sr-target': isTarget ? 'true' : 'false',
          // 2026-11-18: on dot, ink and size cards the card's word is the answer ("5 dots") or the distractor (the
          // digit, the color word): their lanes are named by number only.
          'aria-label': isTarget && !(item.dots > 0 || item.stroopInk || item.sizePair)
            ? ctx.fmt(L.symbol_runner_target_lane, { n: laneIndex + 1, word: item.word })
            : ctx.fmt(L.symbol_runner_lane, { n: laneIndex + 1 }),
          style: 'display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:112px;min-width:0;width:100%;box-sizing:border-box;padding:8px 4px;border-radius:12px;border:3px solid var(--muted);background:var(--bg)',
          on: {
            mouseenter: function () { if (isTarget) lockToLane(laneIndex); else { aimLane = laneIndex; redraw(); } },
            pointerenter: function () { if (isTarget) lockToLane(laneIndex); },
            pointermove: function () { if (isTarget && !lockedOn) lockToLane(laneIndex); },
            mousemove: function () { if (isTarget && !lockedOn) lockToLane(laneIndex); },
            click: function () { lockToLane(laneIndex); },
            keydown: function (e) {
              if (e.key === 'ArrowLeft') { e.preventDefault(); var p1 = Math.max(0, aimLane - 1); aimLane = p1; if (laneButtons[p1]) laneButtons[p1].focus(); lockToLane(p1); }
              else if (e.key === 'ArrowRight') { e.preventDefault(); var p2 = Math.min(2, aimLane + 1); aimLane = p2; if (laneButtons[p2]) laneButtons[p2].focus(); lockToLane(p2); }
              else if ((e.key === 'Enter' || e.key === ' ') && isTarget) { e.preventDefault(); lockToLane(laneIndex); }
            },
          },
        }, children);
        laneButtons.push(lb);
        laneTrack.appendChild(lb);
      })(i);
    }

    var normChoice = function (v) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().toLowerCase(); };
    var numericChoices = item.choices.length > 0 && item.choices.every(function (c) { return /^[0-9]+$/.test(String(c).trim()); });
    var allSingleDigit = numericChoices && item.choices.every(function (c) { return String(c).trim().length === 1; });
    var isSingleKeyItem = !!(item.stroopInk || (item.choices.length > 0 && item.choices.every(function (c) {
      var cl = normChoice(c);
      return cl.length === 1 && /^[a-z0-9]$/i.test(cl);
    })));
    var resolveInstantKey = function (k, allowIndex) {
      var lc = String(k == null ? '' : k).toLowerCase();
      if (numericChoices) {
        // Consistent submission rule: only single-digit choice sets auto-submit on 1 keypress;
        // multi-digit sets always type into the input + Enter (or tap a choice button).
        if (!allSingleDigit || !/^[0-9]$/.test(k)) return null;
        return item.choices.filter(function (c) { return String(c).trim() === k; })[0] || null;
      }
      if (item.stroopInk && k.length === 1) {
        var wantColor = { r: 'red', b: 'blue', g: 'green', y: 'gold' }[lc] || '';
        if (wantColor) {
          var colorHit = item.choices.filter(function (c) {
            var cl = normChoice(c);
            return cl === wantColor || (lc === 'y' && cl === 'yellow');
          })[0];
          if (colorHit) return colorHit;
        }
      }
      if (allowIndex && /^[1-9]$/.test(k)) {
        var n = Number(k);
        if (n >= 1 && n <= item.choices.length) return item.choices[n - 1];
        return null;
      }
      if (k.length === 1 && /^[a-z0-9]$/i.test(k)) {
        var exact = item.choices.filter(function (c) { return normChoice(c) === lc; })[0];
        var longerChoice = item.choices.some(function (c) { var cl = normChoice(c); return cl.length > 1 && cl.indexOf(lc) === 0; });
        if (exact && !longerChoice) return exact;
      }
      return null;
    };
    var textInput = ctx.el('input', {
      type: 'text',
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: 'false',
      'data-sr-input': '',
      'aria-label': L.symbol_runner_input_label,
      style: 'max-width:160px;text-align:center;font-size:1.3rem;font-weight:700',
    });
    if (ctx.touch && item.choices.length > 0) textInput.setAttribute('inputmode', 'none');
    else if (numericChoices) textInput.setAttribute('inputmode', 'numeric');

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-sr-submit': '',
      on: {
        click: function () {
          submitAnswer(textInput.value);
        },
      },
    }, [L.symbol_runner_done]);

    var checkPracticeTypedMatch = function () {
      if (ctx.check || phase !== 'play' || !lockedOn || ctx.isDone() || sealedPick) return;
      var raw = normChoice(textInput.value);
      if (!raw || raw !== item.answer) return;
      var longer = item.choices.some(function (c) {
        var cl = normChoice(c);
        return cl.length > raw.length && cl.indexOf(raw) === 0;
      });
      if (!longer) submitAnswer(raw);
    };
    textInput.addEventListener('keydown', function (e) {
      if (e.repeat || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        submitAnswer(textInput.value);
        return;
      }
      if (phase !== 'play' || !lockedOn || ctx.isDone() || sealedPick) return;
      if (isSingleKeyItem && !textInput.value && e.key && e.key.length === 1) {
        var instant = resolveInstantKey(e.key, !!item.stroopInk);
        if (instant) {
          e.preventDefault();
          textInput.value = '';
          if (!tried[normChoice(instant)]) submitAnswer(instant);
        }
      }
    });
    // Practice mode: auto-submit an exact typed match when no longer choice shares it as a prefix.
    textInput.addEventListener('input', checkPracticeTypedMatch);

    var typedRow = ctx.el('div', {
      class: 'row',
      style: 'justify-content:center;gap:8px;margin-bottom:12px',
    }, [textInput, submitBtn]);

    var choiceGroup = ctx.el('div', {
      role: 'group',
      'aria-label': L.symbol_runner_keys,
      style: 'display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:var(--sr-keys,440px);margin:0 auto',
    });

    var choiceButtons = item.choices.map(function (c, cIdx) {
      var labelChildren = [];
      if (ctx.check && !numericChoices) {
        labelChildren.push(ctx.el('span', { 'aria-hidden': 'true', style: 'font-size:0.85rem;opacity:0.75;margin-inline-end:6px', text: String(cIdx + 1) }));
      }
      labelChildren.push(ctx.el('span', { text: c }));
      var cb = ctx.el('button', {
        type: 'button',
        'data-sr-choice': c,
        style: 'min-width:64px;min-height:52px;font-size:1.35rem;font-weight:800;padding:8px 16px;border-radius:12px',
        on: {
          click: function () {
            submitAnswer(c);
          },
        },
      }, labelChildren);
      choiceGroup.appendChild(cb);
      return { val: c, node: cb };
    });

    var colorNote = item.stroopInk
      ? ctx.el('p', { class: 'muted', 'data-sr-color-note': '', style: 'text-align:center;font-size:0.88rem;margin:10px 0 0', text: L.symbol_runner_stroop_note || 'Note: This activity uses ink colors (red, blue, green, gold). Learners with color-vision differences may use another mode.' })
      : null;
    var padWrap = ctx.el('div', { 'data-sr-pad': '' }, [typedRow, choiceGroup, colorNote]);
    var sealedPick = false;
    var revealAnswer = null;
    // Restrict errorless answer modeling on Attempt-1 retry to Rehearsal / letter modes only — never spoil math, subitizing, flanker, or Stroop.
    var isRehearsalRetry = (item.role === 'new' || item.role === 'known' || item.study === true || /^(letter|letters|rehearsal|alphabet|phoneme)/i.test(String(item.mode || '')))
      && !(item.dots > 0 || item.stroopInk || item.sizePair || item.flankerCenter >= 0 || /math|fact|subit|flanker|stroop|quantity|size|number|digit/i.test(String(item.mode || '')) || /[+\-\u00d7\u00f7=]/.test(String(item.word || '')));

    var mathScaffoldBox = !ctx.check
      ? ctx.el('div', {
        'data-sr-math-scaffold': '',
        role: 'status',
        'aria-live': 'polite',
        hidden: true,
        style: 'margin:8px auto 10px;max-width:440px;padding:8px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);text-align:center;font-size:.94rem;line-height:1.4',
      })
      : null;
    var mathScaffoldShown = false;
    function showMathRetryScaffold() {
      if (ctx.check || !mathScaffoldBox || mathScaffoldShown) return;
      var modeKey = String(item.mode || '');
      while (mathScaffoldBox.firstChild) mathScaffoldBox.removeChild(mathScaffoldBox.firstChild);
      if (modeKey === 'math_make_10') {
        var m10 = /^(\d{1,2})\b/.exec(String(item.word || '').trim());
        var filled = m10 ? Math.max(0, Math.min(10, Number(m10[1]))) : -1;
        if (filled >= 0 && filled <= 10) {
          var tf = ctx.el('div', {
            'data-sr-tenframe': String(filled),
            'aria-hidden': 'true',
            style: 'display:inline-grid;grid-template-columns:repeat(5,22px);gap:4px;padding:6px;border:2px solid var(--ink);border-radius:8px;background:var(--bg);margin:0 auto 6px',
          });
          for (var ti = 0; ti < 10; ti++) {
            var isOn = ti < filled;
            tf.appendChild(ctx.el('span', {
              'data-tf-cell': isOn ? 'filled' : 'empty',
              style: 'width:22px;height:22px;border-radius:50%;box-sizing:border-box;display:block;'
                + (isOn ? 'background:var(--accent);border:2px solid var(--accent);' : 'background:transparent;border:2px dashed var(--muted);'),
            }));
          }
          mathScaffoldBox.setAttribute('data-sr-math-scaffold', 'make10');
          mathScaffoldBox.appendChild(tf);
          mathScaffoldBox.appendChild(ctx.el('p', { style: 'margin:0;font-weight:600', text: filled + ' filled in the ten-frame. Count the empty spaces to make 10.' }));
          mathScaffoldBox.hidden = false;
          mathScaffoldShown = true;
          if (typeof ctx.support === 'function') ctx.support('mathScaffold');
          return;
        }
      }
      if (item.dots >= 5 && dotNodes.length >= 5) {
        for (var di = 0; di < 5; di++) {
          dotNodes[di].setAttribute('data-sr-dot-group', '5');
          dotNodes[di].style.boxShadow = '0 0 0 2px var(--accent)';
        }
        mathScaffoldBox.setAttribute('data-sr-math-scaffold', 'subitize5');
        mathScaffoldBox.appendChild(ctx.el('p', { style: 'margin:0;font-weight:600', text: 'Spot the outlined group of 5 dots first, then count on the extra dots.' }));
        mathScaffoldBox.hidden = false;
        mathScaffoldShown = true;
        if (typeof ctx.support === 'function') ctx.support('mathScaffold');
        return;
      }
      var stratCue = modeKey === 'math_doubles'
        ? 'Strategy: Double the smaller number first. For a near double, add 1 more.'
        : modeKey === 'math_mult_2_5_10'
          ? 'Strategy: \u00D72 doubles the number, \u00D75 skip-counts by 5s, and \u00D710 places a 0 in the ones place.'
          : modeKey === 'math_squares'
            ? 'Strategy: Picture equal rows and columns (anchor with 5 \u00D7 5 = 25 or 10 \u00D7 10 = 100).'
            : modeKey === 'digits_teen_decade'
              ? 'Strategy: Check the tens place first \u2014 teens start with 1 ten (13\u201319); decade tens end in 0 (30\u201390).'
              : '';
      if (stratCue) {
        mathScaffoldBox.setAttribute('data-sr-math-scaffold', 'strategy');
        mathScaffoldBox.appendChild(ctx.el('p', { style: 'margin:0;font-weight:600', text: stratCue }));
        mathScaffoldBox.hidden = false;
        mathScaffoldShown = true;
        if (typeof ctx.support === 'function') ctx.support('mathScaffold');
        return;
      }
      // 2026-12-13 (P4b): Practice-only visual/articulatory anchor cues for classic confusable literacy letters/sounds.
      var isNonMathLit = !(item.dots > 0 || item.stroopInk || item.sizePair || item.flankerCenter >= 0 || /math|fact|subit|flanker|stroop|quantity|size|number|digit/i.test(modeKey) || /[0-9+\-\u00d7\u00f7=]/.test(String(item.word || '')));
      if (isNonMathLit) {
        var letterKey = String(item.word || item.answer || '').replace(/[^a-z]/gi, '').toLowerCase();
        var LIT_CUES = {
          b: 'Visual cue: "b" has its belly facing right (like the start of "bed"); "d" faces left.',
          d: 'Visual cue: "d" has its circle on the left (like the end of "bed"); "b" faces right.',
          p: 'Visual cue: "p" points right with its stick on the left; "q" hooks left.',
          q: 'Visual cue: "q" has its circle on the left and stick on the right; "p" points right.',
          m: 'Visual cue: "m" has two humps (like two mountains); "n" has one hump.',
          n: 'Visual cue: "n" has one hump opening down; "m" has two humps and "u" opens up like a cup.',
          u: 'Visual cue: "u" opens up like a cup (short /u/ as in "up"); "n" opens down.',
          e: 'Sound cue: short /e/ as in "egg" opens wider; short /i/ as in "igloo" smiles tight.',
          i: 'Sound cue: short /i/ as in "igloo" has a tight smile; short /e/ as in "egg" opens wider.',
          a: 'Sound cue: short /a/ as in "apple" opens wide; short /u/ as in "up" drops gently.',
        };
        var litCue = letterKey.length === 1 ? LIT_CUES[letterKey] : '';
        if (litCue) {
          mathScaffoldBox.setAttribute('data-sr-math-scaffold', 'letter');
          mathScaffoldBox.setAttribute('data-sr-letter-scaffold', letterKey);
          mathScaffoldBox.appendChild(ctx.el('p', { style: 'margin:0;font-weight:600', text: litCue }));
          mathScaffoldBox.hidden = false;
          mathScaffoldShown = true;
          if (typeof ctx.support === 'function') ctx.support('diag_sr_letter_cue');
        }
      }
    }

    function submitAnswer(raw) {
      if (phase !== 'play' || !lockedOn || ctx.isDone() || sealedPick) return;
      var clean = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim().toLowerCase();
      if (!clean) return;
      if (ctx.check) {
        var said = ctx.answer(clean);
        if (said !== 'ignored' && said !== 'time_up') {
          sealedPick = true;
          redraw();
        }
        return;
      }
      var right = clean === item.answer;
      var res = ctx.answer(clean, right, {
        correctText: ctx.fmt(L.symbol_runner_correct, { word: item.word, answer: item.answer }),
        retryText: isRehearsalRetry
          ? ctx.fmt(L.symbol_runner_retry, { word: item.word, answer: item.answer })
          : (L.symbol_runner_retry_prompt || 'Not quite. Look closely and try once more.'),
        missedText: ctx.fmt(L.symbol_runner_missed, { word: item.word, answer: item.answer }),
      });
      if (res === 'retry') {
        tried[clean] = true;
        textInput.value = '';
        showMathRetryScaffold();
        redraw();
        if (!ctx.check && item.audio && !item.stroopInk && typeof ctx.play === 'function') {
          ctx.play(item.audio);
        }
      }
    }

    function redraw() {
      laneTrack.setAttribute('data-locked', String(!lockedOn));
      for (var j = 0; j < laneButtons.length; j++) {
        var btn = laneButtons[j];
        var isTarget = j === item.lane;
        var isAimed = j === aimLane;
        btn.style.borderColor = phase === 'done' && isTarget
          ? (outcome ? 'var(--ok)' : 'var(--warn)')
          : isTarget && lockedOn
            ? 'var(--accent)'
            : isAimed
              ? 'var(--warn)'
              : 'var(--muted)';
        // A color item's lanes are not tinted: a green lane behind a color task is itself a color.
        btn.style.background = isTarget && lockedOn && !item.stroopInk ? 'var(--ok-bg)' : isAimed && !item.stroopInk ? 'var(--warn-bg)' : 'var(--bg)';
        btn.style.transform = isAimed ? 'scale(1.03)' : 'scale(1)';
      }

      if (phase === 'study') {
        say.textContent = L.symbol_runner_study;
        coverButton.hidden = false;
        padWrap.hidden = true;
      } else if (phase === 'play') {
        coverButton.hidden = true;
        padWrap.hidden = false;
        say.textContent = lockedOn
          ? (item.prompt || L.symbol_runner_direct)
          : ctx.fmt(L.symbol_runner_lockon_wait, { n: item.lane + 1 });
      } else {
        coverButton.hidden = true;
        padWrap.hidden = false;
        say.textContent = '';
      }

      var inputsBlocked = phase !== 'play' || !lockedOn || ctx.isDone() || sealedPick;
      textInput.disabled = inputsBlocked;
      submitBtn.disabled = inputsBlocked;
      submitBtn.setAttribute('aria-disabled', inputsBlocked ? 'true' : 'false');
      choiceButtons.forEach(function (entry) {
        var usedUp = !!tried[entry.val.toLowerCase()];
        var off = inputsBlocked || usedUp;
        entry.node.disabled = off;
        entry.node.setAttribute('aria-disabled', off ? 'true' : 'false');
        if (phase === 'done' && entry.val.toLowerCase() === (revealAnswer || item.answer)) {
          entry.node.style.borderColor = 'var(--ok)';
          entry.node.style.background = 'var(--ok-bg)';
        }
      });
    }

    if (typeof ctx.keys === 'function') {
      ctx.keys(function (key) {
        var k = String(key == null ? '' : key);
        if (isLockOn && phase === 'play' && !ctx.isDone() && !sealedPick && (k === 'ArrowLeft' || k === 'ArrowRight')) {
          var nextLane = k === 'ArrowLeft' ? Math.max(0, aimLane - 1) : Math.min(2, aimLane + 1);
          aimLane = nextLane;
          if (laneButtons[nextLane]) { try { laneButtons[nextLane].focus(); } catch (_) {} }
          lockToLane(nextLane);
          return true;
        }
        if (phase !== 'play' || !lockedOn || ctx.isDone() || sealedPick) return false;
        var lc = k.toLowerCase();
        var instant = resolveInstantKey(k, !numericChoices);
        if (instant) {
          if (!tried[normChoice(instant)]) submitAnswer(instant);
          return true;
        }
        if (k === 'Backspace' && textInput.value) {
          try { textInput.focus(); } catch (_) {}
          textInput.value = textInput.value.slice(0, -1);
          checkPracticeTypedMatch();
          return true;
        }
        // Multi-char or prefix-colliding choices: focus textInput and insert the first printable keystroke instead of dropping it.
        var canType = !isSingleKeyItem && k.length === 1 && (numericChoices ? /^[0-9]$/.test(k) : /^[a-z0-9'\-\/.]$/i.test(k));
        if (canType && !(lc === 'r' && item.audio && !item.choices.some(function (c) { return normChoice(c).indexOf('r') === 0; }))) {
          try { textInput.focus(); } catch (_) {}
          textInput.value = String(textInput.value || '') + k;
          checkPracticeTypedMatch();
          return true;
        }
        return false;
      });
    }

    ctx.root.appendChild(say);
    if (hearButton) ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'justify-content:center' }, [hearButton]));
    ctx.root.appendChild(laneTrack);
    if (mathScaffoldBox) ctx.root.appendChild(mathScaffoldBox);
    ctx.root.appendChild(coverButton);
    ctx.root.appendChild(padWrap);
    if (!ctx.check) {
      var srExText = (typeof item.workedExample === 'string' && item.workedExample.trim())
        ? item.workedExample.trim()
        : (item.dots > 0
            ? 'Parallel example: Group the dots in your mind (such as 3 on top + 2 below = 5) instead of counting one by one, then press or tap the matching number.'
            : (item.stroopInk
                ? 'Parallel example: Focus on the ink color around the letters rather than reading the word itself (for example, the word "RED" printed in blue ink -> choose blue).'
                : (item.sizePair
                    ? 'Parallel example: Read the rule at the top carefully first (larger value vs. larger visual size), then compare the left and right numbers before tapping.'
                    : (item.flankerCenter >= 0
                        ? 'Parallel example: Lock your eyes onto the underlined middle character only and ignore the outside characters on either side.'
                        : (isLockOn
                            ? 'Parallel example: First move onto the active lane with Left/Right arrows or a tap to lock on, then press or tap the matching symbol.'
                            : 'Parallel example: Look closely at the target symbol (such as b vs. d), say its name calmly aloud, then press or tap the matching choice.')))));
      var srExOpen = false, srExLogged = false;
      var srExBox = ctx.el('div', {
        class: 'muted',
        'data-sr-example': '',
        role: 'status',
        'aria-live': 'polite',
        hidden: true,
        style: 'margin:8px auto 0;max-width:520px;padding:8px 12px;border-inline-start:4px solid var(--accent);background:var(--soft);border-radius:8px;font-size:.95rem;line-height:1.45',
      }, [
        ctx.el('strong', { text: 'Worked example: ' }),
        ctx.el('span', { text: srExText }),
      ]);
      var srExBtn = ctx.el('button', {
        type: 'button',
        'data-sr-example-btn': '1',
        'aria-expanded': 'false',
        style: 'min-height:44px',
        on: { click: function () {
          srExOpen = !srExOpen;
          srExBox.hidden = !srExOpen;
          srExBtn.setAttribute('aria-expanded', srExOpen ? 'true' : 'false');
          srExBtn.textContent = srExOpen ? 'Hide worked example' : 'See worked example';
          if (srExOpen) {
            if (!srExLogged) {
              srExLogged = true;
              if (typeof ctx.support === 'function') ctx.support('workedExample');
            }
            if (typeof ctx.announce === 'function') ctx.announce('Worked example: ' + srExText);
          }
        } },
      }, ['See worked example']);
      ctx.root.appendChild(ctx.el('div', { class: 'row', style: 'justify-content:center;margin-top:10px' }, [srExBtn]));
      ctx.root.appendChild(srExBox);
    }
    redraw();
    if (!ctx.noFocus && phase === 'play' && !ctx.isDone()) {
      if (isLockOn && laneButtons[aimLane]) {
        try { laneButtons[aimLane].focus({ preventScroll: true }); } catch (_) { try { laneButtons[aimLane].focus(); } catch (__) {} }
      } else if (!isSingleKeyItem && lockedOn && textInput && !textInput.disabled) {
        try { textInput.focus({ preventScroll: true }); } catch (_) { try { textInput.focus(); } catch (__) {} }
      } else if (isSingleKeyItem && lockedOn && choiceButtons[0] && choiceButtons[0].node && !choiceButtons[0].node.disabled) {
        try { choiceButtons[0].node.focus({ preventScroll: true }); } catch (_) { try { choiceButtons[0].node.focus(); } catch (__) {} }
      }
    }

    return {
      replay: item.audio ? function () { if (typeof ctx.play === 'function') ctx.play(item.audio); } : null,
      reveal: function (correct) {
        phase = 'done';
        if (cueImg) cueImg.setAttribute('alt', ctx.fmt(L.symbol_runner_picture_alt, { word: item.word }));
        if (typeof correct === 'string') {
          revealAnswer = String(correct).replace(/\s+/g, ' ').trim().toLowerCase();
          outcome = true;
        } else {
          outcome = correct === true;
        }
        redraw();
      },
    };
  },
  score: function (item, answer, response) {
    var a = String(answer == null ? '' : answer).replace(/\s+/g, ' ').trim().toLowerCase();
    var r = String(response == null ? '' : response).replace(/\s+/g, ' ').trim().toLowerCase();
    return { correct: r !== '' && r === a, digitsCorrect: null, digitsPossible: null };
  },
};
