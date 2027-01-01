// AlloFlow Packets: On-Screen Place Value & Regrouping Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Explicit visual DI sequence:
//   Step 1: Decompose & Check Regrouping (I do) — expanded form + predict 10-for-1 trade
//   Step 2: Base-10 Place-Value Chart & Trade (We do) — pure-DOM SVG blocks + interactive trade toggle
//   Step 3: Solve & Explain (You do) — 5s board wait, Reveal answer & trade proof, Small-Group scoring
// Includes delayed return after 2 problems, Undo (Z), 2-day firm-up, printable Base-10 SVG worksheet,
// Google Form quiz line export (pipe format), and standard alloflow-packet-result/1 CSV (manip_base_ten).
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction) || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var FIRMUP_KIND = 'alloflow-placeval-teach-firmup/1';
  var LOCAL_KEY = 'alloflow-placeval-teach-firmup/1';
  var RECHECK_GAP = 2;
  var MAX_PROBLEMS = 20;
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var OKABE_ITO = {
    blue: '#0072B2',
    orange: '#E69F00',
    vermillion: '#D55E00',
    green: '#009E73',
    sky: '#56B4E9',
    purple: '#CC79A7'
  };

  function isCvdActive(doc, opts) {
    if (opts && typeof opts.cvdPalette === 'boolean') return opts.cvdPalette;
    return !!(doc && doc.documentElement && doc.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito');
  }

  function prefersReducedMotion(win) {
    try {
      return !!(win && typeof win.matchMedia === 'function' && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(win, node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion(win) ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  var PRESETS = [
    {
      id: 'add_2d_regroup',
      label: 'Grades 1–2: Two-Digit Addition with Regrouping',
      title: 'Two-Digit Addition with Regrouping',
      lines: [
        '27 + 15',
        '38 + 24',
        '46 + 19',
        '58 + 27',
        '39 + 45'
      ]
    },
    {
      id: 'sub_2d_regroup',
      label: 'Grades 2–3: Two-Digit Subtraction with Regrouping',
      title: 'Two-Digit Subtraction with Regrouping',
      lines: [
        '42 - 17',
        '53 - 26',
        '61 - 28',
        '74 - 39',
        '80 - 24'
      ]
    },
    {
      id: 'three_digit_mix',
      label: 'Grades 3–4: Three-Digit Place Value & Regrouping',
      title: 'Three-Digit Place Value & Regrouping',
      lines: [
        '146 + 128',
        '265 + 157',
        '342 - 118',
        '425 - 163',
        '304 - 127'
      ]
    }
  ];

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 220); }

  function escHtml(v) { return CORE.escHtml(v); }

  function todayIso(now) { return CORE.todayIso(now); }

  function localIso(now) { return CORE.localIso(now); }

  function safeParseJson(raw) { return CORE.safeParseJson(raw); }

  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }

  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function splitDigits(n) {
    var v = Math.max(0, Math.min(999, Math.round(Number(n) || 0)));
    var h = Math.floor(v / 100);
    var t = Math.floor((v % 100) / 10);
    var o = v % 10;
    return { h: h, t: t, o: o };
  }

  function expandedForm(n) {
    var d = splitDigits(n);
    var parts = [];
    if (d.h) parts.push(String(d.h * 100));
    if (d.t || d.h) parts.push(String(d.t * 10));
    parts.push(String(d.o));
    return parts.join(' + ');
  }

  function plural(n, singular, pluralWord) {
    return n + ' ' + (n === 1 ? singular : pluralWord);
  }

  function analyzePlaceValueProblem(aIn, opIn, bIn) {
    var a = Math.round(Number(aIn));
    var b = Math.round(Number(bIn));
    var op = (opIn === '-' || opIn === '−' || opIn === 'sub') ? 'sub' : 'add';
    if (!Number.isFinite(a) || !Number.isFinite(b) || a < 1 || b < 1 || a > 999 || b > 999) return null;
    if (op === 'add' && a + b > 999) return null;
    if (op === 'sub' && a < b) return null;

    var answer = op === 'add' ? (a + b) : (a - b);
    var opSym = op === 'add' ? '+' : '−';
    var ad = splitDigits(a);
    var bd = splitDigits(b);
    var rd = splitDigits(answer);
    var hasHundreds = a >= 100 || b >= 100 || answer >= 100;
    var id = a + (op === 'add' ? '+' : '-') + b;
    var expr = a + ' ' + opSym + ' ' + b;
    var equation = expr + ' = ' + answer;

    var regroupTag = 'No regrouping';
    var needsOnesRegroup = false;
    var needsTensRegroup = false;
    var acrossZero = false;
    var cue = '';
    var tradeStep = '';
    var proof = '';
    var work = { h: ad.h, t: ad.t, o: ad.o };

    if (op === 'add') {
      var onesSum = ad.o + bd.o;
      var carryT = onesSum >= 10 ? 1 : 0;
      var tensSum = ad.t + bd.t + carryT;
      var carryH = tensSum >= 10 ? 1 : 0;
      needsOnesRegroup = carryT === 1;
      needsTensRegroup = carryH === 1;

      if (needsOnesRegroup && needsTensRegroup) regroupTag = 'Regroup ones & tens';
      else if (needsOnesRegroup) regroupTag = 'Trade 10 ones → 1 ten';
      else if (needsTensRegroup) regroupTag = 'Trade 10 tens → 1 hundred';
      else regroupTag = 'Add by place value (no trade)';

      cue = 'Start in the ones place: ' + ad.o + ' + ' + bd.o + ' = ' + onesSum + '. ' +
        (needsOnesRegroup ? 'That is 10 or more, so we will trade 10 ones for 1 ten rod!' : 'Under 10 ones — no ones trade needed.');

      var pieces = [];
      if (needsOnesRegroup) {
        pieces.push(ad.o + ' + ' + bd.o + ' = ' + onesSum + ' ones → trade 10 ones for 1 ten rod (leaving ' + plural(rd.o, 'one', 'ones') + ').');
      } else {
        pieces.push('Ones: ' + ad.o + ' + ' + bd.o + ' = ' + plural(rd.o, 'one', 'ones') + '.');
      }
      if (needsTensRegroup) {
        pieces.push('Tens: ' + ad.t + ' + ' + bd.t + (carryT ? ' + 1 traded' : '') + ' = ' + tensSum + ' tens → trade 10 tens for 1 hundred flat (leaving ' + plural(rd.t, 'ten', 'tens') + ').');
      } else {
        pieces.push('Tens: ' + ad.t + ' + ' + bd.t + (carryT ? ' + 1 traded' : '') + ' = ' + plural(rd.t, 'ten', 'tens') + '.');
      }
      if (hasHundreds) {
        pieces.push('Hundreds: ' + ad.h + ' + ' + bd.h + (carryH ? ' + 1 traded' : '') + ' = ' + plural(rd.h, 'hundred', 'hundreds') + '.');
      }
      tradeStep = pieces.join(' ');
      proof = tradeStep + ' Total: ' + answer + '.';
    } else {
      var wH = ad.h, wT = ad.t, wO = ad.o;
      if (wO < bd.o) {
        if (wT > 0) {
          wT -= 1;
          wO += 10;
          needsOnesRegroup = true;
        } else if (wH > 0) {
          wH -= 1;
          wT += 10;
          needsTensRegroup = true;
          wT -= 1;
          wO += 10;
          needsOnesRegroup = true;
          acrossZero = true;
        }
      }
      if (wT < bd.t && wH > 0) {
        wH -= 1;
        wT += 10;
        needsTensRegroup = true;
      }
      work = { h: wH, t: wT, o: wO };

      if (acrossZero) regroupTag = 'Regroup across zero';
      else if (needsOnesRegroup && needsTensRegroup) regroupTag = 'Regroup tens & hundreds';
      else if (needsOnesRegroup) regroupTag = 'Trade 1 ten → 10 ones';
      else if (needsTensRegroup) regroupTag = 'Trade 1 hundred → 10 tens';
      else regroupTag = 'Subtract by place value (no trade)';

      cue = 'Look at the ones place: can we take ' + bd.o + ' away from ' + ad.o + '? ' +
        (needsOnesRegroup
          ? (acrossZero
            ? 'No, and there are 0 tens! First trade 1 hundred for 10 tens, then trade 1 ten for 10 ones.'
            : 'No — trade 1 ten rod for 10 ones first!')
          : (needsTensRegroup
            ? 'Yes for ones (' + ad.o + ' − ' + bd.o + '), then check tens: we need to trade 1 hundred for 10 tens.'
            : 'Yes — enough blocks in every place, so no trade is needed.'));

      var sPieces = [];
      if (acrossZero) {
        sPieces.push('0 tens to borrow from: trade 1 hundred → 10 tens, then trade 1 ten → 10 ones (now ' + plural(wH, 'hundred', 'hundreds') + ', ' + plural(wT, 'ten', 'tens') + ', ' + plural(wO, 'one', 'ones') + ').');
      } else if (needsOnesRegroup || needsTensRegroup) {
        var rParts = [];
        if (hasHundreds) rParts.push(plural(wH, 'hundred', 'hundreds'));
        rParts.push(plural(wT, 'ten', 'tens'));
        rParts.push(plural(wO, 'one', 'ones'));
        sPieces.push('Regroup ' + a + ' as ' + rParts.join(', ') + '.');
      }
      sPieces.push('Ones: ' + wO + ' − ' + bd.o + ' = ' + rd.o + '.');
      sPieces.push('Tens: ' + wT + ' − ' + bd.t + ' = ' + rd.t + '.');
      if (hasHundreds) sPieces.push('Hundreds: ' + wH + ' − ' + bd.h + ' = ' + rd.h + '.');
      tradeStep = sPieces.join(' ');
      proof = tradeStep + ' Difference: ' + answer + '.';
    }

    return {
      id: id,
      a: a,
      b: b,
      op: op,
      opSym: opSym,
      answer: answer,
      expr: expr,
      equation: equation,
      ad: ad,
      bd: bd,
      rd: rd,
      work: work,
      hasHundreds: hasHundreds,
      expandedA: expandedForm(a),
      expandedB: expandedForm(b),
      needsOnesRegroup: needsOnesRegroup,
      needsTensRegroup: needsTensRegroup,
      acrossZero: acrossZero,
      regroupTag: regroupTag,
      cue: cue,
      tradeStep: tradeStep,
      proof: proof
    };
  }

  function parsePlaceValueLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_PROBLEMS; i++) {
      var m = lines[i].match(/^(\d{1,3})\s*([+\-−])\s*(\d{1,3})(?:\s*=.*)?$/);
      if (!m) continue;
      var prob = analyzePlaceValueProblem(Number(m[1]), m[2], Number(m[3]));
      if (!prob || seen[prob.id]) continue;
      seen[prob.id] = true;
      out.push(prob);
    }
    return out;
  }

  function svgEl(doc, tag, attrs, text) {
    var el = doc.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      el.setAttribute(k, String(attrs[k]));
    });
    if (text != null) el.textContent = String(text);
    return el;
  }

  function drawHundreds(doc, parent, x0, y0, count, opts) {
    var o = opts || {};
    var cross = Math.max(0, Number(o.crossCount) || 0);
    var highlightLast = Math.max(0, Number(o.highlightLast) || 0);
    var cvd = !!o.cvdPalette;
    var perRow = 5;
    for (var i = 0; i < count; i++) {
      var col = i % perRow;
      var row = Math.floor(i / perRow);
      var x = x0 + col * 32;
      var y = y0 + row * 32;
      var isHi = highlightLast > 0 && i >= (count - highlightLast);
      var rectAttrs = {
        x: x, y: y, width: 26, height: 26, rx: 3,
        fill: cvd ? (isHi ? OKABE_ITO.green : OKABE_ITO.blue) : (isHi ? '#10b981' : '#0f766e'),
        stroke: cvd ? (isHi ? '#004D38' : '#003B5C') : (isHi ? '#065f46' : '#115e59'),
        'stroke-width': isHi ? (cvd ? 2.4 : 2) : (cvd ? 1.8 : 1.3)
      };
      if (cvd && isHi) rectAttrs['stroke-dasharray'] = '4 2';
      parent.appendChild(svgEl(doc, 'rect', rectAttrs));
      // Subtle 3x3 internal grid to evoke a 100-flat
      for (var g = 1; g <= 2; g++) {
        parent.appendChild(svgEl(doc, 'line', { x1: x + g * 8.6, y1: y + 1, x2: x + g * 8.6, y2: y + 25, stroke: cvd ? '#E6F4FA' : '#99f6e4', 'stroke-width': 0.8, opacity: cvd ? 0.8 : 0.6 }));
        parent.appendChild(svgEl(doc, 'line', { x1: x + 1, y1: y + g * 8.6, x2: x + 25, y2: y + g * 8.6, stroke: cvd ? '#E6F4FA' : '#99f6e4', 'stroke-width': 0.8, opacity: cvd ? 0.8 : 0.6 }));
      }
      if (cross > 0 && i >= (count - cross)) {
        parent.appendChild(svgEl(doc, 'line', { x1: x - 2, y1: y + 28, x2: x + 28, y2: y - 2, stroke: cvd ? OKABE_ITO.vermillion : '#b91c1c', 'stroke-width': cvd ? 2.8 : 2.5 }));
      }
    }
  }

  function drawTens(doc, parent, x0, y0, count, opts) {
    var o = opts || {};
    var cross = Math.max(0, Number(o.crossCount) || 0);
    var highlightLast = Math.max(0, Number(o.highlightLast) || 0);
    var cvd = !!o.cvdPalette;
    var perRow = 10;
    for (var i = 0; i < count; i++) {
      var col = i % perRow;
      var row = Math.floor(i / perRow);
      var x = x0 + col * 14;
      var y = y0 + row * 40;
      var isHi = highlightLast > 0 && i >= (count - highlightLast);
      var rodAttrs = {
        x: x, y: y, width: 9, height: 34, rx: 2,
        fill: cvd ? (isHi ? OKABE_ITO.green : OKABE_ITO.purple) : (isHi ? '#10b981' : '#1d4ed8'),
        stroke: cvd ? (isHi ? '#004D38' : '#6B2D52') : (isHi ? '#065f46' : '#1e3a8a'),
        'stroke-width': isHi ? (cvd ? 2.2 : 1.8) : (cvd ? 1.5 : 1.1)
      };
      if (cvd) rodAttrs['stroke-dasharray'] = isHi ? '3 1.5' : '5 1.5';
      parent.appendChild(svgEl(doc, 'rect', rodAttrs));
      if (cvd) {
        for (var n = 1; n <= 3; n++) {
          parent.appendChild(svgEl(doc, 'line', { x1: x + 1, y1: y + n * 8.5, x2: x + 8, y2: y + n * 8.5, stroke: '#ffffff', 'stroke-width': 0.9, opacity: 0.75 }));
        }
      }
      if (cross > 0 && i >= (count - cross)) {
        parent.appendChild(svgEl(doc, 'line', { x1: x - 2, y1: y + 36, x2: x + 11, y2: y - 2, stroke: cvd ? OKABE_ITO.vermillion : '#b91c1c', 'stroke-width': cvd ? 2.6 : 2.2 }));
      }
    }
  }

  function drawOnes(doc, parent, x0, y0, count, opts) {
    var o = opts || {};
    var cross = Math.max(0, Number(o.crossCount) || 0);
    var highlightLast = Math.max(0, Number(o.highlightLast) || 0);
    var cvd = !!o.cvdPalette;
    var perRow = 5;
    for (var i = 0; i < count; i++) {
      var col = i % perRow;
      var row = Math.floor(i / perRow);
      var x = x0 + col * 16 + (row >= 2 ? 92 : 0);
      var y = y0 + (row % 2) * 16 + (row >= 4 ? 38 : 0);
      var isHi = highlightLast > 0 && i >= (count - highlightLast);
      var cubeAttrs = {
        x: x, y: y, width: 12, height: 12, rx: 2,
        fill: cvd ? (isHi ? OKABE_ITO.sky : OKABE_ITO.orange) : (isHi ? '#10b981' : '#d97706'),
        stroke: cvd ? (isHi ? OKABE_ITO.blue : '#7A4E00') : (isHi ? '#065f46' : '#92400e'),
        'stroke-width': isHi ? (cvd ? 2.2 : 1.8) : (cvd ? 1.5 : 1.1)
      };
      if (cvd && isHi) cubeAttrs['stroke-dasharray'] = '3 1.5';
      parent.appendChild(svgEl(doc, 'rect', cubeAttrs));
      if (cross > 0 && i >= (count - cross)) {
        parent.appendChild(svgEl(doc, 'line', { x1: x - 2, y1: y + 14, x2: x + 14, y2: y - 2, stroke: cvd ? OKABE_ITO.vermillion : '#b91c1c', 'stroke-width': cvd ? 2.6 : 2.2 }));
      }
    }
  }

  function buildPlaceValueChartSvg(doc, prob, stage, opts) {
    var o = opts || {};
    var showTrade = stage === 'trade';
    var revealAnswer = !!o.revealAnswer;
    var cvd = isCvdActive(doc, o);
    var W = 640;
    var H = prob.hasHundreds ? 268 : 254;
    var cols = prob.hasHundreds
      ? [
          { key: 'h', title: 'Hundreds (100)', x: 14, w: 196, color: cvd ? OKABE_ITO.blue : '#0f766e', dash: '' },
          { key: 't', title: 'Tens (10)', x: 222, w: 196, color: cvd ? '#7E3561' : '#1d4ed8', dash: '6 2' },
          { key: 'o', title: 'Ones (1)', x: 430, w: 196, color: cvd ? OKABE_ITO.vermillion : '#b45309', dash: '2 2' }
        ]
      : [
          { key: 't', title: 'Tens (10)', x: 20, w: 292, color: cvd ? '#7E3561' : '#1d4ed8', dash: '6 2' },
          { key: 'o', title: 'Ones (1)', x: 328, w: 292, color: cvd ? OKABE_ITO.vermillion : '#b45309', dash: '2 2' }
        ];

    var svgAttrs = {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'pv-visual-svg',
      role: 'img',
      'aria-label': 'Base-10 place-value chart for ' + prob.expr + (showTrade ? ' showing 10-for-1 regrouping trade' : ' showing starting place-value blocks')
    };
    if (cvd) svgAttrs['data-cvd-palette'] = 'okabe-ito';
    var svg = svgEl(doc, 'svg', svgAttrs);

    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: cvd ? OKABE_ITO.blue : '#cbd5e1', 'stroke-width': cvd ? 2 : 1.5 }));

    // Draw column frames & headers
    cols.forEach(function (c) {
      var frameAttrs = { x: c.x, y: 12, width: c.w, height: H - 64, rx: 8, fill: '#f8fafc', stroke: cvd ? c.color : '#cbd5e1', 'stroke-width': cvd ? 1.8 : 1.2 };
      if (cvd && c.dash) frameAttrs['stroke-dasharray'] = c.dash;
      svg.appendChild(svgEl(doc, 'rect', frameAttrs));
      svg.appendChild(svgEl(doc, 'rect', { x: c.x, y: 12, width: c.w, height: 28, rx: 8, fill: cvd ? '#E6F4FA' : '#eef6f3', stroke: cvd ? c.color : '#cbd5e1', 'stroke-width': cvd ? 1.4 : 1 }));
      svg.appendChild(svgEl(doc, 'text', { x: c.x + c.w / 2, y: 31, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: c.color }, c.title));
    });

    function colByKey(k) {
      for (var i = 0; i < cols.length; i++) if (cols[i].key === k) return cols[i];
      return null;
    }

    var cH = colByKey('h');
    var cT = colByKey('t');
    var cO = colByKey('o');

    if (prob.op === 'add') {
      if (!showTrade) {
        // Row A (top) + Row B (bottom)
        cols.forEach(function (c) {
          svg.appendChild(svgEl(doc, 'line', { x1: c.x + 8, y1: 118, x2: c.x + c.w - 8, y2: 118, stroke: '#cbd5e1', 'stroke-dasharray': '4 3', 'stroke-width': 1 }));
        });
        if (cH) {
          svg.appendChild(svgEl(doc, 'text', { x: cH.x + 10, y: 54, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, prob.ad.h + ' hundreds'));
          drawHundreds(doc, svg, cH.x + 12, 60, prob.ad.h, { cvdPalette: cvd });
          svg.appendChild(svgEl(doc, 'text', { x: cH.x + 10, y: 133, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, '+ ' + prob.bd.h + ' hundreds'));
          drawHundreds(doc, svg, cH.x + 12, 139, prob.bd.h, { cvdPalette: cvd });
        }
        if (cT) {
          svg.appendChild(svgEl(doc, 'text', { x: cT.x + 10, y: 54, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, prob.ad.t + ' tens'));
          drawTens(doc, svg, cT.x + 12, 60, prob.ad.t, { cvdPalette: cvd });
          svg.appendChild(svgEl(doc, 'text', { x: cT.x + 10, y: 133, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, '+ ' + prob.bd.t + ' tens'));
          drawTens(doc, svg, cT.x + 12, 139, prob.bd.t, { cvdPalette: cvd });
        }
        if (cO) {
          svg.appendChild(svgEl(doc, 'text', { x: cO.x + 10, y: 54, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, prob.ad.o + ' ones'));
          drawOnes(doc, svg, cO.x + 12, 62, prob.ad.o, { cvdPalette: cvd });
          svg.appendChild(svgEl(doc, 'text', { x: cO.x + 10, y: 133, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, '+ ' + prob.bd.o + ' ones'));
          drawOnes(doc, svg, cO.x + 12, 141, prob.bd.o, { cvdPalette: cvd });
        }
      } else {
        // After 10-for-1 trade: highlight newly traded ten rod / hundred flat
        if (cH) {
          svg.appendChild(svgEl(doc, 'text', { x: cH.x + 10, y: 56, 'font-size': 12, 'font-weight': 700, fill: cH.color }, plural(prob.rd.h, 'hundred', 'hundreds') + (prob.needsTensRegroup ? ' (+1 traded)' : '')));
          drawHundreds(doc, svg, cH.x + 12, 68, prob.rd.h, { highlightLast: prob.needsTensRegroup ? 1 : 0, cvdPalette: cvd });
        }
        if (cT) {
          svg.appendChild(svgEl(doc, 'text', { x: cT.x + 10, y: 56, 'font-size': 12, 'font-weight': 700, fill: cT.color }, plural(prob.rd.t, 'ten', 'tens') + (prob.needsOnesRegroup ? ' (+1 traded)' : '')));
          drawTens(doc, svg, cT.x + 12, 68, prob.rd.t, { highlightLast: prob.needsOnesRegroup ? 1 : 0, cvdPalette: cvd });
        }
        if (cO) {
          svg.appendChild(svgEl(doc, 'text', { x: cO.x + 10, y: 56, 'font-size': 12, 'font-weight': 700, fill: cO.color }, plural(prob.rd.o, 'one', 'ones') + (prob.needsOnesRegroup ? ' (10 traded →)' : '')));
          drawOnes(doc, svg, cO.x + 12, 70, prob.rd.o, { cvdPalette: cvd });
        }
      }
    } else {
      // Subtraction
      if (!showTrade) {
        if (cH) {
          svg.appendChild(svgEl(doc, 'text', { x: cH.x + 10, y: 56, 'font-size': 12, 'font-weight': 700, fill: cH.color }, 'Start: ' + prob.ad.h + '  (take away ' + prob.bd.h + ')'));
          drawHundreds(doc, svg, cH.x + 12, 68, prob.ad.h, { cvdPalette: cvd });
        }
        if (cT) {
          svg.appendChild(svgEl(doc, 'text', { x: cT.x + 10, y: 56, 'font-size': 12, 'font-weight': 700, fill: cT.color }, 'Start: ' + prob.ad.t + '  (take away ' + prob.bd.t + ')'));
          drawTens(doc, svg, cT.x + 12, 68, prob.ad.t, { cvdPalette: cvd });
        }
        if (cO) {
          svg.appendChild(svgEl(doc, 'text', { x: cO.x + 10, y: 56, 'font-size': 12, 'font-weight': 700, fill: cO.color }, 'Start: ' + prob.ad.o + '  (take away ' + prob.bd.o + ')'));
          drawOnes(doc, svg, cO.x + 12, 70, prob.ad.o, { cvdPalette: cvd });
        }
      } else {
        // Regrouped starting blocks with subtracted blocks crossed out
        if (cH) {
          svg.appendChild(svgEl(doc, 'text', { x: cH.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cH.color }, prob.work.h + ' − ' + prob.bd.h + (revealAnswer ? (' = ' + prob.rd.h + ' left') : '')));
          drawHundreds(doc, svg, cH.x + 12, 68, prob.work.h, { crossCount: prob.bd.h, cvdPalette: cvd });
        }
        if (cT) {
          svg.appendChild(svgEl(doc, 'text', { x: cT.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cT.color }, prob.work.t + ' − ' + prob.bd.t + (revealAnswer ? (' = ' + prob.rd.t + ' left') : '')));
          drawTens(doc, svg, cT.x + 12, 68, prob.work.t, { crossCount: prob.bd.t, highlightLast: prob.needsTensRegroup ? 10 : 0, cvdPalette: cvd });
        }
        if (cO) {
          svg.appendChild(svgEl(doc, 'text', { x: cO.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cO.color }, prob.work.o + ' − ' + prob.bd.o + (revealAnswer ? (' = ' + prob.rd.o + ' left') : '')));
          drawOnes(doc, svg, cO.x + 12, 70, prob.work.o, { crossCount: prob.bd.o, highlightLast: prob.needsOnesRegroup ? 10 : 0, cvdPalette: cvd });
        }
      }
    }

    // Bottom status bar inside SVG
    var bannerText = '';
    if (!showTrade) {
      bannerText = prob.op === 'add'
        ? ('Starting blocks for ' + prob.expr + '  |  Press "Show 10-for-1 trade" to regroup any column >= 10')
        : ('Starting blocks for ' + prob.a + '  |  Press "Show 10-for-1 trade" to regroup and cross out ' + prob.b);
    } else if (revealAnswer) {
      bannerText = 'After regrouping: ' + prob.equation + '  (' + prob.regroupTag + ')';
    } else {
      bannerText = prob.regroupTag + ' shown! Count the remaining blocks in each column to find the answer.';
    }

    var bFill = cvd ? (showTrade ? '#D6F5EB' : '#FFF4D6') : (showTrade ? '#d1fae5' : '#fef3c7');
    var bStroke = cvd ? (showTrade ? OKABE_ITO.green : OKABE_ITO.orange) : (showTrade ? '#047857' : '#d97706');
    var bText = cvd ? (showTrade ? '#004D38' : '#5C3800') : (showTrade ? '#065f46' : '#78350f');
    var bannerAttrs = {
      x: 14, y: H - 40, width: W - 28, height: 28, rx: 7,
      fill: bFill, stroke: bStroke, 'stroke-width': cvd ? 1.8 : 1.2
    };
    if (cvd && !showTrade) bannerAttrs['stroke-dasharray'] = '5 2';
    svg.appendChild(svgEl(doc, 'rect', bannerAttrs));
    svg.appendChild(svgEl(doc, 'text', {
      x: W / 2, y: H - 22, 'text-anchor': 'middle', 'font-size': 12.2, 'font-weight': 700,
      fill: bText
    }, bannerText));

    return svg;
  }

  function buildPlaceValueFormLines(problems) {
    var list = Array.isArray(problems) ? problems : [];
    var lines = list.map(function (p) {
      var ans = p.answer;
      var cands = [];
      // Diagnostic distractors targeting authentic regrouping misconceptions!
      if (p.op === 'add') {
        if (p.needsOnesRegroup) cands.push(ans - 10); // forgot to carry 1 ten
        if (p.needsTensRegroup) cands.push(ans - 100); // forgot to carry 1 hundred
        cands.push(ans + 10);
        cands.push(ans + 1);
        cands.push(ans - 1);
        cands.push(ans + 2);
      } else {
        if (p.needsOnesRegroup) {
          cands.push(ans + 10); // forgot to subtract the borrowed ten
          // Reversing ones subtraction bug (|aO - bO| instead of borrowing)
          var bug = (p.ad.h - p.bd.h) * 100 + (p.ad.t - p.bd.t) * 10 + Math.abs(p.ad.o - p.bd.o);
          if (bug >= 0 && bug !== ans) cands.push(bug);
        }
        if (p.needsTensRegroup) cands.push(ans + 100);
        cands.push(ans - 10);
        cands.push(ans + 1);
        cands.push(ans - 1);
        cands.push(ans + 2);
      }
      var distractors = [];
      for (var i = 0; i < cands.length && distractors.length < 3; i++) {
        var v = cands[i];
        if (Number.isFinite(v) && v >= 0 && v !== ans && distractors.indexOf(v) < 0) {
          distractors.push(v);
        }
      }
      var step = 3;
      while (distractors.length < 3) {
        var fallback = ans + step;
        if (distractors.indexOf(fallback) < 0) distractors.push(fallback);
        step += 1;
      }
      return 'Solve ' + p.a + ' ' + (p.op === 'add' ? '+' : '-') + ' ' + p.b + ' (regroup if needed). | *' + ans + ' | ' + distractors.join(' | ');
    });
    return mathDI ? mathDI.balanceAnswers(lines) : lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, "Place Value Quick Check"); }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Place Value Exit Ticket"); }

  function normalizeFirmUpStore(raw) {
    var base = { kind: FIRMUP_KIND, version: 1, moveOnDays: 2, items: {} };
    if (!raw || typeof raw !== 'object') return base;
    base.moveOnDays = Math.max(1, Math.min(3, Math.round(Number(raw.moveOnDays) || 2)));
    var src = raw.items && typeof raw.items === 'object' ? raw.items : {};
    Object.keys(src).forEach(function (k) {
      var r = src[k];
      if (!r || typeof r !== 'object') return;
      var prob = analyzePlaceValueProblem(r.a, r.op, r.b);
      if (!prob) return;
      var days = Array.isArray(r.cleanDays) ? r.cleanDays.map(function (d) { return cleanStr(d, 20); }).filter(Boolean) : [];
      base.items[prob.id] = {
        a: prob.a,
        op: prob.op,
        b: prob.b,
        equation: prob.expr,
        cleanDays: days.slice(-5),
          lastMiss: /^\d{4}-\d{2}-\d{2}$/.test(r.lastMiss) ? r.lastMiss : '',
        active: r.active !== false
      };
    });
    return base;
  }

  function activeFirmUpEntries(store) {
    var norm = normalizeFirmUpStore(store);
    var out = [];
    Object.keys(norm.items).forEach(function (k) {
      var r = norm.items[k];
      if (!r.active) return;
      var p = analyzePlaceValueProblem(r.a, r.op, r.b);
      if (p) out.push(p);
    });
    return out;
  }

  function mergeFirmUpStores(currentStore, incomingStore) {
    var base = normalizeFirmUpStore(currentStore);
    var inc = normalizeFirmUpStore(incomingStore);
    if (incomingStore && typeof incomingStore === 'object' && incomingStore.moveOnDays) base.moveOnDays = inc.moveOnDays;
    Object.keys(inc.items).forEach(function (k) {
      var inItem = inc.items[k];
      if (!base.items[k]) {
        base.items[k] = inItem;
      } else {
        var mergedDays = Array.from(new Set((base.items[k].cleanDays || []).concat(inItem.cleanDays || []))).sort().slice(-5);
        base.items[k] = Object.assign({}, base.items[k], {
          cleanDays: mergedDays,
          lastMiss: base.items[k].lastMiss || inItem.lastMiss,
          active: mergedDays.length >= base.moveOnDays ? false : (base.items[k].active || inItem.active)
        });
      }
    });
    return base;
  }

  function exportFirmUpStoreJson(store) {
    return JSON.stringify(normalizeFirmUpStore(store), null, 2) + '\n';
  }

  function applyOutcomesToFirmUp(store, outcomes, opts) {
    var o = opts || {};
    var day = o.day || todayIso();
    var next = normalizeFirmUpStore(store);
    if (o.moveOnDays) next.moveOnDays = Math.max(1, Math.min(3, Math.round(Number(o.moveOnDays) || 2)));
    (Array.isArray(outcomes) ? outcomes : []).forEach(function (item) {
      if (!item || !item.entry) return;
      var p = item.entry;
      var existing = next.items[p.id];
      if (!item.firstTryCorrect) {
        next.items[p.id] = { a: p.a, op: p.op, b: p.b, equation: p.expr, cleanDays: [], lastMiss: day, active: true };
      } else if (existing && existing.active) {
        if (existing.cleanDays.indexOf(day) < 0) existing.cleanDays.push(day);
        if (existing.cleanDays.length >= next.moveOnDays) existing.active = false;
      }
    });
    return next;
  }

  function createPlaceValueSession(problems, opts) {
    return mathDI.createModelSession(problems, opts, {
      model: 'expand', guided: 'model', control: 'trade',
      parseLearners: parseLearnerCodes, gap: RECHECK_GAP
    });
  }

  function csvCell(v) { return CORE.csvCell(v); }

  function buildPlaceValueResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learners);
    var outcomes = Array.isArray(sum.outcomes) ? sum.outcomes : [];
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var duration = Math.max(1, Number(sum.durationSec) || 60);
    var title = cleanStr(o.title || 'Place Value & Regrouping', 80);
    var baseSessId = 'placeval-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'placeval-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];

    learners.forEach(function (code, li) {
      var sid = learners.length > 1 ? (baseSessId + '-s' + (li + 1)) : baseSessId;
      outcomes.forEach(function (item, idx) {
        var p = item.entry;
        var stGot = item.studentMarks && Object.prototype.hasOwnProperty.call(item.studentMarks, code)
          ? !!item.studentMarks[code]
          : !!item.firstTryCorrect;
        var response = item.byLearner && item.byLearner[code];
        var finalRight = response ? response.finalGotIt : stGot || item.recheckCorrect === true;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'place-value-studio', 'practice', code,
          started, finished, duration,
          idx + 1, 'manip_base_ten-' + String(idx + 1).padStart(2, '0'), 'manip_base_ten', 'Place Value & Regrouping Studio', '1',
          p.expr, p.regroupTag,
          String(p.answer),
          finalRight ? '1' : '0',
          stGot ? '1' : '0',
          String(item.tries || 1),
          String(response ? response.timeMs : 0),
          'base10_regroup_studio' + (response ? ';' + mathDI.supports(response) : ''),
          stGot ? '' : 'firm_up'
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildPlaceValueWorksheetHtml(problems, opts) {
    var o = opts || {};
    var list = Array.isArray(problems) ? problems : [];
    var title = cleanStr(o.title || 'Place Value & Regrouping Base-10 Worksheet', 100);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;

    var cards = list.map(function (p, i) {
      var cols = p.hasHundreds ? '<th scope="col">Hundreds (100)</th><th scope="col">Tens (10)</th><th scope="col">Ones (1)</th>' : '<th scope="col">Tens (10)</th><th scope="col">Ones (1)</th>';
      var cells = p.hasHundreds ? '<td class="mat"></td><td class="mat"></td><td class="mat"></td>' : '<td class="mat"></td><td class="mat"></td>';
      return '<div class="card">' +
        '<p class="prob"><strong>' + (i + 1) + '.</strong> &nbsp; <span class="eq">' + escHtml(p.expr) + ' = ______</span> &nbsp; <span class="exp">(' + escHtml(p.expandedA) + ' &nbsp;' + escHtml(p.opSym) + '&nbsp; ' + escHtml(p.expandedB) + ')</span></p>' +
        '<table aria-label="Base-10 place value mat"><thead><tr>' + cols + '</tr></thead><tbody><tr>' + cells + '</tr></tbody></table>' +
        '<p class="q">Did you make a 10-for-1 trade? &nbsp; &#9744; Yes &nbsp;&nbsp; &#9744; No &nbsp;&nbsp; Explain: ______________________________________</p>' +
        '</div>';
    }).join('\n');

    var keys = list.map(function (p, i) {
      return '<li><strong>' + (i + 1) + '. ' + escHtml(p.equation) + '</strong> (' + escHtml(p.regroupTag) + ') — ' + escHtml(p.tradeStep) + '</li>';
    }).join('\n');

    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] .card{border:2px solid #0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .mat{border:2px dashed #D55E00;background:#FFFDF7}' +
        ':root[data-cvd-palette="okabe-ito"] .key{border-top:2px dashed #009E73}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.9rem;color:#333;margin:0 0 14px}' +
      '.card{border:1.5px solid #333;border-radius:10px;padding:12px 14px;margin-bottom:14px;page-break-inside:avoid}' +
      '.prob{margin:0 0 8px}.eq{font-size:1.25rem;font-weight:800}.exp{font-size:.9rem;color:#333}' +
      'table{width:100%;border-collapse:collapse;margin-bottom:8px}th,td{border:1px solid #333;padding:6px;text-align:center}' +
      'th{background:#eef3f1;font-size:.9rem}.mat{height:76px}.q{margin:0;font-size:.92rem}' +
      '.key{margin-top:24px;border-top:2px dashed #333;padding-top:12px;page-break-before:always}ol{padding-left:1.3rem}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,table,th,td,article,section,div{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div{border-color:#000;background:#fff;color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name(s):</strong> ' + escHtml(learners) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Draw squares (100), rods (10), and dots (1). Circle any group of 10 you trade!</p>\n' +
      cards + '\n' +
      '<div class="key"><h2>Teacher Key &amp; Regrouping Script</h2><ol>\n' + keys + '\n</ol></div>\n' +
      '<p class="meta">AlloFlow Packets · Printable Base-10 Place-Value Mat · Zero scripts · Zero AI.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function copyOrDownloadFormLines(doc, win, linesText, count, statusEl) {
    if (!linesText) {
      if (statusEl) statusEl.textContent = 'Enter at least one problem first.';
      return;
    }
    var doneMsg = 'Copied ' + count + ' auto-graded Google Form questions — paste into Google Drive & Forms Delivery (packets-drive.html) to build a quiz.';
    copyTextOffline(doc, win, linesText, function () {
      if (statusEl) statusEl.textContent = doneMsg;
    }, function () {
      downloadBlob(doc, win, 'Packets-place-value-form-quiz-' + todayIso() + '.txt', linesText + '\n', 'text/plain;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded Google Form quiz lines (.txt) — paste into packets-drive.html.';
    });
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('pv-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var initialPreset = CORE && CORE.initialStudioPreset
      ? CORE.initialStudioPreset(PRESETS, win.location && win.location.hash) : PRESETS[0];
    var presetSel = $('pv-preset');
    var langSel = $('pv-home-lang');
    var firmUpStore = normalizeFirmUpStore(null);
    var session = null;
    var lastSummary = null;
    var activeTitle = PRESETS[0].title;
    var waitTimer = null;
    var pendingGroupMarks = {};
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('pv-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'pv-sr-status';
        node.className = 'sr-only';
        node.setAttribute('role', 'status');
        node.setAttribute('aria-live', 'polite');
        node.setAttribute('aria-atomic', 'true');
        doc.body.appendChild(node);
      }
      return node;
    }

    function announce(msg) {
      var text = msg == null ? '' : String(msg);
      var sr = ensureSrStatus();
      if (sr) sr.textContent = text;
    }

    function applyCvdPalette(on) {
      cvdPalette = !!on;
      if (doc && doc.documentElement) {
        if (cvdPalette) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
        else doc.documentElement.removeAttribute('data-cvd-palette');
      }
      var btn = $('pv-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('pv-cvd-toggle')) return $('pv-cvd-toggle');
      var host = ($('pv-board-toggle') && $('pv-board-toggle').parentNode) || $('pv-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'pv-cvd-toggle';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      btn.addEventListener('click', function () {
        applyCvdPalette(!cvdPalette);
        if (session && !session.done()) renderLive();
        announce(cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
      });
      host.appendChild(btn);
      applyCvdPalette(cvdPalette);
      return btn;
    }

    ensureSrStatus();
    mountCvdToggle();

    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      presetSel.appendChild(opt);
    });
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom place-value problems (edit below)';
    presetSel.appendChild(customOpt);

    if (win.AlloPacketStationBilingual && Array.isArray(win.AlloPacketStationBilingual.ALL_LANGUAGES)) {
      win.AlloPacketStationBilingual.ALL_LANGUAGES.forEach(function (code) {
        if (code === 'en') return;
        var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
          ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
        var opt = doc.createElement('option');
        opt.value = code;
        opt.textContent = pack && pack.nativeName ? (pack.nativeName + ' (' + (pack.name || code) + ')') : code;
        langSel.appendChild(opt);
      });
    }

    // Consume #learners= fragment cleanly and scrub immediately
    try {
      var hash = String((win.location && win.location.hash) || '');
      var m = hash.match(/(?:^|[#&])learners=([^&]+)/i);
      if (m && m[1]) {
        var decoded = decodeURIComponent(m[1]).replace(/[+]/g, ' ');
        var codes = parseLearnerCodes(decoded);
        if (codes.length && !(codes.length === 1 && codes[0] === 'SmallGroup')) {
          $('pv-learner').value = codes.join(', ');
        }
        if (win.history && typeof win.history.replaceState === 'function') {
          win.history.replaceState(null, '', win.location.pathname + win.location.search);
        }
      }
    } catch (_) {}

    function loadLocalFirmUp() {
      try {
        var raw = win.localStorage && win.localStorage.getItem(LOCAL_KEY);
        if (raw) {
          firmUpStore = normalizeFirmUpStore(safeParseJson(raw));
          if ($('pv-remember-firmup')) $('pv-remember-firmup').checked = true;
        }
      } catch (_) {}
      renderFirmUpBanner();
    }

    function persistFirmUpIfOptedIn() {
      if (!$('pv-remember-firmup') || !$('pv-remember-firmup').checked) return;
      try {
        if (win.localStorage) win.localStorage.setItem(LOCAL_KEY, JSON.stringify(firmUpStore));
      } catch (_) {}
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('pv-firmup-banner');
      if (!box) return;
      if (!active.length) { box.hidden = true; return; }
      box.hidden = false;
      $('pv-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' problem)' : ' problems)');
      $('pv-firmup-list').textContent = active.map(function (p) { return p.expr; }).join(' · ');
      if ($('pv-move-days')) $('pv-move-days').value = String(firmUpStore.moveOnDays || 2);
    }

    function updateProblemsHint() {
      var list = parsePlaceValueLines($('pv-problems').value);
      var regroupCount = list.filter(function (p) { return p.needsOnesRegroup || p.needsTensRegroup; }).length;
      $('pv-problems-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' problem ready' : ' problems ready') + ' (' + regroupCount + ' requiring 10-for-1 regrouping).')
        : 'Enter at least one problem like 27 + 15 or 42 - 17 (sums up to 999).';
    }

    function applyPreset(id) {
      var found = PRESETS.find(function (p) { return p.id === id; });
      if (!found) return;
      activeTitle = found.title;
      $('pv-problems').value = found.lines.join('\n');
      updateProblemsHint();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') {
        applyPreset(presetSel.value);
        announce('Loaded preset: ' + activeTitle + '.');
      }
    });
    $('pv-problems').addEventListener('input', function () {
      presetSel.value = '__custom__';
      updateProblemsHint();
    });

    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && $('pv-custom-builder') && $('pv-gen-build') && $('pv-gen-next')) {
      var pvGenSeed = 20261218;
      var runPvGen = function (nextVar) {
        if (nextVar) pvGenSeed += 1;
        var res = diBuilder.buildPlaceValueProblems({
          op: $('pv-gen-op') ? $('pv-gen-op').value : 'mix',
          digits: $('pv-gen-digits') ? $('pv-gen-digits').value : '2d',
          regroupMode: $('pv-gen-mode') ? $('pv-gen-mode').value : 'ones-regroup',
          count: $('pv-gen-count') ? $('pv-gen-count').value : 6,
          seed: pvGenSeed
        });
        if (!res || !Array.isArray(res.lines) || !res.lines.length) {
          if ($('pv-gen-status')) $('pv-gen-status').textContent = 'Could not build problems with those settings. Try 3-digit or mixed operations.';
          return;
        }
        presetSel.value = '__custom__';
        activeTitle = 'Custom place-value set';
        $('pv-problems').value = res.lines.join('\n');
        $('pv-problems').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('pv-gen-status')) $('pv-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom place-value problems: ' + res.summary);
      };
      $('pv-gen-build').addEventListener('click', function () { pvGenSeed = 20261218; runPvGen(false); });
      $('pv-gen-next').addEventListener('click', function () { runPvGen(true); });
    }
    if ($('pv-move-days')) {
      $('pv-move-days').addEventListener('change', function () {
        firmUpStore.moveOnDays = Math.max(1, Math.min(3, Number($('pv-move-days').value) || 2));
        persistFirmUpIfOptedIn();
      });
    }

    $('pv-load-firmup').addEventListener('click', function () { $('pv-firmup-file').click(); });
    $('pv-firmup-file').addEventListener('change', function () {
      var f = $('pv-firmup-file').files && $('pv-firmup-file').files[0];
      $('pv-firmup-file').value = '';
      if (!f) return;
      var sh = typeof window !== 'undefined' ? window.AlloPacketStudioHelpers : null;
      var withinLimit = (sh && typeof sh.isFileWithinLimit === 'function')
        ? sh.isFileWithinLimit(f, 2 * 1024 * 1024)
        : (typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
      if (!withinLimit) { $('pv-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
      f.text().then(function (txt) {
        var parsed = safeParseJson(txt);
        if (!parsed || parsed.kind !== FIRMUP_KIND) {
          $('pv-setup-status').textContent = 'That file is not a Place Value Studio firm-up (.json) file.';
          return;
        }
        firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
        renderFirmUpBanner();
        $('pv-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' waiting firm-up problem(s)).';
      }, function () { $('pv-setup-status').textContent = 'Could not read that firm-up file.'; });
    });

    presetSel.value = initialPreset.id;
    applyPreset(initialPreset.id);
    loadLocalFirmUp();

    function stopWaitTimer() {
      if (waitTimer) { clearInterval(waitTimer); waitTimer = null; }
      $('pv-wait-wrap').hidden = true;
      $('pv-wait-bar').value = 0;
    }
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopWaitTimer);

    function startWaitTimer() {
      stopWaitTimer();
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, 5000) : 5000;
      if (waitMs <= 0) { $('pv-wait-wrap').hidden = true; return; }
      var start = Date.now();
      $('pv-wait-wrap').hidden = false;
      $('pv-wait-bar').max = waitMs;
      $('pv-wait-bar').value = 0;
      waitTimer = setInterval(function () {
        var elapsed = Math.min(waitMs, Date.now() - start);
        $('pv-wait-bar').value = elapsed;
        if (elapsed >= waitMs) { clearInterval(waitTimer); waitTimer = null; }
      }, 100);
    }

    function resetGroupMarks() {
      pendingGroupMarks = {};
      if (!session) return;
      session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
    }

    function renderGroupChips(visible) {
      var grid = $('pv-group-marks');
      grid.replaceChildren();
      if (!visible || !session || session.learners().length <= 1) {
        grid.hidden = true;
        return;
      }
      grid.hidden = false;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'pv-student-chip';
        mathDI.groupButton(btn, code, pendingGroupMarks, session);
        grid.appendChild(btn);
      });
    }

    function renderBilingualBar(ph) {
      var bar = $('pv-bilingual-bar');
      var code = langSel.value;
      if (!code || !win.AlloPacketStationBilingual) { bar.hidden = true; return; }
      var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
        ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
      if (!pack) { bar.hidden = true; return; }
      bar.hidden = false;
      bar.setAttribute('dir', (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr');
      var s = pack.strings || {};
      var line = ph === 'expand'
        ? (s.intro || s.directions_heading || pack.startLine || 'Look at each place value carefully.')
        : (ph === 'model' ? (s.show_worked_example || s.show_how || s.intro || 'Count tens and ones together.')
          : (ph === 'fix' ? (s.try_again || s.missed || s.intro || 'Try again together.')
            : (s.intro_check || s.check || s.intro || 'Write your answer and explain your trade.')));
      bar.textContent = (pack.nativeName ? pack.nativeName + ': ' : '') + line;
    }

    function renderLive() {
      if (!session) return;
      if (session.done()) { finishSession(); return; }
      var item = session.current();
      var prob = item.entry;
      var ph = session.phase();
      var rev = session.revealed();
      var independent = ph === 'check' && !rev && !session.hintShown();
      var showTrade = session.tradeShown();
      var isMulti = session.learners().length > 1;

      $('pv-progress').textContent = (session.turnIndex() + 1) + ' of ' + session.totalTurns();
      $('pv-tag').textContent = independent && !item.isRecheck && !item.isFirmUp ? 'Your turn' : item.isRecheck ? 'Delayed return' : (item.isFirmUp ? '1-min firm-up' : prob.regroupTag);
      $('pv-expr-text').textContent = prob.expr;

      var ansBox = $('pv-ans-box');
      ansBox.textContent = rev ? String(prob.answer) : '?';
      ansBox.classList.toggle('pv-ans-revealed', rev);

      $('pv-expanded-box').hidden = independent;
      $('pv-expanded-box').textContent = independent ? '' : 'Expanded form:  (' + prob.expandedA + ')  ' + prob.opSym + '  (' + prob.expandedB + ')';
      $('pv-cue-box').hidden = independent;
      $('pv-cue-box').textContent = independent ? '' : rev ? prob.proof : prob.cue;

      var visWrap = $('pv-visual');
      var pvWasOpen = !!visWrap.querySelector('details.math-model-table-disclosure[open]');
      visWrap.replaceChildren();
      if (ph === 'model' || (ph === 'check' && !independent) || ph === 'fix') {
        visWrap.hidden = false;
        visWrap.appendChild(buildPlaceValueChartSvg(doc, prob, showTrade ? 'trade' : 'setup', { revealAnswer: rev }));
        if (CORE && typeof CORE.mountVisualModelDisclosure === 'function') {
          var pvShowAns = rev || ph === 'fix';
          var pvHeaders = prob.hasHundreds ? ['Quantity', 'Hundreds', 'Tens', 'Ones'] : ['Quantity', 'Tens', 'Ones'];
          var pvRow = function (lbl, dObj) {
            return prob.hasHundreds ? [lbl, String(dObj.h), String(dObj.t), String(dObj.o)] : [lbl, String(dObj.t), String(dObj.o)];
          };
          var pvRows = [
            pvRow('First number (' + prob.a + ')', prob.ad),
            pvRow('Second number (' + prob.b + ')', prob.bd)
          ];
          if (showTrade && prob.work) {
            pvRows.push(pvRow('After 10-for-1 trade', prob.work));
          }
          pvRows.push(pvShowAns
            ? pvRow('Result (' + prob.answer + ')', prob.rd)
            : (prob.hasHundreds ? ['Result', 'Hidden until Reveal', '—', '—'] : ['Result', 'Hidden until Reveal', '—']));
          CORE.mountVisualModelDisclosure(doc, visWrap, {
            kind: 'place-value-base10',
            caption: 'Base-10 place-value blocks for ' + String(prob.expr || ''),
            summary: 'Base-10 chart for ' + String(prob.expr || '') + ' (' + (showTrade ? 'showing 10-for-1 trade' : 'starting blocks') + '). ' + (pvShowAns ? ('Result: ' + prob.answer + '.') : 'Result hidden until Reveal.'),
            headers: pvHeaders,
            rows: pvRows
          }, pvWasOpen);
        }
      } else {
        visWrap.hidden = true;
      }

      renderBilingualBar(ph);
      $('pv-correction').hidden = ph !== 'fix';
      if ($('pv-undo')) $('pv-undo').hidden = !session.canUndo();

      var tradeBtn = $('pv-toggle-trade');
      tradeBtn.hidden = !(ph === 'model' || ph === 'check');
      tradeBtn.textContent = showTrade ? 'Show starting blocks (V)' : 'Show 10-for-1 trade (V)';

      if (ph === 'expand') {
        stopWaitTimer(); renderGroupChips(false);
        $('pv-step-label').textContent = 'Step 1 · Decompose & Check Regrouping (I do)';
        $('pv-prompt').textContent = 'Read the expanded form aloud. Ask students: Do we need a 10-for-1 trade in the ones or tens place?';
        $('pv-next-phase').hidden = false; $('pv-next-phase').textContent = 'Model with Base-10 chart (Space)';
        $('pv-reveal').hidden = true; $('pv-got-it').hidden = true; $('pv-not-yet').hidden = true;
        $('pv-save-group-turn').hidden = true;
      } else if (ph === 'model') {
        stopWaitTimer(); renderGroupChips(false);
        $('pv-step-label').textContent = 'Step 2 · Base-10 Place-Value Chart & Trade (We do)';
        $('pv-prompt').textContent = showTrade
          ? 'Trace the 10-for-1 trade together before solving.'
          : 'Inspect the starting Base-10 blocks, then press "Show 10-for-1 trade (V)" together.';
        $('pv-next-phase').hidden = false; $('pv-next-phase').textContent = 'Solve on boards (Space)';
        $('pv-reveal').hidden = true; $('pv-got-it').hidden = true; $('pv-not-yet').hidden = true;
        $('pv-save-group-turn').hidden = true;
      } else if (ph === 'check') {
        $('pv-step-label').textContent = item.isRecheck ? 'Delayed return · Solve & Explain (You do)' : 'Step 3 · Solve & Explain (You do)';
        $('pv-prompt').textContent = rev ? 'Answer and regrouping proof revealed. Mark Got it or Not yet.' : 'Students solve on boards and explain any 10-for-1 trade.';
        $('pv-next-phase').hidden = true;
        $('pv-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('pv-got-it').hidden = false; $('pv-got-it').textContent = 'All Got it (G)';
          $('pv-not-yet').hidden = true;
          $('pv-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('pv-got-it').hidden = false; $('pv-got-it').textContent = 'Got it (G)';
          $('pv-not-yet').hidden = false;
          $('pv-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('pv-step-label').textContent = 'Correction · Fix a regrouping error right away';
        $('pv-prompt').textContent = 'Walk through each place-value column starting with ones.';
        $('pv-fix-trade').textContent = prob.tradeStep;
        $('pv-fix-equation').textContent = prob.equation;
        $('pv-next-phase').hidden = true; $('pv-reveal').hidden = true;
        $('pv-got-it').hidden = true; $('pv-not-yet').hidden = true;
        $('pv-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'pv', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
      doc.body.classList.remove('pv-board-mode');
      if ($('pv-board-toggle')) $('pv-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      if (mathDI) mathDI.renderEvidence(doc, 'pv', lastSummary);
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('pv-live').hidden = true;
      $('pv-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('pv-done'), { block: 'start' });
      var total = lastSummary.outcomes.length;
      $('pv-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' place-value problem' : ' place-value problems') + ' (' + activeTitle + '). Save the CSV for Add up results, print the Base-10 worksheet, or copy Google Form quiz lines.';
      announce('Place-value lesson complete. Taught ' + total + (total === 1 ? ' problem.' : ' problems.'));
      var stats = $('pv-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Corrected on return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'pv-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('pv-still-box').hidden = false;
        $('pv-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.entry.expr; }).join(' · ');
      } else {
        $('pv-still-box').hidden = true;
      }
      if ($('pv-done-lesson-block')) {
        $('pv-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('pv-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('pv-group-breakdown'), lastSummary, {
          studioPage: 'packets-place-value-teach.html',
          labelOf: function (e) { return e ? (e.expr || e.raw || '') : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Place-Value Exit Ticket', buildPlaceValueFormLines(entries)); }
        });
      }
      $('pv-done-status').textContent = '';
    }

    $('pv-start').addEventListener('click', function () {
      var list = parsePlaceValueLines($('pv-problems').value);
      var useFirmUp = $('pv-include-firmup') && $('pv-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!list.length && !useFirmUp.length) {
        $('pv-setup-status').textContent = 'Enter at least one problem (e.g., 27 + 15 or 42 - 17) first.';
        return;
      }
      var sel = PRESETS.find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Place Value & Regrouping';
      session = createPlaceValueSession(list, { firmUpEntries: useFirmUp, firmUpStore: firmUpStore, day: todayIso(), learners: parseLearnerCodes($('pv-learner').value) });
      resetGroupMarks();
      $('pv-setup-status').textContent = '';
      $('pv-setup').hidden = true;
      $('pv-done').hidden = true;
      $('pv-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('pv-live'), { block: 'start' });
      announce('Started live place-value lesson: ' + activeTitle + '.');
    });

    function downloadSheet(list, statusEl) {
      var entries = list && list.length ? list : parsePlaceValueLines($('pv-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var html = buildPlaceValueWorksheetHtml(entries, { title: activeTitle, learners: $('pv-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-place-value-mat-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (printable Base-10 place-value mat & key).';
      announce('Downloaded printable place-value worksheet ' + name + '.');
    }
    $('pv-print-sheet').addEventListener('click', function () { downloadSheet(null, $('pv-setup-status')); });
    $('pv-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('pv-done-status')); });
    if ($('pv-done-family-note')) {
      $('pv-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parsePlaceValueLines($('pv-problems').value);
        var name = 'Packets-place-value-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Place Value & Regrouping',
          items: entries.map(function (p) { return { primary: p.equation, secondary: p.regroupTag }; }),
          homeTip: 'Ask your child to teach YOU how they decided whether to trade 10 ones for 1 ten (or 1 ten for 10 ones)!',
          homeLang: langSel ? String(langSel.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('pv-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }

    function openDriveForm(list, statusEl) {
      var entries = list && list.length ? list : parsePlaceValueLines($('pv-problems').value);
      var href = buildDriveFormHandoffHref(activeTitle + ' Quick Check', buildPlaceValueFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('pv-open-form-drive')) $('pv-open-form-drive').addEventListener('click', function () { openDriveForm(null, $('pv-setup-status')); });
    if ($('pv-done-open-form')) $('pv-done-open-form').addEventListener('click', function () { openDriveForm(lastSummary && lastSummary.taughtEntries, $('pv-done-status')); });
    function openOfflineQuiz(list, statusEl, suffix) {
      var entries = list && list.length ? list : parsePlaceValueLines($('pv-problems').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), buildPlaceValueFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('pv-open-offline-quiz')) $('pv-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('pv-setup-status'), ' Exit Ticket'); });
    if ($('pv-done-offline-quiz')) $('pv-done-offline-quiz').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('pv-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
    });

    $('pv-copy-form-lines').addEventListener('click', function () {
      var list = parsePlaceValueLines($('pv-problems').value);
      copyOrDownloadFormLines(doc, win, buildPlaceValueFormLines(list), list.length, $('pv-setup-status'));
    });
    $('pv-done-copy-form').addEventListener('click', function () {
      var list = lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length
        ? lastSummary.taughtEntries : parsePlaceValueLines($('pv-problems').value);
      copyOrDownloadFormLines(doc, win, buildPlaceValueFormLines(list), list.length, $('pv-done-status'));
    });

    $('pv-toggle-trade').addEventListener('click', function () {
      if (!session) return;
      var shown = session.toggleTrade();
      renderLive();
      announce(shown ? 'Showing 10-for-1 regrouping trade.' : 'Showing starting Base-10 blocks.');
    });
    $('pv-next-phase').addEventListener('click', function () {
      if (!session) return;
      var nextPh = session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Moved to ' + (nextPh === 'model' ? 'Step 2: Base-10 place-value chart and trade.' : (nextPh === 'check' ? 'Step 3: Solve and explain.' : 'next step.')));
    });
    $('pv-reveal').addEventListener('click', function () {
      if (!session) return;
      session.reveal();
      var cur = session.current();
      renderLive();
      announce(cur && cur.entry ? ('Revealed answer: ' + cur.entry.equation + '.') : 'Revealed answer.');
    });
    $('pv-got-it').addEventListener('click', function () {
      if (!session) return;
      session.mark(true);
      resetGroupMarks();
      renderLive();
      announce('Marked Got it.');
    });
    $('pv-not-yet').addEventListener('click', function () {
      if (!session) return;
      session.mark(false);
      resetGroupMarks();
      renderLive();
      announce('Marked Not yet. Review regrouping steps.');
    });
    $('pv-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks);
      resetGroupMarks();
      renderLive();
      announce('Recorded small-group marks.');
    });
    $('pv-fix-continue').addEventListener('click', function () {
      if (!session) return;
      session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Continuing to next problem.');
    });
    if ($('pv-undo')) {
      $('pv-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('pv-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('pv-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('pv-board-mode');
      $('pv-live').hidden = true; $('pv-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('pv-setup'), { block: 'start' });
      announce('Returned to place-value setup.');
    });
    $('pv-teach-again').addEventListener('click', function () {
      $('pv-done').hidden = true; $('pv-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('pv-setup'), { block: 'start' });
      announce('Ready to choose another place-value deck.');
    });
    if ($('pv-reteach-missed')) {
      $('pv-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createPlaceValueSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('pv-learner').value)
        });
        resetGroupMarks();
        $('pv-done').hidden = true;
        $('pv-setup').hidden = true;
        $('pv-live').hidden = false;
        renderLive();
        scrollIntoViewRespectingMotion(win, $('pv-live'), { block: 'start' });
        announce('Started re-teach session for ' + missedEntries.length + ' missed problem(s).');
      });
    }
    CORE.mountShortcutToggle(doc, $('pv-board-toggle') && $('pv-board-toggle').parentNode, { toggleId: 'pv-board-toggle' });
    $('pv-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('pv-board-mode');
      $('pv-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('pv-text-size')) {
      $('pv-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('pv-text-lg');
        $('pv-text-size').setAttribute('aria-pressed', String(on));
        $('pv-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.pv-board-tools, .pv-controls, #pv-group-marks');
      if (!group || typeof group.querySelectorAll !== 'function') return false;
      var items = Array.prototype.filter.call(group.querySelectorAll('button, a[href]'), function (el) {
        return el && !el.hidden && !el.disabled && !el.closest('[hidden]');
      });
      var idx = items.indexOf(tgt);
      if (idx < 0 || items.length < 2) return false;
      var nextIdx = idx;
      if (key === 'arrowright') nextIdx = (idx + 1) % items.length;
      else if (key === 'arrowleft') nextIdx = (idx - 1 + items.length) % items.length;
      else if (key === 'home') nextIdx = 0;
      else if (key === 'end') nextIdx = items.length - 1;
      else return false;
      if (items[nextIdx] && typeof items[nextIdx].focus === 'function') items[nextIdx].focus();
      return true;
    }

    doc.addEventListener('keydown', function (ev) {
      if (ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      var tag = tgt && tgt.tagName;
      var k = String(ev.key || '').toLowerCase();

      if (k === 'escape' && doc.body.classList.contains('pv-board-mode')) { ev.preventDefault(); CORE.wireBoardEscapeFocus(doc, { toggleId: 'pv-board-toggle' }); return; }
      if (k === 'escape') {
        var openDetails = (tgt && typeof tgt.closest === 'function' && tgt.closest('details[open]')) || doc.querySelector('details[open]');
        if (openDetails) {
          ev.preventDefault();
          openDetails.open = false;
          var sumEl = openDetails.querySelector('summary');
          if (sumEl && typeof sumEl.focus === 'function') { try { sumEl.focus(); } catch (_) {} }
          announce('Closed panel.');
          return;
        }
        return;
      }

      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;

      if (k === 'arrowright' || k === 'arrowleft' || k === 'home' || k === 'end') {
        if (navigateControlGroup(tgt, k)) { ev.preventDefault(); return; }
      }

      if ($('pv-live').hidden || !session) return;
      var ph = session.phase();
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('pv-text-size')) { ev.preventDefault(); $('pv-text-size').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('pv-board-toggle').click(); return; }
      if (k === 'c' && $('pv-cvd-toggle')) { ev.preventDefault(); $('pv-cvd-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); } return; }
      if (k === 'v' && (ph === 'model' || ph === 'check')) { ev.preventDefault(); $('pv-toggle-trade').click(); return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'expand' || ph === 'model') { ev.preventDefault(); $('pv-next-phase').click(); }
        else if (ph === 'fix') { ev.preventDefault(); $('pv-fix-continue').click(); }
      } else if (k === 'r' && ph === 'check' && !session.revealed()) {
        ev.preventDefault(); $('pv-reveal').click();
      } else if (k === 'g' && ph === 'check') {
        ev.preventDefault(); $('pv-got-it').click();
      } else if (k === 'n' && ph === 'check') {
        ev.preventDefault(); $('pv-not-yet').click();
      }
    });

    function currentCsv() { return buildPlaceValueResultCsv(lastSummary, { title: activeTitle }); }
    $('pv-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-place-value-regrouping-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('pv-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved place-value results CSV ' + name + '.');
    });
    $('pv-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-place-value-regrouping-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('pv-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-place-value-regrouping-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('pv-save-firmup').addEventListener('click', function () {
      var name = 'Packets-placeval-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('pv-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problems).';
    });
  }

  function buildLessonBlockHandoffHref(learners) { return CORE.buildLessonBlockHandoffHref("place_value_regroup_20", learners); }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    PRESETS: PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    splitDigits: splitDigits,
    expandedForm: expandedForm,
    analyzePlaceValueProblem: analyzePlaceValueProblem,
    parsePlaceValueLines: parsePlaceValueLines,
    buildPlaceValueChartSvg: buildPlaceValueChartSvg,
    buildPlaceValueFormLines: buildPlaceValueFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createPlaceValueSession: createPlaceValueSession,
    buildPlaceValueResultCsv: buildPlaceValueResultCsv,
    buildPlaceValueWorksheetHtml: buildPlaceValueWorksheetHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketPlaceValueTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
