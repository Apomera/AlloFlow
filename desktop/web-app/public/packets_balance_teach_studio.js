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

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 220); }
  function escHtml(v) { return CORE.escHtml(v); }
  function todayIso(now) { return CORE.todayIso(now); }
  function localIso(now) { return CORE.localIso(now); }
  function safeParseJson(raw) { return CORE.safeParseJson(raw); }
  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }
  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function analyzeEquation(rawLine) {
    var line = cleanStr(rawLine, 80).replace(/−/g, '-');
    if (!line) return null;
    var a = 0, b = 0, c = 0;

    // Form 1: [a]x [± b] = c
    var m1 = /^(\d*)\s*[xX](?:\s*([+-])\s*(\d+))?\s*=\s*(\d+)$/.exec(line);
    // Form 2: b + [a]x = c
    var m2 = !m1 ? /^(\d+)\s*\+\s*(\d*)\s*[xX]\s*=\s*(\d+)$/.exec(line) : null;

    if (m1) {
      a = m1[1] ? Number(m1[1]) : 1;
      b = m1[3] ? (m1[2] === '-' ? -Number(m1[3]) : Number(m1[3])) : 0;
      c = Number(m1[4]);
    } else if (m2) {
      b = Number(m2[1]);
      a = m2[2] ? Number(m2[2]) : 1;
      c = Number(m2[3]);
    } else {
      return null;
    }

    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) return null;
    if (a < 1 || a > 6 || Math.abs(b) > 20 || c < 1 || c > 60) return null;
    var afterAddSub = c - b;
    if (afterAddSub < 1 || afterAddSub % a !== 0) return null;
    var x = afterAddSub / a;
    if (x < 1 || x > 20) return null;

    var axStr = a > 1 ? (a + 'x') : 'x';
    var lhs = b > 0 ? (axStr + ' + ' + b) : (b < 0 ? (axStr + ' − ' + (-b)) : axStr);
    var displayEq = lhs + ' = ' + c;
    var id = a + 'x' + (b >= 0 ? ('+' + b) : String(b)) + '=' + c;
    var isTwoStep = a > 1 && b !== 0;
    var tag = isTwoStep
      ? 'Two-Step Linear Equation'
      : (a > 1 ? 'One-Step Multiplication' : (b > 0 ? 'One-Step Addition' : 'One-Step Subtraction'));

    var steps = [];
    if (b > 0) steps.push('Subtract ' + b + ' from BOTH sides → ' + axStr + ' = ' + afterAddSub + '.');
    else if (b < 0) steps.push('Add ' + (-b) + ' to BOTH sides (zero pairs cancel!) → ' + axStr + ' = ' + afterAddSub + '.');
    if (a > 1) steps.push('Divide BOTH sides into ' + a + ' equal groups → x = ' + x + '.');

    var subExpr = (a > 1 ? (a + '(' + x + ')') : String(x)) + (b > 0 ? (' + ' + b) : (b < 0 ? (' − ' + (-b)) : ''));
    var checkText = 'Check: ' + subExpr + ' = ' + (a * x + b) + ' ✓';
    var cue = b !== 0
      ? ('Ask: What is attached to ' + axStr + '? Undo ' + (b > 0 ? ('+' + b) : ('−' + (-b))) + ' on BOTH pans first to keep the scale balanced' + (a > 1 ? (', then divide equally into ' + a + ' groups.') : '.'))
      : ('Ask: How many x-tiles balance ' + c + '? Split both pans into ' + a + ' equal groups.');

    return {
      id: id,
      raw: line,
      a: a,
      b: b,
      c: c,
      x: x,
      afterAddSub: afterAddSub,
      axStr: axStr,
      displayEq: displayEq,
      isTwoStep: isTwoStep,
      tag: tag,
      steps: steps,
      stepsText: steps.join(' '),
      checkText: checkText,
      cue: cue
    };
  }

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

  function drawUnitTokens(doc, parent, x0, yBottom, count, opts) {
    var o = opts || {};
    var crossCount = Math.max(0, Number(o.crossCount) || 0);
    var addedCount = Math.max(0, Number(o.addedCount) || 0);
    var negative = !!o.negative;
    var cvd = !!o.cvdPalette;

    if (count > 24 && !negative) {
      // Compact 10-bars + 1-chips for larger constants (up to 60)
      var tens = Math.floor(count / 10);
      var ones = count % 10;
      var cx = x0;
      for (var t = 0; t < tens; t++) {
        parent.appendChild(svgEl(doc, 'rect', {
          x: cx, y: yBottom - 26, width: 32, height: 22, rx: 4,
          fill: cvd ? OKABE_ITO.orange : '#f59e0b',
          stroke: cvd ? '#7A4E00' : '#92400e',
          'stroke-width': cvd ? 1.8 : 1.4
        }));
        parent.appendChild(svgEl(doc, 'text', { x: cx + 16, y: yBottom - 11, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: cvd ? '#111111' : '#451a03' }, '10'));
        cx += 36;
      }
      for (var u = 0; u < ones; u++) {
        var ux = x0 + u * 18;
        var uy = yBottom - 50;
        parent.appendChild(svgEl(doc, 'rect', {
          x: ux, y: uy, width: 14, height: 14, rx: 3,
          fill: cvd ? '#F0E442' : '#fbbf24',
          stroke: cvd ? '#7A4E00' : '#92400e',
          'stroke-width': cvd ? 1.5 : 1.2
        }));
      }
      if (crossCount > 0) {
        parent.appendChild(svgEl(doc, 'text', { x: x0, y: yBottom - 60, 'font-size': 12, 'font-weight': 800, fill: cvd ? OKABE_ITO.vermillion : '#b91c1c' }, 'Cross out ' + crossCount + ' units (−' + crossCount + ')'));
      }
      return;
    }

    var perRow = 8;
    for (var i = 0; i < count; i++) {
      var col = i % perRow;
      var row = Math.floor(i / perRow);
      var x = x0 + col * 18;
      var y = yBottom - 18 - row * 18;
      var isAdded = addedCount > 0 && i >= (count - addedCount);
      var chipFill = cvd
        ? (negative ? '#FFF1E6' : (isAdded ? '#D6F5EB' : OKABE_ITO.orange))
        : (negative ? '#fee2e2' : (isAdded ? '#d1fae5' : '#fbbf24'));
      var chipStroke = cvd
        ? (negative ? OKABE_ITO.vermillion : (isAdded ? OKABE_ITO.green : '#7A4E00'))
        : (negative ? '#b91c1c' : (isAdded ? '#047857' : '#92400e'));
      var chipText = cvd
        ? (negative ? '#8C3B00' : (isAdded ? '#004D38' : '#111111'))
        : (negative ? '#991b1b' : (isAdded ? '#065f46' : '#451a03'));
      parent.appendChild(svgEl(doc, 'rect', {
        x: x, y: y, width: 15, height: 15, rx: 3,
        fill: chipFill,
        stroke: chipStroke,
        'stroke-width': isAdded ? (cvd ? 2.2 : 1.8) : (cvd ? 1.6 : 1.2),
        'stroke-dasharray': negative ? '3 2' : (cvd && isAdded ? '4 1.5' : '')
      }));
      parent.appendChild(svgEl(doc, 'text', {
        x: x + 7.5, y: y + 11.5, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800,
        fill: chipText
      }, negative ? '−' : (cvd && isAdded ? '+' : '1')));
      if (crossCount > 0 && i >= (count - crossCount)) {
        parent.appendChild(svgEl(doc, 'line', { x1: x - 2, y1: y + 17, x2: x + 17, y2: y - 2, stroke: cvd ? OKABE_ITO.vermillion : '#b91c1c', 'stroke-width': cvd ? 2.5 : 2.2 }));
      }
    }
  }

  function buildBalanceScaleSvg(doc, prob, stage, opts) {
    var o = opts || {};
    var showInverse = stage === 'inverse';
    var revealAnswer = !!o.revealAnswer;
    var cvd = isCvdActive(doc, o);
    var W = 640, H = 278;

    var svgAttrs = {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'bs-visual-svg',
      role: 'img',
      'aria-label': 'Balance scale diagram for ' + prob.displayEq + (showInverse ? ' showing equal inverse operations on both pans' : '')
    };
    if (cvd) svgAttrs['data-cvd-palette'] = 'okabe-ito';
    var svg = svgEl(doc, 'svg', svgAttrs);

    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: cvd ? OKABE_ITO.blue : '#cbd5e1', 'stroke-width': cvd ? 2 : 1.5 }));

    // Fulcrum & level beam
    svg.appendChild(svgEl(doc, 'polygon', { points: '320,176 286,228 354,228', fill: cvd ? OKABE_ITO.blue : '#124e45' }));
    svg.appendChild(svgEl(doc, 'line', { x1: 68, y1: 176, x2: 572, y2: 176, stroke: '#0f172a', 'stroke-width': 6, 'stroke-linecap': 'round' }));
    svg.appendChild(svgEl(doc, 'circle', { cx: 320, cy: 176, r: 16, fill: cvd ? '#E6F4FA' : '#eef6f3', stroke: cvd ? OKABE_ITO.blue : '#124e45', 'stroke-width': 2.5 }));
    svg.appendChild(svgEl(doc, 'text', { x: 320, y: 182, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 900, fill: cvd ? '#004C7A' : '#124e45' }, '='));

    // Left & Right pan plates (distinct stroke pattern when CVD active so pans never rely on color alone)
    svg.appendChild(svgEl(doc, 'rect', { x: 46, y: 164, width: 244, height: 10, rx: 5, fill: cvd ? '#004C7A' : '#334155', stroke: cvd ? OKABE_ITO.blue : 'none', 'stroke-width': cvd ? 1.5 : 0 }));
    svg.appendChild(svgEl(doc, 'rect', { x: 350, y: 164, width: 244, height: 10, rx: 5, fill: cvd ? '#7A3200' : '#334155', stroke: cvd ? OKABE_ITO.vermillion : 'none', 'stroke-width': cvd ? 1.5 : 0, 'stroke-dasharray': cvd ? '6 2' : '' }));

    // Column labels
    svg.appendChild(svgEl(doc, 'text', { x: 168, y: 26, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: cvd ? OKABE_ITO.blue : '#124e45' }, 'Left Pan'));
    svg.appendChild(svgEl(doc, 'text', { x: 472, y: 26, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: cvd ? OKABE_ITO.vermillion : '#1d4ed8' }, 'Right Pan'));

    // Action badge above each pan when showing inverse move
    if (showInverse) {
      var badge = prob.b > 0
        ? ('− ' + prob.b + ' on BOTH pans')
        : (prob.b < 0 ? ('+ ' + (-prob.b) + ' on BOTH pans') : ('÷ ' + prob.a + ' equal groups'));
      [168, 472].forEach(function (bx) {
        svg.appendChild(svgEl(doc, 'rect', {
          x: bx - 78, y: 34, width: 156, height: 22, rx: 11,
          fill: cvd ? '#E6F4FA' : '#d1fae5',
          stroke: cvd ? OKABE_ITO.blue : '#047857',
          'stroke-width': cvd ? 1.8 : 1.2,
          'stroke-dasharray': cvd ? '4 2' : ''
        }));
        svg.appendChild(svgEl(doc, 'text', { x: bx, y: 49, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: cvd ? '#004C7A' : '#065f46' }, badge));
      });
    }

    // Left Pan contents: a x-tiles + b unit chips
    var xCount = prob.a;
    var xW = xCount > 4 ? 32 : 38;
    for (var i = 0; i < xCount; i++) {
      var col = i % 3;
      var row = Math.floor(i / 3);
      var tx = 58 + col * (xW + 6);
      var ty = 130 - row * 34;
      svg.appendChild(svgEl(doc, 'rect', {
        x: tx, y: ty, width: xW, height: 28, rx: 6,
        fill: cvd ? OKABE_ITO.blue : '#0f766e',
        stroke: cvd ? '#003B5C' : '#115e59',
        'stroke-width': cvd ? 2.2 : 1.8
      }));
      svg.appendChild(svgEl(doc, 'text', { x: tx + xW / 2, y: ty + 19, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: '#ffffff' }, 'x'));
    }

    // Constant b on Left Pan (placed to the right of x tiles)
    var bX0 = xCount >= 3 ? 192 : (58 + xCount * (xW + 6) + 10);
    if (prob.b > 0) {
      drawUnitTokens(doc, svg, Math.min(bX0, 174), 162, prob.b, { crossCount: showInverse ? prob.b : 0, cvdPalette: cvd });
    } else if (prob.b < 0) {
      drawUnitTokens(doc, svg, Math.min(bX0, 174), 162, -prob.b, { negative: true, crossCount: showInverse ? (-prob.b) : 0, cvdPalette: cvd });
    }

    // Right Pan contents: c unit chips (or c + |b| if adding to both sides!)
    if (prob.b > 0) {
      drawUnitTokens(doc, svg, 366, 162, prob.c, { crossCount: showInverse ? prob.b : 0, cvdPalette: cvd });
    } else if (prob.b < 0 && showInverse) {
      drawUnitTokens(doc, svg, 366, 162, prob.c + (-prob.b), { addedCount: -prob.b, cvdPalette: cvd });
    } else {
      drawUnitTokens(doc, svg, 366, 162, prob.c, { cvdPalette: cvd });
    }

    // Division equal-groups callout when a > 1 and showInverse
    if (showInverse && prob.a > 1) {
      svg.appendChild(svgEl(doc, 'text', { x: 472, y: 196, 'text-anchor': 'middle', 'font-size': 12.2, 'font-weight': 800, fill: cvd ? OKABE_ITO.blue : '#1d4ed8' },
        prob.axStr + ' = ' + prob.afterAddSub + '  →  split into ' + prob.a + ' equal groups' + (revealAnswer ? (' (' + prob.x + ' each)') : '')));
    }

    // Bottom status bar inside SVG
    var bannerText = revealAnswer
      ? ('Solved: x = ' + prob.x + '   |   ' + prob.checkText)
      : (showInverse
        ? (prob.a > 1 ? ('Balanced after inverse move: ' + prob.axStr + ' = ' + prob.afterAddSub + '  |  Divide both sides by ' + prob.a + ' to find x!') : 'After the same move on both sides, count the units left. What is x?')
        : ('Both pans balance (' + prob.displayEq + ')  |  Press "Show inverse move (V)" to act on both sides'));

    svg.appendChild(svgEl(doc, 'rect', {
      x: 16, y: H - 36, width: W - 32, height: 26, rx: 7,
      fill: cvd ? (revealAnswer ? '#D6F5EB' : (showInverse ? '#E6F4FA' : '#FFF6DC')) : (revealAnswer ? '#d1fae5' : (showInverse ? '#e0f2fe' : '#fef3c7')),
      stroke: cvd ? (revealAnswer ? OKABE_ITO.green : (showInverse ? OKABE_ITO.blue : OKABE_ITO.orange)) : (revealAnswer ? '#047857' : (showInverse ? '#0284c7' : '#d97706')),
      'stroke-width': cvd ? 1.8 : 1.2
    }));
    svg.appendChild(svgEl(doc, 'text', {
      x: W / 2, y: H - 19, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700,
      fill: cvd ? (revealAnswer ? '#004D38' : (showInverse ? '#004C7A' : '#5C3B00')) : (revealAnswer ? '#065f46' : (showInverse ? '#0c4a6e' : '#78350f'))
    }, bannerText));

    return svg;
  }

  function buildEquationFormLines(equations) {
    var list = Array.isArray(equations) ? equations : [];
    var lines = list.map(function (eq) {
      var ans = eq.x;
      var cands = [];
      // Authentic algebra misconceptions!
      if (eq.b > 0) cands.push(Math.round((eq.c + eq.b) / eq.a)); // added b instead of subtracting b!
      if (eq.b < 0) cands.push(Math.max(1, Math.round((eq.c + eq.b) / eq.a))); // subtracted |b| instead of adding!
      if (eq.a > 1) cands.push(eq.afterAddSub); // forgot to divide by a!
      cands.push(ans + 1, ans - 1, ans + 2, ans + eq.a);

      var distractors = [];
      for (var i = 0; i < cands.length && distractors.length < 3; i++) {
        var v = cands[i];
        if (Number.isFinite(v) && v >= 0 && v !== ans && distractors.indexOf(v) < 0) {
          distractors.push(v);
        }
      }
      var bump = 3;
      while (distractors.length < 3) {
        if (distractors.indexOf(ans + bump) < 0) distractors.push(ans + bump);
        bump += 1;
      }
      return 'Solve for x: ' + eq.displayEq + ' | *x = ' + ans + ' | ' + distractors.map(function (d) { return 'x = ' + d; }).join(' | ');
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
    return mathDI.createModelSession(equations, opts, {
      model: 'identify', guided: 'balance', control: 'inverse', showGuided: true,
      parseLearners: parseLearnerCodes, gap: RECHECK_GAP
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
          'x = ' + eq.x,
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
      return '<div class="card">' +
        '<p class="prob"><strong>' + (i + 1) + '.</strong> &nbsp; <span class="eq">' + escHtml(eq.displayEq) + '</span> &nbsp; <span class="tag">[' + escHtml(eq.tag) + ']</span></p>' +
        '<table aria-label="Balance scale equation steps"><thead><tr><th scope="col">Left Pan</th><th scope="col" class="eqc">=</th><th scope="col">Right Pan</th></tr></thead>' +
        '<tbody><tr><td class="pan"></td><td class="eqc">=</td><td class="pan"></td></tr></tbody></table>' +
        '<p class="q">Inverse move on BOTH sides: _______________________ &nbsp; Solution: <strong>x = _____</strong> &nbsp; Check: ________________</p>' +
        '</div>';
    }).join('\n');

    var keys = list.map(function (eq, i) {
      return '<li><strong>' + (i + 1) + '. ' + escHtml(eq.displayEq) + ' → x = ' + eq.x + '</strong> — ' + escHtml(eq.stepsText) + ' (' + escHtml(eq.checkText) + ')</li>';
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
    var initialPreset = CORE && CORE.initialStudioPreset
      ? CORE.initialStudioPreset(PRESETS, win.location && win.location.hash) : PRESETS[0];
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

    try {
      var hash = String((win.location && win.location.hash) || '');
      var m = hash.match(/(?:^|[#&])learners=([^&]+)/i);
      if (m && m[1]) {
        var decoded = decodeURIComponent(m[1]).replace(/[+]/g, ' ');
        var codes = parseLearnerCodes(decoded);
        if (codes.length && !(codes.length === 1 && codes[0] === 'SmallGroup')) {
          $('bs-learner').value = codes.join(', ');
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
          if ($('bs-remember-firmup')) $('bs-remember-firmup').checked = true;
        }
      } catch (_) {}
      renderFirmUpBanner();
    }

    function persistFirmUpIfOptedIn() {
      if (!$('bs-remember-firmup') || !$('bs-remember-firmup').checked) return;
      try {
        if (win.localStorage) win.localStorage.setItem(LOCAL_KEY, JSON.stringify(firmUpStore));
      } catch (_) {}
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
        : 'Enter equations like x + 5 = 12, 3x = 12, or 2x + 3 = 11 (integer x = 1..20).';
    }

    function applyPreset(id) {
      var found = PRESETS.find(function (p) { return p.id === id; });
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
    if ($('bs-move-days')) {
      $('bs-move-days').addEventListener('change', function () {
        firmUpStore.moveOnDays = Math.max(1, Math.min(3, Number($('bs-move-days').value) || 2));
        persistFirmUpIfOptedIn();
      });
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
        firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
        renderFirmUpBanner();
        $('bs-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' waiting firm-up equation(s)).';
      }, function () { $('bs-setup-status').textContent = 'Could not read that firm-up file.'; });
    });

    presetSel.value = initialPreset.id;
    applyPreset(initialPreset.id);
    loadLocalFirmUp();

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

    function resetGroupMarks() {
      pendingGroupMarks = {};
      if (!session) return;
      session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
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
      var code = langSel.value;
      if (!code || !win.AlloPacketStationBilingual) { bar.hidden = true; return; }
      var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
        ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
      if (!pack) { bar.hidden = true; return; }
      bar.hidden = false;
      bar.setAttribute('dir', (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr');
      var s = pack.strings || {};
      var line = ph === 'identify'
        ? (s.intro || s.directions_heading || pack.startLine || 'Keep both sides of the equation balanced.')
        : (ph === 'balance' ? (s.show_worked_example || s.show_how || s.intro || 'Do the same inverse move on both sides.')
          : (ph === 'fix' ? (s.try_again || s.missed || s.intro || 'Try again together.')
            : (s.intro_check || s.check || s.intro || 'Solve for x and check your answer.')));
      bar.textContent = (pack.nativeName ? pack.nativeName + ': ' : '') + line;
    }

    function renderLive() {
      if (!session) return;
      if (session.done()) { finishSession(); return; }
      var item = session.current();
      var eq = item.entry;
      var ph = session.phase();
      var rev = session.revealed();
      var independent = ph === 'check' && !rev && !session.hintShown();
      var showInv = session.inverseShown();
      var isMulti = session.learners().length > 1;

      $('bs-progress').textContent = (session.turnIndex() + 1) + ' of ' + session.totalTurns();
      $('bs-tag').textContent = independent && !item.isRecheck && !item.isFirmUp ? 'Your turn' : item.isRecheck ? 'Delayed return' : (item.isFirmUp ? '1-min firm-up' : eq.tag);
      $('bs-eq-text').textContent = eq.displayEq;

      var ansBox = $('bs-ans-box');
      ansBox.textContent = rev ? ('x = ' + eq.x) : 'x = ?';
      ansBox.classList.toggle('bs-ans-revealed', rev);

      $('bs-cue-box').hidden = independent;
      $('bs-cue-box').textContent = independent ? '' : rev ? (eq.stepsText + '  ' + eq.checkText) : eq.cue;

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
      invBtn.textContent = showInv ? 'Show starting balance (V)' : 'Show inverse move on both pans (V)';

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
        $('bs-fix-steps').textContent = eq.stepsText;
        $('bs-fix-check').textContent = eq.checkText;
        $('bs-next-phase').hidden = true; $('bs-reveal').hidden = true;
        $('bs-got-it').hidden = true; $('bs-not-yet').hidden = true;
        $('bs-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'bs', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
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
      var sel = PRESETS.find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Balance-Scale Equations';
      session = createBalanceSession(list, { firmUpEntries: useFirmUp, firmUpStore: firmUpStore, day: todayIso(), learners: parseLearnerCodes($('bs-learner').value) });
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
    if ($('bs-done-family-note')) {
      $('bs-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseEquationLines($('bs-equations').value);
        var name = 'Packets-equations-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Balance-Scale Equations',
          items: entries.map(function (eq) { return { primary: eq.displayEq + ' → x = ' + eq.x, secondary: eq.checkText }; }),
          homeTip: 'Ask your child to explain how doing the same move on BOTH sides keeps the equation balanced, then plug x back in to check!',
          homeLang: langSel ? String(langSel.value || '') : '',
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

    $('bs-toggle-inverse').addEventListener('click', function () {
      if (!session) return;
      var shown = session.toggleInverse();
      renderLive();
      announce(shown ? 'Showing inverse move on both pans.' : 'Showing starting balanced equation.');
    });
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

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.bs-board-tools, .bs-controls, #bs-group-marks');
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

      // Escape closes open disclosure panels/menus cleanly from any screen, and exits board mode when live
      if (k === 'escape') {
        if (!$('bs-live').hidden && doc.body.classList.contains('bs-board-mode')) {
          ev.preventDefault();
          CORE.wireBoardEscapeFocus(doc, { toggleId: 'bs-board-toggle' });
          return;
        }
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

      // Smooth arrow/Home/End navigation across interactive control groups without trapping Tab focus
      if (k === 'arrowright' || k === 'arrowleft' || k === 'home' || k === 'end') {
        if (navigateControlGroup(tgt, k)) { ev.preventDefault(); return; }
      }

      if ($('bs-live').hidden || !session) return;
      var ph = session.phase();
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('bs-text-size')) { ev.preventDefault(); $('bs-text-size').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('bs-board-toggle').click(); return; }
      if (k === 'c' && $('bs-cvd-toggle')) { ev.preventDefault(); $('bs-cvd-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); } return; }
      if (k === 'v' && (ph === 'identify' || ph === 'balance' || ph === 'check')) { ev.preventDefault(); $('bs-toggle-inverse').click(); return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'identify' || ph === 'balance') { ev.preventDefault(); $('bs-next-phase').click(); }
        else if (ph === 'fix') { ev.preventDefault(); $('bs-fix-continue').click(); }
      } else if (k === 'r' && ph === 'check' && !session.revealed()) {
        ev.preventDefault(); $('bs-reveal').click();
      } else if (k === 'g' && ph === 'check') {
        ev.preventDefault(); $('bs-got-it').click();
      } else if (k === 'n' && ph === 'check') {
        ev.preventDefault(); $('bs-not-yet').click();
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
    parseLearnerCodes: parseLearnerCodes,
    analyzeEquation: analyzeEquation,
    parseEquationLines: parseEquationLines,
    buildBalanceScaleSvg: buildBalanceScaleSvg,
    buildBalanceScaleTableDisclosure: buildBalanceScaleTableDisclosure,
    buildEquationFormLines: buildEquationFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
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
