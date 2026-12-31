// AlloFlow Packets: On-Screen Open Number Line, Integers & Decimals Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Completes all 6/6 native visual-math DI studios (manip_number_line):
//   - Grades 1–3 Friendly-Ten Jumps (`28 + 15`, `43 - 17`)
//   - Grades 4–5 Decimals Crossing Wholes (`1.4 + 0.8`, `2.3 - 0.7`, `0.85 + 0.45`)
//   - Grades 6–7 Signed Integers Crossing Zero (`-5 + 8`, `3 - 7`, `-4 - 5`)
// Uses exact integer-hundredths arithmetic (zero float drift), pure-DOM SVG jump arcs,
// Small-Group scoring, Undo (Z), delayed return, 2-day firm-up, printable open number-line worksheet,
// 1-click Google Form Builder handoff, and standard alloflow-packet-result/1 CSV (manip_number_line).
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction) || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var FIRMUP_KIND = 'alloflow-numline-teach-firmup/1';
  var LOCAL_KEY = 'alloflow-numline-teach-firmup/1';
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
      id: 'friendly_ten_g13',
      label: 'Grades 1–3: Friendly-Ten Open Number-Line Jumps',
      title: 'Friendly-Ten Open Number Line',
      lines: [
        '28 + 15',
        '37 + 26',
        '43 - 17',
        '62 - 25',
        '54 + 29'
      ]
    },
    {
      id: 'decimals_g45',
      label: 'Grades 4–5: Decimals on a Number Line (Tenths & Hundredths)',
      title: 'Decimals on a Number Line',
      lines: [
        '1.4 + 0.8',
        '2.3 - 0.7',
        '1.7 + 1.5',
        '3.2 - 1.6',
        '0.85 + 0.45'
      ]
    },
    {
      id: 'integers_zero_g67',
      label: 'Grades 6–7: Signed Integers Crossing Zero',
      title: 'Signed Integers on a Number Line',
      lines: [
        '-5 + 8',
        '3 - 7',
        '-6 + 4',
        '-4 - 5',
        '5 - 12'
      ]
    }
  ];

  var EXTENDED_PRESETS = [
    {
      id: 'signed_second_operand_g67',
      label: 'Grades 6–7: Adding & Subtracting Negative Operands',
      title: 'Signed Operations with Negative Operands',
      lines: [
        '-3 + (-5)',
        '4 - (-3)',
        '-2 - (-6)',
        '5 + (-9)',
        '0 - 6'
      ]
    },
    {
      id: 'fractions_number_line_g46',
      label: 'Grades 4–6: Fractions & Mixed Numbers on a Number Line',
      title: 'Fractions on a Number Line',
      lines: [
        '1/2 + 3/4',
        '1 1/4 - 1/2',
        '2/3 + 2/3',
        '1 1/2 - 3/4',
        '3/8 + 5/8'
      ]
    },
    {
      id: 'hundreds_countup_g24',
      label: 'Grades 2–4: Hundreds Jumps & Count-Up Subtraction',
      title: 'Hundreds Jumps & Count-Up Subtraction',
      lines: [
        '148 + 235',
        '325 - 140',
        '275 + 150',
        '67 -> 82',
        '88 -> 103'
      ]
    }
  ];

  function allPresets() { return PRESETS.concat(EXTENDED_PRESETS); }

  function gcd(a, b) {
    a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }

  function fmtFrac(num, den, ascii) {
    if (!den || den === 1 || num === 0) return String(num === 0 ? 0 : (num < 0 ? ((ascii ? '-' : '−') + Math.abs(num)) : num));
    var neg = num < 0;
    var a = Math.abs(num);
    var g = gcd(a, den);
    a /= g;
    var d = den / g;
    var sign = neg ? (ascii ? '-' : '−') : '';
    if (d === 1) return sign + a;
    if (a > d) {
      var w = Math.floor(a / d);
      var r = a % d;
      return sign + w + ' ' + r + '/' + d;
    }
    return sign + a + '/' + d;
  }

  function parseFracToken(raw) {
    var s = String(raw || '').trim().replace(/−/g, '-');
    if (s.charAt(0) === '(' && s.charAt(s.length - 1) === ')') s = s.slice(1, -1).trim();
    var neg = false;
    if (s.charAt(0) === '-') { neg = true; s = s.slice(1).trim(); }
    var mMix = /^(\d{1,2})\s+(\d{1,2})\s*\/\s*(\d{1,2})$/.exec(s);
    if (mMix) {
      var w = Number(mMix[1]), n = Number(mMix[2]), d = Number(mMix[3]);
      if (d < 2 || d > 16 || w > 12 || n < 0 || n >= d) return null;
      var total = w * d + n;
      return { num: neg ? -total : total, den: d, isFrac: true };
    }
    var mF = /^(\d{1,2})\s*\/\s*(\d{1,2})$/.exec(s);
    if (mF) {
      var n2 = Number(mF[1]), d2 = Number(mF[2]);
      if (d2 < 2 || d2 > 16 || n2 > 48) return null;
      return { num: neg ? -n2 : n2, den: d2, isFrac: true };
    }
    var mInt = /^(\d{1,2})$/.exec(s);
    if (mInt) {
      var iv = Number(mInt[1]);
      if (iv > 12) return null;
      return { num: neg ? -iv : iv, den: 1, isFrac: false };
    }
    return null;
  }

  function cleanStr(v, max) { return CORE.cleanStr(v, max || 220); }

  function escHtml(v) { return CORE.escHtml(v); }

  function todayIso(now) { return CORE.todayIso(now); }

  function localIso(now) { return CORE.localIso(now); }

  function safeParseJson(raw) { return CORE.safeParseJson(raw); }

  function cleanCodeName(raw) { return CORE.cleanCodeName(raw); }

  function parseLearnerCodes(raw) { return CORE.parseLearnerCodes(raw); }

  function fmt100(v100) {
    var neg = v100 < 0;
    var abs = Math.abs(Math.round(v100));
    var whole = Math.floor(abs / 100);
    var frac = abs % 100;
    var str = String(whole);
    if (frac) {
      var fStr = String(frac).padStart(2, '0').replace(/0+$/, '');
      str += '.' + fStr;
    }
    return (neg && abs !== 0 ? '−' : '') + str;
  }

  function fmtAscii100(v100) {
    return fmt100(v100).replace(/−/g, '-');
  }

  function buildNumberLineJumps(start100, delta100, isDecimal) {
    var jumps = [];
    var cur = start100;
    var rem = delta100;
    var dir = rem >= 0 ? 1 : -1;

    function pushStep(step100, note) {
      if (!step100) return;
      var to = cur + step100;
      jumps.push({
        from100: cur,
        to100: to,
        delta100: step100,
        label: (step100 > 0 ? '+' : '−') + fmt100(Math.abs(step100)),
        note: note || '',
        crossZero: to === 0
      });
      cur = to;
      rem -= step100;
    }

    // 1. Signed integers crossing zero: bridge cleanly to 0 first!
    if ((start100 < 0 && start100 + delta100 > 0) || (start100 > 0 && start100 + delta100 < 0)) {
      pushStep(-start100, 'bridge to 0');
      if (rem !== 0) pushStep(rem, 'past 0');
      return jumps;
    }

    // 2. Decimals: bridge to friendly whole first if fractional, or jump wholes then fraction
    if (isDecimal) {
      if (Math.abs(rem) >= 100) {
        var wholeMove = Math.trunc(rem / 100) * 100;
        pushStep(wholeMove, 'whole jump');
      }
      var fracCur = ((cur % 100) + 100) % 100;
      if (dir > 0 && fracCur > 0 && fracCur + rem > 100) {
        pushStep(100 - fracCur, 'to friendly whole');
      } else if (dir < 0 && fracCur > 0 && fracCur + rem < 0) {
        pushStep(-fracCur, 'to friendly whole');
      }
      if (rem !== 0) pushStep(rem, 'finish');
      return jumps;
    }

    // 3. Whole numbers: hundreds jumps (±100), then tens (±10), then bridge to friendly ten, then ones
    if (Math.abs(rem) >= 10000) {
      var hundredsMove = Math.trunc(rem / 10000) * 10000;
      pushStep(hundredsMove, 'jump hundreds');
    }
    if (Math.abs(rem) >= 1000) {
      var tensMove = Math.trunc(rem / 1000) * 1000;
      pushStep(tensMove, 'jump tens');
    }
    var modTen = ((cur % 1000) + 1000) % 1000;
    if (dir > 0 && modTen > 0 && modTen + rem > 1000) {
      pushStep(1000 - modTen, 'to friendly ten');
    } else if (dir < 0 && modTen > 0 && modTen + rem < 0) {
      pushStep(-modTen, 'to friendly ten');
    }
    if (rem !== 0) pushStep(rem, 'finish');
    return jumps;
  }

  function buildFractionJumps(startNum, deltaNum, den) {
    var jumps = [];
    var cur = startNum;
    var rem = deltaNum;
    var dir = rem >= 0 ? 1 : -1;

    function pushF(stepNum, note) {
      if (!stepNum) return;
      var to = cur + stepNum;
      jumps.push({
        fromNum: cur,
        toNum: to,
        deltaNum: stepNum,
        from100: Math.round((cur / den) * 100),
        to100: Math.round((to / den) * 100),
        delta100: Math.round((stepNum / den) * 100),
        label: (stepNum > 0 ? '+' : '−') + fmtFrac(Math.abs(stepNum), den, false),
        fromLabel: fmtFrac(cur, den, false),
        toLabel: fmtFrac(to, den, false),
        note: note || '',
        crossZero: to === 0
      });
      cur = to;
      rem -= stepNum;
    }

    // Cross zero first if needed
    if ((startNum < 0 && startNum + deltaNum > 0) || (startNum > 0 && startNum + deltaNum < 0)) {
      pushF(-startNum, 'bridge to 0');
      if (rem !== 0) pushF(rem, 'past 0');
      return jumps;
    }
    // Whole jumps
    if (Math.abs(rem) >= den) {
      var wholeSteps = Math.trunc(rem / den) * den;
      pushF(wholeSteps, 'whole jump');
    }
    // Bridge to friendly whole
    var fracCur = ((cur % den) + den) % den;
    if (dir > 0 && fracCur > 0 && fracCur + rem > den) {
      pushF(den - fracCur, 'to friendly whole');
    } else if (dir < 0 && fracCur > 0 && fracCur + rem < 0) {
      pushF(-fracCur, 'to friendly whole');
    }
    if (rem !== 0) pushF(rem, 'finish');
    return jumps;
  }

  function analyzeNumberLine(rawLine, opts) {
    var o = opts || {};
    var line = cleanStr(rawLine, 80).replace(/−/g, '-');
    if (!line) return null;

    // Case A: Explicit count-up subtraction (e.g. "67 -> 82" or "67 to 82")
    var mUp = /^(\d{1,3})\s*(?:->|→|\bto\b)\s*(\d{1,3})$/i.exec(line);
    if (mUp) {
      var loUp = Number(mUp[1]), hiUp = Number(mUp[2]);
      if (Number.isFinite(loUp) && Number.isFinite(hiUp) && hiUp > loUp && hiUp <= 1000) {
        var sUp100 = loUp * 100;
        var eUp100 = hiUp * 100;
        var diff100 = eUp100 - sUp100;
        // Count-up bridges to friendly ten first, then tens/hundreds, then finish!
        var upJumps = [];
        var curU = sUp100, remU = diff100;
        function pushU(step, note) {
          if (!step) return;
          upJumps.push({ from100: curU, to100: curU + step, delta100: step, label: '+' + fmt100(step), note: note || '', crossZero: false });
          curU += step; remU -= step;
        }
        var mod10 = curU % 1000;
        if (mod10 > 0 && remU > (1000 - mod10)) pushU(1000 - mod10, 'to friendly ten');
        if (remU >= 10000) pushU(Math.floor(remU / 10000) * 10000, 'jump hundreds');
        if (remU >= 1000) pushU(Math.floor(remU / 1000) * 1000, 'jump tens');
        if (remU > 0) pushU(remU, 'finish');
        var jumpsTxtU = upJumps.map(function (j) { return fmt100(j.from100) + ' (' + j.label + ') → ' + fmt100(j.to100); }).join(' · ');
        return {
          id: 'up|' + loUp + '->' + hiUp,
          raw: line,
          start100: sUp100,
          mag100: diff100,
          delta100: diff100,
          end100: eUp100,
          op: 'add',
          displayOp: 'sub',
          opSym: '−',
          isCountUp: true,
          isDecimal: false,
          isFraction: false,
          isInteger: false,
          crossesZero: false,
          expr: hiUp + ' − ' + loUp + '  (count up from ' + loUp + ')',
          equation: hiUp + ' − ' + loUp + ' = ' + (hiUp - loUp),
          answerText: String(hiUp - loUp),
          answerAscii: String(hiUp - loUp),
          jumps: upJumps,
          jumpsText: jumpsTxtU + ' (Total jumps = ' + (hiUp - loUp) + ')',
          tag: 'Count-Up Subtraction (Think Addition)',
          cue: 'Start at the smaller number (' + loUp + ') and jump RIGHT (→) to ' + hiUp + '. Add up your jumps to find the difference!'
        };
      }
    }

    // Case B: Fractions & Mixed Numbers (e.g. "1/2 + 3/4", "1 1/4 - 1/2")
    if (line.indexOf('/') >= 0) {
      var mFracExpr = /^(.+?)\s*([+-])\s*(.+?)(?:\s*=.*)?$/.exec(line);
      if (mFracExpr) {
        var fA = parseFracToken(mFracExpr[1]);
        var fOp = mFracExpr[2] === '-' ? 'sub' : 'add';
        var fB = parseFracToken(mFracExpr[3]);
        if (fA && fB && (fA.isFrac || fB.isFrac) && fB.num !== 0) {
          var comDen = lcm(fA.den, fB.den);
          if (comDen <= 24) {
            var sNum = fA.num * (comDen / fA.den);
            var bSignedNum = fB.num * (comDen / fB.den);
            var dNum = fOp === 'add' ? bSignedNum : -bSignedNum;
            var eNum = sNum + dNum;
            if (Math.abs(eNum) <= comDen * 16) {
              var fJumps = buildFractionJumps(sNum, dNum, comDen);
              var effOp = dNum >= 0 ? 'add' : 'sub';
              var lblA = fmtFrac(fA.num, fA.den, false);
              var lblB = fB.num < 0 ? ('(' + fmtFrac(fB.num, fB.den, false) + ')') : fmtFrac(fB.num, fB.den, false);
              var fExpr = lblA + ' ' + (fOp === 'add' ? '+' : '−') + ' ' + lblB;
              var ansTxt = fmtFrac(eNum, comDen, false);
              var ansAsc = fmtFrac(eNum, comDen, true);
              var fJumpsTxt = fJumps.map(function (j) { return j.fromLabel + ' (' + j.label + ') → ' + j.toLabel; }).join(' · ');
              return {
                id: 'frac|' + fmtFrac(fA.num, fA.den, true) + (fOp === 'add' ? '+' : '-') + fmtFrac(fB.num, fB.den, true),
                raw: line,
                start100: Math.round((sNum / comDen) * 100),
                mag100: Math.round((Math.abs(dNum) / comDen) * 100),
                delta100: Math.round((dNum / comDen) * 100),
                end100: Math.round((eNum / comDen) * 100),
                isFraction: true,
                unitDen: comDen,
                startNum: sNum,
                deltaNum: dNum,
                endNum: eNum,
                startLabel: lblA,
                op: effOp,
                opSym: fOp === 'add' ? '+' : '−',
                isDecimal: false,
                isInteger: sNum < 0 || eNum < 0,
                crossesZero: (sNum < 0 && eNum > 0) || (sNum > 0 && eNum < 0),
                expr: fExpr,
                equation: fExpr + ' = ' + ansTxt,
                answerText: ansTxt,
                answerAscii: ansAsc,
                jumps: fJumps,
                jumpsText: fJumpsTxt,
                tag: 'Fractions on a Number Line (1/' + comDen + ' ticks)',
                cue: 'Start at ' + lblA + ' on the 1/' + comDen + ' tick ruler and jump ' + (effOp === 'add' ? 'RIGHT (→)' : 'LEFT (←)') + ' to the nearest whole number first!'
              };
            }
          }
        }
      }
      return null;
    }

    // Case C: Whole numbers, decimals, signed integers, AND negative second operands (-3 + (-5), 4 - (-3))
    var m = /^(-?\d+(?:\.\d{1,2})?)\s*([+-])\s*(?:\(\s*(-?\d+(?:\.\d{1,2})?)\s*\)|(-?\d+(?:\.\d{1,2})?))(?:\s*=.*)?$/.exec(line);
    if (!m) return null;
    var aNum = Number(m[1]);
    var rawOp = m[2] === '-' ? 'sub' : 'add';
    var bNum = Number(m[3] != null ? m[3] : m[4]);
    if (!Number.isFinite(aNum) || !Number.isFinite(bNum) || bNum === 0) return null;
    if (Math.abs(aNum) > 1000 || Math.abs(bNum) > 1000) return null;

    var start100 = Math.round(aNum * 100);
    var bSigned100 = Math.round(bNum * 100);
    var negSecond = bSigned100 < 0;

    // Optional count-up subtraction mode when toggled on for positive subtraction a - b (a > b >= 0)
    if (o.countUp && rawOp === 'sub' && !negSecond && start100 > bSigned100 && bSigned100 >= 0 && start100 % 100 === 0 && bSigned100 % 100 === 0) {
      return analyzeNumberLine(Math.round(bNum) + ' -> ' + Math.round(aNum));
    }

    var delta100 = rawOp === 'add' ? bSigned100 : -bSigned100;
    var mag100 = Math.abs(delta100);
    var end100 = start100 + delta100;
    if (Math.abs(end100) > 200000) return null;

    var effOp = delta100 >= 0 ? 'add' : 'sub';
    var isDecimal = (start100 % 100 !== 0) || (mag100 % 100 !== 0);
    var isInteger = start100 < 0 || end100 < 0 || negSecond;
    var crossesZero = (start100 < 0 && end100 > 0) || (start100 > 0 && end100 < 0);
    var hasHundreds = !isDecimal && mag100 >= 10000;
    var jumps = buildNumberLineJumps(start100, delta100, isDecimal);
    var opSym = rawOp === 'add' ? '+' : '−';
    var bDisp = negSecond ? ('(' + fmt100(bSigned100) + ')') : fmt100(bSigned100);
    var expr = fmt100(start100) + ' ' + opSym + ' ' + bDisp;
    var equation = expr + ' = ' + fmt100(end100);
    var id = fmtAscii100(start100) + (rawOp === 'add' ? '+' : '-') + (negSecond ? ('(' + fmtAscii100(bSigned100) + ')') : fmtAscii100(bSigned100));

    var tag = negSecond
      ? (rawOp === 'sub' ? 'Subtracting a Negative (Move Right!)' : 'Adding a Negative (Move Left!)')
      : (crossesZero
        ? 'Signed Integers (Crosses 0!)'
        : (isInteger ? 'Signed Integers'
          : (isDecimal ? 'Decimals on a Number Line'
            : (hasHundreds ? 'Hundreds & Friendly-Ten Number Line' : 'Friendly-Ten Open Number Line'))));

    var dirWord = effOp === 'add' ? 'RIGHT (→)' : 'LEFT (←)';
    var cue = negSecond
      ? (rawOp === 'sub'
        ? ('Subtracting a negative (' + opSym + ' ' + bDisp + ') reverses direction and moves ' + dirWord + ' by ' + fmt100(mag100) + '!')
        : ('Adding a negative (+ ' + bDisp + ') moves ' + dirWord + ' by ' + fmt100(mag100) + ' from ' + fmt100(start100) + '!'))
      : (crossesZero
        ? ('Start at ' + fmt100(start100) + ' and move ' + dirWord + '. Jump to 0 first (' + jumps[0].label + '), then see how far past 0 you land!')
        : (isDecimal
          ? ('Start at ' + fmt100(start100) + ' and move ' + dirWord + ' by ' + fmt100(mag100) + '. Bridge to the nearest friendly whole first!')
          : (hasHundreds
            ? ('Start at ' + fmt100(start100) + ' and move ' + dirWord + ' by ' + fmt100(mag100) + '. Jump hundreds first, then tens, then friendly ten!')
            : ('Start at ' + fmt100(start100) + ' and move ' + dirWord + ' by ' + fmt100(mag100) + '. Jump tens first, then bridge to a friendly ten!'))));

    var jumpsText = jumps.map(function (j) { return fmt100(j.from100) + ' (' + j.label + ') → ' + fmt100(j.to100); }).join(' · ');

    return {
      id: id,
      raw: line,
      start100: start100,
      mag100: mag100,
      delta100: delta100,
      end100: end100,
      op: effOp,
      rawOp: rawOp,
      negSecond: negSecond,
      opSym: opSym,
      isDecimal: isDecimal,
      isFraction: false,
      isCountUp: false,
      isInteger: isInteger,
      crossesZero: crossesZero,
      expr: expr,
      equation: equation,
      answerText: fmt100(end100),
      answerAscii: fmtAscii100(end100),
      jumps: jumps,
      jumpsText: jumpsText,
      tag: tag,
      cue: cue
    };
  }

  function parseNumberLineLines(text, opts) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_PROBLEMS; i++) {
      var p = analyzeNumberLine(lines[i], opts);
      if (!p || seen[p.id]) continue;
      seen[p.id] = true;
      out.push(p);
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

  function buildNumberLineSvg(doc, prob, stage, opts) {
    var o = opts || {};
    var showJumps = stage === 'jumps';
    var showBenchmarks = stage === 'benchmarks' || showJumps;
    var revealAnswer = !!o.revealAnswer;
    var cvd = isCvdActive(doc, o);
    var W = 640, H = 264;

    var minV = Math.min(prob.start100, prob.end100, prob.isInteger ? 0 : prob.start100);
    var maxV = Math.max(prob.start100, prob.end100, prob.isInteger ? 0 : prob.end100);
    var spanV = Math.max(100, maxV - minV);
    var padV = Math.round(spanV * 0.18);
    var lo = minV - padV;
    var hi = maxV + padV;

    var lx1 = 44, lx2 = 596, ly = 152;
    function xOf(v100) {
      return lx1 + ((v100 - lo) / (hi - lo)) * (lx2 - lx1);
    }
    function xOfNum(num) {
      var v = prob.isFraction ? ((num / prob.unitDen) * 100) : num;
      return xOf(v);
    }

    var svgAttrs = {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'nl-visual-svg',
      role: 'img',
      'aria-label': 'Open number line for ' + prob.expr + (showJumps ? ' showing directional jump arcs' : '')
    };
    if (cvd) svgAttrs['data-cvd-palette'] = 'okabe-ito';
    var svg = svgEl(doc, 'svg', svgAttrs);

    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: cvd ? OKABE_ITO.blue : '#cbd5e1', 'stroke-width': cvd ? 2 : 1.5 }));

    // Direction cue badge at top
    var dirTxt = prob.isCountUp
      ? 'Count-up subtraction: start at the smaller number and jump RIGHT (→) to find the distance'
      : (prob.op === 'add'
        ? (prob.negSecond ? 'Subtracting a negative → move RIGHT along the number line' : 'Adding → move RIGHT along the number line')
        : (prob.negSecond ? 'Adding a negative ← move LEFT along the number line' : 'Subtracting ← move LEFT along the number line'));
    var dirColor = cvd ? (prob.op === 'add' ? OKABE_ITO.blue : OKABE_ITO.vermillion) : (prob.op === 'add' ? '#047857' : '#b91c1c');
    if (!o.independent || showBenchmarks) {
      svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: 24, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: dirColor }, dirTxt));
    }

    // Decimal tenth & hundredth ruler sub-ticks OR Fraction 1/d ruler sub-ticks!
    if (!o.independent || showBenchmarks) {
      if (prob.isDecimal && (hi - lo) <= 1200) {
        var rulerG = svgEl(doc, 'g', { 'data-nl-ruler': 'decimal' });
        var hasHundredths = (prob.start100 % 10 !== 0) || (prob.mag100 % 10 !== 0);
        if (hasHundredths && (hi - lo) <= 180) {
          var hStart = Math.ceil(lo);
          for (var hVal = hStart; hVal <= hi; hVal += 1) {
            if (hVal % 10 === 0) continue;
            var hx = xOf(hVal);
            rulerG.appendChild(svgEl(doc, 'line', { x1: hx.toFixed(1), y1: ly - 4, x2: hx.toFixed(1), y2: ly + 4, stroke: '#cbd5e1', 'stroke-width': 0.9 }));
          }
        }
        var tStart = Math.ceil(lo / 10) * 10;
        for (var tVal = tStart; tVal <= hi; tVal += 10) {
          var isWhole = tVal % 100 === 0;
          var tx = xOf(tVal);
          rulerG.appendChild(svgEl(doc, 'line', {
            x1: tx.toFixed(1), y1: ly - (isWhole ? 11 : 6),
            x2: tx.toFixed(1), y2: ly + (isWhole ? 11 : 6),
            stroke: isWhole ? '#0f172a' : '#64748b',
            'stroke-width': isWhole ? 2 : 1.1
          }));
        }
        svg.appendChild(rulerG);
      } else if (prob.isFraction && prob.unitDen) {
        var fRulerG = svgEl(doc, 'g', { 'data-nl-ruler': 'fraction' });
        var loUnit = Math.ceil((lo / 100) * prob.unitDen);
        var hiUnit = Math.floor((hi / 100) * prob.unitDen);
        if (hiUnit - loUnit <= 96) {
          for (var u = loUnit; u <= hiUnit; u++) {
            var isW = u % prob.unitDen === 0;
            var ux = xOf((u / prob.unitDen) * 100);
            fRulerG.appendChild(svgEl(doc, 'line', {
              x1: ux.toFixed(1), y1: ly - (isW ? 11 : 6),
              x2: ux.toFixed(1), y2: ly + (isW ? 11 : 6),
              stroke: isW ? '#0f172a' : '#64748b',
              'stroke-width': isW ? 2 : 1.1
            }));
          }
        }
        svg.appendChild(fRulerG);
      }
    }

    // Main horizontal axis with left/right arrowheads
    svg.appendChild(svgEl(doc, 'line', { x1: lx1 - 12, y1: ly, x2: lx2 + 12, y2: ly, stroke: '#0f172a', 'stroke-width': 3 }));
    svg.appendChild(svgEl(doc, 'polygon', { points: (lx1 - 18) + ',' + ly + ' ' + (lx1 - 6) + ',' + (ly - 6) + ' ' + (lx1 - 6) + ',' + (ly + 6), fill: '#0f172a' }));
    svg.appendChild(svgEl(doc, 'polygon', { points: (lx2 + 18) + ',' + ly + ' ' + (lx2 + 6) + ',' + (ly - 6) + ' ' + (lx2 + 6) + ',' + (ly + 6), fill: '#0f172a' }));

    // Track placed tick-label X coordinates per vertical tier to eliminate overlaps!
    var placedTier0 = [];
    var placedTier1 = [];
    function allocateTickY(px) {
      var clash0 = placedTier0.some(function (x) { return Math.abs(x - px) < 38; });
      if (!clash0) { placedTier0.push(px); return ly + 26; }
      var clash1 = placedTier1.some(function (x) { return Math.abs(x - px) < 38; });
      if (!clash1) { placedTier1.push(px); return ly + 46; }
      placedTier0.push(px);
      return ly + 62;
    }

    // Highlight Zero benchmark whenever 0 lies on the line (without colliding with start100 === 0!)
    var showZeroBadge = (!o.independent || showBenchmarks) && lo < 0 && hi > 0;
    if (showZeroBadge) {
      var zx = xOf(0);
      svg.appendChild(svgEl(doc, 'line', { x1: zx.toFixed(1), y1: ly - 64, x2: zx.toFixed(1), y2: ly + 14, stroke: cvd ? OKABE_ITO.orange : '#d97706', 'stroke-width': cvd ? 2.6 : 2.2, 'stroke-dasharray': '5 3' }));
      svg.appendChild(svgEl(doc, 'rect', { x: (zx - 14).toFixed(1), y: ly + 15, width: 28, height: 22, rx: 6, fill: cvd ? '#FFF4D6' : '#fef3c7', stroke: cvd ? OKABE_ITO.orange : '#d97706', 'stroke-width': cvd ? 1.8 : 1.2 }));
      svg.appendChild(svgEl(doc, 'text', { x: zx.toFixed(1), y: ly + 30, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: cvd ? '#111111' : '#78350f' }, '0'));
      placedTier0.push(zx);
    }

    // Start marker (avoids colliding with 0 badge when start100 === 0!)
    var sx = o.independent && !showBenchmarks ? W / 2 : (prob.isFraction ? xOfNum(prob.startNum) : xOf(prob.start100));
    var startIsZeroBadge = showZeroBadge && prob.start100 === 0;
    var startDisp = prob.isFraction ? prob.startLabel : fmt100(prob.start100);
    svg.appendChild(svgEl(doc, 'circle', { cx: sx.toFixed(1), cy: ly, r: 6.5, fill: '#124e45', stroke: '#ffffff', 'stroke-width': 2 }));
    if (!startIsZeroBadge) {
      var sy = allocateTickY(sx);
      svg.appendChild(svgEl(doc, 'text', { x: sx.toFixed(1), y: sy, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#124e45' }, startDisp));
      svg.appendChild(svgEl(doc, 'text', { x: sx.toFixed(1), y: sy + 15, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#475569' }, 'Start'));
      placedTier1.push(sx);
    } else {
      svg.appendChild(svgEl(doc, 'text', { x: sx.toFixed(1), y: ly + 50, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#124e45' }, 'Start'));
      placedTier1.push(sx);
    }

    if (o.independent && !showBenchmarks) return svg;
    var maxVisibleJumps = (typeof o.visibleJumps === 'number' && o.visibleJumps >= 0)
      ? Math.min(prob.jumps.length, o.visibleJumps)
      : prob.jumps.length;
    if (showJumps && prob.jumps.length) {
      var arcColor = dirColor;
      var placedArcLabels = [];
      prob.jumps.forEach(function (j, idx) {
        var shown = idx < maxVisibleJumps;
        var xA = prob.isFraction ? xOfNum(j.fromNum) : xOf(j.from100);
        var xB = prob.isFraction ? xOfNum(j.toNum) : xOf(j.to100);
        var mid = (xA + xB) / 2;
        var spanPx = Math.abs(xB - xA);
        var arcH = Math.max(38, Math.min(72, spanPx * 0.32 + 28));
        var labelY = ly - arcH * 0.56 - 10;
        // De-overlap adjacent jump arc labels vertically when close horizontally!
        var arcClash = placedArcLabels.some(function (pt) { return Math.abs(pt.x - mid) < 42 && Math.abs(pt.y - labelY) < 16; });
        if (arcClash) {
          arcH = Math.min(92, arcH + 24);
          labelY = Math.max(40, ly - arcH * 0.56 - 14);
        }
        placedArcLabels.push({ x: mid, y: labelY });

        var ctrlY = ly - arcH;
        var d = 'M ' + xA.toFixed(1) + ' ' + (ly - 4) + ' Q ' + mid.toFixed(1) + ' ' + ctrlY.toFixed(1) + ' ' + xB.toFixed(1) + ' ' + (ly - 4);
        var jumpG = svgEl(doc, 'g', {
          'data-nl-jump': String(idx),
          role: 'button',
          tabindex: '0',
          'aria-label': 'Jump ' + (idx + 1) + ': ' + j.label,
          'aria-pressed': shown ? 'true' : 'false'
        });
        var pathAttrs = { d: d, fill: 'none', stroke: shown ? arcColor : '#cbd5e1', 'stroke-width': cvd ? 3.4 : 3 };
        if (!shown) {
          pathAttrs['stroke-dasharray'] = '4 4';
        } else if (cvd) {
          if (prob.op === 'sub') pathAttrs['stroke-dasharray'] = '7 3';
          else if (idx % 2 === 1) pathAttrs['stroke-dasharray'] = '10 2.5';
        }
        jumpG.appendChild(svgEl(doc, 'path', pathAttrs));

        // Jump delta label at peak
        jumpG.appendChild(svgEl(doc, 'text', { x: mid.toFixed(1), y: labelY.toFixed(1), 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: shown ? arcColor : '#94a3b8' }, shown ? j.label : ('Step ' + (idx + 1))));

        // Landing dot & de-overlapped tick label
        var isLast = idx === prob.jumps.length - 1;
        var dotFill = !shown
          ? '#cbd5e1'
          : (cvd
            ? (isLast ? (revealAnswer ? OKABE_ITO.green : OKABE_ITO.purple) : arcColor)
            : (isLast ? (revealAnswer ? '#047857' : '#1d4ed8') : arcColor));
        var dotAttrs = { cx: xB.toFixed(1), cy: ly, r: isLast ? 6.5 : 5, fill: dotFill };
        if (cvd && isLast && shown) {
          dotAttrs.stroke = '#0f172a';
          dotAttrs['stroke-width'] = 2;
          if (!revealAnswer) dotAttrs['stroke-dasharray'] = '3 1.5';
        }
        jumpG.appendChild(svgEl(doc, 'circle', dotAttrs));
        if (shown && !(j.to100 === 0 && showZeroBadge)) {
          var tickText = (isLast && !revealAnswer && !prob.isCountUp) ? '?' : (prob.isFraction ? j.toLabel : fmt100(j.to100));
          var ty = allocateTickY(xB);
          if (ty > ly + 30) {
            jumpG.appendChild(svgEl(doc, 'line', { x1: xB.toFixed(1), y1: ly + 7, x2: xB.toFixed(1), y2: ty - 13, stroke: '#94a3b8', 'stroke-width': 1.2, 'stroke-dasharray': '2 2' }));
          }
          jumpG.appendChild(svgEl(doc, 'text', { x: xB.toFixed(1), y: ty, 'text-anchor': 'middle', 'font-size': isLast ? 14 : 12.5, 'font-weight': 900, fill: isLast ? '#0f172a' : '#334155' }, tickText));
        }
        svg.appendChild(jumpG);
      });
    } else {
      svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: ly - 32, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 600, fill: '#64748b' },
        showBenchmarks ? 'Benchmarks & direction shown — press V again to reveal landmark jump arcs' : 'Predict your landing zone first, then press "Show jump arcs (V)"'));
    }

    var bannerText = revealAnswer
      ? (prob.isCountUp ? ('Distance = ' + prob.answerText + '   |   ' + prob.equation) : ('Landed at ' + prob.answerText + '   |   ' + prob.equation))
      : (showJumps
        ? (prob.isCountUp ? ('Add the jump arcs (' + prob.jumps.map(function (j) { return j.label; }).join(', ') + ') to find the difference!') : ('Follow the jump arcs (' + prob.jumps.map(function (j) { return j.label; }).join(', ') + ') to find the landing point ?'))
        : ('Starting at ' + startDisp + '  |  Press V for benchmarks & landmark jumps'));

    var bFill = cvd
      ? (revealAnswer ? '#D6F5EB' : (showJumps ? '#E6F4FA' : '#FFF4D6'))
      : (revealAnswer ? '#d1fae5' : (showJumps ? '#e0f2fe' : '#fef3c7'));
    var bStroke = cvd
      ? (revealAnswer ? OKABE_ITO.green : (showJumps ? OKABE_ITO.blue : OKABE_ITO.orange))
      : (revealAnswer ? '#047857' : (showJumps ? '#0284c7' : '#d97706'));
    var bText = cvd
      ? (revealAnswer ? '#004D38' : (showJumps ? '#003B5C' : '#5C3800'))
      : (revealAnswer ? '#065f46' : (showJumps ? '#0c4a6e' : '#78350f'));
    var bannerAttrs = {
      x: 16, y: H - 36, width: W - 32, height: 26, rx: 7,
      fill: bFill, stroke: bStroke, 'stroke-width': cvd ? 1.8 : 1.2
    };
    if (cvd && !revealAnswer) bannerAttrs['stroke-dasharray'] = '5 2';
    svg.appendChild(svgEl(doc, 'rect', bannerAttrs));
    svg.appendChild(svgEl(doc, 'text', {
      x: W / 2, y: H - 19, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700,
      fill: bText
    }, bannerText));

    return svg;
  }

  // Zero-Pair Integer Chips SVG (+1 yellow / -1 red cancelable pairs for signed integer problems!)
  function buildZeroPairChipsSvg(doc, prob, opts) {
    var o = opts || {};
    var aVal = Math.round((prob.start100 || 0) / 100);
    var deltaVal = Math.round(((prob.end100 || 0) - (prob.start100 || 0)) / 100);
    var posCount = (aVal > 0 ? aVal : 0) + (deltaVal > 0 ? deltaVal : 0);
    var negCount = (aVal < 0 ? -aVal : 0) + (deltaVal < 0 ? -deltaVal : 0);
    var maxRender = 14;
    var dispPos = Math.min(maxRender, posCount);
    var dispNeg = Math.min(maxRender, negCount);
    var pairCount = Math.min(dispPos, dispNeg);
    var canceledSet = (o.canceledPairs && typeof o.canceledPairs === 'object') ? o.canceledPairs : {};
    var W = 640, H = 196;
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'nl-visual-svg',
      role: 'img',
      'data-nl-zero-pairs-svg': '1',
      'aria-label': 'Zero-pair integer chips for ' + prob.expr + ': ' + posCount + ' positive yellow chips and ' + negCount + ' negative red chips'
    });
    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: '#cbd5e1', 'stroke-width': 1.5 }));
    svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: 24, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#0f172a' },
      'Zero-Pair Integer Chips: Click a (+1 / −1) pair to cancel to 0'));

    var startX = 48;
    var stepX = 40;
    for (var p = 0; p < pairCount; p++) {
      var cx = startX + p * stepX;
      var isCanceled = !!canceledSet[p];
      var pairG = svgEl(doc, 'g', {
        'data-nl-zero-pair': String(p),
        role: 'button',
        tabindex: '0',
        'aria-label': (isCanceled ? 'Restore' : 'Cancel') + ' zero pair ' + (p + 1) + ' (+1 and −1 = 0)',
        'aria-pressed': isCanceled ? 'true' : 'false'
      });
      pairG.appendChild(svgEl(doc, 'rect', {
        x: cx - 17, y: 40, width: 34, height: 84, rx: 10,
        fill: isCanceled ? '#f1f5f9' : '#fffbeb',
        stroke: isCanceled ? '#94a3b8' : '#d97706',
        'stroke-width': 1.5, 'stroke-dasharray': isCanceled ? '4 3' : ''
      }));
      pairG.appendChild(svgEl(doc, 'circle', { cx: cx, cy: 60, r: 13, fill: isCanceled ? '#e2e8f0' : '#fef08a', stroke: isCanceled ? '#94a3b8' : '#854d0e', 'stroke-width': 2 }));
      pairG.appendChild(svgEl(doc, 'text', { x: cx, y: 65, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: isCanceled ? '#64748b' : '#854d0e' }, '+1'));
      pairG.appendChild(svgEl(doc, 'circle', { cx: cx, cy: 104, r: 13, fill: isCanceled ? '#e2e8f0' : '#fecaca', stroke: isCanceled ? '#94a3b8' : '#991b1b', 'stroke-width': 2 }));
      pairG.appendChild(svgEl(doc, 'text', { x: cx, y: 109, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: isCanceled ? '#64748b' : '#991b1b' }, '−1'));
      if (isCanceled) {
        pairG.appendChild(svgEl(doc, 'line', { x1: cx - 12, y1: 48, x2: cx + 12, y2: 116, stroke: '#64748b', 'stroke-width': 2.5 }));
      }
      svg.appendChild(pairG);
    }

    var remStart = startX + pairCount * stepX + 16;
    var remPos = dispPos - pairCount;
    var remNeg = dispNeg - pairCount;
    for (var rp = 0; rp < remPos; rp++) {
      var rx = remStart + rp * 34;
      if (rx > W - 26) break;
      svg.appendChild(svgEl(doc, 'circle', { cx: rx, cy: 60, r: 13, fill: '#fef08a', stroke: '#854d0e', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'text', { x: rx, y: 65, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: '#854d0e' }, '+1'));
    }
    for (var rn = 0; rn < remNeg; rn++) {
      var nx = remStart + rn * 34;
      if (nx > W - 26) break;
      svg.appendChild(svgEl(doc, 'circle', { cx: nx, cy: 104, r: 13, fill: '#fecaca', stroke: '#991b1b', 'stroke-width': 2 }));
      svg.appendChild(svgEl(doc, 'text', { x: nx, y: 109, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: '#991b1b' }, '−1'));
    }

    var canceledCount = Object.keys(canceledSet).filter(function (k) { return !!canceledSet[k]; }).length;
    var net = posCount - negCount;
    var summaryText = o.revealAnswer
      ? ('Remaining value: ' + (net > 0 ? ('+' + net) : String(net)) + '   (' + canceledCount + '/' + pairCount + ' zero pairs canceled)')
      : ('Zero pairs available: ' + pairCount + '   |   Canceled: ' + canceledCount + '   |   Count the unmatched chips!');
    svg.appendChild(svgEl(doc, 'rect', { x: 16, y: H - 36, width: W - 32, height: 26, rx: 7, fill: o.revealAnswer ? '#d1fae5' : '#e0f2fe', stroke: o.revealAnswer ? '#047857' : '#0284c7', 'stroke-width': 1.2 }));
    svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: H - 19, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: o.revealAnswer ? '#065f46' : '#0c4a6e' }, summaryText));
    return svg;
  }

  function buildNumberLineFormLines(problems) {
    var list = Array.isArray(problems) ? problems : [];
    var lines = list.map(function (p) {
      var ans = p.answerAscii;
      if (p.isFraction) {
        var den = p.unitDen || 4;
        var eNum = p.endNum;
        var fCands = [eNum + 1, eNum - 1, p.startNum - p.deltaNum, eNum + den, -eNum];
        var fDist = [];
        fCands.forEach(function (n) {
          var s = fmtFrac(n, den, true);
          if (s !== ans && fDist.indexOf(s) < 0 && fDist.length < 3) fDist.push(s);
        });
        while (fDist.length < 3) fDist.push(fmtFrac(eNum + fDist.length + 2, den, true));
        return 'Use a number line to solve ' + p.expr + '. | *' + ans + ' | ' + fDist.join(' | ');
      }
      var cands100 = [];
      if (p.isCountUp) {
        var diff100 = p.delta100;
        cands100.push(diff100 + 1000, diff100 - 1000, diff100 + 100, diff100 - 100);
      } else if (p.isInteger) {
        cands100.push(-p.end100); // wrong sign!
        cands100.push(p.start100 - p.delta100); // jumped wrong direction!
        cands100.push(-(Math.abs(p.start100) + p.mag100)); // added magnitudes & kept negative!
      } else if (p.isDecimal) {
        cands100.push(p.end100 + 100, p.end100 - 100, p.end100 + 10, p.end100 - 10);
      } else {
        cands100.push(p.end100 + 1000, p.end100 - 1000, p.end100 + 100, p.end100 - 100);
      }
      var distractors = [];
      for (var i = 0; i < cands100.length && distractors.length < 3; i++) {
        var s = fmtAscii100(cands100[i]);
        if (s !== ans && distractors.indexOf(s) < 0) distractors.push(s);
      }
      var step = p.isDecimal ? 20 : 200;
      while (distractors.length < 3) {
        var fb = fmtAscii100((p.isCountUp ? p.delta100 : p.end100) + step);
        if (fb !== ans && distractors.indexOf(fb) < 0) distractors.push(fb);
        step += (p.isDecimal ? 10 : 100);
      }
      var promptExpr = p.isCountUp ? p.expr : (fmtAscii100(p.start100) + ' ' + (p.rawOp === 'sub' ? '-' : (p.op === 'add' ? '+' : '-')) + ' ' + (p.negSecond ? ('(-' + fmtAscii100(p.mag100) + ')') : fmtAscii100(p.mag100)));
      return 'Use an open number line to solve ' + promptExpr + '. | *' + ans + ' | ' + distractors.join(' | ');
    });
    return mathDI ? mathDI.balanceAnswers(lines) : lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, "Number Line Quick Check"); }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Number Line Exit Ticket"); }

  function normalizeFirmUpStore(raw) {
    var base = { kind: FIRMUP_KIND, version: 1, moveOnDays: 2, items: {} };
    if (!raw || typeof raw !== 'object') return base;
    base.moveOnDays = Math.max(1, Math.min(3, Math.round(Number(raw.moveOnDays) || 2)));
    var src = raw.items && typeof raw.items === 'object' ? raw.items : {};
    Object.keys(src).forEach(function (k) {
      var r = src[k];
      if (!r || typeof r !== 'object') return;
      var p = analyzeNumberLine(r.raw || r.equation);
      if (!p) return;
      var days = Array.isArray(r.cleanDays) ? r.cleanDays.map(function (d) { return cleanStr(d, 20); }).filter(Boolean) : [];
      base.items[p.id] = {
        raw: p.raw,
        equation: p.expr,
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
      var p = analyzeNumberLine(r.raw);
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
        next.items[p.id] = { raw: p.raw, equation: p.expr, cleanDays: [], lastMiss: day, active: true };
      } else if (existing && existing.active) {
        if (existing.cleanDays.indexOf(day) < 0) existing.cleanDays.push(day);
        if (existing.cleanDays.length >= next.moveOnDays) existing.active = false;
      }
    });
    return next;
  }

  function createNumberLineSession(problems, opts) {
    var o = opts || {};
    var list = Array.isArray(problems) ? problems : [];
    var transferId = o.transferId || (o.markLastTransfer && list.length >= 2 ? list[list.length - 1].id : '');
    return mathDI.createModelSession(list, o, {
      model: 'predict', guided: 'jumps', control: 'jumps', showGuided: true,
      parseLearners: parseLearnerCodes, gap: RECHECK_GAP,
      transferId: transferId || undefined,
      startAtCheck: !!o.startAtCheck
    });
  }

  function csvCell(v) { return CORE.csvCell(v); }

  function buildNumberLineResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learners);
    var outcomes = Array.isArray(sum.outcomes) ? sum.outcomes : [];
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var duration = Math.max(1, Number(sum.durationSec) || 60);
    var title = cleanStr(o.title || 'Open Number Line Studio', 80);
    var baseSessId = 'numline-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'numline-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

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
          'alloflow-packet-result/1', sid, packetId, '1', 'number-line-studio', 'practice', code,
          started, finished, duration,
          idx + 1, 'manip_number_line-' + String(idx + 1).padStart(2, '0'), 'manip_number_line', 'Open Number Line Studio', '1',
          p.expr, p.tag,
          finalRight ? p.answerAscii : 'not_yet',
          finalRight ? '1' : '0',
          stGot ? '1' : '0',
          String(item.tries || 1),
          String(response ? response.timeMs : 0),
          'number_line_studio' + (response ? ';' + mathDI.supports(response) : ''),
          stGot ? '' : 'firm_up'
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildNumberLineWorksheetHtml(problems, opts) {
    var o = opts || {};
    var list = Array.isArray(problems) ? problems : [];
    var title = cleanStr(o.title || 'Open Number Line Worksheet', 100);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;

    var cards = list.map(function (p, i) {
      return '<div class="card">' +
        '<p class="prob"><strong>' + (i + 1) + '.</strong> &nbsp; <span class="eq">' + escHtml(p.expr) + ' = ______</span> &nbsp; <span class="tag">[' + escHtml(p.tag) + ']</span></p>' +
        '<div class="line-box"><span class="arrow">&larr;</span><span class="rule"></span><span class="arrow">&rarr;</span></div>' +
        '<p class="q">Mark your start point, draw friendly jumps (tens, wholes, or 0), and circle where you land.</p>' +
        '</div>';
    }).join('\n');

    var keys = list.map(function (p, i) {
      return '<li><strong>' + (i + 1) + '. ' + escHtml(p.equation) + '</strong> — ' + escHtml(p.jumpsText) + '</li>';
    }).join('\n');

    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] .card{border:2px solid #0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] .rule{border-bottom:2.5px dashed #D55E00}' +
        ':root[data-cvd-palette="okabe-ito"] .arrow{color:#0072B2}' +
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
      '.line-box{display:flex;align-items:flex-end;gap:4px;height:66px;margin:4px 0 8px}.rule{flex:1;border-bottom:2.2px solid #111;margin-bottom:6px}.arrow{font-weight:900;font-size:1.15rem}' +
      '.q{margin:0;font-size:.9rem;color:#333}.key{margin-top:24px;border-top:2px dashed #333;padding-top:12px;page-break-before:always}ol{padding-left:1.3rem}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,table,th,td,article,section,div{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div{border-color:#000;background:#fff;color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name(s):</strong> ' + escHtml(learners) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Adding moves right (&rarr;); subtracting moves left (&larr;).</p>\n' +
      cards + '\n' +
      '<div class="key"><h2>Teacher Key &amp; Landmark Jumps</h2><ol>\n' + keys + '\n</ol></div>\n' +
      '<p class="meta">AlloFlow Packets · Printable Open Number-Line Worksheet · Zero scripts · Zero AI.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function copyOrDownloadFormLines(doc, win, linesText, count, statusEl) {
    if (!linesText) {
      if (statusEl) statusEl.textContent = 'Enter at least one number-line problem first.';
      return;
    }
    var doneMsg = 'Copied ' + count + ' auto-graded Google Form questions — paste into Google Drive & Forms Delivery (packets-drive.html) to build a quiz.';
    copyTextOffline(doc, win, linesText, function () {
      if (statusEl) statusEl.textContent = doneMsg;
    }, function () {
      downloadBlob(doc, win, 'Packets-number-line-form-quiz-' + todayIso() + '.txt', linesText + '\n', 'text/plain;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded Google Form quiz lines (.txt) — paste into packets-drive.html.';
    });
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('nl-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var presetSel = $('nl-preset');
    var langSel = $('nl-home-lang');
    var firmUpStore = normalizeFirmUpStore(null);
    var session = null;
    var lastSummary = null;
    var activeTitle = PRESETS[0].title;
    var waitTimer = null;
    var pendingGroupMarks = {};
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('nl-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'nl-sr-status';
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
      var btn = $('nl-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('nl-cvd-toggle')) return $('nl-cvd-toggle');
      var host = ($('nl-board-toggle') && $('nl-board-toggle').parentNode) || $('nl-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'nl-cvd-toggle';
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
    extGrp.label = 'Extended decks (Negative operands, Fractions, Hundreds & Count-Up)';
    EXTENDED_PRESETS.forEach(function (p) {
      var opt = doc.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      extGrp.appendChild(opt);
    });
    presetSel.appendChild(extGrp);
    var customOpt = doc.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'Custom number-line problems (edit below)';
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

    function currentParseOpts() {
      return { countUp: !!($('nl-count-up') && $('nl-count-up').checked) };
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('nl-firmup-banner');
      if (!box) return;
      if (!active.length) { box.hidden = true; return; }
      box.hidden = false;
      $('nl-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' problem)' : ' problems)');
      $('nl-firmup-list').textContent = active.map(function (p) { return p.expr; }).join(' · ');
      if ($('nl-move-days')) $('nl-move-days').value = String(firmUpStore.moveOnDays || 2);
    }

    function updateProblemsHint() {
      var list = parseNumberLineLines($('nl-problems').value, currentParseOpts());
      $('nl-problems-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' number-line problem ready.' : ' number-line problems ready.'))
        : 'Enter lines like 28 + 15, 1.4 + 0.8, -3 + (-5), 4 - (-3), 1/2 + 3/4, 148 + 235, or 67 -> 82.';
    }

    function applyPreset(id) {
      var found = allPresets().find(function (p) { return p.id === id; });
      if (!found) return;
      activeTitle = found.title;
      $('nl-problems').value = found.lines.join('\n');
      updateProblemsHint();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') {
        applyPreset(presetSel.value);
        announce('Loaded preset: ' + activeTitle + '.');
      }
    });
    $('nl-problems').addEventListener('input', function () {
      presetSel.value = '__custom__';
      updateProblemsHint();
    });
    if ($('nl-count-up')) $('nl-count-up').addEventListener('change', updateProblemsHint);

    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && $('nl-custom-builder') && $('nl-gen-build') && $('nl-gen-next')) {
      var nlGenSeed = 20261218;
      var runNlGen = function (nextVar) {
        if (nextVar) nlGenSeed += 1;
        var res = diBuilder.buildNumberLineProblems({
          domain: $('nl-gen-domain') ? $('nl-gen-domain').value : 'friendly-ten',
          count: $('nl-gen-count') ? $('nl-gen-count').value : 6,
          seed: nlGenSeed
        });
        if (!res || !Array.isArray(res.lines) || !res.lines.length) {
          if ($('nl-gen-status')) $('nl-gen-status').textContent = 'Could not build problems with those settings.';
          return;
        }
        presetSel.value = '__custom__';
        activeTitle = 'Custom number-line set';
        $('nl-problems').value = res.lines.join('\n');
        $('nl-problems').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('nl-gen-status')) $('nl-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom number-line problems: ' + res.summary);
      };
      $('nl-gen-build').addEventListener('click', function () { nlGenSeed = 20261218; runNlGen(false); });
      $('nl-gen-next').addEventListener('click', function () { runNlGen(true); });
    }

    applyPreset(PRESETS[0].id);

    if (CORE && typeof CORE.applySharedStudioHash === 'function') {
      CORE.applySharedStudioHash(doc, win, {
        learnerInput: $('nl-learner'),
        presetSelect: presetSel,
        problemsInput: $('nl-problems'),
        problemJoin: '\n',
        langSelect: langSel,
        quickCheckbox: $('nl-quick-check'),
        statusEl: $('nl-setup-status'),
        setupHost: $('nl-setup'),
        doneHost: $('nl-done'),
        validateProblems: function (txt) {
          var list = parseNumberLineLines(txt, currentParseOpts());
          return { ok: list.length > 0, count: list.length };
        },
        onApplied: function (parsed) {
          if (parsed && parsed.problemsApplied) activeTitle = 'Carried Number-Line Problems';
          updateProblemsHint();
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
          rememberCheckbox: $('nl-remember-firmup'),
          moveDaysSelect: $('nl-move-days'),
          bannerEl: $('nl-firmup-banner'),
          clearBtn: $('nl-clear-firmup'),
          learnerInput: $('nl-learner'),
          statusEl: $('nl-setup-status'),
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
        if ($('nl-remember-firmup') && $('nl-remember-firmup').checked) win.localStorage.setItem(LOCAL_KEY, JSON.stringify(firmUpStore));
        else win.localStorage.removeItem(LOCAL_KEY);
      } catch (_) {}
    }

    $('nl-load-firmup').addEventListener('click', function () { $('nl-firmup-file').click(); });
    $('nl-firmup-file').addEventListener('change', function () {
      var f = $('nl-firmup-file').files && $('nl-firmup-file').files[0];
      $('nl-firmup-file').value = '';
      if (!f) return;
      var sh = typeof window !== 'undefined' ? window.AlloPacketStudioHelpers : null;
      var withinLimit = (sh && typeof sh.isFileWithinLimit === 'function')
        ? sh.isFileWithinLimit(f, 2 * 1024 * 1024)
        : (typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
      if (!withinLimit) { $('nl-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
      f.text().then(function (txt) {
        var parsed = safeParseJson(txt);
        if (!parsed || parsed.kind !== FIRMUP_KIND) {
          $('nl-setup-status').textContent = 'That file is not a Number-Line Studio firm-up (.json) file.';
          return;
        }
        if (firmUpCtrl) {
          firmUpCtrl.mergeImported(parsed);
        } else {
          firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
          persistFirmUpIfOptedIn();
          renderFirmUpBanner();
        }
        $('nl-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' waiting firm-up problem(s)).';
      }, function () { $('nl-setup-status').textContent = 'Could not read that firm-up file.'; });
    });

    function stopWaitTimer() {
      if (waitTimer) { clearInterval(waitTimer); waitTimer = null; }
      $('nl-wait-wrap').hidden = true;
      $('nl-wait-bar').value = 0;
    }
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopWaitTimer);

    function startWaitTimer() {
      stopWaitTimer();
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, 5000) : 5000;
      if (waitMs <= 0) { $('nl-wait-wrap').hidden = true; return; }
      var start = Date.now();
      $('nl-wait-wrap').hidden = false;
      $('nl-wait-bar').max = waitMs;
      $('nl-wait-bar').value = 0;
      waitTimer = setInterval(function () {
        var elapsed = Math.min(waitMs, Date.now() - start);
        $('nl-wait-bar').value = elapsed;
        if (elapsed >= waitMs) { clearInterval(waitTimer); waitTimer = null; }
      }, 100);
    }

    var nlCheckScaf = 0; // 0: start only, 1: benchmarks & ruler, 2: full jump arcs

    function resetGroupMarks() {
      pendingGroupMarks = {};
      nlCheckScaf = 0;
      if (!session) return;
      session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
    }

    function cycleNlScaffold() {
      if (!session || session.done()) return;
      var ph = session.phase();
      if (ph === 'check' && !session.revealed()) {
        nlCheckScaf = (nlCheckScaf + 1) % 3;
        if (nlCheckScaf > 0 && !session.jumpsShown()) session.toggleJumps();
        else if (nlCheckScaf === 0 && session.jumpsShown()) session.toggleJumps();
      } else {
        session.toggleJumps();
        nlCheckScaf = session.jumpsShown() ? 2 : 0;
      }
      renderLive();
    }

    function renderGroupChips(visible) {
      var grid = $('nl-group-marks');
      grid.replaceChildren();
      if (!visible || !session || session.learners().length <= 1) {
        grid.hidden = true;
        return;
      }
      grid.hidden = false;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'nl-student-chip';
        mathDI.groupButton(btn, code, pendingGroupMarks, session);
        grid.appendChild(btn);
      });
    }

    function renderBilingualBar(ph) {
      var bar = $('nl-bilingual-bar');
      var glossHost = $('nl-vocab-glossary');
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
      var line = ph === 'predict'
        ? (s.intro || s.directions_heading || pack.startLine || 'Decide whether to jump right or left.')
        : (ph === 'jumps' ? (s.show_worked_example || s.show_how || s.intro || 'Count each landmark jump together.')
          : (ph === 'fix' ? (s.try_again || s.missed || s.intro || 'Try again together.')
            : (s.intro_check || s.check || s.intro || 'Write where you land and explain your jumps.')));
      bar.textContent = (pack.nativeName ? pack.nativeName + ': ' : '') + line;
      if (glossHost && typeof win.AlloPacketStationBilingual.renderMathGlossaryPanel === 'function') {
        win.AlloPacketStationBilingual.renderMathGlossaryPanel(doc, glossHost, 'nl', code, { max: 8 });
      }
    }

    function mountMath(el, expr) {
      if (!el) return;
      if (CORE && typeof CORE.mountStudioMath === 'function') {
        CORE.mountStudioMath(doc, el, expr, langSel ? langSel.value : '');
      } else {
        el.textContent = String(expr == null ? '' : expr);
      }
    }

    var SHELL = (win && win.AlloPacketTeachStudioShell) || (typeof AlloPacketTeachStudioShell !== 'undefined' ? AlloPacketTeachStudioShell : null);
    var shellRecovery = null;
    var visualShield = null;
    var nlChipsMode = false;
    var nlSteppedJumps = -1;
    var nlCanceledPairs = Object.create(null);
    var nlLastProbId = '';
    if ($('nl-visual')) {
      var handleNlInteract = function (el) {
        if (!session || session.done() || !el) return;
        if (el.hasAttribute('data-nl-zero-pair')) {
          var zp = el.getAttribute('data-nl-zero-pair');
          nlCanceledPairs[zp] = !nlCanceledPairs[zp];
          if (session.phase() === 'check' && !session.revealed() && typeof session.noteHint === 'function') session.noteHint();
          renderLive();
        } else if (el.hasAttribute('data-nl-jump')) {
          var jIdx = Number(el.getAttribute('data-nl-jump'));
          var cur = session.current();
          var totalJ = (cur && cur.entry && cur.entry.jumps) ? cur.entry.jumps.length : 1;
          if (nlSteppedJumps < 0) nlSteppedJumps = 1;
          else nlSteppedJumps = (jIdx + 1 <= nlSteppedJumps && nlSteppedJumps < totalJ) ? (nlSteppedJumps + 1) : ((jIdx + 1) % (totalJ + 1) || totalJ);
          if (session.phase() === 'check' && !session.revealed() && typeof session.noteHint === 'function') session.noteHint();
          renderLive();
        }
      };
      $('nl-visual').addEventListener('click', function (ev) {
        var tgt = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-nl-jump],[data-nl-zero-pair],[data-nl-chips-toggle]') : null;
        if (!tgt) return;
        if (tgt.hasAttribute('data-nl-chips-toggle')) {
          nlChipsMode = !nlChipsMode;
          renderLive();
        } else {
          handleNlInteract(tgt);
        }
      });
      $('nl-visual').addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        var tgt = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-nl-jump],[data-nl-zero-pair]') : null;
        if (tgt) { ev.preventDefault(); handleNlInteract(tgt); }
      });
    }
    function renderLive() {
      if (!session) return;
      if (session.done()) { finishSession(); return; }
      var item = session.current();
      var prob = item.entry;
      var ph = session.phase();
      var rev = session.revealed();
      if (shellRecovery) shellRecovery.save({ prefix: 'nl', title: activeTitle, preset: $('nl-preset') ? $('nl-preset').value : '', itemsText: $('nl-problems') ? $('nl-problems').value : '', index: typeof session.index === 'function' ? session.index() : 0, total: typeof session.total === 'function' ? session.total() : (typeof session.queue === 'function' ? session.queue().length : 0), phase: ph });
      if (visualShield) visualShield.sync({ inCheckPhase: ph === 'check', revealed: rev, hintShown: typeof session.hintShown === 'function' ? session.hintShown() : false });
      var independent = ph === 'check' && !rev && !session.hintShown() && nlCheckScaf === 0;
      var showJ = session.jumpsShown();
      var isMulti = session.learners().length > 1;

      $('nl-progress').textContent = (session.turnIndex() + 1) + ' of ' + session.totalTurns();
      $('nl-tag').textContent = item.isTransfer && ph === 'check' ? 'Near-transfer check'
        : (independent && !item.isRecheck && !item.isFirmUp ? 'Your turn' : item.isRecheck ? 'Delayed return' : (item.isFirmUp ? '1-min firm-up' : prob.tag));
      mountMath($('nl-expr-text'), prob.expr);

      var ansBox = $('nl-ans-box');
      if (rev) mountMath(ansBox, prob.answerText);
      else ansBox.textContent = '?';
      ansBox.classList.toggle('nl-ans-revealed', rev);

      $('nl-cue-box').hidden = independent;
      $('nl-cue-box').textContent = independent ? '' : rev ? (prob.jumpsText + ' → ' + prob.equation) : prob.cue;

      var svgStage = (ph === 'check' && !rev)
        ? (nlCheckScaf === 2 ? 'jumps' : (nlCheckScaf === 1 ? 'benchmarks' : 'start'))
        : (showJ ? 'jumps' : 'start');
      if (nlLastProbId !== prob.id) {
        nlLastProbId = prob.id;
        nlSteppedJumps = -1;
        nlCanceledPairs = Object.create(null);
        if (!prob.isInteger) nlChipsMode = false;
      }
      var visWrap = $('nl-visual');
      var wasDisclosureOpen = !!(visWrap && visWrap.querySelector('details.math-model-table-disclosure[open]'));
      visWrap.replaceChildren();
      visWrap.appendChild(buildNumberLineSvg(doc, prob, showJ ? 'jumps' : 'start', { revealAnswer: rev, independent: independent }));
      var nlDisc = buildNumberLineTableDisclosure(doc, prob, showJ, rev, independent);
      if (nlDisc) {
        if (wasDisclosureOpen) nlDisc.open = true;
        visWrap.appendChild(nlDisc);
      }

      renderBilingualBar(ph);
      $('nl-correction').hidden = ph !== 'fix';
      if ($('nl-undo')) $('nl-undo').hidden = !session.canUndo();

      var jBtn = $('nl-toggle-jumps');
      jBtn.hidden = !(ph === 'predict' || ph === 'jumps' || ph === 'check');
      jBtn.textContent = (ph === 'check' && !rev)
        ? (nlCheckScaf === 0 ? 'Show benchmarks & ruler (V)' : (nlCheckScaf === 1 ? 'Show jump arcs (V)' : 'Reset to start point (V)'))
        : (showJ ? 'Hide jump arcs (V)' : 'Show jump arcs (V)');

      if (ph === 'predict') {
        stopWaitTimer(); renderGroupChips(false);
        $('nl-step-label').textContent = 'Step 1 · Predict Direction & Landmark (I do)';
        $('nl-prompt').textContent = 'Ask: Do we jump right (+) or left (−)? Will we cross a friendly ten, a whole number, or zero?';
        $('nl-next-phase').hidden = false; $('nl-next-phase').textContent = 'Model jump arcs on number line (Space)';
        $('nl-reveal').hidden = true; $('nl-got-it').hidden = true; $('nl-not-yet').hidden = true;
        $('nl-save-group-turn').hidden = true;
      } else if (ph === 'jumps') {
        stopWaitTimer(); renderGroupChips(false);
        $('nl-step-label').textContent = 'Step 2 · Trace Landmark Jump Arcs (We do)';
        $('nl-prompt').textContent = 'Trace every jump arc together — notice how jumping to the friendly ten, whole, or 0 makes the rest easy!';
        $('nl-next-phase').hidden = false; $('nl-next-phase').textContent = 'Solve on boards (Space)';
        $('nl-reveal').hidden = true; $('nl-got-it').hidden = true; $('nl-not-yet').hidden = true;
        $('nl-save-group-turn').hidden = true;
      } else if (ph === 'check') {
        $('nl-step-label').textContent = item.isRecheck ? 'Delayed return · Land & Explain (You do)' : 'Step 3 · Sketch Jumps & Land (You do)';
        $('nl-prompt').textContent = rev ? 'Landing value revealed. Mark Got it or Not yet.' : 'Students write the landing number on boards and explain their jumps.';
        $('nl-next-phase').hidden = true;
        $('nl-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('nl-got-it').hidden = false; $('nl-got-it').textContent = 'All Got it (G)';
          $('nl-not-yet').hidden = true;
          $('nl-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('nl-got-it').hidden = false; $('nl-got-it').textContent = 'Got it (G)';
          $('nl-not-yet').hidden = false;
          $('nl-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('nl-step-label').textContent = 'Correction · Fix a direction or jump error right away';
        $('nl-prompt').textContent = 'Point to the start dot, confirm direction, and step through each landmark jump together.';
        $('nl-fix-jumps').textContent = prob.jumpsText;
        mountMath($('nl-fix-equation'), prob.equation);
        $('nl-next-phase').hidden = true; $('nl-reveal').hidden = true;
        $('nl-got-it').hidden = true; $('nl-not-yet').hidden = true;
        $('nl-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'nl', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
      if (shellRecovery) shellRecovery.clear();
      doc.body.classList.remove('nl-board-mode');
      if ($('nl-board-toggle')) $('nl-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      if (mathDI) mathDI.renderEvidence(doc, 'nl', lastSummary);
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('nl-live').hidden = true;
      $('nl-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('nl-done'), { block: 'start' });
      var total = lastSummary.outcomes.length;
      $('nl-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' number-line problem' : ' number-line problems') + ' (' + activeTitle + '). Save the CSV for Add up results, print the open number-line worksheet, or launch Google Form Builder.';
      announce('Open number-line lesson complete. Taught ' + total + (total === 1 ? ' problem.' : ' problems.'));
      var stats = $('nl-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Corrected on return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'nl-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('nl-still-box').hidden = false;
        $('nl-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.entry.expr; }).join(' · ');
      } else {
        $('nl-still-box').hidden = true;
      }
      if ($('nl-done-lesson-block')) {
        $('nl-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('nl-done-secondary')) {
        $('nl-done-secondary').setAttribute('href', buildSecondaryMathHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('nl-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('nl-group-breakdown'), lastSummary, {
          studioPage: 'packets-number-line-teach.html',
          labelOf: function (e) { return e ? (e.expr || e.raw || '') : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Number-Line Exit Ticket', buildNumberLineFormLines(entries)); }
        });
      }
      $('nl-done-status').textContent = '';
    }

    $('nl-start').addEventListener('click', function () {
      var list = parseNumberLineLines($('nl-problems').value, currentParseOpts());
      var useFirmUp = $('nl-include-firmup') && $('nl-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!list.length && !useFirmUp.length) {
        $('nl-setup-status').textContent = 'Enter at least one problem (e.g., 28 + 15, 1.4 + 0.8, -3 + (-5), or 1/2 + 3/4) first.';
        return;
      }
      var sel = allPresets().find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Open Number Line';
      var quickCheck = !!($('nl-quick-check') && $('nl-quick-check').checked);
      var markTransfer = !!($('nl-transfer-last') && $('nl-transfer-last').checked && list.length >= 2);
      session = createNumberLineSession(list, {
        firmUpEntries: useFirmUp,
        firmUpStore: firmUpStore,
        day: todayIso(),
        learners: parseLearnerCodes($('nl-learner').value),
        startAtCheck: quickCheck,
        markLastTransfer: markTransfer
      });
      resetGroupMarks();
      $('nl-setup-status').textContent = '';
      $('nl-setup').hidden = true;
      $('nl-done').hidden = true;
      $('nl-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('nl-live'), { block: 'start' });
      announce('Started live open number-line lesson: ' + activeTitle + '.');
    });

    function downloadSheet(list, statusEl) {
      var entries = list && list.length ? list : parseNumberLineLines($('nl-problems').value, currentParseOpts());
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var html = buildNumberLineWorksheetHtml(entries, { title: activeTitle, learners: $('nl-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-open-number-line-worksheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (printable open number-line worksheet & key).';
      announce('Downloaded printable open number-line worksheet ' + name + '.');
    }
    $('nl-print-sheet').addEventListener('click', function () { downloadSheet(null, $('nl-setup-status')); });
    $('nl-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('nl-done-status')); });
    function downloadDocx(list, statusEl) {
      var entries = list && list.length ? list : parseNumberLineLines($('nl-problems').value, currentParseOpts());
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      if (!CORE || typeof CORE.downloadStudioVisualDocx !== 'function') {
        if (statusEl) statusEl.textContent = 'Word (.docx) export is unavailable on this page.';
        return;
      }
      CORE.downloadStudioVisualDocx({
        doc: doc,
        win: win,
        studioKey: 'nl',
        studioLabel: 'Open Number Lines, Integers & Decimals',
        title: activeTitle,
        learners: $('nl-learner') ? $('nl-learner').value : '',
        homeLang: langSel ? String(langSel.value || '') : '',
        stationBilingual: win.AlloPacketStationBilingual,
        workspaceType: 'number_line',
        directions: 'Mark the start value, sketch landmark jumps (tens, wholes, or zero), and label the landing point.',
        bigIdea: 'Bridging to friendly landmarks makes whole-number, decimal, fraction, and signed-integer jumps transparent.',
        items: entries.map(function (p) {
          return {
            prompt: 'Use the open number line to solve: ' + p.expr,
            expression: p.expr,
            answer: p.answerText,
            note: p.jumpsText + ' → ' + p.equation,
            svgEl: buildNumberLineSvg(doc, p, 'benchmarks', { revealAnswer: false }),
            imageAlt: 'Open number line for ' + p.expr,
            workspaceType: 'number_line'
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('nl-download-docx')) $('nl-download-docx').addEventListener('click', function () { downloadDocx(null, $('nl-setup-status')); });
    if ($('nl-done-docx')) $('nl-done-docx').addEventListener('click', function () { downloadDocx(lastSummary && lastSummary.taughtEntries, $('nl-done-status')); });
    function downloadVisualPractice(list, statusEl) {
      var entries = list && list.length ? list : parseNumberLineLines($('nl-problems').value, currentParseOpts());
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var vp = win.AlloPacketMathVisualPractice;
      if (!vp || typeof vp.downloadPracticeHtml !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline visual practice builder is unavailable on this page.';
        return;
      }
      var langCode = langSel ? String(langSel.value || '') : '';
      var res = vp.downloadPracticeHtml(doc, win, {
        prefix: 'nl',
        studioTitle: 'Open Number Lines, Integers & Decimals',
        title: activeTitle + ' — Visual Practice',
        learners: parseLearnerCodes($('nl-learner') ? $('nl-learner').value : ''),
        homeLang: langCode,
        stationBilingual: win.AlloPacketStationBilingual,
        items: entries.map(function (p, i) {
          var promptSvg = vp.svgToStaticMarkup(buildNumberLineSvg(doc, p, 'benchmarks', { revealAnswer: false }));
          var hintSvg = vp.svgToStaticMarkup(buildNumberLineSvg(doc, p, 'jumps', { revealAnswer: false }));
          return {
            id: 'nl-vp-' + (i + 1),
            prompt: 'Use the open number line to solve: ' + p.expr,
            word: p.expr,
            target: p.answerAscii,
            acceptedAnswers: p.answerText !== p.answerAscii ? [p.answerText, p.answerAscii] : [p.answerAscii],
            answerKind: p.isFraction ? 'fraction' : 'number',
            inputMode: 'constructed',
            svgPrompt: promptSvg,
            svgHint: hintSvg,
            hintText: p.cue,
            solutionText: p.jumpsText + ' → ' + p.equation,
            tag: p.tag
          };
        })
      });
      if (statusEl) statusEl.textContent = res && res.ok ? ('Downloaded ' + res.fileName + ' (offline interactive visual number-line practice).') : 'Could not download offline visual practice.';
    }
    if ($('nl-visual-practice')) $('nl-visual-practice').addEventListener('click', function () { downloadVisualPractice(null, $('nl-setup-status')); });
    if ($('nl-done-visual-practice')) $('nl-done-visual-practice').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      downloadVisualPractice(missed || (lastSummary && lastSummary.taughtEntries), $('nl-done-status'));
    });
    function downloadQuickCheck(list, statusEl) {
      var entries = list && list.length ? list : parseNumberLineLines($('nl-problems').value, currentParseOpts());
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      if (!CORE || typeof CORE.downloadStudioQuickCheck !== 'function') {
        if (statusEl) statusEl.textContent = 'Offline Student Exit Check builder is unavailable on this page.';
        return;
      }
      var langCode = langSel ? String(langSel.value || '') : '';
      return CORE.downloadStudioQuickCheck({
        doc: doc,
        win: win,
        prefix: 'nl',
        studioTitle: 'Open Number Lines, Integers & Decimals',
        title: activeTitle + ' — Student Exit Check',
        maxItems: 5,
        learners: parseLearnerCodes($('nl-learner') ? $('nl-learner').value : ''),
        homeLang: langCode,
        stationBilingual: win.AlloPacketStationBilingual,
        mathRender: win.AlloPacketMathRender,
        items: entries.slice(0, 5).map(function (p, i) {
          return {
            id: 'nl-chk-' + (i + 1),
            prompt: 'Use the open number line to solve: ' + p.expr,
            word: p.expr,
            target: p.answerAscii,
            acceptedAnswers: p.answerText !== p.answerAscii ? [p.answerText, p.answerAscii] : [p.answerAscii],
            answerKind: p.isFraction ? 'fraction' : 'number',
            svgEl: buildNumberLineSvg(doc, p, 'benchmarks', { revealAnswer: false }),
            tag: p.tag
          };
        }),
        statusEl: statusEl
      });
    }
    if ($('nl-exit-check')) $('nl-exit-check').addEventListener('click', function () { downloadQuickCheck(null, $('nl-setup-status')); });
    if ($('nl-done-exit-check')) $('nl-done-exit-check').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      downloadQuickCheck(missed || (lastSummary && lastSummary.taughtEntries), $('nl-done-status'));
    });
    if ($('nl-done-family-note')) {
      $('nl-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseNumberLineLines($('nl-problems').value, currentParseOpts());
        var name = 'Packets-number-line-family-note-' + todayIso() + '.html';
        var langCode = langSel ? String(langSel.value || '') : '';
        var vocabTip = '';
        if (langCode && win.AlloPacketStationBilingual && typeof win.AlloPacketStationBilingual.getMathGlossary === 'function') {
          var g = win.AlloPacketStationBilingual.getMathGlossary('nl', langCode);
          if (g && g.terms && g.terms.length) {
            vocabTip = ' Key words (' + g.nativeName + '): ' + g.terms.slice(0, 3).map(function (t) { return t.term + ' = ' + t.translation; }).join(', ') + '.';
          }
        }
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Open Number Lines, Integers & Decimals',
          topicKey: 'nl',
          items: entries.map(function (p) { return { primary: p.equation, secondary: p.jumpsText }; }),
          homeTip: 'Ask your child which direction (+ right or − left) they jumped first and what friendly landmark (ten, whole, or 0) they landed on!' + vocabTip,
          homeLang: langCode,
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('nl-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }

    function openDriveForm(list, statusEl) {
      var entries = list && list.length ? list : parseNumberLineLines($('nl-problems').value);
      var href = buildDriveFormHandoffHref(activeTitle + ' Quick Check', buildNumberLineFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('nl-open-form-drive')) $('nl-open-form-drive').addEventListener('click', function () { openDriveForm(null, $('nl-setup-status')); });
    if ($('nl-done-open-form')) $('nl-done-open-form').addEventListener('click', function () { openDriveForm(lastSummary && lastSummary.taughtEntries, $('nl-done-status')); });
    function openOfflineQuiz(list, statusEl, suffix) {
      var entries = list && list.length ? list : parseNumberLineLines($('nl-problems').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), buildNumberLineFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('nl-open-offline-quiz')) $('nl-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('nl-setup-status'), ' Exit Ticket'); });
    if ($('nl-done-offline-quiz')) $('nl-done-offline-quiz').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('nl-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
    });

    $('nl-copy-form-lines').addEventListener('click', function () {
      var list = parseNumberLineLines($('nl-problems').value);
      copyOrDownloadFormLines(doc, win, buildNumberLineFormLines(list), list.length, $('nl-setup-status'));
    });
    $('nl-done-copy-form').addEventListener('click', function () {
      var list = lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length
        ? lastSummary.taughtEntries : parseNumberLineLines($('nl-problems').value);
      copyOrDownloadFormLines(doc, win, buildNumberLineFormLines(list), list.length, $('nl-done-status'));
    });

    $('nl-toggle-jumps').addEventListener('click', cycleNlScaffold);
    $('nl-next-phase').addEventListener('click', function () {
      if (!session) return;
      var nextPh = session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Moved to ' + (nextPh === 'jumps' ? 'Step 2: Trace landmark jump arcs.' : (nextPh === 'check' ? 'Step 3: Sketch jumps and land.' : 'next step.')));
    });
    $('nl-reveal').addEventListener('click', function () {
      if (!session) return;
      session.reveal();
      var cur = session.current();
      renderLive();
      announce(cur && cur.entry ? ('Revealed landing point: ' + cur.entry.equation + '.') : 'Revealed landing point.');
    });
    $('nl-got-it').addEventListener('click', function () {
      if (!session) return;
      session.mark(true);
      resetGroupMarks();
      renderLive();
      announce('Marked Got it.');
    });
    $('nl-not-yet').addEventListener('click', function () {
      if (!session) return;
      session.mark(false);
      resetGroupMarks();
      renderLive();
      announce('Marked Not yet. Review jump arcs.');
    });
    $('nl-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks);
      resetGroupMarks();
      renderLive();
      announce('Recorded small-group marks.');
    });
    $('nl-fix-continue').addEventListener('click', function () {
      if (!session) return;
      session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Continuing to next problem.');
    });
    if ($('nl-undo')) {
      $('nl-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('nl-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('nl-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('nl-board-mode');
      $('nl-live').hidden = true; $('nl-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('nl-setup'), { block: 'start' });
      announce('Returned to number-line setup.');
    });
    $('nl-teach-again').addEventListener('click', function () {
      $('nl-done').hidden = true; $('nl-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('nl-setup'), { block: 'start' });
      announce('Ready to choose another number-line deck.');
    });
    if ($('nl-reteach-missed')) {
      $('nl-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createNumberLineSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('nl-learner').value)
        });
        resetGroupMarks();
        $('nl-done').hidden = true;
        $('nl-setup').hidden = true;
        $('nl-live').hidden = false;
        renderLive();
        scrollIntoViewRespectingMotion(win, $('nl-live'), { block: 'start' });
        announce('Started re-teach session for ' + missedEntries.length + ' missed problem(s).');
      });
    }
    CORE.mountShortcutToggle(doc, $('nl-board-toggle') && $('nl-board-toggle').parentNode, { toggleId: 'nl-board-toggle' });
    $('nl-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('nl-board-mode');
      $('nl-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('nl-text-size')) {
      $('nl-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('nl-text-lg');
        $('nl-text-size').setAttribute('aria-pressed', String(on));
        $('nl-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    CORE.wireStudioShortcuts(doc, {
      prefix: 'nl',
      checkPhase: 'check',
      advancePhases: ['predict', 'jumps', 'fix'],
      getSession: function () { return session; },
      getPendingMarks: function () { return pendingGroupMarks; },
      renderLive: renderLive,
      onAfterUndo: function () { resetGroupMarks(); renderLive(); announce('Undid last mark.'); },
      onAdvance: function () { session.advancePhase(); resetGroupMarks(); renderLive(); },
      onMarked: function () { resetGroupMarks(); renderLive(); },
      onKey: function (k, ph, ev) {
        if (k === 'v' && ph === 'check' && session && !session.revealed() && visualShield && visualShield.isHidden()) { ev.preventDefault(); visualShield.toggle(); return true; }
        if (k === 'v' && (ph === 'predict' || ph === 'jumps' || ph === 'check')) { ev.preventDefault(); cycleNlScaffold(); return true; }
        return false;
      }
    });

    function currentCsv() { return buildNumberLineResultCsv(lastSummary, { title: activeTitle }); }
    $('nl-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-open-number-line-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('nl-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved number-line results CSV ' + name + '.');
    });
    $('nl-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-open-number-line-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('nl-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-open-number-line-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('nl-save-firmup').addEventListener('click', function () {
      var name = 'Packets-numline-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('nl-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problems).';
    });
    if (SHELL) {
      shellRecovery = SHELL.createSessionRecovery('alloflow-teach-recovery/nl', {
        doc: doc,
        hostEl: $('nl-setup'),
        restore: function (snap) {
          if (snap.preset && $('nl-preset')) $('nl-preset').value = snap.preset;
          if (snap.itemsText && $('nl-problems')) $('nl-problems').value = snap.itemsText;
          if ($('nl-start')) $('nl-start').click();
        }
      });
      shellRecovery.mountPrompt($('nl-setup'), doc);
      SHELL.wireCopyRecapButton(doc, 'nl-copy-summary', function () { return lastSummary ? SHELL.buildDefaultRecapText(lastSummary, { title: activeTitle + ' — Recap', date: todayIso() }) : ''; }, 'nl-done-status');
      visualShield = SHELL.wireAntiSpoilerVisualShield(doc, { prefix: 'nl', visualElId: 'nl-visual', isCheckPhase: function () { return !!(session && session.phase() === 'check'); }, isRevealed: function () { return !!(session && session.revealed()); }, onToggle: function () { if (session && !(typeof session.isDone === 'function' ? session.isDone() : session.done())) renderLive(); } });
    }
  }

  function buildLessonBlockHandoffHref(learners) { return CORE.buildLessonBlockHandoffHref("number_line_20", learners); }

  function buildNumberLineTableDisclosure(doc, prob, showJumps, revealAnswer, independent) {
    var d = doc || (typeof document === 'object' ? document : null);
    if (!d || typeof d.createElement !== 'function' || !prob) return null;
    var startStr = fmt100(prob.start100);
    var dirStr = prob.op === 'add' ? 'Right (adding)' : 'Left (subtracting)';
    var nlRows = [['Start', startStr, 'Starting point']];
    if (showJumps && !independent && Array.isArray(prob.jumps)) {
      prob.jumps.forEach(function (jp, idx) {
        var isLast = idx === prob.jumps.length - 1;
        var posTxt = (isLast && !revealAnswer) ? 'Landing point (?)' : ('Land on ' + fmt100(jp.to100));
        nlRows.push(['Jump ' + (idx + 1), jp.label, posTxt + (jp.note ? (' (' + jp.note + ')') : '')]);
      });
    } else {
      nlRows.push(['Move', (prob.op === 'add' ? '+' : '\u2212') + fmt100(Math.abs(prob.delta100)), dirStr]);
    }
    if (revealAnswer) {
      nlRows.push(['Landing value', prob.answerText, 'Final position']);
    }
    var spec = {
      kind: 'number-line',
      caption: 'Open number line table for ' + prob.expr,
      summary: 'Open number line starting at ' + startStr + ', moving ' + dirStr.toLowerCase() +
        (revealAnswer ? (', landing on ' + prob.answerText + '.') : '.'),
      headers: ['Step', 'Value / Jump', 'Position'],
      rows: nlRows
    };
    var renderer = (typeof window === 'object' && window && window.AlloPacketMathRender)
      || (typeof globalThis === 'object' && globalThis && globalThis.AlloPacketMathRender);
    if (renderer && typeof renderer.createVisualModelDisclosure === 'function') {
      return renderer.createVisualModelDisclosure(d, spec);
    }
    var details = d.createElement('details');
    details.className = 'math-model-table-disclosure';
    details.setAttribute('data-model-kind', 'number-line');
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
    spec.headers.forEach(function (h) {
      var th = d.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = h;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    table.appendChild(thead);
    var tbody = d.createElement('tbody');
    spec.rows.forEach(function (r) {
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
    fmt100: fmt100,
    buildNumberLineJumps: buildNumberLineJumps,
    analyzeNumberLine: analyzeNumberLine,
    parseNumberLineLines: parseNumberLineLines,
    buildNumberLineSvg: buildNumberLineSvg,
    buildNumberLineTableDisclosure: buildNumberLineTableDisclosure,
    buildNumberLineFormLines: buildNumberLineFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    buildSecondaryMathHandoffHref: buildSecondaryMathHandoffHref,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createNumberLineSession: createNumberLineSession,
    buildNumberLineResultCsv: buildNumberLineResultCsv,
    buildNumberLineWorksheetHtml: buildNumberLineWorksheetHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketNumberLineTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
