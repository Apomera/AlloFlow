'use strict';

/**
 * Post-Chromium Interactive AcroForm Widget Overlay for PDF/UA-2 & PDF/UA-1.
 *
 * Uses zero-layout-shift CSS Anchor Positioning (`anchor-name` + sibling `<a>` sentinel)
 * inside Chromium print mode to harvest exact multi-page & `@page wide` landscape coordinates
 * and logical reading-order `/StructParent` mappings, then promotes each sentinel `/Link`
 * in-place into a PDF/UA-2 (ISO 14289-2) & PDF/UA-1 (ISO 14289-1) compliant `/Widget` and
 * renames its `/S /Link` StructElem in-place to `/S /Form`.
 *
 * Standards invariants:
 *   - Explicit `/AP << /N ... >>` on every widget using embedded TrueType font (never Standard-14)
 *   - Pure vector checkbox/radio appearances (zero ZapfDingbats)
 *   - NO `/NeedAppearances` key (forbidden in PDF/UA-2 §8.10 / PDF 2.0)
 *   - `/F 4` (Print), `/P <pageRef>`, `/TU`, `/Contents`, `/Tabs /S`, `/StructParent` preserved
 *   - Saved with `useObjectStreams: false, updateFieldAppearances: false` for `finalizeTaggedPdfBytes`
 */

const fs = require('fs');
const path = require('path');

const MAX_ACROFORM_WIDGETS = 400;
const SENTINEL_HOST = 'https://alloflow-field.invalid';

const NON_INTERACTIVE_INPUT_TYPES = new Set(['hidden', 'submit', 'button', 'reset', 'file', 'image']);

function hasInteractiveFormControls(html) {
  const cleaned = String(html || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(template|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  if (/<(?:textarea|select)\b/i.test(cleaned)) return true;
  for (const m of cleaned.matchAll(/<input\b([^>]*)>/gi)) {
    const attrs = m[1] || '';
    const tm = /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i.exec(attrs);
    const type = ((tm && (tm[1] || tm[2] || tm[3])) || 'text').trim().toLowerCase();
    if (!NON_INTERACTIVE_INPUT_TYPES.has(type)) return true;
  }
  return false;
}

function isValidEmbeddableFontBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 1000 || buf.length > 32 * 1024 * 1024) return false;
  const sfnt = buf.readUInt32BE(0);
  return sfnt === 0x00010000 || sfnt === 0x74727565 || sfnt === 0x4f54544f;
}

function pdfNum(n) {
  return Number.isFinite(n) ? Number(n.toFixed(3)) : 0;
}

