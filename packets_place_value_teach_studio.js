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

  var EXTENDED_PRESETS = [
    {
      id: 'thousands_regroup',
      label: 'Grades 3–4: Four-Digit Place Value & Thousands',
      title: 'Four-Digit Place Value & Thousands',
      lines: [
        '1248 + 1375',
        '2460 + 1785',
        '2004 - 537',
        '3142 - 1268',
        '4050 - 1375'
      ]
    },
    {
      id: 'decimals_regroup',
      label: 'Grade 5: Decimal Place Value (1, 0.1, 0.01)',
      title: 'Decimal Place Value (Ones, Tenths, Hundredths)',
      lines: [
        '2.47 + 1.38',
        '3.65 + 1.58',
        '4.23 - 1.56',
        '3.04 - 1.27',
        '5.12 - 2.48'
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

  function splitDigits(n) {
    var v = Math.max(0, Math.min(9999, Math.round(Number(n) || 0)));
    var th = Math.floor(v / 1000);
    var h = Math.floor((v % 1000) / 100);
    var t = Math.floor((v % 100) / 10);
    var o = v % 10;
    return { th: th, h: h, t: t, o: o };
  }

  function formatDecVal(intHundredths) {
    var v = Math.max(0, Math.round(Number(intHundredths) || 0));
    var whole = Math.floor(v / 100);
    var frac = String(v % 100).padStart(2, '0');
    return whole + '.' + frac;
  }

  function expandedForm(n, isDecimal) {
    if (isDecimal) {
      var ci = Math.max(0, Math.min(999, Math.round(Number(n) * 100)));
      var dd = splitDigits(ci);
      var dp = [String(dd.h)];
      dp.push('0.' + dd.t);
      dp.push('0.0' + dd.o);
      return dp.join(' + ');
    }
    var d = splitDigits(n);
    var parts = [];
    if (d.th) parts.push(String(d.th * 1000));
    if (d.h || d.th) parts.push(String(d.h * 100));
    if (d.t || d.h || d.th) parts.push(String(d.t * 10));
    parts.push(String(d.o));
    return parts.join(' + ');
  }

  function plural(n, singular, pluralWord) {
    return n + ' ' + (n === 1 ? singular : pluralWord);
  }

  function analyzePlaceValueProblem(aIn, opIn, bIn) {
    var rawA = Number(aIn);
    var rawB = Number(bIn);
    var op = (opIn === '-' || opIn === '−' || opIn === 'sub') ? 'sub' : 'add';
    if (!Number.isFinite(rawA) || !Number.isFinite(rawB) || rawA <= 0 || rawB <= 0) return null;

    var isDecimal = String(aIn).indexOf('.') >= 0 || String(bIn).indexOf('.') >= 0 || !Number.isInteger(rawA) || !Number.isInteger(rawB);
    var a, b, answer, aInt, bInt, ansInt, aDisp, bDisp, ansDisp;
    if (isDecimal) {
      aInt = Math.round(rawA * 100);
      bInt = Math.round(rawB * 100);
      if (aInt < 1 || bInt < 1 || aInt > 999 || bInt > 999) return null;
      if (op === 'add' && aInt + bInt > 999) return null;
      if (op === 'sub' && aInt < bInt) return null;
      ansInt = op === 'add' ? (aInt + bInt) : (aInt - bInt);
      a = aInt / 100;
      b = bInt / 100;
      answer = Number((ansInt / 100).toFixed(2));
      aDisp = formatDecVal(aInt);
      bDisp = formatDecVal(bInt);
      ansDisp = formatDecVal(ansInt);
    } else {
      a = Math.round(rawA);
      b = Math.round(rawB);
      if (a < 1 || b < 1 || a > 9999 || b > 9999) return null;
      if (op === 'add' && a < 1000 && b < 1000 && a + b > 999) return null;
      if (op === 'add' && a + b > 9999) return null;
      if (op === 'sub' && a < b) return null;
      aInt = a;
      bInt = b;
      ansInt = op === 'add' ? (a + b) : (a - b);
      answer = ansInt;
      aDisp = String(a);
      bDisp = String(b);
      ansDisp = String(answer);
    }

    var opSym = op === 'add' ? '+' : '−';
    var ad = splitDigits(aInt);
    var bd = splitDigits(bInt);
    var rd = splitDigits(ansInt);
    var hasThousands = !isDecimal && (aInt >= 1000 || bInt >= 1000 || ansInt >= 1000);
    var hasHundreds = isDecimal || hasThousands || aInt >= 100 || bInt >= 100 || ansInt >= 100;
    var id = (isDecimal ? aDisp : String(a)) + (op === 'add' ? '+' : '-') + (isDecimal ? bDisp : String(b));
    var expr = aDisp + ' ' + opSym + ' ' + bDisp;
    var equation = expr + ' = ' + ansDisp;

    var uO = isDecimal ? ['hundredth', 'hundredths'] : ['one', 'ones'];
    var uT = isDecimal ? ['tenth', 'tenths'] : ['ten', 'tens'];
    var uH = isDecimal ? ['one (flat)', 'ones (flats)'] : ['hundred', 'hundreds'];
    var uTh = ['thousand', 'thousands'];

    var regroupTag = 'No regrouping';
    var needsOnesRegroup = false;
    var needsTensRegroup = false;
    var needsHundredsRegroup = false;
    var acrossZero = false;
    var tradeStage1 = null;
    var acrossZeroSummary = '';
    var cue = '';
    var tradeStep = '';
    var proof = '';
    var work = hasThousands ? { th: ad.th, h: ad.h, t: ad.t, o: ad.o } : { h: ad.h, t: ad.t, o: ad.o };

    if (op === 'add') {
      var onesSum = ad.o + bd.o;
      var carryT = onesSum >= 10 ? 1 : 0;
      var tensSum = ad.t + bd.t + carryT;
      var carryH = tensSum >= 10 ? 1 : 0;
      var hundSum = ad.h + bd.h + carryH;
      var carryTh = (!isDecimal && hundSum >= 10) ? 1 : 0;
      needsOnesRegroup = carryT === 1;
      needsTensRegroup = carryH === 1;
      needsHundredsRegroup = carryTh === 1;

      if (isDecimal) {
        if (needsOnesRegroup && needsTensRegroup) regroupTag = 'Regroup hundredths & tenths';
        else if (needsOnesRegroup) regroupTag = 'Trade 10 hundredths → 1 tenth';
        else if (needsTensRegroup) regroupTag = 'Trade 10 tenths → 1 one';
        else regroupTag = 'Add decimals by place value (no trade)';
      } else if (needsHundredsRegroup) {
        regroupTag = 'Regroup into thousands';
      } else if (needsOnesRegroup && needsTensRegroup) regroupTag = 'Regroup ones & tens';
      else if (needsOnesRegroup) regroupTag = 'Trade 10 ones → 1 ten';
      else if (needsTensRegroup) regroupTag = 'Trade 10 tens → 1 hundred';
      else regroupTag = 'Add by place value (no trade)';

      cue = 'Start in the ' + uO[1] + ' place: ' + ad.o + ' + ' + bd.o + ' = ' + onesSum + '. ' +
        (needsOnesRegroup ? ('That is 10 or more, so we will trade 10 ' + uO[1] + ' for 1 ' + uT[0] + ' rod!') : ('Under 10 ' + uO[1] + ' — no ' + uO[1] + ' trade needed.'));

      var pieces = [];
      if (needsOnesRegroup) {
        pieces.push(ad.o + ' + ' + bd.o + ' = ' + onesSum + ' ' + uO[1] + ' → trade 10 ' + uO[1] + ' for 1 ' + uT[0] + ' rod (leaving ' + plural(rd.o, uO[0], uO[1]) + ').');
      } else {
        pieces.push((isDecimal ? 'Hundredths: ' : 'Ones: ') + ad.o + ' + ' + bd.o + ' = ' + plural(rd.o, uO[0], uO[1]) + '.');
      }
      if (needsTensRegroup) {
        pieces.push((isDecimal ? 'Tenths: ' : 'Tens: ') + ad.t + ' + ' + bd.t + (carryT ? ' + 1 traded' : '') + ' = ' + tensSum + ' ' + uT[1] + ' → trade 10 ' + uT[1] + ' for 1 ' + uH[0] + ' (leaving ' + plural(rd.t, uT[0], uT[1]) + ').');
      } else {
        pieces.push((isDecimal ? 'Tenths: ' : 'Tens: ') + ad.t + ' + ' + bd.t + (carryT ? ' + 1 traded' : '') + ' = ' + plural(rd.t, uT[0], uT[1]) + '.');
      }
      if (hasHundreds) {
        if (needsHundredsRegroup) {
          pieces.push('Hundreds: ' + ad.h + ' + ' + bd.h + (carryH ? ' + 1 traded' : '') + ' = ' + hundSum + ' hundreds → trade 10 hundreds for 1 thousand cube (leaving ' + plural(rd.h, 'hundred', 'hundreds') + ').');
        } else {
          pieces.push((isDecimal ? 'Ones (flats): ' : 'Hundreds: ') + ad.h + ' + ' + bd.h + (carryH ? ' + 1 traded' : '') + ' = ' + plural(rd.h, uH[0], uH[1]) + '.');
        }
      }
      if (hasThousands) {
        pieces.push('Thousands: ' + ad.th + ' + ' + bd.th + (carryTh ? ' + 1 traded' : '') + ' = ' + plural(rd.th, uTh[0], uTh[1]) + '.');
      }
      tradeStep = pieces.join(' ');
      proof = tradeStep + ' Total: ' + ansDisp + '.';
    } else {
      var wTh = ad.th, wH = ad.h, wT = ad.t, wO = ad.o;
      if (wO < bd.o) {
        if (wT > 0) {
          wT -= 1;
          wO += 10;
          needsOnesRegroup = true;
        } else if (wH > 0) {
          wH -= 1;
          wT += 10;
          tradeStage1 = { th: wTh, h: wH, t: wT, o: wO };
          needsTensRegroup = true;
          wT -= 1;
          wO += 10;
          needsOnesRegroup = true;
          acrossZero = true;
        } else if (wTh > 0) {
          wTh -= 1;
          wH += 10;
          needsHundredsRegroup = true;
          wH -= 1;
          wT += 10;
          tradeStage1 = { th: wTh, h: wH, t: wT, o: wO };
          needsTensRegroup = true;
          wT -= 1;
          wO += 10;
          needsOnesRegroup = true;
          acrossZero = true;
        }
      }
      if (wT < bd.t) {
        if (wH > 0) {
          wH -= 1;
          wT += 10;
          needsTensRegroup = true;
        } else if (wTh > 0) {
          wTh -= 1;
          wH += 10;
          if (!tradeStage1) tradeStage1 = { th: wTh, h: wH, t: wT, o: wO };
          needsHundredsRegroup = true;
          wH -= 1;
          wT += 10;
          needsTensRegroup = true;
          acrossZero = true;
        }
      }
      if (wH < bd.h && wTh > 0) {
        wTh -= 1;
        wH += 10;
        needsHundredsRegroup = true;
      }
      work = hasThousands ? { th: wTh, h: wH, t: wT, o: wO } : { h: wH, t: wT, o: wO };

      if (acrossZero && tradeStage1) {
        var fmtState = function (st) {
          var p = [];
          if (hasThousands) p.push(st.th + 'Th');
          p.push(st.h + (isDecimal ? 'O' : 'H'));
          p.push(st.t + (isDecimal ? 't' : 'T'));
          p.push(st.o + (isDecimal ? 'h' : 'O'));
          return p.join(' ');
        };
        acrossZeroSummary = fmtState(ad) + ' → ' + fmtState(tradeStage1) + ' → ' + fmtState(work);
      }

      if (acrossZero) regroupTag = 'Regroup across zero';
      else if (needsHundredsRegroup) regroupTag = 'Regroup thousands & hundreds';
      else if (needsOnesRegroup && needsTensRegroup) regroupTag = isDecimal ? 'Regroup tenths & ones' : 'Regroup tens & hundreds';
      else if (needsOnesRegroup) regroupTag = isDecimal ? 'Trade 1 tenth → 10 hundredths' : 'Trade 1 ten → 10 ones';
      else if (needsTensRegroup) regroupTag = isDecimal ? 'Trade 1 one → 10 tenths' : 'Trade 1 hundred → 10 tens';
      else regroupTag = isDecimal ? 'Subtract decimals (no trade)' : 'Subtract by place value (no trade)';

      cue = 'Look at the ' + uO[1] + ' place: can we take ' + bd.o + ' away from ' + ad.o + '? ' +
        (needsOnesRegroup
          ? (acrossZero
            ? ('No, and there are 0 ' + uT[1] + '! Make a 2-step trade: ' + acrossZeroSummary + '.')
            : ('No — trade 1 ' + uT[0] + ' rod for 10 ' + uO[1] + ' first!'))
          : (needsTensRegroup
            ? ('Yes for ' + uO[1] + ' (' + ad.o + ' − ' + bd.o + '), then check ' + uT[1] + ': we need to trade 1 ' + uH[0] + ' for 10 ' + uT[1] + '.')
            : 'Yes — enough blocks in every place, so no trade is needed.'));

      var sPieces = [];
      if (acrossZero) {
        sPieces.push('2-step across-zero trade (' + acrossZeroSummary + '): trade 1 ' + uH[0] + ' → 10 ' + uT[1] + ', then trade 1 ' + uT[0] + ' → 10 ' + uO[1] + '.');
      } else if (needsOnesRegroup || needsTensRegroup || needsHundredsRegroup) {
        var rParts = [];
        if (hasThousands) rParts.push(plural(wTh, uTh[0], uTh[1]));
        if (hasHundreds) rParts.push(plural(wH, uH[0], uH[1]));
        rParts.push(plural(wT, uT[0], uT[1]));
        rParts.push(plural(wO, uO[0], uO[1]));
        sPieces.push('Regroup ' + aDisp + ' as ' + rParts.join(', ') + '.');
      }
      sPieces.push((isDecimal ? 'Hundredths: ' : 'Ones: ') + wO + ' − ' + bd.o + ' = ' + rd.o + '.');
      sPieces.push((isDecimal ? 'Tenths: ' : 'Tens: ') + wT + ' − ' + bd.t + ' = ' + rd.t + '.');
      if (hasHundreds) sPieces.push((isDecimal ? 'Ones (flats): ' : 'Hundreds: ') + wH + ' − ' + bd.h + ' = ' + rd.h + '.');
      if (hasThousands) sPieces.push('Thousands: ' + wTh + ' − ' + bd.th + ' = ' + rd.th + '.');
      tradeStep = sPieces.join(' ');
      proof = tradeStep + ' Difference: ' + ansDisp + '.';
    }

    return {
      id: id,
      a: a,
      b: b,
      aDisp: aDisp,
      bDisp: bDisp,
      ansDisp: ansDisp,
      isDecimal: isDecimal,
      op: op,
      opSym: opSym,
      answer: answer,
      expr: expr,
      equation: equation,
      ad: ad,
      bd: bd,
      rd: rd,
      work: work,
      tradeStage1: tradeStage1,
      acrossZeroSummary: acrossZeroSummary,
      hasThousands: hasThousands,
      hasHundreds: hasHundreds,
      expandedA: expandedForm(a, isDecimal),
      expandedB: expandedForm(b, isDecimal),
      needsOnesRegroup: needsOnesRegroup,
      needsTensRegroup: needsTensRegroup,
      needsHundredsRegroup: needsHundredsRegroup,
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
      var m = lines[i].match(/^(\d{1,4}(?:\.\d{1,2})?)\s*([+\-−])\s*(\d{1,4}(?:\.\d{1,2})?)(?:\s*=.*)?$/);
      if (!m) continue;
      var prob = analyzePlaceValueProblem(m[1], m[2], m[3]);
      if (!prob || seen[prob.id]) continue;
      seen[prob.id] = true;
      out.push(prob);
    }
    return out;
  }

  function buildPlaceValueTransfer(list) {
    var arr = Array.isArray(list) ? list : [];
    if (!arr.length) return null;
    var used = Object.create(null);
    arr.forEach(function (p) { if (p && p.id) used[p.id] = true; });
    var base = arr[arr.length - 1];
    var shifts = [
      [1, 1], [-1, 1], [1, -1], [2, 1], [-2, 1], [10, 1], [-10, 1]
    ];
    for (var i = 0; i < shifts.length; i++) {
      var da = base.isDecimal ? (shifts[i][0] / 100) : shifts[i][0];
      var db = base.isDecimal ? (shifts[i][1] / 100) : shifts[i][1];
      var na = base.isDecimal ? Number((base.a + da).toFixed(2)) : (base.a + da);
      var nb = base.isDecimal ? Number((base.b + db).toFixed(2)) : (base.b + db);
      var cand = analyzePlaceValueProblem(base.isDecimal ? na.toFixed(2) : na, base.op === 'sub' ? '-' : '+', base.isDecimal ? nb.toFixed(2) : nb);
      if (!cand || used[cand.id]) continue;
      if (cand.needsOnesRegroup === base.needsOnesRegroup && cand.acrossZero === base.acrossZero && cand.hasThousands === base.hasThousands) {
        return cand;
      }
    }
    return null;
  }

  function svgEl(doc, tag, attrs, text) {
    var el = doc.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      el.setAttribute(k, String(attrs[k]));
    });
    if (text != null) el.textContent = String(text);
    return el;
  }

  function drawThousands(doc, parent, x0, y0, count, opts) {
    var o = opts || {};
    var cross = Math.max(0, Number(o.crossCount) || 0);
    var highlightLast = Math.max(0, Number(o.highlightLast) || 0);
    var perRow = 4;
    for (var i = 0; i < count; i++) {
      var col = i % perRow;
      var row = Math.floor(i / perRow);
      var x = x0 + col * 32;
      var y = y0 + row * 34;
      var isHi = highlightLast > 0 && i >= (count - highlightLast);
      var frontFill = isHi ? '#10b981' : '#7c3aed';
      var topFill = isHi ? '#6ee7b7' : '#a78bfa';
      var sideFill = isHi ? '#047857' : '#5b21b6';
      parent.appendChild(svgEl(doc, 'polygon', { points: x + ',' + (y + 6) + ' ' + (x + 6) + ',' + y + ' ' + (x + 26) + ',' + y + ' ' + (x + 20) + ',' + (y + 6), fill: topFill, stroke: '#4c1d95', 'stroke-width': 1 }));
      parent.appendChild(svgEl(doc, 'polygon', { points: (x + 20) + ',' + (y + 6) + ' ' + (x + 26) + ',' + y + ' ' + (x + 26) + ',' + (y + 20) + ' ' + (x + 20) + ',' + (y + 26), fill: sideFill, stroke: '#4c1d95', 'stroke-width': 1 }));
      parent.appendChild(svgEl(doc, 'rect', { x: x, y: y + 6, width: 20, height: 20, fill: frontFill, stroke: '#4c1d95', 'stroke-width': 1.1 }));
      if (cross > 0 && i >= (count - cross)) {
        parent.appendChild(svgEl(doc, 'line', { x1: x - 2, y1: y + 28, x2: x + 28, y2: y - 2, stroke: '#b91c1c', 'stroke-width': 2.5 }));
      }
    }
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
    var isStage1 = stage === 'trade1' && prob.acrossZero && prob.tradeStage1;
    var showTrade = stage === 'trade' || isStage1;
    var revealAnswer = !!o.revealAnswer;
    var cvd = isCvdActive(doc, o);
    var W = prob.hasThousands ? 700 : 640;
    var H = prob.hasHundreds ? 268 : 254;
    var cols;
    if (prob.hasThousands) {
      cols = [
        { key: 'th', title: 'Thousands (1,000)', x: 10, w: 164, color: cvd ? OKABE_ITO.purple : '#6d28d9', dash: '3 2' },
        { key: 'h', title: 'Hundreds (100)', x: 182, w: 164, color: cvd ? OKABE_ITO.blue : '#0f766e', dash: '' },
        { key: 't', title: 'Tens (10)', x: 354, w: 164, color: cvd ? '#7E3561' : '#1d4ed8', dash: '6 2' },
        { key: 'o', title: 'Ones (1)', x: 526, w: 164, color: cvd ? OKABE_ITO.vermillion : '#b45309', dash: '2 2' }
      ];
    } else if (prob.isDecimal) {
      cols = [
        { key: 'h', title: 'Ones (1 · flat)', x: 14, w: 196, color: cvd ? OKABE_ITO.blue : '#0f766e', dash: '' },
        { key: 't', title: 'Tenths (0.1 · rod)', x: 222, w: 196, color: cvd ? '#7E3561' : '#1d4ed8', dash: '6 2' },
        { key: 'o', title: 'Hundredths (0.01 · cube)', x: 430, w: 196, color: cvd ? OKABE_ITO.vermillion : '#b45309', dash: '2 2' }
      ];
    } else if (prob.hasHundreds) {
      cols = [
        { key: 'h', title: 'Hundreds (100)', x: 14, w: 196, color: cvd ? OKABE_ITO.blue : '#0f766e', dash: '' },
        { key: 't', title: 'Tens (10)', x: 222, w: 196, color: cvd ? '#7E3561' : '#1d4ed8', dash: '6 2' },
        { key: 'o', title: 'Ones (1)', x: 430, w: 196, color: cvd ? OKABE_ITO.vermillion : '#b45309', dash: '2 2' }
      ];
    } else {
      cols = [
        { key: 't', title: 'Tens (10)', x: 20, w: 292, color: cvd ? '#7E3561' : '#1d4ed8', dash: '6 2' },
        { key: 'o', title: 'Ones (1)', x: 328, w: 292, color: cvd ? OKABE_ITO.vermillion : '#b45309', dash: '2 2' }
      ];
    }

    var svgAttrs = {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'pv-visual-svg',
      role: 'img',
      'aria-label': 'Base-10 place-value chart for ' + prob.expr + (isStage1 ? ' showing Step 1 across-zero trade' : (showTrade ? ' showing 10-for-1 regrouping trade' : ' showing starting place-value blocks'))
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
      svg.appendChild(svgEl(doc, 'text', { x: c.x + c.w / 2, y: 31, 'text-anchor': 'middle', 'font-size': prob.hasThousands ? 11.5 : 13, 'font-weight': 700, fill: c.color }, c.title));
    });
    if (prob.isDecimal) {
      svg.appendChild(svgEl(doc, 'circle', { cx: 216, cy: 26, r: 4.5, fill: '#0f172a' }));
    }

    function colByKey(k) {
      for (var i = 0; i < cols.length; i++) if (cols[i].key === k) return cols[i];
      return null;
    }

    var cTh = colByKey('th');
    var cH = colByKey('h');
    var cT = colByKey('t');
    var cO = colByKey('o');
    var uO = prob.isDecimal ? ['hundredth', 'hundredths'] : ['one', 'ones'];
    var uT = prob.isDecimal ? ['tenth', 'tenths'] : ['ten', 'tens'];
    var uH = prob.isDecimal ? ['one', 'ones'] : ['hundred', 'hundreds'];

    if (prob.op === 'add') {
      if (!showTrade) {
        cols.forEach(function (c) {
          svg.appendChild(svgEl(doc, 'line', { x1: c.x + 8, y1: 118, x2: c.x + c.w - 8, y2: 118, stroke: '#cbd5e1', 'stroke-dasharray': '4 3', 'stroke-width': 1 }));
        });
        if (cTh) {
          svg.appendChild(svgEl(doc, 'text', { x: cTh.x + 8, y: 54, 'font-size': 10.5, 'font-weight': 700, fill: '#475569' }, prob.ad.th + ' thousands'));
          drawThousands(doc, svg, cTh.x + 10, 60, prob.ad.th);
          svg.appendChild(svgEl(doc, 'text', { x: cTh.x + 8, y: 133, 'font-size': 10.5, 'font-weight': 700, fill: '#475569' }, '+ ' + prob.bd.th + ' thousands'));
          drawThousands(doc, svg, cTh.x + 10, 139, prob.bd.th);
        }
        if (cH) {
          svg.appendChild(svgEl(doc, 'text', { x: cH.x + 10, y: 54, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, prob.ad.h + ' ' + uH[1]));
          drawHundreds(doc, svg, cH.x + 10, 60, prob.ad.h, { cvdPalette: cvd });
          svg.appendChild(svgEl(doc, 'text', { x: cH.x + 10, y: 133, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, '+ ' + prob.bd.h + ' ' + uH[1]));
          drawHundreds(doc, svg, cH.x + 10, 139, prob.bd.h, { cvdPalette: cvd });
        }
        if (cT) {
          svg.appendChild(svgEl(doc, 'text', { x: cT.x + 10, y: 54, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, prob.ad.t + ' ' + uT[1]));
          drawTens(doc, svg, cT.x + 10, 60, prob.ad.t, { cvdPalette: cvd });
          svg.appendChild(svgEl(doc, 'text', { x: cT.x + 10, y: 133, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, '+ ' + prob.bd.t + ' ' + uT[1]));
          drawTens(doc, svg, cT.x + 10, 139, prob.bd.t, { cvdPalette: cvd });
        }
        if (cO) {
          svg.appendChild(svgEl(doc, 'text', { x: cO.x + 10, y: 54, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, prob.ad.o + ' ' + uO[1]));
          drawOnes(doc, svg, cO.x + 10, 62, prob.ad.o, { cvdPalette: cvd });
          svg.appendChild(svgEl(doc, 'text', { x: cO.x + 10, y: 133, 'font-size': 11, 'font-weight': 700, fill: '#475569' }, '+ ' + prob.bd.o + ' ' + uO[1]));
          drawOnes(doc, svg, cO.x + 10, 141, prob.bd.o, { cvdPalette: cvd });
        }
      } else {
        // After 10-for-1 trade: highlight newly traded rods/flats/cubes in emerald; arrows point LEFT (←)
        if (cTh) {
          svg.appendChild(svgEl(doc, 'text', { x: cTh.x + 8, y: 56, 'font-size': 11, 'font-weight': 700, fill: cTh.color }, plural(prob.rd.th, 'thousand', 'thousands') + (prob.needsHundredsRegroup ? ' (+1 traded)' : '')));
          drawThousands(doc, svg, cTh.x + 10, 68, prob.rd.th, { highlightLast: prob.needsHundredsRegroup ? 1 : 0, cvdPalette: cvd });
        }
        if (cH) {
          svg.appendChild(svgEl(doc, 'text', { x: cH.x + 8, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cH.color }, plural(prob.rd.h, uH[0], uH[1]) + (prob.needsTensRegroup ? ' (+1 traded)' : '') + (prob.needsHundredsRegroup ? ' (← 10 traded)' : '')));
          drawHundreds(doc, svg, cH.x + 10, 68, prob.rd.h, { highlightLast: prob.needsTensRegroup ? 1 : 0, cvdPalette: cvd });
        }
        if (cT) {
          svg.appendChild(svgEl(doc, 'text', { x: cT.x + 8, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cT.color }, plural(prob.rd.t, uT[0], uT[1]) + (prob.needsOnesRegroup ? ' (+1 traded)' : '') + (prob.needsTensRegroup ? ' (← 10 traded)' : '')));
          drawTens(doc, svg, cT.x + 10, 68, prob.rd.t, { highlightLast: prob.needsOnesRegroup ? 1 : 0, cvdPalette: cvd });
        }
        if (cO) {
          svg.appendChild(svgEl(doc, 'text', { x: cO.x + 8, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cO.color }, plural(prob.rd.o, uO[0], uO[1]) + (prob.needsOnesRegroup ? ' (← 10 traded)' : '')));
          drawOnes(doc, svg, cO.x + 10, 70, prob.rd.o, { cvdPalette: cvd });
        }
      }
    } else {
      // Subtraction
      if (!showTrade) {
        if (cTh) {
          svg.appendChild(svgEl(doc, 'text', { x: cTh.x + 8, y: 56, 'font-size': 11, 'font-weight': 700, fill: '#6d28d9' }, 'Start: ' + prob.ad.th + ' (− ' + prob.bd.th + ')'));
          drawThousands(doc, svg, cTh.x + 10, 68, prob.ad.th);
        }
        if (cH) {
          svg.appendChild(svgEl(doc, 'text', { x: cH.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cH.color }, 'Start: ' + prob.ad.h + '  (take away ' + prob.bd.h + ')'));
          drawHundreds(doc, svg, cH.x + 10, 68, prob.ad.h, { cvdPalette: cvd });
        }
        if (cT) {
          svg.appendChild(svgEl(doc, 'text', { x: cT.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cT.color }, 'Start: ' + prob.ad.t + '  (take away ' + prob.bd.t + ')'));
          drawTens(doc, svg, cT.x + 10, 68, prob.ad.t, { cvdPalette: cvd });
        }
        if (cO) {
          svg.appendChild(svgEl(doc, 'text', { x: cO.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cO.color }, 'Start: ' + prob.ad.o + '  (take away ' + prob.bd.o + ')'));
          drawOnes(doc, svg, cO.x + 10, 70, prob.ad.o, { cvdPalette: cvd });
        }
      } else if (isStage1) {
        var st1 = prob.tradeStage1;
        if (cTh) {
          svg.appendChild(svgEl(doc, 'text', { x: cTh.x + 8, y: 56, 'font-size': 11, 'font-weight': 700, fill: cTh.color }, 'Step 1: ' + st1.th + ' left'));
          drawThousands(doc, svg, cTh.x + 10, 68, st1.th, { cvdPalette: cvd });
        }
        if (cH) {
          svg.appendChild(svgEl(doc, 'text', { x: cH.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cH.color }, 'Step 1: ' + st1.h + ' (1 traded →)'));
          drawHundreds(doc, svg, cH.x + 10, 68, st1.h, { highlightLast: prob.needsHundredsRegroup ? 9 : 0, cvdPalette: cvd });
        }
        if (cT) {
          svg.appendChild(svgEl(doc, 'text', { x: cT.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cT.color }, 'Step 1: ' + st1.t + ' (+10 traded!)'));
          drawTens(doc, svg, cT.x + 10, 68, st1.t, { highlightLast: 10, cvdPalette: cvd });
        }
        if (cO) {
          svg.appendChild(svgEl(doc, 'text', { x: cO.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cO.color }, 'Still ' + st1.o + ' (next: trade 1T → 10O)'));
          drawOnes(doc, svg, cO.x + 10, 70, st1.o, { cvdPalette: cvd });
        }
      } else {
        // Regrouped starting blocks with subtracted blocks crossed out
        if (cTh) {
          svg.appendChild(svgEl(doc, 'text', { x: cTh.x + 8, y: 56, 'font-size': 11, 'font-weight': 700, fill: '#6d28d9' }, prob.work.th + ' − ' + prob.bd.th + (revealAnswer ? (' = ' + prob.rd.th + ' left') : '')));
          drawThousands(doc, svg, cTh.x + 10, 68, prob.work.th, { crossCount: prob.bd.th });
        }
        if (cH) {
          svg.appendChild(svgEl(doc, 'text', { x: cH.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cH.color }, prob.work.h + ' − ' + prob.bd.h + (revealAnswer ? (' = ' + prob.rd.h + ' left') : '')));
          drawHundreds(doc, svg, cH.x + 10, 68, prob.work.h, { crossCount: prob.bd.h, highlightLast: prob.needsHundredsRegroup ? 10 : 0, cvdPalette: cvd });
        }
        if (cT) {
          svg.appendChild(svgEl(doc, 'text', { x: cT.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cT.color }, prob.work.t + ' − ' + prob.bd.t + (revealAnswer ? (' = ' + prob.rd.t + ' left') : '')));
          drawTens(doc, svg, cT.x + 10, 68, prob.work.t, { crossCount: prob.bd.t, highlightLast: prob.needsTensRegroup ? 10 : 0, cvdPalette: cvd });
        }
        if (cO) {
          svg.appendChild(svgEl(doc, 'text', { x: cO.x + 10, y: 56, 'font-size': 11.5, 'font-weight': 700, fill: cO.color }, prob.work.o + ' − ' + prob.bd.o + (revealAnswer ? (' = ' + prob.rd.o + ' left') : '')));
          drawOnes(doc, svg, cO.x + 10, 70, prob.work.o, { crossCount: prob.bd.o, highlightLast: prob.needsOnesRegroup ? 10 : 0, cvdPalette: cvd });
        }
      }
    }

    // Bottom status bar inside SVG
    var bannerText = '';
    if (!showTrade) {
      bannerText = prob.op === 'add'
        ? ('Starting blocks for ' + prob.expr + '  |  Press "Show 10-for-1 trade (V)" to regroup')
        : ('Starting blocks for ' + prob.aDisp + '  |  Press "Show 10-for-1 trade (V)" to regroup and subtract ' + prob.bDisp);
    } else if (isStage1) {
      bannerText = 'Across-zero Step 1 of 2: ' + prob.acrossZeroSummary + ' — next trade 1 ten → 10 ones.';
    } else if (revealAnswer) {
      bannerText = 'After regrouping: ' + prob.equation + '  (' + prob.regroupTag + ')';
    } else {
      bannerText = (prob.acrossZeroSummary ? (prob.regroupTag + ': ' + prob.acrossZeroSummary + '  |  ') : (prob.regroupTag + ' shown! ')) + 'Count remaining blocks in each column.';
    }

    var bFill = cvd ? (showTrade ? '#D6F5EB' : '#FFF4D6') : (showTrade ? '#d1fae5' : '#fef3c7');
    var bStroke = cvd ? (showTrade ? OKABE_ITO.green : OKABE_ITO.orange) : (showTrade ? '#047857' : '#d97706');
    var bText = cvd ? (showTrade ? '#004D38' : '#5C3800') : (showTrade ? '#065f46' : '#78350f');
    var bannerAttrs = {
      x: 14, y: H - 40, width: W - 28, height: 28, rx: 7,
      fill: isStage1 ? (cvd ? '#E6F4FA' : '#e0f2fe') : bFill,
      stroke: isStage1 ? (cvd ? OKABE_ITO.blue : '#0284c7') : bStroke,
      'stroke-width': cvd ? 1.8 : 1.2
    };
    if (cvd && !showTrade) bannerAttrs['stroke-dasharray'] = '5 2';
    svg.appendChild(svgEl(doc, 'rect', bannerAttrs));
    svg.appendChild(svgEl(doc, 'text', {
      x: W / 2, y: H - 22, 'text-anchor': 'middle', 'font-size': 11.8, 'font-weight': 700,
      fill: isStage1 ? (cvd ? '#004C7A' : '#0c4a6e') : bText
    }, bannerText));

    return svg;
  }

  function buildVerticalAlgorithmEl(doc, prob, stage, revealAnswer) {
    var box = doc.createElement('div');
    box.className = 'pv-algo-box';
    box.setAttribute('data-pv-algorithm', '1');
    var hdr = doc.createElement('p');
    hdr.className = 'pv-algo-title';
    hdr.textContent = 'Standard Algorithm';
    box.appendChild(hdr);

    var isStage1 = stage === 'trade1' && prob.acrossZero && prob.tradeStage1;
    var showTrade = stage === 'trade' || isStage1;
    var colDefs = prob.hasThousands
      ? [{ k: 'th', lbl: 'Th' }, { k: 'h', lbl: 'H' }, { k: 't', lbl: 'T' }, { k: 'o', lbl: 'O' }]
      : (prob.isDecimal
        ? [{ k: 'h', lbl: '1' }, { k: 'dot', lbl: '' }, { k: 't', lbl: '.1' }, { k: 'o', lbl: '.01' }]
        : (prob.hasHundreds
          ? [{ k: 'h', lbl: 'H' }, { k: 't', lbl: 'T' }, { k: 'o', lbl: 'O' }]
          : [{ k: 't', lbl: 'T' }, { k: 'o', lbl: 'O' }]));

    var tbl = doc.createElement('table');
    tbl.className = 'pv-algo-table';
    tbl.setAttribute('aria-label', 'Vertical standard algorithm for ' + prob.expr);
    var tbody = doc.createElement('tbody');

    // Place header row
    var trH = doc.createElement('tr');
    trH.className = 'pv-algo-places';
    var tdOpH = doc.createElement('th'); tdOpH.textContent = ''; trH.appendChild(tdOpH);
    colDefs.forEach(function (c) {
      var th = doc.createElement('th');
      th.textContent = c.lbl;
      trH.appendChild(th);
    });
    tbody.appendChild(trH);

    // Regroup / carry row
    var trC = doc.createElement('tr');
    trC.className = 'pv-algo-carry';
    var tdOpC = doc.createElement('td'); trC.appendChild(tdOpC);
    var curWork = isStage1 ? prob.tradeStage1 : prob.work;
    colDefs.forEach(function (c) {
      var td = doc.createElement('td');
      if (showTrade && c.k !== 'dot') {
        if (prob.op === 'add') {
          if (c.k === 't' && prob.needsOnesRegroup) td.textContent = '+1';
          else if (c.k === 'h' && prob.needsTensRegroup) td.textContent = '+1';
          else if (c.k === 'th' && prob.needsHundredsRegroup) td.textContent = '+1';
        } else if (curWork[c.k] !== prob.ad[c.k]) {
          td.textContent = String(curWork[c.k]);
        }
      }
      trC.appendChild(td);
    });
    tbody.appendChild(trC);

    // Top operand row
    var trA = doc.createElement('tr');
    trA.className = 'pv-algo-num';
    trA.appendChild(doc.createElement('td'));
    colDefs.forEach(function (c) {
      var td = doc.createElement('td');
      if (c.k === 'dot') td.textContent = '.';
      else {
        var v = prob.ad[c.k];
        var changed = showTrade && prob.op === 'sub' && curWork[c.k] !== v;
        if (changed) td.className = 'pv-algo-crossed';
        td.textContent = String(v);
      }
      trA.appendChild(td);
    });
    tbody.appendChild(trA);

    // Bottom operand row
    var trB = doc.createElement('tr');
    trB.className = 'pv-algo-num pv-algo-bar';
    var tdSym = doc.createElement('td');
    tdSym.className = 'pv-algo-op';
    tdSym.textContent = prob.opSym;
    trB.appendChild(tdSym);
    colDefs.forEach(function (c) {
      var td = doc.createElement('td');
      if (c.k === 'dot') td.textContent = '.';
      else td.textContent = String(prob.bd[c.k]);
      trB.appendChild(td);
    });
    tbody.appendChild(trB);

    // Answer row
    var trAns = doc.createElement('tr');
    trAns.className = 'pv-algo-ans';
    trAns.appendChild(doc.createElement('td'));
    colDefs.forEach(function (c) {
      var td = doc.createElement('td');
      if (c.k === 'dot') td.textContent = '.';
      else td.textContent = revealAnswer ? String(prob.rd[c.k]) : '?';
      trAns.appendChild(td);
    });
    tbody.appendChild(trAns);

    tbl.appendChild(tbody);
    box.appendChild(tbl);
    return box;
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
    var o = opts || {};
    var list = Array.isArray(problems) ? problems.slice() : [];
    var transferId = o.transferId || '';
    if (o.includeTransfer && !o.startAtCheck && list.length) {
      var tr = buildPlaceValueTransfer(list);
      if (tr) {
        list.push(tr);
        transferId = tr.id;
      }
    }
    return mathDI.createModelSession(list, o, {
      model: 'expand', guided: 'model', control: 'trade',
      twoStateCheck: true,
      startAtCheck: !!o.startAtCheck,
      transferId: transferId,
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
          finalRight ? String(p.ansDisp || p.answer) : 'not_yet',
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
    var extGroup = doc.createElement('optgroup');
    extGroup.label = 'Extended Modes (Thousands & Decimals)';
    EXTENDED_PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      extGroup.appendChild(opt);
    });
    presetSel.appendChild(extGroup);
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

    var firmUpCtrl = null;
    var azStep1Active = false;

    function persistFirmUpIfOptedIn() {
      if (firmUpCtrl) firmUpCtrl.setStore(firmUpStore, true);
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
      var regroupCount = list.filter(function (p) { return p.needsOnesRegroup || p.needsTensRegroup || p.needsHundredsRegroup; }).length;
      $('pv-problems-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' problem ready' : ' problems ready') + ' (' + regroupCount + ' requiring 10-for-1 regrouping).')
        : 'Enter at least one problem like 27 + 15, 304 - 127, 1248 + 1375, or 2.47 + 1.38.';
    }

    function applyPreset(id) {
      var found = allPresets().find(function (p) { return p.id === id; });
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
        firmUpCtrl.mergeImported(parsed);
        $('pv-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' waiting firm-up problem(s)).';
      }, function () { $('pv-setup-status').textContent = 'Could not read that firm-up file.'; });
    });

    applyPreset(PRESETS[0].id);
    CORE.applySharedStudioHash(doc, win, {
      learnerInput: $('pv-learner'),
      presetSelect: presetSel,
      problemsInput: $('pv-problems'),
      problemJoin: '\n',
      langSelect: langSel,
      quickCheckbox: $('pv-quick-check'),
      statusEl: $('pv-setup-status'),
      setupHost: $('pv-setup'),
      doneHost: $('pv-done'),
      validateProblems: function (txt) {
        var list = parsePlaceValueLines(txt);
        return { ok: list.length > 0, count: list.length };
      },
      onApplied: function (parsed) {
        if (parsed && parsed.problemsApplied) activeTitle = 'Carried Place-Value Problems';
        updateProblemsHint();
      }
    });
    firmUpCtrl = CORE.wireFirmUpControls({
      doc: doc,
      win: win,
      storageKey: LOCAL_KEY,
      kind: FIRMUP_KIND,
      bucket: 'items',
      rememberCheckbox: $('pv-remember-firmup'),
      moveDaysSelect: $('pv-move-days'),
      bannerEl: $('pv-firmup-banner'),
      clearBtnId: 'pv-clear-firmup',
      learnerInput: $('pv-learner'),
      statusEl: $('pv-setup-status'),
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
      if ($('pv-bilingual-gloss')) CORE.renderStudioBilingualGlossary(doc, $('pv-bilingual-gloss'), 'pv', code, win.AlloPacketStationBilingual);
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
      if (shellRecovery) shellRecovery.save({ prefix: 'pv', title: activeTitle, preset: $('pv-preset') ? $('pv-preset').value : '', itemsText: $('pv-problems') ? $('pv-problems').value : '', index: typeof session.index === 'function' ? session.index() : 0, total: typeof session.total === 'function' ? session.total() : (typeof session.queue === 'function' ? session.queue().length : 0), phase: ph });
      if (visualShield) visualShield.sync({ inCheckPhase: ph === 'check', revealed: rev, hintShown: typeof session.hintShown === 'function' ? session.hintShown() : false });
      var independent = ph === 'check' && !rev && !session.hintShown();
      var showTrade = session.tradeShown();
      var isMulti = session.learners().length > 1;
      var stage = !showTrade ? 'setup' : (azStep1Active && prob.acrossZero && !rev && ph !== 'fix' ? 'trade1' : 'trade');

      $('pv-progress').textContent = (session.turnIndex() + 1) + ' of ' + session.totalTurns();
      $('pv-tag').textContent = independent && !item.isRecheck && !item.isFirmUp && !item.isTransfer ? 'Your turn' : item.isRecheck ? 'Delayed return' : (item.isTransfer ? 'Near transfer' : (item.isFirmUp ? '1-min firm-up' : prob.regroupTag));
      var activeLang = langSel ? String(langSel.value || 'en') : 'en';
      if (CORE && typeof CORE.mountStudioMath === 'function') {
        CORE.mountStudioMath(doc, $('pv-expr-text'), prob.expr, { lang: activeLang, stationBilingual: win.AlloPacketStationBilingual });
      } else {
        $('pv-expr-text').textContent = prob.expr;
      }

      var ansBox = $('pv-ans-box');
      ansBox.textContent = rev ? String(prob.ansDisp || prob.answer) : '?';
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
      if (ph === 'check' && !rev && !session.hintShown()) {
        tradeBtn.textContent = 'Show starting blocks (V)';
      } else {
        tradeBtn.textContent = showTrade ? 'Show starting blocks (V)' : 'Show 10-for-1 trade (V)';
      }
      var hideBtn = $('pv-hide-visual');
      if (hideBtn) {
        hideBtn.hidden = !(ph === 'check' && !rev && session.hintShown());
      }
      var azBtn = $('pv-az-step');
      if (azBtn) {
        azBtn.hidden = !(prob.acrossZero && showTrade && !rev && (ph === 'model' || ph === 'check'));
        azBtn.textContent = azStep1Active ? 'Across-zero Step 2: 1T → 10O' : 'Across-zero Step 1: 1H → 10T';
      }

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
        if (CORE && typeof CORE.mountStudioMath === 'function') {
          CORE.mountStudioMath(doc, $('pv-fix-equation'), prob.equation, { lang: activeLang, stationBilingual: win.AlloPacketStationBilingual });
        } else {
          $('pv-fix-equation').textContent = prob.equation;
        }
        $('pv-next-phase').hidden = true; $('pv-reveal').hidden = true;
        $('pv-got-it').hidden = true; $('pv-not-yet').hidden = true;
        $('pv-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'pv', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
      if (shellRecovery) shellRecovery.clear();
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
          forwardProblems: true,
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
        $('pv-setup-status').textContent = 'Enter at least one problem (e.g., 27 + 15, 304 - 127, or 2.47 + 1.38) first.';
        return;
      }
      var sel = allPresets().find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Place Value & Regrouping';
      azStep1Active = false;
      session = createPlaceValueSession(list, {
        firmUpEntries: useFirmUp,
        firmUpStore: firmUpStore,
        day: todayIso(),
        startAtCheck: !!($('pv-quick-check') && $('pv-quick-check').checked),
        includeTransfer: !!($('pv-include-transfer') && $('pv-include-transfer').checked),
        learners: parseLearnerCodes($('pv-learner').value)
      });
      resetGroupMarks();
      $('pv-setup-status').textContent = '';
      $('pv-setup').hidden = true;
      $('pv-done').hidden = true;
      $('pv-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('pv-live'), { block: 'start' });
      announce('Started live place-value lesson: ' + activeTitle + '.');
    });

    function downloadVisualPractice(list, statusEl) {
      var vp = (win && win.AlloPacketMathVisualPractice) || (root && root.AlloPacketMathVisualPractice) || null;
      if (!vp || typeof vp.downloadPracticeHtml !== 'function') {
        if (statusEl) statusEl.textContent = 'Visual practice builder is not loaded.';
        return;
      }
      var entries = list && list.length ? list : parsePlaceValueLines($('pv-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var vpItems = entries.map(function (p, i) {
        var diagHints = [];
        if (p.op === 'add' && p.needsOnesRegroup && !p.isDecimal) {
          diagHints.push({ match: String(p.answer - 10), code: 'diag_regroup_trade', feedback: 'Remember to trade 10 ones for 1 ten rod!' });
        } else if (p.op === 'sub' && p.needsOnesRegroup && !p.isDecimal) {
          var bug = (p.ad.th - p.bd.th) * 1000 + (p.ad.h - p.bd.h) * 100 + (p.ad.t - p.bd.t) * 10 + Math.abs(p.ad.o - p.bd.o);
          if (bug >= 0 && bug !== p.answer) diagHints.push({ match: String(bug), code: 'diag_smaller_from_larger', feedback: 'Trade 1 ten for 10 ones instead of subtracting the smaller digit from the larger.' });
        }
        return {
          id: 'pv-vp-' + String(i + 1).padStart(2, '0'),
          prompt: p.expr + ' = ?',
          word: p.expr,
          target: String(p.ansDisp || p.answer),
          acceptedAnswers: [String(p.answer), String(p.ansDisp || p.answer)],
          answerKind: 'number',
          svgPrompt: vp.svgToStaticMarkup(buildPlaceValueChartSvg(doc, p, 'setup', { revealAnswer: false })),
          svgHint: vp.svgToStaticMarkup(buildPlaceValueChartSvg(doc, p, 'trade', { revealAnswer: false })),
          hintText: p.cue,
          solutionText: p.equation + ' (' + p.regroupTag + ')',
          tag: p.regroupTag,
          diagHints: diagHints
        };
      });
      var res = vp.downloadPracticeHtml(doc, win, {
        prefix: 'pv',
        studioTitle: 'Place Value & Regrouping',
        title: activeTitle + ' — Visual Practice',
        learners: parseLearnerCodes($('pv-learner').value),
        homeLang: langSel ? String(langSel.value || '') : '',
        stationBilingual: win.AlloPacketStationBilingual,
        items: vpItems
      });
      if (statusEl) statusEl.textContent = res.ok ? ('Downloaded ' + res.fileName + ' (offline interactive SVG practice).') : 'Download unavailable in this browser.';
    }
    if ($('pv-visual-practice')) $('pv-visual-practice').addEventListener('click', function () { downloadVisualPractice(null, $('pv-setup-status')); });
    if ($('pv-done-visual-practice')) $('pv-done-visual-practice').addEventListener('click', function () { downloadVisualPractice(lastSummary && lastSummary.taughtEntries, $('pv-done-status')); });

    function downloadExitCheck(list, statusEl) {
      var entries = list && list.length ? list : parsePlaceValueLines($('pv-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      if (!CORE || typeof CORE.downloadStudioQuickCheck !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline Exit Check builder is unavailable on this page.';
        return;
      }
      return CORE.downloadStudioQuickCheck({
        doc: doc,
        win: win,
        prefix: 'pv',
        studioTitle: 'Place Value & Regrouping',
        title: activeTitle + ' — Exit Check',
        learners: parseLearnerCodes($('pv-learner') ? $('pv-learner').value : ''),
        homeLang: langSel ? String(langSel.value || '') : '',
        stationBilingual: win.AlloPacketStationBilingual,
        items: entries.map(function (p, i) {
          return {
            id: 'pv-chk-' + String(i + 1).padStart(2, '0'),
            prompt: p.expr + ' = ?',
            word: p.expr,
            target: String(p.ansDisp || p.answer),
            acceptedAnswers: [String(p.answer), String(p.ansDisp || p.answer)],
            answerKind: 'number',
            svgEl: buildPlaceValueChartSvg(doc, p, 'setup', { revealAnswer: false }),
            tag: p.regroupTag
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('pv-exit-check')) $('pv-exit-check').addEventListener('click', function () { downloadExitCheck(null, $('pv-setup-status')); });
    if ($('pv-done-exit-check')) $('pv-done-exit-check').addEventListener('click', function () {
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
      downloadExitCheck(ordered.length ? ordered : null, $('pv-done-status'));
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
    function downloadDocx(list, statusEl) {
      var entries = list && list.length ? list : parsePlaceValueLines($('pv-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var first = entries[0];
      CORE.downloadStudioVisualDocx({
        doc: doc,
        win: win,
        studioKey: 'pv',
        studioLabel: 'Place Value & Regrouping',
        title: activeTitle + ' — Base-10 Worksheet',
        learners: parseLearnerCodes($('pv-learner') ? $('pv-learner').value : ''),
        homeLang: langSel ? String(langSel.value || '') : '',
        stationBilingual: win.AlloPacketStationBilingual,
        workspaceType: 'columns',
        directions: 'Model each problem in place-value columns, mark any 10-for-1 trade, and solve.',
        strategyCue: first.cue,
        workedExamples: [{
          label: 'Worked Place-Value Trade',
          prompt: first.equation,
          steps: [first.tradeStep],
          svgEl: buildPlaceValueChartSvg(doc, first, 'trade', { revealAnswer: true })
        }],
        items: entries.map(function (p) {
          return {
            prompt: p.expr + ' = ?',
            expression: p.expr,
            answer: String(p.ansDisp || p.answer),
            note: p.tradeStep,
            svgEl: buildPlaceValueChartSvg(doc, p, 'setup', { revealAnswer: false })
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('pv-docx')) $('pv-docx').addEventListener('click', function () { downloadDocx(null, $('pv-setup-status')); });
    if ($('pv-done-docx')) $('pv-done-docx').addEventListener('click', function () { downloadDocx(lastSummary && lastSummary.taughtEntries, $('pv-done-status')); });
    if ($('pv-done-family-note')) {
      $('pv-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parsePlaceValueLines($('pv-problems').value);
        var name = 'Packets-place-value-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Place Value & Regrouping',
          studioKey: 'pv',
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
      var cur = session.current();
      var wasTrade = session.tradeShown();
      var shown = session.toggleTrade();
      azStep1Active = !!(cur && cur.entry && cur.entry.acrossZero && !wasTrade && session.tradeShown());
      renderLive();
      announce(shown ? 'Showing 10-for-1 regrouping trade.' : 'Showing starting Base-10 blocks.');
    });
    if ($('pv-hide-visual')) {
      $('pv-hide-visual').addEventListener('click', function () {
        if (!session) return;
        azStep1Active = false;
        session.hideScaffold();
        renderLive();
      });
    }
    if ($('pv-az-step')) {
      $('pv-az-step').addEventListener('click', function () {
        azStep1Active = !azStep1Active;
        renderLive();
      });
    }
    $('pv-next-phase').addEventListener('click', function () {
      if (!session) return;
      azStep1Active = false;
      var nextPh = session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Moved to ' + (nextPh === 'model' ? 'Step 2: Base-10 place-value chart and trade.' : (nextPh === 'check' ? 'Step 3: Solve and explain.' : 'next step.')));
    });
    $('pv-reveal').addEventListener('click', function () {
      if (!session) return;
      azStep1Active = false;
      session.reveal();
      var cur = session.current();
      renderLive();
      announce(cur && cur.entry ? ('Revealed answer: ' + cur.entry.equation + '.') : 'Revealed answer.');
    });
    $('pv-got-it').addEventListener('click', function () {
      if (!session) return;
      azStep1Active = false;
      session.mark(true);
      resetGroupMarks();
      renderLive();
      announce('Marked Got it.');
    });
    $('pv-not-yet').addEventListener('click', function () {
      if (!session) return;
      azStep1Active = false;
      session.mark(false);
      resetGroupMarks();
      renderLive();
      announce('Marked Not yet. Review regrouping steps.');
    });
    $('pv-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      azStep1Active = false;
      session.markGroup(pendingGroupMarks);
      resetGroupMarks();
      renderLive();
      announce('Recorded small-group marks.');
    });
    $('pv-fix-continue').addEventListener('click', function () {
      if (!session) return;
      azStep1Active = false;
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

    CORE.wireStudioShortcuts(doc, {
      prefix: 'pv',
      checkPhase: 'check',
      advancePhases: ['expand', 'model', 'fix'],
      getSession: function () { return session; },
      getPendingMarks: function () { return pendingGroupMarks; },
      renderLive: renderLive,
      onAfterUndo: function () { resetGroupMarks(); renderLive(); announce('Undid last mark.'); },
      onAdvance: function () { azStep1Active = false; session.advancePhase(); resetGroupMarks(); renderLive(); },
      onReveal: function () { azStep1Active = false; session.reveal(); renderLive(); },
      onMarked: function () { azStep1Active = false; resetGroupMarks(); renderLive(); },
      onKey: function (k, ph, ev) {
        if (k === 'v' && ph === 'check' && session && !session.revealed() && visualShield && visualShield.isHidden()) { ev.preventDefault(); visualShield.toggle(); return true; }
        if (k === 'v' && (ph === 'model' || ph === 'check')) { ev.preventDefault(); $('pv-toggle-trade').click(); return true; }
        return false;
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
    if (SHELL) {
      shellRecovery = SHELL.createSessionRecovery('alloflow-teach-recovery/pv', {
        doc: doc,
        hostEl: $('pv-setup'),
        restore: function (snap) {
          if (snap.preset && $('pv-preset')) $('pv-preset').value = snap.preset;
          if (snap.itemsText && $('pv-problems')) $('pv-problems').value = snap.itemsText;
          if ($('pv-start')) $('pv-start').click();
        }
      });
      shellRecovery.mountPrompt($('pv-setup'), doc);
      SHELL.wireCopyRecapButton(doc, 'pv-copy-summary', function () { return lastSummary ? SHELL.buildDefaultRecapText(lastSummary, { title: activeTitle + ' — Recap', date: todayIso() }) : ''; }, 'pv-done-status');
      visualShield = SHELL.wireAntiSpoilerVisualShield(doc, { prefix: 'pv', visualElId: 'pv-visual', isCheckPhase: function () { return !!(session && session.phase() === 'check'); }, isRevealed: function () { return !!(session && session.revealed()); }, onToggle: function () { if (session && !(typeof session.isDone === 'function' ? session.isDone() : session.done())) renderLive(); } });
    }
  }

  function buildLessonBlockHandoffHref(learners) { return CORE.buildLessonBlockHandoffHref("place_value_regroup_20", learners); }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    PRESETS: PRESETS,
    EXTENDED_PRESETS: EXTENDED_PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    splitDigits: splitDigits,
    expandedForm: expandedForm,
    analyzePlaceValueProblem: analyzePlaceValueProblem,
    parsePlaceValueLines: parsePlaceValueLines,
    buildPlaceValueTransfer: buildPlaceValueTransfer,
    buildPlaceValueChartSvg: buildPlaceValueChartSvg,
    buildVerticalAlgorithmEl: buildVerticalAlgorithmEl,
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
