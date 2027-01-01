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

    // 3. Whole numbers: tens jump, then bridge to friendly ten, then ones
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

  function analyzeNumberLine(rawLine) {
    var line = cleanStr(rawLine, 80).replace(/−/g, '-');
    var m = /^(-?\d+(?:\.\d{1,2})?)\s*([+-])\s*(\d+(?:\.\d{1,2})?)(?:\s*=.*)?$/.exec(line);
    if (!m) return null;
    var aNum = Number(m[1]);
    var op = m[2] === '-' ? 'sub' : 'add';
    var bNum = Number(m[3]);
    if (!Number.isFinite(aNum) || !Number.isFinite(bNum) || bNum <= 0) return null;
    if (Math.abs(aNum) > 200 || bNum > 200) return null;

    var start100 = Math.round(aNum * 100);
    var mag100 = Math.round(bNum * 100);
    var delta100 = op === 'add' ? mag100 : -mag100;
    var end100 = start100 + delta100;
    if (Math.abs(end100) > 30000) return null;

    var isDecimal = (start100 % 100 !== 0) || (mag100 % 100 !== 0);
    var isInteger = start100 < 0 || end100 < 0;
    var crossesZero = (start100 < 0 && end100 > 0) || (start100 > 0 && end100 < 0);
    var jumps = buildNumberLineJumps(start100, delta100, isDecimal);
    var opSym = op === 'add' ? '+' : '−';
    var expr = fmt100(start100) + ' ' + opSym + ' ' + fmt100(mag100);
    var equation = expr + ' = ' + fmt100(end100);
    var id = fmtAscii100(start100) + (op === 'add' ? '+' : '-') + fmtAscii100(mag100);

    var tag = crossesZero
      ? 'Signed Integers (Crosses 0!)'
      : (isInteger ? 'Signed Integers' : (isDecimal ? 'Decimals on a Number Line' : 'Friendly-Ten Open Number Line'));

    var dirWord = op === 'add' ? 'RIGHT (→)' : 'LEFT (←)';
    var cue = crossesZero
      ? ('Start at ' + fmt100(start100) + ' and move ' + dirWord + '. Jump to 0 first (' + jumps[0].label + '), then see how far past 0 you land!')
      : (isDecimal
        ? ('Start at ' + fmt100(start100) + ' and move ' + dirWord + ' by ' + fmt100(mag100) + '. Bridge to the nearest friendly whole first!')
        : ('Start at ' + fmt100(start100) + ' and move ' + dirWord + ' by ' + fmt100(mag100) + '. Jump tens first, then bridge to a friendly ten!'));

    var jumpsText = jumps.map(function (j) { return fmt100(j.from100) + ' (' + j.label + ') → ' + fmt100(j.to100); }).join(' · ');

    return {
      id: id,
      raw: line,
      start100: start100,
      mag100: mag100,
      delta100: delta100,
      end100: end100,
      op: op,
      opSym: opSym,
      isDecimal: isDecimal,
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

  function parseNumberLineLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_PROBLEMS; i++) {
      var p = analyzeNumberLine(lines[i]);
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
    var revealAnswer = !!o.revealAnswer;
    var cvd = isCvdActive(doc, o);
    var W = 640, H = 248;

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
    var dirTxt = prob.op === 'add' ? 'Adding → move RIGHT along the number line' : 'Subtracting ← move LEFT along the number line';
    var dirColor = cvd ? (prob.op === 'add' ? OKABE_ITO.blue : OKABE_ITO.vermillion) : (prob.op === 'add' ? '#047857' : '#b91c1c');
    if (!o.independent) svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: 26, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: dirColor }, dirTxt));

    // Main horizontal axis with left/right arrowheads
    svg.appendChild(svgEl(doc, 'line', { x1: lx1 - 12, y1: ly, x2: lx2 + 12, y2: ly, stroke: '#0f172a', 'stroke-width': 3 }));
    svg.appendChild(svgEl(doc, 'polygon', { points: (lx1 - 18) + ',' + ly + ' ' + (lx1 - 6) + ',' + (ly - 6) + ' ' + (lx1 - 6) + ',' + (ly + 6), fill: '#0f172a' }));
    svg.appendChild(svgEl(doc, 'polygon', { points: (lx2 + 18) + ',' + ly + ' ' + (lx2 + 6) + ',' + (ly - 6) + ' ' + (lx2 + 6) + ',' + (ly + 6), fill: '#0f172a' }));

    // Highlight Zero benchmark whenever 0 lies on the line!
    if (!o.independent && lo < 0 && hi > 0) {
      var zx = xOf(0);
      svg.appendChild(svgEl(doc, 'line', { x1: zx.toFixed(1), y1: ly - 64, x2: zx.toFixed(1), y2: ly + 14, stroke: cvd ? OKABE_ITO.orange : '#d97706', 'stroke-width': cvd ? 2.6 : 2.2, 'stroke-dasharray': '5 3' }));
      svg.appendChild(svgEl(doc, 'rect', { x: (zx - 14).toFixed(1), y: ly + 18, width: 28, height: 22, rx: 6, fill: cvd ? '#FFF4D6' : '#fef3c7', stroke: cvd ? OKABE_ITO.orange : '#d97706', 'stroke-width': cvd ? 1.8 : 1.2 }));
      svg.appendChild(svgEl(doc, 'text', { x: zx.toFixed(1), y: ly + 33, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: cvd ? '#111111' : '#78350f' }, '0'));
    }

    // Start marker
    var sx = o.independent ? W / 2 : xOf(prob.start100);
    svg.appendChild(svgEl(doc, 'circle', { cx: sx.toFixed(1), cy: ly, r: 6.5, fill: cvd ? OKABE_ITO.blue : '#124e45', stroke: '#ffffff', 'stroke-width': 2 }));
    svg.appendChild(svgEl(doc, 'text', { x: sx.toFixed(1), y: ly + 26, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 900, fill: cvd ? OKABE_ITO.blue : '#124e45' }, fmt100(prob.start100)));
    svg.appendChild(svgEl(doc, 'text', { x: sx.toFixed(1), y: ly + 42, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#475569' }, 'Start'));

    if (o.independent) return svg;
    if (showJumps && prob.jumps.length) {
      var arcColor = dirColor;
      prob.jumps.forEach(function (j, idx) {
        var xA = xOf(j.from100);
        var xB = xOf(j.to100);
        var mid = (xA + xB) / 2;
        var spanPx = Math.abs(xB - xA);
        var arcH = Math.max(38, Math.min(72, spanPx * 0.32 + 28));
        var ctrlY = ly - arcH;
        var d = 'M ' + xA.toFixed(1) + ' ' + (ly - 4) + ' Q ' + mid.toFixed(1) + ' ' + ctrlY.toFixed(1) + ' ' + xB.toFixed(1) + ' ' + (ly - 4);
        var pathAttrs = { d: d, fill: 'none', stroke: arcColor, 'stroke-width': cvd ? 3.4 : 3 };
        if (cvd) {
          if (prob.op === 'sub') pathAttrs['stroke-dasharray'] = '7 3';
          else if (idx % 2 === 1) pathAttrs['stroke-dasharray'] = '10 2.5';
        }
        svg.appendChild(svgEl(doc, 'path', pathAttrs));

        // Jump delta pill at peak
        var labelY = ly - arcH * 0.56 - 10;
        svg.appendChild(svgEl(doc, 'text', { x: mid.toFixed(1), y: labelY.toFixed(1), 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: arcColor }, j.label));

        // Landing dot & label
        var isLast = idx === prob.jumps.length - 1;
        var dotFill = cvd
          ? (isLast ? (revealAnswer ? OKABE_ITO.green : OKABE_ITO.purple) : arcColor)
          : (isLast ? (revealAnswer ? '#047857' : '#1d4ed8') : arcColor);
        var dotAttrs = { cx: xB.toFixed(1), cy: ly, r: isLast ? 6.5 : 5, fill: dotFill };
        if (cvd && isLast) {
          dotAttrs.stroke = '#0f172a';
          dotAttrs['stroke-width'] = 2;
          if (!revealAnswer) dotAttrs['stroke-dasharray'] = '3 1.5';
        }
        svg.appendChild(svgEl(doc, 'circle', dotAttrs));
        if (!(j.to100 === 0 && lo < 0 && hi > 0)) {
          var tickText = (isLast && !revealAnswer) ? '?' : fmt100(j.to100);
          svg.appendChild(svgEl(doc, 'text', { x: xB.toFixed(1), y: ly + 26, 'text-anchor': 'middle', 'font-size': isLast ? 15 : 13.5, 'font-weight': 900, fill: isLast ? '#0f172a' : '#334155' }, tickText));
        }
      });
    } else {
      svg.appendChild(svgEl(doc, 'text', { x: W / 2, y: ly - 32, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 600, fill: '#64748b' },
        'Predict your landing zone first, then press "Show jump arcs (V)"'));
    }

    var bannerText = revealAnswer
      ? ('Landed at ' + prob.answerText + '   |   ' + prob.equation)
      : (showJumps
        ? ('Follow the jump arcs (' + prob.jumps.map(function (j) { return j.label; }).join(', ') + ') to find the landing point ?')
        : ('Starting at ' + fmt100(prob.start100) + '  |  Press V to animate landmark jumps'));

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

  function buildNumberLineFormLines(problems) {
    var list = Array.isArray(problems) ? problems : [];
    var lines = list.map(function (p) {
      var ans = p.answerAscii;
      var cands100 = [];
      // Authentic sign/magnitude & direction misconceptions!
      if (p.isInteger) {
        cands100.push(-p.end100); // wrong sign!
        cands100.push(p.start100 - p.delta100); // jumped wrong direction!
        cands100.push(-(Math.abs(p.start100) + p.mag100)); // added magnitudes & kept negative!
      } else if (p.isDecimal) {
        cands100.push(p.end100 + 100);
        cands100.push(p.end100 - 100);
        cands100.push(p.end100 + 10);
        cands100.push(p.end100 - 10);
      } else {
        cands100.push(p.end100 + 1000);
        cands100.push(p.end100 - 1000);
        cands100.push(p.end100 + 100);
        cands100.push(p.end100 - 100);
      }
      var distractors = [];
      for (var i = 0; i < cands100.length && distractors.length < 3; i++) {
        var s = fmtAscii100(cands100[i]);
        if (s !== ans && distractors.indexOf(s) < 0) distractors.push(s);
      }
      var step = p.isDecimal ? 20 : 200;
      while (distractors.length < 3) {
        var fb = fmtAscii100(p.end100 + step);
        if (fb !== ans && distractors.indexOf(fb) < 0) distractors.push(fb);
        step += (p.isDecimal ? 10 : 100);
      }
      return 'Use an open number line to solve ' + fmtAscii100(p.start100) + ' ' + (p.op === 'add' ? '+' : '-') + ' ' + fmtAscii100(p.mag100) + '. | *' + ans + ' | ' + distractors.join(' | ');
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
    return mathDI.createModelSession(problems, opts, {
      model: 'predict', guided: 'jumps', control: 'jumps', showGuided: true,
      parseLearners: parseLearnerCodes, gap: RECHECK_GAP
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
          p.answerAscii,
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
    var initialPreset = CORE && CORE.initialStudioPreset
      ? CORE.initialStudioPreset(PRESETS, win.location && win.location.hash) : PRESETS[0];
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

    try {
      var hash = String((win.location && win.location.hash) || '');
      var m = hash.match(/(?:^|[#&])learners=([^&]+)/i);
      if (m && m[1]) {
        var decoded = decodeURIComponent(m[1]).replace(/[+]/g, ' ');
        var codes = parseLearnerCodes(decoded);
        if (codes.length && !(codes.length === 1 && codes[0] === 'SmallGroup')) {
          $('nl-learner').value = codes.join(', ');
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
          if ($('nl-remember-firmup')) $('nl-remember-firmup').checked = true;
        }
      } catch (_) {}
      renderFirmUpBanner();
    }

    function persistFirmUpIfOptedIn() {
      if (!$('nl-remember-firmup') || !$('nl-remember-firmup').checked) return;
      try {
        if (win.localStorage) win.localStorage.setItem(LOCAL_KEY, JSON.stringify(firmUpStore));
      } catch (_) {}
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
      var list = parseNumberLineLines($('nl-problems').value);
      $('nl-problems-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' number-line problem ready.' : ' number-line problems ready.'))
        : 'Enter lines like 28 + 15, 1.4 + 0.8, or -5 + 8.';
    }

    function applyPreset(id) {
      var found = PRESETS.find(function (p) { return p.id === id; });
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
    if ($('nl-move-days')) {
      $('nl-move-days').addEventListener('change', function () {
        firmUpStore.moveOnDays = Math.max(1, Math.min(3, Number($('nl-move-days').value) || 2));
        persistFirmUpIfOptedIn();
      });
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
        firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
        renderFirmUpBanner();
        $('nl-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' waiting firm-up problem(s)).';
      }, function () { $('nl-setup-status').textContent = 'Could not read that firm-up file.'; });
    });

    presetSel.value = initialPreset.id;
    applyPreset(initialPreset.id);
    loadLocalFirmUp();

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

    function resetGroupMarks() {
      pendingGroupMarks = {};
      if (!session) return;
      session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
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
      var code = langSel.value;
      if (!code || !win.AlloPacketStationBilingual) { bar.hidden = true; return; }
      var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
        ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
      if (!pack) { bar.hidden = true; return; }
      bar.hidden = false;
      bar.setAttribute('dir', (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr');
      var s = pack.strings || {};
      var line = ph === 'predict'
        ? (s.intro || s.directions_heading || pack.startLine || 'Decide whether to jump right or left.')
        : (ph === 'jumps' ? (s.show_worked_example || s.show_how || s.intro || 'Count each landmark jump together.')
          : (ph === 'fix' ? (s.try_again || s.missed || s.intro || 'Try again together.')
            : (s.intro_check || s.check || s.intro || 'Write where you land and explain your jumps.')));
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
      var showJ = session.jumpsShown();
      var isMulti = session.learners().length > 1;

      $('nl-progress').textContent = (session.turnIndex() + 1) + ' of ' + session.totalTurns();
      $('nl-tag').textContent = independent && !item.isRecheck && !item.isFirmUp ? 'Your turn' : item.isRecheck ? 'Delayed return' : (item.isFirmUp ? '1-min firm-up' : prob.tag);
      $('nl-expr-text').textContent = prob.expr;

      var ansBox = $('nl-ans-box');
      ansBox.textContent = rev ? prob.answerText : '?';
      ansBox.classList.toggle('nl-ans-revealed', rev);

      $('nl-cue-box').hidden = independent;
      $('nl-cue-box').textContent = independent ? '' : rev ? (prob.jumpsText + ' → ' + prob.equation) : prob.cue;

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
      jBtn.textContent = showJ ? 'Hide jump arcs (V)' : 'Show jump arcs (V)';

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
        $('nl-fix-equation').textContent = prob.equation;
        $('nl-next-phase').hidden = true; $('nl-reveal').hidden = true;
        $('nl-got-it').hidden = true; $('nl-not-yet').hidden = true;
        $('nl-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'nl', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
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
      var list = parseNumberLineLines($('nl-problems').value);
      var useFirmUp = $('nl-include-firmup') && $('nl-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!list.length && !useFirmUp.length) {
        $('nl-setup-status').textContent = 'Enter at least one problem (e.g., 28 + 15, 1.4 + 0.8, or -5 + 8) first.';
        return;
      }
      var sel = PRESETS.find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Open Number Line';
      session = createNumberLineSession(list, { firmUpEntries: useFirmUp, firmUpStore: firmUpStore, day: todayIso(), learners: parseLearnerCodes($('nl-learner').value) });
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
      var entries = list && list.length ? list : parseNumberLineLines($('nl-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var html = buildNumberLineWorksheetHtml(entries, { title: activeTitle, learners: $('nl-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-open-number-line-worksheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (printable open number-line worksheet & key).';
      announce('Downloaded printable open number-line worksheet ' + name + '.');
    }
    $('nl-print-sheet').addEventListener('click', function () { downloadSheet(null, $('nl-setup-status')); });
    $('nl-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('nl-done-status')); });
    if ($('nl-done-family-note')) {
      $('nl-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseNumberLineLines($('nl-problems').value);
        var name = 'Packets-number-line-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Open Number Lines, Integers & Decimals',
          items: entries.map(function (p) { return { primary: p.equation, secondary: p.jumpsText }; }),
          homeTip: 'Ask your child which direction (+ right or − left) they jumped first and what friendly landmark (ten, whole, or 0) they landed on!',
          homeLang: langSel ? String(langSel.value || '') : '',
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

    $('nl-toggle-jumps').addEventListener('click', function () {
      if (!session) return;
      var shown = session.toggleJumps();
      renderLive();
      announce(shown ? 'Showing landmark jump arcs.' : 'Hiding jump arcs.');
    });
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

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.nl-board-tools, .nl-controls, #nl-group-marks');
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

      if (k === 'escape' && doc.body.classList.contains('nl-board-mode')) { ev.preventDefault(); CORE.wireBoardEscapeFocus(doc, { toggleId: 'nl-board-toggle' }); return; }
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

      if ($('nl-live').hidden || !session) return;
      var ph = session.phase();
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('nl-text-size')) { ev.preventDefault(); $('nl-text-size').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('nl-board-toggle').click(); return; }
      if (k === 'c' && $('nl-cvd-toggle')) { ev.preventDefault(); $('nl-cvd-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); } return; }
      if (k === 'v' && (ph === 'predict' || ph === 'jumps' || ph === 'check')) { ev.preventDefault(); $('nl-toggle-jumps').click(); return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'predict' || ph === 'jumps') { ev.preventDefault(); $('nl-next-phase').click(); }
        else if (ph === 'fix') { ev.preventDefault(); $('nl-fix-continue').click(); }
      } else if (k === 'r' && ph === 'check' && !session.revealed()) {
        ev.preventDefault(); $('nl-reveal').click();
      } else if (k === 'g' && ph === 'check') {
        ev.preventDefault(); $('nl-got-it').click();
      } else if (k === 'n' && ph === 'check') {
        ev.preventDefault(); $('nl-not-yet').click();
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
