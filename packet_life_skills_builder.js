// Life Skills & Transition Simulation Packets builder, curated starter sets, and self-contained student adapters.
// Plain UMD script for browser pages (window.AlloPacketLifeSkills) and Node (module.exports).
// Six pure DOM/CSS real-world domains: Making Change & Budgeting, Transit Schedules,
// Kitchen & Home Safety, Laundry & Care Sorting, Community & Emergency Signs, and Calendar & Appointment Planning.
// Deterministic local builder: no network calls, no browser storage, no markup strings.
(function (root) {
  'use strict';

  var VERSION = 1;
  var ACTIVITIES = ['life_money', 'life_transit', 'life_kitchen', 'life_laundry', 'life_signs', 'life_calendar'];
  var MIX_DEFAULT_ACTIVITIES = ['life_money', 'life_transit', 'life_kitchen', 'life_laundry', 'life_signs'];

  var EXTRA_CSS = [
    '.ls-wrap{display:grid;gap:14px}',
    '.ls-prompt{margin:0;font-size:1.18rem;font-weight:700;line-height:1.4}',
    '.ls-sub{margin:0;color:var(--muted);font-size:.95rem;line-height:1.45}',
    '.ls-readout{margin:0;padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--soft);font-weight:700;font-size:1.05rem;font-variant-numeric:tabular-nums}',
    '.ls-readout-warn{border-color:var(--warn);color:var(--warn)}',
    '.ls-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '.ls-actions button{min-height:44px}',
    '.ls-hint-box{padding:10px 14px;border-radius:12px;border:1px solid var(--accent);background:var(--soft);font-size:.95rem}',
    '.ls-hint-box[hidden]{display:none}',
    '.ls-example{padding:10px 14px;border-radius:12px;border:1.5px dashed var(--accent);background:var(--card);font-size:.95rem;line-height:1.45}',
    '.ls-example[hidden]{display:none}',
    /* Money Register & Budgeting */
    '.lm-receipt{padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);display:flex;flex-wrap:wrap;gap:10px 20px;font-variant-numeric:tabular-nums}',
    '.lm-receipt-cell{display:flex;flex-direction:column;gap:2px}',
    '.lm-receipt-lbl{font-size:.8rem;color:var(--muted);text-transform:uppercase;letter-spacing:.03em;font-weight:700}',
    '.lm-receipt-val{font-size:1.25rem;font-weight:700}',
    '.lm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
    '@media (min-width:560px){.lm-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}',
    '.lm-denom{display:flex;flex-direction:column;gap:8px;padding:10px;border:2px solid var(--line);border-radius:12px;background:var(--card)}',
    '.lm-chip{display:flex;align-items:center;justify-content:center;min-height:44px;border-radius:8px;font-weight:700;font-size:1.05rem;font-variant-numeric:tabular-nums;border:2px solid var(--ink)}',
    '.lm-bill{background:var(--ok-bg);border-color:var(--ok);color:var(--ink)}',
    '.lm-coin{border-radius:999px;width:54px;height:54px;margin:0 auto;background:var(--soft);border-color:var(--ink)}',
    '.lm-dmeta{display:flex;justify-content:space-between;align-items:center;font-size:.86rem;color:var(--muted);font-weight:700}',
    '.lm-dcount{color:var(--accent);font-size:1rem;font-variant-numeric:tabular-nums}',
    '.lm-dctrls{display:flex;gap:6px}',
    '.lm-dctrls button{flex:1;min-height:44px;font-weight:700;padding:6px}',
    '.lm-budget-list{display:grid;gap:8px}',
    '.lm-budget-item{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;min-height:48px;padding:10px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);text-align:start;font:inherit;font-weight:600;cursor:pointer}',
    '.lm-budget-item[aria-pressed=true]{border-color:var(--accent);background:var(--soft);box-shadow:inset 0 0 0 1px var(--accent);outline:none}',
    '.lm-budget-item:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.lm-price{font-variant-numeric:tabular-nums;font-weight:700;color:var(--accent)}',
    '.lm-countup{padding:10px 12px;border-radius:10px;border:1.5px dashed var(--accent);background:var(--soft);font-size:.94rem;line-height:1.45;font-variant-numeric:tabular-nums}',
    '.lm-countup[hidden]{display:none}',
    /* Transit Schedule */
    '.lt-route-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 14px;border-radius:12px;background:var(--soft);border:2px solid var(--line)}',
    '.lt-route-badge{padding:4px 10px;border-radius:999px;background:var(--accent);color:var(--accent-ink);font-weight:700;font-size:.9rem}',
    '.lt-table-wrap{overflow-x:auto;border:2px solid var(--line);border-radius:12px;background:var(--card)}',
    '.lt-table{width:100%;border-collapse:collapse;font-size:.95rem;font-variant-numeric:tabular-nums}',
    '.lt-table caption{text-align:start;padding:8px 12px;font-weight:700;color:var(--muted);border-bottom:1px solid var(--line)}',
    '.lt-table th,.lt-table td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:start;white-space:nowrap}',
    '.lt-table thead th{background:var(--soft);font-weight:700}',
    '.lt-table th[data-lt-col],.lt-table th[data-lt-row],.lt-table td[data-lt-cell]{cursor:pointer}',
    '.lt-table .is-hi-row,.lt-table .is-hi-col{background:var(--soft)}',
    '.lt-table .is-hi-cell{background:var(--accent);color:var(--accent-ink);font-weight:800}',
    '.lt-table th:focus-visible,.lt-table td:focus-visible,.lk-seq-row:focus-visible{outline:3px solid var(--focus);outline-offset:-3px}',
    '[data-lm-running-total][aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '[data-lm-running-total]:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '@media (max-width:480px){.lt-table{font-size:.84rem}.lt-table th,.lt-table td{padding:7px 6px;white-space:normal}}',
    /* Shared Accessible Choices */
    '.ls-choices{display:grid;gap:8px;list-style:none;margin:0;padding:0}',
    '.ls-choice-btn{width:100%;min-height:48px;padding:11px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);text-align:start;font:inherit;font-weight:600;line-height:1.35;cursor:pointer}',
    '.ls-choice-btn[aria-pressed=true]{border-color:var(--accent);background:var(--soft);box-shadow:inset 0 0 0 1px var(--accent);outline:none}',
    '.ls-choice-btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.ls-choice-btn.ls-right{border-color:var(--ok);background:var(--ok-bg)}',
    /* Kitchen Scenario & Sequence */
    '.lk-card{padding:14px 16px;border:2px solid var(--line);border-inline-start:5px solid var(--accent);border-radius:12px;background:var(--soft);display:grid;gap:6px}',
    '.lk-tag{display:inline-block;justify-self:start;align-self:start;padding:3px 10px;border-radius:999px;border:1px solid var(--line);background:var(--card);font-size:.82rem;font-weight:700;color:var(--muted)}',
    '.lk-seq-list{list-style:none;margin:0;padding:0;display:grid;gap:8px}',
    '.lk-seq-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--card)}',
    '.lk-seq-num{min-width:30px;height:30px;border-radius:999px;background:var(--soft);border:1.5px solid var(--line);display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-variant-numeric:tabular-nums}',
    '.lk-seq-text{flex:1 1 200px;font-weight:600;line-height:1.35}',
    '.lk-seq-btns{display:flex;gap:6px}',
    '.lk-seq-btns button{min-height:44px;min-width:44px;padding:6px 10px;font-weight:700}',
    /* Laundry & Care Tags */
    '.ll-garment{padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);display:grid;gap:8px}',
    '.ll-ghead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}',
    '.ll-gname{font-weight:700;font-size:1.05rem}',
    '.ll-swatch{display:inline-block;padding:2px 9px;border-radius:999px;border:1.5px solid var(--line);background:var(--soft);font-size:.82rem;font-weight:700}',
    '.ll-badges{display:flex;flex-wrap:wrap;gap:6px}',
    '.ll-badge{padding:3px 9px;border-radius:999px;border:1px dashed var(--line);background:var(--soft);color:var(--muted);font-size:.8rem;font-weight:700}',
    '.ll-bins{display:flex;flex-wrap:wrap;gap:6px}',
    '.ll-bin-btn{min-height:44px;padding:8px 12px;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font-weight:600;cursor:pointer}',
    '.ll-bin-btn[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '.ll-bin-btn:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '.ll-sort-list{display:grid;gap:10px}',
    /* Community & Emergency Signs */
    '.lg-placard{padding:20px 18px;border-radius:14px;border:4px solid var(--ink);box-shadow:inset 0 0 0 3px currentColor;text-align:center;display:grid;gap:6px;justify-items:center}',
    '.lg-placard-exit{background:#14532d;color:#ffffff;border-color:#052e16}',
    '.lg-placard-danger{background:#991b1b;color:#ffffff;border-color:#450a0a}',
    '.lg-placard-caution{background:#fef08a;color:#111827;border-color:#111827}',
    '.lg-placard-info{background:#1e3a8a;color:#ffffff;border-color:#172554}',
    '.lg-placard-crosswalk{background:#111827;color:#f8fafc;border-color:#334155}',
    '.lg-placard-emergency{background:#7f1d1d;color:#ffffff;border-color:#450a0a}',
    '.lg-sign-sym{font-size:2rem;line-height:1;font-weight:700}',
    '.lg-sign-head{margin:0;font-size:1.55rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase}',
    '.lg-sign-sub{margin:0;font-size:1rem;font-weight:600}',
    /* Calendar, Schedule & Appointments */
    '.lc-cal-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 14px;border-radius:12px;background:var(--soft);border:2px solid var(--line)}',
    '.lc-view-badge{padding:4px 10px;border-radius:999px;background:var(--accent);color:var(--accent-ink);font-weight:700;font-size:.86rem}',
    '.lc-period{font-weight:800;font-size:1.02rem}',
    '.lc-card{overflow-x:auto;border:2px solid var(--line);border-radius:12px;background:var(--card)}',
    '.lc-table{width:100%;border-collapse:collapse;font-size:.94rem;font-variant-numeric:tabular-nums}',
    '.lc-table caption{text-align:start;padding:8px 12px;font-weight:700;color:var(--muted);border-bottom:1px solid var(--line)}',
    '.lc-table th,.lc-table td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:start;vertical-align:top}',
    '.lc-table thead th{background:var(--soft);font-weight:700}',
    '.lc-table tbody tr[data-lc-event]{cursor:pointer}',
    '.lc-table tbody tr[data-lc-event]:hover{background:var(--soft)}',
    '.lc-table tbody tr.is-hi-row{background:var(--accent);color:var(--accent-ink);font-weight:700}',
    '.lc-table tbody tr.is-hi-row th,.lc-table tbody tr.is-hi-row td{color:var(--accent-ink)}',
    '.lc-table tbody tr[data-lc-event]:focus-visible{outline:3px solid var(--focus);outline-offset:-3px}',
    /* 2026-11-29: the key help of a timetable or calendar shows only while a key has put the focus in it */
    '.ls-keys{display:none;margin:0;font-size:.9rem;color:var(--muted)}',
    '.lt-table-wrap:has(:focus-visible)+.ls-keys,.lc-card:has(:focus-visible)+.ls-keys{display:block}',
    '@media (max-width:480px){.lc-table{font-size:.84rem}.lc-table th,.lc-table td{padding:7px 6px}}',
    '@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto}}',
    '@media (forced-colors:active){.lm-denom,.lt-table-wrap,.lc-card,.lc-cal-bar,.lk-card,.lk-seq-row,.ll-garment,.lg-placard{border:2px solid CanvasText}.lm-chip,.ll-badge,.lm-budget-item,.ls-choice-btn,.ll-bin-btn{border:2px solid ButtonText}.lm-budget-item[aria-pressed=true],.ls-choice-btn[aria-pressed=true],.ll-bin-btn[aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText;border:2px solid Highlight}.lt-table .is-hi-cell,.lc-table tbody tr.is-hi-row,[data-lm-running-total][aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText;border:2px solid Highlight}[data-read-aloud-btn][aria-pressed=true]{forced-color-adjust:none;background:Highlight;color:HighlightText;border:2px solid Highlight}}',
    '.ls-read-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
    '[data-read-aloud-btn]{min-height:44px;min-width:44px;padding:6px 12px;font-size:.92rem;border-radius:10px}',
    '[data-read-aloud-btn][aria-pressed=true]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700;outline:none}',
    '[data-read-aloud-btn]:focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
    '@media print{.ls-actions button,.ls-read-row,[data-read-aloud-btn],.lm-dctrls,.lk-seq-btns{display:none!important}}',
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
    if (!s && raw) s = 'life-skills-' + fnv1a(raw);
    return (s || 'life-skills').slice(0, max || 44).replace(/-+$/, '') || 'life-skills';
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
  // Adapter 1: Making Change & Budgeting (life_money)
  // ---------------------------------------------------------------------------
  function renderLifeMoney(item, ctx) {
    var task = item.task === 'budget' ? 'budget' : item.task === 'make_change' ? 'make_change' : 'exact_pay';
    var locked = false;

    var fmtCents = function (c) {
      var neg = c < 0;
      var a = Math.abs(Math.round(Number(c) || 0));
      var d = Math.floor(a / 100);
      var rem = a % 100;
      return (neg ? '-' : '') + '$' + d + '.' + (rem < 10 ? '0' : '') + rem;
    };

    var wrap = ctx.el('div', { class: 'ls-wrap', 'data-life': 'money', 'data-life-task': task });
    wrap.appendChild(ctx.el('p', { class: 'ls-prompt', 'data-ls-prompt': '', text: item.prompt || 'Count the bills and coins.' }));

    var readout = ctx.el('p', { class: 'ls-readout', 'data-lm-readout': '', 'aria-live': 'polite' });

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'ls-hint-box', 'data-ls-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-ls-hint-btn': '',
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

    if (task === 'budget') {
      var budgetCents = Math.max(0, Math.round(Number(item.budgetCents) || 0));
      var minItems = Math.max(1, Math.floor(Number(item.minItems) || 1));
      var requiredIds = Array.isArray(item.requiredIds) ? item.requiredIds.slice() : [];
      var storeItems = Array.isArray(item.storeItems) ? item.storeItems : [];
      var picked = [];
      var showRunningTotal = false;

      var header = ctx.el('div', { class: 'lm-receipt' }, [
        ctx.el('div', { class: 'lm-receipt-cell' }, [
          ctx.el('span', { class: 'lm-receipt-lbl', text: 'Budget limit' }),
          ctx.el('span', { class: 'lm-receipt-val', text: fmtCents(budgetCents) }),
        ]),
        ctx.el('div', { class: 'lm-receipt-cell' }, [
          ctx.el('span', { class: 'lm-receipt-lbl', text: 'Items needed' }),
          ctx.el('span', { class: 'lm-receipt-val', text: 'At least ' + minItems }),
        ]),
      ]);
      wrap.appendChild(header);
      wrap.appendChild(readout);

      var listEl = ctx.el('div', { class: 'lm-budget-list', role: 'group', 'aria-label': 'Store items' });
      var itemBtns = [];
      storeItems.forEach(function (si) {
        var b = ctx.el('button', {
          type: 'button',
          class: 'lm-budget-item',
          'data-lm-item': si.id,
          'aria-pressed': 'false',
          on: { click: function () {
            if (locked) return;
            var pos = picked.indexOf(si.id);
            if (pos >= 0) picked.splice(pos, 1); else picked.push(si.id);
            paintBudget(true);
          } },
        }, [
          ctx.el('span', { text: si.name + (si.required ? ' (needed)' : '') }),
          ctx.el('span', { class: 'lm-price', text: fmtCents(si.cents) }),
        ]);
        itemBtns.push({ btn: b, item: si });
        listEl.appendChild(b);
      });
      wrap.appendChild(listEl);

      var clearBtn = ctx.el('button', {
        type: 'button',
        'data-lm-clear': '',
        on: { click: function () { if (locked) return; picked = []; paintBudget(true); } },
        text: 'Clear basket',
      });
      var submitBtn = ctx.el('button', {
        type: 'button',
        class: 'primary',
        'data-ls-submit': '',
        on: { click: function () {
          if (locked || ctx.isDone()) return;
          if (!picked.length) {
            var emptyMsg = 'Select at least one item before checking your budget.';
            if (typeof ctx.feedback === 'function') ctx.feedback(emptyMsg);
            else { readout.textContent = emptyMsg; ctx.announce(emptyMsg); }
            return;
          }
          var total = 0;
          storeItems.forEach(function (si) { if (picked.indexOf(si.id) >= 0) total += Math.round(Number(si.cents) || 0); });
          var sorted = picked.slice().sort();
          var resp = total + 'c:' + sorted.join(',');
          if (ctx.check) {
            if (resp.length > 72) {
              var fnv4 = function (s) {
                var h = 2166136261 >>> 0;
                for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
                return ('0000' + (h & 0xffff).toString(16)).slice(-4);
              };
              resp = total + 'c#' + sorted.length + ':' + sorted.map(fnv4).join(',');
            }
            ctx.answer(resp);
            return;
          }
          var hasReq = requiredIds.every(function (rid) { return picked.indexOf(rid) >= 0; });
          var ok = total <= budgetCents && picked.length >= minItems && hasReq;
          var retryMsg = total > budgetCents
            ? ('Your basket total is ' + fmtCents(total) + ', which is ' + fmtCents(total - budgetCents) + ' over the ' + fmtCents(budgetCents) + ' budget. Swap for a lower-cost item and try again.')
            : !hasReq
            ? 'Check that every required item is in your basket, then try again.'
            : ('Select at least ' + minItems + ' items while staying within ' + fmtCents(budgetCents) + '.');
          ctx.answer(resp, ok, {
            correctText: 'Right. Your basket totals ' + fmtCents(total) + ' with ' + fmtCents(budgetCents - total) + ' remaining.',
            retryText: retryMsg,
            missedText: 'Stay at or under ' + fmtCents(budgetCents) + ' with at least ' + minItems + ' items including all needed items.',
          });
        } },
        text: ctx.check ? 'Submit basket' : 'Check budget',
      });

      var runningBtn = !ctx.check ? ctx.el('button', {
        type: 'button',
        'data-lm-running-total': '',
        'aria-pressed': 'false',
        on: { click: function () {
          if (locked) return;
          showRunningTotal = !showRunningTotal;
          runningBtn.setAttribute('aria-pressed', showRunningTotal ? 'true' : 'false');
          runningBtn.textContent = showRunningTotal ? 'Hide running basket total' : 'Show running basket total';
          if (showRunningTotal) ctx.support('runningTotal');
          paintBudget(true);
        } },
        text: 'Show running basket total',
      }) : null;

      wrap.appendChild(ctx.el('div', { class: 'ls-actions' }, [submitBtn, clearBtn, runningBtn, hintBtn]));
      if (hintBox) wrap.appendChild(hintBox);
      ctx.root.appendChild(wrap);

      var paintBudget = function (say) {
        var total = 0;
        itemBtns.forEach(function (row) {
          var on = picked.indexOf(row.item.id) >= 0;
          if (on) total += Math.round(Number(row.item.cents) || 0);
          row.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
          row.btn.disabled = locked;
        });
        clearBtn.disabled = locked || picked.length === 0;
        if (runningBtn) runningBtn.disabled = locked;
        submitBtn.disabled = locked;
        var activeEl = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
        if (activeEl && activeEl.disabled && ctx.root.contains(activeEl) && !locked) {
          try { (itemBtns[0] ? itemBtns[0].btn : submitBtn).focus(); } catch (_) {}
        }
        if (locked && !ctx.check) {
          var diff = budgetCents - total;
          readout.className = diff < 0 ? 'ls-readout ls-readout-warn' : 'ls-readout';
          var doneLine = 'Basket: ' + fmtCents(total) + ' (' + picked.length + (picked.length === 1 ? ' item' : ' items') + ') \u00b7 '
            + (diff >= 0 ? (fmtCents(diff) + ' left under ' + fmtCents(budgetCents)) : (fmtCents(-diff) + ' over ' + fmtCents(budgetCents)));
          readout.textContent = doneLine;
          if (say) ctx.announce(doneLine);
        } else if (!ctx.check && showRunningTotal) {
          var over = total > budgetCents;
          readout.className = over ? 'ls-readout ls-readout-warn' : 'ls-readout';
          var runLine = 'Running basket total: ' + fmtCents(total) + ' (' + picked.length + (picked.length === 1 ? ' item' : ' items') + ') \u00b7 Budget: ' + fmtCents(budgetCents);
          readout.textContent = runLine;
          if (say) ctx.announce(runLine);
        } else {
          readout.className = 'ls-readout';
          var line = picked.length + (picked.length === 1 ? ' item' : ' items') + ' selected \u00b7 Budget: ' + fmtCents(budgetCents);
          readout.textContent = line;
          if (say) ctx.announce(line);
        }
      };
      paintBudget(false);
      return { reveal: function () { locked = true; paintBudget(false); } };
    }

    // Bills & coins register (exact_pay or make_change)
    var DENOMS = [
      { id: 'b20', cents: 2000, label: '$20', name: '$20 bill', kind: 'bill', max: 10 },
      { id: 'b10', cents: 1000, label: '$10', name: '$10 bill', kind: 'bill', max: 10 },
      { id: 'b5', cents: 500, label: '$5', name: '$5 bill', kind: 'bill', max: 10 },
      { id: 'b1', cents: 100, label: '$1', name: '$1 bill', kind: 'bill', max: 15 },
      { id: 'c25', cents: 25, label: '25\u00a2', name: 'quarter (25 cents)', kind: 'coin', max: 12 },
      { id: 'c10', cents: 10, label: '10\u00a2', name: 'dime (10 cents)', kind: 'coin', max: 15 },
      { id: 'c5', cents: 5, label: '5\u00a2', name: 'nickel (5 cents)', kind: 'coin', max: 15 },
      { id: 'c1', cents: 1, label: '1\u00a2', name: 'penny (1 cent)', kind: 'coin', max: 20 },
    ];
    var counts = {};
    DENOMS.forEach(function (d) { counts[d.id] = 0; });
    var targetCents = Math.max(0, Math.round(Number(item.targetCents) || 0));
    // 2026-11-29: the tray total IS the answer (the task is to count out an amount), so it is no longer live. A check
    // never shows it. Practice shows it from the first press of Check amount on (also when the item is opened again
    // after a try). Until then the line says how to go on, and each tap is announced as the count of that bill or coin.
    var LM = ctx.L || {};
    var showTotal = !ctx.check && typeof ctx.attempts === 'function' && ctx.attempts() > 0;

    if (task === 'make_change' || item.costCents != null) {
      var cells = [];
      if (item.costCents != null) {
        cells.push(ctx.el('div', { class: 'lm-receipt-cell' }, [
          ctx.el('span', { class: 'lm-receipt-lbl', text: 'Total cost' }),
          ctx.el('span', { class: 'lm-receipt-val', text: fmtCents(item.costCents) }),
        ]));
      }
      if (item.paidCents != null) {
        cells.push(ctx.el('div', { class: 'lm-receipt-cell' }, [
          ctx.el('span', { class: 'lm-receipt-lbl', text: 'Amount paid' }),
          ctx.el('span', { class: 'lm-receipt-val', text: fmtCents(item.paidCents) }),
        ]));
      }
      if (cells.length) wrap.appendChild(ctx.el('div', { class: 'lm-receipt' }, cells));
    }
    wrap.appendChild(readout);
    var countUpBox = (!ctx.check && task === 'make_change' && item.costCents != null && item.paidCents != null && Number(item.paidCents) > Number(item.costCents))
      ? ctx.el('p', { class: 'lm-countup', 'data-lm-countup': '', role: 'status', hidden: true })
      : null;
    if (countUpBox) wrap.appendChild(countUpBox);
    var countUpShown = false;
    var buildCountUpGuide = function (costC, paidC) {
      var cur = Math.round(Number(costC) || 0);
      var goal = Math.round(Number(paidC) || 0);
      var stops = [fmtCents(cur) + ' (cost)'];
      var pushStop = function (nextC, note) {
        if (nextC > cur && nextC < goal) {
          cur = nextC;
          stops.push(fmtCents(cur) + (note ? ' (' + note + ')' : ''));
        }
      };
      if (cur % 5 !== 0) pushStop(cur + (5 - (cur % 5)), 'next 5\u00a2');
      if (cur % 25 !== 0) pushStop(cur + (25 - (cur % 25)), 'next 25\u00a2');
      if (cur % 100 !== 0) pushStop(cur + (100 - (cur % 100)), 'next dollar');
      stops.push(fmtCents(goal) + ' (paid)');
      return 'Count-up guide: start at ' + stops.join(' \u2192 ') + '. Add coins to reach the next whole dollar first, then add bills up to ' + fmtCents(goal) + '.';
    };

    var grid = ctx.el('div', { class: 'lm-grid', role: 'group', 'aria-label': 'US bills and coins' });
    var refs = {};
    DENOMS.forEach(function (d) {
      var countEl = ctx.el('span', { class: 'lm-dcount', 'data-lm-count': d.id, text: '0' });
      var decBtn = ctx.el('button', {
        type: 'button',
        'data-lm-dec': d.id,
        'aria-label': 'Remove one ' + d.name,
        on: { click: function () { if (locked || counts[d.id] <= 0) return; counts[d.id]--; paintReg(true, d.name + ': ' + counts[d.id]); } },
        text: '\u2212',
      });
      var incBtn = ctx.el('button', {
        type: 'button',
        'data-lm-inc': d.id,
        'aria-label': 'Add one ' + d.name,
        on: { click: function () { if (locked || counts[d.id] >= d.max) return; counts[d.id]++; paintReg(true, d.name + ': ' + counts[d.id]); } },
        text: '+',
      });
      refs[d.id] = { countEl: countEl, decBtn: decBtn, incBtn: incBtn, spec: d };
      grid.appendChild(ctx.el('div', { class: 'lm-denom' }, [
        ctx.el('div', { class: d.kind === 'bill' ? 'lm-chip lm-bill' : 'lm-chip lm-coin', 'aria-hidden': 'true', text: d.label }),
        ctx.el('div', { class: 'lm-dmeta' }, [ctx.el('span', { text: 'Count' }), countEl]),
        ctx.el('div', { class: 'lm-dctrls' }, [decBtn, incBtn]),
      ]));
    });
    wrap.appendChild(grid);

    var totalCentsOf = function () {
      var sum = 0;
      DENOMS.forEach(function (d) { sum += counts[d.id] * d.cents; });
      return sum;
    };

    var clearBtn2 = ctx.el('button', {
      type: 'button',
      'data-lm-clear': '',
      on: { click: function () {
        if (locked) return;
        DENOMS.forEach(function (d) { counts[d.id] = 0; });
        paintReg(true, LM.life_money_tray_cleared || 'Tray cleared.');
      } },
      text: 'Clear tray',
    });

    var submitBtn2 = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-ls-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var sum = totalCentsOf();
        var formatted = fmtCents(sum);
        if (ctx.check) { ctx.answer(formatted); return; }
        var ok = sum === targetCents;
        var retryMsg = sum < targetCents
          ? ('Your tray shows ' + formatted + ', which is ' + fmtCents(targetCents - sum) + ' short. Add bills or coins and try again.')
          : ('Your tray shows ' + formatted + ', which is ' + fmtCents(sum - targetCents) + ' too much. Remove bills or coins and try again.');
        if (!ok && countUpBox && !countUpShown) {
          countUpShown = true;
          countUpBox.textContent = buildCountUpGuide(item.costCents, item.paidCents);
          countUpBox.hidden = false;
          if (typeof ctx.support === 'function') ctx.support('diag_change_countup');
        }
        showTotal = true;
        ctx.answer(formatted, ok, {
          correctText: 'Exact match. Your tray equals ' + formatted + '.',
          retryText: retryMsg,
          missedText: 'Target amount: ' + fmtCents(targetCents) + '.',
        });
        paintReg(false);
      } },
      text: ctx.check ? 'Submit amount' : 'Check amount',
    });

    wrap.appendChild(ctx.el('div', { class: 'ls-actions' }, [submitBtn2, clearBtn2, hintBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    ctx.root.appendChild(wrap);

    var paintReg = function (say, note) {
      var sum = totalCentsOf();
      DENOMS.forEach(function (d) {
        var r = refs[d.id];
        r.countEl.textContent = String(counts[d.id]);
        r.decBtn.disabled = locked || counts[d.id] <= 0;
        r.incBtn.disabled = locked || counts[d.id] >= d.max;
      });
      clearBtn2.disabled = locked || sum === 0;
      submitBtn2.disabled = locked;
      var activeEl = ctx.root.ownerDocument && ctx.root.ownerDocument.activeElement;
      if (activeEl && activeEl.disabled && ctx.root.contains(activeEl) && !locked) {
        var decId = activeEl.getAttribute('data-lm-dec');
        var incId = activeEl.getAttribute('data-lm-inc');
        var nextBtn = decId && refs[decId] ? refs[decId].incBtn : incId && refs[incId] ? refs[incId].decBtn : submitBtn2;
        try { if (nextBtn && !nextBtn.disabled) nextBtn.focus(); else submitBtn2.focus(); } catch (_) {}
      }
      var line = showTotal
        ? ('Tray total: ' + fmtCents(sum) + ' (' + sum + ' cents)')
        : ctx.check
          ? (LM.life_money_tray_count_check || 'Count the bills and coins on the tray yourself. The total is not shown in a check.')
          : (LM.life_money_tray_count || 'Count the bills and coins on the tray yourself. The total shows after you press Check amount.');
      if (readout.textContent !== line) readout.textContent = line;
      if (say) ctx.announce(showTotal ? line : (note || line));
    };
    paintReg(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check) {
          showTotal = true;
          var rem = targetCents;
          DENOMS.forEach(function (d) {
            counts[d.id] = Math.min(d.max, Math.floor(rem / d.cents));
            rem -= counts[d.id] * d.cents;
          });
        }
        paintReg(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 2: Transit & Schedule Reading (life_transit)
  // ---------------------------------------------------------------------------
  function renderLifeTransit(item, ctx) {
    var chosen = '';
    var locked = false;
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var stops = Array.isArray(item.stops) ? item.stops : [];
    var runs = Array.isArray(item.runs) ? item.runs : [];

    var wrap = ctx.el('div', { class: 'ls-wrap', 'data-life': 'transit' });
    wrap.appendChild(ctx.el('div', { class: 'lt-route-bar' }, [
      ctx.el('span', { class: 'lt-route-badge', text: item.route || 'Bus Route' }),
      ctx.el('span', { class: 'ls-sub', text: item.serviceNote || 'Weekday Schedule' }),
    ]));
    wrap.appendChild(ctx.el('p', { class: 'ls-prompt', 'data-ls-prompt': '', text: item.prompt || 'Use the schedule to pick the right departure.' }));

    if (stops.length && runs.length) {
      var hiRow = -1, hiCol = -1;
      var colHeads = [];
      var rowHeads = [];
      var cellGrid = [];
      // 2026-11-29: the timetable is ONE tab stop. Before, every stop, run and time was a tab stop with no role or
      // state: dozens of stops before the answer buttons. Now it is a grid: Tab goes to one of them, the arrow keys
      // move between them (keyMap, by row and column), Enter or Space highlights as before, and aria-selected says
      // which one is highlighted. A tap or a click works as it did.
      var keyMap = [[null]], tabStop = null;
      var holdTab = function (node) {
        if (tabStop && tabStop !== node) tabStop.setAttribute('tabindex', '-1');
        tabStop = node;
        node.setAttribute('tabindex', '0');
      };
      var paintTableHi = function (note) {
        colHeads.forEach(function (th, ci) {
          th.classList.toggle('is-hi-col', ci === hiCol);
          th.setAttribute('aria-selected', String(hiRow === -1 && ci === hiCol));
        });
        rowHeads.forEach(function (th, ri) {
          th.classList.toggle('is-hi-row', ri === hiRow);
          th.setAttribute('aria-selected', String(ri === hiRow && hiCol === -1));
        });
        cellGrid.forEach(function (rCells, ri) {
          rCells.forEach(function (td, ci) {
            td.classList.toggle('is-hi-row', ri === hiRow);
            td.classList.toggle('is-hi-col', ci === hiCol);
            td.classList.toggle('is-hi-cell', ri === hiRow && ci === hiCol);
            td.setAttribute('aria-selected', String(ri === hiRow && ci === hiCol));
          });
        });
        if (note) ctx.announce(note);
      };
      var bindCellKey = function (fn, r, c) {
        return function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); return; }
          var step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
          if (!Array.isArray(step)) return;
          // An arrow key is the table's own, at an edge too (the page's own arrow keys go to the answer buttons).
          e.preventDefault();
          var to = (keyMap[r + step[0]] || [])[c + step[1]];
          if (to) to.focus();
        };
      };
      var headRow = ctx.el('tr', {}, [ctx.el('th', { scope: 'col', text: 'Run' })].concat(stops.map(function (st, ci) {
        var toggleCol = function () {
          if (hiRow === -1 && hiCol === ci) { hiCol = -1; paintTableHi('Cleared schedule highlight.'); return; }
          hiRow = -1; hiCol = ci;
          paintTableHi('Highlighted stop column: ' + st + '.');
        };
        var th = ctx.el('th', {
          scope: 'col',
          tabindex: '-1',
          'aria-selected': 'false',
          'data-lt-col': String(ci),
          on: { click: toggleCol, keydown: bindCellKey(toggleCol, 0, ci + 1), focus: function () { holdTab(th); } },
          text: st,
        });
        colHeads.push(th);
        keyMap[0].push(th);
        return th;
      })));
      var bodyRows = runs.map(function (run, ri) {
        var toggleRow = function () {
          if (hiRow === ri && hiCol === -1) { hiRow = -1; paintTableHi('Cleared schedule highlight.'); return; }
          hiRow = ri; hiCol = -1;
          paintTableHi('Highlighted row: ' + (run.label || ('Run ' + (ri + 1))) + '.');
        };
        var rTh = ctx.el('th', {
          scope: 'row',
          tabindex: '-1',
          'aria-selected': 'false',
          'data-lt-row': String(ri),
          on: { click: toggleRow, keydown: bindCellKey(toggleRow, ri + 1, 0), focus: function () { holdTab(rTh); } },
          text: run.label || '',
        });
        rowHeads.push(rTh);
        var rCells = [];
        var tds = (run.times || []).map(function (tm, ci) {
          var toggleCell = function () {
            if (hiRow === ri && hiCol === ci) { hiRow = -1; hiCol = -1; paintTableHi('Cleared schedule highlight.'); return; }
            hiRow = ri; hiCol = ci;
            paintTableHi('Highlighted ' + (run.label || ('Run ' + (ri + 1))) + ' at ' + (stops[ci] || ('Stop ' + (ci + 1))) + ': ' + tm + '.');
          };
          var td = ctx.el('td', {
            tabindex: '-1',
            'aria-selected': 'false',
            'data-lt-cell': ri + '-' + ci,
            on: { click: toggleCell, keydown: bindCellKey(toggleCell, ri + 1, ci + 1), focus: function () { holdTab(td); } },
            text: tm,
          });
          rCells.push(td);
          return td;
        });
        cellGrid.push(rCells);
        keyMap.push([rTh].concat(tds));
        return ctx.el('tr', {}, [rTh].concat(tds));
      });
      holdTab(colHeads[0]);
      var tbl = ctx.el('table', { class: 'lt-table', role: 'grid', 'data-lt-schedule': '' }, [
        ctx.el('caption', { text: (item.route || 'Transit') + ' timetable (tap any time, stop, or run to highlight)' }),
        ctx.el('thead', {}, [headRow]),
        ctx.el('tbody', {}, bodyRows),
      ]);
      // The box is no longer a tab stop of its own: the grid inside holds one, and moving in it scrolls the box.
      wrap.appendChild(ctx.el('div', { class: 'lt-table-wrap', role: 'region', 'aria-label': 'Transit schedule table' }, [tbl]));
      wrap.appendChild(ctx.el('p', { class: 'ls-keys', 'data-ls-keys': '', text: (ctx.L || {}).life_table_keys || 'Use the arrow keys to move in the table. Press Enter to highlight.' }));
    }

    var readout = ctx.el('p', { class: 'ls-readout', 'data-lt-readout': '', 'aria-live': 'polite', text: 'Select an option below.' });
    wrap.appendChild(readout);

    var choiceList = ctx.el('div', { class: 'ls-choices', role: 'group', 'aria-label': 'Schedule answer choices' });
    var btns = [];
    choices.forEach(function (ch) {
      var cid = String(ch.id != null ? ch.id : ch.label);
      var b = ctx.el('button', {
        type: 'button',
        class: 'ls-choice-btn',
        'data-ls-choice': cid,
        'aria-pressed': 'false',
        on: { click: function () {
          if (locked) return;
          chosen = cid;
          paint(true);
        } },
        text: ch.label || cid,
      });
      btns.push({ btn: b, id: cid, label: ch.label || cid });
      choiceList.appendChild(b);
    });
    wrap.appendChild(choiceList);

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'ls-hint-box', 'data-ls-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-ls-hint-btn': '',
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

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-ls-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        if (!chosen) {
          var msg = 'Choose an option from the schedule first.';
          if (typeof ctx.feedback === 'function') ctx.feedback(msg);
          else { readout.textContent = msg; ctx.announce(msg); }
          return;
        }
        if (ctx.check) { ctx.answer(chosen); return; }
        var ok = chosen === String(item.targetId || item.target);
        if (!ok && typeof ctx.support === 'function') ctx.support('diag_transit_schedule');
        var rightObj = btns.find(function (r) { return r.id === String(item.targetId || item.target); });
        ctx.answer(chosen, ok, {
          correctText: item.explain || ('Correct. ' + (rightObj ? rightObj.label : chosen) + ' fits the schedule.'),
          retryText: item.retryHint || 'Match the route row first, check departure and arrival times left-to-right (including AM/PM), then try again.',
          missedText: item.explain || ('Matching choice: ' + (rightObj ? rightObj.label : item.target) + '.'),
        });
      } },
      text: ctx.check ? 'Submit choice' : 'Check answer',
    });

    wrap.appendChild(ctx.el('div', { class: 'ls-actions' }, [submitBtn, hintBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    ctx.root.appendChild(wrap);

    var paint = function (say) {
      var label = '';
      btns.forEach(function (r) {
        var on = r.id === chosen;
        if (on) label = r.label;
        r.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        r.btn.disabled = locked;
      });
      submitBtn.disabled = locked;
      var line = label ? ('Selected: ' + label) : 'Select an option below.';
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check) {
          var want = String(item.targetId || item.target || '');
          btns.forEach(function (r) { if (r.id === want) r.btn.classList.add('ls-right'); });
        }
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 3: Kitchen & Home Safety (life_kitchen)
  // ---------------------------------------------------------------------------
  function renderLifeKitchen(item, ctx) {
    var task = item.task === 'sequence' ? 'sequence' : 'decision';
    var locked = false;

    var wrap = ctx.el('div', { class: 'ls-wrap', 'data-life': 'kitchen', 'data-life-task': task });
    wrap.appendChild(ctx.el('div', { class: 'lk-card' }, [
      ctx.el('span', { class: 'lk-tag', text: item.area || 'Kitchen & Home' }),
      ctx.el('p', { class: 'ls-prompt', 'data-ls-prompt': '', text: item.prompt || 'Choose the safe action.' }),
      item.scenario ? ctx.el('p', { class: 'ls-sub', text: item.scenario }) : null,
    ]));

    var readout = ctx.el('p', { class: 'ls-readout', 'data-lk-readout': '', 'aria-live': 'polite' });
    wrap.appendChild(readout);

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'ls-hint-box', 'data-ls-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-ls-hint-btn': '',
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

    if (task === 'sequence') {
      // 2026-11-29: a step written as "Step 1: ..." or "1. ..." gave its own place away, so that lead-in is not shown.
      var plainStep = function (t) {
        var whole = String(t == null ? '' : t);
        var cut = whole.replace(/^\s*(?:(?:step|stage|phase|part)\s*\d{1,2}\s*(?:[:.)\u2013\u2014-]+\s*|$)|\(?#?\d{1,2}[.):]\s+)/i, '');
        return cut.replace(/\s+/g, '') ? cut : whole;
      };
      var rawSteps = (Array.isArray(item.steps) ? item.steps : []).map(function (st) {
        return st && typeof st === 'object' ? { id: st.id, text: plainStep(st.text || String(st)) } : plainStep(st);
      });
      var order = rawSteps.map(function (st, idx) { return { id: String(st.id || ('s' + (idx + 1))), text: st.text || String(st) }; });
      // Deterministic shuffle if item did not already supply a pre-shuffled display order
      if (order.length >= 2 && !item.shuffled) {
        var seed = 2166136261;
        var keyStr = String(item.id || 'kit') + ':' + order.length;
        for (var si = 0; si < keyStr.length; si++) { seed ^= keyStr.charCodeAt(si); seed = Math.imul(seed, 16777619); }
        var origIds = order.map(function (s) { return s.id; }).join('>');
        for (var j = order.length - 1; j > 0; j--) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          var swap = seed % (j + 1);
          var tmp = order[j]; order[j] = order[swap]; order[swap] = tmp;
        }
        if (order.map(function (s) { return s.id; }).join('>') === origIds) {
          var first = order.shift(); order.push(first);
        }
      }
      var listEl = ctx.el('ol', { class: 'lk-seq-list', 'data-lk-seq': '' });
      wrap.appendChild(listEl);

      var moveStep = function (idx, dir, focusKind) {
        if (locked) return;
        var next = idx + dir;
        if (next < 0 || next >= order.length) return;
        var tmp = order[idx]; order[idx] = order[next]; order[next] = tmp;
        paintSeq(true, next, focusKind || (dir < 0 ? 'up' : 'down'));
      };

      var submitSeq = ctx.el('button', {
        type: 'button',
        class: 'primary',
        'data-ls-submit': '',
        on: { click: function () {
          if (locked || ctx.isDone()) return;
          var got = order.map(function (s) { return s.id; }).join('>');
          if (ctx.check) {
            if (got.length > 72) {
              var f = function (s, seed) {
                var h = seed >>> 0;
                for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
                return ('00000000' + h.toString(16)).slice(-8);
              };
              got = 'h:' + f(got, 2166136261) + f('s2|' + got, 3735928559);
            }
            ctx.answer(got);
            return;
          }
          var want = String(item.targetOrder || rawSteps.map(function (s, i) { return String(s.id || ('s' + (i + 1))); }).join('>'));
          var ok = got === want;
          var wantIds = want.split('>');
          var rightSlots = 0;
          for (var wi = 0; wi < order.length; wi++) {
            if (order[wi].id === wantIds[wi]) rightSlots++;
          }
          if (!ok && typeof ctx.support === 'function') ctx.support('diag_kitchen_safety');
          ctx.answer(got, ok, {
            correctText: item.explain || 'Every step is in the right order.',
            retryText: rightSlots + ' of ' + order.length + ' steps in the right slot. Check which step must happen first and last, adjust the order, and try again.',
            missedText: item.explain || ('Correct order: ' + rawSteps.map(function (s, i) { return (i + 1) + '. ' + (s.text || s); }).join(' ')),
          });
        } },
        text: ctx.check ? 'Submit order' : 'Check order',
      });

      wrap.appendChild(ctx.el('div', { class: 'ls-actions' }, [submitSeq, hintBtn]));
      if (hintBox) wrap.appendChild(hintBox);
      ctx.root.appendChild(wrap);

      var paintSeq = function (say, focusIdx, preferDir) {
        while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
        var rowCtrls = [];
        order.forEach(function (st, idx) {
          var upBtn = ctx.el('button', {
            type: 'button',
            'data-lk-up': st.id,
            'aria-label': 'Move step up: ' + st.text,
            on: { click: function () { moveStep(idx, -1); } },
            text: '\u2191 Up',
          });
          var downBtn = ctx.el('button', {
            type: 'button',
            'data-lk-down': st.id,
            'aria-label': 'Move step down: ' + st.text,
            on: { click: function () { moveStep(idx, 1); } },
            text: '\u2193 Down',
          });
          upBtn.disabled = locked || idx === 0;
          downBtn.disabled = locked || idx === order.length - 1;
          var li = ctx.el('li', {
            class: 'lk-seq-row',
            tabindex: locked ? '-1' : '0',
            'data-lk-step': st.id,
            'aria-label': 'Step ' + (idx + 1) + ' of ' + order.length + ': ' + st.text + '. Press ArrowUp or ArrowDown to reorder.',
            on: {
              keydown: function (e) {
                if (locked) return;
                if (e.key === 'ArrowUp' && idx > 0) {
                  e.preventDefault();
                  moveStep(idx, -1, e.target === li ? 'row' : 'up');
                } else if (e.key === 'ArrowDown' && idx < order.length - 1) {
                  e.preventDefault();
                  moveStep(idx, 1, e.target === li ? 'row' : 'down');
                }
              },
            },
          }, [
            ctx.el('span', { class: 'lk-seq-num', 'aria-hidden': 'true', text: String(idx + 1) }),
            ctx.el('span', { class: 'lk-seq-text', text: st.text }),
            ctx.el('div', { class: 'lk-seq-btns' }, [upBtn, downBtn]),
          ]);
          rowCtrls.push({ row: li, up: upBtn, down: downBtn });
          listEl.appendChild(li);
        });
        submitSeq.disabled = locked;
        if (typeof focusIdx === 'number' && rowCtrls[focusIdx] && !locked) {
          var ctrl = rowCtrls[focusIdx];
          var targetEl = preferDir === 'row'
            ? ctrl.row
            : preferDir === 'up'
              ? (!ctrl.up.disabled ? ctrl.up : ctrl.down)
              : (!ctrl.down.disabled ? ctrl.down : ctrl.up);
          try { if (targetEl && !targetEl.disabled) targetEl.focus(); else submitSeq.focus(); } catch (_) {}
        }
        var line = 'Order: ' + order.map(function (s, i) { return (i + 1) + '. ' + s.text; }).join(' | ');
        readout.textContent = 'Arrange the ' + order.length + ' steps from first to last (use buttons or ArrowUp/ArrowDown).';
        if (say) ctx.announce(line);
      };
      paintSeq(false);
      return {
        reveal: function () {
          locked = true;
          if (!ctx.check) {
            order = rawSteps.map(function (st, idx) { return { id: String(st.id || ('s' + (idx + 1))), text: st.text || String(st) }; });
          }
          paintSeq(false);
        },
      };
    }

    // Decision scenario
    var chosen = '';
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var choiceList = ctx.el('div', { class: 'ls-choices', role: 'group', 'aria-label': 'Action choices' });
    var btns = [];
    choices.forEach(function (ch) {
      var cid = String(ch.id != null ? ch.id : ch.label);
      var b = ctx.el('button', {
        type: 'button',
        class: 'ls-choice-btn',
        'data-ls-choice': cid,
        'aria-pressed': 'false',
        on: { click: function () { if (locked) return; chosen = cid; paintDec(true); } },
        text: ch.label || cid,
      });
      btns.push({ btn: b, id: cid, label: ch.label || cid });
      choiceList.appendChild(b);
    });
    wrap.appendChild(choiceList);

    var submitDec = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-ls-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        if (!chosen) {
          var msg = 'Choose an action first.';
          if (typeof ctx.feedback === 'function') ctx.feedback(msg);
          else { readout.textContent = msg; ctx.announce(msg); }
          return;
        }
        if (ctx.check) { ctx.answer(chosen); return; }
        var want = String(item.targetId || item.target);
        var ok = chosen === want;
        var rightObj = btns.find(function (r) { return r.id === want; });
        ctx.answer(chosen, ok, {
          correctText: item.explain || 'Good decision. That prevents injury or contamination.',
          retryText: item.retryHint || 'Think about the risk in this situation and try another choice.',
          missedText: item.explain || ('Recommended action: ' + (rightObj ? rightObj.label : want) + '.'),
        });
      } },
      text: ctx.check ? 'Submit choice' : 'Check choice',
    });

    wrap.appendChild(ctx.el('div', { class: 'ls-actions' }, [submitDec, hintBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    ctx.root.appendChild(wrap);

    var paintDec = function (say) {
      var lbl = '';
      btns.forEach(function (r) {
        var on = r.id === chosen;
        if (on) lbl = r.label;
        r.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        r.btn.disabled = locked;
      });
      submitDec.disabled = locked;
      var line = lbl ? ('Selected: ' + lbl) : 'Choose the best action for this situation.';
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paintDec(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check) {
          var want = String(item.targetId || item.target || '');
          btns.forEach(function (r) { if (r.id === want) r.btn.classList.add('ls-right'); });
        }
        paintDec(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 4: Laundry & Care Sorting (life_laundry)
  // ---------------------------------------------------------------------------
  function renderLifeLaundry(item, ctx) {
    var task = item.task === 'setting' ? 'setting' : 'sort';
    var locked = false;

    var wrap = ctx.el('div', { class: 'ls-wrap', 'data-life': 'laundry', 'data-life-task': task });
    wrap.appendChild(ctx.el('p', { class: 'ls-prompt', 'data-ls-prompt': '', text: item.prompt || 'Sort each garment into the right laundry load.' }));

    var readout = ctx.el('p', { class: 'ls-readout', 'data-ll-readout': '', 'aria-live': 'polite' });
    wrap.appendChild(readout);

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'ls-hint-box', 'data-ls-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-ls-hint-btn': '',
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

    if (task === 'setting') {
      var garment = item.garment || { name: 'Garment', color: 'Mixed', badges: ['Cold Wash', 'Air Dry'] };
      wrap.appendChild(ctx.el('div', { class: 'll-garment' }, [
        ctx.el('div', { class: 'll-ghead' }, [
          ctx.el('span', { class: 'll-gname', text: garment.name || 'Garment' }),
          garment.color ? ctx.el('span', { class: 'll-swatch', text: garment.color }) : null,
        ]),
        ctx.el('div', { class: 'll-badges', 'aria-label': 'Care label symbols' }, (garment.badges || []).map(function (bd) {
          return ctx.el('span', { class: 'll-badge', text: bd });
        })),
      ]));
      var chosenSet = '';
      var options = Array.isArray(item.choices) ? item.choices : [];
      var list = ctx.el('div', { class: 'ls-choices', role: 'group', 'aria-label': 'Washer and dryer settings' });
      var optBtns = [];
      options.forEach(function (opt) {
        var oid = String(opt.id != null ? opt.id : opt.label);
        var b = ctx.el('button', {
          type: 'button',
          class: 'ls-choice-btn',
          'data-ls-choice': oid,
          'aria-pressed': 'false',
          on: { click: function () { if (locked) return; chosenSet = oid; paintSetting(true); } },
          text: opt.label || oid,
        });
        optBtns.push({ btn: b, id: oid, label: opt.label || oid });
        list.appendChild(b);
      });
      wrap.appendChild(list);

      var submitSet = ctx.el('button', {
        type: 'button',
        class: 'primary',
        'data-ls-submit': '',
        on: { click: function () {
          if (locked || ctx.isDone()) return;
          if (!chosenSet) {
            var msg = 'Choose a washer and dryer setting first.';
            if (typeof ctx.feedback === 'function') ctx.feedback(msg);
            else { readout.textContent = msg; ctx.announce(msg); }
            return;
          }
          if (ctx.check) { ctx.answer(chosenSet); return; }
          var want = String(item.targetId || item.target);
          var ok = chosenSet === want;
          if (!ok && typeof ctx.support === 'function') ctx.support('diag_laundry_symbol');
          var rightObj = optBtns.find(function (r) { return r.id === want; });
          ctx.answer(chosenSet, ok, {
            correctText: item.explain || 'That setting matches every care tag on the garment.',
            retryText: 'Read each care badge on the garment tag (temperature, bleach, and drying), then try again.',
            missedText: item.explain || ('Matching setting: ' + (rightObj ? rightObj.label : want) + '.'),
          });
        } },
        text: ctx.check ? 'Submit setting' : 'Check setting',
      });
      wrap.appendChild(ctx.el('div', { class: 'ls-actions' }, [submitSet, hintBtn]));
      if (hintBox) wrap.appendChild(hintBox);
      ctx.root.appendChild(wrap);

      var paintSetting = function (say) {
        var lbl = '';
        optBtns.forEach(function (r) {
          var on = r.id === chosenSet;
          if (on) lbl = r.label;
          r.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
          r.btn.disabled = locked;
        });
        submitSet.disabled = locked;
        var line = lbl ? ('Selected setting: ' + lbl) : 'Select the washer and dryer setting that matches the care tag.';
        readout.textContent = line;
        if (say) ctx.announce(line);
      };
      paintSetting(false);
      return {
        reveal: function () {
          locked = true;
          if (!ctx.check) {
            var want = String(item.targetId || item.target || '');
            optBtns.forEach(function (r) { if (r.id === want) r.btn.classList.add('ls-right'); });
          }
          paintSetting(false);
        },
      };
    }

    // Load sorting task
    var baskets = Array.isArray(item.baskets) && item.baskets.length ? item.baskets : [
      { id: 'lights', label: 'Whites & Lights' },
      { id: 'darks', label: 'Darks & Colors' },
      { id: 'delicates', label: 'Delicates (Cold)' },
    ];
    var garments = Array.isArray(item.garments) ? item.garments : [];
    var assigned = Object.create(null);
    var sortList = ctx.el('div', { class: 'll-sort-list' });
    var gRefs = [];
    garments.forEach(function (g) {
      var gid = String(g.id);
      var binRow = ctx.el('div', { class: 'll-bins', role: 'group', 'aria-label': 'Choose load for ' + g.name });
      var bList = [];
      baskets.forEach(function (bk) {
        var bb = ctx.el('button', {
          type: 'button',
          class: 'll-bin-btn',
          'data-ll-assign': gid + ':' + bk.id,
          'aria-pressed': 'false',
          on: { click: function () {
            if (locked) return;
            assigned[gid] = bk.id;
            paintSort(true, g.name + ' placed in ' + bk.label + '.');
          } },
          text: bk.label,
        });
        bList.push({ btn: bb, basketId: bk.id });
        binRow.appendChild(bb);
      });
      gRefs.push({ id: gid, garment: g, btns: bList });
      sortList.appendChild(ctx.el('div', { class: 'll-garment', 'data-ll-garment': gid }, [
        ctx.el('div', { class: 'll-ghead' }, [
          ctx.el('span', { class: 'll-gname', text: g.name }),
          g.color ? ctx.el('span', { class: 'll-swatch', text: g.color }) : null,
        ]),
        Array.isArray(g.badges) && g.badges.length
          ? ctx.el('div', { class: 'll-badges' }, g.badges.map(function (bd) { return ctx.el('span', { class: 'll-badge', text: bd }); }))
          : null,
        binRow,
      ]));
    });
    wrap.appendChild(sortList);

    var submitSort = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-ls-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        var missing = garments.filter(function (g) { return !assigned[String(g.id)]; });
        if (missing.length) {
          var msg = 'Assign every garment to a load before checking (' + missing.length + ' left).';
          if (typeof ctx.feedback === 'function') ctx.feedback(msg);
          else { readout.textContent = msg; ctx.announce(msg); }
          return;
        }
        var resp = garments.map(function (g) { return g.id + '=' + (assigned[String(g.id)] || ''); }).join(';');
        if (ctx.check) {
          if (resp.length > 72) {
            var f = function (s, seed) {
              var h = seed >>> 0;
              for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
              return ('00000000' + h.toString(16)).slice(-8);
            };
            resp = 'h:' + f(resp, 2166136261) + f('s2|' + resp, 3735928559);
          }
          ctx.answer(resp);
          return;
        }
        var wrong = garments.filter(function (g) { return assigned[String(g.id)] !== g.basket; });
        var ok = wrong.length === 0;
        if (!ok && typeof ctx.support === 'function') ctx.support('diag_laundry_symbol');
        ctx.answer(resp, ok, {
          correctText: item.explain || 'Every garment is in the matching laundry load.',
          retryText: wrong.length + (wrong.length === 1 ? ' garment needs' : ' garments need') + ' a different load. Check colors and delicate/cold tags, then try again.',
          missedText: garments.map(function (g) {
            var bk = baskets.find(function (b) { return b.id === g.basket; });
            return g.name + ': ' + (bk ? bk.label : g.basket);
          }).join(' | '),
        });
      } },
      text: ctx.check ? 'Submit loads' : 'Check loads',
    });

    wrap.appendChild(ctx.el('div', { class: 'ls-actions' }, [submitSort, hintBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    ctx.root.appendChild(wrap);

    var paintSort = function (say, extra) {
      var placed = 0;
      gRefs.forEach(function (gr) {
        if (assigned[gr.id]) placed++;
        gr.btns.forEach(function (b) {
          b.btn.setAttribute('aria-pressed', assigned[gr.id] === b.basketId ? 'true' : 'false');
          b.btn.disabled = locked;
        });
      });
      submitSort.disabled = locked;
      var line = placed + ' of ' + garments.length + ' garments sorted into loads.';
      readout.textContent = line;
      if (say) ctx.announce((extra ? extra + ' ' : '') + line);
    };
    paintSort(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check) {
          garments.forEach(function (g) { if (g.basket) assigned[String(g.id)] = g.basket; });
        }
        paintSort(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 5: Community & Emergency Signs (life_signs)
  // ---------------------------------------------------------------------------
  function renderLifeSigns(item, ctx) {
    var chosen = '';
    var locked = false;
    var choices = Array.isArray(item.choices) ? item.choices : [];
    var tone = /^(exit|danger|caution|info|crosswalk|emergency)$/.test(item.tone || '') ? item.tone : 'info';

    var wrap = ctx.el('div', { class: 'ls-wrap', 'data-life': 'signs' });
    wrap.appendChild(ctx.el('div', {
      class: 'lg-placard lg-placard-' + tone,
      role: 'img',
      'aria-label': 'Sign reading: ' + (item.signTitle || '') + (item.signSub ? ' - ' + item.signSub : ''),
      'data-lg-sign': tone,
    }, [
      item.symbol ? ctx.el('span', { class: 'lg-sign-sym', 'aria-hidden': 'true', text: item.symbol }) : null,
      ctx.el('p', { class: 'lg-sign-head', text: item.signTitle || 'SIGN' }),
      item.signSub ? ctx.el('p', { class: 'lg-sign-sub', text: item.signSub }) : null,
    ]));

    wrap.appendChild(ctx.el('p', { class: 'ls-prompt', 'data-ls-prompt': '', text: item.prompt || 'What should you do when you see this sign?' }));
    if (item.location) wrap.appendChild(ctx.el('p', { class: 'ls-sub', text: 'Location: ' + item.location }));

    var readout = ctx.el('p', { class: 'ls-readout', 'data-lg-readout': '', 'aria-live': 'polite', text: 'Choose the matching action below.' });
    wrap.appendChild(readout);

    var list = ctx.el('div', { class: 'ls-choices', role: 'group', 'aria-label': 'Sign response choices' });
    var btns = [];
    choices.forEach(function (ch) {
      var cid = String(ch.id != null ? ch.id : ch.label);
      var b = ctx.el('button', {
        type: 'button',
        class: 'ls-choice-btn',
        'data-ls-choice': cid,
        'aria-pressed': 'false',
        on: { click: function () { if (locked) return; chosen = cid; paint(true); } },
        text: ch.label || cid,
      });
      btns.push({ btn: b, id: cid, label: ch.label || cid });
      list.appendChild(b);
    });
    wrap.appendChild(list);

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'ls-hint-box', 'data-ls-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-ls-hint-btn': '',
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

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-ls-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        if (!chosen) {
          var msg = 'Choose a response first.';
          if (typeof ctx.feedback === 'function') ctx.feedback(msg);
          else { readout.textContent = msg; ctx.announce(msg); }
          return;
        }
        if (ctx.check) { ctx.answer(chosen); return; }
        var want = String(item.targetId || item.target);
        var ok = chosen === want;
        if (!ok && typeof ctx.support === 'function') ctx.support('diag_safety_sign');
        var rightObj = btns.find(function (r) { return r.id === want; });
        ctx.answer(chosen, ok, {
          correctText: item.explain || 'Correct. That matches what this sign tells you to do.',
          retryText: item.retryHint || 'Look closely at the sign words and symbol, then try another choice.',
          missedText: item.explain || ('Matching action: ' + (rightObj ? rightObj.label : want) + '.'),
        });
      } },
      text: ctx.check ? 'Submit answer' : 'Check answer',
    });

    wrap.appendChild(ctx.el('div', { class: 'ls-actions' }, [submitBtn, hintBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    ctx.root.appendChild(wrap);

    var paint = function (say) {
      var lbl = '';
      btns.forEach(function (r) {
        var on = r.id === chosen;
        if (on) lbl = r.label;
        r.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        r.btn.disabled = locked;
      });
      submitBtn.disabled = locked;
      var line = lbl ? ('Selected: ' + lbl) : 'Choose the matching action below.';
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check) {
          var want = String(item.targetId || item.target || '');
          btns.forEach(function (r) { if (r.id === want) r.btn.classList.add('ls-right'); });
        }
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Adapter 6: Calendar, Schedule & Appointment Planning (life_calendar)
  // ---------------------------------------------------------------------------
  function renderLifeCalendar(item, ctx) {
    var chosen = '';
    var locked = false;
    var view = item.view === 'month' ? 'month' : 'week';
    var events = Array.isArray(item.events) ? item.events : [];
    var choices = Array.isArray(item.choices) ? item.choices : [];

    var wrap = ctx.el('div', { class: 'ls-wrap', 'data-life': 'calendar', 'data-lc-view': view });
    wrap.appendChild(ctx.el('div', { class: 'lc-cal-bar' }, [
      ctx.el('span', { class: 'lc-view-badge', text: view === 'month' ? 'Monthly Calendar' : 'Weekly Calendar' }),
      ctx.el('span', { class: 'lc-period', text: item.periodLabel || (view === 'month' ? 'Monthly Schedule' : 'Weekly Schedule') }),
      item.serviceNote ? ctx.el('span', { class: 'ls-sub', text: item.serviceNote }) : null,
    ]));
    wrap.appendChild(ctx.el('p', { class: 'ls-prompt', 'data-ls-prompt': '', text: item.prompt || 'Use the calendar to answer the question.' }));
    if (item.scenario) wrap.appendChild(ctx.el('p', { class: 'ls-sub', text: item.scenario }));

    if (events.length) {
      var hiRow = -1;
      var rowEls = [];
      var paintCalHi = function (note) {
        rowEls.forEach(function (tr, ri) {
          var on = ri === hiRow;
          tr.classList.toggle('is-hi-row', on);
          tr.setAttribute('aria-selected', String(on));
          if (on) tr.setAttribute('data-lc-selected', '1');
          else tr.removeAttribute('data-lc-selected');
        });
        if (note) ctx.announce(note);
      };
      var bodyRows = events.map(function (ev, ri) {
        var toggleRow = function () {
          if (hiRow === ri) {
            hiRow = -1;
            paintCalHi('Cleared calendar highlight.');
            return;
          }
          hiRow = ri;
          paintCalHi('Highlighted ' + (ev.day || 'event') + (ev.time ? ', ' + ev.time : '') + ': ' + (ev.title || '') + '.');
        };
        // 2026-11-29: the calendar is ONE tab stop (before, every event row was one, with no role or state). It is a
        // grid: Tab goes to one row, the up and down arrow keys move between the rows, Enter or Space highlights as
        // before, and aria-selected says which row is highlighted.
        var tr = ctx.el('tr', {
          tabindex: ri ? '-1' : '0',
          'aria-selected': 'false',
          'data-lc-event': String(ri),
          on: {
            click: toggleRow,
            focus: function () { rowEls.forEach(function (r) { r.setAttribute('tabindex', r === tr ? '0' : '-1'); }); },
            keydown: function (e) {
              if (e.isComposing || e.keyCode === 229) return;
              if (e.key === 'Enter' || e.key === ' ') { if (e.repeat) return; e.preventDefault(); toggleRow(); return; }
              if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
              e.preventDefault();
              var to = rowEls[ri + (e.key === 'ArrowDown' ? 1 : -1)];
              if (to) to.focus();
            },
          },
        }, [
          ctx.el('th', { scope: 'row', text: ev.day || '' }),
          ctx.el('td', { text: ev.time || '' }),
          ctx.el('td', { text: ev.title || '' }),
          ctx.el('td', { text: ev.note || '' }),
        ]);
        rowEls.push(tr);
        return tr;
      });
      var tbl = ctx.el('table', { class: 'lc-table', role: 'grid', 'data-lc-calendar': '' }, [
        ctx.el('caption', { text: (item.periodLabel || 'Calendar') + ' (tap or press Enter on any event row to highlight)' }),
        ctx.el('thead', {}, [
          ctx.el('tr', {}, [
            ctx.el('th', { scope: 'col', text: 'Date / Day' }),
            ctx.el('th', { scope: 'col', text: 'Time' }),
            ctx.el('th', { scope: 'col', text: 'Event' }),
            ctx.el('th', { scope: 'col', text: 'Details' }),
          ]),
        ]),
        ctx.el('tbody', {}, bodyRows),
      ]);
      wrap.appendChild(ctx.el('div', { class: 'lc-card', role: 'region', 'aria-label': 'Calendar and appointment schedule' }, [tbl]));
      wrap.appendChild(ctx.el('p', { class: 'ls-keys', 'data-ls-keys': '', text: (ctx.L || {}).life_calendar_keys || 'Use the up and down arrow keys to move in the table. Press Enter to highlight.' }));
    }

    var readout = ctx.el('p', { class: 'ls-readout', 'data-lc-readout': '', 'aria-live': 'polite', text: 'Select an option below.' });
    wrap.appendChild(readout);

    var choiceList = ctx.el('div', { class: 'ls-choices', role: 'group', 'aria-label': 'Calendar answer choices' });
    var btns = [];
    choices.forEach(function (ch) {
      var cid = String(ch.id != null ? ch.id : ch.label);
      var b = ctx.el('button', {
        type: 'button',
        class: 'ls-choice-btn',
        'data-ls-choice': cid,
        'aria-pressed': 'false',
        on: { click: function () { if (locked) return; chosen = cid; paint(true); } },
        text: ch.label || cid,
      });
      btns.push({ btn: b, id: cid, label: ch.label || cid });
      choiceList.appendChild(b);
    });
    wrap.appendChild(choiceList);

    var hintBox = null, hintBtn = null;
    if (!ctx.check && item.hint) {
      hintBox = ctx.el('p', { class: 'ls-hint-box', 'data-ls-hint': '', hidden: true, text: item.hint });
      hintBtn = ctx.el('button', {
        type: 'button',
        'data-ls-hint-btn': '',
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

    var submitBtn = ctx.el('button', {
      type: 'button',
      class: 'primary',
      'data-ls-submit': '',
      on: { click: function () {
        if (locked || ctx.isDone()) return;
        if (!chosen) {
          var msg = 'Choose an option from the calendar first.';
          if (typeof ctx.feedback === 'function') ctx.feedback(msg);
          else { readout.textContent = msg; ctx.announce(msg); }
          return;
        }
        if (ctx.check) { ctx.answer(chosen); return; }
        var want = String(item.targetId || item.target);
        var ok = chosen === want;
        if (!ok && typeof ctx.support === 'function') ctx.support('diag_calendar_grid');
        var rightObj = btns.find(function (r) { return r.id === want; });
        ctx.answer(chosen, ok, {
          correctText: item.explain || ('Correct. ' + (rightObj ? rightObj.label : chosen) + ' fits the calendar.'),
          retryText: item.retryHint || 'Find the day column first, count full weeks down (+7 days per row), and review dates, times, and prep notes, then try again.',
          missedText: item.explain || ('Matching choice: ' + (rightObj ? rightObj.label : want) + '.'),
        });
      } },
      text: ctx.check ? 'Submit choice' : 'Check answer',
    });

    wrap.appendChild(ctx.el('div', { class: 'ls-actions' }, [submitBtn, hintBtn]));
    if (hintBox) wrap.appendChild(hintBox);
    ctx.root.appendChild(wrap);

    var paint = function (say) {
      var lbl = '';
      btns.forEach(function (r) {
        var on = r.id === chosen;
        if (on) lbl = r.label;
        r.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        r.btn.disabled = locked;
      });
      submitBtn.disabled = locked;
      var line = lbl ? ('Selected: ' + lbl) : 'Select an option below.';
      readout.textContent = line;
      if (say) ctx.announce(line);
    };
    paint(false);

    return {
      reveal: function () {
        locked = true;
        if (!ctx.check) {
          var want = String(item.targetId || item.target || '');
          btns.forEach(function (r) { if (r.id === want) r.btn.classList.add('ls-right'); });
        }
        paint(false);
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Shared Read Aloud wrapper for all 6 Life Skills adapters (delegates to ctx.readAloud)
  // ---------------------------------------------------------------------------
  function lifeReadAloudWrapper(origRender, activityId) {
    // 2026-11-29: the answer buttons come out in a mixed order. Before, they showed as written, and in the starter
    // sets the right answer was second in 11 of 16 questions and never third. The order comes from the item's own id
    // and choices (FNV-1a, then xorshift32), so the same file shows the same order every time it is opened, and the
    // answer is stored by the choice's id, which the order does not touch. A choice that points at the others by
    // place ("all of the above", "both A and B") keeps the list as written. The seed prefix below was picked so that
    // the starter sets spread evenly (right answer 1st/2nd/3rd in 5/6/5 of the 16 questions, never more than twice in
    // one place within a set); tests/packets_no_giveaway_skills_2026_11_29.test.js fails if a content edit undoes that.
    var mixChoices = function (it) {
      var list = it && Array.isArray(it.choices) ? it.choices : null;
      if (!list || list.length < 2) return it;
      var key = function (c) { return String(c && c.id != null ? c.id : (c && c.label) || ''); };
      for (var p = 0; p < list.length; p++) {
        if (/\b(?:all|none|both|neither|either|any) of (?:the above|the below|these|those|the (?:choices|answers|options))\b|\b[a-e] (?:and|or) [a-e]\b/i.test(String((list[p] && list[p].label) || ''))) return it;
      }
      var text = 'life-choices-37|' + String(it.id || '') + '|' + list.map(key).join('|');
      var h = 2166136261;
      for (var i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
      var s = (h >>> 0) || 1;
      var out = list.slice();
      for (var k = out.length - 1; k > 0; k--) {
        s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
        var j = s % (k + 1);
        var tmp = out[k]; out[k] = out[j]; out[j] = tmp;
      }
      var copy = {};
      Object.keys(it).forEach(function (name) { copy[name] = it[name]; });
      copy.choices = out;
      return copy;
    };
    return function (rawItem, ctx) {
      var item = mixChoices(rawItem);
      var handle = origRender(item, ctx) || {};
      var exLocked = false;
      var origReveal = typeof handle.reveal === 'function' ? handle.reveal : null;
      var origStop = typeof handle.stop === 'function' ? handle.stop : null;
      handle = Object.assign({}, handle, {
        reveal: function () { exLocked = true; if (origReveal) return origReveal.apply(this, arguments); },
        stop: function (fromNav) { if (fromNav !== false) exLocked = true; if (origStop) return origStop.apply(this, arguments); },
      });
      if (ctx && !ctx.check && item && typeof item.workedExample === 'string' && item.workedExample.trim() && ctx.root && typeof ctx.el === 'function') {
        var exBox = ctx.el('div', { class: 'ls-example', hidden: true, 'data-ls-example': '' }, [
          ctx.el('strong', { text: 'Worked example: ' }),
          ctx.el('span', { text: item.workedExample.trim() }),
        ]);
        var exBtn = ctx.el('button', {
          type: 'button',
          class: 'btn btn-small ls-ex-btn',
          'data-ls-example-btn': '',
          'aria-expanded': 'false',
          text: 'See worked example',
          on: {
            click: function () {
              var open = exBox.hidden;
              exBox.hidden = !open;
              exBox.setAttribute('role', 'status');
              exBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
              exBtn.textContent = open ? 'Hide worked example' : 'See worked example';
              if (typeof ctx.announce === 'function') ctx.announce(open ? ('Worked example shown. ' + exBox.textContent) : 'Worked example hidden.');
              if (open && !exBox._exLogged && !exLocked) { exBox._exLogged = true; if (typeof ctx.support === 'function') ctx.support('workedExample'); }
            },
          },
        });
        var actionsBar = ctx.root.querySelector('.ls-actions');
        if (actionsBar) {
          actionsBar.appendChild(exBtn);
          if (actionsBar.parentNode) actionsBar.parentNode.insertBefore(exBox, actionsBar.nextSibling);
          else ctx.root.appendChild(exBox);
        } else {
          var hostWrap = ctx.root.querySelector('.ls-wrap') || ctx.root;
          hostWrap.appendChild(ctx.el('div', { class: 'ls-actions' }, [exBtn]));
          hostWrap.appendChild(exBox);
        }
      }
      if (!ctx || typeof ctx.readAloud !== 'function') return handle;
      if (activityId === 'life_signs' && ctx.check && ctx.readAloudAccommodation !== true) return handle;
      var L = ctx.L || {};
      return ctx.readAloud({
        handle: handle,
        rowClass: 'ls-read-row',
        wrapSelector: '.ls-wrap',
        anchorSelectors: ['.lk-card', '[data-ls-prompt]'],
        // 2026-11-30: getParts gives the parts getText joins, so Read aloud can play a recording of each part.
        getParts: function () {
          var parts = [];
          var add = function (s) {
            var t = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
            if (t && parts.indexOf(t) < 0) parts.push(t);
          };
          if (activityId === 'life_transit') {
            add(item && item.route);
            add(item && item.serviceNote);
            add((item && item.prompt) || 'Use the schedule to pick the right departure.');
            add(L.life_transit_directions);
          } else if (activityId === 'life_calendar') {
            add(item && item.periodLabel);
            add(item && item.serviceNote);
            add((item && item.prompt) || 'Use the calendar to answer the question.');
            add(item && item.scenario);
            add(L.life_calendar_directions);
          } else if (activityId === 'life_kitchen') {
            add(item && item.area);
            add((item && item.prompt) || 'Choose the safe action.');
            add(item && item.scenario);
            add(L.life_kitchen_directions);
          } else if (activityId === 'life_laundry') {
            add((item && item.prompt) || 'Sort each garment into the right laundry load.');
            add(L.life_laundry_directions);
          } else if (activityId === 'life_signs') {
            if ((!ctx.check || ctx.readAloudAccommodation === true) && item && item.signTitle) add('Sign: ' + item.signTitle);
            add(item && item.signSub);
            add((item && item.prompt) || 'What should you do when you see this sign?');
            if (item && item.location) add('Location: ' + item.location);
            add(L.life_signs_directions);
          } else {
            add((item && item.prompt) || 'Count the bills and coins.');
            add(L.life_money_directions);
          }
          return parts;
        },
        getText: function () {
          return this.getParts().map(function (p) { return /[.!?]$/.test(p) ? p : p + '.'; }).join(' ');
        },
        // 2026-11-29: the choices that show as text right now, read after the question, in the order on screen: the
        // answer buttons, the store items of a budget, the steps to put in order, or the clothes and loads of a laundry
        // sort. Care tags and colors are not read: reading the tag is the skill. The bills and coins counters are not
        // choices. A sign check with no read-aloud accommodation never gets here (see the top of this wrapper).
        getChoices: function () {
          var root = ctx.root;
          if (!root) return [];
          var txt = function (n) { return n ? String(n.textContent || '').replace(/\s+/g, ' ').trim() : ''; };
          var all = function (sel, from) {
            return Array.prototype.slice.call((from || root).querySelectorAll(sel)).filter(function (n) { return !(n.closest && n.closest('[hidden]')); });
          };
          var out = [];
          var garments = all('[data-ll-garment]');
          if (garments.length) {
            out.push({ plain: true, items: garments.map(function (g) { return txt(g.querySelector('.ll-gname')); }) });
            return out.concat(all('.ll-bin-btn', garments[0]).map(txt));
          }
          all('[data-ls-choice]').forEach(function (b) { out.push(txt(b)); });
          all('[data-lm-item]').forEach(function (b) { out.push(all('span', b).map(txt).filter(Boolean).join(', ')); });
          all('[data-lk-step] .lk-seq-text').forEach(function (s) { out.push(txt(s)); });
          return out;
        },
      });
    };
  }

  function wrapLifeRender(origRender, activityId) {
    var wrapped = function (item, ctx) {
      return lifeReadAloudWrapper(origRender, activityId)(item, ctx);
    };
    var src = '(' + lifeReadAloudWrapper.toString() + ')(' + origRender.toString() + ',' + JSON.stringify(activityId) + ')';
    wrapped.toString = function () { return src; };
    return wrapped;
  }

  // ---------------------------------------------------------------------------
  // Check-mode prepare() and score(item, expected, given) for all 5 domains
  // ---------------------------------------------------------------------------
  var ADAPTERS = {
    life_money: {
      id: 'life_money',
      title: 'Making Change & Budgeting',
      labels: {
        life_money_title: 'Making Change & Budgeting',
        life_money_directions: 'Build each amount using bills and coins or select items within the budget, then submit.',
        life_money_practice_wrong: 'Target: {answer}.',
      },
      prepare: function (raw) {
        var task = raw.task === 'budget' ? 'budget' : raw.task === 'make_change' ? 'make_change' : 'exact_pay';
        if (task === 'budget') {
          var bc = Math.max(0, Math.round(Number(raw.budgetCents) || 0));
          var minI = Math.max(1, Math.floor(Number(raw.minItems) || 1));
          var req = Array.isArray(raw.requiredIds) ? raw.requiredIds.slice().sort() : [];
          return {
            item: {
              id: str(raw.id, 40) || 'lm-b1',
              word: str(raw.word || 'Budget check', 60),
              prompt: str(raw.prompt || 'Choose items within budget.', 240),
              task: 'budget',
              budgetCents: bc,
              minItems: minI,
              storeItems: clone(raw.storeItems || []),
              answer: 'budget:' + bc + ':' + minI + ':' + req.join(','),
            },
          };
        }
        if (raw.targetCents == null || raw.targetCents === '' || typeof raw.targetCents === 'boolean' || !isFinite(Number(raw.targetCents)) || Number(raw.targetCents) < 0) {
          return { missing: ['targetCents'] };
        }
        var tc = Math.max(0, Math.round(Number(raw.targetCents)));
        var d = Math.floor(tc / 100), r = tc % 100;
        var clean = {
          id: str(raw.id, 40) || 'lm-1',
          word: str(raw.word || 'Money', 60),
          prompt: str(raw.prompt || 'Count the matching amount.', 240),
          task: task,
          answer: '$' + d + '.' + (r < 10 ? '0' : '') + r,
        };
        if (raw.costCents != null) clean.costCents = Math.round(Number(raw.costCents));
        if (raw.paidCents != null) clean.paidCents = Math.round(Number(raw.paidCents));
        return { item: clean };
      },
      score: function (item, expected, given) {
        var exp = String(expected || '').trim();
        var got = String(given || '').trim();
        if (exp.indexOf('budget:') === 0) {
          var bp = exp.split(':');
          var maxC = Number(bp[1]), minI = Number(bp[2]);
          var req = bp[3] ? bp[3].split(',').filter(Boolean) : [];
          var hm = /^(\d+)c#(\d+):(.*)$/.exec(got);
          if (hm) {
            var hCents = Number(hm[1]), hCount = Number(hm[2]);
            var hPicks = hm[3] ? hm[3].split(',').filter(Boolean) : [];
            var fnv4 = function (s) {
              var h = 2166136261 >>> 0;
              for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
              return ('0000' + (h & 0xffff).toString(16)).slice(-4);
            };
            return { correct: hCents <= maxC && hCount >= minI && req.every(function (r) { return hPicks.indexOf(fnv4(r)) >= 0; }) };
          }
          var gm = /^(\d+)c:(.*)$/.exec(got);
          if (!gm) return { correct: false };
          var cents = Number(gm[1]);
          var picks = gm[2] ? gm[2].split(',').filter(Boolean) : [];
          return { correct: cents <= maxC && picks.length >= minI && req.every(function (r) { return picks.indexOf(r) >= 0; }) };
        }
        return { correct: got === exp };
      },
      render: wrapLifeRender(renderLifeMoney, 'life_money'),
    },
    life_transit: {
      id: 'life_transit',
      title: 'Transit & Schedule Reading',
      labels: {
        life_transit_title: 'Transit & Schedule Reading',
        life_transit_directions: 'Read the schedule table and select the choice that fits the trip goal.',
        life_transit_practice_wrong: 'Expected choice: {answer}.',
      },
      prepare: function (raw) {
        var ans = str(raw.targetId || raw.target, 60);
        if (!ans) return { missing: ['targetId'] };
        return {
          item: {
            id: str(raw.id, 40) || 'lt-1',
            word: str(raw.word || raw.route || 'Schedule', 60),
            route: str(raw.route || 'Bus Route', 60),
            serviceNote: str(raw.serviceNote || 'Weekday Schedule', 60),
            prompt: str(raw.prompt || 'Choose the matching departure.', 240),
            stops: clone(raw.stops || []),
            runs: clone(raw.runs || []),
            choices: clone(raw.choices || []),
            answer: ans,
          },
        };
      },
      score: function (item, expected, given) {
        return { correct: String(given || '').trim() === String(expected || '').trim() };
      },
      render: wrapLifeRender(renderLifeTransit, 'life_transit'),
    },
    life_kitchen: {
      id: 'life_kitchen',
      title: 'Kitchen & Home Safety',
      labels: {
        life_kitchen_title: 'Kitchen & Home Safety',
        life_kitchen_directions: 'Choose the safe home action or place the safety steps in order from first to last.',
        life_kitchen_practice_wrong: 'Expected response: {answer}.',
      },
      prepare: function (raw) {
        var task = raw.task === 'sequence' ? 'sequence' : 'decision';
        if (task === 'sequence') {
          var plainKitchenStep = function (t) {
            var whole = str(t, 180);
            var cut = whole.replace(/^\s*(?:(?:step|stage|phase|part)\s*\d{1,2}\s*(?:[:.)\u2013\u2014-]+\s*|$)|\(?#?\d{1,2}[.):]\s+)/i, '');
            return cut.replace(/\s+/g, '') ? cut : whole;
          };
          var itemKey = str(raw.id, 40) || 'lk-s1';
          var seenIds = Object.create(null);
          var steps = Array.isArray(raw.steps) ? raw.steps.map(function (st, i) {
            var rawTxt = st && typeof st === 'object' ? (st.text != null ? st.text : '') : st;
            var txt = plainKitchenStep(rawTxt);
            var oid = 'k' + fnv1a(itemKey + ':' + i + ':' + txt).slice(0, 6);
            while (seenIds[oid]) oid = 'k' + fnv1a(oid + ':' + i).slice(0, 6);
            seenIds[oid] = true;
            return { id: oid, text: txt };
          }) : [];
          if (steps.length < 2) return { missing: ['steps'] };
          var ansOrder = steps.map(function (s) { return s.id; }).join('>');
          var shuf = steps.slice();
          var seed = 2166136261;
          var keyStr = String(raw.id || 'kit') + ':' + shuf.length;
          for (var si = 0; si < keyStr.length; si++) { seed ^= keyStr.charCodeAt(si); seed = Math.imul(seed, 16777619); }
          for (var j = shuf.length - 1; j > 0; j--) {
            seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
            var sw = seed % (j + 1);
            var tmp = shuf[j]; shuf[j] = shuf[sw]; shuf[sw] = tmp;
          }
          if (shuf.map(function (s) { return s.id; }).join('>') === ansOrder) {
            var first = shuf.shift(); shuf.push(first);
          }
          return {
            item: {
              id: itemKey,
              word: str(raw.word || 'Safety steps', 60),
              area: str(raw.area || 'Kitchen & Home', 40),
              prompt: str(raw.prompt || 'Put the steps in order.', 240),
              scenario: str(raw.scenario || '', 240),
              task: 'sequence',
              steps: shuf,
              shuffled: true,
              answer: ansOrder,
            },
          };
        }
        var ans = str(raw.targetId || raw.target, 60);
        if (!ans) return { missing: ['targetId'] };
        return {
          item: {
            id: str(raw.id, 40) || 'lk-1',
            word: str(raw.word || 'Kitchen safety', 60),
            area: str(raw.area || 'Kitchen & Home', 40),
            prompt: str(raw.prompt || 'Choose the safe action.', 240),
            scenario: str(raw.scenario || '', 240),
            task: 'decision',
            choices: clone(raw.choices || []),
            answer: ans,
          },
        };
      },
      score: function (item, expected, given) {
        var exp = String(expected || '').trim();
        var got = String(given || '').trim();
        if (got === exp) return { correct: true };
        if (got.indexOf('h:') === 0 && exp) {
          var f = function (s, seed) {
            var h = seed >>> 0;
            for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
            return ('00000000' + h.toString(16)).slice(-8);
          };
          return { correct: got === ('h:' + f(exp, 2166136261) + f('s2|' + exp, 3735928559)) };
        }
        return { correct: false };
      },
      render: wrapLifeRender(renderLifeKitchen, 'life_kitchen'),
    },
    life_laundry: {
      id: 'life_laundry',
      title: 'Laundry & Care Sorting',
      labels: {
        life_laundry_title: 'Laundry & Care Sorting',
        life_laundry_directions: 'Sort each garment into its matching load or select the right washer and dryer setting.',
        life_laundry_practice_wrong: 'Expected: {answer}.',
      },
      prepare: function (raw) {
        var task = raw.task === 'setting' ? 'setting' : 'sort';
        if (task === 'setting') {
          var ans = str(raw.targetId || raw.target, 60);
          if (!ans) return { missing: ['targetId'] };
          return {
            item: {
              id: str(raw.id, 40) || 'll-s1',
              word: str(raw.word || 'Care tag', 60),
              prompt: str(raw.prompt || 'Pick the matching washer and dryer setting.', 240),
              task: 'setting',
              garment: clone(raw.garment || {}),
              choices: clone(raw.choices || []),
              answer: ans,
            },
          };
        }
        var garments = Array.isArray(raw.garments) ? raw.garments : [];
        if (!garments.length) return { missing: ['garments'] };
        var normGarments = [];
        for (var gi = 0; gi < garments.length; gi++) {
          var g = garments[gi];
          if (!g || typeof g !== 'object') return { missing: ['garments'] };
          var gid = str(g.id, 30);
          var gBasket = str(g.basket, 30);
          if (!gid || !gBasket) return { missing: ['garments'] };
          normGarments.push({ id: gid, basket: gBasket, name: str(g.name, 60), color: str(g.color, 30), badges: clone(g.badges || []) });
        }
        var ansMap = normGarments.map(function (g) { return g.id + '=' + g.basket; }).join(';');
        var stripped = normGarments.map(function (g) {
          return { id: g.id, name: g.name, color: g.color, badges: g.badges };
        });
        return {
          item: {
            id: str(raw.id, 40) || 'll-1',
            word: str(raw.word || 'Laundry sort', 60),
            prompt: str(raw.prompt || 'Sort each garment into the right load.', 240),
            task: 'sort',
            baskets: clone(raw.baskets || []),
            garments: stripped,
            answer: ansMap,
          },
        };
      },
      score: function (item, expected, given) {
        var exp = String(expected || '').trim();
        var got = String(given || '').trim();
        if (got === exp) return { correct: true };
        if (got.indexOf('h:') === 0 && exp) {
          var f = function (s, seed) {
            var h = seed >>> 0;
            for (var hi = 0; hi < s.length; hi++) { h ^= s.charCodeAt(hi); h = Math.imul(h, 16777619) >>> 0; }
            return ('00000000' + h.toString(16)).slice(-8);
          };
          return { correct: got === ('h:' + f(exp, 2166136261) + f('s2|' + exp, 3735928559)) };
        }
        return { correct: false };
      },
      render: wrapLifeRender(renderLifeLaundry, 'life_laundry'),
    },
    life_signs: {
      id: 'life_signs',
      title: 'Community & Emergency Signs',
      labels: {
        life_signs_title: 'Community & Emergency Signs',
        life_signs_directions: 'Read each community or emergency sign and choose the matching action.',
        life_signs_practice_wrong: 'Expected choice: {answer}.',
      },
      prepare: function (raw) {
        var ans = str(raw.targetId || raw.target, 60);
        if (!ans) return { missing: ['targetId'] };
        return {
          item: {
            id: str(raw.id, 40) || 'lg-1',
            word: str(raw.word || raw.signTitle || 'Community sign', 60),
            tone: str(raw.tone || 'info', 20),
            symbol: str(raw.symbol || '', 8),
            signTitle: str(raw.signTitle || 'SIGN', 60),
            signSub: str(raw.signSub || '', 100),
            location: str(raw.location || '', 100),
            prompt: str(raw.prompt || 'What should you do when you see this sign?', 240),
            choices: clone(raw.choices || []),
            answer: ans,
          },
        };
      },
      score: function (item, expected, given) {
        return { correct: String(given || '').trim() === String(expected || '').trim() };
      },
      render: wrapLifeRender(renderLifeSigns, 'life_signs'),
    },
    life_calendar: {
      id: 'life_calendar',
      title: 'Calendar, Schedule & Appointments',
      labels: {
        life_calendar_title: 'Calendar, Schedule & Appointments',
        life_calendar_directions: 'Read the calendar events and times carefully, then choose the best answer.',
        life_calendar_practice_wrong: 'Expected choice: {answer}.',
      },
      prepare: function (raw) {
        var ans = str(raw.targetId || raw.target, 60);
        if (!ans) return { missing: ['targetId'] };
        var cleanEvents = (Array.isArray(raw.events) ? raw.events : []).map(function (ev) {
          return {
            day: str(ev && ev.day, 40),
            time: str(ev && ev.time, 40),
            title: str(ev && ev.title, 80),
            note: str(ev && ev.note, 80),
          };
        });
        return {
          item: {
            id: str(raw.id, 40) || 'lc-1',
            word: str(raw.word || raw.periodLabel || 'Calendar', 60),
            view: raw.view === 'month' ? 'month' : 'week',
            periodLabel: str(raw.periodLabel || 'Weekly Calendar', 60),
            serviceNote: str(raw.serviceNote || '', 80),
            scenario: str(raw.scenario || '', 240),
            events: cleanEvents,
            prompt: str(raw.prompt || 'Use the calendar to answer the question.', 240),
            choices: clone(raw.choices || []),
            answer: ans,
          },
        };
      },
      score: function (item, expected, given) {
        return { correct: String(given || '').trim() === String(expected || '').trim() };
      },
      render: wrapLifeRender(renderLifeCalendar, 'life_calendar'),
    },
  };

  // ---------------------------------------------------------------------------
  // 6 Curated Starter Sets (one per domain + Community Transition Mix)
  // ---------------------------------------------------------------------------
  var STARTER_SETS = [
    {
      id: 'ls_money_change',
      activity: 'life_money',
      gradeBand: 'Grades 6-12 / Transition',
      name: 'Making Change & Daily Budgeting',
      title: 'Making Change & Budgeting Practice',
      summary: 'Count exact bus fare, make change from $10 and $20, and build a grocery basket within a $12 budget.',
      suggestedGlossary: {
        Budget: { es: 'Presupuesto', ar: '\u0645\u064a\u0632\u0627\u0646\u064a\u0629' },
        Change: { es: 'Cambio', ar: '\u0627\u0644\u0628\u0627\u0642\u064a' },
        Total: { es: 'Total', ar: '\u0627\u0644\u0645\u062c\u0645\u0648\u0639' },
        Dollar: { es: 'D\u00f3lar', ar: '\u062f\u0648\u0644\u0627\u0631' },
        Quarter: { es: 'Moneda de 25 centavos', ar: '\u0631\u0628\u0639 \u062f\u0648\u0644\u0627\u0631' },
        Price: { es: 'Precio', ar: '\u0633\u0639\u0631' },
      },
      adaptiveHints: {
        money: 'Count bills from largest to smallest first, then count quarters (25c), dimes (10c), nickels (5c), and pennies (1c).',
      },
      adaptiveExamples: {
        money: 'Worked example: $5.00 paid - $3.20 cost = $1.80 change (one $1 bill, three quarters, one nickel).',
      },
      items: [
        {
          id: 'm1', skill: 'money', word: 'Exact fare $2.75', task: 'exact_pay',
          prompt: 'The city bus fare is $2.75. Place exact bills and coins on the tray.',
          costCents: 275, targetCents: 275, target: '$2.75',
          hint: 'Use two $1 bills ($2.00) plus three quarters (75 cents).',
          workedExample: 'Parallel example ($1.60 fare): Place one $1 bill ($1.00), then add 2 quarters ($1.50) and 1 dime ($1.60). Count bills largest to smallest, then coins.',
          explain: 'Two $1 bills plus three quarters equal $2.75 exact bus fare.',
        },
        {
          id: 'm2', skill: 'money', word: 'Change $10 - $6.35', task: 'make_change',
          prompt: 'A customer buys groceries for $6.35 and hands you $10.00. Place the exact change on the tray.',
          costCents: 635, paidCents: 1000, targetCents: 365, target: '$3.65',
          hint: 'Count up from $6.35: +$0.65 gets to $7.00, then +$3.00 gets to $10.00 ($3.65 total).',
          workedExample: 'Parallel example ($10.00 - $7.25): Count up 75c (3 quarters) to reach $8.00, then add $2.00 (two $1 bills) to reach $10.00 -> $2.75 change.',
          explain: '$10.00 minus $6.35 leaves $3.65 in change ($6.35 + $3.65 = $10.00).',
        },
        {
          id: 'm3', skill: 'money', word: 'Change $20 - $13.40', task: 'make_change',
          prompt: 'Lunch costs $13.40 and you pay with a $20.00 bill. Count the exact change due back.',
          costCents: 1340, paidCents: 2000, targetCents: 660, target: '$6.60',
          hint: 'From $13.40, add 60 cents to reach $14.00, then add $6.00 to reach $20.00.',
          workedExample: 'Parallel example ($20.00 - $14.70): Count up 30c (3 dimes) to reach $15.00, then add one $5 bill to reach $20.00 -> $5.30 change.',
          explain: '$20.00 minus $13.40 equals $6.60 in change ($13.40 + $6.60 = $20.00).',
        },
        {
          id: 'm4', skill: 'money', word: '$12 Grocery Budget', task: 'budget',
          prompt: 'You have a $12.00 grocery budget. Pick at least 3 items, including Bread and Milk, without going over $12.00.',
          budgetCents: 1200, minItems: 3, requiredIds: ['bread', 'milk'], target: '<=$12.00',
          storeItems: [
            { id: 'bread', name: 'Whole Wheat Bread', cents: 350, required: true },
            { id: 'milk', name: 'Half Gallon Milk', cents: 325, required: true },
            { id: 'bananas', name: 'Bunch of Bananas', cents: 200 },
            { id: 'pasta', name: 'Box of Pasta', cents: 175 },
            { id: 'steak', name: 'Prepared Meal Tray', cents: 750 },
          ],
          hint: 'Bread ($3.50) + Milk ($3.25) = $6.75, leaving $5.25 for at least one more item.',
          workedExample: 'Step 1: Add required items first ($3.00 + $2.50 = $5.50). Step 2: Subtract from a $10.00 budget ($4.50 left). Step 3: Pick extra items costing $4.50 or less.',
          explain: 'Checking the running subtotal keeps required groceries (Bread and Milk) and extra items within the $12.00 budget.',
        },
      ],
      stretchItems: [
        {
          id: 'm-st1', word: 'Change $20 - $11.83', task: 'make_change',
          prompt: 'Stretch Challenge: Total is $11.83 and the customer pays $20.00. Count the exact change.',
          costCents: 1183, paidCents: 2000, targetCents: 817, target: '$8.17',
          workedExample: 'Parallel example ($20.00 - $12.68): Add 2c to $12.70, add 30c to $13.00 (32c), then add $7.00 ($5 + two $1s) -> $7.32 change.',
        },
      ],
    },
    {
      id: 'ls_transit_routes',
      activity: 'life_transit',
      gradeBand: 'Grades 6-12 / Transition',
      name: 'Bus & Train Schedules',
      title: 'Transit & Schedule Reading',
      summary: 'Read weekday and transfer timetables to choose departures that meet real arrival deadlines.',
      suggestedGlossary: {
        Schedule: { es: 'Horario', ar: '\u062c\u062f\u0648\u0644 \u0632\u0645\u0646\u064a' },
        Route: { es: 'Ruta', ar: '\u0645\u0633\u0627\u0631' },
        Departure: { es: 'Salida', ar: '\u0645\u063a\u0627\u062f\u0631\u0629' },
        Arrival: { es: 'Llegada', ar: '\u0648\u0635\u0648\u0644' },
        Transfer: { es: 'Transbordo', ar: '\u062a\u062d\u0648\u064a\u0644' },
        Stop: { es: 'Parada', ar: '\u0645\u062d\u0637\u0629' },
      },
      adaptiveHints: {
        transit: 'Find your destination stop column first, check which arrival time is BEFORE your deadline, then trace left to your boarding stop.',
      },
      adaptiveExamples: {
        transit: 'Worked example: Need to arrive by 3:30 PM -> a bus that arrives at 3:20 PM is on time; one that arrives at 3:40 PM is too late.',
      },
      items: [
        {
          id: 'tr1', skill: 'transit', word: 'Route 14 Morning',
          route: 'Route 14 \u00b7 Library Line', serviceNote: 'Weekday Morning',
          prompt: 'Your shift at City Library starts at 9:15 AM. Which bus should you board at Oak Station to arrive closest to 9:15 AM without being late?',
          stops: ['Oak Station', 'Central Hub', 'City Library'],
          runs: [
            { label: 'Bus A', times: ['8:10 AM', '8:25 AM', '8:40 AM'] },
            { label: 'Bus B', times: ['8:35 AM', '8:50 AM', '9:05 AM'] },
            { label: 'Bus C', times: ['9:05 AM', '9:20 AM', '9:35 AM'] },
          ],
          choices: [
            { id: 'a', label: 'Bus A (leaves Oak Station at 8:10 AM)' },
            { id: 'b', label: 'Bus B (leaves Oak Station at 8:35 AM)' },
            { id: 'c', label: 'Bus C (leaves Oak Station at 9:05 AM)' },
          ],
          targetId: 'b', target: 'b',
          hint: 'Compare the City Library column to 9:15 AM. Bus B arrives 10 minutes early without waiting 35 minutes.',
          workedExample: 'Parallel example (shift at 10:00 AM): Check the destination column first. 9:50 AM is before 10:00 AM (on time), while 10:10 AM is late. Trace left to find the boarding time.',
          explain: 'Bus B leaves Oak Station at 8:35 AM and reaches City Library at 9:05 AM, 10 minutes before your 9:15 AM shift.',
        },
        {
          id: 'tr2', skill: 'transit', word: 'Central Hub Transfer',
          route: 'Route 8 \u00b7 Clinic Connector', serviceNote: 'Afternoon Transfers',
          prompt: 'Your first bus reaches Central Hub at 2:20 PM. You need at least 10 minutes to walk to Platform 3. Which Route 8 bus should you take?',
          stops: ['Central Hub', 'River Mall', 'Health Clinic'],
          runs: [
            { label: 'Bus 1', times: ['2:25 PM', '2:40 PM', '2:52 PM'] },
            { label: 'Bus 2', times: ['2:35 PM', '2:50 PM', '3:02 PM'] },
            { label: 'Bus 3', times: ['3:05 PM', '3:20 PM', '3:32 PM'] },
          ],
          choices: [
            { id: 'b1', label: 'Bus 1 at 2:25 PM' },
            { id: 'b2', label: 'Bus 2 at 2:35 PM' },
            { id: 'b3', label: 'Bus 3 at 3:05 PM' },
          ],
          targetId: 'b2', target: 'b2',
          hint: '2:20 PM + 10 minutes = 2:30 PM. Look for the first departure at or after 2:30 PM.',
          workedExample: 'Parallel example (arrive 1:10 PM + 15 min transfer): Ready at 1:25 PM. Skip a 1:20 PM bus (too soon) and pick the first departure at or after 1:25 PM.',
          explain: 'Bus 2 departs at 2:35 PM, giving you 15 minutes to reach Platform 3 without an extra wait.',
        },
        {
          id: 'tr3', skill: 'transit', word: 'Last Evening Train',
          route: 'Blue Line Rail', serviceNote: 'Evening Service',
          prompt: 'Your class at Metro Center ends at 7:45 PM and takes 10 minutes to walk to the station. Which train can you catch?',
          stops: ['Metro Center', 'Park Ave', 'West End'],
          runs: [
            { label: 'Train 101', times: ['7:40 PM', '7:52 PM', '8:05 PM'] },
            { label: 'Train 102', times: ['8:05 PM', '8:17 PM', '8:30 PM'] },
            { label: 'Train 103', times: ['8:45 PM', '8:57 PM', '9:10 PM'] },
          ],
          choices: [
            { id: 't101', label: 'Train 101 at 7:40 PM' },
            { id: 't102', label: 'Train 102 at 8:05 PM' },
            { id: 't103', label: 'Train 103 at 8:45 PM' },
          ],
          targetId: 't102', target: 't102',
          hint: '7:45 PM + 10 minutes walking means you reach the platform at 7:55 PM.',
          workedExample: 'Parallel example (class ends 6:30 PM + 15 min walk): Reach platform at 6:45 PM. Rule out earlier trains, then choose the earliest train at or after 6:45 PM.',
          explain: 'You reach Metro Center at 7:55 PM, so Train 102 at 8:05 PM is the next train you can board.',
        },
        {
          id: 'tr4', skill: 'transit', word: 'Travel Duration',
          route: 'Route 22 \u00b7 Market Loop', serviceNote: 'Saturday Service',
          prompt: 'You board the 10:15 AM bus at North Gate. How long does the ride take to reach Farmers Market?',
          stops: ['North Gate', 'High Street', 'Farmers Market'],
          runs: [
            { label: 'Run 1', times: ['10:15 AM', '10:28 AM', '10:40 AM'] },
            { label: 'Run 2', times: ['11:15 AM', '11:28 AM', '11:40 AM'] },
          ],
          choices: [
            { id: '13', label: '13 minutes' },
            { id: '25', label: '25 minutes' },
            { id: '40', label: '40 minutes' },
          ],
          targetId: '25', target: '25',
          hint: 'Subtract the North Gate time (10:15) from the Farmers Market time (10:40).',
          workedExample: 'Parallel example (board 9:20 AM, arrive 9:55 AM): Stay on the same row and subtract minutes: 55 - 20 = 35 minutes.',
          explain: 'From 10:15 AM to 10:40 AM is 25 minutes.',
        },
      ],
      stretchItems: [
        {
          id: 'tr-st1', word: 'Two-Leg Return Trip',
          route: 'Route 14 \u00b7 Return Service', serviceNote: 'Weekday Evening',
          prompt: 'Stretch Challenge: You leave City Library at 5:10 PM. Which bus gets you to Oak Station before 6:00 PM?',
          stops: ['City Library', 'Central Hub', 'Oak Station'],
          runs: [
            { label: 'Bus X', times: ['5:05 PM', '5:20 PM', '5:35 PM'] },
            { label: 'Bus Y', times: ['5:25 PM', '5:40 PM', '5:55 PM'] },
            { label: 'Bus Z', times: ['5:45 PM', '6:00 PM', '6:15 PM'] },
          ],
          choices: [
            { id: 'x', label: 'Bus X (leaves at 5:05 PM)' },
            { id: 'y', label: 'Bus Y (leaves at 5:25 PM)' },
            { id: 'z', label: 'Bus Z (leaves at 5:45 PM)' },
          ],
          targetId: 'y', target: 'y',
          workedExample: 'Check two rules on each row: (1) Departure must be AFTER your leave time, and (2) Final-stop arrival must be BEFORE your deadline.',
        },
      ],
    },
    {
      id: 'ls_kitchen_safety',
      activity: 'life_kitchen',
      gradeBand: 'Grades 6-12 / Transition',
      name: 'Kitchen & Home Safety',
      title: 'Kitchen & Home Safety',
      summary: 'Make smart microwave, stove, and food-storage choices and order real-world kitchen safety procedures.',
      suggestedGlossary: {
        Stove: { es: 'Estufa', ar: '\u0645\u0648\u0642\u062f' },
        Microwave: { es: 'Microondas', ar: '\u0645\u064a\u0643\u0631\u0648\u0648\u064a\u0641' },
        Refrigerator: { es: 'Refrigerador', ar: '\u062b\u0644\u0627\u062c\u0629' },
        Safety: { es: 'Seguridad', ar: '\u0633\u0644\u0627\u0645\u0629' },
        Wash: { es: 'Lavar', ar: '\u063a\u0633\u0644' },
        Burn: { es: 'Quemadura', ar: '\u062d\u0631\u0642' },
      },
      adaptiveHints: {
        kitchen: 'Prevent burns, electrical sparks, and raw-food cross-contamination by checking containers, heat controls, and washing hands first.',
      },
      adaptiveExamples: {
        kitchen: 'Worked example: Never use metal/foil in a microwave and never pour water on a grease flare-up.',
      },
      items: [
        {
          id: 'k1', skill: 'kitchen', word: 'Microwave Container', task: 'decision', area: 'Microwave',
          prompt: 'You want to reheat leftover pasta that is wrapped in aluminum foil. What should you do?',
          scenario: 'The pasta is sitting on the counter in a foil-wrapped takeout tray.',
          choices: [
            { id: 'foil', label: 'Leave the pasta in the foil tray and put it straight into the microwave for 2 minutes.' },
            { id: 'transfer', label: 'Move the pasta onto a microwave-ready ceramic or glass plate before heating.' },
            { id: 'metal', label: 'Put the pasta into a metal mixing bowl and microwave on low.' },
          ],
          targetId: 'transfer', target: 'transfer',
          hint: 'Metal and aluminum foil can spark and cause a fire inside a microwave.',
          workedExample: 'Parallel example (soup in a tin can): Step 1: Spot the hazard (metal can). Step 2: Pour food into a microwave-safe glass or ceramic bowl before heating.',
          explain: 'Moving food to a microwave-ready glass or ceramic dish prevents sparks and fire.',
        },
        {
          id: 'k2', skill: 'kitchen', word: 'Raw Chicken Prep Order', task: 'sequence', area: 'Food Prep',
          prompt: 'Put these 4 food-handling steps in the right order when cooking chicken and salad.',
          scenario: 'You have raw chicken breasts, fresh lettuce, one knife, and a cutting board.',
          steps: [
            { id: 'wash_hands', text: 'Wash your hands with soap and warm water for 20 seconds.' },
            { id: 'cut_salad', text: 'Chop the fresh lettuce on a clean cutting board and set it aside.' },
            { id: 'prep_chicken', text: 'Prepare the raw chicken, then cook it thoroughly.' },
            { id: 'sanitize', text: 'Wash the board, knife, counter, and your hands with hot soapy water.' },
          ],
          hint: 'Prepare ready-to-eat produce BEFORE raw meat so raw juices never touch the salad.',
          workedExample: 'Rule of thumb (Clean -> Ready-to-eat -> Raw meat -> Wash up): Start with clean hands, prep fresh produce first, handle raw meat next, and wash tools last.',
          explain: 'Washing hands first, prepping salad before raw chicken, and washing tools afterward prevents cross-contamination.',
        },
        {
          id: 'k3', skill: 'kitchen', word: 'Stove Pan Flare-Up', task: 'decision', area: 'Stovetop',
          prompt: 'Oil in a frying pan on the stove suddenly catches a small flame. What is the right action?',
          scenario: 'A metal lid is sitting right beside the stove and the burner knob is reachable.',
          choices: [
            { id: 'water', label: 'Pour a cup of cold tap water directly onto the burning oil to put out the flame.' },
            { id: 'lid', label: 'Turn off the burner and slide the metal lid over the pan to cut off air.' },
            { id: 'carry', label: 'Pick up the flaming pan and carry it across the kitchen to the sink right away.' },
          ],
          targetId: 'lid', target: 'lid',
          hint: 'Water makes hot grease splatter and spread flames. Cutting off heat and oxygen smothers the flame.',
          workedExample: 'Fire triangle check: Never add water to hot oil and never carry a burning pan. Remove heat (burner OFF) and remove air (cover with a metal lid).',
          explain: 'Turning off the burner and sliding a metal lid over the pan cuts off heat and oxygen without splattering oil.',
        },
        {
          id: 'k4', skill: 'kitchen', word: 'Refrigerator Food Storage', task: 'sequence', area: 'Food Storage',
          prompt: 'Put these 4 leftover storage steps in the right order after dinner.',
          scenario: 'You just finished eating a pot of warm soup and want to store leftovers.',
          steps: [
            { id: 'cool', text: 'Divide hot soup into shallow clean containers so it cools quickly.' },
            { id: 'label', text: 'Put lids on and write the date on the container.' },
            { id: 'chill', text: 'Place the containers in the refrigerator within 2 hours of cooking.' },
            { id: 'reheat', text: 'When ready to eat within 3-4 days, reheat thoroughly until steaming.' },
          ],
          hint: 'Food should be cooled in shallow containers, dated, and refrigerated within 2 hours.',
          workedExample: 'Leftover timeline: Portion into shallow dishes -> Seal and date -> Chill within 2 hours -> Reheat steaming hot later when eating.',
          explain: 'Dividing into shallow containers, dating, and chilling within 2 hours keeps leftovers fresh.',
        },
      ],
      stretchItems: [
        {
          id: 'k-st1', word: 'Cleaning Supplies Storage', task: 'decision', area: 'Home Storage',
          prompt: 'Stretch Challenge: You buy a bottle of bleach and a bottle of glass cleaner with ammonia. How should you use and store them?',
          choices: [
            { id: 'mix', label: 'Mix them in one spray bottle so cleaning goes faster.' },
            { id: 'separate', label: 'Keep them in original labeled bottles away from food, and never mix them.' },
            { id: 'cup', label: 'Pour them into unmarked drinking cups for easy pouring.' },
          ],
          targetId: 'separate', target: 'separate',
          workedExample: 'Chemical safety rule: (1) Keep cleaners in original labeled containers, (2) Store apart from food/drinks, and (3) Never mix two cleaners together.',
          explain: 'Mixing bleach and ammonia releases dangerous toxic gas. Keep chemicals in labeled original bottles.',
        },
      ],
    },
    {
      id: 'ls_laundry_care',
      activity: 'life_laundry',
      gradeBand: 'Grades 6-12 / Transition',
      name: 'Laundry Sorting & Care Tags',
      title: 'Laundry & Care Sorting',
      summary: 'Sort garments into lights, darks, and delicates and pick matching washer and dryer settings from care tags.',
      suggestedGlossary: {
        Lights: { es: 'Ropa clara', ar: '\u0645\u0644\u0627\u0628\u0633 \u0641\u0627\u062a\u062d\u0629' },
        Darks: { es: 'Ropa oscura', ar: '\u0645\u0644\u0627\u0628\u0633 \u062f\u0627\u0643\u0646\u0629' },
        Delicates: { es: 'Ropa delicada', ar: '\u0645\u0644\u0627\u0628\u0633 \u062d\u0633\u0627\u0633\u0629' },
        Detergent: { es: 'Detergente', ar: '\u0645\u0646\u0638\u0641' },
        Cold: { es: 'Fr\u00edo', ar: '\u0628\u0627\u0631\u062f' },
        Dryer: { es: 'Secadora', ar: '\u0645\u062c\u0641\u0641' },
      },
      adaptiveHints: {
        laundry: 'Keep dark dyes separate from whites, and put delicate or cold/air-dry items on gentle cold cycles.',
      },
      adaptiveExamples: {
        laundry: 'Worked example: Navy sweatpants -> Darks & Colors; pale yellow pillowcase -> Whites & Lights; lace scarf -> Delicates (Cold).',
      },
      items: [
        {
          id: 'l1', skill: 'laundry', word: 'Sort Everyday Load', task: 'sort',
          prompt: 'Sort each garment into the right laundry load using its color and care tags.',
          baskets: [
            { id: 'lights', label: 'Whites & Lights' },
            { id: 'darks', label: 'Darks & Colors' },
            { id: 'delicates', label: 'Delicates (Cold)' },
          ],
          garments: [
            { id: 'g1', name: 'White Cotton T-Shirt', color: 'White', badges: ['Warm Wash', 'Tumble Dry'], basket: 'lights' },
            { id: 'g2', name: 'New Dark Blue Jeans', color: 'Dark Blue', badges: ['Cold Wash', 'Wash Inside Out'], basket: 'darks' },
            { id: 'g3', name: 'Knit Wool Cardigan', color: 'Cream', badges: ['Gentle Cycle', 'Lay Flat to Dry', 'No Bleach'], basket: 'delicates' },
          ],
          hint: 'Watch the knit cardigan care tags: even though it is light-colored, Gentle Cycle + Lay Flat to Dry means Delicates.',
          workedExample: 'Sorting rule: Check care tags FIRST (Gentle / Hand Wash / Lay Flat -> Delicates). Next sort by color: bright/dark dyes -> Darks & Colors; plain whites -> Whites & Lights.',
          explain: 'White cotton goes with Whites & Lights, dark jeans go with Darks, and the wool cardigan belongs in Delicates (Cold).',
        },
        {
          id: 'l2', skill: 'laundry', word: 'Wool Sweater Care Tag', task: 'setting',
          prompt: 'Read the care label badges on this sweater and choose the matching washer and dryer setting.',
          garment: { name: 'Soft Wool Sweater', color: 'Navy', badges: ['Cold 30\u00b0C', 'Gentle Cycle', 'No Bleach', 'Lay Flat / Air Dry'] },
          choices: [
            { id: 'hot', label: 'Hot wash with bleach, then tumble dry in a high-heat dryer' },
            { id: 'cold_air', label: 'Cold gentle cycle (no bleach), then lay flat to air dry' },
            { id: 'warm_dry', label: 'Warm regular cycle, then regular tumble dry' },
          ],
          targetId: 'cold_air', target: 'cold_air',
          hint: 'Hot water and high heat shrink wool sweaters.',
          workedExample: 'Match every badge on the tag one by one: Temperature (Cold) + Cycle (Gentle) + Bleach (No) + Drying (Air Dry / Lay Flat). Eliminate any choice that breaks a badge.',
          explain: 'Cold gentle wash without bleach plus air drying flat prevents shrinking and damage.',
        },
        {
          id: 'l3', skill: 'laundry', word: 'Sort Gym & Work Clothes', task: 'sort',
          prompt: 'Sort these 3 items into Whites & Lights, Darks & Colors, or Delicates (Cold).',
          baskets: [
            { id: 'lights', label: 'Whites & Lights' },
            { id: 'darks', label: 'Darks & Colors' },
            { id: 'delicates', label: 'Delicates (Cold)' },
          ],
          garments: [
            { id: 'g4', name: 'Red Athletic Hoodie', color: 'Bright Red', badges: ['Cold Wash', 'Tumble Dry Low'], basket: 'darks' },
            { id: 'g5', name: 'White Crew Socks', color: 'White', badges: ['Warm Wash', 'Tumble Dry'], basket: 'lights' },
            { id: 'g6', name: 'Silk Dress Shirt', color: 'Pale Gray', badges: ['Hand Wash', 'Hang to Dry'], basket: 'delicates' },
          ],
          hint: 'Bright red dyes can bleed onto white socks, so keep red with Darks & Colors.',
          workedExample: 'Parallel example: Lace blouse (Hand Wash) -> Delicates; dark purple jersey (dye can bleed) -> Darks & Colors; white undershirts -> Whites & Lights.',
          explain: 'Red hoodie stays with Darks & Colors so dye does not bleed; white socks go in Whites & Lights; silk goes in Delicates.',
        },
        {
          id: 'l4', skill: 'laundry', word: 'Towels & Sheets Tag', task: 'setting',
          prompt: 'Read the care label on these white cotton bath towels and choose the matching setting.',
          garment: { name: 'White Cotton Bath Towels', color: 'White', badges: ['Warm 40\u00b0C', 'Normal Cycle', 'Tumble Dry Medium'] },
          choices: [
            { id: 'warm_med', label: 'Warm normal wash, tumble dry medium (clean lint trap first)' },
            { id: 'dry_clean', label: 'Dry clean only, and never place these towels in water at home' },
            { id: 'cold_no_dry', label: 'Cold delicate rinse only, then leave them wet in the hamper overnight' },
          ],
          targetId: 'warm_med', target: 'warm_med',
          hint: 'Cotton towels wash well in warm water and dry on medium heat with a clean lint trap.',
          workedExample: 'Parallel example (Warm 40C, Normal, Tumble Dry Low): Look for the exact water temperature, cycle strength, and dryer heat listed on the badges.',
          explain: 'Warm normal wash and medium tumble dry (with a clean lint trap) cleans and dries cotton towels properly.',
        },
      ],
      stretchItems: [
        {
          id: 'l-st1', word: 'Dryer Lint Trap Habit', task: 'setting',
          prompt: 'Stretch Challenge: Before starting the dryer on any load, what is the first habit to check?',
          garment: { name: 'Everyday Cotton Load', color: 'Assorted', badges: ['Tumble Dry Low', 'Clean Lint Screen'] },
          choices: [
            { id: 'lint', label: 'Pull out and clear the dryer lint filter before pressing Start.' },
            { id: 'overstuff', label: 'Pack wet clothes tightly to the top so the drum barely turns.' },
            { id: 'skip', label: 'Only empty the lint filter once a year.' },
          ],
          targetId: 'lint', target: 'lint',
          workedExample: 'Dryer safety routine: Built-up lint blocks airflow and can overheat. Check and clear the lint screen before every single load.',
        },
      ],
    },
    {
      id: 'ls_community_signs',
      activity: 'life_signs',
      gradeBand: 'Grades 6-12 / Transition',
      name: 'Community & Emergency Signs',
      title: 'Community & Emergency Signs',
      summary: 'Recognize Exit, Danger/Poison, Crosswalk, First Aid, and Emergency 911 vs. Non-Emergency signs and actions.',
      suggestedGlossary: {
        Exit: { es: 'Salida', ar: '\u0645\u062e\u0631\u062c' },
        Danger: { es: 'Peligro', ar: '\u062e\u0637\u0631' },
        Caution: { es: 'Precauci\u00f3n', ar: '\u062d\u0630\u0631' },
        Emergency: { es: 'Emergencia', ar: '\u0637\u0648\u0627\u0631\u0626' },
        Crosswalk: { es: 'Cruce peatonal', ar: '\u0645\u0645\u0631 \u0645\u0634\u0627\u0629' },
        Poison: { es: 'Veneno', ar: '\u0633\u0645' },
      },
      adaptiveHints: {
        signs: 'Red signals danger or emergency, yellow warns of caution hazards, green marks exits/first aid, and blue marks accessible services.',
      },
      adaptiveExamples: {
        signs: 'Worked example: Red DANGER POISON label -> never taste or open; wash hands and get adult/poison help if exposed.',
      },
      items: [
        {
          id: 'sg1', skill: 'signs', word: 'EXIT Sign', tone: 'exit', symbol: '\u2192',
          signTitle: 'EXIT', signSub: 'Keep Clear At All Times',
          location: 'Above a hallway door inside a community center',
          prompt: 'The fire alarm rings while you are in the hallway. What does this sign tell you?',
          choices: [
            { id: 'leave', label: 'Walk calmly through this door to leave the building.' },
            { id: 'store', label: 'Stack boxes in front of the door until later.' },
            { id: 'wait', label: 'Stay inside the hallway and wait for the elevator.' },
          ],
          targetId: 'leave', target: 'leave',
          hint: 'Green or illuminated EXIT signs mark the fastest path outside during an evacuation.',
          workedExample: 'Sign color check: Green or lit EXIT signs point to a safe way out. During an alarm, use stairs/exits (not elevators) and keep doors clear.',
          explain: 'Follow EXIT signs calmly to leave the building and never block exit doors.',
        },
        {
          id: 'sg2', skill: 'signs', word: 'DANGER POISON', tone: 'danger', symbol: '\u26a0',
          signTitle: 'DANGER: POISON', signSub: 'Harmful or Fatal if Swallowed',
          location: 'Printed on a chemical bottle in a utility closet',
          prompt: 'You see this label on a bottle with an unfamiliar blue liquid. What should you do?',
          choices: [
            { id: 'sniff', label: 'Open the cap and smell it closely to guess what it is.' },
            { id: 'leave_closed', label: 'Keep the cap closed, never taste it, and ask a supervisor before handling.' },
            { id: 'drink', label: 'Pour a small sip into a cup and taste it to check whether it is a sports drink.' },
          ],
          targetId: 'leave_closed', target: 'leave_closed',
          hint: 'A red DANGER: POISON sign means the liquid can cause serious harm if swallowed or inhaled.',
          workedExample: 'Red DANGER check: Red warning labels mean serious immediate harm. Never open, sniff, or taste unknown chemicals; leave sealed and ask an adult/supervisor.',
          explain: 'Leave poison containers sealed and ask a supervisor or adult before moving or using them.',
        },
        {
          id: 'sg3', skill: 'signs', word: 'CAUTION WET FLOOR', tone: 'caution', symbol: '\u26a0',
          signTitle: 'CAUTION', signSub: 'WET FLOOR',
          location: 'Standing near the entrance of a grocery store',
          prompt: 'You are pushing a cart toward the store doors and see this yellow sign. What is the smart choice?',
          choices: [
            { id: 'run', label: 'Hurry faster across the wet tiles so you get past quickly.' },
            { id: 'slow', label: 'Slow down, take short careful steps, or walk around the dry edge.' },
            { id: 'move_sign', label: 'Move the sign out of your way and leave it in the corner.' },
          ],
          targetId: 'slow', target: 'slow',
          hint: 'Yellow CAUTION signs warn you to slow down and watch for slip hazards.',
          workedExample: 'Yellow CAUTION check: Yellow signs alert you to a nearby hazard (like wet floors or low steps). Slow down, use the dry path, and leave the sign visible for others.',
          explain: 'Slowing down or using the dry path prevents slips and falls while leaving the sign in place for others.',
        },
        {
          id: 'sg4', skill: 'signs', word: '911 Emergency vs Non-Emergency', tone: 'emergency', symbol: '\u260e',
          signTitle: 'CALL 911', signSub: 'Emergencies Only \u00b7 Fire, Medical, Immediate Danger',
          location: 'Posted beside a community office phone',
          prompt: 'Which situation below is a true 911 emergency?',
          choices: [
            { id: 'bus_late', label: 'The afternoon bus is running 10 minutes behind schedule.' },
            { id: 'collapse', label: 'Someone collapses, is not responding, or there is smoke and fire.' },
            { id: 'hours', label: 'You want to check what time the public library closes tonight.' },
          ],
          targetId: 'collapse', target: 'collapse',
          hint: 'Call 911 right away for life-threatening medical needs, fires, or immediate danger.',
          workedExample: '911 test: Ask "Is someone in immediate medical danger, injured, or facing a fire/crime right now?" Yes -> Call 911. Everyday questions or delays -> Non-emergency.',
          explain: 'Unresponsive collapse or fire requires 911 immediately; transit delays or library hours are non-emergencies.',
        },
      ],
      stretchItems: [
        {
          id: 'sg-st1', word: 'Accessible Entrance', tone: 'info', symbol: '\u267f',
          signTitle: 'ACCESSIBLE ENTRANCE', signSub: 'Ramp & Automatic Door \u2192',
          location: 'Outside the front steps of a public building',
          prompt: 'Stretch Challenge: A friend using a wheelchair arrives with you at the steps. What does this blue sign show?',
          choices: [
            { id: 'ramp', label: 'Follow the arrow to the step-free ramp and automatic door.' },
            { id: 'closed', label: 'The building is closed to all visitors today.' },
            { id: 'staff', label: 'Only delivery trucks may enter from that side.' },
          ],
          targetId: 'ramp', target: 'ramp',
          workedExample: 'Blue service sign check: Blue signs with the wheelchair symbol and an arrow guide visitors to step-free ramps, elevators, or automatic doors.',
        },
      ],
    },
    {
      id: 'ls_calendar_planning',
      activity: 'life_calendar',
      gradeBand: 'Grades 6-12 / Transition',
      name: 'Calendar, Schedule & Appointments',
      title: 'Calendar & Appointment Planning',
      summary: 'Read weekly and monthly calendars, spot double-bookings and open slots, compute leave-by times, and track bill, medication, and library due dates.',
      suggestedGlossary: {
        Calendar: { es: 'Calendario', ar: '\u062a\u0642\u0648\u064a\u0645' },
        Appointment: { es: 'Cita', ar: '\u0645\u0648\u0639\u062f' },
        Deadline: { es: 'Fecha l\u00edmite', ar: '\u0645\u0648\u0639\u062f \u0646\u0647\u0627\u0626\u064a' },
        Reminder: { es: 'Recordatorio', ar: '\u062a\u0630\u0643\u064a\u0631' },
        Travel: { es: 'Viaje', ar: '\u062a\u0646\u0642\u0644' },
        Conflict: { es: 'Conflicto de horario', ar: '\u062a\u0639\u0627\u0631\u0636' },
      },
      adaptiveHints: {
        calendar: 'Scan each day and start/end time carefully. For leave-by times, subtract both travel time and your prep buffer from the appointment start time.',
      },
      adaptiveExamples: {
        calendar: 'Worked example: 10:00 AM job interview - 20 min bus - 10 min prep = leave home by 9:30 AM.',
      },
      items: [
        {
          id: 'cal1', skill: 'calendar', word: 'Appointment Time',
          view: 'week', periodLabel: 'Week of Oct 12', serviceNote: 'Weekly Appointment Schedule',
          events: [
            { day: 'Mon Oct 12', time: '9:30 AM - 10:15 AM', title: 'Job Coach Check-In', note: 'Room 204' },
            { day: 'Tue Oct 13', time: '1:00 PM - 2:00 PM', title: 'Dental Cleaning', note: 'Maple Dental' },
            { day: 'Thu Oct 15', time: '3:30 PM - 4:30 PM', title: 'Volunteer Orientation', note: 'Food Bank' },
            { day: 'Fri Oct 16', time: '10:00 AM - 11:00 AM', title: 'Bank Account Setup', note: 'Main Branch' },
          ],
          prompt: 'When is your Dental Cleaning appointment on this weekly schedule?',
          choices: [
            { id: 'mon', label: 'Monday, Oct 12 from 9:30 AM to 10:15 AM' },
            { id: 'tue', label: 'Tuesday, Oct 13 from 1:00 PM to 2:00 PM' },
            { id: 'thu', label: 'Thursday, Oct 15 from 3:30 PM to 4:30 PM' },
          ],
          targetId: 'tue', target: 'tue',
          hint: 'Tap the Dental Cleaning row to highlight its day and time on the calendar.',
          workedExample: 'Step 1: Scan the event titles until you find the exact appointment name. Step 2: Read across that same row for both the Day/Date and the Start-End time.',
          explain: 'Dental Cleaning is scheduled on Tuesday, Oct 13 from 1:00 PM to 2:00 PM at Maple Dental.',
        },
        {
          id: 'cal2', skill: 'calendar', word: 'Double-Booking & Open Slot',
          view: 'week', periodLabel: 'Week of Oct 19', serviceNote: 'Double-Booking & Open Slot Check',
          scenario: 'You need to book a 1-hour haircut on Wednesday without overlapping another event.',
          events: [
            { day: 'Wed Oct 21', time: '9:00 AM - 10:30 AM', title: 'Work Shift', note: 'Green Grocer' },
            { day: 'Wed Oct 21', time: '10:00 AM - 11:00 AM', title: 'Physical Therapy', note: 'Riverside Clinic' },
            { day: 'Wed Oct 21', time: '1:00 PM - 2:00 PM', title: 'Lunch with Mentor', note: 'Cafe 5th' },
            { day: 'Wed Oct 21', time: '4:00 PM - 5:00 PM', title: 'Evening Class', note: 'Adult Ed' },
          ],
          prompt: 'Which Wednesday time slot is completely open for a 1-hour haircut, and which events are double-booked?',
          choices: [
            { id: 'slot_230', label: '2:30 PM - 3:30 PM is open; Work Shift and Physical Therapy overlap at 10:00 AM' },
            { id: 'slot_10', label: '10:00 AM - 11:00 AM is open; Lunch with Mentor and Evening Class overlap at 1:00 PM' },
            { id: 'slot_4', label: '4:00 PM - 5:00 PM is open; no events overlap with each other on Wednesday' },
          ],
          targetId: 'slot_230', target: 'slot_230',
          hint: 'Compare end times and start times: Work Shift ends at 10:30 AM while Physical Therapy starts at 10:00 AM. Look for a 1-hour gap after 2:00 PM.',
          workedExample: 'Conflict rule: If Event B starts BEFORE Event A ends (e.g., 9:00-10:00 and 9:30-10:30), they are double-booked. For an open slot, find a gap longer than the new event.',
          explain: 'Work Shift (9:00-10:30 AM) overlaps Physical Therapy (10:00-11:00 AM), and 2:30 PM - 3:30 PM is open between Lunch and Evening Class.',
        },
        {
          id: 'cal3', skill: 'calendar', word: 'Leave-By Time',
          view: 'week', periodLabel: 'Thursday, Oct 22', serviceNote: 'Leave-By Time Calculation',
          scenario: 'Bus ride takes 25 minutes and you need a 15-minute check-in and prep buffer.',
          events: [
            { day: 'Thu Oct 22', time: '11:30 AM - 12:15 PM', title: 'Lunch at Home', note: 'Kitchen' },
            { day: 'Thu Oct 22', time: '2:00 PM - 2:45 PM', title: 'Clinic Checkup', note: '25 min bus + 15 min prep' },
            { day: 'Thu Oct 22', time: '5:00 PM - 6:00 PM', title: 'Grocery Pickup', note: 'Corner Market' },
          ],
          prompt: 'Your Clinic Checkup starts at 2:00 PM. With a 25-minute bus ride and a 15-minute prep buffer, what is the latest time you should leave home?',
          choices: [
            { id: 't120', label: '1:20 PM' },
            { id: 't135', label: '1:35 PM' },
            { id: 't145', label: '1:45 PM' },
          ],
          targetId: 't120', target: 't120',
          hint: 'Add travel time (25 min) + prep buffer (15 min) = 40 minutes. Subtract 40 minutes from 2:00 PM.',
          workedExample: 'Parallel example (3:00 PM meeting, 20 min bus + 10 min buffer): Total lead time = 30 min. Count backward 30 min from 3:00 PM -> leave by 2:30 PM.',
          explain: '25 minutes travel + 15 minutes prep buffer = 40 minutes total. 2:00 PM minus 40 minutes is 1:20 PM.',
        },
        {
          id: 'cal4', skill: 'calendar', word: 'Due Date Tracking',
          view: 'month', periodLabel: 'November Due Dates', serviceNote: 'Monthly Bills, Medication & Library Dates',
          scenario: 'Today is Tuesday, November 10. You need to act on whichever deadline comes up first.',
          events: [
            { day: 'Thu Nov 12', time: 'By 5:00 PM', title: 'Library Books Due', note: 'Return or renew' },
            { day: 'Sun Nov 15', time: 'By 8:00 PM', title: 'Electric Bill Due', note: 'Auto-pay check' },
            { day: 'Wed Nov 18', time: 'By 6:00 PM', title: 'Medication Refill Pickup', note: 'Oak Pharmacy' },
            { day: 'Fri Nov 27', time: 'All Day', title: 'Rent Payment Due', note: 'Property Office' },
          ],
          prompt: 'Today is Tuesday, November 10. Which due date arrives first?',
          choices: [
            { id: 'lib', label: 'Library Books Due' },
            { id: 'med', label: 'Medication Refill Pickup' },
            { id: 'bill', label: 'Electric Bill Due' },
          ],
          targetId: 'lib', target: 'lib',
          hint: 'Count forward from Nov 10: Nov 12 is 2 days away, Nov 15 is 5 days away, and Nov 18 is 8 days away.',
          workedExample: 'Parallel example (today is May 4): Compare upcoming dates May 6 (+2 days), May 9 (+5 days), May 14 (+10 days). The smallest number of days away arrives first.',
          explain: 'Library Books Due on Nov 12 arrives first (2 days after Nov 10), before the Electric Bill (Nov 15) and Medication Refill (Nov 18).',
        },
      ],
      stretchItems: [
        {
          id: 'cal-st1', word: 'Medication Refill Leave-By',
          view: 'month', periodLabel: 'December Planning', serviceNote: 'Pharmacy Cutoff & Buffer',
          scenario: 'Pharmacy closes at 6:00 PM. Walk takes 15 minutes and pickup line buffer is 10 minutes.',
          events: [
            { day: 'Mon Dec 7', time: '9:00 AM - 3:00 PM', title: 'Work Shift', note: 'Downtown' },
            { day: 'Mon Dec 7', time: 'Closes 6:00 PM', title: 'Medication Refill Cutoff', note: '15 min walk + 10 min buffer' },
            { day: 'Thu Dec 10', time: 'By 5:00 PM', title: 'Phone Bill Due', note: 'Online portal' },
          ],
          prompt: 'Stretch Challenge: The pharmacy closes at 6:00 PM. Allowing 15 minutes to walk and a 10-minute buffer, by what time should you leave to pick up your medication refill?',
          choices: [
            { id: 's535', label: '5:35 PM' },
            { id: 's545', label: '5:45 PM' },
            { id: 's550', label: '5:50 PM' },
          ],
          targetId: 's535', target: 's535',
          workedExample: 'Parallel example (closes 5:00 PM, 10 min walk + 10 min line): Add both times (20 min), then count backward 20 min from 5:00 PM -> leave by 4:40 PM.',
        },
      ],
    },
    {
      id: 'ls_community_mix',
      activity: 'mixed',
      gradeBand: 'Grades 6-12 / Transition',
      name: 'Community Outing & Home Mix (All 5 Domains)',
      title: 'Community Transition Mix',
      summary: 'One cohesive real-world packet combining Money, Transit, Kitchen Safety, Laundry Care, and Community Signs.',
      suggestedGlossary: {
        Budget: { es: 'Presupuesto', ar: '\u0645\u064a\u0632\u0627\u0646\u064a\u0629' },
        Schedule: { es: 'Horario', ar: '\u062c\u062f\u0648\u0644 \u0632\u0645\u0646\u064a' },
        Safety: { es: 'Seguridad', ar: '\u0633\u0644\u0627\u0645\u0629' },
        Exit: { es: 'Salida', ar: '\u0645\u062e\u0631\u062c' },
        Caution: { es: 'Precauci\u00f3n', ar: '\u062d\u0630\u0631' },
        Appointment: { es: 'Cita', ar: '\u0645\u0648\u0639\u062f' },
      },
      blocks: null, // populated dynamically from first item of each domain in lessonFromLifeSkills
    },
  ];

  // ---------------------------------------------------------------------------
  // Plain-text custom scenario editor parser/formatter
  // ---------------------------------------------------------------------------
  function cleanMetaVal(v) {
    return str(v, 240).replace(/\|/g, '/').trim();
  }

  function appendMetaSegments(cols, it) {
    if (!it || typeof it !== 'object') return cols;
    var svc = cleanMetaVal(it.serviceNote);
    var scn = cleanMetaVal(it.scenario);
    var loc = cleanMetaVal(it.location);
    var hnt = cleanMetaVal(it.hint);
    var exp = cleanMetaVal(it.explain);
    var wex = cleanMetaVal(it.workedExample);
    if (svc) cols.push('service=' + svc);
    if (scn) cols.push('scenario=' + scn);
    if (loc) cols.push('location=' + loc);
    if (hnt) cols.push('hint=' + hnt);
    if (exp) cols.push('explain=' + exp);
    if (wex) cols.push('example=' + wex);
    return cols;
  }

  function formatItemsText(activity, items) {
    var list = Array.isArray(items) ? items : [];
    if (activity === 'life_money') {
      return list.map(function (it) {
        if (it.task === 'budget') {
          var inv = (it.storeItems || []).map(function (s) { return s.name + '=' + (s.cents / 100).toFixed(2) + (s.required ? '*' : ''); }).join(', ');
          return appendMetaSegments(['budget', (it.budgetCents / 100).toFixed(2), 'min=' + (it.minItems || 2), inv, it.prompt || ''], it).join(' | ');
        }
        if (it.task === 'make_change') {
          var chCols = ['change', ((Number(it.costCents) || 0) / 100).toFixed(2), ((Number(it.paidCents) || 0) / 100).toFixed(2), it.prompt || ''];
          return appendMetaSegments(chCols, it).join(' | ');
        }
        var payCents = it.targetCents != null ? Number(it.targetCents) : Number(it.costCents);
        var payCols = ['pay', isFinite(payCents) ? (payCents / 100).toFixed(2) : '?', it.prompt || ''];
        return appendMetaSegments(payCols, it).join(' | ');
      }).join('\n');
    }
    if (activity === 'life_transit') {
      return list.map(function (it) {
        var ch = (it.choices || []).map(function (c) { return (c.id === (it.targetId || it.target) ? '*' : '') + c.label; }).join('; ');
        var runs = (it.runs || []).map(function (r) { return r.label + '=' + (r.times || []).join(','); }).join(' / ');
        return appendMetaSegments([it.route || 'Route', (it.stops || []).join(','), runs, it.prompt || '', ch], it).join(' | ');
      }).join('\n');
    }
    if (activity === 'life_kitchen') {
      return list.map(function (it) {
        if (it.task === 'sequence') {
          var hasOrder = !it.shuffled || !!(it.targetOrder || it.target);
          var stepStr = (it.steps || []).map(function (s) { return s.text || s; }).join('; ');
          return appendMetaSegments(['sequence', it.area || 'Kitchen', it.prompt || '', (hasOrder ? '' : '? ') + stepStr], it).join(' | ');
        }
        var ch = (it.choices || []).map(function (c) { return (c.id === (it.targetId || it.target) ? '*' : '') + c.label; }).join('; ');
        return appendMetaSegments(['decision', it.area || 'Kitchen', it.prompt || '', ch], it).join(' | ');
      }).join('\n');
    }
    if (activity === 'life_laundry') {
      var fmtGarmentMeta = function (g) {
        var col = str(g && g.color, 30);
        var bds = Array.isArray(g && g.badges) ? g.badges.filter(Boolean).join(', ') : '';
        if (col && bds) return ' (' + col + ': ' + bds + ')';
        if (col) return ' (' + col + ':)';
        if (bds) return ' (' + bds + ')';
        return '';
      };
      return list.map(function (it) {
        if (it.task === 'setting') {
          var g = it.garment || {};
          var ch = (it.choices || []).map(function (c) { return (c.id === (it.targetId || it.target) ? '*' : '') + c.label; }).join('; ');
          return appendMetaSegments(['setting', (g.name || 'Garment') + fmtGarmentMeta(g), it.prompt || '', ch], it).join(' | ');
        }
        var gs = (it.garments || []).map(function (g) { return g.name + fmtGarmentMeta(g) + '=' + (g.basket || '?'); }).join('; ');
        return appendMetaSegments(['sort', it.prompt || 'Sort garments into loads.', gs], it).join(' | ');
      }).join('\n');
    }
    if (activity === 'life_signs') {
      return list.map(function (it) {
        var ch = (it.choices || []).map(function (c) { return (c.id === (it.targetId || it.target) ? '*' : '') + c.label; }).join('; ');
        return appendMetaSegments([it.tone || 'info', it.signTitle || 'SIGN', it.signSub || '', it.prompt || '', ch], it).join(' | ');
      }).join('\n');
    }
    if (activity === 'life_calendar') {
      return list.map(function (it) {
        var view = it.view === 'month' ? 'month' : 'week';
        var evs = (it.events || []).map(function (ev) {
          var segs = [str(ev && ev.day, 40), str(ev && ev.time, 40), str(ev && ev.title, 80)];
          if (ev && ev.note) segs.push(str(ev.note, 80));
          return segs.join(' @ ');
        }).join('; ');
        var ch = (it.choices || []).map(function (c) { return (c.id === (it.targetId || it.target) ? '*' : '') + c.label; }).join('; ');
        return appendMetaSegments([view, it.periodLabel || 'Weekly Calendar', evs, it.prompt || '', ch], it).join(' | ');
      }).join('\n');
    }
    return '';
  }

  function parseDollarsToCents(raw) {
    var s = String(raw || '').replace(/[$,\s]/g, '');
    var n = Number(s);
    return isFinite(n) && n >= 0 ? Math.round(n * 100) : NaN;
  }

  function parseStarChoices(raw) {
    var list = String(raw || '').split(';').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 5);
    var choices = [], targetId = '';
    list.forEach(function (entry, idx) {
      var isRight = entry.charAt(0) === '*';
      var lbl = (isRight ? entry.slice(1) : entry).trim();
      if (!lbl) return;
      var id = 'c' + (idx + 1);
      if (isRight && !targetId) targetId = id;
      choices.push({ id: id, label: lbl });
    });
    if (!targetId && choices.length) targetId = choices[0].id;
    return { choices: choices, targetId: targetId };
  }

  function extractMetaParts(rawParts) {
    var parts = [];
    var meta = {};
    (Array.isArray(rawParts) ? rawParts : []).forEach(function (seg) {
      var m = /^(hint|explain|example|workedExample|scenario|service|serviceNote|location)\s*=\s*(.+)$/i.exec(seg || '');
      if (m) {
        var k = m[1].toLowerCase();
        var v = m[2].trim();
        if (!v) return;
        if (k === 'service' || k === 'servicenote') meta.serviceNote = v;
        else if (k === 'example' || k === 'workedexample') meta.workedExample = v;
        else meta[k] = v;
      } else {
        parts.push(seg);
      }
    });
    return { parts: parts, meta: meta };
  }

  function applyParsedMeta(obj, meta) {
    if (!obj || !meta) return obj;
    if (meta.hint && !obj.hint) obj.hint = meta.hint;
    if (meta.explain) obj.explain = meta.explain;
    if (meta.workedExample) obj.workedExample = meta.workedExample;
    if (meta.scenario) obj.scenario = meta.scenario;
    if (meta.serviceNote) obj.serviceNote = meta.serviceNote;
    if (meta.location) obj.location = meta.location;
    return obj;
  }

  function validateItemsText(activity, text) {
    var lines = String(text || '').replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 16);
    for (var i = 0; i < lines.length; i++) {
      var lineNum = i + 1;
      var splitRes = extractMetaParts(lines[i].split('|').map(function (p) { return p.trim(); }));
      var parts = splitRes.parts;
      var choiceCol = null;
      if (activity === 'life_transit') {
        choiceCol = parts[4] || '';
      } else if (activity === 'life_kitchen') {
        var kKind = String(parts[0] || '').toLowerCase();
        if (kKind === 'sequence') {
          if (String(parts[3] || '').trim().indexOf('?') === 0) {
            return 'Line ' + lineNum + ': Check files strip step order. Put the steps in the true order and remove the leading ? before making the file.';
          }
          continue;
        }
        choiceCol = parts[3] != null ? parts[3] : (parts[2] || '');
      } else if (activity === 'life_laundry') {
        var lKind = String(parts[0] || '').toLowerCase();
        if (lKind !== 'setting') {
          var gSegs = String(parts[2] || '').split(';').map(function (s) { return s.trim(); }).filter(Boolean);
          if (!gSegs.length) return 'Line ' + lineNum + ': enter at least 1 garment with =lights, =darks, or =delicates.';
          for (var gi = 0; gi < gSegs.length; gi++) {
            var eqAt = gSegs[gi].lastIndexOf('=');
            var bkVal = eqAt > 0 ? gSegs[gi].slice(eqAt + 1).trim().toLowerCase() : '';
            if (bkVal === '?') {
              return 'Line ' + lineNum + ': Check files strip laundry basket answers. Replace each =? with =lights, =darks, or =delicates before making the file.';
            }
            if (!/^(lights|darks|delicates)$/.test(bkVal)) {
              return 'Line ' + lineNum + ': every garment must end with =lights, =darks, or =delicates.';
            }
          }
          continue;
        }
        choiceCol = parts[3] || '';
      } else if (activity === 'life_signs') {
        choiceCol = parts[4] || '';
      } else if (activity === 'life_calendar') {
        choiceCol = parts[4] || '';
      } else {
        continue;
      }
      var rawChoices = String(choiceCol || '').split(';').map(function (s) { return s.trim(); }).filter(Boolean);
      if (rawChoices.length < 2) {
        return 'Line ' + lineNum + ': enter at least 2 choices separated by ;.';
      }
      var starCount = 0;
      var seen = Object.create(null);
      for (var j = 0; j < rawChoices.length; j++) {
        var entry = rawChoices[j];
        var isRight = entry.charAt(0) === '*';
        if (isRight) starCount++;
        var lbl = (isRight ? entry.slice(1) : entry).trim();
        if (!lbl) return 'Line ' + lineNum + ': each choice must have text.';
        var low = lbl.toLowerCase();
        if (seen[low]) return 'Line ' + lineNum + ': remove duplicate choice "' + lbl + '".';
        seen[low] = true;
      }
      if (starCount === 0) {
        return 'Line ' + lineNum + ': mark one correct choice with *.';
      }
      if (starCount > 1) {
        return 'Line ' + lineNum + ': mark only one correct choice with * (found ' + starCount + ').';
      }
    }
    return '';
  }

  function parseItemsText(activity, text) {
    var lines = String(text || '').replace(/\r\n?/g, '\n').split('\n').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 16);
    var out = [];
    lines.forEach(function (line, i) {
      var splitRes = extractMetaParts(line.split('|').map(function (p) { return p.trim(); }));
      var parts = splitRes.parts;
      var meta = splitRes.meta;
      if (activity === 'life_money') {
        var kind = String(parts[0] || '').toLowerCase();
        if (kind === 'budget') {
          var bc = parseDollarsToCents(parts[1]);
          if (!isFinite(bc) || bc <= 0) return;
          var minM = /^min=(\d+)$/i.exec(parts[2] || '');
          var minItems = minM ? Math.max(1, Number(minM[1])) : 2;
          var invRaw = minM ? (parts[3] || '') : (parts[2] || '');
          var prompt = minM ? (parts[4] || '') : (parts[3] || '');
          var storeItems = [], reqIds = [];
          invRaw.split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (seg, si) {
            var eq = seg.split('=');
            if (eq.length < 2) return;
            var required = eq[1].indexOf('*') >= 0;
            var cents = parseDollarsToCents(eq[1].replace(/\*/g, ''));
            if (!isFinite(cents)) return;
            var sid = 'i' + (si + 1);
            if (required) reqIds.push(sid);
            storeItems.push({ id: sid, name: eq[0].trim(), cents: cents, required: required });
          });
          if (storeItems.length < 2) return;
          out.push(applyParsedMeta({
            id: 'lm-' + (i + 1), skill: 'money', word: 'Budget $' + (bc / 100).toFixed(2),
            task: 'budget', budgetCents: bc, minItems: minItems, requiredIds: reqIds,
            storeItems: storeItems, prompt: prompt || ('Stay within $' + (bc / 100).toFixed(2) + ' and pick at least ' + minItems + ' items.'),
            target: '<=$' + (bc / 100).toFixed(2),
          }, meta));
        } else if (kind === 'change') {
          var cost = parseDollarsToCents(parts[1]);
          var paid = parseDollarsToCents(parts[2]);
          if (!isFinite(cost) || !isFinite(paid) || paid < cost) return;
          var diff = paid - cost;
          out.push(applyParsedMeta({
            id: 'lm-' + (i + 1), skill: 'money', word: 'Change $' + (paid / 100).toFixed(2) + ' - $' + (cost / 100).toFixed(2),
            task: 'make_change', costCents: cost, paidCents: paid, targetCents: diff,
            target: '$' + (diff / 100).toFixed(2),
            prompt: parts[3] || ('Total is $' + (cost / 100).toFixed(2) + ' and paid $' + (paid / 100).toFixed(2) + '. Count the exact change.'),
            hint: meta.hint || parts[4] || undefined,
          }, meta));
        } else {
          var amt = parseDollarsToCents(kind === 'pay' ? parts[1] : parts[0]);
          if (!isFinite(amt) || amt <= 0) return;
          var pr = kind === 'pay' ? parts[2] : parts[1];
          var ht = meta.hint || (kind === 'pay' ? parts[3] : parts[2]);
          out.push(applyParsedMeta({
            id: 'lm-' + (i + 1), skill: 'money', word: 'Pay $' + (amt / 100).toFixed(2),
            task: 'exact_pay', costCents: amt, targetCents: amt,
            target: '$' + (amt / 100).toFixed(2),
            prompt: pr || ('Place exact bills and coins totaling $' + (amt / 100).toFixed(2) + '.'),
            hint: ht || undefined,
          }, meta));
        }
      } else if (activity === 'life_transit') {
        var route = parts[0] || 'Bus Route';
        var stops = String(parts[1] || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        var runs = String(parts[2] || '').split('/').map(function (seg) {
          var eq = seg.split('=');
          if (eq.length < 2) return null;
          return { label: eq[0].trim(), times: eq[1].split(',').map(function (t) { return t.trim(); }).filter(Boolean) };
        }).filter(Boolean);
        var promptT = parts[3] || 'Choose the departure that matches the trip goal.';
        var parsedCh = parseStarChoices(parts[4] || '');
        if (!stops.length || !runs.length || parsedCh.choices.length < 2) return;
        out.push(applyParsedMeta({
          id: 'lt-' + (i + 1), skill: 'transit', word: route, route: route,
          stops: stops, runs: runs, prompt: promptT,
          choices: parsedCh.choices, targetId: parsedCh.targetId, target: parsedCh.targetId,
        }, meta));
      } else if (activity === 'life_kitchen') {
        var kKind = String(parts[0] || '').toLowerCase();
        var area = parts[1] || 'Kitchen & Home';
        var prK = parts[2] || 'Choose the safe action.';
        if (kKind === 'sequence') {
          var rawStepsCol = String(parts[3] || '').trim();
          if (rawStepsCol.indexOf('?') === 0) return;
          var stList = rawStepsCol.split(';').map(function (s, si) {
            var t = s.trim();
            return t ? { id: 's' + (si + 1), text: t } : null;
          }).filter(Boolean);
          if (stList.length < 2) return;
          out.push(applyParsedMeta({
            id: 'lk-' + (i + 1), skill: 'kitchen', word: area + ' Steps',
            task: 'sequence', area: area, prompt: prK, steps: stList,
            targetOrder: stList.map(function (s) { return s.id; }).join('>'),
            target: stList.map(function (s) { return s.id; }).join('>'),
          }, meta));
        } else {
          var chK = parseStarChoices(parts[3] || parts[2] || '');
          if (chK.choices.length < 2) return;
          out.push(applyParsedMeta({
            id: 'lk-' + (i + 1), skill: 'kitchen', word: area + ' Safety',
            task: 'decision', area: area, prompt: prK,
            choices: chK.choices, targetId: chK.targetId, target: chK.targetId,
          }, meta));
        }
      } else if (activity === 'life_laundry') {
        var parseGarmentSpec = function (spec) {
          var gm = /^([^(]+?)(?:\(([^)]*)\))?$/.exec(String(spec || '').trim());
          var gName = gm ? gm[1].trim() : String(spec || '').trim();
          var metaTxt = gm && gm[2] != null ? gm[2].trim() : '';
          var gColor = '', gBadges = [];
          if (metaTxt) {
            var colon = metaTxt.indexOf(':');
            if (colon >= 0) {
              gColor = metaTxt.slice(0, colon).trim();
              gBadges = metaTxt.slice(colon + 1).split(',').map(function (s) { return s.trim(); }).filter(Boolean);
            } else {
              gBadges = metaTxt.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
            }
          }
          return { name: gName, color: gColor, badges: gBadges };
        };
        var lKind = String(parts[0] || '').toLowerCase();
        if (lKind === 'setting') {
          var parsedG = parseGarmentSpec(parts[1] || 'Garment (Cold Wash)');
          if (!parsedG.badges.length) parsedG.badges = ['Cold Wash'];
          var prL = parts[2] || 'Choose the matching washer and dryer setting.';
          var chL = parseStarChoices(parts[3] || '');
          if (chL.choices.length < 2) return;
          out.push(applyParsedMeta({
            id: 'll-' + (i + 1), skill: 'laundry', word: parsedG.name, task: 'setting',
            garment: parsedG, prompt: prL,
            choices: chL.choices, targetId: chL.targetId, target: chL.targetId,
          }, meta));
        } else {
          var prS = parts[1] || 'Sort each garment into the right laundry load.';
          var gRaw = parts[2] || '';
          var baskets = [
            { id: 'lights', label: 'Whites & Lights' },
            { id: 'darks', label: 'Darks & Colors' },
            { id: 'delicates', label: 'Delicates (Cold)' },
          ];
          var garments = [], hasBadBasket = false;
          gRaw.split(';').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (seg, gi) {
            var eqIdx = seg.lastIndexOf('=');
            if (eqIdx < 1) { hasBadBasket = true; return; }
            var bk = seg.slice(eqIdx + 1).trim().toLowerCase();
            if (!/^(lights|darks|delicates)$/.test(bk)) { hasBadBasket = true; return; }
            var gp = parseGarmentSpec(seg.slice(0, eqIdx));
            if (!gp.name) { hasBadBasket = true; return; }
            garments.push({ id: 'g' + (gi + 1), name: gp.name, color: gp.color, badges: gp.badges, basket: bk });
          });
          if (!garments.length || hasBadBasket) return;
          out.push(applyParsedMeta({
            id: 'll-' + (i + 1), skill: 'laundry', word: 'Sort Load ' + (i + 1), task: 'sort',
            prompt: prS, baskets: baskets, garments: garments,
            target: garments.map(function (g) { return g.id + '=' + g.basket; }).join(';'),
          }, meta));
        }
      } else if (activity === 'life_signs') {
        var tone = /^(exit|danger|caution|info|crosswalk|emergency)$/i.test(parts[0] || '') ? parts[0].toLowerCase() : 'info';
        var sTitle = parts[1] || 'SIGN';
        var sSub = parts[2] || '';
        var prG = parts[3] || 'What should you do when you see this sign?';
        var chG = parseStarChoices(parts[4] || '');
        if (chG.choices.length < 2) return;
        var symMap = { exit: '\u2192', danger: '\u26a0', caution: '\u26a0', info: '\u2139', crosswalk: '\u25c8', emergency: '\u260e' };
        out.push(applyParsedMeta({
          id: 'lg-' + (i + 1), skill: 'signs', word: sTitle, tone: tone,
          symbol: symMap[tone] || '', signTitle: sTitle, signSub: sSub,
          prompt: prG, choices: chG.choices, targetId: chG.targetId, target: chG.targetId,
        }, meta));
      } else if (activity === 'life_calendar') {
        var cView = String(parts[0] || '').toLowerCase() === 'month' ? 'month' : 'week';
        var period = parts[1] || (cView === 'month' ? 'Monthly Calendar' : 'Weekly Calendar');
        var events = String(parts[2] || '').split(';').map(function (seg) {
          var ep = seg.split('@').map(function (s) { return s.trim(); });
          if (ep.length < 3 || !ep[0] || !ep[2]) return null;
          return { day: ep[0], time: ep[1] || '', title: ep[2], note: ep[3] || '' };
        }).filter(Boolean);
        var prC = parts[3] || 'Use the calendar to answer the question.';
        var chC = parseStarChoices(parts[4] || '');
        if (!events.length || chC.choices.length < 2) return;
        out.push(applyParsedMeta({
          id: 'lc-' + (i + 1), skill: 'calendar', word: period, view: cView,
          periodLabel: period, events: events, prompt: prC,
          choices: chC.choices, targetId: chC.targetId, target: chC.targetId,
        }, meta));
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

  function mixedDefaultBlocks() {
    return MIX_DEFAULT_ACTIVITIES.map(function (act) {
      var st = defaultStarterFor(act);
      return { activity: act, items: [clone(st.items[0])] };
    });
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

  function lessonFromLifeSkills(options) {
    var cfg = options && typeof options === 'object' ? options : {};
    var starter = cfg.starterId ? findStarter(cfg.starterId) : null;
    var isMixed = cfg.activity === 'mixed' || (starter && starter.activity === 'mixed') || (Array.isArray(cfg.blocks) && cfg.blocks.length > 1);
    var mode = (cfg.mode === 'probe' || cfg.mode === 'check') ? 'probe' : 'practice';
    var blocks = [];
    var activity = 'life_money';

    if (isMixed) {
      blocks = Array.isArray(cfg.blocks) && cfg.blocks.length ? clone(cfg.blocks) : mixedDefaultBlocks();
      activity = 'mixed';
      starter = findStarter('ls_community_mix');
    } else {
      activity = ACTIVITIES.indexOf(cfg.activity) >= 0 ? cfg.activity : (starter && ACTIVITIES.indexOf(starter.activity) >= 0 ? starter.activity : 'life_money');
      if (!starter || starter.activity !== activity) starter = defaultStarterFor(activity);
      var items = Array.isArray(cfg.items) && cfg.items.length ? clone(cfg.items) : clone(starter.items);
      if (!items.length) throw new Error('Add at least one life skills scenario.');
      blocks = [{ activity: activity, items: items.slice(0, 16) }];
    }

    blocks = blocks.map(function (b) {
      if (ACTIVITIES.indexOf(b.activity) < 0) throw new Error('Unknown life skills domain: ' + b.activity);
      var cleanItems = (Array.isArray(b.items) ? b.items : []).slice(0, 16).map(function (it, idx) {
        var copy = clone(it);
        copy.id = str(copy.id, 40) || (b.activity + '-' + (idx + 1));
        if (mode === 'probe') {
          if (b.activity === 'life_money' && copy.task === 'make_change') {
            copy.word = 'Make change ' + (idx + 1);
          } else if (b.activity === 'life_kitchen' && copy.task === 'sequence' && Array.isArray(copy.steps) && copy.steps.length >= 2) {
            var seenOpaque = Object.create(null);
            copy.steps = copy.steps.map(function (st, si) {
              var rawTxt = str(st && st.text != null ? st.text : st, 180);
              var cutTxt = rawTxt.replace(/^\s*(?:(?:step|stage|phase|part)\s*\d{1,2}\s*(?:[:.)\u2013\u2014-]+\s*|$)|\(?#?\d{1,2}[.):]\s+)/i, '');
              var txt = cutTxt.replace(/\s+/g, '') ? cutTxt : rawTxt;
              var opaqueId = 'k' + fnv1a(copy.id + ':' + si + ':' + txt).slice(0, 6);
              while (seenOpaque[opaqueId]) opaqueId = 'k' + fnv1a(opaqueId + ':' + si).slice(0, 6);
              seenOpaque[opaqueId] = true;
              return { id: opaqueId, text: txt };
            });
            var sealedOrd = copy.steps.map(function (s) { return s.id; }).join('>');
            copy.targetOrder = sealedOrd;
            copy.target = sealedOrd;
          }
        }
        return copy;
      });
      return { activity: b.activity, items: cleanItems };
    }).filter(function (b) { return b.items.length > 0; });
    if (!blocks.length) throw new Error('Add at least one life skills scenario.');

    var title = str(cfg.title || (starter && starter.title) || 'Life Skills Practice', 80);
    var homeLanguages = Array.isArray(cfg.homeLanguages)
      ? cfg.homeLanguages.map(function (c) { return String(c || '').trim().toLowerCase(); }).filter(function (c) { return /^(es|pt|fr|ar|vi|zh|so|ht|sw|fa|ln|rw|rn|ps)$/.test(c); })
      : [];
    var bilingualGlossary = normalizeGlossary(cfg.bilingualGlossary);
    var hasGlossary = Object.keys(bilingualGlossary).length > 0;
    var adaptiveOn = mode !== 'probe' && !!cfg.adaptiveScaffold;
    var stretchItems = adaptiveOn && !isMixed
      ? (Array.isArray(cfg.stretchItems) && cfg.stretchItems.length ? clone(cfg.stretchItems) : clone((starter && starter.stretchItems) || []))
      : [];

    var basis = JSON.stringify({
      v: VERSION,
      activity: activity,
      mode: mode,
      title: title,
      blocks: blocks,
      adaptiveOn: adaptiveOn,
      stretchItems: stretchItems,
      homeLanguages: homeLanguages,
      bilingualGlossary: bilingualGlossary,
      stationMode: !!cfg.stationMode,
      form: mode === 'probe' ? str(cfg.form || 'Form A', 40) : '',
      timeLimitS: mode === 'probe' && Number(cfg.timeLimitS) > 0 ? Math.round(Number(cfg.timeLimitS)) : null,
    });
    var rev = 'l' + fnv1a(basis);
    var lessonId = slug(title, 34) + '-' + (isMixed ? 'mix' : activity.replace(/^life_/, '')) + '-' + rev.slice(0, 5);

    var activityTitles = {};
    blocks.forEach(function (b) { activityTitles[b.activity] = ADAPTERS[b.activity].title; });

    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: lessonId,
      revision: rev,
      title: title,
      language: 'en',
      mode: mode,
      blocks: blocks,
      activityTitles: activityTitles,
      audio: {},
      images: {},
      feedback: { correct: [], retry: null },
    };
    if (mode === 'probe') {
      var isSignsOnly = blocks.length > 0 && blocks.every(function (b) { return b && b.activity === 'life_signs'; });
      lesson.form = str(cfg.form || 'Form A', 40);
      lesson.timeLimitS = Number(cfg.timeLimitS) > 0 ? Math.round(Number(cfg.timeLimitS)) : null;
      lesson.check = {
        measure: isMixed ? 'life_skills_mix' : blocks[0].activity,
        scoreUnit: 'items_correct',
        allowSkip: true,
        scoringVersion: 1,
        formVersion: 1,
      };
      if (cfg.allowReadAloudInCheck === true) {
        lesson.check.readAloudAccommodation = true;
        lesson.readAloud = true;
      } else if (cfg.allowReadAloudInCheck === false || isSignsOnly) {
        lesson.readAloud = false;
      }
    } else if (adaptiveOn) {
      var hints = {}, examples = {};
      STARTER_SETS.forEach(function (s) {
        Object.assign(hints, s.adaptiveHints || {});
        Object.assign(examples, s.adaptiveExamples || {});
      });
      lesson.adaptiveScaffold = typeof cfg.adaptiveScaffold === 'object'
        ? clone(cfg.adaptiveScaffold)
        : { missThreshold: 2, streakThreshold: 4, hints: hints, workedExamples: examples };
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
    throw new Error('buildLifeSkillsPacket needs AlloWordSoundsTakeHome loader');
  }

  function buildLifeSkillsPacket(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var loader = resolveLoader(opts.loader);
    var lesson = opts.lesson && Array.isArray(opts.lesson.blocks) ? clone(opts.lesson) : lessonFromLifeSkills(opts);
    var isProbe = lesson.mode === 'probe';
    var isSignsOnly = Array.isArray(lesson.blocks) && lesson.blocks.length > 0 && lesson.blocks.every(function (b) { return b && b.activity === 'life_signs'; });
    if (isProbe) {
      if (opts.allowReadAloudInCheck === true) {
        lesson.check = Object.assign({}, lesson.check || {}, { readAloudAccommodation: true });
        lesson.readAloud = true;
      } else if (opts.allowReadAloudInCheck === false) {
        if (lesson.check) delete lesson.check.readAloudAccommodation;
        lesson.readAloud = false;
      } else if (isSignsOnly && !(lesson.check && lesson.check.readAloudAccommodation === true)) {
        lesson.readAloud = false;
      }
    }
    var readAloudOn = !isProbe
      ? true
      : (opts.allowReadAloudInCheck === true || (opts.allowReadAloudInCheck !== false && lesson.readAloud !== false && (!isSignsOnly || (lesson.check && lesson.check.readAloudAccommodation === true))));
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
      // 2026-11-30: the recordings Read aloud can play (packets_read_aloud_life_skills.js), unless the caller gives its own or false.
      readAloudClips: opts.readAloudClips !== undefined ? (opts.readAloudClips || null) : ((root && root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.life_skills) || null),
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
    var activity = lesson.blocks.length > 1 ? 'mixed' : (lesson.blocks[0] ? lesson.blocks[0].activity : 'life_money');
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

  function readLifeSkillsPacket(input, verifyCore) {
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
    var activity = blocks.length > 1 ? 'mixed' : blocks[0].activity;
    var mode = lesson.mode === 'probe' || (manifest.packet && manifest.packet.mode === 'check') ? 'probe' : 'practice';
    var notes = [];
    var teacherCode = !!(lesson.check && lesson.check.lock);
    if (mode === 'probe') {
      notes.push('Check mode scrambles answers inside the file, so review expected answers in step 2 before saving again.');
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
    var hasSigns = blocks.some(function (b) { return b && b.activity === 'life_signs'; });
    var isSignsOnly = blocks.length > 0 && blocks.every(function (b) { return b && b.activity === 'life_signs'; });
    var hasRaAcc = !!((lesson.check && lesson.check.readAloudAccommodation === true) || (manifest.check && manifest.check.readAloudAccommodation === true));
    var readSignsAloudInCheck = mode === 'probe' && hasRaAcc && hasSigns;
    var checkReadAloud = mode === 'probe' && (hasRaAcc || (lesson.readAloud !== false && !isSignsOnly));
    var allowReadAloudInCheck = mode === 'probe' ? (hasRaAcc || isSignsOnly || lesson.readAloud !== false) : true;
    var rawGloss = mode === 'probe' ? null
      : ((lesson.bilingual && lesson.bilingual.glossary && typeof lesson.bilingual.glossary === 'object') ? lesson.bilingual.glossary
        : (lesson.bilingualGlossary && typeof lesson.bilingualGlossary === 'object' ? lesson.bilingualGlossary : null));
    return {
      ok: true,
      kind: 'life-skills',
      title: str(lesson.title || manifest.title, 80),
      activity: activity,
      mode: mode,
      form: str(lesson.form, 40),
      timeLimitS: lesson.timeLimitS || null,
      blocks: clone(blocks),
      items: blocks.length === 1 ? clone(blocks[0].items) : [],
      stretchItems: Array.isArray(lesson.stretchItems)
        ? clone(lesson.stretchItems)
        : (lesson.stretchItems && typeof lesson.stretchItems === 'object' ? clone(lesson.stretchItems) : []),
      adaptiveScaffold: !!lesson.adaptiveScaffold,
      homeLanguages: homeLanguages,
      bilingualGlossary: rawGloss ? normalizeGlossary(rawGloss) : {},
      stationMode: lesson.stationMode === true || manifest.stationMode === true,
      qrPublicKey: (lesson.qr && typeof lesson.qr.k === 'string') ? lesson.qr.k : '',
      learner: codeName(manifest.learner || ''),
      readAloud: mode === 'probe' ? checkReadAloud : (lesson.readAloud !== false),
      allowReadAloudInCheck: allowReadAloudInCheck,
      readSignsAloudInCheck: readSignsAloudInCheck,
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
    mixedDefaultBlocks: mixedDefaultBlocks,
    parseItemsText: parseItemsText,
    validateItemsText: validateItemsText,
    formatItemsText: formatItemsText,
    lessonFromLifeSkills: lessonFromLifeSkills,
    buildLifeSkillsPacket: buildLifeSkillsPacket,
    readLifeSkillsPacket: readLifeSkillsPacket,
    codeName: codeName,
    withCodeName: withCodeName,
    fileName: fileName,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.AlloPacketLifeSkills = api;
})(typeof window !== 'undefined' ? window : globalThis);
