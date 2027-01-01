// The math fact practice maker (packets-math-practice.html): three steps, then one practice file.
// Everything happens in this tab. The page asks for nothing but the scripts it names: it fetches nothing,
// and its rule (connect-src 'none') makes the browser refuse if it tried. A practice file of math facts has
// no sound and no pictures, so there is nothing else to get. The page runs without AI, and there is no
// account and no cookie. What it keeps on the device is listed under "About this page".
// The sets of facts, the teaching order, the known facts a set starts with and the plan of a rehearsal file
// all come from packet_math_practice_builder.js; this page only shows them and passes the choices on.
// 2026-11-13: subtraction and division sets, a title, a student's code name in the file, one file for each student in
// a .zip (packets_zip.js) and "Open a file I made" (packets_reopen.js readMath), as on the other makers.
(function () {
  'use strict';

  var STORE_KEY = 'alloflow-packets-math-practice/1';
  var PRESET_KEY = 'alloflow-math-presets/1';
  var MAX_PRESETS = 30;
  var TRY_PAGE = 'packets-try.html';
  var OWN = 'own';
  // 2026-11-13: subtraction and division sets beside addition and multiplication (packet_math_practice_builder.js).
  var OPS = ['add', 'sub', 'mul', 'div'];
  var KINDS = OPS.concat([OWN]);
  var MAX_STUDENTS = 40;   // "Make one for each student": files in one .zip, as on the other makers
  var METHOD_IDS = ['ccc', 'rehearsal'];
  var MAX_TYPED = 2000;
  var TIMES = String.fromCharCode(0xD7), MINUS = String.fromCharCode(0x2212), DIVIDE = String.fromCharCode(0xF7);
  var OKABE_ITO = {
    blue: '#0072B2',
    orange: '#E69F00',
    vermillion: '#D55E00',
    green: '#009E73',
    sky: '#56B4E9',
    purple: '#CC79A7'
  };
  var OKABE_ITO_OP_CUES = {
    add: { accent: OKABE_ITO.blue, borderStyle: 'solid', tag: 'ADD (+)' },
    sub: { accent: OKABE_ITO.vermillion, borderStyle: 'dashed', tag: 'SUB (-)' },
    mul: { accent: OKABE_ITO.green, borderStyle: 'double', tag: 'MUL (x)' },
    div: { accent: OKABE_ITO.purple, borderStyle: 'dotted', tag: 'DIV (/)' },
    own: { accent: OKABE_ITO.orange, borderStyle: 'solid', tag: 'OWN' }
  };
  var cvdPalette = false;

  function isCvdActive(opts) {
    if (opts && typeof opts.cvdPalette === 'boolean') return opts.cvdPalette;
    return !!(cvdPalette || (typeof document !== 'undefined' && document.documentElement && document.documentElement.getAttribute('data-cvd-palette') === 'okabe-ito'));
  }

  function prefersReducedMotion() {
    try {
      return !!(typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function scrollIntoViewRespectingMotion(node, opts) {
    if (!node || typeof node.scrollIntoView !== 'function') return;
    var behavior = prefersReducedMotion() ? 'auto' : ((opts && opts.behavior) || 'smooth');
    var block = (opts && opts.block) || 'nearest';
    try {
      node.scrollIntoView({ behavior: behavior, block: block });
    } catch (_) {
      try { node.scrollIntoView(); } catch (__) {}
    }
  }

  // ---------------------------------------------------------------------------
  // Pure Monochrome Printable Math Fact Practice Worksheet Builder (Wave 6)
  // Exposed on window.AlloMathWorksheet = { buildMathWorksheetHtml }.
  // Strictly monochrome (#000000, #ffffff, #808080), zero-network CSP, script-src 'none'.
  // ---------------------------------------------------------------------------
  function escHtml(value) {
    var _h = typeof window !== 'undefined' && window.AlloPacketStudioHelpers;
    if (_h && typeof _h.escHtml === 'function') return _h.escHtml(value);
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function normalizeOp(raw) {
    var s = String(raw || '').trim();
    if (s === 'add' || s === '+') return 'add';
    if (s === 'sub' || s === '-' || s === MINUS || s === '\u2013' || s === '\u2014') return 'sub';
    if (s === 'mul' || s === 'x' || s === 'X' || s === '*' || s === TIMES) return 'mul';
    if (s === 'div' || s === '/' || s === ':' || s === DIVIDE) return 'div';
    return '';
  }
  function opSymbol(op) {
    return op === 'add' ? '+' : op === 'sub' ? MINUS : op === 'mul' ? TIMES : op === 'div' ? DIVIDE : '';
  }
  function computeAnswer(a, b, op) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return '';
    if (op === 'add') return String(a + b);
    if (op === 'sub') return String(a - b);
    if (op === 'mul') return String(a * b);
    if (op === 'div' && b !== 0 && a % b === 0) return String(a / b);
    return '';
  }
  function classifyExtendedWorksheetFact(expr, answer, isExt) {
    var e = String(expr || '').trim();
    var a = String(answer == null ? '' : answer).trim();
    if (/=|__|[a-zA-Z]/.test(e)) return 'equation';
    if (/\d+\s*\/\s*\d+/.test(e) || /\d+\s*\/\s*\d+/.test(a)) return 'fraction';
    if (/\d\.\d|\.\d/.test(e) || /\d\.\d|\.\d/.test(a)) return 'decimal';
    if (/^\s*[-\u2212]|\(\s*[-\u2212]/.test(e) || /^\s*[-\u2212]/.test(a)) return 'signed';
    if (isExt || /\^|[\u00B2\u00B3]/.test(e)) return 'multi';
    return '';
  }
  function parseBinarySignedOrDecimal(expr) {
    var s = String(expr || '').trim();
    var m = /^([-\u2212]?\d+(?:\.\d+)?)\s*([-+xX*/:\u2212\u2013\u2014\u00D7\u00F7])\s*\(?([-\u2212]?\d+(?:\.\d+)?)\)?$/.exec(s);
    if (!m) return null;
    var pa = Number(m[1].replace(/\u2212/g, '-'));
    var pb = Number(m[3].replace(/\u2212/g, '-'));
    var pop = normalizeOp(m[2]);
    if (!Number.isFinite(pa) || !Number.isFinite(pb) || !pop) return null;
    return { a: pa, b: pb, op: pop };
  }
  function normalizeWorksheetFact(raw) {
    if (raw == null) return null;
    if (typeof raw === 'string') {
      var trimmed = raw.trim();
      if (!trimmed) return null;
      var m = /^(\d+)\s*([-+xX*/:\u2212\u2013\u2014\u00D7\u00F7])\s*(\d+)$/.exec(trimmed);
      if (m) {
        var pa = Number(m[1]), pb = Number(m[3]), pop = normalizeOp(m[2]);
        var ans0 = computeAnswer(pa, pb, pop);
        var ext0 = classifyExtendedWorksheetFact(pa + ' ' + opSymbol(pop) + ' ' + pb, ans0, false);
        return { a: pa, b: pb, op: pop, expr: pa + ' ' + opSymbol(pop) + ' ' + pb, hasEquals: false, answer: ans0, allowExtended: !!ext0, extKind: ext0 };
      }
      var sd = parseBinarySignedOrDecimal(trimmed);
      var extStr = classifyExtendedWorksheetFact(trimmed, '', false);
      if (sd && extStr !== 'fraction' && extStr !== 'equation') {
        var sdAns = sd.op === 'add' ? sd.a + sd.b : sd.op === 'sub' ? sd.a - sd.b : sd.op === 'mul' ? sd.a * sd.b : (sd.b !== 0 ? sd.a / sd.b : NaN);
        var sdAnsStr = Number.isFinite(sdAns) ? String(Math.round(sdAns * 1e6) / 1e6) : '';
        var sdKind = classifyExtendedWorksheetFact(trimmed, sdAnsStr, true);
        return { a: sd.a, b: sd.b, op: sd.op, expr: trimmed, hasEquals: false, answer: sdAnsStr, allowExtended: true, extKind: sdKind };
      }
      return { a: null, b: null, op: '', expr: trimmed, hasEquals: trimmed.indexOf('=') >= 0, answer: '', allowExtended: !!extStr, extKind: extStr };
    }
    var src = raw.fact && typeof raw.fact === 'object' ? raw.fact : raw;
    var op = normalizeOp(src.op);
    var a = src.a != null && src.a !== '' && Number.isFinite(Number(src.a)) ? Number(src.a) : null;
    var b = src.b != null && src.b !== '' && Number.isFinite(Number(src.b)) ? Number(src.b) : null;
    var customWord = raw.word != null ? String(raw.word).trim() : (raw.prompt != null ? String(raw.prompt).trim() : (raw.expr != null ? String(raw.expr).trim() : ''));
    if (customWord && (a === null || b === null || !op)) {
      var m2 = /^(\d+)\s*([-+xX*/:\u2212\u2013\u2014\u00D7\u00F7])\s*(\d+)$/.exec(customWord);
      if (m2) {
        a = Number(m2[1]);
        b = Number(m2[3]);
        op = normalizeOp(m2[2]);
      } else {
        var sd2 = parseBinarySignedOrDecimal(customWord);
        if (sd2 && !/\d+\s*\/\s*\d+/.test(customWord) && customWord.indexOf('=') < 0) {
          a = sd2.a;
          b = sd2.b;
          op = sd2.op;
        }
      }
    }
    var expr = customWord || (a !== null && b !== null && op ? (a + ' ' + opSymbol(op) + ' ' + b) : '');
    if (!expr) return null;
    var ans = raw.answer != null && raw.answer !== '' ? String(raw.answer).trim() : (a !== null && b !== null && op ? computeAnswer(a, b, op) : '');
    var isExtFlag = !!(raw.allowExtended || src.allowExtended);
    var extKind = raw.extKind || classifyExtendedWorksheetFact(expr, ans, isExtFlag);
    var wordStory = raw.wordStory != null ? String(raw.wordStory).trim() : '';
    return { a: a, b: b, op: op, expr: expr, hasEquals: expr.indexOf('=') >= 0, answer: ans, allowExtended: isExtFlag || !!extKind, extKind: extKind, wordStory: wordStory };
  }
  function formatMathExprHtml(raw) {
    var s = String(raw == null ? '' : raw);
    var re = /((?:[-\u2212])?)(\d+)\/([1-9]\d*)|([A-Za-z0-9)])\^([-\u2212]?\d+)|([\u00B2\u00B3])|(_{2,})/g;
    var out = [], last = 0, m;
    while ((m = re.exec(s)) !== null) {
      if (m.index > last) out.push(escHtml(s.slice(last, m.index)));
      if (m[2] != null && m[3] != null) {
        var sign = m[1] ? escHtml(m[1] === '-' ? MINUS : m[1]) : '';
        out.push(sign + '<span class="ws-frac" aria-label="' + escHtml((m[1] ? 'negative ' : '') + m[2] + ' over ' + m[3]) + '"><span class="ws-frac-num">' + escHtml(m[2]) + '</span><span class="ws-frac-den">' + escHtml(m[3]) + '</span></span>');
      } else if (m[4] != null && m[5] != null) {
        out.push(escHtml(m[4]) + '<sup>' + escHtml(m[5].replace('-', MINUS)) + '</sup>');
      } else if (m[6] != null) {
        out.push('<sup>' + (m[6] === '\u00B2' ? '2' : '3') + '</sup>');
      } else if (m[7] != null) {
        out.push('<span class="ws-blank" aria-label="blank"></span>');
      }
      last = re.lastIndex;
    }
    if (last < s.length) out.push(escHtml(s.slice(last)));
    return out.join('');
  }
  function appendFormattedMathDom(parent, raw) {
    var s = String(raw == null ? '' : raw);
    var re = /((?:[-\u2212])?)(\d+)\/([1-9]\d*)|([A-Za-z0-9)])\^([-\u2212]?\d+)|([\u00B2\u00B3])/g;
    var last = 0, m;
    while ((m = re.exec(s)) !== null) {
      if (m.index > last) parent.appendChild(doc.createTextNode(s.slice(last, m.index)));
      if (m[2] != null && m[3] != null) {
        if (m[1]) parent.appendChild(doc.createTextNode(m[1] === '-' ? MINUS : m[1]));
        var frac = el('span', 'ws-frac');
        frac.appendChild(el('span', 'ws-frac-num', m[2]));
        frac.appendChild(el('span', 'ws-frac-den', m[3]));
        parent.appendChild(frac);
      } else if (m[4] != null && m[5] != null) {
        parent.appendChild(doc.createTextNode(m[4]));
        parent.appendChild(el('sup', '', m[5].replace('-', MINUS)));
      } else if (m[6] != null) {
        parent.appendChild(el('sup', '', m[6] === '\u00B2' ? '2' : '3'));
      }
      last = re.lastIndex;
    }
    if (last < s.length) parent.appendChild(doc.createTextNode(s.slice(last)));
  }
  function svgTenFrame(a, b) {
    var total = a + b;
    var frames = total > 10 ? 2 : 1;
    var cell = 18, pad = 4, gap = 10;
    var frameW = cell * 5;
    var w = pad * 2 + frames * frameW + (frames - 1) * gap;
    var h = pad * 2 + cell * 2;
    var out = ['<svg class="aid-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="Ten-frame visual for ' + a + ' plus ' + b + '">'];
    var idx = 0;
    for (var f = 0; f < frames; f++) {
      var ox = pad + f * (frameW + gap);
      out.push('<rect x="' + ox + '" y="' + pad + '" width="' + frameW + '" height="' + (cell * 2) + '" fill="#ffffff" stroke="#000000" stroke-width="1.2"/>');
      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 5; c++) {
          var cx = ox + c * cell, cy = pad + r * cell;
          out.push('<rect x="' + cx + '" y="' + cy + '" width="' + cell + '" height="' + cell + '" fill="none" stroke="#808080" stroke-width="0.8"/>');
          if (idx < a) {
            out.push('<circle cx="' + (cx + cell / 2) + '" cy="' + (cy + cell / 2) + '" r="5.5" fill="#000000"/>');
          } else if (idx < total) {
            out.push('<circle cx="' + (cx + cell / 2) + '" cy="' + (cy + cell / 2) + '" r="5.2" fill="#ffffff" stroke="#000000" stroke-width="1.6"/>');
          }
          idx++;
        }
      }
    }
    out.push('</svg>');
    return out.join('');
  }
  function svgNumberLine(a, b, isSub) {
    var maxVal = isSub ? Math.max(10, a <= 20 ? 20 : a) : Math.max(10, a + b <= 20 ? 20 : a + b);
    var w = 220, h = 44, x0 = 12, x1 = w - 12, yLine = 30;
    var cue = 'Start at ' + a + ', jump ' + (isSub ? MINUS : '+') + b;
    var out = ['<svg class="aid-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="Number-line jump strip: ' + escHtml(cue) + '">'];
    out.push('<text x="' + (w / 2).toFixed(1) + '" y="10" text-anchor="middle" font-size="8.5" fill="#000000">' + escHtml(cue) + (isSub ? ' \u2190' : ' \u2192') + '</text>');
    out.push('<line x1="' + x0 + '" y1="' + yLine + '" x2="' + x1 + '" y2="' + yLine + '" stroke="#000000" stroke-width="1.4"/>');
    if (maxVal <= 20) {
      var step = (x1 - x0) / maxVal;
      for (var n = 0; n <= maxVal; n++) {
        var tx = (x0 + n * step).toFixed(1);
        var tall = n % 5 === 0 ? 5 : 3;
        out.push('<line x1="' + tx + '" y1="' + (yLine - tall) + '" x2="' + tx + '" y2="' + (yLine + tall) + '" stroke="#000000" stroke-width="' + (n % 5 === 0 ? '1.2' : '0.8') + '"/>');
        if (n % 5 === 0) out.push('<text x="' + tx + '" y="' + (h - 1) + '" text-anchor="middle" font-size="8" fill="#000000">' + n + '</text>');
      }
      var sx = x0 + Math.max(0, Math.min(maxVal, a)) * step;
      out.push('<circle cx="' + sx.toFixed(1) + '" cy="' + yLine + '" r="3.2" fill="#000000"/>');
      if (b > 0) {
        var dir = isSub ? -1 : 1;
        var ax1 = Math.max(x0 + 4, Math.min(x1 - 4, sx + dir * 18));
        out.push('<line x1="' + sx.toFixed(1) + '" y1="' + (yLine - 9) + '" x2="' + ax1.toFixed(1) + '" y2="' + (yLine - 9) + '" stroke="#808080" stroke-width="1.2"/>');
        out.push('<path d="M ' + (ax1 - dir * 3.5).toFixed(1) + ' ' + (yLine - 12) + ' L ' + ax1.toFixed(1) + ' ' + (yLine - 9) + ' L ' + (ax1 - dir * 3.5).toFixed(1) + ' ' + (yLine - 6) + '" fill="none" stroke="#808080" stroke-width="1.2"/>');
      }
    } else {
      var pStart = isSub ? x1 - 24 : x0 + 24;
      out.push('<circle cx="' + pStart + '" cy="' + yLine + '" r="3.2" fill="#000000"/>');
      out.push('<text x="' + pStart + '" y="' + (h - 1) + '" text-anchor="middle" font-size="8" fill="#000000">' + a + '</text>');
      if (b > 0) {
        var oDir = isSub ? -1 : 1;
        var oEnd = pStart + oDir * 30;
        out.push('<line x1="' + pStart + '" y1="' + (yLine - 9) + '" x2="' + oEnd + '" y2="' + (yLine - 9) + '" stroke="#808080" stroke-width="1.2"/>');
        out.push('<path d="M ' + (oEnd - oDir * 3.5) + ' ' + (yLine - 12) + ' L ' + oEnd + ' ' + (yLine - 9) + ' L ' + (oEnd - oDir * 3.5) + ' ' + (yLine - 6) + '" fill="none" stroke="#808080" stroke-width="1.2"/>');
      }
    }
    out.push('</svg>');
    return out.join('');
  }
  function svgArrayGrid(rows, cols, splitAfterFive) {
    var rCount = Math.min(rows, 10), cCount = Math.min(cols, 10);
    var step = 11, pad = 10;
    var w = pad * 2 + cCount * step;
    var h = pad * 2 + rCount * step;
    var out = ['<svg class="aid-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="Array dot grid of ' + rows + ' rows by ' + cols + ' columns' + (splitAfterFive ? ' divided after row 5' : '') + '">'];
    out.push('<rect x="' + (pad - 3) + '" y="' + (pad - 3) + '" width="' + (cCount * step + 6) + '" height="' + (rCount * step + 6) + '" fill="#ffffff" stroke="#808080" stroke-width="1" stroke-dasharray="2 2"/>');
    if (splitAfterFive) {
      var divider = pad + 5 * step;
      out.push('<line x1="4" x2="' + (w - 4) + '" y1="' + divider + '" y2="' + divider + '" stroke="#000000" stroke-width="2"/>');
    }
    for (var r = 0; r < rCount; r++) {
      for (var c = 0; c < cCount; c++) {
        out.push('<circle cx="' + (pad + c * step + step / 2) + '" cy="' + (pad + r * step + step / 2) + '" r="3.2" fill="#000000"/>');
      }
    }
    out.push('</svg>');
    return out.join('');
  }
  function svgEqualGroups(total, groups) {
    var gShow = Math.max(1, Math.min(groups, 10));
    var boxW = 20, boxH = 22, gap = 4, pad = 4;
    var rowW = gShow * boxW + Math.max(0, gShow - 1) * gap;
    var w = Math.max(150, pad * 2 + rowW);
    var startX = (w - rowW) / 2;
    var h = pad * 2 + boxH + 12;
    var label = 'Share ' + total + ' into ' + groups + ' equal groups';
    var out = ['<svg class="aid-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="Equal groups workspace: ' + escHtml(label) + '">'];
    out.push('<text x="' + (w / 2).toFixed(1) + '" y="10" text-anchor="middle" font-size="8" fill="#000000">' + escHtml(label) + '</text>');
    for (var g = 0; g < gShow; g++) {
      var bx = startX + g * (boxW + gap);
      out.push('<rect x="' + bx.toFixed(1) + '" y="14" width="' + boxW + '" height="' + boxH + '" rx="2" fill="#ffffff" stroke="#000000" stroke-width="1"/>');
    }
    out.push('</svg>');
    return out.join('');
  }
  function svgSignedNumberLine(a, b, op, expr) {
    var w = 228, h = 50, x0 = 14, x1 = w - 14, yLine = 32;
    var hasNums = Number.isFinite(a) && Number.isFinite(b) && (op === 'add' || op === 'sub');
    var maxSpan = hasNums ? Math.max(10, Math.ceil((Math.max(Math.abs(a), Math.abs(b)) + 2) / 5) * 5) : 10;
    if (maxSpan > 20) maxSpan = 20;
    var tickStep = maxSpan <= 10 ? 2 : 5;
    var cue = hasNums
      ? ('Start at ' + String(a).replace('-', MINUS) + ', move ' + (op === 'sub' ? (b >= 0 ? 'left ' + b : 'right ' + Math.abs(b)) : (b >= 0 ? 'right ' + b : 'left ' + Math.abs(b))))
      : (op === 'mul' || op === 'div' ? 'Same signs -> +, different signs -> ' + MINUS : 'Use 0 as your landmark');
    var out = ['<svg class="aid-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="Signed integer number line: ' + escHtml(cue) + '">'];
    out.push('<text x="' + (w / 2).toFixed(1) + '" y="10" text-anchor="middle" font-size="8.2" fill="#000000">' + escHtml(cue) + '</text>');
    out.push('<line x1="' + x0 + '" y1="' + yLine + '" x2="' + x1 + '" y2="' + yLine + '" stroke="#000000" stroke-width="1.4"/>');
    out.push('<path d="M ' + (x0 + 4) + ' ' + (yLine - 3) + ' L ' + x0 + ' ' + yLine + ' L ' + (x0 + 4) + ' ' + (yLine + 3) + '" fill="none" stroke="#000000" stroke-width="1.2"/>');
    out.push('<path d="M ' + (x1 - 4) + ' ' + (yLine - 3) + ' L ' + x1 + ' ' + yLine + ' L ' + (x1 - 4) + ' ' + (yLine + 3) + '" fill="none" stroke="#000000" stroke-width="1.2"/>');
    var xOf = function (v) { return x0 + 8 + ((v + maxSpan) / (2 * maxSpan)) * (x1 - x0 - 16); };
    for (var n = -maxSpan; n <= maxSpan; n += tickStep) {
      var tx = xOf(n).toFixed(1);
      var isZero = n === 0;
      var tall = isZero ? 7 : 4;
      out.push('<line x1="' + tx + '" y1="' + (yLine - tall) + '" x2="' + tx + '" y2="' + (yLine + tall) + '" stroke="#000000" stroke-width="' + (isZero ? '1.8' : '0.9') + '"/>');
      out.push('<text x="' + tx + '" y="' + (h - 2) + '" text-anchor="middle" font-size="' + (isZero ? '8.5' : '7.5') + '" font-weight="' + (isZero ? '700' : '400') + '" fill="#000000">' + (n < 0 ? MINUS + Math.abs(n) : String(n)) + '</text>');
    }
    if (hasNums && Math.abs(a) <= maxSpan) {
      var sx = xOf(a);
      out.push('<circle cx="' + sx.toFixed(1) + '" cy="' + yLine + '" r="3.4" fill="#000000"/>');
      var delta = op === 'sub' ? -b : b;
      if (delta !== 0) {
        var dir = delta > 0 ? 1 : -1;
        var ax1 = Math.max(x0 + 10, Math.min(x1 - 10, sx + dir * 22));
        out.push('<line x1="' + sx.toFixed(1) + '" y1="' + (yLine - 11) + '" x2="' + ax1.toFixed(1) + '" y2="' + (yLine - 11) + '" stroke="#808080" stroke-width="1.3"/>');
        out.push('<path d="M ' + (ax1 - dir * 3.8).toFixed(1) + ' ' + (yLine - 14) + ' L ' + ax1.toFixed(1) + ' ' + (yLine - 11) + ' L ' + (ax1 - dir * 3.8).toFixed(1) + ' ' + (yLine - 8) + '" fill="none" stroke="#808080" stroke-width="1.3"/>');
      }
    }
    out.push('</svg>');
    return out.join('');
  }
  function svgFractionBars(expr) {
    var w = 228, h = 66, bx = 34, bw = 182, bh = 14;
    var fracs = [];
    var re = /([-\u2212]?\d+)\/([1-9]\d*)/g, m;
    while ((m = re.exec(String(expr || ''))) !== null && fracs.length < 2) {
      fracs.push({ n: Number(m[1].replace(/\u2212/g, '-')), d: Number(m[2]), raw: m[1].replace('-', MINUS) + '/' + m[2] });
    }
    var out = ['<svg class="aid-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="Monochrome fraction bar model for ' + escHtml(expr) + '">'];
    out.push('<text x="' + (bx + bw / 2).toFixed(1) + '" y="9" text-anchor="middle" font-size="7.8" fill="#000000">1 whole (align equal-size parts)</text>');
    var drawBar = function (y, f) {
      var parts = Math.max(1, Math.min(f.d, 12));
      var shaded = Math.max(0, Math.min(Math.abs(f.n), parts));
      out.push('<text x="' + (bx - 4) + '" y="' + (y + 10) + '" text-anchor="end" font-size="8.2" font-weight="700" fill="#000000">' + escHtml(f.raw) + '</text>');
      out.push('<rect x="' + bx + '" y="' + y + '" width="' + bw + '" height="' + bh + '" fill="#ffffff" stroke="#000000" stroke-width="1.2"/>');
      var cw = bw / parts;
      for (var i = 0; i < parts; i++) {
        var cx = bx + i * cw;
        if (i < shaded) {
          out.push('<rect x="' + (cx + 0.6).toFixed(1) + '" y="' + (y + 0.6) + '" width="' + Math.max(1, cw - 1.2).toFixed(1) + '" height="' + (bh - 1.2) + '" fill="#808080"/>');
        }
        if (i > 0) {
          out.push('<line x1="' + cx.toFixed(1) + '" y1="' + y + '" x2="' + cx.toFixed(1) + '" y2="' + (y + bh) + '" stroke="#000000" stroke-width="0.9"/>');
        }
      }
    };
    if (fracs[0]) drawBar(14, fracs[0]);
    if (fracs[1]) drawBar(32, fracs[1]);
    var blankY = fracs.length >= 2 ? 50 : 32;
    out.push('<text x="' + (bx - 4) + '" y="' + (blankY + 9) + '" text-anchor="end" font-size="7.5" fill="#000000">Work</text>');
    out.push('<rect x="' + bx + '" y="' + blankY + '" width="' + bw + '" height="12" fill="#ffffff" stroke="#808080" stroke-width="1" stroke-dasharray="3 2"/>');
    out.push('</svg>');
    return out.join('');
  }
  function svgDecimalPlaceGrid(expr) {
    var w = 228, h = 68;
    var cols = [
      { label: 'Tens', w: 38 },
      { label: 'Ones', w: 38 },
      { label: '.', w: 18, dot: true },
      { label: 'Tenths', w: 46 },
      { label: 'Hund.', w: 46 }
    ];
    var ox = 22, oy = 16, rowH = 15;
    var totalW = cols.reduce(function (s, c) { return s + c.w; }, 0);
    var out = ['<svg class="aid-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="Decimal place-value alignment grid for ' + escHtml(expr) + '">'];
    out.push('<text x="' + (w / 2).toFixed(1) + '" y="10" text-anchor="middle" font-size="8" fill="#000000">Line up decimal points by place value</text>');
    var x = ox;
    for (var ci = 0; ci < cols.length; ci++) {
      var col = cols[ci];
      out.push('<rect x="' + x + '" y="' + oy + '" width="' + col.w + '" height="13" fill="#ffffff" stroke="#000000" stroke-width="1"/>');
      out.push('<text x="' + (x + col.w / 2).toFixed(1) + '" y="' + (oy + 9.5) + '" text-anchor="middle" font-size="' + (col.dot ? '10' : '7.5') + '" font-weight="700" fill="#000000">' + escHtml(col.label) + '</text>');
      for (var r = 0; r < 3; r++) {
        var ry = oy + 13 + r * rowH;
        out.push('<rect x="' + x + '" y="' + ry + '" width="' + col.w + '" height="' + rowH + '" fill="#ffffff" stroke="' + (r === 2 ? '#000000' : '#808080') + '" stroke-width="' + (r === 2 ? '1.1' : '0.8') + '"/>');
        if (col.dot) {
          out.push('<circle cx="' + (x + col.w / 2).toFixed(1) + '" cy="' + (ry + rowH / 2 + 2).toFixed(1) + '" r="1.6" fill="#000000"/>');
        }
      }
      x += col.w;
    }
    var lineY = oy + 13 + 2 * rowH;
    out.push('<line x1="' + (ox - 10) + '" y1="' + lineY + '" x2="' + (ox + totalW) + '" y2="' + lineY + '" stroke="#000000" stroke-width="1.6"/>');
    out.push('</svg>');
    return out.join('');
  }
  function svgEquationBalance(expr) {
    var w = 228, h = 62;
    var parts = String(expr || '').split('=');
    var lhs = parts[0] ? parts[0].trim().slice(0, 18) : String(expr || '').trim().slice(0, 18);
    var rhs = parts[1] ? parts[1].trim().slice(0, 18) : '?';
    var out = ['<svg class="aid-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="Equation balance scale: ' + escHtml(lhs) + ' equals ' + escHtml(rhs) + '">'];
    out.push('<text x="' + (w / 2).toFixed(1) + '" y="10" text-anchor="middle" font-size="7.8" fill="#000000">Keep both sides equal to isolate the unknown</text>');
    out.push('<rect x="16" y="16" width="76" height="20" rx="2" fill="#ffffff" stroke="#000000" stroke-width="1.2"/>');
    out.push('<text x="54" y="29" text-anchor="middle" font-size="9.5" font-weight="700" fill="#000000">' + escHtml(lhs) + '</text>');
    out.push('<rect x="136" y="16" width="76" height="20" rx="2" fill="#ffffff" stroke="#000000" stroke-width="1.2"/>');
    out.push('<text x="174" y="29" text-anchor="middle" font-size="9.5" font-weight="700" fill="#000000">' + escHtml(rhs) + '</text>');
    out.push('<text x="114" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#000000">=</text>');
    out.push('<line x1="28" y1="40" x2="200" y2="40" stroke="#000000" stroke-width="2"/>');
    out.push('<polygon points="114,41 102,57 126,57" fill="#ffffff" stroke="#000000" stroke-width="1.4"/>');
    out.push('<line x1="88" y1="57" x2="140" y2="57" stroke="#000000" stroke-width="1.4"/>');
    out.push('</svg>');
    return out.join('');
  }
  function svgPartWhole(label) {
    var w = 150, h = 38;
    return '<svg class="aid-svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" focusable="false" aria-label="Strategy workspace">' +
      '<rect x="2" y="2" width="146" height="16" fill="#ffffff" stroke="#000000" stroke-width="1.2"/>' +
      '<rect x="2" y="20" width="72" height="16" fill="#ffffff" stroke="#808080" stroke-width="1"/>' +
      '<rect x="76" y="20" width="72" height="16" fill="#ffffff" stroke="#808080" stroke-width="1"/>' +
      '<text x="75" y="13" text-anchor="middle" font-size="8" fill="#000000">' + escHtml(label) + '</text>' +
      '</svg>';
  }
  function strategyAidFor(item) {
    if (!item) return svgPartWhole('Show your thinking');
    if (item.extKind === 'equation') return svgEquationBalance(item.expr);
    if (item.extKind === 'fraction') return svgFractionBars(item.expr);
    if (item.extKind === 'decimal') return svgDecimalPlaceGrid(item.expr);
    if (item.extKind === 'signed') return svgSignedNumberLine(item.a, item.b, item.op, item.expr);
    if (item.hasEquals || item.a === null || item.b === null || !item.op) {
      return svgPartWhole('Show your thinking');
    }
    if (item.op === 'add') {
      if (item.a >= 0 && item.b >= 0 && item.a <= 10 && item.b <= 10 && item.a + item.b <= 20) {
        return svgTenFrame(item.a, item.b);
      }
      return svgNumberLine(item.a, item.b, false);
    }
    if (item.op === 'sub') {
      return svgNumberLine(item.a, item.b, true);
    }
    if (item.op === 'mul') {
      if (item.a >= 1 && item.a <= 10 && item.b >= 1 && item.b <= 10) {
        return svgArrayGrid(item.a, item.b);
      }
      return svgPartWhole(item.a + ' groups of ' + item.b);
    }
    if (item.op === 'div') {
      if (item.b >= 1 && item.b <= 10 && item.a >= 0 && item.a <= 100 && item.a % item.b === 0) {
        return svgEqualGroups(item.a, item.b);
      }
      return svgPartWhole(item.a + ' split by ' + item.b);
    }
    return svgPartWhole('Show your thinking');
  }
  function visualModelSpecFor(item) {
    if (!item || item.hasEquals || item.a === null || item.b === null || !item.op) {
      return {
        kind: 'part-whole',
        caption: 'Strategy workspace model',
        summary: 'Part-whole strategy box for ' + (item && item.expr ? item.expr : 'this problem') + '.',
        headers: ['Region', 'Contents'],
        rows: [
          ['Whole bar', (item && item.expr) ? item.expr : 'Show your thinking'],
          ['Part 1', 'Blank workspace'],
          ['Part 2', 'Blank workspace']
        ]
      };
    }
    if (item.op === 'add') {
      if (item.a >= 0 && item.b >= 0 && item.a <= 10 && item.b <= 10 && item.a + item.b <= 20) {
        var frames = (item.a + item.b) > 10 ? 2 : 1;
        return {
          kind: 'ten-frame',
          caption: 'Ten-frame model for ' + item.expr,
          summary: (frames === 2 ? 'Two ten-frames' : 'One ten-frame') + ' showing ' + item.a + ' solid dots and ' + item.b + ' open dots.',
          headers: ['Part', 'Count'],
          rows: [
            ['Frames shown', String(frames)],
            ['First addend (solid dots)', String(item.a)],
            ['Second addend (open dots)', String(item.b)]
          ]
        };
      }
      return {
        kind: 'number-line',
        caption: 'Number line jump model for ' + item.expr,
        summary: 'Start at ' + item.a + ' and jump forward +' + item.b + '.',
        headers: ['Step', 'Value'],
        rows: [
          ['Start', String(item.a)],
          ['Direction', 'Right (add)'],
          ['Jump distance', '+' + item.b]
        ]
      };
    }
    if (item.op === 'sub') {
      return {
        kind: 'number-line',
        caption: 'Number line jump model for ' + item.expr,
        summary: 'Start at ' + item.a + ' and jump left ' + MINUS + item.b + '.',
        headers: ['Step', 'Value'],
        rows: [
          ['Start', String(item.a)],
          ['Direction', 'Left (subtract)'],
          ['Jump distance', MINUS + item.b]
        ]
      };
    }
    if (item.op === 'mul') {
      if (item.a >= 1 && item.a <= 10 && item.b >= 1 && item.b <= 10) {
        return {
          kind: 'area-model',
          caption: 'Dot array model for ' + item.expr,
          summary: 'Dot array with ' + item.a + ' equal rows and ' + item.b + ' dots in each row.',
          headers: ['Dimension', 'Count'],
          rows: [
            ['Rows', String(item.a)],
            ['Columns per row', String(item.b)]
          ]
        };
      }
      return {
        kind: 'part-whole',
        caption: 'Equal-groups model for ' + item.expr,
        summary: item.a + ' equal groups of ' + item.b + '.',
        headers: ['Feature', 'Value'],
        rows: [
          ['Number of groups', String(item.a)],
          ['Size of each group', String(item.b)]
        ]
      };
    }
    if (item.op === 'div') {
      return {
        kind: 'groups',
        caption: 'Equal-groups sharing model for ' + item.expr,
        summary: 'Share ' + item.a + ' equally into ' + item.b + ' boxes.',
        headers: ['Feature', 'Value'],
        rows: [
          ['Total to share', String(item.a)],
          ['Equal group boxes', String(item.b)]
        ]
      };
    }
    return {
      kind: 'part-whole',
      caption: 'Strategy workspace model',
      summary: 'Strategy workspace for ' + item.expr + '.',
      headers: ['Feature', 'Value'],
      rows: [['Expression', item.expr]]
    };
  }
  function createVisualModelDisclosure(targetDoc, item, opts) {
    var d = targetDoc || document;
    var spec = visualModelSpecFor(item);
    var renderer = typeof window === 'object' && window.AlloPacketMathRender;
    if (renderer && typeof renderer.createVisualModelDisclosure === 'function') {
      return renderer.createVisualModelDisclosure(d, spec, opts);
    }
    var o = opts || {};
    var details = d.createElement('details');
    details.className = 'math-model-table-disclosure';
    details.setAttribute('data-model-kind', spec.kind);
    if (o.open === true) details.open = true;
    var sum = d.createElement('summary');
    sum.textContent = o.summaryLabel || 'Show visual model as text and table';
    details.appendChild(sum);
    var body = d.createElement('div');
    body.className = 'math-model-table-body';
    var p = d.createElement('p');
    p.className = 'math-model-text-summary';
    p.textContent = spec.summary;
    body.appendChild(p);
    var tbl = d.createElement('table');
    tbl.className = 'math-model-data-table';
    var cap = d.createElement('caption');
    cap.textContent = spec.caption;
    tbl.appendChild(cap);
    var thead = d.createElement('thead');
    var htr = d.createElement('tr');
    spec.headers.forEach(function (h) {
      var th = d.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = h;
      htr.appendChild(th);
    });
    thead.appendChild(htr);
    tbl.appendChild(thead);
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
    tbl.appendChild(tbody);
    body.appendChild(tbl);
    details.appendChild(body);
    return details;
  }
  function visualModelDisclosureHtml(item, opts) {
    var spec = visualModelSpecFor(item);
    var renderer = typeof window === 'object' && window.AlloPacketMathRender;
    if (renderer && typeof renderer.visualModelDisclosureHtml === 'function') {
      return renderer.visualModelDisclosureHtml(spec, opts);
    }
    var label = escHtml((opts && opts.summaryLabel) || 'Show visual model as text and table');
    var out = ['<details class="math-model-table-disclosure" data-model-kind="' + escHtml(spec.kind) + '"><summary>' + label + '</summary><div class="math-model-table-body">'];
    out.push('<p class="math-model-text-summary">' + escHtml(spec.summary) + '</p>');
    out.push('<table class="math-model-data-table"><caption>' + escHtml(spec.caption) + '</caption><thead><tr>');
    for (var h = 0; h < spec.headers.length; h++) out.push('<th scope="col">' + escHtml(spec.headers[h]) + '</th>');
    out.push('</tr></thead><tbody>');
    for (var r = 0; r < spec.rows.length; r++) {
      out.push('<tr>');
      for (var c = 0; c < spec.rows[r].length; c++) {
        out.push(c === 0 ? '<th scope="row">' + escHtml(spec.rows[r][c]) + '</th>' : '<td>' + escHtml(spec.rows[r][c]) + '</td>');
      }
      out.push('</tr>');
    }
    out.push('</tbody></table></div></details>');
    return out.join('');
  }
  function renderFactMath(container, expr, opts) {
    if (!container) return null;
    var renderer = typeof window === 'object' && window.AlloPacketMathRender;
    if (renderer && typeof renderer.renderMathInto === 'function') {
      return renderer.renderMathInto(container, expr, opts);
    }
    var targetDoc = (opts && opts.doc) || container.ownerDocument || document;
    var ns = ['http:', '', 'www.w3.org', '1998', 'Math', 'MathML'].join('/');
    var math = targetDoc.createElementNS(ns, 'math');
    math.setAttribute('xmlns', ns);
    math.setAttribute('display', (opts && (opts.display === 'block' || opts.displayMode)) ? 'block' : 'inline');
    var mtext = targetDoc.createElementNS(ns, 'mtext');
    mtext.textContent = String(expr == null ? '' : expr);
    math.appendChild(mtext);
    container.replaceChildren(math);
    return math;
  }
  function createMathMLElement(targetDoc, expr, opts) {
    var renderer = typeof window === 'object' && window.AlloPacketMathRender;
    if (renderer && typeof renderer.createMathMLElement === 'function') {
      return renderer.createMathMLElement(expr, Object.assign({}, opts || {}, { doc: targetDoc || document }));
    }
    var d = targetDoc || document;
    var ns = ['http:', '', 'www.w3.org', '1998', 'Math', 'MathML'].join('/');
    var math = d.createElementNS(ns, 'math');
    math.setAttribute('xmlns', ns);
    math.setAttribute('display', (opts && (opts.display === 'block' || opts.displayMode)) ? 'block' : 'inline');
    var mtext = d.createElementNS(ns, 'mtext');
    mtext.textContent = String(expr == null ? '' : expr);
    math.appendChild(mtext);
    return math;
  }
  function toSpokenMath(expr) {
    var renderer = typeof window === 'object' && window.AlloPacketMathRender;
    if (renderer && typeof renderer.toSpokenMath === 'function') {
      return renderer.toSpokenMath(expr);
    }
    return String(expr == null ? '' : expr)
      .replace(/\+/g, ' plus ')
      .replace(/[\u2212-]/g, ' minus ')
      .replace(/[\u00d7*xX]/g, ' times ')
      .replace(/[\u00f7/]/g, ' divided by ')
      .replace(/=/g, ' equals ')
      .replace(/\s+/g, ' ').trim();
  }
  var SVG_XMLNS = 'http:' + '/' + '/www.w3.org/2000/svg';
  var WS_DENSITY = {
    compact: {
      name: 'compact',
      pageMargin: '9mm',
      bodyPad: '9mm',
      metaSize: '11.5px',
      titleSize: '17px',
      dirSize: '11.5px',
      itemSize: '13.5px',
      stackSize: '17px',
      stackAnsH: '18px',
      cardTopSize: '15px',
      gridGap: '8px 12px',
      scaffoldGap: '8px',
      itemPad: '5px 4px',
      cardPad: '7px',
      workMinH: '26px',
      akSize: '12px'
    },
    standard: {
      name: 'standard',
      pageMargin: '12mm',
      bodyPad: '12mm',
      metaSize: '13px',
      titleSize: '20px',
      dirSize: '13px',
      itemSize: '16px',
      stackSize: '21px',
      stackAnsH: '26px',
      cardTopSize: '17px',
      gridGap: '12px 18px',
      scaffoldGap: '12px',
      itemPad: '8px 6px',
      cardPad: '10px',
      workMinH: '36px',
      akSize: '14px'
    },
    primary: {
      name: 'primary',
      pageMargin: '14mm',
      bodyPad: '14mm',
      metaSize: '15px',
      titleSize: '24px',
      dirSize: '15px',
      itemSize: '21px',
      stackSize: '27px',
      stackAnsH: '36px',
      cardTopSize: '21px',
      gridGap: '16px 20px',
      scaffoldGap: '14px',
      itemPad: '12px 8px',
      cardPad: '13px',
      workMinH: '52px',
      akSize: '15px'
    }
  };
  var WS_FONT_STACKS = {
    arial: { key: 'arial', docxName: 'Arial', stack: 'Arial, Helvetica, sans-serif', letterSpacing: '0', wordSpacing: 'normal', lineHeight: '1.4' },
    lexend: { key: 'lexend', docxName: 'Lexend', stack: "'Lexend', 'Atkinson Hyperlegible', Verdana, Arial, sans-serif", letterSpacing: '0.02em', wordSpacing: '0.04em', lineHeight: '1.5' },
    atkinson: { key: 'atkinson', docxName: 'Atkinson Hyperlegible', stack: "'Atkinson Hyperlegible', 'Lexend', Verdana, Arial, sans-serif", letterSpacing: '0.02em', wordSpacing: '0.04em', lineHeight: '1.5' },
    opendyslexic: { key: 'opendyslexic', docxName: 'OpenDyslexic', stack: "'OpenDyslexic', 'Comic Sans MS', Verdana, sans-serif", letterSpacing: '0.04em', wordSpacing: '0.12em', lineHeight: '1.55' },
    andika: { key: 'andika', docxName: 'Andika', stack: "'Andika', Verdana, Arial, sans-serif", letterSpacing: '0.015em', wordSpacing: '0.03em', lineHeight: '1.5' }
  };
  function resolveWsDensity(raw) {
    var key = String(raw == null ? 'standard' : raw).trim().toLowerCase();
    if (key === 'compact' || key === 'tight') return WS_DENSITY.compact;
    if (key === 'primary' || key === 'large' || key === 'k1') return WS_DENSITY.primary;
    return WS_DENSITY.standard;
  }
  function resolveWsFont(raw) {
    var val = String(raw == null ? '' : raw).trim();
    if (!val) return WS_FONT_STACKS.arial;
    var lower = val.toLowerCase();
    if (lower === 'arial' || lower === 'default' || lower === 'standard') return WS_FONT_STACKS.arial;
    if (lower === 'lexend' || lower === 'easy-read' || lower === 'easyread') return WS_FONT_STACKS.lexend;
    if (lower === 'atkinson' || lower === 'atkinson hyperlegible') return WS_FONT_STACKS.atkinson;
    if (lower === 'opendyslexic' || lower === 'dyslexic' || lower === 'comic') return WS_FONT_STACKS.opendyslexic;
    if (lower === 'andika' || lower === 'andika (sil)' || lower === 'andika sil') return WS_FONT_STACKS.andika;
    var safe = val.replace(/[{}<>;\r\n]/g, '').trim();
    if (!safe) return WS_FONT_STACKS.arial;
    var isDys = /opendyslexic|comic/i.test(safe);
    var isAndika = /andika/i.test(safe);
    var isEasy = /lexend|atkinson/i.test(safe);
    return {
      key: isDys ? 'opendyslexic' : (isAndika ? 'andika' : (isEasy ? 'lexend' : 'custom')),
      docxName: isDys ? 'OpenDyslexic' : (isAndika ? 'Andika' : (/atkinson/i.test(safe) ? 'Atkinson Hyperlegible' : (isEasy ? 'Lexend' : safe.split(',')[0].replace(/['"]/g, '').trim() || 'Arial'))),
      stack: safe,
      letterSpacing: isDys ? '0.04em' : (isAndika ? '0.015em' : (isEasy ? '0.02em' : '0')),
      wordSpacing: isDys ? '0.12em' : (isAndika ? '0.03em' : (isEasy ? '0.04em' : 'normal')),
      lineHeight: isDys ? '1.55' : ((isEasy || isAndika) ? '1.5' : '1.4')
    };
  }
  function resolveWsForm(raw) {
    var f = String(raw == null ? 'A' : raw).trim().toUpperCase();
    return (f === 'B' || f === 'C') ? f : 'A';
  }
  function resolveWsPageSize(raw) {
    var p = String(raw == null ? 'letter' : raw).trim().toLowerCase();
    return p === 'a4' ? 'a4' : 'letter';
  }
  function hashSeed32(text) {
    var h = 2166136261 >>> 0;
    var s = String(text || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) >>> 0);
    }
    return (h >>> 0) || 1;
  }
  function seededNext(stateObj) {
    stateObj.v = (stateObj.v + 0x6D2B79F5) >>> 0;
    var t = stateObj.v;
    t = Math.imul ? Math.imul(t ^ (t >>> 15), t | 1) : (((t ^ (t >>> 15)) * (t | 1)) >>> 0);
    t ^= t + (Math.imul ? Math.imul(t ^ (t >>> 7), t | 61) : (((t ^ (t >>> 7)) * (t | 61)) >>> 0));
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function seededShuffle(items, seedStr) {
    var out = items.slice();
    var st = { v: hashSeed32(seedStr) };
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(seededNext(st) * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }
  function sameOrder(a, b) {
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function shuffleFactsForForm(items, formRaw, seedBase) {
    var list = Array.isArray(items) ? items.slice() : [];
    var form = resolveWsForm(formRaw);
    if (form === 'A' || list.length < 2) return list;
    var base = String(seedBase || 'math-worksheet');
    var formB = seededShuffle(list, base + '|form:B');
    if (sameOrder(formB, list)) formB = list.slice(1).concat(list.slice(0, 1));
    if (form === 'B') return formB;
    var formC = seededShuffle(list, base + '|form:C');
    if (sameOrder(formC, list) || sameOrder(formC, formB)) {
      formC = list.slice().reverse();
      if (sameOrder(formC, list) || sameOrder(formC, formB)) {
        formC = formB.slice(1).concat(formB.slice(0, 1));
      }
    }
    return formC;
  }
  function strategyAidSvgDataUri(item) {
    if (!item) return '';
    var svg = strategyAidFor(item);
    if (!svg) return '';
    if (svg.indexOf('xmlns=') < 0) {
      svg = svg.replace('<svg ', '<svg xmlns="' + SVG_XMLNS + '" ');
    }
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function renderVerticalStackHtml(item) {
    if (item && item.op === 'div') {
      return '<div class="ws-div" aria-label="' + escHtml(item.expr) + '">' +
        '<span class="ws-div-by">' + escHtml(item.b) + '</span>' +
        '<span class="ws-div-in">' + escHtml(item.a) + '</span>' +
        '</div>';
    }
    var sym = opSymbol(item.op);
    return '<div class="ws-stack" aria-label="' + escHtml(item.expr) + '">' +
      '<span class="ws-stack-a">' + escHtml(item.a) + '</span>' +
      '<span class="ws-stack-op">' + escHtml(sym) + '</span>' +
      '<span class="ws-stack-b">' + escHtml(item.b) + '</span>' +
      '<span class="ws-stack-ans" aria-label="blank"></span>' +
      '</div>';
  }
  function isStackableFact(item) {
    if (!item || item.hasEquals || item.a === null || item.b === null || !item.op) return false;
    if (item.extKind === 'equation' || item.extKind === 'fraction' || item.extKind === 'decimal' || item.extKind === 'signed') return false;
    return true;
  }
  function wsSelfReflectionHtml(enabled) {
    if (!enabled) return '';
    return '<aside class="ws-self-reflect" data-self-reflection="true" aria-label="Student self-reflection">'
      + '<p class="ws-self-reflect-head">How did this feel?</p>'
      + '<div class="ws-self-reflect-checks">'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Felt confident</span>'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Needed a little help</span>'
      + '<span class="ws-check-item"><span class="ws-checkbox" aria-hidden="true"></span> Want more practice</span>'
      + '</div>'
      + '<p class="ws-self-reflect-prompt">One thing I noticed or want to ask:</p>'
      + '<div class="ws-self-reflect-line" aria-label="writing line"></div>'
      + '</aside>';
  }
  function workedExamplesForMathFacts(items) {
    var list = Array.isArray(items) ? items : [];
    var out = [];
    var seen = Object.create(null);
    var blocked = Object.create(null);
    var blockedExprs = Object.create(null);
    var normExprKey = function (s) { return String(s || '').replace(/\u2212/g, '-').replace(/\u00D7/g, '*').replace(/\u00F7/g, '/').replace(/\s+/g, '').toLowerCase(); };
    var blockKey = function (op, a, b) { blocked[op + ':' + a + ':' + b] = true; };
    for (var bi = 0; bi < list.length; bi++) {
      var bt = normalizeWorksheetFact(list[bi]);
      if (!bt) continue;
      if (bt.expr) blockedExprs[normExprKey(bt.expr)] = true;
      if (bt.a === null || bt.b === null || !bt.op) continue;
      var ba = bt.a, bb = bt.b, bop = bt.op;
      blockKey(bop, ba, bb);
      if (bop === 'add') {
        blockKey('add', bb, ba);
        blockKey('sub', ba + bb, ba);
        blockKey('sub', ba + bb, bb);
      } else if (bop === 'sub' && ba >= bb) {
        blockKey('sub', ba, ba - bb);
        blockKey('add', bb, ba - bb);
        blockKey('add', ba - bb, bb);
      } else if (bop === 'mul') {
        blockKey('mul', bb, ba);
        if (ba > 0) blockKey('div', ba * bb, ba);
        if (bb > 0) blockKey('div', ba * bb, bb);
      } else if (bop === 'div' && bb > 0) {
        var bq = Math.floor(ba / bb);
        if (bq * bb === ba) {
          if (bq > 0) blockKey('div', ba, bq);
          blockKey('mul', bb, bq);
          blockKey('mul', bq, bb);
        }
      }
    }
    var isBlocked = function (op, a, b) {
      if (blocked[op + ':' + a + ':' + b]) return true;
      if ((op === 'add' || op === 'mul') && blocked[op + ':' + b + ':' + a]) return true;
      return false;
    };
    var pickPair = function (op, cands) {
      for (var ci = 0; ci < cands.length; ci++) {
        if (!isBlocked(op, cands[ci][0], cands[ci][1])) return cands[ci];
      }
      return cands[cands.length - 1];
    };
    var add = function (key, label, text) {
      if (seen[key] || out.length >= 3) return;
      var flatText = normExprKey(text);
      var bKeys = Object.keys(blockedExprs);
      for (var bk = 0; bk < bKeys.length; bk++) {
        if (bKeys[bk].length >= 3 && flatText.indexOf(bKeys[bk]) >= 0) return;
      }
      // A custom set can exhaust the candidates or contain an intermediate step.
      var expressions = /(\d+)\s*([+\u2212\u00D7\u00F7])\s*(\d+)/g, part;
      while ((part = expressions.exec(text))) {
        if (isBlocked(normalizeOp(part[2]), Number(part[1]), Number(part[3]))) return;
      }
      seen[key] = true;
      out.push({ label: label, text: text });
    };
    var addFirstSafeExt = function (key, label, candidates) {
      if (seen[key] || out.length >= 3) return;
      for (var ci = 0; ci < candidates.length; ci++) {
        var before = out.length;
        add(key, label, candidates[ci]);
        if (out.length > before) return;
      }
    };
    for (var i = 0; i < list.length && out.length < 3; i++) {
      var it = normalizeWorksheetFact(list[i]);
      if (!it) continue;
      if (it.extKind === 'signed') {
        addFirstSafeExt('ext-signed', 'Signed integers', [
          '\u22124 + 7 = 3 (start at \u22124, move 4 right to 0, then 3 more right to 3).',
          '\u22125 + 8 = 3 (start at \u22125, move 5 right to 0, then 3 more right to 3).',
          '\u22123 + 9 = 6 (start at \u22123, move 3 right to 0, then 6 more right to 6).'
        ]);
        continue;
      }
      if (it.extKind === 'fraction') {
        addFirstSafeExt('ext-frac', 'Fractions (common denominator)', [
          '1/3 + 1/6 -> rewrite 1/3 as 2/6, then 2/6 + 1/6 = 3/6 = 1/2.',
          '1/5 + 3/10 -> rewrite 1/5 as 2/10, then 2/10 + 3/10 = 5/10 = 1/2.',
          '2/3 \u2212 1/6 -> rewrite 2/3 as 4/6, then 4/6 \u2212 1/6 = 3/6 = 1/2.'
        ]);
        continue;
      }
      if (it.extKind === 'decimal') {
        addFirstSafeExt('ext-dec', 'Decimals (align place value)', [
          '1.4 + 2.35 -> line up decimal points: 1.40 + 2.35 = 3.75.',
          '2.6 + 1.15 -> line up decimal points: 2.60 + 1.15 = 3.75.',
          '4.5 \u2212 1.25 -> line up decimal points: 4.50 \u2212 1.25 = 3.25.'
        ]);
        continue;
      }
      if (it.extKind === 'equation') {
        addFirstSafeExt('ext-eq', '1-step equation (inverse operation)', [
          '4n = 28 -> divide both sides by 4 -> n = 7 (check: 4 \u00D7 7 = 28).',
          '5k = 35 -> divide both sides by 5 -> k = 7 (check: 5 \u00D7 7 = 35).',
          'n + 6 = 14 -> subtract 6 from both sides -> n = 8 (check: 8 + 6 = 14).'
        ]);
        continue;
      }
      if (it.a === null || it.b === null || !it.op) continue;
      var a = it.a, b = it.b, op = it.op;
      if (op === 'add') {
        if (a === 0 || b === 0 || a === 1 || b === 1) {
          var p0 = pickPair('add', [[4, 0], [7, 0], [13, 0], [15, 0]]);
          var p1 = pickPair('add', [[6, 1], [8, 1], [14, 1], [16, 1]]);
          add('add-01', '+ 0 and + 1', 'Adding 0 keeps the number (' + p0[0] + ' + 0 = ' + p0[0] + '); adding 1 counts up one (' + p1[0] + ' + 1 = ' + (p1[0] + 1) + ').');
        } else if (a === b) {
          var pd = pickPair('add', [[4, 4], [3, 3], [7, 7], [11, 11], [13, 13]]);
          add('add-dbl', 'Doubles', pd[0] + ' + ' + pd[1] + ' = ' + (pd[0] + pd[1]) + '. Combine two equal groups.');
        } else if (a + b === 10) {
          var p10 = pickPair('add', [[6, 4], [7, 3], [8, 2], [9, 1], [18, 2]]);
          add('add-10', 'Make 10', p10[0] + ' + ' + p10[1] + ' = ' + (p10[0] + p10[1]) + '. Picture filling a ten-frame to reach the next ten.');
        } else if (Math.abs(a - b) === 1) {
          var pnd = pickPair('add', [[5, 6], [4, 5], [6, 7], [8, 9], [11, 12]]);
          add('add-nd', 'Near doubles', pnd[0] + ' + ' + pnd[1] + ' -> double ' + pnd[0] + ' is ' + (pnd[0] * 2) + ', plus 1 more = ' + (pnd[0] + pnd[1]) + '.');
        } else if (a + b > 10 && a < 10 && b < 10) {
          var pbr = pickPair('add', [[8, 5], [7, 5], [8, 6], [9, 4], [18, 5]]);
          var nextTen = Math.ceil(pbr[0] / 10) * 10;
          var toTen = nextTen - pbr[0];
          add('add-br', 'Bridge through 10', pbr[0] + ' + ' + pbr[1] + ' -> ' + pbr[0] + ' + ' + toTen + ' = ' + nextTen + ', then ' + nextTen + ' + ' + (pbr[1] - toTen) + ' = ' + (pbr[0] + pbr[1]) + '.');
        } else {
          var pco = pickPair('add', [[6, 3], [5, 2], [7, 2], [14, 3], [16, 2]]);
          var stepsC = [];
          for (var sc = 1; sc <= pco[1]; sc++) stepsC.push(pco[0] + sc);
          add('add-co', 'Count on', 'Start at the larger number and count up (' + pco[0] + ' + ' + pco[1] + ' -> ' + stepsC.join(', ') + ').');
        }
      } else if (op === 'sub') {
        if (b === 0 || b === 1) {
          var ps0 = pickPair('sub', [[8, 0], [5, 0], [14, 0], [17, 0]]);
          var ps1 = pickPair('sub', [[ps0[0], 1], [5, 1], [14, 1], [17, 1]]);
          add('sub-01', 'Take away 0 or 1', ps0[0] + ' \u2212 0 = ' + ps0[0] + '; ' + ps1[0] + ' \u2212 1 = ' + (ps1[0] - 1) + ' (count back one).');
        } else if (a === 10) {
          var ps10 = pickPair('sub', [[10, 3], [10, 4], [10, 2], [10, 6], [20, 3]]);
          var ps10d = ps10[0] - ps10[1];
          add('sub-10', 'From 10', ps10[0] + ' \u2212 ' + ps10[1] + ' = ' + ps10d + ' because ' + ps10[1] + ' + ' + ps10d + ' = ' + ps10[0] + '.');
        } else if (a === b * 2) {
          var psdb = pickPair('sub', [[12, 6], [8, 4], [14, 7], [22, 11], [26, 13]]);
          add('sub-dbl', 'Half a double', psdb[0] + ' \u2212 ' + psdb[1] + ' = ' + psdb[1] + ' because ' + psdb[1] + ' + ' + psdb[1] + ' = ' + psdb[0] + '.');
        } else if (a > 10 && a - b < 10) {
          var psbr = pickPair('sub', [[13, 5], [14, 6], [12, 5], [15, 7], [23, 5]]);
          var baseTen = Math.floor(psbr[0] / 10) * 10;
          var dDown = psbr[0] - baseTen;
          add('sub-br', 'Bridge back to 10', psbr[0] + ' \u2212 ' + psbr[1] + ' -> ' + psbr[0] + ' \u2212 ' + dDown + ' = ' + baseTen + ', then ' + baseTen + ' \u2212 ' + (psbr[1] - dDown) + ' = ' + (psbr[0] - psbr[1]) + '.');
        } else {
          var psta = pickPair('sub', [[9, 4], [8, 3], [9, 2], [17, 4], [19, 6]]);
          var pstad = psta[0] - psta[1];
          add('sub-add', 'Think addition', psta[0] + ' \u2212 ' + psta[1] + ' -> ask "' + psta[1] + ' + ? = ' + psta[0] + '" (' + psta[1] + ' + ' + pstad + ' = ' + psta[0] + ', so ' + psta[0] + ' \u2212 ' + psta[1] + ' = ' + pstad + ').');
        }
      } else if (op === 'mul') {
        if (a === 0 || b === 0 || a === 1 || b === 1) {
          var pm0 = pickPair('mul', [[5, 0], [7, 0], [13, 0], [14, 0]]);
          var pm1 = pickPair('mul', [[6, 1], [8, 1], [13, 1], [14, 1]]);
          add('mul-01', '\u00D7 0 and \u00D7 1', 'Any groups of 0 equal 0 (' + pm0[0] + ' \u00D7 0 = 0); one group keeps the number (' + pm1[0] + ' \u00D7 1 = ' + pm1[0] + ').');
        } else if (a === 2 || b === 2) {
          var pm2 = pickPair('mul', [[2, 6], [2, 7], [2, 8], [2, 13], [2, 14]]);
          add('mul-2', '\u00D7 2 (Double)', '2 \u00D7 ' + pm2[1] + ' -> double ' + pm2[1] + ' is ' + pm2[1] + ' + ' + pm2[1] + ' = ' + (pm2[1] * 2) + '.');
        } else if (a === 5 || b === 5) {
          var pm5 = pickPair('mul', [[5, 4], [5, 6], [5, 7], [5, 11], [5, 13]]);
          var seq5 = [];
          for (var s5 = 1; s5 <= Math.min(pm5[1], 6); s5++) seq5.push(s5 * 5);
          if (pm5[1] > 6) seq5.push('...', pm5[1] * 5);
          add('mul-5', '\u00D7 5 (Skip-count)', '5 \u00D7 ' + pm5[1] + ' -> count by 5s: ' + seq5.join(', ') + '.');
        } else if (a === 10 || b === 10) {
          var pm10 = pickPair('mul', [[10, 4], [10, 7], [10, 8], [10, 13], [10, 14]]);
          add('mul-10', '\u00D7 10', '10 \u00D7 ' + pm10[1] + ' = ' + (pm10[1] * 10) + ' (place a 0 in the ones place).');
        } else if (a === 9 || b === 9) {
          var pm9 = pickPair('mul', [[9, 4], [9, 6], [9, 7], [9, 13], [9, 14]]);
          add('mul-9', '\u00D7 9 (Ten minus one)', '9 \u00D7 ' + pm9[1] + ' -> (10 \u00D7 ' + pm9[1] + ') \u2212 ' + pm9[1] + ' = ' + (pm9[1] * 10) + ' \u2212 ' + pm9[1] + ' = ' + (pm9[1] * 9) + '.');
        } else if (a === b) {
          var pmsq = pickPair('mul', [[4, 4], [3, 3], [6, 6], [11, 11], [13, 13]]);
          add('mul-sq', 'Squares', pmsq[0] + ' \u00D7 ' + pmsq[1] + ' -> ' + pmsq[0] + ' equal rows of ' + pmsq[1] + ' = ' + (pmsq[0] * pmsq[1]) + '.');
        } else {
          var pmsp = pickPair('mul', [[6, 4], [7, 3], [8, 4], [13, 4], [14, 3]]);
          var spA = pmsp[0] > 10 ? 10 : 5, spR = pmsp[0] - spA;
          add('mul-sp', 'Split into friendly facts', pmsp[0] + ' \u00D7 ' + pmsp[1] + ' -> (' + spA + ' \u00D7 ' + pmsp[1] + ') + (' + spR + ' \u00D7 ' + pmsp[1] + ') = ' + (spA * pmsp[1]) + ' + ' + (spR * pmsp[1]) + ' = ' + (pmsp[0] * pmsp[1]) + '.');
        }
      } else if (op === 'div') {
        if (a === 0 || b === 1) {
          var pd1 = pickPair('div', [[6, 1], [8, 1], [13, 1], [14, 1]]);
          var pd0 = pickPair('div', [[0, 4], [0, 7], [0, 13], [0, 14]]);
          add('div-01', '\u00F7 1 and 0 \u00F7', pd1[0] + ' \u00F7 1 = ' + pd1[0] + '; 0 shared equally among any groups is 0 (0 \u00F7 ' + pd0[1] + ' = 0).');
        } else if (b === 2) {
          var pd2 = pickPair('div', [[12, 2], [14, 2], [16, 2], [24, 2], [26, 2]]);
          var ph2 = pd2[0] / 2;
          add('div-2', '\u00F7 2 (Half)', pd2[0] + ' \u00F7 2 = ' + ph2 + ' because ' + ph2 + ' + ' + ph2 + ' = ' + pd2[0] + '.');
        } else {
          var pdff = pickPair('div', [[24, 4], [21, 3], [28, 4], [39, 3], [52, 4]]);
          var pdq = pdff[0] / pdff[1];
          add('div-ff', 'Fact family', pdff[0] + ' \u00F7 ' + pdff[1] + ' -> ask "' + pdff[1] + ' \u00D7 ? = ' + pdff[0] + '" (' + pdff[1] + ' \u00D7 ' + pdq + ' = ' + pdff[0] + ', so ' + pdff[0] + ' \u00F7 ' + pdff[1] + ' = ' + pdq + ').');
        }
      }
    }
    return out;
  }
  function buildMathWorksheetHtml(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var title = String(opts.title || 'Math Fact Practice').trim() || 'Math Fact Practice';
    var scaffolded = !!opts.scaffolded;
    var layoutRaw = String(opts.layout || 'horizontal').trim().toLowerCase();
    var layout = (layoutRaw === 'vertical' || layoutRaw === 'stacked') ? 'vertical' : 'horizontal';
    var den = resolveWsDensity(opts.density);
    var font = resolveWsFont(opts.fontFamily != null ? opts.fontFamily : opts.font);
    var pageSize = resolveWsPageSize(opts.pageSize);
    var hasExplicitForm = opts.form != null && String(opts.form).trim() !== '';
    var form = resolveWsForm(opts.form);
    var answerKeyOnly = opts.answerKeyOnly === true;
    var includeAnswerKey = answerKeyOnly || opts.includeAnswerKey !== false;
    var selfReflection = !answerKeyOnly && !!opts.selfReflection;
    var directions = opts.directions != null ? String(opts.directions).trim()
      : (scaffolded ? 'Use the visual model and workspace to solve each fact.' : 'Write the answer for each math fact.');
    var rawFacts = Array.isArray(opts.facts) ? opts.facts : [];
    var wantStoriesWs = opts.includeWordProblems === true;
    var mpBuilderRef = (typeof window !== 'undefined' && window.AlloPacketMathPractice) || null;
    var items = [];
    for (var i = 0; i < rawFacts.length; i++) {
      var norm = normalizeWorksheetFact(rawFacts[i]);
      if (norm) {
        if (wantStoriesWs && !norm.wordStory && mpBuilderRef && typeof mpBuilderRef.buildContextualWordProblem === 'function') {
          norm.wordStory = mpBuilderRef.buildContextualWordProblem(norm, (opts.seed || title) + ':' + i);
        }
        items.push(norm);
      }
    }
    var formSeed = opts.seed != null && String(opts.seed).trim() ? String(opts.seed).trim() : title;
    items = shuffleFactsForForm(items, form, formSeed);
    var cols;
    if (opts.columns === 1 || opts.columns === 2 || opts.columns === 3 || opts.columns === 4) {
      cols = opts.columns;
    } else if (layout === 'vertical') {
      cols = den.name === 'primary' ? 3 : 4;
    } else if (den.name === 'primary') {
      cols = 2;
    } else if (den.name === 'compact') {
      cols = items.length >= 12 ? 4 : 3;
    } else {
      cols = items.length >= 15 ? 3 : 2;
    }
    var pageRule = '@page { size: ' + (pageSize === 'a4' ? 'A4 portrait' : 'letter portrait') + '; margin: ' + den.pageMargin + '; }';
    var css = [
      pageRule,
      '* { box-sizing: border-box; }',
      'body { margin: 0; padding: ' + den.bodyPad + '; font-family: ' + font.stack + '; letter-spacing: ' + font.letterSpacing + '; word-spacing: ' + font.wordSpacing + '; color: #000000; background: #ffffff; line-height: ' + font.lineHeight + '; }',
      'header.ws-head { border-bottom: 2px solid #000000; padding-bottom: 8px; margin-bottom: 12px; }',
      '.ws-meta { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 8px; font-size: ' + den.metaSize + '; }',
      '.ws-field { flex: 1; display: flex; align-items: flex-end; gap: 6px; }',
      '.ws-field-date { max-width: 180px; }',
      '.ws-line { flex: 1; border-bottom: 1px solid #000000; height: 14px; }',
      '.ws-form-badge { display: inline-block; padding: 2px 8px; border: 1.5px solid #000000; font-weight: 700; font-size: ' + den.metaSize + '; white-space: nowrap; }',
      'h1.ws-title { margin: 0 0 4px; font-size: ' + den.titleSize + '; color: #000000; }',
      'p.ws-directions { margin: 0; font-size: ' + den.dirSize + '; color: #000000; }',
      '.ws-bilingual-box { margin: 8px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.ws-bilingual-box[dir="rtl"] { direction: rtl; text-align: right; border-left: 1.5px solid #000000; border-right: 4px solid #000000; }',
      '.ws-bilingual-head { margin: 0 0 3px; font-weight: 700; font-size: 0.92em; color: #000000; }',
      '.ws-bilingual-text { margin: 0; font-size: 0.92em; color: #000000; }',
      '.paper-glossary { margin: 10px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-glossary-head { margin: 0 0 4px; font-weight: 700; font-size: 0.92em; }',
      '.paper-glossary-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 14px; font-size: 0.9em; }',
      '.paper-glossary-item { margin: 0; break-inside: avoid; }',
      '.paper-examples { margin: 10px 0 12px; padding: 8px 10px; border: 1.5px solid #000000; border-left: 4px solid #000000; background: #ffffff; color: #000000; break-inside: avoid; }',
      '.paper-examples-head { margin: 0 0 4px; font-weight: 700; font-size: 0.92em; }',
      '.paper-examples-list { margin: 0; padding-left: 18px; display: grid; gap: 3px; font-size: 0.9em; }',
      '.paper-examples-item { margin: 0; break-inside: avoid; }',
      '.ws-grid { display: grid; grid-template-columns: repeat(' + cols + ', 1fr); gap: ' + den.gridGap + '; margin-top: 14px; }',
      '.ws-item { display: flex; align-items: baseline; gap: 6px; padding: ' + den.itemPad + '; border-bottom: 1px solid #808080; font-size: ' + den.itemSize + '; break-inside: avoid; font-variant-numeric: tabular-nums lining-nums; }',
      '.ws-item-vertical { flex-direction: column; align-items: center; border: 1px solid #808080; padding: ' + den.cardPad + '; }',
      '.ws-item-vertical .ws-num { align-self: flex-start; font-size: ' + den.metaSize + '; }',
      '.ws-stack { display: inline-grid; grid-template-columns: auto auto; font-size: ' + den.stackSize + '; font-weight: 700; line-height: 1.15; margin: 4px auto 2px; font-variant-numeric: tabular-nums lining-nums; }',
      '.ws-stack-a { grid-column: 2; text-align: right; padding-left: 6px; }',
      '.ws-stack-op { grid-column: 1; padding-right: 8px; border-bottom: 2px solid #000000; }',
      '.ws-stack-b { grid-column: 2; text-align: right; padding-left: 6px; border-bottom: 2px solid #000000; }',
      '.ws-stack-ans { grid-column: 1 / -1; height: ' + den.stackAnsH + '; }',
      '.ws-div { display: inline-flex; align-items: flex-start; font-size: ' + den.stackSize + '; font-weight: 700; line-height: 1.15; margin: 18px auto 4px; font-variant-numeric: tabular-nums lining-nums; }',
      '.ws-div-by { padding: 3px 6px 0 0; }',
      '.ws-div-in { padding: 3px 4px 0 8px; border-top: 2px solid #000000; border-left: 2px solid #000000; border-top-left-radius: 6px; }',
      '.ws-num { font-weight: 700; min-width: 24px; color: #000000; }',
      '.ws-expr { font-weight: 600; color: #000000; }',
      '.ws-frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; line-height: 1.05; margin: 0 2px; font-size: 0.88em; }',
      '.ws-frac-num { display: block; padding: 0 3px 1px; border-bottom: 1.4px solid #000000; }',
      '.ws-frac-den { display: block; padding: 1px 3px 0; }',
      '.ws-expr sup, .ak-grid sup { font-size: 0.7em; line-height: 0; vertical-align: super; }',
      '.ws-blank { display: inline-block; min-width: 44px; border-bottom: 1.5px solid #000000; margin-left: 4px; }',
      '.ws-scaffold-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: ' + den.scaffoldGap + '; margin-top: 12px; }',
      '.ws-card { border: 1.5px solid #000000; padding: ' + den.cardPad + '; background: #ffffff; break-inside: avoid; }',
      '.ws-card-top { display: flex; align-items: baseline; gap: 6px; font-size: ' + den.cardTopSize + '; font-weight: 700; margin-bottom: 8px; }',
      '.ws-card-top-vertical { flex-direction: column; align-items: center; }',
      '.ws-card-top-vertical .ws-num { align-self: flex-start; font-size: ' + den.metaSize + '; }',
      '.ws-aid { margin: 6px 0 8px; }',
      '.ws-story { margin: 4px 0 6px; font-size: ' + den.metaSize + '; font-weight: 400; line-height: 1.38; color: #000000; }',
      '.aid-svg { display: block; max-width: 100%; height: auto; }',
      '.math-model-table-disclosure { margin-top: 6px; border: 1px solid #808080; padding: 4px 6px; background: #ffffff; color: #000000; font-size: 11px; }',
      '.math-model-table-disclosure summary { cursor: pointer; font-weight: 700; color: #000000; }',
      '.math-model-table-body { margin-top: 4px; }',
      '.math-model-text-summary { margin: 0 0 4px; color: #000000; }',
      '.math-model-data-table { width: 100%; border-collapse: collapse; font-size: 11px; color: #000000; }',
      '.math-model-data-table caption { text-align: left; font-weight: 700; margin-bottom: 2px; }',
      '.math-model-data-table th, .math-model-data-table td { border: 1px solid #808080; padding: 2px 4px; text-align: left; }',
      '.ws-work { min-height: ' + den.workMinH + '; border: 1px dashed #808080; padding: 4px 6px; font-size: 11px; color: #000000; }',
      'section.answer-key { ' + (answerKeyOnly ? '' : 'break-before: page; page-break-before: always; ') + 'padding-top: 4px; }',
      '.ak-head { border-bottom: 2px solid #000000; padding-bottom: 6px; margin-bottom: 12px; }',
      '.ak-head h2 { margin: 0 0 4px; font-size: 18px; color: #000000; }',
      '.ak-note { margin: 0; font-size: 12px; color: #000000; }',
      '.ak-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px 14px; list-style: none; margin: 0; padding: 0; }',
      '.ak-grid li { padding: 4px 0; border-bottom: 1px solid #808080; font-size: ' + den.akSize + '; }',
      '.ak-n { font-weight: 700; margin-right: 6px; }',
      '.ak-a { font-weight: 700; }',
      '.ws-self-reflect { margin: 16px 0 12px; padding: 10px 12px; border: 1.5px solid #000000; border-radius: 6px; background: #ffffff; color: #000000; break-inside: avoid; page-break-inside: avoid; }',
      '.ws-self-reflect-head { margin: 0 0 6px; font-size: 13.5px; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-checks { display: flex; flex-wrap: wrap; gap: 8px 18px; font-size: 13px; color: #000000; margin-bottom: 8px; }',
      '.ws-check-item { display: inline-flex; align-items: center; gap: 6px; }',
      '.ws-checkbox { display: inline-block; width: 15px; height: 15px; border: 1.5px solid #000000; background: #ffffff; }',
      '.ws-self-reflect-prompt { margin: 0 0 4px; font-size: 12.5px; font-weight: 700; color: #000000; }',
      '.ws-self-reflect-line { height: 24px; border-bottom: 1.5px solid #000000; }',
      ':focus-visible { outline: 3px solid #000000; outline-offset: 2px; }',
      '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }',
      '@media (forced-colors: active) { body, .ws-card, .ws-bilingual-box, .ws-self-reflect, .paper-glossary, .paper-examples { background: Canvas; color: CanvasText; border-color: CanvasText; } .ws-head, .ak-head, .ws-line, .ws-blank, .ws-checkbox, .ws-self-reflect-line { border-color: CanvasText; } }',
      '@media print { body { padding: 0; } .ws-card, .ws-work, .paper-examples, .answer-key { background: #ffffff !important; border-color: #000000 !important; color: #000000 !important; } }'
    ];
    var useCvd = isCvdActive(opts);
    if (useCvd) {
      css.push(
        ':root[data-cvd-palette="okabe-ito"] { --cvd-blue: #0072B2; --cvd-orange: #E69F00; --cvd-vermillion: #D55E00; --cvd-green: #009E73; --cvd-purple: #CC79A7; }',
        ':root[data-cvd-palette="okabe-ito"] :focus-visible { outline: 3px solid #0072B2; outline-offset: 2px; }',
        ':root[data-cvd-palette="okabe-ito"] .ws-card { border: 2px solid var(--cvd-blue); }',
        ':root[data-cvd-palette="okabe-ito"] .ws-work { border: 1.5px dashed var(--cvd-vermillion); background: #FFFDF8; }',
        ':root[data-cvd-palette="okabe-ito"] .paper-examples { border-color: var(--cvd-green); border-left-width: 5px; }',
        ':root[data-cvd-palette="okabe-ito"] .ak-head { border-bottom-color: var(--cvd-purple); }'
      );
    }
    css = css.join('\n');

    var rawBiLangs = Array.isArray(opts.homeLanguages) && opts.homeLanguages.length
      ? opts.homeLanguages
      : (opts.bilingualLang ? [opts.bilingualLang] : []);
    var biLangsClean = rawBiLangs.map(function (c) { return String(c || '').trim().toLowerCase().split(/[-_]/)[0]; })
      .filter(function (c, i, arr) { return /^(es|fr|zh|ar|vi|pt|so|ht|sw|fa|ln|rw|rn|ps)$/.test(c) && arr.indexOf(c) === i; });
    var biBannerHtml = (biLangsClean.length && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderBilingualDirectionsHtml === 'function')
      ? window.AlloPacketHandoff.renderBilingualDirectionsHtml(biLangsClean, 'math', { mode: opts.mode || 'practice' })
      : '';
    var showFormBadge = hasExplicitForm || form !== 'A';
    var formTag = showFormBadge ? (' <span class="ws-form-badge">Form ' + escHtml(form) + '</span>') : '';
    var body = [];
    if (!answerKeyOnly) {
      body.push('<main class="ws-sheet" data-mode="' + (scaffolded ? 'scaffolded' : 'independent') + '" data-layout="' + layout + '" data-density="' + den.name + '" data-font="' + escHtml(font.key) + '" data-page-size="' + pageSize + '" data-form="' + escHtml(form) + '"' + (biLangsClean.length ? (' data-bilingual-lang="' + escHtml(biLangsClean[0]) + '"') : '') + '>');
      body.push('<header class="ws-head">');
      body.push('<div class="ws-meta"><div class="ws-field"><span>Name:</span><span class="ws-line"></span></div><div class="ws-field ws-field-date"><span>Date:</span><span class="ws-line"></span></div>' + formTag + '</div>');
      body.push('<h1 class="ws-title">' + escHtml(title) + '</h1>');
      if (directions) body.push('<p class="ws-directions">' + escHtml(directions) + '</p>');
      body.push('</header>');
      if (biBannerHtml) body.push(biBannerHtml);
      if (opts.bilingualGlossary && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryHtml === 'function') {
        var wsGlossHtml = window.AlloPacketHandoff.renderPaperGlossaryHtml(opts.bilingualGlossary, { homeLanguages: opts.homeLanguages });
        if (wsGlossHtml) body.push(wsGlossHtml);
      }
      if (opts.workedExamples !== false) {
        var mathExList = Array.isArray(opts.workedExamples) ? opts.workedExamples : workedExamplesForMathFacts(items);
        if (mathExList.length) {
          if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperWorkedExamplesHtml === 'function') {
            var exHtml = window.AlloPacketHandoff.renderPaperWorkedExamplesHtml(mathExList, { mode: opts.mode || 'practice' });
            if (exHtml) body.push(exHtml);
          } else {
            body.push('<section class="paper-examples" data-paper-examples="1"><p class="paper-examples-head">Worked Example Reference (Practice)</p><ul class="paper-examples-list">'
              + mathExList.map(function (ex) {
                  return '<li class="paper-examples-item"><strong>' + escHtml(ex.label || 'Example') + ':</strong> ' + escHtml(ex.text || '') + '</li>';
                }).join('')
              + '</ul></section>');
          }
        }
      }

      if (scaffolded) {
        body.push('<div class="ws-scaffold-list">');
        for (var s = 0; s < items.length; s++) {
          var it = items[s];
          var stackCard = layout === 'vertical' && isStackableFact(it);
          body.push('<article class="ws-card">');
          if (stackCard) {
            body.push('<div class="ws-card-top ws-card-top-vertical"><span class="ws-num">' + (s + 1) + '.</span>' + renderVerticalStackHtml(it) + '</div>');
          } else {
            var promptHtml = it.hasEquals ? formatMathExprHtml(it.expr) : (formatMathExprHtml(it.expr) + ' = <span class="ws-blank" aria-label="blank"></span>');
            body.push('<div class="ws-card-top"><span class="ws-num">' + (s + 1) + '.</span><span class="ws-expr">' + promptHtml + '</span></div>');
          }
          if (it.wordStory) body.push('<p class="ws-story" data-mp-word-story="1">' + escHtml(it.wordStory) + '</p>');
          body.push('<div class="ws-aid">' + strategyAidFor(it) + visualModelDisclosureHtml(it) + '</div>');
          body.push('<div class="ws-work">Workspace</div>');
          body.push('</article>');
        }
        body.push('</div>');
      } else {
        body.push('<div class="ws-grid' + (layout === 'vertical' ? ' ws-grid-vertical' : '') + '">');
        for (var k = 0; k < items.length; k++) {
          var item = items[k];
          if (layout === 'vertical' && isStackableFact(item)) {
            body.push('<div class="ws-item ws-item-vertical"><span class="ws-num">' + (k + 1) + '.</span>' + renderVerticalStackHtml(item) + (item.wordStory ? ('<p class="ws-story" data-mp-word-story="1">' + escHtml(item.wordStory) + '</p>') : '') + '</div>');
          } else {
            var lineHtml = item.hasEquals ? formatMathExprHtml(item.expr) : (formatMathExprHtml(item.expr) + ' = <span class="ws-blank" aria-label="blank"></span>');
            body.push('<div class="ws-item"><span class="ws-num">' + (k + 1) + '.</span><span class="ws-expr">' + lineHtml + (item.wordStory ? ('<p class="ws-story" data-mp-word-story="1">' + escHtml(item.wordStory) + '</p>') : '') + '</span></div>');
          }
        }
        body.push('</div>');
      }
      if (selfReflection) body.push(wsSelfReflectionHtml(true));
      body.push('</main>');
    }

    if (includeAnswerKey) {
      var akSuffix = showFormBadge ? (' (Form ' + escHtml(form) + ')') : '';
      body.push('<section class="answer-key" data-answer-key-only="' + (answerKeyOnly ? 'true' : 'false') + '" aria-label="Teacher Answer Key">');
      body.push('<div class="ak-head"><h2>' + escHtml(title) + akSuffix + ' &mdash; Teacher Answer Key</h2><p class="ak-note">Teacher copy. Keep separate from student sheets.</p></div>');
      body.push('<ol class="ak-grid">');
      for (var j = 0; j < items.length; j++) {
        var ak = items[j];
        var akText = ak.hasEquals
          ? (formatMathExprHtml(ak.expr) + (ak.answer !== '' ? ' <span class="ak-a">(Answer: ' + formatMathExprHtml(ak.answer) + ')</span>' : ''))
          : (formatMathExprHtml(ak.expr) + ' = <span class="ak-a">' + formatMathExprHtml(ak.answer) + '</span>');
        body.push('<li><span class="ak-n">' + (j + 1) + '.</span>' + akText + '</li>');
      }
      body.push('</ol>');
      body.push('</section>');
    }

    return '<!doctype html>\n<html lang="en"' + (useCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'">\n' +
      '<title>' + escHtml(title) + (showFormBadge ? (' — Form ' + escHtml(form)) : '') + '</title>\n<style>\n' + css + '\n</style>\n</head>\n<body>\n' + body.join('\n') + '\n</body>\n</html>\n';
  }
  window.AlloMathWorksheet = {
    buildMathWorksheetHtml: buildMathWorksheetHtml,
    strategyAidFor: strategyAidFor,
    strategyAidSvgDataUri: strategyAidSvgDataUri,
    visualModelSpecFor: visualModelSpecFor,
    createVisualModelDisclosure: createVisualModelDisclosure,
    visualModelDisclosureHtml: visualModelDisclosureHtml,
    createMathMLElement: createMathMLElement,
    renderFactMath: renderFactMath,
    toSpokenMath: toSpokenMath,
    shuffleFactsForForm: shuffleFactsForForm,
    workedExamplesForMathFacts: workedExamplesForMathFacts
  };

  var doc = document;
  var $ = function (id) { return doc.getElementById(id); };
  var el = function (tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  var setText = function (id, text) { var node = $(id); if (node) node.textContent = text; };
  var show = function (id, on) { var node = $(id); if (node) node.hidden = !on; };
  var has = function (object, key) { return !!object && Object.prototype.hasOwnProperty.call(object, key); };
  var count = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var listed = function (names) { return names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names.join(''); };
  var capital = function (text) { return text.charAt(0).toUpperCase() + text.slice(1); };
  var fileSize = function (bytes) { return bytes >= 1e6 ? (bytes / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1000)) + ' KB'; };
  var productName = function () { var node = $('product-name'); return node ? String(node.textContent || '').trim() : ''; };
  var said = function (error) { return String((error && error.message) || error || ''); };

  // Idempotent screen-reader live region (role="status" aria-live="polite" aria-atomic="true")
  function ensureSrStatus() {
    var node = $('packets-sr-status');
    if (!node && doc && doc.body) {
      node = doc.createElement('div');
      node.id = 'packets-sr-status';
      node.className = 'sr-only';
      doc.body.appendChild(node);
    }
    if (node) {
      if (node.classList && !node.classList.contains('sr-only')) node.classList.add('sr-only');
      node.setAttribute('role', 'status');
      node.setAttribute('aria-live', 'polite');
      node.setAttribute('aria-atomic', 'true');
    }
    return node;
  }

  function announce(msg) {
    var sr = ensureSrStatus();
    if (sr) sr.textContent = msg == null ? '' : String(msg);
  }

  function syncOperationCvdCues() {
    var on = isCvdActive();
    Array.prototype.forEach.call(doc.querySelectorAll('#kinds .radio'), function (card) {
      var input = card.querySelector('input[name="kind"]');
      var val = input ? String(input.value || '') : '';
      var cue = OKABE_ITO_OP_CUES[val];
      if (!cue) return;
      card.setAttribute('data-cvd-op', cue.tag);
      if (on) {
        card.setAttribute('data-cvd-palette', 'okabe-ito');
        card.style.borderColor = cue.accent;
        card.style.borderStyle = cue.borderStyle;
        card.style.borderWidth = '2px';
      } else {
        card.removeAttribute('data-cvd-palette');
        card.style.borderColor = '';
        card.style.borderStyle = '';
        card.style.borderWidth = '';
      }
    });
  }

  function applyCvdPalette(on) {
    cvdPalette = !!on;
    if (doc && doc.documentElement) {
      if (cvdPalette) doc.documentElement.setAttribute('data-cvd-palette', 'okabe-ito');
      else doc.documentElement.removeAttribute('data-cvd-palette');
    }
    var btn = $('mp-cvd-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', cvdPalette ? 'true' : 'false');
      btn.textContent = cvdPalette ? 'Colorblind palette: On (C)' : 'Colorblind palette (C)';
    }
    syncOperationCvdCues();
  }

  function mountCvdToggle() {
    if ($('mp-cvd-toggle')) return $('mp-cvd-toggle');
    var host = (doc.querySelector && doc.querySelector('.maker-tools')) || (doc.querySelector && doc.querySelector('main .wrap')) || doc.body;
    if (!host) return null;
    var btn = el('button', 'btn btn-text btn-small', 'Colorblind palette (C)');
    btn.type = 'button';
    btn.id = 'mp-cvd-toggle';
    btn.setAttribute('data-cvd-toggle', '1');
    btn.setAttribute('aria-pressed', isCvdActive() ? 'true' : 'false');
    btn.addEventListener('click', function () {
      applyCvdPalette(!isCvdActive());
      announce(isCvdActive()
        ? 'Okabe-Ito colorblind palette turned on.'
        : 'Okabe-Ito colorblind palette turned off.');
    });
    var modeSwitch = host.querySelector && host.querySelector('.math-mode-switch');
    if (modeSwitch && modeSwitch.parentNode === host) host.insertBefore(btn, modeSwitch);
    else host.appendChild(btn);
    applyCvdPalette(isCvdActive());
    return btn;
  }

  var loader, builder;
  var state = null;
  var step = 1;
  var ownRows = [], ownStop = '', ownTimer = 0;
  var buildTimer = 0, buildRun = 0, built = null, fileUrl = '', batchFile = null, paperOn = false;
  var previewOmit = Object.create(null);
  var previewSession = null, inPreviewAction = false;
  function stopPreview() { if (previewSession) { try { previewSession.stop(); } catch (_) {} previewSession = null; } }
  function resetPreview(stopSession) {
    previewOmit = Object.create(null);
    if (stopSession) stopPreview();
  }

  // title (2026-11-13): the file's title, empty for the builder's own. learner: a student's code name for the file. It is
  // not kept: the next file is often for someone else.
  function defaults() { return { kind: '', sets: { add: '', sub: '', mul: '', div: '' }, facts: '', method: '', recallFirst: false, factFamily: false, allowExtended: false, readAloud: false, includeWordProblems: false, includeStrategyHints: false, known: Object.create(null), title: '', learner: '', stationMode: false, homeLanguages: [], bilingualGlossary: {}, wsReflection: false, teachMissed: true, repeatMissed: false }; }
  function cleanHomeLanguages(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (c) {
      var code = String(c || '').trim().toLowerCase();
      if (/^[a-z]{2,8}$/.test(code) && out.indexOf(code) < 0) out.push(code);
    });
    return out;
  }
  function cleanGlossaryObj(raw) {
    var out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).slice(0, 60).forEach(function (rawTerm) {
      var term = String(rawTerm || '').replace(/\s+/g, ' ').trim().slice(0, 80);
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype') return;
      var map = raw[rawTerm];
      if (!map || typeof map !== 'object' || Array.isArray(map)) return;
      var kept = {};
      Object.keys(map).slice(0, 16).forEach(function (code) {
        var lc = String(code || '').trim().toLowerCase();
        var val = typeof map[code] === 'string' ? map[code].replace(/\s+/g, ' ').trim().slice(0, 160) : '';
        if (/^[a-z]{2,8}$/.test(lc) && lc !== '__proto__' && lc !== 'constructor' && lc !== 'prototype' && val) kept[lc] = val;
      });
      if (Object.keys(kept).length) out[term] = kept;
    });
    return out;
  }
  function parseGlossaryText(text) {
    var out = {};
    String(text || '').replace(/\r\n?/g, '\n').split('\n').slice(0, 60).forEach(function (rawLine) {
      var parts = rawLine.split('|').map(function (s) { return s.trim(); }).filter(Boolean);
      if (parts.length < 2) return;
      var term = parts[0].replace(/\s+/g, ' ').trim().slice(0, 80);
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype') return;
      var map = {};
      parts.slice(1).forEach(function (pair) {
        var idx = pair.indexOf(':');
        if (idx <= 0) return;
        var code = pair.slice(0, idx).trim().toLowerCase();
        var val = pair.slice(idx + 1).replace(/\s+/g, ' ').trim().slice(0, 160);
        if (/^[a-z]{2,8}$/.test(code) && val) map[code] = val;
      });
      if (Object.keys(map).length) out[term] = map;
    });
    return out;
  }
  function formatGlossaryText(glossary) {
    var clean = cleanGlossaryObj(glossary);
    return Object.keys(clean).map(function (term) {
      var map = clean[term];
      var pairs = Object.keys(map).map(function (code) { return code + ':' + map[code]; });
      return [term].concat(pairs).join(' | ');
    }).join('\n');
  }
  var MATH_STARTER_GLOSSARIES = {
    add: {
      Add: { es: 'Sumar', pt: 'Somar', fr: 'Additionner', ar: '\u062c\u0645\u0639', vi: 'C\u1ed9ng', zh: '\u52a0', so: 'Ku dar', ht: 'Adisyone', sw: 'Jumlisha', fa: '\u062c\u0645\u0639 \u06a9\u0631\u062f\u0646', ln: 'Kobakisa', rw: 'Guteranya', rn: 'Guteranya', ps: '\u062c\u0645\u0639 \u06a9\u0648\u0644' },
      Sum: { es: 'Suma', pt: 'Soma', fr: 'Somme', ar: '\u0645\u062c\u0645\u0648\u0639', vi: 'T\u1ed5ng', zh: '\u548c', so: 'Wadarta', ht: 'S\u00f2m', sw: 'Jumla', fa: '\u062d\u0627\u0635\u0644 \u062c\u0645\u0639', ln: 'Mosangani', rw: 'Igiteranyo', rn: 'Igiteranyo', ps: '\u0645\u062c\u0645\u0648\u0639\u0647' },
      Plus: { es: 'M\u00e1s', pt: 'Mais', fr: 'Plus', ar: '\u0632\u0627\u0626\u062f', vi: 'C\u1ed9ng v\u1edbi', zh: '\u52a0\u4e0a', so: 'Iyo', ht: 'Plis', sw: 'Zaidi ya', fa: '\u0628\u0647 \u0639\u0644\u0627\u0648\u0647', ln: 'Na', rw: 'Guteranyaho', rn: 'Guteranyako', ps: '\u062c\u0645\u0639' },
      Total: { es: 'Total', pt: 'Total', fr: 'Total', ar: '\u0627\u0644\u0625\u062c\u0645\u0627\u0644\u064a', vi: 'T\u1ed5ng s\u1ed1', zh: '\u603b\u6570', so: 'Isugeyn', ht: 'Total', sw: 'Jumla yote', fa: '\u0645\u062c\u0645\u0648\u0639 \u06a9\u0644', ln: 'Nyonso', rw: 'Byose hamwe', rn: 'Vyose hamwe', ps: '\u067c\u0648\u0644' },
      'Make ten': { es: 'Formar diez', pt: 'Fazer dez', fr: 'Faire dix', ar: '\u062a\u0643\u0648\u064a\u0646 \u0639\u0634\u0631\u0629', vi: 'T\u1ea1o th\u00e0nh m\u01b0\u1eddi', zh: '\u51d1\u5341', so: 'Samee toban', ht: 'F\u00e8 dis', sw: 'Tengeneza kumi', fa: '\u062f\u0647 \u0633\u0627\u062e\u062a\u0646', ln: 'Kosala zomi', rw: 'Kugira icumi', rn: 'Gushitsa icumi', ps: '\u0644\u0633 \u062c\u0648\u0693\u0648\u0644' },
      Doubles: { es: 'Dobles', pt: 'Dobros', fr: 'Doubles', ar: '\u0627\u0644\u0645\u0636\u0627\u0639\u0641\u0627\u062a', vi: 'G\u1ea5p \u0111\u00f4i', zh: '\u53cc\u500d', so: 'Laba-laab', ht: 'Doub', sw: 'Maradufu', fa: '\u062f\u0648 \u0628\u0631\u0627\u0628\u0631', ln: 'Mbala mibale', rw: 'Gukuba kabiri', rn: 'Gukuba kabiri', ps: '\u062f\u0648\u0647 \u0686\u0646\u062f\u0647' },
    },
    sub: {
      Subtract: { es: 'Restar', pt: 'Subtrair', fr: 'Soustraire', ar: '\u0637\u0631\u062d', vi: 'Tr\u1eeb', zh: '\u51cf', so: 'Ka jar', ht: 'Soustr\u00e8', sw: 'Toa', fa: '\u062a\u0641\u0631\u06cc\u0642 \u06a9\u0631\u062f\u0646', ln: 'Kolongola', rw: 'Gukuramo', rn: 'Gukuramwo', ps: '\u0645\u0646\u0641\u064a \u06a9\u0648\u0644' },
      Difference: { es: 'Diferencia', pt: 'Diferen\u00e7a', fr: 'Diff\u00e9rence', ar: '\u0627\u0644\u0641\u0631\u0642', vi: 'Hi\u1ec7u', zh: '\u5dee', so: 'Farqi', ht: 'Diferans', sw: 'Tofauti', fa: '\u062a\u0641\u0627\u0648\u062a', ln: 'Bokeseni', rw: 'Ikinyuranyo', rn: 'Itandukaniro', ps: '\u062a\u0648\u067e\u06cc\u0631' },
      Minus: { es: 'Menos', pt: 'Menos', fr: 'Moins', ar: '\u0646\u0627\u0642\u0635', vi: 'Tr\u1eeb \u0111i', zh: '\u51cf\u53bb', so: 'Ka go', ht: 'Mwens', sw: 'Kasoro', fa: '\u0645\u0646\u0647\u0627\u06cc', ln: 'Kolongola', rw: 'Gukuraho', rn: 'Gukurako', ps: '\u0645\u0646\u0641\u064a' },
      'Take away': { es: 'Quitar', pt: 'Tirar', fr: 'Enlever', ar: '\u0625\u0632\u0627\u0644\u0629', vi: 'B\u1edbt \u0111i', zh: '\u62ff\u8d70', so: 'Ka qaad', ht: 'Retire', sw: 'Ondoa', fa: '\u0628\u0631\u062f\u0627\u0634\u062a\u0646', ln: 'Kolongola', rw: 'Gukuraho', rn: 'Gukura', ps: '\u0644\u0631\u06d0 \u06a9\u0648\u0644' },
      'Count back': { es: 'Contar hacia atr\u00e1s', pt: 'Contar para tr\u00e1s', fr: 'Compter \u00e0 rebours', ar: '\u0627\u0644\u0639\u062f \u062a\u0646\u0627\u0632\u0644\u064a\u0627', vi: '\u0110\u1ebfm l\u00f9i', zh: '\u5012\u6570', so: 'Dib u tiri', ht: 'Konte bak', sw: 'Hesabu nyuma', fa: '\u0634\u0645\u0627\u0631\u0634 \u0645\u0639\u06a9\u0648\u0633', ln: 'Kotanga na nsima', rw: 'Kubara usubira inyuma', rn: 'Guharura usubira inyuma', ps: '\u0634\u0627 \u062a\u0647 \u0634\u0645\u06d0\u0631\u0644' },
      'Related fact': { es: 'Operaci\u00f3n relacionada', pt: 'Fato relacionado', fr: 'Fait li\u00e9', ar: '\u062d\u0642\u064a\u0642\u0629 \u0645\u0631\u062a\u0628\u0637\u0629', vi: 'Ph\u00e9p t\u00ednh li\u00ean quan', zh: '\u76f8\u5173\u7b97\u5f0f', so: 'Xaqiiqo la xiriirta', ht: 'Operasyon ki gen rap\u00f2', sw: 'Uhusiano wa hesabu', fa: '\u0631\u0627\u0628\u0637\u0647 \u0645\u0631\u062a\u0628\u0637', ln: 'Bosangani ya motango', rw: 'Imibare bifitanye isano', rn: 'Ibiharuro bifitaniye isano', ps: '\u0627\u0693\u0648\u0646\u062f \u062d\u0642\u06cc\u0642\u062a' },
    },
    mul: {
      Multiply: { es: 'Multiplicar', pt: 'Multiplicar', fr: 'Multiplier', ar: '\u0636\u0631\u0628', vi: 'Nh\u00e2n', zh: '\u4e58', so: 'Ku dhufo', ht: 'Miltipliye', sw: 'Zidisha', fa: '\u0636\u0631\u0628 \u06a9\u0631\u062f\u0646', ln: 'Kobakisa mbala mingi', rw: 'Gukuba', rn: 'Gukuba', ps: '\u0636\u0631\u0628 \u06a9\u0648\u0644' },
      Product: { es: 'Producto', pt: 'Produto', fr: 'Produit', ar: '\u0646\u0627\u062a\u062c \u0627\u0644\u0636\u0631\u0628', vi: 'T\u00edch', zh: '\u79ef', so: 'Natiijada isku-dhufashada', ht: 'Pwodwi', sw: 'Zao', fa: '\u062d\u0627\u0635\u0644 \u0636\u0631\u0628', ln: 'Mbano ya kobakisa', rw: 'Igikubwa', rn: 'Igikubwa', ps: '\u062d\u0627\u0635\u0644 \u0636\u0631\u0628' },
      Factor: { es: 'Factor', pt: 'Fator', fr: 'Facteur', ar: '\u0639\u0627\u0645\u0644', vi: 'Th\u1eeba s\u1ed1', zh: '\u56e0\u6570', so: 'Qaybiye', ht: 'Fakt\u00e8', sw: 'Kigawe', fa: '\u0639\u0627\u0645\u0644', ln: 'Motango ya kobakisa', rw: 'Ikigabanya', rn: 'Ikigabanya', ps: '\u0639\u0627\u0645\u0644' },
      'Equal groups': { es: 'Grupos iguales', pt: 'Grupos iguais', fr: 'Groupes \u00e9gaux', ar: '\u0645\u062c\u0645\u0648\u0639\u0627\u062a \u0645\u062a\u0633\u0627\u0648\u064a\u0629', vi: 'Nh\u00f3m b\u1eb1ng nhau', zh: '\u7b49\u91cf\u5206\u7ec4', so: 'Kooxo siman', ht: 'Gwoup egal', sw: 'Makundi sawa', fa: '\u06af\u0631\u0648\u0647\u200c\u0647\u0627\u06cc \u0645\u0633\u0627\u0648\u06cc', ln: 'Bituluku ya ndenge moko', rw: 'Amatsinda angana', rn: 'Imigwi ingana', ps: '\u0645\u0633\u0627\u0648\u064a \u0689\u0644\u06d0' },
      Array: { es: 'Matriz', pt: 'Matriz', fr: 'Tableau', ar: '\u0645\u0635\u0641\u0648\u0641\u0629', vi: 'M\u1ea3ng h\u00e0ng c\u1ed9t', zh: '\u9635\u5217', so: 'Safaf', ht: 'Tablo ranje', sw: 'Mpangilio wa safu', fa: '\u0622\u0631\u0627\u06cc\u0647', ln: 'Milongo', rw: 'Imirongo', rn: 'Imirongo', ps: '\u0642\u0637\u0627\u0631\u0648\u0646\u0647' },
      'Skip count': { es: 'Contar de salto en salto', pt: 'Contar pulando', fr: 'Compter par bonds', ar: '\u0627\u0644\u0639\u062f \u0627\u0644\u0642\u0641\u0632\u064a', vi: '\u0110\u1ebfm c\u00e1ch qu\u00e3ng', zh: '\u8df3\u6570', so: 'Tiri booddo', ht: 'Konte pa so', sw: 'Hesabu kwa kuruka', fa: '\u0634\u0645\u0627\u0631\u0634 \u067e\u0631\u0634\u06cc', ln: 'Kotanga na kopumbwa', rw: 'Kubara usimbuka', rn: 'Guharura usimba', ps: '\u067e\u0647 \u067c\u0648\u067e \u0634\u0645\u06d0\u0631\u0644' },
    },
    div: {
      Divide: { es: 'Dividir', pt: 'Dividir', fr: 'Diviser', ar: '\u0642\u0633\u0645\u0629', vi: 'Chia', zh: '\u9664', so: 'Qaybi', ht: 'Divize', sw: 'Gawanya', fa: '\u062a\u0642\u0633\u06cc\u0645 \u06a9\u0631\u062f\u0646', ln: 'Kokabola', rw: 'Kugabanya', rn: 'Kugabura', ps: '\u062a\u0642\u0633\u06cc\u0645 \u06a9\u0648\u0644' },
      Quotient: { es: 'Cociente', pt: 'Quociente', fr: 'Quotient', ar: '\u0646\u0627\u062a\u062c \u0627\u0644\u0642\u0633\u0645\u0629', vi: 'Th\u01b0\u01a1ng', zh: '\u5546', so: 'Qaybta', ht: 'Kosyan', sw: 'Hisa', fa: '\u062e\u0627\u0631\u062c \u0642\u0633\u0645\u062a', ln: 'Mbano ya kokabola', rw: 'Ikigabanyo', rn: 'Ikigaburo', ps: '\u062e\u0627\u0631\u062c \u0642\u0633\u0645\u062a' },
      'Share equally': { es: 'Repartir en partes iguales', pt: 'Repartir igualmente', fr: 'Partager \u00e9galement', ar: '\u0627\u0644\u062a\u0642\u0633\u064a\u0645 \u0628\u0627\u0644\u062a\u0633\u0627\u0648\u064a', vi: 'Chia \u0111\u1ec1u', zh: '\u5e73\u5747\u5206', so: 'U qaybi si siman', ht: 'Pataje egal', sw: 'Gawa sawa', fa: '\u062a\u0642\u0633\u06cc\u0645 \u0645\u0633\u0627\u0648\u06cc', ln: 'Kokabola ndenge moko', rw: 'Gusaranganya kimwe', rn: 'Gusaranganya neza', ps: '\u0645\u0633\u0627\u0648\u064a \u0648\u06d0\u0634\u0644' },
      Divisor: { es: 'Divisor', pt: 'Divisor', fr: 'Diviseur', ar: '\u0627\u0644\u0645\u0642\u0633\u0648\u0645 \u0639\u0644\u064a\u0647', vi: 'S\u1ed1 chia', zh: '\u9664\u6570', so: 'Qaybiyaha', ht: 'Diviz\u00e8', sw: 'Kigawanyi', fa: '\u0645\u0642\u0633\u0648\u0645 \u0639\u0644\u06cc\u0647', ln: 'Mokaboli', rw: 'Ikigabanya', rn: 'Ikigabura', ps: '\u0645\u0642\u0633\u0648\u0645 \u0639\u0644\u06cc\u0647' },
      'Fact family': { es: 'Familia de operaciones', pt: 'Fam\u00edlia de fatos', fr: 'Famille d\u2019op\u00e9rations', ar: '\u0639\u0627\u0626\u0644\u0629 \u0627\u0644\u062d\u0642\u0627\u0626\u0642', vi: 'Gia \u0111\u00ecnh ph\u00e9p t\u00ednh', zh: '\u7b97\u5f0f\u5bb6\u65cf', so: 'Qoyska xaqiiqooyinka', ht: 'Fanmi operasyon', sw: 'Familia ya hesabu', fa: '\u062e\u0627\u0646\u0648\u0627\u062f\u0647 \u0639\u062f\u062f\u06cc', ln: 'Libota ya mitango', rw: 'Umuryango w\u2019imibare', rn: 'Umuryango w\u2019ibiharuro', ps: '\u062f \u062d\u0642\u0627\u06cc\u0642\u0648 \u06a9\u0648\u0631\u0646\u06cd' },
      Inverse: { es: 'Inverso', pt: 'Inverso', fr: 'Inverse', ar: '\u0639\u0643\u0633\u064a', vi: 'Ph\u00e9p t\u00ednh ng\u01b0\u1ee3c', zh: '\u9006\u8fd0\u7b97', so: 'Liddi', ht: 'Env\u00e8s', sw: 'Kinyume', fa: '\u0645\u0639\u06a9\u0648\u0633', ln: 'Na ngambo mosusu', rw: 'Ikinyuranyo', rn: 'Igihushane', ps: '\u0645\u0639\u06a9\u0648\u0633' },
    },
    own: {
      Sum: { es: 'Suma', pt: 'Soma', fr: 'Somme', ar: '\u0645\u062c\u0645\u0648\u0639', vi: 'T\u1ed5ng', zh: '\u548c', so: 'Wadarta', ht: 'S\u00f2m', sw: 'Jumla', fa: '\u062d\u0627\u0635\u0644 \u062c\u0645\u0639', ln: 'Mosangani', rw: 'Igiteranyo', rn: 'Igiteranyo', ps: '\u0645\u062c\u0645\u0648\u0639\u0647' },
      Difference: { es: 'Diferencia', pt: 'Diferen\u00e7a', fr: 'Diff\u00e9rence', ar: '\u0627\u0644\u0641\u0631\u0642', vi: 'Hi\u1ec7u', zh: '\u5dee', so: 'Farqi', ht: 'Diferans', sw: 'Tofauti', fa: '\u062a\u0641\u0627\u0648\u062a', ln: 'Bokeseni', rw: 'Ikinyuranyo', rn: 'Itandukaniro', ps: '\u062a\u0648\u067e\u06cc\u0631' },
      Product: { es: 'Producto', pt: 'Produto', fr: 'Produit', ar: '\u0646\u0627\u062a\u062c \u0627\u0644\u0636\u0631\u0628', vi: 'T\u00edch', zh: '\u79ef', so: 'Natiijada isku-dhufashada', ht: 'Pwodwi', sw: 'Zao', fa: '\u062d\u0627\u0635\u0644 \u0636\u0631\u0628', ln: 'Mbano ya kobakisa', rw: 'Igikubwa', rn: 'Igikubwa', ps: '\u062d\u0627\u0635\u0644 \u0636\u0631\u0628' },
      Quotient: { es: 'Cociente', pt: 'Quociente', fr: 'Quotient', ar: '\u0646\u0627\u062a\u062c \u0627\u0644\u0642\u0633\u0645\u0629', vi: 'Th\u01b0\u01a1ng', zh: '\u5546', so: 'Qaybta', ht: 'Kosyan', sw: 'Hisa', fa: '\u062e\u0627\u0631\u062c \u0642\u0633\u0645\u062a', ln: 'Mbano ya kokabola', rw: 'Ikigabanyo', rn: 'Ikigaburo', ps: '\u062e\u0627\u0631\u062c \u0642\u0633\u0645\u062a' },
      Equation: { es: 'Ecuaci\u00f3n', pt: 'Equa\u00e7\u00e3o', fr: '\u00c9quation', ar: '\u0645\u0639\u0627\u062f\u0644\u0629', vi: 'Ph\u01b0\u01a1ng tr\u00ecnh', zh: '\u65b9\u7a0b', so: 'Isla\u2019eg', ht: 'Ekwasyon', sw: 'Mlinganyo', fa: '\u0645\u0639\u0627\u062f\u0644\u0647', ln: 'Bokokani', rw: 'Ingano', rn: 'Ubungane', ps: '\u0645\u0639\u0627\u062f\u0644\u0647' },
      'Fact family': { es: 'Familia de operaciones', pt: 'Fam\u00edlia de fatos', fr: 'Famille d\u2019op\u00e9rations', ar: '\u0639\u0627\u0626\u0644\u0629 \u0627\u0644\u062d\u0642\u0627\u0626\u0642', vi: 'Gia \u0111\u00ecnh ph\u00e9p t\u00ednh', zh: '\u7b97\u5f0f\u5bb6\u65cf', so: 'Qoyska xaqiiqooyinka', ht: 'Fanmi operasyon', sw: 'Familia ya hesabu', fa: '\u062e\u0627\u0646\u0648\u0627\u062f\u0647 \u0639\u062f\u062f\u06cc', ln: 'Libota ya mitango', rw: 'Umuryango w\u2019imibare', rn: 'Umuryango w\u2019ibiharuro', ps: '\u062f \u062d\u0642\u0627\u06cc\u0642\u0648 \u06a9\u0648\u0631\u0646\u06cd' },
    },
  };
  function activeMathStarterGlossary() {
    var k = state && state.kind;
    if (k && Object.prototype.hasOwnProperty.call(MATH_STARTER_GLOSSARIES, k)) return MATH_STARTER_GLOSSARIES[k];
    return MATH_STARTER_GLOSSARIES.own;
  }
  var FALLBACK_BI_LANGS = [
    { code: 'es', label: 'Spanish (Espa\u00f1ol)' },
    { code: 'fr', label: 'French (Fran\u00e7ais)' },
    { code: 'zh', label: 'Chinese (\u4e2d\u6587)' },
    { code: 'ar', label: 'Arabic (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)' },
    { code: 'vi', label: 'Vietnamese (Ti\u1ebfng Vi\u1ec7t)' },
    { code: 'pt', label: 'Portuguese (Portugu\u00eas)' },
    { code: 'so', label: 'Somali (Soomaali)' },
    { code: 'ht', label: 'Haitian Creole (Krey\u00f2l Ayisyen)' },
    { code: 'sw', label: 'Swahili (Kiswahili)' },
    { code: 'fa', label: 'Farsi / Dari (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)' },
    { code: 'ln', label: 'Lingala (Ling\u00e1la)' },
    { code: 'rw', label: 'Kinyarwanda (Ikinyarwanda)' },
    { code: 'rn', label: 'Kirundi (Ikirundi)' },
    { code: 'ps', label: 'Pashto (\u067e\u069a\u062a\u0648)' },
    { code: 'uk', label: 'Ukrainian (\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430)' },
    { code: 'ru', label: 'Russian (\u0420\u0443\u0441\u0441\u043a\u0438\u0439)' },
    { code: 'hi', label: 'Hindi (\u0939\u093f\u0928\u094d\u0926\u0940)' },
    { code: 'bn', label: 'Bengali (\u09ac\u09be\u0982\u09b2\u09be)' },
    { code: 'ur', label: 'Urdu (\u0627\u0631\u062f\u0648)' },
    { code: 'ne', label: 'Nepali (\u0928\u0947\u092a\u093e\u0932\u0940)' },
    { code: 'ko', label: 'Korean (\ud55c\uad6d\uc5b4)' },
    { code: 'tl', label: 'Tagalog / Filipino (Tagalog)' }
  ];
  function syncStationBilingualUi() {
    var box = $('f-station-mode');
    if (box) {
      box.checked = !!(state && state.stationMode);
      if (box.parentNode) box.parentNode.classList.toggle('is-on', box.checked);
    }
    var host = $('bilingual-langs');
    if (!host) return;
    var selected = cleanHomeLanguages(state && state.homeLanguages);
    Array.prototype.forEach.call(host.querySelectorAll('input[type="checkbox"]'), function (cb) {
      cb.checked = selected.indexOf(String(cb.value || '').toLowerCase()) >= 0;
      if (cb.parentNode && cb.parentNode.classList) cb.parentNode.classList.toggle('is-on', cb.checked);
    });
    var sb = window.AlloPacketStationBilingual;
    if (sb && typeof sb.renderBilingualPreview === 'function') sb.renderBilingualPreview(doc, host, selected);
    var glossInput = $('f-glossary');
    if (glossInput) {
      var glossText = formatGlossaryText(state && state.bilingualGlossary);
      if (doc.activeElement !== glossInput && glossInput.value !== glossText) glossInput.value = glossText;
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountGlossaryEditor === 'function') {
        window.AlloPacketHandoff.mountGlossaryEditor(glossInput);
      }
      if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStarterGlossaryButton === 'function') {
        window.AlloPacketHandoff.mountStarterGlossaryButton(glossInput, {
          buttonId: 'mp-load-starter-glossary',
          getLabel: function (n) { return 'Load math glossary (' + n + ' terms)'; },
          getGlossary: activeMathStarterGlossary,
          getSelectedLanguages: function () { return cleanHomeLanguages(state && state.homeLanguages); },
          onLoad: function (picked, loadedCodes) {
            var cur = cleanHomeLanguages(state && state.homeLanguages);
            loadedCodes.forEach(function (c) { if (cur.indexOf(c) < 0) cur.push(c); });
            state.homeLanguages = cur;
            state.bilingualGlossary = cleanGlossaryObj(picked);
            syncStationBilingualUi();
            remember();
            if (step === 3) makeSoon(30);
          },
        });
      }
    }
  }
  function mountStationBilingualUi() {
    var host = $('bilingual-langs');
    if (!host) return;
    host.textContent = '';
    var onBiChange = function (langs) {
      state.homeLanguages = cleanHomeLanguages(langs);
      remember();
      if (step === 3) makeSoon(30);
    };
    var sb = window.AlloPacketStationBilingual;
    if (sb && typeof sb.createBilingualPickerControl === 'function') {
      var picker = sb.createBilingualPickerControl(doc, {
        selected: cleanHomeLanguages(state && state.homeLanguages),
        onChange: onBiChange
      });
      host.appendChild(picker && picker.node ? picker.node : picker);
    } else {
      var fs = el('fieldset', 'block');
      fs.appendChild(el('legend', '', 'Optional home-language bridge (ready-made offline directions)'));
      var row = el('div', 'radios');
      FALLBACK_BI_LANGS.forEach(function (lang) {
        var lbl = el('label', 'radio');
        var cb = doc.createElement('input');
        cb.type = 'checkbox';
        cb.value = lang.code;
        cb.checked = state && Array.isArray(state.homeLanguages) && state.homeLanguages.indexOf(lang.code) >= 0;
        cb.addEventListener('change', function () {
          var chosen = [];
          Array.prototype.forEach.call(row.querySelectorAll('input[type="checkbox"]'), function (c) {
            if (c.checked) chosen.push(c.value);
          });
          onBiChange(chosen);
        });
        lbl.appendChild(cb);
        lbl.appendChild(doc.createTextNode(' ' + lang.label));
        row.appendChild(lbl);
      });
      fs.appendChild(row);
      host.appendChild(fs);
    }
    syncStationBilingualUi();
  }
  function setsOf(kind) { return builder.FAMILIES.filter(function (set) { return set.op === kind; }); }
  function setRow(id) {
    for (var i = 0; i < builder.FAMILIES.length; i++) if (builder.FAMILIES[i].id === id) return builder.FAMILIES[i];
    return null;
  }
  function word(fact) { return builder.factWord(fact, loader).word; }

  // ---------------------------------------------------------------------------
  // What this page keeps: the last choices, in this browser only
  // ---------------------------------------------------------------------------
  var drafts = null;
  function remember() {
    if (drafts) return drafts.saveLocal();
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, kind: state.kind, sets: state.sets, facts: state.facts, method: state.method, recallFirst: !!state.recallFirst, factFamily: !!state.factFamily, allowExtended: !!state.allowExtended, readAloud: !!state.readAloud, includeWordProblems: !!state.includeWordProblems, includeStrategyHints: !!state.includeStrategyHints, known: state.known, title: state.title, stationMode: !!state.stationMode, homeLanguages: cleanHomeLanguages(state.homeLanguages), bilingualGlossary: cleanGlossaryObj(state.bilingualGlossary), wsReflection: !!state.wsReflection, teachMissed: state.teachMissed !== false, repeatMissed: !!state.repeatMissed }));
    } catch (_) { /* a browser that cannot keep them still works */ }
  }
  var SHARED_UDL_KEY = 'alloflow-packets-packs-udl/1';
  var hadSavedMakerState = false;
  function readSharedUdlDefaults() {
    var empty = { fontFamily: '', pageSize: '', form: '', bilingualLang: '' };
    try {
      if (!window.localStorage || typeof window.localStorage.getItem !== 'function') return empty;
      var _h = window.AlloPacketStudioHelpers;
      var raw = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, SHARED_UDL_KEY, null) : window.localStorage.getItem(SHARED_UDL_KEY);
      if (!raw) return empty;
      var parsed = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(raw, { fallback: null })
        : JSON.parse(raw, function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
      var f = typeof parsed.fontFamily === 'string' ? parsed.fontFamily.trim().toLowerCase() : '';
      var p = typeof parsed.pageSize === 'string' ? parsed.pageSize.trim().toLowerCase() : '';
      var frmRaw = typeof parsed.form === 'string' ? parsed.form.trim().toLowerCase() : '';
      var frm = frmRaw === 'a' ? 'A' : (frmRaw === 'b' ? 'B' : (frmRaw === 'c' ? 'C' : (frmRaw === 'mix' ? 'mix' : '')));
      var bi = typeof parsed.bilingualLang === 'string' ? parsed.bilingualLang.trim().toLowerCase() : '';
      return {
        fontFamily: (f === 'arial' || f === 'lexend' || f === 'atkinson' || f === 'opendyslexic' || f === 'andika') ? f : '',
        pageSize: (p === 'letter' || p === 'a4') ? p : '',
        form: frm,
        bilingualLang: /^(?:es|fr|zh|ar|vi|pt|so|ht|sw|fa|ln|rw|rn|ps|uk|ru|hi|bn|ur|ne|ko|tl)$/.test(bi) ? bi : ''
      };
    } catch (_) {
      return empty;
    }
  }
  function pickSelectOption(sel, preferred, fallbackVal) {
    if (!sel || !sel.options) return;
    var want = String(preferred || '');
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value === want) { sel.value = want; return; }
    }
    if (fallbackVal) {
      for (var j = 0; j < sel.options.length; j++) {
        if (sel.options[j].value === fallbackVal) { sel.value = fallbackVal; return; }
      }
    }
  }
  function applySharedUdlPrintControls() {
    if (hadSavedMakerState) return;
    var udl = readSharedUdlDefaults();
    if (udl.fontFamily) {
      pickSelectOption($('f-ws-font'), udl.fontFamily);
    }
    if (udl.pageSize) pickSelectOption($('f-ws-page-size'), udl.pageSize);
    if (udl.form === 'A' || udl.form === 'B' || udl.form === 'C') pickSelectOption($('f-ws-form'), udl.form);
  }
  function recall() {
    var fresh = defaults(), saved = null;
    try {
      var _h = window.AlloPacketStudioHelpers;
      var rawSaved = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, STORE_KEY, null) : window.localStorage.getItem(STORE_KEY);
      saved = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(rawSaved || 'null', { fallback: null })
        : JSON.parse(rawSaved || 'null', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (_) { saved = null; }
    if (!saved || saved.v !== 1) {
      hadSavedMakerState = false;
      var udl = readSharedUdlDefaults();
      if (udl.bilingualLang) fresh.homeLanguages = [udl.bilingualLang];
      return fresh;
    }
    hadSavedMakerState = true;
    if (KINDS.indexOf(saved.kind) >= 0) fresh.kind = saved.kind;
    OPS.forEach(function (kind) {
      var id = saved.sets && typeof saved.sets === 'object' && has(saved.sets, kind) ? saved.sets[kind] : '';
      var row = typeof id === 'string' ? setRow(id) : null;
      if (row && row.op === kind) fresh.sets[kind] = id;
    });
    if (typeof saved.facts === 'string') fresh.facts = saved.facts.slice(0, MAX_TYPED);
    if (typeof saved.title === 'string') fresh.title = saved.title.slice(0, 80);
    if (METHOD_IDS.indexOf(saved.method) >= 0) fresh.method = saved.method;
    fresh.recallFirst = !!saved.recallFirst;
    fresh.factFamily = saved.factFamily === true;
    fresh.allowExtended = saved.allowExtended === true;
    // Past drafts used either option to turn on the same device voice.
    fresh.readAloud = saved.readAloud === true || saved.deviceVoice === true;
    fresh.includeWordProblems = saved.includeWordProblems === true;
    fresh.includeStrategyHints = saved.includeStrategyHints === true;
    fresh.stationMode = saved.stationMode === true;
    fresh.wsReflection = saved.wsReflection === true;
    if (saved.teachMissed === false) fresh.teachMissed = false;
    if (saved.repeatMissed === true) fresh.repeatMissed = true;
    if (Array.isArray(saved.homeLanguages)) fresh.homeLanguages = cleanHomeLanguages(saved.homeLanguages);
    if (saved.bilingualGlossary && typeof saved.bilingualGlossary === 'object') fresh.bilingualGlossary = cleanGlossaryObj(saved.bilingualGlossary);
  function isValidKnownKey(k) {
    return typeof k === 'string' && (/^(add|sub|mul|div):\d{1,3}:\d{1,3}$/.test(k) || /^ext:.{1,45}=.{1,24}$/.test(k));
  }
    if (saved.known && typeof saved.known === 'object' && !Array.isArray(saved.known)) {
      Object.keys(saved.known).forEach(function (source) {
        var keys = saved.known[source];
        if ((source === OWN || setRow(source)) && Array.isArray(keys)) fresh.known[source] = keys.filter(isValidKnownKey).slice(0, 60);
      });
    }
    return fresh;
  }

  // ---------------------------------------------------------------------------
  // Step 1: what to practice
  // ---------------------------------------------------------------------------
  function syncRadios(name, value) {
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="' + name + '"]'), function (radio) {
      radio.checked = radio.value === value;
      radio.parentNode.classList.toggle('is-on', radio.checked);
    });
  }
  function setNow() {
    if (OPS.indexOf(state.kind) < 0) return null;
    var row = setRow(state.sets[state.kind]);
    return row && row.op === state.kind ? row : null;
  }
  // The facts chosen in step 1, and where they come from: { source, facts, set } or null.
  function chosen() {
    if (state.kind === OWN) {
      var good = ownRows.filter(function (row) { return row.ok; });
      return !ownStop && good.length ? { source: OWN, facts: good.map(function (row) { return row.fact; }), set: null } : null;
    }
    var set = setNow();
    return set ? { source: set.id, facts: set.facts, set: set } : null;
  }
  function drawSets() {
    var host = $('sets');
    host.textContent = '';
    setsOf(state.kind).forEach(function (set) {
      var label = el('label', 'radio'), radio = el('input');
      radio.type = 'radio';
      radio.name = 'set';
      radio.value = set.id;
      radio.checked = state.sets[state.kind] === set.id;
      radio.setAttribute('aria-describedby', 'order-hint');
      radio.addEventListener('change', function () {
        if (!radio.checked) return;
        state.sets[state.kind] = set.id;
        resetPreview(false);
        remember();
        syncRadios('set', set.id);
        drawSetResult();
      });
      var words = el('span', '');
      words.appendChild(doc.createTextNode(set.name + ' '));
      words.appendChild(el('span', 'radio-sub',set.line + ' ' + capital(count(set.facts.length, 'fact')) + '.'));
      label.appendChild(radio);
      label.appendChild(words);
      label.classList.toggle('is-on', radio.checked);
      host.appendChild(label);
    });
  }
  function drawSetResult() {
    var set = setNow();
    show('set-result', !!set);
    if (!set) return;
    setText('set-line', set.opName + ': ' + set.name + '. ' + capital(count(set.facts.length, 'fact')) + '.');
    setText('set-facts', set.facts.map(word).join(', ') + '.');
    setText('step-1-problem', '');
  }
  // One typed fact, looked at by the builder, with its reason in plain words.
  function typedParts() { return String(state.facts || '').replace(/^\uFEFF/, '').split(/[,;\n]+/).map(function (part) { return part.trim(); }).filter(Boolean); }
  function reason(error) { return capital(said(error).replace(/^Fact [^:]*: /, '').replace(/^".*" is not a fact\./, 'This is not a fact.')); }
  function checkPart(part, seen) {
    var parsed, allowExt = !!(state && state.allowExtended);
    // A number with a decimal point ("2.5 + 1") is a fact, with a number this practice does not take unless extended mode is enabled.
    if (!allowExt && /\d\.\d|(?:^|[^\d])\.\d/.test(part)) return { text: part, ok: false, says: 'Whole numbers only.' };
    try { parsed = builder.parseFacts(part, { allowExtended: allowExt }); } catch (error) { return { text: part, ok: false, says: reason(error) }; }
    if (parsed.length !== 1) return { text: part, ok: false, says: 'This is not a fact.' };
    var f = parsed[0], key = builder.factKey(f), written;
    try { written = builder.factWord(f, loader); } catch (error) { return { text: part, ok: false, says: reason(error) }; }
    if (seen[key]) return { text: written.word, ok: false, says: 'Already in the list.' };
    seen[key] = true;
    // A fact and its turnaround (3 + 4, 4 + 3) are both kept: the file never puts them side by side. 2026-11-13.
    var t = builder.turnaround(f), turned = t && builder.factKey(t) !== key && seen[builder.factKey(t)];
    return { text: written.word, ok: true, fact: f, says: 'Ready. The answer is ' + written.answer + '.' + (turned ? ' ' + word(t) + ' is in the list too, turned around: the file keeps the two apart.' : '') };
  }
  function removeFactAt(removeIdx) {
    var parts = typedParts();
    var kept = parts.filter(function (_, i) { return i !== removeIdx; });
    state.facts = kept.join('\n').slice(0, MAX_TYPED);
    if ($('f-facts')) $('f-facts').value = state.facts;
    resetPreview(false);
    remember();
    drawOwn();
    var list = $('own-list');
    var btns = list ? list.querySelectorAll('[data-remove-fact]') : [];
    var targetFocus = btns[Math.min(removeIdx, btns.length - 1)] || $('mp-quick-fact') || $('f-facts');
    if (targetFocus && typeof targetFocus.focus === 'function') { try { targetFocus.focus(); } catch (_) {} }
  }
  function inspectQuickFact(raw) {
    var text = String(raw || '').trim();
    if (!text) return null;
    var allowExt = !!(state && state.allowExtended);
    if (!allowExt && /\d\.\d|(?:^|[^\d])\.\d/.test(text)) return { ok: false, says: 'Whole numbers only.' };
    var parsed;
    try { parsed = builder.parseFacts(text, { allowExtended: allowExt }); } catch (error) { return { ok: false, says: reason(error) }; }
    if (!parsed || !parsed.length) return { ok: false, says: allowExt ? 'Type a fact like 7 x 8, -6 + 9, 1/2 + 1/4, or 3x = 24.' : 'Type a fact like 7 x 8 or 9 + 6.' };
    if (parsed.length > 1) return { ok: true, multi: true, rawList: text, count: parsed.length };
    var f = parsed[0], key = builder.factKey(f), written;
    try { written = builder.factWord(f, loader); } catch (error) { return { ok: false, says: reason(error) }; }
    var turn = builder.turnaround(f);
    var turnKey = turn ? builder.factKey(turn) : '';
    var hasTurn = !!(turn && turnKey && turnKey !== key);
    return {
      ok: true,
      fact: f,
      key: key,
      word: written.word,
      answer: written.answer,
      turnFact: hasTurn ? turn : null,
      turnWord: hasTurn ? word(turn) : '',
    };
  }
  function syncQuickFactPlaceholder() {
    var inp = $('mp-quick-fact');
    if (!inp) return;
    inp.placeholder = state && state.allowExtended
      ? 'Quick add a fact, e.g. -6 + 9, 1/2 + 1/4, or 3x = 24 (press Enter)'
      : 'Quick add a fact, e.g. 7 x 8 (press Enter)';
  }
  function appendQuickFacts(rawText, includeTurnaround) {
    var incomingParts = String(rawText || '').replace(/^\uFEFF/, '').split(/[,;\n]+/).map(function (p) { return p.trim(); }).filter(Boolean);
    if (!incomingParts.length) return false;
    var existing = typedParts();
    var seen = {};
    existing.forEach(function (part) {
      var info = inspectQuickFact(part);
      if (info && info.ok && info.key) seen[info.key] = true;
    });
    var merged = existing.slice();
    incomingParts.forEach(function (part) {
      var info = inspectQuickFact(part);
      if (info && info.ok && info.key) {
        if (!seen[info.key] && merged.length < builder.MAX_FACTS) {
          seen[info.key] = true;
          merged.push(part);
        }
        if (includeTurnaround && info.turnFact) {
          var tKey = builder.factKey(info.turnFact);
          if (tKey && !seen[tKey] && merged.length < builder.MAX_FACTS) {
            seen[tKey] = true;
            merged.push(word(info.turnFact));
          }
        }
      } else if (part && merged.length < builder.MAX_FACTS) {
        merged.push(part);
      }
    });
    state.facts = merged.join('\n').slice(0, MAX_TYPED);
    if ($('f-facts')) $('f-facts').value = state.facts;
    resetPreview(false);
    remember();
    drawOwn();
    return true;
  }
  function mountQuickFactBar() {
    var area = $('f-facts');
    if (!area || !area.parentNode || $('mp-quick-fact')) return;
    var row = el('div', 'v-quick-row');
    var inp = doc.createElement('input');
    inp.type = 'text';
    inp.id = 'mp-quick-fact';
    inp.maxLength = 80;
    inp.autocomplete = 'off';
    inp.spellcheck = false;
    inp.placeholder = 'Quick add a fact, e.g. 7 x 8 (press Enter)';
    inp.setAttribute('aria-label', 'Quick add a math fact');
    var addBtn = el('button', 'btn btn-small', '+ Add fact');
    addBtn.type = 'button';
    addBtn.id = 'mp-quick-add';
    var turnBtn = el('button', 'btn btn-small', '+ Add with turnaround');
    turnBtn.type = 'button';
    turnBtn.id = 'mp-quick-add-turn';
    turnBtn.hidden = true;
    var preview = el('p', 'hint', '');
    preview.id = 'mp-quick-preview';
    preview.hidden = true;

    var syncQuickPreview = function () {
      var info = inspectQuickFact(inp.value);
      if (!info) {
        preview.textContent = '';
        preview.hidden = true;
        turnBtn.hidden = true;
        return;
      }
      if (!info.ok) {
        preview.textContent = info.says;
        preview.hidden = false;
        turnBtn.hidden = true;
        return;
      }
      if (info.multi) {
        preview.textContent = 'Ready to add ' + count(info.count, 'fact') + '.';
        preview.hidden = false;
        turnBtn.hidden = true;
        return;
      }
      preview.textContent = info.word + ' = ' + info.answer + (info.turnWord ? (' \u00b7 Turnaround: ' + info.turnWord) : '');
      preview.hidden = false;
      turnBtn.hidden = !info.turnWord;
    };
    var commit = function (withTurn) {
      var val = String(inp.value || '').trim();
      if (!val) { inp.focus(); return; }
      appendQuickFacts(val, !!withTurn);
      inp.value = '';
      syncQuickPreview();
      inp.focus();
    };
    inp.addEventListener('input', syncQuickPreview);
    addBtn.addEventListener('click', function () { commit(false); });
    turnBtn.addEventListener('click', function () { commit(true); });
    inp.addEventListener('keydown', function (ev) {
      if (ev.isComposing || ev.keyCode === 229) return;
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return;
      if (ev.key === 'Enter') {
        ev.preventDefault();
        commit(false);
      }
    });
    row.appendChild(inp);
    row.appendChild(addBtn);
    row.appendChild(turnBtn);
    area.parentNode.insertBefore(row, area);
    area.parentNode.insertBefore(preview, area);
  }
  function drawOwn() {
    clearTimeout(ownTimer);
    var parts = typedParts(), list = $('own-list'), seen = {};
    ownRows = parts.map(function (part) { return checkPart(part, seen); });
    list.textContent = '';
    ownRows.forEach(function (row, idx) {
      var item = el('li', row.ok ? 'is-ok' : 'is-out');
      item.appendChild(el('span', 'w', row.text));
      item.appendChild(el('span', 's', row.says));
      var rmBtn = el('button', 'btn btn-text btn-small v-word-rm', 'Remove');
      rmBtn.type = 'button';
      rmBtn.setAttribute('data-remove-fact', String(idx));
      rmBtn.setAttribute('aria-label', 'Remove ' + row.text);
      rmBtn.addEventListener('click', function () { removeFactAt(idx); });
      item.appendChild(rmBtn);
      list.appendChild(item);
    });
    var good = ownRows.filter(function (row) { return row.ok; }).length, bad = ownRows.length - good;
    var line = good + ' of ' + count(ownRows.length, 'fact') + ' can be used.';
    ownStop = '';
    if (!parts.length) { line = 'Type or paste your facts above.'; ownStop = 'Type at least one fact to go on.'; }
    else if (bad) ownStop = count(bad, 'fact') + ' cannot be used. Change ' + (bad === 1 ? 'it' : 'them') + ' or take ' + (bad === 1 ? 'it' : 'them') + ' out to go on.';
    else if (good > builder.MAX_FACTS) ownStop = 'A file can hold ' + builder.MAX_FACTS + ' facts at most. Take ' + (good - builder.MAX_FACTS) + ' out to go on.';
    setText('own-line', line);
    show('own-example-row', !parts.length);
    if (!ownStop) setText('step-1-problem', '');
  }
  function drawStep1() {
    syncRadios('kind', state.kind);
    var sets = OPS.indexOf(state.kind) >= 0;
    show('panel-sets', sets);
    show('panel-own', state.kind === OWN);
    if (sets) { drawSets(); drawSetResult(); } else show('set-result', false);
    if (state.kind === OWN) {
      if ($('f-facts').value !== state.facts) $('f-facts').value = state.facts;
      if ($('f-allow-extended')) {
        $('f-allow-extended').checked = !!state.allowExtended;
        if ($('f-allow-extended').parentNode) $('f-allow-extended').parentNode.classList.toggle('is-on', !!state.allowExtended);
      }
      syncQuickFactPlaceholder();
      drawOwn();
    }
  }
  function stopAtStep1() {
    if (!state.kind) return 'Choose the kind of facts to go on.';
    if (state.kind === OWN) { drawOwn(); return ownStop; }
    return setNow() ? '' : 'Choose a set of facts to go on.';
  }

  // ---------------------------------------------------------------------------
  // Step 2: how to practice, and for rehearsal the facts the learner knows
  // ---------------------------------------------------------------------------
  // The facts marked as known: the teacher's own marks for this set, or the builder's start (the teaching order).
  function knownNow(pick) {
    if (has(state.known, pick.source)) return state.known[pick.source].slice();
    return pick.set ? builder.knownByOrder(pick.set.id) : [];
  }
  function planNow(pick, mode) {
    var input = { mode: mode, recallFirst: !!state.recallFirst, factFamily: !!state.factFamily, allowExtended: !!state.allowExtended, known: knownNow(pick) };
    if (pick.set) input.factSet = pick.set.id; else input.facts = pick.facts;
    return builder.planMathPractice(input);
  }
  // Rehearsal repeats the same facts. Count the facts that actually appear
  // on the cards, including review facts added from earlier sets.
  function rehearsalCounts(plan) {
    var seen = Object.create(null);
    var newCount = 0, reviewCount = 0, reviews = 0;
    plan.cards.forEach(function (card) {
      var key = builder.factKey(card.fact);
      if (card.role === 'known') reviews++;
      if (seen[key]) return;
      seen[key] = true;
      if (card.role === 'known') reviewCount++;
      else newCount++;
    });
    return count(newCount, 'new fact') + ' and ' + count(reviewCount, 'review fact') + ' · ' +
      count(plan.cards.length, 'card') + ' total (' + (plan.cards.length - reviews) + ' new, ' + reviews + ' review).';
  }
  function drawKnown() {
    var pick = chosen();
    var on = state.method === 'rehearsal' && !!pick;
    show('panel-known', on);
    if (!on) return;
    var marked = {};
    knownNow(pick).forEach(function (key) { marked[key] = true; });
    var none = pick.set && builder.knownByOrder(pick.set.id).length === 0, first = none && pick.set.id === setsOf(pick.set.op)[0].id;
    // 2026-11-13: for subtraction and division the other fact of the same family counts as the turnaround does.
    var other = !pick.set ? '' : pick.set.op === 'sub' ? 'the other take-away of the same fact (7 ' + MINUS + ' 3 for 7 ' + MINUS + ' 4)' : pick.set.op === 'div' ? 'the other division of the same fact (14 ' + DIVIDE + ' 7 for 14 ' + DIVIDE + ' 2)' : 'its turnaround';
    setText('known-hint', !pick.set ? 'Choose the facts the student already knows. The others are new facts to learn.'
      : first ? pick.set.name + ' comes first in the order, so none are chosen yet. Choose the facts the student already knows.'
        : none ? 'No fact of ' + pick.set.name + ' is in a set that comes earlier, so none are chosen yet. Choose the facts the student already knows.'
          : 'Chosen from the teaching order: a fact is chosen when it, or ' + other + ', is in a set that comes earlier. Change the choices to fit the student.');
    var host = $('known');
    host.textContent = '';
    pick.facts.forEach(function (fact) {
      var key = builder.factKey(fact);
      var label = el('label', 'radio'), box = el('input');
      box.type = 'checkbox';
      box.value = key;
      box.checked = !!marked[key];
      box.setAttribute('data-known', key);
      box.addEventListener('change', function () {
        var keys = [];
        Array.prototype.forEach.call(host.querySelectorAll('input[type="checkbox"]'), function (other) { if (other.checked) keys.push(other.value); });
        state.known[pick.source] = keys;
        resetPreview(false);
        remember();
        label.classList.toggle('is-on', box.checked);
        drawPlanLine();
      });
      label.appendChild(box);
      label.appendChild(doc.createTextNode(' ' + word(fact)));
      label.classList.toggle('is-on', box.checked);
      host.appendChild(label);
    });
    drawPlanLine();
  }
  // What the rehearsal file will hold, said as the ticks change. '' when it can be made, else the reason.
  var planStop = '';
  function drawPlanLine() {
    var pick = chosen(), plan;
    planStop = '';
    try { plan = planNow(pick, 'rehearsal'); } catch (error) {
      planStop = said(error);
      setText('known-line', planStop);
      setText('rehearsal-example', 'Choose the facts the student knows below to see an example.');
      setText('known-sub', '');
      return;
    }
    var sample = plan.cards.slice(0, 3).map(function (card) {
      return (word(card.fact) + (card.study ? ' = ' + builder.answerOf(card.fact) : ' = ?')).replace(/ /g, '\u00a0');
    });
    setText('rehearsal-example', sample.join(' \u2192 '));
    setText('known-line', 'New ' + (plan.newFacts.length === 1 ? 'fact' : 'facts') + ' in this file: ' + listed(plan.newFacts.map(word)) + '.');
    var sub = [rehearsalCounts(plan)];
    // 2026-11-13: a known fact and its turnaround take turns as one; a known fact that is a new fact turned around is not used.
    var pairs = plan.pairs || [], held = plan.held || [];
    if (pairs.length) sub.push(capital(listed(pairs.map(function (p) { return word(p[0]) + ' and ' + word(p[1]); })))
      + (pairs.length === 1 ? ' are the same fact turned around, so they take turns as one known fact and are never side by side.' : ': each pair is one fact turned around, so its two take turns as one known fact and are never side by side.'));
    held.forEach(function (h) { sub.push(word(h.fact) + ' is not used as a known fact here: it is ' + word(h.gives) + ' turned around, a new fact in this file, so it would give it away.'); });
    if (plan.addedKnown.length) {
      var ticked = plan.chosenKnown != null ? plan.chosenKnown : plan.knownFacts.length - plan.addedKnown.length;
      var fewer = pairs.length || held.length ? (ticked === 1 ? ' different fact can be used' : ' different facts can be used') : (ticked === 1 ? ' fact is chosen' : ' facts are chosen');
      sub.push((ticked ? 'Only ' + ticked + fewer : 'No facts are chosen') + ', so ' + listed(plan.addedKnown.map(word)) + ' from ' + listed(plan.addedFrom)
        + (plan.addedFrom.length === 1 ? ', the set before,' : ', the sets before,') + (plan.addedKnown.length === 1 ? ' is used as a known fact too.' : ' are used as known facts too.'));
    }
    if (plan.waiting.length) sub.push(capital(count(plan.waiting.length, 'more new fact waits', 'more new facts wait')) + ' for another file: ' + listed(plan.waiting.map(word)) + '.');
    setText('known-sub', sub.join(' '));
    setText('step-2-problem', '');
  }
  function showMathHelp() {
    setText('math-help-now', (state.recallFirst ? 'Answer from memory' : 'Study first')
      + (state.teachMissed === false ? ' · Extra help off' : ' · Teach after a miss')
      + (state.repeatMissed ? ' · Repeat missed at end' : '')
      + (state.factFamily ? ' · Fact families' : '')
      + (state.readAloud ? ' · Read aloud' : '')
      + (state.includeWordProblems ? ' · Word stories' : '')
      + (state.includeStrategyHints ? ' · Strategy hints' : ''));
  }
  function drawStep2() {
    var pick = chosen();
    if (pick && pick.facts.length) {
      var fact = pick.facts[0], prompt = word(fact), answer = builder.answerOf(fact);
      setText('method-facts', (pick.set ? pick.set.name : 'My own facts') + ' · ' + count(pick.facts.length, 'fact'));
      setText('ccc-example', state.recallFirst
        ? 'Try ' + prompt + ' before seeing the answer, ' + answer + '.'
        : 'Study ' + prompt + ' = ' + answer + '. Cover the answer and type it from memory.');
    }
    show('math-help', !!state.method);
    showMathHelp();
    syncRadios('method', state.method);
    syncRadios('recall', state.recallFirst ? 'memory' : 'study');
    if ($('f-teach-missed')) $('f-teach-missed').checked = state.teachMissed !== false;
    if ($('f-repeat-missed')) $('f-repeat-missed').checked = !!state.repeatMissed;
    if ($('f-fact-family')) $('f-fact-family').checked = !!state.factFamily;
    if ($('f-read-aloud')) $('f-read-aloud').checked = !!state.readAloud;
    if ($('f-word-problems')) $('f-word-problems').checked = !!state.includeWordProblems;
    if ($('f-strategy-hints')) $('f-strategy-hints').checked = !!state.includeStrategyHints;
    drawKnown();
  }
  function stopAtStep2() {
    if (!state.method) return 'Choose a way to practice to go on.';
    if (state.method === 'rehearsal') { drawPlanLine(); if (planStop) return planStop; }
    return '';
  }

  // ---------------------------------------------------------------------------
  // Step 3: make the file
  // ---------------------------------------------------------------------------
  function codeNameNow() { return builder.codeName(state.learner); }
  // A student's code name comes last in the file's name (math-facts-mul-7-ccc__BlueHeron7.html).
  function withName(name, learner) {
    var code = String(learner || '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    return code ? name.replace(/\.html$/, '__' + code + '.html') : name;
  }
  // The title the builder gives these choices ("× 7 facts: cover, copy, compare"), shown when the field is empty (2026-11-13).
  function titleFallback() {
    var pick = chosen(), method = builder.METHODS[state.method];
    if (!pick || !method) return '';
    var suffix = state.recallFirst ? (state.method === 'rehearsal' ? 'recall with known facts' : 'recall from memory') : method.short;
    return (pick.set ? pick.set.title : 'My math facts') + ': ' + suffix;
  }
  function drawTitle() {
    var field = $('f-title');
    if (field && field.value !== state.title) field.value = state.title;
    if (field) field.placeholder = titleFallback();
  }
  function syncCodeName() {
    var field = $('f-batch-names');
    if (field && state.learner && !field.value.trim()) {
      field.value = state.learner;
      if ($('batch')) $('batch').open = true;
    }
  }
  function clearBuilt() {
    buildRun++;
    built = null;
    if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
    clearPaper();
    show('summary', false);
    show('try', false);
    show('download-worksheet', false);
    show('download-docx', false);
    show('view-di-script', false);
    show('teach-facts-live', false);
    if ($('teach-visual-companion')) $('teach-visual-companion').hidden = true;
    if ($('teach-lesson-block')) $('teach-lesson-block').hidden = true;
    show('download-routine', false);
    show('download-bundle', false);
    show('paper-choices', false);
    show('math-ws-options', false);
    show('save', false);
    show('after-save', false);
    show('build-problem', false);
    syncCopyProblemSetUi(false);
  }
  function copyMathTextSafe(text, onOk, onFail) {
    var payload = String(text == null ? '' : text);
    var _h = window.AlloPacketStudioHelpers;
    if (_h && typeof _h.copyTextSafe === 'function') {
      _h.copyTextSafe(payload, doc, window, { onOk: onOk, onFail: onFail });
      return;
    }
    var runFb = function () {
      var ok = false;
      var ta = null;
      var prev = doc && doc.activeElement ? doc.activeElement : null;
      try {
        if (doc && doc.body && typeof doc.execCommand === 'function') {
          ta = doc.createElement('textarea');
          ta.value = payload;
          ta.readOnly = true;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.tabIndex = -1;
          ta.className = 'sr-only';
          doc.body.appendChild(ta);
          if (typeof ta.focus === 'function') ta.focus();
          if (typeof ta.select === 'function') ta.select();
          if (typeof ta.setSelectionRange === 'function') {
            try { ta.setSelectionRange(0, ta.value.length); } catch (_) {}
          }
          ok = !!doc.execCommand('copy');
        }
      } catch (_) {
        ok = false;
      } finally {
        if (ta && ta.parentNode) { try { ta.parentNode.removeChild(ta); } catch (_) {} }
        if (prev && typeof prev.focus === 'function') { try { prev.focus(); } catch (_) {} }
      }
      if (ok) { if (typeof onOk === 'function') onOk(); }
      else if (typeof onFail === 'function') onFail();
    };
    try {
      var clip = window.navigator && window.navigator.clipboard;
      if (clip && typeof clip.writeText === 'function') {
        var p = clip.writeText(payload);
        if (p && typeof p.then === 'function') {
          p.then(function () { if (typeof onOk === 'function') onOk(); }, runFb);
          return;
        }
      }
    } catch (_) {}
    runFb();
  }
  function buildProblemSetText() {
    var title = (built && built.title) || String(state.title || '').trim() || titleFallback() || 'Math Fact Practice';
    var prompts = [];
    if (built && built.plan && Array.isArray(built.plan.cards) && built.plan.cards.length) {
      prompts = built.plan.cards.map(function (c) { return builder.factWord(c.fact, loader).word; });
    } else {
      var pick = chosen();
      if (pick && Array.isArray(pick.facts) && pick.facts.length) {
        prompts = pick.facts.map(word);
      }
    }
    if (!prompts.length) return { text: '', count: 0 };
    var lines = [
      title,
      'Name: ________________________    Date: ____________',
      '',
    ];
    prompts.forEach(function (expr, idx) {
      var text = String(expr || '');
      lines.push((idx + 1) + '. ' + (text.indexOf('=') >= 0 ? text : (text + ' = ____')));
    });
    return { text: lines.join('\n'), count: prompts.length };
  }
  var copyProblemsResetTimer = 0;
  function mountCopyProblemSetButton() {
    var box = $('summary');
    if (!box || $('mp-copy-problems')) return;
    var row = el('p', 'row');
    row.id = 'mp-copy-problems-row';
    row.hidden = true;
    var btn = el('button', 'btn btn-small', 'Copy problem set');
    btn.type = 'button';
    btn.id = 'mp-copy-problems';
    btn.setAttribute('data-math-practice-copy', 'true');
    var status = el('span', 'hint', '');
    status.id = 'mp-copy-problems-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    btn.addEventListener('click', function () {
      var payload = buildProblemSetText();
      if (!payload.text) {
        status.textContent = 'Choose math facts first to copy a problem set.';
        return;
      }
      copyMathTextSafe(payload.text, function () {
        btn.textContent = 'Copied problem set';
        status.textContent = 'Copied ' + count(payload.count, 'practice problem') + ' (prompts only, no answers).';
        clearTimeout(copyProblemsResetTimer);
        copyProblemsResetTimer = setTimeout(function () { btn.textContent = 'Copy problem set'; }, 2000);
      }, function () {
        status.textContent = 'Could not copy the problem set on this browser.';
      });
    });
    row.appendChild(btn);
    row.appendChild(status);
    box.appendChild(row);
  }
  function syncCopyProblemSetUi(ready) {
    clearTimeout(copyProblemsResetTimer);
    copyProblemsResetTimer = 0;
    var btn = $('mp-copy-problems');
    if (btn) btn.textContent = 'Copy problem set';
    var row = $('mp-copy-problems-row');
    var status = $('mp-copy-problems-status');
    if (status) status.textContent = '';
    if (row) row.hidden = !ready;
  }
  function making(text) { show('making', true); setText('making-line', text); }
  function problem(text) {
    show('making', false);
    setText('build-problem-text', text);
    show('build-problem', true);
    setText('making-said', text);
  }
  function makeSoon(delay) {
    clearTimeout(buildTimer);
    clearBuilt();
    making('Putting the file together.');
    buildTimer = setTimeout(make, delay);
  }
  function planSpec(pick, mode) {
    var omitKeys = Object.keys(previewOmit);
    var recallFirst = !!state.recallFirst;
    var factFamily = !!state.factFamily;
    var allowExtended = !!state.allowExtended;
    if (!omitKeys.length) {
      var plain = { mode: mode, recallFirst: recallFirst, factFamily: factFamily, allowExtended: allowExtended, known: knownNow(pick) };
      if (pick.set) plain.factSet = pick.set.id; else plain.facts = pick.facts;
      return { input: plain, edited: false, facts: pick.facts };
    }
    var sourceFacts = pick.facts;
    if (pick.set && mode === 'ccc') {
      try {
        var basePlan = builder.planMathPractice({ mode: mode, recallFirst: recallFirst, factFamily: factFamily, factSet: pick.set.id });
        if (basePlan && Array.isArray(basePlan.cards) && basePlan.cards.length) {
          sourceFacts = basePlan.cards.map(function (c) { return c.fact; });
        }
      } catch (_) {}
    }
    var keptFacts = sourceFacts.filter(function (f) { return !previewOmit[builder.factKey(f)]; });
    var keptMap = Object.create(null);
    keptFacts.forEach(function (f) { keptMap[builder.factKey(f)] = true; });
    var knownKeys = knownNow(pick).filter(function (k) { return !!keptMap[k]; });
    if (mode === 'rehearsal' && pick.set && knownKeys.length < 3) {
      try {
        var base = planNow(pick, mode);
        (base.addedKnown || []).forEach(function (f) {
          var key = builder.factKey(f);
          if (previewOmit[key] || keptMap[key]) return;
          keptMap[key] = true;
          keptFacts.push(f);
          knownKeys.push(key);
        });
      } catch (_) {}
    }
    return { input: { mode: mode, recallFirst: recallFirst, factFamily: factFamily, allowExtended: allowExtended, facts: keptFacts, known: knownKeys }, edited: true, facts: keptFacts };
  }
  function make() {
    clearTimeout(buildTimer);
    clearBuilt();
    var run = buildRun, pick, spec, plan, lesson, result;
    try {
      pick = chosen();
      if (!pick) throw new Error('no facts are chosen');
      spec = planSpec(pick, state.method);
      plan = builder.planMathPractice(spec.input);
      var input = Object.assign({ loader: loader }, spec.input);
      if (spec.edited && !state.title && pick.set) input.title = titleFallback();
      // 2026-12-07: "After a miss, teach the fact" (on unless the teacher turned it off).
      if (state.teachMissed === false) input.teachMissed = false;
      if (state.includeWordProblems) input.includeWordProblems = true;
      if (state.includeStrategyHints) input.includeStrategyHints = true;
      if (state.readAloud) input.deviceVoice = true;
      lesson = builder.lessonFromMathPractice(input);
      var activeLoader = autoQrCtrl ? autoQrCtrl.wrapLoader(loader) : loader;
      var pktOpts = { lesson: lesson, loader: activeLoader, title: state.title };
      if (state.repeatMissed) pktOpts.repeatMissed = true;
      if (state.readAloud) pktOpts.readAloud = true;
      if (state.includeWordProblems) pktOpts.includeWordProblems = true;
      if (state.includeStrategyHints) pktOpts.includeStrategyHints = true;
      if (state.stationMode) pktOpts.stationMode = true;
      var homeLangs = cleanHomeLanguages(state.homeLanguages);
      if (homeLangs.length) pktOpts.homeLanguages = homeLangs;
      var glossObj = cleanGlossaryObj(state.bilingualGlossary);
      if (Object.keys(glossObj).length) pktOpts.bilingualGlossary = glossObj;
      if ((pktOpts.stationMode || pktOpts.homeLanguages || pktOpts.bilingualGlossary) && window.AlloPacketStationBilingual) {
        pktOpts.stationBilingual = window.AlloPacketStationBilingual;
      }
      result = builder.buildMathPracticePacket(pktOpts);
    } catch (error) {
      var msg = 'The file could not be put together (' + (said(error) || 'no reason was given') + '). Your choices are still here.';
      if (run === buildRun) problem(msg);
      return Promise.resolve({ html: null, said: said(error) || msg });
    }
    if (run === buildRun) drawResult(result, pick, plan, lesson, spec.edited);
    return Promise.resolve(built && built.html ? { html: built.html, url: fileUrl } : { html: null, said: 'Could not update the file.' });
  }
  var autoQrCtrl = null;
  function describePreview(lesson) {
    var out = [], blocks = lesson && Array.isArray(lesson.blocks) ? lesson.blocks : [];
    blocks.forEach(function (block) {
      (Array.isArray(block.items) ? block.items : []).forEach(function (item) {
        out.push({
          itemId: String(item.id || ''),
          activity: String(block.activity || ''),
          word: String(item.word || ''),
          sample: false,
          label: String(item.word || item.id || ''),
          canSwap: false,
          canTogglePicture: false,
          noPicture: false,
        });
      });
    });
    return out;
  }
  function drawPreviewNote(edited) {
    var box = $('summary'), note = $('preview-note');
    var omitCount = edited ? Object.keys(previewOmit).length : 0;
    if (!omitCount) {
      if (note && note.parentNode) note.parentNode.removeChild(note);
      return;
    }
    if (!box) return;
    if (!note) {
      note = el('p', 'result-sub');
      note.id = 'preview-note';
      box.appendChild(note);
    }
    note.textContent = count(omitCount, 'fact') + ' removed in Preview. ';
    var restoreBtn = el('button', 'btn btn-text btn-small', 'Restore');
    restoreBtn.type = 'button';
    restoreBtn.id = 'preview-restore';
    restoreBtn.addEventListener('click', function () {
      resetPreview(false);
      makeSoon(0);
    });
    note.appendChild(restoreBtn);
  }
  function onPreviewAction(req) {
    if (!req || req.action !== 'remove') return { said: 'Nothing changed.' };
    var pick, spec, plan;
    try {
      pick = chosen();
      if (!pick) return { said: 'No facts are chosen.' };
      spec = planSpec(pick, state.method);
      plan = builder.planMathPractice(spec.input);
    } catch (err) {
      return { said: said(err) || 'Could not read the current facts.' };
    }
    var card = plan.cards[req.index];
    if (!card || !card.fact) return { said: 'Could not find that fact.' };
    var dropKey = builder.factKey(card.fact);
    var keptFacts = spec.facts.filter(function (f) { return builder.factKey(f) !== dropKey; });
    if (!keptFacts.length) return { said: 'A file needs at least one fact.' };
    previewOmit[dropKey] = true;
    inPreviewAction = true;
    return make().then(function (res) {
      inPreviewAction = false;
      if (!res || !res.html) {
        delete previewOmit[dropKey];
        return make().then(function () { return { said: (res && res.said) || 'Could not remove that fact.' }; });
      }
      return { html: res.html, url: res.url, said: 'Removed fact.' };
    }, function (err) {
      inPreviewAction = false;
      delete previewOmit[dropKey];
      return { said: said(err) || 'Could not remove that fact.' };
    });
  }
  function drawSummaryRows() {
    if (!built || !built.summaryBase) return;
    var rows = built.summaryBase.slice();
    if (built.codeName) rows.push(['Code name', built.codeName + '. The file opens with it filled in.']);
    rows.push(['File', built.name + ', ' + fileSize(built.bytes) + '.']);
    var host = $('summary-rows');
    host.textContent = '';
    rows.forEach(function (row) {
      host.appendChild(el('dt', '', row[0]));
      host.appendChild(el('dd', '', row[1]));
    });
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountSummaryCopyButton === 'function') {
      window.AlloPacketHandoff.mountSummaryCopyButton(host, {
        id: 'mp-copy-summary',
        getText: function () {
          if (!built) return '';
          var langs = cleanHomeLanguages(state.homeLanguages);
          var langTxt = langs.length ? langs.join(', ').toUpperCase() : 'English only';
          var qrOn = !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn());
          var lines = [
            'AlloFlow Math Practice \u2014 ' + ((built.lesson && built.lesson.title) || state.title || 'Math Practice'),
            'Summary: ' + capital(count(built.cards, 'card')) + ' \u00b7 No clock \u00b7 ' + fileSize(built.bytes),
          ];
          (built.summaryBase || []).forEach(function (pair) {
            lines.push(pair[0] + ': ' + pair[1]);
          });
          if (built.codeName) lines.push('Code name: ' + built.codeName);
          lines.push('File: ' + (built.name || 'math-practice.html'));
          var glossN = Object.keys(cleanGlossaryObj(state.bilingualGlossary)).length;
          lines.push('Home languages: ' + langTxt + (glossN ? (' \u00b7 Glossary: ' + count(glossN, 'term')) : '') + ' \u00b7 Station Mode: ' + (state.stationMode ? 'On' : 'Off') + ' \u00b7 Sealed QR: ' + (qrOn ? 'Enabled' : 'Off'));
          lines.push('Runs offline in any browser with no internet connection.');
          return lines.join('\n');
        },
      });
    }
  }
  function syncMathStoryTrailLink(factList, titleStr) {
    var tryEl = $('try');
    if (!tryEl || !tryEl.parentNode) return;
    var link = $('mp-story-trail-link');
    var clean = Array.isArray(factList) ? factList.filter(Boolean).slice(0, 24) : [];
    if (!clean.length) {
      if (link) link.hidden = true;
      return;
    }
    if (!link) {
      link = el('a', 'btn', 'Open in Story Trail');
      link.id = 'mp-story-trail-link';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('data-mp-story-trail', '1');
      if (tryEl.nextSibling) tryEl.parentNode.insertBefore(link, tryEl.nextSibling);
      else tryEl.parentNode.appendChild(link);
    }
    link.href = 'packets-story-trail.html#subject=math&title=' + encodeURIComponent(String(titleStr || 'Math Fact Practice').slice(0, 64)) + '&words=' + encodeURIComponent(clean.join(','));
    link.hidden = false;
  }
  function applySingleCodeName() {
    if (!built || !built.baseHtml) return;
    var single = activeSingleCode();
    state.learner = single;
    var html = single ? builder.withCodeName(built.baseHtml, single) : built.baseHtml;
    var blob = new Blob([html], { type: 'text/html' });
    if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
    built.html = html;
    built.codeName = single;
    built.name = withName(built.plain, single);
    built.bytes = blob.size;
    try { fileUrl = URL.createObjectURL(blob); } catch (_) { fileUrl = ''; }
    drawSummaryRows();
    setText('summary-facts', capital(count(built.cards, 'card')) + '. No clock. ' + fileSize(built.bytes) + '.');
    if (fileUrl) {
      $('try').setAttribute('href', TRY_PAGE + '#' + fileUrl);
      show('try', true);
      var handoff = window.AlloPacketHandoff;
      if (!inPreviewAction && handoff && typeof handoff.hostPreview === 'function') {
        if (previewSession) previewSession.update({ url: fileUrl, html: built.html });
        else previewSession = handoff.hostPreview({ url: fileUrl, html: built.html, describe: describePreview, onAction: onPreviewAction });
      }
    }
    var mpActionsRow = $('save') && $('save').parentNode;
    if (mpActionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountAddToPlaylistButton === 'function') {
      var mpPlBtn = window.AlloPacketHandoff.mountAddToPlaylistButton(mpActionsRow, function () {
        return built && built.html ? { name: built.name || 'math-practice.html', bytes: built.html } : null;
      });
      if (mpPlBtn) mpPlBtn.hidden = false;
    }
    if (mpActionsRow && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderReadinessBar === 'function') {
      var mpMethod = state.method === 'rehearsal' ? 'Rehearsal' : 'Cover, copy, compare';
      if (state.recallFirst) mpMethod += ' · Answer from memory';
      var mpGlossCount = Object.keys(cleanGlossaryObj(state.bilingualGlossary)).length;
      window.AlloPacketHandoff.renderReadinessBar(mpActionsRow, {
        homeLanguages: cleanHomeLanguages(state.homeLanguages),
        stationMode: !!state.stationMode,
        qrSealed: !!(autoQrCtrl && typeof autoQrCtrl.isOn === 'function' && autoQrCtrl.isOn()),
        extra: mpMethod
          + (mpGlossCount ? (' \u00b7 ' + mpGlossCount + (mpGlossCount === 1 ? ' glossary term' : ' glossary terms')) : ''),
      });
    }
  }
  function drawResult(result, pick, plan, lesson, edited) {
    show('making', false);
    var cards = plan.cards.length;
    var activeFacts = edited ? plan.facts : pick.facts;
    var rows = [['Facts', pick.set ? pick.set.opName + ': ' + pick.set.name + '. ' + capital(count(activeFacts.length, 'fact')) + '.' : capital(count(activeFacts.length, 'fact')) + ': ' + activeFacts.map(word).join(', ') + '.']];
    if (plan.mode === 'ccc') {
      var moved = plan.cards.map(function (c) { return builder.factKey(c.fact); }).join(',') !== activeFacts.map(builder.factKey).join(',');
      rows.push(['How', plan.method + '. Every fact once, ' + (pick.set ? 'in a mixed order, so the student cannot just count on.'
        : moved ? 'in the order you typed them, except that a fact is never right beside its turnaround.' : 'in the order you typed them.')]);
      rows.push(['Cards', capital(count(cards, 'card')) + (plan.recallFirst
        ? '. Answers stay hidden first so the student answers from memory.'
        : '. Each one starts with the fact and its answer.')]);
    } else {
      rows.push(['How', plan.method + '. New ' + (plan.newFacts.length === 1 ? 'fact' : 'facts') + ': ' + listed(plan.newFacts.map(word)) + '. Known facts: ' + listed(plan.knownFacts.map(word)) + '.']);
      rows[0][0] = 'Starting set';
      rows.push(['Cards', rehearsalCounts(plan) + ' ' + (plan.recallFirst
        ? 'Each new fact is asked 4 times, with answers hidden first on every card.'
        : 'Each new fact is asked 4 times, and shown with its answer the first time.')]);
    }
    rows.push(['Feedback', 'Right or wrong after every answer. After a wrong answer the file shows the answer, the student types it while looking, and then answers again from memory. Up to 3 tries from memory on each card.']);
    rows.push(['After 3 misses', result.lesson.teachFacts ? 'The file shows the fact with its answer and a line that counts it out. Nothing is asked on that card.' : 'No teaching card.']);
    if (result.lesson.repeatMissed) rows.push(['At the end', 'Each card missed on the first try comes back once with the answer covered.']);
    if (result.lesson.deviceVoice) rows.push(['Read aloud', 'On, using only a voice built into the student\'s device.']);
    rows.push(['Clock', 'None.']);
    rows.push(['Title', result.lesson.title]);
    // Keep the set number on downloads without changing the scored lesson ID.
    var fileStem = result.lesson.lessonId || 'math-practice';
    var setNumber = window.location.search === '?from=returns' && / - Set ([1-9]\d{0,2})$/.exec(result.lesson.title);
    if (setNumber) fileStem += '-set-' + setNumber[1];
    built = { baseHtml: result.html, html: result.html, name: fileStem + '.html', bytes: 0, lesson: lesson, plain: fileStem + '.html', slug: fileStem, title: result.lesson.title || 'Math Fact Practice', plan: plan, cards: cards, summaryBase: rows, codeName: '' };
    applySingleCodeName();
    drawPreviewNote(edited);
    show('summary', true);
    show('download-worksheet', true);
    show('download-docx', true);
    show('view-di-script', true);
    if ($('teach-facts-live')) {
      var liveFactList = activeFacts.slice(0, 12).map(word);
      syncMathStoryTrailLink(activeFacts.slice(0, 24).map(word), result.lesson.title || 'Math Fact Practice');
      $('teach-facts-live').href = liveFactList.length
        ? ('packets-math-teach.html#rehearse=' + encodeURIComponent(liveFactList.join(',')) + (state.learner ? ('&learner=' + encodeURIComponent(state.learner)) : ''))
        : 'packets-math-teach.html';
      show('teach-facts-live', true);
      var hasMulDiv = activeFacts.some(function (f) { return f && (f.op === 'mul' || f.op === 'div'); });
      var extKinds = activeFacts.map(function (f) {
        return f && f.allowExtended ? classifyExtendedWorksheetFact(f.word, f.answer, true) : '';
      }).filter(Boolean);
      var compPage = hasMulDiv ? 'packets-area-model-teach.html' : 'packets-number-line-teach.html';
      var compLabel = hasMulDiv ? 'Model arrays live' : 'Model on number line live';
      var lbVisKey = hasMulDiv ? 'area_model' : 'number_line';
      if (extKinds.indexOf('equation') >= 0) {
        compPage = 'packets-balance-teach.html';
        compLabel = 'Model equations on balance scale live';
        lbVisKey = 'balance_scale';
      } else if (extKinds.indexOf('fraction') >= 0) {
        compPage = 'packets-fraction-teach.html';
        compLabel = 'Model fractions live';
        lbVisKey = 'fraction_compare';
      } else if (extKinds.indexOf('signed') >= 0) {
        compPage = 'packets-number-line-teach.html';
        compLabel = 'Model integers on number line live';
        lbVisKey = 'number_line';
      } else if (extKinds.indexOf('decimal') >= 0) {
        compPage = 'packets-place-value-teach.html';
        compLabel = 'Model place value live';
        lbVisKey = 'place_value';
      }
      var compHashParts = [];
      if (state.learner) compHashParts.push('learners=' + encodeURIComponent(state.learner));
      if (liveFactList.length && compPage !== 'packets-fraction-teach.html') {
        compHashParts.push('problems=' + encodeURIComponent(liveFactList.slice(0, 8).join('\n')));
      }
      var compHref = compPage + (compHashParts.length ? ('#' + compHashParts.join('&')) : '');
      var compLink = $('teach-visual-companion');
      if (!compLink && $('teach-facts-live').parentNode) {
        compLink = doc.createElement('a');
        compLink.id = 'teach-visual-companion';
        compLink.className = 'btn';
        compLink.target = '_blank';
        compLink.rel = 'noopener';
        compLink.setAttribute('data-math-visual-studio', '1');
        $('teach-facts-live').parentNode.insertBefore(compLink, $('teach-facts-live').nextSibling);
      }
      if (compLink) {
        compLink.href = compHref;
        compLink.textContent = compLabel;
        compLink.hidden = !activeFacts.length;
      }
      var lbLink = $('teach-lesson-block');
      if (!lbLink && $('teach-facts-live').parentNode) {
        lbLink = doc.createElement('a');
        lbLink.id = 'teach-lesson-block';
        lbLink.className = 'btn';
        lbLink.target = '_blank';
        lbLink.rel = 'noopener';
        lbLink.setAttribute('data-math-lesson-block', '1');
        lbLink.textContent = 'Run 15-minute live block';
        var lbAfter = compLink || $('teach-facts-live');
        lbAfter.parentNode.insertBefore(lbLink, lbAfter.nextSibling);
      }
      if (lbLink) {
        var lbTitle = String(state.title || 'Math Facts Live Block').replace(/\|/g, '-').slice(0, 90);
        var lbSteps = [
          '5 | Concrete Visual Model | ' + lbVisKey + ' | Model strategy visually before fluency',
          '5 | On-Screen Fact Teaching | math | Show, say together, cover and ask',
          '5 | Independent Fluency Follow-Up | math | Review missed facts together'
        ];
        lbLink.href = 'packets-lesson-block.html#title=' + encodeURIComponent(lbTitle)
          + '&steps=' + encodeURIComponent(lbSteps.join('\n'))
          + (state.learner ? ('&learners=' + encodeURIComponent(state.learner)) : '');
        lbLink.hidden = !activeFacts.length;
      }
    }
    show('download-routine', true);
    show('download-bundle', !!(window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function'));
    show('paper-choices', true);
    show('math-ws-options', true);
    show('save', true);
    syncCopyProblemSetUi(true);
    try { drawPaper(result, plan); } catch (_) { clearPaper(); }
    setText('making-said', 'The file is ready: ' + count(cards, 'card') + ', ' + fileSize(built.bytes) + '.');
    drawBatch();
    if (pendingRoutineFocus) {
      pendingRoutineFocus = false;
      if ($('paper-choices')) $('paper-choices').open = true;
      var routineBtn = $('download-routine');
      if (routineBtn && typeof routineBtn.focus === 'function') {
        try { routineBtn.focus(); } catch (_) {}
      }
    }
  }
  function clearPaper() {
    paperOn = false;
    var host = $('paper');
    if (host) host.textContent = '';
    if (doc.body) doc.body.classList.remove('paper-on');
    show('print', false);
    show('print-note', false);
  }
  function paperField(label, short) {
    var box = el('span', short ? 'paper-field paper-field-short' : 'paper-field');
    box.appendChild(doc.createTextNode(label + ':'));
    box.appendChild(el('span', 'paper-fill'));
    return box;
  }
  function drawPaper(result, plan) {
    var host = $('paper');
    if (!host || !plan || !Array.isArray(plan.cards) || !plan.cards.length) { clearPaper(); return; }
    var pOpts = mathWorksheetOpts();
    var fontEntry = resolveWsFont(pOpts.fontFamily);
    var title = (result && result.lesson && result.lesson.title) || 'Math fact practice';
    var addPaperStories = !!(state && state.includeWordProblems && builder && typeof builder.buildContextualWordProblem === 'function');
    var baseItems = plan.cards.map(function (c, idx) {
      var fw = builder.factWord(c.fact, loader);
      if (addPaperStories) {
        var st = builder.buildContextualWordProblem(c.fact, 'paper:' + idx);
        if (st) fw = Object.assign({}, fw, { wordStory: st });
      }
      return fw;
    });
    var items = pOpts.form !== 'A' ? shuffleFactsForForm(baseItems, pOpts.form, title) : baseItems;
    host.textContent = '';
    host.setAttribute('data-density', pOpts.density);
    host.setAttribute('data-page-size', pOpts.pageSize);
    host.setAttribute('data-font', fontEntry.key);
    host.setAttribute('data-form', pOpts.form);
    host.style.fontFamily = fontEntry.stack;
    host.style.letterSpacing = fontEntry.letterSpacing;
    host.style.wordSpacing = fontEntry.wordSpacing;

    var sheet = el('section', 'paper-sheet');
    sheet.setAttribute('aria-label', 'Practice sheet');
    sheet.appendChild(el('h2', 'paper-title', title + (pOpts.form !== 'A' ? (' (Form ' + pOpts.form + ')') : '')));
    var who = el('div', 'paper-who');
    who.appendChild(paperField('Name', false));
    who.appendChild(paperField('Date', true));
    sheet.appendChild(who);
    var recallSheet = !!plan.recallFirst;
    sheet.appendChild(el('p', 'paper-how', recallSheet
      ? '1. Read each fact and write the answer from memory. 2. Compare your answers with the teacher answer key on the separate sheet. 3. Write any missed fact once on the right.'
      : '1. Look at the fact on the left and say it to yourself. 2. Fold or cover the left column. 3. Write the answer from memory in the middle column. 4. Uncover and compare. If it does not match, write the whole fact once on the right.'));
    var sbPaper = window.AlloPacketStationBilingual || window.AlloStationBilingual || null;
    var paperLangs = cleanHomeLanguages(state && state.homeLanguages);
    if (paperLangs.length && sbPaper && sbPaper.LANGUAGES) {
      paperLangs.forEach(function (code) {
        var pack = sbPaper.LANGUAGES[code];
        var s = pack && pack.strings;
        var biText = (s && s.intro_practice) || (s && s.intro) || '';
        if (!biText) return;
        var box = el('div', 'paper-bilingual-box');
        box.setAttribute('lang', code);
        box.setAttribute('dir', (pack && pack.dir === 'rtl') ? 'rtl' : 'ltr');
        box.setAttribute('data-bilingual-lang', code);
        box.style.margin = '4px 0 6px';
        box.style.padding = '5px 8px';
        box.style.border = '1.5px solid #000000';
        box.style.color = '#000000';
        box.style.background = '#ffffff';
        box.appendChild(el('p', 'paper-bilingual-head', (s && s.directions_heading) || (pack && pack.name) || code));
        box.appendChild(el('p', 'paper-bilingual-text', biText));
        sheet.appendChild(box);
      });
    }
    if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.renderPaperGlossaryCard === 'function') {
      var mpGlossCard = window.AlloPacketHandoff.renderPaperGlossaryCard(doc, cleanGlossaryObj(state && state.bilingualGlossary), { homeLanguages: paperLangs });
      if (mpGlossCard) sheet.appendChild(mpGlossCard);
    }

    var table = el('table', 'paper-ccc');
    table.setAttribute('aria-label', recallSheet ? 'Math recall practice items' : 'Cover, copy, and compare math practice items');
    var thead = el('thead'), headRow = el('tr');
    (recallSheet
      ? [['No.', 'pc-n'], ['Answer from memory', 'pc-try'], ['Write again if needed', 'pc-fix']]
      : [['No.', 'pc-n'], ['Look and cover', 'pc-look'], ['Cover and write', 'pc-try'], ['Write again if needed', 'pc-fix']]
    ).forEach(function (col) {
      var th = el('th', col[1], col[0]);
      th.scope = 'col';
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = el('tbody');
    items.forEach(function (it, idx) {
      var tr = el('tr');
      var hasEq = String(it.word || '').indexOf('=') >= 0;
      tr.appendChild(el('td', 'pc-n', String(idx + 1) + '.'));
      if (!recallSheet) {
        var lookCell = el('td', 'pc-look');
        appendFormattedMathDom(lookCell, hasEq ? (it.word + ' (' + it.answer + ')') : (it.word + ' = ' + it.answer));
        tr.appendChild(lookCell);
      }
      var tryCell = el('td', 'pc-try');
      appendFormattedMathDom(tryCell, hasEq ? (it.word + '  Answer:') : (it.word + ' ='));
      tryCell.appendChild(el('span', 'paper-blank'));
      if (it.wordStory) {
        var storyDiv = el('div', 'paper-story', it.wordStory);
        storyDiv.setAttribute('data-mp-word-story', '1');
        tryCell.appendChild(storyDiv);
      }
      tr.appendChild(tryCell);
      var fixCell = el('td', 'pc-fix');
      fixCell.appendChild(el('span', 'paper-blank paper-blank-wide'));
      tr.appendChild(fixCell);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    sheet.appendChild(table);
    var refBoxNow = $('f-ws-reflection');
    if (refBoxNow ? !!refBoxNow.checked : !!(state && state.wsReflection)) {
      var refAside = el('aside', 'ws-self-reflect');
      refAside.setAttribute('data-self-reflection', 'true');
      refAside.setAttribute('aria-label', 'Student self-reflection');
      refAside.appendChild(el('p', 'ws-self-reflect-head', 'How did this feel?'));
      var refChecks = el('div', 'ws-self-reflect-checks');
      ['Felt confident', 'Needed a little help', 'Want more practice'].forEach(function (lbl) {
        var ci = el('span', 'ws-check-item');
        var cb = el('span', 'ws-checkbox');
        cb.setAttribute('aria-hidden', 'true');
        ci.appendChild(cb);
        ci.appendChild(doc.createTextNode(' ' + lbl));
        refChecks.appendChild(ci);
      });
      refAside.appendChild(refChecks);
      refAside.appendChild(el('p', 'ws-self-reflect-prompt', 'One thing I noticed or want to ask:'));
      var refLine = el('div', 'ws-self-reflect-line');
      refLine.setAttribute('aria-label', 'writing line');
      refAside.appendChild(refLine);
      sheet.appendChild(refAside);
    }
    host.appendChild(sheet);

    if (pOpts.includeAnswerKey) {
      var teacher = el('section', 'paper-teacher');
      teacher.setAttribute('aria-label', 'Answer key');
      teacher.appendChild(el('h2', 'paper-title', title + (pOpts.form !== 'A' ? (' (Form ' + pOpts.form + ')') : '') + ' \u2014 Answer key'));
      teacher.appendChild(el('p', 'paper-keep', 'For the teacher. Keep this sheet apart from the student copy.'));
      if (plan.mode === 'rehearsal') {
        teacher.appendChild(el('p', 'paper-meta', 'New ' + (plan.newFacts.length === 1 ? 'fact' : 'facts') + ': ' + listed(plan.newFacts.map(word)) + '. Known facts: ' + listed(plan.knownFacts.map(word)) + '.'));
      }
      var keyList = el('ol', items.length > 20 ? 'paper-key key-cols-3' : 'paper-key');
      items.forEach(function (it, idx) {
        var li = el('li');
        var hasEqKey = String(it.word || '').indexOf('=') >= 0;
        li.appendChild(el('span', 'kn', String(idx + 1) + '.'));
        var kw = el('span', 'kw');
        appendFormattedMathDom(kw, it.word);
        li.appendChild(kw);
        var ka = el('span', 'ka');
        appendFormattedMathDom(ka, hasEqKey ? ('(Answer: ' + it.answer + ')') : ('= ' + it.answer));
        li.appendChild(ka);
        keyList.appendChild(li);
      });
      teacher.appendChild(keyList);
      host.appendChild(teacher);
    }

    if (doc.body) doc.body.classList.add('paper-on');
    paperOn = true;
    show('print', true);
    show('print-note', true);
  }
  function printPaper() {
    if (!paperOn || typeof window.print !== 'function') return;
    window.print();
  }
  function download(url, name) {
    var link = doc.createElement('a');
    link.href = url;
    link.download = name;
    link.hidden = true;
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
  }
  function worksheetFactsFromBuilt() {
    if (!built || !built.plan || !Array.isArray(built.plan.cards)) return [];
    var addStories = !!(state && state.includeWordProblems && builder && typeof builder.buildContextualWordProblem === 'function');
    return built.plan.cards.map(function (c, idx) {
      var fw = builder.factWord(c.fact, loader);
      var out = { a: c.fact.a, b: c.fact.b, op: c.fact.op, word: fw.word, answer: fw.answer };
      if (c.fact && c.fact.allowExtended) out.allowExtended = true;
      if (addStories) {
        var st = builder.buildContextualWordProblem(c.fact, 'ws:' + idx);
        if (st) out.wordStory = st;
      }
      return out;
    });
  }
  function downloadBlobWithRevoke(blob, filename) {
    var url = '';
    try { url = URL.createObjectURL(blob); } catch (_) { url = ''; }
    if (!url) return problem('This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.');
    download(url, filename);
    setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);
  }
  var zipLoadPromise = null;
  var docxLoadPromise = null;
  function ensureZip() {
    if (window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function') {
      return Promise.resolve(window.AlloPacketZip);
    }
    if (zipLoadPromise) return zipLoadPromise;
    zipLoadPromise = new Promise(function (resolve, reject) {
      var settled = false;
      var sc = null;
      var timer = 0;
      var clearT = function () { if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; } };
      var fail = function (msg) {
        if (settled) return;
        settled = true;
        clearT();
        try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        zipLoadPromise = null;
        reject(new Error(msg));
      };
      var finish = function () {
        if (settled) return;
        settled = true;
        clearT();
        if (window.AlloPacketZip && typeof window.AlloPacketZip.create === 'function') {
          resolve(window.AlloPacketZip);
        } else {
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          zipLoadPromise = null;
          reject(new Error('zip helper did not load'));
        }
      };
      var existing = doc.querySelector('script[data-allo-zip="1"]');
      if (existing) {
        sc = existing;
        if (existing.getAttribute('data-loaded') === '1') { finish(); return; }
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', function () { fail('could not load packets_zip.js'); }, { once: true });
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets_zip.js'); }, 12000);
        return;
      }
      var s = doc.createElement('script');
      sc = s;
      s.src = 'packets_zip.js';
      s.async = true;
      s.setAttribute('data-allo-zip', '1');
      s.addEventListener('load', function () { s.setAttribute('data-loaded', '1'); finish(); }, { once: true });
      s.addEventListener('error', function () { fail('could not load packets_zip.js'); }, { once: true });
      (doc.head || doc.body || doc.documentElement).appendChild(s);
      if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets_zip.js'); }, 12000);
    });
    return zipLoadPromise;
  }
  function ensureDocx() {
    if (window.AlloPacketDocx && typeof window.AlloPacketDocx.buildMathWorksheetDocx === 'function' && typeof window.AlloPacketDocx.downloadDocx === 'function') {
      return Promise.resolve(window.AlloPacketDocx);
    }
    if (docxLoadPromise) return docxLoadPromise;
    docxLoadPromise = new Promise(function (resolve, reject) {
      var settled = false;
      var sc = null;
      var timer = 0;
      var clearT = function () { if (timer && typeof window.clearTimeout === 'function') { window.clearTimeout(timer); timer = 0; } };
      var fail = function (msg) {
        if (settled) return;
        settled = true;
        clearT();
        try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
        docxLoadPromise = null;
        reject(new Error(msg));
      };
      var finish = function () {
        if (settled) return;
        settled = true;
        clearT();
        if (window.AlloPacketDocx && typeof window.AlloPacketDocx.buildMathWorksheetDocx === 'function' && typeof window.AlloPacketDocx.downloadDocx === 'function') {
          resolve(window.AlloPacketDocx);
        } else {
          try { if (sc && sc.parentNode) sc.parentNode.removeChild(sc); } catch (_) {}
          docxLoadPromise = null;
          reject(new Error('Word export helper did not load'));
        }
      };
      var existing = doc.querySelector('script[data-allo-docx="1"]');
      if (existing) {
        sc = existing;
        if (existing.getAttribute('data-loaded') === '1') { finish(); return; }
        existing.addEventListener('load', finish, { once: true });
        existing.addEventListener('error', function () { fail('could not load packets_docx.js'); }, { once: true });
        if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets_docx.js'); }, 12000);
        return;
      }
      var s = doc.createElement('script');
      sc = s;
      s.src = 'packets_docx.js';
      s.async = true;
      s.setAttribute('data-allo-docx', '1');
      s.addEventListener('load', function () { s.setAttribute('data-loaded', '1'); finish(); }, { once: true });
      s.addEventListener('error', function () { fail('could not load packets_docx.js'); }, { once: true });
      (doc.head || doc.body || doc.documentElement).appendChild(s);
      if (typeof window.setTimeout === 'function') timer = window.setTimeout(function () { fail('timed out loading packets_docx.js'); }, 12000);
    });
    return docxLoadPromise;
  }
  function mathWorksheetOpts() {
    var sup = $('f-ws-support') ? $('f-ws-support').value : 'scaffolded';
    var lay = $('f-ws-layout') ? $('f-ws-layout').value : 'horizontal';
    var den = $('f-ws-density') ? $('f-ws-density').value : 'standard';
    var fnt = $('f-ws-font') ? $('f-ws-font').value : 'arial';
    var ps = $('f-ws-page-size') ? $('f-ws-page-size').value : 'letter';
    var frm = $('f-ws-form') ? $('f-ws-form').value : 'A';
    var keyBox = $('f-ws-key');
    var stepsBox = $('f-ws-worked-steps');
    var refBox = $('f-ws-reflection');
    return {
      scaffolded: sup !== 'independent',
      layout: lay === 'vertical' ? 'vertical' : 'horizontal',
      density: (den === 'primary' || den === 'compact' || den === 'large_print') ? den : 'standard',
      fontFamily: fnt || 'arial',
      pageSize: ps === 'a4' ? 'a4' : 'letter',
      form: resolveWsForm(frm),
      includeAnswerKey: keyBox ? !!keyBox.checked : true,
      includeWorkedSteps: stepsBox ? !!stepsBox.checked : true,
      selfReflection: refBox ? !!refBox.checked : !!(state && state.wsReflection),
    };
  }
  function renderMathAidPng(item, winRef, docRef) {
    var norm = item && item.expr ? item : normalizeWorksheetFact(item);
    var svgUri = norm ? strategyAidSvgDataUri(norm) : '';
    if (!svgUri) return Promise.resolve('');
    var w = winRef || window;
    var d = docRef || doc;
    var docxHelper = (w && w.AlloPacketDocx && typeof w.AlloPacketDocx.rasterizeSvgDataUri === 'function')
      ? w.AlloPacketDocx
      : ((w && w.AlloPacketsDocx && typeof w.AlloPacketsDocx.rasterizeSvgDataUri === 'function') ? w.AlloPacketsDocx : null);
    if (docxHelper) {
      return Promise.resolve().then(function () {
        return docxHelper.rasterizeSvgDataUri(svgUri, w, d, { maxW: 440, maxH: 220 });
      }).then(function (uri) {
        return typeof uri === 'string' && uri ? uri : svgUri;
      }, function () {
        return svgUri;
      });
    }
    if (!w || !d || typeof w.Image !== 'function' || typeof d.createElement !== 'function') {
      return Promise.resolve(svgUri);
    }
    var canvas = null, ctx = null;
    try {
      canvas = d.createElement('canvas');
      if (!canvas || typeof canvas.getContext !== 'function' || typeof canvas.toDataURL !== 'function') {
        return Promise.resolve(svgUri);
      }
      if (w.navigator && /jsdom/i.test(String(w.navigator.userAgent || ''))
        && w.HTMLCanvasElement && canvas instanceof w.HTMLCanvasElement
        && canvas.getContext === w.HTMLCanvasElement.prototype.getContext) {
        return Promise.resolve(svgUri);
      }
      ctx = canvas.getContext('2d');
      if (!ctx || typeof ctx.drawImage !== 'function') return Promise.resolve(svgUri);
    } catch (_) {
      return Promise.resolve(svgUri);
    }
    return new Promise(function (resolve) {
      var settled = false;
      var timer = null;
      function done(val) {
        if (settled) return;
        settled = true;
        if (timer != null && typeof w.clearTimeout === 'function') {
          try { w.clearTimeout(timer); } catch (_) {}
        }
        resolve(val);
      }
      if (typeof w.setTimeout === 'function') {
        timer = w.setTimeout(function () { done(svgUri); }, 1500);
      }
      try {
        var img = new w.Image();
        img.onload = function () {
          try {
            var nw = Number(img.naturalWidth) || Number(img.width) || 180;
            var nh = Number(img.naturalHeight) || Number(img.height) || 44;
            var scale = Math.min(2, 440 / Math.max(1, nw), 220 / Math.max(1, nh));
            var cw = Math.max(1, Math.round(nw * scale));
            var ch = Math.max(1, Math.round(nh * scale));
            canvas.width = cw;
            canvas.height = ch;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, cw, ch);
            ctx.drawImage(img, 0, 0, cw, ch);
            var png = canvas.toDataURL('image/png');
            if (typeof png === 'string' && png.indexOf('data:image/png;base64,') === 0) {
              done(png);
              return;
            }
          } catch (_) {}
          done(svgUri);
        };
        img.onerror = function () { done(svgUri); };
        img.src = svgUri;
      } catch (_) {
        done(svgUri);
      }
    });
  }
  window.AlloMathWorksheet.renderMathAidPng = renderMathAidPng;
  function worksheetFactsWithAids(rawFacts, withAids) {
    return (Array.isArray(rawFacts) ? rawFacts : []).map(function (f) {
      var clone = Object.assign({}, f);
      if (clone.wordStory && !clone.prompt) {
        var exprLabel = clone.word || (clone.a != null && clone.b != null && clone.op ? (clone.a + ' ' + opSymbol(clone.op) + ' ' + clone.b) : '');
        clone.prompt = clone.wordStory + (exprLabel ? ('  (' + exprLabel + ' = ____)') : '');
      }
      if (withAids) {
        var norm = normalizeWorksheetFact(clone);
        if (norm) {
          clone.aidUri = strategyAidSvgDataUri(norm);
          clone.aidLabel = 'Visual model for ' + norm.expr;
        }
      }
      return clone;
    });
  }
  function prepareMathAidsFallback(model) {
    if (!model || !Array.isArray(model.facts)) return Promise.resolve(model);
    return Promise.all(model.facts.map(function (fact) {
      if (!fact || !fact.aidUri || fact.aidUri.indexOf('data:image/svg+xml') !== 0) return Promise.resolve(fact);
      return renderMathAidPng(fact, window, doc).then(function (uri) {
        return Object.assign({}, fact, { aidUri: uri });
      });
    })).then(function (facts) {
      return Object.assign({}, model, { facts: facts });
    });
  }
  // ---------------------------------------------------------------------------
  // 2026-12-07: a one-page teacher routine for a missed fact, made from the facts of the file.
  // Each fact's counting line is the line the file's own card shows after 3 misses
  // (word_sounds_take_home/check_adapters/math_ccc.js, teachCard): keep the two the same.
  // ---------------------------------------------------------------------------
  var ROUTINE_LINES = {
    add: '{a} and {b} more make {answer}.',
    sub: 'Start with {a}. Take away {b}. That leaves {answer}.',
    mul: 'Rows: {a}. In each row: {b}. In all: {answer}.',
    div: 'Put {a} in rows of {b}. Count the rows: {answer}.'
  };
  // One row per fact of the file, in the order of its cards: { word, answer, line, strategy, goesWith, a, b, op }.
  function routineStrategyFor(f, answer) {
    if (!f) return '';
    var a = f.a, b = f.b, op = f.op, n = answer;
    if (op === 'add') {
      if (a === 0 || b === 0) return 'Adding 0 keeps the same number.';
      if (a === 1 || b === 1) return 'Count up 1.';
      if (a === b) return 'Double ' + a + ' (' + a + ' + ' + a + ' = ' + n + ').';
      if (a + b === 10) return 'Make 10 pair: fill a ten-frame.';
      if (Math.abs(a - b) === 1) { var sm = Math.min(a, b); return 'Near double: ' + sm + ' + ' + sm + ' = ' + (sm * 2) + ', plus 1 = ' + n + '.'; }
      if (a + b > 10 && a < 10 && b < 10) { var hi = Math.max(a, b), lo = Math.min(a, b), t10 = 10 - hi; return 'Bridge 10: ' + hi + ' + ' + t10 + ' = 10, then 10 + ' + (lo - t10) + ' = ' + n + '.'; }
      var ones = a % 10 + b % 10;
      if (ones >= 10) return 'Trade 10 of the ' + ones + ' ones for one ten. Add ' + (a - a % 10) + ' + ' + (b - b % 10) + ' + 10 + ' + (ones - 10) + ' = ' + n + '.';
      return 'Start at ' + Math.max(a, b) + ' and count up ' + Math.min(a, b) + '.';
    }
    if (op === 'sub') {
      if (b === 0) return 'Taking away 0 leaves the starting number.';
      if (b === 1) return 'Count back 1.';
      if (a === 10) return 'From 10: ' + b + ' + ' + n + ' = 10.';
      if (a === b * 2) return 'Half a double: ' + b + ' + ' + b + ' = ' + a + '.';
      if (a > 10 && n < 10 && b > 1) { var dn = a - 10; return 'Bridge to 10: ' + a + ' \u2212 ' + dn + ' = 10, then 10 \u2212 ' + (b - dn) + ' = ' + n + '.'; }
      if (a < 100 && a % 10 < b % 10) return 'Trade 1 ten for 10 ones. ' + (a % 10 + 10) + ' \u2212 ' + (b % 10) + ' = ' + (n % 10) + ' in the ones place. Now subtract the tens.';
      return 'Think addition: ' + b + ' + ' + n + ' = ' + a + '.';
    }
    if (op === 'mul') {
      if (a === 0 || b === 0) return 'Any groups of 0 equal 0.';
      if (a === 1 || b === 1) return 'One group keeps the number.';
      if (a === 2 || b === 2) { var d2 = a === 2 ? b : a; return 'Double ' + d2 + ': ' + d2 + ' + ' + d2 + ' = ' + n + '.'; }
      if (a === 5 || b === 5) { var d5 = a === 5 ? b : a; return 'Skip-count by 5s ' + d5 + ' times.'; }
      if (a === 10 || b === 10) return 'Place a 0 in the ones place.';
      if (a === 9 || b === 9) { var d9 = a === 9 ? b : a; return '10 groups minus 1: (10 \u00D7 ' + d9 + ') \u2212 ' + d9 + ' = ' + n + '.'; }
      if (a > 10 || b > 10) { var mHi = a >= b ? a : b, mLo = a >= b ? b : a, tM = Math.floor(mHi / 10) * 10, oM = mHi - tM; return oM > 0 ? 'Tens and ones: (' + tM + ' \u00D7 ' + mLo + ') + (' + oM + ' \u00D7 ' + mLo + ') = ' + n + '.' : 'Tens: ' + mHi + ' \u00D7 ' + mLo + ' = ' + n + '.'; }
      if (a >= 6 && b >= 6) return 'Split at 5 rows. 5 \u00D7 ' + b + ' = ' + (5 * b) + ' and ' + (a - 5) + ' \u00D7 ' + b + ' = ' + ((a - 5) * b) + '. Add ' + (5 * b) + ' + ' + ((a - 5) * b) + ' = ' + n + '.';
      if (a === b) return 'Square array: ' + a + ' equal rows of ' + a + '.';
      if (a === 4 || b === 4) { var d4 = a === 4 ? b : a; return 'Double twice: ' + d4 + ' -> ' + (d4 * 2) + ' -> ' + n + '.'; }
      if (a === 3 || b === 3) { var d3 = a === 3 ? b : a; return 'Double plus 1 group: ' + (d3 * 2) + ' + ' + d3 + ' = ' + n + '.'; }
      return 'Build ' + a + ' equal groups of ' + b + '.';
    }
    if (op === 'div') {
      if (a === 0) return 'Sharing 0 equally leaves 0 in each group.';
      if (b === 1) return 'Dividing by 1 keeps the starting number.';
      if (b === 2) return 'Split in half: ' + n + ' + ' + n + ' = ' + a + '.';
      return 'Think multiplication: ' + b + ' \u00D7 ' + n + ' = ' + a + '.';
    }
    return '';
  }
  function routineExtendedCopy(expr, ans, extKind) {
    if (extKind === 'equation') {
      return {
        line: 'Keep both sides of ' + expr + ' balanced. Use the inverse operation to find the unknown: ' + ans + '.',
        strategy: 'Undo the operation on the unknown on both sides, then substitute ' + ans + ' back in to check.'
      };
    }
    if (extKind === 'fraction') {
      return {
        line: 'Model ' + expr + ' with equal-size fraction parts to get ' + ans + '.',
        strategy: 'Match denominators before adding or subtracting, multiply across for \u00D7, or multiply by the reciprocal for \u00F7, then simplify.'
      };
    }
    if (extKind === 'decimal') {
      return {
        line: 'Align place values (ones, tenths, hundredths) for ' + expr + ' to get ' + ans + '.',
        strategy: 'Estimate the whole-number answer first, line up decimal points for + and \u2212, and check reasonableness.'
      };
    }
    if (extKind === 'signed') {
      return {
        line: 'Locate the starting value on a number line around 0 and move for ' + expr + ' to land on ' + ans + '.',
        strategy: 'Use 0 as a landmark: adding moves right, subtracting moves left, and opposite signs cancel in zero pairs.'
      };
    }
    return {
      line: 'Break ' + expr + ' by place value to find ' + ans + '.',
      strategy: 'Estimate first, compute by place value or partial products, and check each column.'
    };
  }
  function routineFacts(cards) {
    var seen = Object.create(null), out = [];
    (Array.isArray(cards) ? cards : []).forEach(function (card) {
      var f = card && card.fact, key = f ? builder.factKey(f) : '';
      if (!key || seen[key]) return;
      if (f.allowExtended) {
        var extWord = word(f);
        var extAns = String(f.answer != null ? f.answer : '');
        if (!extWord || !extAns) return;
        seen[key] = true;
        var extKind = classifyExtendedWorksheetFact(extWord, extAns, true);
        var copy = routineExtendedCopy(extWord, extAns, extKind);
        out.push({ word: extWord, answer: extAns, line: copy.line, strategy: copy.strategy, goesWith: '', a: null, b: null, op: '', allowExtended: true, extKind: extKind, role: card.role });
        return;
      }
      var answer = builder.answerOf(f);
      if (!Number.isSafeInteger(answer) || answer < 0) return;
      seen[key] = true;
      var other = f.op === 'add' || f.op === 'mul' ? (f.a !== f.b ? { a: f.b, b: f.a, op: f.op } : null)
        : f.op === 'sub' ? { a: f.b, b: answer, op: 'add' }
        : f.op === 'div' ? { a: f.b, b: answer, op: 'mul' } : null;
      var goesWith = '';
      if (other) { try { goesWith = word(other) + ' = ' + builder.answerOf(other); } catch (_) { goesWith = ''; } }
      var line = String(ROUTINE_LINES[f.op] || '').replace('{a}', String(f.a)).replace('{b}', String(f.b)).replace('{answer}', String(answer));
      out.push({ word: word(f), answer: String(answer), line: line, strategy: routineStrategyFor(f, answer), goesWith: goesWith, a: f.a, b: f.b, op: f.op, role: card.role });
    });
    return out;
  }
  // options: { title, facts: routineFacts(...), cardOn: the file shows its card after 3 misses, plan? }
  function buildMathRoutineHtml(options) {
    var o = options && typeof options === 'object' ? options : {};
    var title = String(o.title || 'Math Fact Practice').trim() || 'Math Fact Practice';
    var facts = (Array.isArray(o.facts) ? o.facts : []).filter(function (f) { return f && f.word; });
    var first = facts[0] || null;
    var firstHasEq = !!(first && String(first.word).indexOf('=') >= 0);
    var said = first ? (firstHasEq ? (formatMathExprHtml(first.word) + ' (Answer: ' + formatMathExprHtml(first.answer) + ')') : (formatMathExprHtml(first.word) + ' = ' + formatMathExprHtml(first.answer))) : '';
    var asked = first ? formatMathExprHtml(first.word) : '';
    var many = facts.length > 5;
    var hasExt = facts.some(function (f) { return !!(f && f.allowExtended); });
    var split = first && !first.allowExtended && first.op === 'mul' && first.a >= 6 && first.a <= 8 && first.b >= 6 && first.b <= 8;
    var picture = '';
    if (split) {
      picture = '<div class="model">' + svgArrayGrid(first.a, first.b, true) + '</div>';
    } else if (first && first.allowExtended) {
      var firstNorm = normalizeWorksheetFact(first);
      if (firstNorm && firstNorm.extKind && firstNorm.extKind !== 'multi') {
        picture = '<div class="model">' + strategyAidFor(firstNorm) + '</div>';
      }
    }
    var guide = first && (first.extKind === 'equation' ? 'Which inverse operation keeps both sides balanced and isolates the unknown?'
      : first.extKind === 'fraction' ? 'How do we make equal-size parts so we can combine or compare the numerators?'
      : first.extKind === 'decimal' ? 'Where does the decimal point line up, and does our estimate match?'
      : first.extKind === 'signed' ? 'Where do we start on the number line, and which direction do we move past 0?'
      : first.allowExtended ? 'How can we break this problem apart by place value and check our estimate?'
      : split ? 'How many dots are below the first five rows? How do we put the two parts together?'
      : first.op === 'mul' ? 'How many groups do we need? How many go in each group?'
      : first.op === 'div' ? 'How many rows of ' + first.b + ' can we make with ' + first.a + '?'
      : first.op === 'add' ? 'What happens to the ones when we combine both groups?'
      : 'How can we use addition to prove our difference?');
    var plan = o.plan && typeof o.plan === 'object' ? o.plan : null;
    var css = '@page{margin:11mm}*{box-sizing:border-box}' +
      'body{margin:0;padding:12px 16px;font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;font-size:' + (many ? '11.5px' : '13px') + ';line-height:1.38;color:#000000;background:#ffffff}' +
      'h1{font-size:1.4em;margin:0 0 2px}h2{font-size:1.06em;margin:10px 0 4px}p{margin:3px 0}' +
      '.sub{color:#333333}ol{margin:4px 0 0;padding-left:1.4em}ol li{margin:2.5px 0}' +
      '.tag{display:inline-block;border:1px solid #000000;border-radius:3px;padding:0 4px;font-size:.82em;font-weight:700;margin-right:4px}' +
      '.box{border:1px solid #808080;border-radius:5px;padding:6px 8px;margin-top:8px;break-inside:avoid}' +
      '.grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}' +
      '.fix-tbl{width:100%;border-collapse:collapse;margin-top:4px;font-size:.94em}' +
      '.fix-tbl th,.fix-tbl td{border:1px solid #808080;padding:3px 6px;text-align:left;vertical-align:top}' +
      '.fix-tbl th{font-weight:700;background:#ffffff}' +
      '.facts{list-style:none;margin:6px 0 0;padding:0;' + (many ? 'columns:2;column-gap:16px' : '') + '}' +
      '.facts li{break-inside:avoid;border-top:1px solid #808080;padding:4px 0;display:flex;justify-content:space-between;gap:8px;align-items:flex-start}' +
      '.fact-main{flex:1 1 auto;min-width:0}' +
      '.fact{font-weight:700;font-variant-numeric:tabular-nums}.how{display:block;font-size:.94em}' +
      '.ws-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 2px;font-size:.88em}' +
      '.ws-frac-num{display:block;padding:0 3px 1px;border-bottom:1.2px solid #000000}' +
      '.ws-frac-den{display:block;padding:1px 3px 0}' +
      'sup{font-size:.7em;line-height:0;vertical-align:super}' +
      '.tally{flex:0 0 auto;white-space:nowrap;font-family:ui-monospace,Consolas,monospace;font-size:.9em;padding-top:1px}' +
      '.note{border:1px solid #808080;border-radius:5px;padding:6px 8px;margin-top:8px;break-inside:avoid}' +
      '.model{float:right;margin:0 0 6px 10px}.model svg{display:block}.box{clear:both}' +
      ':focus-visible{outline:3px solid #000000;outline-offset:2px}' +
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}' +
      '@media (forced-colors: active){body,.box,.note,.tag,.fix-tbl th,.fix-tbl td{background:Canvas;color:CanvasText;border-color:CanvasText}}' +
      '@media screen and (max-width:620px){.facts{columns:1}.model{float:none;margin:0}}' +
      '@media print{.screen{display:none}body{padding:0}.box,.note,.tag{border-color:#000000!important;background:#ffffff!important;color:#000000!important}}';
    var routineCvd = isCvdActive(o);
    if (routineCvd) {
      css += ':root[data-cvd-palette="okabe-ito"]{--cvd-blue:#0072B2;--cvd-orange:#E69F00;--cvd-vermillion:#D55E00;--cvd-green:#009E73}' +
        ':root[data-cvd-palette="okabe-ito"] .tag{border-color:var(--cvd-blue);color:var(--cvd-blue)}' +
        ':root[data-cvd-palette="okabe-ito"] .box{border:1.5px solid var(--cvd-blue)}' +
        ':root[data-cvd-palette="okabe-ito"] .note{border:1.5px dashed var(--cvd-vermillion)}';
    }
    var steps = first ? [
      '<li><span class="tag">I Do</span><strong>Show why.</strong> Write ' + asked + '. Model each step with a drawing or counters. &ldquo;' + escHtml(first.strategy || first.line || '') + ' So ' + said + '.&rdquo;</li>',
      '<li><span class="tag">We Do</span>Rebuild the example together. &ldquo;' + escHtml(guide) + '&rdquo; Have the student point, say or write the steps.</li>',
      '<li><span class="tag">You Do</span>Cover the answer and model. &ldquo;What is ' + asked + '?&rdquo; Give the student time to respond independently.</li>',
      '<li><span class="tag">Correction</span>For a miss, model the tricky step, say the fact together, then cover it and ask again.</li>',
      '<li><span class="tag">Delayed return</span><strong>Go back 2 facts.</strong> After two other facts ask ' + asked + ' again without hints.</li>',
      '<li><span class="tag">Transfer</span>Give a fresh fact that uses the same strategy. Ask the student to show how it works.</li>'
    ] : [];
    var examples = workedExamplesForMathFacts(facts);
    var strategyBox = examples.length
      ? '<div class="box" data-routine-strategy><strong>Parallel strategy demos (model with these first so student items stay fresh)</strong>' +
        examples.map(function (ex) { return '<p><strong>' + escHtml(ex.label) + ':</strong> ' + escHtml(ex.text) + '</p>'; }).join('') +
        '</div>\n'
      : '';
    var extFixRows = hasExt ? (
      '<tr><td>Drops or flips a negative sign</td><td>Mark 0 on the number line, name the starting side, and ask whether the move heads left or right.</td></tr>' +
      '<tr><td>Adds or subtracts denominators straight across</td><td>Draw two fraction bars of the same whole and rename both fractions into equal-size pieces first.</td></tr>' +
      '<tr><td>Misaligns decimal place values</td><td>Write the numbers in a place-value grid with decimal points stacked before computing, and check against a whole-number estimate.</td></tr>' +
      '<tr><td>Applies the inverse step to only one side of an equation</td><td>Sketch a balance scale, record the same operation under both sides, and substitute the answer back to verify.</td></tr>'
    ) : '';
    var fixTable = '<div class="box" data-routine-fixes><strong>Quick fixes by error pattern</strong>' +
      '<table class="fix-tbl" aria-label="Quick fixes by math error pattern"><thead><tr><th scope="col">If the student...</th><th scope="col">What to say and do</th></tr></thead><tbody>' +
      '<tr><td>Mixes up the sign (adds instead of multiplies, or adds instead of subtracts)</td><td>Point to the sign, name it aloud (&ldquo;times means equal groups&rdquo;), and draw the first group together.</td></tr>' +
      '<tr><td>Is off by 1 while counting</td><td>Slow down; touch each dot or hop once and group dots by 5s before recounting.</td></tr>' +
      '<tr><td>Drifts while skip-counting</td><td>Anchor on a friendly landmark (5 groups or 10 groups) and adjust up or down from there.</td></tr>' +
      '<tr><td>Answers right, but slowly (over 3 seconds)</td><td>Name the strategy shortcut out loud once, then ask the fact again after 2 known facts.</td></tr>' +
      extFixRows +
      '</tbody></table></div>\n';
    var rehearsalBox = '';
    if (plan && plan.mode === 'rehearsal') {
      var newList = Array.isArray(plan.newFacts) ? plan.newFacts.map(word).join(', ') : '';
      var knownList = Array.isArray(plan.knownFacts) ? plan.knownFacts.map(word).join(', ') : '';
      var waitList = Array.isArray(plan.waiting) ? plan.waiting.map(word).join(', ') : '';
      rehearsalBox = '<div class="box" data-routine-rehearsal><strong>Rehearsal pacing &amp; grouping</strong>' +
        (newList ? '<p><strong>New facts (teach today):</strong> ' + escHtml(newList) + '</p>' : '') +
        (knownList ? '<p><strong>Known facts (quick warm-up):</strong> ' + escHtml(knownList) + '</p>' : '') +
        (waitList ? '<p><strong>Waiting facts (do not pre-teach today; save for the next file):</strong> ' + escHtml(waitList) + '</p>' : '') +
        '</div>\n';
    }
    var rows = facts.map(function (f) {
      var hasEqRow = String(f.word || '').indexOf('=') >= 0;
      var headHtml = hasEqRow
        ? (formatMathExprHtml(f.word) + ' (Answer: ' + formatMathExprHtml(f.answer) + ')')
        : (formatMathExprHtml(f.word) + ' = ' + formatMathExprHtml(f.answer));
      return '<li><div class="fact-main"><span class="fact">' + headHtml + '</span>' +
        (f.line ? '<span class="how">Say and show: ' + escHtml(f.line) + '</span>' : '') +
        (f.strategy ? '<span class="how">Strategy: ' + escHtml(f.strategy) + '</span>' : '') +
        (f.goesWith ? '<span class="how">Goes with it: ' + escHtml(f.goesWith) + '.</span>' : '') + '</div>' +
        '<span class="tally" aria-label="Tally boxes">[ + ] [ \u2212 ]</span></li>';
    });
    var familyCueHtml = (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBilingualFamilyDiCueBlock === 'function' && Array.isArray(o.homeLanguages) && o.homeLanguages.length)
      ? window.AlloPacketHandoff.buildBilingualFamilyDiCueBlock(o.homeLanguages, 'math')
      : '';
    return '<!doctype html>\n<html lang="en"' + (routineCvd ? ' data-cvd-palette="okabe-ito"' : '') + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; script-src \'none\'">\n' +
      '<title>' + escHtml('Teacher routine: ' + title) + '</title>\n<style>' + css + '</style>\n</head>\n<body>\n<main>\n' +
      '<h1>Teacher routine for a missed fact</h1>\n' +
      '<p class="sub">' + escHtml(title) + '. For the adult. Not for the student to read.</p>\n' +
      '<p class="screen">To print this page, use Print in your browser&rsquo;s menu.</p>\n' +
      rehearsalBox +
      (first ? '<h2>What to say and do</h2>\n<p>Use the missed fact in place of this example.</p>\n' + picture + '<ol>\n' + steps.join('\n') + '\n</ol>\n' : '') +
      strategyBox +
      fixTable +
      familyCueHtml +
      '<p class="note">In the file, students copy the correct answer after a miss and try again from memory, up to 3 tries.' +
      (o.cardOn ? ' Common mistakes get a short explanation. After 3 misses the file models the fact.' : '') + '</p>\n' +
      '<h2>The facts in this file</h2>\n' +
      '<p class="sub">Circle + for an independent answer or \u2212 for a miss. Write P for prompted, C for corrected, R for later recall or T for transfer.</p>\n' +
      '<ul class="facts" data-routine-facts>\n' + rows.join('\n') + '\n</ul>\n</main>\n</body>\n</html>\n';
  }
  window.AlloMathWorksheet.buildMathRoutineHtml = buildMathRoutineHtml;
  window.AlloMathWorksheet.routineFacts = routineFacts;
  function openMathRoutineModal() {
    if (!built || !built.plan) return;
    var rFacts = routineFacts(built.plan.cards);
    var demo = workedExamplesForMathFacts(rFacts)[0];
    var st = {
      title: built.title || 'Math Fact Practice',
      mode: built.plan.mode || 'ccc',
      facts: rFacts,
      parallelDemo: demo ? demo.text : '',
      homeLanguages: cleanHomeLanguages(state && state.homeLanguages),
    };
    if (window.AlloPacketMathDiScripts && typeof window.AlloPacketMathDiScripts.openMathRoutineDiScript === 'function') {
      window.AlloPacketMathDiScripts.openMathRoutineDiScript(st);
      return;
    }
    if (window.AlloPacketPrintCards && typeof window.AlloPacketPrintCards.openMathRoutineDiScript === 'function') {
      window.AlloPacketPrintCards.openMathRoutineDiScript(st);
      return;
    }
    if (doc && doc.head) {
      var existing = doc.querySelector('script[src="packets_print_di_scripts.js"]');
      if (!existing) {
        var sc = doc.createElement('script');
        sc.src = 'packets_print_di_scripts.js';
        sc.defer = true;
        sc.addEventListener('load', function () {
          if (window.AlloPacketMathDiScripts && typeof window.AlloPacketMathDiScripts.openMathRoutineDiScript === 'function') {
            window.AlloPacketMathDiScripts.openMathRoutineDiScript(st);
          } else {
            downloadRoutine();
          }
        }, { once: true });
        sc.addEventListener('error', function () { downloadRoutine(); }, { once: true });
        doc.head.appendChild(sc);
        return;
      }
    }
    downloadRoutine();
  }
  function downloadRoutine() {
    if (!built || !built.plan) return;
    var html = buildMathRoutineHtml({ title: built.title, facts: routineFacts(built.plan.cards), cardOn: !!(built.lesson && built.lesson.teachFacts), plan: built.plan, homeLanguages: cleanHomeLanguages(state && state.homeLanguages), cvdPalette: isCvdActive() });
    var slug = built.slug || built.plain.replace(/\.html$/i, '') || 'math-practice';
    downloadBlobWithRevoke(new Blob([html], { type: 'text/html' }), slug + '-teacher-routine.html');
    announce('Downloaded teacher routine ' + slug + '-teacher-routine.html.');
  }
  function downloadWorksheet() {
    if (!built) return;
    var opts = mathWorksheetOpts();
    var wsGloss = cleanGlossaryObj(state && state.bilingualGlossary);
    var html = buildMathWorksheetHtml({
      title: built.title,
      facts: worksheetFactsFromBuilt(),
      scaffolded: opts.scaffolded,
      layout: opts.layout,
      density: opts.density,
      fontFamily: opts.fontFamily,
      pageSize: opts.pageSize,
      form: opts.form,
      includeAnswerKey: opts.includeAnswerKey,
      selfReflection: opts.selfReflection,
      includeWordProblems: !!(state && state.includeWordProblems),
      homeLanguages: cleanHomeLanguages(state && state.homeLanguages),
      bilingualGlossary: Object.keys(wsGloss).length ? wsGloss : undefined,
      workedExamples: opts.scaffolded ? undefined : false,
      cvdPalette: isCvdActive(),
    });
    var slug = built.slug || built.plain.replace(/\.html$/i, '') || 'math-practice';
    downloadBlobWithRevoke(new Blob([html], { type: 'text/html' }), slug + '-math-worksheet.html');
    announce('Downloaded printable math worksheet ' + slug + '-math-worksheet.html.');
  }
  function downloadDocx() {
    if (!built) return;
    var snap = built;
    var btn = $('download-docx');
    var prevText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Building Word file...'; }
    var restore = function () {
      if (btn) { btn.disabled = false; btn.textContent = prevText || 'Download Word (.docx)'; }
    };
    var opts, orderedFacts, docxGloss;
    try {
      opts = mathWorksheetOpts();
      orderedFacts = shuffleFactsForForm(worksheetFactsFromBuilt(), opts.form, snap.title);
      docxGloss = cleanGlossaryObj(state && state.bilingualGlossary);
    } catch (error) {
      restore();
      problem('The Word file could not be made (' + said(error) + ').');
      return;
    }
    Promise.all([ensureZip(), ensureDocx()]).then(function (mods) {
      var zipMod = mods[0], docxMod = mods[1];
      var slug = snap.slug || snap.plain.replace(/\.html$/i, '') || 'math-practice';
      var hasStoriesDocx = orderedFacts.some(function (f) { return !!(f && f.wordStory); });
      var model = {
        title: snap.title,
        subtitle: opts.form !== 'A' ? ('Form ' + opts.form) : '',
        directions: opts.scaffolded
          ? 'Use the visual model and workspace to solve each math fact.'
          : 'Write the answer to each math fact.',
        layout: hasStoriesDocx ? 'horizontal' : opts.layout,
        density: opts.density,
        pageSize: opts.pageSize,
        fontFamily: resolveWsFont(opts.fontFamily).docxName,
        scaffolded: opts.scaffolded,
        facts: worksheetFactsWithAids(orderedFacts, opts.scaffolded),
        answerKeyOn: opts.includeAnswerKey,
        includeWorkedSteps: opts.includeWorkedSteps,
        selfReflection: opts.selfReflection,
        homeLanguages: cleanHomeLanguages(state && state.homeLanguages),
        bilingualGlossary: Object.keys(docxGloss).length ? docxGloss : undefined,
        workedExamples: opts.scaffolded ? workedExamplesForMathFacts(orderedFacts) : undefined,
      };
      var buildDocx = function () {
        var docxOpts = { zip: zipMod, filename: slug + '-math-worksheet.docx', selfReflection: opts.selfReflection, includeWorkedSteps: opts.includeWorkedSteps, workedSolutions: opts.includeWorkedSteps, mathTypography: true, win: window, doc: doc };
        if (typeof docxMod.buildMathWorksheetDocxAsync === 'function') {
          return Promise.resolve().then(function () { return docxMod.buildMathWorksheetDocxAsync(model, docxOpts); });
        }
        var prep = opts.scaffolded
          ? (typeof docxMod.prepareImagesAsync === 'function'
            ? Promise.resolve().then(function () { return docxMod.prepareImagesAsync(model, window, doc); }).then(function (p) { return p || model; }, function () { return prepareMathAidsFallback(model); })
            : prepareMathAidsFallback(model))
          : Promise.resolve(model);
        return prep.then(function (prepared) {
          return docxMod.buildMathWorksheetDocx(prepared, docxOpts);
        });
      };
      return buildDocx().then(function (result) {
        var ok = docxMod.downloadDocx(result, window, doc);
        restore();
        if (!ok) {
          problem('This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.');
          return;
        }
        setText('making-said', 'Downloaded ' + result.filename + '.');
      });
    }).catch(function (error) {
      restore();
      problem('The Word file could not be made (' + said(error) + ').');
    });
  }
  function mathStudentFactsFromBuilt(orderedFacts) {
    return (Array.isArray(orderedFacts) ? orderedFacts : []).map(function (raw) {
      var norm = normalizeWorksheetFact(raw);
      if (!norm) return null;
      return {
        a: norm.a,
        b: norm.b,
        op: norm.op,
        expr: norm.expr,
        hasEquals: norm.hasEquals
      };
    }).filter(Boolean);
  }
  function saveMathTviCopy(format) {
    var status = $('math-tvi-status');
    if (status && status.getAttribute('aria-busy') === 'true') return;
    if (!built) {
      if (status) status.textContent = 'Build the practice file first.';
      return;
    }
    var snap = built;
    var large = format === 'large';
    if (status) {
      status.setAttribute('aria-busy', 'true');
      status.textContent = 'Preparing the worksheet\u2026';
    }
    var opts, orderedFacts, studentFacts;
    try {
      opts = mathWorksheetOpts();
      orderedFacts = shuffleFactsForForm(worksheetFactsFromBuilt(), opts.form, snap.title);
      studentFacts = mathStudentFactsFromBuilt(orderedFacts);
    } catch (error) {
      if (status) {
        status.textContent = 'Could not make the worksheet. ' + said(error);
        status.removeAttribute('aria-busy');
      }
      return;
    }
    Promise.all([ensureZip(), ensureDocx()]).then(function (mods) {
      var zipMod = mods[0], docxMod = mods[1];
      var slug = snap.slug || snap.plain.replace(/\.html$/i, '') || 'math-practice';
      var subtitle = opts.form !== 'A' ? ('Form ' + opts.form) : '';
      var directions = 'Write the answer to each math fact.';
      var filename, started;
      if (format === 'text') {
        filename = slug + '-braille-prep.txt';
        var txt = docxMod.exportBraillePrepText({
          title: snap.title,
          subtitle: subtitle,
          directions: directions,
          facts: studentFacts
        });
        started = docxMod.downloadText(txt, filename, window, doc);
      } else {
        var density = large ? 'largePrintAPH' : 'braillePrep';
        filename = slug + (large ? '-large-print.docx' : '-braille-prep.docx');
        var model = {
          title: snap.title,
          subtitle: subtitle,
          directions: directions,
          layout: 'horizontal',
          density: density,
          pageSize: opts.pageSize,
          scaffolded: false,
          facts: studentFacts,
          answerKeyOn: false,
          answerKey: false,
          selfReflection: false
        };
        var result = docxMod.buildMathWorksheetDocx(model, {
          zip: zipMod,
          density: density,
          answerKeyOn: false,
          answerKey: false,
          selfReflection: false,
          filename: filename
        });
        filename = result.filename;
        started = docxMod.downloadDocx(result, window, doc);
      }
      if (!started) throw new Error('This browser could not start the download. Try another browser.');
      if (status) status.textContent = 'Download started for ' + filename + '.';
      announce('Download started for ' + filename + '.');
    }).catch(function (error) {
      if (status) status.textContent = 'Could not make the worksheet. ' + said(error);
    }).then(function () {
      if (status) status.removeAttribute('aria-busy');
    });
  }
  function mountMathTviExports() {
    if ($('math-tvi-exports')) return;
    var fold = $('paper-choices');
    var host = fold && fold.querySelector('.more-body');
    if (!host) return;
    var sec = el('section', 'field');
    sec.id = 'math-tvi-exports';
    sec.setAttribute('aria-labelledby', 'math-accessible-copies');
    var h = el('h3', '', 'Student copies for large print or braille preparation');
    h.id = 'math-accessible-copies';
    var hint = el('p', 'hint', 'These files contain the selected math facts only. The answer key and teacher notes stay in the teacher worksheet. Ask a teacher of students with visual impairments to review the linear files before braille transcription.');
    var row = el('div', 'actions');
    [
      ['large', 'APH Large Print \u00b7 20 pt (.docx)'],
      ['braille', 'Braille-Prep Linear (.docx)'],
      ['text', 'Braille-Prep Linear (.txt)']
    ].forEach(function (pair) {
      var b = el('button', 'btn btn-small', pair[1]);
      b.type = 'button';
      b.setAttribute('data-tvi-copy', pair[0]);
      b.addEventListener('click', function () { saveMathTviCopy(pair[0]); });
      row.appendChild(b);
    });
    var st = el('p', 'actions-note');
    st.id = 'math-tvi-status';
    st.setAttribute('role', 'status');
    st.setAttribute('aria-atomic', 'true');
    sec.appendChild(h);
    sec.appendChild(hint);
    sec.appendChild(row);
    sec.appendChild(st);
    var anchor = $('print-note');
    if (anchor && anchor.parentNode === host) host.insertBefore(sec, anchor);
    else host.appendChild(sec);
  }
  function downloadBundle() {
    if (!built || !built.html) return;
    var snap = built;
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') {
      return problem('This page could not load the part that makes .zip files. Load the page again.');
    }
    var btn = $('download-bundle');
    var prevText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Building bundle...'; }
    var restore = function () {
      if (btn) { btn.disabled = false; btn.textContent = prevText || 'Download classroom bundle (.zip)'; }
    };
    var opts, rawFacts, orderedFacts, bundleGloss, bundleLangs, bundleExamples;
    try {
      opts = mathWorksheetOpts();
      rawFacts = worksheetFactsFromBuilt();
      orderedFacts = shuffleFactsForForm(rawFacts, opts.form, snap.title);
      bundleGloss = cleanGlossaryObj(state && state.bilingualGlossary);
      bundleLangs = cleanHomeLanguages(state && state.homeLanguages);
      bundleExamples = workedExamplesForMathFacts(orderedFacts);
    } catch (error) {
      restore();
      problem('The classroom bundle could not be made (' + said(error) + ').');
      return;
    }
    var finishZip = function (docxEntries) {
      try {
        var zip = window.AlloPacketZip.create();
        var encoder = new TextEncoder();
        var sharedHtmlOpts = {
          title: snap.title,
          facts: rawFacts,
          layout: opts.layout,
          density: opts.density,
          fontFamily: opts.fontFamily,
          pageSize: opts.pageSize,
          form: opts.form,
          selfReflection: opts.selfReflection,
          includeWordProblems: !!(state && state.includeWordProblems),
          homeLanguages: bundleLangs,
          bilingualGlossary: Object.keys(bundleGloss).length ? bundleGloss : undefined,
          workedExamples: bundleExamples,
        };
        var wsScaffolded = buildMathWorksheetHtml(Object.assign({}, sharedHtmlOpts, { scaffolded: true, includeAnswerKey: false }));
        var wsIndependent = buildMathWorksheetHtml(Object.assign({}, sharedHtmlOpts, { scaffolded: false, includeAnswerKey: false, workedExamples: false }));
        var wsAnswerKey = buildMathWorksheetHtml(Object.assign({}, sharedHtmlOpts, { scaffolded: false, includeAnswerKey: true, answerKeyOnly: true, workedExamples: false }));
        var bundleFiles = [
          { name: '01-Interactive-Math-Practice.html', role: 'Student digital', note: 'Offline interactive Math Fact Practice (open in any browser)' },
          { name: '02-Worksheet-Scaffolded.html', role: 'Student paper', note: 'Printable scaffolded worksheet with visual models (no answer key)' },
          { name: '03-Worksheet-Independent.html', role: 'Student paper', note: 'Printable independent worksheet (no models or answer key)' },
          { name: '04-Teacher-Answer-Key.html', role: 'Teacher only', note: 'Printable Teacher Answer Key' },
        ];
        zip.add('01-Interactive-Math-Practice.html', encoder.encode(snap.html));
        zip.add('02-Worksheet-Scaffolded.html', encoder.encode(wsScaffolded));
        zip.add('03-Worksheet-Independent.html', encoder.encode(wsIndependent));
        zip.add('04-Teacher-Answer-Key.html', encoder.encode(wsAnswerKey));
        (docxEntries || []).forEach(function (entry) {
          if (entry && entry.name && entry.bytes) {
            zip.add(entry.name, entry.bytes);
            bundleFiles.push({ name: entry.name, role: 'Editable Word', note: 'Editable Word student worksheet (no answer key)' });
          }
        });
        if (snap.plan && Array.isArray(snap.plan.cards) && snap.plan.cards.length) {
          var routineHtml = buildMathRoutineHtml({ title: snap.title, facts: routineFacts(snap.plan.cards), cardOn: !!(snap.lesson && snap.lesson.teachFacts), plan: snap.plan, homeLanguages: bundleLangs });
          zip.add('07-Teacher-Routine.html', encoder.encode(routineHtml));
          bundleFiles.push({ name: '07-Teacher-Routine.html', role: 'Teacher only', note: 'Printable 1-page Teacher Routine & Strategy Script for missed facts' });
        }
        if (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.buildBundleReadme === 'function') {
          zip.add('00-README.txt', encoder.encode(window.AlloPacketHandoff.buildBundleReadme({
            title: snap.title || 'Math Fact Practice',
            maker: 'Math Fact Practice Maker',
            mode: 'practice',
            fontFamily: resolveWsFont(opts.fontFamily).docxName,
            pageSize: opts.pageSize,
            homeLanguages: bundleLangs,
            selfReflection: !!opts.selfReflection,
            stationMode: !!(state && state.stationMode),
            files: bundleFiles,
          })));
        }
        var parts = zip.finish();
        var slug = snap.slug || snap.plain.replace(/\.html$/i, '') || 'math-practice';
        downloadBlobWithRevoke(new Blob(parts, { type: 'application/zip' }), slug + '-math-classroom-bundle.zip');
        restore();
      } catch (error) {
        restore();
        problem('The classroom bundle could not be made (' + said(error) + ').');
      }
    };
    ensureDocx().then(function (docxMod) {
      var scaffModel = {
        title: snap.title,
        subtitle: opts.form !== 'A' ? ('Form ' + opts.form) : '',
        directions: 'Use the visual model and workspace to solve each math fact.',
        layout: opts.layout,
        density: opts.density,
        pageSize: opts.pageSize,
        fontFamily: resolveWsFont(opts.fontFamily).docxName,
        scaffolded: true,
        facts: worksheetFactsWithAids(orderedFacts, true),
        answerKeyOn: false,
        selfReflection: opts.selfReflection,
        homeLanguages: bundleLangs,
        bilingualGlossary: Object.keys(bundleGloss).length ? bundleGloss : undefined,
        workedExamples: bundleExamples,
      };
      var indepModel = {
        title: snap.title,
        subtitle: opts.form !== 'A' ? ('Form ' + opts.form) : '',
        directions: 'Write the answer to each math fact.',
        layout: opts.layout,
        density: opts.density,
        pageSize: opts.pageSize,
        fontFamily: resolveWsFont(opts.fontFamily).docxName,
        scaffolded: false,
        facts: orderedFacts,
        answerKeyOn: false,
        selfReflection: opts.selfReflection,
        homeLanguages: bundleLangs,
        bilingualGlossary: Object.keys(bundleGloss).length ? bundleGloss : undefined,
        workedExamples: undefined,
      };
      var buildPair = function () {
        var scaffOpts = { zip: window.AlloPacketZip, filename: '05-Worksheet-Scaffolded.docx', selfReflection: opts.selfReflection, mathTypography: true, win: window, doc: doc };
        var indepOpts = { zip: window.AlloPacketZip, filename: '06-Worksheet-Independent.docx', selfReflection: opts.selfReflection, mathTypography: true, win: window, doc: doc };
        if (typeof docxMod.buildMathWorksheetDocxAsync === 'function') {
          return Promise.all([
            Promise.resolve().then(function () { return docxMod.buildMathWorksheetDocxAsync(scaffModel, scaffOpts); }),
            Promise.resolve().then(function () { return docxMod.buildMathWorksheetDocxAsync(indepModel, indepOpts); })
          ]);
        }
        var prep = typeof docxMod.prepareImagesAsync === 'function'
          ? Promise.resolve().then(function () { return docxMod.prepareImagesAsync(scaffModel, window, doc); }).then(function (p) { return p || scaffModel; }, function () { return prepareMathAidsFallback(scaffModel); })
          : prepareMathAidsFallback(scaffModel);
        return prep.then(function (preparedScaff) {
          return [
            docxMod.buildMathWorksheetDocx(preparedScaff, scaffOpts),
            docxMod.buildMathWorksheetDocx(indepModel, indepOpts)
          ];
        });
      };
      return buildPair().then(function (pair) {
        var d1 = pair[0], d2 = pair[1];
        finishZip([
          { name: '05-Worksheet-Scaffolded.docx', bytes: d1.bytes },
          { name: '06-Worksheet-Independent.docx', bytes: d2.bytes },
        ]);
      });
    }).catch(function () {
      finishZip([]);
    });
  }
  function saveFile() {
    if (!built) return;
    var url = fileUrl;
    var tempUrl = false;
    if (!url) { try { url = URL.createObjectURL(new Blob([built.html], { type: 'text/html' })); tempUrl = !!url; } catch (_) { url = ''; } }
    if (!url) return problem('This browser cannot save files from a page. Open this page in Chrome, Edge, Firefox or Safari.');
    download(url, built.name);
    if (tempUrl) setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);
    show('after-save', true);
    $('after-save').focus();
    announce('Saved offline math practice file ' + built.name + '.');
  }

  // ---------------------------------------------------------------------------
  // Saved Local Teacher Presets (localStorage key 'alloflow-math-presets/1', zero account)
  // ---------------------------------------------------------------------------
  function presetSlug(name) {
    return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'preset';
  }
  function sanitizePresetItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var name = String(raw.name || '').trim().slice(0, 60);
    if (!name) return null;
    var out = {
      id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 60) : presetSlug(name),
      name: name,
      kind: KINDS.indexOf(raw.kind) >= 0 ? raw.kind : '',
      sets: { add: '', sub: '', mul: '', div: '' },
      facts: typeof raw.facts === 'string' ? raw.facts.slice(0, MAX_TYPED) : '',
      method: METHOD_IDS.indexOf(raw.method) >= 0 ? raw.method : '',
      recallFirst: !!raw.recallFirst,
      factFamily: !!raw.factFamily,
      allowExtended: !!raw.allowExtended,
      readAloud: raw.readAloud === true || raw.deviceVoice === true,
      teachMissed: raw.teachMissed === false ? false : true,
      repeatMissed: !!raw.repeatMissed,
      stationMode: !!raw.stationMode,
      homeLanguages: cleanHomeLanguages(raw.homeLanguages),
      bilingualGlossary: cleanGlossaryObj(raw.bilingualGlossary),
      wsReflection: !!raw.wsReflection,
      known: Object.create(null),
      title: typeof raw.title === 'string' ? raw.title.slice(0, 80) : '',
    };
    OPS.forEach(function (kind) {
      var id = raw.sets && typeof raw.sets === 'object' && has(raw.sets, kind) ? raw.sets[kind] : '';
      var row = typeof id === 'string' ? setRow(id) : null;
      if (row && row.op === kind) out.sets[kind] = id;
    });
    if (raw.known && typeof raw.known === 'object' && !Array.isArray(raw.known)) {
      Object.keys(raw.known).forEach(function (source) {
        var keys = raw.known[source];
        if ((source === OWN || setRow(source)) && Array.isArray(keys)) {
          out.known[source] = keys.filter(isValidKnownKey).slice(0, 60);
        }
      });
    }
    return out;
  }
  function readPresets() {
    var parsed = null;
    try {
      var _h = window.AlloPacketStudioHelpers;
      var rawPresets = _h && typeof _h.readStorageItem === 'function' ? _h.readStorageItem(window, PRESET_KEY, null) : window.localStorage.getItem(PRESET_KEY);
      parsed = _h && typeof _h.safeJsonParse === 'function'
        ? _h.safeJsonParse(rawPresets || 'null', { fallback: null })
        : JSON.parse(rawPresets || 'null', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    } catch (_) { parsed = null; }
    var rawList = Array.isArray(parsed) ? parsed : (parsed && parsed.v === 1 && Array.isArray(parsed.items) ? parsed.items : []);
    var list = [], seen = Object.create(null);
    rawList.forEach(function (entry) {
      var item = sanitizePresetItem(entry);
      if (!item || seen[item.id]) return;
      seen[item.id] = true;
      if (list.length < MAX_PRESETS) list.push(item);
    });
    return list;
  }
  function writePresets(list) {
    try {
      window.localStorage.setItem(PRESET_KEY, JSON.stringify({ v: 1, items: list }));
      return true;
    } catch (_) { return false; }
  }
  function renderPresets(selectedId) {
    var select = $('math-preset-select');
    var delBtn = $('math-preset-delete');
    if (!select) return;
    var list = readPresets();
    select.textContent = '';
    var blank = el('option', '', 'Choose a saved preset');
    blank.value = '';
    select.appendChild(blank);
    var found = false;
    list.forEach(function (item) {
      var opt = el('option', '', item.name);
      opt.value = item.id;
      if (selectedId && item.id === selectedId) { opt.selected = true; found = true; }
      select.appendChild(opt);
    });
    select.value = found ? selectedId : '';
    if (delBtn) delBtn.disabled = !select.value;
  }
  function savePreset() {
    var nameInput = $('math-preset-name');
    var name = String((nameInput && nameInput.value) || '').trim().slice(0, 60);
    if (!name) {
      setText('math-preset-status', 'Type a preset name first.');
      if (nameInput) nameInput.focus();
      return;
    }
    var list = readPresets();
    var id = presetSlug(name);
    var knownCopy = Object.create(null);
    Object.keys(state.known || {}).forEach(function (source) {
      if (Array.isArray(state.known[source])) knownCopy[source] = state.known[source].slice();
    });
    var entry = {
      id: id,
      name: name,
      kind: state.kind,
      sets: { add: state.sets.add, sub: state.sets.sub, mul: state.sets.mul, div: state.sets.div },
      facts: state.facts,
      method: state.method,
      recallFirst: !!state.recallFirst,
      factFamily: !!state.factFamily,
      allowExtended: !!state.allowExtended,
      readAloud: !!state.readAloud,
      teachMissed: state.teachMissed !== false,
      repeatMissed: !!state.repeatMissed,
      stationMode: !!state.stationMode,
      homeLanguages: cleanHomeLanguages(state.homeLanguages),
      bilingualGlossary: cleanGlossaryObj(state.bilingualGlossary),
      wsReflection: !!state.wsReflection,
      known: knownCopy,
      title: state.title,
    };
    var replaced = false;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id || list[i].name.toLowerCase() === name.toLowerCase()) {
        list[i] = entry;
        replaced = true;
        break;
      }
    }
    if (!replaced) {
      if (list.length >= MAX_PRESETS) list.pop();
      list.unshift(entry);
    }
    if (!writePresets(list)) {
      setText('math-preset-status', 'This browser could not save the preset.');
      return;
    }
    if (nameInput) nameInput.value = '';
    renderPresets(entry.id);
    setText('math-preset-status', 'Saved preset "' + entry.name + '".');
  }
  function applyPreset(id) {
    var delBtn = $('math-preset-delete');
    if (!id) {
      if (delBtn) delBtn.disabled = true;
      setText('math-preset-status', '');
      return;
    }
    var list = readPresets(), match = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) { match = list[i]; break; }
    }
    if (!match) {
      renderPresets('');
      setText('math-preset-status', 'That preset is no longer saved.');
      return;
    }
    resetPreview(true);
    var fresh = defaults();
    fresh.kind = match.kind;
    fresh.sets = { add: match.sets.add, sub: match.sets.sub, mul: match.sets.mul, div: match.sets.div };
    fresh.facts = match.facts;
    fresh.method = match.method;
    fresh.recallFirst = !!match.recallFirst;
    fresh.factFamily = !!match.factFamily;
    fresh.allowExtended = !!match.allowExtended;
    fresh.readAloud = !!match.readAloud;
    fresh.teachMissed = match.teachMissed === false ? false : true;
    fresh.repeatMissed = !!match.repeatMissed;
    fresh.stationMode = !!match.stationMode;
    fresh.homeLanguages = cleanHomeLanguages(match.homeLanguages);
    fresh.bilingualGlossary = cleanGlossaryObj(match.bilingualGlossary);
    fresh.wsReflection = !!match.wsReflection;
    fresh.title = match.title;
    Object.keys(match.known || {}).forEach(function (source) {
      if (Array.isArray(match.known[source])) fresh.known[source] = match.known[source].slice();
    });
    state = fresh;
    remember();
    if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!state.wsReflection;
    if (typeof syncStationBilingualUi === 'function') syncStationBilingualUi();
    drawStep1();
    if (step === 2) drawStep2();
    if (step === 3) { drawTitle(); makeSoon(30); }
    if (delBtn) delBtn.disabled = false;
    setText('math-preset-status', 'Loaded preset "' + match.name + '".');
  }
  function deletePreset() {
    var select = $('math-preset-select');
    var id = select ? select.value : '';
    if (!id) return;
    var list = readPresets(), removedName = '';
    var next = list.filter(function (item) {
      if (item.id === id) { removedName = item.name; return false; }
      return true;
    });
    writePresets(next);
    renderPresets('');
    setText('math-preset-status', removedName ? 'Deleted preset "' + removedName + '".' : 'Preset deleted.');
  }

  // ---------------------------------------------------------------------------
  // Step 3: unified code-name / batch .zip fold: 1 line puts that code name into the single file above;
  // 2-40 lines saves one file per student in one .zip file in 1 click (packets_zip.js).
  // ---------------------------------------------------------------------------
  var MAX_REOPEN_BYTES = 60 * 1024 * 1024;
  var MAX_ROSTER_BYTES = 256 * 1024;
  function cleanRosterLine(raw) {
    var s = String(raw || '').replace(/^\uFEFF/, '').trim();
    if (!s) return '';
    s = s.replace(/^(?:\(\d{1,3}\)|\d{1,3}[.)]|[\u2022\u25CF\u25CB\u25AA\u2023\u2043*\u2013\u2014-])\s+/, '').trim();
    var col = s.indexOf('\t') >= 0 ? s.split('\t')[0] : (s.indexOf(',') >= 0 ? s.split(',')[0] : s);
    return col.trim().replace(/^["']+|["']+$/g, '').trim();
  }
  function batchList() {
    var seen = Object.create(null), out = { names: [], twice: [], unusable: [], over: 0 };
    String(($('f-batch-names') && $('f-batch-names').value) || '').replace(/^\uFEFF/, '').split(/\r?\n/).forEach(function (line) {
      if (!line.trim()) return;
      var cleaned = cleanRosterLine(line);
      var name = builder.codeName(cleaned);
      if (!name) { out.unusable.push((cleaned || line.trim()).slice(0, 40)); return; }
      var key = name.toLowerCase();
      if (seen[key]) { if (out.twice.indexOf(name) < 0) out.twice.push(name); return; }
      seen[key] = true;
      if (out.names.length >= MAX_STUDENTS) { out.over++; return; }
      out.names.push(name);
    });
    return out;
  }
  function activeSingleCode() {
    var list = batchList();
    return list.names.length === 1 ? list.names[0] : '';
  }
  function drawBatch() {
    var classInput = $('f-batch-names');
    if (classInput && classInput._packetClassList) classInput._packetClassList.sync();
    var list = batchList(), n = list.names.length, parts = [];
    var btn = $('batch-make');
    if (n === 0) {
      parts.push('Leave empty so each student types a code name at the start.');
      if (btn) btn.hidden = true;
    } else if (n === 1) {
      parts.push('Using ' + list.names[0] + ' in the file above' + (built ? ' (' + built.name + ')' : '') + '. Add another line to save a .zip.');
      if (btn) btn.hidden = true;
    } else {
      parts.push(count(n, 'file') + (built ? ', about ' + fileSize(n * built.bytes) + ' in all.' : '. The size shows here once the file above is ready.'));
      if (btn) {
        btn.hidden = false;
        btn.textContent = 'Save .zip for ' + n + ' students';
      }
    }
    if (list.over) parts.push('Not used: ' + count(list.over, 'more code name') + '. At most ' + MAX_STUDENTS + ' go in one .zip file.');
    if (list.twice.length) parts.push('Listed more than once, used once: ' + list.twice.join(', ') + '.');
    if (list.unusable.length) parts.push('Not used, because a code name needs a letter or a number: ' + list.unusable.join(', ') + '.');
    setText('batch-said', parts.join(' '));
  }
  function saveBatchZip() {
    setText('batch-problem', '');
    var list = batchList();
    if (list.names.length < 2) { setText('batch-problem', 'Type at least 2 code names to save a .zip file.'); return; }
    if (!built || !built.baseHtml) { setText('batch-problem', 'The file above is not ready yet.'); return; }
    if (!window.AlloPacketZip || typeof window.AlloPacketZip.create !== 'function') { setText('batch-problem', 'This page could not load the part that makes .zip files. Load the page again.'); return; }
    try {
      var zip = window.AlloPacketZip.create(), encoder = new TextEncoder();
      list.names.forEach(function (name) { zip.add(withName(built.plain, name), encoder.encode(builder.withCodeName(built.baseHtml, name))); });
      var parts = zip.finish();
      var zipName = built.plain.replace(/\.html$/, '') + '__' + list.names.length + '-students.zip';
      var url = URL.createObjectURL(new Blob(parts, { type: 'application/zip' }));
      download(url, zipName);
      setTimeout(function () { try { URL.revokeObjectURL(url); } catch (_) {} }, 60000);
      setText('batch-said', 'Saved ' + zipName + ' (' + fileSize(zip.bytes) + '). Each file\'s name ends with the student\'s code name. Send each student their own file.');
    } catch (error) { setText('batch-problem', 'The .zip file could not be made (' + said(error) + ').'); }
  }
  function loadRosterFile(file) {
    setText('batch-problem', '');
    if (!file) return;
    var _h = window.AlloPacketStudioHelpers;
    if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, MAX_ROSTER_BYTES) : file.size > MAX_ROSTER_BYTES) { setText('batch-problem', 'That text file is too large. Choose a plain .txt list of code names.'); return; }
    if (typeof FileReader !== 'function') { setText('batch-problem', 'This browser cannot read local files here.'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var input = $('f-batch-names');
      if (input) input.value = String(reader.result || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
      applySingleCodeName();
      drawBatch();
    };
    reader.onerror = function () { setText('batch-problem', 'This browser could not read that file.'); };
    reader.readAsText(file);
  }

  // ---------------------------------------------------------------------------
  // "Open a file I made" (2026-11-13): the page fills itself in from a practice file made earlier. packets_reopen.js
  // reads it (readMath, with packets_verify_core.js). The file is read in this tab only. Nothing in it is run.
  // ---------------------------------------------------------------------------
  var reopenKit = null;
  var reopenPending = null;
  var pendingRoutineFocus = false;
  function showReopen(line, items, page) {
    setText('reopen-line', line);
    var host = $('reopen-list');
    host.textContent = '';
    (items || []).forEach(function (text) { host.appendChild(el('li', '', text)); });
    host.hidden = !(items && items.length);
    var link = $('reopen-page');
    if (page) { link.setAttribute('href', page.href); link.textContent = 'Open ' + page.name; }
    link.hidden = !page;
    show('reopen-note', true);
    $('reopen-note').focus();
  }
  function applyReopen(result, name, bytes, recallFirst, extraReopen) {
    if (!result.ok) {
      var handoff = window.AlloPacketHandoff;
      var pageHref = result.page ? result.page.href : '';
      if (pageHref && bytes) {
        reopenPending = {
          file: { name: name, bytes: bytes },
          href: pageHref,
          hash: pageHref === 'packets-results.html' ? ((handoff && handoff.RESULTS_HASH) || '#import-results') : ((handoff && handoff.HASH) || '#open-file'),
        };
      } else {
        reopenPending = null;
      }
      showReopen(result.why, [], result.page);
      return;
    }
    reopenPending = null;
    var got = result.math, items = [];
    clearTimeout(buildTimer);
    resetPreview(true);
    clearBuilt();
    var fresh = defaults();
    fresh.sets = state.sets;
    fresh.known = state.known;
    fresh.kind = got.kind;
    fresh.method = got.method;
    fresh.recallFirst = !!recallFirst;
    fresh.teachMissed = typeof got.teachMissed === 'boolean' ? got.teachMissed : state.teachMissed !== false;
    fresh.repeatMissed = !!got.repeatMissed;
    fresh.readAloud = !!(extraReopen && extraReopen.readAloud);
    fresh.includeWordProblems = !!(extraReopen && extraReopen.includeWordProblems);
    fresh.includeStrategyHints = !!(extraReopen && extraReopen.includeStrategyHints);
    if (extraReopen && extraReopen.stationMode) fresh.stationMode = true;
    if (extraReopen && Array.isArray(extraReopen.homeLanguages)) fresh.homeLanguages = cleanHomeLanguages(extraReopen.homeLanguages);
    if (extraReopen && extraReopen.bilingualGlossary && typeof extraReopen.bilingualGlossary === 'object') fresh.bilingualGlossary = cleanGlossaryObj(extraReopen.bilingualGlossary);
    if ((fresh.stationMode || fresh.homeLanguages.length || Object.keys(fresh.bilingualGlossary).length) && $('station-bilingual-fold')) $('station-bilingual-fold').open = true;
    if (got.kind === OWN) {
      fresh.facts = got.facts;
      if (got.facts) {
        var reopenExt = false;
        String(got.facts).split(/\r?\n/).forEach(function (line) {
          var t = line.trim();
          if (!t || reopenExt) return;
          try { builder.parseFacts(t); } catch (_) {
            try { if (builder.parseFacts(t, { allowExtended: true }).length) reopenExt = true; } catch (_2) {}
          }
        });
        if (reopenExt) fresh.allowExtended = true;
      }
      if (got.method === 'rehearsal') fresh.known[OWN] = got.known.slice();
      items.push(capital(count(got.facts ? got.facts.split('\n').length : 0, 'fact')) + '. They are in step 1, under My own facts.');
    } else {
      var set = setRow(got.set);
      fresh.sets[got.kind] = got.set;
      if (got.method === 'rehearsal') { if (got.known) fresh.known[got.set] = got.known.slice(); else delete fresh.known[got.set]; }
      items.push(set.opName + ': ' + set.name + '.');
    }
    items.push(builder.METHODS[got.method].name + '.' + (got.method === 'rehearsal' ? ' The facts chosen as known are in step 2.' : ''));
    fresh.title = result.title;
    fresh.learner = result.learner || '';
    if ($('f-batch-names')) $('f-batch-names').value = fresh.learner;
    if (fresh.learner && $('batch')) $('batch').open = true;
    if (result.title) items.push('Title: ' + result.title + (/[.!?]$/.test(result.title) ? '' : '.'));
    result.notes.forEach(function (note) { items.push(note); });
    state = fresh;
    remember();
    goTo(1, true);
    showReopen('Filled in from ' + name + '. Change what you want, then make the new file in step 3.', items, null);
  }
  function reopenText(text, name, bytes) {
    if (!reopenKit) return;
    var rawBytes = bytes || (typeof TextEncoder === 'function' ? new TextEncoder().encode(String(text || '')).buffer : null);
    var recallFirst = false;
    var extraReopen = { stationMode: false, homeLanguages: [] };
    try {
      var parts = window.AlloPacketVerify && typeof window.AlloPacketVerify.readParts === 'function' ? window.AlloPacketVerify.readParts(text) : null;
      if (parts && parts.lesson && parts.lesson.mode !== 'probe') {
        extraReopen.readAloud = parts.lesson.deviceVoice === true || parts.lesson.readAloud === true;
        extraReopen.includeWordProblems = parts.lesson.includeWordProblems === true;
        extraReopen.includeStrategyHints = parts.lesson.includeStrategyHints === true;
      }
      var block = parts && parts.lesson && Array.isArray(parts.lesson.blocks) ? parts.lesson.blocks[0] : null;
      if (block && Array.isArray(block.items) && block.items.length) {
        recallFirst = block.items.every(function (it) { return it && it.study === false; });
      }
      if (parts && ((parts.lesson && parts.lesson.stationMode === true) || (parts.manifest && parts.manifest.stationMode === true))) {
        extraReopen.stationMode = true;
      }
      var bi = parts && parts.lesson && parts.lesson.bilingual;
      if (bi && typeof bi === 'object') {
        var langs = Array.isArray(bi.languages) ? bi.languages : (Array.isArray(bi.langs) ? bi.langs : (Array.isArray(bi.codes) ? bi.codes : (bi.packs && typeof bi.packs === 'object' ? Object.keys(bi.packs) : [])));
        extraReopen.homeLanguages = cleanHomeLanguages(langs);
        if (bi.glossary && typeof bi.glossary === 'object') extraReopen.bilingualGlossary = cleanGlossaryObj(bi.glossary);
      }
    } catch (_) { recallFirst = false; }
    applyReopen(reopenKit.readMath(text, { verify: window.AlloPacketVerify, builder: builder, codeName: builder.codeName }), String(name || 'the file').slice(0, 120), rawBytes, recallFirst, extraReopen);
  }
  function openReopenFile(file) {
    if (!file) return;
    var _h = window.AlloPacketStudioHelpers;
    if (_h && typeof _h.isFileWithinLimit === 'function' ? !_h.isFileWithinLimit(file, MAX_REOPEN_BYTES) : file.size > MAX_REOPEN_BYTES) { reopenPending = null; showReopen('This file is too large to be a practice file made here.', [], null); return; }
    var done = function (buf) {
      var text = typeof TextDecoder === 'function' ? new TextDecoder('utf-8').decode(buf) : '';
      reopenText(text, file.name, buf);
    };
    if (typeof file.arrayBuffer === 'function') {
      file.arrayBuffer().then(done, function () { showReopen('This browser could not read the file.', [], null); });
    } else {
      var reader = new FileReader();
      reader.onload = function () { reopenText(String(reader.result || ''), file.name); };
      reader.onerror = function () { showReopen('This browser could not read the file.', [], null); };
      reader.readAsText(file);
    }
  }
  function wireReopen() {
    $('reopen-choose').addEventListener('click', function () { $('reopen-file').click(); });
    $('reopen-file').addEventListener('change', function () {
      var file = this.files && this.files[0];
      this.value = '';
      openReopenFile(file);
    });
    if ($('reopen-close')) {
      $('reopen-close').addEventListener('click', function () {
        show('reopen-note', false);
        reopenPending = null;
        if ($('reopen-choose')) $('reopen-choose').focus();
      });
    }
    var dropHost = doc.querySelector('main') || doc.body;
    var reopenBox = $('reopen');
    if (dropHost) {
      var dragDepth = 0;
      dropHost.addEventListener('dragenter', function (event) {
        if (!event.dataTransfer || !reopenKit) return;
        dragDepth++;
        if (reopenBox) reopenBox.classList.add('is-dropping');
      });
      dropHost.addEventListener('dragover', function (event) {
        if (!event.dataTransfer || !reopenKit) return;
        event.preventDefault();
        if (reopenBox) reopenBox.classList.add('is-dropping');
      });
      dropHost.addEventListener('dragleave', function () {
        dragDepth = Math.max(0, dragDepth - 1);
        if (!dragDepth && reopenBox) reopenBox.classList.remove('is-dropping');
      });
      dropHost.addEventListener('drop', function (event) {
        dragDepth = 0;
        if (reopenBox) reopenBox.classList.remove('is-dropping');
        var files = event.dataTransfer && event.dataTransfer.files;
        if (!files || !files.length || !reopenKit) return;
        event.preventDefault();
        openReopenFile(files[0]);
      });
    }
    if ($('reopen-page')) {
      $('reopen-page').addEventListener('click', function (event) {
        var handoff = window.AlloPacketHandoff;
        if (!reopenPending || !handoff || typeof handoff.redirect !== 'function') return;
        event.preventDefault();
        var target = reopenPending;
        reopenPending = null;
        handoff.redirect(target.file, target.href, target.hash).catch(function () { $('reopen-page').click(); });
      });
    }
  }
  function parseFactWithExtendedFallback(part) {
    try {
      var whole = builder.parseFacts(part);
      if (whole && whole.length) return whole;
    } catch (_) {}
    try {
      var ext = builder.parseFacts(part, { allowExtended: true });
      if (ext && ext.length) return ext;
    } catch (_) {}
    return [];
  }
  function serializableFactText(f) {
    var w = word(f);
    if (!f || !f.allowExtended) return w;
    try {
      var reparsed = builder.parseFacts(w, { allowExtended: true });
      if (reparsed && reparsed.length === 1 && String(reparsed[0].answer) === String(f.answer)) return w;
    } catch (_) {}
    return w + ' | ' + String(f.answer);
  }
  function applyRehearseHash() {
    var hash = window.location ? String(window.location.hash || '') : '';
    if (!/^#(?:rehearse=|family=|script=|teach=)/i.test(hash)) return false;
    var rawParams = hash.slice(1).split('&');
    var rehearsePart = '', knownPart = '', familyPart = '', wantScript = false, wantTeach = false;
    rawParams.forEach(function (seg) {
      var eq = seg.indexOf('=');
      if (eq < 0) return;
      var k = seg.slice(0, eq).toLowerCase();
      var v = seg.slice(eq + 1);
      if (k === 'rehearse') rehearsePart = v;
      else if (k === 'known') knownPart = v;
      else if (k === 'family') familyPart = v;
      else if (k === 'script' && (v === '1' || v === 'true')) wantScript = true;
      else if (k === 'teach' && (v === '1' || v === 'true')) wantTeach = true;
    });
    var decode = function (part) {
      try { return decodeURIComponent(part || ''); } catch (_) { return String(part || ''); }
    };
    if (!rehearsePart) {
      var targetSet = familyPart ? setRow(decode(familyPart)) : null;
      if (!targetSet && !wantScript && !wantTeach) return false;
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      if (!targetSet && !chosen() && Array.isArray(builder.FAMILIES) && builder.FAMILIES.length) {
        targetSet = builder.FAMILIES[0];
      }
      if (targetSet) {
        state.kind = targetSet.op;
        state.sets[targetSet.op] = targetSet.id;
        resetPreview(true);
      }
      if (!state.method) state.method = 'ccc';
      state.teachMissed = true;
      state.repeatMissed = true;
      if ($('f-teach-missed')) $('f-teach-missed').checked = true;
      if ($('f-repeat-missed')) $('f-repeat-missed').checked = true;
      showMathHelp();
      if (wantScript) pendingRoutineFocus = true;
      remember();
      drawStep1();
      setText('rehearse-note', targetSet
        ? ('Loaded ' + targetSet.opName + ': ' + targetSet.name + ' with Direct Instruction teaching and end-of-set re-check enabled.' + (wantScript ? ' Your Teacher script is ready below.' : ''))
        : 'Direct Instruction teaching and end-of-set re-check are enabled.' + (wantScript ? ' Your Teacher script is ready below.' : ''));
      show('rehearse-note', true);
      goTo(wantScript ? 3 : 2, true);
      return true;
    }
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    var seen = Object.create(null), blockedKnown = Object.create(null);
    var missedFacts = [], knownFacts = [];
    decode(rehearsePart).split(/[,;\n]+/).forEach(function (tok) {
      var part = String(tok || '').trim();
      if (!part || missedFacts.length >= builder.MAX_FACTS) return;
      var parsed = parseFactWithExtendedFallback(part);
      parsed.forEach(function (f) {
        var key = builder.factKey(f);
        if (seen[key] || missedFacts.length >= builder.MAX_FACTS) return;
        seen[key] = true;
        blockedKnown[key] = true;
        var turn = builder.turnaround(f);
        if (turn) blockedKnown[builder.factKey(turn)] = true;
        missedFacts.push(f);
      });
    });
    if (!missedFacts.length) return false;
    if (knownPart) {
      decode(knownPart).split(/[,;\n]+/).forEach(function (tok) {
        var part = String(tok || '').trim();
        if (!part || missedFacts.length + knownFacts.length >= builder.MAX_FACTS) return;
        var parsed = parseFactWithExtendedFallback(part);
        parsed.forEach(function (f) {
          var key = builder.factKey(f);
          if (seen[key] || blockedKnown[key] || missedFacts.length + knownFacts.length >= builder.MAX_FACTS) return;
          seen[key] = true;
          knownFacts.push(f);
        });
      });
    }
    state.kind = OWN;
    resetPreview(true);
    var hasExtHash = missedFacts.concat(knownFacts).some(function (f) { return !!(f && f.allowExtended); });
    if (hasExtHash) state.allowExtended = true;
    state.facts = missedFacts.concat(knownFacts).map(serializableFactText).join('\n');
    state.title = 'Practice missed math facts';
    state.teachMissed = true;
    state.repeatMissed = true;
    if ($('f-teach-missed')) $('f-teach-missed').checked = true;
    if ($('f-repeat-missed')) $('f-repeat-missed').checked = true;
    showMathHelp();
    if (knownFacts.length >= 3) {
      state.method = 'rehearsal';
      state.known[OWN] = knownFacts.map(builder.factKey);
    } else {
      state.method = 'ccc';
      delete state.known[OWN];
    }
    if (wantScript) pendingRoutineFocus = true;
    remember();
    drawStep1();
    setText('rehearse-note', 'Loaded ' + count(missedFacts.length, 'missed fact') + (knownFacts.length >= 3 ? ' and ' + count(knownFacts.length, 'known fact') : '') + ' from results. They are in step 1, under My own facts.');
    show('rehearse-note', true);
    goTo(wantScript ? 3 : 2, true);
    return true;
  }

  function applyMathPracticeDraft(draft) {
    if (!draft || draft.kind !== 'math_practice') {
      setText('rehearse-note', 'The follow-up draft is no longer waiting. Choose a fact set or type your own facts in step 1.');
      show('rehearse-note', true);
      return false;
    }
    var rawMissed = Array.isArray(draft.missedFacts) && draft.missedFacts.length
      ? draft.missedFacts
      : (Array.isArray(draft.facts) ? draft.facts : []);
    var rawKnown = Array.isArray(draft.reviewFacts)
      ? draft.reviewFacts
      : (Array.isArray(draft.knownFacts) ? draft.knownFacts : []);
    var seen = Object.create(null), blockedKnown = Object.create(null);
    var missedFacts = [], knownFacts = [];
    rawMissed.forEach(function (tok) {
      var part = String(tok || '').trim();
      if (!part || missedFacts.length >= builder.MAX_FACTS) return;
      var parsed = parseFactWithExtendedFallback(part);
      parsed.forEach(function (f) {
        var key = builder.factKey(f);
        if (seen[key] || missedFacts.length >= builder.MAX_FACTS) return;
        seen[key] = true;
        blockedKnown[key] = true;
        var turn = builder.turnaround(f);
        if (turn) blockedKnown[builder.factKey(turn)] = true;
        missedFacts.push(f);
      });
    });
    if (!missedFacts.length) {
      setText('rehearse-note', 'No usable math facts were found in that draft. Choose a fact set or type your own facts in step 1.');
      show('rehearse-note', true);
      return false;
    }
    rawKnown.forEach(function (tok) {
      var part = String(tok || '').trim();
      if (!part || missedFacts.length + knownFacts.length >= builder.MAX_FACTS) return;
      var parsed = parseFactWithExtendedFallback(part);
      parsed.forEach(function (f) {
        var key = builder.factKey(f);
        if (seen[key] || blockedKnown[key] || missedFacts.length + knownFacts.length >= builder.MAX_FACTS) return;
        seen[key] = true;
        knownFacts.push(f);
      });
    });
    state.kind = OWN;
    resetPreview(true);
    var hasExtDraft = draft.allowExtended === true || missedFacts.concat(knownFacts).some(function (f) { return !!(f && f.allowExtended); });
    if (hasExtDraft) state.allowExtended = true;
    state.facts = missedFacts.concat(knownFacts).map(serializableFactText).join('\n');
    var draftTitle = typeof draft.title === 'string' ? draft.title.replace(/\s+/g, ' ').trim().slice(0, 80) : '';
    state.title = draftTitle || 'Follow-up math fact practice';
    state.teachMissed = draft.teachMissed === false ? false : true;
    state.repeatMissed = draft.repeatMissed === false ? false : true;
    state.readAloud = draft.deviceVoice === true || draft.readAloud === true;
    if ($('f-teach-missed')) $('f-teach-missed').checked = state.teachMissed;
    if ($('f-repeat-missed')) $('f-repeat-missed').checked = state.repeatMissed;
    if ($('f-read-aloud')) $('f-read-aloud').checked = state.readAloud;
    showMathHelp();
    if (Array.isArray(draft.homeLanguages) && draft.homeLanguages.length) {
      state.homeLanguages = cleanHomeLanguages(draft.homeLanguages);
    }
    if (knownFacts.length >= 3 && draft.method !== 'ccc') {
      state.method = 'rehearsal';
      state.known[OWN] = knownFacts.map(builder.factKey);
    } else {
      state.method = 'ccc';
      delete state.known[OWN];
    }
    if (draft.openScript === true) pendingRoutineFocus = true;
    var mpCodes = (window.AlloPacketHandoff && typeof window.AlloPacketHandoff.cleanStudentCodes === 'function')
      ? window.AlloPacketHandoff.cleanStudentCodes(draft.studentCodes) : [];
    if (mpCodes.length && $('f-batch-names')) {
      $('f-batch-names').value = mpCodes.join('\n');
      drawBatch();
    }
    remember();
    drawStep1();
    setText('rehearse-note', 'Loaded ' + count(missedFacts.length, 'missed fact') + (knownFacts.length ? ' and ' + count(knownFacts.length, 'review fact') : '') + ' from results. They are in step 1, under My own facts.' + (mpCodes.length ? (' Students pre-filled in batch list: ' + mpCodes.join(', ') + '.') : ''));
    show('rehearse-note', true);
    goTo(draft.openScript === true ? 3 : 2, true);
    return true;
  }

  // A file handed over by "Change this file" on Open a practice file (packets-open.html, packets_handoff.js),
  // or a follow-up draft handed over via #import-draft from Add up results.
  function isFollowupTab() {
    var ho = window.AlloPacketHandoff;
    return !!(ho && ho.followup && typeof ho.followup.isEditor === 'function' && ho.followup.isEditor());
  }
  function takeHanded() {
    var handoff = window.AlloPacketHandoff;
    if (!handoff) return;
    if (isFollowupTab() && handoff.followup && typeof handoff.followup.mount === 'function') {
      handoff.followup.mount(doc, 'math_practice', function (draft) {
        applyMathPracticeDraft(draft);
        return true;
      });
      return;
    }
    var draftHash = handoff.DRAFT_HASH || '#import-draft';
    if (typeof handoff.takeDraft === 'function' && window.location.hash === draftHash) {
      try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
      handoff.takeDraft().then(function (draft) {
        applyMathPracticeDraft(draft);
      }, function () {
        setText('rehearse-note', 'This browser could not hand the follow-up draft over. Choose a fact set or type your own facts in step 1.');
        show('rehearse-note', true);
      });
      return;
    }
    if (!reopenKit || typeof handoff.take !== 'function' || window.location.hash !== handoff.HASH) return;
    try { window.history.replaceState(null, '', window.location.href.split('#')[0]); } catch (_) {}
    handoff.take().then(function (file) {
      if (!file) { showReopen('The file is not here any more. Choose it with Open a file I made.', [], null); return; }
      reopenText(new TextDecoder('utf-8').decode(file.bytes), file.name, file.bytes);
    }, function () { showReopen('This browser could not hand the file over. Choose it with Open a file I made.', [], null); });
  }

  // ---------------------------------------------------------------------------
  // Moving between the steps
  // ---------------------------------------------------------------------------
  function goTo(wanted, quiet) {
    var target = wanted, stop = '';
    if (target >= 2) {
      stop = stopAtStep1();
      if (stop) { target = 1; setText('step-1-problem', stop); }
    }
    if (target === 3) {
      stop = stopAtStep2();
      if (stop) target = 2;
    }
    if (target !== 3) { clearTimeout(buildTimer); stopPreview(); clearBuilt(); show('making', false); }
    // Sent back to the step already on screen: the reason is announced and the focus stays where it is.
    var stayed = target !== wanted && target === step;
    step = target;
    [1, 2, 3].forEach(function (n) { show('step-' + n, n === step); });
    Array.prototype.forEach.call(doc.querySelectorAll('.step-tab'), function (tab) {
      var n = Number(tab.getAttribute('data-go'));
      if (n === step) tab.setAttribute('aria-current', 'step'); else tab.removeAttribute('aria-current');
      tab.classList.toggle('is-done', n < step);
    });
    var name = productName();
    doc.title = (name ? name + ': ' : '') + 'Make math fact practice, step ' + step + ' of 3';
    if (step === 1) drawStep1();
    if (step === 2) { drawStep2(); setText('step-2-problem', stop); }
    if (step === 3) { drawTitle(); syncCodeName(); syncStationBilingualUi(); if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!state.wsReflection; drawBatch(); makeSoon(30); }
    if (!quiet && !stayed) {
      var heading = $('step-' + step + '-title');
      if (heading) { heading.focus(); scrollIntoViewRespectingMotion(heading, { block: 'start' }); }
      announce('Step ' + step + ' of 3.');
    }
  }

  var MP_QUICK_RECIPES = [
    { id: 'make-10-ccc', label: 'Make-10 Addition (CCC)', kind: 'add', setId: 'add-make-10', method: 'ccc', sub: 'Pairs that make 10, with cover, copy, compare.' },
    { id: 'doubles-rehearsal', label: 'Doubles & Near-Doubles (Rehearsal)', kind: 'add', setId: 'add-near-doubles', method: 'rehearsal', sub: 'Near-doubles facts after the doubles and make-10 facts a student already knows.' },
    { id: 'times-rehearsal', label: 'Times Tables: \u00d7 6 (Rehearsal)', kind: 'mul', setId: 'mul-6', method: 'rehearsal', sub: 'The \u00d7 6 table, building on the earlier tables a student already knows.' },
    { id: 'sub-20-ccc', label: 'Subtraction Within 20 (CCC)', kind: 'sub', setId: 'sub-rest-20', method: 'ccc', sub: 'Take-away facts from 11 to 16, with cover, copy, compare.' }
  ];
  function mountMpQuickRecipes() {
    var step1 = $('step-1');
    if (!step1 || $('mp-quick-recipes')) return;
    var anchor = step1.querySelector('fieldset');
    var wrap = el('div', 'quick-classroom-recipes mp-quick-recipes');
    wrap.id = 'mp-quick-recipes';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Quick-start classroom recipes');
    wrap.appendChild(el('span', 'quick-classroom-recipes-head', 'Quick-start classroom recipes'));
    var row = el('div', 'quick-classroom-recipes-row');
    var status = el('p', 'hint quick-classroom-recipes-status');
    status.id = 'mp-quick-recipes-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    var btns = [];
    MP_QUICK_RECIPES.forEach(function (rec) {
      if (!setRow(rec.setId) || METHOD_IDS.indexOf(rec.method) < 0) return;
      var btn = el('button', 'btn btn-small', rec.label);
      btn.type = 'button';
      btn.setAttribute('data-mp-recipe', rec.id);
      btn.setAttribute('aria-pressed', 'false');
      btn.title = rec.sub;
      btn.addEventListener('click', function () {
        state.kind = rec.kind;
        state.sets[rec.kind] = rec.setId;
        state.method = rec.method;
        state.recallFirst = false;
        resetPreview(false);
        remember();
        setText('step-1-problem', '');
        drawStep1();
        btns.forEach(function (other) { other.setAttribute('aria-pressed', String(other === btn)); });
        status.textContent = 'Loaded recipe: ' + rec.label + '. ' + rec.sub + ' Press Next to review how to practice.';
        announce('Loaded recipe: ' + rec.label + '.');
      });
      btns.push(btn);
      row.appendChild(btn);
    });
    if (!btns.length) return;
    wrap.appendChild(row);
    wrap.appendChild(status);
    if (anchor) step1.insertBefore(wrap, anchor);
    else step1.appendChild(wrap);
  }

  function wire() {
    Array.prototype.forEach.call(doc.querySelectorAll('.step-tab'), function (tab) {
      tab.addEventListener('click', function () { goTo(Number(tab.getAttribute('data-go'))); });
    });
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="kind"]'), function (radio) {
      radio.addEventListener('change', function () { if (!radio.checked) return; state.kind = radio.value; resetPreview(false); remember(); setText('step-1-problem', ''); drawStep1(); announce('Selected math facts category: ' + radio.value + '.'); });
    });
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="method"]'), function (radio) {
      radio.addEventListener('change', function () { if (!radio.checked) return; state.method = radio.value; resetPreview(false); remember(); setText('step-2-problem', ''); drawStep2(); announce('Selected practice method: ' + radio.value + '.'); });
    });
    if ($('f-teach-missed')) $('f-teach-missed').addEventListener('change', function () { state.teachMissed = this.checked; showMathHelp(); remember(); });
    if ($('f-repeat-missed')) $('f-repeat-missed').addEventListener('change', function () { state.repeatMissed = this.checked; showMathHelp(); remember(); });
    if ($('f-fact-family')) $('f-fact-family').addEventListener('change', function () { state.factFamily = this.checked; resetPreview(false); showMathHelp(); remember(); if (step === 2) drawStep2(); });
    if ($('f-read-aloud')) $('f-read-aloud').addEventListener('change', function () { state.readAloud = this.checked; showMathHelp(); remember(); });
    if ($('f-word-problems')) $('f-word-problems').addEventListener('change', function () { state.includeWordProblems = this.checked; showMathHelp(); remember(); if (step === 3) makeSoon(30); });
    if ($('f-strategy-hints')) $('f-strategy-hints').addEventListener('change', function () { state.includeStrategyHints = this.checked; showMathHelp(); remember(); if (step === 3) makeSoon(30); });
    if ($('f-allow-extended')) $('f-allow-extended').addEventListener('change', function () {
      state.allowExtended = this.checked;
      if (this.parentNode) this.parentNode.classList.toggle('is-on', this.checked);
      syncQuickFactPlaceholder();
      var qf = $('mp-quick-fact');
      if (qf && qf.value && typeof qf.dispatchEvent === 'function' && typeof Event === 'function') {
        try { qf.dispatchEvent(new Event('input', { bubbles: true })); } catch (_) {}
      }
      resetPreview(false);
      remember();
      drawOwn();
    });
    Array.prototype.forEach.call(doc.querySelectorAll('input[name="recall"]'), function (radio) {
      radio.addEventListener('change', function () { if (!radio.checked) return; state.recallFirst = radio.value === 'memory'; resetPreview(false); remember(); setText('step-2-problem', ''); drawStep2(); });
    });
    $('next-1').addEventListener('click', function () { goTo(2); });
    $('back-2').addEventListener('click', function () { goTo(1); });
    $('next-2').addEventListener('click', function () { goTo(3); });
    $('back-3').addEventListener('click', function () { goTo(2); });
    $('fix-choices').addEventListener('click', function () { goTo(2); });
    $('retry').addEventListener('click', function () { makeSoon(30); });
    mountMpQuickRecipes();
    mountQuickFactBar();
    mountCopyProblemSetButton();
    ensureSrStatus();
    mountCvdToggle();
    doc.addEventListener('keydown', function (ev) {
      if (!ev || ev.repeat || ev.isComposing || ev.keyCode === 229 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      var tgt = ev.target;
      var tag = tgt && tgt.tagName ? String(tgt.tagName).toUpperCase() : '';
      var k = String(ev.key || '').toLowerCase();
      if (k === 'escape') {
        if ($('reopen-note') && !$('reopen-note').hidden) {
          ev.preventDefault();
          reopenPending = null;
          show('reopen-note', false);
          if ($('reopen-choose') && typeof $('reopen-choose').focus === 'function') { try { $('reopen-choose').focus(); } catch (_) {} }
          announce('Closed file note.');
          return;
        }
        var openDetails = (tgt && typeof tgt.closest === 'function' && tgt.closest('details[open]')) || doc.querySelector('details[open]');
        if (openDetails) {
          ev.preventDefault();
          openDetails.open = false;
          var sumEl = openDetails.querySelector('summary');
          if (sumEl && typeof sumEl.focus === 'function') { try { sumEl.focus(); } catch (_) {} }
          announce('Closed panel.');
        }
        return;
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (tgt && tgt.isContentEditable)) return;
      if (k === 'c' && !ev.shiftKey) {
        var btn = $('mp-cvd-toggle');
        if (btn) { ev.preventDefault(); btn.click(); }
      }
    });
    $('f-facts').addEventListener('input', function () {
      state.facts = this.value.slice(0, MAX_TYPED);
      resetPreview(false);
      remember();
      clearTimeout(ownTimer);
      ownTimer = setTimeout(drawOwn, 250);
    });
    if ($('own-example')) {
      $('own-example').addEventListener('click', function () {
        state.facts = '6 x 4\n7 x 8\n12 - 5\n9 + 6\n56 / 8';
        $('f-facts').value = state.facts;
        resetPreview(false);
        remember();
        drawOwn();
        $('f-facts').focus();
      });
    }
    $('f-title').addEventListener('input', function () { state.title = this.value.slice(0, 80); remember(); if (step === 3) makeSoon(400); });
    if ($('f-station-mode')) $('f-station-mode').addEventListener('change', function () {
      state.stationMode = this.checked;
      if (this.parentNode) this.parentNode.classList.toggle('is-on', this.checked);
      remember();
      if (step === 3) makeSoon(30);
    });
    if ($('f-glossary')) $('f-glossary').addEventListener('input', function () {
      state.bilingualGlossary = parseGlossaryText(this.value);
      remember();
      if (step === 3) makeSoon(180);
    });
    mountStationBilingualUi();
    $('f-batch-names').addEventListener('input', function () { setText('batch-problem', ''); applySingleCodeName(); drawBatch(); });
    $('batch-make').addEventListener('click', saveBatchZip);
    if ($('batch-load') && $('batch-file')) {
      if (window.AlloPacketHandoff && window.AlloPacketHandoff.mountClassList) {
        window.AlloPacketHandoff.mountClassList($('f-batch-names'), $('batch-load').parentNode);
      }
      $('batch-load').addEventListener('click', function () { $('batch-file').value = ''; $('batch-file').click(); });
      $('batch-file').addEventListener('change', function () {
        var file = this.files && this.files[0];
        this.value = '';
        loadRosterFile(file);
      });
    }
    if ($('print')) $('print').addEventListener('click', printPaper);
    var syncPaperOpts = function () {
      if (built && built.plan) { try { drawPaper({ lesson: built.lesson }, built.plan); } catch (_) {} }
    };
    ['f-ws-density', 'f-ws-font', 'f-ws-page-size', 'f-ws-form', 'f-ws-key', 'f-ws-worked-steps'].forEach(function (id) {
      if ($(id)) $(id).addEventListener('change', syncPaperOpts);
    });
    if ($('f-ws-reflection')) $('f-ws-reflection').addEventListener('change', function () {
      state.wsReflection = !!this.checked;
      remember();
      syncPaperOpts();
    });
    if ($('download-worksheet')) $('download-worksheet').addEventListener('click', downloadWorksheet);
    if ($('view-di-script')) $('view-di-script').addEventListener('click', openMathRoutineModal);
    if ($('download-routine')) $('download-routine').addEventListener('click', downloadRoutine);
    if ($('download-docx')) $('download-docx').addEventListener('click', downloadDocx);
    mountMathTviExports();
    if ($('download-bundle')) $('download-bundle').addEventListener('click', downloadBundle);
    if ($('math-preset-save')) $('math-preset-save').addEventListener('click', savePreset);
    if ($('math-preset-select')) $('math-preset-select').addEventListener('change', function () { applyPreset(this.value); });
    if ($('math-preset-delete')) $('math-preset-delete').addEventListener('click', deletePreset);
    $('save').addEventListener('click', saveFile);
    $('forget').addEventListener('click', function () {
      try { window.localStorage.removeItem(STORE_KEY); } catch (_) {}
      resetPreview(true);
      state = defaults();
      $('f-facts').value = '';
      $('f-title').value = '';
      if ($('f-batch-names')) $('f-batch-names').value = '';
      if ($('f-ws-reflection')) $('f-ws-reflection').checked = false;
      syncStationBilingualUi();
      show('rehearse-note', false);
      show('reopen-note', false);
      reopenPending = null;
      goTo(1, true);
      setText('forget-said', 'Done. The page is back to how it started.');
    });
  }

  function start() {
    loader = window.AlloWordSoundsTakeHome;
    builder = window.AlloPacketMathPractice;
    var missing = [];
    var adapters = loader && loader.CHECK_ADAPTERS;
    if (!loader || typeof loader.buildHtml !== 'function' || !adapters || !adapters.math_computation || !adapters.math_ccc || !adapters.math_rehearsal) missing.push('the part that writes the file');
    if (!builder || typeof builder.planMathPractice !== 'function' || typeof builder.lessonFromMathPractice !== 'function' || typeof builder.buildMathPracticePacket !== 'function'
      || !Array.isArray(builder.FAMILIES) || !builder.FAMILIES.length) missing.push('the part that makes math fact practice');
    if (missing.length) {
      show('loading', false);
      setText('load-problem-text', 'Missing: ' + listed(missing) + '. Check the connection, then load the page again. Nothing has been lost.');
      show('load-problem', true);
      return;
    }
    var followupMode = isFollowupTab();
    state = followupMode ? defaults() : recall();
    var helper = window.AlloPacketTeacherDrafts;
    if (helper) drafts = helper.stateEditor({
      editor: 'math-practice', local: !followupMode, initial: defaults(), get: function () { return state; },
      fields: 'f-ws-support f-ws-layout f-ws-density f-ws-font f-ws-page-size f-ws-form f-ws-key',
      validate: function (s) { return (!s.kind || KINDS.indexOf(s.kind) >= 0) && (!s.method || METHOD_IDS.indexOf(s.method) >= 0); },
      apply: function (next, startup) {
        state = next;
        if (startup) { hadSavedMakerState = true; return; }
        goTo(1, false);
        syncStationBilingualUi();
        if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!state.wsReflection;
      }
    });
    if (drafts && !followupMode) drafts.loadLocal();
    if (loader.DEFAULT_LABELS && loader.DEFAULT_LABELS.save_work) setText('csv-label', loader.DEFAULT_LABELS.save_work);
    // "Open a file I made" and one file for each student are extras: without their scripts the page works as before.
    var kit = window.AlloPacketReopen;
    reopenKit = kit && typeof kit.readMath === 'function' && window.AlloPacketVerify && typeof window.AlloPacketVerify.readParts === 'function' && typeof FileReader === 'function' ? kit : null;
    if ($('batch') && window.AlloPacketHandoff && typeof window.AlloPacketHandoff.mountStep3AutoQrToggle === 'function') {
      autoQrCtrl = window.AlloPacketHandoff.mountStep3AutoQrToggle($('batch'), {
        onChange: function () { if (step === 3) makeSoon(0); },
      });
    }
    wire();
    applySharedUdlPrintControls();
    if ($('f-ws-reflection')) $('f-ws-reflection').checked = !!state.wsReflection;
    renderPresets('');
    if (reopenKit) wireReopen();
    show('reopen', !!reopenKit);
    show('batch', !!(window.AlloPacketZip && typeof builder.withCodeName === 'function'));
    show('loading', false);
    goTo(1, true);
    if (!applyRehearseHash()) takeHanded();
    window.addEventListener('pagehide', function () {
      if (fileUrl) { try { URL.revokeObjectURL(fileUrl); } catch (_) {} fileUrl = ''; }
      stopPreview();
    });
  }

  try { start(); } catch (error) {
    show('loading', false);
    setText('load-problem-text', 'The page stopped while starting (' + said(error) + '). Load the page again. Nothing has been lost.');
    show('load-problem', true);
  }
})();
