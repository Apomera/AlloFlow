// Offline, zero-dependency OOXML (.docx) worksheet and scoring sheet generator.
// One plain script for browser pages (window.AlloPacketDocx) and Node (module.exports).
// Built directly on window.AlloPacketZip / ./packets_zip.js (STORE ZIP, CRC-32, UTF-8 names).
// Produces clean, editable Word / Google Docs / LibreOffice .docx files with zero network calls.
(function (root) {
  'use strict';

  var VERSION = 1;
  var DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  var DOCX_EXT = '.' + 'docx';

  // ISO/IEC 29500 (OOXML) XML namespace identifier URIs (pure identifiers, never fetched).
  var XMLNS_PROTO = 'http:' + '//';
  var NS_CT = XMLNS_PROTO + 'schemas.openxmlformats.org/package/2006/content-types';
  var NS_PKG_REL = XMLNS_PROTO + 'schemas.openxmlformats.org/package/2006/relationships';
  var NS_REL_DOC = XMLNS_PROTO + 'schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument';
  var NS_REL_STYLES = XMLNS_PROTO + 'schemas.openxmlformats.org/officeDocument/2006/relationships/styles';
  var NS_REL_IMAGE = XMLNS_PROTO + 'schemas.openxmlformats.org/officeDocument/2006/relationships/image';
  var NS_W = XMLNS_PROTO + 'schemas.openxmlformats.org/wordprocessingml/2006/main';
  var NS_R = XMLNS_PROTO + 'schemas.openxmlformats.org/officeDocument/2006/relationships';
  var NS_WP = XMLNS_PROTO + 'schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
  var NS_A = XMLNS_PROTO + 'schemas.openxmlformats.org/drawingml/2006/main';
  var NS_PIC = XMLNS_PROTO + 'schemas.openxmlformats.org/drawingml/2006/picture';
  var NS_M = XMLNS_PROTO + 'schemas.openxmlformats.org/officeDocument/2006/math';
  var EMU_PER_INCH = 914400;

  var PAGE_W = 12240; // 8.5 in (US Letter) in twips
  var PAGE_H = 15840; // 11 in in twips
  var PAGE_SIZES = {
    letter: { name: 'letter', width: 12240, height: 15840 },
    a4: { name: 'a4', width: 11906, height: 16838 }
  };
  var FONT_FAMILIES = {
    arial: 'Arial',
    lexend: 'Lexend',
    atkinson: 'Atkinson Hyperlegible',
    'atkinson hyperlegible': 'Atkinson Hyperlegible',
    'atkinson-hyperlegible': 'Atkinson Hyperlegible',
    opendyslexic: 'OpenDyslexic',
    'open dyslexic': 'OpenDyslexic',
    'open-dyslexic': 'OpenDyslexic',
    verdana: 'Verdana',
    andika: 'Andika'
  };
  var KEY_NOTICE = 'For the teacher \u2014 keep apart from the student copy';
  var FRIENDLY_SOUND = { oo_short: 'short oo', dh: 'th (this)', zh: 'zh', schwa: 'uh' };
  var WS_NO_SYLLABLES = { missing_letter: 1, word_scramble: 1, letter_tracing: 1, mapping: 1, syllable_counting: 1 };
  var WS_READ_ALOUD_ACTS = {
    counting: 1,
    isolation: 1,
    segmentation: 1,
    syllable_counting: 1,
    blending: 1,
    syllable_blending: 1,
    orthography: 1,
    spelling_bee: 1,
    mapping: 1
  };

  // Density profiles: font sizes in half-points (20 = 10pt, 22 = 11pt, 27 = 13.5pt), spacing in twips.
  var DENSITY = {
    compact: {
      name: 'compact',
      bodyHp: 20,
      smallHp: 18,
      dirHp: 19,
      wordHp: 24,
      headingHp: 24,
      titleHp: 32,
      traceHp: 46,
      lineTw: 240,
      paraAfter: 60,
      itemBefore: 50,
      itemAfter: 70,
      secBefore: 160,
      secAfter: 60,
      writeLineHeight: 320,
      boxHeight: 440,
      boxWidth: 500,
      margin: 792,
      cellPadV: 55,
      cellPadH: 90
    },
    standard: {
      name: 'standard',
      bodyHp: 22,
      smallHp: 19,
      dirHp: 20,
      wordHp: 28,
      headingHp: 26,
      titleHp: 36,
      traceHp: 56,
      lineTw: 276,
      paraAfter: 100,
      itemBefore: 85,
      itemAfter: 100,
      secBefore: 220,
      secAfter: 80,
      writeLineHeight: 440,
      boxHeight: 540,
      boxWidth: 600,
      margin: 1008,
      cellPadV: 80,
      cellPadH: 110
    },
    primary: {
      name: 'primary',
      bodyHp: 27,
      smallHp: 22,
      dirHp: 24,
      wordHp: 36,
      headingHp: 32,
      titleHp: 42,
      traceHp: 72,
      lineTw: 336,
      paraAfter: 160,
      itemBefore: 140,
      itemAfter: 160,
      secBefore: 300,
      secAfter: 120,
      writeLineHeight: 660,
      boxHeight: 700,
      boxWidth: 740,
      margin: 1080,
      cellPadV: 110,
      cellPadH: 130
    },
    large_print: {
      name: 'large_print',
      bodyHp: 36,
      smallHp: 32,
      dirHp: 34,
      wordHp: 44,
      headingHp: 40,
      titleHp: 48,
      traceHp: 84,
      lineTw: 420,
      paraAfter: 200,
      itemBefore: 180,
      itemAfter: 200,
      secBefore: 340,
      secAfter: 160,
      writeLineHeight: 820,
      boxHeight: 860,
      boxWidth: 900,
      margin: 1080,
      cellPadV: 140,
      cellPadH: 150
    },
    largePrintAPH: {
      name: 'largePrintAPH',
      label: 'APH Large Print (20pt)',
      bodyHp: 40,
      smallHp: 36,
      dirHp: 40,
      wordHp: 48,
      headingHp: 48,
      titleHp: 56,
      traceHp: 88,
      lineTw: 360,
      paraAfter: 200,
      itemBefore: 180,
      itemAfter: 200,
      secBefore: 360,
      secAfter: 160,
      writeLineHeight: 840,
      boxHeight: 900,
      boxWidth: 920,
      margin: 1440,
      cellPadV: 140,
      cellPadH: 160,
      defaultFont: 'Atkinson Hyperlegible',
      singleColumn: true,
      noItalics: true,
      highContrastInk: true
    },
    braillePrep: {
      name: 'braillePrep',
      label: 'Braille-Prep Linear',
      bodyHp: 24,
      smallHp: 24,
      dirHp: 24,
      wordHp: 24,
      headingHp: 28,
      titleHp: 32,
      traceHp: 24,
      lineTw: 240,
      paraAfter: 120,
      itemBefore: 80,
      itemAfter: 80,
      secBefore: 240,
      secAfter: 80,
      writeLineHeight: 240,
      boxHeight: 360,
      boxWidth: 400,
      margin: 1440,
      cellPadV: 0,
      cellPadH: 0,
      defaultFont: 'Arial',
      singleColumn: true,
      linearUnboxed: true,
      noBoxes: true,
      noBorders: true,
      graphicPlaceholders: true
    }
  };

  function resolveDensity(raw) {
    var key = String(raw == null ? 'standard' : raw).trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (key === 'compact' || key === 'tight') return DENSITY.compact;
    if (key === 'large_print' || key === 'largeprint' || key === 'low_vision' || key === '18pt') return DENSITY.large_print;
    if (key === 'primary' || key === 'large' || key === 'k1') return DENSITY.primary;
    if (key === 'largeprintaph' || key === 'large_print_aph' || key === 'large-print-aph' || key === 'aph' || key === 'aph_large_print' || key === 'aph-large-print') {
      return DENSITY.largePrintAPH;
    }
    if (key === 'brailleprep' || key === 'braille_prep' || key === 'braille-prep' || key === 'braille' || key === 'dbt' || key === 'brailleblaster') {
      return DENSITY.braillePrep;
    }
    return DENSITY.standard;
  }

  function resolvePageSize(model, opts) {
    var raw = (opts && opts.pageSize != null) ? opts.pageSize : (model && model.pageSize != null ? model.pageSize : 'letter');
    var key = String(raw == null ? 'letter' : raw).trim().toLowerCase();
    if (key === 'a4') return PAGE_SIZES.a4;
    return PAGE_SIZES.letter;
  }

  function resolveFontFamily(model, opts, density) {
    var d = density || resolveDensity((opts && opts.density) || (model && model.density));
    var explicit = (opts && (opts.fontFamily || opts.font)) || (model && (model.fontFamily || model.font)) || '';
    if (!explicit && d && d.defaultFont) return d.defaultFont;
    var raw = explicit || (d && d.defaultFont) || 'Arial';
    var clean = String(raw == null ? 'Arial' : raw).trim();
    if (!clean) return (d && d.defaultFont) || 'Arial';
    var key = clean.toLowerCase().replace(/\s+/g, ' ');
    if (Object.prototype.hasOwnProperty.call(FONT_FAMILIES, key)) return FONT_FAMILIES[key];
    if (/^[A-Za-z0-9][A-Za-z0-9 \-]{0,47}$/.test(clean)) return clean;
    return (d && d.defaultFont) || 'Arial';
  }

  function extractImageUri(val) {
    if (!val) return '';
    if (typeof val === 'string') return val.trim();
    if (typeof val === 'object') {
      var cand = val.uri || val.pictureUri || val.imgUri || val.dataUri || val.src || '';
      return typeof cand === 'string' ? cand.trim() : '';
    }
    return '';
  }

  function lookupSyllables(word, syllablesSrc) {
    var src = syllablesSrc || (root && root.AlloModules && root.AlloModules.SyllableTableEn) || null;
    if (!src) return null;
    var w = String(word || '');
    var lower = w.toLowerCase();
    var found = null;
    try {
      if (typeof src === 'function') found = src(lower);
      else if (typeof src.lookup === 'function') found = src.lookup(lower);
      else if (typeof src === 'object' && Object.prototype.hasOwnProperty.call(src, lower)) found = src[lower];
    } catch (_) { found = null; }
    if (!found) return null;
    if (typeof found === 'string') {
      var splitStr = found.split('\u00b7').filter(Boolean);
      if (splitStr.length >= 2 && splitStr.join('').toLowerCase() === lower) {
        var outStr = [];
        var posStr = 0;
        for (var si = 0; si < splitStr.length; si++) {
          outStr.push(w.slice(posStr, posStr + splitStr[si].length));
          posStr += splitStr[si].length;
        }
        return outStr;
      }
      return null;
    }
    var parts = Array.isArray(found) ? found : (!found.check && Array.isArray(found.parts) ? found.parts : null);
    if (!parts || parts.length < 2 || parts.join('').length !== w.length) return null;
    var out = [];
    var pos = 0;
    for (var i = 0; i < parts.length; i++) {
      out.push(w.slice(pos, pos + parts[i].length));
      pos += parts[i].length;
    }
    return out;
  }

  function formatSyllableText(text, enabled, syllablesSrc, formatWordFn, lang) {
    var str = String(text == null ? '' : text);
    if (!enabled || !str) return str;
    if (typeof formatWordFn === 'function') {
      try {
        var formatted = formatWordFn(str);
        if (typeof formatted === 'string') return formatted;
      } catch (_) {}
    }
    var cleanLang = String(lang || 'en').trim().toLowerCase();
    if (cleanLang === 'es' && root && root.AlloPacketReadAlong
      && typeof root.AlloPacketReadAlong.syllableText === 'function'
      && typeof root.AlloPacketReadAlong.syllabifySpanish === 'function') {
      try {
        var esOut = root.AlloPacketReadAlong.syllableText(str, root.AlloPacketReadAlong.syllabifySpanish, { spanish: true });
        if (esOut) return esOut;
      } catch (_) {}
    }
    var src = syllablesSrc || (root && root.AlloModules && root.AlloModules.SyllableTableEn) || null;
    if (!src) return str;
    return str.replace(/[A-Za-z]+/g, function (tok) {
      var parts = tok.length >= 4 ? lookupSyllables(tok, src) : null;
      return (parts && parts.length > 1) ? parts.join('\u00b7') : tok;
    });
  }

  function boldStartRunsXml(text, runOpt, enabled) {
    var str = String(text == null ? '' : text);
    var baseOpt = runOpt || {};
    if (!enabled || !str) return [rXml(str, baseOpt)];
    var re = /[A-Za-z\u00C0-\u024F\u00b7]+/g;
    var m;
    var last = 0;
    var runs = [];
    while ((m = re.exec(str))) {
      if (m.index > last) {
        runs.push(rXml(str.slice(last, m.index), baseOpt));
      }
      var tok = m[0];
      var plainLen = tok.replace(/\u00b7/g, '').length;
      if (plainLen < 2) {
        runs.push(rXml(tok, baseOpt));
      } else {
        var targetLetters = plainLen <= 3 ? Math.max(1, plainLen - 1) : Math.ceil(plainLen * 0.45);
        var seen = 0;
        var cutIdx = 0;
        for (var ci = 0; ci < tok.length; ci++) {
          if (tok.charAt(ci) !== '\u00b7') seen++;
          cutIdx = ci + 1;
          if (seen >= targetLetters) break;
        }
        runs.push(rXml(tok.slice(0, cutIdx), Object.assign({}, baseOpt, { bold: true })));
        if (cutIdx < tok.length) {
          runs.push(rXml(tok.slice(cutIdx), Object.assign({}, baseOpt, { bold: false })));
        }
      }
      last = m.index + tok.length;
    }
    if (last < str.length) {
      runs.push(rXml(str.slice(last), baseOpt));
    }
    return runs.length ? runs : [rXml(str, baseOpt)];
  }

  function resolveZipLib(opts) {
    if (opts && opts.zip && typeof opts.zip.create === 'function') return opts.zip;
    if (root && root.AlloPacketZip && typeof root.AlloPacketZip.create === 'function') return root.AlloPacketZip;
    if (typeof require === 'function') {
      try {
        var mod = require('./packets_zip.js');
        if (mod && typeof mod.create === 'function') return mod;
      } catch (_) {}
    }
    throw new Error('AlloPacketZip is required to build .docx files.');
  }

  // Strict XML 1.0 text cleaner & escaper: removes illegal control characters and lone surrogates.
  function xmlClean(value) {
    var s = String(value == null ? '' : value);
    s = s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\uFFFE\uFFFF]/g, '');
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF) {
        var next = i + 1 < s.length ? s.charCodeAt(i + 1) : 0;
        if (next >= 0xDC00 && next <= 0xDFFF) {
          out += s.charAt(i) + s.charAt(i + 1);
          i++;
        } else {
          out += '\uFFFD';
        }
      } else if (c >= 0xDC00 && c <= 0xDFFF) {
        out += '\uFFFD';
      } else {
        out += s.charAt(i);
      }
    }
    return out;
  }

  function xmlEsc(value) {
    return xmlClean(value).replace(/[&<>"']/g, function (ch) {
      if (ch === '&') return '&amp;';
      if (ch === '<') return '&lt;';
      if (ch === '>') return '&gt;';
      if (ch === '"') return '&quot;';
      return '&apos;';
    });
  }

  function slug(text, fallback) {
    var clean = String(text == null ? '' : text).trim().toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);
    return clean || fallback || 'worksheet';
  }

  function ensureDocxFilename(rawName, fallbackBase) {
    var s = String(rawName || '').replace(/[\x00-\x1f\x7f\\/:*?"<>|]/g, '').trim();
    if (!s) s = slug(fallbackBase, 'worksheet') + DOCX_EXT;
    if (s.toLowerCase().slice(-DOCX_EXT.length) !== DOCX_EXT) s += DOCX_EXT;
    return s;
  }

  function letterLabel(idx) {
    var n = Number(idx) || 0;
    if (n < 26) return String.fromCharCode(65 + n);
    return String.fromCharCode(65 + Math.floor(n / 26) - 1) + String.fromCharCode(65 + (n % 26));
  }

  function soundLabel(raw) {
    var s = String(raw == null ? '' : raw).replace(/^\/|\/$/g, '').trim();
    if (!s) return '';
    return Object.prototype.hasOwnProperty.call(FRIENDLY_SOUND, s) ? '/' + FRIENDLY_SOUND[s] + '/' : '/' + s + '/';
  }

  function choiceText(c) {
    if (typeof c === 'string' || typeof c === 'number') return String(c);
    if (c && typeof c === 'object') return String(c.text || c.label || c.word || c.value || '');
    return '';
  }

  function isRtlLang(lang) {
    return /^(?:ar|he|iw|fa|ur|ps|sd|yi|dv)(?:[-_]|$)/i.test(String(lang || '').trim());
  }

  function isPartHidden(hiddenMap, keys) {
    if (!hiddenMap) return false;
    var list = Array.isArray(keys) ? keys : [keys];
    if (Array.isArray(hiddenMap)) {
      for (var i = 0; i < list.length; i++) {
        if (hiddenMap.indexOf(list[i]) >= 0) return true;
      }
      return false;
    }
    if (typeof hiddenMap === 'object') {
      for (var j = 0; j < list.length; j++) {
        if (hiddenMap[list[j]]) return true;
      }
    }
    return false;
  }

  function getOverride(overrides, keys) {
    if (!overrides || typeof overrides !== 'object') return null;
    var list = Array.isArray(keys) ? keys : [keys];
    for (var i = 0; i < list.length; i++) {
      var ov = overrides[list[i]];
      if (ov && typeof ov === 'object') return ov;
    }
    return null;
  }

  function overrideHeading(overrides, keys, fallback) {
    var ov = getOverride(overrides, keys);
    var v = ov ? String(ov.label || ov.heading || ov.title || '').trim() : '';
    return v || fallback;
  }

  function overrideDirections(overrides, keys, fallback) {
    var ov = getOverride(overrides, keys);
    if (ov && (ov.directions !== undefined || ov.dir !== undefined)) {
      return String(ov.directions !== undefined ? ov.directions : ov.dir).trim();
    }
    return fallback;
  }

  function resolveCredits(model, opts) {
    var raw = (opts && opts.credits !== undefined) ? opts.credits : (model && model.credits);
    if (typeof raw === 'function') {
      try { raw = raw(); } catch (_) { raw = []; }
    }
    if (!raw && model && typeof model.computeCredits === 'function') {
      try { raw = model.computeCredits(); } catch (_) { raw = []; }
    }
    if (typeof raw === 'string') return raw.trim() ? [raw.trim()] : [];
    if (!Array.isArray(raw)) return [];
    return raw.map(function (line) {
      return String(line == null ? '' : line).replace(/\b[a-z][a-z0-9+.-]{1,12}:\/\/+/gi, '').trim();
    }).filter(Boolean);
  }

  function concatUint8(parts) {
    var total = 0;
    var i;
    for (i = 0; i < parts.length; i++) total += parts[i].length;
    var out = new Uint8Array(total);
    var offset = 0;
    for (i = 0; i < parts.length; i++) {
      out.set(parts[i], offset);
      offset += parts[i].length;
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // Low-level OOXML WordprocessingML XML Builders (strict element order)
  // ---------------------------------------------------------------------------
  function complexScriptFont(fontFamily) {
    var f = String(fontFamily || 'Arial').trim();
    var low = f.toLowerCase();
    if (low === 'lexend' || low === 'atkinson hyperlegible' || low === 'opendyslexic' || low === 'andika') {
      return 'Arial';
    }
    return f || 'Arial';
  }

  function rXml(text, opt) {
    var o = opt || {};
    var pr = '';
    if (o.font || o.bold || o.italic || o.color || o.sz || o.underline || o.vertAlign || o.rtl !== undefined) {
      pr += '<w:rPr>';
      if (o.font) {
        var fn = xmlEsc(o.font);
        var csFn = xmlEsc(complexScriptFont(o.font));
        pr += '<w:rFonts w:ascii="' + fn + '" w:hAnsi="' + fn + '" w:cs="' + csFn + '"/>';
      }
      if (o.bold) pr += '<w:b/><w:bCs/>';
      if (o.italic) pr += '<w:i/><w:iCs/>';
      if (o.color) pr += '<w:color w:val="' + xmlEsc(o.color) + '"/>';
      if (o.sz) pr += '<w:sz w:val="' + Math.round(o.sz) + '"/><w:szCs w:val="' + Math.round(o.sz) + '"/>';
      if (o.underline) pr += '<w:u w:val="single"/>';
      if (o.vertAlign === 'superscript' || o.vertAlign === 'subscript') {
        pr += '<w:vertAlign w:val="' + o.vertAlign + '"/>';
      }
      if (o.rtl === true) pr += '<w:rtl/>';
      else if (o.rtl === false) pr += '<w:rtl w:val="0"/>';
      pr += '</w:rPr>';
    }
    return '<w:r>' + pr + '<w:t xml:space="preserve">' + xmlEsc(text) + '</w:t></w:r>';
  }

  function normalizeJc(val) {
    var s = String(val == null ? '' : val).trim().toLowerCase();
    if (!s) return '';
    if (s === 'justify' || s === 'justified') return 'both';
    if (s === 'middle') return 'center';
    return /^(?:left|center|right|both|start|end|distribute)$/.test(s) ? s : '';
  }

  function pXml(runsOrText, opt) {
    var o = opt || {};
    var pr = '';
    var hasPr = o.style || o.keepNext || o.keepLines || o.pageBreakBefore || o.borders || o.shade
      || o.bidi || o.before != null || o.after != null || o.line != null || o.indentLeft != null
      || o.indentRight != null || o.hanging != null || o.align;
    if (hasPr) {
      pr += '<w:pPr>';
      if (o.style) pr += '<w:pStyle w:val="' + xmlEsc(o.style) + '"/>';
      if (o.keepNext) pr += '<w:keepNext/>';
      if (o.keepLines) pr += '<w:keepLines/>';
      if (o.pageBreakBefore) pr += '<w:pageBreakBefore/>';
      if (o.borders) {
        pr += '<w:pBdr>';
        if (o.borders.top) pr += '<w:top ' + o.borders.top + '/>';
        if (o.borders.left) pr += '<w:left ' + o.borders.left + '/>';
        if (o.borders.bottom) pr += '<w:bottom ' + o.borders.bottom + '/>';
        if (o.borders.right) pr += '<w:right ' + o.borders.right + '/>';
        pr += '</w:pBdr>';
      }
      if (o.shade) pr += '<w:shd w:val="clear" w:color="auto" w:fill="' + xmlEsc(o.shade) + '"/>';
      if (o.bidi) pr += '<w:bidi/>';
      if (o.before != null || o.after != null || o.line != null) {
        pr += '<w:spacing'
          + (o.before != null ? ' w:before="' + Math.round(o.before) + '"' : '')
          + (o.after != null ? ' w:after="' + Math.round(o.after) + '"' : '')
          + (o.line != null ? ' w:line="' + Math.round(o.line) + '" w:lineRule="auto"' : '')
          + '/>';
      }
      if (o.indentLeft != null || o.indentRight != null || o.hanging != null) {
        pr += '<w:ind'
          + (o.indentLeft != null ? ' w:left="' + Math.round(o.indentLeft) + '"' : '')
          + (o.indentRight != null ? ' w:right="' + Math.round(o.indentRight) + '"' : '')
          + (o.hanging != null ? ' w:hanging="' + Math.round(o.hanging) + '"' : '')
          + '/>';
      }
      var jcVal = normalizeJc(o.align);
      if (jcVal) pr += '<w:jc w:val="' + jcVal + '"/>';
      pr += '</w:pPr>';
    }
    var body = '';
    if (Array.isArray(runsOrText)) {
      body = runsOrText.join('');
    } else if (typeof runsOrText === 'string' && runsOrText.length) {
      body = o.rawRuns ? runsOrText : rXml(runsOrText, o.run || (o.bidi ? { rtl: true } : null));
    }
    return '<w:p>' + pr + body + '</w:p>';
  }

  function pageBreakXml() {
    return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  }

  function writingLineXml(d, opt) {
    var o = opt || {};
    if (d && d.linearUnboxed) {
      return pXml([rXml('________________________________', { sz: d.bodyHp, color: '000000' })], {
        style: 'Normal',
        before: 40,
        after: o.after != null ? o.after : 80
      });
    }
    var h = o.height != null ? o.height : d.writeLineHeight;
    var borders = {
      bottom: 'w:val="single" w:sz="8" w:space="2" w:color="000000"'
    };
    if (o.dashedTop) {
      borders.top = 'w:val="dashed" w:sz="4" w:space="2" w:color="888888"';
    }
    return pXml('', {
      borders: borders,
      before: h,
      after: o.after != null ? o.after : Math.round(d.paraAfter * 0.6),
      indentLeft: o.indentLeft,
      keepLines: true
    });
  }

  function borderTag(name, spec) {
    if (!spec || spec === 'none') return '<w:' + name + ' w:val="none" w:sz="0" w:space="0" w:color="auto"/>';
    return '<w:' + name + ' ' + spec + '/>';
  }

  function tableXml(colWidths, rowsXml, opt) {
    var o = opt || {};
    var totalW = colWidths.reduce(function (a, b) { return a + b; }, 0);
    var bAll = o.borders || 'none';
    var bSpec = typeof bAll === 'string'
      ? { top: bAll, left: bAll, bottom: bAll, right: bAll, insideH: bAll, insideV: bAll }
      : bAll;
    var padV = o.padV != null ? o.padV : 70;
    var padH = o.padH != null ? o.padH : 100;
    var tblJc = normalizeJc(o.align);
    var pr = '<w:tblPr>'
      + (o.bidiVisual ? '<w:bidiVisual/>' : '')
      + '<w:tblW w:w="' + Math.round(totalW) + '" w:type="dxa"/>'
      + (tblJc ? '<w:jc w:val="' + tblJc + '"/>' : '')
      + '<w:tblBorders>'
      + borderTag('top', bSpec.top)
      + borderTag('left', bSpec.left)
      + borderTag('bottom', bSpec.bottom)
      + borderTag('right', bSpec.right)
      + borderTag('insideH', bSpec.insideH)
      + borderTag('insideV', bSpec.insideV)
      + '</w:tblBorders>'
      + '<w:tblLayout w:type="fixed"/>'
      + '<w:tblCellMar>'
      + '<w:top w:w="' + Math.round(padV) + '" w:type="dxa"/>'
      + '<w:left w:w="' + Math.round(padH) + '" w:type="dxa"/>'
      + '<w:bottom w:w="' + Math.round(padV) + '" w:type="dxa"/>'
      + '<w:right w:w="' + Math.round(padH) + '" w:type="dxa"/>'
      + '</w:tblCellMar>'
      + '</w:tblPr>';
    var grid = '<w:tblGrid>' + colWidths.map(function (w) {
      return '<w:gridCol w:w="' + Math.round(w) + '"/>';
    }).join('') + '</w:tblGrid>';
    return '<w:tbl>' + pr + grid + rowsXml.join('') + '</w:tbl>';
  }

  function rowXml(cellsXml, opt) {
    var o = opt || {};
    var pr = '';
    if (o.cantSplit || o.height || o.header) {
      pr = '<w:trPr>'
        + (o.cantSplit ? '<w:cantSplit/>' : '')
        + (o.height ? '<w:trHeight w:val="' + Math.round(o.height) + '" w:hRule="' + (o.hRule || 'atLeast') + '"/>' : '')
        + (o.header ? '<w:tblHeader/>' : '')
        + '</w:trPr>';
    }
    return '<w:tr>' + pr + cellsXml.join('') + '</w:tr>';
  }

  function cellXml(paragraphsXml, width, opt) {
    var o = opt || {};
    var pr = '<w:tcPr><w:tcW w:w="' + Math.round(width) + '" w:type="dxa"/>';
    if (o.span && o.span > 1) pr += '<w:gridSpan w:val="' + Math.round(o.span) + '"/>';
    if (o.borders) {
      pr += '<w:tcBorders>'
        + (o.borders.top ? borderTag('top', o.borders.top) : '')
        + (o.borders.left ? borderTag('left', o.borders.left) : '')
        + (o.borders.bottom ? borderTag('bottom', o.borders.bottom) : '')
        + (o.borders.right ? borderTag('right', o.borders.right) : '')
        + '</w:tcBorders>';
    }
    if (o.shade) pr += '<w:shd w:val="clear" w:color="auto" w:fill="' + xmlEsc(o.shade) + '"/>';
    if (o.padV != null || o.padH != null) {
      var pv = o.padV != null ? o.padV : 70;
      var ph = o.padH != null ? o.padH : 100;
      pr += '<w:tcMar>'
        + '<w:top w:w="' + Math.round(pv) + '" w:type="dxa"/>'
        + '<w:left w:w="' + Math.round(ph) + '" w:type="dxa"/>'
        + '<w:bottom w:w="' + Math.round(pv) + '" w:type="dxa"/>'
        + '<w:right w:w="' + Math.round(ph) + '" w:type="dxa"/>'
        + '</w:tcMar>';
    }
    if (o.vAlign) pr += '<w:vAlign w:val="' + xmlEsc(o.vAlign) + '"/>';
    pr += '</w:tcPr>';
    var inner = Array.isArray(paragraphsXml) ? paragraphsXml.join('') : String(paragraphsXml || '');
    if (!inner) inner = pXml('');
    return '<w:tc>' + pr + inner + '</w:tc>';
  }

  // ---------------------------------------------------------------------------
  // Shared Document Parts: Header, Section Heading, Shaded Box, Credits, Key
  // ---------------------------------------------------------------------------
  function buildWorksheetHeaderXml(title, subtitle, headerFields, d, contentW, isRtl) {
    var out = [];
    var hf = headerFields && typeof headerFields === 'object' ? headerFields : {};
    var showClass = !!(hf.classPeriod || hf.class || hf.period);
    var showScore = !!hf.score;
    var rtlAlign = isRtl ? 'right' : 'left';

    if (d && d.linearUnboxed) {
      out.push(pXml([rXml(title, { bold: true, sz: d.titleHp, color: '000000', rtl: isRtl })], {
        style: 'Heading1',
        before: 0,
        after: 80,
        bidi: isRtl,
        align: rtlAlign,
        keepNext: true
      }));
      if (subtitle) {
        out.push(pXml([rXml(subtitle, { sz: d.bodyHp, color: '000000', rtl: isRtl })], {
          style: 'Normal',
          before: 0,
          after: 80,
          bidi: isRtl,
          align: rtlAlign
        }));
      }
      out.push(pXml([rXml('Name: ____________________________', { sz: d.bodyHp, color: '000000', rtl: isRtl })], { style: 'Normal', before: 20, after: 40, bidi: isRtl, align: rtlAlign }));
      out.push(pXml([rXml('Date: ________________', { sz: d.bodyHp, color: '000000', rtl: isRtl })], { style: 'Normal', before: 20, after: 40, bidi: isRtl, align: rtlAlign }));
      if (showClass) {
        out.push(pXml([rXml('Class / Period: ____________________', { sz: d.bodyHp, color: '000000', rtl: isRtl })], { style: 'Normal', before: 20, after: 40, bidi: isRtl, align: rtlAlign }));
      }
      if (showScore) {
        out.push(pXml([rXml('Score: ______ / ______', { sz: d.bodyHp, color: '000000', rtl: isRtl })], { style: 'Normal', before: 20, after: 80, bidi: isRtl, align: rtlAlign }));
      }
      return out.join('');
    }

    out.push(pXml([rXml(title, { bold: true, sz: d.titleHp, color: '000000', rtl: isRtl })], {
      style: 'Title',
      before: 0,
      after: subtitle ? 50 : 90,
      bidi: isRtl,
      align: rtlAlign,
      keepNext: true
    }));

    if (subtitle) {
      out.push(pXml([rXml(subtitle, d && d.noItalics
        ? { bold: true, sz: d.dirHp, color: '000000', rtl: isRtl }
        : { italic: true, sz: d.dirHp, color: '333333', rtl: isRtl })], {
        style: 'Subtitle',
        before: 0,
        after: 100,
        bidi: isRtl,
        align: rtlAlign,
        keepNext: true
      }));
    }

    if (d && d.singleColumn) {
      out.push(pXml([rXml('Name: ', { bold: true, sz: d.bodyHp, color: '000000', rtl: isRtl }), rXml('________________________', { sz: d.bodyHp, color: '000000', rtl: isRtl })], { before: 40, after: 80, bidi: isRtl, align: rtlAlign }));
      out.push(pXml([rXml('Date: ', { bold: true, sz: d.bodyHp, color: '000000', rtl: isRtl }), rXml('________________', { sz: d.bodyHp, color: '000000', rtl: isRtl })], { before: 20, after: (showClass || showScore) ? 80 : 120, borders: (!showClass && !showScore) ? { bottom: 'w:val="single" w:sz="12" w:space="4" w:color="000000"' } : null, bidi: isRtl, align: rtlAlign }));
      if (showClass) {
        out.push(pXml([rXml('Class / Period: ', { bold: true, sz: d.bodyHp, color: '000000', rtl: isRtl }), rXml('__________________', { sz: d.bodyHp, color: '000000', rtl: isRtl })], { before: 20, after: showScore ? 80 : 120, borders: !showScore ? { bottom: 'w:val="single" w:sz="12" w:space="4" w:color="000000"' } : null, bidi: isRtl, align: rtlAlign }));
      }
      if (showScore) {
        out.push(pXml([rXml('Score: ', { bold: true, sz: d.bodyHp, color: '000000', rtl: isRtl }), rXml('______ / ______', { sz: d.bodyHp, color: '000000', rtl: isRtl })], { before: 20, after: 120, borders: { bottom: 'w:val="single" w:sz="12" w:space="4" w:color="000000"' }, bidi: isRtl, align: rtlAlign }));
      }
      return out.join('');
    }

    var leftW = Math.round(contentW * 0.58);
    var rightW = contentW - leftW;
    var rtlHdr = !!isRtl;
    var hdrAlign = rtlHdr ? 'right' : 'left';
    var fieldCell = function (labelText, blankStr, width) {
      return cellXml(
        pXml([
          rXml(labelText + ' ', { bold: true, sz: d.bodyHp, color: '000000', rtl: rtlHdr }),
          rXml(blankStr, { sz: d.bodyHp, color: '000000', rtl: rtlHdr })
        ], { before: 20, after: 40, bidi: rtlHdr, align: hdrAlign }),
        width,
        { padV: 40, padH: 40 }
      );
    };

    var rows = [];
    rows.push(rowXml([
      fieldCell('Name:', '____________________________', leftW),
      fieldCell('Date:', '________________', rightW)
    ], { cantSplit: true }));

    if (showClass || showScore) {
      var col1 = showClass
        ? fieldCell('Class / Period:', '____________________', leftW)
        : fieldCell('Score:', '______ / ______', leftW);
      var col2 = (showClass && showScore)
        ? fieldCell('Score:', '______ / ______', rightW)
        : cellXml(pXml('', { before: 0, after: 0 }), rightW, { padV: 40, padH: 40 });
      rows.push(rowXml([col1, col2], { cantSplit: true }));
    }

    out.push(tableXml([leftW, rightW], rows, {
      borders: {
        top: 'none',
        left: 'none',
        right: 'none',
        bottom: 'w:val="single" w:sz="12" w:space="0" w:color="000000"',
        insideH: 'none',
        insideV: 'none'
      },
      padV: 35,
      padH: 40,
      bidiVisual: rtlHdr
    }));

    return out.join('');
  }

  function sectionHeadXml(heading, directions, d, isRtl) {
    var out = [];
    var rtlAlign = isRtl ? 'right' : 'left';
    out.push(pXml([rXml(heading, { bold: true, sz: d.headingHp, color: '000000', rtl: isRtl })], {
      style: 'Heading2',
      before: d.secBefore,
      after: directions ? 40 : d.secAfter,
      borders: (d && d.noBorders) ? null : { bottom: 'w:val="single" w:sz="6" w:space="3" w:color="000000"' },
      bidi: isRtl,
      align: rtlAlign,
      keepNext: true
    }));
    if (directions) {
      var dirRun = (d && d.linearUnboxed)
        ? { sz: d.bodyHp, color: '000000', rtl: isRtl }
        : (d && d.noItalics
          ? { bold: true, sz: d.dirHp, color: '000000', rtl: isRtl }
          : { italic: true, sz: d.dirHp, color: '222222', rtl: isRtl });
      out.push(pXml([rXml(directions, dirRun)], {
        style: (d && d.linearUnboxed) ? 'Normal' : 'Directions',
        before: 20,
        after: d.secAfter,
        bidi: isRtl,
        align: rtlAlign,
        keepNext: true
      }));
    }
    return out.join('');
  }

  function shadedBoxXml(paragraphsXml, contentW, d, opt) {
    if (d && d.linearUnboxed) {
      return Array.isArray(paragraphsXml) ? paragraphsXml.join('') : String(paragraphsXml || '');
    }
    var o = opt || {};
    var borderSpec = 'w:val="single" w:sz="' + (o.borderSz || 8) + '" w:space="0" w:color="000000"';
    var shadeVal = (d && d.highContrastInk) ? 'FFFFFF' : (o.shade || 'F2F2F2');
    return tableXml([contentW], [
      rowXml([
        cellXml(paragraphsXml, contentW, {
          shade: shadeVal,
          padV: o.padV != null ? o.padV : d.cellPadV + 20,
          padH: o.padH != null ? o.padH : d.cellPadH + 30
        })
      ], { cantSplit: o.cantSplit !== false })
    ], {
      borders: borderSpec,
      padV: o.padV != null ? o.padV : d.cellPadV + 20,
      padH: o.padH != null ? o.padH : d.cellPadH + 30
    });
  }

  function creditsFooterXml(creditLines, d) {
    if (!creditLines || !creditLines.length) return '';
    var out = [];
    creditLines.forEach(function (line, idx) {
      out.push(pXml([rXml(line, { sz: Math.max(16, d.smallHp - 2), color: '444444' })], {
        before: idx === 0 ? 220 : 20,
        after: 20,
        borders: idx === 0 ? { top: 'w:val="single" w:sz="4" w:space="4" w:color="888888"' } : null
      }));
    });
    return out.join('');
  }

  function resolveSelfReflection(model, opts) {
    if (isCheckModeDocx(model, opts)) return false;
    if (opts && opts.selfReflection !== undefined) return opts.selfReflection === true;
    if (model && model.selfReflection !== undefined) return model.selfReflection === true;
    return false;
  }

  // Optional CAST UDL Guideline 9 monochrome self-reflection footer box.
  function buildSelfReflectionFooterXml(d, contentW) {
    var prof = d || DENSITY.standard;
    var width = contentW || (PAGE_W - prof.margin * 2);
    var paras = [
      pXml([rXml('How did this feel?', { bold: true, sz: prof.headingHp - 2, color: '000000' })], {
        before: 15,
        after: 50,
        keepNext: true
      }),
      pXml([
        rXml('[ ] Felt confident    [ ] Needed a little help    [ ] Want more practice', { bold: true, sz: prof.bodyHp, color: '000000' })
      ], {
        before: 20,
        after: 65,
        keepLines: true
      }),
      pXml([
        rXml('One thing I noticed or want to ask: ________________________________________', { sz: prof.bodyHp, color: '000000' })
      ], {
        before: 20,
        after: 20,
        keepLines: true
      })
    ];
    return pXml('', { before: 80, after: 20 }) + shadedBoxXml(paras, width, prof, {
      shade: 'F5F5F5',
      borderSz: 10,
      padV: prof.cellPadV + 15,
      padH: prof.cellPadH + 25,
      cantSplit: true
    });
  }

  var BILINGUAL_DIRECTIONS_COPY = {
    frayer: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Para cada palabra, escribe la definici\u00f3n con tus propias palabras, anota caracter\u00edsticas o haz un dibujo, y escribe ejemplos y no ejemplos.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Pour chaque mot, \u00e9cris la d\u00e9finition avec tes propres mots, ajoute des caract\u00e9ristiques ou un dessin, puis donne des exemples et des contre-exemples.' },
      zh: { heading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u4e3a\u6bcf\u4e2a\u8bcd\u8bed\u7528\u81ea\u5df1\u7684\u8bdd\u5199\u51fa\u91ca\u4e49\u3001\u5199\u51fa\u7279\u5f81\u6216\u753b\u56fe\uff0c\u5e76\u5199\u51fa\u4f8b\u5b50\u548c\u53cd\u4f8b\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0644\u0643\u0644 \u0643\u0644\u0645\u0629\u060c \u0627\u0643\u062a\u0628 \u0627\u0644\u062a\u0639\u0631\u064a\u0641 \u0628\u0643\u0644\u0645\u0627\u062a\u0643 \u0627\u0644\u062e\u0627\u0635\u0629\u060c \u0648\u0627\u0630\u0643\u0631 \u0627\u0644\u062e\u0635\u0627\u0626\u0635 \u0623\u0648 \u0627\u0631\u0633\u0645 \u0635\u0648\u0631\u0629\u060c \u062b\u0645 \u0627\u0643\u062a\u0628 \u0623\u0645\u062b\u0644\u0629 \u0648\u063a\u064a\u0631 \u0623\u0645\u062b\u0644\u0629.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'V\u1edbi m\u1ed7i t\u1eeb, h\u00e3y vi\u1ebft \u0111\u1ecbnh ngh\u0129a b\u1eb1ng l\u1eddi c\u1ee7a em, ghi \u0111\u1eb7c \u0111i\u1ec3m ho\u1eb7c v\u1ebd h\u00ecnh, r\u1ed3i vi\u1ebft v\u00ed d\u1ee5 v\u00e0 ph\u1ea3n v\u00ed d\u1ee5.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Para cada palavra, escreva a defini\u00e7\u00e3o com suas pr\u00f3prias palavras, anote caracter\u00edsticas ou fa\u00e7a um desenho, e escreva exemplos e n\u00e3o exemplos.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Eray kasta ku qor qeexitaanka erayadaada, qor sifooyinkiisa ama sawir samee, kaddibna qor tusaalooyin iyo wax aan tusaale ahayn.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Pou chak mo, ekri definisyon an ak pw\u00f2p mo pa ou, note karakteristik yo oswa f\u00e8 yon desen, epi ekri egzanp ak ki pa egzanp.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Kwa kila neno, andika maana kwa maneno yako mwenyewe, andika sifa au chora picha, kisha andika mifano na visivyo mifano.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0628\u0631\u0627\u06cc \u0647\u0631 \u0648\u0627\u0698\u0647\u060c \u062a\u0639\u0631\u06cc\u0641 \u0631\u0627 \u0628\u0627 \u0632\u0628\u0627\u0646 \u062e\u0648\u062f\u062a\u0627\u0646 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f\u060c \u0648\u06cc\u0698\u06af\u06cc\u200c\u0647\u0627 \u0631\u0627 \u06cc\u0627\u062f\u062f\u0627\u0634\u062a \u06cc\u0627 \u0646\u0642\u0627\u0634\u06cc \u06a9\u0646\u06cc\u062f \u0648 \u0645\u062b\u0627\u0644\u200c\u0647\u0627 \u0648 \u063a\u06cc\u0631\u0645\u062b\u0627\u0644\u200c\u0647\u0627 \u0631\u0627 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Mpo na liloba mokomoko, kom\u00e1 ndimbola na yango na maloba na yo moko, kom\u00e1 bizaleli na yango to sal\u00e1 elilingi, nsima kom\u00e1 bandakisa mpe makambo oyo ezali bandakisa te.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Kuri buri jambo, andika igisobanuro cyaryo mu magambo yawe bwite, wandike ibiriranga cyangwa ushushanye, hanyuma wandike ingero n\'ibitari ingero.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Ku jambo ryose, andika insobanuro yaryo mu majambo yawe bwite, wandike ibiriranga canke ushushanye, hanyuma wandike uturorero n\'ivyo atari uturorero.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u062f \u0647\u0631\u06d0 \u06a9\u0644\u0645\u06d0 \u0644\u067e\u0627\u0631\u0647\u060c \u062a\u0639\u0631\u06cc\u0641 \u06cc\u06d0 \u067e\u0647 \u062e\u067e\u0644\u0648 \u062e\u0628\u0631\u0648 \u0648\u0644\u06cc\u06a9\u0626\u060c \u0681\u0627\u0646\u06ab\u0693\u062a\u06cc\u0627\u0648\u06d0 \u06cc\u06d0 \u0648\u0644\u06cc\u06a9\u0626 \u06cc\u0627 \u06cc\u06d0 \u0627\u0646\u0681\u0648\u0631 \u0648\u06a9\u0627\u0696\u0626\u060c \u0627\u0648 \u0628\u06cc\u0627 \u06cc\u06d0 \u0645\u062b\u0627\u0644\u0648\u0646\u0647 \u0627\u0648 \u0647\u063a\u0647 \u0685\u0647 \u0648\u0644\u06cc\u06a9\u0626 \u0686\u06d0 \u062f \u0647\u063a\u06d0 \u0645\u062b\u0627\u0644 \u0646\u0647 \u062f\u064a.' },
      uk: { heading: "Вказівки (Українська)", text: "Для кожного слова напиши визначення своїми словами, додай ознаки або малюнок і наведи приклади та не-приклади." },
      ru: { heading: "Инструкции (Русский)", text: "Для каждого слова напиши определение своими словами, добавь признаки или рисунок и приведи примеры и не-примеры." },
      hi: { heading: "निर्देश (हिन्दी)", text: "हर शब्द के लिए अपने शब्दों में परिभाषा लिखो, विशेषताएँ लिखो या चित्र बनाओ, और उदाहरण तथा गैर-उदाहरण लिखो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "প্রতিটি শব্দের জন্য নিজের ভাষায় সংজ্ঞা লেখো, বৈশিষ্ট্য লেখো বা ছবি আঁকো, এবং উদাহরণ ও অ-উদাহরণ লেখো।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "ہر لفظ کے لیے اپنے الفاظ میں تعریف لکھو، خصوصیات لکھو یا تصویر بناؤ، اور مثالیں اور غیر مثالیں لکھو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "हरेक शब्दका लागि आफ्नै शब्दमा परिभाषा लेख, विशेषता लेख वा चित्र बनाऊ, अनि उदाहरण र गैर-उदाहरण लेख।" },
      ko: { heading: "안내 (한국어)", text: "각 낱말의 뜻을 자신의 말로 쓰고 특징을 적거나 그림을 그린 뒤 예시와 아닌 예를 써 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Para sa bawat salita, isulat ang kahulugan sa sariling salita, magdagdag ng katangian o guhit, at magsulat ng mga halimbawa at hindi halimbawa." }
    },
    cornell: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Usa la columna izquierda para palabras clave y preguntas, la derecha para tus notas y evidencia del texto, y escribe un resumen corto al final.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Utilise la colonne de gauche pour les mots cl\u00e9s et questions, la colonne de droite pour tes notes et preuves du texte, puis \u00e9cris un court r\u00e9sum\u00e9 en bas.' },
      zh: { heading: '\u7b14\u8bb0\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u5de6\u680f\u5199\u5173\u952e\u8bcd\u548c\u95ee\u9898\uff0c\u53f3\u680f\u5199\u7b14\u8bb0\u548c\u6587\u672c\u8bc1\u636e\uff0c\u6700\u540e\u5728\u5e95\u90e8\u5199\u4e00\u6bb5\u7b80\u77ed\u603b\u7ed3\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0633\u062a\u062e\u062f\u0645 \u0627\u0644\u0639\u0645\u0648\u062f \u0627\u0644\u0623\u064a\u0633\u0631 \u0644\u0644\u0643\u0644\u0645\u0627\u062a \u0627\u0644\u0645\u0641\u062a\u0627\u062d\u064a\u0629 \u0648\u0627\u0644\u0623\u0633\u0626\u0644\u0629\u060c \u0648\u0627\u0644\u0639\u0645\u0648\u062f \u0627\u0644\u0623\u064a\u0645\u0646 \u0644\u0644\u0645\u0644\u0627\u062d\u0638\u0627\u062a \u0648\u0627\u0644\u0623\u062f\u0644\u0629 \u0645\u0646 \u0627\u0644\u0646\u0635\u060c \u062b\u0645 \u0627\u0643\u062a\u0628 \u0645\u0644\u062e\u0635\u064b\u0627 \u0642\u0635\u064a\u0631\u064b\u0627 \u0641\u064a \u0627\u0644\u0623\u0633\u0641\u0644.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'D\u00f9ng c\u1ed9t b\u00ean tr\u00e1i cho t\u1eeb kh\u00f3a v\u00e0 c\u00e2u h\u1ecfi, c\u1ed9t b\u00ean ph\u1ea3i cho ghi ch\u00fa v\u00e0 b\u1eb1ng ch\u1ee9ng t\u1eeb b\u00e0i \u0111\u1ecdc, v\u00e0 vi\u1ebft t\u00f3m t\u1eaft ng\u1eafn \u1edf ph\u00eda d\u01b0\u1edbi.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Use a coluna da esquerda para palavras-chave e perguntas, a da direita para anota\u00e7\u00f5es e evid\u00eancias do texto, e escreva um resumo curto no final.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'U isticmaal tiirka bidix erayada muhiimka ah iyo su\u2019aalaha, kan midig qoraalladaada iyo caddaynta qoraalka, kaddibna hoos ku qor kooban gaaban.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'S\u00e8vi ak kol\u00f2n g\u00f2ch la pou mo kle ak kesyon, kol\u00f2n dwat la pou n\u00f2t ou yo ak pr\u00e8v ki nan t\u00e8ks la, epi ekri yon ti rezime anba a.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Tumia safu ya kushoto kwa maneno muhimu na maswali, ya kulia kwa maelezo na ushahidi kutoka kwenye kifungu, kisha andika muhtasari mfupi chini.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0627\u0632 \u0633\u062a\u0648\u0646 \u0686\u067e \u0628\u0631\u0627\u06cc \u0648\u0627\u0698\u0647\u200c\u0647\u0627\u06cc \u06a9\u0644\u06cc\u062f\u06cc \u0648 \u0633\u0648\u0627\u0644\u200c\u0647\u0627 \u0648 \u0627\u0632 \u0633\u062a\u0648\u0646 \u0631\u0627\u0633\u062a \u0628\u0631\u0627\u06cc \u06cc\u0627\u062f\u062f\u0627\u0634\u062a\u200c\u0647\u0627 \u0648 \u0634\u0648\u0627\u0647\u062f \u0645\u062a\u0646 \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u06a9\u0646\u06cc\u062f\u060c \u0633\u067e\u0633 \u062f\u0631 \u067e\u0627\u06cc\u06cc\u0646 \u062e\u0644\u0627\u0635\u0647\u200c\u0627\u06cc \u06a9\u0648\u062a\u0627\u0647 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Salel\u00e1 ng\u00e1mbo ya lob\u0254k\u0254 ya mwasi mpo na maloba ya ntina mpe mituna, ng\u00e1mbo ya lob\u0254k\u0254 ya mobali mpo na makambo okomi mpe bilembeteli oyo euti na lisolo, nsima kom\u00e1 makambo na mokuse na nse.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Koresha inkingi y\'ibumoso ku magambo y\'ingenzi n\'ibibazo, iy\'iburyo ku byo wanditse n\'ibimenyetso biva mu mwandiko, hanyuma wandike incamake ngufi hasi.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Koresha inkingi y\'ibubamfu ku majambo ahambaye n\'ibibazo, iy\'iburyo ku vyo wanditse n\'ibimenyamenya bivuye mu gisomwa, hanyuma wandike incamake ngufi hepfo.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u06a9\u06cc\u06bc \u0633\u062a\u0648\u0646 \u062f \u0645\u0647\u0645\u0648 \u06a9\u0644\u0645\u0648 \u0627\u0648 \u067e\u0648\u069a\u062a\u0646\u0648 \u0644\u067e\u0627\u0631\u0647 \u0648\u06a9\u0627\u0631\u0648\u0626\u060c \u069a\u06cc \u0633\u062a\u0648\u0646 \u062f \u062e\u067e\u0644\u0648 \u06cc\u0627\u062f\u069a\u062a\u0648\u0646\u0648 \u0627\u0648 \u062f \u0645\u062a\u0646 \u062f \u062b\u0628\u0648\u062a\u0648\u0646\u0648 \u0644\u067e\u0627\u0631\u0647 \u0648\u06a9\u0627\u0631\u0648\u0626\u060c \u0627\u0648 \u067e\u0647 \u067e\u0627\u06cc \u06a9\u06d0 \u06cc\u0648 \u0644\u0646\u0689 \u0644\u0646\u0689\u06cc\u0632 \u0648\u0644\u06cc\u06a9\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "У лівій колонці записуй ключові слова й запитання, у правій — нотатки та докази з тексту, а внизу напиши короткий підсумок." },
      ru: { heading: "Инструкции (Русский)", text: "В левой колонке записывай ключевые слова и вопросы, в правой — заметки и доказательства из текста, а внизу напиши краткий итог." },
      hi: { heading: "निर्देश (हिन्दी)", text: "बाएँ कॉलम में मुख्य शब्द और सवाल लिखो, दाएँ कॉलम में नोट्स और पाठ के प्रमाण लिखो, और नीचे छोटा सारांश लिखो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "বাম কলামে মূল শব্দ ও প্রশ্ন লেখো, ডান কলামে নোট ও পাঠের প্রমাণ লেখো, এবং নিচে একটি সংক্ষিপ্ত সারসংক্ষেপ লেখো।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "بائیں کالم میں اہم الفاظ اور سوالات لکھو، دائیں کالم میں نوٹس اور متن کے شواہد لکھو، اور نیچے مختصر خلاصہ لکھو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "बायाँ स्तम्भमा मुख्य शब्द र प्रश्न लेख, दायाँ स्तम्भमा टिपोट र पाठको प्रमाण लेख, अनि तल छोटो सारांश लेख।" },
      ko: { heading: "안내 (한국어)", text: "왼쪽 칸에는 핵심 낱말과 질문을, 오른쪽 칸에는 메모와 글의 근거를 적고 아래에 짧은 요약을 써 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Gamitin ang kaliwang hanay para sa mahahalagang salita at tanong, ang kanang hanay para sa tala at ebidensya mula sa teksto, at magsulat ng maikling buod sa ibaba." }
    },
    cer: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Anota tus datos y observaciones en la tabla. Luego escribe una afirmaci\u00f3n clara, ap\u00f3yala con evidencia num\u00e9rica y explica tu razonamiento.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Note tes donn\u00e9es et observations dans le tableau. R\u00e9dige ensuite une affirmation claire, cite tes preuves et explique ton raisonnement.' },
      zh: { heading: '\u5b9e\u9a8c\u62a5\u544a\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u5728\u8868\u683c\u4e2d\u8bb0\u5f55\u5b9e\u9a8c\u6570\u636e\u548c\u89c2\u5bdf\u7ed3\u679c\uff0c\u7136\u540e\u5199\u51fa\u89c2\u70b9\u3001\u6570\u636e\u8bc1\u636e\u548c\u63a8\u7406\u89e3\u91ca\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0633\u062c\u0644 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a \u0648\u0627\u0644\u0645\u0644\u0627\u062d\u0638\u0627\u062a \u0641\u064a \u0627\u0644\u062c\u062f\u0648\u0644\u060c \u062b\u0645 \u0627\u0643\u062a\u0628 \u0627\u062f\u0639\u0627\u0621\u064b \u0648\u0627\u0636\u062d\u064b\u0627 \u0648\u0627\u062f\u0639\u0645\u0647 \u0628\u0627\u0644\u0623\u062f\u0644\u0629 \u0648\u0627\u0634\u0631\u062d \u0627\u0644\u062a\u0639\u0644\u064a\u0644.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'Ghi l\u1ea1i d\u1eef li\u1ec7u v\u00e0 quan s\u00e1t v\u00e0o b\u1ea3ng. Sau \u0111\u00f3 vi\u1ebft nh\u1eadn \u0111\u1ecbnh r\u00f5 r\u00e0ng, n\u00eau b\u1eb1ng ch\u1ee9ng s\u1ed1 li\u1ec7u v\u00e0 gi\u1ea3i th\u00edch l\u00fd do.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Registre seus dados e observa\u00e7\u00f5es na tabela. Depois escreva uma afirma\u00e7\u00e3o clara, apresente as evid\u00eancias e explique seu racioc\u00ednio.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Ku qor xogtaada iyo indha-indheyntaada shaxda. Kaddibna qor sheegasho cad, ku taageer caddayn, oo sharax sababtaada.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Note done ou yo ak obs\u00e8vasyon ou yo nan tablo a. Apre sa, ekri yon afimasyon kl\u00e8, bay pr\u00e8v yo, epi esplike rezonman ou.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Rekodi data na uchunguzi wako kwenye jedwali. Kisha andika dai lililo wazi, lihimili kwa ushahidi, na eleza sababu zako.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u062f\u0627\u062f\u0647\u200c\u0647\u0627 \u0648 \u0645\u0634\u0627\u0647\u062f\u0627\u062a \u062e\u0648\u062f \u0631\u0627 \u062f\u0631 \u062c\u062f\u0648\u0644 \u062b\u0628\u062a \u06a9\u0646\u06cc\u062f. \u0633\u067e\u0633 \u0627\u062f\u0639\u0627\u06cc \u0631\u0648\u0634\u0646\u06cc \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f\u060c \u0622\u0646 \u0631\u0627 \u0628\u0627 \u0634\u0648\u0627\u0647\u062f \u067e\u0634\u062a\u06cc\u0628\u0627\u0646\u06cc \u06a9\u0646\u06cc\u062f \u0648 \u0627\u0633\u062a\u062f\u0644\u0627\u0644 \u062e\u0648\u062f \u0631\u0627 \u062a\u0648\u0636\u06cc\u062d \u062f\u0647\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Kom\u00e1 mit\u00e1ngo na yo mpe makambo oyo omoni na tablo. Nsima kom\u00e1 likanisi moko ya polele, lakis\u00e1 bilembeteli na yo mpe limbol\u00e1 ndenge okanisi.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Andika amakuru n\'ibyo wabonye mu mbonerahamwe. Hanyuma wandike icyo wemeza mu buryo bwumvikana, ugishyigikize ibimenyetso by\'imibare, kandi usobanure uko watekereje.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Andika amakuru n\'ivyo wabonye mu mbonerahamwe. Hanyuma wandike ico wemeza mu buryo butomoye, ugishigikize ibimenyamenya vy\'imibare, kandi usigure ingene wiyumviriye.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u062e\u067e\u0644 \u0645\u0639\u0644\u0648\u0645\u0627\u062a \u0627\u0648 \u0645\u0634\u0627\u0647\u062f\u06d0 \u067e\u0647 \u062c\u062f\u0648\u0644 \u06a9\u06d0 \u0648\u0644\u06cc\u06a9\u0626. \u0628\u06cc\u0627 \u06cc\u0648\u0647 \u0631\u0648\u069a\u0627\u0646\u0647 \u0627\u062f\u0639\u0627 \u0648\u0644\u06cc\u06a9\u0626\u060c \u067e\u0647 \u062b\u0628\u0648\u062a\u0648\u0646\u0648 \u06cc\u06d0 \u0645\u0644\u0627\u062a\u0693 \u0648\u06a9\u0693\u0626 \u0627\u0648 \u062e\u067e\u0644 \u062f\u0644\u06cc\u0644 \u062a\u0634\u0631\u06cc\u062d \u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Запиши дані та спостереження в таблицю. Потім сформулюй чітке твердження, підкріпи його доказами та поясни своє міркування." },
      ru: { heading: "Инструкции (Русский)", text: "Запиши данные и наблюдения в таблицу. Затем сформулируй чёткое утверждение, подкрепи его доказательствами и объясни свои рассуждения." },
      hi: { heading: "निर्देश (हिन्दी)", text: "तालिका में अपने आँकड़े और अवलोकन लिखो। फिर एक स्पष्ट दावा लिखो, उसे प्रमाण से समर्थित करो और अपना तर्क समझाओ।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "ছকে তোমার তথ্য ও পর্যবেক্ষণ লেখো। তারপর একটি স্পষ্ট দাবি লেখো, প্রমাণ দিয়ে তা সমর্থন করো এবং তোমার যুক্তি ব্যাখ্যা করো।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "جدول میں اپنا ڈیٹا اور مشاہدات لکھو۔ پھر ایک واضح دعویٰ لکھو، اسے شواہد سے ثابت کرو اور اپنی دلیل بیان کرو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "तालिकामा आफ्ना तथ्याङ्क र अवलोकन लेख। त्यसपछि स्पष्ट दाबी लेख, प्रमाणले पुष्टि गर र आफ्नो तर्क व्याख्या गर।" },
      ko: { heading: "안내 (한국어)", text: "표에 자료와 관찰 내용을 기록하세요. 그런 다음 분명한 주장을 쓰고 근거를 들어 이유를 설명해 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Itala ang iyong datos at obserbasyon sa talahanayan. Pagkatapos ay magsulat ng malinaw na pahayag, suportahan ito ng ebidensya, at ipaliwanag ang iyong pangangatwiran." }
    },
    playlist: {
      es: { heading: 'Instrucciones de la unidad (Espa\u00f1ol)', text: 'Completa cada etapa en orden y marca tus casillas al empezar y terminar. Las etapas de Pr\u00e1ctica incluyen ayudas; las etapas de Comprobaci\u00f3n se hacen de forma independiente.' },
      fr: { heading: 'Consignes de l\u2019unit\u00e9 (Fran\u00e7ais)', text: 'Compl\u00e8te chaque \u00e9tape dans l\u2019ordre et coche tes cases au fur et \u00e0 mesure. Les \u00e9tapes de Pratique offrent des aides ; les \u00e9tapes de V\u00e9rification se font en autonomie.' },
      zh: { heading: '\u5355\u5143\u5b66\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6309\u987a\u5e8f\u5b8c\u6210\u6bcf\u4e2a\u9636\u6bb5\u5e76\u52fe\u9009\u8fdb\u5ea6\u3002\u7ec3\u4e60\u9636\u6bb5\u63d0\u4f9b\u5b66\u4e60\u652f\u6301\uff1b\u6d4b\u9a8c\u9636\u6bb5\u8bf7\u72ec\u7acb\u5b8c\u6210\u3002' },
      ar: { headingEn: 'Unit Directions (Arabic)', heading: '\u062a\u0639\u0644\u064a\u0645\u0627\u062a \u0627\u0644\u0648\u062d\u062f\u0629 (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0623\u0643\u0645\u0644 \u0643\u0644 \u0645\u0631\u062d\u0644\u0629 \u0628\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0648\u0636\u0639 \u0639\u0644\u0627\u0645\u0629 \u0639\u0644\u0649 \u062a\u0642\u062f\u0645\u0643. \u062a\u062a\u0636\u0645\u0646 \u0645\u0631\u0627\u062d\u0644 \u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u0623\u062f\u0648\u0627\u062a \u062f\u0639\u0645\u060c \u0623\u0645\u0627 \u0645\u0631\u0627\u062d\u0644 \u0627\u0644\u0641\u062d\u0635 \u0641\u062a\u064f\u0646\u062c\u0632 \u0628\u0634\u0643\u0644 \u0645\u0633\u062a\u0642\u0644.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn b\u00e0i h\u1ecdc (Ti\u1ebfng Vi\u1ec7t)', text: 'Ho\u00e0n th\u00e0nh t\u1eebng ch\u1eb7ng theo th\u1ee9 t\u1ef1 v\u00e0 \u0111\u00e1nh d\u1ea5u ti\u1ebfn \u0111\u1ed9. Ch\u1eb7ng Luy\u1ec7n t\u1eadp c\u00f3 g\u1ee3i \u00fd h\u1ed7 tr\u1ee3; ch\u1eb7ng Ki\u1ec3m tra l\u00e0m \u0111\u1ed9c l\u1eadp.' },
      pt: { heading: 'Instru\u00e7\u00f5es da unidade (Portugu\u00eas)', text: 'Complete cada etapa em ordem e marque seu progresso. As etapas de Pr\u00e1tica oferecem apoios; as etapas de Verifica\u00e7\u00e3o s\u00e3o feitas de forma independente.' },
      so: { heading: 'Tilmaamaha cutubka (Soomaali)', text: 'Dhammaystir marxalad kasta siday u kala horreeyaan oo calaamadee horumarkaaga. Marxaladaha Tababarka waxay leeyihiin taageero; marxaladaha Hubinta waxaa loo qabtaa si madax-bannaan.' },
      ht: { heading: 'Enstriksyon inite a (Krey\u00f2l Ayisyen)', text: 'Fini chak etap nan l\u00f2d epi make pwogr\u00e8 ou. Etap Pratik yo gen sip\u00f2; etap Verifikasyon yo f\u00e8t pou kont ou.' },
      sw: { heading: 'Maelekezo ya somo (Kiswahili)', text: 'Kamilisha kila hatua kwa mpangilio na uweke alama ya maendeleo yako. Hatua za Mazoezi zina msaada; hatua za Ukaguzi zinafanywa kwa kujitegemea.' },
      fa: { headingEn: 'Unit Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627\u06cc \u0648\u0627\u062d\u062f \u062f\u0631\u0633\u06cc (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0647\u0631 \u0645\u0631\u062d\u0644\u0647 \u0631\u0627 \u0628\u0647 \u062a\u0631\u062a\u06cc\u0628 \u06a9\u0627\u0645\u0644 \u06a9\u0646\u06cc\u062f \u0648 \u067e\u06cc\u0634\u0631\u0641\u062a \u062e\u0648\u062f \u0631\u0627 \u0639\u0644\u0627\u0645\u062a \u0628\u0632\u0646\u06cc\u062f. \u0645\u0631\u0627\u062d\u0644 \u062a\u0645\u0631\u06cc\u0646 \u0634\u0627\u0645\u0644 \u0631\u0627\u0647\u0646\u0645\u0627\u06cc\u06cc \u0627\u0633\u062a \u0648 \u0645\u0631\u0627\u062d\u0644 \u0628\u0631\u0631\u0633\u06cc \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u0645\u0633\u062a\u0642\u0644 \u0627\u0646\u062c\u0627\u0645 \u0645\u06cc\u200c\u0634\u0648\u062f.' },
      ln: { heading: 'Malako ya mateya (Ling\u00e1la)', text: 'Silis\u00e1 eteni mokomoko na mol\u0254ng\u0254 mpe ty\u00e1 elembo na bakare na yo ndenge ozali kokende liboso. Na biteni ya Komesana, ozali na lisungi; biteni ya Botali, osalaka yango yo moko.' },
      rw: { heading: 'Amabwiriza y\'isomo (Ikinyarwanda)', text: 'Rangiza buri ntambwe ukurikije uko zikurikirana, kandi ushyire akamenyetso mu dusanduku twawe igihe utangiye n\'igihe urangije. Intambwe z\'Imyitozo zifite ubufasha; intambwe z\'Igenzura uzikora wenyine.' },
      rn: { heading: 'Amabwirizwa y\'icigwa (Ikirundi)', text: 'Heza intambwe yose ukurikije urutonde, kandi ushire akamenyetso mu dusandugu twawe igihe utanguye n\'igihe uhejeje. Intambwe z\'Imyimenyerezo zirimwo imfashanyo; intambwe z\'Isuzuma uzikora wenyene.' },
      ps: { headingEn: 'Unit Directions (Pashto)', heading: '\u062f \u062f\u0631\u0633\u064a \u0648\u0627\u062d\u062f \u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0647\u0631 \u067e\u0693\u0627\u0648 \u067e\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0633\u0631\u0647 \u0628\u0634\u067e\u0693 \u06a9\u0693\u0626 \u0627\u0648 \u06a9\u0644\u0647 \u0686\u06d0 \u06cc\u06d0 \u067e\u06cc\u0644 \u0627\u0648 \u067e\u0627\u06cc \u062a\u0647 \u0631\u0633\u0648\u0626\u060c \u062e\u067e\u0644\u06d0 \u062e\u0627\u0646\u06d0 \u0646\u069a\u0647 \u06a9\u0693\u0626. \u062f \u062a\u0645\u0631\u06cc\u0646 \u067e\u0693\u0627\u0648\u0648\u0646\u0647 \u0645\u0631\u0633\u062a\u0647 \u0644\u0631\u064a\u061b \u062f \u06a9\u062a\u0646\u06d0 \u067e\u0693\u0627\u0648\u0648\u0646\u0647 \u062a\u0627\u0633\u0648 \u067e\u062e\u067e\u0644\u0647 \u062a\u0631\u0633\u0631\u0647 \u06a9\u0648\u0626.' },
      uk: { heading: "Вказівки до розділу (Українська)", text: "Виконуй кожен етап по порядку та позначай клітинки під час виконання. Етапи практики мають підказки; етапи перевірки виконуються самостійно." },
      ru: { heading: "Инструкции к разделу (Русский)", text: "Выполняй каждый этап по порядку и отмечай выполненные шаги. На этапах практики есть подсказки; этапы проверки выполняются самостоятельно." },
      hi: { heading: "इकाई के निर्देश (हिन्दी)", text: "हर चरण को क्रम से पूरा करो और आगे बढ़ते हुए बॉक्स पर निशान लगाओ। अभ्यास के चरणों में सहायता मिलती है; जाँच के चरण अकेले करने हैं।" },
      bn: { heading: "অধ্যায়ের নির্দেশনা (বাংলা)", text: "প্রতিটি ধাপ ক্রম অনুযায়ী সম্পন্ন করো এবং এগিয়ে যাওয়ার সঙ্গে সঙ্গে ঘরগুলোতে চিহ্ন দাও। অনুশীলনের ধাপে সহায়তা থাকে; যাচাইয়ের ধাপ নিজে করতে হয়।" },
      ur: { headingEn: "Unit Directions (Urdu)", heading: "سبق کی ہدایات (اردو)", text: "ہر مرحلہ ترتیب سے مکمل کرو اور آگے بڑھتے ہوئے خانوں پر نشان لگاؤ۔ مشق کے مراحل میں مدد موجود ہے؛ جانچ کے مراحل خود مکمل کرنے ہیں۔" },
      ne: { heading: "एकाइका निर्देशनहरू (नेपाली)", text: "हरेक चरण क्रमशः पूरा गर र अघि बढ्दै जाँदा कोठामा चिन्ह लगाऊ। अभ्यासका चरणमा सहायता हुन्छ; जाँचका चरण आफैँ पूरा गर्नुपर्छ।" },
      ko: { heading: "단원 안내 (한국어)", text: "각 단계를 순서대로 완료하고 진행 상황을 표시하세요. 연습 단계에는 도움이 제공되며, 확인 단계는 스스로 해결합니다." },
      tl: { heading: "Mga tagubilin sa yunit (Tagalog)", text: "Tapusin ang bawat yugto nang sunod-sunod at lagyan ng tsek ang iyong pag-usad. May gabay ang mga yugto ng Pagsasanay; mag-isang ginagawa ang mga yugto ng Pagsusuri." }
    },
    word_sounds: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Escucha o lee cada palabra despacio, escribe o marca cada sonido y l\u00e9ela en voz alta.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: '\u00c9coute ou lis chaque mot lentement, \u00e9cris ou entoure chaque son, puis lis le mot \u00e0 voix haute.' },
      zh: { heading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u4ed4\u7ec6\u542c\u6216\u6162\u6162\u62fc\u8bfb\u6bcf\u4e2a\u5355\u8bcd\uff0c\u5199\u51fa\u6216\u5708\u51fa\u6bcf\u4e2a\u97f3\u7d20\uff0c\u7136\u540e\u5927\u58f0\u6717\u8bfb\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0633\u062a\u0645\u0639 \u0623\u0648 \u0627\u0642\u0631\u0623 \u0643\u0644 \u0643\u0644\u0645\u0629 \u0628\u0628\u0637\u0621\u060c \u0648\u0627\u0643\u062a\u0628 \u0623\u0648 \u062d\u062f\u062f \u0643\u0644 \u0635\u0648\u062a\u060c \u062b\u0645 \u0627\u0642\u0631\u0623 \u0627\u0644\u0643\u0644\u0645\u0629 \u0628\u0635\u0648\u062a \u0645\u0633\u0645\u0648\u0639.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'Nghe ho\u1eb7c \u0111\u1ecdc ch\u1eadm t\u1eebng t\u1eeb, vi\u1ebft ho\u1eb7c khoanh t\u1eebng \u00e2m, r\u1ed3i \u0111\u1ecdc to t\u1eeb \u0111\u00f3.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Ou\u00e7a ou leia cada palavra devagar, escreva ou marque cada som e leia a palavra em voz alta.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Si tartiib ah u dhegayso ama u akhri eray kasta, qor ama calaamadee cod kasta, kaddibna cod dheer ku akhri.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Koute oswa li chak mo dousman, ekri oswa make chak son, epi li mo a awotvwa.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Sikiliza au soma kila neno polepole, andika au tia alama kila sauti, kisha soma neno hilo kwa sauti.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0647\u0631 \u0648\u0627\u0698\u0647 \u0631\u0627 \u0628\u0647\u200c\u0622\u0631\u0627\u0645\u06cc \u06af\u0648\u0634 \u062f\u0647\u06cc\u062f \u06cc\u0627 \u0628\u062e\u0648\u0627\u0646\u06cc\u062f\u060c \u0647\u0631 \u0635\u062f\u0627 \u0631\u0627 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f \u06cc\u0627 \u0639\u0644\u0627\u0645\u062a \u0628\u0632\u0646\u06cc\u062f \u0648 \u0633\u067e\u0633 \u0648\u0627\u0698\u0647 \u0631\u0627 \u0628\u0627 \u0635\u062f\u0627\u06cc \u0628\u0644\u0646\u062f \u0628\u062e\u0648\u0627\u0646\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Yok\u00e1 to t\u00e1ng\u00e1 liloba mokomoko mal\u025bmb\u025b, kom\u00e1 to ty\u00e1 elembo na lokito mokomoko, nsima t\u00e1ng\u00e1 liloba yango na mongongo makasi.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Umva cyangwa usome buri jambo buhoro, wandike cyangwa ushyire akamenyetso kuri buri jwi, hanyuma urisome mu ijwi riranguruye.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Umviriza canke usome ijambo ryose buhoro, wandike canke ushire akamenyetso ku jwi ryose, hanyuma urisome n\'ijwi rirenga.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0647\u0631\u0647 \u06a9\u0644\u0645\u0647 \u0648\u0631\u0648 \u0648\u0631\u0648 \u0648\u0627\u0648\u0631\u0626 \u06cc\u0627 \u0648\u0644\u0648\u0644\u0626\u060c \u0647\u0631 \u063a\u0696 \u0648\u0644\u06cc\u06a9\u0626 \u06cc\u0627 \u0646\u069a\u0647 \u06a9\u0693\u0626\u060c \u0627\u0648 \u0628\u06cc\u0627 \u06a9\u0644\u0645\u0647 \u067e\u0647 \u0644\u0648\u0693 \u063a\u0696 \u0648\u0644\u0648\u0644\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Послухай або прочитай кожне слово повільно, запиши або познач кожен звук і прочитай слово вголос." },
      ru: { heading: "Инструкции (Русский)", text: "Послушай или прочитай каждое слово медленно, запиши или отметь каждый звук и прочитай слово вслух." },
      hi: { heading: "निर्देश (हिन्दी)", text: "हर शब्द को धीरे-धीरे सुनो या पढ़ो, हर ध्वनि को लिखो या निशान लगाओ और शब्द को ज़ोर से पढ़ो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "প্রতিটি শব্দ ধীরে ধীরে শোনো বা পড়ো, প্রতিটি ধ্বনি লেখো বা চিহ্ন দাও এবং শব্দটি জোরে পড়ো।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "ہر لفظ کو آہستہ سے سنو یا پڑھو، ہر آواز لکھو یا نشان لگاؤ اور لفظ کو بلند آواز میں پڑھو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "हरेक शब्द बिस्तारै सुन वा पढ, हरेक आवाज लेख वा चिन्ह लगाऊ अनि शब्द ठूलो स्वरमा पढ।" },
      ko: { heading: "안내 (한국어)", text: "각 단어를 천천히 듣거나 읽고, 각 소리를 쓰거나 표시한 뒤 단어를 소리 내어 읽어 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Pakinggan o basahin nang marahan ang bawat salita, isulat o markahan ang bawat tunog, at basahin nang malakas ang salita." }
    },
    vocab: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Usa el banco de palabras para relacionar cada palabra con su significado y completa cada oraci\u00f3n con las pistas del contexto.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Utilise la banque de mots pour associer chaque mot \u00e0 sa d\u00e9finition et compl\u00e8te chaque phrase \u00e0 l\u2019aide du contexte.' },
      zh: { heading: '\u8bcd\u6c47\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u4f7f\u7528\u8bcd\u5e93\u5c06\u6bcf\u4e2a\u8bcd\u8bed\u4e0e\u5176\u91ca\u4e49\u914d\u5bf9\uff0c\u5e76\u6839\u636e\u4e0a\u4e0b\u6587\u7ebf\u7d22\u5b8c\u6210\u53e5\u5b50\u586b\u7a7a\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0633\u062a\u062e\u062f\u0645 \u0628\u0646\u0643 \u0627\u0644\u0643\u0644\u0645\u0627\u062a \u0644\u0631\u0628\u0637 \u0643\u0644 \u0643\u0644\u0645\u0629 \u0628\u0645\u0639\u0646\u0627\u0647\u0627 \u0648\u0623\u0643\u0645\u0644 \u0643\u0644 \u062c\u0645\u0644\u0629 \u0628\u0627\u0633\u062a\u062e\u062f\u0627\u0645 \u062f\u0644\u0627\u0644\u0627\u062a \u0627\u0644\u0633\u064a\u0627\u0642.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'D\u00f9ng kho t\u1eeb \u0111\u1ec3 n\u1ed1i m\u1ed7i t\u1eeb v\u1edbi ngh\u0129a \u0111\u00fang v\u00e0 \u0111i\u1ec1n v\u00e0o ch\u1ed7 tr\u1ed1ng theo ng\u1eef c\u1ea3nh.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Use o banco de palavras para ligar cada palavra ao seu significado e complete cada frase usando o contexto.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Adeegso kaydka erayada si aad eray kasta ugu xirto macnihiisa, kaddibna dhammaystir weedh kasta adigoo eegaya macnaha guud.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'S\u00e8vi ak bank mo a pou mare chak mo ak sans li epi konplete chak fraz ak endis ki nan kont\u00e8ks la.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Tumia benki ya maneno kuoanisha kila neno na maana yake kisha kamilisha kila sentensi kwa kutumia muktadha.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0627\u0632 \u0628\u0627\u0646\u06a9 \u0648\u0627\u0698\u06af\u0627\u0646 \u0628\u0631\u0627\u06cc \u0648\u0635\u0644 \u06a9\u0631\u062f\u0646 \u0647\u0631 \u0648\u0627\u0698\u0647 \u0628\u0647 \u0645\u0639\u0646\u0627\u06cc \u0622\u0646 \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u06a9\u0646\u06cc\u062f \u0648 \u0647\u0631 \u062c\u0645\u0644\u0647 \u0631\u0627 \u0628\u0627 \u0633\u0631\u0646\u062e\u200c\u0647\u0627\u06cc \u0645\u062a\u0646 \u06a9\u0627\u0645\u0644 \u06a9\u0646\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Salel\u00e1 lisanga ya maloba mpo na kosangisa liloba mokomoko na ndimbola na yango, mpe silis\u00e1 fraze mokomoko na lisungi ya maloba oyo ezali pembeni.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Koresha ububiko bw\'amagambo uhuze buri jambo n\'igisobanuro cyaryo, kandi wuzuze buri nteruro wifashishije andi magambo ari muri iyo nteruro.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Koresha ububiko bw\'amajambo uhuze ijambo ryose n\'insobanuro yaryo, kandi wuzuze interuro yose wifashishije ayandi majambo ari muri iyo nteruro.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u062f \u06a9\u0644\u0645\u0648 \u0628\u0627\u0646\u06a9 \u0648\u06a9\u0627\u0631\u0648\u0626 \u0627\u0648 \u0647\u0631\u0647 \u06a9\u0644\u0645\u0647 \u062f \u0647\u063a\u06d0 \u0644\u0647 \u0645\u0639\u0646\u0627 \u0633\u0631\u0647 \u0648\u0646\u069a\u0644\u0648\u0626\u060c \u0627\u0648 \u0647\u0631\u0647 \u062c\u0645\u0644\u0647 \u062f \u0645\u062a\u0646 \u062f \u0627\u0634\u0627\u0631\u0648 \u067e\u0647 \u0645\u0631\u0633\u062a\u0647 \u0628\u0634\u067e\u0693\u0647 \u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Скористайся банком слів, щоб поєднати кожне слово з його значенням, і доповни кожне речення за контекстом." },
      ru: { heading: "Инструкции (Русский)", text: "Используй банк слов, чтобы соединить каждое слово с его значением, и дополни каждое предложение по контексту." },
      hi: { heading: "निर्देश (हिन्दी)", text: "शब्द बैंक की मदद से हर शब्द को उसके अर्थ से मिलाओ और संदर्भ के संकेत से हर वाक्य पूरा करो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "শব্দভাণ্ডার ব্যবহার করে প্রতিটি শব্দকে তার অর্থের সঙ্গে মেলাও এবং প্রসঙ্গের ইঙ্গিত দিয়ে প্রতিটি বাক্য সম্পূর্ণ করো।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "الفاظ کے بینک کی مدد سے ہر لفظ کو اس کے مطلب سے ملاؤ اور سیاق و سباق کے اشاروں سے ہر جملہ پورا کرو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "शब्दकोशको मद्दतले हरेक शब्दलाई त्यसको अर्थसँग मिलाऊ अनि सन्दर्भको संकेत प्रयोग गरी हरेक वाक्य पूरा गर।" },
      ko: { heading: "안내 (한국어)", text: "낱말 상자를 보고 각 낱말을 뜻과 연결한 뒤 문맥 단서를 활용해 각 문장을 완성해 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Gamitin ang bank ng mga salita upang itugma ang bawat salita sa kahulugan nito at kumpletuhin ang bawat pangungusap gamit ang konteksto." }
    },
    vocab_check: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Relaciona cada palabra con su significado y completa cada oraci\u00f3n por tu cuenta.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Associe chaque mot \u00e0 sa d\u00e9finition et compl\u00e8te chaque phrase en autonomie.' },
      zh: { heading: '\u8bcd\u6c47\u6d4b\u9a8c\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u72ec\u7acb\u5c06\u6bcf\u4e2a\u8bcd\u8bed\u4e0e\u5176\u91ca\u4e49\u914d\u5bf9\uff0c\u5e76\u5b8c\u6210\u6bcf\u9053\u53e5\u5b50\u586b\u7a7a\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0631\u0628\u0637 \u0643\u0644 \u0643\u0644\u0645\u0629 \u0628\u0645\u0639\u0646\u0627\u0647\u0627 \u0648\u0623\u0643\u0645\u0644 \u0643\u0644 \u062c\u0645\u0644\u0629 \u0628\u0645\u0641\u0631\u062f\u0643.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'T\u1ef1 n\u1ed1i m\u1ed7i t\u1eeb v\u1edbi ngh\u0129a \u0111\u00fang v\u00e0 \u0111i\u1ec1n v\u00e0o ch\u1ed7 tr\u1ed1ng trong m\u1ed7i c\u00e2u.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Ligue cada palavra ao seu significado e complete cada frase por conta pr\u00f3pria.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Si madax-bannaan eray kasta ugu xir macnihiisa oo dhammaystir weedh kasta.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Mare chak mo ak sans li epi konplete chak fraz pou kont ou.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Oanisha kila neno na maana yake kisha kamilisha kila sentensi kwa kujitegemea.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0647\u0631 \u0648\u0627\u0698\u0647 \u0631\u0627 \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u0645\u0633\u062a\u0642\u0644 \u0628\u0647 \u0645\u0639\u0646\u0627\u06cc \u0622\u0646 \u0648\u0635\u0644 \u06a9\u0646\u06cc\u062f \u0648 \u0647\u0631 \u062c\u0645\u0644\u0647 \u0631\u0627 \u06a9\u0627\u0645\u0644 \u06a9\u0646\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Sangis\u00e1 liloba mokomoko na ndimbola na yango mpe silis\u00e1 fraze mokomoko yo moko.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Huza buri jambo n\'igisobanuro cyaryo, kandi wuzuze buri nteruro wenyine.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Huza ijambo ryose n\'insobanuro yaryo, kandi wuzuze interuro yose wenyene.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0647\u0631\u0647 \u06a9\u0644\u0645\u0647 \u062f \u0647\u063a\u06d0 \u0644\u0647 \u0645\u0639\u0646\u0627 \u0633\u0631\u0647 \u0648\u0646\u069a\u0644\u0648\u0626 \u0627\u0648 \u0647\u0631\u0647 \u062c\u0645\u0644\u0647 \u067e\u062e\u067e\u0644\u0647 \u0628\u0634\u067e\u0693\u0647 \u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Самостійно поєднай кожне слово з його значенням і доповни кожне речення." },
      ru: { heading: "Инструкции (Русский)", text: "Самостоятельно соедини каждое слово с его значением и дополни каждое предложение." },
      hi: { heading: "निर्देश (हिन्दी)", text: "अपने आप हर शब्द को उसके अर्थ से मिलाओ और हर वाक्य पूरा करो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "নিজে নিজে প্রতিটি শব্দকে তার অর্থের সঙ্গে মেলাও এবং প্রতিটি বাক্য সম্পূর্ণ করো।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "خود ہر لفظ کو اس کے مطلب سے ملاؤ اور ہر جملہ پورا کرو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "आफैँ हरेक शब्दलाई त्यसको अर्थसँग मिलाऊ अनि हरेक वाक्य पूरा गर।" },
      ko: { heading: "안내 (한국어)", text: "스스로 각 낱말을 뜻과 연결하고 각 문장을 완성해 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Itugma nang mag-isa ang bawat salita sa kahulugan nito at kumpletuhin ang bawat pangungusap." }
    },
    math: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Resuelve cada problema de matem\u00e1ticas en orden con claridad. Si es una comprobaci\u00f3n con tiempo, trabaja a paso constante hasta que termine el tiempo.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'R\u00e9sous chaque calcul dans l\u2019ordre et \u00e9cris ta r\u00e9ponse clairement. Si l\u2019exercice est chronom\u00e9tr\u00e9, travaille r\u00e9guli\u00e8rement jusqu\u2019\u00e0 la fin du temps.' },
      zh: { heading: '\u6570\u5b66\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6309\u987a\u5e8f\u6e05\u6670\u5730\u5b8c\u6210\u6bcf\u9053\u6570\u5b66\u9898\u3002\u5982\u679c\u662f\u8ba1\u65f6\u6d4b\u9a8c\uff0c\u8bf7\u4fdd\u6301\u7a33\u5b9a\u8282\u594f\u76f4\u5230\u65f6\u95f4\u7ed3\u675f\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u062d\u0644\u0651 \u0643\u0644 \u0645\u0633\u0623\u0644\u0629 \u062d\u0633\u0627\u0628\u064a\u0629 \u0628\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0648\u0627\u0643\u062a\u0628 \u0625\u062c\u0627\u0628\u062a\u0643 \u0628\u0648\u0636\u0648\u062d. \u0625\u0630\u0627 \u0643\u0627\u0646 \u0627\u0644\u0641\u062d\u0635 \u0645\u0648\u0642\u0648\u062a\u064b\u0627\u060c \u0641\u0627\u0639\u0645\u0644 \u0628\u062b\u0628\u0627\u062a \u062d\u062a\u0649 \u064a\u0646\u062a\u0647\u064a \u0627\u0644\u0648\u0642\u062a.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'Gi\u1ea3i t\u1eebng b\u00e0i to\u00e1n theo th\u1ee9 t\u1ef1 v\u00e0 vi\u1ebft r\u00f5 \u0111\u00e1p \u00e1n. N\u1ebfu l\u00e0 b\u00e0i ki\u1ec3m tra t\u00ednh gi\u1edd, l\u00e0m \u0111\u1ec1u tay \u0111\u1ebfn khi h\u1ebft gi\u1edd.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Resolva cada problema de matem\u00e1tica em ordem com clareza. Se for cronometrado, trabalhe em ritmo constante at\u00e9 o tempo acabar.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Si nadiif ah u xalli xisaab kasta siday u kala horreeyaan. Haddii wakhti xaddidan jiro, si deggan oo joogto ah u shaqee ilaa wakhtigu dhammaado.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Rezoud chak pwobl\u00e8m matematik nan l\u00f2d epi ekri repons ou kl\u00e8. Si li gen tan limite, travay ak yon ritm regilye jiskaske tan an fini.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Kokotoa kila swali la hesabu kwa mpangilio na uandike jibu kwa uwazi. Kama kuna muda maalum, fanya kwa utulivu hadi muda uishe.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0647\u0631 \u0645\u0633\u0626\u0644\u0647 \u0631\u06cc\u0627\u0636\u06cc \u0631\u0627 \u0628\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0648 \u0628\u0627 \u062e\u0637 \u062e\u0648\u0627\u0646\u0627 \u062d\u0644 \u06a9\u0646\u06cc\u062f. \u0627\u06af\u0631 \u0632\u0645\u0627\u0646\u200c\u062f\u0627\u0631 \u0627\u0633\u062a\u060c \u0628\u0627 \u0631\u0648\u0646\u062f \u067e\u06cc\u0648\u0633\u062a\u0647 \u062a\u0627 \u067e\u0627\u06cc\u0627\u0646 \u0632\u0645\u0627\u0646 \u0627\u062f\u0627\u0645\u0647 \u062f\u0647\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Sal\u00e1 motuna mokomoko ya matematiki na mol\u0254ng\u0254 mpe kom\u00e1 eyano na yo polele. Soki nt\u00e1ngo ezali na ndelo, sal\u00e1 na mbangu moko kino nt\u00e1ngo esila.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Kemura buri kibazo cy\'imibare ukurikije uko bikurikirana, kandi wandike igisubizo cyawe neza. Niba ari igenzura rifite igihe, kora ku muvuduko udahinduka kugeza igihe kirangiye.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Torera umuti ikibazo c\'imibare cose ukurikije urutonde, kandi wandike inyishu yawe neza. Nimba ari isuzuma rifise umwanya ntarengwa, kora ku muvuduko udahinduka gushika umwanya uheze.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u062f \u0631\u06cc\u0627\u0636\u064a \u0647\u0631\u0647 \u0645\u0633\u0626\u0644\u0647 \u067e\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0633\u0631\u0647 \u0627\u0648 \u067e\u0647 \u0631\u0648\u069a\u0627\u0646\u0647 \u0689\u0648\u0644 \u062d\u0644 \u06a9\u0693\u0626. \u06a9\u0647 \u0648\u062e\u062a \u0648\u0631\u062a\u0647 \u067c\u0627\u06a9\u0644 \u0634\u0648\u06cc \u0648\u064a\u060c \u067e\u0647 \u06cc\u0648 \u0634\u0627\u0646 \u0631\u0641\u062a\u0627\u0631 \u06a9\u0627\u0631 \u062a\u0647 \u062f\u0648\u0627\u0645 \u0648\u0631\u06a9\u0693\u0626 \u062a\u0631 \u0647\u063a\u0647 \u0686\u06d0 \u0648\u062e\u062a \u067e\u0627\u06cc \u062a\u0647 \u0648\u0631\u0633\u06d0\u0696\u064a.' },
      uk: { heading: "Вказівки (Українська)", text: "Розв’язуй кожну математичну задачу по порядку й записуй відповідь чітко. Якщо є обмеження часу, працюй у спокійному ритмі до завершення часу." },
      ru: { heading: "Инструкции (Русский)", text: "Решай каждую математическую задачу по порядку и записывай ответ чётко. Если время ограничено, работай в ровном темпе до конца времени." },
      hi: { heading: "निर्देश (हिन्दी)", text: "हर गणित का सवाल क्रम से और साफ़-साफ़ हल करो। अगर समय तय है, तो समय पूरा होने तक समान गति से काम करते रहो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "প্রতিটি গণিতের সমস্যা ক্রম অনুযায়ী পরিষ্কার করে সমাধান করো। সময় নির্দিষ্ট থাকলে সময় শেষ না হওয়া পর্যন্ত স্থির গতিতে কাজ করো।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "ریاضی کا ہر سوال ترتیب اور صفائی سے حل کرو۔ اگر وقت مقرر ہے تو وقت ختم ہونے تک یکساں رفتار سے کام جاری رکھو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "हरेक गणितको प्रश्न क्रमशः र सफासँग हल गर। समय तोकिएको भए समय सकिँदासम्म एउटै गतिमा काम गर्दै जाऊ।" },
      ko: { heading: "안내 (한국어)", text: "각 수학 문제를 순서대로 또렷하게 풀어 보세요. 제한 시간이 있다면 시간이 끝날 때까지 일정한 속도로 풀어 주세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Sagutin nang sunod-sunod at malinaw ang bawat tanong sa matematika. Kung may takdang oras, magtuloy-tuloy sa maayos na bilis hanggang matapos ang oras." }
    },
    maze: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Lee el texto en silencio. En cada grupo entre par\u00e9ntesis, encierra en un c\u00edrculo la palabra que tiene m\u00e1s sentido en la oraci\u00f3n.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Lis le passage en silence. Pour chaque groupe entre parenth\u00e8ses, entoure le mot qui a le plus de sens dans la phrase.' },
      zh: { heading: '\u9605\u8bfb\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u9ed8\u8bfb\u77ed\u6587\uff0c\u5728\u6bcf\u7ec4\u62ec\u53f7\u4e2d\u5708\u51fa\u6700\u7b26\u5408\u53e5\u610f\u7684\u4e00\u4e2a\u8bcd\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0642\u0631\u0623 \u0627\u0644\u0646\u0635 \u0628\u0647\u062f\u0648\u0621. \u0641\u064a \u0643\u0644 \u0645\u062c\u0645\u0648\u0639\u0629 \u0628\u064a\u0646 \u0642\u0648\u0633\u064a\u0646\u060c \u0636\u0639 \u062f\u0627\u0626\u0631\u0629 \u062d\u0648\u0644 \u0627\u0644\u0643\u0644\u0645\u0629 \u0627\u0644\u0623\u0646\u0633\u0628 \u0644\u0645\u0639\u0646\u0649 \u0627\u0644\u062c\u0645\u0644\u0629.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: '\u0110\u1ecdc th\u1ea7m \u0111o\u1ea1n v\u0103n. \u1ede m\u1ed7i nh\u00f3m trong ngo\u1eb7c, khoanh tr\u00f2n m\u1ed9t t\u1eeb ph\u00f9 h\u1ee3p nh\u1ea5t v\u1edbi ngh\u0129a c\u1ee7a c\u00e2u.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Leia o texto em sil\u00eancio. Em cada grupo entre par\u00eanteses, circule a palavra que faz mais sentido na frase.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Si aamusan u akhri qoraalka. Koox kasta oo qaansooyinka ku jirta, goobo geli erayga ugu macnaha fiican weedha.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Li t\u00e8ks la an silans. Nan chak gwoup ki nan parant\u00e8z, f\u00e8 yon s\u00e8k alantou mo ki gen plis sans nan fraz la.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Soma kifungu kimya kimya. Katika kila kundi kwenye mabano, zungushia neno moja linaloleta maana bora zaidi kwenye sentensi.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0645\u062a\u0646 \u0631\u0627 \u062f\u0631 \u0633\u06a9\u0648\u062a \u0628\u062e\u0648\u0627\u0646\u06cc\u062f. \u062f\u0631 \u0647\u0631 \u06af\u0631\u0648\u0647 \u062f\u0627\u062e\u0644 \u067e\u0631\u0627\u0646\u062a\u0632\u060c \u062f\u0648\u0631 \u0648\u0627\u0698\u0647\u200c\u0627\u06cc \u06a9\u0647 \u0628\u0647\u062a\u0631\u06cc\u0646 \u0645\u0639\u0646\u0627 \u0631\u0627 \u062f\u0631 \u062c\u0645\u0644\u0647 \u062f\u0627\u0631\u062f \u062e\u0637 \u0628\u06a9\u0634\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'T\u00e1ng\u00e1 lisolo na motema. Na lisanga mokomoko ya maloba oyo ezali na kati ya ( ), sal\u00e1 mol\u0254ng\u0254 zingazinga ya liloba oyo ebongi mal\u00e1mu koleka na fraze.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Soma umwandiko bucece. Muri buri tsinda ry\'amagambo riri hagati ya ( ), zengurutsa ijambo rijyanye neza n\'interuro kurusha ayandi.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Soma igisomwa ucecetse. Mu mugwi w\'amajambo wose uri hagati ya ( ), shira uruziga ku jambo rihuye neza n\'interuro kuruta ayandi.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0645\u062a\u0646 \u067e\u0647 \u0686\u0648\u067e\u062a\u06cc\u0627 \u0633\u0631\u0647 \u0648\u0644\u0648\u0644\u0626. \u062f \u0642\u0648\u0633\u0648\u0646\u0648 \u067e\u0647 \u0647\u0631\u0647 \u0689\u0644\u0647 \u06a9\u06d0\u060c \u062f \u0647\u063a\u06d0 \u06a9\u0644\u0645\u06d0 \u0634\u0627\u0648\u062e\u0648\u0627 \u06a9\u0693\u06cd \u0648\u06a9\u0627\u0696\u0626 \u0686\u06d0 \u067e\u0647 \u062c\u0645\u0644\u0647 \u06a9\u06d0 \u062a\u0631 \u067c\u0648\u0644\u0648 \u069a\u0647 \u0645\u0639\u0646\u0627 \u0648\u0631\u06a9\u0648\u064a.' },
      uk: { heading: "Вказівки (Українська)", text: "Прочитай уривок про себе. У кожній групі в дужках обведи слово, яке найкраще підходить за змістом речення." },
      ru: { heading: "Инструкции (Русский)", text: "Прочитай отрывок про себя. В каждой группе в скобках обведи слово, которое лучше всего подходит по смыслу предложения." },
      hi: { heading: "निर्देश (हिन्दी)", text: "अनुच्छेद को मन में पढ़ो। कोष्ठक के हर समूह में उस शब्द पर गोला लगाओ जो वाक्य में सबसे सही बैठता है।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "অনুচ্ছেদটি মনে মনে পড়ো। বন্ধনীর প্রতিটি দলের মধ্যে বাক্যের অর্থের সঙ্গে সবচেয়ে ভালো মেলে এমন শব্দটিতে গোল দাগ দাও।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "عبارت کو دل میں پڑھو۔ قوسین کے ہر گروپ میں اس لفظ پر دائرہ لگاؤ جو جملے کے مفہوم کے مطابق سب سے بہتر ہو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "अनुच्छेद मनमनै पढ। कोष्ठकभित्रको हरेक समूहमा वाक्यको अर्थसँग सबैभन्दा मिल्ने शब्दमा गोलो लगाऊ।" },
      ko: { heading: "안내 (한국어)", text: "글을 눈으로 읽으세요. 괄호 안의 각 묶음에서 문장의 뜻에 가장 잘 맞는 낱말에 동그라미를 치세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Basahin nang tahimik ang talata. Sa bawat pangkat sa loob ng panaklong, bilugan ang salitang pinakaangkop sa diwa ng pangungusap." }
    },
    read_along: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Lee el texto en voz alta o en silencio, usa las notas de lectura cuando las necesites y responde cada pregunta con oraciones completas.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Lis le texte \u00e0 voix haute ou en silence, utilise les notes de lecture au besoin et r\u00e9ponds aux questions par des phrases compl\u00e8tes.' },
      zh: { heading: '\u9605\u8bfb\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6717\u8bfb\u6216\u9ed8\u8bfb\u77ed\u6587\uff0c\u6309\u9700\u4f7f\u7528\u9605\u8bfb\u63d0\u793a\uff0c\u5e76\u7528\u5b8c\u6574\u7684\u53e5\u5b50\u56de\u7b54\u95ee\u9898\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0642\u0631\u0623 \u0627\u0644\u0646\u0635 \u0628\u0635\u0648\u062a \u0645\u0633\u0645\u0648\u0639 \u0623\u0648 \u0628\u0647\u062f\u0648\u0621\u060c \u0648\u0627\u0633\u062a\u0639\u0646 \u0628\u0645\u0644\u0627\u062d\u0638\u0627\u062a \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0639\u0646\u062f \u0627\u0644\u062d\u0627\u062c\u0629\u060c \u062b\u0645 \u0623\u062c\u0628 \u0639\u0646 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u0628\u062c\u0645\u0644 \u0643\u0627\u0645\u0644\u0629.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: '\u0110\u1ecdc to ho\u1eb7c \u0111\u1ecdc th\u1ea7m \u0111o\u1ea1n v\u0103n, s\u1eed d\u1ee5ng ghi ch\u00fa \u0111\u1ecdc khi c\u1ea7n v\u00e0 tr\u1ea3 l\u1eddi c\u00e1c c\u00e2u h\u1ecfi b\u1eb1ng c\u00e2u ho\u00e0n ch\u1ec9nh.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Leia o texto em voz alta ou em sil\u00eancio, use as notas de leitura quando precisar e responda \u00e0s perguntas com frases completas.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Qoraalka kor u akhri ama si aamusan u akhri, adeegso qoraallada caawinta haddii loo baahdo, kaddibna ku jawaab weero dhammaystiran.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Li t\u00e8ks la awotvwa oswa an silans, s\u00e8vi ak n\u00f2t lekti yo l\u00e8 ou bezwen, epi reponn kesyon yo ak fraz konpl\u00e8.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Soma kifungu kwa sauti au kimya kimya, tumia maelezo ya usomaji inapohitajika, kisha jibu maswali kwa sentensi kamili.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0645\u062a\u0646 \u0631\u0627 \u0628\u0627 \u0635\u062f\u0627\u06cc \u0628\u0644\u0646\u062f \u06cc\u0627 \u062f\u0631 \u0633\u06a9\u0648\u062a \u0628\u062e\u0648\u0627\u0646\u06cc\u062f\u060c \u062f\u0631 \u0635\u0648\u0631\u062a \u0646\u06cc\u0627\u0632 \u0627\u0632 \u06cc\u0627\u062f\u062f\u0627\u0634\u062a\u200c\u0647\u0627\u06cc \u062e\u0648\u0627\u0646\u062f\u0646 \u06a9\u0645\u06a9 \u0628\u06af\u06cc\u0631\u06cc\u062f \u0648 \u0628\u0647 \u067e\u0631\u0633\u0634\u200c\u0647\u0627 \u0628\u0627 \u062c\u0645\u0644\u0647\u200c\u0647\u0627\u06cc \u06a9\u0627\u0645\u0644 \u067e\u0627\u0633\u062e \u062f\u0647\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'T\u00e1ng\u00e1 lisolo na mongongo makasi to na motema, salel\u00e1 makomi ya lisungi ya bot\u00e1ngi soki osengeli, mpe yanol\u00e1 motuna mokomoko na bafraze mobimba.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Soma umwandiko mu ijwi riranguruye cyangwa bucece, ukoreshe inyandiko zifasha gusoma igihe uzikeneye, kandi usubize buri kibazo mu nteruro zuzuye.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Soma igisomwa n\'ijwi rirenga canke ucecetse, ukoreshe inyandiko zifasha gusoma igihe uzikeneye, kandi wishure ikibazo cose mu nteruro zuzuye.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0645\u062a\u0646 \u067e\u0647 \u0644\u0648\u0693 \u063a\u0696 \u06cc\u0627 \u067e\u0647 \u0686\u0648\u067e\u062a\u06cc\u0627 \u0633\u0631\u0647 \u0648\u0644\u0648\u0644\u0626\u060c \u06a9\u0644\u0647 \u0686\u06d0 \u0627\u0693\u062a\u06cc\u0627 \u0648\u064a \u062f \u0644\u0648\u0633\u062a\u0644\u0648 \u06cc\u0627\u062f\u069a\u062a\u0648\u0646\u0647 \u0648\u06a9\u0627\u0631\u0648\u0626\u060c \u0627\u0648 \u0647\u0631\u06d0 \u067e\u0648\u069a\u062a\u0646\u06d0 \u062a\u0647 \u067e\u0647 \u0628\u0634\u067e\u0693\u0648 \u062c\u0645\u0644\u0648 \u0681\u0648\u0627\u0628 \u0648\u0631\u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Прочитай текст уголос або про себе, за потреби скористайся нотатками для читання та дай відповіді повними реченнями." },
      ru: { heading: "Инструкции (Русский)", text: "Прочитай текст вслух или про себя, при необходимости используй заметки для чтения и ответь на вопросы полными предложениями." },
      hi: { heading: "निर्देश (हिन्दी)", text: "पाठ को ज़ोर से या मन में पढ़ो, ज़रूरत पड़ने पर पढ़ने के नोट्स का उपयोग करो और हर सवाल का जवाब पूरे वाक्य में दो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "লেখাটি জোরে বা মনে মনে পড়ো, প্রয়োজনে পড়ার নোট ব্যবহার করো এবং প্রতিটি প্রশ্নের উত্তর পূর্ণ বাক্যে লেখো।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "متن کو بلند آواز میں یا دل میں پڑھو، ضرورت پڑنے پر پڑھنے کے نوٹس استعمال کرو اور ہر سوال کا جواب مکمل جملوں میں دو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "पाठलाई ठूलो स्वरमा वा मनमनै पढ, आवश्यक परे पढाइका टिपोट प्रयोग गर अनि हरेक प्रश्नको उत्तर पूरा वाक्यमा लेख।" },
      ko: { heading: "안내 (한국어)", text: "글을 소리 내어 읽거나 눈으로 읽고, 필요할 때 읽기 메모를 참고하여 각 질문에 완전한 문장으로 답해 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Basahin ang teksto nang malakas o nang tahimik, gamitin ang mga tala sa pagbasa kung kailangan, at sagutin ang bawat tanong nang buong pangungusap." }
    },
    read_along_check: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Lee el texto con atenci\u00f3n y responde cada pregunta por tu cuenta con oraciones completas.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Lis le texte attentivement et r\u00e9ponds \u00e0 chaque question en autonomie par des phrases compl\u00e8tes.' },
      zh: { heading: '\u9605\u8bfb\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u4ed4\u7ec6\u9605\u8bfb\u77ed\u6587\uff0c\u72ec\u7acb\u7528\u5b8c\u6574\u7684\u53e5\u5b50\u56de\u7b54\u6bcf\u9053\u95ee\u9898\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u0642\u0631\u0623 \u0627\u0644\u0646\u0635 \u0628\u0639\u0646\u0627\u064a\u0629 \u0648\u0623\u062c\u0628 \u0639\u0646 \u0643\u0644 \u0633\u0624\u0627\u0644 \u0628\u0645\u0641\u0631\u062f\u0643 \u0648\u0628\u062c\u0645\u0644 \u0643\u0627\u0645\u0644\u0629.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: '\u0110\u1ecdc k\u1ef9 \u0111o\u1ea1n v\u0103n v\u00e0 t\u1ef1 tr\u1ea3 l\u1eddi t\u1eebng c\u00e2u h\u1ecfi b\u1eb1ng c\u00e2u ho\u00e0n ch\u1ec9nh.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Leia o texto com aten\u00e7\u00e3o e responda a cada pergunta por conta pr\u00f3pria com frases completas.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Si taxaddar leh u akhri qoraalka oo si madax-bannaan su\u2019aal kasta ugu jawaab weero dhammaystiran.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Li t\u00e8ks la av\u00e8k atansyon epi reponn chak kesyon pou kont ou ak fraz konpl\u00e8.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Soma kifungu kwa makini kisha jibu kila swali kwa kujitegemea kwa sentensi kamili.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0645\u062a\u0646 \u0631\u0627 \u0628\u0627 \u062f\u0642\u062a \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u0648 \u0628\u0647\u200c\u0635\u0648\u0631\u062a \u0645\u0633\u062a\u0642\u0644 \u0628\u0647 \u0647\u0631 \u067e\u0631\u0633\u0634 \u0628\u0627 \u062c\u0645\u0644\u0647\u200c\u0647\u0627\u06cc \u06a9\u0627\u0645\u0644 \u067e\u0627\u0633\u062e \u062f\u0647\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'T\u00e1ng\u00e1 lisolo mal\u00e1mu mpe yanol\u00e1 motuna mokomoko yo moko na bafraze mobimba.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Soma umwandiko witonze, maze usubize buri kibazo wenyine mu nteruro zuzuye.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Soma igisomwa witonze, maze wishure ikibazo cose wenyene mu nteruro zuzuye.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0645\u062a\u0646 \u067e\u0647 \u067e\u0627\u0645 \u0633\u0631\u0647 \u0648\u0644\u0648\u0644\u0626 \u0627\u0648 \u0647\u0631\u06d0 \u067e\u0648\u069a\u062a\u0646\u06d0 \u062a\u0647 \u067e\u062e\u067e\u0644\u0647 \u067e\u0647 \u0628\u0634\u067e\u0693\u0648 \u062c\u0645\u0644\u0648 \u0681\u0648\u0627\u0628 \u0648\u0631\u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Уважно прочитай текст і самостійно дай відповідь на кожне запитання повними реченнями." },
      ru: { heading: "Инструкции (Русский)", text: "Внимательно прочитай текст и самостоятельно ответь на каждый вопрос полными предложениями." },
      hi: { heading: "निर्देश (हिन्दी)", text: "पाठ को ध्यान से पढ़ो और अपने आप हर सवाल का जवाब पूरे वाक्य में दो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "লেখাটি মন দিয়ে পড়ো এবং নিজে নিজে প্রতিটি প্রশ্নের উত্তর পূর্ণ বাক্যে লেখো।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "متن کو غور سے پڑھو اور خود ہر سوال کا جواب مکمل جملوں میں دو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "पाठलाई ध्यान दिएर पढ अनि आफैँ हरेक प्रश्नको उत्तर पूरा वाक्यमा लेख।" },
      ko: { heading: "안내 (한국어)", text: "글을 주의 깊게 읽고 스스로 각 질문에 완전한 문장으로 답해 보세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Basahin nang mabuti ang teksto at sagutin nang mag-isa ang bawat tanong nang buong pangungusap." }
    },
    choice: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Sigue las instrucciones de la actividad de abajo, muestra tu razonamiento con claridad y marca cada casilla al terminar.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Suis les consignes de l\u2019activit\u00e9 ci-dessous, montre ton raisonnement clairement et coche chaque case termin\u00e9e.' },
      zh: { heading: '\u6d3b\u52a8\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6309\u4e0b\u65b9\u6d3b\u52a8\u8bf4\u660e\u5b8c\u6210\u4efb\u52a1\uff0c\u6e05\u6670\u5199\u51fa\u601d\u8def\uff0c\u5b8c\u6210\u4e00\u9879\u52fe\u9009\u4e00\u9879\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u062a\u0651\u0628\u0639 \u062a\u0639\u0644\u064a\u0645\u0627\u062a \u0627\u0644\u0646\u0634\u0627\u0637 \u0623\u062f\u0646\u0627\u0647\u060c \u0648\u0648\u0636\u0651\u062d \u062a\u0641\u0643\u064a\u0631\u0643 \u0628\u062e\u0637 \u0645\u0631\u062a\u0628\u060c \u0648\u0636\u0639 \u0639\u0644\u0627\u0645\u0629 \u0639\u0646\u062f \u0625\u0646\u0647\u0627\u0621 \u0643\u0644 \u0645\u0631\u0628\u0639.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'L\u00e0m theo h\u01b0\u1edbng d\u1eabn ho\u1ea1t \u0111\u1ed9ng b\u00ean d\u01b0\u1edbi, tr\u00ecnh b\u00e0y suy ngh\u0129 r\u00f5 r\u00e0ng v\u00e0 \u0111\u00e1nh d\u1ea5u m\u1ed7i \u00f4 \u0111\u00e3 xong.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Siga as instru\u00e7\u00f5es da atividade abaixo, mostre seu racioc\u00ednio com clareza e marque cada quadro ao concluir.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Raac tilmaamaha hawsha hoose, si nadiif ah u muuji fikirkaaga, oo sax sanduuq kasta marka aad dhammayso.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Swiv enstriksyon aktivite ki anba a, montre jan ou reflechi ak pw\u00f2pte, epi tcheke chak kare l\u00e8 ou fini.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Fuata maelekezo ya shughuli hapa chini, onesha mawazo yako kwa unadhifu, na weka alama kwenye kila kisanduku ukimaliza.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u062f\u0633\u062a\u0648\u0631\u0627\u0644\u0639\u0645\u0644 \u0641\u0639\u0627\u0644\u06cc\u062a \u0632\u06cc\u0631 \u0631\u0627 \u062f\u0646\u0628\u0627\u0644 \u06a9\u0646\u06cc\u062f\u060c \u0637\u0631\u0632 \u0641\u06a9\u0631 \u062e\u0648\u062f \u0631\u0627 \u0645\u0631\u062a\u0628 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f \u0648 \u067e\u0633 \u0627\u0632 \u0627\u0646\u062c\u0627\u0645 \u0647\u0631 \u0628\u062e\u0634 \u0622\u0646 \u0631\u0627 \u062a\u06cc\u06a9 \u0628\u0632\u0646\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Land\u00e1 malako ya mosala oyo ezali na nse, lakis\u00e1 polele ndenge okanisi, mpe ty\u00e1 elembo na kare mokomoko soki osilisi yango.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Kurikiza amabwiriza y\'igikorwa kiri hepfo, werekane neza uko watekereje, kandi ushyire akamenyetso muri buri gasanduku urangije.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Kurikiza amabwirizwa y\'igikorwa kiri munsi, werekane neza ingene wiyumviriye, kandi ushire akamenyetso mu gasandugu kose uhejeje.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u062f \u0644\u0627\u0646\u062f\u06d0 \u0641\u0639\u0627\u0644\u06cc\u062a \u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 \u062a\u0639\u0642\u06cc\u0628 \u06a9\u0693\u0626\u060c \u062e\u067e\u0644 \u0641\u06a9\u0631 \u067e\u0647 \u0631\u0648\u069a\u0627\u0646\u0647 \u0689\u0648\u0644 \u0648\u069a\u0627\u06cc\u0627\u0633\u062a\u060c \u0627\u0648 \u06a9\u0644\u0647 \u0686\u06d0 \u0647\u0631\u0647 \u0628\u0631\u062e\u0647 \u0628\u0634\u067e\u0693\u0647 \u06a9\u0693\u0626\u060c \u062e\u0627\u0646\u0647 \u06cc\u06d0 \u0646\u069a\u0647 \u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Дотримуйся вказівок до завдання нижче, чітко показуй своє міркування та позначай кожну клітинку після завершення." },
      ru: { heading: "Инструкции (Русский)", text: "Следуй инструкциям к заданию ниже, чётко показывай свои рассуждения и отмечай каждый выполненный пункт." },
      hi: { heading: "निर्देश (हिन्दी)", text: "नीचे दी गई गतिविधि के निर्देशों का पालन करो, अपना विचार साफ़-साफ़ दिखाओ और पूरा होने पर हर बॉक्स पर निशान लगाओ।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "নিচের কাজের নির্দেশনা অনুসরণ করো, তোমার চিন্তা পরিষ্কারভাবে দেখাও এবং শেষ হলে প্রতিটি ঘরে চিহ্ন দাও।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "نیچے دی گئی سرگرمی کی ہدایات پر عمل کرو، اپنی سوچ واضح طور پر دکھاؤ اور مکمل ہونے پر ہر خانے پر نشان لگاؤ۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "तलको क्रियाकलापका निर्देशनहरू पालना गर, आफ्नो सोचाइ स्पष्ट देखाऊ र सकिएपछि हरेक कोठामा चिन्ह लगाऊ।" },
      ko: { heading: "안내 (한국어)", text: "아래 활동 안내를 따르고 생각을 또렷하게 적은 뒤 마칠 때마다 확인란에 표시하세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Sundan ang mga tagubilin ng gawain sa ibaba, ipakita nang malinaw ang iyong paliwanag, at lagyan ng tsek ang bawat kahon pagkatapos." }
    },
    symbol_runner: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Avanza fila por fila de izquierda a derecha y nombra o escribe cada s\u00edmbolo con claridad a un ritmo constante.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Avance ligne par ligne de gauche \u00e0 droite et nomme ou \u00e9cris chaque symbole clairement \u00e0 un rythme r\u00e9gulier.' },
      zh: { heading: '\u7b26\u53f7\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u4ece\u5de6\u5230\u53f3\u9010\u884c\u8fdb\u884c\uff0c\u4ee5\u7a33\u5b9a\u8282\u594f\u6e05\u6670\u5730\u8bfb\u51fa\u6216\u5199\u51fa\u6bcf\u4e2a\u7b26\u53f7\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u062a\u062d\u0631\u0651\u0643 \u0639\u0628\u0631 \u0643\u0644 \u0635\u0641 \u0645\u0646 \u0627\u0644\u064a\u0633\u0627\u0631 \u0625\u0644\u0649 \u0627\u0644\u064a\u0645\u064a\u0646 \u0648\u0627\u0646\u0637\u0642 \u0623\u0648 \u0627\u0643\u062a\u0628 \u0643\u0644 \u0631\u0645\u0632 \u0628\u0648\u0636\u0648\u062d \u0648\u0628\u0648\u062a\u064a\u0631\u0629 \u062b\u0627\u0628\u062a\u0629.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: '\u0110i theo t\u1eebng h\u00e0ng t\u1eeb tr\u00e1i sang ph\u1ea3i v\u00e0 \u0111\u1ecdc ho\u1eb7c vi\u1ebft r\u00f5 t\u1eebng k\u00fd hi\u1ec7u v\u1edbi nh\u1ecbp \u0111\u1ed9 \u1ed5n \u0111\u1ecbnh.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Siga cada linha da esquerda para a direita e diga ou escreva cada s\u00edmbolo com clareza em ritmo constante.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Safka kasta bidix ilaa midig u raac oo si cad oo joogto ah u sheeg ama u qor calaamad kasta.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Swiv chak liy soti ag\u00f2ch ale adwat epi nonmen oswa ekri chak senb\u00f2l kl\u00e8 ak yon ritm regilye.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Fuata kila mstari kutoka kushoto kwenda kulia na taja au andika kila alama kwa uwazi na kwa kasi ya kawaida.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u062f\u0631 \u0647\u0631 \u0631\u062f\u06cc\u0641 \u0627\u0632 \u0686\u067e \u0628\u0647 \u0631\u0627\u0633\u062a \u062d\u0631\u06a9\u062a \u06a9\u0646\u06cc\u062f \u0648 \u0647\u0631 \u0646\u0645\u0627\u062f \u0631\u0627 \u0628\u0627 \u0631\u0648\u0646\u062f \u062b\u0627\u0628\u062a \u0648 \u0648\u0627\u0636\u062d \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u06cc\u0627 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Kend\u00e1 mol\u0254ng\u0254 na mol\u0254ng\u0254 longwa na lob\u0254k\u0254 ya mwasi kino na lob\u0254k\u0254 ya mobali, mpe beng\u00e1 nkombo ya elembo mokomoko to kom\u00e1 yango polele na mbangu moko.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Genda umurongo ku murongo, uva ibumoso ujya iburyo, maze uvuge cyangwa wandike buri kimenyetso neza, ku muvuduko udahinduka.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Genda umurongo ku murongo, uva i bubamfu uja i buryo, maze uvuge canke wandike ikimenyetso cose neza, ku muvuduko udahinduka.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0642\u0637\u0627\u0631 \u067e\u0647 \u0642\u0637\u0627\u0631 \u0644\u0647 \u06a9\u06cc\u06bc \u0644\u0648\u0631\u064a \u0685\u062e\u0647 \u069a\u064a \u0644\u0648\u0631\u064a \u062a\u0647 \u0644\u0627\u0693 \u0634\u0626\u060c \u0627\u0648 \u062f \u0647\u0631 \u0633\u0645\u0628\u0648\u0644 \u0646\u0648\u0645 \u067e\u0647 \u0631\u0648\u069a\u0627\u0646\u0647 \u0689\u0648\u0644 \u0627\u0648 \u067e\u0647 \u06cc\u0648 \u0634\u0627\u0646 \u0631\u0641\u062a\u0627\u0631 \u0648\u0627\u062e\u0644\u0626 \u06cc\u0627 \u06cc\u06d0 \u0648\u0644\u06cc\u06a9\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Переходь рядок за рядком зліва направо й чітко називай або записуй кожен символ у рівному темпі." },
      ru: { heading: "Инструкции (Русский)", text: "Двигайся строка за строкой слева направо и чётко называй или записывай каждый символ в ровном темпе." },
      hi: { heading: "निर्देश (हिन्दी)", text: "बाएँ से दाएँ हर पंक्ति में आगे बढ़ो और समान गति से हर प्रतीक का नाम बोलो या लिखो।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "বাম থেকে ডানে প্রতিটি সারি ধরে এগিয়ে যাও এবং স্থির গতিতে প্রতিটি চিহ্নের নাম বলো বা লেখো।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "بائیں سے دائیں ہر قطار میں آگے بڑھو اور یکساں رفتار سے ہر علامت کا نام واضح طور پر بولو یا لکھو۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "बायाँबाट दायाँ हरेक पंक्तिमा अघि बढ अनि एउटै गतिमा हरेक चिन्ह स्पष्ट भन वा लेख।" },
      ko: { heading: "안내 (한국어)", text: "왼쪽에서 오른쪽으로 한 줄씩 이동하며 일정한 속도로 각 기호를 또렷하게 말하거나 쓰세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Sundan ang bawat linya mula kaliwa pakanan at bigkasin o isulat nang malinaw ang bawat simbolo sa maayos na bilis." }
    },
    general: {
      es: { heading: 'Instrucciones (Espa\u00f1ol)', text: 'Sigue cada secci\u00f3n en orden, escribe tus respuestas con claridad y marca cada casilla a medida que termines.' },
      fr: { heading: 'Consignes (Fran\u00e7ais)', text: 'Suis chaque section dans l\u2019ordre, \u00e9cris tes r\u00e9ponses proprement et coche chaque case au fur et \u00e0 mesure.' },
      zh: { heading: '\u7ec3\u4e60\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u8bf7\u6309\u987a\u5e8f\u5b8c\u6210\u6bcf\u4e2a\u90e8\u5206\uff0c\u5de5\u6574\u5199\u51fa\u7b54\u6848\uff0c\u5e76\u5728\u5b8c\u6210\u540e\u52fe\u9009\u5bf9\u5e94\u65b9\u6846\u3002' },
      ar: { headingEn: 'Directions (Arabic)', heading: '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0627\u062a\u0651\u0628\u0639 \u0643\u0644 \u0642\u0633\u0645 \u0628\u0627\u0644\u062a\u0631\u062a\u064a\u0628\u060c \u0648\u0627\u0643\u062a\u0628 \u0625\u062c\u0627\u0628\u0627\u062a\u0643 \u0628\u062e\u0637 \u0645\u0631\u062a\u0628\u060c \u0648\u0636\u0639 \u0639\u0644\u0627\u0645\u0629 \u0641\u064a \u0643\u0644 \u0645\u0631\u0628\u0639 \u0639\u0646\u062f \u0627\u0644\u0627\u0646\u062a\u0647\u0627\u0621.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn (Ti\u1ebfng Vi\u1ec7t)', text: 'L\u00e0m t\u1eebng ph\u1ea7n theo th\u1ee9 t\u1ef1, vi\u1ebft c\u00e2u tr\u1ea3 l\u1eddi g\u1ecdn g\u00e0ng v\u00e0 \u0111\u00e1nh d\u1ea5u v\u00e0o m\u1ed7i \u00f4 khi ho\u00e0n th\u00e0nh.' },
      pt: { heading: 'Instru\u00e7\u00f5es (Portugu\u00eas)', text: 'Siga cada se\u00e7\u00e3o em ordem, escreva suas respostas com capricho e marque cada quadro ao terminar.' },
      so: { heading: 'Tilmaamaha (Soomaali)', text: 'Qayb kasta siday u kala horreeyaan u raac, jawaabahaaga si nadiif ah u qor, oo sax sanduuq kasta marka aad dhammayso.' },
      ht: { heading: 'Enstriksyon (Krey\u00f2l Ayisyen)', text: 'Swiv chak seksyon nan l\u00f2d, ekri repons ou yo pw\u00f2p, epi tcheke chak kare pandan ou ap fini.' },
      sw: { heading: 'Maelekezo (Kiswahili)', text: 'Fuata kila sehemu kwa mpangilio, andika majibu yako kwa unadhifu, na weka alama kwenye kila kisanduku ukimaliza.' },
      fa: { headingEn: 'Directions (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0647\u0631 \u0628\u062e\u0634 \u0631\u0627 \u0628\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0627\u0646\u062c\u0627\u0645 \u062f\u0647\u06cc\u062f\u060c \u067e\u0627\u0633\u062e\u200c\u0647\u0627\u06cc \u062e\u0648\u062f \u0631\u0627 \u062e\u0648\u0627\u0646\u0627 \u0628\u0646\u0648\u06cc\u0633\u06cc\u062f \u0648 \u067e\u0633 \u0627\u0632 \u067e\u0627\u06cc\u0627\u0646 \u0647\u0631 \u0642\u0633\u0645\u062a \u0622\u0646 \u0631\u0627 \u062a\u06cc\u06a9 \u0628\u0632\u0646\u06cc\u062f.' },
      ln: { heading: 'Malako (Ling\u00e1la)', text: 'Land\u00e1 eteni mokomoko na mol\u0254ng\u0254, kom\u00e1 biyano na yo polele, mpe ty\u00e1 elembo na kare mokomoko soki osilisi yango.' },
      rw: { heading: 'Amabwiriza (Ikinyarwanda)', text: 'Kurikiza buri gice ukurikije uko bikurikirana, wandike ibisubizo byawe neza, kandi ushyire akamenyetso muri buri gasanduku uko urangije.' },
      rn: { heading: 'Amabwirizwa (Ikirundi)', text: 'Kurikiza igice cose ukurikije urutonde, wandike inyishu zawe neza, kandi ushire akamenyetso mu gasandugu kose uko uheza.' },
      ps: { headingEn: 'Directions (Pashto)', heading: '\u0644\u0627\u0631\u069a\u0648\u0648\u0646\u06d0 (\u067e\u069a\u062a\u0648)', text: '\u0647\u0631\u0647 \u0628\u0631\u062e\u0647 \u067e\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0633\u0631\u0647 \u062a\u0631\u0633\u0631\u0647 \u06a9\u0693\u0626\u060c \u062e\u067e\u0644 \u0681\u0648\u0627\u0628\u0648\u0646\u0647 \u067e\u0647 \u0631\u0648\u069a\u0627\u0646\u0647 \u0689\u0648\u0644 \u0648\u0644\u06cc\u06a9\u0626\u060c \u0627\u0648 \u06a9\u0644\u0647 \u0686\u06d0 \u0647\u0631\u0647 \u0628\u0631\u062e\u0647 \u0628\u0634\u067e\u0693\u0647 \u06a9\u0693\u0626\u060c \u062e\u0627\u0646\u0647 \u06cc\u06d0 \u0646\u069a\u0647 \u06a9\u0693\u0626.' },
      uk: { heading: "Вказівки (Українська)", text: "Виконуй кожен розділ по порядку, охайно записуй відповіді та позначай клітинки після завершення." },
      ru: { heading: "Инструкции (Русский)", text: "Выполняй каждый раздел по порядку, аккуратно записывай ответы и отмечай выполненные пункты." },
      hi: { heading: "निर्देश (हिन्दी)", text: "हर भाग को क्रम से पूरा करो, अपने उत्तर साफ़-साफ़ लिखो और पूरा होने पर हर बॉक्स पर निशान लगाओ।" },
      bn: { heading: "নির্দেশনা (বাংলা)", text: "প্রতিটি অংশ ক্রম অনুযায়ী সম্পন্ন করো, পরিষ্কার করে উত্তর লেখো এবং শেষ হলে প্রতিটি ঘরে চিহ্ন দাও।" },
      ur: { headingEn: "Directions (Urdu)", heading: "ہدایات (اردو)", text: "ہر حصہ ترتیب سے مکمل کرو، اپنے جوابات صفائی سے لکھو اور مکمل ہونے پر ہر خانے پر نشان لگاؤ۔" },
      ne: { heading: "निर्देशन (नेपाली)", text: "हरेक खण्ड क्रमशः पूरा गर, उत्तर सफासँग लेख अनि सकिएपछि हरेक कोठामा चिन्ह लगाऊ।" },
      ko: { heading: "안내 (한국어)", text: "각 부분을 순서대로 완료하고 답을 또렷하게 쓴 뒤 마칠 때마다 확인란에 표시하세요." },
      tl: { heading: "Mga tagubilin (Tagalog)", text: "Sundan ang bawat bahagi nang sunod-sunod, isulat nang malinaw ang mga sagot, at lagyan ng tsek ang bawat kahon pagkatapos." }
    },
    aac: {
      es: { heading: 'C\u00f3mo usar este tablero (Espa\u00f1ol)', text: 'Se\u00f1ala los s\u00edmbolos en orden para formar frases mientras dices cada palabra en voz alta con calma, sin guiar la mano del estudiante.' },
      fr: { heading: 'Mode d\u2019emploi du tableau (Fran\u00e7ais)', text: 'Montre les symboles dans l\u2019ordre pour former des phrases en disant chaque mot calmement \u00e0 voix haute, sans guider la main.' },
      zh: { heading: '\u6c9f\u901a\u677f\u4f7f\u7528\u8bf4\u660e\uff08\u7b80\u4f53\u4e2d\u6587\uff09', text: '\u6309\u987a\u5e8f\u6307\u5411\u7b26\u53f7\u7ec4\u6210\u77ed\u8bed\uff0c\u5e76\u5e73\u9759\u8bfb\u51fa\u6bcf\u4e2a\u8bcd\uff0c\u65e0\u9700\u624b\u628a\u624b\u7275\u5f15\u3002' },
      ar: { headingEn: 'Partner Guide (Arabic)', heading: '\u0625\u0631\u0634\u0627\u062f\u0627\u062a \u0627\u0644\u062a\u0648\u0627\u0635\u0644 (\u0627\u0644\u0639\u0631\u0628\u064a\u0629)', text: '\u0623\u0634\u0650\u0631 \u0625\u0644\u0649 \u0627\u0644\u0631\u0645\u0648\u0632 \u0628\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0644\u062a\u0643\u0648\u064a\u0646 \u0639\u0628\u0627\u0631\u0627\u062a \u0645\u0639 \u0646\u0637\u0642 \u0643\u0644 \u0643\u0644\u0645\u0629 \u0628\u0647\u062f\u0648\u0621\u060c \u062f\u0648\u0646 \u0627\u0644\u062d\u0627\u062c\u0629 \u0644\u062a\u0648\u062c\u064a\u0647 \u0627\u0644\u064a\u062f.' },
      vi: { heading: 'H\u01b0\u1edbng d\u1eabn s\u1eed d\u1ee5ng b\u1ea3ng (Ti\u1ebfng Vi\u1ec7t)', text: 'Ch\u1ec9 v\u00e0o c\u00e1c bi\u1ec3u t\u01b0\u1ee3ng theo th\u1ee9 t\u1ef1 \u0111\u1ec3 t\u1ea1o c\u1ee5m t\u1eeb v\u00e0 n\u00f3i ch\u1eadm r\u00e3i t\u1eebng t\u1eeb, kh\u00f4ng c\u1ea7n c\u1ea7m tay k\u00e9o.' },
      pt: { heading: 'Como usar a prancha (Portugu\u00eas)', text: 'Aponte os s\u00edmbolos em ordem para formar frases enquanto diz cada palavra com calma, sem precisar guiar a m\u00e3o.' },
      so: { heading: 'Tilmaanta looxa hadalka (Soomaali)', text: 'Farta ku fiiq calaamadaha siday u kala horreeyaan si aad weedho u samayso adigoo eray kasta si deggan ugu dhawaaqaya, iyadoo aan gacanta la qaban.' },
      ht: { heading: 'Kijan pou s\u00e8vi ak tablo a (Krey\u00f2l Ayisyen)', text: 'Montre senb\u00f2l yo nan l\u00f2d pou f\u00f2me fraz pandan ou di chak mo ak kalm, san ou pa bezwen kenbe men el\u00e8v la.' },
      sw: { heading: 'Mwongozo wa ubao (Kiswahili)', text: 'Onyesha alama kwa mpangilio ili kuunda maneno huku ukitamka kila neno kwa utulivu, bila kulazimisha mkono.' },
      fa: { headingEn: 'Partner Guide (Farsi / Dari)', heading: '\u0631\u0627\u0647\u0646\u0645\u0627\u06cc \u0627\u0631\u062a\u0628\u0627\u0637 (\u0641\u0627\u0631\u0633\u06cc / \u062f\u0631\u06cc)', text: '\u0628\u0631\u0627\u06cc \u0633\u0627\u062e\u062a \u0639\u0628\u0627\u0631\u062a\u060c \u0628\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0628\u0647 \u0646\u0645\u0627\u062f\u0647\u0627 \u0627\u0634\u0627\u0631\u0647 \u06a9\u0646\u06cc\u062f \u0648 \u0647\u0631 \u0648\u0627\u0698\u0647 \u0631\u0627 \u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u0628\u06cc\u0627\u0646 \u06a9\u0646\u06cc\u062f\u061b \u0646\u06cc\u0627\u0632\u06cc \u0628\u0647 \u0647\u062f\u0627\u06cc\u062a \u062f\u0633\u062a \u0646\u06cc\u0633\u062a.' },
      ln: { heading: 'Ndenge ya kosalela tablo oyo (Ling\u00e1la)', text: 'Lakis\u00e1 bilembo na mol\u0254ng\u0254 mpo na kosala bafraze, wana ozali koloba liloba mokomoko na mongongo makasi mpe na kimya, kozanga kokamba lob\u0254k\u0254 ya moyekoli.' },
      rw: { heading: 'Uko wakoresha iki kibaho (Ikinyarwanda)', text: 'Erekana ibimenyetso uko bikurikirana kugira ngo mukore interuro, uvuga buri jambo mu ijwi riranguruye kandi utuje, utayoboye ukuboko k\'umunyeshuri.' },
      rn: { heading: 'Ingene wokoresha iki kibaho (Ikirundi)', text: 'Erekana ibimenyetso uko bikurikirana kugira ngo mutunganye interuro, uvuga ijambo ryose n\'ijwi rirenga kandi witonze, ata kuyobora ukuboko kw\'umunyeshure.' },
      ps: { headingEn: 'Partner Guide (Pashto)', heading: '\u062f \u0627\u0693\u06cc\u06a9\u06d0 \u0644\u0627\u0631\u069a\u0648\u062f (\u067e\u069a\u062a\u0648)', text: '\u062f \u062c\u0645\u0644\u0648 \u062c\u0648\u0693\u0648\u0644\u0648 \u0644\u067e\u0627\u0631\u0647 \u067e\u0647 \u062a\u0631\u062a\u06cc\u0628 \u0633\u0631\u0647 \u0633\u0645\u0628\u0648\u0644\u0648\u0646\u0648 \u062a\u0647 \u06ab\u0648\u062a\u0647 \u0648\u0646\u06cc\u0633\u0626 \u0627\u0648 \u0647\u0631\u0647 \u06a9\u0644\u0645\u0647 \u067e\u0647 \u0627\u0631\u0627\u0645\u06cd \u0633\u0631\u0647 \u067e\u0647 \u0644\u0648\u0693 \u063a\u0696 \u0648\u0648\u0627\u06cc\u0627\u0633\u062a\u061b \u062f \u0632\u062f\u0647 \u06a9\u0648\u0648\u0646\u06a9\u064a \u0644\u0627\u0633 \u0645\u0647 \u0631\u0647\u0628\u0631\u064a \u06a9\u0648\u0626.' },
      uk: { heading: "Як користуватися дошкою (Українська)", text: "Показуй символи по порядку, щоб складати фрази, спокійно промовляючи кожне слово вголос і не спрямовуючи руку учня." },
      ru: { heading: "Как пользоваться доской (Русский)", text: "Показывай символы по порядку, чтобы составлять фразы, спокойно произнося каждое слово вслух и не направляя руку ученика." },
      hi: { heading: "इस बोर्ड का उपयोग कैसे करें (हिन्दी)", text: "वाक्यांश बनाने के लिए प्रतीकों पर क्रम से उँगली रखो और हर शब्द शांति से ज़ोर से बोलो, छात्र का हाथ पकड़े बिना।" },
      bn: { heading: "এই বোর্ডটি কীভাবে ব্যবহার করবেন (বাংলা)", text: "বাক্যাংশ তৈরি করতে ক্রম অনুযায়ী চিহ্নগুলোতে আঙুল রাখো এবং শিক্ষার্থীর হাত না ধরে শান্তভাবে প্রতিটি শব্দ জোরে বলো।" },
      ur: { headingEn: "Partner Guide (Urdu)", heading: "اس بورڈ کو کیسے استعمال کریں (اردو)", text: "جملے بنانے کے لیے ترتیب سے علامتوں کی طرف اشارہ کرو اور طالب علم کا ہاتھ پکڑے بغیر ہر لفظ سکون سے بلند آواز میں بولو۔" },
      ne: { heading: "यो बोर्ड कसरी प्रयोग गर्ने (नेपाली)", text: "वाक्यांश बनाउन क्रमशः चिन्हहरू देखाऊ र विद्यार्थीको हात नडोर्याई हरेक शब्द शान्त स्वरमा ठूलो स्वरले भन।" },
      ko: { heading: "이 의사소통판 사용 방법 (한국어)", text: "학생의 손을 이끌지 말고, 순서대로 상징을 가리키며 각 낱말을 차분하게 소리 내어 말해 문장을 만들어 보세요." },
      tl: { heading: "Paano gamitin ang board na ito (Tagalog)", text: "Ituro ang mga simbolo nang sunod-sunod upang makabuo ng parirala habang binibigkas nang mahinahon at malakas ang bawat salita, nang hindi ginagabayan ang kamay ng mag-aaral." }
    }
  };

  function normalizeBilingualLangCode(raw) {
    var code = String(raw == null ? '' : raw).trim().toLowerCase().split(/[-_]/)[0];
    return Object.prototype.hasOwnProperty.call(BILINGUAL_DIRECTIONS_COPY.general, code) ? code : '';
  }

  function resolveBilingualLang(model, opts) {
    var optRaw = opts && opts.bilingualLang !== undefined ? String(opts.bilingualLang == null ? '' : opts.bilingualLang).trim().toLowerCase() : '';
    if (optRaw === 'off' || optRaw === 'none' || optRaw === 'en') return '';
    var optCode = normalizeBilingualLangCode(optRaw);
    if (optCode) return optCode;
    var modRaw = model && model.bilingualLang !== undefined ? String(model.bilingualLang == null ? '' : model.bilingualLang).trim().toLowerCase() : '';
    if (modRaw === 'off' || modRaw === 'none' || modRaw === 'en') return '';
    var modCode = normalizeBilingualLangCode(modRaw);
    if (modCode) return modCode;
    var lists = [];
    if (opts && Array.isArray(opts.homeLanguages)) lists.push(opts.homeLanguages);
    if (model && Array.isArray(model.homeLanguages)) lists.push(model.homeLanguages);
    for (var i = 0; i < lists.length; i++) {
      for (var j = 0; j < lists[i].length; j++) {
        var c = normalizeBilingualLangCode(lists[i][j]);
        if (c) return c;
      }
    }
    return '';
  }

  function buildBilingualDirectionsBoxXml(langCode, kind, d, contentW) {
    var bank = BILINGUAL_DIRECTIONS_COPY[kind] || BILINGUAL_DIRECTIONS_COPY.frayer;
    if (!langCode || !Object.prototype.hasOwnProperty.call(bank, langCode)) return '';
    var copy = bank[langCode];
    var rtl = isRtlLang(langCode);
    var align = rtl ? 'right' : 'left';
    var paras = [];
    if (rtl && copy.headingEn) {
      paras.push(pXml([
        rXml(copy.headingEn, { bold: true, sz: Math.max(16, d.smallHp - 1), color: '333333' })
      ], { before: 10, after: 15, align: 'left', keepNext: true }));
    }
    paras.push(pXml([
      rXml(copy.heading, { bold: true, sz: Math.max(24, d.bodyHp), color: '000000', rtl: rtl })
    ], { before: rtl ? 0 : 15, after: 30, bidi: rtl, align: align, keepNext: true }));
    paras.push(pXml([
      rXml(copy.text, { sz: Math.max(24, d.bodyHp), color: '222222', rtl: rtl })
    ], { before: 10, after: 15, bidi: rtl, align: align, keepLines: true }));
    return pXml('', { before: 40, after: 15 }) + shadedBoxXml(paras, contentW, d, {
      shade: 'F5F5F5',
      borderSz: 8,
      padV: d.cellPadV + 10,
      padH: d.cellPadH + 20,
      cantSplit: true
    });
  }

  function isCheckModeDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var vals = [
      m.mode,
      m.packetMode,
      m.helpPlan && m.helpPlan.mode,
      o.mode,
      o.packetMode,
      o.helpPlan && o.helpPlan.mode
    ];
    for (var i = 0; i < vals.length; i++) {
      var s = String(vals[i] || '').trim().toLowerCase();
      if (s === 'probe' || s === 'check') return true;
    }
    return false;
  }

  function normalizeGlossarySource(rawSrc, fallbackLang) {
    if (!rawSrc || typeof rawSrc !== 'object') return null;
    if (!Array.isArray(rawSrc)) {
      if (rawSrc.glossary && typeof rawSrc.glossary === 'object' && !Array.isArray(rawSrc.glossary)) return rawSrc.glossary;
      if (Array.isArray(rawSrc.terms) && rawSrc.terms.length) return normalizeGlossarySource(rawSrc.terms, rawSrc.lang || fallbackLang);
      return rawSrc;
    }
    var out = Object.create(null);
    var defLang = normalizeBilingualLangCode(fallbackLang) || 'es';
    rawSrc.slice(0, 32).forEach(function (row) {
      if (!row || typeof row !== 'object') return;
      var term = String(row.term || row.en || row.word || row.english || '').replace(/\s+/g, ' ').trim();
      if (!term || term === '__proto__' || term === 'constructor' || term === 'prototype') return;
      if (row.translations && typeof row.translations === 'object' && !Array.isArray(row.translations)) {
        out[term] = Object.assign(Object.create(null), out[term] || {}, row.translations);
        return;
      }
      var trans = String(row.translation || row.translated || row.text || row.def || row.meaning || '').replace(/\s+/g, ' ').trim();
      var lc = normalizeBilingualLangCode(row.lang || row.code) || defLang;
      if (!trans || !lc) return;
      if (!out[term]) out[term] = Object.create(null);
      out[term][lc] = trans;
    });
    return Object.keys(out).length ? out : null;
  }

  function buildBilingualGlossaryBoxXml(model, opts, d, contentW) {
    var textHp = Math.max(24, d.bodyHp);
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    if (isCheckModeDocx(m, o)) return '';
    var fallbackLang = resolveBilingualLang(m, o);
    var rawCandidate = o.bilingualGlossary || m.bilingualGlossary || null;
    var raw = normalizeGlossarySource(rawCandidate, fallbackLang);
    if (!raw) return '';
    var explicitLang = (o && typeof o.bilingualLang === 'string' && o.bilingualLang.trim()) ? resolveBilingualLang({}, o) : '';
    var modelLangs = [];
    var addModelLang = function (c) {
      var lc = String(c || '').trim().toLowerCase().split(/[-_]/)[0];
      if (lc && modelLangs.indexOf(lc) < 0) modelLangs.push(lc);
    };
    if (Array.isArray(o.homeLanguages)) o.homeLanguages.forEach(addModelLang);
    if (Array.isArray(m.homeLanguages)) m.homeLanguages.forEach(addModelLang);
    var prefLangs = [];
    if (modelLangs.length > 1 && (!explicitLang || modelLangs.indexOf(explicitLang) >= 0)) {
      if (explicitLang) prefLangs.push(explicitLang);
      modelLangs.forEach(function (lc) { if (prefLangs.indexOf(lc) < 0) prefLangs.push(lc); });
    } else if (explicitLang) {
      prefLangs.push(explicitLang);
    } else if (modelLangs.length) {
      prefLangs = modelLangs.slice();
    } else {
      var singlePref = resolveBilingualLang(m, o);
      if (singlePref) prefLangs.push(singlePref);
    }
    var entries = [];
    Object.keys(raw).slice(0, 24).forEach(function (rawTerm) {
      if (!rawTerm || rawTerm === '__proto__' || rawTerm === 'constructor' || rawTerm === 'prototype') return;
      var term = String(rawTerm).replace(/\s+/g, ' ').trim();
      var map = raw[rawTerm];
      if (!term || !map || typeof map !== 'object' || Array.isArray(map)) return;
      var normMap = Object.create(null);
      var codes = [];
      Object.keys(map).forEach(function (c) {
        if (c === '__proto__' || c === 'constructor' || c === 'prototype') return;
        if (typeof map[c] !== 'string' || !map[c].trim()) return;
        var lc = String(c).trim().toLowerCase().split(/[-_]/)[0];
        if (!lc || lc === '__proto__' || lc === 'constructor' || lc === 'prototype') return;
        if (!normMap[lc]) {
          normMap[lc] = map[c].trim();
          codes.push(lc);
        }
      });
      if (!codes.length) return;
      var matchedCodes = prefLangs.length
        ? prefLangs.filter(function (lc) { return codes.indexOf(lc) >= 0; }).slice(0, 3)
        : [];
      var useCodes = matchedCodes.length ? matchedCodes : codes.slice(0, 3);
      entries.push({
        term: term,
        pairs: useCodes.map(function (lc) {
          return { code: lc, val: normMap[lc], rtl: isRtlLang(lc) };
        }),
      });
    });
    if (!entries.length) return '';
    var colW = equalColWidths(contentW, 2);
    var rows = [];
    for (var i = 0; i < entries.length; i += 2) {
      var rowCells = [];
      for (var c = 0; c < 2; c++) {
        var entry = entries[i + c];
        if (!entry) {
          rowCells.push(cellXml(pXml('', { before: 10, after: 10 }), colW[c], { padV: d.cellPadV, padH: d.cellPadH }));
          continue;
        }
        var runs = [rXml(entry.term, { bold: true, sz: textHp, color: '000000' }), rXml('  \u2014  ', { sz: textHp, color: '444444' })];
        entry.pairs.forEach(function (pair, pi) {
          if (pi > 0) runs.push(rXml('  \u00b7  ', { sz: textHp, color: '555555' }));
          if (entry.pairs.length > 1) runs.push(rXml(pair.code.toUpperCase() + ': ', { bold: true, sz: textHp, color: '333333' }));
          runs.push(rXml(pair.val, { sz: textHp, color: '111111', rtl: pair.rtl }));
        });
        rowCells.push(cellXml(pXml(runs, { before: 15, after: 15, keepLines: true }), colW[c], { padV: d.cellPadV, padH: d.cellPadH }));
      }
      rows.push(rowXml(rowCells, { cantSplit: true }));
    }
    return sectionHeadXml('Key Vocabulary / Bilingual Glossary', '', d, false)
      + tableXml(colW, rows, {
        borders: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
        padV: d.cellPadV,
        padH: d.cellPadH
      });
  }

  function answerKeyXml(headingText, keySections, d, contentW, opt) {
    if (!keySections || !keySections.length) return '';
    var useMath = !!(opt && opt.mathTypography);
    var out = [];
    out.push(pageBreakXml());
    out.push(shadedBoxXml(
      pXml([rXml(KEY_NOTICE, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 20, after: 20 }),
      contentW,
      d,
      { shade: 'F0F0F0', borderSz: 12, padV: 70, padH: 120 }
    ));
    out.push(pXml([rXml(headingText || 'Teacher Answer Key', { bold: true, sz: d.titleHp - 4, color: '000000' })], {
      style: 'Heading1',
      before: 160,
      after: 80,
      keepNext: true
    }));
    keySections.forEach(function (sec) {
      if (!sec || !Array.isArray(sec.lines) || !sec.lines.length) return;
      out.push(pXml([rXml(sec.heading || 'Answers', { bold: true, sz: d.headingHp - 2, color: '000000' })], {
        style: 'Heading2',
        before: 140,
        after: 50,
        keepNext: true
      }));
      sec.lines.forEach(function (line, idx) {
        var lineStr = String(line == null ? '' : line);
        var hasStrictMath = /\\(?:d|t)?frac\b|\\sqrt\b|\\(?:times|div|pm|leq?|geq?|neq?|pi|theta|Delta)\b|\^|_(?:\{|\d)|\u221A|[\u2070\u00B9\u00B2\u00B3\u2074-\u2079\u2080-\u2089]/.test(lineStr);
        var keyFracs = !!(opt && opt.keyFractions);
        var lineRuns = ((useMath && (keyFracs || hasStrictMath)) || hasStrictMath) && !/[\u0590-\u06FF\u0750-\u077F]/.test(lineStr)
          ? formatMathRunsXml(lineStr, { sz: d.bodyHp, color: '000000' }, { fractions: keyFracs })
          : [rXml(lineStr, { sz: d.bodyHp, color: '000000' })];
        out.push(pXml([
          rXml((idx + 1) + '. ', { bold: true, sz: d.bodyHp, color: '000000' })
        ].concat(lineRuns), {
          before: 25,
          after: 40,
          indentLeft: 360,
          hanging: 360,
          keepLines: true
        }));
      });
    });
    return out.join('');
  }

  function soundBoxesTableXml(count, d, contentW, spans) {
    var cleanSpans = null;
    if (Array.isArray(spans) && spans.length) {
      cleanSpans = spans.slice(0, 12).map(function (s) {
        return Math.max(1, Math.min(4, Math.floor(Number(s) || 1)));
      });
    }
    var widths = [];
    var cells = [];
    if (cleanSpans && cleanSpans.length) {
      var totalUnits = cleanSpans.reduce(function (a, b) { return a + b; }, 0);
      var unitW = Math.min(d.boxWidth, Math.floor((contentW - 400) / Math.max(1, totalUnits)));
      for (var si = 0; si < cleanSpans.length; si++) {
        var w = Math.max(240, Math.round(unitW * cleanSpans[si]));
        widths.push(w);
        cells.push(cellXml(pXml('', { before: 0, after: 0, align: 'center' }), w, { vAlign: 'center', padV: 40, padH: 40 }));
      }
    } else {
      var n = Math.max(1, Math.min(12, Math.floor(Number(count) || 3)));
      var boxW = Math.min(d.boxWidth, Math.floor((contentW - 400) / n));
      for (var i = 0; i < n; i++) {
        widths.push(boxW);
        cells.push(cellXml(pXml('', { before: 0, after: 0, align: 'center' }), boxW, { vAlign: 'center', padV: 40, padH: 40 }));
      }
    }
    return tableXml(widths, [rowXml(cells, { cantSplit: true, height: d.boxHeight, hRule: 'atLeast' })], {
      borders: 'w:val="single" w:sz="12" w:space="0" w:color="000000"',
      padV: 40,
      padH: 40
    });
  }

  function letterTilesTableXml(tiles, d, contentW) {
    var list = Array.isArray(tiles) && tiles.length ? tiles : ['?'];
    var n = Math.min(14, list.length);
    var tileW = Math.min(Math.round(d.boxWidth * 0.9), Math.floor((contentW - 400) / n));
    var widths = [];
    var cells = [];
    for (var i = 0; i < n; i++) {
      widths.push(tileW);
      cells.push(cellXml(
        pXml([rXml(String(list[i]), { bold: true, sz: d.wordHp, color: '000000' })], { before: 20, after: 20, align: 'center' }),
        tileW,
        { vAlign: 'center', shade: 'FAFAFA', padV: 50, padH: 40 }
      ));
    }
    return tableXml(widths, [rowXml(cells, { cantSplit: true, height: Math.round(d.boxHeight * 0.85), hRule: 'atLeast' })], {
      borders: 'w:val="single" w:sz="10" w:space="0" w:color="000000"',
      padV: 40,
      padH: 40
    });
  }

  // ---------------------------------------------------------------------------
  // OOXML Package Assembly (5 parts -> AlloPacketZip)
  // ---------------------------------------------------------------------------
  function buildStylesXml(d, fontFamily) {
    var fn = xmlEsc(fontFamily || (d && d.defaultFont) || 'Arial');
    var csFn = xmlEsc(complexScriptFont(fontFamily || (d && d.defaultFont) || 'Arial'));
    var noItal = !!(d && d.noItalics);
    var hiInk = !!(d && (d.highContrastInk || d.linearUnboxed));
    var subColor = hiInk ? '000000' : '333333';
    var dirColor = hiInk ? '000000' : '222222';
    var subEmph = noItal ? '<w:b/><w:bCs/>' : (d && d.linearUnboxed ? '' : '<w:i/><w:iCs/>');
    var dirEmph = noItal ? '<w:b/><w:bCs/>' : (d && d.linearUnboxed ? '' : '<w:i/><w:iCs/>');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<w:styles xmlns:w="' + NS_W + '">\n'
      + '  <w:docDefaults>\n'
      + '    <w:rPrDefault>\n'
      + '      <w:rPr>\n'
      + '        <w:rFonts w:ascii="' + fn + '" w:hAnsi="' + fn + '" w:cs="' + csFn + '"/>\n'
      + '        <w:color w:val="000000"/>\n'
      + '        <w:sz w:val="' + d.bodyHp + '"/>\n'
      + '        <w:szCs w:val="' + d.bodyHp + '"/>\n'
      + '      </w:rPr>\n'
      + '    </w:rPrDefault>\n'
      + '    <w:pPrDefault>\n'
      + '      <w:pPr>\n'
      + '        <w:spacing w:after="' + d.paraAfter + '" w:line="' + d.lineTw + '" w:lineRule="auto"/>\n'
      + '      </w:pPr>\n'
      + '    </w:pPrDefault>\n'
      + '  </w:docDefaults>\n'
      + '  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">\n'
      + '    <w:name w:val="Normal"/>\n'
      + '    <w:qFormat/>\n'
      + '    <w:pPr><w:spacing w:after="' + d.paraAfter + '" w:line="' + d.lineTw + '" w:lineRule="auto"/></w:pPr>\n'
      + '    <w:rPr><w:rFonts w:ascii="' + fn + '" w:hAnsi="' + fn + '" w:cs="' + csFn + '"/><w:color w:val="000000"/><w:sz w:val="' + d.bodyHp + '"/><w:szCs w:val="' + d.bodyHp + '"/></w:rPr>\n'
      + '  </w:style>\n'
      + '  <w:style w:type="paragraph" w:styleId="Title">\n'
      + '    <w:name w:val="Title"/>\n'
      + '    <w:basedOn w:val="Normal"/>\n'
      + '    <w:qFormat/>\n'
      + '    <w:pPr><w:keepNext/><w:spacing w:before="0" w:after="80"/></w:pPr>\n'
      + '    <w:rPr><w:b/><w:bCs/><w:color w:val="000000"/><w:sz w:val="' + d.titleHp + '"/><w:szCs w:val="' + d.titleHp + '"/></w:rPr>\n'
      + '  </w:style>\n'
      + '  <w:style w:type="paragraph" w:styleId="Subtitle">\n'
      + '    <w:name w:val="Subtitle"/>\n'
      + '    <w:basedOn w:val="Normal"/>\n'
      + '    <w:qFormat/>\n'
      + '    <w:pPr><w:keepNext/><w:spacing w:before="0" w:after="90"/></w:pPr>\n'
      + '    <w:rPr>' + subEmph + '<w:color w:val="' + subColor + '"/><w:sz w:val="' + d.dirHp + '"/><w:szCs w:val="' + d.dirHp + '"/></w:rPr>\n'
      + '  </w:style>\n'
      + '  <w:style w:type="paragraph" w:styleId="Heading1">\n'
      + '    <w:name w:val="heading 1"/>\n'
      + '    <w:basedOn w:val="Normal"/>\n'
      + '    <w:qFormat/>\n'
      + '    <w:pPr><w:keepNext/><w:spacing w:before="' + d.secBefore + '" w:after="80"/></w:pPr>\n'
      + '    <w:rPr><w:b/><w:bCs/><w:color w:val="000000"/><w:sz w:val="' + (d.titleHp - 4) + '"/><w:szCs w:val="' + (d.titleHp - 4) + '"/></w:rPr>\n'
      + '  </w:style>\n'
      + '  <w:style w:type="paragraph" w:styleId="Heading2">\n'
      + '    <w:name w:val="heading 2"/>\n'
      + '    <w:basedOn w:val="Normal"/>\n'
      + '    <w:qFormat/>\n'
      + '    <w:pPr><w:keepNext/><w:spacing w:before="' + d.secBefore + '" w:after="50"/></w:pPr>\n'
      + '    <w:rPr><w:b/><w:bCs/><w:color w:val="000000"/><w:sz w:val="' + d.headingHp + '"/><w:szCs w:val="' + d.headingHp + '"/></w:rPr>\n'
      + '  </w:style>\n'
      + '  <w:style w:type="paragraph" w:styleId="Directions">\n'
      + '    <w:name w:val="Directions"/>\n'
      + '    <w:basedOn w:val="Normal"/>\n'
      + '    <w:pPr><w:keepNext/><w:spacing w:before="20" w:after="' + d.secAfter + '"/></w:pPr>\n'
      + '    <w:rPr>' + dirEmph + '<w:color w:val="' + dirColor + '"/><w:sz w:val="' + d.dirHp + '"/><w:szCs w:val="' + d.dirHp + '"/></w:rPr>\n'
      + '  </w:style>\n'
      + '</w:styles>\n';
  }

  // ---------------------------------------------------------------------------
  // Embedded PNG/JPEG Image Registry & Async Browser SVG-to-PNG Rasterizer
  // ---------------------------------------------------------------------------
  var B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  function decodeBase64ToUint8(b64) {
    var clean = String(b64 == null ? '' : b64).replace(/[\s\r\n]+/g, '');
    if (!clean) return null;
    if (typeof Buffer === 'function' && typeof Buffer.from === 'function') {
      try {
        var buf = Buffer.from(clean, 'base64');
        var outNode = new Uint8Array(buf.length);
        outNode.set(buf);
        return outNode;
      } catch (_) {}
    }
    if (typeof atob === 'function') {
      try {
        var bin = atob(clean);
        var outDom = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) outDom[i] = bin.charCodeAt(i) & 0xFF;
        return outDom;
      } catch (_) {}
    }
    var trimmed = clean.replace(/=+$/, '');
    var byteLen = Math.floor((trimmed.length * 3) / 4);
    var out = new Uint8Array(byteLen);
    var p = 0;
    for (var j = 0; j < trimmed.length; j += 4) {
      var a = B64_CHARS.indexOf(trimmed.charAt(j));
      var b = B64_CHARS.indexOf(trimmed.charAt(j + 1));
      var c = j + 2 < trimmed.length ? B64_CHARS.indexOf(trimmed.charAt(j + 2)) : 0;
      var d = j + 3 < trimmed.length ? B64_CHARS.indexOf(trimmed.charAt(j + 3)) : 0;
      if (a < 0 || b < 0 || c < 0 || d < 0) return null;
      var triple = (a << 18) | (b << 12) | (c << 6) | d;
      if (p < byteLen) out[p++] = (triple >>> 16) & 0xFF;
      if (p < byteLen) out[p++] = (triple >>> 8) & 0xFF;
      if (p < byteLen) out[p++] = triple & 0xFF;
    }
    return out;
  }

  function readPngDimensions(bytes) {
    if (!bytes || bytes.length < 24) return null;
    if (bytes[0] !== 0x89 || bytes[1] !== 0x50 || bytes[2] !== 0x4E || bytes[3] !== 0x47
      || bytes[4] !== 0x0D || bytes[5] !== 0x0A || bytes[6] !== 0x1A || bytes[7] !== 0x0A) {
      return null;
    }
    if (bytes[12] !== 0x49 || bytes[13] !== 0x48 || bytes[14] !== 0x44 || bytes[15] !== 0x52) {
      return null;
    }
    var w = ((bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19]) >>> 0;
    var h = ((bytes[20] << 24) | (bytes[21] << 16) | (bytes[22] << 8) | bytes[23]) >>> 0;
    if (!(w > 0 && h > 0)) return null;
    return { width: w, height: h };
  }

  function readJpegDimensions(bytes) {
    if (!bytes || bytes.length < 4 || bytes[0] !== 0xFF || bytes[1] !== 0xD8) return null;
    var pos = 2;
    while (pos + 1 < bytes.length) {
      while (pos < bytes.length && bytes[pos] === 0xFF) pos++;
      if (pos >= bytes.length) break;
      var code = bytes[pos++];
      if (code === 0xD9 || code === 0xDA) break;
      if ((code >= 0xD0 && code <= 0xD8) || code === 0x01) continue;
      if (pos + 1 >= bytes.length) break;
      var segLen = (bytes[pos] << 8) | bytes[pos + 1];
      if (segLen < 2 || pos + segLen > bytes.length) break;
      var isSof = (code >= 0xC0 && code <= 0xC3) || (code >= 0xC5 && code <= 0xC7)
        || (code >= 0xC9 && code <= 0xCB) || (code >= 0xCD && code <= 0xCF);
      if (isSof && segLen >= 7 && pos + 6 < bytes.length) {
        var h = (bytes[pos + 3] << 8) | bytes[pos + 4];
        var w = (bytes[pos + 5] << 8) | bytes[pos + 6];
        if (w > 0 && h > 0) return { width: w, height: h };
      }
      pos += segLen;
    }
    return null;
  }

  function isRasterDataUri(uri) {
    return typeof uri === 'string' && /^data:image\/(png|jpe?g)(?:;[^,]*)?;base64,/i.test(uri.trim());
  }

  function isSvgDataUri(uri) {
    return typeof uri === 'string' && /^data:image\/svg\+xml/i.test(uri.trim());
  }

  function isNonWordRasterDataUri(uri) {
    return typeof uri === 'string' && /^data:image\/(?:webp|gif)(?:;[^,]*)?;base64,/i.test(uri.trim());
  }

  function needsWordRasterization(uri) {
    return isSvgDataUri(uri) || isNonWordRasterDataUri(uri);
  }

  function drawingRunXml(drawingXml) {
    return drawingXml ? ('<w:r>' + drawingXml + '</w:r>') : '';
  }

  function createImageRegistry() {
    var images = [];
    var byUri = Object.create(null);
    var docPrSeq = 0;

    function addImage(dataUri, maxWIn, maxHIn, altText) {
      if (typeof dataUri !== 'string') return null;
      var trimmed = dataUri.trim();
      var match = /^data:image\/(png|jpe?g)(?:;[^,]*)?;base64,([\s\S]+)$/i.exec(trimmed);
      if (!match) return null;

      var entry = byUri[trimmed];
      if (!entry) {
        var isPng = match[1].toLowerCase() === 'png';
        var bytes = decodeBase64ToUint8(match[2]);
        if (!bytes || !bytes.length) return null;
        var dims = isPng ? readPngDimensions(bytes) : readJpegDimensions(bytes);
        if (!dims) return null;
        var idx = images.length + 1;
        var ext = isPng ? 'png' : 'jpg';
        var fileName = 'image' + idx + '.' + ext;
        var rId = 'rId' + (idx + 1); // rId1 is reserved for styles.xml
        entry = {
          index: idx,
          rId: rId,
          ext: ext,
          fileName: fileName,
          target: 'media/' + fileName,
          zipPath: 'word/media/' + fileName,
          bytes: bytes,
          width: dims.width,
          height: dims.height
        };
        images.push(entry);
        byUri[trimmed] = entry;
      }

      var maxW = (Number(maxWIn) > 0 ? Number(maxWIn) : 1.0) * EMU_PER_INCH;
      var maxH = (Number(maxHIn) > 0 ? Number(maxHIn) : (Number(maxWIn) > 0 ? Number(maxWIn) : 1.0)) * EMU_PER_INCH;
      var ratio = entry.width / entry.height;
      var cx;
      var cy;
      if ((maxW / maxH) > ratio) {
        cy = Math.max(1, Math.round(maxH));
        cx = Math.max(1, Math.round(maxH * ratio));
      } else {
        cx = Math.max(1, Math.round(maxW));
        cy = Math.max(1, Math.round(maxW / ratio));
      }

      docPrSeq += 1;
      var descr = xmlEsc(String(altText || ('Picture ' + docPrSeq)).trim());
      var picName = xmlEsc(entry.fileName);
      return '<w:drawing>'
        + '<wp:inline distT="0" distB="0" distL="0" distR="0">'
        + '<wp:extent cx="' + cx + '" cy="' + cy + '"/>'
        + '<wp:effectExtent l="0" t="0" r="0" b="0"/>'
        + '<wp:docPr id="' + docPrSeq + '" name="Picture ' + docPrSeq + '" descr="' + descr + '"/>'
        + '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>'
        + '<a:graphic>'
        + '<a:graphicData uri="' + NS_PIC + '">'
        + '<pic:pic>'
        + '<pic:nvPicPr>'
        + '<pic:cNvPr id="' + docPrSeq + '" name="' + picName + '" descr="' + descr + '"/>'
        + '<pic:cNvPicPr/>'
        + '</pic:nvPicPr>'
        + '<pic:blipFill>'
        + '<a:blip r:embed="' + entry.rId + '"/>'
        + '<a:stretch><a:fillRect/></a:stretch>'
        + '</pic:blipFill>'
        + '<pic:spPr>'
        + '<a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm>'
        + '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'
        + '</pic:spPr>'
        + '</pic:pic>'
        + '</a:graphicData>'
        + '</a:graphic>'
        + '</wp:inline>'
        + '</w:drawing>';
    }

    return {
      addImage: addImage,
      list: function () { return images.slice(); },
      hasExt: function (ext) {
        return images.some(function (im) { return im.ext === ext; });
      }
    };
  }

  function rasterizeSvgDataUri(svgUri, w, d, opts) {
    if (!needsWordRasterization(svgUri)) return Promise.resolve(svgUri);
    if (!w || !d || typeof w.Image !== 'function' || typeof d.createElement !== 'function') {
      return Promise.resolve(svgUri);
    }
    var rOpts = opts && typeof opts === 'object' ? opts : {};
    var maxW = Number(rOpts.maxW) > 0 ? Math.min(1800, Math.round(Number(rOpts.maxW))) : 0;
    var maxH = Number(rOpts.maxH) > 0 ? Math.min(1400, Math.round(Number(rOpts.maxH))) : 0;
    var canvas = null;
    var ctx = null;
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
      function finish(val) {
        if (settled) return;
        settled = true;
        if (timer != null && typeof w.clearTimeout === 'function') {
          try { w.clearTimeout(timer); } catch (_) {}
        }
        resolve(val);
      }

      if (typeof w.setTimeout === 'function') {
        timer = w.setTimeout(function () { finish(svgUri); }, 1500);
      }

      try {
        var img = new w.Image();
        img.onload = function () {
          try {
            var nw = Number(img.naturalWidth) || Number(img.width) || 360;
            var nh = Number(img.naturalHeight) || Number(img.height) || 360;
            var limW = maxW || (nw / Math.max(1, nh) > 1.8 ? 1400 : 1200);
            var limH = maxH || (nw / Math.max(1, nh) > 1.8 ? 600 : 1200);
            var scale = Math.min(limW / nw, limH / nh);
            var cw = Math.max(1, Math.min(limW, Math.round(nw * scale)));
            var ch = Math.max(1, Math.min(limH, Math.round(nh * scale)));
            canvas.width = cw;
            canvas.height = ch;
            if (typeof ctx.clearRect === 'function') ctx.clearRect(0, 0, cw, ch);
            ctx.drawImage(img, 0, 0, cw, ch);
            var png = canvas.toDataURL('image/png');
            if (typeof png === 'string' && /^data:image\/png;base64,/i.test(png)) {
              finish(png);
              return;
            }
          } catch (_) {}
          finish(svgUri);
        };
        img.onerror = function () { finish(svgUri); };
        img.src = svgUri;
      } catch (_) {
        finish(svgUri);
      }
    });
  }

  function sanitizeStaticSvgForDocx(rawSvg) {
    var text = String(rawSvg == null ? '' : rawSvg).trim();
    if (!text || text.length > 260000) return '';
    if (/<!(?:doctype|entity)/i.test(text) || /<\?(?!xml\s)/i.test(text)) return '';
    var open = /<\s*(?:[a-z][a-z0-9._-]*:)?svg(?:\s[^>]*)?(\/?)>/i.exec(text);
    if (!open) return '';
    if (open[1] !== '/' && !/<\s*\/\s*(?:[a-z][a-z0-9._-]*:)?svg\s*>/i.test(text)) return '';
    var plain = text
      .replace(/&#x([0-9a-f]+);?/gi, function (_, hex) { return String.fromCharCode(parseInt(hex, 16) & 0xFFFF); })
      .replace(/&#(\d+);?/g, function (_, dec) { return String.fromCharCode(Number(dec) & 0xFFFF); })
      .replace(/&(colon|newline|tab);/gi, function (_, nm) { return nm.toLowerCase() === 'colon' ? ':' : ''; });
    var packed = plain.replace(/[\x00-\x20]+/g, '');
    if (/<\s*(?:[^\s<>"'=/:]+:)?(?:script|foreignObject|iframe|embed|object|audio|video|animate\w*|set|handler|listener)\b/i.test(plain)) return '';
    if (/[\s"'\/]on[a-z]+\s*=/i.test(plain)) return '';
    if (/(?:java|vb|live)script:/i.test(packed)) return '';
    if (/xml:base\s*=/i.test(plain) || /[\s"'\/]src(?:doc)?\s*=/i.test(plain)) return '';
    if (!/\bxmlns\s*=/i.test(open[0])) {
      text = text.replace(/<\s*svg\b/i, '<svg xmlns="http' + '://www.w3.org/2000/svg"');
    }
    return text;
  }

  function svgStringToDataUri(raw) {
    var trimmed = String(raw == null ? '' : raw).trim();
    if (!trimmed) return '';
    if (/^data:image\/svg\+xml/i.test(trimmed)) return trimmed;
    if (trimmed.indexOf('<svg') < 0 && trimmed.indexOf('<SVG') < 0) return '';
    var clean = sanitizeStaticSvgForDocx(trimmed);
    if (!clean) return '';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(clean);
  }

  function prepareImagesAsync(model, win, doc, opts) {
    if (!model || typeof model !== 'object') return Promise.resolve(model);
    var pOpts = opts && typeof opts === 'object' ? opts : {};
    var customRasterizer = typeof pOpts.rasterizer === 'function' ? pOpts.rasterizer : null;
    var w = win || (typeof window === 'object' && window !== null ? window : root);
    var d = doc || (w && w.document) || (typeof document === 'object' && document !== null ? document : null);
    var out = Object.assign({}, model);
    var cache = Object.create(null);
    var jobs = [];
    var wordUriMap = Object.create(null);
    var URI_KEYS = ['uri', 'imgUri', 'pictureUri', 'picture', 'imageUri', 'iconUri', 'icon', 'svgUri', 'visualUri', 'diagramUri'];
    var RAW_SVG_KEYS = ['svg', 'svgMarkup', 'visualSvg', 'diagramSvg', 'aidSvg'];

    function normalizeForRaster(val) {
      var trimmed = String(val || '').trim();
      if (!trimmed) return '';
      if (needsWordRasterization(trimmed)) return trimmed;
      if (trimmed.indexOf('<svg') >= 0 || trimmed.indexOf('<SVG') >= 0) return svgStringToDataUri(trimmed);
      return '';
    }

    function queueRaster(svgUri, onDone, rOpts) {
      var normalized = normalizeForRaster(svgUri);
      if (!normalized) return;
      var dimTag = rOpts && (rOpts.maxW || rOpts.maxH) ? ('|' + (rOpts.maxW || 0) + 'x' + (rOpts.maxH || 0)) : '';
      var cacheKey = normalized + dimTag;
      if (!cache[cacheKey]) {
        cache[cacheKey] = customRasterizer
          ? Promise.resolve(customRasterizer(normalized, rOpts || {})).catch(function () { return normalized; })
          : rasterizeSvgDataUri(normalized, w, d, rOpts);
      }
      jobs.push(cache[cacheKey].then(function (resolved) {
        onDone(resolved);
      }));
    }

    function cloneAndQueueObj(item, wordHint, depth) {
      if (!item || typeof item !== 'object') return item;
      var curDepth = Number(depth) || 0;
      var cloned = Object.assign({}, item);
      var wKey = wordHint ? String(wordHint).toLowerCase() : (cloned.word ? String(cloned.word).toLowerCase() : '');
      URI_KEYS.forEach(function (k) {
        var val = cloned[k];
        if (typeof val === 'string' && normalizeForRaster(val)) {
          queueRaster(val, function (pngUri) {
            cloned[k] = pngUri;
            if ((k === 'svgUri' || k === 'visualUri') && !cloned.aidUri) cloned.aidUri = pngUri;
            if (k === 'diagramUri' && !cloned.aidUri) cloned.aidUri = pngUri;
            if (wKey) wordUriMap[wKey] = pngUri;
          }, (k === 'svgUri' || k === 'visualUri' || k === 'diagramUri' || k === 'imageUri') ? { maxW: 1280, maxH: 640 } : { maxW: 1200, maxH: 1200 });
        } else if (typeof val === 'string' && isRasterDataUri(val) && wKey) {
          wordUriMap[wKey] = val;
        } else if (val && typeof val === 'object' && !Array.isArray(val)) {
          var subUri = extractImageUri(val);
          if (subUri && normalizeForRaster(subUri)) {
            var subClone = Object.assign({}, val);
            cloned[k] = subClone;
            var subField = typeof subClone.uri === 'string' ? 'uri'
              : (typeof subClone.pictureUri === 'string' ? 'pictureUri'
                : (typeof subClone.imgUri === 'string' ? 'imgUri'
                  : (typeof subClone.dataUri === 'string' ? 'dataUri' : 'src')));
            queueRaster(subUri, function (pngUri) {
              subClone[subField] = pngUri;
              if (wKey) wordUriMap[wKey] = pngUri;
            });
          } else if (subUri && isRasterDataUri(subUri) && wKey) {
            wordUriMap[wKey] = subUri;
          }
        }
      });
      RAW_SVG_KEYS.forEach(function (rk) {
        var rawSvg = cloned[rk];
        if (typeof rawSvg === 'string' && normalizeForRaster(rawSvg)) {
          queueRaster(rawSvg, function (pngUri) {
            if (rk === 'diagramSvg') cloned.diagramUri = pngUri;
            if (!cloned.aidUri || !isRasterDataUri(cloned.aidUri)) cloned.aidUri = pngUri;
            if (!cloned.imageUri || !isRasterDataUri(cloned.imageUri)) cloned.imageUri = pngUri;
          }, { maxW: 1280, maxH: 640 });
        }
      });
      if (typeof cloned.aidUri === 'string' && normalizeForRaster(cloned.aidUri)) {
        queueRaster(cloned.aidUri, function (pngUri) {
          cloned.aidUri = pngUri;
        }, { maxW: 1280, maxH: 640 });
      }
      if (typeof cloned.traceStripUri === 'string' && needsWordRasterization(cloned.traceStripUri)) {
        queueRaster(cloned.traceStripUri, function (pngUri) {
          cloned.traceStripUri = pngUri;
        }, { maxW: 720, maxH: 200 });
      }
      if (Array.isArray(cloned.parts)) {
        cloned.parts = cloned.parts.map(function (pt) {
          if (!pt || typeof pt !== 'object') return pt;
          var pClone = Object.assign({}, pt);
          if (typeof pClone.traceStripUri === 'string' && needsWordRasterization(pClone.traceStripUri)) {
            queueRaster(pClone.traceStripUri, function (pngUri) {
              pClone.traceStripUri = pngUri;
            }, { maxW: 720, maxH: 200 });
          }
          return pClone;
        });
      }
      if (Array.isArray(cloned.choices)) {
        cloned.choices = cloned.choices.map(function (ch) {
          if (!ch || typeof ch !== 'object') return ch;
          var cClone = Object.assign({}, ch);
          URI_KEYS.forEach(function (k) {
            if (typeof cClone[k] === 'string' && needsWordRasterization(cClone[k])) {
              var cWord = String(cClone.text || cClone.word || cClone.label || '').toLowerCase();
              queueRaster(cClone[k], function (pngUri) {
                cClone[k] = pngUri;
                if (cWord) wordUriMap[cWord] = pngUri;
              });
            }
          });
          return cClone;
        });
      }
      if (Array.isArray(cloned.chips)) {
        cloned.chips = cloned.chips.map(function (ch) {
          if (!ch || typeof ch !== 'object') return ch;
          var chClone = Object.assign({}, ch);
          URI_KEYS.forEach(function (k) {
            if (typeof chClone[k] === 'string' && needsWordRasterization(chClone[k])) {
              var chWord = String(chClone.text || chClone.word || chClone.label || '').toLowerCase();
              queueRaster(chClone[k], function (pngUri) {
                chClone[k] = pngUri;
                if (chWord) wordUriMap[chWord] = pngUri;
              });
            }
          });
          return chClone;
        });
      }
      if (curDepth < 4) {
        ['tiles', 'entries', 'cards', 'items', 'options', 'pairs', 'categories'].forEach(function (subKey) {
          if (Array.isArray(cloned[subKey])) {
            cloned[subKey] = cloned[subKey].map(function (sub) {
              return sub && typeof sub === 'object' ? cloneAndQueueObj(sub, sub.word || sub.label || '', curDepth + 1) : sub;
            });
          }
        });
      }
      return cloned;
    }

    if (Array.isArray(out.pictureItems)) {
      out.pictureItems = out.pictureItems.map(function (it) { return cloneAndQueueObj(it); });
    }
    if (Array.isArray(out.customSupports)) {
      out.customSupports = out.customSupports.map(function (sup) { return cloneAndQueueObj(sup); });
    }
    if (Array.isArray(out.cells)) {
      out.cells = out.cells.map(function (cell) { return cloneAndQueueObj(cell); });
    }
    if (Array.isArray(out.facts)) {
      out.facts = out.facts.map(function (fact) { return cloneAndQueueObj(fact); });
    }
    if (Array.isArray(out.problems)) {
      out.problems = out.problems.map(function (prob) { return cloneAndQueueObj(prob); });
    }
    if (Array.isArray(out.workedExamples)) {
      out.workedExamples = out.workedExamples.map(function (ex) {
        return ex && typeof ex === 'object' ? cloneAndQueueObj(ex) : ex;
      });
    }
    if (Array.isArray(out.cards)) {
      out.cards = out.cards.map(function (card) { return cloneAndQueueObj(card); });
    }
    if (Array.isArray(out.items)) {
      out.items = out.items.map(function (it) { return cloneAndQueueObj(it); });
    }
    if (Array.isArray(out.pool)) {
      out.pool = out.pool.map(function (it) { return cloneAndQueueObj(it); });
    }
    if (Array.isArray(out.symbols)) {
      out.symbols = out.symbols.map(function (it) { return cloneAndQueueObj(it); });
    }
    if (Array.isArray(out.ranItems)) {
      out.ranItems = out.ranItems.map(function (it) { return cloneAndQueueObj(it); });
    }
    if (Array.isArray(out.words)) {
      out.words = out.words.map(function (it) { return cloneAndQueueObj(it, it && it.word); });
    }
    if (Array.isArray(out.entries)) {
      out.entries = out.entries.map(function (it) { return cloneAndQueueObj(it, it && it.word); });
    }
    if (Array.isArray(out.matchWords)) {
      out.matchWords = out.matchWords.map(function (it) { return cloneAndQueueObj(it, it && it.word); });
    }
    if (Array.isArray(out.folders)) {
      out.folders = out.folders.map(function (f) { return cloneAndQueueObj(f, f && f.name); });
    }
    if (Array.isArray(out.categories)) {
      out.categories = out.categories.map(function (c) { return cloneAndQueueObj(c, c && c.label); });
    }
    if (out.images && typeof out.images === 'object') {
      if (Array.isArray(out.images)) {
        out.images = out.images.map(function (entry, idx) {
          if (typeof entry === 'string' && needsWordRasterization(entry)) {
            var slot = entry;
            queueRaster(entry, function (pngUri) { out.images[idx] = pngUri; });
            return slot;
          }
          return cloneAndQueueObj(entry);
        });
      } else {
        var imgMap = Object.assign({}, out.images);
        Object.keys(imgMap).forEach(function (key) {
          var val = imgMap[key];
          if (typeof val === 'string' && needsWordRasterization(val)) {
            queueRaster(val, function (pngUri) {
              imgMap[key] = pngUri;
              wordUriMap[String(key).toLowerCase()] = pngUri;
            });
          } else if (typeof val === 'string' && isRasterDataUri(val)) {
            wordUriMap[String(key).toLowerCase()] = val;
          }
        });
        out.images = imgMap;
      }
    }
    if (Array.isArray(out.sections)) {
      out.sections = out.sections.map(function (sec) {
        if (!sec || typeof sec !== 'object') return sec;
        var sClone = Object.assign({}, sec);
        if (Array.isArray(sClone.items)) {
          sClone.items = sClone.items.map(function (it) {
            if (!it || typeof it !== 'object') return it;
            var iClone = Object.assign({}, it);
            if (!iClone.pictureUri && typeof model.pictureFor === 'function' && iClone.word) {
              var fromFn = '';
              try { fromFn = extractImageUri(model.pictureFor(iClone.word)); } catch (_) { fromFn = ''; }
              if (fromFn) iClone.pictureUri = fromFn;
            }
            if (typeof model.pictureFor === 'function') {
              var queueWord = function (w) {
                var cleanW = String(w || '').trim();
                var lowW = cleanW.toLowerCase();
                if (!cleanW || Object.prototype.hasOwnProperty.call(wordUriMap, lowW)) return;
                var wUri = '';
                try { wUri = extractImageUri(model.pictureFor(cleanW)); } catch (_) { wUri = ''; }
                if (wUri && needsWordRasterization(wUri)) {
                  queueRaster(wUri, function (pngUri) { wordUriMap[lowW] = pngUri; });
                } else if (wUri && isRasterDataUri(wUri)) {
                  wordUriMap[lowW] = wUri;
                }
              };
              if (sec.activity === 'rhyming' && Array.isArray(iClone.choices)) {
                iClone.choices.forEach(function (c) { queueWord(choiceText(c)); });
              } else if (sec.activity === 'sound_sort' && Array.isArray(iClone.chips)) {
                iClone.chips.forEach(function (c) { queueWord(choiceText(c)); });
              } else if (sec.activity === 'sentence_match') {
                (Array.isArray(iClone.choices) ? iClone.choices : []).forEach(function (c) { queueWord(choiceText(c)); });
                (Array.isArray(iClone.sequence) ? iClone.sequence : []).forEach(function (c) { queueWord(choiceText(c)); });
                (Array.isArray(iClone.extras) ? iClone.extras : []).forEach(function (c) { queueWord(choiceText(c)); });
              }
            }
            return cloneAndQueueObj(iClone, iClone.word);
          });
        }
        if (Array.isArray(sClone.cards)) {
          sClone.cards = sClone.cards.map(function (c) { return cloneAndQueueObj(c); });
        }
        if (Array.isArray(sClone.questions)) {
          sClone.questions = sClone.questions.map(function (q) { return cloneAndQueueObj(q); });
        }
        if (Array.isArray(sClone.problems)) {
          sClone.problems = sClone.problems.map(function (pr) { return cloneAndQueueObj(pr); });
        }
        if (Array.isArray(sClone.rows)) {
          sClone.rows = sClone.rows.map(function (row) {
            if (!Array.isArray(row)) return row && typeof row === 'object' ? cloneAndQueueObj(row) : row;
            return row.map(function (cell) { return cell && typeof cell === 'object' ? cloneAndQueueObj(cell) : cell; });
          });
        }
        sClone = cloneAndQueueObj(sClone);
        if (sClone.first && typeof sClone.first === 'object') {
          sClone.first = cloneAndQueueObj(sClone.first);
        }
        if (sClone.then && typeof sClone.then === 'object') {
          sClone.then = cloneAndQueueObj(sClone.then);
        }
        return sClone;
      });
    }

    if (typeof model.pictureFor === 'function') {
      var origPictureFor = model.pictureFor;
      out.pictureFor = function (word) {
        var key = String(word == null ? '' : word).toLowerCase();
        if (Object.prototype.hasOwnProperty.call(wordUriMap, key)) return wordUriMap[key];
        return origPictureFor(word);
      };
    }

    if (!jobs.length) return Promise.resolve(out);
    return Promise.all(jobs).then(function () { return out; });
  }

  function buildContentTypesXml(imgReg) {
    var mediaDefaults = '';
    if (imgReg && imgReg.hasExt('png')) {
      mediaDefaults += '  <Default Extension="png" ContentType="image/png"/>\n';
    }
    if (imgReg && imgReg.hasExt('jpg')) {
      mediaDefaults += '  <Default Extension="jpg" ContentType="image/jpeg"/>\n';
      mediaDefaults += '  <Default Extension="jpeg" ContentType="image/jpeg"/>\n';
    }
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<Types xmlns="' + NS_CT + '">\n'
      + '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n'
      + '  <Default Extension="xml" ContentType="application/xml"/>\n'
      + mediaDefaults
      + '  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>\n'
      + '  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>\n'
      + '</Types>\n';
  }

  function buildPackageRelsXml() {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<Relationships xmlns="' + NS_PKG_REL + '">\n'
      + '  <Relationship Id="rId1" Type="' + NS_REL_DOC + '" Target="word/document.xml"/>\n'
      + '</Relationships>\n';
  }

  function buildDocumentRelsXml(imgReg) {
    var imgRels = '';
    if (imgReg) {
      imgReg.list().forEach(function (im) {
        imgRels += '  <Relationship Id="' + im.rId + '" Type="' + NS_REL_IMAGE + '" Target="' + im.target + '"/>\n';
      });
    }
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<Relationships xmlns="' + NS_PKG_REL + '">\n'
      + '  <Relationship Id="rId1" Type="' + NS_REL_STYLES + '" Target="styles.xml"/>\n'
      + imgRels
      + '</Relationships>\n';
  }

  function buildOmmlEquationXml(expr) {
    var clean = xmlClean(String(expr == null ? '' : expr).replace(/\s+/g, ' ').trim());
    if (!clean) return '';
    var parts = clean.split(/(\b\d+\s*\/\s*\d+\b)/g);
    var inner = '';
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (!seg) continue;
      var fracMatch = /^(\d+)\s*\/\s*(\d+)$/.exec(seg.trim());
      if (fracMatch) {
        inner += '<m:f><m:num><m:r><m:t>' + xmlEsc(fracMatch[1]) + '</m:t></m:r></m:num><m:den><m:r><m:t>' + xmlEsc(fracMatch[2]) + '</m:t></m:r></m:den></m:f>';
      } else {
        inner += '<m:r><m:t xml:space="preserve">' + xmlEsc(seg) + '</m:t></m:r>';
      }
    }
    return '<m:oMath>' + inner + '</m:oMath>';
  }

  function unboxTablesToParagraphs(xml) {
    var out = String(xml || '');
    var prev;
    var guard = 0;
    while (/<w:tbl\b/.test(out) && guard < 12) {
      prev = out;
      out = out.replace(/<w:tbl\b[^>]*>([\s\S]*?)<\/w:tbl>/g, function (_, tblInner) {
        var paras = [];
        tblInner.replace(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/g, function (pMatch) {
          var hasText = /<w:t\b[^>]*>[^<]+<\/w:t>|<m:oMath\b|<w:br\b/.test(pMatch);
          if (hasText) paras.push(pMatch);
          return pMatch;
        });
        return paras.join('\n');
      });
      if (out === prev) break;
      guard++;
    }
    return out;
  }

  function flattenMultiColumnTables(xml) {
    return String(xml || '').replace(/<w:tbl\b[^>]*>[\s\S]*?<\/w:tbl>/g, function (tblMatch) {
      var cols = tblMatch.match(/<w:gridCol\b/g);
      if (!cols || cols.length <= 1) return tblMatch;
      return unboxTablesToParagraphs(tblMatch);
    });
  }

  function transformLargePrintAphBody(bodyXml) {
    var xml = flattenMultiColumnTables(bodyXml);
    xml = xml.replace(/<w:rPr>([\s\S]*?)<\/w:rPr>/g, function (_, inner) {
      var hasItal = /<w:i(?:\s+[^>]*)?\/>|<w:iCs(?:\s+[^>]*)?\/>/.test(inner);
      var cleaned = inner.replace(/<w:i(?:\s+[^>]*)?\/>/g, '').replace(/<w:iCs(?:\s+[^>]*)?\/>/g, '');
      if (hasItal) {
        if (!/<w:b(?:\s+[^>]*)?\/>/.test(cleaned)) cleaned = '<w:b/>' + cleaned;
        if (!/<w:bCs(?:\s+[^>]*)?\/>/.test(cleaned)) cleaned = cleaned.replace('<w:b/>', '<w:b/><w:bCs/>');
      }
      cleaned = cleaned.replace(/<w:color\s+w:val="[^"]*"\/>/g, '<w:color w:val="000000"/>');
      return '<w:rPr>' + cleaned + '</w:rPr>';
    });
    xml = xml.replace(/<w:shd\s+[^>]*\/>/g, '<w:shd w:val="clear" w:color="auto" w:fill="FFFFFF"/>');
    return xml;
  }

  function transformBraillePrepBody(bodyXml) {
    var xml = String(bodyXml || '');
    xml = xml.replace(/<w:drawing>[\s\S]*?<\/w:drawing>/g, function (drawMatch) {
      var dm = /descr="([^"]*)"/.exec(drawMatch) || /name="([^"]*)"/.exec(drawMatch);
      var desc = (dm && dm[1] ? dm[1] : 'Visual graphic').trim() || 'Visual graphic';
      return '<w:t xml:space="preserve">[Graphic description: ' + desc + ']</w:t>';
    });
    xml = unboxTablesToParagraphs(xml);
    xml = xml.replace(/<w:pBdr>[\s\S]*?<\/w:pBdr>/g, '');
    xml = xml.replace(/<w:shd\s+[^>]*\/>/g, '');
    xml = xml.replace(/<w:pStyle\s+w:val="Title"\/>/g, '<w:pStyle w:val="Heading1"/>');
    xml = xml.replace(/<w:pStyle\s+w:val="(?:Subtitle|Directions)"\/>/g, '<w:pStyle w:val="Normal"/>');
    xml = xml.replace(/<w:color\s+w:val="[^"]*"\/>/g, '<w:color w:val="000000"/>');
    xml = xml.replace(/<w:p>([\s\S]*?)<\/w:p>/g, function (full, inner) {
      if (/<w:pStyle\b/.test(inner)) return full;
      if (/<w:pPr>/.test(inner)) {
        return '<w:p>' + inner.replace('<w:pPr>', '<w:pPr><w:pStyle w:val="Normal"/>') + '</w:p>';
      }
      return '<w:p><w:pPr><w:pStyle w:val="Normal"/></w:pPr>' + inner + '</w:p>';
    });
    return xml;
  }

  function buildDocumentXml(bodyXml, marginTw, pageSize, isRtl) {
    var m = Math.round(marginTw || 1008);
    var pg = pageSize && pageSize.width && pageSize.height ? pageSize : PAGE_SIZES.letter;
    var normalizedBody = String(bodyXml || '').replace(/(<\/w:tbl>)(\s*)(<w:tbl\b)/g, '$1\n<w:p><w:pPr><w:spacing w:before="40" w:after="40"/></w:pPr></w:p>\n$3');
    var trimmedBody = normalizedBody.trim();
    if (!trimmedBody || /<\/w:tbl>\s*$/.test(trimmedBody)) {
      normalizedBody = normalizedBody + '\n<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>';
    }
    var hasOmml = /<m:oMath\b/.test(normalizedBody);
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<w:document xmlns:w="' + NS_W + '" xmlns:r="' + NS_R + '" xmlns:wp="' + NS_WP + '" xmlns:a="' + NS_A + '" xmlns:pic="' + NS_PIC + '" xmlns:m="' + NS_M + '">\n'
      + '  <w:body>\n'
      + normalizedBody + '\n'
      + '    <w:sectPr>\n'
      + '      <w:pgSz w:w="' + Math.round(pg.width) + '" w:h="' + Math.round(pg.height) + '"/>\n'
      + '      <w:pgMar w:top="' + m + '" w:right="' + m + '" w:bottom="' + m + '" w:left="' + m + '" w:header="720" w:footer="720" w:gutter="0"/>\n'
      + (isRtl ? '      <w:bidi/>\n' : '')
      + '    </w:sectPr>\n'
      + '  </w:body>\n'
      + '</w:document>\n';
  }

  function packageDocx(bodyXml, d, filename, opts, imgReg, pageCfg) {
    var zipLib = resolveZipLib(opts);
    var zip = zipLib.create();
    var optD = (opts && opts.density) ? resolveDensity(opts.density) : null;
    var effD = (d && (d.name === 'largePrintAPH' || d.name === 'braillePrep'))
      ? d
      : ((optD && (optD.name === 'largePrintAPH' || optD.name === 'braillePrep')) ? optD : d);
    var pg = (pageCfg && pageCfg.pageSize) || resolvePageSize(null, opts);
    var explicitFont = opts && (opts.fontFamily || opts.font);
    var fontFamily = (effD && effD.name === 'largePrintAPH' && !explicitFont)
      ? 'Atkinson Hyperlegible'
      : ((pageCfg && pageCfg.fontFamily) || resolveFontFamily(null, opts, effD));
    var sectRtl = !!(pageCfg && pageCfg.isRtl);
    var finalBody = bodyXml;
    var effectiveImgReg = imgReg;
    if (effD && effD.name === 'largePrintAPH') {
      finalBody = transformLargePrintAphBody(finalBody);
    } else if (effD && effD.name === 'braillePrep') {
      finalBody = transformBraillePrepBody(finalBody);
      effectiveImgReg = null;
    }
    zip.add('[Content_Types].xml', buildContentTypesXml(effectiveImgReg));
    zip.add('_rels/.rels', buildPackageRelsXml());
    zip.add('word/_rels/document.xml.rels', buildDocumentRelsXml(effectiveImgReg));
    zip.add('word/styles.xml', buildStylesXml(effD, fontFamily));
    zip.add('word/document.xml', buildDocumentXml(finalBody, effD.margin, pg, sectRtl));
    if (effectiveImgReg) {
      effectiveImgReg.list().forEach(function (im) {
        zip.add(im.zipPath, im.bytes);
      });
    }
    var parts = zip.finish();
    var bytes = concatUint8(parts);
    return {
      parts: parts,
      bytes: bytes,
      size: bytes.length,
      filename: filename,
      mime: DOCX_MIME
    };
  }

  // ---------------------------------------------------------------------------
  // 1. Word Sounds Activity Worksheet (.docx)
  // ---------------------------------------------------------------------------
  function buildSoundSortBoardsFromItems(items) {
    var byCat = Object.create(null);
    var order = [];
    (items || []).forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      var mode = it.mode === 'last' ? 'last' : 'first';
      var snd = String(it.sound || (it.word ? it.word.charAt(0) : 's'));
      var key = mode + '|' + snd.toLowerCase();
      if (!byCat[key]) {
        byCat[key] = { key: key, mode: mode, sound: snd, anchor: String(it.word || ''), members: [], distractors: [] };
        order.push(key);
      }
      var cat = byCat[key];
      (Array.isArray(it.chips) ? it.chips : []).forEach(function (ch) {
        var txt = typeof ch === 'string' ? ch : String((ch && ch.text) || '');
        if (!txt) return;
        var bucket = (typeof ch === 'object' && ch && ch.member === false) ? cat.distractors : cat.members;
        if (bucket.indexOf(txt) < 0) bucket.push(txt);
      });
      if (!cat.members.length && it.word) cat.members.push(String(it.word));
    });
    var boards = [];
    if (order.length === 1) {
      var sole = byCat[order[0]];
      var prep = sole.mode === 'last' ? 'Ends with ' : 'Starts with ';
      var neg = sole.mode === 'last' ? 'Does not end with ' : 'Does not start with ';
      boards.push({
        columns: [
          { heading: prep + soundLabel(sole.sound) + (sole.anchor ? ' (like ' + sole.anchor + ')' : ''), words: sole.members.slice() },
          { heading: neg + soundLabel(sole.sound), words: sole.distractors.slice() }
        ],
        bank: sole.members.concat(sole.distractors)
      });
    } else {
      for (var i = 0; i < order.length;) {
        var rem = order.length - i;
        var take = rem === 4 ? 2 : Math.min(3, rem);
        var slice = order.slice(i, i + take);
        var cols = [];
        var bank = [];
        var seen = Object.create(null);
        slice.forEach(function (k) {
          var c = byCat[k];
          var prep2 = c.mode === 'last' ? 'Ends with ' : 'Starts with ';
          var ws = c.members.length ? c.members.slice() : (c.anchor ? [c.anchor] : []);
          cols.push({ heading: prep2 + soundLabel(c.sound) + (c.anchor ? ' (like ' + c.anchor + ')' : ''), words: ws });
          ws.forEach(function (w) {
            var lw = w.toLowerCase();
            if (!seen[lw]) { seen[lw] = true; bank.push(w); }
          });
        });
        boards.push({ columns: cols, bank: bank });
        i += take;
      }
    }
    return boards;
  }

  function wsKeyLine(act, it) {
    var word = String(it.word || '');
    if (act === 'mapping') {
      var g = Array.isArray(it.graphemes) && it.graphemes.length ? it.graphemes.join(' \u00b7 ') : word;
      var sc = Number(it.soundCount) || (Array.isArray(it.phonemes) && it.phonemes.length) || word.length || 1;
      return word + ' \u2014 ' + g + ' (' + sc + ' ' + (sc === 1 ? 'sound' : 'sounds') + ')';
    }
    if (act === 'missing_letter') return word + ' \u2014 missing letter: ' + String(it.correctLetter || '');
    if (act === 'word_scramble') return word + (Array.isArray(it.tiles) && it.tiles.length ? ' (tiles: ' + it.tiles.join(', ') + ')' : '');
    if (act === 'counting') {
      var ans = String(it.answer || (Array.isArray(it.phonemes) ? it.phonemes.length : ''));
      var ph = Array.isArray(it.phonemes) && it.phonemes.length ? ' (' + it.phonemes.map(soundLabel).join(' ') + ')' : '';
      return word + ' \u2014 ' + ans + ' ' + (ans === '1' ? 'sound' : 'sounds') + ph;
    }
    if (act === 'isolation') return word + ' \u2014 ' + String(it.positionName || 'target') + ' sound: ' + soundLabel(it.correctSound || '');
    if (act === 'segmentation') {
      var sList = Array.isArray(it.sounds) ? it.sounds : (Array.isArray(it.phonemes) ? it.phonemes : []);
      var cnt = Number(it.slotCount) || sList.length || 1;
      return word + ' \u2014 ' + sList.map(soundLabel).join(' \u00b7 ') + ' (' + cnt + ' ' + (cnt === 1 ? 'sound' : 'sounds') + ')';
    }
    if (act === 'blending') return word + ' \u2014 Say: ' + (Array.isArray(it.sounds) ? it.sounds.map(soundLabel).join(' \u00b7 ') : word);
    if (act === 'rhyming') return word + ' \u2014 rhymes with: ' + String(it.answer || '');
    if (act === 'word_families') {
      var rime = String(it.rime || '');
      var mems = Array.isArray(it.members) && it.members.length
        ? it.members
        : (Array.isArray(it.chips) ? it.chips.filter(function (c) { return c && c.member; }).map(function (c) { return c.text; }) : []);
      return '-' + rime + ' family (like ' + word + ') \u2014 ' + (mems.length ? mems.join(', ') : 'any real word ending in -' + rime);
    }
    if (act === 'letter_tracing') {
      var parts = Array.isArray(it.parts) && it.parts.length ? it.parts.map(function (p) { return p.letter; }).join(' / ') : String(it.letter || word.charAt(0));
      return parts + ' (for ' + word + ') \u2014 Practice only';
    }
    if (act === 'orthography' || act === 'spelling_bee') {
      var oc = Number(it.soundCount) || (Array.isArray(it.phonemes) ? it.phonemes.length : word.length) || 1;
      var oph = Array.isArray(it.phonemes) && it.phonemes.length ? ': ' + it.phonemes.map(soundLabel).join(' ') : '';
      return 'Read aloud: "' + word + '" \u2014 Spelling: ' + word + ' (' + oc + ' ' + (oc === 1 ? 'sound' : 'sounds') + oph + ')';
    }
    if (act === 'syllable_counting') {
      var syls = Array.isArray(it.syllables) ? it.syllables : [];
      var sylN = Number(it.count) || syls.length || 1;
      return word + ' \u2014 ' + sylN + ' ' + (sylN === 1 ? 'syllable' : 'syllables') + (syls.length ? ' (' + syls.join(' \u00b7 ') + ')' : '');
    }
    if (act === 'syllable_blending') return word + ' \u2014 Say: ' + (Array.isArray(it.syllables) ? it.syllables.join(' \u00b7 ') : word);
    if (act === 'manipulation') return String(it.answer || word) + (it.prompt ? ' \u2014 Prompt: ' + it.prompt : '');
    if (act === 'decoding') return word;
    if (act === 'read_sentence') return String(it.answer || word) + ' \u2014 "' + String(it.before || '') + String(it.answer || word) + String(it.after || '') + '"';
    if (act === 'read_passage') return String(it.answer || word) + ' (Fluency reading check)';
    if (act === 'sentence_match') {
      var smSent = String(it.sentence || it.prompt || (it.item && it.item.sentence) || word);
      var smSeq = Array.isArray(it.sequence) && it.sequence.length
        ? it.sequence.map(function (w, i) { return (i + 1) + '. ' + choiceText(w); }).join(', ')
        : String(it.answer || '');
      return smSent + (smSeq ? ' \u2014 Order: ' + smSeq : '');
    }
    return String(it.answer || word || it.prompt || '');
  }

  function wsReadAloudLine(act, it) {
    var word = String((it && it.word) || '');
    if (act === 'blending') {
      var bSounds = Array.isArray(it.sounds) && it.sounds.length
        ? it.sounds.map(function (s) { return soundLabel(choiceText(s)); }).join(' \u00b7 ')
        : word;
      return 'Say sounds: ' + bSounds + (word ? '  (word: ' + word + ')' : '');
    }
    if (act === 'syllable_blending') {
      var sbParts = Array.isArray(it.syllables) && it.syllables.length
        ? it.syllables.map(choiceText).join(' \u00b7 ')
        : word;
      return 'Say parts: ' + sbParts + (word ? '  (word: ' + word + ')' : '');
    }
    if (act === 'isolation') {
      return 'Say word: "' + word + '" (ask for ' + String(it.positionName || 'target') + ' sound)';
    }
    if (act === 'orthography' || act === 'spelling_bee') {
      return 'Read aloud for spelling: "' + word + '"';
    }
    if (act === 'mapping') {
      return 'Say word for sound boxes: "' + word + '"';
    }
    return 'Say word: "' + word + '"';
  }

  function buildWordSoundsDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density);
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var title = String(o.title || m.title || 'Word Sounds Activity Worksheet').trim() || 'Word Sounds Activity Worksheet';
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || '')).trim();
    var headerFields = o.headerFields || m.headerFields || {};
    var isWsCheck = isCheckModeDocx(m, o);
    var answerKeyOn = o.answerKeyOn !== undefined ? !!o.answerKeyOn
      : (o.answerKey !== undefined ? !!o.answerKey : (m.answerKeyOn !== undefined ? !!m.answerKeyOn : true));
    var hintsOn = isWsCheck ? false : (o.hintsOn !== undefined ? !!o.hintsOn
      : (o.hints !== undefined ? !!o.hints : (m.hintsOn !== undefined ? !!m.hintsOn : true)));
    var showListeningWords = o.showListeningWords !== undefined ? !!o.showListeningWords
      : (o.listeningWords !== undefined ? !!o.listeningWords
        : (m.showListeningWords !== undefined ? !!m.showListeningWords : false));
    var teacherReadAloud = o.teacherReadAloud !== undefined ? !!o.teacherReadAloud
      : (m.teacherReadAloud !== undefined ? !!m.teacherReadAloud : true);
    var formatWordFn = typeof o.formatWord === 'function' ? o.formatWord
      : (typeof m.formatWord === 'function' ? m.formatWord : null);
    var syllablesExplicit = o.syllablesOn !== undefined ? !!o.syllablesOn
      : (o.showSyllables !== undefined ? !!o.showSyllables
        : (o.syllables !== undefined ? !!o.syllables
          : (m.syllablesOn !== undefined ? !!m.syllablesOn
            : (m.showSyllables !== undefined ? !!m.showSyllables
              : (m.syllables !== undefined ? !!m.syllables : undefined)))));
    var syllablesOn = isWsCheck ? false : (syllablesExplicit !== undefined ? syllablesExplicit : !!formatWordFn);
    var syllablesSrc = o.syllablesSrc || o.syllableLookup || o.syllablesTable
      || m.syllablesSrc || m.syllableLookup || m.syllablesTable
      || (root && root.AlloModules && root.AlloModules.SyllableTableEn) || null;
    var fmtWord = function (txt, allowSyl) {
      return formatSyllableText(txt, syllablesOn && allowSyl !== false, syllablesSrc, formatWordFn, 'en');
    };
    var picturesEnabled = o.picturesOn !== undefined ? !!o.picturesOn
      : (m.picturesOn !== undefined ? !!m.picturesOn : true);
    var hiddenSections = o.hiddenSections || m.hiddenSections || null;
    var sectionOverrides = o.sectionOverrides || m.sectionOverrides || null;
    var rawSections = Array.isArray(m.sections) ? m.sections : [];
    var imgReg = createImageRegistry();
    var attemptedPictureInput = false;

    function resolveWsWordImage(word) {
      if (!picturesEnabled || !word) return '';
      var wStr = String(word).trim();
      if (!wStr) return '';
      if (typeof m.pictureFor === 'function') {
        attemptedPictureInput = true;
        try {
          var fromFn = extractImageUri(m.pictureFor(wStr));
          if (fromFn) return fromFn;
        } catch (_) {}
      }
      if (m.images && typeof m.images === 'object' && !Array.isArray(m.images)) {
        var fromMap = extractImageUri(m.images[wStr] || m.images[wStr.toLowerCase()]);
        if (fromMap) {
          attemptedPictureInput = true;
          return fromMap;
        }
      }
      return '';
    }

    function resolveWsItemImage(it) {
      if (!picturesEnabled || !it || typeof it !== 'object') return '';
      var direct = extractImageUri(it.pictureUri || it.imgUri || it.uri || it.picture);
      if (direct) {
        attemptedPictureInput = true;
        return direct;
      }
      if (it.word) return resolveWsWordImage(it.word);
      return '';
    }

    function wsLead(numRun, drawXml, runs) {
      if (!drawXml) return [numRun].concat(runs);
      return [numRun, drawingRunXml(drawXml), rXml('  ', { sz: d.bodyHp })].concat(runs);
    }

    var body = [];
    body.push(buildWorksheetHeaderXml(title, subtitle, headerFields, d, contentW, false));
    var wsBiLang = resolveBilingualLang(m, o);
    if (wsBiLang) {
      body.push(buildBilingualDirectionsBoxXml(wsBiLang, 'word_sounds', d, contentW));
    }
    var wsGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
    if (wsGlossXml) body.push(wsGlossXml);
    var rawWsEx = (!isCheckModeDocx(m, o) && Array.isArray(o.workedExamples || m.workedExamples))
      ? (o.workedExamples || m.workedExamples) : [];
    var wsExamples = rawWsEx.map(function (ex) {
      if (typeof ex === 'string') return { label: 'Example', text: ex.replace(/\s+/g, ' ').trim() };
      if (!ex || typeof ex !== 'object') return null;
      var txt = String(ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
      if (!txt) return null;
      return { label: String(ex.label || 'Example').replace(/\s+/g, ' ').trim(), text: txt };
    }).filter(Boolean).slice(0, 3);
    if (wsExamples.length) {
      var wsExParas = [
        pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 35, keepNext: true })
      ];
      wsExamples.forEach(function (ex) {
        wsExParas.push(pXml([
          rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' }),
          rXml(ex.text, { sz: d.smallHp, color: '222222' })
        ], { before: 15, after: 25, indentLeft: 180, hanging: 180 }));
      });
      body.push(shadedBoxXml(wsExParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 60, padH: 95, cantSplit: true }));
    }

    var keySections = [];
    var readAloudSections = [];
    var renderedAnySection = false;

    rawSections.forEach(function (sec, sIdx) {
      if (!sec || typeof sec !== 'object' || sec.hidden) return;
      var act = String(sec.activity || 'custom');
      if (isPartHidden(hiddenSections, [act, sec.id, String(sIdx)])) return;
      var visibleItems = (Array.isArray(sec.items) ? sec.items : []).filter(function (it) { return it && !it.hidden; });
      if (!visibleItems.length && !(act === 'sound_sort' && Array.isArray(sec.boards) && sec.boards.length)) return;

      renderedAnySection = true;
      var allowSyl = !WS_NO_SYLLABLES[act];
      var secLabel = overrideHeading(sectionOverrides, [act, sec.id, String(sIdx)], String(sec.label || act.replace(/_/g, ' ')));
      var secDir = overrideDirections(sectionOverrides, [act, sec.id, String(sIdx)], String(sec.directions || ''));
      body.push(sectionHeadXml(secLabel, secDir, d, false));

      if (act === 'sound_sort') {
        var chipPicByWord = Object.create(null);
        visibleItems.forEach(function (it) {
          (Array.isArray(it.chips) ? it.chips : []).forEach(function (ch) {
            if (ch && typeof ch === 'object') {
              var cTxt = choiceText(ch).trim();
              var cUri = extractImageUri(ch.pictureUri || ch.imgUri || ch.uri || ch.picture);
              if (cTxt && cUri) {
                attemptedPictureInput = true;
                chipPicByWord[cTxt.toLowerCase()] = cUri;
              }
            }
          });
        });
        var boards = Array.isArray(sec.boards) && sec.boards.length ? sec.boards : buildSoundSortBoardsFromItems(visibleItems);
        var sortKeyLines = [];
        boards.forEach(function (b) {
          var bankWords = Array.isArray(b.bank) ? b.bank : [];
          if (bankWords.length) {
            var bankRuns = [rXml('Word Bank:  ', { bold: true, sz: d.bodyHp })];
            bankWords.forEach(function (bw, bwi) {
              if (bwi > 0) bankRuns.push(rXml('   \u2022   ', { bold: true, sz: d.bodyHp }));
              var bwStr = choiceText(bw);
              var bwObjUri = (bw && typeof bw === 'object') ? extractImageUri(bw.pictureUri || bw.imgUri || bw.uri || bw.picture) : '';
              var bwUri = bwObjUri || chipPicByWord[bwStr.toLowerCase()] || (b.bankPictures && extractImageUri(b.bankPictures[bwStr] || b.bankPictures[bwStr.toLowerCase()])) || resolveWsWordImage(bwStr);
              var bwDraw = (picturesEnabled && bwUri) ? imgReg.addImage(bwUri, 0.35, 0.35, bwStr) : null;
              if (bwDraw) {
                bankRuns.push(drawingRunXml(bwDraw));
                bankRuns.push(rXml(' ', { sz: d.bodyHp }));
              }
              bankRuns.push(rXml(fmtWord(bwStr, true), { bold: true, sz: d.bodyHp }));
            });
            body.push(shadedBoxXml(
              pXml(bankRuns, { before: 20, after: 20 }),
              contentW,
              d,
              { shade: 'F3F4F6', borderSz: 8 }
            ));
            body.push(pXml('', { before: 40, after: 40 }));
          }
          var cols = Array.isArray(b.columns) && b.columns.length ? b.columns : [{ heading: 'Group 1', words: [] }, { heading: 'Group 2', words: [] }];
          var colCount = cols.length;
          var colW = Math.floor(contentW / colCount);
          var widths = cols.map(function (_, ci) { return ci === colCount - 1 ? contentW - colW * (colCount - 1) : colW; });
          var headCells = cols.map(function (col, ci) {
            sortKeyLines.push(col.heading + ': ' + (col.words && col.words.length ? col.words.join(', ') : '(none)'));
            return cellXml(
              pXml([rXml(col.heading, { bold: true, sz: d.bodyHp })], { before: 30, after: 30, align: 'center' }),
              widths[ci],
              { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH }
            );
          });
          var maxRows = cols.reduce(function (mx, c) { return Math.max(mx, (c.words ? c.words.length : 0) + 1); }, 4);
          var tableRows = [rowXml(headCells, { cantSplit: true, header: true })];
          for (var ri = 0; ri < maxRows; ri++) {
            var rowCells = widths.map(function (w) {
              return cellXml(pXml('', { before: 0, after: 0 }), w, { padV: d.cellPadV, padH: d.cellPadH });
            });
            tableRows.push(rowXml(rowCells, { cantSplit: true, height: d.writeLineHeight, hRule: 'atLeast' }));
          }
          body.push(tableXml(widths, tableRows, {
            borders: 'w:val="single" w:sz="8" w:space="0" w:color="000000"',
            padV: d.cellPadV,
            padH: d.cellPadH
          }));
          body.push(pXml('', { before: 40, after: 60 }));
        });
        keySections.push({ heading: secLabel, lines: sortKeyLines });
        return;
      }

      var secKeyLines = [];
      var secReadAloudLines = [];
      var isReadAloudSec = !!WS_READ_ALOUD_ACTS[act];
      visibleItems.forEach(function (it, idx) {
        var n = idx + 1;
        var numRun = rXml(n + '.  ', { bold: true, sz: d.bodyHp });
        var isListeningAct = act === 'counting' || act === 'isolation' || act === 'segmentation'
          || act === 'syllable_counting' || act === 'blending' || act === 'syllable_blending';
        var hideItemPic = act === 'blending' || act === 'syllable_blending' || act === 'decoding' || act === 'sentence_match';
        var wsPicUri = hideItemPic ? '' : resolveWsItemImage(it);
        var isNeutralAlt = act === 'orthography' || act === 'spelling_bee'
          || act === 'mapping' || act === 'missing_letter' || act === 'word_scramble'
          || (isListeningAct && !showListeningWords);
        var wsPicAlt = (act === 'orthography' || act === 'spelling_bee')
          ? ('Word #' + n)
          : (isNeutralAlt ? ('Picture clue ' + n) : String(it.word || ('Item ' + n)));
        var itemDraw = wsPicUri ? imgReg.addImage(wsPicUri, 0.65, 0.65, wsPicAlt) : null;
        var cp = String(it.customPrompt || '').trim();
        var cpPrefix = cp ? [rXml(cp + '  ', { sz: d.bodyHp, color: '222222' })] : [];

        if (act === 'mapping') {
          var boxSpans = Array.isArray(it.spans) && it.spans.length ? it.spans
            : (Array.isArray(it.chipSpans) && it.chipSpans.length ? it.chipSpans : null);
          var boxCount = Number(it.soundCount) || (Array.isArray(it.phonemes) && it.phonemes.length) || String(it.word || '').length || 3;
          var mapLeadText = cp || (itemDraw ? 'Say the word and write each sound in a box:' : 'Listen to your teacher: write each sound in a box.');
          body.push(pXml(wsLead(numRun, itemDraw, [
            rXml(mapLeadText, { sz: d.bodyHp, color: '222222' })
          ]), { before: d.itemBefore, after: 50, keepNext: true }));
          body.push(soundBoxesTableXml(boxCount, d, contentW, boxSpans));
          if (hintsOn && Array.isArray(it.bank) && it.bank.length) {
            body.push(pXml([
              rXml('Letter bank:  ', { bold: true, sz: d.smallHp }),
              rXml(it.bank.map(function (g) { return '[ ' + choiceText(g) + ' ]'; }).join('   '), { bold: true, sz: d.bodyHp })
            ], { before: 60, after: d.itemAfter, indentLeft: 240, keepLines: true }));
          } else {
            body.push(pXml('', { before: 0, after: d.itemAfter }));
          }
        } else if (act === 'missing_letter') {
          var letters = Array.isArray(it.letters) && it.letters.length ? it.letters : String(it.word || '').split('');
          var hiddenIdx = Number.isInteger(it.hiddenIndex) ? it.hiddenIndex : (letters.length > 2 ? 1 : 0);
          var disp = letters.map(function (ch, ci) { return ci === hiddenIdx ? '___' : String(ch); }).join(' ');
          var mlPrefix = cpPrefix.length ? cpPrefix : (!itemDraw ? [rXml('Listen to your teacher:  ', { italic: true, sz: d.bodyHp, color: '222222' })] : []);
          body.push(pXml(wsLead(numRun, itemDraw, mlPrefix.concat([
            rXml(disp, { bold: true, sz: d.wordHp })
          ])), { before: d.itemBefore, after: 50, keepNext: true }));
          if (Array.isArray(it.choices) && it.choices.length) {
            body.push(pXml([
              rXml('Choices:  ', { bold: true, sz: d.smallHp }),
              rXml(it.choices.map(function (c) { return '( ' + choiceText(c) + ' )'; }).join('    '), { bold: true, sz: d.bodyHp })
            ], { before: 30, after: d.itemAfter, indentLeft: 320, keepLines: true }));
          }
        } else if (act === 'word_scramble') {
          var tiles = Array.isArray(it.tiles) && it.tiles.length ? it.tiles : String(it.word || '').split('');
          var scrLeadText = cp || (itemDraw ? 'Unscramble the letters:' : 'Listen to your teacher: unscramble the letters.');
          body.push(pXml(wsLead(numRun, itemDraw, [rXml(scrLeadText, { sz: d.bodyHp, color: '222222' })]), { before: d.itemBefore, after: 50, keepNext: true }));
          body.push(letterTilesTableXml(tiles.map(choiceText), d, contentW));
          body.push(writingLineXml(d, { dashedTop: true, indentLeft: 240, after: d.itemAfter }));
        } else if (act === 'counting') {
          var vals = Array.isArray(it.values) && it.values.length ? it.values : ['1', '2', '3', '4', '5', '6'];
          var ctRuns = showListeningWords
            ? cpPrefix.concat([rXml(fmtWord(String(it.word || ''), allowSyl), { bold: true, sz: d.wordHp })])
            : cpPrefix.concat([rXml('Listen to your teacher:', { italic: true, sz: d.bodyHp, color: '222222' })]);
          body.push(pXml(wsLead(numRun, itemDraw, ctRuns), { before: d.itemBefore, after: 50, keepNext: true }));
          body.push(pXml([
            rXml('Sounds:  ', { bold: true, sz: d.smallHp }),
            rXml(vals.map(function (v) { return '( ' + choiceText(v) + ' )'; }).join('    '), { bold: true, sz: d.bodyHp })
          ], { before: 20, after: d.itemAfter, indentLeft: 320, keepLines: true }));
        } else if (act === 'isolation') {
          var isoChoices = Array.isArray(it.choices) ? it.choices : [];
          var isoRuns = cp
            ? [rXml(cp, { bold: true, sz: d.bodyHp })]
            : (showListeningWords
              ? [
                  rXml('What is the ' + String(it.positionName || 'target') + ' sound in ', { sz: d.bodyHp }),
                  rXml(fmtWord(String(it.word || ''), allowSyl), { bold: true, sz: d.wordHp }),
                  rXml('?', { sz: d.bodyHp })
                ]
              : [
                  rXml('Listen to your teacher: What is the ' + String(it.positionName || 'target') + ' sound?', { sz: d.bodyHp })
                ]);
          body.push(pXml(wsLead(numRun, itemDraw, isoRuns), { before: d.itemBefore, after: 50, keepNext: true }));
          if (isoChoices.length) {
            body.push(pXml([
              rXml('Circle one:  ', { bold: true, sz: d.smallHp }),
              rXml(isoChoices.map(function (c) { return '( ' + soundLabel(choiceText(c)) + ' )'; }).join('    '), { bold: true, sz: d.bodyHp })
            ], { before: 20, after: d.itemAfter, indentLeft: 320, keepLines: true }));
          }
        } else if (act === 'segmentation') {
          var slotN = Math.max(1, Math.min(10, Number(it.slotCount) || (Array.isArray(it.sounds) ? it.sounds.length : 3)));
          var circles = [];
          for (var ci = 0; ci < slotN; ci++) circles.push('\u25CB');
          var segLead = showListeningWords
            ? rXml(fmtWord(String(it.word || ''), allowSyl) + '    ', { bold: true, sz: d.wordHp })
            : rXml('Listen to your teacher:    ', { italic: true, sz: d.bodyHp, color: '222222' });
          body.push(pXml(wsLead(numRun, itemDraw, cpPrefix.concat([
            segLead,
            rXml(circles.join('   '), { sz: d.wordHp })
          ])), { before: d.itemBefore, after: 40, keepNext: true }));
          body.push(writingLineXml(d, { dashedTop: true, indentLeft: 320, after: 50 }));
          if (hintsOn && Array.isArray(it.chips) && it.chips.length) {
            body.push(pXml([
              rXml('Sound bank:  ', { bold: true, sz: d.smallHp }),
              rXml(it.chips.map(function (s) { return '[ ' + soundLabel(choiceText(s)) + ' ]'; }).join('   '), { bold: true, sz: d.bodyHp })
            ], { before: 20, after: d.itemAfter, indentLeft: 320, keepLines: true }));
          }
        } else if (act === 'blending') {
          var seq = Array.isArray(it.sounds) && it.sounds.length ? it.sounds.map(function (s) { return soundLabel(choiceText(s)); }).join('  \u00b7  ') : '';
          var blRuns = showListeningWords
            ? cpPrefix.concat([rXml(seq, { bold: true, sz: d.wordHp })])
            : cpPrefix.concat([rXml('Listen to your teacher:', { italic: true, sz: d.bodyHp, color: '222222' })]);
          body.push(pXml(wsLead(numRun, null, blRuns), { before: d.itemBefore, after: 40, keepNext: true }));
          body.push(writingLineXml(d, { dashedTop: true, indentLeft: 320, after: 50 }));
          if (Array.isArray(it.choices) && it.choices.length) {
            body.push(pXml([
              rXml('Choices:  ', { bold: true, sz: d.smallHp }),
              rXml(it.choices.map(function (c) { return '( ' + fmtWord(choiceText(c), allowSyl) + ' )'; }).join('    '), { bold: true, sz: d.bodyHp })
            ], { before: 20, after: d.itemAfter, indentLeft: 320, keepLines: true }));
          }
        } else if (act === 'rhyming') {
          body.push(pXml(wsLead(numRun, itemDraw, cp
            ? [rXml(cp, { bold: true, sz: d.bodyHp })]
            : [
                rXml('Circle the word that rhymes with ', { sz: d.bodyHp }),
                rXml(fmtWord(String(it.word || ''), allowSyl), { bold: true, sz: d.wordHp }),
                rXml(':', { sz: d.bodyHp })
              ]), { before: d.itemBefore, after: 50, keepNext: true }));
          if (Array.isArray(it.choices) && it.choices.length) {
            var rhRuns = [];
            it.choices.forEach(function (c, rci) {
              if (rci > 0) rhRuns.push(rXml('    ', { sz: d.bodyHp }));
              var cText = choiceText(c);
              var cObjUri = (c && typeof c === 'object') ? extractImageUri(c.pictureUri || c.imgUri || c.uri || c.picture) : '';
              if (cObjUri) attemptedPictureInput = true;
              var cUri = cObjUri || resolveWsWordImage(cText);
              var cDraw = (picturesEnabled && cUri) ? imgReg.addImage(cUri, 0.4, 0.4, cText) : null;
              if (cDraw) {
                rhRuns.push(drawingRunXml(cDraw));
                rhRuns.push(rXml(' ', { sz: d.bodyHp }));
              }
              rhRuns.push(rXml('( ' + fmtWord(cText, allowSyl) + ' )', { bold: true, sz: d.bodyHp }));
            });
            body.push(pXml(rhRuns, { before: 20, after: d.itemAfter, indentLeft: 320, keepLines: true }));
          }
        } else if (act === 'word_families') {
          var rime = String(it.rime || '');
          body.push(pXml(wsLead(numRun, itemDraw, cp
            ? [rXml(cp, { bold: true, sz: d.bodyHp })]
            : [
                rXml('Word family: ', { sz: d.bodyHp }),
                rXml('-' + rime, { bold: true, sz: d.wordHp }),
                rXml(it.word ? '  (like ' + fmtWord(it.word, allowSyl) + ')' : '', { sz: d.bodyHp })
              ]), { before: d.itemBefore, after: 50, keepNext: true }));
          if (Array.isArray(it.chips) && it.chips.length) {
            body.push(pXml([
              rXml('Circle family words:  ', { bold: true, sz: d.smallHp }),
              rXml(it.chips.map(function (c) { return '( ' + fmtWord(choiceText(c), allowSyl) + ' )'; }).join('    '), { bold: true, sz: d.bodyHp })
            ], { before: 20, after: 60, indentLeft: 320, keepLines: true }));
          }
          body.push(pXml([
            rXml('Build words:  ', { bold: true, sz: d.smallHp }),
            rXml('_______' + rime + '      _______' + rime + '      _______' + rime, { bold: true, sz: d.wordHp - 2 })
          ], { before: 30, after: d.itemAfter, indentLeft: 320, keepLines: true }));
        } else if (act === 'letter_tracing') {
          var parts = Array.isArray(it.parts) && it.parts.length
            ? it.parts
            : [{ letter: String(it.letter || String(it.word || 'A').charAt(0) || 'A'), kind: 'letter' }];
          body.push(pXml(wsLead(numRun, itemDraw, cp
            ? [rXml(cp, { bold: true, sz: d.bodyHp })]
            : [
                rXml('Trace ', { sz: d.bodyHp }),
                rXml(parts.map(function (p) { return p.letter; }).join(' and '), { bold: true, sz: d.bodyHp }),
                rXml(it.word ? ' (for ' + it.word + ')' : '', { sz: d.bodyHp })
              ]), { before: d.itemBefore, after: 50, keepNext: true }));
          parts.forEach(function (part) {
            var ch = String(part.letter || '');
            var stripDraw = part.traceStripUri
              ? imgReg.addImage(
                  part.traceStripUri,
                  Math.min(6.3, (contentW / 1440) - 0.25),
                  d.name === 'primary' ? 1.5 : (d.name === 'compact' ? 0.95 : 1.2),
                  'Primary tracing strip for letter ' + ch
                )
              : '';
            if (stripDraw) {
              body.push(pXml([drawingRunXml(stripDraw)], {
                before: 40,
                after: part.strokeCue ? 20 : 60,
                indentLeft: 200,
                keepLines: true,
                keepNext: !!part.strokeCue
              }));
            } else {
              var guideRow = pXml([
                rXml(ch + '    ' + ch + '    ' + ch + '    ', { sz: d.traceHp, color: '999999' })
              ], {
                before: 60,
                after: part.strokeCue ? 25 : 60,
                borders: {
                  top: 'w:val="single" w:sz="8" w:space="4" w:color="000000"',
                  bottom: 'w:val="single" w:sz="10" w:space="4" w:color="000000"'
                },
                indentLeft: 240,
                keepLines: true
              });
              body.push(guideRow);
            }
            if (part.strokeCue) {
              body.push(pXml([
                rXml(String(part.strokeCue), { italic: true, sz: Math.max(16, d.smallHp - 1), color: '444444' })
              ], { before: 0, after: 55, indentLeft: 240, keepLines: true }));
            }
          });
          body.push(pXml('', { before: 0, after: d.itemAfter }));
        } else if (act === 'orthography' || act === 'spelling_bee') {
          body.push(pXml(wsLead(numRun, itemDraw, [
            rXml(cp || ('Listen to your teacher and write word #' + n + ':'), { bold: true, sz: d.bodyHp })
          ]), { before: d.itemBefore, after: 50, keepNext: true }));
          if (hintsOn) {
            var sCnt = it.lengthHint ? String(it.word || '').length : (Number(it.soundCount) || String(it.word || '').length || 3);
            body.push(soundBoxesTableXml(sCnt, d, contentW));
            if (Array.isArray(it.letterBank) && it.letterBank.length) {
              body.push(pXml([
                rXml('Letters:  ', { bold: true, sz: d.smallHp }),
                rXml(it.letterBank.map(function (l) { return '[ ' + choiceText(l) + ' ]'; }).join('   '), { bold: true, sz: d.bodyHp })
              ], { before: 40, after: 40, indentLeft: 240, keepLines: true }));
            }
          }
          body.push(writingLineXml(d, { dashedTop: true, indentLeft: 240, after: d.itemAfter }));
        } else if (act === 'syllable_counting') {
          var sVals = Array.isArray(it.values) && it.values.length ? it.values : ['1', '2', '3', '4', '5'];
          var scRuns = showListeningWords
            ? cpPrefix.concat([rXml(String(it.word || ''), { bold: true, sz: d.wordHp })])
            : cpPrefix.concat([rXml('Listen to your teacher:', { italic: true, sz: d.bodyHp, color: '222222' })]);
          body.push(pXml(wsLead(numRun, itemDraw, scRuns), { before: d.itemBefore, after: 35, keepNext: true }));
          body.push(pXml([
            rXml('Scoops:  ', { bold: true, sz: d.smallHp, color: '444444' }),
            rXml('\u25E1    \u25E1    \u25E1', { sz: d.wordHp, color: '333333' })
          ], { before: 10, after: 25, indentLeft: 320, keepNext: true }));
          body.push(pXml([
            rXml('Syllables:  ', { bold: true, sz: d.smallHp }),
            rXml(sVals.map(function (v) { return '( ' + choiceText(v) + ' )'; }).join('    '), { bold: true, sz: d.bodyHp })
          ], { before: 20, after: d.itemAfter, indentLeft: 320, keepLines: true }));
        } else if (act === 'syllable_blending') {
          var sylSeq = Array.isArray(it.syllables) ? it.syllables.map(choiceText).join('  \u00b7  ') : '';
          var sbRuns = showListeningWords
            ? cpPrefix.concat([rXml(sylSeq, { bold: true, sz: d.wordHp })])
            : cpPrefix.concat([rXml('Listen to your teacher:', { italic: true, sz: d.bodyHp, color: '222222' })]);
          body.push(pXml(wsLead(numRun, null, sbRuns), { before: d.itemBefore, after: 40, keepNext: true }));
          body.push(writingLineXml(d, { dashedTop: true, indentLeft: 320, after: 50 }));
          if (Array.isArray(it.choices) && it.choices.length) {
            body.push(pXml([
              rXml('Choices:  ', { bold: true, sz: d.smallHp }),
              rXml(it.choices.map(function (c) { return '( ' + fmtWord(choiceText(c), allowSyl) + ' )'; }).join('    '), { bold: true, sz: d.bodyHp })
            ], { before: 20, after: d.itemAfter, indentLeft: 320, keepLines: true }));
          }
        } else if (act === 'manipulation') {
          body.push(pXml(wsLead(numRun, itemDraw, [rXml(cp || String(it.prompt || it.word || ''), { bold: true, sz: d.bodyHp })]), { before: d.itemBefore, after: 40, keepNext: true }));
          body.push(writingLineXml(d, { dashedTop: true, indentLeft: 320, after: 50 }));
          if (Array.isArray(it.choices) && it.choices.length) {
            body.push(pXml([
              rXml('Choices:  ', { bold: true, sz: d.smallHp }),
              rXml(it.choices.map(function (c) { return '( ' + fmtWord(choiceText(c), allowSyl) + ' )'; }).join('    '), { bold: true, sz: d.bodyHp })
            ], { before: 20, after: d.itemAfter, indentLeft: 320, keepLines: true }));
          }
        } else if (act === 'decoding') {
          body.push(pXml(wsLead(numRun, null, cpPrefix.concat([
            rXml(fmtWord(String(it.word || ''), allowSyl), { bold: true, sz: d.wordHp }),
            rXml('      \u2610 Read aloud     \u2610 Read smoothly', { sz: d.smallHp })
          ])), { before: d.itemBefore, after: d.itemAfter, keepLines: true }));
          if (picturesEnabled && Array.isArray(it.choices) && it.choices.length) {
            var decChoiceDraws = [];
            it.choices.forEach(function (c) {
              var cUri = c && typeof c === 'object' ? extractImageUri(c.pictureUri || c.imgUri || c.uri) : '';
              if (cUri && isRasterDataUri(cUri)) {
                var cd = imgReg.addImage(cUri, 0.5, 0.5, 'Picture choice');
                if (cd) decChoiceDraws.push(cd);
              }
            });
            if (decChoiceDraws.length >= 2) {
              var decPicRuns = [];
              decChoiceDraws.forEach(function (cd, cdi) {
                if (cdi > 0) decPicRuns.push(rXml('      ', { sz: d.bodyHp }));
                decPicRuns.push(drawingRunXml(cd));
              });
              body.push(pXml(decPicRuns, { before: 0, after: d.itemAfter, indentLeft: 320, keepLines: true }));
            }
          }
        } else if (act === 'read_sentence') {
          var rsRuns = (it.customPromptNoBlank || (!it.before && !it.after && cp))
            ? [rXml(fmtWord(cp || String(it.before || ''), allowSyl), { sz: d.bodyHp })]
            : [rXml(fmtWord(String(it.before || ''), allowSyl) + '______________' + fmtWord(String(it.after || ''), allowSyl), { sz: d.bodyHp })];
          body.push(pXml(wsLead(numRun, itemDraw, rsRuns), { before: d.itemBefore, after: 40, keepNext: true }));
          var rsOpts = Array.isArray(it.options) ? it.options : (Array.isArray(it.choices) ? it.choices : []);
          if (rsOpts.length) {
            body.push(pXml([
              rXml('Choices:  ', { bold: true, sz: d.smallHp }),
              rXml(rsOpts.map(function (c) { return '( ' + fmtWord(choiceText(c), allowSyl) + ' )'; }).join('    '), { bold: true, sz: d.bodyHp })
            ], { before: 20, after: 40, indentLeft: 320, keepLines: true }));
          }
          body.push(pXml([rXml('\u2610 Read the completed sentence aloud', { sz: d.smallHp })], { before: 0, after: d.itemAfter, indentLeft: 320 }));
        } else if (act === 'read_passage') {
          var rpParas = (Array.isArray(it.lines) ? it.lines : []).map(function (ln) {
            var lineText = typeof ln === 'string'
              ? fmtWord(ln, allowSyl)
              : ((ln && (ln.before != null || ln.after != null))
                ? fmtWord(String(ln.before || ''), allowSyl) + '______________' + fmtWord(String(ln.after || ''), allowSyl)
                : fmtWord(String((ln && ln.text) || ''), allowSyl));
            return pXml([rXml(lineText, { sz: d.bodyHp })], { before: 20, after: 50 });
          });
          body.push(pXml(wsLead(numRun, itemDraw, [rXml(cp || 'Read the story:', { bold: true, sz: d.bodyHp })]), { before: d.itemBefore, after: 40, keepNext: true }));
          body.push(shadedBoxXml(rpParas.length ? rpParas : [pXml('')], contentW, d, { shade: 'FFFFFF', borderSz: 8 }));
          body.push(pXml([rXml('\u2610 1st read      \u2610 2nd read      \u2610 3rd read', { sz: d.smallHp })], { before: 50, after: 50, indentLeft: 180 }));
          var rpOpts = Array.isArray(it.options) ? it.options : [];
          if (rpOpts.length) {
            body.push(pXml([
              rXml(rpOpts.map(function (c) { return '( ' + fmtWord(choiceText(c), allowSyl) + ' )'; }).join('    '), { bold: true, sz: d.bodyHp })
            ], { before: 20, after: d.itemAfter, indentLeft: 180 }));
          } else {
            body.push(writingLineXml(d, { dashedTop: true, indentLeft: 180, after: d.itemAfter }));
          }
        } else if (act === 'sentence_match') {
          var smPrompt = cp || String(it.sentence || it.prompt || (it.item && it.item.sentence) || it.word || '');
          body.push(pXml(wsLead(numRun, null, [rXml(fmtWord(smPrompt, allowSyl), { bold: true, sz: d.bodyHp + 1 })]), {
            before: d.itemBefore,
            after: 50,
            keepNext: true
          }));
          var smRawChoices = Array.isArray(it.choices) && it.choices.length
            ? it.choices
            : (Array.isArray(it.tiles) && it.tiles.length
              ? it.tiles
              : deterministicMix((Array.isArray(it.sequence) ? it.sequence : []).concat(Array.isArray(it.extras) ? it.extras : [])));
          if (smRawChoices.length) {
            var smCols = Math.min(4, Math.max(2, smRawChoices.length));
            var smWidths = equalColWidths(contentW - 240, smCols);
            var smRows = [];
            for (var smStart = 0; smStart < smRawChoices.length; smStart += smCols) {
              var smCells = [];
              for (var smC = 0; smC < smCols; smC++) {
                var smIdx = smStart + smC;
                if (smIdx >= smRawChoices.length) {
                  smCells.push(cellXml(pXml('', { before: 0, after: 0 }), smWidths[smC], { padV: 40, padH: 50 }));
                  continue;
                }
                var smCh = smRawChoices[smIdx];
                var smLbl = choiceText(smCh);
                var smObjUri = (smCh && typeof smCh === 'object') ? extractImageUri(smCh.pictureUri || smCh.imgUri || smCh.uri || smCh.picture) : '';
                if (smObjUri) attemptedPictureInput = true;
                var smUri = smObjUri || resolveWsWordImage(smLbl);
                var smDraw = (picturesEnabled && smUri) ? imgReg.addImage(smUri, 0.6, 0.6, smLbl || ('Choice ' + (smIdx + 1))) : null;
                var smParas = [];
                if (smDraw) smParas.push(pXml([drawingRunXml(smDraw)], { before: 15, after: 25, align: 'center' }));
                if (smLbl) smParas.push(pXml([rXml(fmtWord(smLbl, allowSyl), { bold: true, sz: d.bodyHp })], { before: 10, after: 25, align: 'center' }));
                smParas.push(pXml([rXml('[ ___ ]', { bold: true, sz: d.smallHp, color: '333333' })], { before: 10, after: 15, align: 'center' }));
                smCells.push(cellXml(smParas, smWidths[smC], { vAlign: 'center', padV: 50, padH: 50 }));
              }
              smRows.push(rowXml(smCells, { cantSplit: true }));
            }
            body.push(tableXml(smWidths, smRows, {
              borders: 'w:val="single" w:sz="8" w:space="0" w:color="000000"',
              padV: 50,
              padH: 50
            }));
            body.push(pXml('', { before: 0, after: d.itemAfter }));
          } else {
            var seqLen = Math.max(1, Math.min(6, (Array.isArray(it.sequence) && it.sequence.length) || 3));
            body.push(soundBoxesTableXml(seqLen, d, contentW));
            body.push(pXml('', { before: 0, after: d.itemAfter }));
          }
        } else {
          var fallbackText = cp || String(it.prompt || it.word || '');
          body.push(pXml(wsLead(numRun, itemDraw, [rXml(fmtWord(fallbackText, allowSyl), { bold: !it.prompt && !cp, sz: (it.prompt || cp) ? d.bodyHp : d.wordHp })]), { before: d.itemBefore, after: 40, keepNext: true }));
          var fbChoices = Array.isArray(it.choices) ? it.choices : (Array.isArray(it.options) ? it.options : []);
          if (fbChoices.length) {
            body.push(pXml([
              rXml(fbChoices.map(function (c) { return '( ' + fmtWord(choiceText(c), allowSyl) + ' )'; }).join('    '), { bold: true, sz: d.bodyHp })
            ], { before: 20, after: 50, indentLeft: 320 }));
          }
          body.push(writingLineXml(d, { dashedTop: true, indentLeft: 320, after: d.itemAfter }));
        }

        secKeyLines.push(wsKeyLine(act, it));
        if (isReadAloudSec) secReadAloudLines.push(wsReadAloudLine(act, it));
      });

      keySections.push({ heading: secLabel, lines: secKeyLines });
      if (secReadAloudLines.length) {
        readAloudSections.push({ heading: secLabel, lines: secReadAloudLines });
      }
    });

    if (!renderedAnySection) {
      body.push(pXml([rXml('No worksheet items are available yet.', { italic: true, sz: d.bodyHp })], { before: 140, after: 120 }));
    }

    if (resolveSelfReflection(m, o)) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }

    var embeddedImgCount = imgReg.list().length;
    var suppressPhantomCredits = embeddedImgCount === 0 && (
      o.onlyEmbeddedCredits === true
      || m.onlyEmbeddedCredits === true
      || !picturesEnabled
      || attemptedPictureInput
      || (typeof m.computeCredits === 'function' && o.credits === undefined && m.credits === undefined)
    );
    if (!suppressPhantomCredits) {
      body.push(creditsFooterXml(resolveCredits(m, o), d));
    }
    if (answerKeyOn && keySections.length) {
      body.push(answerKeyXml('Teacher Answer Key & Read-Aloud List', keySections, d, contentW));
    } else if (!answerKeyOn && !showListeningWords && teacherReadAloud && readAloudSections.length) {
      body.push(answerKeyXml('Teacher Read-Aloud Script', readAloudSections, d, contentW));
    }

    var filename = ensureDocxFilename(o.filename, slug(title, 'word-sounds') + '-worksheet');
    return packageDocx(body.join('\n'), d, filename, o, imgReg, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 2. Vocabulary Practice Worksheet (.docx)
  // ---------------------------------------------------------------------------
  function buildMatchingTableXml(words, defs, d, contentW, isRtl, fmtWord, glossLookup) {
    if (d && d.singleColumn) {
      var lin = [];
      lin.push(pXml([rXml('Words', { bold: true, sz: d.headingHp, color: '000000', rtl: isRtl })], {
        style: 'Heading2', before: 120, after: 40, bidi: isRtl, align: isRtl ? 'right' : 'left', keepNext: true
      }));
      words.forEach(function (wItem, i) {
        if (!wItem) return;
        var rawW = String(wItem.word || '');
        var wText = typeof fmtWord === 'function' ? fmtWord(rawW) : rawW;
        lin.push(pXml([
          rXml(String(wItem.num != null ? wItem.num : (i + 1)) + '.  _____  ', { bold: true, sz: d.bodyHp, color: '000000', rtl: isRtl }),
          rXml(wText, { bold: true, sz: d.bodyHp, color: '000000', rtl: isRtl })
        ], { style: 'Normal', before: 40, after: 60, bidi: isRtl, align: isRtl ? 'right' : 'left' }));
      });
      lin.push(pXml([rXml('Definitions', { bold: true, sz: d.headingHp, color: '000000', rtl: isRtl })], {
        style: 'Heading2', before: 160, after: 40, bidi: isRtl, align: isRtl ? 'right' : 'left', keepNext: true
      }));
      defs.forEach(function (dItem, i) {
        if (!dItem) return;
        lin.push(pXml([
          rXml(String(dItem.letter || letterLabel(i)) + '.  ', { bold: true, sz: d.bodyHp, color: '000000', rtl: isRtl }),
          rXml(String(dItem.meaning || ''), { sz: d.bodyHp, color: '000000', rtl: isRtl })
        ], { style: 'Normal', before: 40, after: 60, bidi: isRtl, align: isRtl ? 'right' : 'left' }));
      });
      return lin.join('');
    }
    var leftW = Math.round(contentW * 0.42);
    var rightW = contentW - leftW;
    var maxRows = Math.max(words.length, defs.length);
    var rows = [];
    for (var i = 0; i < maxRows; i++) {
      var wItem = words[i];
      var dItem = defs[i];
      var rawW = wItem ? String(wItem.word || '') : '';
      var wText = rawW;
      if (wText && typeof fmtWord === 'function') wText = fmtWord(wText);
      var leftParas;
      if (wItem) {
        var mPairs = glossaryTermPairs(glossLookup, rawW);
        leftParas = [
          pXml([
            rXml(String(wItem.num != null ? wItem.num : (i + 1)) + '.  ', { bold: true, sz: d.bodyHp, rtl: isRtl }),
            rXml('_____  ', { sz: d.bodyHp }),
            rXml(wText, { bold: true, sz: d.bodyHp + 2, rtl: isRtl })
          ], { before: 40, after: mPairs.length ? 12 : 50, bidi: isRtl, align: isRtl ? 'right' : 'left' })
        ];
        if (mPairs.length) {
          var mSubRuns = glossaryRunsFromPairs(mPairs, d.smallHp);
          var mHasRtl = mPairs.some(function (p) { return p.rtl; });
          leftParas.push(pXml(mSubRuns, { before: 0, after: 40, indentLeft: 320, bidi: mHasRtl }));
        }
      } else {
        leftParas = pXml('', { before: 0, after: 0 });
      }
      var rightP = dItem
        ? pXml([
            rXml(String(dItem.letter || letterLabel(i)) + '.  ', { bold: true, sz: d.bodyHp, rtl: isRtl }),
            rXml(String(dItem.meaning || ''), { sz: d.bodyHp, rtl: isRtl })
          ], { before: 40, after: 50, bidi: isRtl, align: isRtl ? 'right' : 'left' })
        : pXml('', { before: 0, after: 0 });
      rows.push(rowXml([
        cellXml(leftParas, leftW, { padV: d.cellPadV, padH: d.cellPadH }),
        cellXml(rightP, rightW, { padV: d.cellPadV, padH: d.cellPadH })
      ], { cantSplit: true }));
    }
    return tableXml([leftW, rightW], rows, {
      borders: {
        top: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
        left: 'none',
        right: 'none',
        bottom: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
        insideH: 'w:val="single" w:sz="4" w:space="0" w:color="999999"',
        insideV: 'w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"'
      },
      bidiVisual: isRtl,
      padV: d.cellPadV,
      padH: d.cellPadH
    });
  }

  function buildVocabDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density);
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var title = String(o.title || m.title || 'Vocabulary Practice Worksheet').trim() || 'Vocabulary Practice Worksheet';
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || '')).trim();
    var headerFields = o.headerFields || m.headerFields || {};
    var isVocCheck = isCheckModeDocx(m, o);
    var wordBankOn = isVocCheck ? false : (o.wordBankOn !== undefined ? !!o.wordBankOn
      : (m.wordBankOn !== undefined ? !!m.wordBankOn : true));
    var answerKeyOn = o.answerKeyOn !== undefined ? !!o.answerKeyOn
      : (o.answerKey !== undefined ? !!o.answerKey : (m.answerKeyOn !== undefined ? !!m.answerKeyOn : true));
    var formatWordFn = typeof o.formatWord === 'function' ? o.formatWord
      : (typeof m.formatWord === 'function' ? m.formatWord : null);
    var syllablesExplicit = o.syllablesOn !== undefined ? !!o.syllablesOn
      : (o.showSyllables !== undefined ? !!o.showSyllables
        : (o.syllables !== undefined ? !!o.syllables
          : (m.syllablesOn !== undefined ? !!m.syllablesOn
            : (m.showSyllables !== undefined ? !!m.showSyllables
              : (m.syllables !== undefined ? !!m.syllables : undefined)))));
    var syllablesOn = isVocCheck ? false : (syllablesExplicit !== undefined ? syllablesExplicit : !!formatWordFn);
    var syllablesSrc = o.syllablesSrc || o.syllableLookup || o.syllablesTable
      || m.syllablesSrc || m.syllableLookup || m.syllablesTable
      || (root && root.AlloModules && root.AlloModules.SyllableTableEn) || null;
    var fmtVocab = function (txt) {
      return formatSyllableText(txt, syllablesOn, syllablesSrc, formatWordFn, 'en');
    };
    var hiddenParts = o.hiddenParts || m.hiddenParts || null;
    var sectionOverrides = o.sectionOverrides || m.sectionOverrides || null;

    var wordBank = Array.isArray(m.wordBank) ? m.wordBank.map(choiceText).filter(Boolean) : [];
    var matchWords = Array.isArray(m.matchWords) ? m.matchWords : [];
    var matchDefs = Array.isArray(m.matchDefs) ? m.matchDefs : [];
    var clozeItems = Array.isArray(m.clozeItems) ? m.clozeItems : [];
    var pictureItems = Array.isArray(m.pictureItems) ? m.pictureItems : [];
    var entries = Array.isArray(m.entries) ? m.entries : [];
    var imgReg = createImageRegistry();

    var body = [];
    body.push(buildWorksheetHeaderXml(title, subtitle, headerFields, d, contentW, false));
    var vocBiLang = resolveBilingualLang(m, o);
    if (vocBiLang) {
      body.push(buildBilingualDirectionsBoxXml(vocBiLang, isVocCheck ? 'vocab_check' : 'vocab', d, contentW));
    }

    // Word Bank shaded box
    if (wordBankOn && wordBank.length && !isPartHidden(hiddenParts, ['wordBank', 'word_bank', 'bank'])) {
      body.push(pXml('', { before: 60, after: 20 }));
      body.push(shadedBoxXml(
        pXml([
          rXml('Word Bank:  ', { bold: true, sz: d.bodyHp }),
          rXml(wordBank.map(fmtVocab).join('   \u2022   '), { bold: true, sz: d.bodyHp })
        ], { before: 25, after: 25 }),
        contentW,
        d,
        { shade: 'F2F2F2', borderSz: 10 }
      ));
    }

    var vocGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
    if (vocGlossXml) body.push(vocGlossXml);
    var isVocProbe = isCheckModeDocx(m, o);
    var vocGlossLookup = buildTermGlossaryLookup(m, o, 2);
    var rawVocEx = !isVocProbe && Array.isArray(o.workedExamples || m.workedExamples) ? (o.workedExamples || m.workedExamples) : [];
    var vocExamples = rawVocEx.map(function (ex) {
      if (typeof ex === 'string') return { label: 'Example', text: ex.replace(/\s+/g, ' ').trim() };
      if (!ex || typeof ex !== 'object') return null;
      var txt = String(ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
      if (!txt) return null;
      return { label: String(ex.label || 'Example').replace(/\s+/g, ' ').trim(), text: txt };
    }).filter(Boolean).slice(0, 3);
    if (vocExamples.length) {
      var vocExParas = [
        pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 35, keepNext: true })
      ];
      vocExamples.forEach(function (ex) {
        vocExParas.push(pXml([
          rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' }),
          rXml(ex.text, { sz: d.smallHp, color: '222222' })
        ], { before: 15, after: 25, indentLeft: 180, hanging: 180 }));
      });
      body.push(shadedBoxXml(vocExParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 60, padH: 95, cantSplit: true }));
    }

    var keySections = [];
    var renderedAny = false;

    // Part 1 — Matching (or Write Each Meaning fallback)
    if (!isPartHidden(hiddenParts, ['matching', 'part1'])) {
      if (matchWords.length) {
        renderedAny = true;
        var p1Head = overrideHeading(sectionOverrides, ['matching', 'part1'], 'Part 1 \u2014 Match the Word to Its Meaning');
        var p1Dir = overrideDirections(sectionOverrides, ['matching', 'part1'], 'Write the letter of the matching meaning on the line next to each word.');
        body.push(sectionHeadXml(p1Head, p1Dir, d, false));
        body.push(buildMatchingTableXml(matchWords, matchDefs, d, contentW, false, fmtVocab, vocGlossLookup));
        keySections.push({
          heading: p1Head,
          lines: matchWords.map(function (it) {
            return String(it.word || '') + ' \u2014 ' + String(it.answerLetter || '') + (it.meaning ? ' (' + it.meaning + ')' : '');
          })
        });
      } else if (entries.length) {
        renderedAny = true;
        var p1fHead = overrideHeading(sectionOverrides, ['matching', 'part1'], 'Part 1 \u2014 Write Each Meaning');
        var p1fDir = overrideDirections(sectionOverrides, ['matching', 'part1'], 'Write what each vocabulary word means on the line.');
        body.push(sectionHeadXml(p1fHead, p1fDir, d, false));
        entries.forEach(function (e, idx) {
          body.push(pXml([
            rXml((idx + 1) + '.  ', { bold: true, sz: d.bodyHp }),
            rXml(fmtVocab(String(e.word || '')), { bold: true, sz: d.wordHp - 2 })
          ], { before: d.itemBefore, after: 30, keepNext: true }));
          body.push(writingLineXml(d, { dashedTop: true, indentLeft: 320, after: d.itemAfter }));
        });
        keySections.push({
          heading: p1fHead,
          lines: entries.map(function (e) { return String(e.word || '') + ' \u2014 Teacher-checked student meaning.'; })
        });
      }
    }

    // Part 2 — Fill in the Blank
    if (!isPartHidden(hiddenParts, ['cloze', 'part2']) && clozeItems.length) {
      renderedAny = true;
      var p2Head = overrideHeading(sectionOverrides, ['cloze', 'part2'], 'Part 2 \u2014 Fill in the Blank');
      var defaultClozeDir = wordBankOn
        ? 'Choose a word from the Word Bank to complete each sentence. Write the word on the line.'
        : 'Write the vocabulary word that best completes each sentence.';
      var p2Dir = overrideDirections(sectionOverrides, ['cloze', 'part2'], defaultClozeDir);
      body.push(sectionHeadXml(p2Head, p2Dir, d, false));

      clozeItems.forEach(function (item, idx) {
        var n = item.num != null ? item.num : (idx + 1);
        var isCloze = item.hasCloze !== false && (item.before != null || item.after != null);
        var hasSentenceCloze = !isCloze && item.hasCloze !== false && typeof item.sentence === 'string' && item.sentence.trim().length > 0;
        if (isCloze) {
          body.push(pXml([
            rXml(n + '.  ', { bold: true, sz: d.bodyHp }),
            rXml(String(item.before || ''), { sz: d.bodyHp }),
            rXml('__________________', { sz: d.bodyHp }),
            rXml(String(item.after || ''), { sz: d.bodyHp })
          ], { before: d.itemBefore, after: d.itemAfter, indentLeft: 320, hanging: 320, keepLines: true }));
        } else if (hasSentenceCloze) {
          body.push(pXml([
            rXml(n + '.  ', { bold: true, sz: d.bodyHp }),
            rXml(String(item.sentence).trim(), { sz: d.bodyHp })
          ], { before: d.itemBefore, after: d.itemAfter, indentLeft: 320, hanging: 320, keepLines: true }));
        } else {
          var promptText = String(item.prompt || ('Write your own sentence using the word "' + String(item.word || '') + '":'));
          body.push(pXml([
            rXml(n + '.  ', { bold: true, sz: d.bodyHp }),
            rXml(promptText, { sz: d.bodyHp })
          ], { before: d.itemBefore, after: 40, keepNext: true }));
          body.push(writingLineXml(d, { dashedTop: true, indentLeft: 320, after: d.itemAfter }));
        }
      });

      keySections.push({
        heading: p2Head,
        lines: clozeItems.map(function (item) {
          var isCloze = item.hasCloze !== false && (item.before != null || item.after != null);
          var hasSentenceCloze = !isCloze && item.hasCloze !== false && typeof item.sentence === 'string' && item.sentence.trim().length > 0;
          if (isCloze) {
            var ans = String(item.answer || item.word || '');
            var comp = String(item.completed || (String(item.before || '') + ans + String(item.after || '')));
            return ans + ' \u2014 "' + comp + '"';
          }
          if (hasSentenceCloze) {
            var sAns = String(item.answer || item.word || '');
            var sComp = String(item.completed || String(item.sentence).replace(/_{2,}/, sAns));
            return sAns + ' \u2014 "' + sComp + '"';
          }
          return String(item.word || '') + ' \u2014 Answers will vary (sentence using "' + String(item.word || '') + '").';
        })
      });
    }

    // Part 3 — Name the Picture (embedded PNG/JPEG illustrations with clean fallback)
    if (!isPartHidden(hiddenParts, ['pictures', 'part3']) && pictureItems.length) {
      renderedAny = true;
      var p3Head = overrideHeading(sectionOverrides, ['pictures', 'part3'], 'Part 3 \u2014 Name the Picture');
      var p3Dir = overrideDirections(sectionOverrides, ['pictures', 'part3'], 'Look at each picture. Write the matching vocabulary word on the line underneath.');
      body.push(sectionHeadXml(p3Head, p3Dir, d, false));

      var colsPerRow = d.name === 'primary' ? 2 : 3;
      var colW = Math.floor(contentW / colsPerRow);
      var widths = [];
      for (var c = 0; c < colsPerRow; c++) {
        widths.push(c === colsPerRow - 1 ? contentW - colW * (colsPerRow - 1) : colW);
      }

      var gridRows = [];
      for (var start = 0; start < pictureItems.length; start += colsPerRow) {
        var rowCells = [];
        for (var col = 0; col < colsPerRow; col++) {
          var pIdx = start + col;
          if (pIdx < pictureItems.length) {
            var pItem = pictureItems[pIdx];
            var slotNum = pIdx + 1;
            var pUri = pItem ? extractImageUri(pItem.uri || pItem.imgUri || pItem.pictureUri || pItem.picture) : '';
            var pDraw = pUri ? imgReg.addImage(pUri, 1.05, 1.05, 'Picture #' + slotNum) : null;
            var midPara = pDraw
              ? pXml([drawingRunXml(pDraw)], { before: 40, after: 80, align: 'center' })
              : pXml([rXml('[ Picture #' + slotNum + ' ]', { italic: true, sz: d.smallHp, color: '555555' })], { before: 80, after: 180, align: 'center' });
            rowCells.push(cellXml([
              pXml([rXml('Picture #' + slotNum, { bold: true, sz: d.bodyHp })], { before: 30, after: pDraw ? 60 : 140, align: 'left' }),
              midPara,
              writingLineXml(d, { height: Math.round(d.writeLineHeight * 0.65), after: 40 })
            ], widths[col], { padV: d.cellPadV, padH: d.cellPadH }));
          } else {
            rowCells.push(cellXml(pXml('', { before: 0, after: 0 }), widths[col], { padV: d.cellPadV, padH: d.cellPadH }));
          }
        }
        gridRows.push(rowXml(rowCells, { cantSplit: true }));
      }
      body.push(tableXml(widths, gridRows, {
        borders: 'w:val="single" w:sz="8" w:space="0" w:color="000000"',
        padV: d.cellPadV,
        padH: d.cellPadH
      }));

      keySections.push({
        heading: p3Head,
        lines: pictureItems.map(function (item, idx) {
          return 'Picture #' + (idx + 1) + ' \u2014 ' + String(item.word || '');
        })
      });
    }

    if (!renderedAny) {
      body.push(pXml([rXml('No vocabulary words are available yet.', { italic: true, sz: d.bodyHp })], { before: 140, after: 120 }));
    }

    if (resolveSelfReflection(m, o)) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }
    body.push(creditsFooterXml(resolveCredits(m, o), d));
    if (answerKeyOn && keySections.length) {
      body.push(answerKeyXml('Teacher Answer Key', keySections, d, contentW));
    }

    var filename = ensureDocxFilename(o.filename, slug(title, 'vocabulary') + '-worksheet');
    return packageDocx(body.join('\n'), d, filename, o, imgReg, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 3. Read-Along Worksheet (.docx)
  // ---------------------------------------------------------------------------
  function normalizeReadAlongParagraphs(model) {
    if (Array.isArray(model.paragraphs) && model.paragraphs.length) {
      return model.paragraphs.map(function (p) {
        if (typeof p === 'string') return { text: p, heading: false };
        if (p && typeof p === 'object') return { text: String(p.text || ''), heading: !!p.heading };
        return { text: '', heading: false };
      }).filter(function (p) { return p.text.trim(); });
    }
    var sentences = Array.isArray(model.sentences) ? model.sentences : [];
    var out = [];
    var buf = [];
    var flush = function () {
      if (buf.length) {
        out.push({ text: buf.join(' '), heading: false });
        buf = [];
      }
    };
    sentences.forEach(function (row) {
      var txt = typeof row === 'string' ? row : String((row && row.text) || '');
      txt = txt.replace(/\s+/g, ' ').trim();
      if (!txt) return;
      if (row && typeof row === 'object' && row.heading) {
        flush();
        out.push({ text: txt, heading: true });
        return;
      }
      if (row && typeof row === 'object' && row.para) flush();
      buf.push(txt);
    });
    flush();
    return out;
  }

  function buildReadAlongDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density);
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var title = String(o.title || m.title || 'Read-Along Worksheet').trim() || 'Read-Along Worksheet';
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || '')).trim();
    var headerFields = o.headerFields || m.headerFields || {};
    var lang = String(o.lang || m.lang || 'en').trim() || 'en';
    var isRtl = Boolean(o.isRtl !== undefined ? o.isRtl : (m.isRtl !== undefined ? m.isRtl : isRtlLang(lang)));
    var isCheckRa = isCheckModeDocx(m, o);
    var answerKeyOn = o.answerKeyOn !== undefined ? !!o.answerKeyOn
      : (o.answerKey !== undefined ? !!o.answerKey : (m.answerKeyOn !== undefined ? !!m.answerKeyOn : true));
    var showSupports = isCheckRa ? false : (o.showSupports !== undefined ? !!o.showSupports
      : (o.supports !== undefined ? !!o.supports : (m.showSupports !== undefined ? !!m.showSupports : true)));
    var formatWordFn = typeof o.formatWord === 'function' ? o.formatWord
      : (typeof m.formatWord === 'function' ? m.formatWord : null);
    var showSyllablesExplicit = o.syllablesOn !== undefined ? !!o.syllablesOn
      : (o.showSyllables !== undefined ? !!o.showSyllables
        : (o.syllables !== undefined ? !!o.syllables
          : (m.syllablesOn !== undefined ? !!m.syllablesOn
            : (m.showSyllables !== undefined ? !!m.showSyllables
              : (m.syllables !== undefined ? !!m.syllables : undefined)))));
    var showSyllables = showSyllablesExplicit !== undefined ? showSyllablesExplicit : !!formatWordFn;
    var syllablesSrc = o.syllablesSrc || o.syllableLookup || o.syllablesTable
      || m.syllablesSrc || m.syllableLookup || m.syllablesTable
      || (root && root.AlloModules && root.AlloModules.SyllableTableEn) || null;
    var boldStartOn = o.boldStart !== undefined ? !!o.boldStart
      : (o.showBold !== undefined ? !!o.showBold
        : (o.bold !== undefined ? !!o.bold
          : (m.boldStart !== undefined ? !!m.boldStart
            : (m.showBold !== undefined ? !!m.showBold : !!m.bold))));
    var hiddenParts = o.hiddenParts || m.hiddenParts || null;
    var sectionOverrides = o.sectionOverrides || m.sectionOverrides || null;

    var paragraphs = normalizeReadAlongParagraphs(m);
    var customSupports = (Array.isArray(m.customSupports) ? m.customSupports : []).filter(function (s) {
      return s && typeof s === 'object' && (String(s.text || '').trim() || extractImageUri(s.imgUri || s.uri || s.pictureUri || s.picture));
    });
    var matchWords = !isCheckRa && Array.isArray(m.matchWords) ? m.matchWords : [];
    var matchDefs = !isCheckRa && Array.isArray(m.matchDefs) ? m.matchDefs : [];
    var questions = (Array.isArray(m.questions) ? m.questions : []).filter(function (q) {
      return q && typeof q === 'object' && String(q.prompt || '').trim();
    });
    var writeLinesCount = Math.max(1, Math.min(16, Number(o.writeLines != null ? o.writeLines : (m.writeLines != null ? m.writeLines : 5)) || 5));
    var imgReg = createImageRegistry();

    var body = [];
    body.push(buildWorksheetHeaderXml(title, subtitle, headerFields, d, contentW, isRtl));
    var raBiXml = buildBilingualDirectionsBoxXml(resolveBilingualLang(m, o), isCheckRa ? 'read_along_check' : 'read_along', d, contentW);
    if (raBiXml) body.push(raBiXml);
    var raGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
    if (raGlossXml) body.push(raGlossXml);
    var raGlossLookup = buildTermGlossaryLookup(m, o, 2);
    var rawRaEx = (!isCheckModeDocx(m, o) && Array.isArray(o.workedExamples || m.workedExamples))
      ? (o.workedExamples || m.workedExamples) : [];
    var raExamples = rawRaEx.map(function (ex) {
      if (typeof ex === 'string') return { label: 'Reading Strategy', text: ex.replace(/\s+/g, ' ').trim() };
      if (!ex || typeof ex !== 'object') return null;
      var txt = String(ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
      if (!txt) return null;
      return { label: String(ex.label || 'Reading Strategy').replace(/\s+/g, ' ').trim(), text: txt };
    }).filter(Boolean).slice(0, 3);
    if (raExamples.length) {
      var raExParas = [
        pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 35, keepNext: true })
      ];
      raExamples.forEach(function (ex) {
        raExParas.push(pXml([
          rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' }),
          rXml(ex.text, { sz: d.smallHp, color: '222222' })
        ], { before: 15, after: 25, indentLeft: 180, hanging: 180 }));
      });
      body.push(shadedBoxXml(raExParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 60, padH: 95, cantSplit: true }));
    }

    var keySections = [];
    var rtlAlign = isRtl ? 'right' : 'left';

    // Part 1 — Read the Passage
    if (!isPartHidden(hiddenParts, ['passage', 'part1'])) {
      var p1Head = overrideHeading(sectionOverrides, ['passage', 'part1'], 'Part 1 \u2014 Read the Passage');
      var defaultP1Dir = (showSyllables && boldStartOn)
        ? 'Longer words are shown with syllable dots and bold word starts.'
        : (showSyllables ? 'Longer words are shown with syllable dots.'
          : (boldStartOn ? 'Word starts are bolded to guide reading.' : 'Read the passage carefully.'));
      var p1Dir = overrideDirections(sectionOverrides, ['passage', 'part1'], String(m.passageDirections || defaultP1Dir));
      body.push(sectionHeadXml(p1Head, p1Dir, d, isRtl));

      var passageXml = paragraphs.length
        ? paragraphs.map(function (pg) {
            var formattedText = formatSyllableText(pg.text, showSyllables, syllablesSrc, formatWordFn, lang);
            if (pg.heading) {
              return pXml([rXml(formattedText, { bold: true, sz: d.headingHp - 2, rtl: isRtl })], {
                before: 100,
                after: 50,
                bidi: isRtl,
                align: rtlAlign,
                keepNext: true
              });
            }
            var bodyRuns = boldStartRunsXml(formattedText, { sz: d.bodyHp + 2, rtl: isRtl }, boldStartOn);
            return pXml(bodyRuns, {
              before: 40,
              after: d.paraAfter + 40,
              line: Math.round(d.lineTw * 1.25),
              bidi: isRtl,
              align: rtlAlign
            });
          })
        : [pXml([rXml('No passage text provided.', { italic: true, sz: d.bodyHp, rtl: isRtl })], { bidi: isRtl, align: rtlAlign })];

      body.push(shadedBoxXml(passageXml, contentW, d, {
        shade: 'FFFFFF',
        borderSz: 10,
        padV: d.cellPadV + 40,
        padH: d.cellPadH + 50,
        cantSplit: false
      }));
    }

    // Part 2 — Reading Notes & Visual Supports
    if (showSupports && !isPartHidden(hiddenParts, ['supports', 'notes', 'part2']) && customSupports.length) {
      var p2Head = overrideHeading(sectionOverrides, ['supports', 'notes', 'part2'], 'Part 2 \u2014 Reading Notes & Visual Supports');
      var p2Dir = overrideDirections(sectionOverrides, ['supports', 'notes', 'part2'], 'Use these notes to help you understand the passage.');
      body.push(sectionHeadXml(p2Head, p2Dir, d, isRtl));

      customSupports.forEach(function (sup, idx) {
        var lbl = sup.quote
          ? String(sup.quote).trim() + (sup.line != null ? ' (sentence ' + (Number(sup.line) + 1) + ')' : '')
          : (sup.line != null ? 'Sentence ' + (Number(sup.line) + 1) : 'Note #' + (idx + 1));
        var supUri = extractImageUri(sup.imgUri || sup.uri || sup.pictureUri || sup.picture);
        var supDraw = supUri ? imgReg.addImage(supUri, 0.7, 0.7, lbl) : null;
        var supText = String(sup.text || '').trim();
        if (supDraw) {
          var imgColW = 1220;
          var txtColW = contentW - imgColW;
          var noteRuns = [rXml(lbl + (supText ? ':  ' : ''), { bold: true, sz: d.bodyHp, rtl: isRtl })];
          if (supText) noteRuns.push(rXml(supText, { sz: d.bodyHp, rtl: isRtl }));
          body.push(tableXml([imgColW, txtColW], [
            rowXml([
              cellXml(pXml([drawingRunXml(supDraw)], { before: 20, after: 20, align: 'center' }), imgColW, { vAlign: 'center', padV: 40, padH: 40 }),
              cellXml(pXml(noteRuns, { before: 30, after: 30, bidi: isRtl, align: rtlAlign, keepLines: true }), txtColW, { vAlign: 'center', padV: 40, padH: 60 })
            ], { cantSplit: true })
          ], {
            borders: {
              top: 'none',
              left: 'none',
              right: 'none',
              bottom: 'w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"',
              insideH: 'none',
              insideV: 'none'
            },
            bidiVisual: isRtl,
            padV: 40,
            padH: 40
          }));
        } else {
          body.push(pXml([
            rXml(lbl + ':  ', { bold: true, sz: d.bodyHp, rtl: isRtl }),
            rXml(supText, { sz: d.bodyHp, rtl: isRtl })
          ], {
            before: 50,
            after: 60,
            borders: { bottom: 'w:val="single" w:sz="4" w:space="4" w:color="CCCCCC"' },
            bidi: isRtl,
            align: rtlAlign,
            keepLines: true
          }));
        }
      });
    }

    // Part 3 — Key Words Matching Table
    if (!isPartHidden(hiddenParts, ['matching', 'keyWords', 'keywords', 'part3']) && matchWords.length) {
      var p3Head = overrideHeading(sectionOverrides, ['matching', 'keyWords', 'keywords', 'part3'], 'Part 3 \u2014 Match the Key Words');
      var p3Dir = overrideDirections(sectionOverrides, ['matching', 'keyWords', 'keywords', 'part3'], 'Write the letter of the matching meaning on the line next to each word.');
      body.push(sectionHeadXml(p3Head, p3Dir, d, isRtl));
      body.push(buildMatchingTableXml(matchWords, matchDefs, d, contentW, isRtl, null, raGlossLookup));

      keySections.push({
        heading: p3Head,
        lines: matchWords.map(function (it) {
          return String(it.word || '') + ' \u2014 ' + String(it.answerLetter || it.letter || '') + (it.meaning ? ' (' + it.meaning + ')' : '');
        })
      });
    }

    // Part 4 — Comprehension Questions or Write About What You Read
    if (!isPartHidden(hiddenParts, ['writing', 'questions', 'comprehension', 'part4'])) {
      if (questions.length) {
        var p4Head = overrideHeading(sectionOverrides, ['writing', 'questions', 'comprehension', 'part4'], 'Part 4 \u2014 Check Your Understanding');
        var p4Dir = overrideDirections(sectionOverrides, ['writing', 'questions', 'comprehension', 'part4'], 'Answer each question below about what you read.');
        body.push(sectionHeadXml(p4Head, p4Dir, d, isRtl));

        var qKeyLines = [];
        questions.forEach(function (q, idx) {
          var n = idx + 1;
          var prompt = String(q.prompt || '').trim();
          body.push(pXml([
            rXml(n + '.  ', { bold: true, sz: d.bodyHp, rtl: isRtl }),
            rXml(prompt, { bold: true, sz: d.bodyHp, rtl: isRtl })
          ], { before: d.itemBefore + 30, after: 50, bidi: isRtl, align: rtlAlign, keepNext: true }));

          var DOCX_SKILL_NAMES = {
            main_idea: 'Main idea', key_detail: 'Key detail', sequence: 'Sequence',
            vocabulary_in_context: 'Vocabulary in context', inference: 'Inference', authors_purpose: "Author's purpose"
          };
          var qKeyBits = [];
          if (q.skill && DOCX_SKILL_NAMES[q.skill]) qKeyBits.push(DOCX_SKILL_NAMES[q.skill]);
          if (Array.isArray(q.evidence) && q.evidence.length) qKeyBits.push('Evidence: Sentence ' + q.evidence.map(function (ev) { return Number(ev) + 1; }).join(', '));
          var qKeySuffix = qKeyBits.length ? (' [' + qKeyBits.join(' \u00b7 ') + ']') : '';

          var isMc = (q.kind === 'mc' || q.kind === 'tf') && Array.isArray(q.choices) && q.choices.length > 0;
          var isOrder = q.kind === 'order' && Array.isArray(q.events) && q.events.length >= 2;
          if (isMc) {
            var ansIdx = (typeof q.answer === 'number' && q.answer >= 0 && q.answer < q.choices.length) ? q.answer : 0;
            q.choices.forEach(function (choice, ci) {
              var chLetter = letterLabel(ci);
              body.push(pXml([
                rXml('\u2610  ', { sz: d.bodyHp }),
                rXml(chLetter + '.  ', { bold: true, sz: d.bodyHp, rtl: isRtl }),
                rXml(choiceText(choice), { sz: d.bodyHp, rtl: isRtl })
              ], {
                before: 25,
                after: ci === q.choices.length - 1 ? d.itemAfter : 30,
                indentLeft: isRtl ? 0 : 420,
                indentRight: isRtl ? 420 : 0,
                bidi: isRtl,
                align: rtlAlign,
                keepLines: true
              }));
            });
            qKeyLines.push(prompt + ' \u2014 ' + letterLabel(ansIdx) + '. ' + choiceText(q.choices[ansIdx]) + qKeySuffix);
          } else if (isOrder) {
            var evLen = q.events.length;
            var initOrd = Array.isArray(q.displayOrder) && q.displayOrder.length === evLen
              ? q.displayOrder.slice()
              : (evLen === 2 ? [1, 0] : (evLen === 3 ? [1, 2, 0] : (evLen === 4 ? [2, 0, 3, 1] : (function (n) {
                var arr = [];
                for (var oi0 = 0; oi0 < n; oi0++) arr.push((oi0 * 2 + 1) % n);
                var uniq = Object.create(null);
                var valid = arr.every(function (v) { if (uniq[v]) return false; uniq[v] = true; return true; });
                if (!valid) {
                  arr = [];
                  for (var oi1 = 1; oi1 < n; oi1++) arr.push(oi1);
                  arr.push(0);
                }
                return arr;
              })(evLen))));
            initOrd.forEach(function (evIdx, oi) {
              body.push(pXml([
                rXml('_____  ', { bold: true, sz: d.bodyHp }),
                rXml(String(q.events[evIdx] || ''), { sz: d.bodyHp, rtl: isRtl })
              ], {
                before: 25,
                after: oi === initOrd.length - 1 ? d.itemAfter : 30,
                indentLeft: isRtl ? 0 : 420,
                indentRight: isRtl ? 420 : 0,
                bidi: isRtl,
                align: rtlAlign,
                keepLines: true
              }));
            });
            qKeyLines.push(prompt + ' \u2014 ' + q.events.map(function (ev, ei) { return (ei + 1) + '. ' + ev; }).join(' \u2192 ') + qKeySuffix);
          } else {
            var openLines = Math.max(2, Math.min(6, Number(q.writeLines) || 2));
            for (var li = 0; li < openLines; li++) {
              body.push(writingLineXml(d, {
                dashedTop: true,
                indentLeft: isRtl ? 0 : 320,
                after: li === openLines - 1 ? d.itemAfter : 50
              }));
            }
            qKeyLines.push(prompt + ' \u2014 Open response (answers will vary)' + qKeySuffix);
          }
        });
        keySections.push({ heading: p4Head, lines: qKeyLines });
      } else {
        var p4wHead = overrideHeading(sectionOverrides, ['writing', 'questions', 'comprehension', 'part4'], 'Part 4 \u2014 Write About What You Read');
        var p4wDir = overrideDirections(sectionOverrides, ['writing', 'questions', 'comprehension', 'part4'], 'Write a summary, main idea, or response about the passage on the lines below.');
        body.push(sectionHeadXml(p4wHead, p4wDir, d, isRtl));
        for (var wi = 0; wi < writeLinesCount; wi++) {
          body.push(writingLineXml(d, { dashedTop: true, after: 60 }));
        }
      }
    }

    if (resolveSelfReflection(m, o)) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }
    body.push(creditsFooterXml(resolveCredits(m, o), d));
    if (answerKeyOn && keySections.length) {
      body.push(answerKeyXml('Teacher Answer Key', keySections, d, contentW));
    }

    var filename = ensureDocxFilename(o.filename, slug(title, 'read-along') + '-worksheet');
    return packageDocx(body.join('\n'), d, filename, o, imgReg, { pageSize: pageSize, fontFamily: fontFamily, isRtl: isRtl });
  }

  // ---------------------------------------------------------------------------
  // 4. Clinical CTOPP-Style Monochrome Teacher Record & Scoring Sheet (.docx)
  // ---------------------------------------------------------------------------
  function buildScoringSheetDocx(plan, opts) {
    var p = plan && typeof plan === 'object' ? plan : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    // Clinical monochrome profile (compact 10pt table layout with generous 0.55in margins)
    var d = Object.assign({}, DENSITY.compact, {
      titleHp: 30,
      headingHp: 23,
      bodyHp: 20,
      smallHp: 18,
      cellPadV: 60,
      cellPadH: 80,
      margin: 792
    });
    var pageSize = resolvePageSize(p, o);
    var fontFamily = resolveFontFamily(p, o);
    var contentW = pageSize.width - (d.margin * 2);
    var title = String(o.title || p.title || 'Worksheet').trim() || 'Worksheet';
    var isCheckMode = isCheckModeDocx(p, o);
    var isRtl = o.isRtl !== undefined ? !!o.isRtl : (p.isRtl !== undefined ? !!p.isRtl : isRtlLang(o.lang || p.lang || ''));

    var condParts = [];
    condParts.push('Speed: ' + (o.slow ? 'Slow (0.75x)' : 'Standard (1.0x)'));
    condParts.push('Response pause: ' + (Number(o.autoSec) > 0 ? (Number(o.autoSec) + 's auto-advance') : 'Manual'));
    if (isCheckMode) condParts.push('Mode: Check (live assessment \u2014 administer without hints or translations)');
    if (p.hasSoundGap) condParts.push('Sound gap: ' + ((Number(o.gapMs) || 700) / 1000).toFixed(1) + 's');
    if (p.hasDirections) {
      var dirLabel = o.dirMode === 'every' ? 'Every item' : (o.dirMode === 'none' ? 'Words / sounds only' : 'First item per section');
      condParts.push('Directions: ' + dirLabel);
    }

    // Optional live session scoring data (from Audio Companion)
    var st = (o.scoreState && typeof o.scoreState === 'object')
      ? o.scoreState
      : ((o.scores && typeof o.scores === 'object') ? o.scores : null);
    var stItems = st && st.items && typeof st.items === 'object' ? st.items : null;
    var stStudent = st && st.studentName ? String(st.studentName).trim() : '';
    var stDate = st && st.date ? String(st.date).trim() : '';
    var stExaminer = st && st.examiner ? String(st.examiner).trim() : '';
    var stNotes = st && st.notes ? String(st.notes).trim() : '';
    function recFor(it, fallbackIdx) {
      if (!stItems) return null;
      var k1 = it && it.index != null ? String(it.index) : '';
      var k2 = String(fallbackIdx);
      var r = (k1 && stItems[k1]) || stItems[k2] || null;
      return r && typeof r === 'object' ? r : null;
    }

    var body = [];

    // Title & Teacher Notice
    body.push(pXml([rXml(title + ' \u2014 Teacher Record & Scoring Sheet', { bold: true, sz: d.titleHp, color: '000000' })], {
      style: 'Title',
      before: 0,
      after: 40,
      keepNext: true
    }));
    body.push(pXml([rXml('For teacher use only \u2014 keep apart from the student copy.', { italic: true, sz: d.smallHp, color: '333333' })], {
      before: 0,
      after: 80,
      keepNext: true
    }));

    // Student / Date / Examiner Header Row
    var hCol1 = 4456;
    var hCol2 = 2700;
    var hCol3 = contentW - hCol1 - hCol2;
    body.push(tableXml([hCol1, hCol2, hCol3], [
      rowXml([
        cellXml(pXml([rXml('Student / Code Name: ', { bold: true, sz: d.bodyHp }), rXml(stStudent || '________________', { sz: d.bodyHp })], { before: 20, after: 30 }), hCol1, { padV: 30, padH: 30 }),
        cellXml(pXml([rXml('Date: ', { bold: true, sz: d.bodyHp }), rXml(stDate || '____________', { sz: d.bodyHp })], { before: 20, after: 30 }), hCol2, { padV: 30, padH: 30 }),
        cellXml(pXml([rXml('Examiner: ', { bold: true, sz: d.bodyHp }), rXml(stExaminer || '______________ ', { sz: d.bodyHp })], { before: 20, after: 30 }), hCol3, { padV: 30, padH: 30 })
      ], { cantSplit: true })
    ], {
      borders: 'none',
      padV: 30,
      padH: 30
    }));

    // Audio Setup Conditions Line
    body.push(pXml([
      rXml('Audio setup: ', { bold: true, sz: d.smallHp, color: '000000' }),
      rXml(condParts.join(' \u00b7 '), { sz: d.smallHp, color: '222222' })
    ], {
      before: 40,
      after: 120,
      borders: { bottom: 'w:val="single" w:sz="12" w:space="4" w:color="000000"' }
    }));

    var totalScored = 0;
    var totalCorrect = 0;
    var totalMarked = 0;
    var anyRepeats = false;
    var globalRowIdx = 0;
    var sections = Array.isArray(p.sections) ? p.sections : [];
    var gridBorder = 'w:val="single" w:sz="6" w:space="0" w:color="000000"';

    sections.forEach(function (sec) {
      if (!sec || typeof sec !== 'object') return;
      var items = Array.isArray(sec.items) ? sec.items : [];
      var scored = sec.scored !== false;
      if (scored) totalScored += items.length;

      body.push(pXml([rXml(String(sec.label || 'Section'), { bold: true, sz: d.headingHp, color: '000000' })], {
        style: 'Heading2',
        before: 160,
        after: 50,
        keepNext: true
      }));

      if (scored) {
        // 6-column clinical table: # | Item / Prompt | Expected Answer | Score | Rep. | Notes
        var sWidths = [600, 3280, 2420, 1280, 680, contentW - (600 + 3280 + 2420 + 1280 + 680)];
        var sHeaders = ['#', 'Item / Prompt', 'Expected Answer', 'Score', 'Rep.', 'Notes'];
        var sRows = [
          rowXml(sHeaders.map(function (txt, ci) {
            return cellXml(
              pXml([rXml(txt, { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: (ci === 0 || ci === 3 || ci === 4) ? 'center' : 'left' }),
              sWidths[ci],
              { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH }
            );
          }), { cantSplit: true, header: true })
        ];

        var secCorrect = 0;
        var secMarked = 0;
        items.forEach(function (it, idx) {
          var rec = recFor(it, globalRowIdx);
          globalRowIdx++;
          var tag = it && it.numLabel ? String(it.numLabel) : String(it && it.numInSection != null ? it.numInSection : (idx + 1));
          var val = rec && (rec.score === 1 || rec.score === 0) ? rec.score : null;
          var reps = rec && Number(rec.repeats) > 0 ? Math.floor(Number(rec.repeats)) : 0;
          var noteTxt = rec && rec.note ? String(rec.note).trim() : '';
          if (reps > 0) anyRepeats = true;
          if (val !== null) {
            secMarked++;
            totalMarked++;
            if (val === 1) { secCorrect++; totalCorrect++; }
          }
          var scoreCellRuns = val === 1
            ? [rXml('[1] \u2713', { bold: true, sz: d.smallHp, color: '000000' }), rXml('  (0)', { sz: d.smallHp, color: '777777' })]
            : (val === 0
              ? [rXml('(1)  ', { sz: d.smallHp, color: '777777' }), rXml('[0] \u2717', { bold: true, sz: d.smallHp, color: '000000' })]
              : [rXml('[1]  [0]', { bold: true, sz: d.smallHp })]);
          var scoreShade = val !== null ? 'F3F3F3' : '';
          sRows.push(rowXml([
            cellXml(pXml([rXml(tag, { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), sWidths[0], { padV: d.cellPadV, padH: 50 }),
            cellXml(pXml([rXml(String((it && it.script) || ''), { sz: d.smallHp, rtl: isRtl })], { before: 15, after: 15, bidi: isRtl, align: isRtl ? 'right' : 'left' }), sWidths[1], { padV: d.cellPadV, padH: d.cellPadH }),
            cellXml(pXml([rXml(String((it && it.answer) || ''), { sz: d.smallHp, rtl: isRtl })], { before: 15, after: 15, bidi: isRtl, align: isRtl ? 'right' : 'left' }), sWidths[2], { padV: d.cellPadV, padH: d.cellPadH }),
            cellXml(pXml(scoreCellRuns, { before: 15, after: 15, align: 'center' }), sWidths[3], { padV: d.cellPadV, padH: 40, shade: scoreShade }),
            cellXml(pXml(reps > 0 ? [rXml(String(reps), { bold: true, sz: d.smallHp })] : '', { before: 15, after: 15, align: 'center' }), sWidths[4], { padV: d.cellPadV, padH: 40 }),
            cellXml(pXml(noteTxt ? [rXml(noteTxt, { sz: d.smallHp })] : '', { before: 15, after: 15 }), sWidths[5], { padV: d.cellPadV, padH: d.cellPadH })
          ], { cantSplit: true }));
        });

        // Section subtotal row inside the bordered table
        var secSubText = secMarked > 0
          ? ('Section subtotal:   ' + secCorrect + ' / ' + items.length + ' (' + Math.round((secCorrect / Math.max(1, items.length)) * 100) + '%)')
          : ('Section subtotal:   ______ / ' + items.length);
        sRows.push(rowXml([
          cellXml(
            pXml([rXml(secSubText, { bold: true, sz: d.smallHp })], { before: 25, after: 25, align: 'right' }),
            contentW,
            { span: 6, shade: 'F7F7F7', padV: d.cellPadV, padH: d.cellPadH }
          )
        ], { cantSplit: true }));

        body.push(tableXml(sWidths, sRows, { borders: gridBorder, padV: d.cellPadV, padH: d.cellPadH }));
      } else {
        // 4-column unscored practice/listening table: # | Item / Prompt | Done | Notes
        var uWidths = [600, 5680, 1080, contentW - (600 + 5680 + 1080)];
        var uHeaders = ['#', 'Item / Prompt', 'Done', 'Notes'];
        var uRows = [
          rowXml(uHeaders.map(function (txt, ci) {
            return cellXml(
              pXml([rXml(txt, { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: (ci === 0 || ci === 2) ? 'center' : 'left' }),
              uWidths[ci],
              { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH }
            );
          }), { cantSplit: true, header: true })
        ];

        items.forEach(function (it, idx) {
          var rec = recFor(it, globalRowIdx);
          globalRowIdx++;
          var tag = it && it.numLabel ? String(it.numLabel) : String(it && it.numInSection != null ? it.numInSection : (idx + 1));
          var isDone = !!(rec && (rec.done || rec.score === 1));
          var uNote = rec && rec.note ? String(rec.note).trim() : '';
          uRows.push(rowXml([
            cellXml(pXml([rXml(tag, { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), uWidths[0], { padV: d.cellPadV, padH: 50 }),
            cellXml(pXml([rXml(String((it && it.script) || ''), { sz: d.smallHp, rtl: isRtl })], { before: 15, after: 15, bidi: isRtl, align: isRtl ? 'right' : 'left' }), uWidths[1], { padV: d.cellPadV, padH: d.cellPadH }),
            cellXml(pXml([rXml(isDone ? '[\u2713]' : '[ ]', { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), uWidths[2], { padV: d.cellPadV, padH: 40 }),
            cellXml(pXml(uNote ? [rXml(uNote, { sz: d.smallHp })] : '', { before: 15, after: 15 }), uWidths[3], { padV: d.cellPadV, padH: d.cellPadH })
          ], { cantSplit: true }));
        });

        uRows.push(rowXml([
          cellXml(
            pXml([rXml('Practice / listening only (not scored).', { italic: true, sz: d.smallHp, color: '333333' })], { before: 25, after: 25, align: 'right' }),
            contentW,
            { span: 4, shade: 'F7F7F7', padV: d.cellPadV, padH: d.cellPadH }
          )
        ], { cantSplit: true }));

        body.push(tableXml(uWidths, uRows, { borders: gridBorder, padV: d.cellPadV, padH: d.cellPadH }));
      }
    });

    // Bottom Summary & Observations Box
    body.push(pXml('', { before: 100, after: 40 }));
    var totalPct = totalScored > 0 ? Math.round((totalCorrect / totalScored) * 100) : 0;
    var totalLine = totalScored > 0
      ? pXml([
          rXml('Total scored:  ', { bold: true, sz: d.bodyHp }),
          rXml((totalMarked > 0 ? String(totalCorrect) : '________') + ' / ' + totalScored + '      ', { bold: totalMarked > 0, sz: d.bodyHp }),
          rXml('Percent:  ', { bold: true, sz: d.bodyHp }),
          rXml((totalMarked > 0 ? String(totalPct) : '______') + ' %', { bold: totalMarked > 0, sz: d.bodyHp })
        ], { before: 40, after: 80 })
      : pXml([
          rXml('Completion:  ', { bold: true, sz: d.bodyHp }),
          rXml('All items in this sheet are practice or listening only (unscored).', { sz: d.bodyHp })
        ], { before: 40, after: 80 });

    var slowBox = (totalMarked > 0 && o.slow) ? '\u2611' : '\u2610';
    var repBox = anyRepeats ? '\u2611' : '\u2610';
    var summaryParas = [
      pXml([rXml('Summary & Observations', { bold: true, sz: d.headingHp })], { before: 20, after: 60 }),
      totalLine,
      pXml([
        rXml(slowBox + ' Used slow playback (0.75x)    \u2610 Needed extra wait time    ' + repBox + ' Repeated items    \u2610 Self-corrected    \u2610 Fatigue / took a break', { sz: d.smallHp })
      ], { before: 20, after: 100 }),
      pXml([rXml('Next teaching focus / notes:', { bold: true, sz: d.smallHp })], { before: 30, after: 40 })
    ];
    if (stNotes) {
      summaryParas.push(pXml([rXml(stNotes, { sz: d.bodyHp })], { before: 20, after: 60 }));
      summaryParas.push(writingLineXml(d, { height: 280, after: 20 }));
    } else {
      summaryParas.push(writingLineXml(d, { height: 280, after: 40 }));
      summaryParas.push(writingLineXml(d, { height: 280, after: 40 }));
      summaryParas.push(writingLineXml(d, { height: 280, after: 20 }));
    }

    body.push(shadedBoxXml(summaryParas, contentW, d, {
      shade: 'FFFFFF',
      borderSz: 12,
      padV: 90,
      padH: 130,
      cantSplit: true
    }));

    var filename = ensureDocxFilename(o.filename, slug(title, 'scoring-sheet') + '-scoring-sheet');
    return packageDocx(body.join('\n'), d, filename, o, null, { pageSize: pageSize, fontFamily: fontFamily, isRtl: isRtl });
  }

  // ---------------------------------------------------------------------------
  // 5. Math Worksheet (.docx) — Per-Item Stacking, Division Brackets, OMML Math,
  //    Structured Workspaces, Separated Practice, Teacher DCPM Scoring & Visual Math
  // ---------------------------------------------------------------------------
  function formatDurationLabel(seconds) {
    var s = Math.round(Number(seconds) || 0);
    if (!(s > 0)) return '';
    if (s % 60 === 0) {
      var mins = s / 60;
      return mins === 1 ? '1 minute' : (mins + ' minutes');
    }
    if (s > 60) {
      var m = Math.floor(s / 60);
      var rem = s % 60;
      return m + ' min ' + rem + ' sec';
    }
    return s === 1 ? '1 second' : (s + ' seconds');
  }

  function normalizeMathOp(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (s === 'add' || s === '+') return { key: 'add', sym: '+' };
    if (s === 'sub' || s === '-' || s === '\u2212' || s === '\u2013' || s === '\u2014') return { key: 'sub', sym: '\u2212' };
    if (s === 'mul' || s === 'x' || s === 'X' || s === '*' || s === '\u00D7' || s === '\u00B7' || s === '\u22C5') return { key: 'mul', sym: '\u00D7' };
    if (s === 'div' || s === '/' || s === ':' || s === '\u00F7') return { key: 'div', sym: '\u00F7' };
    return { key: '', sym: '' };
  }

  function decimalScaleOf(numStr) {
    var s = String(numStr == null ? '' : numStr).trim();
    var dot = s.indexOf('.');
    return dot >= 0 ? (s.length - dot - 1) : 0;
  }

  function formatCleanDecimal(val, maxScale) {
    if (!Number.isFinite(val)) return '';
    var sc = Math.max(0, Math.min(6, Number(maxScale) || 0));
    if (sc === 0) return String(Math.round(val));
    var fixed = val.toFixed(sc);
    return fixed.replace(/\.?0+$/, '') || '0';
  }

  function computeMathAnswer(a, b, opKey) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return '';
    var scaleA = decimalScaleOf(a);
    var scaleB = decimalScaleOf(b);
    if (opKey === 'add') return formatCleanDecimal(a + b, Math.max(scaleA, scaleB));
    if (opKey === 'sub') return formatCleanDecimal(a - b, Math.max(scaleA, scaleB));
    if (opKey === 'mul') return formatCleanDecimal(a * b, scaleA + scaleB);
    if (opKey === 'div' && b !== 0) {
      if (scaleA === 0 && scaleB === 0 && a % b === 0) return String(a / b);
      var q = a / b;
      var rounded = Math.round(q * 1e6) / 1e6;
      if (Math.abs(q - rounded) < 1e-9 && decimalScaleOf(rounded) <= 4) return formatCleanDecimal(rounded, 4);
    }
    return '';
  }

  function computeSumAnswer(operandStrs) {
    if (!Array.isArray(operandStrs) || operandStrs.length < 2) return '';
    var maxScale = 0;
    var total = 0;
    for (var i = 0; i < operandStrs.length; i++) {
      var n = Number(operandStrs[i]);
      if (!Number.isFinite(n)) return '';
      maxScale = Math.max(maxScale, decimalScaleOf(operandStrs[i]));
      total += n;
    }
    return formatCleanDecimal(total, maxScale);
  }

  // OOXML Math (OMML) recursive helpers for native Word equations, fractions, roots, superscripts, subscripts & delimiters.
  var DOCX_SUP_CHARS = '\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F';
  var DOCX_SUB_CHARS = '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E';
  var DOCX_SCRIPT_NORM = '0123456789+-()in';

  function mapDocxScriptRun(run, table) {
    var out = '';
    for (var i = 0; i < run.length; i++) {
      var idx = table.indexOf(run.charAt(i));
      out += idx >= 0 ? DOCX_SCRIPT_NORM.charAt(idx) : run.charAt(i);
    }
    return out;
  }

  function expandUnicodeScriptsForDocx(raw) {
    return String(raw == null ? '' : raw)
      .replace(/[\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079\u207A\u207B\u207D\u207E\u2071\u207F]+/g, function (run) {
        return '^{' + mapDocxScriptRun(run, DOCX_SUP_CHARS) + '}';
      })
      .replace(/[\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089\u208A\u208B\u208D\u208E]+/g, function (run) {
        return '_{' + mapDocxScriptRun(run, DOCX_SUB_CHARS) + '}';
      });
  }

  function hasMathDocxNotation(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return false;
    return /\\(?:d|t)?frac\b|\\sqrt\b|\\(?:times|div|pm|leq?|geq?|neq?|pi|theta|Delta)\b|\^|_(?:\{|\d)|\u221A|[\u2070\u00B9\u00B2\u00B3\u2074-\u2079\u2080-\u2089]|(?:^|[^0-9/])\d{1,3}\s*\/\s*\d{1,3}(?![0-9/])|\|[^\s|](?:[^|\n]{0,60}[^\s|])?\||(?:^|[^A-Za-z0-9.])\d+(?:\.\d+)?[eE][+-]?\d+(?![A-Za-z0-9.])|[+\-\u2212]?\d+(?:\.\d+)?\s*(?:<=|>=|<|>|\u2264|\u2265)\s*[A-Za-z0-9+\-\u2212\s*/^()]+\s*(?:<=|>=|<|>|\u2264|\u2265)\s*[+\-\u2212]?\d+/.test(s);
  }

  function oMathRPrXml(opt) {
    var o = opt || {};
    var pr = '';
    if (o.bold || o.sz || o.color || o.font) {
      pr += '<w:rPr>';
      if (o.font) {
        var fn = xmlEsc(o.font);
        pr += '<w:rFonts w:ascii="' + fn + '" w:hAnsi="' + fn + '" w:cs="' + xmlEsc(complexScriptFont(o.font)) + '"/>';
      }
      if (o.bold) pr += '<w:b/><w:bCs/>';
      if (o.color) pr += '<w:color w:val="' + xmlEsc(o.color) + '"/>';
      if (o.sz) pr += '<w:sz w:val="' + Math.round(o.sz) + '"/><w:szCs w:val="' + Math.round(o.sz) + '"/>';
      pr += '</w:rPr>';
    }
    return pr;
  }

  function oMathRunXml(txt, opt) {
    return '<m:r><m:rPr><m:nor/></m:rPr>' + oMathRPrXml(opt) + '<m:t xml:space="preserve">' + xmlEsc(txt) + '</m:t></m:r>';
  }

  function oMathFracInnerXml(numInner, denInner) {
    return '<m:f><m:num>' + numInner + '</m:num><m:den>' + denInner + '</m:den></m:f>';
  }

  function oMathFracXml(num, den, opt) {
    var fracOpt = Object.assign({}, opt || {}, {
      sz: opt && opt.sz ? Math.max(16, Math.round(opt.sz * 0.88)) : undefined
    });
    return '<m:oMath>' + oMathFracInnerXml(oMathRunXml(num, fracOpt), oMathRunXml(den, fracOpt)) + '</m:oMath>';
  }

  function oMathRadInnerXml(radInner, degInner) {
    if (degInner) {
      return '<m:rad><m:deg>' + degInner + '</m:deg><m:e>' + radInner + '</m:e></m:rad>';
    }
    return '<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>' + radInner + '</m:e></m:rad>';
  }

  function oMathSqrtXml(radicand, opt) {
    return '<m:oMath>' + oMathRadInnerXml(oMathRunXml(radicand, opt), '') + '</m:oMath>';
  }

  function oMathSupInnerXml(baseInner, supInner) {
    return '<m:sSup><m:e>' + baseInner + '</m:e><m:sup>' + supInner + '</m:sup></m:sSup>';
  }

  function oMathSubInnerXml(baseInner, subInner) {
    return '<m:sSub><m:e>' + baseInner + '</m:e><m:sub>' + subInner + '</m:sub></m:sSub>';
  }

  function oMathSubSupInnerXml(baseInner, subInner, supInner) {
    return '<m:sSubSup><m:e>' + baseInner + '</m:e><m:sub>' + subInner + '</m:sub><m:sup>' + supInner + '</m:sup></m:sSubSup>';
  }

  function oMathDelimInnerXml(innerXml, begChr, endChr) {
    var b = xmlEsc(begChr || '(');
    var e = xmlEsc(endChr || ')');
    return '<m:d><m:dPr><m:begChr m:val="' + b + '"/><m:endChr m:val="' + e + '"/></m:dPr><m:e>' + innerXml + '</m:e></m:d>';
  }

  function readBracedGroup(src, startIdx) {
    var j = startIdx;
    while (j < src.length && src.charAt(j) === ' ') j += 1;
    if (src.charAt(j) !== '{') return null;
    var depth = 0;
    for (var i = j; i < src.length; i++) {
      var ch = src.charAt(i);
      if (ch === '{') depth += 1;
      else if (ch === '}') {
        depth -= 1;
        if (depth === 0) return { inner: src.slice(j + 1, i), end: i + 1 };
      }
    }
    return null;
  }

  function readBracketGroup(src, startIdx) {
    var j = startIdx;
    while (j < src.length && src.charAt(j) === ' ') j += 1;
    if (src.charAt(j) !== '[') return null;
    var depth = 0;
    for (var i = j; i < src.length; i++) {
      var ch = src.charAt(i);
      if (ch === '[') depth += 1;
      else if (ch === ']') {
        depth -= 1;
        if (depth === 0) return { inner: src.slice(j + 1, i), end: i + 1 };
      }
    }
    return null;
  }

  function readParenGroupDocx(src, startIdx) {
    if (src.charAt(startIdx) !== '(') return null;
    var depth = 0;
    for (var i = startIdx; i < src.length; i++) {
      var ch = src.charAt(i);
      if (ch === '(') depth += 1;
      else if (ch === ')') {
        depth -= 1;
        if (depth === 0) return { inner: src.slice(startIdx + 1, i), end: i + 1 };
      }
    }
    return null;
  }

  function normalizeLatexMathText(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    // Strip explicit LaTeX math delimiters without stripping currency like $12.50 + $3.25
    s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$1').replace(/\\\[([\s\S]*?)\\\]/g, '$1');
    s = s.replace(/\$\$([^$]+)\$\$/g, '$1');
    s = s.replace(/\$([^$\n]+?)\$(?!\d)/g, function (m, inner) {
      if (/^\s|\s$/.test(inner)) return m;
      if (/[\\^_{}=+\u2212\u00D7\u00F7*/<>]/.test(inner) || /^[A-Za-z](?:\s|$)/.test(inner.trim())) return inner;
      return m;
    });
    s = expandUnicodeScriptsForDocx(s);
    s = s
      .replace(/\\(?:left|right)\s*/g, '')
      .replace(/\\text\s*\{([^}]*)\}/g, '$1')
      .replace(/\\mathrm\s*\{([^}]*)\}/g, '$1')
      .replace(/\\times\b/g, '\u00D7')
      .replace(/\\cdot\b/g, '\u00B7')
      .replace(/\\div\b/g, '\u00F7')
      .replace(/\\pm\b/g, '\u00B1')
      .replace(/\\mp\b/g, '\u2213')
      .replace(/\\leq?\b/g, '\u2264')
      .replace(/\\geq?\b/g, '\u2265')
      .replace(/\\neq?\b/g, '\u2260')
      .replace(/\\approx\b/g, '\u2248')
      .replace(/\\pi\b/g, '\u03C0')
      .replace(/\\theta\b/g, '\u03B8')
      .replace(/\\Delta\b/g, '\u0394')
      .replace(/\\infty\b/g, '\u221E')
      .replace(/\^\s*\{\s*\\circ\s*\}|\^\\circ|\\degree\b/g, '\u00B0')
      .replace(/\\%/g, '%')
      .replace(/\\\$/g, '$')
      .replace(/(^|[^A-Za-z0-9.])([+\-\u2212]?\d+(?:\.\d+)?)[eE]([+-]?\d+)(?![A-Za-z0-9.])/g, function (_, pre, mant, exp) {
        return pre + mant + ' \u00D7 10^{' + exp.replace(/^\+/, '').replace(/^-/, '\u2212') + '}';
      })
      .replace(/->/g, '\u2192')
      .replace(/<=/g, '\u2264')
      .replace(/>=/g, '\u2265')
      .replace(/!=/g, '\u2260');
    // Typographic minus for unary negatives & math binary minus (preserving English hyphens like two-step)
    s = s.replace(/(^|[({|^=+:,;\u00D7\u00B7\u00F7\u2264\u2265\u2260<>\u2192]\s*|\s+)-(\d|[A-Za-z](?![A-Za-z]))/g, '$1\u2212$2');
    s = s.replace(/([A-Za-z0-9)\]}])\s+-\s+([A-Za-z0-9(\u221A\\])/g, '$1 \u2212 $2');
    return s;
  }

  function readScriptArgDocx(src, afterIdx) {
    var nx = afterIdx;
    if (src.charAt(nx) === '{') {
      var grp = readBracedGroup(src, nx);
      if (grp) return { val: grp.inner.trim(), end: grp.end };
    }
    var tokM = /^([+\-\u2212]?[A-Za-z0-9]+)/.exec(src.slice(nx));
    if (tokM) return { val: tokM[1], end: nx + tokM[0].length };
    return null;
  }

  function parseOmmlInner(src, baseOpt, mOpt, depth) {
    var curDepth = Number(depth) || 0;
    if (!src || curDepth > 6) return oMathRunXml(src || '', baseOpt);
    var useFractions = !mOpt || mOpt.fractions !== false;
    var fracOpt = Object.assign({}, baseOpt || {}, {
      sz: baseOpt && baseOpt.sz ? Math.max(16, Math.round(baseOpt.sz * 0.88)) : undefined
    });
    var nodes = [];
    var buf = '';
    function flushBuf() {
      if (buf) {
        nodes.push(oMathRunXml(buf, baseOpt));
        buf = '';
      }
    }
    function attachScripts(baseXml, startAt) {
      var pos = startAt;
      var subVal = null;
      var supVal = null;
      while (pos < src.length && (src.charAt(pos) === '^' || src.charAt(pos) === '_')) {
        var kind = src.charAt(pos);
        var arg = readScriptArgDocx(src, pos + 1);
        if (!arg || !arg.val) break;
        if (kind === '^' && supVal === null) { supVal = arg.val; pos = arg.end; }
        else if (kind === '_' && subVal === null) { subVal = arg.val; pos = arg.end; }
        else break;
      }
      if (subVal !== null && supVal !== null) {
        return { xml: oMathSubSupInnerXml(baseXml, parseOmmlInner(subVal, fracOpt, mOpt, curDepth + 1), parseOmmlInner(supVal, fracOpt, mOpt, curDepth + 1)), end: pos };
      }
      if (supVal !== null) {
        return { xml: oMathSupInnerXml(baseXml, parseOmmlInner(supVal, fracOpt, mOpt, curDepth + 1)), end: pos };
      }
      if (subVal !== null) {
        return { xml: oMathSubInnerXml(baseXml, parseOmmlInner(subVal, fracOpt, mOpt, curDepth + 1)), end: pos };
      }
      return { xml: baseXml, end: pos };
    }

    var i = 0;
    while (i < src.length) {
      var ch = src.charAt(i);
      if (ch === '\\') {
        var fracM = /^\\(?:d|t)?frac\b/.exec(src.slice(i));
        if (fracM) {
          var g1 = readBracedGroup(src, i + fracM[0].length);
          var g2 = g1 ? readBracedGroup(src, g1.end) : null;
          if (g1 && g2) {
            flushBuf();
            var fNode = oMathFracInnerXml(
              parseOmmlInner(g1.inner.trim(), fracOpt, mOpt, curDepth + 1),
              parseOmmlInner(g2.inner.trim(), fracOpt, mOpt, curDepth + 1)
            );
            var fAtt = attachScripts(fNode, g2.end);
            nodes.push(fAtt.xml);
            i = fAtt.end;
            continue;
          }
        }
        var sqrtM = /^\\sqrt\b/.exec(src.slice(i));
        if (sqrtM) {
          var posR = i + sqrtM[0].length;
          var degG = readBracketGroup(src, posR);
          if (degG) posR = degG.end;
          var sg = readBracedGroup(src, posR);
          if (sg) {
            flushBuf();
            var rNode = oMathRadInnerXml(
              parseOmmlInner(sg.inner.trim(), baseOpt, mOpt, curDepth + 1),
              degG ? parseOmmlInner(degG.inner.trim(), fracOpt, mOpt, curDepth + 1) : ''
            );
            var rAtt = attachScripts(rNode, sg.end);
            nodes.push(rAtt.xml);
            i = rAtt.end;
            continue;
          }
        }
      }
      if (ch === '\u221A') {
        var afterR = i + 1;
        while (afterR < src.length && src.charAt(afterR) === ' ') afterR += 1;
        var radIn = '';
        var radEnd = afterR;
        var pgR = readParenGroupDocx(src, afterR);
        if (pgR) {
          radIn = pgR.inner.trim();
          radEnd = pgR.end;
        } else {
          var rtm = /^([A-Za-z0-9.]+(?:\^\{[^}]+\}|\^[+\-\u2212]?[A-Za-z0-9]+)?)/.exec(src.slice(afterR));
          if (rtm) {
            radIn = rtm[1];
            radEnd = afterR + rtm[0].length;
          }
        }
        if (radIn) {
          flushBuf();
          var urNode = oMathRadInnerXml(parseOmmlInner(radIn, baseOpt, mOpt, curDepth + 1), '');
          var urAtt = attachScripts(urNode, radEnd);
          nodes.push(urAtt.xml);
          i = urAtt.end;
          continue;
        }
      }
      if (ch === '|') {
        var absInM = /^\|([^\s|](?:[^|\n]{0,60}[^\s|])?)\|/.exec(src.slice(i));
        if (absInM) {
          flushBuf();
          var absNode = oMathDelimInnerXml(parseOmmlInner(absInM[1].trim(), baseOpt, mOpt, curDepth + 1), '|', '|');
          var absAtt = attachScripts(absNode, i + absInM[0].length);
          nodes.push(absAtt.xml);
          i = absAtt.end;
          continue;
        }
      }
      if (ch === '(') {
        var pg = readParenGroupDocx(src, i);
        if (pg) {
          var followedByScript = src.charAt(pg.end) === '^' || src.charAt(pg.end) === '_';
          var hasTallInner = hasMathDocxNotation(pg.inner);
          if (followedByScript || hasTallInner) {
            flushBuf();
            var dNode = oMathDelimInnerXml(parseOmmlInner(pg.inner.trim(), baseOpt, mOpt, curDepth + 1), '(', ')');
            var dAtt = attachScripts(dNode, pg.end);
            nodes.push(dAtt.xml);
            i = dAtt.end;
            continue;
          }
        }
      }
      if ((ch === '^' || ch === '_') && (buf.length > 0 || nodes.length > 0)) {
        var baseXml = '';
        if (buf.length > 0) {
          var bm = /([A-Za-z0-9\u03C0\u03B8\u0394]+)$/.exec(buf);
          if (bm) {
            var baseTok = bm[1];
            var lead = buf.slice(0, buf.length - baseTok.length);
            if (lead) nodes.push(oMathRunXml(lead, baseOpt));
            buf = '';
            baseXml = oMathRunXml(baseTok, baseOpt);
          }
        } else if (nodes.length > 0) {
          baseXml = nodes.pop();
        }
        if (baseXml) {
          var sAtt = attachScripts(baseXml, i);
          if (sAtt.end > i) {
            nodes.push(sAtt.xml);
            i = sAtt.end;
            continue;
          }
          nodes.push(baseXml);
        }
      }
      if (useFractions && /\d/.test(ch) && (i === 0 || !/[A-Za-z0-9./]/.test(src.charAt(i - 1)))) {
        var numFracM = /^(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9/])/.exec(src.slice(i));
        if (numFracM) {
          flushBuf();
          var nfNode = oMathFracInnerXml(oMathRunXml(numFracM[1], fracOpt), oMathRunXml(numFracM[2], fracOpt));
          var nfAtt = attachScripts(nfNode, i + numFracM[0].length);
          nodes.push(nfAtt.xml);
          i = nfAtt.end;
          continue;
        }
      }
      buf += ch;
      i += 1;
    }
    flushBuf();
    return nodes.length ? nodes.join('') : oMathRunXml('', baseOpt);
  }

  function formatMathRunsXml(text, runOpt, mathOpt) {
    var baseOpt = runOpt || {};
    var mOpt = mathOpt || {};
    var src = normalizeLatexMathText(text);
    if (!src) return [rXml('', baseOpt)];
    var useFractions = mOpt.fractions !== false;
    var fracOpt = Object.assign({}, baseOpt, {
      sz: baseOpt.sz ? Math.max(16, Math.round(baseOpt.sz * 0.88)) : undefined
    });

    // Collect typed segments ('text' vs 'omml') then coalesce adjacent OMML tokens bridged only by math operators!
    var segs = [];
    var buf = '';
    function flushText() {
      if (buf) {
        segs.push({ kind: 'text', text: buf });
        buf = '';
      }
    }
    function readAttachedOmmlScripts(baseXml, startAt) {
      var pos = startAt;
      var subVal = null;
      var supVal = null;
      while (pos < src.length && (src.charAt(pos) === '^' || src.charAt(pos) === '_')) {
        var kind = src.charAt(pos);
        var arg = readScriptArgDocx(src, pos + 1);
        if (!arg || !arg.val) break;
        if (kind === '^' && supVal === null) { supVal = arg.val; pos = arg.end; }
        else if (kind === '_' && subVal === null) { subVal = arg.val; pos = arg.end; }
        else break;
      }
      if (subVal !== null && supVal !== null) {
        return { xml: oMathSubSupInnerXml(baseXml, parseOmmlInner(subVal, fracOpt, mOpt, 1), parseOmmlInner(supVal, fracOpt, mOpt, 1)), end: pos };
      }
      if (supVal !== null) {
        return { xml: oMathSupInnerXml(baseXml, parseOmmlInner(supVal, fracOpt, mOpt, 1)), end: pos };
      }
      if (subVal !== null) {
        return { xml: oMathSubInnerXml(baseXml, parseOmmlInner(subVal, fracOpt, mOpt, 1)), end: pos };
      }
      return { xml: baseXml, end: pos };
    }

    var i = 0;
    while (i < src.length) {
      var ch = src.charAt(i);
      // 1. \frac{a}{b}, \dfrac{a}{b}, \tfrac{a}{b} (recursive OMML!)
      if (ch === '\\') {
        var fracM = /^\\(?:d|t)?frac\b/.exec(src.slice(i));
        if (fracM) {
          var g1 = readBracedGroup(src, i + fracM[0].length);
          var g2 = g1 ? readBracedGroup(src, g1.end) : null;
          if (g1 && g2) {
            flushText();
            var fInner = oMathFracInnerXml(
              parseOmmlInner(g1.inner.trim(), fracOpt, mOpt, 1),
              parseOmmlInner(g2.inner.trim(), fracOpt, mOpt, 1)
            );
            var fAtt = readAttachedOmmlScripts(fInner, g2.end);
            segs.push({ kind: 'omml', xml: fAtt.xml });
            i = fAtt.end;
            continue;
          }
        }
        var sqrtM = /^\\sqrt\b/.exec(src.slice(i));
        if (sqrtM) {
          var posR = i + sqrtM[0].length;
          var degG = readBracketGroup(src, posR);
          if (degG) posR = degG.end;
          var sg = readBracedGroup(src, posR);
          if (sg) {
            flushText();
            var rInner = oMathRadInnerXml(
              parseOmmlInner(sg.inner.trim(), baseOpt, mOpt, 1),
              degG ? parseOmmlInner(degG.inner.trim(), fracOpt, mOpt, 1) : ''
            );
            var rAtt = readAttachedOmmlScripts(rInner, sg.end);
            segs.push({ kind: 'omml', xml: rAtt.xml });
            i = rAtt.end;
            continue;
          }
        }
      }
      // 2. Unicode radical √(expr) or √16
      if (ch === '\u221A') {
        var afterR = i + 1;
        while (afterR < src.length && src.charAt(afterR) === ' ') afterR += 1;
        var radIn = '';
        var radEnd = afterR;
        var pgR = readParenGroupDocx(src, afterR);
        if (pgR) {
          radIn = pgR.inner.trim();
          radEnd = pgR.end;
        } else {
          var rtm = /^([A-Za-z0-9.]+(?:\^\{[^}]+\}|\^[+\-\u2212]?[A-Za-z0-9]+)?)/.exec(src.slice(afterR));
          if (rtm) {
            radIn = rtm[1];
            radEnd = afterR + rtm[0].length;
          }
        }
        if (radIn) {
          flushText();
          var urInner = oMathRadInnerXml(parseOmmlInner(radIn, baseOpt, mOpt, 1), '');
          var urAtt = readAttachedOmmlScripts(urInner, radEnd);
          segs.push({ kind: 'omml', xml: urAtt.xml });
          i = urAtt.end;
          continue;
        }
      }
      // 2b. Absolute value pipes |inner| -> native OMML <m:d> with begChr="|" endChr="|"
      if (ch === '|') {
        var absTopM = /^\|([^\s|](?:[^|\n]{0,60}[^\s|])?)\|/.exec(src.slice(i));
        if (absTopM) {
          flushText();
          var absInnerXml = oMathDelimInnerXml(parseOmmlInner(absTopM[1].trim(), baseOpt, mOpt, 1), '|', '|');
          var absTopAtt = readAttachedOmmlScripts(absInnerXml, i + absTopM[0].length);
          segs.push({ kind: 'omml', xml: absTopAtt.xml });
          i = absTopAtt.end;
          continue;
        }
      }
      // 2c. Scientific notation a × 10^n (or a * 10^n or a x 10^n) -> ONE unified OMML fragment
      if ((/\d/.test(ch) || ch === '\u2212' || ch === '-') && (i === 0 || !/[A-Za-z0-9.]/.test(src.charAt(i - 1)))) {
        var sciTopM = /^([+\-\u2212]?\d+(?:\.\d+)?)\s*(?:\u00D7|\u00B7|\*|\bx\b)\s*10\^/.exec(src.slice(i));
        if (sciTopM) {
          var sciArg = readScriptArgDocx(src, i + sciTopM[0].length);
          if (sciArg && sciArg.val) {
            flushText();
            var sciXml = oMathRunXml(sciTopM[1] + ' \u00D7 ', baseOpt)
              + oMathSupInnerXml(oMathRunXml('10', baseOpt), parseOmmlInner(sciArg.val, fracOpt, mOpt, 1));
            segs.push({ kind: 'omml', xml: sciXml });
            i = sciArg.end;
            continue;
          }
        }
        // 2d. Compound inequalities: -2 ≤ x < 5 or 5 ≥ x > -2 -> ONE unified OMML fragment
        var cmpIneqM = /^([+\-\u2212]?\d+(?:\.\d+)?(?:\s*\/\s*\d+)?)\s*([\u2264\u2265<>])\s*([A-Za-z0-9+\-\u2212\u00D7\u00F7\s*/^().|]{1,28}?)\s*([\u2264\u2265<>])\s*([+\-\u2212]?\d+(?:\.\d+)?(?:\s*\/\s*\d+)?)/.exec(src.slice(i));
        if (cmpIneqM) {
          var o1 = cmpIneqM[2], o2 = cmpIneqM[4];
          var sameDir = ((o1 === '<' || o1 === '\u2264') && (o2 === '<' || o2 === '\u2264'))
            || ((o1 === '>' || o1 === '\u2265') && (o2 === '>' || o2 === '\u2265'));
          if (sameDir) {
            flushText();
            segs.push({ kind: 'omml', xml: parseOmmlInner(cmpIneqM[0], baseOpt, mOpt, 1) });
            i += cmpIneqM[0].length;
            continue;
          }
        }
      }
      // 2e. High-school named trig/log functions: sin(θ), cos(30°), tan(x), log_2(8), ln(x) -> native OMML <m:func>
      if (/[a-z]/i.test(ch) && (i === 0 || !/[A-Za-z0-9]/.test(src.charAt(i - 1)))) {
        var trigFnM = /^(sin|cos|tan|csc|sec|cot|log|ln)(?:_(\{[^}]+\}|[A-Za-z0-9]+))?(?:\^(\{[^}]+\}|[+\-\u2212]?[A-Za-z0-9]+))?\s*\(/.exec(src.slice(i));
        if (trigFnM) {
          var trigParenAt = i + trigFnM[0].length - 1;
          var trigArgPg = readParenGroupDocx(src, trigParenAt);
          if (trigArgPg && trigArgPg.inner.trim()) {
            flushText();
            var fnNameXml = oMathRunXml(trigFnM[1], baseOpt);
            var fnSubRaw = trigFnM[2] ? trigFnM[2].replace(/^\{|\}$/g, '') : '';
            var fnSupRaw = trigFnM[3] ? trigFnM[3].replace(/^\{|\}$/g, '') : '';
            if (fnSubRaw && fnSupRaw) {
              fnNameXml = oMathSubSupInnerXml(fnNameXml, parseOmmlInner(fnSubRaw, fracOpt, mOpt, 1), parseOmmlInner(fnSupRaw, fracOpt, mOpt, 1));
            } else if (fnSubRaw) {
              fnNameXml = oMathSubInnerXml(fnNameXml, parseOmmlInner(fnSubRaw, fracOpt, mOpt, 1));
            } else if (fnSupRaw) {
              fnNameXml = oMathSupInnerXml(fnNameXml, parseOmmlInner(fnSupRaw, fracOpt, mOpt, 1));
            }
            var trigArgXml = oMathDelimInnerXml(parseOmmlInner(trigArgPg.inner.trim(), baseOpt, mOpt, 1), '(', ')');
            var funcXml = '<m:func><m:fName>' + fnNameXml + '</m:fName><m:e>' + trigArgXml + '</m:e></m:func>';
            var funcAtt = readAttachedOmmlScripts(funcXml, trigArgPg.end);
            segs.push({ kind: 'omml', xml: funcAtt.xml });
            i = funcAtt.end;
            continue;
          }
        }
        // 2f. Function notation f(x), g(x), h(t), P(n), C(t) -> native OMML <m:r> + <m:d> (coalesces with = 2x^2 - 3)
        var fnNotM = /^([fghpFGHP])\s*\(/.exec(src.slice(i));
        if (fnNotM) {
          var fnParenAt = i + fnNotM[0].length - 1;
          var fnArgPg = readParenGroupDocx(src, fnParenAt);
          if (fnArgPg) {
            var fnInner = fnArgPg.inner.trim();
            var fnValidArg = /^[+\-\u2212]?(?:[A-Za-z0-9.]+(?:\s*[+\-\u2212]\s*[A-Za-z0-9.]+)?)$/.test(fnInner) && !/[A-Za-z]{2,}/.test(fnInner);
            var fnAfter = src.slice(fnArgPg.end, fnArgPg.end + 12);
            var fnBefore = src.slice(Math.max(0, i - 12), i);
            var fnInMathCtx = /^\s*[=+\-\u2212\u00D7\u00F7<>≤≥]/.test(fnAfter) || /[=+\-\u2212\u00D7\u00F7<>≤≥,]\s*$/.test(fnBefore) || /^\s*$/.test(fnBefore);
            if (fnValidArg && fnInMathCtx) {
              flushText();
              var fnCallXml = oMathRunXml(fnNotM[1], baseOpt) + oMathDelimInnerXml(parseOmmlInner(fnInner, baseOpt, mOpt, 1), '(', ')');
              var fnCallAtt = readAttachedOmmlScripts(fnCallXml, fnArgPg.end);
              segs.push({ kind: 'omml', xml: fnCallAtt.xml });
              i = fnCallAtt.end;
              continue;
            }
          }
        }
      }
      // 2g. Plus-minus operator (± / ∓) -> native OMML token (coalesces with surrounding numbers/variables/radicals)
      if (ch === '\u00B1' || ch === '\u2213') {
        flushText();
        segs.push({ kind: 'omml', xml: oMathRunXml(ch, baseOpt) });
        i += 1;
        continue;
      }
      // 3. Auto-sizing OMML parentheses <m:d> and grouped fractions like (x + 1)/2 or (x + 1)/(x - 2)
      if (ch === '(') {
        var pg = readParenGroupDocx(src, i);
        if (pg) {
          if (useFractions) {
            var afterPgSlash = /^\s*\/\s*/.exec(src.slice(pg.end));
            if (afterPgSlash) {
              var denStart = pg.end + afterPgSlash[0].length;
              var denPg = src.charAt(denStart) === '(' ? readParenGroupDocx(src, denStart) : null;
              var denTok = !denPg ? /^([A-Za-z0-9]+(?:\^\{[^}]+\}|\^[+\-\u2212]?[A-Za-z0-9]+)?)/.exec(src.slice(denStart)) : null;
              if (denPg || denTok) {
                flushText();
                var gfNum = parseOmmlInner(pg.inner.trim(), fracOpt, mOpt, 1);
                var gfDen = denPg ? parseOmmlInner(denPg.inner.trim(), fracOpt, mOpt, 1) : parseOmmlInner(denTok[1], fracOpt, mOpt, 1);
                var gfEnd = denPg ? denPg.end : (denStart + denTok[0].length);
                var gfAtt = readAttachedOmmlScripts(oMathFracInnerXml(gfNum, gfDen), gfEnd);
                segs.push({ kind: 'omml', xml: gfAtt.xml });
                i = gfAtt.end;
                continue;
              }
            }
          }
          var followedByScript = src.charAt(pg.end) === '^' || src.charAt(pg.end) === '_';
          var hasTallInner = hasMathDocxNotation(pg.inner);
          if (followedByScript || hasTallInner) {
            flushText();
            var dInner = oMathDelimInnerXml(parseOmmlInner(pg.inner.trim(), baseOpt, mOpt, 1), '(', ')');
            var dAtt = readAttachedOmmlScripts(dInner, pg.end);
            segs.push({ kind: 'omml', xml: dAtt.xml });
            i = dAtt.end;
            continue;
          }
        }
      }
      // 4. Native OMML superscripts <m:sSup>, subscripts <m:sSub>, and <m:sSubSup>
      if ((ch === '^' || ch === '_') && i > 0 && /[A-Za-z0-9)\]\u03C0\u03B8\u0394]/.test(src.charAt(i - 1))) {
        var baseXml = '';
        if (buf.length > 0) {
          var baseM = /([A-Za-z0-9\u03C0\u03B8\u0394]+)$/.exec(buf);
          if (baseM) {
            var baseTok = baseM[1];
            var leadTxt = buf.slice(0, buf.length - baseTok.length);
            if (leadTxt) segs.push({ kind: 'text', text: leadTxt });
            buf = '';
            baseXml = oMathRunXml(baseTok, baseOpt);
          }
        } else if (segs.length > 0 && segs[segs.length - 1].kind === 'omml') {
          baseXml = segs.pop().xml;
        }
        if (baseXml) {
          var scAtt = readAttachedOmmlScripts(baseXml, i);
          if (scAtt.end > i) {
            segs.push({ kind: 'omml', xml: scAtt.xml });
            i = scAtt.end;
            continue;
          }
          segs.push({ kind: 'omml', xml: baseXml });
        }
      }
      // 5. Numeric and variable fractions: a/b, x/3, 3x/4, a/b (skip dates like 12/25/2026 or "on 12/25", and prose slashes)
      if (useFractions && /[A-Za-z0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9./]/.test(src.charAt(i - 1)))) {
        var numFracM = /^(\d{1,3})\s*\/\s*(\d{1,3})(?![0-9/])/.exec(src.slice(i));
        if (numFracM) {
          var fNumVal = Number(numFracM[1]);
          var fDenVal = Number(numFracM[2]);
          var beforeFrac = src.slice(Math.max(0, i - 24), i);
          var afterFrac = src.slice(i + numFracM[0].length, i + numFracM[0].length + 12);
          var looksLikeDateCtx = /\b(?:on|by|due|date|dated|before|after|since|until|through|from|week\s+of|mon|tue|wed|thu|fri|sat|sun)\s*:?\s*$/i.test(beforeFrac);
          var nearMathOp = /[+\-\u2212\u00D7\u00F7=<>]\s*$/.test(beforeFrac) || /^\s*(?:[+\-\u2212\u00D7\u00F7=<>]|of\b)/i.test(afterFrac);
          var hasFracWord = /\b(?:fraction|simplify|reduce|equivalent|compare|add|subtract|multiply|divide|ratio|part|shaded|percent|decimal|cup|mile|inch|meter|liter|hour|write|compute|solve|evaluate)\b/i.test(beforeFrac);
          var isBareCalendarDate = fNumVal >= 1 && fNumVal <= 12 && fDenVal >= 13 && fDenVal <= 31 && !nearMathOp
            && (looksLikeDateCtx || (!hasFracWord && /^\s*(?:$|[,.;:!?)\]]|\s+(?:20\d\d|19\d\d)\b)/.test(afterFrac) && !/\d\s+$/.test(beforeFrac)));
          if (!isBareCalendarDate) {
            flushText();
            var nfInner = oMathFracInnerXml(oMathRunXml(numFracM[1], fracOpt), oMathRunXml(numFracM[2], fracOpt));
            var nfAtt = readAttachedOmmlScripts(nfInner, i + numFracM[0].length);
            segs.push({ kind: 'omml', xml: nfAtt.xml });
            i = nfAtt.end;
            continue;
          }
        }
        var varFracM = /^(\d{0,3}[A-Za-z])\s*\/\s*(\d{1,3}[A-Za-z]?|[A-Za-z])(?![A-Za-z0-9/])/.exec(src.slice(i));
        if (varFracM) {
          var vfLeft = varFracM[1], vfRight = varFracM[2];
          var isUnitSlash = /^(?:m|km|cm|mm|mi|ft|in|yd|kg|g|lb|oz|l|ml|s|h|hr|min|sec|mph|kph)$/i.test(vfLeft)
            && /^(?:s|h|hr|min|sec|m|l|kg|g|gal|mi|ft)$/i.test(vfRight);
          if (!isUnitSlash) {
            flushText();
            var vfInner = oMathFracInnerXml(oMathRunXml(vfLeft, fracOpt), oMathRunXml(vfRight, fracOpt));
            var vfAtt = readAttachedOmmlScripts(vfInner, i + varFracM[0].length);
            segs.push({ kind: 'omml', xml: vfAtt.xml });
            i = vfAtt.end;
            continue;
          }
        }
      }
      buf += ch;
      i += 1;
    }
    flushText();

    // Coalesce adjacent OMML segments bridged by math operators, numbers, and single-letter variables
    // (excluding 2+ letter prose words so "y = 2x^2 + 3x - 5 and x/3 = 4" stays two clean equations).
    var MATH_BRIDGE_CHARS_RE = /^[\s0-9A-Za-z.,+\-\u2212\u00D7\u00B7\u00F7\u00B1\u2213=\u2264\u2265\u2260\u2248<>\u2192()\[\]]+$/;
    var isMathBridge = function (txt) {
      return !!txt && MATH_BRIDGE_CHARS_RE.test(txt) && !/[A-Za-z]{2,}/.test(txt);
    };
    var LEADING_MATH_RE = /^([\s\S]*?)((?:^|[\s,:;(])(?:[+\-\u2212]?\d*(?:\.\d+)?[A-Za-z]\s*[=\u2264\u2265\u2260<>]\s*|[+\-\u2212]?\d*(?:\.\d+)?[A-Za-z]?\s*[+\-\u2212\u00D7\u00B7\u00F7]\s*)+)$/;
    var TRAILING_MATH_RE = /^((?:\s*[+\-\u2212\u00D7\u00B7\u00F7=\u2264\u2265\u2260<>]\s*[+\-\u2212]?(?:\d+(?:\.\d+)?[A-Za-z]?|[A-Za-z])(?![A-Za-z]))+)([\s\S]*)$/;
    var STANDALONE_ALGEBRA_EQ_RE = /(^|[\s,:;(])([+\-\u2212]?(?:\d+(?:\.\d+)?[A-Za-z]|[A-Za-z])(?:\s*[+\-\u2212\u00D7\u00B7]\s*(?:\d+(?:\.\d+)?[A-Za-z]?|[A-Za-z]|\([^()]{1,24}\)))*\s*[=\u2264\u2265\u2260<>]\s*[+\-\u2212]?(?:\d+(?:\.\d+)?[A-Za-z]?|[A-Za-z])(?:\s*[+\-\u2212\u00D7\u00B7]\s*(?:\d+(?:\.\d+)?[A-Za-z]?|[A-Za-z]))*)(?=$|[\s.,;:!?)\]])/g;

    var pushTextOrAlgebraRuns = function (textStr) {
      if (!textStr) return;
      STANDALONE_ALGEBRA_EQ_RE.lastIndex = 0;
      var lastPos = 0, am;
      while ((am = STANDALONE_ALGEBRA_EQ_RE.exec(textStr)) !== null) {
        var lead = am[1] || '';
        var eqBody = am[2] || '';
        var eqStart = am.index + lead.length;
        if (!/[A-Za-z]{2,}/.test(eqBody) && /[A-Za-z]/.test(eqBody)) {
          if (eqStart > lastPos) runs.push(rXml(textStr.slice(lastPos, eqStart), baseOpt));
          runs.push('<m:oMath>' + oMathRunXml(eqBody, baseOpt) + '</m:oMath>');
          lastPos = eqStart + eqBody.length;
        }
      }
      if (lastPos < textStr.length) runs.push(rXml(textStr.slice(lastPos), baseOpt));
    };

    var runs = [];
    var idx = 0;
    while (idx < segs.length) {
      if (segs[idx].kind === 'omml') {
        var eqXml = segs[idx].xml;
        idx += 1;
        while (idx < segs.length) {
          if (segs[idx].kind === 'omml') {
            eqXml += segs[idx].xml;
            idx += 1;
          } else if (segs[idx].kind === 'text' && idx + 1 < segs.length && segs[idx + 1].kind === 'omml' && isMathBridge(segs[idx].text)) {
            eqXml += oMathRunXml(segs[idx].text, baseOpt) + segs[idx + 1].xml;
            idx += 2;
          } else if (segs[idx].kind === 'text' && TRAILING_MATH_RE.test(segs[idx].text)) {
            var tmTrail = TRAILING_MATH_RE.exec(segs[idx].text);
            if (!/[A-Za-z]{2,}/.test(tmTrail[1])) {
              eqXml += oMathRunXml(tmTrail[1], baseOpt);
              if (tmTrail[2]) {
                segs[idx] = { kind: 'text', text: tmTrail[2] };
              } else {
                idx += 1;
              }
            }
            break;
          } else {
            break;
          }
        }
        runs.push('<m:oMath>' + eqXml + '</m:oMath>');
      } else if (segs[idx].kind === 'text' && idx + 1 < segs.length && segs[idx + 1].kind === 'omml' && LEADING_MATH_RE.test(segs[idx].text)) {
        var lm = LEADING_MATH_RE.exec(segs[idx].text);
        var leadProse = lm[1] || '';
        var leadMath = lm[2] || '';
        var leadSp = /^(\s+)/.exec(leadMath);
        if (leadSp) {
          leadProse += leadSp[1];
          leadMath = leadMath.slice(leadSp[1].length);
        }
        if (leadMath && !/[A-Za-z]{2,}/.test(leadMath)) {
          if (leadProse) pushTextOrAlgebraRuns(leadProse);
          segs[idx + 1] = { kind: 'omml', xml: oMathRunXml(leadMath, baseOpt) + segs[idx + 1].xml };
          idx += 1;
        } else {
          pushTextOrAlgebraRuns(segs[idx].text);
          idx += 1;
        }
      } else {
        pushTextOrAlgebraRuns(segs[idx].text);
        idx += 1;
      }
    }
    return runs.length ? runs : [rXml(src, baseOpt)];
  }

  // Structured workspace box builders (area_model, number_line, bar_model, columns, box)
  function buildWorkspaceBoxXml(workspaceType, widthTw, d, opt) {
    var kind = String(workspaceType || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (!kind || kind === 'none') return '';
    var o = opt || {};
    var w = Math.max(2200, Math.round(widthTw || 4000));
    var gridBorder = 'w:val="single" w:sz="8" w:space="0" w:color="000000"';
    var lightBorder = 'w:val="single" w:sz="4" w:space="0" w:color="666666"';
    var lblSz = Math.max(15, d.smallHp - 3);

    if (kind === 'area_model') {
      var cols = Math.max(1, Math.min(3, Math.floor(Number(o.workspaceCols || o.cols) || 2)));
      var rows = Math.max(1, Math.min(3, Math.floor(Number(o.workspaceRows || o.rows) || 2)));
      var sideW = Math.min(700, Math.round(w * 0.22));
      var cellW = equalColWidths(w - sideW, cols);
      var allW = [sideW].concat(cellW);
      var tRows = [];
      var topCells = [
        cellXml(pXml([rXml('\u00D7', { bold: true, sz: d.smallHp, color: '333333' })], { before: 10, after: 10, align: 'center' }), allW[0], { shade: 'EFEFEF', vAlign: 'center', padV: 30, padH: 30 })
      ];
      for (var tc = 0; tc < cols; tc++) {
        topCells.push(cellXml(pXml([rXml('________', { sz: lblSz, color: '555555' })], { before: 10, after: 10, align: 'center' }), allW[tc + 1], { shade: 'F7F7F7', vAlign: 'center', padV: 30, padH: 30 }));
      }
      tRows.push(rowXml(topCells, { cantSplit: true, height: 320, hRule: 'atLeast' }));
      for (var rr = 0; rr < rows; rr++) {
        var rCells = [
          cellXml(pXml([rXml('______', { sz: lblSz, color: '555555' })], { before: 15, after: 15, align: 'center' }), allW[0], { shade: 'F7F7F7', vAlign: 'center', padV: 30, padH: 30 })
        ];
        for (var cc = 0; cc < cols; cc++) {
          rCells.push(cellXml(pXml('', { before: 20, after: 20 }), allW[cc + 1], { padV: 40, padH: 40 }));
        }
        tRows.push(rowXml(rCells, { cantSplit: true, height: 520, hRule: 'atLeast' }));
      }
      return pXml([rXml('Area Model Workspace', { bold: true, sz: lblSz, color: '444444' })], { before: 30, after: 20, keepNext: true })
        + tableXml(allW, tRows, { borders: gridBorder, padV: 30, padH: 30 })
        + pXml([rXml('Total = ____________________', { sz: d.smallHp, color: '333333' })], { before: 40, after: 25 });
    }

    if (kind === 'number_line') {
      var segs = Math.max(4, Math.min(8, Math.floor(Number(o.workspaceCols || o.cols) || 6)));
      var segW = equalColWidths(w, segs);
      var jumpCells = segW.map(function (sw) {
        return cellXml(pXml('', { before: 10, after: 10 }), sw, {
          borders: { top: 'none', left: 'none', right: 'none', bottom: 'w:val="single" w:sz="12" w:space="0" w:color="000000"' },
          padV: 20, padH: 15
        });
      });
      var markCells = segW.map(function (sw, idx) {
        return cellXml(pXml([rXml(idx === 0 ? 'Start' : (idx === segs - 1 ? 'End' : ''), { sz: Math.max(13, lblSz - 2), color: '666666' })], { before: 15, after: 5, align: idx === segs - 1 ? 'right' : 'left' }), sw, {
          borders: {
            top: 'none',
            bottom: 'none',
            left: 'w:val="single" w:sz="8" w:space="0" w:color="000000"',
            right: idx === segs - 1 ? 'w:val="single" w:sz="8" w:space="0" w:color="000000"' : 'none'
          },
          padV: 15, padH: 20
        });
      });
      return pXml([rXml('Open Number Line Workspace', { bold: true, sz: lblSz, color: '444444' })], { before: 30, after: 20, keepNext: true })
        + tableXml(segW, [
          rowXml(jumpCells, { cantSplit: true, height: 480, hRule: 'atLeast' }),
          rowXml(markCells, { cantSplit: true, height: 240, hRule: 'atLeast' })
        ], { borders: 'none', padV: 15, padH: 15 })
        + pXml([rXml('Jumps: _____________________    Answer: __________', { sz: lblSz, color: '333333' })], { before: 35, after: 25 });
    }

    if (kind === 'bar_model' || kind === 'tape_diagram') {
      var parts = Math.max(2, Math.min(4, Math.floor(Number(o.workspaceCols || o.cols) || 2)));
      var partW = equalColWidths(w, parts);
      var wholeRow = rowXml([
        cellXml(pXml([rXml('Whole / Total: ________________', { sz: lblSz, color: '444444' })], { before: 20, after: 20, align: 'center' }), w, {
          span: parts, shade: 'F5F5F5', vAlign: 'center', padV: 40, padH: 50
        })
      ], { cantSplit: true, height: 420, hRule: 'atLeast' });
      var partRow = rowXml(partW.map(function (pw, pi) {
        return cellXml(pXml([rXml('Part ' + (pi + 1) + ': ________', { sz: lblSz, color: '444444' })], { before: 20, after: 20, align: 'center' }), pw, {
          vAlign: 'center', padV: 40, padH: 40
        });
      }), { cantSplit: true, height: 480, hRule: 'atLeast' });
      return pXml([rXml('Tape Diagram / Bar Model', { bold: true, sz: lblSz, color: '444444' })], { before: 30, after: 20, keepNext: true })
        + tableXml(partW, [wholeRow, partRow], { borders: gridBorder, padV: 35, padH: 40 })
        + pXml([rXml('Equation: __________________________    Answer: __________', { sz: lblSz, color: '333333' })], { before: 35, after: 25 });
    }

    if (kind === 'columns' || kind === 'place_value') {
      var headers = o.decimal
        ? ['Ones', '.', 'Tenths', 'Hundredths']
        : (Number(o.workspaceCols || o.cols) >= 4 ? ['Th', 'H', 'T', 'O'] : ['H', 'T', 'O']);
      var colW = equalColWidths(w, headers.length);
      var cRows = [
        rowXml(headers.map(function (h, hi) {
          return cellXml(pXml([rXml(h, { bold: true, sz: lblSz, color: '000000' })], { before: 10, after: 10, align: 'center' }), colW[hi], { shade: 'EFEFEF', vAlign: 'center', padV: 25, padH: 25 });
        }), { cantSplit: true, height: 280, hRule: 'atLeast' }),
        rowXml(headers.map(function (h, hi) {
          return cellXml(pXml(h === '.' ? [rXml('.', { bold: true, sz: d.smallHp })] : '', { before: 10, after: 10, align: 'center' }), colW[hi], { shade: 'FAFAFA', padV: 25, padH: 25 });
        }), { cantSplit: true, height: 260, hRule: 'atLeast' }),
        rowXml(headers.map(function (h, hi) {
          return cellXml(pXml(h === '.' ? [rXml('.', { bold: true, sz: d.smallHp })] : '', { before: 10, after: 10, align: 'center' }), colW[hi], { padV: 30, padH: 25 });
        }), { cantSplit: true, height: 340, hRule: 'atLeast' }),
        rowXml(headers.map(function (h, hi) {
          return cellXml(pXml(h === '.' ? [rXml('.', { bold: true, sz: d.smallHp })] : '', { before: 10, after: 10, align: 'center' }), colW[hi], { padV: 30, padH: 25 });
        }), { cantSplit: true, height: 340, hRule: 'atLeast' }),
        rowXml(headers.map(function (h, hi) {
          return cellXml(pXml(h === '.' ? [rXml('.', { bold: true, sz: d.smallHp })] : '', { before: 10, after: 10, align: 'center' }), colW[hi], {
            borders: { top: 'w:val="single" w:sz="12" w:space="0" w:color="000000"' },
            padV: 35, padH: 25
          });
        }), { cantSplit: true, height: 400, hRule: 'atLeast' })
      ];
      return pXml([rXml('Place-Value Columns', { bold: true, sz: lblSz, color: '444444' })], { before: 30, after: 20, keepNext: true })
        + tableXml(colW, cRows, { borders: lightBorder, padV: 25, padH: 25 })
        + pXml('', { before: 15, after: 10 });
    }

    if (kind === 'coordinate_grid' || kind === 'coordinate' || kind === 'coordinate_plane' || kind === 'graph') {
      var halfN = w < 4400 ? 3 : 4;
      var dim = halfN * 2;
      var gridW = Math.min(w, dim * 420);
      var colWidthsG = equalColWidths(gridW, dim);
      var minorB = 'w:val="single" w:sz="4" w:space="0" w:color="999999"';
      var axisB = 'w:val="single" w:sz="14" w:space="0" w:color="000000"';
      var gRows = [];
      for (var gr = 0; gr < dim; gr++) {
        var gCells = [];
        for (var gc = 0; gc < dim; gc++) {
          var cellLbl = '';
          if (gr === 0 && gc === halfN) cellLbl = 'y';
          else if (gr === halfN - 1 && gc === dim - 1) cellLbl = 'x';
          else if (gr === halfN && gc === halfN - 1) cellLbl = '0';
          gCells.push(cellXml(
            pXml(cellLbl ? [rXml(cellLbl, { bold: true, sz: Math.max(13, lblSz - 2), color: '333333' })] : '', {
              before: 5,
              after: 5,
              align: cellLbl === '0' ? 'right' : (cellLbl === 'x' ? 'right' : 'left')
            }),
            colWidthsG[gc],
            {
              borders: {
                top: gr === halfN ? axisB : minorB,
                bottom: gr === halfN - 1 ? axisB : minorB,
                left: gc === halfN ? axisB : minorB,
                right: gc === halfN - 1 ? axisB : minorB
              },
              padV: 12,
              padH: 15
            }
          ));
        }
        gRows.push(rowXml(gCells, { cantSplit: true, height: w < 4400 ? 280 : 320, hRule: 'exact' }));
      }
      return pXml([rXml('Coordinate Plane Workspace (\u2212' + halfN + ' to ' + halfN + ')', { bold: true, sz: lblSz, color: '444444' })], { before: 30, after: 20, keepNext: true })
        + tableXml(colWidthsG, gRows, { borders: minorB, padV: 12, padH: 12, align: 'center' })
        + pXml([rXml('Points: (___, ___)  (___, ___)    Slope (m): ______    Equation: ________________', { sz: lblSz, color: '333333' })], { before: 35, after: 25 });
    }

    if (kind === 'ratio_table' || kind === 'ratio' || kind === 'double_number_line') {
      var rLabels = Array.isArray(o.workspaceLabels || o.labels) && (o.workspaceLabels || o.labels).length >= 2
        ? [String((o.workspaceLabels || o.labels)[0] || 'Quantity A'), String((o.workspaceLabels || o.labels)[1] || 'Quantity B')]
        : ['Quantity A', 'Quantity B'];
      var rCols = Math.max(4, Math.min(6, Math.floor(Number(o.workspaceCols || o.cols) || 5)));
      var lblColW = Math.min(1450, Math.round(w * 0.28));
      var valColW = equalColWidths(w - lblColW, rCols);
      var rtWidths = [lblColW].concat(valColW);
      var headRowCells = [
        cellXml(pXml([rXml('Scale', { bold: true, sz: lblSz, color: '000000' })], { before: 15, after: 15, align: 'center' }), rtWidths[0], { shade: 'EFEFEF', vAlign: 'center', padV: 30, padH: 35 })
      ];
      for (var rc = 0; rc < rCols; rc++) {
        headRowCells.push(cellXml(pXml([rXml('\u00D7' + (rc + 1), { bold: true, sz: lblSz, color: '000000' })], { before: 15, after: 15, align: 'center' }), rtWidths[rc + 1], { shade: 'EFEFEF', vAlign: 'center', padV: 30, padH: 25 }));
      }
      var rtRows = [rowXml(headRowCells, { cantSplit: true, height: 300, hRule: 'atLeast' })];
      rLabels.forEach(function (rl) {
        var rowCells = [
          cellXml(pXml([rXml(rl, { bold: true, sz: lblSz, color: '222222' })], { before: 15, after: 15 }), rtWidths[0], { shade: 'F7F7F7', vAlign: 'center', padV: 35, padH: 45 })
        ];
        for (var vci = 0; vci < rCols; vci++) {
          rowCells.push(cellXml(pXml('', { before: 20, after: 20 }), rtWidths[vci + 1], { padV: 35, padH: 25 }));
        }
        rtRows.push(rowXml(rowCells, { cantSplit: true, height: 420, hRule: 'atLeast' }));
      });
      return pXml([rXml('Ratio Table Workspace', { bold: true, sz: lblSz, color: '444444' })], { before: 30, after: 20, keepNext: true })
        + tableXml(rtWidths, rtRows, { borders: gridBorder, padV: 30, padH: 30 })
        + pXml([rXml('Unit rate / Scale factor: __________________    Answer: __________', { sz: lblSz, color: '333333' })], { before: 35, after: 25 });
    }

    if (kind === 'equation_steps' || kind === 'equation' || kind === 'algebra_steps' || kind === 'solve_steps') {
      var stepRowCount = Math.max(2, Math.min(6, Math.floor(Number(o.workspaceRows || o.rows) || 4)));
      var opW = Math.round(w * 0.38);
      var eqW = w - opW;
      var esWidths = [opW, eqW];
      var esRows = [
        rowXml([
          cellXml(pXml([rXml('Step / Operation (both sides)', { bold: true, sz: lblSz, color: '000000' })], { before: 15, after: 15 }), esWidths[0], { shade: 'EFEFEF', vAlign: 'center', padV: 30, padH: 45 }),
          cellXml(pXml([rXml('Resulting Equation', { bold: true, sz: lblSz, color: '000000' })], { before: 15, after: 15 }), esWidths[1], { shade: 'EFEFEF', vAlign: 'center', padV: 30, padH: 45 })
        ], { cantSplit: true, height: 300, hRule: 'atLeast' })
      ];
      for (var sr = 0; sr < stepRowCount; sr++) {
        esRows.push(rowXml([
          cellXml(pXml([rXml((sr + 1) + '.', { bold: true, sz: lblSz, color: '666666' })], { before: 15, after: 15 }), esWidths[0], { padV: 35, padH: 45 }),
          cellXml(pXml('', { before: 15, after: 15 }), esWidths[1], { padV: 35, padH: 45 })
        ], { cantSplit: true, height: 420, hRule: 'atLeast' }));
      }
      esRows.push(rowXml([
        cellXml(pXml([rXml('Check by substitution:', { bold: true, sz: lblSz, color: '333333' })], { before: 15, after: 15 }), esWidths[0], { shade: 'F7F7F7', vAlign: 'center', padV: 30, padH: 45 }),
        cellXml(pXml('', { before: 15, after: 15 }), esWidths[1], { shade: 'F7F7F7', padV: 30, padH: 45 })
      ], { cantSplit: true, height: 380, hRule: 'atLeast' }));
      return pXml([rXml('Step-by-Step Equation Workspace', { bold: true, sz: lblSz, color: '444444' })], { before: 30, after: 20, keepNext: true })
        + tableXml(esWidths, esRows, { borders: gridBorder, padV: 30, padH: 40 })
        + pXml('', { before: 15, after: 10 });
    }

    if (kind === 'data_plot' || kind === 'box_plot' || kind === 'dot_plot' || kind === 'statistics') {
      var plotSegs = Math.max(6, Math.min(10, Math.floor(Number(o.workspaceCols || o.cols) || 8)));
      var plotSegW = equalColWidths(w, plotSegs);
      var plotTopCells = plotSegW.map(function (sw) {
        return cellXml(pXml('', { before: 15, after: 15 }), sw, {
          borders: { top: 'none', left: 'none', right: 'none', bottom: 'w:val="single" w:sz="12" w:space="0" w:color="000000"' },
          padV: 20, padH: 10
        });
      });
      var plotNotchCells = plotSegW.map(function (sw, idx) {
        return cellXml(pXml('', { before: 10, after: 5 }), sw, {
          borders: {
            top: 'none',
            bottom: 'none',
            left: 'w:val="single" w:sz="8" w:space="0" w:color="000000"',
            right: idx === plotSegs - 1 ? 'w:val="single" w:sz="8" w:space="0" w:color="000000"' : 'none'
          },
          padV: 12, padH: 10
        });
      });
      var statCols = ['Min', 'Q1', 'Median', 'Q3', 'Max', 'IQR'];
      var statW = equalColWidths(w, statCols.length);
      var statTbl = tableXml(statW, [
        rowXml(statCols.map(function (sc, sci) {
          return cellXml(pXml([rXml(sc, { bold: true, sz: lblSz, color: '000000' })], { before: 12, after: 12, align: 'center' }), statW[sci], { shade: 'EFEFEF', vAlign: 'center', padV: 25, padH: 20 });
        }), { cantSplit: true, height: 280, hRule: 'atLeast' }),
        rowXml(statCols.map(function (_, sci) {
          return cellXml(pXml('', { before: 15, after: 15, align: 'center' }), statW[sci], { padV: 30, padH: 20 });
        }), { cantSplit: true, height: 340, hRule: 'atLeast' })
      ], { borders: lightBorder, padV: 25, padH: 20 });
      return pXml([rXml('Dot-Plot & Box-Plot Workspace', { bold: true, sz: lblSz, color: '444444' })], { before: 30, after: 20, keepNext: true })
        + tableXml(plotSegW, [
          rowXml(plotTopCells, { cantSplit: true, height: 640, hRule: 'atLeast' }),
          rowXml(plotNotchCells, { cantSplit: true, height: 220, hRule: 'atLeast' })
        ], { borders: 'none', padV: 12, padH: 10 })
        + pXml([rXml('5-Number Summary (sort data first):', { bold: true, sz: Math.max(14, lblSz - 1), color: '444444' })], { before: 30, after: 15, keepNext: true })
        + statTbl
        + pXml('', { before: 15, after: 10 });
    }

    // Default structured workspace box
    return pXml([rXml('Show your work', { italic: true, sz: lblSz, color: '666666' })], {
      before: 25,
      after: Math.round(d.writeLineHeight * 1.15),
      borders: {
        top: 'w:val="dashed" w:sz="4" w:space="2" w:color="999999"',
        bottom: 'w:val="dashed" w:sz="4" w:space="2" w:color="999999"',
        left: 'w:val="dashed" w:sz="4" w:space="4" w:color="999999"',
        right: 'w:val="dashed" w:sz="4" w:space="4" w:color="999999"'
      }
    });
  }

  function decimalAlignedRunsXml(numStr, maxDec, runOpt, prefixText) {
    var str = String(numStr == null ? '' : numStr).trim();
    var runs = [];
    if (prefixText) runs.push(rXml(prefixText, runOpt));
    runs.push(rXml(str, runOpt));
    if (maxDec > 0) {
      var dot = str.indexOf('.');
      var curDec = dot >= 0 ? (str.length - dot - 1) : 0;
      var pad = '';
      if (dot < 0) pad += '\u2008'; // punctuation space for missing decimal point
      var missing = maxDec - curDec;
      for (var k = 0; k < missing; k++) pad += '\u2007'; // figure space matches digit width
      if (pad) runs.push(rXml(pad, runOpt));
    }
    return runs;
  }

  function buildDivisionBracketParagraphsXml(tag, divisorStr, dividendStr, cellW, mathSz, d) {
    var innerW = Math.max(1200, Math.round(cellW * 0.78));
    var divW = Math.max(420, Math.min(Math.round(innerW * 0.34), Math.max(460, divisorStr.length * 220 + 180)));
    var inW = Math.max(620, innerW - divW);
    var divBorder = 'w:val="single" w:sz="10" w:space="0" w:color="000000"';
    var divTbl = tableXml([divW, inW], [
      rowXml([
        cellXml(
          pXml([rXml(divisorStr, { bold: true, sz: mathSz, color: '000000' })], { before: 15, after: 15, align: 'right' }),
          divW,
          { borders: { top: 'none', left: 'none', right: 'none', bottom: 'none' }, padV: 25, padH: 55, vAlign: 'center' }
        ),
        cellXml(
          pXml([rXml(dividendStr, { bold: true, sz: mathSz, color: '000000' })], { before: 15, after: 15, align: 'left' }),
          inW,
          { borders: { top: divBorder, left: divBorder, right: 'none', bottom: 'none' }, padV: 25, padH: 85, vAlign: 'center' }
        )
      ], { cantSplit: true })
    ], { borders: 'none', padV: 20, padH: 40, align: 'center' });
    return [
      pXml([rXml(tag, { bold: true, sz: d.smallHp, color: '444444' })], { before: 10, after: 180, align: 'left' }),
      divTbl,
      pXml('', { before: Math.round(d.writeLineHeight * 0.9), after: 20 })
    ];
  }

  function normalizeMathFact(raw) {
    if (raw == null) return null;
    var NUM_RE = '-?(?:\\d+(?:\\.\\d+)?|\\.\\d+)';
    var BIN_RE = new RegExp('^(' + NUM_RE + ')\\s*([-+xX*/:\\u2212\\u2013\\u2014\\u00D7\\u00F7\\u00B7\\u22C5])\\s*(' + NUM_RE + ')$');
    var MULTI_ADD_RE = new RegExp('^(' + NUM_RE + ')(?:\\s*\\+\\s*(' + NUM_RE + ')){2,}$');

    if (typeof raw === 'string' || typeof raw === 'number') {
      var str = String(raw).trim();
      if (!str) return null;
      if (MULTI_ADD_RE.test(str)) {
        var opsArr = str.split('+').map(function (s) { return s.trim(); }).filter(Boolean);
        return {
          a: Number(opsArr[0]),
          b: Number(opsArr[opsArr.length - 1]),
          operands: opsArr,
          op: 'add',
          opSym: '+',
          expr: opsArr.join(' + '),
          hasEquals: false,
          hasBlank: false,
          isPair: false,
          answer: computeSumAnswer(opsArr),
          hint: '',
          practice: false
        };
      }
      var mStr = BIN_RE.exec(str);
      if (mStr) {
        var sa = Number(mStr[1]);
        var sb = Number(mStr[3]);
        var sop = normalizeMathOp(mStr[2]);
        if (sop.key) {
          return {
            a: sa,
            b: sb,
            aStr: mStr[1],
            bStr: mStr[3],
            operands: [mStr[1], mStr[3]],
            op: sop.key,
            opSym: sop.sym,
            expr: mStr[1] + ' ' + sop.sym + ' ' + mStr[3],
            hasEquals: false,
            hasBlank: false,
            isPair: false,
            answer: computeMathAnswer(sa, sb, sop.key),
            hint: '',
            practice: false
          };
        }
      }
      return {
        a: null,
        b: null,
        operands: null,
        op: '',
        opSym: '',
        expr: str.replace(/_{2,}/g, '______'),
        hasEquals: str.indexOf('=') >= 0,
        hasBlank: /_{2,}/.test(str),
        isPair: false,
        answer: '',
        hint: '',
        practice: false
      };
    }
    if (typeof raw !== 'object') return null;
    var src = (raw.fact && typeof raw.fact === 'object') ? raw.fact : raw;

    // Quantity Discrimination pair (left vs right)
    if (raw.left != null && raw.right != null && src.a == null && src.b == null) {
      var lNum = String(raw.left).trim();
      var rNum = String(raw.right).trim();
      var pairAns = raw.answer != null && raw.answer !== ''
        ? String(raw.answer).trim()
        : (Number.isFinite(Number(lNum)) && Number.isFinite(Number(rNum))
          ? String(Math.max(Number(lNum), Number(rNum)))
          : '');
      return {
        a: null,
        b: null,
        operands: null,
        op: '',
        opSym: '',
        left: lNum,
        right: rNum,
        expr: lNum + '    or    ' + rNum,
        hasEquals: true,
        hasBlank: false,
        isPair: true,
        answer: pairAns,
        hint: String(raw.hint || '').trim(),
        workspaceType: String(raw.workspaceType || '').trim(),
        practice: !!raw.practice
      };
    }

    var opInfo = normalizeMathOp(src.op || src.symbol || raw.op || raw.symbol);
    var operands = null;
    if (Array.isArray(src.operands) && src.operands.length >= 2) {
      var cleanOps = src.operands.map(function (v) { return String(v == null ? '' : v).trim(); }).filter(function (v) {
        return v !== '' && Number.isFinite(Number(v));
      });
      if (cleanOps.length >= 2) operands = cleanOps;
    } else if (src.a != null && src.b != null && src.c != null
      && Number.isFinite(Number(src.a)) && Number.isFinite(Number(src.b)) && Number.isFinite(Number(src.c))) {
      operands = [String(src.a).trim(), String(src.b).trim(), String(src.c).trim()];
      if (!opInfo.key) opInfo = { key: 'add', sym: '+' };
    }

    var aStr = src.a != null && String(src.a).trim() !== '' && Number.isFinite(Number(src.a)) ? String(src.a).trim() : '';
    var bStr = src.b != null && String(src.b).trim() !== '' && Number.isFinite(Number(src.b)) ? String(src.b).trim() : '';
    var a = aStr !== '' ? Number(aStr) : (operands ? Number(operands[0]) : null);
    var b = bStr !== '' ? Number(bStr) : (operands ? Number(operands[operands.length - 1]) : null);

    var rawText = '';
    if (raw.prompt != null && String(raw.prompt).trim()) rawText = String(raw.prompt).trim();
    else if (raw.question != null && String(raw.question).trim()) rawText = String(raw.question).trim();
    else if (raw.expr != null && String(raw.expr).trim()) rawText = String(raw.expr).trim();
    else if (raw.text != null && String(raw.text).trim()) rawText = String(raw.text).trim();
    else if (raw.display != null && String(raw.display).trim()) rawText = String(raw.display).trim();
    else if (raw.expression != null && String(raw.expression).trim()) rawText = String(raw.expression).trim();
    else if (raw.word != null && String(raw.word).trim()) rawText = String(raw.word).trim();

    if (rawText && (!operands || !opInfo.key)) {
      if (MULTI_ADD_RE.test(rawText)) {
        operands = rawText.split('+').map(function (s) { return s.trim(); }).filter(Boolean);
        opInfo = { key: 'add', sym: '+' };
        a = Number(operands[0]);
        b = Number(operands[operands.length - 1]);
        aStr = operands[0];
        bStr = operands[operands.length - 1];
      } else if (a === null || b === null || !opInfo.key) {
        var mObj = BIN_RE.exec(rawText);
        if (mObj) {
          aStr = mObj[1];
          bStr = mObj[3];
          a = Number(aStr);
          b = Number(bStr);
          opInfo = normalizeMathOp(mObj[2]);
          operands = [aStr, bStr];
        }
      }
    }
    if (!operands && a !== null && b !== null && opInfo.key) {
      operands = [aStr || String(a), bStr || String(b)];
    }

    var expr = rawText
      ? rawText.replace(/_{2,}/g, '______')
      : (operands && operands.length >= 3 && opInfo.key === 'add'
        ? operands.join(' + ')
        : (a !== null && b !== null && opInfo.sym ? ((aStr || String(a)) + ' ' + opInfo.sym + ' ' + (bStr || String(b))) : ''));
    if (!expr) return null;

    var hasEq = expr.indexOf('=') >= 0;
    var hasBlank = /_{2,}/.test(expr);
    var ans = (raw.answer != null && raw.answer !== '')
      ? String(raw.answer).trim()
      : (operands && operands.length >= 3 && opInfo.key === 'add'
        ? computeSumAnswer(operands)
        : (a !== null && b !== null && opInfo.key ? computeMathAnswer(a, b, opInfo.key) : ''));

    return {
      a: a,
      b: b,
      aStr: aStr || (a !== null ? String(a) : ''),
      bStr: bStr || (b !== null ? String(b) : ''),
      operands: operands,
      op: opInfo.key,
      opSym: opInfo.sym,
      expr: expr,
      expression: raw.expression != null && String(raw.expression).trim() && String(raw.expression).trim() !== expr ? String(raw.expression).trim() : '',
      hasEquals: hasEq,
      hasBlank: hasBlank,
      isPair: false,
      answer: ans,
      hint: String(raw.hint || '').trim(),
      aidUri: typeof raw.aidUri === 'string' ? raw.aidUri.trim() : (typeof raw.imageUri === 'string' ? raw.imageUri.trim() : ''),
      aidLabel: String(raw.aidLabel || raw.visualAid || raw.imageAlt || raw.diagramAlt || '').trim(),
      diagramUri: typeof raw.diagramUri === 'string' ? raw.diagramUri.trim() : '',
      essentialVisual: !!raw.essentialVisual,
      workspaceType: String(raw.workspaceType || '').trim(),
      workspaceCols: raw.workspaceCols,
      workspaceRows: raw.workspaceRows,
      workspaceLabels: Array.isArray(raw.workspaceLabels) ? raw.workspaceLabels : undefined,
      decimal: !!raw.decimal,
      choices: Array.isArray(raw.choices) ? raw.choices.map(choiceText).filter(Boolean) : [],
      writeLines: Number(raw.writeLines) > 0 ? Math.min(8, Math.floor(Number(raw.writeLines))) : 0,
      steps: Array.isArray(raw.steps) ? raw.steps : [],
      remainder: !!raw.remainder,
      practice: !!raw.practice
    };
  }

  function equalColWidths(contentW, count) {
    var n = Math.max(1, Math.floor(Number(count) || 1));
    var w = Math.floor(contentW / n);
    var widths = [];
    for (var i = 0; i < n; i++) {
      widths.push(i === n - 1 ? contentW - w * (n - 1) : w);
    }
    return widths;
  }

  function buildMathDcpmExample(items) {
    var multi = (items || []).filter(function (it) {
      return !it.practice && /^[0-9]{2,}$/.test(String(it.answer || '').trim());
    })[0];
    if (!multi) return '';
    var key = String(multi.answer).trim();
    var lastDig = (Number(key.charAt(key.length - 1)) + 1) % 10;
    var wrote = key.slice(0, -1) + String(lastDig);
    var dc = key.length - 1;
    return 'For example, if the key says ' + key + ' and the student wrote ' + wrote + ', that is ' + dc + (dc === 1 ? ' digit' : ' digits') + ' correct.';
  }

  function buildTeacherMathScoringPageXml(title, practiceItems, scoredItems, opts) {
    var o = opts || {};
    var d = o.d;
    var contentW = o.contentW;
    var timeSec = Number(o.timeSec) || 0;
    var allowSkip = o.allowSkip !== false;
    var hasPairs = !!o.hasPairs;
    var isDcpm = o.isDcpm === true || (!hasPairs && timeSec > 0 && o.scoreUnit !== 'items_correct');
    var noun = hasPairs ? 'question' : 'problem';
    var samplesN = practiceItems.length;
    var allItems = practiceItems.concat(scoredItems);
    var hasNeg = allItems.some(function (it) { return /^[-−]/.test(String(it.answer || '')); });

    var giveSteps = [];
    if (Array.isArray(o.administrationScript) && o.administrationScript.length) {
      giveSteps = o.administrationScript.map(function (s) { return String(s || '').trim(); }).filter(Boolean);
    } else if (typeof o.administrationScript === 'string' && o.administrationScript.trim()) {
      giveSteps = o.administrationScript.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    } else {
      if (samplesN > 0) {
        giveSteps.push((samplesN === 1
          ? 'Do the practice ' + noun + ' first, with the student, and say the answer.'
          : 'Do the ' + samplesN + ' practice ' + noun + 's first, with the student, and say each answer.') + ' Practice items do not count.');
      }
      giveSteps.push(timeSec > 0
        ? (samplesN > 0 ? 'Then start a clock for ' : 'Start a clock for ') + formatDurationLabel(timeSec) + '. When the time is up, the student stops.'
        : 'There is no clock. The student may take as long as needed.');
      if (allowSkip) giveSteps.push('The student may skip a ' + noun + ', as on screen.');
      if (isDcpm && timeSec > 0) {
        giveSteps.push('If the student finishes every ' + noun + ' before the time is up, write down the number of seconds used.');
      }
    }

    var scoreSteps = [];
    if (Array.isArray(o.scoringSteps) && o.scoringSteps.length) {
      scoreSteps = o.scoringSteps.map(function (s) { return String(s || '').trim(); }).filter(Boolean);
    } else if (isDcpm) {
      scoreSteps.push('Compare each answer with the key one place at a time: ones with ones, tens with tens, and so on. Each digit that matches is 1 digit correct.');
      var exLine = typeof o.dcpmExample === 'string' && o.dcpmExample.trim()
        ? o.dcpmExample.trim()
        : buildMathDcpmExample(scoredItems);
      if (exLine) scoreSteps.push(exLine);
      scoreSteps.push('A ' + noun + ' left blank gets 0.' + (hasNeg ? ' So does an answer with the wrong sign.' : ''));
      scoreSteps.push('Add up the digits correct' + (samplesN > 0 ? ', leaving out the practice items.' : '.'));
      if (timeSec <= 0) {
        scoreSteps.push('With no clock there is no score in digits correct per minute.');
      } else if (timeSec === 60) {
        scoreSteps.push('If the time ran out: the score is the number of digits correct, because the time is 1 minute.');
        scoreSteps.push('If every ' + noun + ' was finished early: score = digits correct \u00D7 60 \u00F7 seconds used, rounded to a whole number. Under 20 seconds, there is no score.');
      } else {
        var mins = Math.round((timeSec / 60) * 100) / 100;
        scoreSteps.push('If the time ran out: score = digits correct \u00F7 ' + mins + ' (the minutes), rounded to a whole number.');
        scoreSteps.push('If every ' + noun + ' was finished early: score = digits correct \u00D7 60 \u00F7 seconds used, rounded to a whole number. Under 20 seconds, there is no score.');
      }
      scoreSteps.push(timeSec > 0
        ? 'If the check is stopped before the time is up and before the last ' + noun + ', there is no score.'
        : 'If the check is stopped before the last ' + noun + ', there is no score.');
    } else {
      scoreSteps.push(hasPairs
        ? 'A question is right when the circled number is the bigger one, the one in the key.'
        : 'A problem is right when the number written matches the key.');
      scoreSteps.push('The score is the number of ' + noun + 's right' + (samplesN > 0 ? ', leaving out the practice items.' : '.'));
      if (timeSec > 0) scoreSteps.push('If the student finishes before the time is up, the score is still the number right.');
    }

    var paperVsScreenNote = typeof o.paperVsScreenNote === 'string' && o.paperVsScreenNote.trim()
      ? o.paperVsScreenNote.trim()
      : 'Scores on paper and on screen may differ. Compare a student with their own earlier results, gathered the same way.';

    var out = [];
    out.push(pageBreakXml());
    out.push(shadedBoxXml(
      pXml([rXml(KEY_NOTICE, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 20, after: 20 }),
      contentW,
      d,
      { shade: 'F0F0F0', borderSz: 12, padV: 70, padH: 120 }
    ));
    out.push(pXml([rXml('Teacher Page \u2014 ' + title, { bold: true, sz: d.titleHp - 4, color: '000000' })], {
      style: 'Heading1',
      before: 140,
      after: 80,
      keepNext: true
    }));

    out.push(sectionHeadXml('How to give it', '', d, false));
    giveSteps.forEach(function (step, si) {
      out.push(pXml([
        rXml((si + 1) + '.  ', { bold: true, sz: d.bodyHp, color: '000000' }),
        rXml(step, { sz: d.bodyHp, color: '111111' })
      ], { before: 20, after: 35, indentLeft: 320, hanging: 320, keepLines: true }));
    });

    out.push(sectionHeadXml('How to score it', '', d, false));
    scoreSteps.forEach(function (step) {
      out.push(pXml([
        rXml('\u2022  ', { bold: true, sz: d.bodyHp, color: '000000' }),
        rXml(step, { sz: d.bodyHp, color: '111111' })
      ], { before: 20, after: 35, indentLeft: 260, hanging: 260, keepLines: true }));
    });

    // Teacher Tally Box
    var tallyFields = isDcpm
      ? (timeSec > 0
        ? [['Digits correct:', '______________'], ['Seconds used (if early):', '______________'], ['Score (DCPM):', '______________']]
        : [['Digits correct:', '______________'], ['Items right:', '______ / ' + scoredItems.length]])
      : [['Number right:', '______ / ' + scoredItems.length], ['Seconds used:', '______________']];
    var tallyW = equalColWidths(contentW, tallyFields.length);
    out.push(pXml('', { before: 40, after: 10 }));
    out.push(tableXml(tallyW, [
      rowXml(tallyFields.map(function (tf, ti) {
        return cellXml(pXml([
          rXml(tf[0] + '  ', { bold: true, sz: d.smallHp, color: '000000' }),
          rXml(tf[1], { sz: d.smallHp, color: '000000' })
        ], { before: 30, after: 30 }), tallyW[ti], { shade: 'FAFAFA', padV: 60, padH: 80 });
      }), { cantSplit: true })
    ], { borders: 'w:val="single" w:sz="8" w:space="0" w:color="000000"', padV: 50, padH: 70 }));

    out.push(pXml('', { before: 40, after: 15 }));
    out.push(shadedBoxXml(
      pXml([rXml(paperVsScreenNote, { bold: true, sz: d.smallHp, color: '000000' })], { before: 20, after: 20 }),
      contentW,
      d,
      { shade: 'FFFFFF', borderSz: 10, padV: 60, padH: 100, cantSplit: true }
    ));

    if (samplesN > 0) {
      out.push(pXml([rXml('Note: In the results file, the practice items are numbered first, so ' + noun + ' 1 here is item ' + (samplesN + 1) + ' there.', { italic: true, sz: d.smallHp, color: '333333' })], {
        before: 70,
        after: 40
      }));
    }
    return out.join('\n');
  }

  function renderMathGridTableXml(subsetItems, cfg) {
    var d = cfg.d;
    var contentW = cfg.contentW;
    var layout = cfg.layout;
    var perItemLayout = cfg.perItemLayout;
    var isProbeMath = cfg.isProbeMath;
    var imgReg = cfg.imgReg;
    var scaffoldedOn = cfg.scaffoldedOn;
    var defaultWorkspace = cfg.defaultWorkspace || '';
    var hasVisualAids = subsetItems.some(function (it) {
      return !!(it.diagramUri && isRasterDataUri(it.diagramUri)) || !!((!isProbeMath || it.essentialVisual) && it.aidUri && isRasterDataUri(it.aidUri));
    });
    var hasWorkspaces = subsetItems.some(function (it) { return !!(it.workspaceType || defaultWorkspace); });
    var maxExprLen = subsetItems.reduce(function (mx, it) { return Math.max(mx, it.expr.length); }, 0);
    var explicitCols = Number(cfg.explicitCols) || 0;
    var cols;
    if (explicitCols >= 1 && explicitCols <= 4) {
      cols = Math.floor(explicitCols);
    } else if (hasVisualAids || hasWorkspaces) {
      cols = maxExprLen > 48 ? 1 : 2;
    } else if (d.name === 'large_print') {
      cols = 1;
    } else if (layout === 'vertical' || perItemLayout) {
      cols = maxExprLen > 24 ? 2 : (d.name === 'primary' ? 3 : 4);
    } else {
      if (maxExprLen > 42) cols = 1;
      else if (maxExprLen > 20) cols = 2;
      else if (d.name === 'compact' && subsetItems.length >= 16) cols = 4;
      else cols = 3;
    }
    if (subsetItems.length > 0 && subsetItems.length < cols) {
      cols = subsetItems.length;
    }

    var widths = equalColWidths(contentW, cols);
    var stackAllowed = layout === 'vertical' || perItemLayout;
    var mathSz = stackAllowed ? Math.min(34, d.bodyHp + 6) : Math.min(30, d.bodyHp + 2);
    var gridRows = [];

    for (var start = 0; start < subsetItems.length; start += cols) {
      var rowCells = [];
      for (var c = 0; c < cols; c++) {
        var idx = start + c;
        if (idx >= subsetItems.length) {
          rowCells.push(cellXml(pXml('', { before: 0, after: 0 }), widths[c], { padV: d.cellPadV, padH: d.cellPadH }));
          continue;
        }
        var it = subsetItems[idx];
        var tag = it.practice ? 'Practice:' : (it.numLabel + '.');
        var isDivBracket = stackAllowed && !it.isPair && !it.hasEquals && !it.hasBlank
          && it.op === 'div' && it.a !== null && it.b !== null;
        var canStack = stackAllowed && !it.isPair && !it.hasEquals && !it.hasBlank
          && it.op !== 'div' && it.opSym
          && ((Array.isArray(it.operands) && it.operands.length >= 2) || (it.a !== null && it.b !== null));
        var gridVisualSrc = (it.diagramUri && isRasterDataUri(it.diagramUri))
          ? it.diagramUri
          : ((!isProbeMath || it.essentialVisual) && it.aidUri && isRasterDataUri(it.aidUri) ? it.aidUri : '');
        var aidDraw = gridVisualSrc
          ? imgReg.addImage(
              gridVisualSrc,
              Math.max(1.4, Math.min(2.75, (widths[c] / 1440) - 0.25)),
              1.15,
              it.aidLabel || ('Visual model for ' + it.expr)
            )
          : '';
        var wsType = it.workspaceType || defaultWorkspace;
        var wsXml = wsType
          ? buildWorkspaceBoxXml(wsType, Math.max(2200, widths[c] - 240), d, {
              workspaceCols: it.workspaceCols,
              workspaceRows: it.workspaceRows,
              workspaceLabels: it.workspaceLabels,
              decimal: it.decimal
            })
          : '';

        if (isDivBracket) {
          var divParas = buildDivisionBracketParagraphsXml(tag, it.bStr || String(it.b), it.aStr || String(it.a), widths[c], mathSz, d);
          if (aidDraw) {
            divParas.push(pXml([drawingRunXml(aidDraw)], { before: 20, after: 35, align: 'center' }));
          }
          if (wsXml) divParas.push(wsXml);
          if (it.hint && !isProbeMath) {
            divParas.push(pXml([rXml('Hint: ' + it.hint, { italic: true, sz: Math.max(16, d.smallHp - 2), color: '555555' })], { before: 10, after: 10 }));
          }
          rowCells.push(cellXml(divParas, widths[c], { padV: d.cellPadV + 20, padH: d.cellPadH + 20, shade: cfg.cellShade || '' }));
        } else if (canStack) {
          var stackIndentR = Math.round(widths[c] * 0.16);
          var opList = (Array.isArray(it.operands) && it.operands.length >= 2)
            ? it.operands
            : [it.aStr || String(it.a), it.bStr || String(it.b)];
          var maxDec = 0;
          if (it.op === 'add' || it.op === 'sub') {
            opList.forEach(function (opS) { maxDec = Math.max(maxDec, decimalScaleOf(opS)); });
          }
          var cellParas = [
            pXml([rXml(tag, { bold: true, sz: d.smallHp, color: '444444' })], { before: 10, after: 30, align: 'left' })
          ];
          var stackRunOpt = { bold: true, sz: mathSz, color: '000000' };
          for (var oi = 0; oi < opList.length; oi++) {
            var isLast = oi === opList.length - 1;
            var pref = isLast ? (it.opSym + '  ') : '';
            var lineRuns = maxDec > 0
              ? decimalAlignedRunsXml(opList[oi], maxDec, stackRunOpt, pref)
              : [rXml(pref + String(opList[oi]), stackRunOpt)];
            cellParas.push(pXml(lineRuns, {
              before: 0,
              after: isLast ? 40 : 10,
              align: 'right',
              indentRight: stackIndentR,
              borders: isLast ? { bottom: 'w:val="single" w:sz="10" w:space="2" w:color="000000"' } : null
            }));
          }
          cellParas.push(pXml('', { before: Math.round(d.writeLineHeight * 0.75), after: 30 }));
          if (aidDraw) {
            cellParas.push(pXml([drawingRunXml(aidDraw)], { before: 30, after: 40, align: 'center' }));
          }
          if (wsXml) cellParas.push(wsXml);
          if (it.hint && !isProbeMath) {
            cellParas.push(pXml([rXml('Hint: ' + it.hint, { italic: true, sz: Math.max(16, d.smallHp - 2), color: '555555' })], {
              before: 10,
              after: 10
            }));
          }
          rowCells.push(cellXml(cellParas, widths[c], { padV: d.cellPadV + 20, padH: d.cellPadH + 20, shade: cfg.cellShade || '' }));
        } else {
          var lineRuns = [rXml(tag + '  ', { bold: true, sz: d.bodyHp, color: '000000' })];
          var exprRunOpt = { bold: true, sz: mathSz, color: '000000' };
          if (it.isPair) {
            lineRuns.push(rXml(it.left, exprRunOpt));
            lineRuns.push(rXml('    |    ', { sz: d.bodyHp, color: '666666' }));
            lineRuns.push(rXml(it.right, exprRunOpt));
          } else if (it.hasEquals || it.hasBlank) {
            lineRuns = lineRuns.concat(formatMathRunsXml(it.expr, exprRunOpt));
          } else {
            lineRuns = lineRuns.concat(formatMathRunsXml(it.expr + ' = ', exprRunOpt));
            lineRuns.push(rXml('______', { sz: mathSz, color: '000000' }));
          }
          var hParas = [
            pXml(lineRuns, { before: 40, after: (it.hint || aidDraw || wsXml) ? 40 : 80, keepLines: true })
          ];
          if (aidDraw) {
            hParas.push(pXml([drawingRunXml(aidDraw)], { before: 20, after: 50, align: 'left' }));
            if (scaffoldedOn && !wsXml) {
              hParas.push(buildWorkspaceBoxXml('box', Math.max(2200, widths[c] - 240), d, {}));
            }
          }
          if (wsXml) hParas.push(wsXml);
          if (it.hint && !isProbeMath) {
            hParas.push(pXml([rXml('Hint: ' + it.hint, { italic: true, sz: Math.max(16, d.smallHp - 2), color: '555555' })], {
              before: 0,
              after: 40,
              indentLeft: 240
            }));
          }
          rowCells.push(cellXml(hParas, widths[c], { padV: d.cellPadV + 30, padH: d.cellPadH + 10, vAlign: (aidDraw || wsXml) ? 'top' : 'center', shade: cfg.cellShade || '' }));
        }
      }
      gridRows.push(rowXml(rowCells, {
        cantSplit: true,
        height: (hasVisualAids || hasWorkspaces)
          ? Math.max(1350, d.writeLineHeight * 2 + 640)
          : (stackAllowed ? Math.max(1100, d.writeLineHeight * 2 + 520) : Math.max(520, d.writeLineHeight + 160)),
        hRule: 'atLeast'
      }));
    }

    var borderSpec = cfg.borderSpec
      || (cfg.borderless
        ? 'none'
        : ((hasVisualAids || hasWorkspaces) ? 'w:val="single" w:sz="6" w:space="0" w:color="666666"' : 'w:val="single" w:sz="4" w:space="0" w:color="CCCCCC"'));
    return tableXml(widths, gridRows, {
      borders: borderSpec,
      padV: d.cellPadV + 10,
      padH: d.cellPadH + 10
    });
  }

  function buildMathWorksheetDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density);
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var title = String(o.title || m.title || 'Math Practice Worksheet').trim() || 'Math Practice Worksheet';
    var baseSubtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || '')).trim();
    var hf = (o.headerFields || m.headerFields) && typeof (o.headerFields || m.headerFields) === 'object'
      ? (o.headerFields || m.headerFields)
      : {};
    var timeSec = Number(o.timeLimitSeconds != null ? o.timeLimitSeconds : (m.timeLimitSeconds != null ? m.timeLimitSeconds : m.timeLimitS)) || 0;
    var timeLabel = '';
    if (typeof hf.timeLimit === 'string' && hf.timeLimit.trim()) {
      timeLabel = 'Time limit: ' + hf.timeLimit.trim();
    } else if (timeSec > 0) {
      timeLabel = 'Time limit: ' + formatDurationLabel(timeSec);
    } else if (hf.timeLimit === true) {
      timeLabel = 'Time limit: ____________';
    }
    var subtitleParts = [];
    if (baseSubtitle) subtitleParts.push(baseSubtitle);
    if (timeLabel) subtitleParts.push(timeLabel);
    var subtitle = subtitleParts.join('  \u00b7  ');

    var layoutRaw = String(o.layout || m.layout || 'horizontal').trim().toLowerCase();
    var perItemLayout = o.perItemLayout === true || m.perItemLayout === true || layoutRaw === 'mixed' || layoutRaw === 'auto';
    var layout = (layoutRaw === 'vertical' || layoutRaw === 'stacked') ? 'vertical' : (perItemLayout ? 'mixed' : 'horizontal');
    var answerKeyOn = o.answerKeyOn !== undefined ? !!o.answerKeyOn
      : (o.answerKey !== undefined ? !!o.answerKey : (m.answerKeyOn !== undefined ? !!m.answerKeyOn : true));
    var separatePractice = o.separatePractice !== false && m.separatePractice !== false;
    var teacherScoringPageOn = !!(o.teacherScoringPage || m.teacherScoringPage
      || o.administrationScript || m.administrationScript
      || o.dcpmExample || m.dcpmExample
      || o.scoringSteps || m.scoringSteps
      || o.paperVsScreenNote || m.paperVsScreenNote);

    var rawFacts = Array.isArray(m.facts) ? m.facts : (Array.isArray(m.items) ? m.items : []);
    var items = [];
    var scoredSeq = 0;
    rawFacts.forEach(function (raw) {
      var norm = normalizeMathFact(raw);
      if (!norm) return;
      var rawSteps = (raw && typeof raw === 'object' && Array.isArray(raw.steps) && raw.steps.length)
        ? raw.steps
        : ((raw && typeof raw === 'object' && raw.fact && Array.isArray(raw.fact.steps) && raw.fact.steps.length) ? raw.fact.steps : null);
      if (rawSteps) {
        norm.steps = rawSteps.map(function (st) {
          return typeof st === 'string' ? st.trim() : (st && typeof st === 'object' ? String(st.text || st.step || st.label || '').trim() : '');
        }).filter(Boolean);
      }
      if (norm.practice) {
        norm.numLabel = 'Practice';
      } else {
        scoredSeq += 1;
        norm.numLabel = String(scoredSeq);
      }
      items.push(norm);
    });

    var practiceItems = items.filter(function (it) { return it.practice; });
    var scoredItems = items.filter(function (it) { return !it.practice; });
    var hasPairs = items.some(function (it) { return it.isPair; });
    var defaultDir = hasPairs
      ? 'Circle the bigger number in each pair.'
      : (timeSec > 0
        ? 'Solve each math problem carefully. Work steadily until time is up.'
        : 'Solve each math problem and write your answer clearly.');
    var directions = String(o.directions != null ? o.directions : (m.directions != null ? m.directions : defaultDir)).trim();

    var imgReg = createImageRegistry();
    var scaffoldedOn = !!(o.scaffolded || m.scaffolded);
    var defaultWorkspace = String(o.workspaceType || m.workspaceType || '').trim();
    var body = [];
    body.push(buildWorksheetHeaderXml(title, subtitle, hf, d, contentW, false));

    if (directions) {
      body.push(pXml([rXml(directions, { italic: true, sz: d.dirHp, color: '222222' })], {
        style: 'Directions',
        before: 120,
        after: 100,
        keepNext: true
      }));
    }
    var mathBiLang = resolveBilingualLang(m, o);
    if (mathBiLang) {
      body.push(buildBilingualDirectionsBoxXml(mathBiLang, 'math', d, contentW));
    }

    var isProbeMath = timeSec > 0 || isCheckModeDocx(m, o);
    var mathGlossXml = isProbeMath ? '' : buildBilingualGlossaryBoxXml(m, o, d, contentW);
    if (mathGlossXml) body.push(mathGlossXml);
    var rawMathExamples = !isProbeMath && Array.isArray(o.workedExamples || m.workedExamples) ? (o.workedExamples || m.workedExamples) : [];
    var mathExamples = rawMathExamples.map(function (ex) {
      if (typeof ex === 'string') return { label: 'Strategy', text: ex.replace(/\s+/g, ' ').trim() };
      if (!ex || typeof ex !== 'object') return null;
      var txt = String(ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
      if (!txt) return null;
      return { label: String(ex.label || 'Strategy').replace(/\s+/g, ' ').trim(), text: txt };
    }).filter(Boolean).slice(0, 4);
    if (mathExamples.length) {
      var exParas = [
        pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 35, keepNext: true })
      ];
      mathExamples.forEach(function (ex) {
        exParas.push(pXml(
          [rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' })]
            .concat(formatMathRunsXml(ex.text, { sz: d.smallHp, color: '222222' })),
          { before: 15, after: 25, indentLeft: 180, hanging: 180 }
        ));
      });
      body.push(shadedBoxXml(exParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 60, padH: 95, cantSplit: true }));
    }
    if (!mathGlossXml && !mathExamples.length) {
      body.push(pXml('', { before: 40, after: 40 }));
    }

    var gridCfgBase = {
      d: d,
      contentW: contentW,
      layout: layout,
      perItemLayout: perItemLayout,
      isProbeMath: isProbeMath,
      imgReg: imgReg,
      scaffoldedOn: scaffoldedOn,
      defaultWorkspace: defaultWorkspace,
      explicitCols: o.columns || m.columns || 0,
      borderless: !!(m.borderless || o.borderless)
    };

    if (!items.length) {
      body.push(pXml([rXml('No math problems are available yet.', { italic: true, sz: d.bodyHp })], { before: 120, after: 120 }));
    } else if (d && d.linearUnboxed) {
      items.forEach(function (it) {
        var tag = it.practice ? 'Practice:' : (it.numLabel + '.');
        var eqText = it.isPair
          ? (it.left + ' or ' + it.right)
          : ((it.hasEquals || it.hasBlank) ? it.expr : (it.expr + ' = ____'));
        var runs = [rXml(tag + ' ', { bold: true, sz: d.bodyHp, color: '000000' })];
        if (!it.isPair) {
          runs.push(buildOmmlEquationXml(eqText));
        } else {
          runs.push(rXml(eqText, { sz: d.bodyHp, color: '000000' }));
        }
        body.push(pXml(runs, { style: 'Normal', before: 60, after: 60 }));
        if (!isProbeMath && (it.aidUri || it.aidLabel)) {
          body.push(pXml([rXml('[Graphic description: ' + String(it.aidLabel || ('Visual model for ' + it.expr)) + ']', { sz: d.bodyHp, color: '000000' })], { style: 'Normal', before: 20, after: 60 }));
        }
        if (it.hint && !isProbeMath) {
          body.push(pXml([rXml('Hint: ' + it.hint, { sz: d.bodyHp, color: '000000' })], { style: 'Normal', before: 20, after: 60 }));
        }
      });
    } else if (practiceItems.length > 0 && separatePractice) {
      var pracHeading = String(o.practiceHeading || m.practiceHeading || 'Practice \u2014 These do not count.').trim();
      body.push(sectionHeadXml(pracHeading, '', d, false));
      body.push(renderMathGridTableXml(practiceItems, Object.assign({}, gridCfgBase, {
        cellShade: 'F7F7F7',
        borderSpec: 'w:val="single" w:sz="8" w:space="0" w:color="666666"'
      })));
      if (scoredItems.length) {
        var scoredHeading = String(o.scoredHeading || m.scoredHeading || (isProbeMath ? 'Start when your teacher says.' : 'Problems')).trim();
        body.push(sectionHeadXml(scoredHeading, '', d, false));
        body.push(renderMathGridTableXml(scoredItems, gridCfgBase));
      }
    } else {
      body.push(renderMathGridTableXml(items, gridCfgBase));
    }

    if (!isProbeMath && resolveSelfReflection(m, o)) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }
    body.push(creditsFooterXml(resolveCredits(m, o), d));

    // Optional Teacher Administration & DCPM Scoring Page (full parity with drawPaper)
    if (teacherScoringPageOn) {
      body.push(buildTeacherMathScoringPageXml(title, practiceItems, scoredItems, {
        d: d,
        contentW: contentW,
        timeSec: timeSec,
        allowSkip: o.allowSkip !== undefined ? o.allowSkip : m.allowSkip,
        hasPairs: hasPairs,
        isDcpm: o.dcpm === true || m.dcpm === true || o.scoreUnit === 'digits_correct_per_minute' || m.scoreUnit === 'digits_correct_per_minute',
        scoreUnit: o.scoreUnit || m.scoreUnit || '',
        administrationScript: o.administrationScript || m.administrationScript,
        scoringSteps: o.scoringSteps || m.scoringSteps,
        dcpmExample: o.dcpmExample || m.dcpmExample,
        paperVsScreenNote: o.paperVsScreenNote || m.paperVsScreenNote
      }));
    }

    // Teacher Answer Key table on new page (or below Teacher Scoring Page)
    if (answerKeyOn && items.length) {
      if (!teacherScoringPageOn) {
        body.push(pageBreakXml());
        body.push(shadedBoxXml(
          pXml([rXml(KEY_NOTICE, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 20, after: 20 }),
          contentW,
          d,
          { shade: 'F0F0F0', borderSz: 12, padV: 70, padH: 120 }
        ));
      }
      body.push(pXml([rXml(title + ' \u2014 Teacher Answer Key', { bold: true, sz: d.titleHp - 4, color: '000000' })], {
        style: 'Heading1',
        before: 160,
        after: 100,
        keepNext: true
      }));

      var keyBorder = 'w:val="single" w:sz="6" w:space="0" w:color="000000"';
      var hasWorkedSteps = o.workedSolutions !== false && o.includeWorkedSteps !== false && m.includeWorkedSteps !== false && items.some(function (it) { return Array.isArray(it.steps) && it.steps.length > 0; });
      if (items.length > 15 && !hasWorkedSteps) {
        var half = Math.ceil(items.length / 2);
        var halfW = Math.floor(contentW / 2);
        var cNum = 760;
        var cAns = 1360;
        var cProb = halfW - cNum - cAns;
        var rightRem = contentW - (cNum + cProb + cAns) - (cNum + cAns);
        var akWidths = [cNum, cProb, cAns, cNum, rightRem, cAns];
        var akHeadTexts = ['#', 'Problem', 'Answer', '#', 'Problem', 'Answer'];
        var akRows = [
          rowXml(akHeadTexts.map(function (txt, ci) {
            return cellXml(
              pXml([rXml(txt, { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: (ci === 0 || ci === 2 || ci === 3 || ci === 5) ? 'center' : 'left' }),
              akWidths[ci],
              { shade: 'EFEFEF', vAlign: 'center', padV: 50, padH: 70 }
            );
          }), { cantSplit: true, header: true })
        ];
        for (var r = 0; r < half; r++) {
          var leftIt = items[r];
          var rightIt = items[r + half];
          akRows.push(rowXml([
            cellXml(pXml([rXml(leftIt.practice ? 'P' : ('#' + leftIt.numLabel), { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), akWidths[0], { padV: 45, padH: 50 }),
            cellXml(pXml(formatMathRunsXml(leftIt.expr, { sz: d.smallHp }), { before: 15, after: 15 }), akWidths[1], { padV: 45, padH: 70 }),
            cellXml(pXml(leftIt.answer !== '' ? formatMathRunsXml(leftIt.answer, { bold: true, sz: d.smallHp }) : [rXml('\u2014', { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), akWidths[2], { padV: 45, padH: 60 }),
            cellXml(pXml(rightIt ? [rXml(rightIt.practice ? 'P' : ('#' + rightIt.numLabel), { bold: true, sz: d.smallHp })] : '', { before: 15, after: 15, align: 'center' }), akWidths[3], { padV: 45, padH: 50 }),
            cellXml(pXml(rightIt ? formatMathRunsXml(rightIt.expr, { sz: d.smallHp }) : '', { before: 15, after: 15 }), akWidths[4], { padV: 45, padH: 70 }),
            cellXml(pXml(rightIt ? (rightIt.answer !== '' ? formatMathRunsXml(rightIt.answer, { bold: true, sz: d.smallHp }) : [rXml('\u2014', { bold: true, sz: d.smallHp })]) : '', { before: 15, after: 15, align: 'center' }), akWidths[5], { padV: 45, padH: 60 })
          ], { cantSplit: true }));
        }
        body.push(tableXml(akWidths, akRows, { borders: keyBorder, padV: 45, padH: 70 }));
      } else {
        var sNum = 1000;
        var sAns = 2200;
        var sProb = contentW - sNum - sAns;
        var sWidths = [sNum, sProb, sAns];
        var sRows = [
          rowXml(['#', 'Problem', 'Answer'].map(function (txt, ci) {
            return cellXml(
              pXml([rXml(txt, { bold: true, sz: d.bodyHp })], { before: 20, after: 20, align: ci === 1 ? 'left' : 'center' }),
              sWidths[ci],
              { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH }
            );
          }), { cantSplit: true, header: true })
        ];
        items.forEach(function (it) {
          var ansCellParas = [
            pXml(it.answer !== '' ? formatMathRunsXml(it.answer, { bold: true, sz: d.bodyHp }) : [rXml('\u2014', { bold: true, sz: d.bodyHp })], { before: 20, after: (hasWorkedSteps && it.steps && it.steps.length) ? 15 : 20, align: 'center' })
          ];
          if (hasWorkedSteps && Array.isArray(it.steps) && it.steps.length) {
            it.steps.slice(0, 6).forEach(function (st, si) {
              ansCellParas.push(pXml(
                [rXml('Step ' + (si + 1) + ': ', { bold: true, sz: Math.max(16, d.smallHp - 1), color: '333333' })]
                  .concat(formatMathRunsXml(String(st), { sz: Math.max(16, d.smallHp - 1), color: '222222' })),
                { before: 8, after: 10 }
              ));
            });
          }
          sRows.push(rowXml([
            cellXml(pXml([rXml(it.practice ? 'Practice' : ('#' + it.numLabel), { bold: true, sz: d.bodyHp })], { before: 20, after: 20, align: 'center' }), sWidths[0], { padV: 55, padH: 60 }),
            cellXml(pXml(formatMathRunsXml(it.expr, { sz: d.bodyHp }), { before: 20, after: 20 }), sWidths[1], { padV: 55, padH: d.cellPadH }),
            cellXml(ansCellParas, sWidths[2], { padV: 55, padH: 60 })
          ], { cantSplit: true }));
        });
        body.push(tableXml(sWidths, sRows, { borders: keyBorder, padV: 55, padH: d.cellPadH }));
      }
    }

    var filename = ensureDocxFilename(o.filename, slug(title, 'math') + '-math-worksheet');
    return packageDocx(body.join('\n'), d, filename, o, imgReg, { pageSize: pageSize, fontFamily: fontFamily });
  }

  function buildMathWorksheetDocxAsync(model, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var win = o.win || (typeof window === 'object' && window !== null ? window : root);
    var doc = o.doc || (win && win.document) || (typeof document === 'object' && document !== null ? document : null);
    return prepareImagesAsync(model, win, doc, { rasterizer: o.rasterizer }).then(function (prepared) {
      return buildMathWorksheetDocx(prepared, o);
    });
  }

  // ---------------------------------------------------------------------------
  // 5b. Visual Math Lesson & Intervention Studio Worksheet (.docx)
  // ---------------------------------------------------------------------------
  function formatStepLine(st) {
    if (typeof st === 'string') return st.replace(/\s+/g, ' ').trim();
    if (!st || typeof st !== 'object') return '';
    var expr = String(st.expression || st.latex || st.math || '').replace(/\s+/g, ' ').trim();
    var expl = String(st.explanation || st.text || st.description || '').replace(/\s+/g, ' ').trim();
    if (expr && expl) return expr + '  \u2014  ' + expl;
    return expr || expl;
  }

  function buildVisualMathDocx(lesson, opts) {
    var m = lesson && typeof lesson === 'object' ? lesson : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density);
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var title = String(o.title || m.title || 'Visual Math Worksheet').trim() || 'Visual Math Worksheet';
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || (m.skillTitle || ''))).trim();
    var hf = (o.headerFields || m.headerFields) && typeof (o.headerFields || m.headerFields) === 'object'
      ? (o.headerFields || m.headerFields)
      : {};
    var isCheck = isCheckModeDocx(m, o);
    var answerKeyOn = o.answerKeyOn !== undefined ? !!o.answerKeyOn
      : (o.answerKey !== undefined ? !!o.answerKey : (m.answerKeyOn !== undefined ? !!m.answerKeyOn : true));
    var directions = String(o.directions != null ? o.directions : (m.directions != null ? m.directions : 'Show your thinking using the model or workspace, then write your final answer.')).trim();
    var defaultWs = String(o.workspaceType || m.workspaceType || '').trim();

    var imgReg = createImageRegistry();
    var body = [];
    body.push(buildWorksheetHeaderXml(title, subtitle, hf, d, contentW, false));

    if (directions) {
      body.push(pXml([rXml(directions, { italic: true, sz: d.dirHp, color: '222222' })], {
        style: 'Directions',
        before: 110,
        after: 80,
        keepNext: true
      }));
    }

    var biLang = resolveBilingualLang(m, o);
    if (biLang) {
      body.push(buildBilingualDirectionsBoxXml(biLang, 'math', d, contentW));
    }

    if (!isCheck) {
      var glossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
      if (glossXml) body.push(glossXml);

      var bigIdea = String(o.bigIdea || m.bigIdea || '').replace(/\s+/g, ' ').trim();
      var strategyCue = String(o.strategyCue || m.strategyCue || '').replace(/\s+/g, ' ').trim();
      if (bigIdea || strategyCue) {
        var cueParas = [
          pXml([rXml('Math Strategy & Big Idea', { bold: true, sz: d.headingHp - 2, color: '000000' })], { before: 10, after: 35, keepNext: true })
        ];
        if (bigIdea) {
          cueParas.push(pXml(formatMathRunsXml(bigIdea, { bold: true, sz: d.bodyHp, color: '000000' }), { before: 10, after: 30 }));
        }
        if (strategyCue) {
          cueParas.push(pXml(formatMathRunsXml(strategyCue, { sz: d.smallHp, color: '222222' }), { before: 10, after: 20 }));
        }
        body.push(pXml('', { before: 35, after: 10 }));
        body.push(shadedBoxXml(cueParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 65, padH: 100, cantSplit: true }));
      }

      var rawEx = Array.isArray(o.workedExamples || m.workedExamples) ? (o.workedExamples || m.workedExamples) : [];
      var examples = rawEx.slice(0, 3).map(function (ex, ei) {
        if (typeof ex === 'string' && ex.trim()) return { label: 'Worked Example ' + (ei + 1), prompt: ex.trim(), steps: [] };
        if (!ex || typeof ex !== 'object') return null;
        var prompt = String(ex.prompt || ex.problem || ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
        var expr = String(ex.expression || ex.latex || '').replace(/\s+/g, ' ').trim();
        var steps = Array.isArray(ex.steps) ? ex.steps.map(formatStepLine).filter(Boolean) : [];
        var ans = ex.answer != null ? String(ex.answer).trim() : '';
        var note = String(ex.note || '').replace(/\s+/g, ' ').trim();
        var img = typeof ex.imageUri === 'string' ? ex.imageUri.trim() : (typeof ex.aidUri === 'string' ? ex.aidUri.trim() : '');
        if (!prompt && !expr && !steps.length && !ans) return null;
        return {
          label: String(ex.label || ('Worked Example ' + (ei + 1))).trim(),
          prompt: prompt,
          expression: expr,
          steps: steps,
          answer: ans,
          note: note,
          imageUri: img,
          imageAlt: String(ex.imageAlt || ex.aidLabel || 'Worked example visual model').trim()
        };
      }).filter(Boolean);

      examples.forEach(function (ex) {
        var exParas = [
          pXml([rXml(ex.label, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 10, after: 30, keepNext: true })
        ];
        if (ex.prompt) {
          exParas.push(pXml(formatMathRunsXml(ex.prompt, { bold: true, sz: d.bodyHp, color: '111111' }), { before: 10, after: 25 }));
        }
        if (ex.expression && ex.expression !== ex.prompt) {
          exParas.push(pXml(formatMathRunsXml(ex.expression, { bold: true, sz: d.bodyHp + 2, color: '000000' }), { before: 10, after: 30 }));
        }
        if (ex.imageUri && isRasterDataUri(ex.imageUri)) {
          var exDraw = imgReg.addImage(ex.imageUri, Math.min(4.2, (contentW / 1440) - 0.6), 1.6, ex.imageAlt);
          if (exDraw) exParas.push(pXml([drawingRunXml(exDraw)], { before: 20, after: 35, align: 'center' }));
        }
        ex.steps.forEach(function (stLine, si) {
          exParas.push(pXml(
            [rXml('Step ' + (si + 1) + ':  ', { bold: true, sz: d.smallHp, color: '000000' })]
              .concat(formatMathRunsXml(stLine, { sz: d.smallHp, color: '222222' })),
            { before: 15, after: 20, indentLeft: 220, hanging: 220 }
          ));
        });
        if (ex.answer) {
          exParas.push(pXml(
            [rXml('Answer:  ', { bold: true, sz: d.smallHp, color: '000000' })]
              .concat(formatMathRunsXml(ex.answer, { bold: true, sz: d.smallHp, color: '000000' })),
            { before: 25, after: 15 }
          ));
        }
        if (ex.note) {
          exParas.push(pXml([rXml(ex.note, { italic: true, sz: d.smallHp, color: '333333' })], { before: 10, after: 15 }));
        }
        body.push(pXml('', { before: 35, after: 10 }));
        body.push(shadedBoxXml(exParas, contentW, d, { shade: 'F8F8F8', borderSz: 8, padV: 65, padH: 100, cantSplit: true }));
      });
    }

    // Normalize sections or flat items/problems/facts
    var rawSections = Array.isArray(m.sections) && m.sections.length
      ? m.sections
      : [{
          heading: String(o.problemsHeading || m.problemsHeading || 'Practice Problems').trim(),
          directions: '',
          workspaceType: defaultWs,
          items: Array.isArray(m.items) ? m.items : (Array.isArray(m.problems) ? m.problems : (Array.isArray(m.facts) ? m.facts : []))
        }];

    var allKeyRows = [];
    var globalNum = 0;

    rawSections.forEach(function (sec, sIdx) {
      if (!sec || typeof sec !== 'object') return;
      var rawList = Array.isArray(sec.items) ? sec.items : (Array.isArray(sec.problems) ? sec.problems : []);
      var secItems = [];
      rawList.forEach(function (rawIt) {
        var norm = normalizeMathFact(rawIt);
        if (!norm) return;
        if (norm.practice) {
          norm.numLabel = 'Practice';
        } else {
          globalNum += 1;
          norm.numLabel = String(globalNum);
        }
        secItems.push(norm);
        allKeyRows.push(norm);
      });
      if (!secItems.length) return;

      var secHead = String(sec.heading || sec.title || ('Part ' + (sIdx + 1))).trim();
      var secDir = String(sec.directions || '').trim();
      body.push(sectionHeadXml(secHead, secDir, d, false));

      var secWs = String(sec.workspaceType || defaultWs || '').trim();
      var isRichList = secItems.some(function (it) {
        return it.expr.length > 36 || it.expression || (it.choices && it.choices.length) || it.writeLines > 0 || !!(it.workspaceType || secWs) || !!(it.diagramUri || it.aidUri);
      });

      if (!isRichList) {
        body.push(renderMathGridTableXml(secItems, {
          d: d,
          contentW: contentW,
          layout: 'mixed',
          perItemLayout: true,
          isProbeMath: isCheck,
          imgReg: imgReg,
          scaffoldedOn: false,
          defaultWorkspace: secWs,
          explicitCols: o.columns || sec.columns || m.columns || 0,
          borderless: false
        }));
      } else {
        var cardCols = Number(o.columns || sec.columns || 0);
        if (!(cardCols >= 1 && cardCols <= 2)) {
          var veryLong = d.name === 'large_print' || secItems.some(function (it) { return it.expr.length > 90 || it.writeLines >= 3; });
          cardCols = veryLong ? 1 : 2;
        }
        if (secItems.length === 1) cardCols = 1;
        var cardWidths = equalColWidths(contentW, cardCols);
        var cardRows = [];
        for (var rStart = 0; rStart < secItems.length; rStart += cardCols) {
          var rowC = [];
          for (var ci = 0; ci < cardCols; ci++) {
            var it = secItems[rStart + ci];
            if (!it) {
              rowC.push(cellXml(pXml('', { before: 0, after: 0 }), cardWidths[ci], { padV: d.cellPadV, padH: d.cellPadH }));
              continue;
            }
            var cParas = [];
            var numTag = it.practice ? 'Practice:  ' : (it.numLabel + '.  ');
            cParas.push(pXml(
              [rXml(numTag, { bold: true, sz: d.bodyHp, color: '000000' })]
                .concat(formatMathRunsXml(it.expr, { bold: true, sz: d.bodyHp, color: '000000' })),
              { before: 20, after: 35, keepNext: true }
            ));
            if (it.expression) {
              cParas.push(pXml(formatMathRunsXml(it.expression, { bold: true, sz: d.bodyHp + 2, color: '000000' }), {
                before: 10, after: 35, indentLeft: 200
              }));
            }
            var visualSrc = (it.diagramUri && isRasterDataUri(it.diagramUri))
              ? it.diagramUri
              : ((!isCheck || it.essentialVisual) && it.aidUri && isRasterDataUri(it.aidUri) ? it.aidUri : '');
            if (visualSrc) {
              var drawW = Math.max(1.6, Math.min(3.4, (cardWidths[ci] / 1440) - 0.35));
              var dr = imgReg.addImage(visualSrc, drawW, 1.5, it.aidLabel || ('Visual model for problem ' + it.numLabel));
              if (dr) cParas.push(pXml([drawingRunXml(dr)], { before: 20, after: 35, align: 'center' }));
            } else if (it.diagramUri || it.aidUri || it.svg || it.visualSvg || it.diagramSvg || it.aidSvg) {
              var fbAlt = String(it.aidLabel || it.imageAlt || it.visualAlt || ('Visual model for problem ' + it.numLabel)).trim();
              cParas.push(pXml([rXml('[Diagram: ' + fbAlt + ']', { italic: true, sz: d.smallHp, color: '444444' })], { before: 15, after: 25 }));
            }
            if (Array.isArray(it.choices) && it.choices.length) {
              it.choices.forEach(function (ch, chi) {
                cParas.push(pXml(
                  [rXml('\u2610  ' + letterLabel(chi) + '.  ', { bold: true, sz: d.smallHp, color: '000000' })]
                    .concat(formatMathRunsXml(ch, { sz: d.smallHp, color: '111111' })),
                  { before: 15, after: 20, indentLeft: 220 }
                ));
              });
            }
            var itemWs = it.workspaceType || secWs;
            if (itemWs) {
              cParas.push(buildWorkspaceBoxXml(itemWs, Math.max(2400, cardWidths[ci] - 220), d, {
                workspaceCols: it.workspaceCols,
                workspaceRows: it.workspaceRows,
                workspaceLabels: it.workspaceLabels || sec.workspaceLabels,
                decimal: it.decimal
              }));
            } else if (!(it.choices && it.choices.length)) {
              var wl = it.writeLines || 2;
              for (var li = 0; li < wl; li++) {
                cParas.push(writingLineXml(d, { height: Math.round(d.writeLineHeight * 0.72), after: 25 }));
              }
            }
            if (!isCheck && it.hint) {
              cParas.push(pXml([rXml('Hint: ' + it.hint, { italic: true, sz: Math.max(16, d.smallHp - 2), color: '555555' })], { before: 15, after: 15 }));
            }
            cParas.push(pXml([rXml('Answer: ______________________', { bold: true, sz: d.smallHp, color: '222222' })], { before: 25, after: 15 }));
            rowC.push(cellXml(cParas, cardWidths[ci], { padV: d.cellPadV + 20, padH: d.cellPadH + 20, vAlign: 'top' }));
          }
          cardRows.push(rowXml(rowC, { cantSplit: true, height: 1450, hRule: 'atLeast' }));
        }
        body.push(tableXml(cardWidths, cardRows, {
          borders: 'w:val="single" w:sz="6" w:space="0" w:color="666666"',
          padV: d.cellPadV + 10,
          padH: d.cellPadH + 10
        }));
      }
    });

    if (!allKeyRows.length) {
      body.push(pXml([rXml('No visual math problems were included yet.', { italic: true, sz: d.bodyHp })], { before: 100, after: 100 }));
    }

    if (!isCheck && resolveSelfReflection(m, o)) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }
    body.push(creditsFooterXml(resolveCredits(m, o), d));

    if (answerKeyOn && allKeyRows.length) {
      body.push(pageBreakXml());
      body.push(shadedBoxXml(
        pXml([rXml(KEY_NOTICE, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 20, after: 20 }),
        contentW,
        d,
        { shade: 'F0F0F0', borderSz: 12, padV: 70, padH: 120 }
      ));
      body.push(pXml([rXml(title + ' \u2014 Teacher Answer Key', { bold: true, sz: d.titleHp - 4, color: '000000' })], {
        style: 'Heading1',
        before: 160,
        after: 100,
        keepNext: true
      }));
      var hasSteps = allKeyRows.some(function (it) { return Array.isArray(it.steps) && it.steps.length > 0; });
      var keyBorder = 'w:val="single" w:sz="6" w:space="0" w:color="000000"';
      var kNumW = 860;
      var kAnsW = 1800;
      var kProbW = hasSteps ? Math.round((contentW - kNumW - kAnsW) * 0.52) : (contentW - kNumW - kAnsW);
      var kStepW = hasSteps ? (contentW - kNumW - kAnsW - kProbW) : 0;
      var kWidths = hasSteps ? [kNumW, kProbW, kAnsW, kStepW] : [kNumW, kProbW, kAnsW];
      var kHeaders = hasSteps ? ['#', 'Problem', 'Answer', 'Solution Steps'] : ['#', 'Problem', 'Answer'];
      var kRows = [
        rowXml(kHeaders.map(function (txt, ci) {
          return cellXml(
            pXml([rXml(txt, { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: (ci === 0 || ci === 2) ? 'center' : 'left' }),
            kWidths[ci],
            { shade: 'EFEFEF', vAlign: 'center', padV: 50, padH: 65 }
          );
        }), { cantSplit: true, header: true })
      ];
      allKeyRows.forEach(function (it) {
        var cells = [
          cellXml(pXml([rXml(it.practice ? 'Practice' : ('#' + it.numLabel), { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), kWidths[0], { padV: 45, padH: 50 }),
          cellXml(pXml(formatMathRunsXml(it.expression ? (it.expr + ' (' + it.expression + ')') : it.expr, { sz: d.smallHp }), { before: 15, after: 15 }), kWidths[1], { padV: 45, padH: 65 }),
          cellXml(pXml(it.answer !== '' ? formatMathRunsXml(it.answer, { bold: true, sz: d.smallHp }) : [rXml('\u2014', { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), kWidths[2], { padV: 45, padH: 55 })
        ];
        if (hasSteps) {
          var stepLines = (Array.isArray(it.steps) ? it.steps : []).map(formatStepLine).filter(Boolean);
          var stParas = stepLines.length
            ? stepLines.map(function (sl, si) {
              return pXml(
                [rXml((si + 1) + '. ', { bold: true, sz: Math.max(15, d.smallHp - 2) })]
                  .concat(formatMathRunsXml(sl, { sz: Math.max(15, d.smallHp - 2) })),
                { before: 10, after: 15 }
              );
            })
            : [pXml([rXml('\u2014', { sz: d.smallHp })], { before: 15, after: 15, align: 'center' })];
          cells.push(cellXml(stParas, kWidths[3], { padV: 45, padH: 60 }));
        }
        kRows.push(rowXml(cells, { cantSplit: true }));
      });
      body.push(tableXml(kWidths, kRows, { borders: keyBorder, padV: 45, padH: 65 }));
    }

    var filename = ensureDocxFilename(o.filename, slug(title, 'visual-math') + '-visual-math-worksheet');
    return packageDocx(body.join('\n'), d, filename, o, imgReg, { pageSize: pageSize, fontFamily: fontFamily });
  }

  function buildVisualMathDocxAsync(lesson, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var win = o.win || (typeof window === 'object' && window !== null ? window : root);
    var doc = o.doc || (win && win.document) || (typeof document === 'object' && document !== null ? document : null);
    return prepareImagesAsync(lesson, win, doc, { rasterizer: o.rasterizer }).then(function (prepared) {
      return buildVisualMathDocx(prepared, o);
    });
  }

  // ---------------------------------------------------------------------------
  // 6. CBM-Maze Reading Worksheet & Scoring Sheet (.docx)
  // ---------------------------------------------------------------------------
  function normalizeMazeContent(m) {
    var paragraphs = [];
    var extractedBlanks = [];
    var blankSeq = 0;

    function makeBlank(tok) {
      blankSeq += 1;
      var num = tok.num != null && Number.isFinite(Number(tok.num))
        ? Number(tok.num)
        : (tok.blankNum != null && Number.isFinite(Number(tok.blankNum)) ? Number(tok.blankNum) : blankSeq);
      var choices = Array.isArray(tok.choices) ? tok.choices.map(choiceText).filter(Boolean) : [];
      var ans = tok.answer != null ? String(tok.answer).trim() : '';
      var blank = { type: 'blank', num: num, choices: choices, answer: ans };
      extractedBlanks.push(blank);
      return blank;
    }

    function appendSegment(targetParas, seg) {
      if (seg == null) return;
      if (typeof seg === 'string') {
        var chunks = seg.replace(/\r\n?/g, '\n').split(/\n{2,}/);
        chunks.forEach(function (chunk, idx) {
          if (idx > 0) targetParas.push([]);
          if (!targetParas.length) targetParas.push([]);
          var cleaned = chunk.replace(/\n/g, ' ');
          if (cleaned) targetParas[targetParas.length - 1].push({ type: 'text', text: cleaned });
        });
        return;
      }
      if (typeof seg !== 'object') return;
      if (seg.type === 'blank' || (Array.isArray(seg.choices) && seg.choices.length)) {
        if (!targetParas.length) targetParas.push([]);
        targetParas[targetParas.length - 1].push(makeBlank(seg));
        return;
      }
      var txt = seg.text != null ? String(seg.text) : (seg.value != null ? String(seg.value) : '');
      if (txt) appendSegment(targetParas, txt);
    }

    if (Array.isArray(m.paragraphs) && m.paragraphs.length) {
      m.paragraphs.forEach(function (pg) {
        if (Array.isArray(pg)) {
          var sub = [[]];
          pg.forEach(function (tok) { appendSegment(sub, tok); });
          sub.forEach(function (p) { if (p.length) paragraphs.push(p); });
        } else if (typeof pg === 'string') {
          var subStr = [];
          appendSegment(subStr, pg);
          subStr.forEach(function (p) { if (p.length) paragraphs.push(p); });
        } else if (pg && typeof pg === 'object') {
          var subObj = [[]];
          appendSegment(subObj, pg);
          subObj.forEach(function (p) { if (p.length) paragraphs.push(p); });
        }
      });
    } else if (Array.isArray(m.rawSegments) && m.rawSegments.length) {
      m.rawSegments.forEach(function (seg) { appendSegment(paragraphs, seg); });
    } else if (Array.isArray(m.passageTokens) && m.passageTokens.length) {
      m.passageTokens.forEach(function (seg) { appendSegment(paragraphs, seg); });
    } else if (Array.isArray(m.items) && m.items.length) {
      m.items.forEach(function (it, idx) {
        if (!it || typeof it !== 'object') return;
        if (it.before) appendSegment(paragraphs, String(it.before));
        if (!paragraphs.length) paragraphs.push([]);
        paragraphs[paragraphs.length - 1].push(makeBlank(it));
        if (idx === m.items.length - 1 && it.after) appendSegment(paragraphs, String(it.after));
      });
    }

    paragraphs = paragraphs.filter(function (p) { return p.length > 0; });

    var answerItems = [];
    if (Array.isArray(m.items) && m.items.length) {
      m.items.forEach(function (it, idx) {
        if (!it || typeof it !== 'object') return;
        var ext = extractedBlanks[idx];
        var num = it.num != null && Number.isFinite(Number(it.num))
          ? Number(it.num)
          : (it.blankNum != null && Number.isFinite(Number(it.blankNum)) ? Number(it.blankNum) : (idx + 1));
        var choices = Array.isArray(it.choices) && it.choices.length
          ? it.choices.map(choiceText).filter(Boolean)
          : (ext ? ext.choices.slice() : []);
        var ans = it.answer != null && String(it.answer).trim()
          ? String(it.answer).trim()
          : (ext ? ext.answer : '');
        answerItems.push({ num: num, choices: choices, answer: ans });
      });
    } else {
      answerItems = extractedBlanks.slice();
    }

    return { paragraphs: paragraphs, answerItems: answerItems };
  }

  function buildMazeRuns(tokens, d, showNum) {
    var runs = [];
    var textSz = d.bodyHp + 2;
    tokens.forEach(function (tok, idx) {
      if (tok.type === 'blank') {
        var prev = idx > 0 ? tokens[idx - 1] : null;
        var next = idx + 1 < tokens.length ? tokens[idx + 1] : null;
        var needsLeadSpace = prev && ((prev.type === 'text' && prev.text && !/\s$/.test(prev.text)) || prev.type === 'blank');
        var needsTrailSpace = next && next.type === 'text' && next.text && !/^[\s.,!?;:)'"\u201D\u2019]/.test(next.text);
        if (needsLeadSpace) runs.push(rXml(' ', { sz: textSz }));
        if (showNum && tok.num != null) {
          runs.push(rXml(tok.num + '. ', { bold: true, sz: d.smallHp, color: '444444' }));
        }
        var triple = '[ ' + (tok.choices.length ? tok.choices.join(' / ') : '___') + ' ]';
        runs.push(rXml(triple, { bold: true, sz: textSz, color: '000000' }));
        if (needsTrailSpace) runs.push(rXml(' ', { sz: textSz }));
      } else if (tok.text) {
        runs.push(rXml(tok.text, { sz: textSz, color: '000000' }));
      }
    });
    return runs;
  }

  function buildMazeWorksheetDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density);
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var title = String(o.title || m.title || 'Reading Maze Worksheet').trim() || 'Reading Maze Worksheet';
    var baseSubtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || '')).trim();
    var formLabel = String(o.formLabel != null ? o.formLabel : (m.formLabel != null ? m.formLabel : (m.form || ''))).trim();
    var timeLimitLabel = String(o.timeLimitLabel != null ? o.timeLimitLabel : (m.timeLimitLabel || '')).trim();
    if (!timeLimitLabel) {
      if (m.untimed) timeLimitLabel = 'Untimed';
      else if (Number(m.timeLimitSeconds || m.timeLimitS) > 0) timeLimitLabel = formatDurationLabel(m.timeLimitSeconds || m.timeLimitS);
    }
    var wordCount = Number(o.wordCount != null ? o.wordCount : m.wordCount) || 0;
    var answerKeyOn = o.answerKeyOn !== undefined ? !!o.answerKeyOn
      : (o.answerKey !== undefined ? !!o.answerKey : (m.answerKeyOn !== undefined ? !!m.answerKeyOn : true));

    var content = normalizeMazeContent(m);
    var blankCount = content.answerItems.length;

    var metaParts = [];
    if (formLabel) metaParts.push('Form: ' + formLabel.replace(/^form\s+/i, ''));
    if (timeLimitLabel) metaParts.push('Time Limit: ' + timeLimitLabel);
    if (wordCount > 0) metaParts.push(wordCount + ' words');
    if (blankCount > 0) metaParts.push('Blanks: ' + blankCount);

    var subtitleLine = [baseSubtitle, metaParts.join('  \u00b7  ')].filter(Boolean).join('  \u2014  ');

    var rawHf = (o.headerFields || m.headerFields) && typeof (o.headerFields || m.headerFields) === 'object'
      ? (o.headerFields || m.headerFields)
      : {};
    var headerFields = Object.assign({ score: true }, rawHf);

    var defaultDir = 'Directions: Read the passage quietly. At each bold bracketed group, circle the one word that makes the best sense in the sentence.';
    var directions = String(o.directions != null ? o.directions : (m.directions != null ? m.directions : defaultDir)).trim();

    var body = [];
    body.push(buildWorksheetHeaderXml(title, subtitleLine, headerFields, d, contentW, false));

    if (directions) {
      body.push(pXml([rXml(directions, { italic: true, sz: d.dirHp, color: '222222' })], {
        style: 'Directions',
        before: 120,
        after: 100,
        keepNext: true
      }));
    }
    var mazeBiLang = resolveBilingualLang(m, o);
    if (mazeBiLang) {
      body.push(buildBilingualDirectionsBoxXml(mazeBiLang, 'maze', d, contentW));
    }

    if (!isCheckModeDocx(m, o)) {
      var mazeGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
      if (mazeGlossXml) body.push(mazeGlossXml);
      var rawMzEx = Array.isArray(o.workedExamples || m.workedExamples) ? (o.workedExamples || m.workedExamples) : [];
      var mzExamples = rawMzEx.map(function (ex) {
        if (typeof ex === 'string') return { label: 'Strategy', text: ex.replace(/\s+/g, ' ').trim() };
        if (!ex || typeof ex !== 'object') return null;
        var txt = String(ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
        if (!txt) return null;
        return { label: String(ex.label || 'Strategy').replace(/\s+/g, ' ').trim(), text: txt };
      }).filter(Boolean).slice(0, 3);
      if (mzExamples.length) {
        var mzExParas = [
          pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 35, keepNext: true })
        ];
        mzExamples.forEach(function (ex) {
          mzExParas.push(pXml([
            rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' }),
            rXml(ex.text, { sz: d.smallHp, color: '222222' })
          ], { before: 15, after: 25, indentLeft: 180, hanging: 180 }));
        });
        body.push(shadedBoxXml(mzExParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 60, padH: 95, cantSplit: true }));
      }
    }

    // Optional Warm-up practice box
    var warmItems = [];
    if (Array.isArray(m.warmup)) {
      warmItems = m.warmup.filter(Boolean);
    } else if (m.warmup && typeof m.warmup === 'object') {
      warmItems = [m.warmup];
    } else if (typeof m.warmup === 'string' && m.warmup.trim()) {
      warmItems = [{ before: m.warmup.trim(), choices: [], after: '' }];
    }

    if (warmItems.length) {
      var warmParas = [
        pXml([rXml('Warm-up practice \u2014 does not count', { bold: true, sz: d.bodyHp, color: '000000' })], {
          before: 15,
          after: 50,
          keepNext: true
        })
      ];
      warmItems.forEach(function (wi) {
        var wTokens = [];
        if (typeof wi === 'string') {
          wTokens.push({ type: 'text', text: wi });
        } else if (wi && typeof wi === 'object') {
          if (wi.before) wTokens.push({ type: 'text', text: String(wi.before) });
          if (Array.isArray(wi.choices) && wi.choices.length) {
            wTokens.push({ type: 'blank', num: null, choices: wi.choices.map(choiceText).filter(Boolean), answer: String(wi.answer || '') });
          }
          if (wi.after) wTokens.push({ type: 'text', text: String(wi.after) });
        }
        var wRuns = buildMazeRuns(wTokens, d, false);
        if (wRuns.length) {
          warmParas.push(pXml(wRuns, { before: 20, after: 40, line: Math.round(d.lineTw * 1.3) }));
        }
      });
      body.push(shadedBoxXml(warmParas, contentW, d, {
        shade: 'F2F2F2',
        borderSz: 10,
        padV: d.cellPadV + 20,
        padH: d.cellPadH + 30
      }));
      body.push(pXml('', { before: 50, after: 30 }));
    }

    // Maze reading passage
    var passageParas = content.paragraphs.length
      ? content.paragraphs.map(function (toks) {
          var runs = buildMazeRuns(toks, d, true);
          return pXml(runs, {
            before: 40,
            after: d.paraAfter + 80,
            line: Math.round(d.lineTw * 1.45)
          });
        })
      : [pXml([rXml('No Maze reading passage is available yet.', { italic: true, sz: d.bodyHp })], { before: 40, after: 40 })];

    body.push(shadedBoxXml(passageParas, contentW, d, {
      shade: 'FFFFFF',
      borderSz: 10,
      padV: d.cellPadV + 40,
      padH: d.cellPadH + 50,
      cantSplit: false
    }));

    var mazeSelfReflect = (o && o.selfReflection !== undefined)
      ? (o.selfReflection === true)
      : !!(m && m.selfReflection === true);
    if (mazeSelfReflect) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }
    body.push(creditsFooterXml(resolveCredits(m, o), d));

    // Teacher Answer Key & CBM-Maze Scoring Sheet
    if (answerKeyOn && content.answerItems.length) {
      body.push(pageBreakXml());
      body.push(shadedBoxXml(
        pXml([rXml(KEY_NOTICE, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 20, after: 20 }),
        contentW,
        d,
        { shade: 'F0F0F0', borderSz: 12, padV: 70, padH: 120 }
      ));
      body.push(pXml([rXml(title + ' \u2014 Teacher Answer Key & CBM-Maze Scoring Sheet', { bold: true, sz: d.titleHp - 4, color: '000000' })], {
        style: 'Heading1',
        before: 160,
        after: 80,
        keepNext: true
      }));

      // CBM-Maze Scoring Summary Box
      body.push(shadedBoxXml([
        pXml([
          rXml('Correct: ', { bold: true, sz: d.bodyHp }),
          rXml('________      ', { sz: d.bodyHp }),
          rXml('Errors: ', { bold: true, sz: d.bodyHp }),
          rXml('________      ', { sz: d.bodyHp }),
          rXml('Net Maze Score: ', { bold: true, sz: d.bodyHp }),
          rXml('________', { sz: d.bodyHp })
        ], { before: 25, after: 50 }),
        pXml([
          rXml('Scoring rule: Net Maze Score = Correct \u2212 Errors (minimum 0). Do not score warm-up items.', { italic: true, sz: d.smallHp, color: '333333' })
        ], { before: 10, after: 15 })
      ], contentW, d, { shade: 'FAFAFA', borderSz: 10, padV: 75, padH: 120 }));
      body.push(pXml('', { before: 50, after: 30 }));

      var keyBorder = 'w:val="single" w:sz="6" w:space="0" w:color="000000"';
      var ansItems = content.answerItems;
      if (ansItems.length > 18) {
        var halfM = Math.ceil(ansItems.length / 2);
        var halfW = Math.floor(contentW / 2);
        var mNum = 640;
        var mAns = 1660;
        var mCh = halfW - mNum - mAns;
        var mChRight = contentW - (mNum + mAns + mCh) - (mNum + mAns);
        var mWidths = [mNum, mAns, mCh, mNum, mAns, mChRight];
        var mHeads = ['#', 'Correct Word', 'Choices', '#', 'Correct Word', 'Choices'];
        var mRows = [
          rowXml(mHeads.map(function (txt, ci) {
            return cellXml(
              pXml([rXml(txt, { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: (ci === 0 || ci === 3) ? 'center' : 'left' }),
              mWidths[ci],
              { shade: 'EFEFEF', vAlign: 'center', padV: 45, padH: 60 }
            );
          }), { cantSplit: true, header: true })
        ];
        for (var r = 0; r < halfM; r++) {
          var lIt = ansItems[r];
          var rIt = ansItems[r + halfM];
          mRows.push(rowXml([
            cellXml(pXml([rXml('#' + lIt.num, { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), mWidths[0], { padV: 40, padH: 40 }),
            cellXml(pXml([rXml(lIt.answer || '\u2014', { bold: true, sz: d.smallHp })], { before: 15, after: 15 }), mWidths[1], { padV: 40, padH: 60 }),
            cellXml(pXml([rXml(lIt.choices.join(' / '), { sz: d.smallHp, color: '333333' })], { before: 15, after: 15 }), mWidths[2], { padV: 40, padH: 60 }),
            cellXml(pXml(rIt ? [rXml('#' + rIt.num, { bold: true, sz: d.smallHp })] : '', { before: 15, after: 15, align: 'center' }), mWidths[3], { padV: 40, padH: 40 }),
            cellXml(pXml(rIt ? [rXml(rIt.answer || '\u2014', { bold: true, sz: d.smallHp })] : '', { before: 15, after: 15 }), mWidths[4], { padV: 40, padH: 60 }),
            cellXml(pXml(rIt ? [rXml(rIt.choices.join(' / '), { sz: d.smallHp, color: '333333' })] : '', { before: 15, after: 15 }), mWidths[5], { padV: 40, padH: 60 })
          ], { cantSplit: true }));
        }
        body.push(tableXml(mWidths, mRows, { borders: keyBorder, padV: 40, padH: 60 }));
      } else {
        var c1 = 800;
        var c2 = 2800;
        var c3 = contentW - c1 - c2;
        var sWidths = [c1, c2, c3];
        var sRows = [
          rowXml(['#', 'Correct Word', 'Choices'].map(function (txt, ci) {
            return cellXml(
              pXml([rXml(txt, { bold: true, sz: d.bodyHp })], { before: 20, after: 20, align: ci === 0 ? 'center' : 'left' }),
              sWidths[ci],
              { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH }
            );
          }), { cantSplit: true, header: true })
        ];
        ansItems.forEach(function (it) {
          sRows.push(rowXml([
            cellXml(pXml([rXml('#' + it.num, { bold: true, sz: d.bodyHp })], { before: 15, after: 15, align: 'center' }), sWidths[0], { padV: 50, padH: 50 }),
            cellXml(pXml([rXml(it.answer || '\u2014', { bold: true, sz: d.bodyHp })], { before: 15, after: 15 }), sWidths[1], { padV: 50, padH: d.cellPadH }),
            cellXml(pXml([rXml(it.choices.join(' / '), { sz: d.bodyHp, color: '333333' })], { before: 15, after: 15 }), sWidths[2], { padV: 50, padH: d.cellPadH })
          ], { cantSplit: true }));
        });
        body.push(tableXml(sWidths, sRows, { borders: keyBorder, padV: 50, padH: d.cellPadH }));
      }
    }

    var filename = ensureDocxFilename(o.filename, slug(title, 'maze') + '-maze-worksheet');
    return packageDocx(body.join('\n'), d, filename, o, null, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 7. Choice Board, Concept Sort, Sequence Order & Tiered Writing (.docx)
  // ---------------------------------------------------------------------------
  function deterministicMix(list) {
    var src = Array.isArray(list) ? list.slice() : [];
    if (src.length < 2) return src;
    var out = [];
    for (var stride = 0; stride < 2; stride++) {
      for (var i = stride; i < src.length; i += 2) out.push(src[i]);
    }
    if (out.length > 2 && out[0] === src[0]) out.push(out.shift());
    return out;
  }

  function appendConceptSortXml(body, keyRows, spec, d, contentW, keyPrefix) {
    var rawCats = Array.isArray(spec.categories) ? spec.categories : [];
    var categories = rawCats.map(function (c, idx) {
      if (typeof c === 'string') return { id: 'cat' + (idx + 1), label: c, description: '', items: [] };
      if (!c || typeof c !== 'object') return null;
      return {
        id: String(c.id || c.label || ('cat' + (idx + 1))),
        label: String(c.label || c.title || c.name || ('Category ' + (idx + 1))).trim(),
        description: String(c.description || '').trim(),
        items: Array.isArray(c.items) ? c.items : []
      };
    }).filter(Boolean);

    var catLabelByKey = Object.create(null);
    categories.forEach(function (c) {
      catLabelByKey[c.id.toLowerCase()] = c.label;
      catLabelByKey[c.label.toLowerCase()] = c.label;
    });

    var cards = [];
    if (Array.isArray(spec.cards) && spec.cards.length) {
      spec.cards.forEach(function (card) {
        if (typeof card === 'string' && card.trim()) {
          cards.push({ text: card.trim(), detail: '', category: '' });
        } else if (card && typeof card === 'object') {
          var txt = String(card.text || card.label || card.title || card.word || '').trim();
          if (!txt) return;
          cards.push({
            text: txt,
            detail: String(card.detail || card.description || '').trim(),
            category: String(card.category || '').trim()
          });
        }
      });
    } else if (categories.some(function (c) { return c.items.length > 0; })) {
      var grouped = [];
      categories.forEach(function (c) {
        c.items.forEach(function (item) {
          var txt = choiceText(item).trim();
          if (txt) grouped.push({ text: txt, detail: '', category: c.label });
        });
      });
      cards = deterministicMix(grouped);
    }

    if (categories.length) {
      var perRow = categories.length <= 4 ? categories.length : (categories.length === 4 ? 2 : 3);
      var rowCount = Math.max(4, Math.min(7, Math.ceil((cards.length || 6) / Math.max(1, categories.length)) + 1));
      var tableBorder = 'w:val="single" w:sz="8" w:space="0" w:color="000000"';

      for (var start = 0; start < categories.length; start += perRow) {
        var slice = categories.slice(start, start + perRow);
        var widths = equalColWidths(contentW, slice.length);
        var headCells = slice.map(function (cat, ci) {
          var paras = [pXml([rXml(cat.label, { bold: true, sz: d.bodyHp })], { before: 20, after: cat.description ? 20 : 25, align: 'center' })];
          if (cat.description) {
            paras.push(pXml([rXml(cat.description, { italic: true, sz: d.smallHp, color: '333333' })], { before: 0, after: 20, align: 'center' }));
          }
          return cellXml(paras, widths[ci], { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH });
        });
        var rows = [rowXml(headCells, { cantSplit: true, header: true })];
        for (var ri = 0; ri < rowCount; ri++) {
          var emptyCells = widths.map(function (w) {
            return cellXml(pXml('', { before: 0, after: 0 }), w, { padV: d.cellPadV, padH: d.cellPadH });
          });
          rows.push(rowXml(emptyCells, { cantSplit: true, height: d.writeLineHeight, hRule: 'atLeast' }));
        }
        body.push(tableXml(widths, rows, { borders: tableBorder, padV: d.cellPadV, padH: d.cellPadH }));
        body.push(pXml('', { before: 40, after: 40 }));
      }
    }

    if (cards.length) {
      var bankParas = [
        pXml([rXml('Cards to Sort', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 15, after: 50, keepNext: true })
      ];
      var chipLines = cards.map(function (card) {
        return card.text + (card.detail ? ' (' + card.detail + ')' : '');
      });
      bankParas.push(pXml([rXml(chipLines.join('    \u2022    '), { bold: true, sz: d.bodyHp, color: '000000' })], {
        before: 10,
        after: 20,
        line: Math.round(d.lineTw * 1.25)
      }));
      body.push(shadedBoxXml(bankParas, contentW, d, {
        shade: 'F3F4F6',
        borderSz: 10,
        padV: d.cellPadV + 20,
        padH: d.cellPadH + 30
      }));

      cards.forEach(function (card) {
        if (!card.category) return;
        var resolvedCat = catLabelByKey[card.category.toLowerCase()] || card.category;
        keyRows.push({
          col1: (keyPrefix ? keyPrefix + ' \u2014 ' : '') + card.text,
          col2: resolvedCat
        });
      });
    }
  }

  function appendSequenceOrderXml(body, keyRows, spec, d, contentW, keyPrefix) {
    var rawSteps = Array.isArray(spec.steps) ? spec.steps : [];
    var steps = rawSteps.map(function (st, idx) {
      if (typeof st === 'string' && st.trim()) {
        return { label: '', text: st.trim(), order: null, origIdx: idx };
      }
      if (!st || typeof st !== 'object') return null;
      var txt = String(st.text || st.title || st.description || '').trim();
      if (!txt) return null;
      var ord = st.order != null && st.order !== '' && Number.isFinite(Number(st.order)) ? Number(st.order) : null;
      return {
        label: String(st.label || '').trim(),
        text: txt,
        order: ord,
        origIdx: idx
      };
    }).filter(Boolean);

    if (!steps.length) return;

    var boxW = 1360;
    var textW = contentW - boxW;
    var seqBorder = 'w:val="single" w:sz="8" w:space="0" w:color="000000"';
    var seqRows = [
      rowXml([
        cellXml(pXml([rXml('Order', { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: 'center' }), boxW, { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: 60 }),
        cellXml(pXml([rXml('Steps (number 1 to ' + steps.length + ' in the boxes)', { bold: true, sz: d.smallHp })], { before: 20, after: 20 }), textW, { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH })
      ], { cantSplit: true, header: true })
    ];

    steps.forEach(function (st) {
      var textRuns = [];
      if (st.label) textRuns.push(rXml(st.label + ': ', { bold: true, sz: d.bodyHp }));
      textRuns.push(rXml(st.text, { sz: d.bodyHp }));
      seqRows.push(rowXml([
        cellXml(pXml([rXml('[ ___ ]', { bold: true, sz: d.bodyHp })], { before: 30, after: 30, align: 'center' }), boxW, { vAlign: 'center', padV: d.cellPadV, padH: 60 }),
        cellXml(pXml(textRuns, { before: 30, after: 30 }), textW, { vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH })
      ], { cantSplit: true, height: Math.max(460, d.writeLineHeight), hRule: 'atLeast' }));
    });

    body.push(tableXml([boxW, textW], seqRows, { borders: seqBorder, padV: d.cellPadV, padH: d.cellPadH }));

    // Optional ruled copy-in-order lines
    var copyCount = spec.copyLines === false ? 0
      : (Number(spec.writeLines) > 0 ? Math.min(12, Math.floor(Number(spec.writeLines))) : Math.min(steps.length, 8));
    if (copyCount > 0) {
      body.push(pXml([rXml('Write the steps in order:', { bold: true, sz: d.bodyHp })], {
        before: 140,
        after: 50,
        keepNext: true
      }));
      for (var li = 0; li < copyCount; li++) {
        body.push(pXml([
          rXml((li + 1) + '.  ', { bold: true, sz: d.bodyHp }),
          rXml('____________________________________________________________________', { sz: d.bodyHp, color: '555555' })
        ], { before: Math.round(d.writeLineHeight * 0.45), after: 50, keepLines: true }));
      }
    }

    // Answer key order: sort by numeric order when present
    var hasOrder = steps.some(function (st) { return st.order !== null; });
    var ordered = steps.slice();
    if (hasOrder) {
      ordered.sort(function (a, b) {
        var ao = a.order !== null ? a.order : a.origIdx;
        var bo = b.order !== null ? b.order : b.origIdx;
        return (ao - bo) || (a.origIdx - b.origIdx);
      });
    }
    ordered.forEach(function (st, idx) {
      keyRows.push({
        col1: (keyPrefix ? keyPrefix + ' #' : '#') + (idx + 1),
        col2: (st.label ? st.label + ': ' : '') + st.text
      });
    });
  }

  function appendClozeShortXml(body, keyRows, spec, d, contentW, keyPrefix, isCheck) {
    var bankWords = !isCheck && Array.isArray(spec.wordBank) ? spec.wordBank.map(choiceText).filter(Boolean) : [];
    if (bankWords.length) {
      body.push(shadedBoxXml(
        pXml([
          rXml('Word Bank:  ', { bold: true, sz: d.bodyHp }),
          rXml(bankWords.join('   \u2022   '), { bold: true, sz: d.bodyHp })
        ], { before: 20, after: 20 }),
        contentW,
        d,
        { shade: 'F2F2F2', borderSz: 8 }
      ));
      body.push(pXml('', { before: 30, after: 30 }));
    }
    var qs = Array.isArray(spec.questions) ? spec.questions : [];
    qs.forEach(function (q, idx) {
      if (!q || typeof q !== 'object') return;
      var txt = String(q.text || q.prompt || '').replace(/_{2,}|\[blank\]/gi, '______________');
      if (!txt) return;
      body.push(pXml([
        rXml((idx + 1) + '.  ', { bold: true, sz: d.bodyHp }),
        rXml(txt, { sz: d.bodyHp })
      ], { before: d.itemBefore, after: d.itemAfter, indentLeft: 320, hanging: 320, keepLines: true }));
      var ans = Array.isArray(q.answers) ? q.answers.map(choiceText).filter(Boolean).join(' / ') : String(q.answer || '').trim();
      if (ans) {
        keyRows.push({ col1: (keyPrefix ? keyPrefix + ' #' : 'Item #') + (idx + 1), col2: ans });
      }
    });
  }

  function appendTieredWritingXml(body, spec, d, contentW, compactMode, isCheck) {
    var passage = String(spec.passage || '').trim();
    var passageTitle = String(spec.passageTitle || '').trim();
    if (passage) {
      var pParas = [];
      if (passageTitle) {
        pParas.push(pXml([rXml(passageTitle, { bold: true, sz: d.bodyHp + 2 })], { before: 15, after: 40, keepNext: true }));
      }
      passage.replace(/\r\n?/g, '\n').split(/\n{2,}/).forEach(function (pg) {
        if (pg.trim()) {
          pParas.push(pXml([rXml(pg.replace(/\n/g, ' ').trim(), { sz: d.bodyHp })], { before: 20, after: 50, line: Math.round(d.lineTw * 1.2) }));
        }
      });
      body.push(shadedBoxXml(pParas, contentW, d, { shade: 'FFFFFF', borderSz: 8, cantSplit: false }));
      body.push(pXml('', { before: 40, after: 30 }));
    }

    var promptText = String(spec.prompt || '').trim();
    var minWords = Number(spec.minWords) || 0;
    if (promptText || minWords > 0) {
      var prParas = [
        pXml([rXml('Writing Prompt', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 15, after: 35, keepNext: true })
      ];
      if (promptText) {
        prParas.push(pXml([rXml(promptText, { sz: d.bodyHp + 1, color: '000000' })], { before: 10, after: minWords > 0 ? 40 : 15 }));
      }
      if (minWords > 0) {
        var aimTxt = isCheck
          ? ('Aim for at least ' + minWords + ' words.')
          : ('Aim for at least ' + minWords + ' words. Use the supports below or your own words.');
        prParas.push(pXml([rXml(aimTxt, { italic: true, sz: d.smallHp, color: '333333' })], { before: 10, after: 15 }));
      }
      body.push(shadedBoxXml(prParas, contentW, d, { shade: 'FFFFFF', borderSz: 10, padV: d.cellPadV + 20, padH: d.cellPadH + 30 }));
      body.push(pXml('', { before: 40, after: 20 }));
    }

    var mentorRows = !isCheck && Array.isArray(spec.mentorText) ? spec.mentorText.filter(function (mt) { return mt && mt.text; }) : [];
    if (mentorRows.length) {
      var mParas = [
        pXml([rXml('Mentor Model (Study how each part works)', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 15, after: 40, keepNext: true })
      ];
      mentorRows.forEach(function (mt) {
        mParas.push(pXml([
          rXml('[' + String(mt.role || 'Model').toUpperCase() + ']  ', { bold: true, sz: d.smallHp, color: '1D4ED8' }),
          rXml(String(mt.text || '').trim(), { sz: d.bodyHp })
        ], { before: 15, after: 30 }));
      });
      body.push(shadedBoxXml(mParas, contentW, d, { shade: 'EFF6FF', borderSz: 8, padV: d.cellPadV + 15, padH: d.cellPadH + 25 }));
      body.push(pXml('', { before: 35, after: 20 }));
    }

    var planFields = !isCheck && Array.isArray(spec.plannerFields) ? spec.plannerFields.filter(function (pf) { return pf && (typeof pf === 'string' || pf.label); }) : [];
    if (planFields.length) {
      body.push(pXml([rXml('Graphic Planner (Plan your ideas before drafting)', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 40, after: 40, keepNext: true }));
      var pCol1 = Math.round(contentW * 0.30);
      var pCol2 = contentW - pCol1;
      var pRows = planFields.map(function (pf) {
        var pLbl = typeof pf === 'string' ? pf : String(pf.label || '');
        var pHint = (typeof pf === 'object' && pf.placeholder) ? String(pf.placeholder) : '';
        return rowXml([
          cellXml([
            pXml([rXml(pLbl, { bold: true, sz: d.bodyHp })], { before: 20, after: 20 }),
            pHint ? pXml([rXml(pHint, { italic: true, sz: d.smallHp, color: '444444' })], { before: 0, after: 20 }) : null
          ].filter(Boolean), pCol1, { shade: 'F8FAFC', padV: d.cellPadV + 20, padH: d.cellPadH + 20 }),
          cellXml(pXml('', { before: 20, after: 20 }), pCol2, { padV: d.cellPadV + 20, padH: d.cellPadH + 20 })
        ], { cantSplit: true, height: 820, hRule: 'atLeast' });
      });
      body.push(tableXml([pCol1, pCol2], pRows, { borders: 'w:val="single" w:sz="8" w:space="0" w:color="334155"' }));
      body.push(pXml('', { before: 40, after: 20 }));
    }

    var transitions = !isCheck && Array.isArray(spec.transitionBank) ? spec.transitionBank.map(choiceText).filter(Boolean) : [];
    if (transitions.length) {
      body.push(shadedBoxXml(
        pXml([
          rXml('Transition Bank:  ', { bold: true, sz: d.bodyHp }),
          rXml(transitions.join('   \u2022   '), { sz: d.bodyHp })
        ], { before: 20, after: 20 }),
        contentW,
        d,
        { shade: 'F8FAFC', borderSz: 8, padV: d.cellPadV + 15, padH: d.cellPadH + 25 }
      ));
      body.push(pXml('', { before: 35, after: 20 }));
    }

    var frames = !isCheck && Array.isArray(spec.frames) ? spec.frames.map(choiceText).filter(Boolean) : [];
    var starters = !isCheck && Array.isArray(spec.starters) ? spec.starters.map(choiceText).filter(Boolean) : [];
    if (frames.length || starters.length) {
      var stTitle = frames.length && starters.length
        ? 'Sentence Frames & Sentence Starters'
        : (frames.length ? 'Sentence Frames' : 'Sentence Starters');
      var stParas = [
        pXml([rXml(stTitle, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 15, after: 40, keepNext: true })
      ];
      frames.forEach(function (f) {
        stParas.push(pXml([rXml('\u2022  ' + f, { sz: d.bodyHp })], { before: 15, after: 30, indentLeft: 240, hanging: 180 }));
      });
      starters.forEach(function (s) {
        stParas.push(pXml([rXml('\u2022  ' + s, { sz: d.bodyHp })], { before: 15, after: 30, indentLeft: 240, hanging: 180 }));
      });
      body.push(shadedBoxXml(stParas, contentW, d, { shade: 'F3F4F6', borderSz: 8, padV: d.cellPadV + 15, padH: d.cellPadH + 25 }));
      body.push(pXml('', { before: 40, after: 20 }));
    }

    var wordBank = !isCheck && Array.isArray(spec.wordBank) ? spec.wordBank.map(choiceText).filter(Boolean) : [];
    if (wordBank.length) {
      body.push(shadedBoxXml(
        pXml([
          rXml('Word Bank:  ', { bold: true, sz: d.bodyHp }),
          rXml(wordBank.join('   \u2022   '), { bold: true, sz: d.bodyHp })
        ], { before: 20, after: 20 }),
        contentW,
        d,
        { shade: 'F2F2F2', borderSz: 8, padV: d.cellPadV + 15, padH: d.cellPadH + 25 }
      ));
      body.push(pXml('', { before: 40, after: 20 }));
    }

    var lineCount = Math.max(1, Math.min(24, Number(spec.writeLines != null ? spec.writeLines : (compactMode ? 5 : 6)) || 6));
    for (var i = 0; i < lineCount; i++) {
      body.push(writingLineXml(d, { dashedTop: true, after: 50 }));
    }

    var rubric = !isCheck
      ? (Array.isArray(spec.rubric) && spec.rubric.length
        ? spec.rubric
        : (Array.isArray(spec.checklist) ? spec.checklist : []))
      : [];
    var rubricClean = rubric.map(choiceText).filter(Boolean);
    if (rubricClean.length) {
      body.push(pXml([rXml('Self-Check Rubric', { bold: true, sz: d.bodyHp })], { before: 120, after: 45, keepNext: true }));
      rubricClean.forEach(function (item) {
        body.push(pXml([
          rXml('\u2610  ', { sz: d.bodyHp }),
          rXml(item, { sz: d.bodyHp })
        ], { before: 20, after: 35, indentLeft: 240, hanging: 240, keepLines: true }));
      });
    }
  }

  function buildChoiceWorksheetDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density);
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var rawAct = String(o.activity || m.activity || 'choice_board').trim().toLowerCase();
    var activity = (rawAct === 'concept_sort' || rawAct === 'sequence_order' || rawAct === 'tiered_writing' || rawAct === 'choice_board')
      ? rawAct
      : 'choice_board';

    var defaultTitles = {
      choice_board: 'Choice Board Worksheet',
      concept_sort: 'Concept Sort Worksheet',
      sequence_order: 'Sequence Order Worksheet',
      tiered_writing: 'Tiered Writing Worksheet'
    };
    var choiceIsCheck = isCheckModeDocx(m, o);
    var defaultDirs = {
      choice_board: 'Choose one option below to show what you learned. Check the box beside the option you choose.',
      concept_sort: 'Write each card from the bank into the matching category box below, or cut and sort.',
      sequence_order: 'Write the correct order number (1, 2, 3...) in the box beside each step.',
      tiered_writing: choiceIsCheck
        ? 'Read the writing prompt carefully and write your response below.'
        : 'Read the writing prompt carefully. Use the sentence supports and word bank as needed.'
    };

    var title = String(o.title || m.title || defaultTitles[activity]).trim() || defaultTitles[activity];
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || '')).trim();
    var headerFields = o.headerFields || m.headerFields || {};
    var answerKeyOn = o.answerKeyOn !== undefined ? !!o.answerKeyOn
      : (o.answerKey !== undefined ? !!o.answerKey : (m.answerKeyOn !== undefined ? !!m.answerKeyOn : true));
    var directions = String(o.directions != null ? o.directions : (m.directions != null ? m.directions : defaultDirs[activity])).trim();

    var body = [];
    body.push(buildWorksheetHeaderXml(title, subtitle, headerFields, d, contentW, false));

    if (m.goal && activity === 'choice_board') {
      body.push(pXml('', { before: 50, after: 20 }));
      body.push(shadedBoxXml(
        pXml([
          rXml('Learning Goal:  ', { bold: true, sz: d.bodyHp }),
          rXml(String(m.goal).trim(), { sz: d.bodyHp })
        ], { before: 15, after: 15 }),
        contentW,
        d,
        { shade: 'F5F5F5', borderSz: 8 }
      ));
    }

    if (directions) {
      body.push(pXml([rXml(directions, { italic: true, sz: d.dirHp, color: '222222' })], {
        style: 'Directions',
        before: 110,
        after: 90,
        keepNext: true
      }));
    }

    var choiceBiXml = buildBilingualDirectionsBoxXml(resolveBilingualLang(m, o), 'choice', d, contentW);
    if (choiceBiXml) body.push(choiceBiXml);

    var choiceGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
    if (choiceGlossXml) body.push(choiceGlossXml);

    var rawChoiceEx = (!choiceIsCheck && Array.isArray(o.workedExamples || m.workedExamples))
      ? (o.workedExamples || m.workedExamples) : [];
    if (rawChoiceEx.length) {
      var exParas = [pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 10, after: 40 })];
      rawChoiceEx.slice(0, 3).forEach(function (ex) {
        if (!ex) return;
        var lbl = typeof ex === 'object' ? String(ex.label || '').trim() : '';
        var txt = typeof ex === 'object' ? String(ex.text || ex.workedExample || '').trim() : String(ex).trim();
        if (!txt) return;
        var runs = lbl ? [rXml(lbl + ': ', { bold: true, sz: d.smallHp, color: '000000' }), rXml(txt, { sz: d.smallHp, color: '000000' })] : [rXml(txt, { sz: d.smallHp, color: '000000' })];
        exParas.push(pXml(runs, { before: 20, after: 35 }));
      });
      if (exParas.length > 1) {
        body.push(shadedBoxXml(exParas, contentW, d, { shade: 'FFFFFF', borderSz: 8, padV: 70, padH: 110, cantSplit: true }));
        body.push(pXml('', { before: 30, after: 40 }));
      }
    }

    if (m.prompt && activity !== 'tiered_writing') {
      body.push(pXml([rXml(String(m.prompt).trim(), { bold: true, sz: d.bodyHp, color: '000000' })], {
        before: 30,
        after: 80,
        keepNext: true
      }));
    }

    var keyRows = [];
    var keyHeaders = ['Item', 'Answer'];

    if (activity === 'choice_board') {
      var rawCards = Array.isArray(m.items) && m.items.length
        ? m.items
        : (Array.isArray(m.pathways) ? m.pathways : []);
      var boardCards = rawCards.map(function (item, idx) {
        if (typeof item === 'string' && item.trim()) {
          return { title: 'Option ' + (idx + 1), description: item.trim(), kind: '', data: null };
        }
        if (!item || typeof item !== 'object') return null;
        return {
          title: String(item.title || item.label || item.name || ('Option ' + (idx + 1))).trim(),
          description: String(item.description || item.summary || item.prompt || '').trim(),
          kind: String(item.kind || '').trim().toLowerCase(),
          data: item.data && typeof item.data === 'object' ? item.data : null
        };
      }).filter(Boolean);

      if (!boardCards.length) {
        body.push(pXml([rXml('No choice board options are available yet.', { italic: true, sz: d.bodyHp })], { before: 100, after: 100 }));
      } else {
        var explicitCols = Number(o.columns || m.columns) || 0;
        var cols = (explicitCols === 2 || explicitCols === 3)
          ? explicitCols
          : (boardCards.length === 3 ? 3 : (boardCards.length <= 2 || boardCards.length === 4 ? 2 : (d.name === 'primary' ? 2 : 3)));
        var widths = equalColWidths(contentW, cols);
        var cardRows = [];
        for (var start = 0; start < boardCards.length; start += cols) {
          var rowCells = [];
          for (var c = 0; c < cols; c++) {
            var idx = start + c;
            if (idx >= boardCards.length) {
              rowCells.push(cellXml(pXml('', { before: 0, after: 0 }), widths[c], { padV: d.cellPadV, padH: d.cellPadH }));
              continue;
            }
            var card = boardCards[idx];
            var cellParas = [
              pXml([
                rXml('\u2610  ', { bold: true, sz: d.bodyHp + 2 }),
                rXml(card.title, { bold: true, sz: d.bodyHp + 1 })
              ], { before: 20, after: card.description ? 50 : 40 })
            ];
            if (card.description) {
              cellParas.push(pXml([rXml(card.description, { sz: d.bodyHp, color: '222222' })], { before: 0, after: 40 }));
            }
            rowCells.push(cellXml(cellParas, widths[c], { padV: d.cellPadV + 40, padH: d.cellPadH + 30 }));
          }
          cardRows.push(rowXml(rowCells, { cantSplit: true, height: 1350, hRule: 'atLeast' }));
        }
        body.push(tableXml(widths, cardRows, {
          borders: 'w:val="single" w:sz="10" w:space="0" w:color="000000"',
          padV: d.cellPadV + 30,
          padH: d.cellPadH + 20
        }));

        // If pathways include detailed sub-activity data (e.g. from packets-choice.js), render each pathway workspace below.
        var richPathways = boardCards.filter(function (c) { return !!c.data && !!c.kind; });
        richPathways.forEach(function (pw, pIdx) {
          var prefix = 'Option ' + (pIdx + 1) + ' (' + pw.title + ')';
          body.push(sectionHeadXml('Option ' + (pIdx + 1) + ': ' + pw.title, pw.description, d, false));
          if (pw.kind === 'concept_sort') {
            appendConceptSortXml(body, keyRows, pw.data, d, contentW, prefix);
          } else if (pw.kind === 'sequence_order') {
            appendSequenceOrderXml(body, keyRows, Object.assign({ copyLines: false }, pw.data), d, contentW, prefix);
          } else if (pw.kind === 'cloze_short') {
            appendClozeShortXml(body, keyRows, pw.data, d, contentW, prefix, choiceIsCheck);
          } else if (pw.kind === 'tiered_writing') {
            appendTieredWritingXml(body, pw.data, d, contentW, true, choiceIsCheck);
          }
        });
      }
    } else if (activity === 'concept_sort') {
      keyHeaders = ['Card', 'Category'];
      appendConceptSortXml(body, keyRows, m, d, contentW, '');
    } else if (activity === 'sequence_order') {
      keyHeaders = ['Order', 'Step'];
      appendSequenceOrderXml(body, keyRows, m, d, contentW, '');
    } else if (activity === 'tiered_writing') {
      appendTieredWritingXml(body, m, d, contentW, false, choiceIsCheck);
    }

    if (resolveSelfReflection(m, o)) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }
    body.push(creditsFooterXml(resolveCredits(m, o), d));

    if (answerKeyOn && keyRows.length) {
      body.push(pageBreakXml());
      body.push(shadedBoxXml(
        pXml([rXml(KEY_NOTICE, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 20, after: 20 }),
        contentW,
        d,
        { shade: 'F0F0F0', borderSz: 12, padV: 70, padH: 120 }
      ));
      body.push(pXml([rXml(title + ' \u2014 Teacher Answer Key', { bold: true, sz: d.titleHp - 4, color: '000000' })], {
        style: 'Heading1',
        before: 160,
        after: 100,
        keepNext: true
      }));
      var kCol1 = activity === 'sequence_order' ? 1200 : Math.round(contentW * 0.56);
      var kCol2 = contentW - kCol1;
      var kRows = [
        rowXml([
          cellXml(pXml([rXml(keyHeaders[0], { bold: true, sz: d.bodyHp })], { before: 20, after: 20, align: activity === 'sequence_order' ? 'center' : 'left' }), kCol1, { shade: 'EFEFEF', padV: d.cellPadV, padH: d.cellPadH }),
          cellXml(pXml([rXml(keyHeaders[1], { bold: true, sz: d.bodyHp })], { before: 20, after: 20 }), kCol2, { shade: 'EFEFEF', padV: d.cellPadV, padH: d.cellPadH })
        ], { cantSplit: true, header: true })
      ];
      keyRows.forEach(function (kr) {
        kRows.push(rowXml([
          cellXml(pXml([rXml(kr.col1, { bold: true, sz: d.bodyHp })], { before: 15, after: 15, align: activity === 'sequence_order' ? 'center' : 'left' }), kCol1, { padV: 50, padH: d.cellPadH }),
          cellXml(pXml([rXml(kr.col2, { sz: d.bodyHp })], { before: 15, after: 15 }), kCol2, { padV: 50, padH: d.cellPadH })
        ], { cantSplit: true }));
      });
      body.push(tableXml([kCol1, kCol2], kRows, {
        borders: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
        padV: 50,
        padH: d.cellPadH
      }));
    }

    var actSlug = slug(activity, 'activity');
    var filename = ensureDocxFilename(o.filename, slug(title, 'activity') + '-' + actSlug + '-worksheet');
    return packageDocx(body.join('\n'), d, filename, o, null, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 8. Class & Student Progress Report (.docx) — MTSS / IEP / Parent Conferences
  // ---------------------------------------------------------------------------
  function formatTodayIso() {
    var now = new Date();
    var m = now.getMonth() + 1;
    var day = now.getDate();
    return now.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function formatReportScore(row) {
    if (row.scoreText != null && String(row.scoreText).trim()) return String(row.scoreText).trim();
    var hasPct = row.percent != null && row.percent !== '' && Number.isFinite(Number(row.percent));
    var hasFrac = row.correct != null && row.total != null && Number.isFinite(Number(row.correct)) && Number.isFinite(Number(row.total)) && Number(row.total) > 0;
    if (hasPct && hasFrac) return Math.round(Number(row.percent)) + '% (' + row.correct + '/' + row.total + ')';
    if (hasPct) return Math.round(Number(row.percent)) + '%';
    if (hasFrac) return row.correct + ' / ' + row.total;
    return '\u2014';
  }

  function formatFocusEntry(entry) {
    if (typeof entry === 'string' || typeof entry === 'number') return String(entry).trim();
    if (!entry || typeof entry !== 'object') return '';
    if (entry.text) return String(entry.text).trim();
    if (entry.measure || entry.name) {
      var head = String(entry.measure || entry.name).trim();
      var parts = [];
      if (entry.value != null && entry.value !== '') parts.push(String(entry.value).trim());
      if (entry.target != null && entry.target !== '') parts.push('Target: ' + String(entry.target).trim());
      if (entry.date) parts.push(String(entry.date).trim());
      if (entry.note) parts.push(String(entry.note).trim());
      return head + (parts.length ? ' \u2014 ' + parts.join(' \u00b7 ') : '');
    }
    if (entry.item || entry.word || entry.display) {
      var lbl = String(entry.item || entry.word || entry.display).trim();
      if (entry.misses != null) lbl += ' (' + entry.misses + 'x)';
      else if (entry.count != null) lbl += ' (' + entry.count + 'x)';
      if (entry.wrong) lbl += ' [common: ' + String(entry.wrong).trim() + ']';
      return lbl;
    }
    return '';
  }

  var FAMILY_SUMMARY_COPY = {
    es: {
      heading: 'Family Summary / Resumen para la familia',
      aboutLabel: 'Qu\u00e9 muestra este resumen: ',
      aboutText: 'Muestra pr\u00e1ctica reciente en clase y comprobaciones breves. Es una foto del momento para guiar el apoyo, no una calificaci\u00f3n ni una etiqueta.',
      celebrateLabel: 'C\u00f3mo celebrar el esfuerzo en casa: ',
      celebrateText: 'Elogie el intento, la paciencia y cada paso constante hacia adelante.',
      supportsLabel: 'Apoyos de estudio que ayudaron en la pr\u00e1ctica: ',
      workedExampleNote: 'Us\u00f3 ejemplos resueltos paso a paso durante la pr\u00e1ctica (solo en pr\u00e1ctica, no en comprobaciones).',
      ideasLabel: 'Dos ideas sencillas de 5 minutos sin pantalla en casa:',
      ideas: [
        'Leer o conversar juntos durante 5 minutos: turnarse para leer en voz alta o comentar qu\u00e9 pas\u00f3 en la historia.',
        'Practicar con calma 2 o 3 palabras o operaciones dif\u00edciles en papel o tarjetas, manteni\u00e9ndolo breve y positivo.'
      ]
    },
    fr: {
      heading: 'Family Summary / R\u00e9sum\u00e9 pour la famille',
      aboutLabel: 'Ce que montre ce r\u00e9sum\u00e9 : ',
      aboutText: 'Il pr\u00e9sente les exercices r\u00e9cents en classe et de courtes v\u00e9rifications. C\u2019est un aper\u00e7u pour guider le soutien, pas une note ni une \u00e9tiquette.',
      celebrateLabel: 'Comment encourager les efforts \u00e0 la maison : ',
      celebrateText: 'F\u00e9licitez la pers\u00e9v\u00e9rance, les essais et chaque petit progr\u00e8s r\u00e9gulier.',
      supportsLabel: 'Outils d\u2019aide utilis\u00e9s pendant la pratique : ',
      workedExampleNote: 'A consult\u00e9 des exemples r\u00e9solus \u00e9tape par \u00e9tape pendant la pratique (pratique uniquement, pas dans les v\u00e9rifications).',
      ideasLabel: 'Deux id\u00e9es simples de 5 minutes sans \u00e9cran \u00e0 la maison :',
      ideas: [
        'Lire ou discuter ensemble pendant 5 minutes : lire \u00e0 tour de r\u00f4le \u00e0 voix haute ou parler de ce qui s\u2019est pass\u00e9.',
        'Revoir calmement 2 ou 3 mots ou calculs difficiles sur papier ou sur des cartes, de fa\u00e7on courte et encourageante.'
      ]
    },
    zh: {
      heading: 'Family Summary / \u5bb6\u5ead\u6458\u8981',
      aboutLabel: '\u8fd9\u4efd\u6458\u8981\u8bf4\u660e\u4ec0\u4e48\uff1a',
      aboutText: '\u672c\u6458\u8981\u8bb0\u5f55\u4e86\u5b69\u5b50\u8fd1\u671f\u7684\u8bfe\u5802\u7ec3\u4e60\u548c\u7b80\u77ed\u6d4b\u9a8c\uff0c\u53ea\u662f\u7528\u4e8e\u6307\u5bfc\u5b66\u4e60\u652f\u6301\u7684\u9636\u6bb5\u6027\u53c2\u8003\uff0c\u4e0d\u662f\u6210\u7ee9\u5355\u6216\u6807\u7b7e\u3002',
      celebrateLabel: '\u5728\u5bb6\u5982\u4f55\u9f13\u52b1\u5b69\u5b50\u7684\u52aa\u529b\uff1a',
      celebrateText: '\u591a\u80af\u5b9a\u5b69\u5b50\u613f\u610f\u5c1d\u8bd5\u3001\u8ba4\u771f\u575a\u6301\u4ee5\u53ca\u7a33\u6b65\u524d\u8fdb\u7684\u6bcf\u4e00\u70b9\u8fdb\u6b65\u3002',
      supportsLabel: '\u7ec3\u4e60\u4e2d\u4f7f\u7528\u7684\u5b66\u4e60\u652f\u6301\u5de5\u5177\uff1a',
      workedExampleNote: '\u7ec3\u4e60\u65f6\u67e5\u770b\u4e86\u5206\u6b65\u793a\u8303\u4f8b\u9898\uff08\u4ec5\u9650\u7ec3\u4e60\uff0c\u6d4b\u9a8c\u4e2d\u4e0d\u63d0\u4f9b\uff09\u3002',
      ideasLabel: '\u4e24\u4e2a\u7b80\u5355\u3001\u65e0\u5c4f\u5e55\u76845\u5206\u949f\u5bb6\u5ead\u7ec3\u4e60\u5efa\u8bae\uff1a',
      ideas: [
        '\u4e00\u8d77\u9605\u8bfb\u6216\u4ea4\u6d415\u5206\u949f\uff1a\u8f6e\u6d41\u5927\u58f0\u6717\u8bfb\uff0c\u804a\u4e00\u804a\u56fe\u753b\u5185\u5bb9\uff0c\u6216\u8005\u8bf4\u8bf4\u6545\u4e8b\u91cc\u53d1\u751f\u4e86\u4ec0\u4e48\u3002',
        '\u7528\u7eb8\u6216\u5c0f\u5361\u7247\u5e73\u548c\u5730\u7ec3\u4e602\u52303\u4e2a\u5bb9\u6613\u51fa\u9519\u7684\u8bcd\u8bed\u6216\u7b97\u5f0f\uff0c\u4fdd\u6301\u7b80\u77ed\u548c\u8f7b\u677e\u9f13\u52b1\u3002'
      ]
    },
    ar: {
      headingEn: 'Family Summary',
      heading: '\u0645\u0644\u062e\u0635 \u0644\u0644\u0639\u0627\u0626\u0644\u0629',
      aboutLabel: '\u0645\u0627\u0630\u0627 \u064a\u0648\u0636\u062d \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u062e\u0635: ',
      aboutText: '\u064a\u0639\u0631\u0636 \u0647\u0630\u0627 \u0627\u0644\u0645\u0644\u062e\u0635 \u0627\u0644\u062a\u062f\u0631\u064a\u0628\u0627\u062a \u0627\u0644\u0635\u0641\u064a\u0629 \u0627\u0644\u0623\u062e\u064a\u0631\u0629 \u0648\u0627\u0644\u0641\u062d\u0648\u0635\u0627\u062a \u0627\u0644\u0633\u0631\u064a\u0639\u0629. \u0648\u0647\u0648 \u0644\u0642\u0637\u0629 \u0644\u0644\u0645\u0633\u0627\u0639\u062f\u0629 \u0641\u064a \u062a\u0648\u062c\u064a\u0647 \u0627\u0644\u062f\u0639\u0645 \u0627\u0644\u062a\u0639\u0644\u064a\u0645\u064a\u060c \u0648\u0644\u064a\u0633 \u062f\u0631\u062c\u0629 \u0623\u0648 \u062a\u0635\u0646\u064a\u0641\u064b\u0627 \u0644\u0644\u0637\u0627\u0644\u0628.',
      celebrateLabel: '\u0643\u064a\u0641 \u062a\u0634\u062c\u0639\u0648\u0646 \u0627\u0644\u062c\u0647\u062f \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644: ',
      celebrateText: '\u0627\u0645\u062f\u062d\u0648\u0627 \u0627\u0644\u0645\u062d\u0627\u0648\u0644\u0629 \u0648\u0627\u0644\u0627\u062c\u062a\u0647\u0627\u062f \u0648\u0627\u0644\u062e\u0637\u0648\u0627\u062a \u0627\u0644\u062b\u0627\u0628\u062a\u0629 \u0644\u0644\u0623\u0645\u0627\u0645 \u0641\u064a \u0643\u0644 \u0645\u0631\u0629.',
      supportsLabel: '\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u062f\u0639\u0645 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645\u0629 \u0641\u064a \u0627\u0644\u062a\u062f\u0631\u064a\u0628: ',
      workedExampleNote: '\u0627\u0633\u062a\u062e\u062f\u0645 \u0623\u0645\u062b\u0644\u0629 \u0645\u062d\u0644\u0648\u0644\u0629 \u062e\u0637\u0648\u0629 \u0628\u062e\u0637\u0648\u0629 \u0623\u062b\u0646\u0627\u0621 \u0627\u0644\u062a\u062f\u0631\u064a\u0628 (\u0644\u0644\u062a\u062f\u0631\u064a\u0628 \u0641\u0642\u0637\u060c \u0648\u0644\u064a\u0633 \u0641\u064a \u0627\u0644\u0641\u062d\u0648\u0635\u0627\u062a).',
      ideasLabel: '\u0641\u0643\u0631\u062a\u0627\u0646 \u0628\u0633\u064a\u0637\u062a\u0627\u0646 \u0644\u0645\u062f\u0629 5 \u062f\u0642\u0627\u0626\u0642 \u0628\u062f\u0648\u0646 \u0634\u0627\u0634\u0627\u062a \u0641\u064a \u0627\u0644\u0645\u0646\u0632\u0644:',
      ideas: [
        '\u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0623\u0648 \u0627\u0644\u062a\u062d\u062f\u062b \u0645\u0639\u064b\u0627 \u0644\u0645\u062f\u0629 5 \u062f\u0642\u0627\u0626\u0642: \u062a\u0628\u0627\u062f\u0644\u0648\u0627 \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0628\u0635\u0648\u062a \u0645\u0633\u0645\u0648\u0639 \u0623\u0648 \u062a\u062d\u062f\u062b\u0648\u0627 \u0639\u0645\u0627 \u062d\u062f\u062b \u0641\u064a \u0627\u0644\u0642\u0635\u0629.',
        '\u0627\u0644\u062a\u062f\u0631\u0628 \u0628\u0647\u062f\u0648\u0621 \u0639\u0644\u0649 \u0643\u0644\u0645\u062a\u064a\u0646 \u0623\u0648 \u062b\u0644\u0627\u062b \u0643\u0644\u0645\u0627\u062a \u0623\u0648 \u0645\u0633\u0627\u0626\u0644 \u062d\u0633\u0627\u0628\u064a\u0629 \u0635\u0639\u0628\u0629 \u0639\u0644\u0649 \u0627\u0644\u0648\u0631\u0642 \u0623\u0648 \u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062a\u060c \u0645\u0639 \u0625\u0628\u0642\u0627\u0621 \u0627\u0644\u0648\u0642\u062a \u0642\u0635\u064a\u0631\u064b\u0627 \u0648\u0645\u0634\u062c\u0639\u064b\u0627.'
      ]
    },
    vi: {
      heading: 'Family Summary / T\u00f3m t\u1eaft d\u00e0nh cho gia \u0111\u00ecnh',
      aboutLabel: 'B\u1ea3n t\u00f3m t\u1eaft n\u00e0y cho bi\u1ebft \u0111i\u1ec1u g\u00ec: ',
      aboutText: 'B\u1ea3n n\u00e0y ghi l\u1ea1i c\u00e1c b\u00e0i luy\u1ec7n t\u1eadp g\u1ea7n \u0111\u00e2y tr\u00ean l\u1edbp v\u00e0 c\u00e1c b\u00e0i ki\u1ec3m tra ng\u1eafn. \u0110\u00e2y l\u00e0 g\u00f3c nh\u00ecn h\u1ed7 tr\u1ee3 vi\u1ec7c h\u1ecdc, kh\u00f4ng ph\u1ea3i \u0111i\u1ec3m s\u1ed1 hay s\u1ef1 \u0111\u00e1nh gi\u00e1 g\u1eafn nh\u00e3n.',
      celebrateLabel: 'C\u00e1ch kh\u00edch l\u1ec7 n\u1ed7 l\u1ef1c t\u1ea1i nh\u00e0: ',
      celebrateText: 'H\u00e3y khen ng\u1ee3i s\u1ef1 c\u1ed1 g\u1eafng, ki\u00ean tr\u00ec v\u00e0 t\u1eebng b\u01b0\u1edbc ti\u1ebfn v\u1eefng v\u00e0ng c\u1ee7a em.',
      supportsLabel: 'C\u00e1c c\u00f4ng c\u1ee5 h\u1ed7 tr\u1ee3 h\u1ecdc t\u1eadp \u0111\u00e3 d\u00f9ng khi luy\u1ec7n t\u1eadp: ',
      workedExampleNote: '\u0110\u00e3 xem v\u00ed d\u1ee5 h\u01b0\u1edbng d\u1eabn t\u1eebng b\u01b0\u1edbc khi luy\u1ec7n t\u1eadp (ch\u1ec9 c\u00f3 trong b\u00e0i luy\u1ec7n t\u1eadp, kh\u00f4ng c\u00f3 trong b\u00e0i ki\u1ec3m tra).',
      ideasLabel: 'Hai g\u1ee3i \u00fd \u0111\u01a1n gi\u1ea3n 5 ph\u00fat kh\u00f4ng d\u00f9ng m\u00e0n h\u00ecnh t\u1ea1i nh\u00e0:',
      ideas: [
        '\u0110\u1ecdc s\u00e1ch ho\u1eb7c tr\u00f2 chuy\u1ec7n c\u00f9ng nhau 5 ph\u00fat: thay phi\u00ean \u0111\u1ecdc to ho\u1eb7c k\u1ec3 l\u1ea1i \u0111i\u1ec1u g\u00ec \u0111\u00e3 x\u1ea3y ra trong c\u00e2u chuy\u1ec7n.',
        'Luy\u1ec7n t\u1eadp nh\u1eb9 nh\u00e0ng 2 ho\u1eb7c 3 t\u1eeb hay ph\u00e9p t\u00ednh c\u00f2n nh\u1ea7m tr\u00ean gi\u1ea5y ho\u1eb7c th\u1ebb ch\u1eef, gi\u1eef kh\u00f4ng kh\u00ed ng\u1eafn g\u1ecdn v\u00e0 kh\u00edch l\u1ec7.'
      ]
    },
    pt: {
      heading: 'Family Summary / Resumo para a fam\u00edlia',
      aboutLabel: 'O que este resumo mostra: ',
      aboutText: 'Mostra pr\u00e1ticas recentes em sala de aula e verifica\u00e7\u00f5es r\u00e1pidas. \u00c9 um retrato do momento para orientar o apoio, n\u00e3o uma nota nem um r\u00f3tulo.',
      celebrateLabel: 'Como celebrar o esfor\u00e7o em casa: ',
      celebrateText: 'Elogie a dedica\u00e7\u00e3o, as tentativas e cada passo constante para a frente.',
      supportsLabel: 'Apoios de estudo usados na pr\u00e1tica: ',
      workedExampleNote: 'Usou exemplos resolvidos passo a passo durante a pr\u00e1tica (somente na pr\u00e1tica, n\u00e3o nas verifica\u00e7\u00f5es).',
      ideasLabel: 'Duas ideias simples de 5 minutos sem telas em casa:',
      ideas: [
        'Ler ou conversar juntos por 5 minutos: revezem a leitura em voz alta ou comentem o que aconteceu na hist\u00f3ria.',
        'Praticar com calma 2 ou 3 palavras ou contas mais dif\u00edceis no papel ou em cart\u00f5es, mantendo o momento curto e acolhedor.'
      ]
    },
    so: {
      heading: 'Family Summary / Koobidda qoyska',
      aboutLabel: 'Waxa koobiddani muujinayso: ',
      aboutText: 'Waxay muujinaysaa tababarkii u dambeeyay ee fasalka iyo hubin gaaban. Waa sawir xilliyeed lagu hago taageerada, ma aha darajo ama calaamadayn.',
      celebrateLabel: 'Sida loogu dhiirrigeliyo dadaalka guriga: ',
      celebrateText: 'Ammaan isku dayga, dulqaadka, iyo tallaabo kasta oo joogto ah oo horay loo qaado.',
      supportsLabel: 'Qalabka taageerada ee la adeegsaday intii lagu jiray tababarka: ',
      workedExampleNote: 'Waxa la adeegsaday tusaalooyin tallaabo-tallaabo ah intii lagu jiray tababarka (tababarka oo keliya, ma aha hubinta).',
      ideasLabel: 'Laba fikradood oo fudud oo 5 daqiiqo ah oo aan shaashad lahayn guriga:',
      ideas: [
        'Wada akhriya ama sheekaysta 5 daqiiqo: isku beddela akhrinta codka dheer ama ka hadla wixii ku dhacay sheekada.',
        'Si deggan ugu celceliya 2 ama 3 eray ama xisaab adag warqad ama kaarar, idinkoo ka dhigaya mid gaaban oo dhiirrigelin leh.'
      ]
    },
    ht: {
      heading: 'Family Summary / Rezime pou fanmi an',
      aboutLabel: 'Sa rezime sa a montre: ',
      aboutText: 'Li montre pratik resan nan klas la ak ti verifikasyon kout. Se yon ap\u00e8si pou gide sip\u00f2 a, se pa yon n\u00f2t ni yon etik\u00e8t.',
      celebrateLabel: 'Kijan pou ankouraje ef\u00f2 lakay ou: ',
      celebrateText: 'Felisite es\u00e8 yo, pasyans la, ak chak ti pa ki f\u00e8t pi devan.',
      supportsLabel: 'Zouti sip\u00f2 ki te itilize pandan pratik la: ',
      workedExampleNote: 'Te gade egzanp ki rezoud etap pa etap pandan pratik la (nan pratik s\u00e8lman, pa nan verifikasyon yo).',
      ideasLabel: 'De lide senp 5 minit san ekran lakay ou:',
      ideas: [
        'Li oswa pale ansanm pandan 5 minit: pran tou pou li awotvwa oswa pale sou sa ki pase nan istwa a.',
        'Revize ak kalm 2 oswa 3 mo oswa kalkil difisil sou papye oswa kat, nan yon moman kout e pozitif.'
      ]
    },
    sw: {
      heading: 'Family Summary / Muhtasari kwa familia',
      aboutLabel: 'Muhtasari huu unaonyesha nini: ',
      aboutText: 'Unaonyesha mazoezi ya hivi karibuni darasani na ukaguzi mfupi. Ni picha ya kusaidia mwongozo wa kujifunza, si alama wala lebo.',
      celebrateLabel: 'Jinsi ya kusherehekea juhudi nyumbani: ',
      celebrateText: 'Pongeza majaribio, uvumilivu, na kila hatua thabiti ya kusonga mbele.',
      supportsLabel: 'Vifaa vya msaada vilivyotumika wakati wa mazoezi: ',
      workedExampleNote: 'Alitumia mifano iliyofafanuliwa hatua kwa hatua wakati wa mazoezi (mazoezi pekee, si kwenye ukaguzi).',
      ideasLabel: 'Mawazo mawili rahisi ya dakika 5 bila skrini nyumbani:',
      ideas: [
        'Someni au zungumzeni pamoja kwa dakika 5: badilishaneni kusoma kwa sauti au zungumzieni kilichotokea kwenye hadithi.',
        'Fanyeni mazoezi kwa utulivu ya maneno au hesabu 2 au 3 ngumu kwenye karatasi au kadi, kwa muda mfupi na wa kutia moyo.'
      ]
    },
    fa: {
      headingEn: 'Family Summary',
      heading: '\u062e\u0644\u0627\u0635\u0647 \u0628\u0631\u0627\u06cc \u062e\u0627\u0646\u0648\u0627\u062f\u0647',
      aboutLabel: '\u0627\u06cc\u0646 \u062e\u0644\u0627\u0635\u0647 \u0686\u0647 \u0646\u0634\u0627\u0646 \u0645\u06cc\u200c\u062f\u0647\u062f: ',
      aboutText: '\u062a\u0645\u0631\u06cc\u0646\u200c\u0647\u0627\u06cc \u0627\u062e\u06cc\u0631 \u06a9\u0644\u0627\u0633 \u0648 \u0628\u0631\u0631\u0633\u06cc\u200c\u0647\u0627\u06cc \u06a9\u0648\u062a\u0627\u0647 \u0631\u0627 \u0646\u0634\u0627\u0646 \u0645\u06cc\u200c\u062f\u0647\u062f. \u0627\u06cc\u0646 \u06cc\u06a9 \u0646\u0645\u0627\u06cc \u0644\u062d\u0638\u0647\u200c\u0627\u06cc \u0628\u0631\u0627\u06cc \u0631\u0627\u0647\u0646\u0645\u0627\u06cc\u06cc \u067e\u0634\u062a\u06cc\u0628\u0627\u0646\u06cc \u0627\u0633\u062a\u060c \u0646\u0647 \u0646\u0645\u0631\u0647 \u06cc\u0627 \u0628\u0631\u0686\u0633\u0628.',
      celebrateLabel: '\u0686\u06af\u0648\u0646\u0647 \u062a\u0644\u0627\u0634 \u0631\u0627 \u062f\u0631 \u062e\u0627\u0646\u0647 \u062a\u0634\u0648\u06cc\u0642 \u06a9\u0646\u06cc\u062f: ',
      celebrateText: '\u062a\u0644\u0627\u0634\u060c \u0635\u0628\u0631 \u0648 \u0647\u0631 \u06af\u0627\u0645 \u067e\u06cc\u0648\u0633\u062a\u0647 \u0628\u0647 \u062c\u0644\u0648 \u0631\u0627 \u062a\u062d\u0633\u06cc\u0646 \u06a9\u0646\u06cc\u062f.',
      supportsLabel: '\u0627\u0628\u0632\u0627\u0631\u0647\u0627\u06cc \u06a9\u0645\u06a9\u06cc \u0627\u0633\u062a\u0641\u0627\u062f\u0647\u200c\u0634\u062f\u0647 \u062f\u0631 \u062a\u0645\u0631\u06cc\u0646: ',
      workedExampleNote: '\u0627\u0632 \u0646\u0645\u0648\u0646\u0647\u200c\u0647\u0627\u06cc \u062d\u0644\u200c\u0634\u062f\u0647 \u06af\u0627\u0645\u200c\u0628\u0647\u200c\u06af\u0627\u0645 \u062f\u0631 \u062a\u0645\u0631\u06cc\u0646 \u0627\u0633\u062a\u0641\u0627\u062f\u0647 \u0634\u062f (\u0641\u0642\u0637 \u062f\u0631 \u062a\u0645\u0631\u06cc\u0646\u060c \u0646\u0647 \u062f\u0631 \u0628\u0631\u0631\u0633\u06cc\u200c\u0647\u0627).',
      ideasLabel: '\u062f\u0648 \u0627\u06cc\u062f\u0647 \u0633\u0627\u062f\u0647 \u06f5 \u062f\u0642\u06cc\u0642\u0647\u200c\u0627\u06cc \u0628\u062f\u0648\u0646 \u0635\u0641\u062d\u0647\u200c\u0646\u0645\u0627\u06cc\u0634 \u062f\u0631 \u062e\u0627\u0646\u0647:',
      ideas: [
        '\u06f5 \u062f\u0642\u06cc\u0642\u0647 \u0628\u0627 \u0647\u0645 \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u06cc\u0627 \u06af\u0641\u062a\u200c\u0648\u06af\u0648 \u06a9\u0646\u06cc\u062f: \u0628\u0647 \u0646\u0648\u0628\u062a \u0628\u0627 \u0635\u062f\u0627\u06cc \u0628\u0644\u0646\u062f \u0628\u062e\u0648\u0627\u0646\u06cc\u062f \u06cc\u0627 \u062f\u0631\u0628\u0627\u0631\u0647 \u0627\u062a\u0641\u0627\u0642\u200c\u0647\u0627\u06cc \u062f\u0627\u0633\u062a\u0627\u0646 \u0635\u062d\u0628\u062a \u06a9\u0646\u06cc\u062f.',
        '\u0628\u0627 \u0622\u0631\u0627\u0645\u0634 \u06f2 \u06cc\u0627 \u06f3 \u0648\u0627\u0698\u0647 \u06cc\u0627 \u0645\u0633\u0626\u0644\u0647 \u062f\u0634\u0648\u0627\u0631 \u0631\u0627 \u0631\u0648\u06cc \u06a9\u0627\u063a\u0630 \u06cc\u0627 \u06a9\u0627\u0631\u062a \u062a\u0645\u0631\u06cc\u0646 \u06a9\u0646\u06cc\u062f \u0648 \u0641\u0636\u0627 \u0631\u0627 \u06a9\u0648\u062a\u0627\u0647 \u0648 \u062f\u0644\u06af\u0631\u0645\u200c\u06a9\u0646\u0646\u062f\u0647 \u0646\u06af\u0647 \u062f\u0627\u0631\u06cc\u062f.'
      ]
    },
    ln: {
      heading: 'Family Summary / Lisolo na mokuse mpo na libota',
      aboutLabel: 'Oyo lisolo oyo na mokuse ezali kolakisa: ',
      aboutText: 'Ezali kolakisa mosala ya komesana oyo esalemaki na kelasi mik\u0254l\u0254 oyo eleki mpe botali ya mokuse. Ezali lokola f\u0254t\u0254 ya lelo mpo na kosalisa ndenge ya kopesa lisungi; ezali noti te mpe elembo ya kotya na mwana te.',
      celebrateLabel: 'Ndenge ya kosepela na milende ya mwana na nd\u00e1ko: ',
      celebrateText: 'Kumis\u00e1 komeka na ye, motema molai na ye, mpe litambe mokomoko oyo azali kosala mpo na kokende liboso.',
      supportsLabel: 'Bisaleli ya lisungi oyo esalisaki na nt\u00e1ngo ya komesana: ',
      workedExampleNote: 'Asalelaki bandakisa oyo esalami litambe na litambe na nt\u00e1ngo ya komesana (kaka na komesana, na botali te).',
      ideasLabel: 'Makanisi mibale ya p\u025bt\u025b\u025b ya miniti 5 kozanga ekran na nd\u00e1ko:',
      ideas: [
        'B\u00f3t\u00e1nga to b\u00f3solola elongo mpo na miniti 5: b\u00f3kabola bot\u00e1ngi na mongongo makasi, moto na moto na nt\u00e1ngo na ye, to b\u00f3solola makambo oyo esalemaki na lisolo.',
        'B\u00f3mesana na kimya na maloba to mit\u00e1ngo 2 to 3 ya makasi na papye to na bakarte, na nt\u00e1ngo mokuse mpe na maloba ya kolendisa.'
      ]
    },
    rw: {
      heading: 'Family Summary / Incamake igenewe umuryango',
      aboutLabel: 'Icyo iyi ncamake yerekana: ',
      aboutText: 'Yerekana imyitozo iherutse gukorerwa mu ishuri n\'amagenzura magufi. Ni ifoto y\'uko ibintu bimeze ubu, igamije kuyobora ubufasha; si amanota kandi si ikirango cy\'umwana.',
      celebrateLabel: 'Uko mwashimira umuhate mu rugo: ',
      celebrateText: 'Shimira umwana ku bwo kugerageza, kwihangana, na buri ntambwe ihamye ateye imbere.',
      supportsLabel: 'Ubufasha bwamufashije mu myitozo: ',
      workedExampleNote: 'Yakoresheje ingero zisobanuye intambwe ku yindi mu gihe cy\'imyitozo (mu myitozo gusa, si mu igenzura).',
      ideasLabel: 'Ibitekerezo bibiri byoroshye by\'iminota 5 byo gukora mu rugo, bidakoresha ecran:',
      ideas: [
        'Musome cyangwa muganire hamwe iminota 5: musimburane gusoma mu ijwi riranguruye, cyangwa muganire ku byabaye mu nkuru.',
        'Mwitoze mutuje ibintu 2 cyangwa 3 bigoye, amagambo cyangwa imibare, ku rupapuro cyangwa ku dukarita, mu gihe gito kandi mu buryo butera umwete.'
      ]
    },
    rn: {
      heading: 'Family Summary / Incamake yagenewe umuryango',
      aboutLabel: 'Ico iyi ncamake yerekana: ',
      aboutText: 'Yerekana imyimenyerezo iheruka gukorerwa mw\'ishure n\'amasuzuma matoyi. Ni ifoto y\'ingene ibintu vyifashe ubu, igamije kuyobora imfashanyo; si amanota kandi si ikiranga c\'umwana.',
      celebrateLabel: 'Ingene mwoshimira umwete muhira: ',
      celebrateText: 'Shimira umwana kubera kugerageza, ukwihangana, n\'intambwe yose ihamye atera imbere.',
      supportsLabel: 'Imfashanyo zamufashije mu myimenyerezo: ',
      workedExampleNote: 'Yakoresheje uturorero dusobanuye intambwe ku yindi mu gihe c\'imyimenyerezo (mu myimenyerezo gusa, si mu masuzuma).',
      ideasLabel: 'Ivyiyumviro bibiri vyoroshe vy\'iminota 5 vyo gukora muhira, bidakoresha ecran:',
      ideas: [
        'Musome canke muyage hamwe iminota 5: musimburane gusoma n\'ijwi rirenga, canke muyage ku vyabaye mu nkuru.',
        'Mwimenyereze mwitonze ibintu 2 canke 3 bigoye, amajambo canke imibare, ku rupapuro canke ku dukarata, mu mwanya mutoyi kandi mu buryo buremesha.'
      ]
    },
    ps: {
      headingEn: 'Family Summary',
      heading: '\u062f \u06a9\u0648\u0631\u0646\u06cd \u0644\u067e\u0627\u0631\u0647 \u0644\u0646\u0689\u06cc\u0632',
      aboutLabel: '\u062f\u0627 \u0644\u0646\u0689\u06cc\u0632 \u0685\u0647 \u069a\u064a\u064a: ',
      aboutText: '\u062f\u0627 \u067e\u0647 \u067c\u0648\u0644\u06ab\u064a \u06a9\u06d0 \u0648\u0631\u0648\u0633\u062a\u064a \u062a\u0645\u0631\u06cc\u0646\u0648\u0646\u0647 \u0627\u0648 \u0644\u0646\u0689\u06d0 \u06a9\u062a\u0646\u06d0 \u069a\u064a\u064a. \u062f\u0627 \u062f \u0647\u0645\u062f\u06d0 \u0634\u06d0\u0628\u06d0 \u06cc\u0648 \u0627\u0646\u0681\u0648\u0631 \u062f\u06cc \u0686\u06d0 \u062f \u0645\u0631\u0633\u062a\u06d0 \u0644\u067e\u0627\u0631\u0647 \u0644\u0627\u0631 \u0648\u069a\u064a\u064a\u060c \u0646\u0647 \u0646\u0645\u0631\u0647 \u062f\u0647 \u0627\u0648 \u0646\u0647 \u067c\u0627\u067e\u0647.',
      celebrateLabel: '\u067e\u0647 \u06a9\u0648\u0631 \u06a9\u06d0 \u062f \u0647\u0685\u0648 \u0633\u062a\u0627\u06cc\u0646\u0647 \u0685\u0646\u06ab\u0647 \u0648\u06a9\u0693\u0626: ',
      celebrateText: '\u0647\u0685\u0647\u060c \u0635\u0628\u0631 \u0627\u0648 \u0645\u062e \u062a\u0647 \u0647\u0631 \u0645\u0646\u0638\u0645 \u06ab\u0627\u0645 \u0648\u0633\u062a\u0627\u06cc\u0626.',
      supportsLabel: '\u062f \u0632\u062f\u0647 \u06a9\u0693\u06d0 \u0645\u0631\u0633\u062a\u0646\u062f\u0648\u06cc\u0647 \u0648\u0633\u0627\u06cc\u0644 \u0686\u06d0 \u067e\u0647 \u062a\u0645\u0631\u06cc\u0646 \u06a9\u06d0 \u06cc\u06d0 \u0645\u0631\u0633\u062a\u0647 \u0648\u06a9\u0693\u0647: ',
      workedExampleNote: '\u062f \u062a\u0645\u0631\u06cc\u0646 \u067e\u0631 \u0645\u0647\u0627\u0644 \u06cc\u06d0 \u06ab\u0627\u0645 \u067e\u0647 \u06ab\u0627\u0645 \u062d\u0644 \u0634\u0648\u064a \u0645\u062b\u0627\u0644\u0648\u0646\u0647 \u0648\u06a9\u0627\u0631\u0648\u0644 (\u06cc\u0648\u0627\u0632\u06d0 \u067e\u0647 \u062a\u0645\u0631\u06cc\u0646 \u06a9\u06d0\u060c \u0646\u0647 \u067e\u0647 \u06a9\u062a\u0646\u0648 \u06a9\u06d0).',
      ideasLabel: '\u067e\u0647 \u06a9\u0648\u0631 \u06a9\u06d0 \u062f \u06f5 \u062f\u0642\u06cc\u0642\u0648 \u0644\u067e\u0627\u0631\u0647 \u062f\u0648\u0647 \u0633\u0627\u062f\u0647 \u0646\u0638\u0631\u0648\u0646\u0647\u060c \u067e\u0631\u062a\u0647 \u0644\u0647 \u0633\u06a9\u0631\u06cc\u0646:',
      ideas: [
        '\u06f5 \u062f\u0642\u06cc\u0642\u06d0 \u06cc\u0648\u0681\u0627\u06cc \u0648\u0644\u0648\u0644\u0626 \u06cc\u0627 \u062e\u0628\u0631\u06d0 \u0648\u06a9\u0693\u0626: \u067e\u0647 \u0648\u0627\u0631 \u0633\u0631\u0647 \u067e\u0647 \u0644\u0648\u0693 \u063a\u0696 \u0648\u0644\u0648\u0644\u0626 \u06cc\u0627 \u062f \u06a9\u06cc\u0633\u06d0 \u062f \u067e\u06d0\u069a\u0648 \u067e\u0647 \u0627\u0693\u0647 \u062e\u0628\u0631\u06d0 \u0648\u06a9\u0693\u0626.',
        '\u067e\u0647 \u0627\u0631\u0627\u0645\u06cd \u0633\u0631\u0647 \u06f2 \u06cc\u0627 \u06f3 \u0633\u062a\u0648\u0646\u0632\u0645\u0646\u06d0 \u06a9\u0644\u0645\u06d0 \u06cc\u0627 \u0645\u0633\u0626\u0644\u06d0 \u067e\u0647 \u06a9\u0627\u063a\u0630 \u06cc\u0627 \u06a9\u0627\u0631\u062a\u0648\u0646\u0648 \u062a\u0645\u0631\u06cc\u0646 \u06a9\u0693\u0626\u060c \u0627\u0648 \u062f\u0627 \u0644\u0646\u0689 \u0627\u0648 \u0647\u0685\u0648\u0648\u0646\u06a9\u06cc \u0648\u0633\u0627\u062a\u0626.'
      ]
    },
    uk: {
      heading: "Family Summary / Підсумок для родини",
      aboutLabel: "Що показує цей підсумок: ",
      aboutText: "Показує нещодавню практику в класі та короткі перевірки. Це орієнтир для підтримки навчання, а не оцінка чи ярлик.",
      celebrateLabel: "Як підтримати зусилля вдома: ",
      celebrateText: "Хваліть за старання, терпіння і кожен упевнений крок уперед.",
      supportsLabel: "Навчальні опори, які допомогли під час практики: ",
      workedExampleNote: "Використовував(ла) покрокові приклади під час практики (лише в практиці, не на перевірках).",
      ideasLabel: "Дві прості 5-хвилинні ідеї без екрана вдома:",
      ideas: [
        "Почитайте або поговоріть разом 5 хвилин: читайте вголос по черзі або обговоріть, що сталося в історії.",
        "Спокійно потренуйте 2 або 3 складні слова чи приклади на папері або картках — коротко й доброзичливо."
      ]
    },
    ru: {
      heading: "Family Summary / Сводка для семьи",
      aboutLabel: "Что показывает эта сводка: ",
      aboutText: "Показывает недавнюю практику в классе и короткие проверки. Это ориентир для поддержки обучения, а не оценка и не ярлык.",
      celebrateLabel: "Как поддержать старания дома: ",
      celebrateText: "Хвалите за попытки, терпение и каждый уверенный шаг вперёд.",
      supportsLabel: "Учебные опоры, которые помогли во время практики: ",
      workedExampleNote: "Использовал(а) пошаговые примеры во время практики (только в практике, не на проверках).",
      ideasLabel: "Две простые 5-минутные идеи без экрана дома:",
      ideas: [
        "Почитайте или поговорите вместе 5 минут: читайте вслух по очереди или обсудите, что произошло в истории.",
        "Спокойно потренируйте 2 или 3 трудных слова или примера на бумаге или карточках — коротко и доброжелательно."
      ]
    },
    hi: {
      heading: "Family Summary / परिवार के लिए सारांश",
      aboutLabel: "यह सारांश क्या दिखाता है: ",
      aboutText: "यह कक्षा के हालिया अभ्यास और छोटी जाँच को दिखाता है। यह सहायता तय करने की झलक है, कोई अंक या लेबल नहीं।",
      celebrateLabel: "घर पर प्रयास को कैसे सराहें: ",
      celebrateText: "कोशिश, धैर्य और आगे बढ़ने के हर छोटे कदम की सराहना करें।",
      supportsLabel: "अभ्यास में मदद करने वाले अध्ययन साधन: ",
      workedExampleNote: "अभ्यास के दौरान चरण-दर-चरण हल किए गए उदाहरण देखे (केवल अभ्यास में, जाँच में नहीं)।",
      ideasLabel: "घर पर बिना स्क्रीन के दो आसान 5-मिनट के सुझाव:",
      ideas: [
        "5 मिनट साथ पढ़ें या बात करें: बारी-बारी से ज़ोर से पढ़ें या कहानी में क्या हुआ, इस पर चर्चा करें।",
        "कागज़ या कार्ड पर 2 या 3 कठिन शब्द या सवाल शांति से, संक्षिप्त और सकारात्मक तरीके से दोहराएँ।"
      ]
    },
    bn: {
      heading: "Family Summary / পরিবারের জন্য সারসংক্ষেপ",
      aboutLabel: "এই সারসংক্ষেপে কী দেখানো হয়েছে: ",
      aboutText: "এতে শ্রেণিকক্ষের সাম্প্রতিক অনুশীলন ও সংক্ষিপ্ত যাচাই দেখানো হয়েছে। এটি শেখার সহায়তার দিকনির্দেশনা, কোনো নম্বর বা তকমা নয়।",
      celebrateLabel: "বাড়িতে প্রচেষ্টাকে কীভাবে উৎসাহিত করবেন: ",
      celebrateText: "চেষ্টা, ধৈর্য এবং সামনে এগিয়ে যাওয়ার প্রতিটি ছোট পদক্ষেপের প্রশংসা করুন।",
      supportsLabel: "অনুশীলনে সহায়ক শেখার উপকরণ: ",
      workedExampleNote: "অনুশীলনের সময় ধাপে ধাপে সমাধান করা উদাহরণ দেখেছে (শুধু অনুশীলনে, যাচাইয়ে নয়)।",
      ideasLabel: "বাড়িতে স্ক্রিন ছাড়া দুটি সহজ ৫ মিনিটের ধারণা:",
      ideas: [
        "৫ মিনিট একসঙ্গে পড়ুন বা গল্প করুন: পালা করে জোরে পড়ুন বা গল্পে কী ঘটেছে তা নিয়ে কথা বলুন।",
        "কাগজ বা কার্ডে ২ বা ৩টি কঠিন শব্দ বা অঙ্ক শান্তভাবে, সংক্ষেপে এবং উৎসাহ দিয়ে অনুশীলন করুন।"
      ]
    },
    ur: {
      headingEn: "Family Summary",
      heading: "خاندان کے لیے خلاصہ",
      aboutLabel: "یہ خلاصہ کیا دکھاتا ہے: ",
      aboutText: "یہ کلاس کی حالیہ مشق اور مختصر جانچ کو دکھاتا ہے۔ یہ سیکھنے میں مدد کے لیے ایک جھلک ہے، کوئی نمبر یا لیبل نہیں۔",
      celebrateLabel: "گھر پر محنت کی حوصلہ افزائی کیسے کریں: ",
      celebrateText: "کوشش، صبر اور آگے بڑھنے کے ہر مستقل قدم کی تعریف کریں۔",
      supportsLabel: "مشق کے دوران مدد دینے والے تعلیمی ذرائع: ",
      workedExampleNote: "مشق کے دوران مرحلہ وار حل شدہ مثالیں دیکھیں (صرف مشق میں، جانچ میں نہیں)۔",
      ideasLabel: "گھر پر اسکرین کے بغیر دو آسان 5 منٹ کے طریقے:",
      ideas: [
        "5 منٹ ساتھ پڑھیں یا بات کریں: باری باری بلند آواز میں پڑھیں یا کہانی میں کیا ہوا اس پر گفتگو کریں۔",
        "کاغذ یا کارڈ پر 2 یا 3 مشکل الفاظ یا سوال سکون سے، مختصر اور حوصلہ افزا انداز میں دہرائیں۔"
      ]
    },
    ne: {
      heading: "Family Summary / परिवारका लागि सारांश",
      aboutLabel: "यो सारांशले के देखाउँछ: ",
      aboutText: "यसमा कक्षाको हालैको अभ्यास र छोटो जाँच देखाइएको छ। यो सहयोगको मार्गदर्शनका लागि झलक हो, अंक वा चिनारी होइन।",
      celebrateLabel: "घरमा प्रयासको प्रशंसा कसरी गर्ने: ",
      celebrateText: "प्रयास, धैर्य र अगाडि बढ्ने हरेक सानो कदमको प्रशंसा गर्नुहोस्।",
      supportsLabel: "अभ्यासमा मद्दत गर्ने अध्ययन साधनहरू: ",
      workedExampleNote: "अभ्यासका बेला चरणबद्ध उदाहरणहरू प्रयोग गरियो (अभ्यासमा मात्र, जाँचमा होइन)।",
      ideasLabel: "घरमा स्क्रिन बिना दुई सजिला ५ मिनेटका उपाय:",
      ideas: [
        "५ मिनेट सँगै पढ्नुहोस् वा कुरा गर्नुहोस्: पालैपालो ठूलो स्वरमा पढ्नुहोस् वा कथामा के भयो चर्चा गर्नुहोस्।",
        "कागज वा कार्डमा २ वा ३ कठिन शब्द वा हिसाब शान्त, छोटो र सकारात्मक ढंगले अभ्यास गर्नुहोस्।"
      ]
    },
    ko: {
      heading: "Family Summary / 가족 요약",
      aboutLabel: "이 요약이 보여 주는 내용: ",
      aboutText: "최근 수업 연습과 짧은 확인 활동을 보여 줍니다. 학습 지원을 돕기 위한 참고 자료이며 성적이나 평가 등급이 아닙니다.",
      celebrateLabel: "가정에서 노력을 응원하는 방법: ",
      celebrateText: "시도하는 마음, 끈기, 그리고 꾸준히 나아가는 한 걸음 한 걸음을 칭찬해 주세요.",
      supportsLabel: "연습에 도움이 된 학습 지원 도구: ",
      workedExampleNote: "연습 중 단계별 풀이 예시를 활용했습니다(연습 전용이며 확인 평가에서는 제공되지 않습니다).",
      ideasLabel: "가정에서 화면 없이 할 수 있는 간단한 5분 활동 두 가지:",
      ideas: [
        "5분 동안 함께 읽거나 이야기하기: 번갈아 소리 내어 읽거나 이야기에서 일어난 일을 나누어 보세요.",
        "종이나 카드로 어려웠던 낱말이나 계산 2~3개를 차분하고 짧게, 긍정적인 분위기에서 연습해 보세요."
      ]
    },
    tl: {
      heading: "Family Summary / Buod para sa pamilya",
      aboutLabel: "Ano ang ipinapakita ng buod na ito: ",
      aboutText: "Ipinapakita nito ang kamakailang pagsasanay sa klase at maiikling pagsusuri. Gabay ito sa pagsuporta sa pagkatuto, hindi marka o tatak.",
      celebrateLabel: "Paano ipagdiwang ang pagsisikap sa bahay: ",
      celebrateText: "Purihin ang pagsubok, pagtitiyaga, at bawat matatag na hakbang pasulong.",
      supportsLabel: "Mga tulong sa pag-aaral na ginamit sa pagsasanay: ",
      workedExampleNote: "Gumamit ng sunod-sunod na halimbawa sa pagsasanay (para sa pagsasanay lang, hindi sa pagsusuri).",
      ideasLabel: "Dalawang simpleng 5-minutong gawain sa bahay na walang screen:",
      ideas: [
        "Magbasa o mag-usap nang magkasama sa loob ng 5 minuto: maghalinhinan sa pagbabasa nang malakas o pag-usapan ang nangyari sa kuwento.",
        "Magsanay nang mahinahon sa 2 o 3 mahirap na salita o bilang sa papel o card nang maikli at masaya."
      ]
    },
  };

  function resolveFamilyLang(model, opts) {
    var raw = (opts && (opts.familyLang || opts.bilingualLang))
      || (model && (model.familyLang || model.bilingualLang))
      || '';
    var code = String(raw == null ? '' : raw).trim().toLowerCase().split(/[-_]/)[0];
    return Object.prototype.hasOwnProperty.call(FAMILY_SUMMARY_COPY, code) ? code : '';
  }

  function collectFamilyStudySupports(model, rows, studentFocus) {
    var seen = Object.create(null);
    var labels = [];
    var hasWorkedExample = false;
    function pushItem(raw) {
      if (!raw) return;
      var txt = (typeof raw === 'string' ? raw : (formatFocusEntry(raw) || choiceText(raw))).trim();
      if (!txt) return;
      if (/worked\s*example/i.test(txt)) hasWorkedExample = true;
      var k = txt.toLowerCase();
      if (seen[k]) return;
      seen[k] = true;
      labels.push(txt);
    }
    function consume(src) {
      if (!src) return;
      if (Array.isArray(src)) { src.forEach(pushItem); return; }
      if (typeof src === 'string') {
        src.split(/[,;]/).forEach(pushItem);
        return;
      }
      pushItem(src);
    }
    if (model && typeof model === 'object') {
      consume(model.familySupports);
      consume(model.supports);
      if (Number(model.workedExamplesUsed) > 0) hasWorkedExample = true;
      if (model.groupUdl && typeof model.groupUdl === 'object') {
        if (Number(model.groupUdl.workedExampleUses) > 0) hasWorkedExample = true;
        if (Array.isArray(model.groupUdl.supportRows)) {
          model.groupUdl.supportRows.forEach(function (r) { if (r && r.label) pushItem(r.label); });
        }
        if (Array.isArray(model.groupUdl.toolRows)) {
          model.groupUdl.toolRows.forEach(function (r) { if (r && r.label) pushItem(r.label); });
        }
      }
    }
    (Array.isArray(studentFocus) ? studentFocus : []).forEach(function (sf) {
      if (sf && typeof sf === 'object') consume(sf.supports);
    });
    (Array.isArray(rows) ? rows : []).forEach(function (r) {
      if (r && typeof r === 'object') consume(r.supports);
    });
    return {
      labels: labels.slice(0, 6),
      hasWorkedExample: hasWorkedExample
    };
  }

  function buildFamilySummaryCalloutXml(langCode, d, contentW, studySupports) {
    var textHp = Math.max(24, d.bodyHp);
    if (!langCode || !Object.prototype.hasOwnProperty.call(FAMILY_SUMMARY_COPY, langCode)) return '';
    var copy = FAMILY_SUMMARY_COPY[langCode];
    var rtl = isRtlLang(langCode);
    var align = rtl ? 'right' : 'left';
    var paras = [];

    if (rtl && copy.headingEn) {
      paras.push(pXml([
        rXml(copy.headingEn, { bold: true, sz: textHp, color: '333333' })
      ], { before: 10, after: 15, align: 'left', keepNext: true }));
    }
    paras.push(pXml([
      rXml(copy.heading, { bold: true, sz: Math.max(textHp, d.headingHp - 2), color: '000000', rtl: rtl })
    ], { before: rtl ? 0 : 15, after: 45, bidi: rtl, align: align, keepNext: true }));

    paras.push(pXml([
      rXml(copy.aboutLabel, { bold: true, sz: textHp, color: '000000', rtl: rtl }),
      rXml(copy.aboutText, { sz: textHp, color: '222222', rtl: rtl })
    ], { before: 15, after: 35, bidi: rtl, align: align, keepLines: true }));

    paras.push(pXml([
      rXml(copy.celebrateLabel, { bold: true, sz: textHp, color: '000000', rtl: rtl }),
      rXml(copy.celebrateText, { sz: textHp, color: '222222', rtl: rtl })
    ], { before: 10, after: 35, bidi: rtl, align: align, keepLines: true }));

    var supLabels = studySupports && Array.isArray(studySupports.labels) ? studySupports.labels.filter(Boolean) : [];
    var hasWorkedEx = !!(studySupports && studySupports.hasWorkedExample);
    if ((supLabels.length || hasWorkedEx) && copy.supportsLabel) {
      var supRuns = [
        rXml(copy.supportsLabel, { bold: true, sz: textHp, color: '000000', rtl: rtl })
      ];
      if (hasWorkedEx && copy.workedExampleNote) {
        supRuns.push(rXml(copy.workedExampleNote, { sz: textHp, color: '222222', rtl: rtl }));
      }
      if (supLabels.length) {
        var joiner = (hasWorkedEx && copy.workedExampleNote) ? '  \u00b7  ' : '';
        supRuns.push(rXml(joiner + supLabels.join(', '), { sz: textHp, color: '222222', rtl: false }));
      }
      paras.push(pXml(supRuns, { before: 10, after: 35, bidi: rtl, align: align, keepLines: true }));
    }

    paras.push(pXml([
      rXml(copy.ideasLabel, { bold: true, sz: textHp, color: '000000', rtl: rtl })
    ], { before: 15, after: 20, bidi: rtl, align: align, keepNext: true }));

    (Array.isArray(copy.ideas) ? copy.ideas : []).forEach(function (idea) {
      var pOpt = rtl
        ? { before: 8, after: 22, bidi: true, align: 'right', indentLeft: 220, hanging: 160, keepLines: true }
        : { before: 8, after: 22, indentLeft: 220, hanging: 160, keepLines: true };
      paras.push(pXml([
        rXml('\u2022  ' + idea, { sz: textHp, color: '222222', rtl: rtl })
      ], pOpt));
    });

    return shadedBoxXml(paras, contentW, d, {
      shade: 'F5F5F5',
      borderSz: 10,
      padV: d.cellPadV + 15,
      padH: d.cellPadH + 25,
      cantSplit: true
    }) + pXml('', { before: 40, after: 20 });
  }

  // 2026-11-29: the averages of a report, each taken within one kind of score. summary.averages comes from Add up
  // results: [{ label, averageText, average, students, results, noScore }], one per measure and unit. A caller that
  // gives summary.avgPercent vouches that it is one kind of score, and it is shown as before. With neither, the rows'
  // percents are grouped by what they measure (measure, else title, else activity) and only averaged within a group;
  // a single group keeps the one-line average. Different kinds of score are never averaged together.
  //   -> { single: '84%' or '', lines: ['Maze: average 12 correct (5 students)', ...] }
  function reportAverages(sum, rows, oneStudent) {
    var countText = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
    if (Array.isArray(sum.averages)) {
      return { single: '', lines: sum.averages.filter(function (a) { return a && typeof a === 'object' && String(a.label || '').trim(); }).map(function (a) {
        var n = oneStudent ? Number(a.results) || 0 : Number(a.students) || 0;
        var has = a.average !== null && a.average !== undefined && a.average !== '' && String(a.averageText || '').trim();
        var line = String(a.label).trim() + ': ' + (has
          ? 'average ' + String(a.averageText).trim() + ' (' + (oneStudent ? countText(n, 'result', 'results') : countText(n, 'student', 'students')) + ')'
          : 'no score to average');
        var none = Number(a.noScore) || 0;
        if (none > 0) line += ' \u00b7 ' + countText(none, 'result', 'results') + ' with no score, not averaged';
        return line;
      }) };
    }
    if (sum.avgPercent != null && sum.avgPercent !== '') {
      return { single: typeof sum.avgPercent === 'number' && Number.isFinite(sum.avgPercent) ? (Math.round(sum.avgPercent) + '%') : String(sum.avgPercent).trim(), lines: [] };
    }
    var groups = Object.create(null), order = [];
    rows.forEach(function (r) {
      var v = Number(r.percent);
      if (r.percent === null || r.percent === undefined || r.percent === '' || !Number.isFinite(v)) return;
      var name = String(r.measure || r.title || r.activity || 'Results').trim() || 'Results';
      var key = name.toLowerCase();
      if (!groups[key]) { groups[key] = { name: name, values: [], learners: Object.create(null) }; order.push(key); }
      groups[key].values.push(v);
      var who = String(r.learner || r.student || r.name || '').trim().toLowerCase();
      if (who) groups[key].learners[who] = true;
    });
    var avgOf = function (g) { return Math.round(g.values.reduce(function (a, b) { return a + b; }, 0) / g.values.length); };
    if (order.length === 1) return { single: avgOf(groups[order[0]]) + '%', lines: [] };
    return { single: '', lines: order.map(function (key) {
      var g = groups[key], n = oneStudent ? g.values.length : Object.keys(g.learners).length || g.values.length;
      return g.name + ': average ' + avgOf(g) + '% (' + (oneStudent ? countText(n, 'result', 'results') : countText(n, 'student', 'students')) + ')';
    }) };
  }

  function buildSingleStudentConferenceDocx(m, o) {
    var d = resolveDensity(o.density || m.density || 'standard');
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var familyLang = resolveFamilyLang(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var generatedDate = String(o.generatedDate || m.generatedDate || formatTodayIso()).trim();
    var conferenceDate = String(o.conferenceDate || m.conferenceDate || generatedDate).trim();
    var teacherName = String(o.teacher || m.teacher || m.examiner || '').trim();
    var dateRangeStr = String(m.dateRange || (m.summary && m.summary.dateRange) || '').trim();
    var notesPrompt = o.notesPrompt !== undefined ? !!o.notesPrompt : (m.notesPrompt !== undefined ? !!m.notesPrompt : true);

    var rawRows = Array.isArray(m.rows) ? m.rows : [];
    var rows = rawRows.filter(function (r) { return r && typeof r === 'object'; });
    var studentFocus = (Array.isArray(m.studentFocus) ? m.studentFocus : []).filter(function (sf) {
      return sf && typeof sf === 'object';
    });
    var primaryFocus = studentFocus[0] || {};
    var studentName = String(
      o.studentName || m.studentName || m.learner || m.student
      || primaryFocus.learner || primaryFocus.student || primaryFocus.name
      || (rows[0] && (rows[0].learner || rows[0].student || rows[0].name))
      || 'Student'
    ).trim() || 'Student';

    var rawTitle = String(o.title || m.title || '').trim();
    var title = (rawTitle && /conference|handout/i.test(rawTitle))
      ? rawTitle
      : (studentName + ' \u2014 Student Progress & Conference Handout');
    var subtitle = String(
      o.subtitle != null ? o.subtitle
        : (m.subtitle != null && String(m.subtitle).trim()
          ? m.subtitle
          : 'Editable summary of progress, helpful supports, and learning goals for parent, family, and IEP/MTSS conferences.')
    ).trim();

    var sum = m.summary && typeof m.summary === 'object' ? m.summary : {};
    var averages = reportAverages(sum, rows, true);
    var avgPctText = averages.single;

    var body = [];

    // Warm Conference Title & Subtitle
    body.push(pXml([rXml(title, { bold: true, sz: Math.max(30, d.titleHp - 2), color: '000000' })], {
      style: 'Title',
      before: 0,
      after: 40,
      keepNext: true
    }));
    if (subtitle) {
      body.push(pXml([rXml(subtitle, { italic: true, sz: d.smallHp, color: '333333' })], {
        style: 'Subtitle',
        before: 0,
        after: 80,
        keepNext: true
      }));
    }

    // Student / Conference Date / Teacher Header Table
    var c1 = Math.round(contentW * 0.38);
    var c2 = Math.round(contentW * 0.28);
    var c3 = contentW - c1 - c2;
    body.push(tableXml([c1, c2, c3], [
      rowXml([
        cellXml(pXml([
          rXml('Student / Code Name: ', { bold: true, sz: d.smallHp }),
          rXml(studentName, { sz: d.smallHp })
        ], { before: 20, after: 30 }), c1, { padV: 35, padH: 35 }),
        cellXml(pXml([
          rXml('Conference Date: ', { bold: true, sz: d.smallHp }),
          rXml(conferenceDate || '____________', { sz: d.smallHp })
        ], { before: 20, after: 30 }), c2, { padV: 35, padH: 35 }),
        cellXml(pXml([
          rXml('Teacher / Specialist: ', { bold: true, sz: d.smallHp }),
          rXml(teacherName || '________________', { sz: d.smallHp })
        ], { before: 20, after: 30 }), c3, { padV: 35, padH: 35 })
      ], { cantSplit: true })
    ], {
      borders: {
        top: 'none',
        left: 'none',
        right: 'none',
        bottom: 'w:val="single" w:sz="12" w:space="0" w:color="000000"',
        insideH: 'none',
        insideV: 'none'
      },
      padV: 35,
      padH: 35
    }));
    body.push(pXml('', { before: 50, after: 20 }));

    // Optional Curated Offline Bilingual Family Conference Summary Callout
    if (familyLang) {
      body.push(buildFamilySummaryCalloutXml(familyLang, d, contentW, collectFamilyStudySupports(m, rows, studentFocus)));
    }

    // Student Overview Summary Box
    var stats = ['Activities Completed: ' + (sum.files != null ? sum.files : rows.length)];
    if (avgPctText) stats.push('Average Score: ' + avgPctText);
    if (Number(sum.noScore) > 0) stats.push('No Score: ' + Number(sum.noScore) + ' (not averaged)');
    if (dateRangeStr) stats.push('Date Range: ' + dateRangeStr);
    var tier = String(m.tier || primaryFocus.tier || '').trim();
    if (tier) stats.push('Support Tier: ' + tier);
    var sumParas = [
      pXml([rXml('Student Snapshot', { bold: true, sz: d.headingHp - 2, color: '000000' })], { before: 15, after: 40, keepNext: true }),
      pXml([rXml(stats.join('    \u00b7    '), { bold: true, sz: d.bodyHp, color: '000000' })], { before: 10, after: 25 })
    ];
    if (averages.lines.length) {
      sumParas.push(pXml([rXml('Averages, each kind of score on its own:', { bold: true, sz: d.smallHp, color: '222222' })], { before: 25, after: 15, keepNext: true }));
      averages.lines.forEach(function (line) {
        sumParas.push(pXml([rXml('\u2022  ' + line, { sz: d.smallHp, color: '222222' })], { before: 10, after: 20, indentLeft: 220, hanging: 160 }));
      });
    }
    var measures = Array.isArray(sum.measures) ? sum.measures : [];
    measures.forEach(function (ms) {
      var line = typeof ms === 'string' ? ms.trim() : formatFocusEntry(ms);
      if (line) {
        sumParas.push(pXml([rXml('\u2022  ' + line, { sz: d.smallHp, color: '222222' })], {
          before: 10,
          after: 20,
          indentLeft: 220,
          hanging: 160
        }));
      }
    });
    body.push(shadedBoxXml(sumParas, contentW, d, {
      shade: 'F3F4F6',
      borderSz: 10,
      padV: d.cellPadV + 15,
      padH: d.cellPadH + 25
    }));

    // Score History Table
    body.push(sectionHeadXml('Score History', 'Recent activities, dates, scores, timing, and supports used.', d, false));
    if (!rows.length) {
      body.push(pXml([rXml('No recorded activity results yet for ' + studentName + '.', { italic: true, sz: d.bodyHp })], { before: 40, after: 80 }));
    } else {
      var hw1 = Math.round(contentW * 0.34);
      var hw2 = Math.round(contentW * 0.16);
      var hw3 = Math.round(contentW * 0.20);
      var hw4 = contentW - hw1 - hw2 - hw3;
      var hWidths = [hw1, hw2, hw3, hw4];
      var hHeads = ['Activity / Check', 'Date', 'Score', 'Time / Supports'];
      var hRows = [
        rowXml(hHeads.map(function (txt, ci) {
          return cellXml(
            pXml([rXml(txt, { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: (ci === 1 || ci === 2) ? 'center' : 'left' }),
            hWidths[ci],
            { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH }
          );
        }), { cantSplit: true, header: true })
      ];
      rows.forEach(function (r) {
        var actTitle = String(r.title || r.activity || '\u2014').trim();
        var actSub = (r.title && r.activity && String(r.title).trim().toLowerCase() !== String(r.activity).trim().toLowerCase())
          ? String(r.activity).trim()
          : '';
        var actParas = [pXml([rXml(actTitle, { bold: !!actSub, sz: d.smallHp })], { before: 15, after: actSub ? 10 : 15 })];
        if (actSub) {
          actParas.push(pXml([rXml(actSub, { italic: true, sz: Math.max(16, d.smallHp - 2), color: '444444' })], { before: 0, after: 15 }));
        }
        var supBits = [];
        if (r.timeText && String(r.timeText).trim()) supBits.push(String(r.timeText).trim());
        if (Array.isArray(r.supports) && r.supports.length) {
          var js = r.supports.map(choiceText).filter(Boolean).join(', ');
          if (js) supBits.push('Supports: ' + js);
        } else if (typeof r.supports === 'string' && r.supports.trim()) {
          supBits.push('Supports: ' + r.supports.trim());
        }
        if (Array.isArray(r.notes) && r.notes.length) {
          var jn = r.notes.map(choiceText).filter(Boolean).join('; ');
          if (jn) supBits.push(jn);
        } else if (typeof r.notes === 'string' && r.notes.trim()) {
          supBits.push(r.notes.trim());
        }
        var supParas = supBits.length
          ? supBits.map(function (ln, li) {
              return pXml([rXml(ln, { sz: Math.max(16, d.smallHp - 1), color: '222222' })], {
                before: li === 0 ? 15 : 5,
                after: li === supBits.length - 1 ? 15 : 10
              });
            })
          : [pXml([rXml('\u2014', { sz: d.smallHp, color: '555555' })], { before: 15, after: 15 })];
        hRows.push(rowXml([
          cellXml(actParas, hWidths[0], { padV: 50, padH: d.cellPadH }),
          cellXml(pXml([rXml(String(r.date || '\u2014').trim(), { sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), hWidths[1], { padV: 50, padH: 50 }),
          cellXml(pXml([rXml(formatReportScore(r), { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), hWidths[2], { padV: 50, padH: 50 }),
          cellXml(supParas, hWidths[3], { padV: 50, padH: d.cellPadH })
        ], { cantSplit: true }));
      });
      body.push(tableXml(hWidths, hRows, {
        borders: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
        padV: 50,
        padH: d.cellPadH
      }));
    }

    // Collect Strengths, Supports Used, Paper Scores, Missed Skills, Goals, Notes
    function collectUniqueList(sources) {
      var seen = Object.create(null);
      var list = [];
      sources.forEach(function (src) {
        if (!src) return;
        var arr = Array.isArray(src) ? src : [src];
        arr.forEach(function (item) {
          var txt = formatFocusEntry(item) || choiceText(item).trim();
          if (!txt) return;
          var key = txt.toLowerCase();
          if (!seen[key]) {
            seen[key] = true;
            list.push(txt);
          }
        });
      });
      return list;
    }

    var rowSupportSources = [];
    rows.forEach(function (r) {
      if (Array.isArray(r.supports)) rowSupportSources.push(r.supports);
      else if (typeof r.supports === 'string' && r.supports.trim()) {
        rowSupportSources.push(r.supports.split(',').map(function (s) { return s.trim(); }));
      }
    });
    var strengths = collectUniqueList([m.strengths, primaryFocus.strengths]);
    var supportsUsed = collectUniqueList([m.supports, primaryFocus.supports].concat(rowSupportSources));
    var missedSkills = collectUniqueList([m.missedSkills, m.missedItems, primaryFocus.missedSkills, primaryFocus.missedItems]);
    var goals = collectUniqueList([m.goals, primaryFocus.goals]);
    var paperScores = collectUniqueList([m.paperScores, primaryFocus.paperScores]);
    var focusNote = String(m.notes || primaryFocus.notes || '').trim();

    // Strengths & Supports Used
    body.push(sectionHeadXml('Strengths & Helpful Supports', 'What is working well and which classroom tools help ' + studentName + ' succeed.', d, false));
    var ssParas = [];
    if (strengths.length) {
      ssParas.push(pXml([rXml('Strengths:', { bold: true, sz: d.bodyHp })], { before: 15, after: 30, keepNext: true }));
      strengths.forEach(function (st) {
        ssParas.push(pXml([rXml('\u2022  ' + st, { sz: d.bodyHp })], { before: 10, after: 25, indentLeft: 240, hanging: 180 }));
      });
    }
    if (supportsUsed.length) {
      ssParas.push(pXml([
        rXml('Supports used:  ', { bold: true, sz: d.bodyHp }),
        rXml(supportsUsed.join(', '), { sz: d.bodyHp })
      ], { before: strengths.length ? 40 : 15, after: 25 }));
    }
    if (paperScores.length) {
      ssParas.push(pXml([
        rXml('Paper & additional checks:  ', { bold: true, sz: d.smallHp }),
        rXml(paperScores.join('; '), { sz: d.smallHp })
      ], { before: 25, after: 20 }));
    }
    if (focusNote) {
      ssParas.push(pXml([
        rXml('Teacher summary:  ', { bold: true, sz: d.smallHp }),
        rXml(focusNote, { sz: d.smallHp })
      ], { before: 25, after: 20 }));
    }
    if (!ssParas.length) {
      ssParas.push(pXml([rXml('Use this conference to highlight strengths and helpful supports for ' + studentName + '.', { italic: true, sz: d.smallHp, color: '444444' })], { before: 15, after: 20 }));
    }
    body.push(shadedBoxXml(ssParas, contentW, d, { shade: 'FFFFFF', borderSz: 8, padV: d.cellPadV + 15, padH: d.cellPadH + 25 }));

    // Missed Skills to Practice
    if (missedSkills.length) {
      body.push(sectionHeadXml('Skills to Practice Next', 'Specific items or skills to review together at school and home.', d, false));
      missedSkills.forEach(function (ms) {
        body.push(pXml([
          rXml('\u2022  ', { bold: true, sz: d.bodyHp }),
          rXml(ms, { sz: d.bodyHp })
        ], { before: 20, after: 30, indentLeft: 260, hanging: 180, keepLines: true }));
      });
    }

    // 2026-12-07: Response to teaching (Dynamic practice files): one line per taught sound, as on the results page.
    var handoutTeaching = teachingLineList(m.teaching || primaryFocus.teaching);
    if (handoutTeaching.length) {
      body.push(sectionHeadXml('Response to teaching', 'What the practice file taught, and how the follow-up items went.', d, false));
      handoutTeaching.forEach(function (line) {
        body.push(pXml([
          rXml('•  ', { bold: true, sz: d.bodyHp }),
          rXml(line, { sz: d.bodyHp })
        ], { before: 20, after: 30, indentLeft: 260, hanging: 180 }));
      });
    }

    // Learning Goals
    if (goals.length) {
      body.push(sectionHeadXml('Learning Goals', 'Current progress targets and next milestones.', d, false));
      goals.forEach(function (g) {
        body.push(pXml([
          rXml('\u2610  ', { sz: d.bodyHp }),
          rXml(g, { sz: d.bodyHp })
        ], { before: 20, after: 35, indentLeft: 260, hanging: 220, keepLines: true }));
      });
    }

    // IEP-Ready RTI / Math / Maze Diagnostics (when present)
    var singleAim = Array.isArray(m.aimlineRules) && m.aimlineRules.length
      ? m.aimlineRules
      : (Array.isArray(primaryFocus.aimlineRules) ? primaryFocus.aimlineRules : []);
    if (singleAim.length) {
      body.push(buildAimlineRulesXml(singleAim, d, contentW, true));
    }
    var singleMath = m.mathFluency || m.mathAnalysis || primaryFocus.mathFluency || primaryFocus.mathAnalysis || null;
    if (singleMath) {
      body.push(buildMathFluencyXml(singleMath, d, contentW));
    }
    var singleMaze = collectMazeCeilings(m.mazeCeilings || primaryFocus.mazeCeilings, rows);
    if (singleMaze.length) {
      body.push(buildMazeCeilingsXml(singleMaze, d, contentW));
    }

    // Parent / Teacher Notes
    if (notesPrompt) {
      body.push(sectionHeadXml('Parent / Teacher Notes', 'Family feedback, questions, celebrations, and agreed next steps.', d, false));
      var notesLines = Math.max(2, Math.min(12, Number(o.notesLines != null ? o.notesLines : (m.notesLines != null ? m.notesLines : 5)) || 5));
      for (var ni = 0; ni < notesLines; ni++) {
        body.push(writingLineXml(d, { height: Math.max(300, d.writeLineHeight), after: 45 }));
      }
    }

    body.push(creditsFooterXml(resolveCredits(m, o), d));
    var filename = ensureDocxFilename(o.filename, slug(studentName, 'student') + '-conference-handout');
    return packageDocx(body.join('\n'), d, filename, o, null, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // 2026-12-07: the "Response to teaching" lines of a report model: plain text, at most 40 lines of 600 characters.
  // (Round 4: it was 16 lines of 400. Each taught sound now has a before-and-after line, and the help counts and
  // their notes follow. The results page sends at most 40 and keeps the disclaimer as the last one.)
  function teachingLineList(value) {
    return (Array.isArray(value) ? value : []).map(function (line) {
      return (typeof line === 'string' ? line : '').replace(/\s+/g, ' ').trim().slice(0, 600);
    }).filter(Boolean).slice(0, 40);
  }

  var RTI_ALERT_DISPLAY = {
    ok: 'On pace',
    warning: 'Review pace',
    critical: 'Consider adjustment',
    insufficient: 'More scores needed'
  };

  function rtiAlertText(alert) {
    var k = String(alert || '').trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(RTI_ALERT_DISPLAY, k) ? RTI_ALERT_DISPLAY[k] : (k || 'Not evaluated');
  }

  function formatRuleCell(ruleObj) {
    if (!ruleObj || typeof ruleObj !== 'object') return '\u2014';
    var status = rtiAlertText(ruleObj.alert);
    var detail = String(ruleObj.detail || '').trim();
    return detail ? (status + ' (' + detail + ')') : status;
  }

  function buildAimlineRulesXml(entries, d, contentW, singleStudent) {
    var list = (Array.isArray(entries) ? entries : []).filter(function (item) {
      return item && typeof item === 'object' && (item.rules || item.four_point || item.median_3 || item.trend_line);
    });
    if (!list.length) return '';
    var out = [];
    out.push(sectionHeadXml(
      'RTI Aimline Decision Rules',
      'Decision aid, not a determination \u2014 review alongside student work, attendance, and instructional fidelity.',
      d,
      false
    ));

    var colWidths = singleStudent
      ? [Math.round(contentW * 0.25), Math.round(contentW * 0.25), Math.round(contentW * 0.25), contentW - Math.round(contentW * 0.25) * 3]
      : [Math.round(contentW * 0.14), Math.round(contentW * 0.20), Math.round(contentW * 0.22), Math.round(contentW * 0.22), contentW - Math.round(contentW * 0.14) - Math.round(contentW * 0.20) - Math.round(contentW * 0.22) * 2];
    var headers = singleStudent
      ? ['Measure & Goal', '4-Point Rule', 'Median of 3', 'OLS Trend-Line ROI']
      : ['Student', 'Measure & Goal', '4-Point Rule', 'Median of 3', 'OLS Trend-Line ROI'];

    var rowsXml = [
      rowXml(headers.map(function (h, ci) {
        return cellXml(
          pXml([rXml(h, { bold: true, sz: d.smallHp })], { before: 15, after: 15 }),
          colWidths[ci],
          { shade: 'EFEFEF', vAlign: 'center', padV: 45, padH: 70 }
        );
      }), { cantSplit: true, header: true })
    ];

    list.forEach(function (entry) {
      var rules = entry.rules && typeof entry.rules === 'object' ? entry.rules : entry;
      var learner = String(entry.learner || entry.student || '').trim() || 'Student';
      var measure = String(entry.measure || entry.series || 'Progress Measure').trim();
      var goalStr = entry.goalText
        ? String(entry.goalText).trim()
        : (rules.goal != null ? ('Goal: ' + rules.goal + (rules.targetDate ? (' by ' + rules.targetDate) : '')) : '');
      var measParas = [pXml([rXml(measure, { bold: true, sz: d.smallHp })], { before: 15, after: goalStr ? 10 : 15 })];
      if (goalStr) {
        measParas.push(pXml([rXml(goalStr, { italic: true, sz: Math.max(16, d.smallHp - 2), color: '333333' })], { before: 0, after: 15 }));
      }
      var cFour = formatRuleCell(rules.four_point);
      var cMed = formatRuleCell(rules.median_3);
      var cTrend = formatRuleCell(rules.trend_line);

      var cells = [];
      if (!singleStudent) {
        cells.push(cellXml(pXml([rXml(learner, { bold: true, sz: d.smallHp })], { before: 15, after: 15 }), colWidths[0], { padV: 45, padH: 70 }));
      }
      var off = singleStudent ? 0 : 1;
      cells.push(cellXml(measParas, colWidths[off], { padV: 45, padH: 70 }));
      cells.push(cellXml(pXml([rXml(cFour, { sz: Math.max(16, d.smallHp - 1) })], { before: 15, after: 15 }), colWidths[off + 1], { padV: 45, padH: 70 }));
      cells.push(cellXml(pXml([rXml(cMed, { sz: Math.max(16, d.smallHp - 1) })], { before: 15, after: 15 }), colWidths[off + 2], { padV: 45, padH: 70 }));
      cells.push(cellXml(pXml([rXml(cTrend, { sz: Math.max(16, d.smallHp - 1) })], { before: 15, after: 15 }), colWidths[off + 3], { padV: 45, padH: 70 }));
      rowsXml.push(rowXml(cells, { cantSplit: true }));
    });

    out.push(tableXml(colWidths, rowsXml, {
      borders: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
      padV: 45,
      padH: 70
    }));
    out.push(pXml([
      rXml('Note: ', { bold: true, sz: Math.max(16, d.smallHp - 1), color: '333333' }),
      rXml('Decision aid, not a determination. Aimline decision rules flag patterns for team discussion only.', { italic: true, sz: Math.max(16, d.smallHp - 1), color: '333333' })
    ], { before: 45, after: 60 }));
    return out.join('');
  }

  function buildMtssMovementXml(mtssData, d, contentW) {
    if (!mtssData || typeof mtssData !== 'object') return '';
    var students = Array.isArray(mtssData.students) ? mtssData.students : [];
    var multiStudents = students.filter(function (st) {
      return st && typeof st === 'object' && (
        (st.firstWindowTier != null && st.latestWindowTier != null)
        || (st.movement && st.movement !== 'single_window')
      );
    });
    var ms = mtssData.movementSummary && typeof mtssData.movementSummary === 'object'
      ? mtssData.movementSummary
      : {
          improved: multiStudents.filter(function (s) { return s.movement === 'less_intensive' || s.movement === 'improved'; }).length,
          steady: multiStudents.filter(function (s) { return s.movement === 'same' || s.movement === 'steady'; }).length,
          intensified: multiStudents.filter(function (s) { return s.movement === 'more_intensive' || s.movement === 'intensified'; }).length,
          singleWindow: students.length - multiStudents.length,
          multiWindow: multiStudents.length
        };
    if (!(ms.multiWindow > 0 || multiStudents.length > 0)) return '';

    var out = [];
    out.push(sectionHeadXml(
      'Window-over-Window MTSS Tier Movement',
      'Local group tier movement from first recorded screening window to latest window (discussion aid, not a diagnostic placement).',
      d,
      false
    ));

    var sumBits = [
      'Improved (less intensive): ' + (Number(ms.improved) || 0),
      'Steady: ' + (Number(ms.steady) || 0),
      'Intensified (more intensive): ' + (Number(ms.intensified) || 0)
    ];
    if (Number(ms.singleWindow) > 0) sumBits.push('Single-window only: ' + Number(ms.singleWindow));
    out.push(shadedBoxXml(
      [pXml([rXml(sumBits.join('    \u00b7    '), { bold: true, sz: d.smallHp, color: '000000' })], { before: 15, after: 15 })],
      contentW,
      d,
      { shade: 'F3F4F6', borderSz: 8, padV: 55, padH: 90 }
    ));
    out.push(pXml('', { before: 40, after: 10 }));

    if (multiStudents.length) {
      var w1 = Math.round(contentW * 0.22);
      var w2 = Math.round(contentW * 0.18);
      var w3 = Math.round(contentW * 0.18);
      var w4 = Math.round(contentW * 0.18);
      var w5 = contentW - w1 - w2 - w3 - w4;
      var colWidths = [w1, w2, w3, w4, w5];
      var heads = ['Student', 'First Window', 'Latest Window', 'Movement', 'Next Focus'];
      var tRows = [
        rowXml(heads.map(function (h, ci) {
          return cellXml(
            pXml([rXml(h, { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: (ci >= 1 && ci <= 3) ? 'center' : 'left' }),
            colWidths[ci],
            { shade: 'EFEFEF', vAlign: 'center', padV: 45, padH: 65 }
          );
        }), { cantSplit: true, header: true })
      ];

      multiStudents.forEach(function (st) {
        var code = String(st.studentCode || st.learner || st.name || 'Student').trim();
        var firstTxt = (st.firstWindowTier != null ? ('Tier ' + st.firstWindowTier) : '\u2014')
          + (st.firstWindowDate ? (' (' + st.firstWindowDate + ')') : '');
        var latestTxt = (st.latestWindowTier != null ? ('Tier ' + st.latestWindowTier) : '\u2014')
          + (st.latestWindowDate ? (' (' + st.latestWindowDate + ')') : '');
        var moveRaw = String(st.movement || '').toLowerCase();
        var moveTxt = (moveRaw === 'less_intensive' || moveRaw === 'improved') ? 'Improved'
          : ((moveRaw === 'more_intensive' || moveRaw === 'intensified') ? 'Intensified' : 'Steady');
        var focusTxt = Array.isArray(st.nextFocus) && st.nextFocus.length
          ? st.nextFocus.slice(0, 2).join(', ')
          : (Array.isArray(st.reasons) && st.reasons.length ? String(st.reasons[0]) : '\u2014');

        tRows.push(rowXml([
          cellXml(pXml([rXml(code, { bold: true, sz: d.smallHp })], { before: 15, after: 15 }), colWidths[0], { padV: 45, padH: 65 }),
          cellXml(pXml([rXml(firstTxt, { sz: Math.max(16, d.smallHp - 1) })], { before: 15, after: 15, align: 'center' }), colWidths[1], { padV: 45, padH: 50 }),
          cellXml(pXml([rXml(latestTxt, { sz: Math.max(16, d.smallHp - 1) })], { before: 15, after: 15, align: 'center' }), colWidths[2], { padV: 45, padH: 50 }),
          cellXml(pXml([rXml(moveTxt, { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), colWidths[3], { padV: 45, padH: 50 }),
          cellXml(pXml([rXml(focusTxt, { sz: Math.max(16, d.smallHp - 1) })], { before: 15, after: 15 }), colWidths[4], { padV: 45, padH: 65 })
        ], { cantSplit: true }));
      });

      out.push(tableXml(colWidths, tRows, {
        borders: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
        padV: 45,
        padH: 65
      }));
    }
    return out.join('');
  }

  function buildMathFluencyXml(mathData, d, contentW) {
    if (!mathData || typeof mathData !== 'object') return '';
    var hasData = !!(mathData.hasMathChecks || Number(mathData.totalAttempted) > 0 || Number(mathData.skips) > 0
      || (Array.isArray(mathData.slowAccurateFacts) && mathData.slowAccurateFacts.length)
      || (Array.isArray(mathData.inaccurateFacts) && mathData.inaccurateFacts.length));
    if (!hasData) return '';

    var out = [];
    out.push(sectionHeadXml(
      'Math Fluency Error Taxonomy & Automaticity (>6000ms)',
      'Operation-level errors, skip-rate caution, and accurate-but-slow facts (>6000ms) to guide targeted fact practice.',
      d,
      false
    ));

    var opErr = mathData.opErrors && typeof mathData.opErrors === 'object' ? mathData.opErrors : {};
    var opAtt = mathData.opAttempted && typeof mathData.opAttempted === 'object' ? mathData.opAttempted : {};
    var ops = [
      ['Addition', Number(opErr.add) || 0, Number(opAtt.add) || 0],
      ['Subtraction', Number(opErr.sub) || 0, Number(opAtt.sub) || 0],
      ['Multiplication', Number(opErr.mul) || 0, Number(opAtt.mul) || 0],
      ['Division', Number(opErr.div) || 0, Number(opAtt.div) || 0]
    ];
    var colW = equalColWidths(contentW, 4);
    var opRows = [
      rowXml(ops.map(function (row, ci) {
        return cellXml(
          pXml([rXml(row[0], { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }),
          colW[ci],
          { shade: 'EFEFEF', vAlign: 'center', padV: 40, padH: 50 }
        );
      }), { cantSplit: true, header: true }),
      rowXml(ops.map(function (row, ci) {
        var txt = row[1] + (row[1] === 1 ? ' error' : ' errors') + (row[2] > 0 ? (' / ' + row[2] + ' tried') : '');
        return cellXml(
          pXml([rXml(txt, { sz: d.smallHp })], { before: 15, after: 15, align: 'center' }),
          colW[ci],
          { vAlign: 'center', padV: 45, padH: 50 }
        );
      }), { cantSplit: true })
    ];
    out.push(tableXml(colW, opRows, {
      borders: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
      padV: 40,
      padH: 50
    }));

    var detailParas = [];
    var q = mathData.quadrants && typeof mathData.quadrants === 'object' ? mathData.quadrants : null;
    if (q) {
      detailParas.push(pXml([
        rXml('Response Breakdown:  ', { bold: true, sz: d.smallHp }),
        rXml('Fluent (<=6s): ' + (Number(q.accurateFluent) || 0)
          + '  \u00b7  Accurate but Slow (>6000ms): ' + (Number(q.accurateSlow) || 0)
          + '  \u00b7  Inaccurate: ' + (Number(q.inaccurate) || 0)
          + '  \u00b7  Skipped: ' + (Number(q.skipped) || 0), { sz: d.smallHp })
      ], { before: 20, after: 25 }));
    }
    var skips = Number(mathData.skips) || 0;
    if (mathData.skipFrustration || skips > 3) {
      var skipMsg = String(mathData.skipFlagMessage || (skips + ' problems skipped \u2014 may indicate frustration or uncertainty')).trim();
      detailParas.push(pXml([
        rXml('Skip-Rate Caution:  ', { bold: true, sz: d.smallHp }),
        rXml(skipMsg, { sz: d.smallHp })
      ], { before: 15, after: 25 }));
    }
    var slowFacts = Array.isArray(mathData.slowAccurateFacts) ? mathData.slowAccurateFacts : [];
    if (slowFacts.length) {
      var slowStr = slowFacts.slice(0, 12).map(function (f) {
        if (typeof f === 'string') return f;
        var secs = Number(f.timeMs) > 0 ? (' (' + (Number(f.timeMs) / 1000).toFixed(1) + 's)') : '';
        return String(f.text || f.key || '') + secs;
      }).filter(Boolean).join(', ');
      detailParas.push(pXml([
        rXml('Accurate but Slow (>6000ms \u2014 build automaticity):  ', { bold: true, sz: d.smallHp }),
        rXml(slowStr, { sz: d.smallHp })
      ], { before: 15, after: 25 }));
    }
    var pracFacts = Array.isArray(mathData.practiceFacts) ? mathData.practiceFacts : [];
    if (pracFacts.length) {
      detailParas.push(pXml([
        rXml('Targeted Fact Practice Queue:  ', { bold: true, sz: d.smallHp }),
        rXml(pracFacts.slice(0, 12).join(', '), { sz: d.smallHp })
      ], { before: 15, after: 20 }));
    }
    if (detailParas.length) {
      out.push(pXml('', { before: 30, after: 10 }));
      out.push(shadedBoxXml(detailParas, contentW, d, { shade: 'FFFFFF', borderSz: 8, padV: 55, padH: 90 }));
    }
    return out.join('');
  }

  function collectMazeCeilings(explicitList, rows) {
    var out = [];
    var seen = Object.create(null);
    var pushOne = function (entry) {
      if (!entry || typeof entry !== 'object') return;
      var learner = String(entry.learner || entry.student || '').trim();
      var title = String(entry.title || entry.probe || 'CBM-Maze Reading').trim();
      var date = String(entry.date || '').trim();
      var ceilingItem = entry.ceilingItem != null ? Number(entry.ceilingItem) : (entry.mazeCeiling && entry.mazeCeiling.ceilingItem != null ? Number(entry.mazeCeiling.ceilingItem) : null);
      var key = [learner, title, date, ceilingItem].join('|');
      if (seen[key]) return;
      seen[key] = true;
      out.push({
        learner: learner,
        title: title,
        date: date,
        ceilingItem: Number.isFinite(ceilingItem) ? ceilingItem : null,
        note: String(entry.note || '3 consecutive errors on CBM-Maze items \u2014 consider reviewing reading level or discontinuing; the score is as counted.').trim()
      });
    };
    (Array.isArray(explicitList) ? explicitList : []).forEach(pushOne);
    (Array.isArray(rows) ? rows : []).forEach(function (r) {
      if (!r || typeof r !== 'object') return;
      var hasFlag = (Array.isArray(r.flags) && r.flags.indexOf('three_consecutive_errors') >= 0)
        || !!(r.mazeCeiling && (r.mazeCeiling.reached || r.mazeCeiling.ceilingItem != null))
        || r.ceilingItem != null;
      if (hasFlag) {
        pushOne({
          learner: r.learner || r.student || r.name || '',
          title: r.title || r.activity || 'CBM-Maze Reading',
          date: r.date || '',
          ceilingItem: r.ceilingItem != null ? r.ceilingItem : (r.mazeCeiling ? r.mazeCeiling.ceilingItem : null)
        });
      }
    });
    return out;
  }

  function buildMazeCeilingsXml(ceilings, d, contentW) {
    if (!Array.isArray(ceilings) || !ceilings.length) return '';
    var out = [];
    out.push(sectionHeadXml(
      'CBM-Maze 3-Error Ceiling Cautions',
      'Discontinue caution note only; scores remain as counted.',
      d,
      false
    ));
    var paras = ceilings.map(function (c) {
      var head = (c.learner ? (c.learner + ' \u2014 ') : '') + c.title + (c.date ? (' (' + c.date + ')') : '');
      var itemTxt = c.ceilingItem != null ? ('Reached at item ' + c.ceilingItem + ' (three_consecutive_errors). ') : '3 consecutive errors flagged (three_consecutive_errors). ';
      return pXml([
        rXml('\u2022  ' + head + ': ', { bold: true, sz: d.smallHp }),
        rXml(itemTxt + c.note, { sz: d.smallHp })
      ], { before: 15, after: 25, indentLeft: 220, hanging: 160 });
    });
    out.push(shadedBoxXml(paras, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 55, padH: 90 }));
    return out.join('');
  }

  function buildProgressReportDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    if (o.singleStudent === true || m.singleStudent === true) {
      return buildSingleStudentConferenceDocx(m, o);
    }
    var d = resolveDensity(o.density || m.density || 'compact');
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var familyLang = resolveFamilyLang(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var title = String(o.title || m.title || 'Class & Student Progress Report').trim() || 'Class & Student Progress Report';
    var generatedDate = String(o.generatedDate || m.generatedDate || formatTodayIso()).trim();
    var dateRangeStr = String(m.dateRange || (m.summary && m.summary.dateRange) || '').trim();
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || '')).trim();
    var notesPrompt = o.notesPrompt !== undefined ? !!o.notesPrompt : (m.notesPrompt !== undefined ? !!m.notesPrompt : true);

    var rawRows = Array.isArray(m.rows) ? m.rows : [];
    var rows = rawRows.filter(function (r) { return r && typeof r === 'object'; });
    var studentFocus = (Array.isArray(m.studentFocus) ? m.studentFocus : []).filter(function (sf) {
      return sf && typeof sf === 'object' && String(sf.learner || sf.student || sf.name || '').trim();
    });

    // Compute overview metrics with automatic fallbacks
    var sum = m.summary && typeof m.summary === 'object' ? m.summary : {};
    var uniqueLearners = Object.create(null);
    rows.forEach(function (r) {
      var l = String(r.learner || r.student || r.name || '').trim().toLowerCase();
      if (l) uniqueLearners[l] = true;
    });
    studentFocus.forEach(function (sf) {
      var l = String(sf.learner || sf.student || sf.name || '').trim().toLowerCase();
      if (l) uniqueLearners[l] = true;
    });
    var studentCount = sum.students != null && Number.isFinite(Number(sum.students))
      ? Number(sum.students)
      : Object.keys(uniqueLearners).length;
    var fileCount = sum.files != null && Number.isFinite(Number(sum.files))
      ? Number(sum.files)
      : (sum.results != null && Number.isFinite(Number(sum.results)) ? Number(sum.results) : rows.length);
    var averages = reportAverages(sum, rows, false);
    var avgPctText = averages.single;

    var body = [];

    // Report Header
    body.push(pXml([rXml(title, { bold: true, sz: Math.max(30, d.titleHp), color: '000000' })], {
      style: 'Title',
      before: 0,
      after: 40,
      keepNext: true
    }));

    var headerMeta = ['Generated: ' + generatedDate];
    if (dateRangeStr) headerMeta.push('Date range: ' + dateRangeStr);
    if (subtitle) headerMeta.push(subtitle);
    body.push(pXml([rXml(headerMeta.join('  \u00b7  '), { sz: d.smallHp, color: '333333' })], {
      before: 0,
      after: 30,
      keepNext: true
    }));
    body.push(pXml([rXml('Student code names only \u2014 editable report for IEP, MTSS, and family conferences.', { italic: true, sz: Math.max(16, d.smallHp - 1), color: '444444' })], {
      before: 0,
      after: 120,
      borders: { bottom: 'w:val="single" w:sz="12" w:space="4" w:color="000000"' }
    }));

    // Optional Curated Offline Bilingual Family Conference Summary Callout
    if (familyLang) {
      body.push(buildFamilySummaryCalloutXml(familyLang, d, contentW, collectFamilyStudySupports(m, rows, studentFocus)));
    }

    // Class Overview Summary Box
    var overviewStats = [
      'Students: ' + studentCount,
      'Results / Files: ' + fileCount
    ];
    if (avgPctText) overviewStats.push('Class Average: ' + avgPctText);
    if (Number(sum.noScore) > 0) overviewStats.push('No Score: ' + Number(sum.noScore) + ' (not averaged)');
    if (sum.paperCount != null && Number(sum.paperCount) > 0) overviewStats.push('Paper Scores: ' + Number(sum.paperCount));

    var sumParas = [
      pXml([rXml('Class Overview', { bold: true, sz: d.headingHp - 2, color: '000000' })], { before: 15, after: 45, keepNext: true }),
      pXml([rXml(overviewStats.join('    \u00b7    '), { bold: true, sz: d.bodyHp, color: '000000' })], { before: 10, after: 35 })
    ];
    if (averages.lines.length) {
      sumParas.push(pXml([rXml('Class averages, each kind of score on its own' + (Array.isArray(sum.averages) ? ' (each student\u2019s latest result)' : '') + ':', { bold: true, sz: d.smallHp, color: '222222' })], { before: 35, after: 20, keepNext: true }));
      averages.lines.forEach(function (line) {
        sumParas.push(pXml([rXml('\u2022  ' + line, { sz: d.smallHp, color: '222222' })], { before: 10, after: 20, indentLeft: 220, hanging: 160 }));
      });
    }

    var measures = Array.isArray(sum.measures) ? sum.measures : [];
    if (measures.length) {
      sumParas.push(pXml([rXml('Measures Included:', { bold: true, sz: d.smallHp, color: '222222' })], { before: 35, after: 20, keepNext: true }));
      measures.forEach(function (ms) {
        var line = '';
        if (typeof ms === 'string') {
          line = ms.trim();
        } else if (ms && typeof ms === 'object') {
          var mName = String(ms.label || ms.name || ms.measure || '').trim();
          var mBits = [];
          if (ms.median != null && ms.median !== '') mBits.push('median ' + ms.median + (ms.unit ? ' ' + ms.unit : ''));
          if (ms.count != null && ms.count !== '') mBits.push(ms.count + ' students');
          if (ms.summary) mBits.push(String(ms.summary).trim());
          line = mName + (mBits.length ? ' \u2014 ' + mBits.join(' \u00b7 ') : '');
        }
        if (line) {
          sumParas.push(pXml([rXml('\u2022  ' + line, { sz: d.smallHp, color: '222222' })], {
            before: 10,
            after: 20,
            indentLeft: 220,
            hanging: 160
          }));
        }
      });
    }

    body.push(shadedBoxXml(sumParas, contentW, d, {
      shade: 'F3F4F6',
      borderSz: 10,
      padV: d.cellPadV + 20,
      padH: d.cellPadH + 30
    }));

    // Optional Whole-Class UDL Pathways, Scaffolds & Worked Examples Summary
    var gUdl = m.groupUdl && typeof m.groupUdl === 'object' ? m.groupUdl : null;
    if (gUdl) {
      var udlSupports = Array.isArray(gUdl.supportRows) ? gUdl.supportRows : [];
      var udlTools = Array.isArray(gUdl.toolRows) ? gUdl.toolRows : [];
      var udlPathways = Array.isArray(gUdl.pathwayRows) ? gUdl.pathwayRows : [];
      var udlUntimed = Number(gUdl.untimedStudents) || 0;
      var udlWorkedViews = Number(gUdl.workedExampleUses) || 0;
      var udlSwitch = Number(gUdl.switchStudents) || 0;
      if (udlSupports.length || udlTools.length || udlPathways.length || udlUntimed > 0) {
        var stuWord = function (n) { return n + ' ' + (n === 1 ? 'student' : 'students'); };
        var udlParas = [
          pXml([rXml('UDL Pathways, Scaffolds & Worked Examples (Whole Class)', { bold: true, sz: d.headingHp - 2, color: '000000' })], { before: 15, after: 40, keepNext: true })
        ];
        if (udlSupports.length || udlTools.length || udlUntimed > 0) {
          udlParas.push(pXml([rXml('Reading tools, scaffolds and accommodations:', { bold: true, sz: d.smallHp, color: '222222' })], { before: 20, after: 15, keepNext: true }));
          udlSupports.forEach(function (r) {
            if (!r || !r.label) return;
            var isWorked = r.label === 'Worked examples';
            var suffix = (isWorked && udlWorkedViews > 0) ? (' (' + udlWorkedViews + ' ' + (udlWorkedViews === 1 ? 'view' : 'views') + ')') : '';
            udlParas.push(pXml([rXml('\u2022  ' + r.label + ': ' + stuWord(Number(r.count) || 0) + suffix, { sz: d.smallHp, color: '222222' })], {
              before: 10, after: 20, indentLeft: 220, hanging: 160
            }));
          });
          udlTools.slice(0, 8).forEach(function (r) {
            if (!r || !r.label) return;
            udlParas.push(pXml([rXml('\u2022  Reading tool (' + r.label + '): ' + stuWord(Number(r.count) || 0), { sz: d.smallHp, color: '222222' })], {
              before: 10, after: 20, indentLeft: 220, hanging: 160
            }));
          });
          if (udlUntimed > 0) {
            udlParas.push(pXml([rXml('\u2022  Untimed check accommodation: ' + stuWord(udlUntimed), { sz: d.smallHp, color: '222222' })], {
              before: 10, after: 20, indentLeft: 220, hanging: 160
            }));
          }
        }
        if (udlPathways.length) {
          var pTotal = Number(gUdl.pathwayStudents) || 0;
          udlParas.push(pXml([rXml('UDL Choice Board pathways' + (pTotal > 0 ? (' (' + stuWord(pTotal) + ')') : '') + ':', { bold: true, sz: d.smallHp, color: '222222' })], { before: 25, after: 15, keepNext: true }));
          udlPathways.forEach(function (r) {
            if (!r || !r.label) return;
            udlParas.push(pXml([rXml('\u2022  ' + r.label + ': ' + stuWord(Number(r.count) || 0), { sz: d.smallHp, color: '222222' })], {
              before: 10, after: 20, indentLeft: 220, hanging: 160
            }));
          });
          if (udlSwitch > 0) {
            udlParas.push(pXml([rXml('\u2022  Tried more than one pathway before finishing: ' + stuWord(udlSwitch), { sz: d.smallHp, color: '222222' })], {
              before: 10, after: 20, indentLeft: 220, hanging: 160
            }));
          }
        }
        udlParas.push(pXml([rXml('Counts show unique students in this report. Supports are noted for instructional planning, never penalized.', { italic: true, sz: Math.max(16, d.smallHp - 1), color: '444444' })], { before: 25, after: 10 }));
        body.push(pXml('', { before: 40, after: 20 }));
        body.push(shadedBoxXml(udlParas, contentW, d, {
          shade: 'F9FAFB',
          borderSz: 8,
          padV: d.cellPadV + 15,
          padH: d.cellPadH + 25,
          cantSplit: true
        }));
      }
    }

    // Student Results Table
    body.push(sectionHeadXml('Student Results', 'Summary of student sessions, scores, timing, and supports.', d, false));
    if (!rows.length) {
      body.push(pXml([rXml('No student result rows were included in this report.', { italic: true, sz: d.bodyHp })], { before: 40, after: 80 }));
    } else {
      var w1 = Math.round(contentW * 0.18);
      var w2 = Math.round(contentW * 0.27);
      var w3 = Math.round(contentW * 0.13);
      var w4 = Math.round(contentW * 0.16);
      var w5 = contentW - w1 - w2 - w3 - w4;
      var colWidths = [w1, w2, w3, w4, w5];
      var colHeads = ['Student', 'Activity / File', 'Date', 'Score', 'Time / Supports'];
      var tblRows = [
        rowXml(colHeads.map(function (txt, ci) {
          return cellXml(
            pXml([rXml(txt, { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: (ci === 2 || ci === 3) ? 'center' : 'left' }),
            colWidths[ci],
            { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH }
          );
        }), { cantSplit: true, header: true })
      ];

      rows.forEach(function (r) {
        var learner = String(r.learner || r.student || r.name || 'Student').trim();
        var actTitle = String(r.title || r.activity || '\u2014').trim();
        var actSub = (r.title && r.activity && String(r.title).trim().toLowerCase() !== String(r.activity).trim().toLowerCase())
          ? String(r.activity).trim()
          : '';
        var dateTxt = String(r.date || '\u2014').trim();
        var scoreTxt = formatReportScore(r);

        var actParas = [pXml([rXml(actTitle, { bold: !!actSub, sz: d.smallHp })], { before: 15, after: actSub ? 10 : 15 })];
        if (actSub) {
          actParas.push(pXml([rXml(actSub, { italic: true, sz: Math.max(16, d.smallHp - 2), color: '444444' })], { before: 0, after: 15 }));
        }

        var supBits = [];
        if (r.timeText && String(r.timeText).trim()) supBits.push(String(r.timeText).trim());
        if (Array.isArray(r.supports) && r.supports.length) {
          var joinedSup = r.supports.map(choiceText).filter(Boolean).join(', ');
          if (joinedSup) supBits.push('Supports: ' + joinedSup);
        } else if (typeof r.supports === 'string' && r.supports.trim()) {
          supBits.push('Supports: ' + r.supports.trim());
        }
        if (Array.isArray(r.notes) && r.notes.length) {
          var joinedNotes = r.notes.map(choiceText).filter(Boolean).join('; ');
          if (joinedNotes) supBits.push(joinedNotes);
        } else if (typeof r.notes === 'string' && r.notes.trim()) {
          supBits.push(r.notes.trim());
        }

        var supParas = supBits.length
          ? supBits.map(function (line, li) {
              return pXml([rXml(line, { sz: Math.max(16, d.smallHp - 1), color: '222222' })], {
                before: li === 0 ? 15 : 5,
                after: li === supBits.length - 1 ? 15 : 10
              });
            })
          : [pXml([rXml('\u2014', { sz: d.smallHp, color: '555555' })], { before: 15, after: 15 })];

        tblRows.push(rowXml([
          cellXml(pXml([rXml(learner, { bold: true, sz: d.smallHp })], { before: 15, after: 15 }), colWidths[0], { padV: 50, padH: d.cellPadH }),
          cellXml(actParas, colWidths[1], { padV: 50, padH: d.cellPadH }),
          cellXml(pXml([rXml(dateTxt, { sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), colWidths[2], { padV: 50, padH: 50 }),
          cellXml(pXml([rXml(scoreTxt, { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), colWidths[3], { padV: 50, padH: 50 }),
          cellXml(supParas, colWidths[4], { padV: 50, padH: d.cellPadH })
        ], { cantSplit: true }));
      });

      body.push(tableXml(colWidths, tblRows, {
        borders: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
        padV: 50,
        padH: d.cellPadH
      }));
    }

    // Optional Per-Student Focus & Goals Section
    if (studentFocus.length) {
      body.push(sectionHeadXml('Student Focus & Goals', 'Missed items to reteach, progress goals, and paper scores by student.', d, false));
      studentFocus.forEach(function (sf) {
        var name = String(sf.learner || sf.student || sf.name || 'Student').trim();
        var tier = String(sf.tier || '').trim();
        var cardParas = [
          pXml([
            rXml(name, { bold: true, sz: d.bodyHp + 1, color: '000000' }),
            tier ? rXml('  \u2014  ' + tier, { italic: true, sz: d.smallHp, color: '333333' }) : ''
          ].filter(Boolean), { before: 15, after: 45, keepNext: true })
        ];

        var missed = (Array.isArray(sf.missedItems) ? sf.missedItems : []).map(formatFocusEntry).filter(Boolean);
        if (missed.length) {
          cardParas.push(pXml([
            rXml('Missed items to reteach:  ', { bold: true, sz: d.smallHp }),
            rXml(missed.join(', '), { sz: d.smallHp })
          ], { before: 15, after: 35 }));
        }

        var goals = (Array.isArray(sf.goals) ? sf.goals : []).map(formatFocusEntry).filter(Boolean);
        if (goals.length) {
          cardParas.push(pXml([
            rXml('Progress goals:  ', { bold: true, sz: d.smallHp }),
            rXml(goals.join('; '), { sz: d.smallHp })
          ], { before: 15, after: 35 }));
        }

        var paperScores = (Array.isArray(sf.paperScores) ? sf.paperScores : []).map(formatFocusEntry).filter(Boolean);
        if (paperScores.length) {
          cardParas.push(pXml([
            rXml('Paper scores:  ', { bold: true, sz: d.smallHp }),
            rXml(paperScores.join('; '), { sz: d.smallHp })
          ], { before: 15, after: 35 }));
        }

        var sfSupports = Array.isArray(sf.supports)
          ? sf.supports.map(choiceText).filter(Boolean).join(', ')
          : String(sf.supports || '').trim();
        if (sfSupports) {
          cardParas.push(pXml([
            rXml('Supports used:  ', { bold: true, sz: d.smallHp }),
            rXml(sfSupports, { sz: d.smallHp })
          ], { before: 15, after: 35 }));
        }

        if (sf.notes && String(sf.notes).trim()) {
          cardParas.push(pXml([
            rXml('Notes:  ', { bold: true, sz: d.smallHp }),
            rXml(String(sf.notes).trim(), { sz: d.smallHp })
          ], { before: 15, after: 20 }));
        }

        // 2026-12-07: the "Response to teaching" lines of the results page (one per taught sound, the sounds missed
        // but not taught, the saved adult observation), as plain text lines.
        var sfTeaching = teachingLineList(sf.teaching);
        if (sfTeaching.length) {
          cardParas.push(pXml([rXml('Response to teaching:', { bold: true, sz: d.smallHp })], { before: 25, after: 15, keepNext: true }));
          sfTeaching.forEach(function (line) {
            cardParas.push(pXml([rXml('•  ' + line, { sz: d.smallHp })], { before: 5, after: 15, indentLeft: 240, hanging: 180 }));
          });
        }

        if (sf.windowMovement && sf.windowMovement.firstWindowTier != null && sf.windowMovement.latestWindowTier != null) {
          var wm = sf.windowMovement;
          var wmWord = wm.movement === 'less_intensive' ? 'improved' : (wm.movement === 'more_intensive' ? 'intensified' : 'steady');
          cardParas.push(pXml([
            rXml('MTSS Tier Movement:  ', { bold: true, sz: d.smallHp }),
            rXml('Tier ' + wm.firstWindowTier + ' \u2192 Tier ' + wm.latestWindowTier + ' (' + wmWord + ')', { sz: d.smallHp })
          ], { before: 15, after: 20 }));
        }

        if (Array.isArray(sf.aimlineRules) && sf.aimlineRules.length) {
          sf.aimlineRules.forEach(function (ar) {
            var rr = ar && ar.rules ? ar.rules : ar;
            if (!rr || (!rr.four_point && !rr.median_3 && !rr.trend_line)) return;
            var parts = [];
            if (rr.four_point) parts.push('4-Point: ' + rtiAlertText(rr.four_point.alert));
            if (rr.median_3) parts.push('Median of 3: ' + rtiAlertText(rr.median_3.alert));
            if (rr.trend_line) parts.push('OLS Trend-Line ROI: ' + rtiAlertText(rr.trend_line.alert));
            cardParas.push(pXml([
              rXml('RTI Aimline (' + (ar.measure || 'Goal') + '):  ', { bold: true, sz: d.smallHp }),
              rXml(parts.join(' \u00b7 ') + ' (Decision aid, not a determination)', { sz: d.smallHp })
            ], { before: 15, after: 20 }));
          });
        }

        body.push(shadedBoxXml(cardParas, contentW, d, {
          shade: 'FFFFFF',
          borderSz: 8,
          padV: d.cellPadV + 15,
          padH: d.cellPadH + 25,
          cantSplit: true
        }));
        body.push(pXml('', { before: 35, after: 20 }));
      });
    }

    // IEP-Ready RTI Aimline Decision Rules Table
    var reportAimlines = Array.isArray(m.aimlineRules) ? m.aimlineRules.slice() : [];
    if (!reportAimlines.length && studentFocus.length) {
      studentFocus.forEach(function (sf) {
        (Array.isArray(sf.aimlineRules) ? sf.aimlineRules : []).forEach(function (ar) {
          reportAimlines.push(Object.assign({ learner: sf.learner || sf.student || sf.name || '' }, ar));
        });
      });
    }
    if (reportAimlines.length) {
      body.push(buildAimlineRulesXml(reportAimlines, d, contentW, false));
    }

    // Window-over-Window MTSS Tier Movement Table
    var mtssData = m.mtssMovement || m.mtssTriage || null;
    if (mtssData) {
      body.push(buildMtssMovementXml(mtssData, d, contentW));
    }

    // Math Fluency Error Taxonomy & Automaticity (>6000ms)
    var mathData = m.mathFluency || m.mathAnalysis || null;
    if (mathData) {
      body.push(buildMathFluencyXml(mathData, d, contentW));
    }

    // CBM-Maze 3-Error Ceiling Cautions
    var mazeCeilings = collectMazeCeilings(m.mazeCeilings, rows);
    if (mazeCeilings.length) {
      body.push(buildMazeCeilingsXml(mazeCeilings, d, contentW));
    }

    // Teacher Conference Notes Lines
    if (notesPrompt) {
      body.push(sectionHeadXml('Teacher Conference Notes', 'Record conference observations, family input, and next instructional steps.', d, false));
      var notesLines = Math.max(2, Math.min(12, Number(o.notesLines != null ? o.notesLines : (m.notesLines != null ? m.notesLines : 5)) || 5));
      for (var ni = 0; ni < notesLines; ni++) {
        body.push(writingLineXml(d, { height: Math.max(300, d.writeLineHeight), after: 45 }));
      }
    }

    body.push(creditsFooterXml(resolveCredits(m, o), d));

    var filename = ensureDocxFilename(o.filename, slug(title, 'class') + '-progress-report');
    return packageDocx(body.join('\n'), d, filename, o, null, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 9. AAC Communication Board (.docx) — Fitzgerald Key Tints & Embedded Symbols
  // ---------------------------------------------------------------------------
  var FITZGERALD_FILL = {
    pronoun: 'FFF9C4',
    pronouns: 'FFF9C4',
    people: 'FFF9C4',
    person: 'FFF9C4',
    verb: 'DCFCE7',
    verbs: 'DCFCE7',
    action: 'DCFCE7',
    actions: 'DCFCE7',
    descriptor: 'DBEAFE',
    descriptors: 'DBEAFE',
    adjective: 'DBEAFE',
    adjectives: 'DBEAFE',
    adverb: 'DBEAFE',
    describe: 'DBEAFE',
    feeling: 'DBEAFE',
    feelings: 'DBEAFE',
    noun: 'FFEDD5',
    nouns: 'FFEDD5',
    object: 'FFEDD5',
    objects: 'FFEDD5',
    thing: 'FFEDD5',
    things: 'FFEDD5',
    food: 'FFEDD5',
    place: 'FFEDD5',
    places: 'FFEDD5',
    social: 'FCE7F3',
    greeting: 'FCE7F3',
    greetings: 'FCE7F3',
    polite: 'FCE7F3',
    chat: 'FCE7F3',
    question: 'EDE9FE',
    questions: 'EDE9FE',
    wh: 'EDE9FE',
    preposition: 'EDE9FE',
    prepositions: 'EDE9FE',
    grammar: 'EDE9FE',
    little: 'EDE9FE',
    negation: 'FEE2E2',
    important: 'FEE2E2',
    alert: 'FEE2E2',
    stop: 'FEE2E2',
    core: 'F3F4F6'
  };

  function normalizeHexFill(raw) {
    var s = String(raw == null ? '' : raw).trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(s)) {
      s = s.charAt(0) + s.charAt(0) + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2);
    }
    return /^[0-9a-fA-F]{6}$/.test(s) ? s.toUpperCase() : '';
  }

  function resolveAacCellFill(cell, isMono) {
    if (isMono) return 'FFFFFF';
    if (!cell || typeof cell !== 'object') return 'FFFFFF';
    var direct = normalizeHexFill(cell.colorHex || cell.bgHex || cell.fill || cell.color);
    if (direct) return direct;
    var cat = String(cell.category || '').trim().toLowerCase().replace(/[^a-z]+/g, '');
    if (cat && Object.prototype.hasOwnProperty.call(FITZGERALD_FILL, cat)) {
      return FITZGERALD_FILL[cat];
    }
    if (cell.core) return FITZGERALD_FILL.core;
    return 'FFFFFF';
  }

  function buildTermGlossaryLookup(m, o, maxLangs) {
    if (isCheckModeDocx(m, o)) return null;
    var rawGloss = (o && o.bilingualGlossary && typeof o.bilingualGlossary === 'object' && !Array.isArray(o.bilingualGlossary))
      ? o.bilingualGlossary
      : ((m && m.bilingualGlossary && typeof m.bilingualGlossary === 'object' && !Array.isArray(m.bilingualGlossary)) ? m.bilingualGlossary : null);
    if (!rawGloss) return null;
    var cap = Math.max(1, Math.min(4, Number(maxLangs) || 2));
    var explicitLang = (o && typeof o.bilingualLang === 'string' && o.bilingualLang.trim()) ? resolveBilingualLang({}, o) : '';
    var modelLangs = [];
    var addLang = function (c) {
      var lc = String(c || '').trim().toLowerCase().split(/[-_]/)[0];
      if (lc && modelLangs.indexOf(lc) < 0) modelLangs.push(lc);
    };
    if (o && Array.isArray(o.homeLanguages)) o.homeLanguages.forEach(addLang);
    if (m && Array.isArray(m.homeLanguages)) m.homeLanguages.forEach(addLang);
    var prefLangs = [];
    if (modelLangs.length > 1 && (!explicitLang || modelLangs.indexOf(explicitLang) >= 0)) {
      if (explicitLang) prefLangs.push(explicitLang);
      modelLangs.forEach(function (lc) { if (prefLangs.indexOf(lc) < 0) prefLangs.push(lc); });
    } else if (explicitLang) {
      prefLangs.push(explicitLang);
    } else if (modelLangs.length) {
      prefLangs = modelLangs.slice();
    } else {
      var single = resolveBilingualLang(m, o);
      if (single) prefLangs.push(single);
    }
    var lookup = Object.create(null);
    Object.keys(rawGloss).forEach(function (rawTerm) {
      if (!rawTerm || rawTerm === '__proto__' || rawTerm === 'constructor' || rawTerm === 'prototype') return;
      var map = rawGloss[rawTerm];
      if (!map || typeof map !== 'object' || Array.isArray(map)) return;
      var key = String(rawTerm).replace(/\s+/g, ' ').trim().toLowerCase();
      if (!key) return;
      var normMap = Object.create(null);
      var codes = [];
      Object.keys(map).forEach(function (c) {
        if (c === '__proto__' || c === 'constructor' || c === 'prototype') return;
        if (typeof map[c] !== 'string' || !map[c].trim()) return;
        var lc = String(c).trim().toLowerCase().split(/[-_]/)[0];
        if (!lc || lc === '__proto__' || lc === 'constructor' || lc === 'prototype') return;
        if (!normMap[lc]) {
          normMap[lc] = map[c].trim();
          codes.push(lc);
        }
      });
      if (!codes.length) return;
      var matched = prefLangs.length ? prefLangs.filter(function (lc) { return codes.indexOf(lc) >= 0; }).slice(0, cap) : [];
      var useCodes = matched.length ? matched : codes.slice(0, cap);
      lookup[key] = useCodes.map(function (lc) {
        return { code: lc, val: normMap[lc], rtl: isRtlLang(lc) };
      });
    });
    return lookup;
  }

  function glossaryTermPairs(lookup, term) {
    if (!lookup) return [];
    var key = String(term || '').replace(/\s+/g, ' ').trim().toLowerCase();
    return (key && Array.isArray(lookup[key])) ? lookup[key] : [];
  }

  function glossaryRunsFromPairs(pairs, szHp) {
    if (!Array.isArray(pairs) || !pairs.length) return [];
    var out = [];
    pairs.forEach(function (pair, pi) {
      if (pi > 0) out.push(rXml('  \u00b7  ', { sz: szHp, color: '555555' }));
      out.push(rXml(pair.val, { sz: szHp, color: '333333', rtl: !!pair.rtl }));
    });
    return out;
  }

  function buildAacBoardDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = Object.assign({}, resolveDensity(o.density || m.density || 'standard'), { margin: 720 });
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var title = String(o.title || m.title || 'AAC Communication Board').trim() || 'AAC Communication Board';
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || '')).trim();
    var cols = Math.max(1, Math.min(8, Math.floor(Number(o.columns != null ? o.columns : m.columns) || 4)));
    var rawColorMode = String(o.colorMode || m.colorMode || 'fitzgerald').trim().toLowerCase();
    var isMono = rawColorMode === 'mono' || rawColorMode === 'monochrome' || rawColorMode === 'bw';
    var includeSentenceStrip = o.includeSentenceStrip !== undefined ? !!o.includeSentenceStrip
      : (m.includeSentenceStrip !== undefined ? !!m.includeSentenceStrip : true);

    var rawCells = Array.isArray(m.cells) ? m.cells : [];
    var reqRows = Math.max(1, Math.min(12, Math.floor(Number(o.rows != null ? o.rows : m.rows) || 3)));
    var totalRows = Math.max(reqRows, Math.ceil(rawCells.length / cols) || 1);
    var imgReg = createImageRegistry();
    var aacGlossLookup = buildTermGlossaryLookup(m, o, 2);

    var boardLang = String(o.lang || m.lang || '').trim().toLowerCase();
    var boardRtl = o.isRtl !== undefined ? !!o.isRtl : (m.isRtl !== undefined ? !!m.isRtl : isRtlLang(boardLang));
    var body = [];

    // Title & Subtitle
    body.push(pXml([rXml(title, { bold: true, sz: d.titleHp, color: '000000', rtl: boardRtl || /[\u0590-\u06FF\u0750-\u077F]/.test(title) })], {
      style: 'Title',
      before: 0,
      after: subtitle ? 35 : 80,
      align: 'center',
      bidi: boardRtl || /[\u0590-\u06FF\u0750-\u077F]/.test(title),
      keepNext: true
    }));
    if (subtitle) {
      body.push(pXml([rXml(subtitle, { italic: true, sz: d.smallHp, color: '333333' })], {
        style: 'Subtitle',
        before: 0,
        after: 80,
        align: 'center',
        keepNext: true
      }));
    }

    var aacBiXml = buildBilingualDirectionsBoxXml(resolveBilingualLang(m, o), 'aac', d, contentW);
    if (aacBiXml) {
      body.push(aacBiXml);
      body.push(pXml('', { before: 40, after: 40 }));
    }

    // Optional Sentence Strip Box
    if (includeSentenceStrip) {
      var stripCue = String(o.sentenceStripText || m.sentenceStripText || 'I want   /   Feel   /   Go   /   Help   /   More   /   Finished').trim();
      var stripParas = [
        pXml([
          rXml('Sentence Strip:   ', { bold: true, sz: d.bodyHp, color: '000000' }),
          rXml(stripCue, { italic: true, sz: d.smallHp, color: '444444' })
        ], { before: 20, after: 40 }),
        pXml('', { before: 140, after: 20 })
      ];
      body.push(shadedBoxXml(stripParas, contentW, d, {
        shade: isMono ? 'FFFFFF' : 'FAFAFA',
        borderSz: 12,
        padV: 80,
        padH: 130,
        cantSplit: true
      }));
      body.push(pXml('', { before: 50, after: 50 }));
    }

    // Communication Grid Table
    var widths = equalColWidths(contentW, cols);
    var imgSizeIn = cols >= 6 ? 0.65 : 0.85;
    var labelSz = cols <= 3 ? 32 : (cols === 4 ? 28 : (cols === 5 ? 24 : 20));
    var rowHeightTw = cols >= 6 ? 1380 : 1760;
    var gridRows = [];

    for (var r = 0; r < totalRows; r++) {
      var rowCells = [];
      for (var c = 0; c < cols; c++) {
        var idx = r * cols + c;
        var cell = idx < rawCells.length ? rawCells[idx] : null;
        if (!cell) {
          rowCells.push(cellXml(pXml('', { before: 0, after: 0 }), widths[c], {
            shade: 'FFFFFF',
            vAlign: 'center',
            padV: 80,
            padH: 70
          }));
          continue;
        }
        var cObj = (typeof cell === 'string') ? { label: cell } : cell;
        var lbl = String(cObj.label || cObj.text || cObj.word || '').trim();
        var fillHex = resolveAacCellFill(cObj, isMono);
        var picUri = '';
        var rawAacPic = extractImageUri(cObj.imgUri) || extractImageUri(cObj.picture) || extractImageUri(cObj.pictureUri) || extractImageUri(cObj.uri);
        if (rawAacPic && isRasterDataUri(rawAacPic)) picUri = rawAacPic;

        var drawXml = picUri ? imgReg.addImage(picUri, imgSizeIn, imgSizeIn, lbl || ('Symbol ' + (idx + 1))) : null;
        var cellParas = [];
        if (drawXml) {
          cellParas.push(pXml([drawingRunXml(drawXml)], { before: 30, after: 50, align: 'center' }));
        }
        if (lbl) {
          var aacIsCheck = isCheckModeDocx(m, o);
          var tilePairs = !cObj.folderHeader ? glossaryTermPairs(aacGlossLookup, lbl) : [];
          if (!aacIsCheck && !tilePairs.length && !cObj.folderHeader && typeof cObj.translation === 'string' && cObj.translation.trim()) {
            tilePairs = [{ code: '', val: cObj.translation.trim(), rtl: /[\u0590-\u06FF\u0750-\u077F]/.test(cObj.translation) }];
          }
          var cellRtl = isRtlLang(cObj.lang || '') || boardRtl || /[\u0590-\u06FF\u0750-\u077F]/.test(lbl);
          cellParas.push(pXml([rXml(lbl, { bold: true, sz: labelSz, color: '000000', rtl: cellRtl })], {
            before: drawXml ? 15 : 40,
            after: tilePairs.length ? 12 : 30,
            align: 'center',
            bidi: cellRtl
          }));
          if (tilePairs.length) {
            var tileSubRuns = glossaryRunsFromPairs(tilePairs, Math.max(16, labelSz - 8));
            var tileHasRtl = tilePairs.some(function (tp) { return tp.rtl; });
            cellParas.push(pXml(tileSubRuns, { before: 0, after: 25, align: 'center', bidi: tileHasRtl }));
          }
        }
        if (!cellParas.length) {
          cellParas.push(pXml('', { before: 0, after: 0, align: 'center' }));
        }

        rowCells.push(cellXml(cellParas, widths[c], {
          shade: fillHex,
          vAlign: 'center',
          padV: 80,
          padH: 70
        }));
      }
      gridRows.push(rowXml(rowCells, { cantSplit: true, height: rowHeightTw, hRule: 'atLeast' }));
    }

    body.push(tableXml(widths, gridRows, {
      borders: 'w:val="single" w:sz="10" w:space="0" w:color="000000"',
      padV: 80,
      padH: 70,
      bidiVisual: boardRtl
    }));

    var aacGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
    if (aacGlossXml) {
      body.push(pXml('', { before: 80, after: 40 }));
      body.push(aacGlossXml);
    }
    var rawAacEx = !isCheckModeDocx(m, o) && Array.isArray(o.modelExamples || m.modelExamples) ? (o.modelExamples || m.modelExamples) : [];
    var aacExamples = rawAacEx.map(function (ex) {
      if (typeof ex === 'string') return { label: 'Model Example', text: ex.replace(/\s+/g, ' ').trim() };
      if (!ex || typeof ex !== 'object') return null;
      var txt = String(ex.text || '').replace(/\s+/g, ' ').trim();
      if (!txt) return null;
      return { label: String(ex.label || 'Model Example').replace(/\s+/g, ' ').trim(), text: txt };
    }).filter(Boolean).slice(0, 3);
    if (aacExamples.length) {
      body.push(pXml('', { before: 60, after: 20 }));
      var aacExParas = [
        pXml([rXml('How to Use / Model Example', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 30, keepNext: true })
      ];
      aacExamples.forEach(function (ex) {
        aacExParas.push(pXml([
          rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' }),
          rXml(ex.text, { sz: d.smallHp, color: '222222' })
        ], { before: 12, after: 22, indentLeft: 180, hanging: 180 }));
      });
      body.push(shadedBoxXml(aacExParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 55, padH: 95, cantSplit: true }));
    }

    body.push(creditsFooterXml(resolveCredits(m, o), d));
    var filename = ensureDocxFilename(o.filename, slug(title, 'aac') + '-aac-board');
    return packageDocx(body.join('\n'), d, filename, o, imgReg, { pageSize: pageSize, fontFamily: fontFamily, isRtl: boardRtl });
  }

  // ---------------------------------------------------------------------------
  // 10. General Handout Builder (.docx) — Compile, Life Skills, SEL, STEM, Math Visuals
  // ---------------------------------------------------------------------------
  function resolveObjImageUri(obj) {
    if (!obj || typeof obj !== 'object') return '';
    var cand = extractImageUri(obj.imgUri) || extractImageUri(obj.pictureUri) || extractImageUri(obj.uri) || extractImageUri(obj.picture)
      || extractImageUri(obj.imageUri) || extractImageUri(obj.visualUri) || extractImageUri(obj.diagramUri) || extractImageUri(obj.aidUri);
    return cand && isRasterDataUri(cand) ? cand : '';
  }

  function resolveObjDiagramFallback(obj) {
    if (!obj || typeof obj !== 'object') return '';
    var hadVisual = !!(obj.imgUri || obj.pictureUri || obj.uri || obj.picture || obj.imageUri || obj.visualUri || obj.diagramUri || obj.aidUri
      || obj.svg || obj.svgMarkup || obj.visualSvg || obj.diagramSvg || obj.aidSvg);
    if (!hadVisual) return '';
    return String(obj.imageAlt || obj.visualAlt || obj.aidLabel || obj.alt || obj.label || 'Visual diagram').trim();
  }

  function inferGeneralSectionType(sec) {
    var explicit = String(sec.type || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (explicit) return explicit;
    if (sec.first || sec.then) return 'first_then';
    if ((Array.isArray(sec.columns) && sec.columns.length) || (Array.isArray(sec.rows) && sec.rows.length)) return 'table';
    if (Array.isArray(sec.wordBank) && sec.wordBank.length) return 'cloze';
    if (Array.isArray(sec.cards) && sec.cards.length) return 'cards';
    if (Array.isArray(sec.items) && sec.items.length) {
      var hasChoices = sec.items.some(function (it) {
        return it && typeof it === 'object' && ((Array.isArray(it.choices) && it.choices.length) || (Array.isArray(it.options) && it.options.length));
      });
      return hasChoices ? 'questions' : 'checklist';
    }
    if (Number(sec.writeLines) > 0) return 'lines';
    return 'lines';
  }

  function buildGeneralHandoutDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density || 'standard');
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var title = String(o.title || m.title || 'Printable Handout').trim() || 'Printable Handout';
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || '')).trim();
    var headerFields = o.headerFields || m.headerFields || {};
    var directions = String(o.directions != null ? o.directions : (m.directions || '')).trim();
    var answerKeyOn = o.answerKeyOn !== undefined ? !!o.answerKeyOn
      : (o.answerKey !== undefined ? !!o.answerKey : (m.answerKeyOn !== undefined ? !!m.answerKeyOn : true));
    var sections = Array.isArray(m.sections) ? m.sections : [];
    var imgReg = createImageRegistry();

    var docIsRtl = !!(m.isRtl || o.isRtl || m.rtl || o.rtl || m.dir === 'rtl' || o.dir === 'rtl' || isRtlLang(o.lang || m.lang));
    var body = [];
    if (o.hideHeaderFields === true || m.hideHeaderFields === true) {
      body.push(pXml([rXml(title, { bold: true, sz: d.titleHp, color: '000000', rtl: docIsRtl })], {
        style: 'Title',
        before: 0,
        after: subtitle ? 40 : 90,
        bidi: docIsRtl,
        align: docIsRtl ? 'right' : 'left',
        keepNext: true
      }));
      if (subtitle) {
        body.push(pXml([rXml(subtitle, { italic: true, sz: d.dirHp, color: '333333', rtl: docIsRtl })], {
          style: 'Subtitle',
          before: 0,
          after: 90,
          bidi: docIsRtl,
          align: docIsRtl ? 'right' : 'left',
          borders: { bottom: 'w:val="single" w:sz="10" w:space="4" w:color="000000"' },
          keepNext: true
        }));
      }
    } else {
      body.push(buildWorksheetHeaderXml(title, subtitle, headerFields, d, contentW, docIsRtl));
    }

    if (directions) {
      body.push(pXml([rXml(directions, { italic: true, sz: d.dirHp, color: '222222', rtl: docIsRtl })], {
        style: 'Directions',
        before: 110,
        after: 90,
        bidi: docIsRtl,
        align: docIsRtl ? 'right' : 'left',
        keepNext: true
      }));
    }

    var hasExplicitBiDirSection = sections.some(function (sec) {
      return sec && typeof sec === 'object' && /home-language directions/i.test(String(sec.heading || sec.title || ''));
    });
    var genIsCheck = isCheckModeDocx(m, o);
    if (!hasExplicitBiDirSection) {
      var rawGenBiKind = String(o.directionsKind || m.directionsKind || 'general').trim().toLowerCase();
      var genBiKind = Object.prototype.hasOwnProperty.call(BILINGUAL_DIRECTIONS_COPY, rawGenBiKind) ? rawGenBiKind : 'general';
      if (genIsCheck && (genBiKind === 'vocab' || genBiKind === 'read_along') && Object.prototype.hasOwnProperty.call(BILINGUAL_DIRECTIONS_COPY, genBiKind + '_check')) {
        genBiKind = genBiKind + '_check';
      }
      if (!(genIsCheck && genBiKind === 'playlist')) {
        var genBiXml = buildBilingualDirectionsBoxXml(resolveBilingualLang(m, o), genBiKind, d, contentW);
        if (genBiXml) body.push(genBiXml);
      }
    }

    var hasExplicitGlossSection = sections.some(function (sec) {
      return sec && typeof sec === 'object' && /bilingual glossary/i.test(String(sec.heading || sec.title || ''));
    });
    if (!hasExplicitGlossSection) {
      var genGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
      if (genGlossXml) body.push(genGlossXml);
    }

    var rawGenEx = (!isCheckModeDocx(m, o) && Array.isArray(o.workedExamples || m.workedExamples))
      ? (o.workedExamples || m.workedExamples) : [];
    var genExamples = rawGenEx.map(function (ex) {
      if (typeof ex === 'string') return { label: 'Example', text: ex.replace(/\s+/g, ' ').trim() };
      if (!ex || typeof ex !== 'object') return null;
      var txt = String(ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
      if (!txt) return null;
      return { label: String(ex.label || 'Example').replace(/\s+/g, ' ').trim(), text: txt };
    }).filter(Boolean).slice(0, 3);
    var genMathTypoExplicit = o.mathTypography === true || m.mathTypography === true;
    var genMathTypoDisabled = o.mathTypography === false || m.mathTypography === false;
    function genTextRuns(txt, rOpt) {
      var val = String(txt == null ? '' : txt);
      var ro = rOpt || {};
      if (!genMathTypoDisabled && !ro.rtl && (genMathTypoExplicit || hasMathDocxNotation(val))) {
        return formatMathRunsXml(val, ro);
      }
      return [rXml(val, ro)];
    }

    if (genExamples.length) {
      var genExParas = [
        pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 35, keepNext: true })
      ];
      genExamples.forEach(function (ex) {
        genExParas.push(pXml([
          rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' })
        ].concat(genTextRuns(ex.text, { sz: d.smallHp, color: '222222' })), { before: 15, after: 25, indentLeft: 180, hanging: 180 }));
      });
      body.push(shadedBoxXml(genExParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 60, padH: 95, cantSplit: true }));
    }

    var autoKeySections = [];
    var renderedAny = false;

    sections.forEach(function (sec, sIdx) {
      if (!sec || typeof sec !== 'object' || sec.hidden) return;
      var heading = String(sec.heading || sec.title || sec.label || '').trim();
      if (/^Worked Example Reference/i.test(heading) && (genIsCheck || genExamples.length > 0)) return;
      if (/bilingual glossary/i.test(heading) && genIsCheck) return;
      if (/how did this feel|self[- ]reflection/i.test(heading) && genIsCheck) return;
      renderedAny = true;
      var sType = inferGeneralSectionType(sec);
      var secDir = String(sec.directions || '').trim();
      var secIsRtl = !!(docIsRtl || sec.rtl || sec.dir === 'rtl' || /[\u0590-\u06FF\u0750-\u077F]/.test(heading) || /[\u0590-\u06FF\u0750-\u077F]/.test(secDir));
      if (heading) {
        body.push(sectionHeadXml(heading, secDir, d, secIsRtl));
      } else if (secDir) {
        body.push(pXml([rXml(secDir, { italic: true, sz: d.dirHp, color: '222222', rtl: secIsRtl })], {
          style: 'Directions',
          before: 80,
          after: 60,
          bidi: secIsRtl,
          align: secIsRtl ? 'right' : 'left',
          keepNext: true
        }));
      }

      if (sType === 'checklist') {
        var cItems = Array.isArray(sec.items) ? sec.items : [];
        cItems.forEach(function (it, idx) {
          var isObj = it && typeof it === 'object';
          var primary = isObj ? String(it.label || it.title || it.text || it.step || '').trim() : String(it == null ? '' : it).trim();
          var detail = isObj ? String(it.detail || it.description || it.note || '').trim() : '';
          if (!primary && !detail) return;
          var box = isObj && it.checked ? '\u2611  ' : '\u2610  ';
          var picUri = isObj ? resolveObjImageUri(it) : '';
          var drawXml = picUri ? imgReg.addImage(picUri, 0.55, 0.55, primary || ('Step ' + (idx + 1))) : null;
          var runs = [rXml(box, { bold: true, sz: d.bodyHp + 1, rtl: secIsRtl })];
          if (drawXml) {
            runs.push(drawingRunXml(drawXml));
            runs.push(rXml('  ', { sz: d.bodyHp, rtl: secIsRtl }));
          }
          if (primary) runs.push(rXml(primary, { bold: !!detail, sz: d.bodyHp, rtl: secIsRtl }));
          if (detail) runs.push(rXml((primary ? ' \u2014 ' : '') + detail, { sz: d.bodyHp, color: '222222', rtl: secIsRtl }));
          body.push(pXml(runs, {
            before: Math.round(d.itemBefore * 0.7),
            after: Math.round(d.itemAfter * 0.7),
            indentLeft: secIsRtl ? 0 : 280,
            hanging: secIsRtl ? 0 : 280,
            bidi: secIsRtl,
            align: secIsRtl ? 'right' : 'left',
            keepLines: true
          }));
        });
        if (Number(sec.writeLines) > 0) {
          var extraL = Math.min(12, Math.floor(Number(sec.writeLines)));
          for (var cl = 0; cl < extraL; cl++) body.push(writingLineXml(d, { dashedTop: true, after: 45 }));
        }
      } else if (sType === 'questions') {
        var qItems = Array.isArray(sec.items) && sec.items.length
          ? sec.items
          : (Array.isArray(sec.questions) ? sec.questions : []);
        var qKeyLines = [];
        qItems.forEach(function (q, idx) {
          var isObj = q && typeof q === 'object';
          var prompt = isObj ? String(q.prompt || q.question || q.text || q.stem || '').trim() : String(q == null ? '' : q).trim();
          if (!prompt) return;
          var picUri = isObj ? resolveObjImageUri(q) : '';
          var drawXml = picUri ? imgReg.addImage(picUri, 2.4, 1.35, (isObj && (q.imageAlt || q.visualAlt)) || ('Question ' + (idx + 1))) : null;
          var qRuns = [rXml((idx + 1) + '.  ', { bold: true, sz: d.bodyHp, rtl: secIsRtl })];
          qRuns = qRuns.concat(genTextRuns(prompt, { bold: true, sz: d.bodyHp, rtl: secIsRtl }));
          body.push(pXml(qRuns, { before: d.itemBefore, after: 45, bidi: secIsRtl, align: secIsRtl ? 'right' : 'left', keepNext: true }));
          if (drawXml) {
            body.push(pXml([drawingRunXml(drawXml)], { before: 20, after: 40, indentLeft: secIsRtl ? 0 : 300, align: 'left', keepNext: true }));
          } else if (isObj) {
            var qFb = resolveObjDiagramFallback(q);
            if (qFb) {
              body.push(pXml([rXml('[Diagram: ' + qFb + ']', { italic: true, sz: d.smallHp, color: '444444' })], { before: 10, after: 35, indentLeft: secIsRtl ? 0 : 300, keepNext: true }));
            }
          }

          var qChoices = isObj
            ? (Array.isArray(q.choices) ? q.choices : (Array.isArray(q.options) ? q.options : []))
            : [];
          if (qChoices.length) {
            qChoices.forEach(function (ch, ci) {
              body.push(pXml([
                rXml('\u2610  ', { sz: d.bodyHp, rtl: secIsRtl }),
                rXml(letterLabel(ci) + '.  ', { bold: true, sz: d.bodyHp, rtl: secIsRtl })
              ].concat(genTextRuns(choiceText(ch), { sz: d.bodyHp, rtl: secIsRtl })), {
                before: 20,
                after: ci === qChoices.length - 1 ? d.itemAfter : 25,
                indentLeft: secIsRtl ? 0 : 400,
                bidi: secIsRtl,
                align: secIsRtl ? 'right' : 'left',
                keepLines: true
              }));
            });
            if (isObj && q.answer != null && q.answer !== '') {
              var ansTxt = typeof q.answer === 'number' && q.answer >= 0 && q.answer < qChoices.length
                ? (letterLabel(q.answer) + '. ' + choiceText(qChoices[q.answer]))
                : String(q.answer);
              qKeyLines.push(prompt + ' \u2014 ' + ansTxt);
            }
          } else {
            var rawLines = (isObj && q.writeLines !== undefined && q.writeLines !== null) ? q.writeLines : sec.writeLines;
            var qLines = rawLines === 0 ? 0 : Math.max(1, Math.min(10, Number(rawLines) || 2));
            for (var ql = 0; ql < qLines; ql++) {
              body.push(writingLineXml(d, {
                dashedTop: true,
                indentLeft: 300,
                after: ql === qLines - 1 ? d.itemAfter : 45
              }));
            }
            if (isObj && q.answer != null && String(q.answer).trim()) {
              qKeyLines.push(prompt + ' \u2014 ' + String(q.answer).trim());
            }
          }
          if (!isCheckModeDocx(m, o) && isObj && q.hint && String(q.hint).trim()) {
            body.push(pXml([rXml('Hint: ' + String(q.hint).trim(), { italic: true, sz: d.smallHp, color: '444444' })], {
              before: 0,
              after: 40,
              indentLeft: 300
            }));
          }
        });
        if (qKeyLines.length) autoKeySections.push({ heading: heading || ('Section ' + (sIdx + 1)), lines: qKeyLines });
      } else if (sType === 'table') {
        var rawCols = Array.isArray(sec.columns) ? sec.columns : [];
        var rawRows = Array.isArray(sec.rows) ? sec.rows : [];
        var colLabels = rawCols.map(function (c) {
          return typeof c === 'string' ? c : String((c && (c.label || c.heading || c.title)) || '');
        });
        var colCount = colLabels.length;
        if (!colCount && rawRows.length) {
          colCount = Array.isArray(rawRows[0]) ? rawRows[0].length : Object.keys(rawRows[0] || {}).length;
          if (!Array.isArray(rawRows[0]) && rawRows[0] && typeof rawRows[0] === 'object') {
            colLabels = Object.keys(rawRows[0]);
          }
        }
        colCount = Math.max(1, Math.min(8, colCount || 2));
        var tWidths = equalColWidths(contentW, colCount);
        var tRows = [];
        if (colLabels.length) {
          var hCells = [];
          for (var hc = 0; hc < colCount; hc++) {
            var hLbl = String(colLabels[hc] || '');
            var hRtl = secIsRtl || /[\u0590-\u06FF\u0750-\u077F]/.test(hLbl);
            hCells.push(cellXml(
              pXml([rXml(hLbl, { bold: true, sz: d.smallHp, rtl: hRtl })], { before: 20, after: 20, bidi: hRtl, align: hRtl ? 'right' : 'left' }),
              tWidths[hc],
              { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH }
            ));
          }
          tRows.push(rowXml(hCells, { cantSplit: true, header: true }));
        }
        if (rawRows.length) {
          rawRows.forEach(function (row) {
            var vals = Array.isArray(row)
              ? row
              : (row && typeof row === 'object' ? colLabels.map(function (lbl) { return row[lbl] != null ? row[lbl] : ''; }) : [row]);
            var rCells = [];
            for (var rc = 0; rc < colCount; rc++) {
              var cv = rc < vals.length ? vals[rc] : '';
              var cObj = cv && typeof cv === 'object' ? cv : null;
              var cText = cObj ? String(cObj.text || cObj.label || cObj.value || '') : String(cv == null ? '' : cv);
              var cPic = cObj ? resolveObjImageUri(cObj) : '';
              var cDraw = cPic ? imgReg.addImage(cPic, 0.6, 0.6, cText || 'Image') : null;
              var cParas = [];
              if (cDraw) cParas.push(pXml([drawingRunXml(cDraw)], { before: 15, after: 20, align: 'center' }));
              var cellRtl = secIsRtl || !!(cObj && (cObj.rtl || cObj.dir === 'rtl')) || /[\u0590-\u06FF\u0750-\u077F]/.test(cText);
              cParas.push(pXml([rXml(cText, { bold: !!(cObj && cObj.bold), sz: d.smallHp, rtl: cellRtl })], {
                before: 15,
                after: 15,
                bidi: cellRtl,
                align: (cObj && cObj.align) || (cellRtl ? 'right' : 'left')
              }));
              rCells.push(cellXml(cParas, tWidths[rc], {
                shade: (cObj && normalizeHexFill(cObj.shade)) || '',
                vAlign: 'center',
                padV: d.cellPadV,
                padH: d.cellPadH
              }));
            }
            tRows.push(rowXml(rCells, { cantSplit: true, height: Math.max(400, d.writeLineHeight), hRule: 'atLeast' }));
          });
        } else {
          var blankRows = Math.max(2, Math.min(12, Number(sec.emptyRows || sec.writeLines) || 4));
          for (var br = 0; br < blankRows; br++) {
            var bCells = tWidths.map(function (w) {
              return cellXml(pXml('', { before: 0, after: 0 }), w, { padV: d.cellPadV, padH: d.cellPadH });
            });
            tRows.push(rowXml(bCells, { cantSplit: true, height: Math.max(460, d.writeLineHeight), hRule: 'atLeast' }));
          }
        }
        body.push(tableXml(tWidths, tRows, {
          borders: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
          padV: d.cellPadV,
          padH: d.cellPadH,
          bidiVisual: secIsRtl
        }));
        body.push(pXml('', { before: 30, after: 40 }));
      } else if (sType === 'first_then') {
        var firstSpec = sec.first || (Array.isArray(sec.items) ? sec.items[0] : null) || {};
        var thenSpec = sec.then || (Array.isArray(sec.items) ? sec.items[1] : null) || {};
        var ftWidths = equalColWidths(contentW, 2);

        function buildFtCellParas(spec, fallbackLabel) {
          var obj = (typeof spec === 'string') ? { label: spec } : (spec && typeof spec === 'object' ? spec : {});
          var lbl = String(obj.label || obj.title || obj.text || '').trim();
          var det = String(obj.detail || obj.description || '').trim();
          var picUri = resolveObjImageUri(obj);
          var drawXml = picUri ? imgReg.addImage(picUri, 1.0, 1.0, lbl || fallbackLabel) : null;
          var paras = [];
          if (drawXml) {
            paras.push(pXml([drawingRunXml(drawXml)], { before: 40, after: 60, align: 'center' }));
          }
          if (lbl) {
            var lblRtl = secIsRtl || /[\u0590-\u06FF\u0750-\u077F]/.test(lbl);
            paras.push(pXml([rXml(lbl, { bold: true, sz: d.headingHp + 2, color: '000000', rtl: lblRtl })], { before: 40, after: det ? 40 : 60, align: 'center', bidi: lblRtl }));
          }
          if (det) {
            var detRtl = secIsRtl || /[\u0590-\u06FF\u0750-\u077F]/.test(det);
            paras.push(pXml([rXml(det, { sz: d.bodyHp, color: '222222', rtl: detRtl })], { before: 10, after: 40, align: 'center', bidi: detRtl }));
          }
          if (!paras.length) {
            paras.push(pXml('', { before: 120, after: 60 }));
            paras.push(writingLineXml(d, { height: 320, after: 40 }));
          }
          return paras;
        }

        var ftRows = [
          rowXml([
            cellXml(pXml([rXml('FIRST', { bold: true, sz: d.headingHp + 2, color: '000000' })], { before: 30, after: 30, align: 'center' }), ftWidths[0], { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH }),
            cellXml(pXml([rXml('THEN', { bold: true, sz: d.headingHp + 2, color: '000000' })], { before: 30, after: 30, align: 'center' }), ftWidths[1], { shade: 'EFEFEF', vAlign: 'center', padV: d.cellPadV, padH: d.cellPadH })
          ], { cantSplit: true, header: true }),
          rowXml([
            cellXml(buildFtCellParas(firstSpec, 'First'), ftWidths[0], { vAlign: 'center', padV: d.cellPadV + 60, padH: d.cellPadH + 40 }),
            cellXml(buildFtCellParas(thenSpec, 'Then'), ftWidths[1], { vAlign: 'center', padV: d.cellPadV + 60, padH: d.cellPadH + 40 })
          ], { cantSplit: true, height: 2200, hRule: 'atLeast' })
        ];
        body.push(tableXml(ftWidths, ftRows, {
          borders: 'w:val="single" w:sz="12" w:space="0" w:color="000000"',
          padV: d.cellPadV + 30,
          padH: d.cellPadH + 20,
          bidiVisual: secIsRtl
        }));
        body.push(pXml('', { before: 40, after: 40 }));
      } else if (sType === 'boxes' || sType === 'cards') {
        var rawCards = Array.isArray(sec.items) && sec.items.length
          ? sec.items
          : (Array.isArray(sec.cards) && sec.cards.length ? sec.cards : (Array.isArray(sec.boxes) ? sec.boxes : []));
        var cardCols = Math.max(1, Math.min(4, Math.floor(Number(sec.columns) || 2)));
        var cardWidths = equalColWidths(contentW, cardCols);
        var cardCount = rawCards.length || Math.max(2, Math.min(6, Number(sec.boxCount) || 2));
        var cardRows = [];
        for (var cStart = 0; cStart < cardCount; cStart += cardCols) {
          var cCells = [];
          for (var cc = 0; cc < cardCols; cc++) {
            var ci = cStart + cc;
            if (ci >= cardCount) {
              cCells.push(cellXml(pXml('', { before: 0, after: 0 }), cardWidths[cc], { padV: d.cellPadV, padH: d.cellPadH }));
              continue;
            }
            var card = ci < rawCards.length ? rawCards[ci] : null;
            var cardObj = (typeof card === 'string') ? { title: card } : (card && typeof card === 'object' ? card : {});
            var cTitle = String(cardObj.title || cardObj.label || cardObj.heading || '').trim();
            var cText = String(cardObj.detail || cardObj.description || cardObj.text || cardObj.prompt || '').trim();
            var cPic = resolveObjImageUri(cardObj);
            var cDraw = cPic ? imgReg.addImage(cPic, 0.8, 0.8, cTitle || ('Card ' + (ci + 1))) : null;
            var cParas = [];
            var cardIsRtl = !!(secIsRtl || cardObj.rtl || cardObj.dir === 'rtl' || /[\u0590-\u06FF\u0750-\u077F]/.test(cTitle) || /[\u0590-\u06FF\u0750-\u077F]/.test(cText));
            var cardAlign = cardIsRtl ? 'right' : 'left';
            if (cDraw) cParas.push(pXml([drawingRunXml(cDraw)], { before: 20, after: 40, align: 'center' }));
            if (cTitle) {
              var prefix = (cardObj.checkbox || sec.checkboxes) ? '\u2610  ' : '';
              cParas.push(pXml([rXml(prefix + cTitle, { bold: true, sz: d.bodyHp + 1, rtl: cardIsRtl })], { before: 20, after: cText ? 40 : 30, bidi: cardIsRtl, align: cardAlign }));
            }
            if (cText) {
              cParas.push(pXml([rXml(cText, { sz: d.bodyHp, color: '222222', rtl: cardIsRtl })], { before: 10, after: 30, bidi: cardIsRtl, align: cardAlign }));
            }
            var cLines = Number(cardObj.writeLines || 0);
            for (var wl = 0; wl < Math.min(6, cLines); wl++) {
              cParas.push(writingLineXml(d, { height: Math.round(d.writeLineHeight * 0.75), after: 30 }));
            }
            if (!cParas.length) cParas.push(pXml('', { before: 60, after: 60 }));
            cCells.push(cellXml(cParas, cardWidths[cc], {
              shade: normalizeHexFill(cardObj.shade) || '',
              padV: d.cellPadV + 30,
              padH: d.cellPadH + 25
            }));
          }
          cardRows.push(rowXml(cCells, { cantSplit: true, height: 1200, hRule: 'atLeast' }));
        }
        body.push(tableXml(cardWidths, cardRows, {
          borders: 'w:val="single" w:sz="10" w:space="0" w:color="000000"',
          padV: d.cellPadV + 20,
          padH: d.cellPadH + 20,
          bidiVisual: secIsRtl
        }));
        body.push(pXml('', { before: 30, after: 40 }));
      } else if (sType === 'cloze') {
        var wb = !genIsCheck && Array.isArray(sec.wordBank) ? sec.wordBank.map(choiceText).filter(Boolean) : [];
        if (wb.length) {
          body.push(shadedBoxXml(
            pXml([
              rXml('Word Bank:  ', { bold: true, sz: d.bodyHp }),
              rXml(wb.join('   \u2022   '), { bold: true, sz: d.bodyHp })
            ], { before: 20, after: 20 }),
            contentW,
            d,
            { shade: 'F2F2F2', borderSz: 8 }
          ));
          body.push(pXml('', { before: 30, after: 30 }));
        }
        var clItems = Array.isArray(sec.items) && sec.items.length
          ? sec.items
          : (sec.text || sec.passage ? String(sec.text || sec.passage).replace(/\r\n?/g, '\n').split(/\n+/).filter(Boolean) : []);
        var clKeyLines = [];
        clItems.forEach(function (ci, idx) {
          var isObj = ci && typeof ci === 'object';
          var lineTxt = '';
          if (isObj && (ci.before != null || ci.after != null)) {
            lineTxt = String(ci.before || '') + '______________' + String(ci.after || '');
          } else {
            var rawStr = isObj ? String(ci.text || ci.prompt || '') : String(ci == null ? '' : ci);
            lineTxt = rawStr.replace(/_{2,}|\[blank\]/gi, '______________').trim();
          }
          if (!lineTxt) return;
          var clRtl = secIsRtl || /[\u0590-\u06FF\u0750-\u077F]/.test(lineTxt);
          body.push(pXml([
            rXml((idx + 1) + '.  ', { bold: true, sz: d.bodyHp, rtl: clRtl }),
            rXml(lineTxt, { sz: d.bodyHp, rtl: clRtl })
          ], { before: d.itemBefore, after: d.itemAfter, indentLeft: clRtl ? 0 : 320, hanging: clRtl ? 0 : 320, bidi: clRtl, align: clRtl ? 'right' : 'left', keepLines: true }));
          if (isObj && ci.answer != null && String(ci.answer).trim()) {
            clKeyLines.push(String(ci.answer).trim());
          }
        });
        if (clKeyLines.length) autoKeySections.push({ heading: heading || ('Section ' + (sIdx + 1)), lines: clKeyLines });
      } else {
        // 'lines' or general text + writing lines
        var linePrompts = Array.isArray(sec.items) ? sec.items : (sec.text ? [sec.text] : []);
        linePrompts.forEach(function (lp) {
          var txt = typeof lp === 'string' ? lp.trim() : choiceText(lp).trim();
          if (txt) {
            var lpRtl = secIsRtl || /[\u0590-\u06FF\u0750-\u077F]/.test(txt);
            body.push(pXml([rXml(txt, { sz: d.bodyHp, rtl: lpRtl })], { before: 40, after: 45, bidi: lpRtl, align: lpRtl ? 'right' : 'left' }));
          }
        });
        var numLines = Math.max(1, Math.min(24, Number(sec.writeLines != null ? sec.writeLines : 4) || 4));
        for (var li = 0; li < numLines; li++) {
          body.push(writingLineXml(d, { dashedTop: true, after: 55 }));
        }
      }
    });

    if (!renderedAny) {
      body.push(pXml([rXml('No handout sections are available yet.', { italic: true, sz: d.bodyHp })], { before: 120, after: 120 }));
    }

    var hasExplicitReflectSection = sections.some(function (sec) {
      return sec && typeof sec === 'object' && /how did this feel|self[- ]reflection/i.test(String(sec.heading || sec.title || sec.label || ''));
    });
    if (!hasExplicitReflectSection && resolveSelfReflection(m, o)) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }

    body.push(creditsFooterXml(resolveCredits(m, o), d));

    // Optional Teacher Answer Key on a new page
    if (answerKeyOn) {
      var explicitKey = Array.isArray(m.answerKey) ? m.answerKey : (Array.isArray(o.answerKey) ? o.answerKey : null);
      var keySections = [];
      if (explicitKey && explicitKey.length) {
        if (typeof explicitKey[0] === 'string') {
          keySections.push({ heading: 'Answers', lines: explicitKey.map(String).filter(Boolean) });
        } else {
          explicitKey.forEach(function (ks) {
            if (ks && typeof ks === 'object' && Array.isArray(ks.lines) && ks.lines.length) {
              keySections.push({ heading: String(ks.heading || ks.title || 'Answers'), lines: ks.lines.map(choiceText).filter(Boolean) });
            }
          });
        }
      } else if (autoKeySections.length) {
        keySections = autoKeySections;
      }
      if (keySections.length) {
        body.push(answerKeyXml('Teacher Answer Key', keySections, d, contentW, { mathTypography: !genMathTypoDisabled && genMathTypoExplicit }));
      }
    }

    var fallbackBase = slug(title, m.kind ? slug(m.kind, 'handout') : 'handout') + '-handout';
    var filename = ensureDocxFilename(o.filename, fallbackBase);
    return packageDocx(body.join('\n'), d, filename, o, imgReg, { pageSize: pageSize, fontFamily: fontFamily, isRtl: docIsRtl });
  }

  function buildGeneralHandoutDocxAsync(model, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var win = o.win || (typeof window === 'object' && window !== null ? window : root);
    var doc = o.doc || (win && win.document) || (typeof document === 'object' && document !== null ? document : null);
    return prepareImagesAsync(model, win, doc, { rasterizer: o.rasterizer }).then(function (prepared) {
      return buildGeneralHandoutDocx(prepared, o);
    });
  }

  // ---------------------------------------------------------------------------
  // 10b. Editable Word Cards (.docx) — 4 / 6 / 12-per-page Cut-Line Grids + Word List
  // ---------------------------------------------------------------------------
  function buildWordCardsDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = Object.assign({}, DENSITY.standard, { margin: 720 });
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var imgReg = createImageRegistry();

    var title = String(o.title || m.title || 'Word Cards').trim() || 'Word Cards';
    var rawSize = Number(o.size || m.size);
    var perPage = (rawSize === 4 || rawSize === 6 || rawSize === 12) ? rawSize : 6;
    var layoutCfg = perPage === 4
      ? { cols: 2, rows: 2, rowH: 6000, picMaxIn: 1.9, wordHp: 80 }
      : (perPage === 12
        ? { cols: 3, rows: 4, rowH: 3000, picMaxIn: 0.95, wordHp: 46 }
        : { cols: 2, rows: 3, rowH: 4000, picMaxIn: 1.4, wordHp: 64 });
    var showsRaw = String(o.shows || m.shows || 'both').trim().toLowerCase();
    var shows = (showsRaw === 'word' || showsRaw === 'picture') ? showsRaw : 'both';
    var linesOn = o.lines !== undefined ? !!o.lines : (m.lines !== undefined ? !!m.lines : true);
    var duplexOn = o.duplex === true || m.duplex === true;
    var pagesRaw = String(o.pages || m.pages || 'both').trim().toLowerCase();
    var pagesMode = (pagesRaw === 'cards' || pagesRaw === 'list') ? pagesRaw : 'both';

    var wcIsCheck = isCheckModeDocx(m, o);
    var rawCards = Array.isArray(m.cards) ? m.cards : (Array.isArray(m.words) ? m.words : []);
    var cards = rawCards.map(function (entry) {
      if (typeof entry === 'string') return { word: entry.trim(), displayWord: entry.trim(), pictureUri: '', definition: '', example: '', pos: '' };
      if (!entry || typeof entry !== 'object') return null;
      var w = String(entry.word || '').trim();
      var disp = wcIsCheck ? w : String(entry.displayWord || w).trim();
      var uri = extractImageUri(entry.pictureUri || entry.imgUri || entry.uri || entry.picture);
      var def = String(entry.definition || entry.meaning || '').trim();
      var ex = String(entry.example || '').trim();
      var pos = String(entry.pos || '').trim();
      return w ? { word: w, displayWord: disp || w, pictureUri: uri, definition: def, example: ex, pos: pos } : null;
    }).filter(Boolean);

    var wcGlossByWord = Object.create(null);
    var wcPrefLangs = [];
    if (!wcIsCheck) {
      var rawWcGloss = (o.bilingualGlossary && typeof o.bilingualGlossary === 'object' && !Array.isArray(o.bilingualGlossary))
        ? o.bilingualGlossary
        : ((m.bilingualGlossary && typeof m.bilingualGlossary === 'object' && !Array.isArray(m.bilingualGlossary)) ? m.bilingualGlossary : null);
      if (rawWcGloss) {
        var explicitWcLang = (o && typeof o.bilingualLang === 'string' && o.bilingualLang.trim()) ? resolveBilingualLang({}, o) : '';
        var modelWcLangs = [];
        var addWcLang = function (c) {
          var lc = String(c || '').trim().toLowerCase().split(/[-_]/)[0];
          if (lc && modelWcLangs.indexOf(lc) < 0) modelWcLangs.push(lc);
        };
        if (Array.isArray(o.homeLanguages)) o.homeLanguages.forEach(addWcLang);
        if (Array.isArray(m.homeLanguages)) m.homeLanguages.forEach(addWcLang);
        if (modelWcLangs.length > 1 && (!explicitWcLang || modelWcLangs.indexOf(explicitWcLang) >= 0)) {
          if (explicitWcLang) wcPrefLangs.push(explicitWcLang);
          modelWcLangs.forEach(function (lc) { if (wcPrefLangs.indexOf(lc) < 0) wcPrefLangs.push(lc); });
        } else if (explicitWcLang) {
          wcPrefLangs.push(explicitWcLang);
        } else if (modelWcLangs.length) {
          wcPrefLangs = modelWcLangs.slice();
        } else {
          var singleWc = resolveBilingualLang(m, o);
          if (singleWc) wcPrefLangs.push(singleWc);
        }
        Object.keys(rawWcGloss).forEach(function (rawTerm) {
          if (!rawTerm || rawTerm === '__proto__' || rawTerm === 'constructor' || rawTerm === 'prototype') return;
          var map = rawWcGloss[rawTerm];
          if (!map || typeof map !== 'object' || Array.isArray(map)) return;
          var key = String(rawTerm).replace(/\s+/g, ' ').trim().toLowerCase();
          if (!key) return;
          var normMap = Object.create(null);
          var codes = [];
          Object.keys(map).forEach(function (c) {
            if (c === '__proto__' || c === 'constructor' || c === 'prototype') return;
            if (typeof map[c] !== 'string' || !map[c].trim()) return;
            var lc = String(c).trim().toLowerCase().split(/[-_]/)[0];
            if (!lc || lc === '__proto__' || lc === 'constructor' || lc === 'prototype') return;
            if (!normMap[lc]) {
              normMap[lc] = map[c].trim();
              codes.push(lc);
            }
          });
          if (!codes.length) return;
          var matched = wcPrefLangs.length ? wcPrefLangs.filter(function (lc) { return codes.indexOf(lc) >= 0; }).slice(0, 3) : [];
          var useCodes = matched.length ? matched : codes.slice(0, 3);
          wcGlossByWord[key] = useCodes.map(function (lc) {
            return { code: lc, val: normMap[lc], rtl: isRtlLang(lc) };
          });
        });
      }
    }
    var wcGlossRuns = function (word, szHp) {
      if (wcIsCheck) return [];
      var pairs = wcGlossByWord[String(word || '').replace(/\s+/g, ' ').trim().toLowerCase()];
      if (!pairs || !pairs.length) return [];
      var out = [];
      pairs.forEach(function (pair, pi) {
        if (pi > 0) out.push(rXml('  \u00b7  ', { sz: szHp, color: '555555' }));
        out.push(rXml(pair.val, { sz: szHp, color: '333333', rtl: pair.rtl }));
      });
      return out;
    };

    var body = [];
    var borderSpec = linesOn
      ? 'w:val="dashed" w:sz="8" w:space="0" w:color="444444"'
      : 'w:val="single" w:sz="4" w:space="0" w:color="E5E5E5"';
    var colWidths = equalColWidths(contentW, layoutCfg.cols);

    function scaledWordHp(text, baseHp) {
      var len = String(text || '').length;
      if (len <= 7) return baseHp;
      if (len <= 11) return Math.max(28, Math.round(baseHp * 0.82));
      if (len <= 15) return Math.max(24, Math.round(baseHp * 0.68));
      return Math.max(22, Math.round(baseHp * 0.56));
    }

    if (!cards.length) {
      body.push(pXml([rXml(title, { bold: true, sz: d.titleHp })], { style: 'Title', before: 0, after: 100 }));
      body.push(pXml([rXml('No words are selected yet.', { italic: true, sz: d.bodyHp })], { before: 80, after: 80 }));
    } else {
      if (pagesMode !== 'list') {
        var totalPages = Math.ceil(cards.length / perPage);
        for (var pIdx = 0; pIdx < totalPages; pIdx++) {
          if (pIdx > 0) body.push(pageBreakXml());
          body.push(pXml([
            rXml(title + '  \u2014  ', { bold: true, sz: d.smallHp, color: '000000' }),
            rXml('Cards, page ' + (pIdx + 1) + ' of ' + totalPages + (linesOn ? ' (cut along dashed lines)' : ''), { sz: d.smallHp, color: '555555' })
          ], { before: 0, after: 80, keepNext: true }));

          var slice = cards.slice(pIdx * perPage, (pIdx + 1) * perPage);
          var tblRows = [];
          for (var r = 0; r < layoutCfg.rows; r++) {
            var cells = [];
            for (var c = 0; c < layoutCfg.cols; c++) {
              var card = slice[r * layoutCfg.cols + c];
              if (!card) {
                cells.push(cellXml(pXml('', { before: 0, after: 0 }), colWidths[c], { vAlign: 'center', padV: 90, padH: 90 }));
                continue;
              }
              var drawXml = (shows !== 'word' && card.pictureUri)
                ? imgReg.addImage(card.pictureUri, layoutCfg.picMaxIn, layoutCfg.picMaxIn * 0.9, card.word)
                : '';
              var showText = shows !== 'picture' || !drawXml;
              var cellParas = [];
              if (drawXml) {
                cellParas.push(pXml([drawingRunXml(drawXml)], { before: 20, after: showText ? 80 : 20, align: 'center' }));
              }
              if (showText) {
                var mainHp = scaledWordHp(card.displayWord, layoutCfg.wordHp);
                var subRuns = wcGlossRuns(card.word, Math.max(18, Math.round(mainHp * 0.42)));
                cellParas.push(pXml([
                  rXml(card.displayWord, { bold: true, sz: mainHp, color: '000000' })
                ], { before: drawXml ? 20 : 0, after: subRuns.length ? 30 : 0, align: 'center' }));
                if (subRuns.length) {
                  var subHasRtl = subRuns.some(function (r) { return String(r).indexOf('<w:rtl/>') >= 0; });
                  cellParas.push(pXml(subRuns, { before: 0, after: 0, align: 'center', bidi: subHasRtl }));
                }
              }
              cells.push(cellXml(cellParas, colWidths[c], { vAlign: 'center', padV: 110, padH: 100 }));
            }
            tblRows.push(rowXml(cells, { cantSplit: true, height: layoutCfg.rowH, hRule: 'exact' }));
          }
          body.push(tableXml(colWidths, tblRows, { borders: borderSpec, padV: 90, padH: 90 }));

          if (duplexOn) {
            body.push(pageBreakXml());
            body.push(pXml([
              rXml(title + '  \u2014  ', { bold: true, sz: d.smallHp, color: '000000' }),
              rXml('Card Backs, page ' + (pIdx + 1) + ' of ' + totalPages + ' (print double-sided, flip on long edge)', { sz: d.smallHp, color: '555555' })
            ], { before: 0, after: 80, keepNext: true }));
            var backRows = [];
            for (var br = 0; br < layoutCfg.rows; br++) {
              var bCells = [];
              for (var bc = 0; bc < layoutCfg.cols; bc++) {
                // Mirror columns horizontally so each card back aligns behind its front when flipped on long edge
                var mirrorCol = layoutCfg.cols - 1 - bc;
                var bCard = slice[br * layoutCfg.cols + mirrorCol];
                if (!bCard) {
                  bCells.push(cellXml(pXml('', { before: 0, after: 0 }), colWidths[bc], { vAlign: 'center', padV: 90, padH: 90 }));
                  continue;
                }
                var backParas = [];
                var headRuns = [rXml(bCard.displayWord, { bold: true, sz: Math.max(24, Math.round(layoutCfg.wordHp * 0.44)), color: '000000' })];
                if (bCard.pos) headRuns.push(rXml('  (' + bCard.pos + ')', { italic: true, sz: d.smallHp, color: '555555' }));
                backParas.push(pXml(headRuns, { before: 0, after: 60, align: 'center' }));
                if (bCard.definition) {
                  backParas.push(pXml([rXml(bCard.definition, { sz: d.bodyHp, color: '000000' })], { before: 20, after: bCard.example ? 60 : 20, align: 'center' }));
                } else {
                  backParas.push(pXml([rXml('Definition / Notes: ____________________________', { sz: d.smallHp, color: '555555' })], { before: 40, after: 40, align: 'center' }));
                }
                if (bCard.example) {
                  backParas.push(pXml([rXml('\u201c' + bCard.example + '\u201d', { italic: true, sz: d.smallHp, color: '333333' })], { before: 20, after: 30, align: 'center' }));
                }
                var bGloss = wcGlossRuns(bCard.word, d.smallHp);
                if (bGloss.length) {
                  var bHasRtl = bGloss.some(function (r) { return String(r).indexOf('<w:rtl/>') >= 0; });
                  backParas.push(pXml(bGloss, { before: 20, after: 0, align: 'center', bidi: bHasRtl }));
                }
                bCells.push(cellXml(backParas, colWidths[bc], { vAlign: 'center', padV: 110, padH: 100 }));
              }
              backRows.push(rowXml(bCells, { cantSplit: true, height: layoutCfg.rowH, hRule: 'exact' }));
            }
            body.push(tableXml(colWidths, backRows, { borders: borderSpec, padV: 90, padH: 90 }));
          }
        }
      }

      if (pagesMode !== 'cards') {
        if (pagesMode === 'both') body.push(pageBreakXml());
        body.push(pXml([rXml(title + ' \u2014 Word List', { bold: true, sz: d.titleHp, color: '000000' })], {
          style: 'Title',
          before: 0,
          after: 60,
          keepNext: true
        }));
        body.push(pXml([rXml(cards.length + (cards.length === 1 ? ' word' : ' words'), { italic: true, sz: d.smallHp, color: '444444' })], {
          before: 0,
          after: 120,
          borders: { bottom: 'w:val="single" w:sz="10" w:space="4" w:color="000000"' }
        }));
        var listCols = cards.length <= 12 ? 1 : (cards.length <= 26 ? 2 : 3);
        var perCol = Math.ceil(cards.length / listCols);
        var lw = equalColWidths(contentW, listCols);
        var listRows = [];
        for (var lr = 0; lr < perCol; lr++) {
          var lCells = [];
          for (var lc = 0; lc < listCols; lc++) {
            var idx = lc * perCol + lr;
            var entry = cards[idx];
            var listRuns = null;
            if (entry) {
              listRuns = [
                rXml((idx + 1) + '.  ', { bold: true, sz: d.bodyHp, color: '555555' }),
                rXml(entry.displayWord, { bold: true, sz: d.wordHp - 2, color: '000000' })
              ];
              var wlSub = wcGlossRuns(entry.word, d.smallHp);
              if (wlSub.length) {
                listRuns.push(rXml('  \u2014  ', { sz: d.smallHp, color: '555555' }));
                listRuns = listRuns.concat(wlSub);
              }
            }
            var wlHasRtl = listRuns ? listRuns.some(function (r) { return String(r).indexOf('<w:rtl/>') >= 0; }) : false;
            lCells.push(cellXml(
              listRuns ? pXml(listRuns, { before: 40, after: 40, bidi: wlHasRtl }) : pXml('', { before: 0, after: 0 }),
              lw[lc],
              { padV: 50, padH: 80 }
            ));
          }
          listRows.push(rowXml(lCells, { cantSplit: true }));
        }
        body.push(tableXml(lw, listRows, { borders: 'none', padV: 40, padH: 60 }));
      }
    }

    body.push(creditsFooterXml(resolveCredits(m, o), d));
    var filename = ensureDocxFilename(o.filename, slug(title, 'word-cards') + '-word-cards');
    return packageDocx(body.join('\n'), d, filename, o, imgReg, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 10c. Symbol Runner Practice Pack (.docx) — 5x8 RAN Grid + Flashcards/CCC + Teacher Key
  // ---------------------------------------------------------------------------
  function formatSrSymbolPrompt(it) {
    if (!it) return '';
    if (typeof it === 'string' || typeof it === 'number') return String(it);
    if (it.dots > 0) {
      var dotCount = Math.max(1, Math.min(12, Math.floor(Number(it.dots) || 1)));
      var dotsStr = new Array(dotCount + 1).join('\u25CF ');
      if (it.category === 'quantity_stroop' && it.display) {
        return dotsStr.trim() + ' [' + String(it.display) + ']';
      }
      return dotsStr.trim();
    }
    if (it.category === 'size_stroop' && it.sizePair) {
      return String(it.sizePair.left || '') + ' | ' + String(it.sizePair.right || '');
    }
    if (it.category === 'color_stroop') {
      return (it.stroopShape ? String(it.stroopShape) + ' ' : '') + String(it.stroopWord || it.display || '');
    }
    return String(it.display != null ? it.display : (it.answer != null ? it.answer : ''));
  }

  function buildSymbolRunnerDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density || 'standard');
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var title = String(o.title || m.title || 'Symbol Runner Practice').trim() || 'Symbol Runner Practice';
    var modeLabel = String(o.modeLabel || m.modeLabel || m.modeName || m.mode || '').trim();
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || modeLabel || '')).trim();
    var ruleText = String(o.directions || o.rule || m.directions || m.rule || 'Name across each row from left to right as accurately and smoothly as you can.').trim();
    var headerFields = o.headerFields || m.headerFields || {};
    var answerKeyOn = o.answerKeyOn !== undefined ? !!o.answerKeyOn
      : (o.answerKey !== undefined ? !!o.answerKey : (m.answerKeyOn !== undefined ? !!m.answerKeyOn : true));

    var srIsCheckDocx = isCheckModeDocx(m, o);
    var variant = String(o.variant || m.variant || 'all').trim().toLowerCase();
    var includeRan = o.includeRan !== undefined ? !!o.includeRan
      : (m.includeRan !== undefined ? !!m.includeRan : (variant === 'all' || variant === 'ran'));
    var includeFlashcards = srIsCheckDocx ? false : (o.includeFlashcards !== undefined ? !!o.includeFlashcards
      : (m.includeFlashcards !== undefined ? !!m.includeFlashcards : (variant === 'all' || variant === 'flashcards')));
    var includeCcc = srIsCheckDocx ? false : (o.includeCcc !== undefined ? !!o.includeCcc
      : (m.includeCcc !== undefined ? !!m.includeCcc : (variant === 'all' || variant === 'ccc')));

    var rawPool = Array.isArray(m.items) && m.items.length ? m.items
      : (Array.isArray(m.pool) && m.pool.length ? m.pool
        : (Array.isArray(m.symbols) ? m.symbols : []));
    var normItem = function (entry) {
      if (typeof entry === 'string' || typeof entry === 'number') {
        var s = String(entry).trim();
        return s ? { display: s, answer: s, promptRule: '', pictureUri: '' } : null;
      }
      if (!entry || typeof entry !== 'object') return null;
      var disp = String(entry.display != null ? entry.display : (entry.symbol != null ? entry.symbol : (entry.answer != null ? entry.answer : ''))).trim();
      var ans = String(entry.answer != null ? entry.answer : disp).trim();
      if (!disp && !ans && !(Number(entry.dots) > 0)) return null;
      return Object.assign({}, entry, {
        display: disp || ans,
        answer: ans || disp,
        promptRule: String(entry.promptRule || entry.rule || '').trim(),
        pictureUri: extractImageUri(entry.pictureUri || entry.imgUri || entry.uri || entry.picture)
      });
    };

    var uniquePool = [];
    var seenKeys = Object.create(null);
    rawPool.forEach(function (entry) {
      var ni = normItem(entry);
      if (!ni) return;
      var k = ni.display + '||' + ni.answer + '||' + String(ni.dots || 0);
      if (seenKeys[k]) return;
      seenKeys[k] = true;
      uniquePool.push(ni);
    });

    var ranItems = [];
    if (Array.isArray(m.ranItems) && m.ranItems.length) {
      ranItems = m.ranItems.map(normItem).filter(Boolean).slice(0, 40);
    } else if (uniquePool.length) {
      for (var ri = 0; ri < 40; ri++) {
        ranItems.push(uniquePool[ri % uniquePool.length]);
      }
    }
    if (!uniquePool.length && ranItems.length) {
      ranItems.forEach(function (ni) {
        var k = ni.display + '||' + ni.answer + '||' + String(ni.dots || 0);
        if (!seenKeys[k]) {
          seenKeys[k] = true;
          uniquePool.push(ni);
        }
      });
    }

    var imgReg = createImageRegistry();
    var body = [];
    var hasRenderedPart = false;
    var srBiDirXml = buildBilingualDirectionsBoxXml(resolveBilingualLang(m, o), 'symbol_runner', d, contentW);
    var srBiDirEmitted = false;
    var srGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
    var rawSrEx = !srIsCheckDocx && Array.isArray(o.workedExamples || m.workedExamples) ? (o.workedExamples || m.workedExamples) : [];
    var srExamples = rawSrEx.map(function (ex) {
      if (typeof ex === 'string') return { label: 'Worked example', text: ex.replace(/\s+/g, ' ').trim() };
      if (!ex || typeof ex !== 'object') return null;
      var txt = String(ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
      if (!txt) return null;
      return { label: String(ex.label || 'Worked example').replace(/\s+/g, ' ').trim(), text: txt };
    }).filter(Boolean).slice(0, 4);
    var srMetaEmitted = false;
    var emitSrMetaBoxesOnce = function () {
      if (srMetaEmitted) return;
      srMetaEmitted = true;
      if (srBiDirXml && !srBiDirEmitted) {
        body.push(srBiDirXml);
        srBiDirEmitted = true;
      }
      if (srGlossXml) body.push(srGlossXml);
      if (srExamples.length) {
        var srExParas = [
          pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 35, keepNext: true })
        ];
        srExamples.forEach(function (ex) {
          srExParas.push(pXml([
            rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' }),
            rXml(ex.text, { sz: d.smallHp, color: '222222' })
          ], { before: 15, after: 25, indentLeft: 180, hanging: 180 }));
        });
        body.push(shadedBoxXml(srExParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 60, padH: 95, cantSplit: true }));
      }
    };

    // 1. 5x8 Rapid Naming (RAN) Grid
    if (includeRan) {
      hasRenderedPart = true;
      body.push(buildWorksheetHeaderXml(title + ' \u2014 5\u00d78 Naming Grid', subtitle, headerFields, d, contentW, false));
      body.push(pXml([
        rXml('Seconds used (max 60 s): ', { bold: true, sz: d.smallHp }),
        rXml('____________      ', { sz: d.smallHp }),
        rXml('Directions: ', { bold: true, sz: d.smallHp }),
        rXml(ruleText, { italic: true, sz: d.smallHp, color: '222222' })
      ], { before: 80, after: 100, keepNext: true }));
      emitSrMetaBoxesOnce();

      if (ranItems.length) {
        var ranCols = 8;
        var ranRowsCount = Math.max(1, Math.min(5, Math.ceil(ranItems.length / ranCols)));
        var ranWidths = equalColWidths(contentW, ranCols);
        var ranRows = [];
        for (var r = 0; r < ranRowsCount; r++) {
          var rowCells = [];
          for (var c = 0; c < ranCols; c++) {
            var idx = r * ranCols + c;
            var cellItem = idx < ranItems.length ? ranItems[idx] : null;
            if (!cellItem) {
              rowCells.push(cellXml(pXml('', { before: 0, after: 0 }), ranWidths[c], { vAlign: 'center', padV: 45, padH: 35 }));
              continue;
            }
            var symText = formatSrSymbolPrompt(cellItem);
            var symHp = symText.length > 6 ? Math.max(18, d.bodyHp) : (symText.length > 3 ? Math.max(22, d.wordHp - 2) : Math.max(28, d.wordHp + 6));
            var symRuns;
            if (cellItem.category === 'flanker' && symText.length >= 3) {
              var mid = cellItem.flankerCenter != null ? Number(cellItem.flankerCenter) : Math.floor(symText.length / 2);
              symRuns = [];
              for (var fi = 0; fi < symText.length; fi++) {
                symRuns.push(rXml(symText.charAt(fi), { bold: true, underline: fi === mid, sz: symHp, color: '000000' }));
              }
            } else {
              symRuns = [rXml(symText, { bold: true, sz: symHp, color: '000000' })];
            }
            rowCells.push(cellXml([
              pXml([rXml(String(idx + 1), { sz: 14, color: '666666' })], { before: 0, after: 15, align: 'left' }),
              pXml(symRuns, { before: 10, after: 30, align: 'center' })
            ], ranWidths[c], { vAlign: 'center', padV: 40, padH: 35 }));
          }
          ranRows.push(rowXml(rowCells, { cantSplit: true, height: 1020, hRule: 'atLeast' }));
        }
        body.push(tableXml(ranWidths, ranRows, {
          borders: 'w:val="single" w:sz="10" w:space="0" w:color="000000"',
          padV: 40,
          padH: 35
        }));
      } else {
        body.push(pXml([rXml('No symbols are available yet.', { italic: true, sz: d.bodyHp })], { before: 80, after: 80 }));
      }
    }

    // 2. Cut-and-Fold Flashcards Table
    if (includeFlashcards && uniquePool.length) {
      if (hasRenderedPart) body.push(pageBreakXml());
      hasRenderedPart = true;
      body.push(sectionHeadXml(title + ' \u2014 Cut-and-Fold Flashcards', 'Cut across each row, fold along the center dashed line, and tape or glue front to back.', d, false));
      emitSrMetaBoxesOnce();
      var fcWidths = equalColWidths(contentW, 2);
      var fcRows = [
        rowXml([
          cellXml(pXml([rXml('Front (Prompt)', { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: 'center' }), fcWidths[0], { shade: 'EFEFEF', padV: 50, padH: 80 }),
          cellXml(pXml([rXml('Back (Answer & Cue)', { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: 'center' }), fcWidths[1], { shade: 'EFEFEF', padV: 50, padH: 80 })
        ], { cantSplit: true, header: true })
      ];
      uniquePool.forEach(function (it) {
        var frontTxt = formatSrSymbolPrompt(it);
        var picDraw = it.pictureUri ? imgReg.addImage(it.pictureUri, 0.55, 0.55, it.answer || frontTxt) : null;
        var backRuns = [];
        if (picDraw) {
          backRuns.push(drawingRunXml(picDraw));
          backRuns.push(rXml('   ', { sz: d.bodyHp }));
        }
        backRuns.push(rXml(String(it.answer || ''), { bold: true, sz: d.wordHp, color: '000000' }));
        var backParas = [pXml(backRuns, { before: 20, after: it.promptRule ? 25 : 20, align: 'center' })];
        if (it.promptRule) {
          backParas.push(pXml([rXml(it.promptRule, { italic: true, sz: d.smallHp, color: '333333' })], { before: 0, after: 15, align: 'center' }));
        }
        fcRows.push(rowXml([
          cellXml(
            pXml([rXml(frontTxt, { bold: true, sz: frontTxt.length > 6 ? d.wordHp : d.wordHp + 10, color: '000000' })], { before: 30, after: 30, align: 'center' }),
            fcWidths[0],
            {
              vAlign: 'center',
              padV: 80,
              padH: 80,
              borders: { right: 'w:val="dashed" w:sz="10" w:space="0" w:color="444444"' }
            }
          ),
          cellXml(backParas, fcWidths[1], { vAlign: 'center', padV: 80, padH: 80 })
        ], { cantSplit: true, height: 1120, hRule: 'atLeast' }));
      });
      body.push(tableXml(fcWidths, fcRows, {
        borders: 'w:val="single" w:sz="10" w:space="0" w:color="000000"',
        padV: 70,
        padH: 80
      }));
    }

    // 3. Cover, Copy, Compare (CCC) Practice Table
    if (includeCcc && uniquePool.length) {
      if (hasRenderedPart) body.push(pageBreakXml());
      hasRenderedPart = true;
      body.push(sectionHeadXml(
        title + ' \u2014 Cover, Copy, Compare Sheet',
        '1) Look at and say the item aloud. 2) Fold or cover column 1 and write from memory in column 2. 3) Uncover to check, then write once more in column 3.',
        d,
        false
      ));
      emitSrMetaBoxesOnce();
      var cccItems = uniquePool.slice(0, 20);
      var wNum = 600;
      var wStudy = Math.round((contentW - wNum) * 0.34);
      var wWrite = Math.floor((contentW - wNum - wStudy) / 2);
      var wRetry = contentW - wNum - wStudy - wWrite;
      var cccWidths = [wNum, wStudy, wWrite, wRetry];
      var cccRows = [
        rowXml([
          cellXml(pXml([rXml('#', { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: 'center' }), cccWidths[0], { shade: 'EFEFEF', padV: 50, padH: 50 }),
          cellXml(pXml([rXml('1. Look & Say (Fold to Cover)', { bold: true, sz: d.smallHp })], { before: 20, after: 20 }), cccWidths[1], { shade: 'EFEFEF', padV: 50, padH: 80 }),
          cellXml(pXml([rXml('2. Cover & Write', { bold: true, sz: d.smallHp })], { before: 20, after: 20 }), cccWidths[2], { shade: 'EFEFEF', padV: 50, padH: 80 }),
          cellXml(pXml([rXml('3. Check & Write Again', { bold: true, sz: d.smallHp })], { before: 20, after: 20 }), cccWidths[3], { shade: 'EFEFEF', padV: 50, padH: 80 })
        ], { cantSplit: true, header: true })
      ];
      cccItems.forEach(function (it, idx) {
        var promptTxt = formatSrSymbolPrompt(it);
        var modelTxt = (promptTxt && promptTxt !== it.answer) ? (promptTxt + '  \u2192  ' + it.answer) : it.answer;
        var cccPic = it.pictureUri ? imgReg.addImage(it.pictureUri, 0.38, 0.38, it.answer || promptTxt) : null;
        var studyRuns = [];
        if (cccPic) {
          studyRuns.push(drawingRunXml(cccPic));
          studyRuns.push(rXml('  ', { sz: d.bodyHp }));
        }
        studyRuns.push(rXml(modelTxt, { bold: true, sz: d.bodyHp + 2 }));
        cccRows.push(rowXml([
          cellXml(pXml([rXml(String(idx + 1), { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: 'center' }), cccWidths[0], { vAlign: 'center', padV: 55, padH: 40 }),
          cellXml(pXml(studyRuns, { before: 20, after: 20 }), cccWidths[1], {
            vAlign: 'center',
            padV: 55,
            padH: 80,
            borders: { right: 'w:val="dashed" w:sz="10" w:space="0" w:color="444444"' }
          }),
          cellXml(writingLineXml(d, { height: 220, after: 20 }), cccWidths[2], { vAlign: 'bottom', padV: 55, padH: 80 }),
          cellXml(writingLineXml(d, { height: 220, after: 20 }), cccWidths[3], { vAlign: 'bottom', padV: 55, padH: 80 })
        ], { cantSplit: true, height: 640, hRule: 'atLeast' }));
      });
      body.push(tableXml(cccWidths, cccRows, {
        borders: 'w:val="single" w:sz="8" w:space="0" w:color="000000"',
        padV: 55,
        padH: 80
      }));
    }

    if (resolveSelfReflection(m, o)) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }

    body.push(creditsFooterXml(resolveCredits(m, o), d));

    // 4. Teacher Answer Key & 60-Second Scoring Key
    if (answerKeyOn && (ranItems.length || uniquePool.length)) {
      body.push(pageBreakXml());
      body.push(shadedBoxXml(
        pXml([rXml(KEY_NOTICE, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 20, after: 20 }),
        contentW,
        d,
        { shade: 'F0F0F0', borderSz: 12, padV: 70, padH: 120 }
      ));
      body.push(pXml([rXml(title + ' \u2014 Teacher Key & 60-Second Scoring Record', { bold: true, sz: d.titleHp - 4, color: '000000' })], {
        style: 'Heading1',
        before: 160,
        after: 80,
        keepNext: true
      }));

      if (includeRan && ranItems.length) {
        body.push(pXml([rXml('5\u00d78 Rapid Naming Grid Key (1\u2013' + ranItems.length + ')', { bold: true, sz: d.headingHp - 2 })], {
          style: 'Heading2',
          before: 100,
          after: 50,
          keepNext: true
        }));
        var keyStr = ranItems.map(function (it, idx) {
          return (idx + 1) + '. ' + String(it.answer || '');
        }).join('    ');
        body.push(shadedBoxXml([
          pXml([rXml(keyStr, { sz: d.smallHp, color: '000000' })], { before: 20, after: 50, line: Math.round(d.lineTw * 1.2) }),
          pXml([rXml('Row 1 (1\u20138): \u2610    Row 2 (9\u201316): \u2610    Row 3 (17\u201324): \u2610    Row 4 (25\u201332): \u2610    Row 5 (33\u201340): \u2610', { sz: d.smallHp })], { before: 20, after: 40 }),
          pXml([rXml('Total Named (0\u201340): ________      Errors: ________      Self-Corrections: ________      Items Correct / 60 s: ________', { bold: true, sz: d.smallHp })], { before: 20, after: 20 })
        ], contentW, d, { shade: 'FAFAFA', borderSz: 8, padV: 65, padH: 100 }));
        body.push(pXml('', { before: 40, after: 40 }));
      }

      if (uniquePool.length) {
        body.push(pXml([rXml('Symbol Set Answer Key', { bold: true, sz: d.headingHp - 2 })], {
          style: 'Heading2',
          before: 100,
          after: 50,
          keepNext: true
        }));
        var kNum = 680;
        var kPrompt = Math.round((contentW - kNum) * 0.34);
        var kAns = Math.round((contentW - kNum) * 0.28);
        var kRule = contentW - kNum - kPrompt - kAns;
        var kWidths = [kNum, kPrompt, kAns, kRule];
        var kRows = [
          rowXml(['#', 'Prompt', 'Answer', 'Rule / Note'].map(function (txt, ci) {
            return cellXml(
              pXml([rXml(txt, { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: ci === 0 ? 'center' : 'left' }),
              kWidths[ci],
              { shade: 'EFEFEF', padV: 50, padH: 70 }
            );
          }), { cantSplit: true, header: true })
        ];
        uniquePool.forEach(function (it, idx) {
          kRows.push(rowXml([
            cellXml(pXml([rXml(String(idx + 1), { bold: true, sz: d.smallHp })], { before: 15, after: 15, align: 'center' }), kWidths[0], { padV: 45, padH: 45 }),
            cellXml(pXml([rXml(formatSrSymbolPrompt(it), { bold: true, sz: d.smallHp })], { before: 15, after: 15 }), kWidths[1], { padV: 45, padH: 70 }),
            cellXml(pXml([rXml(String(it.answer || ''), { sz: d.smallHp })], { before: 15, after: 15 }), kWidths[2], { padV: 45, padH: 70 }),
            cellXml(pXml([rXml(it.promptRule || modeLabel || '\u2014', { sz: d.smallHp, color: '333333' })], { before: 15, after: 15 }), kWidths[3], { padV: 45, padH: 70 })
          ], { cantSplit: true }));
        });
        body.push(tableXml(kWidths, kRows, {
          borders: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
          padV: 45,
          padH: 70
        }));
      }
    }

    var filename = ensureDocxFilename(o.filename, slug(title, 'symbol-runner') + '-symbol-runner');
    return packageDocx(body.join('\n'), d, filename, o, imgReg, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 10d. Unit Playlist Student Passport & Stage Checklist (.docx)
  // ---------------------------------------------------------------------------
  function buildPlaylistPassportDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density || 'standard');
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var baseTitle = String(o.title || m.title || 'Unit Learning Playlist').trim() || 'Unit Learning Playlist';
    var title = /passport/i.test(baseTitle) ? baseTitle : (baseTitle + ' \u2014 Unit Passport');
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || 'Student station tracker & stage checklist')).trim();
    var headerFields = o.headerFields || m.headerFields || {};
    var stages = (Array.isArray(m.stages) ? m.stages : []).filter(function (st) {
      return st && typeof st === 'object';
    });
    var isCheckPlaylist = isCheckModeDocx(m, o);
    var homeLanguages = Array.isArray(m.homeLanguages) ? m.homeLanguages.filter(Boolean) : [];
    var adaptiveScaffold = !isCheckPlaylist && !!m.adaptiveScaffold;
    var stationMode = !!m.stationMode;

    var body = [];
    body.push(buildWorksheetHeaderXml(title, subtitle, headerFields, d, contentW, false));

    var introParts = [
      String(o.directions || m.directions || 'Complete each stage in order and check off your progress as you go.').trim()
    ];
    if (homeLanguages.length && !isCheckPlaylist) {
      introParts.push('Home-language directions available in file: ' + homeLanguages.join(', ') + '.');
    }
    if (isCheckPlaylist) {
      introParts.push('Check mode: hints, worked examples, and bilingual glossary are omitted.');
    } else if (adaptiveScaffold) {
      introParts.push('Step-by-step hints and stretch challenges are turned on.');
    }
    if (stationMode) {
      introParts.push('Station Mode is enabled (reset between students on shared devices).');
    }
    body.push(pXml('', { before: 40, after: 20 }));
    body.push(shadedBoxXml(
      pXml([rXml(introParts.join(' '), { italic: true, sz: d.dirHp, color: '222222' })], { before: 15, after: 15 }),
      contentW,
      d,
      { shade: 'F5F5F5', borderSz: 8, padV: 60, padH: 100 }
    ));

    var plBiLang = !isCheckPlaylist ? resolveBilingualLang(m, o) : '';
    if (plBiLang) {
      body.push(buildBilingualDirectionsBoxXml(plBiLang, 'playlist', d, contentW));
    }

    var plGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
    if (plGlossXml) body.push(plGlossXml);

    var rawPlEx = (!isCheckModeDocx(m, o) && Array.isArray(o.workedExamples || m.workedExamples)) ? (o.workedExamples || m.workedExamples) : [];
    var plExamples = rawPlEx.map(function (ex) {
      if (typeof ex === 'string') return { label: 'Worked example', text: ex.replace(/\s+/g, ' ').trim() };
      if (!ex || typeof ex !== 'object') return null;
      var txt = String(ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
      if (!txt) return null;
      return { label: String(ex.label || 'Worked example').replace(/\s+/g, ' ').trim(), text: txt };
    }).filter(Boolean).slice(0, 4);
    if (plExamples.length) {
      var plExParas = [
        pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 35, keepNext: true })
      ];
      plExamples.forEach(function (ex) {
        plExParas.push(pXml([
          rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' }),
          rXml(ex.text, { sz: d.smallHp, color: '222222' })
        ], { before: 15, after: 25, indentLeft: 180, hanging: 180 }));
      });
      body.push(shadedBoxXml(plExParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 60, padH: 95, cantSplit: true }));
    }

    body.push(sectionHeadXml('Unit Stages & Progress Checklist', 'Check each box as you start, finish, and review feedback for every stage.', d, false));

    if (!stages.length) {
      body.push(pXml([rXml('No unit stages are selected yet.', { italic: true, sz: d.bodyHp })], { before: 80, after: 80 }));
    } else {
      var badgeW = 1320;
      var detailW = contentW - badgeW;
      var stageRows = [
        rowXml([
          cellXml(pXml([rXml('Stage', { bold: true, sz: d.smallHp })], { before: 20, after: 20, align: 'center' }), badgeW, { shade: 'EFEFEF', vAlign: 'center', padV: 55, padH: 60 }),
          cellXml(pXml([rXml('Activity, Domain, Checkboxes & Notes', { bold: true, sz: d.smallHp })], { before: 20, after: 20 }), detailW, { shade: 'EFEFEF', vAlign: 'center', padV: 55, padH: 90 })
        ], { cantSplit: true, header: true })
      ];

      var anyStageCheck = isCheckPlaylist || stages.some(function (st) {
        return st.mode === 'probe' || st.mode === 'check' || st.isCheck === true;
      });
      var anyStagePractice = !isCheckPlaylist && stages.some(function (st) {
        return !(st.mode === 'probe' || st.mode === 'check' || st.isCheck === true);
      });
      stages.forEach(function (st, idx) {
        var stageNum = idx + 1;
        var stLabel = String(st.label || st.title || st.activity || ('Stage ' + stageNum)).trim();
        var stDomain = String(st.domain || '').trim();
        var stIsCheck = isCheckPlaylist || st.mode === 'probe' || st.mode === 'check' || st.isCheck === true;
        var itemCnt = Number(st.itemCount) || 0;
        var metaBits = [];
        if (stDomain) metaBits.push(stDomain);
        if (stIsCheck) metaBits.push('Check');
        else if (anyStageCheck && anyStagePractice) metaBits.push('Practice');
        if (itemCnt > 0) metaBits.push(itemCnt + (itemCnt === 1 ? ' item' : ' items'));
        var stSummary = String(st.summary || st.description || '').trim();
        var stNote = String(st.notes || st.note || '').trim();

        var badgeParas = [
          pXml([rXml('STAGE ' + stageNum, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 20, after: (stDomain || stIsCheck) ? 15 : 15, align: 'center' })
        ];
        if (stDomain) {
          badgeParas.push(pXml([rXml(stDomain, { italic: true, sz: Math.max(16, d.smallHp - 2), color: '333333' })], { before: 0, after: stIsCheck ? 10 : 15, align: 'center' }));
        }
        if (stIsCheck) {
          badgeParas.push(pXml([rXml('[CHECK]', { bold: true, sz: Math.max(16, d.smallHp - 2), color: '000000' })], { before: 0, after: 10, align: 'center' }));
        } else if (anyStageCheck && anyStagePractice) {
          badgeParas.push(pXml([rXml('[PRACTICE]', { sz: Math.max(16, d.smallHp - 2), color: '444444' })], { before: 0, after: 10, align: 'center' }));
        }

        var detailParas = [
          pXml([
            rXml(stLabel, { bold: true, sz: d.bodyHp + 2, color: '000000' }),
            metaBits.length ? rXml('   (' + metaBits.join(' \u00b7 ') + ')', { sz: d.smallHp, color: '444444' }) : ''
          ].filter(Boolean), { before: 15, after: 35 })
        ];
        if (stSummary) {
          detailParas.push(pXml([rXml(stSummary, { italic: true, sz: d.smallHp, color: '333333' })], { before: 0, after: 30 }));
        }
        if (stIsCheck) {
          detailParas.push(pXml([rXml('Check stage: hints, worked examples, and bilingual glossary are omitted.', { italic: true, sz: Math.max(16, d.smallHp - 1), color: '222222' })], { before: 0, after: 30 }));
        }
        detailParas.push(pXml([
          rXml(stIsCheck
            ? '\u2610 Started      \u2610 Finished check      \u2610 Saved / scanned result'
            : '\u2610 Started      \u2610 Finished stage      \u2610 Checked feedback', { bold: true, sz: d.smallHp, color: '000000' })
        ], { before: 15, after: 45 }));
        detailParas.push(pXml([
          rXml('My quick note or question: ', { bold: true, sz: Math.max(16, d.smallHp - 1), color: '333333' }),
          rXml(stNote || '__________________________________________________', { sz: Math.max(16, d.smallHp - 1), color: '444444' })
        ], { before: 10, after: 20 }));

        stageRows.push(rowXml([
          cellXml(badgeParas, badgeW, { shade: 'F5F5F5', vAlign: 'center', padV: 75, padH: 60 }),
          cellXml(detailParas, detailW, { vAlign: 'top', padV: 75, padH: 100 })
        ], { cantSplit: true }));
      });

      body.push(tableXml([badgeW, detailW], stageRows, {
        borders: 'w:val="single" w:sz="8" w:space="0" w:color="000000"',
        padV: 70,
        padH: 85
      }));
    }

    // Final Unit Completion & Reflection Box
    body.push(pXml('', { before: 70, after: 20 }));
    var finishParas = [
      pXml([rXml('Unit Completion & Reflection', { bold: true, sz: d.headingHp - 2, color: '000000' })], { before: 15, after: 45, keepNext: true }),
      pXml([rXml('\u2610  All ' + stages.length + (stages.length === 1 ? ' stage' : ' stages') + ' completed and final work saved.', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 10, after: 55 }),
      pXml([rXml('One support that helped me during this unit:', { bold: true, sz: d.smallHp, color: '222222' })], { before: 10, after: 20 }),
      writingLineXml(d, { height: 280, after: 25 })
    ];
    body.push(shadedBoxXml(finishParas, contentW, d, {
      shade: 'FAFAFA',
      borderSz: 10,
      padV: 75,
      padH: 110,
      cantSplit: true
    }));

    body.push(creditsFooterXml(resolveCredits(m, o), d));
    var filename = ensureDocxFilename(o.filename, slug(baseTitle, 'unit-playlist') + '-unit-passport');
    return packageDocx(body.join('\n'), d, filename, o, null, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 10b. Literacy CBM 2-Page Examiner Sheet (.docx) — NWF, LNF, RAN, ORF
  // ---------------------------------------------------------------------------
  function buildLiteracyCbmDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var fd = m.formData && typeof m.formData === 'object' ? m.formData : {};
    var kind = String(m.kind || fd.kind || 'ORF').trim().toUpperCase();
    if (kind !== 'NWF' && kind !== 'LNF' && kind !== 'RAN' && kind !== 'ORF') kind = 'ORF';

    var d = resolveDensity(o.density || m.density || 'compact');
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var contentW = pageSize.width - (d.margin * 2);

    var defaultNames = {
      NWF: 'Nonsense Word Fluency (NWF)',
      LNF: 'Letter Naming Fluency (LNF)',
      RAN: 'Rapid Automatized Naming (RAN)',
      ORF: 'Oral Reading Fluency (ORF)'
    };
    var defaultUnits = {
      NWF: 'CLS/min',
      LNF: 'LPM',
      RAN: 'Seconds (50 items)',
      ORF: 'WCPM'
    };
    var measureName = String(fd.name || defaultNames[kind] || kind).trim();
    var grade = String(m.grade || fd.grade || fd.passageGrade || '').trim();
    var formCode = String(m.form || fd.form || 'A').trim();
    var unitLabel = String(fd.unitLabel || defaultUnits[kind] || 'Score').trim();
    var learnerLabel = String(m.learner || '').trim();
    var examinerLabel = String(m.examiner || '').trim();
    var dateLabel = String(m.date || '').trim();

    var lines = Array.isArray(fd.lines) && fd.lines.length
      ? fd.lines
      : (Array.isArray(m.lines) ? m.lines : []);
    if (!lines.length && Array.isArray(fd.items) && fd.items.length) {
      var perRowFallback = kind === 'LNF' ? 10 : (kind === 'ORF' ? 12 : 5);
      var runCum = 0;
      for (var fi = 0; fi < fd.items.length; fi += perRowFallback) {
        var slice = fd.items.slice(fi, fi + perRowFallback).map(function (it) {
          return typeof it === 'string' ? it : String((it && (it.label || it.word || it.letter || it.value)) || '');
        });
        runCum += kind === 'NWF'
          ? slice.reduce(function (acc, w) { return acc + Math.max(1, w.length); }, 0)
          : slice.length;
        lines.push({
          lineNum: Math.floor(fi / perRowFallback) + 1,
          items: slice,
          rowCount: slice.length,
          cumulative: runCum
        });
      }
    }

    var totalCount = Number(fd.totalCount) || (lines.length ? Number(lines[lines.length - 1].cumulative) || 0 : 0);
    var studentTitle = kind === 'ORF'
      ? String(fd.title || m.title || (measureName + ' \u2014 Form ' + formCode)).trim()
      : String(fd.title || (measureName + ' \u2014 Form ' + formCode)).trim();
    var studentDirections = String(fd.studentDirections || (
      kind === 'ORF'
        ? 'Read this passage aloud at your normal reading pace until the teacher says stop.'
        : (kind === 'RAN'
          ? 'Name each item across each row from left to right as fast and accurately as you can.'
          : (kind === 'LNF'
            ? 'Say the name of each letter across each row from left to right until the teacher says stop.'
            : 'Read the sounds or whole make-believe words across each row from left to right until the teacher says stop.'))
    )).trim();
    var examinerDirections = String(fd.examinerDirections || (
      kind === 'RAN'
        ? 'Do the practice row first (not timed). If the student cannot name all five, stop and do not score this check. Then start the stopwatch at the first item and write down the seconds for all 50 items.'
        : 'Start the 60-second timer when the student says the first item. Slash errors, provide the word/item after a 3-second hesitation, and mark a bracket ] after the last item read at 60 seconds.'
    )).trim();

    var body = [];
    // 2026-12-09: RAN pictures (packet_check_builder.js RAN_PICTURES).
    var itemPictures = kind === 'RAN' && fd.itemPictures && typeof fd.itemPictures === 'object' ? fd.itemPictures : null;
    var cbmImages = itemPictures ? createImageRegistry() : null;
    var ranCellRun = function (val, size) {
      var uri = itemPictures && Object.prototype.hasOwnProperty.call(itemPictures, val) ? itemPictures[val] : '';
      var draw = uri ? cbmImages.addImage(uri, 0.42, 0.42, val) : null;
      return draw ? drawingRunXml(draw) : rXml(val, { bold: true, sz: size, color: '000000' });
    };

    // =========================================================================
    // PAGE 1 — STUDENT STIMULUS SHEET (zero cumulative counts or examiner cues)
    // =========================================================================
    body.push(pXml([
      rXml(studentTitle, { bold: true, sz: 34, color: '000000' })
    ], { style: 'Title', before: 0, after: 40, keepNext: true }));
    body.push(pXml([
      rXml('Student Copy  \u00b7  Form ' + formCode, { bold: true, sz: 20, color: '333333' })
    ], { before: 0, after: 70, keepNext: true }));

    var sfLeft = Math.round(contentW * 0.62);
    var sfRight = contentW - sfLeft;
    body.push(tableXml([sfLeft, sfRight], [
      rowXml([
        cellXml(pXml([
          rXml('Student / Code: ', { bold: true, sz: 20 }),
          rXml(learnerLabel || '__________________________', { sz: 20 })
        ], { before: 15, after: 25 }), sfLeft, { padV: 35, padH: 35 }),
        cellXml(pXml([
          rXml('Date: ', { bold: true, sz: 20 }),
          rXml(dateLabel || '________________', { sz: 20 })
        ], { before: 15, after: 25 }), sfRight, { padV: 35, padH: 35 })
      ], { cantSplit: true })
    ], {
      borders: {
        top: 'none',
        left: 'none',
        right: 'none',
        bottom: 'w:val="single" w:sz="12" w:space="0" w:color="000000"',
        insideH: 'none',
        insideV: 'none'
      },
      padV: 30,
      padH: 35
    }));

    body.push(pXml([
      rXml('Directions: ', { bold: true, sz: 20 }),
      rXml(studentDirections, { sz: 20 })
    ], { before: 90, after: 110 }));

    if (kind === 'ORF') {
      var passageText = lines.map(function (ln) {
        return (Array.isArray(ln.items) ? ln.items : []).join(' ');
      }).filter(Boolean).join(' ');
      if (passageText) {
        body.push(pXml([
          rXml(passageText, { sz: 28, color: '000000' })
        ], { before: 60, after: 120, line: 420 }));
      }
    } else {
      if (kind === 'RAN' && Array.isArray(fd.practiceItems) && fd.practiceItems.length) {
        var pracCols = fd.practiceItems.slice(0, 5);
        var pracW = equalColWidths(contentW, pracCols.length);
        body.push(pXml([
          rXml('Practice Row (not timed)', { bold: true, sz: 19, color: '000000' })
        ], { before: 30, after: 35, keepNext: true }));
        body.push(tableXml(pracW, [
          rowXml(pracCols.map(function (it, pi) {
            return cellXml(
              pXml([ranCellRun(String(it), 30)], { before: 40, after: 40, align: 'center' }),
              pracW[pi],
              { vAlign: 'center', padV: 60, padH: 40 }
            );
          }), { cantSplit: true, height: 520, hRule: 'atLeast' })
        ], {
          borders: 'w:val="dashed" w:sz="10" w:space="0" w:color="000000"',
          padV: 50,
          padH: 40
        }));
        body.push(pXml('', { before: 60, after: 20 }));
      }

      var stimCols = kind === 'LNF' ? 10 : 5;
      var stimWidths = equalColWidths(contentW, stimCols);
      var stimSz = kind === 'LNF' ? 32 : (kind === 'NWF' ? 34 : 30);
      var stimRowH = kind === 'LNF' ? 500 : 560;
      var stimRows = lines.map(function (ln) {
        var rowItems = Array.isArray(ln.items) ? ln.items : [];
        var cells = [];
        for (var c = 0; c < stimCols; c++) {
          var val = c < rowItems.length ? String(rowItems[c]) : '';
          cells.push(cellXml(
            pXml([ranCellRun(val, stimSz)], { before: 25, after: 25, align: 'center' }),
            stimWidths[c],
            { vAlign: 'center', padV: 50, padH: 30 }
          ));
        }
        return rowXml(cells, { cantSplit: true, height: stimRowH, hRule: 'atLeast' });
      });
      if (stimRows.length) {
        body.push(tableXml(stimWidths, stimRows, {
          borders: 'w:val="single" w:sz="8" w:space="0" w:color="000000"',
          padV: 45,
          padH: 30
        }));
      }
    }

    // =========================================================================
    // PAGE BREAK -> PAGE 2 — TEACHER EXAMINER SCORING SHEET
    // =========================================================================
    body.push(pageBreakXml());

    body.push(shadedBoxXml(
      [pXml([rXml('For the examiner only \u2014 keep away from the student', { bold: true, sz: 20, color: '000000' })], { before: 15, after: 15 })],
      contentW,
      d,
      { shade: 'F2F2F2', borderSz: 10, padV: 55, padH: 90 }
    ));

    var gradeText = grade === 'hilo-6-12' ? 'Grades 6-12, easier reading' : (grade ? ('Grade ' + grade) : '');
    var examinerTitle = 'Examiner Scoring Sheet: ' + measureName + ' (' + (gradeText ? (gradeText + ' \u00b7 ') : '') + 'Form ' + formCode + ')';
    body.push(pXml([rXml(examinerTitle, { bold: true, sz: 28, color: '000000' })], {
      style: 'Heading1',
      before: 100,
      after: 50,
      keepNext: true
    }));

    var eh1 = Math.round(contentW * 0.36);
    var eh2 = Math.round(contentW * 0.36);
    var eh3 = contentW - eh1 - eh2;
    body.push(tableXml([eh1, eh2, eh3], [
      rowXml([
        cellXml(pXml([rXml('Student: ', { bold: true, sz: 18 }), rXml(learnerLabel || '________________', { sz: 18 })], { before: 15, after: 15 }), eh1, { padV: 30, padH: 40 }),
        cellXml(pXml([rXml('Examiner: ', { bold: true, sz: 18 }), rXml(examinerLabel || '________________', { sz: 18 })], { before: 15, after: 15 }), eh2, { padV: 30, padH: 40 }),
        cellXml(pXml([rXml('Date: ', { bold: true, sz: 18 }), rXml(dateLabel || '____________', { sz: 18 })], { before: 15, after: 15 }), eh3, { padV: 30, padH: 40 })
      ], { cantSplit: true })
    ], {
      borders: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
      padV: 30,
      padH: 40
    }));

    var timerBanner = fd.timeLimitS || kind !== 'RAN'
      ? '60-second timer  \u00b7  3-second hesitation rule  \u00b7  Early-finish proration (>=20s): round(correct x 60 / seconds)'
      : 'Stopwatch. Write down the seconds for all 50 items.';
    // 2026-12-09: RAN timing chosen on the page (stop at a set time if not done).
    var ranStopS = kind === 'RAN' ? Math.round(Number(m.stopAtS)) : 0;
    if (ranStopS >= 10 && ranStopS <= 600) {
      var ranStopWords = ranStopS % 60 === 0 ? ((ranStopS / 60) + (ranStopS === 60 ? ' minute' : ' minutes')) : (ranStopS + ' seconds');
      timerBanner = 'Stopwatch, stop at ' + ranStopWords + ' if not done.';
      examinerDirections += ' If the student is not done at ' + ranStopWords + ', stop and mark the last item named. Score = items named correctly x 60 / seconds (items per minute, stopped early); keep it apart from seconds scores.';
    }
    body.push(pXml([rXml(timerBanner, { bold: true, sz: 18, color: '000000' })], { before: 70, after: 25 }));
    body.push(pXml([rXml('Administration: ', { bold: true, sz: 18 }), rXml(examinerDirections, { sz: 18, color: '222222' })], { before: 10, after: 65 }));

    // Line-by-Line Examiner Scoring Table with Cumulative Counts
    var cumHeading = kind === 'NWF' ? 'Cum. CLS' : (kind === 'LNF' ? 'Cum. LPM' : (kind === 'ORF' ? 'Cum. Words' : 'Cum. Items'));
    var exW1 = 760;
    var exW3 = 1320;
    var exW2 = contentW - exW1 - exW3;
    var exRows = [
      rowXml([
        cellXml(pXml([rXml('Line', { bold: true, sz: 18 })], { before: 15, after: 15, align: 'center' }), exW1, { shade: 'EFEFEF', vAlign: 'center', padV: 40, padH: 40 }),
        cellXml(pXml([rXml(kind === 'RAN' ? 'Items (slash each one missed)' : 'Stimulus (mark errors / miscues directly on sheet)', { bold: true, sz: 18 })], { before: 15, after: 15 }), exW2, { shade: 'EFEFEF', vAlign: 'center', padV: 40, padH: 60 }),
        cellXml(pXml([rXml(cumHeading, { bold: true, sz: 18 })], { before: 15, after: 15, align: 'right' }), exW3, { shade: 'EFEFEF', vAlign: 'center', padV: 40, padH: 50 })
      ], { cantSplit: true, header: true })
    ];
    lines.forEach(function (ln, li) {
      var lNum = ln.lineNum != null ? ln.lineNum : (li + 1);
      var itemText = (Array.isArray(ln.items) ? ln.items : []).join(kind === 'ORF' ? ' ' : '   ');
      var cumVal = ln.cumulative != null ? String(ln.cumulative) : '';
      exRows.push(rowXml([
        cellXml(pXml([rXml('L' + lNum, { bold: true, sz: 18 })], { before: 15, after: 15, align: 'center' }), exW1, { vAlign: 'center', padV: 40, padH: 35 }),
        cellXml(pXml([rXml(itemText, { sz: kind === 'ORF' ? 20 : 21, bold: kind !== 'ORF' })], { before: 15, after: 15, line: kind === 'ORF' ? 300 : 260 }), exW2, { vAlign: 'center', padV: 40, padH: 65 }),
        cellXml(pXml([rXml(cumVal, { bold: true, sz: 19 })], { before: 15, after: 15, align: 'right' }), exW3, { vAlign: 'center', padV: 40, padH: 50 })
      ], { cantSplit: true }));
    });
    body.push(tableXml([exW1, exW2, exW3], exRows, {
      borders: 'w:val="single" w:sz="6" w:space="0" w:color="000000"',
      padV: 35,
      padH: 50
    }));

    // Running-Record Miscue Tally Box (Sub / Om / Ins / Told / SC). Not for RAN: those are reading errors.
    if (kind !== 'RAN') {
    body.push(pXml([
      rXml('Running-Record Miscue Tally:  ', { bold: true, sz: 18 }),
      rXml('Sub = Substitution  \u00b7  Om = Omission  \u00b7  Ins = Insertion  \u00b7  Told = Told (3s)  \u00b7  SC = Self-Correction (not an error)', { sz: 17, color: '333333' })
    ], { before: 80, after: 35, keepNext: true }));
    var mW = equalColWidths(contentW, 5);
    var miscueLabels = ['Sub', 'Om', 'Ins', 'Told', 'SC'];
    body.push(tableXml(mW, [
      rowXml(miscueLabels.map(function (lbl, mi) {
        return cellXml(
          [
            pXml([rXml(lbl, { bold: true, sz: 18 })], { before: 10, after: 25, align: 'center' }),
            pXml([rXml('______', { sz: 18, color: '444444' })], { before: 10, after: 15, align: 'center' })
          ],
          mW[mi],
          { vAlign: 'center', padV: 40, padH: 40 }
        );
      }), { cantSplit: true, height: 500, hRule: 'atLeast' })
    ], {
      borders: 'w:val="single" w:sz="8" w:space="0" w:color="000000"',
      padV: 40,
      padH: 40
    }));

    }

    // Score Summary Box
    body.push(pXml([rXml('Score Summary', { bold: true, sz: 20, color: '000000' })], { before: 85, after: 35, keepNext: true }));
    var scW = equalColWidths(contentW, 4);
    var scoreMetricLbl = kind === 'ORF' ? 'WCPM' : (kind === 'NWF' ? 'CLS / min' : (kind === 'LNF' ? 'LPM' : 'Seconds'));
    body.push(tableXml(scW, [
      rowXml([
        cellXml(pXml([rXml('Attempted: ', { bold: true, sz: 18 }), rXml('______', { sz: 18 })], { before: 15, after: 15 }), scW[0], { padV: 45, padH: 50 }),
        cellXml(pXml([rXml('Errors: ', { bold: true, sz: 18 }), rXml('______', { sz: 18 })], { before: 15, after: 15 }), scW[1], { padV: 45, padH: 50 }),
        cellXml(pXml([rXml(scoreMetricLbl + ': ', { bold: true, sz: 18 }), rXml('______', { sz: 18 })], { before: 15, after: 15 }), scW[2], { padV: 45, padH: 50 }),
        cellXml(pXml([rXml('Accuracy %: ', { bold: true, sz: 18 }), rXml('_____%', { sz: 18 })], { before: 15, after: 15 }), scW[3], { padV: 45, padH: 50 })
      ], { cantSplit: true })
    ], {
      borders: 'w:val="single" w:sz="10" w:space="0" w:color="000000"',
      padV: 45,
      padH: 50
    }));

    var formulaText = kind === 'NWF'
      ? ('CLS/min = Correct Letter Sounds in 60s (max ' + totalCount + ' CLS). Also note WWR (Whole Words Read).')
      : (kind === 'LNF'
        ? ('LPM = Letters Attempted - Errors in 60s (max ' + totalCount + ' letters).')
        : (kind === 'ORF'
          ? ('WCPM = Words Attempted - Errors in 60s (max ' + totalCount + ' words). Accuracy % = round(WCPM / Attempted x 100).')
          : 'Score = seconds to name all 50 ' + (String(fd.ranType || '') || 'items') + ' (lower is faster). Count errors separately. With more than 5 errors, read the score with care.'));
    body.push(pXml([rXml(formulaText, { italic: true, sz: 17, color: '333333' })], { before: 35, after: 55 }));

    // Hasbrouck & Tindal 50th pct Instructional Reference (when present on formData)
    var ref = fd.instructionalReference && typeof fd.instructionalReference === 'object' ? fd.instructionalReference : null;
    if (ref && ref.wcpm) {
      var refLine = String(ref.displayText || (
        'Hasbrouck & Tindal (2017) 50th pct (Grade ' + (ref.grade || grade) + ' ' + (ref.season || '') + '): ~' + ref.wcpm + ' WCPM'
      )).trim();
      body.push(shadedBoxXml([
        pXml([
          rXml('Instructional reference \u2014 not a screening cutoff:  ', { bold: true, sz: 18, color: '000000' }),
          rXml(refLine, { sz: 18, color: '222222' })
        ], { before: 15, after: 15 })
      ], contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 45, padH: 85 }));
    }

    // Optional ORF Comprehension Check
    if (kind === 'ORF' && Array.isArray(fd.questions) && fd.questions.length) {
      body.push(pXml([rXml('Quick Comprehension Check (optional, untimed)', { bold: true, sz: 19 })], { before: 80, after: 30, keepNext: true }));
      fd.questions.forEach(function (q, qi) {
        if (!q) return;
        body.push(pXml([
          rXml((qi + 1) + '. ' + String(q.question || '') + '  ', { sz: 18 }),
          q.answer ? rXml('[Key: ' + String(q.answer) + ']', { bold: true, sz: 18, color: '333333' }) : ''
        ].filter(Boolean), { before: 15, after: 20, indentLeft: 240, hanging: 240 }));
      });
    }

    body.push(creditsFooterXml(resolveCredits(m, o), d));
    var baseSlug = slug(kind + (kind === 'RAN' && fd.ranType ? '-' + fd.ranType : '') + '-grade-' + (grade || 'k') + '-form-' + formCode, 'literacy-cbm');
    var filename = ensureDocxFilename(o.filename, baseSlug + '-examiner-sheet');
    return packageDocx(body.join('\n'), d, filename, o, cbmImages, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 10e. 4-Quadrant Vocabulary Frayer Model (.docx)
  // ---------------------------------------------------------------------------
  function buildVocabFrayerDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density || 'compact');
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var bilingualLang = resolveBilingualLang(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var rawTitle = String(o.title || m.title || 'Vocabulary Frayer Models').trim() || 'Vocabulary Frayer Models';
    var title = /frayer/i.test(rawTitle) ? rawTitle : (rawTitle + ' \u2014 Frayer Models');
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || '4-Quadrant Vocabulary Graphic Organizer')).trim();
    var headerFields = o.headerFields || m.headerFields || {};

    var rawWords = Array.isArray(m.words) ? m.words
      : (Array.isArray(m.entries) ? m.entries : (Array.isArray(o.words) ? o.words : []));
    var words = [];
    rawWords.forEach(function (entry) {
      if (typeof entry === 'string') {
        var sw = entry.replace(/\s+/g, ' ').trim();
        if (sw) words.push({ word: sw, definition: '', example: '', characteristics: '', nonExamples: '', pictureUri: '' });
        return;
      }
      if (!entry || typeof entry !== 'object') return;
      var w = String(entry.word || entry.term || entry.label || '').replace(/\s+/g, ' ').trim();
      if (!w) return;
      words.push({
        word: w,
        definition: String(entry.definition || entry.meaning || entry.def || '').replace(/\s+/g, ' ').trim(),
        example: String(entry.example || entry.examples || '').replace(/\s+/g, ' ').trim(),
        characteristics: String(entry.characteristics || '').replace(/\s+/g, ' ').trim(),
        nonExamples: String(entry.nonExamples || entry.nonExample || '').replace(/\s+/g, ' ').trim(),
        pictureUri: extractImageUri(entry.pictureUri || entry.picture || entry.imgUri || entry.uri || '')
      });
    });

    var imgReg = createImageRegistry();
    var body = [];
    var pages = [];
    for (var i = 0; i < words.length; i += 2) {
      pages.push(words.slice(i, i + 2));
    }

    var makeQuadLines = function (count) {
      var lines = [];
      for (var li = 0; li < count; li++) {
        lines.push(writingLineXml(d, { height: 240, after: 35 }));
      }
      return lines;
    };

    var colWidths = equalColWidths(contentW, 2);
    var isFrayerProbe = isCheckModeDocx(m, o);
    var frGlossLookup = buildTermGlossaryLookup(m, o, 2);

    var buildFrayerCardXml = function (entry) {
      var defParas = [
        pXml([rXml('Definition', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 15, after: 45, keepNext: true })
      ];
      if (!isFrayerProbe && entry.definition) {
        defParas.push(pXml([rXml(entry.definition, { sz: d.bodyHp, color: '222222' })], { before: 10, after: 50 }));
        defParas = defParas.concat(makeQuadLines(1));
      } else {
        defParas = defParas.concat(makeQuadLines(3));
      }

      var charParas = [
        pXml([rXml('Characteristics / Picture', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 15, after: 45, keepNext: true })
      ];
      var picDraw = entry.pictureUri ? imgReg.addImage(entry.pictureUri, 0.85, 0.85, entry.word) : null;
      if (picDraw) {
        charParas.push(pXml([drawingRunXml(picDraw)], { before: 15, after: 35, align: 'center' }));
        charParas = charParas.concat(makeQuadLines(1));
      } else if (!isFrayerProbe && entry.characteristics) {
        charParas.push(pXml([rXml(entry.characteristics, { sz: d.bodyHp, color: '222222' })], { before: 10, after: 50 }));
        charParas = charParas.concat(makeQuadLines(1));
      } else {
        charParas = charParas.concat(makeQuadLines(3));
      }

      var exParas = [
        pXml([rXml('Examples', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 15, after: 45, keepNext: true })
      ];
      if (!isFrayerProbe && entry.example) {
        exParas.push(pXml([rXml(entry.example, { sz: d.bodyHp, color: '222222' })], { before: 10, after: 50 }));
        exParas = exParas.concat(makeQuadLines(1));
      } else {
        exParas = exParas.concat(makeQuadLines(3));
      }

      var nonExParas = [
        pXml([rXml('Non-Examples', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 15, after: 45, keepNext: true })
      ];
      if (!isFrayerProbe && entry.nonExamples) {
        nonExParas.push(pXml([rXml(entry.nonExamples, { sz: d.bodyHp, color: '222222' })], { before: 10, after: 50 }));
        nonExParas = nonExParas.concat(makeQuadLines(1));
      } else {
        nonExParas = nonExParas.concat(makeQuadLines(3));
      }

      var frPairs = glossaryTermPairs(frGlossLookup, entry.word);
      var targetCellParas = [
        pXml([
          rXml('Target Word:  ', { bold: true, sz: d.smallHp, color: '333333' }),
          rXml(entry.word, { bold: true, sz: d.wordHp + 4, color: '000000' })
        ], { before: 25, after: frPairs.length ? 12 : 25, align: 'center' })
      ];
      if (frPairs.length) {
        var frSubRuns = glossaryRunsFromPairs(frPairs, d.bodyHp);
        var frHasRtl = frPairs.some(function (p) { return p.rtl; });
        targetCellParas.push(pXml(frSubRuns, { before: 0, after: 20, align: 'center', bidi: frHasRtl }));
      }

      var rows = [
        rowXml([
          cellXml(
            targetCellParas,
            contentW,
            { span: 2, shade: 'EFEFEF', vAlign: 'center', padV: 60, padH: 90 }
          )
        ], { cantSplit: true, header: true }),
        rowXml([
          cellXml(defParas, colWidths[0], { vAlign: 'top', padV: 70, padH: 95 }),
          cellXml(charParas, colWidths[1], { vAlign: 'top', padV: 70, padH: 95 })
        ], { cantSplit: true, height: 1450, hRule: 'atLeast' }),
        rowXml([
          cellXml(exParas, colWidths[0], { vAlign: 'top', padV: 70, padH: 95 }),
          cellXml(nonExParas, colWidths[1], { vAlign: 'top', padV: 70, padH: 95 })
        ], { cantSplit: true, height: 1450, hRule: 'atLeast' })
      ];

      return tableXml(colWidths, rows, {
        borders: 'w:val="single" w:sz="10" w:space="0" w:color="000000"',
        padV: 65,
        padH: 90
      });
    };

    var rawFrEx = !isFrayerProbe && Array.isArray(o.workedExamples || m.workedExamples) ? (o.workedExamples || m.workedExamples) : [];
    var frExamples = rawFrEx.map(function (ex) {
      if (typeof ex === 'string') return { label: 'Frayer Model Example', text: ex.replace(/\s+/g, ' ').trim() };
      if (!ex || typeof ex !== 'object') return null;
      var txt = String(ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
      if (!txt) return null;
      return { label: String(ex.label || 'Frayer Model Example').replace(/\s+/g, ' ').trim(), text: txt };
    }).filter(Boolean).slice(0, 2);
    var buildFrayerExBox = function () {
      if (!frExamples.length) return '';
      var frParas = [
        pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 30, keepNext: true })
      ];
      frExamples.forEach(function (ex) {
        frParas.push(pXml([
          rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' }),
          rXml(ex.text, { sz: d.smallHp, color: '222222' })
        ], { before: 12, after: 22, indentLeft: 180, hanging: 180 }));
      });
      return shadedBoxXml(frParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 55, padH: 95, cantSplit: true });
    };
    if (!pages.length) {
      body.push(buildWorksheetHeaderXml(title, subtitle, headerFields, d, contentW, false));
      if (bilingualLang) {
        body.push(buildBilingualDirectionsBoxXml(bilingualLang, 'frayer', d, contentW));
      }
      var frGlossEmptyXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
      if (frGlossEmptyXml) body.push(frGlossEmptyXml);
      var frExEmptyXml = buildFrayerExBox();
      if (frExEmptyXml) body.push(frExEmptyXml);
      body.push(pXml([rXml('No vocabulary words are available yet.', { italic: true, sz: d.bodyHp })], { before: 140, after: 120 }));
    } else {
      pages.forEach(function (pair, pIdx) {
        if (pIdx === 0) {
          body.push(buildWorksheetHeaderXml(title, subtitle, headerFields, d, contentW, false));
          if (bilingualLang) {
            body.push(buildBilingualDirectionsBoxXml(bilingualLang, 'frayer', d, contentW));
          }
          var frGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
          if (frGlossXml) body.push(frGlossXml);
          var frExXml = buildFrayerExBox();
          if (frExXml) body.push(frExXml);
        } else {
          body.push(pageBreakXml());
          body.push(pXml([
            rXml(title + '   \u00b7   Page ' + (pIdx + 1) + ' of ' + pages.length, { bold: true, sz: d.smallHp, color: '333333' })
          ], {
            before: 0,
            after: 80,
            borders: { bottom: 'w:val="single" w:sz="6" w:space="3" w:color="000000"' },
            keepNext: true
          }));
        }
        pair.forEach(function (entry, cIdx) {
          body.push(pXml('', { before: cIdx === 0 ? 60 : 120, after: 15 }));
          body.push(buildFrayerCardXml(entry));
        });
      });
    }

    if (resolveSelfReflection(m, o)) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }
    body.push(creditsFooterXml(resolveCredits(m, o), d));

    var filename = ensureDocxFilename(o.filename, slug(rawTitle, 'vocabulary') + '-frayer-models');
    return packageDocx(body.join('\n'), d, filename, o, imgReg, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 10f. Cornell Notes & Reading Response (.docx)
  // ---------------------------------------------------------------------------
  var DEFAULT_CORNELL_PROMPTS = [
    'The main idea of this passage is...',
    'One detail from the text that supports this is...',
    'A question I still have is...'
  ];

  function buildCornellNotesDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density || 'compact');
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var bilingualLang = resolveBilingualLang(m, o);
    var contentW = pageSize.width - (d.margin * 2);
    var rawTitle = String(o.title || m.title || 'Reading Passage').trim() || 'Reading Passage';
    var title = /cornell/i.test(rawTitle) ? rawTitle : (rawTitle + ' \u2014 Cornell Notes & Reading Response');
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || 'Cornell Notes & Academic Reading Response')).trim();
    var headerFields = o.headerFields || m.headerFields || {};

    var vocabWords = [];
    var seenVocab = Object.create(null);
    var pushVocab = function (w, meaning) {
      var word = String(w || '').replace(/\s+/g, ' ').trim();
      var def = String(meaning || '').replace(/\s+/g, ' ').trim();
      if (!word) return;
      var k = word.toLowerCase();
      if (seenVocab[k] || vocabWords.length >= 10) return;
      seenVocab[k] = true;
      vocabWords.push({ word: word, meaning: def });
    };
    var rawVocab = m.vocabWords !== undefined ? m.vocabWords : o.vocabWords;
    if (Array.isArray(rawVocab)) {
      rawVocab.forEach(function (item) {
        if (typeof item === 'string') pushVocab(item, '');
        else if (item && typeof item === 'object') {
          pushVocab(item.word || item.term || item.w || item.quote, item.meaning || item.definition || item.def || item.d || item.text);
        }
      });
    } else if (rawVocab && typeof rawVocab === 'object') {
      Object.keys(rawVocab).sort().forEach(function (k) {
        var entry = rawVocab[k];
        if (typeof entry === 'string') pushVocab(k, entry);
        else if (entry && typeof entry === 'object') {
          pushVocab(entry.word || entry.w || k, entry.meaning || entry.definition || entry.def || entry.d);
        }
      });
    }

    var rawPrompts = Array.isArray(m.prompts) && m.prompts.length
      ? m.prompts
      : (Array.isArray(o.prompts) && o.prompts.length ? o.prompts : DEFAULT_CORNELL_PROMPTS);
    var prompts = rawPrompts.map(function (p) {
      return String(p == null ? '' : p).replace(/\s+/g, ' ').trim();
    }).filter(Boolean).slice(0, 8);
    if (!prompts.length) prompts = DEFAULT_CORNELL_PROMPTS.slice();

    var isCornellProbe = isCheckModeDocx(m, o);
    var cornellGlossLookup = buildTermGlossaryLookup(m, o, 2);
    var body = [];
    body.push(buildWorksheetHeaderXml(title, subtitle, headerFields, d, contentW, false));
    var wsGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
    if (wsGlossXml) body.push(wsGlossXml);
    var rawWsEx = (!isCornellProbe && Array.isArray(o.workedExamples || m.workedExamples))
      ? (o.workedExamples || m.workedExamples) : [];
    var wsExamples = rawWsEx.map(function (ex) {
      if (typeof ex === 'string') return { label: 'Example', text: ex.replace(/\s+/g, ' ').trim() };
      if (!ex || typeof ex !== 'object') return null;
      var txt = String(ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
      if (!txt) return null;
      return { label: String(ex.label || 'Example').replace(/\s+/g, ' ').trim(), text: txt };
    }).filter(Boolean).slice(0, 3);
    if (wsExamples.length) {
      var wsExParas = [
        pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 35, keepNext: true })
      ];
      wsExamples.forEach(function (ex) {
        wsExParas.push(pXml([
          rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' }),
          rXml(ex.text, { sz: d.smallHp, color: '222222' })
        ], { before: 15, after: 25, indentLeft: 180, hanging: 180 }));
      });
      body.push(shadedBoxXml(wsExParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 60, padH: 95, cantSplit: true }));
    }
    if (bilingualLang) {
      body.push(buildBilingualDirectionsBoxXml(bilingualLang, 'cornell', d, contentW));
    }

    // 1. 2-Column Cornell Notes Table
    body.push(sectionHeadXml(
      'Cornell Notes',
      'Write key words, cues, and questions on the left; record notes and text evidence on the right.',
      d,
      false
    ));
    var cueW = Math.round(contentW * 0.35);
    var notesW = contentW - cueW;
    var cornellRows = [
      rowXml([
        cellXml(pXml([rXml('Cues & Key Words', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 20, after: 20 }), cueW, { shade: 'EFEFEF', vAlign: 'center', padV: 55, padH: 85 }),
        cellXml(pXml([rXml('Notes & Text Evidence', { bold: true, sz: d.bodyHp, color: '000000' })], { before: 20, after: 20 }), notesW, { shade: 'EFEFEF', vAlign: 'center', padV: 55, padH: 85 })
      ], { cantSplit: true, header: true })
    ];

    var rowCount = Math.max(5, Math.min(10, vocabWords.length + 2));
    for (var i = 0; i < rowCount; i++) {
      var vw = vocabWords[i] || null;
      var cueParas = [];
      if (vw) {
        var cuePairs = glossaryTermPairs(cornellGlossLookup, vw.word);
        var showMeaning = !isCornellProbe && !!vw.meaning;
        cueParas.push(pXml([rXml(vw.word, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 15, after: (cuePairs.length || showMeaning) ? 14 : 35 }));
        if (cuePairs.length) {
          var cueSubRuns = glossaryRunsFromPairs(cuePairs, d.smallHp);
          var cueHasRtl = cuePairs.some(function (p) { return p.rtl; });
          cueParas.push(pXml(cueSubRuns, { before: 0, after: showMeaning ? 16 : 25, bidi: cueHasRtl }));
        }
        if (showMeaning) {
          cueParas.push(pXml([rXml(vw.meaning, { italic: true, sz: d.smallHp, color: '333333' })], { before: 0, after: 25 }));
        } else {
          cueParas.push(writingLineXml(d, { height: 220, after: 25 }));
        }
      } else {
        cueParas.push(writingLineXml(d, { height: 220, after: 25 }));
        cueParas.push(writingLineXml(d, { height: 220, after: 25 }));
      }
      var notesParas = [
        writingLineXml(d, { height: 220, after: 25 }),
        writingLineXml(d, { height: 220, after: 25 }),
        writingLineXml(d, { height: 220, after: 20 })
      ];
      cornellRows.push(rowXml([
        cellXml(cueParas, cueW, {
          vAlign: 'top',
          padV: 55,
          padH: 85,
          borders: { right: 'w:val="single" w:sz="12" w:space="0" w:color="000000"' }
        }),
        cellXml(notesParas, notesW, { vAlign: 'top', padV: 55, padH: 85 })
      ], { cantSplit: true }));
    }
    body.push(tableXml([cueW, notesW], cornellRows, {
      borders: 'w:val="single" w:sz="8" w:space="0" w:color="000000"',
      padV: 55,
      padH: 85
    }));

    // 2. Academic Sentence Frames (Practice only — omitted in Check mode)
    if (!isCornellProbe) {
      body.push(sectionHeadXml(
        'Academic Sentence Frames',
        'Use these sentence frames to share key ideas, text evidence, and questions.',
        d,
        false
      ));
      var frameParas = [];
      prompts.forEach(function (promptText, idx) {
        frameParas.push(pXml([rXml(promptText, { bold: true, sz: d.bodyHp, color: '000000' })], {
          before: idx === 0 ? 15 : 65,
          after: 25,
          keepNext: true
        }));
        frameParas.push(writingLineXml(d, { height: 240, after: 30 }));
        frameParas.push(writingLineXml(d, { height: 240, after: 20 }));
      });
      body.push(shadedBoxXml(frameParas, contentW, d, {
        shade: 'FFFFFF',
        borderSz: 8,
        padV: d.cellPadV + 10,
        padH: d.cellPadH + 20,
        cantSplit: false
      }));
    }

    // 3. Summary Box
    body.push(pXml('', { before: 80, after: 15 }));
    var summaryParas = [
      pXml([rXml('Summary Box', { bold: true, sz: d.headingHp - 2, color: '000000' })], { before: 15, after: 25, keepNext: true }),
      pXml([rXml('Summarize the passage in your own words (2 to 3 complete sentences).', { italic: true, sz: d.smallHp, color: '333333' })], { before: 0, after: 35, keepNext: true }),
      writingLineXml(d, { height: 250, after: 35 }),
      writingLineXml(d, { height: 250, after: 35 }),
      writingLineXml(d, { height: 250, after: 20 })
    ];
    body.push(shadedBoxXml(summaryParas, contentW, d, {
      shade: 'FAFAFA',
      borderSz: 12,
      padV: d.cellPadV + 15,
      padH: d.cellPadH + 25,
      cantSplit: true
    }));

    if (resolveSelfReflection(m, o)) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }
    body.push(creditsFooterXml(resolveCredits(m, o), d));

    var filename = ensureDocxFilename(o.filename, slug(rawTitle, 'cornell-notes') + '-cornell-notes');
    return packageDocx(body.join('\n'), d, filename, o, null, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 10g. CER (Claim-Evidence-Reasoning) STEM Lab Report (.docx)
  // ---------------------------------------------------------------------------
  function buildCerLabReportDocx(model, opts) {
    var m = model && typeof model === 'object' ? model : {};
    var o = opts && typeof opts === 'object' ? opts : {};
    var d = resolveDensity(o.density || m.density || 'compact');
    var pageSize = resolvePageSize(m, o);
    var fontFamily = resolveFontFamily(m, o);
    var bilingualLang = resolveBilingualLang(m, o);
    var contentW = pageSize.width - (d.margin * 2);

    var rawAct = String(o.activity || m.activity || 'stem_lab').trim().toLowerCase();
    var actDefaults;
    if (rawAct === 'stem_circuit' || rawAct === 'circuit') {
      actDefaults = {
        label: 'Simple Circuit Lab',
        question: 'How do switch positions and circuit layout affect bulb brightness, total resistance, and current?',
        columns: ['Trial', 'Switches Closed', 'Bulbs Lit', 'Total R (ohms)', 'Current I (A)'],
        rows: [
          ['1. All open', '', '', '', ''],
          ['2. One closed', '', '', '', ''],
          ['3. All closed', '', '', '', ''],
          ['4. Extra trial', '', '', '', '']
        ]
      };
    } else if (rawAct === 'stem_data_explorer' || rawAct === 'data' || rawAct === 'data_explorer') {
      actDefaults = {
        label: 'Data & Graph Explorer',
        question: 'What pattern or difference do the measurements show across groups in this dataset?',
        columns: ['Group / Condition', 'Count', 'Min / Max', 'Median / Mean', 'Observation'],
        rows: [
          ['Group 1', '', '', '', ''],
          ['Group 2', '', '', '', ''],
          ['Group 3', '', '', '', ''],
          ['Group 4', '', '', '', '']
        ]
      };
    } else if (rawAct === 'stem_geometry_grid' || rawAct === 'geometry' || rawAct === 'geometry_grid') {
      actDefaults = {
        label: 'Geometry Lab',
        question: 'How do dimensions, side lengths, or angle measures change area, perimeter, or angle classification?',
        columns: ['Task / Shape', 'Dimensions or Angle', 'Area (sq units)', 'Perimeter (units)', 'Observation'],
        rows: [
          ['1.', '', '', '', ''],
          ['2.', '', '', '', ''],
          ['3.', '', '', '', ''],
          ['4.', '', '', '', '']
        ]
      };
    } else if (rawAct === 'stem_forces_lever' || rawAct === 'forces' || rawAct === 'forces_lever' || rawAct === 'lever') {
      actDefaults = {
        label: 'Forces & Simple Machines Lab',
        question: 'How do distance from the fulcrum, ramp slope, or applied load affect balance and mechanical advantage?',
        columns: ['Trial', 'Left / Ramp Setup', 'Right / Load Setup', 'Torque or IMA', 'Observation'],
        rows: [
          ['1.', '', '', '', ''],
          ['2.', '', '', '', ''],
          ['3.', '', '', '', ''],
          ['4.', '', '', '', '']
        ]
      };
    } else {
      actDefaults = {
        label: 'STEM Investigation',
        question: 'What pattern or relationship can we observe and explain from this investigation?',
        columns: ['Trial / Group', 'Measurement 1', 'Measurement 2', 'Observation'],
        rows: [
          ['1.', '', '', ''],
          ['2.', '', '', ''],
          ['3.', '', '', ''],
          ['4.', '', '', '']
        ]
      };
    }

    var rawTitle = String(o.title || m.title || 'CER Lab Report').trim() || 'CER Lab Report';
    var title = /cer/i.test(rawTitle) ? rawTitle : (rawTitle + ' \u2014 CER Lab Report');
    var activityLabel = String(o.activityLabel || m.activityLabel || actDefaults.label).trim();
    var subtitle = String(o.subtitle != null ? o.subtitle : (m.subtitle || ('CER Lab Report \u2014 ' + activityLabel))).trim();
    var headerFields = o.headerFields || m.headerFields || {};
    var scenario = String(o.scenario != null ? o.scenario : (m.scenario || '')).replace(/\s+/g, ' ').trim();
    var question = String(o.investigationQuestion || m.investigationQuestion || actDefaults.question).replace(/\s+/g, ' ').trim();
    var cleanDataCols = Array.isArray(m.dataColumns)
      ? m.dataColumns.map(function (c) { return String(c || '').trim(); }).filter(Boolean)
      : [];
    var dataCols = cleanDataCols.length ? cleanDataCols : actDefaults.columns;
    var dataRows = Array.isArray(m.dataRows) && m.dataRows.length ? m.dataRows : actDefaults.rows;

    var isCerProbe = isCheckModeDocx(m, o);
    var body = [];
    body.push(buildWorksheetHeaderXml(title, subtitle, headerFields, d, contentW, false));
    var wsGlossXml = buildBilingualGlossaryBoxXml(m, o, d, contentW);
    if (wsGlossXml) body.push(wsGlossXml);
    var rawWsEx = (!isCerProbe && Array.isArray(o.workedExamples || m.workedExamples))
      ? (o.workedExamples || m.workedExamples) : [];
    var wsExamples = rawWsEx.map(function (ex) {
      if (typeof ex === 'string') return { label: 'Example', text: ex.replace(/\s+/g, ' ').trim() };
      if (!ex || typeof ex !== 'object') return null;
      var txt = String(ex.text || ex.workedExample || '').replace(/\s+/g, ' ').trim();
      if (!txt) return null;
      return { label: String(ex.label || 'Example').replace(/\s+/g, ' ').trim(), text: txt };
    }).filter(Boolean).slice(0, 3);
    if (wsExamples.length) {
      var wsExParas = [
        pXml([rXml('Worked Example Reference (Practice)', { bold: true, sz: d.smallHp, color: '000000' })], { before: 10, after: 35, keepNext: true })
      ];
      wsExamples.forEach(function (ex) {
        wsExParas.push(pXml([
          rXml('\u2022  ' + ex.label + ':  ', { bold: true, sz: d.smallHp, color: '000000' }),
          rXml(ex.text, { sz: d.smallHp, color: '222222' })
        ], { before: 15, after: 25, indentLeft: 180, hanging: 180 }));
      });
      body.push(shadedBoxXml(wsExParas, contentW, d, { shade: 'F5F5F5', borderSz: 8, padV: 60, padH: 95, cantSplit: true }));
    }
    if (bilingualLang) {
      body.push(buildBilingualDirectionsBoxXml(bilingualLang, 'cer', d, contentW));
    }

    if (scenario) {
      body.push(pXml('', { before: 40, after: 10 }));
      body.push(shadedBoxXml(
        pXml([
          rXml('Lab Context: ', { bold: true, sz: d.bodyHp, color: '000000' }),
          rXml(scenario, { sz: d.bodyHp, color: '222222' })
        ], { before: 15, after: 15 }),
        contentW,
        d,
        { shade: 'FAFAFA', borderSz: 8, padV: 55, padH: 90, cantSplit: true }
      ));
    }

    // 1. Investigation Question & Prediction
    body.push(sectionHeadXml('1. Investigation Question & Prediction', '', d, false));
    var predParas = [
      pXml([rXml(question, { bold: true, sz: d.bodyHp, color: '000000' })], { before: 10, after: 40, keepNext: true })
    ];
    if (!isCerProbe) {
      predParas.push(pXml([rXml('Prediction starter: "I predict that __________________ will happen because __________________."', { italic: true, sz: d.smallHp, color: '222222' })], { before: 10, after: 30, keepNext: true }));
    }
    predParas.push(writingLineXml(d, { height: 240, after: 30 }));
    predParas.push(writingLineXml(d, { height: 240, after: 15 }));
    body.push(shadedBoxXml(predParas, contentW, d, { shade: 'FFFFFF', borderSz: 8, padV: 55, padH: 90, cantSplit: true }));

    // 2. Data & Observations Table
    body.push(sectionHeadXml(
      '2. Data & Observations',
      'Record what you measure, count, or observe. Include exact numbers and units.',
      d,
      false
    ));
    var colW = equalColWidths(contentW, dataCols.length);
    var obsRows = [
      rowXml(dataCols.map(function (colName, ci) {
        return cellXml(
          pXml([rXml(colName, { bold: true, sz: d.smallHp, color: '000000' })], { before: 20, after: 20 }),
          colW[ci],
          { shade: 'EFEFEF', vAlign: 'center', padV: 45, padH: 60 }
        );
      }), { cantSplit: true, header: true })
    ];
    dataRows.forEach(function (rowVals) {
      var arr = Array.isArray(rowVals) ? rowVals : [];
      var cells = [];
      for (var ci = 0; ci < dataCols.length; ci++) {
        var cellTxt = ci < arr.length ? String(arr[ci] == null ? '' : arr[ci]).trim() : '';
        cells.push(cellXml(
          pXml(cellTxt ? [rXml(cellTxt, { sz: d.smallHp, color: '000000' })] : '', { before: 15, after: 15 }),
          colW[ci],
          { vAlign: 'center', padV: 45, padH: 60 }
        ));
      }
      obsRows.push(rowXml(cells, { cantSplit: true, height: 420, hRule: 'atLeast' }));
    });
    body.push(tableXml(colW, obsRows, {
      borders: 'w:val="single" w:sz="8" w:space="0" w:color="000000"',
      padV: 45,
      padH: 60
    }));

    // 3. Claim
    body.push(sectionHeadXml('3. Claim', 'Write one clear sentence answering the investigation question.', d, false));
    var claimParas = isCerProbe ? [] : [
      pXml([rXml('Sentence starter: "Based on our investigation, I claim that..."', { italic: true, sz: d.smallHp, color: '222222' })], { before: 10, after: 30, keepNext: true })
    ];
    claimParas.push(writingLineXml(d, { height: 240, after: 30 }));
    claimParas.push(writingLineXml(d, { height: 240, after: 15 }));
    body.push(shadedBoxXml(claimParas, contentW, d, { shade: 'FFFFFF', borderSz: 8, padV: 55, padH: 90, cantSplit: true }));

    // 4. Evidence
    body.push(sectionHeadXml('4. Evidence', 'Cite specific numbers, measurements, units, or observations from your data table.', d, false));
    var evidParas = isCerProbe ? [] : [
      pXml([rXml('Sentence starter: "My data shows that..."', { italic: true, sz: d.smallHp, color: '222222' })], { before: 10, after: 30, keepNext: true })
    ];
    evidParas.push(writingLineXml(d, { height: 240, after: 30 }));
    evidParas.push(writingLineXml(d, { height: 240, after: 30 }));
    evidParas.push(writingLineXml(d, { height: 240, after: 15 }));
    body.push(shadedBoxXml(evidParas, contentW, d, { shade: 'FFFFFF', borderSz: 8, padV: 55, padH: 90, cantSplit: true }));

    // 5. Reasoning
    body.push(sectionHeadXml('5. Reasoning', 'Explain the science or math rule that connects your evidence to your claim.', d, false));
    var reasParas = isCerProbe ? [] : [
      pXml([rXml('Sentence starter: "This evidence supports my claim because..."', { italic: true, sz: d.smallHp, color: '222222' })], { before: 10, after: 30, keepNext: true })
    ];
    reasParas.push(writingLineXml(d, { height: 240, after: 30 }));
    reasParas.push(writingLineXml(d, { height: 240, after: 30 }));
    reasParas.push(writingLineXml(d, { height: 240, after: 15 }));
    body.push(shadedBoxXml(reasParas, contentW, d, { shade: 'FFFFFF', borderSz: 8, padV: 55, padH: 90, cantSplit: true }));

    if (resolveSelfReflection(m, o)) {
      body.push(buildSelfReflectionFooterXml(d, contentW));
    }
    body.push(creditsFooterXml(resolveCredits(m, o), d));

    var filename = ensureDocxFilename(o.filename, slug(rawTitle, 'stem-lab') + '-cer-lab-report');
    return packageDocx(body.join('\n'), d, filename, o, null, { pageSize: pageSize, fontFamily: fontFamily });
  }

  // ---------------------------------------------------------------------------
  // 10b. Braille-Prep Clean Linear Plain-Text (.txt) Serializer (Duxbury DBT / BrailleBlaster)
  // ---------------------------------------------------------------------------
  function exportBraillePrepText(payload) {
    var lines = [];
    function cleanLine(val) {
      return xmlClean(String(val == null ? '' : val))
        .replace(/<[^>]+>/g, ' ')
        .replace(/\r\n?/g, '\n')
        .replace(/[ \t\u00a0]+/g, ' ')
        .trim();
    }
    function pushBlank() {
      if (lines.length && lines[lines.length - 1] !== '') lines.push('');
    }
    function pushHeading(level, text) {
      var t = cleanLine(text);
      if (!t) return;
      pushBlank();
      lines.push((level === 1 ? '# ' : '## ') + t);
      lines.push('');
    }
    function pushGraphic(desc) {
      var d = cleanLine(desc) || 'Visual graphic';
      lines.push('[Graphic description: ' + d + ']');
    }
    if (typeof payload === 'string') {
      var rawLines = xmlClean(payload).replace(/\r\n?/g, '\n').split(/\n+/);
      rawLines.forEach(function (l) {
        var c = cleanLine(l);
        if (c) lines.push(c);
      });
      return lines.join('\n') + (lines.length ? '\n' : '');
    }
    var p = payload && typeof payload === 'object' ? payload : {};
    var title = cleanLine(p.title || 'Braille-Prep Document');
    pushHeading(1, title);
    if (p.subtitle) lines.push(cleanLine(p.subtitle));
    if (p.directions) {
      pushBlank();
      lines.push('Directions: ' + cleanLine(p.directions));
    }
    if (p.passage || p.text) {
      pushHeading(2, 'Passage');
      String(p.passage || p.text).replace(/\r\n?/g, '\n').split(/\n+/).forEach(function (para) {
        var c = cleanLine(para);
        if (c) {
          lines.push(c);
          lines.push('');
        }
      });
    }
    if (Array.isArray(p.paragraphs) && p.paragraphs.length) {
      p.paragraphs.forEach(function (para) {
        if (typeof para === 'string') {
          var c = cleanLine(para);
          if (c) { lines.push(c); lines.push(''); }
        } else if (para && typeof para === 'object') {
          if (para.heading) pushHeading(2, para.heading);
          if (para.text) { lines.push(cleanLine(para.text)); lines.push(''); }
          if (para.imgUri || para.pictureUri || para.graphic || para.alt) {
            pushGraphic(para.alt || para.graphicDescription || para.caption || para.heading || 'Illustration');
          }
        }
      });
    }
    var graphics = Array.isArray(p.graphics) ? p.graphics : (Array.isArray(p.images) ? p.images : []);
    if (graphics.length) {
      pushHeading(2, 'Graphics');
      graphics.forEach(function (g, idx) {
        var desc = typeof g === 'string' ? g : (g && (g.description || g.alt || g.label || g.caption || g.title));
        pushGraphic(desc || ('Graphic ' + (idx + 1)));
      });
    }
    if (Array.isArray(p.sections) && p.sections.length) {
      p.sections.forEach(function (sec, sIdx) {
        if (!sec || typeof sec !== 'object') return;
        pushHeading(2, sec.heading || sec.title || ('Section ' + (sIdx + 1)));
        if (sec.directions) lines.push('Directions: ' + cleanLine(sec.directions));
        if (sec.text) lines.push(cleanLine(sec.text));
        if (sec.imgUri || sec.pictureUri || sec.aidUri || sec.graphic || sec.alt) {
          pushGraphic(sec.alt || sec.graphicDescription || sec.aidLabel || sec.title || 'Section graphic');
        }
        var secItems = Array.isArray(sec.items) ? sec.items : [];
        secItems.forEach(function (it, iIdx) {
          if (typeof it === 'string') {
            lines.push((iIdx + 1) + '. ' + cleanLine(it));
            return;
          }
          if (!it || typeof it !== 'object') return;
          var main = cleanLine(it.prompt || it.question || it.expr || it.word || it.term || it.text || '');
          if (main) lines.push((iIdx + 1) + '. ' + main);
          if (it.imgUri || it.pictureUri || it.aidUri || it.graphic || it.alt || it.aidLabel || it.graphicDescription) {
            pushGraphic(it.graphicDescription || it.alt || it.aidLabel || (main ? ('Visual for ' + main) : ('Item ' + (iIdx + 1) + ' graphic')));
          }
          if (Array.isArray(it.choices) && it.choices.length) {
            it.choices.forEach(function (ch, cIdx) {
              var chTxt = cleanLine(choiceText(ch));
              if (chTxt) lines.push('   ' + letterLabel(cIdx) + '. ' + chTxt);
            });
          }
        });
      });
    }
    var facts = Array.isArray(p.facts) ? p.facts : [];
    if (facts.length) {
      pushHeading(2, 'Problems');
      facts.forEach(function (raw, idx) {
        var norm = normalizeMathFact(raw);
        if (!norm) return;
        var eq = norm.isPair
          ? (norm.left + ' or ' + norm.right)
          : ((norm.hasEquals || norm.hasBlank) ? norm.expr : (norm.expr + ' = ____'));
        lines.push((idx + 1) + '. ' + cleanLine(eq));
        if (norm.aidUri || norm.aidLabel) {
          pushGraphic(norm.aidLabel || ('Visual model for ' + norm.expr));
        }
        if (norm.hint) lines.push('   Hint: ' + cleanLine(norm.hint));
      });
    }
    var entries = Array.isArray(p.entries) ? p.entries : (Array.isArray(p.glossary) ? p.glossary : []);
    if (entries.length) {
      pushHeading(2, 'Vocabulary');
      entries.forEach(function (e, idx) {
        if (typeof e === 'string') {
          lines.push((idx + 1) + '. ' + cleanLine(e));
          return;
        }
        if (!e || typeof e !== 'object') return;
        var w = cleanLine(e.word || e.term || '');
        var def = cleanLine(e.meaning || e.definition || e.def || '');
        var ex = cleanLine(e.example || e.sentence || '');
        if (w || def) lines.push((idx + 1) + '. ' + w + (def ? ': ' + def : ''));
        if (ex) lines.push('   Example: ' + ex);
        if (e.imgUri || e.pictureUri || e.alt) {
          pushGraphic(e.alt || (w ? ('Picture for ' + w) : 'Vocabulary graphic'));
        }
      });
    }
    var words = Array.isArray(p.words) ? p.words : [];
    if (words.length) {
      pushHeading(2, 'Word List');
      words.forEach(function (w, idx) {
        var txt = typeof w === 'string' ? cleanLine(w) : cleanLine(w && (w.word || w.targetWord || w.term || ''));
        if (txt) lines.push((idx + 1) + '. ' + txt);
        if (w && typeof w === 'object' && (w.imgUri || w.pictureUri || w.alt)) {
          pushGraphic(w.alt || ('Picture for ' + txt));
        }
      });
    }
    var items = Array.isArray(p.items) ? p.items : (Array.isArray(p.questions) ? p.questions : []);
    if (items.length) {
      pushHeading(2, 'Items');
      items.forEach(function (it, idx) {
        if (typeof it === 'string') {
          lines.push((idx + 1) + '. ' + cleanLine(it));
          return;
        }
        if (!it || typeof it !== 'object') return;
        var q = cleanLine(it.prompt || it.question || it.expr || it.word || it.text || '');
        if (q) lines.push((idx + 1) + '. ' + q);
        if (it.imgUri || it.pictureUri || it.aidUri || it.graphic || it.alt || it.aidLabel || it.graphicDescription) {
          pushGraphic(it.graphicDescription || it.alt || it.aidLabel || (q ? ('Graphic for ' + q) : ('Item ' + (idx + 1) + ' graphic')));
        }
        if (Array.isArray(it.choices) && it.choices.length) {
          it.choices.forEach(function (ch, cIdx) {
            var chTxt = cleanLine(choiceText(ch));
            if (chTxt) lines.push('   ' + letterLabel(cIdx) + '. ' + chTxt);
          });
        }
      });
    }
    if (Array.isArray(p.answerKey) && p.answerKey.length) {
      pushHeading(2, 'Answer Key');
      p.answerKey.forEach(function (ans, idx) {
        var aTxt = typeof ans === 'string' ? cleanLine(ans) : cleanLine(ans && (ans.answer || ans.text || ''));
        if (aTxt) lines.push((idx + 1) + '. ' + aTxt);
      });
    }
    while (lines.length && lines[lines.length - 1] === '') lines.pop();
    return lines.join('\n') + '\n';
  }

  function downloadText(text, filename, win, doc) {
    var w = win || (typeof window === 'object' && window !== null ? window : root);
    var d = doc || (w && w.document) || (typeof document === 'object' && document !== null ? document : null);
    if (!w || !d || typeof w.Blob !== 'function' || !w.URL || typeof w.URL.createObjectURL !== 'function') {
      return false;
    }
    var safeName = String(filename || 'braille-prep.txt').replace(/[\x00-\x1f\x7f\\/:*?"<>|]/g, '').trim() || 'braille-prep.txt';
    if (!/\.txt$/i.test(safeName)) safeName += '.txt';
    var blob = new w.Blob([String(text == null ? '' : text)], { type: 'text/plain;charset=utf-8' });
    var url = w.URL.createObjectURL(blob);
    var link = d.createElement('a');
    link.href = url;
    link.download = safeName;
    link.hidden = true;
    (d.body || d.documentElement).appendChild(link);
    link.click();
    if (link.parentNode) link.parentNode.removeChild(link);
    if (typeof w.setTimeout === 'function') {
      w.setTimeout(function () {
        try { w.URL.revokeObjectURL(url); } catch (_) {}
      }, 15000);
    }
    return true;
  }

  // ---------------------------------------------------------------------------
  // 10c. Refreshable Braille & Embosser (.brf) Serializer (UEB Grade 1 + Nemeth Math)
  // ---------------------------------------------------------------------------
  // Produces North American Braille Computer Code (NABCC) 64-character ASCII
  // Braille ready for refreshable braille displays (Focus, Mantis, Brailliant)
  // and embossers (Index, Romeo, Juliet, ViewPlus).
  // - 40-cell line wrapping (configurable via opts.cellsPerLine)
  // - 25-line pagination with CRLF, Braille page numbers, and form-feed (\f)
  // - UEB Grade 1 (Uncontracted) letter/capital/number/punctuation rules
  // - UEB-Nemeth math switch indicators (_% ... _:) around math expressions
  var BRF_DIGIT_MAP = { '1': 'A', '2': 'B', '3': 'C', '4': 'D', '5': 'E', '6': 'F', '7': 'G', '8': 'H', '9': 'I', '0': 'J' };
  var BRF_NEMETH_DIGIT_MAP = { '1': '1', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9', '0': '0' };
  var BRF_UEB_PUNCT = {
    '.': '4', ',': '1', ';': '2', ':': '3', '?': '8', '!': '6',
    '-': '-', '\u2013': ',-', '\u2014': ',-', '\'': '\'', '\u2019': '\'', '\u2018': '\'',
    '"': '8', '\u201c': '8', '\u201d': '0',
    '(': '"<', ')': '">', '[': '.<', ']': '.>',
    '/': '_/', '&': '@&', '$': '@S', '%': '.0', '@': '@A', '#': '_?', '*': '"9', '_': '.-'
  };

  function encodeUebNumber(numStr) {
    var out = '#';
    for (var i = 0; i < numStr.length; i++) {
      var ch = numStr[i];
      if (BRF_DIGIT_MAP[ch]) out += BRF_DIGIT_MAP[ch];
      else if (ch === '.') out += '4';
      else if (ch === ',') out += '1';
    }
    return out;
  }

  function encodeNemethExpr(expr) {
    var s = String(expr || '')
      .replace(/\u2212/g, '-')
      .replace(/\u00d7/g, '*')
      .replace(/\u00f7/g, '\u00f7')
      .replace(/\u00b2/g, '^2')
      .replace(/\u00b3/g, '^3');
    // Convert simple fractions a/b into Nemeth fraction ?a/b#
    s = s.replace(/(\d+(?:\.\d+)?|[A-Za-z])\s*\/\s*(\d+(?:\.\d+)?|[A-Za-z])/g, '?$1/$2#');
    var out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (ch === ' ') { out += ' '; continue; }
      if (BRF_NEMETH_DIGIT_MAP[ch]) {
        if (i === 0 || s[i - 1] === ' ' || s[i - 1] === '(') out += '#';
        out += BRF_NEMETH_DIGIT_MAP[ch];
      } else if (ch === '?') { out += '?'; }
      else if (ch === '#') { out += '#'; }
      else if (ch === '/') { out += '/'; }
      else if (ch === '+') { out += '+'; }
      else if (ch === '-') { out += '-'; }
      else if (ch === '*') { out += '@*'; }
      else if (ch === '\u00f7') { out += './'; }
      else if (ch === '=') { out += ' .K '; }
      else if (ch === '<') { out += ' "K '; }
      else if (ch === '>') { out += ' .1 '; }
      else if (ch === '\u2264') { out += ' "K: '; }
      else if (ch === '\u2265') { out += ' .1: '; }
      else if (ch === '^') { out += '^'; }
      else if (ch === '\u221a') { out += '>'; }
      else if (ch === '\u03c0') { out += '.P'; }
      else if (ch === '%') { out += '@0'; }
      else if (ch === '(') { out += '('; }
      else if (ch === ')') { out += ')'; }
      else if (ch === '.') { out += '.'; }
      else if (/[A-Z]/.test(ch)) { out += ',' + ch; }
      else if (/[a-z]/.test(ch)) { out += ch.toUpperCase(); }
    }
    return '_% ' + out.replace(/\s+/g, ' ').trim() + ' _:';
  }

  function looksLikeMathToken(tok) {
    if (!tok) return false;
    if (/^\d+\s*\/\s*\d+$/.test(tok)) return true;
    if (/[+\u2212\u00d7\u00f7=\u2264\u2265\u221a\u03c0\u00b2\u00b3^]/.test(tok)) return true;
    return false;
  }

  function encodeUebWord(word) {
    var s = String(word || '');
    if (!s) return '';
    // Normalize ASCII-safe Latin accents for NABCC 64-char ASCII Braille
    if (typeof s.normalize === 'function') {
      s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    // Check if entire token is a math fragment (e.g. 3/4, x^2, 2x+5=17)
    if (looksLikeMathToken(s)) {
      return encodeNemethExpr(s);
    }
    // Split leading/trailing punctuation around core word
    var leadMatch = /^([(\["'\u201c\u2018]+)/.exec(s);
    var lead = leadMatch ? leadMatch[1] : '';
    var rest = s.slice(lead.length);
    var trailMatch = /([.,;:?!)\]"'\u201d\u2019]+)$/.exec(rest);
    var trail = trailMatch ? trailMatch[1] : '';
    var core = trail ? rest.slice(0, rest.length - trail.length) : rest;

    var encPunct = function (str) {
      var res = '';
      for (var i = 0; i < str.length; i++) {
        var c = str[i];
        res += Object.prototype.hasOwnProperty.call(BRF_UEB_PUNCT, c) ? BRF_UEB_PUNCT[c] : '';
      }
      return res;
    };

    var out = encPunct(lead);
    if (core) {
      // Pure numeric token (e.g. 12, 3.5, 1,000, 45%)
      if (/^\$?\d[\d,.]*%?$/.test(core)) {
        var hasDollar = core[0] === '$';
        var hasPct = core[core.length - 1] === '%';
        var digits = core.replace(/^\$/, '').replace(/%$/, '');
        if (hasDollar) out += '@S';
        out += encodeUebNumber(digits);
        if (hasPct) out += '.0';
      } else if (/^[A-Z]{2,}$/.test(core)) {
        // ALL-CAPS word indicator in UEB: ,,WORD
        out += ',,' + core;
      } else {
        var inNumeric = false;
        for (var i = 0; i < core.length; i++) {
          var ch = core[i];
          if (BRF_DIGIT_MAP[ch]) {
            if (!inNumeric) { out += '#'; inNumeric = true; }
            out += BRF_DIGIT_MAP[ch];
          } else if (/[A-Z]/.test(ch)) {
            inNumeric = false;
            out += ',' + ch;
          } else if (/[a-z]/.test(ch)) {
            if (inNumeric && ch >= 'a' && ch <= 'j') out += ';';
            inNumeric = false;
            out += ch.toUpperCase();
          } else if (Object.prototype.hasOwnProperty.call(BRF_UEB_PUNCT, ch)) {
            if (!(inNumeric && (ch === '.' || ch === ','))) inNumeric = false;
            out += BRF_UEB_PUNCT[ch];
          }
        }
      }
    }
    out += encPunct(trail);
    return out;
  }

  function encodeAsciiBraille(line) {
    var s = String(line == null ? '' : line).replace(/\r\n?/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    // Keep contiguous math equations (including leading fractions like 3/4 + 1/8) together inside a single Nemeth block
    var mathEqRe = /(?:\b[a-zA-Z0-9]+(?:\/[a-zA-Z0-9]+)?|\(\s*[a-zA-Z0-9+\-\u2212\s]+\s*\))(?:\s*(?:[+\u2212\u00d7\u00f7=\u2264\u2265<>]|\^|\u00b2|\u00b3)\s*(?:\b[a-zA-Z0-9./]+|\(\s*[a-zA-Z0-9+\-\u2212\s]+\s*\)|_{2,}|\?))+/g;
    var segments = [];
    var lastIdx = 0;
    var m;
    while ((m = mathEqRe.exec(s)) !== null) {
      if (m.index > lastIdx) segments.push({ math: false, text: s.slice(lastIdx, m.index) });
      segments.push({ math: true, text: m[0] });
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < s.length) segments.push({ math: false, text: s.slice(lastIdx) });

    var parts = [];
    for (var si = 0; si < segments.length; si++) {
      var seg = segments[si];
      if (seg.math) {
        parts.push(encodeNemethExpr(seg.text));
      } else {
        var toks = seg.text.trim().split(/\s+/).filter(Boolean);
        for (var ti = 0; ti < toks.length; ti++) {
          var enc = encodeUebWord(toks[ti]);
          if (enc) parts.push(enc);
        }
      }
    }
    // Enforce strict NABCC printable 64-char ASCII range (0x20..0x5F)
    return parts.join(' ').toUpperCase().replace(/[^\x20-\x5F]/g, '').replace(/\s+/g, ' ').trim();
  }

  function wrapBrailleCells(brfText, maxCells, firstIndent, contIndent) {
    var width = Math.max(12, Math.min(80, Math.floor(Number(maxCells) || 40)));
    var p1 = firstIndent || '';
    var p2 = contIndent || '';
    var words = String(brfText || '').split(' ').filter(Boolean);
    if (!words.length) return [''];
    var out = [];
    var cur = p1;
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      // Hard-split any single overlong token > width cells
      while (w.length > width - p2.length) {
        var spaceLeft = width - cur.length - (cur.trim() ? 1 : 0);
        if (spaceLeft < 4) {
          out.push(cur.replace(/\s+$/, ''));
          cur = p2;
          spaceLeft = width - cur.length;
        }
        cur += (cur.trim() ? ' ' : '') + w.slice(0, spaceLeft);
        out.push(cur.replace(/\s+$/, ''));
        cur = p2;
        w = w.slice(spaceLeft);
      }
      if (!w) continue;
      var sep = cur.trim() ? ' ' : '';
      if (cur.length + sep.length + w.length <= width) {
        cur += sep + w;
      } else {
        if (cur.trim()) out.push(cur.replace(/\s+$/, ''));
        cur = p2 + w;
      }
    }
    if (cur.trim() || !out.length) out.push(cur.replace(/\s+$/, ''));
    return out;
  }

  function exportBrailleBrf(payload, opts) {
    var o = opts && typeof opts === 'object' ? opts : {};
    var cellsPerLine = Math.max(20, Math.min(44, Math.floor(Number(o.cellsPerLine) || 40)));
    var linesPerPage = Math.max(15, Math.min(30, Math.floor(Number(o.linesPerPage) || 25)));
    var linearText = exportBraillePrepText(payload);
    var srcLines = linearText.replace(/\r\n?/g, '\n').split('\n');
    var brfLines = [];

    for (var i = 0; i < srcLines.length; i++) {
      var raw = srcLines[i];
      var trimmed = raw.trim();
      if (!trimmed) {
        if (brfLines.length && brfLines[brfLines.length - 1] !== '') brfLines.push('');
        continue;
      }
      if (/^#\s+/.test(trimmed)) {
        // Level 1 heading: centered per BANA Braille Formats when <= cellsPerLine
        var h1 = encodeAsciiBraille(trimmed.replace(/^#\s+/, ''));
        var h1Wrapped = wrapBrailleCells(h1, cellsPerLine, '', '');
        if (brfLines.length && brfLines[brfLines.length - 1] !== '') brfLines.push('');
        h1Wrapped.forEach(function (ln) {
          var pad = Math.max(0, Math.floor((cellsPerLine - ln.length) / 2));
          brfLines.push(' '.repeat(pad) + ln);
        });
        brfLines.push('');
      } else if (/^##\s+/.test(trimmed)) {
        // Level 2 heading: cell-5 heading (4 leading spaces)
        var h2 = encodeAsciiBraille(trimmed.replace(/^##\s+/, ''));
        if (brfLines.length && brfLines[brfLines.length - 1] !== '') brfLines.push('');
        wrapBrailleCells(h2, cellsPerLine, '    ', '    ').forEach(function (ln) { brfLines.push(ln); });
      } else if (/^\[Graphic description:\s*/i.test(trimmed)) {
        var cap = trimmed.replace(/^\[Graphic description:\s*/i, '[Tactile graphic: ');
        wrapBrailleCells(encodeAsciiBraille(cap), cellsPerLine, '  ', '  ').forEach(function (ln) { brfLines.push(ln); });
      } else if (/^\d+\.\s+/.test(trimmed)) {
        // Numbered item: 1-3 format (starts cell 1, runover cell 3)
        wrapBrailleCells(encodeAsciiBraille(trimmed), cellsPerLine, '', '  ').forEach(function (ln) { brfLines.push(ln); });
      } else if (/^\s+[A-Za-z]\.\s+/.test(raw)) {
        // Multiple-choice option: 3-5 format (starts cell 3, runover cell 5)
        wrapBrailleCells(encodeAsciiBraille(trimmed), cellsPerLine, '  ', '    ').forEach(function (ln) { brfLines.push(ln); });
      } else {
        // Standard paragraph: 3-1 format (2 leading spaces first line, runover cell 1)
        wrapBrailleCells(encodeAsciiBraille(trimmed), cellsPerLine, '  ', '').forEach(function (ln) { brfLines.push(ln); });
      }
    }
    while (brfLines.length && brfLines[brfLines.length - 1] === '') brfLines.pop();

    // Paginate into 25-line Braille pages with top-right page numbers & form-feed (\f)
    var pages = [];
    var pageNum = 1;
    var cursor = 0;
    while (cursor < brfLines.length || pages.length === 0) {
      var pageLines = [];
      var maxBody = pageNum === 1 ? linesPerPage : (linesPerPage - 1);
      if (pageNum > 1) {
        var pTag = encodeUebNumber(String(pageNum));
        var spaces = Math.max(1, cellsPerLine - pTag.length);
        pageLines.push(' '.repeat(spaces) + pTag);
      }
      while (cursor < brfLines.length && pageLines.length < linesPerPage) {
        if (pageLines.length === (pageNum > 1 ? 1 : 0) && brfLines[cursor] === '') {
          cursor++;
          continue;
        }
        pageLines.push(brfLines[cursor++]);
      }
      pages.push(pageLines.join('\r\n'));
      pageNum++;
      if (cursor >= brfLines.length) break;
    }
    return pages.join('\r\n\f') + '\r\n';
  }

  function downloadBrf(brfText, filename, win, doc) {
    var w = win || (typeof window === 'object' && window !== null ? window : root);
    var d = doc || (w && w.document) || (typeof document === 'object' && document !== null ? document : null);
    if (!w || !d || typeof w.Blob !== 'function' || !w.URL || typeof w.URL.createObjectURL !== 'function') {
      return false;
    }
    var safeName = String(filename || 'braille-ready.brf').replace(/[\x00-\x1f\x7f\\/:*?"<>|]/g, '').trim() || 'braille-ready.brf';
    if (!/\.brf$/i.test(safeName)) safeName += '.brf';
    var blob = new w.Blob([String(brfText == null ? '' : brfText)], { type: 'text/plain;charset=us-ascii' });
    var url = w.URL.createObjectURL(blob);
    var link = d.createElement('a');
    link.href = url;
    link.download = safeName;
    link.hidden = true;
    (d.body || d.documentElement).appendChild(link);
    link.click();
    if (link.parentNode) link.parentNode.removeChild(link);
    if (typeof w.setTimeout === 'function') {
      w.setTimeout(function () {
        try { w.URL.revokeObjectURL(url); } catch (_) {}
      }, 15000);
    }
    return true;
  }

  // ---------------------------------------------------------------------------
  // 11. Browser Download Helper
  // ---------------------------------------------------------------------------
  function downloadDocx(result, win, doc) {
    var w = win || (typeof window === 'object' && window !== null ? window : root);
    var d = doc || (w && w.document) || (typeof document === 'object' && document !== null ? document : null);
    if (!result || !w || !d || typeof w.Blob !== 'function' || !w.URL || typeof w.URL.createObjectURL !== 'function') {
      return false;
    }
    var blobParts = Array.isArray(result.parts) && result.parts.length
      ? result.parts
      : (result.bytes ? [result.bytes] : null);
    if (!blobParts) return false;
    var filename = ensureDocxFilename(result.filename, 'worksheet');
    var blob = new w.Blob(blobParts, { type: DOCX_MIME });
    var url = w.URL.createObjectURL(blob);
    var link = d.createElement('a');
    link.href = url;
    link.download = filename;
    link.hidden = true;
    (d.body || d.documentElement).appendChild(link);
    link.click();
    if (link.parentNode) link.parentNode.removeChild(link);
    if (typeof w.setTimeout === 'function') {
      w.setTimeout(function () {
        try { w.URL.revokeObjectURL(url); } catch (_) {}
      }, 15000);
    }
    return true;
  }

  var api = {
    version: VERSION,
    MIME: DOCX_MIME,
    DENSITY: DENSITY,
    resolveDensity: resolveDensity,
    escapeXml: xmlEsc,
    formatMathRunsXml: formatMathRunsXml,
    buildOmmlEquationXml: buildOmmlEquationXml,
    exportBraillePrepText: exportBraillePrepText,
    encodeAsciiBraille: encodeAsciiBraille,
    exportBrailleBrf: exportBrailleBrf,
    downloadText: downloadText,
    downloadBrf: downloadBrf,
    prepareImagesAsync: prepareImagesAsync,
    buildWordSoundsDocx: buildWordSoundsDocx,
    buildVocabDocx: buildVocabDocx,
    buildReadAlongDocx: buildReadAlongDocx,
    buildScoringSheetDocx: buildScoringSheetDocx,
    buildMathWorksheetDocx: buildMathWorksheetDocx,
    buildMathWorksheetDocxAsync: buildMathWorksheetDocxAsync,
    buildVisualMathDocx: buildVisualMathDocx,
    buildVisualMathDocxAsync: buildVisualMathDocxAsync,
    buildMazeWorksheetDocx: buildMazeWorksheetDocx,
    buildChoiceWorksheetDocx: buildChoiceWorksheetDocx,
    buildProgressReportDocx: buildProgressReportDocx,
    buildAacBoardDocx: buildAacBoardDocx,
    buildGeneralHandoutDocx: buildGeneralHandoutDocx,
    buildGeneralHandoutDocxAsync: buildGeneralHandoutDocxAsync,
    buildWordCardsDocx: buildWordCardsDocx,
    buildSymbolRunnerDocx: buildSymbolRunnerDocx,
    buildPlaylistPassportDocx: buildPlaylistPassportDocx,
    buildLiteracyCbmDocx: buildLiteracyCbmDocx,
    buildVocabFrayerDocx: buildVocabFrayerDocx,
    buildCornellNotesDocx: buildCornellNotesDocx,
    buildCerLabReportDocx: buildCerLabReportDocx,
    downloadDocx: downloadDocx
  };

  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketDocx = api;
  if (typeof module === 'object' && module && module.exports) module.exports = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));
