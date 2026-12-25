// AlloFlow Packets: Shared Accessible Math Renderer, Spoken-Math Normalizer & Equivalence Engine (2026-12-25).
// Plain UMD (window.AlloPacketMathRender / module.exports), zero innerHTML, zero external dependencies,
// strict CSP and offline packet verification compatible.
(function (root, factory) {
  'use strict';
  var api = factory(root, null);
  api.embedSource = function (opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var varName = (typeof o.varName === 'string' && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(o.varName))
      ? o.varName
      : 'AlloPacketMathRender';
    var defaultOpsArg = 'null';
    if (o.ops && typeof o.ops === 'object') {
      var cleanOps = {};
      var keys = Object.keys(o.ops);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
        if (typeof o.ops[k] === 'string' && o.ops[k].trim()) {
          cleanOps[k] = o.ops[k].trim().slice(0, 64);
        }
      }
      defaultOpsArg = JSON.stringify(cleanOps)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
    }
    return 'var ' + varName + ' = (' + factory.toString() + ')(typeof window !== "undefined" ? window : null, ' + defaultOpsArg + ');';
  };
  if (root) root.AlloPacketMathRender = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function createMathRender(rootRef, defaultOps) {
  'use strict';

  var VERSION = '1.0';

  var MATH_RENDER_CSS = [
    '.am-math{display:inline;font-variant-numeric:tabular-nums}',
    '.am-math-display{display:block;text-align:center;margin:.4em 0}',
    '.am-math-vis{display:inline}',
    '.am-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:-.35em;margin:0 .14em;line-height:1.06;font-size:.9em}',
    '.am-frac-num{display:block;padding:0 .16em;text-align:center;border-bottom:1.5px solid currentColor}',
    '.am-frac-den{display:block;padding:.06em .16em 0;text-align:center}',
    '.am-sqrt{display:inline-flex;align-items:baseline;white-space:nowrap;margin:0 .06em}',
    '.am-sqrt-sign{font-size:1.05em;line-height:1;margin-right:.04em}',
    '.am-sqrt-rad{display:inline-block;border-top:1.5px solid currentColor;padding:.04em .14em 0}',
    '.am-abs{display:inline-flex;align-items:baseline;white-space:nowrap;margin:0 .06em}',
    '.am-abs-bar{display:inline-block;padding:0 .08em;font-weight:600}',
    '.am-sup,.am-sub{font-size:.74em;line-height:0}',
    '@media (forced-colors:active){.am-frac-num{border-bottom-color:CanvasText}.am-sqrt-rad{border-top-color:CanvasText}}'
  ].join('\n');

  var EN_SPOKEN_OPS = {
    plus: 'plus',
    minus: 'minus',
    negative: 'negative',
    times: 'times',
    divided_by: 'divided by',
    equals: 'equals',
    over: 'over',
    squared: 'squared',
    cubed: 'cubed',
    less_than: 'is less than',
    greater_than: 'is greater than',
    less_or_equal: 'is less than or equal to',
    greater_or_equal: 'is greater than or equal to',
    not_equal: 'is not equal to',
    percent: 'percent',
    to_the_power_of: 'to the power of',
    square_root: 'square root of',
    absolute_value: 'the absolute value of',
    plus_or_minus: 'plus or minus',
    and: 'and',
    to: 'to',
    pi: 'pi'
  };

  var DIGIT_WORDS_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  var ORDINAL_POW_EN = {
    '0': 'zero', '1': 'first', '2': 'second', '3': 'third', '4': 'fourth',
    '5': 'fifth', '6': 'sixth', '7': 'seventh', '8': 'eighth', '9': 'ninth',
    '10': 'tenth', '11': 'eleventh', '12': 'twelfth'
  };

  function spokenSciNumberEn(numStr) {
    var s = String(numStr || '').replace(/\u2212/g, '-').trim();
    var neg = false;
    if (s.charAt(0) === '-') { neg = true; s = s.slice(1).trim(); }
    else if (s.charAt(0) === '+') { s = s.slice(1).trim(); }
    var dot = s.indexOf('.');
    var out = '';
    if (dot >= 0) {
      var ip = s.slice(0, dot) || '0';
      var fp = s.slice(dot + 1);
      var intSpoken = (ip.length === 1 && DIGIT_WORDS_EN[Number(ip)]) ? DIGIT_WORDS_EN[Number(ip)] : ip;
      var fracSpoken = fp.split('').map(function (ch) {
        return /\d/.test(ch) ? DIGIT_WORDS_EN[Number(ch)] : ch;
      }).join(' ');
      out = intSpoken + (fracSpoken ? (' point ' + fracSpoken) : '');
    } else {
      out = (s.length === 1 && DIGIT_WORDS_EN[Number(s)]) ? DIGIT_WORDS_EN[Number(s)] : s;
    }
    return (neg ? 'negative ' : '') + out;
  }

  function spokenSciExpEn(expStr) {
    var clean = String(expStr || '').replace(/\u2212/g, '-').replace(/^\+/, '').trim();
    var neg = clean.charAt(0) === '-';
    var absStr = neg ? clean.slice(1) : clean;
    if (ORDINAL_POW_EN[absStr]) {
      return 'to the ' + (neg ? 'negative ' : '') + ORDINAL_POW_EN[absStr] + ' power';
    }
    return 'to the power of ' + (neg ? 'negative ' : '') + absStr;
  }

  var EN_FRAC_WORDS = {
    '1/2': 'one half',
    '1/3': 'one third', '2/3': 'two thirds',
    '1/4': 'one fourth', '3/4': 'three fourths',
    '1/5': 'one fifth', '2/5': 'two fifths', '3/5': 'three fifths', '4/5': 'four fifths',
    '1/6': 'one sixth', '5/6': 'five sixths',
    '1/8': 'one eighth', '3/8': 'three eighths', '5/8': 'five eighths', '7/8': 'seven eighths',
    '1/10': 'one tenth', '3/10': 'three tenths', '7/10': 'seven tenths', '9/10': 'nine tenths',
    '1/12': 'one twelfth', '5/12': 'five twelfths', '7/12': 'seven twelfths', '11/12': 'eleven twelfths'
  };

  var SMALL_COEFF_EN = {
    '2': 'two', '3': 'three', '4': 'four', '5': 'five',
    '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine'
  };

  var SUP_CHARS = '\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F';
  var SUB_CHARS = '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E';
  var SCRIPT_NORM = '0123456789+-()in';

  function mapScriptRun(run, table) {
    var out = '';
    for (var i = 0; i < run.length; i++) {
      var idx = table.indexOf(run.charAt(i));
      out += idx >= 0 ? SCRIPT_NORM.charAt(idx) : run.charAt(i);
    }
    return out;
  }

  function preserveScripts(raw) {
    return String(raw == null ? '' : raw)
      .replace(/[\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F]+/g, function (run) {
        return '^{' + mapScriptRun(run, SUP_CHARS) + '}';
      })
      .replace(/[\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E]+/g, function (run) {
        return '_{' + mapScriptRun(run, SUB_CHARS) + '}';
      });
  }

  function stripLatexDelimiters(raw) {
    var s = String(raw == null ? '' : raw);
    s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1');
    s = s.replace(/\$\$([^$]+)\$\$/g, '$1');
    s = s.replace(/\$([^$\n]+?)\$(?!\d)/g, function (full, inner) {
      if (/^\s|\s$/.test(inner)) return full;
      return /[\\^_{}=+\u2212\u00D7\u00F7*/<>]/.test(inner) ? inner : full;
    });
    return s;
  }

  function normalizeLatexSymbols(raw) {
    var s = stripLatexDelimiters(raw);
    s = s
      .replace(/\\times\b/g, '\u00D7')
      .replace(/\\cdot\b/g, '\u00B7')
      .replace(/\\div\b/g, '\u00F7')
      .replace(/\\pm\b/g, '\u00B1')
      .replace(/\\leq?\b/g, '\u2264')
      .replace(/\\geq?\b/g, '\u2265')
      .replace(/\\neq?\b/g, '\u2260')
      .replace(/\\approx\b/g, '\u2248')
      .replace(/\\pi\b/g, '\u03C0')
      .replace(/\\Delta\b/g, '\u0394')
      .replace(/\\theta\b/g, '\u03B8')
      .replace(/\\degree\b/g, '\u00B0')
      .replace(/\^\s*\{\s*\\circ\s*\}|\^\s*\\circ\b/g, '\u00B0')
      .replace(/\\%/g, '%')
      .replace(/\\left\s*/g, '')
      .replace(/\\right\s*/g, '')
      .replace(/\\(?:text|mathrm|mathbf|operatorname)\s*\{([^}]*)\}/g, '$1')
      .replace(/\\[,;:! ]/g, ' ');
    return s;
  }

  function readBraced(str, startIdx) {
    var j = startIdx;
    while (j < str.length && str.charAt(j) === ' ') j++;
    if (str.charAt(j) !== '{') return null;
    var depth = 0;
    var innerStart = j + 1;
    for (var k = j; k < str.length; k++) {
      var ch = str.charAt(k);
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) return { inner: str.slice(innerStart, k), end: k + 1 };
      }
    }
    return null;
  }

  function readParenGroup(str, startIdx) {
    if (str.charAt(startIdx) !== '(') return null;
    var depth = 0;
    for (var k = startIdx; k < str.length; k++) {
      var ch = str.charAt(k);
      if (ch === '(') depth++;
      else if (ch === ')') {
        depth--;
        if (depth === 0) return { inner: str.slice(startIdx + 1, k), end: k + 1 };
      }
    }
    return null;
  }

  function expandLatexFractionsAndRootsToPlain(raw) {
    var s = normalizeLatexSymbols(raw);
    var out = '';
    var i = 0;
    while (i < s.length) {
      if (s.charAt(i) === '\\') {
        var fm = /^\\(?:d|t)?frac\b/.exec(s.slice(i));
        if (fm) {
          var g1 = readBraced(s, i + fm[0].length);
          var g2 = g1 ? readBraced(s, g1.end) : null;
          if (g1 && g2) {
            var numT = expandLatexFractionsAndRootsToPlain(g1.inner).trim();
            var denT = expandLatexFractionsAndRootsToPlain(g2.inner).trim();
            var needSpace = out.length > 0 && /\d$/.test(out);
            out += (needSpace ? ' ' : '') + numT + '/' + denT;
            i = g2.end;
            continue;
          }
        }
        var rm = /^\\sqrt\b/.exec(s.slice(i));
        if (rm) {
          var rg = readBraced(s, i + rm[0].length);
          if (rg) {
            out += '\u221A(' + expandLatexFractionsAndRootsToPlain(rg.inner).trim() + ')';
            i = rg.end;
            continue;
          }
        }
      }
      out += s.charAt(i);
      i++;
    }
    return out;
  }

  function resolveSpokenOps(langCode, stationBilingual) {
    var code = String(langCode || 'en').trim().toLowerCase().split('-')[0] || 'en';
    var ops = {};
    var k;
    for (k in EN_SPOKEN_OPS) {
      if (Object.prototype.hasOwnProperty.call(EN_SPOKEN_OPS, k)) ops[k] = EN_SPOKEN_OPS[k];
    }
    var src = null;
    if (stationBilingual && typeof stationBilingual === 'object') {
      if (typeof stationBilingual.plus === 'string' && typeof stationBilingual.equals === 'string') {
        src = stationBilingual;
      } else if (typeof stationBilingual.getMathSpokenOperators === 'function') {
        try { src = stationBilingual.getMathSpokenOperators(code); } catch (_) { src = null; }
      } else if (stationBilingual.MATH_SPOKEN_OPERATORS && stationBilingual.MATH_SPOKEN_OPERATORS[code]) {
        src = stationBilingual.MATH_SPOKEN_OPERATORS[code];
      }
    }
    if (!src && code !== 'en' && rootRef && rootRef.AlloPacketStationBilingual) {
      var sb = rootRef.AlloPacketStationBilingual;
      if (typeof sb.getMathSpokenOperators === 'function') {
        try { src = sb.getMathSpokenOperators(code); } catch (_) { src = null; }
      } else if (sb.MATH_SPOKEN_OPERATORS && sb.MATH_SPOKEN_OPERATORS[code]) {
        src = sb.MATH_SPOKEN_OPERATORS[code];
      }
    }
    if (!src && defaultOps && typeof defaultOps === 'object') {
      src = defaultOps;
    }
    if (src && typeof src === 'object') {
      for (k in EN_SPOKEN_OPS) {
        if (Object.prototype.hasOwnProperty.call(EN_SPOKEN_OPS, k) && typeof src[k] === 'string' && src[k].trim()) {
          ops[k] = src[k].trim();
        }
      }
      if (typeof src.sqrt === 'string' && src.sqrt.trim() && !src.square_root) ops.square_root = src.sqrt.trim();
      if (typeof src.power_of === 'string' && src.power_of.trim() && !src.to_the_power_of) ops.to_the_power_of = src.power_of.trim();
    }
    return { code: code, ops: ops };
  }

  function toSpokenMath(exprText, langCode, stationBilingual) {
    var raw = String(exprText == null ? '' : exprText).trim();
    if (!raw) return '';
    var resolved = resolveSpokenOps(langCode, stationBilingual);
    var lang = resolved.code;
    var ops = resolved.ops;
    var useEnFracWords = (lang === 'en' && ops.over === 'over');

    var s = expandLatexFractionsAndRootsToPlain(raw);
    s = preserveScripts(s);
    s = s.replace(/\u2044/g, '/');

    // Absolute value |inner| (strictly inner without leading/trailing whitespace so quiz " | " separators stay untouched)
    s = s.replace(/\|([^\s|](?:[^|\n]{0,46}[^\s|])?)\|/g, function (_, inner) {
      return ' ' + ops.absolute_value + ' ' + toSpokenMath(inner, lang, ops) + ' ';
    });

    // Scientific notation: 3.2 × 10^4, 3.2 * 10^{4}, 3.2e4, 4.5 × 10^-3
    function speakSciPair(mant, expRaw) {
      var expClean = String(expRaw || '').replace(/\u2212/g, '-').replace(/^\+/, '').trim();
      if (lang === 'en') {
        return ' ' + spokenSciNumberEn(mant) + ' ' + ops.times + ' ten ' + spokenSciExpEn(expClean) + ' ';
      }
      var mClean = String(mant || '').replace(/\u2212/g, '-').trim();
      var mOut = mClean.charAt(0) === '-' ? (ops.negative + ' ' + mClean.slice(1)) : mClean;
      var eOut = expClean.charAt(0) === '-' ? (ops.negative + ' ' + expClean.slice(1)) : expClean;
      return ' ' + mOut + ' ' + ops.times + ' 10 ' + ops.to_the_power_of + ' ' + eOut + ' ';
    }
    s = s.replace(/(^|[^A-Za-z0-9.])([+\-\u2212]?\d+(?:\.\d+)?)\s*(?:\u00D7|\u00B7|\*)\s*10\s*\^\s*(?:\{\s*([+\-\u2212]?\d+)\s*\}|([+\-\u2212]?\d+))(?![A-Za-z0-9])/g, function (_, pre, mant, e1, e2) {
      return pre + speakSciPair(mant, e1 != null ? e1 : e2);
    });
    s = s.replace(/(^|[^A-Za-z0-9.])([+\-\u2212]?\d+(?:\.\d+)?)[eE]([+-]?\d+)(?![A-Za-z0-9.])/g, function (_, pre, mant, exp) {
      return pre + speakSciPair(mant, exp);
    });

    // Ratios: tight 3:4 / 2:3:4 or symmetric 3 : 4 / 2 : 3 : 4 (skip prose colons like "Divide by 4: 140", zero-padded clock times 3:05 / 12:00 / 1:02:03, and am/pm times)
    s = s.replace(/(^|[^0-9:])(\d{1,4})\s+:\s+(0|[1-9]\d{0,3})\s+:\s+(0|[1-9]\d{0,3})(?!\d|\s*(?:a\.?m\.?|p\.?m\.?)|:)/gi, '$1$2 ' + ops.to + ' $3 ' + ops.to + ' $4');
    s = s.replace(/(^|[^0-9:])(\d{1,4}):(0|[1-9]\d{0,3}):(0|[1-9]\d{0,3})(?!\d|\s*(?:a\.?m\.?|p\.?m\.?)|:)/gi, '$1$2 ' + ops.to + ' $3 ' + ops.to + ' $4');
    s = s.replace(/(^|[^0-9:])(\d{1,4})\s+:\s+(0|[1-9]\d{0,3})(?!\d|\s*(?:a\.?m\.?|p\.?m\.?)|:)/gi, '$1$2 ' + ops.to + ' $3');
    s = s.replace(/(^|[^0-9:])(\d{1,4}):(0|[1-9]\d{0,3})(?!\d|\s*(?:a\.?m\.?|p\.?m\.?)|:)/gi, '$1$2 ' + ops.to + ' $3');

    // Normalize arrows and ASCII multi-character comparisons early
    s = s.replace(/\s*(?:->|\u2192)\s*/g, ' to ');
    s = s.replace(/<=/g, ' \u2264 ').replace(/>=/g, ' \u2265 ').replace(/!=/g, ' \u2260 ');

    // Unary negative vs binary minus (before operator words expand)
    s = s.replace(/(^|[(=+:,;\u00D7\u00B7\u00F7\u2264\u2265\u2260<>]\s*)[-\u2212]\s*(\d|[A-Za-z](?![A-Za-z]))/g, '$1 ' + ops.negative + ' $2');
    s = s.replace(/(\s+)[-\u2212](\d|[A-Za-z](?![A-Za-z]))/g, '$1' + ops.negative + ' $2');
    s = s.replace(/([A-Za-z0-9)\]}])\s*\u2212\s*([A-Za-z0-9(\u221A])/g, '$1 ' + ops.minus + ' $2');
    s = s.replace(/(\d|[)\]}])\s*-\s*([A-Za-z0-9(\u221A])/g, '$1 ' + ops.minus + ' $2');
    s = s.replace(/([A-Za-z0-9)\]}])\s+-\s+([A-Za-z0-9(\u221A])/g, '$1 ' + ops.minus + ' $2');
    s = s.replace(/(^|[^A-Za-z])([A-Za-z])-(\d)/g, '$1$2 ' + ops.minus + ' $3');

    // Exponents (superscripts normalized to ^{...} by preserveScripts)
    s = s.replace(/\^\s*\{\s*2\s*\}|\^2(?![A-Za-z0-9])/g, ' ' + ops.squared + ' ')
      .replace(/\^\s*\{\s*3\s*\}|\^3(?![A-Za-z0-9])/g, ' ' + ops.cubed + ' ')
      .replace(/\^\s*\{([^}]+)\}/g, function (_, exp) {
        return ' ' + ops.to_the_power_of + ' ' + exp.replace(/^[-\u2212]\s*/, ops.negative + ' ') + ' ';
      })
      .replace(/\^([+-]?[A-Za-z0-9]+)/g, function (_, exp) {
        return ' ' + ops.to_the_power_of + ' ' + exp.replace(/^[-\u2212]\s*/, ops.negative + ' ') + ' ';
      });

    // Subscripts (read cleanly without raw underscore)
    s = s.replace(/_\s*\{([^}]+)\}/g, ' sub $1 ').replace(/_([A-Za-z0-9]+)/g, ' sub $1 ');

    // Square roots: √(expr) or √16
    s = s.replace(/\u221A\s*\(([^)]+)\)/g, ' ' + ops.square_root + ' $1 ')
      .replace(/\u221A\s*([A-Za-z0-9.]+)/g, ' ' + ops.square_root + ' $1 ');

    // Implicit algebraic coefficients (e.g., 2x -> "two x" in EN, "2 x" in other langs)
    s = s.replace(/(^|[^A-Za-z0-9.])(\d+)([xyznabckpq])(?![A-Za-z0-9])/g, function (_, pre, num, v) {
      var spokenNum = (lang === 'en' && SMALL_COEFF_EN[num]) ? SMALL_COEFF_EN[num] : num;
      return pre + spokenNum + ' ' + v;
    });

    // Mixed numbers & fractions (skip dates like 12/25/2026)
    s = s.replace(/\b(\d+)\s+(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9/])/g, function (_, w, n, d) {
      var key = n + '/' + d;
      var fracTxt = (useEnFracWords && EN_FRAC_WORDS[key]) ? EN_FRAC_WORDS[key] : (n + ' ' + ops.over + ' ' + d);
      return w + ' ' + ops.and + ' ' + fracTxt;
    });
    s = s.replace(/(^|[^0-9/])(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9/])/g, function (_, pre, n, d) {
      var key = n + '/' + d;
      var fracTxt = (useEnFracWords && EN_FRAC_WORDS[key]) ? EN_FRAC_WORDS[key] : (n + ' ' + ops.over + ' ' + d);
      return pre + fracTxt;
    });
    // Algebraic fractions like x/3 or (x+1)/2
    s = s.replace(/([A-Za-z)])\s*\/\s*([A-Za-z0-9(])/g, '$1 ' + ops.over + ' $2');

    // Expand remaining math operators
    s = s.replace(/\u2264/g, ' ' + ops.less_or_equal + ' ')
      .replace(/\u2265/g, ' ' + ops.greater_or_equal + ' ')
      .replace(/\u2260/g, ' ' + ops.not_equal + ' ')
      .replace(/\u00B1/g, ' ' + ops.plus_or_minus + ' ')
      .replace(/\u221A/g, ' ' + ops.square_root + ' ')
      .replace(/\u03C0/g, ' ' + ops.pi + ' ')
      .replace(/\u00D7|\u00B7/g, ' ' + ops.times + ' ')
      .replace(/\u00F7/g, ' ' + ops.divided_by + ' ')
      .replace(/\+/g, ' ' + ops.plus + ' ')
      .replace(/=/g, ' ' + ops.equals + ' ')
      .replace(/\u2212/g, ' ' + ops.minus + ' ')
      .replace(/%/g, ' ' + ops.percent + ' ')
      .replace(/</g, ' ' + ops.less_than + ' ')
      .replace(/>/g, ' ' + ops.greater_than + ' ');

    return s.replace(/\s+/g, ' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').replace(/\s+([.,?!;:])/g, '$1').trim();
  }

  function hasMathNotation(exprText) {
    var s = String(exprText == null ? '' : exprText);
    if (!s) return false;
    return /\\(?:d|t)?frac|\\sqrt|\\times|\\div|\\pm|\\[lg]eq?|\\neq?|\^|_(?:\{|\d)|\u221A|\u2212|\u2264|\u2265|\u2260|\u00B2|\u00B3|\u2070|\u00B9|\u2074|\u2075|\u2076|\u2077|\u2078|\u2079|<=|>=|!=|(?:^|[^0-9/])\d{1,3}\s*\/\s*\d{1,3}(?![0-9/])|\|[^\s|](?:[^|\n]{0,46}[^\s|])?\||(?:^|[^A-Za-z0-9.])\d+(?:\.\d+)?[eE][+-]?\d+(?![A-Za-z0-9.])/.test(s);
  }

  function prepareVisualMathSource(raw) {
    var s = normalizeLatexSymbols(raw);
    s = preserveScripts(s);
    // Scientific E-notation -> visual "a × 10^{n}"
    s = s.replace(/(^|[^A-Za-z0-9.])([+\-\u2212]?\d+(?:\.\d+)?)[eE]([+-]?\d+)(?![A-Za-z0-9.])/g, function (_, pre, mant, exp) {
      var cleanExp = exp.replace(/^\+/, '');
      return pre + mant + ' \u00D7 10^{' + cleanExp + '}';
    });
    s = s.replace(/->/g, '\u2192').replace(/<=/g, '\u2264').replace(/>=/g, '\u2265').replace(/!=/g, '\u2260');
    // Typographic minus for unary negatives and math binary minus (preserving English hyphens like two-step)
    s = s.replace(/(^|[(=+:,;\u00D7\u00B7\u00F7\u2264\u2265\u2260<>]\s*|\s+)-(\d|[A-Za-z](?![A-Za-z]))/g, '$1\u2212$2');
    s = s.replace(/(\d|[)\]}])\s+-\s+([A-Za-z0-9(\u221A\\])/g, '$1 \u2212 $2');
    s = s.replace(/([A-Za-z0-9)\]}])\s+-\s+([A-Za-z0-9(\u221A\\])/g, '$1 \u2212 $2');
    return s;
  }

  function appendVisualTokensDom(doc, parent, rawSrc, opts) {
    var src = String(rawSrc == null ? '' : rawSrc);
    var plainFracs = !!(opts && opts.plainFractions);
    var i = 0;
    var buf = '';
    function flush() {
      if (buf) {
        parent.appendChild(doc.createTextNode(buf));
        buf = '';
      }
    }
    while (i < src.length) {
      var ch = src.charAt(i);
      if (ch === '\\') {
        var fm = /^\\(?:d|t)?frac\b/.exec(src.slice(i));
        if (fm) {
          var g1 = readBraced(src, i + fm[0].length);
          var g2 = g1 ? readBraced(src, g1.end) : null;
          if (g1 && g2) {
            flush();
            var frac = doc.createElement('span');
            frac.className = 'am-frac';
            var numEl = doc.createElement('span');
            numEl.className = 'am-frac-num';
            appendVisualTokensDom(doc, numEl, g1.inner.trim(), opts);
            var denEl = doc.createElement('span');
            denEl.className = 'am-frac-den';
            appendVisualTokensDom(doc, denEl, g2.inner.trim(), opts);
            frac.appendChild(numEl);
            frac.appendChild(denEl);
            parent.appendChild(frac);
            i = g2.end;
            continue;
          }
        }
        var rm = /^\\sqrt\b/.exec(src.slice(i));
        if (rm) {
          var rg = readBraced(src, i + rm[0].length);
          if (rg) {
            flush();
            var sq = doc.createElement('span');
            sq.className = 'am-sqrt';
            var sqSign = doc.createElement('span');
            sqSign.className = 'am-sqrt-sign';
            sqSign.appendChild(doc.createTextNode('\u221A'));
            var sqRad = doc.createElement('span');
            sqRad.className = 'am-sqrt-rad';
            appendVisualTokensDom(doc, sqRad, rg.inner.trim(), opts);
            sq.appendChild(sqSign);
            sq.appendChild(sqRad);
            parent.appendChild(sq);
            i = rg.end;
            continue;
          }
        }
      }
      if (ch === '\u221A') {
        var afterRoot = i + 1;
        while (afterRoot < src.length && src.charAt(afterRoot) === ' ') afterRoot++;
        var radInner = '';
        var nextAfter = afterRoot;
        var pg = readParenGroup(src, afterRoot);
        if (pg) {
          radInner = pg.inner.trim();
          nextAfter = pg.end;
        } else {
          var rtm = /^([A-Za-z0-9.]+)/.exec(src.slice(afterRoot));
          if (rtm) {
            radInner = rtm[1];
            nextAfter = afterRoot + rtm[0].length;
          }
        }
        if (radInner) {
          flush();
          var sq2 = doc.createElement('span');
          sq2.className = 'am-sqrt';
          var sq2Sign = doc.createElement('span');
          sq2Sign.className = 'am-sqrt-sign';
          sq2Sign.appendChild(doc.createTextNode('\u221A'));
          var sq2Rad = doc.createElement('span');
          sq2Rad.className = 'am-sqrt-rad';
          appendVisualTokensDom(doc, sq2Rad, radInner, opts);
          sq2.appendChild(sq2Sign);
          sq2.appendChild(sq2Rad);
          parent.appendChild(sq2);
          i = nextAfter;
          continue;
        }
      }
      if (ch === '|') {
        var absM = /^\|([^\s|](?:[^|\n]{0,46}[^\s|])?)\|/.exec(src.slice(i));
        if (absM) {
          flush();
          var absEl = doc.createElement('span');
          absEl.className = 'am-abs';
          var barL = doc.createElement('span');
          barL.className = 'am-abs-bar';
          barL.appendChild(doc.createTextNode('|'));
          absEl.appendChild(barL);
          appendVisualTokensDom(doc, absEl, absM[1], opts);
          var barR = doc.createElement('span');
          barR.className = 'am-abs-bar';
          barR.appendChild(doc.createTextNode('|'));
          absEl.appendChild(barR);
          parent.appendChild(absEl);
          i += absM[0].length;
          continue;
        }
      }
      if (ch === '^' || ch === '_') {
        var nx = i + 1;
        var scVal = '';
        if (src.charAt(nx) === '{') {
          var sg = readBraced(src, nx);
          if (sg) { scVal = sg.inner.trim(); nx = sg.end; }
        } else {
          var sm = /^([+\-\u2212]?[A-Za-z0-9]+)/.exec(src.slice(nx));
          if (sm) { scVal = sm[1]; nx += sm[0].length; }
        }
        if (scVal) {
          flush();
          var scEl = doc.createElement(ch === '^' ? 'sup' : 'sub');
          scEl.className = ch === '^' ? 'am-sup' : 'am-sub';
          appendVisualTokensDom(doc, scEl, scVal.replace(/^-/, '\u2212'), opts);
          parent.appendChild(scEl);
          i = nx;
          continue;
        }
      }
      if (!plainFracs && /\d/.test(ch) && (i === 0 || !/[A-Za-z0-9./]/.test(src.charAt(i - 1)))) {
        var nf = /^(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9/])/.exec(src.slice(i));
        if (nf) {
          flush();
          var nfEl = doc.createElement('span');
          nfEl.className = 'am-frac';
          var nfNum = doc.createElement('span');
          nfNum.className = 'am-frac-num';
          nfNum.appendChild(doc.createTextNode(nf[1]));
          var nfDen = doc.createElement('span');
          nfDen.className = 'am-frac-den';
          nfDen.appendChild(doc.createTextNode(nf[2]));
          nfEl.appendChild(nfNum);
          nfEl.appendChild(nfDen);
          parent.appendChild(nfEl);
          i += nf[0].length;
          continue;
        }
      }
      buf += ch;
      i++;
    }
    flush();
  }

  function renderMathNodes(doc, exprText, opts) {
    var d = doc || (typeof document !== 'undefined' ? document : null);
    if (!d || typeof d.createElement !== 'function') return null;
    var o = opts && typeof opts === 'object' ? opts : {};
    var raw = String(exprText == null ? '' : exprText);
    var wrap = d.createElement('span');
    var cls = 'am-math';
    if (o.display) cls += ' am-math-display';
    if (typeof o.className === 'string' && o.className.trim()) cls += ' ' + o.className.trim();
    wrap.className = cls;
    wrap.setAttribute('role', 'text');
    var spoken = toSpokenMath(raw, o.lang, o.stationBilingual);
    wrap.setAttribute('aria-label', spoken || raw);
    var vis = d.createElement('span');
    vis.className = 'am-math-vis';
    vis.setAttribute('aria-hidden', 'true');
    appendVisualTokensDom(d, vis, prepareVisualMathSource(raw), o);
    wrap.appendChild(vis);
    return wrap;
  }

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderVisualTokensHtml(rawSrc, opts) {
    var src = String(rawSrc == null ? '' : rawSrc);
    var plainFracs = !!(opts && opts.plainFractions);
    var i = 0;
    var out = '';
    while (i < src.length) {
      var ch = src.charAt(i);
      if (ch === '\\') {
        var fm = /^\\(?:d|t)?frac\b/.exec(src.slice(i));
        if (fm) {
          var g1 = readBraced(src, i + fm[0].length);
          var g2 = g1 ? readBraced(src, g1.end) : null;
          if (g1 && g2) {
            out += '<span class="am-frac"><span class="am-frac-num">' + renderVisualTokensHtml(g1.inner.trim(), opts) +
              '</span><span class="am-frac-den">' + renderVisualTokensHtml(g2.inner.trim(), opts) + '</span></span>';
            i = g2.end;
            continue;
          }
        }
        var rm = /^\\sqrt\b/.exec(src.slice(i));
        if (rm) {
          var rg = readBraced(src, i + rm[0].length);
          if (rg) {
            out += '<span class="am-sqrt"><span class="am-sqrt-sign">\u221A</span><span class="am-sqrt-rad">' +
              renderVisualTokensHtml(rg.inner.trim(), opts) + '</span></span>';
            i = rg.end;
            continue;
          }
        }
      }
      if (ch === '\u221A') {
        var afterRoot = i + 1;
        while (afterRoot < src.length && src.charAt(afterRoot) === ' ') afterRoot++;
        var radInner = '';
        var nextAfter = afterRoot;
        var pg = readParenGroup(src, afterRoot);
        if (pg) {
          radInner = pg.inner.trim();
          nextAfter = pg.end;
        } else {
          var rtm = /^([A-Za-z0-9.]+)/.exec(src.slice(afterRoot));
          if (rtm) {
            radInner = rtm[1];
            nextAfter = afterRoot + rtm[0].length;
          }
        }
        if (radInner) {
          out += '<span class="am-sqrt"><span class="am-sqrt-sign">\u221A</span><span class="am-sqrt-rad">' +
            renderVisualTokensHtml(radInner, opts) + '</span></span>';
          i = nextAfter;
          continue;
        }
      }
      if (ch === '|') {
        var absH = /^\|([^\s|](?:[^|\n]{0,46}[^\s|])?)\|/.exec(src.slice(i));
        if (absH) {
          out += '<span class="am-abs"><span class="am-abs-bar">|</span>' +
            renderVisualTokensHtml(absH[1], opts) + '<span class="am-abs-bar">|</span></span>';
          i += absH[0].length;
          continue;
        }
      }
      if (ch === '^' || ch === '_') {
        var nx = i + 1;
        var scVal = '';
        if (src.charAt(nx) === '{') {
          var sg = readBraced(src, nx);
          if (sg) { scVal = sg.inner.trim(); nx = sg.end; }
        } else {
          var sm = /^([+\-\u2212]?[A-Za-z0-9]+)/.exec(src.slice(nx));
          if (sm) { scVal = sm[1]; nx += sm[0].length; }
        }
        if (scVal) {
          var tag = ch === '^' ? 'sup' : 'sub';
          var cls = ch === '^' ? 'am-sup' : 'am-sub';
          out += '<' + tag + ' class="' + cls + '">' + renderVisualTokensHtml(scVal.replace(/^-/, '\u2212'), opts) + '</' + tag + '>';
          i = nx;
          continue;
        }
      }
      if (!plainFracs && /\d/.test(ch) && (i === 0 || !/[A-Za-z0-9./]/.test(src.charAt(i - 1)))) {
        var nf = /^(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9/])/.exec(src.slice(i));
        if (nf) {
          out += '<span class="am-frac"><span class="am-frac-num">' + escHtml(nf[1]) +
            '</span><span class="am-frac-den">' + escHtml(nf[2]) + '</span></span>';
          i += nf[0].length;
          continue;
        }
      }
      out += escHtml(ch);
      i++;
    }
    return out;
  }

  function renderMathHtml(exprText, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var raw = String(exprText == null ? '' : exprText);
    var cls = 'am-math';
    if (o.display) cls += ' am-math-display';
    if (typeof o.className === 'string' && o.className.trim()) cls += ' ' + o.className.trim();
    var spoken = toSpokenMath(raw, o.lang, o.stationBilingual);
    return '<span class="' + escHtml(cls) + '" role="text" aria-label="' + escHtml(spoken || raw) + '">' +
      '<span class="am-math-vis" aria-hidden="true">' + renderVisualTokensHtml(prepareVisualMathSource(raw), o) + '</span></span>';
  }

  // ---------------------------------------------------------------------------
  // Canonical Conservative Mathematical Equivalence
  // ---------------------------------------------------------------------------
  function gcdInt(a, b) {
    var x = Math.abs(a);
    var y = Math.abs(b);
    while (y !== 0) {
      var t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function normRational(num, den) {
    if (!isFinite(num) || !isFinite(den) || den === 0) return null;
    if (den < 0) { num = -num; den = -den; }
    if (num === 0) return { n: 0, d: 1 };
    var g = gcdInt(num, den);
    return { n: num / g, d: den / g };
  }

  function addRational(a, b) {
    return normRational(a.n * b.d + b.n * a.d, a.d * b.d);
  }

  function parseDecimalRational(raw, allowEuroComma) {
    var s = String(raw == null ? '' : raw).replace(/\u2212/g, '-').trim();
    if (!s || s.length > 60) return null;
    if (allowEuroComma && /^[+-]?\d+,\d{1,2}$/.test(s)) {
      s = s.replace(',', '.');
    }
    var m = /^([+-]?)\s*(?:(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d*))?|\.(\d+))$/.exec(s);
    if (!m) return null;
    var ip = (m[2] || '0').replace(/,/g, '');
    var fp = m[3] !== undefined ? m[3] : (m[4] || '');
    if (ip.length + fp.length > 12) return null;
    var den = Math.pow(10, fp.length);
    var sg = m[1] === '-' ? -1 : 1;
    return normRational(sg * Number((ip + fp) || '0'), den);
  }

  function parseScientificNotation(raw) {
    var s = normalizeMathCore(raw);
    if (!s || s.length > 80) return null;
    // Match "3.2 * 10^4", "3.2 x 10^4", "3.2 * 10^{4}", "3.2e4", "3.2e+4", "3.2e-3"
    var m = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*(?:\*|x)\s*10\s*\^\s*(?:\{\s*([+-]?\d+)\s*\}|([+-]?\d+))$/.exec(s);
    var mantStr = '';
    var expVal = 0;
    if (m) {
      mantStr = m[1];
      expVal = Number(m[2] != null ? m[2] : m[3]);
    } else {
      var em = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+))e([+-]?\d+)$/.exec(s);
      if (em) {
        mantStr = em[1];
        expVal = Number(em[2]);
      } else {
        var dec = parseDecimalRational(s, false);
        if (!dec) return null;
        if (dec.n === 0) return { sign: 0, digits: '0', exp: 0, rat: { n: 0, d: 1 } };
        var cleanD = s.replace(/,/g, '');
        var dm = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(cleanD);
        if (!dm) return null;
        mantStr = cleanD;
        expVal = 0;
      }
    }
    if (!isFinite(expVal) || Math.abs(expVal) > 300) return null;
    var mClean = mantStr.replace(/\s+/g, '');
    var sign = 1;
    if (mClean.charAt(0) === '-') { sign = -1; mClean = mClean.slice(1); }
    else if (mClean.charAt(0) === '+') { mClean = mClean.slice(1); }
    var dot = mClean.indexOf('.');
    var intPart = dot >= 0 ? mClean.slice(0, dot) : mClean;
    var fracPart = dot >= 0 ? mClean.slice(dot + 1) : '';
    var allDigits = intPart + fracPart;
    if (!allDigits || !/^\d+$/.test(allDigits)) return null;
    var firstNz = allDigits.search(/[1-9]/);
    if (firstNz < 0) return { sign: 0, digits: '0', exp: 0, rat: { n: 0, d: 1 } };
    var trimmedDigits = allDigits.slice(firstNz).replace(/0+$/, '');
    var normExp = (intPart.length - firstNz - 1) + expVal;
    var rat = null;
    if (Math.abs(normExp) <= 9 && trimmedDigits.length <= 10) {
      var shift = normExp - (trimmedDigits.length - 1);
      var intVal = sign * Number(trimmedDigits);
      if (shift >= 0 && shift <= 9) rat = normRational(intVal * Math.pow(10, shift), 1);
      else if (shift < 0 && -shift <= 9) rat = normRational(intVal, Math.pow(10, -shift));
    }
    return { sign: sign, digits: trimmedDigits, exp: normExp, rat: rat };
  }

  function areScientificEqual(aRaw, bRaw) {
    var sa = parseScientificNotation(aRaw);
    var sb = parseScientificNotation(bRaw);
    if (!sa || !sb) return false;
    if (sa.sign === 0 && sb.sign === 0) return true;
    return sa.sign === sb.sign && sa.digits === sb.digits && sa.exp === sb.exp;
  }

  function parseRatio(raw, allowSlash) {
    var s = normalizeMathCore(raw);
    if (!s || s.length > 80) return null;
    if (/\b(?:a\.?m\.?|p\.?m\.?)\b/.test(s)) return null;
    var parts = null;
    if (s.indexOf(':') >= 0) {
      parts = s.split(':');
    } else if (/\s+to\s+/.test(s)) {
      parts = s.split(/\s+to\s+/);
    } else if (allowSlash && s.indexOf('/') >= 0) {
      parts = s.split('/');
    }
    if (!parts || parts.length < 2 || parts.length > 4) return null;
    var rats = [];
    for (var i = 0; i < parts.length; i++) {
      var r = parseMathRational(parts[i], false);
      if (!r || r.n < 0) return null;
      rats.push(r);
    }
    var hasNonZero = rats.some(function (r) { return r.n > 0; });
    if (!hasNonZero) return null;
    return rats;
  }

  function areRatiosEqual(aRaw, bRaw, allowSlash) {
    var ra = parseRatio(aRaw, allowSlash);
    var rb = parseRatio(bRaw, allowSlash);
    if (!ra || !rb || ra.length !== rb.length) return false;
    var baseIdx = -1;
    for (var k = 0; k < ra.length; k++) {
      if (ra[k].n !== 0 || rb[k].n !== 0) {
        if (ra[k].n === 0 || rb[k].n === 0) return false;
        baseIdx = k;
        break;
      }
    }
    if (baseIdx < 0) return false;
    for (var i = 0; i < ra.length; i++) {
      var lhs = normRational(ra[i].n * ra[baseIdx].d, ra[i].d * ra[baseIdx].n);
      var rhs = normRational(rb[i].n * rb[baseIdx].d, rb[i].d * rb[baseIdx].n);
      if (!lhs || !rhs || lhs.n !== rhs.n || lhs.d !== rhs.d) return false;
    }
    return true;
  }

  function evalAbsNumeric(raw) {
    var s = normalizeMathCore(raw);
    if (!s || s.indexOf('|') < 0) return null;
    var m = /^([+-]?)\s*\|\s*([^|]+?)\s*\|$/.exec(s);
    if (!m) return null;
    var inner = m[2].trim();
    var r = parseMathRational(inner, false);
    if (!r) {
      var p = parsePolynomialTerms(inner);
      if (p && !/[a-z]/.test(p.canonical)) r = parseMathRational(p.canonical, false);
    }
    if (!r) return null;
    var absR = normRational(Math.abs(r.n), r.d);
    if (!absR) return null;
    return m[1] === '-' ? normRational(-absR.n, absR.d) : absR;
  }

  function parseSingleAbsExpr(raw) {
    var s = normalizeMathCore(raw);
    var m = /^([+-]?)\s*\|\s*([^|]+?)\s*\|$/.exec(s);
    if (!m) return null;
    return { sign: m[1] === '-' ? -1 : 1, inner: m[2].trim() };
  }

  function negatePolyMap(poly) {
    if (!poly || !poly.map) return null;
    var out = Object.create(null);
    Object.keys(poly.map).forEach(function (k) {
      out[k] = normRational(-poly.map[k].n, poly.map[k].d);
    });
    var keys = Object.keys(out).filter(function (k) { return out[k] && out[k].n !== 0; }).sort();
    var parts = keys.map(function (k) {
      var c = out[k];
      return (c.d === 1 ? String(c.n) : (c.n + '/' + c.d)) + (k ? ('*' + k) : '');
    });
    return parts.length ? parts.join('+') : '0';
  }

  function parseMathRational(raw, allowEuroComma) {
    var s = String(raw == null ? '' : raw)
      .replace(/[\u2212\u2013\u2014]/g, '-')
      .replace(/\u2044/g, '/')
      .trim();
    if (!s || s.length > 80) return null;
    var pm = /^(.+?)\s*%$/.exec(s);
    if (pm) {
      var b = parseDecimalRational(pm[1], allowEuroComma);
      return b ? normRational(b.n, b.d * 100) : null;
    }
    var mm = /^([+-]?)\s*(\d{1,3}(?:,\d{3})+|\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (mm) {
      var w = Number(mm[2].replace(/,/g, ''));
      var mn = Number(mm[3]);
      var md = Number(mm[4]);
      if (!md || mn >= md) return null;
      var sg = mm[1] === '-' ? -1 : 1;
      return normRational(sg * (w * md + mn), md);
    }
    var ps = s.split('/');
    if (ps.length === 1) return parseDecimalRational(s, allowEuroComma);
    if (ps.length !== 2) return null;
    var rn = parseDecimalRational(ps[0], allowEuroComma);
    var rd = parseDecimalRational(ps[1], allowEuroComma);
    if (!rn || !rd || rd.n === 0) return null;
    return normRational(rn.n * rd.d, rn.d * rd.n);
  }

  function normalizeMathCore(raw) {
    var s = preserveScripts(raw);
    try { s = s.normalize('NFKC'); } catch (_) {}
    s = s.replace(/[\u2212\u2013\u2014]/g, '-')
      .replace(/\u2044/g, '/')
      .replace(/[\u00D7\u00B7\u22C5]/g, '*')
      .replace(/\u00F7/g, '/')
      .replace(/\\times\b|\\cdot\b/g, '*')
      .replace(/\\div\b/g, '/')
      .replace(/\\leq?\b/g, '<=')
      .replace(/\\geq?\b/g, '>=')
      .replace(/\\neq?\b/g, '!=')
      .replace(/\u2264/g, '<=')
      .replace(/\u2265/g, '>=')
      .replace(/\u2260/g, '!=')
      .trim();
    s = stripLatexDelimiters(s).trim();
    s = s.replace(/\\%/g, '%')
      .replace(/\\(?:d|t)?frac\s*\{\s*([+-]?[0-9.,]+)\s*\}\s*\{\s*([+-]?[0-9.,]+)\s*\}/gi, function (_, n, d, off, all) {
        var prev = all.slice(0, off).trim();
        return (prev && /\d$/.test(prev)) ? (' ' + n + '/' + d) : (n + '/' + d);
      });
    return s.replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function compactOps(s) {
    return String(s || '')
      .replace(/([_^])\s*\{\s*([a-z0-9])\s*\}/g, '$1$2')
      .replace(/\s*([-+*\/^=<>()[\],!])\s*/g, '$1');
  }

  function stripCurrency(s) {
    var m = /^\$\s*([+-]?\s*(?:\d[\d,]*(?:\.\d*)?|\.\d+))$/.exec(s);
    return m ? m[1].trim() : s;
  }

  function parsePolynomialTerms(rawExpr) {
    var s = compactOps(normalizeMathCore(rawExpr)).replace(/\*/g, '');
    // Unwrap pure rational-coefficient parens such as (1/2)x or (-3/4)x without touching binomial factors like (x+3)
    s = s.replace(/(^|[+-])\((\d+(?:\.\d+)?\/\d+)\)(?=[a-z]|$|[+-])/g, '$1$2');
    s = s.replace(/^\(([+-]\d+(?:\.\d+)?\/\d+)\)(?=[a-z]|$|[+-])/g, '$1');
    s = s.replace(/\+\((-\d+(?:\.\d+)?\/\d+)\)(?=[a-z]|$|[+-])/g, '$1');
    if (!s || /[()=<>!,\[\]]/.test(s)) return null;
    // Split on binary + or - not immediately after ^
    var terms = [];
    var cur = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if ((ch === '+' || ch === '-') && i > 0 && s.charAt(i - 1) !== '^') {
        if (cur) terms.push(cur);
        cur = ch;
      } else {
        cur += ch;
      }
    }
    if (cur) terms.push(cur);
    if (!terms.length || terms.length > 16) return null;

    var map = Object.create(null);
    var nonZeroRaw = 0;
    for (var ti = 0; ti < terms.length; ti++) {
      var tm = /^([+-]?(?:\d+(?:\.\d+)?(?:\/\d+)?|\.\d+)?)((?:[a-z](?:\^(?:\{\d+\}|\d+))?)*)$/.exec(terms[ti]);
      if (!tm) return null;
      var cStr = tm[1];
      var vStr = tm[2];
      if (!cStr && !vStr) return null;
      var coeff;
      if (!cStr || cStr === '+') coeff = { n: 1, d: 1 };
      else if (cStr === '-') coeff = { n: -1, d: 1 };
      else coeff = parseMathRational(cStr, false);
      if (!coeff) return null;
      if (coeff.n !== 0) nonZeroRaw++;

      var vCounts = Object.create(null);
      var vmRe = /([a-z])(?:\^(?:\{(\d+)\}|(\d+)))?/g;
      var vm;
      while ((vm = vmRe.exec(vStr)) !== null) {
        var vn = vm[1];
        var vp = vm[2] || vm[3] ? Number(vm[2] || vm[3]) : 1;
        if (!isFinite(vp) || vp < 0 || vp > 20) return null;
        vCounts[vn] = (vCounts[vn] || 0) + vp;
      }
      var vKeys = Object.keys(vCounts).sort();
      var sig = vKeys.map(function (vk) { return vCounts[vk] === 1 ? vk : (vk + '^' + vCounts[vk]); }).join('*');
      map[sig] = map[sig] ? addRational(map[sig], coeff) : coeff;
      if (!map[sig]) return null;
    }
    var finalKeys = Object.keys(map).filter(function (k) { return map[k] && map[k].n !== 0; }).sort();
    var parts = finalKeys.map(function (k) {
      var c = map[k];
      return (c.d === 1 ? String(c.n) : (c.n + '/' + c.d)) + (k ? ('*' + k) : '');
    });
    return {
      canonical: parts.length ? parts.join('+') : '0',
      map: map,
      keys: finalKeys,
      termCount: nonZeroRaw,
      reducedCount: finalKeys.length
    };
  }

  function areLinearEquationsEquivalent(al, ar, el, er) {
    var pal = parsePolynomialTerms(al);
    var par = parsePolynomialTerms(ar);
    var pel = parsePolynomialTerms(el);
    var per = parsePolynomialTerms(er);
    if (!pal || !par || !pel || !per) return false;
    if (pal.termCount > pal.reducedCount || par.termCount > par.reducedCount) return false;
    function diffPoly(p1, p2) {
      var out = Object.create(null);
      p1.keys.forEach(function (k) { out[k] = p1.map[k]; });
      p2.keys.forEach(function (k) {
        var neg = normRational(-p2.map[k].n, p2.map[k].d);
        out[k] = out[k] ? addRational(out[k], neg) : neg;
      });
      var keys = Object.keys(out).filter(function (k) { return out[k] && out[k].n !== 0; }).sort();
      return { map: out, keys: keys };
    }
    var da = diffPoly(pal, par);
    var de = diffPoly(pel, per);
    if (!da.keys.length && !de.keys.length) return true;
    if (da.keys.length !== de.keys.length) return false;
    for (var i = 0; i < da.keys.length; i++) {
      if (da.keys[i] !== de.keys[i]) return false;
    }
    var k0 = da.keys[0];
    var scale = normRational(da.map[k0].n * de.map[k0].d, da.map[k0].d * de.map[k0].n);
    if (!scale || scale.n === 0) return false;
    for (var j = 1; j < da.keys.length; j++) {
      var kj = da.keys[j];
      var expectedCoeff = normRational(de.map[kj].n * scale.n, de.map[kj].d * scale.d);
      if (!expectedCoeff || expectedCoeff.n !== da.map[kj].n || expectedCoeff.d !== da.map[kj].d) return false;
    }
    return true;
  }

  function splitFactorProduct(rawExpr) {
    var s = compactOps(normalizeMathCore(rawExpr));
    if (!s || s.indexOf('(') < 0) return null;
    var i = 0;
    var factors = [];
    // Optional leading scalar or monomial factor like 2(x+3) or -3x(x+1)
    var leadEnd = s.indexOf('(');
    if (leadEnd > 0) {
      var lead = s.slice(0, leadEnd).replace(/\*$/, '');
      if (!lead || !/^[+-]?(?:\d+(?:\.\d+)?(?:\/\d+)?)?(?:[a-z](?:\^\d+)?)?$/.test(lead)) return null;
      var lp = parsePolynomialTerms(lead);
      if (!lp) return null;
      factors.push('L:' + lp.canonical);
      i = leadEnd;
    }
    while (i < s.length) {
      if (s.charAt(i) === '*') { i++; continue; }
      if (s.charAt(i) !== '(') return null;
      var pg = readParenGroup(s, i);
      if (!pg) return null;
      var fp = parsePolynomialTerms(pg.inner);
      if (!fp || fp.termCount > fp.reducedCount) return null;
      var exp = 1;
      var nextIdx = pg.end;
      if (s.charAt(nextIdx) === '^') {
        var em = /^\^(?:\{(\d+)\}|(\d+))/.exec(s.slice(nextIdx));
        if (!em) return null;
        exp = Number(em[1] || em[2]);
        if (!exp || exp > 6) return null;
        nextIdx += em[0].length;
      }
      for (var r = 0; r < exp; r++) factors.push('F:' + fp.canonical);
      i = nextIdx;
    }
    if (!factors.length) return null;
    factors.sort();
    return factors.join('||');
  }

  function areExpressionsEquivalent(a, b) {
    var na = normalizeMathCore(a);
    var nb = normalizeMathCore(b);
    if (!na || !nb) return false;
    if (na === nb || compactOps(na) === compactOps(nb)) return true;

    // Symbolic absolute value |A| === |-A| (e.g., |x - 3| === |3 - x| === |-3 + x|)
    var absA = parseSingleAbsExpr(na);
    var absB = parseSingleAbsExpr(nb);
    if (absA && absB && absA.sign === absB.sign) {
      if (areExpressionsEquivalent(absA.inner, absB.inner)) return true;
      var pAbsA = parsePolynomialTerms(absA.inner);
      var pAbsB = parsePolynomialTerms(absB.inner);
      if (pAbsA && pAbsB && pAbsA.termCount <= Math.max(pAbsB.termCount, pAbsB.reducedCount)) {
        if (pAbsA.canonical === negatePolyMap(pAbsB)) return true;
      }
      return false;
    }
    var absNumA = evalAbsNumeric(na);
    var absNumB = evalAbsNumeric(nb);
    if (absNumA || absNumB) {
      var raAbs = absNumA || parseMathRational(na, false);
      var rbAbs = absNumB || parseMathRational(nb, false);
      if (raAbs && rbAbs) return raAbs.n === rbAbs.n && raAbs.d === rbAbs.d;
    }

    // Factored forms: (x+3)(x+4) == (x+4)(x+3) == (3+x)(4+x), without falsely matching expanded x^2+7x+12
    var fa = splitFactorProduct(na);
    var fb = splitFactorProduct(nb);
    if (fa || fb) {
      return !!(fa && fb && fa === fb);
    }

    // Expanded polynomial sums: 2x+5 == 5+2x, x^2+7x+12 == 12+7x+x^2, while rejecting uncombined 3x+4x for 7x
    var pa = parsePolynomialTerms(na);
    var pb = parsePolynomialTerms(nb);
    if (pa && pb) {
      if (pa.canonical !== pb.canonical) return false;
      return pa.termCount <= Math.max(pb.termCount, pb.reducedCount);
    }
    return false;
  }

  function parseOrderedPair(raw) {
    var s = normalizeMathCore(raw);
    var m = /^\(\s*([^,()]+?)\s*,\s*([^,()]+?)\s*\)$/.exec(s);
    if (!m) m = /^([^,()]+?)\s*,\s*([^,()]+?)$/.exec(s);
    if (!m) return null;
    var x = parseMathRational(m[1], false);
    var y = parseMathRational(m[2], false);
    if (!x || !y) return null;
    return [x, y];
  }

  function parseCompoundInequality(raw) {
    var s = normalizeMathCore(raw);
    var m = /^(.+?)\s*(<=|>=|<|>)\s*([^<>]+?)\s*(<=|>=|<|>)\s*(.+)$/.exec(s);
    if (!m) return null;
    var op1 = m[2], op2 = m[4];
    var isAsc = (op1 === '<' || op1 === '<=') && (op2 === '<' || op2 === '<=');
    var isDesc = (op1 === '>' || op1 === '>=') && (op2 === '>' || op2 === '>=');
    if (!isAsc && !isDesc) return null;
    return { left: m[1].trim(), op1: op1, mid: m[3].trim(), op2: op2, right: m[5].trim() };
  }

  function parseInequality(raw) {
    var s = normalizeMathCore(raw);
    var m = /^([^<>]+?)\s*(<=|>=|<|>)\s*([^<>]+)$/.exec(s);
    if (!m) return null;
    return { lhs: m[1].trim(), op: m[2], rhs: m[3].trim() };
  }

  function flipIneqOp(op) {
    if (op === '<') return '>';
    if (op === '>') return '<';
    if (op === '<=') return '>=';
    if (op === '>=') return '<=';
    return op;
  }

  function parseTimeVal(raw) {
    var s = String(raw == null ? '' : raw).trim().toLowerCase().replace(/\s+/g, ' ');
    var m = /^(\d{1,2})\s*:\s*(\d{1,2})(?:\s*(a\.?m\.?|p\.?m\.?))?$/i.exec(s);
    if (!m) return null;
    var hh = Number(m[1]);
    var mm = Number(m[2]);
    if (hh > 23 || mm > 59) return null;
    var ap = m[3] ? m[3].replace(/\./g, '').toLowerCase() : '';
    return { h: hh, m: mm, ap: ap };
  }

  function normSymbol(raw) {
    var s = normalizeMathCore(raw).replace(/\s+/g, ' ').trim();
    if (s === '<' || s === 'less' || s === 'less than' || s === 'lt') return '<';
    if (s === '>' || s === 'greater' || s === 'greater than' || s === 'gt') return '>';
    if (s === '=' || s === 'equal' || s === 'equals' || s === 'eq') return '=';
    if (s === '<=' || s === 'less than or equal to' || s === 'le') return '<=';
    if (s === '>=' || s === 'greater than or equal to' || s === 'ge') return '>=';
    if (s === '!=' || s === 'not equal' || s === 'ne') return '!=';
    return s;
  }

  function areRationalsOrUnitsEqual(aStr, bStr, allowEuroComma) {
    var sc = stripCurrency(aStr);
    var ec = stripCurrency(bStr);
    var sr = parseMathRational(sc, allowEuroComma);
    var er = parseMathRational(ec, allowEuroComma);
    if (sr && er) return sr.n === er.n && sr.d === er.d;

    var um = /^([+-]?\s*(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?(?:\s+\d+\s*\/\s*\d+|\s*\/\s*[+-]?\d+(?:\.\d*)?)?|[+-]?\.\d+)\s*([a-z]{1,12})$/i;
    var su = um.exec(sc);
    var eu = um.exec(ec);
    if (su && eu && su[2].toLowerCase() === eu[2].toLowerCase()) {
      var sr2 = parseMathRational(su[1], allowEuroComma);
      var er2 = parseMathRational(eu[1], allowEuroComma);
      if (sr2 && er2) return sr2.n === er2.n && sr2.d === er2.d;
    }
    if (eu && sr && !su) {
      var er3 = parseMathRational(eu[1], allowEuroComma);
      if (er3) return sr.n === er3.n && sr.d === er3.d;
    }
    return false;
  }

  function areEquivalent(actual, expected, kind) {
    var k = String((kind && typeof kind === 'object' ? kind.kind : kind) || 'auto').trim().toLowerCase();
    var aRaw = String(actual == null ? '' : actual).trim();
    var eRaw = String(expected == null ? '' : expected).trim();
    if (!aRaw || !eRaw) return false;

    if (k === 'symbol') {
      return normSymbol(aRaw) === normSymbol(eRaw);
    }

    if (k === 'time') {
      var ta = parseTimeVal(aRaw);
      var te = parseTimeVal(eRaw);
      if (ta && te) {
        if (ta.h !== te.h || ta.m !== te.m) return false;
        if (te.ap && ta.ap) return ta.ap === te.ap;
        return !te.ap || ta.ap === te.ap;
      }
      return normalizeMathCore(aRaw) === normalizeMathCore(eRaw);
    }

    if (k === 'ordered_pair') {
      var pa = parseOrderedPair(aRaw);
      var pe = parseOrderedPair(eRaw);
      if (!pa || !pe) return false;
      return pa[0].n === pe[0].n && pa[0].d === pe[0].d && pa[1].n === pe[1].n && pa[1].d === pe[1].d;
    }

    if (k === 'scientific') {
      return areScientificEqual(aRaw, eRaw);
    }

    if (k === 'ratio') {
      return areRatiosEqual(aRaw, eRaw, true);
    }

    if (k === 'inequality' || k === 'compound_inequality') {
      var ca = parseCompoundInequality(aRaw);
      var ce = parseCompoundInequality(eRaw);
      if (ca || ce) {
        if (!ca || !ce) return false;
        if (ca.op1 === ce.op1 && ca.op2 === ce.op2
          && areEquivalent(ca.left, ce.left, 'expression')
          && areEquivalent(ca.mid, ce.mid, 'expression')
          && areEquivalent(ca.right, ce.right, 'expression')) return true;
        if (ca.op1 === flipIneqOp(ce.op2) && ca.op2 === flipIneqOp(ce.op1)
          && areEquivalent(ca.left, ce.right, 'expression')
          && areEquivalent(ca.mid, ce.mid, 'expression')
          && areEquivalent(ca.right, ce.left, 'expression')) return true;
        return false;
      }
      var ia = parseInequality(aRaw);
      var ie = parseInequality(eRaw);
      if (!ia || !ie) return false;
      if (ia.op === ie.op && areEquivalent(ia.lhs, ie.lhs, 'expression') && areEquivalent(ia.rhs, ie.rhs, 'expression')) return true;
      if (ia.op === flipIneqOp(ie.op) && areEquivalent(ia.lhs, ie.rhs, 'expression') && areEquivalent(ia.rhs, ie.lhs, 'expression')) return true;
      return false;
    }

    var aNorm = normalizeMathCore(aRaw);
    var eNorm = normalizeMathCore(eRaw);
    if (!aNorm || !eNorm) return false;

    if (k === 'number' || k === 'fraction' || k === 'decimal' || k === 'mixed' || k === 'integer') {
      if (areRationalsOrUnitsEqual(aNorm, eNorm, true)) return true;
      if (areScientificEqual(aRaw, eRaw)) return true;
      var absN1 = evalAbsNumeric(aNorm);
      var absN2 = evalAbsNumeric(eNorm);
      if (absN1 || absN2) {
        var r1 = absN1 || parseMathRational(aNorm, true);
        var r2 = absN2 || parseMathRational(eNorm, true);
        if (r1 && r2) return r1.n === r2.n && r1.d === r2.d;
      }
      return aNorm === eNorm;
    }

    if (k === 'expression' || k === 'binomial') {
      if (areRationalsOrUnitsEqual(aNorm, eNorm, false)) return true;
      if (areScientificEqual(aRaw, eRaw)) return true;
      return areExpressionsEquivalent(aNorm, eNorm);
    }

    if (k === 'equation') {
      if (aNorm === eNorm || compactOps(aNorm) === compactOps(eNorm)) return true;
      var aParts = aNorm.split('=');
      var eParts = eNorm.split('=');
      if (aParts.length === 2 && eParts.length === 2) {
        var al = aParts[0].trim(), ar = aParts[1].trim();
        var el = eParts[0].trim(), er = eParts[1].trim();
        if (areExpressionsEquivalent(al, el) && areExpressionsEquivalent(ar, er)) return true;
        if (areExpressionsEquivalent(al, er) && areExpressionsEquivalent(ar, el)) return true;
        if (areLinearEquationsEquivalent(al, ar, el, er)) return true;
        return false;
      }
      // Single-variable assignment tolerance: x = 15 <-> 15 (and 15 = x <-> 15)
      if (aParts.length === 2 && eParts.length === 1) {
        var av1 = /^[a-z]$/.test(aParts[0].trim()) ? aParts[1].trim() : (/^[a-z]$/.test(aParts[1].trim()) ? aParts[0].trim() : '');
        if (av1) return areEquivalent(av1, eNorm, 'expression');
      }
      if (eParts.length === 2 && aParts.length === 1) {
        var ev1 = /^[a-z]$/.test(eParts[0].trim()) ? eParts[1].trim() : (/^[a-z]$/.test(eParts[1].trim()) ? eParts[0].trim() : '');
        if (ev1) return areEquivalent(aNorm, ev1, 'expression');
      }
      return areEquivalent(aNorm, eNorm, 'expression');
    }

    // Default 'auto' mode
    if (aNorm === eNorm || compactOps(aNorm) === compactOps(eNorm)) return true;

    // Ordered pair check when parens + comma appear
    if (aNorm.indexOf(',') >= 0 && eNorm.indexOf(',') >= 0 && (aNorm.indexOf('(') >= 0 || eNorm.indexOf('(') >= 0)) {
      var opA = parseOrderedPair(aNorm);
      var opE = parseOrderedPair(eNorm);
      if (opA && opE) {
        return opA[0].n === opE[0].n && opA[0].d === opE[0].d && opA[1].n === opE[1].n && opA[1].d === opE[1].d;
      }
    }

    // Inequality / compound inequality check
    if (/[<>]/.test(aNorm) || /[<>]/.test(eNorm)) {
      if (/[<>]/.test(aNorm) && /[<>]/.test(eNorm)) return areEquivalent(aRaw, eRaw, 'inequality');
      return false;
    }

    // Equation / assignment check
    if (aNorm.indexOf('=') >= 0 || eNorm.indexOf('=') >= 0) {
      return areEquivalent(aRaw, eRaw, 'equation');
    }

    // Explicit ratio check (a:b or "a to b", excluding clock times with am/pm)
    if ((aNorm.indexOf(':') >= 0 || /\s+to\s+/.test(aNorm)) && (eNorm.indexOf(':') >= 0 || /\s+to\s+/.test(eNorm))) {
      var tCheckA = parseTimeVal(aRaw);
      var tCheckE = parseTimeVal(eRaw);
      if (tCheckA && tCheckE && (tCheckA.ap || tCheckE.ap)) {
        return areEquivalent(aRaw, eRaw, 'time');
      }
      if (areRatiosEqual(aRaw, eRaw, false)) return true;
      if (tCheckA && tCheckE) return areEquivalent(aRaw, eRaw, 'time');
      return false;
    }

    // Exact rational / currency / optional unit / scientific notation match
    if (areRationalsOrUnitsEqual(aNorm, eNorm, false)) return true;
    if (areScientificEqual(aRaw, eRaw)) return true;

    // Time match if both look like H:MM
    if (aNorm.indexOf(':') >= 0 && eNorm.indexOf(':') >= 0) {
      var tA = parseTimeVal(aRaw);
      var tE = parseTimeVal(eRaw);
      if (tA && tE) return areEquivalent(aRaw, eRaw, 'time');
    }

    // Conservative algebraic expression / binomial / absolute-value equivalence
    return areExpressionsEquivalent(aNorm, eNorm);
  }

  return {
    VERSION: VERSION,
    MATH_RENDER_CSS: MATH_RENDER_CSS,
    EN_SPOKEN_OPS: EN_SPOKEN_OPS,
    renderMathNodes: renderMathNodes,
    renderMathHtml: renderMathHtml,
    toSpokenMath: toSpokenMath,
    areEquivalent: areEquivalent,
    hasMathNotation: hasMathNotation
  };
});
