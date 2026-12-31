// AlloFlow Packets: On-Screen Ratios, Unit Rates & Double Number Line CRA Studio.
// Built on unified Teach Studio Core + Shell (offline-first, strict CSP, zero inline styles).
(function (root) {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var MAX_PROBLEMS = 16;
  var FIRMUP_KIND = 'alloflow-ratio-firmup/1';
  var STORE_KEY = 'alloflow-ratio-teach-firmup/1';

  var CORE = (root && root.AlloPacketTeachCore)
    || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction)
    || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var PRESETS = [
    {
      id: 'ratio_scaling_g6',
      title: 'Equivalent Ratios & Double Number Lines (Grade 6)',
      lines: '3 cups : 2 batches -> 6 batches\n4 green : 5 blue -> 15 blue\n2 scoops : 3 bowls -> 12 bowls\n5 stickers : 2 packs -> 8 packs'
    },
    {
      id: 'unit_rates_g67',
      title: 'Unit Rates & Speed / Cost Tables (Grades 6–7)',
      lines: '120 miles / 2 hours -> 5 hours\n18 dollars / 3 tickets -> 7 tickets\n45 pages / 3 days -> 8 days\n24 apples / 4 bags -> 9 bags'
    },
    {
      id: 'percent_of_qty_g67',
      title: 'Percent of a Quantity on a 0%–100% Double Number Line (Grades 6–7)',
      lines: '40% of 80\n25% of 60\n75% of 48\n30% of 150'
    },
    {
      id: 'part_part_total_tape_g67',
      title: 'Part-to-Part Ratios with Known Total — Tape Diagrams (Grades 6–7)',
      lines: 'ratio 2:3 total 25\nratio 3:4 total 35\nratio 2:5 total 28\nratio 1:4 total 30'
    }
  ];

  var DIAG_CODES = ['diag_ratio_scale', 'diag_pct_base', 'diag_wrong_operation'];

  function fmt(v) {
    if (!Number.isFinite(v)) return '0';
    var r = Math.round(v * 1000) / 1000;
    return Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : String(r);
  }

  function analyzeRatioProblem(rawLine) {
    var raw = String(rawLine || '').trim();
    if (!raw) return null;

    // 1. Percent of quantity: "40% of 80"
    var pctM = /^(\d+(?:\.\d+)?)\s*%\s*of\s*\$?(\d+(?:\.\d+)?)\s*(.*)$/i.exec(raw);
    if (pctM) {
      var pct = Number(pctM[1]), whole = Number(pctM[2]);
      var unit = (pctM[3] || '').trim();
      var ans = (pct / 100) * whole;
      var tenPct = whole / 10;
      return {
        id: 'pct:' + pct + ':' + whole,
        raw: raw,
        kind: 'percent',
        expr: fmt(pct) + '% of ' + fmt(whole) + (unit ? (' ' + unit) : ''),
        topLabel: unit || 'Quantity',
        botLabel: 'Percent (%)',
        baseA: whole,
        baseB: 100,
        unitRate: whole / 100,
        targetB: pct,
        answerVal: ans,
        answerText: fmt(ans) + (unit ? (' ' + unit) : ''),
        cue: 'Align 0% with 0 and 100% with ' + fmt(whole) + '. Find 10% (' + fmt(tenPct) + ') or 1% (' + fmt(whole / 100) + '), then scale to ' + fmt(pct) + '%.',
        stepsText: '100% = ' + fmt(whole) + ' → 1% = ' + fmt(whole / 100) + ' → ' + fmt(pct) + '% = ' + fmt(ans),
        tableRows: [
          { a: 0, b: '0%' },
          { a: tenPct, b: '10%' },
          { a: whole / 2, b: '50%' },
          { a: ans, b: fmt(pct) + '%', isTarget: true },
          { a: whole, b: '100%' }
        ]
      };
    }

    // 1b. Bare percent: "45%" -> pair with 0%-100% DNL (of 100 and of 200)
    var barePctM = /^(\d+(?:\.\d+)?)\s*%$/.exec(raw);
    if (barePctM) {
      var bp = Number(barePctM[1]);
      var of200 = (bp / 100) * 200;
      return {
        id: 'pct:' + bp + ':100',
        raw: raw,
        kind: 'percent',
        expr: fmt(bp) + '% of 100 (and of 200)',
        topLabel: 'Quantity',
        botLabel: 'Percent (%)',
        baseA: 100,
        baseB: 100,
        unitRate: 1,
        targetB: bp,
        answerVal: bp,
        answerText: fmt(bp) + ' of 100 (' + fmt(of200) + ' of 200)',
        cue: 'Align 0% with 0 and 100% with 100 on the double number line. Find ' + fmt(bp) + '% of 100 (' + fmt(bp) + '), then double for 200 (' + fmt(of200) + ').',
        stepsText: '100% = 100 → ' + fmt(bp) + '% of 100 = ' + fmt(bp) + ' | Double for 200: ' + fmt(bp) + '% of 200 = ' + fmt(of200),
        tableRows: [
          { a: 0, b: '0%' },
          { a: 10, b: '10%' },
          { a: 50, b: '50%' },
          { a: bp, b: fmt(bp) + '%', isTarget: true },
          { a: 100, b: '100%' }
        ]
      };
    }

    // 2. Part-to-part ratio with known total: "ratio 2:3 total 25"
    var totM = /^(?:ratio\s+)?(\d+)\s*:\s*(\d+)\s+total\s+(\d+(?:\.\d+)?)$/i.exec(raw);
    if (totM) {
      var p1 = Number(totM[1]), p2 = Number(totM[2]), total = Number(totM[3]);
      var sumParts = p1 + p2;
      if (sumParts <= 0) return null;
      var onePart = total / sumParts;
      var v1 = p1 * onePart, v2 = p2 * onePart;
      return {
        id: 'tot:' + p1 + ':' + p2 + ':' + total,
        raw: raw,
        kind: 'tape_total',
        expr: 'Ratio ' + p1 + ':' + p2 + ' with Total = ' + fmt(total),
        topLabel: 'Part A (' + p1 + ')',
        botLabel: 'Part B (' + p2 + ')',
        partA: p1,
        partB: p2,
        totalParts: sumParts,
        onePartVal: onePart,
        totalVal: total,
        baseA: p1,
        baseB: p2,
        unitRate: onePart,
        targetB: total,
        answerVal: v1,
        answerText: fmt(v1) + ' and ' + fmt(v2) + ' (1 part = ' + fmt(onePart) + ')',
        cue: 'Draw ' + p1 + ' + ' + p2 + ' = ' + sumParts + ' equal tape boxes. Divide total ' + fmt(total) + ' by ' + sumParts + ' boxes to find 1 box = ' + fmt(onePart) + '.',
        stepsText: sumParts + ' equal parts = ' + fmt(total) + ' → 1 part = ' + fmt(onePart) + ' → A = ' + fmt(v1) + ', B = ' + fmt(v2),
        tableRows: [
          { a: p1, b: p2, total: sumParts },
          { a: v1, b: v2, total: total, isTarget: true }
        ]
      };
    }

    // 2b. Proportions: "2:3 = ?:6", "2:3 = x:6", "2/3 = x/6", "3:5 = 9:?"
    var propM = /^(\d+(?:\.\d+)?|\?|[a-z])\s*([:/])\s*(\d+(?:\.\d+)?|\?|[a-z])\s*=\s*(\d+(?:\.\d+)?|\?|[a-z])\s*([:/])\s*(\d+(?:\.\d+)?|\?|[a-z])$/i.exec(raw);
    if (propM) {
      var toks = [propM[1], propM[3], propM[4], propM[6]];
      var sep = propM[2] === '/' && propM[5] === '/' ? '/' : ':';
      var unkIdx = -1;
      var unkCount = 0;
      for (var ti = 0; ti < 4; ti++) {
        if (toks[ti] === '?' || /^[a-z]$/i.test(toks[ti])) { unkIdx = ti; unkCount += 1; }
      }
      if (unkCount === 1) {
        var unkSym = toks[unkIdx];
        var nums = toks.map(function (t, i) { return i === unkIdx ? null : Number(t); });
        if (nums.every(function (v, i) { return i === unkIdx || (Number.isFinite(v) && v > 0); })) {
          var pBaseA, pBaseB, pTargetB, pAns;
          if (unkIdx === 2) {
            pBaseA = nums[0]; pBaseB = nums[1]; pTargetB = nums[3];
            pAns = (pBaseA / pBaseB) * pTargetB;
          } else if (unkIdx === 3) {
            pBaseA = nums[1]; pBaseB = nums[0]; pTargetB = nums[2];
            pAns = (pBaseA / pBaseB) * pTargetB;
          } else if (unkIdx === 0) {
            pBaseA = nums[2]; pBaseB = nums[3]; pTargetB = nums[1];
            pAns = (pBaseA / pBaseB) * pTargetB;
          } else {
            pBaseA = nums[3]; pBaseB = nums[2]; pTargetB = nums[0];
            pAns = (pBaseA / pBaseB) * pTargetB;
          }
          var pRate = pBaseA / pBaseB;
          var pScale = pTargetB / pBaseB;
          var pExpr = toks[0] + (sep === '/' ? '/' : ' : ') + toks[1] + ' = ' + toks[2] + (sep === '/' ? '/' : ' : ') + toks[3];
          return {
            id: 'prop:' + toks.join(':'),
            raw: raw,
            kind: sep === '/' ? 'unit_rate' : 'ratio_scale',
            expr: pExpr,
            topLabel: 'Quantity A',
            botLabel: 'Quantity B',
            baseA: pBaseA,
            baseB: pBaseB,
            unitRate: pRate,
            scaleFactor: pScale,
            targetB: pTargetB,
            answerVal: pAns,
            answerText: unkSym + ' = ' + fmt(pAns),
            cue: 'Match corresponding terms on the double number line and scale multiplicatively by ×' + fmt(pScale) + ' (never add the same number!).',
            stepsText: 'Scale factor = ' + fmt(pTargetB) + ' ÷ ' + fmt(pBaseB) + ' = ' + fmt(pScale) + ' → ' + fmt(pBaseA) + ' × ' + fmt(pScale) + ' = ' + fmt(pAns),
            tableRows: [
              { a: 0, b: 0 },
              { a: pRate, b: 1, isUnit: true },
              { a: pBaseA, b: pBaseB },
              { a: pAns, b: pTargetB, isTarget: true }
            ]
          };
        }
      }
    }

    // 3. Ratio or Unit Rate scaling: "3 cups : 2 batches -> 6 batches" OR "120 miles / 2 hours -> 5 hours"
    var scM = /^(\d+(?:\.\d+)?)\s*([a-z$% ]*?)\s*[:/]\s*(\d+(?:\.\d+)?)\s*([a-z$% ]*?)\s*(?:->|→)\s*(\d+(?:\.\d+)?)\s*([a-z$% ]*)$/i.exec(raw);
    if (scM) {
      var a1 = Number(scM[1]), u1 = (scM[2] || 'units A').trim();
      var b1 = Number(scM[3]), u2 = (scM[4] || scM[6] || 'units B').trim();
      var b2 = Number(scM[5]);
      if (b1 <= 0) return null;
      var rate = a1 / b1;
      var a2 = rate * b2;
      var factor = b2 / b1;
      return {
        id: 'sc:' + a1 + ':' + b1 + ':' + b2,
        raw: raw,
        kind: raw.indexOf('/') >= 0 ? 'unit_rate' : 'ratio_scale',
        expr: fmt(a1) + ' ' + u1 + (raw.indexOf('/') >= 0 ? ' / ' : ' : ') + fmt(b1) + ' ' + u2 + ' → ' + fmt(b2) + ' ' + u2,
        topLabel: u1,
        botLabel: u2,
        baseA: a1,
        baseB: b1,
        unitRate: rate,
        scaleFactor: factor,
        targetB: b2,
        answerVal: a2,
        answerText: fmt(a2) + ' ' + u1,
        cue: 'Scale BOTH lines multiplicatively (never add the same number!). Unit rate: ' + fmt(rate) + ' ' + u1 + ' per 1 ' + u2.replace(/s$/, '') + ', then multiply by ' + fmt(b2) + '.',
        stepsText: 'Unit rate = ' + fmt(a1) + ' ÷ ' + fmt(b1) + ' = ' + fmt(rate) + ' → ' + fmt(rate) + ' × ' + fmt(b2) + ' = ' + fmt(a2) + ' ' + u1,
        tableRows: [
          { a: 0, b: 0 },
          { a: rate, b: 1, isUnit: true },
          { a: a1, b: b1 },
          { a: a2, b: b2, isTarget: true }
        ]
      };
    }

    // 4. Bare ratio: "2:3" or "ratio 3:5" -> auto-scale ×2 and ×3
    var bareRatM = /^(?:ratio\s+)?(\d+(?:\.\d+)?)\s*:\s*(\d+(?:\.\d+)?)$/i.exec(raw);
    if (bareRatM) {
      var ra = Number(bareRatM[1]), rb = Number(bareRatM[2]);
      if (ra <= 0 || rb <= 0) return null;
      return {
        id: 'bare:' + ra + ':' + rb,
        raw: raw,
        kind: 'ratio_scale',
        expr: fmt(ra) + ' : ' + fmt(rb) + ' → scale ×2 and ×3',
        topLabel: 'Part A',
        botLabel: 'Part B',
        baseA: ra,
        baseB: rb,
        unitRate: ra / rb,
        scaleFactor: 3,
        targetB: rb * 3,
        answerVal: ra * 3,
        answerText: fmt(ra * 2) + ':' + fmt(rb * 2) + ' (×2) and ' + fmt(ra * 3) + ':' + fmt(rb * 3) + ' (×3)',
        cue: 'Scale BOTH numbers in ' + fmt(ra) + ':' + fmt(rb) + ' by the same multiplier (×2 and ×3) to build equivalent ratios.',
        stepsText: '×2: ' + fmt(ra * 2) + ':' + fmt(rb * 2) + ' | ×3: ' + fmt(ra * 3) + ':' + fmt(rb * 3),
        tableRows: [
          { a: 0, b: 0 },
          { a: ra, b: rb },
          { a: ra * 2, b: rb * 2 },
          { a: ra * 3, b: rb * 3, isTarget: true }
        ]
      };
    }

    return null;
  }

  function parseRatioLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_PROBLEMS; i++) {
      var p = analyzeRatioProblem(lines[i]);
      if (p && !seen[p.id]) {
        seen[p.id] = true;
        out.push(p);
      }
    }
    return out;
  }

  function svgEl(doc, tag, attrs, text) {
    var el = doc.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
    if (text != null) el.textContent = String(text);
    return el;
  }

  function buildRatioVisualSvg(doc, prob, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var mode = o.mode === 'tape' || (prob && prob.kind === 'tape_total' && o.mode !== 'dnl') ? 'tape' : 'dnl';
    var showUnit = !!o.showUnitRate;
    var hopStep = Math.max(0, Number(o.hopStep) || 0);
    var revealAnswer = !!o.revealAnswer;
    var activeParts = (o.activeParts && typeof o.activeParts === 'object') ? o.activeParts : {};
    var W = 560, H = 220;

    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'rt-visual-svg',
      role: 'group',
      'data-rt-mode': mode,
      'aria-label': (mode === 'dnl' ? 'Double number line' : 'Tape diagram') + ' for ' + (prob ? prob.expr : 'ratios')
    });
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: '#cbd5e1', 'stroke-width': 1.5 }));
    if (!prob) return svg;

    if (mode === 'tape') {
      var pA = prob.kind === 'tape_total' ? prob.partA : Math.max(1, Math.min(8, Math.round(prob.baseA) || 2));
      var pB = prob.kind === 'tape_total' ? prob.partB : Math.max(1, Math.min(8, Math.round(prob.baseB) || 3));
      var boxW = Math.min(54, Math.floor(420 / Math.max(pA, pB, 1)));
      svg.appendChild(svgEl(doc, 'text', { x: 24, y: 54, 'font-size': 13, 'font-weight': 800, fill: '#124e45' }, prob.topLabel.slice(0, 14)));
      svg.appendChild(svgEl(doc, 'text', { x: 24, y: 124, 'font-size': 13, 'font-weight': 800, fill: '#1d4ed8' }, prob.botLabel.slice(0, 14)));
      var partVal = prob.kind === 'tape_total' ? fmt(prob.onePartVal) : fmt(prob.unitRate);
      for (var i = 0; i < pA; i++) {
        var isHiA = !!activeParts['a' + i];
        var gA = svgEl(doc, 'g', {
          'data-rt-part': 'a' + i, role: 'button', tabindex: '0',
          'aria-pressed': isHiA ? 'true' : 'false',
          'aria-label': 'Tape part A-' + (i + 1)
        });
        gA.appendChild(svgEl(doc, 'rect', { x: 118 + i * (boxW + 4), y: 32, width: boxW, height: 36, rx: 6, fill: isHiA ? '#fef08a' : '#d1fae5', stroke: '#047857', 'stroke-width': 2 }));
        gA.appendChild(svgEl(doc, 'text', { x: 118 + i * (boxW + 4) + boxW / 2, y: 55, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#065f46' }, revealAnswer || isHiA ? partVal : '?'));
        svg.appendChild(gA);
      }
      for (var j = 0; j < pB; j++) {
        var isHiB = !!activeParts['b' + j];
        var gB = svgEl(doc, 'g', {
          'data-rt-part': 'b' + j, role: 'button', tabindex: '0',
          'aria-pressed': isHiB ? 'true' : 'false',
          'aria-label': 'Tape part B-' + (j + 1)
        });
        gB.appendChild(svgEl(doc, 'rect', { x: 118 + j * (boxW + 4), y: 102, width: boxW, height: 36, rx: 6, fill: isHiB ? '#fef08a' : '#dbeafe', stroke: '#1d4ed8', 'stroke-width': 2 }));
        gB.appendChild(svgEl(doc, 'text', { x: 118 + j * (boxW + 4) + boxW / 2, y: 125, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#1e3a8a' }, revealAnswer || isHiB ? partVal : '?'));
        svg.appendChild(gB);
      }
      svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: 186, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#0f172a' },
        revealAnswer ? ('Solved: ' + prob.answerText) : 'Click tape boxes to inspect equal-unit values'));
      return svg;
    }

    // Double Number Line SVG with interactive unit-rate & scale-hop buttons
    var y1 = 84, y2 = 148, xStart = 72, xEnd = 516;
    svg.appendChild(svgEl(doc, 'line', { x1: xStart, y1: y1, x2: xEnd, y2: y1, stroke: '#124e45', 'stroke-width': 3 }));
    svg.appendChild(svgEl(doc, 'line', { x1: xStart, y1: y2, x2: xEnd, y2: y2, stroke: '#1d4ed8', 'stroke-width': 3 }));
    svg.appendChild(svgEl(doc, 'text', { x: 14, y: y1 + 4, 'font-size': 11, 'font-weight': 800, fill: '#124e45' }, prob.topLabel.slice(0, 10)));
    svg.appendChild(svgEl(doc, 'text', { x: 14, y: y2 + 4, 'font-size': 11, 'font-weight': 800, fill: '#1d4ed8' }, prob.botLabel.slice(0, 10)));

    var ticks = [
      { x: xStart, top: '0', bot: '0', show: true },
      { x: xStart + 110, top: fmt(prob.unitRate), bot: prob.kind === 'percent' ? '1%' : '1', show: showUnit || revealAnswer, isUnit: true },
      { x: xStart + 245, top: fmt(prob.baseA), bot: prob.kind === 'percent' ? '100%' : fmt(prob.baseB), show: true },
      { x: xEnd - 30, top: revealAnswer || hopStep >= 1 ? fmt(prob.answerVal) : '?', bot: prob.kind === 'percent' ? (fmt(prob.targetB) + '%') : fmt(prob.targetB), show: true, isTarget: true }
    ];
    ticks.forEach(function (tk) {
      if (!tk.show) return;
      svg.appendChild(svgEl(doc, 'line', { x1: tk.x, y1: y1 - 8, x2: tk.x, y2: y2 + 8, stroke: tk.isTarget ? '#d97706' : '#94a3b8', 'stroke-width': tk.isTarget ? 2 : 1.3, 'stroke-dasharray': '4 3' }));
      svg.appendChild(svgEl(doc, 'circle', { cx: tk.x, cy: y1, r: 5.5, fill: tk.isTarget ? '#d97706' : '#124e45' }));
      svg.appendChild(svgEl(doc, 'circle', { cx: tk.x, cy: y2, r: 5.5, fill: tk.isTarget ? '#d97706' : '#1d4ed8' }));
      svg.appendChild(svgEl(doc, 'text', { x: tk.x, y: y1 - 14, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: tk.isTarget ? '#92400e' : '#0f172a' }, tk.top));
      svg.appendChild(svgEl(doc, 'text', { x: tk.x, y: y2 + 22, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: tk.isTarget ? '#92400e' : '#1e3a8a' }, tk.bot));
    });

    // Interactive SVG buttons: Unit Rate (÷ to 1) & Scale Hop (×)
    var b1 = svgEl(doc, 'g', { 'data-rt-action': 'unit-rate', role: 'button', tabindex: '0', 'aria-pressed': String(showUnit), 'aria-label': 'Show unit rate for 1' });
    b1.appendChild(svgEl(doc, 'rect', { x: 24, y: 12, width: 176, height: 24, rx: 12, fill: showUnit ? '#d1fae5' : '#f1f5f9', stroke: '#047857', 'stroke-width': 1.4 }));
    b1.appendChild(svgEl(doc, 'text', { x: 112, y: 28, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#065f46' }, showUnit ? 'Unit rate shown (÷ to 1)' : 'Click: Find unit rate (÷ to 1)'));
    svg.appendChild(b1);

    var b2 = svgEl(doc, 'g', { 'data-rt-action': 'scale-hop', role: 'button', tabindex: '0', 'aria-pressed': String(hopStep >= 1), 'aria-label': 'Step scale hop to target' });
    b2.appendChild(svgEl(doc, 'rect', { x: 214, y: 12, width: 186, height: 24, rx: 12, fill: hopStep >= 1 ? '#e0f2fe' : '#f1f5f9', stroke: '#0284c7', 'stroke-width': 1.4 }));
    b2.appendChild(svgEl(doc, 'text', { x: 307, y: 28, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#0c4a6e' }, hopStep >= 1 ? 'Scale hop applied (×)' : 'Click: Apply scale hop (×)'));
    svg.appendChild(b2);

    return svg;
  }

  var ratioFirmUp = CORE && typeof CORE.createFirmUpQueueHelpers === 'function'
    ? CORE.createFirmUpQueueHelpers({
        storeKey: STORE_KEY,
        kind: FIRMUP_KIND,
        mode: 'items',
        keyOf: function (entry) { return String((entry && entry.id) || '').slice(0, 80).toLowerCase(); },
        normalizeEntry: function (item, k, normalizeDays) {
          var rawTxt = CORE.cleanStr(item.raw || item.expr || item.word || '', 160);
          var prob = analyzeRatioProblem(rawTxt);
          if (!prob) return null;
          return {
            key: prob.id.toLowerCase(),
            record: {
              raw: prob.raw || rawTxt,
              expr: prob.expr,
              word: prob.expr,
              firstTryDays: normalizeDays(item.firstTryDays),
              active: item.active !== false
            }
          };
        },
        formatQueued: function (entry) {
          return {
            raw: CORE.cleanStr(entry.raw || entry.expr || '', 160),
            expr: CORE.cleanStr(entry.expr || '', 160),
            word: CORE.cleanStr(entry.expr || '', 160),
            firstTryDays: [],
            active: true
          };
        },
        toActiveEntry: function (rec) {
          return analyzeRatioProblem(rec.raw || rec.expr) || null;
        }
      })
    : null;

  function normalizeFirmUpStore(raw) {
    return ratioFirmUp ? ratioFirmUp.normalizeFirmUpStore(raw) : { kind: FIRMUP_KIND, moveOnDays: 2, items: {} };
  }

  function activeFirmUpEntries(store) {
    return ratioFirmUp ? ratioFirmUp.activeFirmUpEntries(store).filter(Boolean) : [];
  }

  function applyOutcomesToFirmUp(store, outcomes, opts) {
    return ratioFirmUp ? ratioFirmUp.applyOutcomesToFirmUp(store, outcomes, opts) : normalizeFirmUpStore(store);
  }

  function mergeFirmUpStores(cur, inc) {
    var base = normalizeFirmUpStore(cur);
    var other = normalizeFirmUpStore(inc);
    Object.keys(other.items).forEach(function (k) {
      if (!base.items[k]) base.items[k] = other.items[k];
      else {
        var days = Array.from(new Set((base.items[k].firstTryDays || []).concat(other.items[k].firstTryDays || []))).sort();
        base.items[k] = Object.assign({}, base.items[k], {
          firstTryDays: days,
          active: days.length >= base.moveOnDays ? false : (base.items[k].active || other.items[k].active)
        });
      }
    });
    return base;
  }

  function createRatioSession(problems, opts) {
    var o = opts || {};
    return mathDI.createModelSession(Array.isArray(problems) ? problems : [], o, {
      model: 'identify',
      guided: 'scale',
      showGuided: true,
      twoStateCheck: true,
      key: function (p) { return p.id; },
      parseLearners: CORE ? CORE.parseLearnerCodes : undefined,
      startAtCheck: !!o.startAtCheck
    });
  }

  function buildRatioResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : ['SmallGroup'];
    var outcomes = Array.isArray(sum.outcomes) ? sum.outcomes : [];
    var today = CORE ? CORE.todayIso() : new Date().toISOString().slice(0, 10);
    var nowIso = CORE ? CORE.localIso() : new Date().toISOString().slice(0, 19);
    var title = (o.title || 'Ratios & Double Number Line Studio').slice(0, 80);
    var packetId = 'ratio-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36);
    var csvCell = CORE ? CORE.csvCell : function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var header = ['format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner', 'started_local', 'finished_local', 'duration_s', 'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target', 'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'];
    var lines = [header.join(',')];
    learners.forEach(function (code, li) {
      var sid = 'ratio-teach-' + today.replace(/-/g, '') + '-' + (li + 1);
      outcomes.forEach(function (out, idx) {
        var entry = out && out.entry;
        if (!entry) return;
        var lr = out.byLearner && out.byLearner[code];
        var ok = lr ? (lr.firstTryGotIt !== false) : (out.firstTryGotIt !== false);
        var fin = lr ? (lr.finalGotIt !== false) : ok;
        lines.push(['alloflow-packet-result/1', sid, packetId, '1', 'ratio-studio', 'practice', code, nowIso, nowIso, Math.max(1, Number(sum.durationSec) || 60), idx + 1, entry.id, 'math_sec_ratio', title, 1, entry.expr, entry.answerText, fin ? entry.answerText : 'needs_reteach', fin ? 1 : 0, ok ? 1 : 0, lr ? (lr.tries || 1) : (ok ? 1 : 2), 0, out.diagCode || '', ok ? '' : 'firm_up'].map(csvCell).join(','));
      });
    });
    return lines.join('\n') + '\n';
  }

  function buildRatioExitCheckHtml(problems, title, opts) {
    var vp = (root && root.AlloPacketMathVisualPractice) || (typeof require === 'function' ? require('./packets_math_visual_practice.js') : null);
    if (!vp || typeof vp.buildHtml !== 'function') return '';
    var list = (Array.isArray(problems) ? problems : []).slice(0, 5);
    if (!list.length) return '';
    var o = opts && typeof opts === 'object' ? opts : {};
    return vp.buildHtml({
      title: (title || 'Ratios & Double Number Lines') + ' — Exit Check',
      studioTitle: 'Ratios & Double Number Lines',
      mode: 'check',
      homeLang: o.homeLang || '',
      items: list.map(function (p, i) {
        return { id: 'rt-ec-' + (i + 1), prompt: 'Solve: ' + p.expr, answer: fmt(p.answerVal), hint: p.cue };
      })
    });
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('rt-setup')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var SHELL = (win && win.AlloPacketTeachStudioShell) || null;
    var bi = (win && win.AlloPacketStationBilingual) || null;
    var session = null;
    var lastSummary = null;
    var activeTitle = PRESETS[0].title;
    var pendingGroupMarks = Object.create(null);
    var visualMode = 'dnl';
    var showUnitRate = false;
    var hopStep = 0;
    var activeParts = Object.create(null);
    var lastProbId = '';
    var shellRecovery = null;
    var visualShield = null;
    var firmUpStore = normalizeFirmUpStore(null);
    var firmUpCtrl = null;

    var presetSel = $('rt-preset');
    PRESETS.forEach(function (pr) {
      var opt = doc.createElement('option');
      opt.value = pr.id;
      opt.textContent = pr.title;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom ratio & rate problems (edit below)';
    presetSel.appendChild(customOpt);
    presetSel.value = PRESETS[0].id;
    $('rt-problems').value = PRESETS[0].lines;

    function updateProblemsHint() {
      var list = parseRatioLines($('rt-problems').value);
      if ($('rt-problems-hint')) {
        $('rt-problems-hint').textContent = list.length
          ? (list.length + (list.length === 1 ? ' ratio/rate problem ready.' : ' ratio/rate problems ready.'))
          : 'Enter lines like 3 cups : 2 batches -> 6 batches, 2:3 = ?:6, 45%, or ratio 2:3 total 25.';
      }
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('rt-firmup-banner');
      if (!box) return;
      box.hidden = !active.length;
      if (!active.length) return;
      if ($('rt-firmup-heading')) $('rt-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' problem)' : ' problems)');
      if ($('rt-firmup-list')) $('rt-firmup-list').textContent = active.map(function (p) { return p.expr; }).join(' · ');
    }

    presetSel.addEventListener('change', function () {
      var hit = PRESETS.find(function (pr) { return pr.id === presetSel.value; });
      if (hit) { activeTitle = hit.title; $('rt-problems').value = hit.lines; updateProblemsHint(); }
    });
    $('rt-problems').addEventListener('input', function () {
      presetSel.value = '__custom__';
      activeTitle = 'Custom Ratio & Rate Problems';
      updateProblemsHint();
    });

    if (bi && typeof bi.listLanguages === 'function' && $('rt-home-lang')) {
      bi.listLanguages().forEach(function (l) {
        var opt = doc.createElement('option');
        opt.value = l.code;
        opt.textContent = l.name + ' (' + l.nativeName + ')';
        $('rt-home-lang').appendChild(opt);
      });
    }

    if (CORE && typeof CORE.applySharedStudioHash === 'function') {
      CORE.applySharedStudioHash(doc, win, {
        learnerInput: $('rt-learner'),
        presetSelect: presetSel,
        problemsInput: $('rt-problems'),
        problemJoin: '\n',
        langSelect: $('rt-home-lang'),
        statusEl: $('rt-setup-status'),
        setupHost: $('rt-setup'),
        doneHost: $('rt-done'),
        validateProblems: function (txt) {
          var list = parseRatioLines(txt);
          return { ok: list.length > 0, count: list.length };
        },
        onApplied: function (parsed) {
          if (parsed && parsed.problemsApplied) activeTitle = 'Carried Ratio & Rate Problems';
          updateProblemsHint();
        }
      });
    }
    if (CORE && typeof CORE.applyOfflineOnlyStudioGuards === 'function') CORE.applyOfflineOnlyStudioGuards(doc);
    if (CORE && typeof CORE.wireFirmUpControls === 'function') {
      firmUpCtrl = CORE.wireFirmUpControls({
        doc: doc,
        win: win,
        storageKey: STORE_KEY,
        kind: FIRMUP_KIND,
        bucket: 'items',
        rememberCheckbox: $('rt-remember-firmup'),
        bannerEl: $('rt-firmup-banner'),
        clearBtn: $('rt-clear-firmup'),
        learnerInput: $('rt-learner'),
        statusEl: $('rt-setup-status'),
        normalizeStore: normalizeFirmUpStore,
        mergeStores: mergeFirmUpStores,
        activeEntries: activeFirmUpEntries,
        onStoreChange: function (st) { firmUpStore = st; renderFirmUpBanner(); }
      });
    }
    updateProblemsHint();
    renderFirmUpBanner();

    function resetGroupMarks() {
      pendingGroupMarks = Object.create(null);
      if (session && typeof session.learners === 'function') {
        session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
      }
    }

    function renderGroupChips(show) {
      var host = $('rt-group-chips');
      if (!host) return;
      host.replaceChildren();
      if (!show || !session || typeof session.learners !== 'function' || session.learners().length <= 1) {
        host.hidden = true;
        return;
      }
      host.hidden = false;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'ts-group-chip';
        if (mathDI && typeof mathDI.groupButton === 'function') {
          mathDI.groupButton(btn, code, pendingGroupMarks, session);
        } else {
          var ok = pendingGroupMarks[code] !== false;
          btn.setAttribute('data-learner-chip', code);
          btn.setAttribute('aria-pressed', String(ok));
          btn.textContent = code + ' · ' + (ok ? 'Got it' : 'Not yet');
          btn.addEventListener('click', function () {
            pendingGroupMarks[code] = !(pendingGroupMarks[code] !== false);
            renderGroupChips(true);
          });
        }
        host.appendChild(btn);
      });
    }

    function renderRatioTable(prob, rev) {
      var host = $('rt-table');
      if (!host) return;
      host.replaceChildren();
      var title = doc.createElement('p');
      title.className = 'rt-table-title';
      title.textContent = 'Synchronized Ratio Table';
      host.appendChild(title);
      var tbl = doc.createElement('table');
      tbl.className = 'rt-table';
      tbl.setAttribute('aria-label', 'Synchronized ratio table');
      var thead = doc.createElement('thead');
      var hr = doc.createElement('tr');
      [prob.topLabel, prob.botLabel].forEach(function (h) {
        var th = doc.createElement('th'); th.scope = 'col'; th.textContent = h; hr.appendChild(th);
      });
      thead.appendChild(hr);
      tbl.appendChild(thead);
      var tbody = doc.createElement('tbody');
      (prob.tableRows || []).forEach(function (r) {
        var tr = doc.createElement('tr');
        if (r.isTarget) tr.className = 'is-target';
        var td1 = doc.createElement('td');
        td1.textContent = (r.isTarget && !rev && hopStep < 1) ? '?' : (typeof r.a === 'number' ? fmt(r.a) : String(r.a));
        var td2 = doc.createElement('td');
        td2.textContent = typeof r.b === 'number' ? fmt(r.b) : String(r.b);
        tr.appendChild(td1); tr.appendChild(td2);
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody);
      host.appendChild(tbl);
    }

    function finishSession() {
      if (shellRecovery) shellRecovery.clear();
      doc.body.classList.remove('rt-board-mode');
      lastSummary = session ? session.summary() : null;
      if (lastSummary && Array.isArray(lastSummary.outcomes)) {
        firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes);
        if (firmUpCtrl) firmUpCtrl.setStore(firmUpStore, true);
        renderFirmUpBanner();
      }
      if ($('rt-done-secondary') && CORE && typeof CORE.buildSecondaryMathHandoffHref === 'function') {
        $('rt-done-secondary').setAttribute('href', CORE.buildSecondaryMathHandoffHref('algebra', 'ms_alg_u1', lastSummary && lastSummary.learners));
      }
      $('rt-live').hidden = true;
      $('rt-done').hidden = false;
      var total = lastSummary && Array.isArray(lastSummary.outcomes) ? lastSummary.outcomes.length : 0;
      $('rt-done-lead').textContent = 'Taught ' + total + ' ratio/rate problem(s) (' + activeTitle + '). Save Results CSV, OMML worksheet, or 5-item Exit Check.';
    }

    function renderLive() {
      if (!session) return;
      if (session.done()) { finishSession(); return; }
      var item = session.current();
      var prob = item.entry;
      var ph = session.phase();
      var rev = session.revealed();
      if (lastProbId !== prob.id) {
        lastProbId = prob.id;
        showUnitRate = ph === 'scale';
        hopStep = 0;
        activeParts = Object.create(null);
        visualMode = prob.kind === 'tape_total' ? 'tape' : 'dnl';
      }
      var tIdx = typeof session.turnIndex === 'function' ? session.turnIndex() : 0;
      var tTot = typeof session.totalTurns === 'function' ? session.totalTurns() : 0;
      if (shellRecovery) {
        shellRecovery.save({ prefix: 'rt', title: activeTitle, preset: presetSel.value, itemsText: $('rt-problems').value, index: tIdx, total: tTot, phase: ph });
      }
      if (visualShield) {
        visualShield.sync({ inCheckPhase: ph === 'check', revealed: rev, hintShown: typeof session.hintShown === 'function' ? session.hintShown() : false });
      }
      $('rt-progress').textContent = (tIdx + 1) + ' of ' + tTot;
      $('rt-tag').textContent = ph === 'identify' ? 'I do' : (ph === 'scale' ? 'We do' : (ph === 'check' ? 'You do' : 'Fix'));
      $('rt-live-title').textContent = ph === 'identify' ? 'Step 1 · Identify Base Ratio & Scale (I do)' : (ph === 'scale' ? 'Step 2 · Scale Double Number Line / Tape Together (We do)' : (ph === 'check' ? 'Step 3 · Solve & Justify Multiplicatively (You do)' : 'Correction · Rebuild Scale Factor'));
      $('rt-prompt').textContent = prob.cue;
      if (CORE && typeof CORE.mountStudioMath === 'function') CORE.mountStudioMath(doc, $('rt-expr'), prob.expr);
      else $('rt-expr').textContent = prob.expr;

      $('rt-mode-dnl').setAttribute('aria-pressed', String(visualMode === 'dnl'));
      $('rt-mode-tape').setAttribute('aria-pressed', String(visualMode === 'tape'));
      var vis = $('rt-visual');
      var rtWasOpen = !!vis.querySelector('details.math-model-table-disclosure[open]');
      vis.replaceChildren();
      vis.appendChild(buildRatioVisualSvg(doc, prob, {
        mode: visualMode, showUnitRate: showUnitRate || ph === 'fix', hopStep: hopStep,
        revealAnswer: rev || ph === 'fix', activeParts: activeParts
      }));
      if (CORE && typeof CORE.mountVisualModelDisclosure === 'function') {
        var rtShowAns = rev || ph === 'fix';
        var rtModelName = visualMode === 'tape' ? 'Tape diagram' : 'Double number line';
        CORE.mountVisualModelDisclosure(doc, vis, {
          kind: 'ratio-' + String(visualMode || 'dnl'),
          caption: rtModelName + ' details for ' + String(prob.expr || 'ratios'),
          summary: rtModelName + ' comparing ' + String(prob.topLabel || 'Quantity A') + ' and ' + String(prob.botLabel || 'Quantity B') + ' for ' + String(prob.expr || 'ratios') + '.',
          headers: ['Model Part', 'Value'],
          rows: [
            ['Visual mode', rtModelName],
            ['Quantities', String(prob.topLabel || 'A') + ' to ' + String(prob.botLabel || 'B')],
            ['Base ratio', String(prob.baseA != null ? prob.baseA : '') + ' : ' + String(prob.baseB != null ? prob.baseB : '')],
            ['Unit rate', (showUnitRate || rtShowAns) && prob.unitRate != null ? String(Math.round(prob.unitRate * 1000) / 1000) : 'Hidden until Unit Rate or Reveal'],
            ['Target answer', rtShowAns ? String(prob.answerText || '') : 'Hidden until Reveal']
          ]
        }, rtWasOpen);
      }
      renderRatioTable(prob, rev || ph === 'fix');

      $('rt-cue-box').textContent = (ph === 'check' && !rev) ? 'Find the multiplicative scale factor or unit rate, then press Reveal (R).' : prob.stepsText;
      $('rt-answer-box').textContent = (rev || ph === 'fix') ? prob.answerText : 'Answer hidden — press Reveal (R)';
      $('rt-answer-box').classList.toggle('rt-ans-revealed', rev || ph === 'fix');

      $('rt-correction').hidden = ph !== 'fix';
      if (ph === 'fix') {
        $('rt-fix-note').textContent = prob.stepsText;
        var diagHost = $('rt-diag-row');
        diagHost.replaceChildren();
        DIAG_CODES.forEach(function (code) {
          var card = mathDI && typeof mathDI.resolveDiagCoaching === 'function' ? mathDI.resolveDiagCoaching(code) : null;
          if (!card) return;
          var btn = doc.createElement('button');
          btn.type = 'button'; btn.className = 'btn btn-small'; btn.textContent = card.label || code;
          btn.addEventListener('click', function () { $('rt-fix-note').textContent = card.label + ': ' + card.concrete + ' → ' + card.representational; });
          diagHost.appendChild(btn);
        });
      }
      if (CORE && typeof CORE.renderStudioBilingualGlossary === 'function' && $('rt-home-lang')) {
        CORE.renderStudioBilingualGlossary(doc, $('rt-vocab-glossary'), 'ratios', $('rt-home-lang').value, bi);
      }

      var isMulti = typeof session.learners === 'function' && session.learners().length > 1;
      $('rt-next-phase').hidden = !(ph === 'identify' || ph === 'scale');
      $('rt-reveal').hidden = !(ph === 'check' && !rev);
      $('rt-got-it').hidden = ph !== 'check';
      $('rt-got-it').textContent = isMulti ? 'All Got it (G)' : 'Got it (G)';
      $('rt-not-yet').hidden = ph !== 'check' || isMulti;
      if ($('rt-save-group-turn')) $('rt-save-group-turn').hidden = !(ph === 'check' && isMulti);
      renderGroupChips(ph === 'check' && isMulti);
      if ($('rt-undo')) $('rt-undo').hidden = !session.canUndo();
    }

    function handleVisualClick(el) {
      if (!session || session.done() || !el) return;
      if (el.hasAttribute('data-rt-action')) {
        var act = el.getAttribute('data-rt-action');
        if (act === 'unit-rate') showUnitRate = !showUnitRate;
        else if (act === 'scale-hop') hopStep = hopStep >= 1 ? 0 : 1;
      } else if (el.hasAttribute('data-rt-part')) {
        var pk = el.getAttribute('data-rt-part');
        activeParts[pk] = !activeParts[pk];
      }
      if (session.phase() === 'check' && !session.revealed() && typeof session.noteHint === 'function') session.noteHint();
      renderLive();
    }
    $('rt-visual').addEventListener('click', function (ev) {
      var tgt = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-rt-action],[data-rt-part]') : null;
      if (tgt) handleVisualClick(tgt);
    });
    $('rt-visual').addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var tgt = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-rt-action],[data-rt-part]') : null;
      if (tgt) { ev.preventDefault(); handleVisualClick(tgt); }
    });
    $('rt-mode-dnl').addEventListener('click', function () { visualMode = 'dnl'; if (session && !session.done()) renderLive(); });
    $('rt-mode-tape').addEventListener('click', function () { visualMode = 'tape'; if (session && !session.done()) renderLive(); });

    $('rt-start').addEventListener('click', function () {
      var list = parseRatioLines($('rt-problems').value);
      var useFirmUp = $('rt-include-firmup') && $('rt-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!list.length && !useFirmUp.length) { $('rt-setup-status').textContent = 'Enter at least one ratio, unit-rate, or percent problem.'; return; }
      var lRaw = $('rt-learner') ? $('rt-learner').value : '';
      var parsedLearners = CORE ? CORE.parseLearnerCodes(lRaw) : ['SmallGroup'];
      session = createRatioSession(list, { learner: lRaw, learners: parsedLearners, firmUpEntries: useFirmUp, firmUpStore: firmUpStore });
      resetGroupMarks();
      $('rt-setup').hidden = true; $('rt-done').hidden = true; $('rt-live').hidden = false;
      renderLive();
    });
    $('rt-next-phase').addEventListener('click', function () { if (session) { session.advancePhase(); renderLive(); } });
    $('rt-reveal').addEventListener('click', function () { if (session) { session.reveal(); renderLive(); } });
    $('rt-got-it').addEventListener('click', function () { if (session) { session.mark(true); resetGroupMarks(); renderLive(); } });
    $('rt-not-yet').addEventListener('click', function () { if (session) { session.mark(false); resetGroupMarks(); renderLive(); } });
    if ($('rt-save-group-turn')) {
      $('rt-save-group-turn').addEventListener('click', function () {
        if (session) { session.markGroup(pendingGroupMarks); resetGroupMarks(); renderLive(); }
      });
    }
    $('rt-fix-continue').addEventListener('click', function () { if (session) { session.advancePhase(); resetGroupMarks(); renderLive(); } });
    $('rt-undo').addEventListener('click', function () { if (session && session.undo()) { resetGroupMarks(); renderLive(); } });
    $('rt-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('rt-cancel').addEventListener('click', function () { $('rt-live').hidden = true; $('rt-setup').hidden = false; });
    $('rt-teach-again').addEventListener('click', function () { $('rt-done').hidden = true; $('rt-setup').hidden = false; });
    $('rt-board-toggle').addEventListener('click', function () { $('rt-board-toggle').setAttribute('aria-pressed', String(doc.body.classList.toggle('rt-board-mode'))); });
    $('rt-text-size').addEventListener('click', function () { $('rt-text-size').setAttribute('aria-pressed', String(doc.body.classList.toggle('rt-text-lg'))); });

    function downloadDocx(statusEl) {
      var list = parseRatioLines($('rt-problems').value);
      var docxApi = win && win.AlloPacketDocx;
      if (!list.length || !docxApi) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var fn = docxApi.buildMathWorksheetDocx || docxApi.buildGeneralHandoutDocx;
      if (typeof fn === 'function') {
        var bytes = fn({ title: activeTitle, items: list.map(function (p) { return { prompt: p.expr, answer: p.answerText, steps: [p.stepsText] }; }) }, { zip: win.AlloPacketZip, includeWorkedSteps: true });
        if (bytes && typeof docxApi.downloadDocx === 'function') { docxApi.downloadDocx(bytes, 'Packets-ratio-dnl-' + (CORE ? CORE.todayIso() : 'sheet') + '.docx'); if (statusEl) statusEl.textContent = 'Downloaded OMML worksheet (.docx).'; }
      }
    }
    $('rt-setup-docx').addEventListener('click', function () { downloadDocx($('rt-setup-status')); });
    $('rt-done-docx').addEventListener('click', function () { downloadDocx($('rt-done-status')); });
    function downloadExitCheck(statusEl) {
      var html = buildRatioExitCheckHtml(parseRatioLines($('rt-problems').value), activeTitle, { homeLang: $('rt-home-lang') ? $('rt-home-lang').value : '' });
      if (html && CORE && typeof CORE.downloadBlob === 'function') { CORE.downloadBlob(doc, win, 'Packets-ratio-exit-check.html', html, 'text/html;charset=utf-8'); if (statusEl) statusEl.textContent = 'Downloaded sealed 5-item Exit Check (.html).'; }
    }
    $('rt-setup-exit-check').addEventListener('click', function () { downloadExitCheck($('rt-setup-status')); });
    $('rt-done-exit-check').addEventListener('click', function () { downloadExitCheck($('rt-done-status')); });
    $('rt-save-csv').addEventListener('click', function () {
      if (!lastSummary || !CORE) return;
      CORE.downloadBlob(doc, win, 'Packets-ratio-teach-' + CORE.todayIso() + '.csv', buildRatioResultCsv(lastSummary, { title: activeTitle }), 'text/csv;charset=utf-8');
      $('rt-done-status').textContent = 'Saved Results CSV.';
    });
    if ($('rt-open-results')) {
      $('rt-open-results').addEventListener('click', function () {
        if (!lastSummary || !CORE) return;
        var csv = buildRatioResultCsv(lastSummary, { title: activeTitle });
        var name = 'Packets-ratio-teach-' + CORE.todayIso() + '.csv';
        if (win && win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
          var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
          win.AlloPacketHandoff.redirect({ name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }, 'packets-results.html', '#import-results')
            .catch(function () { CORE.downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
        } else {
          CORE.downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
        }
        $('rt-done-status').textContent = 'Opening teaching results in Add up results.';
      });
    }
    if ($('rt-done-family-note')) {
      $('rt-done-family-note').addEventListener('click', function () {
        var fn = win && win.AlloPacketFamilyNote;
        if (!fn || typeof fn.downloadFamilyNote !== 'function') return;
        var entries = (lastSummary && Array.isArray(lastSummary.taughtEntries) && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseRatioLines($('rt-problems').value);
        var fname = 'Packets-ratio-family-note-' + (CORE ? CORE.todayIso() : 'note') + '.html';
        fn.downloadFamilyNote(doc, win, fname, {
          title: activeTitle,
          studioLabel: 'Ratios & Double Number Lines Studio',
          items: entries.slice(0, 6).map(function (p) { return { primary: p.expr, secondary: p.answerText }; }),
          homeTip: 'Ask your student to explain how multiplying both rows of a ratio table keeps the relationship equivalent.',
          homeLang: $('rt-home-lang') ? $('rt-home-lang').value : 'en',
          stationBilingual: bi
        });
        $('rt-done-status').textContent = 'Downloaded ' + fname + ' (family practice note).';
      });
    }
    if ($('rt-save-firmup')) {
      $('rt-save-firmup').addEventListener('click', function () {
        if (!CORE) return;
        var fname = 'Packets-ratio-firmup-' + CORE.todayIso() + '.json';
        CORE.downloadBlob(doc, win, fname, JSON.stringify(normalizeFirmUpStore(firmUpStore), null, 2) + '\n', 'application/json;charset=utf-8');
        $('rt-done-status').textContent = 'Saved ' + fname + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problem(s)).';
      });
    }

    if (CORE && typeof CORE.wireStudioShortcuts === 'function') {
      CORE.wireStudioShortcuts(doc, {
        prefix: 'rt', checkPhase: 'check', advancePhases: ['identify', 'scale', 'fix'],
        getSession: function () { return session; }, getPendingMarks: function () { return pendingGroupMarks; }, renderLive: renderLive,
        onKey: function (k, ph, ev) {
          if (k === 'v') {
            ev.preventDefault();
            if (ph === 'check' && session && !session.revealed() && visualShield && visualShield.isHidden()) visualShield.toggle();
            else { showUnitRate = !showUnitRate; renderLive(); }
            return true;
          }
          return false;
        }
      });
    }
    if (SHELL) {
      shellRecovery = SHELL.createSessionRecovery('alloflow-teach-recovery/rt', {
        doc: doc, hostEl: $('rt-setup'),
        restore: function (snap) {
          if (snap.preset && presetSel) presetSel.value = snap.preset;
          if (snap.itemsText && $('rt-problems')) $('rt-problems').value = snap.itemsText;
          if ($('rt-start')) $('rt-start').click();
        }
      });
      shellRecovery.mountPrompt($('rt-setup'), doc);
      SHELL.wireCopyRecapButton(doc, 'rt-copy-summary', function () {
        return lastSummary ? SHELL.buildDefaultRecapText(lastSummary, { title: activeTitle + ' — Recap', date: CORE ? CORE.todayIso() : '' }) : '';
      }, 'rt-done-status');
      visualShield = SHELL.wireAntiSpoilerVisualShield(doc, {
        prefix: 'rt', visualElId: 'rt-visual',
        isCheckPhase: function () { return !!(session && session.phase() === 'check'); },
        isRevealed: function () { return !!(session && session.revealed()); },
        onToggle: function () { if (session && !session.done()) renderLive(); }
      });
    }
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND, STORE_KEY: STORE_KEY, PRESETS: PRESETS, DIAG_CODES: DIAG_CODES,
    analyzeRatioProblem: analyzeRatioProblem, parseRatioLines: parseRatioLines,
    normalizeFirmUpStore: normalizeFirmUpStore, activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp, mergeFirmUpStores: mergeFirmUpStores,
    buildRatioVisualSvg: buildRatioVisualSvg, createRatioSession: createRatioSession,
    buildRatioResultCsv: buildRatioResultCsv, buildRatioExitCheckHtml: buildRatioExitCheckHtml, mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) {
    root.AlloPacketRatioTeachStudio = api;
    if (typeof document !== 'undefined' && typeof module !== 'object') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(document, root); });
      else mount(document, root);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
