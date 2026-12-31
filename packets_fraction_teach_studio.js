// AlloFlow Packets: On-Screen Fraction Comparison & Equivalence Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Pure-DOM aligned equal-whole SVG fraction strips + 0-1 number lines, deterministic strategy cues,
// Small-Group scoring (1-6 code names), delayed return after 2 pairs, 2-day firm-up queue,
// standard alloflow-packet-result/1 CSV (activity: manip_fraction_bars), and zero-script printable SVG worksheet.
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction) || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var FIRMUP_KIND = 'alloflow-fraction-firmup/1';
  var STORE_KEY = 'alloflow-fraction-teach-firmup/1';
  var DEFAULT_MOVE_ON_DAYS = 2;
  var WAIT_MS = 5000;
  var MAX_PAIRS = 16;
  var MAX_RECHECKS = 2;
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
      id: 'unit_bias_g3',
      title: 'Unit Fractions & Same-Numerator Reasoning (Grade 3)',
      lines: '1/4 vs 1/8\n1/6 vs 1/3\n1/5 vs 1/2\n2/3 vs 2/5\n3/8 vs 3/4'
    },
    {
      id: 'equiv_half_g35',
      title: 'Equivalence & Benchmark to 1/2 (Grades 3–5)',
      lines: '1/2 vs 2/4\n2/3 vs 4/6\n3/8 vs 1/2\n5/8 vs 1/2\n3/4 vs 6/8'
    },
    {
      id: 'unlike_den_g46',
      title: 'Unlike Denominators & Common-Unit Reasoning (Grades 4–6)',
      lines: '2/3 vs 3/4\n2/3 vs 3/5\n5/6 vs 7/8\n4/6 vs 2/3\n3/4 vs 5/8'
    }
  ];

  var EXTENDED_PRESETS = [
    {
      id: 'mixed_improper_hundredths_g46',
      title: 'Mixed Numbers, Improper Fractions & Tenths/Hundredths (Grades 4–6)',
      lines: '3/10 vs 30/100\n4/10 vs 38/100\n1 1/3 vs 5/4\n7/4 vs 1 1/2\n0/4 vs 1/8'
    },
    {
      id: 'fraction_ops_add_sub',
      title: 'Extended: Fraction Addition & Subtraction with Common Denominators (+, −)',
      lines: '1/2 + 1/4\n3/4 - 1/8\n2/3 + 1/6\n5/6 - 1/2\n1/3 + 1/4\n7/8 - 1/4'
    }
  ];

  function allPresets() { return PRESETS.concat(EXTENDED_PRESETS); }

  function todayIso(now) { return CORE.todayIso(now); }

  function localIso(now) { return CORE.localIso(now); }

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 200); }

  function escHtml(v) { return CORE.escHtml(v); }

  function safeParseJson(raw) { return CORE.safeParseJson(raw); }

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function formatFractionLabel(n, d, asMixed) {
    if (asMixed && n > d && d > 1) {
      var w = Math.floor(n / d);
      var r = n % d;
      return r ? (w + ' ' + r + '/' + d) : String(w);
    }
    return n + '/' + d;
  }

  function parseOneFractionToken(raw) {
    var s = String(raw || '').trim();
    var mMix = /^(\d{1,2})\s+(\d{1,3})\s*\/\s*(\d{1,3})$/.exec(s);
    if (mMix) {
      var w = Number(mMix[1]), rn = Number(mMix[2]), d = Number(mMix[3]);
      if (d < 2 || d > 100 || w < 1 || w > 3 || rn < 0 || rn >= d) return null;
      var totalN = w * d + rn;
      if (totalN > 4 * d) return null;
      return { n: totalN, d: d, whole: w, rem: rn, isMixed: true, label: w + ' ' + rn + '/' + d };
    }
    var mFrac = /^(\d{1,3})\s*\/\s*(\d{1,3})$/.exec(s);
    if (mFrac) {
      var n = Number(mFrac[1]), dn = Number(mFrac[2]);
      if (dn < 2 || dn > 100 || n < 0 || n > 4 * dn) return null;
      return { n: n, d: dn, whole: Math.floor(n / dn), rem: n % dn, isMixed: false, label: n + '/' + dn };
    }
    return null;
  }

  function analyzePair(na, da, nb, db, meta) {
    var m = meta && typeof meta === 'object' ? meta : {};
    var left = na * db;
    var right = nb * da;
    var rel = left === right ? '=' : (left > right ? '>' : '<');
    var labelA = m.labelA || (na + '/' + da);
    var labelB = m.labelB || (nb + '/' + db);
    var isMixedA = !!m.isMixedA;
    var isMixedB = !!m.isMixedB;
    var wholeA = isMixedA ? Math.floor(na / da) : 0;
    var remA = isMixedA ? (na % da) : na;
    var wholeB = isMixedB ? Math.floor(nb / db) : 0;
    var remB = isMixedB ? (nb % db) : nb;
    var isImproper = na > da || nb > db;
    var isTenthsHundredths = (da === 10 && db === 100) || (da === 100 && db === 10) || da === 100 || db === 100;
    var common = lcm(da, db);
    var strategyTag = 'Common denominator';
    var strategyCue = '';
    var proof = '';

    if (na === 0 || nb === 0) {
      strategyTag = 'Zero fraction';
      strategyCue = 'A numerator of 0 means zero shaded pieces (0 wholes), no matter how many parts the whole is cut into.';
      proof = rel === '='
        ? (labelA + ' = ' + labelB + ' because both equal 0 (zero shaded pieces).')
        : (labelA + ' ' + rel + ' ' + labelB + ' because ' + (na === 0 ? labelA : labelB) + ' equals 0 while ' + (na === 0 ? labelB : labelA) + ' has shaded pieces greater than 0.');
    } else if (rel === '=') {
      strategyTag = isTenthsHundredths ? 'Tenths & hundredths equivalence' : 'Equivalent fractions';
      strategyCue = isTenthsHundredths
        ? 'Each tenth equals 10 hundredths (×10 to numerator and denominator). Check whether both shade the exact same amount.'
        : 'Check if multiplying or dividing numerator and denominator by the same number makes both fractions match.';
      proof = labelA + ' = ' + labelB + ' because both equal ' + (na * (common / da)) + '/' + common + ' of the exact same whole.';
    } else if (isTenthsHundredths && ((da === 10 && db === 100) || (da === 100 && db === 10))) {
      strategyTag = 'Tenths & hundredths';
      var eqA100 = na * (100 / da);
      var eqB100 = nb * (100 / db);
      strategyCue = 'Convert tenths to hundredths (×10): every 1/10 is 10/100, then compare hundredths directly.';
      proof = labelA + ' = ' + eqA100 + '/100 and ' + labelB + ' = ' + eqB100 + '/100, so ' + labelA + ' ' + rel + ' ' + labelB + '.';
    } else if (isImproper) {
      strategyTag = 'Compare wholes & leftovers';
      var wA = Math.floor(na / da), rA = na % da;
      var wB = Math.floor(nb / db), rB = nb % db;
      strategyCue = 'Count how many full wholes each fraction makes first, then compare the leftover fractional parts.';
      var convA = labelA + (wA > 0 ? (' (' + formatFractionLabel(na, da, true) + ')') : '');
      var convB = labelB + (wB > 0 ? (' (' + formatFractionLabel(nb, db, true) + ')') : '');
      if (wA !== wB) {
        proof = convA + ' has ' + wA + (wA === 1 ? ' whole' : ' wholes') + ' while ' + convB + ' has ' + wB + ', so ' + labelA + ' ' + rel + ' ' + labelB + '.';
      } else {
        proof = 'Both have ' + wA + ' whole; comparing leftovers ' + rA + '/' + da + ' and ' + rB + '/' + db + ' gives ' + labelA + ' ' + rel + ' ' + labelB + '.';
      }
    } else if (da === db) {
      strategyTag = 'Same denominator';
      strategyCue = 'Both wholes are cut into the exact same size pieces (1/' + da + '), so compare how many pieces you have.';
      proof = labelA + ' ' + rel + ' ' + labelB + ' because ' + na + ' pieces of size 1/' + da + ' is ' + (rel === '>' ? 'more' : 'less') + ' than ' + nb + '.';
    } else if (na === nb) {
      strategyTag = 'Same numerator';
      strategyCue = 'Same number of pieces (' + na + '): cutting one whole into MORE pieces makes EACH piece SMALLER.';
      proof = labelA + ' ' + rel + ' ' + labelB + ' because 1/' + da + ' pieces are ' + (da < db ? 'larger' : 'smaller') + ' than 1/' + db + ' pieces.';
    } else if ((2 * na < da && 2 * nb >= db) || (2 * na >= da && 2 * nb < db) || (2 * na === da) || (2 * nb === db)) {
      strategyTag = 'Benchmark to 1/2';
      strategyCue = 'Compare each fraction to 1/2: is it less than half, exactly half, or more than half?';
      var sideA = 2 * na === da ? 'equals 1/2' : (2 * na < da ? 'is less than 1/2' : 'is greater than 1/2');
      var sideB = 2 * nb === db ? 'equals 1/2' : (2 * nb < db ? 'is less than 1/2' : 'is greater than 1/2');
      proof = labelA + ' ' + sideA + ' while ' + labelB + ' ' + sideB + ', so ' + labelA + ' ' + rel + ' ' + labelB + '.';
    } else if (da - na === 1 && db - nb === 1) {
      strategyTag = 'Distance from 1 whole';
      strategyCue = 'Both are 1 unit piece away from 1 whole — whichever is missing the SMALLER piece is closer to 1.';
      proof = labelA + ' is 1/' + da + ' away from 1 and ' + labelB + ' is 1/' + db + ' away from 1, so ' + labelA + ' ' + rel + ' ' + labelB + '.';
    } else {
      var eqA = na * (common / da);
      var eqB = nb * (common / db);
      strategyCue = 'Convert both fractions to the same unit size (common denominator ' + common + ') to compare equal pieces.';
      proof = labelA + ' = ' + eqA + '/' + common + ' and ' + labelB + ' = ' + eqB + '/' + common + ', so ' + labelA + ' ' + rel + ' ' + labelB + '.';
    }

    return {
      key: labelA + '|' + labelB,
      na: na, da: da, nb: nb, db: db,
      wholeA: wholeA, remA: remA, isMixedA: isMixedA,
      wholeB: wholeB, remB: remB, isMixedB: isMixedB,
      isImproper: isImproper,
      isTenthsHundredths: isTenthsHundredths,
      commonDenom: common,
      labelA: labelA,
      labelB: labelB,
      rel: rel,
      strategyTag: strategyTag,
      strategyCue: strategyCue,
      proof: proof
    };
  }

  function formatReducedFraction(num, den) {
    if (!den) return '0';
    if (num === 0) return '0/' + den;
    var sign = num < 0 ? '−' : '';
    var absN = Math.abs(num);
    var g = gcd(absN, den);
    var rn = absN / g;
    var rd = den / g;
    if (rd === 1) return sign + String(rn);
    if (rn > rd) {
      var w = Math.floor(rn / rd);
      var rem = rn % rd;
      return sign + w + ' ' + rem + '/' + rd + ' (' + sign + rn + '/' + rd + ')';
    }
    return sign + rn + '/' + rd;
  }

  function analyzeOperation(na, da, nb, db, op, opts) {
    var o = opts || {};
    var common = lcm(da, db);
    var eqA = na * (common / da);
    var eqB = nb * (common / db);
    var resNum = op === '-' ? (eqA - eqB) : (eqA + eqB);
    var labelA = o.labelA || (na + '/' + da);
    var labelB = o.labelB || (nb + '/' + db);
    var opSym = op === '-' ? '−' : '+';
    var resLabel = formatReducedFraction(resNum, common);
    var rawRes = (resNum < 0 ? '−' : '') + Math.abs(resNum) + '/' + common;
    var proof = labelA + ' ' + opSym + ' ' + labelB + ' = ' + eqA + '/' + common + ' ' + opSym + ' ' + eqB + '/' + common + ' = ' + rawRes + (resLabel !== rawRes ? (' = ' + resLabel) : '');
    return {
      key: labelA + opSym + labelB,
      mode: 'operation',
      op: op,
      opSym: opSym,
      na: na, da: da, nb: nb, db: db,
      wholeA: Math.floor(na / da), remA: na % da, isMixedA: !!o.isMixedA,
      wholeB: Math.floor(nb / db), remB: nb % db, isMixedB: !!o.isMixedB,
      isImproper: na > da || nb > db || Math.abs(resNum) > common,
      isTenthsHundredths: da === 10 || da === 100 || db === 10 || db === 100,
      commonDenom: common,
      eqNumA: eqA,
      eqNumB: eqB,
      resultNum: resNum,
      resultDen: common,
      resultLabel: resLabel,
      labelA: labelA,
      labelB: labelB,
      rel: opSym,
      strategyTag: 'Common-Denominator ' + (op === '-' ? 'Subtraction' : 'Addition'),
      strategyCue: 'Split both bars into equal ' + common + 'ths first (' + eqA + '/' + common + ' ' + opSym + ' ' + eqB + '/' + common + '), then ' + (op === '-' ? 'subtract' : 'combine') + ' the numerators — keep the denominator!',
      proof: proof
    };
  }

  function parseFractionLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    var opRe = /^(\d+\s+\d+\s*\/\s*\d+|\d+\s*\/\s*\d+)\s*([+\-\u2212])\s*(\d+\s+\d+\s*\/\s*\d+|\d+\s*\/\s*\d+)(?:\s*=\s*.*)?$/i;
    var splitRe = /^(.+?)\s*(?:\bvs\.?\b|\band\b|,|[<>=?]+|\|)\s*(.+)$/i;
    for (var i = 0; i < lines.length && out.length < MAX_PAIRS; i++) {
      var opM = opRe.exec(lines[i]);
      if (opM) {
        var oA = parseOneFractionToken(opM[1]);
        var oB = parseOneFractionToken(opM[3]);
        if (oA && oB) {
          var opKind = opM[2] === '+' ? '+' : '-';
          var opEntry = analyzeOperation(oA.n, oA.d, oB.n, oB.d, opKind, {
            labelA: oA.label, labelB: oB.label, isMixedA: oA.isMixed, isMixedB: oB.isMixed
          });
          if (!seen[opEntry.key]) {
            seen[opEntry.key] = true;
            out.push(opEntry);
          }
          continue;
        }
      }
      var m = splitRe.exec(lines[i]);
      if (!m) continue;
      var tokA = parseOneFractionToken(m[1]);
      var tokB = parseOneFractionToken(m[2]);
      if (!tokA || !tokB) continue;
      var pair = analyzePair(tokA.n, tokA.d, tokB.n, tokB.d, {
        labelA: tokA.label,
        labelB: tokB.label,
        isMixedA: tokA.isMixed,
        isMixedB: tokB.isMixed
      });
      if (seen[pair.key]) continue;
      seen[pair.key] = true;
      out.push(pair);
    }
    return out;
  }

  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }

  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function parseHashLearners(hashStr) {
    var m = /(?:^|[#&])learners=([^&]+)/.exec(String(hashStr || ''));
    if (!m) return [];
    var decoded = '';
    try { decoded = decodeURIComponent(m[1]); } catch (_) { return []; }
    var raw = parseLearnerCodes(decoded);
    return (raw.length === 1 && raw[0] === 'SmallGroup' && !/smallgroup/i.test(decoded)) ? [] : raw;
  }

  // Pure-DOM dual SVG: aligned equal-whole fraction bars + aligned number line (zero innerHTML).
  // Supports proper, 0/d, improper/mixed (> 1), tenths/hundredths (d <= 100), dashed common-denominator overlay, and Okabe-Ito CVD palette!
  function buildFractionCompareSvg(doc, pair, opts) {
    var o = opts || {};
    var cvd = isCvdActive(doc, o);
    var isOp = pair && pair.mode === 'operation';
    var showCommon = !!o.showCommonDenom || isOp;
    var shadeA = (o.interactiveShade && typeof o.interactiveShade.aNum === 'number') ? o.interactiveShade.aNum : pair.na;
    var shadeB = (o.interactiveShade && typeof o.interactiveShade.bNum === 'number') ? o.interactiveShade.bNum : pair.nb;
    var valA = shadeA / pair.da;
    var valB = shadeB / pair.db;
    var valRes = isOp ? Math.max(0, (pair.resultNum || 0) / (pair.resultDen || 1)) : 0;
    var maxWholes = Math.max(1, Math.min(4, Math.ceil(Math.max(valA, valB, valRes, 0.001))));
    var com = pair.commonDenom || lcm(pair.da, pair.db);
    var H = isOp ? 258 : (showCommon ? 212 : 185);
    var svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 600 ' + H);
    svg.setAttribute('class', 'fr-visual-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('aria-label', 'Aligned fraction strips and 0 to 1 number line comparing ' + pair.labelA + ' and ' + pair.labelB);
    if (cvd) svg.setAttribute('data-cvd-palette', 'okabe-ito');

    var x0 = 76, barW = 488;
    var wholeW = barW / maxWholes;
    function addEl(tag, attrs, text, parent) {
      var el = doc.createElementNS(SVG_NS, tag);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, String(attrs[k])); });
      if (text != null) el.textContent = String(text);
      (parent || svg).appendChild(el);
      return el;
    }

    if (cvd) {
      var defs = addEl('defs', {});
      var patA = addEl('pattern', { id: 'fr-cvd-hatch-a', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, null, defs);
      addEl('rect', { width: 8, height: 8, fill: OKABE_ITO.sky }, null, patA);
      addEl('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: OKABE_ITO.blue, 'stroke-width': 4 }, null, patA);
      var patB = addEl('pattern', { id: 'fr-cvd-hatch-b', width: 8, height: 8, patternUnits: 'userSpaceOnUse' }, null, defs);
      addEl('rect', { width: 8, height: 8, fill: '#FFF4D6' }, null, patB);
      addEl('rect', { x: 1, y: 1, width: 3.5, height: 3.5, fill: OKABE_ITO.orange }, null, patB);
      addEl('rect', { x: 4.5, y: 4.5, width: 3, height: 3, fill: OKABE_ITO.vermillion }, null, patB);
    }

    function drawStrip(y, n, d, fillColor, label, barKey, strokeColor, dash) {
      var stCol = strokeColor || '#124e45';
      addEl('text', { x: 36, y: y + 22, 'text-anchor': 'middle', 'font-size': label.length > 5 ? 13.5 : 16, 'font-weight': 800, fill: cvd ? stCol : '#163531', 'font-family': 'system-ui, sans-serif' }, label);
      var totalUnits = d * maxWholes;
      var outerAttrs = { x: x0, y: y, width: barW, height: 34, fill: '#ffffff', stroke: stCol, 'stroke-width': cvd ? 2.4 : 2 };
      if (dash) outerAttrs['stroke-dasharray'] = dash;
      addEl('rect', outerAttrs);
      if (totalUnits <= 24) {
        var segW = barW / totalUnits;
        for (var i = 0; i < totalUnits; i++) {
          var isShaded = i < n;
          var segAttrs = {
            x: (x0 + i * segW).toFixed(2), y: y, width: segW.toFixed(2), height: 34,
            fill: isShaded ? fillColor : '#ffffff',
            stroke: stCol, 'stroke-width': cvd ? 2 : 1.2
          };
          if (dash) segAttrs['stroke-dasharray'] = dash;
          if (barKey) {
            segAttrs['data-fr-bar'] = barKey;
            segAttrs['data-fr-seg'] = String(i + 1);
            segAttrs.role = 'button';
            segAttrs.tabindex = '0';
            segAttrs['aria-label'] = 'Shade ' + (i + 1) + '/' + d + ' on ' + label + ' bar';
          }
          addEl('rect', segAttrs);
          if (i > 0 && i % d === 0) {
            addEl('line', {
              x1: (x0 + i * segW).toFixed(2), y1: y,
              x2: (x0 + i * segW).toFixed(2), y2: y + 34,
              stroke: '#0f172a', 'stroke-width': 3
            });
          }
        }
      } else {
        var shadeW = Math.min(barW, Math.max(0, (n / totalUnits) * barW));
        if (shadeW > 0) {
          addEl('rect', { x: x0, y: y, width: shadeW.toFixed(2), height: 34, fill: fillColor, stroke: 'none' });
        }
        for (var w = 0; w < maxWholes; w++) {
          for (var t = 1; t < 10; t++) {
            var tx = x0 + (w + t / 10) * wholeW;
            addEl('line', { x1: tx.toFixed(2), y1: y, x2: tx.toFixed(2), y2: y + 34, stroke: stCol, 'stroke-width': 1.2, opacity: 0.7 });
          }
          if (w > 0) {
            var wx = x0 + w * wholeW;
            addEl('line', { x1: wx.toFixed(2), y1: y, x2: wx.toFixed(2), y2: y + 34, stroke: '#0f172a', 'stroke-width': 3 });
          }
        }
      }
      addEl('rect', { x: x0, y: y, width: barW, height: 34, fill: 'none', stroke: '#124e45', 'stroke-width': 2 });
    }

    drawStrip(16, shadeA, pair.da, cvd ? 'url(#fr-cvd-hatch-a)' : '#6ee7b7', shadeA === pair.na ? pair.labelA : (shadeA + '/' + pair.da), 'a', cvd ? OKABE_ITO.blue : '#124e45', '');
    drawStrip(64, shadeB, pair.db, cvd ? 'url(#fr-cvd-hatch-b)' : '#fde68a', shadeB === pair.nb ? pair.labelB : (shadeB + '/' + pair.db), 'b', cvd ? OKABE_ITO.vermillion : '#124e45', cvd ? '5 2' : '');
    if (isOp) {
      var resShown = o.revealAnswer !== false;
      var resGroup = addEl('g', { 'data-fr-op-result': '1' });
      var resLabelText = resShown ? (pair.resultLabel || '?') : '?';
      drawStrip(112, resShown ? Math.max(0, pair.resultNum) : 0, com, cvd ? OKABE_ITO.sky : '#93c5fd', resLabelText, '', cvd ? OKABE_ITO.purple : '#124e45', '');
      resGroup.appendChild(addEl('text', { x: x0 + barW / 2, y: 162, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#1e3a8a', 'font-family': 'system-ui, sans-serif' },
        pair.eqNumA + '/' + com + ' ' + pair.opSym + ' ' + pair.eqNumB + '/' + com + ' = ' + (resShown ? pair.resultLabel : '?')));
    }

    if (showCommon) {
      var ovGroup = addEl('g', { 'data-fr-common-denom': String(com) });
      var totalSub = com * maxWholes;
      var stepSub = totalSub <= 48 ? 1 : (com === 100 ? 10 : Math.ceil(totalSub / 40));
      for (var s = stepSub; s < totalSub; s += stepSub) {
        var sx = x0 + (s / totalSub) * barW;
        addEl('line', { x1: sx.toFixed(2), y1: 14, x2: sx.toFixed(2), y2: 52, stroke: '#0f766e', 'stroke-width': 1.3, 'stroke-dasharray': '4 3' }, null, ovGroup);
        addEl('line', { x1: sx.toFixed(2), y1: 62, x2: sx.toFixed(2), y2: 100, stroke: '#b45309', 'stroke-width': 1.3, 'stroke-dasharray': '4 3' }, null, ovGroup);
      }
      var eqA = shadeA * (com / pair.da);
      var eqB = shadeB * (com / pair.db);
      var badgeY = isOp ? 228 : 184;
      addEl('rect', { x: x0, y: badgeY, width: barW, height: 22, rx: 6, fill: '#e0f2fe', stroke: '#0284c7', 'stroke-width': 1.2 }, null, ovGroup);
      addEl('text', { x: x0 + barW / 2, y: badgeY + 15, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#0c4a6e', 'font-family': 'system-ui, sans-serif' },
        'Common unit 1/' + com + ':   ' + pair.labelA + ' = ' + eqA + '/' + com + '   |   ' + pair.labelB + ' = ' + eqB + '/' + com, ovGroup);
    }

    var ly = isOp ? 192 : 136;
    addEl('line', { x1: x0, y1: ly, x2: x0 + barW, y2: ly, stroke: '#163531', 'stroke-width': 3 });
    var ticks = [];
    for (var k = 0; k <= maxWholes * 2; k++) {
      var f = k / (maxWholes * 2);
      var lbl = k % 2 === 0 ? String(k / 2) : (k === 1 ? '1/2' : (Math.floor(k / 2) + ' 1/2'));
      ticks.push({ f: f, lbl: lbl });
    }
    ticks.forEach(function (tk) {
      var tx = x0 + tk.f * barW;
      addEl('line', { x1: tx.toFixed(2), y1: ly - 8, x2: tx.toFixed(2), y2: ly + 8, stroke: '#163531', 'stroke-width': 2 });
      addEl('text', { x: tx.toFixed(2), y: ly + 25, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#334155', 'font-family': 'system-ui, sans-serif' }, tk.lbl);
    });

    // Plot both fractions on the aligned number line (retain 2 circle markers for contract parity)
    var pxA = x0 + (valA / maxWholes) * barW;
    var pxB = x0 + (valB / maxWholes) * barW;
    addEl('circle', { cx: pxA.toFixed(2), cy: ly - 10, r: 7, fill: cvd ? OKABE_ITO.blue : '#059669', stroke: cvd ? '#003B5C' : '#064e3b', 'stroke-width': cvd ? 2.4 : 2 });
    addEl('text', { x: pxA.toFixed(2), y: ly - 22, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: cvd ? '#004C7A' : '#065f46', 'font-family': 'system-ui, sans-serif' }, pair.labelA);
    var dotBAttrs = { cx: pxB.toFixed(2), cy: ly + 10, r: 7, fill: cvd ? OKABE_ITO.vermillion : '#d97706', stroke: cvd ? '#5C2200' : '#78350f', 'stroke-width': cvd ? 2.4 : 2 };
    if (cvd) dotBAttrs['stroke-dasharray'] = '3 1.5';
    addEl('circle', dotBAttrs);
    addEl('text', { x: pxB.toFixed(2), y: ly + 42, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: cvd ? '#8C3B00' : '#92400e', 'font-family': 'system-ui, sans-serif' }, pair.labelB);

    return svg;
  }

  function buildPrintableStripSvg(pair, opts) {
    var o = (opts && typeof opts === 'object') ? opts : { cvdPalette: !!opts };
    var shade = !!o.shaded;
    var useCvd = !!o.cvdPalette;
    var valA = pair.na / pair.da;
    var valB = pair.nb / pair.db;
    var maxWholes = Math.max(1, Math.min(4, Math.ceil(Math.max(valA, valB, 0.001))));
    var x0 = 62, barW = 514;
    var wholeW = barW / maxWholes;
    function strip(y, n, d, label, fill, strokeColor, dash) {
      var stCol = strokeColor || '#124e45';
      var stW = useCvd ? '2.2' : '1.8';
      var dashAttr = dash ? (' stroke-dasharray="' + dash + '"') : '';
      var out = '<text x="29" y="' + (y + 18) + '" text-anchor="middle" font-size="' + (label.length > 5 ? 11.5 : 14) + '" font-weight="700">' + escHtml(label) + '</text>';
      out += '<rect x="' + x0 + '" y="' + y + '" width="' + barW + '" height="26" fill="#fff" stroke="' + stCol + '" stroke-width="' + stW + '"' + dashAttr + '/>';
      var totalUnits = d * maxWholes;
      if (shade && n > 0) {
        var swShade = Math.min(barW, (n / totalUnits) * barW);
        out += '<rect x="' + x0 + '" y="' + y + '" width="' + swShade.toFixed(1) + '" height="26" fill="' + fill + '"/>';
      }
      if (totalUnits <= 24) {
        var sw = barW / totalUnits;
        for (var i = 1; i < totalUnits; i++) {
          var isW = i % d === 0;
          out += '<line x1="' + (x0 + i * sw).toFixed(1) + '" y1="' + y + '" x2="' + (x0 + i * sw).toFixed(1) + '" y2="' + (y + 26) + '" stroke="' + (isW ? '#0f172a' : stCol) + '" stroke-width="' + (isW ? 2.6 : (useCvd ? 1.8 : 1.5)) + '"' + (isW ? '' : dashAttr) + '/>';
        }
      } else {
        for (var w = 0; w < maxWholes; w++) {
          for (var t = 1; t < 10; t++) {
            var tx = x0 + (w + t / 10) * wholeW;
            out += '<line x1="' + tx.toFixed(1) + '" y1="' + y + '" x2="' + tx.toFixed(1) + '" y2="' + (y + 26) + '" stroke="' + stCol + '" stroke-width="1.1"/>';
          }
          if (w > 0) {
            var wx = x0 + w * wholeW;
            out += '<line x1="' + wx.toFixed(1) + '" y1="' + y + '" x2="' + wx.toFixed(1) + '" y2="' + (y + 26) + '" stroke="#0f172a" stroke-width="2.6"/>';
          }
        }
      }
      out += '<rect x="' + x0 + '" y="' + y + '" width="' + barW + '" height="26" fill="none" stroke="' + stCol + '" stroke-width="' + stW + '"' + dashAttr + '/>';
      return out;
    }
    return '<svg viewBox="0 0 600 84" width="100%" height="74" role="img" focusable="false" aria-label="Fraction strip comparison for ' + escHtml(pair.labelA) + ' and ' + escHtml(pair.labelB) + '">' +
      strip(8, pair.da, pair.labelA, useCvd ? OKABE_ITO.blue : '#124e45', '') +
      strip(44, pair.db, pair.labelB, useCvd ? OKABE_ITO.vermillion : '#124e45', useCvd ? '5 2' : '') +
      '</svg>';
  }

  function normalizeFirmUpStore(raw) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var moveDays = Math.max(1, Math.min(3, Math.floor(Number(src.moveOnDays) || DEFAULT_MOVE_ON_DAYS)));
    var items = Object.create(null);
    if (src.items && typeof src.items === 'object') {
      Object.keys(src.items).forEach(function (k) {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
        var it = src.items[k];
        if (!it || typeof it !== 'object' || !it.da || !it.db) return;
        var p = analyzePair(Number(it.na), Number(it.da), Number(it.nb), Number(it.db), {
          labelA: it.labelA || undefined,
          labelB: it.labelB || undefined,
          isMixedA: !!it.isMixedA,
          isMixedB: !!it.isMixedB
        });
        var days = Array.isArray(it.firstTryDays)
          ? it.firstTryDays.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d)); })
          : [];
        items[p.key] = Object.assign({}, p, { firstTryDays: Array.from(new Set(days)).sort(),
          lastMiss: /^\d{4}-\d{2}-\d{2}$/.test(it.lastMiss) ? it.lastMiss : '', active: it.active !== false });
      });
    }
    return { kind: FIRMUP_KIND, moveOnDays: moveDays, items: items };
  }

  function activeFirmUpEntries(store) {
    var st = normalizeFirmUpStore(store);
    return Object.keys(st.items).map(function (k) { return st.items[k]; }).filter(function (it) { return it.active; });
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
        var mergedDays = Array.from(new Set((base.items[k].firstTryDays || []).concat(inItem.firstTryDays || []))).sort();
        base.items[k] = Object.assign({}, base.items[k], {
          firstTryDays: mergedDays,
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
    var st = normalizeFirmUpStore(store);
    var o = opts || {};
    var day = /^\d{4}-\d{2}-\d{2}$/.test(String(o.day || '')) ? String(o.day) : todayIso();
    var moveDays = Math.max(1, Math.min(3, Math.floor(Number(o.moveOnDays || st.moveOnDays) || DEFAULT_MOVE_ON_DAYS)));
    st.moveOnDays = moveDays;
    (Array.isArray(outcomes) ? outcomes : []).forEach(function (out) {
      if (!out || !out.entry || !out.entry.key) return;
      var k = out.entry.key;
      if (out.firstTryGotIt === false) {
        st.items[k] = Object.assign({}, out.entry, { firstTryDays: [], lastMiss: day, active: true });
      } else if (out.firstTryGotIt === true && st.items[k] && st.items[k].active) {
        var days = st.items[k].firstTryDays.slice();
        if (days.indexOf(day) < 0) days.push(day);
        days.sort();
        st.items[k].firstTryDays = days;
        if (days.length >= moveDays) st.items[k].active = false;
      }
    });
    return st;
  }

  function createFractionSession(pairs, opts) {
    var o = opts || {};
    var list = Array.isArray(pairs) ? pairs : [];
    var transferId = o.transferId || (o.markLastTransfer && list.length >= 2 ? list[list.length - 1].key : '');
    return mathDI.createModelSession(list, o, {
      model: 'estimate', guided: 'visual', key: function (pair) { return pair.key; }, showGuided: true,
      parseLearners: parseLearnerCodes, maxRechecks: MAX_RECHECKS,
      transferId: transferId || undefined,
      startAtCheck: !!o.startAtCheck
    });
  }

  function csvCell(v) { return CORE.csvCell(v); }

  function buildFractionResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learner);
    var title = cleanStr(o.title || 'Fraction Comparison', 80);
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var durationS = Math.max(1, Math.round(((sum.finishedAt || now.getTime()) - (sum.startedAt || now.getTime())) / 1000));
    var baseSessId = 'fraction-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'fraction-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

    var header = [
      'format', 'session_id', 'packet_id', 'packet_version', 'form', 'mode', 'learner',
      'started_local', 'finished_local', 'duration_s',
      'item_n', 'item_id', 'activity', 'activity_title', 'scored', 'word', 'target',
      'responses', 'correct', 'first_try', 'tries', 'time_ms', 'supports', 'flag'
    ];
    var lines = [header.join(',')];

    learners.forEach(function (code, li) {
      var sid = learners.length > 1 ? (baseSessId + '-s' + (li + 1)) : baseSessId;
      var items = (sum.outcomesByLearner && Array.isArray(sum.outcomesByLearner[code]))
        ? sum.outcomesByLearner[code]
        : (Array.isArray(sum.outcomes) ? sum.outcomes : []);
      items.forEach(function (it, idx) {
        var e = it.entry || {};
        lines.push([
          'alloflow-packet-result/1', sid, packetId, '1', 'fraction-teach', 'practice', code,
          started, finished, durationS,
          idx + 1, 'manip_fraction_bars-' + String(idx + 1).padStart(2, '0'), 'manip_fraction_bars', 'Fraction Comparison', '1',
          (e.labelA || '') + ' vs ' + (e.labelB || ''), (e.labelA || '') + ' ' + (e.rel || '') + ' ' + (e.labelB || ''),
          it.finalGotIt ? 'got_it' : 'not_yet',
          it.finalGotIt ? '1' : '0',
          it.firstTryGotIt ? '1' : '0',
          Math.max(1, Number(it.tries) || 1),
          Math.max(0, Math.round(Number(it.timeMs) || 0)),
          (it.isFirmUp ? 'fraction_bars;firm_up' : 'fraction_bars') + ';' + mathDI.supports(it),
          ''
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildFractionWorksheetHtml(pairs, opts) {
    var o = opts || {};
    var list = Array.isArray(pairs) ? pairs : [];
    var title = cleanStr(o.title || 'Fraction Comparison Strip Worksheet', 120);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;
    var mr = (root && root.AlloPacketMathRender) || (typeof require === 'function' ? (function () { try { return require('./packets_math_render.js'); } catch (_) { return null; } })() : null);
    var fmtMath = function (txt) {
      return (mr && typeof mr.renderMathHtml === 'function') ? mr.renderMathHtml(txt) : escHtml(txt);
    };
    var extraCss = (mr && typeof mr.MATH_RENDER_CSS === 'string') ? mr.MATH_RENDER_CSS : '';
    var blocks = list.map(function (p, idx) {
      return '<div class="item"><p class="stem"><strong>' + (idx + 1) + '.</strong> Shade both equal-whole bars, then circle <strong>&lt; &nbsp; = &nbsp; &gt;</strong>: &nbsp; ' +
        '<strong>' + fmtMath(p.labelA) + '</strong> &nbsp; &#9711; &nbsp; <strong>' + fmtMath(p.labelB) + '</strong></p>' +
        buildPrintableStripSvg(p, { cvdPalette: useCvd }) + '</div>';
    }).join('\n');
    var keyRows = list.map(function (p, idx) {
      return '<tr><td class="num">' + (idx + 1) + '</td><td><strong>' + fmtMath(p.labelA + ' ' + p.rel + ' ' + p.labelB) + '</strong></td><td>' + escHtml(p.strategyTag) + '</td><td>' + escHtml(p.proof) + '</td></tr>';
    }).join('\n');
    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] .item{border:2px solid #0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .cut{border-top:2px dashed #D55E00}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.3rem;margin:0 0 4px}h2{font-size:1.05rem;margin:16px 0 6px}.meta{font-size:.88rem;color:#333;margin:0 0 12px}' +
      '.item{border:1px solid #333;border-radius:8px;padding:10px 12px;margin-bottom:10px;break-inside:avoid}.stem{margin:0 0 6px}' +
      '.cut{border-top:2px dashed #666;margin:18px 0 10px;padding-top:10px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:7px 9px;text-align:left}th{background:#eef3f1}.num{width:2.2rem;text-align:center;font-weight:700}' +
      extraCss +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors: active){body,table,th,td,article,section,div{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div{border-color:#000;background:#fff;color:#000}.cut{page-break-before:always;border-top:none}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name:</strong> ______________________ &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Notice both strips represent the exact same 1 whole.</p>\n' +
      blocks + '\n' +
      '<div class="cut"><h2>Teacher Key &amp; Reasoning Proofs (Code names: ' + escHtml(learners) + ')</h2>\n' +
      '<table aria-label="Fraction comparison teacher key"><thead><tr><th scope="col" class="num">#</th><th scope="col">Answer</th><th scope="col">Strategy</th><th scope="col">Justification</th></tr></thead><tbody>\n' +
      keyRows + '\n</tbody></table></div>\n' +
      '<p class="meta">AlloFlow Packets · Offline printable fraction-strip worksheet · Zero scripts · Code names only.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('fr-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var firmUpStore = normalizeFirmUpStore(null);

    var presetSel = $('fr-preset');
    PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.title;
      presetSel.appendChild(opt);
    });
    var extGrp = doc.createElement('optgroup');
    extGrp.label = 'Extended decks (Mixed, Improper, Zero & Hundredths)';
    EXTENDED_PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.title;
      extGrp.appendChild(opt);
    });
    presetSel.appendChild(extGrp);
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom fraction pairs (edit below)';
    presetSel.appendChild(customOpt);

    var langSelect = $('fr-home-lang');
    var bi = win.AlloPacketStationBilingual;
    function getLangPack(code) {
      if (!code || !bi) return null;
      if (typeof bi.getLanguagePack === 'function') {
        var got = bi.getLanguagePack(code);
        if (got && got.strings) return got;
      }
      return (bi.LANGUAGES && bi.LANGUAGES[code]) || (bi.WORD_SOUND_TEXT_PACKS && bi.WORD_SOUND_TEXT_PACKS[code]) || null;
    }
    if (langSelect && bi && Array.isArray(bi.ALL_LANGUAGES)) {
      bi.ALL_LANGUAGES.forEach(function (lc) {
        var pk = getLangPack(lc);
        if (!pk) return;
        var opt = doc.createElement('option');
        opt.value = pk.code || lc;
        opt.textContent = pk.name + (pk.nativeName && pk.nativeName !== pk.name ? ' (' + pk.nativeName + ')' : '');
        langSelect.appendChild(opt);
      });
    }

    function updateHint() {
      var list = parseFractionLines($('fr-pairs').value);
      $('fr-pairs-hint').textContent = list.length
        ? (list.length + ' fraction pair(s) ready with aligned SVG strips & number lines.')
        : 'Enter pairs like 1/4 vs 1/8, 1 1/3 vs 5/4, 0/4 vs 1/8, or 3/10 vs 30/100 (denominators 2–100).';
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('fr-firmup-banner');
      if (!box) return;
      box.hidden = !active.length;
      if (!active.length) return;
      $('fr-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' pair' : ' pairs') + ')';
      $('fr-firmup-list').textContent = active.map(function (p) { return p.labelA + ' vs ' + p.labelB; }).join(' · ');
      if ($('fr-move-days')) $('fr-move-days').value = String(firmUpStore.moveOnDays || DEFAULT_MOVE_ON_DAYS);
    }

    presetSel.addEventListener('change', function () {
      var found = allPresets().find(function (p) { return p.id === presetSel.value; });
      if (!found) return;
      $('fr-pairs').value = found.lines;
      updateHint();
      announce('Loaded fraction deck: ' + found.title + '.');
    });
    $('fr-pairs').addEventListener('input', updateHint);

    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && $('fr-custom-builder') && $('fr-gen-build') && $('fr-gen-next')) {
      var frGenSeed = 20261218;
      var runFracGen = function (nextVar) {
        if (nextVar) frGenSeed += 1;
        var res = diBuilder.buildFractionComparisons({
          strategy: $('fr-gen-strategy') ? $('fr-gen-strategy').value : 'contrast-mix',
          maxDenom: $('fr-gen-max-denom') ? $('fr-gen-max-denom').value : 8,
          count: $('fr-gen-count') ? $('fr-gen-count').value : 6,
          seed: frGenSeed
        });
        if (!res || !Array.isArray(res.lines) || !res.lines.length) {
          if ($('fr-gen-status')) $('fr-gen-status').textContent = 'Could not build pairs with those settings. Try a larger denominator.';
          return;
        }
        presetSel.value = '__custom__';
        $('fr-pairs').value = res.lines.join('\n');
        $('fr-pairs').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('fr-gen-status')) $('fr-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom fraction pairs: ' + res.summary);
      };
      $('fr-gen-build').addEventListener('click', function () { frGenSeed = 20261218; runFracGen(false); });
      $('fr-gen-next').addEventListener('click', function () { runFracGen(true); });
    }
    presetSel.value = PRESETS[0].id;
    $('fr-pairs').value = PRESETS[0].lines;

    if (CORE && typeof CORE.applySharedStudioHash === 'function') {
      CORE.applySharedStudioHash(doc, win, {
        learnerInput: $('fr-learner'),
        presetSelect: presetSel,
        problemsInput: $('fr-pairs'),
        problemJoin: '\n',
        langSelect: langSelect,
        quickCheckbox: $('fr-quick-check'),
        statusEl: $('fr-setup-status'),
        setupHost: $('fr-setup'),
        doneHost: $('fr-done'),
        validateProblems: function (txt) {
          var list = parseFractionLines(txt);
          if (list.length > 0) return { ok: true, count: list.length };
          var bareFracs = String(txt || '').split(/[\r\n,;]+/).map(function (s) { return s.trim(); })
            .filter(function (s) { return /^(?:\d+\s+)?\d+\s*\/\s*\d+$/.test(s); });
          if (bareFracs.length) {
            var paired = [];
            for (var fi = 0; fi < bareFracs.length; fi += 2) {
              if (fi + 1 < bareFracs.length) {
                paired.push(bareFracs[fi] + ' vs ' + bareFracs[fi + 1]);
              } else {
                var bench = /^1\s*\/\s*2$/.test(bareFracs[fi]) ? '2/3' : '1/2';
                paired.push(bareFracs[fi] + ' vs ' + bench);
              }
            }
            var normText = paired.join('\n');
            var normList = parseFractionLines(normText);
            if (normList.length > 0) return { ok: true, text: normText, count: normList.length };
          }
          return { ok: false, count: 0 };
        },
        onApplied: function (parsed) {
          if (parsed && parsed.problemsApplied) {
            presetSel.value = '__custom__';
          }
          updateHint();
        }
      });
    }
    if (CORE && typeof CORE.applyOfflineOnlyStudioGuards === 'function') CORE.applyOfflineOnlyStudioGuards(doc);

    var firmUpCtrl = (CORE && typeof CORE.wireFirmUpControls === 'function')
      ? CORE.wireFirmUpControls({
          doc: doc,
          win: win,
          storageKey: STORE_KEY,
          kind: FIRMUP_KIND,
          bucket: 'items',
          rememberCheckbox: $('fr-remember-firmup'),
          moveDaysSelect: $('fr-move-days'),
          bannerEl: $('fr-firmup-banner'),
          clearBtn: $('fr-clear-firmup'),
          learnerInput: $('fr-learner'),
          statusEl: $('fr-setup-status'),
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
        if ($('fr-remember-firmup') && $('fr-remember-firmup').checked) win.localStorage.setItem(STORE_KEY, JSON.stringify(firmUpStore));
        else win.localStorage.removeItem(STORE_KEY);
      } catch (_) {}
    }

    updateHint();
    renderFirmUpBanner();

    if ($('fr-load-firmup') && $('fr-firmup-file')) {
      $('fr-load-firmup').addEventListener('click', function () { $('fr-firmup-file').click(); });
      $('fr-firmup-file').addEventListener('change', function () {
        var f = $('fr-firmup-file').files && $('fr-firmup-file').files[0];
        $('fr-firmup-file').value = '';
        if (!f) return;
        var sh = typeof window !== 'undefined' ? window.AlloPacketStudioHelpers : null;
        var withinLimit = (sh && typeof sh.isFileWithinLimit === 'function')
          ? sh.isFileWithinLimit(f, 2 * 1024 * 1024)
          : (typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
        if (!withinLimit) { $('fr-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
        f.text().then(function (txt) {
          var parsed = safeParseJson(txt);
          if (!parsed || parsed.kind !== FIRMUP_KIND) {
            $('fr-setup-status').textContent = 'That file is not a saved Fraction Studio firm-up file.';
            return;
          }
          if (firmUpCtrl) {
            firmUpCtrl.mergeImported(parsed);
          } else {
            firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
            persistFirmUpIfOptedIn();
            renderFirmUpBanner();
          }
          $('fr-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up pair(s)).';
        }, function () { $('fr-setup-status').textContent = 'Could not read that file.'; });
      });
    }

    var session = null;
    var activeTitle = 'Fraction Comparison';
    var waitTimer = null;
    var lastSummary = null;
    var pendingGroupMarks = Object.create(null);
    var hideVisualPreReveal = true;
    var showCommonDenom = false;
    var checkScaffoldLevel = 0; // 0: shielded, 1: strips, 2: strips + dashed common-denom overlay
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('fr-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'fr-sr-status';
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
      var btn = $('fr-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('fr-cvd-toggle')) return $('fr-cvd-toggle');
      var host = ($('fr-board-toggle') && $('fr-board-toggle').parentNode) || $('fr-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'fr-cvd-toggle';
      btn.setAttribute('data-cvd-toggle', '1');
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      btn.addEventListener('click', function () {
        applyCvdPalette(!cvdPalette);
        if (session && !session.isDone()) renderLive();
        announce(cvdPalette ? 'Okabe-Ito colorblind palette turned on.' : 'Okabe-Ito colorblind palette turned off.');
      });
      host.appendChild(btn);
      applyCvdPalette(cvdPalette);
      return btn;
    }

    function hasCustomGroupMarks() {
      if (!session || session.learners().length <= 1) return false;
      return session.learners().some(function (c) { return pendingGroupMarks[c] !== true; });
    }

    function syncHideVisualBtn() {
      var btn = $('fr-hide-visual-pre');
      if (btn) btn.setAttribute('aria-pressed', String(hideVisualPreReveal));
      var cdBtn = $('fr-common-denom-btn');
      if (cdBtn) {
        cdBtn.setAttribute('aria-pressed', String(showCommonDenom || checkScaffoldLevel === 2));
        cdBtn.textContent = (showCommonDenom || checkScaffoldLevel === 2)
          ? 'Hide common-unit overlay (V)'
          : 'Common-unit overlay (V)';
      }
    }

    function cycleVisualScaffold() {
      if (!session || session.isDone()) return;
      var ph = session.phase();
      var rev = session.revealed();
      if (ph === 'estimate' || (ph === 'check' && !rev)) {
        hideVisualPreReveal = !hideVisualPreReveal;
        showCommonDenom = !hideVisualPreReveal;
        if (ph === 'check' && !hideVisualPreReveal && !session.hintShown()) session.toggleHint();
        else if (ph === 'check' && hideVisualPreReveal && session.hintShown()) session.toggleHint();
      } else {
        showCommonDenom = !showCommonDenom;
      }
      syncHideVisualBtn();
      renderLive();
    }

    function isEditableOrDialogTarget(tgt) {
      if (doc.querySelector && doc.querySelector('dialog[open],[role="dialog"][aria-modal="true"]:not([hidden])')) return true;
      if (!tgt) return false;
      var tag = tgt.tagName ? String(tgt.tagName).toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (tgt.isContentEditable) return true;
      var ce = typeof tgt.getAttribute === 'function' ? tgt.getAttribute('contenteditable') : null;
      if (ce !== null && String(ce).toLowerCase() !== 'false') return true;
      if (typeof tgt.closest === 'function' && tgt.closest('[contenteditable]:not([contenteditable="false"]),dialog,[role="dialog"],[aria-modal="true"]')) return true;
      return false;
    }

    ensureSrStatus();
    mountCvdToggle();

    function resetGroupMarks() {
      pendingGroupMarks = Object.create(null);
      checkScaffoldLevel = 0;
      showCommonDenom = false;
      if (session) session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
    }

    function stopWaitTimer() {
      if (waitTimer) { win.clearInterval(waitTimer); waitTimer = null; }
    }
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopWaitTimer);

    function startWaitTimer() {
      stopWaitTimer();
      var bar = $('fr-wait-bar'), lbl = $('fr-wait-label');
      if (!bar || !lbl) return;
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, WAIT_MS) : WAIT_MS;
      if (waitMs <= 0) { if ($('fr-wait-wrap')) $('fr-wait-wrap').hidden = true; return; }
      var t0 = Date.now();
      bar.max = waitMs;
      bar.value = 0;
      lbl.textContent = 'Write <, =, or > on boards and explain why (' + Math.round(waitMs / 1000) + '-second guide)…';
      waitTimer = win.setInterval(function () {
        var dt = Math.min(waitMs, Date.now() - t0);
        bar.value = dt;
        if (dt >= waitMs) {
          stopWaitTimer();
          lbl.textContent = 'Boards up — press Reveal symbol & proof (R).';
        }
      }, 100);
    }

    function renderBilingualBar(ph) {
      var bar = $('fr-bilingual-bar');
      var glossHost = $('fr-vocab-glossary');
      if (!bar) return;
      var code = langSelect ? String(langSelect.value || '') : '';
      var pack = getLangPack(code);
      if (!pack || !pack.strings) {
        bar.hidden = true;
        bar.textContent = '';
        if (glossHost) { glossHost.hidden = true; glossHost.textContent = ''; }
        return;
      }
      var s = pack.strings;
      bar.dir = pack.dir === 'rtl' ? 'rtl' : 'ltr';
      bar.lang = pack.code || code;
      var msg = ph === 'fix' ? (s.try_again || s.intro || '') : (s.intro || s.directions_heading || '');
      bar.textContent = (pack.nativeName || pack.name) + ' — ' + msg;
      bar.hidden = !msg;
      if (glossHost && bi && typeof bi.renderMathGlossaryPanel === 'function') {
        bi.renderMathGlossaryPanel(doc, glossHost, 'fr', code, { max: 8 });
      }
    }

    function renderGroupChips(show) {
      var host = $('fr-group-marks');
      host.replaceChildren();
      host.hidden = !show;
      if (!show || !session) return;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'fr-student-chip';
        mathDI.groupButton(btn, code, pendingGroupMarks, session);
        host.appendChild(btn);
      });
    }

    var SHELL = (win && win.AlloPacketTeachStudioShell) || (typeof AlloPacketTeachStudioShell !== 'undefined' ? AlloPacketTeachStudioShell : null);
    var shellRecovery = null;
    var visualShield = null;
    var interactiveBarShade = null;
    if ($('fr-visual')) {
      var applyFrSeg = function (barKey, segIdx) {
        if (!session || session.isDone()) return;
        var cur = session.current();
        var pair = cur && cur.entry;
        if (!pair) return;
        var n = Math.max(0, Number(segIdx) || 0);
        if (!interactiveBarShade || interactiveBarShade.key !== pair.key) {
          interactiveBarShade = { key: pair.key, aNum: pair.na, bNum: pair.nb };
        }
        if (barKey === 'a') interactiveBarShade.aNum = interactiveBarShade.aNum === n ? Math.max(0, n - 1) : n;
        else if (barKey === 'b') interactiveBarShade.bNum = interactiveBarShade.bNum === n ? Math.max(0, n - 1) : n;
        if (session.phase() === 'check' && !session.revealed() && typeof session.noteHint === 'function') session.noteHint();
        renderLive();
      };
      $('fr-visual').addEventListener('click', function (ev) {
        var seg = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-fr-seg]') : null;
        if (seg) applyFrSeg(seg.getAttribute('data-fr-bar'), seg.getAttribute('data-fr-seg'));
      });
      $('fr-visual').addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        var seg = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-fr-seg]') : null;
        if (seg) { ev.preventDefault(); applyFrSeg(seg.getAttribute('data-fr-bar'), seg.getAttribute('data-fr-seg')); }
      });
    }
    function renderLive() {
      if (!session) return;
      if (session.isDone()) { finishSession(); return; }
      var item = session.current();
      var q = session.queue();
      var ph = session.phase();
      var rev = session.revealed();
      if (shellRecovery) shellRecovery.save({ prefix: 'fr', title: activeTitle, preset: $('fr-preset') ? $('fr-preset').value : '', itemsText: $('fr-pairs') ? $('fr-pairs').value : '', index: typeof session.index === 'function' ? session.index() : 0, total: typeof session.total === 'function' ? session.total() : (typeof session.queue === 'function' ? session.queue().length : 0), phase: ph });
      var independent = ph === 'check' && !rev && !session.hintShown();
      var isMulti = session.learners().length > 1;
      var pair = item.entry;
      var strategy = !rev && pair.rel === '=' ? 'Compare the two amounts' : pair.strategyTag;

      $('fr-progress').textContent = (session.index() + 1) + ' of ' + q.length;
      $('fr-tag').textContent = item.isTransfer && ph === 'check' ? 'Near-transfer check'
        : (independent && !item.isRecheck && !item.isFirmUp ? 'Your turn' : item.isRecheck ? ('Delayed return #' + item.recheckNum) : (item.isFirmUp ? '1-minute firm-up' : strategy));
      renderBilingualBar(ph);

      if ($('fr-whole-a')) {
        $('fr-whole-a').textContent = pair.isMixedA ? String(pair.wholeA) : '';
        $('fr-whole-a').hidden = !pair.isMixedA;
      }
      if ($('fr-whole-b')) {
        $('fr-whole-b').textContent = pair.isMixedB ? String(pair.wholeB) : '';
        $('fr-whole-b').hidden = !pair.isMixedB;
      }
      $('fr-num-a').textContent = String(pair.isMixedA ? pair.remA : pair.na);
      $('fr-den-a').textContent = String(pair.da);
      $('fr-num-b').textContent = String(pair.isMixedB ? pair.remB : pair.nb);
      $('fr-den-b').textContent = String(pair.db);

      var relBox = $('fr-rel-box');
      if (rev || ph === 'fix') {
        relBox.textContent = pair.rel;
        relBox.classList.add('fr-rel-revealed');
      } else {
        relBox.textContent = '?';
        relBox.classList.remove('fr-rel-revealed');
      }
      var activeLang = langSelect ? String(langSelect.value || 'en') : 'en';
      var mrLive = (win && win.AlloPacketMathRender) || (root && root.AlloPacketMathRender) || null;
      if ($('fr-pair-display') && mrLive && typeof mrLive.toSpokenMath === 'function') {
        var pairExpr = pair.labelA + (rev || ph === 'fix' ? (' ' + pair.rel + ' ') : ' compared to ') + pair.labelB;
        $('fr-pair-display').setAttribute('aria-label', mrLive.toSpokenMath(pairExpr, activeLang, bi));
      }

      $('fr-cue-box').hidden = independent;
      $('fr-cue-box').textContent = independent ? '' : (rev || ph === 'fix') ? ('Proof: ' + pair.proof) : ('Strategy cue (' + strategy + '): ' + pair.strategyCue);

      var vis = $('fr-visual');
      var wasDisclosureOpen = !!(vis && vis.querySelector('details.math-model-table-disclosure[open]'));
      vis.replaceChildren();
      var hideForCheck = ph === 'check' && !rev && hideVisualPreReveal && !session.hintShown() && checkScaffoldLevel === 0;
      var hideForEstimate = ph === 'estimate' && hideVisualPreReveal;
      if (hideForEstimate || hideForCheck) {
        vis.hidden = true;
      } else {
        vis.hidden = false;
        vis.appendChild(buildFractionCompareSvg(doc, pair));
        var frDisc = buildFractionTableDisclosure(doc, pair, rev || ph === 'fix');
        if (frDisc) {
          if (wasDisclosureOpen) frDisc.open = true;
          vis.appendChild(frDisc);
        }
      }
      syncHideVisualBtn();

      $('fr-correction').hidden = ph !== 'fix';
      $('fr-wait-wrap').hidden = ph !== 'check' || rev;
      if ($('fr-undo')) $('fr-undo').hidden = !session.canUndo();

      if (ph === 'estimate') {
        stopWaitTimer(); renderGroupChips(false);
        $('fr-step-label').textContent = 'Step 1 · Estimate & Reason First (I do)';
        $('fr-prompt').textContent = 'I compare fractions of the same whole. I look at the size of one piece and how many pieces are shaded. What do you predict?';
        $('fr-next-phase').hidden = false; $('fr-next-phase').textContent = 'Show aligned strips & number line (Space)';
        $('fr-reveal').hidden = true; $('fr-got-it').hidden = true; $('fr-not-yet').hidden = true;
        $('fr-save-group-turn').hidden = true;
      } else if (ph === 'visual') {
        stopWaitTimer(); renderGroupChips(false);
        $('fr-step-label').textContent = 'Step 2 · Compare Equal-Whole Strips & 0–1 Number Line (We do)';
        $('fr-prompt').textContent = 'Point out that both bars represent the same 1 whole, and locate both fractions relative to 1/2 on the number line.';
        $('fr-next-phase').hidden = false; $('fr-next-phase').textContent = 'Write symbol & justify (Space)';
        $('fr-reveal').hidden = true; $('fr-got-it').hidden = true; $('fr-not-yet').hidden = true;
        $('fr-save-group-turn').hidden = true;
      } else if (ph === 'check') {
        $('fr-step-label').textContent = item.isRecheck ? 'Delayed return · Compare & Justify (You do)' : 'Step 3 · Choose <, =, or > & Justify (You do)';
        $('fr-prompt').textContent = rev ? 'Symbol revealed. Mark Got it or Not yet.' : 'Students write <, =, or > on boards and explain their reasoning.';
        $('fr-next-phase').hidden = true;
        $('fr-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('fr-got-it').hidden = false; $('fr-got-it').textContent = 'All Got it (G)';
          $('fr-not-yet').hidden = true;
          $('fr-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('fr-got-it').hidden = false; $('fr-got-it').textContent = 'Got it (G)';
          $('fr-not-yet').hidden = false;
          $('fr-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('fr-step-label').textContent = 'Correction · Fix a fraction misconception right away';
        $('fr-prompt').textContent = 'Trace both shaded equal-whole bars together from left to right.';
        $('fr-fix-reason').textContent = pair.proof;
        if (CORE && typeof CORE.mountStudioMath === 'function') {
          CORE.mountStudioMath(doc, $('fr-fix-statement'), pair.labelA + ' ' + pair.rel + ' ' + pair.labelB, { lang: activeLang, stationBilingual: bi, plainFractions: true });
        } else {
          $('fr-fix-statement').textContent = pair.labelA + ' ' + pair.rel + ' ' + pair.labelB;
        }
        $('fr-next-phase').hidden = true; $('fr-reveal').hidden = true;
        $('fr-got-it').hidden = true; $('fr-not-yet').hidden = true;
        $('fr-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'fr', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
      if (shellRecovery) shellRecovery.clear();
      doc.body.classList.remove('fr-board-mode');
      if ($('fr-board-toggle')) $('fr-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      if (mathDI) mathDI.renderEvidence(doc, 'fr', lastSummary);
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('fr-live').hidden = true;
      $('fr-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('fr-done'), { block: 'start' });
      var total = lastSummary.outcomes.length;
      $('fr-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' fraction pair' : ' fraction pairs') + ' (' + activeTitle + '). Save the CSV for Add up results or print the strip worksheet.';
      announce('Fraction lesson complete. Taught ' + total + (total === 1 ? ' fraction pair.' : ' fraction pairs.'));
      var stats = $('fr-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Corrected on return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'fr-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('fr-still-box').hidden = false;
        $('fr-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.entry.labelA + ' vs ' + o.entry.labelB; }).join(' · ');
      } else {
        $('fr-still-box').hidden = true;
      }
      if ($('fr-done-lesson-block')) {
        $('fr-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('fr-done-secondary')) {
        $('fr-done-secondary').setAttribute('href', buildSecondaryMathHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('fr-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('fr-group-breakdown'), lastSummary, {
          studioPage: 'packets-fraction-teach.html',
          labelOf: function (e) { return e ? (e.labelA + ' vs ' + e.labelB) : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Fraction Exit Ticket', buildFractionFormLines(entries, { rich: true })); }
        });
      }
      $('fr-done-status').textContent = '';
    }

    $('fr-start').addEventListener('click', function () {
      var pairs = parseFractionLines($('fr-pairs').value);
      var useFirmUp = $('fr-include-firmup') && $('fr-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!pairs.length && !useFirmUp.length) {
        $('fr-setup-status').textContent = 'Enter at least one fraction pair (e.g., 1/4 vs 1/8) first.';
        return;
      }
      var sel = allPresets().find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Fraction Comparison';
      var quickCheck = !!($('fr-quick-check') && $('fr-quick-check').checked);
      var markTransfer = !!($('fr-transfer-last') && $('fr-transfer-last').checked && pairs.length >= 2);
      session = createFractionSession(pairs, {
        firmUpEntries: useFirmUp,
        firmUpStore: firmUpStore,
        day: todayIso(),
        learners: parseLearnerCodes($('fr-learner').value),
        startAtCheck: quickCheck,
        markLastTransfer: markTransfer
      });
      resetGroupMarks();
      $('fr-setup-status').textContent = '';
      $('fr-setup').hidden = true;
      $('fr-done').hidden = true;
      $('fr-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('fr-live'), { block: 'start' });
      announce('Started live fraction lesson: ' + activeTitle + '.');
    });

    function downloadSheet(list, statusEl) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      if (!pairs.length) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      var html = buildFractionWorksheetHtml(pairs, { title: activeTitle, learners: $('fr-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-fraction-strips-worksheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (print-ready fraction-strip worksheet).';
      announce('Downloaded printable fraction worksheet ' + name + '.');
    }
    $('fr-print-sheet').addEventListener('click', function () { downloadSheet(null, $('fr-setup-status')); });
    $('fr-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('fr-done-status')); });
    function downloadDocx(list, statusEl) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      if (!pairs.length) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      var langCode = langSelect ? String(langSelect.value || '') : '';
      var first = pairs[0];
      CORE.downloadStudioVisualDocx({
        doc: doc,
        win: win,
        studioKey: 'fr',
        studioLabel: 'Fraction Comparison & Equivalence',
        title: activeTitle + ' — Strip Worksheet',
        learners: parseLearnerCodes($('fr-learner') ? $('fr-learner').value : ''),
        homeLang: langCode,
        stationBilingual: bi,
        workspaceType: 'bar_model',
        directions: 'Shade both equal-whole fraction strips, compare with <, =, or >, and write a brief reason.',
        strategyCue: first.strategyTag + ': ' + first.strategyCue,
        workedExamples: [{
          label: 'Worked Comparison Model',
          prompt: first.labelA + ' ' + first.rel + ' ' + first.labelB,
          steps: [first.proof],
          svg: buildPrintableStripSvg(first)
        }],
        items: pairs.map(function (p) {
          return {
            prompt: 'Compare ' + p.labelA + ' and ' + p.labelB + ' (<, =, or >)',
            expression: p.labelA + ' ? ' + p.labelB,
            answer: p.labelA + ' ' + p.rel + ' ' + p.labelB,
            note: p.proof,
            svg: buildPrintableStripSvg(p)
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('fr-docx')) $('fr-docx').addEventListener('click', function () { downloadDocx(null, $('fr-setup-status')); });
    if ($('fr-done-docx')) $('fr-done-docx').addEventListener('click', function () { downloadDocx(lastSummary && lastSummary.taughtEntries, $('fr-done-status')); });
    function downloadVisualPractice(list, statusEl) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      if (!pairs.length) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      var vp = win.AlloPacketMathVisualPractice;
      if (!vp || typeof vp.downloadPracticeHtml !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline visual practice builder is unavailable on this page.';
        return;
      }
      var langCode = langSelect ? String(langSelect.value || '') : '';
      var res = vp.downloadPracticeHtml(doc, win, {
        prefix: 'fr',
        studioTitle: 'Fraction Comparison & Equivalence',
        title: activeTitle + ' — Visual Practice',
        learners: parseLearnerCodes($('fr-learner') ? $('fr-learner').value : ''),
        homeLang: langCode,
        stationBilingual: win.AlloPacketStationBilingual,
        items: pairs.map(function (p, i) {
          var hintSvg = vp.svgToStaticMarkup(buildFractionCompareSvg(doc, p, { showCommonDenom: true }));
          return {
            id: 'fr-vp-' + (i + 1),
            prompt: 'Compare ' + p.labelA + ' and ' + p.labelB + ' (<, =, or >):',
            word: p.labelA + ' vs ' + p.labelB,
            target: p.rel,
            choices: ['<', '=', '>'],
            answerKind: 'symbol',
            inputMode: 'mc',
            svgPrompt: buildPrintableStripSvg(p),
            svgHint: hintSvg,
            hintText: p.strategyCue,
            solutionText: p.proof,
            tag: p.strategyTag
          };
        })
      });
      if (statusEl) statusEl.textContent = res && res.ok ? ('Downloaded ' + res.fileName + ' (offline interactive visual fraction practice).') : 'Could not download offline visual practice.';
    }
    if ($('fr-visual-practice')) $('fr-visual-practice').addEventListener('click', function () { downloadVisualPractice(null, $('fr-setup-status')); });
    if ($('fr-done-visual-practice')) $('fr-done-visual-practice').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      downloadVisualPractice(missed || (lastSummary && lastSummary.taughtEntries), $('fr-done-status'));
    });
    function downloadExitCheck(list, statusEl) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      if (!pairs.length) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      if (!CORE || typeof CORE.downloadStudioQuickCheck !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline Exit Check builder is unavailable on this page.';
        return;
      }
      var langCode = langSelect ? String(langSelect.value || '') : '';
      return CORE.downloadStudioQuickCheck({
        doc: doc,
        win: win,
        prefix: 'fr',
        studioTitle: 'Fraction Comparison & Equivalence',
        title: activeTitle + ' — Exit Check',
        learners: parseLearnerCodes($('fr-learner') ? $('fr-learner').value : ''),
        homeLang: langCode,
        stationBilingual: bi,
        items: pairs.map(function (p, i) {
          return {
            id: 'fr-chk-' + String(i + 1).padStart(2, '0'),
            prompt: 'Compare ' + p.labelA + ' and ' + p.labelB + ' (<, =, or >):',
            word: p.labelA + ' vs ' + p.labelB,
            target: p.rel,
            choices: ['<', '=', '>'],
            answerKind: 'symbol',
            svgPrompt: buildPrintableStripSvg(p),
            tag: p.strategyTag
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('fr-exit-check')) $('fr-exit-check').addEventListener('click', function () { downloadExitCheck(null, $('fr-setup-status')); });
    if ($('fr-done-exit-check')) $('fr-done-exit-check').addEventListener('click', function () {
      var ordered = [];
      var seen = Object.create(null);
      var addPair = function (p) {
        if (!p) return;
        var k = p.key || (p.labelA + '|' + p.labelB);
        if (seen[k]) return;
        seen[k] = true;
        ordered.push(p);
      };
      if (lastSummary && Array.isArray(lastSummary.needFirmUp)) lastSummary.needFirmUp.forEach(function (o) { addPair(o && o.entry); });
      if (lastSummary && Array.isArray(lastSummary.taughtEntries)) lastSummary.taughtEntries.forEach(addPair);
      downloadExitCheck(ordered.length ? ordered : null, $('fr-done-status'));
    });
    if ($('fr-done-family-note')) {
      $('fr-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var pairs = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseFractionLines($('fr-pairs').value);
        var name = 'Packets-fraction-family-note-' + todayIso() + '.html';
        var langCode = langSelect ? String(langSelect.value || '') : '';
        var vocabTip = '';
        if (langCode && bi && typeof bi.getMathGlossary === 'function') {
          var g = bi.getMathGlossary('fr', langCode);
          if (g && g.terms && g.terms.length) {
            vocabTip = ' Key words (' + g.nativeName + '): ' + g.terms.slice(0, 3).map(function (t) { return t.term + ' = ' + t.translation; }).join(', ') + '.';
          }
        }
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Fraction Comparison & Equivalence',
          topicKey: 'fr',
          items: pairs.map(function (p) { return { primary: p.labelA + ' ' + p.rel + ' ' + p.labelB, secondary: p.strategyTag }; }),
          homeTip: 'While sharing snacks, ask: if we cut the same sandwich into 4 pieces vs. 8 pieces, which pieces are bigger?' + vocabTip,
          homeLang: langCode,
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('fr-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }

    function copyFormLinesFor(list, statusEl) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      var text = buildFractionFormLines(pairs, { rich: true });
      if (!text) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      var doneMsg = 'Copied auto-graded reasoning & ordering quiz questions — paste into Google Drive & Forms Delivery (packets-drive.html) to build a quiz.';
      copyTextOffline(doc, win, text, function () {
        if (statusEl) statusEl.textContent = doneMsg;
      }, function () {
        downloadBlob(doc, win, 'Packets-fraction-form-quiz-' + todayIso() + '.txt', text + '\n', 'text/plain;charset=utf-8');
        if (statusEl) statusEl.textContent = 'Downloaded Google Form quiz lines (.txt) — paste into packets-drive.html.';
      });
    }
    if ($('fr-copy-form-lines')) $('fr-copy-form-lines').addEventListener('click', function () { copyFormLinesFor(null, $('fr-setup-status')); });
    if ($('fr-done-copy-form')) $('fr-done-copy-form').addEventListener('click', function () { copyFormLinesFor(lastSummary && lastSummary.taughtEntries, $('fr-done-status')); });
    function openDriveForm(list, statusEl) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      var href = buildDriveFormHandoffHref(activeTitle + ' Quick Check', buildFractionFormLines(pairs, { rich: true }));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      win.location.href = href;
    }
    if ($('fr-open-form-drive')) $('fr-open-form-drive').addEventListener('click', function () { openDriveForm(null, $('fr-setup-status')); });
    if ($('fr-done-open-form')) $('fr-done-open-form').addEventListener('click', function () { openDriveForm(lastSummary && lastSummary.taughtEntries, $('fr-done-status')); });
    function openOfflineQuiz(list, statusEl, suffix) {
      var pairs = list && list.length ? list : parseFractionLines($('fr-pairs').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), buildFractionFormLines(pairs, { rich: true }));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one fraction pair first.'; return; }
      win.location.href = href;
    }
    if ($('fr-open-offline-quiz')) $('fr-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('fr-setup-status'), ' Exit Ticket'); });
    if ($('fr-done-offline-quiz')) $('fr-done-offline-quiz').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('fr-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
    });

    $('fr-next-phase').addEventListener('click', function () {
      if (!session) return;
      var nextPh = session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Moved to ' + (nextPh === 'visual' ? 'Step 2: Aligned fraction strips and 0 to 1 number line.' : (nextPh === 'check' ? 'Step 3: Choose less than, equal, or greater than.' : 'next step.')));
    });
    $('fr-reveal').addEventListener('click', function () {
      if (!session) return;
      session.reveal();
      var cur = session.current();
      renderLive();
      announce(cur && cur.entry ? ('Revealed comparison: ' + cur.entry.labelA + ' ' + cur.entry.rel + ' ' + cur.entry.labelB + '.') : 'Revealed comparison.');
    });
    $('fr-got-it').addEventListener('click', function () {
      if (!session) return;
      session.mark(true);
      resetGroupMarks();
      renderLive();
      announce('Marked Got it.');
    });
    $('fr-not-yet').addEventListener('click', function () {
      if (!session) return;
      session.mark(false);
      resetGroupMarks();
      renderLive();
      announce('Marked Not yet. Review correction steps.');
    });
    $('fr-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks);
      resetGroupMarks();
      renderLive();
      announce('Recorded small-group marks.');
    });
    $('fr-fix-continue').addEventListener('click', function () {
      if (!session) return;
      session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Continuing to next fraction pair.');
    });
    if ($('fr-undo')) {
      $('fr-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('fr-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('fr-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('fr-board-mode');
      $('fr-live').hidden = true; $('fr-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('fr-setup'), { block: 'start' });
      announce('Returned to fraction setup.');
    });
    $('fr-teach-again').addEventListener('click', function () {
      $('fr-done').hidden = true; $('fr-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('fr-setup'), { block: 'start' });
      announce('Ready to choose another fraction deck.');
    });
    if ($('fr-reteach-missed')) {
      $('fr-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createFractionSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('fr-learner').value)
        });
        resetGroupMarks();
        $('fr-done').hidden = true;
        $('fr-setup').hidden = true;
        $('fr-live').hidden = false;
        renderLive();
        scrollIntoViewRespectingMotion(win, $('fr-live'), { block: 'start' });
        announce('Started re-teach session for ' + missedEntries.length + ' missed fraction pair(s).');
      });
    }
    CORE.mountShortcutToggle(doc, $('fr-board-toggle') && $('fr-board-toggle').parentNode, { toggleId: 'fr-board-toggle' });
    syncHideVisualBtn();
    if ($('fr-hide-visual-pre')) {
      $('fr-hide-visual-pre').addEventListener('click', function () {
        hideVisualPreReveal = !hideVisualPreReveal;
        syncHideVisualBtn();
        if (session && !session.isDone()) renderLive();
      });
    }
    if ($('fr-common-denom-btn')) {
      $('fr-common-denom-btn').addEventListener('click', function () {
        showCommonDenom = !showCommonDenom;
        if (showCommonDenom && hideVisualPreReveal && session && session.phase() === 'check' && !session.revealed()) {
          hideVisualPreReveal = false;
          if (!session.hintShown()) session.toggleHint();
        }
        syncHideVisualBtn();
        if (session && !session.isDone()) renderLive();
      });
    }
    $('fr-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('fr-board-mode');
      $('fr-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('fr-text-size')) {
      $('fr-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('fr-text-lg');
        $('fr-text-size').setAttribute('aria-pressed', String(on));
        $('fr-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    CORE.wireStudioShortcuts(doc, {
      prefix: 'fr',
      checkPhase: 'check',
      advancePhases: ['estimate', 'visual', 'fix'],
      getSession: function () { return session; },
      getPendingMarks: function () { return pendingGroupMarks; },
      renderLive: renderLive,
      announce: announce,
      onAfterUndo: function () { resetGroupMarks(); renderLive(); announce('Undid last mark.'); },
      onAdvance: function () { session.advancePhase(); resetGroupMarks(); renderLive(); },
      onMarked: function () { resetGroupMarks(); renderLive(); },
      onKey: function (k, ph, ev) {
        if (k === 'v') { ev.preventDefault(); cycleVisualScaffold(); return true; }
        return false;
      }
    });

    function currentCsv() { return buildFractionResultCsv(lastSummary, { title: activeTitle }); }
    $('fr-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-fraction-comparison-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('fr-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved fraction results CSV ' + name + '.');
    });
    $('fr-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-fraction-comparison-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('fr-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-fraction-comparison-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('fr-save-firmup').addEventListener('click', function () {
      var name = 'Packets-fraction-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('fr-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up pairs).';
    });
    if (SHELL) {
      shellRecovery = SHELL.createSessionRecovery('alloflow-teach-recovery/fr', {
        doc: doc,
        hostEl: $('fr-setup'),
        restore: function (snap) {
          if (snap.preset && $('fr-preset')) $('fr-preset').value = snap.preset;
          if (snap.itemsText && $('fr-pairs')) $('fr-pairs').value = snap.itemsText;
          if ($('fr-start')) $('fr-start').click();
        }
      });
      shellRecovery.mountPrompt($('fr-setup'), doc);
      SHELL.wireCopyRecapButton(doc, 'fr-copy-summary', function () { return lastSummary ? SHELL.buildDefaultRecapText(lastSummary, { title: activeTitle + ' — Recap', date: todayIso() }) : ''; }, 'fr-done-status');
      visualShield = SHELL.wireAntiSpoilerVisualShield(doc, { prefix: 'fr', visualElId: '', shieldId: 'fr-visual-shield', toggleBtnId: 'fr-hide-visual-pre', bindToggleBtn: false, isCheckPhase: function () { return !!(session && session.phase() === 'check'); }, isRevealed: function () { return !!(session && session.revealed()); } });
    }
  }

  function buildFractionReasoningQuizLines(pairs) {
    var list = Array.isArray(pairs) ? pairs : [];
    var lines = [];
    list.forEach(function (p) {
      var com = p.commonDenom || lcm(p.da, p.db);
      var eqA = p.na * (com / p.da);
      var eqB = p.nb * (com / p.db);
      if (p.rel === '=') {
        var wrongAdd = (p.na + 2) + '/' + (p.da + 2);
        var wrongFlip = p.nb + '/' + (p.db + 2);
        var wrongHalf = p.na + '/' + (p.da * 2);
        var cands = [p.labelB, wrongAdd, wrongFlip, wrongHalf, (p.nb + 1) + '/' + p.db];
        var opts = ['*' + p.labelB];
        cands.forEach(function (c) {
          if (opts.length < 4 && c !== p.labelB && opts.indexOf(c) < 0 && c !== p.labelA) opts.push(c);
        });
        while (opts.length < 4) opts.push((p.na + opts.length) + '/' + (p.da + opts.length));
        lines.push('Which fraction is equivalent to ' + p.labelA + ' (same point on a number line)? | ' + opts.join(' | '));
      } else {
        var rightStmt = p.labelA + ' ' + p.rel + ' ' + p.labelB + ' (' + eqA + '/' + com + ' ' + p.rel + ' ' + eqB + '/' + com + ')';
        var oppRel = p.rel === '>' ? '<' : '>';
        var trap1 = p.labelA + ' ' + oppRel + ' ' + p.labelB + ' (comparing denominators ' + p.da + ' and ' + p.db + ' as whole numbers)';
        var trap2 = p.labelA + ' = ' + p.labelB + ' (both have shaded pieces in one whole)';
        var trap3 = p.labelA + ' ' + oppRel + ' ' + p.labelB + ' (' + eqB + '/' + com + ' ' + p.rel + ' ' + eqA + '/' + com + ')';
        lines.push('Compare ' + p.labelA + ' and ' + p.labelB + '. Which statement and reasoning are true? | *' + rightStmt + ' | ' + trap1 + ' | ' + trap2 + ' | ' + trap3);
      }
    });

    // Add a 3-fraction least-to-greatest ordering item whenever >= 3 distinct fraction values exist
    var pool = [];
    var seenVal = Object.create(null);
    list.forEach(function (p) {
      [
        { label: p.labelA, val: p.na / p.da, d: p.da },
        { label: p.labelB, val: p.nb / p.db, d: p.db }
      ].forEach(function (f) {
        var vk = f.val.toFixed(6);
        if (!seenVal[vk]) { seenVal[vk] = true; pool.push(f); }
      });
    });
    if (pool.length >= 3) {
      var pick3 = pool.slice(0, 3);
      var asc = pick3.slice().sort(function (x, y) { return x.val - y.val; });
      var desc = asc.slice().reverse();
      var byDenAsc = pick3.slice().sort(function (x, y) { return (x.d - y.d) || (x.val - y.val); });
      var swapMid = [asc[0], asc[2], asc[1]];
      var swapFirst = [asc[1], asc[0], asc[2]];
      var fmt3 = function (arr) { return arr.map(function (x) { return x.label; }).join(', '); };
      var correctOrd = fmt3(asc);
      var ordOpts = ['*' + correctOrd];
      [fmt3(desc), fmt3(byDenAsc), fmt3(swapMid), fmt3(swapFirst)].forEach(function (cand) {
        if (ordOpts.length < 4 && cand !== correctOrd && ordOpts.indexOf(cand) < 0) ordOpts.push(cand);
      });
      lines.push('Order these three fractions from LEAST to GREATEST: ' + fmt3(pick3) + ' | ' + ordOpts.join(' | '));
    }

    return mathDI ? mathDI.balanceAnswers(lines) : lines.join('\n');
  }

  function buildFractionFormLines(pairs, opts) {
    if (opts && opts.rich) return buildFractionReasoningQuizLines(pairs);
    var list = Array.isArray(pairs) ? pairs : [];
    var lines = list.map(function (p) {
      var syms = ['<', '=', '>'];
      var optsList = syms.map(function (sym) {
        var stmt = p.labelA + ' ' + sym + ' ' + p.labelB;
        return sym === p.rel ? ('*' + stmt) : stmt;
      });
      return 'Compare ' + p.labelA + ' and ' + p.labelB + '. Which statement is true? | ' + optsList.join(' | ');
    });
    return mathDI ? mathDI.balanceAnswers(lines) : lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, "Fraction Comparison Quick Check"); }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Fraction Comparison Exit Ticket"); }

  function buildLessonBlockHandoffHref(learners) { return CORE.buildLessonBlockHandoffHref("fractions_mastery_20", learners); }

  function buildFractionTableDisclosure(doc, pair, revealAnswer) {
    var d = doc || (typeof document === 'object' ? document : null);
    if (!d || typeof d.createElement !== 'function' || !pair) return null;
    var spec = {
      kind: 'fraction-bars',
      caption: 'Fraction bars and number line table for ' + pair.labelA + ' and ' + pair.labelB,
      summary: 'Equal-whole strips comparing ' + pair.labelA + ' (' + pair.na + ' of ' + pair.da + ' equal parts) and ' +
        pair.labelB + ' (' + pair.nb + ' of ' + pair.db + ' equal parts) on a 0 to 1 number line.' +
        (revealAnswer ? (' Comparison: ' + pair.labelA + ' ' + pair.rel + ' ' + pair.labelB + '.') : ''),
      bars: [
        { label: pair.labelA, shaded: pair.na, parts: pair.da },
        { label: pair.labelB, shaded: pair.nb, parts: pair.db }
      ]
    };
    var renderer = (typeof window === 'object' && window && window.AlloPacketMathRender)
      || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
    if (renderer && typeof renderer.createVisualModelDisclosure === 'function') {
      return renderer.createVisualModelDisclosure(d, spec);
    }
    var details = d.createElement('details');
    details.className = 'math-model-table-disclosure';
    details.setAttribute('data-model-kind', 'fraction-bars');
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
    ['Fraction', 'Shaded pieces', 'Total equal pieces'].forEach(function (h) {
      var th = d.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = h;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);
    var tbody = d.createElement('tbody');
    [[pair.labelA, String(pair.na), String(pair.da)], [pair.labelB, String(pair.nb), String(pair.db)]].forEach(function (r) {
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
    analyzePair: analyzePair,
    analyzeOperation: analyzeOperation,
    parseFractionLines: parseFractionLines,
    parseLearnerCodes: parseLearnerCodes,
    buildFractionCompareSvg: buildFractionCompareSvg,
    buildFractionTableDisclosure: buildFractionTableDisclosure,
    buildFractionFormLines: buildFractionFormLines,
    buildFractionReasoningQuizLines: buildFractionReasoningQuizLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    buildSecondaryMathHandoffHref: buildSecondaryMathHandoffHref,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createFractionSession: createFractionSession,
    buildFractionResultCsv: buildFractionResultCsv,
    buildFractionWorksheetHtml: buildFractionWorksheetHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketFractionTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
