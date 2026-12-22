// Multisyllabic Words & Morphology Offline Student Packet Builder (Zero AI, Zero Network).
// Plain UMD script for browser pages (window.AlloPacketMorphology) and Node (module.exports).
// Compiles offline single-file HTML packets via AlloWordSoundsTakeHome.buildHtml with 4 self-contained
// Check-capable DOM adapters (morph_peel, morph_meaning, morph_build, morph_syllable_sort) plus the
// Practice-only non-scored Rule & Worked Model intro card adapter (morph_model).
// Supports Practice mode (2-step rule branching, delayed transfer recheck, and In-Packet Adaptive
// Step-Down Rescue on 2 consecutive misses logging step_down_rescue), Check mode (1 try, sealed key),
// optional embedded word_audio_shards clips + local device speechSynthesis, custom teacher words,
// reopen reader, and printable .docx worksheet data.
(function (root) {
  'use strict';

  var VERSION = 2;
  var ACTIVITY_IDS = ['morph_peel', 'morph_meaning', 'morph_build', 'morph_syllable_sort'];

  function getBank(opts) {
    if (opts && opts.bank) return opts.bank;
    if (root && root.AlloMorphologyBank) return root.AlloMorphologyBank;
    if (typeof require === 'function') {
      try { return require('./packets_morphology_bank.js'); } catch (_) {}
    }
    return null;
  }

  function getLoader(opts) {
    if (opts && opts.loader) return opts.loader;
    if (root && root.AlloWordSoundsTakeHome) return root.AlloWordSoundsTakeHome;
    if (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome) return globalThis.AlloWordSoundsTakeHome;
    if (typeof require === 'function') {
      try {
        var mod = require('./word_sounds_take_home_loader.js');
        if (mod && typeof mod.buildHtml === 'function') return mod;
        if (root && root.AlloWordSoundsTakeHome) return root.AlloWordSoundsTakeHome;
        if (typeof globalThis !== 'undefined' && globalThis.AlloWordSoundsTakeHome) return globalThis.AlloWordSoundsTakeHome;
      } catch (_) {}
    }
    return null;
  }

  function str(v, max) {
    var s = v == null ? '' : String(v);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += (c < 32 || c === 127) ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, max || 280);
  }

  function fnv1a(text) {
    var h = 2166136261;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  function slug(text, max) {
    var raw = str(text, 80).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return (raw || 'morphology-packet').slice(0, max || 44).replace(/-+$/, '') || 'morphology-packet';
  }

  function seededShuffle(arr, seedText) {
    var out = arr.slice();
    var h = parseInt(fnv1a(seedText), 16) || 1;
    for (var i = out.length - 1; i > 0; i--) {
      h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
      var j = h % (i + 1);
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function withSpeechManifest(html) {
    if (typeof html !== 'string' || html.indexOf('speechSynthesis') < 0) return html;
    var tag = '<script type="application/json" id="packet-manifest">';
    var start = html.indexOf(tag);
    if (start < 0) return html;
    var bodyStart = start + tag.length;
    var end = html.indexOf('</script>', bodyStart);
    if (end < 0) return html;
    try {
      var obj = JSON.parse(html.slice(bodyStart, end), function (k, v) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v;
      });
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return html;
      if (!obj.speech) {
        obj.speech = {
          engine: 'speechSynthesis',
          localOnly: true,
          when: 'only when the learner presses Hear word or Read aloud',
        };
      }
      var json = JSON.stringify(obj)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
      return html.slice(0, bodyStart) + json + html.slice(end);
    } catch (_) {
      return html;
    }
  }

  // ---------------------------------------------------------------------------
  // Embedded CSS for the 4 Morphology Student Adapters
  // ---------------------------------------------------------------------------
  var EXTRA_CSS = [
    '.mp-wrap{display:grid;gap:14px}',
    '.mp-head-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px}',
    '.mp-badge{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);color:var(--ink);font-size:.84rem;font-weight:700}',
    '.mp-badge-transfer{border-color:#7c2d12;background:#fff7ed;color:#7c2d12}',
    '.mp-prompt{margin:0;font-size:1.08rem;font-weight:700;line-height:1.45}',
    '.mp-sub{margin:0;color:var(--muted);font-size:.94rem;line-height:1.45}',
    '.mp-word-hero{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;border:2px solid var(--line);background:var(--bg)}',
    '.mp-word-big{font-size:1.55rem;font-weight:800;letter-spacing:.02em;line-height:1.2}',
    '.mp-sentence{margin:0;padding:12px 14px;border-radius:12px;border-inline-start:4px solid var(--accent);background:var(--soft);font-size:1.04rem;line-height:1.55}',
    '.mp-peel-strip{display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:14px 10px;border-radius:14px;border:2px solid var(--line);background:var(--card);justify-content:center}',
    '.mp-letter{display:inline-flex;align-items:center;justify-content:center;min-width:28px;min-height:44px;padding:2px 4px;font-size:1.45rem;font-weight:800;border-radius:6px}',
    '.mp-gap{min-width:26px;min-height:44px;padding:0 4px;border:1.5px dashed var(--line);border-radius:8px;background:transparent;color:var(--muted);font-size:1.15rem;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}',
    '.mp-gap[aria-pressed="true"]{border-style:solid;border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}',
    '.mp-gap.is-cue{border-style:solid;border-color:#b45309;background:#fef3c7;color:#78350f}',
    '.mp-gap:focus-visible,.mp-choice:focus-visible,.mp-tile:focus-visible,.mp-sort-btn:focus-visible,.mp-sort-select:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.mp-preview{margin:0;font-size:1.15rem;font-weight:700;text-align:center;min-height:1.6em;letter-spacing:.04em}',
    '.mp-chips{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch}',
    '.mp-chip{display:flex;flex-direction:column;gap:2px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--card)}',
    '.mp-chip-prefix{border-color:#1d4ed8;background:#eff6ff;color:#1e3a8a}',
    '.mp-chip-root{border-color:#047857;background:#ecfdf5;color:#064e3b}',
    '.mp-chip-suffix{border-color:#7e22ce;background:#faf5ff;color:#581c87}',
    '.mp-chip-syllable{border-color:var(--accent);background:var(--soft);color:var(--ink)}',
    '.mp-chip-role{font-size:.72rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase}',
    '.mp-chip-text{font-size:1.15rem;font-weight:800}',
    '.mp-chip-mean{font-size:.86rem}',
    '.mp-choices{display:grid;gap:10px}',
    '.mp-choice{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:48px;padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;text-align:start;cursor:pointer;line-height:1.4}',
    '.mp-choice-key{flex:none;width:28px;height:28px;border-radius:999px;background:var(--soft);border:1.5px solid var(--accent);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:.88rem}',
    '.mp-choice.is-right{border-color:var(--ok,#065f46);background:var(--ok-bg,#ecfdf5);font-weight:700}',
    '.mp-choice.is-tried{opacity:.58;border-style:dashed}',
    '.mp-choice.is-wrong{border-color:var(--warn,#991b1b);background:var(--warn-bg,#fef2f2)}',
    '.mp-tray{display:flex;flex-wrap:wrap;gap:10px}',
    '.mp-tile{min-height:46px;padding:8px 14px;border:2px solid var(--accent);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-weight:800;cursor:pointer;display:inline-flex;flex-direction:column;align-items:center;gap:2px}',
    '.mp-tile-sub{font-size:.76rem;font-weight:600;color:var(--muted)}',
    '.mp-tile[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}',
    '.mp-tile[aria-pressed="true"] .mp-tile-sub{color:var(--accent-ink)}',
    '.mp-tile.is-cue{border-width:3px;border-color:#b45309;background:#fef3c7;color:#78350f}',
    '.mp-slot{min-height:54px;padding:10px 14px;border-radius:12px;border:2px dashed var(--accent);background:var(--bg);display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:1.15rem;font-weight:800}',
    '.mp-rule-card{padding:12px 14px;border-radius:12px;border:2px solid var(--accent);background:var(--soft);display:grid;gap:8px}',
    '.mp-rule-title{margin:0;font-size:.86rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}',
    '.mp-rule-body{margin:0;font-size:.96rem;line-height:1.5}',
    '.mp-sort-grid{display:grid;gap:10px}',
    '.mp-sort-row{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--card)}',
    '@media (max-width:520px){.mp-sort-row{grid-template-columns:1fr}}',
    '.mp-sort-row.is-right{border-color:var(--ok,#065f46);background:var(--ok-bg,#ecfdf5)}',
    '.mp-sort-row.is-wrong{border-color:var(--warn,#991b1b);background:var(--warn-bg,#fef2f2)}',
    '.mp-sort-word{font-size:1.12rem;font-weight:800}',
    '.mp-sort-select{min-height:44px;padding:6px 10px;border:1.5px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit;font-size:.94rem}',
    '.mp-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.mp-actions button{min-height:46px}',
    '.mp-model-card{display:grid;gap:12px;padding:14px 16px;border-radius:14px;border:2px solid var(--accent);background:var(--soft)}',
    '.mp-model-steps{margin:0;padding-inline-start:20px;display:grid;gap:4px;font-size:.94rem;line-height:1.45}',
    '.mp-model-syllables{margin:0;font-size:1.05rem;font-weight:700;letter-spacing:.03em}',
    '.mp-model-btn{min-height:46px;padding:10px 16px;border-radius:12px;font-weight:700;cursor:pointer}',
    '.mp-model-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.mp-model-btn[disabled]{opacity:.55;cursor:not-allowed}',
    '.mp-rescue{padding:14px 16px;border-radius:14px;border:3px double #0f766e;background:#f0fdfa;color:#134e4a;display:grid;gap:10px}',
    '.mp-rescue-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;border:1.5px solid #0f766e;background:#ccfbf1;color:#115e59;font-size:.8rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em}',
    '.mp-rescue-word{font-size:1.35rem;font-weight:800;letter-spacing:.02em;color:#0f172a}',
    '.mp-rescue-syl{margin:0;font-size:1.05rem;font-weight:800;letter-spacing:.04em;color:#115e59}',
    '.mp-rescue-btn{min-height:46px;padding:10px 14px;border-radius:12px;border:2px solid #0f766e;background:#ffffff;color:#115e59;font:inherit;font-weight:800;cursor:pointer}',
    '.mp-rescue-btn.primary{background:#0f766e;color:#ffffff}',
    '.mp-rescue-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.mp-rescue-btn[disabled]{opacity:.55;cursor:not-allowed}',
    '.mp-rescue-status{margin:0;font-size:.92rem;font-weight:700;color:#065f46}',
    '@media (prefers-reduced-motion:reduce){.mp-wrap *,.mp-model-card *,.mp-rescue *{transition:none!important;animation:none!important}}',
    '@media (forced-colors:active){.mp-gap[aria-pressed="true"],.mp-tile[aria-pressed="true"]{forced-color-adjust:none;background:Highlight;color:HighlightText;border:2px solid Highlight}.mp-chip,.mp-rule-card,.mp-model-card,.mp-choice,.mp-sort-row,.mp-rescue{forced-color-adjust:none;border:2px solid CanvasText;background:Canvas;color:CanvasText}}',
    '@media print{.mp-actions,.mp-hear-btn{display:none!important}.mp-rule-card,.mp-model-card,.mp-sort-row,.mp-choice,.mp-rescue{break-inside:avoid}}',
  ].join('\n');

  // ---------------------------------------------------------------------------
  // Adapter 0: morph_model (Practice-only Pre-Lesson Rule & Worked Model Card)
  // ---------------------------------------------------------------------------
  function renderMorphModel(item, ctx) {
    var el = ctx.el;
    var word = String(item.word || '').trim();
    var parts = Array.isArray(item.parts) ? item.parts : [];
    var syllables = Array.isArray(item.syllables) ? item.syllables : [];
    var splitKind = item.splitKind === 'syllables' ? 'syllables' : 'morphemes';
    var step1Done = false;
    var locked = false;

    var wrap = el('div', { class: 'mp-wrap', 'data-morph-model': '' });
    var headRow = el('div', { class: 'mp-head-row' }, [
      el('span', { class: 'mp-badge', text: 'Rule & Worked Model \u00b7 Not Scored' }),
    ]);

    var hearBtn = null;
    if (item.wordAudio || ctx.deviceVoice) {
      hearBtn = el('button', {
        type: 'button',
        class: 'mp-hear-btn mp-model-btn',
        'data-morph-model-hear': '',
        text: '\u25B6 Hear model word',
        on: {
          click: function () {
            if (typeof ctx.support === 'function') ctx.support('wordReplays');
            if (item.wordAudio && typeof ctx.play === 'function') {
              ctx.play(item.wordAudio);
            } else if (typeof ctx.deviceVoice === 'function') {
              var v = ctx.deviceVoice('en-US');
              if (v && typeof v.speak === 'function') v.speak(word);
            }
          },
        },
      });
      headRow.appendChild(hearBtn);
    }
    wrap.appendChild(headRow);

    var ruleBox = el('div', { class: 'mp-model-card' }, [
      el('p', { class: 'mp-rule-title', text: 'Pattern Rule \u00b7 ' + (item.skillLabel || (splitKind === 'syllables' ? 'Syllable Division' : 'Word Parts')) }),
      el('p', { class: 'mp-rule-body', text: item.patternRule || 'Break longer words into clear parts (prefix, root, suffix) or syllables before reading and defining them.' }),
    ]);
    wrap.appendChild(ruleBox);

    wrap.appendChild(el('div', { class: 'mp-word-hero' }, [
      el('span', { class: 'mp-sub', text: 'Worked example:' }),
      el('span', { class: 'mp-word-big', 'data-morph-model-word': '', text: word }),
    ]));

    wrap.appendChild(el('p', {
      class: 'mp-prompt',
      text: 'Walk through this 30-second model before Question 1. This warm-up is never scored.',
    }));

    var revealSlot = el('div', { class: 'mp-rule-card', 'data-morph-model-reveal': '', role: 'status', 'aria-live': 'polite', hidden: true });
    wrap.appendChild(revealSlot);

    function paintReveal() {
      revealSlot.textContent = '';
      revealSlot.hidden = false;
      revealSlot.appendChild(el('p', { class: 'mp-rule-title', text: 'Peeled Parts & Breakdown' }));
      if (parts.length) {
        var chips = el('div', { class: 'mp-chips', 'data-morph-model-chips': '' });
        parts.forEach(function (p) {
          var role = String(p.role || 'root').toLowerCase();
          var cls = role === 'prefix' ? 'mp-chip-prefix' : role === 'suffix' ? 'mp-chip-suffix' : role === 'syllable' ? 'mp-chip-syllable' : 'mp-chip-root';
          chips.appendChild(el('div', { class: 'mp-chip ' + cls }, [
            el('span', { class: 'mp-chip-role', text: role }),
            el('span', { class: 'mp-chip-text', text: p.text }),
            el('span', { class: 'mp-chip-mean', text: p.meaning || '' }),
          ]));
        });
        revealSlot.appendChild(chips);
      }
      if (syllables.length) {
        revealSlot.appendChild(el('p', { class: 'mp-model-syllables', text: 'Syllables: ' + syllables.join(' \u00b7 ') }));
      }
      if (item.meaning) {
        revealSlot.appendChild(el('p', { class: 'mp-rule-body', text: 'Meaning: ' + item.meaning }));
      }
      if (item.ruleTip) {
        revealSlot.appendChild(el('p', { class: 'mp-rule-body', text: 'Why it works: ' + item.ruleTip }));
      }
      if (item.sentence) {
        var sentP = el('p', { class: 'mp-sentence' });
        var sentText = String(item.sentence);
        var lowerS = sentText.toLowerCase();
        var lowerW = word.toLowerCase();
        var pos = lowerW ? lowerS.indexOf(lowerW) : -1;
        if (pos >= 0 && ctx.root && ctx.root.ownerDocument) {
          if (pos > 0) sentP.appendChild(ctx.root.ownerDocument.createTextNode(sentText.slice(0, pos)));
          sentP.appendChild(el('strong', { text: sentText.slice(pos, pos + word.length) }));
          if (pos + word.length < sentText.length) sentP.appendChild(ctx.root.ownerDocument.createTextNode(sentText.slice(pos + word.length)));
        } else {
          sentP.textContent = sentText;
        }
        revealSlot.appendChild(sentP);
      }
    }

    var startBtn = el('button', {
      type: 'button',
      class: 'mp-model-btn',
      'data-morph-model-start': '',
      disabled: true,
      'aria-disabled': 'true',
      text: 'Step 2: Ready to practice',
      on: {
        click: function () {
          if (!step1Done || locked || (typeof ctx.isDone === 'function' && ctx.isDone())) return;
          locked = true;
          lockAll();
          if (typeof ctx.practice === 'function') {
            ctx.practice('read', 'Rule and worked model complete. Starting Question 1.', { advance: true });
          } else if (typeof ctx.answer === 'function') {
            ctx.answer('modeled', true, { correctText: 'Rule and worked model complete. Starting Question 1.' });
          }
        },
      },
    });

    var step1Btn = el('button', {
      type: 'button',
      class: 'primary mp-model-btn',
      'data-morph-model-step1': '',
      'aria-pressed': 'false',
      text: 'Step 1: Watch the parts peel',
      on: {
        click: function () {
          if (locked || (typeof ctx.isDone === 'function' && ctx.isDone())) return;
          if (!step1Done) {
            step1Done = true;
            if (typeof ctx.support === 'function') ctx.support('model_viewed');
            step1Btn.setAttribute('aria-pressed', 'true');
            step1Btn.className = 'mp-model-btn';
            step1Btn.textContent = 'Parts peeled';
            startBtn.disabled = false;
            startBtn.removeAttribute('aria-disabled');
            startBtn.className = 'primary mp-model-btn';
          }
          paintReveal();
          if (typeof ctx.announce === 'function') {
            ctx.announce('Word parts revealed for ' + word + '. Press Step 2 when ready to practice.');
          }
        },
      },
    });

    function lockAll() {
      step1Btn.disabled = true;
      startBtn.disabled = true;
    }

    wrap.appendChild(el('div', { class: 'mp-actions' }, [step1Btn, startBtn]));
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () {
        locked = true;
        step1Done = true;
        paintReveal();
        lockAll();
      },
    };
  }

  function prepareMorphModelCheck(raw) {
    return { item: Object.assign({}, raw, { practice: true, answer: 'modeled' }) };
  }

  function scoreMorphModel() { return true; }

  // ---------------------------------------------------------------------------
  // Adapter 1: morph_peel (Self-contained render / prepare / score)
  // ---------------------------------------------------------------------------
  function renderMorphPeel(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var word = String(item.word || '').trim();
    var splitKind = item.splitKind === 'syllables' ? 'syllables' : 'morphemes';
    var parts = Array.isArray(item.parts) ? item.parts : [];
    var expected = String(item.target || '').trim();
    var altExpected = String(item.altTarget || '').trim();
    var partCount = Number(item.partCount) || (expected ? expected.split('-').length : 2);
    var firstSplitIdx = expected ? expected.indexOf('-') : -1;
    var gaps = [];
    var selected = Object.create(null);
    var locked = false;

    var wrap = el('div', { class: 'mp-wrap', 'data-morph-peel': '' });
    var headRow = el('div', { class: 'mp-head-row' }, [
      el('span', { class: 'mp-badge', text: item.patternLabel || (splitKind === 'syllables' ? 'Syllable Division' : 'Morpheme Peeling') }),
    ]);

    var hearBtn = null;
    if (item.wordAudio || ctx.deviceVoice) {
      hearBtn = el('button', {
        type: 'button',
        class: 'mp-hear-btn',
        text: '\u25B6 Hear word',
        on: {
          click: function () {
            ctx.support('wordReplays');
            if (item.wordAudio && typeof ctx.play === 'function') {
              ctx.play(item.wordAudio);
            } else if (typeof ctx.deviceVoice === 'function') {
              var v = ctx.deviceVoice('en-US');
              if (v && typeof v.speak === 'function') v.speak(word);
            }
          },
        },
      });
      headRow.appendChild(hearBtn);
    }
    wrap.appendChild(headRow);

    wrap.appendChild(el('p', {
      class: 'mp-prompt',
      text: item.prompt || (splitKind === 'syllables'
        ? ('Tap between letters to divide "' + word + '" into ' + partCount + ' syllables.')
        : ('Tap between letters to peel "' + word + '" into ' + partCount + ' word parts (prefix / root / suffix).')),
    }));

    var preview = el('p', { class: 'mp-preview', 'aria-live': 'polite', text: word });
    var strip = el('div', { class: 'mp-peel-strip', role: 'group', 'aria-label': 'Divide the letters of ' + word });

    function currentSplitString() {
      var out = '';
      for (var i = 0; i < word.length; i++) {
        out += word.charAt(i);
        if (i < word.length - 1 && selected[i + 1]) out += '-';
      }
      return out;
    }
    function refreshPreview() {
      preview.textContent = currentSplitString().split('-').join(' \u00b7 ');
    }

    for (var ci = 0; ci < word.length; ci++) {
      strip.appendChild(el('span', { class: 'mp-letter', text: word.charAt(ci), 'aria-hidden': 'true' }));
      if (ci < word.length - 1) {
        (function (pos) {
          var gapBtn = el('button', {
            type: 'button',
            class: 'mp-gap',
            'data-morph-gap': String(pos),
            'aria-pressed': 'false',
            'aria-label': 'Split between ' + word.charAt(pos - 1) + ' and ' + word.charAt(pos),
            text: '\u00b7',
            on: {
              click: function () {
                if (locked || ctx.isDone()) return;
                selected[pos] = !selected[pos];
                gapBtn.setAttribute('aria-pressed', selected[pos] ? 'true' : 'false');
                gapBtn.textContent = selected[pos] ? '/' : '\u00b7';
                gapBtn.classList.remove('is-cue');
                refreshPreview();
              },
            },
          });
          gaps.push({ pos: pos, btn: gapBtn });
          strip.appendChild(gapBtn);
        })(ci + 1);
      }
    }
    wrap.appendChild(strip);
    wrap.appendChild(preview);

    var scaffoldSlot = el('div', { 'data-mp-scaffold': '', hidden: true });
    wrap.appendChild(scaffoldSlot);

    function showChipsAndRule(showFullRule) {
      scaffoldSlot.textContent = '';
      scaffoldSlot.hidden = false;
      var card = el('div', { class: 'mp-rule-card', role: 'status' });
      if (!showFullRule) {
        card.appendChild(el('p', { class: 'mp-rule-title', text: 'Guided Cue' }));
        var firstPart = parts[0] ? (parts[0].text + ' (' + parts[0].meaning + ')') : expected.split('-')[0];
        card.appendChild(el('p', {
          class: 'mp-rule-body',
          text: 'Split "' + word + '" into ' + partCount + ' parts. Start by peeling the first part: ' + firstPart + '.',
        }));
      } else {
        card.appendChild(el('p', { class: 'mp-rule-title', text: 'Word Breakdown & Rule' }));
        if (parts.length) {
          var chips = el('div', { class: 'mp-chips' });
          parts.forEach(function (p) {
            var role = String(p.role || 'root').toLowerCase();
            var cls = role === 'prefix' ? 'mp-chip-prefix' : role === 'suffix' ? 'mp-chip-suffix' : role === 'syllable' ? 'mp-chip-syllable' : 'mp-chip-root';
            chips.appendChild(el('div', { class: 'mp-chip ' + cls }, [
              el('span', { class: 'mp-chip-role', text: role }),
              el('span', { class: 'mp-chip-text', text: p.text }),
              el('span', { class: 'mp-chip-mean', text: p.meaning || '' }),
            ]));
          });
          card.appendChild(chips);
        }
        if (item.ruleTip) card.appendChild(el('p', { class: 'mp-rule-body', text: item.ruleTip }));
      }
      scaffoldSlot.appendChild(card);
    }

    var clearBtn = el('button', {
      type: 'button',
      text: 'Clear splits',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          selected = Object.create(null);
          gaps.forEach(function (g) { g.btn.setAttribute('aria-pressed', 'false'); g.btn.textContent = '\u00b7'; });
          refreshPreview();
        },
      },
    });

    var checkBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-morph-submit': '',
      text: isCheck ? 'Record split' : 'Check split',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          var resp = currentSplitString().toLowerCase();
          if (isCheck) {
            locked = true;
            lockAll();
            ctx.answer(resp);
            return;
          }
          var ok = resp === expected.toLowerCase() || (altExpected && resp === altExpected.toLowerCase());
          var outcome = ctx.answer(resp, ok, {
            correctText: 'Nice work! ' + expected.split('-').join(' \u00b7 ') + '.',
            retryText: 'Not quite. Look at the highlighted first boundary and try again.',
            missedText: 'Here is the split: ' + expected.split('-').join(' \u00b7 ') + '.',
          });
          if (outcome === 'correct') {
            locked = true;
            lockAll();
            showChipsAndRule(true);
            recordMorphStreak(true);
          } else if (outcome === 'retry') {
            ctx.support('hint');
            if (firstSplitIdx > 0) {
              gaps.forEach(function (g) { if (g.pos === firstSplitIdx) g.btn.classList.add('is-cue'); });
            }
            showChipsAndRule(false);
          } else if (outcome === 'missed') {
            locked = true;
            lockAll();
            ctx.support('rule_card_used');
            showChipsAndRule(true);
            recordMorphStreak(false);
          }
        },
      },
    });

    var rescueSlot = el('div', { 'data-mp-rescue-slot': '', hidden: true });
    var stepDownOn = !isCheck && item.adaptiveStepDown !== false;
    function showMorphRescue(sc) {
      if (!stepDownOn) return;
      if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      var ra = item.rescueAnchor && typeof item.rescueAnchor === 'object' ? item.rescueAnchor : {
        word: 'submit',
        syllables: ['sub', 'mit'],
        parts: [{ text: 'sub', role: 'prefix', meaning: 'under / below' }, { text: 'mit', role: 'root', meaning: 'send' }],
        ruleTip: 'Split VCCV between b and m (sub-mit): prefix sub- (under) + root mit (send) = turn in for review.',
      };
      var rParts = Array.isArray(ra.parts) ? ra.parts : [];
      var rSyls = Array.isArray(ra.syllables) ? ra.syllables : [];
      var peeled = false;
      var resumed = false;
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var card = el('div', { class: 'mp-rescue', 'data-morph-rescue': '', role: 'region', 'aria-label': 'Syllable and Morpheme Rescue Card' });
      card.appendChild(el('div', { class: 'mp-head-row' }, [
        el('span', { class: 'mp-rescue-badge', text: 'Bridge Step-Down Rescue \u00b7 Syllable & Morpheme Reset' }),
      ]));
      card.appendChild(el('p', { class: 'mp-sub', text: 'Let us reset with one Zone 1 Bridge anchor word before moving on:' }));
      card.appendChild(el('div', { class: 'mp-word-hero' }, [
        el('span', { class: 'mp-sub', text: 'Bridge anchor:' }),
        el('span', { class: 'mp-rescue-word', 'data-morph-rescue-word': '', text: String(ra.word || 'submit') }),
      ]));
      var revealBox = el('div', { 'data-morph-rescue-reveal': '', hidden: true });
      var statusEl = el('p', { class: 'mp-rescue-status', role: 'status', 'aria-live': 'polite', text: '' });
      var resumeBtn = el('button', {
        type: 'button',
        class: 'mp-rescue-btn',
        'data-morph-rescue-resume': '',
        disabled: true,
        text: 'Resume practice',
        on: {
          click: function () {
            if (!peeled || resumed) return;
            resumed = true;
            if (sc) sc.morphMissStreak = 0;
            peelBtn.disabled = true;
            resumeBtn.disabled = true;
            card.setAttribute('data-rescue-done', 'true');
            statusEl.textContent = 'Bridge anchor reset complete. Continue to the next word.';
            if (typeof ctx.announce === 'function') ctx.announce(statusEl.textContent);
          },
        },
      });
      var peelBtn = el('button', {
        type: 'button',
        class: 'mp-rescue-btn primary',
        'data-morph-rescue-peel': '',
        text: 'Peel Bridge Word',
        on: {
          click: function () {
            if (resumed) return;
            peeled = true;
            revealBox.textContent = '';
            revealBox.hidden = false;
            if (rSyls.length) revealBox.appendChild(el('p', { class: 'mp-rescue-syl', text: 'Syllables: ' + rSyls.join(' \u00b7 ') }));
            if (rParts.length) {
              var ch = el('div', { class: 'mp-chips' });
              rParts.forEach(function (p) {
                var role = String(p.role || 'root').toLowerCase();
                var cls = role === 'prefix' ? 'mp-chip-prefix' : role === 'suffix' ? 'mp-chip-suffix' : role === 'syllable' ? 'mp-chip-syllable' : 'mp-chip-root';
                ch.appendChild(el('div', { class: 'mp-chip ' + cls }, [
                  el('span', { class: 'mp-chip-role', text: role }),
                  el('span', { class: 'mp-chip-text', text: p.text }),
                  el('span', { class: 'mp-chip-mean', text: p.meaning || '' }),
                ]));
              });
              revealBox.appendChild(ch);
            }
            if (ra.ruleTip) revealBox.appendChild(el('p', { class: 'mp-rule-body', text: ra.ruleTip }));
            peelBtn.className = 'mp-rescue-btn';
            resumeBtn.disabled = false;
            resumeBtn.className = 'mp-rescue-btn primary';
          },
        },
      });
      card.appendChild(revealBox);
      card.appendChild(el('div', { class: 'mp-actions' }, [peelBtn, resumeBtn]));
      card.appendChild(statusEl);
      rescueSlot.appendChild(card);
    }
    function recordMorphStreak(wasCorrect) {
      if (!stepDownOn) return;
      var sc = ctx.sessionCache && typeof ctx.sessionCache === 'object' ? ctx.sessionCache : null;
      if (!sc) return;
      if (wasCorrect) { sc.morphMissStreak = 0; return; }
      sc.morphMissStreak = (Number(sc.morphMissStreak) || 0) + 1;
      if (sc.morphMissStreak >= 2 && sc.morphMissStreak % 2 === 0) showMorphRescue(sc);
    }

    function lockAll() {
      gaps.forEach(function (g) { g.btn.disabled = true; });
      clearBtn.disabled = true;
      checkBtn.disabled = true;
    }

    wrap.appendChild(el('div', { class: 'mp-actions' }, [checkBtn, clearBtn]));
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () { locked = true; lockAll(); if (!isCheck) showChipsAndRule(true); },
    };
  }

  function prepareMorphPeelCheck(raw) {
    var word = String(raw && raw.word || '').trim().toLowerCase();
    var target = String(raw && (raw.target || raw.answer) || '').trim().toLowerCase();
    if (!word || !target) return { missing: ['word', 'target'] };
    return {
      item: {
        word: word,
        splitKind: raw.splitKind === 'syllables' ? 'syllables' : 'morphemes',
        patternLabel: raw.patternLabel || '',
        prompt: raw.prompt || '',
        partCount: Number(raw.partCount) || target.split('-').length,
        wordAudio: raw.wordAudio || '',
        answer: target,
        altAnswer: raw.altTarget ? String(raw.altTarget).toLowerCase() : '',
      },
    };
  }

  function scoreMorphPeel(response, answer, item) {
    var r = String(response || '').trim().toLowerCase();
    var a = String(answer || '').trim().toLowerCase();
    if (!r || !a) return false;
    if (r === a) return true;
    if (item && item.altAnswer && r === String(item.altAnswer).toLowerCase()) return true;
    return false;
  }

  // ---------------------------------------------------------------------------
  // Adapter 2: morph_meaning (Root-to-Meaning Deduction + Delayed Transfer)
  // ---------------------------------------------------------------------------
  function renderMorphMeaning(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var active = item;
    var isQueuedTransfer = false;

    // Delayed transfer recheck: if this slot is a transfer slot and a prior miss queued a sibling word, use it!
    if (!isCheck && item.isTransferSlot && ctx.sessionCache && Array.isArray(ctx.sessionCache.morphTransferQueue) && ctx.sessionCache.morphTransferQueue.length) {
      var queued = ctx.sessionCache.morphTransferQueue.shift();
      if (queued && queued.word && Array.isArray(queued.choices) && queued.choices.length >= 2) {
        active = queued;
        isQueuedTransfer = true;
        ctx.support('transfer_recheck');
      }
    } else if (!isCheck && item.isTransferSlot) {
      ctx.support('transfer_recheck');
    }

    var word = String(active.word || '').trim();
    var choices = Array.isArray(active.choices) ? active.choices : [];
    var expected = String(active.target || '').trim();
    var parts = Array.isArray(active.parts) ? active.parts : [];
    var letters = 'ABCDEFGH';
    var tried = Object.create(null);
    var buttons = [];
    var locked = false;

    var wrap = el('div', { class: 'mp-wrap', 'data-morph-meaning': '' });
    var headRow = el('div', { class: 'mp-head-row' }, [
      el('span', {
        class: 'mp-badge' + ((item.isTransferSlot || isQueuedTransfer) ? ' mp-badge-transfer' : ''),
        text: isQueuedTransfer
          ? ('Transfer Check \u00b7 Apply rule from "' + (active.fromWord || 'earlier word') + '"')
          : (item.isTransferSlot ? 'Transfer Check \u00b7 Apply the Pattern' : (active.patternLabel || 'Root-to-Meaning Deduction')),
      }),
    ]);

    if (active.wordAudio || ctx.deviceVoice) {
      headRow.appendChild(el('button', {
        type: 'button',
        class: 'mp-hear-btn',
        text: '\u25B6 Hear word',
        on: {
          click: function () {
            ctx.support('wordReplays');
            if (active.wordAudio && typeof ctx.play === 'function') {
              ctx.play(active.wordAudio);
            } else if (typeof ctx.deviceVoice === 'function') {
              var v = ctx.deviceVoice('en-US');
              if (v && typeof v.speak === 'function') v.speak(word);
            }
          },
        },
      }));
    }
    wrap.appendChild(headRow);

    wrap.appendChild(el('div', { class: 'mp-word-hero' }, [
      el('span', { class: 'mp-word-big', text: word }),
    ]));

    if (active.sentence) {
      var sentP = el('p', { class: 'mp-sentence' });
      var sentText = String(active.sentence);
      var lowerS = sentText.toLowerCase();
      var lowerW = word.toLowerCase();
      var pos = lowerW ? lowerS.indexOf(lowerW) : -1;
      if (pos >= 0) {
        if (pos > 0) sentP.appendChild(ctx.root.ownerDocument.createTextNode(sentText.slice(0, pos)));
        sentP.appendChild(el('strong', { text: sentText.slice(pos, pos + word.length) }));
        if (pos + word.length < sentText.length) sentP.appendChild(ctx.root.ownerDocument.createTextNode(sentText.slice(pos + word.length)));
      } else {
        sentP.textContent = sentText;
      }
      wrap.appendChild(sentP);
    }

    wrap.appendChild(el('p', {
      class: 'mp-prompt',
      text: active.prompt || ('Use word parts and context clues. What does "' + word + '" mean?'),
    }));

    var scaffoldSlot = el('div', { 'data-mp-scaffold': '', hidden: true });
    wrap.appendChild(scaffoldSlot);

    function showMorphemeScaffold(showFullRule) {
      scaffoldSlot.textContent = '';
      scaffoldSlot.hidden = false;
      var card = el('div', { class: 'mp-rule-card', role: 'status' });
      card.appendChild(el('p', { class: 'mp-rule-title', text: showFullRule ? 'Rule Card & Word Parts' : 'Word-Part Clue (Try Again)' }));
      if (parts.length) {
        var chips = el('div', { class: 'mp-chips' });
        parts.forEach(function (p) {
          var role = String(p.role || 'root').toLowerCase();
          var cls = role === 'prefix' ? 'mp-chip-prefix' : role === 'suffix' ? 'mp-chip-suffix' : role === 'syllable' ? 'mp-chip-syllable' : 'mp-chip-root';
          chips.appendChild(el('div', { class: 'mp-chip ' + cls }, [
            el('span', { class: 'mp-chip-role', text: role }),
            el('span', { class: 'mp-chip-text', text: p.text }),
            el('span', { class: 'mp-chip-mean', text: p.meaning || '' }),
          ]));
        });
        card.appendChild(chips);
      }
      if (showFullRule && active.ruleTip) {
        card.appendChild(el('p', { class: 'mp-rule-body', text: active.ruleTip }));
      }
      scaffoldSlot.appendChild(card);
    }

    var list = el('div', { class: 'mp-choices', role: 'group', 'aria-label': 'Meaning choices for ' + word });
    choices.forEach(function (choiceText, idx) {
      var btn = el('button', {
        type: 'button',
        class: 'mp-choice',
        'data-morph-choice': String(idx),
        on: {
          click: function () {
            if (locked || ctx.isDone() || tried[idx]) return;
            if (isCheck) {
              locked = true;
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                if (bi === idx) b.setAttribute('aria-pressed', 'true');
              });
              ctx.answer(String(choiceText));
              return;
            }
            var isRight = String(choiceText).trim().toLowerCase() === expected.toLowerCase();
            var outcome = ctx.answer(String(choiceText), isRight, {
              correctText: 'Correct! Put the parts together to unlock "' + word + '".',
              retryText: 'Not quite. Use the word-part meanings below and try another choice.',
              missedText: '"' + word + '" means: ' + expected,
            });
            if (outcome === 'correct') {
              locked = true;
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                if (bi === idx) b.className = 'mp-choice is-right';
              });
              showMorphemeScaffold(true);
              recordMorphStreak(true);
            } else if (outcome === 'retry') {
              tried[idx] = true;
              btn.className = 'mp-choice is-tried';
              btn.setAttribute('aria-disabled', 'true');
              ctx.support('hint');
              showMorphemeScaffold(false);
            } else if (outcome === 'missed') {
              locked = true;
              ctx.support('rule_card_used');
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                var val = String(choices[bi] || '').trim().toLowerCase();
                if (val === expected.toLowerCase()) b.className = 'mp-choice is-right';
                else if (bi === idx) b.className = 'mp-choice is-wrong';
              });
              showMorphemeScaffold(true);
              if (active.transferItem && ctx.sessionCache) {
                if (!Array.isArray(ctx.sessionCache.morphTransferQueue)) ctx.sessionCache.morphTransferQueue = [];
                var alreadyQueued = ctx.sessionCache.morphTransferQueue.some(function (q) { return q && q.word === active.transferItem.word; });
                if (!alreadyQueued) {
                  ctx.sessionCache.morphTransferQueue.push(Object.assign({}, active.transferItem, { fromWord: word }));
                }
              }
              recordMorphStreak(false);
            }
          },
        },
      }, [
        el('span', { class: 'mp-choice-key', 'aria-hidden': 'true', text: letters.charAt(idx) || String(idx + 1) }),
        el('span', { text: String(choiceText) }),
      ]);
      buttons.push(btn);
      list.appendChild(btn);
    });
    var rescueSlot = el('div', { 'data-mp-rescue-slot': '', hidden: true });
    var stepDownOn = !isCheck && active.adaptiveStepDown !== false && item.adaptiveStepDown !== false;
    function showMorphRescue(sc) {
      if (!stepDownOn) return;
      if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      var ra = (active.rescueAnchor || item.rescueAnchor) && typeof (active.rescueAnchor || item.rescueAnchor) === 'object'
        ? (active.rescueAnchor || item.rescueAnchor)
        : {
          word: 'concept',
          syllables: ['con', 'cept'],
          parts: [{ text: 'con', role: 'prefix', meaning: 'together' }, { text: 'cept', role: 'root', meaning: 'take / hold' }],
          ruleTip: 'Split VCCV between n and c (con-cept): con- (together) + cept (hold) = an idea held in mind.',
        };
      var rParts = Array.isArray(ra.parts) ? ra.parts : [];
      var rSyls = Array.isArray(ra.syllables) ? ra.syllables : [];
      var peeled = false;
      var resumed = false;
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var card = el('div', { class: 'mp-rescue', 'data-morph-rescue': '', role: 'region', 'aria-label': 'Syllable and Morpheme Rescue Card' });
      card.appendChild(el('div', { class: 'mp-head-row' }, [
        el('span', { class: 'mp-rescue-badge', text: 'Bridge Step-Down Rescue \u00b7 Syllable & Morpheme Reset' }),
      ]));
      card.appendChild(el('p', { class: 'mp-sub', text: 'Let us reset with one Zone 1 Bridge anchor word before moving on:' }));
      card.appendChild(el('div', { class: 'mp-word-hero' }, [
        el('span', { class: 'mp-sub', text: 'Bridge anchor:' }),
        el('span', { class: 'mp-rescue-word', 'data-morph-rescue-word': '', text: String(ra.word || 'concept') }),
      ]));
      var revealBox = el('div', { 'data-morph-rescue-reveal': '', hidden: true });
      var statusEl = el('p', { class: 'mp-rescue-status', role: 'status', 'aria-live': 'polite', text: '' });
      var resumeBtn = el('button', {
        type: 'button',
        class: 'mp-rescue-btn',
        'data-morph-rescue-resume': '',
        disabled: true,
        text: 'Resume practice',
        on: {
          click: function () {
            if (!peeled || resumed) return;
            resumed = true;
            if (sc) sc.morphMissStreak = 0;
            peelBtn.disabled = true;
            resumeBtn.disabled = true;
            card.setAttribute('data-rescue-done', 'true');
            statusEl.textContent = 'Bridge anchor reset complete. Continue to the next word.';
            if (typeof ctx.announce === 'function') ctx.announce(statusEl.textContent);
          },
        },
      });
      var peelBtn = el('button', {
        type: 'button',
        class: 'mp-rescue-btn primary',
        'data-morph-rescue-peel': '',
        text: 'Peel Bridge Word',
        on: {
          click: function () {
            if (resumed) return;
            peeled = true;
            revealBox.textContent = '';
            revealBox.hidden = false;
            if (rSyls.length) revealBox.appendChild(el('p', { class: 'mp-rescue-syl', text: 'Syllables: ' + rSyls.join(' \u00b7 ') }));
            if (rParts.length) {
              var ch = el('div', { class: 'mp-chips' });
              rParts.forEach(function (p) {
                var role = String(p.role || 'root').toLowerCase();
                var cls = role === 'prefix' ? 'mp-chip-prefix' : role === 'suffix' ? 'mp-chip-suffix' : role === 'syllable' ? 'mp-chip-syllable' : 'mp-chip-root';
                ch.appendChild(el('div', { class: 'mp-chip ' + cls }, [
                  el('span', { class: 'mp-chip-role', text: role }),
                  el('span', { class: 'mp-chip-text', text: p.text }),
                  el('span', { class: 'mp-chip-mean', text: p.meaning || '' }),
                ]));
              });
              revealBox.appendChild(ch);
            }
            if (ra.ruleTip) revealBox.appendChild(el('p', { class: 'mp-rule-body', text: ra.ruleTip }));
            peelBtn.className = 'mp-rescue-btn';
            resumeBtn.disabled = false;
            resumeBtn.className = 'mp-rescue-btn primary';
          },
        },
      });
      card.appendChild(revealBox);
      card.appendChild(el('div', { class: 'mp-actions' }, [peelBtn, resumeBtn]));
      card.appendChild(statusEl);
      rescueSlot.appendChild(card);
    }
    function recordMorphStreak(wasCorrect) {
      if (!stepDownOn) return;
      var sc = ctx.sessionCache && typeof ctx.sessionCache === 'object' ? ctx.sessionCache : null;
      if (!sc) return;
      if (wasCorrect) { sc.morphMissStreak = 0; return; }
      sc.morphMissStreak = (Number(sc.morphMissStreak) || 0) + 1;
      if (sc.morphMissStreak >= 2 && sc.morphMissStreak % 2 === 0) showMorphRescue(sc);
    }
    wrap.appendChild(list);
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; buttons.forEach(function (b) { b.disabled = true; }); } },
      reveal: function () { locked = true; buttons.forEach(function (b) { b.disabled = true; }); if (!isCheck) showMorphemeScaffold(true); },
    };
  }

  function prepareMorphMeaningCheck(raw) {
    var word = String(raw && raw.word || '').trim();
    var target = String(raw && (raw.target || raw.answer) || '').trim();
    var choices = Array.isArray(raw && raw.choices) ? raw.choices.slice(0, 6) : [];
    if (!word || !target || choices.length < 2) return { missing: ['word', 'choices', 'target'] };
    return {
      item: {
        word: word,
        sentence: raw.sentence || '',
        patternLabel: raw.patternLabel || '',
        prompt: raw.prompt || '',
        wordAudio: raw.wordAudio || '',
        choices: choices,
        answer: target,
      },
    };
  }

  function scoreMorphMeaning(response, answer) {
    return String(response || '').trim().toLowerCase() === String(answer || '').trim().toLowerCase();
  }

  // ---------------------------------------------------------------------------
  // Adapter 3: morph_build (Morpheme Word Builder)
  // ---------------------------------------------------------------------------
  function renderMorphBuild(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var expected = String(item.target || '').trim().toLowerCase();
    var tiles = Array.isArray(item.tiles) ? item.tiles : [];
    var parts = Array.isArray(item.parts) ? item.parts : [];
    var picked = [];
    var tileBtns = [];
    var locked = false;

    var wrap = el('div', { class: 'mp-wrap', 'data-morph-build': '' });
    wrap.appendChild(el('div', { class: 'mp-head-row' }, [
      el('span', { class: 'mp-badge', text: item.patternLabel || 'Build the Academic Word' }),
    ]));
    wrap.appendChild(el('p', {
      class: 'mp-prompt',
      text: item.prompt || ('Tap word parts in order to build the word that means: ' + (item.meaning || '')),
    }));
    if (item.sentenceBlank) {
      wrap.appendChild(el('p', { class: 'mp-sentence', text: item.sentenceBlank }));
    }

    var slot = el('div', { class: 'mp-slot', 'aria-live': 'polite', 'data-morph-slot': '' });
    function paintSlot() {
      slot.textContent = '';
      if (!picked.length) {
        slot.appendChild(el('span', { class: 'mp-sub', text: 'Tap word-part tiles below to build the word…' }));
        return;
      }
      var joined = picked.map(function (i) { return tiles[i].text; }).join('');
      slot.appendChild(el('span', { text: picked.map(function (i) { return tiles[i].text; }).join(' + ') + '  \u2192  ' + joined }));
    }
    paintSlot();
    wrap.appendChild(slot);

    var tray = el('div', { class: 'mp-tray', role: 'group', 'aria-label': 'Word part tiles' });
    tiles.forEach(function (t, idx) {
      var btn = el('button', {
        type: 'button',
        class: 'mp-tile',
        'data-morph-tile': String(t.text),
        'aria-pressed': 'false',
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            var at = picked.indexOf(idx);
            if (at >= 0) {
              picked.splice(at, 1);
              btn.setAttribute('aria-pressed', 'false');
            } else {
              picked.push(idx);
              btn.setAttribute('aria-pressed', 'true');
            }
            btn.classList.remove('is-cue');
            paintSlot();
          },
        },
      }, [
        el('span', { text: t.text }),
        t.meaning && !isCheck ? el('span', { class: 'mp-tile-sub', text: t.meaning }) : null,
      ]);
      tileBtns.push(btn);
      tray.appendChild(btn);
    });
    wrap.appendChild(tray);

    var scaffoldSlot = el('div', { 'data-mp-scaffold': '', hidden: true });
    wrap.appendChild(scaffoldSlot);

    function showRule(full) {
      scaffoldSlot.textContent = '';
      scaffoldSlot.hidden = false;
      var card = el('div', { class: 'mp-rule-card', role: 'status' });
      if (!full) {
        var rootPart = parts.filter(function (p) { return p.role === 'root'; })[0] || parts[0];
        card.appendChild(el('p', { class: 'mp-rule-title', text: 'Root Clue (Try Again)' }));
        card.appendChild(el('p', {
          class: 'mp-rule-body',
          text: rootPart ? ('Start with the highlighted core part "' + rootPart.text + '" (' + rootPart.meaning + '), then attach the prefix/suffix.') : 'Check the order of prefix + root + suffix.',
        }));
      } else {
        card.appendChild(el('p', { class: 'mp-rule-title', text: 'Assembled Word & Rule' }));
        card.appendChild(el('p', { class: 'mp-rule-body', text: parts.map(function (p) { return p.text; }).join(' + ') + ' = ' + expected + (item.ruleTip ? ' — ' + item.ruleTip : '') }));
      }
      scaffoldSlot.appendChild(card);
    }

    var clearBtn = el('button', {
      type: 'button',
      text: 'Clear tiles',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          picked = [];
          tileBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
          paintSlot();
        },
      },
    });

    var checkBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-morph-submit': '',
      text: isCheck ? 'Record word' : 'Check word',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          var builtWord = picked.map(function (i) { return tiles[i].text; }).join('').toLowerCase();
          if (!builtWord) {
            slot.textContent = '';
            slot.appendChild(el('span', { class: 'mp-sub', text: 'Tap at least two tiles before checking.' }));
            return;
          }
          if (isCheck) {
            locked = true;
            lockAll();
            ctx.answer(builtWord);
            return;
          }
          var ok = builtWord === expected;
          var outcome = ctx.answer(builtWord, ok, {
            correctText: 'Correct! You built "' + expected + '".',
            retryText: 'Not quite. Check the highlighted root tile and adjust the order.',
            missedText: 'The target word is "' + expected + '".',
          });
          if (outcome === 'correct') {
            locked = true;
            lockAll();
            showRule(true);
            recordMorphStreak(true);
          } else if (outcome === 'retry') {
            ctx.support('hint');
            var rootPart = parts.filter(function (p) { return p.role === 'root'; })[0] || parts[0];
            if (rootPart) {
              tileBtns.forEach(function (b, i) { if (tiles[i].text === rootPart.text) b.classList.add('is-cue'); });
            }
            showRule(false);
          } else if (outcome === 'missed') {
            locked = true;
            lockAll();
            ctx.support('rule_card_used');
            showRule(true);
            recordMorphStreak(false);
          }
        },
      },
    });

    var rescueSlot = el('div', { 'data-mp-rescue-slot': '', hidden: true });
    var stepDownOn = !isCheck && item.adaptiveStepDown !== false;
    function showMorphRescue(sc) {
      if (!stepDownOn) return;
      if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      var ra = item.rescueAnchor && typeof item.rescueAnchor === 'object' ? item.rescueAnchor : {
        word: 'protest',
        syllables: ['pro', 'test'],
        parts: [{ text: 'pro', role: 'prefix', meaning: 'forth / publicly' }, { text: 'test', role: 'root', meaning: 'witness / declare' }],
        ruleTip: 'Open first syllable pro- has a long o (V/CV): pro-test.',
      };
      var rParts = Array.isArray(ra.parts) ? ra.parts : [];
      var rSyls = Array.isArray(ra.syllables) ? ra.syllables : [];
      var peeled = false;
      var resumed = false;
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var card = el('div', { class: 'mp-rescue', 'data-morph-rescue': '', role: 'region', 'aria-label': 'Syllable and Morpheme Rescue Card' });
      card.appendChild(el('div', { class: 'mp-head-row' }, [
        el('span', { class: 'mp-rescue-badge', text: 'Bridge Step-Down Rescue \u00b7 Syllable & Morpheme Reset' }),
      ]));
      card.appendChild(el('p', { class: 'mp-sub', text: 'Let us reset with one Zone 1 Bridge anchor word before moving on:' }));
      card.appendChild(el('div', { class: 'mp-word-hero' }, [
        el('span', { class: 'mp-sub', text: 'Bridge anchor:' }),
        el('span', { class: 'mp-rescue-word', 'data-morph-rescue-word': '', text: String(ra.word || 'protest') }),
      ]));
      var revealBox = el('div', { 'data-morph-rescue-reveal': '', hidden: true });
      var statusEl = el('p', { class: 'mp-rescue-status', role: 'status', 'aria-live': 'polite', text: '' });
      var resumeBtn = el('button', {
        type: 'button',
        class: 'mp-rescue-btn',
        'data-morph-rescue-resume': '',
        disabled: true,
        text: 'Resume practice',
        on: {
          click: function () {
            if (!peeled || resumed) return;
            resumed = true;
            if (sc) sc.morphMissStreak = 0;
            peelBtn.disabled = true;
            resumeBtn.disabled = true;
            card.setAttribute('data-rescue-done', 'true');
            statusEl.textContent = 'Bridge anchor reset complete. Continue to the next word.';
            if (typeof ctx.announce === 'function') ctx.announce(statusEl.textContent);
          },
        },
      });
      var peelBtn = el('button', {
        type: 'button',
        class: 'mp-rescue-btn primary',
        'data-morph-rescue-peel': '',
        text: 'Peel Bridge Word',
        on: {
          click: function () {
            if (resumed) return;
            peeled = true;
            revealBox.textContent = '';
            revealBox.hidden = false;
            if (rSyls.length) revealBox.appendChild(el('p', { class: 'mp-rescue-syl', text: 'Syllables: ' + rSyls.join(' \u00b7 ') }));
            if (rParts.length) {
              var ch = el('div', { class: 'mp-chips' });
              rParts.forEach(function (p) {
                var role = String(p.role || 'root').toLowerCase();
                var cls = role === 'prefix' ? 'mp-chip-prefix' : role === 'suffix' ? 'mp-chip-suffix' : role === 'syllable' ? 'mp-chip-syllable' : 'mp-chip-root';
                ch.appendChild(el('div', { class: 'mp-chip ' + cls }, [
                  el('span', { class: 'mp-chip-role', text: role }),
                  el('span', { class: 'mp-chip-text', text: p.text }),
                  el('span', { class: 'mp-chip-mean', text: p.meaning || '' }),
                ]));
              });
              revealBox.appendChild(ch);
            }
            if (ra.ruleTip) revealBox.appendChild(el('p', { class: 'mp-rule-body', text: ra.ruleTip }));
            peelBtn.className = 'mp-rescue-btn';
            resumeBtn.disabled = false;
            resumeBtn.className = 'mp-rescue-btn primary';
          },
        },
      });
      card.appendChild(revealBox);
      card.appendChild(el('div', { class: 'mp-actions' }, [peelBtn, resumeBtn]));
      card.appendChild(statusEl);
      rescueSlot.appendChild(card);
    }
    function recordMorphStreak(wasCorrect) {
      if (!stepDownOn) return;
      var sc = ctx.sessionCache && typeof ctx.sessionCache === 'object' ? ctx.sessionCache : null;
      if (!sc) return;
      if (wasCorrect) { sc.morphMissStreak = 0; return; }
      sc.morphMissStreak = (Number(sc.morphMissStreak) || 0) + 1;
      if (sc.morphMissStreak >= 2 && sc.morphMissStreak % 2 === 0) showMorphRescue(sc);
    }

    function lockAll() {
      tileBtns.forEach(function (b) { b.disabled = true; });
      clearBtn.disabled = true;
      checkBtn.disabled = true;
    }

    wrap.appendChild(el('div', { class: 'mp-actions' }, [checkBtn, clearBtn]));
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () { locked = true; lockAll(); if (!isCheck) showRule(true); },
    };
  }

  function prepareMorphBuildCheck(raw) {
    var target = String(raw && (raw.target || raw.answer || raw.word) || '').trim().toLowerCase();
    var tiles = Array.isArray(raw && raw.tiles) ? raw.tiles.map(function (t) { return { text: String(t.text || '') }; }) : [];
    if (!target || tiles.length < 2) return { missing: ['target', 'tiles'] };
    return {
      item: {
        word: target,
        patternLabel: raw.patternLabel || '',
        prompt: raw.prompt || '',
        meaning: raw.meaning || '',
        sentenceBlank: raw.sentenceBlank || '',
        tiles: tiles,
        answer: target,
      },
    };
  }

  function scoreMorphBuild(response, answer) {
    return String(response || '').trim().toLowerCase() === String(answer || '').trim().toLowerCase();
  }

  // ---------------------------------------------------------------------------
  // Adapter 4: morph_syllable_sort (Division Pattern / Prefix Family Sort)
  // ---------------------------------------------------------------------------
  function renderMorphSort(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var buckets = Array.isArray(item.buckets) ? item.buckets : [];
    var cards = Array.isArray(item.cards) ? item.cards : [];
    var picks = Object.create(null);
    var rows = [];
    var locked = false;

    var wrap = el('div', { class: 'mp-wrap', 'data-morph-sort': '' });
    wrap.appendChild(el('div', { class: 'mp-head-row' }, [
      el('span', { class: 'mp-badge', text: item.patternLabel || 'Pattern Sort' }),
    ]));
    wrap.appendChild(el('p', {
      class: 'mp-prompt',
      text: item.prompt || 'Assign each multisyllabic word to its matching pattern group.',
    }));

    var grid = el('div', { class: 'mp-sort-grid' });
    cards.forEach(function (card, idx) {
      var selId = 'mp-sort-' + idx + '-' + String(card.word || idx).replace(/[^a-z0-9]/gi, '');
      var selectEl = el('select', {
        class: 'mp-sort-select',
        id: selId,
        'data-morph-sort-word': String(card.word || ''),
        'aria-label': 'Group for ' + card.word,
        on: {
          change: function () {
            picks[card.word] = selectEl.value;
          },
        },
      });
      selectEl.appendChild(el('option', { value: '', text: 'Choose a group…' }));
      buckets.forEach(function (b) {
        selectEl.appendChild(el('option', { value: b.id, text: b.label }));
      });
      var row = el('div', { class: 'mp-sort-row' }, [
        el('label', { for: selId, class: 'mp-sort-word', text: card.word }),
        selectEl,
      ]);
      rows.push({ card: card, row: row, select: selectEl });
      grid.appendChild(row);
    });
    wrap.appendChild(grid);

    var scaffoldSlot = el('div', { 'data-mp-scaffold': '', hidden: true });
    wrap.appendChild(scaffoldSlot);

    function showRule(full) {
      scaffoldSlot.textContent = '';
      scaffoldSlot.hidden = false;
      var box = el('div', { class: 'mp-rule-card', role: 'status' });
      box.appendChild(el('p', { class: 'mp-rule-title', text: full ? 'Pattern Key & Rule' : 'Pattern Cue (Check Highlighted Words)' }));
      if (item.patternRule) box.appendChild(el('p', { class: 'mp-rule-body', text: item.patternRule }));
      if (full) {
        var bucketName = Object.create(null);
        buckets.forEach(function (b) { bucketName[b.id] = b.label; });
        var keyLine = cards.map(function (c) { return c.word + ' \u2192 ' + (bucketName[c.bucket] || c.bucket); }).join(' | ');
        box.appendChild(el('p', { class: 'mp-rule-body', text: keyLine }));
      }
      scaffoldSlot.appendChild(box);
    }

    var noteEl = el('p', { class: 'mp-sub', role: 'status', text: '' });
    var checkBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-morph-submit': '',
      text: isCheck ? 'Record groups' : 'Check groups',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          var missing = cards.filter(function (c) { return !picks[c.word]; });
          if (missing.length) {
            noteEl.textContent = 'Choose a group for every word first (' + missing.length + ' remaining).';
            return;
          }
          noteEl.textContent = '';
          var canonical = cards.map(function (c) { return c.word + '=' + (picks[c.word] || ''); }).join(';');
          if (isCheck) {
            locked = true;
            lockAll();
            ctx.answer(canonical);
            return;
          }
          var allRight = cards.every(function (c) { return picks[c.word] === c.bucket; });
          var outcome = ctx.answer(canonical, allRight, {
            correctText: 'All ' + cards.length + ' words sorted into the right pattern groups!',
            retryText: 'Some words need another look. Review the pattern rule and adjust the highlighted rows.',
            missedText: 'Check the pattern key below to see how each word is grouped.',
          });
          if (outcome === 'correct') {
            locked = true;
            lockAll();
            rows.forEach(function (r) { r.row.className = 'mp-sort-row is-right'; });
            showRule(true);
            recordMorphStreak(true);
          } else if (outcome === 'retry') {
            ctx.support('hint');
            rows.forEach(function (r) {
              var ok = picks[r.card.word] === r.card.bucket;
              r.row.className = 'mp-sort-row ' + (ok ? 'is-right' : 'is-wrong');
            });
            showRule(false);
          } else if (outcome === 'missed') {
            locked = true;
            lockAll();
            ctx.support('rule_card_used');
            rows.forEach(function (r) {
              var ok = picks[r.card.word] === r.card.bucket;
              r.row.className = 'mp-sort-row ' + (ok ? 'is-right' : 'is-wrong');
            });
            showRule(true);
            recordMorphStreak(false);
          }
        },
      },
    });

    var rescueSlot = el('div', { 'data-mp-rescue-slot': '', hidden: true });
    var stepDownOn = !isCheck && item.adaptiveStepDown !== false;
    function showMorphRescue(sc) {
      if (!stepDownOn) return;
      if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      var ra = item.rescueAnchor && typeof item.rescueAnchor === 'object' ? item.rescueAnchor : {
        word: 'obtain',
        syllables: ['ob', 'tain'],
        parts: [{ text: 'ob', role: 'prefix', meaning: 'toward' }, { text: 'tain', role: 'root', meaning: 'hold / get' }],
        ruleTip: 'Split after prefix ob- (ob-tain). Keep the ai vowel team intact in root -tain.',
      };
      var rParts = Array.isArray(ra.parts) ? ra.parts : [];
      var rSyls = Array.isArray(ra.syllables) ? ra.syllables : [];
      var peeled = false;
      var resumed = false;
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var card = el('div', { class: 'mp-rescue', 'data-morph-rescue': '', role: 'region', 'aria-label': 'Syllable and Morpheme Rescue Card' });
      card.appendChild(el('div', { class: 'mp-head-row' }, [
        el('span', { class: 'mp-rescue-badge', text: 'Bridge Step-Down Rescue \u00b7 Syllable & Morpheme Reset' }),
      ]));
      card.appendChild(el('p', { class: 'mp-sub', text: 'Let us reset with one Zone 1 Bridge anchor word before moving on:' }));
      card.appendChild(el('div', { class: 'mp-word-hero' }, [
        el('span', { class: 'mp-sub', text: 'Bridge anchor:' }),
        el('span', { class: 'mp-rescue-word', 'data-morph-rescue-word': '', text: String(ra.word || 'obtain') }),
      ]));
      var revealBox = el('div', { 'data-morph-rescue-reveal': '', hidden: true });
      var statusEl = el('p', { class: 'mp-rescue-status', role: 'status', 'aria-live': 'polite', text: '' });
      var resumeBtn = el('button', {
        type: 'button',
        class: 'mp-rescue-btn',
        'data-morph-rescue-resume': '',
        disabled: true,
        text: 'Resume practice',
        on: {
          click: function () {
            if (!peeled || resumed) return;
            resumed = true;
            if (sc) sc.morphMissStreak = 0;
            peelBtn.disabled = true;
            resumeBtn.disabled = true;
            card.setAttribute('data-rescue-done', 'true');
            statusEl.textContent = 'Bridge anchor reset complete. Continue to the next word.';
            if (typeof ctx.announce === 'function') ctx.announce(statusEl.textContent);
          },
        },
      });
      var peelBtn = el('button', {
        type: 'button',
        class: 'mp-rescue-btn primary',
        'data-morph-rescue-peel': '',
        text: 'Peel Bridge Word',
        on: {
          click: function () {
            if (resumed) return;
            peeled = true;
            revealBox.textContent = '';
            revealBox.hidden = false;
            if (rSyls.length) revealBox.appendChild(el('p', { class: 'mp-rescue-syl', text: 'Syllables: ' + rSyls.join(' \u00b7 ') }));
            if (rParts.length) {
              var ch = el('div', { class: 'mp-chips' });
              rParts.forEach(function (p) {
                var role = String(p.role || 'root').toLowerCase();
                var cls = role === 'prefix' ? 'mp-chip-prefix' : role === 'suffix' ? 'mp-chip-suffix' : role === 'syllable' ? 'mp-chip-syllable' : 'mp-chip-root';
                ch.appendChild(el('div', { class: 'mp-chip ' + cls }, [
                  el('span', { class: 'mp-chip-role', text: role }),
                  el('span', { class: 'mp-chip-text', text: p.text }),
                  el('span', { class: 'mp-chip-mean', text: p.meaning || '' }),
                ]));
              });
              revealBox.appendChild(ch);
            }
            if (ra.ruleTip) revealBox.appendChild(el('p', { class: 'mp-rule-body', text: ra.ruleTip }));
            peelBtn.className = 'mp-rescue-btn';
            resumeBtn.disabled = false;
            resumeBtn.className = 'mp-rescue-btn primary';
          },
        },
      });
      card.appendChild(revealBox);
      card.appendChild(el('div', { class: 'mp-actions' }, [peelBtn, resumeBtn]));
      card.appendChild(statusEl);
      rescueSlot.appendChild(card);
    }
    function recordMorphStreak(wasCorrect) {
      if (!stepDownOn) return;
      var sc = ctx.sessionCache && typeof ctx.sessionCache === 'object' ? ctx.sessionCache : null;
      if (!sc) return;
      if (wasCorrect) { sc.morphMissStreak = 0; return; }
      sc.morphMissStreak = (Number(sc.morphMissStreak) || 0) + 1;
      if (sc.morphMissStreak >= 2 && sc.morphMissStreak % 2 === 0) showMorphRescue(sc);
    }

    function lockAll() {
      rows.forEach(function (r) { r.select.disabled = true; });
      checkBtn.disabled = true;
    }

    wrap.appendChild(noteEl);
    wrap.appendChild(el('div', { class: 'mp-actions' }, [checkBtn]));
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () { locked = true; lockAll(); if (!isCheck) showRule(true); },
    };
  }

  function prepareMorphSortCheck(raw) {
    var buckets = Array.isArray(raw && raw.buckets) ? raw.buckets.slice(0, 4) : [];
    var cards = Array.isArray(raw && raw.cards) ? raw.cards : [];
    if (buckets.length < 2 || cards.length < 2) return { missing: ['buckets', 'cards'] };
    var canonical = cards.map(function (c) { return String(c.word || '') + '=' + String(c.bucket || ''); }).join(';');
    return {
      item: {
        word: raw.word || 'Pattern Sort',
        patternLabel: raw.patternLabel || '',
        prompt: raw.prompt || '',
        buckets: buckets.map(function (b) { return { id: b.id, label: b.label }; }),
        cards: cards.map(function (c) { return { word: c.word }; }),
        answer: canonical,
      },
    };
  }

  function scoreMorphSort(response, answer) {
    return String(response || '').trim().toLowerCase() === String(answer || '').trim().toLowerCase();
  }

  var ADAPTERS = {
    morph_model: {
      title: 'Rule & Worked Model',
      labels: { morph_model_title: 'Rule & Worked Model' },
      render: renderMorphModel,
      prepare: prepareMorphModelCheck,
      score: scoreMorphModel,
    },
    morph_peel: {
      title: 'Peel & Divide Words',
      labels: { morph_peel_title: 'Peel & Divide Words' },
      render: renderMorphPeel,
      prepare: prepareMorphPeelCheck,
      score: scoreMorphPeel,
    },
    morph_meaning: {
      title: 'Root-to-Meaning Deduction',
      labels: { morph_meaning_title: 'Root-to-Meaning Deduction' },
      render: renderMorphMeaning,
      prepare: prepareMorphMeaningCheck,
      score: scoreMorphMeaning,
    },
    morph_build: {
      title: 'Build Academic Words',
      labels: { morph_build_title: 'Build Academic Words' },
      render: renderMorphBuild,
      prepare: prepareMorphBuildCheck,
      score: scoreMorphBuild,
    },
    morph_syllable_sort: {
      title: 'Pattern & Affix Sort',
      labels: { morph_syllable_sort_title: 'Pattern & Affix Sort' },
      render: renderMorphSort,
      prepare: prepareMorphSortCheck,
      score: scoreMorphSort,
    },
  };

  // ---------------------------------------------------------------------------
  // Lesson & HTML Compilation
  // ---------------------------------------------------------------------------
  function blankWordInSentence(sentence, word) {
    var s = String(sentence || '');
    var w = String(word || '');
    if (!s || !w) return '';
    var re = new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
    return re.test(s) ? s.replace(re, '________') : s;
  }

  function cloneParts(arr) {
    return Array.isArray(arr)
      ? arr.map(function (p) { return { text: p.text, role: p.role, meaning: p.meaning }; })
      : [];
  }

  function cloneBuckets(arr) {
    return Array.isArray(arr)
      ? arr.map(function (b) { return { id: b.id, label: b.label }; })
      : [];
  }

  function buildMeaningEntry(w, bank, audioMap, idPrefix) {
    var rawChoices = [w.meaning].concat((w.distractors || []).slice(0, 3));
    var choices = seededShuffle(rawChoices, 'morph-ch|' + w.word + '|' + idPrefix);
    var audioKey = audioMap && audioMap[w.word] ? ('w_' + w.word) : '';
    var item = {
      id: idPrefix + '-' + w.word,
      word: w.word,
      patternLabel: w.pattern || 'Root-to-Meaning',
      sentence: w.sentence,
      parts: cloneParts(w.parts),
      ruleTip: w.ruleTip,
      choices: choices,
      target: w.meaning,
      wordAudio: audioKey,
    };
    if (w.transferWord && bank) {
      var tw = bank.getWord(w.transferWord);
      if (tw && tw.word !== w.word) {
        item.transferItem = {
          word: tw.word,
          patternLabel: tw.pattern || 'Transfer Check',
          sentence: tw.sentence,
          parts: cloneParts(tw.parts),
          ruleTip: tw.ruleTip,
          choices: seededShuffle([tw.meaning].concat((tw.distractors || []).slice(0, 3)), 'morph-tr|' + tw.word),
          target: tw.meaning,
          wordAudio: audioMap && audioMap[tw.word] ? ('w_' + tw.word) : '',
        };
      }
    }
    return item;
  }

  function collectDistractorTiles(wordRec, pool, seed) {
    var used = Object.create(null);
    wordRec.parts.forEach(function (p) { used[p.text] = true; });
    var cands = [];
    pool.forEach(function (other) {
      if (!other || other.word === wordRec.word) return;
      (other.parts || []).forEach(function (p) {
        if (!used[p.text] && p.text.length >= 2) {
          used[p.text] = true;
          cands.push({ text: p.text, role: p.role, meaning: p.meaning });
        }
      });
    });
    return seededShuffle(cands, seed).slice(0, 3);
  }

  function resolveWords(options, bank) {
    var opts = options && typeof options === 'object' ? options : {};
    if (Array.isArray(opts.words) && opts.words.length) {
      return {
        set: opts.set || null,
        words: opts.words.slice(0, 24),
      };
    }
    if (typeof opts.customText === 'string' && opts.customText.trim() && bank) {
      var parsed = bank.parseCustomLines(opts.customText);
      if (parsed.length) return { set: null, words: parsed };
    }
    if (bank) {
      var set = opts.setId ? bank.getSet(opts.setId) : bank.WORD_SETS[0];
      if (!set) set = bank.WORD_SETS[0];
      var limit = Number(opts.wordCount) > 0 ? Math.min(set.words.length, Math.max(4, Math.floor(Number(opts.wordCount)))) : Math.min(8, set.words.length);
      return { set: set, words: set.words.slice(0, limit) };
    }
    throw new Error('Morphology bank is required.');
  }

  function buildLesson(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var bank = getBank(opts);
    var resolved = resolveWords(opts, bank);
    var set = resolved.set;
    var words = resolved.words;
    if (!words.length) throw new Error('At least one morphology word is required.');

    var isCheck = opts.mode === 'probe' || opts.mode === 'check';
    var activities = Array.isArray(opts.activities) && opts.activities.length
      ? opts.activities.filter(function (a) { return ACTIVITY_IDS.indexOf(a) >= 0; })
      : ['morph_peel', 'morph_meaning', 'morph_build', 'morph_syllable_sort'];
    if (!activities.length) activities = ['morph_peel', 'morph_meaning'];

    var audioMap = opts.audioClips && typeof opts.audioClips === 'object' ? opts.audioClips : {};
    var embeddedAudio = {};
    Object.keys(audioMap).forEach(function (w) {
      var uri = audioMap[w];
      if (typeof uri === 'string' && /^data:audio\/[a-z0-9.+-]+;base64,/i.test(uri)) {
        embeddedAudio['w_' + w] = uri;
      }
    });

    var blocks = [];
    var pool = bank ? bank.allWords() : words;
    var splitKind = (set && set.zone === 'bridge') ? 'syllables' : 'morphemes';
    var wantStepDown = !isCheck && opts.adaptiveStepDown !== false;
    var bridgeAnchors = pool.filter(function (bw) {
      return bw && bw.zone === 'bridge' && Array.isArray(bw.parts) && bw.parts.some(function (p) { return p.role === 'prefix' || p.role === 'root'; });
    });
    if (!bridgeAnchors.length) {
      bridgeAnchors = [{
        word: 'submit',
        syllables: ['sub', 'mit'],
        parts: [{ text: 'sub', role: 'prefix', meaning: 'under / below' }, { text: 'mit', role: 'root', meaning: 'send' }],
        ruleTip: 'Split VCCV between b and m (sub-mit): prefix sub- (under) + root mit (send).',
      }];
    }
    var rescueCursor = 0;
    function attachMorphRescue(itObj) {
      if (!wantStepDown) {
        itObj.adaptiveStepDown = false;
        return itObj;
      }
      var bw = bridgeAnchors[rescueCursor % bridgeAnchors.length];
      rescueCursor += 1;
      itObj.adaptiveStepDown = true;
      itObj.rescueAnchor = {
        word: bw.word,
        syllables: Array.isArray(bw.syllables) ? bw.syllables.slice() : [],
        parts: cloneParts(bw.parts),
        ruleTip: bw.ruleTip || '',
      };
      return itObj;
    }
    var wantModel = !isCheck && (
      opts.includeModel === true ||
      (opts.includeModel !== false && !Array.isArray(opts.activities)) ||
      (Array.isArray(opts.activities) && opts.activities.indexOf('morph_model') >= 0)
    );

    if (wantModel && words.length) {
      var modelWord = words[0];
      blocks.push({
        activity: 'morph_model',
        title: 'Rule & Worked Model',
        items: [{
          id: 'mp-model-1-' + modelWord.word,
          word: modelWord.word,
          practice: true,
          splitKind: splitKind,
          skillLabel: (set && set.skillLabel) || modelWord.pattern || (splitKind === 'syllables' ? 'Syllable Division' : 'Word Parts'),
          patternRule: (set && set.patternRule) || modelWord.ruleTip || 'Break longer academic words into word parts (prefix, root, suffix) or syllables to unlock pronunciation and meaning.',
          parts: cloneParts(modelWord.parts),
          syllables: Array.isArray(modelWord.syllables) ? modelWord.syllables.slice() : [],
          meaning: modelWord.meaning || '',
          sentence: modelWord.sentence || '',
          ruleTip: modelWord.ruleTip || '',
          wordAudio: embeddedAudio['w_' + modelWord.word] ? ('w_' + modelWord.word) : '',
        }],
      });
    }

    if (activities.indexOf('morph_peel') >= 0) {
      var peelWords = words.slice(0, Math.min(isCheck ? 4 : 5, words.length));
      blocks.push({
        activity: 'morph_peel',
        title: splitKind === 'syllables' ? 'Divide Multisyllabic Words' : 'Peel Word Parts',
        items: peelWords.map(function (w, i) {
          var expectedStr = splitKind === 'syllables' ? w.syllables.join('-') : w.parts.map(function (p) { return p.text; }).join('-');
          var altStr = splitKind === 'syllables' ? w.parts.map(function (p) { return p.text; }).join('-') : w.syllables.join('-');
          return attachMorphRescue({
            id: 'mp-peel-' + (i + 1) + '-' + w.word,
            word: w.word,
            splitKind: splitKind,
            patternLabel: w.pattern || (splitKind === 'syllables' ? 'Syllable Division' : 'Morpheme Peeling'),
            parts: cloneParts(w.parts),
            partCount: expectedStr.split('-').length,
            target: expectedStr,
            altTarget: altStr !== expectedStr ? altStr : '',
            ruleTip: w.ruleTip,
            wordAudio: embeddedAudio['w_' + w.word] ? ('w_' + w.word) : '',
          });
        }),
      });
    }

    if (activities.indexOf('morph_meaning') >= 0) {
      var meanWords = words.slice(0, Math.min(isCheck ? 6 : 6, words.length));
      var meanItems = meanWords.map(function (w, i) {
        return attachMorphRescue(buildMeaningEntry(w, bank, audioMap, 'mp-mean-' + (i + 1)));
      });
      // Add delayed Transfer Recheck slot at the end in Practice mode (rechecks any missed word's sibling or a stretch word).
      if (!isCheck && opts.includeTransferRecheck !== false) {
        var transferFallback = words[meanWords.length % words.length];
        if (transferFallback && transferFallback.transferWord && bank && bank.getWord(transferFallback.transferWord)) {
          transferFallback = bank.getWord(transferFallback.transferWord);
        }
        if (transferFallback) {
          var trSlot = attachMorphRescue(buildMeaningEntry(transferFallback, bank, audioMap, 'mp-transfer'));
          trSlot.isTransferSlot = true;
          delete trSlot.transferItem;
          meanItems.push(trSlot);
        }
      }
      blocks.push({
        activity: 'morph_meaning',
        title: 'Root-to-Meaning Deduction',
        items: meanItems,
      });
    }

    if (activities.indexOf('morph_build') >= 0) {
      var buildWords = words.filter(function (w) { return Array.isArray(w.parts) && w.parts.length >= 2; }).slice(0, Math.min(4, words.length));
      if (buildWords.length) {
        blocks.push({
          activity: 'morph_build',
          title: 'Build Academic Words',
          items: buildWords.map(function (w, i) {
            var realTiles = w.parts.map(function (p) { return { text: p.text, role: p.role, meaning: p.meaning }; });
            var distractors = collectDistractorTiles(w, pool, 'mp-tile|' + w.word);
            return attachMorphRescue({
              id: 'mp-build-' + (i + 1) + '-' + w.word,
              word: w.word,
              patternLabel: w.pattern || 'Build the Word',
              meaning: w.meaning,
              sentenceBlank: blankWordInSentence(w.sentence, w.word),
              parts: cloneParts(w.parts),
              tiles: seededShuffle(realTiles.concat(distractors), 'mp-tray|' + w.word),
              target: w.word,
              ruleTip: w.ruleTip,
            });
          }),
        });
      }
    }

    if (activities.indexOf('morph_syllable_sort') >= 0) {
      var buckets = (set && Array.isArray(set.sortBuckets) && set.sortBuckets.length >= 2)
        ? set.sortBuckets
        : [{ id: 'pair', label: '2 Word Parts' }, { id: 'multi', label: '3+ Word Parts' }];
      var sortCards = [];
      buckets.forEach(function (b) {
        var matched = words.filter(function (w) { return w.sortBucket === b.id; }).slice(0, 3);
        matched.forEach(function (w) { sortCards.push({ word: w.word, bucket: b.id }); });
      });
      if (sortCards.length >= 4) {
        blocks.push({
          activity: 'morph_syllable_sort',
          title: 'Pattern & Affix Sort',
          items: [attachMorphRescue({
            id: 'mp-sort-1',
            word: (set && set.skillLabel) || 'Pattern Sort',
            patternLabel: (set && set.skillLabel) || 'Pattern Sort',
            patternRule: (set && set.patternRule) || 'Group each word by its shared syllable or affix pattern.',
            prompt: 'Match each multisyllabic word to its pattern group.',
            buckets: cloneBuckets(buckets),
            cards: seededShuffle(sortCards, 'mp-sort|' + (set ? set.id : 'custom')).map(function (c) { return { word: c.word, bucket: c.bucket }; }),
          })],
        });
      }
    }

    var title = str(opts.title, 80) || ((set && set.title) ? (set.title + (isCheck ? ' Check' : ' Practice')) : (isCheck ? 'Morphology Check' : 'Morphology Practice'));
    var lessonId = 'morphology-' + slug((set && set.id) || title, 36);
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      lessonId: lessonId,
      revision: 1,
      title: title,
      mode: isCheck ? 'probe' : 'practice',
      learner: str(opts.learner || opts.codeName || '', 40) || undefined,
      form: isCheck ? (str(opts.form, 40) || 'Form A') : undefined,
      measure: isCheck ? 'morphology_items' : undefined,
      timeLimitS: isCheck && Number(opts.timeLimitMin) > 0 ? Math.round(Number(opts.timeLimitMin) * 60) : undefined,
      audio: Object.keys(embeddedAudio).length ? embeddedAudio : undefined,
      blocks: blocks,
      meta: {
        kind: 'morphology',
        version: VERSION,
        setId: set ? set.id : 'custom',
        zone: set ? set.zone : 'builder',
        semester: set ? (set.semester || 1) : 1,
        activities: activities,
        includeModel: wantModel,
        adaptiveStepDown: wantStepDown,
        wordList: words.map(function (w) { return w.word; }),
        customText: typeof opts.customText === 'string' ? opts.customText.slice(0, 3000) : '',
      },
    };
    if (!lesson.learner) delete lesson.learner;
    if (!lesson.form) delete lesson.form;
    if (!lesson.measure) delete lesson.measure;
    if (!lesson.timeLimitS) delete lesson.timeLimitS;
    if (!lesson.audio) delete lesson.audio;
    if (isCheck) {
      lesson.check = {
        measure: 'morphology_items',
        unit: 'items_correct',
        skillLabel: (set && set.skillLabel) || 'Word Study & Morphology',
      };
    }
    return lesson;
  }

  function buildHtml(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = getLoader(opts);
    if (!loader || typeof loader.buildHtml !== 'function') {
      throw new Error('AlloWordSoundsTakeHome.buildHtml is required.');
    }
    var isProbeOpt = opts.mode === 'probe' || opts.mode === 'check';
    var lessonOpts = (!opts.lesson && !isProbeOpt && opts.includeModel !== false)
      ? Object.assign({}, opts, { includeModel: true })
      : opts;
    var lesson = opts.lesson || buildLesson(lessonOpts);
    var readAloud = opts.readAloud !== false;
    var isProbe = lesson.mode === 'probe';
    var buildOpts = {
      extraAdapters: isProbe ? undefined : ADAPTERS,
      adapters: isProbe ? ADAPTERS : undefined,
      core: isProbe ? { soundAnswerMatches: function () { return false; } } : undefined,
      extraCss: EXTRA_CSS,
      readAloud: readAloud,
      teacherCode: opts.teacherCode || '',
      homeLanguages: opts.homeLanguages,
      bilingualGlossary: opts.bilingualGlossary,
      stationMode: !!opts.stationMode,
      qrPublicKey: opts.qrPublicKey || '',
      adaptiveScaffold: opts.adaptiveScaffold !== false && !isProbe,
      builderMeta: lesson.meta,
      credits: [
        'AlloFlow Packets Multisyllabic Words & Morphology (Zero AI at runtime)',
        lesson.audio ? 'Machine-made recordings: Kokoro-82M text-to-speech (voice af_heart), reused from word_audio_shards' : null,
      ].filter(Boolean),
    };
    var html = loader.buildHtml(lesson, buildOpts);
    if (readAloud) html = withSpeechManifest(html);
    var fname = slug(lesson.title, 44) + (lesson.learner ? '__' + slug(lesson.learner, 24) : '') + '.html';
    return {
      html: html,
      lesson: lesson,
      fileName: fname,
      itemCount: lesson.blocks.reduce(function (sum, b) { return sum + (b.items ? b.items.length : 0); }, 0),
    };
  }

  function reopenFromHtml(html, verifyCore) {
    var verify = verifyCore || (root && root.AlloPacketVerify) || (typeof globalThis !== 'undefined' && globalThis.AlloPacketVerify) || (typeof require === 'function' ? (function () { try { return require('./packets_verify_core.js'); } catch (_) { return null; } })() : null);
    if (verify && typeof verify.readParts === 'function') {
      var parts = verify.readParts(html);
      if (parts && parts.ok && parts.lesson) {
        var lesson = parts.lesson;
        var manifest = parts.manifest || {};
        var blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
        var meta = lesson.meta || {};
        var hasMorph = meta.kind === 'morphology' || blocks.some(function (b) { return b && ACTIVITY_IDS.indexOf(b.activity) >= 0; });
        if (!hasMorph) return null;
        return {
          title: str(lesson.title || manifest.title, 80),
          mode: lesson.mode === 'probe' || (manifest.packet && manifest.packet.mode === 'check') ? 'probe' : 'practice',
          setId: str(meta.setId || '', 60),
          activities: Array.isArray(meta.activities) && meta.activities.length ? meta.activities.slice() : blocks.map(function (b) { return b.activity; }),
          customText: typeof meta.customText === 'string' ? meta.customText : '',
          wordList: Array.isArray(meta.wordList) ? meta.wordList.slice() : [],
          form: str(lesson.form || 'Form A', 40),
        };
      }
    }
    return null;
  }

  function buildDocxModel(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var bank = getBank(opts);
    var resolved = resolveWords(opts, bank);
    var set = resolved.set;
    var words = resolved.words;
    var title = str(opts.title, 80) || ((set && set.title) ? set.title : 'Multisyllabic Words & Morphology Practice');
    var sections = [
      {
        heading: '1. Peel & Divide Each Word',
        directions: 'Draw a slash (/) between each word part or syllable, then note what each part means.',
        items: words.map(function (w, i) {
          return {
            prompt: (i + 1) + '. ' + w.word + '  \u2192  ________________________',
            answer: w.parts.map(function (p) { return p.text + ' (' + p.meaning + ')'; }).join(' + ') + ' | Syllables: ' + w.syllables.join('-'),
          };
        }),
      },
      {
        heading: '2. Context Meaning Check',
        directions: 'Read the sentence and write a clear definition of the bold academic word in your own words.',
        items: words.map(function (w, i) {
          return {
            prompt: (i + 1) + '. ' + w.word.toUpperCase() + ': "' + w.sentence + '"',
            answer: w.meaning + ' (' + w.ruleTip + ')',
          };
        }),
      },
    ];
    return {
      title: title,
      subtitle: (set && set.patternRule) || 'Use syllable patterns and word parts (prefix + root + suffix) to read and define longer academic words.',
      sections: sections,
      includeKey: opts.includeKey !== false,
    };
  }

  var api = {
    version: VERSION,
    ACTIVITY_IDS: ACTIVITY_IDS,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    buildLesson: buildLesson,
    buildHtml: buildHtml,
    reopenFromHtml: reopenFromHtml,
    buildDocxModel: buildDocxModel,
    fileName: function (title, learner) { return slug(title, 44) + (learner ? '__' + slug(learner, 24) : '') + '.html'; },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketMorphology = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
