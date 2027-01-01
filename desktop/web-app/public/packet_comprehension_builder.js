// Guided Comprehension Strategy Offline Student Packet Builder (Zero AI, Zero Network).
// Plain UMD script for browser pages (window.AlloPacketComprehension) and Node (module.exports).
// Compiles offline single-file split-pane HTML packets via AlloWordSoundsTakeHome.buildHtml with 4
// self-contained DOM adapters (comp_passage_item, comp_evidence_click, comp_organizer, comp_reflect)
// plus the Practice-only non-scored Strategy Mini-Lesson intro card adapter (comp_model).
// Features numbered paragraphs [P1]..[Pn], two-passage Paired Texts (Text A / Text B) headers,
// sentence-by-sentence synced highlighted Read-Aloud (Play/Pause/Stop, 0.85x/1.0x/1.15x, Read from
// here, optional embedded s_p_s MP3 clips with local deviceVoice fallback), click-a-sentence text
// evidence, interactive Graphic Organizers (main_idea_web, cause_effect, plot_arc, claim_counterclaim),
// 2-step deterministic Look Back error branching, 2-consecutive-miss In-Packet Adaptive Step-Down
// Rescue (Practice only), Check mode (1 try, sealed key, measure: comprehension_items), custom
// teacher passage authoring (up to 6,000 chars), reopen reader, and .docx export model.
(function (root) {
  'use strict';

  var VERSION = 3;
  var ACTIVITY_IDS = ['comp_passage_item', 'comp_evidence_click', 'comp_organizer', 'comp_reflect'];
  var MAX_CUSTOM_CHARS = 6000;

  function getBank(opts) {
    if (opts && opts.bank) return opts.bank;
    if (root && root.AlloCompPassages) return root.AlloCompPassages;
    if (typeof globalThis !== 'undefined' && globalThis.AlloCompPassages) return globalThis.AlloCompPassages;
    if (typeof require === 'function') {
      try { return require('./packets_comp_passages.js'); } catch (_) {}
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
    return (raw || 'comprehension-packet').slice(0, max || 44).replace(/-+$/, '') || 'comprehension-packet';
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

  function splitPassage(rawText) {
    var paras = String(rawText || '').slice(0, MAX_CUSTOM_CHARS).replace(/\r\n?/g, '\n').split(/\n\s*\n+/).map(function (p) {
      return p.replace(/\s+/g, ' ').trim();
    }).filter(Boolean);
    return paras.map(function (p) {
      // Protect periods inside titles, times and decimal numbers. Preserve an
      // actual sentence boundary after a time followed by a new sentence.
      var token = '\uE000';
      while (p.indexOf(token) >= 0) token += '\uE001';
      var protectedText = p.replace(/\b(?:Mr|Ms|Mrs|Dr|Prof|Sr|Jr)\.(?=\s+[A-Z])|\b[ap]\.(?=m\.)|\bm\.(?=\s*(?:[,)]|[a-z]))|\d\.(?=\d)/g,
        function (m) { return m.slice(0, -1) + token; });
      var sents = protectedText.match(/[^.!?]+[.!?]+(?:"|'|”|’)?|[^.!?]+$/g) || [protectedText];
      return sents.map(function (s) { return s.trim().split(token).join('.'); }).filter(Boolean);
    });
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
          when: 'only when the learner presses Play or Read from here on a passage',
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
  // Embedded CSS for the Split-Pane Adolescent Comprehension Reader
  // ---------------------------------------------------------------------------
  var EXTRA_CSS = [
    '.cp-split{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}',
    '@media (min-width:760px){.cp-split{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px}}',
    '.cp-passage-pane{border:2px solid var(--line);border-radius:14px;background:var(--bg);padding:12px 14px;max-height:66vh;overflow-y:auto}',
    '.cp-reading{min-width:0;overflow-wrap:anywhere}',
    '.cp-reading .cp-passage-pane{max-height:56vh}',
    '.cp-reading .cp-passage-head{margin:0;padding:0 0 8px;border:0;justify-content:flex-start;gap:6px}',
    '.cp-reading .cp-passage-title{flex-basis:100%}',
    '.cp-reading .cp-ra-status:empty{display:none}',
    '.cp-reading .cp-ra-bar button:disabled{display:none}',
    '.cp-reading .cp-ra-primary{margin:0;width:auto;max-width:100%}',
    '.cp-reading .cp-reading-tools summary{color:var(--accent);font-weight:700;cursor:pointer;min-height:44px;line-height:1.3;padding:11px 5px;font-size:.9rem}',
    '.cp-reading-tools[open]{width:100%;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:0 8px 8px}',
    '.cp-reading-tools .cp-mark-bar{padding-top:6px;border-top:1px solid var(--line)}',
    '.cp-reading summary:focus-visible,.cp-reading .cp-passage-pane:focus-visible,.cp-sent[role=button]:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.cp-reading .cp-sent[role=button]{cursor:pointer}',
    '@media (max-width:759px){.cp-passage-pane{max-height:42vh}.cp-reading .cp-passage-pane{max-height:clamp(12rem,35vh,25rem);padding:6px}.cp-reading .cp-para{padding:6px 4px;gap:6px}.cp-reading .cp-passage-head{gap:4px}.cp-reading .cp-ra-btn,.cp-reading .cp-mark-btn{padding-inline:7px}}',
    '@media print{.cp-reading .cp-passage-pane{max-height:none;overflow:visible}.cp-reading-tools,.cp-reading .cp-mark-btn{display:none}}',
    '.cp-passage-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding-bottom:8px;margin-bottom:10px;border-bottom:1.5px solid var(--line)}',
    '.cp-passage-title{margin:0;font-size:1.05rem;font-weight:800;line-height:1.3}',
    '.cp-tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.cp-tools button{min-height:44px;padding:6px 10px;font-size:.86rem}',
    '.cp-ra-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;width:100%;margin-top:4px}',
    '.cp-ra-btn{min-height:44px;padding:6px 10px;border:1.5px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:.85rem;font-weight:700;cursor:pointer}',
    '.cp-ra-btn[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}',
    '.cp-ra-btn[disabled]{opacity:.5;cursor:not-allowed}',
    '.cp-ra-status{margin:4px 0 0;font-size:.82rem;color:var(--muted);line-height:1.35;width:100%}',
    '.cp-mark-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;width:100%;margin-top:4px}',
    '.cp-mark-btn{min-height:44px;padding:6px 10px;border:1.5px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:.83rem;font-weight:700;cursor:pointer}',
    '.cp-mark-btn[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}',
    '.cp-mark-tag{display:inline-block;margin-inline-end:4px;padding:0 5px;border-radius:4px;font-size:.72rem;font-weight:800;letter-spacing:.03em;vertical-align:baseline}',
    '.cp-sent.is-mark-key,.cp-sent-btn.is-mark-key{background:#fef3c7;color:#451a03;border-bottom:2px solid #b45309}',
    '.cp-cog-word{text-decoration:underline;text-decoration-style:dotted;text-decoration-thickness:2px;text-underline-offset:3px;font-weight:700}',
    '.cp-cog-tag{display:inline-block;margin-inline-start:3px;padding:0 5px;border-radius:4px;border:1px solid var(--accent);background:var(--soft);color:var(--ink);font-size:.74rem;font-weight:700;text-decoration:none}',
    '.cp-chunk-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;margin:8px 0;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-size:.86rem;font-weight:700}',
    '.cp-sent.is-mark-key .cp-mark-tag,.cp-sent-btn.is-mark-key .cp-mark-tag{background:#b45309;color:#fff}',
    '.cp-sent.is-mark-ev,.cp-sent-btn.is-mark-ev{background:#d1fae5;color:#064e3b;border-bottom:3px double #047857}',
    '.cp-sent.is-mark-ev .cp-mark-tag,.cp-sent-btn.is-mark-ev .cp-mark-tag{background:#047857;color:#fff}',
    '.cp-sent.is-mark-q,.cp-sent-btn.is-mark-q{background:#e0e7ff;color:#1e1b4b;border-bottom:2px dashed #4338ca}',
    '.cp-sent.is-mark-q .cp-mark-tag,.cp-sent-btn.is-mark-q .cp-mark-tag{background:#4338ca;color:#fff}',
    '.cp-vocab-btn{display:inline;padding:1px 3px;margin:0;border:0;border-bottom:2px dotted var(--accent);border-radius:4px;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}',
    '.cp-vocab-btn:hover{background:var(--soft)}',
    '.cp-vocab-drawer{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px;padding:8px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--soft)}',
    '.cp-vocab-chip{min-height:44px;padding:6px 10px;border:1.5px solid var(--accent);border-radius:999px;background:var(--card);color:var(--ink);font:inherit;font-size:.84rem;font-weight:700;cursor:pointer}',
    '.cp-vocab-chip[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}',
    '.cp-vocab-card{margin:0 0 10px;padding:10px 12px;border-radius:12px;border:2px solid var(--accent);background:var(--card);display:grid;gap:6px}',
    '.cp-vocab-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}',
    '.cp-vocab-word{margin:0;font-size:1rem;font-weight:800;color:var(--ink)}',
    '.cp-vocab-parts{display:flex;flex-wrap:wrap;gap:6px}',
    '.cp-vocab-part{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:8px;border:1.5px solid var(--line);background:var(--soft);font-size:.82rem;font-weight:700}',
    '.cp-vocab-mean{margin:0;font-size:.92rem;line-height:1.45;color:var(--ink)}',
    '.cp-cer-stems{display:flex;flex-wrap:wrap;gap:6px}',
    '.cp-cer-stem-btn{min-height:44px;padding:6px 10px;border:1.5px solid var(--accent);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:.86rem;font-weight:700;cursor:pointer}',
    '.cp-cer-stem-btn:hover{background:var(--soft)}',
    '.cp-cer-checks{display:flex;flex-wrap:wrap;gap:6px}',
    '.cp-cer-pill{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--muted);font-size:.82rem;font-weight:700}',
    '.cp-cer-pill.is-met{border-color:#065f46;background:#ecfdf5;color:#064e3b}',
    '.cp-cite-hint{margin:4px 0 0;font-size:.84rem;color:var(--muted);line-height:1.4}',
    '.cp-text-header{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0 8px;padding:8px 10px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft)}',
    '.cp-text-header:first-of-type{margin-top:0}',
    '.cp-text-tag{display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;background:var(--accent);color:var(--accent-ink);font-size:.76rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em}',
    '.cp-text-name{font-size:.94rem;font-weight:800;color:var(--ink);line-height:1.3}',
    '.cp-para{display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:baseline;margin:0 0 10px;padding:8px 10px;border-radius:10px;border:2px solid transparent;line-height:1.65;font-size:1rem}',
    '.cp-para:last-child{margin-bottom:0}',
    '.cp-para-num{font-size:.78rem;font-weight:800;padding:2px 6px;border-radius:6px;background:var(--soft);color:var(--accent);border:1px solid var(--line);user-select:none}',
    '.cp-read-from-btn{min-height:44px;min-width:44px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-family:inherit}',
    '.cp-read-from-btn:hover{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}',
    '.cp-para.is-spotlight{border-color:#b45309;background:#fffbeb}',
    '.cp-para.is-spotlight .cp-para-num{background:#b45309;color:#fff;border-color:#b45309}',
    '.cp-para.is-ruler{background:var(--soft);border-color:var(--accent)}',
    '.cp-sent{border-radius:4px;padding:2px 3px}',
    '.cp-sent[data-cp-read-from]{cursor:pointer}',
    '.cp-sent.is-speaking,.cp-sent-btn.is-speaking{background:#dbeafe;color:#0f172a;outline:2px solid #1d4ed8;font-weight:700}',
    '.cp-sent.is-evidence-hit{background:#fde68a;color:#111;outline:2px solid #b45309;font-weight:700}',
    '.cp-sent-btn{display:inline;font:inherit;line-height:1.7;text-align:start;background:transparent;color:inherit;border:1.5px solid transparent;border-radius:6px;padding:6px 4px;margin:2px 2px;cursor:pointer;min-height:44px}',
    '.cp-sent-btn:hover{border-color:var(--accent);background:var(--soft)}',
    '.cp-sent-btn[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:700}',
    '.cp-sent-btn.is-evidence-hit{border-color:#065f46;background:#d1fae5;color:#064e3b;font-weight:700}',
    '.cp-sent-btn.is-wrong-pick{border-color:#991b1b;background:#fee2e2;color:#7f1d1d}',
    '.cp-sent-btn:focus-visible,.cp-choice:focus-visible,.cp-tier-btn:focus-visible,.cp-textarea:focus-visible,.cp-ra-btn:focus-visible,.cp-read-from-btn:focus-visible,.cp-org-chip:focus-visible,.cp-org-slot:focus-visible,.cp-rescue-step:focus-visible,.cp-rescue-jump:focus-visible,.cp-mark-btn:focus-visible,.cp-vocab-btn:focus-visible,.cp-vocab-chip:focus-visible,.cp-cer-stem-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.cp-question-pane{display:grid;gap:12px}',
    '.cp-badge-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.cp-badge{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);color:var(--ink);font-size:.82rem;font-weight:800}',
    '.cp-genre{border-color:var(--line);background:var(--card);color:var(--muted)}',
    '.cp-prompt{margin:0;font-size:1.06rem;font-weight:700;line-height:1.45}',
    '.cp-choices{display:grid;gap:10px}',
    '.cp-choice{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:48px;padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;text-align:start;cursor:pointer;line-height:1.42}',
    '.cp-choice-key{flex:none;width:28px;height:28px;border-radius:999px;background:var(--soft);border:1.5px solid var(--accent);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:.86rem}',
    '.cp-choice.is-right{border-color:var(--ok,#065f46);background:var(--ok-bg,#ecfdf5);font-weight:700}',
    '.cp-choice.is-tried{opacity:.58;border-style:dashed}',
    '.cp-choice.is-wrong{border-color:var(--warn,#991b1b);background:var(--warn-bg,#fef2f2)}',
    '.cp-lookback{padding:12px 14px;border-radius:12px;border:2px solid #b45309;background:#fffbeb;color:#451a03;display:grid;gap:6px}',
    '.cp-lookback-title{margin:0;font-size:.84rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em}',
    '.cp-lookback-body{margin:0;font-size:.95rem;line-height:1.5}',
    '.cp-rescue{padding:12px 14px;border-radius:12px;border:2px solid #1d4ed8;background:#eff6ff;color:#1e3a8a;display:grid;gap:8px}',
    '.cp-rescue-title{margin:0;font-size:.84rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em}',
    '.cp-rescue-body{margin:0;font-size:.92rem;line-height:1.45}',
    '.cp-rescue-steps{display:grid;gap:6px}',
    '.cp-rescue-step{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:8px 10px;border:1.5px solid #1d4ed8;border-radius:10px;background:#fff;color:#0f172a;font:inherit;font-size:.9rem;font-weight:600;text-align:start;cursor:pointer}',
    '.cp-rescue-step[aria-pressed="true"]{background:#dbeafe;border-color:#1e40af;font-weight:800}',
    '.cp-rescue-jump{min-height:44px;padding:8px 12px;border:1.5px solid #1d4ed8;border-radius:10px;background:#1d4ed8;color:#fff;font:inherit;font-size:.88rem;font-weight:700;cursor:pointer;justify-self:start}',
    '.cp-org-bank{display:grid;gap:8px}',
    '.cp-org-subhead{margin:0;font-size:.82rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}',
    '.cp-org-chip{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;width:100%;min-height:46px;padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-size:.94rem;line-height:1.42;text-align:start;cursor:pointer}',
    '.cp-org-chip:hover{border-color:var(--accent);background:var(--soft)}',
    '.cp-org-chip[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:700}',
    '.cp-org-chip.is-placed{opacity:.68;border-style:dashed}',
    '.cp-org-chip-tag{flex:none;font-size:.76rem;font-weight:800;padding:2px 7px;border-radius:999px;border:1px solid currentColor}',
    '.cp-org-slots{display:grid;gap:10px}',
    '.cp-org-kind-claim_counterclaim,.cp-org-kind-compare_contrast{grid-template-columns:1fr}',
    '@media (min-width:540px){.cp-org-kind-claim_counterclaim,.cp-org-kind-compare_contrast{grid-template-columns:repeat(2,minmax(0,1fr))}}',
    '.cp-org-slot{display:grid;gap:5px;width:100%;min-height:58px;padding:11px 12px;border:2px dashed var(--accent);border-radius:12px;background:var(--soft);color:var(--ink);font:inherit;text-align:start;cursor:pointer;line-height:1.4}',
    '.cp-org-slot.is-filled{border-style:solid;background:var(--card)}',
    '.cp-org-slot.is-slot-right{border-style:solid;border-color:#065f46;background:#ecfdf5;color:#064e3b}',
    '.cp-org-slot.is-slot-wrong{border-style:solid;border-color:#991b1b;background:#fef2f2;color:#7f1d1d}',
    '.cp-org-slot-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px}',
    '.cp-org-slot-label{font-size:.8rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}',
    '.cp-org-slot.is-slot-right .cp-org-slot-label{color:#065f46}',
    '.cp-org-slot.is-slot-wrong .cp-org-slot-label{color:#991b1b}',
    '.cp-org-slot-tag{font-size:.76rem;font-weight:800;padding:2px 7px;border-radius:999px;border:1px solid currentColor}',
    '.cp-org-slot-val{font-size:.94rem;font-weight:600}',
    '.cp-org-status{margin:0;padding:8px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--soft);font-size:.9rem;line-height:1.4}',
    '.cp-org-worked-list{margin:4px 0 0;padding-inline-start:18px;display:grid;gap:4px;font-size:.92rem;line-height:1.45}',
    '.cp-selected-box{padding:10px 12px;border-radius:10px;border:1.5px dashed var(--accent);background:var(--soft);font-size:.94rem;line-height:1.45}',
    '.cp-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.cp-actions button{min-height:46px}',
    '.cp-tier-row{display:flex;flex-wrap:wrap;gap:8px}',
    '.cp-tier-btn{min-height:44px;padding:8px 12px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:.9rem;font-weight:700;cursor:pointer}',
    '.cp-tier-btn[aria-pressed="true"]{border-color:var(--accent);background:var(--accent);color:var(--accent-ink)}',
    '.cp-scaffold-box{padding:10px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--soft);font-size:.92rem;line-height:1.5}',
    '.cp-textarea{width:100%;min-height:120px;padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;line-height:1.5;box-sizing:border-box;resize:vertical}',
    '.cp-count{margin:0;font-size:.88rem;font-weight:700;color:var(--muted)}',
    '.cp-model-wrap{display:grid;gap:14px}',
    '.cp-model-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}',
    '.cp-model-card{display:grid;gap:10px;padding:14px 16px;border-radius:14px;border:2px solid var(--accent);background:var(--soft)}',
    '.cp-model-steps{margin:0;padding-inline-start:20px;display:grid;gap:4px;font-size:.94rem;line-height:1.45}',
    '.cp-struct-svg{display:block;max-width:100%;height:auto;margin-top:4px}',
    '.cp-model-passage{border:2px solid var(--line);border-radius:14px;background:var(--bg);padding:12px 14px;display:grid;gap:8px}',
    '.cp-model-q{margin:0;padding:10px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--card);font-size:.98rem;font-weight:700;line-height:1.45}',
    '.cp-model-btn{min-height:46px;padding:10px 16px;border-radius:12px;font-weight:700;cursor:pointer}',
    '.cp-model-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.cp-model-btn[disabled]{opacity:.55;cursor:not-allowed}',
    '.cp-cognate{margin-top:4px;padding:7px 10px;border-radius:8px;border:1.5px solid var(--accent);background:var(--bg);font-size:.86rem;line-height:1.45;color:var(--ink)}',
    '.cp-cognate-tag{display:inline-block;margin-inline-end:6px;padding:1px 6px;border-radius:999px;background:var(--accent);color:var(--accent-ink);font-size:.72rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em}',
    '.cp-cer-coach{margin:0;padding:8px 10px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-size:.88rem;line-height:1.45;color:var(--ink);font-weight:600}',
    '.cp-mentor-card{padding:10px 12px;border-radius:10px;border:1.5px dashed var(--accent);background:var(--card);display:grid;gap:6px;font-size:.9rem;line-height:1.5;color:var(--ink)}',
    '.cp-mentor-head{margin:0;font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}',
    '.cp-rescue-check{display:grid;gap:6px;margin-top:6px;padding:8px 10px;border-radius:10px;border:1.5px dashed var(--accent);background:var(--card)}',
    '.cp-rescue-check-q{margin:0;font-size:.88rem;font-weight:700;color:var(--ink)}',
    '.cp-beat-bar{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}',
    '@media (max-width:520px){.cp-beat-bar{grid-template-columns:1fr}}',
    '.cp-beat{padding:6px 9px;border-radius:10px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:.78rem;font-weight:700;line-height:1.3;transition:background-color .2s ease,border-color .2s ease}',
    '.cp-beat.is-active{border-color:#1d4ed8;background:#eff6ff;color:#1e3a8a;font-weight:800;box-shadow:0 0 0 2px rgba(29,78,216,.14)}',
    '.cp-beat.is-done{border-color:#065f46;background:#ecfdf5;color:#065f46}',
    '.cp-sig-word{transition:background-color .12s ease}',
    '.cp-strat-btn{min-height:44px;padding:4px 12px;border:1.5px solid var(--accent);border-radius:999px;background:var(--card);color:var(--ink);font:inherit;font-size:.82rem;font-weight:700;cursor:pointer}',
    '.cp-strat-btn[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}',
    '.cp-strat-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.cp-strat-drawer{padding:10px 12px;border-radius:12px;border:1.5px dashed var(--accent);background:var(--soft);display:grid;gap:4px;font-size:.88rem;line-height:1.45;color:var(--ink)}',
    '.cp-strat-title{margin:0;font-size:.76rem;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}',
    '.cp-transfer-banner{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;border:2px solid #0f766e;background:#f0fdfa;color:#115e59;font-size:.8rem;font-weight:800}',
    '.cp-streak-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;border:1.5px solid #047857;background:#ecfdf5;color:#065f46;font-size:.8rem;font-weight:800}',
    '.cp-saved-marks{padding:10px 12px;border-radius:12px;border:1.5px solid var(--accent);background:var(--soft);display:grid;gap:6px}',
    '.cp-saved-mark-row{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:6px 8px;border-radius:8px;border:1px solid var(--line);background:var(--card);font-size:.88rem;line-height:1.4}',
    '.cp-quick-cite-btn{flex:none;min-height:36px;padding:4px 10px;border:1.5px solid var(--accent);border-radius:999px;background:var(--card);color:var(--ink);font:inherit;font-size:.8rem;font-weight:800;cursor:pointer}',
    '.cp-quick-cite-btn:focus-visible{outline:3px solid var(--focus,var(--accent));outline-offset:2px}',
    '.cp-orf-panel{margin-top:8px;padding:10px 12px;border-radius:12px;border:1.5px solid var(--accent);background:var(--card);display:grid;gap:8px}',
    '.cp-orf-checks{display:flex;flex-wrap:wrap;gap:8px 14px;font-size:.84rem;color:var(--ink)}',
    '.cp-orf-checks label{display:inline-flex;align-items:center;gap:5px;min-height:36px;cursor:pointer}',
    '.cp-sig-tag{display:none}',
    '.cp-show-signals .cp-sig-word{font-weight:800;text-decoration:underline 2px solid var(--accent);text-underline-offset:3px;background:var(--soft);border-radius:4px;padding:0 3px}',
    '.cp-show-signals .cp-sig-tag{display:inline-block;margin-inline-end:3px;padding:0 4px;border-radius:4px;border:1px solid var(--accent);background:var(--card);color:var(--accent);font-size:.68rem;font-weight:800;letter-spacing:.03em;vertical-align:middle}',
    '.cp-sig-legend{display:flex;flex-wrap:wrap;gap:6px;padding:7px 10px;border-radius:10px;border:1.5px solid var(--accent);background:var(--soft);font-size:.8rem;font-weight:700;color:var(--ink)}',
    '@media (prefers-reduced-motion:reduce){.cp-split *,.cp-model-wrap *{transition:none!important;animation:none!important}}',
    '@media (forced-colors:active){.cp-para.is-spotlight,.cp-sent.is-evidence-hit,.cp-sent.is-speaking,.cp-sent-btn.is-speaking,.cp-sent-btn[aria-pressed="true"],.cp-lookback,.cp-tier-btn[aria-pressed="true"],.cp-org-chip[aria-pressed="true"],.cp-rescue-step[aria-pressed="true"],.cp-mark-btn[aria-pressed="true"],.cp-vocab-chip[aria-pressed="true"]{forced-color-adjust:none;border:2px solid Highlight;background:Highlight;color:HighlightText}.cp-model-card,.cp-model-passage,.cp-model-q,.cp-text-header,.cp-org-slot,.cp-rescue,.cp-vocab-card,.cp-vocab-drawer,.cp-cer-pill,.cp-sent.is-mark-key,.cp-sent.is-mark-ev,.cp-sent.is-mark-q{forced-color-adjust:none;border:2px solid CanvasText;background:Canvas;color:CanvasText}}',
    '@media print{.cp-tools,.cp-ra-bar,.cp-mark-bar,.cp-vocab-drawer,.cp-cer-stems,.cp-actions,.cp-tier-row,.cp-rescue-jump{display:none!important}.cp-passage-pane{max-height:none;overflow:visible}.cp-split{grid-template-columns:1fr}.cp-model-card,.cp-model-passage,.cp-lookback,.cp-rescue,.cp-org-slot,.cp-text-header,.cp-vocab-card{break-inside:avoid}}',
  ].join('\n');

  // ---------------------------------------------------------------------------
  // Adapter 0: comp_model (Practice-only Strategy Mini-Lesson: Read, Spot, Prove)
  // ---------------------------------------------------------------------------
  function renderCompModel(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var sentences = Array.isArray(item.sentences) && item.sentences.length
      ? item.sentences
      : [
          'Cool-roof paint reflects sunlight instead of trapping heat on flat apartment buildings.',
          'In a two-summer city study, blocks with painted roofs stayed up to four degrees cooler during afternoon heat waves.',
        ];
    var evIdx = Number(item.evidenceIndex);
    if (!isFinite(evIdx) || evIdx < 0 || evIdx >= sentences.length) evIdx = sentences.length - 1;
    var sentNodes = [];
    var step1Done = false;
    var locked = false;

    var wrap = el('div', { class: 'cp-model-wrap', 'data-comp-model': '' });
    var headRow = el('div', { class: 'cp-model-head' }, [
      el('div', { class: 'cp-badge-row' }, [
        el('span', { class: 'cp-badge', text: 'Strategy Mini-Lesson \u00b7 Not Scored' }),
        item.genreLabel ? el('span', { class: 'cp-badge cp-genre', text: item.genreLabel }) : null,
      ]),
    ]);

    if (typeof ctx.deviceVoice === 'function' && !isCheck) {
      headRow.appendChild(el('button', {
        type: 'button',
        class: 'cp-model-btn',
        'data-comp-model-hear': '',
        text: '\u25B6 Read example',
        on: {
          click: function () {
            if (typeof ctx.support === 'function') ctx.support('readAloud');
            var v = ctx.deviceVoice('en-US');
            if (v && typeof v.speak === 'function') v.speak(sentences.join(' '));
          },
        },
      }));
    }
    wrap.appendChild(headRow);

    var modelCard = el('div', { class: 'cp-model-card' }, [
      el('p', { class: 'cp-prompt', text: 'Strategy Mini-Lesson: Read, Spot, Prove' }),
      el('ol', { class: 'cp-model-steps' }, [
        el('li', { text: 'Read the numbered paragraph carefully.' }),
        el('li', { text: 'Spot the exact sentence that supports the claim.' }),
        el('li', { text: 'Prove your choice against the text before submitting.' }),
      ]),
    ]);
    var cSvgDoc = ctx.root && ctx.root.ownerDocument;
    if (cSvgDoc && typeof cSvgDoc.createElementNS === 'function') {
      var C_NS = ['ht', 'tp', ':', '/', '/', 'www.', 'w3.org', '/2000/svg'].join('');
      var gLow = String(item.genreLabel || '').toLowerCase();
      var steps = /paired/.test(gLow)
        ? ['1. Read Text A & B', '2. Compare Evidence', '3. Synthesize Proof']
        : (/argument/.test(gLow)
          ? ['1. Spot Main Claim', '2. Weigh Evidence', '3. Check Counterclaim']
          : (/literary/.test(gLow)
            ? ['1. Track Character', '2. Spot Turning Point', '3. Cite Key Detail']
            : ['1. Read & Mark [KEY]', '2. Spot Proof [P#]', '3. Prove Your Answer']));
      var cSvg = cSvgDoc.createElementNS(C_NS, 'svg');
      cSvg.setAttribute('class', 'cp-struct-svg');
      cSvg.setAttribute('data-comp-structure-svg', '1');
      cSvg.setAttribute('viewBox', '0 0 468 50');
      cSvg.setAttribute('width', '468');
      cSvg.setAttribute('height', '50');
      cSvg.setAttribute('role', 'img');
      cSvg.setAttribute('focusable', 'false');
      cSvg.setAttribute('aria-label', 'Reading strategy diagram: ' + steps.join(', then '));
      var fills = ['#eff6ff', '#fef3c7', '#ecfdf5'];
      var strokes = ['#1d4ed8', '#b45309', '#047857'];
      var inks = ['#1e3a8a', '#78350f', '#064e3b'];
      steps.forEach(function (lbl, si) {
        var x = 4 + si * 160;
        var rect = cSvgDoc.createElementNS(C_NS, 'rect');
        rect.setAttribute('x', String(x)); rect.setAttribute('y', '7'); rect.setAttribute('width', '140'); rect.setAttribute('height', '34'); rect.setAttribute('rx', '10');
        rect.setAttribute('fill', fills[si]); rect.setAttribute('stroke', strokes[si]); rect.setAttribute('stroke-width', '2');
        cSvg.appendChild(rect);
        var txt = cSvgDoc.createElementNS(C_NS, 'text');
        txt.setAttribute('x', String(x + 70)); txt.setAttribute('y', '28'); txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('font-size', '11.5'); txt.setAttribute('font-weight', '800'); txt.setAttribute('fill', inks[si]);
        txt.textContent = lbl;
        cSvg.appendChild(txt);
        if (si < 2) {
          var ln = cSvgDoc.createElementNS(C_NS, 'line');
          ln.setAttribute('x1', String(x + 140)); ln.setAttribute('y1', '24'); ln.setAttribute('x2', String(x + 160)); ln.setAttribute('y2', '24');
          ln.setAttribute('stroke', '#334155'); ln.setAttribute('stroke-width', '2');
          cSvg.appendChild(ln);
        }
      });
      modelCard.appendChild(cSvg);
    }
    wrap.appendChild(modelCard);

    var pBody = el('div', {});
    sentences.forEach(function (sText, idx) {
      var sp = el('span', { class: 'cp-sent', 'data-comp-model-sent': String(idx), text: String(sText) + ' ' });
      sentNodes.push(sp);
      pBody.appendChild(sp);
    });
    var paraEl = el('div', { class: 'cp-para', 'data-comp-model-para': '0' }, [
      el('span', { class: 'cp-para-num', text: 'P1' }),
      pBody,
    ]);
    var passageBox = el('section', { class: 'cp-model-passage', 'aria-label': item.microTitle || 'Strategy Micro-Example' }, [
      el('h3', { class: 'cp-passage-title', text: item.microTitle || 'Micro-Example' }),
      paraEl,
      el('p', { class: 'cp-model-q', text: 'Model check: ' + (item.modelQuestion || 'Which sentence proves the claim directly?') }),
    ]);
    wrap.appendChild(passageBox);

    var revealSlot = el('div', { 'data-comp-model-reveal': '', hidden: true });
    wrap.appendChild(revealSlot);

    function revealEvidence() {
      paraEl.classList.add('is-spotlight');
      if (sentNodes[evIdx]) sentNodes[evIdx].classList.add('is-evidence-hit');
      revealSlot.textContent = '';
      revealSlot.hidden = false;
      var box = el('div', { class: 'cp-lookback', role: 'status', 'aria-live': 'polite' }, [
        el('p', { class: 'cp-lookback-title', text: 'Text Evidence Proven \u00b7 Paragraph 1, Sentence ' + (evIdx + 1) }),
        el('p', { class: 'cp-lookback-body', text: item.evidenceTakeaway || 'The highlighted sentence provides the exact proof from the text.' }),
        item.passageTitle ? el('p', {
          class: 'cp-lookback-body',
          text: 'Up next: "' + item.passageTitle + '"' + (item.firstSkillLabel ? (' (' + item.firstSkillLabel + ')') : '') + '.',
        }) : null,
      ]);
      revealSlot.appendChild(box);
    }

    var startBtn = el('button', {
      type: 'button',
      class: 'cp-model-btn',
      'data-comp-model-start': '',
      disabled: true,
      'aria-disabled': 'true',
      text: 'Start Passage',
      on: {
        click: function () {
          if (!step1Done || locked || (typeof ctx.isDone === 'function' && ctx.isDone())) return;
          locked = true;
          lockAll();
          if (typeof ctx.practice === 'function') {
            ctx.practice('read', 'Strategy mini-lesson complete. Starting passage.', { advance: true });
          } else if (typeof ctx.answer === 'function') {
            ctx.answer('modeled', true, { correctText: 'Strategy mini-lesson complete. Starting passage.' });
          }
        },
      },
    });

    var step1Btn = el('button', {
      type: 'button',
      class: 'primary cp-model-btn',
      'data-comp-model-step1': '',
      'aria-pressed': 'false',
      text: 'Reveal Text Evidence',
      on: {
        click: function () {
          if (locked || (typeof ctx.isDone === 'function' && ctx.isDone())) return;
          if (!step1Done) {
            step1Done = true;
            if (typeof ctx.support === 'function') ctx.support('model_viewed');
            step1Btn.setAttribute('aria-pressed', 'true');
            step1Btn.className = 'cp-model-btn';
            step1Btn.textContent = 'Evidence revealed';
            startBtn.disabled = false;
            startBtn.removeAttribute('aria-disabled');
            startBtn.className = 'primary cp-model-btn';
          }
          revealEvidence();
          if (typeof ctx.announce === 'function') {
            ctx.announce('Text evidence highlighted in Sentence ' + (evIdx + 1) + '. Press Start Passage when ready.');
          }
        },
      },
    });

    function lockAll() {
      step1Btn.disabled = true;
      startBtn.disabled = true;
    }

    var previewVocab = (!isCheck && Array.isArray(item.vocabPreview)) ? item.vocabPreview.slice(0, 5) : [];
    if (previewVocab.length) {
      var pvBox = el('div', { class: 'cp-strat-drawer', 'data-comp-model-vocab': '', role: 'region', 'aria-label': 'Key academic words in this passage' });
      pvBox.appendChild(el('p', { class: 'cp-strat-title', text: 'Optional 30-Second Vocab Warm-Up \u00b7 Key Words in Today\u2019s Passage' }));
      var pvPills = el('div', { class: 'cp-vocab-list' });
      var pvDetail = el('div', { class: 'cp-vocab-card', 'data-comp-model-vocab-detail': '', role: 'status', 'aria-live': 'polite', hidden: true });
      var pvBtns = [];
      previewVocab.forEach(function (vEntry, vi) {
        var pb = el('button', {
          type: 'button',
          class: 'cp-vocab-chip',
          'data-comp-preview-word': String(vEntry.word || '').toLowerCase(),
          'aria-pressed': 'false',
          text: String(vEntry.word || ''),
          on: {
            click: function () {
              pvBtns.forEach(function (b, bi) { b.setAttribute('aria-pressed', bi === vi ? 'true' : 'false'); });
              if (typeof ctx.support === 'function') ctx.support('vocab_preview');
              if (typeof ctx.deviceVoice === 'function') {
                var v = ctx.deviceVoice('en-US');
                if (v && typeof v.speak === 'function') v.speak(String(vEntry.word || ''));
              }
              pvDetail.textContent = '';
              pvDetail.hidden = false;
              pvDetail.appendChild(el('p', { class: 'cp-vocab-word', text: vEntry.word }));
              if (Array.isArray(vEntry.parts) && vEntry.parts.length) {
                var pr = el('div', { class: 'cp-vocab-parts' });
                vEntry.parts.forEach(function (pt) {
                  pr.appendChild(el('span', { class: 'cp-vocab-part', text: String(pt.role || 'part').toUpperCase() + ': ' + pt.text + (pt.meaning ? (' (' + pt.meaning + ')') : '') }));
                });
                pvDetail.appendChild(pr);
              }
              if (vEntry.meaning) pvDetail.appendChild(el('p', { class: 'cp-vocab-mean', text: 'Meaning: ' + vEntry.meaning }));
              if (vEntry.cognate && vEntry.cognate.root) {
                pvDetail.appendChild(el('div', { class: 'cp-cognate', 'data-cognate-bridge': vEntry.cognate.root }, [
                  el('span', { class: 'cp-cognate-tag', text: 'Cognate Bridge' }),
                  'Root "' + vEntry.cognate.root + '" \u00b7 Espa\u00f1ol: ' + vEntry.cognate.es + ' \u00b7 Fran\u00e7ais: ' + vEntry.cognate.fr,
                ]));
              }
            },
          },
        });
        pvBtns.push(pb);
        pvPills.appendChild(pb);
      });
      pvBox.appendChild(pvPills);
      pvBox.appendChild(pvDetail);
      wrap.appendChild(pvBox);
    }

    wrap.appendChild(el('div', { class: 'cp-actions' }, [step1Btn, startBtn]));
    ctx.root.appendChild(wrap);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () {
        locked = true;
        step1Done = true;
        revealEvidence();
        lockAll();
      },
    };
  }

  function prepareCompModelCheck(raw) {
    return { item: Object.assign({}, raw, { practice: true, answer: 'modeled' }) };
  }

  function scoreCompModel() { return true; }

  // ---------------------------------------------------------------------------
  // Adapter 1: comp_passage_item (Split-Pane Reader + Synced Audio + 2-Step Look Back + Rescue)
  // ---------------------------------------------------------------------------
  function renderCompPassageItem(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var paragraphs = Array.isArray(item.paragraphs) ? item.paragraphs : [];
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var expected = String(item.target || '').trim();
    var evP = Number(item.evidenceParagraph);
    var evS = Number(item.evidenceSentence);
    var splitAt = Number(item.textSplitIndex) > 0 ? Math.floor(Number(item.textSplitIndex)) : 0;
    var letters = 'ABCDEFGH';
    var tried = Object.create(null);
    var buttons = [];
    var paraNodes = [];
    var sentNodes = Object.create(null);
    var flatSents = [];
    var sentIdxByCoord = Object.create(null);
    var rulerOn = false;
    var rulerIdx = 0;
    var locked = false;

    // Practice-only Active Reading marks (persisted across questions via ctx.sessionCache) + Tap-to-Define Vocabulary
    var markCache = (ctx.sessionCache && typeof ctx.sessionCache === 'object') ? ctx.sessionCache : null;
    var marksMap = (!isCheck && markCache)
      ? (markCache.compMarks && typeof markCache.compMarks === 'object' ? markCache.compMarks : (markCache.compMarks = {}))
      : {};
    var markMode = 'off';
    var markBtns = {};
    var markStatusEl = null;
    var MARK_LABELS = { key: '[KEY]', ev: '[EV]', q: '[?]' };
    var vocabList = (!isCheck && Array.isArray(item.vocabGlossary)) ? item.vocabGlossary : [];
    var vocabByLower = Object.create(null);
    vocabList.forEach(function (v) {
      if (v && v.word) vocabByLower[String(v.word).toLowerCase()] = v;
    });
    var vocabDrawerOpen = false;
    var vocabDrawerEl = null;
    var vocabCardEl = null;
    var vocabToggleBtn = null;
    var vocabChipBtns = {};
    var activeVocabWord = '';
    var inlineMatched = Object.create(null);

    // Sentence-synced Read-Aloud state (self-contained for standalone HTML serialization)
    var doc = ctx.root && ctx.root.ownerDocument;
    var win = doc && doc.defaultView;
    var directClips = (item.sentenceAudio && typeof item.sentenceAudio === 'object') ? item.sentenceAudio : null;
    var clipKeys = (item.sentenceAudioKeys && typeof item.sentenceAudioKeys === 'object') ? item.sentenceAudioKeys : null;
    var canReadAloud = (!isCheck || !!item.allowReadAloudInCheck) && (typeof ctx.deviceVoice === 'function' || !!directClips || !!clipKeys);
    var speeds = [0.85, 1.0, 1.15];
    var speedIdx = 1;
    var raRun = 0;
    var raIdx = 0;
    var raPlaying = false;
    var raPaused = false;
    var raVoice = null;
    var raAudio = null;
    var raPlayBtn = null;
    var raPauseBtn = null;
    var raStopBtn = null;
    var raSpeedBtn = null;
    var raStatusEl = null;

    function clearSpeaking() {
      for (var i = 0; i < flatSents.length; i++) {
        if (flatSents[i].node) flatSents[i].node.classList.remove('is-speaking');
      }
    }
    function stopMediaOnly() {
      if (raAudio) {
        try { raAudio.onended = raAudio.onerror = null; raAudio.pause(); } catch (_) {}
        raAudio = null;
      }
      if (raVoice && typeof raVoice.stop === 'function') {
        try { raVoice.stop(); } catch (_) {}
      }
      if (typeof ctx.stop === 'function') {
        try { ctx.stop(true); } catch (_) {}
      }
    }
    function updateRaButtons() {
      if (raPlayBtn) {
        raPlayBtn.textContent = raPaused ? 'Resume' : (raPlaying ? 'Playing' : 'Listen');
        raPlayBtn.setAttribute('aria-pressed', raPlaying ? 'true' : 'false');
      }
      if (raPauseBtn) raPauseBtn.disabled = !raPlaying;
      if (raStopBtn) raStopBtn.disabled = !raPlaying && !raPaused;
    }
    function stopReadAloud(note) {
      raRun++;
      raPlaying = false;
      raPaused = false;
      stopMediaOnly();
      clearSpeaking();
      updateRaButtons();
      if (raStatusEl) raStatusEl.textContent = note || '';
    }
    function pauseReadAloud() {
      if (!raPlaying) return;
      raRun++;
      raPlaying = false;
      raPaused = true;
      stopMediaOnly();
      updateRaButtons();
      var cur = flatSents[raIdx];
      if (raStatusEl && cur) {
        raStatusEl.textContent = 'Paused at Paragraph ' + (cur.pi + 1) + ', Sentence ' + (cur.si + 1) + '. Press Resume to continue.';
      }
    }
    function speakAt(idx, fromUser) {
      if (!canReadAloud || !flatSents.length) return;
      if (idx < 0 || idx >= flatSents.length) { stopReadAloud('Finished reading passage.'); return; }
      if (fromUser && typeof ctx.support === 'function') ctx.support('readAloud');
      stopMediaOnly();
      clearSpeaking();
      var mine = ++raRun;
      raIdx = idx;
      raPlaying = true;
      raPaused = false;
      updateRaButtons();
      var entry = flatSents[idx];
      var rate = speeds[speedIdx];
      if (entry.node) {
        entry.node.classList.add('is-speaking');
        try { if (typeof entry.node.scrollIntoView === 'function') entry.node.scrollIntoView({ block: 'nearest' }); } catch (_) {}
      }
      var speedStr = rate.toFixed(rate === 1 ? 1 : 2) + 'x';
      if (raStatusEl) {
        raStatusEl.textContent = 'Reading Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' (' + speedStr + ').';
      }
      try { if (doc && doc.documentElement) doc.documentElement.setAttribute('data-audio-speed', String(rate)); } catch (_) {}

      // Path A: Direct data URI on item.sentenceAudio['s_p_s']
      var directUri = directClips && directClips[entry.clipKey];
      if (typeof directUri === 'string' && /^data:audio\//i.test(directUri) && win && typeof win.Audio === 'function') {
        try {
          var a = new win.Audio(directUri);
          raAudio = a;
          try { a.playbackRate = rate; } catch (_) {}
          a.onended = function () {
            if (mine !== raRun || raPaused) return;
            speakAt(idx + 1, false);
          };
          a.onerror = function () {
            if (mine !== raRun || raPaused) return;
            if (raStatusEl) raStatusEl.textContent = 'Audio clip could not play. Highlighting sentence for guided pacing.';
          };
          var playRes = a.play();
          if (playRes && typeof playRes.catch === 'function') {
            playRes.catch(function () {});
          }
          return;
        } catch (_) {}
      }

      // Path B: Embedded clip in lesson.audio['s_p_s'] via ctx.play
      if (clipKeys && clipKeys[entry.clipKey] && typeof ctx.play === 'function') {
        Promise.resolve(ctx.play(entry.clipKey, rate)).then(function (ok) {
          if (mine !== raRun || raPaused) return;
          if (ok !== false) speakAt(idx + 1, false);
          else if (raStatusEl) raStatusEl.textContent = 'Audio clip unavailable. Highlighting sentence for guided pacing.';
        });
        return;
      }

      // Path C: Local device voice chained sentence-by-sentence
      var v = typeof ctx.deviceVoice === 'function' ? ctx.deviceVoice('en-US') : null;
      raVoice = v;
      if (!v || typeof v.speak !== 'function' || (typeof v.available === 'function' && !v.available())) {
        if (raStatusEl) {
          raStatusEl.textContent = 'Local device voice unavailable in this browser. Highlighting Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' for visual pacing.';
        }
        return;
      }
      var started = v.speak(entry.text, function (ok) {
        if (mine !== raRun || raPaused) return;
        if (ok === false) {
          if (raStatusEl) {
            raStatusEl.textContent = 'Local device voice unavailable in this browser. Highlighting Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' for visual pacing.';
          }
          return;
        }
        if (idx + 1 < flatSents.length) speakAt(idx + 1, false);
        else stopReadAloud('Finished reading passage.');
      });
      if (started === false && mine === raRun && raStatusEl) {
        raStatusEl.textContent = 'Local device voice unavailable in this browser. Highlighting Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' for visual pacing.';
      }
    }

    var split = el('div', { class: 'cp-split', 'data-comp-item': '' });

    // Left Pane: Numbered Passage (with optional Text A / Text B headers)
    var pPane = el('section', { class: 'cp-passage-pane', 'aria-label': 'Reading passage: ' + (item.passageTitle || 'Passage') });
    var pHead = el('div', { class: 'cp-passage-head' }, [
      el('h3', { class: 'cp-passage-title', text: item.passageTitle || 'Reading Passage' }),
    ]);
    var toolBar = el('div', { class: 'cp-tools' });

    var rulerBtn = el('button', {
      type: 'button',
      'aria-pressed': 'false',
      text: 'Focus paragraph',
      on: {
        click: function () {
          rulerOn = !rulerOn;
          if (rulerOn && markMode !== 'off' && markBtns.off) markBtns.off.click();
          rulerBtn.setAttribute('aria-pressed', rulerOn ? 'true' : 'false');
          paraNodes.forEach(function (pn, idx) {
            pn.classList.toggle('is-ruler', rulerOn && idx === rulerIdx);
          });
        },
      },
    });
    toolBar.appendChild(rulerBtn);

    // Wave 9 (2026-12-26): Deterministic inline Syllable Breaks toggle for Practice mode
    // (especially helpful for Grades 2-5 and decoding-support readers). Screen readers always get plain text.
    var sylModeOn = false;
    var sylToggleBtn = null;
    var cognateMap = (!isCheck && item && item.cognateMap && typeof item.cognateMap === 'object') ? item.cognateMap : null;
    var cognateKeys = cognateMap ? Object.keys(cognateMap) : [];
    var cognateLang = String((item && item.cognateLang) || 'es').toUpperCase();
    var cognateModeOn = false;
    var cognateToggleBtn = null;
    function refreshPassageSentenceDisplays() {
      flatSents.forEach(function (fs) {
        if (!fs || !fs.node) return;
        fs.node.textContent = '';
        appendSentenceContent(fs.node, fs.text);
        applySentMarkVisual(fs.pi + ':' + fs.si, fs.node);
        if (sylModeOn || cognateModeOn) fs.node.setAttribute('aria-label', fs.text);
        else fs.node.removeAttribute('aria-label');
      });
    }
    function splitWordSyllables(word) {
      var w = String(word || '');
      if (w.length < 6 || !/^[A-Za-z]+$/.test(w)) return w;
      var DOT = '\u00b7';
      var out = w;
      out = out.replace(/^(un|re|dis|pre|mis|sub|non|over|under|inter|trans)(?=[a-z]{3,})/i, '$1' + DOT);
      out = out.replace(/(tion|sion|ment|ness|less|able|ible|ful|ing|est)$/i, function (m, suf, off) {
        return off >= 3 && out.charAt(off - 1) !== DOT ? (DOT + suf) : m;
      });
      // VCCV medial split (avoiding common digraphs/blends)
      out = out.replace(/([aeiouy])([bcdfghjklmnpqrstvwxz])([bcdfghjklmnpqrstvwxz])([aeiouy])/gi, function (m, v1, c1, c2, v2) {
        var pair = (c1 + c2).toLowerCase();
        if (/^(ch|sh|th|wh|ph|ck|ng|qu|tr|dr|cr|br|fr|gr|pr|pl|cl|bl|fl|gl|sl|sp|st|sk|sm|sn|sw)$/.test(pair)) {
          return v1 + DOT + c1 + c2 + v2;
        }
        return v1 + c1 + DOT + c2 + v2;
      });
      return out.split(DOT).join('') === w ? out : w;
    }
    if (!isCheck) {
      sylToggleBtn = el('button', {
        type: 'button',
        'data-cp-syl-btn': '',
        'aria-pressed': 'false',
        text: 'Syllables (a\u00b7round)',
        on: {
          click: function () {
            sylModeOn = !sylModeOn;
            sylToggleBtn.setAttribute('aria-pressed', sylModeOn ? 'true' : 'false');
            refreshPassageSentenceDisplays();
            if (sylModeOn && typeof ctx.support === 'function') ctx.support('syllable_breaks');
            if (typeof ctx.announce === 'function') ctx.announce(sylModeOn ? 'Syllable breaks shown on longer words.' : 'Syllable breaks hidden.');
          },
        },
      });
      toolBar.appendChild(sylToggleBtn);
      var chunkModeOn = false;
      var chunkIdx = 0;
      var chunkNavEl = null;
      var chunkLabelEl = null;
      var chunkPrevBtn = null;
      var chunkNextBtn = null;
      var syncChunkView = function () {
        if (!paraNodes.length) return;
        if (chunkIdx < 0) chunkIdx = 0;
        if (chunkIdx >= paraNodes.length) chunkIdx = paraNodes.length - 1;
        paraNodes.forEach(function (pn, idx) { pn.hidden = chunkModeOn && idx !== chunkIdx; });
        if (chunkNavEl) chunkNavEl.hidden = !chunkModeOn;
        if (chunkLabelEl) chunkLabelEl.textContent = 'Paragraph ' + (chunkIdx + 1) + ' of ' + paraNodes.length;
        if (chunkPrevBtn) chunkPrevBtn.disabled = chunkIdx <= 0;
        if (chunkNextBtn) chunkNextBtn.disabled = chunkIdx >= paraNodes.length - 1;
      };
      if (paragraphs.length >= 2) {
        var chunkToggleBtn = el('button', {
          type: 'button',
          'data-cp-chunk-btn': '',
          'aria-pressed': 'false',
          text: '1 Paragraph',
          on: {
            click: function () {
              chunkModeOn = !chunkModeOn;
              chunkToggleBtn.setAttribute('aria-pressed', chunkModeOn ? 'true' : 'false');
              syncChunkView();
              if (chunkModeOn && typeof ctx.support === 'function') ctx.support('chunked_reading');
              if (typeof ctx.announce === 'function') ctx.announce(chunkModeOn ? ('Showing Paragraph ' + (chunkIdx + 1) + ' of ' + paraNodes.length + '.') : 'Showing all paragraphs.');
            },
          },
        });
        toolBar.appendChild(chunkToggleBtn);
      }
      if (cognateKeys.length > 0) {
        cognateToggleBtn = el('button', {
          type: 'button',
          'data-cp-cognate-btn': '',
          'aria-pressed': 'false',
          text: 'Cognates (' + cognateLang + ': ' + cognateKeys.length + ')',
          on: {
            click: function () {
              cognateModeOn = !cognateModeOn;
              cognateToggleBtn.setAttribute('aria-pressed', cognateModeOn ? 'true' : 'false');
              refreshPassageSentenceDisplays();
              if (cognateModeOn && typeof ctx.support === 'function') ctx.support('cognate_bridge');
              if (typeof ctx.announce === 'function') ctx.announce(cognateModeOn ? ('Showing ' + cognateKeys.length + ' ' + cognateLang + ' academic cognates inline.') : 'Inline cognates hidden.');
            },
          },
        });
        toolBar.appendChild(cognateToggleBtn);
      }
    }

    function openVocabCard(entry) {
      if (!entry || !vocabCardEl) return;
      activeVocabWord = String(entry.word || '').toLowerCase();
      if (typeof ctx.support === 'function') ctx.support('vocab_glossary');
      Object.keys(vocabChipBtns).forEach(function (k) {
        vocabChipBtns[k].setAttribute('aria-pressed', k === activeVocabWord ? 'true' : 'false');
      });
      vocabCardEl.textContent = '';
      vocabCardEl.hidden = false;
      var headActions = [];
      if (typeof ctx.deviceVoice === 'function') {
        headActions.push(el('button', {
          type: 'button',
          class: 'cp-ra-btn',
          'data-cp-vocab-hear': activeVocabWord,
          text: '\u25B6 Hear word',
          on: {
            click: function () {
              if (typeof ctx.support === 'function') ctx.support('wordReplays');
              var v = ctx.deviceVoice('en-US');
              if (v && typeof v.speak === 'function') v.speak(entry.word);
            },
          },
        }));
      }
      headActions.push(el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-vocab-close': '',
        text: 'Close',
        on: {
          click: function () {
            vocabCardEl.hidden = true;
            activeVocabWord = '';
            Object.keys(vocabChipBtns).forEach(function (k) { vocabChipBtns[k].setAttribute('aria-pressed', 'false'); });
          },
        },
      }));
      vocabCardEl.appendChild(el('div', { class: 'cp-vocab-head' }, [
        el('p', { class: 'cp-vocab-word', text: entry.word }),
        el('div', { class: 'cp-tools' }, headActions),
      ]));
      if (Array.isArray(entry.parts) && entry.parts.length) {
        var partsRow = el('div', { class: 'cp-vocab-parts' });
        entry.parts.forEach(function (pt) {
          partsRow.appendChild(el('span', {
            class: 'cp-vocab-part',
            text: String(pt.role || 'part').toUpperCase() + ': ' + pt.text + (pt.meaning ? (' (' + pt.meaning + ')') : ''),
          }));
        });
        vocabCardEl.appendChild(partsRow);
      }
      if (entry.meaning) {
        vocabCardEl.appendChild(el('p', { class: 'cp-vocab-mean', text: 'Meaning: ' + entry.meaning }));
      }
      if (entry.cognate && entry.cognate.root) {
        var cg = entry.cognate;
        if (typeof ctx.support === 'function') ctx.support('cognate_bridge');
        vocabCardEl.appendChild(el('div', { class: 'cp-cognate', 'data-cognate-bridge': cg.root }, [
          el('span', { class: 'cp-cognate-tag', text: 'Cognate Bridge' }),
          'Root "' + cg.root + '" (' + (cg.meaning || '') + ') \u00b7 Espa\u00f1ol: ' + cg.es + ' \u00b7 Fran\u00e7ais: ' + cg.fr,
        ]));
      }
      if (typeof ctx.announce === 'function') ctx.announce(entry.word + ': ' + (entry.meaning || ''));
    }

    if (!isCheck && vocabList.length) {
      vocabToggleBtn = el('button', {
        type: 'button',
        'data-cp-vocab-toggle': '',
        'aria-pressed': 'false',
        text: 'Word Parts (' + vocabList.length + ')',
        on: {
          click: function () {
            vocabDrawerOpen = !vocabDrawerOpen;
            vocabToggleBtn.setAttribute('aria-pressed', vocabDrawerOpen ? 'true' : 'false');
            if (vocabDrawerEl) vocabDrawerEl.hidden = !vocabDrawerOpen;
          },
        },
      });
      toolBar.appendChild(vocabToggleBtn);
    }
    var signalLegendEl = null;
    var signalsOn = false;
    var SIGNAL_LEXICON = {
      because: 'CAUSE', therefore: 'CAUSE', consequently: 'CAUSE', since: 'CAUSE', resulted: 'CAUSE', causes: 'CAUSE', caused: 'CAUSE',
      however: 'CONTRAST', although: 'CONTRAST', whereas: 'CONTRAST', instead: 'CONTRAST', despite: 'CONTRAST', while: 'CONTRAST', unlike: 'CONTRAST', nevertheless: 'CONTRAST',
      evidence: 'EVIDENCE', study: 'EVIDENCE', data: 'EVIDENCE', research: 'EVIDENCE', measured: 'EVIDENCE', proves: 'EVIDENCE', demonstrates: 'EVIDENCE',
      first: 'SEQUENCE', meanwhile: 'SEQUENCE', finally: 'SEQUENCE', subsequently: 'SEQUENCE', during: 'SEQUENCE', eventually: 'SEQUENCE',
    };
    if (!isCheck) {
      var sigBtn = el('button', {
        type: 'button',
        'data-cp-signal-toggle': '',
        'aria-pressed': 'false',
        text: 'Signal Words',
        on: {
          click: function () {
            signalsOn = !signalsOn;
            sigBtn.setAttribute('aria-pressed', signalsOn ? 'true' : 'false');
            pPane.classList.toggle('cp-show-signals', signalsOn);
            if (signalLegendEl) signalLegendEl.hidden = !signalsOn;
            if (signalsOn && typeof ctx.support === 'function') ctx.support('signal_words');
          },
        },
      });
      toolBar.appendChild(sigBtn);
    }
    var orfPanelEl = null;
    var orfMicHandle = null;
    if (!isCheck && typeof ctx.studentMic === 'function') {
      var orfOpen = false;
      var orfBtn = el('button', {
        type: 'button',
        'data-cp-orf-toggle': '',
        'aria-pressed': 'false',
        text: 'Read-Back Mic',
        on: {
          click: function () {
            orfOpen = !orfOpen;
            orfBtn.setAttribute('aria-pressed', orfOpen ? 'true' : 'false');
            if (orfPanelEl) {
              if (orfOpen && !orfMicHandle) {
                try {
                  orfMicHandle = ctx.studentMic({
                    itemId: item.id || 'comp-orf',
                    onRecordStart: function () { stopReadAloud('Paused playback while recording.'); },
                  });
                  if (orfMicHandle && orfMicHandle.el) {
                    var micHost = orfPanelEl.querySelector('[data-cp-orf-mic-host]');
                    if (micHost) micHost.appendChild(orfMicHandle.el);
                  }
                } catch (_) {}
              }
              orfPanelEl.hidden = !orfOpen;
            }
            if (orfOpen && typeof ctx.support === 'function') ctx.support('orf_readback');
          },
        },
      });
      toolBar.appendChild(orfBtn);
      var orfChecks = el('div', { class: 'cp-orf-checks', role: 'group', 'aria-label': 'Oral reading fluency self-check' }, [
        'Smooth phrasing',
        'Paused at punctuation',
        'Steady clear pace',
      ].map(function (lbl, ci) {
        var cb = el('input', { type: 'checkbox', 'data-cp-orf-check': String(ci) });
        return el('label', {}, [cb, lbl]);
      }));
      orfPanelEl = el('div', { class: 'cp-orf-panel', 'data-cp-orf-panel': '', role: 'region', 'aria-label': 'Oral reading read-back practice', hidden: true }, [
        el('p', { class: 'cp-strat-title', text: '1-Minute Passage Read-Back (Local Device Only \u00b7 Never Uploaded)' }),
        el('div', { 'data-cp-orf-mic-host': '' }),
        orfChecks,
      ]);
    }
    var readingTools = el('details', { class: 'cp-reading-tools' }, [
      el('summary', { text: 'Tools', 'aria-label': 'Reading tools' }), toolBar,
    ]);

    function applySentMarkVisual(coord, spNode) {
      if (!spNode) return;
      var cur = marksMap[coord] || '';
      spNode.classList.toggle('is-mark-key', cur === 'key');
      spNode.classList.toggle('is-mark-ev', cur === 'ev');
      spNode.classList.toggle('is-mark-q', cur === 'q');
      var oldTag = spNode.querySelector('.cp-mark-tag');
      if (oldTag && oldTag.parentNode) oldTag.parentNode.removeChild(oldTag);
      if (cur && MARK_LABELS[cur]) {
        var tag = el('span', { class: 'cp-mark-tag', 'aria-hidden': 'true', text: MARK_LABELS[cur] });
        spNode.insertBefore(tag, spNode.firstChild);
      }
    }

    if (!isCheck) {
      var markBar = el('div', { class: 'cp-mark-bar', 'data-cp-mark-bar': '', role: 'group', 'aria-label': 'Active reading highlight tools' });
      [
        { id: 'off', label: 'Mark: Off' },
        { id: 'key', label: '\u2605 Key Idea' },
        { id: 'ev', label: 'Mark evidence' },
        { id: 'q', label: '? Question' },
      ].forEach(function (m) {
        var mb = el('button', {
          type: 'button',
          class: 'cp-mark-btn',
          'data-cp-mark-mode': m.id,
          'aria-pressed': m.id === markMode ? 'true' : 'false',
          text: m.label,
          on: {
            click: function () {
              markMode = markMode === m.id ? 'off' : m.id;
              if (rulerOn && markMode !== 'off') rulerBtn.click();
              Object.keys(markBtns).forEach(function (k) {
                markBtns[k].setAttribute('aria-pressed', k === markMode ? 'true' : 'false');
              });
              markBtns.ev.textContent = markMode === 'ev' ? 'Done highlighting' : 'Mark evidence';
              flatSents.forEach(function (entry, i) {
                if (markMode !== 'off') {
                  entry.node.setAttribute('role', 'button');
                  entry.node.tabIndex = i === 0 ? 0 : -1;
                  entry.node.setAttribute('aria-pressed', String(marksMap[entry.pi + ':' + entry.si] === markMode));
                } else {
                  entry.node.removeAttribute('role');
                  entry.node.removeAttribute('tabindex');
                  entry.node.removeAttribute('aria-pressed');
                }
              });
              if (markStatusEl) {
                markStatusEl.textContent = markMode === 'off'
                  ? ''
                  : 'Select a sentence to mark it. Select again to clear. Arrow keys move between sentences.';
              }
            },
          },
        });
        markBtns[m.id] = mb;
        if (m.id !== 'ev') markBar.appendChild(mb);
      });
      markBar.appendChild(el('button', {
        type: 'button',
        class: 'cp-mark-btn',
        'data-cp-mark-clear': '',
        text: 'Clear marks',
        on: {
          click: function () {
            Object.keys(marksMap).forEach(function (k) { delete marksMap[k]; });
            flatSents.forEach(function (fs) {
              applySentMarkVisual(fs.pi + ':' + fs.si, fs.node);
              if (markMode !== 'off') fs.node.setAttribute('aria-pressed', 'false');
            });
            if (markStatusEl) markStatusEl.textContent = 'Cleared all passage marks.';
          },
        },
      }));
      markStatusEl = el('p', { class: 'cp-ra-status', 'data-cp-mark-status': '', role: 'status', 'aria-live': 'polite', text: '' });
      readingTools.appendChild(markBar);
    }

    if (canReadAloud) {
      var raBar = el('div', { class: 'cp-ra-bar', role: 'group', 'aria-label': 'Read-aloud controls' });
      raPlayBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-play': '',
        'aria-pressed': 'false',
        text: 'Listen',
        on: {
          click: function () {
            if (raPlaying) return;
            speakAt(raPaused ? raIdx : 0, true);
          },
        },
      });
      raPauseBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-pause': '',
        disabled: true,
        text: 'Pause',
        on: { click: function () { pauseReadAloud(); } },
      });
      raStopBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-stop': '',
        disabled: true,
        text: 'Stop',
        on: { click: function () { stopReadAloud('Reading stopped.'); } },
      });
      raSpeedBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-speed': '',
        'aria-label': 'Reading speed 1.0x',
        text: '1.0x',
        on: {
          click: function () {
            speedIdx = (speedIdx + 1) % speeds.length;
            var r = speeds[speedIdx];
            var lbl = r.toFixed(r === 1 ? 1 : 2) + 'x';
            raSpeedBtn.textContent = lbl;
            raSpeedBtn.setAttribute('aria-label', 'Reading speed ' + lbl);
            try { if (doc && doc.documentElement) doc.documentElement.setAttribute('data-audio-speed', String(r)); } catch (_) {}
            if (raAudio) { try { raAudio.playbackRate = r; } catch (_) {} }
          },
        },
      });
      raStatusEl = el('p', { class: 'cp-ra-status', 'data-cp-ra-status': '', role: 'status', 'aria-live': 'polite', text: '' });
      raBar.appendChild(raPlayBtn);
      raBar.appendChild(raPauseBtn);
      raBar.appendChild(raStopBtn);
      raBar.classList.add('cp-ra-primary');
      toolBar.appendChild(raSpeedBtn);
      pHead.appendChild(raBar);
    }
    if (markBtns.ev) pHead.appendChild(markBtns.ev);
    pHead.appendChild(readingTools);
    if (raStatusEl) pHead.appendChild(raStatusEl);
    if (markStatusEl) pHead.appendChild(markStatusEl);
    if (orfPanelEl) pHead.appendChild(orfPanelEl);
    pPane.tabIndex = 0;
    if (!isCheck) {
      signalLegendEl = el('div', { class: 'cp-sig-legend', 'data-cp-signal-legend': '', role: 'note', hidden: true }, [
        'Text Structure Signals: [CAUSE] cause & effect \u00b7 [CONTRAST] shift or counterpoint \u00b7 [EVIDENCE] proof & data \u00b7 [SEQUENCE] time order',
      ]);
      pPane.appendChild(signalLegendEl);
    }

    if (!isCheck && vocabList.length) {
      vocabDrawerEl = el('div', { class: 'cp-vocab-drawer', 'data-cp-vocab-drawer': '', role: 'group', 'aria-label': 'Academic word parts glossary', hidden: true });
      vocabList.forEach(function (entry) {
        var lw = String(entry.word || '').toLowerCase();
        var cb = el('button', {
          type: 'button',
          class: 'cp-vocab-chip',
          'data-cp-vocab-chip': lw,
          'aria-pressed': 'false',
          text: entry.word,
          on: { click: function () { openVocabCard(entry); } },
        });
        vocabChipBtns[lw] = cb;
        vocabDrawerEl.appendChild(cb);
      });
      pPane.appendChild(vocabDrawerEl);
      vocabCardEl = el('div', { class: 'cp-vocab-card', 'data-cp-vocab-card': '', role: 'region', 'aria-label': 'Word parts definition', 'aria-live': 'polite', hidden: true });
      pPane.appendChild(vocabCardEl);
    }

    function appendSentenceContent(targetSpan, textStr) {
      if (isCheck || !doc) {
        targetSpan.appendChild(doc ? doc.createTextNode(textStr + ' ') : el('span', { text: textStr + ' ' }));
        return;
      }
      var tokens = textStr.split(/([A-Za-z]+)/);
      for (var ti = 0; ti < tokens.length; ti++) {
        var tok = tokens[ti];
        if (!tok) continue;
        var low = tok.toLowerCase();
        if (/^[A-Za-z]+$/.test(tok) && vocabList.length && vocabByLower[low] && !inlineMatched[low]) {
          inlineMatched[low] = true;
          (function (entry, displayTok) {
            targetSpan.appendChild(el('button', {
              type: 'button',
              class: 'cp-vocab-btn',
              'data-cp-vocab-word': String(entry.word || '').toLowerCase(),
              'aria-label': sylModeOn ? displayTok : undefined,
              title: 'Inspect word parts and meaning for ' + displayTok,
              text: sylModeOn ? splitWordSyllables(displayTok) : displayTok,
              on: {
                click: function (ev) {
                  if (markMode !== 'off') return;
                  if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
                  openVocabCard(entry);
                },
              },
            }));
          })(vocabByLower[low], tok);
        } else if (/^[A-Za-z]+$/.test(tok) && Object.prototype.hasOwnProperty.call(SIGNAL_LEXICON, low)) {
          var sigType = SIGNAL_LEXICON[low];
          targetSpan.appendChild(el('span', { class: 'cp-sig-word', 'data-cp-signal': sigType }, [
            el('span', { class: 'cp-sig-tag', 'aria-hidden': 'true', text: '[' + sigType + ']' }),
            sylModeOn ? splitWordSyllables(tok) : tok,
          ]));
        } else if (/^[A-Za-z]+$/.test(tok) && cognateModeOn && cognateMap && (cognateMap[low] || cognateMap[low.replace(/s$/, '')])) {
          var cogEntry = cognateMap[low] || cognateMap[low.replace(/s$/, '')];
          targetSpan.appendChild(el('span', { class: 'cp-cog-word', 'data-cp-cog-word': cogEntry.en, title: cogEntry.en + ' = ' + cogEntry.cognate + ' (' + cognateLang + '): ' + (cogEntry.def || '') }, [
            sylModeOn ? splitWordSyllables(tok) : tok,
            el('span', { class: 'cp-cog-tag', 'data-cp-cog-badge': cogEntry.en, 'aria-hidden': 'true', text: cognateLang.toLowerCase() + ': ' + cogEntry.cognate }),
          ]));
        } else {
          targetSpan.appendChild(doc.createTextNode(sylModeOn && /^[A-Za-z]{6,}$/.test(tok) ? splitWordSyllables(tok) : tok));
        }
      }
      targetSpan.appendChild(doc.createTextNode(' '));
    }

    paragraphs.forEach(function (sents, pi) {
      if (splitAt > 0 && pi === 0) {
        pPane.appendChild(el('div', { class: 'cp-text-header', 'data-cp-text-header': 'A' }, [
          el('span', { class: 'cp-text-tag', text: 'Text A' }),
          el('span', { class: 'cp-text-name', text: item.titleA || 'First Passage' }),
        ]));
      } else if (splitAt > 0 && pi === splitAt) {
        pPane.appendChild(el('div', { class: 'cp-text-header', 'data-cp-text-header': 'B' }, [
          el('span', { class: 'cp-text-tag', text: 'Text B' }),
          el('span', { class: 'cp-text-name', text: item.titleB || 'Second Passage' }),
        ]));
      }
      var pBody = el('div', {});
      (Array.isArray(sents) ? sents : [String(sents)]).forEach(function (sText, si) {
        var flatIndex = flatSents.length;
        var coord = pi + ':' + si;
        var spAttrs = { class: 'cp-sent', 'data-cp-sent': pi + '-' + si };
        if (canReadAloud || !isCheck) {
          if (canReadAloud) spAttrs['data-cp-read-from'] = coord;
          spAttrs.title = !isCheck ? 'Click to read from here, or mark when a highlight tool is active' : 'Click to read from this sentence';
          spAttrs.on = {
            keydown: function (ev) {
              if (markMode === 'off' || isCheck || ev.target !== sp) return;
              if (ev.key === ' ' || ev.key === 'Enter') {
                ev.preventDefault();
                ev.stopPropagation();
                sp.click();
                return;
              }
              var target = ev.key === 'Home' ? 0 : ev.key === 'End' ? flatSents.length - 1
                : ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? flatIndex + 1
                : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' ? flatIndex - 1 : null;
              if (target === null) return;
              ev.preventDefault();
              ev.stopPropagation();
              if (!flatSents[target]) return;
              sp.tabIndex = -1;
              flatSents[target].node.tabIndex = 0;
              flatSents[target].node.focus();
            },
            click: function (ev) {
              if (rulerOn) return;
              if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
              if (!isCheck && markMode !== 'off') {
                if (marksMap[coord] === markMode) delete marksMap[coord];
                else marksMap[coord] = markMode;
                applySentMarkVisual(coord, sp);
                  sp.setAttribute('aria-pressed', String(marksMap[coord] === markMode));
                if (typeof ctx.support === 'function') ctx.support('active_highlight');
                if (markStatusEl) {
                  markStatusEl.textContent = marksMap[coord]
                    ? ('Highlighted Paragraph ' + (pi + 1) + ', Sentence ' + (si + 1) + ' as ' + MARK_LABELS[marksMap[coord]] + '.')
                    : ('Cleared highlight from Paragraph ' + (pi + 1) + ', Sentence ' + (si + 1) + '.');
                }
                return;
              }
              if (canReadAloud) speakAt(flatIndex, true);
            },
          };
        }
        var sp = el('span', spAttrs);
        appendSentenceContent(sp, String(sText));
        if (!isCheck && marksMap[coord]) applySentMarkVisual(coord, sp);
        sentNodes[pi + '-' + si] = sp;
        sentIdxByCoord[coord] = flatIndex;
        flatSents.push({ pi: pi, si: si, clipKey: 's_' + pi + '_' + si, text: String(sText), node: sp });
        pBody.appendChild(sp);
      });
      var pLead = canReadAloud
        ? el('button', {
            type: 'button',
            class: 'cp-para-num cp-read-from-btn',
            'data-cp-read-from': pi + ':0',
            'aria-label': 'Read from Paragraph ' + (pi + 1),
            title: 'Read from Paragraph ' + (pi + 1),
            text: 'P' + (pi + 1),
            on: {
              click: function (ev) {
                if (ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
                var startIdx = sentIdxByCoord[pi + ':0'];
                if (startIdx != null) speakAt(startIdx, true);
              },
            },
          })
        : el('span', { class: 'cp-para-num', text: 'P' + (pi + 1) });
      var pEl = el('div', {
        class: 'cp-para',
        'data-cp-para': String(pi),
        'data-cp-source': splitAt > 0 ? (pi < splitAt ? 'A' : 'B') : undefined,
        on: {
          click: function () {
            if (!rulerOn) return;
            rulerIdx = pi;
            paraNodes.forEach(function (pn, idx) { pn.classList.toggle('is-ruler', idx === rulerIdx); });
          },
        },
      }, [pLead, pBody]);
      paraNodes.push(pEl);
      pPane.appendChild(pEl);
    });
    if (!isCheck && paragraphs.length >= 2) {
      chunkPrevBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-chunk-prev': '',
        text: '\u2190 Prev',
        on: { click: function () { chunkIdx = Math.max(0, chunkIdx - 1); syncChunkView(); } },
      });
      chunkLabelEl = el('span', { 'data-cp-chunk-label': '', text: 'Paragraph 1 of ' + paragraphs.length });
      chunkNextBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-chunk-next': '',
        text: 'Next \u2192',
        on: { click: function () { chunkIdx = Math.min(paragraphs.length - 1, chunkIdx + 1); syncChunkView(); } },
      });
      chunkNavEl = el('div', { class: 'cp-chunk-nav', 'data-cp-chunk-nav': '', hidden: true, role: 'group', 'aria-label': 'Paragraph navigation' }, [chunkPrevBtn, chunkLabelEl, chunkNextBtn]);
      pPane.appendChild(chunkNavEl);
    }
    split.appendChild(el('div', { class: 'cp-reading' }, [pHead, pPane]));

    // Right Pane: Strategy Badge + Question + Look Back Slot + Step-Down Rescue Slot
    var qPane = el('div', { class: 'cp-question-pane' });
    var badges = el('div', { class: 'cp-badge-row' }, [
      el('span', { class: 'cp-badge', text: item.skillLabel || 'Comprehension Strategy' }),
      item.genreLabel ? el('span', { class: 'cp-badge cp-genre', text: item.genreLabel }) : null,
    ]);
    var compTransferActive = !isCheck && !!(ctx.sessionCache && ctx.sessionCache.compTransferPending);
    if (compTransferActive) {
      badges.appendChild(el('span', { class: 'cp-transfer-banner', 'data-transfer-check-badge': '', text: 'After help \u00b7 Try this item' }));
    }
    var compWinStreak = (!isCheck && ctx.sessionCache && Number(ctx.sessionCache.compWinStreak)) || 0;
    if (compWinStreak >= 2) {
      badges.appendChild(el('span', { class: 'cp-streak-badge', 'data-win-streak-badge': String(compWinStreak), text: '\u2726 ' + compWinStreak + ' in a row' }));
    }
    var cpStratDrawer = null;
    if (!isCheck) {
      var skLow = String(item.skillLabel || item.skill || '').toLowerCase();
      var stratHead = 'Reading Strategy Anchor (Practice Only)';
      var stratBody = 'Reread the key sentence in the passage, verify exact wording before choosing, and rule out extreme or unsupported claims.';
      if (/infer|draw|conclud|impli/.test(skLow)) {
        stratHead = 'Inference Formula (Practice Only)';
        stratBody = 'Text Clues + What You Already Know = Logical Inference. Reject any choice that contradicts the passage or jumps beyond the evidence.';
      } else if (/main|central|theme|summar/.test(skLow)) {
        stratHead = 'Central Claim Check (Practice Only)';
        stratBody = 'Re-check Paragraph 1 and the final paragraph. Ask: does this choice capture the WHOLE passage, or only one narrow detail?';
      } else if (/vocab|word|meaning|context/.test(skLow)) {
        stratHead = 'Context Clue Routine (Practice Only)';
        stratBody = 'Cover the target word, read the sentence before and after for contrast or example signals, peel word parts, then test each choice in the blank.';
      } else if (/claim|arg|counter|purpose|tone|craft|point of view/.test(skLow)) {
        stratHead = 'Argument & Craft Check (Practice Only)';
        stratBody = 'Separate the author\u2019s main claim from counterpoints. Watch contrast signals (however, although, yet) and verify whether evidence is data or opinion.';
      } else if (/synth|compar|pair|both/.test(skLow) || splitAt > 0) {
        stratHead = 'Two-Text Synthesis Routine (Practice Only)';
        stratBody = 'State Text A\u2019s main point in 5 words and Text B\u2019s main point in 5 words, then verify where both authors agree versus where they diverge.';
      }
      var cpStratOpen = false;
      var cpStratBtn = el('button', {
        type: 'button',
        class: 'cp-strat-btn',
        'data-cp-strategy-toggle': '',
        'aria-pressed': 'false',
        text: 'Strategy Tip',
        on: {
          click: function () {
            cpStratOpen = !cpStratOpen;
            cpStratBtn.setAttribute('aria-pressed', cpStratOpen ? 'true' : 'false');
            if (cpStratDrawer) cpStratDrawer.hidden = !cpStratOpen;
            if (cpStratOpen && typeof ctx.support === 'function') ctx.support('comp_strategy');
          },
        },
      });
      badges.appendChild(cpStratBtn);
      cpStratDrawer = el('div', { class: 'cp-strat-drawer', 'data-cp-strategy-drawer': '', role: 'region', 'aria-label': 'Comprehension strategy tip', hidden: true }, [
        el('p', { class: 'cp-strat-title', text: stratHead }),
        el('p', { class: 'cp-lookback-body', text: stratBody }),
      ]);
    }
    qPane.appendChild(badges);
    qPane.appendChild(el('p', { class: 'cp-prompt', text: item.prompt || 'Choose the best answer based on the passage.' }));
    if (cpStratDrawer) qPane.appendChild(cpStratDrawer);

    var lookbackSlot = el('div', { 'data-cp-lookback': '', hidden: true });
    qPane.appendChild(lookbackSlot);

    var rescueSlot = el('div', { 'data-cp-rescue-slot': '', hidden: true });
    qPane.appendChild(rescueSlot);

    // In-Packet Adaptive Step-Down Rescue state (Practice only)
    var rescueEnabled = !isCheck && item.adaptiveStepDown !== false;
    var cache = (ctx.sessionCache && typeof ctx.sessionCache === 'object') ? ctx.sessionCache : null;
    var localStreak = 0;
    var rescueLogged = false;

    function paraLabelFor(pIndex) {
      var safeP = isFinite(pIndex) && pIndex >= 0 && pIndex < paragraphs.length ? pIndex : 0;
      var tag = splitAt > 0 ? (safeP < splitAt ? 'Text A \u00b7 ' : 'Text B \u00b7 ') : '';
      return tag + 'Paragraph ' + (safeP + 1);
    }

    function recordMissAndMaybeRescue() {
      if (!rescueEnabled) return;
      var nextStreak = (Number(cache ? cache.compMissStreak : localStreak) || 0) + 1;
      if (cache) { cache.compMissStreak = nextStreak; cache.compWinStreak = 0; }
      localStreak = nextStreak;
      if (nextStreak < 2) return;
      if (!rescueLogged) {
        rescueLogged = true;
        if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      }
      var targetP = isFinite(evP) && evP >= 0 && evP < paragraphs.length ? evP : 0;
      if (paraNodes[targetP]) {
        paraNodes[targetP].classList.add('is-spotlight');
        try { if (typeof paraNodes[targetP].scrollIntoView === 'function') paraNodes[targetP].scrollIntoView({ block: 'nearest' }); } catch (_) {}
      }
      var pLbl = paraLabelFor(targetP);
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var stepDone = [false, false, false];
      var cpBeatLabels = ['1. Spotlight paragraph', '2. Scan 3 strategy steps', '3. Verify spot'];
      var cpBeatNodes = cpBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'cp-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      var cpSpotDone = false;
      var cpCheckDone = false;
      var syncCpBeat = function () {
        var stepsAll = stepDone.every(Boolean);
        var states = [cpSpotDone || stepDone.some(Boolean) || cpCheckDone, stepsAll || cpCheckDone, cpCheckDone || stepsAll];
        var activeIdx = !states[0] ? 0 : (!states[1] ? 1 : (!states[2] ? 2 : -1));
        cpBeatNodes.forEach(function (bn, bi) {
          var done = states[bi];
          var active = bi === activeIdx;
          bn.className = 'cp-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + cpBeatLabels[bi];
        });
      };
      var cpBeatBar = el('ol', { class: 'cp-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step look-back rescue walkthrough' }, cpBeatNodes);
      var rescueStatus = el('p', { class: 'cp-rescue-body', 'data-rescue-status': '', role: 'status', text: 'Check off all 3 steps to reset your reading strategy.' });
      var stepTexts = [
        '1. Read ' + pLbl + ' closely from start to finish.',
        '2. Spot the key signal word or fact matching the question.',
        '3. Verify the exact evidence sentence in the passage.',
      ];
      var stepList = el('div', { class: 'cp-rescue-steps', role: 'group', 'aria-label': 'Look-Back Strategy Rescue Checklist' });
      stepTexts.forEach(function (txt, si) {
        var sb = el('button', {
          type: 'button',
          class: 'cp-rescue-step',
          'data-rescue-step': String(si + 1),
          'aria-pressed': 'false',
          text: txt,
          on: {
            click: function () {
              stepDone[si] = !stepDone[si];
              sb.setAttribute('aria-pressed', stepDone[si] ? 'true' : 'false');
              var doneCount = stepDone.filter(Boolean).length;
              syncCpBeat();
              if (doneCount === 3) {
                rescueStatus.textContent = 'All 3 strategy steps checked. Ready to continue with confidence.';
                if (cache) cache.compMissStreak = 0;
                localStreak = 0;
              } else {
                rescueStatus.textContent = doneCount + ' of 3 strategy steps checked.';
              }
            },
          },
        });
        stepList.appendChild(sb);
      });
      var jumpBtn = el('button', {
        type: 'button',
        class: 'cp-rescue-jump',
        'data-rescue-jump': '',
        text: 'Highlight ' + pLbl,
        on: {
          click: function () {
            cpSpotDone = true;
            syncCpBeat();
            if (paraNodes[targetP]) {
              paraNodes[targetP].classList.add('is-spotlight');
              try { if (typeof paraNodes[targetP].scrollIntoView === 'function') paraNodes[targetP].scrollIntoView({ block: 'nearest' }); } catch (_) {}
            }
          },
        },
      });
      var rescueBox = el('div', { class: 'cp-rescue', 'data-comp-rescue': '', role: 'region', 'aria-label': 'Look-Back Strategy Rescue Card' }, [
        el('p', { class: 'cp-rescue-title', text: 'Look-Back Strategy Rescue Card' }),
        cpBeatBar,
        el('p', { class: 'cp-rescue-body', text: 'Pause and use this 3-step guide with ' + pLbl + ' highlighted in the passage:' }),
        stepList,
        jumpBtn,
        rescueStatus,
      ]);
      if (paragraphs.length >= 2) {
        var hintSeed = String(item.id || item.prompt || '') + '|' + targetP;
        var altP = targetP + (targetP > 0 && (targetP === paragraphs.length - 1 || hintSeed.length % 2) ? -1 : 1);
        var altLbl = paraLabelFor(altP);
        var gcDone = false;
        var gcBox = el('div', { class: 'cp-rescue-check', 'data-comp-rescue-guided': '' });
        gcBox.appendChild(el('p', { class: 'cp-rescue-check-q', text: 'Stage 2 Guided Check (Not Scored): Which paragraph should you verify first for this question?' }));
        var gcBtns = [];
        var reverse = 0;
        for (var ri = 0; ri < hintSeed.length; ri++) reverse = (reverse * 31 + hintSeed.charCodeAt(ri)) >>> 0;
        (reverse % 2 ? [altLbl, pLbl] : [pLbl, altLbl]).forEach(function (optLabel, oi) {
          var gb = el('button', {
            type: 'button',
            class: 'cp-choice',
            'data-comp-rescue-opt': String(oi),
            on: {
              click: function () {
                if (gcDone) return;
                if (optLabel === pLbl) {
                  gcDone = true;
                  cpCheckDone = true;
                  syncCpBeat();
                  gcBtns.forEach(function (bEl, bi) { bEl.disabled = true; if (bi === oi) bEl.className = 'cp-choice is-right'; });
                  if (typeof ctx.support === 'function') ctx.support('guided_rescue_pass');
                  if (cache) cache.compTransferPending = true;
                  rescueStatus.textContent = 'Exact spot! Re-read ' + pLbl + ' to verify your answer.';
                  if (paraNodes[targetP]) paraNodes[targetP].classList.add('is-spotlight');
                } else {
                  gb.className = 'cp-choice is-tried';
                  gb.setAttribute('aria-disabled', 'true');
                  rescueStatus.textContent = 'Look at the spotlighted paragraph label (' + pLbl + ') and try the other choice.';
                }
              },
            },
          }, [
            el('span', { class: 'cp-choice-key', 'aria-hidden': 'true', text: String(oi + 1) }),
            el('span', { text: optLabel }),
          ]);
          gcBtns.push(gb);
          gcBox.appendChild(gb);
        });
        rescueBox.appendChild(gcBox);
      }
      rescueSlot.appendChild(rescueBox);
    }

    function resetMissStreak() {
      if (!rescueEnabled) return;
      if (cache) {
        cache.compMissStreak = 0;
        cache.compWinStreak = (Number(cache.compWinStreak) || 0) + 1;
      }
      localStreak = 0;
    }

    function spotlightEvidence(exactSentence) {
      if (isCheck) return;
      if (isFinite(evP) && paraNodes[evP]) {
        paraNodes[evP].classList.add('is-spotlight');
        try { if (typeof paraNodes[evP].scrollIntoView === 'function') paraNodes[evP].scrollIntoView({ block: 'nearest' }); } catch (_) {}
      }
      if (exactSentence && isFinite(evP) && isFinite(evS) && sentNodes[evP + '-' + evS]) {
        sentNodes[evP + '-' + evS].classList.add('is-evidence-hit');
      }
      var pLbl = paraLabelFor(evP);
      lookbackSlot.textContent = '';
      lookbackSlot.hidden = false;
      var box = el('div', { class: 'cp-lookback', role: 'status' });
      box.appendChild(el('p', {
        class: 'cp-lookback-title',
        text: exactSentence
          ? ('Text Evidence \u00b7 ' + pLbl)
          : ('Look Back at ' + pLbl + ' & Try Again'),
      }));
      box.appendChild(el('p', {
        class: 'cp-lookback-body',
        text: exactSentence
          ? (item.workedExplanation || item.strategyCue || 'Review the highlighted sentence in the passage.')
          : (item.strategyCue || ('Re-read ' + pLbl + ' carefully before choosing again.')),
      }));
      lookbackSlot.appendChild(box);
    }

    var list = el('div', { class: 'cp-choices', role: 'group', 'aria-label': 'Answer choices' });
    choices.forEach(function (ch, idx) {
      var shortcutL = letters.charAt(idx) || '';
      var btn = el('button', {
        type: 'button',
        class: 'cp-choice',
        'data-comp-choice': String(idx),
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
              ctx.answer(String(ch));
              return;
            }
            var isRight = String(ch).trim().toLowerCase() === expected.toLowerCase();
            var outcome = ctx.answer(String(ch), isRight, {
              choiceIndex: idx,
              correctText: 'Correct. Strong text-based reading.',
              retryText: 'Not quite. Look back at the highlighted paragraph and try another choice.',
              missedText: 'Check the highlighted sentence and explanation below.',
            });
            if (outcome === 'correct') {
              locked = true;
              if (compTransferActive && cache) {
                cache.compTransferPending = false;
                if (typeof ctx.support === 'function') ctx.support('rescue_transfer_pass');
              }
              resetMissStreak();
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                if (bi === idx) b.className = 'cp-choice is-right';
              });
              spotlightEvidence(true);
            } else if (outcome === 'retry') {
              ctx.support('lookback_used');
              markTried();
              recordMissAndMaybeRescue();
            } else if (outcome === 'missed') {
              locked = true;
              ctx.support('lookback_used');
              buttons.forEach(function (b, bi) {
                b.disabled = true;
                var val = String(choices[bi] || '').trim().toLowerCase();
                if (val === expected.toLowerCase()) b.className = 'cp-choice is-right';
                else if (bi === idx) b.className = 'cp-choice is-wrong';
              });
              spotlightEvidence(true);
              recordMissAndMaybeRescue();
            }
          },
        },
      }, [
        el('span', { class: 'cp-choice-key', 'aria-hidden': 'true', text: letters.charAt(idx) || String(idx + 1) }),
        el('span', { text: String(ch) }),
      ]);
      function markTried() {
        tried[idx] = true;
        btn.className = 'cp-choice is-tried';
        btn.setAttribute('aria-disabled', 'true');
        spotlightEvidence(false);
      }
      if (ctx.triedChoice && ctx.triedChoice(idx)) markTried();
      buttons.push(btn);
      list.appendChild(btn);
    });
    qPane.appendChild(list);
    split.appendChild(qPane);
    ctx.root.appendChild(split);

    var kbDoc = (split.ownerDocument) || (typeof document !== 'undefined' ? document : null);
    function onCompKey(e) {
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
    if (kbDoc && typeof kbDoc.addEventListener === 'function') kbDoc.addEventListener('keydown', onCompKey);
    function cleanupCompKey() { if (kbDoc && typeof kbDoc.removeEventListener === 'function') kbDoc.removeEventListener('keydown', onCompKey); }

    return {
      stop: function (lock) {
        cleanupCompKey();
        stopReadAloud('');
        if (lock !== false) { locked = true; buttons.forEach(function (b) { b.disabled = true; }); }
      },
      reveal: function () {
        cleanupCompKey();
        stopReadAloud('');
        locked = true;
        buttons.forEach(function (b) { b.disabled = true; });
        if (!isCheck) spotlightEvidence(true);
      },
    };
  }

  function cloneParagraphs(paras) {
    return Array.isArray(paras)
      ? paras.map(function (p) { return Array.isArray(p) ? p.slice() : []; })
      : [];
  }

  function cloneAudioKeys(keys) {
    return (keys && typeof keys === 'object' && !Array.isArray(keys))
      ? Object.assign({}, keys)
      : undefined;
  }

  function clonePlain(val) {
    if (val === undefined || val === null) return val;
    return JSON.parse(JSON.stringify(val));
  }

  function prepareCompItemCheck(raw) {
    var target = String(raw && (raw.target || raw.answer) || '').trim();
    var choices = Array.isArray(raw && raw.choices) ? raw.choices.slice(0, 6) : [];
    var paragraphs = cloneParagraphs(raw && raw.paragraphs);
    if (!target || choices.length < 2 || !paragraphs.length) return { missing: ['paragraphs', 'choices', 'target'] };
    return {
      item: {
        word: raw.word || raw.skill || 'comp_item',
        passageTitle: raw.passageTitle || '',
        genreLabel: raw.genreLabel || '',
        skill: raw.skill || 'comp_main_idea',
        skillLabel: raw.skillLabel || 'Comprehension',
        prompt: raw.prompt || '',
        paragraphs: paragraphs,
        textSplitIndex: Number(raw.textSplitIndex) > 0 ? Math.floor(Number(raw.textSplitIndex)) : 0,
        titleA: raw.titleA || '',
        titleB: raw.titleB || '',
        choices: choices,
        allowReadAloudInCheck: !!raw.allowReadAloudInCheck,
        sentenceAudioKeys: raw.allowReadAloudInCheck && raw.sentenceAudioKeys ? cloneAudioKeys(raw.sentenceAudioKeys) : undefined,
        adaptiveStepDown: false,
        answer: target,
      },
    };
  }

  function scoreCompItem(response, answer) {
    return String(response || '').trim().toLowerCase() === String(answer || '').trim().toLowerCase();
  }

  // ---------------------------------------------------------------------------
  // Adapter 2: comp_evidence_click (Click-a-Sentence Text Evidence + Synced Audio + Rescue)
  // ---------------------------------------------------------------------------
  function renderCompEvidenceClick(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var paragraphs = Array.isArray(item.paragraphs) ? item.paragraphs : [];
    var evP = Number(item.evidenceParagraph);
    var evS = Number(item.evidenceSentence);
    var splitAt = Number(item.textSplitIndex) > 0 ? Math.floor(Number(item.textSplitIndex)) : 0;
    var expectedKey = String(item.target || (evP + ':' + evS));
    var altKeys = Array.isArray(item.altTargets) ? item.altTargets : [];
    var selectedKey = '';
    var selectedText = '';
    var sentBtns = Object.create(null);
    var paraNodes = [];
    var flatSents = [];
    var sentIdxByCoord = Object.create(null);
    var locked = false;

    // Sentence-synced Read-Aloud state
    var doc = ctx.root && ctx.root.ownerDocument;
    var win = doc && doc.defaultView;
    var directClips = (item.sentenceAudio && typeof item.sentenceAudio === 'object') ? item.sentenceAudio : null;
    var clipKeys = (item.sentenceAudioKeys && typeof item.sentenceAudioKeys === 'object') ? item.sentenceAudioKeys : null;
    var canReadAloud = (!isCheck || !!item.allowReadAloudInCheck) && (typeof ctx.deviceVoice === 'function' || !!directClips || !!clipKeys);
    var speeds = [0.85, 1.0, 1.15];
    var speedIdx = 1;
    var raRun = 0;
    var raIdx = 0;
    var raPlaying = false;
    var raPaused = false;
    var raVoice = null;
    var raAudio = null;
    var raPlayBtn = null;
    var raPauseBtn = null;
    var raStopBtn = null;
    var raSpeedBtn = null;
    var raStatusEl = null;

    function clearSpeaking() {
      for (var i = 0; i < flatSents.length; i++) {
        if (flatSents[i].node) flatSents[i].node.classList.remove('is-speaking');
      }
    }
    function stopMediaOnly() {
      if (raAudio) {
        try { raAudio.onended = raAudio.onerror = null; raAudio.pause(); } catch (_) {}
        raAudio = null;
      }
      if (raVoice && typeof raVoice.stop === 'function') {
        try { raVoice.stop(); } catch (_) {}
      }
      if (typeof ctx.stop === 'function') {
        try { ctx.stop(true); } catch (_) {}
      }
    }
    function updateRaButtons() {
      if (raPlayBtn) {
        raPlayBtn.textContent = raPaused ? '\u25B6 Resume' : (raPlaying ? '\u25B6 Playing' : '\u25B6 Play');
        raPlayBtn.setAttribute('aria-pressed', raPlaying ? 'true' : 'false');
      }
      if (raPauseBtn) raPauseBtn.disabled = !raPlaying;
      if (raStopBtn) raStopBtn.disabled = !raPlaying && !raPaused;
    }
    function stopReadAloud(note) {
      raRun++;
      raPlaying = false;
      raPaused = false;
      stopMediaOnly();
      clearSpeaking();
      updateRaButtons();
      if (raStatusEl) raStatusEl.textContent = note || '';
    }
    function pauseReadAloud() {
      if (!raPlaying) return;
      raRun++;
      raPlaying = false;
      raPaused = true;
      stopMediaOnly();
      updateRaButtons();
      var cur = flatSents[raIdx];
      if (raStatusEl && cur) {
        raStatusEl.textContent = 'Paused at Paragraph ' + (cur.pi + 1) + ', Sentence ' + (cur.si + 1) + '. Press Resume to continue.';
      }
    }
    function speakAt(idx, fromUser) {
      if (!canReadAloud || !flatSents.length) return;
      if (idx < 0 || idx >= flatSents.length) { stopReadAloud('Finished reading passage.'); return; }
      if (fromUser && typeof ctx.support === 'function') ctx.support('readAloud');
      stopMediaOnly();
      clearSpeaking();
      var mine = ++raRun;
      raIdx = idx;
      raPlaying = true;
      raPaused = false;
      updateRaButtons();
      var entry = flatSents[idx];
      var rate = speeds[speedIdx];
      if (entry.node) {
        entry.node.classList.add('is-speaking');
        try { if (typeof entry.node.scrollIntoView === 'function') entry.node.scrollIntoView({ block: 'nearest' }); } catch (_) {}
      }
      var speedStr = rate.toFixed(rate === 1 ? 1 : 2) + 'x';
      if (raStatusEl) {
        raStatusEl.textContent = 'Reading Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' (' + speedStr + ').';
      }
      try { if (doc && doc.documentElement) doc.documentElement.setAttribute('data-audio-speed', String(rate)); } catch (_) {}

      var directUri = directClips && directClips[entry.clipKey];
      if (typeof directUri === 'string' && /^data:audio\//i.test(directUri) && win && typeof win.Audio === 'function') {
        try {
          var a = new win.Audio(directUri);
          raAudio = a;
          try { a.playbackRate = rate; } catch (_) {}
          a.onended = function () { if (mine !== raRun || raPaused) return; speakAt(idx + 1, false); };
          a.onerror = function () { if (mine !== raRun || raPaused) return; if (raStatusEl) raStatusEl.textContent = 'Audio clip could not play. Highlighting sentence for guided pacing.'; };
          var pr = a.play();
          if (pr && typeof pr.catch === 'function') pr.catch(function () {});
          return;
        } catch (_) {}
      }
      if (clipKeys && clipKeys[entry.clipKey] && typeof ctx.play === 'function') {
        Promise.resolve(ctx.play(entry.clipKey, rate)).then(function (ok) {
          if (mine !== raRun || raPaused) return;
          if (ok !== false) speakAt(idx + 1, false);
          else if (raStatusEl) raStatusEl.textContent = 'Audio clip unavailable. Highlighting sentence for guided pacing.';
        });
        return;
      }
      var v = typeof ctx.deviceVoice === 'function' ? ctx.deviceVoice('en-US') : null;
      raVoice = v;
      if (!v || typeof v.speak !== 'function' || (typeof v.available === 'function' && !v.available())) {
        if (raStatusEl) {
          raStatusEl.textContent = 'Local device voice unavailable in this browser. Highlighting Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' for visual pacing.';
        }
        return;
      }
      var started = v.speak(entry.text, function (ok) {
        if (mine !== raRun || raPaused) return;
        if (ok === false) {
          if (raStatusEl) raStatusEl.textContent = 'Local device voice unavailable in this browser. Highlighting Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' for visual pacing.';
          return;
        }
        if (idx + 1 < flatSents.length) speakAt(idx + 1, false);
        else stopReadAloud('Finished reading passage.');
      });
      if (started === false && mine === raRun && raStatusEl) {
        raStatusEl.textContent = 'Local device voice unavailable in this browser. Highlighting Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' for visual pacing.';
      }
    }

    var split = el('div', { class: 'cp-split', 'data-comp-evidence': '' });

    var pPane = el('section', { class: 'cp-passage-pane', 'aria-label': 'Selectable passage: ' + (item.passageTitle || 'Passage') });
    var pHead = el('div', { class: 'cp-passage-head' }, [
      el('h3', { class: 'cp-passage-title', text: item.passageTitle || 'Reading Passage' }),
    ]);
    if (canReadAloud) {
      var raBar = el('div', { class: 'cp-ra-bar', role: 'group', 'aria-label': 'Read-aloud controls' });
      raPlayBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-play': '',
        'aria-pressed': 'false',
        text: '\u25B6 Play',
        on: { click: function () { if (!raPlaying) speakAt(raPaused ? raIdx : 0, true); } },
      });
      raPauseBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-pause': '',
        disabled: true,
        text: 'Pause',
        on: { click: function () { pauseReadAloud(); } },
      });
      raStopBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-stop': '',
        disabled: true,
        text: 'Stop',
        on: { click: function () { stopReadAloud('Reading stopped.'); } },
      });
      raSpeedBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-speed': '',
        'aria-label': 'Reading speed 1.0x',
        text: '1.0x',
        on: {
          click: function () {
            speedIdx = (speedIdx + 1) % speeds.length;
            var r = speeds[speedIdx];
            var lbl = r.toFixed(r === 1 ? 1 : 2) + 'x';
            raSpeedBtn.textContent = lbl;
            raSpeedBtn.setAttribute('aria-label', 'Reading speed ' + lbl);
            try { if (doc && doc.documentElement) doc.documentElement.setAttribute('data-audio-speed', String(r)); } catch (_) {}
            if (raAudio) { try { raAudio.playbackRate = r; } catch (_) {} }
          },
        },
      });
      raStatusEl = el('p', { class: 'cp-ra-status', 'data-cp-ra-status': '', role: 'status', 'aria-live': 'polite', text: '' });
      raBar.appendChild(raPlayBtn);
      raBar.appendChild(raPauseBtn);
      raBar.appendChild(raStopBtn);
      raBar.appendChild(raSpeedBtn);
      raBar.appendChild(raStatusEl);
      pHead.appendChild(raBar);
    }
    pPane.tabIndex = 0;

    var selectedBox = el('div', { class: 'cp-selected-box', 'aria-live': 'polite', text: 'Click any sentence in the passage on the left to select it as your text evidence.' });

    paragraphs.forEach(function (sents, pi) {
      if (splitAt > 0 && pi === 0) {
        pPane.appendChild(el('div', { class: 'cp-text-header', 'data-cp-text-header': 'A' }, [
          el('span', { class: 'cp-text-tag', text: 'Text A' }),
          el('span', { class: 'cp-text-name', text: item.titleA || 'First Passage' }),
        ]));
      } else if (splitAt > 0 && pi === splitAt) {
        pPane.appendChild(el('div', { class: 'cp-text-header', 'data-cp-text-header': 'B' }, [
          el('span', { class: 'cp-text-tag', text: 'Text B' }),
          el('span', { class: 'cp-text-name', text: item.titleB || 'Second Passage' }),
        ]));
      }
      var pBody = el('div', {});
      (Array.isArray(sents) ? sents : [String(sents)]).forEach(function (sText, si) {
        var key = pi + ':' + si;
        var flatIndex = flatSents.length;
        var savedMark = (!isCheck && ctx.sessionCache && ctx.sessionCache.compMarks && ctx.sessionCache.compMarks[key]) || '';
        var markCls = savedMark === 'key' ? ' is-mark-key' : savedMark === 'ev' ? ' is-mark-ev' : savedMark === 'q' ? ' is-mark-q' : '';
        var markLbl = savedMark === 'key' ? '[KEY] ' : savedMark === 'ev' ? '[EV] ' : savedMark === 'q' ? '[?] ' : '';
        var btn = el('button', {
          type: 'button',
          class: 'cp-sent-btn' + markCls,
          'data-cp-sent-key': key,
          'aria-pressed': 'false',
          text: markLbl + String(sText) + ' ',
          on: {
            click: function () {
              if (locked || ctx.isDone()) return;
              if (selectedKey && sentBtns[selectedKey]) sentBtns[selectedKey].setAttribute('aria-pressed', 'false');
              selectedKey = key;
              selectedText = String(sText);
              btn.setAttribute('aria-pressed', 'true');
              btn.classList.remove('is-wrong-pick');
              var srcPrefix = splitAt > 0 ? (pi < splitAt ? 'Text A \u00b7 ' : 'Text B \u00b7 ') : '';
              selectedBox.textContent = 'Selected (' + srcPrefix + 'Paragraph ' + (pi + 1) + '): "' + selectedText + '"';
            },
          },
        });
        sentBtns[key] = btn;
        sentIdxByCoord[key] = flatIndex;
        flatSents.push({ pi: pi, si: si, clipKey: 's_' + pi + '_' + si, text: String(sText), node: btn });
        pBody.appendChild(btn);
      });
      var pLead = canReadAloud
        ? el('button', {
            type: 'button',
            class: 'cp-para-num cp-read-from-btn',
            'data-cp-read-from': pi + ':0',
            'aria-label': 'Read from Paragraph ' + (pi + 1),
            title: 'Read from Paragraph ' + (pi + 1),
            text: 'P' + (pi + 1),
            on: {
              click: function () {
                var startIdx = sentIdxByCoord[pi + ':0'];
                if (startIdx != null) speakAt(startIdx, true);
              },
            },
          })
        : el('span', { class: 'cp-para-num', text: 'P' + (pi + 1) });
      var pEl = el('div', {
        class: 'cp-para',
        'data-cp-para': String(pi),
        'data-cp-source': splitAt > 0 ? (pi < splitAt ? 'A' : 'B') : undefined,
      }, [pLead, pBody]);
      paraNodes.push(pEl);
      pPane.appendChild(pEl);
    });
    split.appendChild(el('div', { class: 'cp-reading' }, [pHead, pPane]));

    var qPane = el('div', { class: 'cp-question-pane' });
    var evBadges = el('div', { class: 'cp-badge-row' }, [
      el('span', { class: 'cp-badge', text: item.skillLabel || 'Text Evidence (Click a Sentence)' }),
      item.genreLabel ? el('span', { class: 'cp-badge cp-genre', text: item.genreLabel }) : null,
    ]);
    var evTipDrawer = null;
    if (!isCheck) {
      var evTipOpen = false;
      var evTipBtn = el('button', {
        type: 'button',
        class: 'cp-strat-btn',
        'data-cp-ev-tip-btn': '',
        'aria-pressed': 'false',
        text: 'Evidence Filter',
        on: {
          click: function () {
            evTipOpen = !evTipOpen;
            evTipBtn.setAttribute('aria-pressed', evTipOpen ? 'true' : 'false');
            if (evTipDrawer) evTipDrawer.hidden = !evTipOpen;
            if (evTipOpen && typeof ctx.support === 'function') ctx.support('evidence_filter');
          },
        },
      });
      evBadges.appendChild(evTipBtn);
      evTipDrawer = el('div', { class: 'cp-strat-drawer', 'data-cp-ev-tip': '', role: 'region', 'aria-label': 'Three-second evidence filter', hidden: true }, [
        el('p', { class: 'cp-strat-title', text: '3-Second Evidence Filter (Practice Only)' }),
        el('p', { class: 'cp-lookback-body', text: '1) Does this sentence DIRECTLY prove the claim (not just share a topic word)?  2) Does it contain a concrete fact, quote, number, or character action?  3) Would a listener agree with the claim if you read ONLY this sentence aloud?' }),
      ]);
    }
    qPane.appendChild(evBadges);
    if (evTipDrawer) qPane.appendChild(evTipDrawer);
    qPane.appendChild(el('p', { class: 'cp-prompt', text: item.prompt || 'Click the sentence in the passage that best supports the claim.' }));
    qPane.appendChild(selectedBox);

    var lookbackSlot = el('div', { 'data-cp-lookback': '', hidden: true });
    qPane.appendChild(lookbackSlot);

    var rescueSlot = el('div', { 'data-cp-rescue-slot': '', hidden: true });
    qPane.appendChild(rescueSlot);

    var rescueEnabled = !isCheck && item.adaptiveStepDown !== false;
    var cache = (ctx.sessionCache && typeof ctx.sessionCache === 'object') ? ctx.sessionCache : null;
    var localStreak = 0;
    var rescueLogged = false;

    function paraLabelFor(pIndex) {
      var safeP = isFinite(pIndex) && pIndex >= 0 && pIndex < paragraphs.length ? pIndex : 0;
      var tag = splitAt > 0 ? (safeP < splitAt ? 'Text A \u00b7 ' : 'Text B \u00b7 ') : '';
      return tag + 'Paragraph ' + (safeP + 1);
    }

    function recordMissAndMaybeRescue() {
      if (!rescueEnabled) return;
      var nextStreak = (Number(cache ? cache.compMissStreak : localStreak) || 0) + 1;
      if (cache) { cache.compMissStreak = nextStreak; cache.compWinStreak = 0; }
      localStreak = nextStreak;
      if (nextStreak < 2) return;
      if (!rescueLogged) {
        rescueLogged = true;
        if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      }
      var targetP = isFinite(evP) && evP >= 0 && evP < paragraphs.length ? evP : 0;
      if (paraNodes[targetP]) {
        paraNodes[targetP].classList.add('is-spotlight');
        try { if (typeof paraNodes[targetP].scrollIntoView === 'function') paraNodes[targetP].scrollIntoView({ block: 'nearest' }); } catch (_) {}
      }
      var pLbl = paraLabelFor(targetP);
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var stepDone = [false, false, false];
      var cpBeatLabels = ['1. Spotlight paragraph', '2. Scan 3 strategy steps', '3. Verify spot'];
      var cpBeatNodes = cpBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'cp-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      var cpSpotDone = false;
      var cpCheckDone = false;
      var syncCpBeat = function () {
        var stepsAll = stepDone.every(Boolean);
        var states = [cpSpotDone || stepDone.some(Boolean) || cpCheckDone, stepsAll || cpCheckDone, cpCheckDone || stepsAll];
        var activeIdx = !states[0] ? 0 : (!states[1] ? 1 : (!states[2] ? 2 : -1));
        cpBeatNodes.forEach(function (bn, bi) {
          var done = states[bi];
          var active = bi === activeIdx;
          bn.className = 'cp-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + cpBeatLabels[bi];
        });
      };
      var cpBeatBar = el('ol', { class: 'cp-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step look-back rescue walkthrough' }, cpBeatNodes);
      var rescueStatus = el('p', { class: 'cp-rescue-body', 'data-rescue-status': '', role: 'status', text: 'Check off all 3 steps to reset your evidence strategy.' });
      var stepTexts = [
        '1. Read ' + pLbl + ' closely from start to finish.',
        '2. Spot a key signal word or fact matching the prompt.',
        '3. Verify the exact evidence sentence before submitting.',
      ];
      var stepList = el('div', { class: 'cp-rescue-steps', role: 'group', 'aria-label': 'Look-Back Strategy Rescue Checklist' });
      stepTexts.forEach(function (txt, si) {
        var sb = el('button', {
          type: 'button',
          class: 'cp-rescue-step',
          'data-rescue-step': String(si + 1),
          'aria-pressed': 'false',
          text: txt,
          on: {
            click: function () {
              stepDone[si] = !stepDone[si];
              sb.setAttribute('aria-pressed', stepDone[si] ? 'true' : 'false');
              var doneCount = stepDone.filter(Boolean).length;
              syncCpBeat();
              if (doneCount === 3) {
                rescueStatus.textContent = 'All 3 strategy steps checked. Ready to continue with confidence.';
                if (cache) cache.compMissStreak = 0;
                localStreak = 0;
              } else {
                rescueStatus.textContent = doneCount + ' of 3 strategy steps checked.';
              }
            },
          },
        });
        stepList.appendChild(sb);
      });
      var jumpBtn = el('button', {
        type: 'button',
        class: 'cp-rescue-jump',
        'data-rescue-jump': '',
        text: 'Highlight ' + pLbl,
        on: {
          click: function () {
            cpSpotDone = true;
            syncCpBeat();
            if (paraNodes[targetP]) {
              paraNodes[targetP].classList.add('is-spotlight');
              try { if (typeof paraNodes[targetP].scrollIntoView === 'function') paraNodes[targetP].scrollIntoView({ block: 'nearest' }); } catch (_) {}
            }
          },
        },
      });
      rescueSlot.appendChild(el('div', { class: 'cp-rescue', 'data-comp-rescue': '', role: 'region', 'aria-label': 'Look-Back Strategy Rescue Card' }, [
        el('p', { class: 'cp-rescue-title', text: 'Look-Back Strategy Rescue Card' }),
        cpBeatBar,
        el('p', { class: 'cp-rescue-body', text: 'Pause and walk through these 3 steps using ' + pLbl + ':' }),
        stepList,
        jumpBtn,
        rescueStatus,
      ]));
    }

    function resetMissStreak() {
      if (!rescueEnabled) return;
      if (cache) {
        cache.compMissStreak = 0;
        cache.compWinStreak = (Number(cache.compWinStreak) || 0) + 1;
      }
      localStreak = 0;
    }

    function showLookback(exact) {
      if (isCheck) return;
      if (isFinite(evP) && paraNodes[evP]) {
        paraNodes[evP].classList.add('is-spotlight');
        try { if (typeof paraNodes[evP].scrollIntoView === 'function') paraNodes[evP].scrollIntoView({ block: 'nearest' }); } catch (_) {}
      }
      if (exact && sentBtns[expectedKey]) sentBtns[expectedKey].classList.add('is-evidence-hit');
      var pLbl = paraLabelFor(evP);
      lookbackSlot.textContent = '';
      lookbackSlot.hidden = false;
      var box = el('div', { class: 'cp-lookback', role: 'status' });
      box.appendChild(el('p', {
        class: 'cp-lookback-title',
        text: exact ? ('Evidence Sentence \u00b7 ' + pLbl) : ('Look Back at ' + pLbl + ' & Pick a Sentence There'),
      }));
      box.appendChild(el('p', {
        class: 'cp-lookback-body',
        text: exact ? (item.workedExplanation || 'The highlighted sentence directly proves the answer.') : (item.strategyCue || ('Find the evidence sentence inside ' + pLbl + '.')),
      }));
      lookbackSlot.appendChild(box);
    }

    var checkBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-comp-submit': '',
      text: isCheck ? 'Record selected sentence' : 'Check selected sentence',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          if (!selectedKey) {
            selectedBox.textContent = 'Click one sentence in the passage first, then press Check.';
            return;
          }
          if (isCheck) {
            locked = true;
            lockAll();
            ctx.answer(selectedKey);
            return;
          }
          var ok = selectedKey === expectedKey || altKeys.indexOf(selectedKey) >= 0;
          var outcome = ctx.answer(selectedKey, ok, {
            correctText: 'Exact text evidence. That sentence proves the claim.',
            retryText: 'Not quite. Look inside the spotlighted paragraph and pick a sentence there.',
            missedText: 'See the highlighted evidence sentence and explanation.',
          });
          if (outcome === 'correct') {
            locked = true;
            lockAll();
            resetMissStreak();
            if (sentBtns[selectedKey]) sentBtns[selectedKey].classList.add('is-evidence-hit');
            showLookback(true);
          } else if (outcome === 'retry') {
            ctx.support('lookback_used');
            if (sentBtns[selectedKey]) sentBtns[selectedKey].classList.add('is-wrong-pick');
            showLookback(false);
            recordMissAndMaybeRescue();
          } else if (outcome === 'missed') {
            locked = true;
            lockAll();
            ctx.support('lookback_used');
            if (sentBtns[selectedKey]) sentBtns[selectedKey].classList.add('is-wrong-pick');
            showLookback(true);
            recordMissAndMaybeRescue();
          }
        },
      },
    });

    function lockAll() {
      Object.keys(sentBtns).forEach(function (k) { sentBtns[k].disabled = true; });
      checkBtn.disabled = true;
    }

    qPane.appendChild(el('div', { class: 'cp-actions' }, [checkBtn]));
    split.appendChild(qPane);
    ctx.root.appendChild(split);

    return {
      stop: function (lock) { stopReadAloud(''); if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () { stopReadAloud(''); locked = true; lockAll(); if (!isCheck) showLookback(true); },
    };
  }

  function prepareCompEvidenceCheck(raw) {
    var target = String(raw && (raw.target || raw.answer) || '').trim();
    var paragraphs = cloneParagraphs(raw && raw.paragraphs);
    if (!target || !paragraphs.length) return { missing: ['paragraphs', 'target'] };
    if (Array.isArray(raw.evidenceAnchors)) {
      var keys = [target].concat(raw.altTargets || []);
      if (raw.evidenceAnchors.length !== keys.length || raw.evidenceAnchors.some(function (a, i) {
        return !a || !Array.isArray(a.at) || a.at.join(':') !== keys[i] ||
          !paragraphs[a.at[0]] || paragraphs[a.at[0]][a.at[1]] !== a.excerpt;
      })) return { missing: ['review_evidence'] };
    }
    return {
      item: {
        word: raw.word || 'comp_evidence',
        passageTitle: raw.passageTitle || '',
        genreLabel: raw.genreLabel || '',
        skill: 'comp_evidence',
        skillLabel: raw.skillLabel || 'Text Evidence',
        prompt: raw.prompt || '',
        paragraphs: paragraphs,
        textSplitIndex: Number(raw.textSplitIndex) > 0 ? Math.floor(Number(raw.textSplitIndex)) : 0,
        titleA: raw.titleA || '',
        titleB: raw.titleB || '',
        allowReadAloudInCheck: !!raw.allowReadAloudInCheck,
        sentenceAudioKeys: raw.allowReadAloudInCheck && raw.sentenceAudioKeys ? cloneAudioKeys(raw.sentenceAudioKeys) : undefined,
        adaptiveStepDown: false,
        answer: target,
        altAnswers: Array.isArray(raw.altTargets) ? raw.altTargets.slice() : [],
      },
    };
  }

  function scoreCompEvidence(response, answer, item) {
    var r = String(response || '').trim();
    if (!r) return false;
    if (r === String(answer || '').trim()) return true;
    if (item && Array.isArray(item.altAnswers) && item.altAnswers.indexOf(r) >= 0) return true;
    return false;
  }

  // ---------------------------------------------------------------------------
  // Adapter 3: comp_organizer (Check-Capable Interactive Graphic Organizer)
  // ---------------------------------------------------------------------------
  function renderCompOrganizer(item, ctx) {
    var el = ctx.el;
    var isCheck = !!ctx.check;
    var paragraphs = Array.isArray(item.paragraphs) ? item.paragraphs : [];
    var slots = Array.isArray(item.slots) ? item.slots : [];
    var chips = Array.isArray(item.chips) ? item.chips : [];
    var kind = String(item.organizerKind || 'main_idea_web');
    var splitAt = Number(item.textSplitIndex) > 0 ? Math.floor(Number(item.textSplitIndex)) : 0;
    var kindLabels = {
      main_idea_web: 'Main Idea Web',
      cause_effect: 'Cause & Effect Chain',
      plot_arc: 'Plot Arc',
      claim_counterclaim: 'Claim & Counterclaim',
      story_retell_swbst: 'Story Retell (SWBST)',
      compare_contrast: 'Compare & Contrast',
      sequence_flow: 'Sequence Flow',
    };
    var chipById = Object.create(null);
    chips.forEach(function (c) { if (c && c.id) chipById[c.id] = c; });
    var expected = String(item.target || slots.map(function (s) { return s.id + '=' + (s.correctId || ''); }).join(';')).trim();

    var selectedChipId = '';
    var assigned = Object.create(null);
    var slotState = Object.create(null);
    var board = !isCheck && ctx.readingDraft;
    if (board && board.value) {
      board.value.slots.forEach(function (n, i) { if (n >= 0) assigned[slots[i].id] = chips[n].id; });
      if (board.value.picked >= 0) selectedChipId = chips[board.value.picked].id;
    }
    var chipBtns = Object.create(null);
    var slotBtns = Object.create(null);
    var paraNodes = [];
    var flatSents = [];
    var sentIdxByCoord = Object.create(null);
    var locked = false;

    // Sentence-synced Read-Aloud state
    var doc = ctx.root && ctx.root.ownerDocument;
    var win = doc && doc.defaultView;
    var directClips = (item.sentenceAudio && typeof item.sentenceAudio === 'object') ? item.sentenceAudio : null;
    var clipKeys = (item.sentenceAudioKeys && typeof item.sentenceAudioKeys === 'object') ? item.sentenceAudioKeys : null;
    var canReadAloud = (!isCheck || !!item.allowReadAloudInCheck) && (typeof ctx.deviceVoice === 'function' || !!directClips || !!clipKeys);
    var speeds = [0.85, 1.0, 1.15];
    var speedIdx = 1;
    var raRun = 0;
    var raIdx = 0;
    var raPlaying = false;
    var raPaused = false;
    var raVoice = null;
    var raAudio = null;
    var raPlayBtn = null;
    var raPauseBtn = null;
    var raStopBtn = null;
    var raSpeedBtn = null;
    var raStatusEl = null;

    function clearSpeaking() {
      for (var i = 0; i < flatSents.length; i++) {
        if (flatSents[i].node) flatSents[i].node.classList.remove('is-speaking');
      }
    }
    function stopMediaOnly() {
      if (raAudio) {
        try { raAudio.onended = raAudio.onerror = null; raAudio.pause(); } catch (_) {}
        raAudio = null;
      }
      if (raVoice && typeof raVoice.stop === 'function') {
        try { raVoice.stop(); } catch (_) {}
      }
      if (typeof ctx.stop === 'function') {
        try { ctx.stop(true); } catch (_) {}
      }
    }
    function updateRaButtons() {
      if (raPlayBtn) {
        raPlayBtn.textContent = raPaused ? '\u25B6 Resume' : (raPlaying ? '\u25B6 Playing' : '\u25B6 Play');
        raPlayBtn.setAttribute('aria-pressed', raPlaying ? 'true' : 'false');
      }
      if (raPauseBtn) raPauseBtn.disabled = !raPlaying;
      if (raStopBtn) raStopBtn.disabled = !raPlaying && !raPaused;
    }
    function stopReadAloud(note) {
      raRun++;
      raPlaying = false;
      raPaused = false;
      stopMediaOnly();
      clearSpeaking();
      updateRaButtons();
      if (raStatusEl) raStatusEl.textContent = note || '';
    }
    function pauseReadAloud() {
      if (!raPlaying) return;
      raRun++;
      raPlaying = false;
      raPaused = true;
      stopMediaOnly();
      updateRaButtons();
      var cur = flatSents[raIdx];
      if (raStatusEl && cur) {
        raStatusEl.textContent = 'Paused at Paragraph ' + (cur.pi + 1) + ', Sentence ' + (cur.si + 1) + '. Press Resume to continue.';
      }
    }
    function speakAt(idx, fromUser) {
      if (!canReadAloud || !flatSents.length) return;
      if (idx < 0 || idx >= flatSents.length) { stopReadAloud('Finished reading passage.'); return; }
      if (fromUser && typeof ctx.support === 'function') ctx.support('readAloud');
      stopMediaOnly();
      clearSpeaking();
      var mine = ++raRun;
      raIdx = idx;
      raPlaying = true;
      raPaused = false;
      updateRaButtons();
      var entry = flatSents[idx];
      var rate = speeds[speedIdx];
      if (entry.node) {
        entry.node.classList.add('is-speaking');
        try { if (typeof entry.node.scrollIntoView === 'function') entry.node.scrollIntoView({ block: 'nearest' }); } catch (_) {}
      }
      var speedStr = rate.toFixed(rate === 1 ? 1 : 2) + 'x';
      if (raStatusEl) raStatusEl.textContent = 'Reading Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' (' + speedStr + ').';
      try { if (doc && doc.documentElement) doc.documentElement.setAttribute('data-audio-speed', String(rate)); } catch (_) {}

      var directUri = directClips && directClips[entry.clipKey];
      if (typeof directUri === 'string' && /^data:audio\//i.test(directUri) && win && typeof win.Audio === 'function') {
        try {
          var a = new win.Audio(directUri);
          raAudio = a;
          try { a.playbackRate = rate; } catch (_) {}
          a.onended = function () { if (mine !== raRun || raPaused) return; speakAt(idx + 1, false); };
          a.onerror = function () { if (mine !== raRun || raPaused) return; if (raStatusEl) raStatusEl.textContent = 'Audio clip could not play. Highlighting sentence for guided pacing.'; };
          var pr = a.play();
          if (pr && typeof pr.catch === 'function') pr.catch(function () {});
          return;
        } catch (_) {}
      }
      if (clipKeys && clipKeys[entry.clipKey] && typeof ctx.play === 'function') {
        Promise.resolve(ctx.play(entry.clipKey, rate)).then(function (ok) {
          if (mine !== raRun || raPaused) return;
          if (ok !== false) speakAt(idx + 1, false);
          else if (raStatusEl) raStatusEl.textContent = 'Audio clip unavailable. Highlighting sentence for guided pacing.';
        });
        return;
      }
      var v = typeof ctx.deviceVoice === 'function' ? ctx.deviceVoice('en-US') : null;
      raVoice = v;
      if (!v || typeof v.speak !== 'function' || (typeof v.available === 'function' && !v.available())) {
        if (raStatusEl) raStatusEl.textContent = 'Local device voice unavailable in this browser. Highlighting Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' for visual pacing.';
        return;
      }
      var started = v.speak(entry.text, function (ok) {
        if (mine !== raRun || raPaused) return;
        if (ok === false) {
          if (raStatusEl) raStatusEl.textContent = 'Local device voice unavailable in this browser. Highlighting Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' for visual pacing.';
          return;
        }
        if (idx + 1 < flatSents.length) speakAt(idx + 1, false);
        else stopReadAloud('Finished reading passage.');
      });
      if (started === false && mine === raRun && raStatusEl) {
        raStatusEl.textContent = 'Local device voice unavailable in this browser. Highlighting Paragraph ' + (entry.pi + 1) + ', Sentence ' + (entry.si + 1) + ' for visual pacing.';
      }
    }

    var split = el('div', { class: 'cp-split', 'data-comp-organizer': kind });

    // Left Pane: Passage Reference
    var pPane = el('section', { class: 'cp-passage-pane', 'aria-label': 'Reference passage: ' + (item.passageTitle || 'Passage') });
    var pHead = el('div', { class: 'cp-passage-head' }, [
      el('h3', { class: 'cp-passage-title', text: item.passageTitle || 'Reading Passage' }),
    ]);
    if (canReadAloud) {
      var raBar = el('div', { class: 'cp-ra-bar', role: 'group', 'aria-label': 'Read-aloud controls' });
      raPlayBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-play': '',
        'aria-pressed': 'false',
        text: '\u25B6 Play',
        on: { click: function () { if (!raPlaying) speakAt(raPaused ? raIdx : 0, true); } },
      });
      raPauseBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-pause': '',
        disabled: true,
        text: 'Pause',
        on: { click: function () { pauseReadAloud(); } },
      });
      raStopBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-stop': '',
        disabled: true,
        text: 'Stop',
        on: { click: function () { stopReadAloud('Reading stopped.'); } },
      });
      raSpeedBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-ra-speed': '',
        'aria-label': 'Reading speed 1.0x',
        text: '1.0x',
        on: {
          click: function () {
            speedIdx = (speedIdx + 1) % speeds.length;
            var r = speeds[speedIdx];
            var lbl = r.toFixed(r === 1 ? 1 : 2) + 'x';
            raSpeedBtn.textContent = lbl;
            raSpeedBtn.setAttribute('aria-label', 'Reading speed ' + lbl);
            try { if (doc && doc.documentElement) doc.documentElement.setAttribute('data-audio-speed', String(r)); } catch (_) {}
            if (raAudio) { try { raAudio.playbackRate = r; } catch (_) {} }
          },
        },
      });
      raStatusEl = el('p', { class: 'cp-ra-status', 'data-cp-ra-status': '', role: 'status', 'aria-live': 'polite', text: '' });
      raBar.appendChild(raPlayBtn);
      raBar.appendChild(raPauseBtn);
      raBar.appendChild(raStopBtn);
      raBar.appendChild(raSpeedBtn);
      raBar.appendChild(raStatusEl);
      pHead.appendChild(raBar);
    }
    pPane.tabIndex = 0;

    paragraphs.forEach(function (sents, pi) {
      if (splitAt > 0 && pi === 0) {
        pPane.appendChild(el('div', { class: 'cp-text-header', 'data-cp-text-header': 'A' }, [
          el('span', { class: 'cp-text-tag', text: 'Text A' }),
          el('span', { class: 'cp-text-name', text: item.titleA || 'First Passage' }),
        ]));
      } else if (splitAt > 0 && pi === splitAt) {
        pPane.appendChild(el('div', { class: 'cp-text-header', 'data-cp-text-header': 'B' }, [
          el('span', { class: 'cp-text-tag', text: 'Text B' }),
          el('span', { class: 'cp-text-name', text: item.titleB || 'Second Passage' }),
        ]));
      }
      var pBody = el('div', {});
      (Array.isArray(sents) ? sents : [String(sents)]).forEach(function (sText, si) {
        var flatIndex = flatSents.length;
        var coord = pi + ':' + si;
        var savedMk = (!isCheck && ctx.sessionCache && ctx.sessionCache.compMarks && ctx.sessionCache.compMarks[coord]) || '';
        var mkCls = savedMk === 'key' ? ' is-mark-key' : savedMk === 'ev' ? ' is-mark-ev' : savedMk === 'q' ? ' is-mark-q' : '';
        var mkTag = savedMk === 'key' ? '[KEY] ' : savedMk === 'ev' ? '[EV] ' : savedMk === 'q' ? '[?] ' : '';
        var spAttrs = { class: 'cp-sent' + mkCls, 'data-cp-sent': pi + '-' + si, text: mkTag + String(sText) + ' ' };
        if (canReadAloud) {
          spAttrs['data-cp-read-from'] = coord;
          spAttrs.title = 'Click to read from this sentence';
          spAttrs.on = { click: function () { speakAt(flatIndex, true); } };
        }
        var sp = el('span', spAttrs);
        sentIdxByCoord[coord] = flatIndex;
        flatSents.push({ pi: pi, si: si, clipKey: 's_' + pi + '_' + si, text: String(sText), node: sp });
        pBody.appendChild(sp);
      });
      var pLead = canReadAloud
        ? el('button', {
            type: 'button',
            class: 'cp-para-num cp-read-from-btn',
            'data-cp-read-from': pi + ':0',
            'aria-label': 'Read from Paragraph ' + (pi + 1),
            title: 'Read from Paragraph ' + (pi + 1),
            text: 'P' + (pi + 1),
            on: { click: function () { var sIdx = sentIdxByCoord[pi + ':0']; if (sIdx != null) speakAt(sIdx, true); } },
          })
        : el('span', { class: 'cp-para-num', text: 'P' + (pi + 1) });
      var pEl = el('div', {
        class: 'cp-para',
        'data-cp-para': String(pi),
        'data-cp-source': splitAt > 0 ? (pi < splitAt ? 'A' : 'B') : undefined,
      }, [pLead, pBody]);
      paraNodes.push(pEl);
      pPane.appendChild(pEl);
    });
    split.appendChild(el('div', { class: 'cp-reading' }, [pHead, pPane]));

    // Right Pane: Interactive Graphic Organizer Board
    var qPane = el('div', { class: 'cp-question-pane' });
    var orgBadges = el('div', { class: 'cp-badge-row' }, [
      el('span', { class: 'cp-badge', text: 'Graphic Organizer' }),
      el('span', { class: 'cp-badge cp-genre', text: kindLabels[kind] || 'Organizer' }),
      item.genreLabel ? el('span', { class: 'cp-badge cp-genre', text: item.genreLabel }) : null,
    ]);
    var orgTipDrawer = null;
    if (!isCheck) {
      var orgTipMap = {
        main_idea_web: 'Place the broadest umbrella statement in Central Idea first, then match each Supporting Detail slot to concrete evidence from separate paragraphs.',
        plot_arc: 'Track chronology: Conflict/Setup starts the tension, Turning Point shifts the character\u2019s choice or stakes, and Resolution shows the lasting outcome.',
        cause_effect: 'Check direction of arrow: ask "What happened FIRST (Cause)?" vs. "What resulted BECAUSE of it (Effect)?" Look for because, since, and therefore.',
        claim_counterclaim: 'Separate the author\u2019s main position (Claim) from the opposing view (Counterclaim — watch for however/although), then pair each with its proof.',
        story_retell_swbst: 'Follow the story in order: Somebody (character) -> Wanted (goal) -> But (problem) -> So (how they solved it) -> Then (ending).',
        compare_contrast: 'Sort facts carefully: put ideas true ONLY for Text A on one side, ONLY for Text B on the other, and shared ideas in Both Texts.',
        sequence_flow: 'Put steps in time order from First to Finally. Look for signal words like first, next, then, later, and finally in the passage.',
      };
      var orgTipOpen = false;
      var orgTipBtn = el('button', {
        type: 'button',
        class: 'cp-strat-btn',
        'data-cp-org-tip-btn': '',
        'aria-pressed': 'false',
        text: 'Organizer Tip',
        on: {
          click: function () {
            orgTipOpen = !orgTipOpen;
            orgTipBtn.setAttribute('aria-pressed', orgTipOpen ? 'true' : 'false');
            if (orgTipDrawer) orgTipDrawer.hidden = !orgTipOpen;
            if (orgTipOpen && typeof ctx.support === 'function') ctx.support('organizer_tip');
          },
        },
      });
      orgBadges.appendChild(orgTipBtn);
      orgTipDrawer = el('div', { class: 'cp-strat-drawer', 'data-cp-org-tip': '', role: 'region', 'aria-label': 'Graphic organizer strategy tip', hidden: true }, [
        el('p', { class: 'cp-strat-title', text: (kindLabels[kind] || 'Organizer') + ' Routine (Practice Only)' }),
        el('p', { class: 'cp-lookback-body', text: orgTipMap[kind] || orgTipMap.main_idea_web }),
      ]);
    }
    qPane.appendChild(orgBadges);
    if (orgTipDrawer) qPane.appendChild(orgTipDrawer);
    qPane.appendChild(el('p', { class: 'cp-prompt', text: (item.title ? (item.title + ': ') : '') + (item.prompt || 'Select an evidence chip, then click the matching organizer slot.') }));

    var statusEl = el('p', {
      class: 'cp-org-status',
      'data-org-status': '',
      role: 'status',
      'aria-live': 'polite',
      text: 'Step 1: Select an evidence chip below. Step 2: Click a slot to place it.',
    });
    qPane.appendChild(statusEl);

    var bankHost = el('div', { class: 'cp-org-bank', role: 'group', 'aria-label': 'Evidence chips to place' }, [
      el('p', { class: 'cp-org-subhead', text: 'Evidence chips' }),
    ]);
    var slotsHost = el('div', { class: 'cp-org-slots cp-org-kind-' + kind, role: 'group', 'aria-label': 'Graphic organizer slots' });

    function findSlotHolding(chipId) {
      for (var i = 0; i < slots.length; i++) {
        if (assigned[slots[i].id] === chipId) return slots[i].id;
      }
      return '';
    }

    function paintBoard() {
      if (board && !locked) {
        board.set({
          slots: slots.map(function (s) { return chips.indexOf(chipById[assigned[s.id]]); }),
          picked: chips.indexOf(chipById[selectedChipId])
        });
      }
      chips.forEach(function (c) {
        var b = chipBtns[c.id];
        if (!b) return;
        var isSel = selectedChipId === c.id;
        var placedIn = findSlotHolding(c.id);
        b.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        b.classList.toggle('is-placed', !!placedIn);
        var tagNode = b.querySelector('.cp-org-chip-tag');
        if (tagNode) {
          tagNode.textContent = isSel ? 'Selected' : (placedIn ? 'Placed' : 'Select');
        }
      });
      slots.forEach(function (s, idx) {
        var sb = slotBtns[s.id];
        if (!sb) return;
        var cid = assigned[s.id] || '';
        var ch = cid ? chipById[cid] : null;
        var st = slotState[s.id] || '';
        sb.classList.toggle('is-filled', !!ch);
        sb.classList.toggle('is-slot-right', !isCheck && st === 'right');
        sb.classList.toggle('is-slot-wrong', !isCheck && st === 'wrong');
        var valNode = sb.querySelector('.cp-org-slot-val');
        var tagNode = sb.querySelector('.cp-org-slot-tag');
        if (valNode) {
          valNode.textContent = ch ? ch.text : 'Empty slot \u2014 select a chip above, then click here to place it.';
        }
        if (tagNode) {
          if (!isCheck && st === 'right') tagNode.textContent = 'Matched';
          else if (!isCheck && st === 'wrong') tagNode.textContent = 'Check this slot';
          else tagNode.textContent = ch ? 'Placed (click to clear)' : ('Slot ' + (idx + 1));
        }
      });
    }

    chips.forEach(function (c) {
      var btn = el('button', {
        type: 'button',
        class: 'cp-org-chip',
        'data-org-chip': c.id,
        'aria-pressed': 'false',
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            selectedChipId = (selectedChipId === c.id) ? '' : c.id;
            statusEl.textContent = selectedChipId
              ? ('Selected chip: "' + c.text + '" Now click a slot below to place it.')
              : 'Chip deselected. Choose any chip to place.';
            paintBoard();
          },
        },
      }, [
        el('span', { text: c.text }),
        el('span', { class: 'cp-org-chip-tag', 'aria-hidden': 'true', text: 'Select' }),
      ]);
      chipBtns[c.id] = btn;
      bankHost.appendChild(btn);
    });

    slots.forEach(function (s, idx) {
      var prefix = (kind === 'cause_effect' || kind === 'plot_arc' || kind === 'sequence_flow' || kind === 'story_retell_swbst') ? ((idx + 1) + '. ') : '';
      var sBtn = el('button', {
        type: 'button',
        class: 'cp-org-slot',
        'data-org-slot': s.id,
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            if (selectedChipId) {
              var prevSlot = findSlotHolding(selectedChipId);
              if (prevSlot) { delete assigned[prevSlot]; delete slotState[prevSlot]; }
              assigned[s.id] = selectedChipId;
              delete slotState[s.id];
              var placedText = chipById[selectedChipId] ? chipById[selectedChipId].text : '';
              selectedChipId = '';
              statusEl.textContent = 'Placed in ' + s.label + ': "' + placedText + '"';
              paintBoard();
            } else if (assigned[s.id]) {
              delete assigned[s.id];
              delete slotState[s.id];
              statusEl.textContent = 'Cleared ' + s.label + '. Select a chip to assign it.';
              paintBoard();
            } else {
              statusEl.textContent = 'Select an evidence chip above first, then click ' + s.label + ' to place it.';
            }
          },
        },
      }, [
        el('span', { class: 'cp-org-slot-top' }, [
          el('span', { class: 'cp-org-slot-label', text: prefix + s.label }),
          el('span', { class: 'cp-org-slot-tag', text: 'Slot ' + (idx + 1) }),
        ]),
        el('span', { class: 'cp-org-slot-val', text: 'Empty slot \u2014 select a chip above, then click here to place it.' }),
      ]);
      slotBtns[s.id] = sBtn;
      slotsHost.appendChild(sBtn);
    });

    qPane.appendChild(bankHost);
    qPane.appendChild(el('p', { class: 'cp-org-subhead', text: 'Organizer slots' }));
    qPane.appendChild(slotsHost);

    var lookbackSlot = el('div', { 'data-cp-lookback': '', hidden: true });
    qPane.appendChild(lookbackSlot);

    var rescueSlot = el('div', { 'data-cp-rescue-slot': '', hidden: true });
    qPane.appendChild(rescueSlot);

    var rescueEnabled = !isCheck && item.adaptiveStepDown !== false;
    var cache = (ctx.sessionCache && typeof ctx.sessionCache === 'object') ? ctx.sessionCache : null;
    var localStreak = 0;
    var rescueLogged = false;

    function recordMissAndMaybeRescue() {
      if (!rescueEnabled) return;
      var nextStreak = (Number(cache ? cache.compMissStreak : localStreak) || 0) + 1;
      if (cache) { cache.compMissStreak = nextStreak; cache.compWinStreak = 0; }
      localStreak = nextStreak;
      if (nextStreak < 2) return;
      if (!rescueLogged) {
        rescueLogged = true;
        if (typeof ctx.support === 'function') ctx.support('step_down_rescue');
      }
      if (paraNodes[0]) paraNodes[0].classList.add('is-spotlight');
      rescueSlot.textContent = '';
      rescueSlot.hidden = false;
      var stepDone = [false, false, false];
      var cpBeatLabels = ['1. Spotlight paragraph', '2. Scan 3 strategy steps', '3. Verify spot'];
      var cpBeatNodes = cpBeatLabels.map(function (lbl, bi) {
        return el('li', { class: 'cp-beat' + (bi === 0 ? ' is-active' : ''), 'data-rescue-beat': String(bi + 1), text: lbl });
      });
      var cpSpotDone = false;
      var cpCheckDone = false;
      var syncCpBeat = function () {
        var stepsAll = stepDone.every(Boolean);
        var states = [cpSpotDone || stepDone.some(Boolean) || cpCheckDone, stepsAll || cpCheckDone, cpCheckDone || stepsAll];
        var activeIdx = !states[0] ? 0 : (!states[1] ? 1 : (!states[2] ? 2 : -1));
        cpBeatNodes.forEach(function (bn, bi) {
          var done = states[bi];
          var active = bi === activeIdx;
          bn.className = 'cp-beat' + (done ? ' is-done' : (active ? ' is-active' : ''));
          bn.textContent = (done ? '\u2713 ' : '') + cpBeatLabels[bi];
        });
      };
      var cpBeatBar = el('ol', { class: 'cp-beat-bar', 'data-rescue-stepper': '1', 'aria-label': '3-step look-back rescue walkthrough' }, cpBeatNodes);
      var rescueStatus = el('p', { class: 'cp-rescue-body', 'data-rescue-status': '', role: 'status', text: 'Check off all 3 steps to rebuild your organizer map.' });
      var stepList = el('div', { class: 'cp-rescue-steps', role: 'group', 'aria-label': 'Look-Back Strategy Rescue Checklist' });
      [
        '1. Read the passage headers and Paragraph 1 closely.',
        '2. Spot signal words linking claims, causes, or plot turns.',
        '3. Verify each chip against a sentence in the passage.',
      ].forEach(function (txt, si) {
        var sb = el('button', {
          type: 'button',
          class: 'cp-rescue-step',
          'data-rescue-step': String(si + 1),
          'aria-pressed': 'false',
          text: txt,
          on: {
            click: function () {
              stepDone[si] = !stepDone[si];
              sb.setAttribute('aria-pressed', stepDone[si] ? 'true' : 'false');
              var doneCount = stepDone.filter(Boolean).length;
              syncCpBeat();
              if (doneCount === 3) {
                rescueStatus.textContent = 'All 3 strategy steps checked. Ready to continue with confidence.';
                if (cache) cache.compMissStreak = 0;
                localStreak = 0;
              } else {
                rescueStatus.textContent = doneCount + ' of 3 strategy steps checked.';
              }
            },
          },
        });
        stepList.appendChild(sb);
      });
      var jumpBtn = el('button', {
        type: 'button',
        class: 'cp-rescue-jump',
        'data-rescue-jump': '',
        text: 'Highlight Paragraph 1',
        on: {
          click: function () {
            cpSpotDone = true;
            syncCpBeat();
            if (paraNodes[0]) {
              paraNodes[0].classList.add('is-spotlight');
              try { if (typeof paraNodes[0].scrollIntoView === 'function') paraNodes[0].scrollIntoView({ block: 'nearest' }); } catch (_) {}
            }
          },
        },
      });
      rescueSlot.appendChild(el('div', { class: 'cp-rescue', 'data-comp-rescue': '', role: 'region', 'aria-label': 'Look-Back Strategy Rescue Card' }, [
        el('p', { class: 'cp-rescue-title', text: 'Look-Back Strategy Rescue Card' }),
        cpBeatBar,
        el('p', { class: 'cp-rescue-body', text: 'Pause and use these 3 look-back steps before revising the organizer:' }),
        stepList,
        jumpBtn,
        rescueStatus,
      ]));
    }

    function resetMissStreak() {
      if (!rescueEnabled) return;
      if (cache) {
        cache.compMissStreak = 0;
        cache.compWinStreak = (Number(cache.compWinStreak) || 0) + 1;
      }
      localStreak = 0;
    }

    function showOrganizerFeedback(showWorked, wrongCount) {
      if (isCheck) return;
      lookbackSlot.textContent = '';
      lookbackSlot.hidden = false;
      var box = el('div', { class: 'cp-lookback', role: 'status' });
      if (!showWorked) {
        if (paraNodes[0]) paraNodes[0].classList.add('is-spotlight');
        box.appendChild(el('p', { class: 'cp-lookback-title', text: 'Look Back & Revise Organizer' }));
        box.appendChild(el('p', {
          class: 'cp-lookback-body',
          text: (wrongCount === 1 ? '1 slot needs another look.' : (wrongCount + ' slots need another look.')) + ' Click any highlighted slot to clear it, check the passage on the left, and try again.',
        }));
      } else {
        box.appendChild(el('p', { class: 'cp-lookback-title', text: 'Worked Graphic Organizer Map' }));
        if (item.workedExplanation) {
          box.appendChild(el('p', { class: 'cp-lookback-body', text: item.workedExplanation }));
        }
        var ul = el('ul', { class: 'cp-org-worked-list' });
        slots.forEach(function (s) {
          var rightChip = chipById[s.correctId];
          ul.appendChild(el('li', { text: s.label + ': ' + (rightChip ? rightChip.text : '') }));
        });
        box.appendChild(ul);
      }
      lookbackSlot.appendChild(box);
    }

    var clearBtn = el('button', {
      type: 'button',
      'data-org-clear': '',
      text: 'Clear board',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          selectedChipId = '';
          slots.forEach(function (s) { delete assigned[s.id]; delete slotState[s.id]; });
          statusEl.textContent = 'Organizer board cleared. Select a chip to begin.';
          paintBoard();
        },
      },
    });

    var submitBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-org-submit': '',
      text: isCheck ? 'Record organizer' : 'Check organizer',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          var missing = slots.filter(function (s) { return !assigned[s.id]; });
          if (missing.length) {
            statusEl.textContent = 'Place a chip in every slot before checking (' + missing.length + ' left).';
            return;
          }
          var serialized = slots.map(function (s) { return s.id + '=' + assigned[s.id]; }).join(';');
          if (isCheck) {
            locked = true;
            lockAll();
            ctx.answer(serialized);
            return;
          }
          var wrongCount = 0;
          slots.forEach(function (s) {
            if (assigned[s.id] === s.correctId) slotState[s.id] = 'right';
            else { slotState[s.id] = 'wrong'; wrongCount++; }
          });
          var ok = wrongCount === 0 && serialized === expected;
          var outcome = ctx.answer(serialized, ok, {
            correctText: 'Complete organizer map. Every detail fits its role.',
            retryText: 'Some slots do not match yet. Check the flagged slots and look back at the passage.',
            missedText: 'Review the completed graphic organizer map below.',
          });
          if (outcome === 'correct') {
            locked = true;
            lockAll();
            resetMissStreak();
            paintBoard();
            showOrganizerFeedback(true, 0);
          } else if (outcome === 'retry') {
            ctx.support('lookback_used');
            paintBoard();
            showOrganizerFeedback(false, wrongCount);
            recordMissAndMaybeRescue();
          } else if (outcome === 'missed') {
            locked = true;
            lockAll();
            ctx.support('lookback_used');
            slots.forEach(function (s) {
              if (s.correctId && chipById[s.correctId]) {
                assigned[s.id] = s.correctId;
                slotState[s.id] = 'right';
              }
            });
            paintBoard();
            showOrganizerFeedback(true, wrongCount);
            recordMissAndMaybeRescue();
          }
        },
      },
    });

    function lockAll() {
      Object.keys(chipBtns).forEach(function (k) { chipBtns[k].disabled = true; });
      Object.keys(slotBtns).forEach(function (k) { slotBtns[k].disabled = true; });
      clearBtn.disabled = true;
      submitBtn.disabled = true;
    }

    qPane.appendChild(el('div', { class: 'cp-actions' }, [submitBtn, clearBtn]));
    if (board && board.value) paintBoard();
    split.appendChild(qPane);
    ctx.root.appendChild(split);

    return {
      stop: function (lock) { stopReadAloud(''); if (lock !== false) { locked = true; lockAll(); } },
      reveal: function () {
        stopReadAloud('');
        locked = true;
        lockAll();
        if (!isCheck) {
          slots.forEach(function (s) {
            if (s.correctId && chipById[s.correctId]) {
              assigned[s.id] = s.correctId;
              slotState[s.id] = 'right';
            }
          });
          paintBoard();
          showOrganizerFeedback(true, 0);
        }
      },
    };
  }

  function prepareCompOrganizerCheck(raw) {
    var paragraphs = cloneParagraphs(raw && raw.paragraphs);
    var rawSlots = Array.isArray(raw && raw.slots) ? raw.slots : [];
    var rawChips = Array.isArray(raw && raw.chips) ? raw.chips : [];
    if (!paragraphs.length || rawSlots.length < 2 || rawChips.length < 2) {
      return { missing: ['paragraphs', 'slots', 'chips'] };
    }
    var target = String(raw && (raw.target || raw.answer) || rawSlots.map(function (s) { return s.id + '=' + (s.correctId || ''); }).join(';')).trim();
    if (!target) return { missing: ['target'] };
    // Strip correctId from rendered slots in Check mode so answers stay sealed inside answer key only.
    var cleanSlots = rawSlots.map(function (s) { return { id: String(s.id || ''), label: String(s.label || '') }; });
    var cleanChips = rawChips.map(function (c) { return { id: String(c.id || ''), text: String(c.text || '') }; });
    return {
      item: {
        word: raw.word || 'comp_organizer',
        passageTitle: raw.passageTitle || '',
        genreLabel: raw.genreLabel || '',
        organizerKind: raw.organizerKind || 'main_idea_web',
        title: raw.title || 'Graphic Organizer',
        prompt: raw.prompt || '',
        paragraphs: paragraphs,
        textSplitIndex: Number(raw.textSplitIndex) > 0 ? Math.floor(Number(raw.textSplitIndex)) : 0,
        titleA: raw.titleA || '',
        titleB: raw.titleB || '',
        slots: cleanSlots,
        chips: cleanChips,
        allowReadAloudInCheck: !!raw.allowReadAloudInCheck,
        sentenceAudioKeys: raw.allowReadAloudInCheck && raw.sentenceAudioKeys ? cloneAudioKeys(raw.sentenceAudioKeys) : undefined,
        adaptiveStepDown: false,
        answer: target,
      },
    };
  }

  function scoreCompOrganizer(response, answer) {
    var r = String(response || '').trim();
    var a = String(answer || '').trim();
    return !!r && r === a;
  }

  // ---------------------------------------------------------------------------
  // Adapter 4: comp_reflect (Guided CER Click-to-Cite Written Synthesis — Practice only)
  // ---------------------------------------------------------------------------
  function renderCompReflect(item, ctx) {
    var el = ctx.el;
    var paragraphs = Array.isArray(item.paragraphs) ? item.paragraphs : [];
    var splitAt = Number(item.textSplitIndex) > 0 ? Math.floor(Number(item.textSplitIndex)) : 0;
    var wMode = String(item.writingMode || 'cer').toLowerCase();
    var modeSpec = wMode === 'race'
      ? {
          badge: 'Text-Evidence Response (RACE)',
          minWords: 12,
          placeholder: 'Answer the question, choose a passage sentence, and explain why it fits\u2026',
          coachEmpty: 'Answer the question in your own words. Choose a sentence from the passage and explain how it supports your answer.',
          coachDone: 'Read your answer again. Does your example support it? Revise or save your draft for teacher review.',
          frames: 'Frame: "Based on the passage, ___. In Paragraph ___, the text states, \\"___\\" This shows ___."',
          starters: 'Starters: "The passage explains that..." / "In Paragraph ___, the author writes..." / "This detail shows that..."',
          independent: 'RACE Guide: Restate the question, Answer clearly, Cite one sentence from the passage, and Explain in your own words.',
          stems: [
            { id: 'claim', label: '+ Restate & Answer', text: 'Based on the passage, ' },
            { id: 'evidence', label: '+ Cite text', text: 'In the passage, the author explains that ' },
            { id: 'reasoning', label: '+ Explain', text: 'This detail shows that ' },
            { id: 'transition', label: '+ Connector', text: 'Also, the text tells us that ' },
          ],
          mentorTitle: 'Mentor RACE Structure Model (Practice Comparison Only)',
          mentorLead: 'Restate & Answer: The passage explains an important idea supported by clear facts. Cite: ',
          mentorTail: ' Explain: This detail helps the reader understand why it works.',
        }
      : wMode === 'oreo'
        ? {
            badge: 'Opinion Response (OREO)',
            minWords: 12,
            placeholder: 'Give your opinion and a reason. Choose an example from the passage and restate your opinion\u2026',
            coachEmpty: splitAt > 0
              ? 'Share your opinion. Choose an example from each text and explain your reason.'
              : 'Share your opinion, give a reason, choose an example from the passage, and restate your opinion.',
            coachDone: 'Do your reason and example support your opinion? Check your ending before you save.',
            frames: splitAt > 0
              ? 'Frame: "In my opinion, ___ is the better choice because ___. Text A shows ___, while Text B explains ___. For these reasons, I choose ___."'
              : 'Frame: "In my opinion, ___ because ___. In Paragraph ___, the text states, \\"___\\" That is why I believe ___."',
            starters: splitAt > 0
              ? 'Starters: "In my opinion..." / "Text A shows that..." / "On the other hand, Text B explains..." / "That is why..."'
              : 'Starters: "In my opinion..." / "One strong reason is..." / "For example, Paragraph ___ says..." / "For these reasons..."',
            independent: 'OREO Guide: State your Opinion, give a clear Reason, cite an Example from the text, and restate your Opinion.',
            stems: [
              { id: 'claim', label: '+ Opinion starter', text: 'In my opinion, ' },
              { id: 'evidence', label: '+ Example stem', text: 'For example, the text explains that ' },
              { id: 'reasoning', label: '+ Reason stem', text: 'This matters because ' },
              { id: 'transition', label: '+ Closing opinion', text: 'For these reasons, I think ' },
            ],
            mentorTitle: 'Mentor OREO Structure Model (Practice Comparison Only)',
            mentorLead: 'Opinion & Reason: In my opinion, comparing both details helps make a smart choice because each side solves a real need. Example: ',
            mentorTail: ' Closing Opinion: For these reasons, looking at both texts leads to the best decision.',
          }
        : wMode === 'retell'
          ? {
              badge: 'Story Retell (SWBST)',
              minWords: 12,
              placeholder: 'Retell the story: who wanted what, what problem happened, how they solved it, and how it ended\u2026',
              coachEmpty: 'Who wanted something? Tell what happened, how the problem was solved and how the story ended.',
              coachDone: 'Read your retelling once more. Are the events in order? Check the ending before you save.',
              frames: 'Frame: "In this story, ___ wanted to ___. But ___. So ___. Then, at the end, ___."',
              starters: 'Starters: "At the beginning..." / "The problem started when..." / "To solve the problem..." / "At the end, the character learned..."',
              independent: 'SWBST Guide: Tell Somebody, Wanted, But (problem), So (solution), and Then (ending) using at least one story detail.',
              stems: [
                { id: 'claim', label: '+ Somebody / Wanted', text: 'In this story, the characters wanted to ' },
                { id: 'evidence', label: '+ But (Problem)', text: 'However, a problem happened when ' },
                { id: 'reasoning', label: '+ So (Solution)', text: 'So they solved it because ' },
                { id: 'transition', label: '+ Then (Ending)', text: 'Then, at the end of the story, ' },
              ],
              mentorTitle: 'Mentor SWBST Retell Model (Practice Comparison Only)',
              mentorLead: 'Retell: The characters set out with a clear goal, ran into an obstacle, and tried a thoughtful plan. Story Detail: ',
              mentorTail: ' Ending: Because they stayed calm and tried a new idea, they solved the problem together.',
            }
          : null;
    var starters = modeSpec ? modeSpec.stems : [
      { id: 'claim', label: '+ Claim starter', text: splitAt > 0 ? 'Comparing both passages shows that ' : 'The central point of the passage is that ' },
      { id: 'evidence', label: '+ Evidence stem', text: 'For example, the author points out that ' },
      { id: 'reasoning', label: '+ Reasoning stem', text: 'This evidence proves the claim because ' },
      { id: 'transition', label: '+ Academic connector', text: 'Consequently, this demonstrates that ' },
    ];
    var minWords = modeSpec ? modeSpec.minWords : 15;
    var savedMarks = (ctx.sessionCache && ctx.sessionCache.compMarks && typeof ctx.sessionCache.compMarks === 'object')
      ? ctx.sessionCache.compMarks
      : {};
    var tier = 'starters';
    var locked = false;

    var split = el('div', { class: 'cp-split', 'data-comp-reflect': '', 'data-writing-mode': wMode });
    var pPane = el('section', { class: 'cp-passage-pane', 'aria-label': 'Reference passage: ' + (item.passageTitle || 'Passage') });
    pPane.appendChild(el('div', { class: 'cp-passage-head' }, [
      el('h3', { class: 'cp-passage-title', text: item.passageTitle || 'Reference Passage' }),
      el('p', { class: 'cp-cite-hint', text: 'Select a sentence to add the quote and its paragraph number to your response.' }),
    ]));

    var ta = el('textarea', { class: 'cp-textarea', rows: '6', maxlength: '1400', autocomplete: 'off', 'aria-label': 'Your text-based response', placeholder: modeSpec ? modeSpec.placeholder : 'State your claim, choose a sentence from the passage, and explain how it supports your claim\u2026' });
    var countEl = el('p', { class: 'cp-count', role: 'status', text: '0 draft words' });
    var draftLabel = minWords + '+ draft words';
    var draftPill = el('span', { class: 'cp-cer-pill', 'data-cer-pill': 'claim', text: '\u25CB ' + draftLabel });
    var cerEvPill = el('span', { class: 'cp-cer-pill', 'data-cer-pill': 'evidence', text: '\u25CB Text reference' });
    var cerReasonPill = el('span', { class: 'cp-cer-pill', 'data-cer-pill': 'reasoning', text: '\u25CB Linking word' });
    var cerPairedPill = splitAt > 0 ? el('span', { class: 'cp-cer-pill', 'data-cer-pill': 'paired', text: '\u25CB Text A and B' }) : null;
    var coachStart = modeSpec ? modeSpec.coachEmpty : (splitAt > 0
      ? 'Compare the passages. Choose a sentence from each one, then explain how the details connect.'
      : 'Give your answer, choose a sentence from the passage, then explain how it supports your answer.');
    var coachEl = el('p', { class: 'cp-cer-coach', 'data-cp-cer-coach': '', role: 'status', 'aria-live': 'polite', text: coachStart });
    var mentorOpen = false;
    var mentorBtn = null;
    var mentorCard = null;
    var copyCerBtn = null;
    var copyVersion = 0;
    var copyCerStatus = el('p', { class: 'cp-count', 'data-cp-copy-status': '', role: 'status', 'aria-live': 'polite', hidden: true, text: '' });

    var passageQuotes = [];
    function refreshCerStatus() {
      copyVersion++;
      copyCerStatus.textContent = '';
      copyCerStatus.hidden = true;
      if (ctx.readingDraft && !locked) ctx.readingDraft.set(ta.value);
      var val = String(ta.value || '').trim();
      var wc = val ? val.split(/\s+/).filter(Boolean).length : 0;
      // These are writing cues, not an automatic grade. Keep the saved response verbatim.
      // Ignore quoted speech (even when the quoted sentence itself has quotation marks)
      // and pre-filled starters when measuring how much writing the learner has added.
      var prose = val;
      passageQuotes.forEach(function (quote) {
        if (prose.indexOf(quote) >= 0) prose = prose.split(quote).join('"…"');
      });
      var reference = prose.replace(/["\u201c][^"\u201d]+["\u201d]/g, '\n');
      var quoted = reference !== prose;
      var draft = reference.replace(/\bIn (?:Text [AB], )?Paragraph \d+, the text states,[ \t]*(?=\n)/gi, '');
      var reasonStarter = '';
      starters.forEach(function (st) {
        if (st.id === 'reasoning') reasonStarter = st.text.trim();
        else draft = draft.split(st.text.trim()).join('\n');
      });
      var parts = draft.split(reasonStarter);
      var hasCompletion = parts.slice(1).some(function (text) { return /^[ \t]*[a-z0-9\u00c0-\u02af]/i.test(text); });
      draft = parts.join('\n');
      var draftCount = draft.split(/\s+/).filter(function (word) { return /[a-z0-9\u00c0-\u02af\u0370-\uffef]/i.test(word); }).length;
      var atGoal = draftCount >= minWords;
      var citesA = /\btext\s+a\b/i.test(reference);
      var citesB = /\btext\s+b\b/i.test(reference);
      var hasEv = quoted || citesA || citesB || /\b(?:paragraph|para|p\d+|story|passage)\b/i.test(draft);
      var hasReason = hasCompletion || /\b(?:because|shows|proves|suggests|demonstrates|explains|therefore|consequently|furthermore|matters|means|indicates|supports|but|so|then|solved|learned|reason)\b[ ,\t]+[a-z0-9\u00c0-\u02af]/i.test(draft);
      function mark(pill, met, label) {
        pill.classList.toggle('is-met', met);
        pill.textContent = (met ? '\u2713 ' : '\u25CB ') + label;
      }
      mark(draftPill, atGoal, draftLabel);
      mark(cerEvPill, hasEv, 'Text reference');
      mark(cerReasonPill, hasReason, 'Linking word');
      if (cerPairedPill) mark(cerPairedPill, citesA && citesB, 'Text A and B');
      var nextCount = draftCount + ' draft word' + (draftCount === 1 ? '' : 's') +
        (wc !== draftCount ? ' · ' + wc + ' total with quotes or starters' : '');
      if (countEl.textContent !== nextCount) countEl.textContent = nextCount;
      var tip = coachStart;
      if (wc) {
        if (splitAt > 0 && citesA !== citesB) {
          tip = citesA ? 'You cited Text A. Choose a sentence from Text B to compare them.' : 'You cited Text B. Choose a sentence from Text A to compare them.';
        } else if (!draftCount && hasEv) {
          tip = wMode === 'retell' ? 'You have a story detail. Tell what happened in your own words.'
            : 'Add your own answer, then explain how that detail supports it.';
        } else if (!draftCount) {
          tip = 'Finish the starter with your own words.';
        } else if (splitAt > 0 && !citesA && !citesB) {
          tip = 'Choose a sentence from Text A and one from Text B. Explain how they connect.';
        } else if (!hasEv) {
          tip = 'Choose a sentence from the passage to support your idea.';
        } else if (!hasReason) {
          tip = wMode === 'retell' ? 'What happened next? Try linking events with “but”, “so” or “then”.'
            : 'Explain how the detail supports your answer. Try a word like “because”.';
        } else if (!atGoal) {
          tip = 'Add a detail in your own words if it helps. You can save a shorter response too.';
        } else {
          tip = modeSpec ? modeSpec.coachDone : 'Does your quote support your answer? Read your explanation once more before you save.';
        }
      }
      if (coachEl.textContent !== tip) coachEl.textContent = tip;
      if (mentorBtn && !locked) {
        var canSeeMentor = wc >= 8;
        mentorBtn.disabled = !canSeeMentor;
        mentorBtn.title = canSeeMentor ? 'Compare with a writing example' : 'Start with 8 words in the response box to compare with an example';
      }
      if (copyCerBtn) copyCerBtn.disabled = !val;
    }

    function appendToResponse(snippet) {
      if (locked || ctx.isDone()) return false;
      var cur = String(ta.value || '');
      var sep = cur && !/\s$/.test(cur) ? ' ' : '';
      var next = cur + sep + snippet;
      if (next.length > 1400) {
        countEl.textContent = 'This addition will not fit. Shorten your response or choose a shorter sentence. Your draft is unchanged.';
        ta.focus();
        return false;
      }
      ta.value = next;
      refreshCerStatus();
      ta.focus();
      return true;
    }

    function citeSentence(pi, sentence, tag) {
      var passage = splitAt > 0 ? (pi < splitAt ? 'Text A, ' : 'Text B, ') : '';
      var loc = passage + 'Paragraph ' + (pi + 1);
      var quote = String(sentence || '').trim();
      if (!quote || !appendToResponse('In ' + loc + ', the text states, "' + quote + '"')) return;
      if (typeof ctx.support === 'function') ctx.support(tag);
      if (typeof ctx.announce === 'function') ctx.announce('Inserted quote from ' + loc + '.');
    }

    paragraphs.forEach(function (sents, pi) {
      if (splitAt > 0 && pi === 0) {
        pPane.appendChild(el('div', { class: 'cp-text-header', 'data-cp-text-header': 'A' }, [
          el('span', { class: 'cp-text-tag', text: 'Text A' }),
          el('span', { class: 'cp-text-name', text: item.titleA || 'First Passage' }),
        ]));
      } else if (splitAt > 0 && pi === splitAt) {
        pPane.appendChild(el('div', { class: 'cp-text-header', 'data-cp-text-header': 'B' }, [
          el('span', { class: 'cp-text-tag', text: 'Text B' }),
          el('span', { class: 'cp-text-name', text: item.titleB || 'Second Passage' }),
        ]));
      }
      var pBody = el('div', {});
      (Array.isArray(sents) ? sents : [String(sents)]).forEach(function (sText, si) {
        var key = pi + ':' + si;
        var mk = savedMarks[key] || '';
        var mkCls = mk === 'key' ? ' is-mark-key' : mk === 'ev' ? ' is-mark-ev' : mk === 'q' ? ' is-mark-q' : '';
        var mkTag = mk === 'key' ? '[KEY] ' : mk === 'ev' ? '[EV] ' : mk === 'q' ? '[?] ' : '';
        if (String(sText || '').trim()) passageQuotes.push('"' + String(sText).trim() + '"');
        var citeBtn = el('button', {
          type: 'button',
          class: 'cp-sent-btn' + mkCls,
          'data-cp-cite-sent': key,
          title: 'Insert quote from Paragraph ' + (pi + 1),
          text: mkTag + String(sText) + ' ',
          on: {
            click: function () {
              citeSentence(pi, sText, 'click_to_cite');
            },
          },
        });
        pBody.appendChild(citeBtn);
      });
      pPane.appendChild(el('div', { class: 'cp-para', 'data-cp-para': String(pi) }, [
        el('span', { class: 'cp-para-num', text: 'P' + (pi + 1) }),
        pBody,
      ]));
    });
    split.appendChild(pPane);

    var qPane = el('div', { class: 'cp-question-pane' });
    qPane.appendChild(el('div', { class: 'cp-badge-row' }, [
      el('span', { class: 'cp-badge', text: modeSpec ? modeSpec.badge : 'Written Synthesis (CER)' }),
    ]));
    qPane.appendChild(el('p', { class: 'cp-prompt', text: item.prompt || 'Write a short Claim\u2013Evidence\u2013Reasoning response citing at least one specific detail from the passage.' }));

    var scaffoldBox = el('div', { class: 'cp-scaffold-box' });
    var tiers = [
      { id: 'frames', label: 'Sentence Frame', text: modeSpec ? modeSpec.frames : (splitAt > 0 ? 'Frame: "In Text A (Paragraph ___), the author shows ___. In Text B (Paragraph ___), the author adds ___. Together, these details prove ___."' : 'Frame: "The passage demonstrates that ___. In Paragraph ___, the text states, \\"___\\" This evidence matters because ___."') },
      { id: 'starters', label: 'Sentence Starters', text: modeSpec ? modeSpec.starters : (splitAt > 0 ? 'Starters: "Text A emphasizes..." / "Meanwhile, Text B argues..." / "Comparing both texts shows..."' : 'Starters: "One key claim in the passage is..." / "In Paragraph ___, the author notes..." / "This evidence shows that..."') },
      { id: 'independent', label: 'Independent', text: modeSpec ? modeSpec.independent : 'CER Guide: State a clear claim, choose a sentence from the passage, and explain how it proves your point.' },
    ];
    var tierBtns = [];
    function paintTier() {
      tierBtns.forEach(function (b, i) { b.setAttribute('aria-pressed', tiers[i].id === tier ? 'true' : 'false'); });
      var active = tiers.filter(function (t) { return t.id === tier; })[0];
      scaffoldBox.textContent = active ? active.text : '';
    }
    var tierRow = el('div', { class: 'cp-tier-row', role: 'group', 'aria-label': 'Writing scaffold level' });
    tiers.forEach(function (t) {
      var b = el('button', {
        type: 'button',
        class: 'cp-tier-btn',
        'aria-pressed': t.id === tier ? 'true' : 'false',
        text: t.label,
        on: { click: function () { tier = t.id; ctx.support('tier_' + t.id); paintTier(); } },
      });
      tierBtns.push(b);
      tierRow.appendChild(b);
    });
    paintTier();
    qPane.appendChild(tierRow);
    qPane.appendChild(scaffoldBox);

    var markedCiteList = [];
    paragraphs.forEach(function (sents, pi) {
      (Array.isArray(sents) ? sents : [String(sents)]).forEach(function (sText, si) {
        var mk = savedMarks[pi + ':' + si] || '';
        if (mk === 'key' || mk === 'ev') {
          markedCiteList.push({ pi: pi, si: si, mk: mk, text: String(sText).trim() });
        }
      });
    });
    if (markedCiteList.length) {
      var shelf = el('div', { class: 'cp-saved-marks', 'data-cp-saved-marks': '', role: 'region', 'aria-label': 'Your highlighted passage evidence' });
      shelf.appendChild(el('p', { class: 'cp-strat-title', text: 'Your Highlighted Evidence (' + markedCiteList.length + ') \u2014 Tap + Cite to insert' }));
      markedCiteList.slice(0, 4).forEach(function (entry) {
        var preview = entry.text.length > 96 ? (entry.text.slice(0, 93) + '\u2026') : entry.text;
        shelf.appendChild(el('div', { class: 'cp-saved-mark-row' }, [
          el('span', { text: (entry.mk === 'key' ? '[KEY] ' : '[EV] ') + 'P' + (entry.pi + 1) + ': "' + preview + '"' }),
          el('button', {
            type: 'button',
            class: 'cp-quick-cite-btn',
            'data-cp-quick-cite': entry.pi + ':' + entry.si,
            text: '+ Cite',
            'aria-label': 'Cite paragraph ' + (entry.pi + 1) + ', sentence ' + (entry.si + 1),
            on: {
              click: function () {
                citeSentence(entry.pi, entry.text, 'click_to_cite');
              },
            },
          }),
        ]));
      });
      qPane.appendChild(shelf);
    }

    var stemBar = el('div', { class: 'cp-cer-stems', role: 'group', 'aria-label': 'Insert sentence starters' });
    starters.forEach(function (st) {
      stemBar.appendChild(el('button', {
        type: 'button',
        class: 'cp-cer-stem-btn',
        'data-cp-cer-stem': st.id,
        text: st.label,
        on: { click: function () { appendToResponse(st.text); } },
      }));
    });
    if (!ctx.check) {
      var evidence = markedCiteList.filter(function (entry) { return entry.mk === 'ev'; });
      var quoteAction = evidence.length === 1 ? '+ Quote my [EV] highlight'
        : (evidence.length ? 'Choose highlighted evidence' : 'Choose a sentence to quote');
      stemBar.appendChild(el('button', {
        type: 'button',
        class: 'cp-cer-stem-btn',
        'data-cp-insert-ev': '1',
        text: quoteAction,
        on: {
          click: function () {
            if (locked || ctx.isDone()) return;
            if (evidence.length === 1) {
              citeSentence(evidence[0].pi, evidence[0].text, 'insert_highlight_quote');
              return;
            }
            // The learner chooses the quote. Focusing a sentence never writes a citation.
            var first = pPane.querySelector(evidence.length ? '.cp-sent-btn.is-mark-ev' : '[data-cp-cite-sent]');
            if (first) {
              first.focus();
              if (typeof ctx.announce === 'function') ctx.announce('Choose a sentence in the passage to add it to your response.');
            }
          },
        },
      }));
      if (typeof ctx.deviceVoice === 'function') {
        stemBar.appendChild(el('button', {
          type: 'button',
          class: 'cp-cer-stem-btn',
          'data-cp-reflect-ear': '1',
          text: '\u25B6 Hear my response',
          on: {
            click: function () {
              var txt = String(ta.value || '').trim();
              if (!txt) return;
              var v = ctx.deviceVoice('en-US');
              if (v && typeof v.speak === 'function') v.speak(txt);
              if (typeof ctx.support === 'function') ctx.support('ear_test_reflect');
            },
          },
        }));
      }
    }
    qPane.appendChild(stemBar);

    ta.addEventListener('input', refreshCerStatus);
    var cerCheckRow = el('div', { class: 'cp-cer-checks', 'data-cp-cer-check': '', role: 'group', 'aria-label': 'Draft reminders' },
      cerPairedPill ? [draftPill, cerEvPill, cerReasonPill, cerPairedPill] : [draftPill, cerEvPill, cerReasonPill]
    );
    var discNotesCard = !ctx.check ? el('div', {
      class: 'cp-mentor-card',
      'data-cp-discussion-notes': '',
      role: 'region',
      'aria-label': 'Partner discussion and reading notes',
      hidden: true,
    }) : null;
    var buildDiscussionSummaryText = function (draftVal) {
      var lines = ['MY READING NOTES — ' + (item.passageTitle || 'Passage')];
      var markKeys = Object.keys(savedMarks || {}).filter(function (k) { return !!savedMarks[k]; });
      if (markKeys.length) {
        lines.push('');
        lines.push('HIGHLIGHTED PASSAGE LINES:');
        markKeys.slice(0, 6).forEach(function (coord) {
          var parts = coord.split(':');
          var pi = Number(parts[0]), si = Number(parts[1]);
          var sent = (paragraphs[pi] && paragraphs[pi][si]) ? String(paragraphs[pi][si]).trim() : '';
          var lbl = savedMarks[coord] === 'key' ? '[KEY IDEA]' : (savedMarks[coord] === 'ev' ? '[EVIDENCE]' : '[QUESTION]');
          if (sent) lines.push('  ' + lbl + ' (P' + (pi + 1) + '): "' + sent + '"');
        });
      }
      lines.push('');
      lines.push('MY WRITTEN RESPONSE:');
      lines.push('  ' + String(draftVal || '').trim());
      lines.push('');
      lines.push('PARTNER DISCUSSION STEMS:');
      lines.push('  - "In Paragraph ___, the author notes ___ which made me think..."');
      lines.push('  - "I agree with / want to add to your point because..."');
      return lines.join('\n');
    };
    var populateDiscussionNotes = function (draftVal) {
      if (!discNotesCard) return;
      discNotesCard.textContent = '';
      var summaryTxt = buildDiscussionSummaryText(draftVal);
      var noteStatus = el('p', { class: 'cp-count', role: 'status', 'aria-live': 'polite', text: '' });
      var copyNotesBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-copy-notes': '',
        text: 'Copy My Reading Notes',
        on: {
          click: function () {
            var winRef = ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
            var failed = function () {
              noteStatus.textContent = 'Your browser could not copy the notes. Select the text above and use Copy, or choose Save Notes.';
            };
            try {
              winRef.navigator.clipboard.writeText(summaryTxt).then(function () {
                noteStatus.textContent = 'Notes copied. Others on this device could paste them too.';
              }, failed);
            } catch (_) { failed(); }
          },
        },
      });
      var saveNotesBtn = el('button', {
        type: 'button',
        class: 'cp-ra-btn',
        'data-cp-download-notes': '',
        text: 'Save Notes (.txt)',
        on: {
          click: function () {
            var docRef = ctx.root && ctx.root.ownerDocument;
            var winRef = docRef && docRef.defaultView;
            try {
              var BlobCtor = winRef && winRef.Blob ? winRef.Blob : (typeof Blob === 'function' ? Blob : null);
              var UrlApi = winRef && winRef.URL ? winRef.URL : (typeof URL !== 'undefined' ? URL : null);
              if (BlobCtor && UrlApi && typeof UrlApi.createObjectURL === 'function' && docRef) {
                var slug = String(item.passageTitle || 'reading-notes').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'reading-notes';
                var blob = new BlobCtor([summaryTxt + '\n'], { type: 'text/plain;charset=utf-8' });
                var url = UrlApi.createObjectURL(blob);
                var a = docRef.createElement('a');
                a.href = url;
                a.download = slug + '-reading-notes.txt';
                docRef.body.appendChild(a);
                a.click();
                docRef.body.removeChild(a);
                if (winRef && typeof winRef.setTimeout === 'function') {
                  winRef.setTimeout(function () { try { UrlApi.revokeObjectURL(url); } catch (_) {} }, 1500);
                }
                noteStatus.textContent = 'Notes download started.';
                return;
              }
            } catch (_) {}
            noteStatus.textContent = 'The download could not start. Your notes are still available above.';
          },
        },
      });
      var pre = el('pre', { style: 'white-space:pre-wrap;font:inherit;font-size:.88rem;margin:6px 0;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card)', text: summaryTxt });
      discNotesCard.appendChild(el('p', { class: 'cp-mentor-head', text: 'Partner Discussion & Reading Notes (Ready for Small-Group Talk)' }));
      discNotesCard.appendChild(pre);
      if (ctx.sharedReadingStation) noteStatus.textContent = 'Shared device. Review your notes with your teacher before saving a file.';
      discNotesCard.appendChild(el('div', { class: 'cp-actions' }, ctx.sharedReadingStation ? [saveNotesBtn] : [copyNotesBtn, saveNotesBtn]));
      discNotesCard.appendChild(noteStatus);
      discNotesCard.hidden = false;
    };
    var saveBtn = el('button', {
      type: 'button',
      class: 'primary',
      'data-comp-reflect-save': '',
      text: 'Save response',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          var val = String(ta.value || '');
          if (!val.trim()) { countEl.textContent = 'Write a short response above before saving.'; ta.focus(); return; }
          locked = true;
          ta.disabled = true;
          saveBtn.disabled = true;
          if (mentorBtn) mentorBtn.disabled = false;
          populateDiscussionNotes(val);
          ctx.support('tier_' + tier);
          if (typeof ctx.answer === 'function') {
            ctx.answer(val, true, { correctText: 'Response saved for teacher review.' });
          } else if (typeof ctx.practice === 'function') {
            ctx.practice(val, 'Response saved for teacher review.', { advance: true });
          }
        },
      },
    });
    var firstSentSample = (paragraphs[0] && paragraphs[0][0]) ? String(paragraphs[0][0]).trim() : '';
    if (firstSentSample.length > 130) firstSentSample = firstSentSample.slice(0, 127).replace(/\s+\S*$/, '') + '\u2026';
    var mentorSampleText = modeSpec
      ? (modeSpec.mentorLead + 'In Paragraph 1, the text states, "' + firstSentSample + '"' + modeSpec.mentorTail)
      : (splitAt > 0
        ? ('Claim: Both texts address the issue from complementary perspectives. Evidence: In Text A, Paragraph 1, the author notes, "' + firstSentSample + '" Reasoning: This demonstrates how comparing both sources deepens our understanding of the trade-offs.')
        : ('Claim: The passage highlights a central mechanism supported by concrete details. Evidence: In Paragraph 1, the text states, "' + firstSentSample + '" Reasoning: This demonstrates why the author\'s main claim matters in real-world contexts.'));
    mentorCard = el('div', { class: 'cp-mentor-card', 'data-cp-mentor-card': '', role: 'region', 'aria-label': 'Mentor writing model', hidden: true }, [
      el('p', { class: 'cp-mentor-head', text: modeSpec ? modeSpec.mentorTitle : 'Mentor CER Structure Model (Practice Comparison Only)' }),
      el('p', { class: 'cp-vocab-mean', text: mentorSampleText }),
    ]);
    mentorBtn = el('button', {
      type: 'button',
      'data-cp-mentor-toggle': '',
      'aria-pressed': 'false',
      disabled: true,
      title: 'Start with 8 words in the response box to compare with an example',
      text: 'Compare with Mentor Example',
      on: {
        click: function () {
          mentorOpen = !mentorOpen;
          mentorBtn.setAttribute('aria-pressed', mentorOpen ? 'true' : 'false');
          mentorCard.hidden = !mentorOpen;
          if (mentorOpen && typeof ctx.support === 'function') ctx.support('mentor_example');
        },
      },
    });
    copyCerBtn = !ctx.check && !ctx.sharedReadingStation ? el('button', {
      type: 'button',
      'data-cp-copy-cer': '',
      title: 'Copy on a private device only. Someone else using this device could paste your response.',
      disabled: true,
      text: 'Copy response',
      on: {
        click: function () {
          var val = String(ta.value || '').trim();
          if (!val) return;
          var winRef = ctx.root && ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
          var request = ++copyVersion;
          copyCerStatus.textContent = '';
          copyCerStatus.hidden = false;
          var done = function () {
            if (request === copyVersion) copyCerStatus.textContent = 'Response copied. Others on this device could paste it too.';
          };
          var selectDraft = function () {
            if (request !== copyVersion) return;
            copyCerStatus.textContent = 'Your browser could not copy the response. Use Copy on the selected text.';
            var field = el('textarea', {
              class: 'cp-textarea', rows: '3', readonly: '', 'data-cp-copy-field': '',
              'aria-label': 'Response for manual copying', text: val,
            });
            copyCerStatus.appendChild(field);
            field.focus();
            field.select();
          };
          try { winRef.navigator.clipboard.writeText(val).then(done, selectDraft); }
          catch (_) { selectDraft(); }
        },
      },
    }) : null;
    qPane.appendChild(ta);
    qPane.appendChild(cerCheckRow);
    qPane.appendChild(coachEl);
    qPane.appendChild(countEl);
    qPane.appendChild(el('div', { class: 'cp-actions' }, copyCerBtn ? [saveBtn, mentorBtn, copyCerBtn] : [saveBtn, mentorBtn]));
    if (copyCerBtn) qPane.appendChild(copyCerStatus);
    qPane.appendChild(mentorCard);
    if (discNotesCard) qPane.appendChild(discNotesCard);
    if (ctx.readingDraft && ctx.readingDraft.value) {
      ta.value = ctx.readingDraft.value;
      refreshCerStatus();
    }
    split.appendChild(qPane);
    ctx.root.appendChild(split);

    return {
      stop: function (lock) { if (lock !== false) { locked = true; ta.disabled = true; saveBtn.disabled = true; } },
      reveal: function () { locked = true; ta.disabled = true; saveBtn.disabled = true; },
    };
  }

  function prepareCompReflectCheck(raw) {
    return { item: Object.assign({}, raw, { answer: 'recorded' }) };
  }

  function scoreCompReflect() { return true; }

  var ADAPTERS = {
    comp_model: {
      title: 'Strategy Mini-Lesson: Read, Spot, Prove',
      labels: { comp_model_title: 'Strategy Mini-Lesson' },
      render: renderCompModel,
      prepare: prepareCompModelCheck,
      score: scoreCompModel,
    },
    comp_passage_item: {
      title: 'Guided Comprehension Question',
      labels: { comp_passage_item_title: 'Guided Comprehension' },
      render: renderCompPassageItem,
      prepare: prepareCompItemCheck,
      score: scoreCompItem,
    },
    comp_evidence_click: {
      title: 'Text Evidence (Click a Sentence)',
      labels: { comp_evidence_click_title: 'Text Evidence' },
      render: renderCompEvidenceClick,
      prepare: prepareCompEvidenceCheck,
      score: scoreCompEvidence,
    },
    comp_organizer: {
      title: 'Interactive Graphic Organizer',
      labels: { comp_organizer_title: 'Graphic Organizer' },
      render: renderCompOrganizer,
      prepare: prepareCompOrganizerCheck,
      score: scoreCompOrganizer,
    },
    comp_reflect: {
      title: 'Written Synthesis',
      labels: { comp_reflect_title: 'Written Synthesis' },
      render: renderCompReflect,
      prepare: prepareCompReflectCheck,
      score: scoreCompReflect,
    },
  };

  // ---------------------------------------------------------------------------
  // Zero-AI Academic Vocabulary Extractor & Tier 1 Custom Text Analyzer
  // ---------------------------------------------------------------------------
  var MINI_PREFIXES = [
    ['counter', 'against / in response'], ['contra', 'against / opposite'], ['inter', 'between / among'],
    ['intra', 'within / inside'], ['trans', 'across / through'], ['super', 'above / beyond'],
    ['multi', 'many'], ['micro', 'small'], ['macro', 'large'], ['hyper', 'over / excessive'],
    ['under', 'below / too little'], ['over', 'too much / above'], ['anti', 'against / opposite'],
    ['auto', 'self'], ['semi', 'half / partly'], ['tele', 'far / distant'], ['post', 'after'],
    ['fore', 'before / in front'], ['non', 'not'], ['pre', 'before'], ['sub', 'under / below'],
    ['dis', 'not / apart'], ['mis', 'wrongly'], ['con', 'together / with'], ['com', 'together / with'],
    ['pro', 'forward / for'], ['per', 'through'], ['eco', 'environment / habitat'],
    ['bio', 'life'], ['geo', 'earth'], ['hydro', 'water'], ['photo', 'light'], ['therm', 'heat'],
    ['un', 'not / opposite'], ['re', 'again / back'], ['de', 'down / reverse'], ['in', 'not / into'],
    ['im', 'not / into'], ['ex', 'out / away'], ['co', 'together'],
  ];
  var MINI_SUFFIXES = [
    ['ation', 'process / result of'], ['ition', 'process / state of'], ['ology', 'study of'],
    ['graphy', 'writing / mapping'], ['ability', 'quality of being able'], ['ibility', 'quality of being able'],
    ['ment', 'result / action'], ['tion', 'act / state of'], ['sion', 'act / state of'],
    ['ness', 'state / quality'], ['able', 'capable of'], ['ible', 'capable of'],
    ['less', 'without'], ['ical', 'related to'], ['ious', 'full of / having'],
    ['ous', 'full of / having'], ['ive', 'tending to'], ['ful', 'full of'],
    ['ist', 'person who practices'], ['ism', 'belief / system'], ['ize', 'make / become'],
    ['ify', 'make / cause'], ['ity', 'state / condition'], ['al', 'related to'],
  ];
  var MINI_ROOTS = {
    act: 'do / move', aud: 'hear', cap: 'take / hold', cept: 'take / hold', ced: 'go / yield',
    cess: 'go / yield', chron: 'time', cred: 'believe / trust', dict: 'say / speak',
    duc: 'lead', duct: 'lead', equ: 'equal', fac: 'make / do', fact: 'make / do',
    fer: 'carry / bring', fin: 'end / limit', flect: 'bend', form: 'shape / structure',
    fract: 'break', gen: 'produce / kind', grad: 'step', graph: 'write / record',
    gress: 'step / move', ject: 'throw', jud: 'judge', leg: 'law / read', loc: 'place',
    log: 'word / reason', man: 'hand', medi: 'middle', mem: 'remember', meter: 'measure',
    migr: 'move / travel', min: 'small', mit: 'send', miss: 'send', mot: 'move',
    nat: 'born / nature', nov: 'new', ord: 'order', path: 'feeling / disease',
    pel: 'push / drive', pend: 'hang / weigh', phon: 'sound', port: 'carry',
    pos: 'place / put', press: 'press', rupt: 'break / burst', sci: 'know',
    scope: 'look / view', scrib: 'write', script: 'write', sect: 'cut', sens: 'feel / sense',
    serv: 'keep / watch', sign: 'mark / signal', sist: 'stand', solv: 'free / loosen',
    spect: 'look / see', spir: 'breathe', struct: 'build', tain: 'hold / keep',
    tend: 'stretch', term: 'end / limit', terr: 'earth / land', tract: 'pull / draw',
    trib: 'give / share', urb: 'city', val: 'worth / strong', vent: 'come',
    ver: 'true', vers: 'turn', vert: 'turn', vid: 'see', vis: 'see', vit: 'life', voc: 'call / voice',
  };
  var STOP_WORDS = {
    about: 1, across: 1, after: 1, again: 1, against: 1, almost: 1, already: 1, although: 1,
    always: 1, another: 1, around: 1, because: 1, became: 1, become: 1, before: 1, behind: 1,
    between: 1, called: 1, cannot: 1, could: 1, during: 1, enough: 1, every: 1, first: 1,
    found: 1, getting: 1, going: 1, having: 1, however: 1, instead: 1, keeping: 1, looking: 1,
    making: 1, might: 1, never: 1, nothing: 1, often: 1, other: 1, others: 1, outside: 1,
    people: 1, really: 1, right: 1, school: 1, second: 1, several: 1, should: 1, since: 1,
    something: 1, sometimes: 1, still: 1, student: 1, students: 1, teacher: 1, their: 1,
    there: 1, these: 1, thing: 1, things: 1, think: 1, those: 1, though: 1, through: 1,
    today: 1, together: 1, toward: 1, under: 1, until: 1, using: 1, water: 1, where: 1,
    which: 1, while: 1, within: 1, without: 1, working: 1, would: 1, years: 1,
  };

  function getMorphBank(opts) {
    if (opts && opts.morphBank) return opts.morphBank;
    if (root && root.AlloMorphologyBank) return root.AlloMorphologyBank;
    if (typeof globalThis !== 'undefined' && globalThis.AlloMorphologyBank) return globalThis.AlloMorphologyBank;
    if (typeof require === 'function') {
      try { return require('./packets_morphology_bank.js'); } catch (_) {}
    }
    return null;
  }

  function peelAcademicWord(wordLower, morphBank) {
    if (!wordLower || wordLower.length < 6 || STOP_WORDS[wordLower]) return null;
    if (morphBank && typeof morphBank.getWord === 'function') {
      var exact = morphBank.getWord(wordLower);
      if (exact && Array.isArray(exact.parts) && exact.parts.length) {
        return {
          word: exact.word,
          parts: exact.parts.map(function (p) { return { text: p.text, role: p.role, meaning: p.meaning || '' }; }),
          meaning: exact.meaning || '',
          inBank: true,
          score: 100 + exact.word.length,
        };
      }
    }
    var glossary = morphBank && morphBank.MORPHEME_GLOSSARY ? morphBank.MORPHEME_GLOSSARY : null;
    var rem = wordLower;
    var parts = [];
    var pref = null;
    for (var pi = 0; pi < MINI_PREFIXES.length; pi++) {
      var pText = MINI_PREFIXES[pi][0];
      if (rem.length - pText.length >= 4 && rem.indexOf(pText) === 0) {
        var gP = glossary && Object.prototype.hasOwnProperty.call(glossary, pText) ? glossary[pText] : null;
        pref = { text: pText, role: 'prefix', meaning: (gP && gP.meaning) || MINI_PREFIXES[pi][1] };
        rem = rem.slice(pText.length);
        break;
      }
    }
    var suf = null;
    for (var si = 0; si < MINI_SUFFIXES.length; si++) {
      var sText = MINI_SUFFIXES[si][0];
      if (rem.length - sText.length >= 3 && rem.slice(-sText.length) === sText) {
        var gS = glossary && Object.prototype.hasOwnProperty.call(glossary, sText) ? glossary[sText] : null;
        suf = { text: sText, role: 'suffix', meaning: (gS && gS.meaning) || MINI_SUFFIXES[si][1] };
        rem = rem.slice(0, rem.length - sText.length);
        break;
      }
    }
    if (!pref && !suf) return null;
    var rootMean = '';
    if (glossary && Object.prototype.hasOwnProperty.call(glossary, rem) && glossary[rem].meaning) {
      rootMean = glossary[rem].meaning;
    } else if (Object.prototype.hasOwnProperty.call(MINI_ROOTS, rem)) {
      rootMean = MINI_ROOTS[rem];
    } else {
      var rKeys = Object.keys(MINI_ROOTS);
      for (var rk = 0; rk < rKeys.length; rk++) {
        if (rem.indexOf(rKeys[rk]) >= 0 && rKeys[rk].length >= 4) {
          rootMean = MINI_ROOTS[rKeys[rk]] + ' (root "' + rKeys[rk] + '")';
          break;
        }
      }
    }
    if (!rootMean && (!pref || !suf)) return null;
    if (!rootMean && pref && pref.text.length <= 2 && rem.length < 4) return null;
    if (pref) parts.push(pref);
    parts.push({ text: rem, role: 'root', meaning: rootMean || 'base word / root' });
    if (suf) parts.push(suf);
    var pieceSummary = parts.map(function (pt) {
      return pt.text + (pt.meaning ? (' (' + pt.meaning + ')') : '');
    }).join(' + ');
    return {
      word: wordLower,
      parts: parts,
      meaning: 'Word parts: ' + pieceSummary + '.',
      inBank: false,
      score: (rootMean ? 50 : 25) + (pref ? 15 : 0) + (suf ? 15 : 0) + Math.min(12, wordLower.length),
    };
  }

  function extractPassageGlossary(paragraphs, opts) {
    var morphBank = getMorphBank(opts);
    var maxWords = (opts && Number(opts.maxGlossaryWords) > 0) ? Math.min(12, Math.floor(Number(opts.maxGlossaryWords))) : 8;
    var seen = Object.create(null);
    var found = [];
    (Array.isArray(paragraphs) ? paragraphs : []).forEach(function (sents, pi) {
      (Array.isArray(sents) ? sents : [String(sents)]).forEach(function (sText) {
        var words = String(sText || '').match(/[A-Za-z]{6,24}/g) || [];
        for (var wi = 0; wi < words.length; wi++) {
          var low = words[wi].toLowerCase();
          if (seen[low]) continue;
          seen[low] = true;
          var rec = peelAcademicWord(low, morphBank);
          if (rec) {
            rec.paragraphIndex = pi;
            rec.sentence = String(sText || '').trim();
            found.push(rec);
          }
        }
      });
    });
    found.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.word.localeCompare(b.word);
    });
    return found.slice(0, maxWords).map(function (r) {
      var cg = morphBank && typeof morphBank.getCognateBridge === 'function' ? morphBank.getCognateBridge(r) : null;
      return {
        word: r.word,
        parts: r.parts.map(function (p) { return { text: p.text, role: p.role, meaning: p.meaning || '' }; }),
        meaning: r.meaning,
        cognate: cg ? { root: String(cg.root), meaning: String(cg.meaning || ''), es: String(cg.es || ''), fr: String(cg.fr || '') } : undefined,
        inBank: !!r.inBank,
        paragraphIndex: r.paragraphIndex,
        sentence: r.sentence,
      };
    });
  }

  function cloneGlossary(list) {
    if (!Array.isArray(list) || !list.length) return undefined;
    return list.map(function (v) {
      var out = {
        word: String(v.word || ''),
        parts: Array.isArray(v.parts)
          ? v.parts.map(function (p) { return { text: String(p.text || ''), role: String(p.role || 'root'), meaning: String(p.meaning || '') }; })
          : [],
        meaning: String(v.meaning || ''),
      };
      if (v.cognate && v.cognate.root) {
        out.cognate = { root: String(v.cognate.root), meaning: String(v.cognate.meaning || ''), es: String(v.cognate.es || ''), fr: String(v.cognate.fr || '') };
      }
      return out;
    });
  }

  function analyzeCustomPassage(rawText, opts) {
    var paras = splitPassage(rawText);
    var sentenceCount = 0;
    var wordCount = 0;
    var longestFact = { pi: 0, si: 0, text: '', score: -1 };
    paras.forEach(function (sents, pi) {
      sents.forEach(function (s, si) {
        sentenceCount++;
        var wc = String(s).trim().split(/\s+/).filter(Boolean).length;
        wordCount += wc;
        var hasData = /\d|%|\b(?:because|therefore|caused|increased|reduced|study|evidence|result)\b/i.test(s) ? 20 : 0;
        var sc = hasData + Math.min(35, wc);
        if (sc > longestFact.score) longestFact = { pi: pi, si: si, text: s, score: sc };
      });
    });
    var avgSentenceWords = sentenceCount ? Math.round((wordCount / sentenceCount) * 10) / 10 : 0;
    var readTimeMin = Math.max(1, Math.round(wordCount / 160));
    var glossary = extractPassageGlossary(paras, Object.assign({}, opts || {}, { maxGlossaryWords: 12 }));
    var complexWords = glossary.map(function (g) {
      return {
        word: g.word,
        partsExpr: g.parts.map(function (p) { return p.text; }).join(' + '),
        meaning: g.meaning,
        sentence: g.sentence || '',
        paragraphIndex: g.paragraphIndex || 0,
        inBank: !!g.inBank,
      };
    });
    var topWord = complexWords[0] || null;
    var rawFirst = (paras[0] && paras[0][0]) ? str(paras[0][0], 140) : 'Main claim of the passage';
    var firstParaSummary = rawFirst.length > 105 ? (rawFirst.slice(0, 105).replace(/\s+\S*$/, '') + '\u2026') : rawFirst;
    var starterTemplates = [];
    if (paras.length) {
      starterTemplates.push(
        'MC | Central Idea | Which statement best expresses the central idea of this passage? | ' + firstParaSummary + ' | A minor side detail not supported by the passage | The opposite of the author\'s main claim | An unrelated topic outside this text | 1 | Re-read Paragraph 1 and identify the main point.'
      );
      starterTemplates.push(
        'EV | Click the sentence in Paragraph ' + (longestFact.pi + 1) + ' that provides key factual evidence for the main point. | ' + (longestFact.pi + 1) + ' | ' + (longestFact.si + 1) + ' | Look closely at Paragraph ' + (longestFact.pi + 1) + ' for concrete evidence.'
      );
      if (topWord) {
        starterTemplates.push(
          'MC | Academic Vocabulary | Based on word parts (' + topWord.partsExpr + ') and context in Paragraph ' + (topWord.paragraphIndex + 1) + ', what does "' + topWord.word + '" most closely mean? | ' + str(topWord.meaning, 120) + ' | An unrelated everyday object | The exact opposite action | A random historical date | ' + (topWord.paragraphIndex + 1) + ' | Break "' + topWord.word + '" into ' + topWord.partsExpr + ' and check Paragraph ' + (topWord.paragraphIndex + 1) + '.'
        );
      }
    }
    return {
      paragraphs: paras,
      paragraphCount: paras.length,
      sentenceCount: sentenceCount,
      wordCount: wordCount,
      avgSentenceWords: avgSentenceWords,
      readTimeMin: readTimeMin,
      complexWords: complexWords,
      glossary: glossary,
      starterTemplates: starterTemplates,
    };
  }

  // ---------------------------------------------------------------------------
  // Custom Passage Parser & Lesson / HTML Builder
  // ---------------------------------------------------------------------------
  // Format for custom items textarea (one per line):
  //   MC | Skill | Prompt | Correct Choice | Wrong 1 | Wrong 2 | Wrong 3 | Para# (1-based) | Strategy cue
  //   EV | Evidence Prompt | Para# (1-based) | Sent# (1-based) | Strategy cue
  function parseCustomItems(rawLines, paragraphs) {
    var lines = String(rawLines || '').replace(/\r\n?/g, '\n').split('\n');
    var pCount = Math.max(1, paragraphs.length);
    var out = [];
    for (var i = 0; i < lines.length && out.length < 8; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var cols = line.split('|').map(function (c) { return str(c, 320); });
      var kindTag = (cols[0] || '').toUpperCase();
      if (kindTag === 'EV' || kindTag === 'EVIDENCE') {
        var promptEv = cols[1] || 'Click the sentence in the passage that best proves the point.';
        var pIdx = Math.max(0, Math.min(pCount - 1, (parseInt(cols[2], 10) || 1) - 1));
        var sCount = Math.max(1, (paragraphs[pIdx] || []).length);
        var sIdx = Math.max(0, Math.min(sCount - 1, (parseInt(cols[3], 10) || 1) - 1));
        var cueEv = cols[4] || ('Look back at Paragraph ' + (pIdx + 1) + ' for direct text evidence.');
        out.push({
          id: 'cust-ev-' + (i + 1),
          skill: 'comp_evidence',
          skillLabel: 'Text Evidence (Click a Sentence)',
          kind: 'evidence_click',
          prompt: promptEv,
          evidenceParagraph: pIdx,
          evidenceSentence: sIdx,
          strategyCue: cueEv,
          workedExplanation: 'Paragraph ' + (pIdx + 1) + ', Sentence ' + (sIdx + 1) + ' directly supports the answer.',
        });
      } else {
        var offset = kindTag === 'MC' ? 1 : 0;
        var skillLabel = cols[offset] || 'Comprehension Strategy';
        var promptMc = cols[offset + 1] || '';
        var correct = cols[offset + 2] || '';
        var w1 = cols[offset + 3] || '';
        var w2 = cols[offset + 4] || '';
        var w3 = cols[offset + 5] || '';
        if (!promptMc || !correct || !w1) continue;
        var choices = [correct, w1].concat([w2, w3].filter(Boolean));
        var pNum = Math.max(0, Math.min(pCount - 1, (parseInt(cols[offset + 6], 10) || 1) - 1));
        var cueMc = cols[offset + 7] || ('Look back at Paragraph ' + (pNum + 1) + ' to check your answer.');
        out.push({
          id: 'cust-mc-' + (i + 1),
          skill: 'comp_inference',
          skillLabel: skillLabel,
          kind: 'mc',
          prompt: promptMc,
          choices: choices,
          answerIndex: 0,
          evidenceParagraph: pNum,
          evidenceSentence: 0,
          strategyCue: cueMc,
          workedExplanation: 'Review Paragraph ' + (pNum + 1) + ': "' + ((paragraphs[pNum] && paragraphs[pNum][0]) || '') + '"',
        });
      }
    }
    return out;
  }

  function resolveSource(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var bank = getBank(opts);
    if (opts.customPassage && typeof opts.customPassage === 'object' && String(opts.customPassage.text || '').trim()) {
      var cText = String(opts.customPassage.text).slice(0, MAX_CUSTOM_CHARS).trim();
      var paras = splitPassage(cText);
      var cItems = Array.isArray(opts.customPassage.items) && opts.customPassage.items.length
        ? opts.customPassage.items
        : parseCustomItems(opts.customPassage.itemsText || '', paras);
      return {
        id: 'custom',
        title: str(opts.customPassage.title, 80) || 'Custom Reading Passage',
        genre: str(opts.customPassage.genre || 'informational', 32),
        genreLabel: str(opts.customPassage.genreLabel || 'Classroom Text', 40),
        zone: 'hs',
        text: cText,
        paragraphs: paras,
        items: cItems,
        organizer: opts.customPassage.organizer || null,
        reflectPrompt: str(opts.customPassage.reflectPrompt, 240) || 'Summarize the central claim of this passage using one piece of text evidence.',
      };
    }
    if (!bank) throw new Error('Comprehension passage bank is required.');
    var rec = opts.passageId ? bank.getPassage(opts.passageId) : bank.PASSAGES[0];
    if (!rec) rec = bank.PASSAGES[0];
    var resolved = bank.resolvePassage(rec, opts);
    if (!resolved || !resolved.paragraphs || !resolved.paragraphs.length) {
      throw new Error('Could not resolve passage text for ' + rec.id);
    }
    // Audio files are indexed against the original fragments. Only re-use a
    // recording when the entire displayed sentence matches its source text.
    if (bank.anchoredItems && resolved.text) {
      var display = splitPassage(resolved.text);
      if (display.length === resolved.paragraphs.length && display.some(function (para, i) {
        return para.length !== resolved.paragraphs[i].length;
      })) {
        var original = resolved.paragraphs;
        var audioMap = {};
        display.forEach(function (para, i) {
          para.forEach(function (sentence, j) {
            var old = original[i].indexOf(sentence);
            if (old !== -1) audioMap['s_' + i + '_' + j] = 's_' + i + '_' + old;
          });
        });
        resolved = Object.assign({}, resolved, {
          paragraphs: display, sentenceClipMap: audioMap,
          items: bank.anchoredItems(resolved.items, display).map(function (it) {
            if (it.kind === 'evidence_click') return it;
            var p = it.evidenceParagraph, s = it.evidenceSentence;
            if (!original[p] || display[p].length === original[p].length) return it;
            var cue = original[p][s];
            var at = display[p].findIndex(function (line) { return cue && line.indexOf(cue) !== -1; });
            return Object.assign({}, it, { evidenceSentence: at < 0 ? 0 : at });
          })
        });
      }
    }
    var genreNames = {
      informational: 'Informational',
      literary: 'Literary & Narrative',
      argumentative: 'Paired Arguments',
      paired_synthesis: 'Paired Texts',
    };
    return Object.assign({}, resolved, {
      genreLabel: genreNames[resolved.genre] || resolved.genre,
    });
  }

  function buildCompModelItem(src, firstItem, passageGlossary) {
    var genre = String((src && src.genre) || 'informational').toLowerCase();
    var preset = genre === 'literary'
      ? {
          microTitle: 'Micro-Example \u00b7 Literary & Narrative Reading',
          sentences: [
            'Before stepping onto the stage, Devon folded and refolded his note card until the corners softened.',
            'When the microphone hummed, he exhaled slowly, met his sister\u2019s eyes in the third row, and began without looking down.',
          ],
          modelQuestion: 'What detail shows Devon steadying himself after feeling nervous?',
          evidenceIndex: 1,
          evidenceTakeaway: 'Sentence 1 hints at nerves (folding the card), while Sentence 2 proves his shift ("exhaled slowly... began without looking down"). Watch what a character does, not just what they say.',
        }
      : genre === 'paired_synthesis'
        ? {
            microTitle: 'Micro-Example \u00b7 Paired-Text Synthesis',
            sentences: [
              'Text A shows that streetcars carry commuters quietly along main corridors without tailpipe exhaust.',
              'Text B notes that feeder bikes and local buses are still needed to carry riders across hilly side streets.',
            ],
            modelQuestion: 'Which detail from Text B explains what streetcars alone cannot solve?',
            evidenceIndex: 1,
            evidenceTakeaway: 'Compare both texts together: Text A highlights clean main-corridor capacity, while Text B proves why connecting side-street options are still required.',
          }
        : genre === 'argumentative'
          ? {
              microTitle: 'Micro-Example \u00b7 Evaluating Arguments',
              sentences: [
                'Supporters argue that later school start times improve attendance because teens naturally fall asleep later.',
                'Critics counter that shifting bus schedules could delay after-school jobs and athletic practices unless routes are redesigned.',
              ],
              modelQuestion: 'Which sentence identifies a trade-off raised by critics of later start times?',
              evidenceIndex: 1,
              evidenceTakeaway: 'Sentence 2 signals the opposing viewpoint ("Critics counter...") and names the specific trade-off (after-school jobs and practices). Track signal words like "argue" and "counter" to separate claims.',
            }
          : {
              microTitle: 'Micro-Example \u00b7 Informational Reading',
              sentences: [
                'Cool-roof paint reflects sunlight instead of trapping heat on flat apartment buildings.',
                'In a two-summer city study, blocks with painted roofs stayed up to four degrees cooler during afternoon heat waves.',
              ],
              modelQuestion: 'How does the author prove that cool-roof paint lowers summer heat?',
              evidenceIndex: 1,
              evidenceTakeaway: 'Sentence 2 gives the exact proof ("a two-summer city study" and "up to four degrees cooler"). Spot the concrete fact or number, then match your answer to the text.',
            };
    return {
      id: 'comp-model-' + (src ? src.id : 'passage'),
      word: 'comp_model',
      practice: true,
      passageTitle: (src && src.title) || 'Reading Passage',
      genreLabel: (src && src.genreLabel) || 'Guided Reading',
      firstSkillLabel: (firstItem && firstItem.skillLabel) || 'Comprehension Strategy',
      microTitle: preset.microTitle,
      sentences: preset.sentences.slice(),
      modelQuestion: preset.modelQuestion,
      evidenceIndex: preset.evidenceIndex,
      evidenceTakeaway: preset.evidenceTakeaway,
      vocabPreview: cloneGlossary(Array.isArray(passageGlossary) ? passageGlossary.slice(0, 5) : []),
    };
  }

  function sanitizeSentenceAudio(rawMap) {
    if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return null;
    var audio = {};
    var keys = {};
    var count = 0;
    Object.keys(rawMap).forEach(function (k) {
      if (!/^s_\d+_\d+$/.test(k)) return;
      var uri = rawMap[k];
      if (typeof uri === 'string' && /^data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(uri)) {
        audio[k] = uri;
        keys[k] = 1;
        count++;
      }
    });
    return count ? { audio: audio, keys: keys } : null;
  }

  function buildLesson(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var src = resolveSource(opts);
    if (!src.items || !src.items.length) throw new Error('At least one comprehension question is required.');

    var isCheck = opts.mode === 'probe' || opts.mode === 'check';
    var skillFilter = Array.isArray(opts.skills) && opts.skills.length ? opts.skills : null;
    var items = src.items.filter(function (it) {
      return !skillFilter || skillFilter.indexOf(it.skill) >= 0;
    });
    if (!items.length) items = src.items.slice();
    if (Number(opts.maxItems) > 0) items = items.slice(0, Math.floor(Number(opts.maxItems)));

    var allowRaCheck = isCheck && !!opts.allowReadAloudInCheck;
    var adaptiveStepDown = !isCheck && opts.adaptiveStepDown !== false;
    var splitIndex = Number(src.textSplitIndex) > 0 ? Math.floor(Number(src.textSplitIndex)) : 0;
    var audioBundle = sanitizeSentenceAudio(opts.sentenceAudio);
    if (audioBundle && src.sentenceClipMap) {
      var matched = {};
      Object.keys(src.sentenceClipMap).forEach(function (key) {
        matched[key] = audioBundle.audio[src.sentenceClipMap[key]];
      });
      audioBundle = sanitizeSentenceAudio(matched);
    }
    var sentenceAudioKeys = audioBundle ? audioBundle.keys : undefined;
    var passageGlossary = (!isCheck && opts.includeGlossary !== false)
      ? extractPassageGlossary(src.paragraphs, { morphBank: opts.morphBank, maxGlossaryWords: 8 })
      : [];
    var passageCognateMap = null;
    var passageCognateLang = 'es';
    if (!isCheck) {
      if (opts.cognateMap && typeof opts.cognateMap === 'object' && Object.keys(opts.cognateMap).length) {
        passageCognateMap = clonePlain(opts.cognateMap);
        passageCognateLang = String(opts.cognateLang || 'es').toLowerCase();
      } else {
        var cBridge = opts.cognateBridge || (typeof globalThis !== 'undefined' && globalThis.AlloPacketCognateBridge) || null;
        var hLangs = Array.isArray(opts.homeLanguages) ? opts.homeLanguages.map(function (c) { return String(c || '').toLowerCase().split(/[-_]/)[0]; }) : [];
        var pickedCogLang = '';
        for (var hli = 0; hli < hLangs.length; hli++) {
          if (hLangs[hli] === 'es' || hLangs[hli] === 'fr' || hLangs[hli] === 'pt') { pickedCogLang = hLangs[hli]; break; }
        }
        if (cBridge && typeof cBridge.buildPassageCognateMap === 'function' && pickedCogLang) {
          var flatText = src.paragraphs.map(function (p) { return Array.isArray(p) ? p.join(' ') : String(p || ''); }).join(' ');
          var cMap = cBridge.buildPassageCognateMap(flatText, pickedCogLang);
          if (cMap && Object.keys(cMap).length) {
            passageCognateMap = cMap;
            passageCognateLang = pickedCogLang;
          }
        }
      }
    }

    var blocks = [];
    var isSingleCustom = src.id === 'custom' && items.length <= 1;
    var wantModel = !isCheck && (
      opts.includeModel === true ||
      (opts.includeModel !== false && !isSingleCustom)
    );
    if (wantModel) {
      blocks.push({
        activity: 'comp_model',
        title: 'Strategy Mini-Lesson: Read, Spot, Prove',
        items: [buildCompModelItem(src, items[0], passageGlossary)],
      });
    }
    items.forEach(function (it, idx) {
      if (it.kind === 'evidence_click' || it.skill === 'comp_evidence') {
        var targetCoord = it.evidenceParagraph + ':' + it.evidenceSentence;
        var altCoords = Array.isArray(it.altSentences) ? it.altSentences.map(function (pair) { return pair[0] + ':' + pair[1]; }) : [];
        blocks.push({
          activity: 'comp_evidence_click',
          title: 'Text Evidence',
          items: [{
            id: (it.id || ('ev-' + (idx + 1))),
            word: 'comp_evidence',
            passageTitle: src.title,
            genreLabel: src.genreLabel,
            skill: 'comp_evidence',
            skillLabel: it.skillLabel || 'Text Evidence (Click a Sentence)',
            prompt: it.prompt,
            paragraphs: cloneParagraphs(src.paragraphs),
            paragraphSources: Array.isArray(src.paragraphSources) ? src.paragraphSources.slice() : undefined,
            textSplitIndex: splitIndex,
            titleA: src.titleA || '',
            titleB: src.titleB || '',
            evidenceParagraph: it.evidenceParagraph,
            evidenceSentence: it.evidenceSentence,
            target: targetCoord,
            evidenceAnchors: it.evidenceAnchors,
            altTargets: altCoords,
            strategyCue: it.strategyCue,
            workedExplanation: it.workedExplanation,
            allowReadAloudInCheck: allowRaCheck,
            sentenceAudioKeys: cloneAudioKeys(sentenceAudioKeys),
            cognateMap: passageCognateMap || undefined,
            cognateLang: passageCognateMap ? passageCognateLang : undefined,
            adaptiveStepDown: adaptiveStepDown,
          }],
        });
      } else {
        var ans = it.choices[it.answerIndex != null ? it.answerIndex : 0];
        var shuffled = it.balanced ? it.choices : seededShuffle(it.choices, 'comp-ch|' + src.id + '|' + (it.id || idx));
        blocks.push({
          activity: 'comp_passage_item',
          title: it.skillLabel || 'Guided Comprehension',
          items: [{
            id: (it.id || ('mc-' + (idx + 1))),
            word: it.skill || 'comp_main_idea',
            passageTitle: src.title,
            genreLabel: src.genreLabel,
            skill: it.skill || 'comp_main_idea',
            skillLabel: it.skillLabel || 'Comprehension Strategy',
            prompt: it.prompt,
            paragraphs: cloneParagraphs(src.paragraphs),
            paragraphSources: Array.isArray(src.paragraphSources) ? src.paragraphSources.slice() : undefined,
            textSplitIndex: splitIndex,
            titleA: src.titleA || '',
            titleB: src.titleB || '',
            choices: shuffled.slice(),
            target: ans,
            evidenceParagraph: it.evidenceParagraph,
            evidenceSentence: it.evidenceSentence,
            strategyCue: it.strategyCue,
            workedExplanation: it.workedExplanation,
            allowReadAloudInCheck: allowRaCheck,
            sentenceAudioKeys: cloneAudioKeys(sentenceAudioKeys),
            vocabGlossary: !isCheck ? cloneGlossary(passageGlossary) : undefined,
            cognateMap: passageCognateMap || undefined,
            cognateLang: passageCognateMap ? passageCognateLang : undefined,
            adaptiveStepDown: adaptiveStepDown,
          }],
        });
      }
    });

    var hasOrg = !!(src.organizer && Array.isArray(src.organizer.slots) && src.organizer.slots.length >= 2 && Array.isArray(src.organizer.chips) && src.organizer.chips.length >= 2);
    var wantOrganizer = hasOrg && (
      (!isCheck && opts.includeOrganizer !== false && !isSingleCustom) ||
      (isCheck && opts.includeOrganizer === true)
    );
    if (wantOrganizer) {
      var org = clonePlain(src.organizer);
      var orgTarget = org.slots.map(function (s) { return s.id + '=' + s.correctId; }).join(';');
      var shuffledChips = seededShuffle(org.chips, 'comp-org|' + src.id + '|' + org.kind);
      blocks.push({
        activity: 'comp_organizer',
        title: 'Graphic Organizer',
        items: [{
          id: 'org-' + src.id,
          word: 'comp_organizer',
          passageTitle: src.title,
          genreLabel: src.genreLabel,
          organizerKind: org.kind || 'main_idea_web',
          title: org.title || 'Graphic Organizer',
          prompt: org.prompt || 'Match each detail from the passage to its organizer slot.',
          paragraphs: cloneParagraphs(src.paragraphs),
          paragraphSources: Array.isArray(src.paragraphSources) ? src.paragraphSources.slice() : undefined,
          textSplitIndex: splitIndex,
          titleA: src.titleA || '',
          titleB: src.titleB || '',
          slots: org.slots.map(function (s) { return { id: s.id, label: s.label, correctId: s.correctId }; }),
          chips: shuffledChips.map(function (c) { return { id: c.id, text: c.text }; }),
          target: orgTarget,
          workedExplanation: org.workedExplanation || '',
          allowReadAloudInCheck: allowRaCheck,
          sentenceAudioKeys: cloneAudioKeys(sentenceAudioKeys),
          adaptiveStepDown: adaptiveStepDown,
        }],
      });
    }

    if (!isCheck && opts.includeReflect === true && src.reflectPrompt) {
      blocks.push({
        activity: 'comp_reflect',
        title: 'Written Synthesis',
        items: [{
          id: 'reflect-' + src.id,
          word: 'comp_reflect',
          passageTitle: src.title,
          paragraphs: cloneParagraphs(src.paragraphs),
          paragraphSources: Array.isArray(src.paragraphSources) ? src.paragraphSources.slice() : undefined,
          textSplitIndex: splitIndex,
          titleA: src.titleA || '',
          titleB: src.titleB || '',
          prompt: src.reflectPrompt,
          writingMode: src.writingMode || 'cer',
          sentenceAudioKeys: cloneAudioKeys(sentenceAudioKeys),
        }],
      });
    }

    var title = str(opts.title, 80) || (src.title + (isCheck ? ' Comprehension Check' : ' Guided Reading'));
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      lessonId: 'comprehension-' + slug(src.id + '-' + title, 36),
      revision: src.id === 'custom' ? 1 : 2,
      title: title,
      mode: isCheck ? 'probe' : 'practice',
      learner: str(opts.learner || opts.codeName || '', 40) || undefined,
      form: isCheck ? (str(opts.form, 40) || 'Form A') : undefined,
      measure: isCheck ? 'comprehension_items' : undefined,
      timeLimitS: isCheck && Number(opts.timeLimitMin) > 0 ? Math.round(Number(opts.timeLimitMin) * 60) : undefined,
      audio: audioBundle ? audioBundle.audio : undefined,
      blocks: blocks,
      meta: {
        kind: 'comprehension',
        version: VERSION,
        passageId: src.id,
        genre: src.genre,
        zone: src.zone,
        includeModel: wantModel,
        includeOrganizer: wantOrganizer,
        includeReflect: !isCheck && opts.includeReflect === true,
        adaptiveStepDown: adaptiveStepDown,
        customPassage: src.id === 'custom' ? { title: src.title, text: src.text, itemsText: opts.customPassage && opts.customPassage.itemsText || '' } : null,
      },
    };
    if (!lesson.learner) delete lesson.learner;
    if (!lesson.form) delete lesson.form;
    if (!lesson.measure) delete lesson.measure;
    if (!lesson.timeLimitS) delete lesson.timeLimitS;
    if (!lesson.audio) delete lesson.audio;
    if (isCheck) {
      lesson.check = {
        measure: 'comprehension_items',
        unit: 'items_correct',
        readAloudAccommodation: allowRaCheck,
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
    var readAloud = isProbe ? !!(lesson.check && lesson.check.readAloudAccommodation) : (opts.readAloud !== false);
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
      builderMeta: clonePlain(lesson.meta),
      credits: ['AlloFlow Packets Guided Comprehension Strategy Practice (Zero AI at runtime)'],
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
    if (!verify || typeof verify.readParts !== 'function') return null;
    var parts = verify.readParts(html);
    if (!parts || !parts.ok || !parts.lesson) return null;
    var lesson = parts.lesson;
    var manifest = parts.manifest || {};
    var blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
    var meta = lesson.meta || {};
    var hasComp = meta.kind === 'comprehension' || blocks.some(function (b) { return b && ACTIVITY_IDS.indexOf(b.activity) >= 0; });
    if (!hasComp) return null;
    return {
      title: str(lesson.title || manifest.title, 80),
      mode: lesson.mode === 'probe' || (manifest.packet && manifest.packet.mode === 'check') ? 'probe' : 'practice',
      passageId: str(meta.passageId || '', 60),
      includeOrganizer: meta.includeOrganizer !== false,
      includeReflect: !!meta.includeReflect,
      customPassage: meta.customPassage || null,
      form: str(lesson.form || 'Form A', 40),
    };
  }

  function buildDocxModel(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var src = resolveSource(opts);
    var title = str(opts.title, 80) || (src.title + ' \u2014 Guided Reading Worksheet');
    var splitAt = Number(src.textSplitIndex) > 0 ? Math.floor(Number(src.textSplitIndex)) : 0;
    var passageItems = src.paragraphs.map(function (sents, idx) {
      var prefix = '';
      if (splitAt > 0 && idx === 0) prefix = 'TEXT A: ' + (src.titleA || 'First Passage') + '\n';
      else if (splitAt > 0 && idx === splitAt) prefix = 'TEXT B: ' + (src.titleB || 'Second Passage') + '\n';
      return { prompt: prefix + '[P' + (idx + 1) + '] ' + sents.join(' '), answer: '' };
    });
    var qItems = src.items.map(function (it, idx) {
      var pText = (idx + 1) + '. [' + (it.skillLabel || 'Strategy') + '] ' + it.prompt;
      if (it.kind === 'mc' && Array.isArray(it.choices)) {
        var shown = it.balanced ? it.choices : seededShuffle(it.choices, 'comp-ch|' + src.id + '|' + (it.id || idx));
        pText += '\n   ' + shown.map(function (c, ci) { return String.fromCharCode(65 + ci) + ') ' + c; }).join('\n   ');
      } else {
        pText += '\n   Write the paragraph number and sentence that proves your answer: ________________________';
      }
      var ans = it.kind === 'mc'
        ? (it.choices[it.answerIndex] + ' \u2014 ' + it.workedExplanation)
        : ('Paragraph ' + (it.evidenceParagraph + 1) + ', Sentence ' + (it.evidenceSentence + 1) + ': ' + it.workedExplanation);
      return { prompt: pText, answer: ans };
    });
    var sections = [
      { heading: 'Passage: ' + src.title, directions: 'Paragraphs are numbered [P1] to [P' + src.paragraphs.length + '] for easy look-back.', items: passageItems },
      { heading: 'Comprehension Strategy Questions', directions: 'Answer each question and note the paragraph where you found evidence.', items: qItems },
    ];
    if (src.organizer && Array.isArray(src.organizer.slots) && src.organizer.slots.length) {
      var chipMap = {};
      (src.organizer.chips || []).forEach(function (c) { chipMap[c.id] = c.text; });
      sections.push({
        heading: 'Graphic Organizer: ' + (src.organizer.title || 'Text Structure Map'),
        directions: src.organizer.prompt || 'Record the matching evidence from the passage for each slot.',
        items: src.organizer.slots.map(function (s, idx) {
          return {
            prompt: (idx + 1) + '. ' + s.label + ': ________________________________________________',
            answer: chipMap[s.correctId] || '',
          };
        }),
      });
    }
    var docxGlossary = extractPassageGlossary(src.paragraphs, { morphBank: opts.morphBank, maxGlossaryWords: 6 });
    if (docxGlossary.length) {
      sections.push({
        heading: 'Academic Vocabulary & Word Parts',
        directions: 'Use word parts (prefix + root + suffix) to decode and define these key words from the passage.',
        items: docxGlossary.map(function (g, idx) {
          var cogTxt = (g.cognate && g.cognate.root)
            ? (' | Cognate Bridge (' + g.cognate.root + '): ES ' + g.cognate.es + ' / FR ' + g.cognate.fr)
            : '';
          return {
            prompt: (idx + 1) + '. ' + g.word + ' (' + g.parts.map(function (p) { return p.text; }).join(' + ') + '): ________________________________',
            answer: g.meaning + cogTxt,
          };
        }),
      });
    }
    if (opts.includeReflect !== false && src.reflectPrompt) {
      var cerItems = [
        { prompt: 'Claim: ________________________________________________________________________', answer: 'Teacher rubric: clear, accurate claim grounded in the passage.' },
        { prompt: (splitAt > 0 ? 'Text A Evidence (Paragraph # + quote): ' : 'Text Evidence (Paragraph # + quote): ') + '________________________________________', answer: 'Teacher rubric: accurate quote or specific detail cited by paragraph.' },
      ];
      if (splitAt > 0) {
        cerItems.push({ prompt: 'Text B Evidence (Paragraph # + quote): ________________________________________', answer: 'Teacher rubric: second source detail from Text B comparing or contrasting with Text A.' });
      }
      cerItems.push({ prompt: 'Reasoning (Why this evidence proves your claim): ________________________________', answer: 'Teacher rubric: clear connection linking evidence back to the claim.' });
      sections.push({
        heading: 'Written Synthesis (Claim \u2013 Evidence \u2013 Reasoning)',
        directions: src.reflectPrompt + ' Checklist: [ ] Clear claim  [ ] Direct quote with Paragraph #  ' + (splitAt > 0 ? '[ ] Evidence from BOTH Text A & Text B  ' : '') + '[ ] Reasoning explaining how the evidence proves your claim.',
        items: cerItems,
      });
    }
    var discGenre = String(src.genre || 'informational').toLowerCase();
    var discPrompts = discGenre === 'paired_synthesis'
      ? [
          '1. Where do Text A and Text B agree, and where do they emphasize different trade-offs?',
          '2. Which single sentence from either text is the strongest evidence, and why?',
          '3. How would a decision-maker combine ideas from both passages in a real community?',
        ]
      : discGenre === 'argumentative'
        ? [
            '1. Which side relies more strongly on verifiable evidence rather than predictions?',
            '2. What counterclaim or trade-off is hardest for the other side to answer?',
            '3. Which paragraph changed or sharpened your thinking the most?',
          ]
        : discGenre === 'literary'
          ? [
              '1. What specific action or detail reveals the character\'s turning point without stating it directly?',
              '2. How does the setting shape the tension or mood in this scene?',
              '3. If the scene continued for one more paragraph, what evidence predicts what would happen next?',
            ]
          : [
              '1. Which single fact or example best proves the author\'s central claim?',
              '2. What cause-and-effect chain connects the problem and solution in this passage?',
              '3. What question would you investigate next after reading this text?',
            ];
    sections.push({
      heading: 'Teacher Oral Discussion & Partner Talk Stems (WWC Extended Text Discussion)',
      directions: 'Use 5\u20138 minutes of live small-group discussion after solo practice. Partner talk stems: "In Paragraph ___, the text explains ___ which shows..." / "I want to build on your point because..."',
      items: discPrompts.map(function (dp) {
        return { prompt: dp, answer: 'Listen for students citing exact paragraph numbers and explaining how evidence supports their reasoning.' };
      }),
    });
    return {
      title: title,
      subtitle: 'Read the numbered passage carefully. Underline or cite the paragraph number that supports each answer.',
      sections: sections,
      includeKey: opts.includeKey !== false,
    };
  }

  var api = {
    version: VERSION,
    ACTIVITY_IDS: ACTIVITY_IDS,
    MAX_CUSTOM_CHARS: MAX_CUSTOM_CHARS,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    splitPassage: splitPassage,
    parseCustomItems: parseCustomItems,
    extractPassageGlossary: extractPassageGlossary,
    analyzeCustomPassage: analyzeCustomPassage,
    buildLesson: buildLesson,
    buildHtml: buildHtml,
    reopenFromHtml: reopenFromHtml,
    buildDocxModel: buildDocxModel,
    fileName: function (title, learner) { return slug(title, 44) + (learner ? '__' + slug(learner, 24) : '') + '.html'; },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketComprehension = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