function sanitizePdfNameToken(raw, fallback) {
  const cleaned = String(raw || '').replace(/[^A-Za-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48);
  return cleaned || fallback;
}

function resolveAcroFormDependencies(opts) {
  const o = opts || {};
  const assetsRoots = [
    o.assetsRoot,
    process.env.ALLOFLOW_MCP_ASSETS_DIR,
    path.join(__dirname, '..', 'assets'),
    path.join(__dirname, '..', '..'),
  ].filter(Boolean);
  let PDFLib = o.PDFLib || null;
  if (!PDFLib) {
    const pdfLibCandidates = [
      path.join(__dirname, 'vendor', 'pdf-lib.min.js'),
      ...assetsRoots.map((r) => path.join(r, 'runtime_assets', 'document', 'pdf-lib-1.17.1', 'pdf-lib.min.js')),
      path.join(__dirname, '..', '..', 'desktop', 'mcp', 'vendor', 'pdf-lib.min.js'),
      'pdf-lib',
    ];
    for (const cand of pdfLibCandidates) {
      try {
        if (cand !== 'pdf-lib' && !fs.existsSync(cand)) continue;
        PDFLib = require(cand);
        if (PDFLib && typeof PDFLib.PDFDocument === 'function') break;
      } catch (_) {
        PDFLib = null;
      }
    }
  }
  if (!PDFLib || typeof PDFLib.PDFDocument !== 'function') return null;

  let fontkit = o.fontkit || null;
  if (!fontkit) {
    const fkCandidates = [
      path.join(__dirname, 'vendor', 'fontkit.umd.min.js'),
      ...assetsRoots.map((r) => path.join(r, 'runtime_assets', 'document', 'fontkit-1.1.1', 'fontkit.umd.min.js')),
      path.join(__dirname, '..', '..', 'desktop', 'mcp', 'vendor', 'fontkit.umd.min.js'),
      '@pdf-lib/fontkit',
    ];
    for (const cand of fkCandidates) {
      try {
        if (cand !== '@pdf-lib/fontkit' && !fs.existsSync(cand)) continue;
        fontkit = require(cand);
        if (fontkit) break;
      } catch (_) {
        fontkit = null;
      }
    }
  }
  if (!fontkit) return null;

  let fontBytes = null;
  if (o.fontBytes && (Buffer.isBuffer(o.fontBytes) || o.fontBytes instanceof Uint8Array)) {
    const candBuf = Buffer.from(o.fontBytes);
    if (isValidEmbeddableFontBuffer(candBuf)) fontBytes = candBuf;
  }
  if (!fontBytes) {
    const assetsDir = o.assetsRoot || process.env.ALLOFLOW_MCP_ASSETS_DIR || '';
    const subDirs = [
      assetsDir ? path.join(assetsDir, 'vendor', 'fonts', 'substitutes') : null,
      path.join(__dirname, '..', 'assets', 'vendor', 'fonts', 'substitutes'),
      path.join(__dirname, 'assets', 'vendor', 'fonts', 'substitutes'),
      path.join(__dirname, '..', '..', 'vendor', 'fonts', 'substitutes'),
      path.join(__dirname, '..', '..', 'app', 'vendor', 'fonts', 'substitutes'),
      path.join(__dirname, '..', 'web-app', 'public', 'app', 'vendor', 'fonts', 'substitutes'),
    ].filter(Boolean);
    const subFontNames = o.preferBroadUnicodeFont
      ? ['DejaVuSans.ttf', 'LiberationSans-Regular.ttf', 'Tinos-Regular.ttf']
      : ['LiberationSans-Regular.ttf', 'DejaVuSans.ttf', 'Tinos-Regular.ttf'];
    const fontCandidates = [
      o.fontPath,
      ...subDirs.flatMap((dir) => subFontNames.map((name) => path.join(dir, name))),
      'C:/Windows/Fonts/arial.ttf',
      'C:/Windows/Fonts/segoeui.ttf',
      '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
      '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
      '/System/Library/Fonts/Supplemental/Arial.ttf',
    ].filter(Boolean);
    for (const fp of fontCandidates) {
      try {
        if (!fs.existsSync(fp)) continue;
        const ls = fs.lstatSync(fp);
        if (ls.isSymbolicLink() || !ls.isFile() || ls.size < 1000 || ls.size > 32 * 1024 * 1024) continue;
        const fd = fs.openSync(fp, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
        let buf;
        try {
          const st = fs.fstatSync(fd);
          if (!st.isFile() || st.size < 1000 || st.size > 32 * 1024 * 1024) continue;
          buf = fs.readFileSync(fd);
        } finally {
          fs.closeSync(fd);
        }
        if (isValidEmbeddableFontBuffer(buf)) {
          fontBytes = buf;
          break;
        }
      } catch (_) {}
    }
  }
  if (!fontBytes) return null;

  return { PDFLib, fontkit, fontBytes };
}

/**
 * In-page DOM instrumentation (runs in print media right before page.pdf).
 * Works cleanly even when BrowserContext has javaScriptEnabled: false.
 */
async function instrumentFormControlsInPage(page, nonce, opts) {
  const o = opts || {};
  const cap = Number.isSafeInteger(o.maxWidgets) && o.maxWidgets >= 1
    ? Math.min(2000, o.maxWidgets)
    : MAX_ACROFORM_WIDGETS;
  return page.evaluate(({ nonce: n, maxWidgets: limit, sentinelHost }) => {
    const SKIP_TYPES = new Set(['hidden', 'submit', 'button', 'reset', 'file', 'image']);
    const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();

    function getAccessibleLabel(el) {
      const lby = el.getAttribute('aria-labelledby');
      if (lby) {
        const parts = lby.trim().split(/\s+/).map((id) => {
          const t = document.getElementById(id);
          return t ? norm(t.textContent) : '';
        }).filter(Boolean);
        if (parts.length) return parts.join(' ');
      }
      const al = norm(el.getAttribute('aria-label'));
      if (al) return al;
      if (el.id) {
        try {
          const lbl = document.querySelector('label[for="' + CSS.escape(el.id) + '"]');
          if (lbl) {
            const txt = norm(lbl.textContent);
            if (txt) return txt;
          }
        } catch (_) {}
      }
      const wrapLbl = el.closest('label');
      if (wrapLbl) {
        const clone = wrapLbl.cloneNode(true);
        clone.querySelectorAll('input,textarea,select').forEach((c) => c.remove());
        const txt = norm(clone.textContent);
        if (txt) return txt;
      }
      return norm(el.getAttribute('title')) || norm(el.getAttribute('placeholder')) || norm(el.name) || norm(el.id) || 'Form field';
    }

    function getFieldsetLegend(el) {
      const fs = el.closest('fieldset');
      if (!fs) return '';
      const leg = fs.querySelector(':scope > legend');
      return leg ? norm(leg.textContent) : '';
    }

    function getDescribedByText(el) {
      const dby = el.getAttribute('aria-describedby');
      if (!dby) return '';
      return dby.trim().split(/\s+/).map((id) => {
        const t = document.getElementById(id);
        return t ? norm(t.textContent) : '';
      }).filter(Boolean).join(' ').slice(0, 140);
    }

    const tableGridCache = new WeakMap();
    function getTableCellContext(el) {
      const cell = el.closest ? el.closest('td, th') : null;
      const table = cell && cell.closest ? cell.closest('table') : null;
      if (!cell || !table) return null;
      let info = tableGridCache.get(table);
      if (!info) {
        const rows = Array.from(table.querySelectorAll('tr')).filter((tr) => tr.closest('table') === table);
        const grid = [];
        const cellCoords = new Map();
        const rowMeta = [];
        let seenDataRow = false;
        let seenColHeaderRow = false;
        const cleanCellText = (c) => {
          const cl = c.cloneNode(true);
          cl.querySelectorAll('input,select,textarea,button,script,style').forEach((n) => n.remove());
          return norm(cl.textContent);
        };
        for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
          if (!grid[rIdx]) grid[rIdx] = [];
          const tr = rows[rIdx];
          const inThead = Boolean(tr.closest('thead') && tr.closest('thead').closest('table') === table);
          const inTfoot = Boolean(tr.closest('tfoot') && tr.closest('tfoot').closest('table') === table);
          const cells = Array.from(tr.children).filter((c) => c.tagName === 'TH' || c.tagName === 'TD');
          const allTh = cells.length > 0 && cells.every((c) => c.tagName === 'TH');
          const hasTd = cells.some((c) => c.tagName === 'TD');
          const isBanner = !inThead && !inTfoot && allTh && cells.length === 1 && (parseInt(cells[0].getAttribute('colspan') || '1', 10) || 1) >= 2 && seenColHeaderRow;
          rowMeta[rIdx] = { inThead, inTfoot, allTh, hasTd, isBanner };
          let col = 0;
          for (const c of cells) {
            while (grid[rIdx][col]) col += 1;
            const cs = Math.max(1, Math.min(40, parseInt(c.getAttribute('colspan') || '1', 10) || 1));
            const rs = Math.max(1, Math.min(200, parseInt(c.getAttribute('rowspan') || '1', 10) || 1));
            const scope = String(c.getAttribute('scope') || '').trim().toLowerCase();
            const isTh = c.tagName === 'TH';
            const isColHeader = isTh && !isBanner && !inTfoot && (scope === 'col' || scope === 'colgroup' || (!scope && (inThead || (allTh && !seenDataRow))));
            if (isColHeader) seenColHeaderRow = true;
            const rec = {
              el: c, isTh, isColHeader, isBanner, rowIdx: rIdx,
              colStart: col, colEnd: col + cs - 1, rowspan: rs,
              text: cleanCellText(c),
              hasControl: Boolean(c.querySelector('input,select,textarea')),
            };
            cellCoords.set(c, rec);
            for (let dr = 0; dr < rs; dr += 1) {
              if (!grid[rIdx + dr]) grid[rIdx + dr] = [];
              for (let dc = 0; dc < cs; dc += 1) grid[rIdx + dr][col + dc] = rec;
            }
            col += cs;
          }
          if (hasTd && !inThead) seenDataRow = true;
        }
        const capEl = table.querySelector(':scope > caption');
        info = { grid, cellCoords, rowMeta, caption: capEl ? norm(capEl.textContent) : '' };
        tableGridCache.set(table, info);
      }
      const rec = info.cellCoords.get(cell);
      if (!rec) return null;
      const colParts = [];
      for (let rr = 0; rr < rec.rowIdx; rr += 1) {
        for (let cc = rec.colStart; cc <= rec.colEnd; cc += 1) {
          const cand = (info.grid[rr] || [])[cc];
          if (cand && cand.isColHeader && cand.text && !colParts.includes(cand.text)) colParts.push(cand.text);
        }
      }
      const rowParts = [];
      for (let cc = 0; cc < rec.colStart; cc += 1) {
        const cand = (info.grid[rec.rowIdx] || [])[cc];
        if (!cand || !cand.text) continue;
        const isRowHdr = (cand.isTh && !cand.isColHeader && !cand.isBanner) || (cc === 0 && !cand.hasControl && !cand.isColHeader);
        if (isRowHdr && !rowParts.includes(cand.text)) rowParts.push(cand.text);
      }
      let bannerText = '';
      for (let rr = rec.rowIdx - 1; rr >= 0; rr -= 1) {
        if (info.rowMeta[rr] && info.rowMeta[rr].isBanner) {
          const bRec = (info.grid[rr] || [])[0];
          if (bRec && bRec.text) bannerText = bRec.text;
          break;
        }
      }
      return {
        colHeader: colParts.join(' — '),
        rowHeader: rowParts.join(' — '),
        bannerText,
        caption: info.caption,
      };
    }

    const controls = Array.from(document.querySelectorAll('input, textarea, select'));
    const fields = [];
    let skippedCount = 0;
    let sourceWidgetCount = 0;
    let truncated = false;

    for (const el of controls) {
      const tag = el.tagName.toLowerCase();
      const type = tag === 'input' ? (el.getAttribute('type') || 'text').toLowerCase() : tag;
      if (tag === 'input' && SKIP_TYPES.has(type)) { skippedCount += 1; continue; }
      if (el.disabled || (typeof el.matches === 'function' && el.matches(':disabled'))) { skippedCount += 1; continue; }
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) {
        skippedCount += 1;
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) { skippedCount += 1; continue; }
      sourceWidgetCount += 1;
      if (fields.length >= limit) {
        truncated = true;
        skippedCount += 1;
        continue;
      }

      const idx = fields.length;
      const rawName = norm(el.getAttribute('name'));
      const rawId = norm(el.id);
      const rawBaseLabel = getAccessibleLabel(el);
      const isGenericFallback = rawBaseLabel === 'Form field' || (rawName && rawBaseLabel === rawName) || (rawId && rawBaseLabel === rawId);
      const tableCtx = getTableCellContext(el);
      const legend = getFieldsetLegend(el);
      let baseLabel = rawBaseLabel;
      let radioGroupLabel = legend || '';
      if (tableCtx) {
        const rowPrefix = [tableCtx.bannerText, tableCtx.rowHeader].filter(Boolean).join(' — ');
        if (type === 'radio') {
          if (rowPrefix) {
            radioGroupLabel = legend && !rowPrefix.toLowerCase().includes(legend.toLowerCase())
              ? (legend + ': ' + rowPrefix)
              : rowPrefix;
          }
          if (isGenericFallback && tableCtx.colHeader) {
            baseLabel = tableCtx.colHeader;
          }
        } else if (isGenericFallback) {
          const combo = [rowPrefix, tableCtx.colHeader].filter(Boolean).join(' — ');
          if (combo) baseLabel = combo;
        }
      }
      const dataFmt = String(el.getAttribute('data-allo-format') || '').trim().toLowerCase();
      const inputMode = String(el.getAttribute('inputmode') || '').trim().toLowerCase();
      const pattern = String(el.getAttribute('pattern') || '').trim();
      const probe = (dataFmt + ' ' + type + ' ' + (el.name || '') + ' ' + (el.id || '') + ' ' + baseLabel).toLowerCase();
      const isSignaturePlaceholder = el.getAttribute('data-allo-signature') === '1'
        || String(el.getAttribute('data-allo-field-kind') || '').toLowerCase() === 'signature'
        || (tag === 'input' && type === 'text' && /\b(?:signature|sig[_\s-]?line|signed\s+by)\b/i.test(baseLabel + ' ' + (el.name || '') + ' ' + (el.id || '')));
      let formatHint = '';
      if (isSignaturePlaceholder) {
        formatHint = 'Signature placeholder — unsigned draft; print/sign or apply digital signature externally';
      } else if (dataFmt === 'date' || type === 'date' || /\b(?:date\s+of\s+birth|dob|mm\/dd\/yyyy|yyyy-mm-dd)\b/i.test(probe)) {
        formatHint = 'format: YYYY-MM-DD';
      } else if (dataFmt === 'currency' || /\b(?:currency|usd|dollar|amount\s*\(\$\))\b/i.test(probe)) {
        formatHint = 'format: currency USD';
      } else if (dataFmt === 'phone' || type === 'tel' || inputMode === 'tel' || /\b(?:phone|telephone|mobile\s+number)\b/i.test(probe)) {
        formatHint = 'format: phone number (e.g., 555-0100)';
      } else if (dataFmt === 'email' || type === 'email' || inputMode === 'email') {
        formatHint = 'format: email address';
      } else if (dataFmt === 'zip' || /\b(?:zip\s*code|postal\s*code)\b/i.test(probe)) {
        formatHint = 'format: 5-digit ZIP code';
      } else if (dataFmt === 'ssn_last4' || /\b(?:last\s*4.*ssn|ssn.*last\s*4)\b/i.test(probe)) {
        formatHint = 'format: last 4 digits only';
      } else if (pattern) {
        formatHint = 'format pattern required';
      }
      let baseTooltip = (legend && !baseLabel.toLowerCase().includes(legend.toLowerCase()))
        ? (legend + ': ' + baseLabel)
        : baseLabel;
      if (tableCtx) {
        const rowPrefix = [tableCtx.bannerText, tableCtx.rowHeader].filter(Boolean).join(' — ');
        const colPart = tableCtx.colHeader || '';
        const lowerBase = baseTooltip.toLowerCase();
        if (rowPrefix && !lowerBase.includes(rowPrefix.toLowerCase())) {
          const optPart = colPart && !lowerBase.includes(colPart.toLowerCase()) && isGenericFallback
            ? colPart
            : baseLabel;
          baseTooltip = rowPrefix + ' — ' + optPart;
        } else if (colPart && !lowerBase.includes(colPart.toLowerCase())) {
          baseTooltip = baseTooltip + ' — ' + colPart;
        }
        if (legend && !baseTooltip.toLowerCase().includes(legend.toLowerCase())) {
          baseTooltip = legend + ': ' + baseTooltip;
        }
      }
      const describedByText = getDescribedByText(el);
      const withDesc = (describedByText && !baseTooltip.toLowerCase().includes(describedByText.toLowerCase()))
        ? (baseTooltip + ' — ' + describedByText)
        : baseTooltip;
      const tooltip = formatHint && !withDesc.toLowerCase().includes(formatHint.toLowerCase())
        ? (withDesc + ' (' + formatHint + ')')
        : withDesc;
      const isRtl = cs.direction === 'rtl'
        || Boolean(el.closest && el.closest('[dir="rtl"]'))
        || String((document.documentElement && document.documentElement.getAttribute('dir')) || '').toLowerCase() === 'rtl';

      fields.push({
        index: idx,
        tag,
        type,
        id: el.id || '',
        name: el.getAttribute('name') || el.id || ('field_' + idx),
        label: baseLabel,
        legend,
        radioGroupLabel,
        describedByText,
        isRtl,
        tooltip: tooltip.slice(0, 300),
        signaturePlaceholder: isSignaturePlaceholder,
        formatHint,
        required: !!el.required || el.getAttribute('aria-required') === 'true',
        readOnly: !!el.readOnly,
        value: type === 'password'
          ? ''
          : (tag === 'select'
            ? (el.multiple
              ? Array.from(el.options).filter((opt) => opt.selected).map((opt) => norm(opt.textContent)).filter(Boolean).join('\n')
              : (el.selectedIndex >= 0 && el.options[el.selectedIndex] ? norm(el.options[el.selectedIndex].textContent) : ''))
            : String(el.value || '')),
        selectedIndices: tag === 'select'
          ? Array.from(el.options).reduce((acc, opt, optIdx) => { if (opt.selected) acc.push(optIdx); return acc; }, [])
          : [],
        multiple: tag === 'select' ? !!el.multiple : false,
        checked: (type === 'checkbox' || type === 'radio') ? !!el.checked : false,
        optValue: (type === 'checkbox' || type === 'radio') ? (el.getAttribute('value') || baseLabel || ('opt_' + idx)) : '',
        options: tag === 'select'
          ? Array.from(el.options).map((opt) => ({ text: norm(opt.textContent), value: opt.value, selected: opt.selected }))
          : [],
        maxLength: (tag === 'textarea' || (tag === 'input' && type !== 'checkbox' && type !== 'radio'))
          && Number.isInteger(el.maxLength) && el.maxLength > 0 && el.maxLength <= 10000
          ? el.maxLength
          : null,
        fontSizePx: parseFloat(cs.fontSize) || 12,
      });

      const anchorName = '--allo-af-' + idx;
      el.style.setProperty('anchor-name', anchorName);
      el.setAttribute('aria-hidden', 'true');
      if (type === 'checkbox' || type === 'radio') {
        // Preserve the element's rendered box before stripping native chrome; otherwise unstyled
        // default checkboxes/radios collapse to 0x0 and Chromium omits their anchor-positioned link.
        const cw = Math.max(12, Math.round(rect.width));
        const ch = Math.max(12, Math.round(rect.height));
        el.style.setProperty('-webkit-appearance', 'none', 'important');
        el.style.setProperty('appearance', 'none', 'important');
        el.style.setProperty('display', 'inline-block', 'important');
        el.style.setProperty('width', cw + 'px', 'important');
        el.style.setProperty('height', ch + 'px', 'important');
        el.style.setProperty('border', '0', 'important');
        el.style.setProperty('background', 'transparent', 'important');
        el.style.setProperty('box-shadow', 'none', 'important');
      } else {
        el.style.setProperty('color', 'transparent', 'important');
        if (typeof el.removeAttribute === 'function' && el.hasAttribute('placeholder')) {
          el.removeAttribute('placeholder');
        }
        if (tag === 'select') {
          el.style.setProperty('-webkit-appearance', 'none', 'important');
          el.style.setProperty('appearance', 'none', 'important');
        }
      }

      const a = document.createElement('a');
      a.href = sentinelHost + '/f/' + n + '/' + idx;
      a.setAttribute('data-allo-af', String(idx));
      a.setAttribute('aria-label', tooltip);
      a.setAttribute('style', [
        'position:absolute',
        'position-anchor:' + anchorName,
        'left:anchor(left)',
        'top:anchor(top)',
        'right:auto',
        'bottom:auto',
        'width:anchor-size(width)',
        'height:anchor-size(height)',
        'display:block',
        'margin:0',
        'padding:0',
        'border:0',
        'min-height:0',
        'min-width:0',
        'background:transparent',
        'text-decoration:none',
        'box-sizing:border-box',
        'outline:none',
      ].map((d) => d + ' !important').join(';'));
      el.insertAdjacentElement('afterend', a);
    }
    const preservedWidgetCount = fields.length;
    const truncatedWidgetsCount = Math.max(0, sourceWidgetCount - preservedWidgetCount);
    const truncationDisclosure = truncated
      ? `Preserved ${preservedWidgetCount} of ${sourceWidgetCount} interactive form controls inside PDF/UA-2 (cap ${limit}; ${truncatedWidgetsCount} omitted from the PDF overlay — all ${sourceWidgetCount} remain in the accessible HTML5 companion).`
      : '';
    return {
      fields,
      skippedCount,
      truncated,
      sourceWidgetCount,
      preservedWidgetCount,
      truncatedWidgetsCount,
      truncationDisclosure,
    };
  }, { nonce, maxWidgets: cap, sentinelHost: SENTINEL_HOST });
}

