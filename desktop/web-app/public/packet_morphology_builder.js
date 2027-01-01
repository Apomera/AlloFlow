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

  var VERSION = 5;
  var ACTIVITY_IDS = ['morph_peel', 'morph_meaning', 'morph_build', 'morph_context', 'morph_syllable_sort'];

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
    '.mp-peel-strip{display:flex;flex-wrap:nowrap;align-items:center;gap:2px;padding:12px 8px;border-radius:14px;border:2px solid var(--line);background:var(--card);min-width:0;max-width:100%;overflow-x:auto;scroll-padding-inline:8px}',
    '.mp-peel-strip>*{flex:none}.mp-peel-strip>:first-child{margin-inline-start:auto}.mp-peel-strip>:last-child{margin-inline-end:auto}',
    '@media(max-width:540px){.mp-peel-strip{gap:0;padding:8px 4px}.mp-peel-strip .mp-letter{min-width:1.05rem;padding:0 1px;font-size:1.22rem}.mp-peel-strip .mp-gap{min-width:26px;min-height:44px;padding:0 3px}}',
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
    '.mp-beat-bar{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}',
    '@media (max-width:520px){.mp-beat-bar{grid-template-columns:1fr}}',
    '.mp-beat{padding:6px 9px;border-radius:10px;border:1.5px solid #99f6e4;background:#ffffff;color:#115e59;font-size:.8rem;font-weight:700;line-height:1.3;transition:background-color .2s ease,border-color .2s ease}',
    '.mp-beat.is-active{border-color:#1d4ed8;background:#eff6ff;color:#1e3a8a;font-weight:800;box-shadow:0 0 0 2px rgba(29,78,216,.14)}',
    '.mp-beat.is-done{border-color:#065f46;background:#ecfdf5;color:#065f46}',
    '.mp-family{margin-top:6px;padding:10px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);display:grid;gap:8px}',
    '.mp-family-head{margin:0;font-size:.82rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}',
    '.mp-family-pills{display:flex;flex-wrap:wrap;gap:6px}',
    '.mp-family-pill{min-height:44px;padding:6px 12px;border:1.5px solid var(--accent);border-radius:999px;background:var(--card);color:var(--ink);font:inherit;font-size:.9rem;font-weight:700;cursor:pointer}',
    '.mp-family-pill[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}',
    '.mp-family-pill:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.mp-family-detail{margin:0;font-size:.9rem;line-height:1.45;color:var(--ink)}',
    '.mp-cloze-blank{display:inline-block;min-width:5.5em;padding:0 8px;margin:0 3px;border-bottom:3px solid var(--accent);font-weight:800;text-align:center;color:var(--accent)}',
    '.mp-cognate{padding:8px 10px;border-radius:10px;border:1.5px solid var(--accent);background:var(--card);font-size:.88rem;line-height:1.45;color:var(--ink)}',
    '.mp-cognate-tag{display:inline-block;margin-inline-end:6px;padding:1px 7px;border-radius:999px;background:var(--accent);color:var(--accent-ink);font-size:.74rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em}',
    '.mp-sprint-bar{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px;padding:4px 10px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);font-size:.84rem;font-weight:700;color:var(--ink)}',
    '.mp-sprint-btn{min-height:36px;padding:4px 10px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);color:var(--ink);font:inherit;font-size:.8rem;font-weight:700;cursor:pointer}',
    '.mp-rescue-check{display:grid;gap:6px;margin-top:8px;padding:8px 10px;border-radius:10px;border:1.5px dashed #0f766e;background:#ffffff}',
    '.mp-rescue-check-q{margin:0;font-size:.88rem;font-weight:700;color:#115e59}',
    '.mp-syl-types{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.mp-scoop-svg{display:block;max-width:100%;height:auto;margin:4px 0}',
    '.mp-syl-badge{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:8px;border:1.5px solid var(--line);background:var(--card);font-size:.86rem;font-weight:700;color:var(--ink)}',
    '.mp-syl-code{padding:1px 5px;border-radius:6px;border:1.5px solid var(--accent);background:var(--soft);color:var(--accent);font-size:.72rem;font-weight:800;letter-spacing:.03em}',
    '.mp-strat-btn{min-height:44px;padding:6px 12px;border:1.5px solid var(--accent);border-radius:999px;background:var(--card);color:var(--ink);font:inherit;font-size:.86rem;font-weight:700;cursor:pointer}',
    '.mp-strat-btn[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}',
    '.mp-strat-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.mp-strat-drawer{padding:10px 12px;border-radius:12px;border:1.5px dashed var(--accent);background:var(--soft);display:grid;gap:6px;font-size:.88rem;line-height:1.45;color:var(--ink)}',
    '.mp-strat-title{margin:0;font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}',
    '.mp-strat-list{margin:0;padding-inline-start:18px;display:grid;gap:3px}',
    '.mp-transfer-banner{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;border:2px solid #0f766e;background:#f0fdfa;color:#115e59;font-size:.8rem;font-weight:800}',
    '.mp-streak-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;border:1.5px solid #047857;background:#ecfdf5;color:#065f46;font-size:.8rem;font-weight:800}',
    '.mp-blend-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}',
    '.mp-join-clue{margin:0;padding:6px 10px;border-radius:8px;border:1.5px dashed var(--accent);background:var(--soft);font-size:.86rem;font-weight:700;color:var(--ink)}',
    '.mp-transfer-banner{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;border:2px solid #0f766e;background:#f0fdfa;color:#115e59;font-size:.82rem;font-weight:800}',
    '@media (prefers-reduced-motion:reduce){.mp-wrap *,.mp-model-card *,.mp-rescue *{transition:none!important;animation:none!important}}',
    '@media (forced-colors:active){.mp-gap[aria-pressed="true"],.mp-tile[aria-pressed="true"],.mp-family-pill[aria-pressed="true"]{forced-color-adjust:none;background:Highlight;color:HighlightText;border:2px solid Highlight}.mp-chip,.mp-rule-card,.mp-model-card,.mp-choice,.mp-sort-row,.mp-rescue,.mp-family{forced-color-adjust:none;border:2px solid CanvasText;background:Canvas;color:CanvasText}}',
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
      if (Array.isArray(item.syllableTypes) && item.syllableTypes.length) {
        var stRow = el('div', { class: 'mp-syl-types', 'data-syllable-types': '', 'aria-label': 'Syllables and six syllable types breakdown' });
        stRow.appendChild(el('span', { class: 'mp-sub', text: 'Syllables:' }));
        item.syllableTypes.forEach(function (st) {
          stRow.appendChild(el('span', { class: 'mp-syl-badge', title: st.rule || st.label }, [
            el('span', { text: st.text }),
            el('span', { class: 'mp-syl-code', text: st.code + ' \u00b7 ' + st.label }),
          ]));
        });
        revealSlot.appendChild(stRow);
        var svgDoc = ctx.root && ctx.root.ownerDocument;
        if (svgDoc && typeof svgDoc.createElementNS === 'function') {
          var SVG_NS = ['ht', 'tp', ':', '/', '/', 'www.', 'w3.org', '/2000/svg'].join('');
          var nSyl = item.syllableTypes.length;
          var cellW = 104;
          var totalW = Math.max(220, nSyl * cellW + 16);
          var svg = svgDoc.createElementNS(SVG_NS, 'svg');
          svg.setAttribute('class', 'mp-scoop-svg');
          svg.setAttribute('data-morph-scoop-svg', '1');
          svg.setAttribute('viewBox', '0 0 ' + totalW + ' 66');
          svg.setAttribute('width', String(totalW));
          svg.setAttribute('height', '66');
          svg.setAttribute('role', 'img');
          svg.setAttribute('focusable', 'false');
          svg.setAttribute('aria-label', 'Syllable scoop visual: ' + item.syllableTypes.map(function (st) { return st.text + ' (' + st.code + ')'; }).join(', '));
          item.syllableTypes.forEach(function (st, si) {
            var x0 = 12 + si * cellW;
            var x1 = x0 + cellW - 14;
            var xm = (x0 + x1) / 2;
            var txt = svgDoc.createElementNS(SVG_NS, 'text');
            txt.setAttribute('x', String(xm));
            txt.setAttribute('y', '22');
            txt.setAttribute('text-anchor', 'middle');
            txt.setAttribute('font-size', '16');
            txt.setAttribute('font-weight', '800');
            txt.setAttribute('fill', 'currentColor');
            txt.textContent = st.text;
            svg.appendChild(txt);
            var arc = svgDoc.createElementNS(SVG_NS, 'path');
            arc.setAttribute('d', 'M ' + x0 + ' 30 Q ' + xm + ' 46 ' + x1 + ' 30');
            arc.setAttribute('fill', 'none');
            arc.setAttribute('stroke', '#1d4ed8');
            arc.setAttribute('stroke-width', '2.5');
            arc.setAttribute('stroke-linecap', 'round');
            svg.appendChild(arc);
            var tag = svgDoc.createElementNS(SVG_NS, 'text');
            tag.setAttribute('x', String(xm));
            tag.setAttribute('y', '58');
            tag.setAttribute('text-anchor', 'middle');
            tag.setAttribute('font-size', '11');
            tag.setAttribute('font-weight', '700');
            tag.setAttribute('fill', '#1d4ed8');
            tag.textContent = st.code;
            svg.appendChild(tag);
          });
          revealSlot.appendChild(svg);
        }
      } else if (syllables.length) {
        revealSlot.appendChild(el('p', { class: 'mp-model-syllables', text: 'Syllables: ' + syllables.join(' \u00b7 ') }));
      }
      if (item.meaning) {
        revealSlot.appendChild(el('p', { class: 'mp-rule-body', text: 'Meaning: ' + item.meaning }));
      }
      if (item.ruleTip) {
        revealSlot.appendChild(el('p', { class: 'mp-rule-body', text: 'Why it works: ' + item.ruleTip }));
      }
      if (item.cognateBridge && item.cognateBridge.root) {
        var cb = item.cognateBridge;
        if (typeof ctx.support === 'function') ctx.support('cognate_bridge');
        revealSlot.appendChild(el('div', { class: 'mp-cognate', 'data-cognate-bridge': cb.root }, [
          el('span', { class: 'mp-cognate-tag', text: 'Cognate Bridge' }),
          'Root "' + cb.root + '" (' + (cb.meaning || '') + ') \u00b7 Espa\u00f1ol: ' + cb.es + ' \u00b7 Fran\u00e7ais: ' + cb.fr + (cb.pt ? (' \u00b7 Portugu\u00eas: ' + cb.pt) : ''),
        ]));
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
      var wf = item.wordFamily && typeof item.wordFamily === 'object' ? item.wordFamily : null;
      if (wf && Array.isArray(wf.members) && wf.members.length >= 2) {
        var famBox = el('div', { class: 'mp-family', 'data-morph-word-family': '' });
        var anchorLbl = wf.anchorText
          ? ('Word-Family Matrix \u00b7 ' + String(wf.anchorRole || 'root').toUpperCase() + ' "' + wf.anchorText + '"' + (wf.anchorMeaning ? (' = ' + wf.anchorMeaning) : ''))
          : 'Related Word Family';
        famBox.appendChild(el('p', { class: 'mp-family-head', text: anchorLbl }));
        var pillRow = el('div', { class: 'mp-family-pills', role: 'group', 'aria-label': 'Explore related family words' });
        var detailEl = el('p', { class: 'mp-family-detail', 'data-morph-family-detail': '', role: 'status', 'aria-live': 'polite', text: 'Tap any related word to compare its word parts and meaning.' });
        var pillBtns = [];
        wf.members.forEach(function (mem, mi) {
          var pb = el('button', {
            type: 'button',
            class: 'mp-family-pill',
            'data-family-word': String(mem.word || ''),
            'aria-pressed': mi === 0 ? 'true' : 'false',
            text: String(mem.word || ''),
            on: {
              click: function () {
                pillBtns.forEach(function (b, bi) { b.setAttribute('aria-pressed', bi === mi ? 'true' : 'false'); });
                var splitStr = Array.isArray(mem.parts) && mem.parts.length
                  ? mem.parts.map(function (p) { return p.text + (p.meaning ? (' (' + p.meaning + ')') : ''); }).join(' + ')
                  : mem.word;
                detailEl.textContent = mem.word + ': ' + splitStr + (mem.meaning ? (' \u2014 ' + mem.meaning) : '');
              },
            },
          });
          pillBtns.push(pb);
          pillRow.appendChild(pb);
        });
        var firstMem = wf.members[0];
        if (firstMem) {
          var firstSplit = Array.isArray(firstMem.parts) && firstMem.parts.length
            ? firstMem.parts.map(function (p) { return p.text + (p.meaning ? (' (' + p.meaning + ')') : ''); }).join(' + ')
            : firstMem.word;
          detailEl.textContent = firstMem.word + ': ' + firstSplit + (firstMem.meaning ? (' \u2014 ' + firstMem.meaning) : '');
        }
        famBox.appendChild(pillRow);
        famBox.appendChild(detailEl);
        revealSlot.appendChild(famBox);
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
    var transferActive = !isCheck && !!(ctx.sessionCache && ctx.sessionCache.morphTransferPending);
    var headRow = el('div', { class: 'mp-head-row' }, [
      el('span', { class: 'mp-badge', text: item.patternLabel || (splitKind === 'syllables' ? 'Syllable Division' : 'Morpheme Peeling') }),
    ]);
    if (transferActive) {
      headRow.appendChild(el('span', { class: 'mp-transfer-banner', 'data-transfer-check-badge': '', text: 'After help \u00b7 Try this item' }));
    }
    var mWinStreak = (!isCheck && ctx.sessionCache && Number(ctx.sessionCache.morphWinStreak)) || 0;
    if (mWinStreak >= 2) {
      headRow.appendChild(el('span', { class: 'mp-streak-badge', 'data-win-streak-badge': String(mWinStreak), text: '\u2726 ' + mWinStreak + ' in a row' }));
    }

    var stratDrawer = null;
    if (!isCheck) {
      var stratOpen = false;
      var hasPrefix = parts.some(function (p) { return String(p.role || '').toLowerCase() === 'prefix'; });
      var hasSuffix = parts.some(function (p) { return String(p.role || '').toLowerCase() === 'suffix'; });
      var dynTip = 'Word-Attack Tip: This word splits into ' + partCount + ' ' + (splitKind === 'syllables' ? 'syllables' : 'parts')
        + (hasPrefix && hasSuffix ? ' — peel the prefix and suffix first, then lock in the root.'
          : hasPrefix ? ' — peel the front prefix first to reveal the base word.'
          : hasSuffix ? ' — peel the ending suffix first to expose the base or root.'
          : ' — spot every vowel sound first, then divide between consonants (VC/CV) or test Open/Closed (V/CV).');
      var stratBtn = el('button', {
        type: 'button',
        class: 'mp-strat-btn',
        'data-morph-strategy-toggle': '',
        'aria-pressed': 'false',
        text: 'Syllable Strategy',
        on: {
          click: function () {
            stratOpen = !stratOpen;
            stratBtn.setAttribute('aria-pressed', stratOpen ? 'true' : 'false');
            if (stratDrawer) stratDrawer.hidden = !stratOpen;
            if (stratOpen && typeof ctx.support === 'function') ctx.support('syllable_strategy');
          },
        },
      });
      headRow.appendChild(stratBtn);
      stratDrawer = el('div', { class: 'mp-strat-drawer', 'data-morph-strategy-drawer': '', role: 'region', 'aria-label': 'Syllable division strategy guide', hidden: true }, [
        el('p', { class: 'mp-strat-title', text: '4-Step Multisyllabic Word-Attack Routine (Practice Only)' }),
        el('p', { class: 'mp-rule-body', text: dynTip }),
        el('ol', { class: 'mp-strat-list' }, [
          el('li', { text: 'Peel affixes first: box prefixes (un-, re-, contra-) and suffixes (-tion, -able, -ment).' }),
          el('li', { text: 'Keep vowel teams (ea, ou, ai) and R-controlled vowels (ar, er, or) together.' }),
          el('li', { text: 'Divide VC/CV between consonants; for VCV try V/CV (Open) first, then VC/V (Closed); count back 3 for C-le.' }),
          el('li', { text: 'Flex unstressed schwa vowels and check that the whole word makes sense.' }),
        ]),
      ]);
    }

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
    if (stratDrawer) wrap.appendChild(stratDrawer);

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
            'aria-label': 'Split between ' + word.charAt(pos - 1) + ' and ' + word.charAt(pos) + ', gap ' + pos + ' of ' + (word.length - 1),
            text: '\u00b7',
            on: {
              keydown: function (event) {
                var target = event.key === 'ArrowLeft' ? pos - 2 : event.key === 'ArrowRight' ? pos
                  : event.key === 'Home' ? 0 : event.key === 'End' ? gaps.length - 1 : null;
                if (target === null) return;
                event.preventDefault();
                event.stopPropagation();
                if (gaps[target]) gaps[target].btn.focus();
              },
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
    wrap.appendChild(preview);
    wrap.appendChild(strip);
    if (word.length > 6) wrap.appendChild(el('p', { class: 'mp-sub', text: 'For a long word, swipe along the letters or use the left and right arrow keys.' }));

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
        if (Array.isArray(item.syllableTypes) && item.syllableTypes.length && !isCheck) {
          var stRowP = el('div', { class: 'mp-syl-types', 'data-syllable-types': '', 'aria-label': 'Syllables and six syllable types breakdown' });
          stRowP.appendChild(el('span', { class: 'mp-sub', text: 'Syllables:' }));
          item.syllableTypes.forEach(function (st) {
            stRowP.appendChild(el('span', { class: 'mp-syl-badge', title: st.rule || st.label }, [
              el('span', { text: st.text }),
              el('span', { class: 'mp-syl-code', text: st.code + ' \u00b7 ' + st.label }),
            ]));
          });
          card.appendChild(stRowP);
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
            if (transferActive && ctx.sessionCache) {
              ctx.sessionCache.morphTransferPending = false;
              if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
            }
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
      var mpBeatLabels = ['1. Spot anchor word', '2. Peel word parts', '3. Guided check'];
      var mpBeatNodes = mpBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'mp-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      var setMpBeat = function (stage) {
        mpBeatNodes.forEach(function (bn, bi) {
          var n = bi + 1;
          var done = n < stage || stage >= 4;
          var active = n === stage && stage < 4;
          bn.className = 'mp-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + mpBeatLabels[bi];
        });
      };
      card.appendChild(el('ol', { class: 'mp-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step rescue walkthrough' }, mpBeatNodes));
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
            setMpBeat(4);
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
            setMpBeat(3);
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
            if (ra.guidedCheck && Array.isArray(ra.guidedCheck.choices) && ra.guidedCheck.choices.length >= 2) {
              var gc = ra.guidedCheck;
              var gcDone = false;
              var gcBox = el('div', { class: 'mp-rescue-check', 'data-morph-rescue-guided': '' });
              gcBox.appendChild(el('p', { class: 'mp-rescue-check-q', text: 'Stage 2 Guided Check (Not Scored): ' + (gc.prompt || ('Which meaning matches "' + ra.word + '"?')) }));
              var gcBtns = [];
              gc.choices.slice(0, 2).forEach(function (optTxt, oi) {
                var gb = el('button', {
                  type: 'button',
                  class: 'mp-choice',
                  'data-morph-rescue-opt': String(oi),
                  on: {
                    click: function () {
                      if (gcDone) return;
                      if (oi === (Number(gc.answerIndex) || 0)) {
                        gcDone = true;
                        gcBtns.forEach(function (btnEl, bi) { btnEl.disabled = true; if (bi === oi) btnEl.className = 'mp-choice is-right'; });
                        if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                        setMpBeat(4);
                        statusEl.textContent = 'Guided check mastered! Press Resume practice to try a fresh word.';
                        if (sc) sc.morphTransferPending = true;
                      } else {
                        gb.className = 'mp-choice is-tried';
                        gb.setAttribute('aria-disabled', 'true');
                        statusEl.textContent = 'Look at the peeled word-part chips above and try the other option.';
                      }
                    },
                  },
                }, [
                  el('span', { class: 'mp-choice-key', 'aria-hidden': 'true', text: String(oi + 1) }),
                  el('span', { text: String(optTxt) }),
                ]);
                gcBtns.push(gb);
                gcBox.appendChild(gb);
              });
              revealBox.appendChild(gcBox);
            }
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
      if (wasCorrect) { sc.morphMissStreak = 0; sc.morphWinStreak = (Number(sc.morphWinStreak) || 0) + 1; return; }
      sc.morphWinStreak = 0;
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
      if (queued && queued.word === item.word && queued.target === item.target) {
        active = Object.assign({}, item, { fromWord: queued.fromWord });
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
    var meanTransferActive = !isCheck && !!(ctx.sessionCache && ctx.sessionCache.morphTransferPending);
    var headRow = el('div', { class: 'mp-head-row' }, [
      el('span', {
        class: 'mp-badge' + ((item.isTransferSlot || isQueuedTransfer) ? ' mp-badge-transfer' : ''),
        text: isQueuedTransfer
          ? ('Word practice \u00b7 Think back to "' + (active.fromWord || 'earlier word') + '"')
          : (item.isTransferSlot ? 'Word practice \u00b7 Try another word' : (active.patternLabel || 'Root-to-Meaning Deduction')),
      }),
    ]);
    if (meanTransferActive) {
      headRow.appendChild(el('span', { class: 'mp-transfer-banner', 'data-transfer-check-badge': '', text: 'After help \u00b7 Try this item' }));
    }
    var meanWinStreak = (!isCheck && ctx.sessionCache && Number(ctx.sessionCache.morphWinStreak)) || 0;
    if (meanWinStreak >= 2) {
      headRow.appendChild(el('span', { class: 'mp-streak-badge', 'data-win-streak-badge': String(meanWinStreak), text: '\u2726 ' + meanWinStreak + ' in a row' }));
    }
    var meanAffixDrawer = null;
    if (!isCheck) {
      var mAffOpen = false;
      var mAffBtn = el('button', {
        type: 'button',
        class: 'mp-strat-btn',
        'data-morph-affix-key-btn': '',
        'aria-pressed': 'false',
        text: 'Affix Key',
        on: {
          click: function () {
            mAffOpen = !mAffOpen;
            mAffBtn.setAttribute('aria-pressed', mAffOpen ? 'true' : 'false');
            if (meanAffixDrawer) meanAffixDrawer.hidden = !mAffOpen;
            if (mAffOpen && typeof ctx.support === 'function') ctx.support('affix_key');
          },
        },
      });
      headRow.appendChild(mAffBtn);
      meanAffixDrawer = el('div', { class: 'mp-strat-drawer', 'data-morph-affix-key-drawer': '', role: 'region', 'aria-label': 'High-utility prefix and suffix quick key', hidden: true }, [
        el('p', { class: 'mp-strat-title', text: 'High-Utility Academic Affix Key (Practice Only)' }),
        el('ul', { class: 'mp-strat-list' }, [
          el('li', { text: 'Direction & Negation Prefixes: re- (again/back) \u00b7 contra- (against) \u00b7 sub- (under) \u00b7 inter- (between) \u00b7 trans- (across) \u00b7 un-/in-/dis- (not)' }),
          el('li', { text: 'Noun Suffixes: -tion/-sion (process/state) \u00b7 -ment (result) \u00b7 -ity (quality) \u00b7 -ist (person who)' }),
          el('li', { text: 'Adjective & Verb Suffixes: -able/-ible (able to be) \u00b7 -ive/-al/-ic (having the nature of) \u00b7 -ize/-ify (to make)' }),
        ]),
      ]);
      if (active.cognateBridge && active.cognateBridge.root) {
        var mCogOpen = false;
        var mCg = active.cognateBridge;
        var mCogDrawer = el('div', { class: 'mp-cognate', 'data-morph-cognate-drawer': '', 'data-cognate-bridge': mCg.root, role: 'region', 'aria-label': 'Multilingual cognate bridge', hidden: true }, [
          el('span', { class: 'mp-cognate-tag', text: 'Cognate Bridge' }),
          'Root "' + mCg.root + '" (' + (mCg.meaning || '') + ') \u00b7 Espa\u00f1ol: ' + mCg.es + ' \u00b7 Fran\u00e7ais: ' + mCg.fr + (mCg.pt ? (' \u00b7 Portugu\u00eas: ' + mCg.pt) : ''),
        ]);
        var mCogBtn = el('button', {
          type: 'button',
          class: 'mp-strat-btn',
          'data-morph-cognate-toggle': '',
          'aria-pressed': 'false',
          text: 'Cognate Bridge',
          on: {
            click: function () {
              mCogOpen = !mCogOpen;
              mCogBtn.setAttribute('aria-pressed', mCogOpen ? 'true' : 'false');
              mCogDrawer.hidden = !mCogOpen;
              if (mCogOpen && typeof ctx.support === 'function') ctx.support('cognate_bridge');
            },
          },
        });
        headRow.appendChild(mCogBtn);
        wrap._meanCogDrawer = mCogDrawer;
      }
    }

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
    if (meanAffixDrawer) wrap.appendChild(meanAffixDrawer);
    if (wrap._meanCogDrawer) wrap.appendChild(wrap._meanCogDrawer);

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
      var shortcutL = letters.charAt(idx) || '';
      var btn = el('button', {
        type: 'button',
        class: 'mp-choice',
        'data-morph-choice': String(idx),
        'aria-keyshortcuts': shortcutL ? (shortcutL + ' ' + (idx + 1)) : String(idx + 1),
        title: shortcutL ? ('Shortcut: ' + shortcutL + ' or ' + (idx + 1)) : ('Shortcut: ' + (idx + 1)),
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
              choiceIndex: idx,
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
              if (meanTransferActive && ctx.sessionCache) {
                ctx.sessionCache.morphTransferPending = false;
                if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
              }
              recordMorphStreak(true);
            } else if (outcome === 'retry') {
              ctx.support('hint');
              markTried();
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
      function markTried() {
        tried[idx] = true;
        btn.className = 'mp-choice is-tried';
        btn.setAttribute('aria-disabled', 'true');
        showMorphemeScaffold(false);
      }
      if (ctx.triedChoice && ctx.triedChoice(idx)) markTried();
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
      var mpBeatLabels = ['1. Spot anchor word', '2. Peel word parts', '3. Guided check'];
      var mpBeatNodes = mpBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'mp-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      var setMpBeat = function (stage) {
        mpBeatNodes.forEach(function (bn, bi) {
          var n = bi + 1;
          var done = n < stage || stage >= 4;
          var active = n === stage && stage < 4;
          bn.className = 'mp-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + mpBeatLabels[bi];
        });
      };
      card.appendChild(el('ol', { class: 'mp-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step rescue walkthrough' }, mpBeatNodes));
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
            setMpBeat(4);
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
            setMpBeat(3);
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
            if (ra.guidedCheck && Array.isArray(ra.guidedCheck.choices) && ra.guidedCheck.choices.length >= 2) {
              var gc = ra.guidedCheck;
              var gcDone = false;
              var gcBox = el('div', { class: 'mp-rescue-check', 'data-morph-rescue-guided': '' });
              gcBox.appendChild(el('p', { class: 'mp-rescue-check-q', text: 'Stage 2 Guided Check (Not Scored): ' + (gc.prompt || ('Which meaning matches "' + ra.word + '"?')) }));
              var gcBtns = [];
              gc.choices.slice(0, 2).forEach(function (optTxt, oi) {
                var gb = el('button', {
                  type: 'button',
                  class: 'mp-choice',
                  'data-morph-rescue-opt': String(oi),
                  on: {
                    click: function () {
                      if (gcDone) return;
                      if (oi === (Number(gc.answerIndex) || 0)) {
                        gcDone = true;
                        gcBtns.forEach(function (btnEl, bi) { btnEl.disabled = true; if (bi === oi) btnEl.className = 'mp-choice is-right'; });
                        if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                        setMpBeat(4);
                        statusEl.textContent = 'Guided check mastered! Press Resume practice to try a fresh word.';
                        if (sc) sc.morphTransferPending = true;
                      } else {
                        gb.className = 'mp-choice is-tried';
                        gb.setAttribute('aria-disabled', 'true');
                        statusEl.textContent = 'Look at the peeled word-part chips above and try the other option.';
                      }
                    },
                  },
                }, [
                  el('span', { class: 'mp-choice-key', 'aria-hidden': 'true', text: String(oi + 1) }),
                  el('span', { text: String(optTxt) }),
                ]);
                gcBtns.push(gb);
                gcBox.appendChild(gb);
              });
              revealBox.appendChild(gcBox);
            }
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
      if (wasCorrect) { sc.morphMissStreak = 0; sc.morphWinStreak = (Number(sc.morphWinStreak) || 0) + 1; return; }
      sc.morphWinStreak = 0;
      sc.morphMissStreak = (Number(sc.morphMissStreak) || 0) + 1;
      if (sc.morphMissStreak >= 2 && sc.morphMissStreak % 2 === 0) showMorphRescue(sc);
    }
    wrap.appendChild(list);
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    var kbDoc = (wrap.ownerDocument) || (typeof document !== 'undefined' ? document : null);
    function onMorphKey(e) {
      if (locked || ctx.isDone() || e.metaKey || e.altKey || e.ctrlKey || e.repeat) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var k = String(e.key || ''), low = k.toLowerCase(), pick = -1;
      if (low.length === 1 && letters.toLowerCase().indexOf(low) >= 0) pick = letters.toLowerCase().indexOf(low);
      else if (/^[1-9]$/.test(k)) pick = Number(k) - 1;
      if (pick >= 0 && pick < buttons.length && !buttons[pick].disabled && !tried[pick]) {
        e.preventDefault(); buttons[pick].focus(); buttons[pick].click(); return;
      }
      if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowLeft' || k === 'Home' || k === 'End') {
        var idx = kbDoc ? buttons.indexOf(kbDoc.activeElement) : -1;
        if (idx < 0) return;
        var step = (k === 'ArrowDown' || k === 'ArrowRight') ? 1 : -1;
        var next = k === 'Home' ? 0 : (k === 'End' ? buttons.length - 1 : ((idx + step + buttons.length) % buttons.length));
        if (buttons[next] && !buttons[next].disabled) { e.preventDefault(); buttons[next].focus(); }
      }
    }
    if (kbDoc && typeof kbDoc.addEventListener === 'function') kbDoc.addEventListener('keydown', onMorphKey);
    function cleanupMorphKey() { if (kbDoc && typeof kbDoc.removeEventListener === 'function') kbDoc.removeEventListener('keydown', onMorphKey); }

    return {
      stop: function (lock) { cleanupMorphKey(); if (lock !== false) { locked = true; buttons.forEach(function (b) { b.disabled = true; }); } },
      reveal: function () { cleanupMorphKey(); locked = true; buttons.forEach(function (b) { b.disabled = true; }); if (!isCheck) showMorphemeScaffold(true); },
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
    var building = !isCheck && ctx.readingDraft;
    var picked = building && building.value ? building.value.slice() : [];
    var tileBtns = [];
    var locked = false;

    var wrap = el('div', { class: 'mp-wrap', 'data-morph-build': '' });
    var buildTransferActive = !isCheck && !!(ctx.sessionCache && ctx.sessionCache.morphTransferPending);
    var buildHead = el('div', { class: 'mp-head-row' }, [
      el('span', { class: 'mp-badge', text: item.patternLabel || 'Build the Academic Word' }),
    ]);
    if (buildTransferActive) {
      buildHead.appendChild(el('span', { class: 'mp-transfer-banner', 'data-transfer-check-badge': '', text: 'After help \u00b7 Try this item' }));
    }
    var buildWinStreak = (!isCheck && ctx.sessionCache && Number(ctx.sessionCache.morphWinStreak)) || 0;
    if (buildWinStreak >= 2) {
      buildHead.appendChild(el('span', { class: 'mp-streak-badge', 'data-win-streak-badge': String(buildWinStreak), text: '\u2726 ' + buildWinStreak + ' in a row' }));
    }
    var buildAffixDrawer = null;
    if (!isCheck) {
      var bAffOpen = false;
      var bAffBtn = el('button', {
        type: 'button',
        class: 'mp-strat-btn',
        'data-morph-affix-key-btn': '',
        'aria-pressed': 'false',
        text: 'Affix Key',
        on: {
          click: function () {
            bAffOpen = !bAffOpen;
            bAffBtn.setAttribute('aria-pressed', bAffOpen ? 'true' : 'false');
            if (buildAffixDrawer) buildAffixDrawer.hidden = !bAffOpen;
            if (bAffOpen && typeof ctx.support === 'function') ctx.support('affix_key');
          },
        },
      });
      buildHead.appendChild(bAffBtn);
      buildAffixDrawer = el('div', { class: 'mp-strat-drawer', 'data-morph-affix-key-drawer': '', role: 'region', 'aria-label': 'Word building order and affix key', hidden: true }, [
        el('p', { class: 'mp-strat-title', text: 'Word-Building Order: [Prefix] + [Root / Base] + [Suffix] (Practice Only)' }),
        el('ul', { class: 'mp-strat-list' }, [
          el('li', { text: '1) Pick the core ROOT/BASE first (carries the main meaning).' }),
          el('li', { text: '2) Place any PREFIX in front to shift direction, negation, or time (re-, contra-, sub-, inter-, pre-).' }),
          el('li', { text: '3) Place any SUFFIX at the end to match the part of speech (-tion/-ment noun, -able/-ive adjective, -ize verb).' }),
        ]),
      ]);
    }
    wrap.appendChild(buildHead);
    if (buildAffixDrawer) wrap.appendChild(buildAffixDrawer);
    wrap.appendChild(el('p', {
      class: 'mp-prompt',
      text: item.prompt || ('Tap word parts in order to build the word that means: ' + (item.meaning || '')),
    }));
    if (item.sentenceBlank) {
      wrap.appendChild(el('p', { class: 'mp-sentence', text: item.sentenceBlank }));
    }

    var slot = el('div', { class: 'mp-slot', 'aria-live': 'polite', 'data-morph-slot': '' });
    var joinClue = !isCheck ? el('p', { class: 'mp-join-clue', 'data-morph-join-clue': '', hidden: true }) : null;
    var blendAudioBtn = !isCheck ? el('button', {
      type: 'button',
      class: 'mp-strat-btn',
      'data-morph-blend-audio': '',
      disabled: true,
      text: '\u25B6 Hear Parts \u2192 Word',
      on: {
        click: function () {
          if (!picked.length) return;
          if (typeof ctx.support === 'function') ctx.support('blend_audio');
          var pieces = picked.map(function (i) { return String(tiles[i].text || '').trim(); }).filter(Boolean);
          var joinedText = pieces.join('');
          if (typeof ctx.deviceVoice === 'function') {
            var v = ctx.deviceVoice('en-US');
            if (v && typeof v.speak === 'function') v.speak(pieces.join(', ') + '. ' + joinedText);
          }
          if (typeof ctx.announce === 'function') ctx.announce('Blending parts: ' + pieces.join(' plus ') + ' makes ' + joinedText + '.');
        },
      },
    }) : null;
    function detectSeamHint(pieceList) {
      if (!Array.isArray(pieceList) || pieceList.length < 2) return '';
      for (var si = 0; si < pieceList.length - 1; si++) {
        var a = String(pieceList[si] || '').toLowerCase();
        var b = String(pieceList[si + 1] || '').toLowerCase();
        if (!a || !b) continue;
        if (/e$/.test(a) && /^[aeiouy]/.test(b)) return 'Spelling seam tip: silent-e + vowel suffix ("' + a + '" + "' + b + '") often drops the silent e.';
        if (/[^aeiou]y$/.test(a) && !/^i/.test(b)) return 'Spelling seam tip: consonant + y ("' + a + '" + "' + b + '") often shifts y to i.';
        if (a.charAt(a.length - 1) === b.charAt(0) && /[bcdfghjklmnpqrstvwxyz]/.test(b.charAt(0))) {
          return 'Spelling seam tip: watch the doubled consonant seam ("' + a + ' | ' + b + '") — prefixes that blend with the next letter keep both letters.';
        }
      }
      return '';
    }
    function paintSlot() {
      if (building && !locked) building.set(picked.slice());
      slot.textContent = '';
      if (!picked.length) {
        slot.appendChild(el('span', { class: 'mp-sub', text: 'Tap word-part tiles below to build the word…' }));
        if (blendAudioBtn) blendAudioBtn.disabled = true;
        if (joinClue) { joinClue.hidden = true; joinClue.textContent = ''; }
        return;
      }
      var pieceTexts = picked.map(function (i) { return tiles[i].text; });
      var joined = pieceTexts.join('');
      slot.appendChild(el('span', { text: pieceTexts.join(' + ') + '  \u2192  ' + joined }));
      if (blendAudioBtn) blendAudioBtn.disabled = false;
      if (joinClue) {
        var seam = detectSeamHint(pieceTexts);
        joinClue.textContent = seam;
        joinClue.hidden = !seam;
      }
    }
    paintSlot();
    if (blendAudioBtn) {
      wrap.appendChild(el('div', { class: 'mp-blend-row' }, [slot, blendAudioBtn]));
      if (joinClue) wrap.appendChild(joinClue);
    } else {
      wrap.appendChild(slot);
    }

    var tray = el('div', { class: 'mp-tray', role: 'group', 'aria-label': 'Word part tiles' });
    tiles.forEach(function (t, idx) {
      var btn = el('button', {
        type: 'button',
        class: 'mp-tile',
        'data-morph-tile': String(t.text),
        'aria-pressed': picked.indexOf(idx) >= 0 ? 'true' : 'false',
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
            if (buildTransferActive && ctx.sessionCache) {
              ctx.sessionCache.morphTransferPending = false;
              if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
            }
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
      var mpBeatLabels = ['1. Spot anchor word', '2. Peel word parts', '3. Guided check'];
      var mpBeatNodes = mpBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'mp-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      var setMpBeat = function (stage) {
        mpBeatNodes.forEach(function (bn, bi) {
          var n = bi + 1;
          var done = n < stage || stage >= 4;
          var active = n === stage && stage < 4;
          bn.className = 'mp-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + mpBeatLabels[bi];
        });
      };
      card.appendChild(el('ol', { class: 'mp-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step rescue walkthrough' }, mpBeatNodes));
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
            setMpBeat(4);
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
            setMpBeat(3);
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
            if (ra.guidedCheck && Array.isArray(ra.guidedCheck.choices) && ra.guidedCheck.choices.length >= 2) {
              var gc = ra.guidedCheck;
              var gcDone = false;
              var gcBox = el('div', { class: 'mp-rescue-check', 'data-morph-rescue-guided': '' });
              gcBox.appendChild(el('p', { class: 'mp-rescue-check-q', text: 'Stage 2 Guided Check (Not Scored): ' + (gc.prompt || ('Which meaning matches "' + ra.word + '"?')) }));
              var gcBtns = [];
              gc.choices.slice(0, 2).forEach(function (optTxt, oi) {
                var gb = el('button', {
                  type: 'button',
                  class: 'mp-choice',
                  'data-morph-rescue-opt': String(oi),
                  on: {
                    click: function () {
                      if (gcDone) return;
                      if (oi === (Number(gc.answerIndex) || 0)) {
                        gcDone = true;
                        gcBtns.forEach(function (btnEl, bi) { btnEl.disabled = true; if (bi === oi) btnEl.className = 'mp-choice is-right'; });
                        if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                        setMpBeat(4);
                        statusEl.textContent = 'Guided check mastered! Press Resume practice to try a fresh word.';
                        if (sc) sc.morphTransferPending = true;
                      } else {
                        gb.className = 'mp-choice is-tried';
                        gb.setAttribute('aria-disabled', 'true');
                        statusEl.textContent = 'Look at the peeled word-part chips above and try the other option.';
                      }
                    },
                  },
                }, [
                  el('span', { class: 'mp-choice-key', 'aria-hidden': 'true', text: String(oi + 1) }),
                  el('span', { text: String(optTxt) }),
                ]);
                gcBtns.push(gb);
                gcBox.appendChild(gb);
              });
              revealBox.appendChild(gcBox);
            }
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
      if (wasCorrect) { sc.morphMissStreak = 0; sc.morphWinStreak = (Number(sc.morphWinStreak) || 0) + 1; return; }
      sc.morphWinStreak = 0;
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
    var sortTransferActive = !isCheck && !!(ctx.sessionCache && ctx.sessionCache.morphTransferPending);
    var sortHead = el('div', { class: 'mp-head-row' }, [
      el('span', { class: 'mp-badge', text: item.patternLabel || 'Pattern Sort' }),
    ]);
    if (sortTransferActive) {
      sortHead.appendChild(el('span', { class: 'mp-transfer-banner', 'data-transfer-check-badge': '', text: 'After help \u00b7 Try this item' }));
    }
    var sortKeyDrawer = null;
    if (!isCheck) {
      var sortKeyOpen = false;
      var sortKeyBtn = el('button', {
        type: 'button',
        class: 'mp-strat-btn',
        'data-morph-sort-key-btn': '',
        'aria-pressed': 'false',
        text: '6 Syllable Types Key',
        on: {
          click: function () {
            sortKeyOpen = !sortKeyOpen;
            sortKeyBtn.setAttribute('aria-pressed', sortKeyOpen ? 'true' : 'false');
            if (sortKeyDrawer) sortKeyDrawer.hidden = !sortKeyOpen;
            if (sortKeyOpen && typeof ctx.support === 'function') ctx.support('syllable_strategy');
          },
        },
      });
      sortHead.appendChild(sortKeyBtn);
      sortKeyDrawer = el('div', { class: 'mp-strat-drawer', 'data-morph-sort-key-drawer': '', role: 'region', 'aria-label': 'Six syllable types quick key', hidden: true }, [
        el('p', { class: 'mp-strat-title', text: 'Six Syllable Types & Division Quick Key (Practice Only)' }),
        el('ul', { class: 'mp-strat-list' }, [
          el('li', { text: 'CL (Closed): ends in consonant -> short vowel (sub, dict, struct) \u00b7 OP (Open): ends in single vowel -> long vowel (pre, re, bi)' }),
          el('li', { text: 'VCe (Silent-E): vowel-consonant-e -> long vowel (vene, scribe) \u00b7 VT (Vowel Team): 2 vowels team for 1 sound (lead, bio, aud)' }),
          el('li', { text: 'VR (R-Controlled): vowel + r shifts sound (form, port, therm) \u00b7 C-le: final consonant + le (ble, ple, tle)' }),
        ]),
      ]);
    }
    wrap.appendChild(sortHead);
    if (sortKeyDrawer) wrap.appendChild(sortKeyDrawer);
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
            if (sortTransferActive && ctx.sessionCache) {
              ctx.sessionCache.morphTransferPending = false;
              if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
            }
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
      var mpBeatLabels = ['1. Spot anchor word', '2. Peel word parts', '3. Guided check'];
      var mpBeatNodes = mpBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'mp-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      var setMpBeat = function (stage) {
        mpBeatNodes.forEach(function (bn, bi) {
          var n = bi + 1;
          var done = n < stage || stage >= 4;
          var active = n === stage && stage < 4;
          bn.className = 'mp-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + mpBeatLabels[bi];
        });
      };
      card.appendChild(el('ol', { class: 'mp-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step rescue walkthrough' }, mpBeatNodes));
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
            setMpBeat(4);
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
            setMpBeat(3);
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
            if (ra.guidedCheck && Array.isArray(ra.guidedCheck.choices) && ra.guidedCheck.choices.length >= 2) {
              var gc = ra.guidedCheck;
              var gcDone = false;
              var gcBox = el('div', { class: 'mp-rescue-check', 'data-morph-rescue-guided': '' });
              gcBox.appendChild(el('p', { class: 'mp-rescue-check-q', text: 'Stage 2 Guided Check (Not Scored): ' + (gc.prompt || ('Which meaning matches "' + ra.word + '"?')) }));
              var gcBtns = [];
              gc.choices.slice(0, 2).forEach(function (optTxt, oi) {
                var gb = el('button', {
                  type: 'button',
                  class: 'mp-choice',
                  'data-morph-rescue-opt': String(oi),
                  on: {
                    click: function () {
                      if (gcDone) return;
                      if (oi === (Number(gc.answerIndex) || 0)) {
                        gcDone = true;
                        gcBtns.forEach(function (btnEl, bi) { btnEl.disabled = true; if (bi === oi) btnEl.className = 'mp-choice is-right'; });
                        if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                        setMpBeat(4);
                        statusEl.textContent = 'Guided check mastered! Press Resume practice to try a fresh word.';
                        if (sc) sc.morphTransferPending = true;
                      } else {
                        gb.className = 'mp-choice is-tried';
                        gb.setAttribute('aria-disabled', 'true');
                        statusEl.textContent = 'Look at the peeled word-part chips above and try the other option.';
                      }
                    },
                  },
                }, [
                  el('span', { class: 'mp-choice-key', 'aria-hidden': 'true', text: String(oi + 1) }),
                  el('span', { text: String(optTxt) }),
                ]);
                gcBtns.push(gb);
                gcBox.appendChild(gb);
              });
              revealBox.appendChild(gcBox);
            }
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
      if (wasCorrect) { sc.morphMissStreak = 0; sc.morphWinStreak = (Number(sc.morphWinStreak) || 0) + 1; return; }
      sc.morphWinStreak = 0;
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

  // ---------------------------------------------------------------------------
  // Adapter 5: morph_context (Contextual Sentence-Cloze Transfer — Practice & Check)
  // ---------------------------------------------------------------------------
  function renderMorphContext(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var word = String(item.word || '').trim();
    var expected = String(item.target || word).trim();
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var parts = Array.isArray(item.parts) ? item.parts : [];
    var sentenceBlank = String(item.sentenceBlank || ('Choose the best academic word to complete the sentence: ________.'));
    var letters = 'ABCDEFGH';
    var tried = Object.create(null);
    var buttons = [];
    var locked = false;

    var wrap = el('div', { class: 'mp-wrap', 'data-morph-context': '' });
    var headRow = el('div', { class: 'mp-head-row' }, [
      el('span', { class: 'mp-badge', text: item.patternLabel || 'Context Sentence Transfer' }),
    ]);
    var transferActive = !isCheck && !!(ctx.sessionCache && ctx.sessionCache.morphTransferPending);
    if (transferActive) {
      headRow.appendChild(el('span', { class: 'mp-transfer-banner', 'data-transfer-check-badge': '', text: 'After help \u00b7 Try this item' }));
    }
    var mWinStreak = (!isCheck && ctx.sessionCache && Number(ctx.sessionCache.morphWinStreak)) || 0;
    if (mWinStreak >= 2) {
      headRow.appendChild(el('span', { class: 'mp-streak-badge', 'data-win-streak-badge': String(mWinStreak), text: '\u2726 ' + mWinStreak + ' in a row' }));
    }

    var ctxStratDrawer = null;
    if (!isCheck) {
      var ctxStratOpen = false;
      var ctxStratBtn = el('button', {
        type: 'button',
        class: 'mp-strat-btn',
        'data-morph-strategy-toggle': '',
        'aria-pressed': 'false',
        text: 'Word-Parts Strategy',
        on: {
          click: function () {
            ctxStratOpen = !ctxStratOpen;
            ctxStratBtn.setAttribute('aria-pressed', ctxStratOpen ? 'true' : 'false');
            if (ctxStratDrawer) ctxStratDrawer.hidden = !ctxStratOpen;
            if (ctxStratOpen && typeof ctx.support === 'function') ctx.support('syllable_strategy');
          },
        },
      });
      headRow.appendChild(ctxStratBtn);
      ctxStratDrawer = el('div', { class: 'mp-strat-drawer', 'data-morph-strategy-drawer': '', role: 'region', 'aria-label': 'Context and morpheme strategy guide', hidden: true }, [
        el('p', { class: 'mp-strat-title', text: 'Context + Word-Parts Routine (Practice Only)' }),
        el('ol', { class: 'mp-strat-list' }, [
          el('li', { text: 'Read the whole sentence first and decide what part of speech fits the blank (verb, noun, or adjective).' }),
          el('li', { text: 'Peel prefixes (contra-, sub-, inter-) and suffixes (-tion, -able, -ive) on each choice to check its meaning.' }),
          el('li', { text: 'Plug your choice back into the sentence to verify both meaning and grammar.' }),
        ]),
      ]);
    }

    var hasCtxClip = !!(!isCheck && item.contextAudio && typeof ctx.play === 'function');
    if (hasCtxClip || ctx.deviceVoice) {
      var speakCtxFallback = function () {
        if (typeof ctx.deviceVoice !== 'function') return;
        var v = ctx.deviceVoice('en-US');
        if (v && typeof v.speak === 'function') v.speak(sentenceBlank.replace(/_{3,}/g, 'blank'));
      };
      headRow.appendChild(el('button', {
        type: 'button',
        class: 'mp-hear-btn',
        'data-morph-context-hear': '',
        text: '\u25B6 Hear sentence',
        on: {
          click: function () {
            if (typeof ctx.support === 'function') ctx.support('readAloud');
            if (hasCtxClip) {
              Promise.resolve(ctx.play(item.contextAudio)).then(function (ok) {
                if (!ok) speakCtxFallback();
              }).catch(function () { speakCtxFallback(); });
              return;
            }
            speakCtxFallback();
          },
        },
      }));
    }
    var sprintTimer = null;
    if (!isCheck && item.fluencySprint) {
      var spCache = ctx.sessionCache && typeof ctx.sessionCache === 'object' ? ctx.sessionCache : {};
      var spPaused = !!spCache.morphSprintPaused;
      var spSec = Number(spCache.morphSprintS) || 0;
      var fmtSp = function (s) { var m = Math.floor(s / 60); var r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; };
      var spReadout = el('span', { 'data-morph-sprint-time': '', text: 'Personal pace: ' + fmtSp(spSec) });
      var spBtn = el('button', {
        type: 'button',
        class: 'mp-sprint-btn',
        'data-morph-sprint-toggle': '',
        'aria-pressed': spPaused ? 'true' : 'false',
        text: spPaused ? 'Resume pace' : 'Pause pace',
        on: {
          click: function () {
            spPaused = !spPaused;
            spCache.morphSprintPaused = spPaused;
            spBtn.setAttribute('aria-pressed', spPaused ? 'true' : 'false');
            spBtn.textContent = spPaused ? 'Resume pace' : 'Pause pace';
          },
        },
      });
      headRow.appendChild(el('div', { class: 'mp-sprint-bar', 'data-morph-sprint': '', role: 'status', 'aria-live': 'off' }, [spReadout, spBtn]));
      var spWin = ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
      if (spWin && typeof spWin.setInterval === 'function') {
        sprintTimer = spWin.setInterval(function () {
          if (spPaused || locked) return;
          spSec += 1;
          spCache.morphSprintS = spSec;
          spReadout.textContent = 'Personal pace: ' + fmtSp(spSec);
        }, 1000);
      }
    }
    wrap.appendChild(headRow);
    if (ctxStratDrawer) wrap.appendChild(ctxStratDrawer);

    wrap.appendChild(el('p', {
      class: 'mp-prompt',
      text: item.prompt || 'Use context clues and word parts to choose the exact academic word that completes the sentence.',
    }));

    var sentEl = el('p', { class: 'mp-sentence', 'data-morph-context-sentence': '' });
    var doc = ctx.root && ctx.root.ownerDocument;
    var pieces = sentenceBlank.split(/(_{3,})/);
    for (var pi = 0; pi < pieces.length; pi++) {
      if (/^_{3,}$/.test(pieces[pi])) {
        sentEl.appendChild(el('span', { class: 'mp-cloze-blank', 'aria-label': 'blank', text: '________' }));
      } else if (pieces[pi]) {
        if (doc) sentEl.appendChild(doc.createTextNode(pieces[pi]));
        else sentEl.appendChild(el('span', { text: pieces[pi] }));
      }
    }
    wrap.appendChild(sentEl);

    var scaffoldSlot = el('div', { 'data-mp-scaffold': '', hidden: true });
    wrap.appendChild(scaffoldSlot);

    function showContextScaffold(showFullRule) {
      scaffoldSlot.textContent = '';
      scaffoldSlot.hidden = false;
      var card = el('div', { class: 'mp-rule-card', role: 'status' });
      card.appendChild(el('p', { class: 'mp-rule-title', text: showFullRule ? 'Word Parts & Context Breakdown' : 'Word-Part Clue (Try Again)' }));
      if (!showFullRule) {
        var clueText = parts.length
          ? ('Look for the choice built from: ' + parts.map(function (p) { return p.role + ' meaning "' + (p.meaning || p.text) + '"'; }).join(' + ') + '.')
          : ('Look for the word that means: ' + (item.meaning || 'check sentence context') + '.');
        card.appendChild(el('p', { class: 'mp-rule-body', text: clueText }));
      } else {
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
        if (item.meaning) card.appendChild(el('p', { class: 'mp-rule-body', text: expected + ': ' + item.meaning }));
        if (Array.isArray(item.syllableTypes) && item.syllableTypes.length && !isCheck) {
          var stRowP = el('div', { class: 'mp-syl-types', 'data-syllable-types': '', 'aria-label': 'Syllables and six syllable types breakdown' });
          stRowP.appendChild(el('span', { class: 'mp-sub', text: 'Syllables:' }));
          item.syllableTypes.forEach(function (st) {
            stRowP.appendChild(el('span', { class: 'mp-syl-badge', title: st.rule || st.label }, [
              el('span', { text: st.text }),
              el('span', { class: 'mp-syl-code', text: st.code + ' \u00b7 ' + st.label }),
            ]));
          });
          card.appendChild(stRowP);
        }
        if (item.ruleTip) card.appendChild(el('p', { class: 'mp-rule-body', text: item.ruleTip }));
        if (!isCheck && item.cognateBridge && item.cognateBridge.root) {
          var cbc = item.cognateBridge;
          if (typeof ctx.support === 'function') ctx.support('cognate_bridge');
          card.appendChild(el('div', { class: 'mp-cognate', 'data-cognate-bridge': cbc.root }, [
            el('span', { class: 'mp-cognate-tag', text: 'Cognate Bridge' }),
            'Root "' + cbc.root + '" (' + (cbc.meaning || '') + ') \u00b7 Espa\u00f1ol: ' + cbc.es + ' \u00b7 Fran\u00e7ais: ' + cbc.fr,
          ]));
        }
      }
      scaffoldSlot.appendChild(card);
    }

    var rescueSlot = el('div', { 'data-mp-rescue-slot': '', hidden: true });
    var stepDownOn = !isCheck && item.adaptiveStepDown !== false;
    function showMorphRescue(sc) {
      if (!stepDownOn) return;
      if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      var ra = item.rescueAnchor && typeof item.rescueAnchor === 'object' ? item.rescueAnchor : {
        word: 'submit',
        syllables: ['sub', 'mit'],
        parts: [{ text: 'sub', role: 'prefix', meaning: 'under / below' }, { text: 'mit', role: 'root', meaning: 'send' }],
        ruleTip: 'Split VCCV between b and m (sub-mit): prefix sub- (under) + root mit (send).',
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
      var mpBeatLabels = ['1. Spot anchor word', '2. Peel word parts', '3. Guided check'];
      var mpBeatNodes = mpBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'mp-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      var setMpBeat = function (stage) {
        mpBeatNodes.forEach(function (bn, bi) {
          var n = bi + 1;
          var done = n < stage || stage >= 4;
          var active = n === stage && stage < 4;
          bn.className = 'mp-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + mpBeatLabels[bi];
        });
      };
      card.appendChild(el('ol', { class: 'mp-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step rescue walkthrough' }, mpBeatNodes));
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
            setMpBeat(4);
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
            setMpBeat(3);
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
            if (ra.guidedCheck && Array.isArray(ra.guidedCheck.choices) && ra.guidedCheck.choices.length >= 2) {
              var gc = ra.guidedCheck;
              var gcDone = false;
              var gcBox = el('div', { class: 'mp-rescue-check', 'data-morph-rescue-guided': '' });
              gcBox.appendChild(el('p', { class: 'mp-rescue-check-q', text: 'Stage 2 Guided Check (Not Scored): ' + (gc.prompt || ('Which meaning matches "' + ra.word + '"?')) }));
              var gcBtns = [];
              gc.choices.slice(0, 2).forEach(function (optTxt, oi) {
                var gb = el('button', {
                  type: 'button',
                  class: 'mp-choice',
                  'data-morph-rescue-opt': String(oi),
                  on: {
                    click: function () {
                      if (gcDone) return;
                      if (oi === (Number(gc.answerIndex) || 0)) {
                        gcDone = true;
                        gcBtns.forEach(function (btnEl, bi) { btnEl.disabled = true; if (bi === oi) btnEl.className = 'mp-choice is-right'; });
                        if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                        setMpBeat(4);
                        statusEl.textContent = 'Guided check mastered! Press Resume practice to try a fresh word.';
                        if (sc) sc.morphTransferPending = true;
                      } else {
                        gb.className = 'mp-choice is-tried';
                        gb.setAttribute('aria-disabled', 'true');
                        statusEl.textContent = 'Look at the peeled word-part chips above and try the other option.';
                      }
                    },
                  },
                }, [
                  el('span', { class: 'mp-choice-key', 'aria-hidden': 'true', text: String(oi + 1) }),
                  el('span', { text: String(optTxt) }),
                ]);
                gcBtns.push(gb);
                gcBox.appendChild(gb);
              });
              revealBox.appendChild(gcBox);
            }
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
      if (wasCorrect) { sc.morphMissStreak = 0; sc.morphWinStreak = (Number(sc.morphWinStreak) || 0) + 1; return; }
      sc.morphWinStreak = 0;
      sc.morphMissStreak = (Number(sc.morphMissStreak) || 0) + 1;
      if (sc.morphMissStreak >= 2 && sc.morphMissStreak % 2 === 0) showMorphRescue(sc);
    }

    var list = el('div', { class: 'mp-choices', role: 'group', 'aria-label': 'Word choices to complete the sentence' });
    choices.forEach(function (choiceWord, idx) {
      var btn = el('button', {
        type: 'button',
        class: 'mp-choice',
        'data-morph-context-choice': String(idx),
        on: {
          click: function () {
            if (locked || ctx.isDone() || tried[idx]) return;
            var picked = String(choiceWord || '').trim();
            if (isCheck) {
              locked = true;
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                if (bi === idx) b.setAttribute('aria-pressed', 'true');
              });
              ctx.answer(picked);
              return;
            }
            var ok = picked.toLowerCase() === expected.toLowerCase();
            var outcome = ctx.answer(picked, ok, {
              choiceIndex: idx,
              correctText: 'Exact fit! "' + expected + '" completes the sentence accurately.',
              retryText: 'Check the word-part meaning clue below and try another choice.',
              missedText: 'The target word is "' + expected + '". Review its parts below.',
            });
            if (outcome === 'correct') {
              locked = true;
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                if (bi === idx) b.className = 'mp-choice is-right';
              });
              var blankSpan = sentEl.querySelector('.mp-cloze-blank');
              if (blankSpan) blankSpan.textContent = expected;
              showContextScaffold(true);
              if (transferActive && ctx.sessionCache) {
                ctx.sessionCache.morphTransferPending = false;
                if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
              }
              recordMorphStreak(true);
            } else if (outcome === 'retry') {
              ctx.support('hint');
              markTried();
            } else if (outcome === 'missed') {
              locked = true;
              ctx.support('rule_card_used');
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                if (String(choices[bi] || '').trim().toLowerCase() === expected.toLowerCase()) b.className = 'mp-choice is-right';
                else if (bi === idx) b.className = 'mp-choice is-wrong';
              });
              var blankSpan2 = sentEl.querySelector('.mp-cloze-blank');
              if (blankSpan2) blankSpan2.textContent = expected;
              showContextScaffold(true);
              recordMorphStreak(false);
            }
          },
        },
      }, [
        el('span', { class: 'mp-choice-key', 'aria-hidden': 'true', text: letters.charAt(idx) || String(idx + 1) }),
        el('span', { text: String(choiceWord) }),
      ]);
      function markTried() {
        tried[idx] = true;
        btn.className = 'mp-choice is-tried';
        btn.setAttribute('aria-disabled', 'true');
        showContextScaffold(false);
      }
      if (ctx.triedChoice && ctx.triedChoice(idx)) markTried();
      buttons.push(btn);
      list.appendChild(btn);
    });

    wrap.appendChild(list);
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    function stopSprint() {
      if (sprintTimer) {
        try {
          var w = ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
          if (w && typeof w.clearInterval === 'function') w.clearInterval(sprintTimer);
        } catch (_) {}
        sprintTimer = null;
      }
    }

    return {
      stop: function (lock) { stopSprint(); if (lock !== false) { locked = true; buttons.forEach(function (b) { b.disabled = true; }); } },
      reveal: function () { stopSprint(); locked = true; buttons.forEach(function (b) { b.disabled = true; }); if (!isCheck) showContextScaffold(true); },
    };
  }

  function prepareMorphContextCheck(raw) {
    var target = String(raw && (raw.target || raw.answer || raw.word) || '').trim();
    var choices = Array.isArray(raw && raw.choices) ? raw.choices.slice(0, 6) : [];
    var sentenceBlank = String(raw && raw.sentenceBlank || '').trim();
    if (!target || choices.length < 2 || !sentenceBlank) return { missing: ['target', 'choices', 'sentenceBlank'] };
    return {
      item: {
        word: raw.word || target,
        patternLabel: raw.patternLabel || 'Context Sentence Transfer',
        prompt: raw.prompt || '',
        sentenceBlank: sentenceBlank,
        choices: choices,
        answer: target,
      },
    };
  }

  function scoreMorphContext(response, answer) {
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
    morph_context: {
      title: 'Context Sentence Transfer',
      labels: { morph_context_title: 'Context Sentence Transfer' },
      render: renderMorphContext,
      prepare: prepareMorphContextCheck,
      score: scoreMorphContext,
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

  // Counterbalance four-choice positions across sets and across tasks in
  // each set. A saved or printed lesson keeps exactly the same order.
  function orderedChoices(options, seed, setNumber, task, family) {
    var out = seededShuffle(options, seed);
    if (!(setNumber >= 0) || out.length !== 4 || !Number.isInteger(task)) return out;
    if (setNumber >= 24 && task >= 4 && task < 6) {
      var elemRel = setNumber - 24;
      var pairOrder = seededShuffle([0, 1, 2, 3], family + '|elem-pair|' + Math.floor(elemRel / 2));
      var elemPos = pairOrder[(elemRel % 2) * 2 + (task - 4)];
      var elemKey = out.indexOf(options[0]);
      out[elemKey] = out[elemPos];
      out[elemPos] = options[0];
      return out;
    }
    var group = family + '|' + Math.floor(setNumber / 4) + '|' + Math.floor(task / 4);
    var rows = seededShuffle([0, 1, 2, 3], group + '|sets');
    var cols = seededShuffle([0, 1, 2, 3], group + '|tasks');
    var pos = (rows[setNumber % 4] + cols[task % 4]) % 4;
    var key = out.indexOf(options[0]);
    out[key] = out[pos];
    out[pos] = options[0];
    return out;
  }

  function buildMeaningEntry(w, bank, audioMap, idPrefix, setNumber, task) {
    var rawChoices = [w.meaning].concat((w.distractors || []).slice(0, 3));
    var choices = orderedChoices(rawChoices, 'morph-ch|' + w.word + '|' + idPrefix, setNumber, task, 'meaning');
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
    var setNumber = set && bank && Array.isArray(bank.WORD_SETS) ? bank.WORD_SETS.indexOf(set) : -1;
    if (!words.length) throw new Error('At least one morphology word is required.');

    var isCheck = opts.mode === 'probe' || opts.mode === 'check';
    var activities = Array.isArray(opts.activities) && opts.activities.length
      ? opts.activities.filter(function (a) { return ACTIVITY_IDS.indexOf(a) >= 0; })
      : ['morph_peel', 'morph_meaning', 'morph_build', 'morph_context', 'morph_syllable_sort'];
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
    var rescueCursor = setNumber > 0 ? (setNumber * 11) % bridgeAnchors.length : 0;
    var wantSprint = !isCheck && !!opts.fluencySprint;
    function cloneSyllableTypes(wRec) {
      if (isCheck || !bank || typeof bank.analyzeWordSyllables !== 'function') return undefined;
      var list = bank.analyzeWordSyllables(wRec);
      return Array.isArray(list) && list.length
        ? list.map(function (st) { return { text: String(st.text), code: String(st.code), label: String(st.label), rule: String(st.rule || '') }; })
        : undefined;
    }
    function cloneCognate(wRec) {
      if (isCheck) return undefined;
      if (bank && typeof bank.getCognateBridge === 'function') {
        var rawC = bank.getCognateBridge(wRec);
        if (rawC && rawC.root) {
          return { root: String(rawC.root), meaning: String(rawC.meaning || ''), es: String(rawC.es || ''), fr: String(rawC.fr || ''), pt: String(rawC.pt || '') };
        }
      }
      var cBridge = opts.cognateBridge || (typeof globalThis !== 'undefined' && globalThis.AlloPacketCognateBridge) || null;
      if (cBridge && Array.isArray(cBridge.COGNATES) && wRec && wRec.word) {
        var wLow = String(wRec.word).toLowerCase().trim();
        var hit = cBridge.COGNATES.find(function (c) { return c && c.en === wLow; });
        if (hit) {
          return { root: String(hit.root || hit.en), meaning: String(hit.def || ''), es: String(hit.es || ''), fr: String(hit.fr || ''), pt: String(hit.pt || '') };
        }
      }
      return undefined;
    }
    function attachMorphRescue(itObj) {
      if (wantSprint) itObj.fluencySprint = true;
      if (!wantStepDown) {
        itObj.adaptiveStepDown = false;
        return itObj;
      }
      var bw = bridgeAnchors[rescueCursor % bridgeAnchors.length];
      rescueCursor += 1;
      if (trSlot && bw.word === trSlot.word && bridgeAnchors.length > 1) {
        bw = bridgeAnchors[rescueCursor % bridgeAnchors.length];
      }
      // Use the missed word's own parts and meaning whenever the bank supplies them.
      var ownWord = set && set.words && set.words.find(function (q) { return q.word === itObj.word; });
      if (ownWord && ownWord.parts && ownWord.syllables && ownWord.distractors && ownWord.distractors.length) bw = ownWord;
      var rightAt = parseInt(fnv1a('rescue|' + itObj.id + '|' + bw.word), 16) >>> 31;
      itObj.adaptiveStepDown = true;
      var rightDef = (bw.meaning && String(bw.meaning).trim()) || (bw.parts && bw.parts.map(function (p) { return p.meaning || p.text; }).join(' + ')) || 'Combine the word parts to unlock meaning.';
      var wrongDef = (Array.isArray(bw.distractors) && bw.distractors[0]) || 'To ignore the word parts and guess from the first letter alone.';
      itObj.rescueAnchor = {
        word: bw.word,
        syllables: Array.isArray(bw.syllables) ? bw.syllables.slice() : [],
        parts: cloneParts(bw.parts),
        ruleTip: bw.ruleTip || '',
        guidedCheck: {
          prompt: 'Which meaning fits "' + bw.word + '" here? ' + (bw.sentence || ''),
          choices: rightAt ? [wrongDef, rightDef] : [rightDef, wrongDef],
          answerIndex: rightAt,
        },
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
      var rawFam = bank && typeof bank.getWordFamily === 'function' ? bank.getWordFamily(modelWord, 5) : null;
      var partners = rawFam && Array.isArray(rawFam.members) ? rawFam.members.filter(function (m) {
        return m.word === modelWord.word || !words.some(function (w) { return w.word === m.word; });
      }) : [];
      var wordFamily = partners.length >= 2
        ? {
            anchorText: String(rawFam.anchorText || ''),
            anchorRole: String(rawFam.anchorRole || 'root'),
            anchorMeaning: String(rawFam.anchorMeaning || ''),
            members: partners.map(function (m) {
              return { word: String(m.word || ''), parts: cloneParts(m.parts), meaning: String(m.meaning || '') };
            }),
          }
        : undefined;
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
          syllableTypes: cloneSyllableTypes(modelWord),
          meaning: modelWord.meaning || '',
          sentence: modelWord.sentence || '',
          ruleTip: modelWord.ruleTip || '',
          wordFamily: wordFamily,
          cognateBridge: cloneCognate(modelWord),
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
            syllableTypes: cloneSyllableTypes(w),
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
      var meanWords = words.slice(0, 6);
      var wantRecheck = !isCheck && opts.includeTransferRecheck !== false;
      // Reserve one word from this same set. It cannot have been in the
      // teaching model, peel or meaning list. The recorded item, print copy
      // and re-opened file must all name the word the learner actually saw.
      var transferFallback = null;
      if (wantRecheck) {
        var available = (setNumber >= 0 ? set.words : words).filter(function (q) {
          return q && q.meaning && q.distractors && q.distractors.length >= 3 &&
            !meanWords.some(function (earlier) { return q.word === earlier.word; }) &&
            !(wordFamily && wordFamily.members.some(function (member) { return member.word === q.word; })) &&
            !blocks.some(function (block) { return block.items.some(function (item) {
              return item.word === q.word || (item.rescueAnchor && item.rescueAnchor.word === q.word);
            }); });
        });
        transferFallback = available[0] || null;
      }
      var trSlot = transferFallback && buildMeaningEntry(transferFallback, bank, audioMap, 'mp-transfer', setNumber, 6);
      var meanItems = meanWords.map(function (w, i) {
        var entry = attachMorphRescue(buildMeaningEntry(w, bank, audioMap, 'mp-mean-' + (i + 1), setNumber, i));
        var cg = cloneCognate(w);
        if (cg) entry.cognateBridge = cg;
        if (trSlot) entry.transferItem = Object.assign({}, trSlot, { choices: trSlot.choices.slice(), parts: cloneParts(trSlot.parts) });
        return entry;
      });
      if (trSlot) {
        trSlot.isTransferSlot = true;
        trSlot.practice = true;
        meanItems.push(attachMorphRescue(trSlot));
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

    if (activities.indexOf('morph_context') >= 0) {
      var ctxWords = words.filter(function (w) {
        if (!w || !w.word || !w.sentence) return false;
        var blanked = blankWordInSentence(w.sentence, w.word);
        return blanked.indexOf('________') >= 0;
      }).slice(0, Math.min(isCheck ? 4 : 4, words.length));
      if (ctxWords.length) {
        var rawCtxClips = null, recordedText = null;
        if (!isCheck && opts.readAloud !== false && opts.contextAudio !== null && opts.contextAudio !== false) {
          if (opts.contextAudio && typeof opts.contextAudio === 'object') {
            recordedText = opts.contextAudio.texts || null;
            rawCtxClips = opts.contextAudio.clips && typeof opts.contextAudio.clips === 'object' ? opts.contextAudio.clips : opts.contextAudio;
          } else if (root && root.AlloMorphContextAudio && root.AlloMorphContextAudio.sets && set && set.id && !opts.customText) {
            var setRec = root.AlloMorphContextAudio.sets[set.id];
            recordedText = setRec && setRec.texts;
            if (setRec && setRec.clips && typeof setRec.clips === 'object') rawCtxClips = setRec.clips;
          }
        }
        var ctxAudioRe = /^data:audio\/(mpeg|mp3|ogg|wav|webm);base64,[A-Za-z0-9+/=]{40,}$/;
        blocks.push({
          activity: 'morph_context',
          title: 'Context Sentence Transfer',
          items: ctxWords.map(function (w, i) {
            var distractors = [];
            var used = Object.create(null);
            used[w.word.toLowerCase()] = true;
            // Prioritize same-set words, then broader bank words, for plausible academic distractors.
            var candidates = words.concat(pool);
            for (var ci = 0; ci < candidates.length && distractors.length < 3; ci++) {
              var cand = candidates[(ci + i * 3) % candidates.length];
              if (!cand || !cand.word) continue;
              var lw = cand.word.toLowerCase();
              if (used[lw]) continue;
              used[lw] = true;
              distractors.push(cand.word);
            }
            var ctxChoices = orderedChoices([w.word].concat(distractors), 'mp-ctx|' + w.word, setNumber, i, 'context');
            var wKey = String(w.word || '').toLowerCase().trim();
            var ctxClipKey = '';
            var spoken = blankWordInSentence(w.sentence, w.word).replace(/_{3,}/g, 'blank');
            if ((!recordedText || recordedText[wKey] === spoken) && rawCtxClips && typeof rawCtxClips[wKey] === 'string' && ctxAudioRe.test(rawCtxClips[wKey])) {
              ctxClipKey = 'ctx_' + wKey;
              embeddedAudio[ctxClipKey] = rawCtxClips[wKey];
            }
            return attachMorphRescue({
              id: 'mp-ctx-' + (i + 1) + '-' + w.word,
              word: w.word,
              patternLabel: w.pattern || 'Context Sentence Transfer',
              sentenceBlank: blankWordInSentence(w.sentence, w.word),
              meaning: w.meaning || '',
              parts: cloneParts(w.parts),
              ruleTip: w.ruleTip || '',
              cognateBridge: cloneCognate(w),
              choices: ctxChoices.slice(),
              target: w.word,
              contextAudio: ctxClipKey || undefined,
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

    if (wantModel && modelWord) {
      blocks.forEach(function (block) {
        if (block.activity === 'morph_model') return;
        block.items.forEach(function (q) {
          if (q.word === modelWord.word) { q.modeledInLesson = true; q.practice = true; }
        });
      });
    }
    var title = str(opts.title, 80) || ((set && set.title) ? (set.title + (isCheck ? ' Check' : ' Practice')) : (isCheck ? 'Morphology Check' : 'Morphology Practice'));
    var lessonId = 'morphology-' + slug((set && set.id) || title, 36);
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      lessonId: lessonId,
      revision: 3,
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
      {
        heading: '3. Context Sentence Transfer (Fill-in-the-Blank)',
        directions: 'Word Bank: ' + words.map(function (w) { return w.word; }).sort().join(', ') + '. Write the exact academic word that fits each sentence.',
        items: words.slice(0, 6).map(function (w, i) {
          return {
            prompt: (i + 1) + '. ' + blankWordInSentence(w.sentence, w.word),
            answer: w.word + ' (' + w.parts.map(function (p) { return p.text; }).join(' + ') + ')',
          };
        }),
      },
      {
        heading: '4. Six Syllable Types Quick-Reference Key',
        directions: 'Use these six syllable patterns to decode unfamiliar multisyllabic words.',
        items: [
          { prompt: '[CL] Closed: Ends in a consonant; vowel is short (sub-mit, con-struct).', answer: '' },
          { prompt: '[OP] Open: Ends in a single vowel; vowel is long or schwa (re-ject, pre-dict).', answer: '' },
          { prompt: '[VCe] Silent-e: Final silent-e makes the vowel long (in-ter-vene, com-pose).', answer: '' },
          { prompt: '[VT] Vowel Team: Two vowels work together for one sound (mis-lead, ex-plain).', answer: '' },
          { prompt: '[VR] R-Controlled: Vowel sound is shaped by r (in-ter-act, trans-form).', answer: '' },
          { prompt: '[C-le] Consonant-le: Final stable syllable (pre-dict-a-ble, sta-ble).', answer: '' },
        ],
      },
    ];
    var cBridgeDocx = opts.cognateBridge || (typeof globalThis !== 'undefined' && globalThis.AlloPacketCognateBridge) || null;
    if ((bank && typeof bank.getCognateBridge === 'function') || (cBridgeDocx && Array.isArray(cBridgeDocx.COGNATES))) {
      var cogRows = [];
      var seenRoot = Object.create(null);
      words.forEach(function (w) {
        var cg = (bank && typeof bank.getCognateBridge === 'function') ? bank.getCognateBridge(w) : null;
        if (!cg && cBridgeDocx && Array.isArray(cBridgeDocx.COGNATES) && w && w.word) {
          var wl = String(w.word).toLowerCase().trim();
          var hit = cBridgeDocx.COGNATES.find(function (c) { return c && c.en === wl; });
          if (hit) cg = { root: String(hit.root || hit.en), meaning: String(hit.def || ''), es: String(hit.es || ''), fr: String(hit.fr || ''), pt: String(hit.pt || '') };
        }
        if (cg && cg.root && !seenRoot[cg.root]) {
          seenRoot[cg.root] = true;
          cogRows.push({
            prompt: w.word + ' — Root "' + cg.root + '" (' + (cg.meaning || '') + '): Español: ' + cg.es + ' | Français: ' + cg.fr + (cg.pt ? (' | Português: ' + cg.pt) : ''),
            answer: '',
          });
        }
      });
      if (cogRows.length) {
        sections.push({
          heading: '5. Multilingual Cognate Bridges (Latin & Greek Roots)',
          directions: 'Connect English academic roots to familiar Spanish, French, and Portuguese cognates.',
          items: cogRows,
        });
      }
    }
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
