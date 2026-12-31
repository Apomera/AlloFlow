// AlloFlow Packets: On-Screen Multiplication Area Model & Partial Products Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Explicit visual DI sequence:
//   Step 1: Decompose Factors by Place Value (I do) — expanded form & distributive setup
//   Step 2: SVG Area-Model Box & Partial Products (We do) — proportional pure-DOM SVG boxes + toggle partials (V)
//   Step 3: Add Partial Products & Explain (You do) — 5s board wait, Reveal total (R), Small-Group scoring
// Includes delayed return after 2 problems, Undo (Z), 2-day firm-up, printable area-model grid worksheet,
// 1-click Google Form Builder handoff (#form-title=&form-lines=), and standard alloflow-packet-result/1 CSV (manip_area_model).
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction) || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var FIRMUP_KIND = 'alloflow-areamodel-teach-firmup/1';
  var LOCAL_KEY = 'alloflow-areamodel-teach-firmup/1';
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
      id: 'single_by_2d',
      label: 'Grades 3–4: 1-Digit × 2-Digit Area Model',
      title: '1-Digit × 2-Digit Area Model',
      lines: [
        '4 x 23',
        '6 x 34',
        '7 x 28',
        '8 x 45',
        '9 x 36'
      ]
    },
    {
      id: 'two_by_2d',
      label: 'Grades 4–5: 2-Digit × 2-Digit Area Model',
      title: '2-Digit × 2-Digit Area Model',
      lines: [
        '14 x 12',
        '23 x 15',
        '24 x 18',
        '32 x 26',
        '45 x 24'
      ]
    },
    {
      id: 'three_digit_ext',
      label: 'Grades 4–5: 1-Digit × 3-Digit Area Model',
      title: '1-Digit × 3-Digit Area Model',
      lines: [
        '3 x 124',
        '4 x 215',
        '5 x 146',
        '6 x 238',
        '7 x 314'
      ]
    }
  ];

  var EXTENDED_PRESETS = [
    {
      id: 'trailing_zero_contrast',
      label: 'Extended: Trailing-Zero Contrasts (4 × 30 vs 4 × 32)',
      title: 'Trailing-Zero Contrasts (Area Model)',
      lines: [
        '4 x 30',
        '4 x 32',
        '6 x 20',
        '6 x 24',
        '30 x 40'
      ]
    },
    {
      id: 'division_area_model',
      label: 'Extended: Partial-Quotient Division (168 ÷ 4)',
      title: 'Partial-Quotient Division Area Model',
      lines: [
        '84 ÷ 4',
        '168 ÷ 4',
        '235 ÷ 5',
        '372 ÷ 6',
        '864 ÷ 4'
      ]
    },
    {
      id: 'decimals_area_model',
      label: 'Extended: Decimal Area Models (2.4 × 1.5)',
      title: 'Decimal Multiplication Area Model',
      lines: [
        '3 x 1.4',
        '4 x 2.5',
        '2.4 x 1.5',
        '3.2 x 1.4',
        '2.5 x 1.6'
      ]
    },
    {
      id: 'binomials_area_model',
      label: 'Extended: Binomial Area Models (Algebra)',
      title: 'Binomial Area Model (Algebra)',
      lines: [
        '(x + 3)(x + 4)',
        '(x + 2)(x + 5)',
        '(x + 5)(x - 2)',
        '(2x + 1)(x + 3)',
        '(x + 4)(x - 4)'
      ]
    }
  ];

  function allPresets() {
    return PRESETS.concat(EXTENDED_PRESETS);
  }

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 220); }
  function escHtml(v) { return CORE.escHtml(v); }
  function todayIso(now) { return CORE.todayIso(now); }
  function localIso(now) { return CORE.localIso(now); }
  function safeParseJson(raw) { return CORE.safeParseJson(raw); }
  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }
  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function decomposeNumber(n) {
    var v = Math.round(Number(n));
    if (!Number.isFinite(v) || v < 1 || v > 999) return [];
    var h = Math.floor(v / 100) * 100;
    var t = Math.floor((v % 100) / 10) * 10;
    var o = v % 10;
    var parts = [];
    if (h) parts.push(h);
    if (t) parts.push(t);
    if (o) parts.push(o);
    return parts.length ? parts : [v];
  }

  function fmtTenths(t) {
    var v = Math.round(Number(t));
    if (v % 10 === 0) return String(v / 10);
    return (v / 10).toFixed(1);
  }

  function fmtHundredths(h) {
    var v = Math.round(Number(h));
    if (v % 100 === 0) return String(v / 100);
    if (v % 10 === 0) return (v / 100).toFixed(1);
    return (v / 100).toFixed(2);
  }

  function decomposeDecimalTenths(v10) {
    var v = Math.round(Number(v10));
    if (!Number.isFinite(v) || v < 1 || v > 999) return [];
    var tens = Math.floor(v / 100) * 100;
    var ones = Math.floor((v % 100) / 10) * 10;
    var tenths = v % 10;
    var parts = [];
    if (tens) parts.push(tens);
    if (ones) parts.push(ones);
    if (tenths) parts.push(tenths);
    return parts.length ? parts : [v];
  }

  function analyzeDecimalAreaModel(aIn, bIn) {
    var aNum = Number(aIn);
    var bNum = Number(bIn);
    if (!Number.isFinite(aNum) || !Number.isFinite(bNum) || aNum <= 0 || bNum <= 0 || aNum > 99.9 || bNum > 99.9) return null;
    var a10 = Math.round(aNum * 10);
    var b10 = Math.round(bNum * 10);
    if (Math.abs(aNum * 10 - a10) > 1e-6 || Math.abs(bNum * 10 - b10) > 1e-6) return null;
    if (a10 % 10 === 0 && b10 % 10 === 0) return null; // integer path handles pure whole numbers
    var partsA = decomposeDecimalTenths(a10);
    var partsB = decomposeDecimalTenths(b10);
    var rows10 = partsA.length <= partsB.length ? partsA : partsB;
    var cols10 = partsA.length <= partsB.length ? partsB : partsA;
    if (rows10.length > 2 || cols10.length > 3) return null;
    if (rows10.length === 1 && cols10.length === 1 && a10 < 10 && b10 < 10) return null;

    var aDisp = fmtTenths(a10);
    var bDisp = fmtTenths(b10);
    var ans100 = a10 * b10;
    var ansDisp = fmtHundredths(ans100);
    var answer = Number((ans100 / 100).toFixed(2));
    var rows = rows10.map(function (v) { return Number((v / 10).toFixed(1)); });
    var cols = cols10.map(function (v) { return Number((v / 10).toFixed(1)); });
    var rowLabels = rows10.map(fmtTenths);
    var colLabels = cols10.map(fmtTenths);
    var cells = [];
    var partials = [];
    var partialStrs = [];
    var cellDesc = [];

    for (var r = 0; r < rows10.length; r++) {
      for (var c = 0; c < cols10.length; c++) {
        var prod100 = rows10[r] * cols10[c];
        var prodDisp = fmtHundredths(prod100);
        var prodNum = Number((prod100 / 100).toFixed(2));
        var cell = {
          r: r, c: c,
          rv: rows[r], cv: cols[c],
          rLabel: rowLabels[r], cLabel: colLabels[c],
          expr: rowLabels[r] + ' × ' + colLabels[c],
          product: prodNum,
          productDisp: prodDisp
        };
        cells.push(cell);
        partials.push(prodNum);
        partialStrs.push(prodDisp);
        cellDesc.push(cell.expr + ' = ' + prodDisp);
      }
    }

    var id = 'dec:' + aDisp + 'x' + bDisp;
    var expr = aDisp + ' × ' + bDisp;
    var equation = expr + ' = ' + ansDisp;
    var expandedRows = rowLabels.join(' + ');
    var expandedCols = colLabels.join(' + ');
    var distributive = expr + ' = ' + (rowLabels.length > 1 ? '(' + expandedRows + ')' : expandedRows) +
      ' × ' + (colLabels.length > 1 ? '(' + expandedCols + ')' : expandedCols);
    var partialSumStr = partialStrs.join(' + ');
    var tag = 'Decimal Area Model (' + cells.length + (cells.length === 1 ? ' box)' : ' boxes)');
    var cue = 'Split each decimal into wholes and tenths: ' + distributive + '. Watch decimal place value (whole × tenth = tenths; tenth × tenth = hundredths), then add all boxes.';
    var partialsBreakdown = cellDesc.join(', ') + ' → ' + partialSumStr + ' = ' + ansDisp;

    return {
      kind: 'decimal',
      id: id,
      raw: aDisp + ' x ' + bDisp,
      a: Number(aDisp),
      b: Number(bDisp),
      answer: answer,
      ansDisp: ansDisp,
      expr: expr,
      equation: equation,
      rows: rows,
      cols: cols,
      rowLabels: rowLabels,
      colLabels: colLabels,
      rowWeights: rows10,
      colWeights: cols10,
      cells: cells,
      partials: partials,
      expandedRows: expandedRows,
      expandedCols: expandedCols,
      distributive: distributive,
      partialSumStr: partialSumStr,
      partialsBreakdown: partialsBreakdown,
      tag: tag,
      cue: cue
    };
  }

  function analyzeDivisionAreaModel(dividendIn, divisorIn) {
    var dividend = Math.round(Number(dividendIn));
    var divisor = Math.round(Number(divisorIn));
    if (!Number.isFinite(dividend) || !Number.isFinite(divisor) || divisor < 2 || divisor > 25) return null;
    if (dividend < divisor * 10 || dividend > 9999 || dividend % divisor !== 0) return null;
    var quotient = dividend / divisor;
    if (quotient < 10 || quotient > 999) return null;
    var qParts = decomposeNumber(quotient);
    if (!qParts.length || qParts.length > 3) return null;

    var chunks = qParts.map(function (qp) { return qp * divisor; });
    var cells = qParts.map(function (qp, c) {
      var chunk = qp * divisor;
      return {
        r: 0, c: c,
        rv: divisor, cv: qp,
        chunk: chunk,
        quotientPart: qp,
        expr: chunk + ' ÷ ' + divisor,
        product: qp,
        productDisp: String(qp)
      };
    });
    var id = 'div:' + dividend + '/' + divisor;
    var expr = dividend + ' ÷ ' + divisor;
    var equation = expr + ' = ' + quotient;
    var chunksStr = chunks.join(' + ');
    var partialSumStr = qParts.join(' + ');
    var distributive = dividend + ' = ' + chunksStr + '  →  (' + chunksStr + ') ÷ ' + divisor;
    var cellDesc = cells.map(function (cell) { return cell.chunk + ' ÷ ' + divisor + ' = ' + cell.quotientPart; });
    var partialsBreakdown = cellDesc.join(', ') + ' → ' + partialSumStr + ' = ' + quotient;
    var tag = 'Partial-Quotient Division (' + cells.length + (cells.length === 1 ? ' box)' : ' boxes)');
    var cue = 'Think inverse area model: the total area is ' + dividend + ' and the left side is ' + divisor +
      '. Split ' + dividend + ' into friendly multiples of ' + divisor + ' (' + chunksStr + '), find each top partial quotient, then add them.';

    return {
      kind: 'div',
      id: id,
      raw: dividend + ' ÷ ' + divisor,
      a: dividend,
      b: divisor,
      answer: quotient,
      ansDisp: String(quotient),
      expr: expr,
      equation: equation,
      rows: [divisor],
      cols: qParts,
      rowLabels: [String(divisor)],
      colLabels: qParts.map(String),
      rowWeights: [divisor],
      colWeights: chunks,
      chunks: chunks,
      cells: cells,
      partials: qParts.slice(),
      expandedRows: String(divisor),
      expandedCols: chunksStr,
      distributive: distributive,
      partialSumStr: partialSumStr,
      partialsBreakdown: partialsBreakdown,
      tag: tag,
      cue: cue
    };
  }

  function fmtAlgTerm(coef, v, deg, signed) {
    var c = Math.round(Number(coef));
    if (c === 0) return '0';
    var absC = Math.abs(c);
    var sign = c < 0 ? '−' : (signed ? '+' : '');
    if (deg === 0) return sign + String(absC);
    var varPart = deg === 2 ? (v + '²') : v;
    return sign + (absC === 1 ? '' : String(absC)) + varPart;
  }

  function formatQuadratic(A, B, C, v) {
    var parts = [];
    if (A !== 0) parts.push(fmtAlgTerm(A, v, 2, false));
    if (B !== 0) {
      if (!parts.length) parts.push(fmtAlgTerm(B, v, 1, false));
      else parts.push((B < 0 ? ' − ' : ' + ') + fmtAlgTerm(Math.abs(B), v, 1, false));
    }
    if (C !== 0 || !parts.length) {
      if (!parts.length) parts.push(fmtAlgTerm(C, v, 0, false));
      else parts.push((C < 0 ? ' − ' : ' + ') + String(Math.abs(C)));
    }
    return parts.join('');
  }

  function analyzeBinomialAreaModel(rawStr) {
    var s = String(rawStr || '').trim().replace(/−/g, '-');
    var m = s.match(/^\(\s*([+-]?\d*)\s*([a-zA-Z])\s*([+-])\s*(\d+)\s*\)\s*(?:[*×·x]\s*)?\(\s*([+-]?\d*)\s*([a-zA-Z])\s*([+-])\s*(\d+)\s*\)(?:\s*=.*)?$/);
    if (!m) return null;
    var v1 = m[2].toLowerCase();
    var v2 = m[6].toLowerCase();
    if (v1 !== v2) return null;
    var parseC = function (t) {
      if (!t || t === '+') return 1;
      if (t === '-') return -1;
      return Number(t);
    };
    var a1 = parseC(m[1]);
    var c1 = (m[3] === '-' ? -1 : 1) * Number(m[4]);
    var a2 = parseC(m[5]);
    var c2 = (m[7] === '-' ? -1 : 1) * Number(m[8]);
    if (!Number.isFinite(a1) || !Number.isFinite(a2) || a1 < 1 || a1 > 9 || a2 < 1 || a2 > 9) return null;
    if (!Number.isFinite(c1) || !Number.isFinite(c2) || c1 === 0 || c2 === 0 || Math.abs(c1) > 12 || Math.abs(c2) > 12) return null;

    var rLin = fmtAlgTerm(a1, v1, 1, false);
    var rCon = fmtAlgTerm(c1, v1, 0, true);
    var cLin = fmtAlgTerm(a2, v1, 1, false);
    var cCon = fmtAlgTerm(c2, v1, 0, true);
    var fac1 = '(' + rLin + (c1 < 0 ? ' − ' : ' + ') + Math.abs(c1) + ')';
    var fac2 = '(' + cLin + (c2 < 0 ? ' − ' : ' + ') + Math.abs(c2) + ')';
    var expr = fac1 + fac2;

    var A = a1 * a2;
    var bTop = a1 * c2;
    var bBot = a2 * c1;
    var B = bTop + bBot;
    var C = c1 * c2;
    var poly = formatQuadratic(A, B, C, v1);
    var polyAscii = poly.replace(/²/g, '^2').replace(/−/g, '-');

    var p00 = fmtAlgTerm(A, v1, 2, false);
    var p01 = fmtAlgTerm(bTop, v1, 1, false);
    var p10 = fmtAlgTerm(bBot, v1, 1, false);
    var p11 = fmtAlgTerm(C, v1, 0, false);

    var cells = [
      { r: 0, c: 0, rv: rLin, cv: cLin, expr: rLin + ' · ' + cLin, product: p00, productDisp: p00 },
      { r: 0, c: 1, rv: rLin, cv: cCon, expr: rLin + ' · ' + cCon, product: p01, productDisp: p01 },
      { r: 1, c: 0, rv: rCon, cv: cLin, expr: rCon + ' · ' + cLin, product: p10, productDisp: p10 },
      { r: 1, c: 1, rv: rCon, cv: cCon, expr: rCon + ' · ' + cCon, product: p11, productDisp: p11 }
    ];
    var partials = [p00, p01, p10, p11];
    var partialSumStr = p00 + ' + (' + p01 + ') + (' + p10 + ') + (' + p11 + ')';
    var cellDesc = cells.map(function (cell) { return cell.expr + ' = ' + cell.productDisp; });
    var partialsBreakdown = cellDesc.join(', ') + ' → combine like terms: ' + poly;

    return {
      kind: 'binomial',
      id: 'bin:' + a1 + v1 + (c1 >= 0 ? '+' : '') + c1 + '*' + a2 + v1 + (c2 >= 0 ? '+' : '') + c2,
      raw: expr,
      a: a1,
      b: a2,
      c1: c1,
      c2: c2,
      varName: v1,
      A: A,
      B: B,
      C: C,
      answer: poly,
      ansDisp: poly,
      answerAscii: polyAscii,
      expr: expr,
      equation: expr + ' = ' + poly,
      rows: [rLin, rCon],
      cols: [cLin, cCon],
      rowLabels: [rLin, rCon],
      colLabels: [cLin, cCon],
      rowWeights: [2, 1],
      colWeights: [2, 1],
      cells: cells,
      partials: partials,
      expandedRows: rLin + ' ' + rCon,
      expandedCols: cLin + ' ' + cCon,
      distributive: expr + ' = ' + fac1 + ' · ' + fac2,
      partialSumStr: partialSumStr,
      partialsBreakdown: partialsBreakdown,
      tag: 'Binomial Area Model (2×2 algebraic)',
      cue: 'Put ' + fac1 + ' along the left and ' + fac2 + ' across the top. Fill all 4 boxes, then combine the two ' + v1 + '-terms along the diagonal!'
    };
  }

  function parseSingleAreaModelLine(line) {
    var s = String(line || '').trim();
    if (!s) return null;
    if (s.charAt(0) === '(') return analyzeBinomialAreaModel(s);
    var mDiv = s.match(/^(\d{2,4})\s*[÷/]\s*(\d{1,2})(?:\s*=.*)?$/);
    if (mDiv) return analyzeDivisionAreaModel(Number(mDiv[1]), Number(mDiv[2]));
    var mMul = s.match(/^(\d{1,3}(?:\.\d)?)\s*[xX×*]\s*(\d{1,3}(?:\.\d)?)(?:\s*=.*)?$/);
    if (mMul) {
      if (mMul[1].indexOf('.') >= 0 || mMul[2].indexOf('.') >= 0) {
        return analyzeDecimalAreaModel(Number(mMul[1]), Number(mMul[2]));
      }
      return analyzeAreaModel(Number(mMul[1]), Number(mMul[2]));
    }
    return null;
  }

  function analyzeAreaModel(aIn, bIn) {
    if (typeof aIn === 'string' && bIn === undefined) {
      return parseSingleAreaModelLine(aIn);
    }
    if ((Number(aIn) % 1 !== 0) || (Number(bIn) % 1 !== 0)) {
      return analyzeDecimalAreaModel(aIn, bIn);
    }
    var a = Math.round(Number(aIn));
    var b = Math.round(Number(bIn));
    if (!Number.isFinite(a) || !Number.isFinite(b) || a < 2 || b < 2 || a > 999 || b > 999) return null;
    if (a * b > 99999) return null;

    var partsA = decomposeNumber(a);
    var partsB = decomposeNumber(b);
    // Keep at most 2 rows and 3 columns so boxes stay spacious on classroom boards
    var rows = partsA.length <= partsB.length ? partsA : partsB;
    var cols = partsA.length <= partsB.length ? partsB : partsA;
    if (rows.length > 2 || cols.length > 3) return null;
    // Allow single-term multiples of 10 (e.g., 4 x 30, 30 x 40, 5 x 200), still rejecting 1-digit x 1-digit basic facts
    if (rows.length === 1 && cols.length === 1 && Math.max(a, b) < 10) return null;

    var answer = a * b;
    var id = a + 'x' + b;
    var expr = a + ' × ' + b;
    var equation = expr + ' = ' + answer;
    var cells = [];
    var partials = [];
    var cellDesc = [];

    for (var r = 0; r < rows.length; r++) {
      for (var c = 0; c < cols.length; c++) {
        var prod = rows[r] * cols[c];
        var cell = {
          r: r,
          c: c,
          rv: rows[r],
          cv: cols[c],
          expr: rows[r] + ' × ' + cols[c],
          product: prod,
          productDisp: String(prod)
        };
        cells.push(cell);
        partials.push(prod);
        cellDesc.push(cell.expr + ' = ' + prod);
      }
    }

    var expandedRows = rows.join(' + ');
    var expandedCols = cols.join(' + ');
    var isSingleTenBox = rows.length === 1 && cols.length === 1;
    var distributive = isSingleTenBox
      ? (expr + ' = ' + expandedRows + ' × ' + expandedCols + ' (friendly place-value multiple)')
      : (expr + ' = ' + (rows.length > 1 ? '(' + expandedRows + ')' : expandedRows) + ' × (' + expandedCols + ')');
    var partialSumStr = partials.join(' + ');
    var tag = isSingleTenBox
      ? '1×1 Place-Value Box (trailing zero)'
      : (rows.length + '×' + cols.length + ' Area Model (' + cells.length + ' boxes)');
    var cue = isSingleTenBox
      ? ('Friendly multiple of 10: multiply the base digits in 1 box (' + rows[0] + ' × ' + cols[0] + ') and track the trailing zero(s) carefully.')
      : ('Split into ' + cells.length + ' boxes: ' + (rows.length > 1 ? '(' + expandedRows + ')' : expandedRows) +
        ' along the left and (' + expandedCols + ') across the top. Multiply each row part by every column part, then add all ' + cells.length + ' partial products.');
    var partialsBreakdown = cellDesc.join(', ') + (cells.length > 1 ? (' → ' + partialSumStr + ' = ' + answer) : '');

    return {
      kind: 'int',
      id: id,
      raw: a + ' x ' + b,
      a: a,
      b: b,
      answer: answer,
      ansDisp: String(answer),
      expr: expr,
      equation: equation,
      rows: rows,
      cols: cols,
      rowLabels: rows.map(String),
      colLabels: cols.map(String),
      rowWeights: rows,
      colWeights: cols,
      cells: cells,
      partials: partials,
      expandedRows: expandedRows,
      expandedCols: expandedCols,
      distributive: distributive,
      partialSumStr: partialSumStr,
      partialsBreakdown: partialsBreakdown,
      tag: tag,
      cue: cue
    };
  }

  function parseAreaModelLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_PROBLEMS; i++) {
      var prob = parseSingleAreaModelLine(lines[i]);
      if (!prob || seen[prob.id]) continue;
      seen[prob.id] = true;
      out.push(prob);
    }
    return out;
  }

  function buildAreaModelTransfer(problems) {
    var list = Array.isArray(problems) ? problems : [];
    if (!list.length) return null;
    var used = Object.create(null);
    list.forEach(function (p) { if (p && p.id) used[p.id] = true; });
    var base = list[list.length - 1];
    if (base.kind === 'div') {
      var divCands = [[96, 4], [144, 4], [185, 5], [276, 6], [468, 4], [525, 5]];
      for (var d = 0; d < divCands.length; d++) {
        var dp = analyzeDivisionAreaModel(divCands[d][0], divCands[d][1]);
        if (dp && !used[dp.id]) return dp;
      }
      return null;
    }
    if (base.kind === 'decimal') {
      var decCands = [[2.3, 1.4], [3.5, 1.2], [4, 2.3], [1.6, 2.5], [3.4, 1.5]];
      for (var dc = 0; dc < decCands.length; dc++) {
        var dcp = analyzeDecimalAreaModel(decCands[dc][0], decCands[dc][1]);
        if (dcp && !used[dcp.id]) return dcp;
      }
      return null;
    }
    if (base.kind === 'binomial') {
      var binCands = ['(x + 2)(x + 6)', '(x + 4)(x + 5)', '(x + 6)(x - 2)', '(2x + 3)(x + 2)'];
      for (var bi = 0; bi < binCands.length; bi++) {
        var bp = analyzeBinomialAreaModel(binCands[bi]);
        if (bp && !used[bp.id]) return bp;
      }
      return null;
    }
    var deltas = [[1, 2], [-1, 3], [2, 1], [1, 1], [-1, -2], [2, -1]];
    for (var i = 0; i < deltas.length; i++) {
      var cand = analyzeAreaModel(base.a + deltas[i][0], base.b + deltas[i][1]);
      if (cand && !used[cand.id] && cand.rows.length === base.rows.length && cand.cols.length === base.cols.length) {
        return cand;
      }
    }
    var fallback = analyzeAreaModel(5, 27);
    return fallback && !used[fallback.id] ? fallback : null;
  }

  function svgEl(doc, tag, attrs, text) {
    var el = doc.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      el.setAttribute(k, String(attrs[k]));
    });
    if (text != null) el.textContent = String(text);
    return el;
  }

  var CELL_FILLS = ['#e0f2fe', '#fef3c7', '#dcfce7', '#fae8ff', '#ffedd5', '#e0e7ff'];
  var CVD_CELL_STYLES = [
    { id: 'am-cvd-pat-0', bg: '#E6F4FA', ink: OKABE_ITO.blue, stroke: OKABE_ITO.blue, dash: '', kind: 'diag' },
    { id: 'am-cvd-pat-1', bg: '#FFF4D6', ink: OKABE_ITO.orange, stroke: OKABE_ITO.vermillion, dash: '6 2', kind: 'dots' },
    { id: 'am-cvd-pat-2', bg: '#D6F5EB', ink: OKABE_ITO.green, stroke: OKABE_ITO.green, dash: '3 2', kind: 'horiz' },
    { id: 'am-cvd-pat-3', bg: '#F9EAF3', ink: OKABE_ITO.purple, stroke: OKABE_ITO.purple, dash: '8 2 2 2', kind: 'vert' },
    { id: 'am-cvd-pat-4', bg: '#FFF1E6', ink: OKABE_ITO.vermillion, stroke: OKABE_ITO.vermillion, dash: '5 2', kind: 'rdiag' },
    { id: 'am-cvd-pat-5', bg: '#EBF7FD', ink: OKABE_ITO.sky, stroke: OKABE_ITO.blue, dash: '2 2', kind: 'cross' }
  ];

  function weightedSizes(values, totalPx, minPx) {
    var weights = values.map(function (v) { return Math.sqrt(Math.max(1, v)); });
    var sumW = weights.reduce(function (a, b) { return a + b; }, 0) || 1;
    var raw = weights.map(function (w) { return Math.max(minPx, (w / sumW) * totalPx); });
    var sumR = raw.reduce(function (a, b) { return a + b; }, 0) || 1;
    return raw.map(function (s) { return Math.round((s / sumR) * totalPx); });
  }

  function buildAreaModelSvg(doc, prob, stage, opts) {
    var o = opts || {};
    var showPartials = stage === 'partials';
    var revealAnswer = !!o.revealAnswer;
    var revealedCells = (o.revealedCells && typeof o.revealedCells === 'object') ? o.revealedCells : {};
    var interactive = !!o.interactive;
    var isDiv = prob.kind === 'div';
    var isBin = prob.kind === 'binomial';
    var cvd = isCvdActive(doc, o);
    var W = 640;
    var H = prob.rows.length > 1 ? 276 : 220;
    var gx = 84;
    var gy = 48;
    var gw = 526;
    var gh = prob.rows.length > 1 ? 168 : 112;

    var colW = weightedSizes(prob.colWeights || prob.cols, gw, 118);
    var rowH = weightedSizes(prob.rowWeights || prob.rows, gh, 66);
    var colLabels = prob.colLabels || prob.cols.map(String);
    var rowLabels = prob.rowLabels || prob.rows.map(String);

    var svgAttrs = {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'am-visual-svg',
      role: 'img',
      'aria-label': (isDiv ? 'Partial-quotient division area model for ' : 'Area model box diagram for ') + prob.expr +
        (showPartials ? (isDiv ? ' with partial quotients filled' : ' with partial products filled') : ' showing decomposed dimensions')
    };
    if (cvd) svgAttrs['data-cvd-palette'] = 'okabe-ito';
    var svg = svgEl(doc, 'svg', svgAttrs);

    if (cvd) {
      var defs = svgEl(doc, 'defs', {});
      CVD_CELL_STYLES.forEach(function (st) {
        var patAttrs = { id: st.id, width: 10, height: 10, patternUnits: 'userSpaceOnUse' };
        if (st.kind === 'diag') patAttrs.patternTransform = 'rotate(45)';
        else if (st.kind === 'rdiag') patAttrs.patternTransform = 'rotate(-45)';
        var pat = svgEl(doc, 'pattern', patAttrs);
        pat.appendChild(svgEl(doc, 'rect', { width: 10, height: 10, fill: st.bg }));
        if (st.kind === 'dots') {
          pat.appendChild(svgEl(doc, 'circle', { cx: 3, cy: 3, r: 1.4, fill: st.ink, opacity: 0.45 }));
          pat.appendChild(svgEl(doc, 'circle', { cx: 8, cy: 8, r: 1.4, fill: st.ink, opacity: 0.45 }));
        } else if (st.kind === 'horiz') {
          pat.appendChild(svgEl(doc, 'line', { x1: 0, y1: 5, x2: 10, y2: 5, stroke: st.ink, 'stroke-width': 1.4, opacity: 0.35 }));
        } else if (st.kind === 'vert') {
          pat.appendChild(svgEl(doc, 'line', { x1: 5, y1: 0, x2: 5, y2: 10, stroke: st.ink, 'stroke-width': 1.4, opacity: 0.35 }));
        } else if (st.kind === 'cross') {
          pat.appendChild(svgEl(doc, 'line', { x1: 0, y1: 5, x2: 10, y2: 5, stroke: st.ink, 'stroke-width': 1.2, opacity: 0.35 }));
          pat.appendChild(svgEl(doc, 'line', { x1: 5, y1: 0, x2: 5, y2: 10, stroke: st.ink, 'stroke-width': 1.2, opacity: 0.35 }));
        } else {
          pat.appendChild(svgEl(doc, 'line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: st.ink, 'stroke-width': 1.6, opacity: 0.3 }));
        }
        defs.appendChild(pat);
      });
      svg.appendChild(defs);
    }

    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: cvd ? OKABE_ITO.blue : '#cbd5e1', 'stroke-width': cvd ? 2 : 1.5 }));

    // Column dimension headers along top (for division, these are the partial quotients!)
    var cx = gx;
    for (var c = 0; c < prob.cols.length; c++) {
      var cw = colW[c];
      var topCellShown = showPartials || !!revealedCells[c];
      var topTxt = isDiv ? (topCellShown ? colLabels[c] : '?') : colLabels[c];
      svg.appendChild(svgEl(doc, 'text', {
        x: cx + cw / 2, y: gy - 14, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800,
        fill: isDiv ? (topCellShown ? (cvd ? '#004D38' : '#065f46') : (cvd ? OKABE_ITO.vermillion : '#b45309')) : (cvd ? OKABE_ITO.blue : '#124e45')
      }, topTxt));
      if (c > 0 && !isBin) {
        svg.appendChild(svgEl(doc, 'text', {
          x: cx, y: gy - 14, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: '#64748b'
        }, '+'));
      }
      cx += cw;
    }

    // Row dimension headers along left
    var ry = gy;
    for (var r = 0; r < prob.rows.length; r++) {
      var rh = rowH[r];
      svg.appendChild(svgEl(doc, 'text', {
        x: gx - 16, y: ry + rh / 2 + 6, 'text-anchor': 'end', 'font-size': 18, 'font-weight': 800, fill: cvd ? OKABE_ITO.vermillion : '#1d4ed8'
      }, rowLabels[r]));
      if (r > 0 && !isBin) {
        svg.appendChild(svgEl(doc, 'text', {
          x: gx - 24, y: ry + 5, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 700, fill: '#64748b'
        }, '+'));
      }
      ry += rh;
    }

    // Area cells (clickable box-by-box reveal when interactive)
    var cellIdx = 0;
    var yPos = gy;
    for (var rr = 0; rr < prob.rows.length; rr++) {
      var xPos = gx;
      for (var cc = 0; cc < prob.cols.length; cc++) {
        var cell = prob.cells[cellIdx];
        var bw = colW[cc];
        var bh = rowH[rr];
        var cellShown = showPartials || !!revealedCells[cellIdx];
        var gAttrs = { 'data-am-cell': String(cellIdx) };
        if (interactive) {
          gAttrs.class = 'am-cell-btn';
          gAttrs.role = 'button';
          gAttrs.tabindex = '0';
          gAttrs['aria-pressed'] = String(cellShown);
          gAttrs['aria-label'] = (cellShown ? 'Hide' : 'Reveal') + ' box ' + (cellIdx + 1) + ': ' + cell.expr;
        }
        var g = svgEl(doc, 'g', gAttrs);
        var cvdSt = CVD_CELL_STYLES[cellIdx % CVD_CELL_STYLES.length];
        var rectAttrs = {
          x: xPos, y: yPos, width: bw, height: bh,
          fill: cvd ? ('url(#' + cvdSt.id + ')') : CELL_FILLS[cellIdx % CELL_FILLS.length],
          stroke: cvd ? cvdSt.stroke : '#124e45',
          'stroke-width': cvd ? 2.4 : 2
        };
        if (cvd && cvdSt.dash) rectAttrs['stroke-dasharray'] = cvdSt.dash;
        g.appendChild(svgEl(doc, 'rect', rectAttrs));
        if (isDiv) {
          g.appendChild(svgEl(doc, 'text', {
            x: xPos + bw / 2, y: yPos + bh / 2 - 8,
            'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: cvd ? '#0f172a' : '#1e293b'
          }, String(cell.chunk)));
          g.appendChild(svgEl(doc, 'text', {
            x: xPos + bw / 2, y: yPos + bh / 2 + 18,
            'text-anchor': 'middle', 'font-size': bw < 145 ? 13 : 15, 'font-weight': 700,
            fill: cellShown ? (cvd ? '#003B5C' : '#065f46') : '#64748b'
          }, cellShown ? (cell.expr + ' = ' + cell.productDisp) : (cell.expr + ' = ?')));
        } else {
          g.appendChild(svgEl(doc, 'text', {
            x: xPos + bw / 2, y: yPos + bh / 2 - (cellShown ? 8 : -4),
            'text-anchor': 'middle', 'font-size': bw < 145 ? 14 : 16, 'font-weight': 700, fill: cvd ? '#0f172a' : '#334155'
          }, cellShown ? cell.expr : (cell.expr + ' = ?')));
          if (cellShown) {
            g.appendChild(svgEl(doc, 'text', {
              x: xPos + bw / 2, y: yPos + bh / 2 + 19,
              'text-anchor': 'middle', 'font-size': 21, 'font-weight': 800, fill: cvd ? '#003B5C' : '#065f46'
            }, String(cell.productDisp != null ? cell.productDisp : cell.product)));
          }
        }
        svg.appendChild(g);
        xPos += bw;
        cellIdx += 1;
      }
      yPos += rowH[rr];
    }

    // Bottom status bar inside SVG
    var bannerText = '';
    var ansOut = prob.ansDisp != null ? prob.ansDisp : String(prob.answer);
    if (!showPartials) {
      bannerText = isDiv
        ? ('Split area: ' + prob.expandedCols + ' = ' + prob.a + '  |  Click a box or press (V) for partial quotients')
        : ('Area model: ' + prob.distributive + '  |  Click any box or press (V) to fill partials');
    } else if (revealAnswer) {
      bannerText = isDiv
        ? ('Sum of partial quotients: ' + prob.partialSumStr + ' = ' + ansOut)
        : (isBin ? ('Combined like terms: ' + ansOut) : ('Sum of partial products: ' + prob.partialSumStr + ' = ' + ansOut));
    } else {
      bannerText = isDiv
        ? ('Partial quotients: ' + prob.partialSumStr + ' = ?  (Add the top partial quotients!)')
        : (isBin ? ('4 boxes: ' + prob.partials.join(', ') + '  (Combine the diagonal like terms!)')
          : ('Partial products: ' + prob.partialSumStr + ' = ?  (Add all boxes to find total!)'));
    }

    var bFill = cvd
      ? (revealAnswer ? '#D6F5EB' : (showPartials ? '#E6F4FA' : '#FFF4D6'))
      : (revealAnswer ? '#d1fae5' : (showPartials ? '#e0f2fe' : '#fef3c7'));
    var bStroke = cvd
      ? (revealAnswer ? OKABE_ITO.green : (showPartials ? OKABE_ITO.blue : OKABE_ITO.orange))
      : (revealAnswer ? '#047857' : (showPartials ? '#0284c7' : '#d97706'));
    var bText = cvd
      ? (revealAnswer ? '#004D38' : (showPartials ? '#003B5C' : '#5C3800'))
      : (revealAnswer ? '#065f46' : (showPartials ? '#0c4a6e' : '#78350f'));
    var bannerAttrs = {
      x: 16, y: H - 40, width: W - 32, height: 28, rx: 7,
      fill: bFill, stroke: bStroke, 'stroke-width': cvd ? 1.8 : 1.2
    };
    if (cvd && !revealAnswer) bannerAttrs['stroke-dasharray'] = '5 2';
    svg.appendChild(svgEl(doc, 'rect', bannerAttrs));
    svg.appendChild(svgEl(doc, 'text', {
      x: W / 2, y: H - 22, 'text-anchor': 'middle', 'font-size': 12.2, 'font-weight': 700,
      fill: bText
    }, bannerText));

    return svg;
  }

  function buildAreaModelFormLines(problems) {
    var list = Array.isArray(problems) ? problems : [];
    var lines = list.map(function (p) {
      if (p.kind === 'binomial') {
        var v = p.varName || 'x';
        var bAns = p.ansDisp || String(p.answer);
        var bCands = [
          formatQuadratic(p.A, 0, p.C, v), // missed cross/middle boxes
          formatQuadratic(p.A, p.B, p.c1 + p.c2, v), // added constants instead of multiplying
          formatQuadratic(p.A, -p.B, p.C, v),
          formatQuadratic(p.A, p.B + 1, p.C, v),
          formatQuadratic(p.A, p.B, -p.C, v)
        ];
        var bDist = [];
        for (var bi = 0; bi < bCands.length && bDist.length < 3; bi++) {
          if (bCands[bi] && bCands[bi] !== bAns && bDist.indexOf(bCands[bi]) < 0) bDist.push(bCands[bi]);
        }
        return 'Expand ' + p.expr + ' using an area model. | *' + bAns + ' | ' + bDist.join(' | ');
      }
      if (p.kind === 'div') {
        var qAns = Number(p.answer);
        var dCands = [qAns + 10, Math.max(1, qAns - 10), qAns + 1, Math.max(1, qAns - 1), qAns + p.b];
        var dDist = [];
        for (var di = 0; di < dCands.length && dDist.length < 3; di++) {
          if (Number.isFinite(dCands[di]) && dCands[di] > 0 && dCands[di] !== qAns && dDist.indexOf(dCands[di]) < 0) dDist.push(dCands[di]);
        }
        return 'Use a partial-quotient area model to solve ' + p.expr + '. | *' + qAns + ' | ' + dDist.join(' | ');
      }
      if (p.kind === 'decimal') {
        var decAns = Number(p.answer);
        var decStr = p.ansDisp || String(decAns);
        var decCands = [
          fmtHundredths(Math.round(decAns * 1000)), // shifted decimal place
          fmtHundredths(Math.round(decAns * 100) + 100),
          fmtHundredths(Math.max(10, Math.round(decAns * 100) - 100)),
          fmtHundredths(Math.round(decAns * 100) + 10)
        ];
        var decDist = [];
        for (var xi = 0; xi < decCands.length && decDist.length < 3; xi++) {
          if (decCands[xi] !== decStr && decDist.indexOf(decCands[xi]) < 0) decDist.push(decCands[xi]);
        }
        return 'Use an area model and partial products to solve ' + p.expr + '. | *' + decStr + ' | ' + decDist.join(' | ');
      }
      var ans = p.answer;
      var cands = [];
      // Authentic partial-product misconception: multiplying only tens*tens + ones*ones (skipping cross boxes!)
      if (p.rows.length === 2 && p.cols.length === 2) {
        cands.push(p.rows[0] * p.cols[0] + p.rows[1] * p.cols[1]);
      }
      // Dropped trailing zero on leading tens partial product (e.g., 4 x 20 treated as 8 instead of 80)
      if (p.partials.length >= 1) {
        var first = p.partials[0];
        if (first >= 20 && first % 10 === 0) cands.push(ans - first + Math.round(first / 10));
      }
      cands.push(ans + 10, ans - 10, ans + p.a, ans - p.a, ans + 1);
      var distractors = [];
      for (var i = 0; i < cands.length && distractors.length < 3; i++) {
        var v2 = cands[i];
        if (Number.isFinite(v2) && v2 > 0 && v2 !== ans && distractors.indexOf(v2) < 0) {
          distractors.push(v2);
        }
      }
      var step = 2;
      while (distractors.length < 3) {
        if (distractors.indexOf(ans + step) < 0) distractors.push(ans + step);
        step += 1;
      }
      return 'Use an area model and partial products to solve ' + p.a + ' x ' + p.b + '. | *' + ans + ' | ' + distractors.join(' | ');
    });
    return mathDI ? mathDI.balanceAnswers(lines) : lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, 'Area Model Quick Check'); }
  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, 'Area Model Exit Ticket'); }

  function resolveStoredAreaModel(r) {
    if (!r || typeof r !== 'object') return null;
    if (r.raw) {
      var parsed = parseSingleAreaModelLine(r.raw);
      if (parsed) return parsed;
    }
    if (r.equation) {
      var parsedEq = parseSingleAreaModelLine(r.equation);
      if (parsedEq) return parsedEq;
    }
    return analyzeAreaModel(r.a, r.b);
  }

  function normalizeFirmUpStore(raw) {
    var base = { kind: FIRMUP_KIND, version: 1, moveOnDays: 2, items: {} };
    if (!raw || typeof raw !== 'object') return base;
    base.moveOnDays = Math.max(1, Math.min(3, Math.round(Number(raw.moveOnDays) || 2)));
    var src = raw.items && typeof raw.items === 'object' ? raw.items : {};
    Object.keys(src).forEach(function (k) {
      var r = src[k];
      if (!r || typeof r !== 'object') return;
      var prob = resolveStoredAreaModel(r);
      if (!prob) return;
      var days = Array.isArray(r.cleanDays) ? r.cleanDays.map(function (d) { return cleanStr(d, 20); }).filter(Boolean) : [];
      base.items[prob.id] = {
        a: prob.a,
        b: prob.b,
        raw: prob.raw || prob.expr,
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
      var p = resolveStoredAreaModel(r);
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
        next.items[p.id] = { a: p.a, b: p.b, raw: p.raw || p.expr, equation: p.expr, cleanDays: [], lastMiss: day, active: true };
      } else if (existing && existing.active) {
        if (existing.cleanDays.indexOf(day) < 0) existing.cleanDays.push(day);
        if (existing.cleanDays.length >= next.moveOnDays) existing.active = false;
      }
    });
    return next;
  }

  function createAreaModelSession(problems, opts) {
    var o = opts || {};
    var list = Array.isArray(problems) ? problems.slice() : [];
    var transferId = o.transferId || '';
    if (o.includeTransfer && !o.startAtCheck && list.length) {
      var tr = buildAreaModelTransfer(list);
      if (tr) {
        list.push(tr);
        transferId = tr.id;
      }
    }
    return mathDI.createModelSession(list, o, {
      model: 'decompose', guided: 'box', control: 'partials',
      twoStateCheck: true,
      startAtCheck: !!o.startAtCheck,
      transferId: transferId,
      parseLearners: parseLearnerCodes, gap: RECHECK_GAP
    });
  }

  function csvCell(v) { return CORE.csvCell(v); }

  function buildAreaModelResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learners);
    var outcomes = Array.isArray(sum.outcomes) ? sum.outcomes : [];
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var duration = Math.max(1, Number(sum.durationSec) || 60);
    var title = cleanStr(o.title || 'Area Model & Partial Products', 80);
    var baseSessId = 'areamodel-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'areamodel-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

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
          'alloflow-packet-result/1', sid, packetId, '1', 'area-model-studio', 'practice', code,
          started, finished, duration,
          idx + 1, 'manip_area_model-' + String(idx + 1).padStart(2, '0'), 'manip_area_model', 'Area Model & Partial Products Studio', '1',
          p.expr, p.tag,
          finalRight ? String(p.ansDisp || p.answer) : 'not_yet',
          finalRight ? '1' : '0',
          stGot ? '1' : '0',
          String(item.tries || 1),
          String(response ? response.timeMs : 0),
          'area_model_studio' + (response ? ';' + mathDI.supports(response) : ''),
          stGot ? '' : 'firm_up'
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildAreaModelWorksheetHtml(problems, opts) {
    var o = opts || {};
    var list = Array.isArray(problems) ? problems : [];
    var title = cleanStr(o.title || 'Multiplication Area Model & Partial Products Worksheet', 100);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;

    var cards = list.map(function (p, i) {
      var headCols = '<th scope="col">&times;</th>' + p.cols.map(function (cv) { return '<th scope="col">' + escHtml(cv) + '</th>'; }).join('');
      var bodyRows = p.rows.map(function (rv) {
        return '<tr><th scope="row">' + escHtml(rv) + '</th>' + p.cols.map(function () { return '<td class="box"></td>'; }).join('') + '</tr>';
      }).join('');
      return '<div class="card">' +
        '<p class="prob"><strong>' + (i + 1) + '.</strong> &nbsp; <span class="eq">' + escHtml(p.expr) + ' = ______</span> &nbsp; <span class="exp">(' + escHtml(p.distributive) + ')</span></p>' +
        '<table aria-label="Partial products area model grid"><thead><tr>' + headCols + '</tr></thead><tbody>' + bodyRows + '</tbody></table>' +
        '<p class="q">Add partial products: ___________________________________________ = ________</p>' +
        '</div>';
    }).join('\n');

    var keys = list.map(function (p, i) {
      return '<li><strong>' + (i + 1) + '. ' + escHtml(p.equation) + '</strong> — ' + escHtml(p.partialsBreakdown) + '</li>';
    }).join('\n');

    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] .card{border:2px solid #0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] th{background:#E6F4FA;border-color:#0072B2;color:#003B5C}' +
        ':root[data-cvd-palette="okabe-ito"] .box{border:2px dashed #D55E00;background:#FFFDF7}' +
        ':root[data-cvd-palette="okabe-ito"] .key{border-top:2px dashed #009E73}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.9rem;color:#333;margin:0 0 14px}' +
      '.card{border:1.5px solid #333;border-radius:10px;padding:12px 14px;margin-bottom:14px;page-break-inside:avoid}' +
      '.prob{margin:0 0 8px}.eq{font-size:1.25rem;font-weight:800}.exp{font-size:.88rem;color:#333}' +
      'table{width:100%;border-collapse:collapse;margin-bottom:8px}th,td{border:1.5px solid #333;padding:6px;text-align:center}' +
      'th{background:#eef3f1;font-size:.95rem;width:4.5rem}.box{height:58px}.q{margin:0;font-size:.92rem}' +
      '.key{margin-top:24px;border-top:2px dashed #333;padding-top:12px;page-break-before:always}ol{padding-left:1.3rem}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,table,th,td,article,section,div{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div{border-color:#000;background:#fff;color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name(s):</strong> ' + escHtml(learners) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Multiply every row part by every column part, then add all boxes.</p>\n' +
      cards + '\n' +
      '<div class="key"><h2>Teacher Key &amp; Partial Products</h2><ol>\n' + keys + '\n</ol></div>\n' +
      '<p class="meta">AlloFlow Packets · Printable Area-Model Worksheet · Zero scripts · Zero AI.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }
  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function copyOrDownloadFormLines(doc, win, linesText, count, statusEl) {
    if (!linesText) {
      if (statusEl) statusEl.textContent = 'Enter at least one multiplication problem first.';
      return;
    }
    var doneMsg = 'Copied ' + count + ' auto-graded Google Form questions — paste into Google Drive & Forms Delivery (packets-drive.html) to build a quiz.';
    copyTextOffline(doc, win, linesText, function () {
      if (statusEl) statusEl.textContent = doneMsg;
    }, function () {
      downloadBlob(doc, win, 'Packets-area-model-form-quiz-' + todayIso() + '.txt', linesText + '\n', 'text/plain;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded Google Form quiz lines (.txt) — paste into packets-drive.html.';
    });
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('am-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var presetSel = $('am-preset');
    var langSel = $('am-home-lang');
    var firmUpStore = normalizeFirmUpStore(null);
    var session = null;
    var lastSummary = null;
    var activeTitle = PRESETS[0].title;
    var waitTimer = null;
    var pendingGroupMarks = {};
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('am-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'am-sr-status';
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
      var btn = $('am-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('am-cvd-toggle')) return $('am-cvd-toggle');
      var host = ($('am-board-toggle') && $('am-board-toggle').parentNode) || $('am-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'am-cvd-toggle';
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
    var extGroup = doc.createElement('optgroup');
    extGroup.label = 'Extended Modes (Trailing Zeros, Division, Decimals & Algebra)';
    EXTENDED_PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      extGroup.appendChild(opt);
    });
    presetSel.appendChild(extGroup);
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom area-model problems (edit below)';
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

    var firmUpCtrl = null;
    var revealedCells = Object.create(null);

    function resetRevealedCells() {
      revealedCells = Object.create(null);
    }

    function persistFirmUpIfOptedIn() {
      if (firmUpCtrl) firmUpCtrl.setStore(firmUpStore, true);
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('am-firmup-banner');
      if (!box) return;
      if (!active.length) { box.hidden = true; return; }
      box.hidden = false;
      $('am-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' problem)' : ' problems)');
      $('am-firmup-list').textContent = active.map(function (p) { return p.expr; }).join(' · ');
      if ($('am-move-days')) $('am-move-days').value = String(firmUpStore.moveOnDays || 2);
    }

    function updateProblemsHint() {
      var list = parseAreaModelLines($('am-problems').value);
      $('am-problems-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' area-model problem ready.' : ' area-model problems ready.'))
        : 'Enter at least one problem like 4 x 23, 4 x 30, 168 ÷ 4, 2.4 x 1.5, or (x + 3)(x + 4).';
    }

    function applyPreset(id) {
      var found = allPresets().find(function (p) { return p.id === id; });
      if (!found) return;
      activeTitle = found.title;
      $('am-problems').value = found.lines.join('\n');
      updateProblemsHint();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') {
        applyPreset(presetSel.value);
        announce('Loaded preset: ' + activeTitle + '.');
      }
    });
    $('am-problems').addEventListener('input', function () {
      presetSel.value = '__custom__';
      updateProblemsHint();
    });
    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && typeof diBuilder.buildAreaModelProblems === 'function' && $('am-custom-builder') && $('am-gen-build') && $('am-gen-next')) {
      var amGenSeed = 20261218;
      var runAmGen = function (nextVar) {
        if (nextVar) amGenSeed += 1;
        var res = diBuilder.buildAreaModelProblems({
          mode: $('am-gen-mode') ? $('am-gen-mode').value : 'contrast-pairs',
          count: $('am-gen-count') ? $('am-gen-count').value : 6,
          seed: amGenSeed
        });
        if (!res || !Array.isArray(res.lines) || !res.lines.length) {
          if ($('am-gen-status')) $('am-gen-status').textContent = 'Could not build area-model problems with those settings.';
          return;
        }
        activeTitle = 'Custom Area-Model Set';
        $('am-problems').value = res.lines.join('\n');
        $('am-problems').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('am-gen-status')) $('am-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom area-model problems: ' + res.summary);
      };
      $('am-gen-build').addEventListener('click', function () { amGenSeed = 20261218; runAmGen(false); });
      $('am-gen-next').addEventListener('click', function () { runAmGen(true); });
    }

    $('am-load-firmup').addEventListener('click', function () { $('am-firmup-file').click(); });
    $('am-firmup-file').addEventListener('change', function () {
      var f = $('am-firmup-file').files && $('am-firmup-file').files[0];
      $('am-firmup-file').value = '';
      if (!f) return;
      var sh = typeof window !== 'undefined' ? window.AlloPacketStudioHelpers : null;
      var withinLimit = (sh && typeof sh.isFileWithinLimit === 'function')
        ? sh.isFileWithinLimit(f, 2 * 1024 * 1024)
        : (typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
      if (!withinLimit) { $('am-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
      f.text().then(function (txt) {
        var parsed = safeParseJson(txt);
        if (!parsed || parsed.kind !== FIRMUP_KIND) {
          $('am-setup-status').textContent = 'That file is not an Area Model Studio firm-up (.json) file.';
          return;
        }
        firmUpCtrl.mergeImported(parsed);
        $('am-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' waiting firm-up problem(s)).';
      }, function () { $('am-setup-status').textContent = 'Could not read that firm-up file.'; });
    });

    applyPreset(PRESETS[0].id);
    CORE.applySharedStudioHash(doc, win, {
      learnerInput: $('am-learner'),
      presetSelect: presetSel,
      problemsInput: $('am-problems'),
      problemJoin: '\n',
      langSelect: langSel,
      quickCheckbox: $('am-quick-check'),
      statusEl: $('am-setup-status'),
      setupHost: $('am-setup'),
      doneHost: $('am-done'),
      validateProblems: function (txt) {
        var list = parseAreaModelLines(txt);
        return { ok: list.length > 0, count: list.length };
      },
      onApplied: function (parsed) {
        if (parsed && parsed.problemsApplied) activeTitle = 'Carried Area-Model Problems';
        updateProblemsHint();
      }
    });
    firmUpCtrl = CORE.wireFirmUpControls({
      doc: doc,
      win: win,
      storageKey: LOCAL_KEY,
      kind: FIRMUP_KIND,
      bucket: 'items',
      rememberCheckbox: $('am-remember-firmup'),
      moveDaysSelect: $('am-move-days'),
      bannerEl: $('am-firmup-banner'),
      clearBtnId: 'am-clear-firmup',
      learnerInput: $('am-learner'),
      statusEl: $('am-setup-status'),
      normalizeStore: normalizeFirmUpStore,
      mergeStores: mergeFirmUpStores,
      activeEntries: activeFirmUpEntries,
      onStoreChange: function (st) {
        firmUpStore = st;
        renderFirmUpBanner();
      }
    });
    CORE.applyOfflineOnlyStudioGuards(doc);

    function stopWaitTimer() {
      if (waitTimer) { clearInterval(waitTimer); waitTimer = null; }
      $('am-wait-wrap').hidden = true;
      $('am-wait-bar').value = 0;
    }
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopWaitTimer);

    function startWaitTimer() {
      stopWaitTimer();
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, 5000) : 5000;
      if (waitMs <= 0) { $('am-wait-wrap').hidden = true; return; }
      var start = Date.now();
      $('am-wait-wrap').hidden = false;
      $('am-wait-bar').max = waitMs;
      $('am-wait-bar').value = 0;
      waitTimer = setInterval(function () {
        var elapsed = Math.min(waitMs, Date.now() - start);
        $('am-wait-bar').value = elapsed;
        if (elapsed >= waitMs) { clearInterval(waitTimer); waitTimer = null; }
      }, 100);
    }

    function resetGroupMarks() {
      pendingGroupMarks = {};
      if (!session) return;
      session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
    }

    function renderGroupChips(visible) {
      var grid = $('am-group-marks');
      grid.replaceChildren();
      if (!visible || !session || session.learners().length <= 1) {
        grid.hidden = true;
        return;
      }
      grid.hidden = false;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'am-student-chip';
        mathDI.groupButton(btn, code, pendingGroupMarks, session);
        grid.appendChild(btn);
      });
    }

    function renderBilingualBar(ph) {
      var bar = $('am-bilingual-bar');
      var code = langSel.value;
      if (!code || !win.AlloPacketStationBilingual) { bar.hidden = true; return; }
      var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
        ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
      if (!pack) { bar.hidden = true; return; }
      bar.hidden = false;
      bar.setAttribute('dir', (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr');
      var s = pack.strings || {};
      var line = ph === 'decompose'
        ? (s.intro || s.directions_heading || pack.startLine || 'Break each number into place-value parts.')
        : (ph === 'box' ? (s.show_worked_example || s.show_how || s.intro || 'Multiply each box together.')
          : (ph === 'fix' ? (s.try_again || s.missed || s.intro || 'Try again together.')
            : (s.intro_check || s.check || s.intro || 'Add all partial products and show your total.')));
      bar.textContent = (pack.nativeName ? pack.nativeName + ': ' : '') + line;
      if ($('am-bilingual-gloss')) CORE.renderStudioBilingualGlossary(doc, $('am-bilingual-gloss'), 'am', code, win.AlloPacketStationBilingual);
    }

    function toggleBoxCell(idx) {
      if (!session || session.done()) return;
      var k = String(idx);
      revealedCells[k] = !revealedCells[k];
      if (session.phase() === 'check' && !session.revealed() && revealedCells[k] && typeof session.noteHint === 'function') {
        session.noteHint();
      }
      renderLive();
    }

    if ($('am-visual')) {
      $('am-visual').addEventListener('click', function (ev) {
        var cellEl = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-am-cell]') : null;
        if (!cellEl) return;
        toggleBoxCell(cellEl.getAttribute('data-am-cell'));
      });
      $('am-visual').addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        var cellEl = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-am-cell]') : null;
        if (!cellEl) return;
        ev.preventDefault();
        toggleBoxCell(cellEl.getAttribute('data-am-cell'));
      });
    }

    var SHELL = (win && win.AlloPacketTeachStudioShell) || (typeof AlloPacketTeachStudioShell !== 'undefined' ? AlloPacketTeachStudioShell : null);
    var shellRecovery = null;
    var visualShield = null;
    function renderLive() {
      if (!session) return;
      if (session.done()) { finishSession(); return; }
      var item = session.current();
      var prob = item.entry;
      var ph = session.phase();
      var rev = session.revealed();
      if (shellRecovery) shellRecovery.save({ prefix: 'am', title: activeTitle, preset: $('am-preset') ? $('am-preset').value : '', itemsText: $('am-problems') ? $('am-problems').value : '', index: typeof session.index === 'function' ? session.index() : 0, total: typeof session.total === 'function' ? session.total() : (typeof session.queue === 'function' ? session.queue().length : 0), phase: ph });
      if (visualShield) visualShield.sync({ inCheckPhase: ph === 'check', revealed: rev, hintShown: typeof session.hintShown === 'function' ? session.hintShown() : false });
      var independent = ph === 'check' && !rev && !session.hintShown();
      var showP = session.partialsShown();
      var isMulti = session.learners().length > 1;
      var isDiv = prob.kind === 'div';

      $('am-progress').textContent = (session.turnIndex() + 1) + ' of ' + session.totalTurns();
      $('am-tag').textContent = independent && !item.isRecheck && !item.isFirmUp && !item.isTransfer ? 'Your turn' : item.isRecheck ? 'Delayed return' : (item.isTransfer ? 'Near transfer' : (item.isFirmUp ? '1-min firm-up' : prob.tag));
      var activeLang = langSel ? String(langSel.value || 'en') : 'en';
      if (CORE && typeof CORE.mountStudioMath === 'function') {
        CORE.mountStudioMath(doc, $('am-expr-text'), prob.expr, { lang: activeLang, stationBilingual: win.AlloPacketStationBilingual });
      } else {
        $('am-expr-text').textContent = prob.expr;
      }

      var ansBox = $('am-ans-box');
      if (rev && CORE && typeof CORE.mountStudioMath === 'function') {
        CORE.mountStudioMath(doc, ansBox, String(prob.ansDisp != null ? prob.ansDisp : prob.answer), { lang: activeLang, stationBilingual: win.AlloPacketStationBilingual });
      } else {
        ansBox.textContent = rev ? String(prob.ansDisp != null ? prob.ansDisp : prob.answer) : '?';
      }
      ansBox.classList.toggle('am-ans-revealed', rev);

      $('am-dist-box').hidden = independent;
      $('am-dist-box').textContent = independent ? '' : (isDiv ? 'Split dividend:  ' : 'Decomposed factors:  ') + prob.distributive;
      $('am-cue-box').hidden = independent;
      $('am-cue-box').textContent = independent ? '' : rev ? prob.partialsBreakdown : prob.cue;

      var visWrap = $('am-visual');
      var wasDisclosureOpen = !!(visWrap && visWrap.querySelector('details.math-model-table-disclosure[open]'));
      visWrap.replaceChildren();
      if (ph === 'box' || (ph === 'check' && !independent) || ph === 'fix') {
        visWrap.hidden = false;
        visWrap.appendChild(buildAreaModelSvg(doc, prob, showP ? 'partials' : 'outline', { revealAnswer: rev }));
        var amDisc = buildAreaModelTableDisclosure(doc, prob, showP, rev);
        if (amDisc) {
          if (wasDisclosureOpen) amDisc.open = true;
          visWrap.appendChild(amDisc);
        }
      } else {
        visWrap.hidden = true;
      }

      renderBilingualBar(ph);
      $('am-correction').hidden = ph !== 'fix';
      if ($('am-undo')) $('am-undo').hidden = !session.canUndo();

      var pBtn = $('am-toggle-partials');
      pBtn.hidden = !(ph === 'box' || ph === 'check');
      var partWord = isDiv ? 'partial quotients' : 'partial products';
      if (ph === 'check' && !rev && !session.hintShown()) {
        pBtn.textContent = 'Show empty area boxes (V)';
      } else {
        pBtn.textContent = showP ? ('Hide ' + partWord + ' (V)') : ('Show ' + partWord + ' (V)');
      }
      var hideBtn = $('am-hide-visual');
      if (hideBtn) {
        hideBtn.hidden = !(ph === 'check' && !rev && session.hintShown());
      }

      if (ph === 'decompose') {
        stopWaitTimer(); renderGroupChips(false);
        $('am-step-label').textContent = 'Step 1 · Decompose Factors by Place Value (I do)';
        $('am-prompt').textContent = 'Ask students how each factor breaks into tens/hundreds and ones, and how many boxes the area model will need.';
        $('am-next-phase').hidden = false; $('am-next-phase').textContent = 'Show SVG area-model box (Space)';
        $('am-reveal').hidden = true; $('am-got-it').hidden = true; $('am-not-yet').hidden = true;
        $('am-save-group-turn').hidden = true;
      } else if (ph === 'box') {
        stopWaitTimer(); renderGroupChips(false);
        $('am-step-label').textContent = 'Step 2 · SVG Area-Model Box & Partial Products (We do)';
        $('am-prompt').textContent = showP
          ? 'Check every box’s partial product together before summing.'
          : 'Compute each box’s product aloud, then press "Show partial products (V)".';
        $('am-next-phase').hidden = false; $('am-next-phase').textContent = 'Add partials on boards (Space)';
        $('am-reveal').hidden = true; $('am-got-it').hidden = true; $('am-not-yet').hidden = true;
        $('am-save-group-turn').hidden = true;
      } else if (ph === 'check') {
        $('am-step-label').textContent = item.isRecheck ? 'Delayed return · Sum Partials & Explain (You do)' : 'Step 3 · Add Partial Products & Explain (You do)';
        $('am-prompt').textContent = rev ? 'Total product revealed. Mark Got it or Not yet.' : 'Students add all partial products on boards and check trailing zeros.';
        $('am-next-phase').hidden = true;
        $('am-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('am-got-it').hidden = false; $('am-got-it').textContent = 'All Got it (G)';
          $('am-not-yet').hidden = true;
          $('am-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('am-got-it').hidden = false; $('am-got-it').textContent = 'Got it (G)';
          $('am-not-yet').hidden = false;
          $('am-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('am-step-label').textContent = 'Correction · Fix a partial-product error right away';
        $('am-prompt').textContent = 'Point to every box in the area model and verify each partial product before adding.';
        $('am-fix-partials').textContent = prob.partialsBreakdown;
        if (CORE && typeof CORE.mountStudioMath === 'function') {
          CORE.mountStudioMath(doc, $('am-fix-equation'), prob.equation, { lang: activeLang, stationBilingual: win.AlloPacketStationBilingual });
        } else {
          $('am-fix-equation').textContent = prob.equation;
        }
        $('am-next-phase').hidden = true; $('am-reveal').hidden = true;
        $('am-got-it').hidden = true; $('am-not-yet').hidden = true;
        $('am-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'am', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
      if (shellRecovery) shellRecovery.clear();
      doc.body.classList.remove('am-board-mode');
      if ($('am-board-toggle')) $('am-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      if (mathDI) mathDI.renderEvidence(doc, 'am', lastSummary);
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('am-live').hidden = true;
      $('am-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('am-done'), { block: 'start' });
      var total = lastSummary.outcomes.length;
      $('am-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' area-model problem' : ' area-model problems') + ' (' + activeTitle + '). Save the CSV for Add up results, print the grid worksheet, or launch Google Form Builder.';
      announce('Area-model lesson complete. Taught ' + total + (total === 1 ? ' problem.' : ' problems.'));
      var stats = $('am-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Corrected on return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'am-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('am-still-box').hidden = false;
        $('am-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.entry.expr; }).join(' · ');
      } else {
        $('am-still-box').hidden = true;
      }
      if ($('am-done-lesson-block')) {
        $('am-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('am-done-secondary')) {
        $('am-done-secondary').setAttribute('href', buildSecondaryMathHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('am-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('am-group-breakdown'), lastSummary, {
          studioPage: 'packets-area-model-teach.html',
          forwardProblems: true,
          labelOf: function (e) { return e ? (e.expr || e.raw || '') : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Area-Model Exit Ticket', buildAreaModelFormLines(entries)); }
        });
      }
      $('am-done-status').textContent = '';
    }

    $('am-start').addEventListener('click', function () {
      var list = parseAreaModelLines($('am-problems').value);
      var useFirmUp = $('am-include-firmup') && $('am-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!list.length && !useFirmUp.length) {
        $('am-setup-status').textContent = 'Enter at least one problem (e.g., 4 x 23, 4 x 30, 168 ÷ 4, 2.4 x 1.5, or (x + 3)(x + 4)) first.';
        return;
      }
      var sel = allPresets().find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Area Model & Partial Products';
      resetRevealedCells();
      session = createAreaModelSession(list, {
        firmUpEntries: useFirmUp,
        firmUpStore: firmUpStore,
        day: todayIso(),
        startAtCheck: !!($('am-quick-check') && $('am-quick-check').checked),
        includeTransfer: !!($('am-include-transfer') && $('am-include-transfer').checked),
        learners: parseLearnerCodes($('am-learner').value)
      });
      resetGroupMarks();
      $('am-setup-status').textContent = '';
      $('am-setup').hidden = true;
      $('am-done').hidden = true;
      $('am-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('am-live'), { block: 'start' });
      announce('Started live area-model lesson: ' + activeTitle + '.');
    });

    function downloadVisualPractice(list, statusEl) {
      var vp = (win && win.AlloPacketMathVisualPractice) || (root && root.AlloPacketMathVisualPractice) || null;
      if (!vp || typeof vp.downloadPracticeHtml !== 'function') {
        if (statusEl) statusEl.textContent = 'Visual practice builder is not loaded.';
        return;
      }
      var entries = list && list.length ? list : parseAreaModelLines($('am-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var vpItems = entries.map(function (p, i) {
        var diagHints = [];
        if (p.kind === 'int' && p.rows.length === 2 && p.cols.length === 2) {
          diagHints.push({ match: String(p.rows[0] * p.cols[0] + p.rows[1] * p.cols[1]), code: 'diag_missed_box', feedback: 'Check all 4 boxes — multiply the cross terms too!' });
        }
        if (p.kind === 'int' && p.partials.length >= 1 && p.partials[0] >= 20 && p.partials[0] % 10 === 0) {
          diagHints.push({ match: String(p.answer - p.partials[0] + Math.round(p.partials[0] / 10)), code: 'diag_tens_zero', feedback: 'Watch the trailing zero when multiplying by tens or hundreds!' });
        }
        if (p.kind === 'binomial') {
          var noMid = formatQuadratic(p.A, 0, p.C, p.varName || 'x');
          diagHints.push({ match: noMid, code: 'diag_like_terms', feedback: 'Include the two diagonal x-term boxes and combine like terms.' });
        }
        var ansText = String(p.ansDisp != null ? p.ansDisp : p.answer);
        var accepted = [ansText];
        if (p.answerAscii && accepted.indexOf(p.answerAscii) < 0) accepted.push(p.answerAscii);
        if (p.kind === 'binomial') {
          accepted.push(ansText.replace(/\s+/g, ''));
          if (p.answerAscii) accepted.push(p.answerAscii.replace(/\s+/g, ''));
        }
        return {
          id: 'am-vp-' + String(i + 1).padStart(2, '0'),
          prompt: p.expr + ' = ?',
          word: p.expr,
          target: ansText,
          acceptedAnswers: accepted,
          answerKind: p.kind === 'binomial' ? 'binomial' : 'number',
          svgPrompt: vp.svgToStaticMarkup(buildAreaModelSvg(doc, p, 'outline', { revealAnswer: false })),
          svgHint: vp.svgToStaticMarkup(buildAreaModelSvg(doc, p, 'partials', { revealAnswer: false })),
          hintText: p.cue,
          solutionText: p.equation + ' (' + p.partialsBreakdown + ')',
          tag: p.tag,
          diagHints: diagHints
        };
      });
      var res = vp.downloadPracticeHtml(doc, win, {
        prefix: 'am',
        studioTitle: 'Area Model & Partial Products',
        title: activeTitle + ' — Visual Practice',
        learners: parseLearnerCodes($('am-learner').value),
        homeLang: langSel ? String(langSel.value || '') : '',
        stationBilingual: win.AlloPacketStationBilingual,
        items: vpItems
      });
      if (statusEl) statusEl.textContent = res.ok ? ('Downloaded ' + res.fileName + ' (offline interactive SVG practice).') : 'Download unavailable in this browser.';
    }
    if ($('am-visual-practice')) $('am-visual-practice').addEventListener('click', function () { downloadVisualPractice(null, $('am-setup-status')); });
    if ($('am-done-visual-practice')) $('am-done-visual-practice').addEventListener('click', function () { downloadVisualPractice(lastSummary && lastSummary.taughtEntries, $('am-done-status')); });

    function downloadExitCheck(list, statusEl) {
      var entries = list && list.length ? list : parseAreaModelLines($('am-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      if (!CORE || typeof CORE.downloadStudioQuickCheck !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline Exit Check builder is unavailable on this page.';
        return;
      }
      return CORE.downloadStudioQuickCheck({
        doc: doc,
        win: win,
        prefix: 'am',
        studioTitle: 'Area Model & Partial Products',
        title: activeTitle + ' — Exit Check',
        learners: parseLearnerCodes($('am-learner') ? $('am-learner').value : ''),
        homeLang: langSel ? String(langSel.value || '') : '',
        stationBilingual: win.AlloPacketStationBilingual,
        items: entries.map(function (p, i) {
          var ansText = String(p.ansDisp != null ? p.ansDisp : p.answer);
          var accepted = [ansText];
          if (p.answerAscii && accepted.indexOf(p.answerAscii) < 0) accepted.push(p.answerAscii);
          if (p.kind === 'binomial') {
            accepted.push(ansText.replace(/\s+/g, ''));
            if (p.answerAscii) accepted.push(p.answerAscii.replace(/\s+/g, ''));
          }
          return {
            id: 'am-chk-' + String(i + 1).padStart(2, '0'),
            prompt: p.expr + ' = ?',
            word: p.expr,
            target: ansText,
            acceptedAnswers: accepted,
            answerKind: p.kind === 'binomial' ? 'binomial' : 'number',
            svgEl: buildAreaModelSvg(doc, p, 'outline', { revealAnswer: false }),
            tag: p.tag
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('am-exit-check')) $('am-exit-check').addEventListener('click', function () { downloadExitCheck(null, $('am-setup-status')); });
    if ($('am-done-exit-check')) $('am-done-exit-check').addEventListener('click', function () {
      var ordered = [];
      var seen = Object.create(null);
      var addProb = function (p) {
        if (!p) return;
        var k = p.id || p.expr;
        if (seen[k]) return;
        seen[k] = true;
        ordered.push(p);
      };
      if (lastSummary && Array.isArray(lastSummary.needFirmUp)) lastSummary.needFirmUp.forEach(function (o) { addProb(o && o.entry); });
      if (lastSummary && Array.isArray(lastSummary.taughtEntries)) lastSummary.taughtEntries.forEach(addProb);
      downloadExitCheck(ordered.length ? ordered : null, $('am-done-status'));
    });

    function downloadSheet(list, statusEl) {
      var entries = list && list.length ? list : parseAreaModelLines($('am-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var html = buildAreaModelWorksheetHtml(entries, { title: activeTitle, learners: $('am-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-area-model-worksheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (printable area-model grid worksheet & key).';
      announce('Downloaded printable area-model worksheet ' + name + '.');
    }
    $('am-print-sheet').addEventListener('click', function () { downloadSheet(null, $('am-setup-status')); });
    $('am-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('am-done-status')); });
    function downloadDocx(list, statusEl) {
      var entries = list && list.length ? list : parseAreaModelLines($('am-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var first = entries[0];
      CORE.downloadStudioVisualDocx({
        doc: doc,
        win: win,
        studioKey: 'am',
        studioLabel: 'Area Model & Partial Products',
        title: activeTitle + ' — Area Model Worksheet',
        learners: parseLearnerCodes($('am-learner') ? $('am-learner').value : ''),
        homeLang: langSel ? String(langSel.value || '') : '',
        stationBilingual: win.AlloPacketStationBilingual,
        workspaceType: 'area_model',
        directions: 'Decompose factors, fill each box in the area model, and add all partial products.',
        strategyCue: first.cue,
        workedExamples: [{
          label: 'Worked Area Model',
          prompt: first.equation,
          steps: [first.partialsBreakdown],
          svgEl: buildAreaModelSvg(doc, first, 'partials', { revealAnswer: true })
        }],
        items: entries.map(function (p) {
          return {
            prompt: p.expr + ' = ?',
            expression: p.expr,
            answer: String(p.ansDisp != null ? p.ansDisp : p.answer),
            note: p.partialsBreakdown,
            svgEl: buildAreaModelSvg(doc, p, 'outline', { revealAnswer: false })
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('am-docx')) $('am-docx').addEventListener('click', function () { downloadDocx(null, $('am-setup-status')); });
    if ($('am-done-docx')) $('am-done-docx').addEventListener('click', function () { downloadDocx(lastSummary && lastSummary.taughtEntries, $('am-done-status')); });
    if ($('am-done-family-note')) {
      $('am-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseAreaModelLines($('am-problems').value);
        var name = 'Packets-area-model-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Multiplication Area Models',
          studioKey: 'am',
          items: entries.map(function (p) { return { primary: p.equation, secondary: p.partialSumStr }; }),
          homeTip: 'Ask your child to sketch one quick area-model rectangle on scrap paper and explain how they broke the numbers into tens and ones!',
          homeLang: langSel ? String(langSel.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('am-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }

    function openDriveForm(list, statusEl) {
      var entries = list && list.length ? list : parseAreaModelLines($('am-problems').value);
      var lines = buildAreaModelFormLines(entries);
      var href = buildDriveFormHandoffHref(activeTitle + ' Quick Check', lines);
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('am-open-form-drive')) $('am-open-form-drive').addEventListener('click', function () { openDriveForm(null, $('am-setup-status')); });
    if ($('am-done-open-form')) $('am-done-open-form').addEventListener('click', function () { openDriveForm(lastSummary && lastSummary.taughtEntries, $('am-done-status')); });
    function openOfflineQuiz(list, statusEl, suffix) {
      var entries = list && list.length ? list : parseAreaModelLines($('am-problems').value);
      var lines = buildAreaModelFormLines(entries);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), lines);
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('am-open-offline-quiz')) $('am-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('am-setup-status'), ' Exit Ticket'); });
    if ($('am-done-offline-quiz')) $('am-done-offline-quiz').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('am-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
    });

    $('am-copy-form-lines').addEventListener('click', function () {
      var list = parseAreaModelLines($('am-problems').value);
      copyOrDownloadFormLines(doc, win, buildAreaModelFormLines(list), list.length, $('am-setup-status'));
    });
    $('am-done-copy-form').addEventListener('click', function () {
      var list = lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length
        ? lastSummary.taughtEntries : parseAreaModelLines($('am-problems').value);
      copyOrDownloadFormLines(doc, win, buildAreaModelFormLines(list), list.length, $('am-done-status'));
    });

    $('am-toggle-partials').addEventListener('click', function () {
      if (!session) return;
      var shown = session.togglePartials();
      renderLive();
      announce(shown ? 'Showing partial products inside area boxes.' : 'Hiding partial products.');
    });
    if ($('am-hide-visual')) {
      $('am-hide-visual').addEventListener('click', function () {
        if (!session) return;
        resetRevealedCells();
        session.hideScaffold();
        renderLive();
      });
    }
    $('am-next-phase').addEventListener('click', function () {
      if (!session) return;
      resetRevealedCells();
      var nextPh = session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Moved to ' + (nextPh === 'box' ? 'Step 2: SVG area-model box and partial products.' : (nextPh === 'check' ? 'Step 3: Add partial products and explain.' : 'next step.')));
    });
    $('am-reveal').addEventListener('click', function () {
      if (!session) return;
      session.reveal();
      var cur = session.current();
      renderLive();
      announce(cur && cur.entry ? ('Revealed product: ' + cur.entry.equation + '.') : 'Revealed product.');
    });
    $('am-got-it').addEventListener('click', function () {
      if (!session) return;
      resetRevealedCells();
      session.mark(true);
      resetGroupMarks();
      renderLive();
      announce('Marked Got it.');
    });
    $('am-not-yet').addEventListener('click', function () {
      if (!session) return;
      resetRevealedCells();
      session.mark(false);
      resetGroupMarks();
      renderLive();
      announce('Marked Not yet. Review partial products.');
    });
    $('am-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      resetRevealedCells();
      session.markGroup(pendingGroupMarks);
      resetGroupMarks();
      renderLive();
      announce('Recorded small-group marks.');
    });
    $('am-fix-continue').addEventListener('click', function () {
      if (!session) return;
      resetRevealedCells();
      session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Continuing to next problem.');
    });
    if ($('am-undo')) {
      $('am-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('am-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('am-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('am-board-mode');
      $('am-live').hidden = true; $('am-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('am-setup'), { block: 'start' });
      announce('Returned to area-model setup.');
    });
    $('am-teach-again').addEventListener('click', function () {
      $('am-done').hidden = true; $('am-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('am-setup'), { block: 'start' });
      announce('Ready to choose another area-model deck.');
    });
    if ($('am-reteach-missed')) {
      $('am-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createAreaModelSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('am-learner').value)
        });
        resetGroupMarks();
        $('am-done').hidden = true;
        $('am-setup').hidden = true;
        $('am-live').hidden = false;
        renderLive();
        scrollIntoViewRespectingMotion(win, $('am-live'), { block: 'start' });
        announce('Started re-teach session for ' + missedEntries.length + ' missed problem(s).');
      });
    }
    CORE.mountShortcutToggle(doc, $('am-board-toggle') && $('am-board-toggle').parentNode, { toggleId: 'am-board-toggle' });
    $('am-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('am-board-mode');
      $('am-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('am-text-size')) {
      $('am-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('am-text-lg');
        $('am-text-size').setAttribute('aria-pressed', String(on));
        $('am-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    CORE.wireStudioShortcuts(doc, {
      prefix: 'am',
      checkPhase: 'check',
      advancePhases: ['decompose', 'box', 'fix'],
      getSession: function () { return session; },
      getPendingMarks: function () { return pendingGroupMarks; },
      renderLive: renderLive,
      onAfterUndo: function () { resetGroupMarks(); renderLive(); announce('Undid last mark.'); },
      onAdvance: function () { resetRevealedCells(); session.advancePhase(); resetGroupMarks(); renderLive(); },
      onMarked: function () { resetRevealedCells(); resetGroupMarks(); renderLive(); },
      onKey: function (k, ph, ev) {
        if (k === 'v' && ph === 'check' && session && !session.revealed() && visualShield && visualShield.isHidden()) { ev.preventDefault(); visualShield.toggle(); return true; }
        if (k === 'v' && (ph === 'box' || ph === 'check')) { ev.preventDefault(); session.togglePartials(); renderLive(); return true; }
        return false;
      }
    });

    function currentCsv() { return buildAreaModelResultCsv(lastSummary, { title: activeTitle }); }
    $('am-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-area-model-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('am-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved area-model results CSV ' + name + '.');
    });
    $('am-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-area-model-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('am-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-area-model-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('am-save-firmup').addEventListener('click', function () {
      var name = 'Packets-areamodel-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('am-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problems).';
    });
    if (SHELL) {
      shellRecovery = SHELL.createSessionRecovery('alloflow-teach-recovery/am', {
        doc: doc,
        hostEl: $('am-setup'),
        restore: function (snap) {
          if (snap.preset && $('am-preset')) $('am-preset').value = snap.preset;
          if (snap.itemsText && $('am-problems')) $('am-problems').value = snap.itemsText;
          if ($('am-start')) $('am-start').click();
        }
      });
      shellRecovery.mountPrompt($('am-setup'), doc);
      SHELL.wireCopyRecapButton(doc, 'am-copy-summary', function () { return lastSummary ? SHELL.buildDefaultRecapText(lastSummary, { title: activeTitle + ' — Recap', date: todayIso() }) : ''; }, 'am-done-status');
      visualShield = SHELL.wireAntiSpoilerVisualShield(doc, { prefix: 'am', visualElId: 'am-visual', isCheckPhase: function () { return !!(session && session.phase() === 'check'); }, isRevealed: function () { return !!(session && session.revealed()); }, onToggle: function () { if (session && !(typeof session.isDone === 'function' ? session.isDone() : session.done())) renderLive(); } });
    }
  }

  function buildLessonBlockHandoffHref(learners) { return CORE.buildLessonBlockHandoffHref('area_model_20', learners); }

  function buildAreaModelTableDisclosure(doc, prob, showPartials, revealAnswer) {
    var d = doc || (typeof document === 'object' ? document : null);
    if (!d || typeof d.createElement !== 'function' || !prob) return null;
    var spec = {
      kind: 'area-model',
      caption: 'Area model table for ' + prob.expr,
      summary: 'Area model for ' + prob.expr + ' decomposed into rows (' + prob.rows.join(' + ') + ') and columns (' + prob.cols.join(' + ') + ')' +
        (revealAnswer ? (', total product ' + prob.answer + '.') : '.'),
      rows: prob.rows,
      cols: prob.cols,
      showPartials: !!showPartials
    };
    var renderer = (typeof window === 'object' && window && window.AlloPacketMathRender)
      || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
    if (renderer && typeof renderer.createVisualModelDisclosure === 'function') {
      return renderer.createVisualModelDisclosure(d, spec);
    }
    var details = d.createElement('details');
    details.className = 'math-model-table-disclosure';
    details.setAttribute('data-model-kind', 'area-model');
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
    ['Row \\ Column'].concat(prob.cols.map(String)).forEach(function (h) {
      var th = d.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = h;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);
    var tbody = d.createElement('tbody');
    prob.rows.forEach(function (rv) {
      var tr = d.createElement('tr');
      var rth = d.createElement('th');
      rth.setAttribute('scope', 'row');
      rth.textContent = String(rv);
      tr.appendChild(rth);
      prob.cols.forEach(function (cv) {
        var td = d.createElement('td');
        td.textContent = showPartials ? String(rv * cv) : (rv + ' \u00d7 ' + cv);
        tr.appendChild(td);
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
    decomposeNumber: decomposeNumber,
    analyzeAreaModel: analyzeAreaModel,
    analyzeDecimalAreaModel: analyzeDecimalAreaModel,
    analyzeDivisionAreaModel: analyzeDivisionAreaModel,
    analyzeBinomialAreaModel: analyzeBinomialAreaModel,
    parseAreaModelLines: parseAreaModelLines,
    buildAreaModelTransfer: buildAreaModelTransfer,
    buildAreaModelSvg: buildAreaModelSvg,
    buildAreaModelTableDisclosure: buildAreaModelTableDisclosure,
    buildAreaModelFormLines: buildAreaModelFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    buildSecondaryMathHandoffHref: buildSecondaryMathHandoffHref,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createAreaModelSession: createAreaModelSession,
    buildAreaModelResultCsv: buildAreaModelResultCsv,
    buildAreaModelWorksheetHtml: buildAreaModelWorksheetHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketAreaModelTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
