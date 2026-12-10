// Interactive Visual Math Manipulative Packets builder, K-8 starter sets, and self-contained student adapters.
// Plain UMD script for browser pages (window.AlloPacketManipulatives) and Node (module.exports).
// Six pure DOM/CSS/SVG manipulatives: Base-Ten Blocks, Fraction Bars, Interactive Number Line, Balance-Scale Equations, Interactive Clock & Elapsed Time, and Area Model & Multiplication Arrays.
// Deterministic local builder: no network calls, no browser storage, no markup strings.
(function (root) {
  'use strict';

  var VERSION = 1;
  var ACTIVITIES = ['manip_base_ten', 'manip_fraction_bars', 'manip_number_line', 'manip_balance_scale', 'manip_clock', 'manip_area_model'];

  var EXTRA_CSS = [
    '.mn-wrap{display:grid;gap:14px}',
    '.mn-wrap>*{min-width:0}',
    '.mn-prompt{margin:0;font-size:1.2rem;font-weight:700;line-height:1.4}',
    '.mn-sub{margin:0;color:var(--muted);font-size:.95rem}',
    '.mn-readout{margin:0;padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--soft);font-weight:700;font-size:1.05rem;font-variant-numeric:tabular-nums}',
    '.mn-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.mn-actions button{min-height:44px}',
    '.mn-hint-box{padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:var(--soft);font-size:.95rem}',
    '.mn-hint-box[hidden]{display:none}',
    /* Base-Ten Blocks */
    '.b10-mat{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}',
    '.b10-col{display:flex;flex-direction:column;gap:8px;padding:12px;border:2px solid var(--line);border-radius:14px;background:var(--card)}',
    '.b10-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px}',
    '.b10-title{font-weight:700;font-size:1rem;margin:0}',
    '.b10-count{font-weight:700;color:var(--accent);font-variant-numeric:tabular-nums}',
    '.b10-tray{min-height:92px;padding:8px;border-radius:10px;border:1px dashed var(--line);background:var(--soft);display:flex;flex-wrap:wrap;align-content:flex-start;gap:6px}',
    '.b10-tray:empty{align-content:center}',
    '.b10-tray:empty::after{content:"Tap + 1 below";color:var(--muted);font-size:.84rem;font-weight:600;margin:auto}',
    '.b10-flat{width:64px;height:64px;border-radius:4px;border:2px solid var(--accent);background:repeating-linear-gradient(0deg,transparent,transparent 5px,var(--accent) 5px,var(--accent) 6px),repeating-linear-gradient(90deg,transparent,transparent 5px,var(--accent) 5px,var(--accent) 6px);background-color:var(--card)}',
    '.b10-rod{width:12px;height:64px;border-radius:3px;border:2px solid var(--accent);background:repeating-linear-gradient(0deg,transparent,transparent 5px,var(--accent) 5px,var(--accent) 6px);background-color:var(--card)}',
    '.b10-cube{width:14px;height:14px;border-radius:3px;border:2px solid var(--accent);background:var(--accent)}',
    '.b10-ctrls{display:flex;gap:8px;margin-top:auto}',
    '.b10-ctrls button{flex:1;min-height:44px;font-weight:700}',
    '.b10-trades{display:flex;flex-wrap:wrap;gap:8px}',
    '.b10-trades button{min-height:44px;font-size:.92rem}',
    /* Fraction Bars */
    '.fb-ref-list{display:grid;gap:8px}',
    '.fb-bar-block{display:grid;gap:6px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--soft)}',
    '.fb-bar-label{margin:0;font-size:.92rem;font-weight:700;color:var(--muted)}',
    '.fb-strip{display:flex;width:100%;min-height:52px;border:2px solid var(--ink);border-radius:10px;overflow:hidden;background:var(--card)}',
    '.fb-part{flex:1 1 0;min-width:0;min-height:48px;border:0;border-inline-end:1.5px solid var(--line);border-radius:0;padding:4px 1px;background:var(--card);color:var(--ink);font-size:clamp(.62rem,2vw,.86rem);font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;white-space:nowrap}',
    '@media (max-width:480px){.fb-part{font-size:.66rem;padding:2px 0}}',
    '.fb-part:last-child{border-inline-end:0}',
    '.fb-part[aria-pressed=true],.fb-part.fb-on{background:var(--accent);color:var(--accent-ink);outline:none}',
    '.fb-part:focus-visible,.fb-part[aria-pressed=true]:focus-visible{outline:3px solid var(--focus);outline-offset:-3px}',
    '.fb-part-static{cursor:default}',
    '.fb-denoms{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
    '.fb-denoms button{min-height:44px;min-width:44px;padding:6px 12px;font-weight:700}',
    '.fb-denoms button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);outline:none}',
    '.fb-denoms button:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.fb-cmp-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}',
    '.fb-cmp-row button{min-height:52px;min-width:72px;font-size:1.35rem;font-weight:700}',
    '.fb-cmp-row button[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);outline:none}',
    '.fb-cmp-row button:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    /* Interactive Number Line */
    '.nl-stage{padding:14px 12px 12px;border:2px solid var(--line);border-radius:14px;background:var(--card);min-width:0;max-width:100%}',
    '.nl-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:4px;max-width:100%}',
    '.nl-hops-trail{display:flex;flex-wrap:wrap;gap:6px;min-height:28px;margin-bottom:8px;align-items:center}',
    '.nl-hop-pill{padding:2px 9px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);font-size:.86rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.nl-track-wrap{position:relative;padding:10px 24px 8px;width:100%;box-sizing:border-box}',
    '.nl-arcs{position:relative;height:38px;width:100%;margin-bottom:4px;pointer-events:none}',
    '.nl-arc{position:absolute;bottom:0;height:24px;border:2.5px solid var(--accent);border-bottom:0;border-radius:999px 999px 0 0;box-sizing:border-box;display:flex;align-items:flex-start;justify-content:center}',
    '.nl-arc-neg{border-style:dashed}',
    '.nl-arc-lbl{transform:translateY(-14px);font-size:.74rem;font-weight:700;padding:0 4px;border-radius:999px;background:var(--card);color:var(--accent);white-space:nowrap;font-variant-numeric:tabular-nums}',
    '.nl-rail{position:relative;height:6px;border-radius:4px;background:var(--ink)}',
    '.nl-marker{position:absolute;top:-11px;width:28px;height:28px;margin-left:-14px;border-radius:999px;border:3px solid var(--card);background:var(--accent);box-shadow:0 0 0 2px var(--accent);transition:left .14s ease}',
    '.nl-start-dot{position:absolute;top:-5px;width:16px;height:16px;margin-left:-8px;border-radius:999px;border:2px solid var(--ink);background:var(--card)}',
    '.nl-stops{position:relative;width:100%;height:56px;margin-top:14px}',
    '.nl-stop{position:absolute;top:0;transform:translateX(-50%);min-width:36px;min-height:48px;padding:6px 3px;border:1.5px solid transparent;border-radius:8px;background:transparent;color:var(--ink);font-size:.82rem;font-weight:700;font-variant-numeric:tabular-nums;display:flex;flex-direction:column;align-items:center;gap:4px}',
    '.nl-stop::before{content:"";display:block;width:2px;height:10px;background:var(--ink)}',
    '.nl-stop[aria-pressed=true]{border-color:var(--accent);background:var(--soft);color:var(--accent);outline:none}',
    '.nl-stop:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.nl-hop-btns{display:flex;flex-wrap:wrap;gap:8px}',
    '.nl-hop-btns button{min-height:44px;min-width:58px;font-weight:700;font-variant-numeric:tabular-nums}',
    /* Balance-Scale Equations */
    '.bal-stage{padding:16px 12px 12px;border:2px solid var(--line);border-radius:14px;background:var(--card);display:grid;gap:12px}',
    '.bal-eq{margin:0;text-align:center;font-size:1.55rem;font-weight:700;letter-spacing:.02em;font-variant-numeric:tabular-nums}',
    '.bal-beam-wrap{display:grid;justify-items:center;gap:4px;padding:8px 0}',
    '.bal-beam{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:end;padding-bottom:10px;border-bottom:6px solid var(--ink);transition:transform .16s ease}',
    '.bal-beam[data-tilt="left"]{transform:rotate(-3deg)}',
    '.bal-beam[data-tilt="right"]{transform:rotate(3deg)}',
    '.bal-pan{min-height:92px;padding:10px;border:2px solid var(--line);border-radius:12px;background:var(--soft);display:flex;flex-direction:column;gap:8px}',
    '.bal-pan-label{margin:0;font-size:.85rem;font-weight:700;color:var(--muted);text-align:center}',
    '.bal-items{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;min-height:48px}',
    '.bal-xbox{min-width:40px;height:40px;padding:0 10px;border-radius:8px;border:2.5px solid var(--accent);background:var(--accent);color:var(--accent-ink);font-weight:700;font-size:1.05rem;display:inline-flex;align-items:center;justify-content:center}',
    '.bal-unit{min-width:26px;height:26px;padding:0 6px;border-radius:6px;border:2px solid var(--ink);background:var(--card);color:var(--ink);font-weight:700;font-size:.82rem;display:inline-flex;align-items:center;justify-content:center}',
    '.bal-unit-neg{border-style:dashed;color:var(--warn)}',
    '.bal-fulcrum{width:0;height:0;border-left:18px solid transparent;border-right:18px solid transparent;border-bottom:24px solid var(--ink)}',
    '.bal-ops{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}',
    '.bal-ops button{min-height:44px;font-weight:700}',
    '.bal-log{margin:0;padding:8px 12px;list-style:none;border-radius:10px;background:var(--soft);border:1px solid var(--line);display:flex;flex-wrap:wrap;gap:6px 12px;font-size:.9rem;font-variant-numeric:tabular-nums}',
    '.bal-solve-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center}',
    '.bal-solve-row input{width:96px;min-height:44px;text-align:center;font-size:1.15rem;font-weight:700}',
    /* Interactive Clock & Elapsed Time */
    '.clk-stage{padding:14px 12px;border:2px solid var(--line);border-radius:14px;background:var(--card);display:grid;justify-items:center;gap:12px}',
    '.clk-stage:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.clk-svg{width:min(220px,100%);height:auto;display:block}',
    '.clk-dial{fill:var(--card);stroke:var(--ink);stroke-width:4}',
    '.clk-mark-hr{stroke:var(--ink);stroke-width:3;stroke-linecap:round}',
    '.clk-mark-min{stroke:var(--muted);stroke-width:1.4;stroke-linecap:round}',
    '.clk-num{fill:var(--ink);font-size:16px;font-weight:700;font-family:inherit}',
    '.clk-hand-hour{stroke:var(--ink);stroke-width:6.5;stroke-linecap:round}',
    '.clk-hand-min{stroke:var(--accent);stroke-width:4;stroke-linecap:round}',
    '.clk-pivot{fill:var(--ink)}',
    '.clk-digital-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center}',
    '.clk-digital{margin:0;padding:8px 16px;border-radius:10px;border:2px solid var(--ink);background:var(--soft);font-size:1.45rem;font-weight:700;letter-spacing:.04em;font-variant-numeric:tabular-nums}',
    '.clk-digital[hidden]{display:none}',
    '.clk-hops{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}',
    '.clk-hops button{min-width:48px;min-height:44px;padding:6px 11px;font-weight:700;font-variant-numeric:tabular-nums}',
    '.clk-trail{display:flex;flex-wrap:wrap;gap:6px;min-height:26px;align-items:center;justify-content:center}',
    '.clk-pill{padding:2px 9px;border-radius:999px;border:1.5px solid var(--accent);background:var(--soft);font-size:.84rem;font-weight:700;font-variant-numeric:tabular-nums}',
    /* Area Model & Multiplication Arrays */
    '.am-stage{padding:14px 12px;border:2px solid var(--line);border-radius:14px;background:var(--card);display:grid;gap:12px}',
    '.am-eq{margin:0;text-align:center;font-size:1.35rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.am-ctrls{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;align-items:center}',
    '.am-dim-grp{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border:1.5px solid var(--line);border-radius:10px;background:var(--soft)}',
    '.am-dim-lbl{font-weight:700;font-size:.94rem;min-width:74px;text-align:center;font-variant-numeric:tabular-nums}',
    '.am-dim-grp button{min-width:44px;min-height:44px;font-weight:700;font-size:1.05rem}',
    '.am-grid-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;display:flex;justify-content:center}',
    '.am-grid{display:grid;gap:3px;padding:6px;border:2px solid var(--ink);border-radius:10px;background:var(--soft)}',
    '.am-cell{width:36px;height:36px;min-width:36px;min-height:36px;padding:0;border:1.5px solid var(--line);border-radius:5px;background:var(--card);color:var(--ink);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:.72rem;font-weight:700}',
    '.am-cell[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}',
    '.am-cell:focus-visible{outline:3px solid var(--focus);outline-offset:1px}',
    '.am-split-wrap{display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:stretch}',
    '.am-side-dim{display:flex;align-items:center;justify-content:center;padding:0 10px;font-size:1.25rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.am-split-main{display:grid;gap:6px;min-width:0}',
    '.am-top-dims{display:flex;gap:8px;align-items:center;font-size:1.05rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.am-top-part{text-align:center;padding:2px 6px;border-bottom:2px solid var(--ink)}',
    '.am-boxes{display:flex;gap:8px;align-items:stretch;flex-wrap:wrap}',
    '.am-box{min-width:130px;padding:12px;border:2px solid var(--ink);border-radius:10px;background:var(--soft);display:grid;gap:8px;justify-items:center}',
    '.am-box[data-state="ok"]{border-color:var(--accent)}',
    '.am-box[data-state="retry"]{border-style:dashed}',
    '.am-box-title{margin:0;font-weight:700;font-size:.96rem;text-align:center;font-variant-numeric:tabular-nums}',
    '.am-box input,.am-sum-row input{width:96px;min-height:44px;text-align:center;font-size:1.15rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '.am-sum-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;font-size:1.08rem;font-weight:700;font-variant-numeric:tabular-nums}',
    '@media (prefers-reduced-motion:reduce){.nl-marker,.bal-beam{transition:none}}',
    '@media (forced-colors:active){.b10-flat,.b10-rod,.b10-cube,.fb-part[aria-pressed=true],.fb-part.fb-on,.fb-denoms button[aria-pressed=true],.fb-cmp-row button[aria-pressed=true],.nl-stop[aria-pressed=true],.nl-marker,.bal-xbox,.am-cell[aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText;border-color:CanvasText}.fb-strip,.b10-col,.nl-stage,.bal-stage,.bal-pan,.clk-stage,.clk-digital,.am-stage,.am-grid,.am-box{border:2px solid CanvasText}.clk-dial{fill:Canvas;stroke:CanvasText}.clk-mark-hr,.clk-mark-min,.clk-hand-hour{stroke:CanvasText}.clk-hand-min{stroke:Highlight}.clk-num,.clk-pivot{fill:CanvasText}.nl-rail{background:CanvasText}.bal-beam{border-bottom-color:CanvasText}.bal-fulcrum{border-bottom-color:CanvasText}[data-read-aloud-btn][aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText;border:2px solid Highlight}}',
    '.mn-read-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '[data-read-aloud-btn]{min-height:44px;min-width:44px;padding:6px 12px;font-size:.92rem;border-radius:10px}',
    '[data-read-aloud-btn][aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '[data-read-aloud-btn]:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '@media print{.mn-actions button,.mn-read-row,[data-read-aloud-btn],.b10-ctrls,.b10-trades,.fb-denoms,.nl-hop-btns,.bal-ops,.clk-hops,.clk-digital-row button,.am-ctrls{display:none!important}}',
  ].join('\n');

  function str(v, max) {
    var s = v == null ? '' : String(v);
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      out += (c < 32 || c === 127) ? ' ' : s.charAt(i);
    }
    return out.replace(/\s+/g, ' ').trim().slice(0, max || 240);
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
    if (!s && raw) s = 'math-manipulatives-' + fnv1a(raw);
    return (s || 'math-manipulatives').slice(0, max || 44).replace(/-+$/, '') || 'math-manipulatives';
  }

  function codeName(raw) {
    return str(raw, 40);
  }

  function fileName(title, mode, learner) {
    var base = slug(title, 44) + (mode === 'probe' ? '-check' : '');
    var who = learner ? '__' + slug(learner, 24) : '';
    return base + who + '.html';
  }

  function withCodeName(html, learner) {
    if (typeof html !== 'string') return html;
    var clean = codeName(learner);
    var tag = '<script type="application/json" id="packet-manifest">';
    var start = html.indexOf(tag);
    if (start < 0) return html;
    var bodyStart = start + tag.length;
    var end = html.indexOf('</script>', bodyStart);
    if (end < 0) return html;
    try {
      var obj = JSON.parse(html.slice(bodyStart, end), function (k, v) {
        return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v;
      });
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return html;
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
  // Adapter 1: Base-Ten Blocks (manip_base_ten)
  // ---------------------------------------------------------------------------
  function renderBaseTen(item, ctx) {
    var maxH = 9, maxT = 20, maxO = 20;
    var init = item.start && typeof item.start === 'object' ? item.start : {};
    var state = {
      h: Math.max(0, Math.min(maxH, Math.floor(Number(init.hundreds) || 0))),
      t: Math.max(0, Math.min(maxT, Math.floor(Number(init.tens) || 0))),
      o: Math.max(0, Math.min(maxO, Math.floor(Number(init.ones) || 0))),
    };
    var exact = item.match === 'exact';
    var hideTotal = !!ctx.check || item.hideTotal !== false;
    var targetVal = Math.max(0, Math.floor(Number(item.targetValue != null ? item.targetValue : item.target) || 0));
    var targetH = item.targetBlocks ? Math.floor(Number(item.targetBlocks.hundreds) || 0) : Math.floor(targetVal / 100);
    var targetT = item.targetBlocks ? Math.floor(Number(item.targetBlocks.tens) || 0) : Math.floor((targetVal % 100) / 10);
    var targetO = item.targetBlocks ? Math.floor(Number(item.targetBlocks.ones) || 0) : (targetVal % 10);
    var locked = false;

    var totalOf = function () { return state.h * 100 + state.t * 10 + state.o; };
    var wrap = ctx.el('div', { class: 'mn-wrap', 'data-manip': 'base_ten' });
    wrap.appendChild(ctx.el('p', { class: 'mn-prompt', 'data-mn-prompt': '', text: item.prompt || ('Build ' + targetVal + ' with base-ten blocks.') }));
    if (exact && !ctx.check) {
      wrap.appendChild(ctx.el('p', { class: 'mn-sub', text: 'Use regrouping so each column has the standard place-value count (fewer than 10 tens and fewer than 10 ones).' }));
    }
    // 2026-11-29: the readout is not a live region. Every change a student makes is sent to ctx.announce with the same
    // sentence, so a live readout made a screen reader say it twice. The same holds for the other five readouts here.
    var readout = ctx.el('p', { class: 'mn-readout', 'data-b10-readout': '' });
    wrap.appendChild(readout);

    var mat = ctx.el('div', { class: 'b10-mat' });
    var colRefs = {};
    var cols = [
      { key: 'h', label: 'Hundreds (100)', cls: 'b10-flat', max: maxH, singular: 'hundred', plural: 'hundreds' },
      { key: 't', label: 'Tens (10)', cls: 'b10-rod', max: maxT, singular: 'ten', plural: 'tens' },
      { key: 'o', label: 'Ones (1)', cls: 'b10-cube', max: maxO, singular: 'one', plural: 'ones' },
    ];
    cols.forEach(function (c) {
      var countEl = ctx.el('span', { class: 'b10-count', 'data-b10-count': c.key, text: '0' });
      var tray = ctx.el('div', { class: 'b10-tray', 'data-b10-tray': c.key, 'aria-hidden': 'true' });
      var minusBtn = ctx.el('button', {
        type: 'button',
        'data-b10-dec': c.key,
        'aria-label': 'Remove 1 ' + c.singular,
        on: { click: function () { if (locked || state[c.key] <= 0) return; state[c.key]--; paint(true); } },
        text: '\u2212 1',
      });
      var plusBtn = ctx.el('button', {
        type: 'button',
        'data-b10-inc': c.key,
        'aria-label': 'Add 1 ' + c.singular,
        on: { click: function () { if (locked || state[c.key] >= c.max) return; state[c.key]++; paint(true); } },
        text: '+ 1',
      });
      var box = ctx.el('div', { class: 'b10-col', 'data-b10-col': c.key }, [
        ctx.el('div', { class: 'b10-head' }, [ctx.el('p', { class: 'b10-title', text: c.label }), countEl]),
        tray,
        ctx.el('div', { class: 'b10-ctrls' }, [minusBtn, plusBtn]),
      ]);
      colRefs[c.key] = { spec: c, countEl: countEl, tray: tray, minusBtn: minusBtn, plusBtn: plusBtn };
      mat.appendChild(box);
    });
    wrap.appendChild(mat);

    var tradeO2T = ctx.el('button', {
      type: 'button',
      'data-b10-trade': 'o2t',
      on: { click: function () {
        if (locked || state.o < 10 || state.t >= maxT) return;
        state.o -= 10; state.t += 1;
        ctx.support('regroup');
        paint(true);
      } },
      text: 'Trade 10 ones \u2192 1 ten',
    });
    var breakT2O = ctx.el('button', {
      type: 'button',
      'data-b10-trade': 't2o',
      on: { click: function () {
        if (locked || state.t < 1 || state.o + 10 > maxO) return;
        state.t -= 1; state.o += 10;
        ctx.support('regroup');
        paint(true);
      } },
      text: 'Break 1 ten \u2192 10 ones',
    });
    var tradeT2H = ctx.el('button', {
      type: 'button',
      'data-b10-trade': 't2h',
      on: { click: function () {
        if (locked || state.t < 10 || state.h >= maxH) return;
        state.t -= 10; state.h += 1;
        ctx.support('regroup');
        paint(true);
      } },
      text: 'Trade 10 tens \u2192 1 hundred',
    });
    var breakH2T = ctx.el('button', {
      type: 'button',
      'data-b10-trade': 'h2t',
      on: { click: function () {
        if (locked || state.h < 1 || state.t + 10 > maxT) return;
        state.h -= 1; state.t += 10;
        ctx.support('regroup');
        paint(true);
      } },
      text: 'Break 1 hundred \u2192 10 tens',
    });
    if (item.allowRegroup !== false) {
      wrap.appendChild(ctx.el('div', { class: 'b10-trades', role: 'group', 'aria-label': 'Regrouping trades' }, [tradeO2T, breakT2O, tradeT2H, breakH2T]));
    }

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-b10-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-b10-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-b10-reset': '',
      on: { click: function () {
        if (locked) return;
        state.h = Math.max(0, Math.min(maxH, Math.floor(Number(init.hundreds) || 0)));
        state.t = Math.max(0, Math.min(maxT, Math.floor(Number(init.tens) || 0)));
        state.o = Math.max(0, Math.min(maxO, Math.floor(Number(init.ones) || 0)));
        paint(true);
      } },
      text: 'Reset blocks',
    });

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var val = totalOf();
        var summary = val + ' (' + state.h + 'H ' + state.t + 'T ' + state.o + 'O)';
        if (ctx.check) {
          ctx.answer(summary);
          return;
        }
        var ok = exact
          ? (state.h === targetH && state.t === targetT && state.o === targetO)
          : (val === targetVal);
        var retryMsg = 'Check your hundreds, tens, and ones columns and try again.';
        if (!ok && exact && val === targetVal) {
          retryMsg = 'Your blocks match the target value, but they are not regrouped yet. Use a Trade button so each column has fewer than 10 blocks.';
        } else if (!ok && val < targetVal) {
          retryMsg = 'Your mat needs more value. Check your hundreds, tens, and ones columns, add blocks, and try again.';
        } else if (!ok && val > targetVal) {
          retryMsg = 'Your mat has too much value. Check your hundreds, tens, and ones columns, remove blocks, and try again.';
        }
        var targetLabel = targetVal + ' (' + targetH + ' hundreds, ' + targetT + ' tens, ' + targetO + ' ones)';
        ctx.answer(summary, ok, {
          correctText: 'Right! Your blocks show ' + val + '.',
          retryText: retryMsg,
          missedText: 'Target model: ' + targetLabel + '.',
        });
      } },
      text: ctx.check ? 'Submit blocks' : 'Check blocks',
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, resetBtn, hintBtn, exampleBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var paint = function (say) {
      cols.forEach(function (c) {
        var r = colRefs[c.key];
        var n = state[c.key];
        r.countEl.textContent = String(n);
        r.minusBtn.disabled = locked || n <= 0;
        r.plusBtn.disabled = locked || n >= c.max;
        while (r.tray.firstChild) r.tray.removeChild(r.tray.firstChild);
        for (var i = 0; i < n; i++) r.tray.appendChild(ctx.el('span', { class: c.cls }));
      });
      tradeO2T.disabled = locked || state.o < 10 || state.t >= maxT;
      breakT2O.disabled = locked || state.t < 1 || state.o + 10 > maxO;
      tradeT2H.disabled = locked || state.t < 10 || state.h >= maxH;
      breakH2T.disabled = locked || state.h < 1 || state.t + 10 > maxT;
      resetBtn.disabled = locked;
      submitBtn.disabled = locked;
      var activeEl = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeEl && activeEl.disabled && ctx.root.contains(activeEl) && !locked) {
        var nextFocus = activeEl.getAttribute('data-b10-dec') ? colRefs[activeEl.getAttribute('data-b10-dec')].plusBtn
          : activeEl.getAttribute('data-b10-inc') ? colRefs[activeEl.getAttribute('data-b10-inc')].minusBtn
          : submitBtn;
        try { if (nextFocus && !nextFocus.disabled) nextFocus.focus(); else submitBtn.focus(); } catch (_) {}
      }
      var showTotal = !hideTotal || (locked && !ctx.check);
      var line = showTotal
        ? ('Total shown: ' + totalOf() + ' (' + state.h + ' hundreds, ' + state.t + ' tens, ' + state.o + ' ones)')
        : ('Mat: ' + state.h + ' hundreds, ' + state.t + ' tens, ' + state.o + ' ones');
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check) {
          state.h = targetH;
          state.t = targetT;
          state.o = targetO;
        }
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 2: Fraction Bars (manip_fraction_bars)
  // ---------------------------------------------------------------------------
  function renderFractionBars(item, ctx) {
    var mode = item.task === 'compare' ? 'compare' : item.task === 'add' ? 'add' : 'build';
    var denoms = Array.isArray(item.denominators) && item.denominators.length ? item.denominators.slice() : [2, 3, 4, 6, 8, 12];
    var denom = denoms.indexOf(Number(item.startDenom)) >= 0 ? Number(item.startDenom) : denoms[0];
    var shaded = [];
    var chosenCmp = '';
    var locked = false;

    var targetNum = Math.max(0, Math.floor(Number(item.targetNum) || 0));
    var targetDen = Math.max(1, Math.floor(Number(item.targetDen) || 1));
    var matchMode = item.match === 'exact' ? 'exact' : 'equivalent';

    var wrap = ctx.el('div', { class: 'mn-wrap', 'data-manip': 'fraction_bars' });
    wrap.appendChild(ctx.el('p', { class: 'mn-prompt', 'data-mn-prompt': '', text: item.prompt || ('Shade ' + targetNum + '/' + targetDen + ' on the fraction bar.') }));

    var buildStaticBar = function (labelText, num, den) {
      var strip = ctx.el('div', { class: 'fb-strip', role: 'img', 'aria-label': labelText + ': ' + num + ' of ' + den + ' parts shaded' });
      for (var i = 0; i < den; i++) {
        strip.appendChild(ctx.el('span', { class: 'fb-part fb-part-static' + (i < num ? ' fb-on' : ''), text: '1/' + den }));
      }
      return ctx.el('div', { class: 'fb-bar-block', 'data-fb-ref': '' }, [
        ctx.el('p', { class: 'fb-bar-label', text: labelText }),
        strip,
      ]);
    };

    if (Array.isArray(item.referenceBars) && item.referenceBars.length) {
      var refList = ctx.el('div', { class: 'fb-ref-list' });
      item.referenceBars.forEach(function (rb) {
        if (!rb || !(Number(rb.den) > 0)) return;
        refList.appendChild(buildStaticBar(rb.label || (rb.num + '/' + rb.den), Math.floor(Number(rb.num) || 0), Math.floor(Number(rb.den))));
      });
      wrap.appendChild(refList);
    }

    var readout = ctx.el('p', { class: 'mn-readout', 'data-fb-readout': '' });
    wrap.appendChild(readout);

    var denomBtns = [];
    var workStrip = ctx.el('div', { class: 'fb-strip', role: 'group', 'aria-label': 'Interactive fraction bar', 'data-fb-strip': '' });
    var cmpBtns = [];

    if (mode === 'compare') {
      var cmpRow = ctx.el('div', { class: 'fb-cmp-row', role: 'group', 'aria-label': 'Choose comparison symbol' });
      [
        { sym: '<', label: 'Less than (<)' },
        { sym: '=', label: 'Equal to (=)' },
        { sym: '>', label: 'Greater than (>)' },
      ].forEach(function (opt) {
        var b = ctx.el('button', {
          type: 'button',
          'data-fb-cmp': opt.sym,
          'aria-label': opt.label,
          'aria-pressed': 'false',
          on: { click: function () {
            if (locked) return;
            chosenCmp = opt.sym;
            paint(true);
          } },
          text: opt.sym,
        });
        cmpBtns.push(b);
        cmpRow.appendChild(b);
      });
      wrap.appendChild(cmpRow);
    } else {
      if (denoms.length > 1) {
        var denomRow = ctx.el('div', { class: 'fb-denoms', role: 'group', 'aria-label': 'Choose denominator bar size' }, [
          ctx.el('span', { class: 'fb-bar-label', text: 'Bar size:' }),
        ]);
        denoms.forEach(function (d) {
          var db = ctx.el('button', {
            type: 'button',
            'data-fb-denom': String(d),
            'aria-pressed': String(d === denom),
            on: { click: function () {
              if (locked || denom === d) return;
              denom = d;
              shaded = [];
              paint(true);
            } },
            text: '1/' + d,
          });
          denomBtns.push(db);
          denomRow.appendChild(db);
        });
        wrap.appendChild(denomRow);
      }
      wrap.appendChild(ctx.el('div', { class: 'fb-bar-block' }, [
        ctx.el('p', { class: 'fb-bar-label', text: 'Your bar (tap or press Space on parts to shade)' }),
        workStrip,
      ]));
    }

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-fb-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-fb-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    var clearBtn = mode === 'compare' ? null : ctx.el('button', {
      type: 'button',
      'data-fb-clear': '',
      on: { click: function () { if (locked) return; shaded = []; paint(true); } },
      text: 'Clear shading',
    });

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        if (mode === 'compare') {
          if (!chosenCmp) {
            var cmpMsg = 'Choose <, =, or > first.';
            if (typeof ctx.feedback === 'function') ctx.feedback(cmpMsg);
            else { readout.textContent = cmpMsg; ctx.announce(cmpMsg); }
            return;
          }
          if (ctx.check) { ctx.answer(chosenCmp); return; }
          var wantSym = String(item.targetSymbol || item.target || '=');
          var okCmp = chosenCmp === wantSym;
          ctx.answer(chosenCmp, okCmp, {
            correctText: 'Right! ' + (item.word || 'Comparison') + ' uses ' + wantSym + '.',
            retryText: 'Compare the shaded lengths on both bars and try again.',
            missedText: 'The matching symbol is ' + wantSym + '.',
          });
          return;
        }
        var num = shaded.length;
        var ansStr = num + '/' + denom;
        if (ctx.check) { ctx.answer(ansStr); return; }
        var ok;
        if (matchMode === 'exact') {
          ok = num === targetNum && denom === targetDen;
        } else {
          ok = num * targetDen === targetNum * denom;
          if (ok && item.forbidDenom && denom === Number(item.forbidDenom)) ok = false;
        }
        var retryText = 'You shaded ' + num + '/' + denom + '. Check how it lines up with the target and try again.';
        if (!ok && item.forbidDenom && denom === Number(item.forbidDenom) && num * targetDen === targetNum * denom) {
          retryText = 'You shaded ' + num + '/' + denom + '. Pick a different bar size to build an equivalent fraction.';
        }
        ctx.answer(ansStr, ok, {
          correctText: 'Right! ' + ansStr + ' matches the target fraction.',
          retryText: retryText,
          missedText: 'One matching fraction is ' + targetNum + '/' + targetDen + '.',
        });
      } },
      text: ctx.check ? 'Submit answer' : 'Check fraction',
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, clearBtn, hintBtn, exampleBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var paint = function (say, focusIdx) {
      if (mode === 'compare') {
        cmpBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.getAttribute('data-fb-cmp') === chosenCmp));
          b.disabled = locked;
        });
        var cmpLine = chosenCmp ? ('Selected comparison: ' + chosenCmp) : 'Select <, =, or > to compare the two bars.';
        readout.textContent = cmpLine;
        submitBtn.disabled = locked;
        if (say) ctx.announce(cmpLine);
        return;
      }
      denomBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', String(Number(b.getAttribute('data-fb-denom')) === denom));
        b.disabled = locked;
      });
      while (workStrip.firstChild) workStrip.removeChild(workStrip.firstChild);
      var partBtns = [];
      for (var i = 0; i < denom; i++) {
        (function (idx) {
          var on = shaded.indexOf(idx) >= 0;
          var pb = ctx.el('button', {
            type: 'button',
            class: 'fb-part',
            'data-fb-part': String(idx),
            'aria-pressed': on ? 'true' : 'false',
            'aria-label': 'Part ' + (idx + 1) + ' of ' + denom + (on ? ', shaded' : ', unshaded'),
            on: {
              click: function () {
                if (locked) return;
                var pos = shaded.indexOf(idx);
                if (pos >= 0) shaded.splice(pos, 1); else shaded.push(idx);
                paint(true, idx);
              },
              keydown: function (e) {
                if (e.key === 'ArrowRight' && idx + 1 < partBtns.length) { e.preventDefault(); partBtns[idx + 1].focus(); }
                else if (e.key === 'ArrowLeft' && idx > 0) { e.preventDefault(); partBtns[idx - 1].focus(); }
              },
            },
            text: '1/' + denom,
          });
          pb.disabled = locked;
          partBtns.push(pb);
          workStrip.appendChild(pb);
        })(i);
      }
      if (typeof focusIdx === 'number' && partBtns[focusIdx] && !locked) {
        try { partBtns[focusIdx].focus(); } catch (_) {}
      }
      if (clearBtn) clearBtn.disabled = locked || shaded.length === 0;
      submitBtn.disabled = locked;
      var activeFb = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeFb && activeFb.disabled && ctx.root.contains(activeFb) && !locked) {
        try { (partBtns[0] && !partBtns[0].disabled ? partBtns[0] : submitBtn).focus(); } catch (_) {}
      }
      var line = 'Shaded: ' + shaded.length + '/' + denom + ' (' + shaded.length + ' of ' + denom + ' equal parts)';
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check) {
          if (mode === 'compare') {
            chosenCmp = String(item.targetSymbol || item.target || '=');
          } else {
            denom = targetDen;
            shaded = [];
            for (var i = 0; i < targetNum && i < denom; i++) shaded.push(i);
          }
        }
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 3: Interactive Number Line (manip_number_line)
  // ---------------------------------------------------------------------------
  function renderNumberLine(item, ctx) {
    var minVal = Number(item.min != null ? item.min : 0);
    var maxVal = Number(item.max != null ? item.max : 20);
    if (!(maxVal > minVal)) { minVal = 0; maxVal = 20; }
    var denom = Math.max(1, Math.floor(Number(item.denom) || 1));
    var step = Number(item.step) > 0 ? Number(item.step) : (1 / denom);
    var startVal = Number(item.start != null ? item.start : minVal);
    startVal = Math.max(minVal, Math.min(maxVal, startVal));
    var targetVal = Number(item.targetValue != null ? item.targetValue : item.target);
    var cur = startVal;
    var hops = [];
    var locked = false;
    var promptAndWord = String(item.word || '') + ' ' + String(item.prompt || '');
    var isExprTask = item.hidePosition === true
      || (item.hidePosition !== false && (
        /[+\u2212]|\s-\s|\b(?:add|subtract|plus|minus|sum|difference|hop\s+[+-]?\d|start at .+ (?:hop|jump|add|subtract|move\s+[+-]?\d))/i.test(promptAndWord)
      ));
    var hideLivePos = !!ctx.check || isExprTask;

    var formatNum = function (v) {
      if (denom > 1) {
        var whole = Math.round(v * denom);
        if (whole === 0) return '0';
        var sign = whole < 0 ? '-' : '';
        var absN = Math.abs(whole);
        var gcd = function (a, b) { while (b) { var t = a % b; a = b; b = t; } return a || 1; };
        var g = gcd(absN, denom);
        var num = absN / g, den = denom / g;
        return den === 1 ? (sign + num) : (sign + num + '/' + den);
      }
      return String(Math.round(v * 1000) / 1000);
    };
    var formatHop = function (delta) {
      return (delta > 0 ? '+' : '') + formatNum(delta);
    };
    var clamp = function (v) {
      var snapped = Math.round((v - minVal) / step) * step + minVal;
      var clamped = Math.max(minVal, Math.min(maxVal, snapped));
      return Math.round(clamped * 100000) / 100000;
    };

    var hopChoices = Array.isArray(item.hops) && item.hops.length
      ? item.hops.map(Number).filter(function (n) { return isFinite(n) && n !== 0; })
      : (denom > 1 ? [-step, step] : (maxVal - minVal >= 15 ? [-5, -1, 1, 5] : [-1, 1]));

    var stopValues = [];
    var rawCount = Math.round((maxVal - minVal) / step);
    var stopStride = rawCount > 20 ? Math.ceil(rawCount / 20) : 1;
    for (var sIdx = 0; sIdx <= rawCount; sIdx += stopStride) {
      stopValues.push(clamp(minVal + sIdx * step));
    }
    if (Math.abs(stopValues[stopValues.length - 1] - maxVal) > 0.0001) stopValues.push(maxVal);

    var wrap = ctx.el('div', { class: 'mn-wrap', 'data-manip': 'number_line' });
    wrap.appendChild(ctx.el('p', { class: 'mn-prompt', 'data-mn-prompt': '', text: item.prompt || ('Move the point to ' + formatNum(targetVal) + '.') }));

    var readout = ctx.el('p', { class: 'mn-readout', 'data-nl-readout': '' });
    wrap.appendChild(readout);

    var pctOf = function (v) {
      return Math.max(0, Math.min(100, ((v - minVal) / (maxVal - minVal)) * 100));
    };

    var trail = ctx.el('div', { class: 'nl-hops-trail', 'data-nl-trail': '', 'aria-label': 'Hop history' });
    var arcsLayer = ctx.el('div', { class: 'nl-arcs', 'data-nl-arcs': '', 'aria-hidden': 'true' });
    var startDot = ctx.el('span', { class: 'nl-start-dot', 'aria-hidden': 'true' });
    var marker = ctx.el('span', { class: 'nl-marker', 'data-nl-marker': '', 'aria-hidden': 'true' });
    var rail = ctx.el('div', { class: 'nl-rail' }, [startDot, marker]);
    var stopsWrap = ctx.el('div', { class: 'nl-stops', role: 'group', 'aria-label': 'Number line positions' });
    var stopBtns = [];
    stopValues.forEach(function (val, idx) {
      var stopPct = pctOf(val);
      var sb = ctx.el('button', {
        type: 'button',
        class: 'nl-stop',
        'data-nl-stop': formatNum(val),
        'data-nl-pct': stopPct.toFixed(2),
        'aria-pressed': 'false',
        'aria-label': 'Place point at ' + formatNum(val),
        on: {
          click: function () {
            if (locked) return;
            var diff = Math.round((val - cur) * 100000) / 100000;
            if (Math.abs(diff) > 0.0001) {
              cur = val;
              hops.push(diff);
              paint(true);
            }
          },
          keydown: function (e) {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault();
              var nextIdx = e.key === 'ArrowRight' ? Math.min(stopBtns.length - 1, idx + 1) : Math.max(0, idx - 1);
              var targetStop = stopValues[nextIdx];
              if (!locked && Math.abs(targetStop - cur) > 0.0001) {
                hops.push(Math.round((targetStop - cur) * 100000) / 100000);
                cur = targetStop;
                paint(true);
              }
              if (stopBtns[nextIdx] && !stopBtns[nextIdx].disabled) stopBtns[nextIdx].focus();
            }
          },
        },
        text: formatNum(val),
      });
      sb.style.left = stopPct.toFixed(4) + '%';
      stopBtns.push(sb);
      stopsWrap.appendChild(sb);
    });
    var trackWrap = ctx.el('div', { class: 'nl-track-wrap' }, [arcsLayer, rail, stopsWrap]);
    trackWrap.style.minWidth = Math.max(320, stopValues.length * 46) + 'px';
    var trackScroll = ctx.el('div', { class: 'nl-scroll' }, [trackWrap]);
    var stage = ctx.el('div', { class: 'nl-stage' }, [
      trail,
      trackScroll,
    ]);
    wrap.appendChild(stage);

    var hopBtns = [];
    var hopRow = ctx.el('div', { class: 'nl-hop-btns', role: 'group', 'aria-label': 'Hop controls' });
    hopChoices.forEach(function (delta) {
      var hb = ctx.el('button', {
        type: 'button',
        'data-nl-hop': formatHop(delta),
        'aria-label': 'Hop ' + formatHop(delta),
        on: { click: function () {
          if (locked) return;
          var next = clamp(cur + delta);
          if (Math.abs(next - cur) < 0.0001) return;
          hops.push(Math.round((next - cur) * 100000) / 100000);
          cur = next;
          paint(true);
        } },
        text: 'Hop ' + formatHop(delta),
      });
      hopBtns.push({ btn: hb, delta: delta });
      hopRow.appendChild(hb);
    });
    wrap.appendChild(hopRow);

    var undoBtn = ctx.el('button', {
      type: 'button',
      'data-nl-undo': '',
      on: { click: function () {
        if (locked || !hops.length) return;
        var last = hops.pop();
        cur = clamp(cur - last);
        paint(true);
      } },
      text: 'Undo hop',
    });
    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-nl-reset': '',
      on: { click: function () {
        if (locked) return;
        cur = startVal;
        hops = [];
        paint(true);
      } },
      text: 'Reset to ' + formatNum(startVal),
    });

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-nl-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-nl-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var ans = formatNum(cur);
        if (ctx.check) { ctx.answer(ans); return; }
        var ok = Math.abs(cur - targetVal) < 0.01;
        var retryText = hideLivePos
          ? (cur < targetVal
            ? 'Your point landed too low. Hop right (positive) to get closer and try again.'
            : 'Your point landed too high. Hop left (negative) to get closer and try again.')
          : (cur < targetVal
            ? ('Your point is at ' + ans + '. Hop right (positive) to get closer and try again.')
            : ('Your point is at ' + ans + '. Hop left (negative) to get closer and try again.'));
        ctx.answer(ans, ok, {
          correctText: 'Right! Your point landed on ' + ans + '.',
          retryText: retryText,
          missedText: 'The target position is ' + formatNum(targetVal) + '.',
        });
      } },
      text: ctx.check ? 'Submit point' : 'Check point',
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, undoBtn, resetBtn, hintBtn, exampleBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var paint = function (say) {
      startDot.style.left = pctOf(startVal) + '%';
      marker.style.left = pctOf(cur) + '%';
      while (arcsLayer.firstChild) arcsLayer.removeChild(arcsLayer.firstChild);
      var runPos = startVal;
      hops.forEach(function (h, hi) {
        var nextPos = clamp(runPos + h);
        var p1 = pctOf(runPos), p2 = pctOf(nextPos);
        var leftP = Math.min(p1, p2);
        var widthP = Math.max(1.5, Math.abs(p2 - p1));
        var arcEl = ctx.el('span', {
          class: 'nl-arc ' + (h >= 0 ? 'nl-arc-pos' : 'nl-arc-neg'),
          'data-nl-arc': formatHop(h),
        }, [ctx.el('span', { class: 'nl-arc-lbl', text: formatHop(h) })]);
        arcEl.style.left = leftP.toFixed(3) + '%';
        arcEl.style.width = widthP.toFixed(3) + '%';
        arcEl.style.height = (18 + (hi % 2) * 8) + 'px';
        arcsLayer.appendChild(arcEl);
        runPos = nextPos;
      });
      while (trail.firstChild) trail.removeChild(trail.firstChild);
      if (hops.length) {
        trail.appendChild(ctx.el('span', { class: 'fb-bar-label', text: 'Hops:' }));
        hops.forEach(function (h) { trail.appendChild(ctx.el('span', { class: 'nl-hop-pill', text: formatHop(h) })); });
      } else {
        trail.appendChild(ctx.el('span', { class: 'fb-bar-label', text: 'Started at ' + formatNum(startVal) + '. Use hop buttons or tap a position.' }));
      }
      var activeBtn = null;
      stopBtns.forEach(function (b, idx) {
        var isHere = Math.abs(stopValues[idx] - cur) < 0.005;
        b.setAttribute('aria-pressed', isHere ? 'true' : 'false');
        b.disabled = locked;
        if (isHere) activeBtn = b;
      });
      if (activeBtn && trackScroll && trackScroll.scrollWidth > trackScroll.clientWidth + 4 && typeof activeBtn.scrollIntoView === 'function') {
        try { activeBtn.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (_) {}
      }
      hopBtns.forEach(function (entry) {
        var next = clamp(cur + entry.delta);
        entry.btn.disabled = locked || Math.abs(next - cur) < 0.0001;
      });
      undoBtn.disabled = locked || !hops.length;
      resetBtn.disabled = locked || (Math.abs(cur - startVal) < 0.0001 && !hops.length);
      submitBtn.disabled = locked;
      var activeNl = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeNl && activeNl.disabled && ctx.root.contains(activeNl) && !locked) {
        var altHop = hopBtns.find(function (entry) { return !entry.btn.disabled; });
        try { (altHop ? altHop.btn : submitBtn).focus(); } catch (_) {}
      }
      var showPos = !hideLivePos || (locked && !ctx.check);
      var line = showPos
        ? ('Point at ' + formatNum(cur) + (hops.length ? (' (started at ' + formatNum(startVal) + ', ' + hops.length + (hops.length === 1 ? ' hop)' : ' hops)')) : (' (start: ' + formatNum(startVal) + ')')))
        : ('Started at ' + formatNum(startVal) + (hops.length ? (', ' + hops.length + (hops.length === 1 ? ' hop taken (' : ' hops taken (') + hops.map(formatHop).join(', ') + ')') : ' (0 hops taken)'));
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check && isFinite(targetVal)) cur = clamp(targetVal);
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 4: Balance-Scale Equations (manip_balance_scale)
  // ---------------------------------------------------------------------------
  function renderBalanceScale(item, ctx) {
    var initA = Math.max(1, Math.min(6, Math.floor(Number(item.a) || 1)));
    var initB = Math.max(-12, Math.min(18, Math.floor(Number(item.b) || 0)));
    var initC = Math.max(-24, Math.min(36, Math.floor(Number(item.c) || 0)));
    var targetX = (initC - initB) / initA;

    var curA = initA, curB = initB, curC = initC;
    var history = [];
    var locked = false;

    var eqText = function (a, b, c) {
      var lhs = (a === 1 ? 'x' : (a + 'x'));
      if (b > 0) lhs += ' + ' + b;
      else if (b < 0) lhs += ' \u2212 ' + Math.abs(b);
      return lhs + ' = ' + c;
    };

    var wrap = ctx.el('div', { class: 'mn-wrap', 'data-manip': 'balance_scale' });
    wrap.appendChild(ctx.el('p', { class: 'mn-prompt', 'data-mn-prompt': '', text: item.prompt || ('Balance both sides to solve ' + eqText(initA, initB, initC) + '.') }));

    var eqEl = ctx.el('p', { class: 'bal-eq', 'data-bal-eq': '' });
    var leftItems = ctx.el('div', { class: 'bal-items', 'data-bal-left': '' });
    var rightItems = ctx.el('div', { class: 'bal-items', 'data-bal-right': '' });
    var beam = ctx.el('div', { class: 'bal-beam', 'data-tilt': 'level' }, [
      ctx.el('div', { class: 'bal-pan' }, [ctx.el('p', { class: 'bal-pan-label', text: 'Left pan' }), leftItems]),
      ctx.el('div', { class: 'bal-pan' }, [ctx.el('p', { class: 'bal-pan-label', text: 'Right pan' }), rightItems]),
    ]);
    var beamWrap = ctx.el('div', { class: 'bal-beam-wrap' }, [beam, ctx.el('div', { class: 'bal-fulcrum', 'aria-hidden': 'true' })]);
    var logList = ctx.el('ul', { class: 'bal-log', 'data-bal-log': '', 'aria-label': 'Balanced equation steps' });
    var readout = ctx.el('p', { class: 'mn-readout', 'data-bal-readout': '' });

    var stage = ctx.el('div', { class: 'bal-stage' }, [eqEl, beamWrap, logList]);
    wrap.appendChild(stage);
    wrap.appendChild(readout);

    var applyOp = function (label, nextA, nextB, nextC) {
      if (locked) return;
      history.push({ a: curA, b: curB, c: curC, label: label });
      curA = nextA; curB = nextB; curC = nextC;
      ctx.support('balanceStep');
      paint(true);
    };

    var sub5Btn = ctx.el('button', {
      type: 'button',
      'data-bal-op': 'sub5',
      on: { click: function () { applyOp('\u22125 both sides', curA, curB - 5, curC - 5); } },
      text: '\u2212 5 from both sides',
    });
    var sub1Btn = ctx.el('button', {
      type: 'button',
      'data-bal-op': 'sub1',
      on: { click: function () { applyOp('\u22121 both sides', curA, curB - 1, curC - 1); } },
      text: '\u2212 1 from both sides',
    });
    var add1Btn = ctx.el('button', {
      type: 'button',
      'data-bal-op': 'add1',
      on: { click: function () { applyOp('+1 both sides', curA, curB + 1, curC + 1); } },
      text: '+ 1 to both sides',
    });
    var add5Btn = ctx.el('button', {
      type: 'button',
      'data-bal-op': 'add5',
      on: { click: function () { applyOp('+5 both sides', curA, curB + 5, curC + 5); } },
      text: '+ 5 to both sides',
    });
    var divBtn = ctx.el('button', {
      type: 'button',
      'data-bal-op': 'div',
      on: { click: function () {
        if (locked || curA <= 1) return;
        if (curB !== 0 || curC % curA !== 0) {
          if (ctx.check) {
            var cantMsg = 'Both pans need to divide evenly into equal groups first.';
            readout.textContent = cantMsg;
            ctx.announce(cantMsg);
          }
          return;
        }
        var d = curA;
        applyOp('\u00f7' + d + ' both sides', 1, 0, curC / d);
      } },
      text: ctx.check ? 'Split into equal groups' : ('Split into ' + initA + ' equal groups (\u00f7 ' + initA + ')'),
    });
    var undoBtn = ctx.el('button', {
      type: 'button',
      'data-bal-undo': '',
      on: { click: function () {
        if (locked || !history.length) return;
        var prev = history.pop();
        curA = prev.a; curB = prev.b; curC = prev.c;
        paint(true);
      } },
      text: 'Undo step',
    });
    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-bal-reset': '',
      on: { click: function () {
        if (locked) return;
        curA = initA; curB = initB; curC = initC;
        history = [];
        xInput.value = '';
        paint(true);
      } },
      text: 'Reset scale',
    });
    wrap.appendChild(ctx.el('div', { class: 'bal-ops', role: 'group', 'aria-label': 'Balance operations on both sides' }, [sub5Btn, sub1Btn, add1Btn, add5Btn, divBtn, undoBtn, resetBtn]));

    var xInputId = 'bal-x-' + String(item.id || '1').replace(/[^A-Za-z0-9_-]/g, '');
    var xInput = ctx.el('input', {
      id: xInputId,
      type: 'text',
      inputmode: 'numeric',
      autocomplete: 'off',
      'data-bal-x': '',
      placeholder: '?',
      on: { keydown: function (e) { if (e.key === 'Enter') { e.preventDefault(); submitBtn.click(); } } },
    });
    wrap.appendChild(ctx.el('div', { class: 'bal-solve-row' }, [
      ctx.el('label', { for: xInputId, text: 'Value of x =' }),
      xInput,
    ]));

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-bal-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-bal-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var raw = String(xInput.value || '').trim();
        var guessed = raw !== '' ? Number(raw) : NaN;
        if (!isFinite(guessed)) {
          var balMsg = 'Isolate x on the balance scale, then type a number for x first.';
          if (typeof ctx.feedback === 'function') ctx.feedback(balMsg);
          else { readout.textContent = balMsg; ctx.announce(balMsg); }
          xInput.focus();
          return;
        }
        var ansStr = 'x=' + guessed;
        if (ctx.check) { ctx.answer(ansStr); return; }
        var ok = Math.abs(guessed - targetX) < 0.001;
        var checkLeft = initA * guessed + initB;
        var retryText = 'If x = ' + guessed + ', the left pan weighs ' + checkLeft + ' while the right pan weighs ' + initC + '. Adjust your steps and try again.';
        if (!ok) {
          beam.setAttribute('data-tilt', checkLeft > initC ? 'left' : 'right');
        } else {
          beam.setAttribute('data-tilt', 'level');
        }
        ctx.answer(ansStr, ok, {
          correctText: 'Balanced! x = ' + targetX + ' makes ' + eqText(initA, initB, initC) + ' true.',
          retryText: retryText,
          missedText: 'Balanced solution: x = ' + targetX + '.',
        });
      } },
      text: ctx.check ? 'Submit x' : 'Check balance',
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, hintBtn, exampleBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var fillUnits = function (container, count) {
      var absN = Math.abs(count);
      var neg = count < 0;
      if (absN <= 12) {
        for (var i = 0; i < absN; i++) {
          container.appendChild(ctx.el('span', { class: neg ? 'bal-unit bal-unit-neg' : 'bal-unit', text: neg ? '\u22121' : '1' }));
        }
      } else {
        var fives = Math.floor(absN / 5), ones = absN % 5;
        for (var j = 0; j < fives; j++) {
          container.appendChild(ctx.el('span', { class: neg ? 'bal-unit bal-unit-neg' : 'bal-unit', text: neg ? '\u22125' : '5' }));
        }
        for (var k = 0; k < ones; k++) {
          container.appendChild(ctx.el('span', { class: neg ? 'bal-unit bal-unit-neg' : 'bal-unit', text: neg ? '\u22121' : '1' }));
        }
      }
    };

    var paint = function (say) {
      eqEl.textContent = eqText(curA, curB, curC);
      beam.setAttribute('data-tilt', 'level');
      while (leftItems.firstChild) leftItems.removeChild(leftItems.firstChild);
      while (rightItems.firstChild) rightItems.removeChild(rightItems.firstChild);
      for (var i = 0; i < curA; i++) leftItems.appendChild(ctx.el('span', { class: 'bal-xbox', text: 'x' }));
      fillUnits(leftItems, curB);
      if (curC === 0) rightItems.appendChild(ctx.el('span', { class: 'bal-unit', text: '0' }));
      else fillUnits(rightItems, curC);

      while (logList.firstChild) logList.removeChild(logList.firstChild);
      logList.appendChild(ctx.el('li', { text: 'Start: ' + eqText(initA, initB, initC) }));
      var runA = initA, runB = initB, runC = initC;
      history.forEach(function (h, idx) {
        var nextState = idx + 1 < history.length ? history[idx + 1] : { a: curA, b: curB, c: curC };
        runA = nextState.a; runB = nextState.b; runC = nextState.c;
        logList.appendChild(ctx.el('li', { text: h.label + ' \u2192 ' + eqText(runA, runB, runC) }));
      });

      sub5Btn.disabled = locked || curB - 5 < -12 || curC - 5 < -24;
      sub1Btn.disabled = locked || curB <= -12 || curC <= -24;
      add1Btn.disabled = locked || curB >= 18 || curC >= 36;
      add5Btn.disabled = locked || curB + 5 > 18 || curC + 5 > 36;
      divBtn.hidden = initA <= 1;
      divBtn.textContent = ctx.check ? 'Split into equal groups' : ('Split into ' + curA + ' equal groups (\u00f7 ' + curA + ')');
      divBtn.disabled = ctx.check
        ? (locked || curA <= 1)
        : (locked || curA <= 1 || curB !== 0 || (curC % curA !== 0));
      undoBtn.disabled = locked || !history.length;
      resetBtn.disabled = locked || !history.length;
      xInput.disabled = locked;
      submitBtn.disabled = locked;
      var activeBal = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeBal && activeBal.disabled && ctx.root.contains(activeBal) && !locked) {
        try { (curA === 1 && curB === 0 ? xInput : (!sub1Btn.disabled ? sub1Btn : submitBtn)).focus(); } catch (_) {}
      }
      var isolated = curA === 1 && curB === 0;
      var line = 'Scale balanced: ' + eqText(curA, curB, curC) + (isolated ? (ctx.check ? ' (x is isolated. Type the value of x and press Submit x.)' : ' (x is isolated. Type the value of x and press Check balance.)') : '');
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check) {
          curA = 1; curB = 0; curC = targetX;
          xInput.value = String(targetX);
        }
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 5: Interactive Clock & Elapsed Time (manip_clock)
  // ---------------------------------------------------------------------------
  function renderClock(item, ctx) {
    var normMin = function (m) {
      var n = Math.round(Number(m) || 0);
      return ((n % 1440) + 1440) % 1440;
    };
    var parseTime = function (val, fallback) {
      if (typeof val === 'number' && isFinite(val)) return normMin(val);
      var s = String(val || '').trim();
      if (/^\d+$/.test(s)) return normMin(Number(s));
      var m = /^(\d{1,2})\s*:\s*(\d{2})(?:\s*(AM|PM))?$/i.exec(s);
      if (!m) return normMin(fallback != null ? fallback : 720);
      var h = Math.floor(Number(m[1]));
      var mn = Math.floor(Number(m[2]));
      if (mn < 0 || mn > 59 || h < 0 || h > 23) return normMin(fallback != null ? fallback : 720);
      var ap = m[3] ? m[3].toUpperCase() : '';
      if (ap) {
        if (h < 1 || h > 12) return normMin(fallback != null ? fallback : 720);
        var h24 = (h % 12) + (ap === 'PM' ? 12 : 0);
        return normMin(h24 * 60 + mn);
      }
      if (h === 12) return normMin(12 * 60 + mn);
      return normMin(h * 60 + mn);
    };
    var fmtTime = function (m, showPeriod) {
      var n = normMin(m);
      var h24 = Math.floor(n / 60);
      var h12 = h24 % 12 || 12;
      var mn = n % 60;
      var pad = mn < 10 ? '0' + mn : String(mn);
      return h12 + ':' + pad + (showPeriod ? (' ' + (h24 < 12 ? 'AM' : 'PM')) : '');
    };
    var handDesc = function (m, showPeriod) {
      var n = normMin(m);
      var h24 = Math.floor(n / 60);
      var h12 = h24 % 12 || 12;
      var mn = n % 60;
      var minSlot = mn === 0 ? 12 : (mn % 5 === 0 ? mn / 5 : null);
      var hPart = mn === 0 ? ('pointing to ' + h12) : ('past ' + h12);
      var mPart = minSlot != null ? ('pointing to ' + minSlot) : ('at ' + mn + ' minutes');
      return 'Analog clock face: hour hand ' + hPart + ', minute hand ' + mPart + (showPeriod ? (' (' + (h24 < 12 ? 'AM' : 'PM') + ')') : '');
    };
    var fmtHop = function (delta) {
      return (delta > 0 ? '+' : '\u2212') + Math.abs(delta) + 'm';
    };

    var task = item.task === 'elapsed' ? 'elapsed' : 'set';
    var useAmPm = item.useAmPm === true || (task === 'elapsed' && item.useAmPm !== false);
    var startMin = parseTime(item.startMin != null ? item.startMin : item.startTime, 720);
    var targetMin = parseTime(item.targetMin != null ? item.targetMin : item.target, 720);
    var curMin = startMin;
    var hops = [];
    var locked = false;
    var digitalHidden = ctx.check ? (item.hideDigital !== false) : (item.hideDigital === true);

    var doc = ctx.root.ownerDocument;
    var SVG_NS = ['ht', 'tp', ':', '/', '/', 'www.', 'w3.org', '/2000/svg'].join('');
    var svgEl = function (tag, attrs, text) {
      var node = doc.createElementNS(SVG_NS, tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (k) {
          if (attrs[k] != null) node.setAttribute(k, String(attrs[k]));
        });
      }
      if (text != null) node.textContent = String(text);
      return node;
    };

    var wrap = ctx.el('div', { class: 'mn-wrap', 'data-manip': 'clock' });
    wrap.appendChild(ctx.el('p', {
      class: 'mn-prompt',
      'data-mn-prompt': '',
      text: item.prompt || ('Set the clock to ' + fmtTime(targetMin, useAmPm) + '.'),
    }));

    var svg = svgEl('svg', {
      class: 'clk-svg',
      viewBox: '0 0 220 220',
      role: 'img',
      'data-clk-svg': '',
      'aria-label': 'Analog clock face',
    });
    svg.appendChild(svgEl('circle', { class: 'clk-dial', cx: 110, cy: 110, r: 96 }));
    for (var ti = 0; ti < 60; ti++) {
      var isHr = ti % 5 === 0;
      var rad = (ti * 6 * Math.PI) / 180;
      var r1 = isHr ? 80 : 86;
      var r2 = 92;
      svg.appendChild(svgEl('line', {
        class: isHr ? 'clk-mark-hr' : 'clk-mark-min',
        'data-clk-mark': String(ti),
        x1: (110 + r1 * Math.sin(rad)).toFixed(2),
        y1: (110 - r1 * Math.cos(rad)).toFixed(2),
        x2: (110 + r2 * Math.sin(rad)).toFixed(2),
        y2: (110 - r2 * Math.cos(rad)).toFixed(2),
      }));
    }
    for (var hn = 1; hn <= 12; hn++) {
      var hRad = (hn * 30 * Math.PI) / 180;
      svg.appendChild(svgEl('text', {
        class: 'clk-num',
        x: (110 + 67 * Math.sin(hRad)).toFixed(2),
        y: (110 - 67 * Math.cos(hRad)).toFixed(2),
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
      }, String(hn)));
    }
    var hourHand = svgEl('line', { class: 'clk-hand-hour', 'data-clk-hand': 'hour', x1: 110, y1: 110, x2: 110, y2: 60 });
    var minHand = svgEl('line', { class: 'clk-hand-min', 'data-clk-hand': 'minute', x1: 110, y1: 110, x2: 110, y2: 38 });
    svg.appendChild(hourHand);
    svg.appendChild(minHand);
    svg.appendChild(svgEl('circle', { class: 'clk-pivot', cx: 110, cy: 110, r: 5.5 }));

    var digitalEl = ctx.el('p', { class: 'clk-digital', 'data-clk-digital': '' });
    var toggleDigBtn = null;
    if (!ctx.check) {
      toggleDigBtn = ctx.el('button', {
        type: 'button',
        'data-clk-toggle-digital': '',
        'aria-pressed': digitalHidden ? 'false' : 'true',
        on: { click: function () {
          if (locked) return;
          digitalHidden = !digitalHidden;
          paint(true);
        } },
        text: digitalHidden ? 'Show digital' : 'Hide digital',
      });
    }
    var amPmBtn = null;
    if (useAmPm) {
      amPmBtn = ctx.el('button', {
        type: 'button',
        'data-clk-ampm': '',
        'aria-label': 'Switch AM and PM',
        on: { click: function () {
          if (locked) return;
          curMin = normMin(curMin + 720);
          hops.push(720);
          paint(true);
        } },
        text: 'Switch AM/PM',
      });
    }
    var digitalRow = ctx.el('div', { class: 'clk-digital-row' }, [digitalEl, toggleDigBtn, amPmBtn]);
    var trail = ctx.el('div', { class: 'clk-trail', 'data-clk-trail': '', 'aria-label': 'Elapsed time steps' });

    var stepBy = function (delta) {
      if (locked || !delta) return;
      curMin = normMin(curMin + delta);
      hops.push(delta);
      paint(true);
    };

    var stage = ctx.el('div', {
      class: 'clk-stage',
      'data-clk-stage': '',
      tabindex: '0',
      role: 'group',
      'aria-label': 'Interactive analog clock. Use Left and Right arrow keys for 1 minute, Up and Down arrows for 5 minutes, PageUp and PageDown for 60 minutes.',
      on: {
        keydown: function (e) {
          if (locked) return;
          if (e.key === 'ArrowRight') { e.preventDefault(); stepBy(e.shiftKey ? 5 : 1); }
          else if (e.key === 'ArrowLeft') { e.preventDefault(); stepBy(e.shiftKey ? -5 : -1); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); stepBy(e.shiftKey ? 60 : 5); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); stepBy(e.shiftKey ? -60 : -5); }
          else if (e.key === 'PageUp') { e.preventDefault(); stepBy(60); }
          else if (e.key === 'PageDown') { e.preventDefault(); stepBy(-60); }
        },
      },
    }, [svg, digitalRow, trail]);
    wrap.appendChild(stage);

    var readout = ctx.el('p', { class: 'mn-readout', 'data-clk-readout': '' });
    wrap.appendChild(readout);

    var hopSpecs = [-60, -15, -5, -1, 1, 5, 15, 60];
    var hopBtns = [];
    var hopsRow = ctx.el('div', { class: 'clk-hops', role: 'group', 'aria-label': 'Elapsed time hop buttons' });
    hopSpecs.forEach(function (delta) {
      var lbl = (delta > 0 ? '+' : '\u2212') + Math.abs(delta) + 'm';
      var aria = (delta > 0 ? 'Add ' : 'Subtract ') + Math.abs(delta) + (Math.abs(delta) === 1 ? ' minute' : ' minutes');
      var b = ctx.el('button', {
        type: 'button',
        'data-clk-hop': String(delta),
        'aria-label': aria,
        on: { click: function () { stepBy(delta); } },
        text: lbl,
      });
      hopBtns.push(b);
      hopsRow.appendChild(b);
    });
    wrap.appendChild(hopsRow);

    var undoBtn = ctx.el('button', {
      type: 'button',
      'data-clk-undo': '',
      on: { click: function () {
        if (locked || !hops.length) return;
        var last = hops.pop();
        curMin = normMin(curMin - last);
        paint(true);
      } },
      text: 'Undo hop',
    });
    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-clk-reset': '',
      on: { click: function () {
        if (locked) return;
        curMin = startMin;
        hops = [];
        paint(true);
      } },
      text: 'Reset clock',
    });

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-clk-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-clk-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var ans = fmtTime(curMin, useAmPm);
        if (ctx.check) {
          ctx.answer(ans);
          return;
        }
        var ok = useAmPm ? (curMin === targetMin) : ((curMin % 720) === (targetMin % 720));
        var wantLabel = fmtTime(targetMin, useAmPm);
        var retryText = 'Your clock shows ' + ans + '. Check both the hour and minute hands' + (useAmPm ? ' (and AM/PM)' : '') + ' and try again.';
        if (!ok && useAmPm && (curMin % 720) === (targetMin % 720)) {
          retryText = 'The hands match, but check AM vs. PM when crossing 12:00.';
        }
        ctx.answer(ans, ok, {
          correctText: 'Right! The clock shows ' + wantLabel + '.',
          retryText: retryText,
          missedText: 'Target time: ' + wantLabel + '.',
        });
      } },
      text: ctx.check ? 'Submit time' : 'Check clock',
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, undoBtn, resetBtn, hintBtn, exampleBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var paint = function (say) {
      var h24 = Math.floor(curMin / 60);
      var mn = curMin % 60;
      var minAngle = mn * 6;
      var hrAngle = ((h24 % 12) + mn / 60) * 30;
      var mRad = (minAngle * Math.PI) / 180;
      var hRad = (hrAngle * Math.PI) / 180;
      hourHand.setAttribute('x2', (110 + 50 * Math.sin(hRad)).toFixed(2));
      hourHand.setAttribute('y2', (110 - 50 * Math.cos(hRad)).toFixed(2));
      hourHand.setAttribute('data-angle', hrAngle.toFixed(1));
      minHand.setAttribute('x2', (110 + 74 * Math.sin(mRad)).toFixed(2));
      minHand.setAttribute('y2', (110 - 74 * Math.cos(mRad)).toFixed(2));
      minHand.setAttribute('data-angle', minAngle.toFixed(1));

      var showDigital = !digitalHidden || (locked && !ctx.check);
      var period = h24 < 12 ? 'AM' : 'PM';
      var timeLabel = fmtTime(curMin, true);
      var shortLabel = fmtTime(curMin, useAmPm);
      digitalEl.hidden = !showDigital;
      digitalEl.textContent = showDigital ? timeLabel : '';
      svg.setAttribute('aria-label', showDigital ? ('Analog clock showing ' + shortLabel) : handDesc(curMin, useAmPm));

      if (toggleDigBtn) {
        toggleDigBtn.setAttribute('aria-pressed', showDigital ? 'true' : 'false');
        toggleDigBtn.textContent = showDigital ? 'Hide digital' : 'Show digital';
        toggleDigBtn.disabled = locked;
      }
      if (amPmBtn) {
        amPmBtn.disabled = locked;
        amPmBtn.setAttribute('data-clk-period', period);
        amPmBtn.textContent = 'Period: ' + period + ' (Switch)';
        amPmBtn.setAttribute('aria-label', 'Currently ' + period + '. Switch AM and PM');
      }

      while (trail.firstChild) trail.removeChild(trail.firstChild);
      if (hops.length) {
        trail.appendChild(ctx.el('span', { class: 'fb-bar-label', text: 'Steps:' }));
        hops.slice(-8).forEach(function (d) {
          trail.appendChild(ctx.el('span', { class: 'clk-pill', text: d === 720 ? 'AM/PM' : fmtHop(d) }));
        });
      } else {
        trail.appendChild(ctx.el('span', { class: 'fb-bar-label', text: 'Started at ' + fmtTime(startMin, useAmPm) + '. Use hop buttons or arrow keys.' }));
      }

      hopBtns.forEach(function (b) { b.disabled = locked; });
      undoBtn.disabled = locked || !hops.length;
      resetBtn.disabled = locked || (curMin === startMin && !hops.length);
      submitBtn.disabled = locked;
      var activeClk = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeClk && activeClk.disabled && ctx.root.contains(activeClk) && !locked) {
        try { (hopBtns[4] && !hopBtns[4].disabled ? hopBtns[4] : submitBtn).focus(); } catch (_) {}
      }

      var line = showDigital
        ? ('Clock shows ' + shortLabel + (hops.length ? (' (' + hops.length + (hops.length === 1 ? ' step)' : ' steps)')) : ''))
        : ('Started at ' + fmtTime(startMin, useAmPm) + (hops.length ? (', ' + hops.length + (hops.length === 1 ? ' step taken (' : ' steps taken (') + hops.slice(-6).map(function (d) { return d === 720 ? 'AM/PM' : fmtHop(d); }).join(', ') + ')') : ' (0 steps taken)') + '. ' + handDesc(curMin, useAmPm));
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check) curMin = targetMin;
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 6: Area Model / Multiplication Array Builder (manip_area_model)
  // ---------------------------------------------------------------------------
  function renderAreaModel(item, ctx) {
    var task = item.task === 'partial' ? 'partial' : 'array';
    var locked = false;

    var wrap = ctx.el('div', { class: 'mn-wrap', 'data-manip': 'area_model' });
    var promptText = item.prompt || (task === 'partial'
      ? ('Use the Tens and Ones area boxes to solve ' + (item.factorA || 14) + ' \u00d7 ' + (item.factorB || 6) + '.')
      : ('Build a ' + (item.targetRows || 4) + ' \u00d7 ' + (item.targetCols || 6) + ' multiplication array.'));
    wrap.appendChild(ctx.el('p', { class: 'mn-prompt', 'data-mn-prompt': '', text: promptText }));

    var eqEl = ctx.el('p', { class: 'am-eq', 'data-am-eq': '' });
    var readout = ctx.el('p', { class: 'mn-readout', 'data-am-readout': '' });

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'mn-hint-box', 'data-mn-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-mn-hint-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = hintBox.hidden;
          hintBox.hidden = !show;
          hintBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          if (show && !locked && typeof ctx.support === 'function') ctx.support('hint');
        } },
        text: 'Show hint',
      });
    }

    var exampleBox = null, exampleBtn = null;
    if (!ctx.check && item.workedExample) {
      exampleBox = ctx.el('p', { class: 'mn-hint-box', 'data-am-example': '', hidden: true, text: 'Worked example: ' + item.workedExample });
      exampleBtn = ctx.el('button', {
        type: 'button',
        'data-am-example-btn': '',
        'aria-expanded': 'false',
        on: { click: function () {
          var show = exampleBox.hidden;
          exampleBox.hidden = !show;
          exampleBox.setAttribute('role', 'status');
          exampleBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
          exampleBtn.textContent = show ? 'Hide worked example' : 'See worked example';
          if (typeof ctx.announce === 'function') ctx.announce(show ? ('Worked example shown. ' + exampleBox.textContent) : 'Worked example hidden.');
          if (show && !exampleBox._exLogged && !locked) { exampleBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
        } },
        text: 'See worked example',
      });
    }

    if (task === 'partial') {
      var factorA = Math.max(11, Math.min(99, Math.floor(Number(item.factorA) || 14)));
      var factorB = Math.max(2, Math.min(9, Math.floor(Number(item.factorB) || 6)));
      var tensPart = Math.floor(factorA / 10) * 10;
      var onesPart = factorA % 10;
      var expTens = tensPart * factorB;
      var expOnes = onesPart * factorB;
      var expTotal = factorA * factorB;

      var uid = String(item.id || '1').replace(/[^A-Za-z0-9_-]/g, '');
      var tensId = 'am-t-' + uid;
      var onesId = 'am-o-' + uid;
      var sumId = 'am-s-' + uid;

      var onEnter = function (e) { if (e.key === 'Enter') { e.preventDefault(); submitBtn.click(); } };
      var tensInput = ctx.el('input', {
        id: tensId,
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'off',
        'data-am-tens': '',
        'aria-label': 'Tens partial product for ' + tensPart + ' times ' + factorB,
        placeholder: '?',
        on: { keydown: onEnter, input: function () { paintPartial(false); } },
      });
      var onesInput = ctx.el('input', {
        id: onesId,
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'off',
        'data-am-ones': '',
        'aria-label': 'Ones partial product for ' + onesPart + ' times ' + factorB,
        placeholder: '?',
        on: { keydown: onEnter, input: function () { paintPartial(false); } },
      });
      var totalInput = ctx.el('input', {
        id: sumId,
        type: 'text',
        inputmode: 'numeric',
        autocomplete: 'off',
        'data-am-total': '',
        'aria-label': 'Combined total product for ' + factorA + ' times ' + factorB,
        placeholder: '?',
        on: { keydown: onEnter, input: function () { paintPartial(false); } },
      });

      var tensBox = ctx.el('div', { class: 'am-box', 'data-am-box': 'tens' }, [
        ctx.el('label', { class: 'am-box-title', for: tensId, text: 'Tens: ' + tensPart + ' \u00d7 ' + factorB }),
        tensInput,
      ]);
      var onesBox = ctx.el('div', { class: 'am-box', 'data-am-box': 'ones' }, [
        ctx.el('label', { class: 'am-box-title', for: onesId, text: 'Ones: ' + onesPart + ' \u00d7 ' + factorB }),
        onesInput,
      ]);
      tensBox.style.flex = String(Math.max(2, Math.round(tensPart / 10) + 1)) + ' 1 160px';
      onesBox.style.flex = '1 1 130px';

      var topTens = ctx.el('span', { class: 'am-top-part', text: String(tensPart) });
      var topOnes = ctx.el('span', { class: 'am-top-part', text: String(onesPart) });
      topTens.style.flex = String(Math.max(2, Math.round(tensPart / 10) + 1)) + ' 1 140px';
      topOnes.style.flex = '1 1 110px';

      var splitMain = ctx.el('div', { class: 'am-split-main' }, [
        ctx.el('div', { class: 'am-top-dims', 'aria-hidden': 'true' }, [topTens, ctx.el('span', { text: '+' }), topOnes]),
        ctx.el('div', { class: 'am-boxes' }, [tensBox, onesBox]),
      ]);
      var splitWrap = ctx.el('div', { class: 'am-split-wrap' }, [
        ctx.el('div', { class: 'am-side-dim', 'aria-hidden': 'true', text: String(factorB) }),
        splitMain,
      ]);

      var sumLabel = ctx.el('span', { 'data-am-sum-preview': '', text: '(Tens) + (Ones) =' });
      var sumRow = ctx.el('div', { class: 'am-sum-row', 'data-am-sum-row': '' }, [
        ctx.el('label', { for: sumId }, [sumLabel]),
        totalInput,
      ]);

      var stage = ctx.el('div', { class: 'am-stage' }, [eqEl, splitWrap, sumRow]);
      wrap.appendChild(stage);
      wrap.appendChild(readout);

      var clearBtn = ctx.el('button', {
        type: 'button',
        'data-am-reset': '',
        on: { click: function () {
          if (locked) return;
          tensInput.value = '';
          onesInput.value = '';
          totalInput.value = '';
          tensBox.removeAttribute('data-state');
          onesBox.removeAttribute('data-state');
          paintPartial(true);
        } },
        text: 'Clear boxes',
      });

      var submitBtn = ctx.el('button', {
        type: 'button',
        class: 'primary',
        'data-mn-submit': '',
        on: { click: function () {
          if (locked || ctx.isDone()) return;
          var rT = String(tensInput.value || '').trim();
          var rO = String(onesInput.value || '').trim();
          var rS = String(totalInput.value || '').trim();
          var gT = rT !== '' ? Number(rT) : NaN;
          var gO = rO !== '' ? Number(rO) : NaN;
          var gS = rS !== '' ? Number(rS) : NaN;
          if (!isFinite(gT) || !isFinite(gO) || !isFinite(gS)) {
            var msg = 'Enter the Tens partial product, the Ones partial product, and the combined total first.';
            if (typeof ctx.feedback === 'function') ctx.feedback(msg);
            else { readout.textContent = msg; ctx.announce(msg); }
            if (!isFinite(gT)) tensInput.focus();
            else if (!isFinite(gO)) onesInput.focus();
            else totalInput.focus();
            return;
          }
          var ans = gT + '+' + gO + '=' + gS;
          if (ctx.check) {
            ctx.answer(ans);
            return;
          }
          var okT = gT === expTens;
          var okO = gO === expOnes;
          var okS = gS === expTotal;
          var ok = okT && okO && okS;
          tensBox.setAttribute('data-state', okT ? 'ok' : 'retry');
          onesBox.setAttribute('data-state', okO ? 'ok' : 'retry');
          var retryMsg = 'Check your partial products and combined sum and try again.';
          if (!okT && !okO) retryMsg = 'Check both area boxes: multiply ' + tensPart + ' \u00d7 ' + factorB + ' and ' + onesPart + ' \u00d7 ' + factorB + '.';
          else if (!okT) retryMsg = 'Check your Tens box (' + tensPart + ' \u00d7 ' + factorB + ') and try again.';
          else if (!okO) retryMsg = 'Check your Ones box (' + onesPart + ' \u00d7 ' + factorB + ') and try again.';
          else if (!okS) retryMsg = 'Both partial products are right. Add ' + expTens + ' + ' + expOnes + ' for the combined total.';
          ctx.answer(ans, ok, {
            correctText: 'Right! ' + factorA + ' \u00d7 ' + factorB + ' = ' + expTens + ' + ' + expOnes + ' = ' + expTotal + '.',
            retryText: retryMsg,
            missedText: 'Area model solution: (' + tensPart + ' \u00d7 ' + factorB + ' = ' + expTens + ') + (' + onesPart + ' \u00d7 ' + factorB + ' = ' + expOnes + ') = ' + expTotal + '.',
          });
        } },
        text: ctx.check ? 'Submit area model' : 'Check area model',
      });

      wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, clearBtn, hintBtn, exampleBtn]));
      if (hintBox) wrap.appendChild(hintBox);
      if (exampleBox) wrap.appendChild(exampleBox);
      ctx.root.appendChild(wrap);

      var paintPartial = function (say) {
        var rT = String(tensInput.value || '').trim();
        var rO = String(onesInput.value || '').trim();
        var rS = String(totalInput.value || '').trim();
        eqEl.textContent = factorA + ' \u00d7 ' + factorB + ' = (' + tensPart + ' \u00d7 ' + factorB + ') + (' + onesPart + ' \u00d7 ' + factorB + ')';
        sumLabel.textContent = (rT || 'Tens') + ' + ' + (rO || 'Ones') + ' =';
        tensInput.disabled = locked;
        onesInput.disabled = locked;
        totalInput.disabled = locked;
        clearBtn.disabled = locked || (!rT && !rO && !rS);
        submitBtn.disabled = locked;
        var line = 'Area model for ' + factorA + ' \u00d7 ' + factorB + ': Tens box = ' + (rT || 'blank') + ', Ones box = ' + (rO || 'blank') + ', Total = ' + (rS || 'blank');
        readout.textContent = line;
        if (say) ctx.announce(line);
      };
      paintPartial(false);

      return {
        reveal: function () {
          locked = true;
          if (!ctx.check) {
            tensInput.value = String(expTens);
            onesInput.value = String(expOnes);
            totalInput.value = String(expTotal);
            tensBox.setAttribute('data-state', 'ok');
            onesBox.setAttribute('data-state', 'ok');
          }
          paintPartial(false);
        },
      };
    }

    // Basic Multiplication Array mode
    var targetRows = Math.max(1, Math.min(10, Math.floor(Number(item.targetRows) || 4)));
    var targetCols = Math.max(1, Math.min(10, Math.floor(Number(item.targetCols) || 6)));
    var maxRows = Math.max(8, Math.min(10, Math.floor(Number(item.maxRows) || Math.max(8, targetRows + 2))));
    var maxCols = Math.max(8, Math.min(10, Math.floor(Number(item.maxCols) || Math.max(8, targetCols + 2))));
    var exactOrder = item.exactOrder === true;
    var curRows = Math.max(0, Math.min(maxRows, Math.floor(Number(item.startRows) || 0)));
    var curCols = Math.max(0, Math.min(maxCols, Math.floor(Number(item.startCols) || 0)));

    var rowLbl = ctx.el('span', { class: 'am-dim-lbl', 'data-am-rows-val': '', text: 'Rows: 0' });
    var colLbl = ctx.el('span', { class: 'am-dim-lbl', 'data-am-cols-val': '', text: 'Cols: 0' });
    var rowDec = ctx.el('button', {
      type: 'button',
      'data-am-row-dec': '',
      'aria-label': 'Remove 1 row',
      on: { click: function () { if (locked || curRows <= 0) return; curRows--; if (curRows === 0) curCols = 0; paintArray(true); } },
      text: '\u2212',
    });
    var rowInc = ctx.el('button', {
      type: 'button',
      'data-am-row-inc': '',
      'aria-label': 'Add 1 row',
      on: { click: function () { if (locked || curRows >= maxRows) return; curRows++; if (curCols === 0) curCols = 1; paintArray(true); } },
      text: '+',
    });
    var colDec = ctx.el('button', {
      type: 'button',
      'data-am-col-dec': '',
      'aria-label': 'Remove 1 column',
      on: { click: function () { if (locked || curCols <= 0) return; curCols--; if (curCols === 0) curRows = 0; paintArray(true); } },
      text: '\u2212',
    });
    var colInc = ctx.el('button', {
      type: 'button',
      'data-am-col-inc': '',
      'aria-label': 'Add 1 column',
      on: { click: function () { if (locked || curCols >= maxCols) return; curCols++; if (curRows === 0) curRows = 1; paintArray(true); } },
      text: '+',
    });

    var ctrls = ctx.el('div', { class: 'am-ctrls', role: 'group', 'aria-label': 'Array rows and columns controls' }, [
      ctx.el('div', { class: 'am-dim-grp' }, [rowDec, rowLbl, rowInc]),
      ctx.el('div', { class: 'am-dim-grp' }, [colDec, colLbl, colInc]),
    ]);

    var gridEl = ctx.el('div', { class: 'am-grid', role: 'group', 'aria-label': 'Interactive multiplication array grid', 'data-am-grid': '' });
    gridEl.style.gridTemplateColumns = 'repeat(' + maxCols + ', 36px)';
    var cellBtns = [];
    var activeCellIdx = 0;
    var syncCellRoving = function (nextIdx) {
      if (!cellBtns.length) return;
      activeCellIdx = Math.max(0, Math.min(cellBtns.length - 1, Number(nextIdx) || 0));
      for (var ci = 0; ci < cellBtns.length; ci++) {
        cellBtns[ci].tabIndex = ci === activeCellIdx ? 0 : -1;
      }
    };
    for (var r = 1; r <= maxRows; r++) {
      for (var c = 1; c <= maxCols; c++) {
        (function (rr, cc) {
          var myIdx = (rr - 1) * maxCols + (cc - 1);
          var cb = ctx.el('button', {
            type: 'button',
            class: 'am-cell',
            tabindex: myIdx === 0 ? '0' : '-1',
            'data-am-cell': rr + '-' + cc,
            'aria-pressed': 'false',
            'aria-label': 'Shade ' + rr + ' by ' + cc + ' rectangle',
            on: {
              focus: function () { syncCellRoving(myIdx); },
              click: function () {
                if (locked) return;
                syncCellRoving(myIdx);
                curRows = rr;
                curCols = cc;
                paintArray(true);
              },
              keydown: function (e) {
                var nr = rr, nc = cc;
                if (e.key === 'ArrowRight') nc = Math.min(maxCols, cc + 1);
                else if (e.key === 'ArrowLeft') nc = Math.max(1, cc - 1);
                else if (e.key === 'ArrowDown') nr = Math.min(maxRows, rr + 1);
                else if (e.key === 'ArrowUp') nr = Math.max(1, rr - 1);
                else if (e.key === 'Home') nc = 1;
                else if (e.key === 'End') nc = maxCols;
                else return;
                e.preventDefault();
                var targetIdx = (nr - 1) * maxCols + (nc - 1);
                syncCellRoving(targetIdx);
                var targetBtn = cellBtns[targetIdx];
                if (targetBtn) targetBtn.focus();
              },
            },
          });
          cellBtns.push(cb);
          gridEl.appendChild(cb);
        })(r, c);
      }
    }

    var stage = ctx.el('div', { class: 'am-stage' }, [
      eqEl,
      ctrls,
      ctx.el('div', { class: 'am-grid-scroll' }, [gridEl]),
    ]);
    wrap.appendChild(stage);
    wrap.appendChild(readout);

    var resetBtn = ctx.el('button', {
      type: 'button',
      'data-am-reset': '',
      on: { click: function () {
        if (locked) return;
        curRows = 0; curCols = 0;
        paintArray(true);
      } },
      text: 'Clear array',
    });

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-mn-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        if (curRows <= 0 || curCols <= 0) {
          var emptyMsg = 'Shade at least 1 row and 1 column on the array first.';
          if (typeof ctx.feedback === 'function') ctx.feedback(emptyMsg);
          else { readout.textContent = emptyMsg; ctx.announce(emptyMsg); }
          return;
        }
        var prod = curRows * curCols;
        var ans = curRows + 'x' + curCols + '=' + prod;
        if (ctx.check) {
          ctx.answer(ans);
          return;
        }
        var exactOk = curRows === targetRows && curCols === targetCols;
        var commOk = (curRows === targetRows && curCols === targetCols) || (curRows === targetCols && curCols === targetRows);
        var ok = exactOrder ? exactOk : commOk;
        var wantProd = targetRows * targetCols;
        var retryText = 'Your array is ' + curRows + ' \u00d7 ' + curCols + ' = ' + prod + '. Adjust the rows and columns to match ' + targetRows + ' \u00d7 ' + targetCols + ' and try again.';
        ctx.answer(ans, ok, {
          correctText: 'Right! ' + curRows + ' \u00d7 ' + curCols + ' = ' + wantProd + '.',
          retryText: retryText,
          missedText: 'Target array: ' + targetRows + ' \u00d7 ' + targetCols + ' = ' + wantProd + '.',
        });
      } },
      text: ctx.check ? 'Submit array' : 'Check array',
    });

    wrap.appendChild(ctx.el('div', { class: 'mn-actions' }, [submitBtn, resetBtn, hintBtn, exampleBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    if (exampleBox) wrap.appendChild(exampleBox);
    ctx.root.appendChild(wrap);

    var paintArray = function (say) {
      var prod = curRows * curCols;
      rowLbl.textContent = 'Rows: ' + curRows;
      colLbl.textContent = 'Cols: ' + curCols;
      rowDec.disabled = locked || curRows <= 0;
      rowInc.disabled = locked || curRows >= maxRows;
      colDec.disabled = locked || curCols <= 0;
      colInc.disabled = locked || curCols >= maxCols;
      resetBtn.disabled = locked || (curRows === 0 && curCols === 0);
      submitBtn.disabled = locked;
      var activeAm = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeAm && activeAm.disabled && ctx.root.contains(activeAm) && !locked) {
        var amFallback = activeAm === rowDec ? rowInc
          : (activeAm === rowInc ? rowDec
            : (activeAm === colDec ? colInc
              : (activeAm === colInc ? colDec : submitBtn)));
        if (amFallback && !amFallback.disabled && typeof amFallback.focus === 'function') {
          try { amFallback.focus(); } catch (_) {}
        }
      }
      for (var i = 0; i < cellBtns.length; i++) {
        var r = Math.floor(i / maxCols) + 1;
        var c = (i % maxCols) + 1;
        var on = r <= curRows && c <= curCols;
        cellBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        cellBtns[i].disabled = locked;
      }
      var showProd = !ctx.check;
      eqEl.textContent = (curRows > 0 && curCols > 0)
        ? (showProd ? (curRows + ' \u00d7 ' + curCols + ' = ' + prod) : (curRows + ' \u00d7 ' + curCols))
        : 'Select rows and columns to build the array';
      var line = (curRows > 0 && curCols > 0)
        ? (showProd
          ? ('Array: ' + curRows + ' rows \u00d7 ' + curCols + ' columns = ' + prod + ' square units')
          : ('Array: ' + curRows + ' rows \u00d7 ' + curCols + ' columns'))
        : 'Array empty: 0 rows by 0 columns';
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paintArray(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check) {
          curRows = targetRows;
          curCols = targetCols;
        }
        paintArray(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Shared Read Aloud wrapper (delegates to ctx.readAloud; zero outer closures)
  // ---------------------------------------------------------------------------
  function manipReadAloudWrapper(origRender, activityId) {
    return function (item, ctx) {
      var handle = origRender(item, ctx) || {};
      if (!ctx || typeof ctx.readAloud !== 'function') return handle;
      var root = ctx.root;
      var L = ctx.L || {};
      return ctx.readAloud({
        handle: handle,
        rowClass: 'mn-read-row',
        wrapSelector: '.mn-wrap',
        anchorSelectors: ['.mn-sub', '[data-mn-prompt]'],
        // 2026-11-30: getParts gives the parts getText joins, so Read aloud can play a recording of each part.
        getParts: function () {
          var parts = [];
          var add = function (s) {
            var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
            if (t && parts.indexOf(t) < 0) parts.push(t);
          };
          var promptEl = root && root.querySelector('[data-mn-prompt]');
          add((promptEl && promptEl.textContent) || (item && item.prompt) || '');
          var subEl = root && root.querySelector('.mn-sub');
          if (subEl && !subEl.hidden) add(subEl.textContent);
          add(L[activityId + '_directions']);
          return parts;
        },
        getText: function () {
          return this.getParts().map(function (p) { return /[.!?]$/.test(p) ? p : p + '.'; }).join(' ');
        },
        // 2026-11-29: these tools are built with blocks, bars, hops and hands, so they have no answer choices to read.
        // The one set is the three compare buttons of the fraction bars (<, =, >), read by their names in practice.
        // In a check they are not named: knowing which symbol is which is part of what the check asks.
        getChoices: function () {
          if (!root || ctx.check) return [];
          var out = [];
          var cmp = root.querySelectorAll('[data-fb-cmp]');
          for (var i = 0; i < cmp.length; i++) {
            if (cmp[i].closest && cmp[i].closest('[hidden]')) continue;
            out.push(String(cmp[i].getAttribute('aria-label') || cmp[i].textContent || '').replace(/\s*\([^)]*\)\s*$/, ''));
          }
          return out;
        },
      });
    };
  }

  function wrapManipRender(origRender, activityId) {
    var wrapped = function (item, ctx) {
      return manipReadAloudWrapper(origRender, activityId)(item, ctx);
    };
    var src = '(' + manipReadAloudWrapper.toString() + ')(' + origRender.toString() + ',' + JSON.stringify(activityId) + ')';
    wrapped.toString = function () { return src; };
    return wrapped;
  }

  // ---------------------------------------------------------------------------
  // Check-mode prepare() and score() hooks for all 4 manipulatives
  // ---------------------------------------------------------------------------
  var ADAPTERS = {
    manip_base_ten: {
      id: 'manip_base_ten',
      title: 'Base-Ten Blocks',
      labels: {
        manip_base_ten_title: 'Base-Ten Blocks',
        manip_base_ten_directions: 'Build each number using hundreds, tens, and ones blocks, then press Submit blocks.',
        manip_base_ten_practice_wrong: 'Target model: {answer}.',
      },
      prepare: function (raw) {
        var rawTv = raw.targetValue != null ? raw.targetValue : raw.target;
        if (rawTv == null || rawTv === '' || !isFinite(Number(rawTv))) return { missing: ['targetValue'] };
        var tv = Math.max(0, Math.floor(Number(rawTv)));
        var h = raw.targetBlocks ? Math.floor(Number(raw.targetBlocks.hundreds) || 0) : Math.floor(tv / 100);
        var t = raw.targetBlocks ? Math.floor(Number(raw.targetBlocks.tens) || 0) : Math.floor((tv % 100) / 10);
        var o = raw.targetBlocks ? Math.floor(Number(raw.targetBlocks.ones) || 0) : (tv % 10);
        var exact = raw.match === 'exact';
        var ans = exact ? (tv + ':' + h + 'H' + t + 'T' + o + 'O') : String(tv);
        var clean = {
          id: str(raw.id, 40) || 'b10-1',
          word: str(raw.word || 'Base-ten problem', 60),
          prompt: str(raw.prompt || ('Build ' + tv + ' with base-ten blocks.'), 220),
          match: exact ? 'exact' : 'value',
          allowRegroup: raw.allowRegroup !== false,
          hideTotal: raw.hideTotal !== false,
          answer: ans,
        };
        if (raw.start && typeof raw.start === 'object') clean.start = { hundreds: Number(raw.start.hundreds) || 0, tens: Number(raw.start.tens) || 0, ones: Number(raw.start.ones) || 0 };
        return { item: clean };
      },
      score: function (item, expected, given) {
        var exp = String(expected || '').trim();
        var got = String(given || '').trim();
        var m = /^(\d+)\s*\((\d+)H\s+(\d+)T\s+(\d+)O\)/.exec(got);
        if (!m) return { correct: got === exp };
        var val = Number(m[1]), h = Number(m[2]), t = Number(m[3]), o = Number(m[4]);
        if (exp.indexOf(':') > 0) {
          return { correct: (val + ':' + h + 'H' + t + 'T' + o + 'O') === exp };
        }
        return { correct: String(val) === exp };
      },
      render: wrapManipRender(renderBaseTen, 'manip_base_ten'),
    },
    manip_fraction_bars: {
      id: 'manip_fraction_bars',
      title: 'Fraction Bars',
      labels: {
        manip_fraction_bars_title: 'Fraction Bars',
        manip_fraction_bars_directions: 'Use the fraction bars to shade or compare each fraction, then submit your answer.',
        manip_fraction_bars_practice_wrong: 'Expected answer: {answer}.',
      },
      prepare: function (raw) {
        var task = raw.task === 'compare' ? 'compare' : raw.task === 'add' ? 'add' : 'build';
        var ans;
        if (task === 'compare') {
          var rawSym = str(raw.targetSymbol != null ? raw.targetSymbol : raw.target, 4);
          if (rawSym !== '<' && rawSym !== '=' && rawSym !== '>') return { missing: ['targetSymbol'] };
          ans = rawSym;
        } else {
          if (raw.targetNum == null || raw.targetNum === '' || !isFinite(Number(raw.targetNum)) || raw.targetDen == null || raw.targetDen === '' || !(Number(raw.targetDen) >= 1)) {
            return { missing: ['targetNum', 'targetDen'] };
          }
          var tn = Math.max(0, Math.floor(Number(raw.targetNum)));
          var td = Math.max(1, Math.floor(Number(raw.targetDen)));
          var modeTag = raw.match === 'exact' ? 'exact' : 'eq';
          var forbid = raw.forbidDenom ? ('!' + Number(raw.forbidDenom)) : '';
          ans = modeTag + ':' + tn + '/' + td + forbid;
        }
        var clean = {
          id: str(raw.id, 40) || 'fb-1',
          word: str(raw.word || 'Fraction bar', 60),
          prompt: str(raw.prompt || 'Build the fraction on the bar.', 220),
          task: task,
          match: raw.match === 'exact' ? 'exact' : 'equivalent',
          denominators: Array.isArray(raw.denominators) && raw.denominators.length ? raw.denominators.slice(0, 10) : [2, 3, 4, 6, 8, 12],
          startDenom: Number(raw.startDenom) || 4,
          answer: ans,
        };
        if (Array.isArray(raw.referenceBars) && raw.referenceBars.length) clean.referenceBars = clone(raw.referenceBars);
        if (raw.forbidDenom) clean.forbidDenom = Number(raw.forbidDenom);
        return { item: clean };
      },
      score: function (item, expected, given) {
        var exp = String(expected || '').trim();
        var got = String(given || '').trim();
        if (exp === '<' || exp === '=' || exp === '>') return { correct: got === exp };
        var em = /^(exact|eq):(\d+)\/(\d+)(?:!(\d+))?$/.exec(exp);
        var gm = /^(\d+)\/(\d+)$/.exec(got);
        if (!em || !gm) return { correct: got === exp };
        var tn = Number(em[2]), td = Number(em[3]), forbid = em[4] ? Number(em[4]) : 0;
        var gn = Number(gm[1]), gd = Number(gm[2]);
        if (!(gd > 0)) return { correct: false };
        if (em[1] === 'exact') return { correct: gn === tn && gd === td };
        if (forbid && gd === forbid) return { correct: false };
        return { correct: gn * td === tn * gd };
      },
      render: wrapManipRender(renderFractionBars, 'manip_fraction_bars'),
    },
    manip_number_line: {
      id: 'manip_number_line',
      title: 'Interactive Number Line',
      labels: {
        manip_number_line_title: 'Interactive Number Line',
        manip_number_line_directions: 'Move the point along the number line using hop buttons or positions, then press Submit point.',
        manip_number_line_practice_wrong: 'Target position: {answer}.',
      },
      prepare: function (raw) {
        var tv = Number(raw.targetValue != null ? raw.targetValue : raw.target);
        if (!isFinite(tv)) return { missing: ['targetValue'] };
        var clean = {
          id: str(raw.id, 40) || 'nl-1',
          word: str(raw.word || 'Number line problem', 60),
          prompt: str(raw.prompt || 'Place the point on the number line.', 220),
          min: Number(raw.min != null ? raw.min : 0),
          max: Number(raw.max != null ? raw.max : 20),
          denom: Math.max(1, Math.floor(Number(raw.denom) || 1)),
          step: Number(raw.step) > 0 ? Number(raw.step) : (1 / Math.max(1, Math.floor(Number(raw.denom) || 1))),
          start: Number(raw.start != null ? raw.start : (raw.min != null ? raw.min : 0)),
          hops: Array.isArray(raw.hops) ? raw.hops.slice(0, 8) : undefined,
          answer: String(tv),
        };
        return { item: clean };
      },
      score: function (item, expected, given) {
        var parseVal = function (s) {
          var t = String(s || '').trim();
          var fm = /^(-?\d+)\/(\d+)$/.exec(t);
          if (fm && Number(fm[2]) > 0) return Number(fm[1]) / Number(fm[2]);
          var n = Number(t);
          return isFinite(n) ? n : NaN;
        };
        var ev = parseVal(expected), gv = parseVal(given);
        return { correct: isFinite(ev) && isFinite(gv) && Math.abs(ev - gv) < 0.01 };
      },
      render: wrapManipRender(renderNumberLine, 'manip_number_line'),
    },
    manip_balance_scale: {
      id: 'manip_balance_scale',
      title: 'Balance-Scale Equations',
      labels: {
        manip_balance_scale_title: 'Balance-Scale Equations',
        manip_balance_scale_directions: 'Use matching steps on both pans to isolate x, then submit the value of x.',
        manip_balance_scale_practice_wrong: 'Balanced solution: {answer}.',
      },
      prepare: function (raw) {
        var a = Math.max(1, Math.min(6, Math.floor(Number(raw.a) || 1)));
        var b = Math.max(-12, Math.min(18, Math.floor(Number(raw.b) || 0)));
        var c = Math.max(-24, Math.min(36, Math.floor(Number(raw.c) || 0)));
        var tx = (c - b) / a;
        if (!isFinite(tx)) return { missing: ['targetX'] };
        var eq = (a === 1 ? 'x' : a + 'x') + (b > 0 ? ' + ' + b : b < 0 ? ' - ' + Math.abs(b) : '') + ' = ' + c;
        return {
          item: {
            id: str(raw.id, 40) || 'bal-1',
            word: str(raw.word || eq, 60),
            prompt: str(raw.prompt || ('Solve ' + eq + ' on the balance scale.'), 220),
            a: a,
            b: b,
            c: c,
            answer: 'x=' + tx,
          },
        };
      },
      score: function (item, expected, given) {
        var parseX = function (s) {
          var m = /^(?:x\s*=\s*)?(-?\d+(?:\.\d+)?)$/.exec(String(s || '').trim().toLowerCase());
          return m ? Number(m[1]) : NaN;
        };
        var ev = parseX(expected), gv = parseX(given);
        return { correct: isFinite(ev) && isFinite(gv) && Math.abs(ev - gv) < 0.001 };
      },
      render: wrapManipRender(renderBalanceScale, 'manip_balance_scale'),
    },
    manip_clock: {
      id: 'manip_clock',
      title: 'Interactive Clock & Elapsed Time',
      labels: {
        manip_clock_title: 'Interactive Clock & Elapsed Time',
        manip_clock_directions: 'Move the clock hands using the minute and hour hop buttons or arrow keys, then submit your time.',
        manip_clock_practice_wrong: 'Target time: {answer}.',
      },
      prepare: function (raw) {
        var parseMin = function (val, fallback) {
          if (typeof val === 'number' && isFinite(val)) return ((Math.round(val) % 1440) + 1440) % 1440;
          var s = String(val || '').trim();
          if (/^\d+$/.test(s)) return ((Number(s) % 1440) + 1440) % 1440;
          var m = /^(\d{1,2})\s*:\s*(\d{2})(?:\s*(AM|PM))?$/i.exec(s);
          if (!m) return fallback;
          var h = Math.floor(Number(m[1])), mn = Math.floor(Number(m[2]));
          if (mn < 0 || mn > 59 || h < 0 || h > 23) return fallback;
          var ap = m[3] ? m[3].toUpperCase() : '';
          if (ap) {
            if (h < 1 || h > 12) return fallback;
            return (((h % 12) + (ap === 'PM' ? 12 : 0)) * 60 + mn) % 1440;
          }
          if (h === 12) return (12 * 60 + mn) % 1440;
          return (h * 60 + mn) % 1440;
        };
        var fmtMin = function (m, withPeriod) {
          var n = ((Math.round(m) % 1440) + 1440) % 1440;
          var h24 = Math.floor(n / 60);
          var h12 = h24 % 12 || 12;
          var mn = n % 60;
          return h12 + ':' + (mn < 10 ? '0' + mn : String(mn)) + (withPeriod ? (' ' + (h24 < 12 ? 'AM' : 'PM')) : '');
        };
        var task = raw.task === 'elapsed' ? 'elapsed' : 'set';
        var useAmPm = raw.useAmPm === true || (task === 'elapsed' && raw.useAmPm !== false);
        var startM = parseMin(raw.startMin != null ? raw.startMin : raw.startTime, 720);
        var targetM = parseMin(raw.targetMin != null ? raw.targetMin : raw.target, NaN);
        if (!isFinite(targetM)) return { missing: ['targetMin'] };
        var ans = fmtMin(targetM, useAmPm);
        return {
          item: {
            id: str(raw.id, 40) || 'clk-1',
            word: str(raw.word || (task === 'elapsed' ? 'Elapsed time' : 'Set clock'), 60),
            prompt: str(raw.prompt || (task === 'elapsed' ? ('Start at ' + fmtMin(startM, useAmPm) + ' and find the new time.') : ('Set the clock to ' + ans + '.')), 220),
            task: task,
            startMin: startM,
            useAmPm: useAmPm,
            hideDigital: raw.hideDigital !== false,
            answer: ans,
          },
        };
      },
      score: function (item, expected, given) {
        var parseTok = function (val) {
          var s = String(val == null ? '' : val).trim();
          if (/^\d+$/.test(s)) return { min: ((Number(s) % 1440) + 1440) % 1440, hasAmPm: false };
          var m = /^(\d{1,2})\s*:\s*(\d{2})(?:\s*(AM|PM))?$/i.exec(s);
          if (!m) return null;
          var h = Math.floor(Number(m[1])), mn = Math.floor(Number(m[2]));
          if (mn < 0 || mn > 59 || h < 0 || h > 23) return null;
          var ap = m[3] ? m[3].toUpperCase() : '';
          if (ap) {
            if (h < 1 || h > 12) return null;
            return { min: (((h % 12) + (ap === 'PM' ? 12 : 0)) * 60 + mn) % 1440, hasAmPm: true };
          }
          return { min: ((h % 12) * 60 + mn) % 720, hasAmPm: false };
        };
        var e = parseTok(expected);
        var g = parseTok(given);
        if (!e || !g) return { correct: String(expected || '').trim() === String(given || '').trim() };
        if (e.hasAmPm) {
          if (!g.hasAmPm) return { correct: false };
          return { correct: e.min === g.min };
        }
        return { correct: (e.min % 720) === (g.min % 720) };
      },
      render: wrapManipRender(renderClock, 'manip_clock'),
    },
    manip_area_model: {
      id: 'manip_area_model',
      title: 'Area Model & Multiplication Arrays',
      labels: {
        manip_area_model_title: 'Area Model & Multiplication Arrays',
        manip_area_model_directions: 'Build each multiplication array or complete the Tens and Ones partial-product boxes, then submit your work.',
        manip_area_model_practice_wrong: 'Target area model: {answer}.',
      },
      prepare: function (raw) {
        var task = raw.task === 'partial' ? 'partial' : 'array';
        if (task === 'partial') {
          var rawFa = Math.floor(Number(raw.factorA));
          var rawFb = Math.floor(Number(raw.factorB));
          if (!(isFinite(rawFa) && rawFa >= 11 && isFinite(rawFb) && rawFb >= 2)) return { missing: ['factorA', 'factorB'] };
          var fa = Math.min(99, rawFa);
          var fb = Math.min(9, rawFb);
          var tp = Math.floor(fa / 10) * 10;
          var op = fa % 10;
          var ansP = 'partial:' + (tp * fb) + '+' + (op * fb) + '=' + (fa * fb);
          return {
            item: {
              id: str(raw.id, 40) || 'am-1',
              word: str(raw.word || (fa + ' x ' + fb), 60),
              prompt: str(raw.prompt || ('Use the Tens and Ones area boxes to solve ' + fa + ' \u00d7 ' + fb + '.'), 220),
              task: 'partial',
              factorA: fa,
              factorB: fb,
              answer: ansP,
            },
          };
        }
        var rawTr = Math.floor(Number(raw.targetRows));
        var rawTc = Math.floor(Number(raw.targetCols));
        if (!(isFinite(rawTr) && rawTr >= 1 && isFinite(rawTc) && rawTc >= 1)) return { missing: ['targetRows', 'targetCols'] };
        var tr = Math.min(10, rawTr);
        var tc = Math.min(10, rawTc);
        var exact = raw.exactOrder === true;
        var mr = Math.max(8, Math.min(10, Math.floor(Number(raw.maxRows) || Math.max(8, tr + 2))));
        var mc = Math.max(8, Math.min(10, Math.floor(Number(raw.maxCols) || Math.max(8, tc + 2))));
        return {
          item: {
            id: str(raw.id, 40) || 'am-1',
            word: str(raw.word || (tr + ' x ' + tc), 60),
            prompt: str(raw.prompt || ('Build a ' + tr + ' \u00d7 ' + tc + ' multiplication array.'), 220),
            task: 'array',
            maxRows: mr,
            maxCols: mc,
            exactOrder: exact,
            answer: 'array:' + tr + 'x' + tc + (exact ? '!' : ''),
          },
        };
      },
      score: function (item, expected, given) {
        var exp = String(expected || '').trim();
        var got = String(given || '').trim();
        var pm = /^partial:(\d+)\+(\d+)=(\d+)$/.exec(exp);
        if (pm) {
          var gm = /^(\d+)\s*\+\s*(\d+)\s*=\s*(\d+)$/.exec(got);
          if (!gm) return { correct: false };
          return { correct: Number(gm[1]) === Number(pm[1]) && Number(gm[2]) === Number(pm[2]) && Number(gm[3]) === Number(pm[3]) };
        }
        var am = /^array:(\d+)x(\d+)(!?)$/.exec(exp);
        if (am) {
          var ga = /^(\d+)\s*[x\u00d7]\s*(\d+)(?:\s*=\s*(\d+))?$/i.exec(got);
          if (!ga) return { correct: false };
          var er = Number(am[1]), ec = Number(am[2]), strict = am[3] === '!';
          var gr = Number(ga[1]), gc = Number(ga[2]);
          if (ga[3] != null && Number(ga[3]) !== gr * gc) return { correct: false };
          return { correct: strict ? (gr === er && gc === ec) : ((gr === er && gc === ec) || (gr === ec && gc === er)) };
        }
        return { correct: got === exp };
      },
      render: wrapManipRender(renderAreaModel, 'manip_area_model'),
    },
  };

  // ---------------------------------------------------------------------------
  // Curated K-8 Starter Problem Sets (2 per manipulative)
  // ---------------------------------------------------------------------------
  var STARTER_SETS = [
    {
      id: 'b10_place_value_g2',
      activity: 'manip_base_ten',
      gradeBand: 'Grades 1-2',
      name: 'Build Numbers to 250 (Place Value)',
      title: 'Base-Ten Place Value Practice',
      summary: 'Build 2-digit and 3-digit numbers using hundreds flats, tens rods, and ones cubes.',
      suggestedGlossary: {
        Hundred: { es: 'Centena', ar: '\u0645\u0626\u0629' },
        Ten: { es: 'Decena', ar: '\u0639\u0634\u0631\u0629' },
        One: { es: 'Unidad', ar: '\u0648\u0627\u062d\u062f' },
        Digit: { es: 'D\u00edgito', ar: '\u0631\u0642\u0645' },
        Value: { es: 'Valor', ar: '\u0642\u064a\u0645\u0629' },
        Block: { es: 'Bloque', ar: '\u0645\u0643\u0639\u0628' },
      },
      adaptiveHints: {
        place_value: 'Count hundreds first, then tens rods, then ones cubes.',
      },
      adaptiveExamples: {
        place_value: 'Worked example: 134 = 1 hundred, 3 tens, and 4 ones.',
      },
      items: [
        { id: 'b10-1', skill: 'place_value', word: '34', prompt: 'Build 34 with base-ten blocks.', targetValue: 34, target: '34', match: 'value', hint: '34 has 3 tens and 4 ones.', workedExample: '30 + 4 = 3 tens + 4 ones.' },
        { id: 'b10-2', skill: 'place_value', word: '57', prompt: 'Build 57 with base-ten blocks.', targetValue: 57, target: '57', match: 'value', hint: 'Start with 5 tens rods (50), then add 7 ones cubes.', workedExample: '50 + 7 = 5 tens + 7 ones.' },
        { id: 'b10-3', skill: 'place_value', word: '126', prompt: 'Build 126 with base-ten blocks.', targetValue: 126, target: '126', match: 'value', hint: 'Use 1 hundred flat, 2 tens rods, and 6 ones cubes.', workedExample: '100 + 20 + 6 = 1 hundred + 2 tens + 6 ones.' },
        { id: 'b10-4', skill: 'place_value', word: '205', prompt: 'Build 205 with base-ten blocks.', targetValue: 205, target: '205', match: 'value', hint: 'Notice the 0 in the tens place: 2 hundreds, 0 tens, and 5 ones.', workedExample: '200 + 0 + 5 = 2 hundreds + 0 tens + 5 ones.' },
      ],
      stretchItems: [
        { id: 'b10-st1', word: '342', prompt: 'Stretch Challenge: Build 342 with hundreds, tens, and ones.', targetValue: 342, target: '342', match: 'value' },
      ],
    },
    {
      id: 'b10_regroup_add_g3',
      activity: 'manip_base_ten',
      gradeBand: 'Grades 2-3',
      name: 'Addition & Regrouping Trades',
      title: 'Base-Ten Regrouping Practice',
      summary: 'Start with blocks on the mat, add more, and trade 10 ones for 1 ten into standard form.',
      suggestedGlossary: {
        Regroup: { es: 'Reagrupar', ar: '\u0625\u0639\u0627\u062f\u0629 \u0627\u0644\u062a\u062c\u0645\u064a\u0639' },
        Trade: { es: 'Cambiar', ar: '\u062a\u0628\u062f\u064a\u0644' },
        Sum: { es: 'Suma', ar: '\u0645\u062c\u0645\u0648\u0639' },
        Ten: { es: 'Decena', ar: '\u0639\u0634\u0631\u0629' },
        One: { es: 'Unidad', ar: '\u0648\u0627\u062d\u062f' },
        Standard: { es: 'Forma est\u00e1ndar', ar: '\u0627\u0644\u0635\u064a\u063a\u0629 \u0627\u0644\u0642\u064a\u0627\u0633\u064a\u0629' },
      },
      adaptiveHints: {
        regroup: 'Whenever you have 10 or more ones, press Trade 10 ones -> 1 ten.',
      },
      adaptiveExamples: {
        regroup: 'Worked example: 2 tens + 13 ones -> trade 10 ones -> 3 tens + 3 ones = 33.',
      },
      items: [
        { id: 'reg-1', skill: 'regroup', word: 'Regroup 2T 14O', prompt: 'Regroup 2 tens and 14 ones into standard place-value blocks.', start: { hundreds: 0, tens: 2, ones: 14 }, targetValue: 34, target: '34', match: 'exact', hint: 'Trade 10 ones for 1 ten so 4 ones remain.', workedExample: '2 tens + 14 ones -> trade 10 ones for 1 ten -> 3 tens + 4 ones = 34.' },
        { id: 'reg-2', skill: 'regroup', word: '18 + 15', prompt: 'Start at 18, add 15 more, and regroup into standard form.', start: { hundreds: 0, tens: 1, ones: 8 }, targetValue: 33, target: '33', match: 'exact', hint: 'Add 1 ten and 5 ones to get 13 ones, then trade 10 ones for 1 ten.', workedExample: '18 + 15 = 2 tens + 13 ones -> trade 10 ones -> 3 tens + 3 ones = 33.' },
        { id: 'reg-3', skill: 'regroup', word: '47 + 26', prompt: 'Start at 47, add 26 more, and regroup into standard form.', start: { hundreds: 0, tens: 4, ones: 7 }, targetValue: 73, target: '73', match: 'exact', hint: '7 ones + 6 ones = 13 ones. Trade 10 ones for 1 ten.', workedExample: '47 + 26 = 6 tens + 13 ones -> trade 10 ones -> 7 tens + 3 ones = 73.' },
        { id: 'reg-4', skill: 'regroup', word: 'Regroup 11T 5O', prompt: 'Regroup 11 tens and 5 ones into standard place-value blocks.', start: { hundreds: 0, tens: 11, ones: 5 }, targetValue: 115, target: '115', match: 'exact', hint: 'Trade 10 tens for 1 hundred.', workedExample: '11 tens + 5 ones -> trade 10 tens for 1 hundred -> 1 hundred + 1 ten + 5 ones = 115.' },
      ],
      stretchItems: [
        { id: 'reg-st1', word: '68 + 57', prompt: 'Stretch Challenge: Start at 68, add 57, and regroup into standard form.', start: { hundreds: 0, tens: 6, ones: 8 }, targetValue: 125, target: '125', match: 'exact' },
      ],
    },
    {
      id: 'frac_equiv_g4',
      activity: 'manip_fraction_bars',
      gradeBand: 'Grades 3-4',
      name: 'Equivalent Fractions (Halves to Twelfths)',
      title: 'Equivalent Fraction Bars',
      summary: 'Match reference bars by choosing a new denominator and shading an equal length.',
      suggestedGlossary: {
        Fraction: { es: 'Fracci\u00f3n', ar: '\u0643\u0633\u0631' },
        Equivalent: { es: 'Equivalente', ar: '\u0645\u062a\u0643\u0627\u0641\u0626' },
        Numerator: { es: 'Numerador', ar: '\u0627\u0644\u0628\u0633\u0637' },
        Denominator: { es: 'Denominador', ar: '\u0627\u0644\u0645\u0642\u0627\u0645' },
        Half: { es: 'Mitad', ar: '\u0646\u0635\u0641' },
        Whole: { es: 'Entero', ar: '\u0643\u0644' },
      },
      adaptiveHints: {
        equiv: 'Line up the right edge of your shaded parts with the reference bar above.',
      },
      adaptiveExamples: {
        equiv: 'Worked example: 1/2 lines up with 2/4, 3/6, and 4/8.',
      },
      items: [
        { id: 'fe-1', skill: 'equiv', word: 'Equivalent to 1/2', prompt: 'Build a fraction equivalent to 1/2 using a different bar size.', task: 'build', match: 'equivalent', forbidDenom: 2, targetNum: 1, targetDen: 2, target: '2/4', denominators: [2, 3, 4, 6, 8, 12], startDenom: 4, referenceBars: [{ label: 'Reference: 1/2', num: 1, den: 2 }], hint: 'Try fourths (2/4), sixths (3/6), or eighths (4/8).', workedExample: '1/2 = (1 x 2)/(2 x 2) = 2/4, so shade 2 parts on the fourths bar.' },
        { id: 'fe-2', skill: 'equiv', word: 'Equivalent to 1/3', prompt: 'Build a fraction equivalent to 1/3 using a different bar size.', task: 'build', match: 'equivalent', forbidDenom: 3, targetNum: 1, targetDen: 3, target: '2/6', denominators: [3, 4, 6, 8, 12], startDenom: 6, referenceBars: [{ label: 'Reference: 1/3', num: 1, den: 3 }], hint: 'Split each third in half to make sixths (2/6) or twelfths (4/12).', workedExample: '1/3 = (1 x 2)/(3 x 2) = 2/6, which lines up with the 1/3 bar.' },
        { id: 'fe-3', skill: 'equiv', word: 'Equivalent to 3/4', prompt: 'Build a fraction equivalent to 3/4 using eighths or twelfths.', task: 'build', match: 'equivalent', forbidDenom: 4, targetNum: 3, targetDen: 4, target: '6/8', denominators: [4, 6, 8, 12], startDenom: 8, referenceBars: [{ label: 'Reference: 3/4', num: 3, den: 4 }], hint: 'Multiply top and bottom of 3/4 by 2 to get 6/8.', workedExample: '3/4 = (3 x 2)/(4 x 2) = 6/8 (or 9/12 on the twelfths bar).' },
        { id: 'fe-4', skill: 'equiv', word: 'Equivalent to 2/3', prompt: 'Build a fraction equivalent to 2/3 using a different bar size.', task: 'build', match: 'equivalent', forbidDenom: 3, targetNum: 2, targetDen: 3, target: '4/6', denominators: [3, 4, 6, 9, 12], startDenom: 6, referenceBars: [{ label: 'Reference: 2/3', num: 2, den: 3 }], hint: 'Two thirds equals four sixths (4/6).', workedExample: '2/3 = (2 x 2)/(3 x 2) = 4/6 (or 8/12 on the twelfths bar).' },
      ],
      stretchItems: [
        { id: 'fe-st1', word: 'Equivalent to 5/6', prompt: 'Stretch Challenge: Build a fraction equivalent to 5/6 using twelfths.', task: 'build', match: 'exact', targetNum: 10, targetDen: 12, target: '10/12', denominators: [6, 8, 10, 12], startDenom: 12, referenceBars: [{ label: 'Reference: 5/6', num: 5, den: 6 }] },
      ],
    },
    {
      id: 'frac_compare_add_g5',
      activity: 'manip_fraction_bars',
      gradeBand: 'Grades 4-5',
      name: 'Compare & Add Fractions',
      title: 'Fraction Comparison & Addition',
      summary: 'Compare two shaded bars using <, =, > and shade visual fraction sums.',
      suggestedGlossary: {
        Compare: { es: 'Comparar', ar: '\u0645\u0642\u0627\u0631\u0646\u0629' },
        Greater: { es: 'Mayor que', ar: '\u0623\u0643\u0628\u0631 \u0645\u0646' },
        Less: { es: 'Menor que', ar: '\u0623\u0635\u063a\u0631 \u0645\u0646' },
        Equal: { es: 'Igual a', ar: '\u064a\u0633\u0627\u0648\u064a' },
        Denominator: { es: 'Denominador', ar: '\u0627\u0644\u0645\u0642\u0627\u0645' },
        Sum: { es: 'Suma', ar: '\u0645\u062c\u0645\u0648\u0639' },
      },
      adaptiveHints: {
        frac_ops: 'Compare total shaded width, or pick a common denominator bar to combine parts.',
      },
      adaptiveExamples: {
        frac_ops: 'Worked example: 1/2 + 1/4 = 2/4 + 1/4 = 3/4.',
      },
      items: [
        { id: 'fc-1', skill: 'frac_ops', word: '2/3 ? 3/6', prompt: 'Compare 2/3 and 3/6. Choose <, =, or >.', task: 'compare', targetSymbol: '>', target: '>', referenceBars: [{ label: 'First bar: 2/3', num: 2, den: 3 }, { label: 'Second bar: 3/6', num: 3, den: 6 }], hint: '2/3 equals 4/6, which is longer than 3/6.', workedExample: 'Rewrite 2/3 as 4/6. Since 4/6 > 3/6, choose >.' },
        { id: 'fc-2', skill: 'frac_ops', word: '2/4 ? 4/8', prompt: 'Compare 2/4 and 4/8. Choose <, =, or >.', task: 'compare', targetSymbol: '=', target: '=', referenceBars: [{ label: 'First bar: 2/4', num: 2, den: 4 }, { label: 'Second bar: 4/8', num: 4, den: 8 }], hint: 'Both bars cover exactly half the strip.', workedExample: '2/4 = 1/2 and 4/8 = 1/2, so the shaded lengths match (=).' },
        { id: 'fc-3', skill: 'frac_ops', word: '1/2 + 1/4', prompt: 'Shade the sum of 1/2 + 1/4 on your fraction bar.', task: 'add', match: 'equivalent', targetNum: 3, targetDen: 4, target: '3/4', denominators: [2, 4, 6, 8], startDenom: 4, referenceBars: [{ label: 'First addend: 1/2', num: 1, den: 2 }, { label: 'Second addend: 1/4', num: 1, den: 4 }], hint: '1/2 is 2/4, so 2/4 + 1/4 = 3/4.', workedExample: 'Convert 1/2 to 2/4, then add 2/4 + 1/4 = 3/4 (shade 3 fourths).' },
        { id: 'fc-4', skill: 'frac_ops', word: '1/3 + 1/6', prompt: 'Shade the sum of 1/3 + 1/6 on your fraction bar.', task: 'add', match: 'equivalent', targetNum: 3, targetDen: 6, target: '3/6', denominators: [2, 3, 6, 12], startDenom: 6, referenceBars: [{ label: 'First addend: 1/3', num: 1, den: 3 }, { label: 'Second addend: 1/6', num: 1, den: 6 }], hint: '1/3 equals 2/6. Combine 2/6 + 1/6 = 3/6 (or 1/2).', workedExample: 'Convert 1/3 to 2/6, then add 2/6 + 1/6 = 3/6 (shade 3 sixths).' },
      ],
      stretchItems: [
        { id: 'fc-st1', word: '1/4 + 3/8', prompt: 'Stretch Challenge: Shade the sum of 1/4 + 3/8 on your bar.', task: 'add', match: 'equivalent', targetNum: 5, targetDen: 8, target: '5/8', denominators: [4, 6, 8, 12], startDenom: 8, referenceBars: [{ label: 'First addend: 1/4', num: 1, den: 4 }, { label: 'Second addend: 3/8', num: 3, den: 8 }] },
      ],
    },
    {
      id: 'nl_add_sub_g2',
      activity: 'manip_number_line',
      gradeBand: 'Grades 1-3',
      name: 'Addition & Subtraction Hops (0 to 20)',
      title: 'Number Line Hops to 20',
      summary: 'Start at the first number and make +1, +5, +10, or -1 hops to model sums and differences.',
      suggestedGlossary: {
        Add: { es: 'Sumar', ar: '\u062c\u0645\u0639' },
        Subtract: { es: 'Restar', ar: '\u0637\u0631\u062d' },
        Hop: { es: 'Salto', ar: '\u0642\u0641\u0632\u0629' },
        Difference: { es: 'Diferencia', ar: '\u0641\u0631\u0642' },
        Start: { es: 'Inicio', ar: '\u0628\u062f\u0627\u064a\u0629' },
        Target: { es: 'Meta', ar: '\u0647\u062f\u0641' },
      },
      adaptiveHints: {
        nl_ops: 'Hop right (+) to add and hop left (-) to subtract. Break bigger jumps into 5s and 1s.',
      },
      adaptiveExamples: {
        nl_ops: 'Worked example: 7 + 6 -> start at 7, hop +5 to 12, then hop +1 to 13.',
      },
      items: [
        { id: 'nl-1', skill: 'nl_ops', word: '6 + 7', prompt: 'Start at 6 and hop +7 to model 6 + 7.', min: 0, max: 20, step: 1, denom: 1, start: 6, targetValue: 13, target: '13', hops: [-5, -1, 1, 5], hint: 'From 6, hop +5 to 11, then +1 twice to land on 13.', workedExample: '6 + 5 = 11; 11 + 1 = 12; 12 + 1 = 13.' },
        { id: 'nl-2', skill: 'nl_ops', word: '15 - 6', prompt: 'Start at 15 and hop back 6 to model 15 - 6.', min: 0, max: 20, step: 1, denom: 1, start: 15, targetValue: 9, target: '9', hops: [-5, -1, 1, 5], hint: 'From 15, hop -5 to 10, then -1 to 9.', workedExample: '15 - 5 = 10; 10 - 1 = 9.' },
        { id: 'nl-3', skill: 'nl_ops', word: '8 + 11', prompt: 'Start at 8 and hop +11 to model 8 + 11.', min: 0, max: 20, step: 1, denom: 1, start: 8, targetValue: 19, target: '19', hops: [-5, -1, 1, 5, 10], hint: 'From 8, hop +10 to 18, then +1 to 19.', workedExample: '8 + 10 = 18; 18 + 1 = 19.' },
        { id: 'nl-4', skill: 'nl_ops', word: '18 - 9', prompt: 'Start at 18 and hop back 9 to model 18 - 9.', min: 0, max: 20, step: 1, denom: 1, start: 18, targetValue: 9, target: '9', hops: [-5, -1, 1, 5], hint: 'Hop -5 to 13, then -1 four times to land on 9.', workedExample: '18 - 5 = 13; 13 - 4 = 9.' },
      ],
      stretchItems: [
        { id: 'nl-st1', word: '7 + 12', prompt: 'Stretch Challenge: Start at 7 and model 7 + 12.', min: 0, max: 20, step: 1, denom: 1, start: 7, targetValue: 19, target: '19', hops: [-5, -1, 1, 5, 10] },
      ],
    },
    {
      id: 'nl_integers_fracs_g6',
      activity: 'manip_number_line',
      gradeBand: 'Grades 5-7',
      name: 'Signed Integers & Fraction Number Lines',
      title: 'Integers & Fractions Number Line',
      summary: 'Plot and hop across negative integers (-6 to 6) and fourths (0 to 2).',
      suggestedGlossary: {
        Integer: { es: 'N\u00famero entero', ar: '\u0639\u062f\u062f \u0635\u062d\u064a\u062d' },
        Positive: { es: 'Positivo', ar: '\u0645\u0648\u062c\u0628' },
        Negative: { es: 'Negativo', ar: '\u0633\u0627\u0644\u0628' },
        Zero: { es: 'Cero', ar: '\u0635\u0641\u0631' },
        Opposite: { es: 'Opuesto', ar: '\u0645\u0639\u0643\u0648\u0633' },
        Interval: { es: 'Intervalo', ar: '\u0641\u062a\u0631\u0629' },
      },
      adaptiveHints: {
        signed_nl: 'Negative hops move left past zero; positive hops move right.',
      },
      adaptiveExamples: {
        signed_nl: 'Worked example: 2 + (-5) -> start at 2, hop left 2 to 0, then left 3 more to -3.',
      },
      items: [
        { id: 'nli-1', skill: 'signed_nl', word: '3 + (-5)', prompt: 'Start at 3 and hop -5 to model 3 + (-5).', min: -6, max: 6, step: 1, denom: 1, start: 3, targetValue: -2, target: '-2', hops: [-5, -1, 1, 5], hint: 'Move 3 steps left to 0, then 2 more steps left to -2.', workedExample: '3 - 3 = 0, then 0 - 2 = -2.' },
        { id: 'nli-2', skill: 'signed_nl', word: '-4 + 7', prompt: 'Start at -4 and hop +7 to model -4 + 7.', min: -6, max: 6, step: 1, denom: 1, start: -4, targetValue: 3, target: '3', hops: [-5, -1, 1, 5], hint: 'From -4, move 4 right to 0 and 3 more right to 3.', workedExample: '-4 + 5 = 1; 1 + 1 + 1 = 3.' },
        { id: 'nli-3', skill: 'signed_nl', word: '1/4 + 1/2', prompt: 'Start at 1/4 and hop +1/2 on the fourths number line.', min: 0, max: 2, step: 0.25, denom: 4, start: 0.25, targetValue: 0.75, target: '3/4', hops: [-0.25, 0.25, 0.5], hint: '1/2 is two fourths (2/4). From 1/4, hop +1/2 to 3/4.', workedExample: '1/4 + 2/4 = 3/4 (one +1/2 hop from 1/4).' },
        { id: 'nli-4', skill: 'signed_nl', word: 'Plot 5/4', prompt: 'Start at 0 and place the point at 5/4 (1 and 1/4).', min: 0, max: 2, step: 0.25, denom: 4, start: 0, targetValue: 1.25, target: '5/4', hops: [-0.25, 0.25, 0.5, 1], hint: '4/4 equals 1 whole, so 5/4 is one fourth past 1.', workedExample: '0 + 1 = 4/4, then + 1/4 = 5/4.' },
      ],
      stretchItems: [
        { id: 'nli-st1', word: '-5 + 9', prompt: 'Stretch Challenge: Start at -5 and model -5 + 9.', min: -6, max: 6, step: 1, denom: 1, start: -5, targetValue: 4, target: '4', hops: [-5, -1, 1, 5] },
      ],
    },
    {
      id: 'bal_one_step_g6',
      activity: 'manip_balance_scale',
      gradeBand: 'Grades 5-6',
      name: 'One-Step Balance Equations',
      title: 'One-Step Balance-Scale Equations',
      summary: 'Isolate x using matching -1/+1 or equal-group division steps on both pans.',
      suggestedGlossary: {
        Equation: { es: 'Ecuaci\u00f3n', ar: '\u0645\u0639\u0627\u062f\u0644\u0629' },
        Variable: { es: 'Variable', ar: '\u0645\u062a\u063a\u064a\u0631' },
        Balance: { es: 'Equilibrio', ar: '\u062a\u0648\u0627\u0632\u0646' },
        Equal: { es: 'Igual', ar: '\u0645\u062a\u0633\u0627\u0648\u064d' },
        Solve: { es: 'Resolver', ar: '\u062d\u0644' },
        Divide: { es: 'Dividir', ar: '\u0642\u0633\u0645\u0629' },
      },
      adaptiveHints: {
        one_step: 'Do the exact same step to both pans so the beam stays level until one x is alone.',
      },
      adaptiveExamples: {
        one_step: 'Worked example: x + 3 = 7 -> subtract 1 three times from both pans -> x = 4.',
      },
      items: [
        { id: 'b1-1', skill: 'one_step', word: 'x + 3 = 7', prompt: 'Balance both pans to solve x + 3 = 7.', a: 1, b: 3, c: 7, targetX: 4, target: 'x=4', hint: 'Remove 1 from both sides three times until x is alone.', workedExample: 'Subtract 3 from both pans: x + 3 - 3 = 7 - 3, so x = 4.' },
        { id: 'b1-2', skill: 'one_step', word: 'x + 5 = 11', prompt: 'Balance both pans to solve x + 5 = 11.', a: 1, b: 5, c: 11, targetX: 6, target: 'x=6', hint: 'Remove 5 unit weights from both sides.', workedExample: 'Subtract 5 from both pans: x + 5 - 5 = 11 - 5, so x = 6.' },
        { id: 'b1-3', skill: 'one_step', word: '2x = 8', prompt: 'Split both pans into equal groups to solve 2x = 8.', a: 2, b: 0, c: 8, targetX: 4, target: 'x=4', hint: 'Use Split into 2 equal groups (divide both sides by 2).', workedExample: 'Divide both pans into 2 equal groups: 2x / 2 = 8 / 2, so x = 4.' },
        { id: 'b1-4', skill: 'one_step', word: '3x = 12', prompt: 'Split both pans into equal groups to solve 3x = 12.', a: 3, b: 0, c: 12, targetX: 4, target: 'x=4', hint: 'Divide both sides by 3 to find one x.', workedExample: 'Divide both pans into 3 equal groups: 3x / 3 = 12 / 3, so x = 4.' },
      ],
      stretchItems: [
        { id: 'b1-st1', word: '4x = 20', prompt: 'Stretch Challenge: Solve 4x = 20 on the balance scale.', a: 4, b: 0, c: 20, targetX: 5, target: 'x=5' },
      ],
    },
    {
      id: 'bal_two_step_g7',
      activity: 'manip_balance_scale',
      gradeBand: 'Grades 6-8',
      name: 'Two-Step Balance Equations',
      title: 'Two-Step Balance-Scale Equations',
      summary: 'Remove constant weights first, then split equal groups to solve ax + b = c.',
      suggestedGlossary: {
        Equation: { es: 'Ecuaci\u00f3n', ar: '\u0645\u0639\u0627\u062f\u0644\u0629' },
        Constant: { es: 'Constante', ar: '\u062b\u0627\u0628\u062a' },
        Coefficient: { es: 'Coeficiente', ar: '\u0645\u0639\u0627\u0645\u0644' },
        Inverse: { es: 'Operaci\u00f3n inversa', ar: '\u0639\u0645\u0644\u064a\u0629 \u0639\u0643\u0633\u064a\u0629' },
        Isolate: { es: 'Despejar', ar: '\u0639\u0632\u0644' },
        Solution: { es: 'Soluci\u00f3n', ar: '\u062d\u0644' },
      },
      adaptiveHints: {
        two_step: 'First clear the extra unit weights (+ or - on both sides), then divide both sides by the number of x boxes.',
      },
      adaptiveExamples: {
        two_step: 'Worked example: 2x + 2 = 10 -> remove 2 from both pans (2x = 8) -> divide by 2 (x = 4).',
      },
      items: [
        { id: 'b2-1', skill: 'two_step', word: '2x + 2 = 10', prompt: 'Solve 2x + 2 = 10 on the balance scale.', a: 2, b: 2, c: 10, targetX: 4, target: 'x=4', hint: 'Remove 2 ones from both pans to get 2x = 8, then divide by 2.', workedExample: 'Step 1: 2x + 2 - 2 = 10 - 2 -> 2x = 8. Step 2: divide by 2 -> x = 4.' },
        { id: 'b2-2', skill: 'two_step', word: '3x + 1 = 10', prompt: 'Solve 3x + 1 = 10 on the balance scale.', a: 3, b: 1, c: 10, targetX: 3, target: 'x=3', hint: 'Remove 1 from both pans (3x = 9), then split into 3 equal groups.', workedExample: 'Step 1: 3x + 1 - 1 = 10 - 1 -> 3x = 9. Step 2: divide by 3 -> x = 3.' },
        { id: 'b2-3', skill: 'two_step', word: '2x + 4 = 14', prompt: 'Solve 2x + 4 = 14 on the balance scale.', a: 2, b: 4, c: 14, targetX: 5, target: 'x=5', hint: 'Remove 4 from both pans (2x = 10), then divide by 2.', workedExample: 'Step 1: 2x + 4 - 4 = 14 - 4 -> 2x = 10. Step 2: divide by 2 -> x = 5.' },
        { id: 'b2-4', skill: 'two_step', word: '4x + 2 = 14', prompt: 'Solve 4x + 2 = 14 on the balance scale.', a: 4, b: 2, c: 14, targetX: 3, target: 'x=3', hint: 'Remove 2 from both pans (4x = 12), then divide by 4.', workedExample: 'Step 1: 4x + 2 - 2 = 14 - 2 -> 4x = 12. Step 2: divide by 4 -> x = 3.' },
      ],
      stretchItems: [
        { id: 'b2-st1', word: '3x + 4 = 19', prompt: 'Stretch Challenge: Solve 3x + 4 = 19 on the balance scale.', a: 3, b: 4, c: 19, targetX: 5, target: 'x=5' },
      ],
    },
    {
      id: 'clk_tell_time_g2',
      activity: 'manip_clock',
      gradeBand: 'Grades 1-3',
      name: 'Set the Analog Clock (Hours & Minutes)',
      title: 'Interactive Clock Practice',
      summary: 'Move the hour and minute hands to show exact times to the 5-minute and 1-minute mark.',
      suggestedGlossary: {
        Clock: { es: 'Reloj', ar: '\u0633\u0627\u0639\u0629' },
        Hour: { es: 'Hora', ar: '\u0633\u0627\u0639\u0629' },
        Minute: { es: 'Minuto', ar: '\u062f\u0642\u064a\u0642\u0629' },
        Quarter: { es: 'Cuarto', ar: '\u0631\u0628\u0639' },
        Half: { es: 'Media', ar: '\u0646\u0635\u0641' },
        Dial: { es: 'Car\u00e1tula', ar: '\u0642\u0631\u0635 \u0627\u0644\u0633\u0627\u0639\u0629' },
      },
      adaptiveHints: {
        set_time: 'Count around the dial by 5s for each number (1 = 5m, 3 = 15m, 6 = 30m, 9 = 45m), then add single minutes.',
      },
      adaptiveExamples: {
        set_time: 'Worked example: 3:45 = 3 hours and 45 minutes. The hour hand moves past 3 toward 4, and the minute hand points to 9.',
      },
      items: [
        { id: 'clk-1', skill: 'set_time', task: 'set', word: 'Show 3:45', prompt: 'Show 3:45 on the analog clock.', startMin: 720, targetMin: 945, useAmPm: false, target: '3:45', hint: 'Add 3 hours (+60m three times) and 45 minutes (+15m three times).', workedExample: '12:00 + 3 hours = 3:00, then +45 minutes = 3:45 (minute hand on 9).' },
        { id: 'clk-2', skill: 'set_time', task: 'set', word: 'Show 7:20', prompt: 'Show 7:20 on the analog clock.', startMin: 720, targetMin: 1160, useAmPm: false, target: '7:20', hint: '20 minutes puts the minute hand on 4 (4 x 5 = 20).', workedExample: 'Move the hour hand past 7 and hop +15m then +5m to reach 7:20.' },
        { id: 'clk-3', skill: 'set_time', task: 'set', word: 'Show 10:05', prompt: 'Show 10:05 on the analog clock.', startMin: 720, targetMin: 605, useAmPm: false, target: '10:05', hint: '05 minutes puts the minute hand on 1.', workedExample: 'Subtract 2 hours from 12:00 to get 10:00, then add +5m for 10:05.' },
        { id: 'clk-4', skill: 'set_time', task: 'set', word: 'Show 4:37', prompt: 'Show 4:37 on the analog clock.', startMin: 720, targetMin: 997, useAmPm: false, target: '4:37', hint: 'Reach 4:35 (minute hand on 7), then add +1m twice.', workedExample: '4:30 + 5m = 4:35, then +1m + 1m = 4:37.' },
      ],
      stretchItems: [
        { id: 'clk-st1', task: 'set', word: 'Show 11:52', prompt: 'Stretch Challenge: Show 11:52 on the analog clock.', startMin: 720, targetMin: 712, useAmPm: false, target: '11:52' },
      ],
    },
    {
      id: 'clk_elapsed_time_g3',
      activity: 'manip_clock',
      gradeBand: 'Grades 3-4',
      name: 'Elapsed Time & AM/PM Rollover',
      title: 'Elapsed Time Clock Lab',
      summary: 'Hop forward and backward across hours, quarter-hours, and noon AM/PM transitions.',
      suggestedGlossary: {
        Elapsed: { es: 'Transcurrido', ar: '\u0627\u0644\u0648\u0642\u062a \u0627\u0644\u0645\u0646\u0642\u0636\u064a' },
        Start: { es: 'Inicio', ar: '\u0628\u062f\u0627\u064a\u0629' },
        End: { es: 'Fin', ar: '\u0646\u0647\u0627\u064a\u0629' },
        Noon: { es: 'Mediod\u00eda', ar: '\u0627\u0644\u0638\u0647\u0631' },
        Before: { es: 'Antes', ar: '\u0642\u0628\u0644' },
        After: { es: 'Despu\u00e9s', ar: '\u0628\u0639\u062f' },
      },
      adaptiveHints: {
        elapsed_time: 'Break elapsed time into friendly hops (+60m, +15m, +5m, +1m) and watch AM switch to PM when crossing 12:00.',
      },
      adaptiveExamples: {
        elapsed_time: 'Worked example: 2:15 PM + 45 minutes -> +15m is 2:30 PM, +15m is 2:45 PM, +15m is 3:00 PM.',
      },
      items: [
        { id: 'el-1', skill: 'elapsed_time', task: 'elapsed', word: '2:15 PM + 45m', prompt: 'Start at 2:15 PM. Add 45 minutes. What time is it?', startMin: 855, targetMin: 900, useAmPm: true, target: '3:00 PM', hint: '15 minutes + 45 minutes = 60 minutes (1 full hour).', workedExample: '2:15 PM + 15m = 2:30 PM; +15m = 2:45 PM; +15m = 3:00 PM.' },
        { id: 'el-2', skill: 'elapsed_time', task: 'elapsed', word: '11:30 AM + 45m', prompt: 'Start at 11:30 AM. Add 45 minutes. What time is it?', startMin: 690, targetMin: 735, useAmPm: true, target: '12:15 PM', hint: 'Add 30 minutes to reach 12:00 PM (noon), then 15 minutes more.', workedExample: '11:30 AM + 30m = 12:00 PM (rolls to PM), then +15m = 12:15 PM.' },
        { id: 'el-3', skill: 'elapsed_time', task: 'elapsed', word: '4:10 PM - 25m', prompt: 'Start at 4:10 PM. Subtract 25 minutes. What time was it?', startMin: 970, targetMin: 945, useAmPm: true, target: '3:45 PM', hint: 'Go back 10 minutes to 4:00 PM, then back 15 more minutes.', workedExample: '4:10 PM - 5m - 5m = 4:00 PM; 4:00 PM - 15m = 3:45 PM.' },
        { id: 'el-4', skill: 'elapsed_time', task: 'elapsed', word: '9:40 AM + 1h 35m', prompt: 'Start at 9:40 AM. Add 1 hour and 35 minutes. What time is it?', startMin: 580, targetMin: 675, useAmPm: true, target: '11:15 AM', hint: 'Add +60m to reach 10:40 AM, then +20m to 11:00 AM, then +15m.', workedExample: '9:40 AM + 60m = 10:40 AM; +15m = 10:55 AM; +5m = 11:00 AM; +15m = 11:15 AM.' },
      ],
      stretchItems: [
        { id: 'el-st1', task: 'elapsed', word: '11:20 PM + 55m', prompt: 'Stretch Challenge: Start at 11:20 PM. Add 55 minutes. What time is it?', startMin: 1400, targetMin: 15, useAmPm: true, target: '12:15 AM' },
      ],
    },
    {
      id: 'am_arrays_partial_g4',
      activity: 'manip_area_model',
      gradeBand: 'Grades 3-4',
      name: 'Multiplication Arrays & Partial Products',
      title: 'Area Model & Array Practice',
      summary: 'Build basic rectangular arrays (like 4 x 6) and split 2-digit x 1-digit area models (like 14 x 6) into Tens and Ones.',
      suggestedGlossary: {
        Array: { es: 'Matriz', ar: '\u0645\u0635\u0641\u0648\u0641\u0629' },
        Row: { es: 'Fila', ar: '\u0635\u0641' },
        Column: { es: 'Columna', ar: '\u0639\u0645\u0648\u062f' },
        Factor: { es: 'Factor', ar: '\u0639\u0627\u0645\u0644' },
        Product: { es: 'Producto', ar: '\u062d\u0627\u0635\u0644 \u0627\u0644\u0636\u0631\u0628' },
        Area: { es: '\u00c1rea', ar: '\u0627\u0644\u0645\u0633\u0627\u062d\u0629' },
      },
      adaptiveHints: {
        array_model: 'Use the rows and columns controls or tap a grid square to shade a matching rectangle.',
        partial_products: 'Break the 2-digit number into Tens + Ones, multiply each box, then add both partial products.',
      },
      adaptiveExamples: {
        array_model: 'Worked example: 4 x 6 = 4 rows with 6 squares in each row = 24 squares.',
        partial_products: 'Worked example: 14 x 6 = (10 x 6) + (4 x 6) = 60 + 24 = 84.',
      },
      items: [
        { id: 'am-1', skill: 'array_model', task: 'array', word: '4 x 6', prompt: 'Build a 4 \u00d7 6 rectangular array to model 4 \u00d7 6.', targetRows: 4, targetCols: 6, maxRows: 8, maxCols: 8, target: '4x6=24', hint: 'Shade 4 rows with 6 columns in each row (24 total squares).', workedExample: '4 rows of 6 squares: 6 + 6 + 6 + 6 = 24.' },
        { id: 'am-2', skill: 'array_model', task: 'array', word: '3 x 7', prompt: 'Build a 3 \u00d7 7 rectangular array to model 3 \u00d7 7.', targetRows: 3, targetCols: 7, maxRows: 8, maxCols: 8, target: '3x7=21', hint: 'Shade 3 rows across 7 columns.', workedExample: '3 rows of 7 squares: 7 + 7 + 7 = 21.' },
        { id: 'am-3', skill: 'partial_products', task: 'partial', word: '14 x 6', prompt: 'Split 14 \u00d7 6 into Tens (10 \u00d7 6) and Ones (4 \u00d7 6), then enter each partial product and the combined total.', factorA: 14, factorB: 6, target: '60+24=84', hint: '10 x 6 = 60 and 4 x 6 = 24. Now add 60 + 24.', workedExample: 'Tens: 10 x 6 = 60. Ones: 4 x 6 = 24. Total: 60 + 24 = 84.' },
        { id: 'am-4', skill: 'partial_products', task: 'partial', word: '23 x 4', prompt: 'Split 23 \u00d7 4 into Tens (20 \u00d7 4) and Ones (3 \u00d7 4), then enter each partial product and the combined total.', factorA: 23, factorB: 4, target: '80+12=92', hint: '20 x 4 = 80 and 3 x 4 = 12. Add 80 + 12.', workedExample: 'Tens: 20 x 4 = 80. Ones: 3 x 4 = 12. Total: 80 + 12 = 92.' },
      ],
      stretchItems: [
        { id: 'am-st1', task: 'partial', word: '36 x 5', prompt: 'Stretch Challenge: Split 36 \u00d7 5 into Tens and Ones partial products.', factorA: 36, factorB: 5, target: '150+30=180' },
      ],
    },
    {
      id: 'am_partial_products_g4',
      activity: 'manip_area_model',
      gradeBand: 'Grades 4-5',
      name: '2-Digit x 1-Digit Partial Products',
      title: 'Partial-Products Area Model',
      summary: 'Multiply 2-digit by 1-digit numbers using Tens + Ones area boxes and combined sums.',
      suggestedGlossary: {
        Decompose: { es: 'Descomponer', ar: '\u062a\u062d\u0644\u064a\u0644' },
        Partial: { es: 'Parcial', ar: '\u062c\u0632\u0626\u064a' },
        Product: { es: 'Producto', ar: '\u062d\u0627\u0635\u0644 \u0627\u0644\u0636\u0631\u0628' },
        Factor: { es: 'Factor', ar: '\u0639\u0627\u0645\u0644' },
        Tens: { es: 'Decenas', ar: '\u0639\u0634\u0631\u0627\u062a' },
        Total: { es: 'Total', ar: '\u0627\u0644\u0645\u062c\u0645\u0648\u0639' },
      },
      adaptiveHints: {
        partial_products: 'Multiply the Tens part first (ends in 0), multiply the Ones part next, then add both products.',
      },
      adaptiveExamples: {
        partial_products: 'Worked example: 16 x 5 = (10 x 5) + (6 x 5) = 50 + 30 = 80.',
      },
      items: [
        { id: 'pp-1', skill: 'partial_products', task: 'partial', word: '16 x 5', prompt: 'Use the Tens and Ones area boxes to solve 16 \u00d7 5.', factorA: 16, factorB: 5, target: '50+30=80', hint: '10 x 5 = 50 and 6 x 5 = 30.', workedExample: '50 + 30 = 80.' },
        { id: 'pp-2', skill: 'partial_products', task: 'partial', word: '24 x 3', prompt: 'Use the Tens and Ones area boxes to solve 24 \u00d7 3.', factorA: 24, factorB: 3, target: '60+12=72', hint: '20 x 3 = 60 and 4 x 3 = 12.', workedExample: '60 + 12 = 72.' },
        { id: 'pp-3', skill: 'partial_products', task: 'partial', word: '37 x 4', prompt: 'Use the Tens and Ones area boxes to solve 37 \u00d7 4.', factorA: 37, factorB: 4, target: '120+28=148', hint: '30 x 4 = 120 and 7 x 4 = 28.', workedExample: '120 + 28 = 148.' },
        { id: 'pp-4', skill: 'partial_products', task: 'partial', word: '48 x 6', prompt: 'Use the Tens and Ones area boxes to solve 48 \u00d7 6.', factorA: 48, factorB: 6, target: '240+48=288', hint: '40 x 6 = 240 and 8 x 6 = 48.', workedExample: '240 + 48 = 288.' },
      ],
      stretchItems: [
        { id: 'pp-st1', task: 'partial', word: '54 x 7', prompt: 'Stretch Challenge: Split 54 \u00d7 7 into Tens and Ones partial products.', factorA: 54, factorB: 7, target: '350+28=378' },
      ],
    },
  ];

  // ---------------------------------------------------------------------------
  // Plain-text line parsers/formatters for the Step 2 custom teacher editor
  // ---------------------------------------------------------------------------
  function formatItemsText(activity, items) {
    var list = Array.isArray(items) ? items : [];
    if (activity === 'manip_base_ten') {
      return list.map(function (it) {
        var hasTv = it.targetValue != null || (it.target != null && String(it.target).trim() !== '');
        var tv = hasTv ? (Number(it.targetValue != null ? it.targetValue : it.target) || 0) : null;
        var tvStr = hasTv ? String(tv) : '?';
        var st = it.start && (it.start.hundreds || it.start.tens || it.start.ones)
          ? ('start=' + (it.start.hundreds || 0) + ',' + (it.start.tens || 0) + ',' + (it.start.ones || 0))
          : '';
        var cols = [tvStr, it.prompt || ('Build ' + tvStr + ' with base-ten blocks.')];
        if (it.match === 'exact' || st || it.hint || it.workedExample) cols.push(it.match === 'exact' ? 'exact' : 'value');
        if (st || it.hint) cols.push(st);
        if (it.hint) cols.push(it.hint);
        if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols.join(' | ');
      }).join('\n');
    }
    if (activity === 'manip_fraction_bars') {
      return list.map(function (it) {
        if (it.task === 'compare') {
          var r0 = (it.referenceBars && it.referenceBars[0]) || { num: 1, den: 2 };
          var r1 = (it.referenceBars && it.referenceBars[1]) || { num: 1, den: 4 };
          var sym = it.targetSymbol || it.target || '?';
          var cols = ['compare', r0.num + '/' + r0.den + ' ' + sym + ' ' + r1.num + '/' + r1.den, it.prompt || ''];
          if (it.hint) cols.push(it.hint);
          if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
          return cols.join(' | ');
        }
        var hasFrac = it.targetNum != null && it.targetDen != null && Number(it.targetDen) > 0;
        var frac = hasFrac ? (it.targetNum + '/' + it.targetDen) : '?';
        var kind = it.task === 'add' ? 'add' : (it.match === 'exact' ? 'exact' : 'equiv');
        var refs = Array.isArray(it.referenceBars) ? it.referenceBars.map(function (r) { return r.num + '/' + r.den; }).join('+') : '';
        var cols2 = [kind, frac, it.prompt || ('Build ' + frac + ' on the fraction bar.')];
        if (refs || it.hint) cols2.push(refs);
        if (it.hint) cols2.push(it.hint);
        if (it.workedExample) cols2.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols2.join(' | ');
      }).join('\n');
    }
    if (activity === 'manip_number_line') {
      return list.map(function (it) {
        var range = (it.min != null ? it.min : 0) + '..' + (it.max != null ? it.max : 20);
        var dStr = (Number(it.denom) || 1) > 1 ? ('/' + it.denom) : '';
        var tStr = it.targetValue != null ? String(it.targetValue) : (it.target != null && String(it.target).trim() !== '' ? String(it.target) : '?');
        var cols = [String(it.start != null ? it.start : 0), tStr, range + dStr, it.prompt || ''];
        if (it.hint) cols.push(it.hint);
        if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols.join(' | ');
      }).join('\n');
    }
    if (activity === 'manip_balance_scale') {
      return list.map(function (it) {
        var a = Number(it.a) || 1, b = Number(it.b) || 0, c = Number(it.c) || 0;
        var eq = (a === 1 ? 'x' : a + 'x') + (b > 0 ? ' + ' + b : b < 0 ? ' - ' + Math.abs(b) : '') + ' = ' + c;
        var cols = [eq, it.prompt || ('Solve ' + eq + ' on the balance scale.')];
        if (it.hint) cols.push(it.hint);
        if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols.join(' | ');
      }).join('\n');
    }
    if (activity === 'manip_clock') {
      var fmtClockTok = function (m, withPeriod) {
        var n = ((Math.round(Number(m) || 0) % 1440) + 1440) % 1440;
        var h24 = Math.floor(n / 60);
        var h12 = h24 % 12 || 12;
        var mn = n % 60;
        return h12 + ':' + (mn < 10 ? '0' + mn : String(mn)) + (withPeriod ? (' ' + (h24 < 12 ? 'AM' : 'PM')) : '');
      };
      return list.map(function (it) {
        var isEl = it.task === 'elapsed';
        var ap = it.useAmPm === true || (isEl && it.useAmPm !== false);
        var startStr = fmtClockTok(it.startMin != null ? it.startMin : 720, ap);
        var tgtStr = it.targetMin != null
          ? fmtClockTok(it.targetMin, ap)
          : (it.target != null && String(it.target).trim() !== '' ? String(it.target) : '?');
        var cols = isEl
          ? ['elapsed', startStr, tgtStr, it.prompt || ('Start at ' + startStr + ' and find the new time.')]
          : ['set', tgtStr, it.prompt || ('Show ' + tgtStr + ' on the analog clock.')];
        if (!isEl && it.startMin != null && it.startMin !== 720) cols.push('start=' + startStr);
        if (it.hint) cols.push(it.hint);
        if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols.join(' | ');
      }).join('\n');
    }
    if (activity === 'manip_area_model') {
      return list.map(function (it) {
        var isPart = it.task === 'partial';
        var dims = isPart
          ? ((it.factorA || 14) + 'x' + (it.factorB || 6))
          : ((it.targetRows != null && it.targetCols != null) ? (it.targetRows + 'x' + it.targetCols) : '?');
        var cols = [isPart ? 'partial' : 'array', dims, it.prompt || (isPart ? ('Use the Tens and Ones area boxes to solve ' + dims + '.') : ('Build a ' + dims + ' multiplication array.'))];
        if (it.hint) cols.push(it.hint);
        if (it.workedExample) cols.push('example=' + str(it.workedExample, 220).replace(/\|/g, '/'));
        return cols.join(' | ');
      }).join('\n');
    }
    return '';
  }

  function parseFracToken(tok) {
    var m = /^(\d+)\s*\/\s*(\d+)$/.exec(String(tok || '').trim());
    if (!m || !(Number(m[2]) > 0)) return null;
    return { num: Math.floor(Number(m[1])), den: Math.floor(Number(m[2])) };
  }

  function parseItemsText(activity, text) {
    var lines = String(text || '').replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 20);
    var out = [];
    lines.forEach(function (line, i) {
      var parts = line.split('|').map(function (p) { return p.trim(); });
      if (activity === 'manip_base_ten') {
        var workedEx = '';
        var bParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) workedEx = exM[1].trim();
          else bParts.push(seg);
        });
        var tv = Math.floor(Number(bParts[0]));
        if (!isFinite(tv) || tv < 0 || tv > 999) return;
        var prompt = bParts[1] || ('Build ' + tv + ' with base-ten blocks.');
        var match = /^exact$/i.test(bParts[2] || '') ? 'exact' : 'value';
        var item = { id: 'b10-' + (i + 1), skill: match === 'exact' ? 'regroup' : 'place_value', word: String(tv), prompt: prompt, targetValue: tv, target: String(tv), match: match };
        var sm = /^start=(\d+),(\d+),(\d+)$/i.exec(bParts[3] || '');
        if (sm) item.start = { hundreds: Number(sm[1]), tens: Number(sm[2]), ones: Number(sm[3]) };
        if (bParts[4]) item.hint = bParts[4];
        else if (bParts[3] && !sm) item.hint = bParts[3];
        if (workedEx) item.workedExample = workedEx;
        out.push(item);
      } else if (activity === 'manip_fraction_bars') {
        var fbEx = '';
        var fbParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) fbEx = exM[1].trim();
          else fbParts.push(seg);
        });
        var kind = String(fbParts[0] || '').toLowerCase();
        if (kind === 'compare') {
          var cm = /^(\d+\s*\/\s*\d+)\s*([<=>])\s*(\d+\s*\/\s*\d+)$/.exec(fbParts[1] || '');
          if (!cm) return;
          var f1 = parseFracToken(cm[1]), f2 = parseFracToken(cm[3]);
          if (!f1 || !f2) return;
          var sym = cm[2];
          var cItem = {
            id: 'fb-' + (i + 1),
            skill: 'frac_ops',
            word: f1.num + '/' + f1.den + ' ? ' + f2.num + '/' + f2.den,
            prompt: fbParts[2] || ('Compare ' + f1.num + '/' + f1.den + ' and ' + f2.num + '/' + f2.den + '. Choose <, =, or >.'),
            task: 'compare',
            targetSymbol: sym,
            target: sym,
            referenceBars: [
              { label: 'First bar: ' + f1.num + '/' + f1.den, num: f1.num, den: f1.den },
              { label: 'Second bar: ' + f2.num + '/' + f2.den, num: f2.num, den: f2.den },
            ],
          };
          if (fbParts[3]) cItem.hint = fbParts[3];
          if (fbEx) cItem.workedExample = fbEx;
          out.push(cItem);
        } else {
          var targetF = parseFracToken(fbParts[1] || fbParts[0]);
          if (!targetF || targetF.den > 12) return;
          var isAdd = kind === 'add';
          var isExact = kind === 'exact';
          var refSpec = fbParts[3] || '';
          var refBars = [];
          if (refSpec) {
            refSpec.split('+').forEach(function (tok, ri) {
              var rf = parseFracToken(tok);
              if (rf && rf.den <= 12) refBars.push({ label: (isAdd ? ('Addend ' + (ri + 1) + ': ') : 'Reference: ') + rf.num + '/' + rf.den, num: rf.num, den: rf.den });
            });
          }
          var denoms = [2, 3, 4, 6, 8, 12];
          if (denoms.indexOf(targetF.den) < 0) denoms.push(targetF.den);
          denoms.sort(function (a, b) { return a - b; });
          var defaultFbPrompt = isAdd
            ? (refBars.length ? ('Combine ' + refBars.map(function (b) { return b.num + '/' + b.den; }).join(' and ') + ' on the fraction bar.') : 'Combine the given fractions on the fraction bar.')
            : ('Shade ' + targetF.num + '/' + targetF.den + ' on the fraction bar.');
          var fItem = {
            id: 'fb-' + (i + 1),
            skill: isAdd ? 'frac_ops' : 'equiv',
            word: targetF.num + '/' + targetF.den,
            prompt: fbParts[2] || defaultFbPrompt,
            task: isAdd ? 'add' : 'build',
            match: isExact ? 'exact' : 'equivalent',
            targetNum: targetF.num,
            targetDen: targetF.den,
            target: targetF.num + '/' + targetF.den,
            denominators: denoms,
            startDenom: isAdd ? (refBars.length ? refBars[0].den : 4) : targetF.den,
          };
          if (refBars.length) {
            fItem.referenceBars = refBars;
            if (!isAdd && !isExact && refBars.length === 1 && refBars[0].num * targetF.den === targetF.num * refBars[0].den) {
              fItem.forbidDenom = refBars[0].den;
              var altDen = denoms.find(function (d) { return d !== refBars[0].den && (d % refBars[0].den === 0 || refBars[0].den % d === 0); })
                || denoms.find(function (d) { return d !== refBars[0].den; })
                || denoms[0];
              fItem.startDenom = altDen;
            }
          }
          if (fbParts[4]) fItem.hint = fbParts[4];
          if (fbEx) fItem.workedExample = fbEx;
          out.push(fItem);
        }
      } else if (activity === 'manip_number_line') {
        var nlEx = '';
        var nlParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) nlEx = exM[1].trim();
          else nlParts.push(seg);
        });
        var parseNumTok = function (tok) {
          var s = String(tok || '').trim().replace(/^\u2212/, '-');
          var sm = /^(-?)(\d+)\s*\/\s*(\d+)$/.exec(s);
          if (sm && Number(sm[3]) > 0) return (sm[1] ? -1 : 1) * (Number(sm[2]) / Number(sm[3]));
          var n = Number(s);
          return isFinite(n) ? n : NaN;
        };
        var sVal = parseNumTok(nlParts[0]);
        var tVal = parseNumTok(nlParts[1]);
        if (!isFinite(sVal) || !isFinite(tVal)) return;
        var rm = /^(-?\d+)\.\.(-?\d+)(?:\/(\d+))?$/.exec(nlParts[2] || '0..20');
        var minV = rm ? Number(rm[1]) : 0;
        var maxV = rm ? Number(rm[2]) : 20;
        var den = rm && rm[3] ? Math.max(1, Math.min(8, Math.floor(Number(rm[3])))) : 1;
        if (!(maxV > minV)) { minV = 0; maxV = 20; }
        var stepV = 1 / den;
        var hops = den > 1 ? [-stepV, stepV, 0.5] : (maxV - minV >= 15 ? [-5, -1, 1, 5] : [-1, 1]);
        var nItem = {
          id: 'nl-' + (i + 1),
          skill: minV < 0 || den > 1 ? 'signed_nl' : 'nl_ops',
          word: nlParts[1],
          prompt: nlParts[3] || ('Start at ' + nlParts[0] + ' and move the point to ' + nlParts[1] + '.'),
          min: minV,
          max: maxV,
          denom: den,
          step: stepV,
          start: Math.max(minV, Math.min(maxV, sVal)),
          targetValue: tVal,
          target: String(nlParts[1]),
          hops: hops,
        };
        if (nlParts[4]) nItem.hint = nlParts[4];
        if (nlEx) nItem.workedExample = nlEx;
        out.push(nItem);
      } else if (activity === 'manip_balance_scale') {
        var balEx = '';
        var balParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) balEx = exM[1].trim();
          else balParts.push(seg);
        });
        var em = /^(\d*)\s*x\s*(?:([+\-\u2212])\s*(\d+))?\s*=\s*(-?\d+)$/i.exec(balParts[0] || '');
        if (!em) return;
        var a = em[1] ? Math.floor(Number(em[1])) : 1;
        var b = em[3] ? ((em[2] === '-' || em[2] === '\u2212') ? -Number(em[3]) : Number(em[3])) : 0;
        var c = Number(em[4]);
        if (!isFinite(a) || !isFinite(b) || !isFinite(c) || a < 1 || a > 6 || b < -12 || b > 18 || c < -24 || c > 36) return;
        var tx = (c - b) / a;
        if (!isFinite(tx) || Math.floor(tx) !== tx) return;
        var eq = (a === 1 ? 'x' : a + 'x') + (b > 0 ? ' + ' + b : b < 0 ? ' - ' + Math.abs(b) : '') + ' = ' + c;
        var bItem = {
          id: 'bal-' + (i + 1),
          skill: a > 1 && b !== 0 ? 'two_step' : 'one_step',
          word: eq,
          prompt: balParts[1] || ('Solve ' + eq + ' on the balance scale.'),
          a: a,
          b: b,
          c: c,
          targetX: tx,
          target: 'x=' + tx,
        };
        if (balParts[2]) bItem.hint = balParts[2];
        if (balEx) bItem.workedExample = balEx;
        out.push(bItem);
      } else if (activity === 'manip_clock') {
        var clkEx = '';
        var clkStartOpt = '';
        var cParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          var stM = /^start\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) clkEx = exM[1].trim();
          else if (stM && stM[1].trim()) clkStartOpt = stM[1].trim();
          else cParts.push(seg);
        });
        var parseClkTok = function (tok) {
          var m = /^(\d{1,2})\s*:\s*(\d{2})(?:\s*(AM|PM))?$/i.exec(String(tok || '').trim());
          if (!m) return null;
          var h = Math.floor(Number(m[1])), mn = Math.floor(Number(m[2]));
          if (mn < 0 || mn > 59 || h < 1 || h > 12) return null;
          var ap = m[3] ? m[3].toUpperCase() : '';
          var h24 = ap ? ((h % 12) + (ap === 'PM' ? 12 : 0)) : ((h % 12) + 12);
          return { min: (h24 * 60 + mn) % 1440, hasAmPm: !!ap, label: h + ':' + (mn < 10 ? '0' + mn : String(mn)) + (ap ? (' ' + ap) : '') };
        };
        var kind = String(cParts[0] || '').toLowerCase();
        if (kind === 'elapsed') {
          var stP = parseClkTok(cParts[1]);
          var tgP = parseClkTok(cParts[2]);
          if (!stP || !tgP) return;
          var useAp = stP.hasAmPm || tgP.hasAmPm;
          var elItem = {
            id: 'clk-' + (i + 1),
            skill: 'elapsed_time',
            task: 'elapsed',
            word: stP.label + ' -> ' + tgP.label,
            prompt: cParts[3] || ('Start at ' + stP.label + ' and find the new time.'),
            startMin: stP.min,
            targetMin: tgP.min,
            useAmPm: useAp,
            target: tgP.label,
          };
          if (cParts[4]) elItem.hint = cParts[4];
          if (clkEx) elItem.workedExample = clkEx;
          out.push(elItem);
        } else {
          var tTok = parseClkTok(kind === 'set' ? cParts[1] : cParts[0]);
          if (!tTok) return;
          var sTok = clkStartOpt ? parseClkTok(clkStartOpt) : null;
          var pIdx = kind === 'set' ? 2 : 1;
          var setItem = {
            id: 'clk-' + (i + 1),
            skill: 'set_time',
            task: 'set',
            word: 'Show ' + tTok.label,
            prompt: cParts[pIdx] || ('Show ' + tTok.label + ' on the analog clock.'),
            startMin: sTok ? sTok.min : 720,
            targetMin: tTok.min,
            useAmPm: tTok.hasAmPm,
            target: tTok.label,
          };
          if (cParts[pIdx + 1]) setItem.hint = cParts[pIdx + 1];
          if (clkEx) setItem.workedExample = clkEx;
          out.push(setItem);
        }
      } else if (activity === 'manip_area_model') {
        var amEx = '';
        var aParts = [];
        parts.forEach(function (seg) {
          var exM = /^example\s*=\s*(.+)$/i.exec(seg || '');
          if (exM && exM[1].trim()) amEx = exM[1].trim();
          else aParts.push(seg);
        });
        var aKind = String(aParts[0] || '').toLowerCase();
        var dimStr = (aKind === 'array' || aKind === 'partial') ? (aParts[1] || '') : (aParts[0] || '');
        var dm = /^(\d+)\s*[x\u00d7*]\s*(\d+)$/i.exec(dimStr);
        if (!dm) return;
        var d1 = Math.floor(Number(dm[1])), d2 = Math.floor(Number(dm[2]));
        var isPart = aKind === 'partial' || (aKind !== 'array' && d1 >= 11 && d2 >= 2 && d2 <= 9);
        var pAt = (aKind === 'array' || aKind === 'partial') ? 2 : 1;
        if (isPart) {
          if (d1 < 11 || d1 > 99 || d2 < 2 || d2 > 9) return;
          var tp = Math.floor(d1 / 10) * 10;
          var op = d1 % 10;
          var pItem = {
            id: 'am-' + (i + 1),
            skill: 'partial_products',
            task: 'partial',
            word: d1 + ' x ' + d2,
            prompt: aParts[pAt] || ('Split ' + d1 + ' \u00d7 ' + d2 + ' into Tens (' + tp + ' \u00d7 ' + d2 + ') and Ones (' + op + ' \u00d7 ' + d2 + '), then enter each partial product and the combined total.'),
            factorA: d1,
            factorB: d2,
            target: (tp * d2) + '+' + (op * d2) + '=' + (d1 * d2),
          };
          if (aParts[pAt + 1]) pItem.hint = aParts[pAt + 1];
          if (amEx) pItem.workedExample = amEx;
          out.push(pItem);
        } else {
          if (d1 < 1 || d1 > 10 || d2 < 1 || d2 > 10) return;
          var aItem = {
            id: 'am-' + (i + 1),
            skill: 'array_model',
            task: 'array',
            word: d1 + ' x ' + d2,
            prompt: aParts[pAt] || ('Build a ' + d1 + ' \u00d7 ' + d2 + ' rectangular array to model ' + d1 + ' \u00d7 ' + d2 + '.'),
            targetRows: d1,
            targetCols: d2,
            maxRows: Math.max(8, Math.min(10, d1 + 2)),
            maxCols: Math.max(8, Math.min(10, d2 + 2)),
            target: d1 + 'x' + d2 + '=' + (d1 * d2),
          };
          if (aParts[pAt + 1]) aItem.hint = aParts[pAt + 1];
          if (amEx) aItem.workedExample = amEx;
          out.push(aItem);
        }
      }
    });
    return out;
  }

  function findStarter(id) {
    for (var i = 0; i < STARTER_SETS.length; i++) {
      if (STARTER_SETS[i].id === id) return STARTER_SETS[i];
    }
    return null;
  }

  function defaultStarterFor(activity) {
    for (var i = 0; i < STARTER_SETS.length; i++) {
      if (STARTER_SETS[i].activity === activity) return STARTER_SETS[i];
    }
    return STARTER_SETS[0];
  }

  function normalizeGlossary(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, 80).forEach(function (k) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
      var term = str(k, 80);
      var map = raw[k];
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype' || !map || typeof map !== 'object' || Array.isArray(map)) return;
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

  function lessonFromManipulatives(options) {
    var cfg = options && typeof options === 'object' ? options : {};
    var starter = cfg.starterId ? findStarter(cfg.starterId) : null;
    var activity = ACTIVITIES.indexOf(cfg.activity) >= 0 ? cfg.activity : (starter ? starter.activity : 'manip_base_ten');
    if (!starter || starter.activity !== activity) starter = defaultStarterFor(activity);

    var mode = (cfg.mode === 'probe' || cfg.mode === 'check') ? 'probe' : 'practice';
    var items = Array.isArray(cfg.items) && cfg.items.length ? clone(cfg.items) : clone(starter.items);
    if (!items.length) throw new Error('Add at least one manipulative problem.');

    items = items.slice(0, 20).map(function (it, idx) {
      var copy = clone(it);
      copy.id = str(copy.id, 40) || (activity + '-' + (idx + 1));
      if (mode === 'probe') {
        if (activity === 'manip_base_ten') copy.word = 'Base-ten ' + (idx + 1);
        else if (activity === 'manip_number_line') copy.word = 'Number line ' + (idx + 1);
        else if (activity === 'manip_fraction_bars') copy.word = 'Fraction bar ' + (idx + 1);
        else if (activity === 'manip_clock' && copy.task === 'elapsed') copy.word = 'Elapsed time ' + (idx + 1);
      }
      return copy;
    });

    var title = str(cfg.title || starter.title || ADAPTERS[activity].title, 80);
    var homeLanguages = Array.isArray(cfg.homeLanguages)
      ? cfg.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps)$/.test(c); })
      : [];
    var bilingualGlossary = normalizeGlossary(cfg.bilingualGlossary);
    var hasGlossary = Object.keys(bilingualGlossary).length > 0;
    var adaptiveOn = mode !== 'probe' && !!cfg.adaptiveScaffold;
    var stretchItems = adaptiveOn
      ? (Array.isArray(cfg.stretchItems) && cfg.stretchItems.length ? clone(cfg.stretchItems) : clone(starter.stretchItems || []))
      : [];

    var basis = JSON.stringify({
      v: VERSION,
      activity: activity,
      mode: mode,
      title: title,
      items: items,
      adaptiveOn: adaptiveOn,
      stretchItems: stretchItems,
      homeLanguages: homeLanguages,
      bilingualGlossary: bilingualGlossary,
      stationMode: !!cfg.stationMode,
      form: mode === 'probe' ? str(cfg.form || 'Form A', 40) : '',
      timeLimitS: mode === 'probe' && Number(cfg.timeLimitS) > 0 ? Math.round(Number(cfg.timeLimitS)) : null,
    });
    var rev = 'm' + fnv1a(basis);
    var lessonId = slug(title, 34) + '-' + activity.replace(/^manip_/, '').replace(/_/g, '-') + '-' + rev.slice(0, 5);

    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: lessonId,
      revision: rev,
      title: title,
      language: 'en',
      mode: mode,
      blocks: [{ activity: activity, items: items }],
      activityTitles: {},
      audio: {},
      images: {},
      feedback: { correct: [], retry: null },
    };
    lesson.activityTitles[activity] = ADAPTERS[activity].title;
    if (mode === 'probe') {
      lesson.form = str(cfg.form || 'Form A', 40);
      lesson.timeLimitS = Number(cfg.timeLimitS) > 0 ? Math.round(Number(cfg.timeLimitS)) : null;
      lesson.check = {
        measure: activity,
        scoreUnit: 'items_correct',
        allowSkip: true,
        scoringVersion: 1,
        formVersion: 1,
      };
      if (cfg.allowReadAloudInCheck === true) {
        lesson.check.readAloudAccommodation = true;
        lesson.readAloud = true;
      } else if (cfg.allowReadAloudInCheck === false) {
        lesson.readAloud = false;
      }
    } else if (adaptiveOn) {
      lesson.adaptiveScaffold = typeof cfg.adaptiveScaffold === 'object'
        ? clone(cfg.adaptiveScaffold)
        : {
          missThreshold: 2,
          streakThreshold: 4,
          hints: clone(starter.adaptiveHints || {}),
          workedExamples: clone(starter.adaptiveExamples || {}),
        };
      if (stretchItems.length) lesson.stretchItems = stretchItems;
    }
    if (homeLanguages.length) lesson.homeLanguages = homeLanguages;
    if (lesson.mode !== 'probe' && hasGlossary) lesson.bilingualGlossary = bilingualGlossary;
    if (cfg.stationMode === true) lesson.stationMode = true;
    return lesson;
  }

  function resolveLoader(given) {
    if (given && typeof given.buildHtml === 'function') return given;
    if (root && root.AlloWordSoundsTakeHome && typeof root.AlloWordSoundsTakeHome.buildHtml === 'function') return root.AlloWordSoundsTakeHome;
    throw new Error('buildManipulativePacket needs AlloWordSoundsTakeHome loader');
  }

  function buildManipulativePacket(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = resolveLoader(opts.loader);
    var lesson = opts.lesson && Array.isArray(opts.lesson.blocks) ? clone(opts.lesson) : lessonFromManipulatives(opts);
    var isProbe = lesson.mode === 'probe';
    if (isProbe) {
      if (opts.allowReadAloudInCheck === true) {
        lesson.check = Object.assign({}, lesson.check || {}, { readAloudAccommodation: true });
        lesson.readAloud = true;
      } else if (opts.allowReadAloudInCheck === false) {
        if (lesson.check) delete lesson.check.readAloudAccommodation;
        lesson.readAloud = false;
      }
    }
    var readAloudOn = !isProbe
      ? true
      : (opts.allowReadAloudInCheck === true || (opts.allowReadAloudInCheck !== false && lesson.readAloud !== false));
    if (isProbe && lesson.bilingualGlossary) delete lesson.bilingualGlossary;
    var rawLangs = opts.homeLanguages != null ? opts.homeLanguages : lesson.homeLanguages;
    var hasLangs = Array.isArray(rawLangs) ? rawLangs.length > 0 : !!(typeof rawLangs === 'string' && rawLangs.trim());
    var rawGloss = isProbe ? null : (opts.bilingualGlossary != null ? opts.bilingualGlossary : lesson.bilingualGlossary);
    var hasGloss = !isProbe && !!(rawGloss && typeof rawGloss === 'object' && Object.keys(rawGloss).length > 0);

    var buildOpts = {
      extraAdapters: isProbe ? undefined : ADAPTERS,
      adapters: isProbe ? ADAPTERS : undefined,
      core: isProbe ? { soundAnswerMatches: function () { return false; } } : undefined,
      readAloud: readAloudOn,
      // 2026-11-30: the recordings Read aloud can play (packets_read_aloud_manipulatives.js), unless the caller gives its own or false.
      readAloudClips: opts.readAloudClips !== undefined ? (opts.readAloudClips || null) : ((root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.manipulatives) || null),
      extraCss: EXTRA_CSS,
      labels: opts.labels,
      teacherCode: opts.teacherCode,
      qrPublicKey: opts.qrPublicKey,
      qrCrypto: opts.qrCrypto,
      stationMode: opts.stationMode === true || lesson.stationMode === true,
      adaptiveScaffold: !isProbe && (opts.adaptiveScaffold || lesson.adaptiveScaffold) ? (opts.adaptiveScaffold || lesson.adaptiveScaffold) : undefined,
      homeLanguages: hasLangs ? rawLangs : undefined,
      bilingualGlossary: hasGloss ? rawGloss : undefined,
      stationBilingual: opts.stationBilingual || root.AlloPacketStationBilingual,
    };

    var baseHtml = loader.buildHtml(lesson, buildOpts);
    var cleanLearner = codeName(opts.learner || '');
    var html = cleanLearner ? withCodeName(baseHtml, cleanLearner) : baseHtml;
    var activity = lesson.blocks[0] ? lesson.blocks[0].activity : 'manip_base_ten';
    var plain = fileName(lesson.title, lesson.mode, '');
    var name = fileName(lesson.title, lesson.mode, cleanLearner);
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
      mode: isProbe ? 'probe' : 'practice',
      itemCount: itemCount,
      revision: lesson.revision,
    };
  }

  // Safely inspect an existing manipulative .html packet (reads JSON blocks only, runs nothing).
  function readManipulativePacket(input, verifyCore) {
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
      return fail('results', 'This is a results file, not a packet file. Add up results reads it.', { href: 'packets-results.html', name: 'Add up results' });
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
    var activity = blocks[0].activity;
    var mode = lesson.mode === 'probe' || (manifest.packet && manifest.packet.mode === 'check') ? 'probe' : 'practice';
    var notes = [];
    var teacherCode = !!(lesson.check && lesson.check.lock);
    if (mode === 'probe') {
      notes.push('Check mode scrambles answers inside the file, so review target values in step 2 before saving again.');
    }
    if (teacherCode) {
      notes.push('A teacher code is not kept in plain text inside the file. Enter it again if needed.');
    }
    var homeLanguages = [];
    if (lesson.bilingual && Array.isArray(lesson.bilingual.codes)) {
      homeLanguages = lesson.bilingual.codes.map(function (c) { return String(c || '').toLowerCase(); }).filter(Boolean);
    } else if (Array.isArray(lesson.homeLanguages)) {
      homeLanguages = lesson.homeLanguages.slice();
    }
    var hasRaAcc = !!((lesson.check && lesson.check.readAloudAccommodation === true) || (manifest.check && manifest.check.readAloudAccommodation === true));
    var allowReadAloudInCheck = mode === 'probe' && (hasRaAcc || lesson.readAloud !== false);
    var rawGloss = mode === 'probe' ? null
      : ((lesson.bilingual && lesson.bilingual.glossary && typeof lesson.bilingual.glossary === 'object') ? lesson.bilingual.glossary
        : (lesson.bilingualGlossary && typeof lesson.bilingualGlossary === 'object' ? lesson.bilingualGlossary : null));
    return {
      ok: true,
      kind: 'manipulatives',
      title: str(lesson.title || manifest.title, 80),
      activity: activity,
      mode: mode,
      form: str(lesson.form, 40),
      timeLimitS: lesson.timeLimitS || null,
      items: clone(blocks[0].items),
      adaptiveScaffold: !!lesson.adaptiveScaffold,
      stretchItems: Array.isArray(lesson.stretchItems) ? clone(lesson.stretchItems) : [],
      homeLanguages: homeLanguages,
      bilingualGlossary: rawGloss ? normalizeGlossary(rawGloss) : {},
      stationMode: lesson.stationMode === true || manifest.stationMode === true,
      qrPublicKey: (lesson.qr && typeof lesson.qr.k === 'string') ? lesson.qr.k : '',
      learner: codeName(manifest.learner || ''),
      readAloud: mode === 'probe' ? allowReadAloudInCheck : (lesson.readAloud !== false),
      allowReadAloudInCheck: allowReadAloudInCheck,
      teacherCode: teacherCode,
      notes: notes,
    };
  }

  var api = {
    VERSION: VERSION,
    ACTIVITIES: ACTIVITIES,
    ADAPTERS: ADAPTERS,
    EXTRA_CSS: EXTRA_CSS,
    STARTER_SETS: STARTER_SETS,
    findStarter: findStarter,
    defaultStarterFor: defaultStarterFor,
    parseItemsText: parseItemsText,
    formatItemsText: formatItemsText,
    lessonFromManipulatives: lessonFromManipulatives,
    buildManipulativePacket: buildManipulativePacket,
    readManipulativePacket: readManipulativePacket,
    codeName: codeName,
    withCodeName: withCodeName,
    fileName: fileName,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketManipulatives = api;
})(typeof window !== 'undefined' ? window : globalThis);