function makeAppearanceStream(PDFLib, context, w, h, streamBody, fontRef, fontResName) {
  const { PDFName, PDFNumber, PDFRawStream } = PDFLib;
  const dictObj = {
    Type: PDFName.of('XObject'),
    Subtype: PDFName.of('Form'),
    FormType: PDFNumber.of(1),
    BBox: context.obj([0, 0, pdfNum(w), pdfNum(h)]),
    Resources: (fontRef && fontResName)
      ? context.obj({ Font: context.obj({ [fontResName]: fontRef }) })
      : context.obj({}),
  };
  const dict = context.obj(dictObj);
  const bytes = Buffer.from(streamBody, 'latin1');
  return context.register(PDFRawStream.of(dict, bytes));
}

function encodeEmbeddedTextHex(embeddedFont, text) {
  const s = String(text || '').replace(/[\r\n]+/g, ' ').trim();
  if (!s) return null;
  try {
    return embeddedFont.encodeText(s).toString();
  } catch (_) {
    return null;
  }
}

function buildTextAppearance(PDFLib, context, w, h, value, embeddedFont, fontRef, fontSizePt, multiline, isRtl = false, stats = null) {
  const maxBoxFs = multiline ? Math.min(24, Math.max(8, (h - 6) * 0.45)) : Math.min(24, Math.max(8, (h - 4) * 0.72));
  const fs = Math.max(7, Math.min(maxBoxFs, fontSizePt || 10));
  const rawVal = String(value || '');
  const lines = multiline
    ? rawVal.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, Math.max(1, Math.floor((h - 6) / (fs * 1.25))))
    : (rawVal.trim() ? [rawVal.replace(/[\r\n]+/g, ' ').trim()] : []);
  const encodedPairs = lines
    .map((l) => ({ text: l, hex: encodeEmbeddedTextHex(embeddedFont, l) }))
    .filter((p) => Boolean(p.hex));
  if (stats && lines.length > 0 && encodedPairs.length < lines.length) {
    stats.unencodableAppearanceFields = (stats.unencodableAppearanceFields || 0) + 1;
  }
  const lineStartX = (lineText) => {
    if (!isRtl) return 4;
    try {
      if (embeddedFont && typeof embeddedFont.widthOfTextAtSize === 'function') {
        const tw = embeddedFont.widthOfTextAtSize(lineText, fs);
        if (Number.isFinite(tw)) return Math.max(4, w - tw - 4);
      }
    } catch (_) {}
    return 4;
  };
  let body = '/Tx BMC\n';
  if (encodedPairs.length) {
    body += `q\n2 2 ${pdfNum(Math.max(1, w - 4))} ${pdfNum(Math.max(1, h - 4))} re W n\nBT\n/F1 ${pdfNum(fs)} Tf\n0.06 0.09 0.16 rg\n`;
    if (multiline) {
      const leading = fs * 1.25;
      const startY = Math.max(4, h - fs - 4);
      body += `${pdfNum(leading)} TL\n`;
      if (isRtl) {
        encodedPairs.forEach((p, idx) => {
          const y = Math.max(4, startY - idx * leading);
          body += `1 0 0 1 ${pdfNum(lineStartX(p.text))} ${pdfNum(y)} Tm\n${p.hex} Tj\n`;
        });
      } else {
        body += `4 ${pdfNum(startY)} Td\n`;
        encodedPairs.forEach((p, idx) => {
          body += idx === 0 ? `${p.hex} Tj\n` : `T* ${p.hex} Tj\n`;
        });
      }
    } else {
      const y = Math.max(3, (h - fs) / 2 + 1.5);
      body += `${pdfNum(lineStartX(encodedPairs[0].text))} ${pdfNum(y)} Td\n${encodedPairs[0].hex} Tj\n`;
    }
    body += 'ET\nQ\n';
  }
  body += 'EMC\n';
  return makeAppearanceStream(PDFLib, context, w, h, body, encodedPairs.length ? fontRef : null, encodedPairs.length ? 'F1' : null);
}

