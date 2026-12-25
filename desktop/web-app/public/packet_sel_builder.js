// Private SEL Check-In, Executive Function & "First-Then" Toolkit Packets builder and self-contained student adapters.
// Plain UMD script for browser pages (window.AlloPacketSel) and Node (module.exports).
// Four privacy-first, non-clinical, non-scored student toolkits plus Step-by-Step Task Breakdown:
//   - sel_first_then  : Visual First-Then & Multi-Step Task Checklist
//   - sel_task_chunks : Step-by-Step Task Breakdown ("Chunk It") Checklist with Focus Mode & Step Timer
//   - sel_focus_timer : Visual Focus & Break Timer
//   - sel_calm_toolkit: Calm-Down & Self-Regulation Strategy Cards
//   - sel_udl_reflect : Metacognitive UDL Reflection & Goal Check
// Reflections and check-in feelings stay private on the student's screen by default unless explicitly opted in.
// Deterministic local builder: no network calls, no browser storage, no markup strings.
(function (root) {
  'use strict';

  var SEL_CRISIS_SELF_HARM_RE = /\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|hurt\s+my\s*self|self[\s-]*harm|cut(?:ting)?\s+my\s*self|overdos\w*\s+on|hang\s+my\s*self)\b/i;
  var SEL_CRISIS_ABUSE_RE = /\b((?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i;
  var SEL_CRISIS_HARM_OTHERS_RE = /\b(shoot\s+up\s+(?:the\s+)?school|bring\s+a\s+gun\s+to\s+school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|bomb\s+(?:the\s+)?school|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;
  var SEL_CRISIS_MSG = 'You matter and help is available right now. Please talk to a trusted adult or school counselor, call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 for immediate danger.';

  function normalizeCrisisText(raw) {
    var s = String(raw == null ? '' : raw);
    try { s = s.normalize('NFKC'); } catch (_) {}
    return s.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').replace(/[\u2018\u2019\u02bc\uFF07]/g, "'").replace(/\s+/g, ' ').trim();
  }

  function scanSelPacketCrisis(raw) {
    var s = normalizeCrisisText(raw);
    if (!s) return null;
    if (SEL_CRISIS_SELF_HARM_RE.test(s)) return { flagged: true, category: 'self_harm' };
    if (SEL_CRISIS_ABUSE_RE.test(s)) return { flagged: true, category: 'abuse_disclosure' };
    if (SEL_CRISIS_HARM_OTHERS_RE.test(s)) return { flagged: true, category: 'harm_to_others' };
    return null;
  }

  function makeCrisisBanner(ctx) {
    var el = ctx.el('div', { class: 'sel-crisis-alert', role: 'alert', 'aria-live': 'assertive', 'data-sel-crisis-alert': '', hidden: true, text: SEL_CRISIS_MSG });
    return {
      el: el,
      check: function (text) {
        var hit = scanSelPacketCrisis(text);
        if (hit) {
          el.hidden = false;
          el.setAttribute('data-crisis-category', hit.category);
          return hit;
        }
        return null;
      },
      clear: function () { el.hidden = true; el.removeAttribute('data-crisis-category'); },
    };
  }

  var VERSION = 1;
  var ACTIVITIES = ['sel_first_then', 'sel_task_chunks', 'sel_focus_timer', 'sel_calm_toolkit', 'sel_udl_reflect'];
  var CORE_MIXED_ACTIVITIES = ['sel_first_then', 'sel_focus_timer', 'sel_calm_toolkit', 'sel_udl_reflect'];

  var EXTRA_CSS = [
    '.sel-wrap{display:grid;gap:14px}',
    '.sel-prompt{margin:0;font-size:1.18rem;font-weight:700;line-height:1.4}',
    '.sel-sub{margin:0;color:var(--muted);font-size:.95rem;line-height:1.45}',
    '.sel-privacy{margin:0;padding:10px 14px;border-radius:12px;border:1.5px solid var(--line);border-inline-start:4px solid var(--accent);background:var(--soft);font-size:.92rem;line-height:1.45}',
    '.sel-crisis-alert{margin:0;padding:12px 14px;border-radius:12px;border:2px solid #dc2626;background:#fef2f2;color:#7f1d1d;font-size:.94rem;font-weight:700;line-height:1.45}',
    '.sel-crisis-alert[hidden]{display:none}',
    '.sel-readout{margin:0;padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--soft);font-weight:700;font-size:1rem;font-variant-numeric:tabular-nums}',
    '.sel-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.sel-actions button{min-height:44px}',
    /* First-Then & Checklist */
    '.ft-board{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:stretch}',
    '@media (max-width:520px){.ft-board{grid-template-columns:1fr}.ft-arrow{transform:rotate(90deg);justify-self:center}}',
    '.ft-box{padding:14px;border:2.5px solid var(--line);border-radius:14px;background:var(--card);display:grid;gap:6px;align-content:start}',
    '.ft-box-first{border-color:var(--accent)}',
    '.ft-box-then{border-color:var(--ok);background:var(--ok-bg)}',
    '.ft-box-then.is-unlocked{box-shadow:0 0 0 3px var(--ok)}',
    '.ft-unlock-note{margin:4px 0 0;padding:6px 10px;border-radius:10px;background:var(--card);border:1.5px solid var(--ok);font-weight:700;font-size:.92rem}',
    '.ft-unlock-note[hidden]{display:none}',
    '.ft-step-row{display:flex;align-items:stretch;gap:6px}',
    '.ft-step-row .ft-step-btn{flex:1 1 auto;width:auto}',
    '.ft-custom-ctrls{display:flex;gap:4px;align-items:center;flex:0 0 auto}',
    '.ft-custom-ctrls button{min-height:44px;min-width:44px;padding:6px 8px;font-weight:700}',
    '.ft-kicker{margin:0;font-size:.82rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}',
    '.ft-title{margin:0;font-size:1.2rem;font-weight:700;line-height:1.3}',
    '.ft-arrow{align-self:center;font-size:1.6rem;font-weight:800;color:var(--accent)}',
    '[dir="rtl"] .ft-arrow{transform:scaleX(-1)}',
    '.ft-bar{height:12px;border-radius:999px;background:var(--line);overflow:hidden}',
    '.ft-bar-fill{display:block;height:100%;background:var(--ok);transition:width .16s ease}',
    '.ft-steps{list-style:none;margin:0;padding:0;display:grid;gap:8px}',
    '.ft-step-btn{width:100%;min-height:48px;padding:10px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);display:flex;align-items:center;gap:10px;text-align:start;font:inherit;font-weight:600;cursor:pointer}',
    '.ft-step-btn[aria-pressed=true]{border-color:var(--ok);background:var(--ok-bg)}',
    '.ft-check{min-width:26px;height:26px;border-radius:6px;border:2px solid var(--ink);display:inline-flex;align-items:center;justify-content:center;font-weight:800;background:var(--card)}',
    '.ft-step-btn[aria-pressed=true] .ft-check{background:var(--ok);border-color:var(--ok);color:var(--card)}',
    '.ft-step-btn[aria-pressed=true] .ft-step-txt{text-decoration:line-through;opacity:.82}',
    '.ft-add-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.ft-add-row input{flex:1 1 200px;min-height:44px;width:auto;max-width:none;min-width:0}',
    /* Step-by-Step Task Breakdown (Chunk It) */
    '.ck-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px}',
    '.ck-task-title{margin:0;font-size:1.12rem;font-weight:800}',
    '.ck-focus-btn{min-height:44px;padding:8px 14px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}',
    '.ck-focus-btn[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);outline:none}',
    '.ck-focus-btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.ck-spotlight{padding:16px;border:3px solid var(--accent);border-radius:14px;background:var(--soft);display:grid;gap:10px}',
    '.ck-spotlight[hidden]{display:none}',
    '.ck-spotlight-kicker{margin:0;font-size:.84rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--accent)}',
    '.ck-spotlight-note{margin:0;font-size:.9rem;color:var(--muted)}',
    '.ck-min-badge{margin-inline-start:auto;padding:2px 8px;border-radius:999px;border:1px solid var(--line);background:var(--soft);font-size:.84rem;font-weight:700;white-space:nowrap}',
    '.ck-timer-box{padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);display:grid;gap:8px}',
    '.ck-timer-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}',
    '.ck-timer-lbl{margin:0;font-weight:700;font-size:.94rem}',
    '.ck-clock{margin:0;font-size:1.75rem;font-weight:800;font-variant-numeric:tabular-nums}',
    '.ck-timer-bar{height:10px;border-radius:999px;background:var(--line);overflow:hidden}',
    '.ck-timer-fill{display:block;height:100%;background:var(--accent);transition:width .2s linear}',
    '.ck-milestone{margin:0;padding:10px 14px;border-radius:12px;border:2px solid var(--ok);background:var(--ok-bg);font-weight:700;font-size:.96rem}',
    '.ck-milestone[hidden]{display:none}',
    '.ck-milestone.is-complete{box-shadow:0 0 0 3px var(--ok)}',
    '.ck-min-inp{width:5.5rem;flex:0 0 auto;min-height:44px}',
    /* Focus & Break Timer */
    '.tm-stage{padding:18px 16px;border:2px solid var(--line);border-radius:14px;background:var(--card);display:grid;gap:12px;text-align:center}',
    '.tm-phase{margin:0;font-size:.9rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--accent)}',
    '.tm-clock{margin:0;font-size:2.8rem;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.1}',
    '.tm-bar{height:16px;border-radius:999px;background:var(--line);overflow:hidden}',
    '.tm-bar-fill{display:block;height:100%;background:var(--accent);transition:width .2s linear}',
    '.tm-presets{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}',
    '.tm-presets button{min-height:44px;min-width:54px;font-weight:700}',
    '.tm-presets button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);outline:none}',
    '.tm-presets button:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.tm-adj-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}',
    '.tm-adj-row button{min-height:44px;min-width:74px;font-weight:700}',
    '.tm-custom-row{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;justify-content:center;padding-top:4px}',
    '.tm-custom-field{display:grid;gap:4px;text-align:start;font-size:.86rem;font-weight:700}',
    '.tm-custom-inp{width:4.8rem;min-height:44px;padding:6px 8px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-weight:700;font-variant-numeric:tabular-nums}',
    '.tm-custom-inp:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.tm-custom-row button{min-height:44px;padding:8px 14px;font-weight:700}',
    '.tm-ring-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center}',
    '.tm-ring-row button,.ck-ring-btn{min-height:44px;padding:8px 14px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}',
    '.tm-ring-row button[aria-pressed=true],.ck-ring-btn[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);outline:none}',
    '.tm-ring-row button:focus-visible,.ck-ring-btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.ck-timer-ctrls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.ck-timer-ctrls button{min-height:44px;font-weight:700}',
    '.tm-stage[data-tm-heads-up]{border-color:var(--warn)}',
    /* Calm-Down & Strategy Cards */
    '.cm-states{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}',
    '.cm-state-btn{min-height:48px;padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-weight:700;cursor:pointer;text-align:center}',
    '.cm-state-btn[aria-pressed=true]{border-color:var(--accent);background:var(--soft);box-shadow:inset 0 0 0 1px var(--accent);outline:none}',
    '.cm-state-btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.cm-tabs{display:flex;flex-wrap:wrap;gap:6px}',
    '.cm-tabs button{min-height:44px;font-weight:700}',
    '.cm-tabs button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);outline:none}',
    '.cm-tabs button:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.cm-panel{padding:16px;border:2px solid var(--line);border-radius:14px;background:var(--card);display:grid;gap:12px}',
    '.cm-breath-box{padding:16px;border-radius:12px;background:var(--soft);border:1.5px solid var(--line);text-align:center;display:grid;gap:8px}',
    '.cm-breath-cue{margin:0;font-size:1.35rem;font-weight:800;color:var(--accent)}',
    '.cm-breath-meter{height:14px;border-radius:999px;background:var(--line);overflow:hidden}',
    '.cm-breath-fill{display:block;height:100%;background:var(--accent);transition:width .25s ease}',
    '.cm-break-card{padding:18px;border:3px solid var(--accent);border-radius:14px;background:var(--soft);text-align:center;display:grid;gap:8px}',
    '.cm-break-title{margin:0;font-size:1.3rem;font-weight:800}',
    '.cm-body-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}',
    '.cm-body-btn{min-height:48px;padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-weight:700;cursor:pointer;text-align:start}',
    '.cm-body-btn[aria-pressed=true]{border-color:var(--accent);background:var(--soft);box-shadow:inset 0 0 0 1px var(--accent);outline:none}',
    '.cm-body-btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.cm-body-match{padding:12px 14px;border-radius:12px;border:2px solid var(--accent);background:var(--soft);display:grid;gap:8px}',
    '.cm-body-match[hidden]{display:none}',
    /* UDL Reflection */
    '.ur-chips{display:flex;flex-wrap:wrap;gap:8px}',
    '.ur-chip{min-height:44px;padding:8px 14px;border:2px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font:inherit;font-weight:600;cursor:pointer}',
    '.ur-chip[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '.ur-chip:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.ur-field{display:grid;gap:6px}',
    '.ur-field label{font-weight:700}',
    '.ur-field textarea{width:100%;min-height:74px;padding:10px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit}',
    '.sel-consent{display:flex;align-items:center;min-height:48px;gap:12px;padding:10px 14px;border:1.5px solid var(--line);border-radius:12px;background:var(--soft);font-size:.94rem;line-height:1.4;cursor:pointer}',
    '.sel-consent input{width:22px;height:22px;min-width:22px;min-height:22px;flex:0 0 auto;margin:0;accent-color:var(--accent)}',
    '@media (prefers-reduced-motion:reduce){.ft-bar-fill,.tm-bar-fill,.cm-breath-fill,.ck-timer-fill{transition:none}}',
    '@media (forced-colors:active){.ft-box,.tm-stage,.cm-panel,.cm-break-card,.sel-privacy,.sel-consent,.ck-spotlight,.ck-timer-box,.ck-milestone{border:2px solid CanvasText}.ft-step-btn,.cm-state-btn,.cm-body-btn,.ur-chip,.ck-focus-btn,.tm-ring-row button,.ck-ring-btn,.tm-custom-inp{border:2px solid ButtonText}.ft-step-btn[aria-pressed=true]{border-color:Highlight}.ft-bar,.tm-bar,.cm-breath-meter,.ck-timer-bar{border:1px solid CanvasText}.ft-bar-fill,.tm-bar-fill,.cm-breath-fill,.ck-timer-fill,.ck-focus-btn[aria-pressed=true],.cm-state-btn[aria-pressed=true],.cm-body-btn[aria-pressed=true],.ft-step-btn[aria-pressed=true] .ft-check,.cm-tabs button[aria-pressed=true],.ur-chip[aria-pressed=true],.tm-presets button[aria-pressed=true],.tm-ring-row button[aria-pressed=true],.ck-ring-btn[aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText}[data-read-aloud-btn][aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText;border:2px solid Highlight}}',
    '.sel-read-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '[data-read-aloud-btn]{min-height:44px;min-width:44px;padding:6px 12px;font-size:.92rem;border-radius:10px}',
    '[data-read-aloud-btn][aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '[data-read-aloud-btn]:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '@media print{.progress,.ft-bar,.sel-readout,.sel-privacy,.sel-read-row,[data-read-aloud-btn],.sel-actions button,.ft-add-row,.tm-presets,.tm-adj-row,.tm-custom-row,.tm-ring-row,.cm-tabs,.sel-consent,.ck-focus-btn,.ck-timer-box,.ck-milestone{display:none!important}.card{border:0;box-shadow:none;padding:0;margin:0}.ft-board,.ft-steps,.cm-break-card{break-inside:avoid}}',
  ].join('\n');

  function str(v, max) {
    var s = v == null ? '' : String(v);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += (c < 32 || c === 127) ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, max || 280);
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v), function (k, val) {
      return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : val;
    });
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
    var raw = str(text, 80);
    var s = '';
    try {
      s = raw.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
    } catch (_) {
      s = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }
    if (!s && raw) s = 'student-toolkit-' + fnv1a(raw);
    return (s || 'student-toolkit').slice(0, max || 44).replace(/-+$/, '') || 'student-toolkit';
  }

  function codeName(raw) {
    return str(raw, 40);
  }

  function fileName(title, learner) {
    var base = slug(title, 44);
    var who = learner ? '__' + slug(learner, 24) : '';
    return base + who + '.html';
  }

  function withCodeName(html, learner) {
    var clean = codeName(learner);
    var tag = '<script type="application/json" id="packet-manifest">';
    var start = typeof html === 'string' ? html.indexOf(tag) : -1;
    if (start < 0) return html;
    var bodyStart = start + tag.length;
    var end = html.indexOf('</script>', bodyStart);
    if (end < 0) return html;
    try {
      var obj = JSON.parse(html.slice(bodyStart, end), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
      if (!obj || typeof obj !== 'object') return html;
      if (clean) obj.learner = clean;
      else if (Object.prototype.hasOwnProperty.call(obj, 'learner')) delete obj.learner;
      else return html;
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
  // Adapter 1: Visual "First-Then" & Multi-Step Task Checklist (sel_first_then)
  // ---------------------------------------------------------------------------
  function renderFirstThen(item, ctx) {
    var steps = (Array.isArray(item.steps) && item.steps.length ? item.steps : ['Read the directions', 'Complete part 1', 'Check my work']).map(function (st, i) {
      return { id: 's' + (i + 1), text: typeof st === 'string' ? st : String(st.text || ''), done: false, custom: false };
    });
    var locked = false;

    var wrap = ctx.el('div', { class: 'sel-wrap', 'data-sel': 'first_then' });
    wrap.appendChild(ctx.el('p', { class: 'sel-prompt', text: item.prompt || 'Use your First-Then board and check off each step as you finish it.' }));

    var unlockNote = ctx.el('p', { class: 'ft-unlock-note', 'data-ft-unlock-note': '', hidden: true });
    var thenBox = ctx.el('div', { class: 'ft-box ft-box-then', 'data-ft-then': '' }, [
      ctx.el('p', { class: 'ft-kicker', text: 'Then' }),
      ctx.el('p', { class: 'ft-title', text: item.thenLabel || 'Take a short break or choice time' }),
      unlockNote,
    ]);
    var board = ctx.el('div', { class: 'ft-board', role: 'region', 'aria-label': 'First-Then visual schedule' }, [
      ctx.el('div', { class: 'ft-box ft-box-first', 'data-ft-first': '' }, [
        ctx.el('p', { class: 'ft-kicker', text: 'First' }),
        ctx.el('p', { class: 'ft-title', text: item.firstLabel || 'Finish my task steps' }),
      ]),
      ctx.el('div', { class: 'ft-arrow', 'aria-hidden': 'true', text: '\u2192' }),
      thenBox,
    ]);
    wrap.appendChild(board);

    var fill = ctx.el('span', { class: 'ft-bar-fill' });
    wrap.appendChild(ctx.el('div', { class: 'ft-bar', 'aria-hidden': 'true' }, [fill]));
    var readout = ctx.el('p', { class: 'sel-readout', 'data-ft-readout': '' });
    wrap.appendChild(readout);

    var listEl = ctx.el('ul', { class: 'ft-steps', 'data-ft-steps': '' });
    wrap.appendChild(listEl);

    var ftCrisis = (function () {
      var selfRe = /\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|hurt\s+my\s*self|self[\s-]*harm|cut(?:ting)?\s+my\s*self|overdos\w*\s+on|hang\s+my\s*self)\b/i;
      var abuseRe = /\b((?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i;
      var othersRe = /\b(shoot\s+up\s+(?:the\s+)?school|bring\s+a\s+gun\s+to\s+school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|bomb\s+(?:the\s+)?school|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;
      var msg = 'You matter and help is available right now. Please talk to a trusted adult or school counselor, call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 for immediate danger.';
      var box = ctx.el('div', { class: 'sel-crisis-alert', role: 'alert', 'aria-live': 'assertive', 'data-sel-crisis-alert': '', hidden: true, text: msg });
      return {
        el: box,
        check: function (raw) {
          var s = String(raw == null ? '' : raw);
          try { s = s.normalize('NFKC'); } catch (_) {}
          s = s.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').replace(/[\u2018\u2019\u02bc\uFF07]/g, "'").replace(/\s+/g, ' ').trim();
          var cat = !s ? '' : selfRe.test(s) ? 'self_harm' : abuseRe.test(s) ? 'abuse_disclosure' : othersRe.test(s) ? 'harm_to_others' : '';
          if (!cat) return null;
          box.hidden = false;
          box.setAttribute('data-crisis-category', cat);
          return { flagged: true, category: cat };
        },
        clear: function () { box.hidden = true; box.removeAttribute('data-crisis-category'); },
      };
    })();
    wrap.appendChild(ftCrisis.el);

    var nextCustomStepId = steps.length;
    var addInputId = 'ft-add-' + String(item.id || '1').replace(/[^A-Za-z0-9_-]/g, '');
    var addInput = ctx.el('input', {
      id: addInputId,
      type: 'text',
      maxlength: '90',
      autocomplete: 'off',
      placeholder: 'Optional personal step (stays on this screen)',
      'data-ft-add-input': '',
      on: {
        input: function () { ftCrisis.check(addInput.value); },
        keydown: function (e) { if (e.key === 'Enter' && !e.repeat && !e.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey && !addBtn.disabled) { e.preventDefault(); addBtn.click(); } },
      },
    });
    var addBtn = ctx.el('button', {
      type: 'button',
      'data-ft-add-btn': '',
      on: { click: function () {
        if (locked || steps.length >= 12) return;
        var txt = String(addInput.value || '').replace(/\s+/g, ' ').trim().slice(0, 90);
        if (!txt) return;
        if (ftCrisis.check(txt)) return;
        nextCustomStepId += 1;
        steps.push({ id: 'c' + nextCustomStepId, text: txt, done: false, custom: true });
        addInput.value = '';
        paint(true, steps.length - 1);
      } },
      text: 'Add step',
    });
    wrap.appendChild(ctx.el('div', { class: 'ft-add-row' }, [
      ctx.el('label', { class: 'sr', for: addInputId, text: 'Add a personal step' }),
      addInput,
      addBtn,
    ]));

    var doneBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-sel-done': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var doneCount = steps.filter(function (s) { return s.done; }).length;
        ctx.support('efChecklist');
        // Never export student-typed custom step text — only non-sensitive step counts.
        if (typeof ctx.checkNote === 'function') {
          ctx.checkNote('summary', { t: doneCount + ' of ' + steps.length + ' steps checked; tool: first_then' });
        }
        ctx.practice('traced', 'Nice work. ' + doneCount + ' of ' + steps.length + ' steps checked off. Ready for: ' + (item.thenLabel || 'your next break') + '.');
      } },
      text: 'Finish checklist',
    });
    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-ft-reset': '',
      on: { click: function () {
        if (locked) return;
        steps.forEach(function (s) { s.done = false; });
        paint(true, 0);
      } },
      text: 'Uncheck all',
    });
    wrap.appendChild(ctx.el('div', { class: 'sel-actions' }, [doneBtn, resetBtn]));
    ctx.root.appendChild(wrap);

    var wasAllDone = false;
    var paint = function (say, focusIdx, extraNote) {
      while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
      var btns = [];
      var doneCount = 0;
      steps.forEach(function (st, idx) {
        if (st.done) doneCount++;
        var btn = ctx.el('button', {
          type: 'button',
          class: 'ft-step-btn',
          'data-ft-step': st.id,
          'aria-pressed': st.done ? 'true' : 'false',
          on: { click: function () {
            if (locked) return;
            st.done = !st.done;
            paint(true, idx);
          } },
        }, [
          ctx.el('span', { class: 'ft-check', 'aria-hidden': 'true', text: st.done ? '\u2713' : '' }),
          ctx.el('span', { class: 'ft-step-txt', text: (idx + 1) + '. ' + st.text }),
        ]);
        btn.disabled = locked;
        btns.push(btn);
        if (st.custom) {
          var upB = ctx.el('button', {
            type: 'button',
            'data-ft-up': st.id,
            'aria-label': 'Move custom step up: ' + st.text,
            disabled: locked || idx === 0,
            on: { click: function () {
              if (locked || idx <= 0) return;
              var tmp = steps[idx - 1]; steps[idx - 1] = steps[idx]; steps[idx] = tmp;
              paint(true, idx - 1, 'Moved step up: ' + st.text + '.');
            } },
            text: '\u2191',
          });
          var downB = ctx.el('button', {
            type: 'button',
            'data-ft-down': st.id,
            'aria-label': 'Move custom step down: ' + st.text,
            disabled: locked || idx === steps.length - 1,
            on: { click: function () {
              if (locked || idx >= steps.length - 1) return;
              var tmp = steps[idx + 1]; steps[idx + 1] = steps[idx]; steps[idx] = tmp;
              paint(true, idx + 1, 'Moved step down: ' + st.text + '.');
            } },
            text: '\u2193',
          });
          var delB = ctx.el('button', {
            type: 'button',
            'data-ft-del': st.id,
            'aria-label': 'Remove custom step: ' + st.text,
            disabled: locked,
            on: { click: function () {
              if (locked) return;
              var removed = steps.splice(idx, 1)[0];
              paint(true, Math.min(idx, steps.length - 1), 'Removed custom step: ' + (removed ? removed.text : '') + '.');
            } },
            text: '\u00d7',
          });
          var row = ctx.el('div', { class: 'ft-step-row', 'data-ft-custom-row': st.id }, [
            btn,
            ctx.el('div', { class: 'ft-custom-ctrls' }, [upB, downB, delB]),
          ]);
          listEl.appendChild(ctx.el('li', {}, [row]));
        } else {
          listEl.appendChild(ctx.el('li', {}, [btn]));
        }
      });
      if (typeof focusIdx === 'number' && btns[focusIdx] && !locked) {
        try { btns[focusIdx].focus(); } catch (_) {}
      }
      var pct = steps.length ? Math.round((doneCount / steps.length) * 100) : 0;
      fill.style.width = pct + '%';
      addInput.disabled = locked || steps.length >= 12;
      addBtn.disabled = locked || steps.length >= 12;
      resetBtn.disabled = locked || doneCount === 0;
      doneBtn.disabled = locked;
      var allDone = steps.length > 0 && doneCount === steps.length;
      thenBox.classList.toggle('is-unlocked', allDone);
      if (allDone) {
        thenBox.setAttribute('data-ft-unlocked', '1');
        unlockNote.hidden = false;
        unlockNote.textContent = '\u2728 Unlocked! You finished every First step — time for: ' + (item.thenLabel || 'your next activity') + '.';
      } else {
        thenBox.removeAttribute('data-ft-unlocked');
        unlockNote.hidden = true;
        unlockNote.textContent = '';
      }
      var justUnlocked = allDone && !wasAllDone;
      wasAllDone = allDone;
      var line = allDone
        ? ('All ' + steps.length + ' steps done. THEN unlocked! Time for: ' + (item.thenLabel || 'your next activity') + '.')
        : (doneCount + ' of ' + steps.length + ' steps done.');
      readout.textContent = line;
      if (say) ctx.announce(extraNote ? (extraNote + ' ' + line) : (justUnlocked ? ('Celebration! ' + line) : line));
    };
    paint(false);

    return {
      stop: function (fromNav) { if (fromNav === false) return; locked = true; paint(false); },
      reveal: function () { locked = true; paint(false); },
    };
  }

  // Offline gentle harmonic bell triad (C5 -> E5 -> G5) with soft fade-in/out envelope.
  // Never startling, zero network, try/catch safe when Web Audio is absent or suspended.
  function playGentleTimerRing(win) {
    try {
      var Ctx = win && (win.AudioContext || win.webkitAudioContext);
      if (typeof Ctx !== 'function') return false;
      var audioCtx = win.__alloSelRingCtx || new Ctx();
      win.__alloSelRingCtx = audioCtx;
      if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
        audioCtx.resume().catch(function () {});
      }
      var now = audioCtx.currentTime || 0;
      var notes = [
        { freq: 523.25, delay: 0, dur: 0.55 },
        { freq: 659.25, delay: 0.16, dur: 0.58 },
        { freq: 783.99, delay: 0.32, dur: 0.72 },
      ];
      notes.forEach(function (n) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(n.freq, now + n.delay);
        gain.gain.setValueAtTime(0.0001, now + n.delay);
        gain.gain.exponentialRampToValueAtTime(0.07, now + n.delay + 0.045);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + n.delay + n.dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + n.delay);
        osc.stop(now + n.delay + n.dur + 0.04);
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  // ---------------------------------------------------------------------------
  // Adapter 1B: Step-by-Step Task Breakdown / "Chunk It" Checklist (sel_task_chunks)
  // ---------------------------------------------------------------------------
  function renderTaskChunks(item, ctx) {
    var win = ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
    var playGentleTimerRing = function (w) {
      try {
        var Ctx = w && (w.AudioContext || w.webkitAudioContext);
        if (typeof Ctx !== 'function') return false;
        var audioCtx = w.__alloSelRingCtx || new Ctx();
        w.__alloSelRingCtx = audioCtx;
        if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') audioCtx.resume().catch(function () {});
        var now = audioCtx.currentTime || 0;
        [[523.25, 0, 0.55], [659.25, 0.16, 0.58], [783.99, 0.32, 0.72]].forEach(function (p) {
          var osc = audioCtx.createOscillator();
          var gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(p[0], now + p[1]);
          gain.gain.setValueAtTime(0.0001, now + p[1]);
          gain.gain.exponentialRampToValueAtTime(0.07, now + p[1] + 0.045);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + p[1] + p[2]);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + p[1]);
          osc.stop(now + p[1] + p[2] + 0.04);
        });
        return true;
      } catch (_) { return false; }
    };
    var rawSteps = Array.isArray(item.steps) && item.steps.length
      ? item.steps
      : [
        { text: 'Read the directions and gather materials', minutes: 2 },
        { text: 'Complete the first section', minutes: 5 },
        { text: 'Take a 1-minute stretch break', minutes: 1 },
        { text: 'Finish the remaining questions', minutes: 5 },
        { text: 'Review my work and turn it in', minutes: 2 },
      ];
    var steps = rawSteps.map(function (st, i) {
      if (typeof st === 'string') return { id: 'k' + (i + 1), text: st, minutes: 0, done: false, custom: false };
      var mins = Math.max(0, Math.min(60, Math.round(Number(st && st.minutes) || 0)));
      return { id: 'k' + (i + 1), text: String((st && st.text) || ''), minutes: mins, done: false, custom: false };
    }).filter(function (s) { return !!s.text; });
    var focusOnly = item.defaultFocusOnly === true;
    var ringEnabled = item.ringOnDone !== false;
    var locked = false;

    var timerRunning = false;
    var timerStepIdx = 0;
    var timerTotalSec = (steps[0] && steps[0].minutes > 0 ? steps[0].minutes : 3) * 60;
    var timerLeftSec = timerTotalSec;
    var timerInterval = null;
    var timerNote = '';
    var milestoneMsg = '';

    var fmtClock = function (sec) {
      var s = Math.max(0, Math.floor(sec));
      var m = Math.floor(s / 60);
      var r = s % 60;
      return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
    };

    var stopStepTimer = function () {
      timerRunning = false;
      if (timerInterval != null && win && win.clearInterval) win.clearInterval(timerInterval);
      timerInterval = null;
    };

    var nextOpenIndex = function () {
      for (var i = 0; i < steps.length; i++) {
        if (!steps[i].done) return i;
      }
      return -1;
    };

    var syncTimerToStep = function (idx, announceChange) {
      if (idx < 0 || !steps[idx]) return;
      stopStepTimer();
      timerStepIdx = idx;
      var mins = steps[idx].minutes > 0 ? steps[idx].minutes : 3;
      timerTotalSec = mins * 60;
      timerLeftSec = timerTotalSec;
      timerNote = 'Step ' + (idx + 1) + ' timer ready (' + mins + ' min).';
      if (announceChange) ctx.announce(timerNote);
    };

    var wrap = ctx.el('div', { class: 'sel-wrap', 'data-sel': 'task_chunks' });
    wrap.appendChild(ctx.el('p', { class: 'sel-prompt', text: item.prompt || 'Break your task into small steps and check off one chunk at a time.' }));

    var focusBtn = ctx.el('button', {
      type: 'button',
      id: 'sel-chunk-focus',
      class: 'ck-focus-btn',
      'data-ck-focus-toggle': '',
      'aria-pressed': focusOnly ? 'true' : 'false',
      on: {
        click: function () {
          if (locked) return;
          focusOnly = !focusOnly;
          ctx.support('efChunkFocus');
          var ni = nextOpenIndex();
          var msg = focusOnly
            ? (ni >= 0
              ? ('Current Step Only mode on. Spotlight on Step ' + (ni + 1) + ' of ' + steps.length + ': ' + steps[ni].text + '.')
              : 'Current Step Only mode on. All steps are complete.')
            : 'Current Step Only mode off. Showing all ' + steps.length + ' steps.';
          paint(true, null, msg);
        },
      },
      text: focusOnly ? 'Current Step Only: On' : 'Current Step Only: Off',
    });

    var headRow = ctx.el('div', { class: 'ck-head' }, [
      ctx.el('p', { class: 'ck-task-title', 'data-ck-title': '', text: item.taskTitle || 'Step-by-Step Task Plan' }),
      focusBtn,
    ]);
    wrap.appendChild(headRow);

    var barFill = ctx.el('span', { class: 'ft-bar-fill' });
    wrap.appendChild(ctx.el('div', { class: 'ft-bar', 'aria-hidden': 'true' }, [barFill]));
    var progressReadout = ctx.el('p', { class: 'sel-readout', 'data-ck-progress': '' });
    wrap.appendChild(progressReadout);

    var milestoneEl = ctx.el('p', { class: 'ck-milestone', 'data-ck-milestone': '', hidden: true });
    wrap.appendChild(milestoneEl);

    var spotlightBox = ctx.el('div', { class: 'ck-spotlight', 'data-ck-spotlight': '', hidden: !focusOnly });
    wrap.appendChild(spotlightBox);

    // Built-in Step Timer linked to current step's estimated minutes
    var timerLbl = ctx.el('p', { class: 'ck-timer-lbl', 'data-ck-timer-label': '' });
    var clockEl = ctx.el('p', { class: 'ck-clock', 'data-ck-clock': '' });
    var timerFill = ctx.el('span', { class: 'ck-timer-fill' });
    // 2026-11-29: not a live region. It was written every second while the timer ran, and every note was also sent to
    // ctx.announce, so a screen reader spoke it twice (and, in some browsers, every second). ctx.announce says it once.
    var timerStatus = ctx.el('p', { class: 'sel-sub', 'data-ck-timer-status': '' });
    var timerToggleBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-ck-timer-toggle': '',
      on: {
        click: function () {
          if (locked) return;
          if (timerRunning) {
            stopStepTimer();
            timerNote = 'Step ' + (timerStepIdx + 1) + ' timer paused at ' + fmtClock(timerLeftSec) + '.';
            paintTimer(true);
            return;
          }
          if (timerLeftSec <= 0) timerLeftSec = timerTotalSec;
          timerRunning = true;
          ctx.support('efChunkTimer');
          timerNote = 'Step ' + (timerStepIdx + 1) + ' timer started for ' + fmtClock(timerLeftSec) + '.';
          if (win && win.setInterval) {
            timerInterval = win.setInterval(function () {
              if (!timerRunning) return;
              timerLeftSec = Math.max(0, timerLeftSec - 1);
              if (timerLeftSec === 0) {
                stopStepTimer();
                if (ringEnabled) playGentleTimerRing(win);
                timerNote = 'Step ' + (timerStepIdx + 1) + ' timer finished. Check off this chunk when ready or take a quick breath.';
                paintTimer(true);
                return;
              }
              if (timerTotalSec >= 60 && timerLeftSec === Math.floor(timerTotalSec / 2)) {
                timerNote = 'Halfway through Step ' + (timerStepIdx + 1) + ' timer (' + fmtClock(timerLeftSec) + ' left). Steady pace.';
                paintTimer(true);
                return;
              }
              if (timerTotalSec > 60 && timerLeftSec === 60) {
                timerNote = '1 minute left on Step ' + (timerStepIdx + 1) + ' timer.';
                paintTimer(true);
                return;
              }
              if (timerTotalSec > 30 && timerLeftSec === 30) {
                timerNote = '30 seconds left on Step ' + (timerStepIdx + 1) + ' timer.';
                paintTimer(true);
                return;
              }
              paintTimer(false);
              // 2026-11-29: also said (the screen stays as it was): each whole minute left, and 10 seconds left.
              if (timerLeftSec > 60 && timerLeftSec % 60 === 0) ctx.announce(((ctx.L || {}).sel_minutes_left || '{n} minutes left.').replace('{n}', String(timerLeftSec / 60)));
              else if (timerLeftSec === 10) ctx.announce((ctx.L || {}).check_time_10 || '10 seconds left.');
            }, 1000);
          }
          paintTimer(true);
        },
      },
      text: 'Start step timer',
    });
    var timerResetBtn = ctx.el('button', {
      type: 'button',
      'data-ck-timer-reset': '',
      on: {
        click: function () {
          if (locked) return;
          stopStepTimer();
          timerLeftSec = timerTotalSec;
          timerNote = 'Step ' + (timerStepIdx + 1) + ' timer reset to ' + fmtClock(timerLeftSec) + '.';
          paintTimer(true);
        },
      },
      text: 'Reset timer',
    });
    var adjustStepMinutes = function (deltaMin) {
      if (locked) return;
      var curStep = steps[timerStepIdx] || steps[0];
      if (!curStep) return;
      if (!timerRunning && timerLeftSec === timerTotalSec) {
        var baseMins = curStep.minutes > 0 ? curStep.minutes : 3;
        var nextMins = Math.max(1, Math.min(60, baseMins + deltaMin));
        curStep.minutes = nextMins;
        timerTotalSec = nextMins * 60;
        timerLeftSec = timerTotalSec;
        timerNote = 'Step ' + (timerStepIdx + 1) + ' timer adjusted to ' + nextMins + ' min.';
        paint(false);
        ctx.announce(timerNote);
        return;
      }
      var nextLeft = Math.max(10, Math.min(60 * 60, timerLeftSec + deltaMin * 60));
      timerLeftSec = nextLeft;
      if (timerLeftSec > timerTotalSec) timerTotalSec = timerLeftSec;
      timerNote = 'Step ' + (timerStepIdx + 1) + ' time remaining adjusted to ' + fmtClock(timerLeftSec) + '.';
      paintTimer(true);
    };
    var timerMinusBtn = ctx.el('button', {
      type: 'button',
      'data-ck-timer-adj': '-1',
      on: { click: function () { adjustStepMinutes(-1); } },
      text: '\u22121 min',
    });
    var timerPlusBtn = ctx.el('button', {
      type: 'button',
      'data-ck-timer-adj': '1',
      on: { click: function () { adjustStepMinutes(1); } },
      text: '+1 min',
    });
    var timerRingBtn = ctx.el('button', {
      type: 'button',
      class: 'ck-ring-btn',
      'data-ck-ring-toggle': '1',
      'aria-pressed': ringEnabled ? 'true' : 'false',
      on: {
        click: function () {
          if (locked) return;
          ringEnabled = !ringEnabled;
          timerNote = ringEnabled ? 'Gentle step timer ring turned on.' : 'Gentle step timer ring muted.';
          paintTimer(true);
        },
      },
      text: ringEnabled ? 'Ring: On' : 'Ring: Off',
    });
    var timerBox = ctx.el('div', { class: 'ck-timer-box', 'data-ck-timer': '' }, [
      ctx.el('div', { class: 'ck-timer-top' }, [timerLbl, clockEl]),
      ctx.el('div', { class: 'ck-timer-bar', 'aria-hidden': 'true' }, [timerFill]),
      timerStatus,
      ctx.el('div', { class: 'sel-actions ck-timer-ctrls' }, [timerToggleBtn, timerResetBtn, timerMinusBtn, timerPlusBtn, timerRingBtn]),
    ]);
    wrap.appendChild(timerBox);

    var listEl = ctx.el('ul', { class: 'ft-steps', 'data-ck-steps': '' });
    wrap.appendChild(listEl);

    var ckCrisis = (function () {
      var selfRe = /\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|hurt\s+my\s*self|self[\s-]*harm|cut(?:ting)?\s+my\s*self|overdos\w*\s+on|hang\s+my\s*self)\b/i;
      var abuseRe = /\b((?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i;
      var othersRe = /\b(shoot\s+up\s+(?:the\s+)?school|bring\s+a\s+gun\s+to\s+school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|bomb\s+(?:the\s+)?school|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;
      var msg = 'You matter and help is available right now. Please talk to a trusted adult or school counselor, call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 for immediate danger.';
      var box = ctx.el('div', { class: 'sel-crisis-alert', role: 'alert', 'aria-live': 'assertive', 'data-sel-crisis-alert': '', hidden: true, text: msg });
      return {
        el: box,
        check: function (raw) {
          var s = String(raw == null ? '' : raw);
          try { s = s.normalize('NFKC'); } catch (_) {}
          s = s.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').replace(/[\u2018\u2019\u02bc\uFF07]/g, "'").replace(/\s+/g, ' ').trim();
          var cat = !s ? '' : selfRe.test(s) ? 'self_harm' : abuseRe.test(s) ? 'abuse_disclosure' : othersRe.test(s) ? 'harm_to_others' : '';
          if (!cat) return null;
          box.hidden = false;
          box.setAttribute('data-crisis-category', cat);
          return { flagged: true, category: cat };
        },
        clear: function () { box.hidden = true; box.removeAttribute('data-crisis-category'); },
      };
    })();
    wrap.appendChild(ckCrisis.el);

    var nextCustomChunkId = steps.length;
    var uid = String(item.id || '1').replace(/[^A-Za-z0-9_-]/g, '');
    var onAddChunkKey = function (e) {
      if (e.key === 'Enter' && !e.repeat && !e.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey && !addBtn.disabled) {
        e.preventDefault();
        addBtn.click();
      }
    };
    var addInput = ctx.el('input', {
      id: 'ck-add-' + uid,
      type: 'text',
      maxlength: '90',
      autocomplete: 'off',
      placeholder: 'Optional personal chunk (stays on this screen)',
      'data-ck-add-input': '',
      on: {
        input: function () { ckCrisis.check(addInput.value); },
        keydown: onAddChunkKey,
      },
    });
    var addMinInput = ctx.el('input', {
      id: 'ck-add-min-' + uid,
      type: 'number',
      min: '1',
      max: '60',
      step: '1',
      class: 'ck-min-inp',
      placeholder: 'min',
      'aria-label': 'Optional minutes for personal chunk',
      'data-ck-add-min': '',
      on: { keydown: onAddChunkKey },
    });
    var addBtn = ctx.el('button', {
      type: 'button',
      'data-ck-add-btn': '',
      on: {
        click: function () {
          if (locked || steps.length >= 12) return;
          var txt = String(addInput.value || '').replace(/\s+/g, ' ').trim().slice(0, 90);
          if (!txt) return;
          if (ckCrisis.check(txt)) return;
          var mins = Math.max(0, Math.min(60, Math.round(Number(addMinInput.value) || 0)));
          nextCustomChunkId += 1;
          steps.push({ id: 'kc' + nextCustomChunkId, text: txt, minutes: mins, done: false, custom: true });
          addInput.value = '';
          addMinInput.value = '';
          paint(true, steps.length - 1, 'Added personal chunk.');
        },
      },
      text: 'Add chunk',
    });
    wrap.appendChild(ctx.el('div', { class: 'ft-add-row' }, [
      ctx.el('label', { class: 'sr', for: 'ck-add-' + uid, text: 'Add a personal chunk step' }),
      addInput,
      addMinInput,
      addBtn,
    ]));

    var doneBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-sel-done': '',
      on: {
        click: function () {
          if (locked || ctx.isDone()) return;
          stopStepTimer();
          var doneCount = steps.filter(function (s) { return s.done; }).length;
          ctx.support('efTaskChunks');
          // Never export student-typed custom step text — only non-sensitive counts.
          if (typeof ctx.checkNote === 'function') {
            ctx.checkNote('summary', { t: doneCount + ' of ' + steps.length + ' chunks checked; tool: task_chunks' });
          }
          ctx.practice('traced', 'Great pacing. ' + doneCount + ' of ' + steps.length + ' task chunks completed.');
        },
      },
      text: 'Finish task plan',
    });
    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-ck-reset': '',
      on: {
        click: function () {
          if (locked) return;
          steps.forEach(function (s) { s.done = false; });
          milestoneMsg = '';
          syncTimerToStep(0, false);
          paint(true, 0, 'All chunks unchecked.');
        },
      },
      text: 'Uncheck all',
    });
    wrap.appendChild(ctx.el('div', { class: 'sel-actions' }, [doneBtn, resetBtn]));
    ctx.root.appendChild(wrap);

    var toggleStep = function (idx) {
      if (locked || !steps[idx]) return;
      steps[idx].done = !steps[idx].done;
      var doneCount = steps.filter(function (s) { return s.done; }).length;
      if (steps[idx].done) {
        if (doneCount === steps.length) {
          stopStepTimer();
          milestoneMsg = 'All ' + steps.length + ' chunks complete! Calm, steady focus paid off.';
        } else if (doneCount === Math.ceil(steps.length / 2)) {
          milestoneMsg = 'Halfway milestone: ' + doneCount + ' of ' + steps.length + ' chunks complete. Keep your steady pace.';
        } else {
          milestoneMsg = 'Step ' + (idx + 1) + ' complete (' + doneCount + ' of ' + steps.length + ' done). One steady chunk at a time.';
        }
        var ni = nextOpenIndex();
        if (ni >= 0 && !timerRunning) syncTimerToStep(ni, false);
      } else {
        milestoneMsg = '';
      }
      paint(true, idx);
    };

    var paintTimer = function (say) {
      var st = steps[timerStepIdx] || steps[0];
      var estMins = st && st.minutes > 0 ? st.minutes : 3;
      timerLbl.textContent = st
        ? ('Step ' + (timerStepIdx + 1) + ' timer (' + estMins + ' min): ' + st.text)
        : 'Step timer';
      clockEl.textContent = fmtClock(timerLeftSec);
      var pct = timerTotalSec > 0 ? Math.round(((timerTotalSec - timerLeftSec) / timerTotalSec) * 100) : 0;
      timerFill.style.width = pct + '%';
      timerToggleBtn.textContent = timerRunning ? 'Pause timer' : (timerLeftSec < timerTotalSec && timerLeftSec > 0 ? 'Resume timer' : 'Start step timer');
      timerToggleBtn.disabled = locked;
      timerResetBtn.disabled = locked || (!timerRunning && timerLeftSec === timerTotalSec);
      timerMinusBtn.disabled = locked || (!timerRunning && timerLeftSec === timerTotalSec ? estMins <= 1 : timerLeftSec <= 10);
      timerPlusBtn.disabled = locked || (!timerRunning && timerLeftSec === timerTotalSec ? estMins >= 60 : timerLeftSec >= 60 * 60);
      timerRingBtn.disabled = locked;
      timerRingBtn.setAttribute('aria-pressed', ringEnabled ? 'true' : 'false');
      timerRingBtn.textContent = ringEnabled ? 'Ring: On' : 'Ring: Off';
      var stLine = timerNote || (timerRunning ? ('Running Step ' + (timerStepIdx + 1) + ' timer: ' + fmtClock(timerLeftSec) + ' remaining.') : ('Ready: ' + fmtClock(timerLeftSec) + ' for Step ' + (timerStepIdx + 1) + '.'));
      timerStatus.textContent = stLine;
      if (say) ctx.announce(stLine);
    };

    var paint = function (say, focusIdx, extraNote) {
      var doneCount = steps.filter(function (s) { return s.done; }).length;
      var total = steps.length;
      var allDone = total > 0 && doneCount === total;
      var ni = nextOpenIndex();

      focusBtn.setAttribute('aria-pressed', focusOnly ? 'true' : 'false');
      focusBtn.textContent = focusOnly ? 'Current Step Only: On' : 'Current Step Only: Off';
      focusBtn.disabled = locked;

      var pct = total ? Math.round((doneCount / total) * 100) : 0;
      barFill.style.width = pct + '%';
      var progressLine = allDone
        ? ('All ' + total + ' of ' + total + ' steps complete.')
        : ('Step ' + (ni + 1) + ' of ' + total + ' \u2014 ' + doneCount + ' of ' + total + ' done.');
      progressReadout.textContent = progressLine;

      milestoneEl.hidden = !milestoneMsg;
      milestoneEl.textContent = milestoneMsg;
      milestoneEl.className = 'ck-milestone' + (allDone ? ' is-complete' : '');
      if (allDone) milestoneEl.setAttribute('data-ck-all-done', '1');
      else milestoneEl.removeAttribute('data-ck-all-done');

      spotlightBox.textContent = '';
      if (focusOnly) {
        spotlightBox.hidden = false;
        listEl.hidden = true;
        if (ni >= 0 && steps[ni]) {
          var cur = steps[ni];
          spotlightBox.appendChild(ctx.el('p', { class: 'ck-spotlight-kicker', text: 'Current Focus \u2014 Step ' + (ni + 1) + ' of ' + total }));
          var spotBtn = ctx.el('button', {
            type: 'button',
            class: 'ft-step-btn',
            'data-ck-spotlight-step': cur.id,
            'aria-pressed': 'false',
            disabled: locked,
            on: { click: function () { toggleStep(ni); } },
          }, [
            ctx.el('span', { class: 'ft-check', 'aria-hidden': 'true', text: '' }),
            ctx.el('span', { class: 'ft-step-txt', text: (ni + 1) + '. ' + cur.text }),
            cur.minutes > 0 ? ctx.el('span', { class: 'ck-min-badge', text: cur.minutes + ' min' }) : ctx.el('span', { class: 'sr', text: '' }),
          ]);
          spotlightBox.appendChild(spotBtn);
          var remainingAfter = total - doneCount - 1;
          spotlightBox.appendChild(ctx.el('p', {
            class: 'ck-spotlight-note',
            text: remainingAfter > 0
              ? (remainingAfter + ' later ' + (remainingAfter === 1 ? 'step is' : 'steps are') + ' tucked away while you focus on this one.')
              : 'This is the final step of your plan.',
          }));
        } else {
          spotlightBox.appendChild(ctx.el('p', { class: 'ck-spotlight-kicker', text: 'All Steps Complete' }));
          spotlightBox.appendChild(ctx.el('p', { class: 'sel-sub', text: 'Every chunk is checked off. Press Finish task plan when ready.' }));
        }
      } else {
        spotlightBox.hidden = true;
        listEl.hidden = false;
      }

      while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
      var btns = [];
      steps.forEach(function (st, idx) {
        var bChildren = [
          ctx.el('span', { class: 'ft-check', 'aria-hidden': 'true', text: st.done ? '\u2713' : '' }),
          ctx.el('span', { class: 'ft-step-txt', text: (idx + 1) + '. ' + st.text }),
        ];
        if (st.minutes > 0) {
          bChildren.push(ctx.el('span', { class: 'ck-min-badge', 'data-ck-min': String(st.minutes), text: st.minutes + ' min' }));
        }
        var btn = ctx.el('button', {
          type: 'button',
          class: 'ft-step-btn',
          'data-ck-step': st.id,
          'aria-pressed': st.done ? 'true' : 'false',
          disabled: locked,
          on: { click: function () { toggleStep(idx); } },
        }, bChildren);
        btns.push(btn);
        listEl.appendChild(ctx.el('li', {}, [btn]));
      });

      if (typeof focusIdx === 'number' && !locked) {
        if (focusOnly) {
          var spotTarget = spotlightBox.querySelector('[data-ck-spotlight-step]');
          if (spotTarget && typeof spotTarget.focus === 'function') {
            try { spotTarget.focus(); } catch (_) {}
          } else if (doneBtn && typeof doneBtn.focus === 'function') {
            try { doneBtn.focus(); } catch (_) {}
          }
        } else if (btns[focusIdx]) {
          try { btns[focusIdx].focus(); } catch (_) {}
        }
      }
      addInput.disabled = locked || steps.length >= 12;
      addMinInput.disabled = locked || steps.length >= 12;
      addBtn.disabled = locked || steps.length >= 12;
      resetBtn.disabled = locked || doneCount === 0;
      doneBtn.disabled = locked;
      paintTimer(false);
      if (say) ctx.announce(extraNote || milestoneMsg || progressLine);
    };

    paint(false);

    return {
      stop: function (fromNav) { if (fromNav === false) return; stopStepTimer(); locked = true; paint(false); },
      reveal: function () { stopStepTimer(); locked = true; paint(false); },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 2: Visual Focus & Break Timer (sel_focus_timer)
  // ---------------------------------------------------------------------------
  function renderFocusTimer(item, ctx) {
    var win = ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
    var playGentleTimerRing = function (w) {
      try {
        var Ctx = w && (w.AudioContext || w.webkitAudioContext);
        if (typeof Ctx !== 'function') return false;
        var audioCtx = w.__alloSelRingCtx || new Ctx();
        w.__alloSelRingCtx = audioCtx;
        if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') audioCtx.resume().catch(function () {});
        var now = audioCtx.currentTime || 0;
        [[523.25, 0, 0.55], [659.25, 0.16, 0.58], [783.99, 0.32, 0.72]].forEach(function (p) {
          var osc = audioCtx.createOscillator();
          var gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(p[0], now + p[1]);
          gain.gain.setValueAtTime(0.0001, now + p[1]);
          gain.gain.exponentialRampToValueAtTime(0.07, now + p[1] + 0.045);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + p[1] + p[2]);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + p[1]);
          osc.stop(now + p[1] + p[2] + 0.04);
        });
        return true;
      } catch (_) { return false; }
    };
    var focusMin = Math.max(1, Math.min(60, Math.floor(Number(item.focusMinutes) || 5)));
    var breakMin = Math.max(1, Math.min(30, Math.floor(Number(item.breakMinutes) || 2)));
    var phase = 'focus'; // 'focus' | 'break'
    var totalSec = focusMin * 60;
    var leftSec = totalSec;
    var running = false;
    var completedBlocks = 0;
    var intervalId = null;
    var headsUp = '';
    var ringEnabled = item.ringOnDone !== false;
    var locked = false;
    var uid = String(item.id || '1').replace(/[^A-Za-z0-9_-]/g, '');

    var fmtClock = function (sec) {
      var s = Math.max(0, Math.floor(sec));
      var m = Math.floor(s / 60);
      var rem = s % 60;
      return (m < 10 ? '0' : '') + m + ':' + (rem < 10 ? '0' : '') + rem;
    };

    var stopClock = function () {
      running = false;
      if (intervalId != null && win && win.clearInterval) {
        win.clearInterval(intervalId);
      }
      intervalId = null;
    };

    var wrap = ctx.el('div', { class: 'sel-wrap', 'data-sel': 'focus_timer' });
    wrap.appendChild(ctx.el('p', { class: 'sel-prompt', text: item.prompt || 'Choose a comfortable focus block, work calmly, then take a short break.' }));

    var phaseEl = ctx.el('p', { class: 'tm-phase', 'data-tm-phase': '' });
    var clockEl = ctx.el('p', { class: 'tm-clock', 'data-tm-clock': '' });
    var fillEl = ctx.el('span', { class: 'tm-bar-fill' });
    var barWrap = ctx.el('div', { class: 'tm-bar', 'aria-hidden': 'true' }, [fillEl]);
    // 2026-11-29: not a live region. It shows the time left and changed every second while the timer ran, so a screen
    // reader spoke every second (and every note twice, with ctx.announce). Said now through ctx.announce only: the
    // start, each whole minute left, the 1 minute and 30 second heads-ups, 10 seconds left, and the end.
    var readout = ctx.el('p', { class: 'sel-readout', 'data-tm-readout': '' });

    var presets = Array.isArray(item.presets) && item.presets.length ? item.presets : [1, 3, 5, 10, 15];
    var presetBtns = [];
    var presetRow = ctx.el('div', { class: 'tm-presets', role: 'group', 'aria-label': 'Focus minutes' });
    presets.forEach(function (mins) {
      var pb = ctx.el('button', {
        type: 'button',
        'data-tm-preset': String(mins),
        'aria-pressed': String(mins === focusMin),
        on: { click: function () {
          if (locked) return;
          stopClock();
          focusMin = mins;
          phase = 'focus';
          totalSec = focusMin * 60;
          leftSec = totalSec;
          paint(true, 'Focus timer set to ' + focusMin + ' minutes.');
        } },
        text: mins + ' min',
      });
      presetBtns.push({ btn: pb, mins: mins });
      presetRow.appendChild(pb);
    });

    var adjustMinutes = function (deltaMin) {
      if (locked) return;
      if (!running && leftSec === totalSec) {
        if (phase === 'focus') {
          focusMin = Math.max(1, Math.min(60, focusMin + deltaMin));
          totalSec = focusMin * 60;
        } else {
          breakMin = Math.max(1, Math.min(30, breakMin + deltaMin));
          totalSec = breakMin * 60;
        }
        leftSec = totalSec;
        headsUp = '';
        paint(true, (phase === 'focus' ? 'Focus' : 'Break') + ' timer adjusted to ' + fmtClock(leftSec) + '.');
        return;
      }
      var nextLeft = Math.max(10, Math.min(60 * 60, leftSec + deltaMin * 60));
      leftSec = nextLeft;
      if (leftSec > totalSec) totalSec = leftSec;
      headsUp = leftSec <= 30 ? '30' : leftSec <= 60 ? '60' : '';
      paint(true, 'Time remaining adjusted to ' + fmtClock(leftSec) + '.');
    };
    var minusMinBtn = ctx.el('button', {
      type: 'button',
      'data-tm-adj': '-1',
      on: { click: function () { adjustMinutes(-1); } },
      text: '\u22121 min',
    });
    var plusMinBtn = ctx.el('button', {
      type: 'button',
      'data-tm-adj': '1',
      on: { click: function () { adjustMinutes(1); } },
      text: '+1 min',
    });
    var adjRow = ctx.el('div', { class: 'tm-adj-row', role: 'group', 'aria-label': 'Adjust timer by 1 minute' }, [minusMinBtn, plusMinBtn]);

    var applyCustomDuration = function () {
      if (locked) return;
      var rawM = Math.floor(Number(customMinInp.value));
      var rawS = Math.floor(Number(customSecInp.value));
      var m = Number.isFinite(rawM) ? Math.max(0, Math.min(60, rawM)) : 0;
      var s = Number.isFinite(rawS) ? Math.max(0, Math.min(59, rawS)) : 0;
      var nextSec = m * 60 + s;
      if (nextSec < 5) nextSec = 5;
      if (nextSec > 3600) nextSec = 3600;
      stopClock();
      headsUp = '';
      totalSec = nextSec;
      leftSec = nextSec;
      var wholeMin = Math.floor(nextSec / 60);
      if (nextSec % 60 === 0 && wholeMin >= 1) {
        if (phase === 'focus') focusMin = Math.min(60, wholeMin);
        else breakMin = Math.min(30, wholeMin);
      }
      customMinInp.value = String(Math.floor(nextSec / 60));
      customSecInp.value = String(nextSec % 60);
      paint(true, (phase === 'focus' ? 'Focus' : 'Break') + ' timer set to ' + fmtClock(leftSec) + '.');
    };
    var onCustomKey = function (e) {
      if (e.key === 'Enter' && !e.repeat && !e.isComposing && e.keyCode !== 229 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        applyCustomDuration();
      }
    };
    var customMinId = 'tm-cmin-' + uid;
    var customSecId = 'tm-csec-' + uid;
    var customMinInp = ctx.el('input', {
      id: customMinId,
      type: 'number',
      min: '0',
      max: '60',
      step: '1',
      class: 'tm-custom-inp',
      value: String(focusMin),
      'data-tm-custom-min': '1',
      'aria-label': 'Custom minutes (0 to 60)',
      on: { keydown: onCustomKey },
    });
    var customSecInp = ctx.el('input', {
      id: customSecId,
      type: 'number',
      min: '0',
      max: '59',
      step: '1',
      class: 'tm-custom-inp',
      value: '0',
      'data-tm-custom-sec': '1',
      'aria-label': 'Custom seconds (0 to 59)',
      on: { keydown: onCustomKey },
    });
    var setCustomBtn = ctx.el('button', {
      type: 'button',
      'data-tm-set-custom': '1',
      on: { click: applyCustomDuration },
      text: 'Set time',
    });
    var customRow = ctx.el('div', { class: 'tm-custom-row', 'data-tm-custom-form': '1', role: 'group', 'aria-label': 'Custom timer duration' }, [
      ctx.el('label', { class: 'tm-custom-field', for: customMinId }, ['Minutes', customMinInp]),
      ctx.el('label', { class: 'tm-custom-field', for: customSecId }, ['Seconds', customSecInp]),
      setCustomBtn,
    ]);

    var ringToggleBtn = ctx.el('button', {
      type: 'button',
      'data-tm-ring-toggle': '1',
      'aria-pressed': ringEnabled ? 'true' : 'false',
      on: { click: function () {
        if (locked) return;
        ringEnabled = !ringEnabled;
        paint(true, ringEnabled ? 'Gentle timer ring turned on.' : 'Gentle timer ring muted.');
      } },
      text: ringEnabled ? 'Gentle ring: On' : 'Gentle ring: Off',
    });
    var ringTestBtn = ctx.el('button', {
      type: 'button',
      'data-tm-ring-test': '1',
      on: { click: function () {
        if (locked) return;
        playGentleTimerRing(win);
        ctx.announce('Played gentle timer ring.');
      } },
      text: 'Test ring',
    });
    var ringRow = ctx.el('div', { class: 'tm-ring-row', 'data-tm-ring-row': '1', role: 'group', 'aria-label': 'Optional gentle ring when time is up' }, [ringToggleBtn, ringTestBtn]);

    var startPauseBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-tm-toggle': '',
      on: { click: function () {
        if (locked) return;
        if (running) {
          stopClock();
          paint(true, 'Timer paused at ' + fmtClock(leftSec) + '.');
          return;
        }
        if (leftSec <= 0) { leftSec = totalSec; headsUp = ''; }
        running = true;
        ctx.support('focusTimer');
        if (win && win.setInterval) {
          intervalId = win.setInterval(function () {
            if (!running) return;
            leftSec = Math.max(0, leftSec - 1);
            if (leftSec === 0) {
              stopClock();
              headsUp = '';
              completedBlocks++;
              if (ringEnabled) playGentleTimerRing(win);
              paint(true, phase === 'focus'
                ? 'Focus block finished. You can take a ' + breakMin + '-minute break now.'
                : 'Break finished. Ready when you are.');
              return;
            }
            if (leftSec === 60 && totalSec > 60) {
              headsUp = '60';
              paint(true, 'Heads-up: 1 minute left in this ' + (phase === 'focus' ? 'focus block.' : 'calm break.'));
              return;
            }
            if (leftSec === 30 && totalSec > 30) {
              headsUp = '30';
              paint(true, 'Heads-up: 30 seconds left. Get ready to wrap up.');
              return;
            }
            paint(false);
            if (leftSec > 60 && leftSec % 60 === 0) ctx.announce(((ctx.L || {}).sel_minutes_left || '{n} minutes left.').replace('{n}', String(leftSec / 60)));
            else if (leftSec === 10) ctx.announce((ctx.L || {}).check_time_10 || '10 seconds left.');
          }, 1000);
        }
        paint(true, (phase === 'focus' ? 'Focus' : 'Break') + ' timer started for ' + fmtClock(leftSec) + '.');
      } },
      text: 'Start timer',
    });

    var switchBtn = ctx.el('button', {
      type: 'button',
      'data-tm-switch': '',
      on: { click: function () {
        if (locked) return;
        stopClock();
        headsUp = '';
        phase = phase === 'focus' ? 'break' : 'focus';
        totalSec = (phase === 'focus' ? focusMin : breakMin) * 60;
        leftSec = totalSec;
        paint(true, phase === 'break' ? ('Switched to ' + breakMin + '-minute calm break.') : ('Switched to ' + focusMin + '-minute focus block.'));
      } },
      text: 'Switch to ' + breakMin + '-min break',
    });

    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-tm-reset': '',
      on: { click: function () {
        if (locked) return;
        var doc = ctx.root.ownerDocument;
        var hadFocus = doc && doc.activeElement === resetBtn;
        stopClock();
        headsUp = '';
        leftSec = totalSec;
        paint(true, 'Timer reset to ' + fmtClock(leftSec) + '.');
        if (hadFocus && !locked) { try { startPauseBtn.focus(); } catch (_) {} }
      } },
      text: 'Reset',
    });

    var doneBtn = ctx.el('button', {
      type: 'button',
      'data-sel-done': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        stopClock();
        ctx.support('focusTimer');
        if (typeof ctx.checkNote === 'function') {
          ctx.checkNote('summary', { t: 'Focus timer used (' + focusMin + 'm focus / ' + breakMin + 'm break; ' + completedBlocks + ' blocks finished)' });
        }
        ctx.practice('traced', 'Focus session logged. Great pacing.');
      } },
      text: 'Finish focus block',
    });

    var stageEl = ctx.el('div', { class: 'tm-stage', 'data-tm-stage': '' }, [phaseEl, clockEl, barWrap, presetRow, adjRow, customRow, ringRow]);
    wrap.appendChild(stageEl);
    wrap.appendChild(readout);
    wrap.appendChild(ctx.el('div', { class: 'sel-actions' }, [startPauseBtn, switchBtn, resetBtn, doneBtn]));
    ctx.root.appendChild(wrap);

    var paint = function (say, note) {
      var phaseDurLabel = (totalSec % 60 === 0) ? (Math.floor(totalSec / 60) + ' min') : fmtClock(totalSec);
      phaseEl.textContent = phase === 'focus' ? ('Focus block (' + phaseDurLabel + ')') : ('Calm break (' + phaseDurLabel + ')');
      clockEl.textContent = fmtClock(leftSec);
      var elapsedPct = totalSec > 0 ? Math.round(((totalSec - leftSec) / totalSec) * 100) : 0;
      fillEl.style.width = elapsedPct + '%';
      if (headsUp) stageEl.setAttribute('data-tm-heads-up', headsUp);
      else stageEl.removeAttribute('data-tm-heads-up');
      presetBtns.forEach(function (p) {
        p.btn.setAttribute('aria-pressed', String(phase === 'focus' && totalSec === p.mins * 60));
        p.btn.disabled = locked || running;
      });
      minusMinBtn.disabled = locked || (!running && leftSec === totalSec ? (phase === 'focus' ? focusMin <= 1 : breakMin <= 1) : leftSec <= 10);
      plusMinBtn.disabled = locked || (!running && leftSec === totalSec ? (phase === 'focus' ? focusMin >= 60 : breakMin >= 30) : leftSec >= 60 * 60);
      customMinInp.disabled = locked;
      customSecInp.disabled = locked;
      setCustomBtn.disabled = locked;
      var activeDoc = ctx.root.ownerDocument;
      if (!running && leftSec === totalSec && (!activeDoc || (activeDoc.activeElement !== customMinInp && activeDoc.activeElement !== customSecInp))) {
        customMinInp.value = String(Math.floor(totalSec / 60));
        customSecInp.value = String(totalSec % 60);
      }
      ringToggleBtn.disabled = locked;
      ringToggleBtn.setAttribute('aria-pressed', ringEnabled ? 'true' : 'false');
      ringToggleBtn.textContent = ringEnabled ? 'Gentle ring: On' : 'Gentle ring: Off';
      ringTestBtn.disabled = locked;
      startPauseBtn.textContent = running ? 'Pause timer' : (leftSec < totalSec && leftSec > 0 ? 'Resume timer' : 'Start timer');
      startPauseBtn.disabled = locked;
      switchBtn.textContent = phase === 'focus' ? ('Switch to ' + breakMin + '-min break') : ('Switch to ' + focusMin + '-min focus');
      switchBtn.disabled = locked;
      resetBtn.disabled = locked || (!running && leftSec === totalSec);
      doneBtn.disabled = locked;
      var statusText = note || (running ? ('Running: ' + fmtClock(leftSec) + ' remaining.') : ('Ready: ' + fmtClock(leftSec) + '.'));
      readout.textContent = statusText;
      if (say) ctx.announce(statusText);
    };
    paint(false);

    return {
      stop: function (fromNav) { if (fromNav === false) return; stopClock(); locked = true; paint(false); },
      reveal: function () { stopClock(); locked = true; paint(false); },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 3: Calm-Down & Self-Regulation Strategy Cards (sel_calm_toolkit)
  // ---------------------------------------------------------------------------
  function renderCalmToolkit(item, ctx) {
    var win = ctx.root.ownerDocument && ctx.root.ownerDocument.defaultView;
    var locked = false;
    var chosenState = ''; // Private in-memory ONLY unless student opts in
    var hasCustomBodyCues = Array.isArray(item.bodyCues) && item.bodyCues.length > 0;
    var activeCard = hasCustomBodyCues ? 'body_check' : 'breath';
    var usedStrategies = Object.create(null);

    var STATES = [
      { id: 'ready', label: 'Ready to learn' },
      { id: 'low', label: 'Low energy' },
      { id: 'wiggled', label: 'Wiggled up' },
      { id: 'break', label: 'Need a break' },
    ];

    var wrap = ctx.el('div', { class: 'sel-wrap', 'data-sel': 'calm_toolkit' });
    wrap.appendChild(ctx.el('p', { class: 'sel-prompt', text: item.prompt || 'Check in with yourself privately, then try any reset card that feels helpful.' }));
    wrap.appendChild(ctx.el('p', { class: 'sel-privacy', 'data-sel-privacy': '', text: 'Private by default: your energy check-in stays only on this screen and is never added to a saved file unless you check the share box below.' }));

    // Private readiness check-in
    var stateBtns = [];
    var stateRow = ctx.el('div', { class: 'cm-states', role: 'group', 'aria-label': 'Private energy check-in' });
    STATES.forEach(function (st) {
      var b = ctx.el('button', {
        type: 'button',
        class: 'cm-state-btn',
        'data-cm-state': st.id,
        'aria-pressed': 'false',
        on: { click: function () {
          if (locked) return;
          chosenState = chosenState === st.id ? '' : st.id;
          paintState(true);
        } },
        text: st.label,
      });
      stateBtns.push({ btn: b, spec: st });
      stateRow.appendChild(b);
    });
    wrap.appendChild(stateRow);

    var readout = ctx.el('p', { class: 'sel-readout', 'data-cm-readout': '', text: 'Pick any strategy card below to practice a calm reset.' });
    wrap.appendChild(readout);

    // Strategy Card Switcher
    var CARDS = [
      { id: 'breath', label: 'Paced breathing' },
      { id: 'ground', label: '5-4-3-2-1 grounding' },
      { id: 'stretch', label: 'Quiet stretch' },
      { id: 'break_card', label: 'Ask for a break card' },
      { id: 'body_check', label: 'Body check' },
    ];
    var tabBtns = [];
    var tabRow = ctx.el('div', { class: 'cm-tabs', role: 'group', 'aria-label': 'Self-regulation strategy cards' });
    CARDS.forEach(function (c) {
      var tb = ctx.el('button', {
        type: 'button',
        'data-cm-tab': c.id,
        'aria-pressed': String(c.id === activeCard),
        on: { click: function () {
          if (locked) return;
          if (c.id !== activeCard) stopBreath();
          activeCard = c.id;
          paintCards();
        } },
        text: c.label,
      });
      tabBtns.push({ btn: tb, id: c.id });
      tabRow.appendChild(tb);
    });
    wrap.appendChild(tabRow);

    // Card 1: Paced breathing (per-phase exact timing: 4s / 2s / 4s / 2s + polite SR announcements)
    var BREATH_STEPS = [
      { cue: 'Breathe in slowly (4s)', sec: 4, pct: 100 },
      { cue: 'Hold gently (2s)', sec: 2, pct: 100 },
      { cue: 'Breathe out slowly (4s)', sec: 4, pct: 25 },
      { cue: 'Rest quietly (2s)', sec: 2, pct: 25 },
    ];
    var breathIdx = 0, breathRounds = 0, breathTimer = null, breathAuto = false, breathAutoBtn = null;
    var stopBreath = function () {
      breathAuto = false;
      if (breathTimer != null && win && win.clearTimeout) win.clearTimeout(breathTimer);
      breathTimer = null;
      if (breathAutoBtn) {
        breathAutoBtn.textContent = 'Auto pace';
        breathAutoBtn.setAttribute('aria-pressed', 'false');
      }
    };
    var breathCue = ctx.el('p', { class: 'cm-breath-cue', 'data-cm-breath-cue': '', text: BREATH_STEPS[0].cue });
    var breathFill = ctx.el('span', { class: 'cm-breath-fill' });
    breathFill.style.width = '25%';
    var breathCountEl = ctx.el('p', { class: 'sel-sub', 'data-cm-breath-rounds': '', text: 'Completed rounds: 0' });
    var paintBreathStep = function (say) {
      breathCue.textContent = BREATH_STEPS[breathIdx].cue;
      breathFill.style.width = BREATH_STEPS[breathIdx].pct + '%';
      breathCountEl.textContent = 'Completed rounds: ' + breathRounds;
      if (say) ctx.announce(BREATH_STEPS[breathIdx].cue);
    };
    var stepBreath = function (say) {
      usedStrategies.breathing = true;
      ctx.support('calmBreath');
      breathIdx = (breathIdx + 1) % BREATH_STEPS.length;
      if (breathIdx === 0) breathRounds++;
      paintBreathStep(say);
    };
    var scheduleBreathPhase = function () {
      if (!breathAuto || locked || !win || !win.setTimeout) return;
      var waitMs = Math.max(1000, (BREATH_STEPS[breathIdx].sec || 2) * 1000);
      breathTimer = win.setTimeout(function () {
        breathTimer = null;
        if (!breathAuto || locked) return;
        stepBreath(true);
        scheduleBreathPhase();
      }, waitMs);
    };
    var breathNextBtn = ctx.el('button', { type: 'button', class: 'primary', 'data-cm-breath-step': '', on: { click: function () { if (!locked) { stopBreath(); stepBreath(true); } } }, text: 'Next breath step' });
    breathAutoBtn = ctx.el('button', {
      type: 'button',
      'data-cm-breath-auto': '',
      'aria-pressed': 'false',
      on: { click: function () {
        if (locked) return;
        if (breathAuto) { stopBreath(); return; }
        breathAuto = true;
        breathAutoBtn.textContent = 'Pause pace';
        breathAutoBtn.setAttribute('aria-pressed', 'true');
        usedStrategies.breathing = true;
        ctx.support('calmBreath');
        paintBreathStep(true);
        scheduleBreathPhase();
      } },
      text: 'Auto pace',
    });
    var breathPanel = ctx.el('div', { class: 'cm-panel', 'data-cm-panel': 'breath' }, [
      ctx.el('div', { class: 'cm-breath-box' }, [
        breathCue,
        ctx.el('div', { class: 'cm-breath-meter', 'aria-hidden': 'true' }, [breathFill]),
        breathCountEl,
      ]),
      ctx.el('div', { class: 'sel-actions' }, [breathNextBtn, breathAutoBtn]),
    ]);

    // Card 2: 5-4-3-2-1 Grounding checklist
    var GROUND_ITEMS = [
      '5 things I can see around me right now',
      '4 things I can feel (chair, feet on floor, desk)',
      '3 quiet sounds I can hear',
      '2 things I can smell or notice in the air',
      '1 slow, steady breath',
    ];
    var groundDone = GROUND_ITEMS.map(function () { return false; });
    var groundList = ctx.el('ul', { class: 'ft-steps', 'data-cm-ground': '' });
    var paintGround = function (focusIdx) {
      while (groundList.firstChild) groundList.removeChild(groundList.firstChild);
      var gBtns = [];
      GROUND_ITEMS.forEach(function (txt, idx) {
        var b = ctx.el('button', {
          type: 'button',
          class: 'ft-step-btn',
          'data-cm-ground-item': String(idx),
          'aria-pressed': groundDone[idx] ? 'true' : 'false',
          on: { click: function () {
            if (locked) return;
            groundDone[idx] = !groundDone[idx];
            if (groundDone[idx]) { usedStrategies.grounding = true; ctx.support('calmGround'); }
            paintGround(idx);
            var c = groundDone.filter(Boolean).length;
            ctx.announce(c + ' of 5 grounding steps checked.');
          } },
        }, [
          ctx.el('span', { class: 'ft-check', 'aria-hidden': 'true', text: groundDone[idx] ? '\u2713' : '' }),
          ctx.el('span', { class: 'ft-step-txt', text: txt }),
        ]);
        b.disabled = locked;
        gBtns.push(b);
        groundList.appendChild(ctx.el('li', {}, [b]));
      });
      if (typeof focusIdx === 'number' && gBtns[focusIdx] && !locked) {
        try { gBtns[focusIdx].focus(); } catch (_) {}
      }
    };
    var groundPanel = ctx.el('div', { class: 'cm-panel', 'data-cm-panel': 'ground', hidden: true }, [
      ctx.el('p', { class: 'sel-sub', text: 'Check off each grounding step at your own pace. Nothing you notice is stored.' }),
      groundList,
    ]);

    // Card 3: Quiet stretch
    var STRETCHES = [
      'Roll shoulders slowly back 3 times, then let them drop.',
      'Open and relax both hands slowly.',
      'Sit tall, plant both feet on the floor, and exhale slowly.',
    ];
    var stretchDone = STRETCHES.map(function () { return false; });
    var stretchList = ctx.el('ul', { class: 'ft-steps', 'data-cm-stretch': '' });
    var paintStretch = function (focusIdx) {
      while (stretchList.firstChild) stretchList.removeChild(stretchList.firstChild);
      var sBtns = [];
      STRETCHES.forEach(function (txt, idx) {
        var b = ctx.el('button', {
          type: 'button',
          class: 'ft-step-btn',
          'data-cm-stretch-item': String(idx),
          'aria-pressed': stretchDone[idx] ? 'true' : 'false',
          on: { click: function () {
            if (locked) return;
            stretchDone[idx] = !stretchDone[idx];
            if (stretchDone[idx]) { usedStrategies.stretch = true; ctx.support('calmStretch'); }
            paintStretch(idx);
            var c = stretchDone.filter(Boolean).length;
            ctx.announce(c + ' of ' + STRETCHES.length + ' stretch steps checked.');
          } },
        }, [
          ctx.el('span', { class: 'ft-check', 'aria-hidden': 'true', text: stretchDone[idx] ? '\u2713' : '' }),
          ctx.el('span', { class: 'ft-step-txt', text: txt }),
        ]);
        b.disabled = locked;
        sBtns.push(b);
        stretchList.appendChild(ctx.el('li', {}, [b]));
      });
      if (typeof focusIdx === 'number' && sBtns[focusIdx] && !locked) {
        try { sBtns[focusIdx].focus(); } catch (_) {}
      }
    };
    var stretchPanel = ctx.el('div', { class: 'cm-panel', 'data-cm-panel': 'stretch', hidden: true }, [
      ctx.el('p', { class: 'sel-sub', text: 'Gentle seated movements you can do quietly at your desk.' }),
      stretchList,
    ]);

    // Card 4: Ask for a break visual desk card
    var breakMins = Math.max(1, Math.min(10, Math.floor(Number(item.breakMinutes) || 3)));
    var breakUsedBtn = ctx.el('button', {
      type: 'button',
      'data-cm-break-use': '',
      on: { click: function () {
        if (locked) return;
        usedStrategies.break_card = true;
        ctx.support('calmBreak');
        readout.textContent = 'Break card shown on screen. Take ' + breakMins + ' quiet minutes, then return ready.';
        ctx.announce(readout.textContent);
      } },
      text: 'Log that I used my break card',
    });
    var breakPanel = ctx.el('div', { class: 'cm-panel', 'data-cm-panel': 'break_card', hidden: true }, [
      ctx.el('div', { class: 'cm-break-card' }, [
        ctx.el('p', { class: 'cm-break-title', text: item.breakCardTitle || 'May I take a short reset break?' }),
        ctx.el('p', { class: 'sel-sub', text: item.breakCardText || ('I need ' + breakMins + ' quiet minutes to reset, then I will come right back to my work.') }),
      ]),
      ctx.el('div', { class: 'sel-actions' }, [breakUsedBtn]),
    ]);

    // Card 5: Interactive Body Check (interoception cue -> matching regulation strategy)
    var inferBodyCard = function (cueTxt, choiceTxt) {
      var s = String((cueTxt || '') + ' ' + (choiceTxt || '')).toLowerCase();
      if (/breath|heart|calm/.test(s)) return 'breath';
      if (/shoulder|stretch|hand|push|wall|wiggl/.test(s)) return 'stretch';
      if (/eye|rest|break|walk|tired/.test(s)) return 'break_card';
      return 'ground';
    };
    var DEFAULT_BODY_CUES = [
      { cue: 'Fast heart', choice: 'Take 4 slow breaths', card: 'breath' },
      { cue: 'Tight shoulders', choice: 'Roll and drop shoulders', card: 'stretch' },
      { cue: 'Butterflies', choice: 'Drink water and try 5-4-3-2-1 grounding', card: 'ground' },
      { cue: 'Tired eyes', choice: 'Rest eyes for 1 minute with a quiet break', card: 'break_card' },
      { cue: 'Wiggly hands', choice: 'Quiet desk stretches or squeeze stress ball', card: 'stretch' },
      { cue: 'Calm breath', choice: 'Steady and ready to keep learning', card: 'breath' },
    ];
    var BODY_CUES = hasCustomBodyCues
      ? item.bodyCues.map(function (r) {
        return {
          cue: String((r && r.cue) || '').trim(),
          choice: String((r && r.choice) || '').trim(),
          card: (r && r.card) || inferBodyCard(r && r.cue, r && r.choice),
        };
      }).filter(function (r) { return !!r.cue; })
      : DEFAULT_BODY_CUES;
    var selectedBodyIdx = -1;
    var bodyMatchText = ctx.el('p', { class: 'sel-prompt', 'data-cm-body-match-text': '' });
    var bodyGoBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-cm-body-go': '',
      on: { click: function () {
        if (locked || selectedBodyIdx < 0 || !BODY_CUES[selectedBodyIdx]) return;
        var targetCard = BODY_CUES[selectedBodyIdx].card || 'breath';
        activeCard = targetCard;
        paintCards();
        ctx.announce('Opened matching strategy: ' + targetCard.replace('_', ' ') + '.');
      } },
      text: 'Open matching tool',
    });
    var bodyMatchBox = ctx.el('div', { class: 'cm-body-match', 'data-cm-body-match': '', hidden: true }, [bodyMatchText, bodyGoBtn]);
    var bodyGrid = ctx.el('div', { class: 'cm-body-grid', role: 'group', 'aria-label': 'Body cues' });
    var bodyCueBtns = [];
    var paintBodyCheck = function (say) {
      bodyCueBtns.forEach(function (b, bi) {
        b.setAttribute('aria-pressed', bi === selectedBodyIdx ? 'true' : 'false');
        b.disabled = locked;
      });
      bodyGoBtn.disabled = locked;
      if (selectedBodyIdx >= 0 && BODY_CUES[selectedBodyIdx]) {
        var row = BODY_CUES[selectedBodyIdx];
        var cardObj = CARDS.find(function (c) { return c.id === row.card; });
        bodyMatchBox.hidden = false;
        bodyMatchText.textContent = row.cue + ' \u2192 Try: ' + (row.choice || 'Take a calm pause');
        bodyGoBtn.textContent = cardObj ? ('Try ' + cardObj.label) : 'Open matching tool';
        if (say) ctx.announce(bodyMatchText.textContent);
      } else {
        bodyMatchBox.hidden = true;
      }
    };
    BODY_CUES.forEach(function (row, bi) {
      var bb = ctx.el('button', {
        type: 'button',
        class: 'cm-body-btn',
        'data-cm-body-cue': String(bi),
        'aria-pressed': 'false',
        on: { click: function () {
          if (locked) return;
          selectedBodyIdx = selectedBodyIdx === bi ? -1 : bi;
          if (selectedBodyIdx >= 0) {
            usedStrategies.body_check = true;
            ctx.support('calmBodyCheck');
          }
          paintBodyCheck(true);
        } },
        text: row.cue,
      });
      bodyCueBtns.push(bb);
      bodyGrid.appendChild(bb);
    });
    var bodyPanel = ctx.el('div', { class: 'cm-panel', 'data-cm-panel': 'body_check', hidden: activeCard !== 'body_check' }, [
      ctx.el('p', { class: 'sel-sub', text: 'Tap a body cue you notice right now to see a matching regulation strategy (stays private on this screen).' }),
      bodyGrid,
      bodyMatchBox,
    ]);

    wrap.appendChild(breathPanel);
    wrap.appendChild(groundPanel);
    wrap.appendChild(stretchPanel);
    wrap.appendChild(breakPanel);
    wrap.appendChild(bodyPanel);

    // Explicit opt-in consent box (default OFF)
    var consentId = 'cm-share-' + String(item.id || '1').replace(/[^A-Za-z0-9_-]/g, '');
    var consentBox = ctx.el('input', { id: consentId, type: 'checkbox', 'data-sel-share-consent': '' });
    consentBox.checked = false;
    wrap.appendChild(ctx.el('label', { class: 'sel-consent', for: consentId }, [
      consentBox,
      ctx.el('span', { text: 'Share my energy check-in if I save a summary for my teacher (off by default — only strategy counts are saved when unchecked).' }),
    ]));

    var syncNote = function () {
      if (locked || typeof ctx.checkNote !== 'function') return;
      if (consentBox.checked && chosenState) {
        var stObj = STATES.find(function (s) { return s.id === chosenState; });
        ctx.checkNote('shared_note', { t: 'Energy check-in: ' + (stObj ? stObj.label : chosenState) });
      } else {
        ctx.checkNote('shared_note', null);
      }
    };
    consentBox.addEventListener('change', syncNote);

    var doneBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-sel-done': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        stopBreath();
        var keys = Object.keys(usedStrategies);
        if (typeof ctx.checkNote === 'function') {
          ctx.checkNote('summary', { t: keys.length ? ('Strategies practiced: ' + keys.join(', ')) : 'Calm toolkit viewed' });
          syncNote();
        }
        ctx.practice('traced', 'Reset complete. Take a calm breath when you move on.');
      } },
      text: 'Done with reset',
    });
    wrap.appendChild(ctx.el('div', { class: 'sel-actions' }, [doneBtn]));
    ctx.root.appendChild(wrap);

    var paintState = function (say) {
      var lbl = '';
      stateBtns.forEach(function (s) {
        var on = s.spec.id === chosenState;
        if (on) lbl = s.spec.label;
        s.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        s.btn.disabled = locked;
      });
      syncNote();
      if (lbl) {
        readout.textContent = 'Private check-in: ' + lbl + ' (stays on this screen).';
        if (say) ctx.announce(readout.textContent);
      }
    };
    var paintCards = function () {
      tabBtns.forEach(function (t) {
        t.btn.setAttribute('aria-pressed', String(t.id === activeCard));
        t.btn.disabled = locked;
      });
      breathPanel.hidden = activeCard !== 'breath';
      groundPanel.hidden = activeCard !== 'ground';
      stretchPanel.hidden = activeCard !== 'stretch';
      breakPanel.hidden = activeCard !== 'break_card';
      bodyPanel.hidden = activeCard !== 'body_check';
      breathNextBtn.disabled = locked;
      breathAutoBtn.disabled = locked;
      breakUsedBtn.disabled = locked;
      consentBox.disabled = locked;
      doneBtn.disabled = locked;
      paintGround();
      paintStretch();
      paintBodyCheck(false);
    };
    paintState(false);
    paintCards();

    return {
      stop: function (fromNav) { if (fromNav === false) return; stopBreath(); locked = true; paintState(false); paintCards(); },
      reveal: function () { stopBreath(); locked = true; paintState(false); paintCards(); },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 4: Metacognitive UDL Reflection & Goal Check (sel_udl_reflect)
  // ---------------------------------------------------------------------------
  function renderUdlReflect(item, ctx) {
    var locked = false;
    var SUPPORTS = (Array.isArray(item.supportOptions) && item.supportOptions.length ? item.supportOptions : [
      { id: 'udlReadAloud', label: 'Reading aloud' },
      { id: 'udlLargePrint', label: 'Larger print' },
      { id: 'udlLineFocus', label: 'Line focus' },
      { id: 'udlChecklist', label: 'Step checklist' },
      { id: 'udlTimer', label: 'Quiet timer' },
      { id: 'udlExamples', label: 'Worked examples' },
      { id: 'udlCheckIn', label: 'Partner or teacher check-in' },
    ]).map(function (s, i) {
      return typeof s === 'string' ? { id: 'udlSupport_' + (i + 1), label: s } : s;
    });
    var chosenSupports = [];

    var wrap = ctx.el('div', { class: 'sel-wrap', 'data-sel': 'udl_reflect' });
    wrap.appendChild(ctx.el('p', { class: 'sel-prompt', text: item.prompt || 'Reflect on your goal and which learning supports helped you most today.' }));
    wrap.appendChild(ctx.el('p', { class: 'sel-privacy', 'data-sel-privacy': '', text: 'Private by default: your reflection text stays only on this screen unless you check the opt-in box below before saving.' }));

    var uid = String(item.id || '1').replace(/[^A-Za-z0-9_-]/g, '');
    var goalInput = ctx.el('textarea', {
      id: 'ur-goal-' + uid,
      rows: '2',
      maxlength: '120',
      'data-ur-goal': '',
      placeholder: 'Optional private note about what you worked on',
    });
    wrap.appendChild(ctx.el('div', { class: 'ur-field' }, [
      ctx.el('label', { for: 'ur-goal-' + uid, text: item.goalQuestion || 'What goal did I work on?' }),
      goalInput,
    ]));

    var chipsWrap = ctx.el('div', { class: 'ur-chips', role: 'group', 'aria-label': 'Learning supports that helped today' });
    var chipBtns = [];
    SUPPORTS.forEach(function (sp) {
      var cb = ctx.el('button', {
        type: 'button',
        class: 'ur-chip',
        'data-ur-support': sp.id,
        'aria-pressed': 'false',
        on: { click: function () {
          if (locked) return;
          var pos = chosenSupports.indexOf(sp.id);
          if (pos >= 0) chosenSupports.splice(pos, 1); else chosenSupports.push(sp.id);
          paint(true);
        } },
        text: sp.label,
      });
      chipBtns.push({ btn: cb, spec: sp });
      chipsWrap.appendChild(cb);
    });
    wrap.appendChild(ctx.el('div', { class: 'ur-field' }, [
      ctx.el('p', { class: 'sel-sub', text: item.supportsQuestion || 'Which learning support helped me most today?' }),
      chipsWrap,
    ]));

    var nextInput = ctx.el('textarea', {
      id: 'ur-next-' + uid,
      rows: '2',
      maxlength: '120',
      'data-ur-next': '',
      placeholder: 'Optional private note for your next step',
    });
    wrap.appendChild(ctx.el('div', { class: 'ur-field' }, [
      ctx.el('label', { for: 'ur-next-' + uid, text: item.nextQuestion || 'My next step' }),
      nextInput,
    ]));

    var readout = ctx.el('p', { class: 'sel-readout', 'data-ur-readout': '' });
    wrap.appendChild(readout);

    var urCrisis = (function () {
      var selfRe = /\b(kill\s+my\s*self|suicid\w*|end\s+my\s+life|want\s+to\s+die|wanna\s+die|better\s+off\s+dead|hurt\s+my\s*self|self[\s-]*harm|cut(?:ting)?\s+my\s*self|overdos\w*\s+on|hang\s+my\s*self)\b/i;
      var abuseRe = /\b((?:my\s+(?:dad|mom|father|mother|stepdad|stepmom|uncle|aunt|brother|sister|parent|coach|teacher|babysitter|neighbor)\s+(?:hits?|beats?|hurts?|abuses?|touches?|molests?)\s+me)|(?:being\s+(?:abused|beaten|molested|hurt)\s+at\s+home)|(?:hits?\s+me\s+(?:at\s+home|every\s+day|all\s+the\s+time))|(?:touched\s+me\s+(?:inappropriately|badly|where))|(?:afraid\s+to\s+go\s+home)|(?:sexually\s+abused?))\b/i;
      var othersRe = /\b(shoot\s+up\s+(?:the\s+)?school|bring\s+a\s+gun\s+to\s+school|kill\s+(?:my\s+)?(?:classmates|teacher|everyone|them)|bomb\s+(?:the\s+)?school|hurt\s+(?:my\s+)?(?:classmates|teacher|everyone)|stab\s+(?:someone|my\s+classmate|him|her|them))\b/i;
      var msg = 'You matter and help is available right now. Please talk to a trusted adult or school counselor, call or text 988 (Suicide & Crisis Lifeline), text HOME to 741741 (Crisis Text Line), or call 911 for immediate danger.';
      var box = ctx.el('div', { class: 'sel-crisis-alert', role: 'alert', 'aria-live': 'assertive', 'data-sel-crisis-alert': '', hidden: true, text: msg });
      return {
        el: box,
        check: function (raw) {
          var s = String(raw == null ? '' : raw);
          try { s = s.normalize('NFKC'); } catch (_) {}
          s = s.replace(/[\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '').replace(/[\u2018\u2019\u02bc\uFF07]/g, "'").replace(/\s+/g, ' ').trim();
          var cat = !s ? '' : selfRe.test(s) ? 'self_harm' : abuseRe.test(s) ? 'abuse_disclosure' : othersRe.test(s) ? 'harm_to_others' : '';
          if (!cat) return null;
          box.hidden = false;
          box.setAttribute('data-crisis-category', cat);
          return { flagged: true, category: cat };
        },
        clear: function () { box.hidden = true; box.removeAttribute('data-crisis-category'); },
      };
    })();
    wrap.appendChild(urCrisis.el);

    // Explicit opt-in consent box (defaulted OFF)
    var consentId = 'ur-share-' + uid;
    var consentBox = ctx.el('input', { id: consentId, type: 'checkbox', 'data-sel-share-consent': '' });
    consentBox.checked = false;
    wrap.appendChild(ctx.el('label', { class: 'sel-consent', for: consentId }, [
      consentBox,
      ctx.el('span', { text: 'Share my reflection note if I save a summary for my teacher' }),
    ]));

    var buildSharedText = function () {
      var g = String(goalInput.value || '').replace(/\s+/g, ' ').trim().slice(0, 100);
      var n = String(nextInput.value || '').replace(/\s+/g, ' ').trim().slice(0, 100);
      var parts = [];
      if (g) parts.push('Goal: ' + g);
      if (n) parts.push('Next: ' + n);
      return parts.join(' | ').slice(0, 220);
    };

    var syncConsent = function () {
      urCrisis.check((goalInput.value || '') + ' ' + (nextInput.value || ''));
      if (locked || typeof ctx.checkNote !== 'function') return;
      var shared = consentBox.checked ? buildSharedText() : '';
      ctx.checkNote('shared_note', shared ? { t: shared } : null);
    };
    consentBox.addEventListener('change', syncConsent);
    goalInput.addEventListener('input', syncConsent);
    nextInput.addEventListener('input', syncConsent);

    var doneBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-sel-done': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var labels = [];
        chosenSupports.forEach(function (id) {
          var key = String(id).replace(/[^A-Za-z0-9_]/g, '').slice(0, 24);
          if (key) ctx.support(key);
          var found = SUPPORTS.find(function (s) { return s.id === id; });
          if (found) labels.push(found.label);
        });
        if (typeof ctx.checkNote === 'function') {
          ctx.checkNote('summary', { t: labels.length ? ('Supports chosen: ' + labels.join(', ')) : 'Reflection completed (private)' });
          syncConsent();
        }
        ctx.practice('traced', consentBox.checked
          ? 'Reflection saved. Your shared note will appear if you save a summary.'
          : 'Reflection complete. Your private notes stay only on this screen.');
      } },
      text: 'Complete reflection',
    });
    wrap.appendChild(ctx.el('div', { class: 'sel-actions' }, [doneBtn]));
    ctx.root.appendChild(wrap);

    var paint = function (say) {
      var names = [];
      chipBtns.forEach(function (c) {
        var on = chosenSupports.indexOf(c.spec.id) >= 0;
        if (on) names.push(c.spec.label);
        c.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        c.btn.disabled = locked;
      });
      goalInput.disabled = locked;
      nextInput.disabled = locked;
      consentBox.disabled = locked;
      doneBtn.disabled = locked;
      var line = names.length ? ('Supports chosen: ' + names.join(', ')) : 'Select any supports that helped today.';
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);

    return {
      stop: function (fromNav) { if (fromNav === false) return; locked = true; paint(false); },
      reveal: function () { locked = true; paint(false); },
    };
  }

  // ---------------------------------------------------------------------------
  // Shared Read Aloud wrapper (delegates to ctx.readAloud; zero outer closures)
  // ---------------------------------------------------------------------------
  function selReadAloudWrapper(origRender, activityId) {
    return function (item, ctx) {
      var handle = origRender(item, ctx) || {};
      if (!ctx || typeof ctx.readAloud !== 'function') return handle;
      var root = ctx.root;
      return ctx.readAloud({
        handle: handle,
        rowClass: 'sel-read-row',
        wrapSelector: '.sel-wrap',
        anchorSelectors: ['.sel-prompt'],
        getText: function () {
          var parts = [];
          var add = function (s) {
            var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
            if (t && parts.indexOf(t) < 0) parts.push(t);
          };
          var promptEl = root && root.querySelector('.sel-prompt');
          add((promptEl && promptEl.textContent) || (item && item.prompt) || '');
          if (activityId === 'sel_first_then') {
            add('First: ' + ((item && item.firstLabel) || 'Finish my task steps'));
            add('Then: ' + ((item && item.thenLabel) || 'Take a short break or choice time'));
          } else if (activityId === 'sel_task_chunks') {
            var ckTitle = root && root.querySelector('[data-ck-title]');
            if (ckTitle && ckTitle.textContent) add(ckTitle.textContent);
            var ckProg = root && root.querySelector('[data-ck-progress]');
            if (ckProg && ckProg.textContent) add(ckProg.textContent);
            var spot = root && root.querySelector('[data-ck-spotlight-step]');
            if (spot && !spot.closest('[hidden]')) add(spot.textContent);
          } else if (activityId === 'sel_focus_timer') {
            var phaseEl = root && root.querySelector('[data-tm-phase]');
            if (phaseEl && phaseEl.textContent) add(phaseEl.textContent);
          } else if (activityId === 'sel_calm_toolkit') {
            var panels = root ? root.querySelectorAll('[data-cm-panel]') : [];
            for (var i = 0; i < panels.length; i++) {
              var p = panels[i];
              if (p.hidden) continue;
              var pid = p.getAttribute('data-cm-panel');
              if (pid === 'breath') {
                var cue = p.querySelector('[data-cm-breath-cue]');
                if (cue) add(cue.textContent);
              } else if (pid === 'ground') {
                add('5-4-3-2-1 grounding');
                var gs = p.querySelector('.sel-sub');
                if (gs) add(gs.textContent);
              } else if (pid === 'stretch') {
                add('Quiet stretch');
                var ss = p.querySelector('.sel-sub');
                if (ss) add(ss.textContent);
              } else if (pid === 'break_card') {
                var bt = p.querySelector('.cm-break-title');
                var bs = p.querySelector('.sel-sub');
                if (bt) add(bt.textContent);
                if (bs) add(bs.textContent);
              } else if (pid === 'body_check') {
                add('Body check');
                var bcs = p.querySelector('.sel-sub');
                if (bcs) add(bcs.textContent);
                var bcm = p.querySelector('[data-cm-body-match-text]');
                if (bcm && !(bcm.closest && bcm.closest('[hidden]'))) add(bcm.textContent);
              }
            }
          } else if (activityId === 'sel_udl_reflect') {
            add((item && item.goalQuestion) || 'What goal did I work on?');
            add((item && item.supportsQuestion) || 'Which learning support helped me most today?');
            add((item && item.nextQuestion) || 'My next step');
          }
          return parts.map(function (p) { return /[.!?]$/.test(p) ? p : p + '.'; }).join(' ');
        },
        // 2026-11-29: the choices that show as text right now, read after the directions, in the order on screen.
        // First/Then and Task steps: the steps of the checklist (they show their own numbers). Calm tools: the
        // strategy cards, and the steps of the card that is open. The private energy check-in is never read aloud.
        // Reflection: the supports to pick from. The focus timer has only timer buttons, so nothing is added there.
        getChoices: function () {
          if (!root) return [];
          var texts = function (sel) {
            return Array.prototype.slice.call(root.querySelectorAll(sel)).filter(function (n) { return !(n.closest && n.closest('[hidden]')); })
              .map(function (n) { return String(n.textContent || '').replace(/\s+/g, ' ').trim(); });
          };
          if (activityId === 'sel_first_then') return [{ plain: true, items: texts('[data-ft-step] .ft-step-txt') }];
          if (activityId === 'sel_task_chunks') return [{ plain: true, items: texts('[data-ck-step] .ft-step-txt') }];
          if (activityId === 'sel_calm_toolkit') {
            var calmGroups = [{ items: texts('[data-cm-tab]') }, { plain: true, items: texts('[data-cm-panel] .ft-step-txt') }];
            var bodyCueItems = texts('[data-cm-body-cue]');
            if (bodyCueItems.length) calmGroups.push({ items: bodyCueItems });
            return calmGroups;
          }
          if (activityId === 'sel_udl_reflect') return texts('[data-ur-support]');
          return [];
        },
      });
    };
  }

  function wrapSelRender(origRender, activityId) {
    var wrapped = function (item, ctx) {
      return selReadAloudWrapper(origRender, activityId)(item, ctx);
    };
    var src = '(' + selReadAloudWrapper.toString() + ')(' + origRender.toString() + ',' + JSON.stringify(activityId) + ')';
    wrapped.toString = function () { return src; };
    return wrapped;
  }

  var ADAPTERS = {
    sel_first_then: {
      id: 'sel_first_then',
      title: 'First-Then & Task Checklist',
      labels: { sel_first_then_title: 'First-Then & Task Checklist' },
      render: wrapSelRender(renderFirstThen, 'sel_first_then'),
    },
    sel_task_chunks: {
      id: 'sel_task_chunks',
      title: 'Step-by-Step Task Breakdown (Chunk It)',
      labels: { sel_task_chunks_title: 'Step-by-Step Task Breakdown' },
      render: wrapSelRender(renderTaskChunks, 'sel_task_chunks'),
    },
    sel_focus_timer: {
      id: 'sel_focus_timer',
      title: 'Visual Focus & Break Timer',
      labels: { sel_focus_timer_title: 'Visual Focus & Break Timer' },
      render: wrapSelRender(renderFocusTimer, 'sel_focus_timer'),
    },
    sel_calm_toolkit: {
      id: 'sel_calm_toolkit',
      title: 'Calm-Down Strategy Cards',
      labels: { sel_calm_toolkit_title: 'Calm-Down Strategy Cards' },
      render: wrapSelRender(renderCalmToolkit, 'sel_calm_toolkit'),
    },
    sel_udl_reflect: {
      id: 'sel_udl_reflect',
      title: 'UDL Reflection & Goal Check',
      labels: { sel_udl_reflect_title: 'UDL Reflection & Goal Check' },
      render: wrapSelRender(renderUdlReflect, 'sel_udl_reflect'),
    },
  };

  // Standard non-scored questions slot so opt-in shared_note and non-sensitive summary flow through checkNotes() cleanly.
  var PRIVACY_QUESTIONS = [
    { id: 'summary', kind: 'text', prompt: 'Toolkit summary' },
    { id: 'shared_note', kind: 'text', prompt: 'Opt-in shared reflection note' },
  ];

  // ---------------------------------------------------------------------------
  // 5 Curated Starter Toolkits (4 individual + Combined Daily EF & UDL Toolkit)
  // ---------------------------------------------------------------------------
  var STARTER_SETS = [
    {
      id: 'sel_first_then_routine',
      activity: 'sel_first_then',
      gradeBand: 'Grades K-12',
      name: 'First-Then & Independent Work Checklist',
      title: 'First-Then & Task Checklist',
      summary: 'Visual First-Then board paired with checkable work steps and a printable desk schedule.',
      suggestedGlossary: {
        First: { es: 'Primero', ar: '\u0623\u0648\u0644\u0627\u064b' },
        Then: { es: 'Despu\u00e9s', ar: '\u062b\u0645' },
        Step: { es: 'Paso', ar: '\u062e\u0637\u0648\u0629' },
        Checklist: { es: 'Lista de pasos', ar: '\u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0645\u0647\u0627\u0645' },
        Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
        Finished: { es: 'Terminado', ar: '\u0645\u0643\u062a\u0645\u0644' },
      },
      items: [{
        id: 'ft-1',
        word: 'First-Then Work Plan',
        prompt: 'Follow your First-Then board and check off each step as you finish it.',
        firstLabel: 'Finish my independent work steps',
        thenLabel: 'Take a 3-minute stretch or choice break',
        steps: [
          'Open my materials and read the directions',
          'Start with the first question or section',
          'Use a reading tool or example if I get stuck',
          'Review my work and save or turn it in',
        ],
        questions: clone(PRIVACY_QUESTIONS),
      }],
    },
    {
      id: 'sel_task_chunks_routine',
      activity: 'sel_task_chunks',
      gradeBand: 'Grades 2-12',
      name: 'Step-by-Step Task Breakdown ("Chunk It")',
      title: 'Chunk It Task Breakdown Checklist',
      summary: 'Break an assignment into 5 manageable timed steps with a Current Step Only spotlight toggle and built-in step timer.',
      suggestedGlossary: {
        Chunk: { es: 'Parte peque\u00f1a', ar: '\u062c\u0632\u0621 \u0635\u063a\u064a\u0631' },
        Step: { es: 'Paso', ar: '\u062e\u0637\u0648\u0629' },
        Goal: { es: 'Meta', ar: '\u0647\u062f\u0641' },
        Timer: { es: 'Temporizador', ar: '\u0645\u0624\u0642\u062a' },
        Focus: { es: 'Enfoque', ar: '\u062a\u0631\u0643\u064a\u0632' },
        Review: { es: 'Revisar', ar: '\u0645\u0631\u0627\u062c\u0639\u0629' },
      },
      items: [{
        id: 'ck-1',
        word: 'Chunk It Task Plan',
        prompt: 'Break your assignment into small, doable chunks. Use Current Step Only mode if you want to focus on one step at a time.',
        taskTitle: 'Independent Assignment Plan',
        defaultFocusOnly: false,
        steps: [
          { text: 'Read the directions and gather materials', minutes: 2 },
          { text: 'Underline or list the main goal of the task', minutes: 3 },
          { text: 'Complete the first half of the work', minutes: 8 },
          { text: 'Take a 1-minute quiet stretch and check pace', minutes: 1 },
          { text: 'Finish the remaining section and review my work', minutes: 5 },
        ],
        questions: clone(PRIVACY_QUESTIONS),
      }],
    },
    {
      id: 'sel_focus_break_blocks',
      activity: 'sel_focus_timer',
      gradeBand: 'Grades 2-12',
      name: 'Visual Focus & Calm Break Timer',
      title: 'Visual Focus & Break Timer',
      summary: 'Student-paced focus blocks (1 to 15 minutes) with a smooth visual bar and quiet break transitions.',
      suggestedGlossary: {
        Focus: { es: 'Enfoque', ar: '\u062a\u0631\u0643\u064a\u0632' },
        Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
        Minutes: { es: 'Minutos', ar: '\u062f\u0642\u0627\u0626\u0642' },
        Start: { es: 'Comenzar', ar: '\u0627\u0628\u062f\u0623' },
        Pause: { es: 'Pausa', ar: '\u0625\u064a\u0642\u0627\u0641 \u0645\u0624\u0642\u062a' },
        Reset: { es: 'Reiniciar', ar: '\u0625\u0639\u0627\u062f\u0629 \u0636\u0628\u0637' },
      },
      items: [{
        id: 'tm-1',
        word: 'Focus & Break Block',
        prompt: 'Pick a focus block length that feels doable, then switch to a short calm break.',
        focusMinutes: 5,
        breakMinutes: 2,
        ringOnDone: true,
        presets: [1, 3, 5, 10, 15],
        questions: clone(PRIVACY_QUESTIONS),
      }],
    },
    {
      id: 'sel_calm_reset_cards',
      activity: 'sel_calm_toolkit',
      gradeBand: 'Grades K-12',
      name: 'Calm-Down & Self-Regulation Cards',
      title: 'Calm-Down Strategy Cards',
      summary: 'Private readiness check-in plus paced breathing, 5-4-3-2-1 grounding, desk stretches, and a silent break card.',
      suggestedGlossary: {
        Calm: { es: 'Calma', ar: '\u0647\u062f\u0648\u0621' },
        Breathe: { es: 'Respirar', ar: '\u062a\u0646\u0641\u0633' },
        Stretch: { es: 'Estirar', ar: '\u062a\u0645\u062f\u062f' },
        Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
        Quiet: { es: 'Silencio', ar: '\u0647\u0627\u062f\u0626' },
        Ready: { es: 'Listo', ar: '\u062c\u0627\u0647\u0632' },
      },
      items: [{
        id: 'cm-1',
        word: 'Calm Reset Toolkit',
        prompt: 'Check in privately with your energy level, then try any strategy card that helps you reset.',
        breakMinutes: 3,
        breakCardTitle: 'May I take a short reset break?',
        breakCardText: 'I need 3 quiet minutes to reset, then I will return to my task.',
        questions: clone(PRIVACY_QUESTIONS),
      }],
    },
    {
      id: 'sel_udl_goal_check',
      activity: 'sel_udl_reflect',
      gradeBand: 'Grades 3-12',
      name: 'UDL Learning Supports & Goal Check',
      title: 'UDL Reflection & Goal Check',
      summary: 'Private goal reflection paired with toggleable UDL support chips and an explicit opt-in share box.',
      suggestedGlossary: {
        Goal: { es: 'Meta', ar: '\u0647\u062f\u0641' },
        Support: { es: 'Apoyo', ar: '\u062f\u0639\u0645' },
        Strategy: { es: 'Estrategia', ar: '\u0627\u0633\u062a\u0631\u0627\u062a\u064a\u062c\u064a\u0629' },
        Reflect: { es: 'Reflexionar', ar: '\u062a\u0623\u0645\u0644' },
        Choice: { es: 'Opci\u00f3n', ar: '\u0627\u062e\u062a\u064a\u0627\u0631' },
        Private: { es: 'Privado', ar: '\u062e\u0627\u0635' },
      },
      items: [{
        id: 'ur-1',
        word: 'UDL Goal Reflection',
        prompt: 'Take a moment to reflect on your goal and notice which learning supports helped you today.',
        goalQuestion: 'What goal did I work on?',
        supportsQuestion: 'Which learning support helped me most today?',
        nextQuestion: 'My next step',
        supportOptions: [
          { id: 'udlReadAloud', label: 'Reading aloud' },
          { id: 'udlLargePrint', label: 'Larger print' },
          { id: 'udlLineFocus', label: 'Line focus' },
          { id: 'udlChecklist', label: 'Step checklist' },
          { id: 'udlTimer', label: 'Quiet timer' },
          { id: 'udlExamples', label: 'Worked examples' },
          { id: 'udlCheckIn', label: 'Partner or teacher check-in' },
        ],
        questions: clone(PRIVACY_QUESTIONS),
      }],
    },
    {
      id: 'sel_daily_toolkit_mix',
      activity: 'mixed',
      gradeBand: 'Grades 2-12',
      name: 'Daily Executive Function & UDL Toolkit (All 4)',
      title: 'Daily Focus & UDL Student Toolkit',
      summary: 'All four private student tools in one offline file: First-Then Checklist, Focus Timer, Calm Cards, and UDL Reflection.',
      suggestedGlossary: {
        Focus: { es: 'Enfoque', ar: '\u062a\u0631\u0643\u064a\u0632' },
        Break: { es: 'Descanso', ar: '\u0627\u0633\u062a\u0631\u0627\u062d\u0629' },
        Checklist: { es: 'Lista de pasos', ar: '\u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0645\u0647\u0627\u0645' },
        Calm: { es: 'Calma', ar: '\u0647\u062f\u0648\u0621' },
        Goal: { es: 'Meta', ar: '\u0647\u062f\u0641' },
        Support: { es: 'Apoyo', ar: '\u062f\u0639\u0645' },
      },
    },
  ];

  var QUICK_BOARDS = [
    {
      id: 'sel_qb_body_check',
      quickBoard: true,
      activity: 'mixed',
      mixedTools: ['sel_calm_toolkit', 'sel_udl_reflect'],
      gradeBand: 'Grades K-12',
      name: 'Body Check / Interoception',
      title: 'Body Check & Interoception Quick Board',
      summary: 'Notice everyday body cues (fast heart, tight shoulders, butterflies, tired eyes, wiggly hands, calm breath) and pair each with a regulation choice.',
      suggestedGlossary: {
        Heart: { es: 'Coraz\u00f3n', ar: '\u0642\u0644\u0628' },
        Shoulders: { es: 'Hombros', ar: '\u0623\u0643\u062a\u0627\u0641' },
        Breath: { es: 'Respiraci\u00f3n', ar: '\u062a\u0646\u0641\u0633' },
        Tired: { es: 'Cansado', ar: '\u0645\u062a\u0639\u0628' },
        Water: { es: 'Agua', ar: '\u0645\u0627\u0621' },
        Calm: { es: 'Calma', ar: '\u0647\u0627\u062f\u0626' },
      },
      bodyCues: [
        { cue: 'Fast heart', choice: 'Take 4 slow breaths' },
        { cue: 'Tight shoulders', choice: 'Roll and drop shoulders' },
        { cue: 'Butterflies', choice: 'Drink water and pause' },
        { cue: 'Tired eyes', choice: 'Rest eyes for 1 minute' },
        { cue: 'Wiggly hands', choice: 'Wall push-ups or squeeze stress ball' },
        { cue: 'Calm breath', choice: 'Ready to keep learning' },
      ],
      calm: {
        prompt: 'Scan your body privately from head to toe, notice any body cue, and choose a matching regulation tool.',
        breakMinutes: 3,
        breakCardTitle: 'Body Check Reset Pass',
      },
      reflect: {
        goalQuestion: 'What body cues do I notice right now? (fast heart, tight shoulders, butterflies, tired eyes, wiggly hands, calm breath)',
        nextQuestion: 'Which matching regulation choice will help my body feel steady?',
        supportsText: 'Fast heart: Take 4 slow breaths, Tight shoulders: Roll and drop shoulders, Butterflies: Drink water and pause, Tired eyes: Rest eyes for 1 minute, Wiggly hands: Wall push-ups or stress ball, Calm breath: Ready to keep learning',
      },
    },
    {
      id: 'sel_qb_calming_corner',
      quickBoard: true,
      activity: 'mixed',
      mixedTools: ['sel_first_then', 'sel_calm_toolkit'],
      gradeBand: 'Grades K-12',
      name: 'Calming Corner Choices',
      title: 'Calming Corner Choices Menu',
      summary: 'Concrete offline calming menu with 8 actionable reset options ready for classroom calming corners or desk strips.',
      suggestedGlossary: {
        Breathe: { es: 'Respirar profundo', ar: '\u062a\u0646\u0641\u0633 \u0628\u0639\u0645\u0642' },
        Count: { es: 'Contar hasta 10', ar: '\u0627\u0644\u0639\u062f \u0625\u0644\u0649 10' },
        Water: { es: 'Tomar agua', ar: '\u0634\u0631\u0628 \u0627\u0644\u0645\u0627\u0621' },
        Stretch: { es: 'Estirar los brazos', ar: '\u062a\u0645\u062f\u064a\u062f \u0627\u0644\u0630\u0631\u0627\u0639\u064a\u0646' },
        Quiet: { es: 'Lectura tranquila', ar: '\u0642\u0631\u0627\u0621\u0629 \u0647\u0627\u062f\u0626\u0629' },
        Walk: { es: 'Caminata corta', ar: '\u0645\u0634\u064a \u0642\u0635\u064a\u0631' },
      },
      calmingChoices: [
        'Take 4 deep breaths',
        'Count to 10',
        'Drink water',
        'Wall push-ups',
        'Stretch arms',
        'Quiet reading',
        'Squeeze stress ball',
        'Ask for a 2-minute walk',
      ],
      firstThen: {
        firstLabel: 'Choose 1 calming corner option',
        thenLabel: 'Return to my task ready to learn',
        stepsText: [
          'Take 4 deep breaths',
          'Count to 10',
          'Drink water',
          'Wall push-ups',
          'Stretch arms',
          'Quiet reading',
          'Squeeze stress ball',
          'Ask for a 2-minute walk',
        ].join('\n'),
      },
      calm: {
        prompt: 'Pick one concrete calming corner activity from the menu, take a quiet reset, and return when ready.',
        breakMinutes: 2,
        breakCardTitle: 'Calming Corner Reset Pass',
      },
    },
  ];

  function quickBoards() {
    return clone(QUICK_BOARDS);
  }

  function findStarter(id) {
    for (var i = 0; i < STARTER_SETS.length; i++) {
      if (STARTER_SETS[i].id === id) return STARTER_SETS[i];
    }
    for (var j = 0; j < QUICK_BOARDS.length; j++) {
      if (QUICK_BOARDS[j].id === id) return QUICK_BOARDS[j];
    }
    return null;
  }

  function defaultStarterFor(activity) {
    for (var i = 0; i < STARTER_SETS.length; i++) {
      if (STARTER_SETS[i].activity === activity) return STARTER_SETS[i];
    }
    return STARTER_SETS[0];
  }

  function mixedDefaultBlocks() {
    return CORE_MIXED_ACTIVITIES.map(function (act) {
      var st = defaultStarterFor(act);
      return { activity: act, items: [clone(st.items[0])] };
    });
  }

  function quickBoardBlocksFor(qb) {
    var tools = Array.isArray(qb && qb.mixedTools) && qb.mixedTools.length ? qb.mixedTools : CORE_MIXED_ACTIVITIES;
    return tools.map(function (act) {
      var def = defaultStarterFor(act);
      var item = clone(def.items[0]);
      if (act === 'sel_calm_toolkit') {
        if (qb.calm && typeof qb.calm === 'object') Object.assign(item, clone(qb.calm));
        if (Array.isArray(qb.bodyCues) && qb.bodyCues.length) item.bodyCues = clone(qb.bodyCues);
      } else if (act === 'sel_udl_reflect' && qb.reflect && typeof qb.reflect === 'object') {
        if (qb.reflect.goalQuestion) item.goalQuestion = qb.reflect.goalQuestion;
        if (qb.reflect.nextQuestion) item.nextQuestion = qb.reflect.nextQuestion;
        if (typeof qb.reflect.supportsText === 'string' && qb.reflect.supportsText.trim()) {
          item.supportOptions = qb.reflect.supportsText.split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 10).map(function (lbl, idx) {
            return { id: 'udlCustom_' + (idx + 1), label: lbl };
          });
        }
      } else if (act === 'sel_first_then' && qb.firstThen && typeof qb.firstThen === 'object') {
        if (qb.firstThen.firstLabel) item.firstLabel = qb.firstThen.firstLabel;
        if (qb.firstThen.thenLabel) item.thenLabel = qb.firstThen.thenLabel;
        if (typeof qb.firstThen.stepsText === 'string' && qb.firstThen.stepsText.trim()) {
          item.steps = qb.firstThen.stepsText.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 12);
        }
      }
      return { activity: act, items: [item] };
    });
  }

  function normalizeGlossary(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, 80).forEach(function (k) {
      var term = str(k, 80);
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype') return;
      var map = raw[k];
      if (!map || typeof map !== 'object' || Array.isArray(map)) return;
      var kept = {};
      Object.keys(map).forEach(function (lang) {
        if (/^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps)$/.test(lang) && typeof map[lang] === 'string' && map[lang].trim()) {
          kept[lang] = str(map[lang], 180);
        }
      });
      if (Object.keys(kept).length) out[term] = kept;
    });
    return out;
  }

  function lessonFromSel(options) {
    var cfg = options && typeof options === 'object' ? options : {};
    var starter = cfg.starterId ? findStarter(cfg.starterId) : null;
    var isMixed = cfg.activity === 'mixed' || (starter && starter.activity === 'mixed') || (Array.isArray(cfg.blocks) && cfg.blocks.length > 1);
    var blocks = [];
    var activity = 'sel_first_then';

    if (isMixed) {
      var isQuickBoard = !!(starter && starter.quickBoard);
      blocks = Array.isArray(cfg.blocks) && cfg.blocks.length
        ? clone(cfg.blocks)
        : (isQuickBoard ? quickBoardBlocksFor(starter) : mixedDefaultBlocks());
      activity = 'mixed';
      if (!isQuickBoard) starter = findStarter('sel_daily_toolkit_mix');
    } else {
      activity = ACTIVITIES.indexOf(cfg.activity) >= 0 ? cfg.activity : (starter && ACTIVITIES.indexOf(starter.activity) >= 0 ? starter.activity : 'sel_first_then');
      if (!starter || starter.activity !== activity) starter = defaultStarterFor(activity);
      var items = Array.isArray(cfg.items) && cfg.items.length ? clone(cfg.items) : clone(starter.items);
      blocks = [{ activity: activity, items: items.slice(0, 8) }];
    }

    blocks = blocks.map(function (b) {
      if (ACTIVITIES.indexOf(b.activity) < 0) throw new Error('Unknown toolkit activity: ' + b.activity);
      var cleanItems = (Array.isArray(b.items) ? b.items : []).slice(0, 8).map(function (it, idx) {
        var copy = clone(it);
        copy.id = str(copy.id, 40) || (b.activity + '-' + (idx + 1));
        if (!Array.isArray(copy.questions) || !copy.questions.length) copy.questions = clone(PRIVACY_QUESTIONS);
        return copy;
      });
      return { activity: b.activity, items: cleanItems };
    }).filter(function (b) { return b.items.length > 0; });
    if (!blocks.length) throw new Error('Select at least one toolkit activity.');

    var title = str(cfg.title || (starter && starter.title) || 'Student Focus & UDL Toolkit', 80);
    var homeLanguages = Array.isArray(cfg.homeLanguages)
      ? cfg.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps)$/.test(c); })
      : [];
    var bilingualGlossary = normalizeGlossary(cfg.bilingualGlossary);
    var hasGlossary = Object.keys(bilingualGlossary).length > 0;

    var basis = JSON.stringify({
      v: VERSION,
      activity: activity,
      title: title,
      blocks: blocks,
      homeLanguages: homeLanguages,
      bilingualGlossary: bilingualGlossary,
      stationMode: !!cfg.stationMode,
    });
    var rev = 's' + fnv1a(basis);
    var lessonId = slug(title, 34) + '-' + (isMixed ? 'toolkit' : activity.replace(/^sel_/, '').replace(/_/g, '-')) + '-' + rev.slice(0, 5);

    var activityTitles = {};
    blocks.forEach(function (b) { activityTitles[b.activity] = ADAPTERS[b.activity].title; });

    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: lessonId,
      revision: rev,
      title: title,
      language: 'en',
      mode: 'practice',
      blocks: blocks,
      activityTitles: activityTitles,
      audio: {},
      images: {},
      feedback: { correct: [], retry: null },
    };
    if (homeLanguages.length) lesson.homeLanguages = homeLanguages;
    if (hasGlossary) lesson.bilingualGlossary = bilingualGlossary;
    if (cfg.stationMode === true) lesson.stationMode = true;
    if (cfg.skipStartScreen === true) lesson.skipStartScreen = true;
    var quickBoardMatch = cfg.quickBoardId ? findStarter(cfg.quickBoardId) : null;
    var quickBoardId = (quickBoardMatch && quickBoardMatch.quickBoard)
      ? quickBoardMatch.id
      : (starter && starter.quickBoard ? starter.id : '');
    if (quickBoardId) lesson.quickBoardId = quickBoardId;
    return lesson;
  }

  function resolveLoader(given) {
    if (given && typeof given.buildHtml === 'function') return given;
    if (root && root.AlloWordSoundsTakeHome && typeof root.AlloWordSoundsTakeHome.buildHtml === 'function') return root.AlloWordSoundsTakeHome;
    throw new Error('buildSelPacket needs AlloWordSoundsTakeHome loader');
  }

  function buildSelPacket(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = resolveLoader(opts.loader);
    var lesson = opts.lesson && Array.isArray(opts.lesson.blocks) ? clone(opts.lesson) : lessonFromSel(opts);
    var rawLangs = opts.homeLanguages != null ? opts.homeLanguages : lesson.homeLanguages;
    var hasLangs = Array.isArray(rawLangs) ? rawLangs.length > 0 : !!(typeof rawLangs === 'string' && rawLangs.trim());
    var rawGloss = opts.bilingualGlossary != null ? opts.bilingualGlossary : lesson.bilingualGlossary;
    var hasGloss = !!(rawGloss && typeof rawGloss === 'object' && Object.keys(rawGloss).length > 0);

    var buildOpts = {
      extraAdapters: ADAPTERS,
      readAloud: true,
      readAloudClips: opts.readAloudClips !== undefined ? (opts.readAloudClips || null) : ((root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.sel) || null),
      extraCss: EXTRA_CSS,
      labels: Object.assign({
        intro: 'This offline toolkit is here to help you plan, pace, and reset. Nothing here is graded, and personal notes stay private on this screen unless you choose to share them.',
      }, opts.labels || {}),
      qrPublicKey: opts.qrPublicKey,
      qrCrypto: opts.qrCrypto,
      stationMode: opts.stationMode === true || lesson.stationMode === true,
      homeLanguages: hasLangs ? rawLangs : undefined,
      bilingualGlossary: hasGloss ? rawGloss : undefined,
      stationBilingual: opts.stationBilingual || root.AlloPacketStationBilingual,
    };

    var baseHtml = loader.buildHtml(lesson, buildOpts);
    var cleanLearner = codeName(opts.learner || '');
    var html = cleanLearner ? withCodeName(baseHtml, cleanLearner) : baseHtml;
    var activity = lesson.blocks.length > 1 ? 'mixed' : (lesson.blocks[0] ? lesson.blocks[0].activity : 'sel_first_then');
    var plain = fileName(lesson.title, '');
    var name = fileName(lesson.title, cleanLearner);
    var bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(html).length : html.length;
    var itemCount = lesson.blocks.reduce(function (n, b) { return n + (Array.isArray(b.items) ? b.items.length : 0); }, 0);

    return {
      html: html,
      baseHtml: baseHtml,
      bytes: bytes,
      lesson: lesson,
      name: name,
      plain: plain,
      learner: cleanLearner,
      activity: activity,
      mode: 'practice',
      itemCount: itemCount,
      revision: lesson.revision,
    };
  }

  function readSelPacket(input, verifyCore) {
    var verify = verifyCore || root.AlloPacketVerify;
    var fail = function (kind, why, page) {
      return { ok: false, kind: kind, why: why, page: page || null, notes: [] };
    };
    if (!verify || typeof verify.readParts !== 'function') {
      return fail('other', 'This page could not load the file reader. Load the page again.');
    }
    var parts = verify.readParts(input);
    if (parts.refused === 'too_big') return fail('other', 'This file is larger than 60 MB.');
    if (parts.refused === 'empty') return fail('other', 'This file is empty.');
    if (parts.refused) return fail('other', 'This browser could not read the file.');
    if (parts.kind === 'results') {
      return fail('results', 'This is a results file, not a toolkit packet. Add up results reads it.', { href: 'packets-results.html', name: 'Add up results' });
    }
    if (!parts.ok || !parts.lesson) {
      return fail('other', 'This is not a packet file made with this page. Choose the .html file you saved in step 3.');
    }
    var lesson = parts.lesson;
    var manifest = parts.manifest || {};
    var blocks = Array.isArray(lesson.blocks) ? lesson.blocks.filter(function (b) { return b && typeof b.activity === 'string' && Array.isArray(b.items); }) : [];
    if (!blocks.length || !blocks.every(function (b) { return ACTIVITIES.indexOf(b.activity) >= 0; })) {
      return fail('other', 'This packet uses another activity type. Open it in the maker page that built it.', { href: 'packets.html', name: 'Packets home' });
    }
    var activity = blocks.length > 1 ? 'mixed' : blocks[0].activity;
    var homeLanguages = [];
    if (lesson.bilingual && Array.isArray(lesson.bilingual.codes)) {
      homeLanguages = lesson.bilingual.codes.map(function (c) { return String(c || '').toLowerCase(); }).filter(Boolean);
    } else if (Array.isArray(lesson.homeLanguages)) {
      homeLanguages = lesson.homeLanguages.slice();
    }
    return {
      ok: true,
      kind: 'sel',
      title: str(lesson.title || manifest.title, 80),
      activity: activity,
      blocks: clone(blocks),
      items: blocks.length === 1 ? clone(blocks[0].items) : [],
      homeLanguages: homeLanguages,
      bilingualGlossary: lesson.bilingual && lesson.bilingual.glossary && typeof lesson.bilingual.glossary === 'object' ? clone(lesson.bilingual.glossary) : {},
      stationMode: lesson.stationMode === true || manifest.stationMode === true,
      skipStartScreen: lesson.skipStartScreen === true,
      quickBoardId: (function () {
        if (typeof lesson.quickBoardId !== 'string') return '';
        var qb = findStarter(lesson.quickBoardId);
        return (qb && qb.quickBoard) ? qb.id : '';
      })(),
      qrPublicKey: (lesson.qr && typeof lesson.qr.k === 'string') ? lesson.qr.k : '',
      learner: codeName(manifest.learner || ''),
      notes: [],
    };
  }

  var api = {
    VERSION: VERSION,
    ACTIVITIES: ACTIVITIES,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    STARTER_SETS: STARTER_SETS,
    QUICK_BOARDS: QUICK_BOARDS,
    quickBoards: quickBoards,
    findStarter: findStarter,
    defaultStarterFor: defaultStarterFor,
    mixedDefaultBlocks: mixedDefaultBlocks,
    lessonFromSel: lessonFromSel,
    buildSelPacket: buildSelPacket,
    readSelPacket: readSelPacket,
    playGentleTimerRing: playGentleTimerRing,
    codeName: codeName,
    withCodeName: withCodeName,
    fileName: fileName,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketSel = api;
})(typeof window !== 'undefined' ? window : globalThis);
