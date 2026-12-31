// AlloFlow Packets: On-Screen Balance-Scale Equations Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Explicit visual DI sequence for Grades 5-8 pre-algebra & linear equations:
//   Step 1: Identify the Inverse Operation (I do)
//   Step 2: Keep Both Pans Balanced on the SVG Scale (We do) — interactive inverse move (V)
//   Step 3: Solve for x & Check by Substitution (You do) — 5s board wait, Reveal x (R), Small-Group scoring
// Includes Undo (Z), delayed return, 2-day firm-up, printable balance-scale mat,
// 1-click Google Form Builder handoff, and standard alloflow-packet-result/1 CSV (manip_balance_scale).
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction) || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var FIRMUP_KIND = 'alloflow-balance-teach-firmup/1';
  var LOCAL_KEY = 'alloflow-balance-teach-firmup/1';
  var RECHECK_GAP = 2;
  var MAX_EQUATIONS = 20;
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
      id: 'one_step_add_sub',
      label: 'Grades 5–6: One-Step Additive Equations (x + a = b, x − a = b)',
      title: 'One-Step Additive Equations',
      lines: [
        'x + 5 = 12',
        'x + 8 = 15',
        'x - 4 = 9',
        'x - 7 = 6',
        '9 + x = 16'
      ]
    },
    {
      id: 'one_step_mul',
      label: 'Grades 6–7: One-Step Multiplicative Equations (ax = b)',
      title: 'One-Step Multiplicative Equations',
      lines: [
        '2x = 10',
        '3x = 12',
        '4x = 20',
        '5x = 15',
        '3x = 18'
      ]
    },
    {
      id: 'two_step_algebra',
      label: 'Grades 6–8: Two-Step Linear Equations (ax ± b = c)',
      title: 'Two-Step Linear Equations',
      lines: [
        '2x + 3 = 11',
        '3x + 2 = 14',
        '4x + 1 = 17',
        '2x - 3 = 9',
        '3x - 4 = 11'
      ]
    }
  ];

  var EXTENDED_PRESETS = [
    {
      id: 'extended_algebra_g78',
      label: 'Grades 7–8: Reversed, Negatives, Both Sides, Division & Distributive',
      title: 'Multi-Step & Extended Balance Equations',
      lines: [
        '11 = 2n + 3',
        'x + 7 = 3',
        '3x + 2 = x + 10',
        'x/3 + 2 = 7',
        '2(y + 3) = 14'
      ]
    }
  ];

  function allPresets() { return PRESETS.concat(EXTENDED_PRESETS); }

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 220); }
  function escHtml(v) { return CORE.escHtml(v); }
  function todayIso(now) { return CORE.todayIso(now); }
  function localIso(now) { return CORE.localIso(now); }
  function safeParseJson(raw) { return CORE.safeParseJson(raw); }
  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }
  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function parseLinearSide(sideRaw) {
    var s = String(sideRaw || '').replace(/−/g, '-').trim();
    if (!s) return null;

    // Distributive: k(v ± b) or k(b + v)
    var mDist = /^(\d+)\s*\(\s*([a-zA-Z])\s*([+-])\s*(\d+)\s*\)$/.exec(s);
    if (mDist) {
      var k = Number(mDist[1]), vName = mDist[2].toLowerCase(), bIn = mDist[3] === '-' ? -Number(mDist[4]) : Number(mDist[4]);
      if (k < 2 || k > 6 || Math.abs(bIn) > 15) return null;
      return { kind: 'distributive', varName: vName, outer: k, innerB: bIn, a: k, b: k * bIn, divisor: 1 };
    }

    // Division: v/d [± b]
    var mDiv = /^([a-zA-Z])\s*\/\s*(\d+)(?:\s*([+-])\s*(\d+))?$/.exec(s);
    if (mDiv) {
      var dv = mDiv[1].toLowerCase(), div = Number(mDiv[2]);
      var db = mDiv[4] ? (mDiv[3] === '-' ? -Number(mDiv[4]) : Number(mDiv[4])) : 0;
      if (div < 2 || div > 10 || Math.abs(db) > 20) return null;
      return { kind: 'division', varName: dv, divisor: div, a: 1 / div, b: db, outer: 1, innerB: 0 };
    }

    // Standard: [a]v [± b]
    var mStd = /^(-?\d*)\s*([a-zA-Z])(?:\s*([+-])\s*(\d+))?$/.exec(s);
    if (mStd) {
      var rawA = mStd[1];
      var coeff = rawA === '' ? 1 : (rawA === '-' ? -1 : Number(rawA));
      var bVal = mStd[4] ? (mStd[3] === '-' ? -Number(mStd[4]) : Number(mStd[4])) : 0;
      if (!Number.isFinite(coeff) || coeff === 0 || Math.abs(coeff) > 8 || Math.abs(bVal) > 40) return null;
      return { kind: 'linear', varName: mStd[2].toLowerCase(), a: coeff, b: bVal, divisor: 1, outer: 1, innerB: 0 };
    }

    // Reversed term order: b ± [a]v
    var mRev = /^(-?\d+)\s*([+-])\s*(\d*)\s*([a-zA-Z])$/.exec(s);
    if (mRev) {
      var b2 = Number(mRev[1]);
      var aMag = mRev[3] ? Number(mRev[3]) : 1;
      var coeff2 = mRev[2] === '-' ? -aMag : aMag;
      if (!Number.isFinite(coeff2) || coeff2 === 0 || Math.abs(coeff2) > 8 || Math.abs(b2) > 40) return null;
      return { kind: 'linear', varName: mRev[4].toLowerCase(), a: coeff2, b: b2, divisor: 1, outer: 1, innerB: 0 };
    }

    // Pure constant: ±c
    var mConst = /^(-?\d+)$/.exec(s);
    if (mConst) {
      var cVal = Number(mConst[1]);
      if (!Number.isFinite(cVal) || Math.abs(cVal) > 60) return null;
      return { kind: 'const', varName: '', a: 0, b: cVal, divisor: 1, outer: 1, innerB: 0 };
    }
    return null;
  }

  function formatSideExpr(side) {
    if (!side) return '0';
    var v = side.varName || 'x';
    if (side.kind === 'const') return side.b < 0 ? ('−' + (-side.b)) : String(side.b);
    if (side.kind === 'distributive') {
      return side.outer + '(' + v + (side.innerB >= 0 ? (' + ' + side.innerB) : (' − ' + (-side.innerB))) + ')';
    }
    if (side.kind === 'division') {
      var baseD = v + '/' + side.divisor;
      return side.b > 0 ? (baseD + ' + ' + side.b) : (side.b < 0 ? (baseD + ' − ' + (-side.b)) : baseD);
    }
    var ax = side.a === 1 ? v : (side.a === -1 ? ('−' + v) : ((side.a < 0 ? '−' + (-side.a) : String(side.a)) + v));
    return side.b > 0 ? (ax + ' + ' + side.b) : (side.b < 0 ? (ax + ' − ' + (-side.b)) : ax);
  }

  function fmtSigned(n) {
    return n < 0 ? ('−' + (-n)) : String(n);
  }

  function analyzeEquation(rawLine) {
    var line = cleanStr(rawLine, 80).replace(/−/g, '-');
    if (!line) return null;
    var eqParts = line.split('=');
    if (eqParts.length !== 2) return null;
    var L = parseLinearSide(eqParts[0]);
    var R = parseLinearSide(eqParts[1]);
    if (!L || !R) return null;
    if (L.kind === 'const' && R.kind === 'const') return null;
    if (L.varName && R.varName && L.varName !== R.varName) return null;

    var varName = L.varName || R.varName || 'x';
    var reversed = L.kind === 'const' && R.kind !== 'const';
    var hasBothSides = L.kind !== 'const' && R.kind !== 'const';
    var isDivision = L.kind === 'division' || R.kind === 'division';
    var isDistributive = L.kind === 'distributive' || R.kind === 'distributive';
    if (hasBothSides && (isDivision || isDistributive)) return null;

    var varSide = reversed ? R : L;
    var constSide = reversed ? L : R;
    var a = 0, b = 0, c = 0, x = 0, afterAddSub = 0, divisor = 1, outerFactor = 1, innerB = 0;

    if (hasBothSides) {
      if (L.a <= 0 || R.a <= 0 || L.a === R.a) return null;
      var bigLeft = L.a > R.a;
      var hiSide = bigLeft ? L : R;
      var loSide = bigLeft ? R : L;
      a = hiSide.a - loSide.a;
      b = hiSide.b;
      c = loSide.b;
      afterAddSub = c - b;
      if (afterAddSub % a !== 0) return null;
      x = afterAddSub / a;
    } else if (isDivision) {
      divisor = varSide.divisor;
      a = 1;
      b = varSide.b;
      c = constSide.b;
      afterAddSub = c - b;
      x = afterAddSub * divisor;
    } else if (isDistributive) {
      outerFactor = varSide.outer;
      innerB = varSide.innerB;
      a = outerFactor;
      b = varSide.b;
      c = constSide.b;
      if (c % outerFactor !== 0) return null;
      afterAddSub = c - b;
      x = (c / outerFactor) - innerB;
    } else {
      a = varSide.a;
      b = varSide.b;
      c = constSide.b;
      if (a < 1 || a > 6) return null;
      afterAddSub = c - b;
      if (afterAddSub % a !== 0) return null;
      x = afterAddSub / a;
    }

    if (!Number.isFinite(x) || Math.round(x) !== x || x < -20 || x > 20) return null;
    if (Math.abs(b) > 40 || Math.abs(c) > 60) return null;

    var axStr = isDivision ? (varName + '/' + divisor) : (a > 1 ? (a + varName) : varName);
    var displayLeft = formatSideExpr(L);
    var displayRight = formatSideExpr(R);
    var displayEq = displayLeft + ' = ' + displayRight;
    var id = (displayLeft + '=' + displayRight).replace(/\s+/g, '').replace(/−/g, '-');
    var isTwoStep = hasBothSides || isDistributive || (isDivision && b !== 0) || (a > 1 && b !== 0);
    var hasNegativeOrZero = x <= 0 || b < 0 || c < 0;

    var tag = hasBothSides
      ? 'Variables on Both Sides'
      : (isDistributive ? 'Distributive Equation'
        : (isDivision ? (b !== 0 ? 'Two-Step Division Equation' : 'One-Step Division Equation')
          : (reversed ? 'Reversed Equality'
            : (isTwoStep ? 'Two-Step Linear Equation'
              : (a > 1 ? 'One-Step Multiplication' : (b > 0 ? 'One-Step Addition' : 'One-Step Subtraction'))))));

    var steps = [];
    var stepA = '';
    var stepB = '';
    if (hasBothSides) {
      var removeA = Math.min(L.a, R.a);
      var remStr = removeA > 1 ? (removeA + varName) : varName;
      stepA = 'Subtract ' + remStr + ' from BOTH pans → ' + (a > 1 ? (a + varName) : varName) + (b > 0 ? (' + ' + b) : (b < 0 ? (' − ' + (-b)) : '')) + ' = ' + fmtSigned(c) + '.';
      steps.push(stepA);
      if (b !== 0) {
        steps.push((b > 0 ? ('Subtract ' + b) : ('Add ' + (-b))) + ' on BOTH pans → ' + axStr + ' = ' + fmtSigned(afterAddSub) + '.');
      }
      if (a > 1) {
        stepB = 'Divide BOTH pans into ' + a + ' equal groups → ' + varName + ' = ' + fmtSigned(x) + '.';
        steps.push(stepB);
      } else {
        stepB = (b > 0 ? ('Subtract ' + b) : ('Add ' + (-b))) + ' on BOTH pans → ' + varName + ' = ' + fmtSigned(x) + '.';
      }
    } else if (isDistributive) {
      stepA = 'Divide BOTH pans by ' + outerFactor + ' equal groups → ' + varName + (innerB >= 0 ? (' + ' + innerB) : (' − ' + (-innerB))) + ' = ' + fmtSigned(c / outerFactor) + ' (or expand to ' + outerFactor + varName + (b >= 0 ? (' + ' + b) : (' − ' + (-b))) + ' = ' + fmtSigned(c) + ').';
      stepB = (innerB > 0 ? ('Subtract ' + innerB) : ('Add ' + (-innerB))) + ' on BOTH pans → ' + varName + ' = ' + fmtSigned(x) + '.';
      steps.push(stepA, stepB);
    } else if (isDivision) {
      if (b !== 0) {
        stepA = (b > 0 ? ('Subtract ' + b) : ('Add ' + (-b))) + ' on BOTH pans → ' + varName + '/' + divisor + ' = ' + fmtSigned(afterAddSub) + '.';
        steps.push(stepA);
      }
      stepB = 'Multiply BOTH pans by ' + divisor + ' → ' + varName + ' = ' + fmtSigned(x) + '.';
      steps.push(stepB);
    } else {
      if (b > 0) {
        stepA = 'Subtract ' + b + ' from BOTH sides → ' + axStr + ' = ' + fmtSigned(afterAddSub) + '.';
        steps.push(stepA);
      } else if (b < 0) {
        stepA = 'Add ' + (-b) + ' to BOTH sides (zero pairs cancel!) → ' + axStr + ' = ' + fmtSigned(afterAddSub) + '.';
        steps.push(stepA);
      }
      if (a > 1) {
        stepB = 'Divide BOTH sides into ' + a + ' equal groups → ' + varName + ' = ' + fmtSigned(x) + '.';
        steps.push(stepB);
      }
    }

    function evalDisplay(side) {
      if (side.kind === 'const') return fmtSigned(side.b);
      if (side.kind === 'distributive') return side.outer + '(' + fmtSigned(x) + (side.innerB >= 0 ? (' + ' + side.innerB) : (' − ' + (-side.innerB))) + ')';
      if (side.kind === 'division') return fmtSigned(x) + '/' + side.divisor + (side.b > 0 ? (' + ' + side.b) : (side.b < 0 ? (' − ' + (-side.b)) : ''));
      var base = side.a === 1 ? fmtSigned(x) : (side.a + '(' + fmtSigned(x) + ')');
      return base + (side.b > 0 ? (' + ' + side.b) : (side.b < 0 ? (' − ' + (-side.b)) : ''));
    }
    var leftVal = L.kind === 'const' ? L.b : (L.kind === 'division' ? (x / L.divisor + L.b) : (L.a * x + L.b));
    var checkText = 'Check: ' + evalDisplay(L) + ' = ' + (R.kind === 'const' ? fmtSigned(leftVal) : (evalDisplay(R) + ' = ' + fmtSigned(leftVal))) + ' ✓';
    var cue = hasBothSides
      ? ('Variables appear on BOTH pans! Remove the smaller ' + varName + '-group from BOTH sides first, then undo the constant and divide.')
      : (isDistributive
        ? ('There are ' + outerFactor + ' equal groups of (' + varName + (innerB >= 0 ? (' + ' + innerB) : (' − ' + (-innerB))) + '). Divide both pans by ' + outerFactor + ' first (or distribute), then isolate ' + varName + '.')
        : (isDivision
          ? ((b !== 0 ? ('Undo ' + (b > 0 ? ('+' + b) : ('−' + (-b))) + ' on BOTH pans first, then ') : '') + 'multiply BOTH pans by ' + divisor + ' to build 1 whole ' + varName + '.')
          : (b !== 0
            ? ('Ask: What is attached to ' + axStr + '? Undo ' + (b > 0 ? ('+' + b) : ('−' + (-b))) + ' on BOTH pans first to keep the scale balanced' + (a > 1 ? (', then divide equally into ' + a + ' groups.') : '.'))
            : ('Ask: How many ' + varName + '-tiles balance ' + fmtSigned(c) + '? Split both pans into ' + a + ' equal groups.'))));

    return {
      id: id,
      raw: line,
      varName: varName,
      leftSide: L,
      rightSide: R,
      reversed: reversed,
      hasBothSides: hasBothSides,
      isDivision: isDivision,
      isDistributive: isDistributive,
      hasNegativeOrZero: hasNegativeOrZero,
      divisor: divisor,
      outerFactor: outerFactor,
      innerB: innerB,
      a: a,
      b: b,
      c: c,
      x: x,
      afterAddSub: afterAddSub,
      axStr: axStr,
      displayEq: displayEq,
      isTwoStep: isTwoStep,
      tag: tag,
      stepA: stepA,
      stepB: stepB,
      steps: steps,
      stepsText: steps.join(' '),
      checkText: checkText,
      cue: cue
    };
  }

  var parseEquation = analyzeEquation;

  function parseEquationLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_EQUATIONS; i++) {
      var eq = analyzeEquation(lines[i]);
      if (!eq || seen[eq.id]) continue;
      seen[eq.id] = true;
      out.push(eq);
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

  // Bounded, non-overlapping unit token renderer (supports red/yellow zero-pairs + compact 10-bars with visual cross/add marks for >18).
  function drawUnitTokens(doc, parent, x0, yBottom, count, opts) {
    var o = opts || {};
    var maxW = Math.max(84, Number(o.maxW) || 226);
    var crossCount = Math.max(0, Number(o.crossCount) || 0);
    var addedCount = Math.max(0, Number(o.addedCount) || 0);
    var zeroPairCount = Math.max(0, Number(o.zeroPairCount) || 0);
    var negative = !!o.negative;
    var absCount = Math.max(0, Math.round(Math.abs(count)));
    var cvd = !!o.cvdPalette;
    if (!absCount && !addedCount && !zeroPairCount) return;

    var step = 16;
    var perRow = Math.max(4, Math.floor(maxW / step));
    var maxSmall = perRow * 4;

    if (absCount > maxSmall) {
      // Compact 10-bars + 1-chips strictly inside maxW WITH real visual cross-out & green added bars!
      var tens = Math.floor(absCount / 10);
      var ones = absCount % 10;
      var crossTens = Math.min(tens, Math.floor(crossCount / 10));
      var crossOnesRem = Math.max(0, crossCount - crossTens * 10);
      var addedTens = Math.min(tens, Math.floor(addedCount / 10));
      var addedOnes = Math.max(0, addedCount - addedTens * 10);
      var barW = Math.min(32, Math.floor((maxW - 4) / Math.max(1, Math.min(6, tens))) - 4);
      var barPerRow = Math.max(1, Math.floor(maxW / (barW + 4)));
      for (var t = 0; t < tens; t++) {
        var bCol = t % barPerRow;
        var bRow = Math.floor(t / barPerRow);
        var bx = x0 + bCol * (barW + 4);
        var by = yBottom - 22 - bRow * 24;
        var isAddedBar = addedTens > 0 && t >= (tens - addedTens);
        var isCrossBar = crossTens > 0 && t >= (tens - crossTens);
        parent.appendChild(svgEl(doc, 'rect', {
          x: bx, y: by, width: barW, height: 19, rx: 4,
          fill: negative ? (cvd ? '#FFF1E6' : '#fecaca') : (isAddedBar ? (cvd ? '#D6F5EB' : '#d1fae5') : (cvd ? OKABE_ITO.orange : '#f59e0b')),
          stroke: negative ? (cvd ? OKABE_ITO.vermillion : '#b91c1c') : (isAddedBar ? (cvd ? OKABE_ITO.green : '#047857') : (cvd ? '#7A4E00' : '#92400e')),
          'stroke-width': isAddedBar ? 1.8 : (cvd ? 1.8 : 1.3)
        }));
        parent.appendChild(svgEl(doc, 'text', {
          x: bx + barW / 2, y: by + 13.5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800,
          fill: negative ? (cvd ? '#8C3B00' : '#991b1b') : (isAddedBar ? (cvd ? '#004D38' : '#065f46') : (cvd ? '#111111' : '#451a03'))
        }, negative ? '−10' : '10'));
        if (isCrossBar) {
          parent.appendChild(svgEl(doc, 'line', { x1: bx - 1, y1: by + 20, x2: bx + barW + 1, y2: by - 1, stroke: cvd ? OKABE_ITO.vermillion : '#b91c1c', 'stroke-width': 2.2 }));
        }
      }
      var tenRows = Math.ceil(tens / barPerRow);
      var onesBaseY = yBottom - tenRows * 24 - 16;
      for (var u = 0; u < ones; u++) {
        var uCol = u % perRow;
        var uRow = Math.floor(u / perRow);
        var ux = x0 + uCol * step;
        var uy = onesBaseY - uRow * step;
        var isAddedOne = addedOnes > 0 && u >= (ones - addedOnes);
        var isCrossOne = crossOnesRem > 0 && u >= (ones - crossOnesRem);
        parent.appendChild(svgEl(doc, 'rect', {
          x: ux, y: uy, width: 13.5, height: 13.5, rx: 3,
          fill: negative ? (cvd ? '#FFF1E6' : '#fee2e2') : (isAddedOne ? (cvd ? '#D6F5EB' : '#d1fae5') : (cvd ? '#F0E442' : '#fbbf24')),
          stroke: negative ? (cvd ? OKABE_ITO.vermillion : '#b91c1c') : (isAddedOne ? (cvd ? OKABE_ITO.green : '#047857') : (cvd ? '#7A4E00' : '#92400e')),
          'stroke-width': cvd ? 1.5 : 1.2
        }));
        if (isCrossOne) {
          parent.appendChild(svgEl(doc, 'line', { x1: ux - 1, y1: uy + 14.5, x2: ux + 14.5, y2: uy - 1, stroke: '#b91c1c', 'stroke-width': 2 }));
        }
      }
      if (crossCount > 0) {
        parent.appendChild(svgEl(doc, 'text', { x: x0, y: Math.max(66, onesBaseY - 12), 'font-size': 11, 'font-weight': 800, fill: cvd ? OKABE_ITO.vermillion : '#b91c1c' }, 'Cross out ' + crossCount + ' (−' + crossCount + ')'));
      } else if (addedCount > 0) {
        parent.appendChild(svgEl(doc, 'text', { x: x0, y: Math.max(66, onesBaseY - 12), 'font-size': 11, 'font-weight': 800, fill: cvd ? OKABE_ITO.green : '#047857' }, 'Added +' + addedCount));
      }
      return;
    }

    for (var i = 0; i < absCount; i++) {
      var col = i % perRow;
      var row = Math.floor(i / perRow);
      var x = x0 + col * step;
      var y = yBottom - 15 - row * step;
      var isAdded = addedCount > 0 && i >= (absCount - addedCount);
      var isZeroPair = zeroPairCount > 0 && i < zeroPairCount;
      var chipFill = cvd
        ? (negative ? '#FFF1E6' : (isAdded ? '#D6F5EB' : OKABE_ITO.orange))
        : (negative ? '#fee2e2' : (isAdded ? '#d1fae5' : '#fde047'));
      var chipStroke = cvd
        ? (negative ? OKABE_ITO.vermillion : (isAdded ? OKABE_ITO.green : '#7A4E00'))
        : (negative ? '#b91c1c' : (isAdded ? '#047857' : '#a16207'));
      var chipText = cvd
        ? (negative ? '#8C3B00' : (isAdded ? '#004D38' : '#111111'))
        : (negative ? '#991b1b' : (isAdded ? '#065f46' : '#713f12'));
      parent.appendChild(svgEl(doc, 'rect', {
        x: x, y: y, width: 13.5, height: 13.5, rx: 3,
        fill: chipFill,
        stroke: chipStroke,
        'stroke-width': isAdded ? (cvd ? 2.2 : 1.8) : (cvd ? 1.6 : 1.2),
        'stroke-dasharray': negative ? '3 1.5' : (cvd && isAdded ? '4 1.5' : '')
      }));
      parent.appendChild(svgEl(doc, 'text', {
        x: x + 6.75, y: y + 10.5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800,
        fill: chipText
      }, negative ? '−' : '+'));
      if ((crossCount > 0 && i >= (absCount - crossCount)) || isZeroPair) {
        parent.appendChild(svgEl(doc, 'line', { x1: x - 1.5, y1: y + 15, x2: x + 15, y2: y - 1.5, stroke: cvd ? OKABE_ITO.vermillion : '#b91c1c', 'stroke-width': cvd ? 2.4 : 2 }));
      }
    }
  }

  function drawPanSide(doc, parent, panX0, panW, yBottom, side, spec) {
    var s = spec || {};
    var v = side.varName || 'x';
    var hasVars = side.kind !== 'const';
    var varZoneW = hasVars && (side.b !== 0 || s.extraConst) ? 106 : (hasVars ? panW - 12 : 0);
    var constX0 = hasVars ? (panX0 + varZoneW + 8) : (panX0 + 8);
    var constMaxW = hasVars ? (panW - varZoneW - 14) : (panW - 16);

    if (side.kind === 'distributive') {
      // Draw k grouped packets: (v ± innerB)
      var k = side.outer;
      var boxW = Math.min(68, Math.floor((panW - 16) / Math.min(3, k)) - 6);
      for (var g = 0; g < k; g++) {
        var gc = g % 3;
        var gr = Math.floor(g / 3);
        var gx = panX0 + 8 + gc * (boxW + 6);
        var gy = yBottom - 34 - gr * 38;
        parent.appendChild(svgEl(doc, 'rect', {
          x: gx, y: gy, width: boxW, height: 30, rx: 7,
          fill: '#ccfbf1', stroke: '#0f766e', 'stroke-width': 1.8,
          'stroke-dasharray': s.stepB ? '4 2' : ''
        }));
        parent.appendChild(svgEl(doc, 'text', {
          x: gx + boxW / 2, y: gy + 19, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#115e59'
        }, v + (side.innerB >= 0 ? ('+' + side.innerB) : ('−' + (-side.innerB)))));
      }
      return;
    }

    if (side.kind === 'division') {
      // Draw 1/d fractional variable bar
      var d = side.divisor;
      var barW = Math.min(96, varZoneW - 6);
      var segW = barW / d;
      for (var p = 0; p < d; p++) {
        parent.appendChild(svgEl(doc, 'rect', {
          x: (panX0 + 8 + p * segW).toFixed(1), y: yBottom - 32, width: segW.toFixed(1), height: 28,
          fill: (p === 0 || s.stepB) ? '#0f766e' : '#f1f5f9',
          stroke: '#115e59', 'stroke-width': 1.5,
          'stroke-dasharray': (p > 0 && !s.stepB) ? '3 2' : ''
        }));
      }
      parent.appendChild(svgEl(doc, 'text', {
        x: panX0 + 8 + barW / 2, y: yBottom - 38, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#0f766e'
      }, s.stepB ? ('×' + d + ' → 1 whole ' + v) : (v + '/' + d)));
    } else if (hasVars) {
      var xCount = Math.abs(side.a);
      var cols = xCount <= 2 ? xCount : 3;
      var xW = Math.min(34, Math.floor((varZoneW - 6) / cols) - 4);
      var crossVars = Math.max(0, Number(s.crossVars) || 0);
      for (var i = 0; i < xCount; i++) {
        var col = i % cols;
        var row = Math.floor(i / cols);
        var tx = panX0 + 6 + col * (xW + 4);
        var ty = yBottom - 28 - row * 31;
        parent.appendChild(svgEl(doc, 'rect', { x: tx, y: ty, width: xW, height: 25, rx: 5, fill: '#0f766e', stroke: '#115e59', 'stroke-width': 1.6 }));
        parent.appendChild(svgEl(doc, 'text', { x: tx + xW / 2, y: ty + 17, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#ffffff' }, v));
        if (crossVars > 0 && i >= (xCount - crossVars)) {
          parent.appendChild(svgEl(doc, 'line', { x1: tx - 2, y1: ty + 27, x2: tx + xW + 2, y2: ty - 2, stroke: '#b91c1c', 'stroke-width': 2.4 }));
        }
      }
    }

    var constVal = side.b;
    var crossConst = Math.max(0, Number(s.crossConst) || 0);
    var addPos = Math.max(0, Number(s.addPos) || 0);
    var addNeg = Math.max(0, Number(s.addNeg) || 0);

    if (constVal > 0) {
      if (addNeg > 0) {
        // Zero-pair visual: yellow (+1) canceled with red (−1) tiles!
        var zp = Math.min(constVal, addNeg);
        drawUnitTokens(doc, parent, constX0, yBottom, constVal, { maxW: constMaxW, zeroPairCount: zp });
        var remNeg = addNeg - zp;
        if (remNeg > 0) {
          drawUnitTokens(doc, parent, constX0, yBottom - 36, remNeg, { maxW: constMaxW, negative: true });
        }
      } else {
        drawUnitTokens(doc, parent, constX0, yBottom, constVal + addPos, { maxW: constMaxW, crossCount: crossConst, addedCount: addPos });
      }
    } else if (constVal < 0) {
      if (addPos > 0) {
        var zp2 = Math.min(-constVal, addPos);
        drawUnitTokens(doc, parent, constX0, yBottom, -constVal, { maxW: constMaxW, negative: true, zeroPairCount: zp2 });
        var remPos = addPos - zp2;
        if (remPos > 0) {
          drawUnitTokens(doc, parent, constX0, yBottom - 36, remPos, { maxW: constMaxW, addedCount: remPos });
        }
      } else {
        drawUnitTokens(doc, parent, constX0, yBottom, (-constVal) + addNeg, { maxW: constMaxW, negative: true, crossCount: crossConst, addedCount: addNeg });
      }
    } else if (addPos > 0) {
      drawUnitTokens(doc, parent, constX0, yBottom, addPos, { maxW: constMaxW, addedCount: addPos });
    } else if (addNeg > 0) {
      drawUnitTokens(doc, parent, constX0, yBottom, addNeg, { maxW: constMaxW, negative: true, addedCount: addNeg });
    }
  }

  function buildBalanceScaleSvg(doc, prob, stage, opts) {
    var o = opts || {};
    var isTilt = !!o.tilt;
    var isStepA = stage === 'step_a';
    var isStepB = stage === 'step_b';
    var showInverse = stage === 'inverse' || isStepA || isStepB;
    var revealAnswer = !!o.revealAnswer;
    var v = prob.varName || 'x';
    var cvd = isCvdActive(doc, o);
    var W = 640, H = 296;

    var svgAttrs = {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'bs-visual-svg',
      role: 'img',
      'aria-label': 'Balance scale diagram for ' + prob.displayEq + (isTilt ? ' tilted to show changing only one side breaks equality' : (showInverse ? ' showing equal inverse operations on both pans' : ''))
    };
    if (cvd) svgAttrs['data-cvd-palette'] = 'okabe-ito';
    var svg = svgEl(doc, 'svg', svgAttrs);

    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: cvd ? OKABE_ITO.blue : '#cbd5e1', 'stroke-width': cvd ? 2 : 1.5 }));

    // Static Fulcrum triangle
    svg.appendChild(svgEl(doc, 'polygon', { points: '320,180 286,232 354,232', fill: isTilt ? (cvd ? OKABE_ITO.vermillion : '#b91c1c') : (cvd ? OKABE_ITO.blue : '#124e45') }));

    // Beam + pans group (rotates ±10° during interactive one-side tilt demo!)
    var tiltDeg = isTilt ? (o.tilt === 'right' ? 10 : (prob.b < 0 ? -10 : 10)) : 0;
    var beamGroup = svgEl(doc, 'g', isTilt ? { transform: 'rotate(' + tiltDeg + ', 320, 180)', 'data-bs-tilted': '1' } : { 'data-bs-tilted': '0' });
    svg.appendChild(beamGroup);

    beamGroup.appendChild(svgEl(doc, 'line', { x1: 68, y1: 180, x2: 572, y2: 180, stroke: '#0f172a', 'stroke-width': 6, 'stroke-linecap': 'round' }));
    beamGroup.appendChild(svgEl(doc, 'rect', { x: 46, y: 168, width: 244, height: 10, rx: 5, fill: cvd ? '#004C7A' : '#334155', stroke: cvd ? OKABE_ITO.blue : 'none', 'stroke-width': cvd ? 1.5 : 0 }));
    beamGroup.appendChild(svgEl(doc, 'rect', { x: 350, y: 168, width: 244, height: 10, rx: 5, fill: cvd ? '#7A3200' : '#334155', stroke: cvd ? OKABE_ITO.vermillion : 'none', 'stroke-width': cvd ? 1.5 : 0, 'stroke-dasharray': cvd ? '6 2' : '' }));

    // Column labels
    svg.appendChild(svgEl(doc, 'text', { x: 168, y: 24, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: cvd ? OKABE_ITO.blue : '#124e45' }, 'Left Pan'));
    svg.appendChild(svgEl(doc, 'text', { x: 472, y: 24, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: cvd ? OKABE_ITO.vermillion : '#1d4ed8' }, 'Right Pan'));

    // Fulcrum equality / inequality badge
    svg.appendChild(svgEl(doc, 'circle', { cx: 320, cy: 180, r: 16, fill: isTilt ? '#fee2e2' : '#eef6f3', stroke: isTilt ? '#b91c1c' : '#124e45', 'stroke-width': 2.5 }));
    svg.appendChild(svgEl(doc, 'text', { x: 320, y: 186, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 900, fill: isTilt ? '#b91c1c' : '#124e45' }, isTilt ? '≠' : '='));

    // Determine action badge & per-pan move specs
    var leftSpec = {}, rightSpec = {};
    var badgeText = '';
    if (isTilt) {
      badgeText = prob.b > 0 ? ('− ' + prob.b + ' on ONE pan ONLY!') : (prob.b < 0 ? ('+ ' + (-prob.b) + ' on ONE pan ONLY!') : ('Changed ONE pan ONLY!'));
      var onlyTarget = prob.reversed ? rightSpec : leftSpec;
      if (prob.b > 0) onlyTarget.crossConst = prob.b;
      else if (prob.b < 0) onlyTarget.addPos = -prob.b;
      else onlyTarget.crossVars = 1;
      var bxTilt = prob.reversed ? 472 : 168;
      svg.appendChild(svgEl(doc, 'rect', { x: bxTilt - 92, y: 32, width: 184, height: 22, rx: 11, fill: '#fee2e2', stroke: '#b91c1c', 'stroke-width': 1.4 }));
      svg.appendChild(svgEl(doc, 'text', { x: bxTilt, y: 47, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#991b1b' }, badgeText));
    } else if (showInverse) {
      if (prob.hasBothSides) {
        var remA = Math.min(prob.leftSide.a, prob.rightSide.a);
        leftSpec.crossVars = remA;
        rightSpec.crossVars = remA;
        badgeText = isStepB ? ('Step B: Isolate & ÷ ' + prob.a) : ('Step A: − ' + (remA > 1 ? (remA + v) : v) + ' on BOTH pans');
      } else if (prob.isDistributive) {
        badgeText = isStepB ? ('Step B: Undo ' + (prob.innerB >= 0 ? ('+' + prob.innerB) : ('−' + (-prob.innerB))) + ' on BOTH pans') : ('Step A: ÷ ' + prob.outerFactor + ' equal groups');
        if (prob.reversed) rightSpec.stepB = true; else leftSpec.stepB = true;
      } else if (prob.isDivision) {
        badgeText = (isStepB || prob.b === 0) ? ('Step B: × ' + prob.divisor + ' on BOTH pans') : ('Step A: ' + (prob.b > 0 ? ('− ' + prob.b) : ('+ ' + (-prob.b))) + ' on BOTH pans');
        if (prob.b > 0) { leftSpec.crossConst = prob.b; rightSpec.crossConst = prob.b; }
        else if (prob.b < 0) { leftSpec.addPos = -prob.b; rightSpec.addPos = -prob.b; }
        if (isStepB || prob.b === 0) { if (prob.reversed) rightSpec.stepB = true; else leftSpec.stepB = true; }
      } else if (prob.b > 0) {
        badgeText = isStepB && prob.a > 1 ? ('Step B: ÷ ' + prob.a + ' equal groups') : ('− ' + prob.b + ' on BOTH pans');
        var vSideSpec = prob.reversed ? rightSpec : leftSpec;
        var cSideSpec = prob.reversed ? leftSpec : rightSpec;
        vSideSpec.crossConst = prob.b;
        if (prob.c >= prob.b) cSideSpec.crossConst = prob.b;
        else cSideSpec.addNeg = prob.b;
      } else if (prob.b < 0) {
        badgeText = isStepB && prob.a > 1 ? ('Step B: ÷ ' + prob.a + ' equal groups') : ('+ ' + (-prob.b) + ' on BOTH pans');
        var vSideSpec2 = prob.reversed ? rightSpec : leftSpec;
        var cSideSpec2 = prob.reversed ? leftSpec : rightSpec;
        vSideSpec2.addPos = -prob.b;
        cSideSpec2.addPos = -prob.b;
      } else {
        badgeText = '÷ ' + prob.a + ' equal groups';
      }
      [168, 472].forEach(function (bx) {
        svg.appendChild(svgEl(doc, 'rect', {
          x: bx - 88, y: 32, width: 176, height: 22, rx: 11,
          fill: cvd ? '#E6F4FA' : (isStepB ? '#e0f2fe' : '#d1fae5'),
          stroke: cvd ? OKABE_ITO.blue : (isStepB ? '#0284c7' : '#047857'),
          'stroke-width': cvd ? 1.8 : 1.2,
          'stroke-dasharray': cvd ? '4 2' : ''
        }));
        svg.appendChild(svgEl(doc, 'text', { x: bx, y: 47, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: cvd ? '#004C7A' : (isStepB ? '#0c4a6e' : '#065f46') }, badgeText));
      });
    }

    // Interactive pan action buttons directly on the balance board (click or Enter/Space)
    var actionY = 58;
    var actG = svgEl(doc, 'g', { 'data-bs-controls': '1' });
    var primaryAction = prob.b < 0 ? 'zero-pair' : (prob.b > 0 ? 'remove-const' : 'split-var');
    var primaryLabel = prob.b < 0
      ? ('+ ' + (-prob.b) + ' zero-pairs both pans')
      : (prob.b > 0 ? ('− ' + prob.b + ' both pans') : ('÷ ' + prob.a + ' equal groups'));
    var act1 = svgEl(doc, 'g', {
      'data-bs-action': primaryAction,
      role: 'button',
      tabindex: '0',
      'aria-label': 'Apply balanced pan move: ' + primaryLabel,
      'aria-pressed': showInverse ? 'true' : 'false'
    });
    act1.appendChild(svgEl(doc, 'rect', { x: 46, y: actionY, width: 172, height: 22, rx: 11, fill: showInverse ? (cvd ? '#D6F5EB' : '#d1fae5') : '#f1f5f9', stroke: cvd ? OKABE_ITO.green : '#047857', 'stroke-width': 1.4 }));
    act1.appendChild(svgEl(doc, 'text', { x: 132, y: actionY + 15, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: cvd ? '#004D38' : '#065f46' }, 'Click: ' + primaryLabel));
    actG.appendChild(act1);
    if (prob.a > 1 && prob.b !== 0) {
      var act2 = svgEl(doc, 'g', {
        'data-bs-action': 'split-var',
        role: 'button',
        tabindex: '0',
        'aria-label': 'Split both pans into ' + prob.a + ' equal groups',
        'aria-pressed': isStepB ? 'true' : 'false'
      });
      act2.appendChild(svgEl(doc, 'rect', { x: 422, y: actionY, width: 172, height: 22, rx: 11, fill: isStepB ? (cvd ? '#E6F4FA' : '#e0f2fe') : '#f1f5f9', stroke: cvd ? OKABE_ITO.blue : '#0284c7', 'stroke-width': 1.4 }));
      act2.appendChild(svgEl(doc, 'text', { x: 508, y: actionY + 15, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: cvd ? '#004C7A' : '#0c4a6e' }, 'Click: ÷ ' + prob.a + ' equal groups'));
      actG.appendChild(act2);
    }
    svg.appendChild(actG);

    drawPanSide(doc, beamGroup, 48, 240, 165, prob.leftSide, Object.assign({}, leftSpec, { cvdPalette: cvd }));
    drawPanSide(doc, beamGroup, 352, 240, 165, prob.rightSide, Object.assign({}, rightSpec, { cvdPalette: cvd }));

    // Zero-pair legend when negatives/zero-pairs are present
    if (prob.hasNegativeOrZero) {
      svg.appendChild(svgEl(doc, 'text', { x: 168, y: 204, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#475569' }, 'Yellow (+) + Red (−) = 0 (zero pair)'));
    }

    // Step B / Equal-groups callout when a > 1 and showing inverse
    if (!isTilt && showInverse && (prob.a > 1 || prob.isDivision)) {
      var stepBCallout = prob.isDivision
        ? (prob.axStr + ' = ' + fmtSigned(prob.afterAddSub) + '  →  × ' + prob.divisor + ' on BOTH pans' + (revealAnswer ? (' (' + v + ' = ' + fmtSigned(prob.x) + ')') : ''))
        : (prob.axStr + ' = ' + fmtSigned(prob.afterAddSub) + '  →  split into ' + prob.a + ' equal groups' + (revealAnswer ? (' (' + fmtSigned(prob.x) + ' each)') : ''));
      svg.appendChild(svgEl(doc, 'text', { x: 472, y: 204, 'text-anchor': 'middle', 'font-size': 11.8, 'font-weight': 800, fill: cvd ? OKABE_ITO.blue : '#1d4ed8' }, stepBCallout));
    }

    // Bottom status bar inside SVG
    var bannerText = isTilt
      ? 'UNBALANCED (≠)! Changing only ONE pan tilts the scale — make the SAME move on BOTH sides!'
      : (revealAnswer
        ? ('Solved: ' + v + ' = ' + fmtSigned(prob.x) + '   |   ' + prob.checkText)
        : (isStepA
          ? ('Step A complete: ' + prob.stepA + '  Press V again for Step B!')
          : (isStepB
            ? ('Step B: ' + (prob.stepB || prob.stepsText))
            : (showInverse
              ? (prob.a > 1 ? ('Balanced after inverse move: ' + prob.axStr + ' = ' + fmtSigned(prob.afterAddSub) + '  |  Divide both sides by ' + prob.a + ' to find ' + v + '!') : ('After the same move on both sides, count the units left. What is ' + v + '?'))
              : ('Both pans balance (' + prob.displayEq + ')  |  Press V for Step A / Step B, or T to test tilting one side')))));

    svg.appendChild(svgEl(doc, 'rect', {
      x: 16, y: H - 36, width: W - 32, height: 26, rx: 7,
      fill: isTilt ? (cvd ? '#FFF1E6' : '#fee2e2') : (cvd ? (revealAnswer ? '#D6F5EB' : (showInverse ? '#E6F4FA' : '#FFF6DC')) : (revealAnswer ? '#d1fae5' : (showInverse ? '#e0f2fe' : '#fef3c7'))),
      stroke: isTilt ? (cvd ? OKABE_ITO.vermillion : '#b91c1c') : (cvd ? (revealAnswer ? OKABE_ITO.green : (showInverse ? OKABE_ITO.blue : OKABE_ITO.orange)) : (revealAnswer ? '#047857' : (showInverse ? '#0284c7' : '#d97706'))),
      'stroke-width': cvd ? 1.8 : 1.2
    }));
    svg.appendChild(svgEl(doc, 'text', {
      x: W / 2, y: H - 19, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700,
      fill: isTilt ? (cvd ? '#8C3B00' : '#991b1b') : (cvd ? (revealAnswer ? '#004D38' : (showInverse ? '#004C7A' : '#5C3B00')) : (revealAnswer ? '#065f46' : (showInverse ? '#0c4a6e' : '#78350f')))
    }, bannerText));

    return svg;
  }

  function buildBalanceSvgString(eq) {
    if (!eq) return '';
    var L = formatSideExpr(eq.leftSide);
    var R = formatSideExpr(eq.rightSide);
    return '<svg viewBox="0 0 420 120" width="100%" height="110" role="img" aria-label="Balance scale showing ' + escHtml(eq.displayEq) + '">' +
      '<rect x="2" y="2" width="416" height="116" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>' +
      '<polygon points="210,74 190,104 230,104" fill="#124e45"/>' +
      '<line x1="40" y1="74" x2="380" y2="74" stroke="#0f172a" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="28" y="64" width="144" height="8" rx="4" fill="#334155"/>' +
      '<rect x="248" y="64" width="144" height="8" rx="4" fill="#334155"/>' +
      '<circle cx="210" cy="74" r="13" fill="#eef6f3" stroke="#124e45" stroke-width="2"/>' +
      '<text x="210" y="79" text-anchor="middle" font-size="16" font-weight="900" fill="#124e45">=</text>' +
      '<text x="100" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#124e45" font-family="system-ui,sans-serif">' + escHtml(L) + '</text>' +
      '<text x="320" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#1d4ed8" font-family="system-ui,sans-serif">' + escHtml(R) + '</text>' +
      '</svg>';
  }

  function buildEquationFormLines(equations) {
    var list = Array.isArray(equations) ? equations : [];
    var lines = list.map(function (eq) {
      var ans = eq.x;
      var v = eq.varName || 'x';
      var cands = [];
      // Authentic algebra misconceptions!
      if (eq.b > 0) cands.push(Math.round((eq.c + eq.b) / eq.a)); // added b instead of subtracting b!
      if (eq.b < 0) cands.push(Math.round((eq.c + eq.b) / eq.a)); // subtracted |b| instead of adding!
      if (eq.a > 1) cands.push(eq.afterAddSub); // forgot to divide by a!
      if (eq.isDivision) cands.push(Math.round(eq.afterAddSub / eq.divisor)); // divided instead of multiplied!
      if (ans < 0) cands.push(-ans); // sign flip!
      cands.push(ans + 1, ans - 1, ans + 2, ans + eq.a);

      var distractors = [];
      for (var i = 0; i < cands.length && distractors.length < 3; i++) {
        var val = cands[i];
        if (Number.isFinite(val) && val !== ans && distractors.indexOf(val) < 0 && (eq.hasNegativeOrZero || val >= 0)) {
          distractors.push(val);
        }
      }
      var bump = 3;
      while (distractors.length < 3) {
        if (distractors.indexOf(ans + bump) < 0) distractors.push(ans + bump);
        bump += 1;
      }
      return 'Solve for ' + v + ': ' + eq.displayEq + ' | *' + v + ' = ' + ans + ' | ' + distractors.map(function (d) { return v + ' = ' + d; }).join(' | ');
    });
    return mathDI ? mathDI.balanceAnswers(lines) : lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, 'Balance-Scale Equations Quiz'); }
  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, 'Balance-Scale Equations Exit Ticket'); }

  function normalizeFirmUpStore(raw) {
    var base = { kind: FIRMUP_KIND, version: 1, moveOnDays: 2, items: {} };
    if (!raw || typeof raw !== 'object') return base;
    base.moveOnDays = Math.max(1, Math.min(3, Math.round(Number(raw.moveOnDays) || 2)));
    var src = raw.items && typeof raw.items === 'object' ? raw.items : {};
    Object.keys(src).forEach(function (k) {
      var r = src[k];
      if (!r || typeof r !== 'object') return;
      var eq = analyzeEquation(r.raw || r.equation);
      if (!eq) return;
      var days = Array.isArray(r.cleanDays) ? r.cleanDays.map(function (d) { return cleanStr(d, 20); }).filter(Boolean) : [];
      base.items[eq.id] = {
        raw: eq.raw,
        equation: eq.displayEq,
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
      var eq = analyzeEquation(r.raw);
      if (eq) out.push(eq);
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
      var eq = item.entry;
      var existing = next.items[eq.id];
      if (!item.firstTryCorrect) {
        next.items[eq.id] = { raw: eq.raw, equation: eq.displayEq, cleanDays: [], lastMiss: day, active: true };
      } else if (existing && existing.active) {
        if (existing.cleanDays.indexOf(day) < 0) existing.cleanDays.push(day);
        if (existing.cleanDays.length >= next.moveOnDays) existing.active = false;
      }
    });
    return next;
  }

  function createBalanceSession(equations, opts) {
    var o = opts || {};
    var list = Array.isArray(equations) ? equations : [];
    var transferId = o.transferId || (o.markLastTransfer && list.length >= 2 ? list[list.length - 1].id : '');
    return mathDI.createModelSession(list, o, {
      model: 'identify', guided: 'balance', control: 'inverse', showGuided: true,
      twoStateCheck: true,
      parseLearners: parseLearnerCodes, gap: RECHECK_GAP,
      transferId: transferId || undefined,
      startAtCheck: !!o.startAtCheck
    });
  }

  function csvCell(v) { return CORE.csvCell(v); }

  function buildBalanceResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learners);
    var outcomes = Array.isArray(sum.outcomes) ? sum.outcomes : [];
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var duration = Math.max(1, Number(sum.durationSec) || 60);
    var title = cleanStr(o.title || 'Balance-Scale Equations', 80);
    var baseSessId = 'balance-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'balance-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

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
        var eq = item.entry;
        var stGot = item.studentMarks && Object.prototype.hasOwnProperty.call(item.studentMarks, code)
          ? !!item.studentMarks[code]
          : !!item.firstTryCorrect;
        var response = item.byLearner && item.byLearner[code];
        var finalRight = response ? response.finalGotIt : stGot || item.recheckCorrect === true;
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'balance-studio', 'practice', code,
          started, finished, duration,
          idx + 1, 'manip_balance_scale-' + String(idx + 1).padStart(2, '0'), 'manip_balance_scale', 'Balance-Scale Equations Studio', '1',
          eq.displayEq, eq.tag,
          finalRight ? ((eq.varName || 'x') + ' = ' + eq.x) : 'not_yet',
          finalRight ? '1' : '0',
          stGot ? '1' : '0',
          String(item.tries || 1),
          String(response ? response.timeMs : 0),
          'balance_scale_studio' + (response ? ';' + mathDI.supports(response) : ''),
          stGot ? '' : 'firm_up'
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildBalanceWorksheetHtml(equations, opts) {
    var o = opts || {};
    var list = Array.isArray(equations) ? equations : [];
    var title = cleanStr(o.title || 'Balance-Scale Equations Worksheet', 100);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;

    var cards = list.map(function (eq, i) {
      var v = eq.varName || 'x';
      return '<div class="card">' +
        '<p class="prob"><strong>' + (i + 1) + '.</strong> &nbsp; <span class="eq">' + escHtml(eq.displayEq) + '</span> &nbsp; <span class="tag">[' + escHtml(eq.tag) + ']</span></p>' +
        '<table aria-label="Balance scale equation steps"><thead><tr><th scope="col">Left Pan</th><th scope="col" class="eqc">=</th><th scope="col">Right Pan</th></tr></thead>' +
        '<tbody><tr><td class="pan"></td><td class="eqc">=</td><td class="pan"></td></tr></tbody></table>' +
        '<p class="q">Inverse move on BOTH sides: _______________________ &nbsp; Solution: <strong>' + escHtml(v) + ' = _____</strong> &nbsp; Check: ________________</p>' +
        '</div>';
    }).join('\n');

    var keys = list.map(function (eq, i) {
      var v = eq.varName || 'x';
      return '<li><strong>' + (i + 1) + '. ' + escHtml(eq.displayEq) + ' → ' + escHtml(v) + ' = ' + eq.x + '</strong> — ' + escHtml(eq.stepsText) + ' (' + escHtml(eq.checkText) + ')</li>';
    }).join('\n');

    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] .card{border:2px solid #0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .pan{border:2px dashed #D55E00;background:#FFFDF7}' +
        ':root[data-cvd-palette="okabe-ito"] .key{border-top:2px dashed #009E73}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.9rem;color:#333;margin:0 0 14px}' +
      '.card{border:1.5px solid #333;border-radius:10px;padding:12px 14px;margin-bottom:14px;page-break-inside:avoid}' +
      '.prob{margin:0 0 8px}.eq{font-size:1.25rem;font-weight:800}.tag{font-size:.85rem;color:#333}' +
      'table{width:100%;border-collapse:collapse;margin-bottom:8px}th,td{border:1.5px solid #333;padding:6px;text-align:center}' +
      'th{background:#eef3f1}.eqc{width:2.5rem;font-weight:900;font-size:1.2rem}.pan{height:64px}.q{margin:0;font-size:.92rem}' +
      '.key{margin-top:24px;border-top:2px dashed #333;padding-top:12px;page-break-before:always}ol{padding-left:1.3rem}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors: active){body,table,th,td,article,section,div{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div{border-color:#000;background:#fff;color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name(s):</strong> ' + escHtml(learners) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Keep both pans balanced! Plug your value of x back in to verify.</p>\n' +
      cards + '\n' +
      '<div class="key"><h2>Teacher Key &amp; Substitution Checks</h2><ol>\n' + keys + '\n</ol></div>\n' +
      '<p class="meta">AlloFlow Packets · Printable Balance-Scale Equation Mat · Zero scripts · Zero AI.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }
  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function copyOrDownloadFormLines(doc, win, linesText, count, statusEl) {
    if (!linesText) {
      if (statusEl) statusEl.textContent = 'Enter at least one linear equation first.';
      return;
    }
    var doneMsg = 'Copied ' + count + ' auto-graded Google Form questions — paste into Google Drive & Forms Delivery (packets-drive.html) to build a quiz.';
    copyTextOffline(doc, win, linesText, function () {
      if (statusEl) statusEl.textContent = doneMsg;
    }, function () {
      downloadBlob(doc, win, 'Packets-balance-equations-form-quiz-' + todayIso() + '.txt', linesText + '\n', 'text/plain;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded Google Form quiz lines (.txt) — paste into packets-drive.html.';
    });
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('bs-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var presetSel = $('bs-preset');
    var langSel = $('bs-home-lang');
    var firmUpStore = normalizeFirmUpStore(null);
    var session = null;
    var lastSummary = null;
    var activeTitle = PRESETS[0].title;
    var waitTimer = null;
    var pendingGroupMarks = {};
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('bs-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'bs-sr-status';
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
      var btn = $('bs-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('bs-cvd-toggle')) return $('bs-cvd-toggle');
      var host = ($('bs-board-toggle') && $('bs-board-toggle').parentNode) || $('bs-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'bs-cvd-toggle';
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
    var extGrp = doc.createElement('optgroup');
    extGrp.label = 'Extended decks (Reversed, Negatives, Both Sides, Division & Distributive)';
    EXTENDED_PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      extGrp.appendChild(opt);
    });
    presetSel.appendChild(extGrp);
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom equations (edit below)';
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

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('bs-firmup-banner');
      if (!box) return;
      if (!active.length) { box.hidden = true; return; }
      box.hidden = false;
      $('bs-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' equation)' : ' equations)');
      $('bs-firmup-list').textContent = active.map(function (eq) { return eq.displayEq; }).join(' · ');
      if ($('bs-move-days')) $('bs-move-days').value = String(firmUpStore.moveOnDays || 2);
    }

    function updateEquationsHint() {
      var list = parseEquationLines($('bs-equations').value);
      $('bs-equations-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' linear equation ready.' : ' linear equations ready.'))
        : 'Enter equations like 2x + 3 = 11, 11 = 2n + 3, x + 7 = 3, 3x + 2 = x + 10, x/3 + 2 = 7, or 2(y + 3) = 14.';
    }

    function applyPreset(id) {
      var found = allPresets().find(function (p) { return p.id === id; });
      if (!found) return;
      activeTitle = found.title;
      $('bs-equations').value = found.lines.join('\n');
      updateEquationsHint();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') {
        applyPreset(presetSel.value);
        announce('Loaded preset: ' + activeTitle + '.');
      }
    });
    $('bs-equations').addEventListener('input', function () {
      presetSel.value = '__custom__';
      updateEquationsHint();
    });
    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && typeof diBuilder.buildBalanceEquations === 'function' && $('bs-custom-builder') && $('bs-gen-build') && $('bs-gen-next')) {
      var bsGenSeed = 20261218;
      var runBsGen = function (nextVar) {
        if (nextVar) bsGenSeed += 1;
        var res = diBuilder.buildBalanceEquations({
          mode: $('bs-gen-mode') ? $('bs-gen-mode').value : 'contrast-signs',
          count: $('bs-gen-count') ? $('bs-gen-count').value : 6,
          seed: bsGenSeed
        });
        if (!res || !Array.isArray(res.lines) || !res.lines.length) {
          if ($('bs-gen-status')) $('bs-gen-status').textContent = 'Could not build balance equations with those settings.';
          return;
        }
        activeTitle = 'Custom Balance-Scale Set';
        $('bs-equations').value = res.lines.join('\n');
        $('bs-equations').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('bs-gen-status')) $('bs-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom balance equations: ' + res.summary);
      };
      $('bs-gen-build').addEventListener('click', function () { bsGenSeed = 20261218; runBsGen(false); });
      $('bs-gen-next').addEventListener('click', function () { runBsGen(true); });
    }

    applyPreset(PRESETS[0].id);

    if (CORE && typeof CORE.applySharedStudioHash === 'function') {
      CORE.applySharedStudioHash(doc, win, {
        learnerInput: $('bs-learner'),
        presetSelect: presetSel,
        problemsInput: $('bs-equations'),
        problemJoin: '\n',
        langSelect: langSel,
        quickCheckbox: $('bs-quick-check'),
        statusEl: $('bs-setup-status'),
        setupHost: $('bs-setup'),
        doneHost: $('bs-done'),
        validateProblems: function (txt) {
          var list = parseEquationLines(txt);
          if (list.length > 0) return { ok: true, count: list.length };
          if (String(txt || '').indexOf(';') >= 0) {
            var splitTxt = String(txt || '').split(';').map(function (s) { return s.trim(); }).filter(Boolean).join('\n');
            var splitList = parseEquationLines(splitTxt);
            if (splitList.length > 0) return { ok: true, text: splitTxt, count: splitList.length };
          }
          return { ok: false, count: 0 };
        },
        onApplied: function (parsed) {
          if (parsed && parsed.problemsApplied) activeTitle = 'Carried Balance Equations';
          updateEquationsHint();
        }
      });
    }
    if (CORE && typeof CORE.applyOfflineOnlyStudioGuards === 'function') CORE.applyOfflineOnlyStudioGuards(doc);

    var firmUpCtrl = (CORE && typeof CORE.wireFirmUpControls === 'function')
      ? CORE.wireFirmUpControls({
          doc: doc,
          win: win,
          storageKey: LOCAL_KEY,
          kind: FIRMUP_KIND,
          bucket: 'items',
          rememberCheckbox: $('bs-remember-firmup'),
          moveDaysSelect: $('bs-move-days'),
          bannerEl: $('bs-firmup-banner'),
          clearBtn: $('bs-clear-firmup'),
          learnerInput: $('bs-learner'),
          statusEl: $('bs-setup-status'),
          normalizeStore: normalizeFirmUpStore,
          mergeStores: mergeFirmUpStores,
          activeEntries: activeFirmUpEntries,
          onStoreChange: function (st) { firmUpStore = st; renderFirmUpBanner(); }
        })
      : null;

    function persistFirmUpIfOptedIn() {
      if (firmUpCtrl) { firmUpCtrl.setStore(firmUpStore, true); return; }
      try {
        if (!win.localStorage) return;
        if ($('bs-remember-firmup') && $('bs-remember-firmup').checked) win.localStorage.setItem(LOCAL_KEY, JSON.stringify(firmUpStore));
        else win.localStorage.removeItem(LOCAL_KEY);
      } catch (_) {}
    }

    $('bs-load-firmup').addEventListener('click', function () { $('bs-firmup-file').click(); });
    $('bs-firmup-file').addEventListener('change', function () {
      var f = $('bs-firmup-file').files && $('bs-firmup-file').files[0];
      $('bs-firmup-file').value = '';
      if (!f) return;
      var sh = typeof window !== 'undefined' ? window.AlloPacketStudioHelpers : null;
      var withinLimit = (sh && typeof sh.isFileWithinLimit === 'function')
        ? sh.isFileWithinLimit(f, 2 * 1024 * 1024)
        : (typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
      if (!withinLimit) { $('bs-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
      f.text().then(function (txt) {
        var parsed = safeParseJson(txt);
        if (!parsed || parsed.kind !== FIRMUP_KIND) {
          $('bs-setup-status').textContent = 'That file is not a Balance-Scale Studio firm-up (.json) file.';
          return;
        }
        if (firmUpCtrl) {
          firmUpCtrl.mergeImported(parsed);
        } else {
          firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
          persistFirmUpIfOptedIn();
          renderFirmUpBanner();
        }
        $('bs-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' waiting firm-up equation(s)).';
      }, function () { $('bs-setup-status').textContent = 'Could not read that firm-up file.'; });
    });

    function stopWaitTimer() {
      if (waitTimer) { clearInterval(waitTimer); waitTimer = null; }
      $('bs-wait-wrap').hidden = true;
      $('bs-wait-bar').value = 0;
    }
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopWaitTimer);

    function startWaitTimer() {
      stopWaitTimer();
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, 5000) : 5000;
      if (waitMs <= 0) { $('bs-wait-wrap').hidden = true; return; }
      var start = Date.now();
      $('bs-wait-wrap').hidden = false;
      $('bs-wait-bar').max = waitMs;
      $('bs-wait-bar').value = 0;
      waitTimer = setInterval(function () {
        var elapsed = Math.min(waitMs, Date.now() - start);
        $('bs-wait-bar').value = elapsed;
        if (elapsed >= waitMs) { clearInterval(waitTimer); waitTimer = null; }
      }, 100);
    }

    var tiltDemoOn = false;
    var twoStepStage = 0; // 0: start, 1: step_a, 2: step_b

    function resetGroupMarks() {
      pendingGroupMarks = {};
      tiltDemoOn = false;
      twoStepStage = 0;
      if (!session) return;
      session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
    }

    function hasCustomGroupMarks() {
      if (!session || session.learners().length <= 1) return false;
      return session.learners().some(function (c) { return pendingGroupMarks[c] !== true; });
    }

    function cycleBalanceStep() {
      if (!session || session.done()) return;
      tiltDemoOn = false;
      var eq = session.current().entry;
      if (eq && eq.isTwoStep) {
        twoStepStage = (twoStepStage + 1) % 3;
        if (twoStepStage > 0 && !session.inverseShown()) session.toggleInverse();
        else if (twoStepStage === 0 && session.inverseShown()) session.toggleInverse();
      } else {
        session.toggleInverse();
        twoStepStage = session.inverseShown() ? 1 : 0;
      }
      renderLive();
    }

    function renderGroupChips(visible) {
      var grid = $('bs-group-marks');
      grid.replaceChildren();
      if (!visible || !session || session.learners().length <= 1) {
        grid.hidden = true;
        return;
      }
      grid.hidden = false;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'bs-student-chip';
        mathDI.groupButton(btn, code, pendingGroupMarks, session);
        grid.appendChild(btn);
      });
    }

    function renderBilingualBar(ph) {
      var bar = $('bs-bilingual-bar');
      var glossHost = $('bs-vocab-glossary');
      var code = langSel.value;
      if (!code || !win.AlloPacketStationBilingual) {
        bar.hidden = true;
        if (glossHost) { glossHost.hidden = true; glossHost.textContent = ''; }
        return;
      }
      var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
        ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
      if (!pack) {
        bar.hidden = true;
        if (glossHost) { glossHost.hidden = true; glossHost.textContent = ''; }
        return;
      }
      bar.hidden = false;
      bar.setAttribute('dir', (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr');
      var s = pack.strings || {};
      var line = ph === 'identify'
        ? (s.intro || s.directions_heading || pack.startLine || 'Keep both sides of the equation balanced.')
        : (ph === 'balance' ? (s.show_worked_example || s.show_how || s.intro || 'Do the same inverse move on both sides.')
          : (ph === 'fix' ? (s.try_again || s.missed || s.intro || 'Try again together.')
            : (s.intro_check || s.check || s.intro || 'Solve for the variable and check your answer.')));
      bar.textContent = (pack.nativeName ? pack.nativeName + ': ' : '') + line;
      if (glossHost && typeof win.AlloPacketStationBilingual.renderMathGlossaryPanel === 'function') {
        win.AlloPacketStationBilingual.renderMathGlossaryPanel(doc, glossHost, 'bs', code, { max: 8 });
      }
    }

    function fmtMathDisplay(str) {
      return String(str == null ? '' : str).replace(/\b([a-zA-Z])\/(\d+)\b/g, '\\frac{$1}{$2}');
    }

    function mountMath(el, expr) {
      if (!el) return;
      var s = fmtMathDisplay(expr);
      if (CORE && typeof CORE.mountStudioMath === 'function') {
        CORE.mountStudioMath(doc, el, s, langSel ? langSel.value : '');
      } else {
        el.textContent = String(expr == null ? '' : expr);
      }
    }

    var SHELL = (win && win.AlloPacketTeachStudioShell) || (typeof AlloPacketTeachStudioShell !== 'undefined' ? AlloPacketTeachStudioShell : null);
    var shellRecovery = null;
    var visualShield = null;
    function renderLive() {
      if (!session) return;
      if (session.done()) { finishSession(); return; }
      var item = session.current();
      var eq = item.entry;
      var v = eq.varName || 'x';
      var ph = session.phase();
      var rev = session.revealed();
      if (shellRecovery) shellRecovery.save({ prefix: 'bs', title: activeTitle, preset: $('bs-preset') ? $('bs-preset').value : '', itemsText: $('bs-equations') ? $('bs-equations').value : '', index: typeof session.index === 'function' ? session.index() : 0, total: typeof session.total === 'function' ? session.total() : (typeof session.queue === 'function' ? session.queue().length : 0), phase: ph });
      if (visualShield) visualShield.sync({ inCheckPhase: ph === 'check', revealed: rev, hintShown: typeof session.hintShown === 'function' ? session.hintShown() : false });
      var independent = ph === 'check' && !rev && !session.hintShown();
      var showInv = session.inverseShown();
      var isMulti = session.learners().length > 1;

      if (showInv && twoStepStage === 0) twoStepStage = 1;
      if (!showInv) twoStepStage = 0;

      $('bs-progress').textContent = (session.turnIndex() + 1) + ' of ' + session.totalTurns();
      $('bs-tag').textContent = item.isTransfer && ph === 'check' ? 'Near-transfer check'
        : (independent && !item.isRecheck && !item.isFirmUp ? 'Your turn' : item.isRecheck ? 'Delayed return' : (item.isFirmUp ? '1-min firm-up' : eq.tag));
      mountMath($('bs-eq-text'), eq.displayEq);

      var ansBox = $('bs-ans-box');
      mountMath(ansBox, rev ? (v + ' = ' + fmtSigned(eq.x)) : (v + ' = ?'));
      ansBox.classList.toggle('bs-ans-revealed', rev);

      $('bs-cue-box').hidden = independent && !tiltDemoOn;
      $('bs-cue-box').textContent = tiltDemoOn
        ? 'Tilt demo: Removing or adding on ONE pan breaks balance (≠). Always apply the same inverse move to BOTH sides!'
        : (independent ? '' : rev ? (eq.stepsText + '  ' + eq.checkText) : eq.cue);

      var svgStage = !showInv ? 'start' : (eq.isTwoStep ? (twoStepStage === 2 ? 'step_b' : 'step_a') : 'inverse');
      var visWrap = $('bs-visual');
      var wasDisclosureOpen = !!(visWrap && visWrap.querySelector('details.math-model-table-disclosure[open]'));
      visWrap.replaceChildren();
      visWrap.appendChild(buildBalanceScaleSvg(doc, eq, showInv ? 'inverse' : 'start', { revealAnswer: rev }));
      var bsDisc = buildBalanceScaleTableDisclosure(doc, eq, showInv, rev);
      if (bsDisc) {
        if (wasDisclosureOpen) bsDisc.open = true;
        visWrap.appendChild(bsDisc);
      }

      renderBilingualBar(ph);
      $('bs-correction').hidden = ph !== 'fix';
      if ($('bs-undo')) $('bs-undo').hidden = !session.canUndo();

      var invBtn = $('bs-toggle-inverse');
      invBtn.hidden = !(ph === 'identify' || ph === 'balance' || ph === 'check');
      invBtn.textContent = eq.isTwoStep
        ? (twoStepStage === 0 ? 'Step A: Undo constant / group (V)' : (twoStepStage === 1 ? 'Step B: Divide / isolate ' + v + ' (V)' : 'Show starting balance (V)'))
        : (showInv ? 'Show starting balance (V)' : 'Show inverse move on both pans (V)');
      var tiltBtn = $('bs-tilt-demo');
      if (tiltBtn) {
        tiltBtn.hidden = !(ph === 'identify' || ph === 'balance' || ph === 'fix');
        tiltBtn.setAttribute('aria-pressed', String(tiltDemoOn));
        tiltBtn.textContent = tiltDemoOn ? 'Re-balance both sides (T)' : 'What if we only change one side? (T)';
      }

      if (ph === 'identify') {
        stopWaitTimer(); renderGroupChips(false);
        $('bs-step-label').textContent = 'Step 1 · Identify the Inverse Operation (I do)';
        $('bs-prompt').textContent = 'Inspect both balanced pans. Ask: What inverse move isolates x while keeping both pans level?';
        $('bs-next-phase').hidden = false; $('bs-next-phase').textContent = 'Model inverse move on scale (Space)';
        $('bs-reveal').hidden = true; $('bs-got-it').hidden = true; $('bs-not-yet').hidden = true;
        $('bs-save-group-turn').hidden = true;
      } else if (ph === 'balance') {
        stopWaitTimer(); renderGroupChips(false);
        $('bs-step-label').textContent = 'Step 2 · Act Equally on Both Pans (We do)';
        $('bs-prompt').textContent = 'Trace the identical inverse move on BOTH pans so equality stays true.';
        $('bs-next-phase').hidden = false; $('bs-next-phase').textContent = 'Solve & check on boards (Space)';
        $('bs-reveal').hidden = true; $('bs-got-it').hidden = true; $('bs-not-yet').hidden = true;
        $('bs-save-group-turn').hidden = true;
      } else if (ph === 'check') {
        $('bs-step-label').textContent = item.isRecheck ? 'Delayed return · Solve & Check (You do)' : 'Step 3 · Solve for x & Check by Substitution (You do)';
        $('bs-prompt').textContent = rev ? 'Solution and substitution check revealed. Mark Got it or Not yet.' : 'Students solve for x on boards and plug x back in to prove both sides match.';
        $('bs-next-phase').hidden = true;
        $('bs-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('bs-got-it').hidden = false; $('bs-got-it').textContent = 'All Got it (G)';
          $('bs-not-yet').hidden = true;
          $('bs-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('bs-got-it').hidden = false; $('bs-got-it').textContent = 'Got it (G)';
          $('bs-not-yet').hidden = false;
          $('bs-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('bs-step-label').textContent = 'Correction · Fix an equation error right away';
        $('bs-prompt').textContent = 'Check that the inverse move happened on BOTH sides, then verify by substitution.';
        mountMath($('bs-fix-steps'), eq.stepsText);
        mountMath($('bs-fix-check'), eq.checkText);
        $('bs-next-phase').hidden = true; $('bs-reveal').hidden = true;
        $('bs-got-it').hidden = true; $('bs-not-yet').hidden = true;
        $('bs-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'bs', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
      if (shellRecovery) shellRecovery.clear();
      doc.body.classList.remove('bs-board-mode');
      if ($('bs-board-toggle')) $('bs-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      if (mathDI) mathDI.renderEvidence(doc, 'bs', lastSummary);
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('bs-live').hidden = true;
      $('bs-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('bs-done'), { block: 'start' });
      var total = lastSummary.outcomes.length;
      $('bs-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' linear equation' : ' linear equations') + ' (' + activeTitle + '). Save the CSV for Add up results, print the balance-scale mat, or launch Google Form Builder.';
      announce('Balance-scale lesson complete. Taught ' + total + (total === 1 ? ' equation.' : ' equations.'));
      var stats = $('bs-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Corrected on return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'bs-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('bs-still-box').hidden = false;
        $('bs-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.entry.displayEq; }).join(' · ');
      } else {
        $('bs-still-box').hidden = true;
      }
      if ($('bs-done-lesson-block')) {
        $('bs-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('bs-done-secondary')) {
        $('bs-done-secondary').setAttribute('href', buildSecondaryMathHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('bs-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('bs-group-breakdown'), lastSummary, {
          studioPage: 'packets-balance-teach.html',
          labelOf: function (e) { return e ? (e.displayEq || e.raw || '') : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Equations Exit Ticket', buildEquationFormLines(entries)); }
        });
      }
      $('bs-done-status').textContent = '';
    }

    $('bs-start').addEventListener('click', function () {
      var list = parseEquationLines($('bs-equations').value);
      var useFirmUp = $('bs-include-firmup') && $('bs-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!list.length && !useFirmUp.length) {
        $('bs-setup-status').textContent = 'Enter at least one equation (e.g., x + 5 = 12 or 2x + 3 = 11) first.';
        return;
      }
      var sel = allPresets().find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Balance-Scale Equations';
      var quickCheck = !!($('bs-quick-check') && $('bs-quick-check').checked);
      var markTransfer = !!($('bs-transfer-last') && $('bs-transfer-last').checked && list.length >= 2);
      session = createBalanceSession(list, {
        firmUpEntries: useFirmUp,
        firmUpStore: firmUpStore,
        day: todayIso(),
        learners: parseLearnerCodes($('bs-learner').value),
        startAtCheck: quickCheck,
        markLastTransfer: markTransfer
      });
      resetGroupMarks();
      $('bs-setup-status').textContent = '';
      $('bs-setup').hidden = true;
      $('bs-done').hidden = true;
      $('bs-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('bs-live'), { block: 'start' });
      announce('Started live balance-scale lesson: ' + activeTitle + '.');
    });

    function downloadSheet(list, statusEl) {
      var entries = list && list.length ? list : parseEquationLines($('bs-equations').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one equation first.'; return; }
      var html = buildBalanceWorksheetHtml(entries, { title: activeTitle, learners: $('bs-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-balance-equations-mat-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (printable balance-scale mat & substitution key).';
      announce('Downloaded printable balance-scale worksheet ' + name + '.');
    }
    $('bs-print-sheet').addEventListener('click', function () { downloadSheet(null, $('bs-setup-status')); });
    $('bs-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('bs-done-status')); });
    function downloadDocx(list, statusEl) {
      var entries = list && list.length ? list : parseEquationLines($('bs-equations').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one equation first.'; return; }
      if (!CORE || typeof CORE.downloadStudioVisualDocx !== 'function') {
        if (statusEl) statusEl.textContent = 'Word (.docx) export is unavailable on this page.';
        return;
      }
      CORE.downloadStudioVisualDocx({
        doc: doc,
        win: win,
        studioKey: 'bs',
        studioLabel: 'Balance-Scale Equations',
        title: activeTitle,
        learners: $('bs-learner') ? $('bs-learner').value : '',
        homeLang: langSel ? String(langSel.value || '') : '',
        stationBilingual: win.AlloPacketStationBilingual,
        workspaceType: 'equation_steps',
        directions: 'Apply the same inverse operation to both sides to keep the balance scale level, then verify by substitution.',
        bigIdea: 'Equality stays true only when identical operations are applied to both sides of the equation.',
        items: entries.map(function (eq) {
          var v = eq.varName || 'x';
          return {
            prompt: 'Solve for ' + v + ': ' + fmtMathDisplay(eq.displayEq),
            expression: fmtMathDisplay(eq.displayEq),
            answer: v + ' = ' + fmtSigned(eq.x),
            note: eq.stepsText + ' ' + eq.checkText,
            steps: Array.isArray(eq.steps) ? eq.steps : [eq.stepsText, eq.checkText],
            svg: buildBalanceSvgString(eq),
            imageAlt: 'Balance scale diagram for ' + eq.displayEq,
            workspaceType: 'equation_steps'
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('bs-download-docx')) $('bs-download-docx').addEventListener('click', function () { downloadDocx(null, $('bs-setup-status')); });
    if ($('bs-done-docx')) $('bs-done-docx').addEventListener('click', function () { downloadDocx(lastSummary && lastSummary.taughtEntries, $('bs-done-status')); });
    function downloadVisualPractice(list, statusEl) {
      var entries = list && list.length ? list : parseEquationLines($('bs-equations').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one equation first.'; return; }
      var vp = win.AlloPacketMathVisualPractice;
      if (!vp || typeof vp.downloadPracticeHtml !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline visual practice builder is unavailable on this page.';
        return;
      }
      var langCode = langSel ? String(langSel.value || '') : '';
      var res = vp.downloadPracticeHtml(doc, win, {
        prefix: 'bs',
        studioTitle: 'Balance-Scale Equations',
        title: activeTitle + ' — Visual Practice',
        learners: parseLearnerCodes($('bs-learner') ? $('bs-learner').value : ''),
        homeLang: langCode,
        stationBilingual: win.AlloPacketStationBilingual,
        items: entries.map(function (eq, i) {
          var v = eq.varName || 'x';
          var promptSvg = vp.svgToStaticMarkup(buildBalanceScaleSvg(doc, eq, 'start', { revealAnswer: false }));
          var hintSvg = vp.svgToStaticMarkup(buildBalanceScaleSvg(doc, eq, eq.isTwoStep ? 'step_a' : 'inverse', { revealAnswer: false }));
          return {
            id: 'bs-vp-' + (i + 1),
            prompt: 'Solve for ' + v + ': ' + eq.displayEq,
            word: eq.displayEq,
            target: String(eq.x),
            acceptedAnswers: [String(eq.x), v + '=' + eq.x, v + ' = ' + eq.x],
            answerKind: 'number',
            inputMode: 'constructed',
            svgPrompt: promptSvg,
            svgHint: hintSvg,
            hintText: eq.cue,
            solutionText: eq.stepsText + ' ' + eq.checkText,
            tag: eq.tag
          };
        })
      });
      if (statusEl) statusEl.textContent = res && res.ok ? ('Downloaded ' + res.fileName + ' (offline interactive visual balance-scale practice).') : 'Could not download offline visual practice.';
    }
    if ($('bs-visual-practice')) $('bs-visual-practice').addEventListener('click', function () { downloadVisualPractice(null, $('bs-setup-status')); });
    if ($('bs-done-visual-practice')) $('bs-done-visual-practice').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      downloadVisualPractice(missed || (lastSummary && lastSummary.taughtEntries), $('bs-done-status'));
    });
    function downloadQuickCheck(list, statusEl) {
      var entries = list && list.length ? list : parseEquationLines($('bs-equations').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one equation first.'; return; }
      if (!CORE || typeof CORE.downloadStudioQuickCheck !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline Student Exit Check builder is unavailable on this page.';
        return;
      }
      var langCode = langSel ? String(langSel.value || '') : '';
      return CORE.downloadStudioQuickCheck({
        doc: doc,
        win: win,
        prefix: 'bs',
        studioTitle: 'Balance-Scale Equations',
        title: activeTitle + ' — Student Exit Check',
        maxItems: 5,
        learners: parseLearnerCodes($('bs-learner') ? $('bs-learner').value : ''),
        homeLang: langCode,
        stationBilingual: win.AlloPacketStationBilingual,
        mathRender: win.AlloPacketMathRender,
        items: entries.slice(0, 5).map(function (eq, i) {
          var v = eq.varName || 'x';
          return {
            id: 'bs-chk-' + (i + 1),
            prompt: 'Solve for ' + v + ': ' + eq.displayEq,
            word: eq.displayEq,
            target: String(eq.x),
            acceptedAnswers: [String(eq.x), v + '=' + eq.x, v + ' = ' + eq.x],
            answerKind: 'number',
            svgEl: buildBalanceScaleSvg(doc, eq, 'start', { revealAnswer: false }),
            tag: eq.tag
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('bs-exit-check')) $('bs-exit-check').addEventListener('click', function () { downloadQuickCheck(null, $('bs-setup-status')); });
    if ($('bs-done-exit-check')) $('bs-done-exit-check').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      downloadQuickCheck(missed || (lastSummary && lastSummary.taughtEntries), $('bs-done-status'));
    });
    if ($('bs-done-family-note')) {
      $('bs-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseEquationLines($('bs-equations').value);
        var name = 'Packets-equations-family-note-' + todayIso() + '.html';
        var langCode = langSel ? String(langSel.value || '') : '';
        var vocabTip = '';
        if (langCode && win.AlloPacketStationBilingual && typeof win.AlloPacketStationBilingual.getMathGlossary === 'function') {
          var g = win.AlloPacketStationBilingual.getMathGlossary('bs', langCode);
          if (g && g.terms && g.terms.length) {
            vocabTip = ' Key words (' + g.nativeName + '): ' + g.terms.slice(0, 3).map(function (t) { return t.term + ' = ' + t.translation; }).join(', ') + '.';
          }
        }
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Balance-Scale Equations',
          topicKey: 'bs',
          items: entries.map(function (eq) { return { primary: eq.displayEq + ' → ' + (eq.varName || 'x') + ' = ' + eq.x, secondary: eq.checkText }; }),
          homeTip: 'Ask your child to explain how doing the same move on BOTH sides keeps the scale balanced, then plug the answer back in to check!' + vocabTip,
          homeLang: langCode,
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('bs-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }

    function openDriveForm(list, statusEl) {
      var entries = list && list.length ? list : parseEquationLines($('bs-equations').value);
      var href = buildDriveFormHandoffHref(activeTitle + ' Quick Check', buildEquationFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one equation first.'; return; }
      win.location.href = href;
    }
    if ($('bs-open-form-drive')) $('bs-open-form-drive').addEventListener('click', function () { openDriveForm(null, $('bs-setup-status')); });
    if ($('bs-done-open-form')) $('bs-done-open-form').addEventListener('click', function () { openDriveForm(lastSummary && lastSummary.taughtEntries, $('bs-done-status')); });
    function openOfflineQuiz(list, statusEl, suffix) {
      var entries = list && list.length ? list : parseEquationLines($('bs-equations').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), buildEquationFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one equation first.'; return; }
      win.location.href = href;
    }
    if ($('bs-open-offline-quiz')) $('bs-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('bs-setup-status'), ' Exit Ticket'); });
    if ($('bs-done-offline-quiz')) $('bs-done-offline-quiz').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('bs-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
    });

    $('bs-copy-form-lines').addEventListener('click', function () {
      var list = parseEquationLines($('bs-equations').value);
      copyOrDownloadFormLines(doc, win, buildEquationFormLines(list), list.length, $('bs-setup-status'));
    });
    $('bs-done-copy-form').addEventListener('click', function () {
      var list = lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length
        ? lastSummary.taughtEntries : parseEquationLines($('bs-equations').value);
      copyOrDownloadFormLines(doc, win, buildEquationFormLines(list), list.length, $('bs-done-status'));
    });

    $('bs-toggle-inverse').addEventListener('click', cycleBalanceStep);
    if ($('bs-visual')) {
      var handleBsAction = function (action) {
        if (!session || session.done()) return;
        tiltDemoOn = false;
        if (action === 'split-var') {
          twoStepStage = 2;
          if (!session.hintShown() && typeof session.toggleInverse === 'function') session.toggleInverse();
        } else if (action === 'remove-const' || action === 'zero-pair') {
          twoStepStage = twoStepStage === 1 ? 0 : 1;
          if (twoStepStage === 1 && !session.hintShown() && typeof session.toggleInverse === 'function') session.toggleInverse();
          else if (twoStepStage === 0 && session.hintShown() && typeof session.toggleInverse === 'function') session.toggleInverse();
        } else {
          cycleBalanceStep();
          return;
        }
        if (session.phase() === 'check' && !session.revealed() && twoStepStage > 0 && typeof session.noteHint === 'function') {
          session.noteHint();
        }
        renderLive();
      };
      $('bs-visual').addEventListener('click', function (ev) {
        var btn = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-bs-action]') : null;
        if (btn) handleBsAction(btn.getAttribute('data-bs-action'));
      });
      $('bs-visual').addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        var btn = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-bs-action]') : null;
        if (btn) { ev.preventDefault(); handleBsAction(btn.getAttribute('data-bs-action')); }
      });
    }
    if ($('bs-tilt-demo')) {
      $('bs-tilt-demo').addEventListener('click', function () {
        if (!session) return;
        tiltDemoOn = !tiltDemoOn;
        renderLive();
      });
    }
    $('bs-next-phase').addEventListener('click', function () {
      if (!session) return;
      var nextPh = session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Moved to ' + (nextPh === 'balance' ? 'Step 2: Act equally on both pans.' : (nextPh === 'check' ? 'Step 3: Solve for x and check.' : 'next step.')));
    });
    $('bs-reveal').addEventListener('click', function () {
      if (!session) return;
      session.reveal();
      var cur = session.current();
      renderLive();
      announce(cur && cur.entry ? ('Revealed solution: x equals ' + cur.entry.x + '. ' + cur.entry.checkText) : 'Revealed solution.');
    });
    $('bs-got-it').addEventListener('click', function () {
      if (!session) return;
      session.mark(true);
      resetGroupMarks();
      renderLive();
      announce('Marked Got it.');
    });
    $('bs-not-yet').addEventListener('click', function () {
      if (!session) return;
      session.mark(false);
      resetGroupMarks();
      renderLive();
      announce('Marked Not yet. Review correction steps.');
    });
    $('bs-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks);
      resetGroupMarks();
      renderLive();
      announce('Recorded small-group marks.');
    });
    $('bs-fix-continue').addEventListener('click', function () {
      if (!session) return;
      session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Continuing to next equation.');
    });
    if ($('bs-undo')) {
      $('bs-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('bs-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('bs-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('bs-board-mode');
      if ($('bs-board-toggle')) $('bs-board-toggle').setAttribute('aria-pressed', 'false');
      $('bs-live').hidden = true; $('bs-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('bs-setup'), { block: 'start' });
      announce('Returned to equation setup.');
    });
    $('bs-teach-again').addEventListener('click', function () {
      $('bs-done').hidden = true; $('bs-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('bs-setup'), { block: 'start' });
      announce('Ready to choose another equation deck.');
    });
    if ($('bs-reteach-missed')) {
      $('bs-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createBalanceSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('bs-learner').value)
        });
        resetGroupMarks();
        $('bs-done').hidden = true;
        $('bs-setup').hidden = true;
        $('bs-live').hidden = false;
        renderLive();
        scrollIntoViewRespectingMotion(win, $('bs-live'), { block: 'start' });
        announce('Started re-teach session for ' + missedEntries.length + ' missed equation(s).');
      });
    }
    CORE.mountShortcutToggle(doc, $('bs-board-toggle') && $('bs-board-toggle').parentNode, { toggleId: 'bs-board-toggle' });
    $('bs-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('bs-board-mode');
      $('bs-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('bs-text-size')) {
      $('bs-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('bs-text-lg');
        $('bs-text-size').setAttribute('aria-pressed', String(on));
        $('bs-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    CORE.wireStudioShortcuts(doc, {
      prefix: 'bs',
      checkPhase: 'check',
      advancePhases: ['identify', 'balance', 'fix'],
      getSession: function () { return session; },
      getPendingMarks: function () { return pendingGroupMarks; },
      renderLive: renderLive,
      onAfterUndo: function () { resetGroupMarks(); renderLive(); announce('Undid last mark.'); },
      onAdvance: function () { session.advancePhase(); resetGroupMarks(); renderLive(); },
      onMarked: function () { resetGroupMarks(); renderLive(); },
      onKey: function (k, ph, ev) {
        if (k === 'v' && ph === 'check' && session && !session.revealed() && visualShield && visualShield.isHidden()) { ev.preventDefault(); visualShield.toggle(); return true; }
        if (k === 'v' && (ph === 'identify' || ph === 'balance' || ph === 'check')) { ev.preventDefault(); cycleBalanceStep(); return true; }
        if (k === 't' && (ph === 'identify' || ph === 'balance' || ph === 'fix') && $('bs-tilt-demo')) { ev.preventDefault(); $('bs-tilt-demo').click(); return true; }
        return false;
      }
    });

    function currentCsv() { return buildBalanceResultCsv(lastSummary, { title: activeTitle }); }
    $('bs-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-balance-equations-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('bs-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved balance-scale results CSV ' + name + '.');
    });
    $('bs-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-balance-equations-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('bs-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-balance-equations-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('bs-save-firmup').addEventListener('click', function () {
      var name = 'Packets-balance-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('bs-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up equations).';
    });
    if (SHELL) {
      shellRecovery = SHELL.createSessionRecovery('alloflow-teach-recovery/bs', {
        doc: doc,
        hostEl: $('bs-setup'),
        restore: function (snap) {
          if (snap.preset && $('bs-preset')) $('bs-preset').value = snap.preset;
          if (snap.itemsText && $('bs-equations')) $('bs-equations').value = snap.itemsText;
          if ($('bs-start')) $('bs-start').click();
        }
      });
      shellRecovery.mountPrompt($('bs-setup'), doc);
      SHELL.wireCopyRecapButton(doc, 'bs-copy-summary', function () { return lastSummary ? SHELL.buildDefaultRecapText(lastSummary, { title: activeTitle + ' — Recap', date: todayIso() }) : ''; }, 'bs-done-status');
      visualShield = SHELL.wireAntiSpoilerVisualShield(doc, { prefix: 'bs', visualElId: 'bs-visual', isCheckPhase: function () { return !!(session && session.phase() === 'check'); }, isRevealed: function () { return !!(session && session.revealed()); }, onToggle: function () { if (session && !(typeof session.isDone === 'function' ? session.isDone() : session.done())) renderLive(); } });
    }
  }

  function buildLessonBlockHandoffHref(learners) { return CORE.buildLessonBlockHandoffHref('algebra_balance_20', learners); }

  function buildBalanceScaleTableDisclosure(doc, eq, showInverse, revealAnswer) {
    var d = doc || (typeof document === 'object' ? document : null);
    if (!d || typeof d.createElement !== 'function' || !eq) return null;
    var leftAction = showInverse
      ? (eq.b > 0 ? ('Subtract ' + eq.b) : eq.b < 0 ? ('Add ' + (-eq.b)) : (eq.a > 1 ? ('Divide by ' + eq.a) : 'Isolate x'))
      : 'Keep equal with right pan';
    var rightAction = showInverse ? leftAction : 'Keep equal with left pan';
    var spec = {
      kind: 'balance-scale',
      caption: 'Balance scale model for ' + eq.displayEq,
      summary: 'Level balance scale showing ' + eq.lhs + ' on the left pan and ' + eq.c + ' on the right pan.' +
        (revealAnswer ? (' Solution: x = ' + eq.x + '.') : ''),
      leftPan: eq.lhs,
      rightPan: String(eq.c),
      leftInverse: leftAction,
      rightInverse: rightAction
    };
    var renderer = (typeof window === 'object' && window && window.AlloPacketMathRender)
      || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
    if (renderer && typeof renderer.createVisualModelDisclosure === 'function') {
      return renderer.createVisualModelDisclosure(d, spec);
    }
    var details = d.createElement('details');
    details.className = 'math-model-table-disclosure';
    details.setAttribute('data-model-kind', 'balance-scale');
    var sum = d.createElement('summary');
    sum.textContent = 'Show visual model as text and table';
    details.appendChild(sum);
    var body = d.createElement('div');
    body.className = 'math-model-table-body';
    var p = d.createElement('p');
    p.className = 'math-model-text-summary';
    p.textContent = spec.summary;
    body.appendChild(p);
    var table = d.createElement('table');
    table.className = 'math-model-data-table';
    var cap = d.createElement('caption');
    cap.textContent = spec.caption;
    table.appendChild(cap);
    var thead = d.createElement('thead');
    var htr = d.createElement('tr');
    ['Pan', 'Expression', 'Action on pan'].forEach(function (h) {
      var th = d.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = h;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);
    var tbody = d.createElement('tbody');
    [['Left pan', eq.lhs, leftAction], ['Right pan', String(eq.c), rightAction]].forEach(function (r) {
      var tr = d.createElement('tr');
      r.forEach(function (v, idx) {
        var cell = d.createElement(idx === 0 ? 'th' : 'td');
        if (idx === 0) cell.setAttribute('scope', 'row');
        cell.textContent = v;
        tr.appendChild(cell);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    body.appendChild(table);
    details.appendChild(body);
    return details;
  }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    PRESETS: PRESETS,
    EXTENDED_PRESETS: EXTENDED_PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    analyzeEquation: analyzeEquation,
    parseEquation: parseEquation,
    parseEquationLines: parseEquationLines,
    buildBalanceScaleSvg: buildBalanceScaleSvg,
    buildBalanceScaleTableDisclosure: buildBalanceScaleTableDisclosure,
    buildEquationFormLines: buildEquationFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    buildSecondaryMathHandoffHref: buildSecondaryMathHandoffHref,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createBalanceSession: createBalanceSession,
    buildBalanceResultCsv: buildBalanceResultCsv,
    buildBalanceWorksheetHtml: buildBalanceWorksheetHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketBalanceTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