function buildCheckboxAppearances(PDFLib, context, w, h) {
  const s = Math.min(w, h);
  const ox = (w - s) / 2;
  const oy = (h - s) / 2;
  const pad = Math.max(0.75, s * 0.08);
  const bx = ox + pad;
  const by = oy + pad;
  const bs = Math.max(2, s - pad * 2);
  const offBody = [
    'q',
    '1 1 1 rg',
    `${pdfNum(bx)} ${pdfNum(by)} ${pdfNum(bs)} ${pdfNum(bs)} re f`,
    '0.28 0.33 0.41 RG',
    '1 w',
    `${pdfNum(bx)} ${pdfNum(by)} ${pdfNum(bs)} ${pdfNum(bs)} re S`,
    'Q',
  ].join('\n') + '\n';
  const x1 = bx + bs * 0.22;
  const y1 = by + bs * 0.50;
  const x2 = bx + bs * 0.42;
  const y2 = by + bs * 0.26;
  const x3 = bx + bs * 0.80;
  const y3 = by + bs * 0.74;
  const onBody = [
    'q',
    '0.04 0.18 0.36 rg',
    `${pdfNum(bx)} ${pdfNum(by)} ${pdfNum(bs)} ${pdfNum(bs)} re f`,
    '0.04 0.18 0.36 RG',
    '1 w',
    `${pdfNum(bx)} ${pdfNum(by)} ${pdfNum(bs)} ${pdfNum(bs)} re S`,
    '1 1 1 RG',
    `${pdfNum(Math.max(1.2, bs * 0.14))} w 1 J 1 j`,
    `${pdfNum(x1)} ${pdfNum(y1)} m ${pdfNum(x2)} ${pdfNum(y2)} l ${pdfNum(x3)} ${pdfNum(y3)} l S`,
    'Q',
  ].join('\n') + '\n';
  return {
    offRef: makeAppearanceStream(PDFLib, context, w, h, offBody, null, null),
    onRef: makeAppearanceStream(PDFLib, context, w, h, onBody, null, null),
  };
}

