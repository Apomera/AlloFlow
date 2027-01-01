// Grammar & Academic Syntax Offline Student Packet Builder (Zero AI, Zero Network).
// Plain UMD script for browser pages (window.AlloPacketGrammar) and Node (module.exports).
// Compiles offline single-file HTML packets via AlloWordSoundsTakeHome.buildHtml with 6 self-contained
// Check-capable DOM adapters (gram_spot, gram_clause_build, gram_choice, gram_sort, gram_paragraph_edit,
// gram_clause_tag) plus the Practice-only non-scored Grammar Rule & Worked Model intro card adapter (gram_model).
// Supports Practice mode (2-step Grammar Rule Branching: Miss 1 highlights structural anchor + cue;
// Miss 2 shows Grammar Rule Card with Before -> After example and logs rule_card_used; plus In-Packet
// Adaptive Step-Down Rescue on 2 consecutive misses logging step_down_rescue), Check mode (1 try, sealed key,
// measure: grammar_items), local speechSynthesis sentence read-aloud, custom teacher items, reopen reader,
// and printable .docx worksheet model.
(function (root) {
  'use strict';

  var VERSION = 4;
  var ACTIVITY_IDS = ['gram_spot', 'gram_clause_build', 'gram_choice', 'gram_sort', 'gram_paragraph_edit', 'gram_clause_tag'];

  function getBank(opts) {
    if (opts && opts.bank) return opts.bank;
    if (root && root.AlloGrammarBank) return root.AlloGrammarBank;
    if (typeof globalThis !== 'undefined' && globalThis.AlloGrammarBank) return globalThis.AlloGrammarBank;
    if (typeof require === 'function') {
      try { return require('./packets_grammar_bank.js'); } catch (_) {}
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
    return (raw || 'grammar-packet').slice(0, max || 44).replace(/-+$/, '') || 'grammar-packet';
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
          when: 'only when the learner presses Hear sentence',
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
  // Embedded CSS for the 4 Grammar & Academic Syntax Student Adapters
  // ---------------------------------------------------------------------------
  var EXTRA_CSS = [
    '.gr-wrap{display:grid;gap:14px}',
    '.gr-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}',
    '.gr-badge{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);color:var(--ink);font-size:.82rem;font-weight:800}',
    '.gr-prompt{margin:0;font-size:1.06rem;font-weight:700;line-height:1.45}',
    '.gr-sub{margin:0;color:var(--muted);font-size:.94rem;line-height:1.45}',
    '.gr-sentence-box{padding:14px 16px;border-radius:14px;border:2px solid var(--line);background:var(--bg);font-size:1.08rem;line-height:1.7}',
    '.gr-tokens{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.gr-tok{min-height:44px;padding:6px 10px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:1.02rem;cursor:pointer}',
    '[data-gram-spot]{grid-template-columns:minmax(0,1fr);gap:10px;overflow-wrap:anywhere}',
    '[data-gram-spot] .gr-tokens{padding:10px;gap:8px}',
    '[data-gram-spot] .gr-tok{min-width:44px;max-width:100%;line-height:1.35;white-space:normal;padding:7px 9px;text-align:start}',
    '[data-gram-spot] .gr-choices{grid-template-columns:minmax(0,1fr);gap:8px}',
    '[data-gram-spot] .gr-short-fixes{grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr))}',
    '[data-gram-spot] .gr-choice{align-items:center;gap:7px;min-width:0;padding:8px}',
    '[data-gram-spot] .gr-choice span:last-child{min-width:0;white-space:normal}',
    '[data-gram-spot] .gr-live-preview{background:var(--bg);border-color:var(--line)}',
    '[data-gram-spot] .gr-live-title{color:var(--ink)}',
    '[data-gram-spot] .gr-tok.is-right{color:var(--ok,#064e3b)}',
    '[data-gram-spot] .gr-tok.is-wrong{color:var(--warn,#7f1d1d)}',
    '[data-gram-spot] .gr-sub:empty,[data-gram-spot] [hidden]{display:none}',
    '[data-gram-spot] [data-gram-submit]{width:100%}',
    '[data-gram-spot] .gr-key-help{display:none;font-size:.9rem}',
    '[data-gram-spot]:has(.gr-tok:focus-visible,.gr-choice:focus-visible) .gr-key-help{display:block}',
    '.gr-tok:hover{border-color:var(--accent);background:var(--soft)}',
    '.gr-tok[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:700}',
    '.gr-tok.is-anchor{border-color:#b45309;background:#fef3c7;color:#78350f;font-weight:800}',
    '.gr-tok.is-right{border-color:var(--ok,#065f46);background:var(--ok-bg,#ecfdf5);font-weight:800}',
    '.gr-tok.is-wrong{border-color:var(--warn,#991b1b);background:var(--warn-bg,#fef2f2)}',
    '.gr-tok:focus-visible,.gr-choice:focus-visible,.gr-select:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.gr-blank{display:inline-block;padding:2px 12px;margin:0 4px;border-bottom:3px solid var(--accent);background:var(--soft);border-radius:6px 6px 0 0;font-weight:800;color:var(--accent)}',
    '.gr-choices{display:grid;gap:10px}',
    '.gr-choice{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:48px;padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;text-align:start;cursor:pointer;line-height:1.42}',
    '.gr-key{flex:none;width:28px;height:28px;border-radius:999px;background:var(--soft);color:var(--ink);border:1.5px solid var(--accent);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:.86rem}',
    '.gr-choice.is-right{border-color:var(--ok,#065f46);background:var(--ok-bg,#ecfdf5);font-weight:700}',
    '.gr-choice.is-tried{opacity:.58;border-style:dashed}',
    '.gr-choice.is-wrong{border-color:var(--warn,#991b1b);background:var(--warn-bg,#fef2f2)}',
    '.gr-rule{padding:12px 14px;border-radius:12px;border:2px solid var(--accent);background:var(--soft);display:grid;gap:6px}',
    '.gr-rule-title{margin:0;font-size:.84rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}',
    '.gr-rule-body{margin:0;font-size:.95rem;line-height:1.5}',
    '.gr-rule-ex{margin:0;padding:8px 10px;border-radius:8px;background:var(--card);border:1px solid var(--line);font-size:.92rem;font-weight:600;line-height:1.45}',
    '.gr-sort-grid{display:grid;gap:10px}',
    '.gr-sort-row{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--card)}',
    '@media (max-width:560px){.gr-sort-row{grid-template-columns:1fr}}',
    '.gr-sort-row.is-right{border-color:var(--ok,#065f46);background:var(--ok-bg,#ecfdf5)}',
    '.gr-sort-row.is-wrong{border-color:var(--warn,#991b1b);background:var(--warn-bg,#fef2f2)}',
    '.gr-sort-text{font-size:1rem;line-height:1.45}',
    '.gr-select{min-height:44px;padding:6px 10px;border:1.5px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit;font-size:.92rem}',
    '.gr-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.gr-actions button{min-height:46px}',
    '.gr-model-stage{display:grid;gap:10px}',
    '.gr-model-box{padding:12px 14px;border-radius:12px;border:2px solid var(--line);background:var(--card);display:grid;gap:4px}',
    '.gr-model-before{border-color:#b45309;background:#fffbeb;color:#451a03}',
    '.gr-model-after{border-color:var(--ok,#065f46);background:var(--ok-bg,#ecfdf5);color:#064e3b}',
    '.gr-model-label{margin:0;font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.05em}',
    '.gr-model-text{margin:0;font-size:1.05rem;font-weight:700;line-height:1.5}',
    '.gr-bridge-svg{display:block;width:24px;height:24px;color:currentColor}',
    '.gr-model-box[hidden],.gr-model-btn[hidden]{display:none}',
    '.gr-model-box{min-width:0;overflow-wrap:anywhere}',
    '.gr-model-box mark{color:inherit;background:transparent;border-bottom:3px double currentColor;font-weight:900}',
    '.gr-model-draft{margin:0;font-size:1rem;line-height:1.45;font-weight:500}',
    '@media(max-width:480px){[data-gram-model] .gr-actions>.gr-model-btn{flex:1 1 8rem;padding:8px;white-space:normal}}',
    '.gr-model-btn{min-height:46px;padding:10px 16px;border-radius:12px;font-weight:700;cursor:pointer}',
    '.gr-model-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.gr-model-btn[disabled]{opacity:.55;cursor:not-allowed}',
    '.gr-para-box{padding:14px 16px;border-radius:14px;border:2px solid var(--line);background:var(--bg);display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;line-height:1.65}',
    '.gr-pe-seg{min-height:44px;padding:6px 10px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:.98rem;text-align:start;cursor:pointer;display:inline-flex;align-items:center;gap:6px}',
    '.gr-pe-seg:hover{border-color:var(--accent);background:var(--soft)}',
    '.gr-pe-seg[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:700}',
    '.gr-pe-seg.is-anchor{border-color:#b45309;border-style:dashed;background:#fef3c7;color:#78350f;font-weight:800}',
    '.gr-pe-seg.is-right{border-color:var(--ok,#065f46);background:var(--ok-bg,#ecfdf5);color:#064e3b;font-weight:800}',
    '.gr-pe-seg.is-wrong{border-color:var(--warn,#991b1b);background:var(--warn-bg,#fef2f2);color:#7f1d1d}',
    '.gr-pe-seg:focus-visible,.gr-pe-tab:focus-visible,.gr-rescue-opt:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.gr-pe-pin{display:inline-flex;align-items:center;padding:1px 6px;border-radius:999px;border:1.5px solid currentColor;font-size:.74rem;font-weight:800;letter-spacing:.03em}',
    '.gr-pe-slots{display:grid;gap:12px}',
    '.gr-pe-card{padding:12px 14px;border-radius:12px;border:2px solid var(--line);background:var(--card);display:grid;gap:8px}',
    '.gr-pe-card.is-active{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}',
    '.gr-pe-card.is-right{border-color:var(--ok,#065f46);background:var(--ok-bg,#ecfdf5)}',
    '.gr-pe-card.is-wrong{border-color:var(--warn,#991b1b);background:var(--warn-bg,#fef2f2)}',
    '.gr-pe-card-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}',
    '.gr-pe-tab{min-height:44px;padding:6px 12px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);color:var(--ink);font:inherit;font-size:.88rem;font-weight:800;cursor:pointer}',
    '.gr-pe-tab[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}',
    '.gr-pe-slots .gr-choice[aria-pressed="true"]:not(.is-right):not(.is-wrong),[data-gram-fix][aria-pressed="true"]:not(.is-right):not(.is-wrong){background:var(--accent);color:var(--accent-ink);font-weight:700}',
    '.gr-pe-status{font-size:.86rem;font-weight:700;color:var(--muted)}',
    '.gr-role-legend{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.gr-role-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:10px;font-size:.82rem;font-weight:800}',
    '.gr-role-code{padding:1px 5px;border-radius:6px;border:1.5px solid currentColor;font-size:.72rem;letter-spacing:.04em;text-transform:uppercase}',
    '.gr-role-subject{border:2.5px solid #1d4ed8;background:#eff6ff;color:#1e3a8a}',
    '.gr-role-predicate{border:3px double #047857;background:#ecfdf5;color:#064e3b}',
    '.gr-role-dependent{border:2.5px dashed #b45309;background:#fffbeb;color:#78350f}',
    '.gr-role-modifier{border:2.5px dotted #7e22ce;background:#faf5ff;color:#581c87}',
    '.gr-role-none{border:2px solid var(--line);background:var(--card);color:var(--ink)}',
    '.gr-clause-preview{padding:12px 14px;border-radius:14px;border:2px solid var(--line);background:var(--bg);display:flex;flex-wrap:wrap;gap:8px;align-items:stretch}',
    '.gr-clause-chip{display:inline-flex;flex-direction:column;gap:3px;padding:8px 10px;border-radius:10px;font-size:.98rem;line-height:1.35}',
    '.gr-clause-chip-tag{font-size:.74rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase}',
    '.gr-clause-grid{display:grid;gap:10px}',
    '.gr-clause-row{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:10px 12px;border-radius:12px}',
    '@media (max-width:560px){.gr-clause-row{grid-template-columns:1fr}}',
    '.gr-clause-row.is-right{box-shadow:inset 4px 0 0 var(--ok,#065f46)}',
    '.gr-clause-row.is-wrong{box-shadow:inset 4px 0 0 var(--warn,#991b1b)}',
    '.gr-clause-label{display:grid;gap:4px;font-size:1rem;font-weight:600;line-height:1.4}',
    '.gr-rescue{padding:14px 16px;border-radius:14px;border:3px double #0f766e;background:#f0fdfa;color:#134e4a;display:grid;gap:10px}',
    '.gr-rescue-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}',
    '.gr-rescue-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;border:1.5px solid #0f766e;background:#ccfbf1;color:#115e59;font-size:.8rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em}',
    '.gr-rescue-title{margin:0;font-size:1rem;font-weight:800;color:#115e59}',
    '.gr-rescue-ex{margin:0;padding:8px 10px;border-radius:8px;border:1.5px solid #0f766e;background:#ffffff;color:#0f172a;font-size:.94rem;font-weight:700;line-height:1.45}',
    '.gr-rescue-cue{margin:0;font-size:.92rem;line-height:1.45}',
    '.gr-rescue-opts{display:grid;gap:8px}',
    '.gr-rescue-status{margin:0;font-size:.92rem;font-weight:700;color:#065f46}',
    '.gr-beat-bar{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}',
    '@media (max-width:520px){.gr-beat-bar{grid-template-columns:1fr}}',
    '.gr-beat{padding:6px 9px;border-radius:10px;border:1.5px solid #99f6e4;background:#ffffff;color:#115e59;font-size:.8rem;font-weight:700;line-height:1.3;transition:background-color .2s ease,border-color .2s ease}',
    '.gr-beat.is-active{border-color:#1d4ed8;background:#eff6ff;color:#1e3a8a;font-weight:800;box-shadow:0 0 0 2px rgba(29,78,216,.14)}',
    '.gr-beat.is-done{border-color:#065f46;background:#ecfdf5;color:#065f46}',
    '.gr-beat-focus{box-shadow:0 0 0 2px #1d4ed8;border-radius:10px}',
    '.gr-beat-btn{justify-self:start;min-height:44px;padding:6px 12px;border-radius:10px;border:1.5px solid #0f766e;background:#ffffff;color:#115e59;font:inherit;font-size:.86rem;font-weight:800;cursor:pointer}',
    '.gr-beat-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.gr-ref-btn{min-height:44px;padding:6px 12px;border:1.5px solid var(--accent);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:.85rem;font-weight:700;cursor:pointer}',
    '.gr-ref-btn[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}',
    '.gr-ref-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.gr-ref-drawer{padding:10px 12px;border-radius:12px;border:1.5px solid var(--accent);background:var(--soft);display:grid;gap:6px;font-size:.88rem;line-height:1.45}',
    '.gr-ref-title{margin:0;font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}',
    '.gr-ref-grid{display:grid;gap:6px}',
    '@media (min-width:600px){.gr-ref-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '.gr-ref-item{padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card)}',
    '.gr-ref-item strong{display:block;font-size:.82rem;color:var(--ink);margin-bottom:2px}',
    '.gr-live-preview{padding:10px 14px;border-radius:12px;border:1.5px solid var(--ok,#065f46);background:var(--ok-bg,#ecfdf5);display:grid;gap:6px;font-size:.96rem;line-height:1.6;color:var(--ink)}',
    '.gr-live-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}',
    '.gr-live-title{margin:0;font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:#065f46}',
    '.gr-live-fixed{padding:0 2px;border-bottom:2px solid #285e94;background:#eff6ff;color:#183d67;font-weight:700}',
    '.gr-clause-helper{padding:10px 12px;border-radius:12px;border:1.5px dashed var(--accent);background:var(--soft);display:grid;gap:4px;font-size:.9rem;line-height:1.45;color:var(--ink)}',
    '.gr-transfer-banner{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;border:2px solid #0f766e;background:#f0fdfa;color:#115e59;font-size:.8rem;font-weight:800}',
    '.gr-streak-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;border:1.5px solid #047857;background:#ecfdf5;color:#065f46;font-size:.8rem;font-weight:800}',
    '.gr-ear-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card)}',
    '.gr-ear-sent{margin:0;font-size:.9rem;line-height:1.45;flex:1 1 220px}',
    '@media (prefers-reduced-motion:reduce){.gr-wrap *,.gr-model-stage *,.gr-rescue *{transition:none!important;animation:none!important}}',
    '@media (forced-colors:active){.gr-tok[aria-pressed="true"],.gr-tok.is-anchor,.gr-pe-seg[aria-pressed="true"],.gr-pe-tab[aria-pressed="true"],.gr-rule,.gr-ref-btn[aria-pressed="true"]{forced-color-adjust:none;border:2px solid Highlight;background:Highlight;color:HighlightText}.gr-model-box,.gr-pe-card,.gr-clause-chip,.gr-clause-row,.gr-role-pill,.gr-rescue,.gr-ref-drawer,.gr-ref-item{forced-color-adjust:none;border-color:CanvasText;background:Canvas;color:CanvasText}}',
    '@media print{.gr-actions,.gr-hear,.gr-ref-btn{display:none!important}.gr-rule,.gr-model-box,.gr-sort-row,.gr-choice,.gr-pe-card,.gr-clause-row,.gr-rescue,.gr-ref-drawer{break-inside:avoid}}',
  ].join('\n');

  // ---------------------------------------------------------------------------
  // Adapter 0: gram_model (Practice-only Grammar Rule & Worked Model Card)
  // ---------------------------------------------------------------------------
  function renderGramModel(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var beforeText = String(item.beforeText || '').trim();
    var afterText = String(item.afterText || item.beforeAfter || '').trim();
    var fullCompare = String(item.beforeAfter || '').trim();
    var showingAfter = false;
    var viewedFix = false;
    var locked = false;

    var wrap = el('div', { class: 'gr-wrap', 'data-gram-model': '' });
    var head = el('div', { class: 'gr-head' }, [
      el('span', { class: 'gr-badge', text: 'Example \u00b7 No score' }),
    ]);

    var hearModel;
    var modelKeys = (item.modelAudioKeys && typeof item.modelAudioKeys === 'object') ? item.modelAudioKeys : null;
    var hasRecordedModel = !!(modelKeys && (modelKeys.before || modelKeys.after) && typeof ctx.play === 'function');
    if ((hasRecordedModel || typeof ctx.deviceVoice === 'function') && !isCheck && (beforeText || afterText)) {
      var speakModelFallback = function () {
        if (typeof ctx.deviceVoice !== 'function') return;
        var v = ctx.deviceVoice('en-US');
        if (v && typeof v.speak === 'function') {
          v.speak((item.ruleTitle ? item.ruleTitle + '. ' : '') + (item.ruleBody || '') + (showingAfter && afterText ? (' Revised: ' + afterText) : (beforeText ? (' Draft: ' + beforeText) : '')));
        }
      };
      hearModel = el('button', {
        type: 'button',
        class: 'gr-hear gr-model-btn',
        'data-gram-model-hear': '',
        text: '\u25B6 Hear draft',
        on: {
          click: function () {
            if (typeof ctx.support === 'function') ctx.support('readAloud');
            var clipKey = modelKeys && (showingAfter ? modelKeys.after : modelKeys.before);
            if (clipKey && typeof ctx.play === 'function') {
              Promise.resolve(ctx.play(clipKey)).then(function (ok) {
                if (!ok) speakModelFallback();
              }).catch(function () { speakModelFallback(); });
              return;
            }
            speakModelFallback();
          },
        },
      });
      head.appendChild(hearModel);
    }
    wrap.appendChild(head);

    var ruleCard = el('div', { class: 'gr-rule' }, [
      el('p', { class: 'gr-rule-title', text: item.ruleTitle || item.skillLabel || 'Grammar & Syntax' }),
      el('p', { class: 'gr-rule-body', text: item.ruleBody || item.ruleSummary || 'Apply clear sentence boundaries, agreement, and syntax conventions.' }),
    ]);
    wrap.appendChild(ruleCard);

    // Compare the two texts in the reading order. Highlight only the changed
    // phrase, including a single punctuation change. Use text nodes throughout.
    var draft = beforeText || fullCompare || 'Read the draft.';
    var revised = afterText || fullCompare || 'Review the change.';
    var oldWords = draft.split(/\s+/);
    var newWords = revised.split(/\s+/);
    var start = 0;
    var end = newWords.length;
    var oldEnd = oldWords.length;
    while (start < end && start < oldEnd && oldWords[start] === newWords[start]) start++;
    while (end > start && oldEnd > start && oldWords[oldEnd - 1] === newWords[end - 1]) { end--; oldEnd--; }
    var fixedLine = el('p', { class: 'gr-model-text' });
    if (end > start) {
      if (start) fixedLine.appendChild(el('span', { text: newWords.slice(0, start).join(' ') + ' ' }));
      fixedLine.appendChild(el('mark', { text: newWords.slice(start, end).join(' ') }));
      if (end < newWords.length) fixedLine.appendChild(el('span', { text: ' ' + newWords.slice(end).join(' ') }));
    } else fixedLine.textContent = revised;
    var stage = el('div', { class: 'gr-model-stage' });
    var beforeBox = el('div', { class: 'gr-model-box gr-model-before', 'data-gram-model-before': '' }, [
      el('p', { class: 'gr-model-label', text: 'Draft' }),
      el('p', { class: 'gr-model-text', text: draft }),
    ]);
    var afterBox = el('div', { class: 'gr-model-box gr-model-after', 'data-gram-model-after': '', hidden: true }, [
      el('p', { class: 'gr-model-label', text: 'Draft' }),
      el('p', { class: 'gr-model-draft', text: draft }),
    ]);
    var gSvgDoc = ctx.root && ctx.root.ownerDocument;
    if (gSvgDoc && typeof gSvgDoc.createElementNS === 'function') {
      var ns = ['ht', 'tp', ':', '/', '/', 'www.', 'w3.org', '/2000/svg'].join('');
      var arrow = gSvgDoc.createElementNS(ns, 'svg');
      arrow.setAttribute('class', 'gr-bridge-svg');
      arrow.setAttribute('data-gram-bridge-svg', '1');
      arrow.setAttribute('viewBox', '0 0 24 24');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.setAttribute('focusable', 'false');
      var line = gSvgDoc.createElementNS(ns, 'path');
      line.setAttribute('d', 'M12 3v17M5 13l7 7 7-7');
      line.setAttribute('stroke', 'currentColor');
      line.setAttribute('stroke-width', '2');
      line.setAttribute('fill', 'none');
      arrow.appendChild(line);
      afterBox.appendChild(arrow);
    }
    afterBox.appendChild(el('p', { class: 'gr-model-label', text: 'Revision' }));
    afterBox.appendChild(fixedLine);
    stage.appendChild(beforeBox);
    stage.appendChild(afterBox);
    wrap.appendChild(stage);

    var startBtn = el('button', {
      type: 'button',
      class: 'gr-model-btn',
      'data-gram-model-start': '',
      disabled: true,
      'aria-disabled': 'true',
      hidden: true,
      text: 'Try a new sentence',
      on: {
        click: function () {
          if (!viewedFix || locked || (typeof ctx.isDone === 'function' && ctx.isDone())) return;
          locked = true;
          lockAll();
          if (typeof ctx.practice === 'function') {
            ctx.practice('read', 'Grammar rule model complete. Starting practice.', { advance: true });
          } else if (typeof ctx.answer === 'function') {
            ctx.answer('modeled', true, { correctText: 'Grammar rule model complete. Starting practice.' });
          }
        },
      },
    });

    function setShowingAfter(on, logSupport) {
      showingAfter = !!on;
      beforeBox.hidden = showingAfter;
      afterBox.hidden = !showingAfter;
      toggleBtn.setAttribute('aria-pressed', showingAfter ? 'true' : 'false');
      toggleBtn.textContent = showingAfter ? 'Show draft only' : 'Show revision';
      if (hearModel) {
        var excerpt = item.afterExcerpt && modelKeys && modelKeys.after;
        hearModel.textContent = showingAfter ? (excerpt ? '\u25B6 Hear revised phrase' : '\u25B6 Hear revision') : '\u25B6 Hear draft';
        hearModel.hidden = typeof ctx.deviceVoice !== 'function' && !(modelKeys && (showingAfter ? modelKeys.after : modelKeys.before));
      }
      if (showingAfter && !viewedFix) {
        viewedFix = true;
        if (logSupport && typeof ctx.support === 'function') ctx.support('model_viewed');
        startBtn.disabled = false;
        startBtn.hidden = false;
        startBtn.removeAttribute('aria-disabled');
        startBtn.className = 'primary gr-model-btn';
        toggleBtn.className = 'gr-model-btn';
      }
    }

    var toggleBtn = el('button', {
      type: 'button',
      class: 'primary gr-model-btn',
      'data-gram-model-toggle': '',
      'aria-pressed': 'false',
      text: 'Show revision',
      on: {
        click: function () {
          if (locked || (typeof ctx.isDone === 'function' && ctx.isDone())) return;
          setShowingAfter(!showingAfter, true);
          if (typeof ctx.announce === 'function') {
            ctx.announce(showingAfter
              ? ('Showing fixed version: ' + (afterText || fullCompare) + '. Choose Try a new sentence to start.')
              : ('Showing draft version: ' + beforeText));
          }
        },
      },
    });

    function lockAll() {
      toggleBtn.disabled = true;
      startBtn.disabled = true;
    }

    setShowingAfter(false, false);
    wrap.appendChild(el('div', { class: 'gr-actions' }, [toggleBtn, startBtn]));
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () {
        locked = true;
        setShowingAfter(true, false);
        lockAll();
      },
    };
  }

  function prepareGramModelCheck(raw) {
    return { item: Object.assign({}, raw, { practice: true, answer: 'modeled' }) };
  }

  function scoreGramModel() { return true; }

  // ---------------------------------------------------------------------------
  // Adapter 1: gram_spot (Spot the Error Segment + Pick the Fix)
  // ---------------------------------------------------------------------------
  function renderGramSpot(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var segs = Array.isArray(item.segments) ? item.segments : [];
    var fixChoices = Array.isArray(item.fixChoices) ? item.fixChoices : [];
    var errIdx = Number(item.errorIndex);
    var expectedFix = String(item.targetFix || '').trim();
    var expectedFull = String(item.target || (errIdx + '|' + expectedFix));
    var correction = !isCheck && ctx.readingDraft;
    var pickedSeg = correction && correction.value ? correction.value.segment : -1;
    var pickedIndex = correction && correction.value ? correction.value.fix : -1;
    var pickedFix = pickedIndex < 0 ? '' : String(fixChoices[pickedIndex]);
    var segBtns = [];
    var fixBtns = [];
    var letters = 'ABCDEFGH';
    var locked = false;

    var wrap = el('div', { class: 'gr-wrap', 'data-gram-spot': '' });
    var spotTransferActive = !isCheck && !!(ctx.sessionCache && ctx.sessionCache.gramTransferPending);
    var head = el('div', { class: 'gr-head' }, [
      el('span', { class: 'gr-badge', text: String(item.skillLabel || 'Spot & Fix').replace(/\s*\u00b7 Spot & Fix$/, '') }),
    ]);
    if (spotTransferActive) {
      head.appendChild(el('span', { class: 'gr-transfer-banner', 'data-transfer-check-badge': '1', text: 'After help \u00b7 Try this item' }));
    }
    var gSpotStreak = (!isCheck && ctx.sessionCache && Number(ctx.sessionCache.gramWinStreak)) || 0;
    if (gSpotStreak >= 2) {
      head.appendChild(el('span', { class: 'gr-streak-badge', 'data-win-streak-badge': String(gSpotStreak), text: '\u2726 ' + gSpotStreak + ' in a row' }));
    }
    var refDrawer = null;
    if (!isCheck) {
      var refOpen = false;
      var refBtn = el('button', {
        type: 'button',
        class: 'gr-ref-btn',
        'data-gr-ref-toggle': '',
        'aria-pressed': 'false',
        text: 'Syntax Reference',
        on: {
          click: function () {
            refOpen = !refOpen;
            refBtn.setAttribute('aria-pressed', refOpen ? 'true' : 'false');
            if (refDrawer) refDrawer.hidden = !refOpen;
            if (refOpen && typeof ctx.support === 'function') ctx.support('grammar_ref');
          },
        },
      });
      head.appendChild(refBtn);
      refDrawer = el('div', { class: 'gr-ref-drawer', 'data-gr-ref-drawer': '', role: 'region', 'aria-label': 'Grammar quick reference', hidden: true }, [
        el('p', { class: 'gr-ref-title', text: 'Quick-Reference Syntax Anchor (Practice Only)' }),
        el('div', { class: 'gr-ref-grid' }, [
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'FANBOYS' }), 'Comma + for, and, nor, but, or, yet, so joins 2 complete clauses.']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'Subordinators' }), 'After, although, as, when, while, until, before, because, if, since \u2192 comma after front clause.']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'Clause Check' }), 'Every sentence needs a Subject + Verb (complete thought); separate two complete thoughts with a period, semicolon (;), or comma + connecting word (so, and, but).']),
        ]),
      ]);
    }
    var hasSpotAudio = !!(!isCheck && item.itemAudioKey && typeof ctx.play === 'function');
    if ((hasSpotAudio || typeof ctx.deviceVoice === 'function') && !isCheck) {
      var speakSpotFallback = function () {
        if (typeof ctx.deviceVoice !== 'function') return;
        var v = ctx.deviceVoice('en-US');
        if (v && typeof v.speak === 'function') v.speak(segs.join(' '));
      };
      head.appendChild(el('button', {
        type: 'button',
        class: 'gr-hear',
        'data-gram-hear-item': '',
        text: '\u25B6 Hear sentence',
        on: {
          click: function () {
            ctx.support('readAloud');
            if (hasSpotAudio) {
              Promise.resolve(ctx.play(item.itemAudioKey)).then(function (ok) {
                if (!ok) speakSpotFallback();
              }).catch(function () { speakSpotFallback(); });
              return;
            }
            speakSpotFallback();
          },
        },
      }));
    }
    wrap.appendChild(head);
    if (refDrawer) wrap.appendChild(refDrawer);
    if (wrap._revCheckDrawer) wrap.appendChild(wrap._revCheckDrawer);
    if (wrap._connGuideDrawer) wrap.appendChild(wrap._connGuideDrawer);
    if (wrap._earTestDrawer) wrap.appendChild(wrap._earTestDrawer);
    if (wrap._punctTestDrawer) wrap.appendChild(wrap._punctTestDrawer);
    if (wrap._clauseHelperDrawer) wrap.appendChild(wrap._clauseHelperDrawer);
    wrap.appendChild(el('p', { class: 'gr-prompt', text: '1. Choose the part to edit.' }));
    if (item.prompt) wrap.appendChild(el('p', { class: 'gr-sub', text: item.prompt }));

    var spotPreview = !isCheck ? el('div', { class: 'gr-live-preview', 'data-gram-spot-preview': '', role: 'region', 'aria-label': 'Preview of sentence with your chosen fix', hidden: true }) : null;
    function paintSpotPreview() {
      if (!spotPreview) return;
      if (correction && !locked) correction.set({ segment: pickedSeg, fix: pickedIndex });
      if (pickedSeg < 0 || !pickedFix) { spotPreview.hidden = true; spotPreview.textContent = ''; return; }
      var fixedTokens = segs.map(function (t, ti) { return ti === pickedSeg ? pickedFix : String(t); });
      var fullFixed = fixedTokens.join(' ').replace(/\s+([,.;:!?])/g, '$1');
      spotPreview.textContent = '';
      var pHead = el('div', { class: 'gr-live-head' }, [
        el('p', { class: 'gr-live-title', text: 'Your revision' }),
        el('button', {
          type: 'button',
          class: 'gr-ref-btn',
          'data-gram-spot-ear': '',
          text: '\u25B6 Hear my edit',
          hidden: typeof ctx.deviceVoice !== 'function',
          on: {
            click: function () {
              if (typeof ctx.support === 'function') ctx.support('ear_test');
              if (typeof ctx.deviceVoice === 'function') {
                var v = ctx.deviceVoice('en-US');
                if (v && typeof v.speak === 'function') v.speak(fullFixed);
              }
              if (typeof ctx.announce === 'function') ctx.announce('Reading your edit aloud.');
            },
          },
        }),
      ]);
      var pBody = el('p', { class: 'gr-rule-body' });
      fixedTokens.forEach(function (tok, ti) {
        if (ti > 0) pBody.appendChild(ctx.root.ownerDocument.createTextNode(' '));
        if (ti === pickedSeg) pBody.appendChild(el('span', { class: 'gr-live-fixed', text: tok }));
        else pBody.appendChild(ctx.root.ownerDocument.createTextNode(tok));
      });
      spotPreview.appendChild(pHead);
      spotPreview.appendChild(pBody);
      spotPreview.hidden = false;
    }

    // Two tab stops for the sentence and its choices. Arrow keys move focus
    // without submitting a response or changing the learner's draft.
    function choiceKeys(row, buttons, selected) {
      var active = selected >= 0 && selected < buttons.length ? selected : 0;
      function setActive(index) {
        active = index;
        buttons.forEach(function (b, i) { b.tabIndex = i === index ? 0 : -1; });
      }
      setActive(active);
      buttons.forEach(function (button, i) {
        button.addEventListener('focus', function () { setActive(i); });
        button.addEventListener('click', function () { setActive(i); });
      });
      row.addEventListener('keydown', function (e) {
        if (locked || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey || e.isComposing) return;
        var next;
        if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = buttons.length - 1;
        else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (active + 1) % buttons.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (active + buttons.length - 1) % buttons.length;
        else return;
        if (!buttons[next]) return;
        e.preventDefault();
        e.stopPropagation();
        buttons[next].focus();
      });
    }

    var fixPrompt = el('p', { class: 'gr-prompt', 'data-gram-fix-prompt': '' });
    function updateChoices() {
      var selection = pickedSeg < 0 ? '' : String(segs[pickedSeg]);
      fixPrompt.textContent = selection && selection.length < 36
        ? '2. Replace “' + selection + '” with…'
        : '2. Choose the best replacement.';
      if (submitBtn) submitBtn.disabled = locked || pickedSeg < 0 || !pickedFix;
      if (noteEl) noteEl.textContent = pickedSeg < 0 && pickedFix ? 'Now choose the part of the sentence to edit.' : '';
    }
    var tokRow = el('div', { class: 'gr-sentence-box gr-tokens', role: 'toolbar', 'aria-label': 'Sentence. ' + segs.join(' ') + ' Use the arrow keys to move and Space to choose.' });
    segs.forEach(function (tok, idx) {
      var b = el('button', {
        type: 'button',
        class: 'gr-tok',
        'data-gram-tok': String(idx),
        'aria-pressed': pickedSeg === idx ? 'true' : 'false',
        text: String(tok),
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            pickedSeg = idx;
            updateChoices();
            segBtns.forEach(function (sb, si) {
              sb.setAttribute('aria-pressed', si === idx ? 'true' : 'false');
              sb.classList.remove('is-wrong');
            });
            paintSpotPreview();
          },
        },
      });
      segBtns.push(b);
      tokRow.appendChild(b);
    });
    choiceKeys(tokRow, segBtns, pickedSeg);
    wrap.appendChild(tokRow);
    wrap.appendChild(el('p', { class: 'gr-sub gr-key-help', text: 'Arrow keys move. Space selects. Tab moves to the next step.' }));

    wrap.appendChild(fixPrompt);
    var shortFixes = fixChoices.every(function (choice) { return String(choice).length <= 10; });
    var fixList = el('div', { class: shortFixes ? 'gr-choices gr-short-fixes' : 'gr-choices', role: 'toolbar', 'aria-label': 'Replacements. Use the arrow keys to move and Space to choose.' });
    fixChoices.forEach(function (fc, idx) {
      var btn = el('button', {
        type: 'button',
        class: 'gr-choice',
        'data-gram-fix': String(idx),
        'aria-pressed': pickedIndex === idx ? 'true' : 'false',
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            pickedFix = String(fc);
            pickedIndex = idx;
            updateChoices();
            fixBtns.forEach(function (fb, fi) {
              fb.setAttribute('aria-pressed', fi === idx ? 'true' : 'false');
              fb.className = 'gr-choice';
            });
            paintSpotPreview();
          },
        },
      }, [
        el('span', { class: 'gr-key', 'aria-hidden': 'true', text: letters.charAt(idx) || String(idx + 1) }),
        el('span', { text: String(fc) }),
      ]);
      fixBtns.push(btn);
      fixList.appendChild(btn);
    });
    choiceKeys(fixList, fixBtns, pickedIndex);
    wrap.appendChild(fixList);
    if (spotPreview) wrap.appendChild(spotPreview);

    var ruleSlot = el('div', { 'data-gr-rule': '', hidden: true });
    wrap.appendChild(ruleSlot);
    var rescueSlot = el('div', { 'data-gr-rescue-slot': '', hidden: true });
    var stepDownOn = !isCheck && item.adaptiveStepDown !== false;

    function showBridgeRescue(sc) {
      if (!stepDownOn) return;
      if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      var rb = item.rescueBridge && typeof item.rescueBridge === 'object' ? item.rescueBridge : {
        title: 'Bridge Reset \u00b7 Core Sentence Check',
        beforeAfter: 'Before: The stack of notebooks were on the table. -> After: The stack of notebooks was on the table.',
        cue: 'Cross out prepositional phrases ("of notebooks") to match the true singular subject ("stack") with "was."',
        checkPrompt: 'Quick check before resuming: Which sentence matches its true subject?',
        choices: ['The box of lab goggles is ready for period two.', 'The box of lab goggles are ready for period two.'],
        answerIndex: 0,
      };
      var rChoices = Array.isArray(rb.choices) && rb.choices.length >= 2 ? rb.choices.slice(0, 2) : ['The bus arrived late, so we hurried inside.', 'The bus arrived late, we hurried inside.'];
      var rAns = Number(rb.answerIndex) || 0;
      var rescueDone = false;
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var card = el('div', { class: 'gr-rescue', 'data-gram-rescue': '', role: 'region', 'aria-label': 'Bridge Rescue Mini-Card' });
      card.appendChild(el('div', { class: 'gr-rescue-head' }, [
        el('span', { class: 'gr-rescue-badge', text: 'Bridge Step-Down Rescue \u00b7 Not Scored' }),
      ]));
      var grBeatStage = 1;
      var grBeatLabels = ['1. Compare Draft \u2192 Fixed', '2. Apply Rule Clue', '3. Quick Sanity Check'];
      var grBeatNodes = grBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'gr-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      card.appendChild(el('ol', { class: 'gr-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step grammar rescue walkthrough' }, grBeatNodes));
      card.appendChild(el('p', { class: 'gr-rescue-title', text: rb.title || 'Bridge Reset \u00b7 Core Sentence Check' }));
      var exBox = el('p', { class: 'gr-rescue-ex gr-beat-focus', text: rb.beforeAfter || '' });
      card.appendChild(exBox);
      var cueBox = rb.cue ? el('p', { class: 'gr-rescue-cue', text: rb.cue }) : null;
      if (cueBox) card.appendChild(cueBox);
      var promptBox = el('p', { class: 'gr-rescue-cue', text: rb.checkPrompt || 'Quick 2-choice check before resuming:' });
      var beatBtn = el('button', {
        type: 'button',
        class: 'gr-beat-btn',
        'data-gram-rescue-beat-btn': '1',
        text: 'Next beat: See syntax clue \u2192',
        on: {
          click: function () {
            if (rescueDone) return;
            grBeatStage = grBeatStage < 3 ? (grBeatStage + 1) : 1;
            syncGrBeat();
          },
        },
      });
      card.appendChild(beatBtn);
      card.appendChild(promptBox);
      var statusEl = el('p', { class: 'gr-rescue-status', role: 'status', 'aria-live': 'polite', text: '' });
      var optsWrap = el('div', { class: 'gr-rescue-opts', role: 'group', 'aria-label': 'Quick Bridge sanity check' });
      var syncGrBeat = function () {
        grBeatNodes.forEach(function (bn, bi) {
          var n = bi + 1;
          var done = rescueDone || n < grBeatStage;
          var active = !rescueDone && n === grBeatStage;
          bn.className = 'gr-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + grBeatLabels[bi];
        });
        exBox.className = 'gr-rescue-ex' + (!rescueDone && grBeatStage === 1 ? ' gr-beat-focus' : '');
        if (cueBox) cueBox.className = 'gr-rescue-cue' + (!rescueDone && grBeatStage === 2 ? ' gr-beat-focus' : '');
        optsWrap.className = 'gr-rescue-opts' + (!rescueDone && grBeatStage === 3 ? ' gr-beat-focus' : '');
        if (rescueDone) {
          beatBtn.hidden = true;
        } else {
          beatBtn.textContent = grBeatStage === 1 ? 'Next beat: See syntax clue \u2192' : (grBeatStage === 2 ? 'Next beat: Try sanity check \u2192' : 'Replay from Beat 1');
        }
      };
      var rBtns = [];
      rChoices.forEach(function (ch, ci) {
        var b = el('button', {
          type: 'button',
          class: 'gr-choice gr-rescue-opt',
          'data-gram-rescue-opt': String(ci),
          on: {
            click: function () {
              if (rescueDone) return;
              if (ci === rAns) {
                rescueDone = true;
                if (sc) { sc.gramMissStreak = 0; sc.gramTransferPending = true; }
                if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                rBtns.forEach(function (rbBtn, rbi) {
                  rbBtn.disabled = true;
                  if (rbi === ci) rbBtn.className = 'gr-choice gr-rescue-opt is-right';
                });
                card.setAttribute('data-rescue-done', 'true');
                if (typeof syncGrBeat === 'function') syncGrBeat();
                statusEl.textContent = 'Bridge check complete. You are ready to resume practice.';
                if (typeof ctx.announce === 'function') ctx.announce(statusEl.textContent);
              } else {
                b.className = 'gr-choice gr-rescue-opt is-tried';
                b.setAttribute('aria-disabled', 'true');
                statusEl.textContent = 'Check the Bridge Before -> After rule above and try the other option.';
              }
            },
          },
        }, [
          el('span', { class: 'gr-key', 'aria-hidden': 'true', text: ci === 0 ? '1' : '2' }),
          el('span', { text: String(ch) }),
        ]);
        rBtns.push(b);
        optsWrap.appendChild(b);
      });
      card.appendChild(optsWrap);
      card.appendChild(statusEl);
      rescueSlot.appendChild(card);
    }

    function recordGramStreak(wasCorrect) {
      if (!stepDownOn) return;
      var sc = ctx.sessionCache && typeof ctx.sessionCache === 'object' ? ctx.sessionCache : null;
      if (!sc) return;
      if (wasCorrect) { sc.gramMissStreak = 0; sc.gramWinStreak = (Number(sc.gramWinStreak) || 0) + 1; return; }
      sc.gramWinStreak = 0;
      sc.gramMissStreak = (Number(sc.gramMissStreak) || 0) + 1;
      if (sc.gramMissStreak >= 2 && sc.gramMissStreak % 2 === 0) showBridgeRescue(sc);
    }

    function showRuleCard(full, showAnswer) {
      if (isCheck) return;
      ruleSlot.textContent = '';
      ruleSlot.hidden = false;
      var card = el('div', { class: 'gr-rule', role: 'status' });
      card.appendChild(el('p', { class: 'gr-rule-title', text: full ? (item.ruleTitle || 'How the rule works') : 'Clue for your next try' }));
      card.appendChild(el('p', { class: 'gr-rule-body', text: full ? (item.ruleBody || item.anchorCue || '') : (item.anchorCue || 'Check the highlighted structural spot in the sentence.') }));
      if (full && showAnswer) {
        var sentence = segs.slice();
        sentence[errIdx] = expectedFix;
        card.appendChild(el('p', { class: 'gr-rule-ex', text: 'Revised sentence: ' + sentence.join(' ').replace(/\s+([,.;:!?])/g, '$1') }));
        if (spotPreview) spotPreview.hidden = true;
      }
      ruleSlot.appendChild(card);
    }

    var noteEl = el('p', { class: 'gr-sub', role: 'status', text: '' });
    var submitBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-gram-submit': '',
      text: isCheck ? 'Record answer' : 'Check fix',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          if (pickedSeg < 0 || !pickedFix) {
            noteEl.textContent = 'Select BOTH the error word in Step 1 and the replacement in Step 2.';
            return;
          }
          noteEl.textContent = '';
          var resp = pickedSeg + '|' + pickedFix;
          if (isCheck) {
            locked = true;
            lockAll();
            ctx.answer(resp);
            return;
          }
          var ok = pickedSeg === errIdx && pickedFix.toLowerCase() === expectedFix.toLowerCase();
          var outcome = ctx.answer(resp, ok, {
            correctText: 'You found the part and fixed it.',
            retryText: pickedSeg === errIdx ? 'You found the right part. Try a different replacement.' : 'Look at the highlighted part. Choose it and try a replacement.',
            missedText: 'Read the revised sentence and the rule before moving on.',
          });
          if (outcome === 'correct') {
            locked = true;
            lockAll();
            if (segBtns[errIdx]) segBtns[errIdx].classList.add('is-right');
            showRuleCard(true);
            if (spotTransferActive && ctx.sessionCache) {
              ctx.sessionCache.gramTransferPending = false;
              if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
            }
            recordGramStreak(true);
          } else if (outcome === 'retry') {
            ctx.support('hint');
            if (segBtns[errIdx]) segBtns[errIdx].classList.add('is-anchor');
            if (pickedSeg !== errIdx && segBtns[pickedSeg]) segBtns[pickedSeg].classList.add('is-wrong');
            showRuleCard(false);
          } else if (outcome === 'missed') {
            locked = true;
            lockAll();
            ctx.support('rule_card_used');
            if (segBtns[errIdx]) segBtns[errIdx].classList.add('is-right');
            fixBtns.forEach(function (fb, fi) {
              var val = String(fixChoices[fi] || '').toLowerCase();
              fb.className = val === expectedFix.toLowerCase() ? 'gr-choice is-right' : (val === pickedFix.toLowerCase() ? 'gr-choice is-wrong' : 'gr-choice');
            });
            showRuleCard(true, true);
            recordGramStreak(false);
          }
        },
      },
    });

    function lockAll() {
      segBtns.forEach(function (b) { b.disabled = true; });
      fixBtns.forEach(function (b) { b.disabled = true; });
      submitBtn.disabled = true;
      if (!isCheck) submitBtn.hidden = true;
    }

    updateChoices();
    if (correction && correction.value) paintSpotPreview();
    wrap.appendChild(noteEl);
    wrap.appendChild(el('div', { class: 'gr-actions' }, [submitBtn]));
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () { locked = true; lockAll(); if (!isCheck) showRuleCard(true, true); },
    };
  }

  function prepareGramSpotCheck(raw) {
    var segs = Array.isArray(raw && raw.segments) ? raw.segments : [];
    var fixChoices = Array.isArray(raw && raw.fixChoices) ? raw.fixChoices : [];
    var target = String(raw && (raw.target || raw.answer) || '').trim();
    if (!segs.length || fixChoices.length < 2 || !target) return { missing: ['segments', 'fixChoices', 'target'] };
    return {
      item: {
        word: raw.word || 'gram_spot',
        skillLabel: raw.skillLabel || 'Spot & Fix',
        segments: segs,
        prompt: raw.prompt || '',
        fixChoices: fixChoices,
        answer: target,
      },
    };
  }

  function scoreGramSpot(response, answer) {
    return String(response || '').trim().toLowerCase() === String(answer || '').trim().toLowerCase();
  }

  // ---------------------------------------------------------------------------
  // Adapter 2: gram_clause_build (Clause & Connector Builder with Multi-Answer Support)
  // ---------------------------------------------------------------------------
  function renderGramClauseBuild(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var options = Array.isArray(item.options) ? item.options : [];
    var validAnswers = Array.isArray(item.validAnswers) && item.validAnswers.length
      ? item.validAnswers.map(function (a) { return String(a).trim().toLowerCase(); })
      : [String(item.target || '').trim().toLowerCase()];
    var letters = 'ABCDEFGH';
    var tried = Object.create(null);
    var buttons = [];
    var locked = false;

    var wrap = el('div', { class: 'gr-wrap', 'data-gram-clause': '' });
    var transferActive = !isCheck && ctx.sessionCache && ctx.sessionCache.gramTransferPending === true;
    var head = el('div', { class: 'gr-head' }, [
      el('span', { class: 'gr-badge', text: item.skillLabel || 'Clause & Connector Builder' }),
    ]);
    if (transferActive) {
      head.appendChild(el('span', { class: 'gr-transfer-badge', 'data-transfer-check-badge': '1', text: 'After help \u00b7 Try this item' }));
    }
    var gClStreak = (!isCheck && ctx.sessionCache && Number(ctx.sessionCache.gramWinStreak)) || 0;
    if (gClStreak >= 2) {
      head.appendChild(el('span', { class: 'gr-streak-badge', 'data-win-streak-badge': String(gClStreak), text: '\u2726 ' + gClStreak + ' in a row' }));
    }
    var refDrawer = null;
    if (!isCheck) {
      var refOpen = false;
      var refBtn = el('button', {
        type: 'button',
        class: 'gr-ref-btn',
        'data-gr-ref-toggle': '',
        'aria-pressed': 'false',
        text: 'Syntax Reference',
        on: {
          click: function () {
            refOpen = !refOpen;
            refBtn.setAttribute('aria-pressed', refOpen ? 'true' : 'false');
            if (refDrawer) refDrawer.hidden = !refOpen;
            if (refOpen && typeof ctx.support === 'function') ctx.support('grammar_ref');
          },
        },
      });
      head.appendChild(refBtn);
      refDrawer = el('div', { class: 'gr-ref-drawer', 'data-gr-ref-drawer': '', role: 'region', 'aria-label': 'Grammar quick reference', hidden: true }, [
        el('p', { class: 'gr-ref-title', text: 'Quick-Reference Syntax Anchor (Practice Only)' }),
        el('div', { class: 'gr-ref-grid' }, [
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'FANBOYS' }), 'Comma + for, and, nor, but, or, yet, so joins 2 complete clauses.']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'Subordinators' }), 'Although/while = contrast; because/since = cause; unless/if = condition.']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'Transitions' }), 'Use "; however," or ". However," between two full sentences\u2014never a bare comma.']),
        ]),
      ]);
      var connOpen = false;
      var connDrawer = el('div', { class: 'gr-clause-helper', 'data-gram-conn-guide': '', role: 'region', 'aria-label': 'Connector logical meaning guide', hidden: true }, [
        el('p', { class: 'gr-ref-title', text: 'Connector Meaning Map \u00b7 Match Logic First (Practice Only)' }),
        el('p', { class: 'gr-rule-body', text: 'CAUSE & EFFECT: because, since, so, therefore, consequently' }),
        el('p', { class: 'gr-rule-body', text: 'CONTRAST / SHIFT: although, whereas, while, yet, however, nevertheless' }),
        el('p', { class: 'gr-rule-body', text: 'CONDITION: if, unless, provided that  \u00b7  TIME / SEQUENCE: until, once, before, meanwhile' }),
      ]);
      var connBtn = el('button', {
        type: 'button',
        class: 'gr-ref-btn',
        'data-gram-conn-guide-btn': '',
        'aria-pressed': 'false',
        text: 'Connector Map',
        on: {
          click: function () {
            connOpen = !connOpen;
            connBtn.setAttribute('aria-pressed', connOpen ? 'true' : 'false');
            connDrawer.hidden = !connOpen;
            if (connOpen && typeof ctx.support === 'function') ctx.support('connector_guide');
          },
        },
      });
      head.appendChild(connBtn);
      wrap._connGuideDrawer = connDrawer;

      var earOpen = false;
      var earRows = options.map(function (opt, ei) {
        var combined = String(item.sentenceBefore || '') + String(opt) + String(item.sentenceAfter || '');
        var hearChoiceBtn = el('button', {
          type: 'button',
          class: 'gr-ref-btn',
          'data-gram-ear-hear': String(ei),
          text: '\u25B6 Hear ' + (letters.charAt(ei) || String(ei + 1)),
          on: {
            click: function () {
              if (typeof ctx.support === 'function') ctx.support('ear_test');
              if (typeof ctx.deviceVoice === 'function') {
                var v = ctx.deviceVoice('en-US');
                if (v && typeof v.speak === 'function') v.speak(combined);
              }
              if (typeof ctx.announce === 'function') ctx.announce('Listening to option ' + (letters.charAt(ei) || String(ei + 1)) + '.');
            },
          },
        });
        return el('div', { class: 'gr-ear-row' }, [
          el('p', { class: 'gr-ear-sent', text: (letters.charAt(ei) || String(ei + 1)) + ') ' + combined }),
          hearChoiceBtn,
        ]);
      });
      var earDrawer = el('div', { class: 'gr-clause-helper', 'data-gram-ear-test-drawer': '', role: 'region', 'aria-label': 'Sentence Ear Test preview', hidden: true }, [
        el('p', { class: 'gr-ref-title', text: 'Sentence Ear Test \u00b7 Listen for Logic, Rhythm & Double-Contrast Traps (Practice Only)' }),
      ].concat(earRows));
      var earBtn = el('button', {
        type: 'button',
        class: 'gr-ref-btn',
        'data-gram-ear-test-btn': '',
        'aria-pressed': 'false',
        text: 'Ear Test',
        on: {
          click: function () {
            earOpen = !earOpen;
            earBtn.setAttribute('aria-pressed', earOpen ? 'true' : 'false');
            earDrawer.hidden = !earOpen;
            if (earOpen && typeof ctx.support === 'function') ctx.support('ear_test');
          },
        },
      });
      head.appendChild(earBtn);
      wrap._earTestDrawer = earDrawer;
    }
    var hasClauseBuildAudio = !!(!isCheck && item.itemAudioKey && typeof ctx.play === 'function');
    if ((hasClauseBuildAudio || typeof ctx.deviceVoice === 'function') && !isCheck) {
      var speakClauseBuildFallback = function () {
        if (typeof ctx.deviceVoice !== 'function') return;
        var v = ctx.deviceVoice('en-US');
        if (v && typeof v.speak === 'function') v.speak((item.sentenceBefore || '') + ' blank ' + (item.sentenceAfter || ''));
      };
      head.appendChild(el('button', {
        type: 'button',
        class: 'gr-hear',
        'data-gram-hear-item': '',
        text: '\u25B6 Hear sentence',
        on: {
          click: function () {
            ctx.support('readAloud');
            if (hasClauseBuildAudio) {
              Promise.resolve(ctx.play(item.itemAudioKey)).then(function (ok) {
                if (!ok) speakClauseBuildFallback();
              }).catch(function () { speakClauseBuildFallback(); });
              return;
            }
            speakClauseBuildFallback();
          },
        },
      }));
    }
    wrap.appendChild(head);
    if (refDrawer) wrap.appendChild(refDrawer);
    if (wrap._revCheckDrawer) wrap.appendChild(wrap._revCheckDrawer);
    if (wrap._connGuideDrawer) wrap.appendChild(wrap._connGuideDrawer);
    if (wrap._earTestDrawer) wrap.appendChild(wrap._earTestDrawer);
    if (wrap._punctTestDrawer) wrap.appendChild(wrap._punctTestDrawer);
    if (wrap._clauseHelperDrawer) wrap.appendChild(wrap._clauseHelperDrawer);
    wrap.appendChild(el('p', { class: 'gr-prompt', text: item.prompt || 'Choose the connector, phrase, or punctuation that completes the sentence.' }));

    var sentBox = el('p', { class: 'gr-sentence-box' });
    var blankSpan = el('span', { class: 'gr-blank', text: '________' });
    if (item.sentenceBefore) sentBox.appendChild(ctx.root.ownerDocument.createTextNode(item.sentenceBefore));
    sentBox.appendChild(blankSpan);
    if (item.sentenceAfter) sentBox.appendChild(ctx.root.ownerDocument.createTextNode(item.sentenceAfter));
    wrap.appendChild(sentBox);

    var ruleSlot = el('div', { 'data-gr-rule': '', hidden: true });
    wrap.appendChild(ruleSlot);

    function showRuleCard(full) {
      if (isCheck) return;
      ruleSlot.textContent = '';
      ruleSlot.hidden = false;
      var card = el('div', { class: 'gr-rule', role: 'status' });
      card.appendChild(el('p', { class: 'gr-rule-title', text: full ? ('Grammar Rule Card \u00b7 ' + (item.ruleTitle || 'Syntax Rule')) : 'Connector Clue (Try Again)' }));
      card.appendChild(el('p', { class: 'gr-rule-body', text: full ? (item.ruleBody || item.anchorCue || '') : (item.anchorCue || 'Check how the two parts of the sentence relate logically.') }));
      if (full && item.beforeAfter) card.appendChild(el('p', { class: 'gr-rule-ex', text: item.beforeAfter }));
      ruleSlot.appendChild(card);
    }

    var list = el('div', { class: 'gr-choices', role: 'group', 'aria-label': 'Connector and clause choices' });
    options.forEach(function (opt, idx) {
      var shortcutL = letters.charAt(idx) || '';
      var btn = el('button', {
        type: 'button',
        class: 'gr-choice',
        'data-gram-opt': String(idx),
        'aria-keyshortcuts': shortcutL ? (shortcutL + ' ' + (idx + 1)) : String(idx + 1),
        title: shortcutL ? ('Shortcut: ' + shortcutL + ' or ' + (idx + 1)) : ('Shortcut: ' + (idx + 1)),
        on: {
          click: function () {
            if (locked || ctx.isDone() || tried[idx]) return;
            var picked = String(opt).trim();
            blankSpan.textContent = picked || '(no punctuation)';
            if (isCheck) {
              locked = true;
              buttons.forEach(function (b, bi) { b.disabled = true; if (bi === idx) b.setAttribute('aria-pressed', 'true'); });
              ctx.answer(picked);
              return;
            }
            var ok = validAnswers.indexOf(picked.toLowerCase()) >= 0;
            var outcome = ctx.answer(picked, ok, {
              choiceIndex: idx,
              correctText: 'Clean syntax. That fits the sentence structure.',
              retryText: 'Not quite. Read the structural clue below and try another choice.',
              missedText: 'See the Grammar Rule Card below.',
            });
            if (outcome === 'correct') {
              locked = true;
              buttons.forEach(function (b, bi) { b.disabled = true; if (bi === idx) b.className = 'gr-choice is-right'; });
              showRuleCard(true);
              if (transferActive && ctx.sessionCache) {
                ctx.sessionCache.gramTransferPending = false;
                if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
              }
              recordGramStreak(true);
            } else if (outcome === 'retry') {
              ctx.support('hint');
              markTried();
            } else if (outcome === 'missed') {
              locked = true;
              ctx.support('rule_card_used');
              blankSpan.textContent = item.target || options[0];
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                var val = String(options[bi] || '').trim().toLowerCase();
                if (validAnswers.indexOf(val) >= 0) b.className = 'gr-choice is-right';
                else if (bi === idx) b.className = 'gr-choice is-wrong';
              });
              showRuleCard(true);
              recordGramStreak(false);
            }
          },
        },
      }, [
        el('span', { class: 'gr-key', 'aria-hidden': 'true', text: letters.charAt(idx) || String(idx + 1) }),
        el('span', { text: String(opt).trim() ? String(opt) : '(no punctuation)' }),
      ]);
      function markTried() {
        tried[idx] = true;
        btn.className = 'gr-choice is-tried';
        btn.setAttribute('aria-disabled', 'true');
        showRuleCard(false);
      }
      if (ctx.triedChoice && ctx.triedChoice(idx)) markTried();
      buttons.push(btn);
      list.appendChild(btn);
    });
    var rescueSlot = el('div', { 'data-gr-rescue-slot': '', hidden: true });
    var stepDownOn = !isCheck && item.adaptiveStepDown !== false;
    function showBridgeRescue(sc) {
      if (!stepDownOn) return;
      if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      var rb = item.rescueBridge && typeof item.rescueBridge === 'object' ? item.rescueBridge : {
        title: 'Bridge Reset \u00b7 Complete Clause Check',
        beforeAfter: 'Before: The bus arrived late, we still made period one. -> After: The bus arrived late, but we still made period one.',
        cue: 'Join two complete thoughts with a comma PLUS a coordinating conjunction (, so / , and / , but).',
        checkPrompt: 'Quick check before resuming: Which sentence joins two clauses cleanly?',
        choices: ['Rain soaked the field, so practice moved indoors.', 'Rain soaked the field, practice moved indoors.'],
        answerIndex: 0,
      };
      var rChoices = Array.isArray(rb.choices) && rb.choices.length >= 2 ? rb.choices.slice(0, 2) : ['Rain soaked the field, so practice moved indoors.', 'Rain soaked the field, practice moved indoors.'];
      var rAns = Number(rb.answerIndex) || 0;
      var rescueDone = false;
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var card = el('div', { class: 'gr-rescue', 'data-gram-rescue': '', role: 'region', 'aria-label': 'Bridge Rescue Mini-Card' });
      card.appendChild(el('div', { class: 'gr-rescue-head' }, [
        el('span', { class: 'gr-rescue-badge', text: 'Bridge Step-Down Rescue \u00b7 Not Scored' }),
      ]));
      var grBeatStage = 1;
      var grBeatLabels = ['1. Compare Draft \u2192 Fixed', '2. Apply Rule Clue', '3. Quick Sanity Check'];
      var grBeatNodes = grBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'gr-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      card.appendChild(el('ol', { class: 'gr-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step grammar rescue walkthrough' }, grBeatNodes));
      card.appendChild(el('p', { class: 'gr-rescue-title', text: rb.title || 'Bridge Reset \u00b7 Complete Clause Check' }));
      var exBox = el('p', { class: 'gr-rescue-ex gr-beat-focus', text: rb.beforeAfter || '' });
      card.appendChild(exBox);
      var cueBox = rb.cue ? el('p', { class: 'gr-rescue-cue', text: rb.cue }) : null;
      if (cueBox) card.appendChild(cueBox);
      var promptBox = el('p', { class: 'gr-rescue-cue', text: rb.checkPrompt || 'Quick 2-choice check before resuming:' });
      var beatBtn = el('button', {
        type: 'button',
        class: 'gr-beat-btn',
        'data-gram-rescue-beat-btn': '1',
        text: 'Next beat: See syntax clue \u2192',
        on: { click: function () { if (rescueDone) return; grBeatStage = grBeatStage < 3 ? (grBeatStage + 1) : 1; syncGrBeat(); } },
      });
      card.appendChild(beatBtn);
      card.appendChild(promptBox);
      var statusEl = el('p', { class: 'gr-rescue-status', role: 'status', 'aria-live': 'polite', text: '' });
      var optsWrap = el('div', { class: 'gr-rescue-opts', role: 'group', 'aria-label': 'Quick Bridge sanity check' });
      var syncGrBeat = function () {
        grBeatNodes.forEach(function (bn, bi) {
          var n = bi + 1;
          var done = rescueDone || n < grBeatStage;
          var active = !rescueDone && n === grBeatStage;
          bn.className = 'gr-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + grBeatLabels[bi];
        });
        exBox.className = 'gr-rescue-ex' + (!rescueDone && grBeatStage === 1 ? ' gr-beat-focus' : '');
        if (cueBox) cueBox.className = 'gr-rescue-cue' + (!rescueDone && grBeatStage === 2 ? ' gr-beat-focus' : '');
        optsWrap.className = 'gr-rescue-opts' + (!rescueDone && grBeatStage === 3 ? ' gr-beat-focus' : '');
        if (rescueDone) beatBtn.hidden = true;
        else beatBtn.textContent = grBeatStage === 1 ? 'Next beat: See syntax clue \u2192' : (grBeatStage === 2 ? 'Next beat: Try sanity check \u2192' : 'Replay from Beat 1');
      };
      var rBtns = [];
      rChoices.forEach(function (ch, ci) {
        var b = el('button', {
          type: 'button',
          class: 'gr-choice gr-rescue-opt',
          'data-gram-rescue-opt': String(ci),
          on: {
            click: function () {
              if (rescueDone) return;
              if (ci === rAns) {
                rescueDone = true;
                if (sc) { sc.gramMissStreak = 0; sc.gramTransferPending = true; }
                if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                rBtns.forEach(function (rbBtn, rbi) {
                  rbBtn.disabled = true;
                  if (rbi === ci) rbBtn.className = 'gr-choice gr-rescue-opt is-right';
                });
                card.setAttribute('data-rescue-done', 'true');
                if (typeof syncGrBeat === 'function') syncGrBeat();
                statusEl.textContent = 'Bridge check complete. You are ready to resume practice.';
                if (typeof ctx.announce === 'function') ctx.announce(statusEl.textContent);
              } else {
                b.className = 'gr-choice gr-rescue-opt is-tried';
                b.setAttribute('aria-disabled', 'true');
                statusEl.textContent = 'Check the Bridge Before -> After rule above and try the other option.';
              }
            },
          },
        }, [
          el('span', { class: 'gr-key', 'aria-hidden': 'true', text: ci === 0 ? '1' : '2' }),
          el('span', { text: String(ch) }),
        ]);
        rBtns.push(b);
        optsWrap.appendChild(b);
      });
      card.appendChild(optsWrap);
      card.appendChild(statusEl);
      rescueSlot.appendChild(card);
    }
    function recordGramStreak(wasCorrect) {
      if (!stepDownOn) return;
      var sc = ctx.sessionCache && typeof ctx.sessionCache === 'object' ? ctx.sessionCache : null;
      if (!sc) return;
      if (wasCorrect) { sc.gramMissStreak = 0; sc.gramWinStreak = (Number(sc.gramWinStreak) || 0) + 1; return; }
      sc.gramWinStreak = 0;
      sc.gramMissStreak = (Number(sc.gramMissStreak) || 0) + 1;
      if (sc.gramMissStreak >= 2 && sc.gramMissStreak % 2 === 0) showBridgeRescue(sc);
    }
    wrap.appendChild(list);
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    var kbDoc = (wrap.ownerDocument) || (typeof document !== 'undefined' ? document : null);
    function onGramKey(e) {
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
    if (kbDoc && typeof kbDoc.addEventListener === 'function') kbDoc.addEventListener('keydown', onGramKey);
    function cleanupGramKey() { if (kbDoc && typeof kbDoc.removeEventListener === 'function') kbDoc.removeEventListener('keydown', onGramKey); }

    return {
      stop: function (lock) { cleanupGramKey(); if (lock !== false) { locked = true; buttons.forEach(function (b) { b.disabled = true; }); } },
      reveal: function () { cleanupGramKey(); locked = true; buttons.forEach(function (b) { b.disabled = true; }); if (!isCheck) showRuleCard(true); },
    };
  }

  function prepareGramClauseCheck(raw) {
    var options = Array.isArray(raw && raw.options) ? raw.options.slice(0, 6) : [];
    var target = String(raw && (raw.target || raw.answer) || '').trim();
    if (options.length < 2 || !target) return { missing: ['options', 'target'] };
    return {
      item: {
        word: raw.word || 'gram_clause_build',
        skillLabel: raw.skillLabel || 'Clause & Connector Builder',
        prompt: raw.prompt || '',
        sentenceBefore: raw.sentenceBefore || '',
        sentenceAfter: raw.sentenceAfter || '',
        options: options,
        answer: target,
        altAnswers: Array.isArray(raw.validAnswers) ? raw.validAnswers.map(function (a) { return String(a).trim().toLowerCase(); }) : [],
      },
    };
  }

  function scoreGramClause(response, answer, item) {
    var r = String(response || '').trim().toLowerCase();
    if (!r) return false;
    if (r === String(answer || '').trim().toLowerCase()) return true;
    if (item && Array.isArray(item.altAnswers) && item.altAnswers.indexOf(r) >= 0) return true;
    return false;
  }

  // ---------------------------------------------------------------------------
  // Adapter 3: gram_choice (Academic Revision Choice)
  // ---------------------------------------------------------------------------
  function renderGramChoice(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var expected = String(item.target || '').trim();
    var letters = 'ABCDEFGH';
    var tried = Object.create(null);
    var buttons = [];
    var locked = false;

    var wrap = el('div', { class: 'gr-wrap', 'data-gram-choice': '' });
    var head = el('div', { class: 'gr-head' }, [
      el('span', { class: 'gr-badge', text: item.skillLabel || 'Academic Revision' }),
    ]);
    var transferActive = !isCheck && !!(ctx.sessionCache && ctx.sessionCache.gramTransferPending);
    if (transferActive) {
      head.appendChild(el('span', { class: 'gr-transfer-banner', 'data-transfer-check-badge': '', text: 'After help \u00b7 Try this item' }));
    }
    var gChStreak = (!isCheck && ctx.sessionCache && Number(ctx.sessionCache.gramWinStreak)) || 0;
    if (gChStreak >= 2) {
      head.appendChild(el('span', { class: 'gr-streak-badge', 'data-win-streak-badge': String(gChStreak), text: '\u2726 ' + gChStreak + ' in a row' }));
    }
    var refDrawer = null;
    if (!isCheck) {
      var refOpen = false;
      var refBtn = el('button', {
        type: 'button',
        class: 'gr-ref-btn',
        'data-gr-ref-toggle': '',
        'aria-pressed': 'false',
        text: 'Syntax Reference',
        on: {
          click: function () {
            refOpen = !refOpen;
            refBtn.setAttribute('aria-pressed', refOpen ? 'true' : 'false');
            if (refDrawer) refDrawer.hidden = !refOpen;
            if (refOpen && typeof ctx.support === 'function') ctx.support('grammar_ref');
          },
        },
      });
      head.appendChild(refBtn);
      refDrawer = el('div', { class: 'gr-ref-drawer', 'data-gr-ref-drawer': '', role: 'region', 'aria-label': 'Grammar quick reference', hidden: true }, [
        el('p', { class: 'gr-ref-title', text: 'Quick-Reference Syntax Anchor (Practice Only)' }),
        el('div', { class: 'gr-ref-grid' }, [
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'Modifiers' }), 'Place an introductory phrase right next to the noun it actually describes.']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'Parallelism' }), 'Match verb forms and structures in a list (reading, writing, and revising).']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'Concision' }), 'Cut filler words while keeping exact meaning and active voice.']),
        ]),
      ]);
      var revOpen = false;
      var revDrawer = el('div', { class: 'gr-clause-helper', 'data-gram-rev-check': '', role: 'region', 'aria-label': 'Three-point academic revision check', hidden: true }, [
        el('p', { class: 'gr-ref-title', text: '3-Point Academic Revision Check (Practice Only)' }),
        el('p', { class: 'gr-rule-body', text: '1) Modifier Check: Does an opening phrase ("After checking the data, ...") immediately touch the person or noun doing that action?' }),
        el('p', { class: 'gr-rule-body', text: '2) Parallel Match: Do paired or listed items share the exact same form (e.g., to test, to record, and to compare)?' }),
        el('p', { class: 'gr-rule-body', text: '3) Active & Concise: Cut filler ("due to the fact that" -> "because") and let the true subject perform the verb.' }),
      ]);
      var revBtn = el('button', {
        type: 'button',
        class: 'gr-ref-btn',
        'data-gram-rev-check-btn': '',
        'aria-pressed': 'false',
        text: 'Revision Check',
        on: {
          click: function () {
            revOpen = !revOpen;
            revBtn.setAttribute('aria-pressed', revOpen ? 'true' : 'false');
            revDrawer.hidden = !revOpen;
            if (revOpen && typeof ctx.support === 'function') ctx.support('revision_check');
          },
        },
      });
      head.appendChild(revBtn);
      wrap._revCheckDrawer = revDrawer;
    }
    var hasChoiceAudio = !!(!isCheck && item.itemAudioKey && typeof ctx.play === 'function');
    if ((hasChoiceAudio || typeof ctx.deviceVoice === 'function') && !isCheck && item.original) {
      var speakChoiceFallback = function () {
        if (typeof ctx.deviceVoice !== 'function') return;
        var v = ctx.deviceVoice('en-US');
        if (v && typeof v.speak === 'function') v.speak(item.original);
      };
      head.appendChild(el('button', {
        type: 'button',
        class: 'gr-hear',
        'data-gram-hear-item': '',
        text: '\u25B6 Hear draft',
        on: {
          click: function () {
            ctx.support('readAloud');
            if (hasChoiceAudio) {
              Promise.resolve(ctx.play(item.itemAudioKey)).then(function (ok) {
                if (!ok) speakChoiceFallback();
              }).catch(function () { speakChoiceFallback(); });
              return;
            }
            speakChoiceFallback();
          },
        },
      }));
    }
    wrap.appendChild(head);
    if (refDrawer) wrap.appendChild(refDrawer);
    if (wrap._revCheckDrawer) wrap.appendChild(wrap._revCheckDrawer);
    if (wrap._connGuideDrawer) wrap.appendChild(wrap._connGuideDrawer);
    if (wrap._earTestDrawer) wrap.appendChild(wrap._earTestDrawer);
    if (wrap._punctTestDrawer) wrap.appendChild(wrap._punctTestDrawer);
    if (wrap._clauseHelperDrawer) wrap.appendChild(wrap._clauseHelperDrawer);
    wrap.appendChild(el('p', { class: 'gr-prompt', text: item.prompt || 'Choose the clearest, most grammatically sound option.' }));
    if (item.original) {
      wrap.appendChild(el('p', { class: 'gr-sentence-box', text: item.original }));
    }

    var ruleSlot = el('div', { 'data-gr-rule': '', hidden: true });
    wrap.appendChild(ruleSlot);

    function showRuleCard(full) {
      if (isCheck) return;
      ruleSlot.textContent = '';
      ruleSlot.hidden = false;
      var card = el('div', { class: 'gr-rule', role: 'status' });
      card.appendChild(el('p', { class: 'gr-rule-title', text: full ? ('Grammar Rule Card \u00b7 ' + (item.ruleTitle || 'Syntax Rule')) : 'Revision Clue (Try Again)' }));
      card.appendChild(el('p', { class: 'gr-rule-body', text: full ? (item.ruleBody || item.anchorCue || '') : (item.anchorCue || 'Check agreement, clarity, and clause boundaries.') }));
      if (full && item.beforeAfter) card.appendChild(el('p', { class: 'gr-rule-ex', text: item.beforeAfter }));
      ruleSlot.appendChild(card);
    }

    var list = el('div', { class: 'gr-choices', role: 'group', 'aria-label': 'Revision choices' });
    choices.forEach(function (ch, idx) {
      var shortcutL = letters.charAt(idx) || '';
      var btn = el('button', {
        type: 'button',
        class: 'gr-choice',
        'data-gram-choice-btn': String(idx),
        'aria-keyshortcuts': shortcutL ? (shortcutL + ' ' + (idx + 1)) : String(idx + 1),
        title: shortcutL ? ('Shortcut: ' + shortcutL + ' or ' + (idx + 1)) : ('Shortcut: ' + (idx + 1)),
        on: {
          click: function () {
            if (locked || ctx.isDone() || tried[idx]) return;
            if (isCheck) {
              locked = true;
              buttons.forEach(function (b, bi) { b.disabled = true; if (bi === idx) b.setAttribute('aria-pressed', 'true'); });
              ctx.answer(String(ch));
              return;
            }
            var ok = String(ch).trim().toLowerCase() === expected.toLowerCase();
            var outcome = ctx.answer(String(ch), ok, {
              choiceIndex: idx,
              correctText: 'Strong revision. Clear and grammatically sound.',
              retryText: 'Not quite. Read the structural clue and try another option.',
              missedText: 'Review the Grammar Rule Card below.',
            });
            if (outcome === 'correct') {
              locked = true;
              buttons.forEach(function (b, bi) { b.disabled = true; if (bi === idx) b.className = 'gr-choice is-right'; });
              showRuleCard(true);
              if (transferActive && ctx.sessionCache) {
                ctx.sessionCache.gramTransferPending = false;
                if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
              }
              recordGramStreak(true);
            } else if (outcome === 'retry') {
              ctx.support('hint');
              markTried();
            } else if (outcome === 'missed') {
              locked = true;
              ctx.support('rule_card_used');
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                var val = String(choices[bi] || '').trim().toLowerCase();
                if (val === expected.toLowerCase()) b.className = 'gr-choice is-right';
                else if (bi === idx) b.className = 'gr-choice is-wrong';
              });
              showRuleCard(true);
              recordGramStreak(false);
            }
          },
        },
      }, [
        el('span', { class: 'gr-key', 'aria-hidden': 'true', text: letters.charAt(idx) || String(idx + 1) }),
        el('span', { text: String(ch) }),
      ]);
      function markTried() {
        tried[idx] = true;
        btn.className = 'gr-choice is-tried';
        btn.setAttribute('aria-disabled', 'true');
        showRuleCard(false);
      }
      if (ctx.triedChoice && ctx.triedChoice(idx)) markTried();
      buttons.push(btn);
      list.appendChild(btn);
    });
    var rescueSlot = el('div', { 'data-gr-rescue-slot': '', hidden: true });
    var stepDownOn = !isCheck && item.adaptiveStepDown !== false;
    function showBridgeRescue(sc) {
      if (!stepDownOn) return;
      if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      var rb = item.rescueBridge && typeof item.rescueBridge === 'object' ? item.rescueBridge : {
        title: 'Bridge Reset \u00b7 Adverb & Verb Check',
        beforeAfter: 'Before: The sensor records temperature quick. -> After: The sensor records temperature quickly.',
        cue: 'Adjectives describe nouns (a quick reading); adverbs (-ly) describe action verbs (records quickly).',
        checkPrompt: 'Quick check before resuming: Which sentence modifies the verb accurately?',
        choices: ['The crew worked carefully around the cables.', 'The crew worked careful around the cables.'],
        answerIndex: 0,
      };
      var rChoices = Array.isArray(rb.choices) && rb.choices.length >= 2 ? rb.choices.slice(0, 2) : ['The crew worked carefully around the cables.', 'The crew worked careful around the cables.'];
      var rAns = Number(rb.answerIndex) || 0;
      var rescueDone = false;
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var card = el('div', { class: 'gr-rescue', 'data-gram-rescue': '', role: 'region', 'aria-label': 'Bridge Rescue Mini-Card' });
      card.appendChild(el('div', { class: 'gr-rescue-head' }, [
        el('span', { class: 'gr-rescue-badge', text: 'Bridge Step-Down Rescue \u00b7 Not Scored' }),
      ]));
      var grBeatStage = 1;
      var grBeatLabels = ['1. Compare Draft \u2192 Fixed', '2. Apply Rule Clue', '3. Quick Sanity Check'];
      var grBeatNodes = grBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'gr-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      card.appendChild(el('ol', { class: 'gr-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step grammar rescue walkthrough' }, grBeatNodes));
      card.appendChild(el('p', { class: 'gr-rescue-title', text: rb.title || 'Bridge Reset \u00b7 Adverb & Verb Check' }));
      var exBox = el('p', { class: 'gr-rescue-ex gr-beat-focus', text: rb.beforeAfter || '' });
      card.appendChild(exBox);
      var cueBox = rb.cue ? el('p', { class: 'gr-rescue-cue', text: rb.cue }) : null;
      if (cueBox) card.appendChild(cueBox);
      var promptBox = el('p', { class: 'gr-rescue-cue', text: rb.checkPrompt || 'Quick 2-choice check before resuming:' });
      var beatBtn = el('button', {
        type: 'button',
        class: 'gr-beat-btn',
        'data-gram-rescue-beat-btn': '1',
        text: 'Next beat: See syntax clue \u2192',
        on: { click: function () { if (rescueDone) return; grBeatStage = grBeatStage < 3 ? (grBeatStage + 1) : 1; syncGrBeat(); } },
      });
      card.appendChild(beatBtn);
      card.appendChild(promptBox);
      var statusEl = el('p', { class: 'gr-rescue-status', role: 'status', 'aria-live': 'polite', text: '' });
      var optsWrap = el('div', { class: 'gr-rescue-opts', role: 'group', 'aria-label': 'Quick Bridge sanity check' });
      var syncGrBeat = function () {
        grBeatNodes.forEach(function (bn, bi) {
          var n = bi + 1;
          var done = rescueDone || n < grBeatStage;
          var active = !rescueDone && n === grBeatStage;
          bn.className = 'gr-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + grBeatLabels[bi];
        });
        exBox.className = 'gr-rescue-ex' + (!rescueDone && grBeatStage === 1 ? ' gr-beat-focus' : '');
        if (cueBox) cueBox.className = 'gr-rescue-cue' + (!rescueDone && grBeatStage === 2 ? ' gr-beat-focus' : '');
        optsWrap.className = 'gr-rescue-opts' + (!rescueDone && grBeatStage === 3 ? ' gr-beat-focus' : '');
        if (rescueDone) beatBtn.hidden = true;
        else beatBtn.textContent = grBeatStage === 1 ? 'Next beat: See syntax clue \u2192' : (grBeatStage === 2 ? 'Next beat: Try sanity check \u2192' : 'Replay from Beat 1');
      };
      var rBtns = [];
      rChoices.forEach(function (chOpt, ci) {
        var b = el('button', {
          type: 'button',
          class: 'gr-choice gr-rescue-opt',
          'data-gram-rescue-opt': String(ci),
          on: {
            click: function () {
              if (rescueDone) return;
              if (ci === rAns) {
                rescueDone = true;
                if (sc) { sc.gramMissStreak = 0; sc.gramTransferPending = true; }
                if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                rBtns.forEach(function (rbBtn, rbi) {
                  rbBtn.disabled = true;
                  if (rbi === ci) rbBtn.className = 'gr-choice gr-rescue-opt is-right';
                });
                card.setAttribute('data-rescue-done', 'true');
                if (typeof syncGrBeat === 'function') syncGrBeat();
                statusEl.textContent = 'Bridge check complete. You are ready to resume practice.';
                if (typeof ctx.announce === 'function') ctx.announce(statusEl.textContent);
              } else {
                b.className = 'gr-choice gr-rescue-opt is-tried';
                b.setAttribute('aria-disabled', 'true');
                statusEl.textContent = 'Check the Bridge Before -> After rule above and try the other option.';
              }
            },
          },
        }, [
          el('span', { class: 'gr-key', 'aria-hidden': 'true', text: ci === 0 ? '1' : '2' }),
          el('span', { text: String(chOpt) }),
        ]);
        rBtns.push(b);
        optsWrap.appendChild(b);
      });
      card.appendChild(optsWrap);
      card.appendChild(statusEl);
      rescueSlot.appendChild(card);
    }
    function recordGramStreak(wasCorrect) {
      if (!stepDownOn) return;
      var sc = ctx.sessionCache && typeof ctx.sessionCache === 'object' ? ctx.sessionCache : null;
      if (!sc) return;
      if (wasCorrect) { sc.gramMissStreak = 0; sc.gramWinStreak = (Number(sc.gramWinStreak) || 0) + 1; return; }
      sc.gramWinStreak = 0;
      sc.gramMissStreak = (Number(sc.gramMissStreak) || 0) + 1;
      if (sc.gramMissStreak >= 2 && sc.gramMissStreak % 2 === 0) showBridgeRescue(sc);
    }
    wrap.appendChild(list);
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    var kbDoc = (wrap.ownerDocument) || (typeof document !== 'undefined' ? document : null);
    function onGramKey(e) {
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
    if (kbDoc && typeof kbDoc.addEventListener === 'function') kbDoc.addEventListener('keydown', onGramKey);
    function cleanupGramKey() { if (kbDoc && typeof kbDoc.removeEventListener === 'function') kbDoc.removeEventListener('keydown', onGramKey); }

    return {
      stop: function (lock) { cleanupGramKey(); if (lock !== false) { locked = true; buttons.forEach(function (b) { b.disabled = true; }); } },
      reveal: function () { cleanupGramKey(); locked = true; buttons.forEach(function (b) { b.disabled = true; }); if (!isCheck) showRuleCard(true); },
    };
  }

  function prepareGramChoiceCheck(raw) {
    var choices = Array.isArray(raw && raw.choices) ? raw.choices.slice(0, 6) : [];
    var target = String(raw && (raw.target || raw.answer) || '').trim();
    if (choices.length < 2 || !target) return { missing: ['choices', 'target'] };
    return {
      item: {
        word: raw.word || 'gram_choice',
        skillLabel: raw.skillLabel || 'Academic Revision',
        prompt: raw.prompt || '',
        original: raw.original || '',
        choices: choices,
        answer: target,
      },
    };
  }

  function scoreGramChoice(response, answer) {
    return String(response || '').trim().toLowerCase() === String(answer || '').trim().toLowerCase();
  }

  // ---------------------------------------------------------------------------
  // Adapter 4: gram_sort (Sentence Structure & Function Sort)
  // ---------------------------------------------------------------------------
  function renderGramSort(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var buckets = Array.isArray(item.buckets) ? item.buckets : [];
    var cards = Array.isArray(item.cards) ? item.cards : [];
    var picks = Object.create(null);
    var rows = [];
    var locked = false;

    var wrap = el('div', { class: 'gr-wrap', 'data-gram-sort': '' });
    var peTransferActive = !isCheck && !!(ctx.sessionCache && ctx.sessionCache.gramTransferPending);
    var sortHead = el('div', { class: 'gr-head' }, [
      el('span', { class: 'gr-badge', text: item.skillLabel || 'Structure & Function Sort' }),
    ]);
    if (peTransferActive) {
      sortHead.appendChild(el('span', { class: 'gr-transfer-banner', 'data-transfer-check-badge': '1', text: 'After help \u00b7 Try this item' }));
    }
    var sortRefDrawer = null;
    if (!isCheck) {
      var sortRefOpen = false;
      var sortRefBtn = el('button', {
        type: 'button',
        class: 'gr-ref-btn',
        'data-gr-ref-toggle': '',
        'aria-pressed': 'false',
        text: 'Structure Key',
        on: {
          click: function () {
            sortRefOpen = !sortRefOpen;
            sortRefBtn.setAttribute('aria-pressed', sortRefOpen ? 'true' : 'false');
            if (sortRefDrawer) sortRefDrawer.hidden = !sortRefOpen;
            if (sortRefOpen && typeof ctx.support === 'function') ctx.support('grammar_ref');
          },
        },
      });
      sortHead.appendChild(sortRefBtn);
      sortRefDrawer = el('div', { class: 'gr-ref-drawer', 'data-gr-ref-drawer': '', role: 'region', 'aria-label': 'Sentence structure quick key', hidden: true }, [
        el('p', { class: 'gr-ref-title', text: 'Clause & Structure Quick Key (Practice Only)' }),
        el('div', { class: 'gr-ref-grid' }, [
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'Independent Clause' }), 'Has Subject + Verb and stands alone as a complete sentence.']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'Dependent Clause' }), 'Has Subject + Verb but begins with although, because, while, when, if, or which.']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: 'Phrase / Fragment' }), 'Missing a main subject, a main verb, or a complete thought.']),
        ]),
      ]);
    }
    wrap.appendChild(sortHead);
    if (sortRefDrawer) wrap.appendChild(sortRefDrawer);
    wrap.appendChild(el('p', { class: 'gr-prompt', text: item.prompt || 'Classify each sentence into its matching grammar group.' }));

    var grid = el('div', { class: 'gr-sort-grid' });
    cards.forEach(function (card, idx) {
      var sid = 'gr-sort-' + idx;
      var sel = el('select', {
        class: 'gr-select',
        id: sid,
        'data-gram-sort-idx': String(idx),
        'aria-label': 'Category for sentence ' + (idx + 1),
        on: { change: function () { picks[idx] = sel.value; } },
      });
      sel.appendChild(el('option', { value: '', text: 'Choose category…' }));
      buckets.forEach(function (b) { sel.appendChild(el('option', { value: b.id, text: b.label })); });
      var row = el('div', { class: 'gr-sort-row' }, [
        el('label', { for: sid, class: 'gr-sort-text', text: card.text }),
        sel,
      ]);
      rows.push({ idx: idx, card: card, row: row, select: sel });
      grid.appendChild(row);
    });
    wrap.appendChild(grid);

    var ruleSlot = el('div', { 'data-gr-rule': '', hidden: true });
    wrap.appendChild(ruleSlot);

    function showRuleCard(full) {
      if (isCheck) return;
      ruleSlot.textContent = '';
      ruleSlot.hidden = false;
      var card = el('div', { class: 'gr-rule', role: 'status' });
      card.appendChild(el('p', { class: 'gr-rule-title', text: full ? ('Grammar Rule Card \u00b7 ' + (item.ruleTitle || 'Syntax Rule')) : 'Check Highlighted Sentences' }));
      card.appendChild(el('p', { class: 'gr-rule-body', text: full ? (item.ruleBody || item.anchorCue || '') : (item.anchorCue || 'Re-check the highlighted rows.') }));
      if (full) {
        var bName = Object.create(null);
        buckets.forEach(function (b) { bName[b.id] = b.label; });
        card.appendChild(el('p', { class: 'gr-rule-ex', text: cards.map(function (c, i) { return (i + 1) + ') ' + (bName[c.bucket] || c.bucket); }).join('  |  ') }));
      }
      ruleSlot.appendChild(card);
    }

    var noteEl = el('p', { class: 'gr-sub', role: 'status', text: '' });
    var submitBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-gram-submit': '',
      text: isCheck ? 'Record classifications' : 'Check classifications',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          var missing = cards.filter(function (_, i) { return !picks[i]; });
          if (missing.length) { noteEl.textContent = 'Select a category for every sentence first (' + missing.length + ' left).'; return; }
          noteEl.textContent = '';
          var canonical = cards.map(function (_, i) { return i + '=' + (picks[i] || ''); }).join(';');
          if (isCheck) {
            locked = true;
            lockAll();
            ctx.answer(canonical);
            return;
          }
          var allRight = cards.every(function (c, i) { return picks[i] === c.bucket; });
          var outcome = ctx.answer(canonical, allRight, {
            correctText: 'Every sentence classified accurately.',
            retryText: 'Check the highlighted rows and adjust your categories.',
            missedText: 'Review the Grammar Rule Card and key below.',
          });
          if (outcome === 'correct') {
            locked = true;
            lockAll();
            rows.forEach(function (r) { r.row.className = 'gr-sort-row is-right'; });
            showRuleCard(true);
            if (peTransferActive && ctx.sessionCache) {
              ctx.sessionCache.gramTransferPending = false;
              if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
            }
            recordGramStreak(true);
          } else if (outcome === 'retry') {
            ctx.support('hint');
            rows.forEach(function (r) { r.row.className = 'gr-sort-row ' + (picks[r.idx] === r.card.bucket ? 'is-right' : 'is-wrong'); });
            showRuleCard(false);
          } else if (outcome === 'missed') {
            locked = true;
            lockAll();
            ctx.support('rule_card_used');
            rows.forEach(function (r) { r.row.className = 'gr-sort-row ' + (picks[r.idx] === r.card.bucket ? 'is-right' : 'is-wrong'); });
            showRuleCard(true);
            recordGramStreak(false);
          }
        },
      },
    });

    var rescueSlot = el('div', { 'data-gr-rescue-slot': '', hidden: true });
    var stepDownOn = !isCheck && item.adaptiveStepDown !== false;
    function showBridgeRescue(sc) {
      if (!stepDownOn) return;
      if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      var rb = item.rescueBridge && typeof item.rescueBridge === 'object' ? item.rescueBridge : {
        title: 'Bridge Reset \u00b7 Consistent Verb Tense',
        beforeAfter: 'Before: Maya opened the file, checks the totals, and emailed her partner. -> After: Maya opened the file, checked the totals, and emailed her partner.',
        cue: 'Keep verbs in the same past event consistently in past tense.',
        checkPrompt: 'Quick check before resuming: Which sentence holds consistent tense?',
        choices: ['The wind picked up and knocked over two bins.', 'The wind picked up and knocks over two bins.'],
        answerIndex: 0,
      };
      var rChoices = Array.isArray(rb.choices) && rb.choices.length >= 2 ? rb.choices.slice(0, 2) : ['The wind picked up and knocked over two bins.', 'The wind picked up and knocks over two bins.'];
      var rAns = Number(rb.answerIndex) || 0;
      var rescueDone = false;
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var card = el('div', { class: 'gr-rescue', 'data-gram-rescue': '', role: 'region', 'aria-label': 'Bridge Rescue Mini-Card' });
      card.appendChild(el('div', { class: 'gr-rescue-head' }, [
        el('span', { class: 'gr-rescue-badge', text: 'Bridge Step-Down Rescue \u00b7 Not Scored' }),
      ]));
      var grBeatStage = 1;
      var grBeatLabels = ['1. Compare Draft \u2192 Fixed', '2. Apply Rule Clue', '3. Quick Sanity Check'];
      var grBeatNodes = grBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'gr-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      card.appendChild(el('ol', { class: 'gr-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step grammar rescue walkthrough' }, grBeatNodes));
      card.appendChild(el('p', { class: 'gr-rescue-title', text: rb.title || 'Bridge Reset \u00b7 Consistent Verb Tense' }));
      var exBox = el('p', { class: 'gr-rescue-ex gr-beat-focus', text: rb.beforeAfter || '' });
      card.appendChild(exBox);
      var cueBox = rb.cue ? el('p', { class: 'gr-rescue-cue', text: rb.cue }) : null;
      if (cueBox) card.appendChild(cueBox);
      var promptBox = el('p', { class: 'gr-rescue-cue', text: rb.checkPrompt || 'Quick 2-choice check before resuming:' });
      var beatBtn = el('button', {
        type: 'button',
        class: 'gr-beat-btn',
        'data-gram-rescue-beat-btn': '1',
        text: 'Next beat: See syntax clue \u2192',
        on: { click: function () { if (rescueDone) return; grBeatStage = grBeatStage < 3 ? (grBeatStage + 1) : 1; syncGrBeat(); } },
      });
      card.appendChild(beatBtn);
      card.appendChild(promptBox);
      var statusEl = el('p', { class: 'gr-rescue-status', role: 'status', 'aria-live': 'polite', text: '' });
      var optsWrap = el('div', { class: 'gr-rescue-opts', role: 'group', 'aria-label': 'Quick Bridge sanity check' });
      var syncGrBeat = function () {
        grBeatNodes.forEach(function (bn, bi) {
          var n = bi + 1;
          var done = rescueDone || n < grBeatStage;
          var active = !rescueDone && n === grBeatStage;
          bn.className = 'gr-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + grBeatLabels[bi];
        });
        exBox.className = 'gr-rescue-ex' + (!rescueDone && grBeatStage === 1 ? ' gr-beat-focus' : '');
        if (cueBox) cueBox.className = 'gr-rescue-cue' + (!rescueDone && grBeatStage === 2 ? ' gr-beat-focus' : '');
        optsWrap.className = 'gr-rescue-opts' + (!rescueDone && grBeatStage === 3 ? ' gr-beat-focus' : '');
        if (rescueDone) beatBtn.hidden = true;
        else beatBtn.textContent = grBeatStage === 1 ? 'Next beat: See syntax clue \u2192' : (grBeatStage === 2 ? 'Next beat: Try sanity check \u2192' : 'Replay from Beat 1');
      };
      var rBtns = [];
      rChoices.forEach(function (chOpt, ci) {
        var b = el('button', {
          type: 'button',
          class: 'gr-choice gr-rescue-opt',
          'data-gram-rescue-opt': String(ci),
          on: {
            click: function () {
              if (rescueDone) return;
              if (ci === rAns) {
                rescueDone = true;
                if (sc) { sc.gramMissStreak = 0; sc.gramTransferPending = true; }
                if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                rBtns.forEach(function (rbBtn, rbi) {
                  rbBtn.disabled = true;
                  if (rbi === ci) rbBtn.className = 'gr-choice gr-rescue-opt is-right';
                });
                card.setAttribute('data-rescue-done', 'true');
                if (typeof syncGrBeat === 'function') syncGrBeat();
                statusEl.textContent = 'Bridge check complete. You are ready to resume practice.';
                if (typeof ctx.announce === 'function') ctx.announce(statusEl.textContent);
              } else {
                b.className = 'gr-choice gr-rescue-opt is-tried';
                b.setAttribute('aria-disabled', 'true');
                statusEl.textContent = 'Check the Bridge Before -> After rule above and try the other option.';
              }
            },
          },
        }, [
          el('span', { class: 'gr-key', 'aria-hidden': 'true', text: ci === 0 ? '1' : '2' }),
          el('span', { text: String(chOpt) }),
        ]);
        rBtns.push(b);
        optsWrap.appendChild(b);
      });
      card.appendChild(optsWrap);
      card.appendChild(statusEl);
      rescueSlot.appendChild(card);
    }
    function recordGramStreak(wasCorrect) {
      if (!stepDownOn) return;
      var sc = ctx.sessionCache && typeof ctx.sessionCache === 'object' ? ctx.sessionCache : null;
      if (!sc) return;
      if (wasCorrect) { sc.gramMissStreak = 0; sc.gramWinStreak = (Number(sc.gramWinStreak) || 0) + 1; return; }
      sc.gramWinStreak = 0;
      sc.gramMissStreak = (Number(sc.gramMissStreak) || 0) + 1;
      if (sc.gramMissStreak >= 2 && sc.gramMissStreak % 2 === 0) showBridgeRescue(sc);
    }

    function lockAll() {
      rows.forEach(function (r) { r.select.disabled = true; });
      submitBtn.disabled = true;
    }

    wrap.appendChild(noteEl);
    wrap.appendChild(el('div', { class: 'gr-actions' }, [submitBtn]));
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () { locked = true; lockAll(); if (!isCheck) showRuleCard(true); },
    };
  }

  function prepareGramSortCheck(raw) {
    var buckets = Array.isArray(raw && raw.buckets) ? raw.buckets : [];
    var cards = Array.isArray(raw && raw.cards) ? raw.cards : [];
    if (buckets.length < 2 || cards.length < 2) return { missing: ['buckets', 'cards'] };
    var canonical = cards.map(function (c, i) { return i + '=' + String(c.bucket || ''); }).join(';');
    return {
      item: {
        word: raw.word || 'gram_sort',
        skillLabel: raw.skillLabel || 'Structure & Function Sort',
        prompt: raw.prompt || '',
        buckets: buckets.map(function (b) { return { id: b.id, label: b.label }; }),
        cards: cards.map(function (c) { return { text: c.text }; }),
        answer: canonical,
      },
    };
  }

  function scoreGramSort(response, answer) {
    return String(response || '').trim().toLowerCase() === String(answer || '').trim().toLowerCase();
  }

  // ---------------------------------------------------------------------------
  // Adapter 5: gram_paragraph_edit (Connected 3-4 Sentence Paragraph Editing)
  // ---------------------------------------------------------------------------
  function renderGramParagraphEdit(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var segs = Array.isArray(item.segments) ? item.segments : [];
    var errors = Array.isArray(item.errors) ? item.errors : [];
    var letters = 'ABCDEFGH';
    var activeSlot = 0;
    var slotSeg = errors.map(function () { return -1; });
    var slotFix = errors.map(function () { return ''; });
    var slotChoice = errors.map(function () { return -1; });
    var editing = !isCheck && ctx.readingDraft;
    if (editing && editing.value) {
      activeSlot = editing.value.active;
      slotSeg = editing.value.segments.slice();
      slotChoice = editing.value.fixes.slice();
      slotChoice.forEach(function (n, i) { if (n >= 0) slotFix[i] = String(errors[i].choices[n]); });
    }
    var segBtns = [];
    var slotCards = [];
    var slotTabBtns = [];
    var slotStatusEls = [];
    var slotFixBtnGroups = [];
    var locked = false;

    var wrap = el('div', { class: 'gr-wrap', 'data-gram-paragraph-edit': '' });
    var peTransferActive = !isCheck && !!(ctx.sessionCache && ctx.sessionCache.gramTransferPending);
    var head = el('div', { class: 'gr-head' }, [
      el('span', { class: 'gr-badge', text: item.skillLabel || ('Paragraph Editing \u00b7 ' + errors.length + ' Errors') }),
    ]);
    if (peTransferActive) {
      head.appendChild(el('span', { class: 'gr-transfer-banner', 'data-transfer-check-badge': '1', text: 'After help \u00b7 Try this item' }));
    }
    var refDrawer = null;
    if (!isCheck) {
      var refOpen = false;
      var refBtn = el('button', {
        type: 'button',
        class: 'gr-ref-btn',
        'data-gr-ref-toggle': '',
        'aria-pressed': 'false',
        text: 'Syntax Reference',
        on: {
          click: function () {
            refOpen = !refOpen;
            refBtn.setAttribute('aria-pressed', refOpen ? 'true' : 'false');
            if (refDrawer) refDrawer.hidden = !refOpen;
            if (refOpen && typeof ctx.support === 'function') ctx.support('grammar_ref');
          },
        },
      });
      head.appendChild(refBtn);
      refDrawer = el('div', { class: 'gr-ref-drawer', 'data-gr-ref-drawer': '', role: 'region', 'aria-label': 'Grammar quick reference', hidden: true }, [
        el('p', { class: 'gr-ref-title', text: 'Paragraph Editing Checklist (Practice Only)' }),
        el('div', { class: 'gr-ref-grid' }, [
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: '1. Boundaries' }), 'Check every comma between two full clauses\u2014use period, semicolon, or comma + FANBOYS.']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: '2. Agreement' }), 'Match each verb and pronoun to its true subject (ignore prepositional phrases).']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: '3. Flow' }), 'Keep verb tense and parallel structure consistent across connected sentences.']),
        ]),
      ]);
      var punctOpen = false;
      var punctDrawer = el('div', { class: 'gr-clause-helper', 'data-gram-punct-test': '', role: 'region', 'aria-label': '3-second punctuation and boundary test', hidden: true }, [
        el('p', { class: 'gr-ref-title', text: '3-Second Punctuation & Subject Test (Practice Only)' }),
        el('p', { class: 'gr-rule-body', text: '1) Left + Right Test: Can BOTH sides stand alone as complete sentences? If yes, use a period, semicolon (;), or comma + FANBOYS \u2014 never a bare comma.' }),
        el('p', { class: 'gr-rule-body', text: '2) Transition Trap: Use "; however," or ". However," between two full sentences; use ", however," only inside one single clause.' }),
        el('p', { class: 'gr-rule-body', text: '3) Cross-Out Test: Mentally cross out prepositional phrases ("of the labs", "along the road") to match the true subject with its verb.' }),
      ]);
      var punctBtn = el('button', {
        type: 'button',
        class: 'gr-ref-btn',
        'data-gram-punct-test-btn': '',
        'aria-pressed': 'false',
        text: 'Punctuation Test',
        on: {
          click: function () {
            punctOpen = !punctOpen;
            punctBtn.setAttribute('aria-pressed', punctOpen ? 'true' : 'false');
            punctDrawer.hidden = !punctOpen;
            if (punctOpen && typeof ctx.support === 'function') ctx.support('punct_test');
          },
        },
      });
      head.appendChild(punctBtn);
      wrap._punctTestDrawer = punctDrawer;
    }
    var paraKeys = (item.paraAudioKeys && typeof item.paraAudioKeys === 'object') ? item.paraAudioKeys : null;
    var hasParaDraft = !!(!isCheck && paraKeys && paraKeys.draft && typeof ctx.play === 'function');
    if ((hasParaDraft || typeof ctx.deviceVoice === 'function') && !isCheck) {
      var speakDraftFallback = function () {
        if (typeof ctx.deviceVoice !== 'function') return;
        var v = ctx.deviceVoice('en-US');
        var spoken = Array.isArray(item.sentences) && item.sentences.length ? item.sentences.join(' ') : segs.join(' ');
        if (v && typeof v.speak === 'function') v.speak(spoken);
      };
      head.appendChild(el('button', {
        type: 'button',
        class: 'gr-hear',
        'data-gram-hear-para': '',
        text: '\u25B6 Hear paragraph',
        on: {
          click: function () {
            ctx.support('readAloud');
            if (hasParaDraft) {
              Promise.resolve(ctx.play(paraKeys.draft)).then(function (ok) {
                if (!ok) speakDraftFallback();
              }).catch(function () { speakDraftFallback(); });
              return;
            }
            speakDraftFallback();
          },
        },
      }));
    }
    wrap.appendChild(head);
    if (refDrawer) wrap.appendChild(refDrawer);
    if (wrap._revCheckDrawer) wrap.appendChild(wrap._revCheckDrawer);
    if (wrap._connGuideDrawer) wrap.appendChild(wrap._connGuideDrawer);
    if (wrap._earTestDrawer) wrap.appendChild(wrap._earTestDrawer);
    if (wrap._punctTestDrawer) wrap.appendChild(wrap._punctTestDrawer);
    if (wrap._clauseHelperDrawer) wrap.appendChild(wrap._clauseHelperDrawer);
    wrap.appendChild(el('p', {
      class: 'gr-prompt',
      text: item.prompt || ('Read the connected paragraph. Spot and repair all ' + errors.length + ' errors in context.'),
    }));

    var counterEl = el('p', { class: 'gr-sub', 'data-pe-counter': '', role: 'status', 'aria-live': 'polite', text: 'Edits ready: 0 of ' + errors.length });
    wrap.appendChild(counterEl);

    var paraBox = el('div', { class: 'gr-para-box', role: 'group', 'aria-label': 'Connected paragraph phrases — tap the phrases with errors' });

    function refreshParagraphVisuals() {
      if (editing && !locked) editing.set({ active: activeSlot, segments: slotSeg.slice(), fixes: slotChoice.slice() });
      var readyCount = 0;
      for (var si = 0; si < errors.length; si++) {
        if (slotSeg[si] >= 0 && slotFix[si]) readyCount += 1;
      }
      counterEl.textContent = 'Edits ready: ' + readyCount + ' of ' + errors.length + ' (Active: Edit ' + (activeSlot + 1) + ')';

      segBtns.forEach(function (btn, segIdx) {
        var assignedSlot = -1;
        for (var k = 0; k < slotSeg.length; k++) {
          if (slotSeg[k] === segIdx) { assignedSlot = k; break; }
        }
        btn.setAttribute('aria-pressed', assignedSlot >= 0 ? 'true' : 'false');
        btn.textContent = '';
        if (assignedSlot >= 0) {
          btn.appendChild(el('span', { class: 'gr-pe-pin', text: 'Edit ' + (assignedSlot + 1) }));
        }
        btn.appendChild(el('span', { text: String(segs[segIdx]) }));
      });

      slotCards.forEach(function (card, k) {
        if (k === activeSlot) card.classList.add('is-active');
        else card.classList.remove('is-active');
        if (slotTabBtns[k]) slotTabBtns[k].setAttribute('aria-pressed', k === activeSlot ? 'true' : 'false');
        if (slotStatusEls[k]) {
          var spottedTxt = slotSeg[k] >= 0 ? ('"' + segs[slotSeg[k]] + '"') : 'Tap a phrase above';
          var fixTxt = slotFix[k] ? (' -> "' + slotFix[k] + '"') : '';
          slotStatusEls[k].textContent = spottedTxt + fixTxt;
        }
      });
      refreshLivePreview();
    }

    var livePreviewBox = null;
    var livePreviewBody = null;
    var liveRepairedText = '';
    if (!isCheck) {
      livePreviewBody = el('p', { class: 'gr-rule-body', 'data-gram-para-preview-text': '' });
      var liveHeadKids = [el('span', { class: 'gr-live-title', text: 'Preview your edits · Practice' })];
      var hasParaRepaired = !!(paraKeys && paraKeys.repaired && typeof ctx.play === 'function');
      if (hasParaRepaired || typeof ctx.deviceVoice === 'function') {
        liveHeadKids.push(el('button', {
          type: 'button',
          class: 'gr-ref-btn',
          'data-gram-hear-repaired': '',
          text: '\u25B6 Hear my draft',
          on: {
            click: function () {
              if (typeof ctx.support === 'function') ctx.support('readAloud');
              var normText = function (t) { return String(t || '').replace(/\s+/g, ' ').replace(/\s+([,.;:?!])/g, '$1').trim(); };
              var curRep = normText(liveRepairedText || segs.join(' '));
              var speakRepFallback = function () {
                if (typeof ctx.deviceVoice !== 'function') return;
                var v = ctx.deviceVoice('en-US');
                if (v && typeof v.speak === 'function') v.speak(curRep);
              };
              if (hasParaRepaired && paraKeys.repairedText && curRep.toLowerCase().replace(/\s*—\s*/g, '—') === normText(paraKeys.repairedText).toLowerCase().replace(/\s*—\s*/g, '—')) {
                Promise.resolve(ctx.play(paraKeys.repaired)).then(function (ok) {
                  if (!ok) speakRepFallback();
                }).catch(function () { speakRepFallback(); });
                return;
              }
              speakRepFallback();
            },
          },
        }));
      }
      livePreviewBox = el('div', { class: 'gr-live-preview', 'data-gram-para-preview': '', role: 'region', 'aria-label': 'Live repaired paragraph preview', hidden: true }, [
        el('div', { class: 'gr-live-head' }, liveHeadKids),
        livePreviewBody,
      ]);
    }
    function refreshLivePreview() {
      if (!livePreviewBox || !livePreviewBody) return;
      var fixBySeg = Object.create(null);
      var countFixes = 0;
      for (var k = 0; k < errors.length; k++) {
        if (slotSeg[k] >= 0 && slotFix[k]) {
          fixBySeg[slotSeg[k]] = slotFix[k];
          countFixes++;
        }
      }
      if (!countFixes) {
        livePreviewBox.hidden = true;
        liveRepairedText = segs.join(' ');
        return;
      }
      livePreviewBox.hidden = false;
      livePreviewBody.textContent = '';
      var docRef = ctx.root && ctx.root.ownerDocument;
      var previous = '';
      segs.forEach(function (sTxt, idx) {
        var changed = Object.prototype.hasOwnProperty.call(fixBySeg, idx);
        var shown = changed ? fixBySeg[idx] : sTxt;
        // Two edits join a fragment to the next clause. Keep the original
        // draft and the response intact, but show the correct joined case.
        if (/,$/.test(previous) && /^(Nearby neighborhoods|Residents asked)\b/.test(shown)) {
          shown = shown.charAt(0).toLowerCase() + shown.slice(1);
        }
        var gap = idx > 0 && !/—$/.test(previous) && !/^[,.;:?!—]/.test(shown);
        if (gap) livePreviewBody.appendChild(docRef ? docRef.createTextNode(' ') : el('span', { text: ' ' }));
        if (changed) {
          livePreviewBody.appendChild(el('span', { class: 'gr-live-fixed', 'data-live-fixed-seg': String(idx), text: shown }));
        } else {
          livePreviewBody.appendChild(docRef ? docRef.createTextNode(shown) : el('span', { text: shown }));
        }
        previous = shown;
      });
      liveRepairedText = livePreviewBody.textContent;
    }

    segs.forEach(function (segText, segIdx) {
      var segBtn = el('button', {
        type: 'button',
        class: 'gr-pe-seg',
        'data-pe-seg': String(segIdx),
        'aria-pressed': 'false',
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            for (var k = 0; k < slotSeg.length; k++) {
              if (k !== activeSlot && slotSeg[k] === segIdx) slotSeg[k] = -1;
            }
            slotSeg[activeSlot] = segIdx;
            segBtn.classList.remove('is-wrong');
            if (slotFix[activeSlot]) {
              for (var nextK = 0; nextK < errors.length; nextK++) {
                if (slotSeg[nextK] < 0 || !slotFix[nextK]) { activeSlot = nextK; break; }
              }
            }
            refreshParagraphVisuals();
          },
        },
      }, [el('span', { text: String(segText) })]);
      segBtns.push(segBtn);
      paraBox.appendChild(segBtn);
    });
    wrap.appendChild(paraBox);
    if (livePreviewBox) wrap.appendChild(livePreviewBox);

    var slotsWrap = el('div', { class: 'gr-pe-slots' });
    errors.forEach(function (err, slotIdx) {
      var card = el('div', { class: 'gr-pe-card' + (slotIdx === 0 ? ' is-active' : ''), 'data-pe-slot': String(slotIdx) });
      var tabBtn = el('button', {
        type: 'button',
        class: 'gr-pe-tab',
        'data-pe-activate': String(slotIdx),
        'aria-pressed': slotIdx === 0 ? 'true' : 'false',
        text: 'Edit ' + (slotIdx + 1) + ' of ' + errors.length,
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            activeSlot = slotIdx;
            refreshParagraphVisuals();
          },
        },
      });
      var statusSpan = el('span', { class: 'gr-pe-status', 'data-pe-status': String(slotIdx), text: 'Tap a phrase above' });
      card.appendChild(el('div', { class: 'gr-pe-card-head' }, [tabBtn, statusSpan]));

      var choiceList = el('div', { class: 'gr-choices', role: 'group', 'aria-label': 'Repair choices for Edit ' + (slotIdx + 1) });
      var btns = [];
      (err.choices || []).forEach(function (ch, ci) {
        var b = el('button', {
          type: 'button',
          class: 'gr-choice',
          'data-pe-choice': slotIdx + '-' + ci,
          'aria-pressed': slotChoice[slotIdx] === ci ? 'true' : 'false',
          on: {
            click: function () {
              if (locked || ctx.isDone()) return;
              slotFix[slotIdx] = String(ch);
              slotChoice[slotIdx] = ci;
              btns.forEach(function (ob, obi) {
                ob.setAttribute('aria-pressed', obi === ci ? 'true' : 'false');
                ob.className = 'gr-choice';
              });
              if (slotSeg[slotIdx] < 0) {
                activeSlot = slotIdx;
              } else {
                for (var nk = 0; nk < errors.length; nk++) {
                  if (slotSeg[nk] < 0 || !slotFix[nk]) { activeSlot = nk; break; }
                }
              }
              refreshParagraphVisuals();
            },
          },
        }, [
          el('span', { class: 'gr-key', 'aria-hidden': 'true', text: letters.charAt(ci) || String(ci + 1) }),
          el('span', { text: String(ch) }),
        ]);
        btns.push(b);
        choiceList.appendChild(b);
      });
      card.appendChild(choiceList);
      slotCards.push(card);
      slotTabBtns.push(tabBtn);
      slotStatusEls.push(statusSpan);
      slotFixBtnGroups.push(btns);
      slotsWrap.appendChild(card);
    });
    wrap.appendChild(slotsWrap);
    refreshParagraphVisuals();

    var ruleSlot = el('div', { 'data-gr-rule': '', hidden: true });
    wrap.appendChild(ruleSlot);
    var rescueSlot = el('div', { 'data-gr-rescue-slot': '', hidden: true });
    var stepDownOn = !isCheck && item.adaptiveStepDown !== false;

    function showBridgeRescue(sc) {
      if (!stepDownOn) return;
      if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      var rb = item.rescueBridge && typeof item.rescueBridge === 'object' ? item.rescueBridge : {
        title: 'Bridge Reset \u00b7 Sentence Boundary Check',
        beforeAfter: 'Before: Solar panels cut utility costs they also lower emissions. -> After: Solar panels cut utility costs, and they also lower emissions.',
        cue: 'Read each sentence aloud to locate where one full thought ends before the next begins.',
        checkPrompt: 'Quick check before resuming: Which sentence avoids a run-on?',
        choices: ['The library closed early, so we studied at home.', 'The library closed early we studied at home.'],
        answerIndex: 0,
      };
      var rChoices = Array.isArray(rb.choices) && rb.choices.length >= 2 ? rb.choices.slice(0, 2) : ['The library closed early, so we studied at home.', 'The library closed early we studied at home.'];
      var rAns = Number(rb.answerIndex) || 0;
      var rescueDone = false;
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var card = el('div', { class: 'gr-rescue', 'data-gram-rescue': '', role: 'region', 'aria-label': 'Bridge Rescue Mini-Card' });
      card.appendChild(el('div', { class: 'gr-rescue-head' }, [
        el('span', { class: 'gr-rescue-badge', text: 'Bridge Step-Down Rescue \u00b7 Not Scored' }),
      ]));
      var grBeatStage = 1;
      var grBeatLabels = ['1. Compare Draft \u2192 Fixed', '2. Apply Rule Clue', '3. Quick Sanity Check'];
      var grBeatNodes = grBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'gr-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      card.appendChild(el('ol', { class: 'gr-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step grammar rescue walkthrough' }, grBeatNodes));
      card.appendChild(el('p', { class: 'gr-rescue-title', text: rb.title || 'Bridge Reset \u00b7 Sentence Boundary Check' }));
      var exBox = el('p', { class: 'gr-rescue-ex gr-beat-focus', text: rb.beforeAfter || '' });
      card.appendChild(exBox);
      var cueBox = rb.cue ? el('p', { class: 'gr-rescue-cue', text: rb.cue }) : null;
      if (cueBox) card.appendChild(cueBox);
      var promptBox = el('p', { class: 'gr-rescue-cue', text: rb.checkPrompt || 'Quick 2-choice check before resuming:' });
      var beatBtn = el('button', {
        type: 'button',
        class: 'gr-beat-btn',
        'data-gram-rescue-beat-btn': '1',
        text: 'Next beat: See syntax clue \u2192',
        on: { click: function () { if (rescueDone) return; grBeatStage = grBeatStage < 3 ? (grBeatStage + 1) : 1; syncGrBeat(); } },
      });
      card.appendChild(beatBtn);
      card.appendChild(promptBox);
      var statusEl = el('p', { class: 'gr-rescue-status', role: 'status', 'aria-live': 'polite', text: '' });
      var optsWrap = el('div', { class: 'gr-rescue-opts', role: 'group', 'aria-label': 'Quick Bridge sanity check' });
      var syncGrBeat = function () {
        grBeatNodes.forEach(function (bn, bi) {
          var n = bi + 1;
          var done = rescueDone || n < grBeatStage;
          var active = !rescueDone && n === grBeatStage;
          bn.className = 'gr-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + grBeatLabels[bi];
        });
        exBox.className = 'gr-rescue-ex' + (!rescueDone && grBeatStage === 1 ? ' gr-beat-focus' : '');
        if (cueBox) cueBox.className = 'gr-rescue-cue' + (!rescueDone && grBeatStage === 2 ? ' gr-beat-focus' : '');
        optsWrap.className = 'gr-rescue-opts' + (!rescueDone && grBeatStage === 3 ? ' gr-beat-focus' : '');
        if (rescueDone) beatBtn.hidden = true;
        else beatBtn.textContent = grBeatStage === 1 ? 'Next beat: See syntax clue \u2192' : (grBeatStage === 2 ? 'Next beat: Try sanity check \u2192' : 'Replay from Beat 1');
      };
      var rBtns = [];
      rChoices.forEach(function (chOpt, ci) {
        var b = el('button', {
          type: 'button',
          class: 'gr-choice gr-rescue-opt',
          'data-gram-rescue-opt': String(ci),
          on: {
            click: function () {
              if (rescueDone) return;
              if (ci === rAns) {
                rescueDone = true;
                if (sc) { sc.gramMissStreak = 0; sc.gramTransferPending = true; }
                if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                rBtns.forEach(function (rbBtn, rbi) {
                  rbBtn.disabled = true;
                  if (rbi === ci) rbBtn.className = 'gr-choice gr-rescue-opt is-right';
                });
                card.setAttribute('data-rescue-done', 'true');
                if (typeof syncGrBeat === 'function') syncGrBeat();
                statusEl.textContent = 'Bridge check complete. You are ready to resume practice.';
                if (typeof ctx.announce === 'function') ctx.announce(statusEl.textContent);
              } else {
                b.className = 'gr-choice gr-rescue-opt is-tried';
                b.setAttribute('aria-disabled', 'true');
                statusEl.textContent = 'Check the Bridge Before -> After rule above and try the other option.';
              }
            },
          },
        }, [
          el('span', { class: 'gr-key', 'aria-hidden': 'true', text: ci === 0 ? '1' : '2' }),
          el('span', { text: String(chOpt) }),
        ]);
        rBtns.push(b);
        optsWrap.appendChild(b);
      });
      card.appendChild(optsWrap);
      card.appendChild(statusEl);
      rescueSlot.appendChild(card);
    }

    function recordGramStreak(wasCorrect) {
      if (!stepDownOn) return;
      var sc = ctx.sessionCache && typeof ctx.sessionCache === 'object' ? ctx.sessionCache : null;
      if (!sc) return;
      if (wasCorrect) { sc.gramMissStreak = 0; sc.gramWinStreak = (Number(sc.gramWinStreak) || 0) + 1; return; }
      sc.gramWinStreak = 0;
      sc.gramMissStreak = (Number(sc.gramMissStreak) || 0) + 1;
      if (sc.gramMissStreak >= 2 && sc.gramMissStreak % 2 === 0) showBridgeRescue(sc);
    }

    function showRuleCard(full, missedCues) {
      if (isCheck) return;
      ruleSlot.textContent = '';
      ruleSlot.hidden = false;
      var card = el('div', { class: 'gr-rule', role: 'status' });
      card.appendChild(el('p', {
        class: 'gr-rule-title',
        text: full ? ('Grammar Rule Card \u00b7 ' + (item.ruleTitle || 'Paragraph Editing')) : 'Paragraph Clue (Check Highlighted Spots)',
      }));
      var bodyText = full
        ? (item.ruleBody || item.anchorCue || '')
        : ((missedCues && missedCues.length ? missedCues.join(' ') : '') || item.anchorCue || 'Inspect the highlighted error phrases in the paragraph and adjust your repair choices.');
      card.appendChild(el('p', { class: 'gr-rule-body', text: bodyText }));
      if (full) {
        var keyText = item.beforeAfter || errors.map(function (e, i) {
          return 'Edit ' + (i + 1) + ': ' + (e.wrong || segs[e.index] || '') + ' -> ' + (e.targetFix || '');
        }).join(' | ');
        if (keyText) card.appendChild(el('p', { class: 'gr-rule-ex', text: keyText }));
      }
      ruleSlot.appendChild(card);
    }

    var noteEl = el('p', { class: 'gr-sub', role: 'status', text: '' });
    var submitBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-gram-submit': '',
      text: isCheck ? ('Record all ' + errors.length + ' edits') : ('Check all ' + errors.length + ' edits'),
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          for (var mi = 0; mi < errors.length; mi++) {
            if (slotSeg[mi] < 0 || !slotFix[mi]) {
              activeSlot = mi;
              refreshParagraphVisuals();
              noteEl.textContent = 'Complete Edit ' + (mi + 1) + ' by tapping a phrase in the paragraph and choosing a repair.';
              return;
            }
          }
          noteEl.textContent = '';
          var canonical = errors.map(function (_, i) { return slotSeg[i] + '|' + slotFix[i]; }).join(';');
          if (isCheck) {
            locked = true;
            lockAll();
            ctx.answer(canonical);
            return;
          }
          var slotResults = errors.map(function (err, i) {
            var expIdx = Number(err.index);
            var expFix = String(err.targetFix || (err.choices && err.choices[err.answerIndex || 0]) || '').trim().toLowerCase();
            return slotSeg[i] === expIdx && String(slotFix[i] || '').trim().toLowerCase() === expFix;
          });
          var allRight = slotResults.every(Boolean);
          var outcome = ctx.answer(canonical, allRight, {
            correctText: 'All ' + errors.length + ' paragraph edits verified.',
            retryText: 'Check the highlighted paragraph phrases and revise any missed edits.',
            missedText: 'Review the Grammar Rule Card and full repair key below.',
          });
          if (outcome === 'correct') {
            locked = true;
            lockAll();
            errors.forEach(function (err, i) {
              if (segBtns[err.index]) segBtns[err.index].classList.add('is-right');
              slotCards[i].classList.remove('is-wrong');
              slotCards[i].classList.add('is-right');
            });
            showRuleCard(true);
            if (peTransferActive && ctx.sessionCache) {
              ctx.sessionCache.gramTransferPending = false;
              if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
            }
            recordGramStreak(true);
          } else if (outcome === 'retry') {
            ctx.support('hint');
            var cues = [];
            errors.forEach(function (err, i) {
              slotCards[i].classList.remove('is-right', 'is-wrong');
              if (slotResults[i]) {
                slotCards[i].classList.add('is-right');
                if (segBtns[err.index]) segBtns[err.index].classList.add('is-right');
              } else {
                slotCards[i].classList.add('is-wrong');
                if (segBtns[err.index]) segBtns[err.index].classList.add('is-anchor');
                if (slotSeg[i] >= 0 && slotSeg[i] !== err.index && segBtns[slotSeg[i]]) segBtns[slotSeg[i]].classList.add('is-wrong');
                if (err.cue) cues.push('Edit ' + (i + 1) + ': ' + err.cue);
              }
            });
            showRuleCard(false, cues);
          } else if (outcome === 'missed') {
            locked = true;
            lockAll();
            ctx.support('rule_card_used');
            errors.forEach(function (err, i) {
              var expFix = String(err.targetFix || (err.choices && err.choices[err.answerIndex || 0]) || '').trim().toLowerCase();
              if (segBtns[err.index]) {
                segBtns[err.index].classList.remove('is-anchor', 'is-wrong');
                segBtns[err.index].classList.add('is-right');
              }
              slotCards[i].classList.remove('is-right', 'is-wrong');
              slotCards[i].classList.add(slotResults[i] ? 'is-right' : 'is-wrong');
              (slotFixBtnGroups[i] || []).forEach(function (fb, fi) {
                var val = String((err.choices || [])[fi] || '').trim().toLowerCase();
                fb.className = val === expFix ? 'gr-choice is-right' : (val === String(slotFix[i] || '').trim().toLowerCase() ? 'gr-choice is-wrong' : 'gr-choice');
              });
            });
            showRuleCard(true);
            recordGramStreak(false);
          }
        },
      },
    });

    function lockAll() {
      segBtns.forEach(function (b) { b.disabled = true; });
      slotTabBtns.forEach(function (b) { b.disabled = true; });
      slotFixBtnGroups.forEach(function (grp) { grp.forEach(function (b) { b.disabled = true; }); });
      submitBtn.disabled = true;
    }

    wrap.appendChild(noteEl);
    wrap.appendChild(el('div', { class: 'gr-actions' }, [submitBtn]));
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () { locked = true; lockAll(); if (!isCheck) showRuleCard(true); },
    };
  }

  function prepareGramParagraphEditCheck(raw) {
    var segs = Array.isArray(raw && raw.segments) ? raw.segments.slice() : [];
    var errs = Array.isArray(raw && raw.errors) ? raw.errors : [];
    var target = String(raw && (raw.target || raw.answer) || '').trim();
    if (!segs.length || !errs.length || !target) return { missing: ['segments', 'errors', 'target'] };
    return {
      item: {
        word: raw.word || 'gram_paragraph_edit',
        skillLabel: raw.skillLabel || 'Paragraph Editing',
        prompt: raw.prompt || '',
        sentences: Array.isArray(raw.sentences) ? raw.sentences.slice() : [],
        segments: segs,
        errors: errs.map(function (e, ei) {
          return {
            slot: ei,
            choices: Array.isArray(e.choices) ? e.choices.slice(0, 6) : [],
          };
        }),
        answer: target,
      },
    };
  }

  function scoreGramParagraphEdit(response, answer) {
    var norm = function (s) {
      return String(s || '').split(';').map(function (p) { return p.trim().toLowerCase(); }).filter(Boolean).sort().join(';');
    };
    var r = norm(response);
    var a = norm(answer);
    return !!a && r === a;
  }

  // ---------------------------------------------------------------------------
  // Adapter 6: gram_clause_tag (Visual Clause & Function Tagging)
  // ---------------------------------------------------------------------------
  function renderGramClauseTag(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var chunks = Array.isArray(item.chunks) ? item.chunks : [];
    var roles = Array.isArray(item.roles) && item.roles.length
      ? item.roles
      : ['Subject', 'Predicate / Verb', 'Dependent Clause', 'Modifier / Phrase'];
    var roleMeta = {
      'Subject': { cls: 'gr-role-subject', code: 'SUBJ' },
      'Predicate / Verb': { cls: 'gr-role-predicate', code: 'VERB' },
      'Dependent Clause': { cls: 'gr-role-dependent', code: 'DEP' },
      'Modifier / Phrase': { cls: 'gr-role-modifier', code: 'MOD' },
    };
    var picks = Object.create(null);
    var previewChips = [];
    var rows = [];
    var locked = false;

    var wrap = el('div', { class: 'gr-wrap', 'data-gram-clause-tag': '' });
    var peTransferActive = !isCheck && !!(ctx.sessionCache && ctx.sessionCache.gramTransferPending);
    var head = el('div', { class: 'gr-head' }, [
      el('span', { class: 'gr-badge', text: item.skillLabel || 'Visual Clause Tagging' }),
    ]);
    if (peTransferActive) {
      head.appendChild(el('span', { class: 'gr-transfer-banner', 'data-transfer-check-badge': '1', text: 'After help \u00b7 Try this item' }));
    }
    var refDrawer = null;
    if (!isCheck) {
      var refOpen = false;
      var refBtn = el('button', {
        type: 'button',
        class: 'gr-ref-btn',
        'data-gr-ref-toggle': '',
        'aria-pressed': 'false',
        text: 'Clause Key',
        on: {
          click: function () {
            refOpen = !refOpen;
            refBtn.setAttribute('aria-pressed', refOpen ? 'true' : 'false');
            if (refDrawer) refDrawer.hidden = !refOpen;
            if (refOpen && typeof ctx.support === 'function') ctx.support('grammar_ref');
          },
        },
      });
      head.appendChild(refBtn);
      refDrawer = el('div', { class: 'gr-ref-drawer', 'data-gr-ref-drawer': '', role: 'region', 'aria-label': 'Clause role key', hidden: true }, [
        el('p', { class: 'gr-ref-title', text: 'Clause Roles Quick Guide (Practice Only)' }),
        el('div', { class: 'gr-ref-grid' }, [
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: '[SUBJ] & [VERB]' }), 'Subject = who/what acts; Predicate/Verb = the action or state of being.']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: '[DEP] Dependent' }), 'Starts with although, because, when, while, if, or which/that; cannot stand alone.']),
          el('div', { class: 'gr-ref-item' }, [el('strong', { text: '[MOD] Modifier' }), 'Prepositional, participial, or descriptive phrase adding detail (time, place, how).']),
        ]),
      ]);
      var helperOpen = false;
      var helperDrawer = el('div', { class: 'gr-clause-helper', 'data-gram-clause-helper': '', role: 'region', 'aria-label': 'Four diagnostic clause questions', hidden: true }, [
        el('p', { class: 'gr-ref-title', text: 'Ask the 4 Clause Diagnostic Questions (Practice Only)' }),
        el('span', { text: '1. Who or what performs the main action? \u2192 [SUBJ] Subject' }),
        el('span', { text: '2. What is the main action or state of being? \u2192 [VERB] Predicate / Verb' }),
        el('span', { text: '3. Does it start with because, although, when, if, or which + a subject & verb? \u2192 [DEP] Dependent Clause' }),
        el('span', { text: '4. Does it add time, place, or how detail without its own subject + verb? \u2192 [MOD] Modifier / Phrase' }),
      ]);
      var helperBtn = el('button', {
        type: 'button',
        class: 'gr-ref-btn',
        'data-gram-clause-helper-btn': '',
        'aria-pressed': 'false',
        text: '4 Clause Questions',
        on: {
          click: function () {
            helperOpen = !helperOpen;
            helperBtn.setAttribute('aria-pressed', helperOpen ? 'true' : 'false');
            helperDrawer.hidden = !helperOpen;
            if (helperOpen && typeof ctx.support === 'function') ctx.support('clause_helper');
          },
        },
      });
      head.appendChild(helperBtn);
      wrap._clauseHelperDrawer = helperDrawer;
    }
    var hasTagAudio = !!(!isCheck && item.itemAudioKey && typeof ctx.play === 'function');
    if ((hasTagAudio || typeof ctx.deviceVoice === 'function') && !isCheck) {
      var speakTagFallback = function () {
        if (typeof ctx.deviceVoice !== 'function') return;
        var v = ctx.deviceVoice('en-US');
        if (v && typeof v.speak === 'function') v.speak(chunks.map(function (c) { return c.text; }).join(' '));
      };
      head.appendChild(el('button', {
        type: 'button',
        class: 'gr-hear',
        'data-gram-hear-item': '',
        text: '\u25B6 Hear sentence',
        on: {
          click: function () {
            ctx.support('readAloud');
            if (hasTagAudio) {
              Promise.resolve(ctx.play(item.itemAudioKey)).then(function (ok) {
                if (!ok) speakTagFallback();
              }).catch(function () { speakTagFallback(); });
              return;
            }
            speakTagFallback();
          },
        },
      }));
    }
    wrap.appendChild(head);
    if (refDrawer) wrap.appendChild(refDrawer);
    if (wrap._revCheckDrawer) wrap.appendChild(wrap._revCheckDrawer);
    if (wrap._connGuideDrawer) wrap.appendChild(wrap._connGuideDrawer);
    if (wrap._earTestDrawer) wrap.appendChild(wrap._earTestDrawer);
    if (wrap._punctTestDrawer) wrap.appendChild(wrap._punctTestDrawer);
    if (wrap._clauseHelperDrawer) wrap.appendChild(wrap._clauseHelperDrawer);
    wrap.appendChild(el('p', {
      class: 'gr-prompt',
      text: item.prompt || 'Assign each grammatical chunk its exact sentence function using the role tags below.',
    }));

    var legend = el('div', { class: 'gr-role-legend', role: 'list', 'aria-label': 'Clause role color, border, and badge legend' });
    roles.forEach(function (rName) {
      var meta = roleMeta[rName] || { cls: 'gr-role-none', code: 'TAG' };
      legend.appendChild(el('span', { class: 'gr-role-pill ' + meta.cls, role: 'listitem' }, [
        el('span', { class: 'gr-role-code', text: meta.code }),
        el('span', { text: rName }),
      ]));
    });
    wrap.appendChild(legend);

    var previewStrip = el('div', { class: 'gr-clause-preview', 'aria-live': 'polite', 'data-ct-preview': '' });
    chunks.forEach(function (ch, idx) {
      var tagEl = el('span', { class: 'gr-clause-chip-tag', 'data-ct-chip-tag': String(idx), text: 'UNTAGGED' });
      var chip = el('div', { class: 'gr-clause-chip gr-role-none', 'data-ct-chip': String(idx) }, [
        tagEl,
        el('span', { text: String(ch.text) }),
      ]);
      previewChips.push({ chip: chip, tagEl: tagEl });
      previewStrip.appendChild(chip);
    });
    wrap.appendChild(previewStrip);

    function paintChunkRole(idx, roleName) {
      var meta = roleMeta[roleName] || null;
      var cls = meta ? meta.cls : 'gr-role-none';
      var badgeText = meta ? ('[' + meta.code + '] ' + roleName) : 'UNTAGGED';
      if (previewChips[idx]) {
        previewChips[idx].chip.className = 'gr-clause-chip ' + cls;
        previewChips[idx].tagEl.textContent = badgeText;
      }
      if (rows[idx]) {
        rows[idx].row.className = 'gr-clause-row ' + cls;
        rows[idx].badgeEl.textContent = badgeText;
      }
    }

    var grid = el('div', { class: 'gr-clause-grid' });
    chunks.forEach(function (ch, idx) {
      var sid = 'gr-ct-' + idx;
      var badgeEl = el('span', { class: 'gr-clause-chip-tag', 'data-ct-badge': String(idx), text: 'UNTAGGED' });
      var sel = el('select', {
        class: 'gr-select',
        id: sid,
        'data-gram-clause-tag-idx': String(idx),
        'aria-label': 'Grammatical role for chunk ' + (idx + 1) + ': ' + ch.text,
        on: {
          change: function () {
            picks[idx] = sel.value;
            paintChunkRole(idx, sel.value);
          },
        },
      });
      sel.appendChild(el('option', { value: '', text: 'Choose grammatical role\u2026' }));
      roles.forEach(function (rName) {
        var meta = roleMeta[rName] || { code: 'TAG' };
        sel.appendChild(el('option', { value: rName, text: '[' + meta.code + '] ' + rName }));
      });
      var labelNode = el('label', { for: sid, class: 'gr-clause-label' }, [
        badgeEl,
        el('span', { text: String(ch.text) }),
      ]);
      var row = el('div', { class: 'gr-clause-row gr-role-none', 'data-ct-row': String(idx) }, [labelNode, sel]);
      rows.push({ idx: idx, chunk: ch, row: row, badgeEl: badgeEl, select: sel });
      grid.appendChild(row);
    });
    wrap.appendChild(grid);

    var ruleSlot = el('div', { 'data-gr-rule': '', hidden: true });
    wrap.appendChild(ruleSlot);
    var rescueSlot = el('div', { 'data-gr-rescue-slot': '', hidden: true });
    var stepDownOn = !isCheck && item.adaptiveStepDown !== false;

    function showBridgeRescue(sc) {
      if (!stepDownOn) return;
      if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      var rb = item.rescueBridge && typeof item.rescueBridge === 'object' ? item.rescueBridge : {
        title: 'Bridge Reset \u00b7 Subject vs. Dependent Clause',
        beforeAfter: 'Before: Because the library closed early. -> After: Because the library closed early [DEP], we studied at home [SUBJ + VERB].',
        cue: 'Look for a subordinator (because, although, when, while) to spot a Dependent Clause before finding the main Subject and Predicate.',
        checkPrompt: 'Quick check before resuming: Which chunk is a Dependent Clause?',
        choices: ['Although the wind picked up,', 'the track team finished warmups'],
        answerIndex: 0,
      };
      var rChoices = Array.isArray(rb.choices) && rb.choices.length >= 2 ? rb.choices.slice(0, 2) : ['Although the wind picked up,', 'the track team finished warmups'];
      var rAns = Number(rb.answerIndex) || 0;
      var rescueDone = false;
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var card = el('div', { class: 'gr-rescue', 'data-gram-rescue': '', role: 'region', 'aria-label': 'Bridge Rescue Mini-Card' });
      card.appendChild(el('div', { class: 'gr-rescue-head' }, [
        el('span', { class: 'gr-rescue-badge', text: 'Bridge Step-Down Rescue \u00b7 Not Scored' }),
      ]));
      var grBeatStage = 1;
      var grBeatLabels = ['1. Compare Draft \u2192 Fixed', '2. Apply Rule Clue', '3. Quick Sanity Check'];
      var grBeatNodes = grBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'gr-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      card.appendChild(el('ol', { class: 'gr-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step grammar rescue walkthrough' }, grBeatNodes));
      card.appendChild(el('p', { class: 'gr-rescue-title', text: rb.title || 'Bridge Reset \u00b7 Subject vs. Dependent Clause' }));
      var exBox = el('p', { class: 'gr-rescue-ex gr-beat-focus', text: rb.beforeAfter || '' });
      card.appendChild(exBox);
      var cueBox = rb.cue ? el('p', { class: 'gr-rescue-cue', text: rb.cue }) : null;
      if (cueBox) card.appendChild(cueBox);
      var promptBox = el('p', { class: 'gr-rescue-cue', text: rb.checkPrompt || 'Quick 2-choice check before resuming:' });
      var beatBtn = el('button', {
        type: 'button',
        class: 'gr-beat-btn',
        'data-gram-rescue-beat-btn': '1',
        text: 'Next beat: See syntax clue \u2192',
        on: { click: function () { if (rescueDone) return; grBeatStage = grBeatStage < 3 ? (grBeatStage + 1) : 1; syncGrBeat(); } },
      });
      card.appendChild(beatBtn);
      card.appendChild(promptBox);
      var statusEl = el('p', { class: 'gr-rescue-status', role: 'status', 'aria-live': 'polite', text: '' });
      var optsWrap = el('div', { class: 'gr-rescue-opts', role: 'group', 'aria-label': 'Quick Bridge sanity check' });
      var syncGrBeat = function () {
        grBeatNodes.forEach(function (bn, bi) {
          var n = bi + 1;
          var done = rescueDone || n < grBeatStage;
          var active = !rescueDone && n === grBeatStage;
          bn.className = 'gr-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + grBeatLabels[bi];
        });
        exBox.className = 'gr-rescue-ex' + (!rescueDone && grBeatStage === 1 ? ' gr-beat-focus' : '');
        if (cueBox) cueBox.className = 'gr-rescue-cue' + (!rescueDone && grBeatStage === 2 ? ' gr-beat-focus' : '');
        optsWrap.className = 'gr-rescue-opts' + (!rescueDone && grBeatStage === 3 ? ' gr-beat-focus' : '');
        if (rescueDone) beatBtn.hidden = true;
        else beatBtn.textContent = grBeatStage === 1 ? 'Next beat: See syntax clue \u2192' : (grBeatStage === 2 ? 'Next beat: Try sanity check \u2192' : 'Replay from Beat 1');
      };
      var rBtns = [];
      rChoices.forEach(function (chOpt, ci) {
        var b = el('button', {
          type: 'button',
          class: 'gr-choice gr-rescue-opt',
          'data-gram-rescue-opt': String(ci),
          on: {
            click: function () {
              if (rescueDone) return;
              if (ci === rAns) {
                rescueDone = true;
                if (sc) { sc.gramMissStreak = 0; sc.gramTransferPending = true; }
                if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                rBtns.forEach(function (rbBtn, rbi) {
                  rbBtn.disabled = true;
                  if (rbi === ci) rbBtn.className = 'gr-choice gr-rescue-opt is-right';
                });
                card.setAttribute('data-rescue-done', 'true');
                if (typeof syncGrBeat === 'function') syncGrBeat();
                statusEl.textContent = 'Bridge check complete. You are ready to resume practice.';
                if (typeof ctx.announce === 'function') ctx.announce(statusEl.textContent);
              } else {
                b.className = 'gr-choice gr-rescue-opt is-tried';
                b.setAttribute('aria-disabled', 'true');
                statusEl.textContent = 'Check the Bridge Before -> After rule above and try the other option.';
              }
            },
          },
        }, [
          el('span', { class: 'gr-key', 'aria-hidden': 'true', text: ci === 0 ? '1' : '2' }),
          el('span', { text: String(chOpt) }),
        ]);
        rBtns.push(b);
        optsWrap.appendChild(b);
      });
      card.appendChild(optsWrap);
      card.appendChild(statusEl);
      rescueSlot.appendChild(card);
    }

    function recordGramStreak(wasCorrect) {
      if (!stepDownOn) return;
      var sc = ctx.sessionCache && typeof ctx.sessionCache === 'object' ? ctx.sessionCache : null;
      if (!sc) return;
      if (wasCorrect) { sc.gramMissStreak = 0; sc.gramWinStreak = (Number(sc.gramWinStreak) || 0) + 1; return; }
      sc.gramWinStreak = 0;
      sc.gramMissStreak = (Number(sc.gramMissStreak) || 0) + 1;
      if (sc.gramMissStreak >= 2 && sc.gramMissStreak % 2 === 0) showBridgeRescue(sc);
    }

    function showRuleCard(full) {
      if (isCheck) return;
      ruleSlot.textContent = '';
      ruleSlot.hidden = false;
      var card = el('div', { class: 'gr-rule', role: 'status' });
      card.appendChild(el('p', {
        class: 'gr-rule-title',
        text: full ? ('Grammar Rule Card \u00b7 ' + (item.ruleTitle || 'Clause Roles')) : 'Clause-Role Clue (Try Again)',
      }));
      card.appendChild(el('p', {
        class: 'gr-rule-body',
        text: full ? (item.ruleBody || item.anchorCue || '') : (item.anchorCue || 'Re-check the flagged rows below: match who acts (Subject), main action (Predicate), subordinator+S+V (Dependent Clause), or phrase (Modifier).'),
      }));
      if (full) {
        var keyLine = chunks.map(function (c, i) {
          var meta = roleMeta[c.role] || { code: 'TAG' };
          return (i + 1) + ') [' + meta.code + '] ' + c.role;
        }).join('  |  ');
        card.appendChild(el('p', { class: 'gr-rule-ex', text: item.beforeAfter || keyLine }));
      }
      ruleSlot.appendChild(card);
    }

    var noteEl = el('p', { class: 'gr-sub', role: 'status', text: '' });
    var submitBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-gram-submit': '',
      text: isCheck ? 'Record clause tags' : 'Check clause tags',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          var missing = chunks.filter(function (_, i) { return !picks[i]; });
          if (missing.length) {
            noteEl.textContent = 'Select a grammatical role for every chunk first (' + missing.length + ' left).';
            return;
          }
          noteEl.textContent = '';
          var canonical = chunks.map(function (_, i) { return i + '=' + (picks[i] || ''); }).join(';');
          if (isCheck) {
            locked = true;
            lockAll();
            ctx.answer(canonical);
            return;
          }
          var allRight = chunks.every(function (c, i) { return String(picks[i] || '').toLowerCase() === String(c.role || '').toLowerCase(); });
          var outcome = ctx.answer(canonical, allRight, {
            correctText: 'All clause roles tagged accurately.',
            retryText: 'Check the flagged chunks below and adjust their grammatical roles.',
            missedText: 'Review the Grammar Rule Card and tagged key below.',
          });
          if (outcome === 'correct') {
            locked = true;
            lockAll();
            rows.forEach(function (r) { r.row.classList.add('is-right'); });
            showRuleCard(true);
            if (peTransferActive && ctx.sessionCache) {
              ctx.sessionCache.gramTransferPending = false;
              if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
            }
            recordGramStreak(true);
          } else if (outcome === 'retry') {
            ctx.support('hint');
            rows.forEach(function (r) {
              var ok = String(picks[r.idx] || '').toLowerCase() === String(r.chunk.role || '').toLowerCase();
              r.row.classList.remove('is-right', 'is-wrong');
              r.row.classList.add(ok ? 'is-right' : 'is-wrong');
              if (!ok) r.badgeEl.textContent = 'CHECK TAG \u00b7 ' + r.badgeEl.textContent;
            });
            showRuleCard(false);
          } else if (outcome === 'missed') {
            locked = true;
            lockAll();
            ctx.support('rule_card_used');
            rows.forEach(function (r) {
              var ok = String(picks[r.idx] || '').toLowerCase() === String(r.chunk.role || '').toLowerCase();
              paintChunkRole(r.idx, r.chunk.role);
              r.row.classList.add(ok ? 'is-right' : 'is-wrong');
            });
            showRuleCard(true);
            recordGramStreak(false);
          }
        },
      },
    });

    function lockAll() {
      rows.forEach(function (r) { r.select.disabled = true; });
      submitBtn.disabled = true;
    }

    wrap.appendChild(noteEl);
    wrap.appendChild(el('div', { class: 'gr-actions' }, [submitBtn]));
    wrap.appendChild(rescueSlot);
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () { locked = true; lockAll(); if (!isCheck) showRuleCard(true); },
    };
  }

  function prepareGramClauseTagCheck(raw) {
    var chunks = Array.isArray(raw && raw.chunks) ? raw.chunks : [];
    var roles = Array.isArray(raw && raw.roles) && raw.roles.length
      ? raw.roles.slice()
      : ['Subject', 'Predicate / Verb', 'Dependent Clause', 'Modifier / Phrase'];
    if (chunks.length < 2) return { missing: ['chunks'] };
    var canonical = String(raw && (raw.target || raw.answer) || chunks.map(function (c, i) { return i + '=' + String(c.role || ''); }).join(';'));
    return {
      item: {
        word: raw.word || 'gram_clause_tag',
        skillLabel: raw.skillLabel || 'Visual Clause Tagging',
        prompt: raw.prompt || '',
        roles: roles,
        chunks: chunks.map(function (c) { return { text: c.text }; }),
        answer: canonical,
      },
    };
  }

  function scoreGramClauseTag(response, answer) {
    return String(response || '').trim().toLowerCase() === String(answer || '').trim().toLowerCase();
  }

  var ADAPTERS = {
    gram_model: {
      title: 'Grammar Rule & Worked Model',
      labels: { gram_model_title: 'Grammar Rule & Worked Model' },
      render: renderGramModel,
      prepare: prepareGramModelCheck,
      score: scoreGramModel,
    },
    gram_spot: {
      title: 'Spot & Fix Grammar',
      labels: { gram_spot_title: 'Spot & Fix' },
      render: renderGramSpot,
      prepare: prepareGramSpotCheck,
      score: scoreGramSpot,
    },
    gram_clause_build: {
      title: 'Clause & Connector Builder',
      labels: { gram_clause_build_title: 'Clause Builder' },
      render: renderGramClauseBuild,
      prepare: prepareGramClauseCheck,
      score: scoreGramClause,
    },
    gram_choice: {
      title: 'Academic Revision Choice',
      labels: { gram_choice_title: 'Academic Revision' },
      render: renderGramChoice,
      prepare: prepareGramChoiceCheck,
      score: scoreGramChoice,
    },
    gram_sort: {
      title: 'Structure & Function Sort',
      labels: { gram_sort_title: 'Structure Sort' },
      render: renderGramSort,
      prepare: prepareGramSortCheck,
      score: scoreGramSort,
    },
    gram_paragraph_edit: {
      title: 'Paragraph Editing',
      labels: { gram_paragraph_edit_title: 'Paragraph Editing' },
      render: renderGramParagraphEdit,
      prepare: prepareGramParagraphEditCheck,
      score: scoreGramParagraphEdit,
    },
    gram_clause_tag: {
      title: 'Visual Clause Tagging',
      labels: { gram_clause_tag_title: 'Visual Clause Tagging' },
      render: renderGramClauseTag,
      prepare: prepareGramClauseTagCheck,
      score: scoreGramClauseTag,
    },
  };

  var BRIDGE_RESCUE_CARDS = [
    {
      title: 'Bridge Reset \u00b7 Subject-Verb Agreement',
      beforeAfter: 'Before: The stack of notebooks were left by the sink. -> After: The stack of notebooks was left by the sink.',
      cue: 'Cross out prepositional phrases ("of notebooks") to match the true singular subject ("stack") with "was."',
      checkPrompt: 'Quick check before resuming: Which sentence agrees with its true subject?',
      choices: ['The box of lab goggles is ready for period two.', 'The box of lab goggles are ready for period two.'],
      answerIndex: 0,
    },
    {
      title: 'Bridge Reset \u00b7 Fixing a Comma Splice',
      beforeAfter: 'Before: The bus arrived late, we still made period one. -> After: The bus arrived late, but we still made period one.',
      cue: 'Never join two complete sentences with only a comma; add a coordinating conjunction (, so / , and / , but) or a period.',
      checkPrompt: 'Quick check before resuming: Which sentence avoids a comma splice?',
      choices: ['Rain soaked the field, so practice moved indoors.', 'Rain soaked the field, practice moved indoors.'],
      answerIndex: 0,
    },
    {
      title: 'Bridge Reset \u00b7 Adverbs Modify Verbs',
      beforeAfter: 'Before: The lab sensor records temperature quick. -> After: The lab sensor records temperature quickly.',
      cue: 'Adjectives describe nouns (a quick check); adverbs (-ly) describe action verbs (records quickly).',
      checkPrompt: 'Quick check before resuming: Which sentence modifies the verb accurately?',
      choices: ['The crew worked carefully around the cables.', 'The crew worked careful around the cables.'],
      answerIndex: 0,
    },
    {
      title: 'Bridge Reset \u00b7 Consistent Verb Tense',
      beforeAfter: 'Before: Last night, the wind picked up and knocks over two bins. -> After: Last night, the wind picked up and knocked over two bins.',
      cue: 'Keep verbs describing the same past event consistently in simple past tense.',
      checkPrompt: 'Quick check before resuming: Which sentence holds consistent tense?',
      choices: ['Maya opened the file, checked the totals, and emailed her partner.', 'Maya opened the file, checks the totals, and emailed her partner.'],
      answerIndex: 0,
    },
  ];

  // Use a worked example and a separate two-choice practice item from the
  // assigned unit. These checks follow help and do not establish mastery.
  var UNIT_PRACTICE = {
    gram_z1_pos: ['The wheel turns smooth.', 'The wheel turns smoothly.', 'Which sentence uses an adverb to describe how the team worked?', 'The team worked quietly.', 'The team worked quiet.'],
    gram_z1_complete: ['The show began, we sat.', 'The show began. We sat.', 'Which version has no run-on or fragment?', 'We left when the show ended.', 'When the show ended.'],
    gram_z1_sva: ['The pack of cards are new.', 'The pack of cards is new.', 'Which verb agrees with the subject?', 'The lights on the stage are bright.', 'The lights on the stage is bright.'],
    gram_z1_tense: ['Yesterday Ali ran and jumps.', 'Yesterday Ali ran and jumped.', 'Which sentence keeps both actions in the past?', 'Last week we met and drew plans.', 'Last week we meet and drew plans.'],
    gram_z2_bbs: ['We wore boots so it rained.', 'We wore boots because it rained.', 'Which sentence shows that ice caused the delay?', 'The road was icy, so we waited.', 'The road was icy because we waited.'],
    gram_z2_subord: ['Although it rained, but we ran.', 'Although it rained, we ran.', 'Which sentence joins two contrasting ideas correctly?', 'Although tired, Jo stayed to help.', 'Although tired, but Jo stayed to help.'],
    gram_z2_pronouns: ['As Jay met Remy, he waved.', 'As Jay met Remy, Jay waved.', 'Which version is clear about who called?', 'Lee called Pat after Pat left.', 'Lee called Pat after they left.'],
    gram_z2_commas: ['After we ate we rested.', 'After we ate, we rested.', 'Which sentence marks the end of the opening clause?', 'When the gate opened, we ran.', 'When the gate opened we, ran.'],
    gram_z3_combining: ['The van was blue. It arrived.', 'The blue van arrived.', 'Which sentence says where the beans grew without repeating the location?', 'We grew beans in a sunny plot.', 'In a sunny plot, we grew beans in the plot.'],
    gram_z3_modifiers: ['Reading the map, the path appeared.', 'Reading the map, I saw the path.', 'Which version puts the walker right after the opening phrase?', 'Walking home, I noticed the moon.', 'Walking home, the moon appeared.'],
    gram_z3_parallel: ['We like art, dance and to sing.', 'We like painting, dancing and singing.', 'Which list uses matching forms?', 'We plan to meet, talk and vote.', 'We plan to meet, talking and vote.'],
    gram_z3_punct_voice: ['We tested the lock, it held.', 'We tested the lock. It held.', 'Which version separates two complete thoughts?', 'The door opened. We stepped in.', 'The door opened, we stepped in.'],
    gram_s2_z1_irreg_questions: ['Sam has went home.', 'Sam has gone home.', 'Which form follows has in edited English?', 'Mia has taken the train.', 'Mia has took the train.'],
    gram_s2_z1_pronoun_case: ['The class chose he.', 'The class chose him.', 'Which pronoun fits after the verb invited?', 'Kai invited us.', 'Kai invited we.'],
    gram_s2_z1_apostrophe_hyphen: ["The boats sail tore.", "The boat’s sail tore.", 'Which phrase shows a hat belonging to one pilot?', 'the pilot’s hat', 'the pilots’ hat'],
    gram_s2_z1_clause_foundations: ['Since the river rose.', 'We left since the river rose.', 'Which is a complete sentence?', 'The road flooded.', 'Because the road flooded.'],
    gram_s2_z2_compound_complex: ['It was cold, we left.', 'It was cold, so we left.', 'Which version connects both main clauses?', 'The bus stopped, and we got off.', 'The bus stopped, we got off.'],
    gram_s2_z2_colon_dash: ['We need: milk and rice.', 'We need two foods: milk and rice.', 'Which colon follows a complete thought?', 'Bring two tools: tape and a ruler.', 'Bring: tape and a ruler.'],
    gram_s2_z2_participial: ['Turning the key, the door opened.', 'Turning the key, Nia opened the door.', 'Which phrase is next to the person doing the action?', 'Riding uphill, Bo saw a fox.', 'Riding uphill, the road curved.'],
    gram_s2_z2_active_concise: ['The goal was set by us.', 'We set the goal.', 'Which version names the doer first?', 'We tested the motor.', 'The motor was tested by us.'],
    gram_s2_z3_elliptical: ['My score exceeded Jo.', 'My score exceeded Jo’s score.', 'Which sentence compares two costs?', 'Our cost was lower than theirs.', 'Our cost was lower than them.'],
    gram_s2_z3_register_tone: ['The fee was way up.', 'The fee rose by 20%.', 'Which sentence gives a precise observation?', 'Six of ten plants grew.', 'Lots of plants grew well.'],
    gram_s2_z3_coherence: ['It snowed. Instead, we stayed in.', 'It snowed. As a result, we stayed in.', 'Which word signals contrast with an earlier idea?', 'However', 'Therefore'],
    gram_s2_z3_rhetorical_editing: ['We aimed to learn and teaching.', 'We aimed to learn and teach.', 'Which revision keeps the paired actions parallel?', 'We planned to write and edit.', 'We planned to write and editing.'],
    gram_elem_complete: ['The red bus.', 'The red bus stopped at the corner.', 'Which choice is a complete sentence with a subject and a verb?', 'The dog barked at the gate.', 'Down by the muddy creek.'],
    gram_elem_parts_action: ['The puppy ran quick across the yard.', 'The puppy ran quickly across the yard.', 'Which sentence uses an adverb to tell how the bird sang?', 'The bird sang softly in the tree.', 'The bird sang soft in the tree.'],
    gram_elem_compound: ['It started to snow we put on our coats.', 'It started to snow, so we put on our coats.', 'Which sentence joins two complete thoughts cleanly with a comma and connector?', 'We packed snacks, and we hiked the trail.', 'We packed snacks, we hiked the trail.'],
    gram_elem_subord: ['When the bell rang we lined up.', 'When the bell rang, we lined up.', 'Which sentence puts a comma after the opening clause?', 'Because it rained, we played inside.', 'Because it rained we played inside.'],
    gram_elem_dialogue: ['Sam said "Pass the paint."', 'Sam said, "Pass the paint."', 'Which sentence uses quotation marks and a comma accurately?', 'Maya asked, "Where is the map?"', 'Maya asked "Where is the map?"'],
    gram_elem_tense_agree: ['The squirrel climb the oak tree.', 'The squirrel climbs the oak tree.', 'Which sentence matches its singular subject and verb?', 'The cat naps on the warm rug.', 'The cat nap on the warm rug.'],
    gram_elem_editing_polish: ['On friday we visited maine.', 'On Friday we visited Maine.', 'Which sentence capitalizes the day and place name accurately?', 'We went to Boston on Monday.', 'We went to boston on monday.']
  };

  function unitPractice(unitId, label, it, idx) {
    var pair = UNIT_PRACTICE[unitId];
    var card = pair ? {
      title: 'Guided practice · ' + label,
      beforeAfter: 'Before: ' + pair[0] + ' -> After: ' + pair[1],
      cue: it.ruleBody || it.anchorCue || '',
      checkPrompt: pair[2],
      choices: pair.slice(3),
      answerIndex: 0
    } : cloneRescueBridge(BRIDGE_RESCUE_CARDS[idx % BRIDGE_RESCUE_CARDS.length]);
    if (parseInt(fnv1a('grammar|' + unitId + '|' + (it.id || idx)), 16) >>> 9 & 1) {
      card.choices.reverse();
      card.answerIndex = 1 - card.answerIndex;
    }
    return card;
  }

  function cloneRescueBridge(rb) {
    return {
      title: rb.title,
      beforeAfter: rb.beforeAfter,
      cue: rb.cue,
      checkPrompt: rb.checkPrompt,
      choices: Array.isArray(rb.choices) ? rb.choices.slice() : [],
      answerIndex: rb.answerIndex,
    };
  }

  // ---------------------------------------------------------------------------
  // Lesson & HTML Compilation
  // ---------------------------------------------------------------------------
  // Give enough context to decide between grammatical sentences with
  // different meanings. Keep the same editing task on paper and on screen.
  var SPOT_TASKS = {
    cmp_1: 'Show the contrast between a delay and getting to class on time.',
    cmp_2: 'Make one complete sentence that gives both the reason and what the group did.',
    bbs_5: 'Show a contrast between the appearance of the ice and the warning.',
    bbs_6: 'Show the result of shielding the streetlamps.',
    bbs_7: 'Show that the forecast was the reason for saving water.',
    bbs_8: 'Keep the contrast between one improvement and a concern.',
    sub_5: 'Keep the contrast without using a second connector.',
    sub_7: 'Keep the cause at the beginning and punctuate the two clauses.',
    sub_8: 'Explain what has to happen first.',
    prn_1: 'Make it clear that the person receiving the notebook noticed the torn page.',
    prn_2: 'Make it clear that the form needs the signature.',
    prn_3: 'Treat the committee as one group throughout.',
    cmb_6: 'State the claim directly, without phrases announcing an opinion.',
    cmb_7: 'Remove repeated ideas and unnecessary words without changing the plan.',
    cmb_8: 'Keep the meaning that the statement applies to all the sensors.',
    cmb_9: 'Remove the repeated idea.',
    mod_1: 'Make Samuel the person walking across the viaduct.',
    mod_2: 'Show that Devon is tired after work.',
    mod_3: 'Make Nia the person taking action to prevent damage.',
    mod_4: 'Make it clear that the report includes the graphs.',
    pv_3: 'Show the contrast between public support and the lack of funds.',
    pv_4: 'Use active voice and keep the same people, action and time.',
    cf_1: 'Make a complete sentence with a subject and a main verb.',
    pa_1: 'Show that the stage director checked the weather.',
    pa_2: 'Make Priya the person who spent three hours debugging.',
    ac_1: 'Express the decision in one verb. Keep the original meaning.',
    ac_2: 'Give the reason in the fewest words without changing the meaning.',
    ac_10: 'Keep the condition without a wordy introduction.',
    rt_1: 'Use the formal tone of a county report.',
    rt_2: 'Make a claim this small survey could support.',
    rt_10: 'Use formal language throughout.',
    ch_1: 'Show that lower prices made the purchase possible.',
    ch_2: 'Connect two events that happened at the same time. Neither event is an example of the other.',
    ch_10: 'Show what happened as a result of sharing the van.',
    re_2: 'Show who reviewed the logs and found the pattern.',
  };

  // The first bank sentence is narrated as a worked example. Practice the
  // same rule on a different sentence instead of asking for the answer we
  // just showed. Brackets identify the single editable word or phrase.
  var SPOT_APPLICATIONS = {
    pos_1: ['The crew packed the tools [careful] before the trip.', ['carefully', 'care', 'careless', 'carefulness'], 'Which word tells how the crew packed?'],
    cmp_1: ['The trail was [steep,] we reached the top by noon.', ['steep, but', 'steep but,', 'steep:', 'steep because,'], 'Read each part on its own. What joins two complete thoughts that contrast?', 'Show the contrast between the steep climb and reaching the top early.'],
    sva_1: ['The box of crayons [belong] on the art shelf.', ['belongs', 'belonging', 'have belonged', 'are belonging'], 'Say the sentence without “of crayons.” What is the subject?', 'Write about where the box goes every day.'],
    tns_1: ['Yesterday, Kai tied his shoes and [runs] to the park.', ['ran', 'run', 'running', 'will run'], 'Which word tells when both actions happened?'],
    prn_1: ['After Lina passed Ava the map, [she] traced the route.', ['Ava', 'Lina', 'they', 'it'], 'Who received the map? Name that person in the second part.', 'Make it clear that the person who received the map traced the route.'],
    com_1: ['After testing the new water [filter] we filled our bottles.', ['filter,', 'filter;', 'filter:', 'filter.'], 'Where does the opening phrase end?'],
    mod_1: ['Hiking up the hill, [the tower appeared to Jo.]', ['Jo spotted the tower.', 'the tower stood tall.', 'the hill grew steeper.', 'the view changed.'], 'Who is hiking? Put that person right after the opening phrase.'],
    par_1: ['The volunteers sort paper, wash jars, and [stacking] boxes.', ['stack', 'stacks', 'stacked', 'to stack'], 'Read just the three actions. Which form matches the first two?'],
    pv_1: ['Our team [packed:] maps, snacks, and water.', ['packed', 'packed;', 'packed,', 'packed.'], 'Does the list finish the action word or follow a complete introduction?'],
    iq_1: ['By sunrise, the tide had [rose] above the pier.', ['risen', 'rise', 'rising', 'rises'], 'Say the three forms of the verb. Which form goes with “had”?'],
    pc_1: ['The coach saved two seats for Jade and [I.]', ['me.', 'my.', 'mine.', 'we.'], 'Try saying the sentence without “Jade and.”'],
    ah_1: ['The robot folded [it’s] arms before the show.', ['its', 'its’', 'it', 'they’re'], 'Try saying “it is” in that spot. Does the sentence describe ownership?'],
    cf_1: ['[Under] the small wooden bridge near the lake.', ['Fish swam under', 'Just under', 'Down under', 'A fish under'], 'Find both a subject and an action that makes a complete thought.'],
    cc_1: ['When the rain stopped, the band [played,] the crowd cheered.', ['played, and', 'played and,', 'played, then,', 'played.'], 'After the opening clause, find two complete thoughts. Join them to show both events.', 'Keep both events in one sentence.'],
    cd_1: ['The display [features:] fossils, shells, and crystals.', ['features', 'features;', 'features,', 'features.'], 'Read the words before the list. Does the action word still need an object?'],
    pa_1: ['Inspecting the old bridge, [a crack was found by the engineer.]', ['the engineer found a crack.', 'a crack came into view.', 'the railing looked worn.', 'the bridge needed repairs.'], 'Who did the inspecting? Begin the next part with that person.'],
    ac_1: ['The committee [gave an explanation of] the new schedule.', ['explained', 'explanation of', 'was an explanation of', 'made clear an explanation of'], 'Which action is hidden in the noun? Use that action as the verb.', 'Use one precise verb and keep the meaning.'],
    el_1: ['The wingspan of a hawk is greater than [a robin.]', ['that of a robin.', 'a robin is.', 'one robin.', 'those of a robin.'], 'Which two measurements are you comparing?'],
    rt_1: ['The report found that the delay [ate up] the remaining funds.', ['depleted', 'gobbled up', 'blew through', 'took a bite out of'], 'Which phrase would fit a formal report about money?', 'Keep the meaning and use a formal tone.'],
    ch_1: ['The river flooded the road. [However,] the bus had to turn back.', ['As a result,', 'In contrast,', 'Similarly,', 'For example,'], 'Is the second event an example, a contrast, or a result?', 'Show why the bus turned back.'],
    re_1: ['The course teaches us to observe birds, [recording] calls, and compare habitats.', ['record', 'recorded', 'records', 'to recording'], 'Read the three actions after “to.” Which form matches the other two?'],
    elc_1: ['The little dog by the gate [twice.]', ['barked twice.', 'twice today.', 'with a ball.', 'very loudly.'], 'What did the dog do? Look for a word that shows an action.'],
    elp_1: ['The kitten crept [quiet] past the door.', ['quietly', 'quietness', 'quieter', 'quietest'], 'Which word tells how the kitten crept?'],
    elco_1: ['The snow melted [but] the sun warmed it.', ['because', 'unless', 'or', 'although'], 'Which word introduces the reason?', 'Explain why the snow melted.'],
    els_1: ['When the bell [rings] our class lines up.', ['rings,', 'rings.', 'rings;', 'rings:'], 'Where does the part that starts with “When” end?'],
    eld_1: ['Maya [said] “I can help you.”', ['said,', 'said;', 'said.', 'said!'], 'Look just before the words Maya speaks.'],
    elta_1: ['A small rabbit [hop] across the yard.', ['hops', 'hopping', 'are hopping', 'have hopped'], 'How many rabbits are there? Pick the action word that fits one rabbit.', 'Tell what happens each morning.'],
    ele_1: ['The school fair starts [next april.]', ['next April.', 'Next april.', 'Next April.', 'next april,'], 'Which word names a month? Which letter starts its name?']
  };

  function applicationItem(source) {
    var s = SPOT_APPLICATIONS[source.id];
    var parts;
    if (s && source.type === 'gram_spot') {
      var match = /^([^\[]*)\[([^\]]+)\](.*)$/.exec(s[0]);
      var prefix = match[1].trim() ? match[1].trim().split(' ') : [];
      var suffix = match[3].trim() ? match[3].trim().split(' ') : [];
      parts = {
        segments: prefix.concat([match[2]], suffix),
        errorIndex: prefix.length, fixChoices: s[1].slice(), correctFixIndex: 0,
        prompt: s[3] || '', anchorCue: s[2],
        beforeAfter: 'Before: ' + match[1] + match[2] + match[3] + ' -> After: ' + match[1] + s[1][0] + match[3]
      };
    } else if (source.id === 'bbs_1' || source.id === 'sub_1') {
      parts = source.id === 'bbs_1' ? {
        prompt: 'Join the two parts to explain why the game stopped.',
        sentenceBefore: 'The game stopped ', sentenceAfter: ' lightning struck nearby.',
        options: ['because', 'or', 'although', 'unless'],
        anchorCue: 'Does the second part give a reason or show a contrast?'
      } : {
        prompt: 'Choose the word that means “except if.”',
        sentenceBefore: 'The gate will stay locked ', sentenceAfter: ' a keeper opens it.',
        options: ['unless', 'while', 'even though', 'because'],
        anchorCue: 'Which word tells what must change for the gate to open?'
      };
      parts.validAnswers = [parts.options[0]];
      parts.beforeAfter = 'Correct: ' + parts.sentenceBefore + parts.options[0] + parts.sentenceAfter;
    } else if (source.id === 'cmb_1') {
      parts = {
        prompt: 'Combine all three ideas in one sentence. Name the animal just once.',
        original: 'A heron is a bird. It has long legs. It hunts in shallow water.',
        choices: ['A long-legged bird, a heron hunts in shallow water.', 'A heron is a bird that hunts in shallow water.', 'A heron has long legs, and a heron is a bird, and a heron hunts in shallow water.', 'A bird with long legs, a heron hunts.'],
        answerIndex: 0,
        anchorCue: 'Look for a short opening phrase that tells what a heron is and describes its legs.'
      };
      parts.beforeAfter = 'Combined: ' + parts.choices[0];
    }
    if (!parts) return null;
    var explanations = {
      sva_1: 'The subject is “box.” Set aside “of crayons” and choose a verb for one box.',
      cmp_1: 'A comma and a joining word can connect two complete thoughts. Use “but” for a contrast and “so” for a result.',
      cmb_1: 'An appositive is a phrase that renames a noun. Put the description right beside the noun it describes.',
      mod_1: 'The person hiking belongs immediately after the opening phrase.',
      pa_1: 'Name the person inspecting the bridge right after the comma.',
      ch_1: 'Use a result word or phrase when the first event caused the next one.'
    };
    // A distinct ID keeps the demo recording and previous results off the new item.
    return Object.assign({ id: source.id + '_apply', type: source.type, ruleTitle: source.ruleTitle, ruleBody: explanations[source.id] || source.ruleBody }, parts);
  }

  function compileItem(it, unitLabel, unitId, idx, stepDownOn) {
    var rescuePayload = stepDownOn ? unitPractice(unitId, unitLabel, it, idx) : undefined;
    var compiled = null;
    if (it.type === 'gram_spot') {
      var ansFix = it.fixChoices[it.correctFixIndex || 0];
      compiled = {
        activity: 'gram_spot',
        item: {
          id: it.id || ('gs-' + (idx + 1)),
          word: unitLabel,
          skillLabel: unitLabel + ' \u00b7 Spot & Fix',
          segments: it.segments.slice(),
          prompt: SPOT_TASKS[it.id] || it.prompt || '',
          errorIndex: it.errorIndex,
          fixChoices: seededShuffle(it.fixChoices, 'gr-spot|' + unitId + '|' + it.id),
          targetFix: ansFix,
          target: it.errorIndex + '|' + ansFix,
          anchorCue: it.anchorCue,
          ruleTitle: it.ruleTitle,
          ruleBody: it.ruleBody,
          beforeAfter: it.beforeAfter,
        },
      };
    } else if (it.type === 'gram_clause_build') {
      var firstValid = Array.isArray(it.validAnswers) && it.validAnswers.length ? it.validAnswers[0] : it.options[0];
      compiled = {
        activity: 'gram_clause_build',
        item: {
          id: it.id || ('gc-' + (idx + 1)),
          word: unitLabel,
          skillLabel: unitLabel + ' \u00b7 Clause Builder',
          prompt: it.prompt,
          sentenceBefore: it.sentenceBefore || '',
          sentenceAfter: it.sentenceAfter || '',
          options: seededShuffle(it.options, 'gr-cl|' + unitId + '|' + it.id),
          validAnswers: Array.isArray(it.validAnswers) ? it.validAnswers.slice() : [],
          target: firstValid,
          anchorCue: it.anchorCue,
          ruleTitle: it.ruleTitle,
          ruleBody: it.ruleBody,
          beforeAfter: it.beforeAfter,
        },
      };
    } else if (it.type === 'gram_sort') {
      compiled = {
        activity: 'gram_sort',
        item: {
          id: it.id || ('gso-' + (idx + 1)),
          word: unitLabel,
          skillLabel: unitLabel + ' \u00b7 Structure Sort',
          prompt: it.prompt,
          buckets: Array.isArray(it.buckets) ? it.buckets.map(function (b) { return { id: b.id, label: b.label }; }) : [],
          cards: seededShuffle(it.cards, 'gr-so|' + unitId + '|' + it.id).map(function (c) { return { text: c.text, bucket: c.bucket }; }),
          anchorCue: it.anchorCue,
          ruleTitle: it.ruleTitle,
          ruleBody: it.ruleBody,
        },
      };
    } else if (it.type === 'gram_paragraph_edit') {
      var compiledErrors = (it.errors || []).map(function (err, ei) {
        var correctFix = err.choices[err.answerIndex || 0];
        return {
          slot: ei,
          index: err.index,
          wrong: err.wrong,
          choices: seededShuffle(err.choices, 'gr-pe|' + unitId + '|' + it.id + '|' + ei),
          targetFix: correctFix,
          cue: err.cue || '',
        };
      });
      var canonicalTarget = compiledErrors.map(function (ce) {
        return ce.index + '|' + ce.targetFix;
      }).join(';');
      compiled = {
        activity: 'gram_paragraph_edit',
        item: {
          id: it.id || ('gpe-' + (idx + 1)),
          word: unitLabel,
          skillLabel: unitLabel + ' \u00b7 Paragraph Editing',
          prompt: it.prompt || 'Read the connected paragraph. Spot and repair all 3 errors in context.',
          sentences: Array.isArray(it.sentences) ? it.sentences.slice() : [],
          segments: Array.isArray(it.segments) ? it.segments.slice() : [],
          errors: compiledErrors,
          target: canonicalTarget,
          anchorCue: it.anchorCue,
          ruleTitle: it.ruleTitle,
          ruleBody: it.ruleBody,
          beforeAfter: it.beforeAfter,
        },
      };
    } else if (it.type === 'gram_clause_tag') {
      var chunks = Array.isArray(it.chunks) ? it.chunks.map(function (c) { return { text: c.text, role: c.role }; }) : [];
      var tagTarget = chunks.map(function (c, ci) { return ci + '=' + c.role; }).join(';');
      compiled = {
        activity: 'gram_clause_tag',
        item: {
          id: it.id || ('gct-' + (idx + 1)),
          word: unitLabel,
          skillLabel: unitLabel + ' \u00b7 Visual Clause Tagging',
          prompt: it.prompt || 'Assign each sentence chunk its exact grammatical role.',
          chunks: chunks,
          roles: ['Subject', 'Predicate / Verb', 'Dependent Clause', 'Modifier / Phrase'],
          target: tagTarget,
          anchorCue: it.anchorCue,
          ruleTitle: it.ruleTitle,
          ruleBody: it.ruleBody,
          beforeAfter: it.beforeAfter,
        },
      };
    } else {
      var correctCh = it.choices[it.answerIndex || 0];
      compiled = {
        activity: 'gram_choice',
        item: {
          id: it.id || ('gch-' + (idx + 1)),
          word: unitLabel,
          skillLabel: unitLabel + ' \u00b7 Revision Choice',
          prompt: it.prompt,
          original: it.original || '',
          choices: seededShuffle(it.choices, 'gr-ch|' + unitId + '|' + it.id),
          target: correctCh,
          anchorCue: it.anchorCue,
          ruleTitle: it.ruleTitle,
          ruleBody: it.ruleBody,
          beforeAfter: it.beforeAfter,
        },
      };
    }
    if (stepDownOn) {
      compiled.item.adaptiveStepDown = true;
      compiled.item.rescueBridge = rescuePayload;
    } else {
      compiled.item.adaptiveStepDown = false;
    }
    return compiled;
  }

  function resolveSource(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var bank = getBank(opts);
    if (typeof opts.customText === 'string' && opts.customText.trim() && bank) {
      var parsed = bank.parseCustomLines(opts.customText);
      if (parsed.length) {
        return {
          id: 'custom',
          zone: 'builder',
          title: str(opts.title, 80) || 'Custom Grammar & Syntax Practice',
          skillLabel: 'Grammar & Syntax',
          ruleSummary: 'Check clause boundaries, agreement, clear pronouns, and parallel structure.',
          items: parsed,
        };
      }
    }
    if (!bank) throw new Error('Grammar bank is required.');
    if (typeof opts.customText === 'string' && opts.customText.trim()) throw new Error('Add a valid custom revision or clear the custom text to use a unit.');
    var unit = opts.unitId ? bank.getUnit(opts.unitId) : bank.UNITS[0];
    if (!unit) unit = bank.UNITS[0];
    return unit;
  }

  function buildGramModelItem(unit, firstItem) {
    var src = firstItem || (unit && Array.isArray(unit.items) && unit.items[0]) || {};
    var rawBA = String(src.modelExample || src.beforeAfter || '').trim();
    var beforeText = '';
    var afterText = '';
    if (rawBA.indexOf('->') >= 0) {
      var arrowAt = rawBA.indexOf('->');
      beforeText = rawBA.slice(0, arrowAt).replace(/^before\s*:\s*/i, '').trim();
      afterText = rawBA.slice(arrowAt + 2).trim().replace(/^after\s*:\s*/i, '').trim();
    } else if (src.type === 'gram_clause_build') {
      beforeText = ((src.sentenceBefore || '') + ' ________ ' + (src.sentenceAfter || '')).replace(/\s+/g, ' ').trim();
      afterText = src.validAnswers && src.validAnswers[0]
        ? [src.sentenceBefore, src.validAnswers[0], src.sentenceAfter].join(' ').replace(/\s+/g, ' ').trim()
        : rawBA.replace(/^(?:correct|after)\s*:\s*/i, '').trim();
    } else if (src.original) {
      beforeText = String(src.original).trim();
      afterText = rawBA.replace(/^(?:combined|correct|after)\s*:\s*/i, '').trim();
    } else if (Array.isArray(src.segments) && src.segments.length) {
      beforeText = src.segments.join(' ');
      afterText = rawBA || (unit && unit.ruleSummary) || 'Apply the rule consistently across the sentence.';
    } else {
      beforeText = src.anchorCue || 'Check the clause structure and agreement in the draft sentence.';
      afterText = rawBA || (unit && unit.ruleSummary) || 'Apply the rule consistently across the sentence.';
    }
    return {
      id: 'gram-model-' + ((unit && unit.id) || 'unit'),
      sourceId: src.id || '',
      word: (unit && (unit.skillLabel || unit.title)) || 'Grammar Rule Model',
      practice: true,
      skillLabel: (unit && (unit.skillLabel || unit.title)) || 'Grammar & Academic Syntax',
      ruleTitle: src.ruleTitle || (unit && unit.skillLabel) || 'Syntax Rule',
      ruleBody: src.ruleBody || (unit && unit.ruleSummary) || 'Check clause boundaries, agreement, clear pronouns, and parallel structure.',
      ruleSummary: (unit && unit.ruleSummary) || '',
      beforeAfter: rawBA || ('Before: ' + beforeText + ' -> After: ' + afterText),
      beforeText: beforeText,
      afterText: afterText,
      // The two recorded connector examples read only the revised phrase.
      afterExcerpt: src.type === 'gram_clause_build' ? rawBA.replace(/^(?:correct|after)\s*:\s*/i, '').trim() : undefined,
    };
  }

  // One selection drives the teacher preview, paper key and interactive file.
  // Use the narrated unit example even when a different format comes first.
  function questionPlan(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var unit = resolveSource(opts);
    var isCheck = opts.mode === 'probe' || opts.mode === 'check';
    var custom = unit.id === 'custom';
    var formats = custom ? ['gram_choice'] : (Array.isArray(opts.formats)
      ? opts.formats.filter(function (f) { return ACTIVITY_IDS.indexOf(f) >= 0; })
      : ACTIVITY_IDS.slice());
    var available = {};
    var filtered = unit.items.filter(function (it) {
      available[it.type] = (available[it.type] || 0) + 1;
      return formats.indexOf(it.type) >= 0;
    });
    var requested = Number(opts.itemCount) > 0 ? Math.max(1, Math.floor(Number(opts.itemCount))) : (isCheck ? 10 : 12);
    var chosen = filtered.slice(0, requested);
    var example = null;
    if (!isCheck && !custom && opts.includeModel !== false && chosen.length) {
      var first = unit.items[0];
      var parallel = applicationItem(first);
      if (parallel) {
        example = first;
        if (chosen[0] === first) chosen[0] = parallel;
      }
    }
    return {
      unit: unit, isCheck: isCheck, formats: formats, available: available, requested: requested,
      items: chosen, example: example, custom: custom
    };
  }

  function buildLesson(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var plan = questionPlan(opts);
    var unit = plan.unit;
    var isCheck = plan.isCheck;
    var formats = plan.formats;
    var chosen = plan.items;
    if (!chosen.length) throw new Error('Choose a format with questions in this unit.');
    var blocks = [];
    var wantModel = !!plan.example;
    var wantStepDown = !isCheck && opts.adaptiveStepDown !== false;
    var modelAudioMap = null;
    if (wantModel && chosen.length) {
      var modelItem = buildGramModelItem(unit, plan.example);
      if (opts.readAloud !== false && opts.modelAudio !== null && opts.modelAudio !== false) {
        // The bundled narration describes only the first example in the unit.
        var rawAudio = (opts.modelAudio && typeof opts.modelAudio === 'object')
          ? opts.modelAudio
          : ((root && root.AlloGramModelAudio && root.AlloGramModelAudio.units && unit && unit.id && !opts.customText && plan.example === unit.items[0])
              ? root.AlloGramModelAudio.units[unit.id]
              : null);
        if (rawAudio && typeof rawAudio === 'object') {
          var uriRe = /^data:audio\/(mpeg|mp3|ogg|wav|webm);base64,[A-Za-z0-9+/=]{40,}$/;
          var aMap = {};
          var kMap = {};
          if (typeof rawAudio.before === 'string' && uriRe.test(rawAudio.before)) {
            aMap.gram_model_before = rawAudio.before;
            kMap.before = 'gram_model_before';
          }
          if (typeof rawAudio.after === 'string' && uriRe.test(rawAudio.after)) {
            aMap.gram_model_after = rawAudio.after;
            kMap.after = 'gram_model_after';
          }
          if (kMap.before || kMap.after) {
            modelAudioMap = aMap;
            modelItem.modelAudioKeys = kMap;
          }
        }
      }
      blocks.push({
        activity: 'gram_model',
        title: 'Grammar Rule & Worked Model',
        items: [modelItem],
      });
    }
    var rawParaAudio = null;
    if (!isCheck && opts.readAloud !== false && opts.paraAudio !== null && opts.paraAudio !== false && opts.modelAudio !== null && opts.modelAudio !== false) {
      if (opts.paraAudio && typeof opts.paraAudio === 'object') rawParaAudio = opts.paraAudio;
      else if (root && root.AlloGramModelAudio && root.AlloGramModelAudio.paragraphs && !opts.customText) rawParaAudio = root.AlloGramModelAudio.paragraphs;
    }
    var rawItemAudio = null;
    if (!isCheck && opts.readAloud !== false && opts.itemAudio !== null && opts.itemAudio !== false && opts.modelAudio !== null && opts.modelAudio !== false) {
      if (opts.itemAudio && typeof opts.itemAudio === 'object') rawItemAudio = opts.itemAudio;
      else if (root && root.AlloGramModelAudio && root.AlloGramModelAudio.items && !opts.customText) rawItemAudio = root.AlloGramModelAudio.items;
    }
    var peUriRe = /^data:audio\/(mpeg|mp3|ogg|wav|webm);base64,[A-Za-z0-9+/=]{40,}$/;
    // Rotate the solution through all four positions before reusing one.
    // Keep the same order for this lesson on re-open and on paper.
    var choiceNumber = 0;
    function position(options, key) {
      if (!options || options.length !== 4 || options.indexOf(key) < 0) return;
      var slots = seededShuffle([0, 1, 2, 3], 'positions|' + unit.id + '|' + Math.floor(choiceNumber / 4));
      var index = slots[choiceNumber++ % 4];
      options[options.indexOf(key)] = options[index];
      options[index] = key;
    }
    chosen.forEach(function (it, idx) {
      var builtItem = compileItem(it, unit.skillLabel || unit.title, unit.id, idx, wantStepDown);
      var q = builtItem.item;
      position(q.choices || q.options || q.fixChoices, q.targetFix || q.target);
      if (q.errors) q.errors.forEach(function (edit) { position(edit.choices, edit.targetFix); });
      if (rawParaAudio && builtItem.activity === 'gram_paragraph_edit' && builtItem.item && builtItem.item.id) {
        var peRec = rawParaAudio[builtItem.item.id];
        if (peRec && typeof peRec === 'object') {
          var pKeys = {};
          if (typeof peRec.draft === 'string' && peUriRe.test(peRec.draft)) {
            if (!modelAudioMap) modelAudioMap = {};
            var dk = 'gram_pe_draft_' + builtItem.item.id;
            modelAudioMap[dk] = peRec.draft;
            pKeys.draft = dk;
          }
          if (typeof peRec.repaired === 'string' && peUriRe.test(peRec.repaired)) {
            if (!modelAudioMap) modelAudioMap = {};
            var rk = 'gram_pe_repaired_' + builtItem.item.id;
            modelAudioMap[rk] = peRec.repaired;
            pKeys.repaired = rk;
            if (typeof peRec.repairedText === 'string') pKeys.repairedText = peRec.repairedText;
          }
          if (pKeys.draft || pKeys.repaired) builtItem.item.paraAudioKeys = pKeys;
        }
      }
      if (rawItemAudio && builtItem.item && builtItem.item.id && (builtItem.activity === 'gram_spot' || builtItem.activity === 'gram_clause_build' || builtItem.activity === 'gram_choice' || builtItem.activity === 'gram_clause_tag')) {
        var itRec = rawItemAudio[builtItem.item.id];
        var itUri = typeof itRec === 'string' ? itRec : (itRec && typeof itRec === 'object' ? itRec.audio : null);
        if (typeof itUri === 'string' && peUriRe.test(itUri)) {
          if (!modelAudioMap) modelAudioMap = {};
          var ik = 'gram_it_' + builtItem.item.id;
          modelAudioMap[ik] = itUri;
          builtItem.item.itemAudioKey = ik;
        }
      }
      var prev = blocks[blocks.length - 1];
      if (prev && prev.activity === builtItem.activity) {
        prev.items.push(builtItem.item);
      } else {
        blocks.push({
          activity: builtItem.activity,
          title: ADAPTERS[builtItem.activity].title,
          items: [builtItem.item],
        });
      }
    });

    var title = str(opts.title, 80) || (unit.title + (isCheck ? ' Check' : ' Practice'));
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      lessonId: 'grammar-' + slug(unit.id + '-' + title, 36),
      revision: 3,
      title: title,
      mode: isCheck ? 'probe' : 'practice',
      learner: str(opts.learner || opts.codeName || '', 40) || undefined,
      form: isCheck ? (str(opts.form, 40) || 'Form A') : undefined,
      measure: isCheck ? 'grammar_items' : undefined,
      timeLimitS: isCheck && Number(opts.timeLimitMin) > 0 ? Math.round(Number(opts.timeLimitMin) * 60) : undefined,
      audio: modelAudioMap || undefined,
      blocks: blocks,
      meta: {
        kind: 'grammar',
        version: VERSION,
        unitId: unit.id,
        zone: unit.zone,
        semester: unit.semester || 1,
        formats: formats,
        includeModel: wantModel,
        adaptiveStepDown: wantStepDown,
        itemCount: chosen.length,
        requestedItemCount: plan.requested,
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
        measure: 'grammar_items',
        unit: 'items_correct',
        skillLabel: unit.skillLabel || 'Grammar & Academic Syntax',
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
    var lesson = opts.lesson || buildLesson(opts);
    var isProbe = lesson.mode === 'probe';
    var readAloud = !isProbe && opts.readAloud !== false;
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
      credits: ['AlloFlow Packets Grammar & Academic Syntax Practice (Zero AI at runtime)'],
    };
    var html = loader.buildHtml(lesson, buildOpts);
    if (readAloud) html = withSpeechManifest(html);
    var fname = slug(lesson.title, 44) + (lesson.learner ? '__' + slug(lesson.learner, 24) : '') + '.html';
    return {
      html: html,
      lesson: lesson,
      fileName: fname,
      itemCount: lesson.blocks.reduce(function (sum, b) {
        return sum + (b.activity === 'gram_model' ? 0 : (b.items || []).filter(function (q) { return !q.modeledInLesson; }).length);
      }, 0),
    };
  }

  function reopenFromHtml(html, verifyCore) {
    var verify = verifyCore || (root && root.AlloPacketVerify) || (typeof globalThis !== 'undefined' && globalThis.AlloPacketVerify) || (typeof require === 'function' ? (function () { try { return require('./packets_verify_core.js'); } catch (_) { return null; } })() : null);
    if (!verify || typeof verify.readParts !== 'function') return null;
    var parts = verify.readParts(html);
    if (!parts || !parts.ok || !parts.lesson) return null;
    var lesson = parts.lesson;
    var manifest = parts.manifest || {};
    var blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
    var meta = lesson.meta || {};
    var hasGram = meta.kind === 'grammar' || blocks.some(function (b) { return b && ACTIVITY_IDS.indexOf(b.activity) >= 0; });
    if (!hasGram) return null;
    return {
      title: str(lesson.title || manifest.title, 80),
      mode: lesson.mode === 'probe' || (manifest.packet && manifest.packet.mode === 'check') ? 'probe' : 'practice',
      unitId: str(meta.unitId || '', 60),
      formats: Array.isArray(meta.formats) ? meta.formats.slice() : ACTIVITY_IDS.slice(),
      itemCount: Number(meta.requestedItemCount) || Number(meta.itemCount) || 12,
      customText: typeof meta.customText === 'string' ? meta.customText : '',
      form: str(lesson.form || 'Form A', 40),
    };
  }

  // ---------------------------------------------------------------------------
  // Zero-AI Classroom Writing Syntax Analyzer (Custom Grammar Scaffolder)
  // ---------------------------------------------------------------------------
  function analyzeCustomGrammarText(rawText) {
    var cleaned = String(rawText || '').slice(0, 3000).replace(/\r\n?/g, '\n').trim();
    if (!cleaned) {
      return { sentenceCount: 0, wordCount: 0, sentences: [], findings: [], starterLines: [] };
    }
    var rawSents = cleaned.replace(/\n+/g, ' ').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];
    var sentences = rawSents.map(function (s) { return str(s, 260); }).filter(function (s) { return s.length >= 6; }).slice(0, 12);
    var wordCount = cleaned.split(/\s+/).filter(Boolean).length;
    var findings = [];
    var starterLines = [];
    var usedIdx = Object.create(null);

    sentences.forEach(function (s, idx) {
      if (starterLines.length >= 6) return;
      var conjM = /,\s*(however|therefore|meanwhile|instead|moreover|consequently|then)\b/i.exec(s);
      if (conjM && !usedIdx[idx]) {
        usedIdx[idx] = true;
        var adv = conjM[1].toLowerCase();
        var fixedSemi = s.replace(conjM[0], '; ' + adv + ',');
        var wrongNoComma = s.replace(conjM[0], ' ' + adv);
        var wrongDrop = s.replace(conjM[0], ', and ' + adv);
        findings.push({ kind: 'comma_splice', label: 'Two sentences joined by only a comma before "' + adv + '" (Sentence ' + (idx + 1) + ')', sentenceIndex: idx });
        starterLines.push(
          'Fix the punctuation between these two complete thoughts. | ' + s + ' | ' + fixedSemi + ' | ' + s + ' | ' + wrongNoComma + ' | ' + wrongDrop + ' | Use a semicolon (or period) before words like "' + adv + '," followed by a comma.'
        );
        return;
      }
      var fragM = /^(Because|Although|While|Since|Unless|Whereas|Before|After)\b/i.exec(s);
      if (fragM && s.indexOf(',') < 0 && !usedIdx[idx]) {
        usedIdx[idx] = true;
        var fixedFrag = s.replace(/[.!?]+$/, '') + ', the results support the main claim.';
        var wrongSemi = s.replace(/[.!?]+$/, '') + '; and therefore.';
        var wrongLower = s.replace(fragM[0], '').trim();
        wrongLower = wrongLower ? (wrongLower.charAt(0).toUpperCase() + wrongLower.slice(1)) : s;
        findings.push({ kind: 'fragment', label: 'Subordinate fragment ("' + fragM[1] + '", Sentence ' + (idx + 1) + ')', sentenceIndex: idx });
        starterLines.push(
          'Turn this incomplete thought into a complete sentence. | ' + s + ' | ' + fixedFrag + ' | ' + s + ' | ' + wrongSemi + ' | ' + wrongLower + ' | A clause starting with "' + fragM[1] + '" needs a main sentence part to finish the thought.'
        );
        return;
      }
      var agrM = /\b(they|we|you)\s+was\b|\bthere\s+is\s+(many|several|multiple|two|three|four|five|fewer|more)\b/i.exec(s);
      if (agrM && !usedIdx[idx]) {
        usedIdx[idx] = true;
        var fixedAgr = /\bwas\b/i.test(agrM[0])
          ? s.replace(/\b(they|we|you)\s+was\b/i, '$1 were')
          : s.replace(/\bthere\s+is\b/i, 'there are');
        var wrongAgr = s.replace(/\./g, ',');
        findings.push({ kind: 'agreement', label: 'Subject-verb agreement check (Sentence ' + (idx + 1) + ')', sentenceIndex: idx });
        starterLines.push(
          'Revise the sentence for standard subject-verb agreement. | ' + s + ' | ' + fixedAgr + ' | ' + s + ' | ' + wrongAgr + ' | Match plural subjects with plural verbs (were / are).'
        );
      }
    });

    for (var ci = 0; ci < sentences.length - 1 && starterLines.length < 6; ci++) {
      if (usedIdx[ci] || usedIdx[ci + 1]) continue;
      var w1 = sentences[ci].split(/\s+/).length;
      var w2 = sentences[ci + 1].split(/\s+/).length;
      if (w1 <= 12 && w2 <= 12) {
        usedIdx[ci] = true;
        usedIdx[ci + 1] = true;
        var aClean = sentences[ci].replace(/[.!?]+$/, '');
        var bLow = sentences[ci + 1].charAt(0).toLowerCase() + sentences[ci + 1].slice(1);
        var pairDraft = sentences[ci] + ' ' + sentences[ci + 1];
        var combined = aClean + ', because ' + bLow;
        var wrongSplice = aClean + ', ' + bLow;
        var wrongRunon = aClean + ' ' + bLow;
        findings.push({ kind: 'combine', label: 'Sentence combining opportunity (Sentences ' + (ci + 1) + ' & ' + (ci + 2) + ')', sentenceIndex: ci });
        starterLines.push(
          'Combine these two choppy sentences into one clear academic sentence. | ' + pairDraft + ' | ' + aClean + ' because ' + bLow + ' | ' + wrongSplice + ' | ' + wrongRunon + ' | ' + combined + ' | Join related ideas with a connecting word (because, although, while) instead of just a comma.'
        );
      }
    }

    if (!starterLines.length && sentences.length) {
      var s0 = sentences[0];
      var s0Clean = s0.replace(/[.!?]+$/, '');
      findings.push({ kind: 'revision', label: 'Academic clarity & boundary check (Sentence 1)', sentenceIndex: 0 });
      starterLines.push(
        'Choose the clearest, most grammatically complete academic version of this sentence. | ' + s0 + ' | ' + s0 + ' | ' + s0Clean + ', and.' + ' | ' + 'Because ' + s0Clean.charAt(0).toLowerCase() + s0Clean.slice(1) + '.' + ' | ' + s0Clean + '; however.' + ' | Check that every sentence contains a complete subject, verb, and clean punctuation.'
      );
    }

    return {
      sentenceCount: sentences.length,
      wordCount: wordCount,
      sentences: sentences,
      findings: findings,
      starterLines: starterLines,
    };
  }

  function buildDocxModel(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var unit = resolveSource(opts);
    var title = str(opts.title, 80) || (unit.title + ' — Grammar & Syntax Worksheet');
    // Print the selected formats, order and options from the same lesson
    // compiler. The raw bank stores correct choices before counterbalancing.
    var compiled = buildLesson(Object.assign({}, opts, { adaptiveStepDown: false, readAloud: false }));
    var questions = [];
    compiled.blocks.forEach(function (block) {
      if (block.activity === 'gram_model') return;
      block.items.forEach(function (q) { questions.push(Object.assign({ type: block.activity }, q)); });
    });
    var items = questions.map(function (it, idx) {
      if (it.type === 'gram_spot') {
        return {
          prompt: (idx + 1) + '. [Spot & Fix] Circle the part to edit and write the replacement.' + (it.prompt ? ' ' + it.prompt : '') + '\n   "' + it.segments.join(' ') + '"',
          answer: it.segments[it.errorIndex] + ' -> ' + it.targetFix + ' (' + it.ruleTitle + ')',
        };
      }
      if (it.type === 'gram_clause_build') {
        return {
          prompt: (idx + 1) + '. [Complete] ' + it.prompt + '\n   ' + (it.sentenceBefore || '') + ' ________ ' + (it.sentenceAfter || '') + '\n   Options: ' + it.options.join(' | '),
          answer: (it.validAnswers || []).join(' / ') + ' (' + it.ruleTitle + ')',
        };
      }
      if (it.type === 'gram_sort') {
        return {
          prompt: (idx + 1) + '. [Classify] ' + it.prompt + '\n   ' + it.cards.map(function (c, ci) { return String.fromCharCode(97 + ci) + ') ' + c.text; }).join('\n   '),
          answer: it.cards.map(function (c, ci) { return String.fromCharCode(97 + ci) + '=' + c.bucket; }).join(', '),
        };
      }
      if (it.type === 'gram_paragraph_edit') {
        var paraTxt = Array.isArray(it.sentences) && it.sentences.length ? it.sentences.join(' ') : (it.segments || []).join(' ');
        return {
          prompt: (idx + 1) + '. [Paragraph Editing] ' + it.prompt + '\n   "' + paraTxt + '"',
          answer: (it.errors || []).map(function (e, ei) {
            return 'Edit ' + (ei + 1) + ': ' + e.wrong + ' -> ' + e.targetFix;
          }).join(' | ') + ' (' + it.ruleTitle + ')',
        };
      }
      if (it.type === 'gram_clause_tag') {
        return {
          prompt: (idx + 1) + '. [Visual Clause Tagging] ' + it.prompt + '\n   ' + (it.chunks || []).map(function (c, ci) { return (ci + 1) + ') "' + c.text + '"'; }).join('  /  '),
          answer: (it.chunks || []).map(function (c, ci) { return (ci + 1) + '=' + c.role; }).join(', ') + ' (' + it.ruleTitle + ')',
        };
      }
      return {
        prompt: (idx + 1) + '. [Revise] ' + it.prompt + (it.original ? ('\n   Draft: "' + it.original + '"') : '') + '\n   ' + it.choices.map(function (c, ci) { return String.fromCharCode(65 + ci) + ') ' + c; }).join('\n   '),
        answer: it.target + ' (' + it.ruleTitle + ')',
      };
    });
    return {
      title: title,
      subtitle: unit.ruleSummary || 'Apply core grammar and academic syntax conventions cleanly.',
      sections: [
        { heading: unit.title, directions: 'Complete each revision and check the Grammar Rule on the answer key.', items: items },
        {
          heading: 'Quick-Reference Syntax Guide',
          directions: 'Keep these three editing anchors handy while you work.',
          items: [
            { prompt: 'FANBOYS (Compound Sentences): Use a comma before for, and, nor, but, or, yet, so when joining two complete sentences.', answer: '' },
            { prompt: 'Subordinators (Complex Sentences): After, although, as, when, while, until, before, because, if, since — add a comma after an introductory dependent clause.', answer: '' },
            { prompt: 'Clause Roles: [SUBJ] Subject (who/what) | [VERB] Predicate/Verb (action/state) | [DEP] Dependent Clause | [MOD] Modifier Phrase.', answer: '' },
            { prompt: '3-Second Proofreading & Ear Test: Read your fixed sentence aloud; test Left + Right of any comma or semicolon for two complete thoughts; never pair Although/Even though with but.', answer: '' },
          ],
        },
      ],
      includeKey: opts.includeKey !== false,
    };
  }

  var api = {
    version: VERSION,
    ACTIVITY_IDS: ACTIVITY_IDS,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    analyzeCustomGrammarText: analyzeCustomGrammarText,
    questionPlan: questionPlan,
    buildLesson: buildLesson,
    buildHtml: buildHtml,
    reopenFromHtml: reopenFromHtml,
    buildDocxModel: buildDocxModel,
    fileName: function (title, learner) { return slug(title, 44) + (learner ? '__' + slug(learner, 24) : '') + '.html'; },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketGrammar = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
