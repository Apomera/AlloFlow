/* AlloFlow Packets — Opt-In Built-In Guided Page Reader & Low-Vision Reflow Helper
   Strictly OFF by default. Built-in reading aid (NOT a replacement for NVDA, JAWS, VoiceOver, or ChromeVox).
   Strict CSP: connect-src 'none', pure DOM createElement/textContent and external CSS classes only.
   HARD MUTUAL EXCLUSION: Enabling Screen Reader Mode (srQuiet) immediately stops playback, removes shortcut listeners, and hides all Guided Reader UI. */
(function (root) {
  'use strict';

  var CATEGORIES = [
    {
      id: 'heading',
      label: 'Headings',
      singular: 'Heading',
      selector: 'h1, h2, h3, h4, h5, h6, [role="heading"]',
    },
    {
      id: 'landmark',
      label: 'Landmarks',
      singular: 'Landmark',
      selector: 'main, nav, header, footer, aside, [role="main"], [role="navigation"], [role="banner"], [role="contentinfo"], [role="complementary"], [role="region"][aria-label], [role="region"][aria-labelledby], section[aria-label], section[aria-labelledby]',
    },
    {
      id: 'section',
      label: 'Questions & Sections',
      singular: 'Section',
      selector: 'section, article, fieldset, [data-pw-question], .pw-stage-card, .pw-question-card, .card, [role="group"][aria-label], [role="group"][aria-labelledby]',
    },
    {
      id: 'table',
      label: 'Tables',
      singular: 'Table',
      selector: 'table, [role="table"], [role="grid"]',
    },
    {
      id: 'control',
      label: 'Controls',
      singular: 'Control',
      selector: 'button:not(:disabled), a[href], input:not([type="hidden"]):not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [role="button"], [role="link"], [role="tab"]',
    },
  ];

  var CATEGORY_MAP = Object.create(null);
  CATEGORIES.forEach(function (c) { CATEGORY_MAP[c.id] = c; });

  var RATE_STEPS = [0.6, 0.8, 1.0, 1.25, 1.5, 1.75, 2.0];
  var REFLOW_OPTIONS = [100, 125, 150, 200];
  var DISCLAIMER_TEXT = 'Built-in reading aid (not a replacement for NVDA, JAWS, VoiceOver, or ChromeVox). For a screen reader, turn on quiet audio. Alt + Shift + G returns to the controls.';

  var MATH_DENOM_SINGULAR = {
    2: 'half', 3: 'third', 4: 'fourth', 5: 'fifth', 6: 'sixth',
    7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth',
    12: 'twelfth', 16: 'sixteenth', 20: 'twentieth', 100: 'hundredth',
  };
  var MATH_DENOM_PLURAL = {
    2: 'halves', 3: 'thirds', 4: 'fourths', 5: 'fifths', 6: 'sixths',
    7: 'sevenths', 8: 'eighths', 9: 'ninths', 10: 'tenths',
    12: 'twelfths', 16: 'sixteenths', 20: 'twentieths', 100: 'hundredths',
  };
  var MATH_ORDINALS = {
    1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th',
    6: '6th', 7: '7th', 8: '8th', 9: '9th', 10: '10th',
  };

  function docRef() {
    return root && root.document ? root.document : null;
  }

  function isSrQuiet() {
    try {
      var d = docRef();
      if (d && d.documentElement && d.documentElement.dataset) {
        if (d.documentElement.dataset.udlSrQuiet === '1' || d.documentElement.dataset.alloSrQuiet === '1') {
          return true;
        }
      }
      if (root && root.AlloPacketUdl && typeof root.AlloPacketUdl.isScreenReaderQuiet === 'function') {
        if (root.AlloPacketUdl.isScreenReaderQuiet()) return true;
      }
      if (root && root.AlloPathwaySpeech && typeof root.AlloPathwaySpeech.isScreenReaderQuiet === 'function') {
        if (root.AlloPathwaySpeech.isScreenReaderQuiet()) return true;
      }
      var st = root && root.localStorage;
      if (st && typeof st.getItem === 'function') {
        var raw = st.getItem('alloflow-packets-udl/1');
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && parsed.srQuiet === true) return true;
        }
        var mainQuiet = st.getItem('allo_sr_quiet_mode');
        if (mainQuiet === '1' || mainQuiet === 'true') return true;
      }
    } catch (_) {}
    return false;
  }

  function clampRate(val) {
    var n = Number(val);
    if (!isFinite(n)) return 1.0;
    return Math.round(Math.max(0.6, Math.min(2.0, n)) * 100) / 100;
  }

  function normalizeReflow(pct) {
    var n = Number(pct);
    return REFLOW_OPTIONS.indexOf(n) !== -1 ? n : 100;
  }

  function normalizeText(str) {
    return String(str || '').replace(/\s+/g, ' ').trim();
  }

  function prefersReducedMotion() {
    try {
      return !!(root && typeof root.matchMedia === 'function' && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) { return false; }
  }

  function isElementInsideReader(el) {
    if (!el || typeof el.closest !== 'function') return false;
    return !!el.closest('#gr-reader-dock, #gr-quick-jump-modal, .gr-launch-btn');
  }

  function safeComputedStyle(node) {
    try {
      return (node && node.nodeType === 1 && root && typeof root.getComputedStyle === 'function')
        ? root.getComputedStyle(node)
        : null;
    } catch (_) {
      return null;
    }
  }

  function isElementVisible(el) {
    if (!el || el.nodeType !== 1 || !el.isConnected) return false;
    if (isElementInsideReader(el)) return false;
    // A collapsed disclosure exposes only its summary. Its other children
    // can still have a non-hidden computed display in several browsers.
    for (var p = el; p; p = p.parentElement) {
      if (p.hidden || p.getAttribute('aria-hidden') === 'true' || p.hasAttribute('inert')) return false;
      if (p.parentElement && p.parentElement.tagName === 'DETAILS' && !p.parentElement.open && p.tagName !== 'SUMMARY') return false;
      if (typeof el.checkVisibility !== 'function') {
        var computed = safeComputedStyle(p);
        if (computed && (computed.display === 'none' || computed.visibility === 'hidden')) return false;
      }
    }
    return typeof el.checkVisibility !== 'function' || el.checkVisibility({ visibilityProperty: true });
  }

  function mathTag(node) {
    if (!node || node.nodeType !== 1) return '';
    return String(node.localName || node.tagName || '').toLowerCase();
  }

  function elementChildren(node) {
    var out = [];
    if (!node) return out;
    for (var ch = node.firstChild; ch; ch = ch.nextSibling) {
      if (ch.nodeType === 1) out.push(ch);
    }
    return out;
  }

  function mathNodeToExpr(node) {
    if (!node || node.nodeType !== 1) return '';
    var tag = mathTag(node);
    if (tag === 'mphantom' || tag === 'annotation' || tag === 'annotation-xml') return '';
    if (tag === 'mn' || tag === 'mi' || tag === 'mtext' || tag === 'ms') {
      return normalizeText(node.textContent);
    }
    if (tag === 'mo') {
      var raw = String(node.textContent || '');
      if (raw === '\u2062') return '';
      if (raw === '\u2064') return ' ';
      return normalizeText(raw);
    }
    var kids = elementChildren(node);
    if (tag === 'semantics') {
      return kids.length ? mathNodeToExpr(kids[0]) : '';
    }
    if (tag === 'mfrac') {
      var num = kids[0] ? mathNodeToExpr(kids[0]) : '';
      var den = kids[1] ? mathNodeToExpr(kids[1]) : '';
      if (/^\d+$/.test(num) && /^\d+$/.test(den)) return num + '/' + den;
      return '\\frac{' + num + '}{' + den + '}';
    }
    if (tag === 'msup') {
      var sBase = kids[0] ? mathNodeToExpr(kids[0]) : '';
      var sExp = kids[1] ? mathNodeToExpr(kids[1]) : '';
      var bWrap = /^[a-zA-Z0-9]+$/.test(sBase) ? sBase : ('{' + sBase + '}');
      return bWrap + '^{' + sExp + '}';
    }
    if (tag === 'msub') {
      var subBase = kids[0] ? mathNodeToExpr(kids[0]) : '';
      var subIdx = kids[1] ? mathNodeToExpr(kids[1]) : '';
      return subBase + '_{' + subIdx + '}';
    }
    if (tag === 'msubsup') {
      var sdBase = kids[0] ? mathNodeToExpr(kids[0]) : '';
      var sdSub = kids[1] ? mathNodeToExpr(kids[1]) : '';
      var sdSup = kids[2] ? mathNodeToExpr(kids[2]) : '';
      return sdBase + '_{' + sdSub + '}^{' + sdSup + '}';
    }
    if (tag === 'msqrt') {
      var sqBody = kids.map(mathNodeToExpr).filter(Boolean).join(' ');
      return '\\sqrt{' + sqBody + '}';
    }
    if (tag === 'mroot') {
      var rtBody = kids[0] ? mathNodeToExpr(kids[0]) : '';
      var rtIdx = kids[1] ? mathNodeToExpr(kids[1]) : '';
      return rtIdx ? ('\\sqrt[' + rtIdx + ']{' + rtBody + '}') : ('\\sqrt{' + rtBody + '}');
    }
    if (tag === 'mfenced') {
      var fOpen = node.getAttribute('open') || '(';
      var fClose = node.getAttribute('close') || ')';
      var fSep = (node.getAttribute('separators') || ',').charAt(0) || ',';
      return fOpen + kids.map(mathNodeToExpr).filter(Boolean).join(fSep + ' ') + fClose;
    }
    if (!kids.length) return normalizeText(node.textContent);
    var out = '';
    for (var i = 0; i < kids.length; i += 1) {
      var kTag = mathTag(kids[i]);
      if (kTag === 'mphantom') continue;
      if (kTag === 'mo' && kids[i].textContent === '\u2062') continue;
      var piece = mathNodeToExpr(kids[i]);
      if (!piece || !piece.trim()) continue;
      if (out && !/\s$/.test(out)) out += ' ';
      out += piece;
    }
    return out.trim();
  }

  function fallbackSpeakMathOp(raw, node) {
    if (raw === '\u2062') return '';
    if (raw === '\u2064') return 'and';
    var op = normalizeText(raw);
    if (op === '+') return 'plus';
    if (op === '-' || op === '\u2212') {
      return (node && node.getAttribute('form') === 'prefix') ? 'negative' : 'minus';
    }
    if (op === '*' || op === '\u00d7' || op === '\u00b7' || op === '\u22c5') return 'times';
    if (op === '\u00f7') return 'divided by';
    if (op === '=') return 'equals';
    if (op === '<') return 'is less than';
    if (op === '>') return 'is greater than';
    if (op === '\u2264') return 'is less than or equal to';
    if (op === '\u2265') return 'is greater than or equal to';
    if (op === '\u2260') return 'is not equal to';
    if (op === '\u2248') return 'is approximately equal to';
    if (op === '\u00b1') return 'plus or minus';
    if (op === '%') return 'percent';
    if (op === '\u2192') return 'gives';
    if (op === '(') return 'open paren';
    if (op === ')') return 'close paren';
    return op;
  }

  function fallbackSpeakMathNode(node) {
    if (!node || node.nodeType !== 1) return '';
    var tag = mathTag(node);
    if (tag === 'mphantom' || tag === 'annotation' || tag === 'annotation-xml') return '';
    if (tag === 'mn' || tag === 'mi' || tag === 'mtext' || tag === 'ms') {
      return normalizeText(node.textContent);
    }
    if (tag === 'mo') {
      return fallbackSpeakMathOp(String(node.textContent || ''), node);
    }
    var kids = elementChildren(node);
    if (tag === 'semantics') {
      return kids.length ? fallbackSpeakMathNode(kids[0]) : '';
    }
    if (tag === 'mfrac') {
      var num = kids[0] ? fallbackSpeakMathNode(kids[0]) : '';
      var den = kids[1] ? fallbackSpeakMathNode(kids[1]) : '';
      if (/^\d+$/.test(num) && /^\d+$/.test(den)) {
        var nVal = Number(num);
        var dVal = Number(den);
        if (nVal === 1 && MATH_DENOM_SINGULAR[dVal]) return '1 ' + MATH_DENOM_SINGULAR[dVal];
        if (nVal !== 1 && MATH_DENOM_PLURAL[dVal]) return num + ' ' + MATH_DENOM_PLURAL[dVal];
      }
      return normalizeText(num + ' over ' + den);
    }
    if (tag === 'msup') {
      var base = kids[0] ? fallbackSpeakMathNode(kids[0]) : '';
      var exp = kids[1] ? fallbackSpeakMathNode(kids[1]) : '';
      if (exp === '2') return normalizeText(base + ' squared');
      if (exp === '3') return normalizeText(base + ' cubed');
      if (/^\d+$/.test(exp) && MATH_ORDINALS[Number(exp)]) {
        return normalizeText(base + ' to the ' + MATH_ORDINALS[Number(exp)] + ' power');
      }
      return normalizeText(base + ' to the power of ' + exp);
    }
    if (tag === 'msub') {
      var subBase = kids[0] ? fallbackSpeakMathNode(kids[0]) : '';
      var subIdx = kids[1] ? fallbackSpeakMathNode(kids[1]) : '';
      return normalizeText(subBase + ' sub ' + subIdx);
    }
    if (tag === 'msubsup') {
      var sdBase = kids[0] ? fallbackSpeakMathNode(kids[0]) : '';
      var sdSub = kids[1] ? fallbackSpeakMathNode(kids[1]) : '';
      var sdSup = kids[2] ? fallbackSpeakMathNode(kids[2]) : '';
      var supPhrase = sdSup === '2' ? 'squared' : sdSup === '3' ? 'cubed' : ('to the power of ' + sdSup);
      return normalizeText(sdBase + ' sub ' + sdSub + ' ' + supPhrase);
    }
    if (tag === 'msqrt') {
      var sqBody = kids.map(fallbackSpeakMathNode).filter(Boolean).join(' ');
      return normalizeText('square root of ' + sqBody);
    }
    if (tag === 'mroot') {
      var rtBody = kids[0] ? fallbackSpeakMathNode(kids[0]) : '';
      var rtIdx = kids[1] ? fallbackSpeakMathNode(kids[1]) : '';
      if (rtIdx === '3') return normalizeText('cube root of ' + rtBody);
      return normalizeText((rtIdx ? (rtIdx + ' ') : '') + 'root of ' + rtBody);
    }
    if (tag === 'mfenced') {
      return normalizeText('open paren ' + kids.map(fallbackSpeakMathNode).filter(Boolean).join(' comma ') + ' close paren');
    }
    if (!kids.length) return normalizeText(node.textContent);
    return normalizeText(kids.map(fallbackSpeakMathNode).filter(Boolean).join(' '));
  }

  function speakMathElement(node) {
    if (!node || node.nodeType !== 1) return '';
    var direct = normalizeText(node.getAttribute('data-spoken') || node.getAttribute('data-math-spoken'));
    if (direct) return direct;
    var expr = normalizeText(node.getAttribute('alttext')) || mathNodeToExpr(node);
    if (expr && root && root.AlloPacketMathRender && typeof root.AlloPacketMathRender.toSpokenMath === 'function') {
      try {
        var spoken = normalizeText(root.AlloPacketMathRender.toSpokenMath(expr));
        if (spoken) return spoken;
      } catch (_) {}
    }
    return normalizeText(fallbackSpeakMathNode(node));
  }

  function visibleText(el) {
    var parts = [];
    function collect(node) {
      if (node.nodeType === 3) {
        parts.push(node.nodeValue);
        return;
      }
      if (node.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|SELECT|TEXTAREA|INPUT)$/.test(node.tagName)) return;
      if (node.hidden || node.hasAttribute('inert') || node.getAttribute('aria-hidden') === 'true' || isElementInsideReader(node)) return;
      var s = safeComputedStyle(node);
      if (s && (s.display === 'none' || s.visibility === 'hidden')) return;
      var dataSpoken = normalizeText(node.getAttribute('data-spoken'));
      if (dataSpoken) {
        parts.push(dataSpoken);
        return;
      }
      var dataMathSpoken = normalizeText(node.getAttribute('data-math-spoken'));
      if (dataMathSpoken && (mathTag(node) === 'math' || (typeof node.querySelector === 'function' && node.querySelector('math')))) {
        parts.push(dataMathSpoken);
        return;
      }
      if (mathTag(node) === 'math') {
        var spokenMath = speakMathElement(node);
        if (spokenMath) parts.push(spokenMath);
        return;
      }
      if (node.tagName === 'DETAILS' && !node.open) {
        var summary = node.querySelector('summary');
        if (summary) collect(summary);
        return;
      }
      for (var child = node.firstChild; child; child = child.nextSibling) collect(child);
    }
    collect(el);
    return normalizeText(parts.join(' '));
  }

  function isTableElement(el) {
    if (!el || el.nodeType !== 1) return false;
    var tag = String(el.tagName || '').toUpperCase();
    var role = String(el.getAttribute('role') || '').toLowerCase();
    return tag === 'TABLE' || role === 'table' || role === 'grid';
  }

  function getRowCells(rowEl) {
    var out = [];
    if (!rowEl || rowEl.nodeType !== 1) return out;
    var tag = String(rowEl.tagName || '').toUpperCase();
    if (tag === 'TR') {
      for (var ch = rowEl.firstChild; ch; ch = ch.nextSibling) {
        if (ch.nodeType !== 1) continue;
        var ct = String(ch.tagName || '').toUpperCase();
        if ((ct === 'TH' || ct === 'TD') && isElementVisible(ch)) out.push(ch);
      }
      return out;
    }
    var roleCells = rowEl.querySelectorAll('[role="columnheader"], [role="rowheader"], [role="cell"], [role="gridcell"]');
    for (var i = 0; i < roleCells.length; i += 1) {
      if (isElementVisible(roleCells[i]) && roleCells[i].closest('[role="row"]') === rowEl) {
        out.push(roleCells[i]);
      }
    }
    return out;
  }

  function collectTableRows(tableEl) {
    var rows = [];
    if (!isTableElement(tableEl)) return rows;
    var tag = String(tableEl.tagName || '').toUpperCase();
    if (tag === 'TABLE') {
      var allTr = tableEl.querySelectorAll('tr');
      for (var i = 0; i < allTr.length; i += 1) {
        var tr = allTr[i];
        if (tr.closest('table') !== tableEl) continue;
        if (!isElementVisible(tr)) continue;
        if (getRowCells(tr).length) rows.push(tr);
      }
      return rows;
    }
    var roleRows = tableEl.querySelectorAll('[role="row"]');
    for (var j = 0; j < roleRows.length; j += 1) {
      var rr = roleRows[j];
      if (rr.closest('[role="table"], [role="grid"], table') !== tableEl) continue;
      if (!isElementVisible(rr)) continue;
      if (getRowCells(rr).length) rows.push(rr);
    }
    return rows;
  }

  function isColumnHeaderRow(rowEl, rowIdx, totalRows) {
    var parentTag = rowEl.parentElement ? String(rowEl.parentElement.tagName || '').toUpperCase() : '';
    if (parentTag === 'THEAD') return true;
    var cells = getRowCells(rowEl);
    if (!cells.length) return false;
    var hasExplicitColHeader = cells.some(function (c) {
      var scope = String(c.getAttribute('scope') || '').toLowerCase();
      var role = String(c.getAttribute('role') || '').toLowerCase();
      return scope === 'col' || scope === 'colgroup' || role === 'columnheader';
    });
    if (hasExplicitColHeader) return true;
    if (rowIdx === 0 && totalRows > 1) {
      return cells.every(function (c) {
        var ct = String(c.tagName || '').toUpperCase();
        var scope = String(c.getAttribute('scope') || '').toLowerCase();
        return ct === 'TH' && scope !== 'row' && scope !== 'rowgroup';
      });
    }
    return false;
  }

  function getTableTitle(tableEl) {
    if (!tableEl || tableEl.nodeType !== 1) return 'Data table';
    var d = docRef();
    var cap = tableEl.querySelector('caption');
    if (cap && cap.closest('table') === tableEl) {
      var capText = visibleText(cap);
      if (capText) return capText;
    }
    var ariaLabel = normalizeText(tableEl.getAttribute('aria-label'));
    if (ariaLabel) return ariaLabel;
    var labelledBy = normalizeText(tableEl.getAttribute('aria-labelledby'));
    if (labelledBy && d) {
      var lParts = labelledBy.split(/\s+/).map(function (id) {
        var ref = d.getElementById(id);
        return ref ? visibleText(ref) : '';
      }).filter(Boolean);
      if (lParts.length) return lParts.join(' ');
    }
    return 'Data table';
  }

  function analyzeTable(tableEl) {
    var title = getTableTitle(tableEl);
    var allRows = collectTableRows(tableEl);
    var headerRows = [];
    var dataRows = [];
    for (var i = 0; i < allRows.length; i += 1) {
      if (isColumnHeaderRow(allRows[i], i, allRows.length)) headerRows.push(allRows[i]);
      else dataRows.push(allRows[i]);
    }
    var colHeaders = [];
    if (headerRows.length) {
      var hCells = getRowCells(headerRows[headerRows.length - 1]);
      for (var h = 0; h < hCells.length; h += 1) {
        var hText = visibleText(hCells[h]);
        var hSpan = Math.max(1, Number(hCells[h].colSpan) || 1);
        for (var hs = 0; hs < hSpan; hs += 1) colHeaders.push(hText);
      }
    }
    var colCount = colHeaders.length;
    for (var r = 0; r < dataRows.length; r += 1) {
      var rCells = getRowCells(dataRows[r]);
      var rowSpanSum = 0;
      for (var c = 0; c < rCells.length; c += 1) {
        rowSpanSum += Math.max(1, Number(rCells[c].colSpan) || 1);
      }
      if (rowSpanSum > colCount) colCount = rowSpanSum;
    }
    var rowCount = dataRows.length;
    var rowWord = rowCount === 1 ? 'row' : 'rows';
    var colWord = colCount === 1 ? 'column' : 'columns';
    var summary = title + ', ' + rowCount + ' ' + rowWord + ', ' + colCount + ' ' + colWord + '.';
    var namedCols = colHeaders.filter(Boolean);
    if (namedCols.length) {
      summary += ' Columns: ' + namedCols.join(', ') + '.';
    }
    return {
      title: title,
      headerRows: headerRows,
      dataRows: dataRows,
      colHeaders: colHeaders,
      hasColHeaders: namedCols.length > 0,
      rowCount: rowCount,
      colCount: colCount,
      summary: summary,
    };
  }

  function formatTableRow(tableEl, rowIndex) {
    var info = analyzeTable(tableEl);
    if (!info.dataRows.length || rowIndex < 0 || rowIndex >= info.dataRows.length) return '';
    var rowEl = info.dataRows[rowIndex];
    var cells = getRowCells(rowEl);
    var pairs = [];
    if (!info.hasColHeaders && cells.length === 2 &&
        String(cells[0].tagName || '').toUpperCase() === 'TH' &&
        String(cells[1].tagName || '').toUpperCase() === 'TD') {
      var kText = visibleText(cells[0]);
      var vText = visibleText(cells[1]);
      pairs.push(kText && vText ? (kText + ': ' + vText) : (kText || vText));
    } else {
      var colIdx = 0;
      for (var i = 0; i < cells.length; i += 1) {
        var cell = cells[i];
        var cellText = visibleText(cell);
        var hdr = info.colHeaders[colIdx] || '';
        if (hdr && cellText) pairs.push(hdr + ': ' + cellText);
        else if (hdr && !cellText) pairs.push(hdr + ': empty');
        else if (cellText) pairs.push(cellText);
        colIdx += Math.max(1, Number(cell.colSpan) || 1);
      }
    }
    return 'Row ' + (rowIndex + 1) + ' of ' + info.dataRows.length + ': ' + pairs.join(', ') + '.';
  }

  function summarizeTable(tableEl) {
    return analyzeTable(tableEl).summary;
  }

  function getAccessibleName(el) {
    if (!el || el.nodeType !== 1) return '';
    var d = docRef();
    var ariaLabel = normalizeText(el.getAttribute('aria-label'));
    if (ariaLabel) return ariaLabel;
    var labelledBy = normalizeText(el.getAttribute('aria-labelledby'));
    if (labelledBy && d) {
      var parts = labelledBy.split(/\s+/).map(function (id) {
        var ref = d.getElementById(id);
        return ref ? normalizeText(ref.textContent) : '';
      }).filter(Boolean);
      if (parts.length) return parts.join(' ');
    }
    var tag = String(el.tagName || '').toUpperCase();
    if (tag === 'TABLE') {
      var cap = el.querySelector('caption');
      if (cap && normalizeText(cap.textContent)) return normalizeText(cap.textContent);
    }
    if (tag === 'FIELDSET') {
      var leg = el.querySelector('legend');
      if (leg && normalizeText(leg.textContent)) return normalizeText(leg.textContent);
    }
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
      var label = el.labels && el.labels[0];
      if (label) {
        var labelText = visibleText(label);
        if (labelText) return labelText;
      }
    }
    if (tag === 'MAIN' || tag === 'HEADER' || tag === 'FOOTER' || tag === 'NAV' || tag === 'ASIDE') {
      var heading = el.querySelector('h1, h2');
      return (heading && isElementVisible(heading) && visibleText(heading)) || describeRole(el);
    }
    if (tag === 'SECTION' || tag === 'ARTICLE') {
      var head = el.querySelector('h1, h2, h3, h4, h5, h6');
      if (head && isElementVisible(head)) return visibleText(head);
    }
    var text = visibleText(el);
    if (text) return text.length > 140 ? (text.slice(0, 137) + '\u2026') : text;
    var title = normalizeText(el.getAttribute('title') || el.getAttribute('alt') || el.getAttribute('placeholder'));
    if (title) return title;
    return tag.toLowerCase();
  }

  function getSpeakableText(el) {
    if (!el || el.nodeType !== 1) return '';
    var directSpoken = normalizeText(el.getAttribute('data-spoken'));
    if (directSpoken) return directSpoken;
    if (mathTag(el) === 'math') return speakMathElement(el);
    if (isTableElement(el)) {
      if (state.tableEl === el && state.tableRowIndex >= 0) {
        return formatTableRow(el, state.tableRowIndex);
      }
      var info = analyzeTable(el);
      if (!info.dataRows.length) return info.summary;
      var tParts = [info.summary];
      var limit = Math.min(info.dataRows.length, 10);
      for (var r = 0; r < limit; r += 1) {
        tParts.push(formatTableRow(el, r));
      }
      if (info.dataRows.length > limit) {
        tParts.push('Use Next Row to hear the remaining rows.');
      }
      return tParts.join(' ');
    }
    var tag = String(el.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') {
      var nm = getAccessibleName(el);
      if (tag === 'INPUT' && /^(password|file|email|tel|url|hidden)$/.test(el.type)) return nm;
      if (tag === 'INPUT' && /^(checkbox|radio)$/.test(el.type)) return nm + (el.checked ? ', selected' : ', unselected');
      var val = tag === 'SELECT' && el.options && el.selectedIndex >= 0
        ? normalizeText(el.options[el.selectedIndex].textContent)
        : normalizeText(el.value);
      return val ? (nm + ': ' + val) : nm;
    }
    if (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY') return getAccessibleName(el);
    return visibleText(el) || getAccessibleName(el);
  }

  function describeRole(el) {
    if (!el || el.nodeType !== 1) return 'Element';
    var tag = String(el.tagName || '').toUpperCase();
    var role = String(el.getAttribute('role') || '').toLowerCase();
    if (/^H[1-6]$/.test(tag)) return 'Heading ' + tag.slice(1);
    if (role === 'heading') {
      var lvl = el.getAttribute('aria-level');
      return lvl ? ('Heading ' + lvl) : 'Heading';
    }
    if (tag === 'MAIN' || role === 'main') return 'Main landmark';
    if (tag === 'NAV' || role === 'navigation') return 'Navigation landmark';
    if (tag === 'HEADER' || role === 'banner') return 'Banner landmark';
    if (tag === 'FOOTER' || role === 'contentinfo') return 'Footer landmark';
    if (tag === 'ASIDE' || role === 'complementary') return 'Complementary landmark';
    if (tag === 'TABLE' || role === 'table' || role === 'grid') return 'Table';
    if (tag === 'BUTTON' || role === 'button') return 'Button';
    if (tag === 'A' || role === 'link') return 'Link';
    if (tag === 'SELECT') return 'Menu';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return 'Input';
    if (tag === 'SUMMARY') return 'Disclosure button';
    return 'Section';
  }

  // State — strictly OFF by default
  var state = {
    mounted: false,
    enabled: false,
    category: 'heading',
    currentEl: null,
    currentIndex: -1,
    tableEl: null,
    tableRowIndex: -1,
    tableRowEl: null,
    rate: 1.0,
    reflow: 100,
    speaking: false,
    paused: false,
    utterance: null,
    quickJumpOpen: false,
    quickJumpCategory: 'heading',
    shortcutBound: false,
    udlBound: false,
  };

  var nodes = {
    launchBtn: null,
    dock: null,
    catSelect: null,
    rateSelect: null,
    pauseBtn: null,
    statusEl: null,
    tableGroup: null,
    prevRowBtn: null,
    nextRowBtn: null,
    tableRowPosEl: null,
    reflowBtns: {},
    modalBackdrop: null,
    modalDialog: null,
    modalTabs: {},
    modalList: null,
    modalEmpty: null,
    quickJumpTrigger: null,
  };

  function mk(tag, cls, text) {
    var d = docRef();
    var el = d.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = String(text);
    return el;
  }

  function setStatus(msg) {
    if (nodes.statusEl) nodes.statusEl.textContent = String(msg || '');
  }

  function clearTableRowHighlight() {
    if (state.tableRowEl && state.tableRowEl.nodeType === 1) {
      state.tableRowEl.classList.remove('gr-current-row');
    }
    state.tableRowEl = null;
  }

  function syncTableUi() {
    if (!nodes.tableGroup) return;
    if (!state.tableEl || !isElementVisible(state.tableEl)) {
      nodes.tableGroup.hidden = true;
      if (nodes.tableRowPosEl) nodes.tableRowPosEl.textContent = '';
      return;
    }
    var info = analyzeTable(state.tableEl);
    nodes.tableGroup.hidden = false;
    var hasRows = info.dataRows.length > 0;
    if (nodes.prevRowBtn) nodes.prevRowBtn.disabled = !hasRows;
    if (nodes.nextRowBtn) nodes.nextRowBtn.disabled = !hasRows;
    if (nodes.tableRowPosEl) {
      if (state.tableRowIndex >= 0 && state.tableRowIndex < info.dataRows.length) {
        nodes.tableRowPosEl.textContent = 'Row ' + (state.tableRowIndex + 1) + ' of ' + info.dataRows.length;
      } else {
        nodes.tableRowPosEl.textContent = info.rowCount + (info.rowCount === 1 ? ' row' : ' rows') + ' \u00d7 ' + info.colCount + (info.colCount === 1 ? ' col' : ' cols');
      }
    }
  }

  function clearFocusRing() {
    clearTableRowHighlight();
    state.tableEl = null;
    state.tableRowIndex = -1;
    var prev = state.currentEl;
    if (prev && prev.nodeType === 1) {
      prev.classList.remove('gr-current-focus');
      if (prev.getAttribute('data-gr-temp-tabindex') === '1') {
        prev.removeAttribute('tabindex');
        prev.removeAttribute('data-gr-temp-tabindex');
      }
    }
    state.currentEl = null;
    syncTableUi();
  }

  function collectElements(categoryId) {
    var d = docRef();
    if (!d || typeof d.querySelectorAll !== 'function') return [];
    var cat = CATEGORY_MAP[categoryId] || CATEGORY_MAP.heading;
    var raw = d.querySelectorAll(cat.selector);
    var out = [];
    for (var i = 0; i < raw.length; i += 1) {
      var el = raw[i];
      if (!isElementVisible(el)) continue;
      if (cat.id === 'section' || cat.id === 'landmark') {
        var nm = getAccessibleName(el);
        if (!nm) continue;
      }
      out.push(el);
    }
    return out;
  }

  function focusElement(el, opts) {
    if (!el || !isElementVisible(el)) return false;
    var o = opts || {};
    clearFocusRing();
    if (state.utterance) stopSpeech(false);
    state.currentEl = el;
    el.classList.add('gr-current-focus');
    var hasNativeTab = /^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(String(el.tagName || '').toUpperCase()) || el.hasAttribute('tabindex');
    if (!hasNativeTab) {
      el.setAttribute('tabindex', '-1');
      el.setAttribute('data-gr-temp-tabindex', '1');
    }
    try {
      if (typeof el.focus === 'function') el.focus({ preventScroll: false });
    } catch (_) {
      try { el.focus(); } catch (__) {}
    }
    try {
      if (typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    } catch (_) {}
    var roleText = describeRole(el);
    var nameText = getAccessibleName(el);
    var posText = (typeof o.index === 'number' && typeof o.total === 'number' && o.total > 0)
      ? (' (' + (o.index + 1) + ' of ' + o.total + ')')
      : '';
    if (isTableElement(el)) {
      state.tableEl = el;
      state.tableRowIndex = -1;
      state.tableRowEl = null;
      syncTableUi();
      setStatus(roleText + posText + ': ' + summarizeTable(el));
    } else {
      state.tableEl = null;
      state.tableRowIndex = -1;
      state.tableRowEl = null;
      syncTableUi();
      setStatus(roleText + posText + ': ' + nameText);
    }
    if (o.speak) speakCurrent();
    return true;
  }

  function stepTableRow(delta, opts) {
    if (!state.enabled || isSrQuiet()) return null;
    var tableEl = state.tableEl || (isTableElement(state.currentEl) ? state.currentEl : null);
    if (!tableEl || !isElementVisible(tableEl)) return null;
    state.tableEl = tableEl;
    var info = analyzeTable(tableEl);
    if (!info.dataRows.length) {
      setStatus(info.title + ' has no data rows.');
      syncTableUi();
      return null;
    }
    var nextIdx;
    if (state.tableRowIndex < 0 || state.tableRowIndex >= info.dataRows.length) {
      nextIdx = delta >= 0 ? 0 : (info.dataRows.length - 1);
    } else {
      nextIdx = (state.tableRowIndex + delta + info.dataRows.length) % info.dataRows.length;
    }
    clearTableRowHighlight();
    if (state.utterance) stopSpeech(false);
    state.tableRowIndex = nextIdx;
    state.tableRowEl = info.dataRows[nextIdx];
    state.tableRowEl.classList.add('gr-current-row');
    try {
      if (typeof state.tableRowEl.scrollIntoView === 'function') {
        state.tableRowEl.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    } catch (_) {}
    syncTableUi();
    var rowSpeech = formatTableRow(tableEl, nextIdx);
    setStatus(rowSpeech);
    if (opts && opts.speak) speakText(rowSpeech, state.tableRowEl);
    return state.tableRowEl;
  }

  function stepWalker(delta, categoryOverride) {
    if (!state.enabled || isSrQuiet()) return null;
    var catId = categoryOverride && CATEGORY_MAP[categoryOverride] ? categoryOverride : state.category;
    if (catId !== state.category) {
      state.category = catId;
      state.currentIndex = -1;
      if (nodes.catSelect) nodes.catSelect.value = catId;
    }
    var items = collectElements(catId);
    if (!items.length) {
      var cat = CATEGORY_MAP[catId] || CATEGORY_MAP.heading;
      setStatus('No visible ' + cat.label.toLowerCase() + ' found on this page.');
      return null;
    }
    var curIdx = state.currentEl ? items.indexOf(state.currentEl) : -1;
    var nextIdx;
    if (curIdx === -1) {
      nextIdx = delta >= 0 ? 0 : (items.length - 1);
    } else {
      nextIdx = (curIdx + delta + items.length) % items.length;
    }
    state.currentIndex = nextIdx;
    var target = items[nextIdx];
    focusElement(target, { index: nextIdx, total: items.length });
    return target;
  }

  function resolveElementLang(target) {
    var cur = target && target.nodeType === 1 ? target : null;
    while (cur) {
      var raw = (typeof cur.getAttribute === 'function' ? cur.getAttribute('lang') : '') || cur.lang || '';
      var trimmed = normalizeText(raw);
      if (trimmed) return trimmed;
      cur = cur.parentElement;
    }
    var d = docRef();
    var docEl = d && d.documentElement;
    var docLang = docEl ? normalizeText((typeof docEl.getAttribute === 'function' ? docEl.getAttribute('lang') : '') || docEl.lang) : '';
    return docLang || 'en';
  }

  function pickLocalVoice(target) {
    try {
      var synth = root && root.speechSynthesis;
      if (!synth || typeof synth.getVoices !== 'function') return null;
      var voices = synth.getVoices() || [];
      var local = voices.filter(function (v) { return v && v.localService !== false; });
      if (!local.length) return null;
      var resolved = resolveElementLang(target);
      var reqFull = resolved.toLowerCase().replace(/_/g, '-');
      var reqBase = reqFull.split('-')[0];
      var exactStrict = null;
      var exactOther = null;
      var baseStrict = null;
      var baseOther = null;
      for (var i = 0; i < local.length; i += 1) {
        var v = local[i];
        var vFull = String(v.lang || '').trim().toLowerCase().replace(/_/g, '-');
        var vBase = vFull.split('-')[0];
        if (!vBase) continue;
        var isStrictLocal = v.localService === true;
        if (vFull === reqFull) {
          if (isStrictLocal && (!exactStrict || v.default)) exactStrict = v;
          else if (!isStrictLocal && (!exactOther || v.default)) exactOther = v;
        } else if (vBase === reqBase) {
          if (isStrictLocal && (!baseStrict || v.default)) baseStrict = v;
          else if (!isStrictLocal && (!baseOther || v.default)) baseOther = v;
        }
      }
      return exactStrict || exactOther || baseStrict || baseOther || null;
    } catch (_) {
      return null;
    }
  }

  function syncPauseUi() {
    if (!nodes.pauseBtn) return;
    nodes.pauseBtn.textContent = state.paused ? 'Resume' : 'Pause';
    nodes.pauseBtn.setAttribute('aria-pressed', state.paused ? 'true' : 'false');
    nodes.pauseBtn.disabled = !state.speaking && !state.paused;
  }

  function stopSpeech(announce) {
    var wasReading = !!state.utterance;
    state.utterance = null;
    state.speaking = false;
    state.paused = false;
    try {
      if (wasReading && root && root.speechSynthesis && typeof root.speechSynthesis.cancel === 'function') {
        root.speechSynthesis.cancel();
      }
    } catch (_) {}
    syncPauseUi();
    if (announce) setStatus('Speech stopped.');
  }

  function speakText(text, langTargetOverride) {
    if (!state.enabled || isSrQuiet()) {
      stopSpeech(false);
      return false;
    }
    var clean = normalizeText(text);
    if (!clean) return false;
    var synth = root && root.speechSynthesis;
    if (!synth || typeof synth.speak !== 'function' || typeof root.SpeechSynthesisUtterance !== 'function') {
      setStatus('Offline speech is unavailable in this browser.');
      return false;
    }
    var langTarget = langTargetOverride || state.tableRowEl || state.currentEl;
    var resolvedLang = resolveElementLang(langTarget);
    var voice = pickLocalVoice(langTarget);
    if (!voice) {
      setStatus('No local offline speech voice is available for this language. You can still navigate and enlarge the text.');
      return false;
    }
    try {
      // Notify a listening activity only once we have a usable local voice.
      if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
        root.dispatchEvent(new root.CustomEvent('alloflow:guided-reader-speech'));
      }
      synth.cancel();
      var utt = new root.SpeechSynthesisUtterance(clean);
      utt.voice = voice;
      utt.lang = voice.lang || resolvedLang || 'en-US';
      utt.rate = clampRate(state.rate);
      state.utterance = utt;
      state.speaking = true;
      state.paused = false;
      utt.onend = utt.onerror = function () {
        if (state.utterance !== utt) return;
        state.utterance = null;
        state.speaking = false;
        state.paused = false;
        syncPauseUi();
      };
      syncPauseUi();
      synth.speak(utt);
      return true;
    } catch (_) {
      state.utterance = null;
      state.speaking = false;
      state.paused = false;
      syncPauseUi();
      return false;
    }
  }

  function speakCurrent() {
    if (!state.enabled || isSrQuiet()) return false;
    var target = state.currentEl && isElementVisible(state.currentEl) ? state.currentEl : null;
    if (!target) {
      target = stepWalker(1);
    }
    if (!target) return false;
    var txt = getSpeakableText(target);
    if (!txt) return false;
    var langTarget = (state.tableEl === target && state.tableRowEl) ? state.tableRowEl : target;
    return speakText(txt, langTarget);
  }

  function pauseSpeech() {
    if (!state.enabled || isSrQuiet() || !state.speaking) return false;
    try {
      var synth = root && root.speechSynthesis;
      if (synth && typeof synth.pause === 'function') {
        synth.pause();
        state.paused = true;
        syncPauseUi();
        setStatus('Speech paused.');
        return true;
      }
    } catch (_) {}
    return false;
  }

  function resumeSpeech() {
    if (!state.enabled || isSrQuiet() || !state.paused) return false;
    try {
      var synth = root && root.speechSynthesis;
      if (synth && typeof synth.resume === 'function') {
        synth.resume();
        state.paused = false;
        syncPauseUi();
        setStatus('Speech resumed.');
        return true;
      }
    } catch (_) {}
    return false;
  }

  function repeatSpeech() {
    // Re-read the current visible content rather than replaying a previous
    // step, hidden answer or value the learner has since cleared.
    return speakCurrent();
  }

  function setRate(nextRate) {
    state.rate = clampRate(nextRate);
    if (nodes.rateSelect) {
      var matched = String(state.rate);
      var opts = nodes.rateSelect.options;
      for (var i = 0; i < opts.length; i += 1) {
        if (Math.abs(Number(opts[i].value) - state.rate) < 0.01) {
          nodes.rateSelect.selectedIndex = i;
          matched = '';
          break;
        }
      }
      if (matched && nodes.rateSelect.value !== matched) nodes.rateSelect.value = matched;
    }
    return state.rate;
  }

  function setReflow(pct) {
    var d = docRef();
    var resolved = normalizeReflow(pct);
    state.reflow = resolved;
    if (d && d.documentElement) {
      if (resolved === 100) d.documentElement.removeAttribute('data-gr-reflow');
      else d.documentElement.setAttribute('data-gr-reflow', String(resolved));
    }
    REFLOW_OPTIONS.forEach(function (val) {
      var b = nodes.reflowBtns[val];
      if (b) b.setAttribute('aria-pressed', resolved === val ? 'true' : 'false');
    });
    setStatus('Low-vision text reflow set to ' + resolved + '%.');
    return resolved;
  }

  function renderQuickJumpList(catId) {
    if (!nodes.modalList || !nodes.modalEmpty) return;
    var resolvedCat = CATEGORY_MAP[catId] ? catId : 'heading';
    state.quickJumpCategory = resolvedCat;
    CATEGORIES.forEach(function (c) {
      var tab = nodes.modalTabs[c.id];
      if (tab) tab.setAttribute('aria-pressed', c.id === resolvedCat ? 'true' : 'false');
    });
    nodes.modalList.replaceChildren();
    var items = collectElements(resolvedCat);
    if (!items.length) {
      nodes.modalEmpty.hidden = false;
      nodes.modalEmpty.textContent = 'No visible ' + CATEGORY_MAP[resolvedCat].label.toLowerCase() + ' on this page.';
      return;
    }
    nodes.modalEmpty.hidden = true;
    items.forEach(function (el, idx) {
      var li = mk('li', 'gr-qj-li');
      var btn = mk('button', 'gr-qj-item', describeRole(el) + ': ' + getAccessibleName(el));
      btn.type = 'button';
      btn.setAttribute('data-gr-qj-idx', String(idx));
      btn.addEventListener('click', function () {
        closeQuickJump(false);
        state.category = resolvedCat;
        state.currentIndex = idx;
        if (nodes.catSelect) nodes.catSelect.value = resolvedCat;
        focusElement(el, { index: idx, total: items.length });
      });
      li.appendChild(btn);
      nodes.modalList.appendChild(li);
    });
  }

  function openQuickJump(catId) {
    if (!state.enabled || isSrQuiet() || !nodes.modalBackdrop) return false;
    state.quickJumpOpen = true;
    nodes.modalBackdrop.hidden = false;
    renderQuickJumpList(catId || state.category);
    var firstFocus = nodes.modalList.querySelector('button') || nodes.modalDialog.querySelector('button');
    if (firstFocus && typeof firstFocus.focus === 'function') {
      try { firstFocus.focus(); } catch (_) {}
    }
    return true;
  }

  function closeQuickJump(restoreFocus) {
    if (!state.quickJumpOpen) return false;
    state.quickJumpOpen = false;
    if (nodes.modalBackdrop) nodes.modalBackdrop.hidden = true;
    if (restoreFocus !== false && nodes.quickJumpTrigger && typeof nodes.quickJumpTrigger.focus === 'function') {
      try { nodes.quickJumpTrigger.focus(); } catch (_) {}
    }
    return true;
  }

  function onDocumentKeyDown(ev) {
    if (!state.enabled || isSrQuiet()) return;
    if (!ev || ev.isComposing) return;
    if (state.quickJumpOpen) {
      if (ev.key === 'Escape' || ev.key === 'Esc') {
        ev.preventDefault();
        ev.stopPropagation();
        closeQuickJump(true);
        return;
      }
      if (ev.key === 'Tab' && nodes.modalDialog) {
        var focusable = Array.prototype.slice.call(
          nodes.modalDialog.querySelectorAll('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])')
        );
        if (focusable.length) {
          var d = docRef();
          var first = focusable[0];
          var last = focusable[focusable.length - 1];
          if (ev.shiftKey && (d.activeElement === first || !nodes.modalDialog.contains(d.activeElement))) {
            ev.preventDefault();
            last.focus();
          } else if (!ev.shiftKey && d.activeElement === last) {
            ev.preventDefault();
            first.focus();
          }
        }
      }
      return;
    }
    // Let an open practice dialog handle its own keys, including Escape.
    if (ev.target && ev.target.closest && ev.target.closest('dialog[open], [role="dialog"][aria-modal="true"]')) return;
    if (ev.key === 'Escape' || ev.key === 'Esc') {
      if (state.speaking || state.paused) {
        ev.preventDefault();
        stopSpeech(true);
      }
      return;
    }
    if (ev.altKey && ev.shiftKey && !ev.ctrlKey && !ev.metaKey) {
      var k = String(ev.key || '').toLowerCase();
      if (k === 'g') { ev.preventDefault(); nodes.catSelect.focus(); }
      else if (k === 'n') { ev.preventDefault(); stepWalker(1); }
      else if (k === 'p') { ev.preventDefault(); stepWalker(-1); }
      else if (k === 'j') { ev.preventDefault(); openQuickJump(); }
      else if (k === 'r') { ev.preventDefault(); repeatSpeech(); }
      else if (k === 's') { ev.preventDefault(); speakCurrent(); }
      else if (k === 'arrowdown' && state.tableEl) { ev.preventDefault(); stepTableRow(1); }
      else if (k === 'arrowup' && state.tableEl) { ev.preventDefault(); stepTableRow(-1); }
      else if (k === ' ') {
        ev.preventDefault();
        if (state.paused) resumeSpeech();
        else pauseSpeech();
      }
    }
  }

  function bindShortcuts() {
    var d = docRef();
    if (!d || state.shortcutBound) return;
    d.addEventListener('keydown', onDocumentKeyDown, true);
    state.shortcutBound = true;
  }

  function unbindShortcuts() {
    var d = docRef();
    if (!d || !state.shortcutBound) return;
    d.removeEventListener('keydown', onDocumentKeyDown, true);
    state.shortcutBound = false;
  }

  function syncLaunchBtn() {
    if (!nodes.launchBtn) return;
    var quiet = isSrQuiet();
    nodes.launchBtn.hidden = quiet;
    nodes.launchBtn.setAttribute('aria-pressed', (!quiet && state.enabled) ? 'true' : 'false');
    nodes.launchBtn.textContent = (!quiet && state.enabled) ? 'Built-in Guided Reader: On' : 'Built-in Guided Reader';
  }

  function enable() {
    if (isSrQuiet()) {
      stopAndHide();
      return false;
    }
    if (!state.mounted) mount();
    if (!nodes.dock) return false;
    state.enabled = true;
    nodes.dock.hidden = false;
    bindShortcuts();
    syncLaunchBtn();
    syncPauseUi();
    setStatus('Choose what to find and use Next. Alt + Shift + G returns to these controls. Escape stops speech.');
    return true;
  }

  function disable() {
    stopSpeech(false);
    closeQuickJump(false);
    clearFocusRing();
    unbindShortcuts();
    state.enabled = false;
    if (nodes.dock) nodes.dock.hidden = true;
    setReflow(100);
    syncLaunchBtn();
    return true;
  }

  function stopAndHide() {
    stopSpeech(false);
    closeQuickJump(false);
    clearFocusRing();
    unbindShortcuts();
    state.enabled = false;
    if (nodes.dock) nodes.dock.hidden = true;
    if (nodes.modalBackdrop) nodes.modalBackdrop.hidden = true;
    setReflow(100);
    if (nodes.launchBtn) {
      nodes.launchBtn.hidden = true;
      nodes.launchBtn.setAttribute('aria-pressed', 'false');
    }
    return true;
  }

  function syncSrQuiet(quietFlag) {
    var quiet = typeof quietFlag === 'boolean' ? quietFlag : isSrQuiet();
    if (quiet) {
      stopAndHide();
    } else {
      syncLaunchBtn();
    }
  }

  function buildUi() {
    var d = docRef();
    if (!d || !d.body) return;
    if (d.getElementById('gr-reader-dock')) return;

    var dock = mk('section', 'gr-dock no-print pw-no-print');
    dock.id = 'gr-reader-dock';
    dock.lang = 'en';
    dock.dir = 'ltr';
    dock.setAttribute('aria-label', 'Built-in Guided Page Reader and Low-Vision Reflow Helper');
    dock.hidden = true;

    var inner = mk('div', 'gr-dock-inner');

    var head = mk('div', 'gr-dock-head');
    var titleWrap = mk('div', 'gr-dock-title-wrap');
    var title = mk('h2', 'gr-dock-title', 'Built-in Guided Page Reader');
    title.id = 'gr-dock-heading';
    var note = mk('p', 'gr-dock-note', DISCLAIMER_TEXT);
    titleWrap.append(title, note);

    var closeBtn = mk('button', 'gr-btn', 'Turn off reader');
    closeBtn.type = 'button';
    closeBtn.id = 'gr-btn-close';
    closeBtn.addEventListener('click', function () {
      disable();
      if (nodes.launchBtn && !nodes.launchBtn.hidden && typeof nodes.launchBtn.focus === 'function') {
        try { nodes.launchBtn.focus(); } catch (_) {}
      }
    });
    head.append(titleWrap, closeBtn);

    var controls = mk('div', 'gr-dock-controls');

    // Semantic walker controls
    var walkGroup = mk('div', 'gr-group');
    walkGroup.setAttribute('role', 'group');
    walkGroup.setAttribute('aria-label', 'Semantic page walker');
    var catLabel = mk('label', 'gr-group-label', 'Find');
    catLabel.setAttribute('for', 'gr-category-select');
    var catSelect = mk('select', 'gr-select');
    catSelect.id = 'gr-category-select';
    catSelect.setAttribute('aria-keyshortcuts', 'Alt+Shift+G');
    CATEGORIES.forEach(function (c) {
      var opt = mk('option', '', c.label);
      opt.value = c.id;
      catSelect.appendChild(opt);
    });
    catSelect.value = state.category;
    catSelect.addEventListener('change', function () {
      state.category = CATEGORY_MAP[catSelect.value] ? catSelect.value : 'heading';
      state.currentIndex = -1;
    });
    var prevBtn = mk('button', 'gr-btn', 'Previous');
    prevBtn.type = 'button';
    prevBtn.id = 'gr-btn-prev';
    prevBtn.addEventListener('click', function () { stepWalker(-1); });

    var nextBtn = mk('button', 'gr-btn', 'Next');
    nextBtn.type = 'button';
    nextBtn.id = 'gr-btn-next';
    nextBtn.addEventListener('click', function () { stepWalker(1); });

    var qjBtn = mk('button', 'gr-btn', 'Elements Quick-Jump');
    qjBtn.type = 'button';
    qjBtn.id = 'gr-btn-quick-jump';
    qjBtn.setAttribute('aria-haspopup', 'dialog');
    qjBtn.addEventListener('click', function () { openQuickJump(state.category); });

    walkGroup.append(catLabel, catSelect, prevBtn, nextBtn, qjBtn);

    // Offline speech controls
    var speechGroup = mk('div', 'gr-group');
    speechGroup.setAttribute('role', 'group');
    speechGroup.setAttribute('aria-label', 'Offline speech controls');
    var speakBtn = mk('button', 'gr-btn gr-btn-primary', 'Read');
    speakBtn.type = 'button';
    speakBtn.id = 'gr-btn-speak';
    speakBtn.addEventListener('click', function () { speakCurrent(); });

    var pauseBtn = mk('button', 'gr-btn', 'Pause');
    pauseBtn.type = 'button';
    pauseBtn.id = 'gr-btn-pause';
    pauseBtn.setAttribute('aria-pressed', 'false');
    pauseBtn.disabled = true;
    pauseBtn.addEventListener('click', function () {
      if (state.paused) resumeSpeech();
      else pauseSpeech();
    });

    var repeatBtn = mk('button', 'gr-btn', 'Repeat');
    repeatBtn.type = 'button';
    repeatBtn.id = 'gr-btn-repeat';
    repeatBtn.addEventListener('click', function () { repeatSpeech(); });

    var stopBtn = mk('button', 'gr-btn', 'Stop (Esc)');
    stopBtn.type = 'button';
    stopBtn.id = 'gr-btn-stop';
    stopBtn.addEventListener('click', function () { stopSpeech(true); });

    var rateLabel = mk('label', 'gr-group-label', 'Speed');
    rateLabel.setAttribute('for', 'gr-rate-select');
    var rateSelect = mk('select', 'gr-select');
    rateSelect.id = 'gr-rate-select';
    RATE_STEPS.forEach(function (r) {
      var opt = mk('option', '', (r % 1 === 0 ? r.toFixed(1) : String(r)) + 'x');
      opt.value = String(r);
      rateSelect.appendChild(opt);
    });
    rateSelect.value = '1';
    rateSelect.addEventListener('change', function () {
      setRate(rateSelect.value);
    });
    speechGroup.append(speakBtn, pauseBtn, repeatBtn, stopBtn, rateLabel, rateSelect);

    // Low-vision fluid rem reflow controls
    var reflowGroup = mk('div', 'gr-group');
    reflowGroup.setAttribute('role', 'group');
    reflowGroup.setAttribute('aria-label', 'Low-vision text reflow size');
    reflowGroup.appendChild(mk('span', 'gr-group-label', 'Text size'));
    REFLOW_OPTIONS.forEach(function (pct) {
      var rb = mk('button', 'gr-btn', pct + '%');
      rb.type = 'button';
      rb.setAttribute('data-gr-reflow-btn', String(pct));
      rb.setAttribute('aria-pressed', state.reflow === pct ? 'true' : 'false');
      rb.addEventListener('click', function () { setReflow(pct); });
      nodes.reflowBtns[pct] = rb;
      reflowGroup.appendChild(rb);
    });

    // Accessible Table Row-by-Row controls (shown only when a table is focused)
    var tableGroup = mk('div', 'gr-group gr-table-group');
    tableGroup.id = 'gr-table-group';
    tableGroup.setAttribute('role', 'group');
    tableGroup.setAttribute('aria-label', 'Table row reader');
    tableGroup.hidden = true;
    tableGroup.appendChild(mk('span', 'gr-group-label', 'Table rows'));
    var prevRowBtn = mk('button', 'gr-btn', 'Prev Row');
    prevRowBtn.type = 'button';
    prevRowBtn.id = 'gr-btn-prev-row';
    prevRowBtn.addEventListener('click', function () { stepTableRow(-1); });
    var nextRowBtn = mk('button', 'gr-btn', 'Next Row');
    nextRowBtn.type = 'button';
    nextRowBtn.id = 'gr-btn-next-row';
    nextRowBtn.addEventListener('click', function () { stepTableRow(1); });
    var tableRowPosEl = mk('span', 'gr-table-pos', '');
    tableRowPosEl.id = 'gr-table-row-pos';
    tableGroup.append(prevRowBtn, nextRowBtn, tableRowPosEl);

    controls.append(walkGroup, tableGroup, speechGroup, reflowGroup);

    var statusEl = mk('p', 'gr-status', '');
    statusEl.id = 'gr-status-live';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');

    inner.append(head, controls, statusEl);
    dock.appendChild(inner);
    d.body.appendChild(dock);

    // Quick-Jump Modal
    var backdrop = mk('div', 'gr-modal-backdrop no-print pw-no-print');
    backdrop.id = 'gr-quick-jump-modal';
    backdrop.lang = 'en';
    backdrop.dir = 'ltr';
    backdrop.hidden = true;
    backdrop.addEventListener('click', function (ev) {
      if (ev.target === backdrop) closeQuickJump(true);
    });

    var dialog = mk('div', 'gr-modal');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'gr-qj-title');

    var mHead = mk('div', 'gr-modal-head');
    var mTitle = mk('h2', 'gr-modal-title', 'Elements Quick-Jump');
    mTitle.id = 'gr-qj-title';
    var mClose = mk('button', 'gr-btn', 'Close');
    mClose.type = 'button';
    mClose.id = 'gr-qj-close';
    mClose.addEventListener('click', function () { closeQuickJump(true); });
    mHead.append(mTitle, mClose);

    var tabs = mk('div', 'gr-qj-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'Element categories');
    CATEGORIES.forEach(function (c) {
      var tab = mk('button', 'gr-qj-tab', c.label);
      tab.type = 'button';
      tab.setAttribute('aria-controls', 'gr-qj-list');
      tab.setAttribute('data-gr-qj-tab', c.id);
      tab.setAttribute('aria-pressed', c.id === 'heading' ? 'true' : 'false');
      tab.addEventListener('click', function () { renderQuickJumpList(c.id); });
      nodes.modalTabs[c.id] = tab;
      tabs.appendChild(tab);
    });

    var list = mk('ul', 'gr-qj-list');
    list.id = 'gr-qj-list';
    var empty = mk('p', 'gr-qj-empty', '');
    empty.hidden = true;

    dialog.append(mHead, tabs, list, empty);
    backdrop.appendChild(dialog);
    d.body.appendChild(backdrop);

    nodes.dock = dock;
    nodes.catSelect = catSelect;
    nodes.rateSelect = rateSelect;
    nodes.pauseBtn = pauseBtn;
    nodes.statusEl = statusEl;
    nodes.tableGroup = tableGroup;
    nodes.prevRowBtn = prevRowBtn;
    nodes.nextRowBtn = nextRowBtn;
    nodes.tableRowPosEl = tableRowPosEl;
    nodes.modalBackdrop = backdrop;
    nodes.modalDialog = dialog;
    nodes.modalList = list;
    nodes.modalEmpty = empty;
    nodes.quickJumpTrigger = qjBtn;
  }

  function mount(opts) {
    var d = docRef();
    if (!d || !d.body) return false;
    var o = opts || {};
    buildUi();

    var row = o.row ||
      (root && root.AlloPacketUdl && typeof root.AlloPacketUdl.getComfortBarHost === 'function' && (root.AlloPacketUdl.getComfortBarHost() || {}).row) ||
      d.querySelector('#udl-comfort-bar .udl-comfort-row');

    if (!nodes.launchBtn) {
      var existing = d.getElementById('gr-launch-btn');
      if (existing) {
        nodes.launchBtn = existing;
      } else if (row) {
        var btn = mk('button', 'btn btn-small udl-comfort-btn gr-launch-btn', 'Built-in Guided Reader');
        btn.type = 'button';
        btn.id = 'gr-launch-btn';
        btn.lang = 'en';
        btn.dir = 'ltr';
        btn.setAttribute('aria-controls', 'gr-reader-dock');
        btn.setAttribute('data-gr-launch', '1');
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', function () {
          if (state.enabled) disable();
          else if (enable()) nodes.catSelect.focus();
        });
        var resetBtn = row.querySelector('[data-udl-reset="1"]');
        if (resetBtn && resetBtn.parentNode === row) row.insertBefore(btn, resetBtn);
        else row.appendChild(btn);
        nodes.launchBtn = btn;
      }
    }

    if (!state.udlBound && root && typeof root.addEventListener === 'function') {
      var handleUdl = function () { syncSrQuiet(); };
      root.addEventListener('alloflow:udl-change', handleUdl);
      root.addEventListener('alloflow-udl-change', handleUdl);
      root.addEventListener('storage', function (ev) {
        if (!ev || ev.key === 'alloflow-packets-udl/1' || ev.key === 'allo_sr_quiet_mode') {
          syncSrQuiet();
        }
      });
      root.addEventListener('pagehide', function () { stopSpeech(false); });
      state.udlBound = true;
    }

    state.mounted = true;
    syncSrQuiet();
    return true;
  }

  var api = {
    DISCLAIMER_TEXT: DISCLAIMER_TEXT,
    CATEGORIES: CATEGORIES.map(function (c) { return c.id; }),
    RATE_MIN: 0.6,
    RATE_MAX: 2.0,
    REFLOW_OPTIONS: REFLOW_OPTIONS.slice(),
    mount: mount,
    enable: enable,
    disable: disable,
    stopAndHide: stopAndHide,
    syncSrQuiet: syncSrQuiet,
    isEnabled: function () { return !!state.enabled; },
    isShortcutListenerBound: function () { return !!state.shortcutBound; },
    collectElements: collectElements,
    focusElement: focusElement,
    next: function (cat) { return stepWalker(1, cat); },
    prev: function (cat) { return stepWalker(-1, cat); },
    nextRow: function (opts) { return stepTableRow(1, opts); },
    prevRow: function (opts) { return stepTableRow(-1, opts); },
    summarizeTable: summarizeTable,
    formatTableRow: formatTableRow,
    getSpeakableText: getSpeakableText,
    resolveLang: resolveElementLang,
    pickLocalVoice: pickLocalVoice,
    openQuickJump: openQuickJump,
    closeQuickJump: closeQuickJump,
    speakCurrent: speakCurrent,
    pause: pauseSpeech,
    resume: resumeSpeech,
    repeat: repeatSpeech,
    stopSpeech: function () { stopSpeech(true); },
    setRate: setRate,
    getRate: function () { return state.rate; },
    setReflow: setReflow,
    getReflow: function () { return state.reflow; },
    getState: function () {
      return {
        mounted: state.mounted,
        enabled: state.enabled,
        category: state.category,
        tableRowIndex: state.tableRowIndex,
        rate: state.rate,
        reflow: state.reflow,
        speaking: state.speaking,
        paused: state.paused,
        quickJumpOpen: state.quickJumpOpen,
        shortcutBound: state.shortcutBound,
        srQuiet: isSrQuiet(),
      };
    },
  };

  if (root) {
    root.AlloPacketGuidedReader = api;
    var d = docRef();
    if (d && typeof d.addEventListener === 'function') {
      if (d.readyState === 'loading') {
        d.addEventListener('DOMContentLoaded', function () { mount(); });
      } else {
        mount();
      }
    }
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null));
