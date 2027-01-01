// AlloFlow Packets: On-Screen Analog Clock & Elapsed Time Studio (2026-12-13).
// Zero AI, zero accounts, zero external hosts (connect-src 'none').
// Supports 3 modes in one unified visual DI studio:
//   - Telling Time (`2:50`) with hour-zone shading & minute-ring skip-count scaffold (defeats near-hour trap!)
//   - Find End Time (`10:45 + 25m` or `2:40 + 1h 35m`) with Mountains (+1h), Hills (+5/+10m), Rocks (+1m) open number line
//   - Find Elapsed Duration (`8:20 -> 9:05`) bridging cleanly across the :00 hour boundary
// Includes Small-Group scoring, Undo (Z), delayed return, 2-day firm-up, printable clock/number-line worksheet,
// 1-click Google Form Builder handoff, and standard alloflow-packet-result/1 CSV (manip_clock).
(function (root) {
  'use strict';
  var CORE = (root && root.AlloPacketTeachCore) || (typeof require === 'function' ? require('./packets_teach_studio_core.js') : null);
  var mathDI = (root && root.AlloPacketMathInstruction) || (typeof require === 'function' ? require('./packets_math_instruction.js') : null);

  var FIRMUP_KIND = 'alloflow-time-teach-firmup/1';
  var LOCAL_KEY = 'alloflow-time-teach-firmup/1';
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
      id: 'tell_time_g13',
      label: 'Grades 1–3: Telling Time (Quarter-Hour, 5-Min & Near-Hour Trap)',
      title: 'Telling Time on Analog Clocks',
      lines: [
        '3:15',
        '7:30',
        '11:45',
        '2:50',
        '6:55'
      ]
    },
    {
      id: 'elapsed_end_g34',
      label: 'Grades 3–4: Find End Time (Mountains, Hills & Rocks)',
      title: 'Elapsed Time — Find End Time',
      lines: [
        '9:15 + 35m',
        '10:45 + 25m',
        '1:20 + 55m',
        '2:40 + 1h 35m',
        '11:30 + 45m'
      ]
    },
    {
      id: 'elapsed_diff_g35',
      label: 'Grades 3–5: Find Elapsed Duration (Start → End)',
      title: 'Elapsed Time — Find Duration',
      lines: [
        '8:20 -> 9:05',
        '10:45 -> 11:30',
        '1:15 -> 2:50',
        '2:50 -> 4:10',
        '11:40 -> 1:15'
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

  function parseClockStr(str) {
    var m = /^\s*(\d{1,2})\s*:\s*(\d{2})\s*$/.exec(String(str || ''));
    if (!m) return null;
    var h = Number(m[1]);
    var min = Number(m[2]);
    if (h < 1 || h > 12 || min < 0 || min > 59) return null;
    return { h: h, m: min, totalMin: ((h % 12) * 60) + min };
  }

  function formatClock(totalMin) {
    var mod = ((Math.round(Number(totalMin) || 0) % 720) + 720) % 720;
    var h = Math.floor(mod / 60) || 12;
    var m = mod % 60;
    return h + ':' + String(m).padStart(2, '0');
  }

  function formatDuration(mins) {
    var v = Math.max(0, Math.round(Number(mins) || 0));
    var h = Math.floor(v / 60);
    var m = v % 60;
    if (h && m) return h + ' hr ' + m + ' min';
    if (h) return h + (h === 1 ? ' hr' : ' hrs');
    return m + ' min';
  }

  function parseDurationStr(str) {
    var s = String(str || '').trim().toLowerCase();
    var hMatch = /(\d+)\s*(?:h|hr|hrs|hour|hours)\b/.exec(s);
    var mMatch = /(\d+)\s*(?:m|min|mins|minute|minutes)\b/.exec(s);
    var h = hMatch ? Number(hMatch[1]) : 0;
    var m = mMatch ? Number(mMatch[1]) : 0;
    if (!hMatch && !mMatch && /^\d+$/.test(s)) m = Number(s);
    var total = h * 60 + m;
    return (total >= 1 && total <= 719) ? total : 0;
  }

  function buildElapsedJumps(startTotalMin, elapsedMin) {
    var jumps = [];
    var cur = ((startTotalMin % 720) + 720) % 720;
    var rem = Math.max(0, Math.round(elapsedMin));

    // 1. Mountains (+1 hr)
    while (rem >= 60) {
      var nextH = (cur + 60) % 720;
      jumps.push({ kind: 'mountain', delta: 60, label: '+1 hr', from: cur, to: nextH });
      cur = nextH;
      rem -= 60;
    }

    // 2. Friendly bridge to :00 if crossing the hour
    var curM = cur % 60;
    if (curM > 0 && curM + rem > 60) {
      var toHour = 60 - curM;
      var nextHr = (cur + toHour) % 720;
      jumps.push({ kind: 'hill', delta: toHour, label: '+' + toHour + 'm', from: cur, to: nextHr, toHour: true });
      cur = nextHr;
      rem -= toHour;
    }

    // 3. Remaining Hills (tens/fives) and Rocks (1–4m)
    if (rem >= 10) {
      var tens = Math.floor(rem / 10) * 10;
      // If tens >= 30, split into 2 readable hills max (e.g. +20m, +10m or single friendly hill)
      var hillStep = tens <= 30 ? tens : 20;
      while (rem >= 10) {
        var step = rem >= hillStep ? hillStep : Math.floor(rem / 10) * 10;
        var nt = (cur + step) % 720;
        jumps.push({ kind: 'hill', delta: step, label: '+' + step + 'm', from: cur, to: nt });
        cur = nt;
        rem -= step;
      }
    }
    if (rem >= 5) {
      var n5 = (cur + 5) % 720;
      jumps.push({ kind: 'hill', delta: 5, label: '+5m', from: cur, to: n5 });
      cur = n5;
      rem -= 5;
    }
    if (rem > 0) {
      var nr = (cur + rem) % 720;
      jumps.push({ kind: 'rock', delta: rem, label: '+' + rem + 'm', from: cur, to: nr });
      cur = nr;
      rem = 0;
    }
    return jumps;
  }

  function analyzeTimeLine(rawLine) {
    var line = cleanStr(rawLine, 120);
    if (!line) return null;

    // Case 1: Start -> End (Find Elapsed Duration)
    var mDiff = /^(\d{1,2}:\d{2})\s*(?:->|→|to)\s*(\d{1,2}:\d{2})$/i.exec(line);
    if (mDiff) {
      var s1 = parseClockStr(mDiff[1]);
      var e1 = parseClockStr(mDiff[2]);
      if (!s1 || !e1) return null;
      var elapsed = ((e1.totalMin - s1.totalMin) + 720) % 720;
      if (elapsed <= 0) return null;
      var jumps1 = buildElapsedJumps(s1.totalMin, elapsed);
      var jumpText1 = jumps1.map(function (j) { return formatClock(j.from) + ' (' + j.label + ') → ' + formatClock(j.to); }).join(' · ');
      return {
        id: 'diff|' + formatClock(s1.totalMin) + '|' + formatClock(e1.totalMin),
        raw: line,
        mode: 'diff',
        start: s1,
        end: e1,
        elapsedMin: elapsed,
        jumps: jumps1,
        tag: 'Find Elapsed Duration',
        taskText: 'From ' + formatClock(s1.totalMin) + ' to ' + formatClock(e1.totalMin) + ' =',
        answerText: formatDuration(elapsed),
        cue: 'Jump from ' + formatClock(s1.totalMin) + ' to the friendly :00 hour first, then add the remaining minutes (60 min = 1 hr).',
        proof: jumpText1 + ' → Total elapsed: ' + formatDuration(elapsed) + ' (' + elapsed + ' min).'
      };
    }

    // Case 2: Start + Duration (Find End Time)
    var mAdd = /^(\d{1,2}:\d{2})\s*\+\s*(.+)$/.exec(line);
    if (mAdd) {
      var s2 = parseClockStr(mAdd[1]);
      var dur = parseDurationStr(mAdd[2]);
      if (!s2 || !dur) return null;
      var endMin = (s2.totalMin + dur) % 720;
      var e2 = { h: Math.floor(endMin / 60) || 12, m: endMin % 60, totalMin: endMin };
      var jumps2 = buildElapsedJumps(s2.totalMin, dur);
      var jumpText2 = jumps2.map(function (j) { return formatClock(j.from) + ' (' + j.label + ') → ' + formatClock(j.to); }).join(' · ');
      return {
        id: 'add|' + formatClock(s2.totalMin) + '|' + dur,
        raw: line,
        mode: 'add',
        start: s2,
        end: e2,
        elapsedMin: dur,
        jumps: jumps2,
        tag: 'Find End Time',
        taskText: formatClock(s2.totalMin) + ' + ' + formatDuration(dur) + ' =',
        answerText: formatClock(e2.totalMin),
        cue: 'Start at ' + formatClock(s2.totalMin) + '. Jump Mountains (+1 hr) and Hills to the friendly :00 hour, then finish the leftover minutes.',
        proof: jumpText2 + ' → End time: ' + formatClock(e2.totalMin) + '.'
      };
    }

    // Case 3: Single Clock Time (Tell Time)
    var s3 = parseClockStr(line);
    if (s3) {
      var nearNext = s3.m >= 45;
      var nextHr = (s3.h % 12) + 1;
      return {
        id: 'tell|' + formatClock(s3.totalMin),
        raw: formatClock(s3.totalMin),
        mode: 'tell',
        start: s3,
        end: s3,
        elapsedMin: 0,
        jumps: [],
        nearNextHour: nearNext,
        tag: nearNext ? 'Telling Time (Near-Hour Check!)' : 'Telling Time',
        taskText: 'What time does the clock show?',
        answerText: formatClock(s3.totalMin),
        cue: nearNext
          ? 'Careful! The short hour hand looks close to ' + nextHr + ', but has it passed ' + nextHr + ' yet? Check the shaded hour zone!'
          : 'Read the shorter cobalt hour hand first, then skip-count by 5s around the minute ring for the longer crimson minute hand.',
        proof: 'Short hour hand is in the ' + s3.h + ' o’clock zone (between ' + s3.h + ' and ' + nextHr + '); minute hand points to :' + String(s3.m).padStart(2, '0') + ' → ' + formatClock(s3.totalMin) + '.'
      };
    }
    return null;
  }

  function parseTimeLines(text) {
    var lines = String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < lines.length && out.length < MAX_PROBLEMS; i++) {
      var prob = analyzeTimeLine(lines[i]);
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

  function polar(cx, cy, r, deg) {
    var rad = (deg - 90) * Math.PI / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function drawAnalogClock(doc, parent, cx, cy, r, time, opts) {
    var o = opts || {};
    var showScaffold = !!o.showScaffold;
    var cvd = !!o.cvdPalette;
    var label = o.label || '';

    parent.appendChild(svgEl(doc, 'circle', { cx: cx, cy: cy, r: r, fill: '#ffffff', stroke: cvd ? OKABE_ITO.blue : '#124e45', 'stroke-width': cvd ? 3.2 : 2.8 }));

    // Optional shaded hour zone wedge (defeats the near-hour trap!)
    if (showScaffold && time) {
      var a1 = (time.h % 12) * 30;
      var a2 = a1 + 30;
      var p1 = polar(cx, cy, r - 3, a1);
      var p2 = polar(cx, cy, r - 3, a2);
      var d = 'M ' + cx + ' ' + cy + ' L ' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1) + ' A ' + (r - 3) + ' ' + (r - 3) + ' 0 0 1 ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1) + ' Z';
      var wedgeAttrs = { d: d, fill: cvd ? 'url(#tm-cvd-zone)' : '#bfdbfe', opacity: cvd ? 0.85 : 0.55 };
      if (cvd) {
        wedgeAttrs.stroke = OKABE_ITO.blue;
        wedgeAttrs['stroke-width'] = 1.6;
        wedgeAttrs['stroke-dasharray'] = '5 2';
      }
      parent.appendChild(svgEl(doc, 'path', wedgeAttrs));
    }

    // 60 minute ticks
    for (var t = 0; t < 60; t++) {
      var isFive = t % 5 === 0;
      var outer = polar(cx, cy, r - 3, t * 6);
      var inner = polar(cx, cy, r - (isFive ? 11 : 6), t * 6);
      parent.appendChild(svgEl(doc, 'line', {
        x1: outer.x.toFixed(1), y1: outer.y.toFixed(1),
        x2: inner.x.toFixed(1), y2: inner.y.toFixed(1),
        stroke: isFive ? '#1e293b' : '#94a3b8',
        'stroke-width': isFive ? 2 : 1
      }));
    }

    // 12 hour numerals + optional outer :00..:55 skip-count minute ring
    var numeralRadius = r - (r > 75 ? 23 : 19);
    for (var n = 1; n <= 12; n++) {
      var np = polar(cx, cy, numeralRadius, n * 30);
      parent.appendChild(svgEl(doc, 'text', {
        x: np.x.toFixed(1), y: (np.y + (r > 75 ? 5 : 4)).toFixed(1),
        'text-anchor': 'middle', 'font-size': r > 75 ? 16 : 12, 'font-weight': 800, fill: '#0f172a'
      }, String(n)));

      if (showScaffold && r >= 72) {
        var mp = polar(cx, cy, r + 15, n * 30);
        var minLbl = ':' + String((n % 12) * 5).padStart(2, '0');
        parent.appendChild(svgEl(doc, 'text', {
          x: mp.x.toFixed(1), y: (mp.y + 4).toFixed(1),
          'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: cvd ? OKABE_ITO.vermillion : '#b91c1c'
        }, minLbl));
      }
    }

    if (time) {
      var hrAngle = (time.h % 12) * 30 + time.m * 0.5;
      var minAngle = time.m * 6;
      // Leave room for two-digit marks such as 10, including on the smaller paired clocks.
      var minuteLength = numeralRadius - (r > 75 ? 14 : 11);
      var hrTip = polar(cx, cy, minuteLength * 0.64, hrAngle);
      var minTip = polar(cx, cy, minuteLength, minAngle);
      // Hour hand (shorter, thicker, solid)
      parent.appendChild(svgEl(doc, 'line', {
        x1: cx, y1: cy, x2: hrTip.x.toFixed(1), y2: hrTip.y.toFixed(1),
        stroke: cvd ? OKABE_ITO.blue : '#1d4ed8', 'stroke-width': r > 75 ? 5.8 : 4.2, 'stroke-linecap': 'round'
      }));
      // Minute hand (longer; dashed when CVD active for non-color cue)
      var minAttrs = {
        x1: cx, y1: cy, x2: minTip.x.toFixed(1), y2: minTip.y.toFixed(1),
        stroke: cvd ? OKABE_ITO.vermillion : '#b91c1c', 'stroke-width': r > 75 ? 3.6 : 2.8, 'stroke-linecap': 'round'
      };
      if (cvd) minAttrs['stroke-dasharray'] = '8 2.5';
      parent.appendChild(svgEl(doc, 'line', minAttrs));
    }

    parent.appendChild(svgEl(doc, 'circle', { cx: cx, cy: cy, r: 4.5, fill: '#0f172a' }));
    if (label) {
      parent.appendChild(svgEl(doc, 'text', {
        x: cx, y: cy + r + (showScaffold && r >= 72 ? 32 : 20),
        'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#334155'
      }, label));
    }
  }

  function describeHands(time) {
    var hour = time.h, minute = time.m;
    var next = hour % 12 + 1, mark = Math.floor(minute / 5) || 12;
    return 'The short hand is ' + (minute ? 'between ' + hour + ' and ' + next : 'at ' + hour) +
      '. The long hand is ' + (minute % 5 ? (minute % 5) + ' small tick' + (minute % 5 === 1 ? '' : 's') + ' past ' : 'at ') + mark + '.';
  }

  function buildClockElapsedSvg(doc, prob, stage, opts) {
    var o = opts || {};
    var showScaffold = stage === 'scaffold';
    var revealAnswer = !!o.revealAnswer;
    var cvd = isCvdActive(doc, o);
    var W = 640;
    var H = prob.mode === 'tell' ? 276 : 284;

    var svgAttrs = {
      viewBox: '0 0 ' + W + ' ' + H,
      class: 'tm-visual-svg',
      role: 'img',
      'aria-label': prob.mode === 'tell'
        ? 'Analog clock face showing a mystery time'
        : ('Elapsed-time clocks and open number line for ' + prob.taskText)
    };
    if (cvd) svgAttrs['data-cvd-palette'] = 'okabe-ito';
    var svg = svgEl(doc, 'svg', svgAttrs);

    if (cvd) {
      var defs = svgEl(doc, 'defs', {});
      var pat = svgEl(doc, 'pattern', { id: 'tm-cvd-zone', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
      pat.appendChild(svgEl(doc, 'rect', { width: 8, height: 8, fill: '#E6F4FA' }));
      pat.appendChild(svgEl(doc, 'line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: OKABE_ITO.sky, 'stroke-width': 3.5 }));
      defs.appendChild(pat);
      svg.appendChild(defs);
    }

    svg.appendChild(svgEl(doc, 'rect', { x: 0, y: 0, width: W, height: H, rx: 12, fill: '#ffffff', stroke: cvd ? OKABE_ITO.blue : '#cbd5e1', 'stroke-width': cvd ? 2 : 1.5 }));

    if (prob.mode === 'tell') {
      if (o.independent) {
        svg.setAttribute('aria-label', 'Analog clock. ' + describeHands(prob.start));
        drawAnalogClock(doc, svg, W / 2, H / 2, 111, prob.start, { showScaffold: false, cvdPalette: cvd });
        return svg;
      }
      drawAnalogClock(doc, svg, 210, 126, 86, prob.start, { showScaffold: showScaffold, cvdPalette: cvd });
      // Legend card on right side
      svg.appendChild(svgEl(doc, 'rect', { x: 356, y: 42, width: 256, height: 156, rx: 10, fill: '#f8fafc', stroke: cvd ? OKABE_ITO.blue : '#cbd5e1', 'stroke-width': cvd ? 1.6 : 1.2 }));
      svg.appendChild(svgEl(doc, 'text', { x: 374, y: 68, 'font-size': 14, 'font-weight': 800, fill: '#0f172a' }, 'How to read this clock:'));
      svg.appendChild(svgEl(doc, 'line', { x1: 374, y1: 92, x2: 404, y2: 92, stroke: cvd ? OKABE_ITO.blue : '#1d4ed8', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      svg.appendChild(svgEl(doc, 'text', { x: 414, y: 96, 'font-size': 13, 'font-weight': 700, fill: cvd ? '#003B5C' : '#1e3a8a' }, 'Short hand = Hour zone'));
      var legMinAttrs = { x1: 374, y1: 124, x2: 412, y2: 124, stroke: cvd ? OKABE_ITO.vermillion : '#b91c1c', 'stroke-width': 3.5, 'stroke-linecap': 'round' };
      if (cvd) legMinAttrs['stroke-dasharray'] = '8 2.5';
      svg.appendChild(svgEl(doc, 'line', legMinAttrs));
      svg.appendChild(svgEl(doc, 'text', { x: 420, y: 128, 'font-size': 13, 'font-weight': 700, fill: cvd ? '#7A2E00' : '#991b1b' }, 'Long hand = Minutes (×5)'));
      svg.appendChild(svgEl(doc, 'text', { x: 374, y: 162, 'font-size': 12.2, 'font-weight': 600, fill: '#475569' }, showScaffold ? 'Shaded wedge = current hour zone.' : 'Press V for hour-zone & :05 ring.'));
      svg.appendChild(svgEl(doc, 'text', { x: 374, y: 182, 'font-size': 12.2, 'font-weight': 700, fill: cvd ? '#004D38' : '#065f46' }, revealAnswer ? ('Digital time: ' + prob.answerText) : 'Digital time:  __:__'));
    } else {
      // Elapsed time layout: Start clock (left), End clock (right, blank if mode==='add' && !revealAnswer), Open Number Line across bottom!
      drawAnalogClock(doc, svg, 118, 84, 58, prob.start, { showScaffold: false, cvdPalette: cvd, label: 'Start: ' + formatClock(prob.start.totalMin) });
      var showEndHands = prob.mode === 'diff' || revealAnswer;
      drawAnalogClock(doc, svg, 522, 84, 58, showEndHands ? prob.end : null, {
        showScaffold: false,
        cvdPalette: cvd,
        label: showEndHands ? ('End: ' + formatClock(prob.end.totalMin)) : 'End: ?:??'
      });

      // Center title badge between clocks
      svg.appendChild(svgEl(doc, 'rect', { x: 204, y: 42, width: 232, height: 64, rx: 10, fill: cvd ? '#E6F4FA' : '#eef6f3', stroke: cvd ? OKABE_ITO.blue : '#124e45', 'stroke-width': cvd ? 1.8 : 1.4 }));
      svg.appendChild(svgEl(doc, 'text', { x: 320, y: 67, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: cvd ? '#003B5C' : '#124e45' },
        prob.mode === 'add' ? ('Add ' + formatDuration(prob.elapsedMin)) : 'How much time elapsed?'));
      svg.appendChild(svgEl(doc, 'text', { x: 320, y: 90, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#334155' },
        o.independent ? 'Show how you know.' : 'Mountain = +1 hr · Hill = +5/+10m · Rock = +1m'));

      // Open Number Line track (y = 216)
      var lx1 = 54, lx2 = 586, ly = 218;
      svg.appendChild(svgEl(doc, 'line', { x1: lx1, y1: ly, x2: lx2, y2: ly, stroke: '#1e293b', 'stroke-width': 2.5 }));
      svg.appendChild(svgEl(doc, 'circle', { cx: lx1, cy: ly, r: 4.5, fill: cvd ? OKABE_ITO.blue : '#124e45' }));
      svg.appendChild(svgEl(doc, 'text', { x: lx1, y: ly + 19, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#0f172a' }, formatClock(prob.start.totalMin)));

      if (showScaffold && prob.jumps.length) {
        var nJ = prob.jumps.length;
        var span = (lx2 - lx1) / nJ;
        prob.jumps.forEach(function (j, idx) {
          var xA = lx1 + idx * span;
          var xB = lx1 + (idx + 1) * span;
          var mid = (xA + xB) / 2;
          var peakY = j.kind === 'mountain' ? (ly - 54) : (j.kind === 'hill' ? (ly - 38) : (ly - 24));
          var stroke = cvd
            ? (j.kind === 'mountain' ? OKABE_ITO.blue : (j.kind === 'hill' ? OKABE_ITO.vermillion : OKABE_ITO.green))
            : (j.kind === 'mountain' ? '#0f766e' : (j.kind === 'hill' ? '#1d4ed8' : '#d97706'));
          var pathD = j.kind === 'mountain'
            ? ('M ' + xA.toFixed(1) + ' ' + ly + ' L ' + mid.toFixed(1) + ' ' + peakY + ' L ' + xB.toFixed(1) + ' ' + ly)
            : ('M ' + xA.toFixed(1) + ' ' + ly + ' Q ' + mid.toFixed(1) + ' ' + (peakY - 12) + ' ' + xB.toFixed(1) + ' ' + ly);
          var jumpAttrs = { d: pathD, fill: 'none', stroke: stroke, 'stroke-width': cvd ? 3.2 : 2.8 };
          if (cvd && j.kind === 'hill') jumpAttrs['stroke-dasharray'] = '6 3';
          else if (cvd && j.kind === 'rock') jumpAttrs['stroke-dasharray'] = '2.5 2';
          svg.appendChild(svgEl(doc, 'path', jumpAttrs));
          svg.appendChild(svgEl(doc, 'text', { x: mid.toFixed(1), y: (peakY - 4).toFixed(1), 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: stroke }, j.label));
          svg.appendChild(svgEl(doc, 'circle', { cx: xB.toFixed(1), cy: ly, r: 4.5, fill: stroke }));
          var isLast = idx === nJ - 1;
          var tickLabel = (isLast && prob.mode === 'add' && !revealAnswer) ? '?:??' : formatClock(j.to);
          svg.appendChild(svgEl(doc, 'text', { x: xB.toFixed(1), y: ly + 19, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#0f172a' }, tickLabel));
        });
      } else {
        svg.appendChild(svgEl(doc, 'circle', { cx: lx2, cy: ly, r: 4.5, fill: cvd ? OKABE_ITO.blue : '#124e45' }));
        svg.appendChild(svgEl(doc, 'text', { x: lx2, y: ly + 19, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#0f172a' },
          showEndHands ? formatClock(prob.end.totalMin) : '?:??'));
        svg.appendChild(svgEl(doc, 'text', { x: (lx1 + lx2) / 2, y: ly - 16, 'text-anchor': 'middle', 'font-size': 12.2, 'font-weight': 600, fill: '#64748b' },
          'Press "Show jump arcs (V)" to model Mountains, Hills & Rocks'));
      }
    }

    var bannerText = revealAnswer
      ? ('Answer: ' + prob.answerText + '  (' + prob.tag + ')')
      : (showScaffold
        ? (prob.mode === 'tell' ? 'Shaded hour zone & :05 minute ring shown — name the exact time!' : 'Add up the jump arcs along the open number line!')
        : 'Estimate first, then press V for the visual scaffold.');

    var bFill = cvd
      ? (revealAnswer ? '#D6F5EB' : (showScaffold ? '#E6F4FA' : '#FFF4D6'))
      : (revealAnswer ? '#d1fae5' : (showScaffold ? '#e0f2fe' : '#fef3c7'));
    var bStroke = cvd
      ? (revealAnswer ? OKABE_ITO.green : (showScaffold ? OKABE_ITO.blue : OKABE_ITO.orange))
      : (revealAnswer ? '#047857' : (showScaffold ? '#0284c7' : '#d97706'));
    var bText = cvd
      ? (revealAnswer ? '#004D38' : (showScaffold ? '#003B5C' : '#5C3800'))
      : (revealAnswer ? '#065f46' : (showScaffold ? '#0c4a6e' : '#78350f'));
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

  function buildTimeFormLines(problems) {
    var list = Array.isArray(problems) ? problems : [];
    var lines = list.map(function (p) {
      var ans = p.answerText;
      var distractors = [];
      function pushDist(val) {
        if (val && val !== ans && distractors.indexOf(val) < 0 && distractors.length < 3) distractors.push(val);
      }
      if (p.mode === 'tell') {
        // Classic near-hour +1h trap, ±5 min, ±10 min
        pushDist(formatClock(p.start.totalMin + 60));
        pushDist(formatClock(p.start.totalMin - 5));
        pushDist(formatClock(p.start.totalMin + 5));
        pushDist(formatClock(p.start.totalMin - 60));
        return describeHands(p.start) + ' What time is it? | *' + ans + ' | ' + distractors.join(' | ');
      }
      if (p.mode === 'add') {
        // Forgot hour rollover (-60m), off by 10m, off by 5m
        pushDist(formatClock(p.end.totalMin - 60));
        pushDist(formatClock(p.end.totalMin - 10));
        pushDist(formatClock(p.end.totalMin + 10));
        pushDist(formatClock(p.end.totalMin + 5));
        return 'An activity starts at ' + formatClock(p.start.totalMin) + ' and lasts ' + formatDuration(p.elapsedMin) + '. What time does it end? | *' + ans + ' | ' + distractors.join(' | ');
      }
      // mode === 'diff': base-100 subtraction error trap (e.g. 905 - 820 = 85m) + ±10m + ±5m
      var endNum = p.end.h * 100 + p.end.m;
      var startNum = p.start.h * 100 + p.start.m;
      var base100Bug = endNum > startNum ? (endNum - startNum) : 0;
      if (base100Bug > 0 && base100Bug !== p.elapsedMin && base100Bug < 600) pushDist(formatDuration(base100Bug));
      if (p.elapsedMin > 10) pushDist(formatDuration(p.elapsedMin - 10));
      pushDist(formatDuration(p.elapsedMin + 10));
      pushDist(formatDuration(p.elapsedMin + 15));
      pushDist(formatDuration(p.elapsedMin + 5));
      return 'How much time passes from ' + formatClock(p.start.totalMin) + ' to ' + formatClock(p.end.totalMin) + '? | *' + ans + ' | ' + distractors.join(' | ');
    });
    return mathDI ? mathDI.balanceAnswers(lines) : lines.join('\n');
  }

  function buildDriveFormHandoffHref(title, linesText) { return CORE.buildDriveFormHandoffHref(title, linesText, "Clock & Elapsed Time Quick Check"); }

  function buildOfflineQuizHandoffHref(title, linesText) { return CORE.buildOfflineQuizHandoffHref(title, linesText, "Clock & Elapsed Time Exit Ticket"); }

  function normalizeFirmUpStore(raw) {
    var base = { kind: FIRMUP_KIND, version: 1, moveOnDays: 2, items: {} };
    if (!raw || typeof raw !== 'object') return base;
    base.moveOnDays = Math.max(1, Math.min(3, Math.round(Number(raw.moveOnDays) || 2)));
    var src = raw.items && typeof raw.items === 'object' ? raw.items : {};
    Object.keys(src).forEach(function (k) {
      var r = src[k];
      if (!r || typeof r !== 'object') return;
      var prob = analyzeTimeLine(r.raw || r.equation);
      if (!prob) return;
      var days = Array.isArray(r.cleanDays) ? r.cleanDays.map(function (d) { return cleanStr(d, 20); }).filter(Boolean) : [];
      base.items[prob.id] = {
        raw: prob.raw,
        equation: prob.raw,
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
      var p = analyzeTimeLine(r.raw);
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
        next.items[p.id] = { raw: p.raw, equation: p.raw, cleanDays: [], lastMiss: day, active: true };
      } else if (existing && existing.active) {
        if (existing.cleanDays.indexOf(day) < 0) existing.cleanDays.push(day);
        if (existing.cleanDays.length >= next.moveOnDays) existing.active = false;
      }
    });
    return next;
  }

  function createTimeSession(problems, opts) {
    return mathDI.createModelSession(problems, opts, {
      model: 'inspect', guided: 'model', control: 'scaffold', showGuided: true,
      parseLearners: parseLearnerCodes, gap: RECHECK_GAP
    });
  }

  function csvCell(v) { return CORE.csvCell(v); }

  function buildTimeResultCsv(summary, opts) {
    var o = opts || {};
    var sum = summary || {};
    var learners = Array.isArray(sum.learners) && sum.learners.length ? sum.learners : parseLearnerCodes(o.learners);
    var outcomes = Array.isArray(sum.outcomes) ? sum.outcomes : [];
    var now = o.now instanceof Date ? o.now : new Date();
    var started = localIso(new Date(sum.startedAt || now.getTime()));
    var finished = localIso(new Date(sum.finishedAt || now.getTime()));
    var duration = Math.max(1, Number(sum.durationSec) || 60);
    var title = cleanStr(o.title || 'Analog Clocks & Elapsed Time', 80);
    var baseSessId = 'time-teach-' + todayIso(now).replace(/-/g, '') + '-' + Math.floor(now.getTime() % 1000000);
    var packetId = 'time-teach-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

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
          'alloflow-packet-result/1', sid, packetId, '1', 'time-studio', 'practice', code,
          started, finished, duration,
          idx + 1, 'manip_clock-' + String(idx + 1).padStart(2, '0'), 'manip_clock', 'Analog Clock & Elapsed Time Studio', '1',
          p.raw, p.tag,
          p.answerText,
          finalRight ? '1' : '0',
          stGot ? '1' : '0',
          String(item.tries || 1),
          String(response ? response.timeMs : 0),
          'clock_elapsed_studio' + (response ? ';' + mathDI.supports(response) : ''),
          stGot ? '' : 'firm_up'
        ].map(csvCell).join(','));
      });
    });

    return '\uFEFF' + lines.join('\r\n') + '\r\n';
  }

  function buildTimeWorksheetHtml(problems, opts) {
    var o = opts || {};
    var list = Array.isArray(problems) ? problems : [];
    var title = cleanStr(o.title || 'Analog Clocks & Elapsed Time Worksheet', 100);
    var learners = parseLearnerCodes(o.learners).join(', ');
    var useCvd = !!o.cvdPalette;

    var cards = list.map(function (p, i) {
      var track = p.mode === 'tell'
        ? '<p class="q">Hour zone: ______ &nbsp;&nbsp; Minutes (count by 5s): ______ &nbsp;&nbsp; Digital time: <strong>____ : ____</strong></p>'
        : '<div class="line-box"><span class="end">' + escHtml(formatClock(p.start.totalMin)) + '</span><span class="rule"></span><span class="end">' + escHtml(p.mode === 'diff' ? formatClock(p.end.totalMin) : '?:??') + '</span></div>' +
          '<p class="q">Draw Mountains (+1 hr), Hills (+5/+10m), and Rocks (+1m) above. &nbsp; Answer: ______________________</p>';
      return '<div class="card">' +
        '<p class="prob"><strong>' + (i + 1) + '.</strong> &nbsp; <span class="eq">' + escHtml(p.taskText) + ' ________</span> &nbsp; <span class="tag">[' + escHtml(p.tag) + ']</span></p>' +
        track + '</div>';
    }).join('\n');

    var keys = list.map(function (p, i) {
      return '<li><strong>' + (i + 1) + '. ' + escHtml(p.taskText + ' ' + p.answerText) + '</strong> — ' + escHtml(p.proof) + '</li>';
    }).join('\n');

    var cvdCss = useCvd
      ? ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73;--cvd-sky:#56B4E9;--cvd-purple:#CC79A7}' +
        ':root[data-cvd-palette="okabe-ito"] :focus-visible{outline:3px solid #0072B2;outline-offset:2px}' +
        ':root[data-cvd-palette="okabe-ito"] .card{border:2px solid #0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] .rule{border-bottom:2.5px dashed #D55E00}' +
        ':root[data-cvd-palette="okabe-ito"] .end{color:#0072B2}' +
        ':root[data-cvd-palette="okabe-ito"] .key{border-top:2px dashed #009E73}'
      : '';

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'none\'; style-src \'unsafe-inline\'; img-src \'none\'; connect-src \'none\'; form-action \'none\'; base-uri \'none\'; object-src \'none\'">\n' +
      '<meta name="referrer" content="no-referrer">\n' +
      '<title>' + escHtml(title) + '</title>\n' +
      '<style>:root{color-scheme:light}body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#fff;margin:20px auto;max-width:780px;line-height:1.45}' +
      'h1{font-size:1.35rem;margin:0 0 4px}.meta{font-size:.9rem;color:#333;margin:0 0 14px}' +
      '.card{border:1.5px solid #333;border-radius:10px;padding:12px 14px;margin-bottom:14px;page-break-inside:avoid}' +
      '.prob{margin:0 0 10px}.eq{font-size:1.15rem;font-weight:800}.tag{font-size:.85rem;color:#333}' +
      '.line-box{display:flex;align-items:flex-end;gap:10px;height:66px;margin:6px 0 10px}.rule{flex:1;border-bottom:2px solid #111;margin-bottom:6px}.end{font-weight:800;font-size:.95rem}' +
      '.q{margin:0;font-size:.92rem}.key{margin-top:24px;border-top:2px dashed #333;padding-top:12px;page-break-before:always}ol{padding-left:1.3rem}' +
      ':focus-visible{outline:3px solid #124e45;outline-offset:2px}' +
      cvdCss +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:0.01ms!important;animation-iteration-count:1!important;transition-duration:0.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors:active){body,table,th,td,article,section,div{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media print{body{margin:10px;color:#000;background:#fff}th,td,article,section,div{border-color:#000;background:#fff;color:#000}}</style>\n' +
      '</head>\n<body>\n<main>\n' +
      '<h1>' + escHtml(title) + '</h1>\n' +
      '<p class="meta"><strong>Code name(s):</strong> ' + escHtml(learners) + ' &nbsp;|&nbsp; <strong>Date:</strong> ' + escHtml(todayIso()) + ' &nbsp;|&nbsp; Remember: 60 minutes = 1 hour. Jump to the friendly :00 hour first!</p>\n' +
      cards + '\n' +
      '<div class="key"><h2>Teacher Key &amp; Jump Steps</h2><ol>\n' + keys + '\n</ol></div>\n' +
      '<p class="meta">AlloFlow Packets · Printable Clock &amp; Open Number-Line Worksheet · Zero scripts · Zero AI.</p>\n' +
      '</main>\n</body>\n</html>\n';
  }

  function downloadBlob(doc, win, fileName, text, mime) { return CORE.downloadBlob(doc, win, fileName, text, mime); }

  function copyTextOffline(doc, win, text, onOk, onFail) { return CORE.copyTextOffline(doc, win, text, onOk, onFail); }

  function copyOrDownloadFormLines(doc, win, linesText, count, statusEl) {
    if (!linesText) {
      if (statusEl) statusEl.textContent = 'Enter at least one clock or elapsed-time problem first.';
      return;
    }
    var doneMsg = 'Copied ' + count + ' auto-graded Google Form questions — paste into Google Drive & Forms Delivery (packets-drive.html) to build a quiz.';
    copyTextOffline(doc, win, linesText, function () {
      if (statusEl) statusEl.textContent = doneMsg;
    }, function () {
      downloadBlob(doc, win, 'Packets-time-form-quiz-' + todayIso() + '.txt', linesText + '\n', 'text/plain;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded Google Form quiz lines (.txt) — paste into packets-drive.html.';
    });
  }

  function mount(doc, win) {
    if (!doc || !doc.getElementById('tm-start')) return;
    var $ = function (id) { return doc.getElementById(id); };
    var initialPreset = CORE && CORE.initialStudioPreset
      ? CORE.initialStudioPreset(PRESETS, win.location && win.location.hash) : PRESETS[0];
    var presetSel = $('tm-preset');
    var langSel = $('tm-home-lang');
    var firmUpStore = normalizeFirmUpStore(null);
    var session = null;
    var lastSummary = null;
    var activeTitle = PRESETS[0].title;
    var waitTimer = null;
    var pendingGroupMarks = {};
    var cvdPalette = isCvdActive(doc);

    function ensureSrStatus() {
      var node = $('tm-sr-status');
      if (!node && doc && doc.body) {
        node = doc.createElement('div');
        node.id = 'tm-sr-status';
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
      var btn = $('tm-cvd-toggle');
      if (btn) {
        btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
        btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
      }
    }

    function mountCvdToggle() {
      if ($('tm-cvd-toggle')) return $('tm-cvd-toggle');
      var host = ($('tm-board-toggle') && $('tm-board-toggle').parentNode) || $('tm-setup');
      if (!host) return null;
      var btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'btn';
      btn.id = 'tm-cvd-toggle';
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
    customOpt.textContent = 'Custom clock & time problems (edit below)';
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
          $('tm-learner').value = codes.join(', ');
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
          if ($('tm-remember-firmup')) $('tm-remember-firmup').checked = true;
        }
      } catch (_) {}
      renderFirmUpBanner();
    }

    function persistFirmUpIfOptedIn() {
      if (!$('tm-remember-firmup') || !$('tm-remember-firmup').checked) return;
      try {
        if (win.localStorage) win.localStorage.setItem(LOCAL_KEY, JSON.stringify(firmUpStore));
      } catch (_) {}
    }

    function renderFirmUpBanner() {
      var active = activeFirmUpEntries(firmUpStore);
      var box = $('tm-firmup-banner');
      if (!box) return;
      if (!active.length) { box.hidden = true; return; }
      box.hidden = false;
      $('tm-firmup-heading').textContent = '1-minute firm-up ready (' + active.length + (active.length === 1 ? ' problem)' : ' problems)');
      $('tm-firmup-list').textContent = active.map(function (p) { return p.raw; }).join(' · ');
      if ($('tm-move-days')) $('tm-move-days').value = String(firmUpStore.moveOnDays || 2);
    }

    function updateProblemsHint() {
      var list = parseTimeLines($('tm-problems').value);
      $('tm-problems-hint').textContent = list.length
        ? (list.length + (list.length === 1 ? ' clock/time problem ready.' : ' clock/time problems ready.'))
        : 'Enter lines like 2:50, 10:45 + 25m, or 8:20 -> 9:05.';
    }

    function applyPreset(id) {
      var found = PRESETS.find(function (p) { return p.id === id; });
      if (!found) return;
      activeTitle = found.title;
      $('tm-problems').value = found.lines.join('\n');
      updateProblemsHint();
    }

    presetSel.addEventListener('change', function () {
      if (presetSel.value !== '__custom__') {
        applyPreset(presetSel.value);
        announce('Loaded preset: ' + activeTitle + '.');
      }
    });
    $('tm-problems').addEventListener('input', function () {
      presetSel.value = '__custom__';
      updateProblemsHint();
    });
    var diBuilder = (win && win.AlloPacketDiBuilder) || (root && root.AlloPacketDiBuilder) || null;
    if (diBuilder && typeof diBuilder.buildTimeProblems === 'function' && $('tm-custom-builder') && $('tm-gen-build') && $('tm-gen-next')) {
      var tmGenSeed = 20261218;
      var runTmGen = function (nextVar) {
        if (nextVar) tmGenSeed += 1;
        var res = diBuilder.buildTimeProblems({
          mode: $('tm-gen-mode') ? $('tm-gen-mode').value : 'contrast-crossing-hour',
          count: $('tm-gen-count') ? $('tm-gen-count').value : 6,
          seed: tmGenSeed
        });
        if (!res || !Array.isArray(res.lines) || !res.lines.length) {
          if ($('tm-gen-status')) $('tm-gen-status').textContent = 'Could not build clock problems with those settings.';
          return;
        }
        activeTitle = 'Custom Clock & Elapsed Set';
        $('tm-problems').value = res.lines.join('\n');
        $('tm-problems').dispatchEvent(new win.Event('input', { bubbles: true }));
        if ($('tm-gen-status')) $('tm-gen-status').textContent = 'Built: ' + res.summary;
        announce('Built custom clock problems: ' + res.summary);
      };
      $('tm-gen-build').addEventListener('click', function () { tmGenSeed = 20261218; runTmGen(false); });
      $('tm-gen-next').addEventListener('click', function () { runTmGen(true); });
    }
    if ($('tm-move-days')) {
      $('tm-move-days').addEventListener('change', function () {
        firmUpStore.moveOnDays = Math.max(1, Math.min(3, Number($('tm-move-days').value) || 2));
        persistFirmUpIfOptedIn();
      });
    }

    $('tm-load-firmup').addEventListener('click', function () { $('tm-firmup-file').click(); });
    $('tm-firmup-file').addEventListener('change', function () {
      var f = $('tm-firmup-file').files && $('tm-firmup-file').files[0];
      $('tm-firmup-file').value = '';
      if (!f) return;
      var sh = typeof window !== 'undefined' ? window.AlloPacketStudioHelpers : null;
      var withinLimit = (sh && typeof sh.isFileWithinLimit === 'function')
        ? sh.isFileWithinLimit(f, 2 * 1024 * 1024)
        : (typeof f.size === 'number' && Number.isFinite(f.size) && f.size >= 0 && f.size <= 2 * 1024 * 1024);
      if (!withinLimit) { $('tm-setup-status').textContent = 'That firm-up file is too large (max 2 MB).'; return; }
      f.text().then(function (txt) {
        var parsed = safeParseJson(txt);
        if (!parsed || parsed.kind !== FIRMUP_KIND) {
          $('tm-setup-status').textContent = 'That file is not a Clock & Time Studio firm-up (.json) file.';
          return;
        }
        firmUpStore = mergeFirmUpStores(firmUpStore, parsed);
        renderFirmUpBanner();
        $('tm-setup-status').textContent = 'Merged saved firm-up file (' + activeFirmUpEntries(firmUpStore).length + ' waiting firm-up problem(s)).';
      }, function () { $('tm-setup-status').textContent = 'Could not read that firm-up file.'; });
    });

    presetSel.value = initialPreset.id;
    applyPreset(initialPreset.id);
    loadLocalFirmUp();

    function stopWaitTimer() {
      if (waitTimer) { clearInterval(waitTimer); waitTimer = null; }
      $('tm-wait-wrap').hidden = true;
      $('tm-wait-bar').value = 0;
    }
    if (win && typeof win.addEventListener === 'function') win.addEventListener('pagehide', stopWaitTimer);

    function startWaitTimer() {
      stopWaitTimer();
      var waitMs = (win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.getStudioWaitMs === 'function')
        ? win.AlloPacketFamilyNote.getStudioWaitMs(doc, 5000) : 5000;
      if (waitMs <= 0) { $('tm-wait-wrap').hidden = true; return; }
      var start = Date.now();
      $('tm-wait-wrap').hidden = false;
      $('tm-wait-bar').max = waitMs;
      $('tm-wait-bar').value = 0;
      waitTimer = setInterval(function () {
        var elapsed = Math.min(waitMs, Date.now() - start);
        $('tm-wait-bar').value = elapsed;
        if (elapsed >= waitMs) { clearInterval(waitTimer); waitTimer = null; }
      }, 100);
    }

    function resetGroupMarks() {
      pendingGroupMarks = {};
      if (!session) return;
      session.learners().forEach(function (c) { pendingGroupMarks[c] = true; });
    }

    function renderGroupChips(visible) {
      var grid = $('tm-group-marks');
      grid.replaceChildren();
      if (!visible || !session || session.learners().length <= 1) {
        grid.hidden = true;
        return;
      }
      grid.hidden = false;
      session.learners().forEach(function (code) {
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'tm-student-chip';
        mathDI.groupButton(btn, code, pendingGroupMarks, session);
        grid.appendChild(btn);
      });
    }

    function renderBilingualBar(ph) {
      var bar = $('tm-bilingual-bar');
      var code = langSel.value;
      if (!code || !win.AlloPacketStationBilingual) { bar.hidden = true; return; }
      var pack = typeof win.AlloPacketStationBilingual.getLanguagePack === 'function'
        ? win.AlloPacketStationBilingual.getLanguagePack(code) : null;
      if (!pack) { bar.hidden = true; return; }
      bar.hidden = false;
      bar.setAttribute('dir', (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr');
      var s = pack.strings || {};
      var line = ph === 'inspect'
        ? (s.intro || s.directions_heading || pack.startLine || 'Look closely at the hour and minute hands.')
        : (ph === 'model' ? (s.show_worked_example || s.show_how || s.intro || 'Count hours and minutes together.')
          : (ph === 'fix' ? (s.try_again || s.missed || s.intro || 'Try again together.')
            : (s.intro_check || s.check || s.intro || 'Write the time and explain your steps.')));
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
      var showScaf = session.scaffoldShown();
      var isMulti = session.learners().length > 1;

      $('tm-progress').textContent = (session.turnIndex() + 1) + ' of ' + session.totalTurns();
      $('tm-tag').textContent = independent && !item.isRecheck && !item.isFirmUp ? 'Your turn' : item.isRecheck ? 'Delayed return' : (item.isFirmUp ? '1-min firm-up' : prob.tag);
      $('tm-task-text').textContent = prob.taskText;

      var ansBox = $('tm-ans-box');
      ansBox.textContent = rev ? prob.answerText : '?';
      ansBox.classList.toggle('tm-ans-revealed', rev);

      $('tm-cue-box').hidden = independent;
      $('tm-cue-box').textContent = independent ? '' : rev ? prob.proof : prob.cue;

      var visWrap = $('tm-visual');
      var tmWasOpen = !!visWrap.querySelector('details.math-model-table-disclosure[open]');
      visWrap.replaceChildren();
      visWrap.appendChild(buildClockElapsedSvg(doc, prob, showScaf ? 'scaffold' : 'setup', { revealAnswer: rev, independent: independent }));
      if (CORE && typeof CORE.mountVisualModelDisclosure === 'function') {
        var tmShowAns = rev || ph === 'fix';
        var tmRows = [];
        var tmSummary = '';
        if (prob.mode === 'tell') {
          var nextHr = (prob.start.h % 12) + 1;
          var minMark = Math.floor(prob.start.m / 5) || 12;
          var extraTicks = prob.start.m % 5;
          tmRows.push(['Short hour hand', 'In the ' + prob.start.h + ' o’clock zone (between ' + prob.start.h + ' and ' + nextHr + ')']);
          tmRows.push(['Long minute hand', extraTicks === 0 ? ('Points directly at numeral ' + minMark) : ('Points ' + extraTicks + ' tick(s) past numeral ' + minMark)]);
          tmRows.push(['Exact time', tmShowAns ? String(prob.answerText || '') : 'Hidden until Reveal']);
          tmSummary = 'Analog clock with short hour hand between ' + prob.start.h + ' and ' + nextHr + ' and long minute hand ' + (extraTicks === 0 ? ('at numeral ' + minMark) : (extraTicks + ' ticks past numeral ' + minMark)) + '.';
        } else {
          tmRows.push(['Start time', formatClock(prob.start.totalMin)]);
          tmRows.push([prob.mode === 'diff' ? 'End time' : 'Duration added', prob.mode === 'diff' ? formatClock(prob.end.totalMin) : formatDuration(prob.elapsedMin)]);
          if ((showScaf && !independent) || tmShowAns) {
            var jumpDesc = (prob.jumps || []).map(function (j) { return formatClock(j.from) + ' (' + j.label + ') → ' + formatClock(j.to); }).join('; ');
            tmRows.push(['Jump steps', jumpDesc || 'Direct step']);
          } else {
            tmRows.push(['Jump steps', 'Hidden until scaffold or Reveal']);
          }
          tmRows.push([prob.mode === 'diff' ? 'Elapsed duration' : 'End time', tmShowAns ? String(prob.answerText || '') : 'Hidden until Reveal']);
          tmSummary = 'Elapsed-time number line starting at ' + formatClock(prob.start.totalMin) + '. ' + (tmShowAns ? ('Answer: ' + prob.answerText + '.') : 'Answer hidden until Reveal.');
        }
        CORE.mountVisualModelDisclosure(doc, visWrap, {
          kind: 'time-' + String(prob.mode || 'tell'),
          caption: (prob.mode === 'tell' ? 'Analog clock hand positions' : 'Elapsed-time number line details'),
          summary: tmSummary,
          headers: ['Clock / Timeline Part', 'Detail'],
          rows: tmRows
        }, tmWasOpen);
      }

      renderBilingualBar(ph);
      $('tm-correction').hidden = ph !== 'fix';
      if ($('tm-undo')) $('tm-undo').hidden = !session.canUndo();

      var sBtn = $('tm-toggle-scaffold');
      sBtn.hidden = !(ph === 'inspect' || ph === 'model' || ph === 'check');
      sBtn.textContent = prob.mode === 'tell'
        ? (showScaf ? 'Hide hour zone & :05 ring (V)' : 'Show hour zone & :05 ring (V)')
        : (showScaf ? 'Hide jump arcs (V)' : 'Show jump arcs (V)');

      if (ph === 'inspect') {
        stopWaitTimer(); renderGroupChips(false);
        $('tm-step-label').textContent = 'Step 1 · Inspect & Estimate (I do)';
        $('tm-prompt').textContent = prob.mode === 'tell'
          ? 'Look at the shorter cobalt hour hand first. Ask: which hour zone is it inside?'
          : 'Estimate whether the answer crosses a new hour, then plan your jump to the friendly :00 hour.';
        $('tm-next-phase').hidden = false;
        $('tm-next-phase').textContent = prob.mode === 'tell' ? 'Show hour zone & :05 ring (Space)' : 'Model Mountains, Hills & Rocks (Space)';
        $('tm-reveal').hidden = true; $('tm-got-it').hidden = true; $('tm-not-yet').hidden = true;
        $('tm-save-group-turn').hidden = true;
      } else if (ph === 'model') {
        stopWaitTimer(); renderGroupChips(false);
        $('tm-step-label').textContent = 'Step 2 · Visual Scaffold & Strategy (We do)';
        $('tm-prompt').textContent = prob.mode === 'tell'
          ? 'Trace the shaded hour zone and skip-count by 5s around the crimson minute ring together.'
          : 'Trace each Mountain (+1 hr), Hill (+5/+10m), and Rock (+1m) jump together along the open number line.';
        $('tm-next-phase').hidden = false; $('tm-next-phase').textContent = 'Write answer on boards (Space)';
        $('tm-reveal').hidden = true; $('tm-got-it').hidden = true; $('tm-not-yet').hidden = true;
        $('tm-save-group-turn').hidden = true;
      } else if (ph === 'check') {
        $('tm-step-label').textContent = item.isRecheck ? 'Delayed return · Solve & Explain (You do)' : 'Step 3 · Write Time & Explain (You do)';
        $('tm-prompt').textContent = rev ? 'Answer and visual proof revealed. Mark Got it or Not yet.' : 'Students write the exact time or duration on boards and explain how they checked the hour.';
        $('tm-next-phase').hidden = true;
        $('tm-reveal').hidden = rev;
        if (isMulti) {
          renderGroupChips(true);
          $('tm-got-it').hidden = false; $('tm-got-it').textContent = 'All Got it (G)';
          $('tm-not-yet').hidden = true;
          $('tm-save-group-turn').hidden = false;
        } else {
          renderGroupChips(false);
          $('tm-got-it').hidden = false; $('tm-got-it').textContent = 'Got it (G)';
          $('tm-not-yet').hidden = false;
          $('tm-save-group-turn').hidden = true;
        }
        if (!rev) startWaitTimer(); else stopWaitTimer();
      } else if (ph === 'fix') {
        stopWaitTimer(); renderGroupChips(false);
        $('tm-step-label').textContent = 'Correction · Fix a clock or elapsed-time error right away';
        $('tm-prompt').textContent = 'Walk through the hour zone or each friendly-hour jump together.';
        $('tm-fix-proof').textContent = prob.proof;
        $('tm-fix-answer').textContent = prob.taskText + ' ' + prob.answerText;
        $('tm-next-phase').hidden = true; $('tm-reveal').hidden = true;
        $('tm-got-it').hidden = true; $('tm-not-yet').hidden = true;
        $('tm-save-group-turn').hidden = true;
      }
      if (mathDI) mathDI.renderSupport(doc, 'tm', session, renderLive, resetGroupMarks);
    }

    function finishSession() {
      stopWaitTimer();
      doc.body.classList.remove('tm-board-mode');
      if ($('tm-board-toggle')) $('tm-board-toggle').setAttribute('aria-pressed', 'false');
      lastSummary = session.summary();
      if (mathDI) mathDI.renderEvidence(doc, 'tm', lastSummary);
      firmUpStore = applyOutcomesToFirmUp(firmUpStore, lastSummary.outcomes, { moveOnDays: firmUpStore.moveOnDays });
      persistFirmUpIfOptedIn();
      renderFirmUpBanner();

      $('tm-live').hidden = true;
      $('tm-done').hidden = false;
      scrollIntoViewRespectingMotion(win, $('tm-done'), { block: 'start' });
      var total = lastSummary.outcomes.length;
      $('tm-done-lead').textContent = 'Taught ' + total + (total === 1 ? ' clock/time problem' : ' clock/time problems') + ' (' + activeTitle + '). Save the CSV for Add up results, print the worksheet, or launch Google Form Builder.';
      announce('Clock and elapsed-time lesson complete. Taught ' + total + (total === 1 ? ' problem.' : ' problems.'));
      var stats = $('tm-stats');
      stats.replaceChildren();
      [
        [String(lastSummary.firstTryRight.length) + ' / ' + total, 'Got it on first try'],
        [String(lastSummary.recheckRight.length), 'Corrected on return'],
        [String(lastSummary.needFirmUp.length), 'Queued for next firm-up']
      ].forEach(function (pair) {
        var box = doc.createElement('div');
        box.className = 'tm-stat';
        var st = doc.createElement('strong'); st.textContent = pair[0];
        var sp = doc.createElement('span'); sp.textContent = pair[1];
        box.appendChild(st); box.appendChild(sp);
        stats.appendChild(box);
      });
      if (lastSummary.needFirmUp.length) {
        $('tm-still-box').hidden = false;
        $('tm-still-list').textContent = lastSummary.needFirmUp.map(function (o) { return o.entry.raw; }).join(' · ');
      } else {
        $('tm-still-box').hidden = true;
      }
      if ($('tm-done-lesson-block')) {
        $('tm-done-lesson-block').setAttribute('href', buildLessonBlockHandoffHref(lastSummary && lastSummary.learners));
      }
      if ($('tm-group-breakdown') && win.AlloPacketFamilyNote && typeof win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable === 'function') {
        win.AlloPacketFamilyNote.renderSmallGroupBreakdownTable(doc, $('tm-group-breakdown'), lastSummary, {
          studioPage: 'packets-time-teach.html',
          labelOf: function (e) { return e ? (e.raw || '') : ''; },
          offlineQuizHrefOf: function (entries, code) { return buildOfflineQuizHandoffHref(code + ' — Time Exit Ticket', buildTimeFormLines(entries)); }
        });
      }
      $('tm-done-status').textContent = '';
    }

    $('tm-start').addEventListener('click', function () {
      var list = parseTimeLines($('tm-problems').value);
      var useFirmUp = $('tm-include-firmup') && $('tm-include-firmup').checked ? activeFirmUpEntries(firmUpStore) : [];
      if (!list.length && !useFirmUp.length) {
        $('tm-setup-status').textContent = 'Enter at least one problem (e.g., 2:50 or 10:45 + 25m) first.';
        return;
      }
      var sel = PRESETS.find(function (p) { return p.id === presetSel.value; });
      activeTitle = sel ? sel.title : 'Analog Clocks & Elapsed Time';
      session = createTimeSession(list, { firmUpEntries: useFirmUp, firmUpStore: firmUpStore, day: todayIso(), learners: parseLearnerCodes($('tm-learner').value) });
      resetGroupMarks();
      $('tm-setup-status').textContent = '';
      $('tm-setup').hidden = true;
      $('tm-done').hidden = true;
      $('tm-live').hidden = false;
      renderLive();
      scrollIntoViewRespectingMotion(win, $('tm-live'), { block: 'start' });
      announce('Started live clock and elapsed-time lesson: ' + activeTitle + '.');
    });

    function downloadSheet(list, statusEl) {
      var entries = list && list.length ? list : parseTimeLines($('tm-problems').value);
      if (!entries.length) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      var html = buildTimeWorksheetHtml(entries, { title: activeTitle, learners: $('tm-learner').value, cvdPalette: cvdPalette });
      var name = 'Packets-clock-elapsed-worksheet-' + todayIso() + '.html';
      downloadBlob(doc, win, name, html, 'text/html;charset=utf-8');
      if (statusEl) statusEl.textContent = 'Downloaded ' + name + ' (printable clock & open number-line worksheet).';
      announce('Downloaded printable clock worksheet ' + name + '.');
    }
    $('tm-print-sheet').addEventListener('click', function () { downloadSheet(null, $('tm-setup-status')); });
    $('tm-done-sheet').addEventListener('click', function () { downloadSheet(lastSummary && lastSummary.taughtEntries, $('tm-done-status')); });
    if ($('tm-done-family-note')) {
      $('tm-done-family-note').addEventListener('click', function () {
        if (!win.AlloPacketFamilyNote) return;
        var entries = (lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length)
          ? lastSummary.taughtEntries : parseTimeLines($('tm-problems').value);
        var name = 'Packets-clock-family-note-' + todayIso() + '.html';
        win.AlloPacketFamilyNote.downloadFamilyNote(doc, win, name, {
          title: activeTitle,
          studioLabel: 'Analog Clocks & Elapsed Time',
          items: entries.map(function (p) { return { primary: p.taskText + ' ' + p.answerText, secondary: p.tag }; }),
          homeTip: 'Look at a clock together tonight and ask: what time will it be in 25 minutes? Practice jumping to the friendly :00 hour first!',
          homeLang: langSel ? String(langSel.value || '') : '',
          stationBilingual: win.AlloPacketStationBilingual
        });
        $('tm-done-status').textContent = 'Downloaded ' + name + ' (2-per-page cut-apart family practice slip).';
      });
    }

    function openDriveForm(list, statusEl) {
      var entries = list && list.length ? list : parseTimeLines($('tm-problems').value);
      var href = buildDriveFormHandoffHref(activeTitle + ' Quick Check', buildTimeFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('tm-open-form-drive')) $('tm-open-form-drive').addEventListener('click', function () { openDriveForm(null, $('tm-setup-status')); });
    if ($('tm-done-open-form')) $('tm-done-open-form').addEventListener('click', function () { openDriveForm(lastSummary && lastSummary.taughtEntries, $('tm-done-status')); });
    function openOfflineQuiz(list, statusEl, suffix) {
      var entries = list && list.length ? list : parseTimeLines($('tm-problems').value);
      var href = buildOfflineQuizHandoffHref(activeTitle + (suffix || ' Exit Ticket'), buildTimeFormLines(entries));
      if (!href) { if (statusEl) statusEl.textContent = 'Enter at least one problem first.'; return; }
      win.location.href = href;
    }
    if ($('tm-open-offline-quiz')) $('tm-open-offline-quiz').addEventListener('click', function () { openOfflineQuiz(null, $('tm-setup-status'), ' Exit Ticket'); });
    if ($('tm-done-offline-quiz')) $('tm-done-offline-quiz').addEventListener('click', function () {
      var missed = lastSummary && Array.isArray(lastSummary.needFirmUp) && lastSummary.needFirmUp.length
        ? lastSummary.needFirmUp.map(function (o) { return o.entry; }) : null;
      openOfflineQuiz(missed || (lastSummary && lastSummary.taughtEntries), $('tm-done-status'), missed ? ' Firm-Up Exit Ticket' : ' Exit Ticket');
    });

    $('tm-copy-form-lines').addEventListener('click', function () {
      var list = parseTimeLines($('tm-problems').value);
      copyOrDownloadFormLines(doc, win, buildTimeFormLines(list), list.length, $('tm-setup-status'));
    });
    $('tm-done-copy-form').addEventListener('click', function () {
      var list = lastSummary && lastSummary.taughtEntries && lastSummary.taughtEntries.length
        ? lastSummary.taughtEntries : parseTimeLines($('tm-problems').value);
      copyOrDownloadFormLines(doc, win, buildTimeFormLines(list), list.length, $('tm-done-status'));
    });

    $('tm-toggle-scaffold').addEventListener('click', function () {
      if (!session) return;
      var shown = session.toggleScaffold();
      renderLive();
      announce(shown ? 'Showing visual time scaffold.' : 'Hiding visual time scaffold.');
    });
    $('tm-next-phase').addEventListener('click', function () {
      if (!session) return;
      var nextPh = session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Moved to ' + (nextPh === 'model' ? 'Step 2: Visual scaffold and strategy.' : (nextPh === 'check' ? 'Step 3: Write time and explain.' : 'next step.')));
    });
    $('tm-reveal').addEventListener('click', function () {
      if (!session) return;
      session.reveal();
      var cur = session.current();
      renderLive();
      announce(cur && cur.entry ? ('Revealed answer: ' + cur.entry.answerText + '.') : 'Revealed answer.');
    });
    $('tm-got-it').addEventListener('click', function () {
      if (!session) return;
      session.mark(true);
      resetGroupMarks();
      renderLive();
      announce('Marked Got it.');
    });
    $('tm-not-yet').addEventListener('click', function () {
      if (!session) return;
      session.mark(false);
      resetGroupMarks();
      renderLive();
      announce('Marked Not yet. Review visual time steps.');
    });
    $('tm-save-group-turn').addEventListener('click', function () {
      if (!session) return;
      session.markGroup(pendingGroupMarks);
      resetGroupMarks();
      renderLive();
      announce('Recorded small-group marks.');
    });
    $('tm-fix-continue').addEventListener('click', function () {
      if (!session) return;
      session.advancePhase();
      resetGroupMarks();
      renderLive();
      announce('Continuing to next problem.');
    });
    if ($('tm-undo')) {
      $('tm-undo').addEventListener('click', function () {
        if (session && session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); }
      });
    }
    $('tm-finish-early').addEventListener('click', function () { if (session) finishSession(); });
    $('tm-cancel').addEventListener('click', function () {
      stopWaitTimer(); doc.body.classList.remove('tm-board-mode');
      $('tm-live').hidden = true; $('tm-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('tm-setup'), { block: 'start' });
      announce('Returned to clock and elapsed-time setup.');
    });
    $('tm-teach-again').addEventListener('click', function () {
      $('tm-done').hidden = true; $('tm-setup').hidden = false;
      scrollIntoViewRespectingMotion(win, $('tm-setup'), { block: 'start' });
      announce('Ready to choose another clock deck.');
    });
    if ($('tm-reteach-missed')) {
      $('tm-reteach-missed').addEventListener('click', function () {
        var missedEntries = lastSummary && Array.isArray(lastSummary.needFirmUp)
          ? lastSummary.needFirmUp.map(function (o) { return o && o.entry; }).filter(Boolean)
          : [];
        if (!missedEntries.length) return;
        session = createTimeSession(missedEntries, {
          firmUpEntries: [],
          learners: (lastSummary && Array.isArray(lastSummary.learners) && lastSummary.learners.length)
            ? lastSummary.learners.slice()
            : parseLearnerCodes($('tm-learner').value)
        });
        resetGroupMarks();
        $('tm-done').hidden = true;
        $('tm-setup').hidden = true;
        $('tm-live').hidden = false;
        renderLive();
        scrollIntoViewRespectingMotion(win, $('tm-live'), { block: 'start' });
        announce('Started re-teach session for ' + missedEntries.length + ' missed problem(s).');
      });
    }
    CORE.mountShortcutToggle(doc, $('tm-board-toggle') && $('tm-board-toggle').parentNode, { toggleId: 'tm-board-toggle' });
    $('tm-board-toggle').addEventListener('click', function () {
      var on = doc.body.classList.toggle('tm-board-mode');
      $('tm-board-toggle').setAttribute('aria-pressed', String(on));
      announce(on ? 'Board mode turned on.' : 'Board mode turned off.');
    });
    if ($('tm-text-size')) {
      $('tm-text-size').addEventListener('click', function () {
        var on = doc.body.classList.toggle('tm-text-lg');
        $('tm-text-size').setAttribute('aria-pressed', String(on));
        $('tm-text-size').textContent = on ? 'Normal text (A)' : 'Larger text (A+)';
        announce(on ? 'Larger text turned on.' : 'Normal text restored.');
      });
    }

    function navigateControlGroup(tgt, key) {
      if (!tgt || typeof tgt.closest !== 'function') return false;
      var group = tgt.closest('.tm-board-tools, .tm-controls, #tm-group-marks');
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

      if (k === 'escape' && doc.body.classList.contains('tm-board-mode')) { ev.preventDefault(); CORE.wireBoardEscapeFocus(doc, { toggleId: 'tm-board-toggle' }); return; }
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

      if ($('tm-live').hidden || !session) return;
      var ph = session.phase();
      if (CORE.isSingleKeyDisabled(doc)) return;
      if (k === 'a' && $('tm-text-size')) { ev.preventDefault(); $('tm-text-size').click(); return; }
      if (k === 'b') { ev.preventDefault(); $('tm-board-toggle').click(); return; }
      if (k === 'c' && $('tm-cvd-toggle')) { ev.preventDefault(); $('tm-cvd-toggle').click(); return; }
      if (k === 'z' && session.canUndo()) { ev.preventDefault(); if (session.undo()) { resetGroupMarks(); renderLive(); announce('Undid last mark.'); } return; }
      if (k === 'v' && (ph === 'inspect' || ph === 'model' || ph === 'check')) { ev.preventDefault(); $('tm-toggle-scaffold').click(); return; }
      if (k === ' ' || k === 'enter') {
        if (tgt && typeof tgt.closest === 'function' && tgt.closest('button,a[href],summary,[role="button"],[role="tab"],[role="link"]')) return;
        if (ph === 'inspect' || ph === 'model') { ev.preventDefault(); $('tm-next-phase').click(); }
        else if (ph === 'fix') { ev.preventDefault(); $('tm-fix-continue').click(); }
      } else if (k === 'r' && ph === 'check' && !session.revealed()) {
        ev.preventDefault(); $('tm-reveal').click();
      } else if (k === 'g' && ph === 'check') {
        ev.preventDefault(); $('tm-got-it').click();
      } else if (k === 'n' && ph === 'check') {
        ev.preventDefault(); $('tm-not-yet').click();
      }
    });

    function currentCsv() { return buildTimeResultCsv(lastSummary, { title: activeTitle }); }
    $('tm-save-csv').addEventListener('click', function () {
      if (!lastSummary) return;
      var name = 'Packets-clock-elapsed-' + todayIso() + '.csv';
      downloadBlob(doc, win, name, currentCsv(), 'text/csv;charset=utf-8');
      $('tm-done-status').textContent = 'Saved ' + name + ' (readable by Add up results).';
      announce('Saved clock results CSV ' + name + '.');
    });
    $('tm-open-results').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-clock-elapsed-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-results.html', '#import-results'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('tm-send-drive').addEventListener('click', function () {
      if (!lastSummary) return;
      var csv = currentCsv(), name = 'Packets-clock-elapsed-' + todayIso() + '.csv';
      if (win.AlloPacketHandoff && typeof win.AlloPacketHandoff.redirect === 'function') {
        var bytes = new (win.TextEncoder || TextEncoder)().encode(csv);
        win.AlloPacketHandoff.redirect(
          { name: name, bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) },
          'packets-drive.html', '#deliver-file'
        ).catch(function () { downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8'); });
      } else downloadBlob(doc, win, name, csv, 'text/csv;charset=utf-8');
    });
    $('tm-save-firmup').addEventListener('click', function () {
      var name = 'Packets-time-firmup-' + todayIso() + '.json';
      downloadBlob(doc, win, name, JSON.stringify(firmUpStore, null, 2) + '\n', 'application/json;charset=utf-8');
      $('tm-done-status').textContent = 'Saved ' + name + ' (' + activeFirmUpEntries(firmUpStore).length + ' active firm-up problems).';
    });
  }

  function buildLessonBlockHandoffHref(learners) { return CORE.buildLessonBlockHandoffHref("time_elapsed_20", learners); }

  var api = {
    FIRMUP_KIND: FIRMUP_KIND,
    PRESETS: PRESETS,
    parseLearnerCodes: parseLearnerCodes,
    parseClockStr: parseClockStr,
    formatClock: formatClock,
    formatDuration: formatDuration,
    parseDurationStr: parseDurationStr,
    buildElapsedJumps: buildElapsedJumps,
    analyzeTimeLine: analyzeTimeLine,
    parseTimeLines: parseTimeLines,
    buildClockElapsedSvg: buildClockElapsedSvg,
    buildTimeFormLines: buildTimeFormLines,
    buildDriveFormHandoffHref: buildDriveFormHandoffHref,
    buildOfflineQuizHandoffHref: buildOfflineQuizHandoffHref,
    buildLessonBlockHandoffHref: buildLessonBlockHandoffHref,
    normalizeFirmUpStore: normalizeFirmUpStore,
    mergeFirmUpStores: mergeFirmUpStores,
    exportFirmUpStoreJson: exportFirmUpStoreJson,
    activeFirmUpEntries: activeFirmUpEntries,
    applyOutcomesToFirmUp: applyOutcomesToFirmUp,
    createTimeSession: createTimeSession,
    buildTimeResultCsv: buildTimeResultCsv,
    buildTimeWorksheetHtml: buildTimeWorksheetHtml,
    mount: mount
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.AlloPacketTimeTeach = api;
    if (typeof document !== 'undefined') mount(document, root);
  }
})(typeof window !== 'undefined' ? window : globalThis);
