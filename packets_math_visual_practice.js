// AlloFlow Packets: Shared Offline Interactive SVG Visual Math Practice & Check Builder (2026-12-25).
// Used by all Math Teach Studios (mt, pv, am, wp, fr, tm, bs, nl, sec).
// Zero AI, zero accounts, zero network (connect-src 'none'), strict SHA-256 CSP,
// constructed numeric/fraction/ratio/scientific/abs/inequality/equation/symbol input + optional MC,
// keyboard-accessible 3-step hint ladder in Practice mode (strictly stripped in Check mode),
// delayed return on miss, 14-language bilingual banner + math glossary, and standard 24-col
// alloflow-packet-result/1 CSV output (activity: 'math_visual_practice', form: '<prefix>-practice'|'<prefix>-check').
(function (root) {
  'use strict';

  var ACTIVITY_ID = 'math_visual_practice';
  var VALID_PREFIXES = { mt: 1, pv: 1, am: 1, wp: 1, fr: 1, tm: 1, bs: 1, nl: 1, sec: 1 };

  function getMathRender(opts) {
    if (opts && opts.mathRender === false) return null;
    if (opts && opts.mathRender && typeof opts.mathRender === 'object') return opts.mathRender;
    if (root && root.AlloPacketMathRender && typeof root.AlloPacketMathRender === 'object') return root.AlloPacketMathRender;
    if (typeof require === 'function') {
      try {
        var loaded = require('./packets_math_render.js');
        if (loaded && typeof loaded === 'object') return loaded;
      } catch (_) {}
    }
    return null;
  }

  var SHA_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  function utf8Bytes(str) {
    if (typeof TextEncoder === 'function') return new TextEncoder().encode(String(str || ''));
    var s = unescape(encodeURIComponent(String(str || '')));
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }

  function sha256Local(bytes) {
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var w = new Int32Array(64);
    var n = bytes.length;
    var i;
    function block(view, at) {
      for (i = 0; i < 16; i++) w[i] = view.getInt32(at + i * 4, false);
      for (i = 16; i < 64; i++) {
        var x = w[i - 15];
        var y = w[i - 2];
        w[i] = (w[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3)) + w[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10))) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var t1 = (h + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & f) ^ (~e & g)) + SHA_K[i] + w[i]) | 0;
        var t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var whole = n - (n % 64);
    var at;
    var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (at = 0; at < whole; at += 64) block(view, at);
    var rest = n - whole;
    var tail = new Uint8Array(rest + 9 > 64 ? 128 : 64);
    tail.set(bytes.subarray(whole));
    tail[rest] = 0x80;
    var tailView = new DataView(tail.buffer);
    tailView.setUint32(tail.length - 8, Math.floor(n / 536870912), false);
    tailView.setUint32(tail.length - 4, (n << 3) >>> 0, false);
    for (at = 0; at < tail.length; at += 64) block(tailView, at);
    var out = new Uint8Array(32);
    var outView = new DataView(out.buffer);
    for (i = 0; i < 8; i++) outView.setInt32(i * 4, H[i], false);
    var hex = '';
    var base64 = '';
    for (i = 0; i < 32; i++) hex += (out[i] < 16 ? '0' : '') + out[i].toString(16);
    for (i = 0; i < 30; i += 3) {
      base64 += B64[out[i] >> 2] + B64[((out[i] & 3) << 4) | (out[i + 1] >> 4)] + B64[((out[i + 1] & 15) << 2) | (out[i + 2] >> 6)] + B64[out[i + 2] & 63];
    }
    base64 += B64[out[30] >> 2] + B64[((out[30] & 3) << 4) | (out[31] >> 4)] + B64[(out[31] & 15) << 2] + '=';
    return { hex: hex, base64: base64 };
  }

  function sha256Text(text, verifyCore) {
    var core = verifyCore || (root && root.AlloPacketVerify);
    if (core && typeof core.sha256 === 'function') {
      var res = core.sha256(utf8Bytes(text));
      if (res && res.base64 && res.hex) return res;
    }
    return sha256Local(utf8Bytes(text));
  }

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function cleanStr(v, max) {
    return String(v == null ? '' : v)
      .replace(/[\u0000-\u001f\u007f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, max || 280);
  }

  function cleanCodeName(raw) {
    var s = String(raw == null ? '' : raw).replace(/[\r\n\t]+/g, ' ').trim();
    try {
      s = (s.normalize ? s.normalize('NFC') : s).replace(new RegExp('[^\\p{L}\\p{M}\\p{N} ._-]+', 'gu'), '');
    } catch (_) {
      s = s.replace(/[^\w .-]+/g, '');
    }
    return s.replace(/\s+/g, ' ').trim().slice(0, 40).trim();
  }

  function todayIso(now) {
    var d = now instanceof Date ? now : new Date(now || Date.now());
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function safeJsonForScriptTag(obj) {
    return JSON.stringify(obj)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e')
      .replace(/&/g, '\\u0026')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
  }

  function sanitizeSvgMarkup(raw) {
    var s = String(raw || '').trim();
    if (!s || s.indexOf('<svg') !== 0) return '';
    // Defensive static-SVG sanitizer: reject scripts, foreignObject, and inline event handlers
    s = s.replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/\sxmlns\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
      .replace(/javascript\s*:/gi, '');
    return s.slice(0, 32000);
  }

  function svgToStaticMarkup(svgEl) {
    if (!svgEl) return '';
    if (typeof svgEl === 'string') return sanitizeSvgMarkup(svgEl);
    var win = (svgEl.ownerDocument && svgEl.ownerDocument.defaultView) || (typeof window !== 'undefined' ? window : null);
    if (win && typeof win.XMLSerializer === 'function') {
      try {
        return sanitizeSvgMarkup(new win.XMLSerializer().serializeToString(svgEl));
      } catch (_) {}
    }
    // Pure DOM attribute/child serializer fallback
    function walk(node) {
      if (!node) return '';
      if (node.nodeType === 3) return escHtml(node.nodeValue || '');
      if (node.nodeType !== 1) return '';
      var tag = String(node.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'foreignobject') return '';
      var attrs = '';
      if (node.attributes) {
        for (var i = 0; i < node.attributes.length; i++) {
          var a = node.attributes[i];
          var nm = String(a.name || '');
          if (/^on/i.test(nm)) continue;
          attrs += ' ' + nm + '="' + escHtml(a.value) + '"';
        }
      }
      var inner = '';
      if (node.childNodes) {
        for (var j = 0; j < node.childNodes.length; j++) inner += walk(node.childNodes[j]);
      }
      return '<' + tag + attrs + (inner ? ('>' + inner + '</' + tag + '>') : '/>');
    }
    return sanitizeSvgMarkup(walk(svgEl));
  }

  function canonicalAnswerKind(kind) {
    var k = String(kind || 'number').trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (k === 'sci' || k === 'scientific_notation' || k === 'sci_notation') return 'scientific';
    if (k === 'absolute' || k === 'absolute_value' || k === 'abs_value') return 'abs';
    if (k === 'compound' || k === 'compound_ineq') return 'compound_inequality';
    if (k === 'linear' || k === 'linear_equation') return 'equation';
    return k || 'number';
  }

  function gcdInt(a, b) {
    var x = Math.abs(Math.round(a));
    var y = Math.abs(Math.round(b));
    while (y) {
      var t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function parseScientificNum(raw) {
    var s = String(raw == null ? '' : raw).trim()
      .replace(/\u2212|\u2013|\u2014/g, '-')
      .replace(/,/g, '');
    if (!s) return null;
    var sm = /^([+-]?(?:\d+\.?\d*|\.\d+))\s*(?:[\u00d7x*]|\\times)\s*10\s*\^\s*\{?\s*([+-]?\d+)\s*\}?$/i.exec(s);
    if (sm) {
      var mant = Number(sm[1]);
      var exp = Number(sm[2]);
      if (Number.isFinite(mant) && Number.isFinite(exp) && Math.abs(exp) <= 24) {
        var out = mant * Math.pow(10, exp);
        return Number.isFinite(out) ? out : null;
      }
      return null;
    }
    if (/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)) {
      var v = Number(s);
      return Number.isFinite(v) ? v : null;
    }
    return null;
  }

  function parseRatioKey(raw) {
    var s = String(raw == null ? '' : raw).trim().replace(/\u2212|\u2013|\u2014/g, '-');
    if (!s) return '';
    var parts = s.indexOf(':') >= 0
      ? s.split(':')
      : (/\bto\b/i.test(s) ? s.split(/\bto\b/i) : (s.indexOf('/') >= 0 ? s.split('/') : []));
    if (parts.length < 2 || parts.length > 4) return '';
    var nums = [];
    for (var i = 0; i < parts.length; i++) {
      var n = Number(parts[i].trim());
      if (!Number.isFinite(n) || n <= 0) return '';
      nums.push(Math.round(n * 10000));
    }
    var g = nums[0];
    for (var j = 1; j < nums.length; j++) g = gcdInt(g, nums[j]);
    if (!g) return '';
    return 'ratio:' + nums.map(function (v) { return String(v / g); }).join(':');
  }

  function flipIneq(op) {
    if (op === '<') return '>';
    if (op === '>') return '<';
    if (op === '<=') return '>=';
    if (op === '>=') return '<=';
    return op;
  }

  function normalizeCompoundIneq(raw) {
    var s = String(raw == null ? '' : raw).trim()
      .replace(/\u2212|\u2013|\u2014/g, '-')
      .replace(/\u2264/g, '<=')
      .replace(/\u2265/g, '>=')
      .replace(/\s+/g, '');
    var cm = /^([^<>]+)(<=|>=|<|>)([^<>]+)(<=|>=|<|>)([^<>]+)$/.exec(s);
    if (!cm) return '';
    var a = cm[1], op1 = cm[2], mid = cm[3], op2 = cm[4], b = cm[5];
    var isAsc = (op1 === '<' || op1 === '<=') && (op2 === '<' || op2 === '<=');
    var isDesc = (op1 === '>' || op1 === '>=') && (op2 === '>' || op2 === '>=');
    if (!isAsc && !isDesc) return '';
    if (isDesc) return b.toLowerCase() + flipIneq(op2) + mid.toLowerCase() + flipIneq(op1) + a.toLowerCase();
    return a.toLowerCase() + op1 + mid.toLowerCase() + op2 + b.toLowerCase();
  }

  function canonicalLinearSide(raw) {
    var s = String(raw == null ? '' : raw).trim()
      .replace(/\u2212|\u2013|\u2014/g, '-')
      .replace(/\s+/g, '')
      .toLowerCase();
    if (!s || /[()=<>|]/.test(s)) return s;
    var parts = [];
    var cur = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if ((ch === '+' || ch === '-') && i > 0 && s.charAt(i - 1) !== '^') {
        if (cur) parts.push(cur);
        cur = ch;
      } else {
        cur += ch;
      }
    }
    if (cur) parts.push(cur);
    if (!parts.length) return s;
    var seenVars = Object.create(null);
    var normed = [];
    for (var j = 0; j < parts.length; j++) {
      var p = parts[j].replace(/^\+/, '');
      var m = /^(-?(?:\d+(?:\.\d+)?(?:\/\d+)?)?)([a-z](?:\^\d+)?)?$/.exec(p);
      if (!m || (!m[1] && !m[2])) return s;
      var vKey = m[2] || '';
      // Conservative guard: never combine uncombined like terms (e.g., 3x + 4x != 7x)
      if (seenVars[vKey]) return s;
      seenVars[vKey] = 1;
      var cStr = m[1] === '' ? '1' : (m[1] === '-' ? '-1' : m[1]);
      var cNum = parseRational(cStr);
      if (cNum === null) return s;
      normed.push(vKey + ':' + String(Math.round(cNum * 1e6) / 1e6));
    }
    normed.sort();
    return normed.join('+');
  }

  function parseRational(raw) {
    var s = String(raw == null ? '' : raw).trim()
      .replace(/\u2212|\u2013|\u2014/g, '-')
      .replace(/^\$/, '')
      .replace(/\s+/g, ' ');
    if (!s) return null;
    // Strip US thousands commas only (e.g. 1,250 -> 1250), never European decimals
    if (/^-?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    // Mixed number: e.g. "1 1/2" or "-2 3/4"
    var mm = /^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (mm) {
      var denM = Number(mm[4]);
      if (!denM) return null;
      var signM = mm[1] === '-' ? -1 : 1;
      return signM * (Number(mm[2]) + Number(mm[3]) / denM);
    }
    // Simple fraction: e.g. "-3/4"
    var fm = /^(-?\d+)\s*\/\s*(\d+)$/.exec(s);
    if (fm) {
      var denF = Number(fm[2]);
      if (!denF) return null;
      return Number(fm[1]) / denF;
    }
    if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(s)) {
      var num = Number(s);
      return Number.isFinite(num) ? num : null;
    }
    return null;
  }

  function normalizeAnswer(raw, kind) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    var k = canonicalAnswerKind(kind);
    s = s.replace(/\u2212|\u2013|\u2014/g, '-').replace(/\u2264/g, '<=').replace(/\u2265/g, '>=').replace(/\s+/g, ' ').trim();
    if (k === 'symbol') {
      if (s === '<' || s === '=' || s === '>' || s === '<=' || s === '>=') return s;
      var lowS = s.toLowerCase();
      if (lowS === 'less' || lowS === 'less than' || lowS === 'lt') return '<';
      if (lowS === 'greater' || lowS === 'greater than' || lowS === 'gt') return '>';
      if (lowS === 'equal' || lowS === 'equals' || lowS === 'eq') return '=';
      return s;
    }
    if (k === 'time') {
      var tm = /^(\d{1,2})\s*:\s*(\d{1,2})\s*(am|pm)?$/i.exec(s);
      if (tm) return Number(tm[1]) + ':' + String(Number(tm[2])).padStart(2, '0') + (tm[3] ? (' ' + tm[3].toLowerCase()) : '');
      return s.toLowerCase().replace(/\s+/g, ' ');
    }
    if (k === 'ratio') {
      var rk = parseRatioKey(s);
      if (rk) return rk;
      return s.toLowerCase().replace(/\s+/g, ' ');
    }
    if (k === 'scientific') {
      var sv = parseScientificNum(s);
      if (sv !== null) return 'num:' + String(Number(sv.toPrecision(10)));
      return s.toLowerCase().replace(/\s+/g, '');
    }
    if (k === 'abs') {
      var am = /^\|\s*([^|]+)\s*\|$/.exec(s);
      if (am) {
        var innerVal = parseRational(am[1].trim());
        if (innerVal !== null) return 'num:' + String(Math.round(Math.abs(innerVal) * 1e6) / 1e6);
      }
      if (s.indexOf('=') >= 0) {
        var absParts = s.split('=');
        if (absParts.length === 2) {
          var al = absParts[0].replace(/\s+/g, '').toLowerCase();
          var ar = absParts[1].replace(/\s+/g, '').toLowerCase();
          return al <= ar ? (al + '=' + ar) : (ar + '=' + al);
        }
      }
    }
    if (k === 'compound_inequality' || k === 'inequality') {
      var ci = normalizeCompoundIneq(s);
      if (ci) return 'ci:' + ci;
      var im = /^([^<>]+?)\s*(<=|>=|<|>)\s*([^<>]+)$/.exec(s);
      if (im) {
        var il = im[1].replace(/\s+/g, '').toLowerCase();
        var iop = im[2];
        var ir = im[3].replace(/\s+/g, '').toLowerCase();
        if (/^[a-z]$/.test(ir) && !/^[a-z]$/.test(il)) return 'ineq:' + ir + flipIneq(iop) + il;
        return 'ineq:' + il + iop + ir;
      }
    }
    if (k === 'binomial') {
      return s.toLowerCase()
        .replace(/\u00b2/g, '^2')
        .replace(/\u00b3/g, '^3')
        .replace(/\s+/g, '');
    }
    if (k === 'equation' && s.indexOf('=') >= 0) {
      var eqParts = s.split('=');
      if (eqParts.length === 2) {
        var el = eqParts[0].trim();
        var er = eqParts[1].trim();
        // Keep single-variable scalar solve compatibility (x = 15 <-> 15) when one side is plain number
        if (/^[a-z]$/i.test(el) && parseRational(er) !== null) {
          return 'num:' + String(Math.round(parseRational(er) * 1e6) / 1e6);
        }
        if (/^[a-z]$/i.test(er) && parseRational(el) !== null) {
          return 'num:' + String(Math.round(parseRational(el) * 1e6) / 1e6);
        }
        var cl = canonicalLinearSide(el);
        var cr = canonicalLinearSide(er);
        return 'eq:' + (cl <= cr ? (cl + '=' + cr) : (cr + '=' + cl));
      }
    }
    // Strip leading "x =" or "n =" for scalar equation answers
    var eqStrip = /^[a-z]\s*=\s*(.+)$/i.exec(s);
    if (eqStrip && parseRational(eqStrip[1].trim()) !== null) s = eqStrip[1].trim();
    // Numeric / fraction / word-problem answer with optional trailing unit (preserve unit so conflicting units never match)
    var leadingNum = parseRational(s);
    if (leadingNum !== null) return 'num:' + String(Math.round(leadingNum * 1e6) / 1e6);
    var unitLead = /^(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:\s+\d+\/\d+|\/\d+)?)\s+([a-z][a-z0-9\s.^/\u00b2\u00b3-]*)$/i.exec(s);
    if (unitLead) {
      var nVal = parseRational(unitLead[1]);
      if (nVal !== null) {
        var cUnit = canonicalUnit(unitLead[2]);
        return 'num:' + String(Math.round(nVal * 1e6) / 1e6) + (cUnit ? ('|u:' + cUnit) : '');
      }
    }
    return s.toLowerCase().replace(/\s+/g, ' ');
  }

  function canonicalUnit(rawUnit) {
    var u = String(rawUnit == null ? '' : rawUnit).trim().toLowerCase()
      .replace(/\u00b2/g, '^2').replace(/\u00b3/g, '^3')
      .replace(/\./g, '').replace(/\s+/g, ' ');
    if (!u) return '';
    var map = {
      min: 'minute', mins: 'minute', minute: 'minute', minutes: 'minute',
      hr: 'hour', hrs: 'hour', hour: 'hour', hours: 'hour',
      sec: 'second', secs: 'second', second: 'second', seconds: 'second',
      'sq cm': 'sq cm', 'cm^2': 'sq cm', 'square cm': 'sq cm', 'square centimeter': 'sq cm', 'square centimeters': 'sq cm',
      'sq m': 'sq m', 'm^2': 'sq m', 'square m': 'sq m', 'square meter': 'sq m', 'square meters': 'sq m',
      'sq in': 'sq in', 'in^2': 'sq in', 'square in': 'sq in', 'square inch': 'sq in', 'square inches': 'sq in',
      'sq ft': 'sq ft', 'ft^2': 'sq ft', 'square ft': 'sq ft', 'square foot': 'sq ft', 'square feet': 'sq ft',
      'sq unit': 'sq unit', 'sq units': 'sq unit', 'square unit': 'sq unit', 'square units': 'sq unit', 'units^2': 'sq unit',
      'cu cm': 'cu cm', 'cm^3': 'cu cm', 'cubic cm': 'cu cm', 'cubic centimeter': 'cu cm', 'cubic centimeters': 'cu cm',
      'cu in': 'cu in', 'in^3': 'cu in', 'cubic in': 'cu in', 'cubic inch': 'cu in', 'cubic inches': 'cu in',
      'cu ft': 'cu ft', 'ft^3': 'cu ft', 'cubic ft': 'cu ft', 'cubic foot': 'cu ft', 'cubic feet': 'cu ft',
      'cu unit': 'cu unit', 'cu units': 'cu unit', 'cubic unit': 'cu unit', 'cubic units': 'cu unit',
      cm: 'cm', centimeter: 'cm', centimeters: 'cm',
      mm: 'mm', millimeter: 'mm', millimeters: 'mm',
      m: 'm', meter: 'm', meters: 'm',
      km: 'km', kilometer: 'km', kilometers: 'km',
      in: 'in', inch: 'in', inches: 'in',
      ft: 'ft', foot: 'ft', feet: 'ft',
      yd: 'yd', yard: 'yd', yards: 'yd',
      mi: 'mi', mile: 'mi', miles: 'mi',
      g: 'g', gram: 'g', grams: 'g',
      kg: 'kg', kilogram: 'kg', kilograms: 'kg',
      oz: 'oz', ounce: 'oz', ounces: 'oz',
      lb: 'lb', lbs: 'lb', pound: 'lb', pounds: 'lb',
      ml: 'ml', milliliter: 'ml', milliliters: 'ml',
      l: 'l', liter: 'l', liters: 'l',
      cup: 'cup', cups: 'cup',
      deg: 'degree', degree: 'degree', degrees: 'degree',
      pct: '%', percent: '%', '%': '%',
    };
    if (Object.prototype.hasOwnProperty.call(map, u)) return map[u];
    if (/^[a-z]{4,}s$/.test(u) && !/(ss|us|is)$/.test(u)) return u.slice(0, -1);
    return u;
  }

  function normPairEq(na, nb) {
    if (!na || !nb) return false;
    if (na === nb) return true;
    var aHasU = na.indexOf('|u:') > 0;
    var bHasU = nb.indexOf('|u:') > 0;
    if (aHasU && !bHasU && nb.indexOf('num:') === 0) return na.slice(0, na.indexOf('|u:')) === nb;
    if (bHasU && !aHasU && na.indexOf('num:') === 0) return nb.slice(0, nb.indexOf('|u:')) === na;
    return false;
  }

  function areEquivalent(actual, expected, kind, opts) {
    var mr = getMathRender(opts);
    var k = canonicalAnswerKind(kind || 'auto');
    if (mr && typeof mr.areEquivalent === 'function') {
      var mrKind = k === 'abs' ? 'auto' : k;
      if (mr.areEquivalent(actual, expected, mrKind)) return true;
      if (k === 'compound_inequality' && mr.areEquivalent(actual, expected, 'inequality')) return true;
    }
    var na = normalizeAnswer(actual, k === 'auto' ? 'number' : k);
    var nb = normalizeAnswer(expected, k === 'auto' ? 'number' : k);
    return normPairEq(na, nb);
  }

  function toSpokenMath(exprText, langCode, stationBilingual, opts) {
    var mr = getMathRender(opts);
    if (mr && typeof mr.toSpokenMath === 'function') {
      return mr.toSpokenMath(exprText, langCode, stationBilingual || (root && root.AlloPacketStationBilingual));
    }
    return String(exprText == null ? '' : exprText)
      .replace(/\|\s*([^|]+?)\s*\|/g, ' the absolute value of $1 ')
      .replace(/(\d+(?:\.\d+)?)\s*(?:[\u00d7x*])\s*10\s*\^\s*\{?\s*([+-]?\d+)\s*\}?/gi, '$1 times 10 to the power of $2')
      .replace(/\b(\d+)\s*:\s*(\d+)\b/g, '$1 to $2')
      .replace(/<=|\u2264/g, ' is less than or equal to ')
      .replace(/>=|\u2265/g, ' is greater than or equal to ')
      .replace(/\u00d7/g, ' times ')
      .replace(/\u00f7/g, ' divided by ')
      .replace(/\u2212/g, ' minus ')
      .replace(/=/g, ' equals ')
      .replace(/</g, ' less than ')
      .replace(/>/g, ' greater than ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function resolveHomeBanner(homeLang, topicKey, stationBilingual) {
    var code = cleanStr(homeLang, 16).toLowerCase();
    if (!code || code === 'en' || !stationBilingual) return null;
    var pack = typeof stationBilingual.getLanguagePack === 'function'
      ? stationBilingual.getLanguagePack(code)
      : (stationBilingual.LANGUAGES && stationBilingual.LANGUAGES[code]) || null;
    if (!pack) return null;
    var s = pack.strings || {};
    var text = s.intro || s.directions_heading || '';
    var badge = s.offline_badge || '';
    var glossary = [];
    var rawGloss = null;
    if (typeof stationBilingual.getMathGlossary === 'function') {
      rawGloss = stationBilingual.getMathGlossary(topicKey, code);
    } else if (typeof stationBilingual.getMathTerms === 'function') {
      rawGloss = stationBilingual.getMathTerms(topicKey, code);
    }
    var termList = Array.isArray(rawGloss) ? rawGloss : (rawGloss && Array.isArray(rawGloss.terms) ? rawGloss.terms : []);
    termList.slice(0, 8).forEach(function (t) {
      if (!t) return;
      var en = typeof t === 'string' ? t : cleanStr(t.en || t.term || t.word || '', 60);
      var tr = typeof t === 'string' ? '' : cleanStr(t.tr || t.translation || t.text || t.value || '', 80);
      if (en) glossary.push({ en: en, tr: tr });
    });
    if (!text && !badge && !glossary.length) return null;
    return {
      code: pack.code || code,
      name: pack.nativeName || pack.name || code,
      dir: (pack.dir === 'rtl' || !!pack.rtl) ? 'rtl' : 'ltr',
      heading: cleanStr(s.directions_heading || pack.nativeName || pack.name || code, 80),
      text: cleanStr(text, 260),
      badge: cleanStr(badge, 120),
      glossary: glossary
    };
  }

  function formatParallelExampleObj(rawEx) {
    if (!rawEx) return '';
    if (typeof rawEx === 'string') return cleanStr(rawEx, 340);
    if (typeof rawEx === 'object') {
      var parts = [];
      if (rawEx.prompt) parts.push('Similar example: ' + cleanStr(rawEx.prompt, 140) + '.');
      if (Array.isArray(rawEx.steps) && rawEx.steps.length) {
        parts.push(rawEx.steps.map(function (st) { return cleanStr(st, 100); }).filter(Boolean).join(' -> ') + '.');
      } else if (rawEx.steps && typeof rawEx.steps === 'string') {
        parts.push(cleanStr(rawEx.steps, 160));
      }
      if (rawEx.answer != null && String(rawEx.answer).trim()) {
        parts.push('Result: ' + cleanStr(rawEx.answer, 60) + '.');
      }
      return cleanStr(parts.join(' '), 340);
    }
    return '';
  }

  function pickNonCollidingParallel(candidates, prompt, target) {
    var pNorm = String(prompt || '').toLowerCase().replace(/\s+/g, '');
    var tNorm = String(target || '').toLowerCase().replace(/\s+/g, '');
    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (!c || !c.text) continue;
      var kNorm = String(c.key || '').toLowerCase().replace(/\s+/g, '');
      var aNorm = String(c.ans || '').toLowerCase().replace(/\s+/g, '');
      if (kNorm && pNorm.indexOf(kNorm) >= 0) continue;
      if (aNorm && tNorm && aNorm === tNorm) continue;
      return c.text;
    }
    return (candidates[0] && candidates[0].text) || 'Similar example: Try the same strategy with smaller friendly numbers first, check each step, then apply it here.';
  }

  function defaultConceptCue(norm) {
    var k = canonicalAnswerKind(norm.answerKind);
    if (k === 'ratio') return 'Multiply or divide both parts of the ratio by the same nonzero scale factor.';
    if (k === 'scientific') return 'Write one nonzero digit before the decimal point, then multiply by a power of 10.';
    if (k === 'abs') return 'Absolute value measures distance from 0 on a number line, so it is never negative.';
    if (k === 'compound_inequality') return 'Keep both boundary symbols aligned; reversing the whole inequality flips both signs.';
    if (k === 'inequality') return 'Keep track of the direction of the inequality symbol and whether the endpoint is included.';
    if (k === 'equation') return 'Use inverse operations equally on both sides so the equation stays balanced.';
    if (k === 'binomial') return 'Match the factors so their outer and inner terms sum to the middle term and multiply to the constant.';
    if (k === 'expression') return 'Combine only like terms that share the same variable and exponent.';
    if (k === 'ordered_pair') return 'Read horizontal x first, then vertical y to write (x, y).';
    if (k === 'fraction' || k === 'mixed') return 'Use equal-sized pieces (a common denominator) before comparing or combining fractions.';
    if (k === 'symbol') return 'Compare both quantities using a common benchmark such as 1/2 or a common denominator.';
    if (k === 'time') return 'Count to the nearest friendly hour benchmark first, then combine the remaining minutes.';
    return norm.tag
      ? ('Focus on the strategy for ' + norm.tag + ' and check what the problem is asking.')
      : 'Identify the mathematical relationship connecting the given quantities before computing.';
  }

  function defaultVisualFocusCue(norm) {
    var k = canonicalAnswerKind(norm.answerKind);
    if (norm.svgHint) return 'Inspect the highlighted visual model above and match each labeled part to your step.';
    if (norm.svgPrompt) return 'Trace the quantities directly on the visual model above before writing your final answer.';
    if (k === 'ratio') return 'Build a two-row ratio table and apply the same scale factor to both rows.';
    if (k === 'scientific') return 'Count each decimal place shift: moving left raises the exponent, moving right lowers it.';
    if (k === 'abs') return 'Simplify inside the vertical bars first, then measure its distance from 0.';
    if (k === 'compound_inequality' || k === 'inequality') return 'Picture the number line: solid dot for <= or >=, open circle for < or >.';
    if (k === 'equation') return 'Picture a balance scale: undo addition or subtraction first, then undo multiplication or division.';
    if (k === 'binomial') return 'Sketch a 2-by-2 area box to verify each partial product term.';
    return 'Break the problem into smaller friendly steps and check each intermediate value.';
  }

  function defaultParallelExample(norm) {
    var k = canonicalAnswerKind(norm.answerKind);
    var p = norm.prompt || norm.word || '';
    var t = norm.target || '';
    if (k === 'ratio') {
      return pickNonCollidingParallel([
        { key: '4:6', ans: '2:3', text: 'Similar example: Scale 4:6 by dividing both parts by 2 -> 2:3 (equivalent to 8:12).' },
        { key: '6:9', ans: '2:3', text: 'Similar example: Scale 6:10 by dividing both parts by 2 -> 3:5 (equivalent to 9:15).' }
      ], p, t);
    }
    if (k === 'scientific') {
      return pickNonCollidingParallel([
        { key: '4.5', ans: '4500', text: 'Similar example: Write 4.5 \u00d7 10^3 in standard form -> shift decimal 3 places right -> 4500 (or 4.5e3).' },
        { key: '2.7', ans: '27000', text: 'Similar example: Write 2.7 \u00d7 10^4 in standard form -> shift decimal 4 places right -> 27000 (or 2.7e4).' }
      ], p, t);
    }
    if (k === 'abs') {
      return pickNonCollidingParallel([
        { key: '|-6|', ans: '8', text: 'Similar example: Evaluate |-6| + 2 -> distance of -6 from 0 is 6 -> 6 + 2 = 8.' },
        { key: '|4-9|', ans: '5', text: 'Similar example: Evaluate |4 - 9| -> inside bars is -5 -> distance from 0 is 5.' }
      ], p, t);
    }
    if (k === 'compound_inequality') {
      return pickNonCollidingParallel([
        { key: '-1<x', ans: '-3<x<=4', text: 'Similar example: Solve -1 < x + 2 <= 6 -> subtract 2 from all three parts -> -3 < x <= 4 (same as 4 >= x > -3).' },
        { key: '0<=x', ans: '3<=x<8', text: 'Similar example: Solve 0 <= x - 3 < 5 -> add 3 to all three parts -> 3 <= x < 8 (same as 8 > x >= 3).' }
      ], p, t);
    }
    if (k === 'inequality') {
      return pickNonCollidingParallel([
        { key: 'x+4', ans: 'x>=5', text: 'Similar example: Solve x + 4 >= 9 -> subtract 4 from both sides -> x >= 5 (same as 5 <= x).' },
        { key: '2x<14', ans: 'x<7', text: 'Similar example: Solve 2x < 14 -> divide both sides by 2 -> x < 7 (same as 7 > x).' }
      ], p, t);
    }
    if (k === 'equation') {
      return pickNonCollidingParallel([
        { key: '2x+3=11', ans: '4', text: 'Similar example: Solve 2x + 3 = 11 -> subtract 3 (2x = 8) -> divide by 2 -> x = 4.' },
        { key: '3x+2=y', ans: 'y=3x+2', text: 'Similar example: Write a line with slope 3 and y-intercept 2 -> y = 3x + 2 (same as 3x + 2 = y).' }
      ], p, t);
    }
    if (k === 'binomial') {
      return pickNonCollidingParallel([
        { key: 'x^2+5x+6', ans: '(x+2)(x+3)', text: 'Similar example: Factor x^2 + 5x + 6 -> 2 + 3 = 5 and 2 \u00d7 3 = 6 -> (x + 2)(x + 3).' },
        { key: 'x^2+6x+8', ans: '(x+2)(x+4)', text: 'Similar example: Factor x^2 + 6x + 8 -> 2 + 4 = 6 and 2 \u00d7 4 = 8 -> (x + 2)(x + 4).' }
      ], p, t);
    }
    if (k === 'expression') {
      return pickNonCollidingParallel([
        { key: '3x+2', ans: '4x+7', text: 'Similar example: Simplify 3x + 2 + x + 5 -> combine like terms -> 4x + 7.' },
        { key: '3(x+4)', ans: '3x+12', text: 'Similar example: Expand 3(x + 4) -> multiply 3 by x and 3 by 4 -> 3x + 12.' }
      ], p, t);
    }
    if (k === 'ordered_pair') {
      return pickNonCollidingParallel([
        { key: '(4,-1)', ans: '(4,-1)', text: 'Similar example: Move 4 units right and 1 unit down from (0, 0) -> (4, -1).' },
        { key: '(-2,5)', ans: '(-2,5)', text: 'Similar example: Move 2 units left and 5 units up from (0, 0) -> (-2, 5).' }
      ], p, t);
    }
    if (k === 'fraction' || k === 'mixed') {
      return pickNonCollidingParallel([
        { key: '1/3+1/6', ans: '1/2', text: 'Similar example: Compute 1/3 + 1/6 -> rewrite 1/3 as 2/6 -> 2/6 + 1/6 = 3/6 = 1/2.' },
        { key: '2/5+1/5', ans: '3/5', text: 'Similar example: Compute 2/5 + 1/5 -> add numerators over denominator 5 -> 3/5.' }
      ], p, t);
    }
    if (k === 'symbol') {
      return pickNonCollidingParallel([
        { key: '3/4', ans: '>', text: 'Similar example: Compare 3/4 and 1/2 -> 1/2 = 2/4, and 3/4 > 2/4, so the symbol is >.' },
        { key: '2/6', ans: '=', text: 'Similar example: Compare 2/6 and 1/3 -> 1/3 = 2/6, so the symbol is =.' }
      ], p, t);
    }
    if (k === 'time') {
      return pickNonCollidingParallel([
        { key: '1:45', ans: '2:20', text: 'Similar example: From 1:45, jump 15 min to 2:00, then jump 20 min -> 2:20.' },
        { key: '3:50', ans: '4:15', text: 'Similar example: From 3:50, jump 10 min to 4:00, then jump 15 min -> 4:15.' }
      ], p, t);
    }
    if (/[÷/]/.test(p)) {
      return pickNonCollidingParallel([
        { key: '96', ans: '24', text: 'Similar example: 96 \u00f7 4 -> split 96 into 80 + 16 -> 20 + 4 = 24.' },
        { key: '84', ans: '28', text: 'Similar example: 84 \u00f7 3 -> split 84 into 60 + 24 -> 20 + 8 = 28.' }
      ], p, t);
    }
    if (/[×*]|\bx\b/i.test(p)) {
      return pickNonCollidingParallel([
        { key: '14', ans: '84', text: 'Similar example: 6 \u00d7 14 -> split 14 into 10 + 4 -> 60 + 24 = 84.' },
        { key: '17', ans: '68', text: 'Similar example: 4 \u00d7 17 -> split 17 into 10 + 7 -> 40 + 28 = 68.' }
      ], p, t);
    }
    if (/[-−]/.test(p)) {
      return pickNonCollidingParallel([
        { key: '52', ans: '34', text: 'Similar example: 52 \u2212 18 -> subtract 20 to reach 32, then add back 2 -> 34.' },
        { key: '41', ans: '25', text: 'Similar example: 41 \u2212 16 -> count up 16 -> 20 (+4) -> 41 (+21) -> 25.' }
      ], p, t);
    }
    return pickNonCollidingParallel([
      { key: '19+14', ans: '33', text: 'Similar example: 19 + 14 -> make a ten (20 + 13) -> 33.' },
      { key: '27+16', ans: '43', text: 'Similar example: 27 + 16 -> add tens (30) and ones (13) -> 43.' }
    ], p, t);
  }

  function buildHintLadder(raw, norm) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var n = norm && typeof norm === 'object' ? norm : src;
    var rawArr = Array.isArray(src.hintLadder) ? src.hintLadder : [];
    function extractStep(idx, explicitKey) {
      if (src[explicitKey]) return cleanStr(src[explicitKey], 340);
      var entry = rawArr[idx];
      if (!entry) return '';
      if (typeof entry === 'string') return cleanStr(entry, 340);
      if (typeof entry === 'object' && entry.text) return cleanStr(entry.text, 340);
      return '';
    }
    var step1 = extractStep(0, 'hintStep1') || cleanStr(n.hintText || '', 320) || defaultConceptCue(n);
    var step2 = extractStep(1, 'hintStep2') || defaultVisualFocusCue(n);
    var step3 = extractStep(2, 'hintStep3') || formatParallelExampleObj(src.parallelExample) || defaultParallelExample(n);
    return [
      { step: 1, title: 'Step 1: Conceptual cue', text: step1 },
      { step: 2, title: 'Step 2: Visual model focus', text: step2, showSvgHint: Boolean(n.svgHint) },
      { step: 3, title: 'Step 3: Parallel example', text: step3 }
    ];
  }

  function buildFadedExample(raw, norm) {
    var src = raw && typeof raw === 'object' ? raw : {};
    var n = norm && typeof norm === 'object' ? norm : src;
    var explicit = src.fadedExample && typeof src.fadedExample === 'object' ? src.fadedExample : null;
    if (explicit && Array.isArray(explicit.workedSteps) && explicit.workedSteps.length) {
      return {
        heading: cleanStr(explicit.heading || 'Faded Example (Finish the Last Step)', 100),
        problem: cleanStr(explicit.problem || '', 240),
        workedSteps: explicit.workedSteps.map(function (s) { return cleanStr(s, 260); }).filter(Boolean).slice(0, 5),
        lastStepPrompt: cleanStr(explicit.lastStepPrompt || 'Finish the final step of this warm-up example before solving your problem below.', 220),
        lastStepAnswer: cleanStr(explicit.lastStepAnswer != null ? explicit.lastStepAnswer : '', 100),
        fullLastStep: cleanStr(explicit.fullLastStep || '', 260)
      };
    }
    var ladder = Array.isArray(n.hintLadder) ? n.hintLadder : [];
    if (!ladder.length) return null;
    var workedSteps = [];
    if (ladder[0] && ladder[0].text) workedSteps.push(cleanStr(ladder[0].text, 260));
    if (ladder[1] && ladder[1].text) workedSteps.push(cleanStr(ladder[1].text, 260));
    var parTxt = (ladder[2] && ladder[2].text) ? String(ladder[2].text) : '';
    var parProblem = '';
    var lastAns = '';
    var fullLast = '';
    if (parTxt) {
      var arrows = parTxt.split(/\s*(?:->|\u2192)\s*/).map(function (p) { return p.trim(); }).filter(Boolean);
      if (arrows.length >= 2) {
        parProblem = cleanStr(arrows[0].replace(/^Similar example:\s*/i, ''), 220);
        for (var ai = 1; ai < arrows.length - 1; ai++) {
          workedSteps.push(cleanStr(arrows[ai], 260));
        }
        var rawLast = arrows[arrows.length - 1];
        fullLast = cleanStr(rawLast, 260);
        var cleanedLast = rawLast.replace(/\s*\([^)]*\)\s*\.?$/, '').replace(/\.$/, '').trim();
        var eqTail = /=\s*([^=]+)$/.exec(cleanedLast);
        var cand = eqTail ? eqTail[1].trim() : cleanedLast;
        if (cand && cand.length <= 40 && !/\b(?:the|so|is|symbol)\b/i.test(cand)) {
          lastAns = cleanStr(cand, 80);
        }
      } else {
        workedSteps.push(cleanStr(parTxt, 260));
      }
    }
    if (!workedSteps.length) return null;
    return {
      heading: 'Faded Example (Finish the Last Step)',
      problem: parProblem,
      workedSteps: workedSteps.slice(0, 5),
      lastStepPrompt: lastAns
        ? 'Finish the last step: enter the final result of the warm-up example above.'
        : 'Finish the last step on your own, then check off to move to your problem.',
      lastStepAnswer: lastAns,
      fullLastStep: fullLast
    };
  }

  function normalizePromptAudioKey(raw) {
    return String(raw == null ? '' : raw).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function lookupDiStudioClip(text, diBank, diRefresher) {
    var s = String(text || '').trim();
    if (!s) return '';
    if (diRefresher && typeof diRefresher.findRecordedClipsForTexts === 'function') {
      try {
        var found = diRefresher.findRecordedClipsForTexts([s]);
        if (Array.isArray(found) && found.length === 1 && typeof found[0] === 'string' && found[0].indexOf('data:audio/') === 0 && found[0].length <= 260000) {
          return found[0];
        }
      } catch (_) {}
    }
    var bank = diBank && typeof diBank === 'object' ? diBank : null;
    if (!bank || !bank.directions || !bank.textIndex) return '';
    var norm = normalizePromptAudioKey(s);
    if (!norm) return '';
    var key = bank.textIndex[norm];
    if (!key) return '';
    var uri = bank.directions[key];
    return (typeof uri === 'string' && uri.indexOf('data:audio/') === 0 && uri.length <= 260000) ? uri : '';
  }

  function normalizeItem(raw, idx, prefix, isCheck, audioLookup) {
    if (!raw || typeof raw !== 'object') return null;
    var prompt = cleanStr(raw.prompt || raw.word || raw.expr || '', 360);
    var target = cleanStr(raw.target != null ? raw.target : (raw.answer != null ? raw.answer : ''), 160);
    if (!prompt || !target) return null;
    var choices = Array.isArray(raw.choices)
      ? raw.choices.map(function (c) { return cleanStr(c, 120); }).filter(Boolean).slice(0, 8)
      : [];
    var accepted = [target].concat(Array.isArray(raw.acceptedAnswers) ? raw.acceptedAnswers : [])
      .map(function (a) { return cleanStr(a, 160); }).filter(Boolean);
    var answerKind = canonicalAnswerKind(raw.answerKind || 'number');
    var inputMode = raw.inputMode === 'mc' || raw.inputMode === 'constructed' || raw.inputMode === 'both'
      ? raw.inputMode
      : (choices.length >= 2 && answerKind === 'symbol' ? 'mc' : 'constructed');
    var itemAudio = (typeof raw.audio === 'string' && /^data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(raw.audio) && raw.audio.length <= 260000)
      ? raw.audio
      : (typeof audioLookup === 'function' ? audioLookup(prompt) : '');
    var base = {
      id: cleanStr(raw.id || (prefix + '-vp-' + String(idx + 1).padStart(2, '0')), 64),
      prompt: prompt,
      word: cleanStr(raw.word || prompt, 120),
      target: target,
      accepted: accepted,
      answerKind: answerKind,
      unit: cleanStr(raw.unit || '', 40),
      choices: choices,
      inputMode: inputMode,
      svgPrompt: raw.svgPrompt ? svgToStaticMarkup(raw.svgPrompt) : '',
      tag: cleanStr(raw.tag || '', 80)
    };
    if (itemAudio) base.audio = itemAudio;
    // Strictly strip all hints, worked solutions, diagnostic coaching, and parallel examples in Check mode.
    if (isCheck) return base;
    var diagHints = Array.isArray(raw.diagHints)
      ? raw.diagHints.filter(function (dh) {
          return dh && dh.match != null && typeof dh.code === 'string' && /^diag_[a-z0-9_]+$/.test(dh.code);
        }).slice(0, 6).map(function (dh) {
          return {
            match: cleanStr(dh.match, 80),
            code: dh.code,
            feedback: cleanStr(dh.feedback || '', 220)
          };
        })
      : [];
    base.svgHint = raw.svgHint ? svgToStaticMarkup(raw.svgHint) : '';
    base.hintText = cleanStr(raw.hintText || '', 320);
    base.solutionText = cleanStr(raw.solutionText || (prompt + ' -> ' + target), 320);
    base.diagHints = diagHints;
    base.hintLadder = buildHintLadder(raw, base);
    if (idx === 0) {
      var faded = buildFadedExample(raw, base);
      if (faded) base.fadedExample = faded;
    }
    return base;
  }

  function buildHtml(opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var rawMode = cleanStr(o.mode || 'practice', 16).toLowerCase();
    var isCheck = rawMode === 'check' || rawMode === 'probe';
    var rawPrefix = cleanStr(o.prefix || 'pv', 12).toLowerCase();
    var prefix = VALID_PREFIXES[rawPrefix] ? rawPrefix : 'pv';
    var studioTitle = cleanStr(o.studioTitle || (isCheck ? 'Visual Math Check' : 'Visual Math Practice'), 100) || (isCheck ? 'Visual Math Check' : 'Visual Math Practice');
    var title = cleanStr(o.title || (studioTitle + (isCheck ? ' Check' : ' Practice')), 120) || (isCheck ? 'Visual Math Check' : 'Visual Math Practice');
    var diBank = o.diAudioBank || (root && root.AlloPacketDiAudioBank) || null;
    var diRefresher = o.diAudioRefresher || (root && root.AlloPacketDiAudioRefresher) || null;
    var audioLookup = (diBank || diRefresher) ? function (txt) { return lookupDiStudioClip(txt, diBank, diRefresher); } : null;
    var rawItems = Array.isArray(o.items) ? o.items : [];
    var items = [];
    var hasAudio = false;
    for (var i = 0; i < rawItems.length && items.length < 30; i++) {
      var norm = normalizeItem(rawItems[i], items.length, prefix, isCheck, audioLookup);
      if (norm) {
        if (norm.audio) hasAudio = true;
        items.push(norm);
      }
    }
    if (!items.length) return '';

    var formId = prefix + (isCheck ? '-check' : '-practice');
    var packetId = 'math-visual-' + (isCheck ? 'check-' : 'practice-') + prefix + '-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32);
    var defaultLearner = cleanCodeName(Array.isArray(o.learners) ? (o.learners.length === 1 ? o.learners[0] : '') : (o.learner || ''));
    if (/^smallgroup$/i.test(defaultLearner)) defaultLearner = '';
    var stationBi = o.stationBilingual || (root && root.AlloPacketStationBilingual) || null;
    var glossaryTopic = prefix === 'sec' ? 'secondary' : prefix;
    var banner = resolveHomeBanner(o.homeLang, glossaryTopic, stationBi);
    if (isCheck && banner) {
      // Check integrity: keep bilingual directions, strip vocabulary glossary definitions in Check mode.
      banner = Object.assign({}, banner, { glossary: [] });
    }
    var speechLang = (banner && banner.code) ? banner.code : 'en';
    var mathRender = getMathRender(o);
    var spokenOps = null;
    if (speechLang !== 'en' && stationBi) {
      if (typeof stationBi.getMathSpokenOperators === 'function') {
        try { spokenOps = stationBi.getMathSpokenOperators(speechLang); } catch (_) { spokenOps = null; }
      } else if (stationBi.MATH_SPOKEN_OPERATORS && stationBi.MATH_SPOKEN_OPERATORS[speechLang]) {
        spokenOps = stationBi.MATH_SPOKEN_OPERATORS[speechLang];
      }
    }
    var embeddedMathRender = (mathRender && typeof mathRender.embedSource === 'function')
      ? mathRender.embedSource({ varName: 'MR', ops: spokenOps, compact: true, lang: speechLang })
      : 'var MR=null;';
    var mathRenderCss = (mathRender && typeof mathRender.MATH_RENDER_CSS === 'string' && mathRender.MATH_RENDER_CSS.trim())
      ? ('\n' + mathRender.MATH_RENDER_CSS.trim())
      : '';

    var lessonPayload = {
      lessonId: packetId,
      revision: '1',
      title: title,
      studioTitle: studioTitle,
      prefix: prefix,
      form: formId,
      mode: isCheck ? 'probe' : 'practice',
      activity: ACTIVITY_ID,
      defaultLearner: defaultLearner,
      speechLang: speechLang,
      homeBanner: banner,
      blocks: [{
        activity: ACTIVITY_ID,
        title: studioTitle,
        items: items
      }]
    };

    var scriptLines = [
      '(function(){',
      '"use strict";',
      'var lesson=' + safeJsonForScriptTag(lessonPayload) + ';',
      'var labels={};',
      embeddedMathRender,
      'var isCheck=lesson.mode==="probe"||lesson.mode==="check";',
      'var speechLang=String(lesson.speechLang||"en");',
      'var baseItems=(lesson.blocks&&lesson.blocks[0]&&Array.isArray(lesson.blocks[0].items))?lesson.blocks[0].items:[];',
      'var win=window;',
      'var snapEl=document.getElementById(\'packet-store-snapshot\');',
      'var app=document.getElementById("app");',
      'if(!app)return;',
      'app.replaceChildren();',
      'function cleanCode(t){var s=String(t||"");try{return s.normalize("NFC").replace(new RegExp("[^\\\\p{L}\\\\p{M}\\\\p{N} ._-]+","gu"),"").replace(/\\s+/g," ").trim().slice(0,40).trim();}catch(_){return s.replace(/[^\\w .-]+/g,"").replace(/\\s+/g," ").trim().slice(0,40).trim();}}',
      'function pad2(n){return String(n).padStart(2,"0");}',
      'function isoLocal(ms){var d=new Date(ms);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())+"T"+pad2(d.getHours())+":"+pad2(d.getMinutes())+":"+pad2(d.getSeconds());}',
      'function csvCell(v){var s=String(v==null?"":v);if(/^[\\uFEFF\\u00A0 \\t\\r\\n]*[=+\\-@|]|^[\\t\\r\\n]/.test(s))s="\'"+s;if(/[",\\r\\n]/.test(s))return "\\""+s.replace(/"/g,"\\"\\"")+"\\"";return s;}',
      'function gcdI(a,b){var x=Math.abs(Math.round(a)),y=Math.abs(Math.round(b));while(y){var t=x%y;x=y;y=t;}return x||1;}',
      'function flipOp(op){return op==="<"?">":(op===">"?"<":(op==="<="?">=":(op===">="?"<=":op)));}',
      'function parseRat(raw){var s=String(raw==null?"":raw).trim().replace(/\\u2212|\\u2013|\\u2014/g,"-").replace(/^\\$/,"").replace(/\\s+/g," ");if(!s)return null;if(/^-?\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?$/.test(s))s=s.replace(/,/g,"");var mm=/^(-?)(\\d+)\\s+(\\d+)\\s*\\/\\s*(\\d+)$/.exec(s);if(mm){var dm=Number(mm[4]);if(!dm)return null;return(mm[1]==="-"?-1:1)*(Number(mm[2])+Number(mm[3])/dm);}var fm=/^(-?\\d+)\\s*\\/\\s*(\\d+)$/.exec(s);if(fm){var df=Number(fm[2]);if(!df)return null;return Number(fm[1])/df;}if(/^-?(?:\\d+\\.?\\d*|\\.\\d+)$/.test(s)){var v=Number(s);return Number.isFinite(v)?v:null;}return null;}',
      'function parseSci(raw){var s=String(raw==null?"":raw).trim().replace(/\\u2212|\\u2013|\\u2014/g,"-").replace(/,/g,"");if(!s)return null;var sm=/^([+-]?(?:\\d+\\.?\\d*|\\.\\d+))\\s*(?:[\\u00d7x*]|\\\\times)\\s*10\\s*\\^\\s*\\{?\\s*([+-]?\\d+)\\s*\\}?$/i.exec(s);if(sm){var m=Number(sm[1]),e=Number(sm[2]);if(Number.isFinite(m)&&Number.isFinite(e)&&Math.abs(e)<=24){var out=m*Math.pow(10,e);return Number.isFinite(out)?out:null;}return null;}if(/^[+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[+-]?\\d+)?$/i.test(s)){var v=Number(s);return Number.isFinite(v)?v:null;}return null;}',
      'function parseRatioK(raw){var s=String(raw==null?"":raw).trim().replace(/\\u2212|\\u2013|\\u2014/g,"-");if(!s)return "";var pts=s.indexOf(":")>=0?s.split(":"):(/\\bto\\b/i.test(s)?s.split(/\\bto\\b/i):(s.indexOf("/")>=0?s.split("/"):[]));if(pts.length<2||pts.length>4)return "";var ns=[];for(var i=0;i<pts.length;i++){var n=Number(pts[i].trim());if(!Number.isFinite(n)||n<=0)return "";ns.push(Math.round(n*10000));}var g=ns[0];for(var j=1;j<ns.length;j++)g=gcdI(g,ns[j]);return g?("ratio:"+ns.map(function(v){return String(v/g);}).join(":")):"";}',
      'function normCompIneq(raw){var s=String(raw==null?"":raw).trim().replace(/\\u2212|\\u2013|\\u2014/g,"-").replace(/\\u2264/g,"<=").replace(/\\u2265/g,">=").replace(/\\s+/g,"");var cm=/^([^<>]+)(<=|>=|<|>)([^<>]+)(<=|>=|<|>)([^<>]+)$/.exec(s);if(!cm)return "";var a=cm[1],o1=cm[2],mid=cm[3],o2=cm[4],b=cm[5];var asc=(o1==="<"||o1==="<=")&&(o2==="<"||o2==="<=");var desc=(o1===">"||o1===">=")&&(o2===">"||o2===">=");if(!asc&&!desc)return "";return desc?(b.toLowerCase()+flipOp(o2)+mid.toLowerCase()+flipOp(o1)+a.toLowerCase()):(a.toLowerCase()+o1+mid.toLowerCase()+o2+b.toLowerCase());}',
      'function canLinSide(raw){var s=String(raw==null?"":raw).trim().replace(/\\u2212|\\u2013|\\u2014/g,"-").replace(/\\s+/g,"").toLowerCase();if(!s||/[()=<>|]/.test(s))return s;var pts=[],cur="";for(var i=0;i<s.length;i++){var ch=s.charAt(i);if((ch==="+"||ch==="-")&&i>0&&s.charAt(i-1)!=="^"){if(cur)pts.push(cur);cur=ch;}else cur+=ch;}if(cur)pts.push(cur);var seen={},out=[];for(var j=0;j<pts.length;j++){var p=pts[j].replace(/^\\+/,"");var m=/^(-?(?:\\d+(?:\\.\\d+)?(?:\\/\\d+)?)?)([a-z](?:\\^\\d+)?)?$/.exec(p);if(!m||(!m[1]&&!m[2]))return s;var vk=m[2]||"";if(seen[vk])return s;seen[vk]=1;var c=parseRat(m[1]===""?"1":(m[1]==="-"?"-1":m[1]));if(c===null)return s;out.push(vk+":"+String(Math.round(c*1e6)/1e6));}out.sort();return out.join("+");}',
      'function canonUnit(raw){var u=String(raw==null?"":raw).trim().toLowerCase().replace(/\\u00b2/g,"^2").replace(/\\u00b3/g,"^3").replace(/\\./g,"").replace(/\\s+/g," ");if(!u)return "";var m={min:"minute",mins:"minute",minute:"minute",minutes:"minute",hr:"hour",hrs:"hour",hour:"hour",hours:"hour",sec:"second",secs:"second",second:"second",seconds:"second","sq cm":"sq cm","cm^2":"sq cm","square cm":"sq cm","square centimeter":"sq cm","square centimeters":"sq cm","sq m":"sq m","m^2":"sq m","square m":"sq m","square meter":"sq m","square meters":"sq m","sq in":"sq in","in^2":"sq in","square in":"sq in","square inch":"sq in","square inches":"sq in","sq ft":"sq ft","ft^2":"sq ft","square ft":"sq ft","square foot":"sq ft","square feet":"sq ft","sq unit":"sq unit","sq units":"sq unit","square unit":"sq unit","square units":"sq unit","units^2":"sq unit","cu cm":"cu cm","cm^3":"cu cm","cubic cm":"cu cm","cubic centimeter":"cu cm","cubic centimeters":"cu cm","cu in":"cu in","in^3":"cu in","cubic in":"cu in","cubic inch":"cu in","cubic inches":"cu in","cu ft":"cu ft","ft^3":"cu ft","cubic ft":"cu ft","cubic foot":"cu ft","cubic feet":"cu ft","cu unit":"cu unit","cu units":"cu unit","cubic unit":"cu unit","cubic units":"cu unit",cm:"cm",centimeter:"cm",centimeters:"cm",mm:"mm",millimeter:"mm",millimeters:"mm",m:"m",meter:"m",meters:"m",km:"km",kilometer:"km",kilometers:"km",in:"in",inch:"in",inches:"in",ft:"ft",foot:"ft",feet:"ft",yd:"yd",yard:"yd",yards:"yd",mi:"mi",mile:"mi",miles:"mi",g:"g",gram:"g",grams:"g",kg:"kg",kilogram:"kg",kilograms:"kg",oz:"oz",ounce:"oz",ounces:"oz",lb:"lb",lbs:"lb",pound:"lb",pounds:"lb",ml:"ml",milliliter:"ml",milliliters:"ml",l:"l",liter:"l",liters:"l",cup:"cup",cups:"cup",deg:"degree",degree:"degree",degrees:"degree",pct:"%",percent:"%","%":"%"};if(Object.prototype.hasOwnProperty.call(m,u))return m[u];if(/^[a-z]{4,}s$/.test(u)&&!/(ss|us|is)$/.test(u))return u.slice(0,-1);return u;}',
      'function normPairEq(na,nb){if(!na||!nb)return false;if(na===nb)return true;var au=na.indexOf("|u:")>0,bu=nb.indexOf("|u:")>0;if(au&&!bu&&nb.indexOf("num:")===0)return na.slice(0,na.indexOf("|u:"))===nb;if(bu&&!au&&na.indexOf("num:")===0)return nb.slice(0,nb.indexOf("|u:"))===na;return false;}',
      'function normAns(raw,kind){var s=String(raw==null?"":raw).trim().replace(/\\u2212|\\u2013|\\u2014/g,"-").replace(/\\u2264/g,"<=").replace(/\\u2265/g,">=").replace(/\\s+/g," ").trim();if(!s)return "";var k=String(kind||"number").toLowerCase();if(k==="symbol"){if(s==="<"||s==="="||s===">"||s==="<="||s===">=")return s;var ls=s.toLowerCase();if(ls==="less"||ls==="less than"||ls==="lt")return "<";if(ls==="greater"||ls==="greater than"||ls==="gt")return ">";if(ls==="equal"||ls==="equals"||ls==="eq")return "=";return s;}if(k==="time"){var tm=/^(\\d{1,2})\\s*:\\s*(\\d{1,2})\\s*(am|pm)?$/i.exec(s);if(tm)return Number(tm[1])+":"+pad2(Number(tm[2]))+(tm[3]?(" "+tm[3].toLowerCase()):"");return s.toLowerCase();}if(k==="ratio"){var rk=parseRatioK(s);return rk||s.toLowerCase();}if(k==="scientific"){var sv=parseSci(s);return sv!==null?"num:"+String(Number(sv.toPrecision(10))):s.toLowerCase().replace(/\\s+/g,"");}if(k==="abs"){var am=/^\\|\\s*([^|]+)\\s*\\|$/.exec(s);if(am){var iv=parseRat(am[1].trim());if(iv!==null)return "num:"+String(Math.round(Math.abs(iv)*1e6)/1e6);}if(s.indexOf("=")>=0){var ap=s.split("=");if(ap.length===2){var al=ap[0].replace(/\\s+/g,"").toLowerCase(),ar=ap[1].replace(/\\s+/g,"").toLowerCase();return al<=ar?(al+"="+ar):(ar+"="+al);}}}if(k==="compound_inequality"||k==="inequality"){var ci=normCompIneq(s);if(ci)return "ci:"+ci;var im=/^([^<>]+?)\\s*(<=|>=|<|>)\\s*([^<>]+)$/.exec(s);if(im){var il=im[1].replace(/\\s+/g,"").toLowerCase(),io=im[2],ir=im[3].replace(/\\s+/g,"").toLowerCase();if(/^[a-z]$/.test(ir)&&!/^[a-z]$/.test(il))return "ineq:"+ir+flipOp(io)+il;return "ineq:"+il+io+ir;}}if(k==="binomial")return s.toLowerCase().replace(/\\u00b2/g,"^2").replace(/\\u00b3/g,"^3").replace(/\\s+/g,"");if(k==="equation"&&s.indexOf("=")>=0){var ep=s.split("=");if(ep.length===2){var el=ep[0].trim(),er=ep[1].trim();if(/^[a-z]$/i.test(el)&&parseRat(er)!==null)return "num:"+String(Math.round(parseRat(er)*1e6)/1e6);if(/^[a-z]$/i.test(er)&&parseRat(el)!==null)return "num:"+String(Math.round(parseRat(el)*1e6)/1e6);var cl=canLinSide(el),cr=canLinSide(er);return "eq:"+(cl<=cr?(cl+"="+cr):(cr+"="+cl));}}var eq=/^[a-z]\\s*=\\s*(.+)$/i.exec(s);if(eq&&parseRat(eq[1].trim())!==null)s=eq[1].trim();var r=parseRat(s);if(r!==null)return "num:"+String(Math.round(r*1e6)/1e6);var ul=/^(-?(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d+)?(?:\\s+\\d+\\/\\d+|\\/\\d+)?)\\s+([a-z][a-z0-9\\s.^/\\u00b2\\u00b3-]*)$/i.exec(s);if(ul){var ru=parseRat(ul[1]);if(ru!==null){var cu=canonUnit(ul[2]);return "num:"+String(Math.round(ru*1e6)/1e6)+(cu?("|u:"+cu):"");}}return s.toLowerCase();}',
      'function keypadMeta(k){if(k==="\\u25a1/\\u25a1")return {ins:"()/()",back:4,label:"Fraction template"};if(k==="\\u25a1^\\u25a1")return {ins:"^",back:0,label:"Exponent"};if(k==="\\u221a\\u25a1")return {ins:"\\u221a()",back:1,label:"Square root template"};if(k==="\\u232b")return {ins:"__BS__",back:0,label:"Backspace"};return {ins:k,back:0,label:""};}',
      'function applyKeypadKey(el,k){var v=String(el.value||"");var st=typeof el.selectionStart==="number"?el.selectionStart:v.length;var en=typeof el.selectionEnd==="number"?el.selectionEnd:v.length;var meta=keypadMeta(k);if(meta.ins==="__BS__"){if(en>st){el.value=v.slice(0,st)+v.slice(en);if(typeof el.setSelectionRange==="function")el.setSelectionRange(st,st);}else if(st>0){el.value=v.slice(0,st-1)+v.slice(en);if(typeof el.setSelectionRange==="function")el.setSelectionRange(st-1,st-1);}}else{el.value=v.slice(0,st)+meta.ins+v.slice(en);var pos=st+meta.ins.length-meta.back;if(typeof el.setSelectionRange==="function")el.setSelectionRange(pos,pos);}}',
      'function isMatch(val,it){var list=Array.isArray(it.accepted)&&it.accepted.length?it.accepted:[it.target];var k=String(it.answerKind||"auto").toLowerCase();var mrK=k==="abs"?"auto":k;if(MR&&typeof MR.areEquivalent==="function"){for(var j=0;j<list.length;j++){if(MR.areEquivalent(val,list[j],mrK))return true;if(k==="compound_inequality"&&MR.areEquivalent(val,list[j],"inequality"))return true;}}var nv=normAns(val,k);if(!nv)return false;var itemUnit=it&&it.unit?canonUnit(it.unit):"";for(var i=0;i<list.length;i++){var nt=normAns(list[i],k);if(itemUnit&&nt.indexOf("num:")===0&&nt.indexOf("|u:")<0&&nv.indexOf("|u:")>0){if(nv===nt+"|u:"+itemUnit)return true;continue;}if(normPairEq(nv,nt))return true;}return false;}',
      'function renderMathInto(host,txt,forceMath){host.replaceChildren();var s=String(txt==null?"":txt);if(!s)return;var looksMath=forceMath||(MR&&typeof MR.hasMathNotation==="function"&&MR.hasMathNotation(s))||/(?:^|[\\s(=])-?\\d+\\s*[+\\-\\u2212\\u00d7\\u00f7=<>\\u2264\\u2265]|\\d+[xyzn]\\b|\\|[^|]+\\||\\d+(?:\\.\\d+)?\\s*(?:[\\u00d7x*]\\s*10\\^|e[+-]?\\d+)|\\b\\d+\\s*:\\s*\\d+\\b/i.test(s);if(MR&&typeof MR.renderMathNodes==="function"&&looksMath){var node=MR.renderMathNodes(document,s,{lang:speechLang});if(node){if(host.tagName==="BUTTON"&&!host.getAttribute("aria-label")){var srSpan=node.querySelector&&node.querySelector(".sr-only");var spokenLbl=srSpan?String(srSpan.textContent||"").trim():"";if(spokenLbl){host.setAttribute("aria-label",spokenLbl);srSpan.setAttribute("aria-hidden","true");}}host.appendChild(node);return;}}host.textContent=s;}',
      'function buildSvgDisclosure(svgNode,wasOpen){var aria=String(svgNode.getAttribute("aria-label")||"").trim();var tEl=svgNode.querySelector("title");var ttl=tEl?String(tEl.textContent||"").trim():"";var sum=aria||ttl;var labs=[],seen={};Array.prototype.forEach.call(svgNode.querySelectorAll("text"),function(tx){var s=String(tx.textContent||"").replace(/\\s+/g," ").trim();if(s&&!seen[s]){seen[s]=1;labs.push(s);}});if(!sum&&!labs.length)return null;var rows=[];if(sum)rows.push(["Visual overview",sum]);if(labs.length)rows.push(["Labels shown",labs.slice(0,24).join(" · ")]);var det=document.createElement("details");det.className="math-model-table-disclosure";det.setAttribute("data-model-kind","visual_math_svg");if(wasOpen)det.open=true;var sm=document.createElement("summary");sm.textContent="Show visual model as text and table";det.appendChild(sm);var bd=document.createElement("div");bd.className="math-model-table-body";var tbl=document.createElement("table");tbl.className="math-model-data-table";var cap=document.createElement("caption");cap.textContent=sum||"Visual math model details";tbl.appendChild(cap);var thd=document.createElement("thead"),hr=document.createElement("tr");["Feature","Shown in visual"].forEach(function(h){var th=document.createElement("th");th.setAttribute("scope","col");th.textContent=h;hr.appendChild(th);});thd.appendChild(hr);tbl.appendChild(thd);var tbd=document.createElement("tbody");rows.forEach(function(r){var tr=document.createElement("tr"),th=document.createElement("th"),td=document.createElement("td");th.setAttribute("scope","row");th.textContent=r[0];td.textContent=r[1];tr.appendChild(th);tr.appendChild(td);tbd.appendChild(tr);});tbl.appendChild(tbd);bd.appendChild(tbl);det.appendChild(bd);return det;}',
      'function mountSvg(host,svgStr){var wasOpen=!!(host&&host.querySelector&&host.querySelector("details.math-model-table-disclosure[open]"));host.replaceChildren();if(!svgStr){host.hidden=true;return;}try{var doc=new DOMParser().parseFromString(svgStr,"text/html");var rootEl=doc&&doc.querySelector("svg");if(!rootEl){host.hidden=true;return;}Array.prototype.forEach.call(rootEl.querySelectorAll("script,foreignObject"),function(n){n.remove();});rootEl.setAttribute("focusable","false");var imported=document.importNode(rootEl,true);host.appendChild(imported);var disc=buildSvgDisclosure(imported,wasOpen);if(disc)host.appendChild(disc);host.hidden=false;}catch(_){host.hidden=true;}}',
      'function buildSketchPad(){',
      '  var fold=document.createElement("details");fold.className="vp-sketch-fold";fold.setAttribute("data-vp-sketch","1");',
      '  var sum=document.createElement("summary");sum.textContent="Scratch Pad (Draw / Grid)";fold.appendChild(sum);',
      '  var body=document.createElement("div");body.className="vp-sketch-body";',
      '  var bar=document.createElement("div");bar.className="vp-sketch-bar";bar.setAttribute("role","toolbar");bar.setAttribute("aria-label","Scratch pad tools");',
      '  var tool="pen",gridOn=true,strokes=[],drawing=false,curStroke=null;',
      '  var penBtn=document.createElement("button");penBtn.type="button";penBtn.className="btn vp-sk-btn";penBtn.setAttribute("data-vp-sketch-tool","pen");penBtn.setAttribute("aria-pressed","true");penBtn.textContent="Pen";',
      '  var erBtn=document.createElement("button");erBtn.type="button";erBtn.className="btn vp-sk-btn";erBtn.setAttribute("data-vp-sketch-tool","eraser");erBtn.setAttribute("aria-pressed","false");erBtn.textContent="Eraser";',
      '  var grBtn=document.createElement("button");grBtn.type="button";grBtn.className="btn vp-sk-btn";grBtn.setAttribute("data-vp-sketch-grid","1");grBtn.setAttribute("aria-pressed","true");grBtn.textContent="Dot Grid";',
      '  var unBtn=document.createElement("button");unBtn.type="button";unBtn.className="btn vp-sk-btn";unBtn.setAttribute("data-vp-sketch-undo","1");unBtn.textContent="Undo";',
      '  var clBtn=document.createElement("button");clBtn.type="button";clBtn.className="btn vp-sk-btn";clBtn.setAttribute("data-vp-sketch-clear","1");clBtn.textContent="Clear";',
      '  bar.appendChild(penBtn);bar.appendChild(erBtn);bar.appendChild(grBtn);bar.appendChild(unBtn);bar.appendChild(clBtn);body.appendChild(bar);',
      '  var cvs=document.createElement("canvas");cvs.className="vp-sketch-canvas";cvs.width=520;cvs.height=220;cvs.setAttribute("data-vp-sketch-canvas","1");cvs.setAttribute("aria-label","Local offline scratch drawing canvas (not saved)");body.appendChild(cvs);',
      '  var g=null;try{g=cvs.getContext("2d");}catch(_){g=null;}',
      '  function redraw(){if(!g)return;g.clearRect(0,0,cvs.width,cvs.height);g.fillStyle="#ffffff";g.fillRect(0,0,cvs.width,cvs.height);if(gridOn){g.fillStyle="#cbd5e1";for(var gx=20;gx<cvs.width;gx+=20){for(var gy=20;gy<cvs.height;gy+=20){g.fillRect(gx-1,gy-1,2,2);}}}strokes.forEach(function(st){if(!st.pts.length)return;g.save();g.lineCap="round";g.lineJoin="round";g.strokeStyle=st.eraser?"#ffffff":"#0f172a";g.lineWidth=st.eraser?16:2.6;g.beginPath();g.moveTo(st.pts[0][0],st.pts[0][1]);for(var i=1;i<st.pts.length;i++)g.lineTo(st.pts[i][0],st.pts[i][1]);if(st.pts.length===1)g.lineTo(st.pts[0][0]+0.1,st.pts[0][1]+0.1);g.stroke();g.restore();});}',
      '  function ptOf(ev){var r=cvs.getBoundingClientRect();var sx=r.width?cvs.width/r.width:1,sy=r.height?cvs.height/r.height:1;var cx=ev.touches&&ev.touches[0]?ev.touches[0].clientX:ev.clientX;var cy=ev.touches&&ev.touches[0]?ev.touches[0].clientY:ev.clientY;return [(cx-r.left)*sx,(cy-r.top)*sy];}',
      '  function startDraw(ev){if(!g)return;drawing=true;curStroke={eraser:tool==="eraser",pts:[ptOf(ev)]};strokes.push(curStroke);if(strokes.length>120)strokes.shift();redraw();}',
      '  function moveDraw(ev){if(!drawing||!curStroke)return;if(ev.cancelable)ev.preventDefault();curStroke.pts.push(ptOf(ev));redraw();}',
      '  function endDraw(){drawing=false;curStroke=null;}',
      '  cvs.addEventListener("pointerdown",startDraw);cvs.addEventListener("pointermove",moveDraw);cvs.addEventListener("pointerup",endDraw);cvs.addEventListener("pointercancel",endDraw);',
      '  penBtn.addEventListener("click",function(){tool="pen";penBtn.setAttribute("aria-pressed","true");erBtn.setAttribute("aria-pressed","false");});',
      '  erBtn.addEventListener("click",function(){tool="eraser";erBtn.setAttribute("aria-pressed","true");penBtn.setAttribute("aria-pressed","false");});',
      '  grBtn.addEventListener("click",function(){gridOn=!gridOn;grBtn.setAttribute("aria-pressed",String(gridOn));redraw();});',
      '  unBtn.addEventListener("click",function(){if(strokes.length){strokes.pop();redraw();}});',
      '  clBtn.addEventListener("click",function(){strokes=[];redraw();});',
      '  redraw();fold.appendChild(body);return fold;',
      '}',
      'var activeAudio=null,speakingBtn=null,speechSeq=0,stopReadBtn=null,srStatus=null;',
      'function setSpeechNote(msg){if(srStatus)srStatus.textContent=String(msg||"");}',
      'function stopSpeaking(announce){speechSeq+=1;if(activeAudio){try{activeAudio.onended=activeAudio.onerror=null;activeAudio.pause();activeAudio.currentTime=0;}catch(_){}activeAudio=null;}try{if(window.speechSynthesis&&typeof window.speechSynthesis.cancel==="function")window.speechSynthesis.cancel();}catch(_){}if(speakingBtn){speakingBtn.classList.remove("vp-speaking");speakingBtn.setAttribute("aria-pressed","false");speakingBtn=null;}if(stopReadBtn)stopReadBtn.hidden=true;if(announce)setSpeechNote("Stopped reading aloud.");}',
      'function speakMathFallback(txt){return String(txt||"").replace(/\\|\\s*([^|]+?)\\s*\\|/g," the absolute value of $1 ").replace(/\\u221a\\s*\\(([^)]+)\\)/g," square root of $1 ").replace(/\\u221a\\s*([A-Za-z0-9.]+)/g," square root of $1 ").replace(/\\u00b2/g," squared ").replace(/\\u00b3/g," cubed ").replace(/\\u00d7/g," times ").replace(/\\u00f7/g," divided by ").replace(/\\u2212/g," minus ").replace(/<=|\\u2264/g," is less than or equal to ").replace(/>=|\\u2265/g," is greater than or equal to ").replace(/!=|\\u2260/g," is not equal to ").replace(/=/g," equals ").replace(/</g," less than ").replace(/>/g," greater than ").replace(/\\s+/g," ").trim();}',
      'function speakLocal(txt,btn,audioUri){if(btn&&btn===speakingBtn){stopSpeaking(true);return;}stopSpeaking(false);var seq=speechSeq;function finishSpeak(){if(seq!==speechSeq)return;activeAudio=null;if(speakingBtn){speakingBtn.classList.remove("vp-speaking");speakingBtn.setAttribute("aria-pressed","false");speakingBtn=null;}if(stopReadBtn)stopReadBtn.hidden=true;}function runDeviceVoice(){if(seq!==speechSeq)return;if(!window.speechSynthesis||typeof SpeechSynthesisUtterance!=="function"){finishSpeak();setSpeechNote("Read aloud is unavailable on this device.");return;}try{var vs=typeof window.speechSynthesis.getVoices==="function"?(window.speechSynthesis.getVoices()||[]):[];var loc=vs.filter(function(v){return v&&v.localService===true;});if(typeof window.speechSynthesis.getVoices==="function"&&!loc.length){finishSpeak();setSpeechNote("No on-device voice is ready for Read aloud.");return;}var clean=((MR&&typeof MR.toSpokenMath==="function")?MR.toSpokenMath(txt,speechLang):speakMathFallback(txt)).slice(0,500);var u=new SpeechSynthesisUtterance(clean);if(loc.length){var pref=speechLang!=="en"?loc.find(function(v){return String(v.lang||"").toLowerCase().indexOf(speechLang)===0;}):null;var en=loc.find(function(v){return /^en\\b/i.test(v.lang||"");});u.voice=pref||en||loc[0];u.lang=u.voice.lang||"en-US";}else{u.lang="en-US";}u.rate=0.95;speakingBtn=btn||null;if(speakingBtn){speakingBtn.classList.add("vp-speaking");speakingBtn.setAttribute("aria-pressed","true");}if(stopReadBtn)stopReadBtn.hidden=false;u.onend=u.onerror=finishSpeak;window.speechSynthesis.speak(u);}catch(_){finishSpeak();setSpeechNote("Read aloud is unavailable on this device.");}}if(audioUri&&typeof audioUri==="string"&&audioUri.indexOf("data:audio/")===0&&typeof Audio==="function"){try{var a=new Audio(audioUri);activeAudio=a;speakingBtn=btn||null;if(speakingBtn){speakingBtn.classList.add("vp-speaking");speakingBtn.setAttribute("aria-pressed","true");}if(stopReadBtn)stopReadBtn.hidden=false;a.onended=finishSpeak;a.onerror=function(){if(seq!==speechSeq)return;activeAudio=null;runDeviceVoice();};var prm=a.play();if(prm&&typeof prm.catch==="function")prm.catch(function(){if(seq!==speechSeq)return;activeAudio=null;runDeviceVoice();});return;}catch(_){activeAudio=null;}}runDeviceVoice();}',
      'window.addEventListener("pagehide",function(){stopSpeaking(false);});',
      'document.addEventListener("keydown",function(ev){if(!ev||ev.repeat||ev.isComposing||ev.ctrlKey||ev.metaKey||ev.altKey)return;if(ev.key==="Escape"&&(speakingBtn||activeAudio||(window.speechSynthesis&&window.speechSynthesis.speaking))){ev.preventDefault();stopSpeaking(true);}});',
      'function relaySave(message){if(win.parent&&win.parent!==win){try{win.parent.postMessage(message,\'*\');return true;}catch(_){}}return false;}',
      'var skipBtn=document.createElement("button");skipBtn.type="button";skipBtn.className="vp-skip";skipBtn.textContent=(isCheck?"Skip to math check":"Skip to math practice");skipBtn.addEventListener("click",function(){var tgt=(!workSec.hidden?(document.getElementById("vp-prompt")||workSec):document.getElementById("vp-learner")||startSec)||app;if(tgt){if(tgt.tabIndex<0&&!tgt.matches("input,button,select,textarea,a"))tgt.tabIndex=-1;tgt.focus();}});app.appendChild(skipBtn);',
      'var top=document.createElement("div");top.className="vp-top";',
      'var h1=document.createElement("h1");h1.textContent=lesson.title||(isCheck?"Visual Math Check":"Visual Math Practice");top.appendChild(h1);',
      'var tools=document.createElement("div");tools.className="vp-tools";',
      'var szBtn=document.createElement("button");szBtn.type="button";szBtn.className="btn";szBtn.id="vp-text-size";szBtn.setAttribute("aria-pressed","false");szBtn.textContent="Larger text (A+)";',
      'szBtn.addEventListener("click",function(){var on=document.body.classList.toggle("vp-lg");szBtn.setAttribute("aria-pressed",String(on));szBtn.textContent=on?"Normal text (A)":"Larger text (A+)";});',
      'var hcBtn=document.createElement("button");hcBtn.type="button";hcBtn.className="btn";hcBtn.id="vp-contrast";hcBtn.setAttribute("aria-pressed","false");hcBtn.textContent="High contrast";',
      'hcBtn.addEventListener("click",function(){var on=document.body.classList.toggle("vp-hc");hcBtn.setAttribute("aria-pressed",String(on));hcBtn.textContent=on?"Standard contrast":"High contrast";});',
      'stopReadBtn=document.createElement("button");stopReadBtn.type="button";stopReadBtn.className="btn vp-stop-read";stopReadBtn.id="vp-stop-read";stopReadBtn.hidden=true;stopReadBtn.textContent="Stop reading";stopReadBtn.setAttribute("aria-label","Stop reading aloud");stopReadBtn.addEventListener("click",function(){stopSpeaking(true);});',
      'tools.appendChild(szBtn);tools.appendChild(hcBtn);tools.appendChild(stopReadBtn);top.appendChild(tools);app.appendChild(top);',
      'srStatus=document.createElement("p");srStatus.id="vp-sr-status";srStatus.className="sr-only";srStatus.setAttribute("role","status");srStatus.setAttribute("aria-live","polite");srStatus.setAttribute("aria-atomic","true");app.appendChild(srStatus);',
      'var meta=document.createElement("p");meta.className="meta";meta.textContent=(isCheck?"Offline visual math check":"Offline visual math practice")+" · Zero AI · Zero account · Zero network.";app.appendChild(meta);',
      'if(lesson.homeBanner){var hb=document.createElement("div");hb.className="vp-lang";hb.id="vp-home-banner";hb.setAttribute("dir",lesson.homeBanner.dir==="rtl"?"rtl":"ltr");hb.setAttribute("lang",lesson.homeBanner.code||"");if(lesson.homeBanner.text){var hst=document.createElement("strong");hst.textContent=(lesson.homeBanner.heading||lesson.homeBanner.name)+": ";hb.appendChild(hst);hb.appendChild(document.createTextNode(lesson.homeBanner.text+(lesson.homeBanner.badge?(" ("+lesson.homeBanner.badge+")"):"")));}if(!isCheck&&Array.isArray(lesson.homeBanner.glossary)&&lesson.homeBanner.glossary.length){var gl=document.createElement("p");gl.className="vp-gloss";gl.textContent=lesson.homeBanner.glossary.map(function(g){return g.tr?(g.en+" = "+g.tr):g.en;}).join(" · ");hb.appendChild(gl);}app.appendChild(hb);}',
      'var startSec=document.createElement("section");startSec.id="vp-start-sec";startSec.className="vp-card";',
      'var lf=document.createElement("div");lf.className="field";',
      'var ll=document.createElement("label");ll.setAttribute("for","vp-learner");ll.textContent="Your code name (no real name)";',
      'var li=document.createElement("input");li.type="text";li.id="vp-learner";li.maxLength=40;li.autocomplete="off";li.spellcheck=false;li.placeholder="e.g., BlueFox";',
      '(function(){var rawH=String((window.location&&window.location.hash)||"").replace(/^#/,"");var pick="";if(rawH){var m=/(?:^|&)(?:learner|code)=([^&]+)/i.exec(rawH);pick=m?m[1]:(rawH.indexOf("=")<0?rawH:"");if(pick){try{pick=decodeURIComponent(pick.replace(/\\+/g," "));}catch(_){}}}var c=cleanCode(pick||lesson.defaultLearner||"");if(c)li.value=c;})();',
      'lf.appendChild(ll);lf.appendChild(li);startSec.appendChild(lf);',
      'var startBtn=document.createElement("button");startBtn.type="button";startBtn.className="btn btn-primary";startBtn.id="vp-start";startBtn.textContent=(isCheck?"Start check (":"Start practice (")+baseItems.length+(baseItems.length===1?" problem)":" problems)");',
      'startSec.appendChild(startBtn);app.appendChild(startSec);',
      'var workSec=document.createElement("section");workSec.id="vp-work";workSec.className="vp-card";workSec.hidden=true;app.appendChild(workSec);',
      'var doneSec=document.createElement("section");doneSec.id="vp-done";doneSec.className="vp-card";doneSec.hidden=true;app.appendChild(doneSec);',
      'var queue=[],qIdx=0,startedAt=Date.now(),turnStart=Date.now(),resultsById={},curTries=0,curAnswered=false;',
      'function initQueue(){queue=baseItems.map(function(it){return {item:it,isRecheck:false,recheckNum:0};});qIdx=0;startedAt=Date.now();resultsById={};}',
      'function ensureRec(it){if(!resultsById[it.id]){resultsById[it.id]={item:it,responses:[],firstTry:null,correct:false,hintUsed:false,autoHintUsed:false,maxHintStep:0,lastHinted:false,fadedPassed:false,rechecked:false,tries:0,timeMs:0,diags:[]};}return resultsById[it.id];}',
      'function placeholderFor(k){if(k==="time")return "e.g., 2:50";if(k==="fraction"||k==="mixed")return "e.g., 3/4";if(k==="ratio")return "e.g., 3:4";if(k==="scientific")return "e.g., 3.2 \\u00d7 10^4 or 3.2e4";if(k==="abs")return "e.g., 7 or |x - 3| = 5";if(k==="compound_inequality")return "e.g., -2 < x <= 5";if(k==="inequality")return "e.g., x >= 5";if(k==="binomial")return "e.g., (x + 3)(x + 4)";if(k==="ordered_pair")return "e.g., (3, -2)";if(k==="equation")return "e.g., y = 2x + 3";if(k==="expression")return "e.g., 2x + 5";return "Type your answer";}',
      'function keypadFor(k){if(k==="ratio")return ["0","1","2","3","4","5","6","7","8","9",":","\\u25a1/\\u25a1","/","\\u232b"];if(k==="scientific")return ["0","1","2","3","4","5","6","7","8","9",".","-","\\u00d7","\\u25a1^\\u25a1","e","\\u232b"];if(k==="abs")return ["|","x","y","n","-","+","=","(",")","0","1","2","3","4","5","6","7","8","9","\\u25a1/\\u25a1","\\u232b"];if(k==="compound_inequality"||k==="inequality")return ["x","y","n","<",">","\\u2264","\\u2265","-","(",")","0","1","2","3","4","5","6","7","8","9","\\u25a1/\\u25a1","\\u232b"];if(k==="equation")return ["y","x","n","=","+","-","\\u25a1/\\u25a1","\\u25a1^\\u25a1","\\u221a\\u25a1","(",")","0","1","2","3","4","5","6","7","8","9","\\u232b"];if(k==="binomial"||k==="expression")return ["x","y","n","\\u25a1^\\u25a1","\\u221a\\u25a1","\\u25a1/\\u25a1","+","-","=","(",")","0","1","2","3","4","5","6","7","8","9","\\u232b"];if(k==="ordered_pair")return ["(",")",",","-","0","1","2","3","4","5","6","7","8","9","\\u25a1/\\u25a1","/","\\u232b"];if(k==="time")return ["0","1","2","3","4","5","6","7","8","9",":","\\u232b"];return ["0","1","2","3","4","5","6","7","8","9",".","\\u25a1/\\u25a1","\\u25a1^\\u25a1","\\u221a\\u25a1","/","-","(",")","x","y","n","\\u232b"];}'
    ];

    if (isCheck) {
      // Strictly stripped Check runtime: zero hint ladder, zero worked solutions, zero delayed returns.
      scriptLines = scriptLines.concat([
        'function renderTurn(){',
        '  stopSpeaking(false);',
        '  if(qIdx>=queue.length){renderDone();return;}',
        '  var it=queue[qIdx].item;curTries=0;curAnswered=false;turnStart=Date.now();',
        '  workSec.replaceChildren();',
        '  var head=document.createElement("div");head.className="vp-head";',
        '  var prog=document.createElement("span");prog.className="vp-badge";prog.id="vp-progress";prog.textContent="Problem "+(qIdx+1)+" of "+queue.length;',
        '  head.appendChild(prog);',
        '  if(it.audio||(window.speechSynthesis&&typeof SpeechSynthesisUtterance==="function")){var sp=document.createElement("button");sp.type="button";sp.className="btn vp-speak";sp.textContent="Read aloud";sp.setAttribute("aria-pressed","false");sp.setAttribute("aria-label","Read problem "+(qIdx+1)+" aloud");sp.addEventListener("click",function(){speakLocal(it.prompt,sp,it.audio);});head.appendChild(sp);}',
        '  workSec.appendChild(head);',
        '  var pr=document.createElement("h2");pr.className="vp-prompt";pr.id="vp-prompt";renderMathInto(pr,it.prompt,false);workSec.appendChild(pr);',
        '  var visPrompt=document.createElement("div");visPrompt.className="vp-svg-box";visPrompt.id="vp-svg-prompt";mountSvg(visPrompt,it.svgPrompt);workSec.appendChild(visPrompt);',
        '  var ansWrap=document.createElement("div");ansWrap.className="vp-ans-wrap";',
        '  var inp=null,selectedChoice="",mcBtns=[],padBtns=[];',
        '  if(it.inputMode==="mc"&&it.choices&&it.choices.length){',
        '    var chBox=document.createElement("div");chBox.className="vp-choices";chBox.setAttribute("role","radiogroup");chBox.setAttribute("aria-label",it.prompt);',
        '    function pickChoice(idx,moveFocus){if(curAnswered)return;selectedChoice=it.choices[idx];mcBtns.forEach(function(b,bi){b.setAttribute("aria-checked",String(bi===idx));b.tabIndex=bi===idx?0:-1;});if(moveFocus&&mcBtns[idx])mcBtns[idx].focus();}',
        '    it.choices.forEach(function(ch,ci){',
        '      var cb=document.createElement("button");cb.type="button";cb.className="btn vp-choice";cb.setAttribute("role","radio");cb.setAttribute("data-vp-choice",ch);cb.setAttribute("aria-checked","false");cb.tabIndex=ci===0?0:-1;renderMathInto(cb,ch,false);',
        '      cb.addEventListener("click",function(){pickChoice(ci,false);});',
        '      cb.addEventListener("keydown",function(ev){if(curAnswered)return;if(ev.key==="ArrowDown"||ev.key==="ArrowRight"){ev.preventDefault();pickChoice((ci+1)%it.choices.length,true);}else if(ev.key==="ArrowUp"||ev.key==="ArrowLeft"){ev.preventDefault();pickChoice((ci-1+it.choices.length)%it.choices.length,true);}else if(ev.key==="Home"){ev.preventDefault();pickChoice(0,true);}else if(ev.key==="End"){ev.preventDefault();pickChoice(it.choices.length-1,true);}});',
        '      mcBtns.push(cb);chBox.appendChild(cb);',
        '    });',
        '    ansWrap.appendChild(chBox);',
        '  }else{',
        '    var inRow=document.createElement("div");inRow.className="vp-in-row";',
        '    inp=document.createElement("input");inp.type="text";inp.id="vp-input";inp.className="vp-input";inp.maxLength=80;inp.autocomplete="off";inp.spellcheck=false;inp.setAttribute("aria-label","Your answer for "+it.prompt);inp.placeholder=placeholderFor(it.answerKind);',
        '    inRow.appendChild(inp);',
        '    if(it.unit){var un=document.createElement("span");un.className="vp-unit";un.textContent=it.unit;inRow.appendChild(un);}',
        '    ansWrap.appendChild(inRow);',
        '    var pad=document.createElement("div");pad.className="vp-pad";pad.setAttribute("role","group");pad.setAttribute("aria-label","Math keypad");',
        '    var keys=keypadFor(it.answerKind);',
        '    var seenK={};',
        '    keys.forEach(function(k){if(seenK[k])return;seenK[k]=1;var kb=document.createElement("button");kb.type="button";kb.className="btn vp-key";kb.textContent=k;var km=keypadMeta(k);if(km.label)kb.setAttribute("aria-label",km.label);kb.addEventListener("click",function(){if(curAnswered||!inp)return;applyKeypadKey(inp,k);inp.focus();});padBtns.push(kb);pad.appendChild(kb);});',
        '    ansWrap.appendChild(pad);',
        '  }',
        '  workSec.appendChild(ansWrap);',
        '  workSec.appendChild(buildSketchPad());',
        '  var fb=document.createElement("p");fb.id="vp-fb";fb.className="vp-fb";fb.setAttribute("role","status");fb.setAttribute("aria-live","polite");fb.hidden=true;workSec.appendChild(fb);',
        '  var acts=document.createElement("div");acts.className="actions";',
        '  var checkBtn=document.createElement("button");checkBtn.type="button";checkBtn.className="btn btn-primary";checkBtn.id="vp-check";checkBtn.textContent="Save answer";acts.appendChild(checkBtn);',
        '  var nextBtn=document.createElement("button");nextBtn.type="button";nextBtn.className="btn btn-primary";nextBtn.id="vp-next";nextBtn.textContent="Next problem";nextBtn.hidden=true;acts.appendChild(nextBtn);',
        '  workSec.appendChild(acts);',
        '  function submit(){',
        '    if(curAnswered)return;',
        '    var val=inp?String(inp.value||"").trim():selectedChoice;',
        '    if(!val){fb.className="vp-fb vp-note";fb.textContent="Enter or choose an answer first.";fb.hidden=false;return;}',
        '    curTries+=1;',
        '    var rec=ensureRec(it);',
        '    rec.tries+=1;rec.responses.push(val);rec.timeMs+=Math.max(0,Date.now()-turnStart);turnStart=Date.now();',
        '    var ok=isMatch(val,it);',
        '    rec.firstTry=ok;rec.correct=ok;curAnswered=true;',
        '    if(inp)inp.disabled=true;mcBtns.forEach(function(b){b.disabled=true;});padBtns.forEach(function(b){b.disabled=true;});checkBtn.hidden=true;',
        '    fb.className="vp-fb vp-note";fb.textContent="Answer recorded.";fb.hidden=false;',
        '    nextBtn.hidden=false;nextBtn.focus();',
        '  }',
        '  checkBtn.addEventListener("click",submit);',
        '  if(inp)inp.addEventListener("keydown",function(ev){if(ev.key==="Enter"){ev.preventDefault();submit();}});',
        '  nextBtn.addEventListener("click",function(){qIdx+=1;renderTurn();});',
        '  if(inp)inp.focus();',
        '}',
        'function buildCsv(){',
        '  var now=Date.now(),code=cleanCode(li.value)||"Student",dur=Math.max(1,Math.round((now-startedAt)/1000));',
        '  var sid="vchk-"+lesson.prefix+"-"+String(now).slice(-8);',
        '  var hdr=["format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"];',
        '  var rows=[hdr.join(",")];',
        '  baseItems.forEach(function(it,idx){',
        '    var rec=resultsById[it.id]||{responses:[],firstTry:false,correct:false,tries:0,timeMs:0};',
        '    var resp=rec.responses.length?rec.responses.join(" | "):"not_yet";',
        '    rows.push(["alloflow-packet-result/1",sid,lesson.lessonId,"1",lesson.form,"check",code,isoLocal(startedAt),isoLocal(now),dur,idx+1,it.id,lesson.activity,lesson.studioTitle,"1",it.word,it.target,resp,rec.correct?"1":"0",rec.firstTry?"1":"0",String(Math.max(1,rec.tries)),String(Math.round(rec.timeMs||0)),"visual_check",""].map(csvCell).join(","));',
        '  });',
        '  return {code:code,csv:"\\ufeff"+rows.join("\\r\\n")+"\\r\\n"};',
        '}',
        'function renderDone(){',
        '  workSec.hidden=true;doneSec.hidden=false;doneSec.replaceChildren();',
        '  var h2=document.createElement("h2");h2.textContent="Check complete";doneSec.appendChild(h2);',
        '  var sumP=document.createElement("p");sumP.id="vp-summary";sumP.textContent="You completed "+baseItems.length+(baseItems.length===1?" check item.":" check items.");doneSec.appendChild(sumP);',
        '  var acts=document.createElement("div");acts.className="actions";',
        '  var saveBtn=document.createElement("button");saveBtn.type="button";saveBtn.className="btn btn-primary";saveBtn.id="vp-save-csv";saveBtn.textContent="Save my results (.csv)";',
        '  acts.appendChild(saveBtn);doneSec.appendChild(acts);',
        '  var st=document.createElement("p");st.id="vp-done-status";st.className="meta";st.setAttribute("role","status");st.setAttribute("aria-live","polite");doneSec.appendChild(st);',
        '  saveBtn.addEventListener("click",function(){',
        '    var out=buildCsv();',
        '    var safe=out.code.replace(/[^A-Za-z0-9._-]+/g,"-").replace(/^-+|-+$/g,"")||"Student";',
        '    var fname="Packets-"+lesson.form+"-"+safe+"-"+isoLocal(Date.now()).slice(0,10)+".csv";',
        '    if(relaySave({kind:"alloflow-packet-save",name:fname,text:out.csv,type:"text/csv;charset=utf-8"})){st.textContent="Sent CSV results for "+out.code+" to your teacher portal.";return;}',
        '    var blob=new Blob([out.csv],{type:"text/csv;charset=utf-8"});var url=URL.createObjectURL(blob);',
        '    var a=document.createElement("a");a.href=url;a.download=fname;a.hidden=true;var okD=false;',
        '    try{document.body.appendChild(a);a.click();okD=true;}finally{if(a.parentNode)a.parentNode.removeChild(a);setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},okD?10000:0);}',
        '    if(okD)st.textContent="Saved "+fname+". Turn this file in to your teacher.";',
        '  });',
        '}'
      ]);
    } else {
      // Practice runtime with keyboard-accessible 3-Step Hint Ladder + delayed return + diagnostic coaching.
      scriptLines = scriptLines.concat([
        'var curHintUsed=false,curAutoHintUsed=false,curHintStep=0,activeHintAdvance=null;',
        'function isDiagMatch(val,dhMatch,kind){var k=String(kind||"auto").toLowerCase();var mrK=k==="abs"?"auto":k;if(MR&&typeof MR.areEquivalent==="function"&&MR.areEquivalent(val,dhMatch,mrK))return true;var nv=normAns(val,k);return normPairEq(nv,normAns(dhMatch,k));}',
        'function appendPrefixMath(host,prefixTxt,mathTxt){host.replaceChildren();if(prefixTxt)host.appendChild(document.createTextNode(prefixTxt));var sp=document.createElement("span");renderMathInto(sp,mathTxt,false);host.appendChild(sp);}',
        'document.addEventListener("keydown",function(ev){',
        '  if(!activeHintAdvance||workSec.hidden||curAnswered)return;',
        '  var key=String(ev.key||"").toLowerCase();',
        '  if(key!=="h")return;',
        '  var tag=ev.target&&ev.target.tagName?String(ev.target.tagName).toUpperCase():"";',
        '  var inField=tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT";',
        '  if(ev.altKey&&!ev.ctrlKey&&!ev.metaKey){ev.preventDefault();activeHintAdvance();return;}',
        '  if(!inField&&!ev.altKey&&!ev.ctrlKey&&!ev.metaKey){ev.preventDefault();activeHintAdvance();}',
        '});',
        'function renderTurn(){',
        '  stopSpeaking(false);',
        '  activeHintAdvance=null;',
        '  if(qIdx>=queue.length){renderDone();return;}',
        '  var turn=queue[qIdx],it=turn.item;curTries=0;curHintUsed=false;curAutoHintUsed=false;curHintStep=0;curAnswered=false;turnStart=Date.now();',
        '  workSec.replaceChildren();',
        '  var head=document.createElement("div");head.className="vp-head";',
        '  var prog=document.createElement("span");prog.className="vp-badge";prog.id="vp-progress";prog.textContent="Problem "+(qIdx+1)+" of "+queue.length;',
        '  head.appendChild(prog);',
        '  if(turn.isRecheck){var rt=document.createElement("span");rt.className="vp-badge vp-ret";rt.textContent="Delayed return — try again without a hint";head.appendChild(rt);}',
        '  if(it.audio||(window.speechSynthesis&&typeof SpeechSynthesisUtterance==="function")){var sp=document.createElement("button");sp.type="button";sp.className="btn vp-speak";sp.textContent="Read aloud";sp.setAttribute("aria-pressed","false");sp.setAttribute("aria-label","Read problem "+(qIdx+1)+" aloud");sp.addEventListener("click",function(){speakLocal(it.prompt,sp,it.audio);});head.appendChild(sp);}',
        '  workSec.appendChild(head);',
        '  var pr=document.createElement("h2");pr.className="vp-prompt";pr.id="vp-prompt";renderMathInto(pr,it.prompt,false);workSec.appendChild(pr);',
        '  var visPrompt=document.createElement("div");visPrompt.className="vp-svg-box";visPrompt.id="vp-svg-prompt";mountSvg(visPrompt,it.svgPrompt);workSec.appendChild(visPrompt);',
        '  var ladder=Array.isArray(it.hintLadder)?it.hintLadder:[];',
        '  var visHint=document.createElement("div");visHint.className="vp-svg-box vp-hint-box";visHint.id="vp-svg-hint";visHint.hidden=true;workSec.appendChild(visHint);',
        '  var hintLadderEl=document.createElement("section");hintLadderEl.id="vp-hint-ladder";hintLadderEl.className="vp-hint-ladder";hintLadderEl.setAttribute("aria-label","3-step hint ladder");hintLadderEl.hidden=true;',
        '  var hlTop=document.createElement("div");hlTop.className="vp-hint-head";',
        '  var pillsRow=document.createElement("div");pillsRow.className="vp-hint-steps";pillsRow.id="vp-hint-steps";',
        '  var hintPills=[];',
        '  ["1. Concept","2. Visual model","3. Parallel example"].forEach(function(lbl,pi){',
        '    var pl=document.createElement("span");pl.className="vp-hint-pill";pl.setAttribute("data-step",String(pi+1));pl.setAttribute("data-state","locked");pl.textContent=lbl;pillsRow.appendChild(pl);hintPills.push(pl);',
        '  });',
        '  hlTop.appendChild(pillsRow);',
        '  if(window.speechSynthesis&&typeof SpeechSynthesisUtterance==="function"){',
        '    var readHintBtn=document.createElement("button");readHintBtn.type="button";readHintBtn.className="btn vp-speak";readHintBtn.id="vp-read-hint";readHintBtn.textContent="Read hint";readHintBtn.setAttribute("aria-pressed","false");',
        '    readHintBtn.addEventListener("click",function(){var st=ladder[curHintStep-1];if(st&&st.text)speakLocal(st.title+". "+st.text,readHintBtn);});',
        '    hlTop.appendChild(readHintBtn);',
        '  }',
        '  hintLadderEl.appendChild(hlTop);',
        '  var hintListEl=document.createElement("ol");hintListEl.id="vp-hint-list";hintListEl.className="vp-hint-list";hintListEl.setAttribute("aria-live","polite");hintListEl.setAttribute("aria-atomic","false");hintLadderEl.appendChild(hintListEl);',
        '  workSec.appendChild(hintLadderEl);',
        '  var hintTxt=document.createElement("p");hintTxt.className="vp-hint-txt";hintTxt.id="vp-hint-txt";hintTxt.hidden=true;workSec.appendChild(hintTxt);',
        '  if(qIdx===0&&!turn.isRecheck&&it.fadedExample&&Array.isArray(it.fadedExample.workedSteps)&&it.fadedExample.workedSteps.length){',
        '    var fe=it.fadedExample,feDone=false;',
        '    var feFold=document.createElement("details");feFold.id="vp-faded-example";feFold.className="vp-faded";feFold.setAttribute("data-vp-faded-example","1");',
        '    var feSum=document.createElement("summary");feSum.textContent=fe.heading||"Faded Example (Finish the Last Step)";feFold.appendChild(feSum);',
        '    var feBody=document.createElement("div");feBody.className="vp-faded-body";',
        '    if(fe.problem){var feP=document.createElement("p");feP.className="vp-faded-prob";appendPrefixMath(feP,"Warm-up example: ",fe.problem);feBody.appendChild(feP);}',
        '    var feOl=document.createElement("ol");feOl.className="vp-faded-steps";feOl.setAttribute("data-vp-faded-steps","1");',
        '    fe.workedSteps.forEach(function(st){var liS=document.createElement("li");renderMathInto(liS,st,false);feOl.appendChild(liS);});',
        '    feBody.appendChild(feOl);',
        '    var feAsk=document.createElement("p");feAsk.className="vp-faded-ask";feAsk.textContent=fe.lastStepPrompt||"Finish the last step:";feBody.appendChild(feAsk);',
        '    var feRow=document.createElement("div");feRow.className="vp-faded-row";',
        '    var feInp=null;',
        '    if(fe.lastStepAnswer){feInp=document.createElement("input");feInp.type="text";feInp.id="vp-faded-input";feInp.className="vp-input vp-faded-input";feInp.maxLength=60;feInp.autocomplete="off";feInp.spellcheck=false;feInp.setAttribute("data-vp-faded-input","1");feInp.setAttribute("aria-label","Finish the final step of the faded example");feInp.placeholder="Final step result";feRow.appendChild(feInp);}',
        '    var feBtn=document.createElement("button");feBtn.type="button";feBtn.id="vp-faded-check";feBtn.className="btn";feBtn.setAttribute("data-vp-faded-check","1");feBtn.textContent=fe.lastStepAnswer?"Check final step":"I finished the last step";feRow.appendChild(feBtn);',
        '    feBody.appendChild(feRow);',
        '    var feFb=document.createElement("p");feFb.id="vp-faded-fb";feFb.className="vp-fb";feFb.setAttribute("data-vp-faded-fb","1");feFb.setAttribute("role","status");feFb.setAttribute("aria-live","polite");feFb.hidden=true;feBody.appendChild(feFb);',
        '    function checkFaded(){if(feDone)return;if(!fe.lastStepAnswer){feDone=true;ensureRec(it).fadedPassed=true;feBtn.disabled=true;feFb.className="vp-fb vp-ok";feFb.textContent="Great warm-up! Now solve Problem 1 below independently.";feFb.hidden=false;return;}var fv=String(feInp.value||"").trim();if(!fv){feFb.className="vp-fb vp-note";feFb.textContent="Enter the final step result first.";feFb.hidden=false;return;}if(isMatch(fv,{target:fe.lastStepAnswer,accepted:[fe.lastStepAnswer],answerKind:it.answerKind})){feDone=true;ensureRec(it).fadedPassed=true;feInp.disabled=true;feBtn.disabled=true;feFb.className="vp-fb vp-ok";appendPrefixMath(feFb,"Nice! Final step: ",(fe.fullLastStep||fe.lastStepAnswer)+". Now try Problem 1 below on your own.");feFb.hidden=false;}else{feFb.className="vp-fb vp-miss";feFb.textContent="Not quite — look closely at the worked steps above and try the final step again.";feFb.hidden=false;}}',
        '    feBtn.addEventListener("click",checkFaded);',
        '    if(feInp)feInp.addEventListener("keydown",function(ev){if(ev.key==="Enter"){ev.preventDefault();checkFaded();}});',
        '    feFold.appendChild(feBody);workSec.appendChild(feFold);',
        '  }',
        '  var ansWrap=document.createElement("div");ansWrap.className="vp-ans-wrap";',
        '  var inp=null,selectedChoice="",mcBtns=[],padBtns=[];',
        '  if(it.inputMode==="mc"&&it.choices&&it.choices.length){',
        '    var chBox=document.createElement("div");chBox.className="vp-choices";chBox.setAttribute("role","radiogroup");chBox.setAttribute("aria-label",it.prompt);',
        '    function pickChoice(idx,moveFocus){if(curAnswered)return;selectedChoice=it.choices[idx];mcBtns.forEach(function(b,bi){b.setAttribute("aria-checked",String(bi===idx));b.tabIndex=bi===idx?0:-1;});if(moveFocus&&mcBtns[idx])mcBtns[idx].focus();}',
        '    it.choices.forEach(function(ch,ci){',
        '      var cb=document.createElement("button");cb.type="button";cb.className="btn vp-choice";cb.setAttribute("role","radio");cb.setAttribute("data-vp-choice",ch);cb.setAttribute("aria-checked","false");cb.tabIndex=ci===0?0:-1;renderMathInto(cb,ch,false);',
        '      cb.addEventListener("click",function(){pickChoice(ci,false);});',
        '      cb.addEventListener("keydown",function(ev){if(curAnswered)return;if(ev.key==="ArrowDown"||ev.key==="ArrowRight"){ev.preventDefault();pickChoice((ci+1)%it.choices.length,true);}else if(ev.key==="ArrowUp"||ev.key==="ArrowLeft"){ev.preventDefault();pickChoice((ci-1+it.choices.length)%it.choices.length,true);}else if(ev.key==="Home"){ev.preventDefault();pickChoice(0,true);}else if(ev.key==="End"){ev.preventDefault();pickChoice(it.choices.length-1,true);}});',
        '      mcBtns.push(cb);chBox.appendChild(cb);',
        '    });',
        '    ansWrap.appendChild(chBox);',
        '  }else{',
        '    var inRow=document.createElement("div");inRow.className="vp-in-row";',
        '    inp=document.createElement("input");inp.type="text";inp.id="vp-input";inp.className="vp-input";inp.maxLength=80;inp.autocomplete="off";inp.spellcheck=false;inp.setAttribute("aria-label","Your answer for "+it.prompt);inp.placeholder=placeholderFor(it.answerKind);',
        '    inRow.appendChild(inp);',
        '    if(it.unit){var un=document.createElement("span");un.className="vp-unit";un.textContent=it.unit;inRow.appendChild(un);}',
        '    ansWrap.appendChild(inRow);',
        '    var pad=document.createElement("div");pad.className="vp-pad";pad.setAttribute("role","group");pad.setAttribute("aria-label","Math keypad");',
        '    var keys=keypadFor(it.answerKind);',
        '    var seenK={};',
        '    keys.forEach(function(k){if(seenK[k])return;seenK[k]=1;var kb=document.createElement("button");kb.type="button";kb.className="btn vp-key";kb.textContent=k;var km=keypadMeta(k);if(km.label)kb.setAttribute("aria-label",km.label);kb.addEventListener("click",function(){if(curAnswered||!inp)return;applyKeypadKey(inp,k);inp.focus();});padBtns.push(kb);pad.appendChild(kb);});',
        '    ansWrap.appendChild(pad);',
        '  }',
        '  workSec.appendChild(ansWrap);',
        '  workSec.appendChild(buildSketchPad());',
        '  var fb=document.createElement("p");fb.id="vp-fb";fb.className="vp-fb";fb.setAttribute("role","status");fb.setAttribute("aria-live","polite");fb.hidden=true;workSec.appendChild(fb);',
        '  var acts=document.createElement("div");acts.className="actions";',
        '  var checkBtn=document.createElement("button");checkBtn.type="button";checkBtn.className="btn btn-primary";checkBtn.id="vp-check";checkBtn.textContent="Check answer";acts.appendChild(checkBtn);',
        '  var hintBtn=null;',
        '  function updateHintBtnLabel(){',
        '    if(!hintBtn)return;',
        '    if(curHintStep>=ladder.length){hintBtn.textContent="All 3 hint steps shown";hintBtn.disabled=true;hintBtn.setAttribute("aria-disabled","true");hintBtn.setAttribute("aria-expanded","true");return;}',
        '    var nextMeta=curHintStep===0?"Hint: Step 1 of 3 — Concept (Alt+H)":(curHintStep===1?"Next hint: Step 2 of 3 — Visual model (Alt+H)":"Next hint: Step 3 of 3 — Parallel example (Alt+H)");',
        '    hintBtn.textContent=nextMeta;hintBtn.setAttribute("aria-expanded",String(curHintStep>0));',
        '  }',
        '  function revealToStep(targetStep,fromMiss){',
        '    if(!ladder.length)return;',
        '    var maxStep=Math.min(ladder.length,Math.max(1,targetStep));',
        '    if(maxStep<=curHintStep)return;',
        '    if(fromMiss)curAutoHintUsed=true;else curHintUsed=true;',
        '    hintLadderEl.hidden=false;',
        '    for(var sIdx=curHintStep;sIdx<maxStep;sIdx++){',
        '      var stepObj=ladder[sIdx];',
        '      var liEl=document.createElement("li");liEl.className="vp-hint-step";liEl.setAttribute("data-hint-step",String(sIdx+1));',
        '      var stTitle=document.createElement("strong");stTitle.className="vp-hint-step-title";stTitle.textContent=stepObj.title+": ";liEl.appendChild(stTitle);',
        '      var stBody=document.createElement("span");stBody.className="vp-hint-step-body";renderMathInto(stBody,stepObj.text,false);liEl.appendChild(stBody);',
        '      hintListEl.appendChild(liEl);',
        '      if(sIdx>=1&&it.svgHint&&visHint.hidden)mountSvg(visHint,it.svgHint);',
        '      appendPrefixMath(hintTxt,stepObj.title+": ",stepObj.text);hintTxt.hidden=false;',
        '    }',
        '    curHintStep=maxStep;',
        '    hintPills.forEach(function(pl,pi){',
        '      var stVal=(pi+1)<curHintStep?"unlocked":((pi+1)===curHintStep?"current":"locked");',
        '      pl.setAttribute("data-state",stVal);',
        '      if((pi+1)===curHintStep)pl.setAttribute("aria-current","step");else pl.removeAttribute("aria-current");',
        '    });',
        '    if(hintBtn){hintBtn.setAttribute("aria-pressed","true");updateHintBtnLabel();}',
        '  }',
        '  if(ladder.length){',
        '    hintBtn=document.createElement("button");hintBtn.type="button";hintBtn.className="btn";hintBtn.id="vp-hint";hintBtn.setAttribute("aria-pressed","false");hintBtn.setAttribute("aria-controls","vp-hint-ladder");hintBtn.setAttribute("aria-expanded","false");',
        '    updateHintBtnLabel();',
        '    activeHintAdvance=function(){if(!curAnswered&&curHintStep<ladder.length)revealToStep(curHintStep+1,false);};',
        '    hintBtn.addEventListener("click",function(){if(activeHintAdvance)activeHintAdvance();});',
        '    acts.appendChild(hintBtn);',
        '  }',
        '  var nextBtn=document.createElement("button");nextBtn.type="button";nextBtn.className="btn btn-primary";nextBtn.id="vp-next";nextBtn.textContent="Next problem";nextBtn.hidden=true;acts.appendChild(nextBtn);',
        '  workSec.appendChild(acts);',
        '  function lockControls(){if(inp)inp.disabled=true;mcBtns.forEach(function(b){b.disabled=true;});padBtns.forEach(function(b){b.disabled=true;});}',
        '  function submit(){',
        '    if(curAnswered)return;',
        '    var val=inp?String(inp.value||"").trim():selectedChoice;',
        '    if(!val){fb.className="vp-fb vp-note";fb.textContent="Enter or choose an answer first.";fb.hidden=false;return;}',
        '    curTries+=1;',
        '    var rec=ensureRec(it);',
        '    rec.tries+=1;rec.responses.push(val);rec.timeMs+=Math.max(0,Date.now()-turnStart);turnStart=Date.now();',
        '    if(turn.isRecheck)rec.rechecked=true;',
        '    var usedAnyHint=curHintUsed||curAutoHintUsed;',
        '    if(usedAnyHint){rec.hintUsed=true;rec.maxHintStep=Math.max(rec.maxHintStep||0,curHintStep);}',
        '    if(curAutoHintUsed)rec.autoHintUsed=true;',
        '    rec.lastHinted=usedAnyHint;',
        '    var ok=isMatch(val,it);',
        '    if(ok){',
        '      if(rec.firstTry===null)rec.firstTry=!usedAnyHint&&curTries===1;',
        '      rec.correct=true;curAnswered=true;activeHintAdvance=null;',
        '      lockControls();checkBtn.hidden=true;if(hintBtn)hintBtn.hidden=true;',
        '      fb.className="vp-fb vp-ok";appendPrefixMath(fb,usedAnyHint?"Nice work with the visual hint. ":"Correct. ",it.solutionText);fb.hidden=false;',
        '      if(usedAnyHint&&turn.recheckNum<1){queue.splice(Math.min(queue.length,qIdx+3),0,{item:it,isRecheck:true,recheckNum:turn.recheckNum+1});}',
        '      nextBtn.hidden=false;nextBtn.focus();',
        '      return;',
        '    }',
        '    if(rec.firstTry===null)rec.firstTry=false;',
        '    var diagMsg="";',
        '    (it.diagHints||[]).forEach(function(dh){if(isDiagMatch(val,dh.match,it.answerKind)){if(rec.diags.indexOf(dh.code)<0)rec.diags.push(dh.code);if(!diagMsg&&dh.feedback)diagMsg=dh.feedback;}});',
        '    if(curTries<2&&it.inputMode!=="mc"){',
        '      if(curHintStep<2){revealToStep(2,true);rec.hintUsed=true;rec.autoHintUsed=true;rec.maxHintStep=Math.max(rec.maxHintStep||0,curHintStep);rec.lastHinted=true;}',
        '      fb.className="vp-fb vp-miss";fb.textContent=(diagMsg||"Not quite yet — review the visual model and try once more.");fb.hidden=false;',
        '      if(inp){inp.select();inp.focus();}',
        '      return;',
        '    }',
        '    rec.correct=false;curAnswered=true;activeHintAdvance=null;',
        '    lockControls();checkBtn.hidden=true;if(hintBtn)hintBtn.hidden=true;',
        '    if(it.svgHint)mountSvg(visHint,it.svgHint);',
        '    fb.className="vp-fb vp-miss";appendPrefixMath(fb,(diagMsg?(diagMsg+" "):"")+"Worked solution: ",it.solutionText+" (This problem will return shortly.)");fb.hidden=false;',
        '    if(turn.recheckNum<1){queue.splice(Math.min(queue.length,qIdx+3),0,{item:it,isRecheck:true,recheckNum:turn.recheckNum+1});}',
        '    nextBtn.hidden=false;nextBtn.focus();',
        '  }',
        '  checkBtn.addEventListener("click",submit);',
        '  if(inp)inp.addEventListener("keydown",function(ev){if(ev.key==="Enter"){ev.preventDefault();submit();}});',
        '  nextBtn.addEventListener("click",function(){qIdx+=1;renderTurn();});',
        '  if(inp)inp.focus();',
        '}',
        'function buildCsv(){',
        '  var now=Date.now(),code=cleanCode(li.value)||"Student",dur=Math.max(1,Math.round((now-startedAt)/1000));',
        '  var sid="vprac-"+lesson.prefix+"-"+String(now).slice(-8);',
        '  var hdr=["format","session_id","packet_id","packet_version","form","mode","learner","started_local","finished_local","duration_s","item_n","item_id","activity","activity_title","scored","word","target","responses","correct","first_try","tries","time_ms","supports","flag"];',
        '  var rows=[hdr.join(",")];',
        '  baseItems.forEach(function(it,idx){',
        '    var rec=resultsById[it.id]||{responses:[],firstTry:false,correct:false,hintUsed:false,autoHintUsed:false,maxHintStep:0,lastHinted:false,rechecked:false,tries:0,timeMs:0,diags:[]};',
        '    var ev=!rec.correct?"pending":(rec.lastHinted?"prompted":(!rec.firstTry?"corrected":"independent"));',
        '    var sup=["visual_practice","math_"+ev];',
        '    if(rec.hintUsed){sup.push("math_hint");if(rec.maxHintStep>0)sup.push("hint_step_"+rec.maxHintStep);if(rec.autoHintUsed)sup.push("auto_hint");}',
        '    if(rec.fadedPassed)sup.push("faded_example_pass");',
        '    (rec.diags||[]).forEach(function(d){if(sup.indexOf(d)<0)sup.push(d);});',
        '    var resp=rec.responses.length?rec.responses.join(" | "):"not_yet";',
        '    rows.push(["alloflow-packet-result/1",sid,lesson.lessonId,"1",lesson.form,"practice",code,isoLocal(startedAt),isoLocal(now),dur,idx+1,it.id,lesson.activity,lesson.studioTitle,"1",it.word,it.target,resp,rec.correct?"1":"0",rec.firstTry?"1":"0",String(Math.max(1,rec.tries)),String(Math.round(rec.timeMs||0)),sup.join(";"),rec.rechecked?"return":(rec.firstTry?"":"firm_up")].map(csvCell).join(","));',
        '  });',
        '  return {code:code,csv:"\\ufeff"+rows.join("\\r\\n")+"\\r\\n"};',
        '}',
        'function renderDone(){',
        '  activeHintAdvance=null;workSec.hidden=true;doneSec.hidden=false;doneSec.replaceChildren();',
        '  var h2=document.createElement("h2");h2.textContent="Practice complete";doneSec.appendChild(h2);',
        '  var ft=0,okN=0;',
        '  baseItems.forEach(function(it){var r=resultsById[it.id];if(r&&r.firstTry)ft+=1;if(r&&r.correct)okN+=1;});',
        '  var sumP=document.createElement("p");sumP.id="vp-summary";sumP.textContent="You solved "+okN+" of "+baseItems.length+" problems ("+ft+" on the first try without a hint).";doneSec.appendChild(sumP);',
        '  var acts=document.createElement("div");acts.className="actions";',
        '  var saveBtn=document.createElement("button");saveBtn.type="button";saveBtn.className="btn btn-primary";saveBtn.id="vp-save-csv";saveBtn.textContent="Save my results (.csv)";',
        '  var againBtn=document.createElement("button");againBtn.type="button";againBtn.className="btn";againBtn.id="vp-again";againBtn.textContent="Practice again";',
        '  acts.appendChild(saveBtn);acts.appendChild(againBtn);doneSec.appendChild(acts);',
        '  var st=document.createElement("p");st.id="vp-done-status";st.className="meta";st.setAttribute("role","status");st.setAttribute("aria-live","polite");doneSec.appendChild(st);',
        '  saveBtn.addEventListener("click",function(){',
        '    var out=buildCsv();',
        '    var safe=out.code.replace(/[^A-Za-z0-9._-]+/g,"-").replace(/^-+|-+$/g,"")||"Student";',
        '    var fname="Packets-"+lesson.form+"-"+safe+"-"+isoLocal(Date.now()).slice(0,10)+".csv";',
        '    if(relaySave({kind:"alloflow-packet-save",name:fname,text:out.csv,type:"text/csv;charset=utf-8"})){st.textContent="Sent CSV results for "+out.code+" to your teacher portal.";return;}',
        '    var blob=new Blob([out.csv],{type:"text/csv;charset=utf-8"});var url=URL.createObjectURL(blob);',
        '    var a=document.createElement("a");a.href=url;a.download=fname;a.hidden=true;var okD=false;',
        '    try{document.body.appendChild(a);a.click();okD=true;}finally{if(a.parentNode)a.parentNode.removeChild(a);setTimeout(function(){try{URL.revokeObjectURL(url);}catch(_){}},okD?10000:0);}',
        '    if(okD)st.textContent="Saved "+fname+". Turn this file in to your teacher.";',
        '  });',
        '  againBtn.addEventListener("click",function(){doneSec.hidden=true;workSec.hidden=false;initQueue();renderTurn();});',
        '}'
      ]);
    }
    scriptLines.push('startBtn.addEventListener("click",function(){startSec.hidden=true;workSec.hidden=false;initQueue();renderTurn();});');
    scriptLines.push('})();');
    var scriptBody = scriptLines.join('\n');

    var digest = sha256Text(scriptBody, o.verifyCore);
    var csp = "default-src 'none'; script-src 'sha256-" + digest.base64 + "'; style-src 'unsafe-inline'; img-src data:;" + (hasAudio ? " media-src data:;" : "") + " connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'";
    var manifest = {
      kind: 'alloflow-packet-manifest',
      version: 1,
      packet: {
        id: packetId,
        version: '1',
        mode: isCheck ? 'check' : 'practice',
        form: formId,
        title: title
      },
      csp: csp,
      scriptSha256: digest.hex,
      speech: { engine: 'speechSynthesis', localOnly: true }
    };
    if (defaultLearner) manifest.learner = defaultLearner;
    if (banner) manifest.homeLanguages = [banner.code];

    var hintCss = isCheck ? '' : (
      '.vp-hint-head,.vp-hint-steps{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'
      + '.vp-hint-head{justify-content:space-between;margin-bottom:10px}'
      + '.vp-hint-box{border-color:#0f766e;background:#f0fdfa}'
      + '.vp-hint-ladder{margin:10px 0;padding:12px;border:2px solid #0f766e;border-radius:12px;background:#f0fdfa}'
      + '.vp-hint-pill{display:inline-block;padding:4px 10px;border-radius:999px;border:1.5px solid #64748b;font-size:.82rem;font-weight:700;color:#475569;background:#fff}'
      + '.vp-hint-pill[data-state="unlocked"]{border-color:#0f766e;color:#0f766e;background:#ccfbf1}'
      + '.vp-hint-pill[data-state="current"]{border-color:#124e45;background:#124e45;color:#fff}'
      + '.vp-hint-list{margin:8px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:8px}'
      + '.vp-hint-step{background:#fff;border:1.5px solid #99f6e4;border-radius:8px;padding:8px 10px;font-size:.96rem}'
      + '.vp-hint-step-title{color:#124e45}'
      + '.vp-hint-txt{margin:8px 0;padding:8px 12px;border-inline-start:4px solid #0f766e;background:#eef6f3;border-radius:8px;font-size:.96rem}'
      + '.vp-faded{margin:10px 0;padding:10px 12px;border:2px solid #1d4ed8;border-radius:12px;background:#eff6ff}'
      + '.vp-faded summary{cursor:pointer;font-weight:800;min-height:44px;display:flex;align-items:center;color:#1e3a8a}'
      + '.vp-faded-body{display:grid;gap:8px;padding-top:8px}.vp-faded-prob,.vp-faded-ask{margin:0;font-weight:700}.vp-faded-steps{margin:0;padding-left:20px;display:grid;gap:4px}'
      + '.vp-faded-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.vp-faded-input{max-width:220px}'
      + 'body.vp-hc .vp-hint-txt,body.vp-hc .vp-hint-ladder,body.vp-hc .vp-hint-step,body.vp-hc .vp-hint-pill,body.vp-hc .vp-faded{background:#000;color:#fff;border-color:#fbbf24}'
      + 'body.vp-hc .vp-faded summary{color:#fde047}'
      + 'body.vp-hc .vp-hint-pill[data-state="current"]{background:#fbbf24;color:#000;border-color:#fbbf24}body.vp-hc .vp-hint-step-title{color:#fde047}'
      + '@media (forced-colors:active){.vp-hint-ladder,.vp-hint-step,.vp-hint-pill,.vp-faded{border:2px solid CanvasText}}'
    );

    return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<meta http-equiv="Content-Security-Policy" content="' + csp + '">\n'
      + '<meta name="referrer" content="no-referrer">\n'
      + '<title>' + escHtml(title) + (isCheck ? ' — Offline Visual Math Check' : ' — Offline Visual Math Practice') + '</title>\n'
      + '<style>'
      + 'body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#111;background:#f5f8f7;margin:0;padding:18px;line-height:1.45}'
      + 'main{max-width:760px;margin:0 auto}'
      + '.vp-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}'
      + '.vp-tools,.actions,.vp-choices,.vp-pad,.vp-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center}'
      + '.vp-head{justify-content:space-between;margin-bottom:10px}'
      + 'h1{margin:0;font-size:1.45rem;color:#124e45}h2.vp-prompt{margin:8px 0 12px;font-size:1.35rem;color:#0f172a}'
      + '.meta{margin:0 0 12px;font-size:.9rem;color:#334155}'
      + '.vp-card{background:#fff;border:2px solid #c6d6d0;border-radius:16px;padding:20px;margin-bottom:14px}'
      + '.vp-lang{border-inline-start:4px solid #124e45;background:#eef6f3;border-radius:10px;padding:10px 12px;margin:0 0 12px;font-size:.95rem}'
      + '.vp-gloss{margin:6px 0 0;font-size:.88rem;color:#1e293b}'
      + '.vp-badge{display:inline-block;padding:3px 10px;border-radius:999px;border:1.5px solid #124e45;font-weight:700;font-size:.85rem}'
      + '.vp-ret{background:#fef3c7;border-color:#b45309;color:#78350f}'
      + '.vp-svg-box{margin:10px auto;padding:10px;border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;text-align:center}'
      + '.vp-svg-box svg{max-width:100%;height:auto;display:block;margin:0 auto}'
      + '.field{margin:0 0 14px}.field label{display:block;font-weight:700;margin-bottom:4px}'
      + '.field input,.vp-input{padding:10px 12px;border:2px solid #64748b;border-radius:10px;font:inherit;font-size:1.15rem;max-width:100%}'
      + '.vp-in-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}'
      + '.vp-unit{font-weight:700;font-size:1.05rem;color:#334155}'
      + '.vp-pad{margin:8px 0 12px}.vp-key{min-width:44px;min-height:44px;font-size:1.05rem}'
      + '.vp-choice[aria-checked="true"],.vp-choice[aria-pressed="true"]{background:#124e45;color:#fff}'
      + '.vp-fb{margin:10px 0;padding:10px 12px;border-radius:10px;font-weight:700}'
      + '.vp-ok{background:#d1fae5;color:#065f46;border:1.5px solid #047857}'
      + '.vp-miss{background:#fef2f2;color:#991b1b;border:1.5px solid #dc2626}'
      + '.vp-note{background:#eef2ff;color:#1e3a8a;border:1.5px solid #4338ca}'
      + '.btn{min-height:44px;padding:8px 14px;border-radius:10px;border:2px solid #124e45;background:#fff;color:#124e45;font:inherit;font-weight:700;cursor:pointer}'
      + '.btn-primary,.vp-speak.vp-speaking{background:#124e45;color:#fff}.btn:disabled{opacity:.5;cursor:not-allowed}'
      + '.btn:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #124e45;outline-offset:2px}'
      + '.vp-skip{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}.vp-skip:focus,.vp-skip:focus-visible{position:static;display:inline-block;width:auto;height:auto;margin:0 0 10px;overflow:visible;clip-path:none;white-space:normal;padding:8px 14px;border-radius:10px;background:#124e45;color:#fff;font-weight:700;text-decoration:none;outline:3px solid #124e45;outline-offset:2px}'
      + '.math-model-table-disclosure{margin-top:8px;text-align:left;border:1.5px solid #cbd5e1;border-radius:8px;padding:6px 10px;background:#f8fafc;color:#0f172a;font-size:.9rem}'
      + '.math-model-table-disclosure summary{cursor:pointer;font-weight:700;min-height:36px;display:flex;align-items:center;color:#124e45}'
      + '.math-model-data-table{width:100%;border-collapse:collapse;margin-top:6px;font-size:.88rem}.math-model-data-table caption{text-align:left;font-weight:700;margin-bottom:4px}.math-model-data-table th,.math-model-data-table td{border:1px solid #cbd5e1;padding:5px 8px;text-align:left;vertical-align:top}'
      + 'body.vp-lg{font-size:1.24rem}body.vp-lg h2.vp-prompt{font-size:1.65rem}'
      + 'body.vp-hc{background:#000;color:#fff}body.vp-hc .vp-card,body.vp-hc .vp-lang,body.vp-hc input,body.vp-hc .math-model-table-disclosure{background:#000;color:#fff;border-color:#fbbf24}'
      + 'body.vp-hc .math-model-table-disclosure summary{color:#fde047}body.vp-hc .math-model-data-table th,body.vp-hc .math-model-data-table td{border-color:#fbbf24;color:#fff}'
      + 'body.vp-hc h1,body.vp-hc h2.vp-prompt{color:#fde047}body.vp-hc .meta,body.vp-hc .vp-gloss,body.vp-hc .vp-unit{color:#fff}'
      + 'body.vp-hc .btn{background:#000;color:#fff;border-color:#fbbf24}body.vp-hc .btn-primary,body.vp-hc .vp-speak.vp-speaking,body.vp-hc .vp-choice[aria-checked="true"],body.vp-hc .vp-choice[aria-pressed="true"]{background:#fbbf24;color:#000;border-color:#fbbf24}'
      + 'body.vp-hc .btn:focus-visible,body.vp-hc input:focus-visible,body.vp-hc summary:focus-visible,body.vp-hc .vp-skip:focus-visible{outline:3px solid #fff;outline-offset:2px}'
      + '.vp-sketch-fold{margin:10px 0;padding:8px 12px;border:1.5px solid #94a3b8;border-radius:12px;background:#f8fafc}'
      + '.vp-sketch-fold summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}'
      + '.vp-sketch-body{display:grid;gap:8px;padding-top:8px}.vp-sketch-bar{display:flex;flex-wrap:wrap;gap:6px}'
      + '.vp-sk-btn[aria-pressed="true"]{background:#124e45;color:#fff;border-color:#124e45}'
      + '.vp-sketch-canvas{display:block;width:100%;max-width:520px;height:auto;border:1.5px solid #64748b;border-radius:8px;background:#fff;touch-action:none;cursor:crosshair}'
      + 'body.vp-hc .vp-sketch-fold{background:#000;color:#fff;border-color:#fbbf24}'
      + '@media (prefers-color-scheme:dark){body:not(.vp-hc){background:#0f172a;color:#f1f5f9}body:not(.vp-hc) h1{color:#5eead4}body:not(.vp-hc) h2.vp-prompt{color:#f8fafc}body:not(.vp-hc) .meta,body:not(.vp-hc) .vp-gloss,body:not(.vp-hc) .vp-unit{color:#cbd5e1}body:not(.vp-hc) .vp-card{background:#1e293b;border-color:#475569}body:not(.vp-hc) .vp-lang{background:#042f2e;color:#f0fdfa;border-inline-start-color:#2dd4bf}body:not(.vp-hc) .vp-badge{border-color:#5eead4;color:#5eead4}body:not(.vp-hc) .vp-ret{background:#451a03;border-color:#f59e0b;color:#fef3c7}body:not(.vp-hc) .vp-svg-box{background:#fff;border-color:#475569}body:not(.vp-hc) .math-model-table-disclosure{background:#0f172a;color:#f1f5f9;border-color:#475569}body:not(.vp-hc) .math-model-table-disclosure summary{color:#5eead4}body:not(.vp-hc) .math-model-data-table th,body:not(.vp-hc) .math-model-data-table td{border-color:#475569}body:not(.vp-hc) .field input,body:not(.vp-hc) .vp-input{background:#0f172a;color:#f8fafc;border-color:#64748b}body:not(.vp-hc) .btn{background:#1e293b;color:#f1f5f9;border-color:#5eead4}body:not(.vp-hc) .btn-primary,body:not(.vp-hc) .vp-speak.vp-speaking,body:not(.vp-hc) .vp-choice[aria-checked="true"],body:not(.vp-hc) .vp-choice[aria-pressed="true"],body:not(.vp-hc) .vp-sk-btn[aria-pressed="true"]{background:#0f766e;color:#fff;border-color:#2dd4bf}body:not(.vp-hc) .vp-sketch-fold{background:#0f172a;color:#f1f5f9;border-color:#475569}body:not(.vp-hc) .vp-hint-box,body:not(.vp-hc) .vp-hint-ladder,body:not(.vp-hc) .vp-hint-txt{background:#042f2e;color:#f0fdfa;border-color:#2dd4bf}body:not(.vp-hc) .vp-hint-step{background:#0f172a;color:#f1f5f9;border-color:#0f766e}body:not(.vp-hc) .vp-hint-step-title{color:#5eead4}body:not(.vp-hc) .vp-faded{background:#172554;color:#eff6ff;border-color:#60a5fa}body:not(.vp-hc) .vp-faded summary{color:#93c5fd}body:not(.vp-hc) .vp-ok{background:#064e3b;color:#d1fae5;border-color:#34d399}body:not(.vp-hc) .vp-miss{background:#450a0a;color:#fecaca;border-color:#f87171}body:not(.vp-hc) .vp-note{background:#1e1b4b;color:#e0e7ff;border-color:#818cf8}body:not(.vp-hc) .btn:focus-visible,body:not(.vp-hc) input:focus-visible,body:not(.vp-hc) summary:focus-visible,body:not(.vp-hc) .vp-skip:focus-visible{outline-color:#38bdf8}}'
      + '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}'
      + '@media (forced-colors:active){body,.vp-card,.vp-svg-box,.vp-lang,.vp-sketch-fold,.math-model-table-disclosure{background:Canvas!important;color:CanvasText!important;border:2px solid CanvasText!important}.btn{background:ButtonFace!important;color:ButtonText!important;border:2px solid ButtonText!important}.btn-primary,.vp-speak.vp-speaking,.vp-choice[aria-checked="true"],.vp-choice[aria-pressed="true"],.vp-sk-btn[aria-pressed="true"]{forced-color-adjust:none;background:Highlight!important;color:HighlightText!important;border-color:Highlight!important}.btn:focus-visible,input:focus-visible,summary:focus-visible,.vp-skip:focus-visible{outline:3px solid Highlight!important;outline-offset:2px}}'
      + hintCss
      + mathRenderCss
      + '</style>\n</head>\n<body>\n<main id="app" tabindex="-1"><p>Open this file in a web browser to begin offline visual math ' + (isCheck ? 'check' : 'practice') + '.</p></main>\n'
      + '<script type="application/json" id="packet-manifest">' + safeJsonForScriptTag(manifest) + '</script>\n'
      + '<script>' + scriptBody + '</script>\n'
      + '</body>\n</html>\n';
  }

  function downloadPracticeHtml(doc, win, opts) {
    var html = buildHtml(opts);
    var o = opts || {};
    var prefix = VALID_PREFIXES[String(o.prefix || '').toLowerCase()] ? String(o.prefix).toLowerCase() : 'pv';
    var fileName = cleanStr(o.fileName || ('Packets-' + prefix + '-visual-practice-' + todayIso(o.now) + '.html'), 120);
    if (!html || !doc || !win) return { ok: false, fileName: fileName, html: html };
    var core = (win && win.AlloPacketTeachCore) || (root && root.AlloPacketTeachCore) || null;
    var ok = false;
    if (core && typeof core.downloadBlob === 'function') {
      ok = !!core.downloadBlob(doc, win, fileName, html, 'text/html;charset=utf-8');
    } else if (win.URL && typeof win.URL.createObjectURL === 'function' && doc.body) {
      var url = win.URL.createObjectURL(new win.Blob([html], { type: 'text/html;charset=utf-8' }));
      var a = doc.createElement('a');
      a.href = url;
      a.download = fileName;
      a.hidden = true;
      try {
        doc.body.appendChild(a);
        a.click();
        ok = true;
      } finally {
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(function () { try { win.URL.revokeObjectURL(url); } catch (_) {} }, ok ? 15000 : 0);
      }
    }
    return { ok: ok, fileName: fileName, html: html };
  }

  var api = {
    ACTIVITY_ID: ACTIVITY_ID,
    buildHtml: buildHtml,
    buildHintLadder: buildHintLadder,
    downloadPracticeHtml: downloadPracticeHtml,
    svgToStaticMarkup: svgToStaticMarkup,
    normalizeAnswer: normalizeAnswer,
    areEquivalent: areEquivalent,
    toSpokenMath: toSpokenMath,
    sha256Text: sha256Text
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.AlloPacketMathVisualPractice = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