function circlePathOps(cx, cy, r) {
  const k = r * 0.55228475;
  return [
    `${pdfNum(cx + r)} ${pdfNum(cy)} m`,
    `${pdfNum(cx + r)} ${pdfNum(cy + k)} ${pdfNum(cx + k)} ${pdfNum(cy + r)} ${pdfNum(cx)} ${pdfNum(cy + r)} c`,
    `${pdfNum(cx - k)} ${pdfNum(cy + r)} ${pdfNum(cx - r)} ${pdfNum(cy + k)} ${pdfNum(cx - r)} ${pdfNum(cy)} c`,
    `${pdfNum(cx - r)} ${pdfNum(cy - k)} ${pdfNum(cx - k)} ${pdfNum(cy - r)} ${pdfNum(cx)} ${pdfNum(cy - r)} c`,
    `${pdfNum(cx + k)} ${pdfNum(cy - r)} ${pdfNum(cx + r)} ${pdfNum(cy - k)} ${pdfNum(cx + r)} ${pdfNum(cy)} c`,
    'h',
  ].join('\n');
}

function buildRadioAppearances(PDFLib, context, w, h) {
  const s = Math.min(w, h);
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.max(2, s / 2 - 1);
  const ir = Math.max(1, r * 0.48);
  const outer = circlePathOps(cx, cy, r);
  const inner = circlePathOps(cx, cy, ir);
  const offBody = `q\n1 1 1 rg\n${outer}\nf\n0.28 0.33 0.41 RG\n1 w\n${outer}\nS\nQ\n`;
  const onBody = `q\n1 1 1 rg\n${outer}\nf\n0.04 0.18 0.36 RG\n1.2 w\n${outer}\nS\n0.04 0.18 0.36 rg\n${inner}\nf\nQ\n`;
  return {
    offRef: makeAppearanceStream(PDFLib, context, w, h, offBody, null, null),
    onRef: makeAppearanceStream(PDFLib, context, w, h, onBody, null, null),
  };
}

async function overlayAcroFormWidgets(rawPdfBytes, fields, nonce, deps) {
  if (!Array.isArray(fields) || !fields.length || !deps || !deps.PDFLib || !deps.fontkit || !deps.fontBytes) {
    return { bytes: rawPdfBytes, widgetCount: 0, radioGroupCount: 0, duplicateSentinelsRemoved: 0 };
  }
  const { PDFLib, fontkit, fontBytes } = deps;
  const { PDFDocument, PDFName, PDFString, PDFHexString, PDFNumber, PDFArray, PDFDict } = PDFLib;

  const pdfInput = Buffer.isBuffer(rawPdfBytes) || rawPdfBytes instanceof Uint8Array
    ? Buffer.from(rawPdfBytes).toString('base64')
    : rawPdfBytes;
  const doc = await PDFDocument.load(pdfInput, { updateMetadata: false });
  doc.registerFontkit(fontkit);
  const fontInput = Buffer.isBuffer(fontBytes) || fontBytes instanceof Uint8Array
    ? Buffer.from(fontBytes).toString('base64')
    : fontBytes;
  const embeddedFont = await doc.embedFont(fontInput, { subset: false });
  const fontRef = embeddedFont.ref;
  const context = doc.context;

  const sentinelPrefix = SENTINEL_HOST + '/f/' + nonce + '/';
  const fieldsByIndex = new Map(fields.map((f) => [f.index, f]));

  // 1. Scan all pages for sentinel /Link annotations; deduplicate split sentinels by keeping largest area
  const pages = doc.getPages();
  const candidatesByIdx = new Map();
  for (const page of pages) {
    page.node.set(PDFName.of('Tabs'), PDFName.of('S'));
    const rawAnnots = page.node.get(PDFName.of('Annots'));
    const annots = rawAnnots ? context.lookup(rawAnnots) : null;
    if (!annots || typeof annots.size !== 'function') continue;
    for (let i = 0; i < annots.size(); i += 1) {
      const aRef = annots.get(i);
      const aDict = context.lookup(aRef);
      if (!aDict || typeof aDict.get !== 'function') continue;
      if (String(aDict.get(PDFName.of('Subtype')) || '') !== '/Link') continue;
      const act = context.lookup(aDict.get(PDFName.of('A')));
      if (!act || typeof act.get !== 'function') continue;
      const uriObj = context.lookup(act.get(PDFName.of('URI')));
      const uri = uriObj && typeof uriObj.decodeText === 'function' ? uriObj.decodeText() : '';
      if (!uri.startsWith(sentinelPrefix)) continue;
      const idx = Number(uri.slice(sentinelPrefix.length));
      const field = fieldsByIndex.get(idx);
      if (!field) continue;
      const rectArr = context.lookup(aDict.get(PDFName.of('Rect')));
      const rect = rectArr ? [0, 1, 2, 3].map((k) => rectArr.get(k).asNumber()) : [0, 0, 10, 10];
      const area = Math.abs(rect[2] - rect[0]) * Math.abs(rect[3] - rect[1]);
      if (!candidatesByIdx.has(idx)) candidatesByIdx.set(idx, []);
      candidatesByIdx.get(idx).push({ field, annotRef: aRef, annotDict: aDict, pageRef: page.ref, annots, rect, area });
    }
  }

  const matchedAnnots = [];
  const dupSentinelRefs = new Set();
  const dupRemovals = [];
  for (const list of candidatesByIdx.values()) {
    list.sort((a, b) => b.area - a.area);
    matchedAnnots.push(list[0]);
    for (let d = 1; d < list.length; d += 1) {
      dupSentinelRefs.add(list[d].annotRef.toString());
      dupRemovals.push(list[d]);
    }
  }

  if (!matchedAnnots.length) {
    return { bytes: rawPdfBytes, widgetCount: 0, radioGroupCount: 0, duplicateSentinelsRemoved: 0 };
  }

  // Remove any duplicate split sentinel /Link annotations from /Annots so zero sentinel URIs ever leak
  for (const dup of dupRemovals) {
    for (let i = dup.annots.size() - 1; i >= 0; i -= 1) {
      if (dup.annots.get(i).toString() === dup.annotRef.toString()) {
        dup.annots.remove(i);
      }
    }
    dup.annotDict.delete(PDFName.of('A'));
  }

  // 2. Map annotRef -> /S /Link StructElem so we can upgrade /S /Link -> /S /Form in-place (and unlink duplicates)
  const annotToStructElem = new Map();
  for (const [ref, obj] of context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFDict)) continue;
    if (String(obj.get(PDFName.of('Type')) || '') !== '/StructElem') continue;
    if (String(obj.get(PDFName.of('S')) || '') !== '/Link') continue;
    const kVal = obj.get(PDFName.of('K'));
    const inspectK = (item) => {
      const d = context.lookup(item);
      if (d instanceof PDFDict && String(d.get(PDFName.of('Type')) || '') === '/OBJR') {
        const objRef = d.get(PDFName.of('Obj'));
        if (objRef) {
          const key = objRef.toString();
          if (dupSentinelRefs.has(key)) return 'dup';
          annotToStructElem.set(key, { ref, dict: obj });
        }
      }
      return null;
    };
    const resolvedK = context.lookup(kVal);
    if (resolvedK instanceof PDFArray) {
      let removedDup = false;
      for (let i = resolvedK.size() - 1; i >= 0; i -= 1) {
        if (inspectK(resolvedK.get(i)) === 'dup') {
          resolvedK.remove(i);
          removedDup = true;
        }
      }
      if (removedDup && resolvedK.size() === 0) {
        obj.set(PDFName.of('S'), PDFName.of('NonStruct'));
        obj.delete(PDFName.of('Alt'));
      }
    } else if (resolvedK) {
      if (inspectK(resolvedK) === 'dup') {
        obj.delete(PDFName.of('K'));
        obj.set(PDFName.of('S'), PDFName.of('NonStruct'));
        obj.delete(PDFName.of('Alt'));
      }
    }
  }

  // 3. Deduplicate field names and convert each sentinel /Link in-place to /Widget
  const usedNames = new Set();
  const uniqueName = (base) => {
    const clean = String(base || 'field').replace(/[.]/g, '_').slice(0, 64) || 'field';
    if (!usedNames.has(clean)) { usedNames.add(clean); return clean; }
    let n = 2;
    while (usedNames.has(clean + '_' + n)) n += 1;
    usedNames.add(clean + '_' + n);
    return clean + '_' + n;
  };

  const radioGroups = new Map();
  const acroFormFieldRefs = [];
  let signaturePlaceholderCount = 0;
  let formatHintCount = 0;
  const apStats = { unencodableAppearanceFields: 0 };
  const pageIndexMap = new Map(pages.map((pg, i) => [pg.ref.toString(), i]));
  const pagesWithWidgets = new Set();

  for (const item of matchedAnnots) {
    const { field, annotRef, annotDict, pageRef, rect } = item;
    pagesWithWidgets.add(pageRef.toString());
    if (field.signaturePlaceholder) signaturePlaceholderCount += 1;
    if (field.formatHint) formatHintCount += 1;
    const w = Math.max(2, Math.abs(rect[2] - rect[0]));
    const h = Math.max(2, Math.abs(rect[3] - rect[1]));
    const boxMaxFontPt = field.tag === 'textarea' || field.multiple
      ? Math.min(24, Math.max(8, (h - 6) * 0.45))
      : Math.min(24, Math.max(8, (h - 4) * 0.72));
    const fontSizePt = Math.max(8, Math.min(boxMaxFontPt, (field.fontSizePx || 12) * 0.75));

    const se = annotToStructElem.get(annotRef.toString());
    if (se) {
      se.dict.set(PDFName.of('S'), PDFName.of('Form'));
      se.dict.delete(PDFName.of('Alt'));
    }

    annotDict.delete(PDFName.of('A'));
    annotDict.delete(PDFName.of('Border'));
    annotDict.set(PDFName.of('Type'), PDFName.of('Annot'));
    annotDict.set(PDFName.of('Subtype'), PDFName.of('Widget'));
    annotDict.set(PDFName.of('F'), PDFNumber.of(4));
    annotDict.set(PDFName.of('P'), pageRef);
    annotDict.set(PDFName.of('Contents'), PDFHexString.fromText(field.tooltip || 'Form field'));
    annotDict.set(PDFName.of('BS'), context.obj({ W: PDFNumber.of(0) }));

    if (field.type === 'radio') {
      const gKey = field.name || ('radio_group_' + field.index);
      if (!radioGroups.has(gKey)) radioGroups.set(gKey, []);
      const groupList = radioGroups.get(gKey);
      const baseToken = sanitizePdfNameToken(field.optValue, 'Opt' + groupList.length);
      let onToken = baseToken;
      let tokSeq = 1;
      while (onToken === 'Off' || groupList.some((g) => g.onName === onToken)) {
        onToken = baseToken + '_' + (tokSeq++);
      }
      const { offRef, onRef } = buildRadioAppearances(PDFLib, context, w, h);
      annotDict.set(PDFName.of('AP'), context.obj({
        N: context.obj({ [onToken]: onRef, Off: offRef }),
      }));
      annotDict.set(PDFName.of('AS'), PDFName.of(field.checked ? onToken : 'Off'));
      annotDict.set(PDFName.of('MK'), context.obj({}));
      groupList.push({ item, onName: onToken });
      continue;
    }

    const fieldT = uniqueName(field.name);
    annotDict.set(PDFName.of('T'), PDFHexString.fromText(fieldT));
    annotDict.set(PDFName.of('TU'), PDFHexString.fromText(field.tooltip || fieldT));

    let ff = 0;
    if (field.required) ff |= (1 << 1);
    if (field.readOnly) ff |= (1 << 0);

    if (field.type === 'checkbox') {
      annotDict.set(PDFName.of('FT'), PDFName.of('Btn'));
      if (ff) annotDict.set(PDFName.of('Ff'), PDFNumber.of(ff));
      const { offRef, onRef } = buildCheckboxAppearances(PDFLib, context, w, h);
      annotDict.set(PDFName.of('AP'), context.obj({
        N: context.obj({ Yes: onRef, Off: offRef }),
      }));
      const state = PDFName.of(field.checked ? 'Yes' : 'Off');
      annotDict.set(PDFName.of('AS'), state);
      annotDict.set(PDFName.of('V'), state);
    } else if (field.tag === 'select') {
      ff |= field.multiple ? (1 << 21) : (1 << 17);
      annotDict.set(PDFName.of('FT'), PDFName.of('Ch'));
      annotDict.set(PDFName.of('Ff'), PDFNumber.of(ff));
      if (field.isRtl) annotDict.set(PDFName.of('Q'), PDFNumber.of(2));
      annotDict.set(PDFName.of('DA'), PDFString.of(`/F1 ${pdfNum(fontSizePt)} Tf 0.06 0.09 0.16 rg`));
      const optList = Array.isArray(field.options) ? field.options : [];
      const optArr = context.obj(
        optList.map((opt) => PDFHexString.fromText(opt.text || opt.value || '')),
      );
      annotDict.set(PDFName.of('Opt'), optArr);
      const selectedOpts = optList.filter((opt) => opt && opt.selected).map((opt) => opt.text || opt.value || '').filter(Boolean);
      const selectedIdxs = Array.isArray(field.selectedIndices) && field.selectedIndices.length
        ? field.selectedIndices
        : optList.reduce((acc, opt, idx) => { if (opt && opt.selected) acc.push(idx); return acc; }, []);
      if (field.multiple) {
        if (selectedOpts.length) {
          annotDict.set(PDFName.of('V'), context.obj(selectedOpts.map((t) => PDFHexString.fromText(t))));
        }
        if (selectedIdxs.length) {
          annotDict.set(PDFName.of('I'), context.obj(selectedIdxs.map((idx) => PDFNumber.of(idx))));
        }
        const apText = selectedOpts.length ? selectedOpts.join('\n') : (field.value || '');
        const apRef = buildTextAppearance(PDFLib, context, w, h, apText, embeddedFont, fontRef, fontSizePt, true, Boolean(field.isRtl), apStats);
        annotDict.set(PDFName.of('AP'), context.obj({ N: apRef }));
      } else {
        const selText = field.value || selectedOpts[0] || (optList[0] ? optList[0].text : '');
        if (selText) annotDict.set(PDFName.of('V'), PDFHexString.fromText(selText));
        const apRef = buildTextAppearance(PDFLib, context, w, h, selText, embeddedFont, fontRef, fontSizePt, false, Boolean(field.isRtl), apStats);
        annotDict.set(PDFName.of('AP'), context.obj({ N: apRef }));
      }
    } else {
      const isPassword = field.type === 'password';
      const isMultiline = field.tag === 'textarea';
      if (isPassword) ff |= (1 << 13);
      if (isMultiline) ff |= (1 << 12);
      annotDict.set(PDFName.of('FT'), PDFName.of('Tx'));
      if (ff) annotDict.set(PDFName.of('Ff'), PDFNumber.of(ff));
      if (field.isRtl) annotDict.set(PDFName.of('Q'), PDFNumber.of(2));
      const effectiveVal = isPassword ? '' : field.value;
      if (Number.isInteger(field.maxLength) && field.maxLength > 0 && field.maxLength <= 10000) {
        const effMaxLen = effectiveVal ? Math.max(field.maxLength, effectiveVal.length) : field.maxLength;
        annotDict.set(PDFName.of('MaxLen'), PDFNumber.of(effMaxLen));
      }
      annotDict.set(PDFName.of('DA'), PDFString.of(`/F1 ${pdfNum(fontSizePt)} Tf 0.06 0.09 0.16 rg`));
      if (effectiveVal) annotDict.set(PDFName.of('V'), PDFHexString.fromText(effectiveVal));
      const apRef = buildTextAppearance(PDFLib, context, w, h, effectiveVal, embeddedFont, fontRef, fontSizePt, isMultiline, Boolean(field.isRtl), apStats);
      annotDict.set(PDFName.of('AP'), context.obj({ N: apRef }));
    }

    acroFormFieldRefs.push(annotRef);
  }

  // 4. Create parent /FT /Btn field dicts for radio groups (multi-page tab-order sorted by page ASC, y DESC, x ASC)
  let radioGroupsOrderedAcrossPages = 0;
  for (const [gKey, members] of radioGroups.entries()) {
    members.sort((a, b) => {
      const pa = pageIndexMap.has(a.item.pageRef.toString()) ? pageIndexMap.get(a.item.pageRef.toString()) : 0;
      const pb = pageIndexMap.has(b.item.pageRef.toString()) ? pageIndexMap.get(b.item.pageRef.toString()) : 0;
      if (pa !== pb) return pa - pb;
      const ya = Math.max(a.item.rect[1], a.item.rect[3]);
      const yb = Math.max(b.item.rect[1], b.item.rect[3]);
      if (Math.abs(ya - yb) > 2) return yb - ya;
      return Math.min(a.item.rect[0], a.item.rect[2]) - Math.min(b.item.rect[0], b.item.rect[2]);
    });
    const uniquePages = new Set(members.map((m) => m.item.pageRef.toString()));
    if (uniquePages.size > 1) radioGroupsOrderedAcrossPages += 1;
    const parentName = uniqueName(gKey);
    const firstField = members[0].item.field;
    const groupTooltip = firstField.radioGroupLabel || firstField.legend || firstField.tooltip || parentName;
    const checkedMember = members.find((m) => m.item.field.checked);
    let ff = (1 << 15) | (1 << 14);
    if (members.some((m) => m.item.field.required)) ff |= (1 << 1);
    if (members.every((m) => m.item.field.readOnly)) ff |= (1 << 0);
    const parentDict = context.obj({
      FT: PDFName.of('Btn'),
      Ff: PDFNumber.of(ff),
      T: PDFHexString.fromText(parentName),
      TU: PDFHexString.fromText(groupTooltip),
      V: PDFName.of(checkedMember ? checkedMember.onName : 'Off'),
      Opt: context.obj(members.map((m) => PDFHexString.fromText(m.item.field.label || m.item.field.optValue || m.onName))),
      Kids: context.obj(members.map((m) => m.item.annotRef)),
    });
    const parentRef = context.register(parentDict);
    for (const m of members) {
      m.item.annotDict.set(PDFName.of('Parent'), parentRef);
      m.item.annotDict.set(PDFName.of('AS'), PDFName.of(m === checkedMember ? m.onName : 'Off'));
    }
    acroFormFieldRefs.push(parentRef);
  }

  // 5. Enforce /Tabs /S on every page carrying overlaid widgets & attach /AcroForm to Catalog (NO /NeedAppearances!)
  let tabsSVerified = true;
  for (const pg of pages) {
    if (!pagesWithWidgets.has(pg.ref.toString())) continue;
    pg.node.set(PDFName.of('Tabs'), PDFName.of('S'));
    const curTabs = pg.node.get(PDFName.of('Tabs'));
    if (!curTabs || curTabs.toString() !== '/S') tabsSVerified = false;
  }
  const acroFormDict = context.obj({
    Fields: context.obj(acroFormFieldRefs),
    DA: PDFString.of('/F1 10 Tf 0.06 0.09 0.16 rg'),
    DR: context.obj({ Font: context.obj({ F1: fontRef }) }),
  });
  const acroFormRef = context.register(acroFormDict);
  doc.catalog.set(PDFName.of('AcroForm'), acroFormRef);

  const outBytes = Buffer.from(await doc.save({ useObjectStreams: false, updateFieldAppearances: false }));
  return {
    bytes: outBytes,
    widgetCount: matchedAnnots.length,
    radioGroupCount: radioGroups.size,
    radioGroupsOrderedAcrossPages,
    signaturePlaceholderCount,
    formatHintCount,
    tabsSVerified,
    duplicateSentinelsRemoved: dupRemovals.length,
    unencodableAppearanceFields: apStats.unencodableAppearanceFields,
  };
}

module.exports = {
  MAX_ACROFORM_WIDGETS,
  SENTINEL_HOST,
  hasInteractiveFormControls,
  resolveAcroFormDependencies,
  instrumentFormControlsInPage,
  overlayAcroFormWidgets,
};
